const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const origin=process.env.SLOP_URL||'http://127.0.0.1:9141';
const key='slop_factory_tycoon_v1';
const btn=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'});
const read=p=>p.evaluate(k=>{dispatchEvent(new Event('beforeunload'));return JSON.parse(localStorage.getItem(k))},key);
(async()=>{
 for(const engine of [chromium,webkit]){
  const b=await engine.launch();
  try{
   const mobile=engine===webkit,p=await b.newPage({viewport:mobile?{width:320,height:568}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile});
   p.setDefaultTimeout(6500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(origin);
   await btn(p,/BOOT SLOP OS/).click();
   await btn(p,/^BREAKING/).click();
   await p.getByText(/Live headline: 3× cash now/).waitFor();
   await btn(p,/GENERATE SLOP/).first().click();
   await p.getByText(/Next headline in/).waitFor();
   const printed=await read(p);
   assert(printed.postPlay.nextHeadlineAt>printed.playTimeSec);
   await p.reload();
   assert((await read(p)).postPlay.nextHeadlineAt>printed.playTimeSec);
   await p.addInitScript(({key,base})=>{
    if(!sessionStorage.getItem('existing_loop_loaded')){
      const queue=[12,12,12,12];
      localStorage.setItem(key,JSON.stringify({...base,slop:1000,heat:70,contentMode:'linkedin',
        strategy:{...base.strategy,queue},mobileTab:'notepad'}));
      sessionStorage.setItem('existing_loop_loaded','1');
    }
   },{key,base:printed});
   await p.reload();
   await btn(p,/^Send crew:/).click();
   assert.notEqual((await read(p)).strategy.focus,null);
   await btn(p,'BOTS').click();
   const before=await read(p);
   await btn(p,'Compare GPT Wrapper SaaS').click();
   await p.getByLabel('Purchase preview for GPT Wrapper SaaS').getByText(/Nothing bought/).waitFor();
   assert.deepEqual((await read(p)).generators,before.generators);
   await p.locator('main section').filter({hasText:'DOWNLOAD_BOTS.EXE'}).getByRole('button',{name:/BUY \+1/}).first().click();
   const hired=await read(p);
   assert(hired.generators.intern>before.generators.intern);
   assert(hired.feed.some(x=>x.tag==='FIRST HIRE'));
   await btn(p,'FEED').click();
   await p.getByText('FIRST HIRE',{exact:true}).waitFor();
   await btn(p,'POST').click();
   for(let i=0;i<4;i++)await btn(p,/GENERATE SLOP|FEVER SLOP/).first().click();
   await btn(p,'FEED').click();
   const egg=(n)=>p.locator('[data-feed-post^="egg_tape_'+n+'"]');
   await egg(0).getByRole('button',{name:/Fact-check/}).click();
   await egg(1).getByText(/full week of stealth/).waitFor();
   assert.deepEqual((await read(p)).memeDesk.eggTape,['fact']);
   await p.reload();
   await btn(p,'FEED').click();
   await egg(1).getByRole('button',{name:/^Boost/}).click();
   await egg(2).getByText(/brightness slider/).waitFor();
   const result=await read(p);
   assert.deepEqual(result.memeDesk.eggTape,['fact','amplify']);
   assert.equal(await egg(0).getByRole('button',{name:/Fact-check/}).count(),0);
   await p.addInitScript(({key,base})=>{
    if(sessionStorage.getItem('egg_remix_loaded'))return;
    localStorage.setItem(key,JSON.stringify({...base,strategy:{...base.strategy,queue:[0,0,0,0]}}));
    sessionStorage.setItem('egg_remix_loaded','1');
   },{key,base:result});
   await p.reload();
   await btn(p,'FEED').click();
   await egg(2).getByRole('button',{name:/^Remix/}).click();
   await btn(p,'PRINT MEME').click();
   await egg(3).waitFor();
   assert.deepEqual((await read(p)).memeDesk.eggTape,['fact','amplify','remix']);
   await p.waitForFunction(()=>document.activeElement?.dataset.feedPost?.startsWith('egg_tape_3'),null,{timeout:2500});
   await egg(3).getByRole('button',{name:/Fact-check/}).click();
   await p.waitForFunction(()=>document.activeElement?.dataset.feedPost?.startsWith('egg_tape_4'));
   assert.deepEqual((await read(p)).memeDesk.eggTape,['fact','amplify','remix','fact']);


   assert.deepEqual(errors,[]);
   console.log(engine.name(),'real headline cooldown, reload, one-tap crew, purchase preview, first hire and persistent branching story in original desktop OK');
  }finally{await b.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
