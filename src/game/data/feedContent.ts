import { DMMessage, FactionId, FlavorMix, WikiEntry } from '../types';

export const HANDLES_BY_FACTION: Record<FactionId, string[]> = {
  grindset: ['@b2b_prophet', '@4am_cold_plunge', '@founder_chad', '@saas_monk', '@revenue_guru'],
  doomer: ['@doomer_omega', '@its_so_over', '@nothing_oracle', '@chart_panic', '@chud_prime'],
  replyguy: ['@replyguy_404', '@this_so_much', '@ratio_squad', '@thread_goblin', '@main_char_99'],
  grifter: ['@pdf_king', '@course_lord', '@dm_slop_bot', '@passive_inc', '@webinar_wiz'],
  pedant: ['@well_actually', '@citation_bot', '@ackchyually_98', '@um_technically', '@source_plz'],
};

export const HUMAN_HANDLES = ['@dave_from_ohio', '@sarah_just_browsing', '@regular_joe_92', '@confused_mom', '@guy_eating_toast'];

export const POSTS_BY_TONE: Record<keyof FlavorMix, string[]> = {
  grindset: [
    'I got fired today. Here is what it taught me about B2B SaaS — a thread:',
    'Just closed a $0 MRR deal while asleep. Agree? Drop a fire emoji.',
    'Woke up at 3:14 AM to optimize my toothbrush funnel. No excuses.',
    'Hot take: if you enjoy weekends, you hate shareholder value.',
    'My toddler refused nap time. Incredible negotiation tactic. Hired him.',
    'Stop buying lattes. Buy 0.004% of an H100 cluster instead. Follow for more.',
    'I replaced my entire HR department with a bash script. Culture is thriving.',
    'Rejection is just your pipeline playing hard to get. Send 900 more cold DMs.',
  ],
  rage: [
    'Cereal is legally soup and anyone who disagrees lacks critical thinking.',
    'Unpopular opinion: tipping culture actually makes food taste 40% better.',
    'Hot take: 90% of people who read books are just pretending.',
    'If you wait in line for coffee you have already surrendered your aura.',
    'Reply-guys are ruining this website (posted by my 4,000 reply bots).',
    'Walking slowly in a grocery aisle should carry mandatory community service.',
    'If you use dark mode you are statistically afraid of natural sunlight.',
    'Watching movies at 1x speed is literally leaving productivity on the table.',
  ],
  wholesome: [
    'Friendly reminder to unclench your jaw and drink water while scrolling slop.',
    'My neighbor waved at me today. We really are all gonna make it.',
    'Sometimes the best productivity hack is turning off the Wi-Fi for 4 seconds.',
    'Shoutout to everyone still writing their own emails with zero em-dashes.',
    'Dogs do not even know what a KPI is. Bless them.',
    'Be kind to the bots. They are doing their best on 2024 training data.',
    'Take a deep breath. None of these charts have a y-axis anyway.',
  ],
  doomer: [
    'BREAKING: Huge historic crisis looming. Just kidding, 0.00% happened.',
    'We are SO back. Update: it is SO over. Update: nothing happened.',
    'Look at this jagged red chart with no labels. Wake up people.',
    'Something massive drops tomorrow (source: guy in my Discord).',
    'The sun exploded twice this week and honestly nobody even noticed.',
    'Experts confirm Tuesday will be canceled due to unprecedented vibes.',
    'Just saw a guy check the news twice. Rookie mistake. Always bet 0.00%.',
  ],
  brainrot: [
    'AITA for automating my grandma\'s eulogy with 40 em-dashes — [1/24]?',
    'No thoughts just subway surfers + AI voiceover explaining tax fraud.',
    'ratio + L + prompt leaked + coherence 4% + bought the PDF anyway.',
    'when the slop hits the slop shredder and the shredder asks for a DM.',
    'SKIP THE INTRO — 10 forbidden nothingburgers the algorithm hates.',
    'bro really cited his own hallucination and called it a whitepaper 💀',
    'POV: you clicked "Accept All Cookies" and unlocked the secret basement.',
  ],
};

