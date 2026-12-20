import { useState } from 'react';
import { isAmbient, setAmbient } from '../game/audio';
import { ACHIEVEMENTS } from '../game/data/achievements';
import { exportSaveString, importSaveString } from '../game/save';
import { GameState } from '../game/types';
import { RetroIcon } from './RetroIcons';

export function SettingsModal({
  s,
  onClose,
  onToggleMute,
  onToggleReduced,
  onImport,
  onReset,
}: {
  s: GameState;
  onClose: () => void;
  onToggleMute: () => void;
  onToggleReduced: () => void;
  onImport: (data: Partial<GameState>) => void;
  onReset: () => void;
}) {
  const [saveStr, setSaveStr] = useState('');
  const [msg, setMsg] = useState('');
  const [pending, setPending] = useState<Partial<GameState>|null>(null);
  const [ambientOn, setAmbientOn] = useState(() => isAmbient());

  const doExport = async () => {
    const str = exportSaveString(s);
    if (!str) { setMsg('Could not export this save.'); return; }
    setPending(null);
    setSaveStr(str);
    try {
      if (!navigator.clipboard?.writeText) throw new Error();
      await navigator.clipboard.writeText(str);
      setMsg('Exported & copied to clipboard!');
    } catch {
      setMsg('Export ready. Copy the text from the field.');
    }
  };

  const downloadBackup = () => {
    const str = exportSaveString(s);
    if (!str) { setMsg('Could not write a backup.'); return; }
    const url = URL.createObjectURL(new Blob([str], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = `slop-${s.daily?'daily':'career'}-${s.seed.replace(/[^a-z0-9_-]/gi,'-').slice(0,48)}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),10000);
    setMsg('Backup download requested.');
  };

  const reviewImport = () => {
    const parsed = importSaveString(saveStr);
    setPending(parsed);
    setMsg(parsed?'':'Invalid save string. Your current run was not changed.');
  };
  const confirmImport = () => {
    if(!pending)return;
    onImport(pending);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[2400] flex items-center justify-center p-3">
      <div role="dialog" aria-modal="true" aria-label="Settings and save" className="win-outset max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto p-1 shadow-[6px_6px_0_#000]">
        <div className="win-titlebar">
          <span>CONTROL_PANEL.CPL — SETTINGS & SAVE</span>
          <button onClick={onClose} aria-label="Close settings" className="win-btn w-4 h-4 text-[10px] leading-none">
            ×
          </button>
        </div>
        <div className="p-3 bg-[#c0c0c0] flex flex-col gap-2 text-[11px]">
          <div className="win-inset bg-white p-2 flex flex-col gap-1.5">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-bold">Audio Effects (Procedural Web Audio)</span>
              <input type="checkbox" checked={!s.meta.muted} onChange={onToggleMute} />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-bold">Ambient CRT Hum (Subtle Loop)</span>
              <input
                type="checkbox"
                checked={ambientOn}
                onChange={(e) => {
                  setAmbientOn(e.target.checked);
                  setAmbient(e.target.checked);
                }}
              />
            </label>
            <div className="text-[9px] text-[#475569] border-t border-[#e2e8f0] pt-1">
              Hotkeys: <b>Space</b> Post · <b>1–4</b> Mode · <b>O</b> Overclock · <b>T</b> Tile · <b>M</b> Mute
            </div>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-bold">Reduced Motion / Disable Tilt & March</span>
              <input type="checkbox" checked={s.meta.reducedMotion} onChange={onToggleReduced} />
            </label>
            <div className="text-[10px] text-[#555] win-mono">
              Seed: {s.seed} · Clicks: {s.clicks} · Time: {Math.floor(s.playTimeSec)}s
            </div>
          </div>

          <div className="win-inset bg-white p-2 flex flex-col gap-1.5">
            <div className="font-bold text-[10px]">SAVE EXPORT / IMPORT</div>
            <textarea
              value={saveStr}
              aria-label="Save string"
              onChange={(e) => {setSaveStr(e.target.value);setPending(null);setMsg('');}}
              rows={3}
              placeholder="Paste Base64 save string here..."
              className="win-inset bg-white p-1 text-[9px] win-mono w-full"
            />
            <div className="flex gap-1 flex-wrap">
              <button onClick={doExport} className="win-btn flex-1 min-h-8 px-2 py-1 text-[10px]">Copy save</button>
              <button onClick={downloadBackup} className="win-btn flex-1 min-h-8 px-2 py-1 text-[10px]">Download backup</button>
              <button onClick={reviewImport} className="win-btn flex-1 min-h-8 px-2 py-1 text-[10px]">Review import</button>
            </div>
            {pending&&<section aria-label="Save import preview" className="bg-[#fff4cc] border border-[#928565] p-2">
              <b className="break-words">{pending.seed} · Era {pending.era??0} · {pending.clicks??0} posts</b>
              <p className="my-1">{pending.daily?`This replaces the stored daily shift (${pending.daily.code}). Your career stays intact.`:'This replaces the stored career. Download a backup first if you want to keep it.'}</p>
              <div className="flex flex-wrap gap-1">
                <button className="win-btn win-btn-gold min-h-8 px-2 py-1" onClick={confirmImport}>{pending.daily?'Replace daily save':'Replace career save'}</button>
                <button className="win-btn min-h-8 px-2 py-1" onClick={()=>setPending(null)}>Cancel import</button>
              </div>
            </section>}
            {msg && <div role="status" className="text-[10px] text-[#293d34] font-bold">{msg}</div>}
          </div>

          {!s.daily && <button
            onClick={() => {
              if (window.confirm('Wipe ALL progress including Exit Equity & Endings?')) {
                onReset();
                onClose();
              }
            }}
            className="win-btn win-btn-danger py-1.5 text-[10px]"
          >
            HARD RESET (PIVOT TO WEB3)
          </button>}
        </div>
      </div>
    </div>
  );
}

export function AchievementsModal({ s, onClose }: { s: GameState; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 z-[2400] flex items-center justify-center p-3">
      <div className="win-outset max-w-lg w-full max-h-[85vh] flex flex-col p-1 shadow-[6px_6px_0_#000]">
        <div className="win-titlebar shrink-0">
          <span>
            ACHIEVEMENTS.HLP ({s.meta.achievements.length}/{ACHIEVEMENTS.length})
          </span>
          <button onClick={onClose} aria-label="Close achievements" className="win-btn w-4 h-4 text-[10px] leading-none">
            ×
          </button>
        </div>
        <div className="p-2 bg-white win-inset flex-1 min-h-0 win-scroll grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {ACHIEVEMENTS.map((a) => {
            const got = s.meta.achievements.includes(a.id);
            return (
              <div
                key={a.id}
                className={`border p-1.5 flex items-center gap-1.5 text-[10px] ${
                  got ? 'bg-[#fef9c3] border-[#ca8a04]' : 'bg-[#f1f5f9] border-[#cbd5e1] opacity-65'
                }`}
              >
                <RetroIcon name={a.icon} size={16} />
                <div className="min-w-0">
                  <div className="font-bold truncate">
                    {got || !a.secret ? a.name : '??? Secret'}
                  </div>
                  <div className="text-[9px] text-[#475569] leading-tight">
                    {got || !a.secret ? a.desc : 'Keep pushing the Dead Internet.'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
