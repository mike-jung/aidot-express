// Private connection settings stay under the control of the server administrator.
// Match dotenv's assignment and quoted multiline forms, including "export KEY".
const managed = /^(?:[ \t]*export[ \t]+)?[ \t]*(?:AIDOT_(?:LICENSE_MODE|LICENSE_FILE|LICENSE_SIGNATURE_POLICY|ENTERPRISE_SIDECAR|DATA_DIR)|AIDOT_GEMMA_(?:URL|TOKEN|ALLOW_PRIVATE_HTTP|TLS_SHA256)|(?:AIDOT_)?BOARD_[A-Z0-9_]+|NODE_EXTRA_CA_CERTS)[ \t]*(?:=[ \t]*|:[ \t]+)(?:'(?:\\'|[^'])*'|"(?:\\"|[^"])*"|`(?:\\`|[^`])*`|[^#\r\n]*)[ \t]*(?:#[^\r\n]*)?\r?$/gmi;
export function editableEnv(raw) {
  return raw.replace(managed,'');
}
export function retainManagedEnv(raw, edited) {
  if (editableEnv(edited) !== edited) throw Object.assign(Error('서버 전용 설정은 서버의 .env에서 변경하세요.'),{status:400});
  const original = raw.match(managed) || [];
  if (!original.length) return edited;
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  return edited.trimEnd()+newline+original.map(l=>l.trimEnd()).join(newline)+newline;
}

