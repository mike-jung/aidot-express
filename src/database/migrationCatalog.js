// No config, database or logger side effects: setup reads this catalog before .env exists.
import fs from 'node:fs';
import path from 'node:path';

export const builtInDirs = ['src/database/migrations', 'lib/admin/database/migrations'];

/**
 * ★ v1.10.16 — 이 마이그레이션이 **예제 테이블만** 만드는가?
 *
 *  새 PC 에서 서버를 띄우면 스키마에 `admin_*`(콘솔 운영) · `users`(앱 인증) ·
 *  `sample_*`(예제)가 뒤섞여 나타납니다. 처음 여는 사람은 무엇이 지워도 되는
 *  것인지 알 수 없어 "복잡하다" 고 느낍니다.
 *
 *  그래서 예제를 **통째로 끌 수 있게** 합니다 (`.env` 의 `DB_SAMPLES=false`).
 *  파일 이름이 아니라 **내용**으로 판정합니다 — 파일명 규칙에 기대면
 *  나중에 이름을 바꿨을 때 조용히 어긋납니다.
 *
 *  ⚠ `{{sample}}` 토큰이 **하나라도 없는** 문이 있으면 예제 전용이 아닙니다.
 *    예제와 실제 테이블을 한 파일에서 만드는 경우가 있으므로, 애매하면
 *    **실행하는 쪽**으로 판단합니다. 안 만들어서 깨지는 편이 더 위험합니다.
 */
function isSampleOnlyMigration(absPath) {
  let text = '';
  try { text = fs.readFileSync(absPath, 'utf8'); } catch { return false; }
  const stmts = text
    .replace(/--[^\n]*/g, '')                 // 줄 주석
    .replace(/\/\*[\s\S]*?\*\//g, '')          // 블록 주석
    .split(';')
    .map((x) => x.trim())
    .filter(Boolean);
  if (!stmts.length) return false;
  // 테이블을 만들거나 건드리는 문이 전부 {{sample}} 대상이어야 한다
  const touching = stmts.filter((x) => /\b(CREATE|ALTER|DROP|INSERT|UPDATE|DELETE)\b/i.test(x));
  if (!touching.length) return false;
  return touching.every((x) => x.includes('{{sample}}'));
}

/** 이미 해석된 절대 디렉토리 배열에서 *.sql 파일을 수집 */
export function migrationFiles(dirs, projectRoot, adapter, samples, logger) {
  // adapter 별 디렉토리 선택
  const resolvedDirs = [];
  for (const relDir of dirs) {
    const abs = path.resolve(projectRoot, relDir);
    const specific = path.join(abs, adapter);
    if (fs.existsSync(specific) && fs.statSync(specific).isDirectory()) {
      resolvedDirs.push(specific);
    } else {
      resolvedDirs.push(abs);
    }
  }

  const seen = new Map();
  const skippedSamples = [];
  /* ★ v1.10.41 — 예제를 **어디까지** 만들 것인가.
       core (기본) 튜토리얼이 실제로 쓰는 것만  ·  all 전부  ·  none 없음 */
  const level = (() => {
    const v = samples;
    if (v === false || v === 'none') return 'none';
    if (v === true || v === 'all') return 'all';
    return 'core';
  })();
  /** 파일 이름으로 갈래를 읽는다 — `008_samples_optional.sql` → optional */
  const groupOf = (name) => {
    const m = /_samples_(core|optional|deprecated)\.sql$/i.exec(name);
    return m ? m[1].toLowerCase() : null;
  };
  for (const absDir of resolvedDirs) {
    if (!fs.existsSync(absDir)) continue;
    const entries = fs.readdirSync(absDir);
    for (const name of entries) {
      if (!name.toLowerCase().endsWith('.sql')) continue;
      if (seen.has(name)) continue; // 앞선 디렉토리 우선
      const g = groupOf(name);
      if (level === 'none' && isSampleOnlyMigration(path.join(absDir, name))) {
        skippedSamples.push(name);
        continue;
      }
      /* core 에서는 선택·정리 대상 갈래를 건너뛴다.
         ⚠ 갈래 표시가 없는 예제 파일(003_init_book 등)은 **건너뛰지 않는다** —
           애매하면 만드는 쪽이 안전하다(v1.10.16 에서 정한 원칙). */
      if (level === 'core' && (g === 'optional' || g === 'deprecated')) {
        skippedSamples.push(name);
        continue;
      }
      const abs = path.join(absDir, name);
      const st = fs.statSync(abs);
      if (!st.isFile()) continue;
      seen.set(name, {
        absPath: abs,
        fileName: name,
        relPath: path.relative(projectRoot, abs).replace(/\\/g, '/'),
      });
    }
  }
  if (skippedSamples.length) {
    logger?.info(`[migration] sample migrations: ${skippedSamples.length} skipped (DB_SAMPLES=false)`, { kind: 'migration' });
  }
  return [...seen.values()].sort((a, b) => a.fileName.localeCompare(b.fileName));
}

/**
 * 매우 단순한 SQL splitter.
 *  - `--` 한 줄 주석과 `/* ... *\/` 블록 주석 제거
 *  - 세미콜론으로 분리 (문자열 리터럴 내부 세미콜론 보호)
 *  - DELIMITER 문은 지원하지 않음 (프로시저/트리거가 필요하면 별도 관리)
 */
export function splitSqlStatements(src) {
  // 1) 블록 주석 제거
  let s = src.replace(/\/\*[\s\S]*?\*\//g, '');
  // 2) 한 줄 주석 제거 (-- ... 또는 # ...)
  s = s.split('\n').map((ln) => {
    // 문자열 리터럴 밖의 -- 부터 끝까지 삭제
    return stripLineComment(ln);
  }).join('\n');

  // 3) 세미콜론 분리 (문자열 안의 ; 보호)
  const out = [];
  let buf = '';
  let inSingle = false;
  let inDouble = false;
  let inBacktick = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const prev = s[i - 1];
    if (c === "'" && prev !== '\\' && !inDouble && !inBacktick) inSingle = !inSingle;
    else if (c === '"' && prev !== '\\' && !inSingle && !inBacktick) inDouble = !inDouble;
    else if (c === '`' && !inSingle && !inDouble) inBacktick = !inBacktick;

    if (c === ';' && !inSingle && !inDouble && !inBacktick) {
      out.push(buf);
      buf = '';
      continue;
    }
    buf += c;
  }
  if (buf.trim()) out.push(buf);
  return out;
}

function stripLineComment(line) {
  let inSingle = false, inDouble = false, inBacktick = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i], prev = line[i - 1];
    if (c === "'" && prev !== '\\' && !inDouble && !inBacktick) inSingle = !inSingle;
    else if (c === '"' && prev !== '\\' && !inSingle && !inBacktick) inDouble = !inDouble;
    else if (c === '`' && !inSingle && !inDouble) inBacktick = !inBacktick;
    if (!inSingle && !inDouble && !inBacktick) {
      if (c === '-' && line[i + 1] === '-') return line.slice(0, i);
      if (c === '#') return line.slice(0, i);
    }
  }
  return line;
}

