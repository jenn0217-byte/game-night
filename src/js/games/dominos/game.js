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
const TRAIN_COLORS = [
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
const TRAIN_PIPS = (() => {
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
const tileEnds = s => s.split('-').map(Number),
  tileKey = (a, b) => a + '-' + b,
  trainPips = h =>
    (h || []).reduce((n, s) => {
      const [a, b] = tileEnds(s);
      return n + a + b;
    }, 0);
const trainEngine = game => 12 - ((game.round || 0) % 13);
const trainEnd = (game, tr) => {
  const t = (game.trains[tr] || {}).t || [];
  return t.length ? t[t.length - 1][1] : trainEngine(game);
};
/* every legal play for p right now: {s,tr,flip} */
function trainLegal(game, p) {
  const hand = game.hands[p] || [],
    opponent = other(p),
    out = [];
  const pend = game.pend && game.pend.tr ? game.pend : null;
  const trs = pend ? [pend.tr] : [p, 'mx', ...(game.trains[opponent] && game.trains[opponent].open ? [opponent] : [])];
  for (const s of hand) {
    const [a, b] = tileEnds(s);
    for (const tr of trs) {
      const e = trainEnd(game, tr);
      if (a === e || b === e) out.push({ s, tr });
    }
  }
  return out;
}
/*
 * the round's double is in the deal. Whoever holds it sets it in the hub and goes first; if nobody
 * has it, players draw from the boneyard in turn (starting with first) until it turns up.
 */
function trainDeal(round, first, highest) {
  highest = highest || 15;
  const E = 12 - (round % 13),
    eng = tileKey(E, E),
    all = [];
  for (let a = 0; a <= 12; a++) for (let b = a; b <= 12; b++) all.push(tileKey(a, b));
  const d = shuffle(all),
    hands = { p1: d.slice(0, highest), p2: d.slice(highest, 2 * highest) },
    bone = d.slice(2 * highest);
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
const trainZooms = {};
function trainZoomOf(game) {
  if (!trainZooms[game.id]) {
    let z = null;
    z = Saved.json('gn-mt-z-' + game.id, null);
    trainZooms[game.id] = z && z.s ? z : { s: 1, x: 0, y: 0 };
  }
  return trainZooms[game.id];
}
function saveTrainZoom(game) {
  trainZooms[game.id].user = true;
  Saved.set('gn-mt-z-' + game.id, JSON.stringify(trainZooms[game.id]));
}
/* until you zoom yourself, the table frames whatever has been played so short trains are big and readable */
function autoTrainZoom(game) {
  const z = trainZoomOf(game);
  if (z.user) return;
  const element = document.querySelector('#view .mttable'),
    svg = element && element.querySelector('svg');
  if (!svg) return;
  const viewBox = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number);
  if (viewBox.length < 4) return;
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (const child of svg.children) {
    if (child.tagName === 'defs' || getComputedStyle(child).display === 'none') continue;
    let b;
    try {
      b = child.getBBox();
    } catch (_) {
      continue;
    }
    if (!b || !b.width) continue;
    if (b.width > viewBox[2] * 0.9 && b.height > viewBox[3] * 0.9) continue;
    x0 = Math.min(x0, b.x);
    y0 = Math.min(y0, b.y);
    x1 = Math.max(x1, b.x + b.width);
    y1 = Math.max(y1, b.y + b.height);
  }
  if (x1 <= x0) return;
  const rect = element.getBoundingClientRect(),
    k = Math.min(rect.width / viewBox[2], rect.height / viewBox[3]),
    pad = 22,
    // on tall phones the sign with the pick-up pile covers the table's lowest strip
    sign = rect.width <= rect.height * 1.05 && rect.width < 700 ? 40 : 0,
    bw = (x1 - x0) * k + pad * 2,
    bh = (y1 - y0) * k + pad * 2;
  const s = Math.max(1, Math.min(2.2, rect.width / bw, (rect.height - sign) / bh));
  const cx = ((x0 + x1) / 2 - viewBox[0] - viewBox[2] / 2) * k,
    cy = ((y0 + y1) / 2 - viewBox[1] - viewBox[3] / 2) * k;
  z.s = s;
  z.x = -cx * s;
  z.y = -cy * s - sign / 2;
  clampTrainZoom(z, rect.width, rect.height);
  z.user = false;
  applyTrainZoom(game);
}
function clampTrainZoom(z, width, height) {
  z.s = Math.max(1, Math.min(3.5, z.s));
  const mx = ((z.s - 1) * width) / 2,
    my = ((z.s - 1) * height) / 2;
  z.x = Math.max(-mx, Math.min(mx, z.x));
  z.y = Math.max(-my, Math.min(my, z.y));
  if (z.s <= 1.001) {
    z.s = 1;
    z.x = 0;
    z.y = 0;
  }
}
const trainZoomCss = game => {
  const z = trainZoomOf(game);
  return `transform:translate(${z.x}px,${z.y}px) scale(${z.s})`;
};
function applyTrainZoom(game) {
  const element = document.querySelector('.mttable .mtzw');
  if (element)
    element.style.transform = `translate(${trainZoomOf(game).x}px,${trainZoomOf(game).y}px) scale(${trainZoomOf(game).s})`;
}
function bindTrainZoom(game) {
  const element = document.querySelector('#view .mttable');
  if (!element || element._z) return;
  element._z = 1;
  element.style.touchAction = 'none';
  const pts = new Map();
  let state = null,
    moved = false;
  const sz = () => {
    const rect = element.getBoundingClientRect();
    return [rect.width, rect.height];
  };
  element.addEventListener('dblclick', event => {
    if (event.target.closest('.mtzoom')) return;
    const z = trainZoomOf(game),
      rect = element.getBoundingClientRect(),
      [w, h] = [rect.width, rect.height];
    if (z.s > 1.05) {
      z.s = 1;
      z.x = 0;
      z.y = 0;
    } else {
      const px = event.clientX - rect.left - w / 2,
        py = event.clientY - rect.top - h / 2;
      z.s = 2;
      z.x = -px;
      z.y = -py;
    }
    clampTrainZoom(z, w, h);
    saveTrainZoom(game);
    applyTrainZoom(game);
    render();
  });
  element.addEventListener('pointerdown', event => {
    if (event.target.closest('.mtzoom')) return;
    pts.set(event.pointerId, [event.clientX, event.clientY]);
    const z = trainZoomOf(game);
    moved = false;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      state = {
        d: Math.hypot(a[0] - b[0], a[1] - b[1]),
        s: z.s,
        x: z.x,
        y: z.y,
        cx: (a[0] + b[0]) / 2,
        cy: (a[1] + b[1]) / 2,
      };
    } else state = { px: event.clientX, py: event.clientY, x: z.x, y: z.y, s: z.s };
  });
  element.addEventListener('pointermove', event => {
    if (!pts.has(event.pointerId) || !state) return;
    pts.set(event.pointerId, [event.clientX, event.clientY]);
    const z = trainZoomOf(game),
      [w, h] = sz();
    if (pts.size >= 2 && state.d) {
      const [a, b] = [...pts.values()],
        distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
      z.s = (state.s * distance) / state.d;
      const cx = (a[0] + b[0]) / 2,
        cy = (a[1] + b[1]) / 2;
      z.x = state.x + (cx - state.cx);
      z.y = state.y + (cy - state.cy);
      moved = true;
    } else if (z.s > 1 && state.px != null) {
      const dx = event.clientX - state.px,
        dy = event.clientY - state.py;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (moved) {
        z.x = state.x + dx;
        z.y = state.y + dy;
      }
    }
    clampTrainZoom(z, w, h);
    applyTrainZoom(game);
  });
  const onRelease = event => {
    pts.delete(event.pointerId);
    if (pts.size < 2 && state && state.d) {
      const p = [...pts.values()][0];
      state = p ? { px: p[0], py: p[1], x: trainZoomOf(game).x, y: trainZoomOf(game).y, s: trainZoomOf(game).s } : null;
    }
    if (!pts.size) {
      if (moved) {
        saveTrainZoom(game);
        element._swallow = Date.now();
      }
    }
  };
  element.addEventListener('pointerup', onRelease);
  element.addEventListener('pointercancel', onRelease);
  /* a drag or pinch is not a tap on a train */
  element.addEventListener(
    'click',
    event => {
      if (element._swallow && Date.now() - element._swallow < 350) {
        event.stopPropagation();
        event.preventDefault();
      }
    },
    true,
  );
}
const trainPlanKey = game => 'gn-mt-plan-' + game.id + '-' + me + '-' + (game.round || 0);
function trainPlan(game) {
  let a = Saved.json(trainPlanKey(game), []);
  const hand = new Set(game.hands[me] || []);
  let cur = trainEnd(game, me);
  const out = [];
  for (const s of a) {
    if (!hand.has(s)) continue;
    const [x, y] = tileEnds(s);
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
const trainPlanSet = (game, arr) => {
  attempt(() => Saved.set(trainPlanKey(game), JSON.stringify(arr)));
};
function trainAutoPlan(hand, e) {
  let best = [],
    n = 0;
  const used = new Set();
  const go = (cur, path) => {
    if (++n > 150000) return;
    if (path.length > best.length) best = path.slice();
    for (const s of hand) {
      if (used.has(s)) continue;
      const [x, y] = tileEnds(s);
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
function trainPlanPanel(game, plan) {
  const e = trainEnd(game, me),
    tiles = plan.list
      .map(
        (t, i) =>
          `<button class="mtpt" data-act="mtrain-pcut" data-i="${i}" aria-label="Remove ${t.s} and after">${trainTile(t.a + '-' + t.b, { w: 44, v: t.a === t.b })}<i>${i + 1}</i></button>`,
      )
      .join('');
  const left = (game.hands[me] || []).length - plan.list.length;
  return `<div class="mtplan"><div class="mtph"><b>Your train plan</b><span>starts on ${e} · ${plan.list.length} planned · ${left} extra</span></div>
    <div class="mtprow">${tiles || '<em>Tap tiles in your hand to line them up, starting with a ' + e + '.</em>'}${plan.list.length ? `<span class="mtpend">ends on ${plan.end}</span>` : ''}</div>
    <div class="mtpbtns"><button class="btn ghost" data-act="mtrain-pauto">Plan it for me</button><button class="btn ghost" data-act="mtrain-pclear">Clear</button><button class="btn" data-act="mtrain-plan">Done</button></div></div>`;
}
const trainSeen = id => {
  return Saved.get('gn-mt-seen-' + id + '-' + me);
};
const trainSeenSet = (id, v) => {
  Saved.set('gn-mt-seen-' + id + '-' + me, v);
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
function trainTileGroup(engine, eng, x, y, L, vert, cls) {
  const W = L / 2,
    w = vert ? W : L,
    h = vert ? L : W,
    R = W * 0.17,
    ed = W * 0.075;
  /* recessed painted pip: darker rim, flat colour, a little inner shade at the top */
  const half = (n, ox, oy) => {
    const r = W * (n <= 5 ? 0.098 : n <= 9 ? 0.084 : 0.074);
    return (TRAIN_PIPS[n] || [])
      .map(([px, py]) => {
        const cx = ox + px * W,
          cy = oy + py * W;
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 1.12).toFixed(2)}" fill="#000" opacity=".22"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(2)}" fill="${TRAIN_COLORS[n]}"/><path d="M${(cx - r * 0.82).toFixed(1)} ${(cy - r * 0.2).toFixed(1)}a${(r * 0.82).toFixed(2)} ${(r * 0.82).toFixed(2)} 0 0 1 ${(r * 1.64).toFixed(2)} 0" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="${(r * 0.32).toFixed(2)}"/>`;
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
  return `<g class="mtg${cls ? ' ' + cls : ''}"><rect x="${(x + W * 0.05).toFixed(1)}" y="${(y + ed + W * 0.06).toFixed(1)}" width="${w}" height="${h}" rx="${R}" fill="rgba(0,0,0,.3)"/><rect x="${x}" y="${(y + ed).toFixed(1)}" width="${w}" height="${h}" rx="${R}" fill="#C9BFA8"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${R}" fill="url(#mtface)" stroke="#BDB39C" stroke-width="${(W * 0.025).toFixed(2)}"/><rect x="${(x + W * 0.05).toFixed(1)}" y="${(y + W * 0.04).toFixed(1)}" width="${(w - W * 0.1).toFixed(1)}" height="${(W * 0.05).toFixed(2)}" rx="${(W * 0.025).toFixed(2)}" fill="#fff" opacity=".7"/>${bar}${half(engine, x, y)}${half(eng, vert ? x : x + W, vert ? y + W : y)}${spin}</g>`;
}
/* standalone tile (hand, hub card): upright unless o.v false */
function trainTile(s, options) {
  options = options || {};
  const [a0, b0] = tileEnds(s),
    [a, b] = options.flip ? [b0, a0] : [a0, b0],
    v = options.v !== false,
    width = options.w || 60,
    W = width / 2,
    w = v ? W : width,
    h = v ? width : W;
  return `<svg class="mtile${options.cls ? ' ' + options.cls : ''}" viewBox="-1 -1 ${w + 3} ${h + 4}" width="${w + 3}" height="${h + 4}" aria-label="${a} and ${b}" ${options.attr || ''}>${TRAIN_DEFS}${trainTileGroup(a, b, 0, 0, width, v)}</svg>`;
}
const TRAIN_DEFS = `<defs><linearGradient id="mtface" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF7"/><stop offset=".55" stop-color="#F8F3E6"/><stop offset="1" stop-color="#EAE1CC"/></linearGradient></defs>`;
/* glossy plastic engine (the train marker). x,y = centre bottom, s = scale, dir = 1 faces right */
function trainEngineArt(col, x, y, s, dir) {
  const d = dir || 1;
  return `<g class="mtloco" transform="translate(${x} ${y}) scale(${s * d} ${s})"><ellipse cx="0" cy="1" rx="13" ry="3" fill="rgba(0,0,0,.3)"/>
  <rect x="-12" y="-11" width="15" height="10" rx="2" fill="${col}"/><rect x="1" y="-17" width="10" height="16" rx="2.2" fill="${col}"/><rect x="-9" y="-19" width="4" height="8" rx="1" fill="${col}"/>
  <path d="M-13 -1h4l-2 -4h-2z" fill="${col}"/><circle cx="-7" cy="-1" r="3.2" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><circle cx="1" cy="-1" r="3.2" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><circle cx="8" cy="-1" r="3.2" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/>
  <rect x="3" y="-15" width="6" height="5" rx="1" fill="rgba(0,0,0,.35)"/><rect x="-11" y="-10" width="13" height="3" rx="1.5" fill="#fff" opacity=".45"/><rect x="2" y="-16.5" width="2" height="12" rx="1" fill="#fff" opacity=".5"/><rect x="-8.5" y="-18.5" width="1.2" height="6" fill="#fff" opacity=".5"/></g>`;
}
const TRAIN_MEXICAN_COLOR = '#F2A900';
/* the table: one SVG, 440 units high, hub in the middle. Each train follows its own path out of the hub and turns a corner
   (like the photos), so 5-6 tiles show before older ones fold into a +N count by the hub. */
let trainViewSize = [400, 440],
  trainCenter = [200, 220];
const TRAIN_HUB_RADIUS = 44,
  TRAIN_TILE_LENGTH = 50;
/* smallest tile before older ones fold into a +N count, in table units (0 = table.js decides) */
let MT_FOLD = 0;
/* the table fills its box: width follows the box's shape, 440 units high */
function setTrainView(game) {
  const shape = ui.g.mtAR || 0.9;
  MT_FOLD = 0;
  if (shape > 1.05) return mtLowTable(game, shape);
  mtTableSize(Math.round(Math.max(340, 440 * shape)), 440);
}
function mtTableSize(width, height) {
  trainViewSize = [width, height];
  trainCenter = [width / 2, height / 2];
}
/* phone held sideways: a low, wide table. It is only as high as the trains need, so the tiles stay big */
function mtLowTable(game, shape) {
  const onScreen = ui.g.mtTall || 150,
    opponent = other(me);
  let best = null;
  for (const height of [200, 240, 290, 350, 440]) {
    mtTableSize(Math.round(height * shape), height);
    MT_FOLD = Math.min(TRAIN_TILE_LENGTH, Math.ceil((18 * height) / onScreen));
    const fit = trainFit(game, opponent),
      folded = Object.values(fit.hid).some(Boolean),
      size = (fit.L * onScreen) / height - (folded ? 100 : 0);
    if (!best || size > best.size + 0.5) best = { size, height, fold: MT_FOLD };
  }
  mtTableSize(Math.round(best.height * shape), best.height);
  MT_FOLD = best.fold;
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
function trainAreas(opponent, dominoSmallestTile) {
  const VW = trainViewSize[0],
    [hubX, hubY] = trainCenter,
    A = TRAIN_HUB_RADIUS * 0.924,
    R = hubX + A - 12;
  return {
    [opponent]: { x: hubX, y: hubY - A, s: [0, -1], d: [-1, 0], t: [0, -1], r: [6, 6, R, hubY - A + 0.5] },
    mx: {
      x: hubX + A,
      y: hubY,
      s: [1, 0],
      d: [0, -1],
      t: [1, 0],
      r: [hubX + A - 0.5, 6, VW - 6, trainViewSize[1] - 6],
    },
    [me]: { x: hubX, y: hubY + A, s: [0, 1], d: [-1, 0], t: [0, 1], r: [6, hubY + A - 0.5, R, trainViewSize[1] - 6] },
  };
}
function trainSnake(t, train, dominoSmallestTile) {
  const tileWidth = dominoSmallestTile / 2,
    r = train.r,
    out = [];
  let x = train.x,
    y = train.y,
    li = 0,
    n = 0,
    adv = 0,
    band = tileWidth / 2;
  /* leg 0 = a short stub straight out of the hub; then runs (d, -d, d...) joined by one-tile connectors (t) */
  const leg = k =>
    k === 0
      ? { d: train.s, one: 1 }
      : k % 2 === 0
        ? { d: train.t, one: 1 }
        : { d: ((k - 1) / 2) % 2 ? [-train.d[0], -train.d[1]] : train.d, one: 0 };
  const isInBox = (cx, cy, w, h) =>
    cx - w / 2 >= r[0] - 0.01 && cx + w / 2 <= r[2] + 0.01 && cy - h / 2 >= r[1] - 0.01 && cy + h / 2 <= r[3] + 0.01;
  const place = (al, ac) => {
    for (let guard = 0; guard < 80; guard++) {
      const lg = leg(li),
        [dx, dy] = lg.d;
      /* a connector runs at least one tile length, so lanes never sit side by side */
      if (!(lg.one && adv >= dominoSmallestTile - 0.01)) {
        const cx = x + (dx * al) / 2,
          cy = y + (dy * al) / 2,
          w = dx ? al : ac,
          h = dx ? ac : al;
        if (isInBox(cx, cy, w, h)) {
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
      x += dx * (-tileWidth / 2) + nx[0] * band;
      y += dy * (-tileWidth / 2) + nx[1] * band;
      li++;
      n = 0;
      adv = 0;
    }
    return null;
  };
  const [HX0, HY0] = trainCenter,
    PX0 = Math.max(40, (HX0 - TRAIN_HUB_RADIUS) / 2),
    OB = [
      { cx: PX0 + 4, cy: HY0 - 17, w: 64, h: 60 },
      { cx: PX0, cy: HY0 + 24, w: 100, h: 40 },
    ],
    ov = (q, b, m) => Math.abs(q.cx - b.cx) * 2 < q.w + b.w - m && Math.abs(q.cy - b.cy) * 2 < q.h + b.h - m;
  const hit = (b, k) => OB.some(q => ov(q, b, 0)) || out.some((q, i) => i < out.length - k && ov(q, b, 1.5));
  for (const p of t) {
    const dbl = p[0] === p[1],
      b = place(dbl ? tileWidth : dominoSmallestTile, dbl ? dominoSmallestTile : tileWidth);
    if (!b || hit(b, 0)) return null;
    out.push({ p, dbl, ...b });
  }
  const slot = place(dominoSmallestTile * 0.62, tileWidth);
  if (!slot || hit(slot, 1)) return null;
  return { tiles: out, slot };
}
function trainFit(game, opponent) {
  const trs = [opponent, 'mx', me],
    T = tr => (game.trains[tr] || {}).t || [];
  for (let L = TRAIN_TILE_LENGTH; L >= (MT_FOLD || window.dominoSmallestTile || 40); L -= 2) {
    const A = trainAreas(opponent, L),
      lays = {};
    let ok = true;
    for (const tr of trs) {
      lays[tr] = trainSnake(T(tr), A[tr], L);
      if (!lays[tr]) {
        ok = false;
        break;
      }
    }
    if (ok) return { L, lays, hid: {} };
  }
  const dominoSmallestTile = MT_FOLD || window.dominoSmallestTile || 40,
    A = trainAreas(opponent, dominoSmallestTile),
    lays = {},
    hid = {};
  for (const tr of trs) {
    let h = 0,
      t = T(tr),
      l = trainSnake(t, A[tr], dominoSmallestTile);
    while (!l && h < t.length) {
      h++;
      l = trainSnake(t.slice(h), A[tr], dominoSmallestTile);
    }
    lays[tr] = l;
    hid[tr] = h;
  }
  return { L: dominoSmallestTile, lays, hid };
}
function trainTable(game, sel, legal, fresh) {
  const [hubX, hubY] = trainCenter,
    hubRadius = TRAIN_HUB_RADIUS,
    eng = trainEngine(game),
    opponent = other(me),
    F = trainFit(game, opponent),
    L = F.L,
    W = L / 2,
    A = trainAreas(opponent, L);
  const oct = k =>
    Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      return `${(hubX + Math.cos(a) * k).toFixed(1)},${(hubY + Math.sin(a) * k).toFixed(1)}`;
    }).join(' ');
  const notches = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4,
      cx = hubX + Math.cos(a) * (hubRadius - 4),
      cy = hubY + Math.sin(a) * (hubRadius - 4);
    return `<rect x="${(cx - 5).toFixed(1)}" y="${(cy - 4).toFixed(1)}" width="10" height="8" rx="1.5" fill="#2a2a2e" transform="rotate(${i * 45 + 90} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`;
  }).join('');
  let tracks = '',
    out = '';
  for (const owner of [opponent, 'mx', me]) {
    const lay = F.lays[owner],
      hid = F.hid[owner] || 0,
      train = A[owner],
      t = (game.trains[owner] || {}).t || [],
      open = owner === 'mx' || (game.trains[owner] && game.trains[owner].open),
      col = owner === 'mx' ? TRAIN_MEXICAN_COLOR : PLAYER_COLORS[owner];
    const pend = game.pend && game.pend.tr === owner,
      can = sel && legal.some(m => m.s === sel && m.tr === owner);
    let tiles = '';
    lay.tiles.forEach((tile, i) => {
      const k = hid + i,
        last = k === t.length - 1,
        back = tile.d[0] < 0 || tile.d[1] < 0;
      const [a, c] = back ? [tile.p[1], tile.p[0]] : [tile.p[0], tile.p[1]],
        tv = tile.h > tile.w;
      const theirLast = last && game.last && game.last.kind === 'play' && game.last.by !== me && game.last.tr === owner;
      tiles += `<g class="mtpiece${last && fresh && fresh.tr === owner ? ' new' : ''}${pend && last ? ' pend' : ''}${theirLast ? ' theirs-last' : ''}" style="--ox:${-tile.d[0] * 14}px;--oy:${-tile.d[1] * 14}px">${trainTileGroup(a, c, +(tile.cx - tile.w / 2).toFixed(1), +(tile.cy - tile.h / 2).toFixed(1), L, tv)}</g>`;
    });
    /* track: from the hub edge through every piece to the open end */
    const pts = [[train.x, train.y], ...lay.tiles.map(tile => [tile.cx, tile.cy]), [lay.slot.cx, lay.slot.cy]]
      .map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1))
      .join(' ');
    tracks += `<polyline points="${pts}" fill="none" stroke="${col}" stroke-opacity="${owner === me ? 0.45 : 0.36}" stroke-width="${(W + 5).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const slotNow = lay.slot,
      end = trainEnd(game, owner);
    const slot = `<g class="mtslot${can ? ' can' : ''}"><rect x="${(slotNow.cx - slotNow.w / 2).toFixed(1)}" y="${(slotNow.cy - slotNow.h / 2).toFixed(1)}" width="${slotNow.w.toFixed(1)}" height="${slotNow.h.toFixed(1)}" rx="${(Math.min(slotNow.w, slotNow.h) / 2).toFixed(1)}" fill="${col}" stroke="${can ? '#fff' : 'rgba(255,255,255,.85)'}" stroke-width="${can ? 2.2 : 1.4}"/><text x="${slotNow.cx.toFixed(1)}" y="${(slotNow.cy + Math.min(13, W * 0.55) * 0.36).toFixed(1)}" text-anchor="middle" class="mtslotn" style="font-size:${Math.min(13, W * 0.55).toFixed(1)}px">${end}</text></g>`;
    /* the train marker sits on the black hub right above the train's first domino; on = that train is open */
    const loco = open
      ? train.s[0]
        ? trainEngineArt(col, hubX + 30, hubY - 14, 1, 1)
        : train.s[1] < 0
          ? trainEngineArt(col, hubX, hubY - 15, 1.25, 1)
          : trainEngineArt(col, hubX - 27, hubY + 30, 1.05, 1)
      : '';
    const lab = owner === 'mx' ? 'Shared' : owner === me ? 'You' : nameHtml(owner);
    const more = hid
      ? `<text x="${(train.x + (train.s[0] ? 4 : 8)).toFixed(1)}" y="${(train.y + (train.s[1] > 0 ? 14 : train.s[1] < 0 ? -6 : -16)).toFixed(1)}" class="mtmore">+${hid}</text>`
      : '';
    out += `<g class="mtspoke ${owner === 'mx' ? 'mx' : owner === me ? 'mine' : 'theirs'}${can ? ' can' : ''}" ${can ? `data-act="mtrain-play" data-tr="${owner}" role="button" aria-label="Play on ${lab === 'You' ? 'your' : lab === 'Shared' ? 'the shared' : lab + '’s'} train"` : t.length ? `data-act="mtrain-see" data-tr="${owner}" role="button" aria-label="${esc(lab)} train: see it all"` : ''}><polyline points="${pts}" class="mthitl" fill="none" stroke="transparent" stroke-width="${(L + 10).toFixed(0)}" stroke-linejoin="round" stroke-linecap="round"/>${tiles}${slot}${loco}${more}</g>`;
  }
  /* pick up pile: face-down stack left of the hub */
  const pileX = Math.max(40, (hubX - hubRadius) / 2),
    count = game.bone.length,
    pile = Array.from(
      { length: Math.max(1, Math.min(4, Math.ceil(count / 14))) },
      (_, i) =>
        `<g transform="rotate(${i % 2 ? -6 : 4} ${pileX + i * 3} ${hubY - 13 - i * 5})"><rect x="${pileX - 22 + i * 3}" y="${hubY - 22 - i * 5}" width="44" height="22" rx="3.8" fill="#000" opacity=".35"/><rect x="${pileX - 22 + i * 3}" y="${hubY - 24 - i * 5}" width="44" height="22" rx="3.8" fill="#26262B" stroke="#3E3E46" stroke-width="1"/><rect x="${pileX - 19 + i * 3}" y="${hubY - 22.5 - i * 5}" width="38" height="2" rx="1" fill="#fff" opacity=".12"/><circle cx="${pileX + i * 3}" cy="${hubY - 13 - i * 5}" r="2.4" fill="#B8902F"/></g>`,
    ).join('');
  const bone = count
    ? `<g class="mtbonepile">${pile}<text x="${pileX}" y="${hubY + 20}" text-anchor="middle" class="mtbonen">${count}</text><text x="${pileX}" y="${hubY + 34}" text-anchor="middle" class="mtbonel">Pick up pile</text></g>`
    : '';
  const hub = `<polygon points="${oct(hubRadius + 3)}" fill="rgba(0,0,0,.28)" transform="translate(2 4)"/><polygon points="${oct(hubRadius)}" fill="url(#mthub)"/><polygon points="${oct(hubRadius - 6)}" fill="none" stroke="#2c2c31" stroke-width="1.2"/>${notches}${trainTileGroup(eng, eng, hubX - 25, hubY - 12.5, 50, false, 'eng')}`;
  return `<svg class="mtsvg" viewBox="0 0 ${trainViewSize[0]} ${trainViewSize[1]}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Table: hub ${eng}-${eng}">${TRAIN_DEFS}<defs><radialGradient id="mthub" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#2a2a2f"/><stop offset="1" stop-color="#0e0e10"/></radialGradient></defs>${tracks}${hub}${bone}${out}</svg>`;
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
      base('mtrain', { v: 1, R, H, scores: { p1: [], p2: [] }, last: null, rend: null, ...trainDeal(0, me, H) }),
    );
  },
  myMove: game => game.status === 'active' && game.turn === me,
  busy: () => !!ui.g.mtBusy,
  sub(game) {
    const t = p => (game.scores[p] || []).reduce((a, b) => a + b, 0);
    return game.status === 'done'
      ? `Final · You ${t(me)} · ${nameHtml(other(me))} ${t(other(me))}`
      : `Round ${(game.round || 0) + 1} of ${game.R} · ${(game.hands[me] || []).length} tile${(game.hands[me] || []).length === 1 ? '' : 's'} left`;
  },
  view(game) {
    const opponent = other(me),
      can = game.status === 'active' && game.turn === me,
      legal = can ? trainLegal(game, me) : [],
      tot = p => (game.scores[p] || []).reduce((a, b) => a + b, 0);
    const sel = ui.g.mtSel && ui.g.mtSel.id === game.id && legal.some(m => m.s === ui.g.mtSel.s) ? ui.g.mtSel.s : null;
    const last = game.last,
      lastRoundKey = last ? last.id : '',
      fresh =
        last && last.tr && (last.by === me ? ui.g.mtMine === last.id : trainSeen(game.id) !== lastRoundKey)
          ? last
          : null;
    if (last && last.by !== me) trainSeenSet(game.id, lastRoundKey);
    const sent = ui.g.mtSent && ui.g.mtSent.id === game.id && Date.now() - ui.g.mtSent.t < 1300;
    let cap;
    if (game.status === 'done') {
      const winner = game.winner;
      cap = `<span class="mtcap ${winner === me ? 'win' : winner === 'tie' ? 'tie' : 'lose'}">${winner === me ? 'You won!' : winner === 'tie' ? 'It’s a tie!' : esc(nameOf(winner)) + ' won!'}</span>`;
    } else if (sent) cap = `<span class="mtcap sent">DONE ✓</span>`;
    else if (can)
      cap = `<span class="mtcap go">${game.pend ? 'Cover the double' : sel ? 'Tap a glowing train' : 'Your turn'}</span>`;
    else cap = `<span class="mtcap">${esc(nameHtml(opponent))}’s turn</span>`;
    const side = p =>
      `<div class="mtside ${p}${game.status === 'active' && game.turn === p ? ' on' : ''}"><span class="mtav">${ava(p)}</span><small>${p === me ? 'You' : nameHtml(p)}</small><b>${tot(p)}</b><span class="mtcnt">${(game.hands[p] || []).length} tile${(game.hands[p] || []).length === 1 ? '' : 's'}</span></div>`;
    const plan = trainPlan(game),
      planIndex = new Map(plan.list.map((t, i) => [t.s, i + 1])),
      planning = !!ui.g.mtPlan && game.status === 'active',
      nextPlanned = plan.list[0] && plan.list[0].s;
    if (ui.g.mtSort == null) {
      ui.g.mtSort = Saved.get('gn-mt-sort') || 'tot';
    }
    const byNumber = ui.g.mtSort === 'num',
      hand = (window.dominoHandOrder || ((game, h) => h))(
        game,
        (game.hands[me] || []).slice().sort((x, y) => {
          const [a, b] = tileEnds(x),
            [c, d] = tileEnds(y);
          return byNumber
            ? Math.max(c, d) - Math.max(a, b) || Math.min(c, d) - Math.min(a, b)
            : a + b - (c + d) || a - c;
        }),
      ),
      pl = new Set(legal.map(m => m.s));
    /* the rack: two tiers (three when the hand is big); tiles shrink to fit the row */
    const short = innerHeight < 700,
      /* held sideways one long row fits, as many as the width holds */
      wide = heldSideways() && Math.floor((innerWidth - 40) / 41),
      /* a tablet or a computer: the table is wide, one long row there too */
      roomy = innerWidth >= 700 && innerHeight > 520,
      tiers = wide
        ? Math.ceil(hand.length / wide) || 1
        : roomy
          ? Math.ceil(hand.length / 18) || 1
          : short
            ? hand.length > 8
              ? 2
              : 1
            : hand.length > 18
              ? 3
              : hand.length > 8
                ? 2
                : 1,
      per = Math.ceil(hand.length / tiers) || 1;
    const tw = roomy
        ? Math.min(
            innerHeight < 700 ? 44 : innerHeight < 850 ? 50 : 62,
            Math.floor((Math.min(innerWidth, 1000) - 44) / per) - 4,
          )
        : short
          ? 33
          : Math.max(22, Math.min(innerHeight < 760 ? 36 : 44, Math.floor((Math.min(innerWidth, 560) - 44) / per) - 4)),
      TL = tw * 2;
    const rows = Array.from({ length: tiers }, (_, r) => hand.slice(r * per, (r + 1) * per))
      .map(
        row =>
          `<div class="mtrow">${row.map(s => `<button class="mth${planning ? (planIndex.has(s) ? ' inplan' : ' ok') : pl.has(s) ? ' ok' : can ? ' no' : ''}${s === sel ? ' sel' : ''}${!planning && can && s === nextPlanned && pl.has(s) ? ' nextp' : ''}${ui.g.mtNew && ui.g.mtNew.id === game.id && ui.g.mtNew.s === s ? ' newt' : ''}" ${planning ? `data-act="mtrain-padd" data-s="${s}"` : can && pl.has(s) ? `data-act="mtrain-pick" data-s="${s}"` : `aria-disabled="true" data-s="${s}"`} aria-label="${s.replace('-', ' and ')}">${trainTile(s, { w: TL })}${planIndex.has(s) ? `<i class="mtpn">${planIndex.get(s)}</i>` : ''}</button>`).join('')}</div>`,
      )
      .join('');
    const noPlay = can && !legal.length;
    const act =
      game.status === 'done'
        ? doneRow(game)
        : noPlay
          ? game.bone.length && !game.drew
            ? `<button class="btn mtdraw" data-act="mtrain-draw">Pick up a tile</button>`
            : `<button class="btn mtdraw" data-act="mtrain-pass">PASS</button>`
          : '';
    const roundResult = game.rend && trainSeen(game.id + '-r') !== String(game.rend.round) ? game.rend : null;
    const roundSheet = roundResult
      ? `<div class="cpdim" data-act="mtrain-rok"></div><div class="gp-sheet mtrs"><h3>Round ${roundResult.round + 1} done</h3><p class="sub">${roundResult.out ? (roundResult.out === me ? 'You' : esc(nameOf(roundResult.out))) + ' went out.' : 'Blocked: nobody could play.'}</p><table><tr><th></th><th>This round</th><th>Total</th></tr>${[me, opponent].map(p => `<tr><th>${p === me ? 'You' : nameHtml(p)}</th><td>${roundResult.pips[p]}</td><td><b>${tot(p)}</b></td></tr>`).join('')}</table><button class="btn" data-act="mtrain-rok">${game.status === 'done' ? 'See result' : 'Next round'}</button></div>`
      : '';
    const eg =
      game.eng && !(game.trains[me].t.length || game.trains[opponent].t.length || game.trains.mx.t.length)
        ? game.eng.drawn < 0
          ? `The ${trainEngine(game)}-${trainEngine(game)} came from the pile · ${game.eng.by === me ? 'you go' : esc(nameHtml(game.eng.by)) + ' goes'} first`
          : `${game.eng.by === me ? 'You' : esc(nameHtml(game.eng.by))} had the ${trainEngine(game)}-${trainEngine(game)}${game.eng.drawn ? ` (picked up ${game.eng.drawn})` : ''} and ${game.eng.by === me ? 'go' : 'goes'} first`
        : 'lowest score wins';
    const openTrain = ui.g.mtSee && game.trains[ui.g.mtSee] ? ui.g.mtSee : null,
      openTrainTiles = openTrain ? game.trains[openTrain].t || [] : [];
    const seeSheet = openTrain
      ? `<div class="cpdim" data-act="mtrain-seex"></div><div class="gp-sheet mtsee"><h3>${openTrain === 'mx' ? 'Shared train' : openTrain === me ? 'Your train' : esc(nameHtml(openTrain)) + '’s train'} · ${openTrainTiles.length} tile${openTrainTiles.length === 1 ? '' : 's'}</h3><div class="mtseeall"><span class="mtseeh">${trainTile(tileKey(trainEngine(game), trainEngine(game)), { w: 44, v: false })}</span>${openTrainTiles.map(p => trainTile(tileKey(p[0], p[1]), { w: 44, v: p[0] === p[1] })).join('')}<i class="mtslotc">${trainEnd(game, openTrain)}</i></div><button class="btn" data-act="mtrain-seex">Done</button></div>`
      : '';
    const lm =
      last && last.by !== me && game.status === 'active'
        ? last.kind === 'play'
          ? `${esc(nameHtml(last.by))} played ${last.s} on ${last.tr === 'mx' ? 'the Mexican Train' : last.tr === me ? 'your train' : 'their train'}`
          : `${esc(nameHtml(last.by))} couldn’t play · their train is open`
        : '';
    const round = `Round ${(game.round || 0) + 1} of ${game.R} · ${eg}${game.pend && !can && game.status === 'active' ? ` · ${esc(nameHtml(game.turn))} must cover the double` : ''}`;
    return `${head('Dominos')}<div class="mtwrap"><div class="mthud">${side(me)}<div class="mtmid">${cap}<small>${lm ? `Round ${(game.round || 0) + 1} of ${game.R} · <b class="mtlast">${lm}</b>` : round}</small></div>${side(opponent)}</div>
      <div class="mttable"><div class="mtzw" style="${trainZoomCss(game)}">${(setTrainView(game), trainTable(game, sel, legal, fresh))}</div></div>
      ${planning ? trainPlanPanel(game, plan) : game.status === 'active' ? `<div class="mttools"><button class="mtplanbtn" data-act="mtrain-plan">${plan.list.length ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="8" height="8" rx="1.6"/><rect x="13" y="8" width="8" height="8" rx="1.6"/><path d="M7 4v4M17 16v4"/></svg>Train plan · ${plan.list.length} · next ${plan.list[0].s}` : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="8" height="8" rx="1.6"/><rect x="13" y="8" width="8" height="8" rx="1.6"/><path d="M7 4v4M17 16v4"/></svg>Plan my train'}</button><button class="mtsortbtn" data-act="mtrain-sort" aria-label="Change how your tiles are sorted">${byNumber ? 'Sort: number' : 'Sort: total'}</button><span class="mtpts">${trainPips(game.hands[me])} pts</span><span class="mtzb"><button data-act="mtrain-zout" aria-label="Zoom out">−</button><button data-act="mtrain-zin" aria-label="Zoom in">+</button>${trainZoomOf(game).user ? '<button data-act="mtrain-z0" aria-label="Back to auto view" class="fit">⤢</button>' : ''}</span></div>` : ''}<div class="mtrack${can || planning ? ' can' : ''}" style="--tw:${tw}px">${rows}<i class="mtlip"></i></div>${act ? `<div class="mtact">${act}</div>` : ''}</div>${roundSheet}${seeSheet}`;
  },
  after(game) {
    const element = document.querySelector('#view .mtwrap');
    if (!element) return;
    const fit = () => {
      const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
        top = element.getBoundingClientRect().top,
        pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
      element.style.height = Math.max(380, Math.floor(vh - top)) + 'px';
      element.style.setProperty('--pb', pb + 'px');
    };
    fit();
    const tb = element.querySelector('.mttable');
    if (tb) {
      const box = tb.getBoundingClientRect();
      if (box.height > 40) {
        const ar = box.width / box.height,
          resized = Math.abs(box.height - (ui.g.mtTall || 0)) > 8 && ar > 1.05;
        if (!ui.g.mtAR || Math.abs(ar - ui.g.mtAR) > 0.04 || resized) {
          ui.g.mtAR = ar;
          ui.g.mtTall = box.height;
          render();
        }
      }
    }
    const box = element.querySelector('.mtpiece.new');
    if (box) box.addEventListener('animationend', () => box.classList.remove('new'), { once: true });
    bindTrainZoom(game);
    autoTrainZoom(game);
  },
  async act(action, element, game) {
    if (action === 'mtrain-start' || action === 'mtrain-again') return this.start();
    if (action === 'mtrain-r') {
      ui.opt.mtR = +element.dataset.r;
      renderModal && renderModal();
      return;
    }
    if (action === 'mtrain-h') {
      ui.opt.mtH = +element.dataset.h;
      renderModal && renderModal();
      return;
    }
    if (!game) return;
    if (action === 'mtrain-see') {
      ui.g.mtSee = element.dataset.tr;
      render();
      return;
    }
    if (action === 'mtrain-seex') {
      ui.g.mtSee = null;
      render();
      return;
    }
    if (action === 'mtrain-rok') {
      trainSeenSet(game.id + '-r', String(game.rend && game.rend.round));
      render();
      return;
    }
    if (action === 'mtrain-plan') {
      ui.g.mtPlan = !ui.g.mtPlan;
      render();
      return;
    }
    if (action === 'mtrain-sort') {
      ui.g.mtSort = ui.g.mtSort === 'num' ? 'tot' : 'num';
      Saved.set('gn-mt-sort', ui.g.mtSort);
      render();
      return;
    }
    if (action === 'mtrain-zin' || action === 'mtrain-zout' || action === 'mtrain-z0') {
      const z = trainZoomOf(game),
        element = document.querySelector('#view .mttable'),
        rect = element ? element.getBoundingClientRect() : { width: 300, height: 300 };
      if (action === 'mtrain-z0') {
        z.s = 1;
        z.x = 0;
        z.y = 0;
        saveTrainZoom(game);
        z.user = false;
        Saved.remove('gn-mt-z-' + game.id);
        render();
        return;
      } else {
        const f = action === 'mtrain-zin' ? 1.4 : 1 / 1.4;
        z.s *= f;
        z.x *= f;
        z.y *= f;
      }
      clampTrainZoom(z, rect.width, rect.height);
      saveTrainZoom(game);
      render();
      return;
    }
    if (action === 'mtrain-padd') {
      const P = trainPlan(game),
        s = element.dataset.s,
        arr = P.list.map(x => x.s);
      if (arr.includes(s)) {
        toast('Already in your plan. Tap it in the plan to take it out.');
        return;
      }
      const [x, y] = tileEnds(s);
      if (x !== P.end && y !== P.end) {
        toast(`That one doesn't connect. Your plan needs a ${P.end}.`);
        return;
      }
      arr.push(s);
      trainPlanSet(game, arr);
      render();
      return;
    }
    if (action === 'mtrain-pcut') {
      const P = trainPlan(game);
      trainPlanSet(
        game,
        P.list.slice(0, +element.dataset.i).map(x => x.s),
      );
      render();
      return;
    }
    if (action === 'mtrain-pclear') {
      trainPlanSet(game, []);
      render();
      return;
    }
    if (action === 'mtrain-pauto') {
      const best = trainAutoPlan(game.hands[me] || [], trainEnd(game, me));
      trainPlanSet(game, best);
      toast(
        best.length
          ? `Planned ${best.length} tile${best.length === 1 ? '' : 's'} in a row`
          : `Nothing in your hand matches a ${trainEnd(game, me)} yet`,
      );
      render();
      return;
    }
    if (game.status !== 'active' || game.turn !== me) return;
    const legal = trainLegal(game, me);
    if (action === 'mtrain-pick') {
      const s = element.dataset.s,
        fits = legal.filter(m => m.s === s);
      if (!fits.length) return;
      ui.g.mtSel = { id: game.id, s };
      render();
      navigator.vibrate(8);
      return;
    }
    if (action === 'mtrain-play') {
      const s = ui.g.mtSel && ui.g.mtSel.s,
        m = legal.find(x => x.s === s && x.tr === element.dataset.tr);
      if (m) return trainPlay(game, m);
      return;
    }
    if (action === 'mtrain-draw') {
      if (legal.length || !game.bone.length || game.drew) return;
      const bone = game.bone.slice(),
        s = bone.pop(),
        hand = [...game.hands[me], s];
      const g2 = { ...game, hands: { ...game.hands, [me]: hand }, bone, drew: 1 };
      const fits = trainLegal(g2, me).filter(m => m.s === s);
      ui.g.mtNew = { id: game.id, s };
      toast(fits.length ? 'You picked up a tile that plays' : 'No play, so your train is open');
      if (fits.length) return upd(game, { hands: { [me]: hand }, bone, drew: 1 });
      return trainPass(game, { hands: { [me]: hand }, bone });
    }
    if (action === 'mtrain-pass') {
      if (legal.length || (game.bone.length && !game.drew)) return;
      return trainPass(game, {});
    }
  },
};
setTimeout(() => {
  addStep(G.mtrain, 'after', (next, game) => {
    next(game);
    if (!(ui.g.mtSel && ui.g.mtSel.id === game.id)) return;
    const element = document.querySelector('#view .mttable');
    if (!element) return;
    const rect = element.getBoundingClientRect(),
      off = [...element.querySelectorAll('.mtspoke.can .mtslot rect')].some(element => {
        const box = element.getBoundingClientRect();
        return (
          box.right < rect.left + 4 ||
          box.left > rect.right - 4 ||
          box.bottom < rect.top + 4 ||
          box.top > rect.bottom - 4
        );
      });
    if (off) {
      const z = trainZoomOf(game);
      z.s = 1;
      z.x = 0;
      z.y = 0;
      z.user = false;
      attempt(() => Saved.remove('gn-mt-z-' + game.id));
      applyTrainZoom(game);
      autoTrainZoom(game);
    }
  });
}, 0);
async function trainPass(game, extra) {
  const opponent = other(me),
    bone = extra.bone || game.bone,
    hands0 = { ...game.hands, ...(extra.hands || {}) },
    g2 = {
      ...game,
      hands: hands0,
      bone,
      trains: { ...game.trains, [me]: { ...game.trains[me], open: true } },
      pend: game.pend,
      drew: 0,
    };
  /* blocked: boneyard empty and nobody can play, not even once a pass has opened the other player's train too */
  const g3 = { ...g2, trains: { ...g2.trains, [opponent]: { ...game.trains[opponent], open: true } } },
    blocked = !bone.length && !trainLegal(g3, opponent).length && !trainLegal(g3, me).length;
  const patch = {
    ...extra,
    trains: { [me]: { open: true } },
    turn: opponent,
    drew: 0,
    passes: (game.passes || 0) + 1,
    last: { id: shotId(), by: me, kind: 'pass', tr: null, s: null },
  };
  if (blocked) {
    const hands = { ...game.hands, ...(extra.hands || {}) };
    return trainRoundEnd(game, patch, hands, null);
  }
  ui.g.mtSent = { id: game.id, t: Date.now() };
  setTimeout(() => render(), 1350);
  return upd(game, replaceFields(game, patch, ['last']));
}
/* a tile lands on the table, a double lands twice */
function trainClack(dbl) {
  playEffect('clack', { pitch: 0.85, vol: 0.9 });
  if (dbl) playEffect('tok', { pitch: 1.15, vol: 0.8, at: 0.09, nohap: 1 });
}
async function trainPlay(game, move) {
  trainClack(move.s.split('-')[0] === move.s.split('-')[1]);
  const opponent = other(me),
    hand = game.hands[me].filter(x => x !== move.s),
    [end, b] = tileEnds(move.s),
    e = trainEnd(game, move.tr),
    piece = end === e ? [end, b] : [b, end],
    dbl = end === b;
  const t = [...((game.trains[move.tr] || {}).t || []), piece],
    tr = { t };
  if (move.tr === me) tr.open = false;
  const id = shotId();
  ui.g.mtSel = null;
  ui.g.mtNew = null;
  ui.g.mtMine = id;
  navigator.vibrate(dbl ? [12, 30, 12] : 10);
  const patch = {
    hands: { [me]: hand },
    trains: { [move.tr]: tr },
    drew: 0,
    passes: 0,
    last: { id, by: me, kind: 'play', tr: move.tr, s: move.s },
  };
  if (!hand.length) return trainRoundEnd(game, patch, { ...game.hands, [me]: hand }, me);
  if (dbl) {
    patch.pend = { tr: move.tr, v: end };
    patch.turn = me;
  } else {
    patch.pend = null;
    patch.turn = opponent;
    ui.g.mtSent = { id: game.id, t: Date.now() };
    setTimeout(() => render(), 1350);
  }
  return upd(game, replaceFields(game, patch, ['last', 'pend']));
}
/* round over: score pips, deal the next round (the other player starts), or finish */
async function trainRoundEnd(game, patch, hands, out) {
  const pips = { p1: out === 'p1' ? 0 : trainPips(hands.p1), p2: out === 'p2' ? 0 : trainPips(hands.p2) };
  const scores = { p1: [...(game.scores.p1 || []), pips.p1], p2: [...(game.scores.p2 || []), pips.p2] },
    round = game.round || 0;
  const rend = { round, out, pips };
  attempt(() => {
    const ft = { ...game.trains };
    for (const k in patch.trains || {}) ft[k] = { ...(game.trains[k] || {}), ...patch.trains[k] };
    rend.fin = JSON.stringify({
      trains: ft,
      hands,
      last: patch.last || null,
      nb: (patch.bone || game.bone || []).length,
    });
  });
  const done = round + 1 >= (game.R || 3);
  let p2 = { ...patch, scores, rend };
  if (done) {
    const a = scores.p1.reduce((x, y) => x + y, 0),
      b = scores.p2.reduce((x, y) => x + y, 0);
    p2 = { ...p2, status: 'done', winner: a === b ? 'tie' : a < b ? 'p1' : 'p2', turn: game.turn };
  } else {
    const first = other(game.rstart || game.by || 'p1'),
      d = trainDeal(round + 1, first, game.H || 15);
    p2 = { ...p2, ...d };
  }
  return upd(game, replaceFields(game, p2, done ? ['last', 'pend', 'rend'] : ['last', 'pend', 'rend', 'trains']));
}
