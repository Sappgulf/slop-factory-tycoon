import { mergeTuning, readTuning, readerCreditFactor, validTuning, type PipelineUpdate } from './pipeline';
import { marketStake, marketTerms, readNothingReceipt } from './nothingDesk';
import { cashForMode, housePost, readPostPlay } from './postPlay';
import { resolveEggChoice } from './data/eggStory';
import { readMemeDesk, readPostedMeme } from './memes';
import { operationsFactor } from './operations';
import { BOARD_REVIEW, DAILY_COMPUTE, DAILY_SECONDS, dailyPlan, readDaily, readInheritance, settleDaily } from './challenges';
import { addBatch, freshStrategy, readStrategy, stepFloor, procurement, routeProgress, strategyFactors } from './strategy';
import { sfxBuy, sfxClick, sfxCrit, sfxEraUp, sfxError, sfxFlatline, sfxNotify, sfxShutdown, sfxSiren, sfxStartup, setMuted } from './audio';
import { CAP_PERKS } from './data/capTable';
import { CLASSES, RELICS, TIMELINES } from './data/classes';
import { ERAS, getEraForDir } from './data/eras';
import { FACTIONS } from './data/factions';
import { AD_POPUP_TEMPLATES, CAPTCHA_BOT_POSTS, CAPTCHA_HUMAN_POSTS, HUMAN_COMPLAINTS, HUMAN_HANDLES, SLOPPY_QUIPS } from './data/feedContent';
import { GENERATORS, getBulkCost, getGenCost, getMaxAffordable } from './data/generators';
import { PLATFORMS } from './data/platforms';
import { BREAKING_HEADLINES, WEATHER_PRESETS } from './data/terminalData';
import { UPGRADES } from './data/upgrades';
import { maybeUnlockWikiEntry, spawnDM, spawnFeedPost } from './feedGenerator';
import { hashSeed, nextRand, pick, randRange } from './rng';
import {
  ClassId,
  EndingType,
  FactionId,
  FlavorMix,
  GameState,
  PersistentMeta,
  SloppyMood,
  TimelineId,
  WindowId,
  WindowState,
} from './types';

let toastSeq = 1;

export function defaultMeta(): PersistentMeta {
  return {
    exitEquity: 0,
    totalExits: 0,
    unlockedPerks: [],
    unlockedClasses: ['prophet', 'anon', 'wrapper', 'oracle'],
    unlockedTimelines: ['prime'],
    endingsSeen: [],
    achievements: [],
    bestChudStreak: 0,
    lifetimeSlop: 0,
    lifetimeHumansDrowned: 0,
    lifetimeEmDashes: 0,
    runsCompleted: 0,
    fastest99Sec: null,
    activeChallengeRegulators: false,
    reducedMotion: false,
    muted: false,
  };
}

export function createInitialWindows(notepadOnly = false): Record<WindowId, WindowState> {
  return {
    notepad: { id: 'notepad', title: 'NOTEPAD_POST.TXT', x: 16, y: 14, w: 300, h: 422, z: 10, open: true, minimized: false },
    forums: { id: 'forums', title: 'SLOP_FORUMS.EXE', x: 328, y: 14, w: 416, h: 495, z: 9, open: !notepadOnly, minimized: false },
    bots: { id: 'bots', title: 'DOWNLOAD_BOTS.EXE', x: 756, y: 14, w: 344, h: 495, z: 8, open: !notepadOnly, minimized: false },
    mrr_paint: { id: 'mrr_paint', title: 'MRR_PAINT.BMP', x: 16, y: 448, w: 300, h: 178, z: 10, open: false, minimized: false },
    upgrades: { id: 'upgrades', title: 'ADD_REMOVE_SLOP.CPL', x: 756, y: 140, w: 344, h: 375, z: 11, open: false, minimized: false },
    pipeline: { id: 'pipeline', title: 'PIPELINE_AMP.DLL', x: 328, y: 92, w: 400, h: 430, z: 12, open: false, minimized: false },
    task_mgr: { id: 'task_mgr', title: 'TASK_MGR.EXE', x: 400, y: 70, w: 360, h: 410, z: 12, open: false, minimized: false },
    nothing: { id: 'nothing', title: 'NOTHING.EXE — 0.00%', x: 260, y: 50, w: 430, h: 390, z: 13, open: false, minimized: false },
    graveyard: { id: 'graveyard', title: 'NETSCAPE_GRAVEYARD.HTML', x: 180, y: 60, w: 480, h: 440, z: 12, open: false, minimized: false },
    encarta: { id: 'encarta', title: 'ENCARTA_SLOP.CHM', x: 220, y: 70, w: 430, h: 390, z: 12, open: false, minimized: false },
    aim: { id: 'aim', title: 'AIM_SLOP.EXE', x: 110, y: 90, w: 380, h: 380, z: 12, open: false, minimized: false },
    cap_table: { id: 'cap_table', title: 'CAP_TABLE.XLS', x: 170, y: 44, w: 560, h: 490, z: 13, open: false, minimized: false },
    factory_cam: { id: 'factory_cam', title: 'FACTORY_CAM.EXE — LIVE', x: 328, y: 518, w: 344, h: 210, z: 11, open: !notepadOnly, minimized: false },
    stats: { id: 'stats', title: 'STATS_WRAPPED.EXE', x: 240, y: 80, w: 380, h: 380, z: 12, open: false, minimized: false },
  };
}

export function createInitialState(
  metaOverride?: Partial<PersistentMeta>,
  opts?: { classId?: ClassId; timelineId?: TimelineId; seed?: string; skipClassPick?: boolean }
): GameState {
  const meta: PersistentMeta = { ...defaultMeta(), ...(metaOverride || {}) };
  const seed = opts?.seed?.trim() || `CHUD-${Math.floor(100 + Math.random() * 899)}`;
  const classId = opts?.classId ?? 'prophet';
  const timelineId = opts?.timelineId ?? 'prime';
  const hasPerk = (id: string) => meta.unlockedPerks.includes(id);

  const state: GameState = {
    version: 1,
    seed,
    rngState: hashSeed(seed),
    startedAt: Date.now(),
    playTimeSec: 0,
    lastSavedAt: Date.now(),
    classId,
    timelineId,
    needsClassPick: !opts?.skipClassPick,
    daily: null,
    inheritance: null,

    slop: 0,
    totalSlop: 0,
    mrr: classId === 'wrapper' ? 500 : 0,
    mrrHistory: [0, 0, 0, 0, 0, 0, 0, 0],
    cred: classId === 'anon' ? 0 : 10,
    heat: 0,
    coherence: 100,
    dir: 0,
    computeUsed: 0,
    computeCap: 20 + (classId === 'hoarder' ? 40 : 0) + (hasPerk('infra_boot') ? 40 : 0),
    throttled: false,
    shadowbanTimer: 0,
    shadowbansSurvived: 0,

    era: 0,
    maxEraReached: 0,
    clicks: 0,
    combo: 1,
    comboTimer: 0,
    contentMode: 'linkedin',
    emDashesEmitted: 0,
    humansDrowned: 0,
    dogmaTone: null,
    dogmaTimer: 0,

    strategy: freshStrategy(),
    memeDesk: readMemeDesk(),
    postPlay: readPostPlay(),
    generators: {
      ...(classId === 'prophet' || hasPerk('infra_boot') ? { intern: 1 } : {}),
    },
    upgrades: {},
    platforms: {},
    relics: [],
    relicDraftQueue: [],
    buyMode: 1,

    ingest: 'humans',
    outlet: 'adsense',
    mix: { rage: 20, grindset: 35, wholesome: 25, doomer: 10, brainrot: 10 },
    amps: { emDash: false, subway: false, yellowCaps: false, fakeSources: false, rageTypos: false },
    weather: { ...WEATHER_PRESETS[2], timeLeft: 90 },

    activeFeud: null,
    mutinyResolved: false,
    mutinyOutcome: null,

    nothingIndex: 0,
    nothingTarget: 0,
    nothingHeadline: BREAKING_HEADLINES[0],
    overBackOsc: 0,
    panicTimer: 0,
    panicCooldown: 0,
    chudStreak: 0,
    bestRunChudStreak: 0,
    nothingWins: 0,
    somethingWon: false,
    openBet: null,
    nothingReceipt: null,
    ecgHistory: new Array(48).fill(0),

    feed: [],
    dms: [],
    wiki: [],
    wikiFactImmune: false,
    piratedPro: false,
    proNagVisible: false,
    momLiked: false,
    awayMessage: null,
    sloppyMood: 'smug',
    sloppyLine: ERAS[0].sloppyLine,
    sloppyTimer: 12,
    toast: null,

    humanAlert: null,
    miniGame: { type: 'none' },
    vcBingoPending: false,
    adPopups: [],
    overclock: false,
    retentionBuffTimer: 0,
    eventCooldown: 24,
    ending: null,
    wrappedCopied: false,

    windows: createInitialWindows(!opts?.skipClassPick),
    mobileTab: 'notepad',
    startMenuOpen: false,
    activeModal: opts?.skipClassPick ? null : 'class_pick',
    zCounter: 15,

    slopPerClick: 1,
    slopPerSec: 0,
    mrrPerSec: 0,
    heatPerSec: 0,
    credPerSec: 0,
    coherenceDrainPerSec: 0,
    brainrotMult: 1,
    factionShares: { grindset: 0, doomer: 0, replyguy: 0, grifter: 0, pedant: 0 },
    nextUnlocks: [],
    meta,
  };

  setMuted(meta.muted);
  state.feed.push(
    spawnFeedPost(state, {
      customHandle: '@mom_real',
      customText: 'proud of you sweetie!! love the little computer site :)',
      forceTone: 'wholesome',
    })
  );
  recomputeDerived(state);
  return state;
}

