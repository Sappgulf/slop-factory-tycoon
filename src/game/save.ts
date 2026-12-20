import { CLASSES, RELICS, TIMELINES } from './data/classes';
import { GameState } from './types';

const SAVE_KEY = 'slop_factory_tycoon_v1';
const BACKUP_KEY = SAVE_KEY + '_previous';
export const RECOVERED_SAVE_MESSAGE = 'The latest save couldn’t be read. Your previous working checkpoint was restored.';

function record(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function parseSave(raw: string | null): Partial<GameState> | null {
  if (!raw) return null;
  try {
    const s: unknown = JSON.parse(raw);
    if (!record(s) || s.version !== 1 || typeof s.seed !== 'string' || typeof s.needsClassPick !== 'boolean') return null;
    if (s.classId !== undefined && !CLASSES.some((c) => c.id === s.classId)) return null;
    if (s.timelineId !== undefined && !TIMELINES.some((t) => t.id === s.timelineId)) return null;
    if (s.ending != null && !['unplug', 'vc_exit', 'become_bot'].some((e) => e === s.ending)) return null;
    for (const key of ['slop', 'totalSlop', 'mrr', 'cred', 'playTimeSec', 'lastSavedAt', 'clicks', 'dir', 'era', 'maxEraReached']) {
      const n = s[key];
      if (n !== undefined && (typeof n !== 'number' || !Number.isFinite(n) || n < 0)) return null;
    }
    for (const key of ['era', 'maxEraReached']) {
      const e = s[key];
      if (typeof e === 'number' && (!Number.isInteger(e) || e > 7)) return null;
    }
    if (s.meta !== undefined) {
      if (!record(s.meta)) return null;
      for (const key of ['achievements', 'unlockedPerks', 'unlockedClasses', 'unlockedTimelines', 'endingsSeen']) {
        const list = s.meta[key];
        if (list !== undefined && (!Array.isArray(list) || list.some((x) => typeof x !== 'string'))) return null;
      }
    }
    if (s.windows !== undefined && (!record(s.windows) || Object.values(s.windows).some((w) => !record(w)))) return null;
    const knownRelic = (id: unknown) => RELICS.some((r) => r.id === id);
    if (s.relics !== undefined && (!Array.isArray(s.relics) || !s.relics.every(knownRelic))) return null;
    if (s.relicDraftQueue !== undefined && (!Array.isArray(s.relicDraftQueue) ||
      !s.relicDraftQueue.every((offer) => Array.isArray(offer) && offer.length > 0 && offer.every(knownRelic)))) return null;
    for (const key of ['feed', 'dms', 'wiki']) {
      const list = s[key];
      if (list !== undefined && (!Array.isArray(list) || list.some((v) => !record(v)))) return null;
    }
    return s as Partial<GameState>;
  } catch {
    return null;
  }
}

export function saveGame(state: GameState) {
  try {
    const savedAt = Date.now();
    const next = JSON.stringify({
      ...state, lastSavedAt: savedAt, toast: null, startMenuOpen: false, activeModal: null,
    });
    if (!parseSave(next)) return;
    const previous = localStorage.getItem(SAVE_KEY);
    if (previous && parseSave(previous)) {
      try { localStorage.setItem(BACKUP_KEY, previous); } catch { /* Prefer a current save if storage is full. */ }
    }
    localStorage.setItem(SAVE_KEY, next);
    state.lastSavedAt = savedAt;
  } catch {
    // Keep playing when storage is unavailable.
  }
}

export function loadGame(): Partial<GameState> | null {
  try {
    const current = parseSave(localStorage.getItem(SAVE_KEY));
    if (current) return current;
    const previous = parseSave(localStorage.getItem(BACKUP_KEY));
    return previous ? { ...previous, awayMessage: RECOVERED_SAVE_MESSAGE } : null;
  } catch {
    return null;
  }
}

export function exportSaveString(state: GameState): string {
  try {
    const json = JSON.stringify({ ...state, lastSavedAt: Date.now(), toast: null, startMenuOpen: false, activeModal: null });
    return btoa(unescape(encodeURIComponent(json)));
  } catch {
    return '';
  }
}

export function importSaveString(str: string): Partial<GameState> | null {
  if (str.length > 4_000_000) return null;
  try {
    return parseSave(decodeURIComponent(escape(atob(str.trim()))));
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(BACKUP_KEY);
  } catch {
    // ignore
  }
}
