import {
  BOT_REPLIES,
  DM_TEMPLATES,
  HANDLES_BY_FACTION,
  HUMAN_COMPLAINTS,
  HUMAN_HANDLES,
  POSTS_BY_TONE,
  POSTS_META_ERA6,
  TIMELINE_POSTS,
  WIKI_TEMPLATES,
} from './data/feedContent';
import { pick, nextRand } from './rng';
import { DMMessage, FactionId, FeedPost, FeedReply, FlavorMix, GameState, WikiEntry } from './types';

let postSeq = Date.now() % 1000000;
let dmSeq = Date.now() % 1000000;

function pickWeightedTone(state: GameState): keyof FlavorMix {
  const keys = Object.keys(state.mix) as (keyof FlavorMix)[];
  const total = keys.reduce((s, k) => s + Math.max(0.1, state.mix[k]), 0);
  let r = nextRand(state) * total;
  for (const k of keys) {
    r -= Math.max(0.1, state.mix[k]);
    if (r <= 0) return k;
  }
  return 'grindset';
}

function corruptText(text: string, coherence: number, state: GameState): string {
  if (coherence >= 45) return text;
  const words = text.split(' ');
  const severity = (45 - coherence) / 45;
  return words
    .map((w) => {
      if (nextRand(state) < severity * 0.22) return `${w}—`;
      if (nextRand(state) < severity * 0.14) return w.toUpperCase();
      if (nextRand(state) < severity * 0.08) return 'SLOP';
      return w;
    })
    .join(' ');
}

export function spawnFeedPost(
  state: GameState,
  opts?: { forceTone?: keyof FlavorMix; forceMeta?: boolean; forceHuman?: boolean; customText?: string; customHandle?: string }
): FeedPost {
  const tone = opts?.forceTone ?? pickWeightedTone(state);
  const useMeta = opts?.forceMeta ?? (state.era >= 6 && nextRand(state) < 0.35);
  const useHuman = opts?.forceHuman ?? (!useMeta && state.dir < 70 && nextRand(state) < Math.max(0.03, (100 - state.dir) / 260));

  const factions: FactionId[] = ['grindset', 'doomer', 'replyguy', 'grifter', 'pedant'];
  const faction = useHuman ? undefined : pick(state, factions);
  const handle =
    opts?.customHandle ??
    (useHuman ? pick(state, HUMAN_HANDLES) : pick(state, HANDLES_BY_FACTION[faction!]));

  let text = opts?.customText ?? '';
  if (!text) {
    if (useHuman) {
      text = pick(state, HUMAN_COMPLAINTS);
    } else if (useMeta) {
      text = pick(state, POSTS_META_ERA6)
        .replace('{clicks}', String(state.clicks))
        .replace('{time}', new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } else if (TIMELINE_POSTS[state.timelineId] && nextRand(state) < 0.28) {
      text = pick(state, TIMELINE_POSTS[state.timelineId]);
    } else {
      text = pick(state, POSTS_BY_TONE[tone]);
    }
  }

  if (state.amps.emDash && !useHuman && !opts?.customText) {
    text = text.replace(/\. /, ' — ');
  }
  if (state.amps.yellowCaps && !useHuman && nextRand(state) < 0.5) {
    text = text.toUpperCase();
  }
  if (!useHuman && !opts?.customText) {
    text = corruptText(text, state.coherence, state);
  }

  const replyCount = useHuman
    ? 1
    : state.dir > 65
      ? 3
      : state.dir > 25
        ? 2
        : nextRand(state) < 0.45
          ? 1
          : 0;

  const uid = `${Date.now().toString(36)}_${postSeq++}`;
  const replies: FeedReply[] = [];
  for (let i = 0; i < replyCount; i++) {
    const rf = pick(state, factions);
    replies.push({
      id: `r_${uid}_${i}`,
      handle: pick(state, HANDLES_BY_FACTION[rf]),
      text: pick(state, BOT_REPLIES),
      faction: rf,
      delay: 1.0 + i * 1.1,
      revealed: false,
    });
  }

  const tag = useHuman ? 'HUMAN?' : useMeta ? 'MIRROR' : tone.toUpperCase();
  const baseLikes = Math.max(1, Math.floor((state.era + 1) * (10 + nextRand(state) * 140) * (1 + state.dir / 25)));

  return {
    id: `p_${uid}`,
    handle,
    avatar: useHuman ? '🧑' : faction === 'grifter' ? '💰' : faction === 'doomer' ? '💀' : faction === 'pedant' ? '🤓' : faction === 'grindset' ? '💼' : '🤖',
    text,
    tag,
    faction,
    isHuman: useHuman,
    isMeta: useMeta,
    likes: state.era === 0 && !opts?.customText ? Math.floor(1 + nextRand(state) * 3) : baseLikes,
    replies,
    timestamp: Date.now(),
    createdAt: state.playTimeSec,
    tone,
  };
}

export function spawnDM(state: GameState): DMMessage {
  const tpl = pick(state, DM_TEMPLATES);
  return {
    ...tpl,
    id: `dm_${dmSeq++}`,
    read: false,
    resolved: false,
  };
}

export function maybeUnlockWikiEntry(state: GameState): WikiEntry | null {
  const existingTitles = new Set(state.wiki.map((w) => w.title));
  const candidates = WIKI_TEMPLATES.filter((t) => !existingTitles.has(t.title));
  if (candidates.length === 0) return null;
  const pickTpl = pick(state, candidates);
  return {
    ...pickTpl,
    id: `wiki_${state.wiki.length + 1}`,
    canonized: state.wikiFactImmune,
  };
}
