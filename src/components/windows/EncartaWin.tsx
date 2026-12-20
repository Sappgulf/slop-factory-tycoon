import { GameState } from '../../game/types';

export function EncartaWin({ s }: { s: GameState }) {
  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 bg-[#fefce8] win-scroll">
      <div className="bg-[#1d4ed8] text-white px-2 py-1 text-[10px] font-bold flex justify-between">
        <span>ENCARTA SLOP CD-ROM — HALLUCINATION ARCHIVE</span>
        <span>{s.wiki.length} ENTRIES</span>
      </div>
      <div className="text-[9px] text-[#475569]">
        Status: {s.wikiFactImmune ? <b className="text-[#15803d]">CANONIZED (+Cred & 1.4x MRR)</b> : 'Unverified delusions (unlock Fact-Check Immunity in TECH).'}
      </div>
      {s.wiki.length === 0 ? (
        <div className="win-inset bg-white p-4 text-center text-[10px] text-[#666]">
          Drop Coherence below 55% in Era 5+ for your bots to start inventing fake history.
        </div>
      ) : (
        s.wiki.map((entry) => (
          <div key={entry.id} className="win-inset bg-white p-2 text-[10px]">
            <div className="flex justify-between font-black text-[#1e3a8a]">
              <span>{entry.title}</span>
              <span>[{entry.year}]</span>
            </div>
            <p className="my-1 leading-snug text-[#111]">{entry.summary}</p>
            <div className="text-[9px] italic text-[#64748b]">Source: {entry.citation}</div>
          </div>
        ))
      )}
    </div>
  );
}
