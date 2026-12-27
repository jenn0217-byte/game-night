/* RACE HOME (classic card-driven pawn race rules, 90s board look) */
const RH_PERIM = (() => {
  const a = [];
  for (let c = 0; c < 16; c++) a.push([0, c]);
  for (let r = 1; r < 16; r++) a.push([r, 15]);
  for (let c = 14; c >= 0; c--) a.push([15, c]);
  for (let r = 14; r >= 1; r--) a.push([r, 0]);
  return a;
})();
const RH_DIR = [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ],
  RH_SIDE = { p1: 0, p2: 2 };
const RH_SLIDES = [0, 1, 2, 3].flatMap(s => [
  [s, s * 15 + 1, s * 15 + 4],
  [s, s * 15 + 9, s * 15 + 13],
]);
const rhEntry = p => RH_SIDE[p] * 15 + 2,
  rhExit = p => RH_SIDE[p] * 15 + 4;
/* with no pawn out, look a few cards ahead for one that starts a pawn; after one miss, the next draw always starts one */
function rhLucky(g, deck) {
  const mine = (g.pawns && g.pawns[me]) || [],
    opp = (g.pawns && g.pawns[other(me)]) || [],
    ms = Object.assign({}, g.ms || {});
  const stuck = mine.some(v => v === -1) && !mine.some(v => v >= 0 && v !== 105);
  if (!stuck) {
    ms[me] = 0;
    return ms;
  }
  const oppOut = opp.some(v => v >= 0 && v < 60),
    ok = c => c === 1 || c === 2 || c === 3 || (c === 'S' && oppOut),
    miss = ms[me] || 0;
  const look = miss >= 1 ? deck.length : 4;
  let k = -1;
  for (let i = 0; i < Math.min(look, deck.length); i++)
    if (ok(deck[i])) {
      k = i;
      break;
    }
  if (k > 0) {
    const c = deck.splice(k, 1)[0];
    deck.unshift(c);
  }
  ms[me] = deck.length && ok(deck[0]) ? 0 : miss + 1;
  return ms;
}
function rhDeck() {
  return shuffle([1, 1, 1, 1, 1, ...[2, 3, 4, 5, 7, 8, 10, 11, 12, 'S'].flatMap(c => [c, c, c, c])]);
}
function rhFwd(p, pos, n) {
  if (pos < 0 || pos === 105) return null;
  if (pos >= 100) {
    const nk = pos - 100 + n;
    return nk === 5 ? 105 : nk < 5 ? 100 + nk : null;
  }
  const e = rhEntry(p),
    d = (e - pos + 60) % 60;
  if (n <= d) return (pos + n) % 60;
  const rem = n - d;
  return rem <= 5 ? 100 + rem - 1 : rem === 6 ? 105 : null;
}
function rhBack(p, pos, n) {
  if (pos < 0 || pos === 105) return null;
  if (pos >= 100) {
    const k = pos - 100;
    return k - n >= 0 ? 100 + k - n : (rhEntry(p) - (n - k - 1) + 60) % 60;
  }
  return (pos - n + 60) % 60;
}
function rhApply(P0, p, i, dest) {
  const pw = { p1: [...P0.p1], p2: [...P0.p2] },
    opp = other(p),
    notes = [];
  pw[p][i] = dest;
  if (dest >= 0 && dest < 60) {
    const sl = RH_SLIDES.find(s => s[1] === dest && s[0] !== RH_SIDE[p]);
    if (sl) {
      for (const q of ['p1', 'p2'])
        pw[q] = pw[q].map((v, j) => (q === p && j === i ? v : v >= sl[1] && v <= sl[2] ? (notes.push(q), -1) : v));
      pw[p][i] = sl[2];
      notes.push('slide');
    }
    const at = pw[p][i];
    pw[opp] = pw[opp].map(v => (v === at ? (notes.push('bump'), -1) : v));
  }
  return { pw, notes };
}
const rhOwnBlock = (pw, p, i, dest) => dest !== 105 && dest != null && pw[p].some((v, j) => j !== i && v === dest);
/* same rules as before; options now also carry `parts` and `tag` (short label) for the tap-to-move UI */
function rhOptions(g, p) {
  const card = g.card,
    pw = g.pawns,
    mine = pw[p],
    opp = other(p),
    out = [];
  const fwd = (i, n) => {
    const d = rhFwd(p, mine[i], n);
    if (d != null && !rhOwnBlock(pw, p, i, d))
      out.push({ t: `Move forward ${n}`, moves: [[i, d]], parts: [n], tag: '+' + n });
  };
  const back = (i, n) => {
    const d = rhBack(p, mine[i], n);
    if (d != null && !rhOwnBlock(pw, p, i, d))
      out.push({ t: `Move back ${n}`, moves: [[i, d]], parts: [-n], tag: '−' + n });
  };
  const onBoard = mine.map((v, i) => i).filter(i => mine[i] >= 0 && mine[i] !== 105);
  if (card === 'S') {
    const s = mine.findIndex(v => v === -1);
    if (s >= 0)
      pw[opp].forEach((v, j) => {
        if (v >= 0 && v < 60) out.push({ t: `Sorry! Take the place of their pawn`, moves: [[s, v]], tag: 'bump' });
      });
    return out;
  }
  if (card === 1 || card === 2 || card === 3) {
    const s = mine.findIndex(v => v === -1);
    if (s >= 0 && !rhOwnBlock(pw, p, s, rhExit(p)))
      out.push({ t: `Start a pawn`, moves: [[s, rhExit(p)]], tag: 'out' });
  }
  if (card === 4) {
    onBoard.forEach(i => back(i, 4));
    return out;
  }
  if (card === 10) {
    onBoard.forEach(i => {
      fwd(i, 10);
      back(i, 1);
    });
    return out;
  }
  if (card === 11) {
    onBoard.forEach(i => {
      fwd(i, 11);
      if (mine[i] < 60)
        pw[opp].forEach((v, j) => {
          if (v >= 0 && v < 60) out.push({ t: `Swap places with their pawn`, swap: [i, j], tag: 'swap' });
        });
    });
    if (!out.some(o => o.moves && o.moves.length)) out.push({ t: 'Skip this 11', moves: [], skip: 1 });
    return out;
  }
  if (card === 7) {
    onBoard.forEach(i => fwd(i, 7));
    for (let x = 0; x < onBoard.length; x++)
      for (let y = 0; y < onBoard.length; y++) {
        if (x === y) continue;
        const i = onBoard[x],
          j = onBoard[y];
        for (let a = 1; a <= 6; a++) {
          if (x > y) continue;
          const d1 = rhFwd(p, mine[i], a),
            d2 = rhFwd(p, mine[j], 7 - a);
          if (d1 == null || d2 == null) continue;
          const ord = (A, dA, B, dB) => {
            if (rhOwnBlock(pw, p, A, dA)) return false;
            const r = rhApply(pw, p, A, dA).pw;
            if (r[p][B] !== mine[B]) return false;
            return !(dB !== 105 && r[p].some((v, k) => k !== B && v === dB));
          };
          const t = `Split 7: ${a} and ${7 - a}`;
          if (ord(i, d1, j, d2))
            out.push({
              t,
              moves: [
                [i, d1],
                [j, d2],
              ],
              parts: [a, 7 - a],
            });
          else if (ord(j, d2, i, d1))
            out.push({
              t,
              moves: [
                [j, d2],
                [i, d1],
              ],
              parts: [7 - a, a],
            });
        }
      }
    return out;
  }
  onBoard.forEach(i => fwd(i, card));
  return out;
}
function rhXY(p, v, i) {
  if (v === 105) {
    const s = RH_SIDE[p],
      e = RH_PERIM[rhEntry(p)],
      d = RH_DIR[s];
    return [e[1] + d[1] * 6.6 + 0.5 + ((i % 2) - 0.5) * 0.95, e[0] + d[0] * 6.6 + 0.5 + (i < 2 ? -0.5 : 0.45)];
  }
  if (v >= 100) {
    const s = RH_SIDE[p],
      e = RH_PERIM[rhEntry(p)],
      d = RH_DIR[s],
      k = v - 100 + 1;
    return [e[1] + d[1] * k + 0.5, e[0] + d[0] * k + 0.5];
  }
  if (v < 0) {
    const s = RH_SIDE[p],
      e = RH_PERIM[rhExit(p)],
      d = RH_DIR[s];
    return [e[1] + d[1] * 2 + 0.5 + ((i % 2) - 0.5) * 0.95, e[0] + d[0] * 2 + 0.5 + (i < 2 ? -0.5 : 0.45)];
  }
  const c = RH_PERIM[v];
  return [c[1] + 0.5, c[0] + 0.5];
}
/* look */
const RH_S = 20,
  RH_SHADE = {
    '#E5322B': ['#F27A73', '#A3150F'],
    '#FF7A00': ['#FFB066', '#B85600'],
    '#F2B705': ['#FFD965', '#A87F00'],
    '#12A150': ['#6FD39A', '#0A6B35'],
    '#0FA3A3': ['#6CD6D6', '#086B6B'],
    '#7B3FE4': ['#B08CF2', '#4F1FA6'],
    '#FF2D87': ['#FF7DB4', '#C8105F'],
    '#1F6BFF': ['#79A6FF', '#0D45B8'],
    '#FFC107': ['#FFE07A', '#C48F00'],
    '#4CAF50': ['#8FD592', '#2E7D32'],
    '#E0243A': ['#F27583', '#9A1222'],
  };
const RH_CARD = {
  1: ['MOVE +1', 'or start a pawn', '#E91E63'],
  2: ['MOVE +2', 'or start a pawn. Draw again', '#FF7A00'],
  3: ['MOVE +3', 'or start a pawn', '#F2B600'],
  4: ['MOVE −4', 'backward', '#2EAF4A'],
  5: ['MOVE +5', '', '#00A8C8'],
  7: ['MOVE +7', 'or split it in two', '#1E88E5'],
  8: ['MOVE +8', '', '#3F51B5'],
  10: ['MOVE +10', 'or back 1', '#8E3FD0'],
  11: ['MOVE +11', 'or swap places', '#E91E63'],
  12: ['MOVE +12', '', '#FF5722'],
  S: ['', 'from Start, take their pawn’s place', '#111114'],
};
const rhCardName = c => (c === 'S' ? 'a Sorry! card' : String(c));
const rhClean = m => String(m || '').replace(/a Bump card/g, 'a Sorry! card');
const rhRed = g => g.red || 'p1',
  rhSeat = (g, p) => (p === rhRed(g) ? 'p1' : 'p2');
