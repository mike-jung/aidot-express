import crypto from 'node:crypto';
export const CONSOLE_PROFILE='ACP1.';
export function consoleTable(realm){if(!['admin','user'].includes(realm))throw Error('CONSOLE_REALM_REQUIRED');return realm==='admin'?'admin_users':'users';}
export function consoleId(value){const n=Number(value);if(!Number.isSafeInteger(n)||n<=0)throw Error('CONSOLE_ACCOUNT_ID_REQUIRED');return String(n);}
export function consoleContext(realm,id){return JSON.stringify({purpose:'console-account-profile',version:1,table:consoleTable(realm),id:consoleId(id)});}
export function consoleCanonical(value){if(typeof value!=='string'||!value||value.length>200||/[\x00-\x1f\x7f]/.test(value))throw Error('CONSOLE_IDENTIFIER_INVALID');const normalized=value.normalize('NFKC').trim().toLowerCase();if(!normalized)throw Error('CONSOLE_IDENTIFIER_INVALID');return normalized;}
export function consoleIndex(key,realm,field,value){consoleTable(realm);if(!['username','email'].includes(field)||!Buffer.isBuffer(key)||key.length!==32)throw Error('CONSOLE_INDEX_CONTEXT_REQUIRED');return crypto.createHmac('sha256',key).update(JSON.stringify(['console-account-index-v1',realm,field,consoleCanonical(value)])).digest('hex');}
export function publicConsoleAccount(row){if(!row)return row;return Object.fromEntries(['id','name','username','email','role','status','failed_attempts','locked_until','last_login_at','created_at','updated_at','must_change_password','password_changed_at'].filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]]));}
export async function consoleSearchPage(fetch,options,query,project){let total=0,offset=0;const selected=[],last=[],size=options.pageSize,wanted=(options.page-1)*size;
 for(;;){const rows=await fetch(offset,100);for(const row of rows){const item=await project(row);if(!`${item.name} ${item.id} ${item.username||''}`.toLowerCase().includes(query))continue;if(total%size===0)last.length=0;last.push(item);if(total>=wanted&&total<wanted+size)selected.push(item);total++;}offset+=rows.length;if(rows.length<100)break;}
 const totalPages=Math.max(1,Math.ceil(total/size)),page=Math.min(options.page,totalPages);return {rows:page===options.page?selected:last,page,pageSize:size,total,totalPages};
}
