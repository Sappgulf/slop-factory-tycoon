import { GameState } from '../../game/types';

export function AimWin({
  s,
  onResolve,
}: {
  s: GameState;
  onResolve: (id: string, choice: 'A' | 'B') => void;
}) {
  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 bg-[#fef9c3] win-scroll">
      <div className="bg-[#facc15] border border-black px-2 py-1 text-[10px] font-black flex justify-between">
        <span>AIM_SLOP — BUDDY INBOX</span>
        <span>UNREAD: {s.dms.filter((d) => !d.resolved).length}</span>
      </div>
      {s.dms.length === 0 ? (
        <div className="win-inset bg-white p-4 text-center text-[10px] text-[#666]">
          No unhinged DMs yet. Check back soon.
        </div>
      ) : (
        s.dms.map((dm) => (
          <div key={dm.id} className="win-inset bg-white p-2 text-[10px] flex flex-col gap-1">
            <div className="flex justify-between">
              <b className="text-[#1d4ed8]">{dm.from}</b>
              <span className="text-[9px] text-[#666]">{dm.role}</span>
            </div>
            <div className="font-bold">Re: {dm.subject}</div>
            <div className="text-[#222] leading-snug">{dm.body}</div>
            {dm.resolved ? (
              <div className="bg-[#dcfce7] border border-[#16a34a] px-1.5 py-0.5 text-[9px] font-bold">
                ✓ {dm.outcomeText}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1 mt-0.5">
                <button onClick={() => onResolve(dm.id, 'A')} className="win-btn win-btn-gold py-1 text-[9px]">
                  {dm.choiceA.label}
                  <div className="font-normal text-[8px]">{dm.choiceA.effectDesc}</div>
                </button>
                <button onClick={() => onResolve(dm.id, 'B')} className="win-btn py-1 text-[9px]">
                  {dm.choiceB.label}
                  <div className="font-normal text-[8px]">{dm.choiceB.effectDesc}</div>
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
