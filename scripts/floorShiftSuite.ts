import assert from 'node:assert/strict';
import {
  commandFloorShift,
  floorShiftCommandCost,
  newFloorShift,
  restoreFloorShift,
  tickFloorShift,
  type FloorShiftState,
  type FloorStationId,
} from '../src/game/floorShift';

function power(s: FloorShiftState, stationId: FloorStationId, powered: boolean): FloorShiftState {
  return commandFloorShift(s, { type: 'allocatePower', stationId, powered });
}
function stage(s: FloorShiftState, lotId: string, stationId: FloorStationId): FloorShiftState {
  return commandFloorShift(s, { type: 'processLot', lotId, stationId });
}
function runThreeLots(seed: string, overclock: boolean): FloorShiftState {
  let s = newFloorShift(seed);
  if (overclock) s = power(s, 'dispatch', true);
  // Same lots and same number of deliveries; the choice is power risk vs. quality/time.
  for (const id of ['lot-1', 'lot-2', 'lot-3']) {
    s = stage(s, id, 'press');
    s = stage(s, id, 'pack');
    if (!overclock) {
      s = power(s, 'press', false);
      s = power(s, 'dispatch', true);
    }
    s = stage(s, id, 'dispatch');
    if (!overclock) {
      s = power(s, 'dispatch', false);
      s = power(s, 'press', true);
    }
  }
  return s;
}

// Same seed means the same suppliers, products, base grades and rival score.
{
  const a = newFloorShift('FACTORY-FLOOR-01');
  const b = newFloorShift('FACTORY-FLOOR-01');
  assert.deepEqual(a, b, 'seeded opening is reproducible');
  assert.notDeepEqual(a.lots.map(l => [l.product, l.origin, l.quality]), newFloorShift('FACTORY-FLOOR-02').lots.map(l => [l.product, l.origin, l.quality]));
  assert.equal(a.durationSeconds, 300);
  assert.equal(a.power.capacity, 2);
}

// A single press choice immediately changes stage, trace, quality and visible time.
{
  const start = newFloorShift('PRESS-ONE-TAP');
  const before = JSON.stringify(start);
  const s = stage(start, 'lot-1', 'press');
  assert.equal(start.lots[0].stage, 'raw', 'the command did not mutate the caller-owned save');
  assert.equal(JSON.stringify(start), before);
  assert.equal(s.lots[0].stage, 'pressed');
  assert.equal(s.lots[0].trace.length, 1);
  assert.equal(s.elapsedSeconds, floorShiftCommandCost({ type: 'processLot', lotId: 'lot-1', stationId: 'press' }));
  assert(s.events.some(e => e.lotId === 'lot-1' && e.message.includes('complete')));
}

// Provenance starts with its own freshness baseline and that baseline persists.
{
  let seed = 'BASELINE-PERSIST';
  let start = newFloorShift(seed);
  for (let i = 0; i < 300 && !start.lots.some(lot => lot.origin === 'Mall Kiosk Surplus'); i++) {
    seed = `BASELINE-PERSIST-${i}`;
    start = newFloorShift(seed);
  }
  const kiosk = start.lots.find(lot => lot.origin === 'Mall Kiosk Surplus');
  assert(kiosk, 'bounded seed search finds the low-freshness supplier');
  assert.equal(kiosk.sourceRisk, 2);
  assert.equal(kiosk.freshnessAtArrival, 78);
  let s = start;
  let remaining = kiosk.arrivalAtSeconds + 10;
  while (remaining > 0) {
    const dt = Math.min(30, remaining);
    s = tickFloorShift(s, dt);
    remaining -= dt;
  }
  assert.equal(s.lots.find(lot => lot.id === kiosk.id)!.freshness, 75.2);
}

// Safe power management and a short overclock are both legal, with materially different output.
{
  const safe = runThreeLots('DECISION-2', false);
  const rush = runThreeLots('DECISION-2', true);
  assert.equal(safe.delivered, 3);
  assert.equal(rush.delivered, 3);
  assert(safe.cleanDelivered >= 2 && rush.cleanDelivered >= 2, 'both are viable playstyles');
  assert.notEqual(safe.score, rush.score, 'quality/time decision changes real score on the same lots');
  assert.notEqual(safe.elapsedSeconds, rush.elapsedSeconds, 'power routing changes when the rival can catch up');
  assert(safe.lots.slice(0, 3).every(lot => lot.stage === 'delivered'));
  assert(rush.power.risk > 0 && safe.power.risk === 0);
}

