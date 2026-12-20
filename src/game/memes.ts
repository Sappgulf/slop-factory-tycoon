import type { FeedPost, GameState } from './types';
import { hashSeed } from './rng';
import { addBatch } from './strategy';
import { eggTapeStep, isActiveEggPost, readEggTape, resolveEggChoice, type EggChoice } from './data/eggStory';

const LEGACY_MEMES = {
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
export const MEMES = {
  receipts: {
    ...LEGACY_MEMES.receipts,
    name:'Cursed Marketplace Listing', label:'LISTING', badge:'LOCAL PICKUP ONLY',
    captions:['Works if you hold the cord.', 'No lowballs. I know what I have.'],
    ink:'#3f281e',
  },
  deepfried: {
    ...LEGACY_MEMES.deepfried,
    name:'Forum Clapback', label:'CLAPBACK', badge:'THREAD LOCKED BY MOD',
    captions:['Logged in just to be wrong.', 'Read the post. It was one sentence.'],
    ink:'#3e0f32',
  },
  loop: {
    ...LEGACY_MEMES.loop,
    name:'Fake Corporate Apology', label:'APOLOGY', badge:'RELEASE IMMEDIATELY',
    captions:['We hear you. In a separate tab.', 'We regret that this was printable.'],
    ink:'#263936',
  },
} as const;
export type MemeKind = keyof typeof MEMES;
export type PrintEdition = { kind:'frontpage'|'counter'; slot:number };
export const EDITION_LABEL = {frontpage:'Front page',counter:'Counterprint'} as const;
export type PostedMeme = { kind:MemeKind; caption:0|1; quote:string; handle:string; trend:boolean; edition?:PrintEdition['kind']; art?:'poster-v1'; sourceId?:string };
export type MemeDeskState = { published:number; trendHits:number; nextAt:number; archive:PostedMeme[]; featuredSlot:number|null; eggTape?:EggChoice[] };
const kinds=Object.keys(MEMES) as MemeKind[];
export const memeTemplate = (m:PostedMeme) => m.art==='poster-v1' ? MEMES[m.kind] : LEGACY_MEMES[m.kind];
export const originalFeedId = (id:string) => id.replace(/(?:_h\d+)+$/, '');
export function findMemeSource(s:GameState,m:PostedMeme) {
  return m.sourceId ? s.feed.find(p=>originalFeedId(p.id)===m.sourceId && p.wasRemixed
    && p.handle.slice(0,80)===m.handle && p.text.slice(0,160)===m.quote) : undefined;
}
const finite = (x:unknown) => typeof x==='number' && Number.isFinite(x) && x>=0 ? x : 0;
export function readMemeDesk(raw?:Partial<MemeDeskState>|null):MemeDeskState {
  return {published:Math.floor(finite(raw?.published)),trendHits:Math.floor(finite(raw?.trendHits)),nextAt:finite(raw?.nextAt),
    eggTape:readEggTape(raw?.eggTape),
    featuredSlot:typeof raw?.featuredSlot==='number'&&Number.isSafeInteger(raw.featuredSlot)&&raw.featuredSlot>=0?raw.featuredSlot:null,
    archive:Array.isArray(raw?.archive) ? raw.archive.slice(0,12).map(readPostedMeme).filter((x):x is PostedMeme=>!!x) : [],
  };
}
export function readPostedMeme(raw?:Partial<PostedMeme>|null):PostedMeme|undefined {
  if (!raw?.kind || !kinds.includes(raw.kind) || typeof raw.quote!=='string' || typeof raw.handle!=='string') return undefined;
  const sourceId=typeof raw.sourceId==='string' && /^[a-zA-Z0-9_:-]{1,160}$/.test(raw.sourceId) ? originalFeedId(raw.sourceId) : '';
  return {kind:raw.kind,caption:raw.caption===1?1:0,quote:raw.quote.slice(0,160),handle:raw.handle.slice(0,80),trend:raw.trend===true,
    ...(raw.art==='poster-v1'?{art:raw.art}:{}),
    ...(raw.edition==='frontpage'||raw.edition==='counter'?{edition:raw.edition}:{}),...(sourceId?{sourceId}:{})};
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
  return {slot,kind:kinds[(hashSeed(s.seed+'-meme-desk')%kinds.length+slot)%kinds.length],left:Math.ceil((slot+1)*FLASH_PERIOD-s.playTimeSec)};
}
export function currentFlash(s:GameState) {
  const slot=Math.floor(s.playTimeSec/FLASH_PERIOD);
  return FLASHES[(hashSeed(s.seed+'-wire')%FLASHES.length+slot)%FLASHES.length];
}

export function memeLots(s:GameState,kind:MemeKind){return (kind==='deepfried'?2:3)+Number(currentTrend(s).kind===kind)}

export function memeGate(s:GameState,p:FeedPost|undefined,kind:MemeKind):string|null {
  if (!p || p.meme || p.wasRemixed) return 'Pick an unremixed source post.';
  if (eggTapeStep(p)!==null && !isActiveEggPost(s,p)) return 'This chapter already has an ending.';
  if (s.needsClassPick || s.ending || s.daily?.result || s.activeModal || s.miniGame.type!=='none' || s.relicDraftQueue.length) return 'Finish the open game prompt first.';
  if (s.memeDesk.nextAt>s.playTimeSec) return `Press cools down in ${Math.ceil(s.memeDesk.nextAt-s.playTimeSec)}s.`;
  if ((kind==='deepfried'?s.strategy.queue[3]:s.strategy.queue[0])+memeLots(s,kind)>12+1e-8) return kind==='deepfried'?'The freight dock is full.':'Intake is full. Let the belt move.';
  return null;
}

export function featuredPrint(s:GameState,p:FeedPost|undefined,format:MemeKind,edition:PrintEdition) {
  const trend=currentTrend(s);
  const front=edition.kind==='frontpage';
  const label=EDITION_LABEL[edition.kind];
  const rewards=front?{cash:12,heat:6,cred:0,readers:0}:{cash:-6,heat:0,cred:2,readers:3};
  const blocked=s.daily?'Featured editions stay out of Daily.':
    s.clicks<4?'Make 4 manual posts to unlock featured editions.':
    !p||eggTapeStep(p)!==null?'Egg Tape has its own remix reward.':
    edition.slot!==trend.slot?'That trend just ended. Check the new headline.':
    s.memeDesk.featuredSlot===trend.slot?'Already featured this cycle. You can still print normally.':
    front&&format!==trend.kind?'Choose the hot format for the front page.':
    !front&&(format===trend.kind||format==='deepfried')?'Counterprint with an off-trend Listing or Apology.':
    !front&&s.mrr<6?'You need $6 to counterprint.':
    memeGate(s,p,format);
  return {label,rewards,blocked};
}

export function memeShareText(m:PostedMeme):string {
  const def=memeTemplate(m);
  return `SLOP FORUMS / ${def.name}\n${def.captions[m.caption]}\n> ${m.quote}\nFiled under: ${def.badge}${m.edition?`\nEdition: ${EDITION_LABEL[m.edition]}`:''}`;
}

export function postMeme(s:GameState, id:string, kind:MemeKind, caption:0|1=0, edition?:PrintEdition):boolean {
  if(!kinds.includes(kind)||(caption!==0&&caption!==1)) return false;
  const source=s.feed.find(p=>p.id===id);
  if(!source||memeGate(s,source,kind))return false;
  if(edition&&edition.kind!=='frontpage'&&edition.kind!=='counter')return false;
  const feature=edition?featuredPrint(s,source,kind,edition):null;
  if(feature?.blocked)return false;
  const egg=isActiveEggPost(s,source);
  const trend=currentTrend(s).kind===kind;
  const count=memeLots(s,kind);
  if(kind==='deepfried'){
    const n=Math.min(12-s.strategy.queue[3],count);
    s.strategy.queue[3]+=n;
    s.strategy.operations.dirtyAtDock+=n;
    s.heat=Math.min(100,s.heat+8);
    const slop=egg?10:Math.max(10,s.slopPerClick*3);
    s.slop+=slop;s.totalSlop+=slop;s.meta.lifetimeSlop+=slop;
  }else{
    addBatch(s,count,kind==='receipts'?'humans':'bot_loop');
    if(kind==='receipts')s.heat=Math.max(0,s.heat-2);
  }
  if(feature&&edition){
    const r=feature.rewards;
    s.memeDesk.featuredSlot=edition.slot;
    s.mrr+=r.cash;
    if(r.cash>0)s.strategy.receipts+=r.cash;
    s.heat=Math.min(100,s.heat+r.heat);
    s.cred+=r.cred;
    s.strategy.readers+=r.readers;
  }
  if(egg)resolveEggChoice(s,source,'remix');
  else source.wasRemixed=true;
  s.memeDesk.published++;
  s.memeDesk.trendHits+=Number(trend);
  s.memeDesk.nextAt=s.playTimeSec+7;
  const data:PostedMeme={kind,caption,quote:source.text.slice(0,160),handle:source.handle.slice(0,80),trend,art:'poster-v1',sourceId:originalFeedId(source.id),...(edition?{edition:edition.kind}:{})};
  s.memeDesk.archive.unshift(data);
  s.memeDesk.archive.length=Math.min(12,s.memeDesk.archive.length);
  s.feed.unshift({
    id:`meme_${s.memeDesk.published}_${source.id}`,handle:'@you_from_the_factory',avatar:'🗞',
    text:MEMES[kind].captions[caption],tag:edition?EDITION_LABEL[edition.kind].toUpperCase():trend?'ON TREND':'REMIXED',meme:data,likes:trend?64:24,replies:[],
    timestamp:Date.now(),createdAt:s.playTimeSec,tone:kind==='deepfried'?'rage':kind==='loop'?'brainrot':'wholesome',
  });
  if(s.feed.length>42)s.feed.length=42;
  return true;
}
