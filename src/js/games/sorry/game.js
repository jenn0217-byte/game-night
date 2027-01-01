/* RACE HOME (classic card-driven pawn race rules, 90s board look) */
const SORRY_PATH = (() => {
  const a = [];
  for (let c = 0; c < 16; c++) a.push([0, c]);
  for (let r = 1; r < 16; r++) a.push([r, 15]);
  for (let c = 14; c >= 0; c--) a.push([15, c]);
  for (let r = 14; r >= 1; r--) a.push([r, 0]);
  return a;
})();
const SORRY_DIRECTION = [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ],
  SORRY_SIDE = { p1: 0, p2: 2 };
const SORRY_SLIDES = [0, 1, 2, 3].flatMap(s => [
  [s, s * 15 + 1, s * 15 + 4],
  [s, s * 15 + 9, s * 15 + 13],
]);
const sorryEntry = seat => SORRY_SIDE[seat] * 15 + 2,
  sorryExit = seat => SORRY_SIDE[seat] * 15 + 4;
/* with no pawn out, look a few cards ahead for one that starts a pawn; after one miss, the next draw always starts one */
function sorryLucky(game, deck) {
  const mine = (game.pawns && game.pawns[me]) || [],
    opp = (game.pawns && game.pawns[other(me)]) || [],
    ms = Object.assign({}, game.ms || {});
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
function sorryDeck() {
  return shuffle([1, 1, 1, 1, 1, ...[2, 3, 4, 5, 7, 8, 10, 11, 12, 'S'].flatMap(c => [c, c, c, c])]);
}
function sorryForward(seat, pos, n) {
  if (pos < 0 || pos === 105) return null;
  if (pos >= 100) {
    const nk = pos - 100 + n;
    return nk === 5 ? 105 : nk < 5 ? 100 + nk : null;
  }
  const e = sorryEntry(seat),
    d = (e - pos + 60) % 60;
  if (n <= d) return (pos + n) % 60;
  const rem = n - d;
  return rem <= 5 ? 100 + rem - 1 : rem === 6 ? 105 : null;
}
function sorryBack(seat, pos, n) {
  if (pos < 0 || pos === 105) return null;
  if (pos >= 100) {
    const k = pos - 100;
    return k - n >= 0 ? 100 + k - n : (sorryEntry(seat) - (n - k - 1) + 60) % 60;
  }
  return (pos - n + 60) % 60;
}
function applySorryMove(pawns, side, i, dest) {
  const pw = { p1: [...pawns.p1], p2: [...pawns.p2] },
    opp = other(side),
    notes = [];
  pw[side][i] = dest;
  if (dest >= 0 && dest < 60) {
    const sl = SORRY_SLIDES.find(s => s[1] === dest && s[0] !== SORRY_SIDE[side]);
    if (sl) {
      for (const q of ['p1', 'p2'])
        pw[q] = pw[q].map((v, j) => (q === side && j === i ? v : v >= sl[1] && v <= sl[2] ? (notes.push(q), -1) : v));
      pw[side][i] = sl[2];
      notes.push('slide');
    }
    const at = pw[side][i];
    pw[opp] = pw[opp].map(v => (v === at ? (notes.push('bump'), -1) : v));
  }
  return { pw, notes };
}
const sorryOwnBlock = (pawns, seat, i, dest) =>
  dest !== 105 && dest != null && pawns[seat].some((v, j) => j !== i && v === dest);
/* the options also carry `parts` and `tag` (a short label) for tap-to-move */
function sorryOptions(game, seat) {
  const card = game.card,
    pawns = game.pawns,
    mine = pawns[seat],
    opp = other(seat),
    out = [];
  const fwd = (i, n) => {
    const d = sorryForward(seat, mine[i], n);
    if (d != null && !sorryOwnBlock(pawns, seat, i, d))
      out.push({ t: `Move forward ${n}`, moves: [[i, d]], parts: [n], tag: '+' + n });
  };
  const back = (i, n) => {
    const d = sorryBack(seat, mine[i], n);
    if (d != null && !sorryOwnBlock(pawns, seat, i, d))
      out.push({ t: `Move back ${n}`, moves: [[i, d]], parts: [-n], tag: '−' + n });
  };
  const onBoard = mine.map((v, i) => i).filter(i => mine[i] >= 0 && mine[i] !== 105);
  if (card === 'S') {
    const s = mine.findIndex(v => v === -1);
    if (s >= 0)
      pawns[opp].forEach((v, j) => {
        if (v >= 0 && v < 60) out.push({ t: `Sorry! Take the place of their pawn`, moves: [[s, v]], tag: 'bump' });
      });
    return out;
  }
  if (card === 1 || card === 2 || card === 3) {
    const s = mine.findIndex(v => v === -1);
    if (s >= 0 && !sorryOwnBlock(pawns, seat, s, sorryExit(seat)))
      out.push({ t: `Start a pawn`, moves: [[s, sorryExit(seat)]], tag: 'out' });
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
        pawns[opp].forEach((v, j) => {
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
        for (let first = 1; first <= 6; first++) {
          if (x > y) continue;
          const firstTo = sorryForward(seat, mine[i], first),
            secondTo = sorryForward(seat, mine[j], 7 - first);
          if (firstTo == null || secondTo == null) continue;
          const ord = (A, dA, B, dB) => {
            if (sorryOwnBlock(pawns, seat, A, dA)) return false;
            const r = applySorryMove(pawns, seat, A, dA).pw;
            if (r[seat][B] !== mine[B]) return false;
            return !(dB !== 105 && r[seat].some((v, k) => k !== B && v === dB));
          };
          const t = `Split 7: ${first} and ${7 - first}`;
          if (ord(i, firstTo, j, secondTo))
            out.push({
              t,
              moves: [
                [i, firstTo],
                [j, secondTo],
              ],
              parts: [first, 7 - first],
            });
          else if (ord(j, secondTo, i, firstTo))
            out.push({
              t,
              moves: [
                [j, secondTo],
                [i, firstTo],
              ],
              parts: [7 - first, first],
            });
        }
      }
    return out;
  }
  onBoard.forEach(i => fwd(i, card));
  return out;
}
function sorryPosition(p, v, i) {
  if (v === 105) {
    const s = SORRY_SIDE[p],
      e = SORRY_PATH[sorryEntry(p)],
      d = SORRY_DIRECTION[s];
    return [e[1] + d[1] * 6.6 + 0.5 + ((i % 2) - 0.5) * 0.95, e[0] + d[0] * 6.6 + 0.5 + (i < 2 ? -0.5 : 0.45)];
  }
  if (v >= 100) {
    const s = SORRY_SIDE[p],
      e = SORRY_PATH[sorryEntry(p)],
      d = SORRY_DIRECTION[s],
      k = v - 100 + 1;
    return [e[1] + d[1] * k + 0.5, e[0] + d[0] * k + 0.5];
  }
  if (v < 0) {
    const s = SORRY_SIDE[p],
      e = SORRY_PATH[sorryExit(p)],
      d = SORRY_DIRECTION[s];
    return [e[1] + d[1] * 2 + 0.5 + ((i % 2) - 0.5) * 0.95, e[0] + d[0] * 2 + 0.5 + (i < 2 ? -0.5 : 0.45)];
  }
  const c = SORRY_PATH[v];
  return [c[1] + 0.5, c[0] + 0.5];
}
/* look */
const SORRY_SQUARE = 20,
  SORRY_SHADE = {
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
const SORRY_CARD = {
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
const sorryCardName = c => (c === 'S' ? 'a Sorry! card' : String(c));
const sorryClean = message => String(message || '').replace(/a Bump card/g, 'a Sorry! card');
const sorryRed = game => game.red || 'p1',
  sorrySeat = (game, p) => (p === sorryRed(game) ? 'p1' : 'p2');
const sorryFlip = game => sorrySeat(game, me || 'p1') === 'p1';
function sorrySideCols(game) {
  const r = sorryRed(game);
  return [PLAYER_COLORS[r], '#FFC107', PLAYER_COLORS[other(r)], '#4CAF50'];
}
function rhT(game, x, y) {
  return sorryFlip(game) ? [(16 - x) * SORRY_SQUARE, (16 - y) * SORRY_SQUARE] : [x * SORRY_SQUARE, y * SORRY_SQUARE];
}
const sorryPawnPlace = (game, p, v, i) => {
  const [x, y] = sorryPosition(sorrySeat(game, p), v, i);
  return rhT(game, x, y);
};
const sorryTextTurn = (game, s) => {
  const r = ([180, -90, 0, 90][s] + (sorryFlip(game) ? 180 : 0)) % 360;
  return r === 180 ? 0 : r;
};
function sorryStatic(game) {
  const key = 'q54' + PLAYER_COLORS.p1 + PLAYER_COLORS.p2 + sorryRed(game) + (sorryFlip(game) ? 'f' : 'n');
  if (ui.g.rhStK === key) return ui.g.rhSt;
  const size = SORRY_SQUARE,
    cols = sorrySideCols(game),
    cell = (r, c) => {
      const [x, y] = rhT(game, c + 0.5, r + 0.5);
      return [x - size / 2, y - size / 2];
    };
  let o = `<defs><g id="rhT"><rect x="1.3" y="2.7" width="17.4" height="17.4" rx="3.2" fill="rgba(90,55,20,.26)"/><rect x="1.3" y="1.3" width="17.4" height="17.4" rx="3.2" fill="url(#rhTile)" stroke="rgba(43,35,80,.22)" stroke-width=".6"/></g>
    <clipPath id="rhCl"><rect x="3" y="3" width="314" height="314" rx="12"/></clipPath><linearGradient id="rhTile" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#EFE4D6"/></linearGradient>
    <radialGradient id="rhBase" cx=".36" cy=".24" r=".95"><stop offset="0" stop-color="#FFFEFA"/><stop offset=".55" stop-color="#FBF1E0"/><stop offset="1" stop-color="#EBD9BC"/></radialGradient></defs>
    <rect width="320" height="320" rx="14" fill="#2B2350"/><rect x="3" y="3" width="314" height="314" rx="12" fill="url(#rhBase)"/>
    <g clip-path="url(#rhCl)">${[0, 1, 2, 3]
      .map(s => {
        const col = cols[s],
          e = SORRY_PATH[s * 15 + 2],
          d = SORRY_DIRECTION[s],
          [cx, cy] = rhT(game, e[1] + d[1] * 3 + 0.5, e[0] + d[0] * 3 + 0.5);
        return `<circle cx="${cx}" cy="${cy}" r="96" fill="${col}" opacity=".12"/>`;
      })
      .join('')}</g>
    <rect x="21" y="21" width="278" height="278" rx="6" fill="none" stroke="rgba(43,35,80,.12)" stroke-width="1.2"/>
    <g transform="translate(160 160) rotate(-32)" opacity=".22" font-family="'Fredoka','Arial Black',sans-serif" font-weight="800" text-anchor="middle"><text y="16" font-size="46" fill="#fff" stroke="#2B2350" stroke-width="7" stroke-linejoin="round" paint-order="stroke" opacity=".9">SORRY!</text><text y="16" font-size="46" fill="none" stroke="#E5322B" stroke-width="2.4" opacity=".55">SORRY!</text></g>`;
  SORRY_PATH.forEach(([r, c]) => {
    const [x, y] = cell(r, c);
    o += `<use href="#rhT" x="${x}" y="${y}"/>`;
  });
  [0, 1, 2, 3].forEach(s => {
    const col = cols[s],
      [lt, dk] = SORRY_SHADE[col] || [col, col],
      e = SORRY_PATH[s * 15 + 2],
      d = SORRY_DIRECTION[s];
    for (let k = 1; k <= 5; k++) {
      const [x, y] = cell(e[0] + d[0] * k, e[1] + d[1] * k);
      o += `<rect x="${x + 1.3}" y="${y + 2.3}" width="17.4" height="17.4" rx="3.2" fill="rgba(40,30,80,.14)"/><rect x="${x + 1.3}" y="${y + 1.3}" width="17.4" height="17.4" rx="3.2" fill="${col}"/><rect x="${x + 1.3}" y="${y + 1.3}" width="17.4" height="8.7" rx="3.2" fill="#fff" opacity=".18"/>`;
    }
    const rot = sorryTextTurn(game, s);
    const [hx, hy] = (() => {
      const x = e[1] + d[1] * 6.6 + 0.5,
        y = e[0] + d[0] * 6.6 + 0.5;
      return rhT(game, x, y);
    })();
    o += `<circle cx="${hx}" cy="${hy + 1.6}" r="24" fill="rgba(40,30,80,.18)"/><circle cx="${hx}" cy="${hy}" r="24" fill="${col}"/><circle cx="${hx}" cy="${hy}" r="20" fill="#fff"/><circle cx="${hx}" cy="${hy}" r="20" fill="${lt}" opacity=".45"/>
      <text transform="translate(${hx} ${hy}) rotate(${rot})" y="3.3" text-anchor="middle" font-size="9.2" font-weight="900" letter-spacing=".3" fill="${dk}" opacity=".85" font-family="Nunito,Arial Black,sans-serif">HOME</text>`;
    const x0 = SORRY_PATH[s * 15 + 4],
      [sx, sy] = rhT(game, x0[1] + d[1] * 2 + 0.5, x0[0] + d[0] * 2 + 0.5);
    o += `<circle cx="${sx}" cy="${sy + 1.6}" r="24" fill="rgba(40,30,80,.18)"/><circle cx="${sx}" cy="${sy}" r="24" fill="${col}"/><circle cx="${sx}" cy="${sy}" r="20" fill="#fff"/><circle cx="${sx}" cy="${sy}" r="20" fill="${lt}" opacity=".45"/>
      <g transform="translate(${sx} ${sy}) rotate(${rot})"><rect x="-19.5" y="15.2" width="39" height="12.2" rx="6.1" fill="${dk}"/><text y="24.6" text-anchor="middle" font-size="9.2" font-weight="900" letter-spacing=".3" fill="#fff" font-family="Nunito,Arial Black,sans-serif">START</text></g>`;
  });
  SORRY_SLIDES.forEach(([s, a, b]) => {
    const col = cols[s],
      A = SORRY_PATH[a],
      B = SORRY_PATH[b],
      [ax, ay] = cell(A[0], A[1]),
      [bx, by] = cell(B[0], B[1]);
    const x1 = ax + size / 2,
      y1 = ay + size / 2,
      x2 = bx + size / 2,
      y2 = by + size / 2,
      distance = Math.hypot(x2 - x1, y2 - y1),
      ux = (x2 - x1) / distance,
      uy = (y2 - y1) / distance,
      px = -uy,
      py = ux;
    o += `<line x1="${x1 + ux * 4}" y1="${y1 + uy * 4}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="8.4" stroke-linecap="round"/><line x1="${x1 + ux * 4}" y1="${y1 + uy * 4}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="5.2" stroke-linecap="round"/>`;
    o += `<path d="M${x1 + ux * 7.5} ${y1 + uy * 7.5}L${x1 - ux * 5 + px * 7} ${y1 - uy * 5 + py * 7}L${x1 - ux * 5 - px * 7} ${y1 - uy * 5 - py * 7}z" fill="${col}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`;
    o += `<circle cx="${x2}" cy="${y2}" r="6.4" fill="${col}" stroke="#fff" stroke-width="1.8"/><circle cx="${x2 - 1.6}" cy="${y2 - 1.8}" r="1.8" fill="#fff" opacity=".45"/>`;
  });
  ui.g.rhStK = key;
  ui.g.rhSt = o;
  return o;
}
function sorryPawnSvg(p) {
  const col = PLAYER_COLORS[p],
    look = window.gameLook?.(p, 'pawn'),
    bought = look && itemPicture(look.id, look.col, 'glossy', { done: () => requestAnimationFrame(render) });
  if (bought) {
    const tall = /^(bunny|robot)$/.test(look.d),
      [size, foot] = tall ? [30, 0.94] : [34, 0.895];
    return `<ellipse cy="5.2" rx="7.6" ry="2.8" fill="rgba(20,10,50,.28)"/><image href="${bought.src}" x="${-size / 2}" y="${(6 - size * foot).toFixed(1)}" width="${size}" height="${size}"/>`;
  }
  const [lt] = SORRY_SHADE[col] || [col, col];
  return `<ellipse cy="5.2" rx="6.8" ry="2.6" fill="rgba(20,10,50,.28)"/><path d="M-6.2 4.2C-6.2 .6-3.4-1.6-2.4-4.6H2.4C3.4-1.6 6.2 .6 6.2 4.2C6.2 5.4 4 6 0 6S-6.2 5.4-6.2 4.2Z" fill="${col}"/><path d="M-4.6 3.6C-4.4 .8-2.4-1-1.8-3.4" stroke="${lt}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>
    <circle cy="-7.4" r="5.2" fill="${col}"/><circle cy="-7.4" r="5.2" fill="url(#rhPg)"/><ellipse cx="-1.7" cy="-9.2" rx="1.9" ry="1.3" fill="#fff" opacity=".8"/>`;
}
function sorryPlayerBadge(game, p) {
  const on = game.status === 'active' && game.turn === p,
    pawn = game.pawns[p],
    moving = SORRY_MOVE.run,
    onTheWay = (moving && moving.gid === game.id && moving.homeBefore && moving.homeBefore[p]) ?? null,
    home = onTheWay ?? pawn.filter(v => v === 105).length,
    c = PLAYER_COLORS[p];
  const dots = [0, 1, 2, 3].map(k => `<i class="${k < home ? 'in' : ''}"></i>`).join('');
  const sn = game.status === 'done' ? ui.g.rhSeen || sorrySnapshotGet(game) : null,
    early =
      !!sn && sn.id === game.id && (String(sn.p1) !== String(game.pawns.p1) || String(sn.p2) !== String(game.pawns.p2));
  return `<div class="rhav ${p === me ? 'me' : 'opp'}${on ? ' on' : ''}"><span class="rhpf" style="--pc:${c}">${early ? '<span class="chava">' + CH.mini(p, '') + '</span>' : sorryAvatarPicture(game, p)}</span><b>${p === me ? 'You' : nameHtml(p)}</b><span class="rhdots" aria-label="${home} of 4 home">${dots}</span></div>`;
}
function sorryAvatarPicture(game, p) {
  let fp = JSON.stringify((window.chars || {})[p] || 0);
  const k = p + '|' + (game.status === 'done' ? game.winner : '') + '|' + fp,
    c = ui.g.rhAvC || (ui.g.rhAvC = {});
  if (c[k]) return c[k];
  const face = ava(p);
  /* a face that is still being drawn is asked for again next time */
  return /\sdata-c3[kw]=/.test(face) ? face : (c[k] = face);
}
function sorryCardHtml(c, cls) {
  if (c == null) return '';
  const [act, sub, cl] = SORRY_CARD[c] || [String(c), '', '#111'];
  return `<div class="rhcard ${cls || ''}"><div class="rhin"><div class="rhface"><div class="rharc" style="background:${cl}"><b${c === 'S' ? ' class="rhsor"' : ''}>${c === 'S' ? 'Sorry!' : c}</b></div>${act ? `<div class="rhact">${act}</div>` : ''}${sub ? `<div class="rhsub${c === 'S' ? ' rhsubs' : ''}">${sub}</div>` : ''}</div><div class="rhbackf"></div></div></div>`;
}
function sorryUi(game, opts) {
  /* works out which pawns are tappable and where destination markers go */
  const seat = sorrySeat(game, me),
    mine = game.pawns[me],
    theirs = game.pawns[other(me)];

  const res = { hits: [], marks: [], ring: new Set(), prompt: 'Tap your glowing pawn' };
  const tgt = options =>
    options.swap
      ? { p: other(me), v: theirs[options.swap[1]], i: options.swap[1] }
      : { p: me, v: options.moves[0][1], i: options.moves[0][0] };
  const mark = (o, oi) => {
    const t = tgt(o);
    const [x, y] = sorryPawnPlace(game, t.p, t.v, t.i);
    res.marks.push({ x, y, oi, tag: o.tag || '', hot: o.tag === 'bump' || o.tag === 'swap' });
  };
  if (game.card === 7 && ui.g.rhSplit && ui.g.rhSplit !== 7) {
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
      const d = sorryForward(seat, mine[first], k);
      if (d != null) {
        const [x, y] = sorryPawnPlace(game, me, d, first);
        res.marks.push({ x, y, oi: null, tag: '+' + k });
      }
      res.ring.add(first);
      sp.forEach(({ o, oi }) => {
        let j = null;
        if (o.moves[0][0] === first && o.parts[0] === k) j = o.moves[1][0];
        else if (o.moves[1][0] === first && o.parts[1] === k) j = o.moves[0][0];
        if (j != null && !res.hits.some(hit => hit.i === j)) {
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
        (game.card !== 7 || !ui.g.rhSplit || ui.g.rhSplit === 7),
    );
  const by = {};
  single.forEach(x => {
    const i = x.o.swap ? x.o.swap[0] : x.o.moves[0][0];
    (by[i] = by[i] || []).push(x);
  });
  const distances = Object.keys(by).map(Number);
  let sel = ui.g.rhSel;
  if (sel == null && distances.length === 1 && by[distances[0]].length > 1) sel = distances[0];
  if (sel != null && by[sel]) {
    res.ring.add(sel);
    by[sel].forEach(({ o, oi }) => mark(o, oi));
    res.prompt = game.card === 'S' ? 'Tap the pawn to bump' : game.card === 11 ? '+11 or swap' : 'Pick a spot';
    return res;
  }
  distances.forEach(distance => {
    res.ring.add(distance);
    res.hits.push(
      by[distance].length === 1 ? { i: distance, oi: by[distance][0].oi } : { i: distance, act: 'race-pawn' },
    );
  });
  if (!distances.length) res.prompt = opts.some(o => !o.skip) ? 'Pick a move below' : 'No pawn can use this card';
  return res;
}
/* per-phone snapshot of the pawns, so the other player's move plays when the game is opened later */
const sorrySnapshotKey = game => 'gn-rh-' + game.id + '-' + me;
function sorrySnapshotGet(game) {
  try {
    const v = Saved.get(sorrySnapshotKey(game));
    return v ? JSON.parse(v) : null;
  } catch (_) {
    return null;
  }
}
function sorrySnapshotSet(game) {
  attempt(() =>
    Saved.set(sorrySnapshotKey(game), JSON.stringify({ id: game.id, p1: game.pawns.p1, p2: game.pawns.p2 })),
  );
}
const SORRY_MOVE = { run: null };
let SORRY_WARMED = 0;
function sorryCardNow(n, c) {
  const pile = document.querySelector('#view .rhpile');
  if (!pile) return false;
  const ck = n + ':' + c;
  ui.g.rhCK = ck;
  ui.g.rhFK = ck;
  ui.g.rhFT = performance.now();
  const element = document.createElement('template');
  element.innerHTML = sorryCardHtml(c, 'flip').replace(
    '<div class="rhcard',
    '<div id="rhc-' + ck.replace(':', '-') + '" class="rhcard',
  );
  const old = pile.querySelector(':scope>.rhcard'),
    firstChild = element.content.firstChild;
  if (old) old.replaceWith(firstChild);
  else pile.appendChild(firstChild);
  ui.g.rhFlipS = ck;
  return true;
}
function playSorryCardSound() {
  playEffect('thwip');
  setTimeout(() => {
    playEffect('tok', { pitch: 1.5, vol: 0.5 });
  }, 385);
}
function warmSorry(game) {
  if (SORRY_WARMED) return;
  SORRY_WARMED = 1;
  attempt(() => {
    const seat = sorrySeat(game, me),
      os = seat === 'p1' ? 'p2' : 'p1',
      opponent = other(me),
      jobs = [];
    for (const c of [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 'S'])
      jobs.push(() => {
        const fg = Object.assign({}, game, {
            card: c,
            status: 'active',
            turn: me,
            pawns: { [me]: [3, 20, -1, 104], [opponent]: [8, 23, -1, -1] },
          }),
          opts = sorryOptions(
            Object.assign({}, fg, { pawns: { [seat]: fg.pawns[me], [os]: fg.pawns[opponent] } }),
            seat,
          );
        sorryCardHtml(c, 'flip');
        sorryDeadMessage(c);
        if (opts.length) {
          sorryUi(fg, opts);
          const d = sorryDefault(fg, opts);
          opts.forEach(sorryShort);
          if (d >= 0) sorryEvent(fg, nameOf(me) + ': ' + opts[d].t);
        }
      });
    jobs.push(() => {
      const element = document.getElementById('rhdk');
      if (element && document.activeElement === document.body) {
        element.focus({ preventScroll: true });
        element.blur();
      }
    });
    /* the first sound of a page builds the audio context and its first nodes. They are built here, silent, and not inside the first tap */
    jobs.push(() => {
      if (SoundState.muted) return;
      const audioContext = window.AudioContext || window.webkitAudioContext;
      if (!audioContext) return;
      const audio = sharedAudio();
      audio.createGain();
      audio.createOscillator();
    });
    jobs.push(() => {
      const context = SoundState.context;
      if (!context || SoundState.muted) return;
      context.createBufferSource();
      context.createBiquadFilter();
      context.createBuffer(1, 256, context.sampleRate);
    });
    jobs.push(sorryPaintWarm);
    jobs.push(() => {
      const modal = document.getElementById('modal');
      if (!modal || !modal.hidden || ui.modal) return;
      const keep = modal.style.cssText;
      modal.style.cssText = 'opacity:.012;pointer-events:none';
      modal.setAttribute('aria-hidden', 'true');
      modal.classList.add('gnkeep');
      ui.modal = 'rules-race';
      attempt(() => renderModal());
      ui.modal = null;
      sorryNextFrame(() =>
        sorryNextFrame(() => {
          modal.style.cssText = keep;
          modal.removeAttribute('aria-hidden');
          modal.classList.remove('gnkeep');
          if (!ui.modal) {
            modal.hidden = true;
            modal.innerHTML = '';
          }
        }),
      );
    });
    const step = () => {
      if (!jobs.length) return;
      if (SORRY_MOVE.run || drag || route.screen !== 'game') {
        setTimeout(step, 400);
        return;
      }
      attempt(() => jobs.shift()());
      setTimeout(step, 35);
    };
    setTimeout(step, 450);
  });
}
/*
 * first-use drawing cost (measured: the first card flip, the first bump label and the first Home
 * sparkle of a page each cost one 50-100 ms frame, later ones 17 ms): draw each effect once at 1.2%
 * opacity while the game is idle after opening
 */
function sorryPaintWarm() {
  const pile = document.querySelector('#view .rhpile'),
    element = document.querySelector('#view .raceb .rhfx');
  if (!pile) return;
  const mkEl = h => {
      const element = document.createElement('template');
      element.innerHTML = h;
      return element.content.firstChild;
    },
    els = [];
  els.push(
    pile.appendChild(
      mkEl(
        sorryCardHtml(12, '').replace(
          '<div class="rhcard "><div class="rhin">',
          '<div class="gnkeep" aria-hidden="true" style="position:absolute;inset:0;opacity:.012;pointer-events:none"><div class="rhin" style="position:absolute;inset:0;transform-style:preserve-3d;animation:rhflip .4s cubic-bezier(.2,.8,.2,1) both">',
        ),
      ),
    ),
  );
  if (element)
    els.push(
      element.appendChild(
        mkEl(
          '<div class="gnkeep" aria-hidden="true" style="position:absolute;inset:0;opacity:.012;pointer-events:none"><div class="rhban bump"><span>SORRY!</span></div></div>',
        ),
      ),
    );
  const rect = pile.getBoundingClientRect(),
    x = (rect.left + rect.width / 2).toFixed(0),
    y = (rect.top + rect.height / 2).toFixed(0);
  els.push(
    document.body.appendChild(
      mkEl(
        `<div aria-hidden="true" style="position:fixed;left:0;top:0;opacity:.012;pointer-events:none"><i class="gnspk" style="left:${x}px;top:${y}px;--dx:16px;--dy:-14px;--c:#FFD60A"></i><i class="gnspk" style="left:${x}px;top:${y}px;--dx:-15px;--dy:12px;--c:#fff"></i></div>`,
      ),
    ),
  );
  setTimeout(
    () =>
      els.forEach(element => {
        attempt(() => element.remove());
      }),
    800,
  );
}
G.race = {
  morph: true,
  ['mpr' + 'ep'](element, v) {
    const box = element.querySelector('.bar.gbar'),
      lb = v.querySelector(':scope>.bar.gbar');
    if (box && lb && lb.className !== box.className) box.className = lb.className;
  },
  title: 'Sorry!',
  busy: () => !!SORRY_MOVE.run,
  blurb: 'The classic card-driven race. Bump them back to Start.',
  modal() {
    return `<h2>New Sorry!</h2><p class="sub">Draw a card, move a pawn, get all four home. ${nameHtml('p1')} is pink, ${nameHtml('p2')} is blue.</p>${startRow('race')}`;
  },
  async start() {
    await create(
      base('race', {
        pawns: { p1: [-1, -1, -1, -1], p2: [-1, -1, -1, -1] },
        deck: sorryDeck(),
        card: null,
        turn: me,
        msg: '',
        red: me,
      }),
    );
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => {
    const count = game.pawns[me].filter(v => v === 105).length,
      m = sorryClean(game.msg || '');
    if (game.status === 'active' && game.msg && game.turn === me && game.card == null && !m.startsWith(nameOf(me)))
      return sorryEvent(game, m) + ` · ${count}/4 home`;
    return `You have ${count} of 4 home`;
  },
  view(game) {
    const can = game.status === 'active' && game.turn === me,
      deck = game.deck || [];
    const sk = `${game.turn}|${game.card}|${deck.length}|${game.status}`;
    if (ui.g.rhSK !== sk) {
      const fresh = ui.g.rhSK == null;
      ui.g.rhSK = sk;
      ui.g.rhSel = null;
      ui.g.rhFirst = null;

      ui.g.rhSplit = null;
      ui.g.rhCyc = null;
      if (fresh && can)
        attempt(() => {
          const sv = JSON.parse(Visit.get('gn-rh-ui') || 'null'),
            ok = v => v == null || (Number.isInteger(v) && v >= 0 && v < 4);
          if (sv && sv.id === game.id && sv.me === me && sv.sk === sk && ok(sv.sel) && ok(sv.first)) {
            ui.g.rhSel = sv.sel;
            ui.g.rhFirst = sv.first;
            ui.g.rhSplit = [4, 5, 6, 7].includes(sv.split) ? sv.split : null;
            ui.g.rhCyc = Number.isInteger(sv.cyc) ? sv.cyc : null;
          }
        });
    }
    const opts =
      can && game.card != null
        ? sorryOptions(
            Object.assign({}, game, {
              pawns: { [sorrySeat(game, me)]: game.pawns[me], [sorrySeat(game, other(me))]: game.pawns[other(me)] },
            }),
            sorrySeat(game, me),
          )
        : [];
    ui.g.rhOpts = opts;
    let splits = [];
    if (can && game.card === 7) {
      if (opts.some(o => o.moves && o.moves.length === 1)) splits.push(7);
      [4, 5, 6].forEach(k => {
        if (opts.some(o => o.parts && o.parts.length === 2 && o.parts.includes(k))) splits.push(k);
      });
      if (ui.g.rhSplit == null && splits.length) ui.g.rhSplit = splits[0];
    }
    const dead = can && game.card != null && !opts.some(o => !o.skip);
    ui.g.rhDead = dead ? sk : null;
    const options =
      can && game.card != null && !dead ? sorryUi(game, opts) : { hits: [], marks: [], ring: new Set(), prompt: '' };
    const def = can && game.card != null && !dead ? sorryDefault(game, opts) : -1;
    const pk = new Set();
    if (def >= 0) {
      const opt = opts[def];
      (opt.swap ? [opt.swap[0]] : (opt.moves || []).map(move => move[0])).forEach(i => pk.add(i));
      if (!options.marks.some(mark => mark.oi === def)) {
        if (opt.swap) {
          if (ui.g.rhCyc === def) {
            const [x, y] = sorryPawnPlace(game, other(me), game.pawns[other(me)][opt.swap[1]], opt.swap[1]);
            options.marks.push({ x, y, oi: def, tag: 'swap', hot: 1, def: 1 });
          }
        } else if (opt.moves && opt.moves.length === 1) {
          const [x, y] = sorryPawnPlace(game, me, opt.moves[0][1], opt.moves[0][0]);
          options.marks.push({ x, y, oi: def, tag: opt.tag || '', hot: opt.tag === 'bump', def: 1 });
        } else if (opt.moves && opt.moves.length === 2 && ui.g.rhCyc === def)
          opt.moves.forEach((move, q) => {
            const [x, y] = sorryPawnPlace(game, me, move[1], move[0]);
            options.marks.push({ x, y, oi: def, tag: '+' + opt.parts[q], def: 1 });
          });
      }
    }
    const pawnGroup = p =>
      game.pawns[p]
        .map((v, i) => {
          const [x, y] = sorryPawnPlace(game, p, v, i),
            mv = p === me && options.ring.has(i);
          const small = v < 0 || v === 105;
          return `<g class="rpw${mv ? ' mv' : ''}${mv && pk.has(i) ? ' pk' : ''}" id="rhp-${p}-${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="${mv ? 'rhring' : 'rhr0'}" cy="1" r="12"${mv ? '' : ' display="none"'}/><g class="rhsc" transform="${small ? 'scale(.72)' : ''}"><g class="rhsq">${sorryPawnSvg(p)}</g></g></g>`;
        })
        .join('');
    const order = [other(me), me];
    const marks = options.marks
      .map(
        mark =>
          `<g class="rhmk${mark.hot ? ' hot' : ''}${mark.def ? ' def' : ''}" transform="translate(${mark.x.toFixed(1)} ${mark.y.toFixed(1)})"><circle r="9.4" class="rhmkc"/>${mark.tag && 0 ? `<g transform="translate(0 -15)"><rect x="-10" y="-5.6" width="20" height="10" rx="5" fill="#111114"/><text y="2.2" text-anchor="middle" font-size="6.6" font-weight="900" fill="#FFD60A" font-family="Nunito,Arial,sans-serif">${esc(mark.tag)}</text></g>` : ''}</g>`,
      )
      .join('');
    const targetPawns = [],
      tags = options.marks
        .filter(mark => mark.tag)
        .map(mark => {
          const w = Math.max(22, mark.tag.length * 6.4 + 9),
            tx = Math.min(319 - w / 2, Math.max(1 + w / 2, mark.x));
          let up = mark.y - (mark.hot ? 27 : 20),
            ty = up < 9 ? mark.y + 20 : up,
            dir = up < 9 ? 1 : -1,
            n = 0;
          while (n++ < 4 && targetPawns.some(q => Math.abs(q[0] - tx) < (q[2] + w) / 2 + 1 && Math.abs(q[1] - ty) < 16))
            ty += dir * 16;
          targetPawns.push([tx, ty, w]);
          return `<g class="rhtg" transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)})"><rect x="${(-w / 2).toFixed(1)}" y="-7.6" width="${w.toFixed(1)}" height="15.2" rx="7.6" fill="#111114"/><text y="3.7" text-anchor="middle" font-size="10.6" font-weight="900" fill="#FFD60A" font-family="Nunito,Arial,sans-serif">${esc(mark.tag)}</text></g>`;
        })
        .join('');
    const hits = [
      ...options.hits.map(hit => {
        const [x, y] = sorryPawnPlace(game, me, game.pawns[me][hit.i], hit.i);
        return `<circle class="rhhit" cx="${x.toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="${ui.rhHR || '19.5'}" data-act="${hit.act || 'race-move'}" ${hit.oi != null && !hit.act ? `data-o="${hit.oi}"` : ''} data-i="${hit.i}" aria-label="Your pawn"/>`;
      }),
      ...options.marks
        .filter(mark => mark.oi != null && !mark.def)
        .map(
          mark =>
            `<circle class="rhhit" cx="${mark.x.toFixed(1)}" cy="${mark.y.toFixed(1)}" r="${ui.rhHR || '19.5'}" data-act="race-move" data-o="${mark.oi}"/>`,
        ),
    ].join('');
    const svg = `<svg viewBox="0 0 320 320" role="img" aria-label="Sorry! board"><defs><radialGradient id="rhPg" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient></defs>${(window.markPiece || ((k, h) => h))('rhst', sorryStatic(game))}
      <g class="rhmks">${marks}</g>${order.map(pawnGroup).join('')}<g class="rhtgs" style="pointer-events:none">${tags}</g><text visibility="hidden" x="160" y="160" text-anchor="middle" font-size="10.6" font-weight="900" font-family="Nunito,Arial,sans-serif" aria-hidden="true">+0123456789 −1 swap bump</text><g class="rhhits">${hits}</g><g class="rhfxg" style="pointer-events:none"></g></svg>`;
    const cardKey = game.card == null ? null : deck.length + ':' + game.card,
      flip0 = cardKey && cardKey !== ui.g.rhCK;
    if (cardKey) ui.g.rhCK = cardKey;
    if (flip0) {
      ui.g.rhFK = cardKey;
      ui.g.rhFT = performance.now();
    }
    const flip = !!cardKey && ui.g.rhFK === cardKey && performance.now() - ui.g.rhFT < 450;
    const shown = game.card != null ? game.card : game.last != null ? game.last : null;
    const drawable = can && game.card == null;
    const center = `<div class="rhcenter"><button id="rhdk" class="rhdeck${drawable ? ' live' : ''}" ${drawable ? 'data-act="race-draw" aria-label="Draw a card"' : 'tabindex="-1" aria-hidden="true"'}><span class="rhcnt">${deck.length}</span>${drawable ? '<span class="rhtap">TAP</span>' : ''}</button>
      <div class="rhpile"><div class="rhwarm" aria-hidden="true"><div class="rhface"><div class="rharc"><b>0123456789</b><b class="rhsor">Sorry!</b></div><div class="rhact">MOVE +−</div><div class="rhsub">or start a pawn. Draw again backward split it in two back swap places from Start, take their pawn’s place</div></div></div>${shown != null ? sorryCardHtml(shown, (flip ? 'flip' : '') + (game.card == null ? ' old' : '')).replace('<div class="rhcard', '<div id="rhc-' + (cardKey ? cardKey.replace(':', '-') : deck.length + '-' + shown) + '" class="rhcard') : ''}</div></div>`;
    const board = `<div class="raceb">${svg}${center}<div class="rhfx" aria-hidden="true"></div><div class="rhwarm rhwarm2" aria-hidden="true"><div class="rhban bump"><span>SORRY!</span></div><div class="rhban swap"><span>SWAP!</span></div></div></div>`;
    const sent = !can && !game.bot && ui.g.rhSent && (ui.g.rhSentHold || Date.now() - ui.g.rhSent < 900);
    let cap;
    if (game.status === 'done')
      cap =
        game.winner === me
          ? '<span class="rhcap won">You won!</span>'
          : `<span class="rhcap lost">${esc(nameOf(game.winner))} won!</span>`;
    else
      cap = can
        ? `<span class="rhcap go">${game.card == null ? (ui.g.rhAgain ? 'Draw again' : 'Your turn: draw') : dead ? 'No move' : game.card === 7 && ui.g.rhSplit && ui.g.rhSplit !== 7 ? (ui.g.rhFirst == null ? 'Who moves ' + ui.g.rhSplit + '?' : 'Now who moves ' + (7 - ui.g.rhSplit) + '?') : ui.g.rhSel != null ? 'Tap a spot' : 'Tap a pawn'}</span>`
        : sent
          ? '<span class="rhcap sent">Sent</span>'
          : `<span class="rhcap">${nameHtml(game.turn)}’s turn</span>`;
    const markPiece = window.markPiece || ((k, h) => h);
    const holdSplit =
      can && game.card != null && !dead && splits.length > 1 && !ui.rhFloat
        ? `<div class="rhsplit rhsphud">${splits.map(split => `<button class="opt" data-act="race-split" data-k="${split}" aria-pressed="${ui.g.rhSplit === split}">${split === 7 ? 'Move 7' : split + '+' + (7 - split)}</button>`).join('')}</div>`
        : '';
    const top = `<div class="rhhud">${markPiece('rhavm', sorryPlayerBadge(game, me))}${holdSplit ? cap.replace('class="rhcap', 'class="rhcapx rhcap') + holdSplit : cap}${markPiece('rhavo', sorryPlayerBadge(game, other(me)))}</div>`;
    const msg = `<span class="rhmsg">${game.msg ? `${can && !sorryClean(game.msg).startsWith(nameOf(me)) ? '<b>' + esc(sorryEvent(game, sorryClean(game.msg))) + '.</b> ' : ''}${can ? '' : esc(sorryEvent(game, sorryClean(game.msg)))}` : can ? '' : 'Their turn'}</span>`;
    let bar = '';
    if (game.status === 'done') bar = doneRow(game);
    else if (!can) bar = `<div class="actionbar rhbar">${msg}</div>`;
    else if (game.card == null)
      bar = `<div class="actionbar rhbar">${msg}<button id="rhgo" class="btn rhgo" data-act="race-draw">Draw</button></div>`;
    else if (dead) {
      const skip = opts.findIndex(o => o.skip);
      bar = `<div class="actionbar rhbar"><span class="rhmsg rhdead">${esc(sorryDeadMessage(game.card))}</span><button class="btn ghost rhsm" ${skip >= 0 ? `data-act="race-move" data-o="${skip}"` : 'data-act="race-pass"'}>${game.card === 11 ? 'Skip 11' : 'Pass'}</button></div>`;
    } else {
      const sel = ui.g.rhSel != null || ui.g.rhFirst != null,
        skip = opts.findIndex(o => o.skip);
      const chips =
        splits.length > 1
          ? `<div class="rhsplit">${splits.map(split => `<button class="opt" data-act="race-split" data-k="${split}" aria-pressed="${ui.g.rhSplit === split}">${split === 7 ? 'Move 7' : split + '+' + (7 - split)}</button>`).join('')}</div>`
          : '';
      bar = `${ui.rhFloat ? chips : ''}<div class="actionbar rhbar"><span class="rhmsg">${holdSplit && /moves/.test(options.prompt || '') ? esc(options.prompt) : ''}</span>${sel ? '<button class="btn ghost rhsm" data-act="race-back">Back</button>' : ''}${skip >= 0 ? `<button class="rhskip" data-act="race-move" data-o="${skip}">Skip</button>` : ''}${sel || opts.filter(o => !o.skip).length < 2 ? '' : '<button class="btn ghost rhsm" data-act="race-list">Other move</button>'}${def >= 0 ? `<button id="rhgo" class="btn rhgo" data-act="race-move" data-o="${def}">${esc(ui.g.rhSplit && ui.g.rhSplit !== 7 && opts[def].parts && opts[def].parts.length === 2 ? 'Split ' + ui.g.rhSplit + '+' + (7 - ui.g.rhSplit) : sorryShort(opts[def]))}</button>` : ''}</div>`;
    }
    const list = '';
    return `${head('Sorry!')}${markPiece('rhsc', `<div class="rhscene" data-n="${ui.g.rhN || 0}">${top}<div class="rhmid bzfree${ui.rhMC ? ' ' + ui.rhMC : ''}">${board}</div><div class="rhdock${ui.rhFloat ? ' rhfloat' : ''}">${bar}</div></div>`)}${list}`;
  },
  after(game) {
    const view = document.getElementById('view'),
      element = document.querySelector('#view .rhscene');
    if (!element) return;
    const fk = ui.vpKey || viewportKey();
    if (!element._ft) element._ft = performance.now();
    const fit = element._fk !== fk || performance.now() - element._ft < 1500 || !view.style.height;
    if (fit) {
      const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
        top = view.getBoundingClientRect().top + (window.scrollY || 0),
        hh = Math.max(300, Math.floor(vh - top - 10)) + 'px';
      if (view.style.height !== hh) view.style.height = hh;
    }
    const mid = element.querySelector('.rhmid'),
      bd = element.querySelector('.raceb');
    if (fit && mid && bd) {
      element._fk = fk;
      const rect = mid.getBoundingClientRect(),
        width = rect.width,
        height = rect.height,
        S = Math.max(12, Math.ceil((23 - width / 32) / 0.9375)),
        frame = 8,
        LEDGE = 64,
        band = height - (width - 2 * S) >= frame + LEDGE + 8;
      const boardWidth = Math.max(200, Math.floor(band ? width - 2 * S : Math.min(width - 2 * S, height - 2 * frame))),
        th = 2 * frame + boardWidth,
        topGap = Math.max(0, (height - th - (band ? LEDGE : 0)) / 2),
        bx = (width - boardWidth) / 2,
        px = v => v.toFixed(1) + 'px',
        set = (element, k, v) => {
          if (element.style.getPropertyValue(k) !== v) element.style.setProperty(k, v);
        };
      if (bd.style.width !== boardWidth + 'px') bd.style.width = boardWidth + 'px';
      if (bd.style.marginTop !== px(topGap + frame)) bd.style.marginTop = px(topGap + frame);
      if (mid.style.alignItems !== 'flex-start') mid.style.alignItems = 'flex-start';
      set(mid, '--tl', px(bx - frame));
      set(mid, '--tt', px(topGap));
      set(mid, '--tw', px(boardWidth + 2 * frame));
      set(mid, '--th', px(th));
      set(mid, '--bzb', px(height - (topGap + th) - 52));
      set(mid, '--bzr', px(bx - frame + 10));
      set(element, '--chb', px(height - (topGap + th) - 48));
      set(element, '--chl', px(bx - frame + 10));
      const mc = band ? 'bzrow' : 'bznone';
      if (!mid.classList.contains(mc)) {
        mid.classList.remove('bzrow', 'bzcol', 'bznone');
        mid.classList.add(mc);
      }
      ui.rhMC = mc;
      element._bw = boardWidth;
      const chips = element.querySelector('.rhsplit');
      if (band !== !!ui.rhFloat) {
        ui.rhFloat = band;
        if (chips)
          setTimeout(() => {
            if (!drag) render();
          }, 0);
      }
    }
    if (bd) {
      const bw = element._bw || bd.getBoundingClientRect().width || 360,
        R = Math.max(19.5, Math.min(25, 7250 / bw)).toFixed(1);
      ui.rhHR = R;
      element.querySelectorAll('.rhhit').forEach(element => {
        if (element.getAttribute('r') !== R) element.setAttribute('r', R);
      });
      const svg = bd.querySelector('svg');
      if (svg && !svg._nr) {
        svg._nr = 1;
        svg.addEventListener(
          'click',
          event => {
            if (event._rh || !event.target.classList || !event.target.classList.contains('rhhit')) return;
            let best = event.target,
              bd2 = 1e9;
            svg.querySelectorAll('.rhhit').forEach(element => {
              const box = element.getBoundingClientRect(),
                distance = Math.hypot(
                  box.left + box.width / 2 - event.clientX,
                  box.top + box.height / 2 - event.clientY,
                );
              if (distance < bd2 - 0.5) {
                bd2 = distance;
                best = element;
              }
            });
            if (best !== event.target) {
              event.stopPropagation();
              event.preventDefault();
              const mouseEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                clientX: event.clientX,
                clientY: event.clientY,
              });
              mouseEvent._rh = 1;
              best.dispatchEvent(mouseEvent);
            }
          },
          true,
        );
      }
    }
    if (bd && !bd._no) {
      bd._no = 1;
      bd.addEventListener('click', event => {
        const game = cur(),
          target = event.target;
        if (
          !game ||
          game.type !== 'race' ||
          game.status !== 'active' ||
          SORRY_MOVE.run ||
          !target.closest ||
          target.closest('[data-act]')
        )
          return;
        const element = target.closest('.rpw'),
          dk = target.closest('.rhcenter');
        if (!element && !dk) return;
        const sc2 = bd.closest('.rhscene'),
          my = game.turn === me;
        let tg = sc2 && sc2.querySelector('.rhcap'),
          kf = [{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }];
        if (my && game.card == null) {
          tg = bd.querySelector('.rhdeck');
          kf = [{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }];
        } else if (my && element && element.id.indexOf('rhp-' + me + '-') === 0 && !element.classList.contains('mv')) {
          tg = element.querySelector('.rhsq');
          kf = [0, -1.7, 1.7, -1, 0].map(x => ({ transform: `translateX(${x}px) scale(1.18)` }));
        }
        playEffect('tok', { pitch: 0.6, vol: 0.45 });
        if (tg && tg.animate && !LESS_MOTION) tg.animate(kf, { duration: 240, easing: 'ease-out' });
      });
    }
    if (bd && !bd._dz) {
      bd._dz = 1;
      bd.addEventListener('dblclick', event => {
        if (
          performance.now() - (ui.g.rhActT || 0) < 700 ||
          (event.target.closest && event.target.closest('[data-act],.rhcenter'))
        )
          event.stopPropagation();
      });
    }
    if (element.querySelector('.rhpile .rhcard.flip') && ui.g.rhFlipS !== ui.g.rhCK) {
      ui.g.rhFlipS = ui.g.rhCK;
      playEffect('thwip');
      setTimeout(() => {
        playEffect('tok', { pitch: 1.5, vol: 0.5 });
      }, 400);
    }
    attempt(() => {
      const k = JSON.stringify({
        id: game.id,
        me,
        sk: ui.g.rhSK,
        sel: ui.g.rhSel == null ? null : ui.g.rhSel,
        first: ui.g.rhFirst == null ? null : ui.g.rhFirst,
        split: ui.g.rhSplit || null,
        cyc: ui.g.rhCyc == null ? null : ui.g.rhCyc,
      });
      if (ui.rhUiS !== k) {
        ui.rhUiS = k;
        Visit.set('gn-rh-ui', k);
      }
    });
    attempt(() => sorryFaceWarm(game));
    attempt(() => warmSorry(game));
    if (!ui.g.rhDead) ui.g.rhAutoK = null;
    if (ui.g.rhDead && game.status === 'active' && game.turn === me && game.card != null) {
      const k = ui.g.rhDead;
      if (ui.g.rhAutoK !== k) {
        ui.g.rhAutoK = k;
        setTimeout(() => {
          playEffect('thunk');
        }, 540);
        setTimeout(() => {
          const currentGame = cur();
          if (!currentGame || currentGame.id !== game.id || ui.g.rhDead !== k || currentGame.turn !== me) return;
          const element = document.querySelector('.rhbar [data-act=race-move],.rhbar [data-act=race-pass]');
          if (element) element.click();
        }, 1100);
      }
    }
    const now0 = { id: game.id, p1: [...game.pawns.p1], p2: [...game.pawns.p2] };
    let seen = ui.g.rhSeen;
    if (!seen) {
      const sn = sorrySnapshotGet(game);
      if (sn && sn.id === game.id) seen = sn;
    }
    ui.g.rhSeen = now0;
    sorrySnapshotSet(game);
    if (!seen || seen.id !== game.id || SORRY_MOVE.run) {
      if (!SORRY_MOVE.run && ui.g.rhSentHold) {
        ui.g.rhSentHold = 0;
        ui.g.rhSent = Date.now();
        setTimeout(() => {
          const currentGame = cur();
          if (currentGame && currentGame.id === game.id && !drag) render();
        }, 950);
      }
      return;
    }
    const movers = [],
      bumped = [];
    P.forEach(p =>
      game.pawns[p].forEach((b, i) => {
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
          const currentGame = cur();
          if (currentGame && currentGame.id === game.id && !drag) render();
        }, 950);
      }
    };
    if (!movers.length && !bumped.length) {
      settle();
      return;
    }
    if (movers.length === 2 && movers[0].p === movers[1].p && movers[0].b === movers[1].a) movers.reverse();
    animateSorry(game, movers, bumped, settle);
  },
  async act(action, element, game) {
    if (action === 'race-start' || action === 'race-again') return this.start();
    ui.g.rhActT = performance.now();
    const focused = document.activeElement;
    if (focused && focused !== document.body && focused.blur && focused.closest && focused.closest('#view'))
      focused.blur();
    if (
      game &&
      game.turn === me &&
      game.status === 'active' &&
      SORRY_MOVE.run &&
      action === 'race-draw' &&
      game.card == null
    ) {
      ui.g.rhQ = game.id;
      playEffect('tick');
      return;
    }
    if (!game || game.turn !== me || game.status !== 'active' || SORRY_MOVE.run) return;
    const side = me === sorryRed(game) ? 'p1' : 'p2',
      otherSide = side === 'p1' ? 'p2' : 'p1';
    if (action === 'race-pawn') {
      ui.g.rhCyc = null;
      ui.g.rhSel = +element.dataset.i;
      sorryQuick();
      sorryNextFrame(() => {
        playEffect('plip');
      });
      return;
    }
    if (action === 'race-pick') {
      ui.g.rhCyc = null;
      ui.g.rhFirst = +element.dataset.i;
      sorryQuick();
      sorryNextFrame(() => {
        playEffect('plip', { pitch: 1.15 });
      });
      return;
    }
    if (action === 'race-split') {
      ui.g.rhCyc = null;
      ui.g.rhSplit = +element.dataset.k;
      ui.g.rhFirst = null;
      ui.g.rhSel = null;
      sorryQuick();
      sorryNextFrame(() => {
        playEffect('tok', { pitch: 1.2 });
      });
      return;
    }
    if (action === 'race-back') {
      ui.g.rhCyc = null;
      if (ui.g.rhFirst != null) ui.g.rhFirst = null;
      else ui.g.rhSel = null;
      sorryQuick();
      sorryNextFrame(() => {
        playEffect('tok', { pitch: 0.8 });
      });
      return;
    }
    if (action === 'race-list') {
      const O = ui.g.rhOpts || [],
        real = O.map((o, i) => i).filter(i => !O[i].skip);
      if (real.length < 2) return;
      const nx = real[(real.indexOf(sorryDefault(game, O)) + 1) % real.length],
        o = O[nx];
      ui.g.rhCyc = nx;
      ui.g.rhSel = null;
      ui.g.rhFirst = null;
      if (game.card === 7) ui.g.rhSplit = o.moves && o.moves.length === 2 ? Math.max(o.parts[0], o.parts[1]) : 7;
      sorryQuick();
      sorryNextFrame(() => {
        playEffect('tok', { pitch: 1.1 });
      });
      return;
    }
    if (action === 'race-draw' && game.card == null) {
      let deck = [...(game.deck || [])];
      if (!deck.length) deck = sorryDeck();
      const rhMs = sorryLucky(game, deck);
      const c = deck.shift();
      ui.g.rhAgain = false;
      let now0 = false;
      attempt(() => (now0 = sorryCardNow(deck.length, c)));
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
        navigator.vibrate(8);
        if (!SORRY_WARMED || SORRY_WARMED < 2) {
          SORRY_WARMED = 2;
          await nf();
        }
        playSorryCardSound();
        await nf();
        if (hold && drag && drag.rh) drag = null;
      } else {
        navigator.vibrate(8);
      }
      await upd(game, { deck, card: c, ms: rhMs, msg: `${nameOf(me)} drew ${sorryCardName(c)}` });
      return;
    }
    const finish = async (pw, msg, fxv) => {
      const again = game.card === 2;
      const patch = { card: null, msg, last: game.card };
      const mapBack = { [me]: pw[side], [other(me)]: pw[otherSide] };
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
      const pr = store.update(game.id, patch);
      sorryNextFrame(() => {
        playSound('tap');
        if (fxv) {
          navigator.vibrate(fxv);
        }
      });
      await pr;
    };
    const toSide = () => ({ [side]: [...game.pawns[me]], [otherSide]: [...game.pawns[other(me)]] });
    if (action === 'race-pass') {
      await finish(toSide(), `${nameOf(me)} had no move`);
      return;
    }
    if (action === 'race-move') {
      const o = (ui.g.rhOpts || [])[+element.dataset.o];
      if (!o) return;
      let pw = toSide();
      let notes = [];
      if (o.swap) {
        const [i, j] = o.swap,
          mv = pw[side][i],
          ov = pw[otherSide][j];
        pw[otherSide][j] = mv;
        const r = applySorryMove(pw, side, i, ov);
        pw = r.pw;
        notes = r.notes;
        pw[otherSide][j] = pw[otherSide][j] === ov ? mv : pw[otherSide][j];
      } else
        for (const [i, d] of o.moves) {
          const r = applySorryMove(pw, side, i, d);
          pw = r.pw;
          notes.push(...r.notes);
        }
      let msg = `${nameOf(me)}: ${o.t}`;
      if (notes.includes('slide')) msg += ', slid!';
      if (notes.includes('bump') || notes.includes(otherSide)) msg += ' Bumped back to Start!';
      ui.g.rhSel = null;
      ui.g.rhFirst = null;

      ui.g.rhCyc = null;
      await finish(pw, msg, notes.length ? [20, 30, 20] : 10);
    }
  },
};
/* pawn motion: time-based (elapsed ms, dt clamped to 50ms), one thing at a time, renders deferred while it runs */
function animateSorry(game, movers, bumped, settle) {
  const el = (p, i) => document.getElementById(`rhp-${p}-${i}`);
  const place = (element, x, y, h = 0, sx = 1, sy = 1) => {
    if (!element) return;
    element.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const q = element.querySelector('.rhsq');
    if (q)
      q.style.transform =
        sx === 1 && sy === 1 && !h
          ? ''
          : `translate(0px,${(-h).toFixed(2)}px) scale(1.18) translate(0px,5px) scale(${sx.toFixed(3)},${sy.toFixed(3)}) translate(0px,-5px)`;
  };
  const segs = (mover, sw) => {
    const seat = sorrySeat(game, mover.p),
      xy = v => sorryPawnPlace(game, mover.p, v, mover.i),
      out = [];
    if (sw) return [{ f: xy(mover.a), t: xy(mover.b), d: 900, h: 18, k: 'arc' }];
    if (mover.a === -1) return [{ f: xy(mover.a), t: xy(mover.b), d: 420, h: 14, k: 'arc' }];
    const chain = (step, max) => {
      for (let k = 1; k <= max; k++) {
        const f = step(k);
        if (f == null) continue;
        let sl = null;
        if (f >= 0 && f < 60) sl = SORRY_SLIDES.find(s => s[1] === f && s[0] !== SORRY_SIDE[seat]);
        if (f === mover.b || (sl && sl[2] === mover.b)) {
          let prev = mover.a;
          for (let j = 1; j <= k; j++) {
            const v = step(j);
            out.push({ f: xy(prev), t: xy(v), d: Math.max(72, Math.min(120, 900 / k)), h: 4.2, k: 'step' });
            prev = v;
          }
          if (sl && f !== mover.b) {
            out.push({ f: xy(f), t: xy(mover.b), d: 110 * (sl[2] - sl[1]), h: 0, k: 'glide' });
          }
          return true;
        }
      }
      return false;
    };
    if (chain(k => sorryForward(seat, mover.a, k), 13) || chain(k => sorryBack(seat, mover.a, k), 4)) return out;
    return [{ f: xy(mover.a), t: xy(mover.b), d: 700, h: 16, k: 'arc' }];
  };
  const eo = u => 1 - (1 - u) * (1 - u),
    io = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  const run = (board, list, vEnd) =>
    new Promise(res => {
      if (!board || !list.length) return res();
      let stepIndex = 0,
        t = 0,
        last = performance.now();
      if (board && vEnd != null && !(vEnd < 0 || vEnd === 105)) scl(board, vEnd);
      const tick = now => {
        const r = SORRY_MOVE.run;
        if (!r || r.gid !== game.id || !board.isConnected || route.screen !== 'game') {
          place(board, list[list.length - 1].t[0], list[list.length - 1].t[1]);
          return res();
        }

        t += Math.min(50, Math.max(0, now - last)) * animationSpeed();
        last = now;
        const step = list[stepIndex];
        let progress = Math.min(1, t / step.d);
        const [x0, y0] = step.f,
          [x1, y1] = step.t;
        let x,
          y,
          h = 0,
          sx = 1,
          sy = 1;
        if (step.k === 'glide') {
          const w = io(progress);
          x = x0 + (x1 - x0) * w;
          y = y0 + (y1 - y0) * w;
        } else if (step.k === 'arc') {
          const w = io(progress);
          x = x0 + (x1 - x0) * w;
          y = y0 + (y1 - y0) * w;
          h = Math.sin(progress * Math.PI) * step.h;
          if (progress > 0.86) {
            const q = (progress - 0.86) / 0.14;
            sy = 1 - 0.12 * Math.sin(q * Math.PI);
            sx = 2 - sy;
          }
        } else {
          const w = eo(progress);
          x = x0 + (x1 - x0) * w;
          y = y0 + (y1 - y0) * w;
          h = Math.sin(progress * Math.PI) * step.h;
          if (step.k === 'step' && progress > 0.82) {
            const q = (progress - 0.82) / 0.18;
            sy = 1 - 0.1 * Math.sin(q * Math.PI);
            sx = 2 - sy;
          }
        }
        place(board, x, y, h, sx, sy);

        if (progress >= 1) {
          playEffect(step.k === 'step' ? 'tick' : 'clack', { pitch: step.k === 'step' ? 1 + stepIndex * 0.04 : 1 });
          stepIndex++;
          t = 0;
          if (stepIndex >= list.length) {
            place(board, x1, y1);
            if (vEnd != null) scl(board, vEnd);
            if (vEnd === 105) sorryHomeEffects(board);
            return res();
          }
          if (list[stepIndex].k === 'glide') {
            playEffect('whoosh');
          }
        }
        requestAnimationFrame(tick);
      };
      place(board, list[0].f[0], list[0].f[1]);
      requestAnimationFrame(tick);
    });
  const scl = (element, v) => {
    const q = element && element.querySelector('.rhsc');
    if (q) q.setAttribute('transform', v < 0 || v === 105 ? 'scale(.72)' : '');
  };
  movers.forEach(mover => {
    const [x, y] = sorryPawnPlace(game, mover.p, mover.a, mover.i);
    const e = el(mover.p, mover.i);
    place(e, x, y);
    scl(e, mover.a);
  });
  bumped.forEach(m => {
    const [x, y] = sorryPawnPlace(game, m.p, m.a, m.i);
    const e = el(m.p, m.i);
    place(e, x, y);
    scl(e, m.a);
  });
  const both = new Set(movers.map(mover => mover.p)).size > 1;
  const run0 = { gid: game.id, homeBefore: {} };
  SORRY_MOVE.run = run0;
  movers.forEach(mover => {
    if (mover.b !== 105) return;
    run0.homeBefore[mover.p] = game.pawns[mover.p].filter(v => v === 105).length - 1;
    showSorryHome(mover.p, run0.homeBefore[mover.p]);
  });
  if (!drag) drag = { rh: 1 };
  showSorryBusy(game, movers, 1);
  const element = document.querySelector('.raceb .rhfx');
  (async () => {
    try {
      if (both) {
        if (element) sorryEffects(element, 'SWAP!', 'swap');
        await Promise.all(movers.map(mover => run(el(mover.p, mover.i), segs(mover, 1), mover.b)));
      } else for (const mover of movers) await run(el(mover.p, mover.i), segs(mover), mover.b);
      if (bumped.length && SORRY_MOVE.run === run0) {
        if (element) sorryEffects(element, 'SORRY!', 'bump');
        playEffect('boing');
        hitFeel('light');
        attempt(() => {
          const hitp = new Set(bumped.map(m => m.p)),
            mp = movers.length ? movers[0].p : other(bumped[0].p);
          let dl = 60;
          hitp.forEach(q => {
            const d = dl;
            setTimeout(() => sorryReact(q, 'ouch', 700 - d), d);
            dl += 50;
          });
          if (!hitp.has(mp)) setTimeout(() => sorryReact(mp, 'cheer', 570), 190);
        });
        navigator.vibrate([25, 40, 25]);
        bumped.forEach(m => {
          const [x, y] = sorryPawnPlace(game, m.p, m.a, m.i);
          place(el(m.p, m.i), x, y, 0, 1.3, 0.7);
        });
        await new Promise(r => setTimeout(r, 130));
        await Promise.all(
          bumped.map(m =>
            run(
              el(m.p, m.i),
              [
                {
                  f: sorryPawnPlace(game, m.p, m.a, m.i),
                  t: sorryPawnPlace(game, m.p, -1, m.i),
                  d: 560,
                  h: 34,
                  k: 'arc',
                },
              ],
              -1,
            ),
          ),
        );
      }
    } catch (error) {
      console.error(error);
    }
    await new Promise(r => sorryNextFrame(r));
    if (performance.now() - sorryHoldFrame < 160) {
      await new Promise(r => sorryNextFrame(r));
      await new Promise(r => sorryNextFrame(r));
    }
    if (SORRY_MOVE.run === run0) {
      SORRY_MOVE.run = null;
      movers.forEach(mover => showSorryHome(mover.p, game.pawns[mover.p].filter(v => v === 105).length));
      showSorryBusy(game, movers, 0);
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
    sorryQueued(game);
    if (hold)
      setTimeout(() => {
        const currentGame = cur();
        if (currentGame && currentGame.id === game.id && !drag) render();
      }, 950);
  })();
}
let SORRY_HOLD = 0,
  sorryHoldFrame = 0;
/*
 * a choice that only changes this phone's picture (select, split, back, other move) redraws the game
 * view alone, without the shell's per-render bookkeeping
 */
function sorryQuick() {
  const game = cur(),
    view = document.getElementById('view'),
    race = G.race,
    morphInto = window.morphInto;
  if (drag) {
    ui.needRender = true;
    return;
  }
  if (
    !game ||
    game.type !== 'race' ||
    route.screen !== 'game' ||
    !view ||
    !morphInto ||
    !morphInto.begin ||
    view.waitGame !== game.id
  ) {
    render();
    return;
  }
  let h,
    ok = false;
  morphInto.begin(true);
  try {
    h = race.view(game);
  } catch (error) {
    morphInto.end(false);
    render();
    return;
  }
  attempt(() => {
    morphInto(view, h, t => {
      layoutGame(game, t);
      if (race['mpr' + 'ep']) race['mpr' + 'ep'](t, view);
    });
    ok = true;
  });
  morphInto.end(ok);
  if (!ok) {
    render();
    return;
  }
  race.after(game);
}
function sorryNextFrame(fn) {
  let d = 0;
  const go = () => {
      if (d) return;
      d = 1;
      attempt(() => fn());
    },
    mc = () => {
      try {
        const channel = new MessageChannel();
        channel.port1.onmessage = () => {
          channel.port1.close();
          go();
        };
        channel.port2.postMessage(0);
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
function showSorryBusy(game, movers, on) {
  ui.g.rhN = (ui.g.rhN || 0) + 1;
  const element = document.querySelector('#view .rhscene');
  if (!element) return;
  element.classList.toggle('rhbusy', !!on);
  const ring = player => {
    for (const badge of element.querySelectorAll('.rhav'))
      badge.classList.toggle('on', badge.classList.contains(player === me ? 'me' : 'opp'));
  };
  if (!on) {
    if (game.status === 'active') ring(game.turn);
    return;
  }
  const cap = element.querySelector('.rhcap.go');
  if (
    cap &&
    game.status === 'active' &&
    game.turn === me &&
    game.card == null &&
    movers.some(mover => mover.p !== me)
  ) {
    /* the sign and the ring go on to you when the pawn has arrived */
    cap.textContent = nameOf(other(me)) + ' is moving';
    cap.classList.remove('go');
    ring(other(me));
  }
}
function sorryQueued(game) {
  if (ui.g.rhQ !== game.id) return;
  ui.g.rhQ = null;
  const currentGame = cur();
  if (
    !currentGame ||
    currentGame.id !== game.id ||
    currentGame.status !== 'active' ||
    currentGame.turn !== me ||
    currentGame.card != null ||
    SORRY_MOVE.run
  )
    return;
  const element = document.querySelector('#view [data-act=race-draw]');
  if (element) element.click();
}
/* HUD avatar reactions */
const sorryReactTimers = {},
  SORRY_FACE = { k: null, f: {} };
/*
 * the mood faces are the same CH.mini drawings, kept as ready pictures: showing one is a single
 * element, not 50 new SVG nodes in the busiest frames of the game
 */
function sorryMoodPicture(seat, m) {
  const s = CH.mini(seat, m),
    match = /<image[^>]*href="(data:image\/[^"]+)"/.exec(s);
  /* still being drawn: no picture yet */
  return match && !/\sdata-c3[kw]=/.test(s) ? match[1] : '';
}
function sorryFaceWarm(game) {
  if (SORRY_FACE.k === game.id) return;
  SORRY_FACE.k = game.id;
  SORRY_FACE.f = {};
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
  jobs.push(() => document.querySelectorAll('#view .rhav .rhpf').forEach(pf => sorryTween(pf, W, 140)));
  for (const seat of ['p1', 'p2'])
    for (const m of ['cheer', 'shocked', 'pout'])
      jobs.push(function warmFace() {
        const src = sorryMoodPicture(seat, m);
        if (!src) {
          warmFace.tries = (warmFace.tries || 0) + 1;
          if (warmFace.tries < 40) jobs.push(warmFace);
          return;
        }
        const image = new Image();
        image.className = 'gnkeep rhmf';
        image.alt = '';
        image.decoding = 'async';
        image.src = src;
        SORRY_FACE.f[seat + m] = image;
        const show = () => {
          try {
            if (SORRY_FACE.k !== game.id || image.parentNode || SORRY_MOVE.run) return;
            let element = document.getElementById('rhfw');
            if (!element) {
              element = document.createElement('div');
              element.id = 'rhfw';
              element.setAttribute('aria-hidden', 'true');
              document.body.appendChild(element);
            }
            element.appendChild(image);
            sorryTween(element, W, 150);
            setTimeout(() => {
              if (image.parentNode === element) image.remove();
            }, 200);
          } catch (error) {
            report(error);
          }
        };
        if (image.decode) image.decode().then(show, () => {});
        else image.onload = show;
      });
  const step = () => {
    if (SORRY_FACE.k !== game.id || !jobs.length) return;
    if (SORRY_MOVE.run || drag || route.screen !== 'game') {
      setTimeout(step, 400);
      return;
    }
    attempt(() => jobs.shift()());
    setTimeout(step, 260);
  };
  setTimeout(step, 1500);
}
function setSorryFace(element, seat, m) {
  const old = element.querySelector(':scope>.rhmf');
  if (old) old.remove();
  const im = m && SORRY_FACE.f[seat + m];
  if (im && im.complete && im.naturalWidth) element.appendChild(im);
}
function sorryReact(seat, kind, md) {
  try {
    md = md || 0;
    if (seat !== 'p1' && seat !== 'p2') return;
    const sel = '#view .rhav.' + (seat === me ? 'me' : 'opp') + ' .rhpf',
      element = document.querySelector(sel),
      ch = element && element.querySelector('.chava'),
      game = cur();
    if (!element || !game || game.type !== 'race') return;
    /* a finished game already shows the win / lose faces: only the motion is added */
    if (ch && game.status === 'active') {
      setSorryFace(element, seat, kind === 'cheer' ? 'cheer' : kind === 'ouch' ? 'shocked' : 'pout');
      clearTimeout(sorryReactTimers[seat]);
      sorryReactTimers[seat] = setTimeout(() => {
        const p2 = document.querySelector(sel);
        if (p2) setSorryFace(p2, seat, '');
      }, 1300 + md);
    }
    if (LESS_MOTION) return;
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
      if (q) sorryTween(q, K, kind === 'cheer' ? 640 : 900);
    };
    if (md) setTimeout(go, md);
    else go();
  } catch (error) {
    report(error);
  }
}
/*
 * eased, time-based (elapsed ms) keyframe motion written as a plain transform: no compositor layer
 * comes or goes, so nothing else on the screen is redrawn
 */
function sorryTween(element, K, dur) {
  const startTime = performance.now(),
    ez = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  element.textSetAt = startTime;
  const step = now => {
    if (element.textSetAt !== startTime || !element.isConnected) return;
    const progress = Math.min(1, Math.max(0, (now - startTime) / dur));
    let i = 1;
    while (i < K.length - 1 && K[i][0] < progress) i++;
    const a = K[i - 1],
      b = K[i],
      w = ez(Math.min(1, Math.max(0, (progress - a[0]) / (b[0] - a[0] || 1)))),
      L = k => a[k] + (b[k] - a[k]) * w;
    element.style.transform =
      progress >= 1
        ? ''
        : `translate(${L(4).toFixed(2)}px,${L(1).toFixed(2)}px) scale(${L(2).toFixed(3)},${L(3).toFixed(3)})`;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
/* the dots under a player's name: one for each pawn that has arrived at home */
function showSorryHome(player, count) {
  const row = document.querySelector('#view .rhav.' + (player === me ? 'me' : 'opp') + ' .rhdots');
  if (!row) return;
  [...row.children].forEach((dot, k) => dot.classList.toggle('in', k < count));
  row.setAttribute('aria-label', count + ' of 4 home');
}
function sorryHomeEffects(board) {
  attempt(() => {
    const hp = (board.id || '').split('-')[1],
      game = cur();
    if (SORRY_MOVE.run) delete SORRY_MOVE.run.homeBefore[hp];
    if (game && game.type === 'race') showSorryHome(hp, game.pawns[hp].filter(v => v === 105).length);
    setTimeout(() => sorryReact(hp, 'cheer'), 70);
    if (
      game &&
      game.type === 'race' &&
      game.status === 'done' &&
      game.winner === hp &&
      game.pawns[hp].every(v => v === 105)
    )
      setTimeout(() => sorryReact(other(hp), 'droop'), 120);
  });
  SORRY_HOLD = performance.now() + 330;
  sorryHoldFrame = performance.now();
  sparkleOver(board, 10);
  sorryNextFrame(() => {
    playEffect('note', { pitch: 1.5 });
    setTimeout(() => {
      playEffect('note', { pitch: 2 });
    }, 90);
    navigator.vibrate(18);
    sorryNextFrame(() => {
      attempt(() => {
        const p = (board.id || '').split('-')[1],
          elements = document.querySelectorAll('#view .rhav.' + (p === me ? 'me' : 'opp') + ' .rhdots i.in'),
          element = elements[elements.length - 1];
        if (element && !LESS_MOTION)
          sorryTween(
            element,
            [
              [0, 0, 1, 1, 0],
              [0.4, 0, 2.1, 2.1, 0],
              [1, 0, 1, 1, 0],
            ],
            420,
          );
      });
    });
  });
}
/* the result card waits for the last pawn to finish (and a short Home beat) */
holdResultCard('race', () => !!SORRY_MOVE.run || performance.now() < SORRY_HOLD);
function sorryEffects(element, txt, cls) {
  const box = document.createElement('div');
  box.className = 'rhban ' + cls;
  box.innerHTML = `<span>${txt}</span>`;
  element.appendChild(box);
  setTimeout(() => box.remove(), 1000);
}
/* note: Sorry! stores g.pawns by player (p1/p2) and plays them on seats: g.red's seat is the top side. */
/* ease-of-play helpers: default (yellow) move, short labels, dead-card text, event summary */
function sorryDefault(game, opts) {
  const real = opts.map((o, i) => ({ o, i })).filter(x => !x.o.skip);
  if (!real.length) return -1;
  if (ui.g.rhCyc != null && opts[ui.g.rhCyc] && !opts[ui.g.rhCyc].skip) return ui.g.rhCyc;
  const pi = options =>
    options.swap ? options.swap[0] : options.moves && options.moves.length ? options.moves[0][0] : -1;
  if (game.card === 7 && ui.g.rhSplit && ui.g.rhSplit !== 7) {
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
function sorryShort(options) {
  if (!options) return 'Move';
  if (options.swap) return 'Swap places';
  if (options.tag === 'out') return 'Start a pawn';
  if (options.tag === 'bump') return 'Sorry!';
  if (options.moves && options.moves.length === 2) return `Split ${options.parts[0]}+${options.parts[1]}`;
  if (options.moves && options.moves.length === 1) return `Move ${options.tag || ''}`.trim();
  return 'Move';
}
function sorryDeadMessage(card) {
  return card === 'S'
    ? 'No pawn in Start for a Sorry! card.'
    : card === 11
      ? 'No pawn can use an 11.'
      : `No pawn can use ${card === 8 || card === 11 ? 'an' : 'a'} ${card}.`;
}
function sorryEvent(game, m) {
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
    const match = m.match(/forward (\d+)/),
      found = m.match(/back (\d+)/);
    r = match ? `${W} moved ${match[1]}` : found ? `${W} went back ${found[1]}` : m.replace(/\.$/, '');
  }
  return r + again;
}
