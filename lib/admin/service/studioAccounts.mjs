import container from '../../../src/core/container.js';
import {assertAdminOperation} from '../../../src/security/operations.js';

function count(id,api,label,example,exampleEn){
  return {id,label,example,exampleEn,
    match: text=>/^(?:(?:현재\s*)?(?:등록된\s*)?(?:관리자|API)\s*(?:계정|사용자)(?:의|가|은|는)?\s*(?:수|몇|통계|현황)|(?:count|how many)\s+(?:admin|API)\s+(?:users|accounts))/i.test(text)&&
      api===/\bapi|API/i.test(text)&&!/(?:생성|추가|변경|삭제|차단|비밀번호|create|disable|delete)/i.test(text),
    async run({services,signal}){
      assertAdminOperation(api?'ApiUserController':'AdminUserController','listPaged');
      const name=api?'ApiUserService':'AdminUserService';
      const service=services?.[name]??container.resolve(name);
      signal.throwIfAborted();
      const page=await service.listPaged({page:1,perPage:1});
      const total=page.header?.total??page.total;
      if(!Number.isSafeInteger(total))throw Error('Missing count');
      return {message:label+'를 확인했습니다. 계정별 세부 정보는 사용자 관리에서 확인합니다.',rows:[{항목:label,계정수:total}]};
    }};
}
export const actions=[
  count('accounts.admin',false,'관리자 계정 수','관리자 계정 수를 알려 줘','Count admin users'),
  count('accounts.api',true,'API 사용자 수','API 사용자 수를 확인해 줘','Count API users'),
];
