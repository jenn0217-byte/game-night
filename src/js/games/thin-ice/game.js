/* THIN ICE */
const ICE_RADIUS = 3,
  ICE_CELLS = (() => {
    const c = [];
    for (let q = -ICE_RADIUS; q <= ICE_RADIUS; q++)
      for (let r = -ICE_RADIUS; r <= ICE_RADIUS; r++) {
        const s = -q - r;
        if (Math.abs(s) <= ICE_RADIUS) c.push([q, r]);
      }
    return c;
  })();
const ICE_KEY = (q, r) => q + '_' + r,
  ICE_DIRECTIONS = [
    [1, 0],
    [1, -1],
    [0, -1],
    [-1, 0],
    [-1, 1],
    [0, 1],
  ];
function iceSettle(ice) {
  const has = k => ice[k] === 1;
  let changed = true;
  const fell = [];
  while (changed) {
    changed = false;
    const sup = {};
    const q = [];
    for (const [a, b] of ICE_CELLS) {
      const k = ICE_KEY(a, b);
      if (!has(k)) continue;
      const edge = ICE_DIRECTIONS.some(([dq, dr]) => {
        const n = [a + dq, b + dr];
        return Math.max(Math.abs(n[0]), Math.abs(n[1]), Math.abs(-n[0] - n[1])) > ICE_RADIUS;
      });
      if (edge) {
        sup[k] = 1;
        q.push([a, b]);
      }
    }
    while (q.length) {
      const [a, b] = q.shift();
      for (const [dq, dr] of ICE_DIRECTIONS) {
        const k = ICE_KEY(a + dq, b + dr);
        if (has(k) && !sup[k]) {
          sup[k] = 1;
          q.push([a + dq, b + dr]);
        }
      }
    }
    for (const [a, b] of ICE_CELLS) {
      const k = ICE_KEY(a, b);
      if (!has(k)) continue;
      let n = 0;
      for (const [dq, dr] of ICE_DIRECTIONS) {
        const x = a + dq,
          y = b + dr;
        if (Math.max(Math.abs(x), Math.abs(y), Math.abs(-x - y)) > ICE_RADIUS) n++;
        else if (has(ICE_KEY(x, y))) n++;
      }
      if (!sup[k] || n < 2) {
        ice[k] = 0;
        fell.push(k);
        changed = true;
      }
    }
  }
  return fell;
}
/* hex tray: still drawn for games saved before (no sq flag) */
function iceHexView(game) {
  const can = game.status === 'active' && game.turn === me,
    size = 18,
    hx = (q, r) => [size * 1.732 * (q + r / 2), size * 1.5 * r];
  const fallen = game.status === 'done';
  const poly = (x, y) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 180) * (60 * i - 30);
      return `${(x + size * 0.96 * Math.cos(a)).toFixed(1)},${(y + size * 0.96 * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  /* blocks that fell on the last move drop through once per phone (both players see it), then are gone */
  const mk = game.id + ':' + game.taps,
    showFall = ui.g.iceFx !== mk;
  ui.g.iceFx = mk;
  const fresh = new Set(showFall ? game.fell || [] : []),
    order = game.fell || [];
  let cells = '',
    holes = '';
  for (const [q, r] of ICE_CELLS) {
    const k = ICE_KEY(q, r),
      [x, y] = hx(q, r),
      on = game.ice[k] === 1,
      center = q === 0 && r === 0;
    if (!on) {
      if (fresh.has(k) && !(center && fallen)) {
        const d = order.indexOf(k) * 0.09;
        holes += `<g class="icedrop" style="--d:${d}s"><polygon class="ice gone" points="${poly(x, y)}"/><circle class="icesplash" cx="${x}" cy="${y}" r="${size * 0.9}"/></g>`;
      }
      continue;
    }
    cells += `<polygon class="ice${can ? ' tap' : ''}" points="${poly(x, y)}" ${can ? `data-act="ice-tap" data-k="${k}"` : ''}/>`;
  }
  const pg = game.ice['0_0'] === 1 || !fallen;
  const peng = `<g class="peng${fallen ? ' fall' : ''}" transform="translate(0,-4)"><ellipse cx="0" cy="6" rx="11" ry="13" fill="#111"/><ellipse cx="0" cy="9" rx="7" ry="9" fill="#fff"/><circle cx="-3.5" cy="-1" r="1.8" fill="#fff"/><circle cx="3.5" cy="-1" r="1.8" fill="#fff"/><circle cx="-3.3" cy="-1" r=".9" fill="#111"/><circle cx="3.7" cy="-1" r=".9" fill="#111"/><path d="M-2.5 2.5h5l-2.5 3z" fill="#FF9F1C"/><path d="M-6 18l-4 2M6 18l4 2" stroke="#FF9F1C" stroke-width="2.4" stroke-linecap="round"/></g>`;
  const tk = order[0],
    tp =
      tk && game.ice[tk] !== 1 && !showFall && game.status === 'active' && game.turn === me
        ? tk.split('_').map(Number)
        : null,
    mark = tp ? `<polygon class="icelast" points="${poly(...hx(tp[0], tp[1]))}"/>` : '';
  const top = fallen
    ? banner(game.winner, `${nameHtml(other(game.winner))} dropped the penguin. ${nameHtml(game.winner)} won!`)
    : can
      ? banner('go', 'Your turn. Tap a block')
      : banner('wait', `${nameHtml(game.turn)} is choosing a block`);
  return `${head('Don’t Break the Ice')}${top}<svg class="icebox" viewBox="-142 -124 284 248" role="img" aria-label="Ice tray"><defs><linearGradient id="iceg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2FBFF"/><stop offset="1" stop-color="#BFE6FA"/></linearGradient></defs>
      <polygon points="${Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 180) * (60 * i);
        return `${(138 * Math.cos(a)).toFixed(1)},${(138 * Math.sin(a)).toFixed(1)}`;
      }).join(' ')}" fill="#1F6BFF"/><polygon points="${Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 180) * (60 * i);
        return `${(126 * Math.cos(a)).toFixed(1)},${(126 * Math.sin(a)).toFixed(1)}`;
      }).join(' ')}" fill="#0A2A55"/>
      ${mark}${cells}${holes}${pg ? peng : ''}</svg><p class="sub icecount">${Object.values(game.ice).filter(v => v).length} blocks left${game.lastFell ? ` · ${game.lastFell} fell last turn` : ''}</p>${fallen ? doneRow(game) : ''}`;
}
/* square toy tray. */
/*
 * Don’t Break the Ice model: 6x6 tray, 32 single blocks + one 2x2 centre block 'C' (cells 2-3,2-3)
 * holding the figure. A block holds while it is wedged on some axis: something anchored on both
 * opposite sides (rim or a holding block). The centre block counts any of its 2 cells per side.
 * Weakly wedged blocks next to a hit can be knocked loose (rnd).
 */
const IN = 6,
  isIceCenter = (x, y) => x >= 2 && x <= 3 && y >= 2 && y <= 3;
const iceKeys = () => {
  const k = [];
  for (let y = 0; y < IN; y++) for (let x = 0; x < IN; x++) if (!isIceCenter(x, y)) k.push(x + '_' + y);
  k.push('C');
  return k;
};
const iceAt = (ice, x, y) =>
  x < 0 || y < 0 || x >= IN || y >= IN
    ? 'rim'
    : isIceCenter(x, y)
      ? ice.C === 1
        ? 'C'
        : null
      : ice[x + '_' + y] === 1
        ? x + '_' + y
        : null;
function iceSides(k) {
  if (k === 'C')
    return {
      L: [
        [1, 2],
        [1, 3],
      ],
      R: [
        [4, 2],
        [4, 3],
      ],
      U: [
        [2, 1],
        [3, 1],
      ],
      D: [
        [2, 4],
        [3, 4],
      ],
    };
  const [x, y] = k.split('_').map(Number);
  return { L: [[x - 1, y]], R: [[x + 1, y]], U: [[x, y - 1]], D: [[x, y + 1]] };
}
function iceAxes(b, ice, hold) {
  const s = iceSides(ice),
    an = side =>
      s[side].some(([x, y]) => {
        const ice = iceAt(b, x, y);
        return ice === 'rim' || (ice && hold[ice]);
      });
  return (an('L') && an('R') ? 1 : 0) + (an('U') && an('D') ? 1 : 0);
}
/* remove unsupported blocks until stable. returns keys that fell, in order */
function iceSettleSquare(broken) {
  const fell = [];
  let ch = true;
  while (ch) {
    ch = false;
    const hold = {};
    for (const k of iceKeys()) if (broken[k] === 1) hold[k] = 1;
    for (const k of iceKeys()) {
      if (broken[k] !== 1) continue;
      if (!iceAxes(broken, k, hold)) {
        broken[k] = 0;
        fell.push(k);
        ch = true;
      }
    }
  }
  return fell;
}
/* a tap: knock k out; neighbours that are only wedged on one axis may get jarred loose (chance from rnd); then settle */
function iceTapSquare(ice, k, rnd) {
  const broken = { ...ice };
  broken[k] = 0;
  const fell = [k];
  const s = iceSides(k);
  for (const side of ['L', 'R', 'U', 'D'])
    for (const [x, y] of s[side]) {
      const ice = iceAt(broken, x, y);
      if (!ice || ice === 'rim' || ice === 'C' || fell.includes(ice)) continue;
      const hold = {};
      for (const q of iceKeys()) if (broken[q] === 1) hold[q] = 1;
      const ax = iceAxes(broken, ice, hold);
      let n = 0;
      for (const sd of ['L', 'R', 'U', 'D'])
        for (const [x2, y2] of iceSides(ice)[sd]) {
          const ice = iceAt(broken, x2, y2);
          if (ice && ice !== 'rim') n++;
        }
      const p = ax >= 2 ? 0.02 : n <= 1 ? 0.45 : n === 2 ? 0.2 : 0.08;
      if (rnd() < p) {
        broken[ice] = 0;
        fell.push(ice);
      }
    }
  fell.push(...iceSettleSquare(broken));
  /* centre: thin bridge = few neighbours left; may give way */
  if (broken.C === 1) {
    let n = 0;
    for (const sd of ['L', 'R', 'U', 'D'])
      for (const [x, y] of iceSides('C')[sd]) {
        const ice = iceAt(broken, x, y);
        if (ice) n++;
      }
    const p = n >= 7 ? 0 : n === 6 ? 0.08 : n === 5 ? 0.22 : n === 4 ? 0.34 : n === 3 ? 0.55 : 0.8;
    if (rnd() < p) {
      broken.C = 0;
      fell.push('C');
    }
  }
  if (broken.C !== 1)
    for (const q of iceKeys())
      if (broken[q] === 1) {
        broken[q] = 0;
        fell.push(q);
      }
  return { b: broken, fell };
}
/* the toy seen from above at a steeper angle so the grid reads as a grid. Thin tray, short icicle legs. */
const ICE_VIEW = { C: 40, R: 17, k: 0.68, TZ: 14, RZ: 17, BZ: -5, FZ: -62 };
const iceProject = (X, Y, Z) => [X, Y * ICE_VIEW.k - Z];
const icePoint = (X, Y, rimZ) => {
  const p = iceProject(X, Y, rimZ);
  return p[0].toFixed(1) + ',' + p[1].toFixed(1);
};
const icePoly = (pts, attrs) => `<polygon points="${pts.map(p => icePoint(...p)).join(' ')}" ${attrs}/>`;
const iceHash = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
};
function iceHitBox(block) {
  const cellSize = ICE_VIEW.C;
  if (block === 'C') return [2 * cellSize, 2 * cellSize, 2 * cellSize, 2 * cellSize];
  const [x, y] = block.split('_').map(Number);
  return [x * cellSize, y * cellSize, cellSize, cellSize];
}
/* one snowy beveled block: top face + front face, hollow look on the front */
function iceBlock(block, extra) {
  const [left, topNow, w, h] = iceHitBox(block),
    g = 1.1,
    topZ = ICE_VIEW.TZ,
    x0 = left + g,
    y0 = topNow + g,
    x1 = left + w - g,
    y1 = topNow + h - g,
    bevel = 4.5,
    big = block === 'C';
  const top = icePoly(
      [
        [x0, y0, topZ],
        [x1, y0, topZ],
        [x1, y1, topZ],
        [x0, y1, topZ],
      ],
      'fill="url(#iceTop)"',
    ),
    inner = icePoly(
      [
        [x0 + bevel, y0 + bevel, topZ],
        [x1 - bevel, y0 + bevel, topZ],
        [x1 - bevel, y1 - bevel, topZ],
        [x0 + bevel, y1 - bevel, topZ],
      ],
      `fill="url(#iceSnow${big ? 'B' : ''})"`,
    ),
    bl =
      icePoly(
        [
          [x0, y0, topZ],
          [x1, y0, topZ],
          [x1 - bevel, y0 + bevel, topZ],
          [x0 + bevel, y0 + bevel, topZ],
        ],
        'fill="#FFFFFF"',
      ) +
      icePoly(
        [
          [x0, y0, topZ],
          [x0 + bevel, y0 + bevel, topZ],
          [x0 + bevel, y1 - bevel, topZ],
          [x0, y1, topZ],
        ],
        'fill="#F6FBFF"',
      ) +
      icePoly(
        [
          [x0, y1, topZ],
          [x0 + bevel, y1 - bevel, topZ],
          [x1 - bevel, y1 - bevel, topZ],
          [x1, y1, topZ],
        ],
        'fill="#C9DDEA"',
      ) +
      icePoly(
        [
          [x1, y0, topZ],
          [x1, y1, topZ],
          [x1 - bevel, y1 - bevel, topZ],
          [x1 - bevel, y0 + bevel, topZ],
        ],
        'fill="#D9E8F2"',
      ),
    front =
      icePoly(
        [
          [x0, y1, topZ],
          [x1, y1, topZ],
          [x1, y1, topZ - 14],
          [x0, y1, topZ - 14],
        ],
        'fill="url(#iceFront)"',
      ) +
      icePoly(
        [
          [x1, y0, topZ],
          [x1, y1, topZ],
          [x1, y1, topZ - 14],
          [x1, y0, topZ - 14],
        ],
        'fill="#B9D3E3" opacity=".55"',
      );
  const r = iceHash(block),
    sp = [0, 1, 2]
      .map(i => {
        const a = iceHash(block + i),
          b = iceHash(i + block);
        return `<circle cx="${(x0 + bevel + 3 + (x1 - x0 - 2 * bevel - 6) * a).toFixed(1)}" cy="${((y0 + bevel + 3 + (y1 - y0 - 2 * bevel - 6) * b) * ICE_VIEW.k - topZ).toFixed(1)}" r="${(0.7 + r * 0.8).toFixed(1)}" fill="#fff" opacity=".9"/>`;
      })
      .join('');
  const gl1 = iceProject(x0 + bevel + 3, y0 + bevel + 9, topZ),
    gl2 = iceProject(x0 + bevel + 9, y0 + bevel + 3, topZ),
    gl3 = iceProject(x0 + bevel + 3, y0 + bevel + 15, topZ),
    gl4 = iceProject(x0 + bevel + 15, y0 + bevel + 3, topZ); // glint
  const glint = `<path d="M${gl1[0].toFixed(1)} ${gl1[1].toFixed(1)}L${gl2[0].toFixed(1)} ${gl2[1].toFixed(1)}M${gl3[0].toFixed(1)} ${gl3[1].toFixed(1)}L${gl4[0].toFixed(1)} ${gl4[1].toFixed(1)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>`;
  return `<g class="iceb" ${extra || ''}>${front}${top}${bl}${inner}${sp}${glint}</g>`;
}
/* the figure: a little penguin on the big block */
function icePenguin(cls, px, py, rot) {
  const [cx, cy] = px == null ? iceProject(120, 124, ICE_VIEW.TZ) : [px, py];
  const gameArt = window.GameArt || {};
  if (gameArt.pg_ice && gameArt.pg_fall) {
    const fall = rot && Math.abs(rot) > 20;
    const k = fall ? 'pg_fall' : 'pg_ice',
      w = fall ? 74 : 66,
      h = fall ? (w * 294) / 392 : (w * 343) / 306;
    return `<g class="ipeng ${cls || ''}" transform="translate(${cx},${cy}) rotate(${fall ? 0 : rot || 0})"><ellipse cx="0" cy="2" rx="26" ry="7" fill="rgba(40,70,110,.25)"/><image href="${gameArt[k]}" x="${-w / 2}" y="${-h + (fall ? 10 : 6)}" width="${w}" height="${h}"/></g>`;
  }
  return `<g class="ipeng ${cls || ''}" transform="translate(${cx},${cy}) rotate(${rot || 0}) scale(1.3)">
  <ellipse cx="0" cy="1" rx="17" ry="6" fill="rgba(40,70,110,.28)"/>
  <path d="M-8 0q-2-4 2-4h3q2 4-5 4zM8 0q2-4-2-4h-3q-2 4 5 4z" fill="#FF9F1C" stroke="#C86A00" stroke-width=".8"/>
  <path d="M0-48c-11 0-16 10-16 22 0 14 5 23 16 23s16-9 16-23c0-12-5-22-16-22z" fill="#1B2330"/>
  <path d="M0-38c-7 0-10 8-10 17 0 10 4 16 10 16s10-6 10-16c0-9-3-17-10-17z" fill="#FFFFFF"/>
  <path d="M-15-26q-8 8-5 17 4-3 6-11zM15-26q8 8 5 17-4-3-6-11z" fill="#1B2330"/>
  <circle cx="-4.5" cy="-38" r="3.2" fill="#fff"/><circle cx="4.5" cy="-38" r="3.2" fill="#fff"/><circle cx="-4" cy="-37.6" r="1.6" fill="#111"/><circle cx="5" cy="-37.6" r="1.6" fill="#111"/>
  <circle cx="-3.4" cy="-38.4" r=".6" fill="#fff"/><circle cx="5.6" cy="-38.4" r=".6" fill="#fff"/>
  <path d="M-3.5-33.5h7l-3.5 4.5z" fill="#FF9F1C" stroke="#C86A00" stroke-width=".6"/>
  <ellipse cx="-8" cy="-31" rx="2.2" ry="1.3" fill="#FF8FB1" opacity=".7"/><ellipse cx="8" cy="-31" rx="2.2" ry="1.3" fill="#FF8FB1" opacity=".7"/>
  <path d="M-9-44q9-9 18 0" stroke="#E3242B" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="0" cy="-51" r="3.4" fill="#fff"/>
  <path d="M-11-43q11 6 22 0" stroke="#fff" stroke-width="2.2" fill="none"/></g>`;
}
/* chunky plastic mallet */
const iceMallet = (x, y, cls, rot) =>
  (window.GameArt || {})[
    'ib_mal_' +
      ((() => {
        try {
          if (typeof wantsPink === 'function' && (wantsPink('p1') || wantsPink('p2'))) return wantsPink(me);
        } catch (error) {
          report(error);
        }
        return me === 'p1';
      })()
        ? 'p'
        : 'b')
  ]
    ? `<g class="imallet ${cls || ''}" style="--mx:${x.toFixed(1)}px;--my:${y.toFixed(1)}px;--mr:${rot || 0}deg"><g class="imr"><image href="${
        GameArt[
          'ib_mal_' +
            ((() => {
              try {
                if (typeof wantsPink === 'function' && (wantsPink('p1') || wantsPink('p2'))) return wantsPink(me);
              } catch (error) {
                report(error);
              }
              return me === 'p1';
            })()
              ? 'p'
              : 'b')
        ]
      }" x="-21" y="-15" width="42" height="45" transform="rotate(-30)"/></g></g>`
    : `<g class="imallet ${cls || ''}" style="--mx:${x.toFixed(1)}px;--my:${y.toFixed(1)}px;--mr:${rot || 0}deg"><g class="imr"><g transform="scale(.62)">
  <rect x="-3.6" y="-4" width="7.2" height="62" rx="3.6" fill="url(#iceHandle)" stroke="#9E1015" stroke-width=".8" transform="rotate(38)"/>
  <g transform="rotate(38) translate(0,58)"><rect x="-6" y="-2" width="12" height="9" rx="3" fill="#B5121B"/></g>
  <g transform="rotate(38)"><rect x="-16" y="-15" width="32" height="15" rx="7" fill="url(#iceHead)" stroke="#0E3E8A" stroke-width="1"/><rect x="-13" y="-13" width="26" height="4" rx="2" fill="#fff" opacity=".45"/></g></g></g></g>`;
