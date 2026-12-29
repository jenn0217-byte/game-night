/* Made by tools/one-phone-screens.js from public/games/tanks.js. Do not edit here. */
/* Made by tools/build.js from src/games/tanks. Change it there. */
(() => {
// Tanks: colours and names
/* Tanks on the TV. The TV runs the battlefield with the same engine as the phone app (tkengine.js, generated);
   phones are the cannons: aim dial, power slider with − / +, FIRE!. 3 hits wins, 20 second shot clock, wind. */
const { esc, paint } = L;
const X = () => window.TanksEngine,
  VH = 96; // the TV shows 96 game units of height; extra width becomes more sky and ground
const PINK = ['#FF4F9A', '#B0235F'],
  BLUE = ['#2B74C4', '#18477F'];
const COL = {
  get p1() {
    return X().pinkSeat() === 'p1' ? PINK : BLUE;
  },
  get p2() {
    return X().pinkSeat() === 'p2' ? PINK : BLUE;
  },
};
const names = S => (S && S.names) || L.names || { p1: 'P1', p2: 'P2' };
const sNow = () => Date.now() + (L.off || 0);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let G = null;

addStyles(`
/* Tanks: how the TV and the phones look */
.tktv {
  position: absolute;
  inset: 0;
  background: #07083a;
  overflow: hidden;
}
.tktv canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.tkturn {
  position: absolute;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  display: flex;
  gap: 18px;
  align-items: center;
  padding: 12px 30px;
  border-radius: 999px;
  font: 900 34px system-ui;
  color: #fff;
  background: rgba(0, 0, 0, 0.55);
  transition: opacity 0.3s;
}
.tkturn i {
  font-style: normal;
  min-width: 56px;
  text-align: center;
  padding: 2px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
}
.tkturn i.low {
  background: #e5352b;
}
.tkh {
  position: absolute;
  left: 2em;
  right: 2em;
  top: 1.5em;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  font-family: 'Lavi Display', Fredoka, ui-rounded, sans-serif;
  font-weight: 600;
  color: #2a2d3a;
}
.tkcard {
  display: flex;
  align-items: center;
  gap: 0.7em;
  min-width: 15em;
  padding: 0.45em 1.2em 0.45em 0.5em;
  border-radius: 1.6em;
  background: #fff;
  box-shadow:
    0 0.25em 0 rgba(42, 32, 53, 0.22),
    0 0.6em 1.4em rgba(20, 20, 60, 0.28);
  transition:
    box-shadow 0.3s,
    transform 0.3s;
}
.tkcard.b {
  flex-direction: row-reverse;
  padding: 0.45em 0.5em 0.45em 1.2em;
  text-align: right;
}
.tkcard.t {
  box-shadow:
    0 0 0 0.22em var(--pc),
    0 0.6em 1.4em rgba(20, 20, 60, 0.34);
  transform: scale(1.05);
}
:root .tkcard .av {
  width: 4.1em !important;
  height: 4.1em !important;
  flex: none;
  border: 0.22em solid var(--pc) !important;
  border-radius: 50%;
  background: #fff;
}
.tkcard > div {
  flex: 1;
  min-width: 0;
}
.tkcard b {
  display: block;
  max-width: 9em;
  font-size: 1.75em;
  line-height: 1.1;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tkcard.b b {
  margin-left: auto;
}
.tkcard p {
  display: flex;
  gap: 0.35em;
  margin: 0.4em 0 0;
}
.tkcard.b p {
  flex-direction: row-reverse;
}
.tkcard p i {
  width: 2.5em;
  height: 0.85em;
  border-radius: 0.45em;
  background: var(--pc);
  transition:
    background 0.4s,
    transform 0.4s;
}
.tkcard p i.x {
  background: #d7dae6;
  transform: scaleY(0.7);
}
.tkcard.hit {
  animation: tkhit 0.6s;
}
@keyframes tkhit {
  20% {
    transform: translateX(-0.7em) rotate(-2deg);
  }
  45% {
    transform: translateX(0.6em) rotate(1.6deg);
  }
  70% {
    transform: translateX(-0.3em);
  }
}
.tkwd {
  display: flex;
  align-items: center;
  gap: 0.6em;
  padding: 0.45em 1.1em;
  border-radius: 1.2em;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0.3em 0.9em rgba(20, 20, 60, 0.25);
}
.tkwd b {
  font-size: 1.5em;
  font-weight: 600;
  white-space: nowrap;
}
.tkwd svg {
  height: 1.6em;
  overflow: visible;
}
.tkwd.l svg {
  transform: scaleX(-1);
}
.tkwd svg path {
  animation: tkqwd2 calc(1.6s - var(--w) * 0.1s) ease-in-out infinite alternate;
}
@keyframes tkqwd2 {
  from {
    transform: translateX(-2px);
  }
  to {
    transform: translateX(3px);
  }
}
.tkpop {
  position: absolute;
  left: 0;
  right: 0;
  top: 27%;
  text-align: center;
  pointer-events: none;
  font-family: 'Lavi Display', Fredoka, system-ui, sans-serif;
  font-weight: 600;
  line-height: 1;
  color: #fff;
  -webkit-text-stroke: 0.2em #d93c84;
  paint-order: stroke fill;
  opacity: 0;
  filter: drop-shadow(0 0.06em 0.1em rgba(42, 32, 53, 0.4));
}
.tkpop.d {
  -webkit-text-stroke-color: #2a2d3a;
}
.tkpop.go {
  animation: tkpp 1.7s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
@keyframes tkpp {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  14% {
    opacity: 1;
    transform: scale(1.08);
  }
  24%,
  80% {
    opacity: 1;
    transform: none;
  }
  100% {
    opacity: 0;
    transform: translateY(-0.4em);
  }
}
@media (prefers-reduced-motion: reduce) {
  .tkcard.hit,
  .tkwd svg path {
    animation: none;
  }
  .tkpop.go {
    animation: tkpr 1.7s both;
  }
  @keyframes tkpr {
    0%,
    80% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
}
.tkwait .player-row p {
  display: flex;
  gap: 4px;
  margin: 0 0 0 auto;
}
.tkwait .player-row p i {
  width: 18px;
  height: 9px;
  border-radius: 5px;
  background: var(--pc);
}
.tkwait .player-row p i.x {
  background: #d7dae6;
}
.tkmapn {
  position: absolute;
  left: 24px;
  bottom: 24px;
  font: 800 22px system-ui;
  color: rgba(255, 255, 255, 0.7);
}
.tkprev {
  width: 760px;
  height: 428px;
  border-radius: 24px;
  margin-bottom: 1.6rem;
  box-shadow: 0 14px 50px rgba(0, 0, 0, 0.45);
}
.tkc {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  user-select: none;
  -webkit-user-select: none;
}
.tkhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.tkhead b {
  font: 900 22px system-ui;
}
.tkhead .tkclk {
  font: 900 20px system-ui;
  min-width: 46px;
  text-align: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(127, 127, 127, 0.18);
}
.tkhead .tkclk.low {
  background: #e5352b;
  color: #fff;
}
.tkinfo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  font: 800 14px system-ui;
}
.tkinfo .tkres {
  font-style: normal;
  font-weight: 900;
}
.tkwait .tkdot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
}
.tkwait .tkres {
  font-style: normal;
  font:
    600 19px Fredoka,
    system-ui;
  padding: 6px 16px;
  border-radius: 999px;
  background: rgba(127, 127, 127, 0.15);
}
.tkdial {
  flex: 1;
  min-height: 150px;
  position: relative;
  touch-action: none;
  border-radius: 22px;
  background: linear-gradient(180deg, #3a9be6, #cfeafb 85%, #3c7a2b 85%);
}
.tkdial canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.tkpow {
  display: flex;
  align-items: center;
  gap: 10px;
}
.tkpow button {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  border: 0;
  font: 900 30px system-ui;
  background: #fff;
  color: #2a2d3a;
  box-shadow: 0 4px 0 #e3c3d2;
  touch-action: none;
}
.tkpow button:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #e3c3d2;
}
.tkdial {
  overflow: hidden;
}
.tkpow input {
  flex: 1;
  min-width: 0;
  height: 44px;
  margin: 0;
  -webkit-appearance: none;
  appearance: none;
  background: none;
}
.tkpow input::-webkit-slider-runnable-track {
  height: 16px;
  border-radius: 9px;
  border: 2px solid #fff;
  box-shadow: 0 1px 4px rgba(90, 10, 55, 0.28);
  background:
    linear-gradient(90deg, #ff9cc6, #c2337a) 0 / var(--v, 50%) 100% no-repeat,
    #ebd3df;
}
.tkpow input::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 34px;
  height: 34px;
  margin-top: -11px;
  border-radius: 50%;
  background: #fff;
  border: 7px solid #f2559a;
  box-shadow: 0 3px 7px rgba(90, 10, 55, 0.4);
}
.tkpow input::-moz-range-track {
  box-sizing: border-box;
  height: 16px;
  border-radius: 9px;
  border: 2px solid #fff;
  box-shadow: 0 1px 4px rgba(90, 10, 55, 0.28);
  background: #ebd3df;
}
.tkpow input::-moz-range-progress {
  height: 12px;
  border-radius: 9px;
  background: linear-gradient(90deg, #ff9cc6, #c2337a);
}
.tkpow input::-moz-range-thumb {
  box-sizing: border-box;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #fff;
  border: 7px solid #f2559a;
}
.tkpw {
  font: 900 18px system-ui;
  text-align: center;
}
.tkfire {
  height: 76px;
  border: 0;
  border-radius: 20px;
  font: 900 34px system-ui;
  color: #fff;
  background: var(--tkc);
  box-shadow: 0 6px 0 var(--tkd);
  touch-action: none;
}
.tkfire:active,
.tkfire.dn {
  transform: translateY(4px);
  box-shadow: 0 2px 0 var(--tkd);
}
.tkfire:disabled {
  opacity: 0.5;
}
.tkpick {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.tkpick .btn {
  flex: 1;
  min-width: 30%;
  padding: 10px 6px;
}
.tkpick.k4 .btn {
  min-width: 20%;
  font-size: 14px;
}
`);
// Tanks: the picture, and where the camera is
/* draw one frame of the battlefield into a canvas, filling its whole width */
function frame(cv, S, now) {
  const r = cv.getBoundingClientRect(),
    dpr = Math.min(2, devicePixelRatio || 1);
  if (!r.width || !r.height) return null;
  if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) {
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
  }
  const k = r.height / (L.onePhone ? VH : 78); // the names are bigger on a big screen
  S.H = VH;
  S.ext = Math.max(0, (r.width / k - 100) / 2);
  const c = cv.getContext('2d'),
    cam = S.cam;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, cv.width, cv.height);
  if (cam) {
    const seen = r.height / k,
      halfW = (50 + S.ext) / cam.z,
      halfH = seen / 2 / cam.z,
      x = Math.max(halfW - S.ext, Math.min(100 + S.ext - halfW, cam.x)),
      y = Math.max(halfH, Math.min(seen - halfH, cam.y)),
      q = k * dpr * cam.z;
    c.setTransform(q, 0, 0, q, (halfW - x) * q, (halfH - y) * q);
  } else c.setTransform(k * dpr, 0, 0, k * dpr, S.ext * k * dpr, 0);
  X().D.draw(c, S, now);
  if (cam) aimDots(c, S, VH, false);
  return { k, ext: S.ext, w: r.width, h: r.height };
}
/* big screen: a little closer than the whole field, and right up to where the shell comes down */
const REST = { x: 50, y: 0, z: 1.1 };
function moveCamera(S, dt, now) {
  const T = X(),
    g = S.g,
    M = T.mapOf(g),
    P = S.play,
    cam = S.cam || (S.cam = { ...REST });
  let to = REST;
  if (!calm && P && P.imps[0]) {
    const [x, y] = P.imps[0],
      left = P.shots[0].length * T.TK.DT * 2 - (now - P.t0) / 1000;
    if (left < 0.4 && x > -S.ext && x < 100 + S.ext) to = { x, y: VH - y - 6, z: 1.7 };
  } else if (!calm && g.status === 'done' && g.winner !== 'tie')
    to = { x: M.X[g.winner], y: VH - M.ground(M.X[g.winner]) - 8, z: 1.7 };
  const f = 1 - Math.exp(-dt * (to.z > REST.z ? 7 : 4));
  for (const q of ['x', 'y', 'z']) cam[q] += (to[q] - cam[q]) * f;
}

