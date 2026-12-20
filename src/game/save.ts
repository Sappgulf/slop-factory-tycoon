import { readDaily } from './challenges';
import { CLASSES, RELICS, TIMELINES } from './data/classes';
import { WINDOW_IDS, type GameState } from './types';

const SAVE_KEY = 'slop_factory_tycoon_v1';
const DAILY_SAVE_KEY = SAVE_KEY + '_daily';
const ACTIVE_SLOT_KEY = SAVE_KEY + '_active_slot';
export type SaveSlot = 'career' | 'daily';
export function activeSaveSlot(): SaveSlot {
  try { return localStorage.getItem(ACTIVE_SLOT_KEY) === 'daily' ? 'daily' : 'career'; }
  catch { return 'career'; }
}
export function selectSaveSlot(slot: SaveSlot) {
  try { localStorage.setItem(ACTIVE_SLOT_KEY, slot); } catch { /* Storage unavailable. */ }
}
export const RECOVERED_SAVE_MESSAGE = 'The latest save couldn’t be read. Your previous working checkpoint was restored.';

function record(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

const strings = (rec: Record<string, unknown>, keys: readonly string[]) =>
  keys.every(key => typeof rec[key] === 'string');
const numbers = (rec: Record<string, unknown>, keys: readonly string[]) =>
  keys.every(key => typeof rec[key] === 'number' && Number.isFinite(rec[key]));
const flavors = ['rage', 'grindset', 'wholesome', 'doomer', 'brainrot'];
const windowId = (id: unknown) => WINDOW_IDS.some(key => key === id);

function saveRow(key: 'feed'|'dms'|'wiki', value: unknown): boolean {
  if (!record(value)) return false;
  if (key==='feed') return strings(value,['id','handle','text','tag']) &&
    Array.isArray(value.replies) && value.replies.every(r=>record(r)&&strings(r,['id','handle','text']));
  if (key==='dms') return strings(value,['id','from','role','subject','body']) &&
    record(value.choiceA) && strings(value.choiceA,['label','effectDesc','kind']) &&
    record(value.choiceB) && strings(value.choiceB,['label','effectDesc','kind']);
  return strings(value,['id','title','year','summary','citation']);
}

function parseSave(raw: string | null): Partial<GameState> | null {
  if (!raw) return null;
  try {
    const s: unknown = JSON.parse(raw);
    if (!record(s) || s.version !== 1 || typeof s.seed !== 'string' || typeof s.needsClassPick !== 'boolean') return null;
    if (s.daily != null && !readDaily(s.daily as GameState['daily'])) return null;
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
    if (s.mobileTab !== undefined && !windowId(s.mobileTab)) return null;
    if (s.windows !== undefined && (!record(s.windows) || !Object.entries(s.windows).every(([key,w]) =>
      windowId(key) && record(w) && w.id === key && typeof w.title === 'string' &&
      numbers(w,['x','y','w','h','z']) && Number(w.w)>0 && Number(w.h)>0 &&
      typeof w.open==='boolean' && typeof w.minimized==='boolean'))) return null;
    if (s.mrrHistory !== undefined && (!Array.isArray(s.mrrHistory) ||
      !s.mrrHistory.every(value=>typeof value==='number'&&Number.isFinite(value)))) return null;
    if (s.weather !== undefined && (!record(s.weather) || !strings(s.weather,['name','desc','favored','hated']) ||
      !flavors.includes(String(s.weather.favored)) || !flavors.includes(String(s.weather.hated)) ||
      !numbers(s.weather,['mult','timeLeft']))) return null;
    const knownRelic = (id: unknown) => RELICS.some((r) => r.id === id);
    if (s.relics !== undefined && (!Array.isArray(s.relics) || !s.relics.every(knownRelic))) return null;
    if (s.relicDraftQueue !== undefined && (!Array.isArray(s.relicDraftQueue) ||
      !s.relicDraftQueue.every((offer) => Array.isArray(offer) && offer.length > 0 && offer.every(knownRelic)))) return null;
    for (const key of ['feed', 'dms', 'wiki'] as const) {
      const list = s[key];
      if (list !== undefined && (!Array.isArray(list) || list.some((v) => !saveRow(key,v)))) return null;
    }
    return s as Partial<GameState>;
  } catch {
    return null;
  }
}

export function saveGame(state: GameState) {
  const key = state.daily ? DAILY_SAVE_KEY : SAVE_KEY;
  const backup = key + '_previous';
  try {
    const savedAt = Date.now();
    const next = JSON.stringify({
      ...state, lastSavedAt: savedAt, toast: null, startMenuOpen: false, activeModal: null,
    });
    if (!parseSave(next)) return;
    const previous = localStorage.getItem(key);
    if (previous && parseSave(previous)) {
      try { localStorage.setItem(backup, previous); } catch { /* Prefer a current save if storage is full. */ }
    }
    localStorage.setItem(key, next);
    state.lastSavedAt = savedAt;
  } catch {
    // Keep playing when storage is unavailable.
  }
}

export function loadGame(slot: SaveSlot = 'career'): Partial<GameState> | null {
  const key = slot === 'daily' ? DAILY_SAVE_KEY : SAVE_KEY;
  try {
    const current = parseSave(localStorage.getItem(key));
    if (current && !!current.daily === (slot === 'daily')) return current;
    const previous = parseSave(localStorage.getItem(key + '_previous'));
    return previous && !!previous.daily === (slot === 'daily')
      ? { ...previous, awayMessage: RECOVERED_SAVE_MESSAGE } : null;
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
    localStorage.removeItem(SAVE_KEY + '_previous');
    localStorage.removeItem(DAILY_SAVE_KEY);
    localStorage.removeItem(DAILY_SAVE_KEY + '_previous');
    localStorage.removeItem(ACTIVE_SLOT_KEY);
  } catch {
    // ignore
  }
}
