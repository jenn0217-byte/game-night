/* Jenga: how risky a pull is */
/* TUMBLE TOWER */
const twTop = t => t.length - 1;
const twLocked = (t, lv) => lv === twTop(t) || (t[twTop(t)] !== '111' && lv === twTop(t) - 1);
const twAfter = (row, i) => row.slice(0, i) + '0' + row.slice(i + 1);
const twCan = (t, lv, i) => t[lv][i] === '1' && !twLocked(t, lv) && !['100', '001', '000'].includes(twAfter(t[lv], i));
/*
 * pull model (iPhone): ONE gesture. Drag a block and it slides out with the finger (time-based
 * follow). There is no speed test and no wobble meter: the risk of a block comes from its spot in the
 * tower (hole left behind, edge blocks beside a hole, how low it is, how gappy and tall the tower is)
 * plus a slow ramp with the number of pulls. When the block clears, one calm outcome: the tower sways
 * once (amplitude = risk) and the block goes on top, or it tumbles (900ms). Calibrated with a
 * simulated sensible player (scratch twsim.py): plain early pulls ~99% safe, blocks flagged RISKY
 * 4-13%, median 24 pulls per game (mean 21, 75% of games reach 15 pulls).
 */
function twRiskOf(t, lv, i, moves) {
  const after = twAfter(t[lv], i),
    holes = (after.match(/0/g) || []).length,
    top = twTop(t);
  let gaps = 0;
  for (let k = 0; k < top - 1; k++) if (t[k] !== '111') gaps++;
  const r =
    (holes === 2 ? 0.42 : 0) +
    (holes === 1 && i !== 1 ? 0.12 : 0) +
    0.12 * Math.min(1, (top - lv) / 16) +
    0.1 * Math.min(1, gaps / Math.max(1, top)) +
    0.14 * Math.min(1, Math.max(0, t.length - 18) / 12) +
    0.3 * Math.min(1, moves / 24);
  return Math.max(0, Math.min(1, r));
}
const twFail = r => 0.008 + 0.02 * r + 0.1 * r * r;
const twRisky = r => r >= 0.4;
const twEaseOut = k => 1 - Math.pow(1 - k, 3);
