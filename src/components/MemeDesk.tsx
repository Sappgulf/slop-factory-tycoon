import { useRef, useState } from 'react';
import { saveMemePNG } from './memeExport';
import { currentFlash, currentTrend, MEMES, memeGate, memeLots, memeShareText, type MemeKind, type PostedMeme } from '../game/memes';
import type { GameState } from '../game/types';
import { useGameStore } from '../game/store';

const modes=Object.keys(MEMES) as MemeKind[];

export function MemeArt({kind}:{kind:MemeKind}){
  // Original, tiny vector panels: no third-party images, fonts or requests.
  return <svg className="meme-art" viewBox="0 0 320 112" role="img" aria-label={MEMES[kind].name} shapeRendering="crispEdges">
    {kind==='receipts'?<>
      <rect width="320" height="112" fill="#d8e8c7"/><path d="M0 91h320M0 68h320M0 45h320M0 22h320M20 0v112m32-112v112m32-112v112m32-112v112m32-112v112m32-112v112m32-112v112m32-112v112m32-112v112m32-112v112" fill="none" stroke="#a4bc98"/>
      <path d="M0 90h320v22H0" fill="#334b40"/><path d="M13 103h170" stroke="#82a78a" strokeWidth="3"/>
      <rect x="189" y="15" width="114" height="68" rx="3" fill="#e6d8ad" stroke="#243a38" strokeWidth="3"/><rect x="197" y="23" width="98" height="52" fill="#243a38"/>
      <path d="M204 34h36m-36 12h80m-80 12h67m-67 8h80" stroke="#97d180" strokeWidth="3"/><path d="M231 84h31v11h13v5h-57v-5h13Z" fill="#e6d8ad" stroke="#243a38" strokeWidth="3"/>
      <path d="M39 89V68H32V37l16-13V10h9l17 15h33l16-15h9v20l16 11v32h-10v16Z" fill="#efac5b" stroke="#382f2b" strokeWidth="4"/>
      <path d="M57 45h15v5H57m52-5h15v5h-15M78 59h24l-8 9h-7Z" fill="#382f2b"/>
      <path d="M87 28v12m10-12v12m-56 16h12m78 0h9m-99 9h12m78 0h9" stroke="#9f493e" strokeWidth="3"/>
      <path d="m72 76 16 3 20-3-13 18H84Z" fill="#f6ede0"/><path d="m90 80 7 6-5 15-6-15Z" fill="#992c43"/>
      <path d="M40 83h28v16H42m77-16h24v16h-24" fill="#efac5b" stroke="#382f2b" strokeWidth="3"/>
    </>:kind==='deepfried'?<>
      <rect width="320" height="112" fill="#431e3e"/><path d="M0 18h320M0 31h320M0 45h320M0 58h320M0 72h320M0 85h320M0 99h320" stroke="#61283f" strokeWidth="3"/>
      <path d="M23 85h108v8H15m21-21 11-24h10l12 12 20-32h10l24 17" fill="none" stroke="#ffd45c" strokeWidth="5"/><text x="14" y="15" fill="#ffcf86" fontFamily="monospace" fontSize="11" fontWeight="bold">REACTIONS ↑ 9999%</text>
      <path d="M205 100h100l-8-30h-84Z" fill="#b88270" stroke="#161423" strokeWidth="4"/><ellipse cx="254" cy="70" rx="43" ry="13" fill="#f5c672" stroke="#161423" strokeWidth="4"/>
      <path d="M224 71V52q30-22 62 0v19q-31 16-62 0Z" fill="#d34343" stroke="#161423" strokeWidth="4"/><ellipse cx="255" cy="52" rx="31" ry="10" fill="#ff8c60" stroke="#161423" strokeWidth="4"/>
      <path d="M174 46l-11-19m28 10-1-21m28 19 13-13m52 14 21-15" stroke="#ffd45c" strokeWidth="4"/>
      <path d="M132 99V80l14-15V27l16-11h23l14 10v36l-11 19v18Z" fill="#aec879" stroke="#161423" strokeWidth="4"/>
      <path d="M154 41h11m14 0h13m-27 17h18" stroke="#26202b" strokeWidth="4"/>
      <path d="m191 75 26-16 9 5v5l-31 24Z" fill="#aec879" stroke="#161423" strokeWidth="4"/>
    </>:<>
      <rect width="320" height="112" fill="#26264e"/><path d="M0 88h320v24H0" fill="#333365"/><path d="M10 9h300v95H10Z" fill="none" stroke="#6667a3" strokeWidth="2" strokeDasharray="4 6"/>
      <path d="M89 34h142v11H89m0 24h142v11H89" stroke="#9398f4" strokeWidth="4"/><path d="m212 23 20 17-20 17m-106 1-20 17 20 17" fill="none" stroke="#e0b9f8" strokeWidth="6"/>
      {[25,231].map((x,i)=><g key={x} transform={`translate(${x},0)`}>
        <path d="M6 90V37h9V24h44v13h9v53Z" fill={i?'#b5a9f8':'#8ec6c5'} stroke="#140e29" strokeWidth="4"/>
        <rect x="16" y="40" width="42" height="24" fill="#161a30"/><path d="M22 50h9m11 0h9" stroke="#f8e8a7" strokeWidth="5"/>
        <path d="M28 58h18m-27 17h15m15 0h7" stroke="#6be0cf" strokeWidth="3"/><path d="M37 25V8h9" fill="none" stroke="#f2c174" strokeWidth="4"/>
      </g>)}
      <text x="136" y="61" fill="#e0b9f8" fontFamily="monospace" fontSize="12" fontWeight="bold">AGREE</text>
    </>}
  </svg>;
}

