import { hashSeed, nextRand } from './rng';

/**
 * A compact, deterministic five-minute floor-management run.
 *
 * This module is deliberately pure: it never reads or writes localStorage, the
 * main tycoon save, timers, audio, or browser globals. The caller owns the
 * clock and persistence boundary. Every control is a single command, so the
 * loop does not depend on repeated tapping or a held mouse button.
 */
export type FloorStationId = 'press' | 'pack' | 'dispatch';
export type FloorLotStage = 'raw' | 'pressed' | 'packed' | 'delivered' | 'spoiled';
export type FloorShiftStatus = 'running' | 'complete';
export type FloorShiftEventKind = 'info' | 'warning' | 'success' | 'danger';

export interface FloorShiftTraceEntry {
  stationId: FloorStationId;
  atSeconds: number;
  qualityDelta: number;
}

export interface FloorShiftLot {
  id: string;
  product: string;
  origin: string;
  originDetail: string;
  sourceRisk: 0 | 1 | 2;
  arrivalAtSeconds: number;
  freshnessAtArrival: number;
  freshness: number;
  quality: number;
  stage: FloorLotStage;
  trace: FloorShiftTraceEntry[];
}

export interface FloorShiftStation {
  id: FloorStationId;
  label: string;
  powered: boolean;
  wear: number;
  damaged: boolean;
}

export interface FloorShiftEvent {
  id: number;
  atSeconds: number;
  kind: FloorShiftEventKind;
  message: string;
  lotId?: string;
}

export interface FloorShiftResult {
  kind: 'win' | 'partial' | 'loss';
  headline: string;
  detail: string;
  closedAtSeconds: number;
  closeReason: 'cashout' | 'timeout';
}

export interface FloorShiftState {
  version: 1;
  seed: string;
  elapsedSeconds: number;
  durationSeconds: 300;
  status: FloorShiftStatus;
  power: {
    capacity: 2;
    allocated: number;
    risk: number;
    breakerTripped: boolean;
  };
  stations: FloorShiftStation[];
  lots: FloorShiftLot[];
  rival: {
    name: string;
    delivered: number;
    target: number;
    nextDeliveryAtSeconds: number;
    score: number;
  };
  targetDeliveries: number;
  delivered: number;
  cleanDelivered: number;
  spoiled: number;
  score: number;
  repairsUsed: number;
  comebacks: number;
  operationsCount: number;
  events: FloorShiftEvent[];
  result?: FloorShiftResult;
}

export type FloorShiftCommand =
  | { type: 'allocatePower'; stationId: FloorStationId; powered: boolean }
  | { type: 'processLot'; lotId: string; stationId: FloorStationId }
  | { type: 'repair'; stationId: FloorStationId }
  | { type: 'resetBreaker' }
  | { type: 'clockOut' };

