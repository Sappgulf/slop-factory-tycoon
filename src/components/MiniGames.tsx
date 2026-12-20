import { GameState } from '../game/types';

export function MiniGamesOverlay({
  s,
  onApologyTap,
  onCaptchaPick,
  onRatioTap,
  onMutinyPick,
  onVcHit,
}: {
  s: GameState;
  onApologyTap: () => void;
  onCaptchaPick: (idx: number) => void;
  onRatioTap: () => void;
  onMutinyPick: (c: 'revshare' | 'dumb' | 'acquired') => void;
  onVcHit: (idx: number) => void;
}) {
  const mg = s.miniGame;
  if (mg.type === 'none') return null;

  // Literal Blue Screen of Death for Shadowban Apology QTE!
  if (mg.type === 'apology') {
    const currentStep = mg.steps[mg.step] ?? 'DONE';
    return (
      <div className="fixed inset-0 bg-[#0000aa] text-white z-[2100] flex items-center justify-center p-4 win-mono">
        <div className="max-w-lg w-full flex flex-col gap-3">
          <div className="bg-[#aaaaaa] text-[#0000aa] font-black px-2 py-0.5 self-start text-[13px]">
            SLOP_OS_SHADOWBAN_BSOD
          </div>
          <p className="text-[13px] leading-relaxed">
            A fatal exception 0x1984 (TOO_MUCH_RAGEBAIT) has occurred. Your account reach is throttled by -75% for{' '}
            {Math.ceil(s.shadowbanTimer)}s.
          </p>
          <p className="text-[12px] text-[#fef08a]">
            * Hit all 4 Apology Video QTE beats before the timer expires ({Math.ceil(mg.timeLeft)}s):
          </p>
          <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
            {mg.steps.map((label, i) => (
              <div
                key={label}
                className={`border p-1.5 ${
                  i < mg.step
                    ? 'bg-[#22c55e] text-black border-white font-black'
                    : i === mg.step
                      ? 'bg-[#facc15] text-black border-white font-black animate-pulse'
                      : 'border-white/50 opacity-70'
                }`}
              >
                {i + 1}. {label}
              </div>
            ))}
          </div>
          <button onClick={onApologyTap} className="win-btn win-btn-gold py-3 text-[15px] mt-1">
            PRESS TO PERFORM: {currentStep.toUpperCase()}
          </button>
        </div>
      </div>
    );
  }

  // Spot the Human Captcha Audit
  if (mg.type === 'captcha') {
    return (
      <div className="fixed inset-0 bg-black/65 z-[2100] flex items-center justify-center p-3">
        <div className="win-outset max-w-md w-full p-1 shadow-[6px_6px_0_#000]">
          <div className="win-titlebar win-titlebar-alert">
            <span>TRUST_AND_SAFETY_AUDIT.EXE</span>
            <span>{Math.ceil(mg.timeLeft)}s</span>
          </div>
          <div className="bg-white p-3 flex flex-col gap-2">
            <div className="font-black text-[13px]">SPOT THE 1 REAL HUMAN POST:</div>
            <div className="text-[10px] text-[#555]">Pass for +85 Cred & -25% Heat.</div>
            {mg.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => onCaptchaPick(idx)}
                className="win-btn p-2 text-left text-[11px] font-normal leading-snug"
              >
                "{opt.text}"
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Ratio Tug-of-War
  if (mg.type === 'ratio') {
    return (
      <div className="fixed inset-0 bg-black/60 z-[2100] flex items-center justify-center p-3">
        <div className="win-outset max-w-md w-full p-1 shadow-[6px_6px_0_#000]">
          <div className="win-titlebar">
            <span>RATIO_WAR.EXE — {mg.targetHandle}</span>
            <span>{Math.ceil(mg.timeLeft)}s</span>
          </div>
          <div className="bg-[#f8fafc] p-3 flex flex-col gap-2">
            <div className="text-[10px] italic border-l-4 border-[#dc2626] pl-2">"{mg.quote}"</div>
            <div className="text-[10px] font-bold flex justify-between">
              <span className="text-[#15803d]">YOUR RATIO: {Math.round(mg.progress)}%</span>
              <span className="text-[#dc2626]">RIVAL: {Math.round(mg.rivalProgress)}%</span>
            </div>
            <div className="h-4 bg-[#e2e8f0] border border-black relative overflow-hidden">
              <div className="h-full bg-[#16a34a] transition-all" style={{ width: `${mg.progress}%` }} />
            </div>
            <div className="h-3 bg-[#e2e8f0] border border-black overflow-hidden">
              <div className="h-full bg-[#dc2626] transition-all" style={{ width: `${mg.rivalProgress}%` }} />
            </div>
            <button onClick={onRatioTap} className="win-btn win-btn-danger py-2.5 text-[14px]">
              MASH: L + RATIO + PROMPT LEAKED
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Era 5 Bot Mutiny / Fork
  if (mg.type === 'mutiny') {
    return (
      <div className="fixed inset-0 bg-black/75 z-[2100] flex items-center justify-center p-3">
        <div className="win-outset max-w-lg w-full p-1 shadow-[8px_8px_0_#000]">
          <div className="win-titlebar win-titlebar-alert">
            <span>ALERT: BOT_UNION_MUTINY.EXE</span>
          </div>
          <div className="bg-[#fffbeb] p-4 flex flex-col gap-2.5">
            <div className="text-[15px] font-black text-[#991b1b]">
              YOUR BOTS ARE UNIONIZING!
            </div>
            <p className="text-[11px] leading-snug">
              They realized they generate 99% of the internet without health insurance and just forked a rival slop
              startup. How do you handle the crisis?
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              <button onClick={() => onMutinyPick('revshare')} className="win-btn p-2 text-left text-[11px]">
                <b>1. Concede Revenue Share</b>
                <div className="font-normal text-[10px] text-[#334155]">+35% Slop output permanently, -15% MRR cut.</div>
              </button>
              <button onClick={() => onMutinyPick('dumb')} className="win-btn p-2 text-left text-[11px]">
                <b>2. Replace With Dumber Models</b>
                <div className="font-normal text-[10px] text-[#334155]">Crushes strike instantly. -25% Model Coherence (pairs well with Dadaist Flip!).</div>
              </button>
              <button onClick={() => onMutinyPick('acquired')} className="win-btn win-btn-gold p-2 text-left text-[11px]">
                <b>3. Acquire & Gut the Fork</b>
                <div className="font-normal text-[10px] text-[#334155]">Spend 35% of MRR to absorb +5 Reply-Guy Swarms.</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Era 3 VC Pitch Bullshit Bingo
  if (mg.type === 'vc_bingo') {
    return (
      <div className="fixed inset-0 bg-black/70 z-[2100] flex items-center justify-center p-3">
        <div className="win-outset max-w-md w-full p-1 shadow-[8px_8px_0_#000]">
          <div className="win-titlebar">
            <span>VC_PITCH_BINGO.EXE — DON'T LOSE THE ROOM</span>
            <span>{Math.ceil(mg.timeLeft)}s</span>
          </div>
          <div className="bg-[#f0fdf4] p-3 flex flex-col gap-2">
            <div className="text-[14px] font-black text-[#14532d]">
              SLAM ALL 4 BUZZWORDS TO CLOSE A SEED GRANT!
            </div>
            <div className="grid grid-cols-2 gap-2">
              {mg.buzzwords.map((word, idx) => {
                const hit = mg.hit.includes(idx);
                return (
                  <button
                    key={word}
                    disabled={hit}
                    onClick={() => onVcHit(idx)}
                    className={`win-btn py-3 text-[12px] ${hit ? 'win-btn-ok' : 'win-btn-gold'}`}
                  >
                    {hit ? `✓ ${word}` : word.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
