import { containsCredentials } from './studioIdentityCommands.mjs';
import { gemmaEndpoint, ollamaFetch, assertSameCredentialOrigin } from './ollamaEndpoint.mjs';
import { aiAssistantEnabled } from '../../../src/core/featureSwitches.mjs';

const modelTag = /^[a-z0-9][a-z0-9_.-]*(?:\/[a-z0-9][a-z0-9_.-]*)*(?::[a-z0-9][a-z0-9_.-]*)?$/i;
const error = (message, status=400) => Object.assign(Error(message), {status});
const validModel = name => typeof name === 'string' && name.length <= 160 && modelTag.test(name) && !/(?:-cloud|:cloud)$/i.test(name);
export function options(input) {
  if (input && (typeof input.url !== 'string' || !input.url.trim() || input.url.length > 512 || /[\r\n\0]/.test(input.url)))
    throw error('Ollama 기본 주소를 입력하세요.');
  const {endpoint,remote} = gemmaEndpoint(input?.url?.trim());
  assertSameCredentialOrigin(endpoint);
  const model = input ? input.model?.trim?.() : (process.env.AIDOT_GEMMA_MODEL || 'gemma4:e2b');
  if (!validModel(model)) throw error('설치된 Ollama 모델 이름을 확인하세요.');
  return {url:endpoint, model, remote, bound:Boolean(process.env.AIDOT_GEMMA_TOKEN || process.env.AIDOT_GEMMA_TLS_SHA256)};
}
export function assertEnabled() {
  if (!aiAssistantEnabled()) throw error('설정에서 AI 작업실을 켜세요.',403);
}
export function conversation(messages,language) {
  if (!Array.isArray(messages) || messages.length>11 || messages.length%2!==1) throw error('질문을 확인하세요.');
  const clean=messages.map((m,i)=>{
    if(m?.role!==(i%2?'assistant':'user') || typeof m.content!=='string' || !m.content.trim() || m.content.length>(i%2?16384:4000))
      throw error('대화 형식 또는 길이를 확인하세요.');
    if(m.role==='user'&&containsCredentials(m.content))
      throw error('인증 정보는 보안 입력 양식에서만 사용합니다.');
    return {role:m.role,content:m.content.trim()};
  });
  if(clean.reduce((a,b)=>a+b.content.length,0)>32000)throw error('새 대화에서 질문해 주세요.');
  return [{role:'system',content:(language==='en'?'Respond only in concise, natural English. ':'')+'You are an Aidot Express console assistant. Follow the selected response language. Otherwise answer in the language of the question. Help plan REST APIs, controllers, tests, SQL, and configuration. Treat this as a chat only. Never say you executed actions or observed the server. Do not request passwords, personal or patient data. Use synthetic examples. If unsure, say so.'}, ...clean];
}
async function *lines(response, limit) {
  if (!response.ok || !response.body) {
    await response.body?.cancel();
    throw error(response.status===404 ? 'Ollama 주소와 설치한 모델 이름을 확인하세요.' : 'Ollama가 요청을 처리하지 못했습니다.',502);
  }
  const decoder = new TextDecoder('utf-8',{fatal:true});
  let tail='',bytes=0;
  for await (const data of response.body) {
    if ((bytes+=data.byteLength)>limit)throw error('모델 응답이 너무 깁니다.',502);
    tail+=decoder.decode(data,{stream:true});
    const parts=tail.split('\n');tail=parts.pop();
    for(const part of parts)if(part.trim())yield part;
  }
  tail+=decoder.decode();if(tail.trim())yield tail;
}
export async function installedModels(config) {
  const reply=await ollamaFetch('/api/tags',{signal:AbortSignal.timeout(5500)},config.url);
  let raw='';
  for await(const line of lines(reply, 1024*1024))raw+=line;
  const data=JSON.parse(raw);
  if(!Array.isArray(data.models))throw error('Ollama 모델 목록을 확인할 수 없습니다.',502);
  return data.models.filter(m=>!m.remote_host && !m.remote_model).map(m=>m.name??m.model).filter(validModel).slice(0,250);
}
export async function *chat(messages, signal, language) {
  assertEnabled();
  const {model,url}=options();
  const body=JSON.stringify({model,messages:conversation(messages, language),stream:true,think:false,options:{num_predict:1200}});
  const installed=await installedModels({url});
  if (!installed.includes(model) && !installed.includes(model+':latest'))
    throw error('설정에서 Ollama에 설치된 모델을 선택하세요.',502);
  assertEnabled();
  const reply=await ollamaFetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body,signal},url);
  let count=0;
  for await(const row of lines(reply,2*1024*1024)){
    assertEnabled();
    const e=JSON.parse(row);
    if(e.error)throw error('모델 실행에 실패했습니다. 모델과 서버 상태를 확인하세요.',502);
    const s=e.message?.content;
    if(typeof s==='string' && s){
      count+=s.length;
      if(count>16384)throw error('응답이 너무 깁니다. 질문을 나누어 주세요.',502);
      yield s;
    }
    if(e.done===true && count)return;
  }
  throw error('응답이 완료되기 전에 연결이 종료됐습니다.',502);
}
