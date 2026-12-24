import {filePolicy} from '../../../src/core/filePolicy.js';

// A controller owns the entire /files subtree. These mappings are generated
// separately from editable business methods, before /:id and /:id/:field.
const operations = [
  ['GET',  '/files/access',               'filePermissions', 'permissions'],
  ['GET',  '/files',                      'listFiles',       'list'],
  ['POST', '/files',                      'uploadFileJson',  'upload'],
  ['POST', '/files/multipart',            'uploadFile',      'multipart'],
  ['POST', '/files/publish/:fileName',    'publishFile',     'publish'],
  ['POST', '/files/unpublish/:fileName',  'unpublishFile',   'unpublish'],
  ['GET',  '/files/public/:shareId/:fileName','openPublicFile','publicFile'],
  ['GET',  '/files/:fileName',            'downloadFile',    'download']
];

export function managedFileRoutes(meta) {
  if(meta.fileTransfer!==true)return [];
  const policy=filePolicy(meta);
  if(meta.mci || (meta.controllerType && meta.controllerType!=='DB'))
    throw Object.assign(new Error('File transfer requires a business controller.'),{status:400});
  for(const route of meta.routes||[]){
    if(/^\/files(?:\/|$)/i.test(route.path) ||
       operations.some(([, ,name])=>name===(route.handlerName??route.handler)))
      throw Object.assign(new Error('The /files path or a generated file handler is already in use.'),{status:409});
  }
  return operations.filter(([, , ,action])=>action!=='publicFile'||policy.filePublicLinks!=='off')
    .map(([method,path,handlerName,action])=>({
      method,path,handlerName,type:'custom',auth:action!=='publicFile',
      roles:action!=='publicFile'&&policy.fileAccess==='admin'?['admin']:[]
    }));
}

export function fileTemplate(meta,importPath) {
  const mappings=managedFileRoutes(meta);
  if(!mappings.length)return {declarations:'',methods:'',imports:[]};
  const policy=filePolicy(meta);
  const declarations=`\nimport { createManagedFiles } from '${importPath}';\nconst fileStore = createManagedFiles(${JSON.stringify(policy,null,2)});\n`;
  const imports=['GetMapping','PostMapping','Auth'];
  if(policy.fileAccess==='admin') imports.push('Roles');
  const methods=mappings.map(({method,path,handlerName,auth,roles})=>{
    const action=operations.find(row=>row[2]===handlerName)[3];
    const guard=roles.length?"\n  @Roles('admin')":auth?'\n  @Auth()':'';
    const direct=action==='download'||action==='publicFile';
    const args=action==='upload'?'params, req, res':'req, res';
    const call=`await fileStore.${action}(${args})`;
    return `  @${method==='GET'?'Get':'Post'}Mapping('${path}')${guard}
  async ${handlerName}(params, req, res) {
    ${direct?call:'return { data: '+call+' }'};
  }`;
  }).join('\n\n')+'\n\n';
  return {declarations,methods,imports};
}
