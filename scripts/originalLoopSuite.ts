import assert from 'node:assert/strict';
import { clickGenerate, createInitialState, buyGenerator, hydrateState, postInteraction } from '../src/game/engine';
import { stationRates, stepFloor, recommendedCrew } from '../src/game/strategy';
import { headlineReady, postProfile } from '../src/game/postPlay';
const fresh=()=>createInitialState(undefined,{seed:'IN-PLACE',skipClassPick:true});

{
 const linkedin=fresh(),rage=fresh(),breaking=fresh();
 rage.contentMode='rage';breaking.contentMode='breaking';
 const start=linkedin.mrr;assert(headlineReady(breaking));
 clickGenerate(linkedin);clickGenerate(rage);clickGenerate(breaking);
 assert(linkedin.mrr-start>rage.mrr-start);
 assert(rage.slop>linkedin.slop&&rage.heat>linkedin.heat);
 assert(breaking.mrr>linkedin.mrr&&!headlineReady(breaking));
 const reload=hydrateState(JSON.parse(JSON.stringify(breaking)));
 assert(!headlineReady(reload));
 assert.equal(postProfile(reload).name,'BREAKING');
}
{
 const s=fresh();s.slop=1000;
 assert(buyGenerator(s,'intern'));assert(s.feed.some(p=>p.tag==='FIRST HIRE'));
 const prior=s.feed.length;assert(buyGenerator(s,'intern'));assert.equal(s.feed.length,prior);
 const normal=stationRates(s)[2];assert(buyGenerator(s,'day1_bot'));assert(stationRates(s)[2]>normal);
 s.strategy.queue=[11,12,12,4];
 assert.equal(recommendedCrew(s),2);
}
{
 const s=fresh();s.strategy.queue[3]=2;for(let i=0;i<8;i++)stepFloor(s,.25);
 assert(s.postPlay.firstFreightPaid);
 assert(s.feed.some(p=>p.tag==='FIRST SHIPMENT'));
}
{
 const s=fresh();s.contentMode='aita';
 for(let i=0;i<12&&!s.feed.some(p=>p.isAitaDebate);i++)clickGenerate(s);
 const debate=s.feed.find(p=>p.isAitaDebate);assert(debate);
 const cred=s.cred;
 postInteraction(s,debate.id,'amplify');
 assert.equal(s.cred,cred+4);
 postInteraction(s,debate.id,'amplify');assert.equal(s.cred,cred+4);
}
console.log('✓ Original loop: mode tradeoffs, hires, first shipment, and queue guidance');
