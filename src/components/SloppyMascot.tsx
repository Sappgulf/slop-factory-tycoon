import { SloppyMood } from '../game/types';

export function SloppyMascot({
  mood,
  line,
  onClick,
}: {
  mood: SloppyMood;
  line: string;
  onClick: () => void;
}) {
  const isPanic = mood === 'panic' || mood === 'glitch';
  const showShades = mood === 'cool' || mood === 'money' || mood === 'smug';

  return (
    <div
      className="hidden md:flex fixed right-3 bottom-12 z-[900] flex-col items-end pointer-events-none max-w-[230px]"
      aria-live="polite"
    >
      {/* Speech Bubble */}
      <div className="pointer-events-auto relative bg-[#ffffcc] text-black border-2 border-black px-2.5 py-1.5 text-[11px] leading-snug shadow-[3px_3px_0_#000] mb-1.5">
        <div className="font-bold text-[9px] uppercase tracking-wider text-[#555] mb-0.5">
          SLOPPY — Helper Bot
        </div>
        <div>{line}</div>
        <div className="w-2.5 h-2.5 bg-[#ffffcc] border-r-2 border-b-2 border-black absolute -bottom-[7px] right-7 rotate-45" />
      </div>

      {/* Expressive Goblin-Paperclip SVG */}
      <button
        onClick={onClick}
        title="Click Sloppy for unsolicited advice"
        className={`pointer-events-auto bg-transparent border-0 p-0 cursor-pointer ${
          isPanic ? 'sloppy-panic' : 'sloppy-idle'
        }`}
      >
        <svg width="86" height="96" viewBox="0 0 86 96">
          {/* Paperclip body */}
          <path
            d="M28 74 V24 C28 10 58 10 58 24 V70 C58 84 22 84 22 68 V34"
            fill="none"
            stroke="#111"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M28 74 V24 C28 10 58 10 58 24 V70 C58 84 22 84 22 68 V34"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          {/* Goblin ears */}
          <polygon points="16,38 4,30 14,48" fill="#4ade80" stroke="#000" strokeWidth="2.2" />
          <polygon points="70,38 82,30 72,48" fill="#4ade80" stroke="#000" strokeWidth="2.2" />
          {/* Goblin head */}
          <ellipse cx="43" cy="40" rx="22" ry="18" fill={mood === 'glitch' ? '#22d3ee' : '#4ade80'} stroke="#000" strokeWidth="2.4" />
          {/* Sweat drops */}
          {(mood === 'sweating' || mood === 'panic' || mood === 'smug') && (
            <>
              <ellipse cx="22" cy="24" rx="2.5" ry="4" fill="#38bdf8" stroke="#000" strokeWidth="1" />
              <ellipse cx="64" cy="22" rx="2.5" ry="4" fill="#38bdf8" stroke="#000" strokeWidth="1" />
            </>
          )}
          {/* Eyes or shades */}
          {showShades ? (
            <>
              <rect x="26" y="31" width="14" height="9" rx="1" fill="#09090b" stroke="#000" strokeWidth="1.5" />
              <rect x="46" y="31" width="14" height="9" rx="1" fill="#09090b" stroke="#000" strokeWidth="1.5" />
              <line x1="40" y1="34" x2="46" y2="34" stroke="#000" strokeWidth="2.2" />
              <line x1="28" y1="33" x2="33" y2="33" stroke="#fff" strokeWidth="1.4" opacity="0.7" />
              <line x1="48" y1="33" x2="53" y2="33" stroke="#fff" strokeWidth="1.4" opacity="0.7" />
            </>
          ) : (
            <>
              <circle cx="34" cy="36" r="5" fill="#fff" stroke="#000" strokeWidth="1.8" />
              <circle cx="52" cy="36" r="5" fill="#fff" stroke="#000" strokeWidth="1.8" />
              <circle cx={mood === 'panic' ? 35 : 34} cy="36" r={mood === 'panic' ? 1.8 : 2.5} fill="#000" />
              <circle cx={mood === 'panic' ? 51 : 52} cy="36" r={mood === 'panic' ? 1.8 : 2.5} fill="#000" />
            </>
          )}
          {/* Mouth */}
          {mood === 'panic' || mood === 'crying' ? (
            <ellipse cx="43" cy="49" rx="7" ry="5" fill="#7f1d1d" stroke="#000" strokeWidth="1.8" />
          ) : (
            <path d="M32 47 Q43 56 54 47" fill="#7f1d1d" stroke="#000" strokeWidth="1.8" />
          )}
          {/* Little waving arms */}
          <path d="M22 60 Q10 54 8 44" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <path d="M64 60 Q76 54 78 44" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
