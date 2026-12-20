// The existing retention setting is an age target. An optional floor takes
// precedence over both that target and the record cap for access_logs alone.
// A broken opt-in must never silently revert to unprotected deletion.
export function accessRetentionPolicy(access = {}, env = process.env) {
  const configuredDays = Math.max(1, parseInt(access?.retentionDays, 10) || 365);
  const cap = parseInt(access?.maxRecords, 10);
  const maxRecords = Number.isSafeInteger(cap) && cap > 0 ? cap : 0;
  const raw = env.ACCESS_MIN_RETENTION_DAYS;
  const value = raw === undefined ? '0' : String(raw).trim();
  const parsed = /^(?:0|[1-9]\d{0,4})$/.test(value) ? Number(value) : NaN;
  const paused = !Number.isSafeInteger(parsed) || parsed > 36500;
  const minimumDays = paused ? null : parsed;
  const retentionDays = paused ? null : Math.max(configuredDays, minimumDays);
  return { configuredDays, minimumDays, retentionDays, maxRecords, paused };
}
