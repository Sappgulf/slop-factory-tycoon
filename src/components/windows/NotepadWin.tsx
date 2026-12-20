import { canSeeCrewJobs, currentCrewJob } from '../../game/crewJobs';
import { ShiftMemos, RouteLedger } from '../ShiftDesk';
import { MEMOS, recommendedCrew, STATIONS, type Station } from '../../game/strategy';
import { headlineReady, POST_PROFILES, postProfile } from '../../game/postPlay';
import React, { useRef, useState } from 'react';
import { RELICS } from '../../game/data/classes';
import { ERAS } from '../../game/data/eras';
import { botPurchaseQuote } from '../../game/engine';
import { fmt, fmtMoney, fmtPct } from '../../game/format';
import { GameState } from '../../game/types';
import { emitFloatBurst } from '../CanvasFX';
import { RetroIcon } from '../RetroIcons';

export function NotepadWin({
  s,
  onClickPost,
  onSetMode,
  onBribe,
  onOpenBots,
  onOpenFeed,
  onDismissFirstShiftGuide,
  onTriggerEnding,
  onOpenFactory,
  onRouteCrew,
}: {
  s: GameState;
  onClickPost: () => { gained: number; isCrit: boolean; freightQueued: number; cashEarned: number };
  onSetMode: (m: GameState['contentMode']) => void;
  onBribe: () => void;
  onOpenBots: () => void;
  onOpenFeed: () => void;
  onDismissFirstShiftGuide: () => void;
  onTriggerEnding: (e: 'vc_exit' | 'unplug' | 'become_bot') => void;
  onOpenFactory: (tab?: 'Floor'|'Ops'|'Crew') => void;
  onRouteCrew: (station:Station) => void;
}) {
  const postButton = useRef<HTMLButtonElement>(null);
  const [lastPost, setLastPost] = useState<{ when:number; queued:number; cash:number }|null>(null);
  const eraDef = ERAS[s.era];
  const nextEra = ERAS[s.era + 1];
  const eraPct = nextEra
    ? Math.max(0, Math.min(100, ((s.dir - eraDef.minDir) / (nextEra.minDir - eraDef.minDir)) * 100))
    : 100;

  const handlePress = (e: React.MouseEvent<HTMLButtonElement>) => {
    const res = onClickPost();
    setLastPost({when:s.playTimeSec,queued:res.freightQueued,cash:res.cashEarned});
    const rect = e.currentTarget.getBoundingClientRect();
    emitFloatBurst(
      rect.left + rect.width * (0.3 + Math.random() * 0.4),
      rect.top + 8,
      res.gained,
      res.isCrit
    );
  };

  const modes=Object.keys(POST_PROFILES) as (keyof typeof POST_PROFILES)[];
  const activeMode=postProfile(s);
  const activeJob=canSeeCrewJobs(s)?s.strategy.crewJobs.active:null;
  const leg=activeJob?currentCrewJob(s.strategy.crewJobs).legs[activeJob.step]:null;
  // A generic backlog shortcut should not silently undo a job assignment.
  const crew=leg?null:recommendedCrew(s);
  const headline=s.contentMode==='breaking'?(headlineReady(s)?'Live headline: 3× cash now.':`Next headline in ${Math.ceil(s.postPlay.nextHeadlineAt-s.playTimeSec)}s.`):'';
  const jamLabels=['Intake backed up','Press backed up','Review backed up','Freight dock backed up'];
  const mostQueued=Math.max(...s.strategy.queue);
  const jam=s.strategy.operations.incident?'Press offline':mostQueued>=8?jamLabels[s.strategy.queue.indexOf(mostQueued)]:'';
  const recent=lastPost&&s.playTimeSec-lastPost.when<2.4?lastPost:null;

  const pending=MEMOS.filter((_,i)=>i<=s.era&&!s.strategy.choices[i]).length;

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 win-scroll">
      {/* Era Banner */}
      <div className="win-inset bg-[#ffffe1] px-2 py-1 text-[10px]">
        <div className="font-black text-[#000080]">{eraDef.name}</div>
        <div className="text-[#444] italic truncate">{eraDef.tagline}</div>
        <div className="h-[8px] bg-[#dfdfdf] border border-[#808080] mt-1 overflow-hidden">
          <div className="h-full bg-[#000080] transition-all" style={{ width: `${eraPct}%` }} />
        </div>
        <div className="flex justify-between text-[9px] text-[#555] mt-0.5 win-mono">
          <span>DIR: {fmtPct(s.dir, 2)}</span>
          <span>{nextEra ? `NEXT: ${nextEra.minDir}%` : 'SINGULARITY'}</span>
        </div>
      </div>

      {/* Main Tactile Post Button */}
      <button
        id="slop-generate-post"
        ref={postButton}
        onClick={handlePress}
        className={`win-btn shrink-0 py-4 px-2 text-center select-none ${
          s.shadowbanTimer > 0
            ? 'win-btn-danger'
            : s.panicTimer > 0
              ? 'win-btn-gold'
              : s.combo >= 5
                ? 'bg-gradient-to-b from-[#f97316] to-[#dc2626] text-white ring-2 ring-[#facc15]'
                : s.combo >= 3
                  ? 'bg-[#ea580c] text-white'
                  : 'bg-[#1d4ed8] text-white'
        }`}
      >
        <div className="text-[16px] font-black tracking-wide leading-tight">
          {s.shadowbanTimer > 0
            ? 'POST (SHADOWBANNED)'
            : s.combo >= 5
              ? '🔥 FEVER SLOP 🔥'
              : 'GENERATE SLOP'}
        </div>
        <div className="text-[10px] opacity-90 win-mono mt-0.5">
          +{fmt(s.slopPerClick)} / click · COMBO {s.combo.toFixed(1)}x {s.retentionBuffTimer > 0 ? `· SUBWAY +50%` : ''}
        </div>
        <div className="text-[8px] opacity-75 mt-0.5">
          {recent ? recent.queued >= 1.99 ? 'Posted · breakout sent 2 copies' : recent.queued >= .99 ? 'Posted · 1 copy sent to intake' : recent.queued > .01 ? 'Posted · only part fit in intake' : 'Posted · intake full, nothing queued' : 'SPACEBAR posts · 1–4 switches mode'}
        </div>
      </button>

      {s.postPlay.firstShiftGuide && !s.daily && !s.ending && !s.needsClassPick && s.maxEraReached === 0 && (
        <FirstShiftHint s={s} onOpenBots={onOpenBots} onOpenFactory={() => onOpenFactory('Floor')}
          onOpenFeed={() => {onOpenFeed();onDismissFirstShiftGuide();}}
          onDismiss={() => {postButton.current?.focus({preventScroll: true});onDismissFirstShiftGuide();}}/>
      )}

      {activeJob&&leg&&<button type="button" onClick={()=>onOpenFactory('Crew')}
        className="win-btn shrink-0 min-h-[44px] px-2 py-1 text-left text-[11px]">
        <b>Resume crew job</b><span className="block">Handoff {activeJob.step+1}/2</span>
        <span className="block">{leg.instruction}</span>
      </button>}
      {jam && <div className="grid grid-cols-2 gap-1">
        <button type="button" onClick={()=>onOpenFactory(s.strategy.operations.incident?'Ops':'Floor')}
          className="win-btn px-2 py-1 text-left min-h-[44px] text-[11px] bg-[#fff0ba] text-[#382e15]">
          <b>{jam}</b><span className="block">Open Factory Cam →</span>
        </button>
        {crew!==null && <button type="button" className="win-btn px-2 min-h-[44px] text-[11px]" disabled={s.strategy.focus===crew}
          onClick={()=>onRouteCrew(crew)}>{s.strategy.focus===crew?`Crew on ${STATIONS[crew]}`:`Send crew: ${STATIONS[crew]}`}</button>}
      </div>}
      <details className="win-inset bg-[#fcf4db] p-1.5 text-[11px]"><summary className="cursor-pointer font-bold">{pending ? 'Shift memo · '+pending+' unsigned' : 'Shift memo · signed'}</summary><ShiftMemos s={s}/></details>
      {/* Content Mode Selector */}
      <div className="grid grid-cols-4 gap-1">
        {modes.map((id) => (
          <button
            key={id}
            onClick={() => onSetMode(id)}
            aria-pressed={s.contentMode===id}
            className={`win-btn py-1 px-0.5 text-[9px] leading-tight ${
              s.contentMode === id ? 'bg-[#000080] text-white' : ''
            }`}
          >
            <div>{POST_PROFILES[id].name}</div>
            <div className="opacity-75">{POST_PROFILES[id].hint}</div>
          </button>
        ))}
      </div>

      <p className="win-inset bg-[#fff6d4] px-2 py-1 text-[10px]"><b>{activeMode.name}:</b> {headline || activeMode.detail}{recent && <span> · Last post booked {fmtMoney(recent.cash)}</span>}</p>

      {/* Compact Vital Stats */}
      <div className="win-inset p-1.5 bg-white grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] win-mono">
        <div>
          <span className="text-[#555]">SLOP:</span> <b>{fmt(s.slop)}</b>
        </div>
        <div>
          <span className="text-[#555]">/SEC:</span> <b className="text-[#15803d]">{fmt(s.slopPerSec)}</b>
        </div>
        <div>
          <span className="text-[#555]">MRR:</span> <b className="text-[#15803d]">{fmtMoney(s.mrr)}</b>
        </div>
        <div>
          <span className="text-[#555]">CRED:</span> <b className="text-[#0369a1]">{fmt(s.cred)}</b>
        </div>
      </div>

      {/* Tension Bars (Compute / Heat / Coherence) */}
      <div className="flex flex-col gap-1 text-[10px]">
        <Meter
          label={`COMPUTE ${fmt(s.computeUsed)}/${fmt(s.computeCap)}`}
          pct={(s.computeUsed / Math.max(1, s.computeCap)) * 100}
          color={s.throttled ? '#dc2626' : '#0284c7'}
          warn={s.throttled ? 'THROTTLED!' : undefined}
        />
        {(s.era >= 3 || (s.contentMode==='rage' && s.heat>0)) && (
          <div className="flex items-end gap-1">
            <div className="flex-1">
              <Meter
                label={`MOD HEAT ${fmtPct(s.heat, 0)}`}
                pct={s.heat}
                color={s.heat > 75 ? '#dc2626' : '#d97706'}
              />
            </div>
            {s.era >= 3 && <button
              onClick={onBribe}
              disabled={s.cred < 25}
              className="win-btn px-1.5 py-0.5 text-[9px] shrink-0"
              title="Spend 25 Credibility to bribe Mods (-35% Heat)"
            >
              BRIBE (25)
            </button>}
          </div>
        )}
        {s.era >= 2 && (
          <Meter
            label={`COHERENCE ${fmtPct(s.coherence, 0)}${s.brainrotMult > 1 ? ` · DADA x${s.brainrotMult.toFixed(1)}` : ''}`}
            pct={s.coherence}
            color={s.brainrotMult > 1 ? '#c026d3' : s.coherence < 55 ? '#d97706' : '#16a34a'}
          />
        )}
      </div>

      {/* Installed Relics Shelf */}
      {s.relics.length > 0 && (
        <div className="win-inset bg-[#f8fafc] p-1">
          <div className="text-[9px] font-bold text-[#444] mb-1">INSTALLED RELICS ({s.relics.length})</div>
          <div className="flex flex-wrap gap-1">
            {s.relics.map((rid) => {
              const r = RELICS.find((x) => x.id === rid);
              if (!r) return null;
              const shortName = r.name.replace(/^The\s+/i, '').split(' ').slice(0, 2).join(' ');
              return (
                <span
                  key={rid}
                  title={`${r.name}: ${r.effect} | ${r.tradeoff}`}
                  className="bg-[#fef08a] border border-black px-1 py-0.5 text-[9px] font-bold flex items-center gap-0.5"
                >
                  <RetroIcon name={r.icon} size={10} />
                  {shortName}
                </span>
              );
            })}
          </div>
        </div>
      )}

      <details className="win-inset bg-[#fcf4db] p-1.5 text-[11px]"><summary className="cursor-pointer font-bold">Exit plans · three futures</summary><RouteLedger s={s} onEnd={onTriggerEnding}/></details>
    </div>
  );
}

