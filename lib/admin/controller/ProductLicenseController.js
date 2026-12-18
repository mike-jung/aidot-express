import {Controller, GetMapping, PostMapping, Auth, Roles} from '../../../src/core/decorators.js';
import {enterpriseStore, enterpriseEnabled, licenseMode, fullInstalled,
  licenseDirectoryRoot, writableLicense} from '../../../src/core/license/license.js';
import {saveLicenseMode} from '../../../src/core/featureSwitches.mjs';

function assertAdmin(req){
  if(req.user?.realm!=='admin'||req.user?.role!=='admin')
    throw Object.assign(Error('Forbidden'),{status:403});
}
function fail(code,status=400){throw Object.assign(Error('LICENSE_'+code),{status});}
function checkOptions(body){
  const options={renew:body?.action==='renew'};
  if(body && Object.hasOwn(body,'previousId'))options.previousId=body.previousId;
  return options;
}

async function overview(){
  let kit={available:fullInstalled};
  if(!fullInstalled){
    try{
      const {installedEnterprise}=await import('../../../scripts/server/enterprise-launch.mjs');
      kit=await installedEnterprise({dataDir:licenseDirectoryRoot()});
    }catch{kit={available:false,reason:'NOT_INSTALLED'};}
  }
  const current=enterpriseStore().status(true);
  const expires=current.license?.expiresAt;
  const mode=licenseMode();
  return {data:{...current,mode,
    edition:enterpriseEnabled()?'full':'public',
    installedEdition:fullInstalled?'full':'public',
    sidecar:process.env.AIDOT_ENTERPRISE_SIDECAR==='1',
    daysLeft:expires?Math.max(0,Math.ceil((Date.parse(expires)-Date.now())/86400000)):null,
    canUpload:writableLicense(),moduleAvailable:kit?.available===true,moduleStatus:kit?.reason||null,
    awaitingRestart:!fullInstalled && mode!=='public' && current.state==='active' && kit?.available===true
  }};
}
@Controller('/api/admin/product-license')
export default class ProductLicenseController {
  @GetMapping('/status')
  @Auth()
  @Roles('admin')
  status(_params, req) {
    assertAdmin(req);
    return overview();
  }
  @PostMapping('/check')
  @Auth()
  @Roles('admin')
  check(_params,req) {
    assertAdmin(req);
    return {data:enterpriseStore().review(req.body?.file,checkOptions(req.body))};
  }
  @PostMapping('/apply')
  @Auth()
  @Roles('admin')
  apply(_params,req) {
    assertAdmin(req);
    if(!writableLicense())fail('PATH',409);
    enterpriseStore().apply(req.body?.file,{...checkOptions(req.body),committed:()=>saveLicenseMode('enterprise')});
    return overview();
  }
  @PostMapping('/mode')
  @Auth()
  @Roles('admin')
  mode(_params,req) {
    assertAdmin(req);
    const mode=req.body?.mode;
    if(!['public','enterprise'].includes(mode))fail('MODE');
    const state=enterpriseStore().status(true);
    if(mode==='enterprise'&&state.state!=='active')fail('REQUIRED',409);
    if(Object.hasOwn(req.body,'previousId') && (state.license?.licenseId??null)!==req.body.previousId)fail('CHANGED',409);
    saveLicenseMode(mode);
    return overview();
  }
}

