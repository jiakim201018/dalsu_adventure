// Local macOS bootstrap. Never accept terms, create license hashes or replace an existing toolchain.
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
assert.equal(process.platform,'darwin','Use the SDK manager for your host OS');
const sdk=process.env.ANDROID_HOME||process.env.ANDROID_SDK_ROOT||path.join(os.homedir(),'Library/Android/sdk');
const base=path.join(sdk,'cmdline-tools'),dir=path.join(base,'latest'),manager=path.join(dir,'bin/sdkmanager');
const url='https://dl.google.com/android/repository/commandlinetools-mac-13114758_latest.zip';
const env={...process.env,ANDROID_HOME:sdk};
const run=(f,...args)=>execFileSync(f,args,{env,stdio:'inherit'});
run('java','-version');
if(!fs.existsSync(manager)){
  assert(!fs.existsSync(dir),'Review the existing cmdline-tools/latest directory');
  fs.mkdirSync(base,{recursive:true});
  const tmp=fs.mkdtempSync(path.join(base,'.install-')),zip=path.join(tmp,'tools.zip');
  try{
    run('curl','--fail','--location','--retry','2','--proto','=https',url,'-o',zip);
    // Digest published for this archive in the official SDK repository index.
    const hash=execFileSync('shasum',['-a','1',zip],{encoding:'utf8'}).split(' ')[0];
    assert.equal(hash,'c3e06a1959762e89167d1cbaa988605f6f7c1d24');
    run('unzip','-q',zip,'-d',tmp);
    fs.renameSync(path.join(tmp,'cmdline-tools'),dir);
  }finally{fs.rmSync(tmp,{recursive:true,force:true});}
}
const abi=process.arch==='arm64'?'arm64-v8a':'x86_64';
run(manager,'--sdk_root='+sdk,'platform-tools','platforms;android-36','build-tools;35.0.0','build-tools;36.0.0',
  'emulator','system-images;android-36;default;'+abi,'system-images;android-36;google_apis;'+abi);
for(const file of ['platform-tools/adb','platforms/android-36/android.jar','emulator/emulator','system-images/android-36/default/'+abi+'/system.img','system-images/android-36/google_apis/'+abi+'/system.img']){
  assert(fs.existsSync(path.join(sdk,file)),file+' not installed');
}
