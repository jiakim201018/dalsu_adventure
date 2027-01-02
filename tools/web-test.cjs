'use strict';
const {root}=require('./runtime.cjs'),{pack}=require('./package-web.cjs');
const {chromium}=require('playwright-core'),{screenshots,output}=require('./screens.cjs');
const assert=require('node:assert/strict');
const {testBook}=require('./book-test.cjs');
const sizes=[[360,800],[800,360],[844,390],[720,720],[1024,768],[1280,720]];
(async()=>{
  pack();
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    for(const [width,height] of sizes){
      const errors=[],requests=[];
      const page=await browser.newPage({hasTouch:true,viewport:{width,height},isMobile:true,colorScheme:'dark'});
      page.on('pageerror',e=>errors.push(e.message));
      page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
      await page.context().setOffline(true);
      await page.goto('file://'+root+'/www/index.html');
      const rows=await screenshots(page,output+"/web-"+width+'x'+height,()=>page.screenshot({animations:'disabled',timeout:5000}));
      console.log(width,height,rows.length,rows.filter(x=>x.overflow.length).map(x=>[x.name,x.overflow]));
      await testBook(page);
      assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
