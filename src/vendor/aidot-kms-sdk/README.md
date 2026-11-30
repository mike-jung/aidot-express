# AiDot KMS Node.js SDK

`@aidot/kms-sdk` 0.3.1-security.1 provides direct encryption, envelope encryption, and DEK rewrapping for AiDot KMS. Use it on an application server; do not expose an API key in browser code.

## Install and connect

From your application directory, install the SDK using its actual local path:

```sh
npm install /path/to/aidot-kms/sdk-node
```

```js
const fs = require('node:fs');
const { KmsClient } = require('@aidot/kms-sdk');
const kms = new KmsClient({
  baseUrl: process.env.KMS_BASE_URL, // e.g. https://kms.example.com/api
  apiKey: process.env.KMS_API_KEY,
  kekId: process.env.KMS_KEK_ID,
  timeoutMs: 10000,
  retries: 2,
  tls: {
    ca: fs.readFileSync(process.env.KMS_CA_FILE),
    cert: fs.readFileSync(process.env.KMS_CERT_FILE),
    key: fs.readFileSync(process.env.KMS_KEY_FILE),
    minVersion: 'TLSv1.2',
  },
  maxRequestBytes: 524288,
  maxResponseBytes: 1048576,
});
```

Use a KEK and an API key in the same active domain. Give the API key only the required operations. Remote URLs must use HTTPS; loopback HTTP is permitted for local development. Redirects are rejected. Configure a trusted certificate or set `NODE_EXTRA_CA_CERTS` to a certificate-only PEM file before starting Node.js for a local test CA.

## Direct encryption for small values

These calls require `encrypt` and `decrypt`. The server accepts at most 64 KiB of plaintext per direct encryption call.

```js
async function roundTrip() {
  const extraAad = 'customer:example:email';
  const { ciphertext } = await kms.encrypt('secret value', { extraAad });
  // Store ciphertext as JSON with its original AAD or stable record identity.
  const { plaintext } = await kms.decrypt(ciphertext, { extraAad });
  try {
    return plaintext.toString('utf8');
  } finally {
    plaintext.fill(0);
  }
}
```

`decrypt()` returns an object whose `plaintext` property is a `Buffer`, not a string. Keep the ciphertext object intact. Use the same original AAD during decryption; changing a field used as AAD requires deliberate migration.

## Envelope encryption

These calls require `generate_dek` and `unwrap_dek`. A DEK is 32 bytes. Local AES-256-GCM output is a Buffer containing a 12-byte IV, ciphertext, and a 16-byte authentication tag.

```js
async function encryptRecord(content, recordId) {
  const extraAad = `record:${recordId}`;
  const { plaintextDek, wrappedDek } = await kms.generateDataKey({ extraAad });
  try {
    const packed = kms.localEncrypt(Buffer.from(content, 'utf8'), plaintextDek, extraAad);
    return { wrappedDek, payloadB64: packed.toString('base64'), extraAad };
  } finally {
    plaintextDek.fill(0);
  }
}

async function decryptRecord(record) {
  const dek = await kms.unwrapDataKey(record.wrappedDek, { extraAad: record.extraAad });
  try {
    return kms.localDecrypt(Buffer.from(record.payloadB64, 'base64'), dek, record.extraAad);
  } finally {
    dek.fill(0);
  }
}
```

Persist the wrapped DEK, payload, and original AAD together. Dispose of returned plaintext buffers after use. Zeroing a Buffer does not erase copies previously converted into strings or made by application code.

## Rotate and rewrap

After KEK rotation, existing wrapped DEKs are not automatically updated in your database. With `rewrap_dek` permission:

```js
const updatedWrappedDek = await kms.rewrapDataKey(record.wrappedDek, {
  extraAad: record.extraAad,
});
// Atomically persist updatedWrappedDek in place of record.wrappedDek.
```

Rewrapping returns the new wrapped object and does not return a plaintext DEK. It leaves application ciphertext unchanged. Retain old key versions until all dependent records and backups have been accounted for.

## Methods and failures

| Method | Result |
| --- | --- |
| `ping()` | Server liveness only; does not validate API-key permissions |
| `encrypt(value, options)` | `ciphertext`, `kekId`, `kekVersion` |
| `decrypt(ciphertext, options)` | `plaintext` Buffer and key identifiers |
| `generateDataKey(options)` | `plaintextDek` Buffer, `wrappedDek`, and key identifiers |
| `unwrapDataKey(wrappedDek, options)` | Plaintext DEK Buffer |
| `rewrapDataKey(wrappedDek, options)` | Replacement wrapped DEK object |
| `localEncrypt(value, dek, aad)` | Packed encrypted Buffer; no API request |
| `localDecrypt(packed, dek, aad)` | Plaintext Buffer; no API request |

Encryption, DEK generation, and rewrapping are not automatically retried. Read-like operations use bounded retries for selected transient failures. Handle `KmsApiError` without logging secrets, plaintext, or authorization headers; distinguish authentication/scope failures from temporary availability problems. The SDK does not silently weaken TLS or select a different key.

Run `npm test` in this SDK directory for its 4 mocked transport tests. Run `npm run test:tls` with the ephemeral test certificates created by the stage-1 lab helper for 8 additional real TLS tests. No credentials are included in source.

The native HTTPS transport validates certificate chains and hostnames. Disabling validation, custom identity callbacks, redirects, and unknown TLS overrides are rejected. Production does not permit loopback HTTP. Request and streamed response sizes are bounded; errors use generic codes and do not return raw upstream bodies. Fetch injection is for explicit tests and cannot be combined with TLS credentials.

## License and editions

This SDK is Apache-2.0; see [LICENSE](LICENSE) and [NOTICE](NOTICE). It works
with the common encryption APIs in Public and Enterprise and includes no
Enterprise implementation.
