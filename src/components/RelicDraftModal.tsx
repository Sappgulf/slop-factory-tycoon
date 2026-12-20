import { projectRelic } from '../game/engine';
import { fmt } from '../game/format';
import { RELICS } from '../game/data/classes';
import { GameState } from '../game/types';
import { RetroIcon } from './RetroIcons';

export function RelicDraftModal({
  s,
  onPick,
}: {
  s: GameState;
  onPick: (id: string) => void;
}) {
  const delta=(n:number)=>n===0?'±0':(n>0?'+':'−')+(Math.abs(n)<1?Math.abs(n).toFixed(2):fmt(Math.abs(n)));
  const draft = s.relicDraftQueue[0];
  if (!draft || draft.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-black/70 z-[2000] flex items-center justify-center p-3">
      <div className="win-outset max-h-full overflow-y-auto max-w-[740px] w-full p-1 shadow-[8px_8px_0_#000]">
        <div className="win-titlebar">
          <span>PIVOT_MEMO_INSTALL_DISK_1_OF_3.EXE</span>
          <span className="text-[10px]">PICK 1 RELIC</span>
        </div>
        <div className="bg-[#0f172a] text-white p-4 flex flex-col gap-3">
          <div className="text-center">
            <div className="text-[18px] font-black tracking-wide text-[#facc15]">
              ★ PIVOT MEMO — DRAFT A CURSED RELIC ★
            </div>
            <div className="text-[11px] text-[#94a3b8]">
              Permanent synergy for this run. {s.relicDraftQueue.length > 1 ? `(${s.relicDraftQueue.length} drafts queued)` : ''}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {draft.map((id) => {
              const r = RELICS.find((x) => x.id === id);
              if (!r) return null;
              const p=projectRelic(s,id);
              const foilClass =
                r.rarity === 'gold' ? 'foil-gold' : r.rarity === 'crimson' ? 'foil-crimson' : 'foil-cyan';
              return (
                <button
                  key={r.id}
                  onClick={() => onPick(r.id)}
                  className={`${foilClass} p-[3px] border-0 cursor-pointer transition-transform hover:-translate-y-1.5 hover:scale-[1.03] text-left`}
                >
                  <div className="bg-[#0b1120] text-white p-3 h-full flex flex-col items-center text-center gap-2">
                    <div className="w-12 h-12 bg-white/10 border-2 border-white/40 flex items-center justify-center">
                      <RetroIcon name={r.icon} size={30} />
                    </div>
                    <div className="font-black text-[13px] leading-tight uppercase tracking-wide">
                      {r.name}
                    </div>
                    <div className="text-[11px] font-bold text-[#4ade80] leading-snug">{r.effect}</div>
                    <div className="w-full text-left text-[10px] leading-relaxed text-slate-200 bg-slate-800 px-2 py-1">
                      <b className="text-cyan-200">If installed now</b><br/>
                      Slop/s {delta(p.output)} · $/s {delta(p.revenue)}<br/>
                      Heat/s {delta(p.heat)} · Free compute {delta(p.room)}<br/>
                      Post {delta(p.click)}<br/>
                      Next buys: bots {delta(Math.round((p.bots-1)*100))}%, hardware {delta(Math.round((p.hardware-1)*100))}%
                    </div>
                    <div className="text-[10px] text-[#fca5a5] border-t border-white/15 pt-1.5 w-full mt-auto">
                      ⚠ {r.tradeoff}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
