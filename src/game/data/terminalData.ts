import { DiscourseWeather } from '../types';

export const WEATHER_PRESETS: Omit<DiscourseWeather, 'timeLeft'>[] = [
  {
    name: 'Nostalgia Cycle',
    desc: 'Everyone is posting 2016 photos and crying about flip phones.',
    favored: 'wholesome',
    hated: 'grindset',
    mult: 2.2,
  },
  {
    name: 'Peak Rage Week',
    desc: 'Someone put pineapple on something. Civilization is fracturing.',
    favored: 'rage',
    hated: 'wholesome',
    mult: 2.4,
  },
  {
    name: 'B2B Layoff Season',
    desc: 'CEOs turning firings into inspirational LinkedIn carousels.',
    favored: 'grindset',
    hated: 'doomer',
    mult: 2.3,
  },
  {
    name: 'It Is So Over Index',
    desc: 'Vague ominous charts with zero y-axis labels trending #1.',
    favored: 'doomer',
    hated: 'grindset',
    mult: 2.5,
  },
  {
    name: 'Brainrot Equinox',
    desc: 'Words have lost meaning. Only phonetics and subway clips survive.',
    favored: 'brainrot',
    hated: 'wholesome',
    mult: 2.8,
  },
  {
    name: 'Wholesome Psyop',
    desc: 'Everyone suddenly pretending to love small talk and sourdough.',
    favored: 'wholesome',
    hated: 'rage',
    mult: 2.1,
  },
];

export const BREAKING_HEADLINES = [
  'MAJOR ANNOUNCEMENT IN 3 MINUTES (WILL BE A DISCORD SERVER)',
  'EXPERTS WARN: "THIS CHANGES EVERYTHING FOREVER" (SOURCE: PODCAST)',
  'CEO POSTS CRYPTIC SINGLE EMOJI — MARKETS PANIC 0.00%',
  'LEAKED SLIDE DECK SHOWS SOMETHING HUGE HAPPENING "SOON™"',
  'BREAKING: GUY ON FORUM CLAIMS HE KNOWS A GUY',
  'HISTORIC PRESS CONFERENCE DELAYED BY TECHNICAL DIFFICULTIES',
  'URGENT: NEW MODEL 1000X BETTER AT WRITING EMAILS ABOUT EMAILS',
  'WORLD LEADERS TO HOLD EMERGENCY MEETING ABOUT CEREAL PRICES',
  'INVESTORS FURIOUS AS CHART GOES SLIGHTLY TO THE RIGHT',
  'EXCLUSIVE: INSIDER CONFIRMS "YOU ARE NOT READY FOR TUESDAY"',
  'ALERT: GIANT RED ARROW POINTING AT NOTHING DETECTED IN SECTOR 4',
  'CONFERENCE KEYNOTE PROMISES "ONE MORE THING" (IT IS A SUBSCRIPTION)',
];

export const CHUD_TITLES = [
  { min: 0, title: 'Nervous Normie' },
  { min: 3, title: 'Unbothered' },
  { min: 7, title: 'Armchair Oracle' },
  { min: 12, title: 'Supreme Chud' },
  { min: 20, title: 'Literal Rock' },
  { min: 35, title: 'Prophet of Zero' },
];

export function getChudTitle(streak: number): string {
  let out = CHUD_TITLES[0].title;
  for (const t of CHUD_TITLES) {
    if (streak >= t.min) out = t.title;
  }
  return out;
}