// Tanks: the line of dots
/* where the barrel points, and how hard: a longer row of dots is a harder shot */
function aimDots(c, S, H, mine, px) {
  const g = S.g;
  if (g.status !== 'active' || S.play || !S.tvAim) return;
  const s = g.turn,
    M = X().mapOf(g),
    { ang, pow } = S.tvAim,
    a = (ang * Math.PI) / 180,
    x = M.X[s],
    y = H - M.ground(x) - 4.6,
    n = Math.round(4 + (pow / 100) * 11),
    big = !px, // the big screen
    room = big ? (y - 12.5) / Math.max(0.05, Math.sin(a)) - 12.4 : Infinity, // up to the cards along the top
    gap = Math.min(3.3, Math.max(room, 6) / n);
  c.fillStyle = '#fff';
  for (let i = 0; i < n; i++) {
    const d = 10 + i * gap;
    c.globalAlpha = (mine || big ? 1 : 0.55) * (1 - (i / n) * 0.5);
    c.beginPath();
    c.arc(x + Math.cos(a) * d, y - Math.sin(a) * d, 0.95 - i * 0.04, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
  if (!mine && !big) return;
  const r = big ? 2.9 : (innerWidth >= 600 ? 24 : 15) * px,
    d = 10 + n * gap + (big ? 2.4 : 1.6),
    ax = x + Math.cos(a) * d,
    ay = y - Math.sin(a) * d;
  c.fillStyle = COL[s][0];
  c.strokeStyle = '#fff';
  c.lineWidth = big ? 0.5 : 3 * px;
  c.beginPath();
  c.arc(ax, ay, r * 1.25, 0, 7);
  c.fill();
  c.stroke();
  c.fillStyle = '#fff';
  c.font = `600 ${r * 1.07}px Fredoka,system-ui`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(Math.round(ang > 90 ? 180 - ang : ang) + '°', ax + 0.4, ay + 0.2);
  if (big) {
    const side = Math.cos(a) < 0 ? 1 : -1,
      word = 'Power ' + Math.round(pow);
    c.font = '600 3.4px Fredoka,system-ui';
    c.textAlign = side < 0 ? 'right' : 'left';
    c.lineWidth = 0.9;
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(42,45,58,.75)';
    c.strokeText(word, x + side * 9, y - 1);
    c.fillText(word, x + side * 9, y - 1);
  }
}
function previewG(p) {
  const map = p.phase === 'ready' ? p.mapR : p.map === 'random' ? 'tower' : p.map,
    tod = p.phase === 'ready' ? p.todR : p.tod === 'random' ? 'day' : p.tod;
  return {
    id: 'prev',
    seed: p.seed || 424242,
    map,
    tod,
    hp: { p1: 3, p2: 3 },
    n: 0,
    turn: p.first || 'p1',
    status: 'active',
    shot: null,
    br: [],
    gh: {},
    tT: Date.now(),
  };
}
function preview(cv, p) {
  if (!cv || !X()) return;
  const g = previewG(p),
    sig = g.map + g.tod + g.seed;
  if (!cv.tankScene || cv.drawnKey !== sig) {
    cv.drawnKey = sig;
    cv.tankScene = { g, tv: 1 };
    X().D.init(cv.tankScene, g);
  }
  if (cv.frameRequest) return;
  const loop = now => {
    if (!cv.isConnected) {
      cv.frameRequest = 0;
      return;
    }
    X().D.step(cv.tankScene, 1 / 60);
    frame(cv, cv.tankScene, now);
    cv.frameRequest = requestAnimationFrame(loop);
  };
  cv.frameRequest = requestAnimationFrame(loop);
}

// Tanks: a new game, a shot and what it hits
const say = (text, mood) => {
  attempt(() => L.g('say', { text, mood: mood || 'happy' }));
};
function sendRound(fly) {
  if (!G) return;
  const g = G.g;
  L.g('g', {
    g,
    fly: fly ? 1 : 0,
    dl: fly || g.status !== 'active' ? 0 : sNow() + (X().TK.CLOCK * 1000 - (Date.now() - (g.tT || Date.now()))),
  });
}
function newGame(S) {
  const p = S.pub,
    T = X();
  let g = p.g && p.g.id === p.gid ? JSON.parse(JSON.stringify(p.g)) : null;
  if (!g) {
    g = T.newTankGame(p.first || 'p1');
    Object.assign(g, {
      id: p.gid,
      seed: p.seed || g.seed,
      map: p.mapR || g.map,
      tod: p.todR || 'day',
      status: 'active',
      tT: Date.now(),
    });
  } else g.tT = Date.now(); // a reloaded TV gives the shooter a fresh clock
  const St = { g, tv: 1, tvAim: p.aim && p.aim.s === g.turn ? { ang: p.aim.ang, pow: p.aim.pow } : null };
  T.D.init(St, g);
  attempt(() => {
    if (L.ac) window.soundContext = L.ac();
  });
  G = {
    gid: p.gid,
    g,
    S: St,
    last: {},
    st: { p1: { n: 0, hit: 0 }, p2: { n: 0, hit: 0 } },
    wait: null,
    ended: false,
    last0: performance.now(),
  };
  sendRound(0);
  return G;
}
function fire(by, ang, pow) {
  const T = X(),
    g = G.g,
    S = G.S;
  if (!g || g.status !== 'active' || g.turn !== by || S.play || G.wait) return;
  const pre = { ...g },
    { r, patch } = T.applyShot(g, by, ang, pow),
    ng = { ...g, ...patch };
  G.last[by] = { ang, pow };
  G.st[by].n++;
  const o = by === 'p1' ? 'p2' : 'p1';
  if (r.dmg[o]) G.st[by].hit++;
  S.play = {
    k: patch.shot.k,
    by,
    shots: r.shots,
    dmg: r.dmg,
    imps: r.imps,
    hitObs: r.hitObs,
    t0: performance.now(),
    pre,
  };
  S.seenK = patch.shot.k;
  G.g = S.g = ng;
  S.tvAim = null;
  G.wait = { k: patch.shot.k, r, by };
  sendRound(1);
}
/* after the shell lands: the next turn starts (or the game ends) */
function landed() {
  const w = G.wait,
    g = G.g,
    n = names(L.state);
  tpLanded(w);
  G.wait = null;
  const o = w.by === 'p1' ? 'p2' : 'p1',
    T = X();
  if (g.status === 'active') {
    g.tT = Date.now();
    sendRound(0);
    if (w.r.dmg[o])
      say(T.healthOf(g, o) === 1 ? `Direct hit! ${n[o]} has one hit left.` : `Direct hit on ${n[o]}!`, 'cheer');
    return;
  }
  if (G.ended) return;
  G.ended = true;
  sendRound(0);
  const win = g.winner;
  say(win === 'tie' ? 'Both tanks down. It is a tie!' : `${n[win]} won! Boom.`, 'cheer');
  setTimeout(() => {
    const hl = ['p1', 'p2'].map(s => ({ s, t: 'Hits', v: `${G.st[s].hit} of ${G.st[s].n} shots` }));
    L.g('end', {
      winner: win,
      summary:
        (win === 'tie'
          ? `A tie, ${G.st.p1.hit} hits each`
          : `${n[win]} wins ${G.st[win].hit} hits to ${G.st[win === 'p1' ? 'p2' : 'p1'].hit}`) +
        ` on ${T.TK_MAPN[g.map] || 'the battlefield'}.`,
      hl,
    }); // sum
  }, 3200);
}

// Tanks: names, health and wind
const windArrow = w =>
  `<svg viewBox="0 0 ${18 + w * 3} 16"><path d="M2 8H${14 + w * 3}M${9 + w * 3} 2.5L${15.5 + w * 3} 8L${9 + w * 3} 13.5" stroke="#2B74C4" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
function overlay(el, S, F) {
  const g = G.g,
    n = names(S),
    T = X(),
    P = G.S.play;
  const tb = el.querySelector('.tkturn'),
    mp = el.querySelector('.tkmapn');
  if (F) {
    const size = F.k * 1.55 + 'px';
    for (const [q, by] of [
      ['.tkh', 1],
      ['.tkpop', 6.5],
    ]) {
      const e = el.querySelector(q),
        v = `calc(${size} * ${by})`;
      if (e.fittedSize !== v) e.style.fontSize = e.fittedSize = v;
    }
  }
  for (const [q, s] of [
    ['.tkcard.a', 'p1'],
    ['.tkcard.b', 'p2'],
  ]) {
    const card = el.querySelector(q),
      h = `${L.av(s)}<div><b>${esc(n[s])}</b><p>${tpPips(S, s)}</p></div>`;
    if (card.drawnHtml !== h) {
      card.drawnHtml = h;
      card.style.setProperty('--pc', COL[s][0]);
      card.innerHTML = h;
    }
    card.classList.toggle('t', g.status === 'active' && g.turn === s && !P);
  }
  const wind = X().windOf(P ? P.pre : g),
    hard = Math.abs(wind),
    we = el.querySelector('.tkwd'),
    wh = `<b>${wind ? 'Wind ' + hard : 'No wind'}</b>${wind ? windArrow(hard) : ''}`;
  if (we.drawnHtml !== wh) {
    we.drawnHtml = wh;
    we.style.setProperty('--w', hard);
    we.classList.toggle('l', wind < 0);
    we.innerHTML = wh;
  }
  const mn = T.TK_MAPN[g.map] || '';
  if (mp.textContent !== mn) mp.textContent = mn;
  const show = g.status === 'active' && !P && !G.wait;
  tb.style.opacity = show ? 1 : 0;
  if (show) {
    const left = Math.max(0, Math.ceil(T.D.clockLeft(G.S, g))),
      who = n[g.turn],
      h = `<span>${esc(String(who))}'s shot</span><i class="${left <= 5 ? 'low' : ''}">${left}s</i>`;
    if (tb.drawnHtml !== h) {
      tb.drawnHtml = h;
      tb.innerHTML = h;
      tb.style.background = COL[g.turn][0] + 'E6';
    }
  }
}

