import {initSecureColumns} from './index.js';
export async function initializeSecureHost({secure={}}={}){
  await initSecureColumns(secure);
  return {enabled:false,reused:false};
}
