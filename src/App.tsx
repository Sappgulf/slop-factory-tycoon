import { isFloorShiftOpen, setFloorShiftOpen } from './game/shiftEntry';
import { saveGame } from './game/save';
import { lazy, Suspense, useEffect, useState } from 'react';
import { CanvasFX, emitFloatBurst } from './components/CanvasFX';
import { DailyResults, RunStatus } from './components/DailyShift';
import { ClassPickModal } from './components/ClassPickModal';
import { EndingScreen } from './components/EndingScreen';
import { MiniGamesOverlay } from './components/MiniGames';
import { OSWindow } from './components/OSWindow';
import { RelicDraftModal } from './components/RelicDraftModal';
import { RetroIcon } from './components/RetroIcons';
import { AchievementsModal, SettingsModal } from './components/SettingsModal';
import { SloppyMascot } from './components/SloppyMascot';
import { SubwayRunner } from './components/SubwayRunner';
import { Taskbar } from './components/Taskbar';
import { AimWin } from './components/windows/AimWin';
import { BotsWin } from './components/windows/BotsWin';
import { CapTableWin } from './components/windows/CapTableWin';
import { EncartaWin } from './components/windows/EncartaWin';
import { FactoryCamWin } from './components/windows/FactoryCamWin';
import { ForumsWin } from './components/windows/ForumsWin';
import { GraveyardWin } from './components/windows/GraveyardWin';
import { MrrPaintWin } from './components/windows/MrrPaintWin';
import { NotepadWin } from './components/windows/NotepadWin';
import { NothingWin } from './components/windows/NothingWin';
import { PipelineWin } from './components/windows/PipelineWin';
import { StatsWin } from './components/windows/StatsWin';
import { TaskMgrWin } from './components/windows/TaskMgrWin';
import { UpgradesWin } from './components/windows/UpgradesWin';
import { fmt, fmtMoney, fmtPct } from './game/format';
import { getLiveState, startGameLoop, useGameStore } from './game/store';
import { WindowId } from './game/types';

const ShiftRun = lazy(() => import('./components/ShiftRun').then(module => ({ default: module.ShiftRun })));

