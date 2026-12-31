/* GIN RUMMY (10 cards, knock at 10 or less, gin +25, undercut +25, first to 100) */
const cardPoints = c => {
    const rank = rankOf(c);
    return rank === 'A' ? 1 : 'JQK'.includes(rank) ? 10 : +rank;
  },
  cardRank = c => RANKS.indexOf(rankOf(c));
function ginDeck() {
  const d = [];
  for (const s of SUITS) for (const r of RANKS) d.push(r + s);
  return shuffle(d);
}
function ginMelds(h) {
  const out = [];
  const byR = {},
    byS = {};
  h.forEach(c => {
    (byR[rankOf(c)] = byR[rankOf(c)] || []).push(c);
    (byS[suitOf(c)] = byS[suitOf(c)] || []).push(c);
  });
  for (const r in byR) {
    const a = byR[r];
    if (a.length >= 3) {
      if (a.length === 4) {
        out.push(a.slice());
        for (let i = 0; i < 4; i++) out.push(a.filter((_, j) => j !== i));
      } else out.push(a.slice());
    }
  }
  for (const s in byS) {
    const a = byS[s].slice().sort((x, y) => cardRank(x) - cardRank(y));
    for (let i = 0; i < a.length; i++) {
      let run = [a[i]];
      for (let j = i + 1; j < a.length && cardRank(a[j]) === cardRank(run[run.length - 1]) + 1; j++) {
        run.push(a[j]);
        if (run.length >= 3) out.push(run.slice());
      }
    }
  }
  return out;
}
function ginBest(h) {
  const M = ginMelds(h);
  let best = { dw: h.reduce((a, c) => a + cardPoints(c), 0), melds: [] };
  const rec = (i, used, chosen) => {
    const left = h.filter(c => !used.has(c)),
      dw = left.reduce((a, c) => a + cardPoints(c), 0);
    if (dw < best.dw) best = { dw, melds: chosen.slice() };
    for (let k = i; k < M.length; k++) {
      if (M[k].some(c => used.has(c))) continue;
      M[k].forEach(c => used.add(c));
      chosen.push(M[k]);
      rec(k + 1, used, chosen);
      chosen.pop();
      M[k].forEach(c => used.delete(c));
    }
  };
  rec(0, new Set(), []);
  const inM = new Set(best.melds.flat());
  best.dead = h.filter(c => !inM.has(c)).sort((a, b) => cardRank(a) - cardRank(b));
  return best;
}
/*
 * Which of the leftovers go on the knocker's groups. A card can fit a set and a run at once (the 8 of hearts on
 * three 8s, or between a 7 and a 9 on a hearts run), so every way to fill the sets is tried and the best one stays.
 */
function ginLayoff(melds, dead) {
  const points = cards => cards.reduce((a, c) => a + cardPoints(c), 0),
    isSet = meld => rankOf(meld[0]) === rankOf(meld[1]),
    runs = melds.filter(meld => !isSet(meld)),
    forSets = dead.filter(c => melds.some(meld => isSet(meld) && meld.length < 4 && rankOf(meld[0]) === rankOf(c)));
  let top = null;
  for (let pick = 0; pick < 1 << forSets.length; pick++) {
    const laid = forSets.filter((_, i) => pick & (1 << i));
    let rest = dead.filter(c => !laid.includes(c));
    for (const m of runs) {
      let low = Math.min(...m.map(cardRank)),
        high = Math.max(...m.map(cardRank)),
        c;
      while (
        (c = rest.find(x => suitOf(x) === suitOf(m[0]) && (cardRank(x) === low - 1 || cardRank(x) === high + 1)))
      ) {
        low = Math.min(low, cardRank(c));
        high = Math.max(high, cardRank(c));
        laid.push(c);
        rest = rest.filter(x => x !== c);
      }
    }
    if (!top || points(rest) < points(top.rest)) top = { rest, laid };
  }
  return top;
}
/* the other player groups their cards the way that leaves the fewest points once their leftovers are laid off */
function ginAnswer(melds, h) {
  const all = ginMelds(h);
  let top = null;
  const go = (from, chosen) => {
    const used = chosen.flat(),
      dead = h.filter(c => !used.includes(c)).sort((x, y) => cardRank(x) - cardRank(y)),
      { rest, laid } = ginLayoff(melds, dead),
      dw = rest.reduce((a, c) => a + cardPoints(c), 0);
    if (!top || dw < top.dw || (dw === top.dw && laid.length < top.laid.length))
      top = { melds: chosen, dead: rest, laid, dw };
    for (let k = from; k < all.length; k++) if (!all[k].some(c => used.includes(c))) go(k + 1, [...chosen, all[k]]);
  };
  go(0, []);
  return top;
}
function ginDeal(first, score, hn) {
  const d = ginDeck();
  return {
    hp1: d.slice(0, 10),
    hp2: d.slice(10, 20),
    disc: [d[20]],
    stock: d.slice(21),
    turn: first,
    ph: 'draw',
    first,
    sc: score || { p1: 0, p2: 0 },
    hn: hn || 1,
    res: null,
    ev: null,
    took: null,
  };
}
/* The card on top of the pile flies there from whoever threw it. The page is drawn again after every tap,
   so the flight goes on where it was (--gone) and never starts over. */
