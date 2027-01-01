/* camera: the world is a layer 400 wide moved with one CSS transform; cars are HTML inside it */
const LIFE_CAM = {};
function lifeCamOf(game) {
  const id = game.id;
  return (
    LIFE_CAM[id] ||
    (LIFE_CAM[id] = {
      x: 200,
      y: LIFE_HEIGHT - 100,
      s: 1,
      tx: 200,
      ty: LIFE_HEIGHT - 100,
      ts: 1,
      map: false,
      raf: 0,
      last: 0,
    })
  );
}
function lifeView() {
  const mid = document.querySelector('.gp-life .gp-mid');
  if (!mid) return null;
  const rect = mid.getBoundingClientRect();
  return { W: rect.width, H: rect.height };
}
function lifeApply(lifeCam) {
  const element = document.querySelector('.gp-life .lpw'),
    V = lifeView();
  if (!element || !V) return;
  let cyv = V.H / 2;
  {
    const element = document.querySelector('#view .lpsheet:not(.hold)'),
      box = document.querySelector('.gp-life .gp-mid');
    if (element && box && !lifeCam.map) {
      const vis = element.getBoundingClientRect().top - box.getBoundingClientRect().top;
      if (vis > 60 && vis < V.H) cyv = vis / 2;
    }
  }
  const s = lifeCam.s,
    tx = Math.max(V.W - LIFE_WIDTH * s, Math.min(0, V.W / 2 - lifeCam.x * s)),
    ty = Math.max(cyv * 2 - LIFE_HEIGHT * s, Math.min(0, cyv - lifeCam.y * s));
  element.style.transform = `translate(${(lifeCam.map ? (V.W - LIFE_WIDTH * s) / 2 : tx).toFixed(1)}px,${(lifeCam.map ? (V.H - LIFE_HEIGHT * s) / 2 : ty).toFixed(1)}px) scale(${s.toFixed(4)})`;
}
/* close enough to see who sits in the car; the map button shows the whole board */
const lifeZoom = V => V.W / 240;
function lifeTarget(lifeCam, x, y) {
  lifeCam.tx = x;
  lifeCam.ty = y;
  const V = lifeView();
  if (!V) return;
  lifeCam.ts = lifeCam.map ? Math.min(V.W / LIFE_WIDTH, V.H / LIFE_HEIGHT) : lifeZoom(V);
  lifeDrive(lifeCam);
}
function lifeDrive(lifeCam) {
  if (lifeCam.raf) return;
  lifeCam.last = performance.now();
  const tick = now => {
    const dt = Math.min(50, now - lifeCam.last);
    lifeCam.last = now;
    const k = 1 - Math.exp(-dt / 320);
    lifeCam.x += (lifeCam.tx - lifeCam.x) * k;
    lifeCam.y += (lifeCam.ty - lifeCam.y) * k;
    lifeCam.s += (lifeCam.ts - lifeCam.s) * k;
    lifeApply(lifeCam);
    if (
      Math.abs(lifeCam.tx - lifeCam.x) > 0.3 ||
      Math.abs(lifeCam.ty - lifeCam.y) > 0.3 ||
      Math.abs(lifeCam.ts - lifeCam.s) > 0.001
    )
      lifeCam.raf = requestAnimationFrame(tick);
    else {
      lifeCam.x = lifeCam.tx;
      lifeCam.y = lifeCam.ty;
      lifeCam.s = lifeCam.ts;
      lifeApply(lifeCam);
      lifeCam.raf = 0;
    }
  };
  lifeCam.raf = requestAnimationFrame(tick);
}
function lifeSnap(lifeCam, x, y) {
  lifeCam.x = lifeCam.tx = x;
  lifeCam.y = lifeCam.ty = y;
  const V = lifeView();
  lifeCam.s = lifeCam.ts = lifeCam.map ? Math.min(V.W / LIFE_WIDTH, V.H / LIFE_HEIGHT) : lifeZoom(V);
  lifeApply(lifeCam);
}
const lifeFocus = game => {
  const p = game.status === 'active' ? (game.pl[game.turn].retired ? other(game.turn) : game.turn) : me;
  const [x, y] = lifeCarPosition(game.pl[p]);
  return [x, y + 18];
};
/* where each car stood last, for a smooth start from the side of the road */
const LIFE_STOOD = {};
function lifeSetCar(opponent, x, y, a, lift) {
  LIFE_STOOD[opponent] = [x, y, a];
  const element = document.getElementById('lpcar-' + opponent);
  if (element && lifeIsWizard()) lifeSetBroom(element, opponent, x, y, a);
  else if (element)
    element.style.transform = `translate(${x.toFixed(1)}px,${(y - (lift || 0)).toFixed(1)}px) translate(-50%,-50%) rotate(${((a * 180) / Math.PI).toFixed(1)}deg)`;
}
const LIFE_PARK = {};
function lifeParkSide(position) {
  if (LIFE_PARK[position] != null) return LIFE_PARK[position];
  const [x, y, a] = lifePosition(position),
    n = [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)];
  /* the side whose ground is farther from any other piece of road */
  const room = sg => {
    let best = 1e9;
    for (const P of [LIFE_MAIN, LIFE_COLLEGE_ROAD]) {
      for (const q of P.pts) {
        const distance = Math.hypot(q[0] - (x + n[0] * sg * 30), q[1] - (y + n[1] * sg * 30));
        const own = Math.hypot(q[0] - x, q[1] - y) < 40;
        if (!own && distance < best) best = distance;
      }
    }
    return best;
  };
  return (LIFE_PARK[position] = room(1) >= room(-1) ? 1 : -1);
}
function lifePlaceCars(game, slide) {
  const A1 = lifeCarPosition(game.pl.p1),
    A2 = lifeCarPosition(game.pl.p2),
    same = Math.hypot(A1[0] - A2[0], A1[1] - A2[1]) < 6;
  P.forEach(p => {
    const player = game.pl[p],
      [x, y, a] = lifeCarPosition(player);
    const park = player.pos != null && player.pos >= 0 && !(player.pos === 9 && player.path === 'career');
    /* two cars on one space stand behind it, so its picture shows; at the end of the road they park past it */
    const bk = !(park && same) ? 0 : player.pos === LIFE_POS.length - 1 ? -34 : 34,
      o = park ? (same ? (p === 'p1' ? -17 : 17) : 17 * lifeParkSide(player.pos)) : same ? (p === 'p1' ? -20 : 20) : 0;
    const element = document.getElementById('lpcar-' + p);
    if (element && slide) {
      element.style.transition = 'transform .45s cubic-bezier(.3,.7,.3,1)';
      setTimeout(() => {
        element.style.transition = '';
      }, 500);
    }
    lifeSetCar(p, x + o * Math.sin(a) - bk * Math.cos(a), y - o * Math.cos(a) - bk * Math.sin(a), a);
  });
}
function lifeCall(element, txt, cls) {
  const mid = element.querySelector('.gp-mid');
  if (!mid) return;
  mid.querySelectorAll('.lpcall').forEach(older => older.remove()); // one sign at a time
  const box = document.createElement('div');
  box.className = 'lpcall ' + (cls || '');
  box.textContent = txt;
  mid.appendChild(box);
  setTimeout(() => box.remove(), 2100);
}
let LIFE_BUSY = 0;
const LIFE_SCORED = {},
  LIFE_SEEN = {},
  lifeMotion = {},
  LIFE_SPIN_MS = 2400,
  LIFE_TILE_MS = 330,
  LIFE_CARD_MS = 2800;
