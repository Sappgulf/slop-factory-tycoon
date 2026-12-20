import assert from 'node:assert/strict';
import { clickGenerate, createInitialState, hydrateState } from '../src/game/engine';
import { currentScoop, resolveScoop, readScoopLedger } from '../src/game/rivalScoops';

const fresh=()=>createInitialState(undefined,{seed:'WIRE-DESK',skipClassPick:true});
const restore=(s:ReturnType<typeof fresh>)=>hydrateState(JSON.parse(JSON.stringify(s)));
const ready=()=>{const s=fresh();for(let n=0;n<4;n++)clickGenerate(s);return s;};

{
 const s=fresh(); assert.equal(currentScoop(s),null);
 for(let n=0;n<4;n++)clickGenerate(s);
 const offer=currentScoop(s)!;assert(offer);
 const from=restore(s);assert.equal(currentScoop(from)?.id,offer.id);
 for(const choice of ['print','verify','sell'] as const){
  const x=restore(from), prior={slop:x.slop,total:x.totalSlop,life:x.meta.lifetimeSlop,heat:x.heat,cred:x.cred,mrr:x.mrr,readers:x.strategy.readers,receipts:x.strategy.receipts};
  assert(resolveScoop(x,offer.id,choice));
  assert.equal(x.slop-prior.slop,choice==='print'?24:0);
  assert.equal(x.totalSlop-prior.total,choice==='print'?24:0);
  assert.equal(x.meta.lifetimeSlop-prior.life,choice==='print'?24:0);
  assert.equal(x.heat-prior.heat,choice==='print'?7:0);
  assert.equal(x.cred-prior.cred,choice==='verify'?6:choice==='sell'?-2:0);
  assert.equal(x.strategy.readers-prior.readers,choice==='verify'?3:0);
  assert(Math.abs(x.mrr-prior.mrr-(choice==='sell'?18:0))<1e-8);
  assert(Math.abs(x.strategy.receipts-prior.receipts-(choice==='sell'?18:0))<1e-8);
  assert(x.feed[0].text===offer.results[choice]);
  const again=restore(x), old=JSON.stringify(again);
  assert(!resolveScoop(again,offer.id,choice)); assert.equal(JSON.stringify(again),old);
  again.clicks+=4;assert(!currentScoop(again));again.playTimeSec+=45;
  assert(currentScoop(again));assert(!resolveScoop(again,offer.id,'verify'));
 }
}
{
 const x=ready();const id=currentScoop(x)!.id;
 x.cred=0;assert(!resolveScoop(x,id,'sell'));
 x.heat=98;assert(resolveScoop(x,id,'print'));assert.equal(x.heat,100);
 x.playTimeSec+=500;assert(!currentScoop(x));x.clicks+=4;
 assert(resolveScoop(x,currentScoop(x)!.id,'verify'));
 x.clicks+=4;x.playTimeSec+=46;assert(resolveScoop(x,currentScoop(x)!.id,'sell'));
 x.clicks+=1e4;x.playTimeSec+=1e4;assert(!currentScoop(x));
 assert.deepEqual(restore(x).postPlay.scoops.choices,['print','verify','sell']);
}
for(const lock of [{needsClassPick:true},{ending:'unplug'},{daily:{code:'TEST'}},{activeModal:'settings'},{miniGame:{type:'ratio'}},{relicDraftQueue:[['a']]}]){
 const x=ready();const id=currentScoop(x)!.id;Object.assign(x,lock);
 assert(!resolveScoop(x,id,'verify')); assert.equal(x.postPlay.scoops.choices.length,0);
}
{
 const s=ready();delete (s.postPlay as any).scoops;const old=restore(s);
 assert(currentScoop(old));assert.deepEqual(old.postPlay.scoops,readScoopLedger(undefined));
 assert.deepEqual(readScoopLedger({choices:['sell','bogus','sell'],nextTime:NaN,nextClicks:Infinity}).choices,['sell']);
}
console.log('✓ Rival wire: three actual payouts, closed/stale offers, cooldown, finite run, old saves and daily isolation.');