export function hydrateState(saved: Partial<GameState>): GameState {
  const base = createInitialState(saved.meta, {
    classId: saved.classId ?? 'prophet',
    timelineId: saved.timelineId ?? 'prime',
    seed: saved.seed,
    skipClassPick: true,
  });
  const merged: GameState = {
    ...base,
    ...saved,
    meta: { ...defaultMeta(), ...(saved.meta || {}) },
    windows: { ...createInitialWindows(), ...(saved.windows || {}) },
    strategy: readStrategy(saved.strategy),
    memeDesk: readMemeDesk(saved.memeDesk),
    nothingReceipt: readNothingReceipt(saved.nothingReceipt),
    postPlay: readPostPlay(saved.postPlay, saved.strategy?.shipped),
    daily: readDaily(saved.daily),
    inheritance: saved.daily ? null : readInheritance(saved.inheritance),
    mix: { ...base.mix, ...(saved.mix || {}) },
    amps: { ...base.amps, ...(saved.amps || {}) },
    generators: { ...(saved.generators || {}) },
    upgrades: { ...(saved.upgrades || {}) },
    platforms: { ...(saved.platforms || {}) },
    relics: Array.isArray(saved.relics) ? saved.relics : [],
    relicDraftQueue: Array.isArray(saved.relicDraftQueue) ? saved.relicDraftQueue : [],
    feed: Array.isArray(saved.feed) && saved.feed.length > 0
      ? saved.feed.slice(0, 42).map((p, i) => ({
        ...p, id: `${p.id.replace(/(?:_h\d+)+$/, '')}_h${i}`, meme: readPostedMeme(p.meme),
      }))
      : base.feed,
    dms: Array.isArray(saved.dms) ? saved.dms : [],
    wiki: Array.isArray(saved.wiki) ? saved.wiki : [],
    mrrHistory: Array.isArray(saved.mrrHistory) ? saved.mrrHistory.slice(-24) : base.mrrHistory,
    ecgHistory: new Array(48).fill(0),
    toast: null,
    activeModal: saved.needsClassPick ? 'class_pick' : null,
    startMenuOpen: false,
    miniGame: { type: 'none' },
    vcBingoPending: !saved.daily && Boolean(saved.vcBingoPending || saved.miniGame?.type === 'vc_bingo'),
    adPopups: [],
    overclock: Boolean(saved.overclock),
    retentionBuffTimer: Math.max(0, saved.retentionBuffTimer || 0),
  };
  merged.relicDraftQueue = merged.relicDraftQueue.map((draft) => {
    const choices = [...new Set(draft.filter((id) => !merged.relics.includes(id) && RELICS.some((r) => r.id === id)))];
    if (choices.length === draft.length) return choices;
    return [...choices, ...RELICS.filter((r) => !choices.includes(r.id) && !merged.relics.includes(r.id)).map((r) => r.id)].slice(0, 3);
  }).filter((offer) => offer.length > 0);
  if (merged.daily) settleDaily(merged);
  setMuted(merged.meta.muted);
  recomputeDerived(merged);

  // Offline catch-up (capped at 4h)
  const awaySec = Math.min(4 * 3600, Math.max(0, (Date.now() - (saved.lastSavedAt || Date.now())) / 1000));
  if (awaySec > 20 && merged.slopPerSec > 0 && !merged.daily && !merged.ending && !merged.needsClassPick) {
    const earnedSlop = merged.slopPerSec * awaySec * 0.5;
    const earnedMrr = merged.mrrPerSec * awaySec * 0.5;
    merged.slop += earnedSlop;
    merged.totalSlop += earnedSlop;
    merged.mrr += earnedMrr;
    merged.strategy.receipts += earnedMrr;
    merged.awayMessage = `You were gone for ${Math.floor(awaySec / 60)}m ${Math.floor(awaySec % 60)}s. Your bots argued about cereal and farmed ${Math.floor(earnedSlop)} Slop.`;
    setSloppy(merged, 'smug', merged.awayMessage);
    recomputeDerived(merged);
  }
  return merged;
}

export function hasRelic(state: GameState, id: string): boolean {
  return state.relics.includes(id);
}

export function hasPerk(state: GameState, id: string): boolean {
  return state.meta.unlockedPerks.includes(id);
}

export function getTimeline(state: GameState) {
  return TIMELINES.find((t) => t.id === state.timelineId) ?? TIMELINES[0];
}

export function unlockAchievement(state: GameState, id: string) {
  if (state.meta.achievements.includes(id)) return;
  state.meta.achievements.push(id);
  pushToast(state, 'ACHIEVEMENT UNLOCKED', id.replace(/_/g, ' ').toUpperCase(), 'unlock');
}

export function pushToast(
  state: GameState,
  title: string,
  body: string,
  kind: 'info' | 'warn' | 'crit' | 'unlock' = 'info'
) {
  state.toast = { id: toastSeq++, title, body, kind };
}

export function setSloppy(state: GameState, mood: SloppyMood, line: string, duration = 9) {
  state.sloppyMood = mood;
  state.sloppyLine = line;
  state.sloppyTimer = duration;
}

export function getGenCostMult(state: GameState, isComputeInfra = false): number {
  const policy = strategyFactors(state);
  let mult = isComputeInfra ? policy.infra : policy.bots;
  for (const id of state.relics) {
    const relic = RELICS.find(r=>r.id===id);
    if (relic) mult *= procurement(relic.rarity, isComputeInfra);
  }
  if (hasPerk(state, 'infra_gpu')) mult *= 0.82;
  if (isComputeInfra) {
    if (state.classId === 'wrapper') mult *= 1.25;
    if (state.classId === 'hoarder') mult *= 0.65;
  }
  return mult;
}

export function computeDirFromWeight(state: GameState): number {
  let weight = 0;
  for (const g of GENERATORS) {
    weight += (state.generators[g.id] || 0) * g.dirWeight;
  }
  let bonus = 0;
  for (const p of PLATFORMS) {
    if (state.platforms[p.id] === 'gutted') bonus += p.gutDirBoost;
    else if (state.platforms[p.id] === 'enshittified') bonus += p.gutDirBoost * 0.45;
  }
  weight += state.totalSlop / 1800000;
  if (hasRelic(state, 'mirror_lens')) weight *= 1.35;
  if (hasPerk(state, 'collapse_dir')) weight *= 1.3;

  // Smooth curve so each Era breathes (humans hit Era 7 in ~10-16m)
  const base = (100 * Math.log10(1 + weight * 0.04)) / 3.55;
  return Math.min(99.99, Math.max(0, base + bonus));
}

function billedCompute(s:GameState,rawLoad:number,pressDraw:number){
  return (hasRelic(s,'ghost_kitchen')?Math.round(rawLoad*.75):rawLoad)+pressDraw;
}

