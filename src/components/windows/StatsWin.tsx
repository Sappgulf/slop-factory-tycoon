import { useState } from 'react';
import { ACHIEVEMENTS } from '../../game/data/achievements';
import { CLASSES, TIMELINES } from '../../game/data/classes';
import { getSlopWrappedText } from '../../game/engine';
import { fmt, fmtDuration, fmtMoney } from '../../game/format';
import { GameState } from '../../game/types';

export function StatsWin({
  s,
  onCopyWrapped,
}: {
  s: GameState;
  onCopyWrapped: () => void;
}) {
  const cls = CLASSES.find((c) => c.id === s.classId);
  const tl = TIMELINES.find((t) => t.id === s.timelineId);
  const wrapped = getSlopWrappedText(s);
  const [copy,setCopy]=useState<'none'|'copied'|'fallback'>('none');
  async function tryCopy(){
    try{
      await navigator.clipboard.writeText(wrapped);
      setCopy('copied');
      onCopyWrapped();
    }catch{setCopy('fallback');}
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 bg-[#c0c0c0] win-scroll">
      <div
        className="win-inset text-[#4ade80] p-2 win-mono text-[10px] grid grid-cols-2 gap-1"
        style={{ background: '#0f172a' }}
      >
        <div>CLASS: <b>{cls?.name.replace('The ', '')}</b></div>
        <div>TIMELINE: <b>{tl?.name}</b></div>
        <div>TIME: <b>{fmtDuration(s.playTimeSec)}</b></div>
        <div>CLICKS: <b>{fmt(s.clicks)}</b></div>
        <div>TOTAL SLOP: <b>{fmt(s.totalSlop)}</b></div>
        <div>LIFETIME: <b>{fmt(s.meta.lifetimeSlop)}</b></div>
        <div>EM-DASHES: <b className="text-[#facc15]">{fmt(s.emDashesEmitted)}</b></div>
        <div>HUMANS DROWNED: <b className="text-[#f87171]">{s.humansDrowned}</b></div>
        <div>BEST STREAK: <b>{s.meta.bestChudStreak}</b></div>
        <div>ENDINGS: <b>{s.meta.endingsSeen.length}/3</b></div>
        <div>ACHIEVEMENTS: <b>{s.meta.achievements.length}/{ACHIEVEMENTS.length}</b></div>
        <div>MRR: <b>{fmtMoney(s.mrr)}</b></div>
      </div>

      <div className="text-[9px] font-black text-[#000080]">LIVE SLOP WRAPPED PREVIEW</div>
      <pre className="win-inset bg-white p-2 text-[9px] win-mono whitespace-pre-wrap leading-snug">
        {wrapped}
      </pre>
      <button
        onClick={tryCopy}
        className="win-btn win-btn-ok py-1.5 text-[10px]"
      >
        {copy==='copied'?'✓ COPIED TO CLIPBOARD!':'COPY SHAREABLE WRAPPED'}
      </button>
      {copy==='fallback'&&<div>
        <p role="status">Clipboard unavailable. Select and copy the receipt below.</p>
        <textarea readOnly aria-label="Copyable Slop Wrapped" value={wrapped} rows={4}
          onFocus={e=>e.currentTarget.select()} className="win-inset bg-white p-1 w-full text-[9px] win-mono"/>
      </div>}
    </div>
  );
}