const STATIONS: readonly { id: FloorStationId; label: string }[] = [
  { id: 'press', label: 'Meme press' },
  { id: 'pack', label: 'Pack & quality' },
  { id: 'dispatch', label: 'Dispatch dock' },
];
const PRODUCTS = [
  'Doomscroll Deluxe', 'Reply-Guy Sampler', 'Goblin Mode Minis', 'The Ratio Pack',
  'Cringe-Free Starter Kit', 'Certified Banger Batch', 'Brainrot Variety Box',
  'Unpaid Intern Classics',
] as const;
const ORIGINS = [
  { name: 'Patchbay Print Co.', detail: 'Local ink · same-day pickup', risk: 0 as const, freshness: 100 },
  { name: 'Gremlin Press, Dock 4', detail: 'Rush paper · slightly cursed', risk: 2 as const, freshness: 94 },
  { name: 'North Loop Meme Supply', detail: 'Recycled stock · clean provenance', risk: 0 as const, freshness: 100 },
  { name: 'Viral Valley Co-op', detail: 'Small-batch blanks · fair-trade pixels', risk: 1 as const, freshness: 100 },
  { name: 'Reply Guy Wholesale', detail: 'Bulk stock · inspect the lot before shipping', risk: 2 as const, freshness: 96 },
  { name: 'Mall Kiosk Surplus', detail: 'Overstock · short freshness window', risk: 2 as const, freshness: 78 },
] as const;
const LOT_ARRIVALS = [0, 0, 24, 52, 86, 122, 160, 198] as const;
const MAX_EVENTS = 18;
const STATION_JAM_AT = 76;
const FRESHNESS_DECAY_PER_SECOND = 0.28;
const SHIFT_TARGET = 3;

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}
function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}
function validStationId(v: unknown): v is FloorStationId {
  return v === 'press' || v === 'pack' || v === 'dispatch';
}
function getStation(s: FloorShiftState, id: FloorStationId): FloorShiftStation {
  return s.stations.find(station => station.id === id)!;
}
function emit(s: FloorShiftState, kind: FloorShiftEventKind, message: string, lotId?: string): void {
  const id = s.events.length ? s.events[s.events.length - 1].id + 1 : 1;
  s.events.push({ id, atSeconds: Math.round(s.elapsedSeconds), kind, message, ...(lotId ? { lotId } : {}) });
  if (s.events.length > MAX_EVENTS) s.events.splice(0, s.events.length - MAX_EVENTS);
}
function cloneState(s: FloorShiftState): FloorShiftState {
  return {
    ...s,
    power: { ...s.power },
    stations: s.stations.map(station => ({ ...station })),
    lots: s.lots.map(lot => ({ ...lot, trace: lot.trace.map(entry => ({ ...entry })) })),
    rival: { ...s.rival },
    events: s.events.map(event => ({ ...event })),
    ...(s.result ? { result: { ...s.result } } : {}),
  };
}
function syncPower(s: FloorShiftState): void {
  s.power.allocated = s.stations.reduce((sum, station) => sum + Number(station.powered), 0);
}

export function newFloorShift(seed: string): FloorShiftState {
  const safeSeed = typeof seed === 'string' && seed.trim() ? seed.slice(0, 120) : 'slop-floor-default';
  const rng = { rngState: hashSeed(safeSeed) };
  const lots: FloorShiftLot[] = LOT_ARRIVALS.map((arrivalAtSeconds, index) => {
    const origin = ORIGINS[Math.floor(nextRand(rng) * ORIGINS.length)];
    const product = PRODUCTS[Math.floor(nextRand(rng) * PRODUCTS.length)];
    const originFreshness = origin.freshness;
    const qualityFloor = origin.risk === 0 ? 88 : origin.risk === 1 ? 77 : 65;
    return {
      id: `lot-${index + 1}`,
      product,
      origin: origin.name,
      originDetail: origin.detail,
      sourceRisk: origin.risk,
      arrivalAtSeconds,
      freshnessAtArrival: originFreshness,
      freshness: arrivalAtSeconds === 0 ? originFreshness : 100,
      quality: clamp(Math.round(qualityFloor + nextRand(rng) * 12), 0, 100),
      stage: 'raw',
      trace: [],
    };
  });
  const s: FloorShiftState = {
    version: 1,
    seed: safeSeed,
    elapsedSeconds: 0,
    durationSeconds: 300,
    status: 'running',
    power: { capacity: 2, allocated: 2, risk: 0, breakerTripped: false },
    stations: [
      { id: 'press', label: STATIONS[0].label, powered: true, wear: 0, damaged: false },
      { id: 'pack', label: STATIONS[1].label, powered: true, wear: 0, damaged: false },
      { id: 'dispatch', label: STATIONS[2].label, powered: false, wear: 0, damaged: false },
    ],
    lots,
    rival: { name: 'Clout Cartel', delivered: 0, target: 3, nextDeliveryAtSeconds: 80, score: 0 },
    targetDeliveries: SHIFT_TARGET,
    delivered: 0,
    cleanDelivered: 0,
    spoiled: 0,
    score: 0,
    repairsUsed: 0,
    comebacks: 0,
    operationsCount: 0,
    events: [],
  };
  emit(s, 'info', 'Five minutes on the floor. Pick your power lane, ship three clean lots, and beat Clout Cartel.');
  emit(s, 'info', 'Press → pack → dispatch. Provenance and freshness travel with every lot.');
  return s;
}