function FirstShiftHint({s, onOpenBots, onOpenFactory, onOpenFeed, onDismiss}: {
  s: GameState;
  onOpenBots: () => void;
  onOpenFactory: () => void;
  onOpenFeed: () => void;
  onDismiss: () => void;
}) {
  const internCost = botPurchaseQuote(s, 'intern')!.nextCost;
  const step = s.clicks === 0
    ? {title:'Make your first post', text:'Generate Slop earns Slop and queues a copy for the factory.'}
    : !s.postPlay.firstHireShown
      ? s.slop < internCost
        ? {title:'Earn Slop to hire an intern', text:`${fmt(s.slop)} of ${fmt(internCost)} Slop. Post again or let the counter climb.`}
        : {title:'Hire an Unpaid Intern', text:'Buy 1× in Bots to earn Slop automatically.', label:'Open Bots', run:onOpenBots}
      : !s.postPlay.firstFreightPaid
        ? {title:'Watch your first shipment', text:'Copies move through the factory and earn cash when they ship.', label:'Open Factory Cam', run:onOpenFactory}
        : {title:'Your first shipment is in', text:'See the receipt and who’s posting. Optional.', label:'Open Feed', run:onOpenFeed};

  return (
    <div role="region" aria-label="First shift hint" className="win-inset shrink-0 bg-[#eff5f4] px-2 py-1 text-[11px] leading-snug">
      <div className="flex items-start justify-between gap-1.5">
        <div className="self-center min-w-0">
          <p className="font-bold text-[#000080]">{step.title}</p>
          <p>{step.text}</p>
        </div>
        <button type="button" onClick={onDismiss} aria-label="Dismiss first shift hint"
          className="win-btn first-shift-action first-shift-dismiss shrink-0 w-7 min-h-7 font-bold text-[13px]">×</button>
      </div>
      {step.label && <button type="button" onClick={step.run}
        className="win-btn first-shift-action mt-1 min-h-7 px-2 py-0.5 text-[11px] font-bold">{step.label}</button>}
    </div>
  );
}

function Meter({ label, pct, color, warn }: { label: string; pct: number; color: string; warn?: string }) {
  return (
    <div>
      <div className="flex justify-between text-[9px] font-bold">
        <span>{label}</span>
        {warn && <span className="text-red-600 animate-pulse">{warn}</span>}
      </div>
      <div className="h-[8px] bg-[#dfdfdf] border border-[#666] overflow-hidden">
        <div
          className="h-full transition-all"
          style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }}
        />
      </div>
    </div>
  );
}