const rhFlip = g => rhSeat(g, me || 'p1') === 'p1';
function rhSideCols(g) {
  const r = rhRed(g);
  return [PCOL[r], '#FFC107', PCOL[other(r)], '#4CAF50'];
}
function rhT(g, x, y) {
  return rhFlip(g) ? [(16 - x) * RH_S, (16 - y) * RH_S] : [x * RH_S, y * RH_S];
}
const rhPos = (g, p, v, i) => {
  const [x, y] = rhXY(rhSeat(g, p), v, i);
  return rhT(g, x, y);
};
const rhTxtRot = (g, s) => {
  const r = ([180, -90, 0, 90][s] + (rhFlip(g) ? 180 : 0)) % 360;
  return r === 180 ? 0 : r;
};
function rhStatic(g) {
  const key = 'q54' + PCOL.p1 + PCOL.p2 + rhRed(g) + (rhFlip(g) ? 'f' : 'n');
  if (ui.g.rhStK === key) return ui.g.rhSt;
  const S = RH_S,
    cols = rhSideCols(g),
    cell = (r, c) => {
      const [x, y] = rhT(g, c + 0.5, r + 0.5);
      return [x - S / 2, y - S / 2];
    };
  let o = `<defs><g id="rhT"><rect x="1.3" y="2.3" width="17.4" height="17.4" rx="3.2" fill="rgba(40,30,80,.16)"/><rect x="1.3" y="1.3" width="17.4" height="17.4" rx="3.2" fill="#FFFFFF" stroke="rgba(43,35,80,.22)" stroke-width=".6"/></g>
    <clipPath id="rhCl"><rect x="3" y="3" width="314" height="314" rx="12"/></clipPath><linearGradient id="rhBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF8"/><stop offset="1" stop-color="#F1ECE1"/></linearGradient></defs>
    <rect width="320" height="320" rx="14" fill="#2B2350"/><rect x="3" y="3" width="314" height="314" rx="12" fill="url(#rhBase)"/>
    <g clip-path="url(#rhCl)">${[0, 1, 2, 3]
      .map(s => {
        const cl = cols[s],
          e = RH_PERIM[s * 15 + 2],
          d = RH_DIR[s],
          [cx, cy] = rhT(g, e[1] + d[1] * 3 + 0.5, e[0] + d[0] * 3 + 0.5);
        return `<circle cx="${cx}" cy="${cy}" r="96" fill="${cl}" opacity=".12"/>`;
      })
      .join('')}</g>
    <rect x="21" y="21" width="278" height="278" rx="6" fill="none" stroke="rgba(43,35,80,.12)" stroke-width="1.2"/>
    <g transform="translate(160 160) rotate(-32)" opacity=".22" font-family="'Fredoka','Arial Black',sans-serif" font-weight="800" text-anchor="middle"><text y="16" font-size="46" fill="#fff" stroke="#2B2350" stroke-width="7" stroke-linejoin="round" paint-order="stroke" opacity=".9">SORRY!</text><text y="16" font-size="46" fill="none" stroke="#E5322B" stroke-width="2.4" opacity=".55">SORRY!</text></g>`;
  RH_PERIM.forEach(([r, c]) => {
    const [x, y] = cell(r, c);
    o += `<use href="#rhT" x="${x}" y="${y}"/>`;
  });
  [0, 1, 2, 3].forEach(s => {
    const cl = cols[s],
      [lt, dk] = RH_SHADE[cl] || [cl, cl],
      e = RH_PERIM[s * 15 + 2],
      d = RH_DIR[s];
    for (let k = 1; k <= 5; k++) {
      const [x, y] = cell(e[0] + d[0] * k, e[1] + d[1] * k);
      o += `<rect x="${x + 1.3}" y="${y + 2.3}" width="17.4" height="17.4" rx="3.2" fill="rgba(40,30,80,.14)"/><rect x="${x + 1.3}" y="${y + 1.3}" width="17.4" height="17.4" rx="3.2" fill="${cl}"/><rect x="${x + 1.3}" y="${y + 1.3}" width="17.4" height="8.7" rx="3.2" fill="#fff" opacity=".18"/>`;
    }
    const rot = rhTxtRot(g, s);
    const [hx, hy] = (() => {
      const x = e[1] + d[1] * 6.6 + 0.5,
        y = e[0] + d[0] * 6.6 + 0.5;
      return rhT(g, x, y);
    })();
    o += `<circle cx="${hx}" cy="${hy + 1.6}" r="24" fill="rgba(40,30,80,.18)"/><circle cx="${hx}" cy="${hy}" r="24" fill="${cl}"/><circle cx="${hx}" cy="${hy}" r="20" fill="#fff"/><circle cx="${hx}" cy="${hy}" r="20" fill="${lt}" opacity=".45"/>
      <text transform="translate(${hx} ${hy}) rotate(${rot})" y="3.3" text-anchor="middle" font-size="9.2" font-weight="900" letter-spacing=".3" fill="${dk}" opacity=".85" font-family="Nunito,Arial Black,sans-serif">HOME</text>`;
    const x0 = RH_PERIM[s * 15 + 4],
      [sx, sy] = rhT(g, x0[1] + d[1] * 2 + 0.5, x0[0] + d[0] * 2 + 0.5);
    o += `<circle cx="${sx}" cy="${sy + 1.6}" r="24" fill="rgba(40,30,80,.18)"/><circle cx="${sx}" cy="${sy}" r="24" fill="${cl}"/><circle cx="${sx}" cy="${sy}" r="20" fill="#fff"/><circle cx="${sx}" cy="${sy}" r="20" fill="${lt}" opacity=".45"/>
      <g transform="translate(${sx} ${sy}) rotate(${rot})"><rect x="-19.5" y="15.2" width="39" height="12.2" rx="6.1" fill="${dk}"/><text y="24.6" text-anchor="middle" font-size="9.2" font-weight="900" letter-spacing=".3" fill="#fff" font-family="Nunito,Arial Black,sans-serif">START</text></g>`;
  });
  RH_SLIDES.forEach(([s, a, b]) => {
    const cl = cols[s],
      A = RH_PERIM[a],
      B = RH_PERIM[b],
      [ax, ay] = cell(A[0], A[1]),
      [bx, by] = cell(B[0], B[1]);
    const x1 = ax + S / 2,
      y1 = ay + S / 2,
      x2 = bx + S / 2,
      y2 = by + S / 2,
      L = Math.hypot(x2 - x1, y2 - y1),
      ux = (x2 - x1) / L,
      uy = (y2 - y1) / L,
      px = -uy,
      py = ux;
    o += `<line x1="${x1 + ux * 4}" y1="${y1 + uy * 4}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="8.4" stroke-linecap="round"/><line x1="${x1 + ux * 4}" y1="${y1 + uy * 4}" x2="${x2}" y2="${y2}" stroke="${cl}" stroke-width="5.2" stroke-linecap="round"/>`;
    o += `<path d="M${x1 + ux * 7.5} ${y1 + uy * 7.5}L${x1 - ux * 5 + px * 7} ${y1 - uy * 5 + py * 7}L${x1 - ux * 5 - px * 7} ${y1 - uy * 5 - py * 7}z" fill="${cl}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`;
    o += `<circle cx="${x2}" cy="${y2}" r="6.4" fill="${cl}" stroke="#fff" stroke-width="1.8"/><circle cx="${x2 - 1.6}" cy="${y2 - 1.8}" r="1.8" fill="#fff" opacity=".45"/>`;
  });
  ui.g.rhStK = key;
  ui.g.rhSt = o;
  return o;
}
function rhPawnSvg(col) {
  const [lt, dk] = RH_SHADE[col] || [col, col];
  return `<ellipse cy="5.2" rx="6.8" ry="2.6" fill="rgba(20,10,50,.28)"/><path d="M-6.2 4.2C-6.2 .6-3.4-1.6-2.4-4.6H2.4C3.4-1.6 6.2 .6 6.2 4.2C6.2 5.4 4 6 0 6S-6.2 5.4-6.2 4.2Z" fill="${col}"/><path d="M-4.6 3.6C-4.4 .8-2.4-1-1.8-3.4" stroke="${lt}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>
    <circle cy="-7.4" r="5.2" fill="${col}"/><circle cy="-7.4" r="5.2" fill="url(#rhPg)"/><ellipse cx="-1.7" cy="-9.2" rx="1.9" ry="1.3" fill="#fff" opacity=".8"/>`;
}
function rhAv(g, p) {
  const on = g.status === 'active' && g.turn === p,
    pw = g.pawns[p],
    home = pw.filter(v => v === 105).length,
    c = PCOL[p];
  const dots = [0, 1, 2, 3].map(k => `<i class="${k < home ? 'in' : ''}"></i>`).join('');
  const sn = g.status === 'done' ? ui.g.rhSeen || rhSnapGet(g) : null,
    early = !!sn && sn.id === g.id && (String(sn.p1) !== String(g.pawns.p1) || String(sn.p2) !== String(g.pawns.p2));
  return `<div class="rhav ${p === me ? 'me' : 'opp'}${on ? ' on' : ''}"><span class="rhpf" style="--pc:${c}">${early ? '<span class="chava">' + CH.mini(p, '') + '</span>' : rhAva(g, p)}</span><b>${p === me ? 'You' : nm(p)}</b><span class="rhdots" aria-label="${home} of 4 home">${dots}</span></div>`;
}
function rhAva(g, p) {
  let fp = '';
  try {
    fp = JSON.stringify((window.chars || {})[p] || 0);
  } catch (e) {
    report(e);
  }
  const k = p + '|' + (g.status === 'done' ? g.winner : '') + '|' + fp,
    c = ui.g.rhAvC || (ui.g.rhAvC = {});
  return c[k] || (c[k] = ava(p));
}
function rhCardHtml(c, cls) {
  if (c == null) return '';
  const [act, sub, cl] = RH_CARD[c] || [String(c), '', '#111'];
  return `<div class="rhcard ${cls || ''}"><div class="rhin"><div class="rhface"><div class="rharc" style="background:${cl}"><b${c === 'S' ? ' class="rhsor"' : ''}>${c === 'S' ? 'Sorry!' : c}</b></div>${act ? `<div class="rhact">${act}</div>` : ''}${sub ? `<div class="rhsub${c === 'S' ? ' rhsubs' : ''}">${sub}</div>` : ''}</div><div class="rhbackf"></div></div></div>`;
}
function rhUI(g, opts) {
  /* works out which pawns are tappable and where destination markers go */
  const seat = rhSeat(g, me),
    mine = g.pawns[me],
    theirs = g.pawns[other(me)];

  const res = { hits: [], marks: [], ring: new Set(), prompt: 'Tap your glowing pawn' };
  const tgt = o =>
    o.swap ? { p: other(me), v: theirs[o.swap[1]], i: o.swap[1] } : { p: me, v: o.moves[0][1], i: o.moves[0][0] };
  const mark = (o, oi) => {
    const t = tgt(o);
    const [x, y] = rhPos(g, t.p, t.v, t.i);
    res.marks.push({ x, y, oi, tag: o.tag || '', hot: o.tag === 'bump' || o.tag === 'swap' });
  };
  if (g.card === 7 && ui.g.rhSplit && ui.g.rhSplit !== 7) {
    const k = ui.g.rhSplit,
      first = ui.g.rhFirst;
    const sp = opts.map((o, oi) => ({ o, oi })).filter(({ o }) => o.moves && o.moves.length === 2);
    if (first == null) {
      const can = new Set();
      sp.forEach(({ o }) => {
        if (o.parts[0] === k) can.add(o.moves[0][0]);
        if (o.parts[1] === k) can.add(o.moves[1][0]);
      });
      can.forEach(i => {
        res.ring.add(i);
        res.hits.push({ i, act: 'race-pick' });
      });
      res.prompt = `Who moves ${k}?`;
    } else {
      const d = rhFwd(seat, mine[first], k);
      if (d != null) {
        const [x, y] = rhPos(g, me, d, first);
        res.marks.push({ x, y, oi: null, tag: '+' + k });
      }
      res.ring.add(first);
      sp.forEach(({ o, oi }) => {
        let j = null;
        if (o.moves[0][0] === first && o.parts[0] === k) j = o.moves[1][0];
        else if (o.moves[1][0] === first && o.parts[1] === k) j = o.moves[0][0];
        if (j != null && !res.hits.some(h => h.i === j)) {
          res.ring.add(j);
          res.hits.push({ i: j, oi });
        }
      });
      res.prompt = `Now who moves ${7 - k}?`;
    }
    return res;
  }
  const single = opts
    .map((o, oi) => ({ o, oi }))
    .filter(
      ({ o }) =>
        !o.skip &&
        (o.swap || (o.moves && o.moves.length === 1)) &&
        (g.card !== 7 || !ui.g.rhSplit || ui.g.rhSplit === 7),
    );
  const by = {};
  single.forEach(x => {
    const i = x.o.swap ? x.o.swap[0] : x.o.moves[0][0];
    (by[i] = by[i] || []).push(x);
  });
  const ks = Object.keys(by).map(Number);
  let sel = ui.g.rhSel;
  if (sel == null && ks.length === 1 && by[ks[0]].length > 1) sel = ks[0];
  if (sel != null && by[sel]) {
    res.ring.add(sel);
    by[sel].forEach(({ o, oi }) => mark(o, oi));
    res.prompt = g.card === 'S' ? 'Tap the pawn to bump' : g.card === 11 ? '+11 or swap' : 'Pick a spot';
    return res;
  }
  ks.forEach(i => {
    res.ring.add(i);
    res.hits.push(by[i].length === 1 ? { i, oi: by[i][0].oi } : { i, act: 'race-pawn' });
  });
  if (!ks.length) res.prompt = opts.some(o => !o.skip) ? 'Pick a move below' : 'No pawn can use this card';
  return res;
}
/* per-phone snapshot of the pawns, so the other player's move plays when the game is opened later */
const rhSnapKey = g => 'gn-rh-' + g.id + '-' + me;
function rhSnapGet(g) {
  try {
    const v = localStorage.getItem(rhSnapKey(g));
    return v ? JSON.parse(v) : null;
  } catch (_) {
    return null;
  }
}
function rhSnapSet(g) {
  try {
    localStorage.setItem(rhSnapKey(g), JSON.stringify({ id: g.id, p1: g.pawns.p1, p2: g.pawns.p2 }));
  } catch (e) {
    report(e);
  }
}
const RH_MOVE = { run: null };
let RH_WARMED = 0;
function rhCardNow(n, c) {
  const pile = document.querySelector('#view .rhpile');
  if (!pile) return false;
  const ck = n + ':' + c;
  ui.g.rhCK = ck;
  ui.g.rhFK = ck;
  ui.g.rhFT = performance.now();
  const t = document.createElement('template');
  t.innerHTML = rhCardHtml(c, 'flip').replace(
    '<div class="rhcard',
    '<div id="rhc-' + ck.replace(':', '-') + '" class="rhcard',
  );
  const old = pile.querySelector(':scope>.rhcard'),
    nu = t.content.firstChild;
  if (old) old.replaceWith(nu);
  else pile.appendChild(nu);
  ui.g.rhFlipS = ck;
  return true;
}
function rhCardSnd() {
  try {
    gnFx('thwip');
    setTimeout(() => {
      try {
        gnFx('tok', { pitch: 1.5, vol: 0.5 });
      } catch (e) {
        report(e);
      }
    }, 385);
  } catch (e) {
    report(e);
  }
}
function rhWarm(g) {
  if (RH_WARMED) return;
  RH_WARMED = 1;
  try {
    const seat = rhSeat(g, me),
      os = seat === 'p1' ? 'p2' : 'p1',
      o = other(me),
      jobs = [];
    for (const c of [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 'S'])
      jobs.push(() => {
        const fg = Object.assign({}, g, {
            card: c,
            status: 'active',
            turn: me,
            pawns: { [me]: [3, 20, -1, 104], [o]: [8, 23, -1, -1] },
          }),
          opts = rhOptions(Object.assign({}, fg, { pawns: { [seat]: fg.pawns[me], [os]: fg.pawns[o] } }), seat);
        rhCardHtml(c, 'flip');
        rhDeadMsg(c);
        if (opts.length) {
          rhUI(fg, opts);
          const d = rhDefault(fg, opts);
          opts.forEach(rhShort);
          if (d >= 0) rhEvent(fg, nameOf(me) + ': ' + opts[d].t);
        }
      });
    jobs.push(() => {
      const b = document.getElementById('rhdk');
      if (b && document.activeElement === document.body) {
        b.focus({ preventScroll: true });
        b.blur();
      }
    });
    /*
     * the first sound of a page builds the audio context (measured 116 ms at 4x inside the first draw
     * in solo practice) and the first oscillator (27 ms): build them here, silent, nothing is
     * connected or started
     */
    jobs.push(() => {
      if (GN_SND.muted) return;
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      const A = window.__gnAC || (window.__gnAC = new C());
      A.createGain();
      A.createOscillator();
    });
    jobs.push(() => {
      const A = window.__gnAC;
      if (!A || GN_SND.muted) return;
      A.createBufferSource();
      A.createBiquadFilter();
      A.createBuffer(1, 256, A.sampleRate);
    });
    jobs.push(rhPaintWarm);
    jobs.push(() => {
      const m = document.getElementById('modal');
      if (!m || !m.hidden || ui.modal) return;
      const keep = m.style.cssText;
      m.style.cssText = 'opacity:.012;pointer-events:none';
      m.setAttribute('aria-hidden', 'true');
      m.classList.add('gnkeep');
      ui.modal = 'rules-race';
      try {
        renderModal();
      } catch (e) {
        report(e);
      }
      ui.modal = null;
      rhNF(() =>
        rhNF(() => {
          m.style.cssText = keep;
          m.removeAttribute('aria-hidden');
          m.classList.remove('gnkeep');
          if (!ui.modal) {
            m.hidden = true;
            m.innerHTML = '';
          }
        }),
      );
    });
    const step = () => {
      if (!jobs.length) return;
      if (RH_MOVE.run || drag || route.screen !== 'game') {
        setTimeout(step, 400);
        return;
      }
      try {
        jobs.shift()();
      } catch (e) {
        report(e);
      }
      setTimeout(step, 35);
    };
    setTimeout(step, 450);
  } catch (e) {
    report(e);
  }
}
/*
 * first-use drawing cost (measured: the first card flip, the first bump label and the first Home
 * sparkle of a page each cost one 50-100 ms frame, later ones 17 ms): draw each effect once at 1.2%
 * opacity while the game is idle after opening
 */