function finish(s: FloorShiftState, closeReason: 'cashout' | 'timeout'): void {
  if (s.status !== 'running' || (closeReason === 'timeout' && s.elapsedSeconds < s.durationSeconds)) return;
  s.status = 'complete';
  const average = s.delivered ? s.score / Math.max(1, s.delivered) : 0;
  const qualified = s.delivered >= s.targetDeliveries && s.cleanDelivered >= 2 && average >= 65;
  const ahead = s.score >= s.rival.score;
  if (qualified && ahead) {
    s.result = { kind: 'win', headline: closeReason === 'cashout' ? 'Banked the shift.' : 'The floor shipped.', detail: `${s.delivered} lots out, ${s.cleanDelivered} clean. Ahead of ${s.rival.name} ${s.score}–${s.rival.score}.${cashoutTradeoff(s)}`, closedAtSeconds: s.elapsedSeconds, closeReason };
    emit(s, 'success', closeReason === 'cashout' ? 'You banked the lead before the next rival truck.' : 'Shift closed: the floor beat the brief.');
  } else if (s.delivered >= 2) {
    s.result = { kind: 'partial', headline: closeReason === 'cashout' ? 'Banked a partial.' : 'Not pretty. Still shipped.', detail: `${s.delivered} lots out, ${s.cleanDelivered} clean. Score ${s.score}–${s.rival.score} vs. ${s.rival.name}.${closeReason === 'cashout' ? cashoutTradeoff(s) : ' Fix the bottleneck and run it back.'}`, closedAtSeconds: s.elapsedSeconds, closeReason };
    emit(s, 'warning', closeReason === 'cashout' ? 'Partial shift banked. The rival race is over.' : 'Shift closed: partial shipment. The comeback path stayed open.');
  } else {
    s.result = { kind: 'loss', headline: 'The floor missed its truck.', detail: `${s.delivered} lots shipped. Score ${s.score}–${s.rival.score} vs. ${s.rival.name}. Check power, freshness, and the press-to-dock handoff.${closeReason === 'cashout' ? cashoutTradeoff(s) : ''}`, closedAtSeconds: s.elapsedSeconds, closeReason };
    emit(s, 'danger', closeReason === 'cashout' ? 'You closed before the target; the shift was banked as a loss.' : 'Shift closed: too few lots made the truck.');
  }
}

function cashoutTradeoff(s: FloorShiftState): string {
  const remaining = s.lots.filter(lot => lot.stage !== 'delivered' && lot.stage !== 'spoiled').length;
  const trucks = Math.max(0, s.rival.target - s.rival.delivered);
  return ` Banked at ${Math.round(s.elapsedSeconds)}s; ${remaining} remaining lots and ${trucks} rival checkpoints left on the table.`;
}

/** Human-visible simulated seconds consumed by a command, for button labels/previews. */
export function floorShiftCommandCost(cmd: FloorShiftCommand): number {
  if (cmd.type === 'allocatePower') return 3;
  if (cmd.type === 'processLot') return processingSeconds(cmd.stationId);
  if (cmd.type === 'repair') return 8;
  if (cmd.type === 'resetBreaker') return 4;
  return 0;
}

/** Advance the caller-owned shift clock. dt is clamped to avoid accidental jumps. */
export function tickFloorShift(state: FloorShiftState, dtSeconds: number): FloorShiftState {
  const s = cloneState(state);
  if (s.status !== 'running' || !Number.isFinite(dtSeconds) || dtSeconds <= 0) return s;
  advanceState(s, Math.min(30, dtSeconds), true);
  return s;
}

