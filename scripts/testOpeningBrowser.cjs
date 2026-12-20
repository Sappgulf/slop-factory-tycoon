const { chromium, webkit } = require('playwright');
const { strict: assert } = require('node:assert');
const { mkdirSync } = require('node:fs');

const url = process.env.SLOP_URL || 'http://127.0.0.1:9084';
const screenshots = process.env.SLOP_SCREENSHOTS;
const key = 'slop_factory_tycoon_v1';
const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const boot = (page) => button(page, /BOOT SLOP OS/).click();
const hint = (page) => page.getByRole('region', { name: 'First shift hint' });
const openWindows = (save) => Object.keys(save.windows).filter((id) => save.windows[id].open);
const save = (page, slot = key) => page.evaluate((storageKey) => {
  dispatchEvent(new Event('beforeunload'));
  return JSON.parse(localStorage.getItem(storageKey));
}, slot);
const capture = (page, name) => screenshots && page.screenshot({ path: screenshots + '/' + name + '.png' });

async function withPage(browser, mobile, run) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 320, height: 568 } : { width: 1280, height: 800 },
    isMobile: mobile, hasTouch: mobile,
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await run(page, mobile);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

async function firstShift(page, mobile) {
  const fixedTime = new Date('2026-12-19T22:00:00Z');
  await page.clock.install({ time: new Date(fixedTime - 1000) });
  await page.clock.pauseAt(fixedTime);
  await page.goto(url);
  await button(page, /BOOT SLOP OS/).waitFor();
  assert.equal((await save(page)).needsClassPick, true);
  await page.reload();
  await boot(page);

  let current = await save(page);
  assert.deepEqual(openWindows(current), ['notepad'], 'first boot must not open a pile of windows');
  assert.equal(current.mobileTab, 'notepad');
  const windows = await page.locator('main section .win-titlebar').allTextContents();
  assert.equal(windows.length, 1, 'one visible window in the desktop');
  assert.match(windows[0], /^NOTEPAD_POST\.TXT/, 'first visible tool is Notepad');
  await page.waitForFunction(() => document.activeElement?.id === 'slop-generate-post');
  await hint(page).getByText('Make your first post', { exact: true }).waitFor();
  await capture(page, mobile ? 'webkit-first-shift' : 'chromium-first-shift');
  if (mobile) {
    const dismiss = await hint(page).getByRole('button', { name: 'Dismiss first shift hint' }).boundingBox();
    assert(dismiss && dismiss.height >= 44 && dismiss.width >= 44, 'dismiss has a 44px touch target');
  }
  const memo = await page.locator('summary').filter({ hasText: 'Shift memo · 1 unsigned' }).boundingBox();
  assert(memo && memo.y + memo.height < (mobile ? 522 : 800), 'hint must not push Shift Memo out of view');
  const post = () => button(page, /GENERATE SLOP|FEVER SLOP/).first().click();
  await post();
  await hint(page).getByText('Earn Slop to hire an intern', { exact: true }).waitFor();
  assert.equal((await save(page)).clicks, 1);

  for (let i = 0; i < 40 && !(await hint(page).getByRole('button', { name: 'Open Bots' }).count()); i++) await post();
  const openBots = hint(page).getByRole('button', { name: 'Open Bots' });
  if (mobile) {
    const box = await openBots.boundingBox();
    assert(box && box.height >= 44, 'next action has a 44px touch target');
    await openBots.tap();
  } else await openBots.click();
  current = await save(page);
  assert.equal(current.mobileTab, 'bots');
  assert.equal(current.postPlay.firstHireShown, false, 'opening the shop does not buy a bot');
  const intern = page.getByRole('group', { name: 'Unpaid Intern' });
  await intern.getByRole('button', { name: /BUY \+1/ }).click();
  assert.equal((await save(page)).generators.intern, (current.generators.intern ?? 0) + 1);
  await button(page, 'POST').click();
  await hint(page).getByRole('button', { name: 'Open Factory Cam' }).click();
  await page.getByRole('navigation', { name: 'Factory desk' }).getByRole('button', { name: 'Floor', exact: true }).waitFor();
  assert.equal((await save(page)).mobileTab, 'factory_cam');

  await page.clock.runFor(8000);
  current = await save(page);
  assert.equal(current.postPlay.firstFreightPaid, true, 'normal belt simulation shipped the first lot');
  await button(page, 'POST').click();
  await hint(page).getByRole('button', { name: 'Open Feed' }).click();
  await page.getByText('FIRST SHIPMENT', { exact: true }).waitFor();
  await button(page, 'POST').click();
  assert.equal(await hint(page).count(), 0, 'opening the last optional step completes the hint');
  const beforeReload = await save(page);
  await page.reload();
  await button(page, 'POST').waitFor();
  assert.equal(await hint(page).count(), 0, 'completed hint stays hidden after reload');
  assert.deepEqual((await save(page)).windows, beforeReload.windows);

  await button(page, 'SLOP').click();
  await button(page, /New Run \/ Class/).click();
  await boot(page);
  assert.equal(await hint(page).count(), 0, 'a subsequent new timeline need not repeat onboarding');
  assert.deepEqual(openWindows(await save(page)), ['notepad', 'forums', 'bots', 'factory_cam']);
}