// Tanks: how the computer aims
/*
 * the computer aims for real: tries angles and powers with the real shell flight (a few per frame),
 * then a bit of hand wobble that shrinks as it finds the range
 */
function botAim(g) {
  const B = G.bot || (G.bot = { n: {} }),
    T = X(),
    me = g.turn,
    o = me === 'p1' ? 'p2' : 'p1',
    key = g.n + ':' + me;
  if (B.key !== key) {
    const M = T.mapOf(g),
      tx = M.X[o],
      face = tx > M.X[me],
      L0 = [];
    // flat shots first on both sides: the first hit found is kept, and a steep one easily comes back down on the shooter
    for (let a = 8; a <= 88; a += 2) for (let p = 6; p <= 100; p += 3) L0.push([face ? a : 180 - a, p]);
    Object.assign(B, {
      key,
      L: L0,
      i: 0,
      best: null,
      bv: 1e9,
      t0: Date.now(),
      wait: 1900 + Math.random() * 1500,
      tx,
      face,
      M,
      go: null,
    });
  }
  for (let k = 0; k < 45 && B.i < B.L.length; k++, B.i++) {
    const [a, p] = B.L[B.i];
    let r;
    try {
      r = T.fireShot(g, me, a, p);
    } catch (_) {
      continue;
    }
    if (r.dmg[me]) continue;
    const im = r.imps[0],
      v = r.dmg[o] ? -1 : im ? Math.abs(im[0] - B.tx) + Math.max(0, im[1] - B.M.ground(B.tx)) * 0.5 : 1e3;
    if (v < B.bv) {
      B.bv = v;
      B.best = [a, p];
    }
  }
  if (B.i < B.L.length) return;
  if (!B.go) {
    const lv = (L.state.pub || {}).lv,
      k = { easy: [10, 13, 0.17], hard: [4, 6, 0.4] }[lv] || [7, 10, 0.25],
      n = (B.n[me] = (B.n[me] || 0) + 1),
      sh = Math.max(0.15, 1 - k[2] * (n - 1)),
      gs = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(6.2832 * Math.random()),
      b = B.best || [B.face ? 45 : 135, 55];
    const w = G.last[me] || { ang: B.face ? 55 : 125, pow: 50 };
    B.from = w;
    // a shaky hand may miss, but the computer does not shoot itself
    for (let tries = 0; tries < 8; tries++) {
      B.go = {
        ang: Math.round(Math.max(0, Math.min(180, b[0] + gs() * k[0] * sh))),
        pow: Math.round(Math.max(0, Math.min(100, b[1] + gs() * k[1] * sh))),
      };
      if (!T.fireShot(g, me, B.go.ang, B.go.pow).dmg[me]) break;
    }
  }
  const u = Math.min(1, (Date.now() - B.t0) / B.wait),
    e = u * u * (3 - 2 * u);
  G.S.tvAim = { ang: B.from.ang + (B.go.ang - B.from.ang) * e, pow: B.from.pow + (B.go.pow - B.from.pow) * e };
  if (Date.now() - B.t0 > B.wait + 350) fire(me, B.go.ang, B.go.pow);
}

// Tanks: one frame
function tick(el, cv, now) {
  const st = L.state;
  if (!G || !st || !st.pub || st.pub.gid !== G.gid || !cv.isConnected) {
    G && (G.raf = 0);
    return;
  }
  const S = G.S,
    dt = Math.min(0.05, (now - G.last0) / 1000);
  G.last0 = now;
  X().D.step(S, dt);
  if (G.wait && !S.play) landed();
  const g = G.g;
  if (g.status === 'active' && !S.play && !G.wait) {
    // shot clock: out of time fires the last aim
    const sb = (st.seats || {})[g.turn];
    if (sb && sb.bot) botAim(g);
    const left = G.wait ? null : X().D.clockLeft(S, g);
    if (left != null && left <= 0) {
      const a = S.tvAim || G.last[g.turn] || { ang: g.turn === 'p1' ? 55 : 125, pow: 50 };
      fire(g.turn, a.ang, a.pow);
    }
  }
  if (!TP.el) {
    S.nohud = 1;
    S.tkS = 1.9;
    S.drv = tpDrv;
    moveCamera(S, dt, now);
    const F = frame(cv, S, now);
    overlay(el, st, F);
  }
  G.raf = requestAnimationFrame(t => tick(el, cv, t));
}

// Tanks: one phone: when its page shows and when it goes
/*
 * one phone held upright: one tall battlefield instead of a small picture plus a second scene. Drag
 * on it to aim, both characters ride in their tanks, the camera moves in where the shell lands.
 * Rules untouched, only the picture.
 */
const TP = { el: null, raf: 0, cam: { x: 50, y: 200, z: 1.12 }, aim: null, pv: null, im: {}, mood: {}, n: -1 };
const tpOK = S => {
  try {
    const p = S.pub,
      o = L.seat === 'p1' ? 'p2' : 'p1';
    return (
      !window.plainTables &&
      !!window.TV3D_CFG &&
      !!X() &&
      !/\/tv/.test(location.pathname) &&
      innerHeight > innerWidth * 1.15 &&
      !!((S.seats || {})[o] || {}).bot &&
      (p.phase === 'ready' ||
        p.phase === 'play' ||
        (p.phase === 'end' && !!TP.el && (!p.over || Date.now() - p.over.at < 1700)))
    );
  } catch (_) {
    return false;
  }
};
function tpOff() {
  if (!TP.el) return;
  document.documentElement.classList.remove('hyxon', 'tkpon');
  cancelAnimationFrame(TP.raf);
  TP.raf = 0;
  clearInterval(TP.iv);
  clearInterval(TP.rep);
  attempt(() => TP.el.remove());
  TP.el = null;
  if (G) {
    G.S.nohud = 0;
    G.S.drv = G.S.bg = null;
    G.S.tkS = 0;
  }
}
const tpD = () =>
  Math.round(innerWidth >= 600 ? Math.min(230, innerHeight * 0.2) : Math.max(150, Math.min(196, innerHeight * 0.225)));

