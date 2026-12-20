import { PLATFORMS } from '../../game/data/platforms';
import { fmtMoney } from '../../game/format';
import { GameState } from '../../game/types';
import { RetroIcon } from '../RetroIcons';

export function GraveyardWin({
  s,
  onAcquire,
}: {
  s: GameState;
  onAcquire: (id: string, mode: 'gutted' | 'enshittified') => void;
}) {
  if (s.daily) return <p className="p-3 text-[12px]">Acquisitions are closed during cursed shifts.</p>;
  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 bg-[#f8fafc] win-scroll">
      <div className="bg-[#1e3a8a] text-white px-2 py-1 text-[10px] font-bold flex justify-between">
        <span>NETSCAPE GRAVEYARD DIRECTORY</span>
        <span>OWNED: {Object.keys(s.platforms).length}/{PLATFORMS.length}</span>
      </div>
      <div className="text-[9px] text-[#475569] px-1">
        <b>Gut:</b> Instant DIR% & huge Slop multiplier (+Heat). <b>Enshittify:</b> Steady compounding MRR.
      </div>
      <div className="flex flex-col gap-1.5">
        {PLATFORMS.map((p) => {
          const owned = s.platforms[p.id];
          const canBuy = !owned && s.mrr >= p.costMrr;
          return (
            <div
              key={p.id}
              className={`border p-1.5 flex flex-col gap-1 ${
                owned ? 'bg-[#dcfce7] border-[#16a34a]' : 'bg-white border-[#94a3b8]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <RetroIcon name={p.icon} size={16} />
                  <div className="min-w-0">
                    <div className="font-bold text-[11px] truncate">
                      {p.name} <span className="text-[9px] text-[#64748b]">({p.parodyOf})</span>
                    </div>
                    <div className="text-[9px] text-[#334155] truncate">{p.desc}</div>
                  </div>
                </div>
                {owned ? (
                  <span className="bg-[#16a34a] text-white px-1.5 py-0.5 text-[9px] font-black uppercase shrink-0">
                    {owned}
                  </span>
                ) : (
                  <span className="win-mono text-[10px] font-bold text-[#15803d] shrink-0">
                    {fmtMoney(p.costMrr)}
                  </span>
                )}
              </div>
              {!owned && (
                <div className="grid grid-cols-2 gap-1">
                  <button
                    disabled={!canBuy}
                    onClick={() => onAcquire(p.id, 'gutted')}
                    className="win-btn win-btn-danger py-1 text-[9px]"
                  >
                    GUT ({p.gutSlopMult}x Slop, +{p.gutDirBoost}% DIR)
                  </button>
                  <button
                    disabled={!canBuy}
                    onClick={() => onAcquire(p.id, 'enshittified')}
                    className="win-btn win-btn-ok py-1 text-[9px]"
                  >
                    ENSHITTIFY (+{fmtMoney(p.enshittifyMrrPerSec)}/s)
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
