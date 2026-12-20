import type {GameState} from '../game/types';
import { BYLINE, CASES, CASH, COPY_PAY, CRED, HEAT, MOVE_LABEL, MOVES, READERS, currentScoop, scoopLocked, type ScoopMove } from '../game/rivalScoops';
import { useGameStore } from '../game/store';
import './rivalWire.css';

const hint:Record<ScoopMove,string>={
  print:`+${COPY_PAY} Slop · +${HEAT} Heat (max 100)`,
  verify:`+${CRED} Cred · +${READERS} readers`,
  sell:`+$${CASH} · costs ${BYLINE} Cred`,
};

export function RivalWire({s,onFiled}:{s:GameState;onFiled:(id:string)=>void}){
  const decide=useGameStore(store=>store.act.scoop);
  const offer=currentScoop(s), l=s.postPlay.scoops, count=l.choices.length;
  if(s.daily||s.ending||s.needsClassPick||(!offer&&!count))return null;
  const prev=CASES[count-1], move=l.choices[count-1];
  const seconds=Math.max(0,Math.ceil(l.nextTime-s.playTimeSec));
  const posts=Math.max(0,l.nextClicks-s.clicks);
  const wait=[seconds>0?`${seconds}s of play`:'',posts>0?`${posts} more ${posts===1?'post':'posts'}`:''].filter(Boolean).join(' and ');
  return <details key={offer?.id??'filed'} className="rival-wire" aria-label="Rival wire">
    <summary><b>RIVAL WIRE</b> <span>{offer?offer.subject:`Filed ${count}/${CASES.length}`}</span></summary>
    {offer?<div className="rival-desk">
      <p><strong>Your tip:</strong> {offer.tip}</p>
      <blockquote><small>OVERHEARD · {offer.handle}</small><p>“{offer.headline}”</p></blockquote>
      <p className="rival-caption">They lifted your tip. Choose who gets the byline.</p>
      {MOVES.map(m=><button type="button" key={m} className="win-btn" disabled={scoopLocked(s)||(m==='sell'&&s.cred<BYLINE)}
        onClick={()=>{if(decide(offer.id,m))onFiled('scoop_'+offer.id)}}>
        <b>{MOVE_LABEL[m]}</b><span>{hint[m]}</span>
      </button>)}
      {s.cred<BYLINE&&<small>Selling the byline requires {BYLINE} Cred.</small>}
    </div>:<div className="rival-desk"><p><strong>{prev.subject}</strong> · {MOVE_LABEL[move]}.</p><p>{prev.results[move]}</p>
      <small>{count>=CASES.length?'Wire closed. All three exclusives filed this run.':`Next tip after ${wait}.`}</small>
    </div>}
  </details>;
}
