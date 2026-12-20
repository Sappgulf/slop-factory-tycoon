import { GameState } from './types';

const SAVE_KEY = 'slop_factory_tycoon_v1';

export function saveGame(state: GameState) {
  try {
    const copy: Partial<GameState> = {
      ...state,
      lastSavedAt: Date.now(),
      toast: null,
      startMenuOpen: false,
      activeModal: null,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
  } catch {
    // Ignore storage quota issues quietly
  }
}

export function loadGame(): Partial<GameState> | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as Partial<GameState>;
  } catch {
    return null;
  }
}

export function exportSaveString(state: GameState): string {
  try {
    const json = JSON.stringify({ ...state, toast: null, startMenuOpen: false });
    return btoa(unescape(encodeURIComponent(json)));
  } catch {
    return '';
  }
}

export function importSaveString(str: string): Partial<GameState> | null {
  try {
    const json = decodeURIComponent(escape(atob(str.trim())));
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as Partial<GameState>;
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}
