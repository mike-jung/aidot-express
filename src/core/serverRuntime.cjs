'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { secureNode, assertSecureNode } = require('./nodeSecurity.cjs');

// Only use a separately verified server runtime when the host (including Electron) predates the fix.
const vendor = '.cache/node-v24.24.0-win-x64';
const sums = {
  'node.exe': '48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e',
  LICENSE: '64baf6633cdbe45fcb8c0cabcb9c278b325b1ff1f828b51481d4e4e2b4c8c7c6',
};
function checkedFile(dir, name) {
  const file = path.join(dir, name);
  if (
    !sums[name] ||
    !fs.lstatSync(file).isFile() ||
    createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== sums[name]
  )
    throw Error('The bundled Node.js file could not be verified: ' + name);
  return file;
}
function serverRuntime(root) {
  if (!process.versions.electron && secureNode()) return process.execPath;
  if (process.platform === 'win32' && process.arch === 'x64') {
    const local = path.join(root, vendor);
    const bundled = path.join(process.resourcesPath || root, 'server-node');
    if (process.versions.electron && fs.existsSync(bundled)) return checkedFile(bundled, 'node.exe');
    if (fs.existsSync(local)) return checkedFile(local, 'node.exe');
  }
  assertSecureNode();
  return process.execPath;
}
module.exports = { serverRuntime, vendor, checkedFile };
