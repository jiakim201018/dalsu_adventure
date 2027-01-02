// Keep developer helpers out of native packages, even when the WebView origin is localhost.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const {root, assets, resolve} = require('./runtime.cjs');
const www=path.join(root,'www');
const native=path.join(root,'android/app/src/main/assets/public');
const forbidden= /(?:^|\/)(?:\.|server\.js|saves.*\.json|[^/]*\.(?:pem|jks|keystore|md|p12|jpg|psd|zip|sh|cjs))|(?:testGrant|btn-dev-|save-lan-|api\/saves|BEGIN PRIVATE KEY|TELEGRAM_BOT_TOKEN)/i;
function source(name) {
  const src=resolve(name);
  assert(src && !forbidden.test(name),name);
  if (!name.endsWith('.js')) return fs.readFileSync(src);
  const data=fs.readFileSync(src,'utf8').replace(/\/\* dev:start \*\/[\s\S]*?\/\* dev:end \*\//g,'');
  assert(!/testGrant|btn-dev-|save-lan-|api\/saves|BEGIN PRIVATE KEY|TELEGRAM_BOT_TOKEN/i.test(data),'non-runtime source '+name);
  new (require('node:vm').Script)(data,{filename:name});
  return Buffer.from(data);
}
function check(folder,extra=[]) {
  assert(fs.realpathSync(folder)===folder);
  const names=fs.readdirSync(folder,{recursive:true}).filter(n=>{
    const stat=fs.lstatSync(path.join(folder,n));assert(!stat.isSymbolicLink(),n);return !stat.isDirectory();
  });
  assert.deepEqual(names.sort(),[...assets,...extra].sort());
  for (const name of assets) assert(fs.readFileSync(path.join(folder,name)).equals(source(name)),name);
  return names;
}
function pack(){
  assert.equal(require('../capacitor.config.json').webDir,'www');
  assert(!require('../capacitor.config.json').server);
  const files=assets.map(n=>[n,source(n)]);
  if(fs.existsSync(www)){
    assert(fs.realpathSync(www)===www);
    for(const name of fs.readdirSync(www,{recursive:true})){
      const st=fs.lstatSync(path.join(www,name));
      assert(!st.isSymbolicLink() && (st.isDirectory()||assets.includes(name)), 'unexpected file in www: '+name);
    }
    fs.rmSync(www,{recursive:true});
  }
  for(const [name,data] of files){
    fs.mkdirSync(path.dirname(path.join(www,name)),{recursive:true});
    fs.writeFileSync(path.join(www,name),data);
  }
  console.log('Checked web assets:', check(www).length);
}
function audit(file){
  const extras=['cordova.js','cordova_plugins.js'];
  const expected=check(native,extras);
  for(const name of extras)assert.equal(fs.statSync(path.join(native,name)).size,0);
  const generated=path.resolve(native,'..');
  const plugins=JSON.parse(fs.readFileSync(path.join(generated,'capacitor.plugins.json')));
  assert.deepEqual(plugins.map(x=>x.pkg),['@capacitor/app']);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(generated,'capacitor.config.json'))),require('../capacitor.config.json'));
  if(!file) return;
  const prefix=file.endsWith('.aab')?'base/assets/':'assets/';
  const list=execFileSync('unzip',['-Z1',file],{encoding:'utf8'}).split('\n').filter(n=>n&&!n.endsWith('/'));
  for(const n of list) assert(!forbidden.test(n),n);
  const actual=list.filter(n=>n.startsWith(prefix)).map(n=>n.slice(prefix.length));
  assert.deepEqual(actual.sort(),[...expected.map(n=>'public/'+n),'native-bridge.js','capacitor.config.json','capacitor.plugins.json'].sort());
  for(const n of actual){
    const bytes=execFileSync('unzip',['-p',file,prefix+n],{maxBuffer:32*1024*1024});
    const original=n==='native-bridge.js' ?
      path.join(root,'node_modules/@capacitor/android/capacitor/src/main/assets/native-bridge.js') : path.join(native,'..',n);
    assert(bytes.equals(fs.readFileSync(original)),n);
  }
  console.log('Audited archive:',file,list.length,'entries');
}
module.exports={pack,check,audit,native};
if(require.main===module) pack();
