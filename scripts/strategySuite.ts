import assert from 'node:assert/strict';
import { acquirePlatform,buyGenerator,buyUpgrade,clickGenerate,createInitialState,hydrateState,pickRelic,postInteraction,projectRelic,recomputeDerived,resolveMutiny,setPipeline,stepSimulation,tapApologyStep,triggerEnding,hitVCBuzzword,startNewRun } from '../src/game/engine';
import { addBatch,dealCost,issueDirective,MEMOS,readStrategy,routeProgress,ROUTES,sectorOwner,stationRates,stepFloor,strategyFactors } from '../src/game/strategy';
import { GENERATORS } from '../src/game/data/generators';
import { PLATFORMS } from '../src/game/data/platforms';
import { UPGRADES } from '../src/game/data/upgrades';
const fresh=()=>createInitialState(undefined,{skipClassPick:true,seed:'TERMINAL-30'});
const eq=(a:number,b:number)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
{
 const blocked=createInitialState(); assert.equal(issueDirective(blocked,{kind:'focus',station:3}),false);
 const s=fresh();assert.equal(issueDirective(s,{kind:'memo',era:3,id:'union'}),false);
 for(let i=0;i<8;i++){s.era=i;const opts=MEMOS[i].options;
   assert(issueDirective(s,{kind:'memo',era:i,id:opts[0].id}));assert.equal(issueDirective(s,{kind:'memo',era:i,id:opts[1].id}),false);}
 const a=readStrategy(JSON.parse(JSON.stringify(s.strategy)));assert.deepEqual(a,s.strategy);
 const bad=readStrategy({choices:{'0':'bogus'},queue:[1e30,-10,'A',NaN],deal:{sector:'X','expires':1}});
 assert.deepEqual(bad.queue,[12,0,0,0]);assert.deepEqual(bad.choices,{});assert.equal(bad.deal,null);
}
{
 const a=fresh(),b=fresh();a.slopPerSec=b.slopPerSec=0;
 addBatch(a,9);addBatch(b,9);a.heat=b.heat=92;
 issueDirective(b,{kind:'focus',station:2});
 a.ingest=b.ingest='bot_loop'; // Earlier human lots keep their source across a retune.
 for(let i=0;i<80;i++){stepFloor(a,.125);stepFloor(b,.125)}
 assert(b.strategy.shipped>a.strategy.shipped+.3);eq(b.strategy.shipped+b.strategy.queue.reduce((x,y)=>x+y,0),9);
 assert(b.strategy.receipts>a.strategy.receipts);assert(a.strategy.readers>0);eq(a.strategy.machineLots,0);
}
{
 const s=fresh();s.generators={wrapper:2,intern:3};recomputeDerived(s);const snapshot=JSON.stringify(s),p=projectRelic(s,'ghost_kitchen');
 assert.equal(JSON.stringify(s),snapshot);assert(p.room>0);assert(p.bots<1&&p.hardware>1);
 s.relicDraftQueue=[['ghost_kitchen']];pickRelic(s,'ghost_kitchen');eq(s.computeCap-s.computeUsed,JSON.parse(snapshot).computeCap-JSON.parse(snapshot).computeUsed+p.room);
 const local=fresh();local.era=3;const sector='Sponsors' as const,owner=sectorOwner(local,sector);local.cred=60;
 assert.equal(issueDirective(local,{kind:'deal',sector,owner:'pedant'}),false);const cost=dealCost(local,sector),base=strategyFactors(local).revenue;
 assert(issueDirective(local,{kind:'deal',sector,owner}));eq(local.cred,60-cost);assert(strategyFactors(local).revenue>base);
 assert.equal(issueDirective(local,{kind:'deal',sector,owner}),false);local.playTimeSec+=46;stepFloor(local,.1);eq(strategyFactors(local).revenue,base);
}
for(const route of ROUTES){
 // No currency, generators or eligibility are injected. Use only player actions and the real clock.
 const s=fresh(); const user=route.id==='unplug', machine=route.id==='become_bot';
 const strat=user?['flash','letters','lease','union','coop','archive','commons','handover']:machine?['belt','ads','lease','outsourcing','coop','mirror','license','autopilot']:['bench','ads','skeleton','outsourcing','board','mirror','license','autopilot'];
 assert(!routeProgress(s,route.id).ready);
 for(let tick=0;tick<60*40*4&&!routeProgress(s,route.id).ready;tick++){
   if(s.relicDraftQueue.length){pickRelic(s,s.relicDraftQueue[0][0]);continue}
   if(s.miniGame.type==='apology')tapApologyStep(s);
   if(s.miniGame.type==='vc_bingo'){const k=[0,1,2,3].find(i=>!(s.miniGame as any).hit.includes(i));if(k!==undefined)hitVCBuzzword(s,k);}
   if(s.miniGame.type==='mutiny')resolveMutiny(s,user?'revshare':'acquired');
   // Other minigames time out naturally, never dismiss via a state write.
   if(s.miniGame.type==='none'){
     for(let era=0;era<=s.era;era++) if(!s.strategy.choices[era])issueDirective(s,{kind:'memo',era,id:strat[era]});
     if(tick%4===0){clickGenerate(s);if(user){const p=s.feed.find(p=>!p.isFactChecked);if(p)postInteraction(s,p.id,'fact')}}
     if(s.era>=2&&tick%12===0)setPipeline(s,{ingest:machine?'bot_loop':'humans',outlet:user?'adsense':'pdf997'});
     if(s.era>=3&&tick%36===0){const sector=user?'Feed':machine?'Compute':'Sponsors';issueDirective(s,{kind:'deal',sector,owner:sectorOwner(s,sector)})}
     if(tick%4===0){
       if(s.era>=1)for(const u of UPGRADES)if(u.era<=s.era&&(!u.requiresGen||s.generators[u.requiresGen])&&!s.upgrades[u.id])buyUpgrade(s,u.id);
       if(s.era>=4)for(const p of PLATFORMS)if(!s.platforms[p.id]&&s.mrr>=p.costMrr)acquirePlatform(s,p.id,'gutted');
       for(const g of GENERATORS)if(g.era<=s.era+1&&(!g.isComputeInfra||s.computeUsed>.6*s.computeCap))buyGenerator(s,g.id);
     }
   }
   stepSimulation(s,.25);
 }
 const p=routeProgress(s,route.id);assert(p.ready,`${route.id}: era ${s.era}, ${p.count}/${route.goal}`);
 triggerEnding(s,route.id);assert.equal(s.ending,route.id);const m=JSON.stringify(s.meta);triggerEnding(s,route.id);assert.equal(JSON.stringify(s.meta),m);
 const next=startNewRun(s,'anon','prime','NEXT');assert.equal(next.strategy.receipts,0);assert.deepEqual(next.strategy.choices,{});assert(next.meta.endingsSeen.includes(route.id));
 console.log(`✓ Fresh-state ${route.id}: era ${s.era} at ${s.playTimeSec.toFixed(2)}s engine time · target ${Math.floor(p.count)}/${route.goal}; ending and next-run persistence OK.`);
}
const legacy=hydrateState({era:7,dir:99.99,needsClassPick:false});assert(legacy.strategy.legacy&&routeProgress(legacy,'unplug').ready);
console.log('✓ Shipping conserves lots; bottleneck relief improves throughput; age gates, negotiations, persistence, immutable draft projections and actual costs pass.');
