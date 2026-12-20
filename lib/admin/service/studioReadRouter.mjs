// Optional routing for paraphrases. Only fixed read examples may be selected, only on a local model.
// Sensitive prompts, output, previous messages and write intents never enter this router.
import {options} from './studioChat.mjs';
import {ollamaFetch} from './ollamaEndpoint.mjs';

const topics=[
  [/서버|시스템|DB|느려|늦어|응답|CPU|메모리|부하|slow|latency|memory|database/i,['health','metrics','performance','alerts']],
  [/오류|로그|에러|요청|경보|트래픽|기록|접속|error|traffic/i,['alerts','logs','trace','access','sessions']],
  [/등록|경로|주소|시나리오|설계|백그라운드|작업|API|screen|route|job/i,['routes','jobs','screens','scenarios','workspace']],
];
export async function suggestRead(text,items,signal){
  if(text.length>180||!/어때|어디|왜|몇|확인|궁금|알려|보여|어떤|[?？]|what|how|why|which/i.test(text)||
    /[\\/{}=<>:@#;]|[0-9]{4}|명령|추가|변경|제거|생성|설정|삭제|파일|인증|로그인|비밀|실행|만들|테이블|접속자|계정|개인|암호|이중화|전환|꺼|켜|중지|실습|예시|사용법|server key|auth|file|token|credential|delete|set |create|account/i.test(text))return;
  const names=topics.find(([pattern])=>pattern.test(text))?.[1];
  if(!names)return;
  const candidates=items.filter(item=>item.mode==='read'&&names.some(n=>'observe.'+n===item.id));
  if(!candidates.length)return;
  try{
    const cfg=options();
    if(cfg.remote)return;
    const format={type:'object',properties:{name:{type:'string',enum:['none',...candidates.map(x=>x.id)]}},
      required:['name'],additionalProperties:false};
    const response=await ollamaFetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},
      signal:AbortSignal.any([signal,AbortSignal.timeout(18000)]),
      body:JSON.stringify({model:cfg.model,format,think:false,stream:false,options:{temperature:0,num_predict:90,num_ctx:2048},
        messages:[{role:'system',content:'Choose the most relevant server inspection, or none for other questions. Slow response time means observe.performance. Respond with JSON containing name only. '+
          JSON.stringify(candidates.map(a=>[a.id,a.example,a.exampleEn]))},{role:'user',content:text}]})},cfg.url);
    if(!response.ok){await response.body?.cancel();return;}
    let size=0;const chunks=[];
    for await(const bytes of response.body){if((size+=bytes.length)>16384)return;chunks.push(bytes);}
    const reply=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if(!reply.done||reply.message?.tool_calls?.length)return;
    const choice=JSON.parse(reply.message.content);
    if(!choice||Object.keys(choice).length!==1)return;
    const target=candidates.find(x=>x.id===choice.name);
    if(target)return {...target,source:'model',run:ctx=>target.run({...ctx,text:target.example})};
  }catch{signal.throwIfAborted();}
}
