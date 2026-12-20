import assert from 'node:assert/strict';
import { createInitialState, hydrateState, placeNothingBet, stepSimulation, triggerControlledPanic } from '../src/game/engine';
import { marketStake, marketTerms } from '../src/game/nothingDesk';

const fresh=()=>createInitialState(undefined,{skipClassPick:true,seed:'MARKET-RECEIPT'});
const s=fresh();
assert.equal(marketTerms(s).panicCost,35);
assert.equal(marketStake(12,.2),10);
assert.equal(marketStake(100,.2),20);
assert.equal(marketTerms(s).somethingOdds,.002);
s.classId='oracle';
s.relics.push('panic_merchant');
s.meta.unlockedPerks.push('house_panic','house_rig');
const terms=marketTerms(s);
assert.equal(terms.somethingOdds,.02);
assert.deepEqual([terms.panicCost,terms.panicRevenue,terms.panicSeconds],[21,4,24]);
s.cred=terms.panicCost-1;triggerControlledPanic(s);assert.equal(s.panicTimer,0);
s.cred++;triggerControlledPanic(s);assert.equal(s.panicTimer,terms.panicSeconds);assert.equal(s.cred,0);

for(const side of ['nothing','something'] as const){
 const x=fresh();
 x.era=4;x.maxEraReached=4;x.mrr=100;x.eventCooldown=1000;
 placeNothingBet(x,side,side==='nothing'?.2:.15);
 const ticket=x.openBet!;
 assert(ticket&&ticket.stake=== (side==='nothing'?20:15));
 for(let i=0;i<32;i++)stepSimulation(x,.25);
 assert(!x.openBet);
 const receipt=x.nothingReceipt!;
 assert.equal(receipt.stake,ticket.stake);
 assert.equal(receipt.side,side);
 assert.equal(receipt.payout>0,receipt.side===receipt.actual);
 const reloaded=hydrateState(JSON.parse(JSON.stringify(x)));
 assert.deepEqual(reloaded.nothingReceipt,receipt);
 assert.equal(hydrateState({...x,nothingReceipt:{...receipt,payout:-1}}).nothingReceipt,null);
}
console.log('✓ Market terms match the engine and the last in-game result survives reload.');