/* hairline cracks: blocks only wedged on one axis (they can be jarred loose) and a centre block with few neighbours left */
function iceWeak(game) {
  const out = {};
  if (game.status !== 'active') return out;
  const ice = game.ice,
    hold = {};
  for (const q of iceKeys()) if (ice[q] === 1) hold[q] = 1;
  for (const k of iceKeys()) {
    if (ice[k] !== 1) continue;
    if (k === 'C') {
      let n = 0;
      for (const sd of ['L', 'R', 'U', 'D']) for (const [x, y] of iceSides('C')[sd]) if (iceAt(ice, x, y)) n++;
      if (n <= 5) out.C = n <= 3 ? 2 : 1;
      continue;
    }
    if (iceAxes(ice, k, hold) <= 1) {
      let n = 0;
      for (const sd of ['L', 'R', 'U', 'D'])
        for (const [x, y] of iceSides(k)[sd]) {
          const z = iceAt(ice, x, y);
          if (z && z !== 'rim') n++;
        }
      if (n <= 2) out[k] = n <= 1 ? 2 : 1;
    }
  }
  return out;
}
function iceCrack(block, lv) {
  const [left, top, w, h] = iceHitBox(block),
    topZ = ICE_VIEW.TZ,
    r = i => iceHash(block + 'c' + i);
  let d = '';
  const lines = lv > 1 ? 3 : 2;
  for (let j = 0; j < lines; j++) {
    let x = left + w * (0.2 + 0.6 * r(j)),
      y = top + h * (0.15 + 0.2 * r(j + 5));
    const p0 = iceProject(x, y, topZ);
    d += `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`;
    for (let s2 = 0; s2 < 4; s2++) {
      x += (r(j * 7 + s2) - 0.5) * w * 0.35;
      y += h * (0.12 + 0.08 * r(j * 3 + s2));
      x = Math.max(left + 3, Math.min(left + w - 3, x));
      y = Math.min(top + h - 3, y);
      const p = iceProject(x, y, topZ);
      d += `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    }
  }
  return `<path class="icrack${lv > 1 ? ' deep' : ''}" d="${d}"/>`;
}
/* cracks that grow out from the hit point, and a block that breaks into shards */
function iceHitCrack(k) {
  const [X, Y, w, h] = iceHitBox(k),
    topZ = ICE_VIEW.TZ,
    cx = X + w / 2,
    cy = Y + h / 2,
    r = i => iceHash(k + 'h' + i);
  let d = '';
  const N = 6;
  for (let j = 0; j < N; j++) {
    let a = (j / N) * Math.PI * 2 + r(j) * 0.7,
      x = cx,
      y = cy;
    const p0 = iceProject(x, y, topZ);
    d += `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`;
    const L = w * (0.35 + r(j + 9) * 0.35),
      n = 4;
    for (let s2 = 1; s2 <= n; s2++) {
      a += (r(j * 5 + s2) - 0.5) * 0.9;
      x += (Math.cos(a) * L) / n;
      y += (Math.sin(a) * L) / n;
      const p = iceProject(x, y, topZ);
      d += `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    }
  }
  return `<path class="ihitcrack" pathLength="100" d="${d}"/>`;
}
function iceShards(block, dl) {
  const [left, top, w, h] = iceHitBox(block),
    topZ = ICE_VIEW.TZ,
    r = i => iceHash(block + 's' + i),
    cx = left + w * (0.4 + r(1) * 0.2),
    cy = top + h * (0.4 + r(2) * 0.2);
  const C = [
      [left, top],
      [left + w, top],
      [left + w, top + h],
      [left, top + h],
    ],
    project = (cam, y, z) => {
      const p = iceProject(cam, y, z);
      return p[0].toFixed(1) + ',' + p[1].toFixed(1);
    };
  let svg = '';
  for (let i = 0; i < 4; i++) {
    const a = C[i],
      b = C[(i + 1) % 4],
      m = [(a[0] + b[0]) / 2 + (r(i + 3) - 0.5) * w * 0.2, (a[1] + b[1]) / 2 + (r(i + 7) - 0.5) * h * 0.2];
    const poly = [
      project(cx, cy, topZ),
      project(a[0], a[1], topZ),
      project(m[0], m[1], topZ),
      project(b[0], b[1], topZ),
      project(b[0], b[1], topZ - 16),
      project(a[0], a[1], topZ - 16),
    ].join(' ');
    const id = 'ish' + block + '_' + i + '_' + Math.floor(performance.now() % 1e6);
    const dir = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ][i];
    const c0 = iceProject(left + w / 2, top + h / 2, topZ),
      tg = (window.iceChunks && window.iceChunks[block] && window.iceChunks[block][i]) || [
        c0[0] + dir[0] * 10,
        c0[1] + 110,
      ];
    svg += `<g class="ishd" style="--d:${(dl + 0.02 * i).toFixed(2)}s;--dx:${(dir[0] * 10 + (r(i + 11) - 0.5) * 8).toFixed(0)}px;--tx:${(tg[0] - c0[0]).toFixed(1)}px;--ty:${(tg[1] - c0[1]).toFixed(1)}px;--rot:${((r(i + 13) - 0.5) * 90 + dir[0] * 25).toFixed(0)}deg"><clipPath id="${id}"><polygon points="${poly}"/></clipPath><g clip-path="url(#${id})">${iceBlock(block)}</g></g>`;
  }
  return svg;
}
function icePictureDefs() {
  return `<defs>
  <linearGradient id="iceFir" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#58B894"/><stop offset=".6" stop-color="#35906F"/><stop offset="1" stop-color="#247257"/></linearGradient>
  <linearGradient id="iceFarHill" gradientUnits="userSpaceOnUse" x1="0" y1="-90" x2="0" y2="0"><stop offset="0" stop-color="#F3F9FF"/><stop offset="1" stop-color="#BBD5F0"/></linearGradient>
  <radialGradient id="iceGlow"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <linearGradient id="iceWall" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#6FB4EC"/><stop offset=".8" stop-color="#BFE0FA"/><stop offset="1" stop-color="#EAF5FE"/></linearGradient>
  <linearGradient id="iceTable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".12" stop-color="#EAF3FD"/><stop offset=".5" stop-color="#CFE0F5"/></linearGradient><linearGradient id="iceHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9DDF4"/></linearGradient><radialGradient id="icePool"><stop offset="0" stop-color="#2E86C9"/><stop offset=".75" stop-color="#56B3E6"/><stop offset="1" stop-color="#9BDCF7"/></radialGradient>
  <linearGradient id="iceTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4FCFF"/><stop offset="1" stop-color="#CBE6F6"/></linearGradient>
  <radialGradient id="iceSnow" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E2F3FC"/><stop offset="1" stop-color="#B9DCF1"/></radialGradient>
  <radialGradient id="iceSnowB" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E0F2FB"/><stop offset="1" stop-color="#B5D9EF"/></radialGradient>
  <linearGradient id="iceFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D2E4F0"/><stop offset="1" stop-color="#9DBED6"/></linearGradient>
  <linearGradient id="iceHole" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A1F3A"/><stop offset="1" stop-color="#22405F"/></linearGradient>
  <linearGradient id="iceRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3FA0FF"/><stop offset="1" stop-color="#1E7BEA"/></linearGradient>
  <linearGradient id="iceTrayFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2D8CF6"/><stop offset=".45" stop-color="#1A6FDF"/><stop offset="1" stop-color="#0F55BD"/></linearGradient>
  <linearGradient id="iceLeg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2B86EE"/><stop offset=".4" stop-color="#7CC4FF"/><stop offset="1" stop-color="#1C6AD6"/></linearGradient>
  <linearGradient id="iceHandle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E3242B"/><stop offset=".5" stop-color="#FF6A6F"/><stop offset="1" stop-color="#B5121B"/></linearGradient>
  <linearGradient id="iceHead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5DB2FF"/><stop offset="1" stop-color="#1960D2"/></linearGradient></defs>`;
}

