const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { mkdirSync } = require('node:fs');

const url = process.env.SLOP_URL || 'http://127.0.0.1:9084';
const saveKey = 'slop_factory_tycoon_v1';
const out = process.env.SLOP_SCREENSHOTS;
if (out) mkdirSync(out, { recursive: true });
const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const boot = (p) => button(p, /BOOT SLOP OS/);
const readSave = (p) => p.evaluate((key) => {
  dispatchEvent(new Event('beforeunload'));
  return JSON.parse(localStorage.getItem(key));
}, saveKey);
const fixture = (p, extra) => p.addInitScript(({ key, data }) => {
  if (!sessionStorage.getItem('slop_test_fixture_loaded')) {
    localStorage.setItem(key, JSON.stringify(data));
    sessionStorage.setItem('slop_test_fixture_loaded', 'true');
  }
}, { key: saveKey, data: { version: 1, seed: 'BROWSER-REGRESSION', lastSavedAt: Date.now(), needsClassPick: false, ...extra } });
const screenshot = async (p, label) => { if (out) await p.screenshot({ path: out + '/' + label + '.png' }); };

async function eachPage(browser, options, test) {
  const context = await browser.newContext(options);
  const p = await context.newPage();
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.setDefaultTimeout(6500);
  try {
    await test(p);
    assert.deepEqual(errors, [], 'no uncaught runtime exceptions');
  } finally { await context.close(); }
}

