/* MEXICAN TRAIN */
/*
 * Rules (mastersofgames.com + mexicantrain.com, two players): double-twelve set (91 tiles). Each
 * round starts from a hub double. 15 tiles each, the rest is the boneyard. Trains: yours, theirs, and
 * the Mexican Train. A turn: play ONE tile on your train, the Mexican Train, or their train if it is
 * open (has a marker). Can't play: draw one; if it fits you may play it, otherwise your marker goes
 * on your train (open) and the turn passes. Playing on your own train takes your marker off. A double
 * gives you another turn and must be covered before anything else is played anywhere (if you can't
 * cover it, draw; still nothing, your train opens and they must cover it). First to empty their hand
 * wins the round and scores 0; the other scores the pips left in hand. If the boneyard is empty and
 * nobody can play, both score their pips. Lowest total after the last round wins. tap one and it goes
 * on the only train it fits, or tap the glowing train you want; one big DRAW button only when you
 * have nothing to play.
 */
const MT_COL = [
  '#B9B9C0',
  '#29A9EE',
  '#2DB34A',
  '#E5322B',
  '#8B5A2B',
  '#1F4FD8',
  '#E8A800',
  '#C2185B',
  '#00897B',
  '#6A1B9A',
  '#F57C00',
  '#455A64',
  '#111114',
];
const MT_PIP = (() => {
  const g3 = [0.25, 0.5, 0.75],
    g4 = [0.2, 0.4, 0.6, 0.8],
    c = (x, y) => [x, y];
  const L = [
    [],
    [c(0.5, 0.5)],
    [c(0.27, 0.27), c(0.73, 0.73)],
    [c(0.27, 0.27), c(0.5, 0.5), c(0.73, 0.73)],
    [c(0.27, 0.27), c(0.73, 0.27), c(0.27, 0.73), c(0.73, 0.73)],
    [c(0.27, 0.27), c(0.73, 0.27), c(0.5, 0.5), c(0.27, 0.73), c(0.73, 0.73)],
  ];
  L[6] = [0, 1, 2].flatMap(r => [c(0.3, g3[r]), c(0.7, g3[r])]);
  L[7] = [...L[6], c(0.5, 0.5)];
  L[8] = g3.flatMap(y => g3.map(x => c(x, y))).filter(p => !(p[0] === 0.5 && p[1] === 0.5));
  L[9] = g3.flatMap(y => g3.map(x => c(x, y)));
  L[10] = g4.flatMap((y, ri) => g3.map(x => c(x, y))).filter((p, i) => !(p[0] === 0.5 && (i === 4 || i === 7)));
  L[11] = g4.flatMap(y => g3.map(x => c(x, y))).filter((p, i) => i !== 7);
  L[12] = g4.flatMap(y => g3.map(x => c(x, y)));
  return L;
})();
const mtT = s => s.split('-').map(Number),
  mtS = (a, b) => a + '-' + b,
  mtPips = h =>
    (h || []).reduce((n, s) => {
      const [a, b] = mtT(s);
      return n + a + b;
    }, 0);
const mtEng = g => 12 - ((g.round || 0) % 13);
const mtEnd = (g, tr) => {
  const t = (g.trains[tr] || {}).t || [];
  return t.length ? t[t.length - 1][1] : mtEng(g);
};
/* every legal play for p right now: {s,tr,flip} */
function mtLegal(g, p) {
  const h = g.hands[p] || [],
    o = other(p),
    out = [];
  const pend = g.pend && g.pend.tr ? g.pend : null;
  const trs = pend ? [pend.tr] : [p, 'mx', ...(g.trains[o] && g.trains[o].open ? [o] : [])];
  for (const s of h) {
    const [a, b] = mtT(s);
    for (const tr of trs) {
      const e = mtEnd(g, tr);
      if (a === e || b === e) out.push({ s, tr });
    }
  }
  return out;
}
/*
 * the round's double is in the deal. Whoever holds it sets it in the hub and goes first; if nobody
 * has it, players draw from the boneyard in turn (starting with first) until it turns up.
 */
