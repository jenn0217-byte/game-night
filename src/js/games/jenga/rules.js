/* Jenga: how risky a pull is */
/* TUMBLE TOWER */
const towerTop = tower => tower.length - 1;
const towerLocked = (tower, level) =>
  level === towerTop(tower) || (tower[towerTop(tower)] !== '111' && level === towerTop(tower) - 1);
const towerAfter = (row, i) => row.slice(0, i) + '0' + row.slice(i + 1);
const towerHolds = (tower, lv, i) => !['100', '001', '000'].includes(towerAfter(tower[lv], i));
/* When no block is left that the tower can spare, any block may be pulled, and the tower falls (towerRiskOf gives 1). */
const towerSpare = tower =>
  tower.some((row, lv) => !towerLocked(tower, lv) && [0, 1, 2].some(i => row[i] === '1' && towerHolds(tower, lv, i)));
const canPullBlock = (tower, level, i) =>
  tower[level][i] === '1' && !towerLocked(tower, level) && (towerHolds(tower, level, i) || !towerSpare(tower));
/*
 * pull model (iPhone): ONE gesture. Drag a block and it slides out with the finger (time-based
 * follow). There is no speed test and no wobble meter: the risk of a block comes from its spot in the
 * tower (hole left behind, edge blocks beside a hole, how low it is, how gappy and tall the tower is)
 * plus a slow ramp with the number of pulls. When the block clears, one calm outcome: the tower sways
 * once (amplitude = risk) and the block goes on top, or it tumbles (900ms). Calibrated with a
 * simulated sensible player (scratch twsim.py): plain early pulls ~99% safe, blocks flagged RISKY
 * 4-13%, median 24 pulls per game (mean 21, 75% of games reach 15 pulls).
 */
function towerRiskOf(tower, lv, i, moves) {
  if (!towerHolds(tower, lv, i)) return 1;
  const after = towerAfter(tower[lv], i),
    holes = (after.match(/0/g) || []).length,
    top = towerTop(tower);
  let gaps = 0;
  for (let k = 0; k < top - 1; k++) if (tower[k] !== '111') gaps++;
  const r =
    (holes === 2 ? 0.42 : 0) +
    (holes === 1 && i !== 1 ? 0.12 : 0) +
    0.12 * Math.min(1, (top - lv) / 16) +
    0.1 * Math.min(1, gaps / Math.max(1, top)) +
    0.14 * Math.min(1, Math.max(0, tower.length - 18) / 12) +
    0.3 * Math.min(1, moves / 24);
  return Math.max(0, Math.min(0.99, r));
}
const towerFail = r => (r >= 1 ? 2 : 0.008 + 0.02 * r + 0.1 * r * r);
const towerRisky = risk => risk >= 0.4;
const towerEaseOut = k => 1 - Math.pow(1 - k, 3);
