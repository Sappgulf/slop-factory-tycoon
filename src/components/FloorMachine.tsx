import type { FloorStationId } from '../game/floorShift';
import './floorMachine.css';

/** Three original little cutaway machines. Physical wiring, not another triplet of icons. */
export function FloorMachine({id,on,broken}: {id: FloorStationId; on: boolean; broken: boolean}) {
  const live = on && !broken, ink = '#172d30', alloy = live ? '#58ad95' : '#79908b';
  const hi = live ? '#a4dac4' : '#b4c8bb', paper = '#fff4cd', warm = '#ed975b';
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 120 64" className={'floor-machine'+(live?' floor-machine--live':'')+(broken?' floor-machine--broken':'')}
    fill="none" stroke={ink} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    {id==='press' ? <>
      <path d="M10 53h93l5 5H7z" fill="#c3ae83"/>
      <path d="M22 52V23l6-4h12v33M83 52V19h11v33" fill={alloy}/>
      <path d="M15 18l7-7h63l8 7-6 9H20z" fill={hi}/><path d="m15 18 68 1 10-1-6 9H20z" fill={alloy}/>
      <path d="M23 13h27m4 0h13" stroke={paper}/><path d="m79 12 5 5m-11-5 5 5" stroke={ink}/>
      <rect x="45" y="27" width="22" height="8" fill="#a8b7a6"/>
      <g className="floor-machine__platen">
        <path d="M38 34h37l5 6H33z" fill={warm}/><path d="M34 40h44v3H34z" fill={ink}/>
      </g>
      <path d="M14 47l7-4h70l9 4-6 3H18z" fill={paper}/>
      <path d="M40 46h28l6 2H42z" fill="#df6683" strokeWidth="1"/>
      <rect x="91" y="28" width="15" height="11" rx="2" fill={paper}/>
      <circle cx="95.7" cy="33.5" r="2.2" fill={broken?'#f3533c':live?'#00855a':'#b6a888'} strokeWidth="1"/>
      <path d="M100 34h2" strokeWidth="1.5"/>
      <circle cx="26" cy="23" r="1" fill={ink}/><circle cx="83" cy="23" r="1" fill={ink}/>
    </> : id==='pack' ? <>
      <path d="M6 51h108l-5 7H12z" fill={alloy}/>
      <path d="M14 54h91" strokeDasharray="2 6" strokeWidth="2"/>
      <path d="M20 50V33h9v17m-16 1 3-4h20l3 4" fill={hi}/>
      <g className="floor-machine__arm">
        <path d="m19 34 12-21 8 3-13 23z" fill={alloy}/>
        <path d="m32 11 28 1 2 6-25 2z" fill={hi}/>
        <circle cx="35" cy="16" r="5.5" fill={warm}/><circle cx="24" cy="35" r="5" fill={warm}/>
        <path d="M58 13h9v13h-7z" fill={alloy}/>
        <path d="m59 25-5 5 3 4m9-8 5 5-4 3" strokeWidth="3"/>
      </g>
      <path d="m50 39 13-6 17 5-1 12-16 4-14-7z" fill="#deae72"/>
      <path d="m50 39 14 5 16-6M64 44v9" strokeWidth="1.6"/>
      <path d="m56 36 15 6 5-2-15-6" fill={paper} strokeWidth="1"/>
      <path d="m82 32 12-4 10 4v10l-11 3-10-5z" fill="#eed3a0"/>
      <path d="m83 32 10 4 10-4m-10 4v8" strokeWidth="1.6"/>
      <path d="M22 52h9m61 0h12" stroke={paper} strokeWidth="1.4"/>
    </> : <>
      <path d="M7 53h106l-8 4H12z" fill="#aaab8b" strokeWidth="1"/>
      <path d="M12 22v26h15V27h-6v-5z" fill="#cba474"/>
      <path d="M14 30h7m-7 5h7m-7 5h7" strokeWidth="1"/>
      <g className="floor-machine__truck">
        <path d="m28 47 1-28 6-5h45v31l-8 5H32z" fill={alloy}/>
        <path d="M35 15h45v27H35z" fill={paper}/>
        <path d="m79 26 5-3h11l10 13 3 1v10l-4 3H76V31z" fill={warm}/>
        <path d="M84 27h9l7 10H83z" fill="#37616a"/>
        <path d="M84 30h5l-4 5" stroke="#a5d7d7" strokeWidth="1.5"/>
        <path d="M83 40h4m14 1h5" stroke={paper}/>
        <path d="M33 45h42m-35-6h27" stroke="#a0aa8d" strokeWidth="1.8"/>
        <path d="m47 26 8-4 9 4v7l-9 4-8-4z" fill={hi} strokeWidth="1.6"/>
        <path d="m47 26 8 4 9-4m-9 4v7" strokeWidth="1.3"/><path d="m40 27 4-.2m-5 4h4" strokeWidth="1.4"/>
        <path d="M29 48h77" strokeWidth="3"/>
        <circle cx="43" cy="49" r="6" fill={ink}/><circle cx="43" cy="49" r="2.4" fill={paper} strokeWidth="1"/>
        <circle cx="94" cy="49" r="6" fill={ink}/><circle cx="94" cy="49" r="2.4" fill={paper} strokeWidth="1"/>
      </g>
    </>}
    {broken&&<g><path d="m102 5 11 16H91z" fill="#ffd965"/><path d="M102 10v4m0 3h.01" strokeWidth="2"/></g>}
  </svg>;
}