function mtDeal(round, first, H) {
  H = H || 15;
  const E = 12 - (round % 13),
    eng = mtS(E, E),
    all = [];
  for (let a = 0; a <= 12; a++) for (let b = a; b <= 12; b++) all.push(mtS(a, b));
  const d = shuffle(all),
    hands = { p1: d.slice(0, H), p2: d.slice(H, 2 * H) },
    bone = d.slice(2 * H);
  let who = hands.p1.includes(eng) ? 'p1' : hands.p2.includes(eng) ? 'p2' : null,
    drawn = 0,
    p = first || 'p1';
  /*
   * nobody was dealt it -> it comes out of the pick up pile and goes in the hub, and the round's
   * first player starts (no drawing marathon)
   */
  if (!who) {
    const k = bone.indexOf(eng);
    if (k >= 0) bone.splice(k, 1);
    who = p;
    drawn = -1;
    hands[who].push(eng);
  }
  who = who || first || 'p1';
  hands[who] = hands[who].filter(x => x !== eng);
  return {
    round,
    hands,
    bone,
    trains: { p1: { t: [], open: false }, p2: { t: [], open: false }, mx: { t: [] } },
    pend: null,
    drew: 0,
    passes: 0,
    turn: who,
    rstart: first,
    eng: { by: who, drawn },
  };
}
/* train plan: line up your tiles in the order you mean to play them on your train. Private to this phone. */
/* table zoom: pinch, drag to look around, +/- buttons, ⤢ fits the whole table again. Kept per game on this phone. */
const MTZ = {};
function mtZ(g) {
  if (!MTZ[g.id]) {
    let z = null;
    try {
      z = JSON.parse(localStorage.getItem('gn-mt-z-' + g.id) || 'null');
    } catch (e) {
      report(e);
    }
    MTZ[g.id] = z && z.s ? z : { s: 1, x: 0, y: 0 };
  }
  return MTZ[g.id];
}
function mtZSave(g) {
  MTZ[g.id].user = true;
  try {
    localStorage.setItem('gn-mt-z-' + g.id, JSON.stringify(MTZ[g.id]));
  } catch (e) {
    report(e);
  }
}
/* until you zoom yourself, the table frames whatever has been played so short trains are big and readable */
function mtZAuto(g) {
  const z = mtZ(g);
  if (z.user) return;
  const tb = document.querySelector('#view .mttable'),
    sv = tb && tb.querySelector('svg');
  if (!sv) return;
  const vb = (sv.getAttribute('viewBox') || '').split(/\s+/).map(Number);
  if (vb.length < 4) return;
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (const el of sv.children) {
    if (el.tagName === 'defs') continue;
    let b;
    try {
      b = el.getBBox();
    } catch (_) {
      continue;
    }
    if (!b || !b.width) continue;
    if (b.width > vb[2] * 0.9 && b.height > vb[3] * 0.9) continue;
    x0 = Math.min(x0, b.x);
    y0 = Math.min(y0, b.y);
    x1 = Math.max(x1, b.x + b.width);
    y1 = Math.max(y1, b.y + b.height);
  }
  if (x1 <= x0) return;
  const r = tb.getBoundingClientRect(),
    k = Math.min(r.width / vb[2], r.height / vb[3]),
    pad = 22,
    bw = (x1 - x0) * k + pad * 2,
    bh = (y1 - y0) * k + pad * 2;
  const s = Math.max(1, Math.min(3, Math.min(r.width / bw, r.height / bh)));
  const cx = ((x0 + x1) / 2 - vb[0] - vb[2] / 2) * k,
    cy = ((y0 + y1) / 2 - vb[1] - vb[3] / 2) * k;
  z.s = s;
  z.x = -cx * s;
  z.y = -cy * s;
  mtZClamp(z, r.width, r.height);
  z.user = false;
  mtZApply(g);
}
function mtZClamp(z, w, h) {
  z.s = Math.max(1, Math.min(3.5, z.s));
  const mx = ((z.s - 1) * w) / 2,
    my = ((z.s - 1) * h) / 2;
  z.x = Math.max(-mx, Math.min(mx, z.x));
  z.y = Math.max(-my, Math.min(my, z.y));
  if (z.s <= 1.001) {
    z.s = 1;
    z.x = 0;
    z.y = 0;
  }
}
const mtZoomCss = g => {
  const z = mtZ(g);
  return `transform:translate(${z.x}px,${z.y}px) scale(${z.s})`;
};
function mtZApply(g) {
  const el = document.querySelector('.mttable .mtzw');
  if (el) el.style.transform = `translate(${mtZ(g).x}px,${mtZ(g).y}px) scale(${mtZ(g).s})`;
}
function mtZBind(g) {
  const tb = document.querySelector('#view .mttable');
  if (!tb || tb._z) return;
  tb._z = 1;
  tb.style.touchAction = 'none';
  const pts = new Map();
  let st = null,
    moved = false;
  const sz = () => {
    const r = tb.getBoundingClientRect();
    return [r.width, r.height];
  };
  tb.addEventListener('dblclick', e => {
    if (e.target.closest('.mtzoom')) return;
    const z = mtZ(g),
      r = tb.getBoundingClientRect(),
      [w, h] = [r.width, r.height];
    if (z.s > 1.05) {
      z.s = 1;
      z.x = 0;
      z.y = 0;
    } else {
      const px = e.clientX - r.left - w / 2,
        py = e.clientY - r.top - h / 2;
      z.s = 2;
      z.x = -px;
      z.y = -py;
    }
    mtZClamp(z, w, h);
    mtZSave(g);
    mtZApply(g);
    render();
  });
  tb.addEventListener('pointerdown', e => {
    if (e.target.closest('.mtzoom')) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    const z = mtZ(g);
    moved = false;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      st = {
        d: Math.hypot(a[0] - b[0], a[1] - b[1]),
        s: z.s,
        x: z.x,
        y: z.y,
        cx: (a[0] + b[0]) / 2,
        cy: (a[1] + b[1]) / 2,
      };
    } else st = { px: e.clientX, py: e.clientY, x: z.x, y: z.y, s: z.s };
  });
  tb.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId) || !st) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    const z = mtZ(g),
      [w, h] = sz();
    if (pts.size >= 2 && st.d) {
      const [a, b] = [...pts.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      z.s = (st.s * d) / st.d;
      const cx = (a[0] + b[0]) / 2,
        cy = (a[1] + b[1]) / 2;
      z.x = st.x + (cx - st.cx);
      z.y = st.y + (cy - st.cy);
      moved = true;
    } else if (z.s > 1 && st.px != null) {
      const dx = e.clientX - st.px,
        dy = e.clientY - st.py;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (moved) {
        z.x = st.x + dx;
        z.y = st.y + dy;
      }
    }
    mtZClamp(z, w, h);
    mtZApply(g);
  });
  const up = e => {
    pts.delete(e.pointerId);
    if (pts.size < 2 && st && st.d) {
      const p = [...pts.values()][0];
      st = p ? { px: p[0], py: p[1], x: mtZ(g).x, y: mtZ(g).y, s: mtZ(g).s } : null;
    }
    if (!pts.size) {
      if (moved) {
        mtZSave(g);
        tb._swallow = Date.now();
      }
    }
  };
  tb.addEventListener('pointerup', up);
  tb.addEventListener('pointercancel', up);
  /* a drag or pinch is not a tap on a train */
  tb.addEventListener(
    'click',
    e => {
      if (tb._swallow && Date.now() - tb._swallow < 350) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
}
const mtPlanK = g => 'gn-mt-plan-' + g.id + '-' + me + '-' + (g.round || 0);
function mtPlan(g) {
  let a = [];
  try {
    a = JSON.parse(localStorage.getItem(mtPlanK(g)) || '[]');
  } catch (e) {
    report(e);
  }
  const hand = new Set(g.hands[me] || []);
  let cur = mtEnd(g, me);
  const out = [];
  for (const s of a) {
    if (!hand.has(s)) continue;
    const [x, y] = mtT(s);
    if (x === cur) {
      out.push({ s, a: x, b: y });
      cur = y;
    } else if (y === cur) {
      out.push({ s, a: y, b: x });
      cur = x;
    } else break;
  }
  return { list: out, end: cur };
}
const mtPlanSet = (g, arr) => {
  try {
    localStorage.setItem(mtPlanK(g), JSON.stringify(arr));
  } catch (e) {
    report(e);
  }
};
function mtAutoPlan(hand, e) {
  let best = [],
    n = 0;
  const used = new Set();
  const go = (cur, path) => {
    if (++n > 150000) return;
    if (path.length > best.length) best = path.slice();
    for (const s of hand) {
      if (used.has(s)) continue;
      const [x, y] = mtT(s);
      if (x !== cur && y !== cur) continue;
      used.add(s);
      path.push(s);
      go(x === cur ? y : x, path);
      path.pop();
      used.delete(s);
    }
  };
  go(e, []);
  return best;
}
function mtPlanPanel(g, P) {
  const e = mtEnd(g, me),
    tiles = P.list
      .map(
        (t, i) =>
          `<button class="mtpt" data-act="mtrain-pcut" data-i="${i}" aria-label="Remove ${t.s} and after">${mtTile(t.a + '-' + t.b, { w: 44, v: t.a === t.b })}<i>${i + 1}</i></button>`,
      )
      .join('');
  const left = (g.hands[me] || []).length - P.list.length;
  return `<div class="mtplan"><div class="mtph"><b>Your train plan</b><span>starts on ${e} · ${P.list.length} planned · ${left} extra</span></div>
    <div class="mtprow">${tiles || '<em>Tap tiles in your hand to line them up, starting with a ' + e + '.</em>'}${P.list.length ? `<span class="mtpend">ends on ${P.end}</span>` : ''}</div>
    <div class="mtpbtns"><button class="btn ghost" data-act="mtrain-pauto">Plan it for me</button><button class="btn ghost" data-act="mtrain-pclear">Clear</button><button class="btn" data-act="mtrain-plan">Done</button></div></div>`;
}
const mtSeen = id => {
  try {
    return localStorage.getItem('gn-mt-seen-' + id + '-' + me);
  } catch (_) {
    return null;
  }
};
const mtSeenSet = (id, v) => {
  try {
    localStorage.setItem('gn-mt-seen-' + id + '-' + me, v);
  } catch (e) {
    report(e);
  }
};
/*
 * Dominos v2 look: white tiles with a black centre bar and a brass spinner, one colour per pip number
 * (standard double-12 set), a black octagon hub with the engine double in the middle, trains running
 * out from the hub like spokes (theirs up, the shared train right, yours down), glossy plastic train
 * markers on open trains, the boneyard as a face-down pile, and your tiles standing on a black
 * two-tier rack.
 */
/*
 * Dominos v2 look: white tiles with a black centre bar and a brass spinner, one colour per pip number
 * (standard double-12 set), a black octagon hub with the engine double in the middle, trains running
 * out from the hub like spokes (theirs up, the shared train right, yours down), glossy plastic train
 * markers on open trains, the boneyard as a face-down pile, and your tiles standing on a black
 * two-tier rack.
 */
/*
 * Dominos v2 look: white tiles with a black centre bar and a brass spinner, one colour per pip number
 * (standard double-12 set), a black octagon hub with the engine double in the middle, trains running
 * out from the hub like spokes (theirs up, the shared train right, yours down), glossy plastic train
 * markers on open trains, the boneyard as a face-down pile, and your tiles standing on a black
 * two-tier rack.
 */
/* one tile drawn into a parent SVG. vertical: a on top, b below; horizontal: a left, b right. L = long side */
function mtTileG(a, b, x, y, L, vert, cls) {
  const W = L / 2,
    w = vert ? W : L,
    h = vert ? L : W,
    R = W * 0.17,
    ed = W * 0.075;
  /* recessed painted pip: darker rim, flat colour, a little inner shade at the top */
  const half = (n, ox, oy) => {
    const r = W * (n <= 5 ? 0.098 : n <= 9 ? 0.084 : 0.074);
    return (MT_PIP[n] || [])
      .map(([px, py]) => {
        const cx = ox + px * W,
          cy = oy + py * W;
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 1.12).toFixed(2)}" fill="#000" opacity=".22"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(2)}" fill="${MT_COL[n]}"/><path d="M${(cx - r * 0.82).toFixed(1)} ${(cy - r * 0.2).toFixed(1)}a${(r * 0.82).toFixed(2)} ${(r * 0.82).toFixed(2)} 0 0 1 ${(r * 1.64).toFixed(2)} 0" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="${(r * 0.32).toFixed(2)}"/>`;
      })
      .join('');
  };
  /* engraved divider: dark groove with a light edge under it */
  const bar = vert
    ? `<rect x="${(x + W * 0.14).toFixed(1)}" y="${(y + W - W * 0.022).toFixed(1)}" width="${(W * 0.72).toFixed(1)}" height="${(W * 0.044).toFixed(2)}" rx="${(W * 0.02).toFixed(2)}" fill="#3A342A"/><rect x="${(x + W * 0.14).toFixed(1)}" y="${(y + W + W * 0.022).toFixed(1)}" width="${(W * 0.72).toFixed(1)}" height="${(W * 0.025).toFixed(2)}" fill="#fff" opacity=".8"/>`
    : `<rect x="${(x + W - W * 0.022).toFixed(1)}" y="${(y + W * 0.14).toFixed(1)}" width="${(W * 0.044).toFixed(2)}" height="${(W * 0.72).toFixed(1)}" rx="${(W * 0.02).toFixed(2)}" fill="#3A342A"/><rect x="${(x + W + W * 0.022).toFixed(1)}" y="${(y + W * 0.14).toFixed(1)}" width="${(W * 0.025).toFixed(2)}" height="${(W * 0.72).toFixed(1)}" fill="#fff" opacity=".8"/>`;
  const sx = x + (vert ? W / 2 : W),
    sy = y + (vert ? W : W / 2);
  const spin = `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${(W * 0.062).toFixed(2)}" fill="#B8902F"/><circle cx="${(sx - W * 0.015).toFixed(1)}" cy="${(sy - W * 0.018).toFixed(1)}" r="${(W * 0.035).toFixed(2)}" fill="#F2D27A"/>`;
  return `<g class="mtg${cls ? ' ' + cls : ''}"><rect x="${(x + W * 0.05).toFixed(1)}" y="${(y + ed + W * 0.06).toFixed(1)}" width="${w}" height="${h}" rx="${R}" fill="rgba(0,0,0,.3)"/><rect x="${x}" y="${(y + ed).toFixed(1)}" width="${w}" height="${h}" rx="${R}" fill="#C9BFA8"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${R}" fill="url(#mtface)" stroke="#BDB39C" stroke-width="${(W * 0.025).toFixed(2)}"/><rect x="${(x + W * 0.05).toFixed(1)}" y="${(y + W * 0.04).toFixed(1)}" width="${(w - W * 0.1).toFixed(1)}" height="${(W * 0.05).toFixed(2)}" rx="${(W * 0.025).toFixed(2)}" fill="#fff" opacity=".7"/>${bar}${half(a, x, y)}${half(b, vert ? x : x + W, vert ? y + W : y)}${spin}</g>`;
}
/* standalone tile (hand, hub card): upright unless o.v false */
function mtTile(s, o) {
  o = o || {};
  const [a0, b0] = mtT(s),
    [a, b] = o.flip ? [b0, a0] : [a0, b0],
    v = o.v !== false,
    L = o.w || 60,
    W = L / 2,
    w = v ? W : L,
    h = v ? L : W;
  return `<svg class="mtile${o.cls ? ' ' + o.cls : ''}" viewBox="-1 -1 ${w + 3} ${h + 4}" width="${w + 3}" height="${h + 4}" aria-label="${a} and ${b}" ${o.attr || ''}>${MT_DEFS}${mtTileG(a, b, 0, 0, L, v)}</svg>`;
}
const MT_DEFS = `<defs><linearGradient id="mtface" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF7"/><stop offset=".55" stop-color="#F8F3E6"/><stop offset="1" stop-color="#EAE1CC"/></linearGradient></defs>`;
/* glossy plastic engine (the train marker). x,y = centre bottom, s = scale, dir = 1 faces right */
function mtLocoG(col, x, y, s, dir) {
  const d = dir || 1;
  return `<g class="mtloco" transform="translate(${x} ${y}) scale(${s * d} ${s})"><ellipse cx="0" cy="1" rx="13" ry="3" fill="rgba(0,0,0,.3)"/>
  <rect x="-12" y="-11" width="15" height="10" rx="2" fill="${col}"/><rect x="1" y="-17" width="10" height="16" rx="2.2" fill="${col}"/><rect x="-9" y="-19" width="4" height="8" rx="1" fill="${col}"/>
  <path d="M-13 -1h4l-2 -4h-2z" fill="${col}"/><circle cx="-7" cy="-1" r="3.2" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><circle cx="1" cy="-1" r="3.2" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><circle cx="8" cy="-1" r="3.2" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/>
  <rect x="3" y="-15" width="6" height="5" rx="1" fill="rgba(0,0,0,.35)"/><rect x="-11" y="-10" width="13" height="3" rx="1.5" fill="#fff" opacity=".45"/><rect x="2" y="-16.5" width="2" height="12" rx="1" fill="#fff" opacity=".5"/><rect x="-8.5" y="-18.5" width="1.2" height="6" fill="#fff" opacity=".5"/></g>`;
}
const MT_MX = '#F2A900';
/* the table: one SVG, 360 x 440, hub at (180,212). Each train follows its own path out of the hub and turns a corner
   (like the photos), so 5-6 tiles show before older ones fold into a +N count by the hub. */
