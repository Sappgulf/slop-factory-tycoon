import assert from 'node:assert/strict';
import { createInitialState, createDailyRun } from '../src/game/engine';
import { readStrategy, issueDirective, stepFloor } from '../src/game/strategy';
import { todayCode } from '../src/game/challenges';
import { crewJobOffer, CREW_JOBS } from '../src/game/crewJobs';

const fresh=()=>{
  const s=createInitialState(undefined,{skipClassPick:true,seed:'CREW-TEST'});
  s.era=1;s.strategy.queue=[10,10,10,0];s.slopPerSec=0;
  return s;
};
const s=fresh(), preview=crewJobOffer(s)!;
assert.equal(preview.name,CREW_JOBS[0].name);
assert.deepEqual(readStrategy({queue:[1,2,3,4]}).crewJobs,s.strategy.crewJobs);
const start={kind:'crew-start',sequence:0} as const;
assert.equal(issueDirective(createInitialState(),start),false);
const daily=createDailyRun(todayCode(new Date('2026-12-19T12:00:00Z')))!;daily.era=2;
assert.equal(crewJobOffer(daily),null);
assert.equal(issueDirective(daily,start),false);
assert(issueDirective(s,start));
assert.equal(issueDirective(s,start),false);
assert.equal(s.strategy.focus,null,'starting does not move crew');
stepFloor(s,.25);
assert.equal(s.strategy.crewJobs.active?.lots,0,'ordinary work does not count');
issueDirective(s,{kind:'focus',station:0});stepFloor(s,.25);
assert.equal(s.strategy.crewJobs.active?.lots,0,'wrong assignment does not count');
issueDirective(s,{kind:'focus',station:1});
for(let i=0;i<25 && s.strategy.crewJobs.active?.step===0;i++)stepFloor(s,.25);
assert.equal(s.strategy.crewJobs.active?.step,1);
const mid=s.strategy.crewJobs;
s.strategy=readStrategy(JSON.parse(JSON.stringify(s.strategy)));
assert.deepEqual(s.strategy.crewJobs,mid,'active job round trips');
assert.equal(issueDirective(s,start),false);
const oldCred=s.cred;
s.activeModal='settings';
issueDirective(s,{kind:'focus',station:3});stepFloor(s,.25);
assert.equal(s.strategy.crewJobs.active?.lots,0,'forced prompt cannot credit progress');
s.activeModal=null;
s.strategy.queue[3]=8;s.strategy.operations.dirtyAtDock=8;
stepFloor(s,.25);
assert.equal(s.strategy.crewJobs.active?.lots,0,'dirty-only shipping does not count');
s.strategy.queue[3]=8;s.strategy.operations.dirtyAtDock=0;
for(let i=0;i<30 && s.strategy.crewJobs.active;i++)stepFloor(s,.25);
assert.equal(s.strategy.crewJobs.active,null);
assert.equal(s.cred,oldCred+CREW_JOBS[0].cred);
assert.equal(s.strategy.crewJobs.last?.result,'complete');
for(let i=0;i<12;i++)stepFloor(s,.25);
assert.equal(s.cred,oldCred+CREW_JOBS[0].cred,'award paid exactly once');
assert.equal(crewJobOffer(s),null,'cooldown before a new job');
s.playTimeSec=100;
assert.equal(crewJobOffer(s)?.name,CREW_JOBS[1].name);
assert.equal(issueDirective(s,start),false,'stale offer cannot accept a new job');
assert(issueDirective(s,{kind:'crew-start',sequence:1}));
assert.equal(issueDirective(s,{kind:'crew-cancel',sequence:0}),false);
assert(issueDirective(s,{kind:'crew-cancel',sequence:1}));
assert.equal(s.strategy.crewJobs.last?.result,'cancelled');
assert.equal(s.cred,oldCred+CREW_JOBS[0].cred);
assert.equal(readStrategy({crewJobs:{sequence:-1,active:{step:9,lots:99},nextAt:Infinity}}).crewJobs.active,null);
for(const sequence of [1,2]){
 const st=fresh();
 st.strategy.crewJobs={...st.strategy.crewJobs,sequence};
 const job=crewJobOffer(st)!, startingCred=st.cred;
 assert(issueDirective(st,{kind:'crew-start',sequence}));
 for(const leg of job.legs){
  issueDirective(st,{kind:'focus',station:leg.station});
  st.strategy.queue[leg.station]=10;
  if(leg.station<3)st.strategy.queue[leg.station+1]=0;
  for(let i=0;i<80&&st.strategy.crewJobs.active&&job.legs[st.strategy.crewJobs.active.step]===leg;i++){
   stepFloor(st,.125);
  }
 }
 assert.equal(st.strategy.crewJobs.last?.result,'complete',job.name);
 assert.equal(st.cred,startingCred+job.cred);
}

console.log('✓ Crew jobs require measured station work and clean freight, persist, pay once, and stay out of Daily.');
