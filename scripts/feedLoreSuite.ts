import assert from 'node:assert/strict';
import { clickGenerate, createDailyRun, createInitialState, hydrateState, postInteraction, resolveDM, stepSimulation } from '../src/game/engine';
import { spawnDM, spawnFeedPost } from '../src/game/feedGenerator';
import { EDITORIAL_DMS } from '../src/game/data/feedContent';
import { postMeme } from '../src/game/memes';
import { eggTapeStep, isActiveEggPost, type EggChoice } from '../src/game/data/eggStory';
import { FEED_STORIES } from '../src/game/data/feedLore';
import type { GameState } from '../src/game/types';

const boot = (seed = 'EGG-JPEG') => createInitialState(undefined,{ seed, skipClassPick:true });
const publish = (s: GameState) => { const p=spawnFeedPost(s); s.feed.unshift(p); return p; };

{
  const s=boot();
  for (let i=0;i<5;i++) clickGenerate(s);
  const original=s.feed.find(p=>p.tag==='THREAD');
  assert.equal(original?.handle, '@egg_jpeg');
  assert.deepEqual(original?.replies.map(r=>r.revealed),[false,false,false]);
  for(let i=0;i<5;i++) stepSimulation(s,.25);
  assert.deepEqual(original?.replies.map(r=>r.revealed),[true,false,false]);
  const readers=s.strategy.readers;
  postInteraction(s,original!.id,'fact');
  assert.equal(s.strategy.readers,readers+2,'fact-check is a real capped gameplay action');
  const saved=hydrateState(JSON.parse(JSON.stringify(s)));
  assert.equal(saved.memeDesk.eggTape?.[0],'fact');
  assert.match(saved.feed.find(x=>eggTapeStep(x)===1)!.text,/found that the egg already existed/);
  assert.notEqual(eggTapeStep(publish(saved)),1,'cannot print the same chapter again on refresh');
}

const actions=['amplify','remix','fact'] as const;
const run = (s:GameState, id:string, action:EggChoice) => {
  if(action==='remix') {
    s.playTimeSec+=8; s.strategy.queue[0]=0; s.strategy.queue[3]=0;
    return postMeme(s,id,'deepfried');
  }
  postInteraction(s,id,action);
};
for (const action of actions) {
  let s=boot();
  s.slopPerClick=90_000;
  publish(s);
  const variants=new Set<string>();
  // At each chapter independently, all three actions lead to authored alternatives.
  for(let step=0;step<4;step++){
    const options=new Set<string>();
    const baseline=JSON.stringify(s);
    for(const choice of actions){
      const tmp=hydrateState(JSON.parse(baseline));
      const id=tmp.feed.find(p=>isActiveEggPost(tmp,p))!.id;
      const [slop,cred,readers]=[tmp.slop,tmp.cred,tmp.strategy.readers];
      run(tmp,id,choice);
      assert.equal(tmp.slop-slop,choice==='amplify'?12:choice==='remix'?10:0);
      assert.equal(tmp.cred-cred,choice==='fact'?5:choice==='remix'?4:0);
      assert.equal(tmp.strategy.readers-readers,choice==='fact'?2:0);
      const next=tmp.feed.find(p=>eggTapeStep(p)===step+1)!;
      assert(next && next.text, 'follow-up appears immediately');
      options.add(next.text);
      const after=[tmp.slop,tmp.cred,tmp.strategy.readers];
      postInteraction(tmp,id,'amplify');
      postInteraction(tmp,id,'fact');
      assert(!postMeme(tmp,id,'deepfried'));
      assert.deepEqual([tmp.slop,tmp.cred,tmp.strategy.readers],after,'chosen topic never pays twice');
      if(choice===action){s=hydrateState(JSON.parse(JSON.stringify(tmp)));variants.add(next.tag);}
    }
    assert.equal(options.size,3,'each move changes what gets posted');
  }
  assert.deepEqual([...variants],['STARTUP','COMMUNITY NOTE','PAID COURSE','AFTERWORD']);
  assert.deepEqual(s.memeDesk.eggTape,[action,action,action,action]);
  s.feed=[];
  for(let j=0;j<20;j++)assert.equal(eggTapeStep(publish(s)),null, 'completed saga cannot restart if posts scroll off');
}
{
  const s=boot();
  const p=publish(s);
  s.strategy.queue[0]=12;
  assert(!postMeme(s,p.id,'receipts'));
  assert(isActiveEggPost(s,p),'failed print does not select an outcome');
  postInteraction(s,p.id,'amplify');
  s.feed=[];
  assert.equal(eggTapeStep(publish(s)),1,'scrolling out of a live chapter can recover that chapter');
}
{
  const a=boot('same clock'), b=boot('same clock');
  a.era=b.era=7;
  a.playTimeSec=b.playTimeSec=77;
  a.feed=b.feed=[];
  const normalize=(s:GameState) => Array.from({length:30},()=> {
    const p=spawnFeedPost(s,{forceMeta:true});
    return [p.handle,p.text,p.likes,p.replies.map(r=>r.text)];
  });
  const earlier=normalize(a);
  assert.deepEqual(earlier,normalize(b));
  assert(earlier.some(p=>String(p[1]).includes('3:48 AM')), 'Meta clock uses play time, not the system clock');
}
{
  const s=boot('dispatch');
  s.era=3;
  s.strategy.operations.incident={endsAt:20, pressure:100, shed:false};
  const p=publish(s);
  assert.equal(p.handle,'@floor_worker_2');
  assert.equal(p.tag,'LIVE');
  assert.notEqual(publish(s).handle,p.handle);
  s.strategy.operations.incident=null;
  s.strategy.operations.poach={owner:'grifter',until:34};
  assert.equal(publish(s).handle,'@sponsors_out_of_office');
}
{
  const s=createDailyRun('CURSE-2026-12-20')!;
  s.era=7;
  for(let i=0;i<15;i++){
    const dm=spawnDM(s);
    assert(!EDITORIAL_DMS.some(t=>t.subject===dm.subject&&t.investor),'no investor message in no-investors daily');
    if(i<EDITORIAL_DMS.filter(t=>!t.investor).length) assert(s.dms.every(d=>d.subject!==dm.subject),'inbox samples all before repeats');
    s.dms.unshift(dm);
  }
}
{
  const s=boot('inbox leak');
  s.era=1;
  const t=EDITORIAL_DMS.find(x=>x.subject==='Give the garden club its tomato back')!;
  s.dms.push({...t,id:'editorial-tomato',read:false,resolved:false});
  resolveDM(s,'editorial-tomato','B');
  let leak=null as ReturnType<typeof spawnFeedPost>|null;
  for(let i=0;i<30&&!leak;i++) {
    const post=publish(s);
    if(post.tag==='LEAK') leak=post;
  }
  assert(leak);
  assert.match(leak.text,/has its tomato back/);
}

for(const action of ['amplify','fact','ratio'] as const){
  const s=boot('non-egg thread');
  s.era=2;
  const base=FEED_STORIES[0];
  const post={...spawnFeedPost(s,{customHandle:base.handle,customText:base.text}),tag:'THREAD'};
  s.feed.unshift(post);
  postInteraction(s,post.id,action);
  assert.equal(publish(s).text,base.followup[action]);
}

for(const story of FEED_STORIES) {
  for(const reaction of ['fact','amplify','ratio'] as const) assert(story.followup[reaction]);
  assert(story.replies.length>=2);
}
console.log('✓ Editorial threads, delayed replies, player-specific reactions, seed determinism, dispatch posts, DM leaks, and no-investor inbox.');
