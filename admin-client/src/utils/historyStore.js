/**
 * API 호출 히스토리 — localStorage 저장.
 *
 *  키 형식:
 *    'history::__index'  — 전체 호출 메타 목록 (최신순)
 *    'history::<id>'     — 민감값을 제외한 재사용 가능한 요청
 *
 *  자동 정리: 즐겨찾기 X 항목은 최신 100개까지만 유지.
 */

import { maskFileLinks, secret } from './apiCollections.js';

const INDEX_KEY = 'history::__index';
const MAX_NON_FAVORITE = 100;
const unsafe = /^(?:__proto__|constructor|prototype)$/;
const visibleHeader = /^(?:accept|accept-language|content-type|cache-control|x-request-id)$/i;
const placeholder = /^(?:(?:Bearer|Basic) )?\{\{[A-Za-z_]\w*\}\}$/i;
const token = /\b(?:Bearer|Basic)\s+\S+|\beyJ[\w-]+\.[\w-]+\.[\w-]+|-----BEGIN [\w ]*PRIVATE KEY-----|(?:[?&]|^)(?:[\w-]*(?:token|secret|password|passwd|api[_-]?key)|pwd|key)=/i;

// Persist the variable reference if present, never its evaluated value.
function safeValue(key, value, depth = 0) {
  if (depth > 24) return '';
  if (typeof value === 'string' && placeholder.test(value)) return value;
  const name = key.normalize('NFKC').replace(/[\s_.-]/g, '');
  if (secret.test(name) || /passphrase|passcode|accesskey|authcode|^auth$|^session$|^pin$|^otp$|^jwt$|^비번$|주민등록번호/i.test(name)) return '';
  if (Array.isArray(value)) return value.map(v => safeValue('', v, depth + 1));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).filter(([k]) => !unsafe.test(k) && maskFileLinks(k)===k)
      .map(([k,v]) => [k, safeValue(k, v, depth + 1)]));
  }
  if (typeof value === 'string') {
    if (/^\s*[\[{]/.test(value)) {
      try { return JSON.stringify(safeValue('', JSON.parse(value), depth + 1)); }
      catch { return ''; }
    }
    if (token.test(value)) return '';
    return maskFileLinks(value,key);
  }
  return value;
}

function safeRows(rows, kind) {
  if (!Array.isArray(rows)) return [];
  const out = [];
  for (const item of rows) {
    const key = typeof item?.key === 'string' ? item.key.trim() : '';
    if (!key || unsafe.test(key) || maskFileLinks(key)!==key) continue;
    if (kind === 'header' && !visibleHeader.test(key) && !placeholder.test(String(item.value))) continue;
    const value = safeValue(key, item.value ?? '');
    if (kind === 'field') {
      const type = ['number','boolean','json'].includes(item.type) ? item.type : 'string';
      out.push({ key, type, value });
    } else out.push({ key, value, enabled: item.enabled !== false });
  }
  return out;
}

const numberOrNull = v => Number.isFinite(v) ? v : null;
function safeMeta(item) {
  // finalUrl can contain credentials, resolved variables or token query strings.
  const template = typeof item.fullPath === 'string' ? item.fullPath.split(/[?#]/)[0] : '';
  const fullPath = /^\/(?!\/)/.test(template) && !token.test(template) ? maskFileLinks(template) : '';
  return {
    id: item.id, timestamp: numberOrNull(item.timestamp),
    method: typeof item.method === 'string' ? item.method : '', fullPath, finalUrl: fullPath,
    status: numberOrNull(item.status), timeMs: numberOrNull(item.timeMs),
    isFavorite: !!item.isFavorite, label: typeof item.label === 'string' ? safeValue('', item.label) : null,
  };
}

function safeDetail(item) {
  let body = '';
  try {
    const parsed = JSON.parse(item.body);
    if (parsed && typeof parsed === 'object') body = JSON.stringify(safeValue('', parsed), null, 2);
  } catch { /* Opaque or malformed bodies cannot safely be replayed. */ }
  // Explicit allowlist: never spread the full call or store response/error text.
  const detail = {
    ...safeMeta(item), pathParams: safeValue('', item.pathParams || {}),
    queryParams: safeRows(item.queryParams), headers: safeRows(item.headers, 'header'), body,
    responseBody: '', statusText: '', error: null,
    cancelled: !!item.cancelled, sizeBytes: numberOrNull(item.sizeBytes),
  };
  if (typeof item.useAdminToken === 'boolean') detail.useAdminToken = item.useAdminToken;
  if (['fields','json'].includes(item.bodyMode)) detail.bodyMode = item.bodyMode;
  if (Array.isArray(item.bodyFields)) detail.bodyFields = safeRows(item.bodyFields, 'field');
  return detail;
}

function genId() {
  return 'call_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
}

function readIndex() {
  try {
    const raw = JSON.parse(localStorage.getItem(INDEX_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter(item => typeof item?.id === 'string').map(safeMeta) : [];
  }
  catch { return []; }
}
function writeIndex(arr) {
  try { localStorage.setItem(INDEX_KEY, JSON.stringify(arr.map(safeMeta))); } catch {}
}

// Remove legacy values as soon as the tester loads, including orphaned records.
function upgradeHistory() {
  try {
    const keys = new Set(readIndex().map(item => 'history::' + item.id));
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('history::call_')) keys.add(key);
    }
    if (localStorage.getItem(INDEX_KEY)) writeIndex(readIndex());
    for (const key of keys) {
      if (key === INDEX_KEY) continue;
      const old = localStorage.getItem(key);
      if (!old) continue;
      try {
        const clean = JSON.stringify(safeDetail(JSON.parse(old)));
        if (clean !== old) localStorage.setItem(key, clean);
      } catch { localStorage.removeItem(key); }
    }
  } catch { /* Storage may be disabled. API calls must continue working. */ }
}
upgradeHistory();

/** 메타 목록 (최신순). 즐겨찾기는 따로 정렬 안함 */
export function listHistory() {
  return readIndex().sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
}

/** 단건 상세 조회. 응답은 실행 화면에서만 표시. */
export function getHistoryItem(id) {
  try {
    const raw = localStorage.getItem(`history::${id}`);
    return raw ? safeDetail(JSON.parse(raw)) : null;
  } catch { return null; }
}

/**
 * 호출 기록 저장.
 *  call: { method, fullPath, pathParams, queryParams, headers, body,
 *          status, statusText, timeMs, responseBody, finalUrl }
 */
export function saveHistoryItem(call) {
  const id = genId();
  const timestamp = Date.now();
  const meta = safeMeta({
    id,
    timestamp,
    method: call.method,
    fullPath: call.fullPath,
    status: call.status ?? null,
    timeMs: call.timeMs ?? null,
    isFavorite: false,
    label: null,
  });
  const detail = safeDetail({ ...call, ...meta });

  // 메타는 인덱스에, 상세는 별도 키에
  const idx = readIndex();
  idx.unshift(meta);

  // 비즐겨찾기 항목이 100개 초과면 가장 오래된 것 정리
  const nonFavCount = idx.filter((x) => !x.isFavorite).length;
  if (nonFavCount > MAX_NON_FAVORITE) {
    const toRemove = nonFavCount - MAX_NON_FAVORITE;
    const removed = [];
    // 끝에서부터(가장 오래된) 비즐겨찾기 항목 제거
    for (let i = idx.length - 1; i >= 0 && removed.length < toRemove; i--) {
      if (!idx[i].isFavorite) {
        removed.push(idx[i].id);
        idx.splice(i, 1);
      }
    }
    for (const rid of removed) {
      try { localStorage.removeItem(`history::${rid}`); } catch {}
    }
  }

  writeIndex(idx);
  try {
    localStorage.setItem(`history::${id}`, JSON.stringify(detail));
  } catch (e) {
    // QuotaExceeded 같은 경우 메타만 두고 상세는 못 저장
    console.warn('[history] 상세 저장 실패:', e.message);
  }
  return id;
}

/** 즐겨찾기 토글 */
export function toggleFavorite(id) {
  const idx = readIndex();
  const item = idx.find((x) => x.id === id);
  if (!item) return false;
  item.isFavorite = !item.isFavorite;
  writeIndex(idx);
  // detail 에도 반영
  try {
    const detail = getHistoryItem(id);
    if (detail) {
      detail.isFavorite = item.isFavorite;
      localStorage.setItem(`history::${id}`, JSON.stringify(detail));
    }
  } catch {}
  return item.isFavorite;
}

/** 라벨 설정 (즐겨찾기에 이름 붙이기) */
export function setLabel(id, label) {
  const idx = readIndex();
  const item = idx.find((x) => x.id === id);
  if (!item) return;
  item.label = label ? safeValue('', String(label)) : null;
  writeIndex(idx);
  try {
    const detail = getHistoryItem(id);
    if (detail) {
      detail.label = item.label;
      localStorage.setItem(`history::${id}`, JSON.stringify(detail));
    }
  } catch {}
}

/** 단건 삭제 */
export function deleteHistoryItem(id) {
  const idx = readIndex().filter((x) => x.id !== id);
  writeIndex(idx);
  try { localStorage.removeItem(`history::${id}`); } catch {}
}

/** 전체 비우기 (즐겨찾기 보존 옵션) */
export function clearHistory({ keepFavorites = true } = {}) {
  const idx = readIndex();
  const toRemove = keepFavorites ? idx.filter((x) => !x.isFavorite) : idx;
  for (const item of toRemove) {
    try { localStorage.removeItem(`history::${item.id}`); } catch {}
  }
  writeIndex(keepFavorites ? idx.filter((x) => x.isFavorite) : []);
}
