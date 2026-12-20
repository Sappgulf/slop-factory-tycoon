import { routeProgress } from '../../game/strategy';
import { CAP_PERKS } from '../../game/data/capTable';
import { calcExitEquity } from '../../game/engine';
import { GameState } from '../../game/types';

export function CapTableWin({
  s,
  onBuyPerk,
  onExit,
  onNewRun,
}: {
  s: GameState;
  onBuyPerk: (id: string) => void;
  onExit: () => void;
  onNewRun: () => void;
}) {
  const canExit = routeProgress(s,'vc_exit').ready;
  const previewEq = calcExitEquity(s);

  const branches: { id: 'infra' | 'dark' | 'collapse' | 'house'; label: string }[] = [
    { id: 'infra', label: 'Infrastructure' },
    { id: 'dark', label: 'Dark Arts' },
    { id: 'collapse', label: 'Collapse' },
    { id: 'house', label: 'The House' },
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 win-scroll">
      <div className="win-inset bg-[#fef08a] p-2 text-[10px] flex items-center justify-between gap-2">
        <div>
          <div className="font-black text-[12px]">💎 EXIT EQUITY: {s.meta.exitEquity}</div>
          <div className="text-[9px]">
            Permanent Multiplier: <b>{(1 + s.meta.exitEquity * 0.25).toFixed(2)}x</b> · Total Exits: {s.meta.totalExits}
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          <button onClick={onNewRun} className="win-btn px-2 py-1 text-[9px]">
            NEW RUN
          </button>
          <button
            disabled={!canExit}
            onClick={onExit}
            className="win-btn win-btn-gold px-2 py-1 text-[9px]"
            title="From Era 4, after earning $25,000 in gross revenue and securing a sponsor or monetized site."
          >
            VC EXIT (+{previewEq})
          </button>
        </div>
      </div>

      {!canExit && (
        <div className="text-[9px] text-[#444] px-1">
          Reach <b>Era 4</b> and collect <b>$25,000 in gross revenue</b> plus a signed sponsor or monetized site to cash out. Booked so far: ${Math.floor(s.strategy.receipts).toLocaleString()}.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {branches.map((br) => (
          <div key={br.id} className="win-inset bg-white p-1.5 flex flex-col gap-1">
            <div className="text-[10px] font-black text-[#000080] border-b border-[#cbd5e1] pb-0.5 uppercase">
              {br.label}
            </div>
            {CAP_PERKS.filter((p) => p.branch === br.id).map((p) => {
              const owned = s.meta.unlockedPerks.includes(p.id);
              const reqMet = !p.requires || s.meta.unlockedPerks.includes(p.requires);
              const canBuy = !owned && reqMet && s.meta.exitEquity >= p.cost;
              return (
                <div
                  key={p.id}
                  className={`border p-1 text-[9px] flex items-center justify-between gap-1 ${
                    owned ? 'bg-[#dcfce7] border-[#16a34a]' : reqMet ? 'bg-[#f8fafc] border-[#94a3b8]' : 'bg-[#e2e8f0] opacity-60'
                  }`}
                >
                  <div>
                    <div className="font-bold">{p.name}</div>
                    <div className="text-[#475569] leading-tight">{p.desc}</div>
                  </div>
                  {owned ? (
                    <span className="font-black text-[#15803d] shrink-0">✓</span>
                  ) : (
                    <button
                      disabled={!canBuy}
                      onClick={() => onBuyPerk(p.id)}
                      className="win-btn px-1.5 py-0.5 text-[9px] shrink-0"
                    >
                      {p.cost} EQ
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
