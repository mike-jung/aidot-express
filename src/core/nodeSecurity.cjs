'use strict';
// https://nodejs.org/en/blog/vulnerability/december-2026-security-releases
// Keep supported LTS lines explicit: odd majors and prereleases are not approved.
const floors = new Map([
  [22, 24],
  [24, 24],
  [26, 15],
]);
function secureNode(version = process.versions.node) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(version));
  return !!m && floors.has(+m[1]) && +m[2] >= floors.get(+m[1]);
}
function assertSecureNode(version = process.versions.node) {
  if (!secureNode(version))
    throw new Error(
      'Node.js ' +
        version +
        ' is not approved. Use the bundled Node.js 24.24.0 or a patched LTS (^22.24.0, ^24.24.0, ^26.15.0).',
    );
}
module.exports = { secureNode, assertSecureNode };
