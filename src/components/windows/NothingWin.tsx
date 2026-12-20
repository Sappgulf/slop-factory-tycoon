import { marketStake, marketTerms } from '../../game/nothingDesk';
import { getChudTitle } from '../../game/data/terminalData';
import { fmtMoney } from '../../game/format';
import { GameState } from '../../game/types';

export function NothingWin({
  s,
  onBet,
  onPanic,
}: {
  s: GameState;
  onBet: (side: 'nothing' | 'something', pct: number) => void;
  onPanic: () => void;
}) {
  const hist = s.ecgHistory.length >= 2 ? s.ecgHistory : new Array(24).fill(0);
  const pts = hist
    .map((v, i) => {
      const x = (i / (hist.length - 1)) * 340;
      const y = 52 - (v / 100) * 42;
      return `${x.toFixed(1)},${Math.max(4, Math.min(76, y)).toFixed(1)}`;
    })
    .join(' ');

  const terms=marketTerms(s), receipt=s.nothingReceipt;
  const resultCash=receipt?receipt.payout-receipt.stake:0;
  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 bg-[#090d0b] text-[#4ade80] win-mono win-scroll">
      {/* Live Headline Ticker */}
      <div className="bg-[#450a0a] border border-[#ef4444] text-[#fca5a5] px-2 py-1 text-[10px] font-bold overflow-hidden whitespace-nowrap w-full">
        <div className="ticker-run inline-block">
          🚨 BREAKING: {s.nothingHeadline} — STATUS: 0.00% NOTHING
        </div>
      </div>

      {/* Glowing ECG Oscilloscope */}
      <div className="border-2 border-[#166534] bg-[#020604] p-1 relative">
        <div className="flex justify-between text-[10px] font-bold px-1">
          <span className={s.panicTimer > 0 ? 'text-[#f87171] animate-pulse' : 'text-[#4ade80]'}>
            NOTHING INDEX: {s.panicTimer > 0 ? `${s.nothingIndex.toFixed(1)}% -> 0.00%` : '0.00% [NOTHING]'}
          </span>
          <span className="text-[#facc15]">
            {s.overBackOsc > 20 ? "WE'RE SO BACK" : s.overBackOsc < -20 ? "IT'S SO OVER" : 'FLATLINE'}
          </span>
        </div>
        <svg viewBox="0 0 340 80" className="w-full h-[84px]">
          <line x1="0" y1="52" x2="340" y2="52" stroke="#14532d" strokeDasharray="3 3" />
          <polyline
            points={pts}
            fill="none"
            stroke={s.panicTimer > 0 ? '#ef4444' : '#4ade80'}
            strokeWidth="2.5"
          />
        </svg>
      </div>

      {/* Chud Oracle Streak */}
      <div className="flex justify-between items-center border border-[#166534] px-2 py-1 text-[10px]">
        <span>
          STREAK: <b className="text-[#facc15]">{s.chudStreak}</b> ({getChudTitle(s.chudStreak)})
        </span>
        <span>BEST: {s.meta.bestChudStreak}</span>
      </div>

      {/* Prediction Market */}
      <div className="border border-[#334155] bg-[#0f172a] p-2 text-white flex flex-col gap-1.5">
        <div className="text-[10px] font-bold text-[#facc15]">PREDICTION MARKET (BAL: {fmtMoney(s.mrr)})</div>
        {s.openBet ? (
          <div className="text-[10px] text-[#38bdf8] animate-pulse">
            ACTIVE BET: {s.openBet.side.toUpperCase()} ({fmtMoney(s.openBet.stake)}) — resolves in{' '}
            {Math.max(0, Math.ceil(s.openBet.resolvesAt - s.playTimeSec))}s
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => onBet('nothing', 0.2)}
              disabled={s.mrr < 10}
              className="win-btn win-btn-ok py-1.5 text-[10px]"
            >
              BET NOTHING ({fmtMoney(marketStake(s.mrr,.2))})
              <div className="text-[9px] font-normal">Pays {terms.nothingPayout.toFixed(2)}x</div>
            </button>
            <button
              onClick={() => onBet('something', 0.15)}
              disabled={s.mrr < 10}
              className="win-btn win-btn-danger py-1.5 text-[10px]"
            >
              SOMETHING? ({fmtMoney(marketStake(s.mrr,.15))})
              <div className="text-[9px] font-normal">100x ({(terms.somethingOdds*100).toFixed(1).replace(/\.0$/,'')}% odds)</div>
            </button>
          </div>
        )}
      </div>

      {receipt&&<section aria-label="Last market result" className="border border-[#166534] px-2 py-1 text-[10px]">
        <strong>{receipt.actual==='nothing'?'Absolutely nothing happened.':'Something actually happened.'}</strong>
        <p className="text-[#bbf7d0]">{receipt.headline}</p>
        <p>You called {receipt.side}. Staked {fmtMoney(receipt.stake)} · Returned {fmtMoney(receipt.payout)} · {resultCash>=0?'+':'−'}{fmtMoney(Math.abs(resultCash))} net</p>
      </section>}

      {/* Controlled Panic Button */}
      <button
        onClick={onPanic}
        disabled={s.panicCooldown > 0 || s.cred < terms.panicCost || s.panicTimer > 0}
        className="win-btn win-btn-gold py-2 text-[11px]"
      >
        {s.panicTimer > 0
          ? `🔥 FAKE PANIC ACTIVE (${Math.ceil(s.panicTimer)}s — ${terms.panicRevenue}× CPM!)`
          : s.panicCooldown > 0
            ? `SIREN COOLDOWN (${Math.ceil(s.panicCooldown)}s)`
            : `🚨 MANUFACTURE FAKE PANIC (${terms.panicCost} Cred)`}
      </button>
    </div>
  );
}
