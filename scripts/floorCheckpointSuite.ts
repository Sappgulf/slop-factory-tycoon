import assert from 'node:assert/strict';
import { commitFloorCheckpoint, FLOOR_SLOT, openFloorCheckpoint } from '../src/game/floorCheckpoint';
import { tickFloorShift } from '../src/game/floorShift';

const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
const slots = new Map<string,string>([['slop_factory_tycoon_v1','Career belongs to Austin'],['slop_factory_tycoon_v1_daily','Cursed belongs to Austin']]);
const accesses: string[] = [];
try {
  let blocked = false;
  Object.defineProperty(globalThis,'window',{configurable:true,value:{localStorage:{
    getItem(key:string) { accesses.push(key); if (blocked) throw Error('Not available'); return slots.get(key) ?? null; },
    setItem(key:string,value:string){accesses.push(key); if(blocked) throw Error('No space'); slots.set(key,value); },
  }}});
  const ticket = openFloorCheckpoint();
  assert.equal(ticket.raw,null);
  assert.equal(ticket.issue,null);
  assert(!slots.has(FLOOR_SLOT),'Reading a new shift is side-effect free');
  const first = commitFloorCheckpoint(tickFloorShift(ticket.state,3),null);
  assert.equal(first.result,'saved');
  const back = openFloorCheckpoint();
  assert.deepEqual(back.state,JSON.parse(first.raw!));
  const newer = tickFloorShift(back.state,5);
  const updated = commitFloorCheckpoint(newer,first.raw);
  assert.equal(updated.result,'saved');
  assert.equal(commitFloorCheckpoint(back.state,first.raw).result,'elsewhere');
  assert.equal(slots.get(FLOOR_SLOT),updated.raw);
  slots.set(FLOOR_SLOT,'{"version":99}');
  const unknown = openFloorCheckpoint();
  assert.equal(unknown.issue,'damaged');assert.equal(slots.get(FLOOR_SLOT),'{"version":99}');
  slots.set(FLOOR_SLOT,'corrupt');
  assert.equal(openFloorCheckpoint().issue,'damaged');
  assert.equal(slots.get(FLOOR_SLOT),'corrupt');
  blocked=true;
  assert.equal(openFloorCheckpoint().issue,'unavailable');
  assert.equal(commitFloorCheckpoint(ticket.state,null).result,'unavailable');
  assert.deepEqual([...new Set(accesses)],[FLOOR_SLOT]);
  assert.equal(slots.get('slop_factory_tycoon_v1'),'Career belongs to Austin');
  assert.equal(slots.get('slop_factory_tycoon_v1_daily'),'Cursed belongs to Austin');
  console.log('Floor checkpoint: resume, stale-tab protection, bad version, damaged JSON, blocked storage, isolated slots OK');
} finally {
  if (original) Object.defineProperty(globalThis,'window',original);
  else Reflect.deleteProperty(globalThis,'window');
}