// Tanks: one phone: faces, sky and tanks
/* where the head is in a standing picture: its middle, its top and how wide it gets */
function headBox(im, w, h) {
  const k = 100 / w,
    H = Math.round(h * k),
    cv = document.createElement('canvas');
  cv.width = 100;
  cv.height = H;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.drawImage(im, 0, 0, 100, H);
  const px = c.getImageData(0, 0, 100, H).data,
    solid = (x, y) => px[(y * 100 + x) * 4 + 3] > 60;
  let top = 0,
    x0 = 100,
    x1 = 0;
  while (top < H && !Array.from({ length: 100 }, (_, x) => solid(x, top)).some(Boolean)) top++;
  for (let y = top; y < top + (H - top) * 0.28; y++)
    for (let x = 0; x < 100; x++)
      if (solid(x, y)) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
      }
  return { x: (x0 + x1) / 2 / k, y: top / k, wide: (x1 - x0) / k };
}
/* the characters: head and shoulders in the hatch, kept as small ready pictures */
function tpFace(s) {
  const m = TP.mood[s] || 'happy',
    k = s + m;
  if (TP.im[k]) return TP.im[k].c || (TP.im[s] && TP.im[s].c);
  const o = (TP.im[k] = { c: null }),
    q = /(?:src|href)="([^"]+)"/.exec(L.fig(s, m) || '');
  if (!q) {
    delete TP.im[k];
    if (!TP.t9 || Date.now() - TP.t9 > 400) TP.t9 = Date.now();
    return TP.im[s] && TP.im[s].c;
  }
  const i = new Image();
  i.onload = () => {
    const w = i.naturalWidth,
      h = i.naturalHeight,
      c = document.createElement('canvas'),
      W = 150;
    c.width = W;
    c.height = Math.round(W * 1.2);
    const { x, y, wide } = headBox(i, w, h),
      sw = wide * 1.12;
    c.getContext('2d').drawImage(i, x - sw / 2, y - sw * 0.03, sw, sw * 1.2, 0, 0, W, c.height);
    o.c = c;
    TP.im[s] = o;
  };
  i.src = q[1].replace(/&amp;/g, '&');
  return TP.im[s] && TP.im[s].c;
}
const tpDrv = (c, p, tm, toFoe) => {
  const im = tpFace(p);
  if (!im) return;
  const w = 7.6,
    h = w * 1.2,
    b = calm ? 0 : Math.sin(tm / 420 + (p === 'p1' ? 0 : 2)) * 0.1;
  // a little back from the barrel, so it never crosses the face (on one phone the tanks stand too near the edge for that)
  c.drawImage(im, -w / 2 - toFoe * (TP.el ? 0.4 : 1.5), -3.3 - h + b, w, h);
};
/* far hills and a line of trees, so the tall sky has a horizon */
function tpBg(c, o) {
  const { N, SS, XL, XR, Y, M } = o,
    hi = Math.max(M.ground(M.X.p1), M.ground(M.X.p2)),
    sd = 7;
  const hill = (col, base, h, f, ph) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(XL - 1, Y(0));
    for (let x = XL - 1; x <= XR + 1; x += 1.5)
      c.lineTo(x, Y(base + h * (0.55 + 0.45 * Math.sin(x * f + ph)) + h * 0.16 * Math.sin(x * f * 3.1 + ph * 2)));
    c.lineTo(XR + 1, Y(0));
    c.fill();
  };
  hill(N ? '#1A2460' : SS ? '#A4527F' : '#9CD0EA', hi, 17, 0.062, 1.1 + sd);
  hill(N ? '#141C4C' : SS ? '#7E3F6C' : '#7DBFA8', hi - 3, 12, 0.09, 3.7);
  c.fillStyle = N ? '#0E1738' : SS ? '#5E3156' : '#5FA583';
  for (let i = 0; i < 27; i++) {
    const h1 = Math.abs(Math.sin(i * 91.7 + 4) * 437.5) % 1,
      x = XL + ((i + h1 * 0.8) * (XR - XL)) / 26,
      b = Y(hi - 4 + 5 * Math.sin(x * 0.09 + 3.7)),
      h = 5 + h1 * 4;
    c.beginPath();
    if (i % 3) {
      c.moveTo(x, b - h);
      c.lineTo(x + 2, b + 3);
      c.lineTo(x - 2, b + 3);
    } else {
      c.moveTo(x + 2.4, b - h * 0.55);
      c.arc(x, b - h * 0.55, 2.4, 0, 7);
      c.rect(x - 0.4, b - h * 0.5, 0.8, h);
    }
    c.fill();
  }
}
const tpSt = () => {
  const S = L.state,
    p = S && S.pub;
  if (!p) return null;
  if (G && G.gid === p.gid) return G.S;
  const g = previewG(p),
    sig = p.gid + g.map + g.tod;
  if (!TP.pv || TP.sig !== sig) {
    TP.sig = sig;
    TP.pv = { g, tv: 1 };
    X().D.init(TP.pv, g);
  }
  return TP.pv;
};

// Tanks: one phone: what a shot does
function tpPop(t, cls) {
  const e = TP.el && TP.el.querySelector('.tkqpop');
  if (!e) return;
  e.className = 'tkqpop ' + (cls || '');
  e.textContent = t;
  void e.offsetWidth;
  e.classList.add('go');
}
/* what the last shot did, in words that help the next one */
function tpLanded(w) {
  if (!TP.el) return tvLanded(w);
  const g = G.g,
    T = X(),
    o = w.by === 'p1' ? 'p2' : 'p1',
    M = T.mapOf(g),
    im = w.r.imps[0],
    mine = w.by === L.seat;
  if (w.r.dmg[o]) {
    TP.mood[w.by] = 'cheer';
    TP.mood[o] = 'pout';
    tpPop(mine ? 'Direct hit!' : 'Ouch!', mine ? '' : 'b');
    hap(mine ? [25, 30, 25] : [60, 40, 120]);
  } else if (w.r.dmg[w.by]) {
    TP.mood[w.by] = 'pout';
    tpPop('Oops!', 'b');
  } else if (mine) {
    const d = im ? (im[0] - M.X[o]) * Math.sign(M.X[o] - M.X[w.by]) : 99;
    tpPop(w.r.hitObs ? 'Blocked!' : Math.abs(d) < 11 ? 'So close!' : d > 0 ? 'Too far' : 'Too short', 'b s');
  } else tpPop('Missed you!', 's');
  TP.mt = G.g.status === 'active' ? performance.now() + 2600 : 0;
  TP.lt = performance.now();
}
/* the big screen talks to the room, so it names nobody's phone */
function tvLanded(w) {
  const el = document.querySelector('.tkpop');
  if (!el) return;
  const g = G.g,
    o = w.by === 'p1' ? 'p2' : 'p1',
    M = X().mapOf(g),
    at = w.r.imps[0],
    far = at ? (at[0] - M.X[o]) * Math.sign(M.X[o] - M.X[w.by]) : 99;
  let word = Math.abs(far) < 11 ? 'So close!' : far > 0 ? 'Too far' : 'Too short',
    good = false;
  if (w.r.dmg[o]) {
    word = g.status === 'active' ? 'Direct hit!' : 'Boom!';
    good = true;
    TP.mood[w.by] = 'cheer';
    TP.mood[o] = 'pout';
    const card = document.querySelector('.tkcard.' + (o === 'p1' ? 'a' : 'b'));
    if (card) {
      card.classList.remove('hit');
      void card.offsetWidth;
      card.classList.add('hit');
    }
  } else if (w.r.dmg[w.by]) {
    word = 'Oops!';
    TP.mood[w.by] = 'pout';
  } else if (w.r.hitObs) word = 'Blocked!';
  el.className = 'tkpop' + (good ? '' : ' d');
  el.textContent = word;
  void el.offsetWidth;
  el.classList.add('go');
  if (g.status === 'active')
    G.moodT = setTimeout(() => {
      TP.mood = {};
    }, 2600);
}

// Tanks: one phone: one frame, and the score
function tpLoop(now) {
  const el = TP.el;
  if (!el) {
    TP.raf = 0;
    return;
  }
  TP.raf = requestAnimationFrame(tpLoop);
  const S = tpSt();
  if (!S) return;
  const cv = TP.cv,
    w = innerWidth,
    h = innerHeight - tpD() + Math.round(w * 0.336 - 44),
    D = Math.min(2, devicePixelRatio || 1),
    k = w / 100,
    dt = Math.min(0.05, (now - (TP.last || now)) / 1000);
  TP.last = now;
  if (cv.width !== Math.round(w * D) || cv.height !== Math.round(h * D)) {
    cv.width = Math.round(w * D);
    cv.height = Math.round(h * D);
    cv.style.height = h + 'px';
  }
  if (S !== G?.S) X().D.step(S, dt);
  if (TP.mt && now > TP.mt) {
    TP.mt = 0;
    TP.mood = {};
  }
  const H = h / k,
    T = X(),
    g = S.g,
    M = T.mapOf(g),
    P = S.play;
  S.H = H;
  S.ext = 3;
  S.nohud = 1;
  S.tkS = 1.75;
  S.drv = tpDrv;
  S.bg = tpBg;
  S.sky = Math.max(12, (w >= 600 ? 190 : 150) / k - 22 + 6);
  if (!S.skd) {
    S.skd = 1;
    (S.birds || []).forEach(b => (b.y += S.sky));
    S.clouds = [
      [8, 0, 1],
      [62, 14, 1.3],
      [30, 32, 0.9],
      [92, 44, 1.1],
    ].map(q => ({ x: q[0], y: S.sky + 22 + q[1] * Math.min(1, (H - 90) / 70), s: q[2] }));
  }
  /* camera: moves in where the shell comes down */
  const C = TP.cam;
  let tx = 50,
    ty = H / 2,
    tz = 1.12,
    tz0 = tz;
  ty = H;
  if (!calm && P && P.imps[0]) {
    const e = (now - P.t0) / 1000,
      dur = P.shots[0].length * T.TK.DT * 2,
      im = P.imps[0];
    if (e > dur - 0.4 && im[0] > -4 && im[0] < 104) {
      tz = 1.6;
      tx = im[0];
      ty = H - im[1] - 6;
    }
  } else if (!calm && g.status === 'done' && g.winner !== 'tie') {
    const q = M.X[g.winner];
    tz = 1.5;
    tx = q;
    ty = H - M.ground(q) - 8;
  }
  const f = 1 - Math.exp(-dt * (tz > tz0 ? 7 : 4));
  C.z += (tz - C.z) * f;
  C.x += (tx - C.x) * f;
  C.y += (ty - C.y) * f;
  const z = C.z,
    cx = Math.max(50 / z, Math.min(100 - 50 / z, C.x)),
    cy = Math.max(H / 2 / z, Math.min(H - H / 2 / z, C.y));
  const c = cv.getContext('2d'),
    q = k * D * z;
  c.setTransform(q, 0, 0, q, (50 - cx * z) * k * D, (H / 2 - cy * z) * k * D);
  TP.map = { k, H, z, cx, cy };
  T.D.draw(c, S, now);
  if (S === G?.S) aimDots(c, S, H, g.turn === L.seat, 1 / k);
}
const tpPips = (S, s) => {
  const h = G ? X().healthOf(G.S.play && !G.S.play.boom ? G.S.play.pre : G.g, s) : 3;
  return [0, 1, 2].map(i => `<i${i < h ? '' : ' class="x"'}></i>`).join('');
};
function tpHud(S) {
  const el = TP.el,
    p = S.pub,
    me = L.seat,
    o = me === 'p1' ? 'p2' : 'p1',
    n = names(S),
    T = X(),
    live = G && G.gid === p.gid,
    g = live ? G.g : null,
    fly = live && (G.S.play || G.wait),
    my = !!g && g.status === 'active' && g.turn === me && !fly,
    tn = g ? g.turn : p.first;
  const set = (q, h) => {
    const e = el.querySelector(q);
    if (e.htmlNow !== h) {
      e.htmlNow = h;
      e.innerHTML = h;
    }
    return e;
  };
  const left = g && !fly && g.status === 'active' ? Math.max(0, Math.ceil(T.D.clockLeft(G.S, g))) : null,
    left1 = left == null ? '' : left;
  for (const [q, s] of [
    ['.tkqc.a', me],
    ['.tkqc.b', o],
  ]) {
    const e = el.querySelector(q);
    e.classList.toggle('t', tn === s);
    if (!e.hasListener) {
      e.hasListener = 1;
      e.style.setProperty('--pc', COL[s][0]);
      e.innerHTML = `${L.av(s)}<div><b>${esc(n[s])}</b><p></p></div>`;
    }
    const h = tpPips(S, s),
      b = e.querySelector('p');
    if (b.htmlNow !== h) {
      b.htmlNow = h;
      b.innerHTML = h;
    }
  }
  const ck = set('.tkqclk', String(left1));
  ck.style.visibility = left == null ? 'hidden' : '';
  ck.classList.toggle('hot', left != null && left <= 5);
  if (my && left <= 5 && TP.tk !== left) {
    TP.tk = left;
    hap(8);
  }
  const pre = live && G.S.play ? G.S.play.pre : g,
    w = pre ? T.windOf(pre) : 0,
    wv = Math.abs(w),
    we = el.querySelector('.tkqw');
  we.style.setProperty('--w', wv);
  we.classList.toggle('l', w < 0);
  we.style.display = pre ? '' : 'none';
  set('.tkqw', w ? `Wind ${wv}${windArrow(wv)}` : 'No wind');
  const msg = !g
    ? p.first === me
      ? 'You shoot first'
      : `${esc(n[p.first])} shoots first`
    : g.status !== 'active'
      ? ''
      : fly
        ? ''
        : my
          ? TP.used
            ? 'Your shot'
            : 'Your shot. Drag to aim'
          : `${esc(n[g.turn])} is aiming`;
  const m = set('.tkqm', msg);
  m.classList.toggle('me', my);
  el.querySelector('.tkqd').classList.toggle('w', !my);
  el.classList.toggle('night', (g || tpSt().g).tod === 'night');
  el.classList.toggle('sunset', (g || tpSt().g).tod === 'sunset');
  if (my && TP.n !== g.n) {
    TP.n = g.n;
    TP.fired = 0;
    TP.lk = 0;
    if (!TP.aim) {
      let A = Saved.json('tk-aim-' + me, null);
      TP.aim = { ang: A && A.ang >= 0 ? A.ang : me === 'p1' ? 55 : 125, pow: A && A.pow >= 0 ? A.pow : 50 };
    }
    G.S.tvAim = { ...TP.aim };
    tpPow();
    hap(12);
  }
}

