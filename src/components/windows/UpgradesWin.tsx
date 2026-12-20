import { useState } from 'react';
import { UPGRADES } from '../../game/data/upgrades';
import { projectUpgrade, upgradeAvailability } from '../../game/engine';
import { fmt, fmtMoney } from '../../game/format';
import type { GameState, UpgradeDef } from '../../game/types';
import { RetroIcon } from '../RetroIcons';

const price=(n:number,currency:UpgradeDef['currency'])=>currency==='mrr'?fmtMoney(n):`${fmt(n)} ${currency==='cred'?'Cred':'Slop'}`;
const metrics=[
  ['click','Slop per post'],['slopRate','Slop per second'],['cashRate','Cash per second'],['credRate','Cred per second'],
  ['heatRate','Heat per second'],['coherenceRate','Coherence per second'],['cap','Compute capacity'],
] as const;
function compareLabel(value:number){return Math.abs(value)<10?value.toFixed(2).replace(/\.?0+$/,''):fmt(value)}

export function UpgradesWin({s,onBuy,onPirate}:{
  s:GameState; onBuy:(id:string)=>void; onPirate:()=>void;
}){
  const [selected,setSelected]=useState<string|null>(null);
  const [readyOnly,setReadyOnly]=useState(false);
  const offers=UPGRADES.filter(u=>!s.upgrades[u.id]&&u.era<=s.era+1)
    .map(u=>({u,blocked:upgradeAvailability(s,u.id).blocked}));
  const ready=offers.filter(x=>!x.blocked).length;
  const visible=readyOnly?offers.filter(x=>!x.blocked):offers;
  const owned=UPGRADES.filter(u=>s.upgrades[u.id]);

  return <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5">
    {s.proNagVisible&&!s.piratedPro&&
      <div className="bg-[#fef08a] border-2 border-[#dc2626] p-1.5 flex items-center justify-between gap-2">
        <div className="text-[10px] leading-tight">
          <div className="font-black text-[#991b1b]">SlopFactory Pro — $49/mo</div>
          <div>Remove zero ads &amp; unlock +50% Slop!</div>
        </div>
        <button onClick={onPirate} className="win-btn win-btn-danger px-2 py-1 text-[10px] shrink-0">PIRATE ($0)</button>
      </div>}
    <div className="win-inset bg-[#ece9d8] px-2 py-1 text-[11px] flex justify-between items-center gap-2 shrink-0 flex-wrap">
      <strong>{ready} ready · {owned.length} installed</strong>
      <label className="inline-flex gap-1 items-center">
        <input type="checkbox" checked={readyOnly} onChange={e=>{setReadyOnly(e.target.checked);setSelected(null)}}/> Ready to install only
      </label>
    </div>
    <div className="flex-1 min-h-0 win-inset bg-white p-1.5 win-scroll flex flex-col gap-1">
      {visible.length===0&&<p className="text-center text-[10px] text-[#555] py-4">
        {readyOnly&&offers.length?'Nothing ready yet. Clear the filter to see costs and requirements.':'All current upgrades installed. Keep scaling Dead Internet!'}
      </p>}
      {visible.map(({u,blocked})=>{
        const preview=selected===u.id?projectUpgrade(s,u.id):null;
        const activeMetrics=preview?metrics.filter(([key])=>Math.abs(preview.after[key]-preview.before[key])>.0001):[];
        return <article key={u.id} className="border border-[#94a3b8] bg-[#f8fafc] p-1.5 shrink-0">
          <div className="flex items-start gap-1.5">
            <div className="w-7 h-7 bg-[#e2e8f0] border border-[#666] flex items-center justify-center shrink-0"><RetroIcon name={u.icon} size={16}/></div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-[11px] break-words">{u.name}</div>
              <div className="text-[10px] text-[#444] leading-tight">{u.desc}</div>
              {blocked&&<p className="text-[10px] font-bold text-[#74381c] mt-0.5">{blocked}</p>}
            </div>
          </div>
          <div className="flex gap-1 justify-end mt-1 flex-wrap">
            <button type="button" aria-label={`Compare ${u.name}`} aria-expanded={!!preview}
              className="win-btn tech-action px-2 py-1 text-[10px]" onClick={()=>setSelected(preview?null:u.id)}>
              {preview?'Close preview':'Compare'}
            </button>
            <button type="button" aria-label={`Install ${u.name}`} onClick={()=>onBuy(u.id)}
              disabled={!!blocked} className="win-btn tech-action px-2 py-1 text-[10px] win-mono">
              Install · {price(u.cost,u.currency)}
            </button>
          </div>
          {preview&&<section aria-label={`Preview: ${u.name}`} className="bg-[#fff4cc] border border-[#b79a54] p-1.5 mt-1 text-[10px]">
            <p><b>Before → after.</b> Nothing bought.</p>
            {activeMetrics.length>0?<dl className="grid grid-cols-[1fr_auto] gap-x-2">
              {activeMetrics.map(([key,name])=><div key={key} className="contents">
                <dt>{name}</dt>
                <dd className="win-mono text-right">{compareLabel(preview.before[key])} → {compareLabel(preview.after[key])}</dd>
              </div>)}
            </dl>:<p>No change to live rates right now. See the effect above.</p>}
            {preview.before.throttled&&!preview.after.throttled&&<p className="font-bold">Throttling cleared.</p>}
            {!blocked&&<p>After paying: {price(preview.after.wallet,u.currency)} left.</p>}
            <p className="text-[#555]">Based on your current combo, heat, and bots.</p>
          </section>}
        </article>;
      })}
      {owned.length>0&&<>
        <div className="text-[9px] font-bold text-[#666] pt-2 border-t border-[#ccc]">INSTALLED ({owned.length})</div>
        <div className="flex flex-wrap gap-1">{owned.map(u=>
          <span key={u.id} className="bg-[#dcfce7] border border-[#16a34a] px-1 py-0.5 text-[9px]">✓ {u.name}</span>
        )}</div>
      </>}
    </div>
  </div>;
}
