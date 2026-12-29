/* camera: the world is a 400x900 layer moved with one CSS transform; cars are HTML inside it */
const LIFE_CAM = {};
function lifeCamOf(g) {
  const id = g.id;
  return (
    LIFE_CAM[id] || (LIFE_CAM[id] = { x: 200, y: 800, s: 1, tx: 200, ty: 800, ts: 1, map: false, raf: 0, last: 0 })
  );
}
function lifeView() {
  const mid = document.querySelector('.gp-life .gp-mid');
  if (!mid) return null;
  const r = mid.getBoundingClientRect();
  return { W: r.width, H: r.height };
}
function lifeApply(C) {
  const w = document.querySelector('.gp-life .lpw'),
    V = lifeView();
  if (!w || !V) return;
  let cyv = V.H / 2;
  {
    const sh = document.querySelector('#view .lpsheet:not(.hold)'),
      md = document.querySelector('.gp-life .gp-mid');
    if (sh && md && !C.map) {
      const vis = sh.getBoundingClientRect().top - md.getBoundingClientRect().top;
      if (vis > 60 && vis < V.H) cyv = vis / 2;
    }
  }
  const s = C.s,
    tx = Math.max(V.W - LIFE_W * s, Math.min(0, V.W / 2 - C.x * s)),
    ty = Math.max(cyv * 2 - LIFE_H * s, Math.min(0, cyv - C.y * s));
  w.style.transform = `translate(${(C.map ? (V.W - LIFE_W * s) / 2 : tx).toFixed(1)}px,${(C.map ? (V.H - LIFE_H * s) / 2 : ty).toFixed(1)}px) scale(${s.toFixed(4)})`;
}
const lifeZoom = V => V.W / 300;
function lifeTarget(C, x, y) {
  C.tx = x;
  C.ty = y;
  const V = lifeView();
  if (!V) return;
  C.ts = C.map ? Math.min(V.W / LIFE_W, V.H / LIFE_H) : lifeZoom(V);
  lifeDrive(C);
}
function lifeDrive(C) {
  if (C.raf) return;
  C.last = performance.now();
  const tick = now => {
    const dt = Math.min(50, now - C.last);
    C.last = now;
    const k = 1 - Math.exp(-dt / 320);
    C.x += (C.tx - C.x) * k;
    C.y += (C.ty - C.y) * k;
    C.s += (C.ts - C.s) * k;
    lifeApply(C);
    if (Math.abs(C.tx - C.x) > 0.3 || Math.abs(C.ty - C.y) > 0.3 || Math.abs(C.ts - C.s) > 0.001)
      C.raf = requestAnimationFrame(tick);
    else {
      C.x = C.tx;
      C.y = C.ty;
      C.s = C.ts;
      lifeApply(C);
      C.raf = 0;
    }
  };
  C.raf = requestAnimationFrame(tick);
}
function lifeSnap(C, x, y) {
  C.x = C.tx = x;
  C.y = C.ty = y;
  const V = lifeView();
  C.s = C.ts = C.map ? Math.min(V.W / LIFE_W, V.H / LIFE_H) : lifeZoom(V);
  lifeApply(C);
}
const lifeFocus = g => {
  const p = g.status === 'active' ? (g.pl[g.turn].retired ? other(g.turn) : g.turn) : me;
  const [x, y] = lifeCarXY(g.pl[p]);
  return [x, y + 18];
};
function lifeSetCar(p, x, y, a, lift) {
  const el = document.getElementById('lpcar-' + p);
  if (el)
    el.style.transform = `translate(${x.toFixed(1)}px,${(y - (lift || 0)).toFixed(1)}px) translate(-50%,-50%) rotate(${((a * 180) / Math.PI).toFixed(1)}deg)`;
}
const LIFE_PARK = {};
function lifeParkSide(i) {
  if (LIFE_PARK[i] != null) return LIFE_PARK[i];
  const [x, y, a] = lifeXY(i),
    n = [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)];
  /* the side whose ground is farther from any other piece of road */
  const room = sg => {
    let best = 1e9;
    for (const P of [LIFE_MAIN, LIFE_BR]) {
      for (const q of P.pts) {
        const d = Math.hypot(q[0] - (x + n[0] * sg * 30), q[1] - (y + n[1] * sg * 30));
        const own = Math.hypot(q[0] - x, q[1] - y) < 40;
        if (!own && d < best) best = d;
      }
    }
    return best;
  };
  return (LIFE_PARK[i] = room(1) >= room(-1) ? 1 : -1);
}
function lifePlaceCars(g, slide) {
  const A1 = lifeCarXY(g.pl.p1),
    A2 = lifeCarXY(g.pl.p2),
    same = Math.hypot(A1[0] - A2[0], A1[1] - A2[1]) < 6;
  P.forEach(p => {
    const v = g.pl[p],
      [x, y, a] = lifeCarXY(v);
    const park = v.pos != null && v.pos >= 0 && !(v.pos === 9 && v.path === 'career');
    const bk = park && same ? 34 : 0,
      o = park ? (same ? (p === 'p1' ? -17 : 17) : 17 * lifeParkSide(v.pos)) : same ? (p === 'p1' ? -20 : 20) : 0;
    const el = document.getElementById('lpcar-' + p);
    if (el && slide) {
      el.style.transition = 'transform .45s cubic-bezier(.3,.7,.3,1)';
      setTimeout(() => {
        el.style.transition = '';
      }, 500);
    }
    lifeSetCar(p, x + o * Math.sin(a) - bk * Math.cos(a), y - o * Math.cos(a) - bk * Math.sin(a), a);
  });
}
function lifeCall(sc, txt, cls) {
  const mid = sc.querySelector('.gp-mid');
  if (!mid) return;
  const d = document.createElement('div');
  d.className = 'lpcall ' + (cls || '');
  d.textContent = txt;
  mid.appendChild(d);
  setTimeout(() => d.remove(), 2100);
}
let LIFE_BUSY = 0;
const LIFE_SCORED = {},
  LIFE_SEEN = {},
  LIFE_ANIM = {},
  LIFE_SPIN_MS = 2400,
  LIFE_TILE_MS = 330,
  LIFE_CARD_MS = 3400;
