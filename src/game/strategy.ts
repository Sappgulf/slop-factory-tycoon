import { readerCreditFactor } from './pipeline';
import { creditCrewWork, issueCrewJob, readCrewJobs, type CrewCommand, type CrewJobs } from './crewJobs';
import { housePost } from './postPlay';
import { fmtMoney } from './format';
import { bookShipment, freshOperations, operationsFactor, readOperations, rivalCost, tickOperations, type Operations } from './operations';
// Fulfilment is a second, finite production line. Base idle income is not put at risk.
import type { EndingType, FactionId, GameState } from './types';
import { FACTIONS } from './data/factions';

export const STATIONS = ['Ingest', 'Generate', 'Moderate', 'Ship'] as const;
export type Station = 0|1|2|3;
export const SECTORS = ['Feed', 'Sponsors', 'Compute'] as const;
export type Sector = typeof SECTORS[number];
export type Strategy = {
  v: 1; legacy: boolean; focus: Station | null; queue: number[]; humanCargo: number[]; machineCargo: number[]; sponsored: boolean; shipped: number;
  receipts: number; readers: number; machineLots: number; choices: Record<string,string>;
  operations: Operations;
  crewJobs: CrewJobs;
  deal: null | { sector: Sector; owner: FactionId; expires: number };
};
export function freshStrategy(legacy=false): Strategy {
  return {v:1,legacy,focus:null,queue:[0,0,0,0],humanCargo:[0,0,0,0],machineCargo:[0,0,0,0],sponsored:false,shipped:0,receipts:0,readers:0,machineLots:0,choices:{},operations:freshOperations(),crewJobs:readCrewJobs(null),deal:null};
}
type Terms = Partial<{output:number; revenue:number; click:number; heat:number; cap:number; bots:number; infra:number; readers:number; machine:number; speed:number}>;
type Option = {id:string; title:string; terms:Terms; note:string};
const o=(id:string,title:string,terms:Terms,note:string):Option=>({id,title,terms,note});
export const MEMOS: {title:string; prompt:string; options:Option[]}[] = [
  {title:'First shift',prompt:'One desk. One power socket. What goes on it?',options:[
    o('bench','Recruit a bot',{bots:.78,click:.88},'Bots cost 22% less; manual posts lose 12%.'),
    o('belt','Wire the belt',{speed:1.5,cap:8,revenue:.9},'Belts run 50% faster and +8 compute; passive revenue −10%.'),
    o('flash','Chase a hit',{click:1.5,output:.9},'Manual posts +50%; bot output −10%.')]},
  {title:'First audience',prompt:'Two buyers want your first edition.',options:[
    o('letters','Print reader letters',{readers:2,revenue:.9},'Twice the reader credit; passive revenue −10%.'),
    o('ads','Sell the margin',{revenue:1.25,readers:.75},'Passive revenue +25%; reader credit −25%.')]},
  {title:'Night shift',prompt:'Keep the machinery running after midnight?',options:[
    o('lease','Lease a server',{cap:20,infra:1.12},'+20 compute now; future hardware costs 12% more.'),
    o('skeleton','Run a skeleton crew',{bots:.86,speed:.92},'Bots cost 14% less; line capacity −8%.')]},
  {title:'The walkout',prompt:'The reply writers left a contract under the punch clock.',options:[
    o('union','Sign the union card',{heat:-.22,readers:1.5,revenue:.86},'Cool 0.22 heat/s, +50% reader credit; share 14% of passive revenue.'),
    o('outsourcing','Outsource replies',{output:1.24,heat:.18},'Bot output +24%; +0.18 heat/s.')]},
  {title:'The buyout',prompt:'Two offers on the back of the same napkin.',options:[
    o('board','Invite a board seat',{revenue:1.4,bots:1.18},'Passive revenue +40%; new bots cost 18% more.'),
    o('coop','Buy the servers together',{infra:.7,machine:1.4,revenue:.86},'Hardware 30% cheaper; +40% machine credit; passive revenue −14%.')]},
  {title:'Broken sources',prompt:'The archive is quoting itself.',options:[
    o('archive','Pay human editors',{readers:1.7,heat:-.18,output:.84},'Reader credit +70%, −0.18 heat/s; bot output −16%.'),
    o('mirror','Train on mirrors',{machine:1.7,cap:16,readers:.7},'Machine credit +70%, +16 compute; reader credit −30%.')]},
  {title:'The last shift',prompt:'What should outlive the factory?',options:[
    o('commons','Endow the commons',{readers:2,revenue:.8},'Double reader credit; passive revenue −20%.'),
    o('license','License the archive',{revenue:1.45,heat:.25},'Passive revenue +45%; +0.25 heat/s.')]},
  {title:'Kill switch',prompt:'The board wants a final instruction.',options:[
    o('handover','Hand over the keys',{readers:1.4,click:1.3,output:.85},'Reader credit +40%, manual +30%; bot output −15%.'),
    o('autopilot','Lock in autopilot',{machine:2,output:1.3,click:.75},'Double machine credit, bot output +30%; manual −25%.')]},
];
const num=(a:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof a==='number'&&Number.isFinite(a)?Math.min(max,Math.max(0,a)):0;
export function readStrategy(input:unknown):Strategy {
  const b=freshStrategy(input==null);
  if (!input || typeof input!=='object') return b;
  const d=input as Partial<Strategy>;
  b.legacy=d.legacy===true;
  if(d.focus!=null&&[0,1,2,3].includes(d.focus)) b.focus=d.focus;
  b.queue=STATIONS.map((_,i)=>num(d.queue?.[i],12));
  b.humanCargo=STATIONS.map((_,i)=>num(d.humanCargo?.[i],b.queue[i]));
  b.machineCargo=STATIONS.map((_,i)=>num(d.machineCargo?.[i],b.queue[i]-b.humanCargo[i]));
  b.sponsored=d.sponsored===true;
  b.operations=readOperations(d.operations);
  b.crewJobs=readCrewJobs(d.crewJobs);
  b.operations.dirtyAtDock=Math.min(b.queue[3],b.operations.dirtyAtDock);
  for(const k of ['shipped','receipts','readers','machineLots'] as const) b[k]=num(d[k]);
  for(let i=0;i<MEMOS.length;i++) {
    const v=d.choices?.[i]; if(MEMOS[i].options.some(x=>x.id===v)) b.choices[i]=v!;
  }
  const a=d.deal;
  if(a&&SECTORS.includes(a.sector)&&FACTIONS.some(f=>f.id===a.owner)&&Number.isFinite(a.expires)) b.deal={sector:a.sector,owner:a.owner,expires:num(a.expires)};
  return b;
}
const concessions: Record<Sector,Terms> = {
  Feed:{readers:1.8,click:1.25,revenue:.88},
  Sponsors:{revenue:1.45,heat:.2},
  Compute:{cap:30,speed:1.25,click:.8}
};
export const DEAL_COPY:Record<Sector,string>={Feed:'Manual +25%, reader credit +80%; share 12% of passive revenue.',Sponsors:'Passive revenue +45%; sponsor copy adds 0.20 heat/s.',Compute:'+30 compute, belts +25%; manual posts lose 20%.'};
const riders:Record<FactionId,Terms>={
  grindset:{revenue:1.10,click:.95},grifter:{revenue:1.14,heat:.10},doomer:{heat:-.12,speed:.96},
  pedant:{readers:1.25,revenue:.96},replyguy:{click:1.14,heat:.09}
};
export const RIDER_COPY:Record<FactionId,string>={grindset:'Board rider: revenue ×1.10, manual ×0.95.',grifter:'Commission rider: revenue ×1.14, +0.10 heat/s.',doomer:'Slow news rider: −0.12 heat/s, line speed ×0.96.',pedant:'Corrections rider: reader credit ×1.25, revenue ×0.96.',replyguy:'Reply rider: manual ×1.14, +0.09 heat/s.'};
const rivals:Record<Sector,FactionId[]>={Feed:['replyguy','pedant','doomer'],Sponsors:['grindset','grifter','doomer'],Compute:['pedant','grifter','grindset']};
export function sectorOwner(s:GameState,sector:Sector):FactionId {
  if(s.strategy.deal?.sector===sector && s.strategy.deal.expires>s.playTimeSec) return s.strategy.deal.owner;
  const pool=rivals[sector], epoch=Math.floor(s.playTimeSec/45);
  // Institutional rotation and owned bot factions both carry votes. Strong shares can hold a concession.
  const phase=(epoch+SECTORS.indexOf(sector))%pool.length;
  return pool.reduce((w,id,i)=>s.factionShares[id]+(i===phase?32:0)>s.factionShares[w]+(pool.indexOf(w)===phase?32:0)?id:w,pool[phase]);
}
export function dealCost(s:GameState,sector:Sector):number {
  const owner = sectorOwner(s,sector);
  return Math.max(4,18-Math.floor((s.factionShares[owner]||0)/7)+rivalCost(s,owner));
}
export function who(id:FactionId){return FACTIONS.find(f=>f.id===id)!.name}
export function canPlay(s:GameState){return !s.ending&&!s.needsClassPick}
export type Directive = CrewCommand|{kind:'focus'; station:Station|null}|{kind:'memo';era:number;id:string}|{kind:'deal';sector:Sector;owner:FactionId};
export function issueDirective(s:GameState,cmd:Directive):boolean {
  if(!canPlay(s)||s.daily?.result) return false;
  if(cmd.kind==='crew-start'||cmd.kind==='crew-cancel') return issueCrewJob(s,cmd);
  if(s.daily && cmd.kind==='deal' && cmd.sector==='Sponsors') return false;
  if(cmd.kind==='focus') {
    if(cmd.station!==null&&![0,1,2,3].includes(cmd.station))return false;
    s.strategy.focus=cmd.station;return true;
  }
  if(cmd.kind==='memo') {
    if(!Number.isInteger(cmd.era)||cmd.era<0||cmd.era>s.era||s.strategy.choices[cmd.era]||!MEMOS[cmd.era]?.options.some(x=>x.id===cmd.id)) return false;
    s.strategy.choices[cmd.era]=cmd.id;return true;
  }
  if(s.era<3||!SECTORS.includes(cmd.sector)||s.strategy.deal&&s.strategy.deal.expires>s.playTimeSec||sectorOwner(s,cmd.sector)!==cmd.owner)return false;
  const price=dealCost(s,cmd.sector);if(s.cred<price)return false;
  if(cmd.sector==='Sponsors') s.strategy.sponsored=true;
  s.cred-=price;s.strategy.deal={sector:cmd.sector,owner:cmd.owner,expires:s.playTimeSec+45};return true;
}
type Factors=Required<Terms>;
const factorCache=new WeakMap<object,{key:string;value:Factors}>();
export function strategyFactors(s:GameState):Factors{
  const d=s.strategy;
  const deal=d.deal&&d.deal.expires>s.playTimeSec?d.deal:null;
  const key=Object.values(d.choices).join('|')+':'+(deal?deal.sector+deal.owner:'-');
  const cached=factorCache.get(d);if(cached?.key===key)return cached.value;
  const f:Factors={output:1,revenue:1,click:1,heat:0,cap:0,bots:1,infra:1,readers:1,machine:1,speed:1};
  function apply(t:Terms){for(const k of Object.keys(t) as (keyof Terms)[]) if(k==='heat'||k==='cap')f[k]+=t[k]!;else f[k]*=t[k]!;}
  for(let i=0;i<MEMOS.length;i++){const choice=d.choices[i];if(choice){const v=MEMOS[i].options.find(x=>x.id===choice);if(v)apply(v.terms)}}
  if(deal){apply(concessions[deal.sector]);apply(riders[deal.owner]);}
  factorCache.set(d,{key,value:f});return f;
}
export const procurement=(rarity:string,infra:boolean)=>rarity==='gold'?(infra?1.06:.94):rarity==='cyan'?(infra?.94:1.06):(infra?1.08:.92);
export function stationRates(s:GameState):number[]{
  const speed=strategyFactors(s).speed;
  const load=s.computeUsed/Math.max(1,s.computeCap);
  const o = operationsFactor(s);
  const reviewHelp=s.generators.day1_bot>0?1.25:1;
  return [1.16,o.generate*1.05/Math.max(1,load*1.6),reviewHelp*o.moderate*1.08/(1+s.heat/62),.94].map((v,i)=>v*speed*(s.strategy.focus===null?1:s.strategy.focus===i?1.85:.86));
}
export function recommendedCrew(s:GameState):Station|null{
  const q=s.strategy.queue;
  let i=q.indexOf(Math.max(...q));
  if(i<0||q[i]<8||s.strategy.operations.incident)return null;
  while(i<3&&q[i+1]>=11.5)i++;
  return i as Station;
}
export function addBatch(s:GameState,qty:number,source=s.ingest){
  const d=s.strategy, n=Math.min(Math.max(0,12-d.queue[0]),Math.max(0,qty));
  d.queue[0]+=n;
  if(source==='humans'||source==='reddit2016')d.humanCargo[0]+=n*(source==='humans'?1:.45);
  if(source==='bot_loop'||source==='scrape')d.machineCargo[0]+=n*(source==='bot_loop'?1:.5);
  return n;
}
export function stepFloor(s:GameState,dt:number):void{
  const docket = s.strategy.operations.order;
  // A timed contract shouldn't be lost while a forced event hides the controls.
  if (docket && (s.miniGame.type !== 'none' || s.relicDraftQueue.length > 0)) {
    docket.endsAt += dt;
    return;
  }
  tickOperations(s,dt);
  const d=s.strategy,f=strategyFactors(s),o=operationsFactor(s);
  if(d.deal&&d.deal.expires<=s.playTimeSec) d.deal=null;
  const auto=s.slopPerSec>0?Math.min(1.8,.30+Math.log10(1+s.slopPerSec)*.30):0;
  addBatch(s,auto*dt);
  const rate=stationRates(s);
  for(let i=3;i>=0;i--){
    const n=Math.min(d.queue[i],rate[i]*dt,i===3?Infinity:Math.max(0,12-d.queue[i+1]));
    if(n<=0)continue;
    const share=n/d.queue[i], human=d.humanCargo[i]*share, machine=d.machineCargo[i]*share;
    d.humanCargo[i]-=human;d.machineCargo[i]-=machine;d.queue[i]-=n;
    if(i<3){
      d.queue[i+1]+=n;d.humanCargo[i+1]+=human;d.machineCargo[i+1]+=machine;
      if (i===2 && o.bypass) d.operations.dirtyAtDock+=n*.5;
      creditCrewWork(s,i as Station,i===2&&o.bypass?n*.5:n);
      continue;
    }
    const dirty=Math.min(n,d.operations.dirtyAtDock*share);
    d.operations.dirtyAtDock=Math.max(0,d.operations.dirtyAtDock-dirty);
    const clean=n-dirty;
    d.shipped+=n;
    const invoice=(clean+dirty*(s.generators.reddit_scraper>0?.65:.35))*(.65+s.era*.7)*f.revenue*o.revenue;
    d.receipts+=invoice;s.mrr+=invoice;
    if(!s.postPlay.firstFreightPaid){
      s.postPlay.firstFreightCash+=invoice;
      if(d.shipped>=1){
        s.postPlay.firstFreightPaid=true;
        housePost(s,'first_freight','FIRST SHIPMENT','@freight_desk',
          `The first crate cleared the dock. ${fmtMoney(s.postPlay.firstFreightCash)} booked after freight. There is now dangerous precedent for making money here.`);
      }
    }
    d.readers+=human*(clean/n)*readerCreditFactor(s.outlet)*f.readers;
    d.machineLots+=machine*(clean/n)*f.machine;
    if(dirty>0)s.heat=Math.min(100,s.heat+dirty*.65);
    bookShipment(s,clean,dirty);
    creditCrewWork(s,3,clean);
  }
}
export const ROUTES:{id:EndingType;title:string;era:number;goal:number;hint:string}[]=[
  {id:'vc_exit',title:'Sell the company',era:4,goal:25000,hint:'Collect $25,000 in gross revenue, then show a sponsor lease or a monetized acquisition. Spending does not erase revenue.'},
  {id:'unplug',title:'Hand the net back',era:5,goal:100,hint:'Keep 100 real readers. Ship human-sourced lots or fact-check posts. Selling data slows reader growth.'},
  {id:'become_bot',title:'Become the algorithm',era:6,goal:100,hint:'Ship 100 machine lots. Scraping earns half credit; the closed bot loop earns full credit.'},
];
export function routeProgress(s:GameState,id:EndingType){
  const r=ROUTES.find(x=>x.id===id)!;
  const count=id==='vc_exit'?s.strategy.receipts:id==='unplug'?s.strategy.readers:s.strategy.machineLots;
  const legacy=s.strategy.legacy&&(id==='vc_exit'?(s.era>=4||s.dir>=45):id==='unplug'?s.era>=7:s.era>=7&&s.coherence<=10&&(s.somethingWon||s.nothingWins>=12));
  const backed=id!=='vc_exit'||s.strategy.sponsored||Object.values(s.platforms).includes('enshittified');
  return {count,ready:!s.daily&&((s.era>=r.era&&count>=r.goal&&backed)||legacy),legacy:legacy&&!s.daily,backed};
}