/**
 * Only bundled MariaDB files participate. Business SQL and optional samples
 * retain their own token rendering, target DB and existing recovery rules.
 * The ledger has filenames, not checksums. Check the objects created by our
 * additive DDL too. Never derive executable SQL from database metadata.
 */
export async function planMariaMigrations(files, applied, query) {
  const plans = new Map();
  const system = files.filter(({relPath, absPath}) =>
    builtInDirs.some(d => relPath.startsWith(d + '/')) && !isSampleOnlyMigration(absPath));
  if (!system.length) return plans;
  const columns = await query(
    'SELECT TABLE_NAME AS tbl, COLUMN_NAME AS col, DATA_TYPE AS kind, DATETIME_PRECISION AS prec ' +
    'FROM information_schema.columns WHERE table_schema=DATABASE()');
  const indexes = await query(
    'SELECT TABLE_NAME AS tbl, INDEX_NAME AS idx, COLUMN_NAME AS col, NON_UNIQUE AS isNonUnique ' +
    'FROM information_schema.statistics WHERE table_schema=DATABASE() ORDER BY SEQ_IN_INDEX');
  const tables = new Set(columns.map(r => r.tbl));
  const cols = new Map(columns.map(r => [r.tbl + '.' + r.col, r]));
  const keys = new Set(indexes.map(r => r.tbl + '.' + r.idx));
  const username = indexes.filter(r => r.tbl === 'users' && r.idx === 'uk_users_username');
  const correctUnique = username.length === 1 && username[0].col === 'username' && Number(username[0].isNonUnique) === 0;
  for (const file of system) {
    const recorded = applied.has(file.fileName);
    const statements = [], missing = [];
    const sql = fs.readFileSync(file.absPath, 'utf8');
    for (const item of splitSqlStatements(sql)) {
      const stmt = item.trim();
      if (!stmt) continue;
      const create = /^CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+(\w+)\s*\(/i.exec(stmt);
      const add = /^ALTER\s+TABLE\s+(\w+)\s+ADD\s+COLUMN\s+(\w+)\b/i.exec(stmt);
      const index = /^CREATE\s+INDEX\s+(\w+)\s+ON\s+(\w+)\b/i.exec(stmt);
      if (create) {
        if (tables.has(create[1])) continue;
        tables.add(create[1]);
        missing.push(create[1]);
      } else if (add) {
        const key = add[1] + '.' + add[2];
        if (cols.has(key)) continue;
        missing.push(key);
      } else if (index) {
        const key = index[2] + '.' + index[1];
        if (keys.has(key)) continue;
        missing.push(key);
      } else if (/^ALTER TABLE request_traces MODIFY ts DATETIME\(3\)/i.test(stmt)) {
        const ts = cols.get('request_traces.ts');
        if (ts?.kind === 'datetime' && Number(ts.prec) >= 3) continue;
        missing.push('request_traces.ts DATETIME(3)');
      } else if (file.fileName === '002_fix_users_and_create_refresh.sql') {
        // Do not replay destructive legacy statements when restoring a table
        // or when only the ledger entry was lost.
        if (recorded) {
          if (!/^ALTER TABLE users ADD UNIQUE INDEX/i.test(stmt) || username.length || !cols.has('users.username')) continue;
          missing.push('users.uk_users_username');
        }
        if (/DROP COLUMN password/i.test(stmt) && !cols.has('users.password')) continue;
        if (/DROP INDEX/i.test(stmt) && (!username.length || correctUnique)) continue;
        if (/ADD UNIQUE INDEX/i.test(stmt) && correctUnique) continue;
      } else if (recorded && !(/^INSERT IGNORE INTO admin_metric_thresholds/i.test(stmt)
          && missing.includes('admin_metric_thresholds'))) {
        continue;
      }
      statements.push(stmt);
    }
    plans.set(file.absPath, {
      fileName: file.fileName, recorded, pending: !recorded || statements.length > 0, statements, missing
    });
  }
  return plans;
}