function advanceState(s: FloorShiftState, dtSeconds: number, closeAtEnd: boolean): void {
  if (s.status !== 'running' || !Number.isFinite(dtSeconds) || dtSeconds <= 0) return;
  const dt = dtSeconds;
  const next = Math.min(s.durationSeconds, s.elapsedSeconds + dt);
  let cursor = s.elapsedSeconds;
  // Resolve scheduled events at their exact boundary so a long frame is deterministic.
  while (s.rival.delivered < s.rival.target && s.rival.nextDeliveryAtSeconds <= next) {
    const delta = s.rival.nextDeliveryAtSeconds - cursor;
    updatePowerRisk(s, delta);
    cursor = s.rival.nextDeliveryAtSeconds;
    s.elapsedSeconds = cursor;
    s.rival.delivered += 1;
    s.rival.score += 70 + Math.round(nextRand({ rngState: hashSeed(`${s.seed}:rival:${s.rival.delivered}`) }) * 15);
    emit(s, 'warning', `${s.rival.name} got a truck out (${s.rival.delivered}/${s.rival.target}).`);
    s.rival.nextDeliveryAtSeconds = s.rival.delivered < s.rival.target ? 80 + s.rival.delivered * 82 : s.durationSeconds + 1;
  }
  updatePowerRisk(s, next - cursor);
  s.elapsedSeconds = next;
  for (const lot of s.lots) {
    if (lot.stage === 'delivered' || lot.stage === 'spoiled' || lot.arrivalAtSeconds > s.elapsedSeconds) continue;
    lot.freshness = clamp(lot.freshnessAtArrival - Math.max(0, s.elapsedSeconds - lot.arrivalAtSeconds) * FRESHNESS_DECAY_PER_SECOND, 0, 100);
    if (lot.freshness <= 10) {
      lot.stage = 'spoiled';
      s.spoiled += 1;
      emit(s, 'danger', `${lot.product} went stale at the dock. Provenance kept; this lot is closed.`, lot.id);
    }
  }
  if (closeAtEnd && s.elapsedSeconds >= s.durationSeconds) finish(s, 'timeout');
}

function updatePowerRisk(s: FloorShiftState, dt: number): void {
  if (dt <= 0 || s.status !== 'running') return;
  const extra = Math.max(0, s.power.allocated - s.power.capacity);
  const oldRisk = s.power.risk;
  s.power.risk = clamp(s.power.risk + dt * (extra ? 1.05 * extra : -0.72), 0, 100);
  if (extra && oldRisk < 40 && s.power.risk >= 40) emit(s, 'warning', 'Breaker risk is climbing. Shed one station before the floor loses power.');
  if (extra && oldRisk < 75 && s.power.risk >= 75) emit(s, 'danger', 'Breaker is close to tripping. One-tap recovery is still available.');
  if (s.power.risk >= 100 && !s.power.breakerTripped) {
    s.power.breakerTripped = true;
    // Shed dispatch first, then pack, leaving the press on whenever possible.
    for (const id of ['dispatch', 'pack', 'press'] as const) {
      if (s.power.allocated <= s.power.capacity) break;
      const station = getStation(s, id);
      if (station.powered) station.powered = false;
      syncPower(s);
    }
    emit(s, 'danger', 'Breaker tripped. Dispatch/pack were shed safely; reset it once, then keep the surviving line moving.');
  }
}

function requiredStage(stationId: FloorStationId): FloorLotStage {
  return stationId === 'press' ? 'raw' : stationId === 'pack' ? 'pressed' : 'packed';
}
function nextStage(stationId: FloorStationId): FloorLotStage {
  return stationId === 'press' ? 'pressed' : stationId === 'pack' ? 'packed' : 'delivered';
}
function processingSeconds(stationId: FloorStationId): number {
  return stationId === 'press' ? 8 : stationId === 'pack' ? 6 : 4;
}

