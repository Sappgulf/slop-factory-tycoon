import { fmtMoney } from '../../game/format';
import { GameState } from '../../game/types';

export function MrrPaintWin({ s }: { s: GameState }) {
  const hist = s.mrrHistory.length >= 2 ? s.mrrHistory : [0, 1, 2, 4];
  const maxVal = Math.max(1, ...hist);
  const points = hist
    .map((v, i) => {
      const x = 18 + (i / (hist.length - 1)) * 224;
      const y = 92 - (v / maxVal) * 66;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="flex-1 min-h-0 flex p-1 gap-1 bg-[#c0c0c0]">
      {/* Fake MS Paint Tool Strip */}
      <div className="w-7 flex flex-col gap-0.5 shrink-0 text-[10px]">
        {['✎', '🖌', 'A', '╱', '▢', '○'].map((t, i) => (
          <div key={i} className="win-btn h-5 flex items-center justify-center text-[10px] opacity-80">
            {t}
          </div>
        ))}
      </div>

      {/* Crayon Chart Canvas */}
      <div className="flex-1 win-inset bg-white relative flex items-center justify-center overflow-hidden p-1">
        <svg viewBox="0 0 260 110" className="w-full h-full">
          <text x="24" y="18" fill="#15803d" fontWeight="900" fontSize="13" fontFamily="Comic Sans MS, cursive">
            MRR GO UP!!! $$$
          </text>
          <text x="24" y="34" fill="#0f766e" fontWeight="700" fontSize="10" fontFamily="monospace">
            {fmtMoney(s.mrr)} ({fmtMoney(s.mrrPerSec)}/s)
          </text>
          <line x1="16" y1="95" x2="245" y2="95" stroke="#000" strokeWidth="2" />
          <line x1="16" y1="95" x2="16" y2="25" stroke="#000" strokeWidth="2" />
          <polyline
            points={points}
            fill="none"
            stroke="#16a34a"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="242,24 231,29 240,36" fill="#16a34a" />
        </svg>
      </div>
    </div>
  );
}
