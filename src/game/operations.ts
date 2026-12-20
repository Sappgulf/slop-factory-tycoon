import type { FactionId, GameState } from './types';
import { FACTIONS } from './data/factions';

export const PROJECTS = {
  press: { name: 'Second press', price: 95, era: 1, note: 'Generate +60%; draws more power and produces more heat.' },
  cooling: { name: 'Cooling bay', price: 190, era: 2, note: 'Cuts heat by 0.38/s and reduces failure pressure by 55%.' },
  review: { name: 'Human review desk', price: 240, era: 2, note: 'Moderate +70%; wages take 10% of passive revenue.' },
} as const;
export type ProjectId = keyof typeof PROJECTS;
const projectIds = Object.keys(PROJECTS) as ProjectId[];
const clients: FactionId[] = ['grindset', 'pedant', 'grifter', 'doomer', 'replyguy'];

type Scope = { name: string; clean: number; seconds: number; payout: number; owner: FactionId };
type Ticket = Scope & { endsAt: number; delivered: number };
type Incident = { endsAt: number; pressure: number; shed: boolean };
export type Operations = {
  projects: Partial<Record<ProjectId, true>>;
  order: Ticket | null;
  wins: number;
  losses: number;
  nextOrder: number;
  goodShipped: number;
  badShipped: number;
  dirtyAtDock: number;
  pressure: number;
  incident: Incident | null;
  cooldown: number;
  bypassUntil: number;
  goodwill: Partial<Record<FactionId, number>>;
  poach: { owner: FactionId; until: number } | null;
  counterUntil: number;
  report: string;
};
const nonNegative = (n: unknown, max = Number.MAX_SAFE_INTEGER) =>
  typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(n, max)) : 0;
const isClient = (id: unknown): id is FactionId => clients.some(x => x === id);
const label = (id: FactionId) => FACTIONS.find(f => f.id === id)!.name;

export function freshOperations(): Operations {
  return { projects:{}, order:null, wins:0, losses:0, nextOrder:0, goodShipped:0, badShipped:0, dirtyAtDock:0,
    pressure:0, incident:null, cooldown:0, bypassUntil:0, goodwill:{}, poach:null, counterUntil:0, report:'' };
}

export function readOperations(raw: unknown): Operations {
  const x = freshOperations();
  if (!raw || typeof raw !== 'object') return x;
  const old = raw as Partial<Operations>;
  for (const key of projectIds) if (old.projects?.[key] === true) x.projects[key] = true;
  for (const key of ['wins','losses','nextOrder','goodShipped','badShipped','cooldown','bypassUntil','counterUntil'] as const)
    x[key] = nonNegative(old[key]);
  x.pressure = nonNegative(old.pressure, 100);
  x.dirtyAtDock = nonNegative(old.dirtyAtDock, 12);
  const t = old.order;
  if (t && isClient(t.owner) && typeof t.name === 'string' && nonNegative(t.endsAt) && nonNegative(t.clean)) {
    x.order = { owner:t.owner, name:t.name.slice(0,64), endsAt:nonNegative(t.endsAt), clean:nonNegative(t.clean,32),
      delivered:nonNegative(t.delivered,32), seconds:nonNegative(t.seconds,70), payout:nonNegative(t.payout,4_000) };
  }
  if (old.incident && nonNegative(old.incident.endsAt))
    x.incident = { endsAt:nonNegative(old.incident.endsAt), pressure:nonNegative(old.incident.pressure,100), shed:old.incident.shed===true };
  if (old.poach && isClient(old.poach.owner) && nonNegative(old.poach.until))
    x.poach = { owner:old.poach.owner, until:nonNegative(old.poach.until) };
  for (const id of clients) {
    const v = old.goodwill?.[id];
    if (typeof v === 'number' && Number.isFinite(v)) x.goodwill[id] = Math.round(Math.max(-4, Math.min(4,v)));
  }
  if (typeof old.report === 'string') x.report = old.report.slice(0,200);
  return x;
}

export function currentOrder(s: GameState): Scope | null {
  const x = s.strategy.operations;
  if (s.era < 1 || x.order || s.playTimeSec < x.nextOrder) return null;
  const issued = Math.floor(x.wins + x.losses);
  const batch = [
    { name:'Forty-five-second deadline', clean:20, seconds:45, payout:145 },
    { name:'The fact-check edition', clean:24, seconds:54, payout:225 },
    { name:'End-of-shift truck', clean:28, seconds:62, payout:320 },
  ][issued % 3];
  return { ...batch, payout: batch.payout * (1 + Math.floor(s.era / 2) * .5), owner:clients[issued % clients.length] };
}

export function operationsFactor(s: GameState) {
  const x = s.strategy.operations;
  const incident = !!(x.incident && x.incident.endsAt > s.playTimeSec);
  const bypass = x.bypassUntil > s.playTimeSec;
  const poached = !!(x.poach && x.poach.until > s.playTimeSec);
  return {
    incident, bypass, poached,
    draw: x.projects.press ? 8 : 0,
    heat: (x.projects.press ? .14 : 0) - (x.projects.cooling ? .38 : 0),
    generate: (x.projects.press ? 1.60 : 1) * (incident ? .32 : 1),
    moderate: (x.projects.review ? 1.70 : 1) * (bypass ? 1.8 : 1),
    revenue: (x.projects.review ? .90 : 1) * (poached ? .72 : 1) * (x.counterUntil > s.playTimeSec ? .90 : 1),
  };
}

