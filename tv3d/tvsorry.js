/* Made by tools/one-phone-screens.js from public/games/tvsorry.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvsorry. Change it there. */
(() => {
// Sorry!: names and cards
/*
 * Sorry! on the TV, 2-5 players. TV: the big board (classic square for 2-4, five sides for 5),
 * everyone's pawns in their color with numbers, the card that was drawn, slides, bumps flying back to
 * Start. Phones: Draw a card, then pick a move from the list (the best one is already picked) and tap
 * Move.
 */
const { esc } = L;
const paint = (el, h) => L.paintOnce(el, h, L.withoutIds(h));
const { playerColor, playerName } = L;
const sxUp = a => 0; // words read straight across on the TV
const HOME = 105,
  SPL = 15,
  NEUTRAL = ['#F2B705', '#4CAF50', '#0FA3A3', '#7B3FE4', '#FF7A00'];
const CARD = {
  1: ['1', 'Move 1 or start a pawn', '#E91E63'],
  2: ['2', 'Move 2 or start a pawn. Draw again!', '#FF7A00'],
  3: ['3', 'Move 3 or start a pawn', '#B5179E'],
  4: ['4', 'Move 4 backward', '#2EAF4A'],
  5: ['5', 'Move 5', '#00A8C8'],
  7: ['7', 'Move 7 or split it between two pawns', '#1E88E5'],
  8: ['8', 'Move 8', '#3F51B5'],
  10: ['10', 'Move 10 or back 1', '#8E3FD0'],
  11: ['11', 'Move 11 or swap places', '#E91E63'],
  12: ['12', 'Move 12', '#FF5722'],
  S: ['Sorry!', 'From Start, take a pawn’s place and send it home', '#111114'],
};

// Sorry!: where the squares are
/* board geometry: K sides of 16 units; side s owns its corner cell (j=0) and 14 edge cells; 15 squares a side */
const G = {};
function geo(K) {
  if (G[K]) return G[K];
  const cx = 500,
    cy = K === 4 ? 500 : 452,
    R = K === 4 ? 480 * Math.SQRT2 : 520,
    V = [];
  for (let k = 0; k < K; k++) {
    const a = ((-90 - 180 / K + (360 * k) / K) * Math.PI) / 180;
    V.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
  }
  const side = s => {
    const a = V[s],
      b = V[(s + 1) % K],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    return { a, b, L, u, n: [-u[1] * -1, u[0] * -1].map(v => -v), w: L / 16 };
  };
  const S = Array.from({ length: K }, (_, s) => {
    const o = side(s);
    o.n = [-o.u[1], o.u[0]];
    if (o.n[0] * (cx - o.a[0]) + o.n[1] * (cy - o.a[1]) < 0) o.n = [o.u[1], -o.u[0]];
    return o;
  });
  const at = (s, unit, depth) => {
    const o = S[s];
    return [o.a[0] + o.u[0] * unit * o.w + o.n[0] * depth * o.w, o.a[1] + o.u[1] * unit * o.w + o.n[1] * depth * o.w];
  };
  const cells = []; // polygon per track square
  for (let s = 0; s < K; s++)
    for (let j = 0; j < SPL; j++) {
      if (j === 0) {
        const ps = S[(s + K - 1) % K];
        const p0 = S[s].a,
          p1 = at(s, 1, 0),
          p2 = at(s, 1, 1),
          back = [p0[0] - ps.u[0] * ps.w, p0[1] - ps.u[1] * ps.w],
          q = [back[0] + ps.n[0] * ps.w, back[1] + ps.n[1] * ps.w];
        // inner corner: where the two inward lines meet
        const ix = inter(p2, S[s].u, q, ps.u);
        cells.push([p0, p1, p2, ix, q, back]);
      } else cells.push([at(s, j, 0), at(s, j + 1, 0), at(s, j + 1, 1), at(s, j, 1)]);
    }
  const cen = cells.map(c => {
    let x = 0,
      y = 0;
    c.forEach(p => {
      x += p[0];
      y += p[1];
    });
    return [x / c.length, y / c.length];
  });
  return (G[K] = { K, S, V, at, cells, cen, w: S[0].w, cx, cy });
}
function inter(p, d, q, e) {
  const den = d[0] * e[1] - d[1] * e[0];
  if (Math.abs(den) < 1e-9) return p;
  const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / den;
  return [p[0] + d[0] * t, p[1] + d[1] * t];
}
// where a pawn sits. v: -1 start, 0..N-1 track, 100..104 safety, 105 home. i: pawn index (start/home spread)
const SPR = 1.72; // room between parked pawns
function xy(p, s, v, i) {
  const g = geo(p.K),
    sd = p.side[s],
    w = g.w,
    sp = (
      p.np === 3
        ? [
            [-0.48, -0.2],
            [0.48, -0.2],
            [0, 0.52],
          ]
        : [
            [-0.42, -0.42],
            [0.42, -0.42],
            [-0.42, 0.42],
            [0.42, 0.42],
          ]
    )[i % (p.np === 3 ? 3 : 4)];
  if (v === -1) {
    const c = g.at(sd, 4.66, 2.8);
    return [c[0] + sp[0] * w * SPR, c[1] + sp[1] * w * SPR];
  }
  if (v === HOME) {
    const c = g.at(sd, 2.5, 7.75);
    return [c[0] + sp[0] * w * SPR, c[1] + sp[1] * w * SPR];
  }
  if (v >= 100) return g.at(sd, 2.5, 1.5 + (v - 100));
  return g.cen[v];
}

// Sorry!: the way a pawn goes
// one square forward / back along this player's own path (for the walking animation)
function step1(p, s, v, dir) {
  const N = p.N,
    e = p.side[s] * SPL + 2;
  if (dir > 0) {
    if (v >= 100) return v === 104 ? HOME : v + 1;
    if (v === e) return 100;
    return (v + 1) % N;
  }
  if (v >= 100) return v === 100 ? e : v - 1;
  return (v - 1 + N) % N;
}
function path(p, st) {
  // list of squares a move walks through
  if (st.jump || st.from === -1) return [st.from, st.to];
  const n = st.n || 0,
    dir = n < 0 ? -1 : 1,
    out = [st.from];
  let v = st.from;
  for (let k = 0; k < Math.abs(n) && k < 13; k++) {
    v = step1(p, st.p, v, dir);
    out.push(v);
  }
  if (st.to !== st.land && st.land != null) out.push(st.to);
  else if (v !== st.to) out.push(st.to);
  return out;
}

// Sorry!: draws the board
const sideCol = (S, p, sd) => {
  const who = p.P.find(s => p.side[s] === sd);
  return who ? playerColor(S, who) : NEUTRAL[sd % NEUTRAL.length];
};
function boardSVG(S) {
  const p = S.pub,
    g = geo(p.K),
    w = g.w;
  let h = '';
  // play area
  h += `<polygon points="${g.V.map(v => v.map(x => x.toFixed(1)).join(',')).join(' ')}" fill="#FFF6E4" stroke="#2A2035" stroke-width="6" stroke-linejoin="round"/>`;
  // the middle: a sunburst, the name, and under it the places of the two card piles
  for (let k = 0; k < 24; k++) {
    const a = (k * Math.PI) / 12,
      q = d => `${(g.cx + Math.cos(d) * w * 3.55).toFixed(1)},${(g.cy + Math.sin(d) * w * 3.55).toFixed(1)}`;
    h += `<polygon points="${g.cx},${g.cy} ${q(a)} ${q(a + Math.PI / 12)}" fill="${k % 2 ? '#FFE3EC' : '#FFFFFF'}"/>`;
  }
  h += `<circle cx="${g.cx}" cy="${g.cy}" r="${w * 3.55}" fill="none" stroke="#E0243A" stroke-width="7"/><circle cx="${g.cx}" cy="${g.cy}" r="${w * 3.72}" fill="none" stroke="#E0243A" stroke-width="2.5"/>`;
  h += `<text x="${g.cx}" y="${g.cy - w * 0.75}" class="sxlogo" style="font-size:${w * 1.62}px">SORRY!</text>`;
  for (const side of [-1, 1])
    h += `<rect x="${g.cx + side * w * 1.2 - w * 0.86}" y="${g.cy + w * 0.02}" width="${w * 1.72}" height="${w * 2.42}" rx="${w * 0.2}" fill="#fff" fill-opacity=".7" stroke="#E0243A" stroke-opacity=".5" stroke-width="2.5" stroke-dasharray="7 6"/>`;
  g.cells.forEach((c, i) => {
    const j = i % SPL;
    h += `<polygon points="${c.map(v => v.map(x => x.toFixed(1)).join(',')).join(' ')}" fill="${j === 0 ? '#EFE7D2' : '#FFFFFF'}" stroke="#B9AE95" stroke-width="2"/>`;
  });
  for (let sd = 0; sd < p.K; sd++) {
    const col = sideCol(S, p, sd);
    // safety zone + home + start
    for (let k = 0; k < 5; k++) {
      const c = g.at(sd, 2.5, 1.5 + k);
      h += `<rect x="${(c[0] - w * 0.46).toFixed(1)}" y="${(c[1] - w * 0.46).toFixed(1)}" width="${(w * 0.92).toFixed(1)}" height="${(w * 0.92).toFixed(1)}" rx="${w * 0.12}" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="2.5" transform="rotate(${ang(g, sd)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})"/>`;
    }
    const hm = g.at(sd, 2.5, 7.75),
      stt = g.at(sd, 4.66, 2.8);
    const lb = 1.62 + 0.36 + Math.abs(g.S[sd].n[0]) * 0.72,
      hy = hm[1] + w * 0.16,
      sx9 = stt[0] + g.S[sd].n[0] * w * lb,
      sy = stt[1] + g.S[sd].n[1] * w * lb + w * 0.14;
    h += `<circle cx="${hm[0].toFixed(1)}" cy="${hm[1].toFixed(1)}" r="${w * 1.45}" fill="${col}" fill-opacity=".25" stroke="${col}" stroke-width="4"/><text x="${hm[0].toFixed(1)}" y="${hy.toFixed(1)}" class="sxlab" style="font-size:${w * 0.56}px" transform="rotate(${sxUp(ang(g, sd) + 180)} ${hm[0].toFixed(1)} ${hy.toFixed(1)})">HOME</text>`;
    h += `<circle cx="${stt[0].toFixed(1)}" cy="${stt[1].toFixed(1)}" r="${w * 1.62}" fill="${col}" fill-opacity=".18" stroke="${col}" stroke-width="4" stroke-dasharray="7 5"/><text x="${sx9.toFixed(1)}" y="${sy.toFixed(1)}" class="sxlab" style="font-size:${w * 0.5}px" transform="rotate(${sxUp(ang(g, sd) + 180)} ${sx9.toFixed(1)} ${sy.toFixed(1)})">START</text>`;
    // slides: s*15+1 -> +4 and +9 -> +13
    for (const [a, b] of [
      [1, 4],
      [9, 13],
    ]) {
      const A = g.at(sd, a + 0.5, 0.5),
        B = g.at(sd, b + 0.5, 0.5);
      h += `<line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}" stroke="${col}" stroke-width="${w * 0.42}" stroke-linecap="round"/><line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}" stroke="#fff" stroke-opacity=".45" stroke-width="${w * 0.1}" stroke-linecap="round" stroke-dasharray="1 ${(w * 0.42).toFixed(1)}"/><circle cx="${B[0].toFixed(1)}" cy="${B[1].toFixed(1)}" r="${w * 0.36}" fill="${col}"/><circle cx="${B[0].toFixed(1)}" cy="${B[1].toFixed(1)}" r="${w * 0.15}" fill="#fff" fill-opacity=".7"/>`;
      const u = g.S[sd].u,
        n = g.S[sd].n,
        t = w * 0.34;
      h += `<polygon points="${[
        [A[0] - u[0] * t + n[0] * t, A[1] - u[1] * t + n[1] * t],
        [A[0] - u[0] * t - n[0] * t, A[1] - u[1] * t - n[1] * t],
        [A[0] + u[0] * t * 1.2, A[1] + u[1] * t * 1.2],
      ]
        .map(q => q.map(x => x.toFixed(1)).join(','))
        .join(' ')}" fill="${col}"/>`;
    }
  }
  return h;
}
const ang = (g, sd) => (Math.atan2(g.S[sd].u[1], g.S[sd].u[0]) * 180) / Math.PI;

addStyles(`
/* Sorry!: how the TV and the phones look */
html.ingame:has(.sxtv) .tvtop,
html.ingame:has(.sxtv) #host,
html.ingame:has(.sxtv) #bubble {
  display: none !important;
}
html.ingame:has(.sxtv) #stage {
  top: 0;
  padding: 0;
}
.sxtv {
  position: absolute;
  inset: 0;
  overflow: hidden;
  font-family: 'Lavi Text', ui-rounded, system-ui, sans-serif;
  color: #fff;
  background: radial-gradient(ellipse at 30% 40%, #2f5fb3, #173a7a 60%, #0c1f47);
}
.sxtv::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.06) 2px, transparent 3px) 0 0/44px 44px;
}
.sxboard {
  position: absolute;
  left: 40px;
  top: 40px;
  width: 1000px;
  height: 1000px;
}
.sxboard > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 14px 30px rgba(0, 0, 0, 0.45));
}
.sxlogo {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  fill: #e0243a;
  text-anchor: middle;
  letter-spacing: 2px;
}
.sxlab {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  fill: #2a2035;
  text-anchor: middle;
  opacity: 0.75;
}
.sxpw {
  position: absolute;
  left: 0;
  top: 0;
  width: var(--pz);
  height: var(--pz);
  margin: calc(var(--pz) / -2) 0 0 calc(var(--pz) / -2);
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 30%,
    color-mix(in srgb, var(--pc) 45%, #fff),
    var(--pc) 60%,
    color-mix(in srgb, var(--pc) 65%, #000)
  );
  box-shadow:
    0 0 0 3px #fff,
    0 5px 10px rgba(0, 0, 0, 0.45);
  display: grid;
  place-items: center;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: calc(var(--pz) * 0.5);
  color: #fff;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.35);
  will-change: transform;
  z-index: 2;
}
.sxpw.mine {
  z-index: 3;
}
.sxpw.hl {
  box-shadow:
    0 0 0 3px #fff,
    0 0 0 7px #f2559a,
    0 0 22px #f2559a;
}
.sxghost {
  position: absolute;
  width: var(--pz);
  height: var(--pz);
  margin: calc(var(--pz) / -2) 0 0 calc(var(--pz) / -2);
  border-radius: 50%;
  border: 4px dashed var(--pc);
  background: rgba(255, 255, 255, 0.55);
  animation: sxgh 1s ease-in-out infinite alternate;
  z-index: 1;
  display: grid;
  place-items: center;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  color: var(--pc);
  font-size: calc(var(--pz) * 0.5);
}
@keyframes sxgh {
  to {
    transform: scale(1.15);
  }
}
.sxpop {
  position: absolute;
  z-index: 4;
  transform: translate(-50%, -50%);
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 64px;
  color: #ffc1da;
  -webkit-text-stroke: 7px #2a1a00;
  paint-order: stroke;
  animation: sxpop 1.2s ease-out both;
  pointer-events: none;
  white-space: nowrap;
}
@keyframes sxpop {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.8);
  }
  20% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -80%);
  }
}
.sxside {
  position: absolute;
  left: 1080px;
  right: 40px;
  top: 40px;
  bottom: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.sxban {
  padding: 16px 26px;
  border-radius: 26px;
  background: linear-gradient(#2b2a4a, #171722);
  border-left: 14px solid #f2559a;
  box-shadow:
    inset 0 -5px 0 #f2559a,
    0 8px 18px rgba(0, 0, 0, 0.35);
}
.sxban b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 44px;
  line-height: 1;
}
.sxban span {
  display: block;
  font-size: 22px;
  font-weight: 700;
  opacity: 0.9;
  margin-top: 4px;
}
.sxmid {
  display: flex;
  gap: 24px;
  align-items: center;
}
.sxcard {
  width: 220px;
  height: 300px;
  flex: none;
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--cc);
  border: 10px solid var(--cc);
  text-align: center;
  padding: 10px;
}
.sxcard b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 120px;
  line-height: 0.9;
}
.sxcard.S b {
  font-size: 58px;
}
.sxcard span {
  font-size: 19px;
  font-weight: 700;
  color: #2a2035;
  line-height: 1.15;
}
.sxcard.back {
  background: repeating-linear-gradient(45deg, #e0243a 0 16px, #c81d31 16px 32px);
  border-color: #fff;
}
.sxcard.back b {
  color: #fff;
  font-size: 50px;
}
.sxcard.flip {
  animation: sxflip 0.5s ease-out both;
}
@keyframes sxflip {
  from {
    transform: rotateY(90deg);
  }
}
.sxmsg {
  flex: 1;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 38px;
  line-height: 1.15;
  text-shadow: 0 3px 0 rgba(0, 0, 0, 0.35);
}
.sxmsg small {
  display: block;
  font-family: 'Lavi Text', ui-rounded, sans-serif;
  font-size: 23px;
  font-weight: 700;
  opacity: 0.85;
  margin-top: 10px;
}
.sxlist {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sxrow {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 18px 8px 8px;
  border-radius: 999px;
  background: rgba(8, 20, 50, 0.55);
  border: 4px solid transparent;
  font-weight: 700;
  font-size: 24px;
}
.sxrow.on {
  border-color: var(--pc);
  background: linear-gradient(90deg, color-mix(in srgb, var(--pc) 45%, #1b1a2c), #1b1a2c);
}
:root .sxrow .av {
  width: 54px !important;
  height: 54px !important;
  flex: none;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 4px var(--pc);
  border: 0 !important;
  box-sizing: border-box;
}
:root .sxrow .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.sxrow b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 30px;
  flex: 1;
}
.sxrow .pz {
  display: flex;
  gap: 6px;
}
.sxrow .pz i {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  box-shadow: inset 0 0 0 2px var(--pc);
}
.sxrow .pz i.h {
  background: var(--pc);
  box-shadow: 0 0 0 2px #fff;
}
.sxrow .pz i.o {
  background: color-mix(in srgb, var(--pc) 45%, transparent);
}
.sxset {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(#2b2a4a, #171722);
  border: 6px solid #f2559a;
  border-radius: 34px;
  padding: 34px 60px;
  text-align: center;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.5);
  min-width: 820px;
  z-index: 5;
}
.sxset h1 {
  margin: 0;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 96px;
  color: #e0243a;
  -webkit-text-stroke: 6px #fff;
  paint-order: stroke;
}
.sxset p {
  font-size: 28px;
  font-weight: 700;
  margin: 10px 0;
}
.sxset .ppl {
  display: flex;
  justify-content: center;
  gap: 22px;
  margin: 22px 0;
}
.sxset .ppl div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 22px;
  font-weight: 700;
}
:root .sxset .ppl .av {
  width: 84px !important;
  height: 84px !important;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 5px var(--pc);
  border: 0 !important;
  box-sizing: border-box;
}
:root .sxset .ppl .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.sxset .how {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 20px;
}
.sxset .how div {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 14px;
  font-size: 21px;
  font-weight: 700;
}
.sxset .how b {
  display: block;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 30px;
  color: #ffc1da;
}

.sxtv canvas.sx3d {
  position: absolute;
  left: 0;
  top: 0;
  width: 1140px;
  height: 1080px;
}
.sxtv.play {
  background: radial-gradient(ellipse at 30% 45%, #3a6fc9, #1b3f86 55%, #0d2150);
}
.sxfx {
  position: absolute;
  left: 0;
  top: 0;
  width: 1140px;
  height: 1080px;
  pointer-events: none;
  z-index: 4;
}
.sxside {
  left: 1140px !important;
  top: 118px !important;
  right: 44px !important;
  bottom: 40px !important;
  gap: 22px !important;
}
.sxside .lsb-title b {
  font-size: 52px;
}
.sxside .lsb-title {
  align-self: flex-start;
}
.sxside .lsb-col-list .lsb-chip {
  padding-right: 22px;
}
.sxside .lsb-chip span {
  flex: 1;
  font-size: 28px;
  max-width: none;
}
.sxside .lsb-chip .pz {
  display: flex;
  gap: 7px;
}
.sxside .lsb-chip .pz i {
  padding: 0;
  min-width: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 0 0 3px var(--pc);
}
.sxside .lsb-chip .pz i.h {
  background: var(--pc);
  box-shadow: 0 0 0 3px #fff;
}
.sxside .lsb-chip .pz i.o {
  background: color-mix(in srgb, var(--pc) 50%, transparent);
}
.sxside .lsb-chip em {
  font-size: 34px;
  min-width: 30px;
}
.sxside:has(.lsb-chip:nth-child(4)) .sxmid .sxcard {
  width: 170px !important;
  height: 232px !important;
}
.sxside:has(.lsb-chip:nth-child(4)) .lsb-col-list {
  gap: 12px !important;
}
.sxside:has(.lsb-chip:nth-child(4)) .lsb-chip {
  min-height: 0 !important;
  height: 88px !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
}
.sxside:has(.lsb-chip:nth-child(4)) {
  gap: 14px !important;
}
.sxmid {
  padding: 8px 0;
}
.sxslam {
  position: absolute;
  left: 0;
  top: 0;
  width: 1140px;
  height: 1080px;
  pointer-events: none;
  z-index: 5;
}
.sxslam-in {
  position: absolute;
  left: 50%;
  top: 44%;
  transform: translate(-50%, -50%) rotate(-4deg);
  display: flex;
  align-items: center;
  gap: 26px;
  padding: 22px 52px 22px 26px;
  background: linear-gradient(#e8414b, #a81f2c);
  border: 7px solid #f2559a;
  border-radius: 28px;
  box-shadow:
    0 16px 0 rgba(0, 0, 0, 0.35),
    0 0 80px rgba(0, 0, 0, 0.4);
  animation: sxslam 0.5s cubic-bezier(0.3, 1.7, 0.5, 1) both;
}
.sxslam-in > span {
  display: block;
  animation: sxsad 1.1s ease-in-out 0.35s both;
}
:root .sxslam-in .av {
  width: 150px !important;
  height: 150px !important;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow:
    0 0 0 8px var(--pc),
    0 8px 0 8px rgba(0, 0, 0, 0.3);
  border: 0 !important;
  box-sizing: border-box;
}
:root .sxslam-in .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.sxslam-in b {
  display: block;
  font-family: 'Lavi Display', sans-serif;
  font-weight: 400;
  font-size: 150px;
  line-height: 0.95;
  color: #fff;
  text-shadow: 0 8px 0 rgba(0, 0, 0, 0.3);
}
.sxslam-in em {
  display: block;
  font-style: normal;
  font-size: 34px;
  font-weight: 700;
  color: #ffc1da;
  margin-top: 6px;
}
@keyframes sxslam {
  from {
    transform: translate(-50%, -50%) rotate(-4deg) scale(2.4);
    opacity: 0;
  }
}
@keyframes sxsad {
  0%,
  100% {
    transform: none;
  }
  25% {
    transform: translateX(-10px) rotate(-8deg);
  }
  50% {
    transform: translateX(10px) rotate(8deg);
  }
  75% {
    transform: translateX(-6px) rotate(-4deg);
  }
}
.sxset {
  background: linear-gradient(#25234d, #171722) !important;
  padding: 0 60px 34px !important;
}
.sxset-ban {
  display: inline-block;
  margin: -46px 0 6px;
  padding: 10px 60px;
  transform: skewX(-8deg);
  background: #e0243a;
  border: 6px solid #f2559a;
  border-radius: 20px;
  font-family: 'Lavi Display', sans-serif;
  font-size: 84px;
  line-height: 1.05;
  color: #fff;
  text-shadow: 0 6px 0 rgba(0, 0, 0, 0.3);
  box-shadow: 0 10px 0 rgba(0, 0, 0, 0.3);
}
.sxset .how div {
  background: #fff7e3 !important;
  color: #2a2340;
  border: 4px solid #e8c766;
  font-weight: 600 !important;
}
.sxset .how b {
  color: #e0243a !important;
  font-size: 36px !important;
}
.sxset-go {
  margin-top: 22px !important;
  color: #ffc1da;
}

.sxtv canvas.sx3d {
  border-radius: 0 56px 56px 0;
  box-shadow:
    0 0 0 8px #fff,
    14px 0 40px rgba(120, 20, 70, 0.28);
}
.sxside {
  left: 1196px !important;
  right: 48px !important;
}
.sxside .sxcard span {
  font-size: 23px;
}
.sxmsg {
  font-size: 44px;
}
.sxmsg small {
  font-size: 27px;
  opacity: 1;
}
.sxmsg .sxdoes {
  font-size: 31px;
  line-height: 1.2;
  color: #d81e6a;
}
.sxside .lsb-chip.up {
  transform: scale(1.03);
  transform-origin: left center;
}
/* the words on the card always fit; the panel is filled */
html.tv:root body #stage .sxside .sxcard {
  width: 236px !important;
  height: 322px !important;
  gap: 8px;
  padding: 8px;
}
html.tv:root body #stage .sxside .sxcard:not(.back):not(.S) b {
  font-size: 112px !important;
}
html.tv:root body #stage .sxside .sxcard:not(.back) span {
  font-size: 23px !important;
  line-height: 1.12;
}
html.tv:root body #stage .sxside .lsb-title {
  padding: 12px 30px !important;
}
html.tv:root body #stage .sxside .lsb-title b {
  font-size: 46px !important;
  line-height: 1.05;
}
html.tv:root body #stage .sxside .lsb-title span {
  font-size: 25px !important;
}
html.tv:root body #stage .sxside {
  top: 64px !important;
}
html.tv:root body #stage .sxside:has(.lsb-chip:nth-child(5)) .sxcard {
  width: 204px !important;
  height: 278px !important;
  border-width: 9px !important;
  gap: 4px;
  padding: 5px;
}
html.tv:root body #stage .sxside:has(.lsb-chip:nth-child(5)) .sxcard:not(.back):not(.S) b {
  font-size: 76px !important;
}
html.tv:root body #stage .sxside:has(.lsb-chip:nth-child(5)) .sxcard:not(.back) span {
  font-size: 18px !important;
}
html.tv:root body #stage .sxside:has(.lsb-chip:nth-child(5)) .sxcard.S b,
html.tv:root body #stage .sxside:has(.lsb-chip:nth-child(5)) .sxcard.back b {
  font-size: 32px !important;
}
/* phone: the board, live, while others play */
.sxmap {
  width: min(100%, calc(100dvh - 400px), 440px);
  min-width: 230px;
  margin: 2px auto 0;
  border-radius: 24px;
  background: radial-gradient(ellipse at 30% 40%, #4b7bd0, #23498f);
  padding: 8px;
  box-shadow: 0 5px 0 rgba(42, 45, 58, 0.14);
  box-sizing: border-box;
}
.sxmap svg {
  display: block;
  width: 100%;
  height: auto;
}
.sxp .sxmap {
  width: min(72%, calc(100dvh - 520px));
  min-width: 190px;
}
html:not(.tv3d) .sxp:not(:has(.sxopts > :nth-child(4))) .sxmap {
  width: min(100%, calc(100dvh - 484px), 440px);
}
html:not(.tv3d) .sxp:has(.sxopts):not(:has(.sxopts > :nth-child(3))) .sxmap {
  width: min(100%, calc(100dvh - 436px), 440px);
}
html:not(.tv3d) .sxp:has(.sxopts):not(:has(.sxopts > :nth-child(2))) .sxmap {
  width: min(100%, calc(100dvh - 390px), 440px);
}
.sxmap .gh {
  animation: sxmg 0.7s ease-in-out infinite alternate;
}
@keyframes sxmg {
  to {
    opacity: 0.35;
  }
}

.sxp {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}
.sxp .hd {
  display: flex;
  align-items: center;
  gap: 12px;
}
.sxp .hd b {
  font-size: 22px;
  font-weight: 900;
  flex: 1;
}
.sxp .hd span {
  font-size: 14px;
  font-weight: 800;
  opacity: 0.75;
}
.sxp .sxcard {
  width: 96px;
  height: 130px;
  border-width: 6px;
  border-radius: 14px;
  padding: 4px;
  gap: 2px;
}
.sxp .sxcard b {
  font-size: 54px;
}
.sxp .sxcard.S b {
  font-size: 26px;
}
.sxp .sxcard span {
  font-size: 10px;
}
.sxdraw {
  border: 0;
  background: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  font: inherit;
  font-weight: 900;
  font-size: 20px;
  color: inherit;
  margin: 10px auto;
}
.sxdraw .sxcard.back b {
  font-size: 42px;
}
.sxdraw .sxcard {
  width: 170px;
  height: 232px;
  animation: sxwig 1s ease-in-out infinite alternate;
}
@keyframes sxwig {
  to {
    transform: rotate(3deg) scale(1.03);
  }
}
.sxopts {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 46vh;
  overflow: auto;
  padding: 2px;
}
.sxopt {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 0;
  border-radius: 14px;
  padding: 12px;
  font: inherit;
  font-weight: 800;
  font-size: 16px;
  text-align: left;
  background: rgba(127, 127, 127, 0.13);
  color: inherit;
}
.sxopt.on {
  background: var(--pc);
  color: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}
.sxopt i {
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-style: normal;
  font-weight: 900;
  color: #fff;
  background: var(--pc);
  box-shadow: 0 0 0 2px #fff;
}
.sxopt.best::after {
  content: 'Best';
  margin-left: auto;
  font-size: 15px;
  font-weight: 700;
  opacity: 0.9;
}
.sxgo {
  font-size: 22px !important;
}
.sxseg {
  display: flex;
  gap: 6px;
  margin: 6px 0 12px;
}
.sxseg button {
  flex: 1;
  border: 0;
  border-radius: 14px;
  padding: 12px 4px;
  font: inherit;
  font-weight: 900;
  font-size: 15px;
  background: rgba(127, 127, 127, 0.15);
  color: inherit;
}
.sxseg button.on {
  background: #e0243a;
  color: #fff;
}
.sxlbl {
  font-weight: 900;
  font-size: 14px;
  opacity: 0.7;
  text-transform: uppercase;
  letter-spacing: 1px;
}
.sxwait {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
  padding-top: 8px;
}
.sxwait b {
  font-size: 24px;
}
.sxwait span {
  font-size: 16px;
  font-weight: 700;
  opacity: 0.85;
}
.sxmine {
  display: flex;
  gap: 8px;
  justify-content: center;
}
.sxmine i {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-style: normal;
  font-weight: 900;
  color: #fff;
  background: var(--pc);
  opacity: 0.35;
}
.sxmine i.o {
  opacity: 0.8;
}
.sxmine i.h {
  opacity: 1;
  box-shadow: 0 0 0 3px #f2559a;
}
`);
// Sorry!: the card and the choices
const cardHTML = (c, cls) => {
  if (c == null) return `<div class="sxcard back ${cls || ''}"><b>SORRY!</b></div>`;
  const [b, t, col] = CARD[c] || [String(c), '', '#111'];
  return `<div class="sxcard ${c === 'S' ? 'S' : ''} ${cls || ''}" style="--cc:${col}"><b>${b}</b><span>${t}</span></div>`;
};
function optText(S, p, s, o) {
  const pw = n => `pawn ${n + 1}`,
    who = q => (q === L.seat ? 'your' : playerName(S, q) + "'s");
  const where = v => (v === HOME ? ' (home!)' : v >= 100 ? ' (safety zone)' : '');
  if (o.sorry) return `Sorry! Bump ${who(o.sorry[0])} pawn ${o.sorry[1] + 1}`;
  if (o.swap) return `Swap ${pw(o.swap[0])} with ${who(o.swap[1])} pawn ${o.swap[2] + 1}`;
  if (o.start) return `Start ${pw(o.moves[0][0])}`;
  if (o.moves && o.moves.length === 2)
    return `Pawn ${o.moves[0][0] + 1} +${o.parts[0]}${where(o.moves[0][1])}, ${pw(o.moves[1][0])} +${o.parts[1]}${where(o.moves[1][1])}`;
  if (o.moves && o.moves.length) {
    const n = o.parts && o.parts[0];
    return `Pawn ${o.moves[0][0] + 1}: ${n < 0 ? 'back ' + -n : 'forward ' + n}${where(o.moves[0][1])}`;
  }
  return o.t;
}
const lead = o => (o.swap ? o.swap[0] : o.moves && o.moves.length ? o.moves[0][0] : 0);

/* a small live board for the phones: every pawn, mine with a ring and its number, and where a picked move ends */
function mapHTML(S, o) {
  const p = S.pub,
    me = L.seat,
    r = geo(p.K).w * 0.5,
    dot = (s, i, v, cls) => {
      const [x, y] = xy(p, s, v, i),
        m = s === me;
      return `<g class="${cls || ''}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${m ? `<circle r="${(r * 1.32).toFixed(1)}" fill="#2A2D3A"/>` : ''}<circle r="${(r * (m ? 1.16 : 1)).toFixed(1)}" fill="${playerColor(S, s)}" stroke="#fff" stroke-width="${m ? 7 : 5}"/>${m ? `<text y="${(r * 0.42).toFixed(1)}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${(r * 1.2).toFixed(1)}" fill="#fff">${i + 1}</text>` : ''}</g>`;
    };
  const V = geo(p.K).V,
    xs = V.map(v => v[0]),
    ys = V.map(v => v[1]),
    sz = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 24,
    vb = [(Math.max(...xs) + Math.min(...xs) - sz) / 2, (Math.max(...ys) + Math.min(...ys) - sz) / 2, sz, sz]
      .map(v => v.toFixed(0))
      .join(' ');
  let h = '';
  const order = p.P.filter(s => s !== me).concat(p.P.includes(me) ? [me] : []);
  order.forEach(s =>
    p.pawns[s].forEach((v, i) => {
      h += dot(s, i, v);
    }),
  );
  if (o && !o.skip) {
    const mv = o.swap ? [[o.swap[0], p.pawns[o.swap[1]][o.swap[2]]]] : o.moves || [];
    mv.forEach(([i, d]) => {
      const A = xy(p, me, p.pawns[me][i], i),
        B = xy(p, me, d, i);
      h +=
        `<line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}" stroke="#2A2D3A" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 20"/>` +
        dot(me, i, d, 'gh');
    });
  }
  return `<div class="sxmap" role="img" aria-label="The board"><svg viewBox="${vb}">${boardSVG(S)}${h}</svg></div>`;
}

let fK = '',
  fT = 0; // one card turns over once, it flipped again at every step of the move
function sideHTML(S) {
  const p = S.pub,
    P = p.P,
    who = p.turn,
    secs = p.phase === 'draw' || p.phase === 'pick' ? Math.max(0, Math.ceil((p.dl - L.now()) / 1000)) : 0,
    lt = p.last;
  let m = '';
  if (p.phase === 'draw')
    m = `${playerName(S, who)}${p.again ? ' draws again' : "'s turn"}<small>${S.seats && S.seats[who] && S.seats[who].bot ? 'Drawing a card' : 'Draw a card on your phone'}${secs <= 10 ? ' · ' + secs : ''}</small>`;
  else if (p.phase === 'pick')
    m = `${playerName(S, who)} drew ${p.card === 'S' ? 'a Sorry! card' : (/^(8|11)$/.test(String(p.card)) ? 'an ' : 'a ') + p.card}<small class="sxdoes">${esc((CARD[p.card] || [])[1] || 'Picking a move')}</small>`;
  else if (p.phase === 'none' && lt)
    m = `${playerName(S, lt.by)} drew ${lt.card === 'S' ? 'a Sorry! card' : (/^(8|11)$/.test(String(lt.card)) ? 'an ' : 'a ') + lt.card}<small>${lt.skip ? 'Stays where they are' : 'No move with that card'}${lt.card === 2 ? '. Draws again' : ''}</small>`;
  else if (lt)
    m = `${playerName(S, lt.by)} played ${lt.card === 'S' ? 'Sorry!' : lt.card}<small>${lt.bumped && lt.bumped.length ? lt.bumped.map(b => playerName(S, b.p)).join(', ') + ' back to Start!' : lt.slide ? 'Down the slide!' : esc((lt.t || '').replace(/^./, c => c.toUpperCase()))}</small>`;
  const c = p.phase === 'draw' ? null : p.card,
    fk = p.gid + ':' + p.left + ':' + c;
  if (fk !== fK) {
    fK = fk;
    fT = performance.now();
  }
  const fE = performance.now() - fT;
  return `<div class="lsb-title"><b>Sorry!</b><span>${p.np} pawns each · ${p.left} cards left</span></div>
      <div class="sxmid"${c != null && fE < 510 ? ` style="--fd:-${Math.round(fE)}ms"` : ''}>${cardHTML(c, c != null && fE < 510 ? 'flip' : '')}<div class="sxmsg">${m}</div></div>
      <div class="lsb-col-list">${P.map(s => `<div class="lsb-chip ${(s === who && p.phase !== 'anim') || (p.phase === 'anim' && lt && lt.by === s) ? 'up' : ''}" style="--pc:${playerColor(S, s)}">${L.av(s)}<span>${playerName(S, s)}</span><span class="pz">${p.pawns[s].map(v => `<i class="${v === HOME ? 'h' : v >= 0 ? 'o' : ''}"></i>`).join('')}</span><em>${p.pawns[s].filter(v => v === HOME).length}</em></div>`).join('')}</div>`;
}

// Sorry!: the board in 3D
/*
 * the board is a real 3D game board on a table, tilted toward the TV, with chunky toon pawns
 * (outlined, glossy), a ghost pawn for the picked move, pawns hopping square to square and flying
 * back to Start when bumped, and a big SORRY! slam with the bumped player's face. Rules and phones
 * unchanged.
 */
const V3 = { ld: null };
const loadT = () => V3.ld || (V3.ld = import('../c3d/vendor/three.module.min.js'));
const U = 1 / 50; // svg px -> world units (the board is 20 x 20)
function boardCanvas(S, done) {
  const p = S.pub,
    N = 2048,
    svg = boardSVG(S),
    texts = [];
  const noText = svg.replace(/<text([^>]*)>([^<]*)<\/text>/g, (m, at, tx) => {
    texts.push({ at, tx });
    return '';
  });
  const img = new Image(),
    c0 = document.createElement('canvas');
  c0.width = c0.height = N;
  const c = c0.getContext('2d');
  img.onload = () => {
    c.fillStyle = p.K === 4 ? '#FFFDF5' : '#2f6fd0';
    c.fillRect(0, 0, N, N);
    if (p.K !== 4) {
      c.fillStyle = 'rgba(255,255,255,.08)';
      for (let y = 0; y < N; y += 64)
        for (let x = ((y / 64) % 2) * 32; x < N; x += 64) {
          c.beginPath();
          c.arc(x, y, 6, 0, 7);
          c.fill();
        }
    }
    c.drawImage(img, 0, 0, N, N);
    const k = N / 1000;
    for (const { at, tx } of texts) {
      const num = n => {
          const m = at.match(new RegExp('\\b' + n + '="([-\\d.]+)"'));
          return m ? +m[1] : 0;
        },
        fs = +((at.match(/font-size:([\d.]+)px/) || [])[1] || 20),
        rot = at.match(/rotate\(([-\d.]+) ([-\d.]+) ([-\d.]+)\)/);
      c.save();
      c.scale(k, k);
      if (rot) {
        c.translate(+rot[2], +rot[3]);
        c.rotate((+rot[1] * Math.PI) / 180);
        c.translate(-rot[2], -rot[3]);
      }
      const logo = /sxlogo/.test(at);
      c.font = `${fs}px "Lavi Display",sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      if (logo) {
        c.lineJoin = 'round';
        c.lineWidth = fs * 0.16;
        c.strokeStyle = '#ffffff';
        c.strokeText(tx, num('x'), num('y'));
        c.fillStyle = '#E0243A';
        c.fillText(tx, num('x'), num('y'));
      } else {
        c.fillStyle = 'rgba(42,32,53,.78)';
        c.fillText(tx, num('x'), num('y'));
      }
      c.restore();
    }
    done(c0);
  };
  img.src =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="${N}" height="${N}">${noText}</svg>`,
    );
}
function grad3(T) {
  const gc = document.createElement('canvas');
  gc.width = 3;
  gc.height = 1;
  const gx = gc.getContext('2d');
  ['#8f84b8', '#d9d2ee', '#ffffff'].forEach((cc, i) => {
    gx.fillStyle = cc;
    gx.fillRect(i, 0, 1, 1);
  });
  const g = new T.CanvasTexture(gc);
  g.minFilter = g.magFilter = T.NearestFilter;
  g.generateMipmaps = false;
  return g;
}
function build3(el, T, S) {
  const cv = el.querySelector('canvas.sx3d'),
    p = S.pub;
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(
    (e => {
      if (!e) return Math.min(1.5, devicePixelRatio || 1);
      const r = e.getBoundingClientRect();
      return Math.max(0.5, Math.min(1, (Math.max(r.width, r.height) * Math.min(2, devicePixelRatio || 1)) / 1920));
    })(document.getElementById('tvstage')),
  );
  R.setSize(1140, 1080, false);
  R.outputColorSpace = T.SRGBColorSpace;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(30, 1140 / 1080, 0.5, 200);
  scene.add(new T.HemisphereLight('#ffffff', '#6a5a8a', 1.2));
  const sun = new T.DirectionalLight('#fff3dc', 2.0);
  sun.position.set(-12, 30, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 5, far: 80 });
  scene.add(sun);
  const fill = new T.DirectionalLight('#c9c2ff', 0.5);
  fill.position.set(14, 12, -8);
  scene.add(fill);
  const grad = grad3(T),
    toon = (cc, o) => new T.MeshToonMaterial(Object.assign({ color: cc, gradientMap: grad }, o || {})),
    INK = new T.MeshBasicMaterial({ color: '#2a1a33', side: T.BackSide });
  const outl = (m, k, mat) => {
    const o = new T.Mesh(m.geometry, mat || INK);
    o.scale.setScalar(k || 1.06);
    m.add(o);
    return m;
  };
  // the table: a round wooden top with a soft rim
  const wood = document.createElement('canvas');
  wood.width = wood.height = 512;
  {
    const x = wood.getContext('2d');
    // planks, each with its own tone, a dark seam and a thin light edge
    for (let i = 0; i < 4; i++) {
      const y = i * 128;
      x.fillStyle = ['#bd7e48', '#b27340', '#c4864f', '#b87944'][i];
      x.fillRect(0, y, 512, 128);
      for (let k = 0; k < 26; k++) {
        x.strokeStyle = `rgba(${90 + Math.random() * 40},${50 + Math.random() * 20},20,.2)`;
        x.lineWidth = 1 + Math.random() * 2.5;
        const g = y + 6 + Math.random() * 116;
        x.beginPath();
        x.moveTo(0, g);
        x.bezierCurveTo(170, g + Math.random() * 12 - 6, 340, g + Math.random() * 12 - 6, 512, g);
        x.stroke();
      }
      x.fillStyle = 'rgba(70,32,10,.5)';
      x.fillRect(0, y, 512, 3);
      x.fillStyle = 'rgba(255,224,180,.28)';
      x.fillRect(0, y + 3, 512, 2);
    }
  }
  const wt = new T.CanvasTexture(wood);
  wt.colorSpace = T.SRGBColorSpace;
  wt.wrapS = wt.wrapT = T.RepeatWrapping;
  wt.repeat.set(3, 3);
  const table = new T.Mesh(new T.CylinderGeometry(26, 26, 1.2, 64), toon('#ffffff', { map: wt }));
  table.position.y = -0.6 - 0.5;
  table.receiveShadow = true;
  scene.add(table);
  // the board: a thick slab, printed top, red edges
  const top = new T.MeshLambertMaterial({ color: '#ffffff' }),
    edge = toon('#E0243A');
  const slab = new T.Mesh(new T.BoxGeometry(20.8, 0.5, 20.8), [edge, edge, top, edge, edge, edge]);
  slab.position.y = -0.25;
  slab.receiveShadow = true;
  slab.castShadow = true;
  scene.add(slab);
  {
    const o = new T.Mesh(new T.BoxGeometry(20.8, 0.5, 20.8), INK);
    o.scale.set(1.006, 1.08, 1.006);
    slab.add(o);
  }
  boardCanvas(S, c => {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    top.map = t;
    top.needsUpdate = true;
    G.ready = true;
  });
  // two piles in the middle: the red one to draw from, and the card that was just drawn, face up beside it
  const cw = geo(p.K).w * U * 1.6,
    cl = cw * 1.42,
    midZ = (p.K === 4 ? 500 : 452) * U - 10 + geo(p.K).w * U * 1.23,
    cardX = geo(p.K).w * U * 1.2,
    cardG = new T.BoxGeometry(cw, 0.05, cl);
  const face = (code, back) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 364;
    const x = c.getContext('2d'),
      [word] = CARD[code] || ['Sorry!'];
    if (!back) {
      // it lies on its back after the turn, so its print stands on its head here
      x.translate(256, 364);
      x.rotate(Math.PI);
    }
    x.fillStyle = '#fff';
    x.fillRect(0, 0, 256, 364);
    x.fillStyle = back ? '#E0243A' : '#F2559A';
    x.beginPath();
    x.roundRect(14, 14, 228, 336, 22);
    x.fill();
    if (!back) {
      x.fillStyle = '#fff';
      x.beginPath();
      x.roundRect(28, 28, 200, 308, 14);
      x.fill();
    }
    x.fillStyle = back ? '#fff' : code === 'S' ? '#E0243A' : '#2A2035';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = `${back || code === 'S' ? 66 : 190}px "Lavi Display",sans-serif`;
    x.fillText(back ? 'SORRY!' : word, 128, 192, 196);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return new T.MeshLambertMaterial({ map: t });
  };
  const white = new T.MeshLambertMaterial({ color: '#f4eee6' }),
    backM = face('S', true),
    faces = {};
  const pile = new T.Group();
  for (let i = 0; i < 7; i++) {
    const cd = new T.Mesh(cardG, [white, white, backM, backM, white, white]);
    cd.position.set(0.012 * i, 0.03 + i * 0.06, -0.01 * i);
    cd.rotation.y = Math.sin(i * 7) * 0.05;
    cd.castShadow = cd.receiveShadow = true;
    pile.add(cd);
  }
  pile.position.set(-cardX, 0, midZ);
  scene.add(pile);
  const drawn = new T.Mesh(cardG, [white, white, backM, backM, white, white]);
  drawn.castShadow = true;
  drawn.visible = false;
  scene.add(drawn);
  let drawnKey = '',
    drawnAt = 0;
  // the drawn card lifts off the pile, turns over in the air and lands face up on the other spot
  const showCard = (code, key) => {
    if (code == null) return;
    if (key !== drawnKey) {
      drawnAt = drawnKey ? performance.now() : 0;
      drawnKey = key;
      drawn.material[3] = faces[code] || (faces[code] = face(code));
      drawn.visible = true;
    }
    const k = Math.min(1, (performance.now() - drawnAt) / 620),
      e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    drawn.position.set(
      -cardX + 2 * cardX * e,
      0.05 + 0.42 * (1 - e) + Math.sin(k * Math.PI) * 4.2,
      midZ + Math.sin(k * Math.PI) * 1.2,
    );
    drawn.rotation.set(0, 0.05, Math.PI * e);
    drawn.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.5);
  };
  // pawns: classic Sorry! shape (lathe), toon + outline + gloss, a number on top
  const prof = [
    [0, 0],
    [0.46, 0],
    [0.5, 0.06],
    [0.46, 0.16],
    [0.3, 0.24],
    [0.22, 0.5],
    [0.17, 0.74],
    [0.27, 0.8],
    [0.27, 0.86],
    [0.15, 0.9],
    [0.0, 0.9],
  ].map(([x, y]) => new T.Vector2(x, y));
  const pawnG = new T.LatheGeometry(prof, 28),
    headG = new T.SphereGeometry(0.27, 24, 16),
    ringG = new T.RingGeometry(0.55, 0.72, 36);
  const numTex = n => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#ffffff';
    x.beginPath();
    x.arc(64, 64, 60, 0, 7);
    x.fill();
    x.font = '92px "Lavi Display",sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#2A2035';
    x.fillText(String(n), 64, 70);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const NT = [1, 2, 3, 4].map(numTex);
  const blobG = new T.PlaneGeometry(2.5, 2.5),
    blobM = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d'),
        q = x.createRadialGradient(32, 32, 6, 32, 32, 32);
      q.addColorStop(0, 'rgba(40,20,30,.62)');
      q.addColorStop(0.55, 'rgba(40,20,30,.3)');
      q.addColorStop(1, 'rgba(40,20,30,0)');
      x.fillStyle = q;
      x.fillRect(0, 0, 64, 64);
      return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false });
    })();
  // a soft window light to mirror in the pawns
  const shine = (() => {
    const room = new T.Scene(),
      lamp = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshBasicMaterial({ color: '#ffffff' }));
    room.background = new T.Color('#8f7f98');
    lamp.position.set(-3, 7, 3);
    lamp.lookAt(0, 0, 0);
    lamp.material.side = T.DoubleSide;
    room.add(lamp);
    const maker = new T.PMREMGenerator(R),
      map = maker.fromScene(room, 0.03).texture;
    maker.dispose();
    return map;
  })();
  function pawn(col, i, ghost, st) {
    const g = new T.Group(),
      m = ghost
        ? new T.MeshToonMaterial({
            color: col,
            gradientMap: grad,
            transparent: true,
            opacity: 0.45,
            depthWrite: false,
          })
        : new T.MeshPhysicalMaterial({
            color: col,
            roughness: 0.34,
            clearcoat: 0.8,
            clearcoatRoughness: 0.18,
            envMap: shine,
            envMapIntensity: 0.5,
          });
    const body = new T.Mesh(pawnG, m);
    body.scale.setScalar(1.45);
    body.castShadow = !ghost;
    g.add(body);
    const head = new T.Mesh(headG, m);
    head.position.y = 1.45 * 1.08;
    head.scale.setScalar(1.45);
    head.castShadow = !ghost;
    g.add(head);
    if (!ghost) {
      const bl = new T.Mesh(blobG, blobM);
      bl.rotation.x = -Math.PI / 2;
      bl.position.y = 0.025;
      bl.renderOrder = 1;
      g.add(bl);
      g.userData.bl = bl;
    }
    if (!ghost) {
      outl(body, 1.07);
      outl(head, 1.1);
      const gl = new T.Mesh(
        new T.SphereGeometry(0.07, 10, 8),
        new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }),
      );
      gl.position.set(-0.16, 1.45 * 1.08 + 0.2, 0.14);
      g.add(gl);
      const nd = new T.Mesh(
        new T.CircleGeometry(0.24, 24),
        new T.MeshBasicMaterial({ map: NT[i % 4], transparent: true }),
      );
      nd.rotation.x = -Math.PI / 2;
      nd.position.y = 1.45 * 1.08 + 0.4;
      g.add(nd);
    }
    const ring = new T.Mesh(
      ringG,
      new T.MeshBasicMaterial({ color: '#FFD447', transparent: true, opacity: 0.95, depthWrite: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    ring.visible = !!ghost;
    g.add(ring);
    g.userData.ring = ring;
    if (st && !ghost && window.GameItems) attempt(() => GameItems.pawnDeco(T, g, col, st, toon, outl));
    scene.add(g);
    return g;
  }
  const pw = {};
  p.P.forEach(s =>
    p.pawns[s].forEach((v, i) => {
      pw[s + i] = (g => pawn(g.col, i, false, g.st))(
        window.GameItems
          ? GameItems.forSeat(S, s, 'pawn', playerColor(S, s), playerColor, true)
          : { col: playerColor(S, s), st: '' },
      );
    }),
  );
  const ghosts = [];
  for (let i = 0; i < 4; i++) {
    const g = pawn('#ffffff', i, true);
    g.visible = false;
    ghosts.push(g);
  }
  // a trail of dots from the pawn to where the picked move ends
  const steps = Array.from({ length: 26 }, () => {
    const m = new T.Mesh(
      new T.CircleGeometry(0.2, 20),
      new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false }),
    );
    m.rotation.x = -Math.PI / 2;
    m.visible = false;
    m.renderOrder = 2;
    scene.add(m);
    return m;
  });
  // camera: looking down the board toward the TV, slight angle
  const cy = (p.K === 4 ? 500 : 452) * U - 10;
  const SC = [35.5, 13.2, p.K === 4 ? 33.6 : 33];
  cam.position.set(0, SC[0], cy + SC[1]);
  cam.lookAt(0, 0, cy + (p.K === 4 ? 0.55 : 0.9));
  cam.fov = SC[2];
  // sxbig
  cam.updateProjectionMatrix();
  const G = { T, R, scene, cam, pw, ghosts, steps, showCard, ready: false, pawn, v: new T.Vector3() };
  return G;
}

