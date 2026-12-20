import { RivalReport } from './OperationsDesk';
import { useState } from 'react';
import type { EndingType, GameState } from '../game/types';
import { DEAL_COPY, RIDER_COPY, dealCost, MEMOS, ROUTES, routeProgress, SECTORS, sectorOwner, who } from '../game/strategy';
import { useGameStore } from '../game/store';
import { fmt } from '../game/format';

export function ShiftMemos({s}:{s:GameState}){
  const direct=useGameStore(v=>v.act.direct);
  const pending=MEMOS.findIndex((_,i)=>i<=s.era&&!s.strategy.choices[i]);
  const [review,setReview]=useState<number|null>(null);
  const index=review===null?pending:review, memo=MEMOS[index];
  return <section className="shift-paper" aria-label="Shift memos">
    <header><small>OFFICE COPY / OPERATIONS</small><strong>{memo?memo.title:'Shift log up to date'}</strong></header>
    {memo?<><p>{memo.prompt}</p><div className="shift-options">{memo.options.map(o=>
      <button key={o.id} type="button" disabled={!!s.strategy.choices[index]} onClick={()=>{direct({kind:'memo',era:index,id:o.id});setReview(null)}}><b>{s.strategy.choices[index]===o.id?'✓ ':''}{o.title}</b><span>{o.note}</span></button>)}</div></>:<p>Your next decision arrives with the next era. Signed decisions affect this run only.</p>}
    <details><summary>Signed memos · {Object.keys(s.strategy.choices).length}</summary>
      {Object.entries(s.strategy.choices).map(([e,id])=><button className="shift-link" key={e} onClick={()=>setReview(Number(e))}>Era {e} / {MEMOS[+e].options.find(o=>o.id===id)?.title}</button>)}</details>
    {review!==null&&<button className="shift-link" onClick={()=>setReview(null)}>← Return to inbox</button>}
  </section>
}

export function MarketDesk({s}:{s:GameState}){
  const direct=useGameStore(v=>v.act.direct);
  if(s.era<3)return <section className="shift-paper"><header><small>SWITCHBOARD / OFFLINE</small><strong>The market opens in Era 3.</strong></header><p>The Feed, sponsors and compute pool elect rival operators. Each sells a different 45-second lease.</p></section>;
  const active=s.strategy.deal && s.strategy.deal.expires>s.playTimeSec?s.strategy.deal:null;
  return <section className="shift-paper"><header><small>EXCHANGE / CONCESSIONS</small><strong>Who owns the wires?</strong></header>
    <RivalReport s={s}/>
    <p>One lease at a time. Bot ownership swings the sector vote and lowers your signing fee. Next vote in {45-Math.floor(s.playTimeSec)%45}s.</p>
    {SECTORS.map(sector=>{const owner=sectorOwner(s,sector), cost=dealCost(s,sector), held=active?.sector===sector;
    return <div className="shift-slip" key={sector}><small>{sector.toUpperCase()} / {held?'LEASED':'ON THE BLOCK'}</small><b>{who(owner)}</b><p>{DEAL_COPY[sector]} <i>{RIDER_COPY[owner]}</i></p>
      <button type="button" className="win-btn" disabled={!!active||cost>s.cred||!!s.daily&&sector==='Sponsors'} onClick={()=>direct({kind:'deal',sector,owner})}>{s.daily&&sector==='Sponsors'?'Closed on cursed shifts':held?'Signed · '+Math.ceil(active!.expires-s.playTimeSec)+'s left':active?'Another lease is active':`Sign ${sector} lease · ${cost} Cred`}</button></div>})}
  </section>
}

export function RouteLedger({s,onEnd}:{s:GameState;onEnd?:(id:EndingType)=>void}){
  const [confirm,setConfirm]=useState<EndingType|null>(null);
  return <section className="shift-paper"><header><small>LONG DISTANCE / THREE EXITS</small><strong>Pick a future. Start now.</strong></header>
    <p>{s.daily ? 'Career endings are closed. Finish your timed shift instead.' : 'All three are open plans. Choose how to finish only once you qualify.'}</p>
    {ROUTES.map(r=>{const p=routeProgress(s,r.id);return <div className="shift-slip" key={r.id}><small>ERA {r.era} / {p.ready?'READY':'BUILD TARGET'}</small><b>{r.title}</b><p>{r.hint}</p>
      <progress aria-label={r.title} value={Math.min(r.goal,p.count)} max={r.goal}/><span className="shift-tally">{fmt(Math.floor(p.count))} / {fmt(r.goal)} {r.id==='vc_exit'?'revenue':r.id==='unplug'?'readers':'machine lots'}{r.id==='vc_exit'?(p.backed?' · backer secured':' · backer needed'):''}{p.legacy?' · existing run eligible':''}</span>
      {p.ready&&onEnd&&(confirm===r.id?<div className="shift-confirm"><button className="win-btn" onClick={()=>onEnd(r.id)}>Confirm ending</button><button className="win-btn" onClick={()=>setConfirm(null)}>Stay here</button></div>:<button className="win-btn" onClick={()=>setConfirm(r.id)}>Finish: {r.title}</button>)}
    </div>})}
  </section>
}