/** Apply exactly one one-shot, no-hold floor command. Invalid commands are no-ops. */
export function commandFloorShift(state: FloorShiftState, cmd: FloorShiftCommand): FloorShiftState {
  if (state.status !== 'running') return state;
  const s = cloneState(state);
  if (cmd.type === 'allocatePower') {
    if (!validStationId(cmd.stationId) || typeof cmd.powered !== 'boolean') return state;
    const station = getStation(s, cmd.stationId);
    if (station.powered === cmd.powered) return state;
    station.powered = cmd.powered;
    syncPower(s);
    advanceState(s, floorShiftCommandCost(cmd), false);
    emit(s, 'info', `${station.label} ${cmd.powered ? 'powered on' : 'powered down'} · 3s. ${s.power.allocated}/${s.power.capacity} circuits in use.`);
    if (s.power.allocated > s.power.capacity) emit(s, 'warning', 'Overclocking the floor is allowed, but breaker risk will build until you shed a station.');
    if (s.power.allocated <= s.power.capacity) s.power.risk = Math.max(0, s.power.risk - 8);
    finish(s, 'timeout');
    return s;
  }
  if (cmd.type === 'resetBreaker') {
    if (!s.power.breakerTripped) return state;
    s.power.breakerTripped = false;
    s.power.risk = Math.min(45, s.power.risk);
    advanceState(s, floorShiftCommandCost(cmd), false);
    emit(s, 'success', 'Breaker reset · 4s. Your remaining powered stations are safe to run.');
    finish(s, 'timeout');
    return s;
  }
  if (cmd.type === 'repair') {
    if (!validStationId(cmd.stationId)) return state;
    const station = getStation(s, cmd.stationId);
    if (!station.damaged && station.wear < STATION_JAM_AT) return state;
    station.wear = 18;
    station.damaged = false;
    advanceState(s, floorShiftCommandCost(cmd), false);
    s.repairsUsed += 1;
    s.comebacks += 1;
    emit(s, 'success', `${station.label} is back online. You lost eight seconds, not the whole shift.`);
    finish(s, 'timeout');
    return s;
  }
  if (cmd.type === 'processLot') {
    if (!validStationId(cmd.stationId) || typeof cmd.lotId !== 'string') return state;
    const station = getStation(s, cmd.stationId);
    const lot = s.lots.find(item => item.id === cmd.lotId);
    if (!lot || lot.stage !== requiredStage(cmd.stationId) || lot.arrivalAtSeconds > s.elapsedSeconds || lot.freshness <= 10) return state;
    if (!station.powered || station.damaged || s.power.breakerTripped) return state;
    const stageBeforeOperation = lot.stage;
    const actionCost = processingSeconds(cmd.stationId);
    advanceState(s, actionCost, false);
    const activeLot = s.lots.find(item => item.id === cmd.lotId)!;
    if (activeLot.stage === 'spoiled') { finish(s, 'timeout'); return s; }
    const currentStation = getStation(s, cmd.stationId);
    if (s.power.breakerTripped || !currentStation.powered || currentStation.damaged) {
      // The safety interlock cancels a job that trips mid-cycle. The time and
      // freshness still pass, but the player gets no stage credit or payout.
      activeLot.stage = stageBeforeOperation;
      emit(s, 'danger', `${currentStation.label} job interrupted by the breaker. The lot stayed at its prior stage; reset and requeue it.`, activeLot.id);
      finish(s, 'timeout');
      return s;
    }
    const wearPenalty = currentStation.wear >= 50 ? 3 : currentStation.wear >= 30 ? 1 : 0;
    let delta = cmd.stationId === 'press'
      ? (lot.freshness >= 75 ? 5 : lot.freshness >= 50 ? 2 : lot.freshness >= 25 ? -3 : -8) - wearPenalty
      : cmd.stationId === 'pack'
        ? (lot.freshness >= 50 ? 3 : -5) - wearPenalty
        : (lot.quality >= 68 ? 2 : -3) - wearPenalty;
    delta -= activeLot.sourceRisk * (cmd.stationId === 'dispatch' ? 1 : 2);
    if (s.power.allocated > s.power.capacity) delta -= 2;
    delta = Math.round(delta);
    activeLot.quality = clamp(activeLot.quality + delta, 0, 100);
    activeLot.stage = nextStage(cmd.stationId);
    activeLot.trace.push({ stationId: cmd.stationId, atSeconds: Math.round(s.elapsedSeconds), qualityDelta: delta });
    if (activeLot.trace.length > 8) activeLot.trace.shift();
    currentStation.wear = clamp(currentStation.wear + (s.power.allocated > s.power.capacity ? 18 : 14), 0, 100);
    s.operationsCount += 1;
    if (currentStation.wear >= STATION_JAM_AT) {
      currentStation.damaged = true;
      emit(s, 'danger', `${currentStation.label} jammed. A single repair restores it; the rest of your shift is still live.`, activeLot.id);
    }
    if (cmd.stationId === 'dispatch') {
      s.delivered += 1;
      if (activeLot.quality >= 70) s.cleanDelivered += 1;
      const speedBonus = Math.max(0, Math.round((activeLot.arrivalAtSeconds + 150 - s.elapsedSeconds) / 10));
      const lotScore = activeLot.quality + speedBonus;
      s.score += lotScore;
      emit(s, activeLot.quality >= 70 ? 'success' : 'warning', `${activeLot.product} shipped at ${Math.round(activeLot.quality)} quality · +${lotScore} shift points.`, activeLot.id);
    } else {
      emit(s, 'info', `${activeLot.product}: ${currentStation.label} complete (${delta >= 0 ? '+' : ''}${delta} quality).`, activeLot.id);
    }
    finish(s, 'timeout');
    return s;
  }
  if (cmd.type === 'clockOut') {
    if (s.delivered < 1) return state;
    finish(s, 'cashout');
    return s;
  }
  return state;
}

