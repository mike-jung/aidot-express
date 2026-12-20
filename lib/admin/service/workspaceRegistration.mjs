// The service loader imports a fresh URL for each service revision. Keep
// registration timestamps in this stable dependency so the injected service
// sees updates from static imports made by the editor and AI generators.
import fs from 'node:fs';
import path from 'node:path';

const loadedFiles = new Map();
const key = (kind, file) => kind + ':' + path.resolve(file);

export function recordRegistration(kind, file) {
  try {
    const stat = fs.statSync(file);
    if (stat.isFile()) loadedFiles.set(key(kind, file), stat.mtimeMs);
  } catch { /* The file may have been removed concurrently. */ }
}

export function registrationMatches(kind, file) {
  try {
    const known = loadedFiles.get(key(kind, file));
    if (known === undefined) return false;
    const stat = fs.statSync(file);
    return stat.isFile() && stat.mtimeMs === known;
  } catch { return false; }
}
