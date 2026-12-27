/* home */
const CAT_TABS = [
  ['all', 'All'],
  ['board', 'Board'],
  ['party', 'Party'],
  ['sports', 'Sports'],
  ['words', 'Words'],
  ['quick', 'Quick'],
];
const catOf = n => (CATS.find(c => c[0] === n) || [0, []])[1];
const CAT_KEYS = {
  holiday: catOf('Holiday'),
  board: catOf('Classic board games'),
  party: [...catOf('Party & skill'), ...catOf('Arcade'), ...catOf('Cards')],
  sports: catOf('Sports'),
  words: catOf('Words'),
  quick: catOf('Quick strategy'),
};
let catSel = Saved.get('gn2-cat') || 'all';
if (!CAT_TABS.some(c => c[0] === catSel)) catSel = 'all';
/* per-phone "seen" map: game id -> updatedAt last seen here; anything newer (from the other phone) is New */
const SEEN = { m: null };
function seenSave() {
  Saved.set('gn2-seen', JSON.stringify(SEEN.m));
}
function seenGet() {
  if (SEEN.m) return SEEN.m;
  let m = Saved.json('gn2-seen', null);
  if (!m || typeof m !== 'object' || !m.ids || typeof m.ids !== 'object') m = { since: now(), ids: {} };
  SEEN.m = m;
  seenSave();
  return m;
}
function markSeen(g) {
  if (practice || !g) return;
  const m = seenGet(),
    u = g.updatedAt || 0;
  if ((m.ids[g.id] || 0) < u) {
    m.ids[g.id] = u;
    const ks = Object.keys(m.ids);
    if (ks.length > 150)
      ks.forEach(k => {
        if (!games.some(x => x.id === k)) delete m.ids[k];
      });
    seenSave();
  }
}
function isFresh(g) {
  if (practice || !me || !g) return false;
  const m = seenGet(),
    u = g.updatedAt || 0;
  return u > m.since && u > (m.ids[g.id] || 0);
}
const mmv = g => {
  try {
    return !!G[g.type].myMove(g);
  } catch (e) {
    return false;
  }
};
const livev = g => {
  try {
    return !!(G[g.type].live && G[g.type].live(g));
  } catch (e) {
    return false;
  }
};
const plur = s => String(s ?? '').replace(/\b1 ([a-z]*[a-rt-z])s\b/g, '1 $1');
function lineOf(g) {
  let s = '';
  try {
    s = G[g.type].sub(g);
  } catch (e) {
    report(e);
  }
  if (me && mmv(g)) {
    const o = nameOf(other(me));
    const L =
      g.last && g.last.by && g.last.by !== me && typeof g.last.msg === 'string'
        ? g.last.msg
        : typeof g.msg === 'string'
          ? g.msg
          : '';
    if (L && L.startsWith(o)) return L;
  }
  return plur(s);
}
function notices() {
  if (practice || !me) return [];
  const o = nameOf(other(me)),
    m = seenGet();
  return games
    .filter(g => G[g.type] && !g.archived && g.id !== route.id && isFresh(g))
    .map(g => {
      const t = G[g.type].title;
      if (g.status === 'done') {
        const w = g.winner;
        return {
          g,
          k: 'done',
          w: w === 'p1' || w === 'p2' ? w : 'tie',
          t:
            w === 'tie'
              ? `${t} ended in a tie`
              : w === me
                ? `You won ${t}!`
                : w
                  ? `${nameOf(w)} won ${t}`
                  : `${t} is over`,
        };
      }
      if (g.by && g.by !== me && !m.ids[g.id])
        return {
          g,
          k: g.rematchOf ? 'rematch' : 'new',
          t: g.rematchOf ? `${o} wants to play again: ${t}` : `${o} started ${t}`,
          b: g.rematchOf ? `${o} wants to play again` : null,
        };
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => NK[a.k] - NK[b.k] || (b.g.updatedAt || 0) - (a.g.updatedAt || 0));
}
const NK = { rematch: 0, done: 1, new: 2 };
function homeBadge() {
  try {
    return notices().length;
  } catch (e) {
    return 0;
  }
}
const ANN = new Set();
function shellNotify() {
  if (practice || !me) return;
  let ns = [];
  try {
    ns = notices();
  } catch (e) {
    return;
  }
  const nw = ns.filter(n => !ANN.has(n.g.id + n.k));
  nw.forEach(n => ANN.add(n.g.id + n.k));
  if (route.screen === 'game' && nw.length) {
    const n = nw[0],
      c = cur();
    if ((n.k === 'new' || n.k === 'rematch') && !(c && n.g.rematchOf === c.id)) {
      gnSentPop(n);
      return;
    }
    toast(c && n.g.rematchOf === c.id ? `${nameOf(n.g.by)} wants to play again. Tap Join.` : n.t);
  }
}
/* the result card's own button joins a rematch the other player already started */
window.syncCharacterRow = o => {
  try {
    const b = (o || document).querySelector(o ? '[data-act=rematch]' : 'body>.chres [data-act=rematch]');
    if (!b || b.closest('.chgone')) return;
    const og = games.find(x => x.id === b.dataset.id),
      r = og && og.rematchId && games.find(x => x.id === og.rematchId && x.status !== 'done' && !x.archived),
      tx = r ? (r.by === me ? 'Open next game' : 'Join next game') : 'Play again';
    if (b.textContent !== tx) b.textContent = tx;
  } catch (e) {
    report(e);
  }
};
function shellGame(...args) {
  return throughSteps(shellGame, plainShellGame, args);
}
function plainShellGame(g) {
  markSeen(g);
  window.syncCharacterRow();
  if (g.status !== 'done' || !g.rematchId) return;
  const r = games.find(x => x.id === g.rematchId && x.status !== 'done' && !x.archived);
  if (!r) return;
  document.querySelectorAll(`#view [data-act="${g.type}-again"]`).forEach(b => {
    b.textContent = r.by === me ? 'Open next game' : 'Join next game';
    b.classList.add('rejoin');
  });
}
