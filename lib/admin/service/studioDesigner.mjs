// Store the same composite screen document the visual wizard creates. The installed server
// contains the compiled console, so no browser or Vite source import belongs in this tool.
import { isDeepStrictEqual } from 'node:util';
import container from '../../../src/core/container.js';
import { aiAssistantEnabled } from '../../../src/core/featureSwitches.mjs';
import { listRegisteredControllers } from '../../../src/core/controllerLoader.js';
import { normalizeCrud, digest, conflict, fail } from './studioCrudSchema.mjs';
import { replyInEnglish } from './studioLanguage.mjs';

const pending = new Set();
const stem = table => table.split('_').map(word => word[0].toUpperCase() + word.slice(1)).join('');
const canonical = name => name.normalize('NFC').trim().toLowerCase();

function guard(ctx) {
  const user = ctx?.req?.user;
  if (!aiAssistantEnabled() || user?.realm !== 'admin' || user.role !== 'admin' ||
      ctx.req.viaTicket || user.viaTicket || (user.id == null && !user.username)) {
    fail('AI 작업실에서 관리자 계정으로 로그인해야 화면을 만들 수 있습니다.', 403);
  }
  ctx.signal?.throwIfAborted();
}

function service(ctx) {
  const provided = ctx.services?.screenProjectService;
  if (provided) return provided;
  if (!container.has('ScreenProjectService')) fail('화면 디자이너가 준비되지 않았습니다.', 503);
  return container.resolve('ScreenProjectService');
}

function normalize(input) {
  if (!Array.isArray(input?.fields)) fail('목록에서 표시할 열을 지정합니다.');
  const fields = input.fields.map(field => typeof field === 'string' ? {name:field} : field)
    .filter(field => field?.name !== 'id').map(field => ({ ...field, type:field?.type ?? 'varchar' }));
  const spec = normalizeCrud({ table:input.table, fields, actions:['list'], access:input.access });
  const framework = input.framework === 'vue' ? 'vue3' : input.framework ?? 'vue3';
  if (!['vue3', 'react'].includes(framework)) fail('화면 형식은 Vue 3 또는 React를 선택합니다.');
  const basePath = input.basePath ?? '/api/' + spec.table;
  if (basePath !== '/api/' + spec.table) fail('선택한 업무 테이블과 일치하는 목록 API만 연결할 수 있습니다.');
  if (input.name != null && (typeof input.name !== 'string' ||
      !/^[\p{L}\p{N} ._()·-]{1,60}$/u.test(input.name.trim()) || !/[\p{L}\p{N}]/u.test(input.name))) {
    fail('프로젝트 이름은 문자와 숫자를 포함해 60자 이내로 입력합니다.');
  }
  return { ...spec, framework, basePath, name:input.name?.trim(), pendingApi:input.pendingApi === true };
}

// Bind only a fixed local read operation. A model cannot supply URLs, credentials, JS or HTML.
function endpoint(spec, beforeApproval) {
  const matches = [];
  for (const controller of listRegisteredControllers()) {
    for (const route of controller.routes) {
      const full = (controller.basePath + '/' + route.path).replace(/\/+/g,'/').replace(/\/$/, '');
      if (full === spec.basePath && route.method.toLowerCase() === 'get' && !route.sse) {
        matches.push({ controllerId:controller.name, handlerName:route.handler,
          access:route.guard?.type === 'auth' ? 'auth' : 'public' });
      }
    }
  }
  if (beforeApproval && spec.pendingApi) {
    return { controllerId:stem(spec.table) + 'Controller', handlerName:'list', access:spec.access };
  }
  if (matches.length !== 1) conflict('먼저 GET ' + spec.basePath + ' 목록 API 하나를 등록합니다.');
  const target = matches[0];
  if (!/^[A-Za-z_]\w*$/.test(target.controllerId) || !/^[A-Za-z_]\w*$/.test(target.handlerName)) {
    fail('목록 API의 컨트롤러 이름과 함수를 확인합니다.');
  }
  return target;
}

