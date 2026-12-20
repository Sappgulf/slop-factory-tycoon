import { readScoopLedger, type ScoopLedger } from './rivalScoops';
import type { GameState } from './types';

export const POST_PROFILES = {
  linkedin:{name:'LinkedIn',hint:'Steady sales',detail:'+35% cash from every manual post.'},
  aita:{name:'Fake AITA',hint:'Debates',detail:'More crits. Amplify an AITA debate in Feed for 4 Cred and one extra copy.'},
  rage:{name:'Ragebait',hint:'Slop + heat',detail:'+22% manual Slop, but each post adds 1.2 Heat.'},
  breaking:{name:'BREAKING',hint:'First to print',detail:'The first headline pays 3×; the wire then needs to recover.'},
} as const;
export const BOT_JOBS:Record<string,{title:string;detail:string}> = {
  wrapper:{title:'Wire monitor',detail:'Reopens your 3× BREAKING headline after 28s instead of 36s.'},
  day1_bot:{title:'Review assistant',detail:'Review station works 25% faster. One on staff enables this job.'},
  reddit_scraper:{title:'Surplus reseller',detail:'Unreviewed cargo sells for 65% of full price instead of 35%. It still can’t fill clean orders.'},
};

export interface PostPlay {
  scoops: ScoopLedger;
  firstShiftGuide: boolean;
  firstHireShown: boolean;
  firstFreightPaid: boolean;
  firstFreightCash: number;
  firstBreakout: boolean;
  nextHeadlineAt: number;
}
const safe=(x:unknown)=>typeof x==='number'&&Number.isFinite(x)&&x>=0?x:0;
export function readPostPlay(saved?:Partial<PostPlay>|null,shipped=0):PostPlay {
  return {scoops:readScoopLedger(saved?.scoops),firstShiftGuide:saved?.firstShiftGuide===true,firstHireShown:saved?.firstHireShown===true,firstFreightPaid:saved?.firstFreightPaid===true || shipped>=1,
    firstFreightCash:safe(saved?.firstFreightCash),firstBreakout:saved?.firstBreakout===true,nextHeadlineAt:safe(saved?.nextHeadlineAt)};
}
export function postProfile(s:GameState){return POST_PROFILES[s.contentMode]??POST_PROFILES.linkedin}
export function headlineReady(s:GameState){return s.playTimeSec>=s.postPlay.nextHeadlineAt}
export function cashForMode(s:GameState,base:number){
  if(s.contentMode==='linkedin')return base*1.35;
  if(s.contentMode==='breaking'&&headlineReady(s)){
    s.postPlay.nextHeadlineAt=s.playTimeSec+(s.generators.wrapper>0?28:36);
    return base*3;
  }
  return base;
}
export function housePost(s:GameState,id:string,tag:string,handle:string,text:string) {
  s.feed.unshift({id:'house_'+id,tag,avatar:'✉',handle,text,likes:3,replies:[],createdAt:s.playTimeSec,
    timestamp:Date.now(),tone:'grindset'});
  if(s.feed.length>42)s.feed.length=42;
}
