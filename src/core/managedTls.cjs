'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),net=require('node:net');
const {randomUUID,X509Certificate}=require('node:crypto');
const certs=require('./certificates.cjs'),settings=require('./httpsConfig.cjs'),transport=require('./transport.cjs');
const marker='managed-tls.json';
const clientHeader='# aidot-express generated TLS client profile\n';

function atomic(file,content){
  if(fs.existsSync(file)){if(!fs.lstatSync(file).isFile())throw Error('Expected regular TLS configuration file');if(fs.readFileSync(file,'utf8')===content)return;}
  const tmp=file+'.tmp-'+randomUUID();
  try{settings.writePrivateFile(tmp,content);fs.renameSync(tmp,file);}finally{fs.rmSync(tmp,{force:true});}
}
function writeClientProfile(dataDir,{url,caPem}) {
  const dir=path.join(dataDir,'client'),file=path.join(dir,'client.env'),caFile=path.join(dir,'ca.crt');
  fs.mkdirSync(dir,{recursive:true,mode:0o700});
  if(!fs.lstatSync(dir).isDirectory())throw Error('Invalid TLS client profile directory');
  if(fs.existsSync(file) && (!fs.lstatSync(file).isFile() || !fs.readFileSync(file,'utf8').startsWith(clientHeader)))throw Error('Preserved an existing unmanaged client.env in '+dir);
  const origin=new URL(url);if(origin.protocol!=='https:'||origin.username||origin.password||origin.search||origin.hash||origin.pathname!=='/')throw Error('Invalid public HTTPS URL');
  let content=clientHeader+'AIDOT_SERVER_URL='+origin.origin+'\n';
  if(caPem){
    if(/PRIVATE KEY/.test(String(caPem)))throw Error('Private key material cannot be exported');
    const pems=String(caPem).match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g)||[];
    if(!pems.length || pems.some(x=>!(new X509Certificate(x)).ca))throw Error('Use only public CA certificates in the client profile');
    if(!fs.existsSync(file)&&fs.existsSync(caFile)&&fs.readFileSync(caFile,'utf8').trim()!==pems.join('\n').trim())throw Error('Preserved an existing unmanaged client CA');
    atomic(caFile,pems.join('\n')+'\n');content+='AIDOT_SERVER_CA_FILE=ca.crt\n';
  }
  atomic(file,content);return file;
}
function hardwareHosts(bind='127.0.0.1', interfaces=os.networkInterfaces(), machine=os.hostname()){
  const addrs=[];
  for(const [name,list] of Object.entries(interfaces))for(const nic of list||[]){
    const ip=nic.address;
    if(nic.internal||!net.isIP(ip)||ip.includes('%')||/^(?:127\.|169\.254\.|0\.|fe[89ab]|ff|::1$|::$)/i.test(ip))continue;
    const virtual=/docker|veth|vethernet|vbox|vmware|virbr|tailscale|(^|[- ])wsl|loopback/i.test(name);
    const cgnat=/^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip);
    const physical=/^(?:e(?:th|n)|wl|wi-?fi|ethernet|이더넷)/i.test(name);
    addrs.push({ip,rank:(virtual?16:0)+(cgnat?8:0)+(physical?0:2)+(net.isIPv4(ip)?0:1)});
  }
  const ips=[...new Set(addrs.sort((a,b)=>a.rank-b.rank||(a.ip<b.ip?-1:1)).map(a=>a.ip))].slice(0,27);
  const local=['localhost','127.0.0.1','::1'];let dns=[];
  try{dns=certs.normalizeHosts([machine]);}catch{}
  const wildcard=['0.0.0.0','::'].includes(bind);
  const publicName=wildcard ? ips.find(v=>bind==='::'||net.isIPv4(v)) || 'localhost' : (local.includes(bind)?'localhost':transport.hostname(bind));
  return {hosts:certs.normalizeHosts([publicName,...ips,...dns,...local]),serverName:publicName};
}
function record(dataDir,generated,mode,caKey) {
 const s=generated.settings;
 atomic(path.join(dataDir,marker),JSON.stringify({schema:1,mode,hosts:generated.hosts,certFile:s.certFile,caFile:s.caFile,keyFile:s.keyFile,
   fingerprint:generated.certificate.fingerprint256,caFingerprint:generated.ca.fingerprint256,caKey:caKey||path.join(path.dirname(s.keyFile),'managed-ca.key')},null,2)+'\n');
}
function exportConfigured(cfg){
 const t=transport.prepareTls(transport.tlsFromEnv(cfg.env),cfg.dataDir);
 const bundle=t.settings.caFile ? fs.readFileSync(t.settings.caFile,'utf8'):null;
 const caPem=bundle ? (bundle.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g)||[]).filter(p=>new X509Certificate(p).ca).join('\n') : null;
 return writeClientProfile(cfg.dataDir,{url:cfg.url,caPem});
}
async function refreshManaged(cfg){
 const file=path.join(cfg.dataDir,marker);
 if(!fs.existsSync(file))return false;
 const saved=JSON.parse(fs.readFileSync(file,'utf8')), active=transport.tlsFromEnv(cfg.env);
 if(saved.schema!==1 || !active.enabled || !['caFile','certFile','keyFile'].every(k=>path.resolve(cfg.dataDir,active[k])===saved[k]))return false;
 let leaf,ca;
 try {leaf=new X509Certificate(fs.readFileSync(saved.certFile));ca=new X509Certificate(fs.readFileSync(saved.caFile));}
 catch(e){throw Error('Cannot read managed TLS certificate: '+e.message);}
 if(leaf.fingerprint256!==saved.fingerprint || ca.fingerprint256!==saved.caFingerprint)return false;
 const desired=saved.mode==='hardware'?hardwareHosts(cfg.env.HOST):{hosts:saved.hosts,serverName:active.serverName};
 const same=desired.hosts.slice().sort().join(',')===saved.hosts.slice().sort().join(',') && desired.serverName===active.serverName;
 if(same && Date.parse(leaf.validTo)>Date.now()+14*86400000)return false;
 const key=path.resolve(saved.caKey),parent=path.join(cfg.dataDir,'certs')+path.sep;
 if(!key.startsWith(parent)||!fs.lstatSync(key).isFile())throw Error('Invalid managed CA key path. Restore this server’s original key.');
 const previous=fs.readFileSync(cfg.envFile);
 const g=await certs.generateCertificate({...desired,baseDir:cfg.dataDir,managedCa:{ca:ca.toString(),key:fs.readFileSync(key)}});
 settings.saveTlsSettings(cfg.envFile,g.settings,{expectedPrevious:previous,allowHosts:desired.hosts.map(h=>net.isIPv6(h)?'['+h+']':h)});
 record(cfg.dataDir,g,saved.mode,key);return true;
}
module.exports={writeClientProfile,hardwareHosts,record,exportConfigured,refreshManaged};

