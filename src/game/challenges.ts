import type { EndingType, GameState } from './types';

export const DAILY_SECONDS = 180;
export const DAILY_COMPUTE = 20;
export const BOARD_REVIEW = { seconds: 45, receipts: 5000, cut: .75 } as const;
const plans = [
  { title: 'One-socket overnight', metric: 'shipped', target: 125, unit: 'lots shipped' },
  { title: 'No bots in the comments', metric: 'readers', target: 150, unit: 'real readers' },
  { title: 'The last delivery', metric: 'shipped', target: 155, unit: 'lots shipped' },
] as const;

export function dailyPlan(code: string) {
  const match = /^CURSE-(\d{4}-\d{2}-\d{2})$/.exec(code.trim().toUpperCase());
  if (!match) return null;
  const at = Date.parse(match[1] + 'T00:00:00Z');
  if (!Number.isFinite(at) || new Date(at).toISOString().slice(0,10) !== match[1]) return null;
  const i = Math.floor(at/86_400_000);
  return { ...plans[((i % plans.length) + plans.length) % plans.length], code: 'CURSE-' + match[1], seconds: DAILY_SECONDS };
}
export function todayCode(date = new Date()) {
  return 'CURSE-' + date.toISOString().slice(0,10);
}

export type DailyState = {
  code: string;
  result: null | {
    success: boolean; actual: number; lots: number; readers: number; posts: number; era: number;
  };
};
export type Inheritance = { kind: EndingType; board: 'pending' | 'withholding' | 'passed' };

export const INHERITANCE_TERMS: Record<EndingType, { title: string; benefit: string; cost: string }> = {
  vc_exit: { title: 'Board seat', benefit: '+$1,500 starting cash.', cost: 'Book $5,000 by 0:45 or the board withholds 25% of passive revenue until you hit it.' },
  unplug: { title: 'Loyal readers', benefit: 'Start with 20 real readers and +25 Cred.', cost: 'Smaller ad network: −18% passive revenue.' },
  become_bot: { title: 'Ghost in the rack', benefit: 'Start with a free GPT Wrapper SaaS.', cost: 'Manual post power ×0.8 and +0.08 Heat/s.' },
};

function finite(n: unknown) { return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : 0; }

export function readDaily(saved: DailyState | null | undefined): DailyState | null {
  const config = typeof saved?.code === 'string' ? dailyPlan(saved.code) : null;
  if (!config) return null;
  const r = saved?.result;
  if (!r || typeof r !== 'object') return { code: config.code, result: null };
  const actual = finite(r.actual);
  return { code: config.code, result: {
    success: actual >= config.target, actual,
    lots: finite(r.lots), readers: finite(r.readers), posts: finite(r.posts), era: Math.min(7, finite(r.era)),
  }};
}

export function readInheritance(saved: Inheritance | null | undefined): Inheritance | null {
  if (!saved || !(['vc_exit','unplug','become_bot'] as const).includes(saved.kind)) return null;
  return {
    kind: saved.kind,
    board: saved.kind !== 'vc_exit' || saved.board === 'passed' ? 'passed'
      : saved.board === 'withholding' ? 'withholding' : 'pending',
  };
}

export function settleDaily(s: GameState) {
  if (!s.daily || s.daily.result || s.playTimeSec < DAILY_SECONDS) return;
  const plan = dailyPlan(s.daily.code);
  if (!plan) return;
  const actual = Math.floor(s.strategy[plan.metric]);
  s.daily.result = {
    actual, success: actual >= plan.target,
    lots: Math.floor(s.strategy.shipped), readers: Math.floor(s.strategy.readers), posts: s.clicks, era: s.era,
  };
  s.activeModal = null;
  s.startMenuOpen = false;
}

export function dailyReceipt(s: GameState) {
  const d = s.daily;
  const p = d ? dailyPlan(d.code) : null;
  if (!d?.result || !p) return null;
  const r = d.result;
  return [
    'SLOP OS 98 / CURSED SHIFT RECEIPT',
    `Replay code: ${p.code} (UTC) · ${p.title}`,
    `${r.success ? 'SHIFT CLEARED' : 'UNION WALKOUT'} — ${r.actual}/${p.target} ${p.unit} in 3:00`,
    `${r.lots} lots shipped · ${r.readers} real readers · ${r.posts} manual posts · Era ${r.era}`,
    'One socket · no sponsor leases or acquisitions · no career rewards',
  ].join('\n');
}
