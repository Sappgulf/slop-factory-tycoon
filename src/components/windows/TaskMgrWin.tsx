import { MarketDesk } from '../ShiftDesk';
import { FACTIONS } from '../../game/data/factions';
import { GameState } from '../../game/types';
import { RetroIcon } from '../RetroIcons';

export function TaskMgrWin({ s }: { s: GameState }) {
  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 bg-[#c0c0c0] win-scroll">
      <div className="win-inset bg-white p-1.5 text-[10px] flex justify-between win-mono">
        <span>HEAT: <b className={s.heat > 75 ? 'text-red-600' : ''}>{s.heat.toFixed(1)}%</b></span>
        <span>CRED: <b className="text-[#0369a1]">{Math.floor(s.cred)}</b></span>
        <span>FLOPs: <b>{s.computeUsed}/{s.computeCap}</b></span>
      </div>

      <MarketDesk s={s}/>
      {s.activeFeud && (
        <div className="bg-[#fef08a] border-2 border-[#dc2626] p-1.5 text-[10px] font-bold">
          ⚔️ FEUD ACTIVE: {s.activeFeud.a.toUpperCase()} vs {s.activeFeud.b.toUpperCase()} ({Math.ceil(s.activeFeud.timer)}s)
          <div className="text-[9px] font-normal">Keep every faction below 48% share to prevent feed wars.</div>
        </div>
      )}

      <div className="win-inset bg-white p-1.5 flex flex-col gap-2">
        <div className="text-[9px] font-bold text-[#555] border-b border-[#ccc] pb-0.5">
          BOT FACTION PROCESSES
        </div>
        {FACTIONS.map((f) => {
          const share = s.factionShares[f.id] || 0;
          const over = share > 48;
          return (
            <div key={f.id} className="text-[10px]">
              <div className="flex items-center justify-between mb-0.5">
                <span className="font-bold flex items-center gap-1">
                  <RetroIcon name={f.icon} size={13} /> {f.name}
                </span>
                <span className={`win-mono font-bold ${over ? 'text-red-600' : ''}`}>
                  {share.toFixed(1)}%{over ? ' !' : ''}
                </span>
              </div>
              <div className="h-[10px] bg-[#e2e8f0] border border-[#64748b] overflow-hidden">
                <div
                  className="h-full transition-all"
                  style={{ width: `${Math.min(100, share)}%`, background: f.color }}
                />
              </div>
              <div className="flex justify-between text-[8px] text-[#555] mt-0.5">
                <span>{f.role}</span>
                <span>Rival: {f.rival}</span>
              </div>
            </div>
          );
        })}
      </div>

      {s.mutinyOutcome && (
        <div className="win-inset bg-[#f0fdf4] p-1.5 text-[10px]">
          <b>MUTINY STATUS:</b> Resolved via <u>{s.mutinyOutcome.toUpperCase()}</u>.
        </div>
      )}
    </div>
  );
}
