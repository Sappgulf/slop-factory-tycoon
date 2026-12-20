// Browser proof: normal boot and four real posts, three exclusive branches, no save fixtures.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.SLOP_URL||'http://127.0.0.1:9151';
const key='slop_factory_tycoon_v1';
const saved=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const opts=[['Beat to print','print','FIRST EDITION'],['Fact-check','verify','CORRECTION'],['Sell rights','sell','SYNDICATED']];
(async()=>{
 for(const [engine,width,height,mobile] of [[chromium,1280,800,false],[webkit,320,568,true]]){
  const b=await engine.launch();
  try{
   for(const [name,choice,tag] of opts){
    const ctx=await b.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile});
    try{
     const p=await ctx.newPage();p.setDefaultTimeout(8000);
     const errors=[];p.on('pageerror',e=>errors.push(e.message));
     const button=(scope,label)=>scope.getByRole('button',{name:label,exact:typeof label==='string'});
     await p.goto(url);await button(p,/BOOT SLOP OS/).click();
     await button(p,'FEED').click();assert.equal(await p.locator('.rival-wire').count(),0);
     await button(p,'POST').click();
     for(let i=0;i<4;i++)await button(p,/GENERATE SLOP|FEVER SLOP/).first().click();
     await button(p,'FEED').click();
     const wire=p.locator('details[aria-label="Rival wire"]');
     await wire.locator('summary').click();
     const action=button(wire,new RegExp('^'+name));await action.scrollIntoViewIfNeeded();
     const box=await action.boundingBox();assert(box&&box.x>=0&&box.x+box.width<=width+1);
     if(mobile)await action.tap();else await action.click();
     await p.waitForFunction(()=>document.activeElement?.dataset.feedPost==='scoop_printer');
     const receipt=p.locator('[data-feed-post="scoop_printer"]');await receipt.getByText(tag,{exact:true}).waitFor();
     assert.deepEqual((await saved(p)).postPlay.scoops.choices,[choice]);
     assert.equal(await action.count(),0);
     await p.reload();
     await button(p,'FEED').click();await wire.locator('summary').click();
     await wire.getByText(/Next tip after/).waitFor();
     assert.deepEqual((await saved(p)).postPlay.scoops.choices,[choice]);
     assert.equal(await p.locator('[data-feed-post^="scoop_printer"]').count(),1);
     assert.equal(await action.count(),0);assert.deepEqual(errors,[]);
     console.log(engine.name(),width+'×'+height,choice,'from fresh run: actual input, focused story result, saved once after reload');
    } finally {await ctx.close()}
   }
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
