import {
  BOT_REPLIES,
  EDITORIAL_DMS,
  HANDLES_BY_FACTION,
  HUMAN_COMPLAINTS,
  HUMAN_HANDLES,
  POSTS_BY_TONE,
  POSTS_META_ERA6,
  REPLIES_BY_FACTION,
  TIMELINE_POSTS,
  WIKI_TEMPLATES,
} from './data/feedContent';
import { hashSeed, pick, nextRand } from './rng';
import { pendingEggPost } from './data/eggStory';
import { FEED_STORIES, type CastLine, type Reaction } from './data/feedLore';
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

type FeedDrop = {
  handle: string;
  text: string;
  tag: string;
  faction: FactionId;
  tone?: keyof FlavorMix;
  replies?: readonly CastLine[];
};

function timeAtTheFactory(elapsed: number) {
  const minutes = (3 * 60 + 47 + Math.floor(elapsed / 60)) % (24 * 60);
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

function selectDrop(s: GameState, forceTone?: keyof FlavorMix): FeedDrop | null {
  const recent = s.feed.slice(0, 18);
  const salt = hashSeed(`${s.seed}|${s.rngState}|editorial`);

  // The same story can be debated again if it has fully scrolled out; a single
  // original post never produces multiple reactions in the history window.
  for (const post of recent) {
    if (post.tag !== 'THREAD') continue;
    const story = FEED_STORIES.find(x => x.handle === post.handle);
    const responseHandle = `${post.handle}_edit`;
    if (!story || s.feed.some(x => x.handle === responseHandle)) continue;
    const action: Reaction | null = post.isFactChecked ? 'fact' : post.isRatioed ? 'ratio' : post.isAmplified ? 'amplify' : null;
    const text = action && story.followup[action];
    if (!text) continue;
    return {
      handle: responseHandle, text, tag: 'UPDATE', faction: story.faction, tone: story.tone,
      replies: story.replies.slice(-1),
    };
  }

  // A private chat can turn into public lore. The actual DM settlement (cash,
  // restored trust, or refusal) decides the line instead of a cosmetic coin flip.
  if (salt % 100 < 39 && !recent.slice(0,3).some(p => p.tag === 'LEAK')) {
    const leaks: Record<string, readonly [string, string]> = {
      'Give the garden club its tomato back': [
        'LEAK: Garden club got a bill for its own tomato. They have signed it “CEO,” which legally closes the loop.',
        'Garden club has its tomato back. New poll: is a tomato an heirloom if it has been held by a seed investor?',
      ],
      'Last warning about quote pyramids': [
        'Paid Quote+ launched. All nine instances of you shouting at yourself now count as seats.',
        'Quote pyramid removed. The people on the bottom have been located and given water.',
      ],
      'We can’t book Tuesday again': [
        'Nothing Happens: now with a convenience fee. The fee was extremely convenient for us.',
        'Doors opened. Folding chair filled. Nothing continued without an email address.',
      ],
      'does this still send': [
        'Found a clean dog printout. I framed it and sold the only remaining white margin to the moon.',
        'The last guestbook received a smiley face. It took fourteen seconds to send and felt correct.',
      ],
    };
    for (const dm of s.dms.slice(0,6)) {
      const pair = leaks[dm.subject];
      if (!dm.resolved || !dm.outcomeText || !pair) continue;
      const handle = '@forward_' + dm.from.toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (!recent.some(p => p.handle === handle)) return {
        handle, text:pair[dm.outcomeText.startsWith('Collected ') ? 0 : 1], tag:'LEAK', faction:'replyguy',
      };
    }
  }

  // Real transitions, not fictional errors shown to the player while all is well.
  // Age-gating avoids clutter on a covered desktop or rapid burst of manual posts.
  const ops = s.strategy.operations;
  let dispatch: FeedDrop | null = null;
  if (ops.incident && ops.incident.endsAt > s.playTimeSec) {
    dispatch = { handle:'@floor_worker_2', faction:'doomer', tag:'LIVE', tone:'doomer',
      text:'The press is making a noise only our graphics card can hear. Management would like to monetize the silence around it.',
      replies:[{handle:'@printer_union',faction:'doomer',text:'please wake us if tray 2 becomes a business unit'}] };
  } else if (ops.poach && ops.poach.until > s.playTimeSec) {
    dispatch = { handle:'@sponsors_out_of_office', faction:'grifter', tag:'LIVE',
      text:'Our sponsor has updated their bio to “working somewhere else.” You can view this change in the Market.' };
  } else if (ops.wins > 0) {
    dispatch = { handle:'@night_dock', faction:'replyguy', tag:'LIVE',
      text:`Contract ${ops.wins} delivered. Every clean lot passed inspection. Weird feeling. Might start printing receipts.` };
  }
  if (dispatch && !recent.some(p => p.handle === dispatch.handle) && (ops.incident || ops.poach || salt % 4 === 0)) return dispatch;

  if (salt % 100 >= 43) return null;
  const stories = FEED_STORIES.filter(x =>
    s.era >= x.from && s.era <= x.through && (!forceTone || x.tone === forceTone)
    && !recent.some(p => p.handle === x.handle));
  if (!stories.length) return null;
  return { ...stories[salt % stories.length], tag: 'THREAD' };
}

function withoutRecent(pool: readonly string[], recent: readonly string[]) {
  const available = pool.filter(p => !recent.includes(p));
  return available.length ? available : pool;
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

  const recentText = state.feed.slice(0,4).map(p => p.text);
  let text = opts?.customText ?? '';
  if (!text) {
    if (useHuman) {
      text = pick(state, withoutRecent(HUMAN_COMPLAINTS, recentText));
    } else if (useMeta) {
      text = pick(state, POSTS_META_ERA6)
        .replace('{clicks}', String(state.clicks))
        .replace('{time}', timeAtTheFactory(state.playTimeSec));
    } else if (TIMELINE_POSTS[state.timelineId] && nextRand(state) < 0.28) {
      text = pick(state, withoutRecent(TIMELINE_POSTS[state.timelineId], recentText));
    } else {
      text = pick(state, withoutRecent(POSTS_BY_TONE[tone], recentText));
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
      text: pick(state, withoutRecent([...REPLIES_BY_FACTION[rf], ...BOT_REPLIES.slice(0,2)], replies.map(r => r.text))),
      faction: rf,
      delay: 1.0 + i * 1.1,
      revealed: false,
    });
  }

  const tag = useHuman ? 'HUMAN?' : useMeta ? 'MIRROR' : tone.toUpperCase();
  const baseLikes = Math.max(1, Math.floor((state.era + 1) * (10 + nextRand(state) * 140) * (1 + state.dir / 25)));

  const drop = !opts?.customText && !opts?.customHandle && !opts?.forceHuman && !opts?.forceMeta &&
    (!useMeta || state.feed.length <= 1) ? selectDrop(state, opts?.forceTone) : null;
  const likes = state.era === 0 && !opts?.customText ? Math.floor(1 + nextRand(state) * 3) : baseLikes;
  if (!opts?.customText && !opts?.customHandle && !opts?.forceHuman && !opts?.forceMeta &&
      !state.daily && (state.era === 0 && state.feed.every(p=>p.handle==='@mom_real' || p.id.startsWith('house_')) || !drop && !useMeta)) {
    const egg = pendingEggPost(state);
    if (egg) return egg;
  }
  if (drop) return {
    id:`p_${uid}`, handle:drop.handle, text:drop.text, avatar:drop.tag==='UPDATE'?'↳':drop.tag==='LIVE'?'📡':'🗯️',
    tag:drop.tag, faction:drop.faction, likes, timestamp:Date.now(), createdAt:state.playTimeSec,
    tone:drop.tone ?? tone,
    replies:drop.replies?.map((r,i)=>({...r,id:`r_${uid}_wire_${i}`,delay:0.8+i*1.15,revealed:false})) ?? [],
  };

  return {
    id: `p_${uid}`,
    handle,
    avatar: useHuman ? '🧑' : faction === 'grifter' ? '💰' : faction === 'doomer' ? '💀' : faction === 'pedant' ? '🤓' : faction === 'grindset' ? '💼' : '🤖',
    text,
    tag,
    faction,
    isHuman: useHuman,
    isMeta: useMeta,
    likes,
    replies,
    timestamp: Date.now(),
    createdAt: state.playTimeSec,
    tone,
  };
}

export function spawnDM(state: GameState): DMMessage {
  const eligible = EDITORIAL_DMS.filter(msg => msg.minEra <= Math.max(1, state.era) && !(state.daily && msg.investor));
  const unread = eligible.filter(msg => !state.dms.some(x => x.subject === msg.subject));
  const recent = new Set(state.dms.slice(0,3).map(d => d.subject));
  const fresh = eligible.filter(msg => !recent.has(msg.subject));
  const { minEra: _min, investor: _investor, ...tpl } = pick(state, unread.length ? unread : fresh.length ? fresh : eligible);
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
