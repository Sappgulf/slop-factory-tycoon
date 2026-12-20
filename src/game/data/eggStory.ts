import type { FeedPost, GameState } from '../types';

// This is editorial content, not a second RNG or economy. Exactly four choices
// per run; repeat clicks, stale posts and reloads can't collect twice.
export type EggChoice = 'amplify' | 'remix' | 'fact';
type EggLine = readonly [handle: string, text: string];
type EggPost = { handle: string; tag: string; avatar: string; open: string; next?: Record<EggChoice, string>; replies: readonly EggLine[] };
const TAPE: readonly EggPost[] = [
  {
    handle: '@egg_jpeg', tag: 'THREAD', avatar: '🥚',
    open: 'here is a normal photo of my breakfast. please do not make me do linkedin about it',
    replies: [
      ['@4am_cold_plunge', 'You boiled your first egg at 9:13 AM. Imagine what you could have done at 4.'],
      ['@well_actually', 'There is a hand written “TUES” on the shell. Is this photo from today?'],
      ['@egg_jpeg', 'it is always tuesday inside the fridge'],
    ],
  },
  {
    handle: '@shell_inc', tag: 'STARTUP', avatar: '📈', open: '',
    next: {
      amplify: 'Your boost put the egg in a pitch deck. Meet Shell, Inc.: a breakfast app with no pan and $4.2M in verbal funding. Nobody has said the verb.',
      remix: 'Your poster sold the egg before breakfast. Meet Shell, Inc. We put the buyer on a waitlist and sold them a second, shorter waitlist.',
      fact: 'Your fact-check found that the egg already existed last Tuesday. Shell, Inc. congratulates the egg on completing a full week of stealth.',
    },
    replies: [
      ['@saas_monk', 'I am leading the white round. The yolk round has a minimum.'],
      ['@egg_jpeg', 'can somebody tell legal im still hungry'],
    ],
  },
  {
    handle: '@note_department', tag: 'COMMUNITY NOTE', avatar: '📎', open: '',
    next: {
      amplify: 'Community Note: Shell, Inc.’s “140% daily hatch rate” is the brightness slider on your boosted photo. The slider has been promoted to CFO.',
      remix: 'Community Note: the “congratulations on your exit” graphic in your remix was for an egg leaving a fridge. The fridge declines to comment.',
      fact: 'Community Note: your receipt confirms the company owns one egg, with six more pending. What they call an incubator is the top shelf at Aldi.',
    },
    replies: [
      ['@source_chain', 'I asked for a second source and they turned the carton over.'],
      ['@shell_inc', 'We are engaging constructively with the underside of the carton.'],
    ],
  },
  {
    handle: '@egg_jpeg', tag: 'PAID COURSE', avatar: '🧾', open: '',
    next: {
      amplify: 'The fact-check is doing numbers. Buy my $997 course: Get Corrected In Public. Lesson One: say your valuation with a straight face and switch the comments off.',
      remix: 'Your screenshot is now the entire curriculum. $997 for the JPEG, $1,497 to hear me scroll it. The bundle does not come with an egg.',
      fact: 'The note is accurate. I have turned all three corrections into a $997 course on being coachable. The refund policy is in the advanced class.',
    },
    replies: [
      ['@original_pdf', 'I watched both minutes and am already qualified to sell the recap.'],
      ['@egg_jpeg', 'the egg would like to be removed from the alumni page'],
    ],
  },
  {
    handle: '@egg_jpeg', tag: 'AFTERWORD', avatar: '🍳', open: '',
    next: {
      amplify: 'Sold out the course. Bought a nicer pan. Full-time back at breakfast.',
      remix: 'The egg has licensed the poster but will not be posting a statement. It has agreed to be a sandwich.',
      fact: 'Final Note: the egg was breakfast. Refunds are being issued in toast.',
    },
    replies: [['@mom_real', 'did you eat something today sweetie']],
  },
] as const;

