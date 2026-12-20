import assert from 'node:assert/strict';
import { createInitialState, hydrateState, stepSimulation } from '../src/game/engine';
import { addBatch, stationRates, stepFloor } from '../src/game/strategy';
import { currentOrder, issueOperations, operationsFactor, readOperations } from '../src/game/operations';
const fresh = () => createInitialState(undefined, { seed: 'FACTORY-OPS', skipClassPick: true });

{
  const s = fresh();
  assert.equal(issueOperations(s, { kind: 'accept' }), false, 'orders unlock at Indie Hacker');
  s.era = 1;
  const order = currentOrder(s)!;
  assert.equal(order.clean, 20);
  assert(issueOperations(s, { kind: 'accept' }));
  assert(!issueOperations(s, { kind: 'accept' }), 'no second concurrent order');
  for (let i = 0; i < 42 * 4; i++) {
    if (i % 4 === 0) addBatch(s, 1);
    s.playTimeSec += .25;
    stepFloor(s, .25);
  }
  assert.equal(s.strategy.operations.wins, 1);
  assert(s.strategy.operations.goodShipped >= 20);
  assert(s.cred > 10);
  assert.equal(s.strategy.operations.order, null);
  assert.equal(readOperations(JSON.parse(JSON.stringify(s.strategy.operations))).wins, 1);
}

{
  const s = fresh();
  s.era = 2;
  const oldRates = stationRates(s);
  assert(!issueOperations(s, { kind: 'install', id: 'press' }));
  s.mrr = 400;
  assert(issueOperations(s, { kind: 'install', id: 'press' }));
  const remaining = s.mrr;
  assert(!issueOperations(s, { kind: 'install', id: 'press' }));
  assert.equal(s.mrr, remaining);
  assert(stationRates(s)[1] > oldRates[1]);
  const recovered = hydrateState(JSON.parse(JSON.stringify(s)));
  assert(recovered.strategy.operations.projects.press);
}

{
  const s = fresh();
  s.era = 2;
  s.overclock = true;
  s.heat = 95;
  assert(issueOperations(s, { kind: 'accept' }));
  for (let i = 0; i < 40; i++) { addBatch(s, 1); s.playTimeSec += .25; stepFloor(s, .25); }
  assert(s.strategy.operations.incident, 'sustained heat burns out the press');
  const broken = stationRates(s)[1];
  assert(issueOperations(s, { kind: 'recover', mode: 'bypass' }));
  assert(!issueOperations(s, { kind: 'recover', mode: 'bypass' }), 'response cannot double-charge or stack');
  assert(stationRates(s)[1] > broken);
  for (let i = 0; i < 36; i++) { addBatch(s, 1); s.playTimeSec += .25; stepFloor(s, .25); }
  assert(s.strategy.operations.badShipped > 0);
  assert(s.strategy.operations.badShipped + s.strategy.operations.goodShipped <= s.strategy.shipped + 1e-7);
  assert(s.strategy.operations.order!.delivered <= s.strategy.operations.goodShipped + 1e-7);
}

{
  const s = fresh();
  s.era = 3;
  s.cred = 100;
  assert(issueOperations(s, { kind: 'accept' }));
  const rival = s.strategy.operations.order!.owner;
  const deadline = s.strategy.operations.order!.endsAt;
  s.relicDraftQueue = [['em_dash']];
  s.playTimeSec += .25;
  stepFloor(s,.25);
  assert.equal(s.strategy.operations.order!.endsAt,deadline+.25);
  s.relicDraftQueue = [];
  s.playTimeSec = s.strategy.operations.order!.endsAt + 1;
  stepFloor(s, .25);
  assert.equal(s.strategy.operations.losses, 1);
  assert.equal(s.strategy.operations.poach?.owner, rival);
  assert(operationsFactor(s).revenue < 1);
  assert(issueOperations(s, { kind: 'settle' }));
  assert.equal(s.strategy.operations.poach, null);
  assert.equal(operationsFactor(s).revenue, 1);
  assert(!issueOperations(s, { kind: 'settle' }));
  stepSimulation(s, .25);
}
console.log('✓ Live lot shipments deliver timed orders; projects change rates; incidents disrupt capacity; bypass and rival buyouts have real consequences.');
