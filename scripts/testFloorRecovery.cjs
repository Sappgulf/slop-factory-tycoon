const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const slot = 'slop_factory_livefloor_v1';
const origin = (process.env.SLOP_URL || 'http://127.0.0.1:9134').split('#')[0];
const link = origin + '#factory-shift';
const b = (p, name) => p.getByRole('button', {name,exact:true});
const current = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)),slot);
(async()=>{
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({viewport:{width:450,height:760}});
    const p = await context.newPage();
    await p.clock.install();
    await p.goto(link);
    await b(p,'Read comic').click();
    await p.getByRole('dialog',{name:'Press proof'}).waitFor();
    const frozen = await current(p);
    await p.clock.runFor(8000);
    assert.deepEqual(await current(p),frozen,'Reading must pause batches, opponent and clock.');
    await b(p,'Back to the floor').click();
    await p.clock.runFor(6200);
    assert((await current(p)).elapsedSeconds>frozen.elapsedSeconds);
    await p.getByRole('button',{name:'Take a break and pause the shift'}).click();
    const pause = await current(p);
    await p.clock.runFor(9000);
    assert.deepEqual(await current(p),pause);
    await p.keyboard.press('Escape');
    await p.getByRole('dialog').waitFor({state:'hidden'});

    // Another real tab working the same ticket must take over rather than race on unload.
    const q = await context.newPage();
    await q.goto(link);
    await q.getByRole('button',{name:/^Press batch:/}).first().click();
    await p.getByRole('dialog',{name:'Another tab changed this ticket.'}).waitFor();
    const latest = await current(q);
    await b(p,'Load current ticket').click();
    assert.equal((await current(p)).operationsCount,latest.operationsCount);
    await context.close();

    // Intentional malformed test fixture, in a separate browser context, never a real save.
    const c = await browser.newContext();const r = await c.newPage();
    await r.goto(origin);
    await r.evaluate(k=>localStorage.setItem(k,'{incomplete-json'),slot);
    await r.goto(link);
    await r.getByRole('dialog',{name:'This floor ticket didn’t scan.'}).waitFor();
    assert.equal(await r.evaluate(k=>localStorage.getItem(k),slot),'{incomplete-json');
    await b(r,'Leave it and exit').click();
    assert.equal(await r.evaluate(k=>localStorage.getItem(k),slot),'{incomplete-json');
    await r.goto(link);
    await b(r,'Replace floor ticket').click();
    assert.equal((await current(r)).status,'running');
    await c.close();
    console.log('Chromium: readable proof and break pause actual sim, concurrent tabs protected, damaged save preserved until explicit replacement.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
