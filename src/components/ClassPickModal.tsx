import './factoryShiftEntry.css';
import { useState } from 'react';
import { CLASSES, TIMELINES } from '../game/data/classes';
import { ClassId, GameState, TimelineId } from '../game/types';
import { RetroIcon } from './RetroIcons';
import { DailyDesk } from './DailyShift';
import { INHERITANCE_TERMS } from '../game/challenges';

export function ClassPickModal({
  s,
  onStart,
  onCancel,
  onDaily,
  getDailyCode,
  onLeaveDaily,
  onFloorShift,
}: {
  s: GameState;
  onStart: (classId: ClassId, timelineId: TimelineId, seed?: string) => void;
  onCancel?: () => void;
  onDaily: (code: string) => boolean;
  getDailyCode: () => string | undefined;
  onLeaveDaily: () => void;
  onFloorShift: () => void;
}) {
  const [cls, setCls] = useState<ClassId>(s.classId);
  const [tl, setTl] = useState<TimelineId>(s.timelineId);
  const [seed, setSeed] = useState(s.seed);
  const [dailyOpen, setDailyOpen] = useState(Boolean(s.daily));
  const [dailyCode] = useState(getDailyCode);
  const terms = s.ending ? INHERITANCE_TERMS[s.ending] : null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Choose founder and timeline" className="fixed inset-0 bg-[#008080]/95 z-[2500] flex items-center justify-center p-2 sm:p-4">
      <div className="win-outset max-w-[780px] w-full max-h-[94dvh] flex flex-col p-1 shadow-[8px_8px_0_rgba(0,0,0,0.65)]">
        <div className="win-titlebar shrink-0">
          <span>SLOP_OS_98_BOOT.EXE — SELECT FOUNDER & TIMELINE</span>
          {onCancel && (
            <button onClick={onCancel} className="win-btn px-2 py-1 text-[10px] leading-none">
              {s.ending ? 'Back to results' : 'Cancel'}
            </button>
          )}
        </div>
        <div className="p-3 bg-[#c0c0c0] flex-1 min-h-0 win-scroll flex flex-col gap-3">
          <div className="text-center">
            <div className="text-[20px] sm:text-[24px] font-black tracking-tight text-[#000080]">
              SLOP FACTORY TYCOON
            </div>
            <div className="text-[11px] text-[#333]">
              Unregistered Evaluation Build v0.99 · Pick your Founder Class & Timeline
            </div>
          </div>

          {dailyOpen ? <>
            <DailyDesk saveCode={dailyCode} onPlay={onDaily} onBack={s.daily ? onCancel ?? onLeaveDaily : ()=>setDailyOpen(false)} />
            {s.daily && <button className="win-btn min-h-[44px]" onClick={onLeaveDaily}>Save &amp; return to career</button>}
          </> : <>
          <button className="floor-shift-launch" aria-label="Play Factory Shift" onClick={onFloorShift}>
            <svg viewBox="0 0 98 58" aria-hidden="true" shapeRendering="crispEdges">
              <rect width="98" height="58" fill="#20483e"/>
              <path d="M8 44h82v7H8zM10 48h78M20 51v5m27-5v5m27-5v5" fill="#c6d5a0" stroke="#c6d5a0"/>
              <path d="M11 38V17l15-8 14 8v21zM57 38V13h29v25z" fill="#edc876" stroke="#132b28" strokeWidth="2"/>
              <path d="M15 28h8v10h-8zm13 0h8v10h-8zm34-9h18v5H62zm0 10h18v4H62z" fill="#875a40"/>
              <path d="M43 15h11m-5-5 5 5-5 5M41 30h12v12H41z" fill="#9ed1aa" stroke="#111d1e" strokeWidth="2"/>
              <path d="M45 33h4v7h-4" stroke="#46a582" strokeWidth="2"/>
            </svg>
            <span><small>QUICK PLAY / 5 MINUTES</small><b>Play Factory Shift</b><span>Route power. Move real batches. Beat the delivery clock.</span></span>
            <strong aria-hidden="true">▶</strong>
          </button>
          <p className="floor-shift-launch-note">Separate from your career and Cursed Shift saves.</p>
          <button className="win-btn min-h-[44px] font-bold" onClick={()=>setDailyOpen(true)}>
            Cursed Shift of the Day <span className="font-normal">· separate from your career</span>
          </button>
          {terms && <div className="win-inset bg-[#eef5e3] p-2 text-[11px]"><b>Next-run consequence · {terms.title}</b><p>{terms.benefit} {terms.cost}</p></div>}
          {/* Founder Classes */}
          <div>
            <div className="text-[10px] font-black uppercase text-[#111] mb-1">1. Founder Class</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {CLASSES.map((c) => {
                const unlocked = s.meta.unlockedClasses.includes(c.id);
                const selected = cls === c.id;
                return (
                  <button
                    key={c.id}
                    disabled={!unlocked}
                    onClick={() => setCls(c.id)}
                    className={`win-btn p-2 text-left flex flex-col gap-1 ${
                      selected ? 'bg-[#fef08a] ring-2 ring-[#000080]' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-black text-[11px]">
                      <RetroIcon name={c.icon} size={15} />
                      <span>{c.name}</span>
                    </div>
                    <div className="text-[9px] text-[#444] font-normal italic leading-tight">{c.tagline}</div>
                    <div className="text-[9px] text-[#15803d] leading-tight">
                      {c.pros.map((p) => (
                        <div key={p}>+ {p}</div>
                      ))}
                    </div>
                    <div className="text-[9px] text-[#b91c1c] leading-tight">
                      {unlocked
                        ? c.cons.map((con) => <div key={con}>- {con}</div>)
                        : `🔒 ${c.unlockReq}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Timelines */}
          <div>
            <div className="text-[10px] font-black uppercase text-[#111] mb-1">2. Alternate Timeline</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {TIMELINES.map((t) => {
                const unlocked = s.meta.unlockedTimelines.includes(t.id);
                const selected = tl === t.id;
                return (
                  <button
                    key={t.id}
                    disabled={!unlocked}
                    onClick={() => setTl(t.id)}
                    className={`win-btn p-2 text-left flex flex-col gap-0.5 ${
                      selected ? 'bg-[#dbeafe] ring-2 ring-[#000080]' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-black">
                      <span>{t.name}</span>
                      <span className="bg-black text-[#4ade80] px-1 text-[8px]">{t.badge}</span>
                    </div>
                    <div className="text-[9px] font-normal text-[#334155] leading-tight">{t.tagline}</div>
                    <div className="text-[9px] win-mono text-[#0369a1]">
                      {unlocked ? `Equity x${t.equityMult} · Heat x${t.heatMult}` : `🔒 ${t.unlockReq}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seed + Boot */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1 border-t border-[#808080]">
            <label className="flex items-center gap-1.5 text-[10px] font-bold flex-1">
              <span>SEED:</span>
              <input
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                className="win-inset bg-white px-2 py-1 text-[11px] win-mono flex-1"
                placeholder="CHUD-420"
              />
            </label>
            <button
              onClick={() => onStart(cls, tl, seed)}
              className="win-btn win-btn-ok px-6 py-2.5 text-[13px] tracking-wide"
            >
              BOOT SLOP OS 98 ▶
            </button>
          </div>
          </>}
        </div>
      </div>
    </div>
  );
}