export function MemeCard({m,controls=false}:{m:PostedMeme;controls?:boolean}){
  const card=useRef<HTMLElement>(null);
  const [download,setDownload]=useState('');
  const [copy,setCopy]=useState<'idle'|'copied'|'manual'>('idle');
  const template=MEMES[m.kind];
  async function copyMeme(){
    try { await navigator.clipboard.writeText(memeShareText(m));setCopy('copied');}
    catch {setCopy('manual');}
  }
  async function downloadMeme(){
    const svg=card.current?.querySelector('svg');
    if(!svg)return;
    setDownload('');
    try{await saveMemePNG(svg,m);setDownload('PNG requested.');}
    catch{setDownload('PNG unavailable here. Copy the caption instead.');}
  }
  return <figure ref={card} className={`meme-card meme-${m.kind}`}>
    <div className="meme-kicker"><span>{template.badge}</span><span>{m.trend?'↑ ON TREND':template.label}</span></div>
    <MemeArt kind={m.kind}/>
    <figcaption><b>{template.captions[m.caption]}</b><q>{m.quote}</q><small>Crop from {m.handle}</small></figcaption>
    {controls&&<>
      <div className="meme-share-row">
        <button className="win-btn meme-share" onClick={copyMeme}>{copy==='copied'?'Caption copied':'Copy meme caption'}</button>
        <button className="win-btn meme-share" onClick={downloadMeme}>Save PNG</button>
      </div>
      {!!download&&<p className="meme-status" role="status">{download}</p>}
      {copy==='manual'&&<textarea aria-label="Meme caption to copy" readOnly rows={4} value={memeShareText(m)} onFocus={e=>e.currentTarget.select()}/>}
    </>}
  </figure>;
}

export function WireBanner({s}:{s:GameState}){
  const trend=currentTrend(s), flash=currentFlash(s);
  return <aside className="slop-wire" aria-label="Cursed wire">
    <header><span>WIRE / LIVE</span><span>★ {MEMES[trend.kind].label} HOT · {trend.left}s</span></header>
    <strong>{flash.headline}</strong><p>{flash.sub}</p>
  </aside>;
}

export function MemeDesk({s,id,onPick,onPublished}:{s:GameState;id:string|null;onPick:(id:string)=>void;onPublished:()=>void}){
  const [kind,setKind]=useState<MemeKind>('receipts');
  const [c,setCaption]=useState<0|1>(0);
  const [warn,setWarn]=useState('');
  const apply=useGameStore(x=>x.act.remix);
  const posts=s.feed.filter(p=>!p.meme&&!p.wasRemixed), source=posts.find(p=>p.id===id)??posts[0];
  const active=currentTrend(s).kind===kind, blocked=memeGate(s,source,kind);
  const template=MEMES[kind];
  return <section className="meme-lab" aria-label="Meme press">
    <header><small>UNLICENSED REACTION PRINTER</small><h2>Meme press</h2><p>Pick a post. Crop it into something the factory can use.</p></header>
    {source?<><label htmlFor="meme-source">Source post</label>
      <select id="meme-source" value={source.id} onChange={e=>{onPick(e.target.value);setWarn('')}}>{posts.map(p=><option key={p.id} value={p.id}>{p.handle}: {p.text.slice(0,65)}</option>)}</select>
      <div className="meme-formats" aria-label="Meme format">{modes.map(k=><button key={k} className="win-btn" aria-pressed={kind===k} onClick={()=>{setKind(k);setCaption(0);setWarn('')}}>{MEMES[k].label}</button>)}</div>
      <MemeCard m={{kind,caption:c,quote:source.text.slice(0,160),handle:source.handle,trend:active}}/>
      <label htmlFor="meme-caption">Caption</label>
      <select id="meme-caption" value={c} onChange={e=>setCaption(e.target.value==='1'?1:0)}>{template.captions.map((caption,i)=><option key={caption} value={i}>{caption}</option>)}</select>
      <div className="meme-effect"><b>{memeLots(s,kind)} lots {active?'· includes +1 trend bonus':''}</b><p>{template.response}</p></div>
      <button className="win-btn meme-print" disabled={!!blocked} onClick={()=>{if(apply(source.id,kind,c)){setWarn('');onPublished();}else setWarn('That source or belt changed. Pick another post.')}}>PRINT MEME</button>
      {(blocked||warn)&&<p className="meme-status">{warn||blocked}</p>}
    </>:<p>No unremixed sources left. New posts arrive as the run continues.</p>}
  </section>;
}

export function MemeArchive({s}:{s:GameState}){
  return <section className="meme-lab" aria-label="Meme archive">
    <header><small>DEAD INTERNET CULTURE DEPARTMENT</small><h2>Saved to the desktop</h2><p>{s.memeDesk.published} printed · {s.memeDesk.trendHits} on trend. Last 12 kept for this run.</p></header>
    {s.memeDesk.archive.length?s.memeDesk.archive.map((m,i)=><MemeCard key={m.kind+'-'+m.quote+'-'+(s.memeDesk.published-i)} m={m} controls/>):<p>The folder is empty. Print a meme and it lands here, even when the feed buries it.</p>}
  </section>;
}