function rhPaintWarm() {
  const pile = document.querySelector('#view .rhpile'),
    fx = document.querySelector('#view .raceb .rhfx');
  if (!pile) return;
  const mkEl = h => {
      const t = document.createElement('template');
      t.innerHTML = h;
      return t.content.firstChild;
    },
    els = [];
  els.push(
    pile.appendChild(
      mkEl(
        rhCardHtml(12, '').replace(
          '<div class="rhcard "><div class="rhin">',
          '<div class="gnkeep" aria-hidden="true" style="position:absolute;inset:0;opacity:.012;pointer-events:none"><div class="rhin" style="position:absolute;inset:0;transform-style:preserve-3d;animation:rhflip .4s cubic-bezier(.2,.8,.2,1) both">',
        ),
      ),
    ),
  );
  if (fx)
    els.push(
      fx.appendChild(
        mkEl(
          '<div class="gnkeep" aria-hidden="true" style="position:absolute;inset:0;opacity:.012;pointer-events:none"><div class="rhban bump"><span>SORRY!</span></div></div>',
        ),
      ),
    );
  const r = pile.getBoundingClientRect(),
    x = (r.left + r.width / 2).toFixed(0),
    y = (r.top + r.height / 2).toFixed(0);
  els.push(
    document.body.appendChild(
      mkEl(
        `<div aria-hidden="true" style="position:fixed;left:0;top:0;opacity:.012;pointer-events:none"><i class="gnspk" style="left:${x}px;top:${y}px;--dx:16px;--dy:-14px;--c:#FFD60A"></i><i class="gnspk" style="left:${x}px;top:${y}px;--dx:-15px;--dy:12px;--c:#fff"></i></div>`,
      ),
    ),
  );
  setTimeout(
    () =>
      els.forEach(e => {
        try {
          e.remove();
        } catch (e) {
          report(e);
        }
      }),
    800,
  );
}
G.race = {
  morph: true,
  resume: true,
  ['mpr' + 'ep'](t, v) {
    const b = t.querySelector('.bar.gbar'),
      lb = v.querySelector(':scope>.bar.gbar');
    if (b && lb && lb.className !== b.className) b.className = lb.className;
  },
  title: 'Sorry!',
  busy: () => !!RH_MOVE.run,
  blurb: 'The classic card-driven race. Bump them back to Start.',
  modal() {
    return `<h2>New Sorry!</h2><p class="sub">Draw a card, move a pawn, get all four home. ${nm('p1')} is pink, ${nm('p2')} is blue.</p>${startRow('race')}`;
  },
  async start() {
    await create(
      base('race', {
        pawns: { p1: [-1, -1, -1, -1], p2: [-1, -1, -1, -1] },
        deck: rhDeck(),
        card: null,
        turn: me,
        msg: '',
        red: me,
      }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => {
    const h = g.pawns[me].filter(v => v === 105).length,
      m = rhClean(g.msg || '');
    if (g.status === 'active' && g.msg && g.turn === me && g.card == null && !m.startsWith(nameOf(me)))
      return rhEvent(g, m) + ` · ${h}/4 home`;
    return `You have ${h} of 4 home`;
  },
  view(g) {
    const can = g.status === 'active' && g.turn === me,
      deck = g.deck || [];
    const sk = `${g.turn}|${g.card}|${deck.length}|${g.status}`;
    if (ui.g.rhSK !== sk) {
      const fresh = ui.g.rhSK == null;
      ui.g.rhSK = sk;
      ui.g.rhSel = null;
      ui.g.rhFirst = null;
      ui.g.rhList = false;
      ui.g.rhSplit = null;
      ui.g.rhCyc = null;
      if (fresh && can)
        try {
          const sv = JSON.parse(sessionStorage.getItem('gn-rh-ui') || 'null'),
            ok = v => v == null || (Number.isInteger(v) && v >= 0 && v < 4);
          if (sv && sv.id === g.id && sv.me === me && sv.sk === sk && ok(sv.sel) && ok(sv.first)) {
            ui.g.rhSel = sv.sel;
            ui.g.rhFirst = sv.first;
            ui.g.rhSplit = [4, 5, 6, 7].includes(sv.split) ? sv.split : null;
            ui.g.rhCyc = Number.isInteger(sv.cyc) ? sv.cyc : null;
          }
        } catch (e) {
          report(e);
        }
    }
    const opts =
      can && g.card != null
        ? rhOptions(
            Object.assign({}, g, {
              pawns: { [rhSeat(g, me)]: g.pawns[me], [rhSeat(g, other(me))]: g.pawns[other(me)] },
            }),
            rhSeat(g, me),
          )
        : [];
    ui.g.rhOpts = opts;
    let splits = [];
    if (can && g.card === 7) {
      if (opts.some(o => o.moves && o.moves.length === 1)) splits.push(7);
      [4, 5, 6].forEach(k => {
        if (opts.some(o => o.parts && o.parts.length === 2 && o.parts.includes(k))) splits.push(k);
      });
      if (ui.g.rhSplit == null && splits.length) ui.g.rhSplit = splits[0];
    }
    const dead = can && g.card != null && !opts.some(o => !o.skip);
    ui.g.rhDead = dead ? sk : null;
    const U = can && g.card != null && !dead ? rhUI(g, opts) : { hits: [], marks: [], ring: new Set(), prompt: '' };
    const def = can && g.card != null && !dead ? rhDefault(g, opts) : -1;
    const pk = new Set();
    if (def >= 0) {
      const o = opts[def];
      (o.swap ? [o.swap[0]] : (o.moves || []).map(m => m[0])).forEach(i => pk.add(i));
      if (!U.marks.some(m => m.oi === def)) {
        if (o.swap) {
          if (ui.g.rhCyc === def) {
            const [x, y] = rhPos(g, other(me), g.pawns[other(me)][o.swap[1]], o.swap[1]);
            U.marks.push({ x, y, oi: def, tag: 'swap', hot: 1, def: 1 });
          }
        } else if (o.moves && o.moves.length === 1) {
          const [x, y] = rhPos(g, me, o.moves[0][1], o.moves[0][0]);
          U.marks.push({ x, y, oi: def, tag: o.tag || '', hot: o.tag === 'bump', def: 1 });
        } else if (o.moves && o.moves.length === 2 && ui.g.rhCyc === def)
          o.moves.forEach((m, q) => {
            const [x, y] = rhPos(g, me, m[1], m[0]);
            U.marks.push({ x, y, oi: def, tag: '+' + o.parts[q], def: 1 });
          });
      }
    }
    const pawnG = p =>
      g.pawns[p]
        .map((v, i) => {
          const [x, y] = rhPos(g, p, v, i),
            mv = p === me && U.ring.has(i);
          const small = v < 0 || v === 105;
          return `<g class="rpw${mv ? ' mv' : ''}${mv && pk.has(i) ? ' pk' : ''}" id="rhp-${p}-${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="${mv ? 'rhring' : 'rhr0'}" cy="1" r="12"${mv ? '' : ' display="none"'}/><g class="rhsc" transform="${small ? 'scale(.72)' : ''}"><g class="rhsq">${rhPawnSvg(PCOL[p])}</g></g></g>`;
        })
        .join('');
    const order = [other(me), me];
    const marks = U.marks
      .map(
        m =>
          `<g class="rhmk${m.hot ? ' hot' : ''}${m.def ? ' def' : ''}" transform="translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})"><circle r="9.4" class="rhmkc"/>${m.tag && 0 ? `<g transform="translate(0 -15)"><rect x="-10" y="-5.6" width="20" height="10" rx="5" fill="#111114"/><text y="2.2" text-anchor="middle" font-size="6.6" font-weight="900" fill="#FFD60A" font-family="Nunito,Arial,sans-serif">${esc(m.tag)}</text></g>` : ''}</g>`,
      )
      .join('');
    const tgP = [],
      tags = U.marks
        .filter(m => m.tag)
        .map(m => {
          const w = Math.max(22, m.tag.length * 6.4 + 9),
            tx = Math.min(319 - w / 2, Math.max(1 + w / 2, m.x));
          let up = m.y - (m.hot ? 27 : 20),
            ty = up < 9 ? m.y + 20 : up,
            dir = up < 9 ? 1 : -1,
            n = 0;
          while (n++ < 4 && tgP.some(q => Math.abs(q[0] - tx) < (q[2] + w) / 2 + 1 && Math.abs(q[1] - ty) < 16))
            ty += dir * 16;
          tgP.push([tx, ty, w]);
          return `<g class="rhtg" transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)})"><rect x="${(-w / 2).toFixed(1)}" y="-7.6" width="${w.toFixed(1)}" height="15.2" rx="7.6" fill="#111114"/><text y="3.7" text-anchor="middle" font-size="10.6" font-weight="900" fill="#FFD60A" font-family="Nunito,Arial,sans-serif">${esc(m.tag)}</text></g>`;
        })
        .join('');
    const hits = [
      ...U.hits.map(h => {
        const [x, y] = rhPos(g, me, g.pawns[me][h.i], h.i);
        return `<circle class="rhhit" cx="${x.toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="${ui.rhHR || '19.5'}" data-act="${h.act || 'race-move'}" ${h.oi != null && !h.act ? `data-o="${h.oi}"` : ''} data-i="${h.i}" aria-label="Your pawn"/>`;
      }),
      ...U.marks
        .filter(m => m.oi != null && !m.def)
        .map(
          m =>
            `<circle class="rhhit" cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="${ui.rhHR || '19.5'}" data-act="race-move" data-o="${m.oi}"/>`,
        ),
    ].join('');
    const svg = `<svg viewBox="0 0 320 320" role="img" aria-label="Sorry! board"><defs><radialGradient id="rhPg" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient></defs>${(window['gnMk' + 'X'] || ((k, h) => h))('rhst', rhStatic(g))}
      <g class="rhmks">${marks}</g>${order.map(pawnG).join('')}<g class="rhtgs" style="pointer-events:none">${tags}</g><text visibility="hidden" x="160" y="160" text-anchor="middle" font-size="10.6" font-weight="900" font-family="Nunito,Arial,sans-serif" aria-hidden="true">+0123456789 −1 swap bump</text><g class="rhhits">${hits}</g><g class="rhfxg" style="pointer-events:none"></g></svg>`;
    const ck = g.card == null ? null : deck.length + ':' + g.card,
      flip0 = ck && ck !== ui.g.rhCK;
    if (ck) ui.g.rhCK = ck;
    if (flip0) {
      ui.g.rhFK = ck;
      ui.g.rhFT = performance.now();
    }
    const flip = !!ck && ui.g.rhFK === ck && performance.now() - ui.g.rhFT < 450;
    const shown = g.card != null ? g.card : g.last != null ? g.last : null;
    const drawable = can && g.card == null;
    const center = `<div class="rhcenter"><button id="rhdk" class="rhdeck${drawable ? ' live' : ''}" ${drawable ? 'data-act="race-draw" aria-label="Draw a card"' : 'tabindex="-1" aria-hidden="true"'}><span class="rhcnt">${deck.length}</span>${drawable ? '<span class="rhtap">TAP</span>' : ''}</button>
      <div class="rhpile"><div class="rhwarm" aria-hidden="true"><div class="rhface"><div class="rharc"><b>0123456789</b><b class="rhsor">Sorry!</b></div><div class="rhact">MOVE +−</div><div class="rhsub">or start a pawn. Draw again backward split it in two back swap places from Start, take their pawn’s place</div></div></div>${shown != null ? rhCardHtml(shown, (flip ? 'flip' : '') + (g.card == null ? ' old' : '')).replace('<div class="rhcard', '<div id="rhc-' + (ck ? ck.replace(':', '-') : deck.length + '-' + shown) + '" class="rhcard') : ''}</div></div>`;
    const board = `<div class="raceb">${svg}${center}<div class="rhfx" aria-hidden="true"></div><div class="rhwarm rhwarm2" aria-hidden="true"><div class="rhban bump"><span>SORRY!</span></div><div class="rhban swap"><span>SWAP!</span></div></div></div>`;
    const sent = !can && ui.g.rhSent && (ui.g.rhSentHold || Date.now() - ui.g.rhSent < 900);
    let cap;
    if (g.status === 'done')
      cap = g.winner === me ? '<span class="rhcap won">You won!</span>' : '<span class="rhcap lost">You lost</span>';
    else
      cap = can
        ? `<span class="rhcap go">${g.card == null ? (ui.g.rhAgain ? 'Draw again' : 'Your turn: draw') : dead ? 'No move' : g.card === 7 && ui.g.rhSplit && ui.g.rhSplit !== 7 ? (ui.g.rhFirst == null ? 'Who moves ' + ui.g.rhSplit + '?' : 'Now who moves ' + (7 - ui.g.rhSplit) + '?') : ui.g.rhSel != null ? 'Tap a spot' : 'Tap a pawn'}</span>`
        : sent
          ? '<span class="rhcap sent">Sent</span>'
          : `<span class="rhcap">${nm(g.turn)}’s turn</span>`;
    const mk = window['gnMk' + 'X'] || ((k, h) => h);
    const hsp =
      can && g.card != null && !dead && splits.length > 1 && !ui.rhFloat
        ? `<div class="rhsplit rhsphud">${splits.map(k => `<button class="opt" data-act="race-split" data-k="${k}" aria-pressed="${ui.g.rhSplit === k}">${k === 7 ? 'Move 7' : k + '+' + (7 - k)}</button>`).join('')}</div>`
        : '';
    const top = `<div class="rhhud">${mk('rhavm', rhAv(g, me))}${hsp ? cap.replace('class="rhcap', 'class="rhcapx rhcap') + hsp : cap}${mk('rhavo', rhAv(g, other(me)))}</div>`;
    const msg = `<span class="rhmsg">${g.msg ? `${can && !rhClean(g.msg).startsWith(nameOf(me)) ? '<b>' + esc(rhEvent(g, rhClean(g.msg))) + '.</b> ' : ''}${can ? '' : esc(rhEvent(g, rhClean(g.msg)))}` : can ? '' : 'Their turn'}</span>`;
    let bar = '';
    if (g.status === 'done') bar = doneRow(g);
    else if (!can) bar = `<div class="actionbar rhbar">${msg}</div>`;
    else if (g.card == null)
      bar = `<div class="actionbar rhbar">${msg}<button id="rhgo" class="btn rhgo" data-act="race-draw">Draw</button></div>`;
    else if (dead) {
      const skip = opts.findIndex(o => o.skip);
      bar = `<div class="actionbar rhbar"><span class="rhmsg rhdead">${esc(rhDeadMsg(g.card))}</span><button class="btn ghost rhsm" ${skip >= 0 ? `data-act="race-move" data-o="${skip}"` : 'data-act="race-pass"'}>${g.card === 11 ? 'Skip 11' : 'Pass'}</button></div>`;
    } else {
      const sel = ui.g.rhSel != null || ui.g.rhFirst != null,
        skip = opts.findIndex(o => o.skip);
      const chips =
        splits.length > 1
          ? `<div class="rhsplit">${splits.map(k => `<button class="opt" data-act="race-split" data-k="${k}" aria-pressed="${ui.g.rhSplit === k}">${k === 7 ? 'Move 7' : k + '+' + (7 - k)}</button>`).join('')}</div>`
          : '';
      bar = `${ui.rhFloat ? chips : ''}<div class="actionbar rhbar"><span class="rhmsg">${hsp && /moves/.test(U.prompt || '') ? esc(U.prompt) : ''}</span>${sel ? '<button class="btn ghost rhsm" data-act="race-back">Back</button>' : ''}${skip >= 0 ? `<button class="rhskip" data-act="race-move" data-o="${skip}">Skip</button>` : ''}${sel || opts.filter(o => !o.skip).length < 2 ? '' : '<button class="btn ghost rhsm" data-act="race-list">Other move</button>'}${def >= 0 ? `<button id="rhgo" class="btn rhgo" data-act="race-move" data-o="${def}">${esc(ui.g.rhSplit && ui.g.rhSplit !== 7 && opts[def].parts && opts[def].parts.length === 2 ? 'Split ' + ui.g.rhSplit + '+' + (7 - ui.g.rhSplit) : rhShort(opts[def]))}</button>` : ''}</div>`;
    }
    const list = '';
    return `${head('Sorry!')}${mk('rhsc', `<div class="rhscene" data-n="${ui.g.rhN || 0}">${top}<div class="rhmid bzfree${ui.rhMC ? ' ' + ui.rhMC : ''}">${board}</div><div class="rhdock${ui.rhFloat ? ' rhfloat' : ''}">${bar}</div></div>`)}${list}`;
  },
  after(g) {
    const v = document.getElementById('view'),
      sc = document.querySelector('#view .rhscene');
    if (!sc) return;
    const fk = ui.vpKey || vpKey();
    if (!sc._ft) sc._ft = performance.now();
    const fit = sc._fk !== fk || performance.now() - sc._ft < 1500 || !v.style.height;
    if (fit) {
      const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
        top = v.getBoundingClientRect().top + (window.scrollY || 0),
        hh = Math.max(300, Math.floor(vh - top - 10)) + 'px';
      if (v.style.height !== hh) v.style.height = hh;
    }
    const mid = sc.querySelector('.rhmid'),
      bd = sc.querySelector('.raceb');
    if (fit && mid && bd) {
      sc._fk = fk;
      const r = mid.getBoundingClientRect(),
        W = r.width,
        H = r.height,
        S = Math.max(12, Math.ceil((23 - W / 32) / 0.9375)),
        FR = 8,
        LEDGE = 64,
        band = H - (W - 2 * S) >= FR + LEDGE + 8;
      const bw = Math.max(200, Math.floor(band ? W - 2 * S : Math.min(W - 2 * S, H - 2 * FR))),
        th = FR + bw + (band ? LEDGE : FR),
        tt = Math.max(0, (H - th) / 2),
        bx = (W - bw) / 2,
        px = v => v.toFixed(1) + 'px',
        set = (e, k, v) => {
          if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v);
        };
      if (bd.style.width !== bw + 'px') bd.style.width = bw + 'px';
      if (bd.style.marginTop !== px(tt + FR)) bd.style.marginTop = px(tt + FR);
      if (mid.style.alignItems !== 'flex-start') mid.style.alignItems = 'flex-start';
      set(mid, '--tl', px(bx - FR));
      set(mid, '--tt', px(tt));
      set(mid, '--tw', px(bw + 2 * FR));
      set(mid, '--th', px(th));
      set(mid, '--bzb', px(H - (tt + th) + 8));
      set(mid, '--bzr', px(bx - FR + 10));
      set(sc, '--chb', px(H - (tt + th) + 12));
      set(sc, '--chl', px(bx - FR + 10));
      const mc = band ? 'bzrow' : 'bznone';
      if (!mid.classList.contains(mc)) {
        mid.classList.remove('bzrow', 'bzcol', 'bznone');
        mid.classList.add(mc);
      }
      ui.rhMC = mc;
      sc._bw = bw;
      const chips = sc.querySelector('.rhsplit');
      if (band !== !!ui.rhFloat) {
        ui.rhFloat = band;
        if (chips)
          setTimeout(() => {
            if (!drag) render();
          }, 0);
      }
    }
    if (bd) {
      const bw = sc._bw || bd.getBoundingClientRect().width || 360,
        R = Math.max(19.5, Math.min(25, 7250 / bw)).toFixed(1);
      ui.rhHR = R;
      sc.querySelectorAll('.rhhit').forEach(c => {
        if (c.getAttribute('r') !== R) c.setAttribute('r', R);
      });
      const sv = bd.querySelector('svg');
      if (sv && !sv._nr) {
        sv._nr = 1;
        sv.addEventListener(
          'click',
          e => {
            if (e._rh || !e.target.classList || !e.target.classList.contains('rhhit')) return;
            let best = e.target,
              bd2 = 1e9;
            sv.querySelectorAll('.rhhit').forEach(c => {
              const b = c.getBoundingClientRect(),
                d = Math.hypot(b.left + b.width / 2 - e.clientX, b.top + b.height / 2 - e.clientY);
              if (d < bd2 - 0.5) {
                bd2 = d;
                best = c;
              }
            });
            if (best !== e.target) {
              e.stopPropagation();
              e.preventDefault();
              const ev = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                clientX: e.clientX,
                clientY: e.clientY,
              });
              ev._rh = 1;
              best.dispatchEvent(ev);
            }
          },
          true,
        );
      }
    }
    if (bd && !bd._no) {
      bd._no = 1;
      bd.addEventListener('click', e => {
        const g2 = cur(),
          t = e.target;
        if (!g2 || g2.type !== 'race' || g2.status !== 'active' || RH_MOVE.run || !t.closest || t.closest('[data-act]'))
          return;
        const pw = t.closest('.rpw'),
          dk = t.closest('.rhcenter');
        if (!pw && !dk) return;
        const sc2 = bd.closest('.rhscene'),
          my = g2.turn === me;
        let tg = sc2 && sc2.querySelector('.rhcap'),
          kf = [{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }];
        if (my && g2.card == null) {
          tg = bd.querySelector('.rhdeck');
          kf = [{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }];
        } else if (my && pw && pw.id.indexOf('rhp-' + me + '-') === 0 && !pw.classList.contains('mv')) {
          tg = pw.querySelector('.rhsq');
          kf = [0, -1.7, 1.7, -1, 0].map(x => ({ transform: `translateX(${x}px) scale(1.18)` }));
        }
        try {
          gnFx('tok', { pitch: 0.6, vol: 0.45 });
        } catch (e) {
          report(e);
        }
        try {
          if (tg && tg.animate && !GN_RM) tg.animate(kf, { duration: 240, easing: 'ease-out' });
        } catch (e) {
          report(e);
        }
      });
    }
    if (bd && !bd._dz) {
      bd._dz = 1;
      bd.addEventListener('dblclick', e => {
        if (
          performance.now() - (ui.g.rhActT || 0) < 700 ||
          (e.target.closest && e.target.closest('[data-act],.rhcenter'))
        )
          e.stopPropagation();
      });
    }
    if (sc.querySelector('.rhpile .rhcard.flip') && ui.g.rhFlipS !== ui.g.rhCK) {
      ui.g.rhFlipS = ui.g.rhCK;
      try {
        gnFx('thwip');
        setTimeout(() => {
          try {
            gnFx('tok', { pitch: 1.5, vol: 0.5 });
          } catch (e) {
            report(e);
          }
        }, 400);
      } catch (e) {
        report(e);
      }
    }
    try {
      const k = JSON.stringify({
        id: g.id,
        me,
        sk: ui.g.rhSK,
        sel: ui.g.rhSel == null ? null : ui.g.rhSel,
        first: ui.g.rhFirst == null ? null : ui.g.rhFirst,
        split: ui.g.rhSplit || null,
        cyc: ui.g.rhCyc == null ? null : ui.g.rhCyc,
      });
      if (ui.rhUiS !== k) {
        ui.rhUiS = k;
        sessionStorage.setItem('gn-rh-ui', k);
      }
    } catch (e) {
      report(e);
    }
    try {
      rhFaceWarm(g);
    } catch (e) {
      report(e);
    }
    try {
      rhWarm(g);
    } catch (e) {
      report(e);
    }
    if (!ui.g.rhDead) ui.g.rhAutoK = null;
    if (ui.g.rhDead && g.status === 'active' && g.turn === me && g.card != null) {
      const k = ui.g.rhDead;
      if (ui.g.rhAutoK !== k) {
        ui.g.rhAutoK = k;
        setTimeout(() => {
          try {
            gnFx('thunk');
          } catch (e) {
            report(e);
          }
        }, 540);
        setTimeout(() => {
          const g2 = cur();
          if (!g2 || g2.id !== g.id || ui.g.rhDead !== k || g2.turn !== me) return;
          const b = document.querySelector('.rhbar [data-act=race-move],.rhbar [data-act=race-pass]');
          if (b) b.click();
        }, 1100);
      }
    }
    const now0 = { id: g.id, p1: [...g.pawns.p1], p2: [...g.pawns.p2] };
    let seen = ui.g.rhSeen;
    if (!seen) {
      const sn = rhSnapGet(g);
      if (sn && sn.id === g.id) seen = sn;
    }
    ui.g.rhSeen = now0;
    rhSnapSet(g);
    if (!seen || seen.id !== g.id || RH_MOVE.run) {
      if (!RH_MOVE.run && ui.g.rhSentHold) {
        ui.g.rhSentHold = 0;
        ui.g.rhSent = Date.now();
        setTimeout(() => {
          const gg = cur();
          if (gg && gg.id === g.id && !drag) render();
        }, 950);
      }
      return;
    }
    const movers = [],
      bumped = [];
    P.forEach(p =>
      g.pawns[p].forEach((b, i) => {
        const a = seen[p][i];
        if (a === b) return;
        (b === -1 ? bumped : movers).push({ p, i, a, b });
      }),
    );
    const settle = () => {
      if (ui.g.rhSentHold) {
        ui.g.rhSentHold = 0;
        ui.g.rhSent = Date.now();
        setTimeout(() => {
          const gg = cur();
          if (gg && gg.id === g.id && !drag) render();
        }, 950);
      }
    };
    if (!movers.length && !bumped.length) {
      settle();
      return;
    }
    if (movers.length === 2 && movers[0].p === movers[1].p && movers[0].b === movers[1].a) movers.reverse();
    rhAnimate(g, movers, bumped, settle);
  },
  async act(a, t, g) {
    if (a === 'race-start' || a === 'race-again') return this.start();
    ui.g.rhActT = performance.now();
    try {
      const ae = document.activeElement;
      if (ae && ae !== document.body && ae.blur && ae.closest && ae.closest('#view')) ae.blur();
    } catch (e) {
      report(e);
    }
    if (g && g.turn === me && g.status === 'active' && RH_MOVE.run && a === 'race-draw' && g.card == null) {
      ui.g.rhQ = g.id;
      try {
        gnFx('tick');
      } catch (e) {
        report(e);
      }
      return;
    }
    if (!g || g.turn !== me || g.status !== 'active' || RH_MOVE.run) return;
    const side = me === rhRed(g) ? 'p1' : 'p2',
      oside = side === 'p1' ? 'p2' : 'p1';
    if (a === 'race-pawn') {
      ui.g.rhCyc = null;
      ui.g.rhSel = +t.dataset.i;
      rhQuick();
      rhNF(() => {
        try {
          gnFx('plip');
        } catch (e) {
          report(e);
        }
      });
      return;
    }
    if (a === 'race-pick') {
      ui.g.rhCyc = null;
      ui.g.rhFirst = +t.dataset.i;
      rhQuick();
      rhNF(() => {
        try {
          gnFx('plip', { pitch: 1.15 });
        } catch (e) {
          report(e);
        }
      });
      return;
    }
    if (a === 'race-split') {
      ui.g.rhCyc = null;
      ui.g.rhSplit = +t.dataset.k;
      ui.g.rhFirst = null;
      ui.g.rhSel = null;
      rhQuick();
      rhNF(() => {
        try {
          gnFx('tok', { pitch: 1.2 });
        } catch (e) {
          report(e);
        }
      });
      return;
    }
    if (a === 'race-back') {
      ui.g.rhCyc = null;
      if (ui.g.rhFirst != null) ui.g.rhFirst = null;
      else ui.g.rhSel = null;
      rhQuick();
      rhNF(() => {
        try {
          gnFx('tok', { pitch: 0.8 });
        } catch (e) {
          report(e);
        }
      });
      return;
    }
    if (a === 'race-list') {
      const O = ui.g.rhOpts || [],
        real = O.map((o, i) => i).filter(i => !O[i].skip);
      if (real.length < 2) return;
      const nx = real[(real.indexOf(rhDefault(g, O)) + 1) % real.length],
        o = O[nx];
      ui.g.rhCyc = nx;
      ui.g.rhSel = null;
      ui.g.rhFirst = null;
      if (g.card === 7) ui.g.rhSplit = o.moves && o.moves.length === 2 ? Math.max(o.parts[0], o.parts[1]) : 7;
      rhQuick();
      rhNF(() => {
        try {
          gnFx('tok', { pitch: 1.1 });
        } catch (e) {
          report(e);
        }
      });
      return;
    }
    if (a === 'race-draw' && g.card == null) {
      let deck = [...(g.deck || [])];
      if (!deck.length) deck = rhDeck();
      const rhMs = rhLucky(g, deck);
      const c = deck.shift();
      ui.g.rhAgain = false;
      let now0 = false;
      try {
        now0 = rhCardNow(deck.length, c);
      } catch (e) {
        report(e);
      }
      if (now0) {
        const hold = !drag,
          nf = () =>
            new Promise(r => {
              let d = 0;
              const go = () => {
                if (!d) {
                  d = 1;
                  r();
                }
              };
              requestAnimationFrame(() => setTimeout(go, 0));
              setTimeout(go, 120);
            });
        if (hold) drag = { rh: 1 };
        await nf();
        try {
          navigator.vibrate && navigator.vibrate(8);
        } catch (e) {
          report(e);
        }
        if (!RH_WARMED || RH_WARMED < 2) {
          RH_WARMED = 2;
          await nf();
        }
        try {
          rhCardSnd();
        } catch (e) {
          report(e);
        }
        await nf();
        if (hold && drag && drag.rh) drag = null;
      } else {
        try {
          navigator.vibrate && navigator.vibrate(8);
        } catch (e) {
          report(e);
        }
      }
      await upd(g, { deck, card: c, ms: rhMs, msg: `${nameOf(me)} drew ${rhCardName(c)}` });
      return;
    }
    const finish = async (pw, msg, fxv) => {
      const again = g.card === 2;
      const patch = { card: null, msg, last: g.card };
      const mapBack = { [me]: pw[side], [other(me)]: pw[oside] };
      patch.pawns = {
        p1: me === 'p1' ? mapBack[me] : mapBack[other(me)],
        p2: me === 'p2' ? mapBack[me] : mapBack[other(me)],
      };
      if (pw[side].every(v => v === 105)) {
        patch.status = 'done';
        patch.winner = me;
      } else patch.turn = again ? me : other(me);
      if (again && !patch.status) {
        patch.msg = msg + '. Drew a 2, goes again';
        ui.g.rhAgain = true;
      }
      if (!again && !patch.status) {
        ui.g.rhSent = Date.now();
        ui.g.rhSentHold = 1;
      }
      const pr = store.update(g.id, patch);
      rhNF(() => {
        try {
          gnSfx('tap');
        } catch (e) {
          report(e);
        }
        if (fxv)
          try {
            navigator.vibrate && navigator.vibrate(fxv);
          } catch (e) {
            report(e);
          }
      });
      await pr;
    };
    const toSide = () => ({ [side]: [...g.pawns[me]], [oside]: [...g.pawns[other(me)]] });
    if (a === 'race-pass') {
      await finish(toSide(), `${nameOf(me)} had no move`);
      return;
    }
    if (a === 'race-move') {
      const o = (ui.g.rhOpts || [])[+t.dataset.o];
      if (!o) return;
      let pw = toSide();
      let notes = [];
      if (o.swap) {
        const [i, j] = o.swap,
          mv = pw[side][i],
          ov = pw[oside][j];
        pw[oside][j] = mv;
        const r = rhApply(pw, side, i, ov);
        pw = r.pw;
        notes = r.notes;
        pw[oside][j] = pw[oside][j] === ov ? mv : pw[oside][j];
      } else
        for (const [i, d] of o.moves) {
          const r = rhApply(pw, side, i, d);
          pw = r.pw;
          notes.push(...r.notes);
        }
      let msg = `${nameOf(me)}: ${o.t}`;
      if (notes.includes('slide')) msg += ', slid!';
      if (notes.includes('bump') || notes.includes(oside)) msg += ' Bumped back to Start!';
      ui.g.rhSel = null;
      ui.g.rhFirst = null;
      ui.g.rhList = false;
      ui.g.rhCyc = null;
      await finish(pw, msg, notes.length ? [20, 30, 20] : 10);
    }
  },
};
/* pawn motion: time-based (elapsed ms, dt clamped to 50ms), one thing at a time, renders deferred while it runs */
function rhAnimate(g, movers, bumped, settle) {
  const el = (p, i) => document.getElementById(`rhp-${p}-${i}`);
  const place = (e, x, y, h = 0, sx = 1, sy = 1) => {
    if (!e) return;
    e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const q = e.querySelector('.rhsq');
    if (q)
      q.style.transform =
        sx === 1 && sy === 1 && !h
          ? ''
          : `translate(0px,${(-h).toFixed(2)}px) scale(1.18) translate(0px,5px) scale(${sx.toFixed(3)},${sy.toFixed(3)}) translate(0px,-5px)`;
  };
  const segs = (m, sw) => {
    const seat = rhSeat(g, m.p),
      xy = v => rhPos(g, m.p, v, m.i),
      out = [];
    if (sw) return [{ f: xy(m.a), t: xy(m.b), d: 900, h: 18, k: 'arc' }];
    if (m.a === -1) return [{ f: xy(m.a), t: xy(m.b), d: 420, h: 14, k: 'arc' }];
    const chain = (step, max) => {
      for (let k = 1; k <= max; k++) {
        const f = step(k);
        if (f == null) continue;
        let sl = null;
        if (f >= 0 && f < 60) sl = RH_SLIDES.find(s => s[1] === f && s[0] !== RH_SIDE[seat]);
        if (f === m.b || (sl && sl[2] === m.b)) {
          let prev = m.a;
          for (let j = 1; j <= k; j++) {
            const v = step(j);
            out.push({ f: xy(prev), t: xy(v), d: Math.max(72, Math.min(120, 900 / k)), h: 4.2, k: 'step' });
            prev = v;
          }
          if (sl && f !== m.b) {
            out.push({ f: xy(f), t: xy(m.b), d: 110 * (sl[2] - sl[1]), h: 0, k: 'glide' });
          }
          return true;
        }
      }
      return false;
    };
    if (chain(k => rhFwd(seat, m.a, k), 13) || chain(k => rhBack(seat, m.a, k), 4)) return out;
    return [{ f: xy(m.a), t: xy(m.b), d: 700, h: 16, k: 'arc' }];
  };
  const eo = u => 1 - (1 - u) * (1 - u),
    io = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  const run = (e, list, vEnd) =>
    new Promise(res => {
      if (!e || !list.length) return res();
      let si = 0,
        t = 0,
        last = performance.now();
      if (e && vEnd != null && !(vEnd < 0 || vEnd === 105)) scl(e, vEnd);
      const tick = now => {
        const r = RH_MOVE.run;
        if (!r || r.gid !== g.id || !e.isConnected || route.screen !== 'game') {
          place(e, list[list.length - 1].t[0], list[list.length - 1].t[1]);
          return res();
        }

        t += Math.min(50, Math.max(0, now - last)) * gnSpeed();
        last = now;
        const s = list[si];
        let u = Math.min(1, t / s.d);
        const [x0, y0] = s.f,
          [x1, y1] = s.t;
        let x,
          y,
          h = 0,
          sx = 1,
          sy = 1;
        if (s.k === 'glide') {
          const w = io(u);
          x = x0 + (x1 - x0) * w;
          y = y0 + (y1 - y0) * w;
        } else if (s.k === 'arc') {
          const w = io(u);
          x = x0 + (x1 - x0) * w;
          y = y0 + (y1 - y0) * w;
          h = Math.sin(u * Math.PI) * s.h;
          if (u > 0.86) {
            const q = (u - 0.86) / 0.14;
            sy = 1 - 0.12 * Math.sin(q * Math.PI);
            sx = 2 - sy;
          }
        } else {
          const w = eo(u);
          x = x0 + (x1 - x0) * w;
          y = y0 + (y1 - y0) * w;
          h = Math.sin(u * Math.PI) * s.h;
          if (s.k === 'step' && u > 0.82) {
            const q = (u - 0.82) / 0.18;
            sy = 1 - 0.1 * Math.sin(q * Math.PI);
            sx = 2 - sy;
          }
        }
        place(e, x, y, h, sx, sy);

        if (u >= 1) {
          try {
            gnFx(s.k === 'step' ? 'tick' : 'clack', { pitch: s.k === 'step' ? 1 + si * 0.04 : 1 });
          } catch (e) {
            report(e);
          }
          si++;
          t = 0;
          if (si >= list.length) {
            place(e, x1, y1);
            if (vEnd != null) scl(e, vEnd);
            if (vEnd === 105) rhHomeFx(e);
            return res();
          }
          if (list[si].k === 'glide')
            try {
              gnFx('whoosh');
            } catch (e) {
              report(e);
            }
        }
        requestAnimationFrame(tick);
      };
      place(e, list[0].f[0], list[0].f[1]);
      requestAnimationFrame(tick);
    });
  const scl = (e, v) => {
    const q = e && e.querySelector('.rhsc');
    if (q) q.setAttribute('transform', v < 0 || v === 105 ? 'scale(.72)' : '');
  };
  movers.forEach(m => {
    const [x, y] = rhPos(g, m.p, m.a, m.i);
    const e = el(m.p, m.i);
    place(e, x, y);
    scl(e, m.a);
  });
  bumped.forEach(m => {
    const [x, y] = rhPos(g, m.p, m.a, m.i);
    const e = el(m.p, m.i);
    place(e, x, y);
    scl(e, m.a);
  });
  const both = new Set(movers.map(m => m.p)).size > 1;
  const run0 = { gid: g.id };
  RH_MOVE.run = run0;
  if (!drag) drag = { rh: 1 };
  rhBusyUi(g, movers, 1);
  const fx = document.querySelector('.raceb .rhfx');
  (async () => {
    try {
      if (both) {
        if (fx) rhFx(fx, 'SWAP!', 'swap');
        await Promise.all(movers.map(m => run(el(m.p, m.i), segs(m, 1), m.b)));
      } else for (const m of movers) await run(el(m.p, m.i), segs(m), m.b);
      if (bumped.length && RH_MOVE.run === run0) {
        if (fx) rhFx(fx, 'SORRY!', 'bump');
        try {
          gnFx('boing');
          gnImpact('light');
        } catch (e) {
          report(e);
        }
        try {
          const hitp = new Set(bumped.map(m => m.p)),
            mp = movers.length ? movers[0].p : other(bumped[0].p);
          let dl = 60;
          hitp.forEach(q => {
            const d = dl;
            setTimeout(() => rhReact(q, 'ouch', 700 - d), d);
            dl += 50;
          });
          if (!hitp.has(mp)) setTimeout(() => rhReact(mp, 'cheer', 570), 190);
        } catch (e) {
          report(e);
        }
        try {
          navigator.vibrate && navigator.vibrate([25, 40, 25]);
        } catch (e) {
          report(e);
        }
        bumped.forEach(m => {
          const [x, y] = rhPos(g, m.p, m.a, m.i);
          place(el(m.p, m.i), x, y, 0, 1.3, 0.7);
        });
        await new Promise(r => setTimeout(r, 130));
        await Promise.all(
          bumped.map(m =>
            run(el(m.p, m.i), [{ f: rhPos(g, m.p, m.a, m.i), t: rhPos(g, m.p, -1, m.i), d: 560, h: 34, k: 'arc' }], -1),
          ),
        );
      }
    } catch (e) {
      console.error(e);
    }
    await new Promise(r => rhNF(r));
    if (performance.now() - RH_HF < 160) {
      await new Promise(r => rhNF(r));
      await new Promise(r => rhNF(r));
    }
    if (RH_MOVE.run === run0) {
      RH_MOVE.run = null;
      rhBusyUi(g, movers, 0);
    }
    const hold = ui.g.rhSentHold;
    if (hold) {
      ui.g.rhSentHold = 0;
      ui.g.rhSent = Date.now();
    }
    if (drag && drag.rh) {
      drag = null;
      ui.needRender = false;
      render();
    }
    rhQueued(g);
    if (hold)
      setTimeout(() => {
        const gg = cur();
        if (gg && gg.id === g.id && !drag) render();
      }, 950);
  })();
}
let RH_HOLD = 0,
  RH_HF = 0;
