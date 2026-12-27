/* THIN ICE */
const ICE_R = 3,
  ICE_CELLS = (() => {
    const c = [];
    for (let q = -ICE_R; q <= ICE_R; q++)
      for (let r = -ICE_R; r <= ICE_R; r++) {
        const s = -q - r;
        if (Math.abs(s) <= ICE_R) c.push([q, r]);
      }
    return c;
  })();
const ICE_KEY = (q, r) => q + '_' + r,
  ICE_DIRS = [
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
      const edge = ICE_DIRS.some(([dq, dr]) => {
        const n = [a + dq, b + dr];
        return Math.max(Math.abs(n[0]), Math.abs(n[1]), Math.abs(-n[0] - n[1])) > ICE_R;
      });
      if (edge) {
        sup[k] = 1;
        q.push([a, b]);
      }
    }
    while (q.length) {
      const [a, b] = q.shift();
      for (const [dq, dr] of ICE_DIRS) {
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
      for (const [dq, dr] of ICE_DIRS) {
        const x = a + dq,
          y = b + dr;
        if (Math.max(Math.abs(x), Math.abs(y), Math.abs(-x - y)) > ICE_R) n++;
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
function iceHexView(g) {
  const can = g.status === 'active' && g.turn === me,
    S = 18,
    hx = (q, r) => [S * 1.732 * (q + r / 2), S * 1.5 * r];
  const fallen = g.status === 'done';
  const poly = (x, y) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 180) * (60 * i - 30);
      return `${(x + S * 0.96 * Math.cos(a)).toFixed(1)},${(y + S * 0.96 * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  /* blocks that fell on the last move drop through once per phone (both players see it), then are gone */
  const mk = g.id + ':' + g.taps,
    showFall = ui.g.iceFx !== mk;
  ui.g.iceFx = mk;
  const fresh = new Set(showFall ? g.fell || [] : []),
    order = g.fell || [];
  let cells = '',
    holes = '';
  for (const [q, r] of ICE_CELLS) {
    const k = ICE_KEY(q, r),
      [x, y] = hx(q, r),
      on = g.ice[k] === 1,
      center = q === 0 && r === 0;
    if (!on) {
      if (fresh.has(k) && !(center && fallen)) {
        const d = order.indexOf(k) * 0.09;
        holes += `<g class="icedrop" style="--d:${d}s"><polygon class="ice gone" points="${poly(x, y)}"/><circle class="icesplash" cx="${x}" cy="${y}" r="${S * 0.9}"/></g>`;
      }
      continue;
    }
    cells += `<polygon class="ice${can ? ' tap' : ''}" points="${poly(x, y)}" ${can ? `data-act="ice-tap" data-k="${k}"` : ''}/>`;
  }
  const pg = g.ice['0_0'] === 1 || !fallen;
  const peng = `<g class="peng${fallen ? ' fall' : ''}" transform="translate(0,-4)"><ellipse cx="0" cy="6" rx="11" ry="13" fill="#111"/><ellipse cx="0" cy="9" rx="7" ry="9" fill="#fff"/><circle cx="-3.5" cy="-1" r="1.8" fill="#fff"/><circle cx="3.5" cy="-1" r="1.8" fill="#fff"/><circle cx="-3.3" cy="-1" r=".9" fill="#111"/><circle cx="3.7" cy="-1" r=".9" fill="#111"/><path d="M-2.5 2.5h5l-2.5 3z" fill="#FF9F1C"/><path d="M-6 18l-4 2M6 18l4 2" stroke="#FF9F1C" stroke-width="2.4" stroke-linecap="round"/></g>`;
  const tk = order[0],
    tp =
      tk && g.ice[tk] !== 1 && !showFall && g.status === 'active' && g.turn === me ? tk.split('_').map(Number) : null,
    mark = tp ? `<polygon class="icelast" points="${poly(...hx(tp[0], tp[1]))}"/>` : '';
  const top = fallen
    ? banner(g.winner, `${nm(other(g.winner))} dropped the penguin. ${nm(g.winner)} wins`)
    : can
      ? banner('go', 'Your turn. Tap a block')
      : banner('wait', `${nm(g.turn)} is choosing a block`);
  return `${head('Don’t Break the Ice')}${top}<svg class="icebox" viewBox="-142 -124 284 248" role="img" aria-label="Ice tray"><defs><linearGradient id="iceg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2FBFF"/><stop offset="1" stop-color="#BFE6FA"/></linearGradient></defs>
      <polygon points="${Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 180) * (60 * i);
        return `${(138 * Math.cos(a)).toFixed(1)},${(138 * Math.sin(a)).toFixed(1)}`;
      }).join(' ')}" fill="#1F6BFF"/><polygon points="${Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 180) * (60 * i);
        return `${(126 * Math.cos(a)).toFixed(1)},${(126 * Math.sin(a)).toFixed(1)}`;
      }).join(' ')}" fill="#0A2A55"/>
      ${mark}${cells}${holes}${pg ? peng : ''}</svg><p class="sub icecount">${Object.values(g.ice).filter(v => v).length} blocks left${g.lastFell ? ` · ${g.lastFell} fell last turn` : ''}</p>${fallen ? doneRow(g) : ''}`;
}
/* square toy tray. Model calibrated in work/ice/v12/sim.js (~16 blocks removed on average before the fall). */
/*
 * Don’t Break the Ice model: 6x6 tray, 32 single blocks + one 2x2 centre block 'C' (cells 2-3,2-3)
 * holding the figure. A block holds while it is wedged on some axis: something anchored on both
 * opposite sides (rim or a holding block). The centre block counts any of its 2 cells per side.
 * Weakly wedged blocks next to a hit can be knocked loose (rnd).
 */
const IN = 6,
  ICEC = (x, y) => x >= 2 && x <= 3 && y >= 2 && y <= 3;
const iceKeys = () => {
  const k = [];
  for (let y = 0; y < IN; y++) for (let x = 0; x < IN; x++) if (!ICEC(x, y)) k.push(x + '_' + y);
  k.push('C');
  return k;
};
const iceAt = (b, x, y) =>
  x < 0 || y < 0 || x >= IN || y >= IN
    ? 'rim'
    : ICEC(x, y)
      ? b.C === 1
        ? 'C'
        : null
      : b[x + '_' + y] === 1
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
function iceAxes(b, k, hold) {
  const s = iceSides(k),
    an = side =>
      s[side].some(([x, y]) => {
        const a = iceAt(b, x, y);
        return a === 'rim' || (a && hold[a]);
      });
  return (an('L') && an('R') ? 1 : 0) + (an('U') && an('D') ? 1 : 0);
}
/* remove unsupported blocks until stable. returns keys that fell, in order */
function iceSettleSq(b) {
  const fell = [];
  let ch = true;
  while (ch) {
    ch = false;
    const hold = {};
    for (const k of iceKeys()) if (b[k] === 1) hold[k] = 1;
    for (const k of iceKeys()) {
      if (b[k] !== 1) continue;
      if (!iceAxes(b, k, hold)) {
        b[k] = 0;
        fell.push(k);
        ch = true;
      }
    }
  }
  return fell;
}
/* a tap: knock k out; neighbours that are only wedged on one axis may get jarred loose (chance from rnd); then settle */
function iceTapSq(b0, k, rnd) {
  const b = { ...b0 };
  b[k] = 0;
  const fell = [k];
  const s = iceSides(k);
  for (const side of ['L', 'R', 'U', 'D'])
    for (const [x, y] of s[side]) {
      const a = iceAt(b, x, y);
      if (!a || a === 'rim' || a === 'C' || fell.includes(a)) continue;
      const hold = {};
      for (const q of iceKeys()) if (b[q] === 1) hold[q] = 1;
      const ax = iceAxes(b, a, hold);
      let n = 0;
      for (const sd of ['L', 'R', 'U', 'D'])
        for (const [x2, y2] of iceSides(a)[sd]) {
          const z = iceAt(b, x2, y2);
          if (z && z !== 'rim') n++;
        }
      const p = ax >= 2 ? 0.02 : n <= 1 ? 0.45 : n === 2 ? 0.2 : 0.08;
      if (rnd() < p) {
        b[a] = 0;
        fell.push(a);
      }
    }
  fell.push(...iceSettleSq(b));
  /* centre: thin bridge = few neighbours left; may give way */
  if (b.C === 1) {
    let n = 0;
    for (const sd of ['L', 'R', 'U', 'D'])
      for (const [x, y] of iceSides('C')[sd]) {
        const z = iceAt(b, x, y);
        if (z) n++;
      }
    const p = n >= 7 ? 0 : n === 6 ? 0.08 : n === 5 ? 0.22 : n === 4 ? 0.34 : n === 3 ? 0.55 : 0.8;
    if (rnd() < p) {
      b.C = 0;
      fell.push('C');
    }
  }
  if (b.C !== 1)
    for (const q of iceKeys())
      if (b[q] === 1) {
        b[q] = 0;
        fell.push(q);
      }
  return { b, fell };
}
/* the toy seen from above at a steeper angle so the grid reads as a grid. Thin tray, short icicle legs. */
const ICEG = { C: 40, R: 17, k: 0.68, TZ: 14, RZ: 17, BZ: -5, FZ: -62 };
const iceP = (X, Y, Z) => [X, Y * ICEG.k - Z];
const icePt = (X, Y, Z) => {
  const p = iceP(X, Y, Z);
  return p[0].toFixed(1) + ',' + p[1].toFixed(1);
};
const icePoly = (pts, attrs) => `<polygon points="${pts.map(p => icePt(...p)).join(' ')}" ${attrs}/>`;
const iceHash = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
};
function iceRect(k) {
  const C = ICEG.C;
  if (k === 'C') return [2 * C, 2 * C, 2 * C, 2 * C];
  const [x, y] = k.split('_').map(Number);
  return [x * C, y * C, C, C];
}
/* one snowy beveled block: top face + front face, hollow look on the front */
function iceBlock(k, extra) {
  const [X, Y, w, h] = iceRect(k),
    g = 1.1,
    Z = ICEG.TZ,
    x0 = X + g,
    y0 = Y + g,
    x1 = X + w - g,
    y1 = Y + h - g,
    bv = 4.5,
    big = k === 'C';
  const top = icePoly(
      [
        [x0, y0, Z],
        [x1, y0, Z],
        [x1, y1, Z],
        [x0, y1, Z],
      ],
      'fill="url(#iceTop)"',
    ),
    inner = icePoly(
      [
        [x0 + bv, y0 + bv, Z],
        [x1 - bv, y0 + bv, Z],
        [x1 - bv, y1 - bv, Z],
        [x0 + bv, y1 - bv, Z],
      ],
      `fill="url(#iceSnow${big ? 'B' : ''})"`,
    ),
    bl =
      icePoly(
        [
          [x0, y0, Z],
          [x1, y0, Z],
          [x1 - bv, y0 + bv, Z],
          [x0 + bv, y0 + bv, Z],
        ],
        'fill="#FFFFFF"',
      ) +
      icePoly(
        [
          [x0, y0, Z],
          [x0 + bv, y0 + bv, Z],
          [x0 + bv, y1 - bv, Z],
          [x0, y1, Z],
        ],
        'fill="#F6FBFF"',
      ) +
      icePoly(
        [
          [x0, y1, Z],
          [x0 + bv, y1 - bv, Z],
          [x1 - bv, y1 - bv, Z],
          [x1, y1, Z],
        ],
        'fill="#C9DDEA"',
      ) +
      icePoly(
        [
          [x1, y0, Z],
          [x1, y1, Z],
          [x1 - bv, y1 - bv, Z],
          [x1 - bv, y0 + bv, Z],
        ],
        'fill="#D9E8F2"',
      ),
    front =
      icePoly(
        [
          [x0, y1, Z],
          [x1, y1, Z],
          [x1, y1, Z - 14],
          [x0, y1, Z - 14],
        ],
        'fill="url(#iceFront)"',
      ) +
      icePoly(
        [
          [x1, y0, Z],
          [x1, y1, Z],
          [x1, y1, Z - 14],
          [x1, y0, Z - 14],
        ],
        'fill="#B9D3E3" opacity=".55"',
      );
  const r = iceHash(k),
    sp = [0, 1, 2]
      .map(i => {
        const a = iceHash(k + i),
          b = iceHash(i + k);
        return `<circle cx="${(x0 + bv + 3 + (x1 - x0 - 2 * bv - 6) * a).toFixed(1)}" cy="${((y0 + bv + 3 + (y1 - y0 - 2 * bv - 6) * b) * ICEG.k - Z).toFixed(1)}" r="${(0.7 + r * 0.8).toFixed(1)}" fill="#fff" opacity=".9"/>`;
      })
      .join('');
  const gl1 = iceP(x0 + bv + 3, y0 + bv + 9, Z),
    gl2 = iceP(x0 + bv + 9, y0 + bv + 3, Z),
    gl3 = iceP(x0 + bv + 3, y0 + bv + 15, Z),
    gl4 = iceP(x0 + bv + 15, y0 + bv + 3, Z); /* glint */
  const glint = `<path d="M${gl1[0].toFixed(1)} ${gl1[1].toFixed(1)}L${gl2[0].toFixed(1)} ${gl2[1].toFixed(1)}M${gl3[0].toFixed(1)} ${gl3[1].toFixed(1)}L${gl4[0].toFixed(1)} ${gl4[1].toFixed(1)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>`;
  return `<g class="iceb" ${extra || ''}>${front}${top}${bl}${inner}${sp}${glint}</g>`;
}
/* the figure: a little penguin on the big block */
function icePeng(cls, px, py, rot) {
  const [cx, cy] = px == null ? iceP(120, 124, ICEG.TZ) : [px, py];
  const A = window.GNART || {};
  if (A.pg_ice && A.pg_fall) {
    const fall = rot && Math.abs(rot) > 20;
    const k = fall ? 'pg_fall' : 'pg_ice',
      w = fall ? 74 : 66,
      h = fall ? (w * 294) / 392 : (w * 343) / 306;
    return `<g class="ipeng ${cls || ''}" transform="translate(${cx},${cy}) rotate(${fall ? 0 : rot || 0})"><ellipse cx="0" cy="2" rx="26" ry="7" fill="rgba(40,70,110,.25)"/><image href="${A[k]}" x="${-w / 2}" y="${-h + (fall ? 10 : 6)}" width="${w}" height="${h}"/></g>`;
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
  (window.GNART || {})[
    'ib_mal_' +
      ((() => {
        try {
          if (typeof wantsPink === 'function' && (wantsPink('p1') || wantsPink('p2'))) return wantsPink(me);
        } catch (e) {
          report(e);
        }
        return me === 'p1';
      })()
        ? 'p'
        : 'b')
  ]
    ? `<g class="imallet ${cls || ''}" style="--mx:${x.toFixed(1)}px;--my:${y.toFixed(1)}px;--mr:${rot || 0}deg"><g class="imr"><image href="${
        GNART[
          'ib_mal_' +
            ((() => {
              try {
                if (typeof wantsPink === 'function' && (wantsPink('p1') || wantsPink('p2'))) return wantsPink(me);
              } catch (e) {
                report(e);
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
function iceWeak(g) {
  const out = {};
  if (g.status !== 'active') return out;
  const b = g.ice,
    hold = {};
  for (const q of iceKeys()) if (b[q] === 1) hold[q] = 1;
  for (const k of iceKeys()) {
    if (b[k] !== 1) continue;
    if (k === 'C') {
      let n = 0;
      for (const sd of ['L', 'R', 'U', 'D']) for (const [x, y] of iceSides('C')[sd]) if (iceAt(b, x, y)) n++;
      if (n <= 5) out.C = n <= 3 ? 2 : 1;
      continue;
    }
    if (iceAxes(b, k, hold) <= 1) {
      let n = 0;
      for (const sd of ['L', 'R', 'U', 'D'])
        for (const [x, y] of iceSides(k)[sd]) {
          const z = iceAt(b, x, y);
          if (z && z !== 'rim') n++;
        }
      if (n <= 2) out[k] = n <= 1 ? 2 : 1;
    }
  }
  return out;
}
function iceCrack(k, lv) {
  const [X, Y, w, h] = iceRect(k),
    Z = ICEG.TZ,
    r = i => iceHash(k + 'c' + i);
  let d = '';
  const lines = lv > 1 ? 3 : 2;
  for (let j = 0; j < lines; j++) {
    let x = X + w * (0.2 + 0.6 * r(j)),
      y = Y + h * (0.15 + 0.2 * r(j + 5));
    const p0 = iceP(x, y, Z);
    d += `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`;
    for (let s2 = 0; s2 < 4; s2++) {
      x += (r(j * 7 + s2) - 0.5) * w * 0.35;
      y += h * (0.12 + 0.08 * r(j * 3 + s2));
      x = Math.max(X + 3, Math.min(X + w - 3, x));
      y = Math.min(Y + h - 3, y);
      const p = iceP(x, y, Z);
      d += `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    }
  }
  return `<path class="icrack${lv > 1 ? ' deep' : ''}" d="${d}"/>`;
}
/* cracks that grow out from the hit point, and a block that breaks into shards */
function iceHitCrack(k) {
  const [X, Y, w, h] = iceRect(k),
    Z = ICEG.TZ,
    cx = X + w / 2,
    cy = Y + h / 2,
    r = i => iceHash(k + 'h' + i);
  let d = '';
  const N = 6;
  for (let j = 0; j < N; j++) {
    let a = (j / N) * Math.PI * 2 + r(j) * 0.7,
      x = cx,
      y = cy;
    const p0 = iceP(x, y, Z);
    d += `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`;
    const L = w * (0.35 + r(j + 9) * 0.35),
      n = 4;
    for (let s2 = 1; s2 <= n; s2++) {
      a += (r(j * 5 + s2) - 0.5) * 0.9;
      x += (Math.cos(a) * L) / n;
      y += (Math.sin(a) * L) / n;
      const p = iceP(x, y, Z);
      d += `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    }
  }
  return `<path class="ihitcrack" pathLength="100" d="${d}"/>`;
}
function iceShards(k, dl) {
  const [X, Y, w, h] = iceRect(k),
    Z = ICEG.TZ,
    r = i => iceHash(k + 's' + i),
    cx = X + w * (0.4 + r(1) * 0.2),
    cy = Y + h * (0.4 + r(2) * 0.2);
  const C = [
      [X, Y],
      [X + w, Y],
      [X + w, Y + h],
      [X, Y + h],
    ],
    P = (x, y, z) => {
      const p = iceP(x, y, z);
      return p[0].toFixed(1) + ',' + p[1].toFixed(1);
    };
  let s = '';
  for (let i = 0; i < 4; i++) {
    const a = C[i],
      b = C[(i + 1) % 4],
      m = [(a[0] + b[0]) / 2 + (r(i + 3) - 0.5) * w * 0.2, (a[1] + b[1]) / 2 + (r(i + 7) - 0.5) * h * 0.2];
    const poly = [
      P(cx, cy, Z),
      P(a[0], a[1], Z),
      P(m[0], m[1], Z),
      P(b[0], b[1], Z),
      P(b[0], b[1], Z - 16),
      P(a[0], a[1], Z - 16),
    ].join(' ');
    const id = 'ish' + k + '_' + i + '_' + Math.floor(performance.now() % 1e6);
    const dir = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ][i];
    const c0 = iceP(X + w / 2, Y + h / 2, Z),
      tg = (window.__iceCH && window.__iceCH[k] && window.__iceCH[k][i]) || [c0[0] + dir[0] * 10, c0[1] + 110];
    s += `<g class="ishd" style="--d:${(dl + 0.02 * i).toFixed(2)}s;--dx:${(dir[0] * 10 + (r(i + 11) - 0.5) * 8).toFixed(0)}px;--tx:${(tg[0] - c0[0]).toFixed(1)}px;--ty:${(tg[1] - c0[1]).toFixed(1)}px;--rot:${((r(i + 13) - 0.5) * 90 + dir[0] * 25).toFixed(0)}deg"><clipPath id="${id}"><polygon points="${poly}"/></clipPath><g clip-path="url(#${id})">${iceBlock(k)}</g></g>`;
  }
  return s;
}
function iceDefs() {
  return `<defs>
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

const ICV = { el: null, key: '', dkey: '', W: 0, H: 0 };
/* static scene: wall, table, back legs, tray body, rim, well floor. Built once per game. */
function iceStaticBack() {
  const C = ICEG.C,
    R = ICEG.R,
    TZ = ICEG.TZ,
    RZ = ICEG.RZ,
    BZ = ICEG.BZ,
    FZ = ICEG.FZ,
    S = 6 * C;
  let s = '';
  s += `<rect x="-700" y="-900" width="1700" height="1100" fill="url(#iceWall)"/><rect x="-700" y="${(iceP(0, 0, FZ)[1] - 34).toFixed(1)}" width="1700" height="1200" fill="url(#iceTable)"/>
    <rect x="-700" y="${(iceP(0, 0, FZ)[1] - 34).toFixed(1)}" width="1700" height="3" fill="#B7CDE8" opacity=".55"/>`;
  {
    const tree = (x, y, k) =>
      `<g transform="translate(${x},${y}) scale(${k})"><rect x="-3" y="-6" width="6" height="10" fill="#7A5238"/>${[
        [-24, 20, -4],
        [-40, 16, -20],
        [-54, 11, -36],
      ]
        .map(
          ([t, w, b]) =>
            `<path d="M0 ${t - 6}L${w} ${b}H${-w}Z" fill="#3F9A7B"/><path d="M0 ${t - 6}L${w * 0.5} ${(t - 6 + b) / 2}Q${w * 0.2} ${(t - 6 + b) / 2 + 4} 0 ${(t - 6 + b) / 2}T${-w * 0.5} ${(t - 6 + b) / 2}Z" fill="#fff"/>`,
        )
        .join('')}</g>`;
    s += `<path d="M-700 -40Q-420 -120 -200 -66T60 -74T330 -84T620 -70T1000 -60V60H-700Z" fill="#DCE9F8"/>`;
    for (let i = 0; i < 13; i++)
      s += tree(-330 + i * 78 + iceHash('tx' + i) * 30, -62 - iceHash('ty' + i) * 14, 0.62 + iceHash('tk' + i) * 0.45);
    s += `<path d="M-700 -8Q-380 -70 -120 -40T170 -46T420 -36T1000 -30V90H-700Z" fill="url(#iceHill)"/>`;
  }
  for (let i = 0; i < 7; i++) {
    const yy = iceP(0, 0, FZ)[1] - 20 + i * i * 9 + i * 14;
    s += `<path d="M-700 ${yy}H1000" stroke="#A9C3E2" stroke-width="${0.8 + i * 0.2}" opacity=".3"/>`;
  }
  for (let i = 0; i < 18; i++) {
    const x = -60 + iceHash('f' + i) * 400,
      y = -160 + iceHash('y' + i) * 150;
    s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1 + iceHash('r' + i) * 2.2).toFixed(1)}" fill="#fff" opacity="${(0.5 + iceHash('o' + i) * 0.5).toFixed(2)}"/>`;
  }
  const sh = iceP(S / 2, S / 2 + R, FZ);
  s += `<ellipse cx="${sh[0]}" cy="${(sh[1] + 4).toFixed(1)}" rx="${S * 0.7}" ry="${S * 0.2}" fill="#fff"/><ellipse cx="${sh[0]}" cy="${(sh[1] + 7).toFixed(1)}" rx="${S * 0.66}" ry="${S * 0.175}" fill="#8DB9DD"/><ellipse cx="${sh[0]}" cy="${(sh[1] + 9).toFixed(1)}" rx="${S * 0.645}" ry="${S * 0.162}" fill="url(#icePool)"/><path d="M${(sh[0] - S * 0.42).toFixed(1)} ${(sh[1] + 20).toFixed(1)}q24 7 52 2M${(sh[0] + S * 0.16).toFixed(1)} ${(sh[1] + 30).toFixed(1)}q20 5 44 0" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".7"/>`;
  s += iceLeg(-R + 16, -R + 16, 1) + iceLeg(S + R - 16, -R + 16, 1);
  const o0 = -R,
    o1 = S + R;
  /* tray body (front) + ribs */
  s += icePoly(
    [
      [o0, o1, RZ],
      [o1, o1, RZ],
      [o1, o1, BZ],
      [o0, o1, BZ],
    ],
    'fill="url(#iceTrayFront)"',
  );
  for (let i = 1; i < 18; i++) {
    const x = o0 + ((o1 - o0) * i) / 18,
      a = iceP(x, o1, RZ - 2),
      b = iceP(x, o1, BZ + 2);
    s += `<path d="M${a[0]} ${a[1]}V${b[1]}" stroke="#0B4FB0" stroke-width="2" opacity=".28"/><path d="M${a[0] + 1.6} ${a[1]}V${b[1]}" stroke="#7FC0FF" stroke-width="1" opacity=".45"/>`;
  }
  s += `<path d="M${icePt(o0, o1, BZ)} L${icePt(o1, o1, BZ)}" stroke="#0A3F8F" stroke-width="2.5"/>`;
  /* rim ring with ridges */
  const ring = `M${icePt(o0, o0, RZ)} L${icePt(o1, o0, RZ)} L${icePt(o1, o1, RZ)} L${icePt(o0, o1, RZ)}Z M${icePt(0, 0, RZ)} L${icePt(0, S, RZ)} L${icePt(S, S, RZ)} L${icePt(S, 0, RZ)}Z`;
  s += `<path d="${ring}" fill="url(#iceRim)" fill-rule="evenodd"/>`;
  let ridges = '';
  for (let i = 0; i <= 24; i++) {
    const t = (i / 24) * S;
    [
      [t, -R * 0.5, t, -R * 0.95],
      [-R * 0.5, t, -R * 0.95, t],
      [S + R * 0.5, t, S + R * 0.95, t],
    ].forEach(([a, b, c, d]) => {
      const p = iceP(a, b, RZ),
        q = iceP(c, d, RZ);
      ridges += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
    });
  }
  s += `<path d="${ridges}" stroke="#0E58C2" stroke-width="2.2" opacity=".55" stroke-linecap="round"/><path d="M${icePt(o0 + 2, o0 + 2, RZ)} L${icePt(o1 - 2, o0 + 2, RZ)}" stroke="#BFE3FF" stroke-width="2" opacity=".9"/>`;
  /* inner lip + well floor (holes look down to the dark table under the tray) */
  s += icePoly(
    [
      [0, 0, RZ],
      [S, 0, RZ],
      [S, 0, TZ - 14],
      [0, 0, TZ - 14],
    ],
    'fill="#0D4FA8"',
  );
  s += icePoly(
    [
      [0, 0, TZ - 14],
      [S, 0, TZ - 14],
      [S, S, TZ - 14],
      [0, S, TZ - 14],
    ],
    'fill="url(#iceHole)"',
  );
  s += icePoly(
    [
      [0, 0, RZ],
      [0, S, RZ],
      [0, S, TZ - 14],
      [0, 0, TZ - 14],
    ],
    'fill="#1263CC"',
  );
  return s;
}
function iceLeg(X, Y, back) {
  const { BZ, FZ } = ICEG,
    t = iceP(X, Y, BZ + 2),
    b = iceP(X, Y, FZ),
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
  return `<ellipse cx="${b[0]}" cy="${b[1] + 2}" rx="11" ry="3" fill="rgba(60,35,10,.3)"/><path d="${d}" fill="url(#iceLeg)" stroke="#2C7FD0" stroke-width="1" ${back ? 'opacity=".92"' : ''}/><path d="M${t[0] - 4} ${t[1] + 5} L${b[0] - 1} ${b[1] - 6}" stroke="#fff" stroke-width="2.2" opacity=".55" stroke-linecap="round"/>`;
}
/* front lip over the blocks + front legs: static, drawn above the blocks */
function iceStaticFront() {
  const C = ICEG.C,
    R = ICEG.R,
    RZ = ICEG.RZ,
    S = 6 * C,
    o0 = -R,
    o1 = S + R;
  let s = '';
  s +=
    icePoly(
      [
        [o0, S, RZ],
        [o1, S, RZ],
        [o1, o1, RZ],
        [o0, o1, RZ],
      ],
      'fill="url(#iceRim)"',
    ) +
    `<path d="${(() => {
      let d = '';
      for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * S,
          p = iceP(t, S + R * 0.5, RZ),
          q = iceP(t, S + R * 0.95, RZ);
        d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
      }
      return d;
    })()}" stroke="#0E58C2" stroke-width="2.2" opacity=".55" stroke-linecap="round"/>` +
    `<path d="M${icePt(0, S, RZ)} L${icePt(S, S, RZ)}" stroke="#0A3F8F" stroke-width="1.5" opacity=".7"/>`;
  s += iceLeg(-R + 16, S + R - 16, 0) + iceLeg(S + R - 16, S + R - 16, 0);
  return s;
}
/* what changes: blocks, holes, rubble, the figure, hit targets, the mallet */
function iceDynamic(g, can, hit, fresh, order) {
  const C = ICEG.C,
    R = ICEG.R,
    TZ = ICEG.TZ,
    FZ = ICEG.FZ,
    S = 6 * C,
    fallen = g.status === 'done',
    plunge = fallen && fresh.includes('C');
  let s = '';
  /* rubble: removed blocks lying on the table under the tray (new ones land as their block drops) */
  const gone = iceKeys().filter(k => k !== 'C' && g.ice[k] !== 1);
  let rub = '';
  /* chunks heap on the table under the column they fell from; pile order kept per game on this phone */
  const RO = (window.__iceRO = window.__iceRO || {});
  let ro = (RO[g.id] || []).filter(k => gone.includes(k));
  gone.filter(k => !fresh.includes(k) && !ro.includes(k)).forEach(k => ro.push(k));
  order.filter(k => gone.includes(k) && !ro.includes(k)).forEach(k => ro.push(k));
  gone.filter(k => !ro.includes(k)).forEach(k => ro.push(k));
  RO[g.id] = ro;
  const hgt = {};
  window.__iceCH = {};
  ro.forEach(k => {
    const [X, Y, w, h] = iceRect(k),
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
        px = Math.max(6, Math.min(S - 6, X + w / 2 + dir[0] * 8 + (r(1) - 0.5) * 14)),
        py = S + R - 6 + r(2) * 16,
        bin = Math.round(px / 11);
      const hh = hgt[bin] || 0;
      hgt[bin] = hh + 1;
      hgt[bin - 1] = Math.max(hgt[bin - 1] || 0, hh * 0.6);
      hgt[bin + 1] = Math.max(hgt[bin + 1] || 0, hh * 0.6);
      const z = FZ + 2 + hh * 4.2,
        p = iceP(px, py, z),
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
    window.__iceCH[k] = pts;
  });
  s += `<g class="irubble">${rub}</g>`;
  const blocks = iceKeys().filter(k => g.ice[k] === 1 || fresh.includes(k)),
    rowOf = k => (k === 'C' ? 3.5 : +k.split('_')[1]);
  blocks.sort((a, b) => rowOf(a) - rowOf(b));
  let body = '',
    falling = '';
  const weak = iceWeak(g);
  for (const k of blocks) {
    const on = g.ice[k] === 1,
      isNew = !on && fresh.includes(k);
    if (isNew && !plunge) {
      const d = order.indexOf(k) * 0.12;
      falling += iceShards(k, d);
      continue;
    }
    body += iceBlock(k, `data-k="${k}"`);
    if (on && weak[k]) body += iceCrack(k, weak[k]);
    if (k === 'C') body += icePeng('');
  }
  const lk = order[0];
  let mark = '';
  if (can && lk && lk !== 'C' && g.ice[lk] !== 1 && g.taps && !fresh.length) {
    const [X, Y, w, h] = iceRect(lk);
    mark = icePoly(
      [
        [X + 2, Y + 2, TZ],
        [X + w - 2, Y + 2, TZ],
        [X + w - 2, Y + h - 2, TZ],
        [X + 2, Y + h - 2, TZ],
      ],
      'class="ilasthole"',
    );
  }
  s += `<g class="isheet${plunge ? ' plunge' : fresh.length ? ' iwob' : ''}">${falling}${plunge ? `<g class="iplg">${body}</g>` : body}</g>${mark}`;
  return s;
}
function iceOverlay(g, can, hit, fresh) {
  const C = ICEG.C,
    R = ICEG.R,
    TZ = ICEG.TZ,
    FZ = ICEG.FZ,
    S = 6 * C,
    fallen = g.status === 'done',
    plunge = fallen && fresh.includes('C');
  let s = '';
  /* hit targets (top + front face, >= 44px on the phone), above the front lip */
  if (can && !hit)
    for (const k of iceKeys()) {
      if (k === 'C' || g.ice[k] !== 1) continue;
      const [X, Y, w, h] = iceRect(k);
      s += icePoly(
        [
          [X, Y, TZ + 2],
          [X + w, Y, TZ + 2],
          [X + w, Y + h, TZ - 14],
          [X, Y + h, TZ - 14],
        ],
        `class="ihit" data-act="ice-tap" data-k="${k}" fill="transparent"`,
      );
    }
  if (fallen && g.ice.C !== 1) {
    const p = iceP(150, S + R + 30, FZ);
    s += `<g class="${plunge ? 'ipengdown' : ''}">${icePeng('', p[0], p[1] + 6, -80)}</g>`;
  }
  /* mallet: resting on the table on my turn, one tap onto the block on a hit */
  if (hit) {
    const [X, Y, w, h] = iceRect(hit.k),
      p = iceP(X + w / 2, Y + h / 2, TZ);
    s += iceMallet(p[0] - 3, p[1] + 3, 'swing');
    let sh = '';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + iceHash(hit.k + i) * 0.6,
        d = 16 + iceHash(i + hit.k) * 14;
      sh += `<rect class="ishard" x="-2" y="-1.5" width="${(3 + iceHash('w' + i) * 3).toFixed(1)}" height="3" rx="1" fill="#FFFFFF" stroke="#BFD9EA" stroke-width=".5" style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d * 0.7 - 6).toFixed(1)}px"/>`;
    }
    s +=
      iceHitCrack(hit.k) +
      `<g transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)})"><circle class="iflash" r="14" fill="#fff"/>${sh}</g>`;
  } else if (can) {
    const p = iceP(S * 0.5, S + R + 40, FZ);
    s += iceMallet(p[0] + 30, p[1] - 30, 'rest', -100);
  }
  return s;
}
function iceAv(p, lab) {
  const on = lab.on;
  return `<div class="iav ${p}${on ? ' on' : ''}"><i>${ava(p)}</i><span>${lab.t}</span></div>`;
}
function iceSqView(g) {
  const can = g.status === 'active' && g.turn === me,
    fallen = g.status === 'done',
    left = iceKeys().filter(k => k !== 'C' && g.ice[k] === 1).length;
  const sent = ui.g.iceSent && ui.g.iceSent.id === g.id && performance.now() - ui.g.iceSent.t < 800;
  let cap;
  if (fallen)
    cap = g.winner === me ? `<div class="icap win">You won!</div>` : `<div class="icap lose">${nm(g.winner)} won</div>`;
  else if (sent) cap = `<div class="icap sent">Sent</div>`;
  else if (can) cap = `<div class="icap go">Your turn · tap a block</div>`;
  else cap = `<div class="icap wait">Waiting for ${esc(nameOf(g.turn))}…</div>`;
  const opp = other(me),
    fx = ui.g.iceFx !== g.id + ':' + g.taps;
  const lastBy = other(g.turn),
    lf = g.lastFell || 0,
    who = lastBy === me ? 'You' : esc(nameOf(lastBy)),
    crk = Object.keys(iceWeak(g)).length;
  const msg = fallen
    ? `${nm(other(g.winner))} dropped the penguin`
    : !g.taps
      ? can
        ? 'Tap a block to knock it out'
        : `${esc(nameOf(g.turn))} is tapping…`
      : lf > 1
        ? `${who} knocked out ${lf} blocks`
        : `${who} knocked out 1 block`;
  const tip = can && !ui.g.iceHit && crk ? `<span class="ichip tip">Cracked ice can drop when hit nearby</span>` : '';
  const pop =
    fx && g.lastFell > 1 && !fallen
      ? `<div class="ipop">${g.lastFell} FELL</div>`
      : fx && fallen
        ? `<div class="ipop big">SPLASH!</div>`
        : '';
  const md = p => (fallen ? (g.winner === p ? 'cheer' : 'sad') : left < 14 && g.turn === p ? 'pout' : 'happy'),
    fg = (p, c) =>
      `<div class="wkic ${c}${!fallen && g.turn === p ? ' on' : ''}${fallen && g.winner === p ? ' win' : ''}"><i>${CH.full(p, md(p))}</i></div>`;
  return `${head('Don’t Break the Ice')}<div class="icest w${fallen || left > 24 ? 0 : left > 14 ? 1 : 2}" id="ice-st"><div class="wkics" aria-hidden="true">${fg(me, 'a')}${fg(opp, 'b')}</div><div class="ihud">${iceAv(me, { t: 'You', on: g.turn === me && !fallen })}${cap}${iceAv(opp, { t: nm(opp), on: g.turn === opp && !fallen })}</div>${pop}
    <div class="ifoot"><span class="icol">${tip}<span class="ichip">${msg}</span></span>${fallen ? '' : `<span class="ichip n">${left}<small>left</small></span>`}</div></div>${fallen ? `<div class="actionbar icebar">${doneRow(g)}</div>` : ''}`;
}
/*
 * the SVG element lives on between renders (so a running drop animation is never restarted); only the
 * changed layer is rebuilt
 */