(async () => {
  for (const engine of [chromium, webkit]) {
    const mobile = engine === webkit;
    const options = mobile ?
      { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } :
      { viewport: { width: 1280, height: 800 } };
    const b = await engine.launch();
    try {
      await eachPage(b, options, async (p) => {
        await p.goto(url);
        await boot(p).waitFor();
        const unbooted = await readSave(p);
        assert(unbooted.needsClassPick);
        await p.reload();
        await boot(p).waitFor();
        await p.keyboard.press('Space');
        assert.equal((await readSave(p)).clicks, 0);
        await boot(p).click();
        const oc = p.getByRole('button', { name: 'OC OFF' });
        await oc.focus();
        await p.keyboard.press('Space');
        assert.equal(await p.getByRole('button', { name: 'OC 1.5x' }).count(), 1);
        assert.equal((await readSave(p)).clicks, 0, 'Space toggles a focused native button instead of posting');
        await button(p, /GENERATE SLOP/).first().click();
        assert.equal((await readSave(p)).clicks, 1);
        await screenshot(p, engine.name() + '-fresh-run');
        console.log(engine.name(), 'unbooted reload, native Space and real posting OK');
      });
      await eachPage(b, mobile ? { ...options, viewport: { width: 320, height: 568 } } : options, async (p) => {
        await p.goto(url);
        await boot(p).click();
        const memo = p.locator('summary').filter({ hasText: 'Shift memo · 1 unsigned' });
        await memo.waitFor();
        const box = await memo.boundingBox();
        assert(box && box.y >= 0 && box.y + box.height < (mobile ? 568 : 800));
        await memo.click();
        await button(p, /Wire the belt/).first().click();
        if (mobile) {
          await button(p, 'SLOP').click();
          await p.getByRole('navigation', { name: 'Slop OS Start' }).getByRole('button', { name: /FACTORY_CAM.EXE/ }).click();
        } else await button(p, 'CAM').click();
        const desk = p.locator('.shift-desk:visible');
        await desk.getByRole('button', { name: /^Generate .*lot\/s/ }).click();
        for (let i = 0; i < 7; i++) await desk.getByRole('button', { name: 'Post + queue lot' }).click();
        await p.waitForFunction((key) => {
          dispatchEvent(new Event('beforeunload'));
          return JSON.parse(localStorage.getItem(key)).strategy.shipped > 0;
        }, saveKey, { polling: 250 });
        await screenshot(p, engine.name() + '-factory-floor');
        await desk.getByRole('button', { name: 'Exits', exact: true }).click();
        await desk.getByText('Become the algorithm', { exact: true }).waitFor();
        await p.reload();
        let s = await readSave(p);
        assert.equal(s.strategy.focus, 1);
        assert.equal(s.strategy.choices[0], 'belt');
        console.log(engine.name(), 'fresh start memo, actual dispatch, freight and reload OK');

        // Late-game fixture exercises the UI, not the economics needed to reach it.
        s = { ...s, era: 6, maxEraReached: 6, dir: 85, cred: 200, mutinyResolved: true,
          vcBingoPending: false, relicDraftQueue: [['em_dash','ghost_kitchen','prompt_martyr']],
          windows: { ...s.windows, factory_cam: { ...s.windows.factory_cam, z: 100 } },
          zCounter: 101, mobileTab: 'factory_cam',
          strategy: { ...s.strategy, receipts: 30000, readers: 110, machineLots: 110 },
        };
        await p.addInitScript(({ key, state }) => {
          if (!sessionStorage.getItem('slop_late_fixture_loaded')) {
            localStorage.setItem(key, JSON.stringify(state));
            sessionStorage.setItem('slop_late_fixture_loaded', 'true');
          }
        }, { key: saveKey, state: s });
        await p.reload();
        const draft = button(p, /Prompt Leak Martyr/);
        await draft.getByText('If installed now').waitFor();
        await draft.click();
        assert((await readSave(p)).relics.includes('prompt_martyr'));
        await desk.getByRole('button', { name: 'Market', exact: true }).click();
        await desk.getByRole('button', { name: /Sign Sponsors lease/ }).click();
        const leased = await readSave(p);
        assert(leased.strategy.sponsored && leased.strategy.deal.sector === 'Sponsors' && leased.cred < 200);
        await screenshot(p, engine.name() + '-market-with-lease');
        await desk.getByRole('button', { name: 'Exits', exact: true }).click();
        await desk.getByRole('button', { name: 'Finish: Sell the company' }).click();
        await desk.getByRole('button', { name: 'Confirm ending' }).click();
        await button(p, /START NEXT RUN/).waitFor();
        assert.equal((await readSave(p)).ending, 'vc_exit');
        console.log(engine.name(), 'relic forecast/install, paid sponsor lease, qualified confirmed exit OK');
      });
      await eachPage(b, options, async (p) => {
        await p.clock.install();
        const eraTwo = { era: 2, maxEraReached: 2, dir: 10, mrr: 400, cred: 50, eventCooldown: 150, mobileTab: 'factory_cam', generators: { intern: 2 } };
        await fixture(p, eraTwo);
        await p.goto(url);
        if (!mobile) await button(p, 'CAM').click();
        const desk = p.locator('.shift-desk:visible');
        await desk.getByRole('button', { name: 'Ops', exact: true }).click();
        await desk.getByRole('button', { name: /Install Second press/ }).click();
        assert((await readSave(p)).strategy.operations.projects.press);
        await desk.getByRole('button', { name: 'Take order' }).click();
        await desk.getByRole('button', { name: 'Floor', exact: true }).click();
        await desk.getByRole('button', { name: /^Moderate .*lot\/s/ }).click();
        for (let i = 0; i < 15; i++) await desk.getByRole('button', { name: 'Post + queue lot' }).click();
        await p.clock.runFor(30000);
        const won = await readSave(p);
        assert.equal(won.strategy.operations.wins, 1, JSON.stringify(won.strategy.operations));
        assert(won.strategy.operations.goodShipped >= 20);
        assert.equal(won.strategy.operations.losses, 0);
        await p.reload();
        assert.equal((await readSave(p)).strategy.operations.wins, 1);
        await screenshot(p, engine.name() + '-ops-delivery');
        console.log(engine.name(), 'real controls: install press, accept rush, route crew, deliver, reload OK');
      });
      await eachPage(b, options, async (p) => {
        await p.clock.install();
        await fixture(p, { era: 2, maxEraReached: 2, dir: 10, mrr: 400, cred: 50, eventCooldown: 150,
          mobileTab: 'factory_cam', heat: 95, overclock: true, generators: {} });
        await p.goto(url);
        if (!mobile) await button(p, 'CAM').click();
        const desk = p.locator('.shift-desk:visible');
        await desk.getByRole('button', { name: 'Ops', exact: true }).click();
        const rush=desk.getByRole('region',{name:'Rush orders'});
        await rush.getByRole('button', { name: 'Take order' }).click();
        await rush.getByRole('progressbar',{name:'Reviewed shipments toward order'}).waitFor();
        assert((await readSave(p)).strategy.operations.order,'order must be signed before simulating the deadline');
        await p.clock.runFor(8200);
        await desk.getByText('Press offline', { exact: true }).waitFor();
        await screenshot(p, engine.name() + '-ops-fault');
        await desk.getByRole('button', { name: /Bypass review/ }).click();
        assert((await readSave(p)).strategy.operations.bypassUntil > 0);
        await desk.getByRole('button', { name: 'Floor', exact: true }).click();
        await desk.getByRole('button', { name: 'Post + queue lot' }).click();
        await p.clock.runFor(8000);
        const cut = await readSave(p);
        assert(cut.strategy.operations.badShipped > 0);
        const ops = cut.strategy.operations;
        if (ops.order) assert(ops.order.delivered <= ops.goodShipped + 1e-6);
        else assert.equal(ops.losses, 1, JSON.stringify(ops));
        if (ops.order) await p.clock.runFor(Math.max(0,Math.ceil((ops.order.endsAt-cut.playTimeSec+1)*1000)));
        const failed = await readSave(p);
        assert.equal(failed.strategy.operations.losses, 1);
        assert(failed.strategy.operations.poach);
        await desk.getByRole('button', { name: /^Ops/ }).click();
        await desk.getByRole('button', { name: /^Back / }).click();
        const settled = await readSave(p);
        assert.equal(settled.strategy.operations.poach, null);
        assert(settled.strategy.operations.counterUntil > settled.playTimeSec);
        assert(settled.cred <= failed.cred - 9.9);
        console.log(engine.name(), 'timed real fault, dirty bypass, blown deadline, rival counteroffer OK');
      });
      for (const [ending, next] of [['unplug', /BOOT NEW TIMELINE/], ['vc_exit', /START NEXT RUN/], ['become_bot', /SPAWN NEXT HOST/]]) {
        await eachPage(b, options, async (p) => {
          await fixture(p, { era: 7, maxEraReached: 7, dir: 99.99, ending, meta: { totalExits: 2, exitEquity: 7, endingsSeen: [ending] } });
          await p.goto(url);
          await button(p, next).click();
          await boot(p).waitFor();
          await button(p, 'Back to results').click();
          await button(p, next).click();
          await boot(p).click();
          const fresh = await readSave(p);
          assert.equal(fresh.ending, null);
          assert.equal(fresh.needsClassPick, false);
          assert.equal(fresh.meta.totalExits, 2);
          assert.equal(fresh.meta.exitEquity, 7);
          assert.deepEqual(fresh.meta.endingsSeen, [ending]);
          assert.equal(fresh.inheritance.kind, ending);
          await p.getByLabel('Inherited consequences').waitFor();
          if (ending === 'vc_exit') assert(fresh.mrr >= 1500 && fresh.inheritance.board === 'pending');
          if (ending === 'unplug') assert(fresh.strategy.readers >= 20 && fresh.cred >= 25);
          if (ending === 'become_bot') assert.equal(fresh.generators.wrapper, 1);
          await p.reload();
          assert.equal((await readSave(p)).ending, null);
          console.log(engine.name(), ending, 'restart, cancel, inherited perks and reload OK');
        });
      }
      if (mobile) for (const viewport of [{ width: 844, height: 390 }, { width: 320, height: 568 }]) {
        await eachPage(b, { ...options, viewport }, async (p) => {
          await fixture(p, { era: 7, maxEraReached: 7, dir: 99.99, mutinyResolved: true });
          await p.goto(url);
          for (const name of ['POST', 'FEED', 'BOTS']) {
            const box = await button(p, name).boundingBox();
            assert(box && box.height >= 44 && box.x >= 0 && box.x + box.width <= viewport.width + 1, name + ' is thumb-reachable');
          }
          await button(p, 'SLOP').click();
          const menu = p.getByRole('navigation', { name: 'Slop OS Start' });
          const box = await menu.boundingBox();
          assert(box && box.y >= 0 && box.x + box.width <= viewport.width + 1, 'menu fits the viewport');
          assert(await menu.evaluate((el) => el.firstElementChild.nextElementSibling.scrollHeight > el.firstElementChild.nextElementSibling.clientHeight));
          await screenshot(p, 'pocket-menu-' + viewport.width);
          await menu.getByRole('button', { name: /Settings & Save/ }).click();
          await p.getByText('SAVE EXPORT / IMPORT').waitFor();
          console.log(engine.name(), viewport.width + 'x' + viewport.height, 'Pocket dock and full menu scroll OK');
        });
      }
      await eachPage(b, options, async (p) => {
        await fixture(p, { ending: null, clicks: 9, mutinyResolved: true });
        await p.goto(url);
        await p.evaluate((key) => {
          localStorage.setItem(key + '_previous', localStorage.getItem(key));
          localStorage.setItem(key, 'corrupted');
        }, saveKey);
        // Do not fire beforeunload: it would write a clean copy over our simulated corruption.
        const peer = await p.context().newPage();
        await peer.goto(url);
        await peer.getByText(/previous working checkpoint was restored/).waitFor();
        assert.equal((await readSave(peer)).clicks, 9);
        await peer.close();
        console.log(engine.name(), 'previous save recovered from corrupt primary OK');
      });
      if (!mobile && process.env.SLOP_OFFLINE_FILE) {
        await eachPage(b, { ...options, offline: true }, async (p) => {
          await p.goto(require('node:url').pathToFileURL(process.env.SLOP_OFFLINE_FILE).href);
          await boot(p).click();
          await button(p, /GENERATE SLOP/).first().click();
          assert.equal((await readSave(p)).clicks, 1);
          console.log('chromium single-file build boots and posts with network offline');
        });
      }
    } finally { await b.close(); }
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
