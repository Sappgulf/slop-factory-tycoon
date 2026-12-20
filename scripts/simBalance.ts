import {
  acquirePlatform,
  buyGenerator,
  buyUpgrade,
  clickGenerate,
  createInitialState,
  recomputeDerived,
  setPipeline,
  stepSimulation,
  tapApologyStep,
} from '../src/game/engine.ts';
import { GENERATORS } from '../src/game/data/generators.ts';
import { PLATFORMS } from '../src/game/data/platforms.ts';
import { UPGRADES } from '../src/game/data/upgrades.ts';

// Headless pacing sim playing like an engaged human across Eras 0-7
const s = createInitialState(undefined, { classId: 'prophet', timelineId: 'prime', seed: 'SIM-1', skipClassPick: true });
const milestones: Record<number, number> = { 0: 0 };

for (let t = 0; t < 1800; t++) {
  if (t % 2 === 0 && s.era < 3) {
    clickGenerate(s);
    clickGenerate(s);
  }
  if (s.miniGame.type === 'apology') tapApologyStep(s);
  if (s.miniGame.type === 'mutiny') s.miniGame = { type: 'none' };

  stepSimulation(s, 1);

  if (s.era === 2 && s.ingest !== 'bot_loop') {
    setPipeline(s, { ingest: 'bot_loop', outlet: 'pdf997' });
  }
  for (const u of UPGRADES) {
    if (!s.upgrades[u.id] && u.era <= s.era + 1) buyUpgrade(s, u.id);
  }
  for (const p of PLATFORMS) {
    if (!s.platforms[p.id] && s.mrr >= p.costMrr) acquirePlatform(s, p.id, 'gutted');
  }
  for (const g of GENERATORS) {
    if (g.era <= s.era + 1) {
      if (g.isComputeInfra && s.computeUsed > s.computeCap * 0.65) buyGenerator(s, g.id);
      else if (!g.isComputeInfra) buyGenerator(s, g.id);
    }
  }
  if (s.relicDraftQueue.length > 0) {
    s.relics.push(s.relicDraftQueue.shift()![0]);
  }
  recomputeDerived(s);

  if (milestones[s.era] === undefined) {
    milestones[s.era] = t;
  }
}

console.log('=== Slop Factory Tycoon Pacing Sim ===');
console.log('Era unlock times (sec):', milestones);
console.log(`End @ 30m: Era ${s.era}, DIR ${s.dir.toFixed(2)}%, Slop/s ${Math.floor(s.slopPerSec)}, MRR/s $${Math.floor(s.mrrPerSec)}, Platforms: ${Object.keys(s.platforms).length}`);
