import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';
export function databaseTls(caFile){
  if(!path.isAbsolute(caFile)||!fs.statSync(caFile).isFile()||fs.statSync(caFile).size>1048576)throw Error('DB_TLS_CA_FILE must be an absolute CA file');
  // Configuration normalization traverses objects. Keep PEM as text so a
  // Buffer cannot turn into a plain object before it reaches the SQL driver.
  return {ca:fs.readFileSync(caFile,'utf8'),rejectUnauthorized:true,minVersion:'TLSv1.2'};
}
export function verifiedDatabaseTls(config){
  if(!config.db.ssl)return undefined;
  return {...(typeof config.db.ssl==='object'?config.db.ssl:{}),rejectUnauthorized:true,minVersion:'TLSv1.2',
    checkServerIdentity:(_host,cert)=>tls.checkServerIdentity(config.db.host,cert)};
}
export function validateSecurityProfile(config){
  if(config.identity?.required&&!config.identity.enabled)throw Error('REQUIRED_IDENTITY_SECURITY_DISABLED');
  if(config.identity?.enabled){
    if(!['mariadb','mysql'].includes(config.db.type)||config.db.fallbackToSqlite!==false)throw Error('IDENTITY_REQUIRES_SQL_WITHOUT_FALLBACK');
    if(!['hospital-review','modern'].includes(config.identity.profile)||!['operations','development'].includes(config.identity.adminConsole))throw Error('INVALID_IDENTITY_PROFILE');
    if(config.env==='production'&&config.identity.adminConsole!=='operations')throw Error('PRODUCTION_DEVELOPMENT_CONSOLE_FORBIDDEN');
  }
  const dbTls=['1','true'].includes(process.env.DB_TLS_REQUIRED)||config.env==='production'&&(config.identity?.required||config.secure?.required);
  if(dbTls&&['mariadb','mysql'].includes(config.db.type)&&!config.db.ssl)throw Error('VERIFIED_DATABASE_TLS_REQUIRED');
}