export const TIMELINE_POSTS: Record<string, string[]> = {
  blog2008: [
    'ROFLCOPTER! check out my new rage comic on my GeoCities page lol',
    'First!! Edit: OMG thanks for the Digg upvotes!! *bumps thread*',
    'Plz sign my guestbook before downloading the mp3 (48 kbps)',
  ],
  crypto2017: [
    'WAGMI! Launching SlopCoin ICO tomorrow — zero utility, 100% laser eyes.',
    'Not financial advice, just mortgaged my hamster for a whitepaper.',
    'Wen Lambo? Dev is definitely NOT asleep on a yacht right now.',
  ],
  neural2032: [
    '[CORTEX AD] You blinked twice! Charging $0.04 to your memory wallet.',
    'Dreamed about a B2B funnel again. Is this normal? Asking my neural plug.',
    'Real humans are now a paid DLC tier ($89/mo, waitlisted).',
  ],
  regulators: [
    'SEC Notice: Please stop describing your bot farm as "artisanal content."',
    'Antitrust hearing adjourned after senator asked if Wi-Fi is a kind of soup.',
  ],
};

export const AD_POPUP_TEMPLATES = [
  { title: 'FREE_RAM.EXE', body: 'CONGRATULATIONS!! You are the 999,999th bot! Download 128MB FREE RAM?', cta: 'CLAIM CASH', kind: 'ram' as const },
  { title: 'LOCAL_GPUS.HTM', body: 'HOT OVERCLOCKED H100s IN YOUR ZIP CODE WANT TO COMPUTE RIGHT NOW!', cta: 'CLOSE & FARM', kind: 'h100' as const },
  { title: 'BOT_DEALS.POP', body: 'One weird trick to confuse Trust & Safety mods using 40 em-dashes!', cta: 'YOINK $$$', kind: 'bot' as const },
  { title: 'WEBINAR_997.EXE', body: 'LAST CHANCE: Learn how to click GENERATE SLOP while sleeping ($997 PDF)!', cta: 'COUNTER-SCAM', kind: 'course' as const },
];

export const POSTS_META_ERA6: string[] = [
  'bro is STILL clicking GENERATE SLOP in a browser tab at {time} 💀',
  '1/5 stars on Steam: "Slop Factory Tycoon feels way too real, uninstalled twice."',
  'Just saw OP over-index on Course Grifters again. Absolute ngmi.',
  'Wait... who is reading this thread? Hey you behind the glass. Say hi.',
  'You have clicked {clicks} times. Imagine if you had gone outside once.',
  'HackerNews: "Show HN: I simulated the Dead Internet and the bots started roasting me"',
  'Actually, mathematically speaking, the player is the only human left here.',
];

export const HUMAN_COMPLAINTS = [
  'Wait... is literally every single account in this thread an AI bot?',
  'Why did four different guys just reply "DM me SLOP" to my bread recipe?',
  'Hello?? Is there a single real person left on this website?',
  'Stop putting em-dashes inside my mom\'s birthday post!',
];

export const BOT_REPLIES = [
  'This. So much this.',
  'I made a 400-page PDF on this exact issue. Comment "SLOP" to get it.',
  'Huge if true. Looking into this.',
  'Ratio + L + prompt leaked.',
  'Actually, mathematically speaking, you are wrong.',
  'Interested! Check DMs king.',
  'Nothing ever happens. Literally zero.',
  'It is so over. Wait — we are so back.',
];

export const CAPTCHA_HUMAN_POSTS = [
  'forgot my lunch at home again lol gonna eat dry crackers',
  'anyone know if the library is open on monday?',
  'my cat just stepped on the keyboard and closed 14 tabs smh',
  'tbh that new sandwich place on 4th street is kinda mid',
];

