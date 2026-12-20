import type { GameState } from '../game/types';
import { COUNTER_COST, PROJECTS, REPAIR_PRICE, SETTLE_COST, counterFaction, currentOrder, operationsFactor, type ProjectId } from '../game/operations';
import { who } from '../game/strategy';
import { fmtMoney } from '../game/format';
import { useGameStore } from '../game/store';

export function OperationsDesk({s}:{s:GameState}) {
  const act = useGameStore(x=>x.act.operate);
  const x = s.strategy.operations, state = operationsFactor(s);
  const ticket = x.order, offer = currentOrder(s), shown = ticket ?? offer;
  const left = ticket ? Math.max(0,Math.ceil(ticket.endsAt-s.playTimeSec)) : 0;
  return <div className="ops-desk">
    <section className="shift-paper" aria-label="Rush orders">
      <header><small>DISPATCH / {ticket?'SIGNED':offer?'NEW OFFER':'INBOX'}</small><strong>Rush orders</strong></header>
      {shown ? <>
        <b>{shown.name}</b> <small>· {who(shown.owner)}</small>
        <p>{ticket ? `${Math.min(ticket.clean,Math.floor(ticket.delivered + .001))} of ${ticket.clean} reviewed lots · ${left}s left` : `Ship ${shown.clean} reviewed lots in ${shown.seconds}s for ${fmtMoney(shown.payout)} and 12 Cred.`}</p>
        {ticket ? <progress aria-label="Reviewed shipments toward order" value={Math.min(ticket.clean,ticket.delivered)} max={ticket.clean}/>:
          <div className="ops-choices">
            <button className="win-btn" onClick={()=>act({kind:'accept'})}>Take order</button>
            <button className="win-btn" onClick={()=>act({kind:'pass'})}>Pass safely</button>
          </div>}
        <p>{ticket ? 'Queue more posts and clear the slowest station. Only shipments out of the dock count.' : 'Pass with no penalty. Accept and miss the deadline, and the client poaches a sponsor.'}</p>
      </>:<p>{s.era<1?'First contract arrives in the Indie Hacker era.':`No offer yet · next in ${Math.max(1,Math.ceil(x.nextOrder-s.playTimeSec))}s.`}</p>}
      <small>{x.wins} delivered · {x.losses} missed · {Math.floor(x.badShipped)} unreviewed shipped</small>
    </section>
    {x.report && <p className="ops-report" role="status">{x.report}</p>}
    {(state.incident || state.bypass || x.pressure > 2) && <section className="shift-paper ops-alert" aria-label="Press status">
      <header><small>MAINTENANCE / {state.incident?'FAULT':'WATCH'}</small><strong>{state.incident?'Press offline':state.bypass?'Review bypassed':'Press overheating'}</strong></header>
      {state.incident && x.incident ? <>
        <p>Generate is down to 32% capacity. Automatic repair in {Math.ceil(x.incident.endsAt-s.playTimeSec)}s.</p>
        <div className="ops-choices">
          <button className="win-btn" disabled={x.incident.shed} onClick={()=>act({kind:'recover',mode:'shed'})}>Shed load<span>Overclock off · 3s reboot</span></button>
          <button className="win-btn" disabled={s.mrr<REPAIR_PRICE} onClick={()=>act({kind:'recover',mode:'repair'})}>Pay overtime<span>Instant repair · {fmtMoney(REPAIR_PRICE)}</span></button>
          <button className="win-btn" onClick={()=>act({kind:'recover',mode:'bypass'})}>Bypass review<span>Fast but half unreviewed for 14s</span></button>
        </div>
      </>:<><p>{state.bypass?'Unreviewed lots earn less, add heat, and never count for an order.':'Reduce heat or turn off overclock to avoid a shutdown.'}</p>
        {!state.bypass && <progress aria-label="Press heat stress" value={x.pressure} max={100}/>}</>}
    </section>}
    <RivalReport s={s}/>
    <section className="shift-paper" aria-label="Floor construction">
      <header><small>WORK ORDER / BOLT TO FLOOR</small><strong>Floor projects</strong></header>
      {(Object.keys(PROJECTS) as ProjectId[]).map(id=>{
        const p=PROJECTS[id], built=x.projects[id];
        const socketBlocked=id==='press' && Boolean(s.daily && s.computeUsed + 8 > s.computeCap);
        return <div className="shift-slip" key={id}><b>{p.name}</b><p>{p.note}</p>
          <button className="win-btn" disabled={!!built || s.era<p.era || s.mrr<p.price || socketBlocked} onClick={()=>act({kind:'install',id})}>
            {built?'Installed':s.era<p.era?`Era ${p.era} required`:socketBlocked?'Needs room on the sole socket':`Install ${p.name} · ${fmtMoney(p.price)}`}
          </button>
        </div>;
      })}
    </section>
  </div>;
}

export function RivalReport({s}:{s:GameState}) {
  const act = useGameStore(x=>x.act.operate);
  const x=s.strategy.operations, p=x.poach;
  const active=p && p.until>s.playTimeSec;
  const judgments=Object.entries(x.goodwill).filter(([,v])=>v!==0);
  if (!active && !judgments.length) return null;
  return <section className={`shift-paper ${active?'ops-alert':''}`} aria-label="Rival relations">
    <header><small>SWITCHBOARD / RELATIONSHIP NOTES</small><strong>{active?`${who(p.owner)} poached a sponsor`:'Client history'}</strong></header>
    {active&&<>
      <p>Passive revenue −28% for {Math.ceil(p.until-s.playTimeSec)}s. Your old sponsor lease, if any, was cancelled.</p>
      <div className="ops-choices">
        <button className="win-btn" disabled={s.cred<SETTLE_COST} onClick={()=>act({kind:'settle'})}>Settle · {SETTLE_COST} Cred</button>
        <button className="win-btn" disabled={s.cred<COUNTER_COST} onClick={()=>act({kind:'counter'})}>Back {who(counterFaction(p.owner))}<span>{COUNTER_COST} Cred · 10% revenue cut for 30s</span></button>
      </div>
    </>}
    {judgments.map(([id,value])=><p key={id}>{who(id as Parameters<typeof who>[0])} · {value>0?'Favorable':'Burned'} ({value>0?'+':''}{value}). Affects future lease fees.</p>)}
  </section>;
}
