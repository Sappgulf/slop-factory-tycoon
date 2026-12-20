import { useState } from 'react';
import { projectPipeline } from '../../game/engine';
import { AMPS, INGESTS, OUTLETS, PIPE_PRESETS, ampAvailable, mergeTuning, readTuning, tuningChanges, validTuning, type PipelineTuning, type PipelineUpdate } from '../../game/pipeline';
import type { FlavorMix, GameState } from '../../game/types';
import '../../pipeline.css';

const rates=[
  ['slop','Slop / second'],['cash','Cash / second'],['heat','Heat / second'],
  ['cred','Cred / second'],['coherence','Coherence / second'],['readerCredit','Human freight reader credit'],
] as const;
const smallRate=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const largeRate=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
function reading(n:number,key:typeof rates[number][0]){
  const unit=key==='readerCredit'?'%':'';
  const formatted=(Math.abs(n)<1000?smallRate:largeRate).format(Math.abs(n)<.005?0:n);
  return (key==='cash'?'$':'')+formatted+unit;
}

export function PipelineWin({
  s,
  onPipe,
}: {
  s: GameState;
  onPipe: (u:PipelineUpdate,saveNow?:boolean)=>boolean;
}) {
  const [draft,setDraft]=useState<PipelineTuning|null>(null);
  const [selectedPreset,setSelectedPreset]=useState<string|null>(null);
  const [notice,setNotice]=useState('');
  const tuning=draft??s;
  const patch=draft?tuningChanges(s,draft):null;
  const changed=!!patch&&Object.keys(patch).length>0;
  const valid=!!patch&&validTuning(s,patch);
  const preview=patch?projectPipeline(s,patch):null;
  const edit=(next:PipelineUpdate,saveNow=true)=>{
    if(draft){
      setDraft(old=>old?mergeTuning(old,next):old);
      setSelectedPreset(null);
    }else onPipe(next,saveNow);
  };
  const endBench=(status:string)=>{setDraft(null);setSelectedPreset(null);setNotice(status);};
  const flavors: { key: keyof FlavorMix; label: string; color: string }[] = [
    { key: 'rage', label: 'Rage', color: '#dc2626' },
    { key: 'grindset', label: 'Grindset', color: '#d97706' },
    { key: 'wholesome', label: 'Wholesome', color: '#16a34a' },
    { key: 'doomer', label: 'Doomer', color: '#7c3aed' },
    { key: 'brainrot', label: 'Brainrot', color: '#db2777' },
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 bg-[#1e293b] text-[#e2e8f0] win-scroll">
      {/* Discourse Weather */}
      <div className="border border-[#38bdf8] bg-[#0f172a] p-1.5 text-[10px]">
        <div className="flex justify-between font-black text-[#38bdf8]">
          <span>⛅ META: {s.weather.name.toUpperCase()}</span>
          <span className="win-mono">{Math.ceil(s.weather.timeLeft)}s</span>
        </div>
        <div className="text-[9px] text-[#cbd5e1]">{s.weather.desc}</div>
        <div className="text-[9px] mt-0.5 win-mono">
          <span className="text-[#4ade80]">BOOST: {s.weather.favored.toUpperCase()} x{s.weather.mult}</span>
          {' · '}
          <span className="text-[#f87171]">NERF: {s.weather.hated.toUpperCase()}</span>
        </div>
      </div>

      <div className="pipeline-launch">
        {!draft&&<button type="button" className="win-btn pipe-action" onClick={()=>{setNotice('');setDraft(readTuning(s));}}>Bench test</button>}
        {notice&&<small role="status">{notice}</small>}
      </div>
      {draft&&preview&&<section className="pipe-bench" aria-label="Pipeline bench test">
        <header><strong>PIPELINE BENCH</strong><span>Live factory unchanged</span></header>
        <p>Try a preset or use the controls below. Nothing changes until you apply it.</p>
        <div className="pipe-presets">
          {PIPE_PRESETS.map(x=><button type="button" key={x.id} className="win-btn pipe-action" aria-pressed={selectedPreset===x.id}
            onClick={()=>{setDraft(old=>old?mergeTuning(old,x.tuning):old);setSelectedPreset(x.id);}}>
            {x.name}
          </button>)}
        </div>
        {selectedPreset&&<p>{PIPE_PRESETS.find(x=>x.id===selectedPreset)?.summary} Keeps your current amplifiers.</p>}
        <dl className="pipe-rates">
          {rates.map(([k,label])=>{
            const before=preview.before[k],after=preview.after[k];
            return <div className="contents" key={k}><dt>{label}</dt>
              <dd>{reading(before,k)} → {reading(after,k)}</dd></div>;
          })}
        </dl>
        <div className="pipe-presets">
          <button type="button" className="win-btn win-btn-ok pipe-action" disabled={!changed||!valid}
            onClick={()=>{if(patch&&onPipe(patch,true))endBench('Tuning applied and saved.');else endBench('Could not apply tuning. Nothing changed.');}}>Apply tuning</button>
          <button type="button" className="win-btn pipe-action" onClick={()=>endBench('Draft discarded. Live tuning unchanged.')}>Discard tuning</button>
        </div>
      </section>}
      {/* Stage 1: Ingest */}
      <div className="text-[9px] font-black text-[#facc15]">1. INGEST SOURCE</div>
      <div className="pipe-choices">
        {INGESTS.map((i) => (
          <button
            key={i.id}
            onClick={() => edit({ ingest: i.id })}
            aria-pressed={tuning.ingest===i.id}
            className={`win-btn pipe-action py-1 px-0.5 text-[10px] leading-tight ${
              tuning.ingest === i.id ? 'bg-[#0284c7] text-white' : ''
            }`}
          >
            <div className="break-words">{i.label}</div>
            <div className="opacity-75">{i.tag}</div>
          </button>
        ))}
      </div>

      {/* Stage 2: Winamp Flavor Equalizer */}
      <div className="text-[9px] font-black text-[#facc15]">2. FLAVOR EQUALIZER</div>
      <div className="bg-[#090d16] border border-[#475569] p-2 flex flex-col gap-1.5">
        {flavors.map((f) => (
          <label key={f.key} className="flex items-center gap-2 text-[10px]">
            <span className="w-16 font-bold win-mono" style={{ color: f.color }}>
              {f.label}
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={tuning.mix[f.key]}
              onChange={(e) => edit({ mix: { [f.key]: Number(e.target.value) } },false)}
              className="flex-1 accent-[#22c55e] cursor-pointer"
            />
            <span className="w-7 text-right win-mono text-[9px]">{tuning.mix[f.key]}</span>
          </label>
        ))}
      </div>

      {/* Amplifiers */}
      <div className="text-[9px] font-black text-[#facc15]">AMPLIFIERS</div>
      <div className="flex flex-wrap gap-1">
        {(Object.keys(AMPS) as (keyof GameState['amps'])[]).map(key=>{
          const {label}=AMPS[key];
          const canToggle=ampAvailable(s,key);
          return (
            <button
              key={key}
              disabled={!canToggle}
              onClick={() => edit({ amp: key })}
              aria-label={label}
              aria-pressed={tuning.amps[key]}
              className={`win-btn px-2 py-0.5 text-[9px] ${
                tuning.amps[key] ? 'bg-[#16a34a] text-white' : ''
              }`}
            >
              {tuning.amps[key] ? '✓ ' : ''}
              {label}
            </button>
          );
        })}
      </div>

      {/* Stage 3: Monetize Outlet */}
      <div className="text-[9px] font-black text-[#facc15]">3. MONETIZE OUTLET</div>
      <div className="pipe-choices">
        {OUTLETS.map((o) => (
          <button
            key={o.id}
            onClick={() => edit({ outlet: o.id })}
            aria-pressed={tuning.outlet===o.id}
            className={`win-btn pipe-action py-1 px-0.5 text-[10px] leading-tight ${
              tuning.outlet === o.id ? 'bg-[#15803d] text-white' : ''
            }`}
          >
            <div className="break-words">{o.label}</div>
            <div className="opacity-75">{o.tag}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
