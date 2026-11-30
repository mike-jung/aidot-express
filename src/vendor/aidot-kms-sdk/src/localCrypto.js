/**
 * localCrypto.js — 클라이언트 측 AES-256-GCM.
 *
 * 서버 aesGcm.encryptToBuffer / decryptFromBuffer 와 완전 호환되는 와이어 포맷:
 *   12 byte IV | ct | 16 byte tag
 *
 * KMS 가 발급한 DEK 평문으로 큰 데이터를 빠르게 암복호화 합니다.
 */
'use strict';

const crypto = require('node:crypto');

const IV_LEN = 12;
const TAG_LEN = 16;
const ALGORITHM = 'aes-256-gcm';

function encryptToBuffer(plain, key, aad) {
  if (key.length !== 32) throw new Error('key must contain 32 bytes');
  const plainBuf = Buffer.isBuffer(plain) ? plain : Buffer.from(String(plain), 'utf8');
  const iv = crypto.randomBytes(IV_LEN);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  if (aad) cipher.setAAD(Buffer.isBuffer(aad) ? aad : Buffer.from(aad, 'utf8'));
  const ct = Buffer.concat([cipher.update(plainBuf), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, ct, tag]);
}

function decryptFromBuffer(packed, key, aad) {
  if (key.length !== 32) throw new Error('key must contain 32 bytes');
  if (!Buffer.isBuffer(packed)) throw new Error('packed must be a Buffer');
  if (packed.length < IV_LEN + TAG_LEN) throw new Error('Invalid packed ciphertext format');
  const iv  = packed.slice(0, IV_LEN);
  const ct  = packed.slice(IV_LEN, packed.length - TAG_LEN);
  const tag = packed.slice(packed.length - TAG_LEN);
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  if (aad) decipher.setAAD(Buffer.isBuffer(aad) ? aad : Buffer.from(aad, 'utf8'));
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]);
}

module.exports = { encryptToBuffer, decryptFromBuffer, IV_LEN, TAG_LEN, ALGORITHM };
