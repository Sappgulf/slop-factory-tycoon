// This is a tab-level screen bookmark, not a save slot and not part of a replay.
const KEY='slop_factory_floor_shift_screen_v1';
let active=(()=>{
  try { return sessionStorage.getItem(KEY)==='open'; }
  catch { return false; }
})();
export function isFloorShiftOpen(){return active}
export function setFloorShiftOpen(open:boolean){
  active=open;
  try {
    if(open)sessionStorage.setItem(KEY,'open');
    else sessionStorage.removeItem(KEY);
  } catch { /* Mode remains usable when browser storage is disabled. */ }
}
