const SENSITIVE = /(?:token|ticket|password|passwd|passphrase|secret|api[_-]?key|authorization|recovery|otp|verification[_-]?code|client[_-]?assertion|^code$|code[_-]?verifier|^session$|^state$)/i;

/** Redact encoded query names too; never log an unparseable URL verbatim. */
export function redactUrl(value) {
  try {
    const url = new URL(String(value), 'http://redaction.invalid');
    for (const key of new Set(url.searchParams.keys())) {
      if (SENSITIVE.test(key)) url.searchParams.set(key, '[REDACTED]');
    }
    return url.pathname + url.search;
  } catch { return '[invalid URL]'; }
}