/*
 * a choice that only changes this phone's picture (select, split, back, other move) redraws the game
 * view alone, without the shell's per-render bookkeeping
 */
function rhQuick() {
  const g = cur(),
    v = document.getElementById('view'),
    T = G.race,
    M = window.gnMorph;
  if (drag) {
    ui.needRender = true;
    return;
  }
  if (!g || g.type !== 'race' || route.screen !== 'game' || !v || !M || !M.begin || v.__mg !== g.id) {
    render();
    return;
  }
  let h,
    ok = false;
  M.begin(true);
  try {
    h = T.view(g);
  } catch (e) {
    M.end(false);
    render();
    return;
  }
  try {
    M(v, h, t => {
      layoutGame(g, t);
      if (T['mpr' + 'ep']) T['mpr' + 'ep'](t, v);
    });
    ok = true;
  } catch (e) {
    report(e);
  }
  M.end(ok);
  if (!ok) {
    render();
    return;
  }
  T.after(g);
}
function rhNF(fn) {
  let d = 0;
  const go = () => {
      if (d) return;
      d = 1;
      try {
        fn();
      } catch (e) {
        report(e);
      }
    },
    mc = () => {
      try {
        const c = new MessageChannel();
        c.port1.onmessage = () => {
          c.port1.close();
          go();
        };
        c.port2.postMessage(0);
      } catch (_) {
        setTimeout(go, 0);
      }
    };
  if (document.hidden) mc();
  else {
    requestAnimationFrame(mc);
    setTimeout(go, 200);
  }
}
function rhBusyUi(g, movers, on) {
  ui.g.rhN = (ui.g.rhN || 0) + 1;
  const sc = document.querySelector('#view .rhscene');
  if (!sc) return;
  sc.classList.toggle('rhbusy', !!on);
  if (!on) return;
  const cap = sc.querySelector('.rhcap.go');
  if (cap && g.status === 'active' && g.turn === me && g.card == null && movers.some(m => m.p !== me))
    cap.textContent = nameOf(other(me)) + ' moved';
}
function rhQueued(g) {
  if (ui.g.rhQ !== g.id) return;
  ui.g.rhQ = null;
  const gg = cur();
  if (!gg || gg.id !== g.id || gg.status !== 'active' || gg.turn !== me || gg.card != null || RH_MOVE.run) return;
  const b = document.querySelector('#view [data-act=race-draw]');
  if (b) b.click();
}
/* HUD avatar reactions */
const RH_RT = {},
  RH_FACE = { k: null, f: {} };
