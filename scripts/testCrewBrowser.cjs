const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const url=process.env.SLOP_URL||'http://127.0.0.1:9152';
const key='slop_factory_tycoon_v1';
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'});
const read=p=>p.evaluate(k=>{dispatchEvent(new Event('beforeunload'));return JSON.parse(localStorage.getItem(k));},key);
(async()=>{
 for(const [engine,width,height] of [[chromium,1280,800],[webkit,320,568],[webkit,844,390]]){
  const b=await engine.launch();
  try{
   const mobile=engine===webkit,p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
   p.setDefaultTimeout(6500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.clock.install();
   await p.addInitScript(({key,now})=>{
    if(sessionStorage.getItem('crew_fixture'))return;
    sessionStorage.setItem('crew_fixture','1');
    localStorage.setItem(key,JSON.stringify({version:1,needsClassPick:false,seed:'CREW-BROWSER',era:1,maxEraReached:1,
      dir:5,eventCooldown:200,lastSavedAt:now,generators:{intern:2},strategy:{queue:[10,10,7,0]},mobileTab:'factory_cam'}));
   },{key,now:Date.now()});
   await p.goto(url);
   async function openCam(){
    if(await p.locator('.shift-desk:visible').count() && mobile)return;
    if(!mobile){await button(p,'CAM').click();return;}
    await button(p,'SLOP').click();
    await button(p.getByRole('navigation',{name:'Slop OS Start'}),/FACTORY_CAM.EXE/).click();
   }
   const desk=p.locator('.shift-desk:visible');
   const card=desk.getByRole('region',{name:'Crew jobs'});
   await openCam();
   await button(desk,'Crew jobs').click();
   await card.getByText(/Double-Booked Forklift/).first().waitFor();
   await button(card,'Take job').click();
   await card.getByText('Run 3 lots through Generate',{exact:true}).waitFor();
   await p.clock.runFor(700);
   assert.equal((await read(p)).strategy.crewJobs.active.lots,0);
   await button(card,'Assign crew to Generate').click();
   await p.clock.runFor(2500);
   await card.getByText('Ship 4 reviewed lots',{exact:true}).waitFor();
   await button(desk,'Ops').click();
   await button(p,'POST').click();
   const resume=button(p,/^Resume crew job/);
   await resume.getByText('Ship 4 reviewed lots',{exact:true}).waitFor();
   const parked=await read(p);
   await resume.click();
   await card.getByText('Ship 4 reviewed lots',{exact:true}).waitFor();
   assert.equal((await read(p)).strategy.focus,parked.strategy.focus,'opening a job does not reroute crew');
   await button(desk,'Crew jobs').click();
   assert.equal(await card.isVisible(),false);
   await button(p,'POST').click();
   await resume.click();
   await card.getByText('Ship 4 reviewed lots',{exact:true}).waitFor();
   await p.reload();
   await button(p,'POST').click();
   await resume.click();
   await card.getByText('Ship 4 reviewed lots',{exact:true}).waitFor();
   const before=await read(p);
   await button(card,'Assign crew to Ship').click();
   await p.clock.runFor(4500);
   await card.getByText(/Job complete/).waitFor();
   const finished=await read(p);
   assert.equal(finished.strategy.crewJobs.last.result,'complete');
   assert.equal(finished.strategy.crewJobs.active,null);
   const net=finished.cred-before.cred-before.credPerSec*(finished.playTimeSec-before.playTimeSec);
   assert(Math.abs(net-5)<.15,`expected 5 job Cred after passive income; got ${net}`);
   assert(finished.clicks===before.clicks,'the crew completed real production without post spam');
   await p.reload();
   assert.equal((await read(p)).strategy.crewJobs.sequence,1);
   const reloaded=await read(p);
   const reloadNet=reloaded.cred-finished.cred-finished.credPerSec*(reloaded.playTimeSec-finished.playTimeSec);
   assert(Math.abs(reloadNet)<.15,'reload does not award more job Cred');
   assert.deepEqual(errors,[]);
   console.log(engine.name(),width+'x'+height,'two real station handoffs completed after reload, no manual posting or double payment');
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
