import { opendir, lstat } from 'node:fs/promises';
import { existingDirs } from '../../../src/core/appPaths.js';
import { listAvailableControllers } from '../../../src/core/controllerLoader.js';
import jobs from '../../../src/core/backgroundJobs.js';
import traces from '../../../src/core/traceStore.js';
import writer from '../../../src/core/traceWriter.js';
import config from '../../../src/config/index.js';
import { choice, codeName, duration, numeric, period, service, summary } from './studioObserveShared.mjs';

const methods = ['GET','POST','PUT','PATCH','DELETE','OPTIONS','HEAD'];
const levels = ['ERROR','WARN','INFO','DEBUG','VERBOSE','TRACE','FATAL'];
const jobStates = ['RUNNING','SUCCESS','FAILED','CANCELLED','EMPTY'];

export async function logs(ctx) {
  const {text} = ctx;
  const seconds = period(text, 3600, 86400);
  const errors = /오류|에러|실패|error|failed/i.test(text);
  const warn = /경고|warn/i.test(text);
  const result = await service(ctx, 'LogsService').query({
    levels:[...(errors ? ['ERROR','FATAL'] : []), ...(warn ? ['WARN'] : [])],
    kinds:/\bsql\b/i.test(text) ? ['sql'] : [],
    sinceMs:seconds * 1000, files:5, maxBytes:Math.min(config.logView?.queryMaxBytes || Infinity, 4 * 1024 * 1024), limit:500,
  });
  // Filters are chosen locally. The model cannot supply a raw search term, path or regex.
  const counts = new Map();
  for (const row of result.rows) {
    const level = choice(row.level, levels);
    const kind = choice(row.kind, ['general','error','sql','http','system','admin','app','server','db','internal','access']);
    const key = level + '/' + kind;
    const group = counts.get(key) ?? {level, kind, count:0};
    group.count++;
    counts.set(key, group);
  }
  const truncated = result.partial || result.total > result.rows.length;
  return summary(`최근 ${duration(seconds)} 로그를 최대 5개 파일·500건에서 집계했습니다. ${truncated ? '최신 표본만 포함합니다.' : '원문과 요청 번호는 제외합니다.'}`,
    [...counts.values()].sort((a,b) => b.count - a.count));
}

export function trace({text, services}) {
  const store = services?.traceStore ?? traces;
  const stats = (services?.traceWriter ?? writer).status();
  const sample = store.recentFromMemory(200);
  const failures = /오류|에러|실패|error|failed/i.test(text);
  const slow = /느린|지연|slow/i.test(text);
  const slowMs = Number(config.trace?.slowMs) || 500;
  const groups = new Map();
  for (const row of sample) {
    const status = numeric(row.status), ms = numeric(row.durationMs);
    if ((failures && status < 400) || (slow && ms < slowMs)) continue;
    const method = choice(row.method, [...methods, 'TASK']);
    const code = status >= 100 && status <= 599 ? Math.floor(status / 100) + 'xx' : '—';
    const key = method + '/' + code;
    const group = groups.get(key) ?? {method, status:code, count:0, maxMs:0, total:0};
    group.count++;
    group.maxMs = Math.max(group.maxMs, ms ?? 0);
    group.total += ms ?? 0;
    groups.set(key, group);
  }
  const filter = (failures ? ' HTTP 400 이상.' : '') + (slow ? ` ${slowMs}ms 이상.` : '');
  return summary(`최근 메모리 추적 ${sample.length}건을 확인했습니다.${filter} 저장 대기 ${numeric(stats.queue)}건, 누적 유실 ${numeric(stats.droppedTotal)}건입니다.`,
    [...groups.values()].map(({total,...row}) => ({...row, avgMs:numeric(total/row.count)})));
}