const iceView = { el: null, key: '', dkey: '', W: 0, H: 0 };
/* a snowy fir: three layers of branches, lit from the left, snow on each, a drift at its foot */
function iceTree(x, y, size) {
  const layers = [
    [-20, 21],
    [-36, 17],
    [-51, 12],
  ].map(([foot, half]) => {
    const tip = foot - 21,
      wave = `Q${half * 0.75} ${foot + 3} ${half * 0.5} ${foot}T0 ${foot + 1}`,
      edge = `${wave}T${-half * 0.5} ${foot}T${-half} ${foot - 1}`;
    return (
      `<path d="M0 ${tip}L${half} ${foot - 1}${edge}Z" fill="url(#iceFir)"/>` +
      `<path d="M0 ${tip}L${half} ${foot - 1}${wave}Z" fill="#17513F" opacity=".34"/>` +
      `<path d="M0 ${tip - 1}L${half * 0.52} ${foot - 10}Q${half * 0.3} ${foot - 13} ${half * 0.14} ${foot - 8}` +
      `T${-half * 0.3} ${foot - 9}T${-half * 0.62} ${foot - 7}Z" fill="#fff"/>` +
      `<path d="M0 ${tip - 1}L${half * 0.52} ${foot - 10}Q${half * 0.3} ${foot - 13} ${half * 0.14} ${foot - 8}Z"` +
      ` fill="#BCD6F0"/>`
    );
  });
  return (
    `<g transform="translate(${x},${y}) scale(${size})">` +
    '<ellipse cx="9" cy="1" rx="26" ry="4.5" fill="#8FB2DA" opacity=".4"/>' +
    '<path d="M-3 -21H3V0H-3Z" fill="#7A5238"/><path d="M.6 -21H3V0H.6Z" fill="#54361F"/>' +
    `${layers.join('')}<ellipse cx="-1" cy="1" rx="13" ry="3.4" fill="#fff"/></g>`
  );
}
/* behind and under the tray: far peaks, two hills with firs, and drifts of snow on the ground */
function iceLandscape(floor) {
  let svg =
    '<circle cx="60" cy="-190" r="190" fill="url(#iceGlow)"/>' +
    '<path d="M-700 -70L-420 -130L-250 -84L-120 -138L-40 -98L38 -146L118 -96L196 -132L300 -88L430 -140L1000 -70V40H-700Z"' +
    ' fill="#B4D2F0"/>' +
    '<path d="M38 -146L118 -96L92 -100L74 -110L60 -106ZM-120 -138L-40 -98L-66 -103L-88 -112L-100 -108Z' +
    'M196 -132L300 -88L262 -98L236 -108L220 -106Z" fill="#96BCE4" opacity=".75"/>' +
    '<path d="M-700 -40Q-420 -120 -200 -66T60 -74T330 -84T620 -70T1000 -60V60H-700Z" fill="url(#iceFarHill)"/>';
  const firs = [
    [-300, -62, 0.8],
    [-236, -56, 1],
    [-178, -58, 0.7],
    [-96, -58, 0.95],
    [-52, -52, 0.66],
    [4, -55, 0.84],
    [38, -60, 0.6],
    [98, -62, 0.74],
    [156, -58, 0.58],
    [184, -56, 0.98],
    [246, -62, 0.7],
    [292, -58, 1.04],
    [340, -60, 0.72],
    [410, -58, 1],
    [480, -56, 0.8],
    [560, -58, 1],
  ];
  for (const [x, y, size] of firs) svg += iceTree(x, y, size);
  svg +=
    '<path d="M-700 -8Q-380 -70 -120 -40T170 -46T420 -36T1000 -30V90H-700Z" fill="url(#iceHill)"/>' +
    '<path d="M-60 -34Q20 -22 96 -42M150 -30Q220 -20 330 -34" stroke="#A9C8EA" stroke-width="3"' +
    ' stroke-linecap="round" fill="none" opacity=".45"/>';
  /* soft drifts: a lit back and a blue foot, wider the nearer they lie */
  for (const [x, down, wide, high] of [
    [250, 22, 150, 9],
    [-20, 40, 170, 11],
    [210, 72, 200, 14],
    [40, 116, 230, 17],
    [300, 150, 240, 19],
    [90, 210, 300, 24],
  ]) {
    const y = floor + down;
    svg +=
      `<ellipse cx="${x}" cy="${y + high * 0.7}" rx="${wide}" ry="${high}" fill="#B3CDEA" opacity=".32"/>` +
      `<ellipse cx="${x - 6}" cy="${y + high * 0.2}" rx="${wide}" ry="${high}" fill="#EFF6FE"/>`;
  }
  /* glints on the ground and snow in the air */
  let glints = '';
  for (let i = 0; i < 34; i++) {
    const x = -80 + ((i * 97) % 430),
      y = floor + 14 + ((i * 53) % 200);
    glints += `M${x} ${y}h.01`;
  }
  svg += `<path d="${glints}" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`;
  for (let i = 0; i < 26; i++) {
    const x = -70 + ((i * 71) % 410),
      y = -190 + ((i * 47) % 170);
    svg += `<circle cx="${x}" cy="${y}" r="${1 + (i % 4) * 0.5}" fill="#fff" opacity="${0.55 + (i % 3) * 0.15}"/>`;
  }
  return svg;
}
/* static scene: wall, table, back legs, tray body, rim, well floor. Built once per game. */
function iceStaticBack() {
  const cellSize = ICE_VIEW.C,
    rim = ICE_VIEW.R,
    topZ = ICE_VIEW.TZ,
    rimZ = ICE_VIEW.RZ,
    bottomZ = ICE_VIEW.BZ,
    FZ = ICE_VIEW.FZ,
    span = 6 * cellSize;
  let svg = '';
  svg += `<rect x="-700" y="-900" width="1700" height="1100" fill="url(#iceWall)"/><rect x="-700" y="${(iceProject(0, 0, FZ)[1] - 34).toFixed(1)}" width="1700" height="1200" fill="url(#iceTable)"/>
    <rect x="-700" y="${(iceProject(0, 0, FZ)[1] - 34).toFixed(1)}" width="1700" height="3" fill="#B7CDE8" opacity=".55"/>`;
  svg += iceLandscape(iceProject(0, 0, FZ)[1]);
  const shadow = iceProject(span / 2, span / 2 + rim, FZ);
  svg += `<ellipse cx="${shadow[0]}" cy="${(shadow[1] + 4).toFixed(1)}" rx="${span * 0.7}" ry="${span * 0.2}" fill="#fff"/><ellipse cx="${shadow[0]}" cy="${(shadow[1] + 7).toFixed(1)}" rx="${span * 0.66}" ry="${span * 0.175}" fill="#8DB9DD"/><ellipse cx="${shadow[0]}" cy="${(shadow[1] + 9).toFixed(1)}" rx="${span * 0.645}" ry="${span * 0.162}" fill="url(#icePool)"/><path d="M${(shadow[0] - span * 0.42).toFixed(1)} ${(shadow[1] + 20).toFixed(1)}q24 7 52 2M${(shadow[0] + span * 0.16).toFixed(1)} ${(shadow[1] + 30).toFixed(1)}q20 5 44 0" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".7"/>`;
  svg += iceLeg(-rim + 16, -rim + 16, 1) + iceLeg(span + rim - 16, -rim + 16, 1);
  const outerStart = -rim,
    outerEnd = span + rim;
  /* tray body (front) + ribs */
  svg += icePoly(
    [
      [outerStart, outerEnd, rimZ],
      [outerEnd, outerEnd, rimZ],
      [outerEnd, outerEnd, bottomZ],
      [outerStart, outerEnd, bottomZ],
    ],
    'fill="url(#iceTrayFront)"',
  );
  for (let i = 1; i < 18; i++) {
    const x = outerStart + ((outerEnd - outerStart) * i) / 18,
      a = iceProject(x, outerEnd, rimZ - 2),
      b = iceProject(x, outerEnd, bottomZ + 2);
    svg += `<path d="M${a[0]} ${a[1]}V${b[1]}" stroke="#0B4FB0" stroke-width="2" opacity=".28"/><path d="M${a[0] + 1.6} ${a[1]}V${b[1]}" stroke="#7FC0FF" stroke-width="1" opacity=".45"/>`;
  }
  svg += `<path d="M${icePoint(outerStart, outerEnd, bottomZ)} L${icePoint(outerEnd, outerEnd, bottomZ)}" stroke="#0A3F8F" stroke-width="2.5"/>`;
  /* rim ring with ridges */
  const ring = `M${icePoint(outerStart, outerStart, rimZ)} L${icePoint(outerEnd, outerStart, rimZ)} L${icePoint(outerEnd, outerEnd, rimZ)} L${icePoint(outerStart, outerEnd, rimZ)}Z M${icePoint(0, 0, rimZ)} L${icePoint(0, span, rimZ)} L${icePoint(span, span, rimZ)} L${icePoint(span, 0, rimZ)}Z`;
  svg += `<path d="${ring}" fill="url(#iceRim)" fill-rule="evenodd"/>`;
  let ridges = '';
  for (let i = 0; i <= 24; i++) {
    const t = (i / 24) * span;
    [
      [t, -rim * 0.5, t, -rim * 0.95],
      [-rim * 0.5, t, -rim * 0.95, t],
      [span + rim * 0.5, t, span + rim * 0.95, t],
    ].forEach(([a, b, c, d]) => {
      const p = iceProject(a, b, rimZ),
        q = iceProject(c, d, rimZ);
      ridges += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
    });
  }
  svg += `<path d="${ridges}" stroke="#0E58C2" stroke-width="2.2" opacity=".55" stroke-linecap="round"/><path d="M${icePoint(outerStart + 2, outerStart + 2, rimZ)} L${icePoint(outerEnd - 2, outerStart + 2, rimZ)}" stroke="#BFE3FF" stroke-width="2" opacity=".9"/>`;
  /* inner lip + well floor (holes look down to the dark table under the tray) */
  svg += icePoly(
    [
      [0, 0, rimZ],
      [span, 0, rimZ],
      [span, 0, topZ - 14],
      [0, 0, topZ - 14],
    ],
    'fill="#0D4FA8"',
  );
  svg += icePoly(
    [
      [0, 0, topZ - 14],
      [span, 0, topZ - 14],
      [span, span, topZ - 14],
      [0, span, topZ - 14],
    ],
    'fill="url(#iceHole)"',
  );
  svg += icePoly(
    [
      [0, 0, rimZ],
      [0, span, rimZ],
      [0, span, topZ - 14],
      [0, 0, topZ - 14],
    ],
    'fill="#1263CC"',
  );
  return svg;
}
function iceLeg(X, Y, back) {
  const { BZ, FZ } = ICE_VIEW,
    t = iceProject(X, Y, BZ + 2),
    b = iceProject(X, Y, FZ),
    w = 12;
  let d = `M${t[0] - w} ${t[1]}`;
  const n = 5;
  for (let i = 1; i <= n; i++) {
    const yy = t[1] + ((b[1] - t[1]) * i) / n,
      ww = w * (1 - (i / n) * 0.55) + (i % 2 ? 3 : 0);
    d += ` L${(t[0] - ww).toFixed(1)} ${yy.toFixed(1)}`;
  }
  d += ` L${b[0] - 4} ${b[1]} Q${b[0]} ${b[1] + 5} ${b[0] + 4} ${b[1]}`;
  for (let i = n; i >= 1; i--) {
    const yy = t[1] + ((b[1] - t[1]) * i) / n,
      ww = w * (1 - (i / n) * 0.55) + (i % 2 ? 0 : 3);
    d += ` L${(t[0] + ww).toFixed(1)} ${yy.toFixed(1)}`;
  }
  d += ` L${t[0] + w} ${t[1]}Z`;
  return `<ellipse cx="${b[0]}" cy="${b[1] + 2}" rx="14" ry="3.6" fill="#5F8FC4" opacity=".5"/><path d="${d}" fill="url(#iceLeg)" stroke="#2C7FD0" stroke-width="1" ${back ? 'opacity=".92"' : ''}/><path d="M${t[0] - 4} ${t[1] + 5} L${b[0] - 1} ${b[1] - 6}" stroke="#fff" stroke-width="2.2" opacity=".55" stroke-linecap="round"/>`;
}
/* front lip over the blocks + front legs: static, drawn above the blocks */
function iceStaticFront() {
  const cellSize = ICE_VIEW.C,
    rim = ICE_VIEW.R,
    rimZ = ICE_VIEW.RZ,
    span = 6 * cellSize,
    outerStart = -rim,
    outerEnd = span + rim;
  let svg = '';
  svg +=
    icePoly(
      [
        [outerStart, span, rimZ],
        [outerEnd, span, rimZ],
        [outerEnd, outerEnd, rimZ],
        [outerStart, outerEnd, rimZ],
      ],
      'fill="url(#iceRim)"',
    ) +
    `<path d="${(() => {
      let d = '';
      for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * span,
          p = iceProject(t, span + rim * 0.5, rimZ),
          q = iceProject(t, span + rim * 0.95, rimZ);
        d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
      }
      return d;
    })()}" stroke="#0E58C2" stroke-width="2.2" opacity=".55" stroke-linecap="round"/>` +
    `<path d="M${icePoint(0, span, rimZ)} L${icePoint(span, span, rimZ)}" stroke="#0A3F8F" stroke-width="1.5" opacity=".7"/>`;
  svg += iceLeg(-rim + 16, span + rim - 16, 0) + iceLeg(span + rim - 16, span + rim - 16, 0);
  return svg;
}
/* what changes: blocks, holes, rubble, the figure, hit targets, the mallet */
function iceDynamic(game, can, hit, fresh, order) {
  const cellSize = ICE_VIEW.C,
    rim = ICE_VIEW.R,
    topZ = ICE_VIEW.TZ,
    FZ = ICE_VIEW.FZ,
    span = 6 * cellSize,
    fallen = game.status === 'done',
    plunge = fallen && fresh.includes('C');
  let svg = '';
  /* rubble: removed blocks lying on the table under the tray (new ones land as their block drops) */
  const gone = iceKeys().filter(k => k !== 'C' && game.ice[k] !== 1);
  let rub = '';
  /* chunks heap on the table under the column they fell from; pile order kept per game on this phone */
  const RO = (window.icePileOrder = window.icePileOrder || {});
  let fallingNow = (RO[game.id] || []).filter(k => gone.includes(k));
  gone.filter(k => !fresh.includes(k) && !fallingNow.includes(k)).forEach(k => fallingNow.push(k));
  order.filter(k => gone.includes(k) && !fallingNow.includes(k)).forEach(k => fallingNow.push(k));
  gone.filter(k => !fallingNow.includes(k)).forEach(k => fallingNow.push(k));
  RO[game.id] = fallingNow;
  const hgt = {};
  window.iceChunks = {};
  fallingNow.forEach(k => {
    const [X, , w] = iceHitBox(k),
      isNew = fresh.includes(k),
      d0 = plunge ? 8 + order.indexOf(k) * 0.5 : order.indexOf(k) * 0.12,
      big = k === 'C';
    const pts = [];
    for (let i = 0; i < 4; i++) {
      const r = j => iceHash(k + 'q' + i + '_' + j),
        dir = [
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0],
        ][i],
        px = Math.max(6, Math.min(span - 6, X + w / 2 + dir[0] * 8 + (r(1) - 0.5) * 14)),
        py = span + rim - 6 + r(2) * 16,
        bin = Math.round(px / 11);
      const hh = hgt[bin] || 0;
      hgt[bin] = hh + 1;
      hgt[bin - 1] = Math.max(hgt[bin - 1] || 0, hh * 0.6);
      hgt[bin + 1] = Math.max(hgt[bin + 1] || 0, hh * 0.6);
      const z = FZ + 2 + hh * 4.2,
        p = iceProject(px, py, z),
        rad = (big ? 10 : 7) + r(3) * 3,
        rot = r(4) * 360;
      pts.push(p);
      let poly = '',
        side = '';
      for (let v = 0; v < 5; v++) {
        const an = (rot * Math.PI) / 180 + (v / 5) * Math.PI * 2 + (r(10 + v) - 0.5) * 1.1,
          rr = rad * (0.5 + r(20 + v) * 0.7),
          x = Math.cos(an) * rr,
          y = Math.sin(an) * rr * 0.55;
        poly += `${x.toFixed(1)},${(y - 3).toFixed(1)} `;
        side += `${x.toFixed(1)},${(y + 1).toFixed(1)} `;
      }
      rub += `<g transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)})"><g class="${isNew ? 'irub new' : 'irub'}" style="--d:${(d0 + 0.02 * i + 0.5).toFixed(2)}s"><polygon points="${side}" fill="#A9C9E2"/><polygon points="${poly}" fill="#F4FAFF" stroke="#BCD6EA" stroke-width=".7"/><circle cx="${((r(5) - 0.5) * rad * 0.6).toFixed(1)}" cy="-4" r="1.1" fill="#fff"/></g></g>`;
    }
    window.iceChunks[k] = pts;
  });
  svg += `<g class="irubble">${rub}</g>`;
  const blocks = iceKeys().filter(k => game.ice[k] === 1 || fresh.includes(k)),
    rowOf = k => (k === 'C' ? 3.5 : +k.split('_')[1]);
  blocks.sort((a, b) => rowOf(a) - rowOf(b));
  let body = '',
    falling = '';
  const weak = iceWeak(game);
  for (const block of blocks) {
    const on = game.ice[block] === 1,
      isNew = !on && fresh.includes(block);
    if (isNew && !plunge) {
      const d = order.indexOf(block) * 0.12;
      falling += iceShards(block, d);
      continue;
    }
    body += iceBlock(block, `data-k="${block}"`);
    if (on && weak[block]) body += iceCrack(block, weak[block]);
    if (block === 'C') body += icePenguin('');
  }
  const lk = order[0];
  let mark = '';
  if (can && lk && lk !== 'C' && game.ice[lk] !== 1 && game.taps && !fresh.length) {
    const [X, Y, w, h] = iceHitBox(lk);
    mark = icePoly(
      [
        [X + 2, Y + 2, topZ],
        [X + w - 2, Y + 2, topZ],
        [X + w - 2, Y + h - 2, topZ],
        [X + 2, Y + h - 2, topZ],
      ],
      'class="ilasthole"',
    );
  }
  svg += `<g class="isheet${plunge ? ' plunge' : fresh.length ? ' iwob' : ''}">${falling}${plunge ? `<g class="iplg">${body}</g>` : body}</g>${mark}`;
  return svg;
}
function iceOverlay(game, can, hit, fresh) {
  const cellSize = ICE_VIEW.C,
    rim = ICE_VIEW.R,
    topZ = ICE_VIEW.TZ,
    FZ = ICE_VIEW.FZ,
    span = 6 * cellSize,
    fallen = game.status === 'done',
    plunge = fallen && fresh.includes('C');
  let svg = '';
  /* hit targets (top + front face, >= 44px on the phone), above the front lip */
  if (can && !hit)
    for (const k of iceKeys()) {
      if (k === 'C' || game.ice[k] !== 1) continue;
      const [X, Y, w, h] = iceHitBox(k);
      svg += icePoly(
        [
          [X, Y, topZ + 2],
          [X + w, Y, topZ + 2],
          [X + w, Y + h, topZ - 14],
          [X, Y + h, topZ - 14],
        ],
        `class="ihit" data-act="ice-tap" data-k="${k}" fill="transparent"`,
      );
    }
  if (fallen && game.ice.C !== 1) {
    const p = iceProject(150, span + rim + 30, FZ);
    svg += `<g class="${plunge ? 'ipengdown' : ''}">${icePenguin('', p[0], p[1] + 6, -80)}</g>`;
  }
  /* mallet: resting on the table on my turn, one tap onto the block on a hit */
  if (hit) {
    const [X, Y, w, h] = iceHitBox(hit.k),
      p = iceProject(X + w / 2, Y + h / 2, topZ);
    svg += iceMallet(p[0] - 3, p[1] + 3, 'swing');
    let sh = '';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + iceHash(hit.k + i) * 0.6,
        d = 16 + iceHash(i + hit.k) * 14;
      sh += `<rect class="ishard" x="-2" y="-1.5" width="${(3 + iceHash('w' + i) * 3).toFixed(1)}" height="3" rx="1" fill="#FFFFFF" stroke="#BFD9EA" stroke-width=".5" style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d * 0.7 - 6).toFixed(1)}px"/>`;
    }
    svg +=
      iceHitCrack(hit.k) +
      `<g transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)})"><circle class="iflash" r="14" fill="#fff"/>${sh}</g>`;
  } else if (can) {
    const p = iceProject(span * 0.5, span + rim + 40, FZ);
    svg += iceMallet(p[0] + 30, p[1] - 30, 'rest', -100);
  }
  return svg;
}
function icePlayerBadge(p, lab) {
  const on = lab.on;
  return `<div class="iav ${p}${on ? ' on' : ''}"><i>${ava(p)}</i><span>${lab.t}</span></div>`;
}
function iceSquareView(game) {
  const can = game.status === 'active' && game.turn === me,
    fallen = game.status === 'done',
    left = iceKeys().filter(k => k !== 'C' && game.ice[k] === 1).length;
  const sent = ui.g.iceSent && ui.g.iceSent.id === game.id && performance.now() - ui.g.iceSent.t < 800;
  let cap;
  if (fallen)
    cap =
      game.winner === me
        ? `<div class="icap win">You won!</div>`
        : `<div class="icap lose">${nameHtml(game.winner)} won!</div>`;
  else if (sent) cap = `<div class="icap sent">Sent</div>`;
  else if (can) cap = `<div class="icap go">Your turn · tap a block</div>`;
  else cap = `<div class="icap wait">Waiting for ${esc(nameOf(game.turn))}…</div>`;
  const opp = other(me),
    fx = ui.g.iceFx !== game.id + ':' + game.taps;
  const lastBy = other(game.turn),
    lastFell = game.lastFell || 0,
    who = lastBy === me ? 'You' : esc(nameOf(lastBy)),
    crk = Object.keys(iceWeak(game)).length;
  const msg = fallen
    ? `${nameHtml(other(game.winner))} dropped the penguin`
    : !game.taps
      ? can
        ? 'Tap a block to knock it out'
        : `${esc(nameOf(game.turn))} is tapping…`
      : lastFell > 1
        ? `${who} knocked out ${lastFell} blocks`
        : `${who} knocked out 1 block`;
  const tip = can && !ui.g.iceHit && crk ? `<span class="ichip tip">Cracked ice can drop when hit nearby</span>` : '';
  const pop =
    fx && game.lastFell > 1 && !fallen
      ? `<div class="ipop">${game.lastFell} fell!</div>`
      : fx && fallen
        ? `<div class="ipop big">Splash!</div>`
        : '';
  const md = p => (fallen ? (game.winner === p ? 'cheer' : 'sad') : left < 14 && game.turn === p ? 'pout' : 'happy'),
    fg = (p, c) =>
      `<div class="wkic ${c}${!fallen && game.turn === p ? ' on' : ''}${fallen && game.winner === p ? ' win' : ''}"><i>${CH.full(p, md(p))}</i></div>`;
  return `${head('Don’t Break the Ice')}<div class="icest w${fallen || left > 24 ? 0 : left > 14 ? 1 : 2}" id="ice-st"><div class="wkics" aria-hidden="true">${fg(me, 'a')}${fg(opp, 'b')}</div><div class="ihud">${icePlayerBadge(me, { t: 'You', on: game.turn === me && !fallen })}${cap}${icePlayerBadge(opp, { t: nameHtml(opp), on: game.turn === opp && !fallen })}</div>${pop}
    <div class="ifoot"><span class="icol">${tip}<span class="ichip">${msg}</span></span>${fallen ? '' : `<span class="ichip n">${left}<small>${left === 1 ? 'block' : 'blocks'} left</small></span>`}</div></div>${fallen ? `<div class="actionbar icebar">${doneRow(game)}</div>` : ''}`;
}
/*
 * the SVG element lives on between renders (so a running drop animation is never restarted); only the
 * changed layer is rebuilt
 */
