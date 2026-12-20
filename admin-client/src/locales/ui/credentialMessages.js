// Translate only known server codes. Never interpolate a server-supplied
// account name or password into these messages.
const hints = {
  FORMAT:['영문과 숫자를 모두 포함해 128자 이내로 입력합니다.','Include letters and digits. Use at most 128 characters.'],
  CONTEXT:['아이디·이름·이메일·개인정보나 기관 금칙어를 제외합니다.','Avoid account details, names, email addresses, personal data and blocked words.'],
  GUESSABLE:['흔한 단어와 반복되거나 연속된 문자를 피합니다.','Avoid common words, repetitions and sequential characters.'],
  REUSED:['현재 비밀번호와 다른 값을 입력합니다.','Choose a different password from your current one.'],
};
export function credentialMessage(code,language='ko') {
  if (typeof code !== 'string') return null;
  const match=/^PASSWORD_STRICT_(MINIMUM_(\d{1,3})|FORMAT|CONTEXT|GUESSABLE|REUSED)$/.exec(code);
  if (!match) return null;
  if (match[2]) return language === 'en' ? 'Use at least '+match[2]+' characters.' : '이 서버의 최소 길이는 '+match[2]+'자입니다.';
  return hints[match[1]][language==='en'?1:0];
}