export function recomputeDerived(state: GameState, projection = false) {
  const policy = strategyFactors(state);
  const floor = operationsFactor(state);
  const tl = getTimeline(state);
  const equityMult = 1 + state.meta.exitEquity * 0.25;

  let computeCap = 20 + (state.classId === 'hoarder' ? 40 : 0) + (hasPerk(state, 'infra_boot') ? 40 : 0);
  if (state.upgrades.cool_paste) computeCap += 40;
  if (hasRelic(state, 'prompt_martyr')) computeCap += 35;
  let computeUsed = 0;

  let rawSlop = 0;
  let rawMrr = 0;
  let heatPerSec = 0;
  let credPerSec = 0;

  const factionCounts: Record<FactionId, number> = { grindset: 0, doomer: 0, replyguy: 0, grifter: 0, pedant: 0 };
  let totalBotWeight = 0;

  for (const g of GENERATORS) {
    const count = state.generators[g.id] || 0;
    if (!count) continue;
    computeCap += g.computeCap * count;
    computeUsed += g.computeUse * count;

    let gMult = 1;
    if (g.id === 'intern' && state.upgrades.energy_drink) gMult *= 2;
    if (g.id === 'intern' && hasRelic(state, 'clickfarm_interns')) gMult *= 3;
    if (g.id === 'wrapper' && state.upgrades.purple_gradient) gMult *= 2.5;
    if (g.id === 'course_grifter') {
      if (state.upgrades.synergy_grift) gMult *= 1 + (state.generators.reply_swarm || 0) * 0.15;
      if (hasRelic(state, 'pdf_empire')) gMult *= 2.5;
    }

    rawSlop += g.slopPerSec * count * gMult;
    rawMrr += g.mrrPerSec * count * gMult;
    heatPerSec += g.heatPerSec * count;
    credPerSec += g.credPerSec * count;
    if (g.faction) {
      factionCounts[g.faction] += count;
      totalBotWeight += count;
    }
  }

  for (const f of FACTIONS) {
    state.factionShares[f.id] = totalBotWeight > 0 ? (factionCounts[f.id] / totalBotWeight) * 100 : 0;
  }

  computeCap += policy.cap;
  if (state.daily) computeCap = DAILY_COMPUTE;
  state.computeCap = computeCap;
  computeUsed = billedCompute(state,computeUsed,floor.draw);
  state.computeUsed = computeUsed;
  state.throttled = computeUsed > computeCap;

  // Global Slop Multiplier
  let slopMult = equityMult;
  if (hasRelic(state, 'em_dash')) slopMult *= 2;
  if (hasRelic(state, 'subway_brain')) slopMult *= 1.55;
  if (state.upgrades.reality_distort) slopMult *= 3;
  if (state.piratedPro) slopMult *= 1.5;
  if (state.mutinyOutcome === 'revshare') slopMult *= 1.35;
  if (state.mutinyOutcome && hasPerk(state, 'collapse_mutiny')) slopMult *= 1.45;
  if (state.throttled) slopMult *= hasRelic(state, 'cool_lake') ? 0.7 : 0.4;
  if (state.shadowbanTimer > 0) slopMult *= 0.25;
  if (state.overclock) {
    slopMult *= 1.5;
    heatPerSec += 0.35;
  }
  if (state.retentionBuffTimer > 0) slopMult *= 1.5;
  if (state.panicTimer > 0 && hasRelic(state, 'doomscroll_hypno')) slopMult *= 2.5;

  // Pipeline modifiers
  const mixTotal = Math.max(1, state.mix.rage + state.mix.grindset + state.mix.wholesome + state.mix.doomer + state.mix.brainrot);
  const wRage = state.mix.rage / mixTotal;
  const wGrind = state.mix.grindset / mixTotal;
  const wWhole = state.mix.wholesome / mixTotal;
  const wDoom = state.mix.doomer / mixTotal;
  const wBrain = state.mix.brainrot / mixTotal;

  // Weather bonus
  const favWeight = state.mix[state.weather.favored] / mixTotal;
  const hateWeight = state.mix[state.weather.hated] / mixTotal;
  let weatherMult = 1 + favWeight * (state.weather.mult - 1) - hateWeight * 0.45;
  if (hasRelic(state, 'prompt_martyr')) weatherMult = 1 + (weatherMult - 1) * 0.9;
  if (hasRelic(state, 'algo_amnesia')) {
    weatherMult = weatherMult < 1 ? 1 + (weatherMult - 1) * 0.3 : 1 + (weatherMult - 1) * 0.85;
  }
  if (hasPerk(state, 'infra_auto_weather') && weatherMult < 1) weatherMult = 1 + (weatherMult - 1) * 0.65 + 0.2;
  if (state.classId === 'prophet' && state.weather.favored === 'doomer') weatherMult *= 0.7;
  if (state.dogmaTimer > 0 && state.dogmaTone) {
    slopMult *= 1.25;
  }
  slopMult *= Math.max(0.55, weatherMult);

  if (state.classId === 'anon') {
    slopMult *= 1 + (wRage + wBrain) * 0.5;
  }

  // Ingest
  let coherenceDrain = 0;
  if (state.ingest === 'humans') {
    slopMult *= Math.max(0.65, 1.15 - state.dir / 140);
    coherenceDrain = -0.35;
  } else if (state.ingest === 'reddit2016') {
    slopMult *= 1.15;
    coherenceDrain = 0.08;
  } else if (state.ingest === 'scrape') {
    slopMult *= 1.3;
    heatPerSec += 0.3;
    coherenceDrain = 0.14;
  } else if (state.ingest === 'bot_loop') {
    slopMult *= 1.65;
    coherenceDrain = 0.75;
  } else if (state.ingest === 'discourse') {
    slopMult *= 1.45;
    heatPerSec += 0.2;
    coherenceDrain = 0.25;
  }
  if (hasRelic(state, 'ouroboros')) coherenceDrain += 0.35;
  if (hasRelic(state, 'vc_koolaid')) coherenceDrain *= 1.6;
  coherenceDrain *= tl.coherenceDrainMult;
  if (state.amps.subway) {
    slopMult *= 1.35;
    coherenceDrain += 0.12;
  }
  if (state.amps.yellowCaps) slopMult *= 1.3;
  if (state.amps.rageTypos) slopMult *= 1.3;

  // Coherence -> Brainrot Flip!
  let brainrotMult = 1;
  const flipThreshold = hasPerk(state, 'collapse_dada') ? 55 : 40;
  if (state.upgrades.dadaist_slop && state.coherence < flipThreshold) {
    const depth = (flipThreshold - state.coherence) / flipThreshold;
    brainrotMult = 2.5 + depth * 7.5 + (hasRelic(state, 'ouroboros') ? 1.2 : 0);
    if (!projection) unlockAchievement(state, 'dada_flip');
  } else if (state.coherence < 70) {
    brainrotMult = Math.max(0.55, 0.55 + ((state.coherence - 30) / 40) * 0.45);
  }
  state.brainrotMult = brainrotMult;

  // Platforms
  let mrrBonus = 0;
  for (const p of PLATFORMS) {
    const mode = state.platforms[p.id];
    if (mode === 'gutted') slopMult *= p.gutSlopMult;
    else if (mode === 'enshittified') {
      slopMult *= p.enshittifySlopMult;
      mrrBonus += p.enshittifyMrrPerSec;
    }
  }

  // Outlet MRR Multiplier
  let mrrMult = equityMult * tl.mrrMult;
  if (state.classId === 'wrapper') mrrMult *= 2;
  if (state.upgrades.stripe_ping) mrrMult *= 1.5;
  if (state.upgrades.yellow_captions) mrrMult *= 1.3;
  if (state.upgrades.fake_sources_amp) {
    mrrMult *= 1.5;
    heatPerSec += 0.45;
  }
  if (state.upgrades.wiki_canon_shield) {
    mrrMult *= 1.4;
    credPerSec += 3;
  }
  if (state.upgrades.reality_distort) mrrMult *= 3;
  if (hasRelic(state, 'vc_koolaid')) mrrMult *= 2.2;
  if (hasRelic(state, 'chud_hands')) mrrMult *= 1 + state.nothingWins * 0.04;
  if (hasPerk(state, 'dark_grift')) mrrMult *= 1.5;
  if (state.mutinyOutcome === 'revshare') mrrMult *= 0.85;
  if (state.panicTimer > 0) mrrMult *= marketTerms(state).panicRevenue;

  if (state.outlet === 'affiliate') mrrMult *= 1.35;
  else if (state.outlet === 'pdf997') {
    mrrMult *= 1.9;
    heatPerSec += 0.55;
  } else if (state.outlet === 'crypto_casino') {
    mrrMult *= 2.6;
    credPerSec -= 0.8;
    heatPerSec += 0.9;
  } else if (state.outlet === 'sell_data') {
    mrrMult *= hasRelic(state, 'vc_koolaid') ? 3.2 : 1.7;
    coherenceDrain += 0.85;
  }

  // Flavor impacts on heat/cred/mrr
  heatPerSec += wRage * 0.9 - wWhole * 0.6;
  credPerSec += wWhole * 0.85 + wGrind * 0.2 - wDoom * 0.25;
  mrrMult *= 1 + wGrind * 0.35 + wBrain * (brainrotMult > 1 ? 0.5 : 0);

  if (state.upgrades.mod_bribe_auto) heatPerSec -= 0.45;
  if (hasRelic(state, 'em_dash')) heatPerSec += 0.4;
  if (hasRelic(state, 'pdf_empire')) heatPerSec += 0.25;
  if (hasRelic(state, 'dead_pixel_tax')) heatPerSec += 0.1;
  if (hasRelic(state, 'mom_support')) credPerSec += 2.5;
  if (hasRelic(state, 'tearjerker')) {
    credPerSec += wWhole * 0.9;
    heatPerSec -= wWhole * 0.5;
  }
  if (hasPerk(state, 'dark_apology')) heatPerSec -= 0.45;
  if (heatPerSec < 0 && hasRelic(state, 'ratio_insurance')) heatPerSec *= 0.9;

  // Apply heat/cred class & timeline mods
  if (heatPerSec > 0) {
    heatPerSec *= tl.heatMult;
    if (state.classId === 'anon') heatPerSec *= 1.15;
    if (hasRelic(state, 'blue_check')) heatPerSec *= 0.8;
    if (hasRelic(state, 'censorship_clout')) heatPerSec *= 1.15;
  }
  if (credPerSec > 0) {
    if (state.classId === 'prophet') credPerSec *= 1.4;
    if (hasRelic(state, 'blue_check')) credPerSec *= 0.85;
    if (hasRelic(state, 'rage_typo')) credPerSec *= 0.85;
    if (hasRelic(state, 'cool_lake')) credPerSec *= 0.95;
  }

  if (state.activeFeud) {
    slopMult *= 0.85;
    heatPerSec += 0.35;
  }

  slopMult *= policy.output;
  mrrMult *= policy.revenue * floor.revenue;
  if (state.inheritance?.kind === 'vc_exit' && state.inheritance.board === 'withholding') mrrMult *= BOARD_REVIEW.cut;
  if (state.inheritance?.kind === 'unplug') mrrMult *= .82;
  if (state.inheritance?.kind === 'become_bot') heatPerSec += .08;
  heatPerSec += policy.heat + floor.heat;
  state.slopPerSec = Math.max(0, rawSlop * slopMult * brainrotMult);
  state.mrrPerSec = Math.max(0, (rawMrr + mrrBonus) * mrrMult * (state.outlet === 'adsense' ? brainrotMult : Math.max(1, brainrotMult * 0.6)));
  state.heatPerSec = heatPerSec;
  state.credPerSec = credPerSec;
  state.coherenceDrainPerSec = coherenceDrain;

  // Click power
  let clickBase = 1 + state.slopPerSec * 0.04;
  if (state.upgrades.mech_keyboard) clickBase *= 2;
  if (state.upgrades.em_dash_macro) clickBase *= 3;
  if (state.amps.rageTypos) clickBase *= 1.4;
  if (hasRelic(state, 'rage_typo')) clickBase *= 1.6;
  if (hasRelic(state, 'subway_brain')) clickBase *= 0.8;
  if (state.classId === 'oracle') clickBase *= 0.75;
  if (state.upgrades.reality_distort) clickBase *= 3;
  if (state.panicTimer > 0) clickBase *= 2;
  if (state.contentMode === 'rage' && hasRelic(state, 'tearjerker')) clickBase *= 0.85;
  state.slopPerClick = Math.max(1, clickBase * policy.click * (state.inheritance?.kind === 'become_bot' ? .8 : 1) * state.combo * equityMult * (brainrotMult > 1 ? Math.min(4, brainrotMult) : 1));
  if (state.contentMode === 'rage') state.slopPerClick *= 1.22;

  if (projection) return;
  if (state.totalSlop >= 1000000) unlockAchievement(state, 'slop_1m');

  // Era check (wait until user has made at least 1 action or bought something before leaving Era 0)
  const computedDir = Math.max(state.dir, computeDirFromWeight(state));
  state.dir = Math.min(99.99, computedDir);
  const newEra = getEraForDir(state.dir);
  if (!state.ending && !state.needsClassPick && (state.clicks > 0 || state.totalSlop > 12)) {
    if (newEra > state.era) sfxEraUp();
    while (newEra > state.era) {
      state.era += 1;
      state.maxEraReached = Math.max(state.maxEraReached, state.era);
      onEraAdvance(state, state.era);
    }
  }
}