export async function background({text, services}) {
  const source = services?.backgroundJobs ?? jobs;
  if (/이력|실행\s*기록|history|recent runs/i.test(text)) {
    const {items} = await source.jobHistory(null, 20);
    return summary('최근 백그라운드 실행 이력을 최대 20건 표시합니다.',
      items.map(r => ({job:codeName(r.jobId), status:choice(r.status, jobStates), durationMs:numeric(r.durationMs)})));
  }
  const state = source.jobsHealth();
  return summary(`백그라운드 작업 ${numeric(state.registered)}개 중 ${numeric(state.running)}개가 실행 중입니다.`,
    source.listJobs().map(r => ({
      job:codeName(r.id), kind:choice(r.kind,['scheduled','worker','process']), running:!!r.current,
      runs:numeric(r.runs), failures:numeric(r.failures), last:choice(r.last?.status,jobStates),
    })));
}

function routeTemplate(base, sub) {
  const route = [base, sub].join('/').replace(/\/+/g, '/').replace(/\/$/, '');
  if (!route.startsWith('/api/') || /^\/api\/admin(?:\/|$)/i.test(route) || route.length > 200) return null;
  // Static route templates from the registered catalog only. An observed request
  // path may contain identifiers and is never an acceptable substitute.
  for (const segment of route.slice(1).split('/')) {
    if (codeName(segment.replace(/^:/,'')) === '—') return null;
  }
  return route;
}

export async function routes({services}) {
  const catalog = await (services?.listAvailableControllers ?? listAvailableControllers)();
  const rows = [];
  for (const c of catalog) {
    if (!c.file || /(?:^|[\\/])lib[\\/]admin[\\/]/i.test(c.file)) continue;
    for (const r of c.routes) {
      const path = routeTemplate(c.basePath, r.path || '/');
      const method = choice(String(r.method).toUpperCase(), methods);
      if (path && method !== '—') rows.push({method, path, controller:codeName(c.name), handler:codeName(r.handler), sse:!!r.sse});
    }
  }
  return summary('등록된 업무 API의 경로 형식입니다. 관리자 주소와 실제 호출 값은 제외합니다.', rows);
}

export async function workspace(ctx) {
  const state = await service(ctx, 'WorkspaceLoadService').list();
  const pending = /미등록|미로딩|안\s*올라|등록되지|불러오지|not loaded|unloaded|unregistered/i.test(ctx.text);
  const focus = [
    ['controllers', /컨트롤러|콘트롤러|controller/i], ['services', /서비스|service/i], ['sql', /\bsql\b/i],
  ].filter(([,pattern]) => pattern.test(ctx.text)).map(([key]) => key);
  const types = focus.length ? focus : ['controllers','services','sql'];
  const rows = types.flatMap(type => state[type].filter(f => !pending || !f.loaded)
    .map(f => ({type, name:codeName(f.name), loaded:!!f.loaded})));
  return summary(`${pending ? '등록되지 않은 파일' : '업무 파일'} ${rows.length}건을 확인했습니다.`, rows);
}

export async function scenarios({services, signal}) {
  // The existing store uses files, not a service. Inspect the directory only:
  // never open scenario payloads containing headers, variables or credentials.
  const dirs = (services?.existingDirs ?? existingDirs)('scenarios');
  const rows = [];
  for (const dir of dirs) {
    if (!(await lstat(dir)).isDirectory()) continue;
    for await (const file of await opendir(dir)) {
      signal?.throwIfAborted();
      if (!file.isFile() || !/\.json$/i.test(file.name)) continue;
      const id = /^sc_[a-f0-9]{10}\.json$/i.test(file.name) ? file.name.slice(0,-5) : '—';
      rows.push({index:rows.length + 1, id});
      if (rows.length >= 1000) return summary('최대 1,000개의 시나리오 파일을 확인했습니다.', rows);
    }
  }
  return summary(`시나리오 파일 ${rows.length}건입니다. 서버가 발급한 번호만 표시합니다. 실행 내용은 읽지 않았습니다.`, rows);
}

export async function screens(ctx) {
  const projects = await service(ctx, 'ScreenProjectService').listAllBrief();
  return summary(`저장된 화면 프로젝트는 ${projects.length}개입니다. 프로젝트별 화면은 “화면 프로젝트 목록”에서 확인합니다.`,
    [{projects:projects.length}]);
}