// The player can bank the shift early; the result carries a real rival comparison and lost upside.
{
  const s = commandFloorShift(runThreeLots('CASHOUT-DEBRIEF', true), { type: 'clockOut' });
  assert.equal(s.status, 'complete');
  assert.equal(s.result?.closeReason, 'cashout');
  assert.equal(s.result?.closedAtSeconds, s.elapsedSeconds);
  assert(s.result?.detail.includes('remaining lots'));
  assert(s.score >= s.rival.score, 'cashout outcome is decided by the actual rival score');
  assert.equal(restoreFloorShift(JSON.parse(JSON.stringify(s))).result?.closeReason, 'cashout');
  assert.equal(commandFloorShift(s, { type: 'clockOut' }), s, 'terminal state is immutable');
}

// A five-minute hold is not idle: fresh lots, rival trucks and spoilage continue to resolve.
{
  let s = runThreeLots('HOLD-THROUGH', true);
  s = tickFloorShift(s, 30);
  s = tickFloorShift(s, 30);
  s = tickFloorShift(s, 30);
  assert(s.rival.delivered >= 1, 'rival truck arrives during the hold');
  assert(s.lots.some(lot => lot.arrivalAtSeconds > 0 && lot.freshness < 100), 'late lots have their own freshness clock');
  while (s.status === 'running') s = tickFloorShift(s, 30);
  assert.equal(s.elapsedSeconds, 300);
  assert.equal(s.result?.closeReason, 'timeout');
  assert.equal(restoreFloorShift(JSON.parse(JSON.stringify(s))).result?.closeReason, 'timeout');
}

// Safety interlock: a mid-cycle trip cancels the current stage and any dispatch payout.
{
  const raw = JSON.parse(JSON.stringify(newFloorShift('BREAKER-INTERLOCK')));
  raw.power.allocated = 3;
  raw.power.risk = 96;
  raw.stations.find((x: { id: string }) => x.id === 'dispatch').powered = true;
  const start = restoreFloorShift(raw);
  const s = stage(start, 'lot-1', 'press');
  assert(s.power.breakerTripped);
  assert.equal(s.lots[0].stage, 'raw', 'interrupted press is not credited');
  assert.equal(s.delivered, 0);
  assert(s.events.some(e => e.message.includes('interrupted by the breaker')));
  const reset = commandFloorShift(s, { type: 'resetBreaker' });
  assert(!reset.power.breakerTripped);
  assert.equal(reset.lots[0].stage, 'raw');
}

// Jam and one-tap recovery give a measurable comeback without losing the run.
{
  const raw = JSON.parse(JSON.stringify(newFloorShift('REPAIR-ONE-TAP')));
  raw.stations.find((x: { id: string }) => x.id === 'press').wear = 70;
  const start = restoreFloorShift(raw);
  const jammed = stage(start, 'lot-1', 'press');
  assert.equal(jammed.lots[0].stage, 'pressed', 'the operation that crosses the jam threshold completes');
  assert(jammed.stations[0].damaged);
  const blocked = stage(jammed, 'lot-2', 'press');
  assert.equal(blocked, jammed, 'damaged press refuses the next action');
  const repaired = commandFloorShift(jammed, { type: 'repair', stationId: 'press' });
  assert(!repaired.stations[0].damaged);
  assert.equal(repaired.stations[0].wear, 18);
  assert.equal(repaired.repairsUsed, 1);
  assert.equal(repaired.comebacks, 1);
  assert.equal(repaired.elapsedSeconds, jammed.elapsedSeconds + 8);
}

// Strict restore rejects corrupt/version-skewed data instead of silently generating a new run.
{
  assert.throws(() => restoreFloorShift(null), /Unsupported or malformed/);
  const raw = JSON.parse(JSON.stringify(newFloorShift('BAD-SAVE')));
  raw.version = 99;
  assert.throws(() => restoreFloorShift(raw), /Unsupported or malformed/);
  const invalid = JSON.parse(JSON.stringify(newFloorShift('BAD-COUNTERS')));
  invalid.delivered = 1;
  assert.throws(() => restoreFloorShift(invalid), /Inconsistent shift counters/);
}

// Wall-clock/panel glitches cannot jump or mutate a closed run.
{
  const start = newFloorShift('DT-CLAMP');
  const jump = tickFloorShift(start, 99);
  assert.equal(jump.elapsedSeconds, 30, 'one frame is bounded to 30 sim seconds');
  assert.equal(start.elapsedSeconds, 0);
  assert.equal(tickFloorShift(jump, Number.NaN).elapsedSeconds, 30);
}

console.log('✓ Floor shift deterministic, touch-first loop, score, safety and restore suite passed');

// Pulling a switch on the last second must also close the shift before it is saved.
{
  let s = newFloorShift('FINAL-SWITCH');
  for (let i=0;i<9;i++) s=tickFloorShift(s,30);
  s=tickFloorShift(s,29);
  s=commandFloorShift(s,{type:'allocatePower',stationId:'press',powered:false});
  assert.equal(s.elapsedSeconds,300);
  assert.equal(s.result?.closeReason,'timeout');
  assert.deepEqual(restoreFloorShift(JSON.parse(JSON.stringify(s))),s);
}
