const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const root=process.env.SLOP_URL||'http://127.0.0.1:9121';
const key='slop_factory_tycoon_v1';
const overlay=()=>/^(?:Save & exit|Close shift)$|(?:back|return).*(?:desktop|career|slop)|exit.*shift/i;
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'});
const save=(p)=>p.evaluate(k=>{dispatchEvent(new Event('beforeunload'));return JSON.parse(localStorage.getItem(k))},key);
const slots=(p)=>p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));return [s.needsClassPick,s.clicks,s.playTimeSec,s.seed,s.ending]},key);
(async()=>{
 for(const [engine,width,height] of [[chromium,1280,800],[webkit,320,568],[webkit,844,390]]){
  const b=await engine.launch();
  try{
   const mobile=engine===webkit;
   const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
   p.setDefaultTimeout(6000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(root);
   await button(p,/^Play Factory Shift/).click();
   await p.getByTestId('floor-run').waitFor();
   await button(p.getByTestId('floor-run'),overlay()).first().waitFor();
   assert((await save(p)).needsClassPick);
   await p.reload();
   await p.getByTestId('floor-run').waitFor();
   await button(p.getByTestId('floor-run'),overlay()).first().waitFor();
   await button(p.getByTestId('floor-run'),overlay()).first().click();
   await button(p,/BOOT SLOP OS/).click();
   await button(p,/GENERATE SLOP/).first().click();
   await button(p,'SLOP').click();
   await p.getByRole('navigation',{name:'Slop OS Start'}).getByRole('button',{name:'Play Factory Shift'}).click();
   await p.getByTestId('floor-run').waitFor();
   const saved=await slots(p);
   await p.keyboard.press('Space');
   await p.keyboard.press('o');
   await p.waitForTimeout(450);
   await save(p);
   assert.deepEqual(await slots(p),saved,'shift keys and elapsed time must not change the career snapshot');
   await button(p.getByTestId('floor-run'),overlay()).first().click();
   assert.equal((await save(p)).clicks,1);
   await p.goto(root+'#factory-shift');
   await p.getByTestId('floor-run').waitFor();
   await button(p.getByTestId('floor-run'),overlay()).first().waitFor();
   await button(p.getByTestId('floor-run'),overlay()).first().click();
   assert.equal(new URL(p.url()).hash,'');
   assert.equal((await save(p)).clicks,1);
   if(!mobile&&process.env.SLOP_OFFLINE_FILE){
    const offline=await b.newPage({offline:true,viewport:{width,height}});
    await offline.goto(require('node:url').pathToFileURL(process.env.SLOP_OFFLINE_FILE).href+'#factory-shift');
    await offline.getByTestId('floor-run').waitFor();
    assert(await offline.locator('.shift-zine__art svg').count()>0,'comic loads without external network');
    await offline.close();
    console.log(engine.name(),'single-file factory loads and renders original comic offline');
   }
   assert.deepEqual(errors,[]);
   console.log(engine.name(),width+'x'+height,'boot entry, tab reload, isolated career, deep link and return work');
  }finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
