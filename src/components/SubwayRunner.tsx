import { useEffect, useState } from 'react';

// Compact, hilarious 3-lane playable retention mini-game inside a retro window!
export function SubwayRunner({
  onFinish,
  onClose,
}: {
  onFinish: (score: number) => void;
  onClose: () => void;
}) {
  const [lane, setLane] = useState(1); // 0, 1, 2
  const [obstacles, setObstacles] = useState<{ id: number; lane: number; y: number }[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') setLane((l) => Math.max(0, l - 1));
      if (e.key === 'ArrowRight' || e.key === 'd') setLane((l) => Math.min(2, l + 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (done) return;
    let seq = 1;
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0.12) {
          setDone(true);
          return 0;
        }
        return t - 0.12;
      });
      setScore((sc) => sc + 1);
      setObstacles((prev) => {
        const moved = prev.map((o) => ({ ...o, y: o.y + 11 })).filter((o) => o.y < 110);
        if (Math.random() < 0.28) {
          moved.push({ id: seq++, lane: Math.floor(Math.random() * 3), y: -8 });
        }
        return moved;
      });
    }, 120);
    return () => window.clearInterval(timer);
  }, [done]);

  useEffect(() => {
    if (done) return;
    const hit = obstacles.some((o) => o.lane === lane && o.y >= 74 && o.y <= 92);
    if (hit) {
      setScore((sc) => Math.max(0, sc - 6));
      setObstacles((prev) => prev.filter((o) => !(o.lane === lane && o.y >= 74 && o.y <= 92)));
    }
  }, [obstacles, lane, done]);

  return (
    <div role="region" aria-label="Subway Focus" className="win-outset w-[236px] fixed left-1/2 -translate-x-1/2 md:left-4 md:translate-x-0 bottom-14 md:bottom-12 z-[1250] p-1 shadow-[5px_5px_0_rgba(0,0,0,0.55)]">
      <div className="win-titlebar">
        <span>SUBWAY_FOCUS.EXE</span>
        <button onClick={onClose} aria-label="Close Subway Focus" className="win-btn w-4 h-3.5 text-[9px] leading-none">
          ×
        </button>
      </div>
      <div className="bg-[#0f172a] text-white p-1.5 flex flex-col gap-1">
        <div className="flex justify-between text-[9px] win-mono">
          <span>PTS: {score}</span>
          <span className="text-[#facc15]">{timeLeft.toFixed(1)}s</span>
        </div>

        <div className="relative h-[132px] bg-[#1e293b] border border-[#475569] overflow-hidden grid grid-cols-3">
          <div className="border-r border-dashed border-white/20" />
          <div className="border-r border-dashed border-white/20" />
          {obstacles.map((o) => (
            <div
              key={o.id}
              className="absolute text-[18px] leading-none -translate-x-1/2"
              style={{
                left: `${o.lane * 33.33 + 16.66}%`,
                top: `${o.y}%`,
              }}
            >
              🚧
            </div>
          ))}
          <div
            role="img" aria-label={'Runner in '+['left','center','right'][lane]+' lane'}
            className="absolute bottom-2 text-[22px] leading-none -translate-x-1/2 transition-all duration-75"
            style={{ left: `${lane * 33.33 + 16.66}%` }}
          >
            🤖
          </div>
        </div>

        {done ? (
          <button
            onClick={() => {
              onFinish(score);
              onClose();
            }}
            className="win-btn win-btn-ok subway-action py-1 text-[10px]"
          >
            CLAIM +50% RETENTION ({score})
          </button>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            <button onClick={() => setLane(0)} aria-label="Left lane" aria-pressed={lane===0} className="win-btn subway-action py-0.5 text-[10px]">◀</button>
            <button onClick={() => setLane(1)} aria-label="Center lane" aria-pressed={lane===1} className="win-btn subway-action py-0.5 text-[10px]">●</button>
            <button onClick={() => setLane(2)} aria-label="Right lane" aria-pressed={lane===2} className="win-btn subway-action py-0.5 text-[10px]">▶</button>
          </div>
        )}
      </div>
    </div>
  );
}
