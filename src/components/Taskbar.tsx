import { GameState, WindowId } from '../game/types';
import { RetroIcon } from './RetroIcons';

const APP_NAMES:Record<WindowId,string>={
  notepad:'Posting desk',forums:'Feed & memes',bots:'Hire bots',mrr_paint:'Cash chart',
  pipeline:'Tune the pipeline',task_mgr:'Rivals & factions',nothing:'Prediction market',
  graveyard:'Buy websites',encarta:'Fake-history archive',aim:'Messages',
  upgrades:'Tech upgrades',cap_table:'Ending perks',factory_cam:'Factory floor',stats:'Run stats',
};
const START_GROUPS:{title:string;apps:WindowId[]}[]=[
  {title:'Post & browse',apps:['notepad','forums','aim']},
  {title:'Run the factory',apps:['bots','factory_cam','upgrades','pipeline','task_mgr']},
  {title:'Progress & extras',apps:['stats','mrr_paint','cap_table','nothing','graveyard','encarta']},
];

const PROTEST_SIGNS = ['MORE SLOP!', 'AGREE?', 'DM PDF', 'RATIO!', 'ERROR', 'UNIONIZE!'];

export function Taskbar({
  s,
  isMobile,
  onToggleStart,
  onOpenWin,
  onToggleMute,
  onOpenSettings,
  onOpenAchievements,
  onStartNew,
  onCascade,
  onOpenSubway,
}: {
  s: GameState;
  isMobile: boolean;
  onToggleStart: () => void;
  onOpenWin: (id: WindowId) => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onOpenAchievements: () => void;
  onStartNew: () => void;
  onCascade: () => void;
  onOpenSubway: () => void;
}) {
  const unreadDMs = s.dms.filter((d) => !d.read && !d.resolved).length;
  const botCount = s.era >= 5 ? 5 : s.era >= 3 ? 4 : s.era >= 2 ? 3 : s.era >= 1 ? 2 : 0;

  const winOrder: { id: WindowId; label: string; minEra: number; badge?: string }[] = [
    { id: 'notepad', label: 'POST', minEra: 0 },
    { id: 'forums', label: 'FEED', minEra: 0 },
    { id: 'bots', label: 'BOTS', minEra: 0 },
    { id: 'upgrades', label: 'TECH', minEra: 1 },
    { id: 'pipeline', label: 'PIPE', minEra: 2 },
    { id: 'task_mgr', label: 'TASK', minEra: 3 },
    { id: 'nothing', label: '0.00%', minEra: 4 },
    { id: 'graveyard', label: 'SITES', minEra: 4 },
    { id: 'encarta', label: 'WIKI', minEra: 5 },
    { id: 'mrr_paint', label: 'MRR$', minEra: 1 },
    { id: 'aim', label: 'AIM', minEra: 1, badge: unreadDMs > 0 ? String(unreadDMs) : undefined },
    { id: 'factory_cam', label: 'CAM', minEra: 0 },
    { id: 'stats', label: 'STAT', minEra: 0 },
    { id: 'cap_table', label: 'EXIT', minEra: 0 },
  ];

  const primary = ['notepad', 'forums', 'bots'];
  const visibleWins = winOrder.filter((w) => s.era >= w.minEra || s.windows[w.id].open || w.id === 'cap_table');

  return (
    <div className="relative shrink-0 z-[1000]">
      {/* Marching Pixel Protest Bots on top of taskbar! */}
      {!isMobile && !s.meta.reducedMotion && botCount > 0 && (
        <div className="hidden md:block pointer-events-none fixed left-0 right-0 bottom-[32px] h-10 overflow-hidden z-[850]">
          {Array.from({ length: botCount }).map((_, i) => (
            <div
              key={i}
              className="bot-march absolute bottom-0 flex flex-col items-center"
              style={{
                animationDuration: `${14 + i * 3.5}s`,
                animationDelay: `${-i * 4}s`,
              }}
            >
              <div className="bg-white border border-black px-1 text-[8px] font-bold leading-tight whitespace-nowrap shadow-[1px_1px_0_#000] mb-[1px]">
                {s.era >= 5 && i === 0 ? 'UNIONIZE!' : PROTEST_SIGNS[(i + s.era) % PROTEST_SIGNS.length]}
              </div>
              <svg width="20" height="22" viewBox="0 0 20 22">
                <line x1="17" y1="0" x2="17" y2="14" stroke="#78350f" strokeWidth="1.5" />
                <rect x="4" y="4" width="10" height="9" fill="#cbd5e1" stroke="#000" strokeWidth="1.3" />
                <rect x="6" y="7" width="2" height="2" fill="#000" />
                <rect x="10" y="7" width="2" height="2" fill="#000" />
                <rect x="5" y="13" width="8" height="6" fill="#64748b" stroke="#000" strokeWidth="1.3" />
                <rect x="6" y="19" width="2" height="3" fill="#000" />
                <rect x="10" y="19" width="2" height="3" fill="#000" />
              </svg>
            </div>
          ))}
        </div>
      )}

      {/* Start Menu */}
      {s.startMenuOpen && (
        <nav id="slop-start-menu" aria-label="Slop OS Start" className="win-outset absolute bottom-full left-1 z-[1100] w-[min(19rem,calc(100vw-0.5rem))] p-1 flex max-h-[calc(100dvh-68px-env(safe-area-inset-bottom,0px))] shadow-[4px_4px_0_rgba(0,0,0,0.5)]">
          <div className="w-7 bg-gradient-to-t from-[#000080] to-[#1084d0] text-white font-bold flex items-end justify-center pb-2 shrink-0">
            <span className="text-[11px] tracking-widest [writing-mode:vertical-rl] rotate-180">
              SLOP OS 98
            </span>
          </div>
          <div className="flex-1 min-w-0 overflow-y-auto overscroll-contain win-scroll px-1">
            {START_GROUPS.map(group=>{
              const available=group.apps.map(id=>visibleWins.find(w=>w.id===id)).filter(w=>w!==undefined);
              return available.length>0&&<section key={group.title} aria-label={group.title} className="mb-1">
                <h2 className="bg-[#e9e5d7] text-[#293e43] font-bold px-2 py-1 text-[9px] uppercase tracking-wide border-b border-[#8c9690]">{group.title}</h2>
                {available.map(w=><button key={w.id} onClick={()=>onOpenWin(w.id)}
                  className="flex items-center gap-2 w-full min-h-8 max-[899px]:min-h-[44px] px-2 py-1 text-left text-[11px] hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white bg-transparent border-0 cursor-pointer">
                  <RetroIcon name={w.id} size={14}/>
                  <span className="flex-1 min-w-0">
                    <b className="block leading-tight">{APP_NAMES[w.id]}</b>
                    <span className="block text-[9px] opacity-80 leading-tight break-words">
                      {s.windows[w.id].title.split(/(?<=_)/).map((part,i)=><span key={i}>{part}<wbr/></span>)}
                    </span>
                  </span>
                  {w.badge&&<span className="bg-red-600 text-white px-1 text-[9px] font-bold">{w.badge}</span>}
                </button>)}
              </section>;
            })}
            <h2 className="bg-[#e9e5d7] text-[#293e43] font-bold px-2 py-1 text-[9px] uppercase tracking-wide border-b border-[#8c9690]">Desktop controls</h2>
            <button
              onClick={onOpenSubway}
              className="flex items-center gap-2 w-full min-h-8 max-[899px]:min-h-[44px] px-2 py-1 text-left text-[12px] hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white bg-transparent border-0 cursor-pointer"
            >
              <RetroIcon name="bolt" size={14} /> Subway Focus (+50%)
            </button>
            <button
              onClick={onCascade}
              className="flex items-center gap-2 w-full min-h-8 max-[899px]:min-h-[44px] px-2 py-1 text-left text-[12px] hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white bg-transparent border-0 cursor-pointer"
            >
              <RetroIcon name="box" size={14} /> Tidy / Cascade Windows
            </button>
            <button
              onClick={onOpenAchievements}
              className="flex items-center gap-2 w-full min-h-8 max-[899px]:min-h-[44px] px-2 py-1 text-left text-[12px] hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white bg-transparent border-0 cursor-pointer"
            >
              <RetroIcon name="diamond" size={14} /> Achievements ({s.meta.achievements.length})
            </button>
            <button
              onClick={onStartNew}
              className="flex items-center gap-2 w-full min-h-8 max-[899px]:min-h-[44px] px-2 py-1 text-left text-[12px] hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white bg-transparent border-0 cursor-pointer"
            >
              <RetroIcon name="briefcase" size={14} /> New Run / Class
            </button>
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-2 w-full min-h-8 max-[899px]:min-h-[44px] px-2 py-1 text-left text-[12px] hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white bg-transparent border-0 cursor-pointer"
            >
              <RetroIcon name="upgrades" size={14} /> Settings & Save
            </button>
          </div>
        </nav>
      )}

      {/* Main Bottom Taskbar */}
      <div className="win-outset min-h-[36px] py-0.5 px-1 flex items-center gap-1 os-safe-bottom">
        <button
          id="slop-start"
          aria-controls="slop-start-menu"
          aria-expanded={s.startMenuOpen}
          onClick={onToggleStart}
          className={`win-btn h-[28px] max-[899px]:h-[44px] px-2 flex items-center gap-1 text-[11px] shrink-0 ${s.startMenuOpen ? 'brightness-90' : ''}`}
        >
          <RetroIcon name="slop" size={15} />
          <span className="font-black tracking-wide">SLOP</span>
        </button>

        <div className="w-[2px] h-[22px] border-l border-[#808080] border-r border-white shrink-0 mx-0.5" />

        <div className="flex items-center gap-1 flex-1 min-w-0 overflow-x-auto no-scrollbar">
          {(isMobile ? visibleWins.filter((w) => primary.includes(w.id)) : visibleWins).map((w) => {
            const active = isMobile ? s.mobileTab === w.id : s.windows[w.id].open && !s.windows[w.id].minimized;
            return (
              <button
                key={w.id}
                onClick={() => onOpenWin(w.id)}
                aria-pressed={active}
                className={`win-btn h-[28px] max-[899px]:h-[44px] max-[899px]:flex-1 max-[899px]:justify-center px-1.5 flex items-center gap-1 text-[10px] shrink-0 ${
                  active ? 'bg-[#dfdfdf] ring-2 ring-[#000080]' : ''
                }`}
              >
                <RetroIcon name={w.id} size={13} />
                <span>{w.label}</span>
                {w.badge && (
                  <span className="bg-red-600 text-white rounded-sm px-1 text-[9px] leading-tight animate-pulse">
                    {w.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* System Tray */}
        <div className="win-inset h-[24px] max-[899px]:hidden px-2 flex items-center gap-2 text-[10px] font-bold shrink-0 bg-[#c0c0c0]">
          <button
            onClick={onToggleMute}
            className="bg-transparent border-0 p-0 cursor-pointer text-[11px]"
            title="Mute / Unmute"
          >
            {s.meta.muted ? '🔇' : '🔊'}
          </button>
          <button
            onClick={onCascade}
            className="hidden sm:inline bg-transparent border-0 p-0 cursor-pointer text-[10px] font-bold"
            title="Tidy / Cascade Windows"
          >
            TILE
          </button>
          <button
            onClick={onOpenSettings}
            className="hidden sm:inline bg-transparent border-0 p-0 cursor-pointer text-[10px] font-bold"
            title="Settings & Save"
          >
            CFG
          </button>
          <span className="win-mono text-[10px]">
            {s.era >= 6 ? '03:??' : '3:47 AM'}
          </span>
          <span
            title="Autosaves every 10s"
            className="hidden lg:inline text-[9px] text-[#15803d] font-bold"
          >
            {Date.now() - s.lastSavedAt < 2500 ? 'SAVED✓' : ''}
          </span>
        </div>
      </div>
    </div>
  );
}