function documentFor(spec, name, target) {
  const { table, basePath, framework } = spec;
  const title = name;
  const path = '/' + table.replaceAll('_','-');
  const key = digest([name,table,framework]).slice(0,12);
  const screenId = 'composite_' + key;
  const columns = spec.fields.map(field => field.name);
  const widget = {
    id:'wdg_' + key, kind:'list', title,
    source:{ type:'endpoint', method:'GET', path:basePath, resultKey:'data',
      controllerId:target.controllerId, handlerName:target.handlerName },
    config:{ maxRows:20, columns:columns.map(name => ({ name, label:name })) },
    style:{ height:'auto', padding:16, border:true, shadow:'none', bgColor:'#ffffff' },
    onRowClick:{ action:'none', target:'', params:{} },
  };
  const project = {
    name, description:'GET ' + basePath + ' 목록 화면',
    config:{ clientFramework:framework === 'react' ? 'react' : 'vue', apiTransport:'http', cssFramework:'bootstrap', apiBaseUrl:'' },
    layout:{ kind:'sidebar-left', title:{ text:name },
      sidebar:{ items:[{ id:'menu_' + key, label:title, path, icon:'bi-list-ul', screenId }] } },
    screens:[{
      id:screenId, kind:'composite', screenKind:'list', title, path,
      header:{ kind:'page-title', title, subtitle:'GET ' + basePath },
      rows:[{ id:'row_' + key, widths:[12], widgets:[widget], style:{ gap:16, padding:0, bgColor:'transparent' } }],
      params:[], customVars:[], customFns:[],
    }],
    vars:[],
  };
  return { project, screen:{ name, path, framework, route:basePath, columns, screenId } };
}

async function prepare(input, ctx, beforeApproval) {
  guard(ctx);
  const spec = normalize(input);
  const projects = service(ctx);
  const names = new Set((await projects.listAllBrief()).map(row => canonical(row.name)));
  guard(ctx);
  const target = endpoint(spec, beforeApproval);
  const defaultName = spec.name || (spec.table === 'snack' ? '간식' : stem(spec.table)) + ' 목록';
  let name = defaultName;
  for (let i = 2; names.has(canonical(name)); i++) name = defaultName + ' (' + i + ')';
  const { project, screen } = documentFor(spec, name, target);
  const en=replyInEnglish(ctx.req,ctx.req.body?.message);
  const warnings = [];
  if (name !== defaultName) warnings.push(en?'A new name keeps the existing screen intact.':'기존 화면을 보존하기 위해 새 이름을 제안했습니다.');
  if (target.access === 'auth') warnings.push(en?'This API requires sign-in. Set up authentication in the exported app.':'로그인이 필요한 API입니다. 내보낸 앱에서도 인증을 설정합니다.');
  const frameworkName = spec.framework === 'react' ? 'React' : 'Vue 3';
  const operations = en?[
    'Save '+name+' in Screen Designer for '+frameworkName+'.',
    'When the screen opens, load '+screen.columns.join(', ')+' from GET '+spec.basePath+'.',
  ]:[
    '화면 디자이너에 ' + name + ' 프로젝트를 저장합니다. 내보내기 형식은 ' + frameworkName + '입니다.',
    '화면을 열면 GET ' + spec.basePath + '로 요청해 ' + screen.columns.join(', ') + ' 항목을 목록에 표시합니다.',
  ];
  const fingerprint = digest([project, target.access, spec.fields]);
  const preview = { spec, screen, fingerprint, access:target.access, basePath:spec.basePath,
    routes:[{ method:'GET', path:spec.basePath }], operations, files:[], warnings };
  return { projects, project, preview };
}

export async function inspectDesigner(spec, ctx) {
  guard(ctx);
  await ctx.progress?.('screen_designer','화면 디자이너의 프로젝트 이름과 목록 API를 확인합니다.');
  return (await prepare(spec, ctx, true)).preview;
}

export async function applyDesigner(spec, ctx) {
  guard(ctx);
  if (!ctx.expected?.fingerprint) conflict('먼저 화면 디자이너 미리보기를 확인합니다.');
  await ctx.progress?.('screen_designer','화면 디자이너에 목록 화면을 저장하고 다시 읽어 확인합니다.');
  const { projects, project, preview } = await prepare(spec, ctx, false);
  guard(ctx);
  if (ctx.expected.fingerprint !== preview.fingerprint) conflict('프로젝트 이름이나 API가 변경되었습니다. 다시 확인합니다.');
  const key = canonical(project.name);
  if (pending.has(key)) conflict('같은 프로젝트를 저장하고 있습니다.');
  pending.add(key);
  try {
    const created = await projects.create(project);
    const id = Number(created?.id);
    const row = Number.isSafeInteger(id) && id > 0 && await projects.findById(id);
    if (!row || row.name !== project.name || row.config?.clientFramework !== project.config.clientFramework ||
        row.config.apiTransport !== 'http' || row.layout?.sidebar?.items?.[0]?.path !== preview.screen.path ||
        !isDeepStrictEqual(row.screens, project.screens)) {
      fail('저장한 화면을 다시 확인할 수 없습니다. 화면 디자이너에서 프로젝트 목록을 확인합니다.', 500);
    }
    const root = '/screen-designer/' + id;
    return { ...preview, registered:true, screen:{ ...preview.screen, projectId:id,
      previewUrl:root + '?tab=preview', editUrl:root + '/screen/' + preview.screen.screenId,
      exportUrl:root + '?tab=export' } };
  } finally {
    pending.delete(key);
  }
}
