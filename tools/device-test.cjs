'use strict';
const {chromium}=require('playwright-core'),{execFileSync}=require('node:child_process');
const fs=require('node:fs'),assert=require('node:assert/strict');
const {screenshots}=require('./screens.cjs');
module.exports=async function test({id,shell,adb,start,install,report,profile,serial,env,pause}){
  const errors=[];
  let port,browser,page;
  async function attach(){
    for(let n=0;n<45;n++){
      const pid=shell('pidof',id).split(' ')[0];
      if(shell('cat','/proc/net/unix').includes('webview_devtools_remote_'+pid)){
        try {
          port=adb('forward','tcp:0','localabstract:webview_devtools_remote_'+pid);
          browser=await chromium.connectOverCDP('http://127.0.0.1:'+port,{timeout:10000,noDefaults:true});
          page=browser.contexts()[0].pages().find(p=>p.url().startsWith('https://localhost'));
          if(!page)throw Error('Local WebView not found');
          page.on('pageerror',err=>errors.push(err.message));
          page.on('request',r=>{if(!/^(https:\/\/localhost\/|data:|blob:)/.test(r.url()))errors.push('external request');});
          await page.waitForFunction(()=>window.DalsuGame?.state,null,{timeout:12000});
          return;
        } catch(error) {
          await detach();
          if(n>=5 || !/closed|destroyed|Local WebView not found|ECONNRESET/.test(error.message))throw error;
        }
      }
      await pause(500);
    }
    throw Error('No debuggable game WebView');
  }
  async function detach(){
    if(browser)await browser.close().catch(()=>{});
    if(port)adb('forward','--remove','tcp:'+port);
    port=browser=undefined;
  }
  const shot=()=>{
    const args=['-s',serial,'exec-out','screencap','-p'];
    if(profile==='fold'){
      // Logical display 0 switches physical panels. Without -d screencap might
      // select the inactive panel and prepend a warning to the PNG stream.
      const display=shell('dumpsys','display').match(/mDisplayId=0\s[\s\S]*?mPrimaryDisplayDevice=[^\n]*?local:(\d+)/)?.[1];
      assert(display,'No active primary panel');
      args.push('-d',display);
    }
    const buf=execFileSync('adb',args,{env,maxBuffer:32*1024*1024});
    assert(buf.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')),'Invalid screen capture');
    return buf;
  };
  const key=k=>shell('input','keyevent',k);
  async function tap(selector) {
    const point=await page.evaluate(sel=>{
      const b=document.querySelector(sel).getBoundingClientRect();
      return [(b.x+b.width/2)*devicePixelRatio,(b.y+b.height/2)*devicePixelRatio];
    },selector);
    // Capacitor can inset the entire WebView below the display cutout.
    const frame=shell('dumpsys','activity','top').match(/DecorView\{[^\n]*\[MainActivity\]\s+android.widget.LinearLayout\{[^\n]*? (\d+),(\d+)-/);
    const xy=point.map((v,i)=>String(Math.round(v+Number(frame?.[i+1]||0))));
    shell('input','tap',...xy);
  }
  const samples=[];
  try{
    await pause(1300);
    await attach();
    assert(await page.evaluate(()=>window.Capacitor.isNativePlatform()));
    // A WebView without network-state permission can report navigator.onLine even in airplane mode.
    const network=shell('dumpsys','connectivity').split('\n').find(l=>l.includes('Active default network'));
    assert.match(network,/none/);
    fs.writeFileSync(report+'/offline.txt',network);
    const size=()=>page.evaluate(()=>[innerWidth,innerHeight]);
    // Wait for the window, not just the setting. Some AVDs restore the previous
    // rotation from disk during boot, after the initial shell command.
    const rotate=async turn=>{
      shell('wm','user-rotation','lock',String(turn));
      shell('settings','put','system','user_rotation',String(turn));
      const wide=(profile==='tablet'||profile==='fold') !== (turn===1);
      for(let i=0;i<25;i++){
        await pause(450);
        const [w,h]=await size();
        if((w>h)===wide){
          await pause(600);
          const end=await size();
          if(end[0]===w && end[1]===h)return end;
        }
      }
      const orient=shell('dumpsys','display').match(/mCurrentOrientation=[^\n]+/)?.[0];
      throw Error('Rotation '+turn+' did not settle, WebView '+(await size())+' / '+orient);
    };
    console.log('Input viewport',await rotate(0));
    await page.waitForFunction(()=>document.hasFocus()&&!document.hidden,null,{timeout:10000});
    const slots=await page.evaluate(()=>window.DalsuGame.Data.getAllSlots().every(s=>!s || s.slotName==='QA'));
    assert(slots,'Non-test save detected, stopping');
    await page.evaluate(()=>{
      const g=window.DalsuGame;
      g.state=g.Data.createDefaultState('QA');g.state.money=319;g.state.memories.pinned=1;
      g.state.adventure.clearedStages=['1-1'];g.Data.saveState(g.state);g.switchScene('village',{spawnAt:'home'});
    });
    await page.waitForFunction(()=>{
      const button=document.querySelector('.pad-confirm');
      const b=button.getBoundingClientRect();
      return b.width>0 && button.dataset.glyph==='jump'
        && button.closest('.touch-right').contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
    },null,{timeout:10000});
    await pause(600);
    // Dispatch independent contacts to the real WebView without changing its geometry.
    const session=await page.context().newCDPSession(page);
    const [right,jump]=await page.evaluate(()=>['#touch-joystick','.pad-confirm'].map((selector,i)=>{
      const b=document.querySelector(selector).getBoundingClientRect();
      return {id:i+1,x:b.x+b.width*(i===0 ? .78 : .5),y:b.y+b.height/2};
    }));
    const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
    try {
      await touch('touchStart',[right]);
      await page.waitForFunction(()=>DalsuGame.Input.held.right,null,{timeout:5000});
      await touch('touchStart',[right,jump]);
      await page.waitForFunction(()=>DalsuGame.Input.held.right && DalsuGame.Input.held.cancel,null,{timeout:3000});
      // WebView starts its audio session asynchronously after the first tap.
      await pause(600);
      assert(await page.evaluate(()=>DalsuGame.Input.held.right && DalsuGame.Input.held.cancel),
        'Audio startup interrupted the active gesture');
    } catch(error) {
      fs.writeFileSync(report+'/input-failure.png',shot());
      console.error('Input failure',await size(),right,jump,await page.evaluate(()=>DalsuGame.Input.held));
      throw error;
    } finally {
      await touch('touchEnd',[]);
      await session.detach();
    }
    await page.waitForFunction(()=>!DalsuGame.Input.held.right && !DalsuGame.Input.held.cancel,null,{timeout:3000});
    console.log('Multitouch press and release passed');
    await tap('#btn-settings');
    await page.waitForSelector('#settings-close',{timeout:8000});key('KEYCODE_BACK');
    await page.waitForSelector('#settings-close',{state:'detached',timeout:8000});
    await page.evaluate(()=>{
      const g=window.DalsuGame;
      g.switchScene('cave',{stage:g.Data.STAGES[0]});
      window.qaEvents=[];
      const stamp=(key)=>qaEvents.push([key,document.hidden,document.querySelector('#app').dataset.scene,!!document.querySelector('#pause-resume-btn'),g.Scenes.cave.time]);
      for(const event of ['pause','resume','appStateChange','backButton'])window.Capacitor.Plugins.App.addListener(event,()=>stamp(event));
      new MutationObserver(()=>stamp('overlay')).observe(document.querySelector('#ui-overlay'),{childList:true});
      document.addEventListener('visibilitychange',()=>stamp('visibility'));
      window.addEventListener('error',e=>stamp(e.message));
      window.addEventListener('harong-audio-focus',e=>stamp('focus'+e.detail));
      stamp('entered');
    });
    await page.waitForFunction(()=>window.DalsuGame.Scenes.cave.time>0.25,null,{timeout:6000});
    key('KEYCODE_HOME');await pause(3000);start();
    await pause(700);
    console.log('Resume', JSON.stringify(await page.evaluate(()=>window.qaEvents)),errors);
    await page.waitForSelector('#pause-resume-btn',{timeout:6000});
    await tap('#pause-giveup-btn');
    await page.waitForFunction(()=>document.querySelector('#app').dataset.scene==='village',null,{timeout:8000});
    await detach();shell('am','force-stop',id);install();start();await attach();
    assert(await page.evaluate(()=>{const s=window.DalsuGame.Data.getAllSlots()[window.DalsuGame.Data.getActiveSlotIndex()];return s?.slotName==='QA'&&s.money>=319&&s.memories.pinned===1;}),'in-place update');
    for(const [name,index] of [['cave',1],['ski',4],['boat',6],['boss',7]]){
      console.log('Frame sample',name);
      const stats=await page.evaluate(async({name,index})=>{
        const g=window.DalsuGame,scene=name==='boss'?'boat':name;
        g.switchScene(scene,{stage:g.Data.STAGES[index]});
        const s=g.Scenes[scene];s.seatbeltCutin=null;
        if(scene==='ski')s.distance=s.skies[0].foot;
        if(name==='boat'){s.px=s.whales.baby.x;s.py=s.whales.baby.y;}
        if(name==='boss')s.spawnKrakenBoss(true);
        const stamps=[];
        let reunion=false,flight=false;
        for(let i=0;i<=120;i++){
          if(name==='boat' && i===45){s.px=s.whales.mom.x;s.py=s.whales.mom.y;}
          stamps.push(await new Promise(requestAnimationFrame));
          reunion ||= name==='boat' && s.whales.phase===2;
          flight ||= name==='ski' && !!s.flight;
        }
        if((name==='boat'&&!reunion)||(name==='ski'&&!flight))throw Error('Sample missed '+name);
        const times=stamps.slice(1).map((v,i)=>v-stamps[i]).sort((a,b)=>a-b);
        return {name,fps:120000/(stamps.at(-1)-stamps[0]),median:times[59],p95:times[113],long:times.filter(t=>t>=50).length};
      },{name,index});
      const memory=shell('dumpsys','meminfo',id);
      fs.writeFileSync(report+'/'+name+'-memory.txt',memory);
      stats.pssKiB=Number(memory.match(/TOTAL PSS:\s+(\d+)/)?.[1])||null;
      samples.push(stats);
    }
    fs.writeFileSync(report+'/frames.json',JSON.stringify(samples,null,2));
    console.log('Before rotation',await size());
    const rotation={initial:await rotate(0),rotated:await rotate(1)};
    console.log('Rotation',rotation);
    assert.notDeepEqual(rotation.rotated,rotation.initial,'No rotation');
    assert(await page.evaluate(()=>document.querySelector('#app').dataset.scene==='boat'),'Rotation lost the scene');
    fs.writeFileSync(report+'/rotation.json',JSON.stringify(rotation));
    if(profile==='fold'){
      const supported=shell('cmd','device_state','print-states');
      fs.writeFileSync(report+'/states.txt',supported);
      const changes={};
      await page.evaluate(()=>{DalsuGame.switchScene('village',{spawnAt:'home'});});
      try {
        for(const mode of ['CLOSED','OPENED']){
          const wanted=mode==='CLOSED'?/\b(CLOSED|FOLDED)\b/i:/\b(OPENED|OPEN|UNFOLDED)\b/i;
          const line=supported.split('\n').find(l=>wanted.test(l)&&!l.includes('HALF'));
          const state=line?.match(/identifier\s*[=:]\s*(\d+)/i)?.[1];
          if(!state)throw Error('Fold state unavailable: '+mode);
          shell('cmd','device_state','state',state);
          await pause(1000);
          key('KEYCODE_WAKEUP');
          if(mode==='OPENED')await page.waitForFunction(([w,h])=>innerWidth!==w||innerHeight!==h,changes.CLOSED,{timeout:12000});
          await pause(1400);
          changes[mode]=await size();
          assert(await page.evaluate(()=>document.querySelector('#app').dataset.scene==='village' && DalsuGame.state.memories.pinned===1),'Folding lost game state');
          fs.writeFileSync(report+'/'+mode+'.png',shot());
        }
        fs.writeFileSync(report+'/fold.json',JSON.stringify(changes));
      } finally {
        shell('cmd','device_state','state','reset');
      }
      await pause(1700);
      assert.notDeepEqual(changes.CLOSED,changes.OPENED,'No change in viewport');
    }
    console.log('Capturing scenes');
    const first=await screenshots(page,report,shot);
    if(first.some(row=>row.status==='new')){
      console.log('Checking repeatability');
      await screenshots(page,report,shot);
    }
    assert.deepEqual(errors,[]);
  } finally {await detach();}
};