// Sorry!: one frame
const P3 = (x, y) => [x * U - 10, y * U - 10];
function frame(el, S) {
  const p = S.pub;
  if (!p || !p.P) return;
  if (p.phase === 'setup') {
    if (el.boardView) {
      attempt(() => el.boardView.R.dispose());
      el.boardView = null;
    }
    return paint(
      el,
      `<div class="sxtv"><div class="sxset"><div class="sxset-ban">Sorry!</div><p>Draw a card, move a pawn, bump them back to Start.</p>
      <div class="ppl">${p.P.map(s => `<div style="--pc:${playerColor(S, s)}">${L.av(s)}<span>${playerName(S, s)}</span></div>`).join('')}</div>
      <p>${p.K === 5 ? 'Five players: the five-sided board' : 'The classic board'} · ${p.np} pawns each</p>
      <div class="how"><div><b>Draw</b>Tap Draw on your phone when it's your turn</div><div><b>Move</b>Pick a move on your phone, then tap Move</div><div><b>Home</b>First to get every pawn home wins</div></div>
      <p class="sxset-go">${playerName(S, p.P[0])} picks how many pawns and starts on their phone</p></div></div>`,
    );
  }
  const key = p.K + ':' + p.P.join(',') + ':' + p.np + ':' + p.P.map(s => playerColor(S, s)).join(',');
  if (!el.querySelector('.sxtv.play') || el.boardKey !== key) {
    el.boardKey = key;
    el.drawnPage = null;
    if (el.boardView) {
      attempt(() => el.boardView.R.dispose());
      el.boardView = null;
    }
    L.paint(
      el,
      `<div class="sxtv play"><canvas class="sx3d" width="1140" height="1080"></canvas><div class="sxfx"></div><div class="sxside lsb"></div><div class="sxslam"></div></div>`,
    );
    Promise.all([loadT(), document.fonts ? document.fonts.load('40px "Lavi Display"').catch(() => {}) : 0])
      .then(([T]) => {
        if (el.querySelector('canvas.sx3d') && el.boardKey === key) el.boardView = build3(el, T, L.state);
      })
      .catch(() => {});
  }
  paint(el.querySelector('.sxside'), sideHTML(S));
  const G = el.boardView;
  // preview of the picked move: ghost pawns on the board
  const o = p.phase === 'pick' ? p.opts[p.sel >= 0 ? p.sel : p.best] : null;
  const ghostAt = [];
  if (o) {
    const s = p.turn;
    (o.swap ? [] : o.moves || []).forEach(([i, d]) => ghostAt.push(xy(p, s, d, i)));
    if (o.swap) ghostAt.push(xy(p, o.swap[1], p.pawns[o.swap[1]][o.swap[2]], o.swap[2]));
  }
  // pawns (with the last move animated)
  const lt = p.last,
    t = lt && lt.t0 ? L.now() - lt.t0 : 1e9,
    MV0 = 450;
  const over = {};
  let moveEnd = MV0;
  if (lt && lt.steps && t < 6000) {
    lt.steps.forEach(st => {
      const pts = path(p, st),
        dur = st.jump ? 700 : Math.max(1, pts.length - 1) * 160 + (st.to !== st.land && st.land != null ? 450 : 0);
      moveEnd = Math.max(moveEnd, MV0 + dur);
      const sld = !st.jump && st.to !== st.land && st.land != null && pts.length > 1,
        nh = pts.length - 1 - (sld ? 1 : 0),
        tt = Math.max(0, t - MV0),
        hopT = nh * 160,
        onS = sld && tt >= hopT,
        u = Math.min(1, tt / dur),
        f = st.jump
          ? u * (pts.length - 1)
          : onS
            ? nh + Math.min(1, (tt - hopT) / (dur - hopT))
            : Math.min(nh, tt / 160),
        k = Math.min(pts.length - 2, Math.floor(f)),
        r = f - k;
      const A = xy(p, st.p, pts[Math.max(0, k)], st.i),
        B = xy(p, st.p, pts[Math.min(pts.length - 1, k + 1)], st.i),
        e = st.jump || onS ? (r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2) : r,
        dl = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1,
        aft = (t - MV0 - dur) / 260,
        go = tt > 0 && u < 1;
      over[st.p + st.i] = {
        x: A[0] + (B[0] - A[0]) * e,
        y: A[1] + (B[1] - A[1]) * e,
        lift: st.jump ? Math.sin(u * Math.PI) * 60 : onS ? 0 : Math.sin(r * Math.PI) * 22 * (u < 1 ? 1 : 0),
        dx: (B[0] - A[0]) / dl,
        dy: (B[1] - A[1]) / dl,
        tilt: !go
          ? 0
          : onS
            ? -0.3 * Math.sin(Math.PI * Math.min(1, r * 1.15))
            : st.jump
              ? 0.32 * Math.cos(u * Math.PI) * Math.sin(u * Math.PI) * 2
              : 0.13,
        sq:
          aft > 0 && aft < 1
            ? 1 - 0.2 * Math.sin(aft * Math.PI) * (1 - aft * 0.4)
            : go && !onS
              ? st.jump
                ? 1 + 0.12 * Math.sin(u * Math.PI)
                : 0.84 + 0.24 * Math.sin(r * Math.PI)
              : 1,
      };
    });
    (lt.bumped || []).forEach(b => {
      const u = Math.max(0, Math.min(1, (t - moveEnd) / 650)),
        A = xy(p, b.p, b.from, b.i),
        B = xy(p, b.p, -1, b.i);
      const aft = (t - moveEnd - 650) / 280;
      over[b.p + b.i] = {
        sq: aft > 0 && aft < 1 ? 1 - 0.26 * Math.sin(aft * Math.PI) * (1 - aft * 0.4) : 1,
        x: A[0] + (B[0] - A[0]) * u,
        y: A[1] + (B[1] - A[1]) * u,
        lift: Math.sin(u * Math.PI) * 150,
        spin: u < 1 && u > 0 ? u * Math.PI * 4 : 0,
      };
    });
  }
  const now = performance.now() / 1000;
  if (G) {
    p.P.forEach(s =>
      p.pawns[s].forEach((v, i) => {
        const g = G.pw[s + i];
        if (!g) return;
        const ov = over[s + i];
        let x,
          y,
          lift = 0;
        if (ov) {
          x = ov.x;
          y = ov.y;
          lift = ov.lift;
        } else [x, y] = xy(p, s, v, i);
        const [X, Z] = P3(x, y),
          hl = !!(o && (o.swap ? o.swap[0] === i : (o.moves || []).some(m => m[0] === i)) && s === p.turn);
        g.position.set(X, lift * U + (hl ? 0.25 + Math.sin(now * 5) * 0.2 : 0), Z);
        g.rotation.set(0, ov && ov.spin ? ov.spin : 0, ov && ov.spin ? Math.sin(ov.spin) * 0.5 : 0);
        g.userData.ring.visible = hl;
        {
          const tg = !ov && (v === HOME || v === -1) ? (p.K === 4 ? 0.86 : 0.66) : p.K === 4 ? 1 : 0.86,
            ps = g.userData.ps == null ? tg : g.userData.ps + (tg - g.userData.ps) * 0.16;
          g.userData.ps = Math.abs(tg - ps) < 0.004 ? tg : ps;
          g.scale.setScalar(g.userData.ps);
        }
        if (ov) {
          if (ov.tilt) {
            g.rotation.x += ov.dy * ov.tilt;
            g.rotation.z -= ov.dx * ov.tilt;
          }
          const q = ov.sq || 1;
          if (q !== 1) {
            const z = g.userData.ps;
            g.scale.set(z / Math.sqrt(q), z * q, z / Math.sqrt(q));
          }
        }
        if (g.userData.bl) {
          g.userData.bl.position.y = 0.025 - g.position.y / g.scale.y;
          g.userData.bl.scale.setScalar(1 + g.position.y * 0.12);
        }
      }),
    );
    G.ghosts.forEach((g, k) => {
      const a = ghostAt[k];
      g.visible = !!a;
      if (a) {
        const [X, Z] = P3(a[0], a[1]);
        g.position.set(X, 0, Z);
        g.children.forEach(m => {
          if (m.material && m.material.color && m !== g.userData.ring) m.material.color.set(playerColor(S, p.turn));
        });
        g.userData.ring.material.color.set(playerColor(S, p.turn));
        g.userData.ring.scale.setScalar(1 + Math.sin(now * 6) * 0.12);
      }
    });
    G.showCard(
      p.phase === 'draw' ? (lt ? lt.card : null) : p.card,
      p.phase === 'draw' ? G.cardKey : (G.cardKey = p.gid + ':' + p.left),
    );
    const dots = [];
    if (o && !o.swap && !o.skip)
      (o.moves || []).forEach(([i, d], k) => {
        const way = path(p, {
          p: p.turn,
          i,
          from: p.pawns[p.turn][i],
          to: d,
          n: (o.parts || [])[k],
          jump: !!o.sorry || !!o.start,
        });
        way.slice(1, -1).forEach(v => dots.push(xy(p, p.turn, v, i)));
      });
    G.steps.forEach((m, k) => {
      const at = dots[k];
      m.visible = !!at;
      if (!at) return;
      const [X, Z] = P3(at[0], at[1]);
      m.position.set(X, 0.04, Z);
      m.material.color.set(playerColor(S, p.turn));
      m.scale.setScalar(1 + 0.45 * Math.max(0, Math.sin(now * 6 - k * 0.7)));
    });
    G.R.render(G.scene, G.cam);
  }
  // where a board point is on the screen (for the popups)
  const scr = at => {
    if (!G) return [570, 540];
    const [X, Z] = P3(at[0], at[1]);
    G.v.set(X, 1.6, Z).project(G.cam);
    return [((G.v.x + 1) / 2) * 1140, ((1 - G.v.y) / 2) * 1080];
  };
  // sounds + popups + the SORRY! slam, once per move
  if (lt && lt.n !== el.moveSeen) {
    const first = el.moveSeen == null;
    el.moveSeen = lt.n;
    el.effectsNow = { n: lt.n, done: {}, first };
    if (!first) {
      L.sfx('tap');
    }
  }
  const fx = el.effectsNow;
  if (fx && lt && fx.n === lt.n && t < 6000) {
    const pop = (k, txt, at) => {
      if (fx.done[k]) return;
      fx.done[k] = 1;
      const b = el.querySelector('.sxfx');
      if (!b) return;
      const d = document.createElement('div');
      d.className = 'sxpop';
      d.textContent = txt;
      const q = scr(at);
      d.style.left = q[0] + 'px';
      d.style.top = q[1] + 'px';
      b.appendChild(d);
      setTimeout(() => d.remove(), 1300);
    };
    const s0 = lt.steps && lt.steps[0];
    if (s0 && t > moveEnd - 100) {
      if (lt.bumped && lt.bumped.length) {
        pop('b', lt.card === 'S' ? 'SORRY!' : 'BUMP!', xy(p, s0.p, s0.to, s0.i));
        if (!fx.done.bs) {
          fx.done.bs = 1;
          L.sfx('pop');
          if (!fx.first) {
            const sl = el.querySelector('.sxslam');
            if (sl) {
              L.paint(
                sl,
                `<div class="sxslam-in">${lt.bumped.map(b => `<span style="--pc:${playerColor(S, b.p)}">${L.av(b.p)}</span>`).join('')}<div><b>SORRY!${'\u200b'.repeat(7)}</b><em>${L.andList(lt.bumped.map(b => playerName(S, b.p)))} back to Start</em></div></div>`,
              );
              clearTimeout(el.slideTimer);
              el.slideTimer = setTimeout(() => {
                if (sl.isConnected) sl.innerHTML = '';
              }, 2400);
            }
          }
        }
      } else if (lt.slide) {
        pop('s', 'SLIDE!', xy(p, s0.p, s0.to, s0.i));
        if (!fx.done.ss) {
          fx.done.ss = 1;
          L.sfx('reveal');
        }
      } else if (lt.steps.some(x => x.to === HOME)) {
        if (!fx.done.hs) {
          fx.done.hs = 1;
          const home = p.pawns[s0.p].filter(v => v === HOME).length;
          if (!fx.first)
            L.moment({
              key: `sorry-home:${p.gid}:${lt.n}`,
              seat: s0.p,
              word: 'Home!',
              note: `${(S.names || {})[s0.p] || ''} has ${home} of ${p.np} home`,
              x: L.onePhone ? 50 : 29.5,
              y: 46,
              ms: 1700,
            });
          L.sfx('right');
        }
      }
    }
  }
}
window.sorryScene = () => {
  const el = document.querySelector('.sxtv') && document.querySelector('.sxtv').parentNode;
  return el && el.boardView;
};

