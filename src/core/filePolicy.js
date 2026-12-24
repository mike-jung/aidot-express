// This module is shared by the code generator and the runtime. Configuration
// is server-owned, never parsed from the upload or a caller-supplied file path.
const reserved=/^(?:admin|aidot|auth|oauth|internal|system|config|health|metrics|workspace|api|mci|eai|uploads?|events|users?|security|secure|session|backup|license|lab|sse|ai_studio|constructor|prototype)(?:[-_]|$)/i;
const invalid=message=>{throw Object.assign(new Error(message),{status:400});};

export function filePolicy({basePath,fileNamespace,fileAccess='admin',filePublicLinks='off'}={}) {
  const slug=typeof basePath==='string'&&/^\/api\/([a-zA-Z][a-zA-Z0-9_-]{0,47})$/.exec(basePath)?.[1];
  if(!slug||reserved.test(slug)||/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(slug))
    invalid('Use a business controller path such as /api/products for file transfer.');
  if(typeof fileNamespace!=='string'||!/^[a-f0-9]{24}$/.test(fileNamespace))
    invalid('Missing or invalid file storage namespace.');
  if(!['admin','owner','members'].includes(fileAccess)||!['off','admin','owner'].includes(filePublicLinks))
    invalid('Invalid file access or public link policy.');
  if(fileAccess==='admin'&&filePublicLinks==='owner')
    invalid('Use owner or members for uploads by app users, or select admin publishing.');
  return Object.freeze({basePath,fileNamespace,fileAccess,filePublicLinks});
}
