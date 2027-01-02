'use strict';
const {execFileSync, spawn} = require('node:child_process');
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const {root}=require('./runtime.cjs'), web=require('./package-web.cjs');
const sdk=process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || path.join(os.homedir(),'Library/Android/sdk');
const config=require('../capacitor.config.json');
const bin=path.join(sdk,'cmdline-tools/latest/bin');
const env={...process.env,ANDROID_HOME:sdk,PATH:[bin,sdk+'/platform-tools',sdk+'/emulator',process.env.PATH].join(path.delimiter)};
const id=config.appId, command=process.argv[2], dir=path.join(root,'android');
const vectors = {
  small:['pixel_2',720,1280,320],
  phone:['pixel_6',1080,2340,440],
  tablet:['pixel_tablet',2560,1600,320],
  fold:['pixel_fold',1840,2208,420]
};
const run=(file,args,options={})=>execFileSync(file,args,{env,encoding:'utf8',stdio:'inherit',...options});
const capture=(file,...args)=>run(file,args,{stdio:'pipe',maxBuffer:32*1024*1024}).replace(/\r/g,'').trim();
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const out=require('./screens.cjs').output;
function doctor(){
  console.log('SDK',sdk,'Studio',fs.existsSync('/Applications/Android Studio.app'),'Node',process.version);
  for(const [name,...args] of [['npm','-v'],['java','-version'],[dir+'/gradlew','--version'],['sdkmanager','--version'],['adb','version'],['emulator','-version'],['emulator','-list-avds']]){
    try {run(name,args,{cwd:dir});}catch(e){console.error(name,e.code||e.status);process.exitCode=1;}
  }
}
function build(bundle){
  web.pack();
  run(path.join(root,'node_modules/.bin/cap'),['sync','android'],{cwd:root});
  web.audit();
  if(command==='sync')return;
  run('./gradlew',['--no-daemon','--max-workers=2',bundle?':app:bundleRelease':':app:assembleDebug'],{cwd:dir});
  const file=path.join(dir,'app/build/outputs',bundle?'bundle/release/app-release.aab':'apk/debug/app-debug.apk');
  web.audit(file);
  const manifests=fs.readdirSync(dir+'/app/build/intermediates',{recursive:true})
    .filter(n=>n.includes('merged_manifest') && n.includes(bundle?'/release/':'/debug/') && n.endsWith('AndroidManifest.xml'));
  if(!manifests.length)throw Error('Merged manifest missing');
  for(const n of manifests){
    const xml=fs.readFileSync(dir+'/app/build/intermediates/'+n,'utf8');
    const permissions=[...xml.matchAll(/<uses-permission[^>]*?android:name="([^"]+)"/g)].map(m=>m[1]);
    console.log(n,permissions);
    if(permissions.some(name=>name.startsWith('android.permission.')) || !xml.includes('android:allowBackup="false"') ||
        (bundle && xml.includes('android:debuggable="true"')))throw Error('Review merged manifest');
  }
  return file;
}
async function device(profile,apk,interactive){
  const [model,width,height,density]=vectors[profile];
  const name=profile==='fold'?'HarongQA_fold36':'HarongQA_'+profile,serial='emulator-5586';
  const arch=process.arch==='arm64'?'arm64-v8a':'x86_64';
  const image='system-images;android-36;'+(profile==='fold'?'google_apis':'default')+';'+arch;
  const adb=(...args)=>capture('adb','-s',serial,...args);
  const shell=(...args)=>adb('shell',...args);
  console.log('QA device',name,serial);
  const running=capture('adb','devices').includes(serial+'\t');
  if(running && ((!interactive && !process.argv.includes('--reuse-avd')) || !adb('emu','avd','name').startsWith(name+'\n')))throw Error('Port 5586 is in use. Stop the QA emulator first.');
  if(!capture('emulator','-list-avds').split(/\s+/).includes(name)){
    run('avdmanager',['create','avd','-n',name,'-k',image,'-d',model],{input:'no\n',stdio:['pipe','inherit','inherit']});
  }
  fs.mkdirSync(out,{recursive:true});
  const log=fs.openSync(path.join(out,profile+'-emulator.log'),'a');
  let child;
  try {
    if(!running){
      child=spawn('emulator',['-avd',name,'-port','5586','-no-snapshot','-no-boot-anim','-gpu',process.env.HARONG_GPU||'host','-memory','2048',
        ...interactive?[]:['-no-window','-no-audio']],{env,detached:true,stdio:['ignore',log,log]});
      child.unref();
      for(let i=0;i<150;i++){
        if(child.exitCode!==null)throw Error('Emulator exited, check the QA output');
        try{if(shell('getprop','sys.boot_completed')==='1')break;}catch{}
        await pause(1500);
      }
    }
    if(shell('getprop','sys.boot_completed')!=='1'||adb('emu','avd','name').split('\n')[0]!==name)throw Error('Expected dedicated QA AVD');
    shell('input','keyevent','82');
    if(!interactive){
      shell('settings','put','secure','immersive_mode_confirmations','confirmed');
      shell('settings','put','system','screen_off_timeout','1800000');
      shell('cmd','connectivity','airplane-mode','enable');
      shell('svc','wifi','disable');shell('svc','data','disable');
      shell('settings','put','system','accelerometer_rotation','0');
      shell('wm','user-rotation','lock','0');
      shell('wm','size',profile==='fold'?'reset':width+'x'+height);shell('wm','density',String(density));
    }
    // Let density, locale and orientation changes settle before opening a WebView.
    if(!interactive)await pause(1800);
    const install=()=>{if(!adb('install','-r',apk).includes('Success'))throw Error('Install failed');};
    const appPids=new Set();
    const start=()=>{
      const message=shell('am','start','-W','-n',id+'/.MainActivity');
      for(const pid of shell('pidof',id).split(/\s+/))if(pid)appPids.add(pid);
      return message;
    };
    const since=shell('date','+%s');
    install();console.log(start());
    if(interactive){console.log('Running',name);return;}
    const report=path.join(out,profile);
    fs.mkdirSync(report,{recursive:true});
    const test=require('./device-test.cjs');
    try {
      await test({id,shell,adb,start,install,report,profile,serial,env,pause});
    } catch(error) {
      // Report the original assertion as well as any process failure in the logs.
      console.error(profile,'device check:',error.message);
      throw error;
    } finally {
      const events=adb('logcat','-d','-T',since+'.000','-b','main','-b','system','-b','crash','-b','events');
      const relevant=events.split('\n').filter(l=>l.includes(id)||/AndroidRuntime|Capacitor\/Console|WebViewRenderProcess|am_anr|am_crash/.test(l));
      fs.writeFileSync(report+'/runtime.log',relevant.join('\n'));
      // System images also run unrelated services. Keep their events for diagnosis
      // but only fail on this app's package or a PID from one of its launches.
      const incidents=relevant.filter(l=>/FATAL EXCEPTION|ANR in |am_anr|am_crash|Uncaught (?:\w*Error|\(in promise\))/.test(l));
      const ours=incidents.filter(l=>l.includes(id)||appPids.has(l.trim().split(/\s+/)[2]));
      fs.writeFileSync(report+'/incidents.json',JSON.stringify({app:ours.length,other:incidents.length-ours.length}));
      if(ours.length)throw Error('Crash, ANR or JS error in '+id);
      if(incidents.length)console.warn('System events outside the app:',incidents.length);
      console.log('Checked runtime logs',profile);
    }
  }finally{
    fs.closeSync(log);
    if(child && !interactive && !process.argv.includes('--keep-avd')){
      try{if(adb('emu','avd','name').split('\n')[0]===name) adb('emu','kill');}catch{}
      for(let j=0;j<30 && capture('adb','devices').includes(serial);j++) await pause(500);
    }
  }
}
(async()=>{
  if(command==='doctor')return doctor();
  if(!['sync','bundle','build','test','run','regression'].includes(command))throw Error('Unknown command');
  let apk;
  if(process.argv.includes('--reuse-build') && ['test','run','regression'].includes(command)){
    apk=path.join(dir,'app/build/outputs/apk/debug/app-debug.apk');
    web.audit(apk);
  }else apk=build(command==='bundle');
  if(['test','run','regression'].includes(command)){
    if(id!=='local.harong.preview')throw Error('Use the local QA package only');
    const profiles=process.argv.find(arg=>arg.startsWith('--profiles='))?.slice(11).split(',');
    const list=command==='regression'?(profiles||Object.keys(vectors)):['phone'];
    if(!list.every(k=>Object.hasOwn(vectors,k)))throw Error('Unknown QA profile');
    const failures=[];
    for(const key of list){
      try {await device(key,apk,command==='run');}
      catch(e) {console.error(key,e.stack);failures.push(key);}
    }
    if(failures.length)throw Error('Failed profiles: '+failures.join(', '));
  }
})().catch(e=>{console.error(e.stack);process.exitCode=1});