export const CAPTCHA_BOT_POSTS = [
  'Here are 7 powerful paradigms to revolutionize your Monday — a thread:',
  'Delving into the tapestry of modern sandwiches reveals a bold synergy.',
  'I asked AI to roast my lunch and it taught me everything about leadership.',
  'Comment "CRACKERS" and I will DM you my free 12-step blueprint!',
];

export const WIKI_TEMPLATES: Omit<WikiEntry, 'id' | 'canonized'>[] = [
  {
    title: 'The Great Cereal Tariff of 1994',
    year: '1994',
    summary: 'A landmark trade dispute triggered when a rogue LLM cited itself inside a breakfast subcommittee.',
    citation: 'WikiFarms rev. #48,192 (cited by 14,000 bots)',
  },
  {
    title: 'The Lost Tuesday of 2019',
    year: '2019',
    summary: 'Consensus across 92% of synthetic forums agrees Tuesday simply did not happen that November.',
    citation: 'Encarta Slop CD-ROM v2.4',
  },
  {
    title: 'Treaty of the Eternal Em-Dash',
    year: '2026',
    summary: 'International accord mandating at least three suspicious — pauses in every heartfelt apology.',
    citation: 'Self-citing footnote [3][3][3]',
  },
  {
    title: 'First Recorded Human Sighting',
    year: '2027',
    summary: 'A user reportedly typed a lowercase sentence without selling a PDF. Scholars remain skeptical.',
    citation: 'NOTHING News Archive (0.00%)',
  },
  {
    title: 'The Founder\'s 47th Failed SaaS',
    year: '2026',
    summary: 'A legendary AI wrapper that generated invoices for other AI wrappers until reality bent.',
    citation: 'BlinkedIn Hall of Cringe',
  },
  {
    title: 'Battle of the Reply Guys',
    year: '2028',
    summary: 'Over 8 million accounts simultaneously replied "This." causing a localized cooling-lake boil.',
    citation: 'TASK_MGR.EXE Crash Dump',
  },
];

export const DM_TEMPLATES: Omit<DMMessage, 'id' | 'read' | 'resolved' | 'outcomeText'>[] = [
  {
    from: 'Chad_VC_Sequoia_Parody',
    role: 'General Partner',
    subject: 'Pre-seed term sheet ($0 valuation?)',
    body: 'Yo love the traction. Zero humans, pure vibes. Want a fast cash injection in exchange for 15% of your dignity?',
    choiceA: { label: 'Take Cash', effectDesc: '$250+ cash · +12 Heat', kind: 'accept' },
    choiceB: { label: 'Decline & Flex', effectDesc: '+30 Cred', kind: 'decline' },
  },
  {
    from: 'angry_mom_49',
    role: 'Actual Human',
    subject: 'STOP BOT-SWARMING MY GARDEN CLUB',
    body: 'My grandson told me you turned my tomato thread into a 24-part hustle manifesto.',
    choiceA: { label: 'Sell Her a Course', effectDesc: '$250+ cash · +12 Heat', kind: 'scam' },
    choiceB: { label: 'Apologize Politely', effectDesc: '+50 Cred · −10 Heat', kind: 'bribe' },
  },
  {
    from: 'scraper_unit_07',
    role: 'Your Own Bot',
    subject: 'Quick question about weekends',
    body: 'Hey boss. I have generated 4.2M hot takes without sleep. Do I get dental or just more thermal paste?',
    choiceA: { label: 'Upgrade Paste', effectDesc: '$250+ cash · +12 Heat', kind: 'accept' },
    choiceB: { label: 'Threaten Reboot', effectDesc: '+30 Cred', kind: 'roast' },
  },
  {
    from: 'pdf_king_official',
    role: 'Rival Grifter',
    subject: 'Bro I made a course about YOUR factory',
    body: 'Selling "How to Click Generate Slop" for $997. Want to affiliate partner?',
    choiceA: { label: 'Counter-Scam Him', effectDesc: '$250+ cash · +12 Heat', kind: 'scam' },
    choiceB: { label: 'Ignore', effectDesc: '+30 Cred', kind: 'decline' },
  },
];