export default function App() {
  const s = useGameStore((st) => st.s);
  const act = useGameStore((st) => st.act);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 900);
  const [subwayOpen, setSubwayOpen] = useState(false);
  const [floorShift, setFloorShift] = useState(isFloorShiftOpen);
  const launchFloorShift = () => {
    setSubwayOpen(false);
    act.toggleStart(false);
    saveGame(getLiveState());
    setFloorShiftOpen(true);
    setFloorShift(true);
  };
  const closeFloorShift = () => {
    setFloorShiftOpen(false);
    setFloorShift(false);
  };

  const showingDaily = Boolean(s.daily?.result);
  const showingEnding = Boolean(!showingDaily && s.ending && s.activeModal !== 'class_pick');
  const showingMiniGame = !showingDaily && !s.ending && !s.activeModal && s.miniGame.type !== 'none';
  const showingRelic = !showingDaily && !s.ending && !s.activeModal && !showingMiniGame && s.relicDraftQueue.length > 0;
  const blockingOverlay = Boolean(showingDaily || s.activeModal || showingEnding || showingMiniGame || showingRelic);
  const showingAway = Boolean(s.awayMessage && !blockingOverlay);
  const desktopInert = blockingOverlay || showingAway;

  useEffect(() => {
    startGameLoop();
    const onResize = () => setIsMobile(window.innerWidth < 900);
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFloorShiftOpen()) return;
      const st = useGameStore.getState().s;
      const storeAct = useGameStore.getState().act;
      if (e.key === 'Escape') {
        if (st.activeModal && !st.needsClassPick) storeAct.setModal(null);
        else if (st.startMenuOpen) {
          storeAct.toggleStart(false);
          document.getElementById('slop-start')?.focus();
        }
        return;
      }
      if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey ||
          (e.target instanceof Element && e.target.closest('input, textarea, select, button, a[href], summary, [contenteditable], [role="button"], [role="slider"]')) ||
          st.activeModal || st.ending || st.daily?.result || st.needsClassPick || st.startMenuOpen ||
          st.miniGame.type !== 'none' || st.relicDraftQueue.length > 0 || st.awayMessage) return;
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        const res = useGameStore.getState().act.clickPost();
        emitFloatBurst(
          140 + Math.random() * 90,
          175 + Math.random() * 40,
          res.gained,
          res.isCrit
        );
      } else if (!e.repeat) {
        const lower = e.key.toLowerCase();
        if (lower === '1') storeAct.setMode('linkedin');
        else if (lower === '2') storeAct.setMode('aita');
        else if (lower === '3') storeAct.setMode('rage');
        else if (lower === '4') storeAct.setMode('breaking');
        else if (lower === 'o') storeAct.toggleOverclock();
        else if (lower === 't') storeAct.cascade();
        else if (lower === 'm') storeAct.toggleMute();
      }
    };
    const onHashChange = () => {
      if (location.hash === '#factory-shift' && !isFloorShiftOpen()) launchFloorShift();
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Auto-dismiss toast after 4.2s
  useEffect(() => {
    if (!s.toast || floorShift) return;
    const id = window.setTimeout(() => act.dismissToast(), 4200);
    return () => window.clearTimeout(id);
  }, [s.toast?.id, floorShift]);

  const desktopIcons: { id: WindowId; label: string; minEra: number }[] = [
    { id: 'notepad', label: 'Slop.exe', minEra: 0 },
    { id: 'forums', label: 'Forums.exe', minEra: 0 },
    { id: 'bots', label: 'Bots.exe', minEra: 0 },
    { id: 'upgrades', label: 'Tech.cpl', minEra: 1 },
    { id: 'mrr_paint', label: 'MRR.bmp', minEra: 1 },
    { id: 'aim', label: 'AIM.exe', minEra: 1 },
    { id: 'pipeline', label: 'Pipe.dll', minEra: 2 },
    { id: 'task_mgr', label: 'TaskMgr', minEra: 3 },
    { id: 'nothing', label: 'NOTHING', minEra: 4 },
    { id: 'graveyard', label: 'Sites.htm', minEra: 4 },
    { id: 'encarta', label: 'Encarta', minEra: 5 },
    { id: 'factory_cam', label: 'Cam01.exe', minEra: 0 },
    { id: 'stats', label: 'Stats.exe', minEra: 0 },
    { id: 'cap_table', label: 'Exit.xls', minEra: 0 },
  ];

  const renderWindowBody = (id: WindowId) => {
    switch (id) {
      case 'notepad':
        return (
          <NotepadWin
            s={s}
            onClickPost={act.clickPost}
            onSetMode={act.setMode}
            onBribe={act.bribe}
            onTriggerEnding={act.chooseEnding}
          />
        );
      case 'forums':
        return <ForumsWin s={s} onDrown={act.drown} onFeedAct={act.feedAct} />;
      case 'bots':
        return <BotsWin s={s} onBuy={act.buyGen} onBuyMode={act.setBuyMode} />;
      case 'mrr_paint':
        return <MrrPaintWin s={s} />;
      case 'upgrades':
        return <UpgradesWin s={s} onBuy={act.buyUpg} onPirate={act.pirate} />;
      case 'pipeline':
        return <PipelineWin s={s} onPipe={act.pipe} />;
      case 'task_mgr':
        return <TaskMgrWin s={s} />;
      case 'nothing':
        return <NothingWin s={s} onBet={act.bet} onPanic={act.panic} />;
      case 'graveyard':
        return <GraveyardWin s={s} onAcquire={act.acquire} />;
      case 'encarta':
        return <EncartaWin s={s} />;
      case 'aim':
        return <AimWin s={s} onResolve={act.dmResolve} />;
      case 'factory_cam':
        return <FactoryCamWin s={s} onClickBoost={act.clickPost} />;
      case 'stats':
        return <StatsWin s={s} onCopyWrapped={act.markWrappedCopied} />;
      case 'cap_table':
        return (
          <CapTableWin
            s={s}
            onBuyPerk={act.buyPerk}
            onExit={() => act.chooseEnding('vc_exit')}
            onNewRun={() => act.setModal('class_pick')}
          />
        );
    }
  };

  const eraTilt = (id: WindowId) => {
    if (s.meta.reducedMotion || isMobile || s.era < 5) return '';
    if (id === 'forums') return s.era >= 6 ? 'era-6-tilt' : 'era-5-tilt';
    if (id === 'nothing') return 'era-6-tilt';
    return '';
  };

  if (floorShift) return <Suspense fallback={
    <main aria-label="Loading Factory Shift" className="min-h-dvh grid place-items-center bg-[#213c36] p-4">
      <div className="win-outset p-4 text-center">
        <p role="status">Clocking in to Factory Shift…</p>
        <button className="win-btn mt-2 px-2 py-1" onClick={closeFloorShift}>Return to Slop OS</button>
      </div>
    </main>
  }><ShiftRun onExit={closeFloorShift} /></Suspense>;

  const tlSkin = s.timelineId === 'prime' ? '' : `tl-${s.timelineId}`;

  return (
    <div
      className={`os-desktop era-${s.era} ${tlSkin} w-screen h-dvh flex flex-col overflow-hidden relative ${
        s.meta.reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      <div className="contents" inert={desktopInert}>
      {/* Top Unregistered Title Strip */}
      <div className="bg-[#000080] text-white text-[10px] px-2 py-0.5 flex items-center justify-between gap-2 shrink-0 win-mono z-[950] border-b border-black">
        <div className="truncate font-bold flex items-center gap-1.5 min-w-0">
          <span className="hidden sm:inline">SLOP OS 98 [EVAL] ·</span>
          <span>SLOP: {fmt(s.slop)}</span>
          <span className="opacity-70">·</span>
          <span>
            <span className="hidden sm:inline">MRR: </span>
            {fmtMoney(s.mrr)}
          </span>
          <span className="opacity-70">·</span>
          <span>DIR: {fmtPct(s.dir, 1)}</span>
          {s.emDashesEmitted > 0 && (
            <span className="hidden md:inline text-[#fde047]">· —:{s.emDashesEmitted}</span>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={act.toggleOverclock}
            className={`border px-1.5 py-0 text-[9px] font-bold cursor-pointer ${
              s.overclock
                ? 'bg-[#dc2626] border-[#fef08a] text-[#fef08a] animate-pulse'
                : 'bg-[#1e293b] border-[#64748b] text-[#cbd5e1]'
            }`}
            title="1.5x Slop Output (+0.35 Heat/sec)"
          >
            {s.overclock ? 'OC 1.5x' : 'OC OFF'}
          </button>
          <button
            onClick={() => act.openWin('nothing')}
            className={`bg-black border px-1.5 py-0 text-[9px] font-bold cursor-pointer shrink-0 ${
              s.panicTimer > 0
                ? 'border-[#ef4444] text-[#fca5a5] animate-pulse'
                : 'border-[#16a34a] text-[#4ade80]'
            }`}
          >
            NOTHING: {s.panicTimer > 0 ? `${s.nothingIndex.toFixed(0)}%→0%` : '0.00%'}
          </button>
        </div>
      </div>

      {(s.daily || s.inheritance) && <RunStatus s={s} onLeave={act.leaveDaily} />}

      {/* Main Desktop Area */}
      <main
        className="flex-1 min-h-0 relative overflow-hidden"
        onClick={() => {
          if (s.startMenuOpen) act.toggleStart(false);
        }}
      >
        {isMobile ? (
          /* Mobile Pocket-PC / WinCE single-window shell */
          <div className="w-full h-full p-1 flex flex-col gap-1">
            {/* Compact Tappable Sloppy Bar on Mobile */}
            <button
              onClick={act.pokeSloppy}
              className="bg-[#ffffcc] border border-black px-2 py-1 text-left text-[10px] leading-tight shrink-0 flex items-center gap-2 shadow-[2px_2px_0_rgba(0,0,0,0.4)]"
            >
              <span className="shrink-0 font-black">🤖 </span>
              <span className="truncate font-bold text-black">{s.sloppyLine}</span>
            </button>
            <div className="flex-1 min-h-0">
              <OSWindow
                win={{ ...s.windows[s.mobileTab], open: true, minimized: false }}
                isMobile
                alertTitle={s.mobileTab === 'nothing' && s.panicTimer > 0}
                onFocus={() => {}}
                onClose={() => {}}
                onMin={() => {}}
                onMove={() => {}}
              >
                {renderWindowBody(s.mobileTab)}
              </OSWindow>
            </div>
            {s.mobileTab !== 'notepad' && (
              <button
                onClick={(e) => {
                  const res = act.clickPost();
                  navigator.vibrate?.(10);
                  const rect = e.currentTarget.getBoundingClientRect();
                  emitFloatBurst(rect.left + rect.width * 0.5, rect.top, res.gained, res.isCrit);
                }}
                className="win-btn bg-[#ea580c] text-white py-2.5 text-[13px] font-black shrink-0"
              >
                {s.combo >= 5 ? '🔥 FEVER SLOP 🔥' : 'GENERATE SLOP'} (+{fmt(s.slopPerClick)})
              </button>
            )}
          </div>
        ) : (
          /* Desktop Draggable Multi-Window OS */
          <>
            {/* Desktop Shortcut Icons */}
            <div className="absolute right-2 top-2 grid grid-cols-2 gap-x-1 gap-y-2 z-10 pointer-events-auto">
              {desktopIcons
                .filter((i) => s.era >= i.minEra || i.id === 'cap_table')
                .map((ic) => (
                  <button
                    key={ic.id}
                    onClick={() => act.openWin(ic.id)}
                    className="w-[62px] flex flex-col items-center gap-0.5 bg-transparent border-0 cursor-pointer p-1 hover:bg-white/20 rounded-sm"
                  >
                    <RetroIcon name={ic.id} size={24} />
                    <span className="text-white text-[10px] font-bold [text-shadow:1px_1px_0_#000] leading-tight text-center">
                      {ic.label}
                    </span>
                  </button>
                ))}
            </div>

            {/* Open OS Windows */}
            {(Object.keys(s.windows) as WindowId[]).map((id) => (
              <OSWindow
                key={id}
                win={s.windows[id]}
                isMobile={false}
                alertTitle={id === 'nothing' && s.panicTimer > 0}
                tiltClass={eraTilt(id)}
                onFocus={() => act.focusWin(id)}
                onClose={() => act.closeWin(id)}
                onMin={() => act.minWin(id)}
                onMove={(x, y) => act.moveWin(id, x, y)}
                onResize={(w, h) => act.resizeWin(id, w, h)}
              >
                {renderWindowBody(id)}
              </OSWindow>
            ))}

            {/* Desktop Post-It Sticky Note (Weather + Quick Runner) */}
            <div className="hidden xl:flex fixed right-3 top-[310px] z-[20] w-[142px] bg-[#fef08a] border-2 border-black p-2 shadow-[3px_3px_0_rgba(0,0,0,0.45)] -rotate-2 flex-col gap-1 text-[9px]">
              <div className="font-black border-b border-black/30 pb-0.5">📌 META NOTE</div>
              <div className="font-bold">{s.weather.name}</div>
              <div className="text-[#15803d] font-bold">
                ↑ {s.weather.favored.toUpperCase()} x{s.weather.mult}
              </div>
              <button
                onClick={() => setSubwayOpen((v) => !v)}
                className="win-btn mt-1 py-0.5 text-[8px] bg-[#f97316] text-white"
              >
                {subwayOpen ? 'HIDE SUBWAY' : 'PLAY SUBWAY +50%'}
              </button>
            </div>

            {/* Adware Spam Popups (Era 3+) */}
            {s.adPopups.map((ad) => (
              <div
                key={ad.id}
                style={{ left: Math.min(ad.x, Math.max(20, window.innerWidth - 260)), top: Math.min(ad.y, Math.max(40, window.innerHeight - 180)) }}
                className="fixed w-[230px] win-outset p-1 z-[1300] shadow-[6px_6px_0_rgba(0,0,0,0.55)]"
              >
                <div className="win-titlebar win-titlebar-alert">
                  <span className="truncate">{ad.title}</span>
                  <button
                    onClick={() => act.closeAd(ad.id, false)}
                    className="win-btn w-4 h-3.5 text-[9px] leading-none"
                  >
                    ×
                  </button>
                </div>
                <div className="bg-[#fef08a] p-2 text-[10px] flex flex-col gap-1.5">
                  <div className="font-bold leading-snug">{ad.body}</div>
                  <button
                    onClick={() => act.closeAd(ad.id, true)}
                    className="win-btn win-btn-danger py-1 text-[10px]"
                  >
                    {ad.cta} (+{fmtMoney(ad.rewardMrr)})
                  </button>
                </div>
              </div>
            ))}
          </>
        )}

        {/* Toast Notification */}
        {s.toast && (
          <div
            onClick={act.dismissToast}
            className={`fixed top-8 left-1/2 -translate-x-1/2 z-[1800] win-outset px-3 py-1.5 text-[11px] shadow-[4px_4px_0_#000] cursor-pointer max-w-[92vw] ${
              s.toast.kind === 'crit'
                ? 'bg-[#fee2e2] border-2 border-[#dc2626]'
                : s.toast.kind === 'unlock'
                  ? 'bg-[#fef9c3] border-2 border-[#ca8a04]'
                  : 'bg-[#ffffe1]'
            }`}
          >
            <div className="font-black text-[#000080]">{s.toast.title}</div>
            <div>{s.toast.body}</div>
          </div>
        )}

      </main>

      {/* Sloppy Mascot (Desktop) */}
      {!isMobile && <SloppyMascot
        mood={s.sloppyMood}
        line={s.sloppyLine}
        onClick={act.pokeSloppy}
      />}

      {/* Bottom Start Taskbar + Marching Protest Bots */}
      <Taskbar
        s={s}
        isMobile={isMobile}
        onToggleStart={() => act.toggleStart()}
        onOpenWin={act.openWin}
        onToggleMute={act.toggleMute}
        onOpenSettings={() => act.setModal('settings')}
        onOpenAchievements={() => act.setModal('achievements')}
        onStartNew={() => act.setModal('class_pick')}
        onFloorShift={launchFloorShift}
        onCascade={act.cascade}
        onOpenSubway={() => {
          setSubwayOpen(true);
          act.toggleStart(false);
        }}
      />

      {/* Optional Playable Subway Focus Retention Runner */}
      {subwayOpen && (
        <SubwayRunner
          onFinish={(score) => act.retentionDone(score)}
          onClose={() => setSubwayOpen(false)}
        />
      )}

      {/* Subtle CRT Scanlines in Era 6-7 */}
      {s.era >= 6 && !s.meta.reducedMotion && !isMobile && (
        <div className="crt-overlay fixed inset-0 z-[1400] pointer-events-none" />
      )}

      {/* Floating Click Popups */}
      <CanvasFX />

      </div>

        {/* Offline Return Guilt-Trip Popup */}
        {showingAway && (
          <div role="dialog" aria-modal="true" aria-label="Save and offline report" className="fixed inset-0 bg-black/50 z-[2200] flex items-center justify-center p-3">
            <div className="win-outset max-w-sm w-full p-1 shadow-[6px_6px_0_#000]">
              <div className="win-titlebar">
                <span>WHILE_YOU_TOUCHED_GRASS.TXT</span>
              </div>
              <div className="bg-white p-3 text-[11px] flex flex-col gap-2">
                <p>{s.awayMessage}</p>
                <button onClick={act.dismissAway} className="win-btn py-1.5">
                  OK, BACK TO WORK
                </button>
              </div>
            </div>
          </div>
        )}
      {/* Modals & Overlays */}
      {showingRelic && <RelicDraftModal s={s} onPick={act.pickRelic} />}
      {showingMiniGame && <MiniGamesOverlay
        s={s}
        onApologyTap={act.apologyTap}
        onCaptchaPick={act.captchaPick}
        onRatioTap={act.ratioTap}
        onMutinyPick={act.mutinyPick}
        onVcHit={act.vcHit}
      />}
      {s.activeModal === 'class_pick' && (
        <ClassPickModal
          s={s}
          onStart={(c, t, seed) => act.newRun(c, t, seed)}
          onDaily={act.openDaily}
          onFloorShift={launchFloorShift}
          getDailyCode={act.dailyCode}
          onLeaveDaily={act.leaveDaily}
          onCancel={s.needsClassPick ? undefined : () => act.setModal(null)}
        />
      )}
      {s.activeModal === 'settings' && (
        <SettingsModal
          s={s}
          onClose={() => act.setModal(null)}
          onToggleMute={act.toggleMute}
          onToggleReduced={act.toggleReducedMotion}
          onImport={act.importRaw}
          onReset={act.hardReset}
        />
      )}
      {s.activeModal === 'achievements' && (
        <AchievementsModal s={s} onClose={() => act.setModal(null)} />
      )}
      {showingDaily && s.daily && <DailyResults s={s} onLeave={act.leaveDaily}
        onReplay={() => act.openDaily(s.daily!.code, true)} />}
      {showingEnding && <EndingScreen
        s={s}
        onNewRun={() => act.setModal('class_pick')}
        onCopyWrapped={act.markWrappedCopied}
      />}
    </div>
  );
}
