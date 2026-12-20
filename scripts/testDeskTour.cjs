const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync,mkdirSync}=require('node:fs');
const url=process.env.SLOP_URL||'http://127.0.0.1:9152';
const out=process.env.SLOP_SCREENSHOTS;
if(out)mkdirSync(out,{recursive:true});
const key='slop_factory_tycoon_v1';
const btn=(p,n)=>p.getByRole('button',{name:n,exact:typeof n==='string'});
const encode=o=>Buffer.from(JSON.stringify(o),'utf8').toString('base64');
const state=p=>p.evaluate(key=>{dispatchEvent(new Event('beforeunload'));return JSON.parse(localStorage.getItem(key));},key);
const menu=p=>p.getByRole('navigation',{name:'Slop OS Start'});
async function app(p,label){await btn(p,'SLOP').click();await btn(menu(p),label).click();}
const settings=p=>app(p,/Settings & Save/);
(async()=>{
 for(const [engine,width,height] of [[chromium,1280,800],[webkit,320,568],[webkit,844,390]]){
  const b=await engine.launch(),ctx=await b.newContext({viewport:{width,height},isMobile:engine===webkit,hasTouch:engine===webkit,acceptDownloads:true});
  try{
   const p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7000);
   await p.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('Denied'))}});
   });
   await p.clock.install();
   await p.goto(url);
   await btn(p,/BOOT SLOP OS/).click();
   await btn(p,/GENERATE SLOP/).first().click();
   const fresh=await state(p);
   await app(p,/STATS_WRAPPED.EXE/);
   await btn(p,'COPY SHAREABLE WRAPPED').click();
   await p.getByText('Clipboard unavailable. Select and copy the receipt below.').waitFor();
   assert.equal(await btn(p,'✓ COPIED TO CLIPBOARD!').count(),0);
   await settings(p);
   await p.getByRole('checkbox',{name:/Reduced Motion/}).check();
   await p.getByRole('checkbox',{name:/Audio Effects/}).uncheck();
   const field=p.getByRole('textbox',{name:'Save string'});
   const fileWaiting=p.waitForEvent('download');
   await btn(p,'Download backup').click();
   const file=await fileWaiting;
   assert.match(file.suggestedFilename(),/^slop-career.*\.txt$/);
   const backup=JSON.parse(Buffer.from(readFileSync(await file.path(),'utf8').trim(),'base64').toString('utf8'));
   assert.equal(backup.seed,fresh.seed);
   assert.equal(backup.clicks,fresh.clicks);
   assert(backup.meta.reducedMotion&&backup.meta.muted);
   await field.fill(encode({version:1,seed:'BAD',needsClassPick:false,feed:[{}]}));
   await btn(p,'Review import').click();
   await p.getByText('Invalid save string. Your current run was not changed.').waitFor();
   assert.equal((await state(p)).seed,fresh.seed);
   assert.equal(await btn(p,'Replace career save').count(),0);

   // A later-era fixture lets the tour exercise every desktop app without skipping their UI.
   const late={...backup,seed:'DESK-TOUR',era:5,maxEraReached:5,dir:82,slop:5000,totalSlop:10000,mrr:4000,
    cred:25,meta:{...backup.meta,unlockedPerks:['house_rig']},eventCooldown:200,vcBingoPending:false,mutinyResolved:true,relicDraftQueue:[],
    wiki:[{id:'fish',title:'The Fish That Invented Broadband',year:'1998',summary:'Later acquitted.',citation:'The Other Fish (1999)',canonized:false}]};
   await field.fill(encode(late));
   await btn(p,'Review import').click();
   await p.getByText(/DESK-TOUR.*Era 5/).waitFor();
   assert.equal((await state(p)).seed,fresh.seed);
   await btn(p,'Cancel import').click();
   assert.equal((await state(p)).seed,fresh.seed);
   await btn(p,'Review import').click();
   await btn(p,'Replace career save').click();
   assert.equal((await state(p)).seed,'DESK-TOUR');
   assert.deepEqual(errors,[]);
   const titles=[
    [/NOTEPAD_POST.TXT/,/GENERATE SLOP|FEVER SLOP/],
    [/SLOP_FORUMS.EXE/,/SLOP FORUMS v/],
    [/DOWNLOAD_BOTS.EXE/,/BUY \+1/],
    [/ADD_REMOVE_SLOP.CPL/,/SlopFactory Pro|INSTALLED|NO UPGRADES/],
    [/MRR_PAINT.BMP/,/MRR/],
    [/AIM_SLOP.EXE/,/BUDDY INBOX/],
    [/PIPELINE_AMP.DLL/,/INGEST SOURCE/],
    [/TASK_MGR.EXE/,/BOT FACTION PROCESSES/],
    [/NOTHING.EXE/,/PREDICTION MARKET/],
    [/NETSCAPE_GRAVEYARD.HTML/,/NETSCAPE GRAVEYARD DIRECTORY/],
    [/ENCARTA_SLOP.CHM/,/The Fish That Invented Broadband/],
    [/FACTORY_CAM.EXE/,/CAM 01/],
    [/STATS_WRAPPED.EXE/,/LIVE SLOP WRAPPED PREVIEW/],
    [/CAP_TABLE.XLS/,/EXIT EQUITY/],
   ];
   for(const [name,body] of titles){
    await app(p,name);
    const desktopWindow=p.locator('main section').filter({has:p.locator('.win-titlebar span').filter({hasText:name})});
    if(await desktopWindow.count()){
     if(String(body).includes('BUY')||String(body).includes('GENERATE'))await btn(desktopWindow,body).first().waitFor();
     else await desktopWindow.getByText(body).first().waitFor();
    }else await p.getByText(body).first().waitFor();
   }
   await app(p,/PIPELINE_AMP.DLL/);
   await btn(p,/^Bot Loop/).click();
   await btn(p,/^Affiliates/).click();
   assert.equal((await state(p)).ingest,'bot_loop');
   assert.equal((await state(p)).outlet,'affiliate');
   await app(p,/NETSCAPE_GRAVEYARD.HTML/);
   await btn(p,/^ENSHITTIFY/).first().click();
   assert.equal(Object.values((await state(p)).platforms)[0],'enshittified');
   await app(p,/NOTHING.EXE/);
   assert(await btn(p,/^.*MANUFACTURE FAKE PANIC.*35 Cred/).isDisabled(),'unaffordable panic action stays disabled');
   await p.getByText('100x (2% odds)',{exact:true}).waitFor();
   await btn(p,/^BET NOTHING/).click();
   await p.getByText(/ACTIVE BET/).waitFor();
   await p.clock.runFor(6800);
   const market=p.getByRole('region',{name:'Last market result'});
   await market.getByText(/Staked .* Returned .* net/).waitFor();
   const result=(await state(p)).nothingReceipt;
   assert.equal(result.side,'nothing');
   assert.equal(result.payout>0,result.actual==='nothing');
   await p.reload();
   await app(p,/NOTHING.EXE/);
   await market.getByText(/Staked .* Returned .* net/).waitFor();
   assert.deepEqual((await state(p)).nothingReceipt,result);
   await app(p,/Subway Focus/);
   const subway=p.getByRole('region',{name:'Subway Focus'});
   const right=btn(subway,'Right lane'),left=btn(subway,'Left lane');
   if(engine===webkit){
    assert((await right.boundingBox()).height>=44);
    await right.tap();
   }else await right.click();
   await subway.getByLabel('Runner in right lane').waitFor();
   if(engine===webkit)await left.tap();else await p.keyboard.press('ArrowLeft');
   await subway.getByLabel(engine===webkit?'Runner in left lane':'Runner in center lane').waitFor();
   await p.clock.runFor(10500);
   const preClaim=await state(p);
   await btn(subway,/^CLAIM/).click();
   assert.equal(await subway.count(),0);
   const postClaim=await state(p);
   assert(postClaim.retentionBuffTimer>29);
   assert(postClaim.meta.lifetimeSlop>=preClaim.meta.lifetimeSlop+99);
   await app(p,/Achievements/);
   await p.getByText(/ACHIEVEMENTS.HLP/).waitFor();
   await btn(p,/Close achievements|^×$/).last().click();
   if(out)await p.screenshot({path:`${out}/desk-tour-${engine.name()}-${width}.png`});
   assert.deepEqual(errors,[]);
   console.log(engine.name(),width+'x'+height,'fresh boot, 14 desktop programs, clipboard fallback, preferences, file backup, rejected malformed save, reversible preview, successful import, pipeline, acquisition, market settlement and Subway Runner');
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