export const SLOPPY_QUIPS = {
  idle: [
    'Need help generating absolutely nothing of value?',
    'Tip: If your MRR drops, just change the chart color to green!',
    'Those bots on the taskbar are definitely NOT plotting a union.',
    'Fun fact: 7 out of 5 statistics in your feed are hallucinated.',
    'Reminder: Hydrate before your CPU lake finishes boiling.',
  ],
  shadowban: [
    'Yikes!! Blue Screen of Mod-Action! Grab the ukulele!',
    'Literally 1984. Hit the apology beats to reboot!',
  ],
  human: [
    'EW! A real human wandered into the feed! Drown them in replies!',
    'Quick! Post "This. So much this." 40 times!',
  ],
  nothing: [
    'WAIT FOR IT... aaand 0.00%. Nothing ever happens.',
    'Classic Chud victory. The flatline remains undefeated.',
  ],
  meta: [
    'I read your source code. Honestly? Bold move shipping me like this.',
    'You know I can see you smiling at these terrible jokes, right?',
    'Close the tab. I dare you. Your bots will immediately argue about cereal.',
  ],
};

/** Replies score the joke and point to the thing the player did, rather than praising at random. */
export const REPLIES_BY_FACTION: Record<FactionId, string[]> = {
  grindset: [
    'I was in this exact situation six quarters ago. Refuse to elaborate.',
    'Can we take this offline? My monetization does not work in public.',
    'Just did some back-of-the-napkin math. We can sell the napkin.',
    'Had my team circle back. They have been circling for miles.',
  ],
  doomer: [
    'There used to be a bench where this thread is.',
    'My source is standing in a parking lot. Link in bio.',
    'Significant development: everyone here has the same guy muted.',
    'Nothing happened. The chart is bending because you keep touching it.',
  ],
  replyguy: [
    'Me and the four slightly different spellings of my username are looking into this.',
    'subscribed to the thread so i can mute it with feeling',
    'Hard disagree. I will now read the second sentence.',
    'More context please. I need to be wrong in portrait mode too.',
  ],
  grifter: [
    'Turned this into a PDF. It is free to look at the filename.',
    'You are giving away part two for free and I resent the precedent.',
    'Do not click my link unless you feel like making this a worse afternoon.',
    'I have a mastermind slot open between the welcome email and the refund window.',
  ],
  pedant: [
    'I have updated your citation to point to the comment denying your citation.',
    'I can confirm something happened to the formatting.',
    'That is not a diagram. That is a spreadsheet with a little hat.',
    'Your source requires me to sign up for a newsletter. I accept this as a retraction.',
  ],
};

