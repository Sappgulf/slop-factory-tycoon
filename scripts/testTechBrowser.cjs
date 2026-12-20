const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.SLOP_URL||'http://127.0.0.1:9152';
const key='slop_factory_tycoon_v1';
const btn=(p,n)=>p.getByRole('button',{name:n,exact:typeof n==='string'});
const read=p=>p.evaluate(k=>{dispatchEvent(new Event('beforeunload'));return JSON.parse(localStorage.getItem(k));},key);
(async()=>{
 for(const [engine,width,height] of [[chromium,1280,800],[webkit,320,568],[webkit,844,390]]){
  const b=await engine.launch();
  try{
   const mobile=engine===webkit,p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6500);
   await p.clock.install();
   await p.addInitScript(key=>{
    if(sessionStorage.getItem('tech_fixture'))return;
    sessionStorage.setItem('tech_fixture','1');
    localStorage.setItem(key,JSON.stringify({version:1,needsClassPick:false,seed:'UPGRADE-PREVIEW',era:2,maxEraReached:2,dir:15,eventCooldown:1000,
      lastSavedAt:Date.now(),slop:31,mrr:500,generators:{intern:0,wrapper:20}}));
   },key);
   await p.goto(url);
   const open=async()=>{
    await btn(p,'SLOP').click();
    await btn(p.getByRole('navigation',{name:'Slop OS Start'}),/ADD_REMOVE_SLOP.CPL/).click();
   };
   await open();
   const thermal=btn(p,'Compare Dollar-Store Thermal Paste');
   if(mobile)await thermal.tap();else await thermal.click();
   const preview=p.getByRole('region',{name:'Preview: Dollar-Store Thermal Paste'});
   await preview.getByText(/Compute capacity/).waitFor();
   await preview.getByText(/Throttling cleared/).waitFor();
   assert(!(await read(p)).upgrades.cool_paste);
   await btn(p,'Compare Warm Energy Drink').click();
   await p.getByText('Hire Unpaid Intern first.',{exact:true}).first().waitFor();
   assert(await btn(p,'Install Warm Energy Drink').isDisabled());
   await p.getByRole('checkbox',{name:'Ready to install only'}).check();
   assert.equal(await btn(p,'Install Warm Energy Drink').count(),0);
   await btn(p,'Install Loud Blue Switches').click();
   const bought=await read(p);
   assert.equal(bought.upgrades.mech_keyboard,true);
   assert(!bought.upgrades.cool_paste);
   const toast=p.getByRole('status',{name:'Game notification'}).filter({hasText:'INSTALLED'});
   await toast.waitFor();
   assert.equal(await toast.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
   await btn(p,'SLOP').click();
   assert.equal(await toast.count(),0,'temporarily hide toasts while the Start menu is open');
   await btn(p.getByRole('navigation',{name:'Slop OS Start'}),/NOTEPAD_POST.TXT/).click();
   await p.reload();
   await open();
   await p.getByText('✓ Loud Blue Switches',{exact:true}).waitFor();
   assert.deepEqual(errors,[]);
   console.log(engine.name(),width+'x'+height,'read-only projections, real prerequisite, filter, install and reload OK');
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
