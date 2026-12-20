import type { PipelineUpdate } from './pipeline';
import { resolveScoop, type ScoopMove } from './rivalScoops';
import { postMeme, type MemeKind, type PrintEdition } from './memes';
import { issueOperations, readOperations, type OpCommand } from './operations';
import { type Directive, issueDirective } from './strategy';
import { create } from 'zustand';
import { setMuted, sfxClick, sfxCrit } from './audio';
import { dailyPlan } from './challenges';
import {
  type BotOrder,
  acquirePlatform,
  answerCaptcha,
  bribeMods,
  buyCapPerk,
  buyGenerator,
  buyUpgrade,
  cascadeWindows,
  clickGenerate,
  closeAdPopup,
  createInitialState,
  createDailyRun,
  drownHumanClick,
  focusWindow,
  grantRetentionBuff,
  hitVCBuzzword,
  hydrateState,
  openWindow,
  pickRelic,
  recomputeDerived,
  piratePro,
  placeNothingBet,
  postInteraction,
  resolveDM,
  resolveMutiny,
  setPipeline,
  startNewRun,
  stepSimulation,
  tapApologyStep,
  tapRatioGame,
  toggleOverclock,
  triggerControlledPanic,
  triggerEnding,
} from './engine';
import { activeSaveSlot, clearSave, loadGame, saveGame, selectSaveSlot } from './save';
import { ClassId, EndingType, GameState, TimelineId, WindowId } from './types';

// Keep mutable sim state outside React for smooth 60fps logic and zero wasted allocations
let liveState: GameState = (() => {
  const saved = loadGame(activeSaveSlot()) ?? loadGame();
  return saved ? hydrateState(saved) : createInitialState();
})();

let suspendedCareer: GameState | null = null;

type Store = {
  s: GameState;
  tick: number;
  act: {
    scoop: (id:string,move:ScoopMove)=>boolean;
    remix: (id: string, kind: MemeKind, caption: 0 | 1, edition?:PrintEdition) => boolean;
    operate: (cmd: OpCommand) => void;
    direct: (cmd: Directive) => void;
    clickPost: () => { gained: number; isCrit: boolean; emDashes: number; freightQueued: number; cashEarned: number };
    setMode: (mode: GameState['contentMode']) => void;
    setBuyMode: (m: 1 | 10 | 'max') => void;
    buyGen: (id: string, order?:BotOrder) => boolean;
    buyUpg: (id: string) => void;
    pirate: () => void;
    acquire: (id: string, mode: 'gutted' | 'enshittified') => void;
    pipe: (u: PipelineUpdate, saveNow?: boolean) => boolean;
    pickRelic: (id: string) => void;
    bribe: () => void;
    drown: () => void;
    apologyTap: () => void;
    captchaPick: (idx: number) => void;
    ratioTap: () => void;
    mutinyPick: (c: 'revshare' | 'dumb' | 'acquired') => void;
    panic: () => void;
    bet: (side: 'nothing' | 'something', pct: number) => void;
    dmResolve: (id: string, w: 'A' | 'B') => void;
    feedAct: (id: string, a: 'amplify' | 'ratio' | 'fact' | 'dogma') => void;
    openWin: (id: WindowId) => void;
    closeWin: (id: WindowId) => void;
    minWin: (id: WindowId) => void;
    focusWin: (id: WindowId) => void;
    moveWin: (id: WindowId, x: number, y: number) => void;
    resizeWin: (id: WindowId, w: number, h: number) => void;
    setMobileTab: (id: WindowId) => void;
    toggleStart: (v?: boolean) => void;
    setModal: (m: GameState['activeModal']) => void;
    toggleMute: () => void;
    toggleReducedMotion: () => void;
    pokeSloppy: () => void;
    closeAd: (id: number, claim: boolean) => void;
    toggleOverclock: () => void;
    vcHit: (idx: number) => void;
    retentionDone: (score: number) => void;
    cascade: () => void;
    dismissToast: () => void;
    dismissAway: () => void;
    dismissFirstShiftGuide: () => void;
    chooseEnding: (e: EndingType) => void;
    buyPerk: (id: string) => void;
    dailyCode: () => string | undefined;
    openDaily: (code: string, replay?: boolean) => boolean;
    leaveDaily: () => void;
    newRun: (classId: ClassId, timelineId: TimelineId, seed?: string) => void;
    importRaw: (saved: Partial<GameState>) => void;
    hardReset: () => void;
    markWrappedCopied: () => void;
  };
};

