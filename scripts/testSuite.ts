import './botQuoteSuite';
import './pipelinePreviewSuite';
import './upgradePreviewSuite';
import './nothingDeskSuite';
import './crewJobsSuite';
import './originalLoopSuite';
import './memeSuite';
import './feedLoreSuite';

import './operationsSuite';
import './dailySuite';
import './strategySuite';
import assert from 'node:assert/strict';
import {
  acquirePlatform,
  answerCaptcha,
  bribeMods,
  buyCapPerk,
  buyGenerator,
  buyUpgrade,
  calcExitEquity,
  cascadeWindows,
  clickGenerate,
  closeAdPopup,
  createInitialState,
  drownHumanClick,
  grantRetentionBuff,
  hitVCBuzzword,
  hydrateState,
  pickRelic,
  piratePro,
  placeNothingBet,
  queueRelicDraft,
  recomputeDerived,
  resolveMutiny,
  setPipeline,
  spawnAdPopup,
  spawnHumanAlert,
  startCaptcha,
  stepSimulation,
  tapApologyStep,
  toggleOverclock,
  triggerControlledPanic,
  triggerEnding,
  triggerShadowban,
} from '../src/game/engine.ts';
import { ACHIEVEMENTS } from '../src/game/data/achievements.ts';
import { RELICS } from '../src/game/data/classes.ts';
import { exportSaveString, importSaveString, saveGame, loadGame, clearSave } from '../src/game/save.ts';

function runTest(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (err) {
    console.error(`✗ ${name}`);
    throw err;
  }
}

console.log('=== Slop Factory Tycoon — Full Test Suite ===');

runTest('Data table targets: 24 relics & 40 achievements', () => {
  assert.equal(RELICS.length, 24, `expected 24 relics, got ${RELICS.length}`);
  assert.equal(ACHIEVEMENTS.length, 40, `expected 40 achievements, got ${ACHIEVEMENTS.length}`);
});

runTest('Initial state & boot pause gate', () => {
  const s = createInitialState(undefined, { seed: 'TEST-1' });
  assert.equal(s.needsClassPick, true);
  stepSimulation(s, 10);
  assert.equal(s.playTimeSec, 0, 'sim should stay paused while boot modal active');
});

runTest('Clicking builds combo, emits em-dashes, unlocks achievements', () => {
  const s = createInitialState(undefined, { seed: 'TEST-2', skipClassPick: true });
  for (let i = 0; i < 100; i++) clickGenerate(s);
  assert.equal(s.clicks, 100);
  assert.ok(s.combo >= 5);
  assert.ok(s.meta.achievements.includes('first_post'));
  assert.ok(s.meta.achievements.includes('clicks_100'));
  assert.ok(s.meta.achievements.includes('em_dash_100'));
});

runTest('Buy generators (1x / 10x / MAX) & Compute throttle', () => {
  const s = createInitialState(undefined, { seed: 'TEST-3', skipClassPick: true });
  s.slop = 100000;
  s.buyMode = 10;
  assert.equal(buyGenerator(s, 'wrapper'), true);
  assert.equal(s.generators.wrapper, 10);
  assert.equal(s.computeUsed, 20);

  s.buyMode = 'max';
  buyGenerator(s, 'wrapper');
  assert.ok(s.throttled, 'heavy wrapper count should trigger compute throttle');

  buyGenerator(s, 'chromebook');
  recomputeDerived(s);
  assert.ok(s.computeCap > 20);
});

runTest('Relic draft & new v3 relic synergies', () => {
  const s = createInitialState(undefined, { seed: 'TEST-4', skipClassPick: true });
  queueRelicDraft(s);
  assert.equal(s.relicDraftQueue[0].length, 3);
  pickRelic(s, s.relicDraftQueue[0][0]);
  assert.equal(s.relics.length, 1);

  s.relics.push('clickfarm_interns', 'ghost_kitchen', 'perpetual_beta');
  s.generators.intern = 2;
  s.generators.wrapper = 4;
  recomputeDerived(s);
  assert.equal(s.computeUsed, 6, 'ghost_kitchen cuts 8 FLOPs down to 6');
  assert.ok(s.slopPerSec > 35, 'clickfarm_interns boosts intern output');
});

runTest('Shadowban BSOD -> Apology QTE & Bribe Mods', () => {
  const s = createInitialState(undefined, { seed: 'TEST-5', skipClassPick: true });
  s.era = 3;
  s.cred = 60;
  triggerShadowban(s);
  assert.ok(s.shadowbanTimer > 0);
  assert.equal(s.miniGame.type, 'apology');
  for (let i = 0; i < 4; i++) tapApologyStep(s);
  assert.equal(s.shadowbanTimer, 0);
  assert.equal(s.miniGame.type, 'none');
  assert.ok(s.meta.achievements.includes('apology_win'));

  s.heat = 70;
  bribeMods(s);
  assert.equal(s.heat, 35);
});

