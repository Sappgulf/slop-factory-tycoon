import React from 'react';
import { RELICS } from '../../game/data/classes';
import { ERAS } from '../../game/data/eras';
import { fmt, fmtMoney, fmtPct } from '../../game/format';
import { GameState } from '../../game/types';
import { emitFloatBurst } from '../CanvasFX';
import { RetroIcon } from '../RetroIcons';

export function NotepadWin({
  s,
  onClickPost,
  onSetMode,
  onBribe,
  onTriggerEnding,
}: {
  s: GameState;
  onClickPost: () => { gained: number; isCrit: boolean };
  onSetMode: (m: GameState['contentMode']) => void;
  onBribe: () => void;
  onTriggerEnding: (e: 'vc_exit' | 'unplug' | 'become_bot') => void;
}) {
  const eraDef = ERAS[s.era];
  const nextEra = ERAS[s.era + 1];
  const eraPct = nextEra
    ? Math.max(0, Math.min(100, ((s.dir - eraDef.minDir) / (nextEra.minDir - eraDef.minDir)) * 100))
    : 100;

  const handlePress = (e: React.MouseEvent<HTMLButtonElement>) => {
    const res = onClickPost();
    const rect = e.currentTarget.getBoundingClientRect();
    emitFloatBurst(
      rect.left + rect.width * (0.3 + Math.random() * 0.4),
      rect.top + 8,
      res.gained,
      res.isCrit
    );
  };

  const modes: { id: GameState['contentMode']; label: string; hint: string }[] = [
    { id: 'linkedin', label: 'LinkedIn', hint: 'Safe' },
    { id: 'aita', label: 'Fake AITA', hint: 'Crit+' },
    { id: 'rage', label: 'Ragebait', hint: 'Heat+' },
    { id: 'breaking', label: 'BREAKING', hint: '0.00%' },
  ];

  const canBecomeBot = s.era >= 7 && s.coherence <= 10 && (s.somethingWon || s.nothingWins >= 12);

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 win-scroll">
      {/* Era Banner */}
      <div className="win-inset bg-[#ffffe1] px-2 py-1 text-[10px]">
        <div className="font-black text-[#000080]">{eraDef.name}</div>
        <div className="text-[#444] italic truncate">{eraDef.tagline}</div>
        <div className="h-[8px] bg-[#dfdfdf] border border-[#808080] mt-1 overflow-hidden">
          <div className="h-full bg-[#000080] transition-all" style={{ width: `${eraPct}%` }} />
        </div>
        <div className="flex justify-between text-[9px] text-[#555] mt-0.5 win-mono">
          <span>DIR: {fmtPct(s.dir, 2)}</span>
          <span>{nextEra ? `NEXT: ${nextEra.minDir}%` : 'SINGULARITY'}</span>
        </div>
      </div>

      {/* Main Tactile Post Button */}
      <button
        onClick={handlePress}
        className={`win-btn py-4 px-2 text-center select-none ${
          s.shadowbanTimer > 0
            ? 'win-btn-danger'
            : s.panicTimer > 0
              ? 'win-btn-gold'
              : s.combo >= 5
                ? 'bg-gradient-to-b from-[#f97316] to-[#dc2626] text-white ring-2 ring-[#facc15]'
                : s.combo >= 3
                  ? 'bg-[#ea580c] text-white'
                  : 'bg-[#1d4ed8] text-white'
        }`}
      >
        <div className="text-[16px] font-black tracking-wide leading-tight">
          {s.shadowbanTimer > 0
            ? 'POST (SHADOWBANNED)'
            : s.combo >= 5
              ? '🔥 FEVER SLOP 🔥'
              : 'GENERATE SLOP'}
        </div>
        <div className="text-[10px] opacity-90 win-mono mt-0.5">
          +{fmt(s.slopPerClick)} / click · COMBO {s.combo.toFixed(1)}x {s.retentionBuffTimer > 0 ? `· SUBWAY +50%` : ''}
        </div>
        <div className="text-[8px] opacity-75 mt-0.5">
          (or mash SPACEBAR · 1–4 mode)
        </div>
      </button>

      {/* Content Mode Selector */}
      <div className="grid grid-cols-4 gap-1">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => onSetMode(m.id)}
            className={`win-btn py-1 px-0.5 text-[9px] leading-tight ${
              s.contentMode === m.id ? 'bg-[#000080] text-white' : ''
            }`}
          >
            <div>{m.label}</div>
            <div className="opacity-75">{m.hint}</div>
          </button>
        ))}
      </div>

      {/* Compact Vital Stats */}
      <div className="win-inset p-1.5 bg-white grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] win-mono">
        <div>
          <span className="text-[#555]">SLOP:</span> <b>{fmt(s.slop)}</b>
        </div>
        <div>
          <span className="text-[#555]">/SEC:</span> <b className="text-[#15803d]">{fmt(s.slopPerSec)}</b>
        </div>
        <div>
          <span className="text-[#555]">MRR:</span> <b className="text-[#15803d]">{fmtMoney(s.mrr)}</b>
        </div>
        <div>
          <span className="text-[#555]">CRED:</span> <b className="text-[#0369a1]">{fmt(s.cred)}</b>
        </div>
      </div>

      {/* Tension Bars (Compute / Heat / Coherence) */}
      <div className="flex flex-col gap-1 text-[10px]">
        <Meter
          label={`COMPUTE ${fmt(s.computeUsed)}/${fmt(s.computeCap)}`}
          pct={(s.computeUsed / Math.max(1, s.computeCap)) * 100}
          color={s.throttled ? '#dc2626' : '#0284c7'}
          warn={s.throttled ? 'THROTTLED!' : undefined}
        />
        {s.era >= 3 && (
          <div className="flex items-end gap-1">
            <div className="flex-1">
              <Meter
                label={`MOD HEAT ${fmtPct(s.heat, 0)}`}
                pct={s.heat}
                color={s.heat > 75 ? '#dc2626' : '#d97706'}
              />
            </div>
            <button
              onClick={onBribe}
              disabled={s.cred < 25}
              className="win-btn px-1.5 py-0.5 text-[9px] shrink-0"
              title="Spend 25 Credibility to bribe Mods (-35% Heat)"
            >
              BRIBE (25)
            </button>
          </div>
        )}
        {s.era >= 2 && (
          <Meter
            label={`COHERENCE ${fmtPct(s.coherence, 0)}${s.brainrotMult > 1 ? ` · DADA x${s.brainrotMult.toFixed(1)}` : ''}`}
            pct={s.coherence}
            color={s.brainrotMult > 1 ? '#c026d3' : s.coherence < 55 ? '#d97706' : '#16a34a'}
          />
        )}
      </div>

      {/* Installed Relics Shelf */}
      {s.relics.length > 0 && (
        <div className="win-inset bg-[#f8fafc] p-1">
          <div className="text-[9px] font-bold text-[#444] mb-1">INSTALLED RELICS ({s.relics.length})</div>
          <div className="flex flex-wrap gap-1">
            {s.relics.map((rid) => {
              const r = RELICS.find((x) => x.id === rid);
              if (!r) return null;
              const shortName = r.name.replace(/^The\s+/i, '').split(' ').slice(0, 2).join(' ');
              return (
                <span
                  key={rid}
                  title={`${r.name}: ${r.effect} | ${r.tradeoff}`}
                  className="bg-[#fef08a] border border-black px-1 py-0.5 text-[9px] font-bold flex items-center gap-0.5"
                >
                  <RetroIcon name={r.icon} size={10} />
                  {shortName}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Finale Choice in Era 7 */}
      {s.era >= 7 && (
        <div className="win-inset bg-black text-[#4ade80] p-1.5 flex flex-col gap-1">
          <div className="text-[10px] font-black text-center text-[#f87171]">
            ★ DEAD INTERNET SINGULARITY REACHED ★
          </div>
          <div className="grid grid-cols-2 gap-1">
            <button onClick={() => onTriggerEnding('vc_exit')} className="win-btn win-btn-gold py-1.5 text-[10px]">
              VC EXIT
            </button>
            <button onClick={() => onTriggerEnding('unplug')} className="win-btn win-btn-danger py-1.5 text-[10px]">
              UNPLUG SERVER
            </button>
          </div>
          {canBecomeBot && (
            <button
              onClick={() => onTriggerEnding('become_bot')}
              className="win-btn bg-[#7e22ce] text-white py-1 text-[10px]"
            >
              ★ BECOME THE ALGORITHM
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Meter({ label, pct, color, warn }: { label: string; pct: number; color: string; warn?: string }) {
  return (
    <div>
      <div className="flex justify-between text-[9px] font-bold">
        <span>{label}</span>
        {warn && <span className="text-red-600 animate-pulse">{warn}</span>}
      </div>
      <div className="h-[8px] bg-[#dfdfdf] border border-[#666] overflow-hidden">
        <div
          className="h-full transition-all"
          style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }}
        />
      </div>
    </div>
  );
}
