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
function markSeen(game) {
  if (practice || !game) return;
  const m = seenGet(),
    updatedAt = game.updatedAt || 0;
  if ((m.ids[game.id] || 0) < updatedAt) {
    m.ids[game.id] = updatedAt;
    const ks = Object.keys(m.ids);
    if (ks.length > 150)
      ks.forEach(k => {
        if (!games.some(game => game.id === k)) delete m.ids[k];
      });
    seenSave();
  }
}
function isFresh(game) {
  if (practice || !me || !game) return false;
  const m = seenGet(),
    updatedAt = game.updatedAt || 0;
  return updatedAt > m.since && updatedAt > (m.ids[game.id] || 0);
}
const isMyMove = game => {
  try {
    return !!G[game.type].myMove(game);
  } catch (error) {
    return false;
  }
};
const isLiveGame = game => {
  try {
    return !!(G[game.type].live && G[game.type].live(game));
  } catch (error) {
    return false;
  }
};
const singularWords = s => String(s ?? '').replace(/\b1 ([a-z]*[a-rt-z])s\b/g, '1 $1');
function lineOf(game) {
  let s = '';
  attempt(() => (s = G[game.type].sub(game)));
  if (me && isMyMove(game)) {
    const o = nameOf(other(me));
    const L =
      game.last && game.last.by && game.last.by !== me && typeof game.last.msg === 'string'
        ? game.last.msg
        : typeof game.msg === 'string'
          ? game.msg
          : '';
    if (L && L.startsWith(o)) return L;
  }
  return singularWords(s);
}
function notices() {
  if (practice || !me) return [];
  const o = nameOf(other(me)),
    m = seenGet();
  return games
    .filter(game => G[game.type] && !game.archived && game.id !== route.id && isFresh(game))
    .map(game => {
      const title = G[game.type].title;
      if (game.status === 'done') {
        const winner = game.winner;
        return {
          g: game,
          k: 'done',
          w: winner === 'p1' || winner === 'p2' ? winner : 'tie',
          t:
            winner === 'tie'
              ? `${title} ended in a tie`
              : winner === me
                ? `You won ${title}!`
                : winner
                  ? `${nameOf(winner)} won ${title}`
                  : `${title} is over`,
        };
      }
      if (game.by && game.by !== me && !m.ids[game.id])
        return {
          g: game,
          k: game.rematchOf ? 'rematch' : 'new',
          t: game.rematchOf ? `${o} wants to play again: ${title}` : `${o} started ${title}`,
          b: game.rematchOf ? `${o} wants to play again` : null,
        };
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => STATE_ORDER[a.k] - STATE_ORDER[b.k] || (b.g.updatedAt || 0) - (a.g.updatedAt || 0));
}
const STATE_ORDER = { rematch: 0, done: 1, new: 2 };
function homeBadge() {
  try {
    return notices().length;
  } catch (error) {
    return 0;
  }
}
const ANN = new Set();
function shellNotify() {
  if (practice || !me) return;
  let ns = [];
  try {
    ns = notices();
  } catch (error) {
    return;
  }
  const nw = ns.filter(n => !ANN.has(n.g.id + n.k));
  nw.forEach(n => ANN.add(n.g.id + n.k));
  if (route.screen === 'game' && nw.length) {
    const n = nw[0],
      c = cur();
    if ((n.k === 'new' || n.k === 'rematch') && !(c && n.g.rematchOf === c.id)) {
      showSentPop(n);
      return;
    }
    toast(c && n.g.rematchOf === c.id ? `${nameOf(n.g.by)} wants to play again. Tap Join.` : n.t);
  }
}
/* the result card's own button joins a rematch the other player already started */
window.syncCharacterRow = o => {
  try {
    const element = (o || document).querySelector(o ? '[data-act=rematch]' : 'body>.chres [data-act=rematch]');
    if (!element || element.closest('.chgone')) return;
    const game = games.find(game => game.id === element.dataset.id),
      r = game && game.rematchId && games.find(x => x.id === game.rematchId && x.status !== 'done' && !x.archived),
      tx = r ? (r.by === me ? 'Open next game' : 'Join next game') : 'Play again';
    if (element.textContent !== tx) element.textContent = tx;
  } catch (error) {
    report(error);
  }
};
function shellGame(...args) {
  return throughSteps(shellGame, plainShellGame, args);
}
function plainShellGame(game) {
  markSeen(game);
  window.syncCharacterRow();
  if (game.status !== 'done' || !game.rematchId) return;
  const r = games.find(x => x.id === game.rematchId && x.status !== 'done' && !x.archived);
  if (!r) return;
  document.querySelectorAll(`#view [data-act="${game.type}-again"]`).forEach(element => {
    element.textContent = r.by === me ? 'Open next game' : 'Join next game';
    element.classList.add('rejoin');
  });
}