function lifeDealJobs(v, o) {
  const pool = (lifeDegree(v) ? LIFE_COLLEGE_JOBS.concat(LIFE_JOBS) : LIFE_JOBS).filter(
    j => !(o.career && o.career[0] === j) && !(v.career && v.career[0] === j),
  );
  return shuffle(pool).slice(0, 3);
}
function lifeDealDegJobs(v, o) {
  return shuffle(
    LIFE_COLLEGE_JOBS.filter(j => !(o.career && o.career[0] === j) && !(v.career && v.career[0] === j)),
  ).slice(0, 3);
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
      : (LIFE_SPACES.find(s => s.t === 'J' && s.job === j) || {}).txt || '';
/* the turn is only handed over on screen once the mover's spin, drive and event card have finished on this phone */
function lifeHold(game) {
  /* at school every card comes first, also your own */
  if (game && game.theme === 'wizard' && game.status === 'active' && game.turn === me) {
    const run = lifeMotion[game.id || 'x'];
    if (lifeSchoolTells(game) || (run && !run.done) || performance.now() < LIFE_BUSY) return true;
  }
  if (
    !game ||
    game.status !== 'active' ||
    game.turn !== me ||
    !game.mv ||
    game.mv.by === me ||
    !game.mv.to ||
    game.mv.to.pos == null
  )
    return false;
  const id = game.id || 'x',
    key = game.spinId || 0,
    A = lifeMotion[id],
    state = LIFE_SEEN[id];
  if (A && A.key === key) return !A.done || performance.now() < LIFE_BUSY;
  if (!state || state.key < key) return true;
  return performance.now() < LIFE_BUSY;
}
function lifeHoldPoll(id) {
  if (window.lifeHoldTimer) return;
  const startTime = performance.now();
  window.lifeHoldTimer = setInterval(() => {
    const c = cur();
    if (!c || c.id !== id || c.type !== 'life' || performance.now() - startTime > 90000) {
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
  second: 'A new start! Pick a career',
};
const lifeOfferPill = offer =>
  !offer
    ? ''
    : offer.k === 'career'
      ? 'Pick a career'
      : offer.k === 'salary'
        ? 'Pick your salary'
        : offer.k === 'house'
          ? 'Buy a house?'
          : offer.k === 'night'
            ? (g0 => (g0 && g0.pl[me].path !== 'college' ? 'Trade school?' : 'Night school?'))(cur())
            : offer.k === 'retire'
              ? 'Where will you retire?'
              : offer.k === 'dream'
                ? 'Go on the trip?'
                : {
                    second: 'A new career?',
                    vacation: 'Buy a vacation home?',
                  }[offer.k] || '';
