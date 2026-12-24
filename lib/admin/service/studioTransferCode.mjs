// Extend the standard controller template with fixed, reviewed handlers. No
// user text, model response, paths or notification payloads are pasted as code.
import {digest,fail} from './studioCrudSchema.mjs';

const publications={create:'created',update:'updated',delete:'removed'};
const mismatch=()=>fail('컨트롤러 템플릿과 생성 결과가 다릅니다. 원본을 유지합니다.',500);

export const transferChannel=spec=>'studio:'+spec.access+':'+spec.table;

export function transferRoutes(meta,spec,info){
  const extra=[];
  if(spec.realtime){
    meta.realtime={enabled:true,channel:transferChannel(spec),heartbeatSeconds:spec.heartbeatSeconds,notifyOn:spec.notifyOn};
    extra.push({method:'get',path:'/events',type:'sse',handlerName:'events',auth:meta.auth,roles:[]});
  }
  if(spec.fileTransfer){
    Object.assign(meta,{fileTransfer:true,studioManagedFiles:true,
      fileAccess:spec.fileAccess??'admin',filePublicLinks:spec.filePublicLinks??'off',
      fileNamespace:digest(['images',info.databaseKey,spec.table]).slice(0,24)});
  }
  // Keep the static paths ahead of GET /:id in both the console and Express.
  meta.routes.unshift(...extra);
}

export function transferCode(source,spec){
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
  return source;
}
