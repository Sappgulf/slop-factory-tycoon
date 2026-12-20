const { chromium, webkit } = require('playwright');
const { strict: assert } = require('node:assert');
const { mkdirSync } = require('node:fs');
const out = process.env.SLOP_SCREENSHOTS;
if (out) mkdirSync(out, { recursive: true });
const url = process.env.SLOP_URL || 'http://127.0.0.1:9084/';
const careerKey = 'slop_factory_tycoon_v1';
const dailyKey = careerKey + '_daily';
const button = (page,name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const flush = (page,key) => page.evaluate((k) => {
  dispatchEvent(new Event('beforeunload'));
  return JSON.parse(localStorage.getItem(k));
}, key);

async function suite(engine,mobile) {
  const b=await engine.launch();
  const context=await b.newContext({ viewport: mobile ? {width:320,height:568} : {width:1280,height:800}, isMobile:mobile, hasTouch:mobile });
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',m=>errors.push(m.message));
  try {
    await page.goto(url);
    await page.evaluate(() => Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.lastCopied=text}}}));
    // First launch can open a daily without consuming the saved career boot.
    await button(page,/Cursed Shift of the Day/).click();
    const code = page.getByLabel('UTC replay code');
    await code.fill('CURSE-2026-12-19');
    await button(page,'Start cursed shift').click();
    await page.getByLabel('Cursed shift progress').waitFor();
    await button(page,/GENERATE SLOP/).first().click();
    assert.equal((await flush(page,dailyKey)).clicks,1);
    let regular = await flush(page,careerKey);
    assert.equal(regular.needsClassPick,true);
    assert.equal(regular.clicks,0);
    await page.reload();
    await page.getByLabel('Cursed shift progress').waitFor();
    assert.equal((await flush(page,dailyKey)).clicks,1);
    await button(page,'Save & return to career').click();
    await button(page,/BOOT SLOP OS 98/).click();
    await button(page,/GENERATE SLOP/).first().click();
    regular = await flush(page,careerKey);
    assert.equal(regular.clicks,1);
    assert.equal(regular.daily,null);
    await button(page,'SLOP').click();
    await button(page,/New Run \/ Class/).click();
    await button(page,/Cursed Shift of the Day/).click();
    await button(page,'Open saved CURSE-2026-12-19').click();
    await page.getByLabel('Cursed shift progress').waitFor();
    assert.equal((await flush(page,dailyKey)).clicks,1);
    // Seed just before the deadline; the sim, not the fixture, must calculate and lock the result.
    await context.addInitScript(({key})=>{
      if(sessionStorage.getItem('did-seed-daily'))return;
      const d=JSON.parse(localStorage.getItem(key));
      if(!d)return;
      localStorage.setItem(key,JSON.stringify({...d,playTimeSec:179.95,strategy:{...d.strategy,readers:160}}));
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.lastCopied=text}}});
      sessionStorage.setItem('did-seed-daily','yes');
    },{key:dailyKey});
    await page.reload();
    const receipt = page.getByRole('dialog',{name:'Cursed shift receipt'});
    await receipt.waitFor();
    const text=await receipt.getByRole('textbox',{name:'Replayable receipt'}).inputValue();
    assert.match(text,/CURSE-2026-12-19/);
    assert.match(text,/SHIFT CLEARED — 160\/150/);
    assert.match(text,/3:00/);
    await receipt.getByRole('button',{name:'Copy shift receipt'}).click();
    assert.equal(await page.evaluate(()=>window.lastCopied),text);
    if (out) await page.screenshot({path:out+'/'+engine.name()+'-daily-receipt.png'});
    await receipt.getByRole('button',{name:'Replay same code'}).click();
    await page.getByLabel('Cursed shift progress').waitFor();
    const replay = await flush(page,dailyKey);
    assert.equal(replay.daily.code,'CURSE-2026-12-19');
    assert.equal(replay.daily.result,null);
    assert.equal(replay.clicks,0);
    assert(replay.playTimeSec<5);
    await button(page,'Save & return to career').click();
    const resumed=await flush(page,careerKey);
    assert.equal(resumed.clicks,1);
    assert.equal(resumed.seed,regular.seed);
    assert.deepEqual(resumed.meta.endingsSeen,regular.meta.endingsSeen);
    assert.deepEqual(errors,[]);
    console.log(engine.name(), 'daily entry → real post → reload → resume → scored deadline/copy → career intact');
  } finally { await b.close(); }
}

(async()=>{ await suite(chromium,false); await suite(webkit,true); })().catch(e=>{console.error(e);process.exitCode=1;});
