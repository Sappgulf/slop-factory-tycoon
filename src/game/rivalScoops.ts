import type { GameState } from './types';
export type ScoopMove = 'print'|'verify'|'sell';
export interface ScoopLedger {choices:ScoopMove[]; nextTime:number; nextClicks:number}
export interface Scoop { id:string; handle:string; subject:string; tip:string; headline:string; results:Record<ScoopMove,string> }
export const CASES:readonly Scoop[]=[
  {id:'printer',handle:'@toner_insider',subject:'The printer with a tip jar',tip:'Your intern found a tip screen on the break-room printer. The three buttons say 18%, 22%, and Paper Jam.',
    headline:'Office Printer Becomes First Coworker to Ask for a Living Wage',
    results:{
      print:'We ran the photo before Toner Insider could add a watermark. Someone tipped two staples. The printer has asked for cash.',
      verify:'Update: it was a tablet taped to the printer. The intern who owns the tablet has declined to return the staples.',
      sell:'Toner Insider bought the photo and left the tip at zero. The printer will remember this.',}},
  {id:'pigeon',handle:'@seed_round_daily',subject:'The pigeon on payroll',tip:'Your payroll export shows one pigeon receiving a senior engineer’s salary. It has never missed standup.',
    headline:'Local Founder Replaces Engineering Lead With Bird, Sees No Drop in Meetings',
    results:{
      print:'Our pigeon payroll exclusive is up. Three recruiters have already asked if the pigeon is open to relocating.',
      verify:'We checked the payroll file. PIGEON is the office Wi-Fi printer. The actual bird is an unpaid contractor.',
      sell:'Seed Round Daily bought the pigeon exclusive. Their photographer got a signature, a footprint, and most of a sandwich.',}},
  {id:'fridge',handle:'@subscription_weekly',subject:'Milk behind a paywall',tip:'Your office fridge locked the milk behind a free trial. The terms say the cow renews automatically.',
    headline:'Dairy Startup Discovers Recurring Cream',
    results:{
      print:'We leaked the fridge pricing. The free tier lets you hear the milk. To smell it, contact Sales.',
      verify:'We tested “cancel anytime.” It opens a second, smaller fridge. Behind it sits the same warm carton.',
      sell:'Subscription Weekly bought the milk story and published only the first sip. The rest is for carton holders.',}},
];
export const MOVES:readonly ScoopMove[]=['print','verify','sell'];
export const MOVE_LABEL:Record<ScoopMove,string>={print:'Beat to print',verify:'Fact-check',sell:'Sell rights'};
export const COPY_PAY=24, HEAT=7, CRED=6, READERS=3, CASH=18, BYLINE=2;
const WAIT=45, POSTS=4;
function valid(x:unknown):x is ScoopMove{return x==='print'||x==='verify'||x==='sell'}
function finite(v:unknown,fallback:number){return typeof v==='number'&&Number.isFinite(v)&&v>=0?v:fallback}
export function readScoopLedger(raw?:unknown):ScoopLedger{
 const r=raw&&typeof raw==='object'?raw as Partial<ScoopLedger>:{};
 const choices:ScoopMove[]=[];
 if(Array.isArray(r.choices))for(const c of r.choices.slice(0,CASES.length)){if(!valid(c))break;choices.push(c)}
 return {choices,nextTime:finite(r.nextTime,0),nextClicks:Math.max(POSTS,Math.ceil(finite(r.nextClicks,POSTS)))};
}
export function currentScoop(s:GameState):Scoop|null{
 const l=s.postPlay.scoops;
 if(s.daily||s.needsClassPick||s.ending||s.playTimeSec<l.nextTime||s.clicks<l.nextClicks)return null;
 return CASES[l.choices.length]??null;
}
export function scoopLocked(s:GameState){return !!s.activeModal||s.miniGame.type!=='none'||s.relicDraftQueue.length>0}
export function resolveScoop(s:GameState,id:string,move:ScoopMove){
 const offer=currentScoop(s);
 if(!offer||offer.id!==id||!valid(move)||scoopLocked(s)||(move==='sell'&&s.cred<BYLINE))return false;
 const prev=s.postPlay.scoops;
 // Replace, don't mutate, so existing render snapshots keep their original case ID.
 s.postPlay.scoops={choices:[...prev.choices,move],nextTime:s.playTimeSec+WAIT,nextClicks:s.clicks+POSTS};
 if(move==='print'){s.slop+=COPY_PAY;s.totalSlop+=COPY_PAY;s.meta.lifetimeSlop+=COPY_PAY;s.heat=Math.min(100,s.heat+HEAT)}
 else if(move==='verify'){s.cred+=CRED;s.strategy.readers+=READERS}
 else{s.mrr+=CASH;s.strategy.receipts+=CASH;s.cred-=BYLINE}
 s.feed.unshift({id:'scoop_'+offer.id,handle:move==='sell'?offer.handle:'@your_newsdesk',tag:move==='print'?'FIRST EDITION':move==='verify'?'CORRECTION':'SYNDICATED',avatar:'✎',text:offer.results[move],likes:4,timestamp:Date.now(),createdAt:s.playTimeSec,tone:move==='print'?'rage':move==='sell'?'grindset':'wholesome',replies:[]});
 if(s.feed.length>42)s.feed.length=42;
 return true;
}
