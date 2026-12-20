import { useEffect, useRef } from 'react';
import { fmt, fmtMoney } from '../../game/format';
import { GameState } from '../../game/types';
import { emitFloatBurst } from '../CanvasFX';

// Live animated miniature Slop Factory inside a Win98 security camera window!
export function FactoryCamWin({
  s,
  onClickBoost,
}: {
  s: GameState;
  onClickBoost: () => { gained: number; isCrit: boolean };
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef(s);
  const sparksRef = useRef<{ x: number; y: number; vx: number; vy: number; life: number; color: string }[]>([]);
  const shakeRef = useRef(0);
  stateRef.current = s;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const st = stateRef.current;
      const speedMult = st.meta.reducedMotion ? 0 : st.overclock ? 1.85 : 1;
      t += dt * speedMult;

      ctx.save();
      if (shakeRef.current > 0 && !st.meta.reducedMotion) {
        ctx.translate((Math.random() - 0.5) * shakeRef.current, (Math.random() - 0.5) * shakeRef.current);
        shakeRef.current = Math.max(0, shakeRef.current - dt * 28);
      }

      const W = canvas.width;
      const H = canvas.height;
      const totalBots = Object.values(st.generators).reduce((a, b) => a + b, 0);
      const visibleWorkers = Math.min(6, Math.max(1, Math.floor(totalBots / 2) + (totalBots > 0 ? 1 : 0)));
      const computePct = Math.min(1.2, st.computeUsed / Math.max(1, st.computeCap));

      // Sky / Background
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, st.panicTimer > 0 ? '#3b0712' : st.era >= 6 ? '#091a10' : '#1e293b');
      skyGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle floating pixel clouds
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let i = 0; i < 3; i++) {
        const cx = ((t * 10 + i * 115) % (W + 60)) - 30;
        ctx.fillRect(cx, 16 + i * 14, 34, 8);
        ctx.fillRect(cx + 8, 10 + i * 14, 18, 6);
      }

      // Ground island
      ctx.fillStyle = '#334155';
      ctx.fillRect(10, 128, W - 20, 40);
      ctx.fillStyle = '#475569';
      ctx.fillRect(10, 128, W - 20, 5);

      // GPU Cooling Lake (left)
      ctx.fillStyle = st.throttled ? '#dc2626' : computePct > 0.7 ? '#f59e0b' : '#0ea5e9';
      ctx.fillRect(16, 134, 72, 26);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 3; i++) {
        const ry = 136 + ((t * 18 + i * 9) % 20);
        ctx.fillRect(22 + i * 20, ry, 12, 2);
      }
      // Steam puffs rising from lake
      const steamRate = st.throttled ? 5 : Math.max(1, Math.floor(computePct * 4));
      for (let i = 0; i < steamRate; i++) {
        const py = 128 - ((t * 28 + i * 19) % 46);
        const px = 28 + i * 12 + Math.sin(t * 3 + i) * 4;
        ctx.fillStyle = `rgba(226,232,240,${Math.max(0, 0.55 - (128 - py) / 70)})`;
        ctx.beginPath();
        ctx.arc(px, py, 5 + (128 - py) / 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 8px monospace';
      ctx.fillText(st.throttled ? 'LAKE BOILING!' : 'GPU LAKE', 22, 152);

      // Main Factory Building
      ctx.fillStyle = '#64748b';
      ctx.fillRect(98, 60, 152, 72);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.strokeRect(98, 60, 152, 72);

      // Smokestack
      ctx.fillStyle = '#475569';
      ctx.fillRect(216, 32, 18, 28);
      for (let i = 0; i < 4; i++) {
        const py = 28 - ((t * 22 + i * 14) % 34);
        const px = 225 + Math.sin(t * 2 + i) * 6 + (28 - py) * 0.4;
        ctx.fillStyle = `rgba(148,163,184,${Math.max(0, 0.7 - (28 - py) / 45)})`;
        ctx.beginPath();
        ctx.arc(px, py, 5 + (28 - py) / 9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rooftop NOTHING Siren Beacon
      const sirenOn = st.panicTimer > 0 || st.humanAlert !== null;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(106, 40, 56, 20);
      ctx.fillStyle = sirenOn && Math.floor(t * 6) % 2 === 0 ? '#ef4444' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(134, 38, 6, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 7px monospace';
      ctx.fillText(st.panicTimer > 0 ? 'PANIC!' : '0.00%', 118, 53);

      // Conveyor Belt carrying tweet-cards & rage-cubes
      ctx.fillStyle = '#111827';
      ctx.fillRect(104, 84, 102, 12);
      const itemCount = Math.min(6, Math.max(2, Math.floor(st.slopPerSec / 10) + 2));
      for (let i = 0; i < itemCount; i++) {
        const bx = 104 + ((t * (32 + st.era * 6) + i * (102 / itemCount)) % 96);
        const isRage = i % 3 === 0 || st.mix.rage > 55;
        ctx.fillStyle = isRage ? '#ef4444' : '#38bdf8';
        ctx.fillRect(bx, 76, 9, 8);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, 76, 9, 8);
      }

      // AI SLOP SHREDDER
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(204, 72, 42, 36);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 7px monospace';
      ctx.fillText('SLOP', 214, 87);
      ctx.fillText('SHRED', 212, 96);

      // MRR Cash Vault + flying green bills (right)
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(262, 102, 48, 34);
      ctx.strokeStyle = '#0f172a';
      ctx.strokeRect(262, 102, 48, 34);
      ctx.fillStyle = '#16a34a';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('MRR$', 274, 122);
      const billCount = Math.min(4, st.mrrPerSec > 0 ? 3 : 1);
      for (let i = 0; i < billCount; i++) {
        const bx = 246 + ((t * 24 + i * 11) % 24);
        const by = 92 + ((t * 24 + i * 11) % 22);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(bx, by, 7, 4);
      }

      // Bobbing Robot Workers inside factory window + mini comic speech bubbles!
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(104, 104, 138, 22);
      const bubbleWords = ['DM PDF', 'AITA?', 'RATIO!', '0.00%', 'AGREE?', 'ERROR'];
      for (let i = 0; i < visibleWorkers; i++) {
        const wx = 112 + i * 21;
        const bob = Math.sin(t * 8 + i * 1.4) * 1.6;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(wx, 110 + bob, 9, 8);
        ctx.fillStyle = st.overclock ? '#ef4444' : st.brainrotMult > 1 ? '#e879f9' : '#22c55e';
        ctx.fillRect(wx + 2, 112 + bob, 2, 2);
        ctx.fillRect(wx + 5, 112 + bob, 2, 2);
        // Tiny glowing keyboard
        ctx.fillStyle = st.overclock ? '#ef4444' : '#f97316';
        ctx.fillRect(wx - 1, 120, 11, 3);
        // Periodic comic speech bubble
        if (Math.floor(t * 0.7 + i * 1.7) % 4 === 0 && !st.meta.reducedMotion) {
          const word = bubbleWords[(i + Math.floor(t * 0.5)) % bubbleWords.length];
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(wx - 6, 95 + bob, 28, 10);
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 1;
          ctx.strokeRect(wx - 6, 95 + bob, 28, 10);
          ctx.fillStyle = '#000';
          ctx.font = 'bold 6px monospace';
          ctx.fillText(word, wx - 4, 102 + bob);
        }
      }

      // Click spark particles
      const alive: typeof sparksRef.current = [];
      for (const sp of sparksRef.current) {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 120 * dt;
        sp.life -= dt;
        if (sp.life > 0) {
          ctx.fillStyle = sp.color;
          ctx.fillRect(sp.x, sp.y, 3, 3);
          alive.push(sp);
        }
      }
      sparksRef.current = alive;

      // Dadaist Brainrot purple aura beam!
      if (st.brainrotMult > 1) {
        ctx.fillStyle = 'rgba(217, 70, 239, 0.14)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#f0abfc';
        ctx.font = 'bold 8px monospace';
        ctx.fillText(`DADA x${st.brainrotMult.toFixed(1)}`, W - 64, 17);
      }

      // REC security cam badge
      if (Math.floor(now / 600) % 2 === 0) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(16, 14, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('CAM 01 — LIVE', 24, 17);

      // CRT scanlines on camera feed
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      for (let y = 0; y < H; y += 3) {
        ctx.fillRect(0, y, W, 1);
      }

      ctx.restore();
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const res = onClickBoost();
    emitFloatBurst(e.clientX, e.clientY, res.gained, res.isCrit);
    shakeRef.current = res.isCrit ? 7 : 3;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * e.currentTarget.width;
    const sy = ((e.clientY - rect.top) / rect.height) * e.currentTarget.height;
    const colors = res.isCrit ? ['#facc15', '#ef4444', '#fff'] : ['#4ade80', '#38bdf8', '#facc15'];
    for (let i = 0; i < (res.isCrit ? 14 : 8); i++) {
      sparksRef.current.push({
        x: sx,
        y: sy,
        vx: (Math.random() - 0.5) * 140,
        vy: -30 - Math.random() * 80,
        life: 0.4 + Math.random() * 0.3,
        color: colors[i % colors.length],
      });
    }
    if (sparksRef.current.length > 60) sparksRef.current.splice(0, sparksRef.current.length - 60);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1 p-1.5 bg-[#090d16]">
      <canvas
        ref={canvasRef}
        width={326}
        height={176}
        onClick={handleClick}
        title="Click the factory to overclock-spark Slop!"
        className="w-full flex-1 min-h-[140px] border-2 border-[#475569] cursor-pointer block"
      />
      <div className="flex justify-between text-[9px] text-[#4ade80] win-mono px-0.5 shrink-0">
        <span>OUTPUT: {fmt(s.slopPerSec)}/s</span>
        <span>MRR: {fmtMoney(s.mrrPerSec)}/s</span>
      </div>
    </div>
  );
}
