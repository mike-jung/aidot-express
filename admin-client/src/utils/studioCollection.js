import {safeGroup,secret,varName} from './apiCollections.js';
import {parseTemplate} from './apiRequestDraft.js';
import {collectionQuestion} from '../../../lib/admin/service/studioTestQuestions.mjs';
import words from '../locales/ui/studioCollection.js';

export const accountCollectionKey=user=>'aidot:requests:v1:'+encodeURIComponent(user?.username||user?.sub||user?.id||'guest');
const protectedName=s=>secret.test(s)||/passcode|^otp$|^pin$|^jwt$|^key$|^auth$|accesskey|authorization|recovery/i.test(s);
const visible=k=>varName(k)&&!protectedName(k);
const safeLabel=s=>!protectedName(s)&&!/@|\/\/|[0-9]{7,}/.test(s);
function inspectDraft(entry){
  const fields={path:[],query:[],body:[]},uses=new Set();
  const refs=v=>{
    for(const m of String(v).matchAll(/\{\{\s*([a-z_]\w*)\s*\}\}/ig))if(visible(m[1]))uses.add(m[1]);
  };
  function one(kind,key,value){
    if(visible(key))fields[kind].push(key);
    refs(value);
  }
  for(const [k,v] of Object.entries(entry.draft.pathParams))one('path',k,v);
  for(const {key,value,enabled} of entry.draft.queryParams)if(enabled)one('query',key,value);
  for(const {value,enabled} of entry.draft.headers)if(enabled)refs(value);
  if(entry.draft.body.trim()){
    const data=parseTemplate(entry.draft.body);
    fields.body=Object.keys(data||{}).filter(visible);
    refs(entry.draft.body);
  }
  return {fields,uses};
}

export function inspectCollection(text,user,previous,locale='ko',read=k=>localStorage.getItem(k)){
  const query=collectionQuestion(text,previous);
  if(!query)return;
  const t=k=>words[k][locale==='en'?1:0];
  const result=(message,rows=[],question=query)=>({role:'assistant',content:'',complete:true,collectionContext:question,
    task:{source:'standard',action:'tester.collection',title:t('title'),status:'done',tools:['console'],message,rows}});
  try{
    const raw=JSON.parse(read(accountCollectionKey(user))||'[]');
    if(!Array.isArray(raw))return result(t('invalid'));
    if(!raw.length)return result(t('empty'));
    const all=raw.map(safeGroup);
    const normalize=name=>name.normalize('NFC').trim().toLowerCase();
    const options=query.title?all.filter(g=>normalize(g.name)===normalize(query.title)):all;
    if(!options.length)return result(t('absent'));
    if(query.inventory||options.length!==1)return result(query.inventory?t('inventory').replace('{n}',String(options.length)):t('select'),options.slice(0,100).map(g=>({
      [t('group')]:safeLabel(g.name)?g.name:t('hidden'),[t('count')]:g.requests.length})),null);
    const group=options[0],rows=[],source=new Map();
    if([query.variable,query.field].some(v=>v&&!visible(v)))return result(t('secret'),[],null);
    if(query.step!==null&&(!Number.isSafeInteger(query.step)||query.step<1||query.step>group.requests.length))return result(t('absent'),[],null);
    const capturePath=value=>value.split('.').every(k=>visible(k)||/^\d{1,4}$/.test(k))?value:t('hidden');
    for(const [index,entry] of group.requests.entries()){
      const {fields,uses}=inspectDraft(entry),rule=entry.rule,n=index+1;
      const captures=rule.as&&visible(rule.as)?rule.as:'';
      const used=[...uses].filter(v=>!query.variable||query.variable===v);
      if((query.step===null||query.step===n)&&(!query.variable||used.length||query.variable===captures)){
        const format=kind=>fields[kind].slice(0,30).join(', ')||'—';
        const where=Object.keys(fields).filter(k=>fields[k].includes(query.field)).map(t);
        const endpoint=entry.fullPath.replace(/\/\d+(?=\/|$)/g,'/:id');
        rows.push({[t('step')]:n,API:entry.method+' '+(safeLabel(endpoint)?endpoint:t('hidden')),
          ...(query.field?{[t('field')]:query.field+' · '+(where.join(', ')||t('no'))}:
            {[t('path')]:format('path'),[t('query')]:format('query'),[t('body')]:format('body')}),
          [t('status')]:rule.status||'2xx',
          [t('test')]:[rule.path,...(rule.checks||[]).map(c=>c.path)].filter(Boolean).map(capturePath).join(', ')||'—',
          [t('capture')]:captures?capturePath(rule.from)+' → '+captures:'—',
          [t('origin')]:used.slice(0,20).map(v=>v+' ← '+(source.get(v)||t('missing'))).join('\n')||'—'});
      }
      if(captures)source.set(captures,n+t('earlier')+' · '+capturePath(rule.from));
    }
    return result(rows.length?t('local'):query.variable?t('noVar'):t('absent'),rows,{...query,title:group.name});
  }catch{return result(t('invalid'),[],null);}
}
