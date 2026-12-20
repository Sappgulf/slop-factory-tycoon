const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const key='slop_factory_tycoon_v1';
const url=process.env.SLOP_URL||'http://127.0.0.1:9152';
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'});
const read=p=>p.evaluate(k=>{dispatchEvent(new Event('beforeunload'));return JSON.parse(localStorage.getItem(k));},key);
(async()=>{
 for(const [engine,width,height] of [[chromium,1280,800],[webkit,320,568],[webkit,844,390]]){
  const b=await engine.launch();
  try{
   for(const choice of ['frontpage','counter']){
    const mobile=engine===webkit;
    const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
    try{
     p.setDefaultTimeout(7000);
     const errors=[];p.on('pageerror',e=>errors.push(e.message));
     await p.clock.install();
     // Existing career save before the featured-slot field existed.
     await p.addInitScript(({key,choice})=>{
      if(sessionStorage.getItem('feature_case'))return;
      sessionStorage.setItem('feature_case','1');
      const fixture={version:1,needsClassPick:false,seed:'FEATURED-WIRE',clicks:4,mrr:100,lastSavedAt:Date.now()};
      if(choice==='counter')fixture.feed=[
       {id:'egg_tape_0',handle:'@egg',avatar:'🥚',text:'An unresolved Egg Tape chapter',tag:'EGG',likes:2,replies:[],tone:'brainrot'},
       {id:'regular_source',handle:'@desktop',avatar:'🖨',text:'The keyboard has been listed for parts.',tag:'FEED',likes:2,replies:[],tone:'brainrot'},
      ];
      localStorage.setItem(key,JSON.stringify(fixture));
     },{key,choice});
     await p.goto(url);
     await button(p,'FEED').click();
     const wire=p.getByLabel('Cursed wire');
     const hot=(await wire.innerText()).match(/(LISTING|CLAPBACK|APOLOGY) HOT/)[1];
     await button(wire,'Try featured print').click();
     const press=p.getByLabel('Meme press',{exact:true});
     assert.equal(await button(press,hot).getAttribute('aria-pressed'),'true');
     if(choice==='counter'){
      assert.match(await press.getByLabel('Source post').inputValue(),/^regular_source/,'wire skips an active Egg Tape chapter');
      await button(press,hot==='LISTING'?'APOLOGY':'LISTING').click();
     }
     const action=button(press,choice==='counter'?/^Counterprint/:/^Print front page/);
     await action.scrollIntoViewIfNeeded();
     if(mobile)await action.tap();else await action.click();
     const story=p.locator('[data-feed-post^="meme_1_"]');
     await story.getByText(choice==='counter'?'COUNTERPRINT':'FRONT PAGE',{exact:true}).waitFor();
     assert.equal((await read(p)).memeDesk.archive[0].edition,choice);
     await p.reload();
     await button(p,'FEED').click();
     const nav=p.getByRole('navigation',{name:'Forums sections'});
     await button(nav,'Folder (1)').click();
     await p.getByText(choice==='counter'?'Counterprint':'Front page',{exact:true}).waitFor();
     await p.clock.runFor(7500);
     await button(nav,'Feed').click();
     assert.equal(await button(wire,'Try featured print').count(),0);
     await button(nav,'Meme press').click();
     await press.getByText(/Already featured this cycle/).waitFor();
     assert(await button(press,'PRINT MEME').isEnabled(), 'ordinary print is still available');
     assert.equal((await read(p)).memeDesk.published,1);
     assert.deepEqual(errors,[]);
     console.log(engine.name(),width+'x'+height,choice,'old save migrated, real print, label and single-slot lock persisted; normal press intact');
    }finally{await p.close()}
   }
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
