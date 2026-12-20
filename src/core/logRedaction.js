const SENSITIVE = /(?:private[_-]?key|credential|zipBase64|fileBase64|enrollment|token|ticket|password|passwd|passphrase|secret|api[_-]?key|authorization|recovery|otp|verification[_-]?code|client[_-]?assertion|^code$|code[_-]?verifier|^session$|^state$)/i;

/** Redact encoded query names too; never log an unparseable URL verbatim. */
export function redactUrl(value) {
  try {
    const url = new URL(String(value), 'http://redaction.invalid');
    // Lab fields are arbitrary business identifiers. A GET can carry patient or account data.
    if (/^\/api\/(?:(?:workspace-)?lab\/|admin\/(?:mci-lab|remote-support)(?:\/|$))/i.test(url.pathname)) return url.pathname;
    for (const key of new Set(url.searchParams.keys())) {
      if (SENSITIVE.test(key)) url.searchParams.set(key, '[REDACTED]');
    }
    return url.pathname + url.search;
  } catch { return '[invalid URL]'; }
}
