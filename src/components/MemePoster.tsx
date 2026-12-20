import { memeTemplate, type PostedMeme } from '../game/memes';

export const POSTER_SIZE = { width: 640, height: 414 };
const MONO = 'Menlo, Consolas, monospace';
const SERIF = 'Georgia, serif';
const SANS = 'Arial, sans-serif';

function lines(value: string, columns: number, limit: number) {
  const out: string[] = [];
  let line = '';
  for (const word of value.replace(/\s+/g, ' ').trim().split(' ')) {
    const glyphs = [...word];
    if ([...line].length + glyphs.length + 1 > columns && line) { out.push(line); line = ''; }
    while (glyphs.length > columns) out.push(glyphs.splice(0, columns).join(''));
    const partial = glyphs.join('');
    line += (line ? ' ' : '') + partial;
  }
  if (line) out.push(line);
  return out.length > limit
    ? [...out.slice(0, limit - 1), [...out[limit - 1]].slice(0, columns - 1).join('').trimEnd() + '…']
    : out;
}

function Listing() {
  return <>
    <rect width="640" height="414" fill="#e7dbc0"/>
    <path d="M12 39h616M12 257h616M12 382h616" fill="none" stroke="#574337" strokeWidth="2"/>
    <rect x="20" y="52" width="303" height="192" fill="#352823"/>
    <g transform="translate(25 58)">
      <rect width="293" height="180" fill="#687462"/>
      <path d="M0 107 293 95v85H0Z" fill="#aaa082"/>
      <path d="m0 149 293-27M0 173l293-6M26 180l53-84m35 84 49-84m39 84 38-84" stroke="#746b54" strokeWidth="2"/>
      <path d="M17 0h74v110H17zm93 0h4v108h-4zm63 0h54v104h-54z" fill="#555e4f"/>
      <path d="M146 147q-26 22-79 15t-20-29q22-9 11-20t-39-4" fill="none" stroke="#302722" strokeWidth="5"/>
      <path d="m14 104-8 3 2 11 11-1v-4l7-1-2-6-7 1Z" fill="#e9cca0" stroke="#302722" strokeWidth="2"/>
      <ellipse cx="169" cy="145" rx="101" ry="20" fill="#574c39" opacity=".6"/>
      <g transform="translate(0 4) rotate(-7 148 117)" stroke="#3d2524" strokeWidth="3">
        <path d="M80 85 105 66h109l27 17-10 56H80Z" fill="#ad4b2c"/>
        <path d="M81 89h128v52H82q-12-1-12-9v-27q0-9 11-16Z" fill="#d58149"/>
        <path d="M81 89 105 66h109l-6 23Z" fill="#f2ba80"/>
        <path d="m111 73 79 1-4 6h-85Z" fill="#391f20"/>
        <path d="M211 89v52l20-7 9-49-22-11Z" fill="#a64537"/>
        <path d="M95 142v8m19-7v7m46-7v7m33-7v7" strokeWidth="5"/>
        <circle cx="185" cy="122" r="8" fill="#fbeac4"/><path d="m188 120 4-5" stroke="#432b22"/>
        <path d="M155 101h36m-31 5h24m-66 22h17" stroke="#8d492e"/>
        <path d="m110 64 5-30q3-11 17-11l27 3q13 1 13 13v29Z" fill="#c98849"/>
        <path d="m115 63 5-29q1-4 12-5l26 2q7 1 7 9l-2 26Z" fill="#f7d9a0" strokeWidth="1.5"/>
        <path d="M128 46q3-3 7 1m11-1q4-1 6 3m-17 6q2 5 8 1" fill="none" strokeWidth="3"/>
      </g>
      <path d="M0 0h12v3H3v9H0m281 168h12v-12h-3v9h-9M0 180v-12h3v9h9" fill="#efe0b8"/>
      <text x="275" y="167" textAnchor="end" fontFamily={MONO} fontSize="11" fontWeight="bold" fill="#f4e4b2">IMG_0002</text>
    </g>
    <text x="348" y="69" fontFamily={MONO} fontSize="12" fontWeight="bold" fill="#584738">▣  LISTED 19 SECONDS AGO</text>
    <text x="345" y="105" fontFamily={SERIF} fontSize="36" fontWeight="bold" fill="#372922">Haunted</text>
    <text x="345" y="141" fontFamily={SERIF} fontSize="36" fontWeight="bold" fill="#372922">smart toaster</text>
    <text x="347" y="164" fontFamily={MONO} fontSize="13" fontWeight="bold" fill="#673b32">WILL NOT CONNECT TO WIFI</text>
    <text x="347" y="183" fontFamily={MONO} fontSize="13" fontWeight="bold" fill="#673b32">WILL CONNECT TO SOMETHING</text>
    <rect x="347" y="199" width="105" height="34" rx="2" fill="#c4cd82" stroke="#3f3430" strokeWidth="2" />
    <text x="358" y="222" fontFamily={MONO} fontSize="16" fontWeight="bold" fill="#312825">$40 FIRM</text>
    <text x="463" y="220" fontFamily={MONO} fontSize="11" fontWeight="bold" fill="#62433e">DO NOT SHIP</text>
  </>;
}
function Clapback() {
  return <>
    <rect width="640" height="414" fill="#29162d"/>
    <path d="M0 43h640m0 212H0" stroke="#804c72" strokeWidth="3"/>
    <path d="M0 56h640m0 15H0m0 15h640m0 15H0m0 15h640m0 15H0m0 15h640m0 15H0m0 15h640m0 15H0m0 15h640m0 15H0m0 15h640m0 15H0" stroke="#402040" strokeWidth="2"/>
    <path d="M28 62h235l15 15v122H28Z" fill="#3c1734" stroke="#c3618c" strokeWidth="2"/>
    <path d="M28 62h235l15 15H28Z" fill="#9b466e"/>
    <rect x="44" y="87" width="30" height="30" fill="#ec996f"/><text x="59" y="108" textAnchor="middle" fill="#2c192b" fontFamily={MONO} fontWeight="bold" fontSize="19">!</text>
    <text x="84" y="99" fontFamily={MONO} fontSize="12" fontWeight="bold" fill="#f7b5c4">@thread_enthusiast_04</text>
    <text x="84" y="116" fontFamily={MONO} fontSize="11" fill="#f3b3c5">POSTS: 16,402 · AGE: 14 YRS</text>
    <text x="45" y="145" fontFamily={SANS} fontSize="18" fontWeight="bold" fill="#ffe9e2">i didn't read it.</text>
    <text x="45" y="168" fontFamily={SANS} fontSize="18" fontWeight="bold" fill="#ffe9e2">i can still tell it's wrong.</text>
    <path d="M43 182h218" stroke="#b9577f" strokeDasharray="3 4"/>
    <path d="M52 212h223v24H52Z" fill="#ca7cb6"/>
    <text x="63" y="229" fontFamily={MONO} fontSize="12" fontWeight="bold" fill="#27162c">EDIT: OP EDITED NOTHING</text>
    <circle cx="451" cy="154" r="91" fill="#8b4868"/><circle cx="451" cy="154" r="85" fill="#582d54" stroke="#e97ba4" strokeWidth="2" strokeDasharray="5 6"/>
    <path d="M461 227h124m-224 0h87" fill="none" stroke="#df9db6" strokeWidth="2"/>
    <g stroke="#201526" strokeWidth="4">
      <path d="M424 215q-17-10-15-38l26-22h49l41 31-4 31-28 17h-61Z" fill="#479183"/>
      <path d="m485 103 25-14 30-1-1 15-23 37-31 7" fill="#8bb492"/>
      <path d="m432 104-27-15-28 2 1 14 19 29 29 7" fill="#8bb492"/>
      <path d="m427 104 19-13h42l15 18v45l-15 23h-52l-12-17-11-16v-28Z" fill="#a7c995"/>
      <path d="M436 124l14 6 8-4m14 0 8 3 12-6m-28 7 5 9-12 3m-11 10 8-5 20 4 11-5" fill="none"/>
      <path d="m449 152 5 10 6-8m15-2 3 6 6-8" fill="#f6e9bf" strokeWidth="2"/>
      <path d="m462 183 14 17-9 17-13-19Z" fill="#f3c266" strokeWidth="3"/>
      <path d="M337 179h65l14 44h-82l-16-44Z" fill="#b7a3ca"/>
      <path d="M332 223h114l-3 12H332Z" fill="#8e79ae"/>
      <path d="M361 197h20v9h-20z" strokeWidth="2" fill="#eb2975"/>
      <path d="m495 204-28 8-13-3-7 12 19 7 40-8" fill="#a7c995"/>
    </g>
    <path d="m369 126 10-10 6 18 10 5m149 26 14-20 5 13 10-9" fill="none" stroke="#e8af68" strokeWidth="3"/>
    <text x="614" textAnchor="end" y="79" fontFamily={MONO} fontSize="11" fill="#f7b5c4">41 PEOPLE TYPING</text>
  </>;
}
function Apology() {
  return <>
    <rect width="640" height="414" fill="#e6e8d7"/>
    <rect x="10" y="44" width="620" height="333" fill="none" stroke="#7c8a76" strokeWidth="2"/>
    <path d="M20 253h600m-600 7h600" fill="none" stroke="#526a5e" strokeWidth="1.5"/>
    <rect x="29" y="60" width="278" height="179" fill="#bacbb3" stroke="#283b37" strokeWidth="2"/>
    <path d="M31 188h274v49H31Z" fill="#779882"/>
    <path d="M60 63v123m12-123v123m167-123v123m12-123v123" stroke="#a2b89d" strokeWidth="2"/>
    <g transform="translate(250 97) rotate(10)">
      <circle r="25" stroke="#637c66" strokeWidth="2" strokeDasharray="3 2" fill="none"/>
      <circle r="20" stroke="#637c66" strokeWidth="1" fill="none"/>
      <path d="M-11 7-4 6l2-21 3 13 5-7 1 16h5" fill="none" stroke="#55745e" strokeWidth="2"/>
    </g>
    <path d="M103 201q-15-20 2-41l37-20 21 25 20-12 34 19 6 29Z" fill="#334f49" stroke="#25413a" strokeWidth="3"/>
    <path d="m150 164 17 21 17-23-5 41h-21Z" fill="#eff0cf"/>
    <path d="m164 184 6-4 6 5-3 22h-7Z" fill="#bd6b50"/>
    <path d="M128 131q0-31 31-36l20 4q20 13 17 38l12 6-17 9q-2 16-27 17-31-3-33-23Z" fill="#84928d" stroke="#273d38" strokeWidth="3"/>
    <path d="m143 149 29 18-19-5-11-7Z" fill="#546f65"/>
    <path d="M186 119q13 0 14 8l-2 10-17-1-2-12Z" fill="#efe1ad" stroke="#273d38" strokeWidth="2"/>
    <circle cx="192" cy="128" r="3" fill="#273d38"/>
    <path d="m199 136 20 6-19 7-12-5Z" fill="#dda96f" stroke="#273d38" strokeWidth="2"/>
    <path d="M97 198h132l-14 36H110Z" fill="#687e66" stroke="#273d38" strokeWidth="3"/>
    <path d="m198 191 26-23 11 1m-104 24-19-37-14-2" stroke="#273d38" strokeWidth="3" fill="none"/>
    <path d="m96 153-11-4m147 21 11 1" stroke="#425447" strokeWidth="6" strokeLinecap="round"/>
    <text x="121" y="221" fill="#e0e1c7" fontFamily={MONO} fontSize="12" fontWeight="bold">OFFICE OF OOPS</text>
    <text x="328" y="79" fontFamily={MONO} fontSize="12" fontWeight="bold" fill="#435f54">PUBLIC AFFAIRS / 0007</text>
    <text x="327" y="122" fontFamily={SERIF} fontSize="37" fontWeight="bold" fill="#273d38">An update</text>
    <text x="327" y="160" fontFamily={SERIF} fontSize="37" fontWeight="bold" fill="#273d38">on our values</text>
    <text x="330" y="184" fontFamily={MONO} fontSize="13" fill="#465f52">WE HAVE MOVED THEM TO PDF.</text>
    <g transform="translate(335 202) rotate(-3)">
      <rect width="187" height="29" rx="3" fill="none" stroke="#95463b" strokeWidth="2"/>
      <text x="8" y="19" fontFamily={MONO} fontSize="13" fontWeight="bold" fill="#95463b">COMMENTS DISABLED</text>
    </g>
  </>;
}

