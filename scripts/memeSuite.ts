import assert from 'node:assert/strict';
import { createInitialState, hydrateState } from '../src/game/engine';
import { postMeme, currentTrend, currentFlash, FLASH_PERIOD, findMemeSource, memeShareText, readPostedMeme } from '../src/game/memes';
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