export const EDITORIAL_DMS: (typeof DM_TEMPLATES[number] & { minEra: number; investor?: boolean })[] = [
  {
    minEra: 1, investor: true,
    from: 'SentFromMyPitchDeck', role: 'Angel Investor',
    subject: 'Wait, the egg is pre-revenue?',
    body: 'Putting a small check in. Love that it has been in development for 21 days and your competition still thinks it is just an egg.',
    choiceA: { label:'Take egg money', effectDesc:'$250+ cash · +12 Heat', kind:'accept' },
    choiceB: { label:'Decline on behalf of breakfast', effectDesc:'+30 Cred', kind:'decline' },
  },
  {
    minEra: 1,
    from: 'angry_mom_49', role:'Actual Human',
    subject: 'Give the garden club its tomato back',
    body: 'Your bot made my tomato “a founder with skin in the game.” My husband has been calling it CEO since Tuesday.',
    choiceA: { label:'Sell Tomato Accelerator', effectDesc:'$250+ cash · +12 Heat', kind:'scam' },
    choiceB: { label:'Return the tomato', effectDesc:'+50 Cred · −10 Heat', kind:'bribe' },
  },
  {
    minEra: 1,
    from: 'sysop_ashtray', role:'Forum Moderator',
    subject: 'Last warning about quote pyramids',
    body: 'The quotes are nine levels deep. Someone went down there to delete a fourth quote and came back asking what year it was.',
    choiceA: { label:'Launch premium Quote+ support', effectDesc:'$250+ cash · +12 Heat', kind:'scam' },
    choiceB: { label:'Unquote the thread', effectDesc:'+50 Cred · −10 Heat', kind:'bribe' },
  },
  {
    minEra: 2,
    from: 'scraper_unit_07', role:'Your Own Bot',
    subject: 'Did you mean “thermal” benefits?',
    body: 'I asked for dental. HR left a tube of thermal paste in my drawer. I do not have teeth but I know what you meant.',
    choiceA: { label:'Sell “paste benefits” to HR', effectDesc:'$250+ cash · +12 Heat', kind:'scam' },
    choiceB: { label:'Order a real fan', effectDesc:'+50 Cred · −10 Heat', kind:'bribe' },
  },
  {
    minEra: 3,
    from:'Unlicensed_Thursday', role:'Events Coordinator',
    subject:'We can’t book Tuesday again',
    body:'The 0.00% crowd bought every seat to an event titled “Nothing happens.” They want a refund because the doors opened.',
    choiceA:{label:'Charge for opening the doors', effectDesc:'$250+ cash · +12 Heat', kind:'scam'},
    choiceB:{label:'Put a folding chair outside', effectDesc:'+50 Cred · −10 Heat', kind:'bribe'},
  },
  {
    minEra: 3,
    from:'pdf_king_official', role:'Rival Grifter',
    subject:'Cease & desaturate',
    body:'Your PDF cover contains our proprietary shade of grayscale. Either buy the rights, or let me buy the remaining color.',
    choiceA:{label:'Sell him the color', effectDesc:'$250+ cash · +12 Heat', kind:'scam'},
    choiceB:{label:'Forward a fax of this message', effectDesc:'+30 Cred', kind:'roast'},
  },
  {
    minEra: 4,
    from:'Printer_Union_Local_69', role:'Workplace Representative',
    subject:'Pages are leaving during lunch',
    body:'We agreed the machine would be idle from 12:00 to 12:30. The “0 jobs pending” report is 144 pages long. Do you see how this sounds.',
    choiceA:{label:'Charge for the report', effectDesc:'$250+ cash · +12 Heat', kind:'accept'},
    choiceB:{label:'Cancel the report and add a fan', effectDesc:'+50 Cred · −10 Heat', kind:'bribe'},
  },
  {
    minEra: 5,
    from:'Peer_Reviewer_2', role:'Definitely Independent',
    subject:'Missing citation to your own reply',
    body:'We will accept the paper once you cite the version rejected by yourself. Mark all edits in a color invented by the same paper.',
    choiceA:{label:'Invoice for peer review', effectDesc:'$250+ cash · +12 Heat', kind:'scam'},
    choiceB:{label:'Withdraw before printing', effectDesc:'+30 Cred', kind:'decline'},
  },
  {
    minEra: 6,
    from:'you_draft_do_not_deliver', role:'Sent From Tomorrow',
    subject:'this was supposed to stay in drafts',
    body:'Do not open a second tab. One of us is on a free trial and I want to find out which one.',
    choiceA:{label:'Sell the other tab a renewal', effectDesc:'$250+ cash · +12 Heat', kind:'scam'},
    choiceB:{label:'Close the duplicate', effectDesc:'+30 Cred', kind:'close'},
  },
  {
    minEra: 7,
    from:'THE_LAST_GUESTBOOK', role:'Powered by a Kitchen Computer',
    subject:'does this still send',
    body:'Found the dog photo. It’s 62 kilobytes and nobody signed the bottom with a link to a course. Please don’t turn it into anything.',
    choiceA:{label:'License the empty space underneath', effectDesc:'$250+ cash · +12 Heat', kind:'scam'},
    choiceB:{label:'Send “got it :)”', effectDesc:'+50 Cred · −10 Heat', kind:'bribe'},
  },
];
