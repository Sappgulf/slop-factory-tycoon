const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.SLOP_URL||'http://127.0.0.1:9152';
const key='slop_factory_tycoon_v1';
const btn=(p,n)=>p.getByRole('button',{name:n,exact:typeof n==='string'});
const read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
(async()=>{
 for(const [engine,width,height] of [[chromium,1280,800],[webkit,320,568],[webkit,844,390]]){
  const b=await engine.launch();
  try{
   const mobile=engine===webkit,p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
   p.setDefaultTimeout(6500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(k=>{
    if(sessionStorage.getItem('bot_quote'))return;
    sessionStorage.setItem('bot_quote','1');
    localStorage.setItem(k,JSON.stringify({version:1,needsClassPick:false,seed:'SHOP-BROWSER',slop:9000,
      era:3,maxEraReached:3,dir:25,eventCooldown:500,lastSavedAt:Date.now(),generators:{wrapper:7}}));
   },key);
   await p.goto(url);
   await btn(p,'BOTS').click();
   await btn(p,'10x').click();
   const row=p.getByRole('group',{name:'GPT Wrapper SaaS'});
   await row.getByText('Would throttle · 34/20 FLOPs',{exact:true}).waitFor();
   const exactBuy=btn(row,/BUY 10x/);
   assert(await exactBuy.isEnabled(),'an intentional overload is still possible');
   await btn(row,'Compare GPT Wrapper SaaS').click();
   await row.getByLabel('Purchase preview for GPT Wrapper SaaS').getByText(/Nothing bought/).waitFor();
   assert.equal((await read(p)).generators.wrapper,7);
   const fit=btn(row,/Buy 3 that fit/);
   if(mobile){assert((await fit.boundingBox()).height>=44);await fit.tap();}else await fit.click();
   const bought=await read(p);
   assert.deepEqual([bought.generators.wrapper,bought.computeUsed,bought.computeCap,bought.throttled,bought.buyMode],[10,20,20,false,10]);
   await row.getByText('Add compute before hiring more without throttling.',{exact:true}).waitFor();
   await p.reload();
   await btn(p,'BOTS').click();
   assert.equal(await btn(p,'10x').getAttribute('aria-pressed'),'true');
   assert.deepEqual([(await read(p)).generators.wrapper,(await read(p)).throttled],[10,false]);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),width+'x'+height,'overload warning, read-only comparison, fit purchase and immediate save passed');
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