runTest('Dadaist Brainrot Flip inverts Coherence penalty', () => {
  const s = createInitialState(undefined, { seed: 'TEST-6', skipClassPick: true });
  s.era = 5;
  s.coherence = 20;
  s.mrr = 500000;
  buyUpgrade(s, 'dadaist_slop');
  assert.ok(s.brainrotMult > 2.5, `expected Dadaist flip >2.5x, got ${s.brainrotMult}`);
  assert.ok(s.meta.achievements.includes('dada_flip'));
});

runTest('Human alert drown, Captcha, VC Bingo, Ad Popup & Subway buff', () => {
  const s = createInitialState(undefined, { seed: 'TEST-7', skipClassPick: true });
  spawnHumanAlert(s);
  for (let i = 0; i < 5; i++) drownHumanClick(s);
  assert.equal(s.humanAlert, null);
  assert.equal(s.humansDrowned, 1);

  startCaptcha(s);
  assert.equal(s.miniGame.type, 'captcha');
  const humanIdx = s.miniGame.options.findIndex((o) => o.isHuman);
  answerCaptcha(s, humanIdx);
  assert.ok(s.meta.achievements.includes('captcha_win'));

  s.miniGame = { type: 'vc_bingo', buzzwords: ['A', 'B', 'C', 'D'], hit: [], timeLeft: 10, targetEra: 3 };
  for (let i = 0; i < 4; i++) hitVCBuzzword(s, i);
  assert.ok(s.meta.achievements.includes('vc_bingo_win'));

  spawnAdPopup(s);
  assert.equal(s.adPopups.length, 1);
  closeAdPopup(s, s.adPopups[0].id, true);
  assert.equal(s.adPopups.length, 0);
  assert.ok(s.meta.achievements.includes('ad_looter'));

  const preRetentionLife=s.meta.lifetimeSlop, preRetentionSlop=s.slop;
  grantRetentionBuff(s, 40);
  assert.equal(s.meta.lifetimeSlop-preRetentionLife,s.slop-preRetentionSlop);
  assert.ok(s.retentionBuffTimer >= 30);
  assert.ok(s.meta.achievements.includes('subway_1'));
});

runTest('Nothing Ever Happens market & Controlled Panic', () => {
  const s = createInitialState(undefined, { seed: 'TEST-8', skipClassPick: true });
  s.mrr = 5000;
  s.cred = 100;
  triggerControlledPanic(s);
  assert.ok(s.panicTimer > 0);
  assert.ok(s.meta.achievements.includes('panic_1'));

  placeNothingBet(s, 'nothing', 0.2);
  assert.ok(s.openBet !== null);
  for (let i = 0; i < 70; i++) stepSimulation(s, 0.1);
  assert.equal(s.openBet, null);
  assert.equal(s.nothingWins, 1);
});

runTest('Platforms, Pirate Pro, Overclock, Mutiny & Cascade', () => {
  const s = createInitialState(undefined, { seed: 'TEST-9', skipClassPick: true });
  s.mrr = 100000;
  acquirePlatform(s, 'xitter', 'gutted');
  acquirePlatform(s, 'blinkedin', 'enshittified');
  assert.equal(s.platforms.xitter, 'gutted');
  assert.equal(s.platforms.blinkedin, 'enshittified');

  piratePro(s);
  assert.equal(s.piratedPro, true);
  assert.ok(s.meta.achievements.includes('pirate_pro'));

  toggleOverclock(s);
  assert.equal(s.overclock, true);
  assert.ok(s.meta.achievements.includes('overclock_fan'));

  s.miniGame = { type: 'mutiny', faction: 'grifter' };
  resolveMutiny(s, 'revshare');
  assert.equal(s.mutinyOutcome, 'revshare');

  cascadeWindows(s);
  assert.equal(s.windows.notepad.x, 16);
});

runTest('Pipeline, Prestige VC Exit, Cap Table & Save Round-Trip', () => {
  const s = createInitialState(undefined, { seed: 'TEST-10', skipClassPick: true });
  setPipeline(s, { ingest: 'bot_loop', outlet: 'pdf997', mix: { rage: 80 } });
  assert.equal(s.ingest, 'bot_loop');
  assert.equal(s.outlet, 'pdf997');

  s.dir = 99;
  s.totalSlop = 5000000;
  s.era = 7;
  s.strategy.receipts = 25000;
  s.strategy.sponsored = true;
  const eq = calcExitEquity(s);
  assert.ok(eq >= 4);
  triggerEnding(s, 'vc_exit');
  assert.ok(s.meta.exitEquity >= eq);
  assert.ok(s.meta.unlockedClasses.includes('hoarder'));
  assert.ok(s.meta.unlockedTimelines.includes('blog2008'));
  assert.equal(buyCapPerk(s, 'infra_boot'), true);

  // Export/Import round trip
  const encoded = exportSaveString(s);
  const decoded = importSaveString(encoded);
  assert.ok(decoded !== null);
  const hydrated = hydrateState(decoded!);
  assert.equal(hydrated.meta.exitEquity, s.meta.exitEquity);
  assert.equal(hydrated.meta.unlockedPerks.includes('infra_boot'), true);
});