async function dismissAndKeepLegacyLayout(page, mobile) {
  await page.goto(url);
  await boot(page);
  await hint(page).getByRole('button', { name: 'Dismiss first shift hint' }).click();
  assert.equal(await hint(page).count(), 0);
  await page.reload();
  await button(page, 'POST').waitFor();
  assert.equal(await hint(page).count(), 0);
  await button(page, 'BOTS').click();
  const prior = await save(page);
  prior.windows.bots = { ...prior.windows.bots, x: 187, y: 153 };
  prior.windows.forums = { ...prior.windows.forums, open: true, minimized: true };
  delete prior.postPlay.firstShiftGuide;
  // The real beforeunload handler writes live state when navigating away; inject the legacy fixture on the next page.
  await page.addInitScript(({ key, prior }) => localStorage.setItem(key, JSON.stringify(prior)), { key, prior });
  await page.reload();
  await button(page, 'BOTS').waitFor();
  const restored = await save(page);
  assert.deepEqual(restored.windows, prior.windows);
  assert.equal(restored.mobileTab, 'bots');
  assert.equal(await hint(page).count(), 0, 'no hint opted in for a booted legacy career');
  if (mobile) assert.equal(await page.getByText('DOWNLOAD_BOTS.EXE', { exact: true }).count(), 1);
}

async function keepDailyLayout(page) {
  await page.goto(url);
  await button(page, /Cursed Shift of the Day/).click();
  await page.getByLabel('UTC replay code').fill('CURSE-2026-12-19');
  await button(page, 'Start cursed shift').click();
  await page.getByLabel('Cursed shift progress').waitFor();
  assert.equal(await hint(page).count(), 0, 'Daily uses its existing opening and explanation');
  assert.deepEqual(openWindows(await save(page, key + '_daily')), ['notepad', 'forums', 'bots', 'factory_cam']);
  await button(page, 'Save & return to career').click();
  await boot(page);
  await hint(page).getByText('Make your first post', { exact: true }).waitFor();
  assert.deepEqual(openWindows(await save(page)), ['notepad']);
}

(async () => {
  if (screenshots) mkdirSync(screenshots, { recursive: true });
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      const mobile = engine === webkit;
      await withPage(browser, mobile, firstShift);
      console.log(engine.name(), 'one-window boot, real post and hire, freight and Feed, persistence, and subsequent timeline OK');
      await withPage(browser, mobile, dismissAndKeepLegacyLayout);
      console.log(engine.name(), 'dismissal and legacy layout preservation OK');
      await withPage(browser, mobile, keepDailyLayout);
      console.log(engine.name(), 'Daily layout and independent first career boot OK');
    } finally {
      await browser.close();
    }
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
