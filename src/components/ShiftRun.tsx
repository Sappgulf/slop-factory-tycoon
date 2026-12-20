import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { commandFloorShift, newFloorShift, tickFloorShift, type FloorShiftCommand, type FloorShiftState } from '../game/floorShift';
import { commitFloorCheckpoint, FLOOR_SLOT, newTicketSeed, openFloorCheckpoint } from '../game/floorCheckpoint';
import { FloorShiftBoard } from './FloorShiftBoard';
import { ShiftZine } from './ShiftZine';
import './shiftRun.css';

type Cover = 'break' | 'replay' | 'damaged' | 'elsewhere' | 'uncertain-exit' | 'print' | null;

function FloorNotice({heading, children}: {heading: string; children: ReactNode}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => { node.close(); };
  }, []);
  return <dialog ref={dialog} aria-labelledby="floor-notice-heading" className="floor-notice"
    onCancel={event => event.preventDefault()}>
    <div><p className="floor-notice-kicker">SHIFT CONTROL · INTERNAL USE</p>
    <h2 id="floor-notice-heading">{heading}</h2>{children}</div>
  </dialog>;
}

export function ShiftRun({onExit}: {onExit: () => void}) {
  const [start] = useState(openFloorCheckpoint);
  const [state, setState] = useState(start.state);
  const [cover, setCover] = useState<Cover>(start.issue === 'damaged' ? 'damaged' : null);
  const [printIndex, setPrintIndex] = useState(0);
  const [writable, setWritable] = useState(start.issue !== 'unavailable');
  const live = useRef(state);
  const baseline = useRef(start.raw);
  const guard = useRef(cover);
  const lastSaveAt = useRef(0);
  const blockedStorage = useRef(start.issue === 'unavailable');
  const setGuard = useCallback((next: Cover) => { guard.current = next; setCover(next); }, []);
  const present = useCallback((next: FloorShiftState) => {
    if (next === live.current) return;
    live.current = next;
    setState(next);
  }, []);
  const persist = useCallback(() => {
    if (guard.current === 'damaged' || guard.current === 'elsewhere') return false;
    const result = commitFloorCheckpoint(live.current, baseline.current);
    lastSaveAt.current = performance.now();
    if (result.result === 'elsewhere') { setGuard('elsewhere'); return false; }
    baseline.current = result.raw;
    const blocked = result.result === 'unavailable';
    if (blockedStorage.current !== blocked) { blockedStorage.current = blocked; setWritable(!blocked); }
    return !blocked;
  }, [setGuard]);
  useEffect(() => {
    if (guard.current === null) persist();
    // Count visible playing seconds only; never charge a player for a backgrounded tab, phone lock or long sleep.
    let anchor = performance.now();
    const tick = () => {
      const now = performance.now();
      const dt = (now - anchor) / 1000;
      if (guard.current || document.hidden || live.current.status !== 'running') { anchor = now; return; }
      if (dt < 0.99) return;
      // Discard wall time if a suspended browser didn't send visibilitychange first.
      const steps = Math.min(3, Math.floor(dt + .01));
      anchor = dt >= 4 ? now : anchor + steps * 1000;
      if (steps > 0) present(tickFloorShift(live.current, steps));
      if (now - lastSaveAt.current >= 5000 || live.current.status !== 'running') persist();
    };
    const timer = window.setInterval(tick, 250);
    const onVisibility = () => { anchor = performance.now(); if (document.hidden) persist(); };
    const onStorage = (e: StorageEvent) => {
      if ((e.key === FLOOR_SLOT || e.key === null) && e.storageArea === window.localStorage && e.newValue !== baseline.current) setGuard('elsewhere');
    };
    const onHide = () => { persist(); };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing || e.repeat || e.defaultPrevented) return;
      if (guard.current === 'break' || guard.current === 'replay' || guard.current === 'print') {
        e.preventDefault(); setGuard(null); anchor = performance.now();
      } else if (!guard.current && live.current.status === 'running') {
        e.preventDefault(); persist(); if (!guard.current) setGuard('break');
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('storage', onStorage);
    window.addEventListener('keydown', key);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('keydown', key);
    };
  }, [persist, present, setGuard]);
  const dispatch = (cmd: FloorShiftCommand) => {
    if (guard.current) return;
    const next = commandFloorShift(live.current, cmd);
    if (next !== live.current) { present(next); persist(); }
  };
  const leave = () => {
    if (guard.current === 'damaged' || guard.current === 'elsewhere') { onExit(); return; }
    if (persist()) onExit();
    else if (blockedStorage.current) setGuard('uncertain-exit');
  };
  const replay = (same: boolean) => {
    const next = newFloorShift(same ? live.current.seed : newTicketSeed());
    setGuard(null); present(next); persist();
  };
  const adopt = () => {
    const checkpoint = openFloorCheckpoint();
    baseline.current = checkpoint.raw;
    present(checkpoint.state);
    setGuard(checkpoint.issue === 'damaged' ? 'damaged' : null);
    blockedStorage.current = checkpoint.issue === 'unavailable';
    setWritable(!blockedStorage.current);
  };
  return <section className="floor-shift-shell" aria-label="Factory Shift" data-testid="floor-run">
    <div className="floor-board-region" inert={cover !== null}>
      <FloorShiftBoard state={state} dispatch={dispatch} onExit={leave} onRestart={() => setGuard('replay')}
        onReadPrint={index => { persist(); if (!guard.current) { setPrintIndex(index); setGuard('print'); } }}
        onPause={() => { persist(); if (!guard.current) setGuard('break'); }} />
    </div>
    {!writable && <small className="floor-save-issue" role="status">Local saving is unavailable. This shift lives in this tab.</small>}
    {cover === 'print' && <FloorNotice heading="Press proof">
      <div className="floor-print-proof"><ShiftZine index={printIndex} /></div>
      <button onClick={() => setGuard(null)}>Back to the floor</button>
    </FloorNotice>}
    {cover === 'break' && <FloorNotice heading="On break. So is the clock.">
      <p>Your rival, machines and batches are paused. A break is a union benefit, not a strategy penalty.</p>
      <button onClick={() => setGuard(null)}>Back to the floor</button><button onClick={leave}>Save &amp; exit</button>
    </FloorNotice>}
    {cover === 'replay' && <FloorNotice heading="Punch another ticket?">
      <p>Replay this lineup to try a different strategy, or draw fresh batches. Only the floor ticket is replaced.</p>
      <button onClick={() => replay(true)}>Replay same shift</button><button onClick={() => replay(false)}>Draw a new shift</button>
      <button onClick={() => setGuard(null)}>Keep this ticket</button>
    </FloorNotice>}
    {cover === 'damaged' && <FloorNotice heading="This floor ticket didn’t scan.">
      <p>The floor save is unreadable or belongs to another version. We won’t replace it unless you ask. Career and Cursed Shift are untouched.</p>
      <button onClick={onExit}>Leave it and exit</button><button onClick={() => replay(false)}>Replace floor ticket</button>
    </FloorNotice>}
    {cover === 'elsewhere' && <FloorNotice heading="Another tab changed this ticket.">
      <p>This copy stopped before saving over it. Load the newer ticket or leave the floor.</p>
      <button onClick={adopt}>Load current ticket</button><button onClick={onExit}>Exit without saving</button>
    </FloorNotice>}
    {cover === 'uncertain-exit' && <FloorNotice heading="The ticket didn’t save.">
      <p>This browser can’t save right now. Stay here to keep playing, or leave without keeping your latest progress.</p>
      <button onClick={() => setGuard(null)}>Stay on the floor</button><button onClick={onExit}>Exit without saving</button>
    </FloorNotice>}
  </section>;
}
