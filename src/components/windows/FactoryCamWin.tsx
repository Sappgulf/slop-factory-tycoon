import { useEffect, useRef, useState } from 'react';
import { GameState } from '../../game/types';
import { STATIONS, Station, stationRates, MEMOS } from '../../game/strategy';
import { useGameStore } from '../../game/store';
import { MarketDesk, RouteLedger, ShiftMemos } from '../ShiftDesk';
import { CrewJobsCard } from '../CrewJobsCard';
import { OperationsDesk } from '../OperationsDesk';
import { operationsFactor } from '../../game/operations';
import '../../shift.css';

const colors=['#f1c46b','#78d8e1','#c1c7f9','#9fe2a7'];
const labels=['Intake hopper','Copy press','Mod desk','Freight hatch'];
const tabs=['Floor','Ops','Memos','Market','Exits'] as const;
type Tab=typeof tabs[number];
export function FactoryCamWin({s,onClickBoost,requestedTab}:{s:GameState;onClickBoost:()=>{gained:number;isCrit:boolean};requestedTab?:{tab:'Floor'|'Ops'|'Crew';sequence:number}}){
  const [tab,setTab]=useState<Tab>(requestedTab?.tab==='Ops'?'Ops':'Floor');
  const body=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!requestedTab)return;
    setTab(requestedTab.tab==='Ops'?'Ops':'Floor');
    if(requestedTab.tab==='Crew'&&body.current)body.current.scrollTop=0;
  },[requestedTab?.sequence]);
  const {direct,chooseEnding}=useGameStore(v=>v.act);
  const q=s.strategy.queue, rates=stationRates(s), max=Math.max(...q), jam=q.indexOf(max);
  const focus=s.strategy.focus, pending=MEMOS.filter((_,i)=>i<=s.era&&!s.strategy.choices[i]).length;
  const ops=s.strategy.operations, flags=operationsFactor(s);
  return <div className="shift-desk"><nav aria-label="Factory desk">{tabs.map(t=><button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}{t==='Memos'&&pending>0&&<em>{pending}</em>}{t==='Ops'&&(flags.incident||flags.poached||ops.order)&&<em aria-label="Needs attention">!</em>}</button>)}</nav>
  <div className="shift-body" ref={body}>
  {tab==='Floor'?<>
    <div className="shift-status"><span>CAM 01 / DISPATCH</span><b>{max>=2?`${STATIONS[jam].toUpperCase()} BACKLOG`:q.some(n=>n>.05)?'BELTS RUNNING':'WAITING FOR COPY'}</b></div>
    {(flags.incident || flags.bypass || flags.poached || ops.order || ops.pressure>=35) &&
      <button className="ops-strip" onClick={()=>setTab('Ops')}>{flags.incident?'! PRESS OFFLINE':flags.bypass?'! BYPASS ACTIVE':flags.poached?'! SPONSOR POACHED':ops.order?`ORDER · ${Math.min(ops.order.clean,Math.floor(ops.order.delivered+.001))}/${ops.order.clean} · ${Math.max(0,Math.ceil(ops.order.endsAt-s.playTimeSec))}s`:'! PRESS STRESS RISING'} <span>Open Ops →</span></button>}
    <CrewJobsCard key={requestedTab?.tab==='Crew'?requestedTab.sequence:'crew'} s={s}/>
    <svg viewBox="0 0 320 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Live assembly line. ${q.map((n,i)=>STATIONS[i]+': '+n.toFixed(1)+' lots').join(', ')}`} className="shift-diagram" shapeRendering="crispEdges">
      <rect width="320" height="100" fill="#172b32"/><path d="M0 18h320M0 84h320" stroke="#36515a"/><path d="M0 77h320" stroke="#93a9a8" strokeWidth="4"/>
      {STATIONS.map((name,i)=>{const x=i*80+3, c=colors[i];const stacks=Math.min(12,Math.ceil(q[i]-.03));return <g key={name} transform={`translate(${x},0)`}>
        <rect x="1" y="9" width="5" height="4" fill={i===1&&flags.incident?'#ff7a72':focus===i?'#fff5bd':'#648087'}/><text x="10" y="14" fill="#d6e8e2" fontSize="8">{name.toUpperCase()}</text>
        <g stroke="#101d23" strokeWidth="2" fill={c}>
        {i===0?<><path d="M3 30h40l-9 19v13H16V49z"/><path d="M8 27h31v6H8z" fill="#fff0bf"/><path d="M19 24v-5h12v5" fill="#fff1c6"/></>:
        i===1?<><path d="M4 62V31h8v-7h26v7h6v31z"/><rect x="9" y="34" width="29" height="12" fill="#163642"/><path d="M13 40h5l3-4 4 7 3-4h6" fill="none" stroke={c}/><path d="M10 54h21" stroke="#397581"/></>:
        i===2?<><path d="M5 62V40h7V27h23v13h9v22z"/><rect x="16" y="32" width="15" height="9" fill="#334363"/><path d="m18 36 3 3 6-6" fill="none" stroke="#e9f3dd"/><path d="M8 52h29"/></>:
        <><path d="M3 61V31l15-8h24v38z"/><rect x="11" y="37" width="23" height="23" fill="#325247"/><path d="M12 40h21m-21 4h21m-21 4h21" stroke="#91c69f"/><rect x="21" y="53" width="10" height="8" fill="#dfbd83"/></>}</g>
        <path d="M0 66h72v7H0z" fill="#0b171d" stroke="#627d80"/>
        {[0,1,2,3].map(k=><rect key={k} x={3+k*19+(!s.meta.reducedMotion&&q[i]>.04?(s.playTimeSec*11)%4:0)} y="68" width="7" height="2" fill="#667c7e"/>)}
        {Array.from({length:stacks},(_,n)=><rect key={n} x={48+(n%3)*8} y={59-Math.floor(n/3)*7} width="7" height="6" fill={c} stroke="#24363a"/>)}
        <text x={3} y="93" fontSize="8" fill={c}>{labels[i]}</text>
      </g>})}
    </svg>
    <fieldset className="shift-focus"><legend>Route the spare crew</legend>{STATIONS.map((a,i)=><button key={a} aria-pressed={focus===i} onClick={()=>direct({kind:'focus',station:i as Station})}>{a}<small>{rates[i].toFixed(1)} lot/s</small></button>)}</fieldset>
    <div className="shift-actions"><button aria-pressed={focus===null} onClick={()=>direct({kind:'focus',station:null})}>Even split</button><button onClick={onClickBoost}>Post + queue lot</button><span>{s.strategy.shipped.toFixed(1)} shipped</span></div>
    <p className="shift-note">Crates stack where capacity runs short. A crew boost speeds one station by 85% and slows the others by 14%. Every shipment earns a freight invoice.</p>
  </>:tab==='Ops'?<OperationsDesk s={s}/>:tab==='Memos'?<ShiftMemos s={s}/>:tab==='Market'?<MarketDesk s={s}/>:<RouteLedger s={s} onEnd={chooseEnding}/>}
  </div></div>
}
