// Runtime for generated business controllers. It accepts one validated image,
// never an arbitrary path. These files are not served by express.static.
import fs, {constants} from 'node:fs/promises';
import path from 'node:path';
import {projectRoot} from './appPaths.js';
import config from '../config/index.js';
import {IMAGE_MAX_BYTES,parseImageUpload} from './uploads.js';

const imageName=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/;
const mime={jpg:'image/jpeg',png:'image/png',webp:'image/webp'};
const pending=new Set();
const failure=(status,message)=>Object.assign(new Error(message),{status});
const missing=()=>failure(404,'요청한 이미지가 없습니다.');
const unavailable=()=>failure(503,'비공개 이미지 저장소 경로와 권한을 확인합니다.');
const regular=stat=>stat.isFile()&&stat.nlink===1&&stat.size>0&&stat.size<=IMAGE_MAX_BYTES;
const inside=(parent,child)=>{
  const rel=path.relative(parent,child);
  return !rel || !(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel));
};

// Reject symlink / junction directories. A deployment pointing its application
// data at a static root must not accidentally turn this API into public storage.
async function directory(folder,create=false) {
  const roots=[path.resolve(projectRoot,config.paths.publicDir),path.resolve(projectRoot,'admin-client/dist')];
  for(const root of roots){
    if(inside(root,folder)||inside(folder,root))throw unavailable();
    try{
      const actual=await fs.realpath(root);
      if(inside(actual,folder)||inside(folder,actual))throw unavailable();
    }catch(error){if(error.code!=='ENOENT')throw error;}
  }
  const parts=[];
  for(let p=folder;path.dirname(p)!==p;p=path.dirname(p))parts.push(p);
  for(const part of parts.reverse()){
    let stat;
    try{stat=await fs.lstat(part);}
    catch(error){
      if(error.code!=='ENOENT')throw error;
      if(!create)return false;
      try{await fs.mkdir(part,{mode:0o700});}catch(e){if(e.code!=='EEXIST')throw e;}
      stat=await fs.lstat(part);
    }
    if(!stat.isDirectory()||stat.isSymbolicLink())throw unavailable();
  }
  return true;
}

async function storage(fn){
  try{return await fn();}
  catch(error){if(error.status)throw error;throw unavailable();}
}
const profile=req=>{
  if(req.query?.profile!==undefined&&req.query.profile!=='image')
    throw failure(400,'이미지 전송에는 profile=image를 사용합니다.');
  if(req.user?.role!=='admin')throw failure(403,'관리자 권한이 필요합니다.');
};

export function privateImages(table,namespace) {
  if(!/^[a-z][a-z0-9_]{0,47}$/.test(table)||!/^[a-f0-9]{24}$/.test(namespace))throw unavailable();
  const data=process.env.AIDOT_DATA_DIR||process.env.ELECTRON_USER_DATA_PATH||
    process.env.ELECTRON_USER_DATA||path.resolve(projectRoot,'data');
  const folder=path.resolve(data,'.studio-files',table,namespace);
  const describe=(fileName,size)=>({fileName,size,url:'/api/'+table+'/files/'+fileName});
  return {
    async upload(req){
      profile(req);
      const {bytes,name}=await parseImageUpload(req);
      return storage(async()=>{
        await directory(folder,true);
        const target=path.join(folder,name);
        const handle=await fs.open(target,'wx',0o600);
        pending.add(target);
        try{
          await handle.writeFile(bytes);
          await handle.close();
        }catch(error){
          await handle.close().catch(()=>{});
          await fs.unlink(target).catch(()=>{});
          throw error;
        }finally{pending.delete(target);}
        return describe(name,bytes.length);
      });
    },
    async list(req){
      profile(req);
      return storage(async()=>{
        if(!await directory(folder))return [];
        const rows=[];
        for(const item of await fs.readdir(folder,{withFileTypes:true})){
          if(!item.isFile()||!imageName.test(item.name))continue;
          const target=path.join(folder,item.name);
          if(pending.has(target))continue;
          const stat=await fs.lstat(target);
          if(regular(stat))rows.push({...describe(item.name,stat.size),uploadedAt:stat.mtime.toISOString()});
        }
        return rows.sort((a,b)=>b.uploadedAt.localeCompare(a.uploadedAt)).slice(0,200);
      });
    },
    async download(req,res){
      profile(req);
      const name=req.params.fileName;
      const ext=typeof name==='string'&&imageName.exec(name)?.[1];
      if(!ext)throw missing();
      const bytes=await storage(async()=>{
        const target=path.join(folder,name);
        if(pending.has(target)||!await directory(folder))throw missing();
        let handle;
        try{
          const info=await fs.lstat(target);
          if(!regular(info))throw missing();
          handle=await fs.open(target,constants.O_RDONLY|(constants.O_NOFOLLOW||0));
          const opened=await handle.stat();
          if(!regular(opened)||opened.dev!==info.dev||opened.ino!==info.ino)throw missing();
          const data=await handle.readFile();
          if(data.length!==opened.size)throw missing();
          return data;
        }catch(error){
          if(error.code==='ENOENT'||error.code==='ELOOP')throw missing();
          throw error;
        }finally{await handle?.close();}
      });
      res.set({'Content-Type':mime[ext],'Cache-Control':'private, no-store',
        'Content-Disposition':'attachment; filename="'+name+'"','X-Content-Type-Options':'nosniff',
        'Content-Security-Policy':"default-src 'none'; sandbox"});
      res.send(bytes);
    }
  };
}
