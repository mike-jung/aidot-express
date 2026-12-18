import { createRow, createWidget, createRowClick, effectiveParams, isRowClickable, newId, validateRowClick } from './compositeSchema.js';
import { validName } from './formFields.js';

export const triggers = screen => (screen?.rows || []).flatMap(r=>r.widgets||[]).filter(w=>isRowClickable(w.kind));
export function linksFor(screens) {
  return screens.flatMap(screen=>triggers(screen).filter(w=>w.onRowClick?.action==='navigate')
    .map(widget=>({screen, widget, target:screens.find(s=>s.id===widget.onRowClick.target),
      issues:validateRowClick(widget,screens,screen.id)})));
}

// Regenerate every local reference, but leave destinations in other screens intact.
export function copyScreen(source,screens,postfix) {
  const copy=JSON.parse(JSON.stringify(source));
  copy.id=newId('screen');
  copy.title+=postfix;
  if(copy.header)copy.header.title=copy.title;
  let i=1;
  const base=source.path.replace(/^\/([^/:{]+)/, '/$1-copy');
  const path=base===source.path?'/copy'+base:base;
  copy.path=path;
  while(screens.some(s=>s.path===copy.path))copy.path=path.replace(/-copy(?=\/|$)|^\/copy(?=\/|$)/,s=>s+'-'+(++i));
  const ids=new Map();
  for(const row of copy.rows||[]){
    row.id=newId('row');
    for(const widget of row.widgets){
      ids.set(widget.id,newId('wdg'));
      widget.id=ids.get(widget.id);
    }
  }
  for(const row of copy.rows||[])for(const widget of row.widgets){
    for(const key of ['targetWidgetId','refreshTargetWidgetId']){
      if(ids.has(widget.config?.[key]))widget.config[key]=ids.get(widget.config[key]);
    }
  }
  return copy;
}
export function changeLink(screens,from,triggerId,to,bindings={},label=''){
  const screen=screens.find(s=>s.id===from);
  const target=screens.find(s=>s.id===to);
  if(!screen||from===to||(to&&!target))throw Error('Invalid destination');
  const button=!triggerId;
  const widget=button?createWidget({kind:'button'}):triggers(screen).find(w=>w.id===triggerId);
  if(!widget || (button&&!target))throw Error('Invalid trigger');
  const params={};
  for(const p of target?effectiveParams(target):[]){
    const value=bindings[p.name]?.trim();
    if(!p.required&&!value)continue;
    if((widget.kind==='button' && !effectiveParams(screen).some(k=>k.name===value))||!validName(p.name)||!validName(value))throw Error('Invalid row field');
    params[p.name]='row.'+value;
  }
  const onRowClick=target?createRowClick({action:'navigate',target:to,params}):createRowClick();
  const rows=button?[...screen.rows,createRow({widgets:[{...widget,title:label.trim()||target.title,onRowClick}]})]:
    screen.rows.map(r=>({...r,widgets:r.widgets.map(w=>w.id===triggerId?{...w,onRowClick}:w)}));
  return screens.map(s=>s===screen?{...screen,rows}:s);
}

