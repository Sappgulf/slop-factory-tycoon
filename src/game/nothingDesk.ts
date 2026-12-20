import type { GameState, NothingBet } from './types';

export type NothingReceipt = Pick<NothingBet,'side'|'headline'|'stake'> & {
  actual:NothingBet['side'];
  payout:number;
};

export function marketStake(balance:number,fraction:number){return Math.max(10,balance*fraction)}

export function marketTerms(s:GameState) {
  const oracle=s.classId==='oracle';
  const merchant=s.relics.includes('panic_merchant');
  const perks=s.meta.unlockedPerks;
  return {
    nothingPayout:(oracle?1.18:1.08)+(s.upgrades.chud_ledger ? 0.08 : 0)+(perks.includes('house_chud') ? 0.06 : 0),
    somethingOdds:perks.includes('house_rig') ? 0.02 : 0.002,
    panicCost:Math.round(((oracle?17.5:35)+(merchant?15:0))*(perks.includes('house_panic') ? 0.65 : 1)),
    panicSeconds:merchant?24:12,
    panicRevenue:merchant?4:3,
  };
}

export function readNothingReceipt(raw?:Partial<NothingReceipt>|null):NothingReceipt|null {
  if(!raw||typeof raw.headline!=='string'||(raw.side!=='nothing'&&raw.side!=='something')||
    (raw.actual!=='nothing'&&raw.actual!=='something')||typeof raw.stake!=='number'||
    !Number.isFinite(raw.stake)||raw.stake<=0||typeof raw.payout!=='number'||
    !Number.isFinite(raw.payout)||raw.payout<0)return null;
  return {side:raw.side,actual:raw.actual,headline:raw.headline.slice(0,200),stake:raw.stake,payout:raw.payout};
}