// Tanks: one phone: aim and fire
const tpPow = () => {
  const r = TP.el.querySelector('.tkqr input'),
    v = TP.aim ? TP.aim.pow : 50;
  r.value = v;
  r.style.setProperty('--v', v + '%');
  TP.el.querySelector('.tkqr label span').textContent = 'Power ' + v;
};
const tpMy = () =>
  !!(G && G.g.status === 'active' && G.g.turn === L.seat && !G.S.play && !G.wait && TP.aim && !TP.fired);
function tpSend(force) {
  if (!tpMy()) return;
  G.S.tvAim = { ...TP.aim };
  const t = performance.now();
  if (!force && t - (TP.sa || 0) < 120) {
    if (!TP.pd)
      TP.pd = setTimeout(() => {
        TP.pd = 0;
        if (TP.el) tpSend(1);
      }, 130);
    return;
  }
  TP.sa = t;
  L.g('aim', { ang: TP.aim.ang, pow: TP.aim.pow });
  Saved.set('tk-aim-' + L.seat, JSON.stringify(TP.aim));
}

addStyles(`
/* Tanks: one phone: how its page looks */
html.tkpon #tvwrap,
html.tkpon #gm,
html.tkpon #bighint,
html.tkpon #impfx {
  visibility: hidden !important;
}
#tkx {
  position: fixed;
  inset: 0;
  z-index: 45;
  overflow: hidden;
  overflow: clip;
  -webkit-user-select: none;
  user-select: none;
  touch-action: none;
  font-family: 'Lavi Display', Fredoka, system-ui, sans-serif;
  color: #2a2d3a;
  background: #3a9be6;
}
#tkx * {
  box-sizing: border-box;
}
#tkx.night {
  background: #0c1440;
}
#tkx.sunset {
  background: #3a2a6e;
}
#tkx > canvas {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  display: block;
  touch-action: none;
}
.tkqhud {
  position: absolute;
  left: 62px;
  right: 10px;
  top: calc(9px + env(safe-area-inset-top, 0px));
  z-index: 4;
  display: flex;
  gap: 6px;
}
.tkqc {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  height: 46px;
  padding: 0 8px 0 5px;
  border-radius: 16px;
  background: #fff;
  box-shadow:
    inset 0 0 0 2px #e3e6f0,
    0 3px 8px rgba(20, 50, 110, 0.2);
  transition: opacity 0.25s;
}
.tkqc.t {
  box-shadow:
    inset 0 0 0 3px var(--pc),
    0 3px 10px rgba(20, 50, 110, 0.28);
}
:root .tkqc .av {
  width: 34px !important;
  height: 34px !important;
  flex: none;
  border-radius: 50%;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 0 0 2px var(--pc);
  border: 0 !important;
  display: grid;
}
:root .tkqc .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
}
.tkqc > div {
  flex: 1;
  min-width: 0;
}
.tkqc b {
  display: block;
  font-weight: 600;
  font-size: 15px;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tkqc p {
  display: flex;
  gap: 4px;
  margin: 3px 0 0;
}
.tkqc p i {
  flex: 0 1 18px;
  height: 8px;
  border-radius: 5px;
  background: var(--pc);
  transition:
    background 0.3s,
    transform 0.3s;
}
.tkqc p i.x {
  background: #d7dae6;
  transform: scaleY(0.7);
}
.tkqclk {
  flex: none;
  min-width: 50px;
  height: 46px;
  border-radius: 16px;
  background: #2a2d3a;
  color: #fff;
  font-weight: 600;
  font-size: 23px;
  display: grid;
  place-items: center;
  font-variant-numeric: tabular-nums;
}
.tkqclk.hot {
  background: #d81f5b;
}
.tkqw {
  position: absolute;
  left: 50%;
  top: calc(63px + env(safe-area-inset-top, 0px));
  transform: translateX(-50%);
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 14px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.94);
  font-weight: 600;
  font-size: 16px;
  white-space: nowrap;
  box-shadow: 0 3px 8px rgba(20, 50, 110, 0.2);
}
.tkqw svg {
  width: calc(18px + var(--w) * 3px);
  height: 16px;
  overflow: visible;
}
.tkqw.l svg {
  transform: scaleX(-1);
}
.tkqw svg path {
  animation: tkqwd calc(1.6s - var(--w) * 0.1s) ease-in-out infinite alternate;
}
@keyframes tkqwd {
  from {
    transform: translateX(-2px);
  }
  to {
    transform: translateX(3px);
  }
}
.tkqm {
  position: absolute;
  left: 50%;
  top: calc(103px + env(safe-area-inset-top, 0px));
  transform: translateX(-50%);
  z-index: 4;
  max-width: calc(100% - 24px);
  font-weight: 600;
  font-size: 17px;
  line-height: 1.2;
  padding: 6px 16px;
  border-radius: 99px;
  background: #2a2d3a;
  color: #fff;
  text-align: center;
  white-space: nowrap;
  box-shadow: 0 3px 8px rgba(20, 50, 110, 0.25);
}
.tkqm.me {
  background: #d93c84;
}
.tkqm:empty {
  display: none;
}
.tkqpop {
  position: absolute;
  left: 0;
  right: 0;
  top: 34%;
  z-index: 5;
  text-align: center;
  pointer-events: none;
  font-weight: 600;
  font-size: clamp(38px, 12vw, 84px);
  line-height: 1;
  color: #fff;
  -webkit-text-stroke: 9px #d93c84;
  paint-order: stroke fill;
  opacity: 0;
}
.tkqpop.b {
  -webkit-text-stroke-color: #2a2d3a;
}
.tkqpop.s {
  font-size: clamp(27px, 8vw, 56px);
}
.tkqpop.go {
  animation: tppp 1.5s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
@keyframes tppp {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  16% {
    opacity: 1;
    transform: scale(1.08);
  }
  26%,
  78% {
    opacity: 1;
    transform: none;
  }
  100% {
    opacity: 0;
    transform: translateY(-26px);
  }
}
.tkqd {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: var(--d);
  z-index: 3;
  padding: 14px 14px calc(14px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 10px;
  justify-content: flex-end;
  background: linear-gradient(rgba(52, 31, 17, 0), #4a2d18 26px, #341f11);
}
#tkx.night .tkqd {
  background: linear-gradient(rgba(22, 15, 12, 0), #241811 26px, #140d0a);
}
.tkqr {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 640px;
  width: 100%;
  margin: 0 auto;
}
.tkqr button {
  width: 54px;
  height: 50px;
  flex: none;
  border: 0;
  border-radius: 16px;
  background: #fff;
  color: #2a2d3a;
  display: grid;
  place-items: center;
  box-shadow: 0 4px 0 #d9c3b0;
  touch-action: none;
}
.tkqr button:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #d9c3b0;
}
.tkqr button svg {
  width: 22px;
  height: 22px;
}
.tkqr label {
  flex: 1;
  min-width: 0;
  position: relative;
  display: block;
  color: #fff;
  font-weight: 600;
  font-size: 17px;
  line-height: 1;
  text-align: center;
}
.tkqr input {
  display: block;
  width: 100%;
  height: 36px;
  margin: 2px 0 0;
  -webkit-appearance: none;
  appearance: none;
  background: none;
  touch-action: none;
}
.tkqr input::-webkit-slider-runnable-track {
  height: 18px;
  border-radius: 9px;
  border: 2px solid #fff;
  background:
    linear-gradient(90deg, #ffb3d3, #f2559a) 0 / var(--v, 50%) 100% no-repeat,
    rgba(255, 255, 255, 0.25);
}
.tkqr input::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 36px;
  height: 36px;
  margin-top: -11px;
  border-radius: 50%;
  background: #fff;
  border: 8px solid #f2559a;
  box-shadow: 0 3px 7px rgba(0, 0, 0, 0.4);
}
.tkqr input::-moz-range-track {
  height: 14px;
  border-radius: 9px;
  border: 2px solid #fff;
  background: rgba(255, 255, 255, 0.25);
}
.tkqr input::-moz-range-progress {
  height: 14px;
  border-radius: 9px;
  background: #f2559a;
}
.tkqr input::-moz-range-thumb {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #fff;
  border: 7px solid #f2559a;
}
.tkqf {
  max-width: 640px;
  width: 100%;
  margin: 0 auto;
  height: clamp(54px, 8.4vh, 80px);
  flex: none;
  border: 0;
  border-radius: 99px;
  font:
    600 clamp(25px, 4vh, 38px)/1 'Lavi Display',
    Fredoka,
    sans-serif;
  color: #fff;
  background: linear-gradient(#f2559a, #d93c84);
  box-shadow:
    0 5px 0 #a82a66,
    0 9px 16px rgba(0, 0, 0, 0.35);
  touch-action: none;
}
.tkqf:active {
  transform: translateY(4px);
  box-shadow: 0 1px 0 #a82a66;
}
.tkqd.w .tkqr,
.tkqd.w .tkqf {
  opacity: 0.45;
  pointer-events: none;
}
.tkqd .tkqr,
.tkqd .tkqf {
  transition: opacity 0.25s;
}
@media (min-width: 600px) {
  .tkqhud {
    left: 74px;
  }
  .tkqc {
    height: 58px;
  }
  .tkqc b {
    font-size: 20px;
  }
  .tkqc p i {
    flex-basis: 30px;
    height: 10px;
  }
  :root .tkqc .av {
    width: 44px !important;
    height: 44px !important;
  }
  .tkqclk {
    height: 58px;
    font-size: 29px;
    min-width: 72px;
  }
  .tkqw {
    top: 80px;
    height: 42px;
    font-size: 21px;
  }
  .tkqm {
    top: 132px;
    font-size: 23px;
    padding: 8px 22px;
  }
  .tkqr label {
    font-size: 22px;
  }
  .tkqr button {
    width: 70px;
    height: 62px;
  }
}
@media (max-width: 350px) {
  .tkqclk {
    min-width: 42px;
    font-size: 20px;
  }
  .tkqc {
    gap: 5px;
    padding-right: 5px;
  }
  :root .tkqc .av {
    width: 28px !important;
    height: 28px !important;
  }
  .tkqc b {
    font-size: 13px;
  }
  .tkqm {
    font-size: 15px;
  }
}
@media (prefers-reduced-motion: reduce) {
  #tkx * {
    animation-duration: 0.01s !important;
    transition: none !important;
  }
  .tkqpop.go {
    animation: tprm 1.5s both !important;
  }
  @keyframes tprm {
    0%,
    80% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
}
`);
// Tanks: one phone: its page, and a finger that aims
function tpOn() {
  if (TP.el && TP.el.isConnected) return;
  tpOff();
  const d = document.createElement('div');
  d.id = 'tkx';
  d.style.setProperty('--d', tpD() + 'px');
  d.innerHTML = `<canvas></canvas><div class="tkqhud"><div class="tkqc a"></div><div class="tkqclk"></div><div class="tkqc b"></div></div><div class="tkqw"></div><div class="tkqm"></div><div class="tkqpop"></div><div class="tkqd w"><div class="tkqr"><button class="mi" aria-label="Less power"><svg viewBox="0 0 22 22"><path d="M3 11H19" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg></button><label><span>Power 50</span><input type="range" min="0" max="100" step="1" aria-label="Power"></label><button class="pl" aria-label="More power"><svg viewBox="0 0 22 22"><path d="M3 11H19M11 3V19" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg></button></div><button class="tkqf">Fire!</button></div>`;
  document.body.appendChild(d);
  TP.el = d;
  TP.cv = d.querySelector('canvas');
  TP.n = -1;
  TP.mood = {};
  TP.im = {};
  TP.aim = null;
  TP.fired = 0;
  TP.last = 0;
  TP.cam = { x: 50, y: 200, z: 1.12 };
  TP.used = Saved.get('gn-tanks-aimed') === '1';
  d.addEventListener('scroll', () => {
    if (d.scrollTop || d.scrollLeft) d.scrollTop = d.scrollLeft = 0;
  });
  document.documentElement.classList.add('hyxon', 'tkpon');
  let id = null;
  const at = e => {
    if (!tpMy()) return;
    const q = TP.map,
      M = X().mapOf(G.g),
      x = M.X[L.seat],
      sx = ((x - q.cx) * q.z + 50) * q.k,
      sy = ((q.H - M.ground(x) - 4.6 - q.cy) * q.z + q.H / 2) * q.k,
      dx = e.clientX - sx,
      dy = Math.max(0, sy - e.clientY);
    if (Math.hypot(dx, dy) < 14) return;
    const a = Math.round(Math.max(0, Math.min(180, (Math.atan2(dy, dx) * 180) / Math.PI)));
    if (a !== TP.aim.ang) {
      if (Math.floor(a / 5) !== Math.floor(TP.aim.ang / 5)) hap(4);
      TP.aim.ang = a;
      TP.used = true;
      tpSend();
    }
  };
  const cv = TP.cv;
  cv.addEventListener('pointerdown', e => {
    e.preventDefault();
    id = e.pointerId;
    L.holdPointer(cv, id);
    at(e);
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerId === id) at(e);
  });
  const up = e => {
    if (e.pointerId === id) {
      id = null;
      tpSend(1);
    }
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  const r = d.querySelector('.tkqr input');
  r.addEventListener('input', () => {
    if (!TP.aim) return;
    TP.aim.pow = +r.value;
    tpPow();
    tpSend();
  });
  for (const [q, s] of [
    ['.mi', -1],
    ['.pl', 1],
  ]) {
    const b = d.querySelector(q),
      stp = () => {
        if (!tpMy()) return;
        const v = Math.max(0, Math.min(100, TP.aim.pow + s));
        if (v !== TP.aim.pow) {
          TP.aim.pow = v;
          tpPow();
          tpSend();
          hap(6);
        }
      },
      stop = () => {
        clearTimeout(TP.rt);
        clearInterval(TP.rep);
      };
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      stop();
      stp();
      TP.rt = setTimeout(() => {
        TP.rep = setInterval(stp, 70);
      }, 380);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, stop));
  }
  d.querySelector('.tkqf').addEventListener('click', e => {
    e.stopPropagation();
    if (!tpMy()) return;
    tpSend(1);
    TP.fired = 1;
    hap([30, 40, 60]);
    Saved.set('gn-tanks-aimed', '1');
    L.sfx('tick');
    TP.used = true;
    TP.mood = {};
    L.g('fire', { ang: TP.aim.ang, pow: TP.aim.pow });
  });
  TP.iv = setInterval(() => {
    try {
      const S = L.state;
      if (!TP.el) return;
      if (!S || S.key !== 'tanks' || !tpOK(S)) tpOff();
      else {
        d.style.setProperty('--d', tpD() + 'px');
        tpHud(S);
      }
    } catch (e) {
      console.error('tkx', e);
      window.plainTables = 1;
      tpOff();
    }
  }, 120);
  TP.raf = requestAnimationFrame(tpLoop);
}

