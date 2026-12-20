import { AsyncLocalStorage } from 'node:async_hooks';
import { isIP } from 'node:net';

// AUTH_ACCOUNT_IP_RANGES="admin:1=127.0.0.1,::1;user:42=192.0.2.0/24,2001:db8::/64"
// Keys are stable personal account IDs, not mutable names. Recheck before ID reuse.
// Reload every worker and control listener after changing this startup policy.
// A non-transparent proxy/L4 is the socket peer. Enforce original-client rules
// there if the peer address is not preserved. Forwarded headers are never trusted.
const invalid = () => { throw new Error('Invalid AUTH_ACCOUNT_IP_RANGES. Use realm:id=IP[,CIDR];... with network-aligned prefixes.'); };
const ipv4 = address => address.split('.').reduce((v,n) => (v << 8n) | BigInt(n),0n);

function addressOf(address) {
  if (typeof address !== 'string' || address.length > 45 || address.includes('%')) return null;
  const family = isIP(address);
  if (family === 4) return {bits:32,value:ipv4(address),mapped:false};
  if (family !== 6) return null;
  // Expand only after Node has validated the literal, including dotted tails.
  if (address.includes('.')) {
    const at = address.lastIndexOf(':')+1;
    const tail = ipv4(address.slice(at));
    address = address.slice(0,at)+(tail >> 16n).toString(16)+':'+(tail & 65535n).toString(16);
  }
  const [head,tail] = address.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const words = [...left,...Array(8-left.length-right.length).fill('0'),...right];
  const value = words.reduce((v,word) => (v << 16n) | BigInt('0x'+word),0n);
  if (value >> 32n === 65535n) return {bits:32,value:value & 0xffffffffn,mapped:true};
  return {bits:128,value,mapped:false};
}

function network(rule) {
  const parts = rule.split('/');
  const addr = addressOf(parts[0]);
  if (!addr || parts.length > 2) invalid();
  const [_,prefix] = parts;
  if (prefix !== undefined && !/^[1-9]\d{0,2}$/.test(prefix)) invalid();
  const width = prefix === undefined ? addr.bits : Number(prefix) - (addr.mapped ? 96 : 0);
  if (width <= 0 || width > addr.bits) invalid();
  const shift = BigInt(addr.bits - width);
  const base = addr.value >> shift;
  if ((base << shift) !== addr.value) invalid();
  return peer => peer.bits === addr.bits && (peer.value >> shift) === base;
}

export function compileAccountSources(value) {
  const rules = new Map();
  if (value !== undefined && value !== '') {
    if (typeof value !== 'string' || value.length > 32768) invalid();
    for (const entry of value.split(';')) {
      const match = /^(admin|user):([1-9]\d{0,15})=([0-9a-fA-F:.,/]+)$/.exec(entry);
      if (!match || !Number.isSafeInteger(Number(match[2]))) invalid();
      const key = match[1]+':'+match[2], entries = match[3].split(',');
      if (rules.has(key) || rules.size >= 512 || entries.length > 64) invalid();
      rules.set(key,entries.map(network));
    }
  }

  // Keep the peer private and scoped to this request. The same admission rule
  // covers credentials, MFA continuations, refreshes and session authorization.
  const peer = new AsyncLocalStorage();
  return Object.freeze({
    enabled: rules.size > 0,
    middleware(req,_res,next) {
      return peer.run(req.socket?.remoteAddress || '',next);
    },
    allows(realm,id) {
      if (!rules.size || realm === 'superapp') return true;
      if (!['admin','user'].includes(realm) || !/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) return false;
      const list = rules.get(realm+':'+id);
      if (!list) return true;
      const address = addressOf(peer.getStore());
      return !!address && list.some(match => match(address));
    },
  });
}