runTest('Unbooted saves restore the picker; posting cannot advance an unbooted run', () => {
  const s = createInitialState(undefined, { seed: 'BOOT' });
  assert.equal(clickGenerate(s).gained, 0);
  assert.equal(s.clicks, 0);
  const loaded = hydrateState({ ...s, activeModal: null });
  assert.equal(loaded.activeModal, 'class_pick');
  assert.equal(loaded.playTimeSec, 0);
});

runTest('An ending finalizes once and never farms its closed factory offline', () => {
  const s = createInitialState(undefined, { seed: 'END', skipClassPick: true });
  s.generators.intern = 10;
  s.era = 4;
  s.strategy.receipts = 25_000;
  s.strategy.sponsored = true;
  triggerEnding(s, 'vc_exit');
  assert.equal(s.ending, 'vc_exit');
  const result = [s.meta.exitEquity, s.meta.totalExits, s.totalSlop];
  triggerEnding(s, 'vc_exit');
  const restored = hydrateState({ ...s, lastSavedAt: Date.now() - 3_600_000 });
  assert.deepEqual([restored.meta.exitEquity, restored.meta.totalExits, restored.totalSlop], result);
});

runTest('A single milestone jump visits eras in order and queues each draft', () => {
  const s = createInitialState(undefined, { seed: 'JUMP', skipClassPick: true });
  s.totalSlop = 1e24;
  recomputeDerived(s);
  assert.equal(s.era, 7);
  assert.equal(s.maxEraReached, 7);
  assert.deepEqual(s.meta.achievements.filter(id => /^era_/.test(id)), Array.from({length:7}, (_, i) => `era_${i+1}`));
  assert.equal(s.relicDraftQueue.length, 5);
  assert.equal(s.vcBingoPending, true);
  const first = s.relicDraftQueue[0][0];
  pickRelic(s, first);
  assert.ok(s.relicDraftQueue.every((offer) => !offer.includes(first) && new Set(offer).size === 3));
  const old = hydrateState({ ...s, relics: RELICS.slice(0, 3).map((r) => r.id), relicDraftQueue: [RELICS.slice(0, 3).map((r) => r.id)] });
  assert.equal(old.relicDraftQueue[0].length, 3);
  assert.ok(old.relicDraftQueue[0].every((id) => !old.relics.includes(id)));
});


runTest('A corrupt save falls back to the previous valid checkpoint; reset clears both copies', () => {
  const memory = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => memory.set(key, value),
    removeItem: (key: string) => memory.delete(key),
  }});
  const s = createInitialState(undefined, { seed: 'BACKUP', skipClassPick: true });
  s.clicks = 23;
  saveGame(s);
  s.clicks = 47;
  saveGame(s);
  assert.equal(loadGame()?.clicks, 47);
  memory.set('slop_factory_tycoon_v1', '{broken');
  assert.equal(loadGame()?.clicks, 23);
  assert.equal(importSaveString(btoa('[]')), null);
  assert.equal(importSaveString(btoa(JSON.stringify({ version: 1, seed: 'x', needsClassPick: false, clicks: -5 }))), null);
  const baseline = { version: 1, seed: 'x', needsClassPick: false };
  const encode = (v: object) => btoa(JSON.stringify({...baseline,...v}));
  for(const bad of [
    {feed:[{}]},
    {feed:[{id:'post',handle:'@real',text:'saved post',replies:[null]}]},
    {dms:[{id:'old_note',subject:'Lost options'}]},
    {windows:{notepad:{id:'notepad',title:42}}},
    {mrrHistory:{}},
    {weather:{name:'Tuesday'}},
  ]) assert.equal(importSaveString(encode(bad)),null,JSON.stringify(bad));
  assert(importSaveString(encode({feed:[],wiki:[],dms:[]})),'minimal old save remains valid');

  clearSave();
  assert.equal(loadGame(), null);
  delete (globalThis as {localStorage?: unknown}).localStorage;
});

console.log('ALL TESTS PASSED ✓');

runTest('Posting credits Slop but never claims a full intake accepted cargo', () => {
  const s = createInitialState(undefined, { seed:'BACKLOG', skipClassPick:true });
  s.strategy.queue[0] = 12;
  const full = clickGenerate(s);
  assert(full.gained > 0);
  assert.equal(full.freightQueued,0);
  assert.equal(s.strategy.queue[0],12);
  s.strategy.queue[0] = 11.75;
  assert.equal(clickGenerate(s).freightQueued,.25);
  assert.equal(s.strategy.queue[0],12);
  s.strategy.queue[0] = 0;
  assert.equal(clickGenerate(s).freightQueued,1);
});

import './rivalScoopSuite';
