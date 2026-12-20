// One format and one persistence path for the editor and AI Studio. Inspection
// never creates directories. Only reviewed writes supply a compare token.
import fs from 'node:fs';
import path from 'node:path';
import {createHash, randomBytes} from 'node:crypto';
import {writeDirFor, findExistingFile} from '../../../src/core/appPaths.js';
import {assertSafeId} from '../../../src/core/security.js';

const MAX_BYTES = 512 * 1024;
export const newScenarioId = () => 'sc_' + randomBytes(5).toString('hex');

function fail(message, status) {
  throw Object.assign(new Error(message), {status});
}
function state(file) {
  const dir = path.dirname(file);
  for (const folder of [path.dirname(dir), dir]) {
    const stat = fs.lstatSync(folder,{throwIfNoEntry:false});
    if (stat && !stat.isDirectory()) fail('시나리오 폴더를 확인합니다.',409);
  }
  const stat = fs.lstatSync(file,{throwIfNoEntry:false});
  if (!stat) return null;
  if (!stat.isFile() || stat.nlink !== 1) fail('시나리오 파일을 확인합니다.',409);
  if (stat.size > MAX_BYTES) fail('시나리오가 너무 큽니다 (512KB)',413);
  return fs.readFileSync(file);
}

export function readScenarioFile(file) {
  try { return JSON.parse(state(file)?.toString('utf8')); } catch { return null; }
}

export function scenarioSnapshot(id) {
  assertSafeId(id,'id');
  const name = id + '.json';
  const file = findExistingFile('scenarios', name) || path.join(writeDirFor('scenarios',{create:false}), name);
  const bytes = state(file);
  const fingerprint = createHash('sha256').update(file).update('\0').update(bytes ?? 'absent').digest('hex');
  let scenario;
  if (bytes) {
    try { scenario = JSON.parse(bytes.toString('utf8')); } catch { fail('시나리오 파일 형식을 확인합니다.',409); }
    if (!scenario || scenario.id !== id || !Array.isArray(scenario.steps)) fail('시나리오를 편집기에서 먼저 확인합니다.',409);
  }
  return {file, scenario, fingerprint};
}

export function saveScenarioDocument({id:rawId, ...body}, expected) {
  const id = !rawId || rawId === 'new' ? newScenarioId() : String(rawId);
  assertSafeId(id,'id');
  if (!Array.isArray(body.steps)) fail('steps 가 필요합니다',400);
  const scenario = {...body, id, updatedAt:Date.now()};
  const text = JSON.stringify(scenario,null,2) + '\n';
  if (Buffer.byteLength(text) > MAX_BYTES) fail('시나리오가 너무 큽니다 (512KB)',413);
  const current = scenarioSnapshot(id);
  if (expected != null && current.fingerprint !== expected) fail('시나리오가 변경됐습니다. 다시 확인합니다.',409);

  const file = current.file;
  fs.mkdirSync(path.dirname(file),{recursive:true});
  if (!current.scenario) {
    fs.writeFileSync(file,text,{flag:'wx',mode:0o600});
  } else {
    // Replacement stays on the same volume. A failure must not truncate the original.
    const temp = file + '.' + randomBytes(10).toString('hex') + '.tmp';
    const fd = fs.openSync(temp,'wx',0o600);
    try {
      try { fs.writeFileSync(fd,text); } finally { fs.closeSync(fd); }
      if (scenarioSnapshot(id).fingerprint !== current.fingerprint) fail('시나리오가 변경됐습니다. 다시 확인합니다.',409);
      fs.renameSync(temp,file);
    } finally {
      try { fs.unlinkSync(temp); } catch { /* renamed or externally removed */ }
    }
  }
  return {scenario,file};
}