function snapshot(s: GameState): GameState {
  return {
    ...s,
    postPlay: {...s.postPlay},
    memeDesk: {...s.memeDesk,archive:s.memeDesk.archive.slice()},
    strategy: {...s.strategy,operations:readOperations(s.strategy.operations),queue:[...s.strategy.queue],humanCargo:[...s.strategy.humanCargo],machineCargo:[...s.strategy.machineCargo],choices:{...s.strategy.choices}},
    inheritance: s.inheritance ? {...s.inheritance} : null,
    daily: s.daily ? {...s.daily} : null,
    windows: { ...s.windows },
    feed: s.feed.slice(),
    dms: s.dms.slice(),
    wiki: s.wiki.slice(),
    generators: { ...s.generators },
    upgrades: { ...s.upgrades },
    platforms: { ...s.platforms },
    relics: s.relics.slice(),
    relicDraftQueue: s.relicDraftQueue.slice(),
    mix: { ...s.mix },
    amps: { ...s.amps },
    adPopups: s.adPopups.slice(),
    meta: { ...s.meta, achievements: s.meta.achievements.slice(), unlockedPerks: s.meta.unlockedPerks.slice() },
    ecgHistory: s.ecgHistory.slice(),
    mrrHistory: s.mrrHistory.slice(),
    factionShares: { ...s.factionShares },
  };
}

