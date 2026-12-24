import {containsCredentials} from '../../../lib/admin/service/studioIdentityCommands.mjs';

// The wire format is alternating user/assistant pairs followed by the current user.
// Keep the console's existing margin below studioChat.conversation's 32,000 limit.
const MAX_LENGTH = 30000, MAX_PAIRS = 5, RECENT = 3;
const newTopic = /^(?:이제\s*|그럼\s*|자[, ]*)*(?:(?:새(?:로운)?|다른)\s*(?:주제|대화|이야기)|주제(?:를)?\s*(?:바꾸|바꿔|바꿀|변경)|(?:이전|앞선|지금까지|위)(?:의)?\s*(?:내용|기억|대화|이야기|주제|질문).{0,12}(?:잊어|잊고|잊자|무시|초기화)|처음부터\s*다시\s*시작)/;
const newTopicEn = /^(?:please |let['’]s )?(?:new (?:topic|chat|conversation)|(?:switch|change) (?:the )?(?:topic|subject)s?|start (?:over|fresh)|(?:forget|ignore|clear) (?:everything|.{0,40}(?:context|conversation|history|earlier|previous)))\b/i;
export const restart = text => newTopic.test(text) || newTopicEn.test(text);
const remember = /기억(?:해\s*(?:둬|놔|줘|주|두|놓)|하(?:세요|자|도록)|해[.! ]*$)|잊지\s*마|메모해|\b(?:remember|keep .{1,40} in mind|do not forget|don't forget|make a note)\b/i;
const firstQuestion = /(?:맨\s*)?(?:처음|첫\s*번째|최초|첫)\s*(?:에|의|했던|한|으로)?\s*(?:질문|말|대화|메시지|물어|요청)|\b(?:first|initial|original)\s+(?:message|question|request|prompt)\b/i;
const common = new Set('내가 나는 우리 이번 이전 같은 기억 기억해 기억해줘 알려 알려줘 설명 설명해 설명해줘 질문 대화 뭐야 어떤 대한 관해 대해 다시 무엇 처음 부탁 확인 해줘 주세요 이야기 요약 what which where when why tell show list explain describe please about this these that with your was were will can could did does are the and for you our remember again earlier first question previous'.split(' '));

export function containsChatSecret(text) {
  return containsCredentials(text) ||
    /(?:비밀번호|인증번호|개인키|비밀키|토큰|복구\s*코드|password|passwd|passphrase|secret|token|api[-_ ]?key|otp|access[-_ ]?key|private[-_ ]?key|authorization|cookie)["']?\s*[:=：]\s*\S/i.test(text) ||
    /(?:비밀번호|인증번호|비밀키|토큰)(?:은|는|이|가)\s*(?!(?:어떻|무엇|어디|언제|어떤|왜|몇|뭐|만료|필요|없|있))\S+/i.test(text) ||
    /:\/\/[^\s/@:]+:[^\s/@]+@|\b(?:sk-[a-z0-9_-]{20,}|eyJ[\w-]+\.[\w-]+\.[\w-]+)\b/i.test(text);
}

function plain(message, role, limit) {
  return message?.role === role && typeof message.content === 'string' &&
    message.content.length <= limit && !!message.content.trim() &&
    !message.filename && !message.file && !message.upload && !message.attachment &&
    !message.error && !message.cancelled && !message.canceled && !message.aborted &&
    !['failed','cancelled','canceled','error','aborted'].includes(message.status) &&
    !message.task && !message.tool && !message.progress && !message.steps && !message.dialogueChoice &&
    !Object.hasOwn(message, 'collectionContext') && !containsChatSecret(message.content);
}

// No additional question or answer text is sent. The reference only identifies
// completed plain chat already known to the authenticated server.
export function dialogueReference(thread, text) {
  if (restart(text)) return 'new';
  const last = thread.at(-1);
  if (last?.role === 'assistant' && last.complete && !last.error && !last.task && !last.tool &&
      typeof last.dialogueId === 'string' && /^[a-f0-9-]{36}$/i.test(last.dialogueId)) return last.dialogueId;
  return 'new';
}

function keywords(text) {
  const words = text.normalize('NFKC').toLowerCase().match(/[a-z0-9가-힣_]+/g) || [];
  const result = new Set();
  for (let word of words) {
    word = word.replace(/(?:에서|에게|으로|이란|인가요|이었지|였지|은|는|이|가|의|을|를|와|과|도|에|로)$/, '');
    if (word.length > 1 && !common.has(word)) result.add(word);
  }
  return result;
}

// Rank on user evidence first. A remembered but unrelated value, or a
// coincidental word in an assistant answer, cannot beat a clearer subject.
// A correction outranks "remember" *only* among matching subjects.
const correction = /정정|수정할게|바로잡|대신에?|변경할게|잘못\s*말|이제부터|최신\s*값|\b(?:correction|corrected|actually|instead|updated|now called|is now|change[ds]? to|no longer|from now on)\b/i;
const historical = /정정\s*전|이전\s*값|처음\s*(?:값|말|이름)|바꾸기\s*전|\b(?:before the (?:change|correction)|former|original|previous value|used to)\b/i;
function rank(pair, terms) {
  const words=keywords(pair.user), answer=keywords(pair.answer.slice(0,1000));
  const hits=[...terms].filter(term=>words.has(term));
  const mentions=[...terms].filter(term=>answer.has(term)&&!words.has(term)).length;
  const update=hits.length>0&&correction.test(pair.user);
  const weight=hits.length*10+(update?7:remember.test(pair.user)?4:0)+Math.min(mentions,2);
  return {weight,hits,update};
}

// No separate memory store. A reset or account switch clears the input thread.
// Only the user's words can mark a topic boundary or ask to remember a fact.
export function selectChatMessages(thread, text) {
  if (typeof text !== 'string' || !text.trim() || text.length > 4000 || containsChatSecret(text)) return [];
  const current = {role:'user', content:text};
  if (restart(text)) return [current];
  const pairs = [];
  for (let i = thread.length - 1; i >= 0; i--) {
    const user = thread[i], answer = thread[i + 1];
    if (user?.role !== 'user' || typeof user.content !== 'string') continue;
    if (answer?.complete === true && plain(user, 'user', 4000) && plain(answer, 'assistant', 16384)) {
      pairs.push({index:i, user:user.content, answer:answer.content});
    }
    if (restart(user.content)) break;
  }
  const first = pairs.at(-1);
  const recent = pairs.length <= MAX_PAIRS ? pairs : pairs.slice(0, RECENT);
  const terms = keywords(text);
  const lookingBack = firstQuestion.test(text)||historical.test(text);
  // Newest first on ties. Do not revive an old value for a current-value
  // question when a later user correction covers the same key words.
  const scored = pairs.map(pair=>({pair,...rank(pair,terms)}));
  const updates = scored.filter(s=>s.update);
  const superseded = new Set();
  if (!lookingBack) {
    for (const older of scored) {
      if (older.hits.length<2)continue;
      if (updates.some(u=>u.pair.index>older.pair.index&&older.hits.every(k=>u.hits.includes(k))))
        superseded.add(older.pair);
    }
  }
  let best, high=0;
  for (const {pair,weight} of scored.slice(RECENT,-1)) {
    if (!superseded.has(pair)&&weight>high) { best=pair;high=weight; }
  }
  const priority = lookingBack ? [first, ...recent, best] : [recent[0], best, first, ...recent];
  const chosen = new Set();
  let length = text.length;
  for (const pair of priority) {
    if (!pair || superseded.has(pair) || chosen.has(pair) || chosen.size === MAX_PAIRS) continue;
    const size = pair.user.length + pair.answer.length;
    if (length + size > MAX_LENGTH) continue;
    chosen.add(pair);
    length += size;
  }
  return [...chosen].sort((a,b) => a.index - b.index).flatMap(pair => [
    {role:'user', content:pair.user}, {role:'assistant', content:pair.answer},
  ]).concat(current);
}
