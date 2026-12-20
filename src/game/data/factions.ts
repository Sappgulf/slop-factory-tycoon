import { FactionDef } from '../types';

export const FACTIONS: FactionDef[] = [
  {
    id: 'grindset',
    name: 'Grindset Bros',
    icon: 'briefcase',
    color: '#d97706',
    rival: 'doomer',
    role: '+MRR & B2B sponsorships',
    feudQuote: 'Woke up at 4AM to ratio the Doomers. Stay hungry.',
  },
  {
    id: 'doomer',
    name: 'Doomer Brigade',
    icon: 'skull',
    color: '#dc2626',
    rival: 'grindset',
    role: 'Spikes NOTHING panic & CPM',
    feudQuote: 'It is so over for B2B SaaS bros. Nothing ever happens anyway.',
  },
  {
    id: 'replyguy',
    name: 'Reply-Guy Swarm',
    icon: 'chat',
    color: '#2563eb',
    rival: 'pedant',
    role: 'Bursts viral reach & drowns humans',
    feudQuote: 'This. So much this. Ratio + L + prompt leaked.',
  },
  {
    id: 'grifter',
    name: 'Course Grifters',
    icon: 'doc',
    color: '#16a34a',
    rival: 'grindset',
    role: 'Skims bonus $$$ off every post',
    feudQuote: "Comment 'SLOP' and I'll DM you my $997 PDF on feuding.",
  },
  {
    id: 'pedant',
    name: '"Actually..." Pedants',
    icon: 'glasses',
    color: '#7c3aed',
    rival: 'replyguy',
    role: 'Cools Mod Heat & farms Credibility',
    feudQuote: 'Actually, mathematically speaking, you are all bots.',
  },
];
