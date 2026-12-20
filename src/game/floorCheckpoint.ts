import { newFloorShift, restoreFloorShift, type FloorShiftState } from './floorShift';

// The five-minute game never reads/writes the career, cursed shift, or their active slot.
export const FLOOR_SLOT = 'slop_factory_livefloor_v1';
type WriteResult = 'saved' | 'elsewhere' | 'unavailable';

export function newTicketSeed(): string {
  const n = new Uint32Array(2);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(n);
  else { n[0] = Date.now() >>> 0; n[1] = (Math.random() * 0x100000000) >>> 0; }
  return Array.from(n, v => v.toString(36)).join('-');
}

export function openFloorCheckpoint(): { state: FloorShiftState; raw: string | null; issue: 'damaged' | 'unavailable' | null } {
  const fresh = () => newFloorShift(newTicketSeed());
  let raw: string | null = null;
  try { raw = window.localStorage.getItem(FLOOR_SLOT); }
  catch { return {state: fresh(), raw: null, issue: 'unavailable'}; }
  if (raw !== null) {
    try {
      if (raw.length > 512_000) throw new Error('Oversized floor checkpoint');
      const state = restoreFloorShift(JSON.parse(raw));
      if (!state) throw new Error('Invalid floor checkpoint');
      return {state, raw, issue: null};
    } catch { return {state: fresh(), raw, issue: 'damaged'}; }
  }
  return {state: fresh(), raw: null, issue: null};
}

// Optimistic compare before write: an older browser tab must not roll back a newer shift.
export function commitFloorCheckpoint(state: FloorShiftState, previous: string | null): {result: WriteResult; raw: string | null} {
  try {
    const latest = window.localStorage.getItem(FLOOR_SLOT);
    if (latest !== previous) return {result: 'elsewhere', raw: previous};
    const raw = JSON.stringify(state);
    if (raw !== previous) window.localStorage.setItem(FLOOR_SLOT, raw);
    return {result: 'saved', raw};
  } catch { return {result: 'unavailable', raw: previous}; }
}
