import { CapPerkDef } from '../types';

export const CAP_PERKS: CapPerkDef[] = [
  // Infrastructure
  {
    id: 'infra_boot',
    branch: 'infra',
    name: 'Pre-Seed Compute',
    cost: 1,
    desc: 'Start every run with +40 Compute FLOPs & 1 Unpaid Intern.',
  },
  {
    id: 'infra_gpu',
    branch: 'infra',
    name: 'Wholesale H100s',
    cost: 3,
    desc: 'All generators cost 18% less Slop permanently.',
    requires: 'infra_boot',
  },
  {
    id: 'infra_auto_weather',
    branch: 'infra',
    name: 'Auto-Trend Pivot',
    cost: 6,
    desc: 'Pipeline gains +35% bonus against Discourse Weather penalties.',
    requires: 'infra_gpu',
  },
  // Dark Arts
  {
    id: 'dark_apology',
    branch: 'dark',
    name: 'Pre-Recorded Ukulele',
    cost: 1,
    desc: 'Mod Heat cools 40% faster & Apology QTE gives +60 Cred.',
  },
  {
    id: 'dark_grift',
    branch: 'dark',
    name: 'Infinite PDF Funnel',
    cost: 3,
    desc: 'Start every run with +50% MRR permanently.',
    requires: 'dark_apology',
  },
  {
    id: 'dark_pirate',
    branch: 'dark',
    name: 'Seed-Round Immunity',
    cost: 5,
    desc: 'First Shadowban each run auto-clears for free + bonus Cred.',
    requires: 'dark_grift',
  },
  // Synthetic Collapse
  {
    id: 'collapse_dada',
    branch: 'collapse',
    name: 'Born in Brainrot',
    cost: 2,
    desc: 'Dadaist Brainrot Flip activates 25% earlier (at 55% Coherence).',
  },
  {
    id: 'collapse_dir',
    branch: 'collapse',
    name: 'Bot Multiplication',
    cost: 4,
    desc: 'Dead Internet Ratio climbs +30% faster across all runs.',
    requires: 'collapse_dada',
  },
  {
    id: 'collapse_mutiny',
    branch: 'collapse',
    name: 'Union Buster AI',
    cost: 7,
    desc: 'All Bot Mutiny outcomes grant +45% permanent run Slop.',
    requires: 'collapse_dir',
  },
  // House Always Wins
  {
    id: 'house_chud',
    branch: 'house',
    name: 'Supreme Chud License',
    cost: 1,
    desc: 'NOTHING bets pay +6% more payout permanently.',
  },
  {
    id: 'house_panic',
    branch: 'house',
    name: 'Siren Overdrive',
    cost: 3,
    desc: 'Controlled Panic costs -35% Credibility & cooldown halved.',
    requires: 'house_chud',
  },
  {
    id: 'house_rig',
    branch: 'house',
    name: '0.5% Anomaly Odds',
    cost: 6,
    desc: 'Unlocks boosted odds on secret SOMETHING HAPPENED bets!',
    requires: 'house_panic',
  },
];