function icePressBind(element) {
  if (element.icePress) return;
  element.icePress = true;
  const clr = () => element.querySelectorAll('.iceb.ipress').forEach(element => element.classList.remove('ipress'));
  element.addEventListener('pointerdown', event => {
    const target = event.target && event.target.closest && event.target.closest('.ihit');
    if (!target) return;
    clr();
    const b = element.querySelector(`.iceb[data-k="${target.dataset.k}"]`);
    if (b) b.classList.add('ipress');
    navigator.vibrate(6);
  });
  ['pointercancel', 'pointerleave'].forEach(n => element.addEventListener(n, clr));
}
function iceMount(game) {
  const host = document.getElementById('ice-st');
  if (!host) return;
  const view = iceView;
  const wrap = host.closest('.wrap'),
    height = host.getBoundingClientRect().height,
    bot = wrap ? wrap.getBoundingClientRect().bottom + scrollY : document.documentElement.scrollHeight;
  // an iPhone's home line keeps its own strip at the bottom: the count of blocks stands above it
  const strip = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  const fullHeight = Math.max(260, Math.floor(height + (innerHeight - strip - bot) - 1));
  host.style.height = fullHeight + 'px';
  const width = host.clientWidth;
  if (!view.el) {
    view.el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    view.el.setAttribute('class', 'icesvg');
    view.el.setAttribute('role', 'img');
    view.el.setAttribute('aria-label', 'Ice block tray');
    view.el.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    view.el.innerHTML = `${icePictureDefs()}<g class="iback"></g><g class="idyn"></g><g class="ifront"></g><g class="iover"></g>`;
  }
  if (view.el.parentNode !== host) host.insertBefore(view.el, host.firstChild);
  icePressBind(view.el);
  /* fit by measurement: the viewBox follows the stage's aspect so the toy fills it at any phone size */
  if (view.W !== width || view.H !== fullHeight) {
    view.W = width;
    view.H = fullHeight;
    // on a wide screen the tray keeps the size it has in the middle column, more snow shows beside it
    const middle = width > 700 && width > innerHeight ? Math.max(560, innerHeight * 0.74) : width,
      vw = Math.round((264 * width) / Math.min(width, middle)),
      vh = (vw * fullHeight) / width,
      cy = iceProject(120, 118, ICE_VIEW.TZ)[1],
      // the buttons at the end take room from below: the tray stays where it was during the game
      bar = game.status === 'done' && document.querySelector('#view > .actionbar'),
      top = cy - (vh + (bar ? ((bar.getBoundingClientRect().height + 10) * vw) / width : 0)) * 0.46;
    view.el.setAttribute(
      'viewBox',
      `${(120 - vw / 2).toFixed(1)} ${top.toFixed(1)} ${vw} ${vh.toFixed(1)}`,
    );
    // room under the tray for the players
    const ft = iceProject(0, 6 * ICE_VIEW.C + ICE_VIEW.R, ICE_VIEW.BZ)[1],
      y = ((ft - top) * width) / vw;
    host.style.setProperty('--wkh', Math.round(Math.max(84, Math.min(250, width * 0.46, fullHeight - y - 8))) + 'px');
  }
  const skey = 'v14';
  if (view.key !== skey) {
    view.key = skey;
    view.el.querySelector('.iback').innerHTML = iceStaticBack();
    view.el.querySelector('.ifront').innerHTML = iceStaticFront();
  }
  const can = game.status === 'active' && game.turn === me,
    hit = ui.g.iceHit && ui.g.iceHit.id === game.id ? ui.g.iceHit : null;
  const mk = game.id + ':' + game.taps,
    showFall = ui.g.iceFx !== mk;
  const fresh = showFall ? game.fell || [] : [],
    order = game.fell || [];
  const dkey = [game.id, game.taps, game.status, game.turn, me, can, hit ? hit.k : '', showFall ? 'f' : ''].join('|');
  if (view.dkey !== dkey) {
    view.dkey = dkey;
    view.el.querySelector('.idyn').innerHTML = iceDynamic(game, can && !hit, hit, fresh, order);
    view.el.querySelector('.iover').innerHTML = iceOverlay(game, can && !hit, hit, fresh);
    ui.g.iceFx = mk;
    if (fresh.length) view.el.querySelector('.idyn').getBoundingClientRect();
  }
}
G.ice = {
  title: 'Don’t Break the Ice',
  blurb: 'Tap out ice blocks. Don’t drop the penguin.',
  modal() {
    return `<h2>New Don’t Break the Ice</h2><p class="sub">Tap one block out per turn. Whoever drops the penguin loses. You go first.</p>${startRow('ice')}`;
  },
  async start() {
    const ice = {};
    iceKeys().forEach(k => (ice[k] = 1));
    await create(base('ice', { sq: 1, ice, turn: me, taps: 0, fell: [] }));
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => `${Object.entries(game.ice).filter(([k, v]) => v && k !== 'C').length} blocks left`,
  view(game) {
    return game.sq ? iceSquareView(game) : iceHexView(game);
  },
  after(game) {
    if (!game.sq) {
      const box = document.querySelector('#view .icebox');
      if (!box) return;
      const view = document.getElementById('view');
      let bot = 0;
      [...view.children].forEach(child => {
        const rect = child.getBoundingClientRect();
        if (rect.height && getComputedStyle(child).position !== 'fixed') bot = Math.max(bot, rect.bottom);
      });
      const extra = window.innerHeight - bot - 10,
        rect = box.getBoundingClientRect();
      if (extra > 4 && !box.style.maxWidth) box.style.height = rect.height + extra + 'px';
      return;
    }
    iceMount(game);
  },
  async act(a, element, game) {
    if (a === 'ice-start' || a === 'ice-again') return this.start();
    if (a !== 'ice-tap' || !game || game.turn !== me || game.status !== 'active') return;
    const k = element.dataset.k;
    if (game.ice[k] !== 1) return;
    if (!game.sq) {
      const ice = { ...game.ice };
      ice[k] = 0;
      const fell = [k, ...iceSettle(ice)];
      navigator.vibrate(fell.length > 1 ? [15, 30, 15] : 12);
      const patch = { ice, fell, lastFell: fell.length, taps: game.taps + 1, turn: other(me) };
      if (ice['0_0'] !== 1) {
        patch.status = 'done';
        patch.winner = other(me);
      }
      return upd(game, patch);
    }
    if (ui.g.iceHit) return;
    ui.g.iceHit = { id: game.id, k };
    /* the mallet appears at once by touching only the overlay layer (no full re-render under the finger) */
    if (iceView.el && iceView.el.isConnected) {
      iceView.el.querySelector('.iover').innerHTML = iceOverlay(game, false, ui.g.iceHit, []);
      iceView.dkey = '';
    } else render();
    /* one mallet tap (250ms), then the block drops */
    setTimeout(() => {
      playEffect('clack', { pitch: 1.9, vol: 0.55 });
      hitFeel('light');
    }, 210);
    await new Promise(r => setTimeout(r, 400));
    ui.g.iceHit = null;
    const r = iceTapSquare(game.ice, k, Math.random),
      fell = r.fell;
    attempt(() => {
      playEffect('crunch', { vol: fell.length > 1 ? 1 : 0.7 });
      const el = document.querySelector(`[data-act=ice-tap][data-k="${k}"]`);
      sparkleOver(el, fell.length > 1 ? 16 : 9);
      if (r.b.C !== 1) {
        setTimeout(() => {
          playEffect('splash');
          hitFeel('heavy');
        }, 450);
      } else if (fell.length > 1) hitFeel('light');
    });
    attempt(() => navigator.vibrate(r.b.C !== 1 ? [40, 30, 90] : fell.length > 1 ? [15, 30, 15] : 12));
    const patch = { ice: r.b, fell, lastFell: fell.length, taps: game.taps + 1, turn: other(me) };
    if (r.b.C !== 1) {
      patch.status = 'done';
      patch.winner = other(me);
      patch.lastFell = fell.filter(x => x !== 'C').length;
    }
    ui.g.iceSent = { id: game.id, t: performance.now() };
    setTimeout(() => {
      const c = cur();
      if (c && c.id === game.id) render();
    }, 850);
    await upd(game, patch);
  },
};
