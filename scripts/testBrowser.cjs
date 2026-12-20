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
          await p.reload();
          assert.equal((await readSave(p)).ending, null);
          console.log(engine.name(), ending, 'restart, cancel, legacy equity and reload OK');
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
    } finally { await b.close(); }
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
