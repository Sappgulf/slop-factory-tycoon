import { useState } from 'react';
import { BOARD_REVIEW, INHERITANCE_TERMS, dailyPlan, dailyReceipt, todayCode } from '../game/challenges';
import type { GameState } from '../game/types';
import { fmtMoney } from '../game/format';

const rule = '3:00 in-game. One 20-FLOP socket. No sponsor leases or acquisitions. Results stay separate from your career.';
export function DailyDesk({ saveCode, onPlay, onBack }:{
  saveCode?:string; onPlay:(code:string)=>boolean; onBack:()=>void;
}) {
  const [code,setCode] = useState(todayCode);
  const [msg,setMsg] = useState('');
  const [armed,setArmed] = useState('');
  const plan = dailyPlan(code);
  const launch = (next: string) => {
    const normalized = dailyPlan(next);
    if (!normalized) { setMsg('Enter a replay code like CURSE-2026-12-20.'); return; }
    if (saveCode && saveCode !== normalized.code && armed !== normalized.code) {
      setArmed(normalized.code);
      setMsg('Starting another code replaces the saved daily shift. Your career isn’t touched.');
      return;
    }
    if (!onPlay(normalized.code)) setMsg('That shift code could not be opened.');
  };
  return <div className="win-inset bg-[#fff8df] p-3 flex flex-col gap-2 text-[12px]">
    <strong className="text-[#582600] text-[16px]">CURSED SHIFT OF THE DAY</strong>
    <p>Pick today’s UTC seed or replay a code someone sent you. The union clocks in at 3:00.</p>
    <label className="flex flex-col gap-1 font-bold">UTC replay code
      <input className="win-inset bg-white px-2 py-2 min-w-0 win-mono" value={code} maxLength={16}
        onChange={e=>{setCode(e.target.value);setArmed('');setMsg('')}} />
    </label>
    {plan && <div className="bg-white border border-[#a4844e] p-2"><b>{plan.title}</b><br />Target: {plan.target} {plan.unit}. {rule}</div>}
    {msg && <p role="status" className="font-bold text-[#782d0b]">{msg}</p>}
    <button className="win-btn win-btn-ok min-h-[44px]" onClick={()=>launch(code)}>
      {armed === plan?.code ? 'Replace saved daily shift' : saveCode && saveCode === plan?.code ? 'Open saved shift' : 'Start cursed shift'}
    </button>
    {saveCode && saveCode !== plan?.code && <button className="win-btn min-h-[44px]" onClick={()=>launch(saveCode)}>Open saved {saveCode}</button>}
    <button className="win-btn min-h-[44px]" onClick={onBack}>Back</button>
  </div>;
}

export function RunStatus({s, onLeave}:{s:GameState;onLeave:()=>void}) {
  const daily = s.daily ? dailyPlan(s.daily.code) : null;
  if (daily) {
    const sec=Math.max(0,Math.ceil(daily.seconds-s.playTimeSec));
    const clock = Math.floor(sec/60) + ':' + String(sec%60).padStart(2,'0');
    return <div className="shrink-0 bg-[#fff3bc] border-b border-black text-black px-2 py-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] z-[950]" aria-label="Cursed shift progress">
      <b className="win-mono">CURSED SHIFT · {clock}</b>
      <span>{Math.floor(s.strategy[daily.metric])}/{daily.target} {daily.unit}</span>
      <button className="win-btn px-2 py-1" onClick={onLeave}>Save &amp; return to career</button>
    </div>;
  }
  const inherit = s.inheritance;
  if (!inherit) return null;
  const terms = INHERITANCE_TERMS[inherit.kind];
  const status = inherit.kind !== 'vc_exit' ? terms.cost : inherit.board === 'passed' ? 'Board target met.'
    : inherit.board === 'withholding' ? 'Board withholding 25% until $5,000 booked.'
    : `Book ${fmtMoney(BOARD_REVIEW.receipts)} by 0:45: ${fmtMoney(s.strategy.receipts)} booked.`;
  return <div className="shrink-0 border-b border-black bg-[#eef5e3] px-2 py-1 text-[11px]" aria-label="Inherited consequences"
    title={`${terms.benefit} ${terms.cost}`}><b>{terms.title}:</b> {status}</div>;
}

export function DailyResults({s,onReplay,onLeave}:{s:GameState;onReplay:()=>void;onLeave:()=>void}) {
  const [copied,setCopied] = useState(false);
  const [fallback,setFallback] = useState(false);
  const receipt = dailyReceipt(s);
  if (!receipt || !s.daily?.result) return null;
  const copy = async () => {
    try { await navigator.clipboard.writeText(receipt); setCopied(true); }
    catch { setFallback(true); }
  };
  return <div role="dialog" aria-modal="true" aria-label="Cursed shift receipt"
    className="fixed inset-0 z-[3000] flex items-center-safe justify-center p-3 bg-black/85 overflow-y-auto">
    <div className="win-outset w-full max-w-lg p-1">
      <div className="win-titlebar">CURSED_SHIFT_RECEIPT.TXT</div>
      <div className="bg-[#fff8df] p-3 flex flex-col gap-2 text-[12px]">
        <h2 className="text-[#581a0a] font-black text-[22px]">{s.daily.result.success ? 'Shift cleared' : 'Union walkout'}</h2>
        <p>{s.daily.result.success ? 'You hit the target before the crew clocked out.' : 'The crew clocked out before you hit the target.'} Career progress is unchanged.</p>
        <textarea readOnly aria-label="Replayable receipt" value={receipt} rows={7}
          className="win-inset bg-white p-2 win-mono w-full min-w-0 text-[11px]"
          onFocus={e=>{if(fallback)e.target.select()}} />
        <button className="win-btn min-h-[44px]" onClick={copy}>{copied ? 'Receipt copied' : 'Copy shift receipt'}</button>
        {fallback && <p role="status">Clipboard unavailable. Select and copy the receipt above.</p>}
        <div className="grid grid-cols-2 gap-2">
          <button className="win-btn min-h-[44px]" onClick={onReplay}>Replay same code</button>
          <button className="win-btn win-btn-ok min-h-[44px]" onClick={onLeave}>Return to career</button>
        </div>
      </div>
    </div>
  </div>;
}
