import { useState } from 'react';
import { MemeArchive, MemeCard, MemeDesk, WireBanner } from '../MemeDesk';
import '../../memes.css';
import { fmt } from '../../game/format';
import { GameState } from '../../game/types';

export function ForumsWin({
  s,
  onDrown,
  onFeedAct,
}: {
  s: GameState;
  onDrown: () => void;
  onFeedAct: (id: string, action: 'amplify' | 'ratio' | 'fact' | 'dogma') => void;
}) {
  const [tab,setTab]=useState<'feed'|'press'|'folder'>('feed');
  const [selected,setSelected]=useState<string|null>(null);
  const [printed,setPrinted]=useState(false);
  return (
    <div className="slop-forums flex-1 min-h-0 flex flex-col gap-1 p-1.5">
      {/* Banner */}
      <div className="bg-[#000080] text-[#facc15] px-2 py-1 flex items-center justify-between text-[10px] font-black border border-black">
        <span>SLOP FORUMS v0.98 — {s.dir.toFixed(1)}% BOT</span>
        {s.dogmaTimer > 0 && s.dogmaTone && (
          <span className="bg-[#dc2626] text-white px-1 text-[9px]">
            DOGMA: {s.dogmaTone.toUpperCase()} ({Math.ceil(s.dogmaTimer)}s)
          </span>
        )}
      </div>

      {/* Active Human Alert */}
      {s.humanAlert && (
        <div className="bg-[#fef2f2] border-2 border-[#dc2626] p-1.5 flex flex-col gap-1 animate-pulse">
          <div className="flex justify-between text-[10px] font-black text-[#991b1b]">
            <span>🚨 REAL HUMAN DETECTED ({s.humanAlert.handle})</span>
            <span>{Math.ceil(s.humanAlert.timeLeft)}s</span>
          </div>
          <div className="text-[10px] italic text-black">"{s.humanAlert.quote}"</div>
          <div className="h-[8px] bg-[#fee2e2] border border-[#dc2626]">
            <div className="h-full bg-[#dc2626]" style={{ width: `${s.humanAlert.progress}%` }} />
          </div>
          <button onClick={onDrown} className="win-btn win-btn-danger py-1 text-[10px]">
            DROWN IN REPLY BOTS ({Math.min(100, s.humanAlert.progress)}%)
          </button>
        </div>
      )}

      {/* Active Feud Notice */}
      {s.activeFeud && (
        <div className="bg-[#fef08a] border border-black px-2 py-0.5 text-[9px] font-bold flex justify-between">
          <span>
            ⚔️ FEED WAR: {s.activeFeud.a.toUpperCase()} vs {s.activeFeud.b.toUpperCase()} (-15% Slop)
          </span>
          <span>{Math.ceil(s.activeFeud.timer)}s</span>
        </div>
      )}

      <nav className="meme-nav" aria-label="Forums sections">
        <button className="win-btn" aria-pressed={tab==='feed'} onClick={()=>{setTab('feed');setPrinted(false)}}>Feed</button>
        <button className="win-btn" aria-pressed={tab==='press'} onClick={()=>setTab('press')}>Meme press</button>
        <button className="win-btn" aria-pressed={tab==='folder'} onClick={()=>setTab('folder')}>Folder ({s.memeDesk.published})</button>
      </nav>
      {printed&&tab==='feed'&&<p className="meme-printed" role="status">Meme published · check the factory queue.</p>}
      {tab!=='feed' ? <div key={tab} className="flex-1 min-h-0 win-inset win-scroll">
        {tab==='press'?<MemeDesk s={s} id={selected} onPick={setSelected} onPublished={()=>{setTab('feed');setPrinted(true)}}/>:<MemeArchive s={s}/>}
      </div> : <>
      {/* Feed List */}
      <div key="feed" className="meme-feed flex-1 min-h-0 win-inset p-1.5 win-scroll flex flex-col gap-1.5">
        <WireBanner s={s}/>
        {s.feed.map((post) => (
          <article
            key={post.id}
            className={`meme-entry border p-1.5 text-[11px] leading-snug ${
              post.isMeta
                ? 'bg-[#09090b] text-[#4ade80] border-[#22c55e] win-mono'
                : post.isHuman
                  ? 'bg-[#eff6ff] border-[#2563eb]'
                  : post.isDogma
                    ? 'bg-[#fef9c3] border-[#ca8a04]'
                    : 'bg-[#f8fafc] border-[#94a3b8]'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[10px] mb-0.5">
              <span className="font-bold truncate">
                {post.avatar} {post.handle}
              </span>
              <span
                className={`px-1 text-[8px] font-black border border-black shrink-0 ${
                  post.isHuman
                    ? 'bg-[#2563eb] text-white'
                    : post.isMeta
                      ? 'bg-[#22c55e] text-black'
                      : 'bg-[#fde047] text-black'
                }`}
              >
                {post.tag}
              </span>
            </div>
            {post.meme?<MemeCard m={post.meme}/>:<div className="break-words">{post.text}</div>}

            {/* Delayed Bot Reply Chain */}
            {post.replies.some((r) => r.revealed) && (
              <div className="mt-1 pl-2 border-l-2 border-[#94a3b8] flex flex-col gap-0.5">
                {post.replies
                  .filter((r) => r.revealed)
                  .map((r) => (
                    <div key={r.id} className="text-[10px] opacity-90">
                      <b className="text-[#0369a1]">{r.handle}:</b> {r.text}
                    </div>
                  ))}
              </div>
            )}

            {/* Interactive Pills */}
            <div className="flex items-center flex-wrap gap-1 mt-1 pt-1 border-t border-black/10 text-[9px]">
              <span className="mr-auto opacity-75">♥ {fmt(post.likes)}</span>
              {!post.meme&&<button disabled={post.wasRemixed} type="button" onClick={()=>{setSelected(post.id);setTab('press')}} className="win-btn meme-action">
                {post.wasRemixed?'PRINTED':'REMIX'}
              </button>}
              <button
                disabled={post.isAmplified}
                onClick={() => onFeedAct(post.id, 'amplify')}
                className="win-btn px-1 py-0.2 text-[9px]"
              >
                {post.isAmplified ? 'AMPED' : 'AMPLIFY'}
              </button>
              <button
                disabled={post.isRatioed}
                onClick={() => onFeedAct(post.id, 'ratio')}
                className="win-btn px-1 py-0.2 text-[9px]"
              >
                {post.isRatioed ? 'RATIOED' : 'RATIO'}
              </button>
              <button
                disabled={post.isFactChecked}
                onClick={() => onFeedAct(post.id, 'fact')}
                className="win-btn px-1 py-0.2 text-[9px]"
              >
                {post.isFactChecked ? '+8✓' : 'FACT'}
              </button>
              {s.era >= 2 && (
                <button
                  onClick={() => onFeedAct(post.id, 'dogma')}
                  className="win-btn px-1 py-0.2 text-[9px]"
                >
                  PIN
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      </>}
    </div>
  );
}