let MT_VB = [400, 440],
  MT_H = [200, 220];
const MT_HR = 44,
  MT_L = 50;
/* the table fills its box: width follows the box's shape (height fixed at 440 units) */
function mtSetVB(ar) {
  const VW = Math.round(Math.max(340, Math.min(560, 440 * (ar || 0.9))));
  MT_VB = [VW, 440];
  MT_H = [VW / 2, 220];
}
/*
 * table: every train snakes through its own area, tiles touch end to end and turn corners against the
 * side of the last tile; all tiles shrink together until every train fits. A coloured track runs
 * under each train (pink you, blue/pink them, gold shared) and the open end is a pill in the owner's
 * colour.
 */
/*
 * areas: theirs = top-left block (stub up, then rows running left/right, stepping up), yours =
 * bottom-left block (stub down, rows
 *    stepping down), shared = right column (stub right, then columns running up/down, stepping right).
 *    Pile sits left of the hub.
 */
function mtAreas(o, L) {
  const VW = MT_VB[0],
    [HX, HY] = MT_H,
    A = MT_HR * 0.924,
    R = HX + A - 12;
  return {
    [o]: { x: HX, y: HY - A, s: [0, -1], d: [-1, 0], t: [0, -1], r: [6, 6, R, HY - A + 0.5] },
    mx: { x: HX + A, y: HY, s: [1, 0], d: [0, -1], t: [1, 0], r: [HX + A - 0.5, 6, VW - 6, 434] },
    [me]: { x: HX, y: HY + A, s: [0, 1], d: [-1, 0], t: [0, 1], r: [6, HY + A - 0.5, R, 434] },
  };
}
function mtSnake(t, ar, L) {
  const W = L / 2,
    r = ar.r,
    out = [];
  let x = ar.x,
    y = ar.y,
    li = 0,
    n = 0,
    adv = 0,
    band = W / 2;
  /* leg 0 = a short stub straight out of the hub; then runs (d, -d, d...) joined by one-tile connectors (t) */
  const leg = k =>
    k === 0
      ? { d: ar.s, one: 1 }
      : k % 2 === 0
        ? { d: ar.t, one: 1 }
        : { d: ((k - 1) / 2) % 2 ? [-ar.d[0], -ar.d[1]] : ar.d, one: 0 };
  const inR = (cx, cy, w, h) =>
    cx - w / 2 >= r[0] - 0.01 && cx + w / 2 <= r[2] + 0.01 && cy - h / 2 >= r[1] - 0.01 && cy + h / 2 <= r[3] + 0.01;
  const place = (al, ac) => {
    for (let guard = 0; guard < 80; guard++) {
      const lg = leg(li),
        [dx, dy] = lg.d;
      /* a connector runs at least one tile length, so lanes never sit side by side */
      if (!(lg.one && adv >= L - 0.01)) {
        const cx = x + (dx * al) / 2,
          cy = y + (dy * al) / 2,
          w = dx ? al : ac,
          h = dx ? ac : al;
        if (inR(cx, cy, w, h)) {
          x += dx * al;
          y += dy * al;
          band = ac / 2;
          n++;
          adv += al;
          return { cx, cy, w, h, d: lg.d };
        }
        if (n === 0 && !(li === 1)) return null;
      }
      /* turn: the next tile lies against the side of the last one's far half */
      const nx = leg(li + 1).d;
      x += dx * (-W / 2) + nx[0] * band;
      y += dy * (-W / 2) + nx[1] * band;
      li++;
      n = 0;
      adv = 0;
    }
    return null;
  };
  const [HX0, HY0] = MT_H,
    PX0 = Math.max(40, (HX0 - MT_HR) / 2),
    OB = [
      { cx: PX0 + 4, cy: HY0 - 17, w: 64, h: 60 },
      { cx: PX0, cy: HY0 + 24, w: 100, h: 40 },
    ],
    ov = (q, b, m) => Math.abs(q.cx - b.cx) * 2 < q.w + b.w - m && Math.abs(q.cy - b.cy) * 2 < q.h + b.h - m;
  const hit = (b, k) => OB.some(q => ov(q, b, 0)) || out.some((q, i) => i < out.length - k && ov(q, b, 1.5));
  for (const p of t) {
    const dbl = p[0] === p[1],
      b = place(dbl ? W : L, dbl ? L : W);
    if (!b || hit(b, 0)) return null;
    out.push({ p, dbl, ...b });
  }
  const slot = place(L * 0.62, W);
  if (!slot || hit(slot, 1)) return null;
  return { tiles: out, slot };
}
function mtFit(g, o) {
  const trs = [o, 'mx', me],
    T = tr => (g.trains[tr] || {}).t || [];
  for (let L = MT_L; L >= (window.__mtLmin || 40); L -= 2) {
    const A = mtAreas(o, L),
      lays = {};
    let ok = true;
    for (const tr of trs) {
      lays[tr] = mtSnake(T(tr), A[tr], L);
      if (!lays[tr]) {
        ok = false;
        break;
      }
    }
    if (ok) return { L, lays, hid: {} };
  }
  const L = window.__mtLmin || 40,
    A = mtAreas(o, L),
    lays = {},
    hid = {};
  for (const tr of trs) {
    let h = 0,
      t = T(tr),
      l = mtSnake(t, A[tr], L);
    while (!l && h < t.length) {
      h++;
      l = mtSnake(t.slice(h), A[tr], L);
    }
    lays[tr] = l;
    hid[tr] = h;
  }
  return { L, lays, hid };
}
function mtTable(g, sel, legal, fresh) {
  const [HX, HY] = MT_H,
    HR = MT_HR,
    eng = mtEng(g),
    o = other(me),
    F = mtFit(g, o),
    L = F.L,
    W = L / 2,
    A = mtAreas(o, L);
  const oct = k =>
    Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      return `${(HX + Math.cos(a) * k).toFixed(1)},${(HY + Math.sin(a) * k).toFixed(1)}`;
    }).join(' ');
  const notches = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4,
      cx = HX + Math.cos(a) * (HR - 4),
      cy = HY + Math.sin(a) * (HR - 4);
    return `<rect x="${(cx - 5).toFixed(1)}" y="${(cy - 4).toFixed(1)}" width="10" height="8" rx="1.5" fill="#2a2a2e" transform="rotate(${i * 45 + 90} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`;
  }).join('');
  let tracks = '',
    out = '';
  for (const tr of [o, 'mx', me]) {
    const lay = F.lays[tr],
      hid = F.hid[tr] || 0,
      ar = A[tr],
      t = (g.trains[tr] || {}).t || [],
      open = tr === 'mx' || (g.trains[tr] && g.trains[tr].open),
      col = tr === 'mx' ? MT_MX : PCOL[tr];
    const pend = g.pend && g.pend.tr === tr,
      can = sel && legal.some(m => m.s === sel && m.tr === tr);
    let tiles = '';
    lay.tiles.forEach((b, i) => {
      const k = hid + i,
        last = k === t.length - 1,
        back = b.d[0] < 0 || b.d[1] < 0;
      const [a, c] = back ? [b.p[1], b.p[0]] : [b.p[0], b.p[1]],
        tv = b.h > b.w;
      const theirLast = last && g.last && g.last.kind === 'play' && g.last.by !== me && g.last.tr === tr;
      tiles += `<g class="mtpiece${last && fresh && fresh.tr === tr ? ' new' : ''}${pend && last ? ' pend' : ''}${theirLast ? ' theirs-last' : ''}" style="--ox:${-b.d[0] * 14}px;--oy:${-b.d[1] * 14}px">${mtTileG(a, c, +(b.cx - b.w / 2).toFixed(1), +(b.cy - b.h / 2).toFixed(1), L, tv)}</g>`;
    });
    /* track: from the hub edge through every piece to the open end */
    const pts = [[ar.x, ar.y], ...lay.tiles.map(b => [b.cx, b.cy]), [lay.slot.cx, lay.slot.cy]]
      .map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1))
      .join(' ');
    tracks += `<polyline points="${pts}" fill="none" stroke="${col}" stroke-opacity="${tr === me ? 0.45 : 0.36}" stroke-width="${(W + 5).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const sl = lay.slot,
      end = mtEnd(g, tr);
    const slot = `<g class="mtslot${can ? ' can' : ''}"><rect x="${(sl.cx - sl.w / 2).toFixed(1)}" y="${(sl.cy - sl.h / 2).toFixed(1)}" width="${sl.w.toFixed(1)}" height="${sl.h.toFixed(1)}" rx="${(Math.min(sl.w, sl.h) / 2).toFixed(1)}" fill="${col}" stroke="${can ? '#fff' : 'rgba(255,255,255,.85)'}" stroke-width="${can ? 2.2 : 1.4}"/><text x="${sl.cx.toFixed(1)}" y="${(sl.cy + Math.min(13, W * 0.55) * 0.36).toFixed(1)}" text-anchor="middle" class="mtslotn" style="font-size:${Math.min(13, W * 0.55).toFixed(1)}px">${end}</text></g>`;
    /* the train marker sits on the black hub right above the train's first domino; on = that train is open */
    const loco = open
      ? ar.s[0]
        ? mtLocoG(col, HX + 30, HY - 14, 1, 1)
        : ar.s[1] < 0
          ? mtLocoG(col, HX, HY - 15, 1.25, 1)
          : mtLocoG(col, HX - 27, HY + 30, 1.05, 1)
      : '';
    const lab = tr === 'mx' ? 'Shared' : tr === me ? 'You' : nm(tr);
    const more = hid
      ? `<text x="${(ar.x + (ar.s[0] ? 4 : 8)).toFixed(1)}" y="${(ar.y + (ar.s[1] > 0 ? 14 : ar.s[1] < 0 ? -6 : -16)).toFixed(1)}" class="mtmore">+${hid}</text>`
      : '';
    out += `<g class="mtspoke ${tr === 'mx' ? 'mx' : tr === me ? 'mine' : 'theirs'}${can ? ' can' : ''}" ${can ? `data-act="mtrain-play" data-tr="${tr}" role="button" aria-label="Play on ${lab === 'You' ? 'your' : lab === 'Shared' ? 'the shared' : lab + '’s'} train"` : t.length ? `data-act="mtrain-see" data-tr="${tr}" role="button" aria-label="${esc(lab)} train: see it all"` : ''}><polyline points="${pts}" class="mthitl" fill="none" stroke="transparent" stroke-width="${(L + 10).toFixed(0)}" stroke-linejoin="round" stroke-linecap="round"/>${tiles}${slot}${loco}${more}</g>`;
  }
  /* pick up pile: face-down stack left of the hub */
  const PX = Math.max(40, (HX - HR) / 2),
    nb = g.bone.length,
    pile = Array.from(
      { length: Math.max(1, Math.min(4, Math.ceil(nb / 14))) },
      (_, i) =>
        `<g transform="rotate(${i % 2 ? -6 : 4} ${PX + i * 3} ${HY - 13 - i * 5})"><rect x="${PX - 22 + i * 3}" y="${HY - 22 - i * 5}" width="44" height="22" rx="3.8" fill="#000" opacity=".35"/><rect x="${PX - 22 + i * 3}" y="${HY - 24 - i * 5}" width="44" height="22" rx="3.8" fill="#26262B" stroke="#3E3E46" stroke-width="1"/><rect x="${PX - 19 + i * 3}" y="${HY - 22.5 - i * 5}" width="38" height="2" rx="1" fill="#fff" opacity=".12"/><circle cx="${PX + i * 3}" cy="${HY - 13 - i * 5}" r="2.4" fill="#B8902F"/></g>`,
    ).join('');
  const bone = nb
    ? `<g class="mtbonepile">${pile}<text x="${PX}" y="${HY + 20}" text-anchor="middle" class="mtbonen">${nb}</text><text x="${PX}" y="${HY + 34}" text-anchor="middle" class="mtbonel">Pick up pile</text></g>`
    : '';
  const hub = `<polygon points="${oct(HR + 3)}" fill="rgba(0,0,0,.28)" transform="translate(2 4)"/><polygon points="${oct(HR)}" fill="url(#mthub)"/><polygon points="${oct(HR - 6)}" fill="none" stroke="#2c2c31" stroke-width="1.2"/>${notches}${mtTileG(eng, eng, HX - 25, HY - 12.5, 50, false, 'eng')}`;
  return `<svg class="mtsvg" viewBox="0 0 ${MT_VB[0]} ${MT_VB[1]}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Table: hub ${eng}-${eng}">${MT_DEFS}<defs><radialGradient id="mthub" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#2a2a2f"/><stop offset="1" stop-color="#0e0e10"/></radialGradient></defs>${tracks}${hub}${bone}${out}</svg>`;
}
G.mtrain = {
  title: 'Dominos',
  blurb: 'Double-twelve dominoes. Build your train, empty your hand first.',
  modal() {
    const n = ui.opt.mtR || 3;
    return `<h2>New Dominos</h2><p class="sub">Double-twelve, Mexican Train rules. Play on your train, the shared train, or theirs when it has a train marker. Lowest score wins.</p><div class="opts">${[
      [1, '1 round'],
      [3, '3 rounds'],
      [13, 'Full game (13)'],
    ]
      .map(
        ([v, l]) =>
          `<button class="opt${n === v ? ' on' : ''}" data-act="mtrain-r" data-r="${v}" aria-pressed="${n === v}">${l}</button>`,
      )
      .join('')}</div>
    <div class="field"><span class="lbl">Tiles each</span><div class="opts">${[
      [10, '10 (quick)'],
      [12, '12'],
      [15, '15 (rule book)'],
    ]
      .map(
        ([v, l]) =>
          `<button class="opt${(ui.opt.mtH || 12) === v ? ' on' : ''}" data-act="mtrain-h" data-h="${v}" aria-pressed="${(ui.opt.mtH || 12) === v}">${l}</button>`,
      )
      .join('')}</div></div>${startRow('mtrain')}`;
  },
  async start() {
    const R = ui.opt.mtR || 3,
      H = ui.opt.mtH || 12;
    await create(
      base('mtrain', { v: 1, R, H, scores: { p1: [], p2: [] }, last: null, rend: null, ...mtDeal(0, me, H) }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  busy: () => !!ui.g.mtBusy,
  sub(g) {
    const t = p => (g.scores[p] || []).reduce((a, b) => a + b, 0);
    return g.status === 'done'
      ? `Final · You ${t(me)} · ${nm(other(me))} ${t(other(me))}`
      : `Round ${(g.round || 0) + 1} of ${g.R} · ${(g.hands[me] || []).length} tile${(g.hands[me] || []).length === 1 ? '' : 's'} left`;
  },
  view(g) {
    const o = other(me),
      can = g.status === 'active' && g.turn === me,
      legal = can ? mtLegal(g, me) : [],
      tot = p => (g.scores[p] || []).reduce((a, b) => a + b, 0);
    const sel = ui.g.mtSel && ui.g.mtSel.id === g.id && legal.some(m => m.s === ui.g.mtSel.s) ? ui.g.mtSel.s : null;
    const L = g.last,
      seenK = L ? L.id : '',
      fresh = L && L.tr && (L.by === me ? ui.g.mtMine === L.id : mtSeen(g.id) !== seenK) ? L : null;
    if (L && L.by !== me) mtSeenSet(g.id, seenK);
    const sent = ui.g.mtSent && ui.g.mtSent.id === g.id && Date.now() - ui.g.mtSent.t < 1300;
    let cap;
    if (g.status === 'done') {
      const w = g.winner;
      cap = `<span class="mtcap ${w === me ? 'win' : w === 'tie' ? 'tie' : 'lose'}">${w === me ? 'You won!' : w === 'tie' ? 'Tie game' : 'You lost!'}</span>`;
    } else if (sent) cap = `<span class="mtcap sent">DONE ✓</span>`;
    else if (can)
      cap = `<span class="mtcap go">${g.pend ? 'Cover the double' : sel ? 'Tap a glowing train' : 'Your turn'}</span>`;
    else cap = `<span class="mtcap">${esc(nm(o))}’s turn</span>`;
    const side = p =>
      `<div class="mtside ${p}${g.status === 'active' && g.turn === p ? ' on' : ''}"><span class="mtav">${ava(p)}</span><small>${p === me ? 'You' : nm(p)}</small><b>${tot(p)}</b><span class="mtcnt">${(g.hands[p] || []).length} tile${(g.hands[p] || []).length === 1 ? '' : 's'}</span></div>`;
    const PL = mtPlan(g),
      pidx = new Map(PL.list.map((t, i) => [t.s, i + 1])),
      planning = !!ui.g.mtPlan && g.status === 'active',
      nextP = PL.list[0] && PL.list[0].s;
    if (ui.g.mtSort == null) {
      try {
        ui.g.mtSort = localStorage.getItem('gn-mt-sort') || 'tot';
      } catch (_) {
        ui.g.mtSort = 'tot';
      }
    }
    const byNum = ui.g.mtSort === 'num',
      hand = (window.__mtOrd || ((g, h) => h))(
        g,
        (g.hands[me] || []).slice().sort((x, y) => {
          const [a, b] = mtT(x),
            [c, d] = mtT(y);
          return byNum ? Math.max(c, d) - Math.max(a, b) || Math.min(c, d) - Math.min(a, b) : a + b - (c + d) || a - c;
        }),
      ),
      pl = new Set(legal.map(m => m.s));
    /* the rack: two tiers (three when the hand is big); tiles shrink to fit the row */
    const short = innerHeight < 700,
      tiers = short ? (hand.length > 8 ? 2 : 1) : hand.length > 18 ? 3 : hand.length > 8 ? 2 : 1,
      per = Math.ceil(hand.length / tiers) || 1;
    const tw = short ? 33 : Math.max(22, Math.min(36, Math.floor((Math.min(innerWidth, 560) - 44) / per) - 4)),
      TL = tw * 2;
    const rows = Array.from({ length: tiers }, (_, r) => hand.slice(r * per, (r + 1) * per))
      .map(
        row =>
          `<div class="mtrow">${row.map(s => `<button class="mth${planning ? (pidx.has(s) ? ' inplan' : ' ok') : pl.has(s) ? ' ok' : can ? ' no' : ''}${s === sel ? ' sel' : ''}${!planning && can && s === nextP && pl.has(s) ? ' nextp' : ''}${ui.g.mtNew && ui.g.mtNew.id === g.id && ui.g.mtNew.s === s ? ' newt' : ''}" ${planning ? `data-act="mtrain-padd" data-s="${s}"` : can && pl.has(s) ? `data-act="mtrain-pick" data-s="${s}"` : `aria-disabled="true" data-s="${s}"`} aria-label="${s.replace('-', ' and ')}">${mtTile(s, { w: TL })}${pidx.has(s) ? `<i class="mtpn">${pidx.get(s)}</i>` : ''}</button>`).join('')}</div>`,
      )
      .join('');
    const noPlay = can && !legal.length;
    const act =
      g.status === 'done'
        ? doneRow(g)
        : noPlay
          ? g.bone.length && !g.drew
            ? `<button class="btn mtdraw" data-act="mtrain-draw">Pick up a tile</button>`
            : `<button class="btn mtdraw" data-act="mtrain-pass">PASS</button>`
          : '';
    const R = g.rend && mtSeen(g.id + '-r') !== String(g.rend.round) ? g.rend : null;
    const rsheet = R
      ? `<div class="cpdim" data-act="mtrain-rok"></div><div class="gp-sheet mtrs"><h3>Round ${R.round + 1} done</h3><p class="sub">${R.out ? (R.out === me ? 'You' : esc(nameOf(R.out))) + ' went out.' : 'Blocked: nobody could play.'}</p><table><tr><th></th><th>This round</th><th>Total</th></tr>${[me, o].map(p => `<tr><th>${p === me ? 'You' : nm(p)}</th><td>${R.pips[p]}</td><td><b>${tot(p)}</b></td></tr>`).join('')}</table><button class="btn" data-act="mtrain-rok">${g.status === 'done' ? 'See result' : 'Next round'}</button></div>`
      : '';
    const eg =
      g.eng && !(g.trains[me].t.length || g.trains[o].t.length || g.trains.mx.t.length)
        ? g.eng.drawn < 0
          ? `The ${mtEng(g)}-${mtEng(g)} came from the pile · ${g.eng.by === me ? 'you go' : esc(nm(g.eng.by)) + ' goes'} first`
          : `${g.eng.by === me ? 'You' : esc(nm(g.eng.by))} had the ${mtEng(g)}-${mtEng(g)}${g.eng.drawn ? ` (picked up ${g.eng.drawn})` : ''} and ${g.eng.by === me ? 'go' : 'goes'} first`
        : 'lowest score wins';
    const SE = ui.g.mtSee && g.trains[ui.g.mtSee] ? ui.g.mtSee : null,
      seT = SE ? g.trains[SE].t || [] : [];
    const seeSheet = SE
      ? `<div class="cpdim" data-act="mtrain-seex"></div><div class="gp-sheet mtsee"><h3>${SE === 'mx' ? 'Shared train' : SE === me ? 'Your train' : esc(nm(SE)) + '’s train'} · ${seT.length} tile${seT.length === 1 ? '' : 's'}</h3><div class="mtseeall"><span class="mtseeh">${mtTile(mtS(mtEng(g), mtEng(g)), { w: 44, v: false })}</span>${seT.map(p => mtTile(mtS(p[0], p[1]), { w: 44, v: p[0] === p[1] })).join('')}<i class="mtslotc">${mtEnd(g, SE)}</i></div><button class="btn" data-act="mtrain-seex">Done</button></div>`
      : '';
    const lm =
      L && L.by !== me && g.status === 'active'
        ? L.kind === 'play'
          ? `${esc(nm(L.by))} played ${L.s} on ${L.tr === 'mx' ? 'the Mexican Train' : L.tr === me ? 'your train' : 'their train'}`
          : `${esc(nm(L.by))} couldn’t play · their train is open`
        : '';
    const round = `Round ${(g.round || 0) + 1} of ${g.R} · ${eg}${g.pend && !can && g.status === 'active' ? ` · ${esc(nm(g.turn))} must cover the double` : ''}`;
    return `${head('Dominos')}<div class="mtwrap"><div class="mthud">${side(me)}<div class="mtmid">${cap}<small>${lm ? `Round ${(g.round || 0) + 1} of ${g.R} · <b class="mtlast">${lm}</b>` : round}</small></div>${side(o)}</div>
      <div class="mttable"><div class="mtzw" style="${mtZoomCss(g)}">${(mtSetVB(ui.g.mtAR), mtTable(g, sel, legal, fresh))}</div></div>
      ${planning ? mtPlanPanel(g, PL) : g.status === 'active' ? `<div class="mttools"><button class="mtplanbtn" data-act="mtrain-plan">${PL.list.length ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="8" height="8" rx="1.6"/><rect x="13" y="8" width="8" height="8" rx="1.6"/><path d="M7 4v4M17 16v4"/></svg>Train plan · ${PL.list.length} · next ${PL.list[0].s}` : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="8" height="8" rx="1.6"/><rect x="13" y="8" width="8" height="8" rx="1.6"/><path d="M7 4v4M17 16v4"/></svg>Plan my train'}</button><button class="mtsortbtn" data-act="mtrain-sort" aria-label="Change how your tiles are sorted">${byNum ? 'Sort: number' : 'Sort: total'}</button><span class="mtpts">${mtPips(g.hands[me])} pts</span><span class="mtzb"><button data-act="mtrain-zout" aria-label="Zoom out">−</button><button data-act="mtrain-zin" aria-label="Zoom in">+</button>${mtZ(g).user ? '<button data-act="mtrain-z0" aria-label="Back to auto view" class="fit">⤢</button>' : ''}</span></div>` : ''}<div class="mtrack${can || planning ? ' can' : ''}" style="--tw:${tw}px">${rows}<i class="mtlip"></i></div>${act ? `<div class="mtact">${act}</div>` : ''}</div>${rsheet}${seeSheet}`;
  },
  after(g) {
    const w = document.querySelector('#view .mtwrap');
    if (!w) return;
    const fit = () => {
      const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
        top = w.getBoundingClientRect().top,
        pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
      w.style.height = Math.max(380, Math.floor(vh - top)) + 'px';
      w.style.setProperty('--pb', pb + 'px');
    };
    fit();
    const tb = w.querySelector('.mttable');
    if (tb) {
      const b = tb.getBoundingClientRect();
      if (b.height > 40) {
        const ar = b.width / b.height;
        if (!ui.g.mtAR || Math.abs(ar - ui.g.mtAR) > 0.04) {
          ui.g.mtAR = ar;
          render();
        }
      }
    }
    const n = w.querySelector('.mtpiece.new');
    if (n) n.addEventListener('animationend', () => n.classList.remove('new'), { once: true });
    mtZBind(g);
    mtZAuto(g);
  },
  async act(a, t, g) {
    if (a === 'mtrain-start' || a === 'mtrain-again') return this.start();
    if (a === 'mtrain-r') {
      ui.opt.mtR = +t.dataset.r;
      renderModal && renderModal();
      return;
    }
    if (a === 'mtrain-h') {
      ui.opt.mtH = +t.dataset.h;
      renderModal && renderModal();
      return;
    }
    if (!g) return;
    if (a === 'mtrain-see') {
      ui.g.mtSee = t.dataset.tr;
      render();
      return;
    }
    if (a === 'mtrain-seex') {
      ui.g.mtSee = null;
      render();
      return;
    }
    if (a === 'mtrain-rok') {
      mtSeenSet(g.id + '-r', String(g.rend && g.rend.round));
      render();
      return;
    }
    if (a === 'mtrain-plan') {
      ui.g.mtPlan = !ui.g.mtPlan;
      render();
      return;
    }
    if (a === 'mtrain-sort') {
      ui.g.mtSort = ui.g.mtSort === 'num' ? 'tot' : 'num';
      try {
        localStorage.setItem('gn-mt-sort', ui.g.mtSort);
      } catch (e) {
        report(e);
      }
      render();
      return;
    }
    if (a === 'mtrain-zin' || a === 'mtrain-zout' || a === 'mtrain-z0') {
      const z = mtZ(g),
        tb = document.querySelector('#view .mttable'),
        r = tb ? tb.getBoundingClientRect() : { width: 300, height: 300 };
      if (a === 'mtrain-z0') {
        z.s = 1;
        z.x = 0;
        z.y = 0;
        mtZSave(g);
        z.user = false;
        try {
          localStorage.removeItem('gn-mt-z-' + g.id);
        } catch (e) {
          report(e);
        }
        render();
        return;
      } else {
        const f = a === 'mtrain-zin' ? 1.4 : 1 / 1.4;
        z.s *= f;
        z.x *= f;
        z.y *= f;
      }
      mtZClamp(z, r.width, r.height);
      mtZSave(g);
      render();
      return;
    }
    if (a === 'mtrain-padd') {
      const P = mtPlan(g),
        s = t.dataset.s,
        arr = P.list.map(x => x.s);
      if (arr.includes(s)) {
        toast('Already in your plan. Tap it in the plan to take it out.');
        return;
      }
      const [x, y] = mtT(s);
      if (x !== P.end && y !== P.end) {
        toast(`That one doesn't connect. Your plan needs a ${P.end}.`);
        return;
      }
      arr.push(s);
      mtPlanSet(g, arr);
      render();
      return;
    }
    if (a === 'mtrain-pcut') {
      const P = mtPlan(g);
      mtPlanSet(
        g,
        P.list.slice(0, +t.dataset.i).map(x => x.s),
      );
      render();
      return;
    }
    if (a === 'mtrain-pclear') {
      mtPlanSet(g, []);
      render();
      return;
    }
    if (a === 'mtrain-pauto') {
      const best = mtAutoPlan(g.hands[me] || [], mtEnd(g, me));
      mtPlanSet(g, best);
      toast(
        best.length
          ? `Planned ${best.length} tile${best.length === 1 ? '' : 's'} in a row`
          : `Nothing in your hand matches a ${mtEnd(g, me)} yet`,
      );
      render();
      return;
    }
    if (g.status !== 'active' || g.turn !== me) return;
    const legal = mtLegal(g, me);
    if (a === 'mtrain-pick') {
      const s = t.dataset.s,
        fits = legal.filter(m => m.s === s);
      if (!fits.length) return;
      ui.g.mtSel = { id: g.id, s };
      render();
      try {
        navigator.vibrate && navigator.vibrate(8);
      } catch (e) {
        report(e);
      }
      return;
    }
    if (a === 'mtrain-play') {
      const s = ui.g.mtSel && ui.g.mtSel.s,
        m = legal.find(x => x.s === s && x.tr === t.dataset.tr);
      if (m) return mtPlay(g, m);
      return;
    }
    if (a === 'mtrain-draw') {
      if (legal.length || !g.bone.length || g.drew) return;
      const bone = g.bone.slice(),
        s = bone.pop(),
        hand = [...g.hands[me], s];
      const g2 = { ...g, hands: { ...g.hands, [me]: hand }, bone, drew: 1 };
      const fits = mtLegal(g2, me).filter(m => m.s === s);
      ui.g.mtNew = { id: g.id, s };
      toast(fits.length ? 'You picked up a tile that plays' : 'No play, so your train is open');
      if (fits.length) return upd(g, { hands: { [me]: hand }, bone, drew: 1 });
      return mtPass(g, { hands: { [me]: hand }, bone });
    }
    if (a === 'mtrain-pass') {
      if (legal.length || (g.bone.length && !g.drew)) return;
      return mtPass(g, {});
    }
  },
};
setTimeout(() => {
  const prev = window.__resHold;
  window.__resHold = g =>
    g && g.type === 'mtrain' ? !!(g.rend && mtSeen(g.id + '-r') !== String(g.rend.round)) : prev ? prev(g) : false;
}, 0);
setTimeout(() => {
  const a0 = G.mtrain.after;
  G.mtrain.after = function (g) {
    a0.call(this, g);
    if (!(ui.g.mtSel && ui.g.mtSel.id === g.id)) return;
    const tb = document.querySelector('#view .mttable');
    if (!tb) return;
    const R = tb.getBoundingClientRect(),
      off = [...tb.querySelectorAll('.mtspoke.can .mtslot rect')].some(e => {
        const b = e.getBoundingClientRect();
        return b.right < R.left + 4 || b.left > R.right - 4 || b.bottom < R.top + 4 || b.top > R.bottom - 4;
      });
    if (off) {
      const z = mtZ(g);
      z.s = 1;
      z.x = 0;
      z.y = 0;
      z.user = false;
      try {
        localStorage.removeItem('gn-mt-z-' + g.id);
      } catch (e) {
        report(e);
      }
      mtZApply(g);
      mtZAuto(g);
    }
  };
}, 0);
async function mtPass(g, extra) {
  const o = other(me),
    bone = extra.bone || g.bone,
    hands0 = { ...g.hands, ...(extra.hands || {}) },
    g2 = {
      ...g,
      hands: hands0,
      bone,
      trains: { ...g.trains, [me]: { ...g.trains[me], open: true } },
      pend: g.pend,
      drew: 0,
    };
  /* blocked: boneyard empty and the other player can't play either (even on my now-open train) */
  const blocked = !bone.length && !mtLegal(g2, o).length;
  const patch = {
    ...extra,
    trains: { [me]: { open: true } },
    turn: o,
    drew: 0,
    passes: (g.passes || 0) + 1,
    last: { id: shotId(), by: me, kind: 'pass', tr: null, s: null },
  };
  if (blocked) {
    const hands = { ...g.hands, ...(extra.hands || {}) };
    return mtRoundEnd(g, patch, hands, null);
  }
  ui.g.mtSent = { id: g.id, t: Date.now() };
  setTimeout(() => render(), 1350);
  return upd(g, rplc(g, patch, ['last']));
}
/* soft tile-on-table clack (WebAudio, made on the tap so iOS allows it) */
let MT_AC = null;
function mtClack(dbl) {
  try {
    MT_AC = MT_AC || new (window.AudioContext || window.webkitAudioContext)();
    const a = MT_AC,
      t0 = a.currentTime;
    [0, dbl ? 0.07 : null].forEach(dt => {
      if (dt == null) return;
      const n = a.createBufferSource(),
        b = a.createBuffer(1, a.sampleRate * 0.05, a.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
      n.buffer = b;
      const f = a.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 2300;
      f.Q.value = 1.6;
      const gn = a.createGain();
      gn.gain.value = 0.55;
      n.connect(f).connect(gn).connect(a.destination);
      n.start(t0 + dt);
    });
  } catch (e) {
    report(e);
  }
}
async function mtPlay(g, m) {
  mtClack(m.s.split('-')[0] === m.s.split('-')[1]);
  const o = other(me),
    hand = g.hands[me].filter(x => x !== m.s),
    [a, b] = mtT(m.s),
    e = mtEnd(g, m.tr),
    piece = a === e ? [a, b] : [b, a],
    dbl = a === b;
  const t = [...((g.trains[m.tr] || {}).t || []), piece],
    tr = { t };
  if (m.tr === me) tr.open = false;
  const id = shotId();
  ui.g.mtSel = null;
  ui.g.mtNew = null;
  ui.g.mtMine = id;
  try {
    navigator.vibrate && navigator.vibrate(dbl ? [12, 30, 12] : 10);
  } catch (e) {
    report(e);
  }
  const patch = {
    hands: { [me]: hand },
    trains: { [m.tr]: tr },
    drew: 0,
    passes: 0,
    last: { id, by: me, kind: 'play', tr: m.tr, s: m.s },
  };
  if (!hand.length) return mtRoundEnd(g, patch, { ...g.hands, [me]: hand }, me);
  if (dbl) {
    patch.pend = { tr: m.tr, v: a };
    patch.turn = me;
  } else {
    patch.pend = null;
    patch.turn = o;
    ui.g.mtSent = { id: g.id, t: Date.now() };
    setTimeout(() => render(), 1350);
  }
  return upd(g, rplc(g, patch, ['last', 'pend']));
}
/* round over: score pips, deal the next round (the other player starts), or finish */
async function mtRoundEnd(g, patch, hands, out) {
  const pips = { p1: out === 'p1' ? 0 : mtPips(hands.p1), p2: out === 'p2' ? 0 : mtPips(hands.p2) };
  const scores = { p1: [...(g.scores.p1 || []), pips.p1], p2: [...(g.scores.p2 || []), pips.p2] },
    round = g.round || 0;
  const rend = { round, out, pips };
  try {
    const ft = { ...g.trains };
    for (const k in patch.trains || {}) ft[k] = { ...(g.trains[k] || {}), ...patch.trains[k] };
    rend.fin = JSON.stringify({ trains: ft, hands, last: patch.last || null, nb: (patch.bone || g.bone || []).length });
  } catch (e) {
    report(e);
  }
  const done = round + 1 >= (g.R || 3);
  let p2 = { ...patch, scores, rend };
  if (done) {
    const a = scores.p1.reduce((x, y) => x + y, 0),
      b = scores.p2.reduce((x, y) => x + y, 0);
    p2 = { ...p2, status: 'done', winner: a === b ? 'tie' : a < b ? 'p1' : 'p2', turn: g.turn };
  } else {
    const first = other(g.rstart || g.by || 'p1'),
      d = mtDeal(round + 1, first, g.H || 15);
    p2 = { ...p2, ...d };
  }
  return upd(g, rplc(g, p2, done ? ['last', 'pend', 'rend'] : ['last', 'pend', 'rend', 'trains']));
}
