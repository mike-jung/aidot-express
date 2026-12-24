// Used by the training controller and its offline migration tool. No static
// location, original name or path supplied by a client is used as a target.
import fs, { constants } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { IMAGE_MAX_BYTES } from './uploads.js';

export const privateName=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.[a-z0-9]{1,12}$/;
const mime={png:'image/png',jpg:'image/jpeg',webp:'image/webp'};
const failure=(status,message)=>Object.assign(new Error(message),{status});
const missing=()=>failure(404,'File not found.');
const unavailable=()=>failure(503,'Check private file storage and permissions.');
const pending=new Set();
const under=(parent,child)=>{
  const rel=path.relative(parent,child);
  return !rel||!(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel));
};

// Walk the entire path, including the parent of the configured data directory.
// A directory junction must not turn a private file into a public one.
export async function checkDirectory(dir,create=false){
  const parts=[];
  for(let p=path.resolve(dir);path.dirname(p)!==p;p=path.dirname(p))parts.push(p);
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
export async function readRegularFile(file,maxBytes){
  let handle;
  const valid=stat=>stat.isFile()&&stat.nlink===1&&stat.size>0&&stat.size<=maxBytes;
  try{
    const before=await fs.lstat(file);
    if(!valid(before))throw missing();
    handle=await fs.open(file,constants.O_RDONLY|(constants.O_NOFOLLOW||0));
    const opened=await handle.stat();
    if(!valid(opened)||before.dev!==opened.dev||before.ino!==opened.ino)throw missing();
    const bytes=await handle.readFile();
    if(bytes.length!==opened.size)throw missing();
    return {bytes,stat:opened};
  }finally{await handle?.close();}
}
export function privateFileStore(dataDir,publicRoots,scope='admin',managed=null){
  const slug=managed?.basePath?.split('/')[2];
  if(managed&&(!/^[a-zA-Z][a-zA-Z0-9_-]{0,47}$/.test(slug)||managed.basePath!=='/api/'+slug||
    !/^[a-f0-9]{24}$/.test(managed.fileNamespace)))throw unavailable();
  const root=managed?path.resolve(dataDir,'.studio-files',slug,managed.fileNamespace):path.resolve(dataDir,'.note-files');
  if(!/^(?:admin|members|owner-[1-9][0-9]{0,15})$/.test(scope))throw unavailable();
  // Legacy administrator files stay in place. Changing a business setting
  // switches namespaces and can never promote old files to a wider audience.
  const pool=scope==='admin'?root:path.join(root,scope);
  // Older AI Studio controllers stored admin images directly under the namespace.
  const folder=image=>managed&&scope==='admin'&&image?pool:path.join(pool,image?'images':'attachments');
  const limit=image=>image?IMAGE_MAX_BYTES:Number(process.env.UPLOAD_MAX_BYTES||20971520);
  const describe=(fileName,size)=>({fileName,size,url:(managed?managed.basePath+'/files/':'/api/note-files/download/')+fileName});
  async function checkedDirectory(dir,create=false){
    for(const dir of publicRoots){
      const resolved=path.resolve(dir);
      if(under(resolved,root)||under(root,resolved))throw unavailable();
      if(await checkDirectory(resolved)){
        const real=await fs.realpath(resolved);
        if(under(real,root)||under(root,real))throw unavailable();
      }
    }

    return await checkDirectory(dir,create)?dir:null;
  }
  const checked=(image,create)=>checkedDirectory(folder(image),create);
  // Only server-selected keys are permitted. The public link is a pointer
  // to the original file. We never create a copy under a static route.
  async function indexPath(kind,fileName,create){
    if(!['publisher','link'].includes(kind)||typeof fileName!=='string'||!privateName.test(fileName))throw missing();
    const dir=await checkedDirectory(path.join(root,'.access',kind),create);
    return dir&&path.join(dir,fileName+'.json');
  }
  return {
    async record(kind,fileName){
      const file=await indexPath(kind,fileName,false);
      if(!file)return null;
      try{
        // Publication briefly creates a second directory entry before the
        // staging name is unlinked. Retry that window without relaxing the
        // single-link check for files, registry entries or symlinks.
        for(let n=0;n<4;n++){
          if((await fs.lstat(file)).nlink===1)break;
          await new Promise(resolve=>setTimeout(resolve,5));
        }
        const {bytes}=await readRegularFile(file,1024);
        return JSON.parse(bytes.toString('utf8'));
      }catch(err){
        if(err.code==='ENOENT')return null;
        throw unavailable();
      }
    },
    async register(kind,fileName,record){
      const file=await indexPath(kind,fileName,true);
      const staging=file+'.'+randomUUID()+'.tmp';
      const handle=await fs.open(staging,'wx',0o600);
      try{
        await handle.writeFile(JSON.stringify(record));
        await handle.sync();
        await handle.close();
        // Exclusive publication; a concurrent publisher cannot overwrite
        // the winning token. No partially written JSON becomes visible.
        await fs.link(staging,file);
      }finally{
        await handle.close().catch(()=>{});
        await fs.unlink(staging).catch(()=>{});
      }
    },
    async forget(kind,fileName){
      const file=await indexPath(kind,fileName,false);
      if(file)await fs.unlink(file).catch(e=>{if(e.code!=='ENOENT')throw e;});
    },
    async write({name,bytes},image,beforeReady){
      const ext=path.extname(name).slice(1).toLowerCase();
      if(image&&!Object.hasOwn(mime,ext))throw failure(415,'Unsupported image type.');
      if(!bytes.length||!(bytes.length<=limit(image)))throw failure(413,'File exceeds upload limit.');
      const fileName=randomUUID()+'.'+(/^[a-z0-9]{1,12}$/.test(ext)?ext:'bin');
      const target=path.join(await checked(image,true),fileName);
      const handle=await fs.open(target,'wx',0o600);
      pending.add(target);
      try{
        await handle.writeFile(bytes);
        await handle.sync();
        await handle.close();
        if(beforeReady)await beforeReady(fileName);
      }catch(error){
        await handle.close().catch(()=>{});
        await fs.unlink(target).catch(()=>{});
        throw error;
      }finally{pending.delete(target);}
      return describe(fileName,bytes.length);
    },
    async list(imagesOnly,attachmentsOnly=false){
      const rows=[];
      for(const image of imagesOnly?[true]:attachmentsOnly?[false]:[true,false]){
        const dir=await checked(image);
        if(!dir)continue;
        for(const item of await fs.readdir(dir,{withFileTypes:true})){
          if(!item.isFile()||!privateName.test(item.name))continue;
          const target=path.join(dir,item.name);
          if(pending.has(target))continue;
          const stat=await fs.lstat(target);
          if(stat.isFile()&&stat.nlink===1&&stat.size>0&&stat.size<=limit(image))
            rows.push({...describe(item.name,stat.size),uploadedAt:stat.mtime.toISOString()});
        }
      }
      return rows.sort((a,b)=>b.uploadedAt.localeCompare(a.uploadedAt));
    },
    async read(name){
      if(typeof name!=='string'||!privateName.test(name))throw missing();
      for(const image of [true,false]){
        const dir=await checked(image);
        if(!dir)continue;
        const target=path.join(dir,name);
        if(pending.has(target))throw missing();
        try{
          const {bytes}=await readRegularFile(target,limit(image));
          const ext=path.extname(name).slice(1);
          return {bytes,type:image&&Object.hasOwn(mime,ext)?mime[ext]:'application/octet-stream'};
        }catch(error){if(error.code!=='ENOENT')throw error;}
      }
      throw missing();
    }
  };
}
