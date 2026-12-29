/* Bowling: the score */
function bowlScore(rolls, N) {
  const frames = [],
    marks = [];
  let i = 0,
    tot = 0;
  for (let f = 0; f < N; f++) {
    const roll = rolls[i];
    if (roll == null) break;
    const last = f === N - 1,
      markOf = roll => (roll === 0 ? '-' : String(roll));
    if (last) {
      const next = rolls[i + 1],
        c = rolls[i + 2];
      const m = [roll === 10 ? 'X' : markOf(roll)];
      if (next != null) m.push(roll !== 10 && roll + next === 10 ? '/' : next === 10 ? 'X' : markOf(next));
      if (c != null)
        m.push(roll === 10 && next !== 10 ? (next + c === 10 ? '/' : markOf(c)) : c === 10 ? 'X' : markOf(c));
      marks.push(m);
      if (next == null) {
        frames.push(null);
        break;
      }
      const need = roll === 10 || roll + next === 10;
      if (need && c == null) {
        frames.push(null);
        break;
      }
      tot += roll + next + (need ? c : 0);
      frames.push(tot);
      break;
    }
    if (roll === 10) {
      marks.push(['X']);
      const roll = rolls[i + 1],
        c = rolls[i + 2];
      if (roll == null || c == null) frames.push(null);
      else {
        tot += 10 + roll + c;
        frames.push(tot);
      }
      i++;
      continue;
    }
    const next = rolls[i + 1];
    if (next == null) {
      marks.push([markOf(roll)]);
      frames.push(null);
      break;
    }
    marks.push([markOf(roll), roll + next === 10 ? '/' : markOf(next)]);
    if (roll + next === 10) {
      const roll = rolls[i + 2];
      if (roll == null) frames.push(null);
      else {
        tot += 10 + roll;
        frames.push(tot);
      }
    } else {
      tot += roll + next;
      frames.push(tot);
    }
    i += 2;
  }
  return { fr: frames, mk: marks, tot };
}
const bowlSeenGet = id => {
  return Saved.get('gn-bowl-seen-' + id);
};
const bowlSeenSet = (id, sid) => {
  Saved.set('gn-bowl-seen-' + id, sid);
};
let bowlingHintOn = null;
const bowlHintDone = () => {
  if (bowlingHintOn === false) return;
  bowlingHintOn = false;
  Saved.set('gn-hint-bowl', '1');
};
const BOARD = x => 10 + (x * 40) / 39;
