// Public packages never read or persist HA settings.
export function getHaConfig() {
  throw Object.assign(new Error('High availability is not included in this edition'), { status: 403 });
}

export async function setHaConfig() {
  return getHaConfig();
}
