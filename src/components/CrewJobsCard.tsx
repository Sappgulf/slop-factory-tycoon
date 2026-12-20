import { useId, useState } from 'react';
import { canSeeCrewJobs, CREW_JOBS, crewJobLocked, crewJobOffer, currentCrewJob } from '../game/crewJobs';
import { STATIONS } from '../game/strategy';
import { useGameStore } from '../game/store';
import type { GameState } from '../game/types';

export function CrewJobsCard({ s }: { s: GameState }) {
  const id=useId();
  const jobs=s.strategy.crewJobs, active=jobs.active, last=jobs.last;
  const [expanded,setExpanded]=useState(!!active);
  const direct=useGameStore(x=>x.act.direct);
  if(!canSeeCrewJobs(s))return null;
  const offer=crewJobOffer(s), job=currentCrewJob(jobs);
  const locked=crewJobLocked(s);
  const leg=active?job.legs[active.step]:null;
  const assigned=!!leg&&s.strategy.focus===leg.station;
  const prior=last?CREW_JOBS[last.job]:null;
  return <div className="crew-card">
    <button type="button" className="crew-toggle" aria-expanded={expanded} aria-controls={id} onClick={()=>setExpanded(v=>!v)}>
      <span>Crew jobs</span>
      <small aria-hidden="true">{active?`Handoff ${active.step+1}/2`:last?.result==='complete'&&!offer?'✓ Complete':offer?'Job available':'Next job pending'} {expanded?'−':'+'}</small>
    </button>
    <section id={id} aria-label="Crew jobs" hidden={!expanded} className="crew-content">
      {prior&&last&&<p className="crew-result" role="status">{last.result==='complete'
        ?`Job complete: ${prior.name} · +${prior.cred} Cred · +$${prior.cash}`
        :`Job dropped: ${prior.name}. No penalty.`}</p>}
      {active&&leg?<div>
        <header><strong>{job.name}</strong><small>HANDOFF {active.step+1}/2 · +{job.cred} Cred · +${job.cash}</small></header>
        <p id={id+'-step'}>{leg.instruction}</p>
        <div className="crew-meter">
          <progress aria-labelledby={id+'-step'} value={active.lots} max={leg.lots}/>
          <span>{Math.floor(active.lots*10)/10}/{leg.lots} lots</span>
        </div>
        <div className="crew-actions">
          {assigned?<span className="crew-on-station">Crew is at {STATIONS[leg.station]}</span>
            :<button type="button" className="win-btn" disabled={locked} onClick={()=>direct({kind:'focus',station:leg.station})}>Assign crew to {STATIONS[leg.station]}</button>}
          <button type="button" className="win-btn" disabled={locked} onClick={()=>direct({kind:'crew-cancel',sequence:jobs.sequence})}>Drop job</button>
        </div>
        <p>{active.step===0?`Next: ${job.legs[1].instruction}.`:'Unreviewed freight won’t count.'} Only lots moved while the crew is assigned here count.</p>
      </div>:offer?<div>
        <header><strong>{offer.name}</strong><small>+{offer.cred} Cred · +${offer.cash}</small></header>
        <p>{offer.note}</p>
        <ol>{offer.legs.map(x=><li key={x.station}>{x.instruction}</li>)}</ol>
        <button type="button" className="win-btn" disabled={locked} onClick={()=>direct({kind:'crew-start',sequence:jobs.sequence})}>Take job</button>
        <p>No timeout. Drop it without a penalty.</p>
      </div>:<p>Next job in {Math.max(1,Math.ceil(jobs.nextAt-s.playTimeSec))}s.</p>}
    </section>
  </div>;
}
