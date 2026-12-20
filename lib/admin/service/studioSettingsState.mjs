import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import container from '../../../src/core/container.js';
import {granting,studioCapabilities} from './studioAccess.mjs';
import {aiAssistantEnabled,featuresEnvPath} from '../../../src/core/featureSwitches.mjs';
import {assertAdminOperation} from '../../../src/security/operations.js';
import envFiles from '../../../src/core/httpsConfig.cjs';
import {options,installedModels} from './studioChat.mjs';
import {digest,fail,conflict} from './studioCrudSchema.mjs';

export const operationsAllowed=()=>studioCapabilities().enterprise_ops===true;

export function guard({req,signal},topic){
  signal?.throwIfAborted();
  if(!aiAssistantEnabled()||!granting(req))fail('AI 작업실에 관리자 계정으로 로그인합니다.',403);
  if((topic==='operations'||topic==='operation')&&!operationsAllowed())
    fail('Enterprise의 운영 도구를 허용한 경우에만 운영 설정을 사용할 수 있습니다.',403);
  assertAdminOperation('AiStudioController','stream');
}

export const settings=ctx=>ctx.services?.configService??container.resolve('ConfigService');
export const transport=ctx=>ctx.services?.httpsService??container.resolve('HttpsService');

export function displayName(value) {
  return typeof value==='string'&&/^[\p{L}0-9][\p{L}0-9:_/.-]{0,159}$/u.test(value)&&
    !/(?:secret|token|credential|api.?key|password|private.?key|[a-f0-9]{28})/i.test(value) ? value : '—';
}

export async function models(ctx) {
  const target=options();
  let names;
  try{ names=await installedModels(target); }
  catch{fail('Ollama 모델 목록을 가져오지 못했습니다. 연결 설정을 확인합니다.',502);}
  guard(ctx,'model');
  const after=options();
  if(after.url!==target.url||after.model!==target.model)conflict('조회 중 AI 모델 설정이 바뀌었습니다. 다시 확인합니다.');
  return {target,names:names.filter(name=>displayName(name)!=='—')};
}

// The source of truth for settings is the same .env as the console. Bind the plan
// to that file, not just a process value. Keep the hash in the private draft.
export function stateToken(ctx,field,value) {
  const file=path.resolve(featuresEnvPath());
  for(let dir=path.dirname(file);dir!==path.dirname(dir);dir=path.dirname(dir)) {
    const stat=fs.lstatSync(dir);
    if(stat.isSymbolicLink()||!stat.isDirectory())conflict('바로 가기 경로의 설정은 저장하지 않습니다.');
  }
  const info=fs.lstatSync(file,{throwIfNoEntry:false});
  if(!info?.isFile()||info.nlink!==1||info.size>1024*1024)
    conflict('서버에서 사용하는 설정 파일의 경로와 크기를 확인합니다.');
  const raw=envFiles.decodeEnv(fs.readFileSync(file));
  if(field){
    // ConfigService writes an exact KEY=value line. Check that an unusual
    // export declaration or multiline string cannot change an unrelated value.
    const source=settings(ctx).getWorkspace().envPath;
    if(!source||path.resolve(source)!==file)conflict('설정 파일 경로가 다릅니다. 콘솔에서 설정을 확인합니다.');
    const pattern=new RegExp('^[\\t ]*'+field+'[\\t ]*=.*$','gm');
    const line=field+'='+value;
    const next=pattern.test(raw)?raw.replace(pattern,()=>line):raw.replace(/\s*$/,'')+'\n'+line+'\n';
    const before=dotenv.parse(raw),after=dotenv.parse(next);
    if(after[field]!==value||Object.keys(after).length!==Object.keys({...before,[field]:value}).length||
       Object.keys(before).some(key=>key!==field&&before[key]!==after[key]))
      conflict('여러 줄로 된 값과 중복된 설정을 콘솔에서 확인합니다.');
  }
  return digest([file,digest(raw)]);
}