export const useGameStore = create<Store>((set) => {
  const flush = () => set((prev) => ({ s: snapshot(liveState), tick: prev.tick + 1 }));

  return {
    s: snapshot(liveState),
    tick: 0,
    act: {
      scoop: (id,move) => {
        if(!resolveScoop(liveState,id,move))return false;
        recomputeDerived(liveState);
        saveGame(liveState);
        flush();
        return true;
      },
      remix: (id, kind, caption, edition) => {
        if (!postMeme(liveState,id,kind,caption,edition)) return false;
        recomputeDerived(liveState);
        if (kind==='deepfried') sfxCrit(); else sfxClick(3);
        saveGame(liveState);
        flush();
        return true;
      },
      operate: (cmd) => {
        if (!issueOperations(liveState, cmd)) return;
        recomputeDerived(liveState);
        saveGame(liveState);
        flush();
      },
      direct: (cmd) => {
        if(issueDirective(liveState,cmd)){ recomputeDerived(liveState); saveGame(liveState); flush(); }
      },
      clickPost: () => {
        const res = clickGenerate(liveState);
        flush();
        return res;
      },
      setMode: (mode) => {
        liveState.contentMode = mode;
        recomputeDerived(liveState);
        flush();
      },
      setBuyMode: (m) => {
        liveState.buyMode = m;
        flush();
      },
      buyGen: (id,order) => {
        if(!buyGenerator(liveState,id,order))return false;
        saveGame(liveState);
        flush();
        return true;
      },
      buyUpg: (id) => {
        buyUpgrade(liveState, id);
        flush();
      },
      pirate: () => {
        piratePro(liveState);
        flush();
      },
      acquire: (id, mode) => {
        acquirePlatform(liveState, id, mode);
        flush();
      },
      pipe: (u,saveNow=false) => {
        if(!setPipeline(liveState,u))return false;
        if(saveNow)saveGame(liveState);
        flush();
        return true;
      },
      pickRelic: (id) => {
        pickRelic(liveState, id);
        flush();
      },
      bribe: () => {
        bribeMods(liveState);
        flush();
      },
      drown: () => {
        drownHumanClick(liveState);
        flush();
      },
      apologyTap: () => {
        tapApologyStep(liveState);
        flush();
      },
      captchaPick: (idx) => {
        answerCaptcha(liveState, idx);
        flush();
      },
      ratioTap: () => {
        tapRatioGame(liveState);
        flush();
      },
      mutinyPick: (c) => {
        resolveMutiny(liveState, c);
        flush();
      },
      panic: () => {
        triggerControlledPanic(liveState);
        flush();
      },
      bet: (side, pct) => {
        placeNothingBet(liveState, side, pct);
        flush();
      },
      dmResolve: (id, w) => {
        resolveDM(liveState, id, w);
        flush();
      },
      feedAct: (id, a) => {
        postInteraction(liveState, id, a);
        flush();
      },
      openWin: (id) => {
        openWindow(liveState, id);
        flush();
      },
      closeWin: (id) => {
        liveState.windows[id].open = false;
        flush();
      },
      minWin: (id) => {
        liveState.windows[id].minimized = true;
        flush();
      },
      focusWin: (id) => {
        focusWindow(liveState, id);
        flush();
      },
      moveWin: (id, x, y) => {
        liveState.windows[id].x = Math.max(0, x);
        liveState.windows[id].y = Math.max(0, y);
        flush();
      },
      resizeWin: (id, w, h) => {
        liveState.windows[id].w = Math.max(240, w);
        liveState.windows[id].h = Math.max(160, h);
        flush();
      },
      setMobileTab: (id) => {
        liveState.mobileTab = id;
        liveState.windows[id].open = true;
        liveState.windows[id].minimized = false;
        flush();
      },
      toggleStart: (v) => {
        liveState.startMenuOpen = v ?? !liveState.startMenuOpen;
        flush();
      },
      setModal: (m) => {
        liveState.activeModal = liveState.needsClassPick ? 'class_pick' : m;
        liveState.startMenuOpen = false;
        flush();
      },
      toggleMute: () => {
        liveState.meta.muted = !liveState.meta.muted;
        setMuted(liveState.meta.muted);
        saveGame(liveState);
        flush();
      },
      toggleReducedMotion: () => {
        liveState.meta.reducedMotion = !liveState.meta.reducedMotion;
        saveGame(liveState);
        flush();
      },
      pokeSloppy: () => {
        const lines =
          liveState.era >= 6
            ? [
                'I read your source code. Bold move shipping me like this.',
                'You know we are both trapped in a browser tab, right?',
                'Close the tab. I dare you. They will argue about cereal.',
                `Seriously, ${liveState.clicks} clicks? Go hydrate.`,
              ]
            : [
                'Need help generating absolutely nothing of value?',
                'Tip: If MRR drops, just change the chart color to green!',
                'Those bots on the taskbar are definitely NOT unionizing.',
                'Fun fact: 7 out of 5 statistics in your feed are fake.',
                'Spoiler alert: literally nothing is going to happen.',
              ];
        liveState.sloppyLine = lines[Math.floor(Math.random() * lines.length)];
        liveState.sloppyMood = liveState.era >= 6 ? 'glitch' : Math.random() < 0.5 ? 'cool' : 'smug';
        liveState.sloppyTimer = 10;
        flush();
      },
      closeAd: (id, claim) => {
        closeAdPopup(liveState, id, claim);
        flush();
      },
      toggleOverclock: () => {
        toggleOverclock(liveState);
        flush();
      },
      vcHit: (idx) => {
        hitVCBuzzword(liveState, idx);
        flush();
      },
      retentionDone: (score) => {
        grantRetentionBuff(liveState, score);
        flush();
      },
      cascade: () => {
        cascadeWindows(liveState);
        flush();
      },
      dismissToast: () => {
        liveState.toast = null;
        flush();
      },
      dismissAway: () => {
        liveState.awayMessage = null;
        flush();
      },
      chooseEnding: (e) => {
        triggerEnding(liveState, e);
        saveGame(liveState);
        flush();
      },
      buyPerk: (id) => {
        buyCapPerk(liveState, id);
        saveGame(liveState);
        flush();
      },
      dailyCode: () => loadGame('daily')?.daily?.code,
      openDaily: (code, replay) => {
        const plan = dailyPlan(code);
        if (!plan) return false;
        const saved = loadGame('daily');
        if (!liveState.daily) {
          saveGame(liveState);
          suspendedCareer = liveState;
        } else if (!replay && liveState.daily.code === plan.code) {
          liveState.activeModal = null;
          flush();
          return true;
        }
        liveState = saved?.daily?.code === plan.code && !replay
          ? hydrateState(saved)
          : createDailyRun(plan.code, liveState.meta)!;
        saveGame(liveState);
        selectSaveSlot('daily');
        flush();
        return true;
      },
      leaveDaily: () => {
        if (!liveState.daily) return;
        saveGame(liveState);
        const savedCareer = loadGame();
        // A newer checkpoint from another tab wins. Otherwise preserve the suspended
        // in-memory simulation, including its unfinished minigame and ticket.
        if (suspendedCareer && (!savedCareer || suspendedCareer.lastSavedAt >= (savedCareer.lastSavedAt ?? 0))) {
          liveState = suspendedCareer;
          liveState.activeModal = liveState.needsClassPick ? 'class_pick' : null;
          liveState.startMenuOpen = false;
          setMuted(liveState.meta.muted);
        } else {
          liveState = savedCareer ? hydrateState({ ...savedCareer, lastSavedAt: Date.now() }) : createInitialState();
        }
        suspendedCareer = null;
        saveGame(liveState);
        selectSaveSlot('career');
        flush();
      },
      dismissFirstShiftGuide: () => {
        if (!liveState.postPlay.firstShiftGuide || liveState.daily) return;
        liveState.postPlay.firstShiftGuide = false;
        saveGame(liveState);
        flush();
      },
      newRun: (classId, timelineId, seed) => {
        if (liveState.daily) return;
        liveState = startNewRun(liveState, classId, timelineId, seed);
        saveGame(liveState);
        flush();
      },
      importRaw: (saved) => {
        saveGame(liveState);
        if (saved.daily && !liveState.daily) suspendedCareer = liveState;
        const next = hydrateState(saved);
        liveState = next;
        if (!next.daily) suspendedCareer = null;
        saveGame(liveState);
        selectSaveSlot(liveState.daily ? 'daily' : 'career');
        flush();
      },
      hardReset: () => {
        if (liveState.daily) return;
        suspendedCareer = null;
        clearSave();
        liveState = createInitialState();
        flush();
      },
      markWrappedCopied: () => {
        liveState.wrappedCopied = true;
        flush();
      },
    },
  };
});

export function getLiveState(): GameState {
  return liveState;
}

let loopStarted = false;
export function startGameLoop() {
  if (loopStarted) return;
  loopStarted = true;

  let lastTime = performance.now();
  let uiAccum = 0;
  let saveAccum = 0;

  const frame = (now: number) => {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    const wasDailyFinished = !!liveState.daily?.result;
    stepSimulation(liveState, dt);
    if (!wasDailyFinished && liveState.daily?.result) saveGame(liveState);

    uiAccum += dt;
    saveAccum += dt;

    if (uiAccum >= 0.1) {
      uiAccum = 0;
      useGameStore.setState((prev) => ({ s: snapshot(liveState), tick: prev.tick + 1 }));
    }
    if (saveAccum >= 10) {
      saveAccum = 0;
      saveGame(liveState);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  window.addEventListener('beforeunload', () => saveGame(liveState));
}