const GIN_FLIGHT_MS = 500;
let ginPile = null;
function ginThrown(game, top) {
  const key = [game.hn, game.disc.length, top].join(' ');
  if (!ginPile || ginPile.id !== game.id) ginPile = { id: game.id, key, since: 0 };
  else if (ginPile.key !== key) ginPile = { id: game.id, key, since: Date.now() };
  const by = game.ev && game.ev.d === top && game.ev.by,
    gone = Date.now() - ginPile.since;
  return by && gone < GIN_FLIGHT_MS ? { name: by === me ? 'from-me' : 'from-them', gone } : null;
}
/* the other player's new card goes from the deck or the pile to their hand, once */
let ginTheirDraw = null;
function ginTheirNewCard(game, count) {
  const key = [game.hn, game.stock.length, game.disc.length, count].join(' ');
  if (!ginTheirDraw || ginTheirDraw.id !== game.id) ginTheirDraw = { id: game.id, key, since: 0 };
  else if (ginTheirDraw.key !== key) ginTheirDraw = { id: game.id, key, since: Date.now() };
  const gone = Date.now() - ginTheirDraw.since;
  return count === 11 && gone < GIN_FLIGHT_MS ? { name: game.took ? 'from-pile' : 'from-deck', gone } : null;
}
function ginSorted(mine) {
  const b = ginBest(mine);
  return { b, cards: [...b.melds.flatMap(meld => meld.slice().sort((x, y) => cardRank(x) - cardRank(y))), ...b.dead] };
}
G.gin = {
  title: 'Gin Rummy',
  blurb: 'Make sets and runs. Knock low, or go Gin. First to 100.',
  async start() {
    await create(base('gin', ginDeal(me)));
  },
  myMove: game => game.status === 'active' && (game.res ? !(game.next || {})[me] : game.turn === me),
  sub: game => `${nameOf('p1')} ${game.sc.p1} · ${nameOf('p2')} ${game.sc.p2} · to 100`,
  view(game) {
    const opp = other(me),
      mine = game['h' + me] || [],
      theirs = game['h' + opp] || [],
      can = game.status === 'active' && !game.res && game.turn === me,
      sel = ui.g.grSel && ui.g.grSel.id === game.id ? ui.g.grSel.c : null;
    const state = ginSorted(mine),
      inMeld = new Set(state.b.melds.flat()),
      mi = {};
    state.b.melds.forEach((meld, k) => meld.forEach(c => (mi[c] = k)));
    const top = game.disc[game.disc.length - 1],
      deadwoodAfter = sel && mine.length === 11 ? ginBest(mine.filter(c => c !== sel)).dw : null;
    const fresh = ui.g.grNew && ui.g.grNew.id === game.id ? ui.g.grNew.c : null,
      freshGone = fresh ? Date.now() - ui.g.grNew.since : 0;
    const count = state.cards.length,
      hand = state.cards
        .map(
          (card, i) =>
            `<button class="grc${inMeld.has(card) ? ' m m' + (mi[card] % 4) : ''}${card === sel ? ' sel' : ''}${card === fresh ? (freshGone < GIN_FLIGHT_MS ? ' new drawn' : ' new') : ''}" style="${card === fresh ? `--gone:-${freshGone}ms;` : ''}--c:${(k => (i < k ? i - (k - 1) / 2 : i - k - (count - k - 1) / 2))(Math.ceil(count / 2))};--n:${Math.ceil(count / 2)};--r:${i < Math.ceil(count / 2) ? 0 : 1}" ${can && game.ph === 'discard' ? `data-act="gin-pick" data-c="${card}"` : 'disabled'} aria-label="${card}">${fishCardSvg(card)}</button>`,
        )
        .join('');
    const theirNew = ginTheirNewCard(game, theirs.length);
    const back = k => {
      const flies = theirNew && k === theirs.length - 1;
      return `<span class="grbk${flies ? ' flies ' + theirNew.name : ''}" style="--c:${k - (theirs.length - 1) / 2}${flies ? `;--gone:-${theirNew.gone}ms` : ''}"></span>`;
    };
    let cap,
      note = '';
    const result = game.res;
    if (game.status === 'done')
      cap =
        game.winner === me
          ? '<span class="tcap win">You won!</span>'
          : `<span class="tcap lose">${esc(nameOf(game.winner))} won!</span>`;
    else if (result)
      cap = `<span class="tcap">${result.draw ? 'NO ONE KNOCKED' : result.gin ? esc(result.by === me ? 'YOU' : nameOf(result.by).toUpperCase()) + ' WENT GIN!' : result.under ? 'UNDERCUT!' : esc(result.by === me ? 'YOU' : nameOf(result.by).toUpperCase()) + ' KNOCKED'}</span>`;
    else if (can) cap = `<span class="tcap go">${game.ph === 'draw' ? 'Draw a card' : 'Discard one'}</span>`;
    else cap = `<span class="tcap">${esc(nameOf(opp))}'s turn...</span>`;
    if (!result && game.status === 'active') {
      const events = game.ev;
      note = can
        ? game.ph === 'draw'
          ? (events && events.by === opp
              ? `${nameHtml(opp)} ${events.from === 'disc' ? 'took the ' + events.c + ' and ' : ''}threw the ${events.d}. `
              : '') + 'Tap the deck or the face-up card'
          : sel
            ? deadwoodAfter <= 10
              ? deadwoodAfter === 0
                ? 'Gin! Tap GIN to win the hand'
                : `Leftovers ${deadwoodAfter}: you can knock`
              : `Leftover points after: ${deadwoodAfter}`
            : 'Tap the card you want to throw away'
        : events && events.by === me
          ? `You threw the ${events.d}`
          : '';
    }
    const flight = top && ginThrown(game, top),
      below = flight && game.disc[game.disc.length - 2];
    const pileTop = top
      ? `<button class="grpile${can && game.ph === 'draw' ? ' ok' : ''}" ${can && game.ph === 'draw' ? 'data-act="gin-disc"' : 'disabled'} aria-label="Take ${top}">${
          flight
            ? `${below ? fishCardSvg(below) : ''}<span class="grthrown ${flight.name}" style="--gone:-${flight.gone}ms">${fishCardSvg(top)}</span>`
            : fishCardSvg(top)
        }</button>`
      : '<span class="grpile empty"></span>';
    const stock = `<button class="grstock${can && game.ph === 'draw' ? ' ok' : ''}" ${can && game.ph === 'draw' ? 'data-act="gin-stock"' : 'disabled'} aria-label="Draw from the deck"><span></span><b>${game.stock.length}</b></button>`;
    let btns = '';
    if (can && game.ph === 'discard' && sel) {
      btns = `<div class="grbtns"><button class="btn" data-act="gin-throw">Discard ${esc(sel)}</button>${deadwoodAfter <= 10 ? `<button class="btn grknock" data-act="gin-knock">${deadwoodAfter === 0 ? 'GIN!' : 'Knock (' + deadwoodAfter + ')'}</button>` : ''}</div>`;
    }
    let panel = '';
    if (result) {
      const line = (p, lab) => {
        const h = result.h[p];
        const group = (cards, kind) =>
          `<span class="${kind}">${cards.map(card => `<i>${fishCardSvg(card)}</i>`).join('')}</span>`;
        return `<div class="grrow${p === result.win ? ' ahead' : ''}"><b>${lab}</b><div class="grmini">${h.melds.map(meld => group(meld, 'grm')).join('')}${h.dead.length ? group(h.dead, 'grd') : ''}</div><em>${h.dw} leftover${h.dw === 1 ? '' : 's'}${h.laid && h.laid.length ? ` (laid off ${h.laid.length})` : ''}</em></div>`;
      };
      const next = game.next || {},
        done = game.status === 'done';
      panel = `<div class="grres">${result.draw ? '<h2 class="grword">Nobody knocked</h2><p>The deck ran out. Nobody scores.</p>' : `<h2 class="grword${result.win === me ? ' win' : ''}">${result.gin ? 'GIN!' : result.under ? 'Undercut!' : `${result.by === me ? 'You' : esc(nameOf(result.by))} knocked`}</h2><p class="grpts">${result.win === me ? 'You' : esc(nameOf(result.win))} score${result.win === me ? '' : 's'} <b>+${result.pts}</b></p>`}
        ${result.draw ? '' : line(result.by, result.by === me ? 'You' : esc(nameOf(result.by))) + line(other(result.by), other(result.by) === me ? 'You' : esc(nameOf(other(result.by))))}
        <p class="grtot">You ${game.sc[me]} · ${esc(nameOf(opp))} ${game.sc[opp]} <small>first to 100</small></p>
        ${done ? `<div class="tfoot">${rematchButton(game, '<button class="btn" data-act="gin-again">New match</button>')}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>` : next[me] ? `<p class="grwait">Waiting for ${esc(nameOf(opp))} to tap Next hand…</p>` : '<button class="btn" data-act="gin-next">Next hand →</button>'}</div>`;
    }
    return `${head('Gin Rummy')}${FISH_DEFS}<div class="tsc grsc"><div class="thud">${ticTacToePlayerBadge(me, 'You', '', can, `<span class="mcsc1">${game.sc[me]}</span>`)}<div class="tmid">${cap}<small class="tnote">${note || `Hand ${game.hn}`}</small></div>${ticTacToePlayerBadge(opp, nameHtml(opp), '', game.status === 'active' && !result && game.turn === opp, `<span class="mcsc1">${game.sc[opp]}</span>`)}</div>
      <div class="grtable"><div class="gropp">${theirs.map((_, k) => back(k)).join('')}</div>
        ${panel || `<div class="grmid">${stock}${pileTop}</div>`}
        ${result ? '' : `<div class="grdw">${state.b.melds.length ? `${state.b.melds.length} ${state.b.melds.length > 1 ? 'groups' : 'group'} · leftover` : 'Leftover'} points <b>${state.b.dw}</b></div>`}
        ${btns}<div class="grhand${result ? ' dim' : ''}">${hand}</div></div></div>`;
  },
  after(game) {
    showRematchToast(game);
    const element = document.querySelector('#view .grsc');
    if (!element) return;
    const viewport = window.visualViewport,
      vh = viewport ? viewport.height : innerHeight,
      top = element.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    element.style.minHeight = Math.max(420, Math.floor(vh - top - pb)) + 'px';
    const h = element.querySelector('.grhand');
    if (h) h.style.setProperty('--hw', h.clientWidth + 'px');
    /* both tapped next: the second phone deals */
    const next = game.next || {};
    if (game.res && game.status === 'active' && next.p1 && next.p2 && !ui.g.grDeal) {
      ui.g.grDeal = 1;
      const f = other(game.first);
      store.update(game.id, ginDeal(f, game.sc, game.hn + 1)).finally(() => {
        ui.g.grDeal = 0;
      });
    }
    if (game.res && !game.res.draw && ui.g.grResSeen !== game.id + game.hn) {
      ui.g.grResSeen = game.id + game.hn;
      playEffect(game.res.win === me ? 'clunk' : 'thunk');
      if (game.res.win === me) hitFeel('light');
    }
  },
  async act(action, element, game) {
    if (action === 'gin-start') return this.start();
    if (!game) return;
    if (action === 'gin-again') {
      await startRematch(game, () => create(base('gin', ginDeal(other(game.by)))));
      return;
    }
    if (action === 'gin-next' && game.res) {
      await upd(game, { next: { ...(game.next || {}), [me]: 1 } });
      return;
    }
    if (game.status !== 'active' || game.res || game.turn !== me) return;
    const hk = 'h' + me,
      h = game[hk].slice();
    if (game.ph === 'draw' && (action === 'gin-stock' || action === 'gin-disc')) {
      let c, patch;
      if (action === 'gin-stock') {
        if (game.stock.length <= 2) {
          await upd(game, { res: { draw: 1 }, next: {} });
          return;
        }
        c = game.stock[0];
        patch = { stock: game.stock.slice(1) };
      } else {
        c = game.disc[game.disc.length - 1];
        patch = { disc: game.disc.slice(0, -1) };
      }
      playEffect('thwip');
      ui.g.grNew = { id: game.id, c, since: Date.now() };
      ui.g.grSel = null;
      await upd(game, { ...patch, [hk]: [...h, c], ph: 'discard', took: action === 'gin-disc' ? c : null });
      return;
    }
    if (game.ph !== 'discard') return;
    if (action === 'gin-pick') {
      const c = element.dataset.c;
      if (c === game.took && !(ui.g.grSel && ui.g.grSel.c === c)) {
        toast('You can’t throw back the card you just took');
        return;
      }
      ui.g.grSel = ui.g.grSel && ui.g.grSel.c === c ? null : { id: game.id, c };
      render();
      return;
    }
    const sel = ui.g.grSel && ui.g.grSel.id === game.id ? ui.g.grSel.c : null;
    if (!sel || !h.includes(sel)) return;
    if (sel === game.took) {
      toast('You can’t throw back the card you just took');
      return;
    }
    const nh = h.filter(c => c !== sel);
    ui.g.grSel = null;
    ui.g.grNew = null;
    if (action === 'gin-throw') {
      playEffect('thwip', { pitch: 0.8 });
      await upd(game, {
        [hk]: nh,
        disc: [...game.disc, sel],
        ph: 'draw',
        turn: other(me),
        ev: { by: me, d: sel, from: game.took ? 'disc' : 'stock', c: game.took },
      });
      return;
    }
    if (action === 'gin-knock') {
      const knockerBest = ginBest(nh);
      if (knockerBest.dw > 10) return;
      const opponent = other(me),
        gin = knockerBest.dw === 0,
        ob = gin ? ginBest(game['h' + opponent]) : ginAnswer(knockerBest.melds, game['h' + opponent]),
        deadwood = ob.dw;
      let win,
        pts,
        under = false;
      if (gin) {
        win = me;
        pts = 25 + deadwood;
      } else if (deadwood <= knockerBest.dw) {
        win = opponent;
        pts = 25 + (knockerBest.dw - deadwood);
        under = true;
      } else {
        win = me;
        pts = deadwood - knockerBest.dw;
      }
      const sc = { ...game.sc, [win]: game.sc[win] + pts },
        patch = {
          [hk]: nh,
          disc: [...game.disc, sel],
          sc,
          next: {},
          res: {
            by: me,
            gin,
            under,
            win,
            pts,
            h: {
              [me]: { melds: knockerBest.melds, dead: knockerBest.dead, dw: knockerBest.dw },
              [opponent]: { melds: ob.melds, dead: ob.dead, dw: deadwood, laid: ob.laid || [] },
            },
          },
        };
      if (sc[win] >= 100) {
        patch.status = 'done';
        patch.winner = win;
      }
      playEffect('clunk');
      hitFeel(gin ? 'win' : 'light');
      await upd(game, patch);
    }
  },
};
RULES['gin'] = [
  'First to 100 points wins',
  'Draw from the deck or take the face-up card, then throw one away.',
  'Group cards into sets (three or four of a rank) or runs (three or more in a row, same suit). The app groups them for you.',
  'Cards that aren’t in a set or run are your leftovers. Their points add up: Aces 1, faces 10, the rest their number.',
  'Knock when your leftovers add up to 10 or less. You score the difference.',
  'Gin (no leftovers at all) is +25. If they tie or beat your knock, they undercut you for +25.',
];
