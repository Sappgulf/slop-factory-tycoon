import type { FeedPost, GameState } from './types';
import { hashSeed } from './rng';
import { addBatch } from './strategy';

export const MEMES = {
  receipts: {
    name:'Spreadsheet Cat', label:'RECEIPTS', badge:'SOURCE: TRUST ME (VERIFIED)',
    captions:['SOURCE: TAB 47', 'I HAVE A CELL FOR THAT'],
    response:'Three human-sourced lots go through review. Clean shipments can fill rush orders.',
    ink:'#243a38',
  },
  deepfried: {
    name:'The Outrage Button', label:'DEEP FRY', badge:'SCREENSHOT OF A SCREENSHOT',
    captions:['REASONABLE RESPONSE', 'NORMAL WEBSITE, NORMAL DAY'],
    response:'Instant Slop and two unreviewed lots sent to the dock. +8 Heat. They don’t count for rush orders.',
    ink:'#992c43',
  },
  loop: {
    name:'The Reply Loop', label:'BOT LOOP', badge:'3 BOTS IN A TRENCH COAT',
    captions:['GREAT THREAD, ME', 'CITATION: MY ALT'],
    response:'Three machine-sourced lots enter review. Clean shipments count toward the machine ending.',
    ink:'#383677',
  },
} as const;
export type MemeKind = keyof typeof MEMES;
export type PostedMeme = { kind:MemeKind; caption:0|1; quote:string; handle:string; trend:boolean };
export type MemeDeskState = { published:number; trendHits:number; nextAt:number; archive:PostedMeme[] };
const kinds=Object.keys(MEMES) as MemeKind[];
const finite = (x:unknown) => typeof x==='number' && Number.isFinite(x) && x>=0 ? x : 0;
export function readMemeDesk(raw?:Partial<MemeDeskState>|null):MemeDeskState {
  return {published:Math.floor(finite(raw?.published)),trendHits:Math.floor(finite(raw?.trendHits)),nextAt:finite(raw?.nextAt),
    archive:Array.isArray(raw?.archive) ? raw.archive.slice(0,12).map(readPostedMeme).filter((x):x is PostedMeme=>!!x) : [],
  };
}
export function readPostedMeme(raw?:Partial<PostedMeme>|null):PostedMeme|undefined {
  if (!raw?.kind || !kinds.includes(raw.kind) || typeof raw.quote!=='string' || typeof raw.handle!=='string') return undefined;
  return {kind:raw.kind,caption:raw.caption===1?1:0,quote:raw.quote.slice(0,160),handle:raw.handle.slice(0,80),trend:raw.trend===true};
}
export const FLASH_PERIOD=36;
const FLASHES = [
  { headline:'PDF discovered to be 1 page', sub:'Page 1 reads “diversify your attention.” Course price unchanged.' },
  { headline:'Website adds “Continue without an account”', sub:'Button opens the account page. Team calls it a softer landing.' },
  { headline:'Local bot cites itself as independent source', sub:'Its second source is a cropped screenshot of the first.' },
  { headline:'Pinned apology now accepts preorders', sub:'The deluxe edition includes accountability in a separate PDF.' },
  { headline:'Entire comments section is one guy', sub:'He thanks all 19 accounts for holding space.' },
  { headline:'A human puts “I don’t know” in a reply', sub:'Moderators are investigating the novel file format.' },
  { headline:'Seven tabs ask if you’d like to leave', sub:'An eighth tab is writing a LinkedIn post about your departure.' },
] as const;
// Presentation gets its own seed stream; looking at a trend never rerolls the simulation.
export function currentTrend(s:GameState) {
  const slot=Math.floor(s.playTimeSec/FLASH_PERIOD);
  return {kind:kinds[(hashSeed(s.seed+'-meme-desk')%kinds.length+slot)%kinds.length],left:Math.ceil((slot+1)*FLASH_PERIOD-s.playTimeSec)};
}
export function currentFlash(s:GameState) {
  const slot=Math.floor(s.playTimeSec/FLASH_PERIOD);
  return FLASHES[(hashSeed(s.seed+'-wire')%FLASHES.length+slot)%FLASHES.length];
}

export function memeLots(s:GameState,kind:MemeKind){return (kind==='deepfried'?2:3)+Number(currentTrend(s).kind===kind)}

export function memeGate(s:GameState,p:FeedPost|undefined,kind:MemeKind):string|null {
  if (!p || p.meme || p.wasRemixed) return 'Pick an unremixed source post.';
  if (s.needsClassPick || s.ending || s.daily?.result || s.activeModal || s.miniGame.type!=='none' || s.relicDraftQueue.length) return 'Finish the open game prompt first.';
  if (s.memeDesk.nextAt>s.playTimeSec) return `Press cools down in ${Math.ceil(s.memeDesk.nextAt-s.playTimeSec)}s.`;
  if ((kind==='deepfried'?s.strategy.queue[3]:s.strategy.queue[0])+memeLots(s,kind)>12+1e-8) return kind==='deepfried'?'The freight dock is full.':'Intake is full. Let the belt move.';
  return null;
}

export function memeShareText(m:PostedMeme):string {
  return `SLOP FORUMS / ${MEMES[m.kind].name}\n${MEMES[m.kind].captions[m.caption]}\n> ${m.quote}\nFiled under: ${MEMES[m.kind].badge}`;
}

export function postMeme(s:GameState, id:string, kind:MemeKind, caption:0|1=0):boolean {
  if(!kinds.includes(kind)||(caption!==0&&caption!==1)) return false;
  const source=s.feed.find(p=>p.id===id);
  if(!source||memeGate(s,source,kind))return false;
  const trend=currentTrend(s).kind===kind;
  const count=memeLots(s,kind);
  if(kind==='deepfried'){
    const n=Math.min(12-s.strategy.queue[3],count);
    s.strategy.queue[3]+=n;
    s.strategy.operations.dirtyAtDock+=n;
    s.heat=Math.min(100,s.heat+8);
    const slop=Math.max(10,s.slopPerClick*3);
    s.slop+=slop;s.totalSlop+=slop;s.meta.lifetimeSlop+=slop;
  }else{
    addBatch(s,count,kind==='receipts'?'humans':'bot_loop');
    if(kind==='receipts')s.heat=Math.max(0,s.heat-2);
  }
  source.wasRemixed=true;
  s.memeDesk.published++;
  s.memeDesk.trendHits+=Number(trend);
  s.memeDesk.nextAt=s.playTimeSec+7;
  const data:PostedMeme={kind,caption,quote:source.text.slice(0,160),handle:source.handle,trend};
  s.memeDesk.archive.unshift(data);
  s.memeDesk.archive.length=Math.min(12,s.memeDesk.archive.length);
  s.feed.unshift({
    id:`meme_${s.memeDesk.published}_${source.id}`,handle:'@you_from_the_factory',avatar:'🗞',
    text:MEMES[kind].captions[caption],tag:trend?'ON TREND':'REMIXED',meme:data,likes:trend?64:24,replies:[],
    timestamp:Date.now(),createdAt:s.playTimeSec,tone:kind==='deepfried'?'rage':kind==='loop'?'brainrot':'wholesome',
  });
  if(s.feed.length>42)s.feed.length=42;
  return true;
}