/** Strictly validate a serialized FloorShiftState; never silently start a replacement run. */
export function restoreFloorShift(raw: unknown): FloorShiftState {
  if (!isRecord(raw) || raw.version !== 1 || typeof raw.seed !== 'string' || !raw.seed || raw.durationSeconds !== 300) {
    throw new RangeError('Unsupported or malformed floor shift save.');
  }
  const n = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
  const text = (v: unknown, max = 120): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;
  const stage = (v: unknown): v is FloorLotStage => v === 'raw' || v === 'pressed' || v === 'packed' || v === 'delivered' || v === 'spoiled';
  const kind = (v: unknown): v is FloorShiftEventKind => v === 'info' || v === 'warning' || v === 'success' || v === 'danger';
  const status = (v: unknown): v is FloorShiftStatus => v === 'running' || v === 'complete';
  if (!n(raw.elapsedSeconds, 0, 300) || !status(raw.status) || !Array.isArray(raw.stations) || raw.stations.length !== 3 || !Array.isArray(raw.lots) || raw.lots.length !== LOT_ARRIVALS.length || !isRecord(raw.power) || !isRecord(raw.rival) || !Array.isArray(raw.events) || raw.events.length > MAX_EVENTS) {
    throw new RangeError('Malformed floor shift state.');
  }
  if (raw.power.capacity !== 2 || !n(raw.power.allocated, 0, 3) || !n(raw.power.risk, 0, 100) || typeof raw.power.breakerTripped !== 'boolean') throw new RangeError('Malformed power state.');
  const stations = raw.stations.map(value => {
    if (!isRecord(value) || !validStationId(value.id) || !text(value.label, 48) || typeof value.powered !== 'boolean' || !n(value.wear, 0, 100) || typeof value.damaged !== 'boolean') throw new RangeError('Malformed station state.');
    return { id: value.id, label: value.label, powered: value.powered, wear: value.wear, damaged: value.damaged };
  });
  if (new Set(stations.map(st => st.id)).size !== 3 || stations.some((st, i) => st.id !== STATIONS[i].id) || stations.reduce((sum, st) => sum + Number(st.powered), 0) !== raw.power.allocated) throw new RangeError('Inconsistent station power allocation.');
  const lots = raw.lots.map(value => {
    if (!isRecord(value) || !text(value.id, 40) || !text(value.product, 80) || !text(value.origin, 80) || !text(value.originDetail, 120) || !n(value.sourceRisk, 0, 2) || !n(value.arrivalAtSeconds, 0, 300) || !n(value.freshnessAtArrival, 0, 100) || !n(value.freshness, 0, 100) || !n(value.quality, 0, 100) || !stage(value.stage) || !Array.isArray(value.trace) || value.trace.length > 8) throw new RangeError('Malformed lot state.');
    const trace = value.trace.map(entry => {
      if (!isRecord(entry) || !validStationId(entry.stationId) || !n(entry.atSeconds, 0, 300) || !n(entry.qualityDelta, -100, 100)) throw new RangeError('Malformed lot trace.');
      return { stationId: entry.stationId, atSeconds: entry.atSeconds, qualityDelta: entry.qualityDelta };
    });
    return { id: value.id, product: value.product, origin: value.origin, originDetail: value.originDetail, sourceRisk: value.sourceRisk as 0 | 1 | 2, arrivalAtSeconds: value.arrivalAtSeconds, freshnessAtArrival: value.freshnessAtArrival, freshness: value.freshness, quality: value.quality, stage: value.stage, trace };
  });
  if (new Set(lots.map(lot => lot.id)).size !== lots.length) throw new RangeError('Duplicate lot id.');
  if (!text(raw.rival.name, 80) || !n(raw.rival.delivered, 0, 3) || raw.rival.target !== 3 || !n(raw.rival.nextDeliveryAtSeconds, 80, 301) || !n(raw.rival.score, 0, 1000)) throw new RangeError('Malformed rival state.');
  for (const key of ['targetDeliveries', 'delivered', 'cleanDelivered', 'spoiled', 'score', 'repairsUsed', 'comebacks', 'operationsCount'] as const) {
    const max = key === 'targetDeliveries' ? 3 : key === 'score' ? 10_000 : 100;
    if (!n(raw[key], 0, max)) throw new RangeError(`Malformed shift metric: ${key}.`);
  }
  const delivered = raw.delivered as number;
  const cleanDelivered = raw.cleanDelivered as number;
  const spoiled = raw.spoiled as number;
  const score = raw.score as number;
  const repairsUsed = raw.repairsUsed as number;
  const comebacks = raw.comebacks as number;
  const operationsCount = raw.operationsCount as number;
  const elapsedSeconds = raw.elapsedSeconds as number;
  if (raw.targetDeliveries !== SHIFT_TARGET || delivered !== lots.filter(lot => lot.stage === 'delivered').length || spoiled !== lots.filter(lot => lot.stage === 'spoiled').length || cleanDelivered > delivered) {
    throw new RangeError('Inconsistent shift counters.');
  }
  const events = raw.events.map(value => {
    if (!isRecord(value) || !n(value.id, 1, Number.MAX_SAFE_INTEGER) || !n(value.atSeconds, 0, 300) || !kind(value.kind) || !text(value.message, 240) || (value.lotId !== undefined && !text(value.lotId, 40))) throw new RangeError('Malformed event log.');
    return { id: value.id, atSeconds: value.atSeconds, kind: value.kind, message: value.message, ...(value.lotId ? { lotId: value.lotId } : {}) };
  });
  let result: FloorShiftResult | undefined;
  if (raw.result !== undefined) {
    if (!isRecord(raw.result) || (raw.result.kind !== 'win' && raw.result.kind !== 'partial' && raw.result.kind !== 'loss') || !text(raw.result.headline, 100) || !text(raw.result.detail, 240) || !n(raw.result.closedAtSeconds, 0, 300) || (raw.result.closeReason !== 'cashout' && raw.result.closeReason !== 'timeout')) throw new RangeError('Malformed shift result.');
    result = { kind: raw.result.kind, headline: raw.result.headline, detail: raw.result.detail, closedAtSeconds: raw.result.closedAtSeconds, closeReason: raw.result.closeReason };
  }
  if ((raw.status === 'complete') !== !!result || (raw.status === 'complete' && result!.closedAtSeconds !== elapsedSeconds) || (raw.status === 'complete' && result!.closeReason === 'timeout' && elapsedSeconds !== 300) || (raw.status === 'complete' && result!.closeReason === 'cashout' && elapsedSeconds >= 300) || (raw.status === 'running' && elapsedSeconds >= 300)) throw new RangeError('Inconsistent shift outcome.');
  return {
    version: 1, seed: raw.seed.slice(0, 120), elapsedSeconds, durationSeconds: 300,
    status: raw.status,
    power: { capacity: 2, allocated: raw.power.allocated, risk: raw.power.risk, breakerTripped: raw.power.breakerTripped },
    stations, lots,
    rival: { name: raw.rival.name, delivered: raw.rival.delivered, target: 3, nextDeliveryAtSeconds: raw.rival.nextDeliveryAtSeconds, score: raw.rival.score },
    targetDeliveries: 3, delivered, cleanDelivered, spoiled,
    score, repairsUsed, comebacks, operationsCount,
    events, ...(result ? { result } : {}),
  };
}
