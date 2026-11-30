/** Public edition: protected operations fail explicitly when the module is unavailable. */
const unavailable=()=>{throw Object.assign(new Error('SECURE_COLUMNS_REQUIRE_FULL_EDITION'),{code:'SECURE_COLUMNS_REQUIRE_FULL_EDITION',status:503});};
export function initSecureColumns(config={}) {if(config.required||config.enabled)unavailable();return null;}
export function _setProvider(value) {if(value)unavailable();}
export function isEnabled(){return false;}
export function isRequired(){return false;}
export const currentProvider=unavailable;
export const Encrypted=()=>()=>unavailable();
export const Indexed=()=>()=>unavailable();
export const defineEncrypted=unavailable;
export const envelopeEncrypt=unavailable,envelopeDecrypt=unavailable,deterministicIndex=unavailable;
export class EncryptedModel{static toRow(){unavailable();}static fromRow(){unavailable();}static fromRows(){unavailable();}static indexOf(){unavailable();}}
export default {initSecureColumns,_setProvider,isEnabled,isRequired,currentProvider,Encrypted,Indexed,defineEncrypted,EncryptedModel};