export const SETTLE_COST = 18;
export const COUNTER_COST = 10;
export const REPAIR_PRICE = 95;
export function counterFaction(owner: FactionId): FactionId {
  return FACTIONS.find(f => f.id === owner)!.rival;
}
function reputation(x: Operations, who: FactionId, delta: number) {
  x.goodwill[who] = Math.max(-4, Math.min(4, (x.goodwill[who] ?? 0) + delta));
}
export function rivalCost(s: GameState, owner: FactionId) {
  return -2 * (s.strategy.operations.goodwill[owner] ?? 0);
}

export type OpCommand =
  | { kind: 'accept' | 'pass' | 'settle' | 'counter' }
  | { kind: 'install'; id: ProjectId }
  | { kind: 'recover'; mode: 'shed' | 'repair' | 'bypass' };

export function issueOperations(s: GameState, cmd: OpCommand): boolean {
  const x = s.strategy.operations;
  const now = s.playTimeSec;
  if (s.ending || s.daily?.result || s.needsClassPick || s.activeModal || s.miniGame.type !== 'none' || s.relicDraftQueue.length) return false;
  if (cmd.kind === 'accept' || cmd.kind === 'pass') {
    const offer = currentOrder(s);
    if (!offer) return false;
    if (cmd.kind === 'pass') {
      x.nextOrder = now + 18;
      x.report = 'Passed before signing. No reputation hit. Another offer arrives in 18 seconds.';
    } else {
      x.order = { ...offer, endsAt: now + offer.seconds, delivered: 0 };
      x.report = 'Order accepted. Only reviewed lots that reach the dock count.';
    }
  } else if (cmd.kind === 'install') {
    if (!projectIds.includes(cmd.id)) return false;
    const p = PROJECTS[cmd.id];
    if (s.era < p.era || s.mrr < p.price || x.projects[cmd.id] || (cmd.id === 'press' && s.daily && s.computeUsed + 8 > s.computeCap)) return false;
    x.projects[cmd.id] = true;
    s.mrr -= p.price;
    x.report = p.name + ' installed. Check the new station rates.';
  } else if (cmd.kind === 'recover') {
    if (!x.incident || x.incident.endsAt <= now) return false;
    if (cmd.mode === 'shed') {
      if (x.incident.shed) return false;
      x.incident.shed = true;
      s.overclock = false;
      s.heat = Math.max(0, s.heat - 20);
      x.incident.endsAt = Math.min(x.incident.endsAt, now + 3);
      x.report = 'Power shed. Overclock off; the press will be back in 3 seconds.';
    } else if (cmd.mode === 'repair') {
      if (s.mrr < REPAIR_PRICE) return false;
      s.mrr -= REPAIR_PRICE;
      x.incident = null;
      x.report = 'Overtime paid. The press is back on line.';
    } else if (cmd.mode === 'bypass') {
      x.incident = null;
      x.bypassUntil = now + 14;
      x.report = 'Moderation bypass for 14 seconds. Half of outgoing lots are unreviewed.';
    } else return false;
    x.pressure = 0;
    x.cooldown = now + 24;
  } else {
    if (!x.poach || x.poach.until <= now) return false;
    const owner = x.poach.owner;
    if (cmd.kind === 'settle') {
      if (s.cred < SETTLE_COST) return false;
      s.cred -= SETTLE_COST;
      reputation(x, owner, 2);
      x.report = 'Settle paid. Sponsor revenue recovered and rival relations improved.';
    } else {
      if (s.cred < COUNTER_COST) return false;
      s.cred -= COUNTER_COST;
      const backer = counterFaction(owner);
      reputation(x, backer, 1);
      x.counterUntil = now + 30;
      x.report = label(backer) + ' took the account back, but keeps 10% of revenue for 30 seconds.';
    }
    x.poach = null;
  }
  return true;
}

export function tickOperations(s: GameState, dt: number) {
  const x = s.strategy.operations;
  const now = s.playTimeSec;
  if (x.incident && x.incident.endsAt <= now) {
    x.incident = null;
    x.report = 'The press is back on line.';
  }
  if (x.poach && x.poach.until <= now) x.poach = null;
  // The contract closes before this tick moves any crates past the deadline.
  if (x.order && now > x.order.endsAt) {
    const owner = x.order.owner;
    reputation(x, owner, -2);
    x.losses++;
    x.poach = { owner, until: now + 65 };
    x.nextOrder = now + 14;
    x.report = label(owner) + ' poached your sponsor after a missed order. Passive revenue −28%.';
    if (s.strategy.deal?.sector === 'Sponsors') s.strategy.deal = null;
    s.strategy.sponsored = false;
    x.order = null;
  }
  if (s.era < 2 || x.incident || now < x.cooldown) return;
  const hot = s.heat >= 76 && (s.overclock || s.computeUsed > s.computeCap * 1.2);
  x.pressure = hot ? Math.min(100, x.pressure + 14 * dt * (x.projects.cooling ? .45 : 1)) :
    Math.max(0, x.pressure - 18 * dt);
  if (x.pressure >= 100) {
    x.incident = { endsAt: now + 16, pressure: x.pressure, shed:false };
    x.pressure = 0;
    x.cooldown = now + 32;
    x.report = 'PRESS OFFLINE: upstream crates are piling up. Shed load, pay overtime, or bypass review.';
  }
}

export function bookShipment(s: GameState, clean: number, dirty: number) {
  const x = s.strategy.operations;
  x.goodShipped += clean;
  x.badShipped += dirty;
  if (!x.order || clean <= 0) return;
  const ticket = x.order;
  ticket.delivered += clean;
  if (ticket.delivered + 1e-7 < ticket.clean) return;
  s.mrr += ticket.payout;
  s.strategy.receipts += ticket.payout;
  s.cred += 12;
  reputation(x, ticket.owner, 1);
  x.wins++;
  x.order = null;
  x.nextOrder = s.playTimeSec + 12;
  x.report = ticket.name + ' delivered. Contract paid once; +12 Cred.';
}
