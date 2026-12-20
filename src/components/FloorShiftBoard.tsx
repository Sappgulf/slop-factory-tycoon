import { useEffect, useState } from 'react';
import type { FloorShiftCommand, FloorShiftState } from '../game/floorShift';
import { commandFloorShift, floorShiftCommandCost } from '../game/floorShift';
import { FloorMachine } from './FloorMachine';
import { ShiftZine } from './ShiftZine';
import './floorShiftBoard.css';

type FloorShiftLot = FloorShiftState['lots'][number];
type FloorStation = FloorShiftState['stations'][number];
type StationId = FloorStation['id'];

type Props = {
  state: FloorShiftState;
  dispatch: (command: FloorShiftCommand) => void;
  onExit: () => void;
  onRestart: () => void;
  onPause?: () => void;
  onReadPrint?: (index: number) => void;
};

type NextMove = {
  stationId: StationId;
  verb: string;
  hint: string;
};

const STATION_COPY: Record<StationId, { order: string; short: string }> = {
  press: { order: '01', short: 'PRESS' },
  pack: { order: '02', short: 'PACK' },
  dispatch: { order: '03', short: 'DOCK' },
};

function nextMove(lot: FloorShiftLot): NextMove | null {
  if (lot.stage === 'raw') return { stationId: 'press', verb: 'Press batch', hint: 'Shape the raw stock.' };
  if (lot.stage === 'pressed') return { stationId: 'pack', verb: 'Pack batch', hint: 'Box it before freshness falls.' };
  if (lot.stage === 'packed') return { stationId: 'dispatch', verb: 'Ship batch', hint: 'Send it out and bank the order.' };
  return null;
}

function formatClock(seconds: number) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function stageName(stage: FloorShiftLot['stage']) {
  if (stage === 'raw') return 'Raw stock';
  if (stage === 'pressed') return 'Pressed';
  if (stage === 'packed') return 'Packed';
  if (stage === 'delivered') return 'Shipped';
  return 'Spoiled';
}

function sourceRiskName(risk: FloorShiftLot['sourceRisk']) {
  return risk === 2 ? 'HIGH' : risk === 1 ? 'MED' : 'LOW';
}

function stationIssue(station: FloorStation, state: FloorShiftState) {
  if (state.power.breakerTripped) return 'Reset breaker first';
  if (station.damaged) return 'Station jammed · repair it';
  if (!station.powered) return `Power ${station.label} first`;
  return '';
}

function WorkLot({ lot, batchNumber, state, dispatch }: {
  lot: FloorShiftLot;
  batchNumber: number;
  state: FloorShiftState;
  dispatch: Props['dispatch'];
}) {
  const move = nextMove(lot);
  const station = move ? state.stations.find((item) => item.id === move.stationId) : undefined;
  const incoming = lot.arrivalAtSeconds > state.elapsedSeconds;
  const issue = station ? stationIssue(station, state) : '';
  const command: FloorShiftCommand | null = move ? { type: 'processLot', lotId: lot.id, stationId: move.stationId } : null;
  const seconds = command ? floorShiftCommandCost(command) : 0;
  const disabled = !move || incoming || !station || !!issue || state.status !== 'running';
  const latestTrace = lot.trace[lot.trace.length - 1];
  const traceStation = latestTrace && state.stations.find((item) => item.id === latestTrace.stationId);

  return <article className={`floor-lot ${incoming ? 'is-incoming' : ''}`} aria-labelledby={`floor-lot-${lot.id}`}>
    <div className="floor-lot__topline">
      <span className="floor-lot__batch">BATCH {String(batchNumber).padStart(2, '0')} · {stageName(lot.stage).toUpperCase()}</span>
      <span className={`floor-lot__risk floor-lot__risk--${sourceRiskName(lot.sourceRisk).toLowerCase()}`}>SOURCE {sourceRiskName(lot.sourceRisk)}</span>
    </div>
    <div className="floor-lot__identity">
      <div className="floor-lot__product"><h3 id={`floor-lot-${lot.id}`}>{lot.product}</h3><span className="floor-lot__origin">From {lot.origin}{lot.originDetail ? ` · ${lot.originDetail}` : ''}</span><span className="floor-lot__arrival-fresh">Dock freshness {Math.round(lot.freshnessAtArrival)}%</span></div>
      <div className="floor-lot__meters" aria-label="Batch condition">
        <div className="floor-lot__meter"><span>FRESH</span><b>{Math.round(lot.freshness)}%</b><progress aria-label={`${lot.product} freshness`} value={Math.max(0, Math.min(100, lot.freshness))} max={100} /></div>
        <div className="floor-lot__meter"><span>QUALITY</span><b>{Math.round(lot.quality)}%</b><progress aria-label={`${lot.product} quality`} value={Math.max(0, Math.min(100, lot.quality))} max={100} /></div>
      </div>
    </div>
    {move && !incoming ? <div className="floor-lot__action-row">
      <div className="floor-lot__instruction">
        <span>{issue ? 'LINE BLOCKED' : `NEXT · ${STATION_COPY[move.stationId].short}`}</span>
        <p>{issue || (latestTrace && traceStation ? `${traceStation.label} pass · ${latestTrace.qualityDelta >= 0 ? '+' : ''}${latestTrace.qualityDelta} quality. ${move.hint}` : move.hint)}</p>
      </div>
      <button
        type="button"
        className={`floor-action floor-action--${move.stationId}`}
        disabled={disabled}
        onClick={() => command && dispatch(command)}
        aria-label={`${move.verb}: ${lot.product}${issue ? `, ${issue}` : `, takes ${seconds} seconds`}`}
      ><span>{issue ? 'Unavailable' : move.verb}<small>{issue ? '' : `${seconds} sec`}</small></span><b aria-hidden="true">{issue ? '!' : '→'}</b></button>
    </div> : <p className="floor-lot__arrival">At the receiving dock in {formatClock(lot.arrivalAtSeconds - state.elapsedSeconds)}. The line will take it from there.</p>}
  </article>;
}

