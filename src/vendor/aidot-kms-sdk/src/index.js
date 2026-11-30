/**
 * @aidot/kms-sdk — AIDOT-KMS 클라이언트 SDK.
 *
 * 사용 패턴:
 *
 *   const { KmsClient } = require('@aidot/kms-sdk');
 *   const kms = new KmsClient({
 *     baseUrl: 'https://kms.aidot.local/api',
 *     apiKey:  process.env.KMS_API_KEY,
 *     kekId:   process.env.KMS_KEK_ID,     // 기본으로 사용할 KEK
 *   });
 *
 *   // ----- 패턴 A: 작은 비밀 (≤64KB) -----
 *   const { ciphertext } = await kms.encrypt('홍길동');
 *   // ciphertext 는 JSON 객체. DB 에 그대로 저장.
 *   const { plaintext } = await kms.decrypt(ciphertext);   // '홍길동'
 *
 *   // ----- 패턴 B: envelope encryption (큰 데이터, 여러 필드) -----
 *   //   1) 한 번 DEK generated
 *   //   2) DEK 평문으로 클라이언트가 직접 AES-GCM 으로 데이터 암호화
 *   //   3) DB 에 wrappedDek 와 ciphertext 를 함께 저장
 *   //   4) 복호화 시 wrappedDek 만 KMS 에 보내서 DEK 평문 복구 -> 데이터 복호화
 *   const { plaintextDek, wrappedDek } = await kms.generateDataKey();
 *   try {
 *     const payloadBuf = kms.localEncrypt(largeData, plaintextDek);  // 빠른 로컬 AES-GCM
 *     storeInDb({ wrappedDek, payload: payloadBuf });
 *   } finally {
 *     plaintextDek.fill(0);  // 즉시 메모리 소거
 *   }
 *
 *   // 복호화
 *   const dek = await kms.unwrapDataKey(wrappedDek);
 *   try {
 *     const data = kms.localDecrypt(payloadBuf, dek);
 *   } finally {
 *     dek.fill(0);
 *   }
 */
'use strict';

const { HttpClient, KmsApiError } = require('./httpClient');
const localCrypto = require('./localCrypto');

class KmsClient {
  /**
   * @param {object} opts
   * @param {string} opts.baseUrl
   * @param {string} opts.apiKey
   * @param {string} [opts.kekId]       기본 KEK ID (생략 시 매 호출마다 명시)
   * @param {number} [opts.timeoutMs]
   * @param {number} [opts.retries]
   */
  constructor(opts) {
    this.kekId = opts.kekId || null;
    this.http = new HttpClient(opts);
  }

  /** 서버 생존 확인. 이 호출은 API 키의 유효성/권한을 검증하지 않습니다. */
  async ping() {
    return this.http.get('/health/livez');
  }

  /**
   * 작은 데이터 직접 암호화 (≤ 64 KB).
   * @returns {Promise<{ ciphertext, kekId, kekVersion }>}
   */
  async encrypt(plaintext, { kekId, extraAad } = {}) {
    const k = kekId || this.kekId;
    if (!k) throw new Error('kekId is required (pass it to the constructor or call options)');

    const plainBuf = Buffer.isBuffer(plaintext)
      ? plaintext
      : Buffer.from(String(plaintext), 'utf8');

    return this.http.post('/kms/encrypt', {
      kekId: k,
      plaintextB64: plainBuf.toString('base64'),
      extraAad,
    });
  }

  /**
   * encrypt 의 결과를 복호화.
   * @returns {Promise<{ plaintext: Buffer, kekId, kekVersion }>}
   */
  async decrypt(ciphertext, { extraAad } = {}) {
    const r = await this.http.post('/kms/decrypt', { ciphertext, extraAad });
    return {
      // 서버 0.2.0+ 는 plaintextB64, 그 이전 버전은 plaintext (둘 다 base64) — 모두 호환
      plaintext: Buffer.from(r.plaintextB64 ?? r.plaintext, 'base64'),
      kekId: r.kekId,
      kekVersion: r.kekVersion,
    };
  }

  /**
   * 새 DEK generated. envelope encryption 의 핵심.
   *
   * @returns {Promise<{ plaintextDek: Buffer, wrappedDek: object, kekId, kekVersion }>}
   *           plaintextDek 는 32-byte Buffer. 사용 후 fill(0) 권장.
   *           wrappedDek 는 JSON. 클라이언트 DB 에 보관.
   */
  async generateDataKey({ kekId, extraAad } = {}) {
    const k = kekId || this.kekId;
    if (!k) throw new Error('kekId is required');
    const r = await this.http.post('/kms/generate-data-key', { kekId: k, extraAad });
    return {
      plaintextDek: Buffer.from(r.plaintextB64 ?? r.plaintext, 'base64'),
      wrappedDek: r.wrapped,
      kekId: r.kekId,
      kekVersion: r.kekVersion,
    };
  }

  /**
   * wrappedDek 를 현재 KEK 버전으로 재래핑. 평문 DEK를 반환하지 않습니다.
   * @returns {Promise<object>} wrappedDek
   */
  async rewrapDataKey(wrappedDek, { extraAad } = {}) {
    const r = await this.http.post('/kms/rewrap-data-key', { wrapped: wrappedDek, extraAad });
    return r.wrapped;
  }

  async unwrapDataKey(wrappedDek, { extraAad } = {}) {
    const r = await this.http.post('/kms/unwrap-data-key', {
      wrapped: wrappedDek, extraAad,
    });
    return Buffer.from(r.plaintextB64 ?? r.plaintext, 'base64');
  }

  /**
   * 로컬 AES-GCM (DEK 평문으로 직접 암호화 — 외부 API 호출 없음).
   * 큰 데이터를 빠르게 처리할 때 사용.
   */
  localEncrypt(plaintext, dekBuf, aad) {
    return localCrypto.encryptToBuffer(plaintext, dekBuf, aad);
  }

  localDecrypt(packedBuf, dekBuf, aad) {
    return localCrypto.decryptFromBuffer(packedBuf, dekBuf, aad);
  }
}

module.exports = {
  KmsClient,
  KmsApiError,
  localCrypto,
};
