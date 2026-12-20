import type { NothingReceipt } from './nothingDesk';
import type { PostPlay } from './postPlay';
import type { MemeDeskState, PostedMeme } from './memes';
import type { DailyState, Inheritance } from './challenges';
import type { Strategy } from './strategy';
export type FactionId = 'grindset' | 'doomer' | 'replyguy' | 'grifter' | 'pedant';

export const WINDOW_IDS = [
  'notepad','forums','bots','mrr_paint','pipeline','task_mgr','nothing','graveyard',
  'encarta','aim','upgrades','cap_table','factory_cam','stats',
] as const;
export type WindowId = typeof WINDOW_IDS[number];

export type ClassId = 'prophet' | 'anon' | 'wrapper' | 'oracle' | 'hoarder';
export type TimelineId = 'prime' | 'blog2008' | 'crypto2017' | 'neural2032' | 'regulators';
export type IngestSource = 'humans' | 'reddit2016' | 'scrape' | 'bot_loop' | 'discourse';
export type MonetizeOutlet = 'adsense' | 'affiliate' | 'pdf997' | 'crypto_casino' | 'sell_data';
export type EndingType = 'vc_exit' | 'unplug' | 'become_bot';

export type SloppyMood =
  | 'smug'
  | 'sweating'
  | 'panic'
  | 'cool'
  | 'crying'
  | 'glitch'
  | 'money'
  | 'sleepy';

export type FlavorMix = {
  rage: number;
  grindset: number;
  wholesome: number;
  doomer: number;
  brainrot: number;
};

export type EraDef = {
  id: number;
  name: string;
  shortName: string;
  minDir: number;
  tagline: string;
  unlockSummary: string;
  themeClass: string;
  wallpaperLabel: string;
  sloppyLine: string;
};

export type ClassDef = {
  id: ClassId;
  name: string;
  icon: string;
  tagline: string;
  pros: string[];
  cons: string[];
  unlockReq?: string;
};

export type TimelineDef = {
  id: TimelineId;
  name: string;
  year: string;
  badge: string;
  tagline: string;
  equityMult: number;
  heatMult: number;
  coherenceDrainMult: number;
  mrrMult: number;
  themeAccent: string;
  computeLabel: string;
  unlockReq?: string;
};

export type RelicDef = {
  id: string;
  name: string;
  icon: string;
  rarity: 'cyan' | 'gold' | 'crimson';
  effect: string;
  tradeoff: string;
};

export type GeneratorDef = {
  id: string;
  name: string;
  era: number;
  icon: string;
  desc: string;
  baseCost: number;
  costScale: number;
  slopPerSec: number;
  mrrPerSec: number;
  computeUse: number;
  computeCap: number;
  heatPerSec: number;
  credPerSec: number;
  dirWeight: number;
  faction?: FactionId;
  isComputeInfra?: boolean;
};

export type UpgradeDef = {
  id: string;
  name: string;
  era: number;
  cost: number;
  currency: 'slop' | 'mrr' | 'cred';
  category: 'click' | 'mrr' | 'infra' | 'amp' | 'meta';
  desc: string;
  icon: string;
  requiresGen?: string;
  requiresFlag?: string;
};

export type PlatformDef = {
  id: string;
  name: string;
  parodyOf: string;
  costMrr: number;
  icon: string;
  desc: string;
  gutSlopMult: number;
  gutDirBoost: number;
  gutHeatSpike: number;
  enshittifyMrrPerSec: number;
  enshittifySlopMult: number;
};

export type FactionDef = {
  id: FactionId;
  name: string;
  icon: string;
  color: string;
  rival: FactionId;
  role: string;
  feudQuote: string;
};

export type CapPerkDef = {
  id: string;
  branch: 'infra' | 'dark' | 'collapse' | 'house';
  name: string;
  cost: number;
  desc: string;
  requires?: string;
};

export type AchievementDef = {
  id: string;
  name: string;
  desc: string;
  icon: string;
  secret?: boolean;
};

export type FeedReply = {
  id: string;
  handle: string;
  text: string;
  faction?: FactionId;
  delay: number;
  revealed: boolean;
  isHuman?: boolean;
};

export type FeedPost = {
  id: string;
  handle: string;
  avatar: string;
  text: string;
  tag: string;
  faction?: FactionId;
  isHuman?: boolean;
  isMeta?: boolean;
  isDogma?: boolean;
  isRatioed?: boolean;
  isAmplified?: boolean;
  isFactChecked?: boolean;
  isAitaDebate?: boolean;
  wasRemixed?: boolean;
  meme?: PostedMeme;
  likes: number;
  replies: FeedReply[];
  timestamp: number;
  createdAt: number;
  tone: keyof FlavorMix;
  drownProgress?: number;
};

export type DMMessage = {
  id: string;
  from: string;
  role: string;
  subject: string;
  body: string;
  read: boolean;
  choiceA: { label: string; effectDesc: string; kind: 'accept' | 'scam' | 'ignore' | 'meta' };
  choiceB: { label: string; effectDesc: string; kind: 'decline' | 'roast' | 'bribe' | 'close' };
  resolved?: boolean;
  outcomeText?: string;
};

export type WikiEntry = {
  id: string;
  title: string;
  year: string;
  summary: string;
  citation: string;
  canonized: boolean;
};

export type NothingBet = {
  id: string;
  headline: string;
  side: 'nothing' | 'something';
  stake: number;
  resolvesAt: number;
};

