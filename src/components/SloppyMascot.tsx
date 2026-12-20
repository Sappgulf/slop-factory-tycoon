import type { SloppyMood } from '../game/types';
import { CHEEK_SHADOW, EAR_FOLD, EAR_SHADOW, HAT, INK, NOSE, SKIN, WIRE } from './sloppyPixelArt';
import './sloppy.css';

const palette:Record<SloppyMood,[string,string,string]> = {
  smug:['#a6df1a','#c7ed42','#527c14'], cool:['#98db25','#d3f165','#477914'],
  money:['#c6e53b','#f4f780','#69831a'], sweating:['#a4d949','#d5e970','#4f8025'],
  panic:['#c5e34a','#f1f897','#7e9721'], crying:['#a1d95a','#d2f28c','#4e7a30'],
  glitch:['#59d99b','#99fad0','#257f6b'], sleepy:['#96b94a','#d2d67d','#597931'],
};
function PixelFace({mood}:{mood:SloppyMood}){
  const scared=mood==='panic'||mood==='sweating';
  const closed=mood==='sleepy'||mood==='crying';
  return <g data-part="face">
    {mood==='cool'?<>
      <path d="M14 21h11v2h3v-2h8v6h-3v2h-4v-4h-4v3h-8v-2h-3z" fill={INK}/>
      <path d="M16 22h5v1h-5zM29 22h5v1h-5z" fill="#d0b6ef"/>
    </>:closed?<>
      <path d="M14 23h2v1h6v-1h2v3h-2v1h-6v-1h-2zM26 23h8v3h-2v1h-5v-1h-1z" fill={INK}/>
      <path d={mood==='crying'?'M15 27h2v5h-2zM31 27h2v4h-2z':'M16 20h7v1h-7zM27 20h6v1h-6z'} fill={mood==='crying'?'#6ce2ed':'#4b6727'}/>
    </>:<>
      <path d={scared?'M14 20h10v9H14zM26 19h8v10h-8z':'M14 22h10v7H14zM26 21h8v7h-8z'} fill={INK}/>
      <path d={scared?'M16 21h6v6h-6zM27 21h6v6h-6z':'M16 24h6v3h-6zM27 23h6v3h-6z'} fill="#fffbc0"/>
      <path d={mood==='money'?'M17 24h3v1h-3zM18 23h1v4h-1zM28 23h3v1h-3zM29 22h1v4h-1z':scared?'M18 23h2v3h-2zM29 22h2v3h-2z':'M20 24h2v3h-2zM30 23h2v3h-2z'}
        fill={mood==='money'?'#bd7a14':INK}/>
      <path d={scared?'M14 18h4v-1h4v1h-2v1h-6zM27 16h4v1h4v2h-4v-1h-4z':'M14 21h2v-1h5v1h3v2H14zM26 20h2v-1h4v1h2v2h-8z'} fill={INK}/>
    </>}
    <path d={scared?'M23 31h5v2h1v2h-2v1h-4v-1h-1v-3h1z':mood==='crying'?'M23 33h2v-2h4v2h1v2h-2v-2h-3v2h-2z':mood==='sleepy'?'M24 32h3v3h-3z':'M21 32h3v1h4v-2h2v3h-2v1h-5v-1h-2z'} fill={INK}/>
    {(mood==='smug'||mood==='cool'||mood==='money')&&<path d="M27 33h2v1h-2z" fill="#ffef9b"/>}
    {scared&&<path d="M36 18h1v2h1v3h-2v-1h-1v-2h1z" fill="#86ecef"/>}
    {mood==='glitch'&&<path d="M11 26h8v1h-8zM27 30h9v1h-9z" fill="#a992ff"/>}
  </g>;
}

export function SloppySprite({mood,icon=false}:{mood:SloppyMood;icon?:boolean}){
  const [base,lit,dark]=palette[mood];
  return <svg className={icon?'clip-icon':'clip-sprite'} data-sloppy-mood={mood} data-sloppy-style="pixel-gremlin" aria-hidden="true" focusable="false"
    width={icon?28:96} height={icon?21:108} viewBox={icon?'0 2 48 36':'0 0 48 54'} shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
    {!icon&&<g data-part="paperclip">{WIRE.map(({color,path},i)=><path key={i} fill={color} d={path}/>)}</g>}
    <path data-part="ears" d={SKIN.outline} fill={INK}/>
    <path d={SKIN.base} fill={base}/>
    <path d={CHEEK_SHADOW+' '+EAR_SHADOW+' '+EAR_FOLD} fill={dark}/>
    <path d={SKIN.top+' '+NOSE} fill={lit}/>
    <path d="M16 32h4v1h-4zM21 28h3v1h-3z" fill={dark}/>
    <PixelFace mood={mood}/>
    {HAT.map(({color,path},i)=><path key={i} fill={color} d={path}/>)}
  </svg>;
}

export function SloppyMascot({mood,line,onClick}:{mood:SloppyMood;line:string;onClick:()=>void}){
  return <aside className="clip-desk" aria-label="Sloppy the helper">
    <div className="clip-note" aria-live="polite">
      <div className="clip-note-header"><b>SLOPPY</b><small>HELPER BOT</small></div>
      <p>{line}</p>
    </div>
    <button type="button" onClick={onClick} aria-label="Ask Sloppy for advice" title="Click Sloppy for unsolicited advice"
      className={`clip-button${mood==='panic'||mood==='glitch'?' clip-alert':''}`}>
      <SloppySprite mood={mood}/>
    </button>
  </aside>;
}
