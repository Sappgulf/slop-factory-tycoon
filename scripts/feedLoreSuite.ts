import assert from 'node:assert/strict';
import { clickGenerate, createDailyRun, createInitialState, hydrateState, postInteraction, resolveDM, stepSimulation } from '../src/game/engine';
import { spawnDM, spawnFeedPost } from '../src/game/feedGenerator';
import { EDITORIAL_DMS } from '../src/game/data/feedContent';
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
  assert(s.strategy.readers>readers,'fact-check is a real gameplay action');
  // Complete reload before the editor sees the correction.
  const saved=hydrateState(JSON.parse(JSON.stringify(s)));
  const reaction=publish(saved);
  assert.equal(reaction.tag,'UPDATE');
  assert.equal(reaction.handle,'@egg_jpeg_edit');
  assert.match(reaction.text,/Community Note/);
  assert.notEqual(publish(saved).handle,'@egg_jpeg_edit');
}
for (const [action, word] of [['amplify','chief of staff'],['ratio','refrigerator']] as const) {
  const s=boot();
  const p=publish(s);
  postInteraction(s,p.id,action);
  assert(publish(s).text.includes(word));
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

for(const story of FEED_STORIES) {
  for(const reaction of ['fact','amplify','ratio'] as const) assert(story.followup[reaction]);
  assert(story.replies.length>=2);
}
console.log('✓ Editorial threads, delayed replies, player-specific reactions, seed determinism, dispatch posts, DM leaks, and no-investor inbox.');
