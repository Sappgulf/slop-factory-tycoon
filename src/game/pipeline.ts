import type { FlavorMix, GameState, IngestSource, MonetizeOutlet } from './types';

export type PipelineTuning = Pick<GameState,'ingest'|'outlet'|'mix'|'amps'>;
export type PipelineUpdate = Partial<Pick<GameState,'ingest'|'outlet'>> & {
  mix?:Partial<FlavorMix>;
  amp?:keyof GameState['amps'];
  amps?:Partial<GameState['amps']>;
};
export const INGESTS: {id:IngestSource;label:string;tag:string}[]=[
  {id:'humans',label:'Real Humans',tag:'Coherence + readers'},
  {id:'reddit2016',label:'2016 Reddit',tag:'Some human lots'},
  {id:'scrape',label:'Competitors',tag:'Machine lots + Heat'},
  {id:'bot_loop',label:'Bot Loop',tag:'Machine lots · loses Coherence'},
  {id:'discourse',label:'Live Wire',tag:'Output + Heat'},
];
export const OUTLETS:{id:MonetizeOutlet;label:string;tag:string}[]=[
  {id:'adsense',label:'Adsense',tag:'Base cash'},
  {id:'affiliate',label:'Affiliates',tag:'Cash ×1.35'},
  {id:'pdf997',label:'$997 PDFs',tag:'Cash ×1.9 + Heat'},
  {id:'crypto_casino',label:'Crypto Ads',tag:'Cash ×2.6 · costs Cred'},
  {id:'sell_data',label:'Sell to Labs',tag:'Fewer readers · loses Coherence'},
];
export const AMPS={
  emDash:{label:'Em-Dash —',requires:null},
  subway:{label:'Subway Split',requires:'subway_amp'},
  yellowCaps:{label:'Bold Caps',requires:'yellow_captions'},
  fakeSources:{label:'Sources Say',requires:'fake_sources_amp'},
  rageTypos:{label:'Rage Typos',requires:'rage_typos_amp'},
} as const;
export const FLAVORS=['rage','grindset','wholesome','doomer','brainrot'] as const;
export const PIPE_PRESETS: {id:string;name:string;summary:string;tuning:PipelineUpdate}[]=[
  {id:'readers',name:'Reader Run',summary:'Human copy, affiliates, and a less hostile feed.',
    tuning:{ingest:'humans',outlet:'affiliate',mix:{wholesome:65,grindset:20,doomer:5,rage:5,brainrot:5}}},
  {id:'sponsor',name:'Sponsor Bait',summary:'Fast output and $997 PDFs. Watch the Heat.',
    tuning:{ingest:'discourse',outlet:'pdf997',mix:{grindset:60,rage:25,wholesome:5,brainrot:10,doomer:0}}},
  {id:'machine',name:'Machine Loop',summary:'Machine lots and lab cash. Fewer readers and less Coherence.',
    tuning:{ingest:'bot_loop',outlet:'sell_data',mix:{brainrot:65,grindset:25,doomer:10,wholesome:0,rage:0}}},
];
export const readerCreditFactor=(outlet:MonetizeOutlet)=>outlet==='sell_data'?.3:1;
export const ampAvailable=(s:GameState,key:keyof GameState['amps'])=>{
  const requires=AMPS[key]?.requires;
  return requires===null||Boolean(requires&&s.upgrades[requires]);
};
export function readTuning(s:GameState):PipelineTuning{
  return {ingest:s.ingest,outlet:s.outlet,mix:{...s.mix},amps:{...s.amps}};
}
export function mergeTuning(current:PipelineTuning,next:PipelineUpdate):PipelineTuning{
  return {ingest:next.ingest??current.ingest,outlet:next.outlet??current.outlet,
    mix:{...current.mix,...next.mix},amps:{...current.amps,...next.amps,
      ...(next.amp?{[next.amp]:!current.amps[next.amp]}:{})}};
}
export function tuningChanges(s:GameState,target:PipelineTuning):PipelineUpdate{
  const out:PipelineUpdate={};
  if(s.ingest!==target.ingest)out.ingest=target.ingest;
  if(s.outlet!==target.outlet)out.outlet=target.outlet;
  for(const key of FLAVORS)if(s.mix[key]!==target.mix[key])(out.mix??={})[key]=target.mix[key];
  for(const key of Object.keys(AMPS) as (keyof GameState['amps'])[]){
    if(s.amps[key]!==target.amps[key])(out.amps??={})[key]=target.amps[key];
  }
  return out;
}
export function validTuning(s:GameState,u:PipelineUpdate){
  if(u.ingest!==undefined&&!INGESTS.some(x=>x.id===u.ingest))return false;
  if(u.outlet!==undefined&&!OUTLETS.some(x=>x.id===u.outlet))return false;
  if(u.mix&&Object.entries(u.mix).some(([k,n])=>!FLAVORS.some(x=>x===k)||typeof n!=='number'||!Number.isFinite(n)||n<0||n>100))return false;
  if(u.amp!==undefined&&!ampAvailable(s,u.amp))return false;
  if(u.amps&&Object.entries(u.amps).some(([k,value])=>!Object.hasOwn(AMPS,k)||typeof value!=='boolean'||
    (value&&!ampAvailable(s,k as keyof GameState['amps']))))return false;
  return true;
}
