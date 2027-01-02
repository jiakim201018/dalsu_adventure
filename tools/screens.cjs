const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const stages={cave:1,ride:2,ski:4,boat:6,gatekeeper:1};
const scenes=['title','village','home','hospital','shop','interior','wardrobe','cooking','camping','worldmap','cave','ride','ski','boat','gatekeeper','gacha','ending'];
const hooked=new WeakSet();
async function screenshots(page,report,grab){
  fs.mkdirSync(report,{recursive:true});
  const {default:diff}=await import('pixelmatch');
  const golden=path.join(report,'reference');
  fs.mkdirSync(golden,{recursive:true});
  if(!hooked.has(page))await page.addInitScript(()=>{
    // Only in the test runner. No test commands or JavaScript bridge in the APK.
    if(window.qaPresented)return;
    // Freeze the completed selection scroll just as we freeze CSS transitions.
    const intoView=Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView=function(options){
      return intoView.call(this,options && typeof options==='object'?{...options,behavior:'instant'}:options);
    };
    const frame=window.requestAnimationFrame.bind(window);
    window.qaPresented=()=>new Promise((resolve,reject)=>{
      const limit=setTimeout(()=>reject(Error('WebView did not paint')),5000);
      frame(()=>frame(()=>frame(()=>{clearTimeout(limit);resolve();})));
    });
    window.requestAnimationFrame=fn=>{if(fn.name==='tick')window.qaTick=fn;return 1;};
  });
  hooked.add(page);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.qaTick,{},{polling:100,timeout:8000});
  // Keep entry hints on the same frame as the frozen canvas. A busy host
  // can take longer than a normal toast's lifetime to read back a folded panel.
  await page.evaluate(()=>{
    const ui=window.DalsuGame.UI,show=ui.toast;
    ui.toast=message=>show(message,60000);
  });
  await page.addStyleTag({content:'*,*::before,*::after {animation:none!important;transition:none!important}'});
  const result=[];
  let previous;
  for(const name of scenes){
    const metrics=await page.evaluate(({name,index})=>{
      let seed=47;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const g=window.DalsuGame;
      g.state=g.Data.createDefaultState('QA');
      g.state.energy=g.state.maxEnergy=15;
      g.switchScene(name,index==null?{}:{stage:g.Data.STAGES[index]});
      const scene=g.Scenes[name];scene.time=1.25;
      if(name==='village')scene.weather='sun';
      if(name==='ending'){scene.act=3;scene.actTimer=1.7;}
      if(name==='ski'||name==='ride')scene.seatbeltCutin=null;
      window.qaTick(1500);
      const app=document.querySelector('#app'),rect=document.querySelector('#game-canvas').getBoundingClientRect();
      if(app.dataset.scene!==name||rect.width<1||rect.height<1)throw Error(name+' missing');
      if(name==='boat' && document.querySelector('#toast-box').classList.contains('hidden'))
        throw Error('Missing steering hint');
      const overflow=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth && b.textContent.trim() && b.scrollWidth>b.clientWidth+3).map(b=>b.id||b.className);
      return {name,overflow,width:innerWidth,height:innerHeight};
    },{name,index:stages[name]});
    // DOM layout can be ready before the WebView compositor presents it to Android.
    await page.evaluate(()=>window.qaPresented());
    await page.waitForTimeout(320);
    let buf=await grab();
    // Successive scenes are visually distinct. SurfaceFlinger can still return
    // the last presented buffer while the new WebView frame is in flight.
    for(let retry=0;previous && buf.equals(previous) && retry<4;retry++){
      await page.waitForTimeout(350);
      buf=await grab();
    }
    assert(!previous||!buf.equals(previous),'Stale screen buffer at '+name);
    previous=buf;
    const file=path.join(report,name+'.png'),ref=path.join(golden,name+'.png');
    fs.writeFileSync(file,buf);
    const img=PNG.sync.read(buf),{width,height}=img;
    if(!fs.existsSync(ref)){
      fs.writeFileSync(ref,buf);metrics.status='new';
    } else {
      const before=PNG.sync.read(fs.readFileSync(ref));
      assert.equal(before.width,width);assert.equal(before.height,height);
      const delta=new PNG({width,height});
      const pixels=diff(before.data,img.data,delta.data,width,height,{threshold:.12});
      metrics.delta=pixels/(width*height);
      metrics.status=metrics.delta>.009?'changed':'match';
      if(metrics.status==='changed')fs.writeFileSync(file+'.diff.png',PNG.sync.write(delta));
      else fs.rmSync(file+'.diff.png',{force:true});
    }
    result.push(metrics);
  }
  fs.writeFileSync(path.join(report,'scenes.json'),JSON.stringify(result,null,2));
  if(result.some(m=>m.overflow.length))throw Error('Text overflow in '+report);
  if(result.some(m=>m.status==='changed'))throw Error('Inspect changed scenes in '+report);
  return result;
}
const output=path.resolve(process.env.HARONG_QA_DIR||path.join(require('node:os').homedir(),'Library/Caches/harong-dev/qa'));
module.exports={screenshots,output};
