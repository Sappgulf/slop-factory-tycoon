import assert from 'node:assert/strict';
import { createDailyRun, createInitialState, hydrateState, stepSimulation, clickGenerate, buyGenerator, acquirePlatform, startNewRun, triggerEnding, pickRelic, tapApologyStep, answerCaptcha, resolveMutiny } from '../src/game/engine';
import { dailyPlan, dailyReceipt } from '../src/game/challenges';
import { issueDirective, sectorOwner } from '../src/game/strategy';
import { loadGame, saveGame } from '../src/game/save';

const plan = dailyPlan('CURSE-2026-12-20')!;
assert.equal(plan.seconds, 180);
assert.equal(dailyPlan('CURSE-2026-02-31'), null);
const s = createDailyRun(plan.code, { muted: true, exitEquity: 30, unlockedPerks: ['infra_boot'] })!;
const copy = createDailyRun(plan.code)!;
assert.equal(s.rngState, copy.rngState);
assert.equal(s.seed, copy.seed);
assert.equal(s.meta.exitEquity, 0);
assert.deepEqual(s.meta.unlockedPerks, []);
assert.equal(s.computeCap, 20);
s.slop = s.mrr = 50000;
s.cred = 100;
s.era = 4;
assert.equal(buyGenerator(s, 'chromebook'), false);
assert.equal(s.generators.chromebook, undefined);
acquirePlatform(s, 'quora', 'enshittified');
assert.deepEqual(s.platforms, {});
assert.equal(issueDirective(s, {kind:'deal', sector:'Sponsors', owner:sectorOwner(s,'Sponsors')}), false);
const before = s.totalSlop;
const loaded = hydrateState({ ...s, lastSavedAt: Date.now()-60_000 });
assert.equal(loaded.totalSlop, before);
loaded.playTimeSec = 179.875;
loaded.strategy.shipped = 1000;
loaded.strategy.readers = 1000;
stepSimulation(loaded, .2);
assert.equal(loaded.playTimeSec, 180);
assert.equal(loaded.daily?.result?.success, true);
assert.match(dailyReceipt(loaded)!, new RegExp(plan.code));
assert.equal(clickGenerate(loaded).gained, 0);
assert.equal(dailyReceipt(hydrateState(JSON.parse(JSON.stringify(loaded)))), dailyReceipt(loaded));
triggerEnding(loaded, 'vc_exit');
assert.equal(loaded.ending, null);

const storage = new Map();
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(key:string)=>storage.get(key)??null,setItem:(key:string,v:string)=>storage.set(key,v),removeItem:(key:string)=>storage.delete(key)}});
const normal = createInitialState(undefined,{ seed:'keep-my-career', skipClassPick:true });
saveGame(normal);
saveGame(loaded);
assert.equal(loadGame()?.seed, 'keep-my-career');
assert.equal(loadGame('daily')?.seed, plan.code);
delete (globalThis as {localStorage?:unknown}).localStorage;

const vc = startNewRun({ ...normal, ending:'vc_exit' }, 'prophet','prime','legacy')!;
assert.equal(vc.inheritance?.kind, 'vc_exit');
assert.equal(vc.mrr, 1500);
assert.equal(vc.strategy.receipts, 0);
vc.playTimeSec = 45;
stepSimulation(vc, .25);
assert.equal(vc.inheritance?.board, 'withholding');
vc.strategy.receipts=5000;
stepSimulation(vc, .25);
assert.equal(vc.inheritance?.board, 'passed');
const unplug = startNewRun({ ...normal, ending:'unplug' }, 'prophet','prime','legacy')!;
assert.equal(unplug.strategy.readers, 20);
assert.equal(unplug.cred, 35);
assert(unplug.mrrPerSec < normal.mrrPerSec);
const bot = startNewRun({ ...normal, ending:'become_bot' }, 'prophet','prime','legacy')!;
assert.equal(bot.generators.wrapper, 1);
assert(bot.heatPerSec > normal.heatPerSec);
assert.equal(startNewRun(bot,'prophet','prime').inheritance,null);
assert.equal(hydrateState({ ...vc }).inheritance?.board,'passed');
assert.equal(hydrateState({seed:'old'}).inheritance,null);
for (const code of ['CURSE-2026-12-19', 'CURSE-2026-12-20', 'CURSE-2026-12-21']) {
  for (const operator of [false, true]) {
    const run = createDailyRun(code)!;
    for (let t = 0; t < 720; t++) {
      if (operator) {
        if (run.relicDraftQueue.length) pickRelic(run, run.relicDraftQueue[0][0]);
        if (run.miniGame.type === 'apology') tapApologyStep(run);
        if (run.miniGame.type === 'captcha') answerCaptcha(run, run.miniGame.options.findIndex(o=>o.isHuman));
        if (run.miniGame.type === 'mutiny') resolveMutiny(run, 'revshare');
        if (run.miniGame.type === 'none') {
          issueDirective(run, {kind:'memo', era:0, id:'belt'});
          issueDirective(run, {kind:'memo', era:1, id:'letters'});
          if (t % 4 === 0 && t < 432) clickGenerate(run);
          if (t % 24 === 0 && t < 432 && run.generators.intern < 10) buyGenerator(run, 'intern');
          if (t % 8 === 0 && t < 432 && (run.generators.wrapper || 0) < 4) buyGenerator(run, 'wrapper');
        }
      }
      stepSimulation(run, .25);
    }
    assert.equal(run.daily?.result?.success, operator, code + (operator ? ' staged physical success' : ' does not clear when left untouched'));
  }
}
console.log('✓ daily seed, rules, exact deadline, stable receipt, isolated save, and all three successor inheritances');
