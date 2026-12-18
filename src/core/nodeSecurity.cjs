'use strict';
// https://nodejs.org/en/blog/vulnerability/december-2026-security-releases
// https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability
// Keep supported LTS lines explicit: odd majors and prereleases are not approved.
const floors = new Map([
  [22, [24, 0]],
  [24, [24, 0]],
  [26, [15, 1]],
]);
function secureNode(version = process.versions.node) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(version));
  if (!m || !floors.has(+m[1])) return false;
  const [minor, patch] = floors.get(+m[1]);
  return +m[2] > minor || (+m[2] === minor && +m[3] >= patch);
}
function assertSecureNode(version = process.versions.node) {
  if (!secureNode(version))
    throw new Error(
      'Node.js ' +
        version +
        ' is not approved. Use the bundled Node.js 24.24.0 or a patched LTS (^22.24.0, ^24.24.0, ^26.15.1).',
    );
}
module.exports = { secureNode, assertSecureNode };
