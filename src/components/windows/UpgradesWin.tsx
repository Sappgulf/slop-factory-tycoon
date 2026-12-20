import { UPGRADES } from '../../game/data/upgrades';
import { fmt, fmtMoney } from '../../game/format';
import { GameState } from '../../game/types';
import { RetroIcon } from '../RetroIcons';

export function UpgradesWin({
  s,
  onBuy,
  onPirate,
}: {
  s: GameState;
  onBuy: (id: string) => void;
  onPirate: () => void;
}) {
  const available = UPGRADES.filter(
    (u) => !s.upgrades[u.id] && u.era <= s.era + 1 && (!u.requiresGen || (s.generators[u.requiresGen] || 0) > 0)
  );
  const owned = UPGRADES.filter((u) => s.upgrades[u.id]);

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5">
      {/* Shareware Nag Gag in Era 6+ */}
      {s.proNagVisible && !s.piratedPro && (
        <div className="bg-[#fef08a] border-2 border-[#dc2626] p-1.5 flex items-center justify-between gap-2">
          <div className="text-[10px] leading-tight">
            <div className="font-black text-[#991b1b]">SlopFactory Pro — $49/mo</div>
            <div>Remove zero ads & unlock +50% Slop!</div>
          </div>
          <button onClick={onPirate} className="win-btn win-btn-danger px-2 py-1 text-[10px] shrink-0">
            PIRATE ($0)
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 win-inset bg-white p-1.5 win-scroll flex flex-col gap-1">
        {available.length === 0 && (
          <div className="text-center text-[10px] text-[#666] py-4">
            All current upgrades installed. Keep scaling Dead Internet!
          </div>
        )}
        {available.map((u) => {
          const bal = u.currency === 'slop' ? s.slop : u.currency === 'mrr' ? s.mrr : s.cred;
          const canBuy = bal >= u.cost;
          const costStr =
            u.currency === 'mrr'
              ? fmtMoney(u.cost)
              : u.currency === 'cred'
                ? `${u.cost} CRED`
                : `${fmt(u.cost)} SLOP`;
          return (
            <div key={u.id} className="border border-[#94a3b8] bg-[#f8fafc] p-1.5 flex items-center gap-1.5">
              <div className="w-7 h-7 bg-[#e2e8f0] border border-[#666] flex items-center justify-center shrink-0">
                <RetroIcon name={u.icon} size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-[10px] truncate">{u.name}</div>
                <div className="text-[9px] text-[#444] leading-tight">{u.desc}</div>
              </div>
              <button
                onClick={() => onBuy(u.id)}
                disabled={!canBuy}
                className="win-btn px-2 py-1 text-[9px] win-mono shrink-0"
              >
                {costStr}
              </button>
            </div>
          );
        })}

        {owned.length > 0 && (
          <>
            <div className="text-[9px] font-bold text-[#666] pt-2 border-t border-[#ccc]">
              INSTALLED ({owned.length})
            </div>
            <div className="flex flex-wrap gap-1">
              {owned.map((u) => (
                <span key={u.id} className="bg-[#dcfce7] border border-[#16a34a] px-1 py-0.5 text-[9px]">
                  ✓ {u.name}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
