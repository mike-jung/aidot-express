// The chat can select a bounded HTTPS task. Only the authenticated settings
// panel may read file paths or send a passphrase to ConfigController.
import {guardAuthOrigin} from '../../../src/security/auth-response.js';
import {assertAdminOperation} from '../../../src/security/operations.js';
import {studioTools} from './studioAccess.mjs';
import {fail} from './studioCrudSchema.mjs';

const catalog = [
  {
    action:'install', label:'HTTPS 인증서와 개인키 등록', method:'saveHttps',
    example:'HTTPS 인증서와 개인키를 등록해 줘', exampleEn:'Register the HTTPS certificate',
    ko:/^(?:(?:HTTPS|TLS|서버)\s*)?(?:인증서(?:와\s*개인\s*키)?|개인\s*키(?:와\s*인증서)?)(?:를|을)?\s*(?:등록|설치|교체|적용|설정|연결|갱신|변경)(?:해|하자|합니다)?$/i,
    en:/^(?:register|install|replace|configure|update|rotate) (?:the |an? )?(?:https |tls |server )?certificate(?: and key)?$/i,
    message:'인증서 체인과 개인키의 서버 경로를 전용 입력란에서 지정합니다. 키 내용이나 암호를 대화에 입력하지 않습니다.',
  },
  {
    action:'generate', label:'개발용 HTTPS 인증서 발급', method:'generate',
    example:'개발용 HTTPS 인증서를 발급해 줘', exampleEn:'Generate a development HTTPS certificate',
    ko:/^(?:(?:개발용|개발|실습용|테스트용|로컬|새)\s*)?(?:(?:HTTPS|TLS|서버)\s*)?인증서(?:를)?\s*(?:발급해?|생성해?|만들어|만들기)$/i,
    en:/^(?:generate|create|issue) (?:a |an |the )?(?:development |local |test |new )?(?:https |tls |server )?certificate$/i,
    message:'실습용 인증서를 서버에서 발급합니다. 발급 후 별도로 저장하고 서버를 다시 시작해야 적용됩니다.',
  },
  {
    action:'ca', label:'HTTPS CA 인증서 다운로드', method:'ca',
    example:'HTTPS CA 인증서를 내려받아 줘', exampleEn:'Download the HTTPS CA certificate',
    ko:/^(?:(?:HTTPS|TLS|서버)\s*)?(?:CA|루트|인증기관)\s*인증서(?:를)?\s*(?:다운로드해?|내려받아|내려받기|다운받아|저장해?)$/i,
    en:/^download (?:the )?(?:https |tls |server )?(?:ca|root) certificate$/i,
    message:'서버에 설정한 공개 CA 인증서의 지문을 확인한 뒤 내려받습니다.',
  },
];

function command(text, item) {
  if (typeof text !== 'string' || text.length>128 || /[\x00-\x1F]/.test(text)) return false;
  const input = text.trim().replace(/[.!。]$/,'').replace(/^please\s+/i,'').replace(/\s+/g,' ')
    .replace(/\s*(?:줘|주세요|주십시오|요)$/,'');
  return item.ko.test(input) || item.en.test(input);
}

export const actions = catalog.map(item => ({
  id:'tls.'+item.action, workflowKind:'tls', label:item.label, example:item.example, exampleEn:item.exampleEn,
  match:text=>command(text,item),
  async run({req,text,signal}) {
    signal?.throwIfAborted();
    if (!studioTools(req).includes('console')) fail('HTTPS 설정 권한을 확인합니다.',403);
    guardAuthOrigin(req);
    assertAdminOperation('AiStudioController','stream');
    for (const method of new Set(['https',item.method,'saveHttps'])) {
      if (item.action==='ca' && method==='saveHttps') continue;
      assertAdminOperation('ConfigController',method);
    }
    if (!command(text,item)) fail('HTTPS 작업을 한 번에 하나씩 요청합니다.',400);
    return {message:item.message,workflow:{kind:'tls',action:item.action}};
  }
}));
