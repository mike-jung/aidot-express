'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');

/** Preserve the vendor installation. Windows reads the executable's PE resources for process and taskbar names. */
function developmentHost() {
  const vendor = require('electron');
  if (process.platform !== 'win32') return vendor;
  const {productName,version} = require('../package.json');
  const root = path.resolve(__dirname,'..');
  const icon = fs.readFileSync(path.join(root,'electron/build/icon.ico'));
  const iconHash = createHash('sha256').update(icon).digest('hex').slice(0,12);
  const stamp = require('electron/package.json').version + '-' + process.arch + '-' + version + '-' + iconHash;
  const dir = path.join(root,'.cache','electron-dev-'+stamp);
  const exeName = productName+'.exe';
  const target = path.join(dir,exeName);
  if (fs.existsSync(target)) return target;
  const cache = path.dirname(dir);
  fs.mkdirSync(cache,{recursive:true});
  const stage = fs.mkdtempSync(path.join(cache,'electron-dev-build-'));
  const native = path.dirname(vendor);
  try {
    // Hard links avoid duplicating Chromium libraries on the development volume.
    for (const item of fs.readdirSync(native,{withFileTypes:true})) {
      if (item.name.toLowerCase() === path.basename(vendor).toLowerCase()) continue;
      const source = path.join(native,item.name), dest = path.join(stage,item.name);
      if (item.isDirectory()) { fs.symlinkSync(source,dest,'junction'); continue; }
      if (!item.isFile()) continue;
      try { fs.linkSync(source,dest); }
      catch (e) { if (e.code!=='EXDEV' && e.code!=='EPERM') throw e; fs.copyFileSync(source,dest); }
    }
    const {NtExecutable,NtExecutableResource,Resource,Data} = require('resedit');
    const pe = NtExecutable.from(fs.readFileSync(vendor),{ignoreCert:true});
    const resources = NtExecutableResource.from(pe);
    for (const info of Resource.VersionInfo.fromEntries(resources.entries)) {
      for (const language of info.getAvailableLanguages()) {
        info.setStringValues(language, {ProductName:productName,FileDescription:productName,
          InternalName:productName,OriginalFilename:exeName});
      }
      info.outputToResourceEntries(resources.entries);
    }
    const icons = Data.IconFile.from(icon).icons.map(item=>item.data);
    for (const group of Resource.IconGroupEntry.fromEntries(resources.entries)) {
      Resource.IconGroupEntry.replaceIconsForResource(resources.entries,group.id,group.lang,icons);
    }
    resources.outputResource(pe);
    fs.writeFileSync(path.join(stage,exeName),Buffer.from(pe.generate()),{flag:'wx'});
    try { fs.renameSync(stage,dir); } catch (e) { if (!fs.existsSync(target)) throw e; }
    return target;
  } finally {
    // Stage belongs to this invocation. Junctions are unlinked by fs.rm on Windows.
    if (path.dirname(stage)===cache && path.basename(stage).startsWith('electron-dev-build-'))
      fs.rmSync(stage,{recursive:true,force:true,maxRetries:3});
  }
}
module.exports = {developmentHost};