function icePressBind(el) {
  if (el.icePress) return;
  el.icePress = true;
  const clr = () => el.querySelectorAll('.iceb.ipress').forEach(b => b.classList.remove('ipress'));
  el.addEventListener('pointerdown', e => {
    const t = e.target && e.target.closest && e.target.closest('.ihit');
    if (!t) return;
    clr();
    const b = el.querySelector(`.iceb[data-k="${t.dataset.k}"]`);
    if (b) b.classList.add('ipress');
    try {
      navigator.vibrate && navigator.vibrate(6);
    } catch (e) {
      report(e);
    }
  });
  ['pointercancel', 'pointerleave'].forEach(n => el.addEventListener(n, clr));
}
function iceMount(g) {
  const host = document.getElementById('ice-st');
  if (!host) return;
  const V = ICV;
  const wrap = host.closest('.wrap'),
    h0 = host.getBoundingClientRect().height,
    bot = wrap ? wrap.getBoundingClientRect().bottom + scrollY : document.documentElement.scrollHeight;
  const H = Math.max(260, Math.floor(h0 + (innerHeight - bot) - 1));
  host.style.height = H + 'px';
  const W = host.clientWidth;
  if (!V.el) {
    V.el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    V.el.setAttribute('class', 'icesvg');
    V.el.setAttribute('role', 'img');
    V.el.setAttribute('aria-label', 'Ice block tray');
    V.el.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    V.el.innerHTML = `${iceDefs()}<g class="iback"></g><g class="idyn"></g><g class="ifront"></g><g class="iover"></g>`;
  }
  if (V.el.parentNode !== host) host.insertBefore(V.el, host.firstChild);
  icePressBind(V.el);
  /* fit by measurement: the viewBox follows the stage's aspect so the toy fills it at any phone size */
  if (V.W !== W || V.H !== H) {
    V.W = W;
    V.H = H;
    const vw = 264,
      vh = (vw * H) / W,
      cy = iceP(120, 118, ICEG.TZ)[1];
    V.el.setAttribute('viewBox', `${(120 - vw / 2).toFixed(1)} ${(cy - vh * 0.46).toFixed(1)} ${vw} ${vh.toFixed(1)}`);
    /* room under the tray for the players */ const ft = iceP(0, 6 * ICEG.C + ICEG.R, ICEG.BZ)[1],
      y = ((ft - (cy - vh * 0.46)) * W) / vw;
    host.style.setProperty('--wkh', Math.round(Math.max(84, Math.min(250, W * 0.46, H - y - 8))) + 'px');
  }
  const skey = 'v14';
  if (V.key !== skey) {
    V.key = skey;
    V.el.querySelector('.iback').innerHTML = iceStaticBack();
    V.el.querySelector('.ifront').innerHTML = iceStaticFront();
  }
  const can = g.status === 'active' && g.turn === me,
    hit = ui.g.iceHit && ui.g.iceHit.id === g.id ? ui.g.iceHit : null;
  const mk = g.id + ':' + g.taps,
    showFall = ui.g.iceFx !== mk;
  const fresh = showFall ? g.fell || [] : [],
    order = g.fell || [];
  const dkey = [g.id, g.taps, g.status, g.turn, me, can, hit ? hit.k : '', showFall ? 'f' : ''].join('|');
  if (V.dkey !== dkey) {
    V.dkey = dkey;
    V.el.querySelector('.idyn').innerHTML = iceDynamic(g, can && !hit, hit, fresh, order);
    V.el.querySelector('.iover').innerHTML = iceOverlay(g, can && !hit, hit, fresh);
    ui.g.iceFx = mk;
    if (fresh.length) V.el.querySelector('.idyn').getBoundingClientRect();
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
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `${Object.entries(g.ice).filter(([k, v]) => v && k !== 'C').length} blocks left`,
  view(g) {
    return g.sq ? iceSqView(g) : iceHexView(g);
  },
  after(g) {
    if (!g.sq) {
      const box = document.querySelector('#view .icebox');
      if (!box) return;
      const v = document.getElementById('view');
      let bot = 0;
      [...v.children].forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.height && getComputedStyle(el).position !== 'fixed') bot = Math.max(bot, r.bottom);
      });
      const extra = window.innerHeight - bot - 10,
        r = box.getBoundingClientRect();
      if (extra > 4 && !box.style.maxWidth) box.style.height = r.height + extra + 'px';
      return;
    }
    iceMount(g);
  },
  async act(a, t, g) {
    if (a === 'ice-start' || a === 'ice-again') return this.start();
    if (a !== 'ice-tap' || !g || g.turn !== me || g.status !== 'active') return;
    const k = t.dataset.k;
    if (g.ice[k] !== 1) return;
    if (!g.sq) {
      const ice = { ...g.ice };
      ice[k] = 0;
      const fell = [k, ...iceSettle(ice)];
      try {
        navigator.vibrate && navigator.vibrate(fell.length > 1 ? [15, 30, 15] : 12);
      } catch (e) {
        report(e);
      }
      const patch = { ice, fell, lastFell: fell.length, taps: g.taps + 1, turn: other(me) };
      if (ice['0_0'] !== 1) {
        patch.status = 'done';
        patch.winner = other(me);
      }
      return upd(g, patch);
    }
    if (ui.g.iceHit) return;
    ui.g.iceHit = { id: g.id, k };
    /* the mallet appears at once by touching only the overlay layer (no full re-render under the finger) */
    if (ICV.el && ICV.el.isConnected) {
      ICV.el.querySelector('.iover').innerHTML = iceOverlay(g, false, ui.g.iceHit, []);
      ICV.dkey = '';
    } else render();
    /* one mallet tap (250ms), then the block drops */
    setTimeout(() => {
      try {
        gnFx('clack', { pitch: 1.9, vol: 0.55 });
        gnImpact('light');
      } catch (e) {
        report(e);
      }
    }, 210);
    await new Promise(r => setTimeout(r, 400));
    ui.g.iceHit = null;
    const r = iceTapSq(g.ice, k, Math.random),
      fell = r.fell;
    try {
      gnFx('crunch', { vol: fell.length > 1 ? 1 : 0.7 });
      const el = document.querySelector(`[data-act=ice-tap][data-k="${k}"]`);
      gnSparkle(el, fell.length > 1 ? 16 : 9);
      if (r.b.C !== 1) {
        setTimeout(() => {
          gnFx('splash');
          gnImpact('heavy');
        }, 450);
      } else if (fell.length > 1) gnImpact('light');
    } catch (e) {
      report(e);
    }
    try {
      navigator.vibrate && navigator.vibrate(r.b.C !== 1 ? [40, 30, 90] : fell.length > 1 ? [15, 30, 15] : 12);
    } catch (e) {
      report(e);
    }
    const patch = { ice: r.b, fell, lastFell: fell.length, taps: g.taps + 1, turn: other(me) };
    if (r.b.C !== 1) {
      patch.status = 'done';
      patch.winner = other(me);
      patch.lastFell = fell.filter(x => x !== 'C').length;
    }
    ui.g.iceSent = { id: g.id, t: performance.now() };
    setTimeout(() => {
      const c = cur();
      if (c && c.id === g.id) render();
    }, 850);
    await upd(g, patch);
  },
};
