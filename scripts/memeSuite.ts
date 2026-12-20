import assert from 'node:assert/strict';
import { createInitialState, hydrateState } from '../src/game/engine';
import { postMeme, featuredPrint, currentTrend, currentFlash, FLASH_PERIOD, findMemeSource, memeShareText, readPostedMeme } from '../src/game/memes';
import { stepFloor } from '../src/game/strategy';

const fresh = () => createInitialState(undefined,{seed:'TINIEST-WEBSITE',skipClassPick:true});
{
  const s=fresh(), p=s.feed[0], q=s.strategy.queue[0];
  assert(postMeme(s,p.id,'receipts'));
  assert.equal(s.feed[0].meme?.kind,'receipts');
  assert.equal(s.feed[0].meme?.quote,p.text.slice(0,160));
  assert(s.strategy.queue[0]>q);
  assert(s.strategy.humanCargo[0]>0);
  assert(!postMeme(s,p.id,'receipts'));
  assert(!postMeme(s,s.feed[0].id,'deepfried'));
  const copy=hydrateState(JSON.parse(JSON.stringify(s)));
  assert.equal(copy.memeDesk.published,1);
  assert.equal(copy.memeDesk.archive[0].kind,'receipts');
  assert.equal(copy.feed[0].meme?.kind,'receipts');
  assert(copy.feed.find(x=>x.handle===p.handle)?.wasRemixed);
  const poster=copy.memeDesk.archive[0];
  assert.equal(poster.art,'poster-v1');
  assert.match(memeShareText(poster),/Cursed Marketplace Listing/);
  const found=findMemeSource(copy,poster);
  assert(found?.id.endsWith('_h1'));
  copy.feed.splice(1,1);
  copy.feed.push({...p,id:'unrelated_duplicate'});
  assert.equal(findMemeSource(copy,poster),undefined,'same quote in another post is not exact');
  const old=readPostedMeme({kind:'receipts',caption:1,quote:'legible',handle:'@old',trend:true})!;
  assert.equal(old.art,undefined);
  assert.equal(old.sourceId,undefined);
  assert.match(memeShareText(old),/I HAVE A CELL FOR THAT/);
  assert.match(memeShareText(old),/Spreadsheet Cat/);
}
{
  const s=fresh(),p=s.feed[0];
  assert(postMeme(s,p.id,'deepfried'));
  const dirty=s.strategy.operations.dirtyAtDock;
  assert(dirty>=2 && s.strategy.queue[3]>=dirty && s.heat>=8);
  const cred=s.strategy.readers;
  s.slopPerSec=0;
  for(let i=0;i<8;i++)stepFloor(s,.25);
  assert(s.strategy.operations.badShipped>0);
  assert.equal(s.strategy.readers,cred);
}
{
  const s=fresh(), t=currentTrend(s), f=currentFlash(s);
  assert.equal(t.kind,currentTrend(fresh()).kind);
  s.playTimeSec+=FLASH_PERIOD;
  assert.notEqual(currentFlash(s).headline,f.headline);
  s.strategy.queue[0]=12;
  assert(!postMeme(s,s.feed[0].id,'loop'));
  assert.equal(s.memeDesk.published,0);
}
console.log('✓ Meme publishing, irreversible source reuse, share text, dirty shipment, capacity and save/reload checks.');

{
 const s=fresh();
 const trend=currentTrend(s), other=trend.kind==='receipts'?'loop':'receipts';
 const edition={kind:'frontpage',slot:trend.slot} as const;
 assert.equal(featuredPrint(s,s.feed[0],trend.kind,edition)?.blocked,'Make 4 manual posts to unlock featured editions.');
 s.clicks=4;s.heat=10;
 const copy=fresh();copy.clicks=4;
 const counter={kind:'counter',slot:trend.slot} as const;
 assert(!postMeme(copy,copy.feed[0].id,trend.kind,0,counter),'cannot counter the trend with the hot format');
 assert(!postMeme(s,s.feed[0].id,other,0,edition),'cannot front-page an off-trend format');
 const original={mrr:s.mrr,heat:s.heat,receipts:s.strategy.receipts};
 const destination=trend.kind==='deepfried'?3:0;
 s.strategy.queue[destination]=12;
 assert(!postMeme(s,s.feed[0].id,trend.kind,0,edition),'full line does not charge or spend the slot');
 assert.equal(s.mrr,original.mrr);
 s.strategy.queue[destination]=0;
 assert(postMeme(s,s.feed[0].id,trend.kind,0,edition));
 assert.equal(s.mrr,original.mrr+12);
 assert.equal(s.strategy.receipts,original.receipts+12);
 assert.equal(s.heat,original.heat+6+(trend.kind==='deepfried'?8:trend.kind==='receipts'?-2:0));
 assert.equal(s.feed[0].meme?.edition,'frontpage');
 assert.match(memeShareText(s.memeDesk.archive[0]),/Front page/);
 const restored=hydrateState(JSON.parse(JSON.stringify(s)));
 restored.playTimeSec=8;
 const newSource={...fresh().feed[0],id:'alternate_source'};
 restored.feed.unshift(newSource);
 assert.equal(restored.memeDesk.archive[0].edition,'frontpage');
 assert(!postMeme(restored,newSource.id,other,0,counter),'one featured print shared across approaches after reload');
 assert(postMeme(restored,newSource.id,other,0),'standard prints remain available');

 copy.mrr=10;
 const base={cred:copy.cred,readers:copy.strategy.readers};
 assert(postMeme(copy,copy.feed[0].id,other,0,counter));
 assert.equal(copy.mrr,4);
 assert.equal(copy.cred,base.cred+2);
 assert.equal(copy.strategy.readers,base.readers+3);
 assert.equal(copy.memeDesk.archive[0].edition,'counter');

 const stale=fresh();stale.clicks=4;stale.playTimeSec=FLASH_PERIOD;
 assert(!postMeme(stale,stale.feed[0].id,currentTrend(stale).kind,0,edition));
 stale.daily={code:'CURSE-2026-12-19',result:null};
 assert(!postMeme(stale,stale.feed[0].id,currentTrend(stale).kind,0,{kind:'frontpage',slot:currentTrend(stale).slot}));
}
console.log('✓ Featured editions are optional, revalidate the trend, retain their label, and pay only once per cycle.');
