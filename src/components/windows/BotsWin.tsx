import { useState } from 'react';
import { BOT_JOBS } from '../../game/postPlay';
import { GENERATORS } from '../../game/data/generators';
import { botPurchaseContext, botPurchaseQuote, compareGenerator, type BotOrder } from '../../game/engine';
import { fmt, fmtEta, fmtMoney } from '../../game/format';
import { GameState } from '../../game/types';
import { RetroIcon } from '../RetroIcons';

export function BotsWin({
  s,
  onBuy,
  onBuyMode,
}: {
  s: GameState;
  onBuy: (id: string, order?:BotOrder) => boolean;
  onBuyMode: (m: 1 | 10 | 'max') => void;
}) {
  const [comparison,setComparison]=useState<string|null>(null);
  const [notice,setNotice]=useState('');
  const context=botPurchaseContext(s);
  function order(id:string,quote:BotOrder){
    if(onBuy(id,quote))setNotice('');
    else setNotice('That quote changed before buying. Check the new price or quantity and try again.');
  }
  const visible = GENERATORS.filter((g) => g.era <= s.era + 1);
  const pct = Math.min(100, (s.computeUsed / Math.max(1, s.computeCap)) * 100);

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5">
      {/* Classic Win98 Download Progress Box */}
      <div className="win-inset bg-[#ece9d8] p-1.5 text-[10px]">
        <div className="flex justify-between font-bold">
          <span>DOWNLOADING MORE BOTS...</span>
          <span className="win-mono">{s.dir.toFixed(1)}%</span>
        </div>
        <div className="h-[12px] bg-white border border-[#666] p-[1px] my-1">
          <div
            className="h-full bg-[#000080]"
            style={{
              width: `${Math.max(4, s.dir)}%`,
              backgroundImage: 'repeating-linear-gradient(90deg, #000080 0 8px, transparent 8px 10px)',
            }}
          />
        </div>
        <div className="flex justify-between text-[9px] text-[#555]">
          <span>
            ETA: {s.slopPerSec > 0 ? fmtEta((1000000 / Math.max(1, s.slopPerSec)) * (100 - s.dir) * 0.2) : '48 years'}
          </span>
          <span className={s.throttled ? 'text-red-600 font-black' : ''}>
            FLOPs: {fmt(s.computeUsed)}/{fmt(s.computeCap)} ({Math.round(pct)}%)
          </span>
        </div>
      </div>

      {/* Bulk Buy Mode */}
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-bold">BUY QTY:</span>
        <div className="flex gap-1">
          {([1, 10, 'max'] as const).map((m) => (
            <button
              key={String(m)}
              onClick={() => {setNotice('');onBuyMode(m)}}
              aria-pressed={s.buyMode===m}
              className={`win-btn px-2 py-0.5 text-[10px] ${
                s.buyMode === m ? 'bg-[#000080] text-white' : ''
              }`}
            >
              {m === 'max' ? 'MAX' : `${m}x`}
            </button>
          ))}
        </div>
      </div>

      {notice&&<p className="win-inset bg-[#fff3c9] p-1 text-[10px]" role="status">{notice}</p>}
      {/* Generator List */}
      <div className="flex-1 min-h-0 win-inset bg-white p-1 win-scroll flex flex-col gap-1">
        {visible.map((g)=>{
          const owned=s.generators[g.id]||0;
          const quote=botPurchaseQuote(s,g.id,'selected',context)!;
          const {count,cost,blocked}=quote;
          const lockedSocket=!!s.daily&&!!g.isComputeInfra;
          const overload=count>0&&quote.throttled&&g.computeUse>0;
          const fit=overload&&quote.fit>0&&quote.fit<count
            ?botPurchaseQuote(s,g.id,'fit',context):null;
          const job=BOT_JOBS[g.id];
          const compare=comparison===g.id&&count>0&&!lockedSocket?compareGenerator(s,g.id,count):null;

          return (
            <div
              key={g.id} role="group" aria-label={g.name}
              className={`border p-1.5 flex gap-1.5 items-start shrink-0 ${
                g.isComputeInfra ? 'bg-[#eff6ff] border-[#60a5fa]' : 'bg-[#f8fafc] border-[#94a3b8]'
              }`}
            >
              <div className="w-7 h-7 bg-[#dfdfdf] border border-[#666] flex items-center justify-center shrink-0">
                <RetroIcon name={g.icon} size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-[10px] break-words">{g.name}</span>
                  <span className="win-mono text-[9px] bg-[#000080] text-white px-1 shrink-0">
                    x{owned}
                  </span>
                </div>
                <div className="text-[9px] text-[#444] leading-tight">{g.desc}</div>
                {job && <div className="text-[10px] text-[#234e4a] mt-0.5"><b>{job.title}:</b> {job.detail}</div>}
                <div className="text-[9px] win-mono text-[#15803d] mt-0.5 flex flex-wrap gap-x-2">
                  {g.slopPerSec > 0 && <span>+{fmt(g.slopPerSec)} slop/s</span>}
                  {g.mrrPerSec > 0 && <span>+{fmtMoney(g.mrrPerSec)}/s</span>}
                  {g.computeCap > 0 && <span className="text-[#0369a1]">+{g.computeCap} FLOPs</span>}
                  {g.computeUse > 0 && <span className="text-[#b45309]">-{g.computeUse} FLOPs</span>}
                </div>
                {overload&&<p className="text-[10px] font-bold text-[#872d16] mt-1">
                  {s.throttled?'Remains throttled':'Would throttle'} · {fmt(quote.used)}/{fmt(quote.cap)} FLOPs
                </p>}
                {overload&&!fit&&<p className="text-[10px]">Add compute before hiring more without throttling.</p>}
                <div className="flex flex-wrap gap-1 mt-1">
                  {count>0&&!lockedSocket&&<button type="button" onClick={()=>setComparison(compare?null:g.id)} aria-expanded={!!compare}
                    className="win-btn shop-action px-2 py-1 text-[10px]">Compare {g.name}</button>}
                  {fit&&!fit.blocked&&<button type="button" className="win-btn shop-action px-2 py-1 text-[10px]"
                    onClick={()=>order(g.id,fit)}>Buy {fit.count} that fit · {fmt(fit.cost)} Slop</button>}
                </div>
                {compare && <div className="bg-[#f8efc4] border border-[#b79a54] p-1.5 mt-1 text-[10px]" aria-label={`Purchase preview for ${g.name}`}>
                  <b>After buying {count}:</b> {compare.slopPerSec>=0?'+':''}{fmt(compare.slopPerSec)} Slop/s · {compare.mrrPerSec>=0?'+':''}{fmtMoney(compare.mrrPerSec)}/s.
                  <div>Compute {fmt(compare.used)}/{fmt(compare.cap)}{compare.throttled?' · Output throttled':''}. Nothing bought.</div>
                </div>}
              </div>
              <button
                onClick={()=>order(g.id,quote)}
                disabled={!!blocked}
                title={blocked??undefined}
                className="win-btn shop-action px-2 py-1 text-[9px] shrink-0 flex flex-col items-center leading-tight min-w-[66px]"
              >
                <span>{lockedSocket?'ONE SOCKET':count===0?'NEED SLOP':`BUY ${count>1?`${count}x`:'+1'}`}</span>
                <span className="win-mono">{fmt(count?cost:quote.nextCost)}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
