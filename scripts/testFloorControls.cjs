const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const host=(process.env.SLOP_URL||'http://127.0.0.1:9121').replace(/\/$/,'');
const scope='slop_factory_livefloor_v1';
const out=process.env.SLOP_SCREENSHOTS;
if(out)mkdirSync(out,{recursive:true});
const state=async p=>JSON.parse(await p.evaluate(k=>localStorage.getItem(k),scope));
const btn=(p,x)=>p.getByRole('button',{name:x,exact:typeof x==='string'});
const commands={press:'Press batch',pack:'Pack batch',dispatch:'Ship batch'};
const pattern={press:/Meme press/i,pack:/Pack & quality/i,dispatch:/Dispatch dock/i};
const escaped=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
async function ensurePower(p,id){
 const s=await state(p);
 if(s.stations.find(x=>x.id===id).powered)return;
 const up=s.stations.find(x=>x.powered&&x.id!==id);
 if(s.power.allocated>=s.power.capacity)await btn(p,new RegExp('^(?:Power off|Turn off) '+escaped(up.label),'i')).click();
 await btn(p,new RegExp('^Power on '+pattern[id].source,'i')).click();
}
(async()=>{
 for(const [engine,w,h] of [[chromium,1280,800],[webkit,320,568]]){
  const b=await engine.launch();
  try{
   const p=await b.newPage({viewport:{width:w,height:h},isMobile:engine===webkit,hasTouch:engine===webkit});
   p.setDefaultTimeout(7000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.clock.install();
   await p.goto(host+'/#factory-shift');
   await p.getByTestId('floor-run').waitFor();
   await p.waitForFunction(k=>localStorage.getItem(k)!==null,scope);
   if(engine===webkit){
    for(const name of [/(?:Power off|Turn off) Meme press/i,/Power on Dispatch dock/i,/^Press batch:/]){
     const rect=await btn(p,name).boundingBox();
     assert(rect&&rect.y>=0&&rect.y+rect.height<=h+1&&rect.height>=44,'phone power and batch controls fit without scrolling: '+name+' '+JSON.stringify(rect));
    }
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(out)await p.screenshot({path:`${out}/floor-${engine.name()}-start.png`});
   // Pick the best provenance from the first six batches rather than winning by chance with the first three.
   const order=(await state(p)).lots.slice(0,6).sort((a,z)=>a.sourceRisk-z.sourceRisk||z.quality-a.quality)
     .slice(0,3).sort((a,z)=>a.arrivalAtSeconds-z.arrivalAtSeconds);
   for(const [i,{id,arrivalAtSeconds}] of order.entries()){
    const wait=Math.max(0,arrivalAtSeconds-(await state(p)).elapsedSeconds);
    if(wait>0)await p.clock.runFor(Math.ceil(wait+1)*1000);
    await p.getByLabel('Choose a batch from the queue').selectOption(id);
    for(const [idx,station] of ['press','pack','dispatch'].entries()){
     assert((await state(p)).status==='running','working a batch cannot close a shift');
     await ensurePower(p,station);
     await btn(p,new RegExp('^'+commands[station]+':')).click();
     const s=await state(p), lot=s.lots.find(x=>x.id===id);
     assert.equal(lot.stage,['pressed','packed','delivered'][idx]);
     assert.equal(lot.trace.length,idx+1);
     if(i===2&&idx===1){
      await p.reload();
      await p.getByTestId('floor-run').waitFor();
      await p.getByLabel('Choose a batch from the queue').selectOption(id);
      assert.equal((await state(p)).lots.find(x=>x.id===id).stage,'packed');
     }
    }
   }
   const running=await state(p);
   assert.equal(running.delivered,3);
   assert(running.cleanDelivered>=2,'the win needs at least two cleaned deliveries');
   await btn(p,/^Bank this shift as a win/i).click();
   const finish=await state(p);
   assert.equal(finish.result.kind,'win');
   assert.equal(finish.result.closeReason,'cashout');
   assert(finish.score>finish.rival.score&&finish.elapsedSeconds<300);
   if(out)await p.screenshot({path:`${out}/floor-${engine.name()}-win.png`});
   await btn(p,/Run another shift/).click();
   await btn(p,'Replay same shift').click();
   const replay=await state(p);
   assert.equal(replay.seed,finish.seed);
   assert.equal(replay.delivered,0);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),w+'x'+h,'three real deliveries, rerouting, mid-batch reload, banked win',finish.score+'–'+finish.rival.score,'and same-seed replay');
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
