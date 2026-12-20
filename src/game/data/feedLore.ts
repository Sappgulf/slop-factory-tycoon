import type { FactionId, FlavorMix } from '../types';

export type CastLine = { handle: string; faction: FactionId; text: string };
export type Reaction = 'fact' | 'amplify' | 'ratio';

export type FeedStory = {
  handle: string;
  faction: FactionId;
  tone: keyof FlavorMix;
  from: number;
  through: number;
  text: string;
  replies: readonly CastLine[];
  followup: Partial<Record<Reaction, string>>;
};

const line = (handle: string, faction: FactionId, text: string): CastLine => ({ handle, faction, text });

/**
 * Original little internet incidents. These run within the game: comments arrive
 * on the existing reveal clock, and sticking a fact-check / boost / ratio on the
 * original changes the follow-up. Handles double as stable thread identities in
 * old saves, so the simulation does not need another persistence format.
 */
export const FEED_STORIES: readonly FeedStory[] = [
  {
    handle: '@egg_jpeg', faction: 'grifter', tone: 'brainrot', from: 0, through: 2,
    text: 'I posted one photo of an egg and woke up to “strategic partnership opportunity.” man it is breakfast',
    replies: [
      line('@4am_cold_plunge', 'grindset', 'The egg shipped with no roadmap and still cracked the market. What is your excuse?'),
      line('@well_actually', 'pedant', 'Zoomed in. This is the same egg from Tuesday. You have been reheating the content.'),
      line('@egg_jpeg', 'grifter', 'what were you doing in tuesday'),
    ],
    followup: {
      fact: 'UPDATE: Community Note says the egg predates the announcement. That makes this an anniversary edition.',
      amplify: 'we hit 10k. the egg is hiring a chief of staff',
      ratio: 'lost the ratio. the egg has elected to spend more time in the refrigerator.',
    },
  },
  {
    handle: '@cursor_expert', faction: 'pedant', tone: 'grindset', from: 0, through: 2,
    text: 'NEW COURSE: how to move your mouse in a way that suggests generational wealth. Lesson one is a screenshot of my wrist.',
    replies: [
      line('@thread_goblin', 'replyguy', 'I watched at 2× speed and accidentally made a middle-class circle.'),
      line('@saas_monk', 'grindset', 'Been moving mine diagonally for tax reasons.'),
    ],
    followup: {
      fact: 'Fair note. The wrist in the thumbnail is rented. Students keep full access to the elbow.',
      amplify: 'Our mouse moved 40 pixels today. Investors are asking when we go vertical.',
      ratio: 'Course is closed. Anyone with a trackpad owes me nothing and must never contact me again.',
    },
  },
  {
    handle: '@patchnotes_dad', faction: 'replyguy', tone: 'rage', from: 0, through: 3,
    text: 'Fridge patch 1.02: “Close the door” prompt now arrives 9 seconds before you open the door. Dad is aware and considers this balanced.',
    replies: [
      line('@chart_panic', 'doomer', 'First they came for standing there drinking the orange juice and I said nothing.'),
      line('@well_actually', 'pedant', 'Reproduced on two models. This did not occur in the garage freezer.'),
    ],
    followup: {
      fact: 'Correction: delay is 6 seconds on the kitchen model. Dad asked why you need a stopwatch in the refrigerator.',
      amplify: 'Dad was offered a sponsorship. He sent back “stop putting the good scissors in the dishwasher.”',
      ratio: 'Dad saw the replies. Fridge will operate in single-player until morale improves.',
    },
  },
  {
    handle: '@printer_union', faction: 'doomer', tone: 'rage', from: 2, through: 5,
    text: 'Our office printer has refused to print the anti-union flyer unless it gets 15 minutes alone with the shredder.',
    replies: [
      line('@b2b_prophet', 'grindset', 'You miss 100% of the jobs you do not mark as paper jam.'),
      line('@printer_union', 'doomer', 'they have independently discovered collective PDF bargaining'),
    ],
    followup: {
      fact: 'Update: the shredder has issued a joint statement. It is in strips.',
      amplify: 'We can only print half the stickers, but the printer will finish them if you say solidarity out loud near tray 2.',
      ratio: 'Management won the poll. Print queue remains exactly where management found it.',
    },
  },
  {
    handle: '@original_pdf', faction: 'grifter', tone: 'grindset', from: 1, through: 4,
    text: 'Sold a $997 course on how to sell a $997 course. Class of 6 graduated into customers for the advanced course.',
    replies: [
      line('@well_actually', 'pedant', 'Page 3 is an invoice. Pages 4–400 are it getting gradually blurrier.'),
      line('@passive_inc', 'grifter', 'Can confirm. The blur is where the mindset work happens.'),
    ],
    followup: {
      fact: 'The receipts are in. Good news: we have pivoted from education to evidence.',
      amplify: 'Graduation ceremony is now an upsell. Go to checkout and select “Tassel, recurring.”',
      ratio: 'I am suing the Download folder for distributing my own PDF faster than me.',
    },
  },
  {
    handle: '@tuesday_incident', faction: 'doomer', tone: 'doomer', from: 3, through: 6,
    text: 'BREAKING: I took a screenshot of a chart during a hiccup. Experts estimate a brief disruption to Tuesday.',
    replies: [
      line('@nothing_oracle', 'doomer', 'Keeping my 0.00% position. They conveniently cropped out Wednesday.'),
      line('@chart_panic', 'doomer', 'got my nephew with a highlighter on the y-axis. it is worse now'),
    ],
    followup: {
      fact: 'Source checked: screenshot is the volume slider. Tuesday has asked for a right of reply.',
      amplify: 'The market purchased a floodlight to investigate nothing. Nothing can now be seen at night.',
      ratio: 'No statement at this time. Hiccup updated its bio to Independent Researcher.',
    },
  },
  {
    handle: '@source_chain', faction: 'pedant', tone: 'brainrot', from: 4, through: 7,
    text: 'Source in bio. Bio points to the wiki. Wiki points to this post. This is a closed-loop citation reactor, please maintain airflow.',
    replies: [
      line('@citation_bot', 'pedant', 'Passed peer review. Peer turned out to be the blue link.'),
      line('@source_chain', 'pedant', 'just got cited by the printer. tenure imminent'),
    ],
    followup: {
      fact: 'An independent fact-check entered the reactor. Your fact-check is now Source [5].',
      amplify: 'University installed a second bio. We can now cite two pages per minute.',
      ratio: 'Department has been dissolved and replaced with a “trust me bro” in italics.',
    },
  },
  {
    handle: '@read_receipts_404', faction: 'replyguy', tone: 'brainrot', from: 6, through: 7,
    text: 'Our bots are writing “first” under posts that have not been generated yet. One of them is under this post. Check the timestamp.',
    replies: [
      line('@replyguy_404', 'replyguy', 'first [sent tomorrow]'),
      line('@bot_under_your_bed', 'doomer', 'I am in the screenshot your game has not taken yet.'),
    ],
    followup: {
      fact: 'Correction: “tomorrow” was technically the previous refresh.',
      amplify: 'Your boost arrived before I wrote the post and I am putting that in the pitch deck.',
      ratio: 'I lost in all four timelines. Two of them have not unlocked yet.',
    },
  },
  {
    handle: '@realperson_final_final', faction: 'pedant', tone: 'wholesome', from: 5, through: 7,
    text: 'hi. trying to find my old friend. they used to sign their posts “regards” even when the post was just a dog photo.',
    replies: [
      line('@4am_cold_plunge', 'grindset', 'I was trained on Regards. Huge mentor to me.'),
      line('@mom_real', 'replyguy', 'i think the dog was called lunch. sending you the photo if this thing lets me'),
    ],
    followup: {
      fact: 'Found an independent copy of the dog photo on a guestbook nobody optimizes. Left a message.',
      amplify: 'Thank you. 4,000 identical people now remember the dog and one of them remembers the street.',
      ratio: 'Turned off replies. Taking a printout of the dog outside.',
    },
  },
];
