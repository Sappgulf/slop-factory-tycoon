import { FlavorMix, GameState, IngestSource, MonetizeOutlet } from '../../game/types';

export function PipelineWin({
  s,
  onPipe,
}: {
  s: GameState;
  onPipe: (u: { ingest?: IngestSource; outlet?: MonetizeOutlet; mix?: Partial<FlavorMix>; amp?: keyof GameState['amps'] }) => void;
}) {
  const ingests: { id: IngestSource; label: string; tag: string }[] = [
    { id: 'humans', label: 'Real Humans', tag: 'Coherent' },
    { id: 'reddit2016', label: '2016 Reddit', tag: 'Balanced' },
    { id: 'scrape', label: 'Competitors', tag: '+Heat' },
    { id: 'bot_loop', label: 'Bot Loop', tag: '1.65x / Drain' },
    { id: 'discourse', label: 'Live Wire', tag: 'Volatile' },
  ];

  const outlets: { id: MonetizeOutlet; label: string; tag: string }[] = [
    { id: 'adsense', label: 'Adsense', tag: 'Safe' },
    { id: 'affiliate', label: 'Affiliates', tag: '1.35x' },
    { id: 'pdf997', label: '$997 PDFs', tag: '1.9x +Heat' },
    { id: 'crypto_casino', label: 'Crypto Ads', tag: '2.6x -Cred' },
    { id: 'sell_data', label: 'Sell to Labs', tag: 'Collapse+' },
  ];

  const flavors: { key: keyof FlavorMix; label: string; color: string }[] = [
    { key: 'rage', label: 'Rage', color: '#dc2626' },
    { key: 'grindset', label: 'Grindset', color: '#d97706' },
    { key: 'wholesome', label: 'Wholesome', color: '#16a34a' },
    { key: 'doomer', label: 'Doomer', color: '#7c3aed' },
    { key: 'brainrot', label: 'Brainrot', color: '#db2777' },
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 bg-[#1e293b] text-[#e2e8f0] win-scroll">
      {/* Discourse Weather */}
      <div className="border border-[#38bdf8] bg-[#0f172a] p-1.5 text-[10px]">
        <div className="flex justify-between font-black text-[#38bdf8]">
          <span>⛅ META: {s.weather.name.toUpperCase()}</span>
          <span className="win-mono">{Math.ceil(s.weather.timeLeft)}s</span>
        </div>
        <div className="text-[9px] text-[#cbd5e1]">{s.weather.desc}</div>
        <div className="text-[9px] mt-0.5 win-mono">
          <span className="text-[#4ade80]">BOOST: {s.weather.favored.toUpperCase()} x{s.weather.mult}</span>
          {' · '}
          <span className="text-[#f87171]">NERF: {s.weather.hated.toUpperCase()}</span>
        </div>
      </div>

      {/* Stage 1: Ingest */}
      <div className="text-[9px] font-black text-[#facc15]">1. INGEST SOURCE</div>
      <div className="grid grid-cols-5 gap-1">
        {ingests.map((i) => (
          <button
            key={i.id}
            onClick={() => onPipe({ ingest: i.id })}
            className={`win-btn py-1 px-0.5 text-[8px] leading-tight ${
              s.ingest === i.id ? 'bg-[#0284c7] text-white' : ''
            }`}
          >
            <div className="truncate">{i.label}</div>
            <div className="opacity-75 truncate">{i.tag}</div>
          </button>
        ))}
      </div>

      {/* Stage 2: Winamp Flavor Equalizer */}
      <div className="text-[9px] font-black text-[#facc15]">2. FLAVOR EQUALIZER</div>
      <div className="bg-[#090d16] border border-[#475569] p-2 flex flex-col gap-1.5">
        {flavors.map((f) => (
          <label key={f.key} className="flex items-center gap-2 text-[10px]">
            <span className="w-16 font-bold win-mono" style={{ color: f.color }}>
              {f.label}
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={s.mix[f.key]}
              onChange={(e) => onPipe({ mix: { [f.key]: Number(e.target.value) } })}
              className="flex-1 accent-[#22c55e] cursor-pointer"
            />
            <span className="w-7 text-right win-mono text-[9px]">{s.mix[f.key]}</span>
          </label>
        ))}
      </div>

      {/* Amplifiers */}
      <div className="text-[9px] font-black text-[#facc15]">AMPLIFIERS</div>
      <div className="flex flex-wrap gap-1">
        {([
          ['emDash', 'Em-Dash —'],
          ['subway', 'Subway Split', s.upgrades.subway_amp],
          ['yellowCaps', 'BOLD CAPS', s.upgrades.yellow_captions],
          ['fakeSources', 'Sources Say', s.upgrades.fake_sources_amp],
          ['rageTypos', 'Rage Typos', s.upgrades.rage_typos_amp],
        ] as [keyof GameState['amps'], string, boolean?][]).map(([key, label, unlocked]) => {
          const canToggle = unlocked === undefined || unlocked;
          return (
            <button
              key={key}
              disabled={!canToggle}
              onClick={() => onPipe({ amp: key })}
              className={`win-btn px-2 py-0.5 text-[9px] ${
                s.amps[key] ? 'bg-[#16a34a] text-white' : ''
              }`}
            >
              {s.amps[key] ? '✓ ' : ''}
              {label}
            </button>
          );
        })}
      </div>

      {/* Stage 3: Monetize Outlet */}
      <div className="text-[9px] font-black text-[#facc15]">3. MONETIZE OUTLET</div>
      <div className="grid grid-cols-5 gap-1">
        {outlets.map((o) => (
          <button
            key={o.id}
            onClick={() => onPipe({ outlet: o.id })}
            className={`win-btn py-1 px-0.5 text-[8px] leading-tight ${
              s.outlet === o.id ? 'bg-[#15803d] text-white' : ''
            }`}
          >
            <div className="truncate">{o.label}</div>
            <div className="opacity-75 truncate">{o.tag}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
