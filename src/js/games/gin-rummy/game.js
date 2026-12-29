/* GIN RUMMY (10 cards, knock at 10 or less, gin +25, undercut +25, first to 100) */
const GR_V = c => {
    const r = rankOf(c);
    return r === 'A' ? 1 : 'JQK'.includes(r) ? 10 : +r;
  },
  GR_I = c => RANKS.indexOf(rankOf(c));
function grDeck() {
  const d = [];
  for (const s of SUITS) for (const r of RANKS) d.push(r + s);
  return shuffle(d);
}
function grMelds(h) {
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
    const a = byS[s].slice().sort((x, y) => GR_I(x) - GR_I(y));
    for (let i = 0; i < a.length; i++) {
      let run = [a[i]];
      for (let j = i + 1; j < a.length && GR_I(a[j]) === GR_I(run[run.length - 1]) + 1; j++) {
        run.push(a[j]);
        if (run.length >= 3) out.push(run.slice());
      }
    }
  }
  return out;
}
function grBest(h) {
  const M = grMelds(h);
  let best = { dw: h.reduce((a, c) => a + GR_V(c), 0), melds: [] };
  const rec = (i, used, chosen) => {
    const left = h.filter(c => !used.has(c)),
      dw = left.reduce((a, c) => a + GR_V(c), 0);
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
  best.dead = h.filter(c => !inM.has(c)).sort((a, b) => GR_I(a) - GR_I(b));
  return best;
}
/*
 * Which of the leftovers go on the knocker's groups. A card can fit a set and a run at once (the 8 of hearts on
 * three 8s, or between a 7 and a 9 on a hearts run), so every way to fill the sets is tried and the best one stays.
 */
function grLayoff(ms, dead) {
  const points = cards => cards.reduce((a, c) => a + GR_V(c), 0),
    isSet = m => rankOf(m[0]) === rankOf(m[1]),
    runs = ms.filter(m => !isSet(m)),
    forSets = dead.filter(c => ms.some(m => isSet(m) && m.length < 4 && rankOf(m[0]) === rankOf(c)));
  let top = null;
  for (let pick = 0; pick < 1 << forSets.length; pick++) {
    const laid = forSets.filter((_, i) => pick & (1 << i));
    let rest = dead.filter(c => !laid.includes(c));
    for (const m of runs) {
      let low = Math.min(...m.map(GR_I)),
        high = Math.max(...m.map(GR_I)),
        c;
      while ((c = rest.find(x => suitOf(x) === suitOf(m[0]) && (GR_I(x) === low - 1 || GR_I(x) === high + 1)))) {
        low = Math.min(low, GR_I(c));
        high = Math.max(high, GR_I(c));
        laid.push(c);
        rest = rest.filter(x => x !== c);
      }
    }
    if (!top || points(rest) < points(top.rest)) top = { rest, laid };
  }
  return top;
}
/* the other player groups their cards the way that leaves the fewest points once their leftovers are laid off */
function grAnswer(ms, h) {
  const all = grMelds(h);
  let top = null;
  const go = (from, chosen) => {
    const used = chosen.flat(),
      dead = h.filter(c => !used.includes(c)).sort((x, y) => GR_I(x) - GR_I(y)),
      { rest, laid } = grLayoff(ms, dead),
      dw = rest.reduce((a, c) => a + GR_V(c), 0);
    if (!top || dw < top.dw || (dw === top.dw && laid.length < top.laid.length))
      top = { melds: chosen, dead: rest, laid, dw };
    for (let k = from; k < all.length; k++) if (!all[k].some(c => used.includes(c))) go(k + 1, [...chosen, all[k]]);
  };
  go(0, []);
  return top;
}
function grDeal(first, sc, hn) {
  const d = grDeck();
  return {
    hp1: d.slice(0, 10),
    hp2: d.slice(10, 20),
    disc: [d[20]],
    stock: d.slice(21),
    turn: first,
    ph: 'draw',
    first,
    sc: sc || { p1: 0, p2: 0 },
    hn: hn || 1,
    res: null,
    ev: null,
    took: null,
  };
}
function grSorted(h) {
  const b = grBest(h);
  return { b, cards: [...b.melds.flatMap(m => m.slice().sort((x, y) => GR_I(x) - GR_I(y))), ...b.dead] };
}
G.gin = {
  title: 'Gin Rummy',
  blurb: 'Make sets and runs. Knock low, or go Gin. First to 100.',
  async start() {
    await create(base('gin', grDeal(me)));
  },
  myMove: g => g.status === 'active' && (g.res ? !(g.next || {})[me] : g.turn === me),
  sub: g => `${nameOf('p1')} ${g.sc.p1} · ${nameOf('p2')} ${g.sc.p2} · to 100`,
  view(g) {
    const opp = other(me),
      mine = g['h' + me] || [],
      theirs = g['h' + opp] || [],
      can = g.status === 'active' && !g.res && g.turn === me,
      sel = ui.g.grSel && ui.g.grSel.id === g.id ? ui.g.grSel.c : null;
    const S = grSorted(mine),
      inMeld = new Set(S.b.melds.flat()),
      mi = {};
    S.b.melds.forEach((m, k) => m.forEach(c => (mi[c] = k)));
    const top = g.disc[g.disc.length - 1],
      dwAfter = sel && mine.length === 11 ? grBest(mine.filter(c => c !== sel)).dw : null;
    const fresh = ui.g.grNew && ui.g.grNew.id === g.id ? ui.g.grNew.c : null;
    const n = S.cards.length,
      hand = S.cards
        .map(
          (c, i) =>
            `<button class="grc${inMeld.has(c) ? ' m m' + (mi[c] % 4) : ''}${c === sel ? ' sel' : ''}${c === fresh ? ' new' : ''}" style="--c:${(k => (i < k ? i - (k - 1) / 2 : i - k - (n - k - 1) / 2))(Math.ceil(n / 2))};--n:${Math.ceil(n / 2)};--r:${i < Math.ceil(n / 2) ? 0 : 1}" ${can && g.ph === 'discard' ? `data-act="gin-pick" data-c="${c}"` : 'disabled'} aria-label="${c}">${fsCardSvg(c)}</button>`,
        )
        .join('');
    const back = k => `<span class="grbk" style="--c:${k - (theirs.length - 1) / 2}"></span>`;
    let cap,
      note = '';
    const R = g.res;
    if (g.status === 'done')
      cap =
        g.winner === me
          ? '<span class="tcap win">You won!</span>'
          : `<span class="tcap lose">${esc(nameOf(g.winner))} won!</span>`;
    else if (R)
      cap = `<span class="tcap">${R.draw ? 'NO ONE KNOCKED' : R.gin ? esc(R.by === me ? 'YOU' : nameOf(R.by).toUpperCase()) + ' WENT GIN!' : R.under ? 'UNDERCUT!' : esc(R.by === me ? 'YOU' : nameOf(R.by).toUpperCase()) + ' KNOCKED'}</span>`;
    else if (can) cap = `<span class="tcap go">${g.ph === 'draw' ? 'Draw a card' : 'Discard one'}</span>`;
    else cap = `<span class="tcap">${esc(nameOf(opp))}'s turn...</span>`;
    if (!R && g.status === 'active') {
      const ev = g.ev;
      note = can
        ? g.ph === 'draw'
          ? (ev && ev.by === opp
              ? `${nm(opp)} ${ev.from === 'disc' ? 'took the ' + ev.c + ' and ' : ''}threw the ${ev.d}. `
              : '') + 'Tap the deck or the face-up card'
          : sel
            ? dwAfter <= 10
              ? dwAfter === 0
                ? 'Gin! Tap GIN to win the hand'
                : `Leftovers ${dwAfter}: you can knock`
              : `Leftover points after: ${dwAfter}`
            : 'Tap the card you want to throw away'
        : ev && ev.by === me
          ? `You threw the ${ev.d}`
          : '';
    }
    const pileTop = top
      ? `<button class="grpile${can && g.ph === 'draw' ? ' ok' : ''}" ${can && g.ph === 'draw' ? 'data-act="gin-disc"' : 'disabled'} aria-label="Take ${top}">${fsCardSvg(top)}</button>`
      : '<span class="grpile empty"></span>';
    const stock = `<button class="grstock${can && g.ph === 'draw' ? ' ok' : ''}" ${can && g.ph === 'draw' ? 'data-act="gin-stock"' : 'disabled'} aria-label="Draw from the deck"><span></span><b>${g.stock.length}</b></button>`;
    let btns = '';
    if (can && g.ph === 'discard' && sel) {
      btns = `<div class="grbtns"><button class="btn" data-act="gin-throw">Discard ${esc(sel)}</button>${dwAfter <= 10 ? `<button class="btn grknock" data-act="gin-knock">${dwAfter === 0 ? 'GIN!' : 'Knock (' + dwAfter + ')'}</button>` : ''}</div>`;
    }
    let panel = '';
    if (R) {
      const line = (p, lab) => {
        const h = R.h[p];
        const group = (cards, kind) =>
          `<span class="${kind}">${cards.map(c => `<i>${fsCardSvg(c)}</i>`).join('')}</span>`;
        return `<div class="grrow${p === R.win ? ' ahead' : ''}"><b>${lab}</b><div class="grmini">${h.melds.map(m => group(m, 'grm')).join('')}${h.dead.length ? group(h.dead, 'grd') : ''}</div><em>${h.dw} leftover${h.dw === 1 ? '' : 's'}${h.laid && h.laid.length ? ` (laid off ${h.laid.length})` : ''}</em></div>`;
      };
      const nx = g.next || {},
        done = g.status === 'done';
      panel = `<div class="grres">${R.draw ? '<h2 class="grword">Nobody knocked</h2><p>The deck ran out. Nobody scores.</p>' : `<h2 class="grword${R.win === me ? ' win' : ''}">${R.gin ? 'GIN!' : R.under ? 'Undercut!' : `${R.by === me ? 'You' : esc(nameOf(R.by))} knocked`}</h2><p class="grpts">${R.win === me ? 'You' : esc(nameOf(R.win))} score${R.win === me ? '' : 's'} <b>+${R.pts}</b></p>`}
        ${R.draw ? '' : line(R.by, R.by === me ? 'You' : esc(nameOf(R.by))) + line(other(R.by), other(R.by) === me ? 'You' : esc(nameOf(other(R.by))))}
        <p class="grtot">You ${g.sc[me]} · ${esc(nameOf(opp))} ${g.sc[opp]} <small>first to 100</small></p>
        ${done ? `<div class="tfoot">${wgAgain(g, '<button class="btn" data-act="gin-again">New match</button>')}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>` : nx[me] ? `<p class="grwait">Waiting for ${esc(nameOf(opp))} to tap Next hand…</p>` : '<button class="btn" data-act="gin-next">Next hand →</button>'}</div>`;
    }
    return `${head('Gin Rummy')}${FS_DEFS}<div class="tsc grsc"><div class="thud">${tttAv(me, 'You', '', can, `<span class="mcsc1">${g.sc[me]}</span>`)}<div class="tmid">${cap}<small class="tnote">${note || `Hand ${g.hn}`}</small></div>${tttAv(opp, nm(opp), '', g.status === 'active' && !R && g.turn === opp, `<span class="mcsc1">${g.sc[opp]}</span>`)}</div>
      <div class="grtable"><div class="gropp">${theirs.map((_, k) => back(k)).join('')}</div>
        ${panel || `<div class="grmid">${stock}${pileTop}</div>`}
        ${R ? '' : `<div class="grdw">${S.b.melds.length ? `${S.b.melds.length} ${S.b.melds.length > 1 ? 'groups' : 'group'} · leftover` : 'Leftover'} points <b>${S.b.dw}</b></div>`}
        ${btns}<div class="grhand${R ? ' dim' : ''}">${hand}</div></div></div>`;
  },
  after(g) {
    wgRmToast(g);
    const sc = document.querySelector('#view .grsc');
    if (!sc) return;
    const vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      top = sc.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    sc.style.minHeight = Math.max(420, Math.floor(vh - top - pb)) + 'px';
    const h = sc.querySelector('.grhand');
    if (h) h.style.setProperty('--hw', h.clientWidth + 'px');
    /* both tapped next: the second phone deals */
    const nx = g.next || {};
    if (g.res && g.status === 'active' && nx.p1 && nx.p2 && !ui.g.grDeal) {
      ui.g.grDeal = 1;
      const f = other(g.first);
      store.update(g.id, grDeal(f, g.sc, g.hn + 1)).finally(() => {
        ui.g.grDeal = 0;
      });
    }
    if (g.res && !g.res.draw && ui.g.grResSeen !== g.id + g.hn) {
      ui.g.grResSeen = g.id + g.hn;
      playEffect(g.res.win === me ? 'clunk' : 'thunk');
      if (g.res.win === me) hitFeel('light');
    }
  },
  async act(a, t, g) {
    if (a === 'gin-start') return this.start();
    if (!g) return;
    if (a === 'gin-again') {
      await wgRematch(g, () => create(base('gin', grDeal(other(g.by)))));
      return;
    }
    if (a === 'gin-next' && g.res) {
      await upd(g, { next: { ...(g.next || {}), [me]: 1 } });
      return;
    }
    if (g.status !== 'active' || g.res || g.turn !== me) return;
    const hk = 'h' + me,
      h = g[hk].slice();
    if (g.ph === 'draw' && (a === 'gin-stock' || a === 'gin-disc')) {
      let c, patch;
      if (a === 'gin-stock') {
        if (g.stock.length <= 2) {
          await upd(g, { res: { draw: 1 }, next: {} });
          return;
        }
        c = g.stock[0];
        patch = { stock: g.stock.slice(1) };
      } else {
        c = g.disc[g.disc.length - 1];
        patch = { disc: g.disc.slice(0, -1) };
      }
      playEffect('thwip');
      ui.g.grNew = { id: g.id, c };
      ui.g.grSel = null;
      await upd(g, { ...patch, [hk]: [...h, c], ph: 'discard', took: a === 'gin-disc' ? c : null });
      return;
    }
    if (g.ph !== 'discard') return;
    if (a === 'gin-pick') {
      const c = t.dataset.c;
      if (c === g.took && !(ui.g.grSel && ui.g.grSel.c === c)) {
        toast('You can’t throw back the card you just took');
        return;
      }
      ui.g.grSel = ui.g.grSel && ui.g.grSel.c === c ? null : { id: g.id, c };
      render();
      return;
    }
    const sel = ui.g.grSel && ui.g.grSel.id === g.id ? ui.g.grSel.c : null;
    if (!sel || !h.includes(sel)) return;
    if (sel === g.took) {
      toast('You can’t throw back the card you just took');
      return;
    }
    const nh = h.filter(c => c !== sel);
    ui.g.grSel = null;
    ui.g.grNew = null;
    if (a === 'gin-throw') {
      playEffect('thwip', { pitch: 0.8 });
      await upd(g, {
        [hk]: nh,
        disc: [...g.disc, sel],
        ph: 'draw',
        turn: other(me),
        ev: { by: me, d: sel, from: g.took ? 'disc' : 'stock', c: g.took },
      });
      return;
    }
    if (a === 'gin-knock') {
      const kb = grBest(nh);
      if (kb.dw > 10) return;
      const o = other(me),
        gin = kb.dw === 0,
        ob = gin ? grBest(g['h' + o]) : grAnswer(kb.melds, g['h' + o]),
        od = ob.dw;
      let win,
        pts,
        under = false;
      if (gin) {
        win = me;
        pts = 25 + od;
      } else if (od <= kb.dw) {
        win = o;
        pts = 25 + (kb.dw - od);
        under = true;
      } else {
        win = me;
        pts = od - kb.dw;
      }
      const sc = { ...g.sc, [win]: g.sc[win] + pts },
        patch = {
          [hk]: nh,
          disc: [...g.disc, sel],
          sc,
          next: {},
          res: {
            by: me,
            gin,
            under,
            win,
            pts,
            h: {
              [me]: { melds: kb.melds, dead: kb.dead, dw: kb.dw },
              [o]: { melds: ob.melds, dead: ob.dead, dw: od, laid: ob.laid || [] },
            },
          },
        };
      if (sc[win] >= 100) {
        patch.status = 'done';
        patch.winner = win;
      }
      playEffect('clunk');
      hitFeel(gin ? 'win' : 'light');
      await upd(g, patch);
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
