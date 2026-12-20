import assert from 'node:assert/strict';
import { buyUpgrade, createDailyRun, createInitialState, upgradeAvailability, projectUpgrade, recomputeDerived } from '../src/game/engine';

const fresh=()=>createInitialState(undefined,{skipClassPick:true,seed:'PREVIEW-TEST'});
const s=fresh();s.slop=250;s.mrr=1000;
recomputeDerived(s,true);
const before=JSON.stringify(s);
const preview=projectUpgrade(s,'mech_keyboard')!;
assert.equal(JSON.stringify(s),before,'looking at a preview must not change the save');
assert.equal(preview.after.click,preview.before.click*2);
assert.equal(preview.after.wallet,preview.before.wallet-25);
assert(buyUpgrade(s,'mech_keyboard'));
assert.equal(s.slopPerClick,preview.after.click);
assert.equal(s.slop,preview.after.wallet);
assert(!buyUpgrade(s,'mech_keyboard'));
assert.equal(projectUpgrade(s,'mech_keyboard'),null);
assert.match(upgradeAvailability(s,'cool_paste').blocked??'',/Era 1/);
assert(!buyUpgrade(s,'cool_paste'));
const blocker=fresh();blocker.mrr=500;blocker.generators.intern=0;
assert.match(upgradeAvailability(blocker,'energy_drink').blocked??'',/Unpaid Intern/);
assert(!buyUpgrade(blocker,'energy_drink'));

const hardware=fresh();hardware.era=1;hardware.mrr=900;hardware.generators.wrapper=24;
recomputeDerived(hardware,true);
const plan=projectUpgrade(hardware,'cool_paste')!;
assert.equal(plan.after.cap-plan.before.cap,40);
assert(plan.after.slopRate>plan.before.slopRate,'compute upgrades must reflect throttling');
assert(buyUpgrade(hardware,'cool_paste'));
assert.equal(hardware.slopPerSec,plan.after.slopRate);

const daily=createDailyRun('CURSE-2026-12-19')!;
daily.era=3;daily.mrr=900;
assert.match(upgradeAvailability(daily,'cool_paste').blocked??'',/one.*socket/i);
assert(!buyUpgrade(daily,'cool_paste'));

const lore=fresh();lore.era=5;lore.cred=300;
lore.wiki=[{id:'lore',title:'Office',year:'2022',summary:'Argued with the algorithm.',citation:'Paperclip',canonized:false}];
recomputeDerived(lore,true);
assert(projectUpgrade(lore,'wiki_canon_shield')!.after.credRate>lore.credPerSec);
assert.equal(lore.wiki[0].canonized,false);
assert(!lore.meta.achievements.includes('wiki_canon'));
assert(buyUpgrade(lore,'wiki_canon_shield'));
assert(lore.wiki[0].canonized);
const poor=fresh();
assert.match(upgradeAvailability(poor,'mech_keyboard').blocked??'',/More|Need/i);
assert(projectUpgrade(poor,'mech_keyboard'));
console.log('✓ Tech previews are read-only and match real installs, throttling, prerequisites, and the Daily socket.');
