import { useEffect, useState } from 'react';
import { fmt } from '../game/format';

export type FloatBurst = { id: number; x: number; y: number; text: string; isCrit: boolean };

let listeners: ((b: FloatBurst) => void)[] = [];
let seq = 1;

export function emitFloatBurst(x: number, y: number, amount: number, isCrit: boolean) {
  const b: FloatBurst = {
    id: seq++,
    x,
    y,
    text: isCrit ? `VIRAL! +${fmt(amount)}` : `+${fmt(amount)}`,
    isCrit,
  };
  listeners.forEach((fn) => fn(b));
}

export function CanvasFX() {
  const [bursts, setBursts] = useState<FloatBurst[]>([]);

  useEffect(() => {
    const handler = (b: FloatBurst) => {
      setBursts((prev) => [...prev.slice(-18), b]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== b.id));
      }, 880);
    };
    listeners.push(handler);
    return () => {
      listeners = listeners.filter((fn) => fn !== handler);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[1500] overflow-hidden">
      {bursts.map((b) => (
        <div
          key={b.id}
          style={{ left: b.x, top: b.y }}
          className={`float-pop absolute font-black whitespace-nowrap ${
            b.isCrit
              ? 'text-[16px] text-[#facc15] [text-shadow:2px_2px_0_#000,-1px_-1px_0_#dc2626]'
              : 'text-[13px] text-[#4ade80] [text-shadow:1px_1px_0_#000]'
          }`}
        >
          {b.text}
        </div>
      ))}
    </div>
  );
}