export type ActiveMiniGame =
  | { type: 'none' }
  | { type: 'apology'; step: number; timeLeft: number; steps: string[] }
  | { type: 'captcha'; options: { text: string; isHuman: boolean }[]; timeLeft: number }
  | { type: 'ratio'; targetHandle: string; quote: string; progress: number; rivalProgress: number; timeLeft: number }
  | { type: 'vc_bingo'; buzzwords: string[]; hit: number[]; timeLeft: number; targetEra: number }
  | { type: 'mutiny'; faction: FactionId };

export type DiscourseWeather = {
  name: string;
  desc: string;
  favored: keyof FlavorMix;
  hated: keyof FlavorMix;
  mult: number;
  timeLeft: number;
};

export type WindowState = {
  id: WindowId;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  open: boolean;
  minimized: boolean;
};

export type PersistentMeta = {
  exitEquity: number;
  totalExits: number;
  unlockedPerks: string[];
  unlockedClasses: ClassId[];
  unlockedTimelines: TimelineId[];
  endingsSeen: EndingType[];
  achievements: string[];
  bestChudStreak: number;
  lifetimeSlop: number;
  lifetimeHumansDrowned: number;
  lifetimeEmDashes: number;
  runsCompleted: number;
  fastest99Sec: number | null;
  activeChallengeRegulators: boolean;
  reducedMotion: boolean;
  muted: boolean;
};

export type GameState = {
  version: number;
  seed: string;
  rngState: number;
  startedAt: number;
  playTimeSec: number;
  lastSavedAt: number;

  // Run Identity
  classId: ClassId;
  timelineId: TimelineId;
  needsClassPick: boolean;
  daily: DailyState | null;
  inheritance: Inheritance | null;

  // Core Economy
  slop: number;
  totalSlop: number;
  mrr: number;
  mrrHistory: number[];
  cred: number;
  heat: number; // 0..100
  coherence: number; // 100..0
  dir: number; // 0..99.99
  computeUsed: number;
  computeCap: number;
  throttled: boolean;
  shadowbanTimer: number;
  shadowbansSurvived: number;

  // Era & Click State
  era: number;
  maxEraReached: number;
  clicks: number;
  combo: number; // 1..8
  comboTimer: number;
  contentMode: 'linkedin' | 'aita' | 'rage' | 'breaking';
  emDashesEmitted: number;
  humansDrowned: number;
  dogmaTone: keyof FlavorMix | null;
  dogmaTimer: number;

  strategy: Strategy;
  memeDesk: MemeDeskState;
  postPlay: PostPlay;

  // Owned Stuff
  generators: Record<string, number>;
  upgrades: Record<string, boolean>;
  platforms: Record<string, 'gutted' | 'enshittified'>;
  relics: string[];
  relicDraftQueue: string[][];
  buyMode: 1 | 10 | 'max';

  // Pipeline
  ingest: IngestSource;
  outlet: MonetizeOutlet;
  mix: FlavorMix;
  amps: {
    emDash: boolean;
    subway: boolean;
    yellowCaps: boolean;
    fakeSources: boolean;
    rageTypos: boolean;
  };
  weather: DiscourseWeather;

  // Factions
  activeFeud: { a: FactionId; b: FactionId; timer: number } | null;
  mutinyResolved: boolean;
  mutinyOutcome: 'revshare' | 'dumb' | 'acquired' | null;

  // Terminal / Nothing Ever Happens
  nothingIndex: number; // 0..100 visual spike
  nothingTarget: number;
  nothingHeadline: string;
  overBackOsc: number; // -100..100
  panicTimer: number;
  panicCooldown: number;
  chudStreak: number;
  bestRunChudStreak: number;
  nothingWins: number;
  somethingWon: boolean;
  openBet: NothingBet | null;
  nothingReceipt: NothingReceipt | null;
  ecgHistory: number[];

  // Content & Comedy
  feed: FeedPost[];
  dms: DMMessage[];
  wiki: WikiEntry[];
  wikiFactImmune: boolean;
  piratedPro: boolean;
  proNagVisible: boolean;
  momLiked: boolean;
  awayMessage: string | null;
  sloppyMood: SloppyMood;
  sloppyLine: string;
  sloppyTimer: number;
  toast: { id: number; title: string; body: string; kind: 'info' | 'warn' | 'crit' | 'unlock' } | null;

  // Events & Mini-Games
  humanAlert: { active: boolean; handle: string; quote: string; progress: number; timeLeft: number } | null;
  miniGame: ActiveMiniGame;
  vcBingoPending: boolean;
  adPopups: { id: number; title: string; body: string; cta: string; x: number; y: number; rewardMrr: number; kind: 'ram' | 'h100' | 'bot' | 'course' }[];
  overclock: boolean;
  retentionBuffTimer: number;
  eventCooldown: number;
  ending: EndingType | null;
  wrappedCopied: boolean;

  // UI Windows
  windows: Record<WindowId, WindowState>;
  mobileTab: WindowId;
  startMenuOpen: boolean;
  activeModal: null | 'settings' | 'achievements' | 'class_pick';
  zCounter: number;

  // Derived Rates (cached for UI)
  slopPerClick: number;
  slopPerSec: number;
  mrrPerSec: number;
  heatPerSec: number;
  credPerSec: number;
  coherenceDrainPerSec: number;
  brainrotMult: number;
  factionShares: Record<FactionId, number>;
  nextUnlocks: string[];

  // Persistent Meta
  meta: PersistentMeta;
};
