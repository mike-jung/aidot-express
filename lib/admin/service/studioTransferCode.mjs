// Extend the standard controller template with fixed, reviewed handlers. No
// user text, model response, paths or notification payloads are pasted as code.
import {digest,fail} from './studioCrudSchema.mjs';

const images=[
  ['post','/files/multipart','uploadImage','upload(req)'],
  ['get','/files','listImages','list(req)'],
  ['get','/files/:fileName','downloadImage','download(req, res)']
];
const publications={create:'created',update:'updated',delete:'removed'};
const mismatch=()=>fail('컨트롤러 템플릿과 생성 결과가 다릅니다. 원본을 유지합니다.',500);

export const transferChannel=spec=>'studio:'+spec.access+':'+spec.table;

export function transferRoutes(meta,spec){
  const extra=[];
  if(spec.realtime){
    meta.realtime={enabled:true,channel:transferChannel(spec),heartbeatSeconds:spec.heartbeatSeconds,notifyOn:spec.notifyOn};
    extra.push({method:'get',path:'/events',type:'sse',handlerName:'events',auth:meta.auth,roles:[]});
  }
  if(spec.fileTransfer){
    meta.fileTransfer={enabled:true,profile:'image',maxMB:5,api:meta.basePath+'/files'};
    for(const [method,path,handlerName] of images)
      extra.push({method,path,handlerName,type:'custom',auth:true,roles:['admin']});
  }
  // Keep the static paths ahead of GET /:id in both the console and Express.
  meta.routes.unshift(...extra);
}

export function transferCode(source,spec,info){
  if(spec.realtime){
    const hello="    req.sse.send({ event: 'hello'";
    if(!source.includes(hello))mismatch();
    source=source.replace(hello,'    req.sse.setHeartbeat('+spec.heartbeatSeconds+');\n'+hello);
    const emitted=[];
    source=source.replace(/^    (sseHub\.publish\(REALTIME_CHANNEL, \{ action: '(created|updated|removed)',.*\);)\n/gm,
      (_,line,event)=>{
        emitted.push(event);
        // SQL with no affected rows must never signal a phantom edit.
        return spec.notifyOn.includes(event)?'    if (result?.rowsAffected > 0) '+line+'\n':'';
      });
    const expected=spec.actions.map(a=>publications[a]).filter(Boolean);
    if(emitted.length!==expected.length||expected.some(e=>!emitted.includes(e)))mismatch();
  }
  if(spec.fileTransfer){
    const key=digest(['images',info.databaseKey,spec.table]).slice(0,24);
    const anchor='\n@Controller(';
    if(!source.includes(anchor))mismatch();
    source=source.replace(anchor,"\nimport { privateImages } from '@aidot/core/studioTransfer.js';\n"+
      "const images = privateImages('"+spec.table+"', '"+key+"');\n"+anchor);
    for(const [,,name,call] of images){
      const start=source.indexOf('  async '+name+'(params) {');
      const end=source.indexOf('\n  }',start);
      if(start<0||end<0||!source.slice(start,end).includes('return { ok: true, params };'))mismatch();
      const output=name==='downloadImage'?'await images.'+call:'return { data: await images.'+call+' }';
      source=source.slice(0,start)+'  async '+name+'(params, req, res) {\n'+
        "    res.set('Cache-Control', 'private, no-store');\n    "+output+';'+source.slice(end);
    }
  }
  return source;
}
