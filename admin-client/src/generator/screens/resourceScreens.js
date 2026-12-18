import { createCompositeSpec, createRow, createWidget, createRowClick, createDataSource } from './compositeSchema.js';
import { addSuggestedFields, validName } from './formFields.js';

// Only infer conventional, single-key CRUD routes. Do not try a handler to learn what it does.
export function resourceRoutes(controller) {
  const base = String(controller.basePath || controller.base_path || '').replace(/\/+$/, '');
  if (!/^\/api\/(?!admin(?:\/|$)|auth(?:\/|$))[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/i.test(base)) return null;
  const routes = (controller.routes || []).map(r => {
    const suffix = String(r.path ?? '').replace(/\/+$/, '');
    const path = suffix === base || suffix.startsWith(base + '/') ? suffix : base + (suffix ? '/' + suffix.replace(/^\//,'') : '');
    return {method: String(r.method || '').toUpperCase(), path, handlerName:r.handler || r.handlerName};
  });
  const one = (method, path) => {
    const matches = routes.filter(r=>r.method===method && r.path===path);
    return matches.length===1 ? matches[0] : undefined;
  };
  const list = one('GET', base);
  if (!list) return null;
  const details = routes.filter(r => r.method==='GET' && /^\/:[A-Za-z_]\w*$/.test(r.path.slice(base.length)));
  const detail = details.length===1 ? details[0] : undefined;
  const key = detail?.path.slice(base.length+2);
  if (key && !validName(key)) return null;
  const edit = detail && (one('PUT',detail.path) || one('PATCH',detail.path));
  return { id:controller.id, base, key, list, detail, create:one('POST',base), edit };
}

// Only use read-only metadata endpoints. Never send POST/PUT/PATCH probes.
export async function readResource(controller, get) {
  const info = resourceRoutes(controller);
  if (!info) return null;
  await Promise.all([info.create,info.edit].filter(Boolean).map(async route => {
    const {method,path:fullPath,handlerName} = route;
    const results = await Promise.allSettled([
      get('/api/admin/routes/parameters',{method,fullPath}),
      handlerName ? get('/api/admin/screen-wizard/analyze',{controllerId:controller.name || controller.id, handler:handlerName}) : null,
    ]);
    const hints = (results[0].value?.parameters || []).filter(p=>p.in==='body');
    const analysis = results[1].value;
    const inputs = analysis?.method === method && analysis?.fullPath?.replace(/\/+$/,'') === fullPath
      ? (analysis.inputs || []).filter(p=>['body','body-or-query'].includes(p.source)) : [];
    route.fields = addSuggestedFields([], [...hints,...inputs], fullPath).filter(f=>f.name!==info.key);
  }));
  return info;
}

const labels = {
  ko:['목록','상세','등록','수정','현재 값','저장'],
  en:['List','Details','Create','Edit','Current values','Save'],
};

export function resourceScreens(screens, info, title, rowKey=info?.key, lang='ko') {
  const [listTitle,detailTitle,createTitle,editTitle,currentTitle,save] = labels[lang] || labels.en;
  if (!info?.list || !title?.trim() || /[<>{}\x00-\x1f]|\*\//.test(title) || (info.detail && !validName(rowKey))) return [];
  const root='/work/'+info.base.slice(5);
  let base=root;
  for(let n=2;screens.some(s=>s.path===base || s.path?.startsWith(base+'/'));n++)base=root+'-'+n;
  function make(kind,label,suffix='') {
    return {...createCompositeSpec({title:title.trim()+' '+label,path:base+suffix}),screenKind:kind};
  }
  const list=make('list',listTitle);
  const detail=info.detail && make('detail',detailTitle,'/detail/:'+info.key);
  const create=info.create?.fields?.length && make('form-new',createTitle,'/new');
  const edit=detail && info.edit?.fields?.length && make('form-edit',editTitle,'/edit/:'+info.key);
  function add(screen,kind,caption,route) {
    const widget=createWidget({kind});
    widget.title=caption;
    if(route) {
      widget.source=createDataSource('endpoint',{...route,controllerId:info.id});
      if(route.handlerName)widget.source.handlerName=route.handlerName;
    }
    screen.rows.push(createRow({widgets:[widget]}));
    return widget;
  }
  function link(widget,target,field) {
    widget.onRowClick=createRowClick({action:'navigate',target:target.id,params:field?{[info.key]:'row.'+field}:{}});
  }
  const table=add(list,'list',list.title,info.list);
  table.config.maxRows=30;
  if (detail) {
    link(table,detail,rowKey);
    add(detail,'detail',detail.title,info.detail);
    if(edit)link(add(detail,'button',editTitle),edit,info.key);
    link(add(detail,'button',listTitle),list);
  }
  if(create)link(add(list,'button',createTitle),create);
  for(const [screen,route] of [[create,info.create],[edit,info.edit]]) {
    if(!screen)continue;
    if(screen===edit)add(screen,'detail',currentTitle,info.detail);
    const form=add(screen,'form',screen.title,route);
    // An explicit empty default can override the record fetched by the detail widget.
    const fields=route.fields.map(f=>{
      const field={...f};
      if(screen===edit && field.default==='')delete field.default;
      return field;
    });
    form.config={fields,buttonLabel:save,submitLabel:save,confirmBeforeSubmit:true};
    link(add(screen,'button',listTitle),list);
  }
  return [list,detail,create,edit].filter(Boolean);
}
