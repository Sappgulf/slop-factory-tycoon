const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const key='slop_factory_tycoon_v1';
const url=process.env.SLOP_URL||'http://127.0.0.1:9152';
const btn=(p,n)=>p.getByRole('button',{name:n,exact:typeof n==='string'});
const settings=p=>p.evaluate(k=>{dispatchEvent(new Event('beforeunload'));const {ingest,outlet,mix,amps}=JSON.parse(localStorage.getItem(k));return {ingest,outlet,mix,amps};},key);
(async()=>{
 for(const [engine,width,height] of [[chromium,1280,800],[webkit,320,568],[webkit,844,390]]){
  const b=await engine.launch();
  try{
   const mobile=engine===webkit;
   const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6500);
   await p.addInitScript(k=>{
    if(sessionStorage.getItem('pipe_fixture'))return;
    sessionStorage.setItem('pipe_fixture','1');
    localStorage.setItem(k,JSON.stringify({version:1,needsClassPick:false,seed:'PIPE-BENCH-BROWSER',era:2,maxEraReached:2,dir:15,eventCooldown:300,lastSavedAt:Date.now(),generators:{wrapper:7}}));
   },key);
   await p.goto(url);
   const open=async()=>{
    await btn(p,'SLOP').click();
    await btn(p.getByRole('navigation',{name:'Slop OS Start'}),/PIPELINE_AMP.DLL/).click();
   };
   await open();
   const before=await settings(p);
   await btn(p,'Bench test').click();
   const bench=p.getByRole('region',{name:'Pipeline bench test'});
   await btn(bench,'Machine Loop').click();
   await bench.getByText('Human freight reader credit',{exact:true}).waitFor();
   await bench.getByText('100% → 30%',{exact:true}).waitFor();
   assert.deepEqual(await settings(p),before,'selecting a preset does not retune the live floor');
   await btn(bench,'Discard tuning').click();
   assert.deepEqual(await settings(p),before);
   await btn(p,'Bench test').click();
   await btn(bench,'Machine Loop').click();
   const humans=btn(p,/^Real Humans/);
   if(mobile){assert((await humans.boundingBox()).height>=44);await humans.tap();}else await humans.click();
   assert.equal(await humans.getAttribute('aria-pressed'),'true');
   assert.deepEqual(await settings(p),before);
   await btn(p,/^Bot Loop/).click();
   await btn(p,/^Em-Dash/).click();
   assert.deepEqual(await settings(p),before);
   await btn(bench,'Apply tuning').click();
   // Verify the explicit apply wrote to storage before reload or autosave.
   const saved=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   assert.deepEqual([saved.ingest,saved.outlet,saved.amps.emDash],['bot_loop','sell_data',true]);
   await p.reload();
   await open();
   assert.equal(await btn(p,/^Bot Loop/).getAttribute('aria-pressed'),'true');
   assert.equal(await btn(p,/^Sell to Labs/).getAttribute('aria-pressed'),'true');
   assert.deepEqual(errors,[]);
   console.log(engine.name(),width+'x'+height,'presets, local edits, cancel, on-demand rates, apply and reload passed');
  }finally{await b.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
