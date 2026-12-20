import { useRef, useState } from 'react';
import { saveMemePNG } from './memeExport';
import { LegacyMemeArt } from './LegacyMemeArt';
import { MemePoster } from './MemePoster';
import { EGG_REWARD, eggTapeStep, isActiveEggPost } from '../game/data/eggStory';
import { currentFlash, currentTrend, MEMES, memeGate, memeLots, memeShareText, memeTemplate, type MemeKind, type PostedMeme } from '../game/memes';
import type { GameState } from '../game/types';
import { useGameStore } from '../game/store';

const modes=Object.keys(MEMES) as MemeKind[];

export function MemeCard({m,controls=false,onSource}:{m:PostedMeme;controls?:boolean;onSource?:()=>void}){
  const card=useRef<HTMLElement>(null);
  const [download,setDownload]=useState('');
  const [copy,setCopy]=useState<'idle'|'copied'|'manual'>('idle');
  const template=memeTemplate(m), poster=m.art==='poster-v1';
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
  return <figure ref={card} className={`meme-card meme-${m.kind}${poster?' meme-poster-card':''}`}>
    {poster?<MemePoster m={m}/>:<>
      <div className="meme-kicker"><span>{template.badge}</span><span>{m.trend?'↑ ON TREND':template.label}</span></div>
      <LegacyMemeArt m={m}/>
    </>}
    <figcaption><b>{template.captions[m.caption]}</b><q>{m.quote}</q><small>Crop from {m.handle}</small></figcaption>
    {controls&&<>
      <div className="meme-share-row">
        <button className="win-btn meme-share" onClick={copyMeme}>{copy==='copied'?'Caption copied':'Copy meme caption'}</button>
        <button className="win-btn meme-share" onClick={downloadMeme}>Save PNG</button>
        {onSource&&<button className="win-btn meme-share" onClick={onSource}>Original post</button>}
      </div>
      {!m.sourceId&&<p className="meme-status">Original not linked on this older print.</p>}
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

export function MemeDesk({s,id,onPick,onPublished}:{s:GameState;id:string|null;onPick:(id:string)=>void;onPublished:(wasEgg:boolean)=>void}){
  const [kind,setKind]=useState<MemeKind>('receipts');
  const [c,setCaption]=useState<0|1>(0);
  const [warn,setWarn]=useState('');
  const apply=useGameStore(x=>x.act.remix);
  const posts=s.feed.filter(p=>!p.meme&&!p.wasRemixed && (eggTapeStep(p)===null||isActiveEggPost(s,p)));
  const source=id?posts.find(p=>p.id===id):posts[0];
  const egg=isActiveEggPost(s,source);
  const active=currentTrend(s).kind===kind, blocked=memeGate(s,source,kind);
  const template=MEMES[kind];
  return <section className="meme-lab" aria-label="Meme press">
    <header><small>UNLICENSED REACTION PRINTER</small><h2>Meme press</h2><p>Pick a post. Crop it into something the factory can use.</p></header>
    {posts.length>0&&<>
      <label htmlFor="meme-source">Source post</label>
      <select id="meme-source" value={source?.id??''} onChange={e=>{onPick(e.target.value);setWarn('')}}>
        {!source&&<option value="" disabled>Pick another source</option>}
        {posts.map(p=><option key={p.id} value={p.id}>{p.handle}: {p.text.slice(0,65)}</option>)}
      </select>
    </>}
    {source?<>
      <div className="meme-formats" aria-label="Meme format">{modes.map(k=><button key={k} className="win-btn" aria-pressed={kind===k} onClick={()=>{setKind(k);setCaption(0);setWarn('')}}>{MEMES[k].label}</button>)}</div>
      <MemeCard m={{kind,caption:c,quote:source.text.slice(0,160),handle:source.handle,trend:active,art:'poster-v1'}}/>
      <label htmlFor="meme-caption">Caption</label>
      <select id="meme-caption" value={c} onChange={e=>setCaption(e.target.value==='1'?1:0)}>{template.captions.map((caption,i)=><option key={caption} value={i}>{caption}</option>)}</select>
      <div className="meme-effect"><b>{memeLots(s,kind)} lots {active?'· includes +1 trend bonus':''}</b><p>{template.response}</p>{egg&&<p><b>Egg Tape: {EGG_REWARD.remix}. A new chapter follows.</b></p>}</div>
      <button className="win-btn meme-print" disabled={!!blocked} onClick={()=>{if(apply(source.id,kind,c)){setWarn('');onPublished(egg);}else setWarn('That source or belt changed. Pick another post.')}}>PRINT MEME</button>
      {(blocked||warn)&&<p className="meme-status">{warn||blocked}</p>}
    </>:<p className="meme-status">{posts.length?'That source is no longer available. Pick another above.':'No unremixed sources left. New posts arrive as the run continues.'}</p>}
  </section>;
}

export function MemeArchive({s,onSource}:{s:GameState;onSource:(m:PostedMeme)=>void}){
  return <section className="meme-lab" aria-label="Meme archive">
    <header><small>DEAD INTERNET CULTURE DEPARTMENT</small><h2>Saved to the desktop</h2><p>{s.memeDesk.published} printed · {s.memeDesk.trendHits} on trend. Last 12 kept for this run.</p></header>
    {s.memeDesk.archive.length?s.memeDesk.archive.map((m,i)=><MemeCard key={m.kind+'-'+m.quote+'-'+(s.memeDesk.published-i)} m={m} controls onSource={m.sourceId?()=>onSource(m):undefined}/>):<p>The folder is empty. Print a meme and it lands here, even when the feed buries it.</p>}
  </section>;
}
