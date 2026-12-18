import http from './http';

export function supported() {
  const credential = globalThis.PublicKeyCredential;
  return !!(globalThis.isSecureContext && globalThis.navigator?.credentials &&
    credential?.parseCreationOptionsFromJSON && credential?.parseRequestOptionsFromJSON && credential?.prototype?.toJSON);
}
export async function available() {
  if (!supported()) return false;
  try {
    return (await http.get('/api/admin/auth/passkey/status', { _retry:true })).data.data.enabled === true;
  } catch { return false; }
}

// Never retry one-time challenges. The browser owns key generation, PIN and
// biometric prompts, and sends back only a standard WebAuthn response.
export async function requestPasskey(registration, otp) {
  const base = registration ? '/api/admin/auth/passkey/register' : '/api/admin/auth/login/passkey';
  const r = await http.post(base + '/options', registration ? { otp } : {}, { _retry:true });
  const input = r.data.data;
  const credential = registration
    ? await navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(input) })
    : await navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(input) });
  if (!credential) throw Error('PASSKEY_CANCELLED');
  return (await http.post(base + '/verify', { credential:credential.toJSON() }, { _retry:true })).data.data;
}
