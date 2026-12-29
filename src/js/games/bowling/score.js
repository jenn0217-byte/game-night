/* Bowling: the score */
function bowlScore(rolls, N) {
  const fr = [],
    mk = [];
  let i = 0,
    tot = 0;
  for (let f = 0; f < N; f++) {
    const a = rolls[i];
    if (a == null) break;
    const last = f === N - 1,
      ch = v => (v === 0 ? '-' : String(v));
    if (last) {
      const b = rolls[i + 1],
        c = rolls[i + 2];
      const m = [a === 10 ? 'X' : ch(a)];
      if (b != null) m.push(a !== 10 && a + b === 10 ? '/' : b === 10 ? 'X' : ch(b));
      if (c != null) m.push(a === 10 && b !== 10 ? (b + c === 10 ? '/' : ch(c)) : c === 10 ? 'X' : ch(c));
      mk.push(m);
      if (b == null) {
        fr.push(null);
        break;
      }
      const need = a === 10 || a + b === 10;
      if (need && c == null) {
        fr.push(null);
        break;
      }
      tot += a + b + (need ? c : 0);
      fr.push(tot);
      break;
    }
    if (a === 10) {
      mk.push(['X']);
      const b = rolls[i + 1],
        c = rolls[i + 2];
      if (b == null || c == null) fr.push(null);
      else {
        tot += 10 + b + c;
        fr.push(tot);
      }
      i++;
      continue;
    }
    const b = rolls[i + 1];
    if (b == null) {
      mk.push([ch(a)]);
      fr.push(null);
      break;
    }
    mk.push([ch(a), a + b === 10 ? '/' : ch(b)]);
    if (a + b === 10) {
      const c = rolls[i + 2];
      if (c == null) fr.push(null);
      else {
        tot += 10 + c;
        fr.push(tot);
      }
    } else {
      tot += a + b;
      fr.push(tot);
    }
    i += 2;
  }
  return { fr, mk, tot };
}
const bowlSeenGet = id => {
  return Saved.get('gn-bowl-seen-' + id);
};
const bowlSeenSet = (id, sid) => {
  Saved.set('gn-bowl-seen-' + id, sid);
};
let BWHINT = null;
const bowlHintDone = () => {
  if (BWHINT === false) return;
  BWHINT = false;
  Saved.set('gn-hint-bowl', '1');
};
const BOARD = x => 10 + (x * 40) / 39;