function StationControl({ station, state, dispatch }: {
  station: FloorStation;
  state: FloorShiftState;
  dispatch: Props['dispatch'];
}) {
  const copy = STATION_COPY[station.id];
  const toggleCommand: FloorShiftCommand = { type: 'allocatePower', stationId: station.id, powered: !station.powered };
  const powerSeconds = floorShiftCommandCost(toggleCommand);
  const repairCommand: FloorShiftCommand = { type: 'repair', stationId: station.id };
  const repairSeconds = floorShiftCommandCost(repairCommand);
  const canRepair = station.damaged || station.wear >= 76;
  const disabled = state.power.breakerTripped || station.damaged || state.status !== 'running';

  return <article className={`floor-station ${station.powered && !station.damaged && !state.power.breakerTripped ? 'is-live' : ''} ${station.damaged ? 'is-damaged' : ''}`}>
    <div className="floor-station__topline"><span>{copy.order} / {copy.short}</span><b>{station.damaged ? 'JAMMED' : station.powered && !state.power.breakerTripped ? 'LIVE' : 'STANDBY'}</b></div>
    <div className="floor-station__machine"><FloorMachine id={station.id} on={station.powered} broken={station.damaged || state.power.breakerTripped} /></div>
    <h3>{station.label}</h3>
    <p className="floor-station__wear">Wear <b>{Math.round(station.wear)}%</b><progress aria-label={`${station.label} wear`} value={Math.max(0, Math.min(100, station.wear))} max={100} /></p>
    {canRepair ? <button type="button" className="floor-station__button floor-station__button--repair" onClick={() => dispatch(repairCommand)} aria-label={`Repair ${station.label}, takes ${repairSeconds} seconds`}>Repair · {repairSeconds}s</button> : <button
      type="button"
      className={`floor-station__button ${station.powered ? 'is-on' : ''}`}
      aria-pressed={station.powered}
      aria-label={`${station.powered ? 'Power off' : 'Power on'} ${station.label}, takes ${powerSeconds} seconds`}
      disabled={disabled}
      onClick={() => dispatch(toggleCommand)}
    >{station.powered ? 'ON' : 'POWER ON'}<small>{powerSeconds}s tap</small></button>}
  </article>;
}