function lifeDealJobs(v, o) {
  const pool = (lifeDegree(v) ? LIFE_DEGJOBS.concat(LIFE_JOBS) : LIFE_JOBS).filter(
    j => !(o.career && o.career[0] === j) && !(v.career && v.career[0] === j),
  );
  return shuffle(pool).slice(0, 3);
}
function lifeDealDegJobs(v, o) {
  return shuffle(LIFE_DEGJOBS.filter(j => !(o.career && o.career[0] === j) && !(v.career && v.career[0] === j))).slice(
    0,
    3,
  );
}
function lifeDealSal(v, o, job) {
  const r = LIFE_PAY[job];
  let deck = r
    ? Array.from({ length: Math.floor((r[1] - r[0]) / 5) + 1 }, (_, k) => r[0] + k * 5)
    : lifeDegree(v)
      ? LIFE_SAL_DEG
      : LIFE_SAL;
  /* never the other player's salary, and a new career never repeats your old salary */
  deck = deck.filter(s => !(o.career && o.career[1] === s) && !(v.career && v.career[1] === s));
  return shuffle(deck)
    .slice(0, 3)
    .sort((a, b) => a - b);
}
const lifeDealHouses = (v, o) =>
  shuffle(LIFE_HOUSES.filter(h => !(o.house && o.house.n === h[0]) && !(v.house && v.house.n === h[0]))).slice(0, 2);
const lifePaidOn = j =>
  j === 'Accountant'
    ? 'Taxes due'
    : j === 'Police Officer'
      ? 'Parking ticket and speeding'
      : (LIFE_SP.find(s => s.t === 'J' && s.job === j) || {}).txt || '';
/* the turn is only handed over on screen once the mover's spin, drive and event card have finished on this phone */
function lifeHold(g) {
  if (!g || g.status !== 'active' || g.turn !== me || !g.mv || g.mv.by === me || !g.mv.to || g.mv.to.pos == null)
    return false;
  const id = g.id || 'x',
    key = g.spinId || 0,
    A = LIFE_ANIM[id],
    S = LIFE_SEEN[id];
  if (A && A.key === key) return !A.done || performance.now() < LIFE_BUSY;
  if (!S || S.key < key) return true;
  return performance.now() < LIFE_BUSY;
}
function lifeHoldPoll(id) {
  if (window.lifeHoldTimer) return;
  const t0 = performance.now();
  window.lifeHoldTimer = setInterval(() => {
    const c = cur();
    if (!c || c.id !== id || c.type !== 'life' || performance.now() - t0 > 90000) {
      clearInterval(window.lifeHoldTimer);
      window.lifeHoldTimer = 0;
      return;
    }
    if (!lifeHold(c)) {
      clearInterval(window.lifeHoldTimer);
      window.lifeHoldTimer = 0;
      render();
    }
  }, 200);
}
const LIFE_WHY = {
  trade: 'Trade school! Pick a new career',
  start: 'Pick a career',
  grad: 'Graduation! Pick a career',
  fired: 'You’re fired! Pick a new career',
  crisis: 'Mid-life crisis! Pick a new career',
  night: 'Night school! Pick a career',
};
const lifeOfferPill = o =>
  !o
    ? ''
    : o.k === 'career'
      ? 'Pick a career'
      : o.k === 'salary'
        ? 'Pick your salary'
        : o.k === 'house'
          ? 'Buy a house?'
          : o.k === 'night'
            ? (g0 => (g0 && g0.pl[me].path !== 'college' ? 'Trade school?' : 'Night school?'))(cur())
            : o.k === 'retire'
              ? 'Where will you retire?'
              : '';