// SVG holds the entire printed composition. It works offline and the PNG
// rasterizes this exact artifact, not a separately rebuilt approximation.
export function MemePoster({m}:{m:PostedMeme}) {
  const def=memeTemplate(m);
  const dark=m.kind==='deepfried';
  const text=dark?'#ffe8dd':m.kind==='receipts'?'#3f281e':'#273d38';
  const ink=dark?'#4f1b42':def.ink;
  const muted=dark?'#e3a8bb':'#514e3c';
  const banner=dark?'#fcd5e0':m.kind==='receipts'?'#f7edcc':'#f0f4dc';
  return <svg className="meme-art meme-poster" viewBox={`0 0 ${POSTER_SIZE.width} ${POSTER_SIZE.height}`}
    role="img" aria-label={def.name} textRendering="optimizeLegibility">
    <title>{def.name}</title>
    {m.kind==='receipts'?<Listing/>:dark?<Clapback/>:<Apology/>}
    <rect y="0" width="640" height="39" fill={ink}/>
    <rect y="384" width="640" height="30" fill={ink}/>
    <g fill={banner} fontFamily={MONO} fontWeight="bold">
      <text x="20" y="25" fontSize="16">{def.name.toUpperCase()}</text>
      <text x="620" y="25" textAnchor="end" fontSize="11">{def.badge}</text>
      <text x="20" y="403" fontSize="12">SLOP FACTORY / MEME PRESS</text>
      <text x="620" y="403" textAnchor="end" fontSize="12">{m.trend?'★ ON TREND':'UNVERIFIED PRINT'}</text>
    </g>
    <text x="22" y="290" fill={text} fontFamily={dark?SANS:SERIF} fontSize="26" fontWeight="bold">{def.captions[m.caption]}</text>
    <text x="23" y="313" fill={muted} fontFamily={MONO} fontSize="11" fontWeight="bold">CROP FROM {[...m.handle].slice(0,48).join('')}</text>
    <text fill={text} fontFamily={MONO} fontSize="14">
      {lines('“'+m.quote+'”',65,3).map((line,i)=><tspan x="23" y={335 + i*17} key={i}>{line}</tspan>)}
    </text>
  </svg>;
}