export function FloorShiftBoard({ state, dispatch, onExit, onRestart, onPause, onReadPrint }: Props) {
  const [showGuide, setShowGuide] = useState(true);
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);
  useEffect(() => {
    if (state.delivered > 0 || state.lots.some((lot) => lot.trace.length > 0)) setShowGuide(false);
  }, [state.delivered, state.lots]);
  const activeLots = state.lots
    .map((lot, index) => ({ lot, index }))
    .filter(({ lot }) => lot.stage !== 'delivered' && lot.stage !== 'spoiled')
    .sort((a, b) => a.lot.arrivalAtSeconds - b.lot.arrivalAtSeconds);
  const selectedIndex = Math.max(0, activeLots.findIndex(({ lot }) => lot.id === selectedLotId));
  const selected = activeLots[selectedIndex];
  const remaining = Math.max(0, state.durationSeconds - state.elapsedSeconds);
  const progress = Math.max(0, Math.min(100, state.elapsedSeconds / state.durationSeconds * 100));
  const latestEvent = [...state.events].reverse().find((event) => event.kind !== 'info');
  const rivalWait = Math.max(0, state.rival.nextDeliveryAtSeconds - state.elapsedSeconds);
  const isRunning = state.status === 'running';
  const title = state.result?.kind === 'win' ? 'Clean run. Nice work.' : state.result?.kind === 'loss' ? 'The line fell behind.' : 'Shift signed off.';
  const canBank = isRunning && state.delivered > 0;
  const bankPreview = canBank ? commandFloorShift(state, { type: 'clockOut' }) : null;
  const bankOutcome = bankPreview?.result?.kind;
  const bankOutcomeLabel = bankOutcome === 'win' ? 'WIN' : bankOutcome === 'partial' ? 'PARTIAL' : 'LOSS';

  return <div className={`floor-board ${isRunning ? 'floor-board--live' : 'floor-board--finished'}`}>
    <header className="floor-board__header">
      <div className="floor-board__masthead">
        <span className="floor-board__seal" aria-hidden="true">F</span>
        <div><p>FACTORY FLOOR / LIVE SHIFT</p><h1>Night line <span>04</span></h1></div>
      </div>
      <div className="floor-board__header-actions">
        {onPause && isRunning && <button type="button" className="floor-chrome floor-chrome--break" onClick={onPause} aria-label="Take a break and pause the shift">Break</button>}
        <button type="button" className="floor-chrome floor-chrome--exit" onClick={onExit}>{isRunning ? 'Save & exit' : 'Close shift'}</button>
      </div>
    </header>

    <section className="floor-clock" aria-label="Shift status">
      <div className="floor-clock__readout">
        <div><span className="floor-overline">TIME TO LOAD-OUT</span><strong aria-label={`${formatClock(remaining)} remaining`}>{formatClock(remaining)}</strong></div>
        <div className="floor-clock__deliveries"><b>{state.delivered}</b><span>of {state.targetDeliveries}<small>orders shipped</small></span></div>
      </div>
      <progress className="floor-clock__progress" aria-label="Shift time elapsed" aria-valuetext={`${Math.round(progress)}% of the shift elapsed`} value={progress} max={100} />
      <div className="floor-clock__foot"><span>RIVAL {state.rival.delivered}/{state.rival.target} shipped</span><span>Next in <b>{formatClock(rivalWait)}</b></span>{canBank && <button type="button" className={`floor-clock__bank floor-clock__bank--${bankOutcome ?? 'loss'}`} onClick={() => dispatch({ type: 'clockOut' })} aria-label={`Bank this shift as a ${bankOutcomeLabel.toLowerCase()} at ${state.score} points. This ends the rival race and stops future batches.`}>Bank · {bankOutcomeLabel} <b>{state.score} pts</b></button>}</div>
      {canBank && <p className="floor-clock__bank-note">Close now: {bankOutcomeLabel}. No future batches or rival points.</p>}
    </section>

    {showGuide && isRunning && <aside className="floor-guide">
      <span className="floor-guide__light" aria-hidden="true">i</span>
      <p><b>Press → pack → ship.</b> Power the next line.</p>
      <button type="button" onClick={() => setShowGuide(false)} aria-label="Dismiss shift tip">Got it</button>
    </aside>}

    {latestEvent && <p className={`floor-event floor-event--${latestEvent.kind}`} role="status" aria-live="polite"><span className="floor-event__pin" aria-hidden="true" />{latestEvent.message}</p>}

    {isRunning ? <main className="floor-board__main">
      <section className="floor-power" aria-labelledby="floor-power-title">
        <div className="floor-section-head floor-section-head--power">
          <div><span className="floor-overline">THREE STATIONS / ONE LINE</span><h2 id="floor-power-title">Power the next step</h2></div>
          <div className={`floor-capacity ${state.power.breakerTripped ? 'is-tripped' : ''}`}><span>{state.power.breakerTripped ? 'BREAKER' : 'CAPACITY'}</span><b>{state.power.breakerTripped ? 'TRIPPED' : `${state.power.allocated} / ${state.power.capacity}`}</b></div>
        </div>
        {state.power.breakerTripped && <div className="floor-breaker" role="alert"><div><b>Line stopped.</b><span>Reset once, then power only the station you need.</span></div><button type="button" onClick={() => dispatch({ type: 'resetBreaker' })} aria-label={`Reset the tripped breaker, takes ${floorShiftCommandCost({ type: 'resetBreaker' })} seconds`}>Reset breaker · {floorShiftCommandCost({ type: 'resetBreaker' })}s</button></div>}
        <div className="floor-stations" aria-label="Factory stations">
          {state.stations.map((station) => <StationControl key={station.id} station={station} state={state} dispatch={dispatch} />)}
        </div>
        <div className={`floor-strain ${state.power.allocated > state.power.capacity ? 'is-over' : ''}`}>
          <span>POWER STRAIN <b>{Math.round(state.power.risk)}%</b></span>
          <progress aria-label="Power strain; breaker trips at one hundred percent" value={Math.max(0, Math.min(100, state.power.risk))} max={100} />
          <small>{state.power.breakerTripped ? 'Power load shed. Reset to continue.' : state.power.allocated > state.power.capacity ? 'Over capacity. Reduce load or the breaker trips.' : 'Capacity is safe. Strain cools while you stay within limit.'}</small>
        </div>
      </section>

      <section className="floor-work" aria-labelledby="floor-work-title">
        <div className="floor-section-head">
          <div><span className="floor-overline">WORK ORDER / {activeLots.length ? `${activeLots.length} BATCHES IN QUEUE` : 'DOCK EMPTY'}</span><h2 id="floor-work-title">Choose a batch</h2></div>
          <span className="floor-work__goal">GOAL <b>{state.delivered}/{state.targetDeliveries}</b></span>
        </div>
        {activeLots.length ? <>
          <label className="floor-batch-picker"><span>QUEUE</span><select aria-label="Choose a batch from the queue" value={selected?.lot.id ?? ''} onChange={(event) => setSelectedLotId(event.target.value)}>
            {activeLots.map(({ lot, index }) => <option key={lot.id} value={lot.id}>BATCH {String(index + 1).padStart(2, '0')} · {lot.product} · {stageName(lot.stage)}{lot.arrivalAtSeconds > state.elapsedSeconds ? ' · inbound' : ''}</option>)}
          </select></label>
          {selected && <div className="floor-work__selected">
            <WorkLot lot={selected.lot} batchNumber={selected.index + 1} state={state} dispatch={dispatch} />
            <div className="floor-work__art"><button type="button" className="floor-work__art-button" onClick={() => onReadPrint?.(state.delivered)} disabled={!onReadPrint} aria-label="Read comic"><span className="floor-work__art-caption"><span>READ COMIC</span><b>#{String(state.delivered + 1).padStart(2, '0')}</b></span><span className="floor-work__art-image"><ShiftZine index={state.delivered} compact /></span></button></div>
          </div>}
        </> : <div className="floor-empty"><span className="floor-empty__icon" aria-hidden="true">↘</span><p><b>No batch waiting.</b> Leave the next line ready; stock arrives on its own.</p></div>}
      </section>
    </main> : <section className={`floor-result floor-result--${state.result?.kind ?? 'partial'}`} aria-labelledby="floor-result-title">
      <div className="floor-result__heading"><span className="floor-overline">SHIFT DEBRIEF / VERIFIED RUN</span><h2 id="floor-result-title">{state.result?.headline ?? title}</h2></div>
      <p>{state.result?.detail ?? title}</p>
      <div className="floor-result__summary">
        <div><span>Shipped</span><b>{state.delivered} <small>/ {state.targetDeliveries}</small></b></div>
        <div><span>Spoiled</span><b>{state.spoiled}</b></div>
        <div><span>Rival</span><b>{state.rival.delivered} <small>/ {state.rival.target}</small></b></div>
        <div><span>Score</span><b>{state.score}</b></div>
      </div>
      <div className="floor-result__lesson"><b>{state.delivered >= state.targetDeliveries ? 'Quota cleared.' : `${Math.max(0, state.targetDeliveries - state.delivered)} to go.`}</b><span>{state.result?.closeReason === 'cashout' ? 'You banked early, so no more batches or rival deliveries were counted.' : 'The shift closed on the five-minute clock.'}</span><span>Closed at {formatClock(state.result?.closedAtSeconds ?? state.elapsedSeconds)}.</span></div>
      <button type="button" className="floor-result__zine" onClick={() => onReadPrint?.(state.delivered)} disabled={!onReadPrint} aria-label="Read comic"><span className="floor-result__zine-caption">READ COMIC · SHIFT BULLETIN</span><span className="floor-result__zine-art"><ShiftZine index={state.delivered} compact /></span></button>
      <button type="button" className="floor-action floor-action--restart" onClick={onRestart}>Run another shift <span aria-hidden="true">↻</span></button>
    </section>}

    <details className="floor-log">
      <summary>Shift log <span>{state.events.length} updates</span></summary>
      {state.events.length ? <ol>{state.events.slice(-6).reverse().map((event) => <li className={`floor-log__item floor-log__item--${event.kind}`} key={event.id}><time>{formatClock(event.atSeconds)}</time><span>{event.message}</span></li>)}</ol> : <p>The floor has been quiet so far.</p>}
    </details>
    <footer className="floor-board__footer"><span>HANDLE WITH CARE · SHIP WHAT YOU PRINT</span><button type="button" onClick={onExit}>{isRunning ? 'Save & exit' : 'Close shift'}</button></footer>
  </div>;
}
