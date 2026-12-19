import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';
// MariaDB exposes read_only as either a boolean integer or an enum.
// An unknown result proves neither a writable primary nor a fenced replica.
export function databaseReadOnly(value) {
  switch (value) {
    case 0n: case 0: case '0': case 'OFF': return false;
    case 1n: case 1: case '1': case 'ON': case 'NO_LOCK': case 'NO_LOCK_NO_ADMIN': return true;
    default: throw new Error('Database read-only state is unknown');
  }
}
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
  if(config.identity?.explicitOperations && !config.identity.enabled)throw Error('OPERATIONS_ADMIN_MFA_REQUIRED');
  if(config.identity?.passkeyOrigin && (!config.identity.enabled || !config.identity.required))
    throw Error('PASSKEY_REQUIRES_MANDATORY_IDENTITY');
  if(config.env==='production' && process.env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('PRODUCTION_TLS_VERIFICATION_REQUIRED');
  if(config.identity?.required&&!config.identity.enabled)throw Error('REQUIRED_IDENTITY_SECURITY_DISABLED');
  if(config.identity?.enabled){
    if(!['mariadb','mysql'].includes(config.db.type)||config.db.fallbackToSqlite!==false)throw Error('IDENTITY_REQUIRES_SQL_WITHOUT_FALLBACK');
    if(!['hospital-review','modern'].includes(config.identity.profile)||!['operations','development'].includes(config.identity.adminConsole))throw Error('INVALID_IDENTITY_PROFILE');
    if(config.env==='production'&&config.identity.adminConsole!=='operations')throw Error('PRODUCTION_DEVELOPMENT_CONSOLE_FORBIDDEN');
  }
  const dbTls=['1','true'].includes(process.env.DB_TLS_REQUIRED)||config.env==='production'&&(config.identity?.required||config.secure?.required);
  if(dbTls&&['mariadb','mysql'].includes(config.db.type)&&!config.db.ssl)throw Error('VERIFIED_DATABASE_TLS_REQUIRED');
}
