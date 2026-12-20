// Public never loads peer settings or credentials from a previously configured site.
export function defaultHaSettings() {
  return { mode: 'standalone', enabled: false };
}

export function haEnvironment(env) {
  // Keep only the requested mode until the final startup check.
  return { mode: env.HA_MODE || undefined };
}

export function configureHa(config) {
  // An explicit Active/Active site must not silently start as a standalone server.
  if (String(config.ha?.mode).trim().toLowerCase() === 'active-active') {
    throw new Error('HA_MODE=active-active requires Full');
  }
  config.ha = defaultHaSettings();
}

export function saveHaTimingSetting() {
  throw Object.assign(new Error('이 설치본에서 변경할 수 없습니다.'), { status: 403 });
}
