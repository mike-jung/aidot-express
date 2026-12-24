import path from 'node:path';
import { randomUUID } from 'node:crypto';
import {projectRoot} from './appPaths.js';
import config from '../config/index.js';
import {parseBase64Upload,prepareMultipart} from './uploads.js';
import {privateFileStore,privateName} from './privateFileStore.js';

import { filePolicy } from './filePolicy.js';

const data=process.env.AIDOT_DATA_DIR||process.env.ELECTRON_USER_DATA_PATH||
  process.env.ELECTRON_USER_DATA||path.resolve(projectRoot,'data');
const roots=[path.resolve(projectRoot,config.paths.publicDir),path.resolve(projectRoot,'admin-client/dist')];
const error=(status,message)=>Object.assign(new Error(message),{status});
const missing=()=>error(404,'File not found.');
const denied=()=>error(403,'Access denied.');
const shareId=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// Each controller has one private link registry. A request cannot choose a
// controller, a storage namespace, an account or a publishing permission.
export function createManagedFiles(options) {
  const managed=options!==undefined;
  const spec=managed ? filePolicy(options) : null;
  const base=managed ? spec.basePath+'/files' : '/api/note-files';
  const store=pool=>privateFileStore(data,roots,pool,spec);
  const registry=store('admin');
  const urlFor=(id,fileName)=>base+'/public/'+id+'/'+fileName;

  function policy(){
    if(managed)return {access:spec.fileAccess,publicLinks:spec.filePublicLinks};
    const access=process.env.NOTE_FILES_ACCESS || 'admin';
    const publicLinks=process.env.NOTE_FILES_PUBLIC_LINKS || 'off';
    if(!['admin','owner','members'].includes(access)||!['off','admin','owner'].includes(publicLinks))
      throw error(503,'Check NOTE_FILES_ACCESS and NOTE_FILES_PUBLIC_LINKS.');
    return {access,publicLinks};
  }
  function principal(req){
    const user=req.user;
    if(!user)throw error(401,'Sign in first.');
    if(!['user','admin'].includes(user.realm)||!Number.isSafeInteger(user.id)||user.id<1)throw denied();
    const {access,publicLinks}=policy();
    // Both supported realms historically allow the admin role. A console
    // viewer is not an authenticated business user, even if the numeric IDs match.
    const admin=user.role==='admin';
    if(!admin&&(user.realm!=='user'||user.role!=='user'||access==='admin'))throw denied();
    const scope=admin?'admin':access;
    const pool=scope==='owner'?'owner-'+user.id:scope;
    const canPublish=admin?publicLinks!=='off':publicLinks==='owner';
    return {access,scope,pool,canPublish,publicLinks,uid:user.id,files:store(pool)};
  }
  async function guard(res,run){
    res.set({'Cache-Control':'private, no-store','X-Aidot-File-Access':'private'});
    try{return await run();}
    catch(e){
      if(e.status)throw e;
      throw error(503,'Check private file storage and permissions.');
    }
  }
  function access(req,res,run){
    return guard(res,()=>{
      const actor=principal(req),profile=req.query?.profile;
      if(profile!==undefined&&profile!=='image'&&!(managed&&profile==='file'))throw error(400,'Unsupported profile.');
      return run(actor,profile);
    });
  }
  function visibility(actor,req,bodyValue){
    const query=req.query?.visibility;
    if(query!==undefined&&bodyValue!==undefined)
      throw error(400,'Specify visibility only once.');
    const value=query===undefined?bodyValue:query;
    if(value===undefined||value==='private')return 'private';
    if(value!=='public')throw error(400,'Use visibility=private or visibility=public.');
    if(!actor.canPublish)throw denied();
    return 'public';
  }
  async function write(actor,file,image,mode){
    const link=mode==='public'?{id:randomUUID(),pool:actor.pool}:null;
    // Commit the owner and link before a successful upload is acknowledged.
    // A failed registration also causes the store to remove the new file.
    const saved=await actor.files.write(file,image,async name=>{
      const shared=actor.scope==='members';
      if(shared)await registry.register('publisher',name,{uid:actor.uid});
      if(link){
        try{await registry.register('link',name,link);}
        catch(e){
          if(shared)await registry.forget('publisher',name);
          throw e;
        }
      }
    });
    return {...saved,visibility:mode,publicUrl:link?urlFor(link.id,saved.fileName):null};
  }
  function fileParam(req){
    const name=req.params?.fileName;
    if(typeof name!=='string'||!privateName.test(name))throw missing();
    return name;
  }
  function permits(record,active){
    if(!record||typeof record.id!=='string'||!shareId.test(record.id))return false;
    if(record.pool==='admin')return active.publicLinks!=='off';
    if(active.publicLinks!=='owner')return false;
    return (active.access==='members'&&record.pool==='members')||
      (active.access==='owner'&&typeof record.pool==='string'&&/^owner-[1-9][0-9]{0,15}$/.test(record.pool));
  }
  async function canManage(actor,name){
    if(actor.scope!=='members')return true;
    const owner=await registry.record('publisher',name);
    return owner?.uid===actor.uid;
  }
  async function withLink(actor,row){
    if(!actor.canPublish||!await canManage(actor,row.fileName))return {...row,canPublish:false,publicUrl:null};
    const link=await registry.record('link',row.fileName);
    const url=permits(link,actor)&&link.pool===actor.pool?urlFor(link.id,row.fileName):null;
    return {...row,canPublish:true,publicUrl:url};
  }
  async function changeLink(actor,name,publish){
    if(publish&&!actor.canPublish)throw denied();
    // Check the file through this account's storage even when given a valid ID
    // belonging to another account. Never accept a folder or owner from a body.
    await actor.files.read(name);
    if(!await canManage(actor,name))throw denied();
    if(!publish){
      await registry.forget('link',name);
      return {fileName:name,publicUrl:null};
    }
    const record={id:randomUUID(),pool:actor.pool};
    try{await registry.register('link',name,record);}
    catch(e){if(e.code!=='EEXIST')throw e;}
    const result=await withLink(actor,{fileName:name});
    if(!result.publicUrl)throw error(409,'Check the file status and try again.');
    return {fileName:name,publicUrl:result.publicUrl};
  }
  function sendFile(res,name,{bytes,type},published=false){
    const disposition=published&&type.startsWith('image/')?'inline':'attachment';
    res.set({'Content-Type':type,'Content-Disposition':disposition+'; filename="'+name+'"',
      'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",
      'Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive'});
    if(published)res.set('X-Aidot-File-Access','published');
    res.send(bytes);
  }

  return Object.freeze({
    permissions(req,res){
      return access(req,res,({access,scope,publicLinks,canPublish})=>({access,scope,publicLinks,canPublish}));
    },
    list(req,res){
      return access(req,res,async(actor,profile)=>{
        const rows=await actor.files.list(managed ? profile!=='file' : profile==='image', managed && profile==='file');
        // Bound the number of open descriptors for a large library.
        for(let i=0;i<rows.length;i+=12){
          const chunk=await Promise.all(rows.slice(i,i+12).map(row=>withLink(actor,row)));
          for(const [j,row] of chunk.entries())rows[i+j]=row;
        }
        return rows;
      });
    },
    upload(params,req,res){
      return access(req,res,(actor,profile)=>{
        if(profile==='image')throw error(400,'Use multipart for images.');
        const mode=visibility(actor,req,req.body?.visibility);
        return write(actor,parseBase64Upload(params),false,mode);
      });
    },
    multipart(req,res){
      return access(req,res,async(actor,profile)=>{
        const fields={visibility:undefined};
        const image=managed ? profile!=='file' : profile==='image';
      const [file]=await prepareMultipart(req,image?'image':undefined,true,fields);
        return write(actor,file,image,visibility(actor,req,fields.visibility));
      });
    },
    download(req,res){
      return access(req,res,async actor=>{
        const name=fileParam(req);
        sendFile(res,name,await actor.files.read(name));
      });
    },
    publish(req,res){return access(req,res,actor=>changeLink(actor,fileParam(req),true));},
    unpublish(req,res){return access(req,res,actor=>changeLink(actor,fileParam(req),false));},
    publicFile(req,res){
      return guard(res,async()=>{
        const name=fileParam(req),id=req.params.shareId,active=policy();
        if(active.publicLinks==='off'||typeof id!=='string'||!shareId.test(id))throw missing();
        const link=await registry.record('link',name);
        if(!permits(link,active)||link.id!==id)throw missing();
        const content=await store(link.pool).read(name);
        // If the link was revoked while the file was being read, do not send it.
        const now=await registry.record('link',name);
        if(now?.id!==id||now.pool!==link.pool||!permits(now,policy()))throw missing();
        sendFile(res,name,content,true);
      });
    }
  });
}