// Sorry!: the game itself
L.game('tvsorry', {
  title: 'Sorry!',
  hideHost: true,
  noBubble: true,
  noLeadBan: true,
  tv(el, S) {
    const run = () => {
      const S2 = L.state;
      if (!S2 || S2.key !== 'tvsorry' || !el.isConnected) {
        el.frameRequest = 0;
        const g = el.boardView;
        el.boardView = null;
        el.boardKey = null;
        attempt(() => g?.R.dispose());
        return;
      }
      el.ranAt = performance.now();
      frame(el, S2);
      el.frameRequest = requestAnimationFrame(run);
    };
    if (el.frameRequest && performance.now() - el.ranAt < 700) return;
    cancelAnimationFrame(el.frameRequest);
    run();
  },
  ph(el, S) {
    const p = S.pub,
      me = L.seat;
    if (p.over)
      return paint(
        el,
        `<div class="sxwait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'All your pawns are home!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    if (!p.P.includes(me)) return paint(el, `<div class="sxwait"><b>Watch the TV</b><span>Sorry! is on</span></div>`);
    const col = playerColor(S, me),
      mine = `<div class="sxmine" style="--pc:${col}">${p.pawns[me].map((v, i) => `<i class="${v === HOME ? 'h' : v >= 0 ? 'o' : ''}">${i + 1}</i>`).join('')}</div>`;
    if (p.phase === 'setup') {
      if (me !== p.P[0])
        return paint(
          el,
          `<div class="sxwait">${L.fig(me, 'happy')}<b>Sorry!</b><span>${playerName(S, p.P[0])} picks how many pawns and starts.</span></div>`,
        );
      return paint(
        el,
        `<h1 class="h">Sorry!</h1><p class="hs">Draw a card, move a pawn, bump everyone back to Start.</p>
          <div class="sxlbl">Pawns each</div><div class="sxseg">${[
            [4, '4 (classic)'],
            [3, '3'],
            [2, '2 (quick)'],
          ]
            .map(([v, t]) => `<button class="${p.np === v ? 'on' : ''}" data-a="sx-np" data-v="${v}">${t}</button>`)
            .join('')}</div>
          <p class="hs">About ${Math.round(({ 2: 5, 3: 9, 4: 13 }[p.np] * p.P.length * 0.6 + 3) / 5) * 5} minutes with ${p.P.length} players.${p.P.length === 5 ? ' Five players play on a five-sided board.' : ''}</p><button class="btn pink" data-a="sx-go">Start</button>`,
      );
    }
    const myTurn = p.turn === me;
    if (myTurn && p.phase === 'draw')
      return paint(
        el,
        `<div class="sxp"><div class="hd"><b>${p.again ? 'Draw again!' : 'Your turn!'}</b></div><button class="sxdraw" data-a="sx-draw">${cardHTML(null)}<span>Tap to draw a card</span></button>${L.onePhone ? mine : mapHTML(S)}</div>`,
      );
    if (myTurn && p.phase === 'pick') {
      const sel =
        el.optionPicked != null && el.optionPickedFor === p.dl && el.optionPicked < p.opts.length
          ? el.optionPicked
          : p.best;
      const list = p.opts
        .map(
          (o, i) =>
            `<button class="sxopt ${i === sel ? 'on' : ''} ${i === p.best ? 'best' : ''}" style="--pc:${col}" data-a="sx-sel" data-i="${i}"><i>${o.skip ? '–' : lead(o) + 1}</i>${esc(optText(S, p, me, o))}</button>`,
        )
        .join('');
      return paint(
        el,
        `<div class="sxp"><div class="hd">${cardHTML(p.card)}<div><b>Pick a move</b><br><span>${esc((CARD[p.card] || [])[1] || '')}</span></div></div>${L.onePhone ? '' : mapHTML(S, p.opts[sel])}<div class="sxopts">${list}</div><button class="btn pink sxgo" data-a="sx-go2" data-i="${sel}">Move!</button>${L.onePhone ? mine : ''}</div>`,
      );
    }
    const lt = p.last,
      txt =
        p.phase === 'draw' || p.phase === 'pick'
          ? `${playerName(S, p.turn)}'s turn`
          : lt
            ? `${playerName(S, lt.by)} played ${lt.card === 'S' ? 'Sorry!' : lt.card}`
            : '';
    const home = p.pawns[me].filter(v => v === HOME).length,
      line =
        p.phase === 'anim' && lt
          ? lt.bumped && lt.bumped.length
            ? `${L.andList(lt.bumped.map(b => (b.p === me ? 'You' : playerName(S, b.p))))} back to Start!`
            : esc((lt.t || '').replace(/^./, c => c.toUpperCase()))
          : p.phase === 'draw'
            ? 'Drawing a card'
            : p.phase === 'pick'
              ? 'Picking a move'
              : 'No move with that card';
    if (L.onePhone)
      return paint(
        el,
        `<div class="sxwatch"><div class="sxnow">${cardHTML(p.phase === 'draw' ? null : p.card)}<div><b>${txt}</b><span>${line}</span></div></div>
          <div class="sxrace">${p.P.map(s => `<div class="${s === p.turn ? 'up' : ''}" style="--pc:${playerColor(S, s)}">${L.av(s)}<span>${s === me ? 'You' : playerName(S, s)}</span><em>${p.pawns[s].map(v => `<i class="${v === HOME ? 'h' : v >= 0 ? 'o' : ''}"></i>`).join('')}</em></div>`).join('')}</div></div>`,
      );
    return paint(
      el,
      `<div class="sxwait"><b>${txt}</b>${mapHTML(S)}<span>${line} · ${home} of ${p.np} home</span></div>`,
    );
  },
  act(a, b) {
    const d = (b && b.dataset) || {};
    if (a === 'sx-np') L.g('np', { v: +d.v });
    if (a === 'sx-go') L.g('go');
    if (a === 'sx-draw') {
      L.g('draw');
      L.buzz?.(20);
    }
    if (a === 'sx-sel') {
      const el = document.getElementById('gm'),
        S = L.state;
      if (el) {
        el.optionPicked = +d.i;
        el.optionPickedFor = S.pub.dl;
        el.drawnPage = null;
        GameViews.tvsorry.ph(el, S);
      }
      L.g('sel', { i: +d.i });
    }
    if (a === 'sx-go2') {
      L.g('go', { i: +d.i });
      L.buzz?.([20, 30, 40]);
    }
  },
});

})();
// Sorry!: the table behind the board
addStyles(
  'html.tv .sxtv{background:radial-gradient(ellipse at 40% 35%,#FFFFFF,#FFF0F6 45%,#FFDCEA)!important;color:#2A2D3A!important}',
);
addStyles(`
    html:not(.tv) .sxp {
      padding-top: 10px;
    }
    html:not(.tv) .sxp .sxgo {
      color: #fff !important;
    }
    html:not(.tv) .sxp .hd .sxcard {
      overflow: hidden;
      flex: none;
    }
    html:not(.tv) .sxp .hd .sxcard span {
      display: none;
    }
    html:not(.tv) .sxp .hd .sxcard b {
      margin: auto;
      flex: none;
    }
    .sxside:has(.lsb-chip:nth-child(4)) .sxcard.back b {
      font-size: 38px !important;
    }
    html:not(.tv) .sxp .hd span {
      font-size: 16px;
      opacity: 1;
    }
    html:not(.tv) .sxopt {
      font-size: 18px;
    }
  `);