/*
 * the mood faces are the same CH.mini drawings, kept as ready pictures: showing one is a single
 * element, not 50 new SVG nodes in the busiest frames of the game
 */
function rhFaceWarm(g) {
  if (RH_FACE.k === g.id) return;
  RH_FACE.k = g.id;
  RH_FACE.f = {};
  const jobs = [],
    W = [
      [0, 0, 1, 1, 0],
      [0.5, 0.3, 1.01, 0.99, 0],
      [1, 0, 1, 1, 0],
    ];
  /*
   * first use is slow (measured: the first reaction of a page cost a 50 ms frame, later ones 17):
   * each avatar layer moves 0.3 px once, and each mood picture is drawn once at 1.2% opacity
   */
  jobs.push(() => document.querySelectorAll('#view .rhav .rhpf').forEach(pf => rhTween(pf, W, 140)));
  for (const p of ['p1', 'p2'])
    for (const m of ['cheer', 'shocked', 'pout'])
      jobs.push(() => {
        const im = new Image();
        im.className = 'gnkeep rhmf';
        im.alt = '';
        im.decoding = 'async';
        im.src =
          'data:image/svg+xml;charset=utf-8,' +
          encodeURIComponent(CH.mini(p, m).replace('<svg ', '<svg width="132" height="132" '));
        RH_FACE.f[p + m] = im;
        const show = () => {
          try {
            if (RH_FACE.k !== g.id || im.parentNode || RH_MOVE.run) return;
            let w = document.getElementById('rhfw');
            if (!w) {
              w = document.createElement('div');
              w.id = 'rhfw';
              w.setAttribute('aria-hidden', 'true');
              document.body.appendChild(w);
            }
            w.appendChild(im);
            rhTween(w, W, 150);
            setTimeout(() => {
              if (im.parentNode === w) im.remove();
            }, 200);
          } catch (e) {
            report(e);
          }
        };
        if (im.decode) im.decode().then(show, () => {});
        else im.onload = show;
      });
  const step = () => {
    if (RH_FACE.k !== g.id || !jobs.length) return;
    if (RH_MOVE.run || drag || route.screen !== 'game') {
      setTimeout(step, 400);
      return;
    }
    try {
      jobs.shift()();
    } catch (e) {
      report(e);
    }
    setTimeout(step, 260);
  };
  setTimeout(step, 1500);
}
function rhFaceSet(pf, p, m) {
  const old = pf.querySelector(':scope>.rhmf');
  if (old) old.remove();
  const im = m && RH_FACE.f[p + m];
  if (im && im.complete && im.naturalWidth) pf.appendChild(im);
}
function rhReact(p, kind, md) {
  try {
    md = md || 0;
    if (p !== 'p1' && p !== 'p2') return;
    const sel = '#view .rhav.' + (p === me ? 'me' : 'opp') + ' .rhpf',
      pf = document.querySelector(sel),
      ch = pf && pf.querySelector('.chava'),
      g0 = cur();
    if (!pf || !g0 || g0.type !== 'race') return;
    /* a finished game already shows the win / lose faces: only the motion is added */
    if (ch && g0.status === 'active') {
      rhFaceSet(pf, p, kind === 'cheer' ? 'cheer' : kind === 'ouch' ? 'shocked' : 'pout');
      clearTimeout(RH_RT[p]);
      RH_RT[p] = setTimeout(() => {
        try {
          const p2 = document.querySelector(sel);
          if (p2) rhFaceSet(p2, p, '');
        } catch (e) {
          report(e);
        }
      }, 1300 + md);
    }
    if (GN_RM) return;
    const K =
      kind === 'cheer'
        ? [
            [0, 0, 1, 1, 0],
            [0.14, 2, 1.1, 0.88, 0],
            [0.46, -9, 0.96, 1.1, 0],
            [0.72, 1.5, 1.1, 0.9, 0],
            [0.86, -2.5, 1, 1.02, 0],
            [1, 0, 1, 1, 0],
          ]
        : kind === 'ouch'
          ? [
              [0, 0, 1, 1, 0],
              [0.1, 0, 1.06, 0.94, -4],
              [0.24, 0, 1, 1, 4],
              [0.38, 1, 1, 1, -3],
              [0.5, 2, 1, 0.97, 2],
              [0.68, 3.5, 0.95, 0.93, 0],
              [0.86, 3.5, 0.95, 0.93, 0],
              [1, 0, 1, 1, 0],
            ]
          : [
              [0, 0, 1, 1, 0],
              [0.45, 3.5, 0.95, 0.93, 0],
              [0.75, 3.5, 0.95, 0.93, 0],
              [1, 0, 1, 1, 0],
            ];
    const go = () => {
      const q = document.querySelector(sel);
      if (q) rhTween(q, K, kind === 'cheer' ? 640 : 900);
    };
    if (md) setTimeout(go, md);
    else go();
  } catch (e) {
    report(e);
  }
}
/*
 * eased, time-based (elapsed ms) keyframe motion written as a plain transform: no compositor layer
 * comes or goes, so nothing else on the screen is redrawn
 */
