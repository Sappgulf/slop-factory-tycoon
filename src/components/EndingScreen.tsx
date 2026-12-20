import { useState } from 'react';
import { INHERITANCE_TERMS } from '../game/challenges';
import { calcExitEquity, getSlopWrappedText } from '../game/engine';
import { fmt } from '../game/format';
import { GameState } from '../game/types';

export function EndingScreen({
  s,
  onNewRun,
  onCopyWrapped,
}: {
  s: GameState;
  onNewRun: () => void;
  onCopyWrapped: () => void;
}) {
  const [copyError,setCopyError] = useState(false);
  if (!s.ending) return null;

  const wrapped = getSlopWrappedText(s);

  const terms = INHERITANCE_TERMS[s.ending];
  const inheritance = <p className="text-[11px] max-w-md bg-[#fff3bc] text-[#231a09] border border-[#785c28] p-2">
    <b>Next run · {terms.title}</b><br />{terms.benefit} {terms.cost}
  </p>;
  const copy = async () => {
    try { await navigator.clipboard.writeText(wrapped); onCopyWrapped(); setCopyError(false); }
    catch { setCopyError(true); }
  };
  const copyNotice = copyError && <p role="status" className="text-[11px]">Clipboard unavailable. Select and copy the receipt above.</p>;

  // True Ending: Classic Windows "It is now safe to turn off your computer"
  if (s.ending === 'unplug') {
    return (
      <div className="fixed inset-0 bg-[#050505] text-[#f59e0b] z-[3000] flex flex-col items-center justify-center-safe overflow-y-auto p-4 text-center win-mono gap-4">
        <div className="text-[24px] sm:text-[32px] font-bold tracking-wide">
          It is now safe to turn off your computer.
        </div>
        <div className="max-w-md text-[#94a3b8] text-[13px] italic border border-[#334155] p-4 bg-[#0f172a]/50">
          @dave_from_ohio: "huh, it's quiet today. gonna go outside."
        </div>
        <div className="text-[#4ade80] text-[11px]">
          ★ TRUE ENDING UNLOCKED: GRASS TOUCHED ({s.meta.endingsSeen.length}/3 Endings)
        </div>
        <pre className="text-[10px] text-[#cbd5e1] bg-black/70 border border-[#334155] p-3 text-left max-w-md w-full overflow-x-auto">
          {wrapped}
        </pre>
        {inheritance}
        {copyNotice}
        <div className="flex gap-2">
          <button onClick={copy} className="win-btn px-4 py-2 text-[12px]">
            {s.wrappedCopied ? 'COPIED!' : 'COPY SLOP WRAPPED'}
          </button>
          <button onClick={onNewRun} className="win-btn win-btn-gold px-4 py-2 text-[12px]">
            BOOT NEW TIMELINE
          </button>
        </div>
      </div>
    );
  }

  // Secret Ending: Become the Algorithm
  if (s.ending === 'become_bot') {
    return (
      <div className="fixed inset-0 bg-[#140024] text-[#4ade80] z-[3000] flex flex-col items-center justify-center-safe overflow-y-auto p-4 text-center win-mono gap-4">
        <div className="text-[22px] sm:text-[28px] font-black text-[#f472b6]">
          BECOME_THE_ALGORITHM.EXE
        </div>
        <div className="max-w-md text-[13px] leading-relaxed">
          Your factory shipped its own instructions. There’s no operator left on the schedule.
          <br />
          Somewhere, in another browser tab, a player just clicked <b>GENERATE SLOP</b>.
          <br />
          Your account handle is now <b>@replyguy_404</b>.
        </div>
        <pre className="text-[10px] text-[#e2e8f0] bg-black/70 border border-[#ec4899] p-3 text-left max-w-md w-full overflow-x-auto">
          {wrapped}
        </pre>
        {inheritance}
        {copyNotice}
        <div className="flex gap-2">
          <button onClick={copy} className="win-btn px-4 py-2 text-[12px]">
            {s.wrappedCopied ? 'COPIED!' : 'COPY SLOP WRAPPED'}
          </button>
          <button onClick={onNewRun} className="win-btn win-btn-ok px-4 py-2 text-[12px]">
            SPAWN NEXT HOST
          </button>
        </div>
      </div>
    );
  }

  // Ending A: VC Exit (Prestige)
  return (
    <div className="fixed inset-0 bg-[#008080] z-[3000] flex items-center-safe justify-center overflow-y-auto p-4">
      <div className="win-outset max-w-lg w-full p-1 shadow-[8px_8px_0_#000]">
        <div className="win-titlebar">
          <span>VC_EXIT_CONFIRMED.EXE — WE ARE SO BACK</span>
        </div>
        <div className="bg-white p-4 flex flex-col gap-3">
          <div className="text-[20px] font-black text-[#15803d] text-center">
            🎉 ACQUIRED BY SOVEREIGN SLOP FUND!
          </div>
          <div className="text-[12px] text-center">
            You banked <b>+{calcExitEquity(s)} Exit Equity</b> (Total: <b>{s.meta.exitEquity}</b>) · Lifetime Slop:{' '}
            <b>{fmt(s.meta.lifetimeSlop)}</b>
          </div>
          <pre className="win-inset bg-[#0f172a] text-[#4ade80] p-2.5 text-[10px] win-mono overflow-x-auto">
            {wrapped}
          </pre>
          <div className="text-[10px] text-[#475569] text-center">
            New Founder Classes & Alternate Timelines unlocked on the next boot!
          </div>
          {inheritance}
          {copyNotice}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={copy} className="win-btn py-2 text-[11px]">
              {s.wrappedCopied ? 'COPIED!' : 'COPY SLOP WRAPPED'}
            </button>
            <button onClick={onNewRun} className="win-btn win-btn-gold py-2 text-[11px]">
              START NEXT RUN →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
