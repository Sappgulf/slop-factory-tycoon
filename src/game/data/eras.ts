import { EraDef } from '../types';

export const ERAS: EraDef[] = [
  {
    id: 0,
    name: 'Era 0: The Posting Basement',
    shortName: 'Basement',
    minDir: 0,
    tagline: '3 likes. One from your mom. One from a guy in Finland.',
    unlockSummary: 'NOTEPAD_POST.TXT · Manual Slop Generation',
    themeClass: 'era-0',
    wallpaperLabel: 'WIN95_TEAL',
    sloppyLine: 'Nice post! Only 47 million more before anyone notices.',
  },
  {
    id: 1,
    name: 'Era 1: The Indie Hacker',
    shortName: 'Indie Hacker',
    minDir: 1,
    tagline: 'I got fired. Here is what it taught me about B2B SaaS:',
    unlockSummary: 'SLOP_FORUMS.EXE · MRR_PAINT.BMP · AIM_SLOP.EXE · Relic Draft #1',
    themeClass: 'era-1',
    wallpaperLabel: 'WIN98_CLASSIC',
    sloppyLine: 'MRR go up!! Time to hire interns who work for exposure.',
  },
  {
    id: 2,
    name: 'Era 2: Content Farm Industrialist',
    shortName: 'Content Farm',
    minDir: 10,
    tagline: 'Automate the takes. Put Subway Surfers underneath.',
    unlockSummary: 'DOWNLOAD_BOTS.EXE · PIPELINE_AMP.DLL · Compute & Weather',
    themeClass: 'era-2',
    wallpaperLabel: 'BLISS_WIFI_XP',
    sloppyLine: 'Welcome to Bliss. Those clouds are actually rate-limit errors.',
  },
  {
    id: 3,
    name: 'Era 3: The Attention Cartel',
    shortName: 'Cartel',
    minDir: 25,
    tagline: 'Outrage is a renewable resource.',
    unlockSummary: 'TASK_MGR.EXE · 5 Bot Factions · Mod Heat & BSOD Shadowbans',
    themeClass: 'era-3',
    wallpaperLabel: 'ADWARE_HELL',
    sloppyLine: 'Uh oh, the mods are awake. Keep your ukulele handy.',
  },
  {
    id: 4,
    name: 'Era 4: Platform Capture',
    shortName: 'Capture',
    minDir: 45,
    tagline: 'Why compete with dead websites when you can buy them?',
    unlockSummary: 'NOTHING.EXE Market · NETSCAPE_GRAVEYARD.HTML · Controlled Panic',
    themeClass: 'era-4',
    wallpaperLabel: 'BLOOMBERG_98',
    sloppyLine: 'Spoiler alert: literally nothing is going to happen.',
  },
  {
    id: 5,
    name: 'Era 5: Model Collapse',
    shortName: 'Collapse',
    minDir: 65,
    tagline: 'Bots eating bots eating bots. Peak culture.',
    unlockSummary: 'ENCARTA_SLOP.CHM · Dadaist Brainrot Flip · Bot Mutiny Event',
    themeClass: 'era-5',
    wallpaperLabel: 'CORRUPT_OS',
    sloppyLine: 'The grammar is melting and honestly the metrics have never been better.',
  },
  {
    id: 6,
    name: 'Era 6: The Mirror',
    shortName: 'The Mirror',
    minDir: 80,
    tagline: 'Wait... who wrote this tooltip?',
    unlockSummary: 'Fourth-Wall Feed · SlopFactory Pro $49/mo Nag [PIRATE $0]',
    themeClass: 'era-6',
    wallpaperLabel: 'CRT_MIRROR',
    sloppyLine: 'Hey. You know we are both trapped in a browser tab, right?',
  },
  {
    id: 7,
    name: 'Era 7: Dead Internet Singularity',
    shortName: 'Singularity',
    minDir: 95,
    tagline: 'Humanity is now a rounding error.',
    unlockSummary: 'Reality Distortion · VC_EXIT.EXE · SHUTDOWN.EXE',
    themeClass: 'era-7',
    wallpaperLabel: 'DEAD_INTERNET',
    sloppyLine: '99% bot. Pull the plug... or cash out like a legend.',
  },
];

export function getEraForDir(dir: number): number {
  let era = 0;
  for (const e of ERAS) {
    if (dir >= e.minDir) era = e.id;
  }
  return era;
}
