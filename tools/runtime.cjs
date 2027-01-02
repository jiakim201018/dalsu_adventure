// Single list for the LAN server and the offline app. Resolve files, never directories.
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script defer src="(js\/[a-z-]+\.js)\?/g),m=>m[1]);
const art=new Set();
for (const file of ['index.html','css/style.css',...scripts]) {
  for(const m of read(file).matchAll(/\bart\/[a-z-]+\.webp/g)) art.add(m[0]);
}
const assets=['index.html','manifest.webmanifest','css/style.css',...scripts,...art,
  'icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png'];
function resolve(name) {
  if(!assets.includes(name) && name!=='sw.js') return null;
  const p=path.join(root,name);
  return fs.existsSync(p) && fs.realpathSync(p)===p ? p : null;
}
module.exports={assets,resolve,root};
