import type { GameState } from './types';
import type { Station } from './strategy';

type Leg = { station: Station; lots: number; instruction: string };
type Job = { name: string; note: string; legs: [Leg, Leg]; cred: number; cash: number };
export const CREW_JOBS: readonly Job[] = [
  { name:'Double-Booked Forklift', note:'The forklift has been promoted to Senior Logistics Thought Leader. It still needs a driver.',
    legs:[{station:1,lots:3,instruction:'Run 3 lots through Generate'},{station:3,lots:4,instruction:'Ship 4 reviewed lots'}], cred:5,cash:14 },
  { name:'ISO 9000 Apology', note:'A sponsor wants a notarized apology, preferably before they do anything wrong.',
    legs:[{station:0,lots:4,instruction:'Move 4 lots through Ingest'},{station:2,lots:3,instruction:'Finish 3 reviewed lots at Moderate'}], cred:8,cash:9 },
  { name:'Six Pallets of Nothing', note:'The warehouse sold negative inventory. Freight insists we send something.',
    legs:[{station:2,lots:3,instruction:'Finish 3 reviewed lots at Moderate'},{station:3,lots:5,instruction:'Ship 5 reviewed lots'}], cred:4,cash:21 },
];
type Active = { step: 0|1; lots: number };
type Result = { job: number; result: 'complete'|'cancelled' };
export type CrewJobs = { sequence: number; nextAt: number; active: Active|null; last: Result|null };
const initial=():CrewJobs=>({sequence:0,nextAt:0,active:null,last:null});
const finite=(value:unknown,max=Number.MAX_SAFE_INTEGER)=>
  typeof value==='number'&&Number.isFinite(value)?Math.min(max,Math.max(0,value)):0;

export function readCrewJobs(raw:unknown):CrewJobs {
  if(!raw||typeof raw!=='object')return initial();
  const old=raw as Partial<CrewJobs>;
  const sequence=Math.floor(finite(old.sequence,Number.MAX_SAFE_INTEGER-1));
  const active=old.active;
  const step=active?.step;
  const leg=step===0||step===1?CREW_JOBS[sequence%CREW_JOBS.length].legs[step]:null;
  const last=old.last;
  return {sequence,nextAt:finite(old.nextAt),
    active:active&&leg&&(step===0||step===1)?{step,lots:finite(active.lots,leg.lots)}:null,
    last:last&&(last.result==='complete'||last.result==='cancelled')&&Number.isInteger(last.job)&&last.job>=0&&last.job<CREW_JOBS.length
      ?{job:last.job,result:last.result}:null,
  };
}
export function canSeeCrewJobs(s:GameState) {return s.era>=1&&!s.daily&&!s.ending&&!s.needsClassPick}
export function crewJobLocked(s:GameState) {return !!s.activeModal||s.miniGame.type!=='none'||s.relicDraftQueue.length>0}
const jobIndex=(jobs:CrewJobs)=>jobs.sequence%CREW_JOBS.length;
export const currentCrewJob=(jobs:CrewJobs)=>CREW_JOBS[jobIndex(jobs)];
export function crewJobOffer(s:GameState) {
  const jobs=s.strategy.crewJobs;
  return canSeeCrewJobs(s)&&!jobs.active&&s.playTimeSec>=jobs.nextAt?currentCrewJob(jobs):null;
}
export type CrewCommand={kind:'crew-start';sequence:number}|{kind:'crew-cancel';sequence:number};
export function issueCrewJob(s:GameState,cmd:CrewCommand) {
  const jobs=s.strategy.crewJobs;
  if(!canSeeCrewJobs(s)||crewJobLocked(s)||cmd.sequence!==jobs.sequence)return false;
  if(cmd.kind==='crew-start'){
    if(!crewJobOffer(s))return false;
    s.strategy.crewJobs={...jobs,active:{step:0,lots:0}};
  }else{
    if(!jobs.active)return false;
    finish(s,'cancelled');
  }
  return true;
}

function finish(s:GameState,result:Result['result']){
  const jobs=s.strategy.crewJobs;
  s.strategy.crewJobs={sequence:jobs.sequence+1,nextAt:s.playTimeSec+(result==='complete'?40:12),
    active:null,last:{job:jobIndex(jobs),result}};
}

export function creditCrewWork(s:GameState,station:Station,lots:number) {
  const jobs=s.strategy.crewJobs, active=jobs.active;
  if(!active||s.strategy.focus!==station||lots<=0||!canSeeCrewJobs(s)||crewJobLocked(s))return;
  const job=currentCrewJob(jobs),leg=job.legs[active.step];
  if(leg.station!==station)return;
  const done=active.lots+lots;
  // Immutable replacement keeps existing React snapshots faithful.
  if(done+1e-7<leg.lots){
    s.strategy.crewJobs={...jobs,active:{...active,lots:done}};
  }else if(active.step===0){
    s.strategy.crewJobs={...jobs,active:{step:1,lots:0}};
  }else{
    finish(s,'complete');
    s.cred+=job.cred;s.mrr+=job.cash;s.strategy.receipts+=job.cash;
  }
}