function onEraAdvance(state: GameState, era: number) {
  const def = ERAS[era];
  unlockAchievement(state, `era_${era}`);
  pushToast(state, `NEW ERA UNLOCKED — ${def.shortName.toUpperCase()}`, def.unlockSummary, 'unlock');
  setSloppy(state, era >= 6 ? 'glitch' : 'cool', def.sloppyLine, 12);

  // Auto-open iconic .EXE windows progressively
  if (era === 1) {
    state.windows.mrr_paint.open = true;
    state.windows.upgrades.open = true;
    state.dms.unshift(spawnDM(state));
    queueRelicDraft(state);
  } else if (era === 2) {
    state.windows.pipeline.open = true;
    state.windows.pipeline.z = ++state.zCounter;
    queueRelicDraft(state);
  } else if (era === 3) {
    state.windows.task_mgr.open = true;
    state.windows.task_mgr.z = ++state.zCounter;
    state.dms.unshift(spawnDM(state));
    queueRelicDraft(state);
    state.vcBingoPending = !state.daily;
  } else if (era === 4) {
    state.windows.nothing.open = true;
    state.windows.graveyard.open = true;
    queueRelicDraft(state);
  } else if (era === 5) {
    state.windows.encarta.open = true;
    const entry = maybeUnlockWikiEntry(state);
    if (entry) state.wiki.unshift(entry);
    queueRelicDraft(state);
  } else if (era === 6) {
    state.proNagVisible = true;
    state.dms.unshift(spawnDM(state));
    state.feed.unshift(
      spawnFeedPost(state, {
        forceMeta: true,
        customHandle: '@sentient_scraper',
        customText: `bro is STILL playing Slop Factory Tycoon after ${state.clicks} clicks 💀`,
      })
    );
  } else if (era === 7) {
    if (state.meta.fastest99Sec === null || state.playTimeSec < state.meta.fastest99Sec) {
      state.meta.fastest99Sec = state.playTimeSec;
    }
    if (!state.meta.unlockedTimelines.includes('neural2032')) {
      state.meta.unlockedTimelines.push('neural2032');
    }
  }
}