export const EGG_REWARD: Record<EggChoice, string> = {
  amplify: '+12 Slop', remix: '+4 Cred', fact: '+5 Cred · +2 Readers',
};
const ID = 'egg_tape_';
const canonical = (id: string) => id.replace(/(?:_h\d+)+$/, '');
const STEP_INTRO = 0;
const AFTERWORD = 4;

export function readEggTape(raw: unknown): EggChoice[] {
  if (!Array.isArray(raw)) return [];
  const clean: EggChoice[] = [];
  for (const value of raw.slice(0, AFTERWORD)) {
    if (value !== 'amplify' && value !== 'remix' && value !== 'fact') break;
    clean.push(value);
  }
  return clean;
}

export function eggTapeStep(post: FeedPost): number | null {
  const id = canonical(post.id);
  if (id.startsWith(ID) && /^[0-4]$/.test(id.slice(ID.length))) return Number(id.slice(ID.length));
  return null;
}

export function isActiveEggPost(state: GameState, post?: FeedPost): boolean {
  if (!post) return false;
  const step = state.memeDesk.eggTape?.length ?? 0;
  return step < AFTERWORD && eggTapeStep(post) === step;
}

function stagePost(state: GameState, step: number): FeedPost {
  const entry = TAPE[step];
  const id = ID + step;
  const previous = state.memeDesk.eggTape?.[step - 1];
  return {
    id, handle: entry.handle, tag: entry.tag, avatar: entry.avatar,
    text: entry.next && previous ? entry.next[previous] : entry.open,
    faction: step === 2 ? 'pedant' : 'grifter',
    likes: [2, 104, 53, 19, 4][step], timestamp: Date.now(), createdAt: state.playTimeSec, tone: 'brainrot',
    replies: entry.replies.map(([handle, text], i) => ({
      id: id + '_r' + i, handle, text, faction: 'replyguy', delay: .8 + i * 1.15, revealed: false,
    })),
  };
}

export function pendingEggPost(state: GameState): FeedPost | null {
  const step = state.memeDesk.eggTape?.length ?? 0;
  if (step >= AFTERWORD || state.feed.some(p => eggTapeStep(p) === step)) return null;
  // First real feed drop as before. Players already past the intro can still
  // find the upgraded thread after a normal feed refresh, including old saves.
  return stagePost(state, step);
}

// Returns true for a tape post even when it was already decided, to stop a
// stale call from falling through to ordinary (and scaling) post rewards.
export function resolveEggChoice(state: GameState, post: FeedPost, action: EggChoice): boolean {
  if (eggTapeStep(post) === null) return false;
  if (!isActiveEggPost(state, post)) return true;
  if (state.needsClassPick || state.ending || state.daily?.result || state.activeModal || state.miniGame.type !== 'none' || state.relicDraftQueue.length) return true;

  if (action === 'amplify') {
    post.isAmplified = true;
    post.likes += 20;
    state.slop += 12; state.totalSlop += 12; state.meta.lifetimeSlop += 12;
  } else if (action === 'fact') {
    post.isFactChecked = true;
    state.cred += 5;
    state.strategy.readers += 2;
  } else {
    post.wasRemixed = true;
    state.cred += 4;
  }

  state.memeDesk.eggTape = [...(state.memeDesk.eggTape ?? []), action];
  // Place the real follow-up in the feed now, rather than a flavor line in
  // the old post. A later feed refresh can recover an unread scrolled-out step.
  state.feed.unshift(stagePost(state, state.memeDesk.eggTape.length));
  if (state.feed.length > 42) state.feed.length = 42;
  return true;
}

export function eggChoiceLabel(post: FeedPost, choice?: EggChoice) {
  const step = eggTapeStep(post);
  if (step === null) return null;
  if (step === AFTERWORD) return 'EGG TAPE · COMPLETE';
  const detail = choice ? ' · ' + ({amplify:'BOOSTED',remix:'REMIXED',fact:'FACT-CHECKED'}[choice]) : '';
  return 'EGG TAPE ' + (step - STEP_INTRO + 1) + '/' + AFTERWORD + detail;
}
