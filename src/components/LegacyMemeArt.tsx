import { memeTemplate, type PostedMeme } from '../game/memes';

export function LegacyMemeArt({m}:{m:PostedMeme}){
  const {kind}=m;
  // Original, tiny vector panels: no third-party images, fonts or requests.
  return <svg className="meme-art" viewBox="0 0 320 112" role="img" aria-label={memeTemplate(m).name} shapeRendering="crispEdges">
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

