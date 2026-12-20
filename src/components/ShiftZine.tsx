/// <reference types="vite/client" />
import statusPage from '../../public/shift-zine/01-status-page.svg?raw';
import approvalBot from '../../public/shift-zine/02-approval-bot.svg?raw';
import copyBug from '../../public/shift-zine/03-copy-bug.svg?raw';
import singleSource from '../../public/shift-zine/04-single-source.svg?raw';
import receiptsArt from '../../public/shift-zine/meme-receipts.svg?raw';
import outrageArt from '../../public/shift-zine/meme-outrage.svg?raw';
import replyLoopArt from '../../public/shift-zine/meme-reply-loop.svg?raw';
import { MEMES, type MemeKind } from '../game/memes';
import './shiftZine.css';

type Story = {
  eyebrow: string;
  title: string;
  punchline: string;
  note: string;
  image: string;
  alt: string;
  tone: string;
};

const stories: Story[] = [
  {
    eyebrow: 'INCIDENT REVIEW / 01',
    title: 'THE STATUS PAGE SAYS WE’RE FINE.',
    punchline: 'It’s running on the server that’s down.',
    note: 'last checked by the server',
    image: statusPage,
    alt: 'A calm status screen reads “All OK” while its unplugged server smokes and a worker quietly holds the update.',
    tone: 'status',
  },
  {
    eyebrow: 'PROCESS IMPROVEMENT / 02',
    title: 'WE AUTOMATED APPROVALS.',
    punchline: 'The bot now rejects your request before you finish typing.',
    note: 'latency: 0.3 seconds',
    image: approvalBot,
    alt: 'A blank approval form is stamped denied by an approval machine while its creator looks on.',
    tone: 'approval',
  },
  {
    eyebrow: 'QUALITY ASSURANCE / 03',
    title: 'QA FINALLY REPRODUCED THE BUG.',
    punchline: 'It cloned itself into the sprint. All three copies are assigned to you.',
    note: 'ticket count: 3',
    image: copyBug,
    alt: 'A tiny bug wearing a staff badge escapes a photocopier as three copies of its ticket fly away.',
    tone: 'bug',
  },
  {
    eyebrow: 'KNOWLEDGE MANAGEMENT / 04',
    title: 'WE HAVE A SINGLE SOURCE OF TRUTH.',
    punchline: 'It’s a sticky note that says “ask Linda.” Linda’s on PTO.',
    note: 'source last seen: yesterday',
    image: singleSource,
    alt: 'Several contradictory reports point to one sticky note saying “Ask Linda,” beside an out-of-office calendar.',
    tone: 'source',
  },
];

const memeArtwork: Record<MemeKind, string> = {
  receipts: receiptsArt,
  deepfried: outrageArt,
  loop: replyLoopArt,
};

/** One index-addressable, hand-illustrated page from the shift zine. */
export function ShiftZine({ index, compact = false }: { index: number; compact?: boolean }) {
  const safeIndex = Number.isFinite(index) ? Math.trunc(index) : 0;
  const storyIndex = ((safeIndex % stories.length) + stories.length) % stories.length;
  const story = stories[storyIndex];
  return (
    <section className={`shift-zine${compact ? ' shift-zine--compact' : ''} shift-zine--${story.tone}`} aria-label={`Slop Factory zine: ${story.title}`}>
      <article className="shift-zine__page">
        <header className="shift-zine__masthead">
          <span className="shift-zine__brand">SLOP SHIFT</span>
          <span className="shift-zine__folio">FIELD NOTES&nbsp; / &nbsp;{String(storyIndex + 1).padStart(2, '0')}—04</span>
        </header>
        <figure className="shift-zine__composition">
          <div className="shift-zine__art" role="img" aria-label={story.alt} dangerouslySetInnerHTML={{ __html: story.image }} />
          <figcaption className="shift-zine__copy">
            <p className="shift-zine__eyebrow">{story.eyebrow}</p>
            <h2>{story.title}</h2>
            <p className="shift-zine__punchline">{story.punchline}</p>
            <p className="shift-zine__note"><span aria-hidden="true">↳</span> {story.note}</p>
          </figcaption>
        </figure>
      </article>
    </section>
  );
}

/** Shared inline SVG artwork for the Career meme press, feed and archive. */
export function MemeArt({ kind }: { kind: MemeKind }) {
  return (
    <span className="meme-art-shell" role="img" aria-label={MEMES[kind].name} dangerouslySetInnerHTML={{ __html: memeArtwork[kind] }} />
  );
}
