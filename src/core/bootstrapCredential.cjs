const fs = require('node:fs');
const path = require('node:path');
const { writePrivateFile } = require('./httpsConfig.cjs');

function credentialFile(directory = (process.env.AIDOT_DATA_DIR || process.env.ELECTRON_USER_DATA) || path.resolve(__dirname, '../../data')) {
  return path.join(directory, 'initial-admin-credentials.json');
}
function saveInitialCredential({ username, password,enrollmentTicket }, directory) {
  const file = credentialFile(directory);
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  // The same exclusive create as before, with the ACL set before any secret bytes.
  writePrivateFile(file, JSON.stringify({ username, password,...(enrollmentTicket?{enrollmentTicket}:{} ) }, null, 2) + '\n');
  return file;
}
function clearInitialCredential(username, directory) {
  const file = credentialFile(directory);
  if (!fs.existsSync(file)) return;
  const credential = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (credential.username === username) fs.unlinkSync(file);
}
module.exports = { credentialFile, saveInitialCredential, clearInitialCredential };