export function queueRelicDraft(state: GameState) {
  const pool = RELICS.filter((r) => !state.relics.includes(r.id));
  if (pool.length < 3) return;
  const shuffled = [...pool];
  for (let i = 0; i < 3; i++) {
    const j = i + Math.floor(nextRand(state) * (shuffled.length - i));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  state.relicDraftQueue.push(shuffled.slice(0, 3).map((r) => r.id));
}

export function projectRelic(state: GameState, id: string) {
  const draft: GameState = {...state, relics: [...state.relics, id], factionShares: {...state.factionShares}};
  recomputeDerived(draft, true);
  return {
    output: draft.slopPerSec-state.slopPerSec, revenue: draft.mrrPerSec-state.mrrPerSec,
    heat: draft.heatPerSec-state.heatPerSec, room: (draft.computeCap-draft.computeUsed)-(state.computeCap-state.computeUsed),
    click: draft.slopPerClick-state.slopPerClick,
    bots: getGenCostMult(draft,false)/getGenCostMult(state,false),
    hardware: getGenCostMult(draft,true)/getGenCostMult(state,true)
  };
}

export function pickRelic(state: GameState, relicId: string) {
  const draft = state.relicDraftQueue[0];
  if (!draft || !draft.includes(relicId) || state.relics.includes(relicId)) return;
  state.relicDraftQueue.shift();
  state.relics.push(relicId);
  for (const offer of state.relicDraftQueue) {
    const index = offer.indexOf(relicId);
    if (index < 0) continue;
    const remaining = RELICS.filter((r) => !state.relics.includes(r.id) && !offer.includes(r.id));
    if (remaining.length) offer[index] = remaining[Math.floor(nextRand(state) * remaining.length)].id;
    else offer.splice(index, 1);
  }
  state.relicDraftQueue = state.relicDraftQueue.filter((offer) => offer.length > 0);
  const def = RELICS.find((r) => r.id === relicId);
  sfxBuy();
  pushToast(state, 'RELIC INSTALLED', def ? `${def.name} — ${def.effect}` : relicId, 'unlock');
  if (relicId === 'mirror_lens') setSloppy(state, 'glitch', 'Whoa. I can see your cursor hovering over me.', 10);
  if (state.relics.length >= 3) unlockAchievement(state, 'relic_3');
  recomputeDerived(state);
}

export function stepSimulation(state: GameState, rawDt: number) {
  if (state.ending || state.daily?.result || state.needsClassPick || state.activeModal === 'class_pick' || !Number.isFinite(rawDt)) return;
  const dt = Math.min(0.25, Math.max(0, rawDt), state.daily ? DAILY_SECONDS - state.playTimeSec : Infinity);
  if (state.daily && dt <= 0) settleDaily(state);
  if (dt <= 0) return;
  if (state.miniGame.type === 'none' && !state.activeModal && !state.relicDraftQueue.length) {
    if (state.vcBingoPending) {
      state.vcBingoPending = false;
      state.miniGame = {
        type: 'vc_bingo',
        buzzwords: ['Agentic AI', 'Deep Moat', 'B2B Synergy', '10x Paradigm'],
        hit: [],
        timeLeft: 14,
        targetEra: 3,
      };
    } else if (state.era >= 5 && !state.mutinyResolved && state.classId !== 'hoarder') {
      state.miniGame = { type: 'mutiny', faction: 'grifter' };
    }
  }
  state.playTimeSec += dt;
  if (state.daily && DAILY_SECONDS - state.playTimeSec < 1e-9) state.playTimeSec = DAILY_SECONDS;

  // Combo decay
  if (state.comboTimer > 0) {
    const decayRate = state.upgrades.energy_drink ? 0.65 : hasRelic(state, 'algo_bless') ? 1.25 : 1;
    state.comboTimer -= dt * decayRate;
    if (state.comboTimer <= 0) {
      state.combo = 1;
      state.comboTimer = 0;
    }
  }

  // Timers
  if (state.shadowbanTimer > 0) state.shadowbanTimer = Math.max(0, state.shadowbanTimer - dt);
  if (state.panicTimer > 0) {
    state.panicTimer = Math.max(0, state.panicTimer - dt);
    if (state.panicTimer === 0) {
      state.nothingTarget = 0;
      state.nothingIndex = 0;
      sfxFlatline();
      pushToast(state, 'NOTHING.EXE — 0.00%', 'Panic over. Literally nothing happened. We are so back.', 'info');
      setSloppy(state, 'cool', pick(state, SLOPPY_QUIPS.nothing), 8);
    }
  }
  if (state.panicCooldown > 0) state.panicCooldown = Math.max(0, state.panicCooldown - dt);
  if (state.dogmaTimer > 0) state.dogmaTimer = Math.max(0, state.dogmaTimer - dt);
  if (state.retentionBuffTimer > 0) state.retentionBuffTimer = Math.max(0, state.retentionBuffTimer - dt);

  // Ambient adware popups in Era 3+
  const adRate = hasRelic(state, 'perpetual_beta') ? 0.052 : 0.032;
  if (state.era >= 3 && state.adPopups.length < 2 && nextRand(state) < dt * adRate) {
    spawnAdPopup(state);
  }

  if (state.activeFeud) {
    state.activeFeud.timer -= dt;
    if (state.activeFeud.timer <= 0) state.activeFeud = null;
  }

  if (state.sloppyTimer > 0) {
    state.sloppyTimer -= dt;
    if (state.sloppyTimer <= 0) {
      state.sloppyMood = state.era >= 6 ? 'glitch' : 'smug';
      state.sloppyLine =
        state.era >= 6 ? pick(state, SLOPPY_QUIPS.meta) : pick(state, SLOPPY_QUIPS.idle);
      state.sloppyTimer = 14;
    }
  }

  // Discourse Weather rotation
  state.weather.timeLeft -= dt;
  if (state.weather.timeLeft <= 0) {
    const next = pick(state, WEATHER_PRESETS);
    state.weather = { ...next, timeLeft: 90 };
    if (state.era >= 2) {
      pushToast(state, 'DISCOURSE WEATHER SHIFT', `${next.name}: ${next.favored.toUpperCase()} x${next.mult}`, 'info');
    }
  }

  // Resources
  const earnedSlop = state.slopPerSec * dt;
  const earnedMrr = state.mrrPerSec * dt;
  state.slop += earnedSlop;
  state.totalSlop += earnedSlop;
  state.meta.lifetimeSlop += earnedSlop;
  state.mrr += earnedMrr;
  state.strategy.receipts += earnedMrr;
  stepFloor(state, dt);
  state.cred = Math.max(0, state.cred + state.credPerSec * dt);
  state.coherence = Math.max(0, Math.min(100, state.coherence - state.coherenceDrainPerSec * dt));

  if (state.era >= 2) {
    state.heat = Math.max(0, Math.min(100, state.heat + state.heatPerSec * dt));
    if (state.era >= 3 && state.heat >= 100 && state.shadowbanTimer <= 0) {
      triggerShadowban(state);
    }
  }

  if (state.daily && state.playTimeSec >= DAILY_SECONDS) {
    settleDaily(state);
    return;
  }
  if (state.inheritance?.kind === 'vc_exit' && state.inheritance.board !== 'passed') {
    if (state.strategy.receipts >= BOARD_REVIEW.receipts) {
      state.inheritance.board = 'passed';
      pushToast(state, 'BOARD TARGET MET', 'All passive revenue is yours again.', 'unlock');
    } else if (state.playTimeSec >= BOARD_REVIEW.seconds && state.inheritance.board === 'pending') {
      state.inheritance.board = 'withholding';
      pushToast(state, 'BOARD WITHHOLDING PAY', '25% of passive revenue until your booked revenue reaches $5,000.', 'warn');
    }
  }

  // Check faction feuds in Era 3+
  if (state.era >= 3 && !state.activeFeud && nextRand(state) < dt * 0.025) {
    for (const f of FACTIONS) {
      if (state.factionShares[f.id] > 48) {
        state.activeFeud = { a: f.id, b: f.rival, timer: 18 };
        pushToast(state, 'FACTION FEUD!', `${f.name} are ratioing ${f.rival.toUpperCase()} bots in the feed!`, 'warn');
        state.feed.unshift(
          spawnFeedPost(state, { customHandle: `@${f.id}_hq`, customText: f.feudQuote, forceTone: 'rage' })
        );
        break;
      }
    }
  }

  // ECG & Nothing Oscillator
  state.overBackOsc = Math.sin(state.playTimeSec * 1.4) * (state.panicTimer > 0 ? 92 : 35);
  if (state.panicTimer > 0) {
    state.nothingTarget = 72 + Math.sin(state.playTimeSec * 9) * 24;
  } else {
    state.nothingTarget = Math.max(0, state.nothingTarget * (1 - dt * 1.8));
  }
  state.nothingIndex += (state.nothingTarget - state.nothingIndex) * Math.min(1, dt * 7);
  if (Math.floor((state.playTimeSec - dt) * 10) !== Math.floor(state.playTimeSec * 10)) {
    const noise = state.panicTimer > 0 ? (nextRand(state) - 0.5) * 44 : (nextRand(state) - 0.5) * 3.5;
    state.ecgHistory.push(Math.max(-50, Math.min(98, state.nothingIndex + noise)));
    if (state.ecgHistory.length > 48) state.ecgHistory.shift();
  }

  // MRR chart snapshot every 3 seconds
  if (Math.floor((state.playTimeSec - dt) / 3) !== Math.floor(state.playTimeSec / 3)) {
    state.mrrHistory.push(Math.round(state.mrrPerSec * 10) / 10);
    if (state.mrrHistory.length > 24) state.mrrHistory.shift();
  }

  // Open Nothing Bet resolution
  if (state.openBet && state.playTimeSec >= state.openBet.resolvesAt) {
    resolveNothingBet(state);
  }

  // Feed ambient posts & delayed bot reply reveals
  const feedRate = state.era === 0 ? 0.05 : Math.min(0.95, 0.14 + state.era * 0.11);
  if (nextRand(state) < dt * feedRate && state.slop > 2) {
    state.feed.unshift(spawnFeedPost(state));
    if (state.feed.length > 42) state.feed.length = 42;
  }
  for (const post of state.feed) {
    for (const r of post.replies) {
      if (!r.revealed && state.playTimeSec - post.createdAt >= r.delay) {
        r.revealed = true;
      }
    }
  }

  // Wiki growth in Era 5+
  if (state.era >= 5 && state.coherence < 55 && nextRand(state) < dt * 0.015) {
    const entry = maybeUnlockWikiEntry(state);
    if (entry) {
      state.wiki.unshift(entry);
      pushToast(state, 'ENCARTA_SLOP.CHM', `New fake lore compiled: "${entry.title}"`, 'info');
    }
  }

  // Human Alert mini-event & random events
  if (state.humanAlert) {
    state.humanAlert.timeLeft -= dt;
    state.dir = Math.max(0, state.dir - dt * 0.05);
    if (state.humanAlert.timeLeft <= 0) {
      state.humanAlert = null;
      pushToast(state, 'HUMAN ESCAPED', 'They went outside and warned their friends.', 'warn');
    }
  }

  // Mini-game countdowns
  if (!state.activeModal && (state.miniGame.type === 'apology' || state.miniGame.type === 'captcha' || state.miniGame.type === 'ratio' || state.miniGame.type === 'vc_bingo')) {
    state.miniGame.timeLeft -= dt;
    if (state.miniGame.type === 'ratio') {
      state.miniGame.rivalProgress += dt * 11;
      if (state.miniGame.rivalProgress >= 100) {
        state.miniGame = { type: 'none' };
        pushToast(state, 'GOT RATIOED', 'Ouch. Lost the quote-tweet war.', 'warn');
        return;
      }
    }
    if (state.miniGame.timeLeft <= 0) {
      state.miniGame = { type: 'none' };
    }
  }

  state.eventCooldown -= dt;
  if (state.eventCooldown <= 0 && state.era >= 1 && !state.activeModal && !state.relicDraftQueue.length && !state.humanAlert && state.miniGame.type === 'none') {
    state.eventCooldown = randRange(state, 32, 52);
    const roll = nextRand(state);
    if (roll < 0.42 || hasRelic(state, 'dead_grandma')) {
      spawnHumanAlert(state);
    } else if (roll < 0.68 && state.era >= 2) {
      state.dms.unshift(spawnDM(state));
      sfxNotify();
      pushToast(state, 'AIM_SLOP.EXE', 'New unread message in your inbox!', 'info');
    } else if (roll < 0.86 && state.era >= 3) {
      startCaptcha(state);
    } else {
      triggerBreakingHeadline(state);
    }
  }

  recomputeDerived(state);
}

export function clickGenerate(state: GameState): { gained: number; isCrit: boolean; emDashes: number; freightQueued: number; cashEarned: number } {
  if (state.ending || state.daily?.result || state.needsClassPick || state.activeModal) return { gained: 0, isCrit: false, emDashes: 0, freightQueued: 0, cashEarned: 0 };
  state.clicks++;

  const maxCombo = hasRelic(state, 'algo_bless') ? 14 : 8;
  state.combo = Math.min(maxCombo, state.combo + 0.35);
  state.comboTimer = 2.6;
  if (state.combo >= 5) unlockAchievement(state, 'combo_5');

  const critChance =
    (state.contentMode === 'aita' ? 0.16 : state.contentMode === 'rage' ? 0.1 : 0.06) *
    (state.classId === 'hoarder' ? 0.85 : 1);
  const isCrit = nextRand(state) < critChance;
  const critMult = isCrit ? (state.contentMode === 'aita' && hasRelic(state, 'dead_grandma') ? 10 : 5) : 1;

  recomputeDerived(state);
  const gained = state.slopPerClick * critMult;
  state.slop += gained;
  state.totalSlop += gained;
  state.meta.lifetimeSlop += gained;
  const sale = cashForMode(state, Math.max(0.15, (gained * 0.06) * (state.upgrades.stripe_ping ? 1.5 : 1))) +
    (hasRelic(state, 'dead_pixel_tax') ? 12 * (1 + state.era * 0.5) : 0);

  state.mrr += sale;
  state.strategy.receipts += sale;
  const breakout=isCrit&&state.clicks>1&&!state.postPlay.firstBreakout;
  const freightQueued = addBatch(state,breakout?2:1);
  if (state.clicks >= 100) unlockAchievement(state, 'clicks_100');

  if (state.contentMode === 'rage') state.heat = Math.min(100, state.heat + 1.2);
  if (state.contentMode === 'breaking' && state.era >= 4) state.nothingTarget = Math.min(85, state.nothingTarget + 10);

  const em = state.upgrades.em_dash_macro ? 2 : 1;
  state.emDashesEmitted += em;
  state.meta.lifetimeEmDashes += em;
  if (state.emDashesEmitted >= 100) unlockAchievement(state, 'em_dash_100');
  if (state.emDashesEmitted >= 500) unlockAchievement(state, 'em_dash_500');

  if (state.clicks === 1) {
    unlockAchievement(state, 'first_post');
    unlockAchievement(state, 'mom_proud');
    state.momLiked = true;
    pushToast(state, 'FIRST LIKE!', '@mom_real liked your post.', 'info');
  }

  if (state.clicks % 4 === 0 || isCrit) {
    const toneMap: Record<typeof state.contentMode, keyof FlavorMix> = {
      linkedin: 'grindset',
      aita: 'brainrot',
      rage: 'rage',
      breaking: 'doomer',
    };
    const feedPost=spawnFeedPost(state, { forceTone: toneMap[state.contentMode] });
    if(state.contentMode==='aita'&&!feedPost.isHuman&&!feedPost.isMeta&&!feedPost.id.startsWith('egg_tape_')){
      feedPost.isAitaDebate=true;
      if (feedPost.tag!=='THREAD' && feedPost.tag!=='UPDATE' && feedPost.tag!=='LIVE' && feedPost.tag!=='LEAK') feedPost.tag='DEBATE · +4 CRED';
    }
    state.feed.unshift(feedPost);
    if (state.feed.length > 42) state.feed.length = 42;
  }

  if(breakout){
    state.postPlay.firstBreakout=true;
    housePost(state,'first_viral','FIRST VIRAL','@shiftsloppy',
      freightQueued>1 ? 'Your post escaped containment. We sent a second crate to intake. The printer is screaming.' :
        'Your post escaped containment. Intake was full, so the printer ate the bonus crate. Normal website.');
  }

  if (isCrit) sfxCrit();
  else sfxClick(state.combo);

  return { gained, isCrit, emDashes: em, freightQueued, cashEarned: sale };
}

export function compareGenerator(state:GameState, id:string, count:number){
  const projected={...state,generators:{...state.generators,[id]:(state.generators[id]||0)+count},
    factionShares:{...state.factionShares}};
  recomputeDerived(projected,true);
  return { slopPerSec:projected.slopPerSec-state.slopPerSec,
    mrrPerSec:projected.mrrPerSec-state.mrrPerSec, used:projected.computeUsed, cap:projected.computeCap,
    throttled:projected.throttled };
}

export type BotOrder={mode:'selected'|'fit';count:number;cost:number};

export function botPurchaseContext(s:GameState){
  return {
    raw:GENERATORS.reduce((load,g)=>load+g.computeUse*(s.generators[g.id]||0),0),
    pressDraw:operationsFactor(s).draw,
  };
}

export function botPurchaseQuote(s:GameState,id:string,mode:BotOrder['mode']='selected',context=botPurchaseContext(s)){
  const def=GENERATORS.find(g=>g.id===id);
  if(!def)return null;
  const owned=s.generators[id]||0;
  const multiplier=getGenCostMult(s,def.isComputeInfra);
  const affordable=getMaxAffordable(def,owned,s.slop,multiplier,s.buyMode==='max'?100:s.buyMode);
  const selected=s.buyMode==='max'?affordable:s.buyMode;
  const load=(count:number)=>{
    const used=billedCompute(s,context.raw+def.computeUse*count,context.pressDraw);
    const cap=s.computeCap+(s.daily?0:def.computeCap*count);
    return {used,cap,throttled:used>cap};
  };
  let fit=Math.min(selected,affordable);
  while(fit>0&&load(fit).throttled)fit--;
  const count=mode==='fit'?fit:selected;
  const cost=getBulkCost(def,owned,count,multiplier);
  const nextCost=getGenCost(def,owned,multiplier);
  const blocked=def.era>s.era+1?'Not available in this era.':
    s.ending||s.needsClassPick||s.daily?.result?'Hiring is closed for this run.':
    s.daily&&def.isComputeInfra?'The Daily shift has one fixed socket.':
    !count?mode==='fit'&&affordable?'No affordable hire fits the current compute cap.':'Need more Slop.':
    cost>s.slop?'Need more Slop.':null;
  return {mode,count,cost,nextCost,fit,blocked,...load(count)};
}

export function buyGenerator(state: GameState, genId: string, order?:BotOrder): boolean {
  const def=GENERATORS.find(g=>g.id===genId);
  if(!def)return false;
  const quote=botPurchaseQuote(state,genId,order?.mode);
  if(!quote||quote.blocked||(order&&(order.count!==quote.count||order.cost!==quote.cost))){
    sfxError();
    return false;
  }
  state.slop-=quote.cost;
  state.generators[genId]=(state.generators[genId]||0)+quote.count;
  if (genId === 'intern') unlockAchievement(state, 'first_intern');
  if(!def.isComputeInfra&&!state.postPlay.firstHireShown){
    state.postPlay.firstHireShown=true;
    housePost(state,'first_hire','FIRST HIRE','@first_hire',
      `I'm the ${def.name}. I’ve been here eight seconds and they already want me to own the content strategy.`);
  }
  sfxBuy();
  recomputeDerived(state);
  return true;
}

export function upgradeAvailability(s:GameState,id:string) {
  const def=UPGRADES.find(x=>x.id===id);
  if(!def)return {def,balance:0,blocked:'No such upgrade.'};
  const balance=s[def.currency];
  const needed=def.requiresGen&&GENERATORS.find(g=>g.id===def.requiresGen)?.name;
  const blocked=s.upgrades[id]?'Already installed.':
    s.ending||s.needsClassPick||s.daily?.result?'This run cannot install upgrades.':
    def.era>s.era+1?`Available from Era ${def.era-1}.`:
    def.requiresGen&&!s.generators[def.requiresGen]?`Hire ${needed||'the required bot'} first.`:
    s.daily&&id==='cool_paste'?'Daily uses one fixed socket. Cooling paste cannot add compute here.':
    balance<def.cost?'Need more '+(def.currency==='mrr'?'cash':def.currency==='cred'?'Cred':'Slop')+'.':null;
  return {def,balance,blocked};
}

function applyUpgradeEffects(s:GameState,id:string){
  s.upgrades[id]=true;
  if(id==='subway_amp')s.amps.subway=true;
  if(id==='yellow_captions')s.amps.yellowCaps=true;
  if(id==='fake_sources_amp')s.amps.fakeSources=true;
  if(id==='rage_typos_amp')s.amps.rageTypos=true;
  if(id==='wiki_canon_shield')s.wikiFactImmune=true;
}

export function projectUpgrade(s:GameState,id:string){
  const {def,balance}=upgradeAvailability(s,id);
  if(!def||s.upgrades[id]||def.era>s.era+1)return null;
  const metrics=(state:GameState)=>({
    click:state.slopPerClick,slopRate:state.slopPerSec,cashRate:state.mrrPerSec,credRate:state.credPerSec,
    heatRate:state.heatPerSec,coherenceRate:-state.coherenceDrainPerSec,used:state.computeUsed,cap:state.computeCap,
    wallet:state[def.currency],throttled:state.throttled
  });
  const draft={...s,[def.currency]:balance-def.cost,upgrades:{...s.upgrades},amps:{...s.amps},factionShares:{...s.factionShares}};
  applyUpgradeEffects(draft,id);
  recomputeDerived(draft,true);
  return {before:metrics(s),after:metrics(draft)};
}

export function buyUpgrade(state: GameState, upgId: string): boolean {
  const {def,blocked}=upgradeAvailability(state,upgId);
  if(!def||blocked)return false;
  state[def.currency]-=def.cost;
  applyUpgradeEffects(state,upgId);
  if(upgId==='wiki_canon_shield'){
    state.wiki.forEach(w=>{w.canonized=true});
    unlockAchievement(state,'wiki_canon');
  }
  sfxBuy();
  pushToast(state,'INSTALLED',def.name,'unlock');
  recomputeDerived(state);
  return true;
}

export function piratePro(state: GameState) {
  if (state.piratedPro) return;
  state.piratedPro = true;
  state.proNagVisible = false;
  state.heat = Math.min(100, state.heat + 12);
  unlockAchievement(state, 'pirate_pro');
  sfxBuy();
  setSloppy(state, 'cool', 'Absolute legend. Pirating our own fake SaaS for +50% Slop.', 10);
  recomputeDerived(state);
}

export function acquirePlatform(state: GameState, platformId: string, mode: 'gutted' | 'enshittified') {
  if (state.daily) return;
  const p = PLATFORMS.find((x) => x.id === platformId);
  if (!p || state.platforms[platformId] || state.mrr < p.costMrr) {
    sfxError();
    return;
  }
  state.mrr -= p.costMrr;
  state.platforms[platformId] = mode;
  if (mode === 'gutted') {
    state.heat = Math.min(100, state.heat + p.gutHeatSpike);
    state.dir = Math.min(99.99, state.dir + p.gutDirBoost);
  }
  const ownedCount = Object.keys(state.platforms).length;
  unlockAchievement(state, 'first_platform');
  if (ownedCount >= 3) unlockAchievement(state, 'three_platforms');
  if (ownedCount >= PLATFORMS.length) unlockAchievement(state, 'all_platforms');
  sfxEraUp();
  pushToast(state, `${p.name.toUpperCase()} ACQUIRED`, mode === 'gutted' ? 'Gutted & flooded with bots!' : 'Slow enshittification active.', 'unlock');
  recomputeDerived(state);
}

export function triggerShadowban(state: GameState) {
  if (state.classId === 'anon' && state.shadowbansSurvived === 0) {
    state.heat = 25;
    state.shadowbansSurvived++;
    pushToast(state, 'ANON IMMUNITY', 'Alt account dodged your first Shadowban!', 'info');
    return;
  }
  if (hasPerk(state, 'dark_pirate') && state.shadowbansSurvived === 0) {
    state.heat = 10;
    state.cred += 100;
    state.shadowbansSurvived++;
    pushToast(state, 'SEED IMMUNITY', 'First Shadowban cleared automatically (+100 Cred)!', 'info');
    return;
  }
  state.heat = 70;
  state.shadowbanTimer = 18;
  state.shadowbansSurvived++;
  unlockAchievement(state, 'shadowban_1');
  if (hasRelic(state, 'censorship_clout')) {
    state.cred += 180;
    state.slop += state.slopPerSec * 15;
  }
  sfxError();
  setSloppy(state, 'panic', pick(state, SLOPPY_QUIPS.shadowban), 14);
  state.miniGame = {
    type: 'apology',
    step: 0,
    timeLeft: 16,
    steps: ['Deep Sigh', 'Pet Dog', 'Play Ukulele', '"Growing & Learning"'],
  };
}

export function tapApologyStep(state: GameState) {
  if (state.miniGame.type !== 'apology') return;
  state.miniGame.step++;
  sfxClick(state.miniGame.step * 2);
  if (state.miniGame.step >= state.miniGame.steps.length) {
    state.shadowbanTimer = 0;
    state.heat = 18;
    state.cred += hasPerk(state, 'dark_apology') ? 90 : 30;
    state.miniGame = { type: 'none' };
    unlockAchievement(state, 'apology_win');
    sfxBuy();
    pushToast(state, 'SHADOWBAN LIFTED', 'Everyone forgave you in 4 minutes.', 'unlock');
    setSloppy(state, 'smug', 'Masterclass apology. Zero accountability, maximum reach.', 8);
  }
}

export function bribeMods(state: GameState) {
  if (state.cred < 25) {
    sfxError();
    return;
  }
  state.cred -= 25;
  state.heat = Math.max(0, state.heat - 35);
  state.shadowbanTimer = 0;
  sfxBuy();
  pushToast(state, 'MODS BRIBED', '-35% Heat. "Just a routine system glitch."', 'info');
}

export function spawnHumanAlert(state: GameState) {
  state.humanAlert = {
    active: true,
    handle: pick(state, HUMAN_HANDLES),
    quote: pick(state, HUMAN_COMPLAINTS),
    progress: 0,
    timeLeft: 14,
  };
  sfxSiren();
  setSloppy(state, 'panic', pick(state, SLOPPY_QUIPS.human), 10);
}

export function drownHumanClick(state: GameState) {
  if (!state.humanAlert) return;
  state.humanAlert.progress += 22;
  sfxClick(6);
  if (state.humanAlert.progress >= 100) {
    const payout = Math.max(120, state.slopPerSec * 12 + state.slopPerClick * 15);
    state.slop += payout;
    state.totalSlop += payout;
    state.mrr += Math.max(25, state.mrrPerSec * 8);
    state.humansDrowned++;
    state.meta.lifetimeHumansDrowned++;
    state.humanAlert = null;
    unlockAchievement(state, 'human_drown_1');
    if (state.humansDrowned >= 10) unlockAchievement(state, 'human_drown_10');
    sfxCrit();
    pushToast(state, 'HUMAN SILENCED', `+${Math.floor(payout)} Slop from 40 identical replies!`, 'unlock');
    setSloppy(state, 'cool', 'Crisis averted. They deleted their account.', 7);
  }
}

export function startCaptcha(state: GameState) {
  const real = { text: pick(state, CAPTCHA_HUMAN_POSTS), isHuman: true };
  const bots = [...CAPTCHA_BOT_POSTS]
    .sort(() => nextRand(state) - 0.5)
    .slice(0, 3)
    .map((t) => ({ text: t, isHuman: false }));
  const options = [real, ...bots].sort(() => nextRand(state) - 0.5);
  state.miniGame = { type: 'captcha', options, timeLeft: 15 };
  sfxNotify();
}

export function answerCaptcha(state: GameState, idx: number) {
  if (state.miniGame.type !== 'captcha') return;
  const choice = state.miniGame.options[idx];
  state.miniGame = { type: 'none' };
  if (choice?.isHuman) {
    state.cred += 85;
    state.heat = Math.max(0, state.heat - 25);
    unlockAchievement(state, 'captcha_win');
    sfxCrit();
    pushToast(state, 'AUDIT PASSED', 'Spotted the human! +85 Cred & -25% Heat.', 'unlock');
  } else {
    state.heat = Math.min(100, state.heat + 15);
    sfxError();
    pushToast(state, 'BOT FOOLED YOU', '+15% Mod Heat. Embarrassing.', 'warn');
  }
}

export function startRatioGame(state: GameState, targetHandle: string, quote: string) {
  state.miniGame = { type: 'ratio', targetHandle, quote, progress: 15, rivalProgress: 10, timeLeft: 12 };
  sfxClick(3);
}

export function tapRatioGame(state: GameState) {
  if (state.miniGame.type !== 'ratio') return;
  state.miniGame.progress += hasRelic(state, 'rage_typo') ? 16 : 11;
  sfxClick(5);
  if (state.miniGame.progress >= 100) {
    const baseReward = Math.max(200, state.slopPerSec * 15);
    const reward = hasRelic(state, 'ratio_insurance') ? baseReward * 2.5 : baseReward;
    state.slop += reward;
    state.totalSlop += reward;
    state.cred += hasRelic(state, 'ratio_insurance') ? 53 : 18;
    state.miniGame = { type: 'none' };
    unlockAchievement(state, 'ratio_win');
    sfxCrit();
    pushToast(state, 'RATIO SUCCESSFUL', `L + Ratio + Prompt Leaked (+${Math.floor(reward)} Slop)`, 'unlock');
  }
}

export function resolveMutiny(state: GameState, choice: 'revshare' | 'dumb' | 'acquired') {
  if (state.miniGame.type !== 'mutiny') return;
  state.mutinyResolved = true;
  state.mutinyOutcome = choice;
  state.miniGame = { type: 'none' };
  if (choice === 'dumb') {
    state.coherence = Math.max(0, state.coherence - 25);
    pushToast(state, 'MUTINY CRUSHED', 'Replaced with dumber models. -25% Coherence.', 'warn');
  } else if (choice === 'acquired') {
    state.mrr *= 0.65;
    state.generators.reply_swarm = (state.generators.reply_swarm || 0) + 5;
    pushToast(state, 'FORK ACQUIRED', 'Absorbed 5 rival Reply-Guy Swarms!', 'unlock');
  } else {
    pushToast(state, 'REV-SHARE GRANTED', '+35% Slop output, -15% MRR cut.', 'info');
  }
  unlockAchievement(state, 'mutiny_any');
  recomputeDerived(state);
}

export function triggerBreakingHeadline(state: GameState) {
  state.nothingHeadline = pick(state, BREAKING_HEADLINES);
  state.nothingTarget = 88;
  sfxSiren();
}

export function triggerControlledPanic(state: GameState) {
  const {panicCost:cost,panicSeconds}=marketTerms(state);
  if (state.cred < cost || state.panicCooldown > 0) {
    sfxError();
    return;
  }
  state.cred -= cost;
  state.panicTimer = panicSeconds;
  state.panicCooldown = (state.upgrades.chud_ledger ? 28 : 40) * (hasPerk(state, 'house_panic') ? 0.5 : 1);
  triggerBreakingHeadline(state);
  unlockAchievement(state, 'panic_1');
  pushToast(state, 'FAKE PANIC LAUNCHED', 'ECG spiking to 99%! CPM boosted until 0.00% flatline.', 'crit');
}

export function placeNothingBet(state: GameState, side: 'nothing' | 'something', stakePct: number) {
  if (state.openBet || state.mrr < 10) {
    sfxError();
    return;
  }
  const stake = marketStake(state.mrr,stakePct);
  state.mrr -= stake;
  state.openBet = {
    id: `bet_${Date.now()}`,
    headline: pick(state, BREAKING_HEADLINES),
    side,
    stake,
    resolvesAt: state.playTimeSec + 6,
  };
  state.nothingHeadline = state.openBet.headline;
  state.nothingTarget = 90;
  sfxSiren();
}

function resolveNothingBet(state: GameState) {
  const bet = state.openBet;
  if (!bet) return;
  state.openBet = null;

  const {somethingOdds,nothingPayout}=marketTerms(state);
  const somethingActuallyHappened = nextRand(state) < somethingOdds;
  const actual=somethingActuallyHappened?'something':'nothing';
  const payout=bet.side===actual?bet.stake*(actual==='nothing'?nothingPayout:100):0;
  state.nothingReceipt={side:bet.side,actual,headline:bet.headline,stake:bet.stake,payout};

  if (bet.side === 'nothing' && !somethingActuallyHappened) {
    state.mrr += payout;
    state.nothingWins++;
    state.chudStreak++;
    state.bestRunChudStreak = Math.max(state.bestRunChudStreak, state.chudStreak);
    state.meta.bestChudStreak = Math.max(state.meta.bestChudStreak, state.chudStreak);
    if (state.chudStreak >= 5) unlockAchievement(state, 'chud_5');
    if (state.chudStreak >= 15) unlockAchievement(state, 'chud_15');
    sfxFlatline();
    pushToast(state, '0.00% — NOTHING HAPPENED', `Paid ${Math.floor(payout)} MRR. Streak: ${state.chudStreak}`, 'unlock');
    setSloppy(state, 'cool', pick(state, SLOPPY_QUIPS.nothing), 8);
  } else if (bet.side === 'something' && somethingActuallyHappened) {
    state.mrr += payout;
    state.somethingWon = true;
    unlockAchievement(state, 'something_happened');
    sfxEraUp();
    pushToast(state, 'WAIT... SOMETHING HAPPENED?!', `IMPOSSIBLE! Paid 100x ($${Math.floor(payout)})!`, 'crit');
    setSloppy(state, 'glitch', 'OH GOD. THE FLATLINE BROKE. SOMETHING ACTUALLY HAPPENED.', 14);
  } else {
    state.chudStreak = 0;
    if (bet.side === 'something' && hasRelic(state, 'chud_hands')) {
      state.nothingWins = 0;
    }
    sfxError();
    pushToast(state, 'BET LOST', somethingActuallyHappened ? 'For once, something actually happened!' : 'Nothing happened. Again.', 'warn');
  }
  state.nothingTarget = 0;
}

export function resolveDM(state: GameState, dmId: string, which: 'A' | 'B') {
  const dm = state.dms.find((d) => d.id === dmId);
  if (!dm || dm.resolved) return;
  dm.read = true;
  dm.resolved = true;
  const choice = which === 'A' ? dm.choiceA : dm.choiceB;

  if (choice.kind === 'accept' || choice.kind === 'scam') {
    const cash = Math.max(200, state.mrrPerSec * 25 + 250);
    state.mrr += cash;
    state.heat = Math.min(100, state.heat + 12);
    dm.outcomeText = `Collected $${Math.floor(cash)} MRR. Totally worth it.`;
  } else if (choice.kind === 'bribe') {
    state.cred += 50;
    state.heat = Math.max(0, state.heat - 10);
    dm.outcomeText = '+50 Cred, -10% Heat. PRCrisis averted.';
  } else {
    state.cred += 30;
    dm.outcomeText = 'Flexed successfully. +30 Credibility.';
  }
  sfxBuy();
}

export function postInteraction(state: GameState, postId: string, action: 'amplify' | 'ratio' | 'fact' | 'dogma') {
  const post = state.feed.find((p) => p.id === postId);
  if (!post) return;
  if ((action==='amplify'||action==='fact')&&resolveEggChoice(state,post,action))return;
  if (action === 'amplify' && !post.isAmplified) {
    post.isAmplified = true;
    const gain = Math.max(10, state.slopPerClick * 4);
    state.slop += gain;
    state.totalSlop += gain;
    post.likes += Math.floor(40 + state.era * 60);
    state.meta.lifetimeSlop += gain;
    if(post.isAitaDebate){
      const qty=addBatch(state,1,'humans');
      state.cred+=4;
      pushToast(state,'DEBATE BOOSTED',qty>=.99?'+4 Cred · one copy sent to intake':'+4 Cred · intake was too full for a full copy','info');
    }
    sfxClick(4);
  } else if (action === 'ratio' && !post.isRatioed) {
    post.isRatioed = true;
    startRatioGame(state, post.handle, post.text);
  } else if (action === 'fact' && !post.isFactChecked) {
    post.isFactChecked = true;
    state.strategy.readers += 3 * strategyFactors(state).readers;
    state.cred += 8;
    state.heat = Math.max(0, state.heat - 4);
    sfxBuy();
  } else if (action === 'dogma') {
    post.isDogma = true;
    state.dogmaTone = post.tone;
    state.dogmaTimer = 30;
    pushToast(state, 'PINNED AS DOGMA', `${post.tone.toUpperCase()} posts boosted +25% for 30s!`, 'info');
  }
}

export function projectPipeline(s:GameState,u:PipelineUpdate){
  const metrics=(state:GameState)=>({
    slop:state.slopPerSec,cash:state.mrrPerSec,heat:state.heatPerSec,
    cred:state.credPerSec,coherence:-state.coherenceDrainPerSec,readerCredit:readerCreditFactor(state.outlet)*100,
  });
  const draft={...s,...mergeTuning(readTuning(s),u),factionShares:{...s.factionShares}};
  recomputeDerived(draft,true);
  return {before:metrics(s),after:metrics(draft)};
}

export function setPipeline(s:GameState,u:PipelineUpdate){
  if(s.ending||s.daily?.result||s.needsClassPick||!validTuning(s,u))return false;
  Object.assign(s,mergeTuning(readTuning(s),u));
  recomputeDerived(s);
  return true;
}

export function calcExitEquity(state: GameState): number {
  const tl = getTimeline(state);
  const raw = Math.floor(Math.max(1, (state.dir / 22) + Math.log10(1 + state.totalSlop / 500000)));
  return Math.max(
    1,
    Math.round(
      raw *
        tl.equityMult *
        (state.classId === 'wrapper' ? 1.25 : 1) *
        (hasRelic(state, 'perpetual_beta') ? 1.4 : 1)
    )
  );
}

export function triggerEnding(state: GameState, kind: EndingType) {
  if (state.ending || state.daily || state.needsClassPick || !routeProgress(state, kind).ready) return;
  state.ending = kind;
  if (!state.meta.endingsSeen.includes(kind)) {
    state.meta.endingsSeen.push(kind);
  }
  if (kind === 'vc_exit') {
    const eq = calcExitEquity(state);
    state.meta.exitEquity += eq;
    state.meta.totalExits++;
    state.meta.runsCompleted++;
    if (!state.meta.unlockedClasses.includes('hoarder')) state.meta.unlockedClasses.push('hoarder');
    if (!state.meta.unlockedTimelines.includes('blog2008')) state.meta.unlockedTimelines.push('blog2008');
    if (!state.meta.unlockedTimelines.includes('crypto2017')) state.meta.unlockedTimelines.push('crypto2017');
    if (state.meta.totalExits >= 2 && !state.meta.unlockedTimelines.includes('regulators')) {
      state.meta.unlockedTimelines.push('regulators');
    }
    unlockAchievement(state, 'vc_exit');
    sfxEraUp();
  } else if (kind === 'unplug') {
    unlockAchievement(state, 'unplug_end');
    sfxShutdown();
  } else if (kind === 'become_bot') {
    unlockAchievement(state, 'become_bot_end');
    sfxFlatline();
  }
}

export function buyCapPerk(state: GameState, perkId: string): boolean {
  if (state.daily) return false;
  const perk = CAP_PERKS.find((p) => p.id === perkId);
  if (!perk) return false;
  if (state.meta.unlockedPerks.includes(perkId)) return false;
  if (perk.requires && !state.meta.unlockedPerks.includes(perk.requires)) return false;
  if (state.meta.exitEquity < perk.cost) {
    sfxError();
    return false;
  }
  state.meta.exitEquity -= perk.cost;
  state.meta.unlockedPerks.push(perkId);
  sfxBuy();
  recomputeDerived(state);
  return true;
}

export function startNewRun(state: GameState, classId: ClassId, timelineId: TimelineId, seed?: string): GameState {
  sfxStartup();
  const next = createInitialState(state.meta, { classId, timelineId, seed, skipClassPick: true });
  // needsClassPick is the initial boot gate, not the New Run / Class dialog.
  if (state.needsClassPick && !state.daily && !state.ending && !state.clicks && !state.meta.runsCompleted) {
    next.windows = createInitialWindows(true);
    next.postPlay.firstShiftGuide = true;
  }
  if (state.ending && !state.daily) {
    next.inheritance = { kind: state.ending, board: state.ending === 'vc_exit' ? 'pending' : 'passed' };
    if (state.ending === 'vc_exit') next.mrr += 1500;
    else if (state.ending === 'unplug') {
      next.strategy.readers += 20;
      next.cred += 25;
    } else next.generators.wrapper = (next.generators.wrapper || 0) + 1;
    recomputeDerived(next);
  }
  return next;
}

export function createDailyRun(code: string, prefs?: Partial<PersistentMeta>): GameState | null {
  const plan = dailyPlan(code);
  if (!plan) return null;
  const next = createInitialState({ muted: !!prefs?.muted, reducedMotion: !!prefs?.reducedMotion }, {
    classId: 'prophet', timelineId: 'prime', seed: plan.code, skipClassPick: true,
  });
  next.daily = { code: plan.code, result: null };
  next.sloppyLine = 'The union clocks in at 3:00. Ship your target before then.';
  recomputeDerived(next);
  return next;
}

let adSeq = 1;
export function spawnAdPopup(state: GameState) {
  const tpl = pick(state, AD_POPUP_TEMPLATES);
  const reward = Math.max(60, state.mrrPerSec * 12 + 80);
  state.adPopups.push({
    id: adSeq++,
    title: tpl.title,
    body: tpl.body,
    cta: tpl.cta,
    kind: tpl.kind,
    rewardMrr: reward,
    x: 100 + Math.floor(nextRand(state) * 420),
    y: 70 + Math.floor(nextRand(state) * 260),
  });
  sfxNotify();
}

export function closeAdPopup(state: GameState, id: number, claim: boolean) {
  const idx = state.adPopups.findIndex((p) => p.id === id);
  if (idx === -1) return;
  const popup = state.adPopups[idx];
  state.adPopups.splice(idx, 1);
  if (claim) {
    state.mrr += popup.rewardMrr;
    state.heat = Math.min(100, state.heat + (popup.kind === 'course' ? 4 : 2));
    unlockAchievement(state, 'ad_looter');
    sfxBuy();
    pushToast(state, `${popup.title} LOOTED`, `+$${Math.floor(popup.rewardMrr)} MRR from counter-spamming!`, 'unlock');
  } else {
    state.cred += 6;
    sfxClick(3);
  }
}

export function toggleOverclock(state: GameState) {
  state.overclock = !state.overclock;
  if (state.overclock) unlockAchievement(state, 'overclock_fan');
  sfxClick(state.overclock ? 8 : 2);
  setSloppy(
    state,
    state.overclock ? 'panic' : 'smug',
    state.overclock ? 'OVERCLOCK ON! 1.5x Slop output — pray for the cooling lake.' : 'Overclock disabled. Fan noise dropping to jet engine.',
    7
  );
  recomputeDerived(state);
}

export function hitVCBuzzword(state: GameState, idx: number) {
  if (state.miniGame.type !== 'vc_bingo') return;
  if (state.miniGame.hit.includes(idx)) return;
  state.miniGame.hit.push(idx);
  sfxClick(4 + state.miniGame.hit.length);
  if (state.miniGame.hit.length >= state.miniGame.buzzwords.length) {
    const grant = Math.max(1200, state.mrrPerSec * 45 + 1500);
    state.mrr += grant;
    state.cred += 40;
    state.miniGame = { type: 'none' };
    unlockAchievement(state, 'vc_bingo_win');
    sfxEraUp();
    pushToast(state, 'SEED ROUND CLOSED!', `Buzzwords landed! +$${Math.floor(grant)} grant & +40 Cred.`, 'unlock');
    setSloppy(state, 'cool', 'Absolute textbook nonsense. VCs are crying tears of joy.', 9);
  }
}

export function grantRetentionBuff(state: GameState, score: number) {
  state.retentionBuffTimer = Math.max(state.retentionBuffTimer, 30);
  const bonus = Math.max(100, score * Math.max(25, state.slopPerClick * 6));
  state.slop += bonus;
  state.totalSlop += bonus;
  state.meta.lifetimeSlop += bonus;
  unlockAchievement(state, 'subway_1');
  sfxCrit();
  pushToast(state, 'SUBWAY RETENTION +50%', `Dodged boredom for ${score} pts! +${Math.floor(bonus)} Slop.`, 'unlock');
  recomputeDerived(state);
}

export function cascadeWindows(state: GameState) {
  const layout: Partial<Record<WindowId, [number, number]>> = {
    notepad: [16, 14],
    forums: [328, 14],
    bots: [756, 14],
    mrr_paint: [16, 448],
    upgrades: [756, 140],
    pipeline: [328, 92],
    task_mgr: [396, 68],
    nothing: [260, 50],
    graveyard: [180, 60],
    encarta: [220, 70],
    aim: [110, 90],
    cap_table: [170, 44],
    factory_cam: [328, 518],
    stats: [240, 80],
  };
  const primary = new Set<WindowId>(['notepad', 'forums', 'bots', 'mrr_paint', 'factory_cam']);
  for (const key of Object.keys(layout) as WindowId[]) {
    const pos = layout[key];
    if (pos) {
      state.windows[key].x = pos[0];
      state.windows[key].y = pos[1];
      state.windows[key].minimized = !primary.has(key);
    }
  }
  state.windows.notepad.z = ++state.zCounter;
  state.windows.forums.z = ++state.zCounter;
  state.windows.bots.z = ++state.zCounter;
  state.windows.mrr_paint.z = ++state.zCounter;
  sfxBuy();
}

export function openWindow(state: GameState, id: WindowId) {
  const w = state.windows[id];
  if (!w) return;
  w.open = true;
  w.minimized = false;
  w.z = ++state.zCounter;
  state.mobileTab = id;
  state.startMenuOpen = false;
}

export function focusWindow(state: GameState, id: WindowId) {
  const w = state.windows[id];
  if (!w) return;
  w.z = ++state.zCounter;
}

export function getSlopWrappedText(state: GameState): string {
  const cls = CLASSES.find((c) => c.id === state.classId)?.name ?? state.classId;
  const tl = TIMELINES.find((t) => t.id === state.timelineId)?.name ?? state.timelineId;
  const topFaction = FACTIONS.reduce((best, f) =>
    state.factionShares[f.id] > state.factionShares[best.id] ? f : best
  ).name;
  return [
    '=== SLOP WRAPPED ===',
    `Founder: ${cls} | Timeline: ${tl}`,
    `Dead Internet: ${state.dir.toFixed(2)}% | Total Slop: ${Math.floor(state.totalSlop)}`,
    `Top Faction: ${topFaction} | Relics: ${state.relics.length}`,
    `Humans Drowned: ${state.humansDrowned} | Em-Dashes: ${state.emDashesEmitted}`,
    `Best Chud Streak: ${state.bestRunChudStreak} | Verdict: TERMINALLY ONLINE (S+)`,
    'NOTHING EVER HAPPENS: 0.00%',
  ].join('\n');
}