// Tanks: the game itself
L.game('tanks', {
  title: 'Tanks',
  hideHost: false,
  tv(el, S) {
    const p = S.pub,
      n = names(S);
    if (p.phase === 'setup' || p.phase === 'ready' || !X()) {
      G = null;
      const MN = X() ? X().TK_MAPN : {};
      const mapT = p.phase === 'ready' ? MN[p.mapR] : p.map === 'random' ? 'Random map' : MN[p.map];
      paint(
        el,
        `<div class="tsetup"><canvas class="tkprev"></canvas><h1 class="h1">Tanks</h1><p class="sub">${esc(n.p1)} vs ${esc(n.p2)}. Aim with your phone, mind the wind. 3 hits wins.</p><p class="pill y" style="margin-top:1.4rem">${p.phase === 'ready' ? `${esc(mapT)} · ${esc(n[p.first])} shoots first · <span data-dl="${p.rdl}"></span>` : `${esc(mapT || '')} · pick a map on your phone, then Start`}</p></div>`,
      );
      preview(el.querySelector('.tkprev'), p);
      return;
    }
    if (!el.querySelector('.tktv')) {
      el.innerHTML = `<div class="tktv"><canvas></canvas><div class="tkh"><div class="tkcard a"></div><div class="tkwd"></div><div class="tkcard b"></div></div><div class="tkpop"></div><div class="tkturn"></div><div class="tkmapn"></div></div>`;
      el.drawnHtml = null;
    }
    const cv = el.querySelector('.tktv canvas');
    if (!G || G.gid !== p.gid) {
      newGame(S);
      G.raf = requestAnimationFrame(t => tick(el, cv, t));
    } else if (!G.raf) G.raf = requestAnimationFrame(t => tick(el, cv, t));
  },
  tvMsg(m) {
    if (m.t !== 'tkin' || !G) return;
    const g = G.g;
    if (!g || g.status !== 'active' || m.s !== g.turn || G.S.play || G.wait) return;
    const ang = Math.max(0, Math.min(180, +m.ang || 0)),
      pow = Math.max(0, Math.min(100, +m.pow || 0));
    if (m.a === 'aim') G.S.tvAim = { ang, pow };
    if (m.a === 'fire') fire(m.s, ang, pow);
  },
  ph(el, S) {
    if (tpOK(S)) {
      tpOn();
      tpHud(S);
      return;
    }
    tpOff();
    const p = S.pub,
      me = L.seat,
      o = me === 'p1' ? 'p2' : 'p1',
      n = names(S),
      T = X();
    if (p.over) {
      el.dataset.tkm = '';
      return paint(
        el,
        `<div class="waitbox"><b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game.'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    }
    if (p.phase === 'setup') {
      el.dataset.tkm = '';
      const MN = T ? T.TK_MAPN : {};
      const b = (a, v, cur, lab) =>
        `<button class="btn ${cur === v ? '' : 'ghost'}" data-a="${a}" data-v="${v}">${lab}</button>`;
      return paint(
        el,
        `<h1 class="h">Tanks</h1><p class="hs">The battlefield is on the TV. Your phone is the cannon.</p>
          <p class="hs">Map</p><div class="tkpick">${b('tk-map', 'random', p.map, 'Random')}${['tower', 'wall', 'twin', 'mill', 'valley'].map(m => b('tk-map', m, p.map, esc(MN[m] || m))).join('')}</div>
          <p class="hs">Time of day</p><div class="tkpick k4">${[
            ['random', '🎲'],
            ['day', '☀️'],
            ['sunset', '🌅'],
            ['night', '🌙'],
          ]
            .map(([v, i]) => b('tk-tod', v, p.tod, '<i class="wxi ' + v + '"></i>' + v[0].toUpperCase() + v.slice(1)))
            .join('')}</div>
          <p class="hs">Who shoots first?</p><div class="tkpick">${['p1', 'p2'].map(s => b('tk-first', s, p.first, esc(n[s]))).join('')}</div>
          <button class="btn pink" data-a="tk-go" style="margin-top:auto">Start</button>`,
      );
    }
    if (p.phase === 'ready' || !p.g) {
      el.dataset.tkm = '';
      return paint(el, `<div class="waitbox"><b>Look at the TV</b><span>${esc(n[p.first])} shoots first.</span></div>`);
    }
    const g = p.g,
      mine = g.status === 'active' && g.turn === me && !p.fly;
    const pips = s => '●'.repeat(T.healthOf(g, s)) + '○'.repeat(3 - T.healthOf(g, s));
    const sh = g.shot,
      res =
        sh && !p.fly
          ? sh.by === me
            ? sh.dmg && sh.dmg[o]
              ? 'Your shot hit!'
              : 'Your last shot missed.' // res
            : sh.dmg && sh.dmg[me]
              ? `${n[o]} hit you!`
              : `${n[o]} missed.`
          : '';
    if (sh && !p.fly && el.shotSeen !== sh.k) {
      el.shotSeen = sh.k;
      if (sh.by !== me && sh.dmg && sh.dmg[me]) hap([60, 40, 120]);
      else if (sh.by === me && sh.dmg && sh.dmg[o]) hap([25, 30, 25]);
    }
    const hpRow = `<div class="player-rows">${[me, o]
      .map(
        s =>
          `<div class="player-row${s === me ? ' me' : ''}" style="--pc:${COL[s][0]}">${L.av(s)}<span class="player-name">${s === me ? 'You' : esc(n[s])}</span><p aria-label="${T.healthOf(g, s)} of 3 left">${[0, 1, 2].map(i => `<i${i < T.healthOf(g, s) ? '' : ' class="x"'}></i>`).join('')}</p></div>`,
      )
      .join('')}</div>`;
    if (!mine) {
      el.dataset.tkm = 'wait';
      const head =
        g.status !== 'active'
          ? g.winner === me
            ? 'You won!'
            : g.winner === 'tie'
              ? "It's a tie!"
              : `${n[g.winner]} won!`
          : p.fly
            ? sh && sh.by === me
              ? 'Shot away!'
              : 'Incoming!'
            : `${n[g.turn]} is aiming`;
      return paint(
        el,
        `<div class="waitbox tkwait">${L.fig(g.status !== 'active' ? me : p.fly && sh ? sh.by : g.turn, g.status !== 'active' ? (g.winner === me ? 'cheer' : 'happy') : 'happy')}${'' /* dot */}<b>${esc(head)}</b>${res && !p.fly ? `<em class="tkres">${esc(res)}</em>` : ''}<span>Watch the TV.</span>${hpRow}</div>`,
      );
    }
    if (el.dataset.tkm !== 'aim' || !el.querySelector('.tkc')) {
      el.dataset.tkm = 'aim';
      el.drawnHtml = null;
      el.innerHTML = `<div class="tkc" style="--tkc:${COL[me][0]};--tkd:${COL[me][1]}"><div class="tkhead"><b>Your shot</b><span class="tkwind"></span><span class="tkclk" data-dl="${p.dl}" data-tick="1"></span></div>
          <div class="tkinfo"><span class="tkhpa"></span><em class="tkres"></em><span class="tkhpb"></span></div>
          <div class="tkdial"><canvas></canvas></div><div class="tkpw"></div>
          <div class="tkpow"><button class="tkm" aria-label="less power">−</button><input type="range" min="0" max="100" step="1" aria-label="power"><button class="tkp" aria-label="more power">+</button></div>
          <button class="tkfire">FIRE!</button></div>`;
      bind(el, me, p.todR);
    }
    const ck = el.querySelector('.tkclk');
    if (ck && ck.dataset.dl !== String(p.dl)) ck.dataset.dl = p.dl;
    const w = T.windOf(g),
      ws = el.querySelector('.tkwind'),
      wt = w ? `Wind ${w < 0 ? '←' : ''} ${Math.abs(w)} ${w > 0 ? '→' : ''}` : 'no wind';
    if (ws.textContent !== wt) ws.textContent = wt;
    el.querySelector('.tkhpa').textContent = `${n[me]} ${pips(me)}`;
    el.querySelector('.tkhpb').textContent = `${n[o]} ${pips(o)}`;
    const rr = el.querySelector('.tkinfo .tkres');
    if (rr.textContent !== res) rr.textContent = res;
    el.querySelector('.tkhpa').style.color = COL[me][0];
    el.querySelector('.tkhpb').style.color = COL[o][0];
    const fb = el.querySelector('.tkfire');
    fb.disabled = false;
  },
  act(a, b) {
    if (a === 'tk-map') L.g('map', { v: b.dataset.v });
    if (a === 'tk-tod') L.g('tod', { v: b.dataset.v });
    if (a === 'tk-first') L.g('first', { v: b.dataset.v });
    if (a === 'tk-go') L.g('go');
  },
});

// Tanks: the phone: aim, power and fire
const hap = ms => {
  navigator.vibrate?.(ms);
};
/* the phone cannon: drag the dial to aim (points the same way as on the TV), power slider with − / +, FIRE! */
function bind(el, me, tod) {
  const K = 'tk-aim-' + me;
  let A = Saved.json(K, null);
  const aim = { ang: A && A.ang >= 0 ? A.ang : me === 'p1' ? 55 : 125, pow: A && A.pow >= 0 ? A.pow : 50 };
  const dial = el.querySelector('.tkdial'),
    cv = dial.querySelector('canvas'),
    rng = el.querySelector('input[type=range]'),
    pw = el.querySelector('.tkpw'),
    fb = el.querySelector('.tkfire');
  let sentAt = 0,
    pend = 0;
  const send = () => {
    const t = performance.now();
    if (t - sentAt < 70) {
      if (!pend)
        pend = setTimeout(() => {
          pend = 0;
          send();
        }, 75);
      return;
    }
    sentAt = t;
    L.g('aim', { ang: aim.ang, pow: aim.pow });
    Saved.set(K, JSON.stringify(aim));
  };
  const draw = () => {
    const r = dial.getBoundingClientRect(),
      dpr = devicePixelRatio || 1;
    if (!r.width) return;
    if (cv.width !== Math.round(r.width * dpr)) {
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
    }
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, r.width, r.height);
    const cx = r.width / 2,
      cy = r.height * 0.85,
      R = Math.min(r.width * 0.44, r.height * 0.75),
      a = (aim.ang * Math.PI) / 180;
    /* the pad shows the match's own sky, hills and tank */
    const W = r.width,
      H = r.height,
      gy = cy + 14,
      nt = tod === 'night',
      ss = tod === 'sunset',
      TAU = Math.PI * 2;
    const sky = c.createLinearGradient(0, 0, 0, gy);
    (nt
      ? ['#0C1440', '#27367E', '#5B62B0']
      : ss
        ? ['#5B3F97', '#E8698F', '#FFC58A']
        : ['#3D9BE8', '#8CCBF5', '#DDF2FD']
    ).forEach((k, n) => sky.addColorStop(n / 2, k));
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    if (nt) {
      c.fillStyle = '#fff';
      for (let n = 0; n < 34; n++) {
        const h1 = Math.sin(n * 127.1 + 3) * 43758.5,
          h2 = Math.sin(n * 311.7 + 5) * 24634.6,
          x = (h1 - Math.floor(h1)) * W,
          y = (h2 - Math.floor(h2)) * gy * 0.74;
        c.globalAlpha = 0.35 + (n % 4) * 0.18;
        c.beginPath();
        c.arc(x, y, n % 5 ? 0.9 : 1.6, 0, TAU);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    {
      const mx = me === 'p1' ? W * 0.16 : W * 0.84,
        my = H * 0.16,
        g0 = c.createRadialGradient(mx, my, 4, mx, my, 62);
      g0.addColorStop(0, nt ? 'rgba(255,246,214,.55)' : 'rgba(255,240,170,.75)');
      g0.addColorStop(1, 'rgba(255,240,190,0)');
      c.fillStyle = g0;
      c.fillRect(mx - 62, my - 62, 124, 124);
      c.fillStyle = nt ? '#FFF4D2' : ss ? '#FFE08A' : '#FFE46B';
      c.beginPath();
      c.arc(mx, my, 17, 0, TAU);
      c.fill();
      if (nt) {
        c.fillStyle = '#E9D9A9';
        for (const q of [
          [-5, -4, 3.4],
          [5, 4, 2.6],
          [3, -7, 1.8],
        ]) {
          c.beginPath();
          c.arc(mx + q[0], my + q[1], q[2], 0, TAU);
          c.fill();
        }
      }
    }
    if (!nt) {
      c.fillStyle = ss ? 'rgba(255,226,214,.55)' : 'rgba(255,255,255,.85)';
      for (const q of [
        [0.62, 0.13, 1],
        [0.36, 0.3, 0.7],
        [0.86, 0.36, 0.8],
      ]) {
        const x = W * (me === 'p1' ? q[0] : 1 - q[0]),
          y = H * q[1],
          k = q[2] * 13;
        for (const b of [
          [-1.5, 0.25, 0.75],
          [-0.5, -0.2, 1.05],
          [0.7, 0, 0.9],
          [1.6, 0.35, 0.6],
        ]) {
          c.beginPath();
          c.arc(x + b[0] * k, y + b[1] * k, b[2] * k, 0, TAU);
          c.fill();
        }
      }
    }
    const hill = (col, h, f, o) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, gy);
      for (let x = 0; x <= W; x += 6) c.lineTo(x, gy - h * (0.62 + 0.38 * Math.sin(x * f + o)));
      c.lineTo(W, gy);
      c.fill();
    };
    hill(nt ? '#2B3A78' : ss ? '#B4588F' : '#8FC7A6', H * 0.17, 0.017, 1);
    hill(nt ? '#1F3560' : ss ? '#8A4278' : '#62AE74', H * 0.09, 0.024, 3.4);
    {
      const g1 = c.createLinearGradient(0, gy, 0, H);
      g1.addColorStop(0, nt ? '#5A4028' : '#8A5A32');
      g1.addColorStop(1, nt ? '#2C1D12' : '#5C381D');
      c.fillStyle = g1;
      c.fillRect(0, gy, W, H - gy);
      c.fillStyle = 'rgba(0,0,0,.16)';
      for (let n = 0; n < 16; n++) {
        c.beginPath();
        c.ellipse((n * 61.3 + 14) % W, gy + 16 + ((n * 13.7) % Math.max(8, H - gy - 18)), 4 + (n % 3), 2.4, 0, 0, TAU);
        c.fill();
      }
      c.fillStyle = nt ? '#2F7A45' : '#58B948';
      c.beginPath();
      c.moveTo(0, gy - 4);
      c.lineTo(W, gy - 4);
      for (let x = W; x >= -8; x -= 12) c.quadraticCurveTo(x - 6 + 6, gy + 12, x - 12, gy + 5);
      c.closePath();
      c.fill();
      c.fillStyle = nt ? '#46A05E' : '#8BDB6C';
      c.fillRect(0, gy - 5, W, 3.5);
    }
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.lineWidth = 2;
    c.lineCap = 'round';
    for (let d = 0; d <= 180; d += 5) {
      const q = (d * Math.PI) / 180,
        k = d % 45 === 0 ? 0.9 : d % 15 === 0 ? 0.94 : 0.975;
      c.globalAlpha = d % 15 ? 0.5 : 1;
      c.beginPath();
      c.moveTo(cx + Math.cos(q) * R * k, cy - Math.sin(q) * R * k);
      c.lineTo(cx + Math.cos(q) * R, cy - Math.sin(q) * R);
      c.stroke();
    }
    c.globalAlpha = 1;
    {
      const n = Math.round(3 + (aim.pow / 100) * 9),
        r0 = 52,
        step = (R - 18 - r0) / 12;
      c.fillStyle = '#fff';
      c.shadowColor = 'rgba(0,0,0,.35)';
      c.shadowBlur = 4;
      for (let q = 0; q < n; q++) {
        const d = r0 + q * step;
        c.globalAlpha = 1 - (q / n) * 0.45;
        c.beginPath();
        c.arc(cx + Math.cos(a) * d, cy - 14 - Math.sin(a) * d, 4.6 - q * 0.2, 0, TAU);
        c.fill();
      }
      c.globalAlpha = 1;
      const ex = cx + Math.cos(a) * R,
        ey = cy - Math.sin(a) * R;
      c.beginPath();
      c.arc(ex, ey, 14, 0, TAU);
      c.fill();
      c.shadowBlur = 0;
      c.fillStyle = COL[me][0];
      c.beginPath();
      c.arc(ex, ey, 9, 0, TAU);
      c.fill();
    }
    {
      const A0 = COL[me][0],
        A1 = COL[me][1],
        bx = cx,
        by = cy - 14,
        rr = (x, y, w, h, q) => {
          c.beginPath();
          c.roundRect ? c.roundRect(x, y, w, h, q) : c.rect(x, y, w, h);
        };
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.beginPath();
      c.ellipse(cx, gy - 1, 46, 5, 0, 0, TAU);
      c.fill();
      c.save();
      c.translate(bx, by);
      c.rotate(-a);
      c.fillStyle = '#1E1E24';
      rr(4, -7.5, 42, 15, 5);
      c.fill();
      const gb = c.createLinearGradient(0, -6, 0, 6);
      gb.addColorStop(0, A0);
      gb.addColorStop(1, A1);
      c.fillStyle = gb;
      rr(4, -5.5, 36, 11, 4);
      c.fill();
      c.fillStyle = '#1E1E24';
      rr(37, -8.5, 9, 17, 3.5);
      c.fill();
      c.restore();
      c.fillStyle = '#1E1E24';
      c.beginPath();
      c.arc(bx, by + 2, 21, Math.PI, 0);
      c.fill();
      const gd = c.createRadialGradient(bx - 7, by - 9, 2, bx, by, 21);
      gd.addColorStop(0, '#fff');
      gd.addColorStop(0.28, A0);
      gd.addColorStop(1, A1);
      c.fillStyle = gd;
      c.beginPath();
      c.arc(bx, by + 2, 18.4, Math.PI, 0);
      c.fill();
      c.fillStyle = '#1E1E24';
      rr(cx - 38, by, 76, 13, 6);
      c.fill();
      const gh = c.createLinearGradient(0, by, 0, by + 12);
      gh.addColorStop(0, A0);
      gh.addColorStop(1, A1);
      c.fillStyle = gh;
      rr(cx - 35.6, by + 2.2, 71.2, 9, 4.4);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)';
      rr(cx - 30, by + 3.6, 34, 2.4, 1.2);
      c.fill();
      c.fillStyle = '#26262E';
      rr(cx - 43, by + 11, 86, 17, 8.5);
      c.fill();
      for (let q = -2; q <= 2; q++) {
        c.fillStyle = '#8B8D9A';
        c.beginPath();
        c.arc(cx + q * 16, by + 19.5, 5.6, 0, TAU);
        c.fill();
        c.fillStyle = '#3A3B46';
        c.beginPath();
        c.arc(cx + q * 16, by + 19.5, 2.3, 0, TAU);
        c.fill();
      }
    }
    const al = aim.ang > 90 ? 180 - aim.ang : aim.ang;
    c.fillStyle = '#fff';
    c.font = '900 26px system-ui';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.shadowColor = 'rgba(0,0,0,.4)';
    c.shadowBlur = 6;
    const sd = aim.ang <= 90 ? 1 : -1;
    c.fillText(
      Math.round(al) + '°',
      cx + Math.cos(a) * R * 0.6 + sd * Math.sin(a) * 34,
      cy - Math.sin(a) * R * 0.6 + sd * Math.cos(a) * 34,
    );
    c.shadowBlur = 0;
  };
  const showPow = () => {
    rng.value = aim.pow;
    rng.style.setProperty('--v', aim.pow + '%');
    pw.textContent = 'Power ' + aim.pow;
    draw();
  };
  let id = null;
  const at = e => {
    const r = dial.getBoundingClientRect(),
      cx = r.width / 2,
      cy = r.height * 0.85,
      dx = e.clientX - r.left - cx;
    let dy = cy - (e.clientY - r.top);
    if (dy < 0) dy = 0;
    if (Math.hypot(dx, dy) < 8) return;
    const d = Math.round(Math.max(0, Math.min(180, (Math.atan2(dy, dx) * 180) / Math.PI)));
    if (d !== aim.ang) {
      aim.ang = d;
      if (d % 5 === 0) hap(4);
      draw();
      send();
    }
  };
  dial.addEventListener('pointerdown', e => {
    e.preventDefault();
    id = e.pointerId;
    L.holdPointer(dial, id);
    at(e);
  });
  dial.addEventListener('pointermove', e => {
    if (e.pointerId === id) at(e);
  });
  const up = e => {
    if (e.pointerId === id) id = null;
  };
  dial.addEventListener('pointerup', up);
  dial.addEventListener('pointercancel', up);
  rng.addEventListener('input', () => {
    aim.pow = +rng.value;
    showPow();
    send();
  });
  [
    ['.tkm', -1],
    ['.tkp', 1],
  ].forEach(([s, d]) => {
    const b = el.querySelector(s);
    let t = null,
      iv = null;
    const step = () => {
      const v = Math.max(0, Math.min(100, aim.pow + d));
      if (v !== aim.pow) {
        aim.pow = v;
        showPow();
        send();
        hap(6);
      }
    };
    const stop = () => {
      clearTimeout(t);
      clearInterval(iv);
      t = iv = null;
    };
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      step();
      stop();
      t = setTimeout(() => {
        iv = setInterval(step, 70);
      }, 380);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, stop));
  });
  fb.addEventListener('pointerdown', e => {
    e.preventDefault();
    fb.classList.add('dn');
  });
  ['pointercancel', 'pointerleave'].forEach(k => fb.addEventListener(k, () => fb.classList.remove('dn')));
  fb.addEventListener('pointerup', e => {
    e.preventDefault();
    if (!fb.classList.contains('dn')) return;
    fb.classList.remove('dn');
    if (fb.disabled) return;
    fb.disabled = true;
    hap([30, 40, 60]);
    L.sfx('tick');
    Saved.set(K, JSON.stringify(aim));
    L.g('fire', { ang: aim.ang, pow: aim.pow });
  });
  showPow();
  requestAnimationFrame(draw);
  setTimeout(draw, 120);
  send();
  if (window.ResizeObserver) new ResizeObserver(draw).observe(dial);
}

})();