function rhTween(el, K, dur) {
  const t0 = performance.now(),
    ez = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  el.__rt = t0;
  const step = now => {
    if (el.__rt !== t0 || !el.isConnected) return;
    const u = Math.min(1, Math.max(0, (now - t0) / dur));
    let i = 1;
    while (i < K.length - 1 && K[i][0] < u) i++;
    const a = K[i - 1],
      b = K[i],
      w = ez(Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0] || 1)))),
      L = k => a[k] + (b[k] - a[k]) * w;
    el.style.transform =
      u >= 1 ? '' : `translate(${L(4).toFixed(2)}px,${L(1).toFixed(2)}px) scale(${L(2).toFixed(3)},${L(3).toFixed(3)})`;
    if (u < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function rhHomeFx(e) {
  try {
    const hp = (e.id || '').split('-')[1],
      gg = cur();
    setTimeout(() => rhReact(hp, 'cheer'), 70);
    if (gg && gg.type === 'race' && gg.status === 'done' && gg.winner === hp && gg.pawns[hp].every(v => v === 105))
      setTimeout(() => rhReact(other(hp), 'droop'), 120);
  } catch (e) {
    report(e);
  }
  RH_HOLD = performance.now() + 330;
  RH_HF = performance.now();
  try {
    gnSparkle(e, 10);
  } catch (e) {
    report(e);
  }
  rhNF(() => {
    try {
      gnFx('note', { pitch: 1.5 });
      setTimeout(() => {
        try {
          gnFx('note', { pitch: 2 });
        } catch (e) {
          report(e);
        }
      }, 90);
      navigator.vibrate && navigator.vibrate(18);
    } catch (e) {
      report(e);
    }
    rhNF(() => {
      try {
        const p = (e.id || '').split('-')[1],
          ds = document.querySelectorAll('#view .rhav.' + (p === me ? 'me' : 'opp') + ' .rhdots i.in'),
          d = ds[ds.length - 1];
        if (d && !GN_RM)
          rhTween(
            d,
            [
              [0, 0, 1, 1, 0],
              [0.4, 0, 2.1, 2.1, 0],
              [1, 0, 1, 1, 0],
            ],
            420,
          );
      } catch (e) {
        report(e);
      }
    });
  });
}
/* the result card waits for the last pawn to finish (and a short Home beat) */
setTimeout(() => {
  const prev = window.__resHold;
  window.__resHold = g =>
    g && g.type === 'race' ? !!RH_MOVE.run || performance.now() < RH_HOLD : prev ? prev(g) : false;
}, 0);
function rhFx(fx, txt, cls) {
  const d = document.createElement('div');
  d.className = 'rhban ' + cls;
  d.innerHTML = `<span>${txt}</span>`;
  fx.appendChild(d);
  setTimeout(() => d.remove(), 1000);
}
/* note: Sorry! stores g.pawns by player (p1/p2) and plays them on seats: g.red's seat is the top side. */
/* ease-of-play helpers: default (yellow) move, short labels, dead-card text, event summary */
function rhDefault(g, opts) {
  const real = opts.map((o, i) => ({ o, i })).filter(x => !x.o.skip);
  if (!real.length) return -1;
  if (ui.g.rhCyc != null && opts[ui.g.rhCyc] && !opts[ui.g.rhCyc].skip) return ui.g.rhCyc;
  const pi = o => (o.swap ? o.swap[0] : o.moves && o.moves.length ? o.moves[0][0] : -1);
  if (g.card === 7 && ui.g.rhSplit && ui.g.rhSplit !== 7) {
    const k = ui.g.rhSplit,
      f = ui.g.rhFirst;
    const sp = real.filter(
      ({ o }) =>
        o.moves &&
        o.moves.length === 2 &&
        o.parts.includes(k) &&
        (f == null || o.moves.some(([i], j) => i === f && o.parts[j] === k)),
    );
    return sp.length ? sp[0].i : -1;
  }
  let pool = real.filter(({ o }) => o.swap || (o.moves && o.moves.length === 1));
  if (ui.g.rhSel != null) {
    const q = pool.filter(({ o }) => pi(o) === ui.g.rhSel);
    if (q.length) pool = q;
  }
  if (!pool.length) pool = real;
  const sc = ({ o }) =>
    (o.tag === 'bump' ? 50 : 0) +
    (o.tag === 'out' ? 30 : 0) +
    (o.moves && o.moves[0] && o.moves[0][1] >= 100 ? 40 : 0) +
    (o.parts && o.parts[0] < 0 ? -20 : 0) +
    (o.swap ? -5 : 0);
  return pool.slice().sort((a, b) => sc(b) - sc(a))[0].i;
}
function rhShort(o) {
  if (!o) return 'Move';
  if (o.swap) return 'Swap places';
  if (o.tag === 'out') return 'Start a pawn';
  if (o.tag === 'bump') return 'Sorry!';
  if (o.moves && o.moves.length === 2) return `Split ${o.parts[0]}+${o.parts[1]}`;
  if (o.moves && o.moves.length === 1) return `Move ${o.tag || ''}`.trim();
  return 'Move';
}
function rhDeadMsg(c) {
  return c === 'S'
    ? 'No pawn in Start for a Sorry! card.'
    : c === 11
      ? 'No pawn can use an 11.'
      : `No pawn can use ${c === 8 || c === 11 ? 'an' : 'a'} ${c}.`;
}
function rhEvent(g, m) {
  const n = nameOf(other(me)),
    mn = nameOf(me),
    mine = m.startsWith(mn + ':') || m.startsWith(mn + ' ');
  if (!mine && !m.startsWith(n)) return m;
  const W = mine ? 'You' : n,
    obj = mine ? n : 'you',
    again = /goes again/.test(m) ? (mine ? '. Draw again' : ' and goes again') : '';
  let r;
  if (/ drew /.test(m)) r = W + m.slice((mine ? mn : n).length);
  else if (/Bumped/.test(m)) r = `${W} bumped ${obj}`;
  else if (/swaps|Swap places/.test(m)) r = `${W} swapped places with ${obj}`;
  else if (/no move/.test(m)) r = `${W} had no move`;
  else if (/Skip/.test(m)) r = `${W} skipped the 11`;
  else if (/slid/.test(m)) r = `${W} rode a slide`;
  else if (/out of Start|Start a pawn/.test(m)) r = `${W} started a pawn`;
  else if (/Split/.test(m)) r = `${W} split a 7`;
  else {
    const f = m.match(/forward (\d+)/),
      b = m.match(/back (\d+)/);
    r = f ? `${W} moved ${f[1]}` : b ? `${W} went back ${b[1]}` : m.replace(/\.$/, '');
  }
  return r + again;
}
