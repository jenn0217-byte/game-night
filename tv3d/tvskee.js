/* Made by tools/one-phone-screens.js from public/games/tvskee.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvskee. Change it there. */
(() => {
  // Skee-Ball: holes, sizes and words
  /*
   * Skee-Ball on the TV, arcade style. TV: a row of glowing arcade lanes (three.js); your lane is in
   * the middle, the ball rolls up the ramp, jumps the hump, lands in the rings and rolls round into its
   * hole. Your character stands at the side. detailed arcade. sharp art, real arcade. Phones: arrows
   * pick where you stand, then hold the button and swing underhand (swipe up with no motion). The
   * server scores.
   */
  const { esc } = L;
  const K = SwingKit;
  const { paint, clamp, colOf } = K;
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const BALLR = 0.038,
    A = (50 * Math.PI) / 180,
    O = [0, 1.32, -0.42],
    U = [0, Math.sin(A), -Math.cos(A)],
    N = [0, Math.cos(A), Math.sin(A)];
  const HOLE = { r50: 0.055, r40: 0.12, r30: 0.185, r20: 0.25, cup: { x: 0.26, y: 0.31, r: 0.05 } };
  const DROP = {
    h50: [0, 0],
    h40: [0, -0.0875],
    h30: [0, -0.1525],
    h20: [0, -0.2175],
    h10: [0, -0.278],
    c100l: [-0.26, 0.31],
    c100r: [0.26, 0.31],
  };
  const RMID = { h40: 0.0875, h30: 0.1525, h20: 0.2175, h10: 0.278 };
  const laneY = z => 0.75 + ((3.0 - z) / 2.7) * 0.2;
  const say = b =>
    !b ? '' : b.back ? 'Rolled back' : b.v === 100 ? '100!' : b.net ? `Off the net, ${b.v}` : String(b.v);

  // Skee-Ball: the target and the total
  /* the target as a small picture, with a numbered ball where each one landed (TV card, phone pad and phone pages) */
  const targetPic = (balls, col, last) => {
    const ring = (r, fill) => `<circle r="${r * 1000}" fill="${fill}" stroke="#fff" stroke-width="7"/>`;
    const num = (t, y, x) =>
      `<text x="${x || 0}" y="${-y * 1000 + 16}" font-size="46" stroke="#2a1238" stroke-width="9">${t}</text>`;
    const cup = side =>
      `<circle cx="${side * HOLE.cup.x * 1000}" cy="${-HOLE.cup.y * 1000}" r="50" fill="#0b0610" stroke="#ffd84a" stroke-width="14"/>${num(100, HOLE.cup.y - 0.09, side * HOLE.cup.x * 1000)}`;
    const marks = (balls || [])
      .map((b, i) =>
        b.back
          ? ''
          : `<g class="sbmk${last && i === balls.length - 1 ? ' new' : ''}" style="--pc:${col}" transform="translate(${b.x * 1000} ${-b.y * 1000})"><circle r="33" fill="var(--pc)" stroke="#fff" stroke-width="8"/><text y="13" font-size="38">${i + 1}</text></g>`,
      )
      .join('');
    return `<svg class="sbpic" viewBox="-370 -400 740 700" aria-hidden="true"><rect x="-366" y="-396" width="732" height="692" rx="52" fill="#3b1d52" stroke="#fff" stroke-width="8"/>${ring(HOLE.r20, '#e0408a')}${ring(HOLE.r30, '#ffb627')}${ring(HOLE.r40, '#3dc6f0')}${ring(HOLE.r50, '#7bd34d')}${num(50, 0)}${num(40, 0.0875)}${num(30, 0.1525)}${num(20, 0.2175)}${num(10, -0.05, -308)}${num(10, -0.05, 308)}${cup(-1)}${cup(1)}${marks}</svg>`;
  };
  const turnTotal = balls => balls.reduce((sum, b) => sum + b.v, 0);
  /* what the player rolling now is chasing: only said in the last turn, and only while it can still be done */
  const chase = p => {
    const cur = p.P[p.cur],
      others = p.P.filter(s => s !== cur);
    if (p.frame < p.frames - 1 || !others.length) return '';
    const need = Math.max(...others.map(s => p.scores[s])) - p.scores[cur] + 10,
      left = 3 - p.balls.length;
    if (need <= 0) return 'In the lead!';
    return left > 0 && need <= left * 100 ? `${need} more takes the lead` : '';
  };

  addStyles(`
/* Skee-Ball: how the TV and the phones look */
.sbtv {
  position: absolute;
  inset: 0;
  background: #1a0d26;
  overflow: hidden;
  font-family: inherit;
}
.sbtv canvas.sbcv {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.sbhud {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.sbload {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 44px;
  font-weight: 900;
  color: #fff;
}
.sbban {
  position: absolute;
  left: 0;
  top: 40px;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 12px 70px 12px 36px;
  background: linear-gradient(#6a2a8c, #3a1450);
  color: #fff;
  clip-path: polygon(0 0, 100% 0, calc(100% - 40px) 100%, 0 100%);
  box-shadow: 0 6px 0 rgba(0, 0, 0, 0.25);
  animation: sbin 0.35s both;
}
.sbban .av {
  width: 70px;
  height: 70px;
  flex: none;
  overflow: hidden;
  display: grid;
}
.sbban .av > * {
  width: 100% !important;
  height: 100% !important;
}
.sbban b {
  font-size: 44px;
  font-weight: 900;
}
.sbban span {
  font-size: 24px;
  font-weight: 700;
  opacity: 0.88;
  display: block;
}
.sbballs {
  display: flex;
  gap: 10px;
  margin-left: 10px;
}
.sbballs i {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff, var(--pc) 45%, #3a2a1a);
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.3);
}
.sbballs i.used {
  opacity: 0.18;
}
.sbboard {
  position: absolute;
  right: 28px;
  top: 30px;
  min-width: 330px;
  background: rgba(255, 248, 236, 0.95);
  border-radius: 22px;
  padding: 12px 16px;
  color: #2a1238;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
}
.sbboard h3 {
  margin: 0 0 6px;
  font-size: 20px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #8a3fb0;
}
.sbboard div {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 8px;
  border-radius: 12px;
  font-size: 26px;
  font-weight: 900;
}
.sbboard div.cur {
  background: color-mix(in srgb, var(--pc) 25%, transparent);
}
.sbboard .av {
  width: 42px !important;
  height: 42px !important;
  flex: none;
  overflow: hidden;
  display: grid;
}
.sbboard .av > * {
  width: 100% !important;
  height: 100% !important;
}
.sbboard div b {
  margin-left: auto;
  font-size: 32px;
}
.sbfig {
  position: absolute;
  left: 30px;
  bottom: 0;
  width: 330px;
  height: 470px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  filter: drop-shadow(0 14px 14px rgba(0, 0, 0, 0.4));
}
.sbfig .fig {
  width: 100%;
  height: 100%;
}
.sbprompt {
  position: absolute;
  left: 50%;
  bottom: 40px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 14px 36px 14px 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.95);
  color: #2a1238;
  font-size: 30px;
  font-weight: 900;
  box-shadow: 0 8px 0 rgba(0, 0, 0, 0.25);
  white-space: nowrap;
}
.sbprompt .ph {
  width: 50px;
  height: 76px;
  border-radius: 12px;
  background: #2a1238;
  position: relative;
  flex: none;
}
.sbprompt .ph:after {
  content: '';
  position: absolute;
  inset: 8px 6px 16px;
  border-radius: 5px;
  background: #ffb627;
}
.sbprompt.go {
  background: #ffc1da;
}
.sbprompt.go .ph {
  animation: sbswing 0.7s ease-in-out infinite;
  transform-origin: 50% 0;
}
.sbpop {
  position: absolute;
  left: 50%;
  top: 74%;
  transform: translate(-50%, -50%);
  font-size: 160px;
  font-weight: 900;
  color: #ffc1da;
  -webkit-text-stroke: 9px #2a1238;
  paint-order: stroke fill;
  text-shadow: 0 10px 0 rgba(0, 0, 0, 0.35);
  white-space: nowrap;
  animation: sbpop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
.sbpop.small {
  font-size: 110px;
  color: #fff;
}
.sbpop.big {
  color: #ff5fa2;
  font-size: 190px;
}
.sbpop.back {
  color: #b9a6c8;
  font-size: 100px;
}
.sbtally {
  position: absolute;
  left: 50%;
  bottom: 36px;
  transform: translateX(-50%);
  display: flex;
  gap: 14px;
  align-items: stretch;
  background: rgba(255, 248, 236, 0.96);
  border-radius: 24px;
  padding: 14px 18px;
  color: #2a1238;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
  animation: sbup 0.4s both;
}
.sbtally span {
  min-width: 120px;
  text-align: center;
  border-radius: 14px;
  background: #efe2f5;
  padding: 8px 10px;
  font-size: 40px;
  font-weight: 900;
}
.sbtally span small {
  display: block;
  font-size: 16px;
  opacity: 0.7;
}
.sbtally b {
  min-width: 150px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: #2a1238;
  color: #fff;
  font-size: 46px;
  font-weight: 900;
}
.sbsetup {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 36px 70px;
  border-radius: 40px;
  background: rgba(255, 248, 236, 0.95);
  color: #2a1238;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.45);
  animation: sbup2 0.45s both;
}
.sbsetup h1 {
  font-size: 96px;
  margin: 0;
  font-weight: 900;
  color: #e0408a;
  -webkit-text-stroke: 3px #fff;
}
.sbsetup p {
  font-size: 30px;
  font-weight: 700;
  margin: 0;
  text-align: center;
}
.sbsetup .ppl {
  display: flex;
  gap: 16px;
}
.sbsetup .ppl .fig {
  width: 110px;
  height: 150px;
}
.sbsetup .ppl div {
  text-align: center;
  font-weight: 900;
  font-size: 22px;
}
.sbpic {
  display: block;
  width: 100%;
  height: auto;
}
.sbpic text {
  fill: #fff;
  font-weight: 900;
  font-family: Fredoka, ui-rounded, system-ui, sans-serif;
  text-anchor: middle;
  paint-order: stroke fill;
  stroke-linejoin: round;
}
.sbmk circle {
  transform-box: fill-box;
}
.sbmk.new circle {
  animation: sbmk 0.45s cubic-bezier(0.3, 1.7, 0.5, 1);
}
.sbcard {
  position: absolute;
  right: 44px;
  bottom: 44px;
  width: 320px;
  padding: 16px 16px 14px;
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.96);
  color: #2a1238;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  text-align: center;
  font-weight: 900;
}
.sbcard .sbrow {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 12px;
}
.sbcard .sbrow span {
  flex: 1;
  padding: 6px 0;
  border-radius: 14px;
  background: #efe2f5;
  font-size: 34px;
  line-height: 1.15;
}
.sbcard .sbrow span.wait {
  color: transparent;
  box-shadow: inset 0 0 0 4px #d9c6e4;
  background: none;
}
.sbcard p {
  margin: 10px 0 0;
  font-size: 27px;
  line-height: 1.15;
  color: #c2337a;
}
.sbburst {
  position: absolute;
  left: 50%;
  top: 50%;
}
.sbburst i {
  position: absolute;
  width: 26px;
  height: 26px;
  margin: -13px;
  border-radius: 8px;
  background: var(--c);
  animation: sbburst 0.95s cubic-bezier(0.1, 0.7, 0.4, 1) both;
}
.sbtally .sbsay {
  display: grid;
  place-items: center;
  font-size: 40px;
  font-weight: 900;
  color: #c2337a;
  padding: 0 14px 0 6px;
}
@keyframes sbmk {
  from {
    transform: scale(3);
  }
}
@keyframes sbburst {
  from {
    transform: none;
    opacity: 1;
  }
  70% {
    opacity: 1;
  }
  to {
    transform: translate(var(--x), var(--y)) rotate(200deg) scale(0.5);
    opacity: 0;
  }
}
@keyframes sbin {
  from {
    transform: translateX(-110%);
  }
}
@keyframes sbup {
  from {
    transform: translate(-50%, 60px);
    opacity: 0;
  }
}
@keyframes sbup2 {
  from {
    transform: translate(-50%, -40%);
    opacity: 0;
  }
}
@keyframes sbpop {
  from {
    transform: translate(-50%, -50%) scale(0.3);
    opacity: 0;
  }
}
@keyframes sbswing {
  0%,
  100% {
    transform: rotate(35deg);
  }
  50% {
    transform: rotate(-35deg);
  }
}

.sbc {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  user-select: none;
  -webkit-user-select: none;
}
.sbhd {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.sbhd b {
  font-size: 24px;
  font-weight: 900;
}
.sbhd span {
  font-size: 15px;
  font-weight: 800;
  opacity: 0.7;
}
.sblane {
  display: flex;
  align-items: center;
  gap: 10px;
}
.sblane button {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  font-size: 30px;
  font-weight: 900;
  border: 0;
  background: #efe2f5;
  color: #2a1238;
  box-shadow: 0 4px 0 #c9b3d6;
}
.sblane button:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #c9b3d6;
}
.sbstrip {
  flex: 1;
  height: 64px;
  border-radius: 16px;
  background: linear-gradient(90deg, #c98b4f, #e9b77c 20%, #e9b77c 80%, #c98b4f);
  position: relative;
  box-shadow: inset 0 0 0 4px #7a4a22;
}
.sbstrip i {
  position: absolute;
  top: 50%;
  width: 10px;
  height: 10px;
  margin: -5px;
  border-radius: 50%;
  background: rgba(80, 40, 10, 0.35);
}
.sbstrip em {
  position: absolute;
  top: 50%;
  width: 40px;
  height: 40px;
  margin: -20px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff, var(--pc) 45%, #3a2a1a);
  transition: left 0.15s;
}
.sbc .skpad {
  --sk1: #ffb627;
  --sk2: #e08a00;
  --sk3: #9a5c00;
  color: #2a1238;
  flex: 1;
  min-height: 170px;
}
.sbc .skpad {
  position: relative;
  overflow: hidden;
}
.sbart {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.sbart .sbway {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 78%;
  transform: translateX(-50%);
  background: linear-gradient(rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.26));
  clip-path: polygon(34% 0, 66% 0, 100% 100%, 0 100%);
}
.sbart .sbpic {
  position: absolute;
  left: 50%;
  top: 14px;
  width: min(56%, 26vh);
  transform: translateX(-50%);
}
.sbart em {
  position: absolute;
  left: calc(50% + var(--lane, 0) * 9%);
  bottom: 112px;
  width: 66px;
  height: 66px;
  margin-left: -33px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff, var(--pc) 45%, #2a1238);
  box-shadow: 0 8px 14px rgba(60, 10, 40, 0.4);
  transform: translateY(var(--dy, 0));
  transition: left 0.15s;
}
.sbart em:before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: calc(100% + 12px);
  width: 34px;
  height: 64px;
  margin-left: -17px;
  background: linear-gradient(transparent, rgba(255, 255, 255, 0.95));
  clip-path: polygon(50% 0, 100% 34%, 68% 34%, 68% 100%, 32% 100%, 32% 34%, 0 34%);
  animation: sbup3 1.1s ease-in-out infinite;
}
.skpad.dn .sbart em:before {
  opacity: 0;
}
.sbc .skpad:not(.sbflat) {
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 16px;
  text-align: center;
}
.sbc .skpad:not(.sbflat) > .skgrip {
  display: none;
}
.skpad.sbflat .sbart {
  display: none;
}
.sbres {
  width: min(66vw, 34vh);
  margin: 0 auto 6px;
}
.sbgap {
  width: min(48vw, 24vh);
  margin: 0 auto 4px;
}
@keyframes sbup3 {
  0%,
  100% {
    transform: translateY(8px);
    opacity: 0.55;
  }
  50% {
    transform: translateY(-8px);
    opacity: 1;
  }
}
.sblist {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  max-width: 340px;
  margin-top: 8px;
}
.sblist div {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 17px;
}
.sblist div b {
  margin-left: auto;
}
.sblist .av {
  width: 30px;
  height: 30px;
}
`);
  // Skee-Ball: the ring boards
  /* the target face, drawn once */
  const TW = 0.76,
    TH = 0.8,
    TY0 = -0.33; // face size (m) and where its bottom edge sits in target y
  function faceCanvas(n) {
    const c = document.createElement('canvas');
    c.width = n;
    c.height = Math.round((n * TH) / TW);
    const x = c.getContext('2d'),
      k = n / TW;
    const P = (tx, ty) => [(tx + TW / 2) * k, (TY0 + TH - ty) * k];
    const g = x.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, '#3b1d52');
    g.addColorStop(1, '#22102f');
    x.fillStyle = g;
    x.fillRect(0, 0, c.width, c.height);
    const ring = (r, col) => {
      const [cx, cy] = P(0, 0);
      x.fillStyle = col;
      x.beginPath();
      x.arc(cx, cy, r * k, 0, 7);
      x.fill();
    };
    ring(HOLE.r20, '#e0408a');
    ring(HOLE.r30, '#ffb627');
    ring(HOLE.r40, '#3dc6f0');
    ring(HOLE.r50, '#7bd34d');
    for (const r of [HOLE.r20, HOLE.r30, HOLE.r40, HOLE.r50]) {
      const [cx, cy] = P(0, 0);
      x.strokeStyle = 'rgba(255,255,255,.9)';
      x.lineWidth = k * 0.01;
      x.beginPath();
      x.arc(cx, cy, r * k, 0, 7);
      x.stroke();
    }
    const hole = (h, rr, label, small) => {
      const [cx, cy] = P(DROP[h][0], DROP[h][1]);
      x.fillStyle = '#0b0610';
      x.beginPath();
      x.arc(cx, cy, rr * k, 0, 7);
      x.fill();
      x.strokeStyle = 'rgba(255,255,255,.5)';
      x.lineWidth = k * 0.005;
      x.stroke();
    };
    hole('h50', 0.032);
    hole('h40', 0.03);
    hole('h30', 0.03);
    hole('h20', 0.03);
    hole('h10', 0.032);
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = `900 ${Math.round(k * 0.046)}px Fredoka, ui-rounded, system-ui, sans-serif`;

    /* 10 to 50 are their own little plates now, see skNums */
    for (const s of [-1, 1]) {
      const [cx, cy] = P(s * HOLE.cup.x, HOLE.cup.y);
      x.fillStyle = '#ffd84a';
      x.beginPath();
      x.arc(cx, cy, (HOLE.cup.r + 0.014) * k, 0, 7);
      x.fill();
      x.fillStyle = '#0b0610';
      x.beginPath();
      x.arc(cx, cy, HOLE.cup.r * k, 0, 7);
      x.fill();
      x.fillStyle = '#ffd84a';
      x.font = `900 ${Math.round(k * 0.042)}px Fredoka, ui-rounded, system-ui, sans-serif`;
      const [lx, ly] = P(s * HOLE.cup.x, HOLE.cup.y - 0.085);
      x.fillText('100', lx, ly);
    }
    return c;
  }

  // Skee-Ball: sizes and drawing helpers
  /* the TV */
  let W = null;

  const AIMC = [0, 1.8, 3.35],
    AIML = [0, 1.14, -0.42];
  const tgt = (T, tx, ty, lift) =>
    new T.Vector3(O[0] + tx, O[1] + ty * U[1] + (lift || 0) * N[1], O[2] + ty * U[2] + (lift || 0) * N[2]);
  /* the arcade dressing, in the shared art style. sharp art at true shape, real-arcade room */
  let SK4 = null;
  function sk4(T) {
    if (SK4 && SK4.T === T) return SK4;
    const gc = document.createElement('canvas');
    gc.width = 3;
    gc.height = 1;
    const gx = gc.getContext('2d');
    ['#8f84b8', '#d9d2ee', '#ffffff'].forEach((c, i) => {
      gx.fillStyle = c;
      gx.fillRect(i, 0, 1, 1);
    });
    const grad = new T.CanvasTexture(gc);
    grad.minFilter = grad.magFilter = T.NearestFilter;
    grad.generateMipmaps = false;
    const ink = new T.MeshBasicMaterial({ color: '#2a1a33', side: T.BackSide });
    SK4 = {
      T,
      grad,
      toon: (col, map) => new T.MeshToonMaterial({ color: col, gradientMap: grad, map: map || null }),
      outl: (m, k) => {
        const o = new T.Mesh(m.geometry, ink);
        o.scale.set(...(Array.isArray(k) ? k : [k || 1.05, k || 1.05, k || 1.05]));
        m.add(o);
        return m;
      },
      glow: col => new T.MeshBasicMaterial({ color: col, toneMapped: false }),
      bulbG: new T.SphereGeometry(0.016, 10, 8),
      ink,
    };
    return SK4;
  }
  const PPM = 900; // texture pixels per metre: art is drawn at the panel's real shape so nothing is squashed
  function sharp(T, C, wM, hM, draw) {
    const w = Math.min(2048, Math.round(wM * PPM)),
      h = Math.min(2048, Math.round(hM * PPM));
    const t = C(T, w, h, draw);
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }
  function star(x, X, Y, r, c2, lw) {
    x.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5,
        rr = k % 2 ? r * 0.45 : r;
      x.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr);
    }
    x.closePath();
    x.fillStyle = c2;
    x.fill();
    x.lineWidth = lw || 5;
    x.strokeStyle = '#2a1a33';
    x.lineJoin = 'round';
    x.stroke();
  }
  function logo(x, X, Y, size, col) {
    // the SKEE-BALL logo: white letters, dark outline, colour drop
    x.save();
    x.font = `900 ${size}px "Lavi Display", "Lilita One", ui-rounded, system-ui`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    x.lineWidth = size * 0.26;
    x.strokeStyle = '#2a1a33';
    x.strokeText('SKEE-BALL', X, Y + size * 0.06);
    x.fillStyle = col;
    x.fillText('SKEE-BALL', X, Y + size * 0.06);
    x.lineWidth = size * 0.2;
    x.strokeText('SKEE-BALL', X, Y);
    const g = x.createLinearGradient(0, Y - size / 2, 0, Y + size / 2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#ffe9b0');
    x.fillStyle = g;
    x.fillText('SKEE-BALL', X, Y);
    x.restore();
  }

  // Skee-Ball: the paintings on the machines
  function ballPic(x, X, Y, r) {
    const g = x.createRadialGradient(X - r * 0.35, Y - r * 0.4, r * 0.1, X, Y, r);
    g.addColorStop(0, '#fff3dc');
    g.addColorStop(0.5, '#e9b77c');
    g.addColorStop(1, '#a86a32');
    x.fillStyle = g;
    x.beginPath();
    x.arc(X, Y, r, 0, 7);
    x.fill();
    x.lineWidth = r * 0.12;
    x.strokeStyle = '#2a1a33';
    x.stroke();
    x.fillStyle = 'rgba(255,255,255,.85)';
    x.beginPath();
    x.ellipse(X - r * 0.38, Y - r * 0.4, r * 0.26, r * 0.14, -0.6, 0, 7);
    x.fill();
  }
  function baseArt(T, C, col) {
    // long low side of the cabinet base, 2.8 x.66 m
    return sharp(T, C, 2.8, 0.66, (x, w, h) => {
      x.fillStyle = '#2a1650';
      x.fillRect(0, 0, w, h);
      x.fillStyle = col;
      x.fillRect(0, h * 0.12, w, h * 0.76);
      x.fillStyle = 'rgba(255,255,255,.22)';
      x.fillRect(0, h * 0.16, w, h * 0.05);
      x.fillStyle = 'rgba(0,0,0,.18)';
      x.fillRect(0, h * 0.78, w, h * 0.06);
      x.fillStyle = '#ffd84a';
      x.fillRect(0, h * 0.08, w, h * 0.04);
      x.fillRect(0, h * 0.88, w, h * 0.04);
      for (let i = 0; i < 2; i++) {
        const X = w * (0.2 + i * 0.48);
        ballPic(x, X - h * 0.5, h / 2, h * 0.26);
        logo(x, X + h * 0.45, h / 2, h * 0.3, '#ff3b6b');
        star(x, X + h * 1.25, h * 0.3, h * 0.08, '#fff', 4);
      }
    });
  }
  function hoodArt(T, C, col) {
    // outside of the hood, 1.2 x.9 m
    return sharp(T, C, 1.2, 0.9, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#2a1650');
      g.addColorStop(0.5, col);
      g.addColorStop(1, '#2a1650');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      x.globalAlpha = 0.18;
      x.fillStyle = '#fff';
      for (let i = -h; i < w; i += 90) {
        x.beginPath();
        x.moveTo(i, h);
        x.lineTo(i + h, 0);
        x.lineTo(i + h + 36, 0);
        x.lineTo(i + 36, h);
        x.fill();
      }
      x.globalAlpha = 1;
      ballPic(x, w * 0.5, h * 0.38, h * 0.2);
      logo(x, w / 2, h * 0.72, h * 0.16, '#ff3b6b');
      star(x, w * 0.2, h * 0.2, h * 0.07, '#ffd84a');
      star(x, w * 0.8, h * 0.26, h * 0.05, '#fff');
      star(x, w * 0.86, h * 0.5, h * 0.04, '#ffd84a');
      x.lineWidth = 14;
      x.strokeStyle = '#ffd84a';
      x.strokeRect(7, 7, w - 14, h - 14);
    });
  }
  function marqueeTex(T, C, col) {
    return sharp(T, C, 0.84, 0.26, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#3a1f6e');
      g.addColorStop(1, '#22123f');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      x.lineWidth = h * 0.06;
      x.strokeStyle = col;
      x.strokeRect(h * 0.03, h * 0.03, w - h * 0.06, h * 0.06 > 0 ? h - h * 0.06 : h);
      for (let i = 0; i < 16; i++) {
        const X = w * 0.04 + (i * (w * 0.92)) / 15;
        for (const Y of [h * 0.11, h * 0.89]) {
          x.fillStyle = i % 2 ? '#ffd84a' : '#fff';
          x.beginPath();
          x.arc(X, Y, h * 0.035, 0, 7);
          x.fill();
        }
      }
      logo(x, w / 2, h / 2, h * 0.42, col);
    });
  }

  // Skee-Ball: the neon signs
  function neonSign(T, C, draw, w, h) {
    // glowing tube sign on a transparent board
    const t = sharp(T, C, w, h, (x, W2, H2) => {
      x.clearRect(0, 0, W2, H2);
      x.lineCap = x.lineJoin = 'round';
      draw(x, W2, H2);
    });
    return new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }),
    );
  }
  function tube(x, col, wd, path) {
    x.shadowColor = col;
    for (const [lw, st, bl] of [
      [wd * 2.4, col, 30],
      [wd, col, 12],
      [wd * 0.38, '#ffffff', 0],
    ]) {
      x.shadowBlur = bl;
      x.lineWidth = lw;
      x.strokeStyle = st;
      x.globalAlpha = lw > wd ? 0.35 : 1;
      path();
      x.stroke();
    }
    x.globalAlpha = 1;
    x.shadowBlur = 0;
  }
  function neonText(x, txt, X, Y, size, col) {
    x.font = `900 ${size}px "Lavi Display", "Lilita One", ui-rounded, system-ui`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.shadowColor = col;
    for (const [k, st, bl, a] of [
      [0.16, col, size * 0.25, 0.45],
      [0.065, col, size * 0.1, 1],
      [0.022, '#ffffff', 0, 1],
    ]) {
      x.globalAlpha = a;
      x.shadowBlur = bl;
      x.lineWidth = size * k;
      x.strokeStyle = st;
      x.strokeText(txt, X, Y);
    }
    x.globalAlpha = 1;
    x.shadowBlur = 0;
  }

  // Skee-Ball: the claw machine and the other games in the room
  function clawMachine(T, C, k) {
    // glass box of plush toys with a claw, lit top
    const g = new T.Group(),
      body = k.toon('#ff6bb5'),
      dark = k.toon('#2a1650');
    const base = k.outl(new T.Mesh(new T.BoxGeometry(0.9, 0.9, 0.9), body), 1.02);
    base.position.y = 0.45;
    g.add(base);
    const chute = k.outl(new T.Mesh(new T.BoxGeometry(0.26, 0.2, 0.04), dark), 1.04);
    chute.position.set(0.22, 0.3, 0.46);
    g.add(chute);
    const glass = new T.Mesh(
      new T.BoxGeometry(0.86, 0.95, 0.86),
      new T.MeshPhysicalMaterial({
        color: '#cfefff',
        transparent: true,
        opacity: 0.16,
        roughness: 0.05,
        depthWrite: false,
      }),
    );
    glass.position.y = 1.38;
    g.add(glass);
    for (const [px, pz] of [
      [-0.43, -0.43],
      [0.43, -0.43],
      [-0.43, 0.43],
      [0.43, 0.43],
    ]) {
      const p = k.outl(new T.Mesh(new T.BoxGeometry(0.04, 0.95, 0.04), body), 1.1);
      p.position.set(px, 1.38, pz);
      g.add(p);
    }
    const top = k.outl(new T.Mesh(new T.BoxGeometry(0.94, 0.26, 0.94), body), 1.02);
    top.position.y = 1.98;
    g.add(top);
    const sign = new T.Mesh(
      new T.PlaneGeometry(0.86, 0.2),
      new T.MeshBasicMaterial({
        map: sharp(T, C, 0.86, 0.2, (x, w, h) => {
          x.fillStyle = '#2a1650';
          x.fillRect(0, 0, w, h);
          neonText(x, 'CLAW CATCH', w / 2, h / 2, h * 0.62, '#ffd84a');
        }),
        toneMapped: false,
      }),
    );
    sign.position.set(0, 1.98, 0.471);
    g.add(sign);
    const pc = ['#ffd84a', '#5be0ff', '#7bd34d', '#ffffff', '#a46cff', '#ff8fc8'];
    for (let i = 0; i < 16; i++) {
      const toy = new T.Group(),
        m = k.toon(pc[i % 6]);
      const hd = k.outl(new T.Mesh(new T.SphereGeometry(0.075, 16, 12), m), 1.08);
      toy.add(hd);
      for (const sx of [-1, 1]) {
        const ear = k.outl(new T.Mesh(new T.SphereGeometry(0.03, 10, 8), m), 1.12);
        ear.position.set(sx * 0.055, 0.06, 0);
        toy.add(ear);
      }
      toy.position.set(
        -0.3 + (i % 4) * 0.2 + (i > 7 ? 0.05 : 0),
        0.98 + Math.floor(i / 8) * 0.1,
        -0.3 + Math.floor((i % 8) / 4) * 0.3 + (i > 7 ? 0.1 : 0),
      );
      toy.rotation.y = i;
      g.add(toy);
    }
    const cable = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.45, 6), k.toon('#d8dce4'));
    cable.position.set(0.1, 1.62, 0);
    g.add(cable);
    const claw = new T.Group();
    claw.position.set(0.1, 1.38, 0);
    g.add(claw);
    const hub = k.outl(new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 0.06, 12), k.toon('#d8dce4')), 1.1);
    claw.add(hub);
    for (let i = 0; i < 3; i++) {
      const f = k.outl(new T.Mesh(new T.TorusGeometry(0.05, 0.008, 6, 12, Math.PI * 0.8), k.toon('#d8dce4')), 1.2);
      f.rotation.set(Math.PI / 2, i * 2.1, 0);
      f.position.set(Math.cos(i * 2.1) * 0.03, -0.06, Math.sin(i * 2.1) * 0.03);
      claw.add(f);
    }
    const lt = new T.PointLight('#ffd0ea', 2.5, 2, 2);
    lt.position.set(0, 1.75, 0);
    g.add(lt);
    return g;
  }
  function uprightGame(T, C, k, col, title) {
    // a classic upright video game with a glowing screen, stick and buttons
    const g = new T.Group(),
      body = k.toon(col),
      dark = k.toon('#2a1650');
    const shape = new T.Shape();
    shape.moveTo(-0.35, 0);
    shape.lineTo(0.35, 0);
    shape.lineTo(0.35, 1.0);
    shape.lineTo(0.1, 1.15);
    shape.lineTo(0.1, 1.75);
    shape.lineTo(0.32, 1.95);
    shape.lineTo(-0.3, 1.95);
    shape.lineTo(-0.35, 1.9);
    shape.closePath();
    for (const sx of [-1, 1]) {
      const side = k.outl(new T.Mesh(new T.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false }), body), 1.02);
      side.rotation.y = -Math.PI / 2;
      side.position.x = sx * 0.32 + (sx < 0 ? 0.04 : 0);
      g.add(side);
    }
    const front = k.outl(new T.Mesh(new T.BoxGeometry(0.6, 1.0, 0.05), dark), 1.02);
    front.position.set(0, 0.5, 0.33);
    g.add(front);
    const deck = k.outl(new T.Mesh(new T.BoxGeometry(0.66, 0.06, 0.3), body), 1.04);
    deck.position.set(0, 1.03, 0.22);
    deck.rotation.x = 0.25;
    g.add(deck);
    const scrn = new T.Mesh(
      new T.PlaneGeometry(0.52, 0.44),
      new T.MeshBasicMaterial({
        map: sharp(T, C, 0.52, 0.44, (x, w, h) => {
          x.fillStyle = '#0b0420';
          x.fillRect(0, 0, w, h);
          for (let i = 0; i < 40; i++) {
            x.fillStyle = ['#fff', '#5be0ff', '#ffd84a'][i % 3];
            x.fillRect((i * 97) % w, (i * 53) % h, 3, 3);
          }
          star(x, w * 0.5, h * 0.62, h * 0.12, '#ffd84a', 4);
          x.fillStyle = '#7bd34d';
          for (let i = 0; i < 5; i++) {
            x.beginPath();
            x.arc(w * (0.18 + i * 0.16), h * 0.25, h * 0.05, 0, 7);
            x.fill();
          }
          neonText(x, title, w / 2, h * 0.88, h * 0.1, '#ff6bb5');
        }),
        toneMapped: false,
      }),
    );
    scrn.position.set(0, 1.44, 0.1);
    scrn.rotation.x = -0.08;
    g.add(scrn);
    const marq = new T.Mesh(
      new T.PlaneGeometry(0.6, 0.16),
      new T.MeshBasicMaterial({
        map: sharp(T, C, 0.6, 0.16, (x, w, h) => {
          x.fillStyle = '#2a1650';
          x.fillRect(0, 0, w, h);
          neonText(x, title, w / 2, h / 2, h * 0.6, '#5be0ff');
        }),
        toneMapped: false,
      }),
    );
    marq.position.set(0, 1.86, 0.24);
    marq.rotation.x = 0.3;
    g.add(marq);
    const stick = k.outl(new T.Mesh(new T.SphereGeometry(0.03, 12, 8), k.toon('#ff3b6b')), 1.12);
    stick.position.set(-0.14, 1.12, 0.25);
    g.add(stick);
    ['#ffd84a', '#5be0ff', '#7bd34d'].forEach((c2, i) => {
      const b = k.outl(new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.02, 14), k.toon(c2)), 1.15);
      b.position.set(0.04 + i * 0.08, 1.09, 0.25);
      b.rotation.x = 0.25;
      g.add(b);
    });
    const coin = new T.Mesh(new T.PlaneGeometry(0.12, 0.16), k.glow('#ff9a3c'));
    coin.position.set(0, 0.55, 0.356);
    g.add(coin);
    return g;
  }
  async function dressRoom(T, C, scene, turn) {
    const k = sk4(T);
    const arc = neonSign(T, C, (x, w, h) => neonText(x, 'ARCADE', w / 2, h / 2, h * 0.62, '#ff6bb5'), 1.9, 0.5);
    arc.position.set(0, 2.62, -1.37);
    scene.add(arc);
    await turn();
    const prz = neonSign(
      T,
      C,
      (x, w, h) => {
        neonText(x, 'PRIZES', w * 0.58, h / 2, h * 0.58, '#5be0ff');
        tube(x, '#ffd84a', h * 0.045, () => {
          x.beginPath();
          for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 5,
              r = i % 2 ? h * 0.14 : h * 0.32;
            x.lineTo(h * 0.4 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
          }
          x.closePath();
        });
      },
      1.5,
      0.5,
    );
    prz.position.set(-1.6, 2.62, -1.37);
    scene.add(prz);
    await turn();
    const tix = neonSign(
      T,
      C,
      (x, w, h) => {
        neonText(x, 'TICKETS', w * 0.5, h / 2, h * 0.55, '#7bd34d');
      },
      1.3,
      0.44,
    );
    tix.position.set(1.6, 2.62, -1.37);
    scene.add(tix);
    await turn();
    const n = 34,
      bulbs = new T.InstancedMesh(new T.SphereGeometry(0.03, 10, 8), new T.MeshBasicMaterial({ toneMapped: false }), n),
      M = new T.Matrix4(),
      cc = new T.Color(),
      cols = ['#ffd84a', '#ff6bb5', '#5be0ff', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const X = -3.3 + (i * 6.6) / (n - 1);
      M.makeTranslation(X, 3.12 - Math.abs(Math.sin(i * 0.55)) * 0.1, -1.36);
      bulbs.setMatrixAt(i, M);
      bulbs.setColorAt(i, cc.set(cols[i % 4]));
    }
    scene.add(bulbs);
    // the rest of the arcade: a claw machine and upright games either side, a prize wall with plush behind them
    const cm = clawMachine(T, C, k);
    cm.position.set(-3.15, 0, 0.7);
    cm.rotation.y = 0.5;
    scene.add(cm);
    await turn();
    const ug = uprightGame(T, C, k, '#5be0ff', 'STAR BLAST');
    ug.position.set(3.1, 0, 0.5);
    ug.rotation.y = -0.5;
    scene.add(ug);
    await turn();
    const ug2 = uprightGame(T, C, k, '#ffd84a', 'KITTY KART');
    ug2.position.set(3.35, 0, 1.55);
    ug2.rotation.y = -0.9;
    scene.add(ug2);
    await turn();
    const cm2 = clawMachine(T, C, k);
    cm2.position.set(-3.4, 0, 1.8);
    cm2.rotation.y = 0.9;
    scene.add(cm2);
    await turn();
    const shelfM = k.toon('#4a2a6e'),
      pc = ['#ff8fc8', '#ffd84a', '#5be0ff', '#7bd34d', '#ffffff', '#a46cff'];
    for (const sx of [-1, 1])
      for (let r = 0; r < 3; r++) {
        const sh = k.outl(new T.Mesh(new T.BoxGeometry(1.4, 0.04, 0.25), shelfM), 1.03);
        sh.position.set(sx * 3.4, 1.9 + r * 0.4, -1.25);
        scene.add(sh);
        for (let i = 0; i < 6; i++) {
          const m = k.toon(pc[(i + r + (sx > 0 ? 3 : 0)) % 6]),
            toy = k.outl(new T.Mesh(new T.SphereGeometry(0.09, 14, 10), m), 1.08);
          toy.position.set(sx * 3.4 - 0.55 + i * 0.22, 2.0 + r * 0.4, -1.2);
          scene.add(toy);
          for (const ex of [-1, 1]) {
            const ear = k.outl(new T.Mesh(new T.SphereGeometry(0.035, 8, 6), m), 1.12);
            ear.position.set(ex * 0.065, 0.07, 0);
            toy.add(ear);
          }
        }
      }
    const pk = new T.PointLight('#ff6bb5', 4, 5, 2);
    pk.position.set(-1.6, 2.6, -0.9);
    const cy = new T.PointLight('#5be0ff', 4, 5, 2);
    cy.position.set(1.6, 2.6, -0.9);
    scene.add(pk, cy);
  }

  // Skee-Ball: the lane
  async function laneGroup(T, C, col, main, turn) {
    const g = new T.Group();
    const wood = C(T, 128, 512, (x, w, h) => {
      x.fillStyle = '#e2ad6e';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 16) {
        x.fillStyle = i % 32 ? 'rgba(120,70,20,.12)' : 'rgba(255,240,210,.08)';
        x.fillRect(i, 0, 15, h);
      }
      x.fillStyle = 'rgba(90,40,10,.35)';
      for (let y = 40; y < h; y += 70) x.fillRect(w / 2 - 2, y, 4, 22);
    });
    const lane = new T.Mesh(new T.PlaneGeometry(0.5, 2.72), new T.MeshStandardMaterial({ map: wood, roughness: 0.45 }));
    lane.rotation.x = -Math.PI / 2 + Math.atan2(0.2, 2.7);
    lane.position.set(0, (laneY(3) + laneY(0.28)) / 2, 1.64);
    lane.receiveShadow = true;
    g.add(lane);
    const railM = new T.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: main ? 0.55 : 0.25,
      roughness: 0.4,
    });
    for (const s of [-1, 1]) {
      const rail = new T.Mesh(new T.BoxGeometry(0.04, 0.1, 2.75), railM);
      rail.rotation.x = Math.atan2(0.2, 2.7);
      rail.position.set(s * 0.27, (laneY(3) + laneY(0.28)) / 2 + 0.04, 1.64);
      g.add(rail);
    }
    const hump = new T.Mesh(
      new T.CylinderGeometry(0.07, 0.07, 0.5, 24, 1, false, 0, Math.PI),
      new T.MeshStandardMaterial({ map: wood, roughness: 0.5 }),
    );
    hump.rotation.z = Math.PI / 2;
    hump.position.set(0, 0.93, 0.2);
    hump.scale.set(1, 1, 1.4);
    g.add(hump);
    const K4 = sk4(T),
      cab = K4.toon('#4a2a6e'); // plum cabinets with cel shading
    const base = new T.Mesh(new T.BoxGeometry(0.62, 0.8, 2.9), cab);
    base.position.set(0, 0.38, 1.62);
    g.add(base);
    const back = new T.Mesh(new T.BoxGeometry(0.9, 1.9, 0.5), cab);
    back.position.set(0, 0.95, -1.02);
    g.add(back);
    for (const s of [-1, 1]) {
      const side = new T.Mesh(new T.BoxGeometry(0.06, 1.0, 1.25), cab);
      side.position.set(s * 0.42, 1.35, -0.18);
      g.add(side);
      const neon = new T.Mesh(new T.BoxGeometry(0.03, 0.03, 1.25), railM);
      neon.position.set(s * 0.42, 1.87, -0.18);
      g.add(neon);
    }
    const top = new T.Mesh(new T.BoxGeometry(0.9, 0.3, 0.14), cab);
    top.position.set(0, 2.05, 0.35);
    g.add(top);
    const net = C(
      T,
      128,
      128,
      (x, w, h) => {
        x.clearRect(0, 0, w, h);
        x.strokeStyle = 'rgba(230,220,255,.5)';
        x.lineWidth = 2;
        for (let i = 0; i <= w; i += 16) {
          x.beginPath();
          x.moveTo(i, 0);
          x.lineTo(i, h);
          x.stroke();
          x.beginPath();
          x.moveTo(0, i);
          x.lineTo(w, i);
          x.stroke();
        }
      },
      true,
    );
    net.repeat.set(6, 6);
    const cage = new T.Mesh(
      new T.PlaneGeometry(0.84, 0.9),
      new T.MeshBasicMaterial({ map: net, transparent: true, depthWrite: false, opacity: 0.7 }),
    );
    cage.position.set(0, 1.85, -0.25);
    cage.rotation.x = -Math.PI / 2 + 0.35;
    g.add(cage);
    {
      // p5 cabinet dressing like a real Skee-Ball machine
      /* the inside of the hood glows in the lane's colour, brightest by the neon tube at the top and the rings at the back */
      const inside = C(T, 256, 192, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#8a4fd0');
        g.addColorStop(0.45, '#5a2f9a');
        g.addColorStop(1, '#3a1f70');
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
        x.globalAlpha = 0.5;
        const e = x.createLinearGradient(0, 0, 0, h * 0.55);
        e.addColorStop(0, col);
        e.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = e;
        x.fillRect(0, 0, w, h);
        x.globalAlpha = 1;
      });
      const darkM = new T.MeshBasicMaterial({ map: inside });
      await turn();
      const baseM = K4.toon('#ffffff', baseArt(T, C, col)); // both sides wear the same art
      await turn();
      const hoodM = K4.toon('#ffffff', hoodArt(T, C, col));
      await turn();
      for (const sx of [-1, 1]) {
        const p = new T.Mesh(new T.PlaneGeometry(2.8, 0.66), baseM);
        p.position.set(sx * 0.313, 0.4, 1.62);
        p.rotation.y = (sx * Math.PI) / 2;
        g.add(p);
        const hp = new T.Mesh(new T.PlaneGeometry(1.2, 0.9), hoodM);
        hp.position.set(sx * 0.452, 1.35, -0.18);
        hp.rotation.y = (sx * Math.PI) / 2;
        g.add(hp);
        const hi = new T.Mesh(new T.PlaneGeometry(1.2, 0.9), darkM);
        hi.position.set(sx * 0.388, 1.35, -0.18);
        hi.rotation.y = (-sx * Math.PI) / 2;
        g.add(hi); // plain inside, like the real hood
        const edge = new T.Mesh(new T.BoxGeometry(0.012, 0.96, 0.02), K4.glow(col));
        edge.position.set(sx * 0.39, 1.35, 0.44);
        g.add(edge);
      }
      const pts = [];
      for (const sx of [-1, 1]) {
        for (let i = 0; i < 9; i++) pts.push([sx * 0.42, 0.9 + i * 0.11, 0.47]);
        for (let i = 0; i < 11; i++) pts.push([sx * 0.42, 1.92, 0.4 - i * 0.11]);
      }
      for (let i = 0; i < 8; i++) pts.push([-0.39 + (i * 0.78) / 7, 1.95, -0.8]);
      const bl = new T.InstancedMesh(K4.bulbG, new T.MeshBasicMaterial({ toneMapped: false }), pts.length),
        M = new T.Matrix4(),
        on = new T.Color('#fff6c8'),
        lit = new T.Color(col),
        off = new T.Color('#4a3a2a');
      pts.forEach((p, i) => {
        M.makeTranslation(p[0], p[1], p[2]);
        bl.setMatrixAt(i, M);
        bl.setColorAt(i, on);
      });
      g.add(bl);
      let lastT = 0;
      bl.onBeforeRender = () => {
        const t = performance.now();
        if (t - lastT < 110) return;
        lastT = t;
        const ph = Math.floor(t / 110) % 3;
        for (let i = 0; i < pts.length; i++)
          bl.setColorAt(i, (i + ph) % 3 === 0 ? (main ? on : lit) : (i + ph) % 3 === 1 ? lit : off);
        bl.instanceColor.needsUpdate = true;
      };
      // front: wooden ball-return gutter with balls waiting, coin door, ticket mouth with a curl of tickets
      const woodM = K4.toon('#d9a066'),
        gut = K4.outl(new T.Mesh(new T.BoxGeometry(0.56, 0.06, 0.16), woodM), [1.02, 1.2, 1.1]);
      gut.position.set(0, 0.8, 3.0);
      g.add(gut);
      const lip = K4.outl(new T.Mesh(new T.BoxGeometry(0.56, 0.07, 0.02), woodM), [1.02, 1.1, 1.4]);
      lip.position.set(0, 0.85, 3.08);
      g.add(lip);
      if (!main)
        for (let i = 0; i < 4; i++) {
          const b = new T.Mesh(
            new T.SphereGeometry(0.05, 18, 12),
            new T.MeshPhysicalMaterial({ color: '#e2a86a', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }),
          );
          b.position.set(-0.18 + i * 0.12, 0.86, 3.0);
          K4.outl(b, 1.08);
          g.add(b);
        }
      const door = K4.outl(new T.Mesh(new T.BoxGeometry(0.22, 0.26, 0.015), K4.toon('#c9ccd4')), 1.06);
      door.position.set(-0.13, 0.42, 3.075);
      g.add(door);
      const slot = new T.Mesh(new T.PlaneGeometry(0.03, 0.08), K4.glow('#ff9a3c'));
      slot.position.set(-0.13, 0.46, 3.084);
      g.add(slot);
      const mouth = new T.Mesh(new T.PlaneGeometry(0.1, 0.025), K4.glow('#2a1a33'));
      mouth.position.set(0.17, 0.58, 3.071);
      g.add(mouth);
      const tk = sharp(T, C, 0.06, 0.5, (x, w, h) => {
        x.fillStyle = '#ffcf3a';
        x.fillRect(0, 0, w, h);
        x.fillStyle = '#e0533a';
        for (let y = 0; y < h; y += w * 1.2) {
          x.fillRect(0, y, w, 3);
          x.beginPath();
          x.arc(w / 2, y + w * 0.6, w * 0.14, 0, 7);
          x.fill();
        }
      });
      const tic = new T.Mesh(
        new T.PlaneGeometry(0.06, 0.5, 1, 8),
        new T.MeshToonMaterial({ map: tk, gradientMap: K4.grad, side: T.DoubleSide }),
      );
      const pa = tic.geometry.attributes.position;
      for (let i = 0; i < pa.count; i++) {
        const y = pa.getY(i),
          t = (0.25 - y) / 0.5;
        pa.setZ(i, Math.sin(t * 2.4) * 0.08 * t);
      }
      pa.needsUpdate = true;
      tic.geometry.computeVertexNormals();
      tic.position.set(0.17, 0.33, 3.09);
      g.add(tic);
      if (!main) {
        const mq = new T.Mesh(
          new T.PlaneGeometry(0.84, 0.26),
          new T.MeshBasicMaterial({ map: marqueeTex(T, C, col), toneMapped: false }),
        );
        mq.position.set(0, 2.05, 0.43);
        g.add(mq);
      }
    }
    return g;
  }

  // Skee-Ball: builds the arcade
  async function build(el, T) {
    const turn = K.inTurns();
    const cv = el.querySelector('canvas.sbcv');
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.05;
    const scene = Object.assign(new T.Scene(), { __aw: 1 });
    scene.background = new T.Color('#43205f');
    scene.fog = new T.Fog('#43205f', 7, 16);
    const cam = new T.PerspectiveCamera(55, 16 / 9, 0.02, 40);
    scene.add(new T.HemisphereLight('#ffe9f6', '#5a3378', 1.35));
    const key = new T.DirectionalLight('#fff1dc', 1.6);
    key.position.set(1.2, 4, 3.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 2, bottom: -2 });
    scene.add(key);
    if (!L.onePhone) {
      try {
        window.finishLook && finishLook(T, R, scene, { ds: 1, env: 0, hm: 1, night: 1, inten: 0.75 });
      } catch (e) {
        console.warn('gfin', e);
      }
    }
    const C = K.canvasTex;
    const wall = new T.Mesh(
      new T.PlaneGeometry(14, 5),
      new T.MeshStandardMaterial({
        map: C(
          T,
          512,
          256,
          (x, w, h) => {
            x.fillStyle = '#5b2c80';
            x.fillRect(0, 0, w, h);
            const cols = ['#ff5fa2', '#3dc6f0', '#ffd84a', '#7bd34d'];
            for (let i = 0; i < 46; i++) {
              x.fillStyle = cols[i % 4];
              x.globalAlpha = 0.45;
              const X = Math.random() * w,
                Y = Math.random() * h,
                r = 3 + Math.random() * 6;
              x.beginPath();
              for (let k = 0; k < 10; k++) {
                const a = (k * Math.PI) / 5,
                  rr = k % 2 ? r * 0.45 : r;
                x.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr);
              }
              x.fill();
            }
            x.globalAlpha = 1;
          },
          true,
        ),
        roughness: 0.9,
      }),
    );
    wall.material.map.repeat.set(4, 2);
    wall.position.set(0, 2.2, -1.4);
    scene.add(wall);
    await turn();
    const floor = new T.Mesh(
      new T.PlaneGeometry(14, 10),
      new T.MeshStandardMaterial({
        map: C(
          T,
          256,
          256,
          (x, w, h) => {
            x.fillStyle = '#41246b';
            x.fillRect(0, 0, w, h);
            const cols = ['#ff5fa2', '#3dc6f0', '#ffd84a', '#7bd34d', '#a46cff'];
            for (let i = 0; i < 40; i++) {
              x.strokeStyle = cols[i % 5];
              x.lineWidth = 3;
              x.globalAlpha = 0.55;
              const X = Math.random() * w,
                Y = Math.random() * h;
              x.beginPath();
              if (i % 3 === 0) x.arc(X, Y, 6 + Math.random() * 8, 0, 7);
              else if (i % 3 === 1) {
                x.moveTo(X, Y);
                x.lineTo(X + 14, Y + 10);
                x.lineTo(X + 2, Y + 18);
              } else {
                x.moveTo(X, Y);
                x.quadraticCurveTo(X + 10, Y - 12, X + 20, Y);
              }
              x.stroke();
            }
            x.globalAlpha = 1;
          },
          true,
        ),
        roughness: 0.95,
      }),
    );
    floor.material.map.repeat.set(10, 7);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 3);
    floor.receiveShadow = true;
    scene.add(floor);
    // your lane in the middle, neighbours either side for the arcade feel
    await turn();
    const main = await laneGroup(T, C, '#ff5fa2', true, turn);
    scene.add(main);
    await dressRoom(T, C, scene, turn);
    const ncols = ['#3dc6f0', '#ffd84a', '#7bd34d', '#a46cff'];
    for (const [i, x] of [-1.05, 1.05, -2.1, 2.1].entries()) {
      const g = await laneGroup(T, C, ncols[i], false, turn);
      g.position.x = x;
      scene.add(g);
      await turn();
    }
    // the target face (canvas) with raised ring walls and the two 100 cups
    const ftex = new T.CanvasTexture(faceCanvas(1024));
    ftex.colorSpace = T.SRGBColorSpace;
    ftex.anisotropy = R.capabilities.getMaxAnisotropy();
    const face = new T.Mesh(
      new T.PlaneGeometry(TW, TH),
      new T.MeshStandardMaterial({ map: ftex, roughness: 0.6, toneMapped: false }),
    );
    const fc = tgt(T, 0, TY0 + TH / 2);
    face.position.copy(fc);
    face.rotation.x = -(Math.PI / 2 - A);
    face.receiveShadow = true;
    scene.add(face);
    await turn();
    const faceN = new T.Vector3(...N),
      faceQ = face.quaternion.clone();
    const ridgeM = new T.MeshStandardMaterial({ color: '#f2ecff', roughness: 0.35, metalness: 0.2 });
    for (const r of [HOLE.r20, HOLE.r30, HOLE.r40, HOLE.r50]) {
      const t = new T.Mesh(new T.TorusGeometry(r, 0.007, 8, 80), ridgeM);
      t.position.copy(tgt(T, 0, 0, 0.006));
      t.quaternion.copy(faceQ);
      t.castShadow = true;
      scene.add(t);
    }
    const cupM = new T.MeshStandardMaterial({ color: '#ffd84a', metalness: 0.6, roughness: 0.3, emissive: '#5a4000' });
    for (const s of [-1, 1]) {
      const t = new T.Mesh(new T.TorusGeometry(HOLE.cup.r + 0.006, 0.009, 8, 48), cupM);
      t.position.copy(tgt(T, s * HOLE.cup.x, HOLE.cup.y, 0.008));
      t.quaternion.copy(faceQ);
      scene.add(t);
    }
    {
      // the target in real 3D: ring walls standing up from the face, holes as deep cups with lips
      const up = new T.Vector3(0, 1, 0),
        qN = new T.Quaternion().setFromUnitVectors(up, faceN.clone().normalize());
      const wallM = new T.MeshStandardMaterial({
        color: '#fff6ff',
        roughness: 0.25,
        metalness: 0.05,
        side: T.DoubleSide,
      });
      const inkM = new T.MeshBasicMaterial({ color: '#1a0b22', side: T.BackSide });
      for (const r of [HOLE.r20, HOLE.r30, HOLE.r40, HOLE.r50]) {
        const h = 0.032,
          wall = new T.Mesh(new T.CylinderGeometry(r, r, h, 96, 1, true), wallM);
        wall.position.copy(tgt(T, 0, 0, h / 2));
        wall.quaternion.copy(qN);
        wall.castShadow = true;
        wall.receiveShadow = true;
        scene.add(wall);
        const rim = new T.Mesh(new T.TorusGeometry(r, 0.009, 12, 96), wallM);
        rim.position.copy(tgt(T, 0, 0, h));
        rim.quaternion.copy(faceQ);
        rim.castShadow = true;
        scene.add(rim);
        const ink = new T.Mesh(new T.TorusGeometry(r, 0.013, 8, 96), inkM);
        ink.position.copy(rim.position);
        ink.quaternion.copy(faceQ);
        scene.add(ink); // the dark outline round each rim
      }
      const lipCol = { h50: '#7bd34d', h40: '#3dc6f0', h30: '#ffb627', h20: '#e0408a', h10: '#a46cff' };
      const holeIn = new T.MeshStandardMaterial({ color: '#07030a', roughness: 1, side: T.BackSide });
      for (const k of Object.keys(DROP)) {
        const cup = k[0] === 'c',
          d = DROP[k],
          rr = cup ? HOLE.cup.r : k === 'h50' || k === 'h10' ? 0.032 : 0.03,
          dep = cup ? 0.12 : 0.07;
        const tube = new T.Mesh(new T.CylinderGeometry(rr, rr * 0.9, dep, 32, 1, true), holeIn);
        tube.position.copy(tgt(T, d[0], d[1], -dep / 2 + 0.002));
        tube.quaternion.copy(qN);
        scene.add(tube);
        const bot = new T.Mesh(new T.CircleGeometry(rr * 0.9, 24), new T.MeshBasicMaterial({ color: '#000' }));
        bot.position.copy(tgt(T, d[0], d[1], -dep + 0.003));
        bot.quaternion.copy(faceQ);
        scene.add(bot);
        if (!cup) {
          const lip = new T.Mesh(
            new T.TorusGeometry(rr + 0.004, 0.006, 10, 40),
            new T.MeshStandardMaterial({
              color: lipCol[k],
              roughness: 0.3,
              metalness: 0.2,
              emissive: lipCol[k],
              emissiveIntensity: 0.25,
            }),
          );
          lip.position.copy(tgt(T, d[0], d[1], 0.004));
          lip.quaternion.copy(faceQ);
          scene.add(lip);
        }
      }
      face.position.copy(tgt(T, 0, TY0 + TH / 2, -0.001));
      // the numbers sit level with the ring tops (printed on the face, the rings hid half of each)
      const skNums = [
        ['50', 0, 0.002, 0.044],
        ['40', 0, 0.0875, 0.05],
        ['30', 0, 0.1525, 0.054],
        ['20', 0, 0.2175, 0.056],
        ['10', -0.312, -0.05, 0.062],
        ['10', 0.312, -0.05, 0.062],
      ];
      for (const [t, tx, ty, hh] of skNums) {
        const tex = C(T, 256, 128, (x, w, h) => {
          x.clearRect(0, 0, w, h);
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.font = '900 118px Fredoka, ui-rounded, system-ui, sans-serif';
          x.lineJoin = 'round';
          x.lineWidth = 20;
          x.strokeStyle = '#2a1238';
          x.strokeText(t, w / 2, h / 2 + 6);
          x.fillStyle = '#fff';
          x.fillText(t, w / 2, h / 2 + 6);
        });
        const m = new T.Mesh(
          new T.PlaneGeometry(hh * 2, hh),
          new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
        );
        m.position.copy(tgt(T, tx, ty, t === '10' ? 0.006 : 0.036));
        m.quaternion.copy(faceQ);
        m.renderOrder = 2;
        scene.add(m);
      }
    }
    // a glowing ring that flashes on the hole you scored in
    const flash = new T.Mesh(
      new T.RingGeometry(0.035, 0.06, 40),
      new T.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    flash.quaternion.copy(faceQ);
    flash.renderOrder = 4;
    scene.add(flash);
    // score display above the lane
    const sbc = document.createElement('canvas');
    sbc.width = 512;
    sbc.height = 160;
    const sbt = new T.CanvasTexture(sbc);
    sbt.colorSpace = T.SRGBColorSpace;
    const sbm = new T.Mesh(new T.PlaneGeometry(0.84, 0.26), new T.MeshBasicMaterial({ map: sbt, toneMapped: false }));
    sbm.position.set(0, 2.05, 0.43);
    scene.add(sbm);
    const ball = new T.Mesh(
      new T.SphereGeometry(BALLR, 28, 18),
      new T.MeshStandardMaterial({ color: '#d9a066', roughness: 0.45 }),
    );
    ball.castShadow = true;
    ball.visible = false;
    scene.add(ball);
    await turn();
    if (!cv.isConnected) {
      // the game was closed meanwhile
      R.dispose();
      return null;
    }
    W = {
      T,
      R,
      scene,
      cam,
      el,
      cv,
      ball,
      flash,
      sbc,
      sbt,
      roll: null,
      seenK: 0,
      hold: false,
      arm: 0,
      lane: 0,
      camP: new T.Vector3(0.6, 1.9, 5),
      camL: new T.Vector3(...AIML),
      camT: null,
      faceN,
    };
    W.F = K.figs(W);
    W.raf = requestAnimationFrame(loop);
    return W;
  }

  // Skee-Ball: the sign above the lane
  function drawSB(score, ballNo, col) {
    const x = W.sbc.getContext('2d'),
      w = W.sbc.width,
      h = W.sbc.height;
    x.fillStyle = '#0c0612';
    x.fillRect(0, 0, w, h);
    x.strokeStyle = col;
    x.lineWidth = 8;
    x.strokeRect(4, 4, w - 8, h - 8);
    x.textBaseline = 'middle';
    x.fillStyle = '#ff9a3c';
    x.font = '700 26px ui-monospace, monospace';
    x.textAlign = 'left';
    x.fillText('SCORE', 26, 40);
    x.textAlign = 'right';
    x.fillText('BALL', w - 26, 40);
    x.shadowColor = '#ff6a00';
    x.shadowBlur = 16;
    x.fillStyle = '#ffb35c';
    x.font = '900 82px ui-monospace, monospace';
    x.textAlign = 'left';
    x.fillText(String(score).padStart(3, '0'), 22, 104);
    x.textAlign = 'right';
    x.fillText(String(ballNo), w - 26, 104);
    x.shadowBlur = 0;
    W.sbt.needsUpdate = true;
  }
  const startPos = (T, lane) => new T.Vector3(clamp(lane || 0, -2, 2) * 0.085, laneY(2.5) + BALLR, 2.5);

  // Skee-Ball: one frame
  function loop(now) {
    if (!W) return;
    if (W.cv.isConnected) W.offAt = 0;
    else {
      const t0 = performance.now();
      if (!W.offAt) W.offAt = t0;
      if (t0 - W.offAt > 1500) {
        dispose();
        return;
      }
    }
    W.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - (W.last || now)) / 1000);
    W.last = now;
    const T = W.T;
    const r = W.cv.getBoundingClientRect();
    if (
      r.width &&
      (W.cv.width !== Math.round(r.width * W.R.getPixelRatio()) ||
        W.cv.height !== Math.round(r.height * W.R.getPixelRatio()))
    ) {
      W.R.setSize(r.width, r.height, false);
      W.cam.aspect = r.width / r.height;
      W.cam.updateProjectionMatrix();
    }
    // waiting ball at your spot; pulled back while you hold, following your arm
    if (W.mode === 'aim' && !W.roll) {
      const p = startPos(T, W.lane),
        pull = W.hold ? clamp((W.arm || 0) / 120, -0.5, 1) : 0;
      W.ball.visible = true;
      W.ball.position.set(p.x, p.y + Math.max(0, pull) * 0.05, p.z + pull * 0.12);
    }
    if (window.GamePlayers3d && GamePlayers3d.ready && L.state && L.state.pub && L.state.pub.P) {
      const s3 = L.state.pub.P[L.state.pub.cur],
        g = GamePlayers3d.rec(W, s3);
      if (g && g.wrap.visible) {
        if (W.mode === 'aim' && !W.roll) {
          const hp = GamePlayers3d.arm(W, s3, W.hold ? clamp(W.arm || 0, -60, 100) : 0);
          if (hp) W.ball.position.set(hp.x, hp.y - 0.03, hp.z);
        }
        if (W.cam.position.z < g.wrap.position.z + 0.7) {
          g.wrap.visible = false;
          W.g3hid = s3;
        }
      } else if (g && W.g3hid === s3 && W.cam.position.z >= g.wrap.position.z + 0.7) {
        g.wrap.visible = true;
        W.g3hid = null;
      }
    } // the ball is in your hand and your arm follows the phone; the camera never flies through you
    const f = W.roll;
    if (f) {
      if (W.seek != null) now = f.t0 + W.seek * 1000; // test hook: hold the roll at a moment
      const t = (now - f.t0) / 1000;
      let pos = null;
      if (f.b.back) {
        // up the ramp, not enough to clear the hump, back down
        const k = clamp(t / 2.2, 0, 1),
          u = Math.sin(k * Math.PI) * 0.72,
          z = f.a.z - u * (f.a.z - 0.5);
        pos = new T.Vector3(f.a.x, laneY(z) + BALLR, z);
        if (k >= 1 && !f.done) {
          f.done = true;
          L.sfx('wrong');
        }
      } else if (t < f.t1) {
        // roll up the lane, slowing a little
        const k = t / f.t1,
          u = 1 - Math.pow(1 - k, 1.5),
          z = f.a.z + (0.32 - f.a.z) * u;
        pos = new T.Vector3(f.a.x + (f.hx - f.a.x) * u, laneY(z) + BALLR, z);
        if (z < 0.45) {
          const q = clamp((0.45 - z) / 0.17, 0, 1);
          pos.y += Math.sin((q * Math.PI) / 2) * 0.1;
        }
      } else if (t < f.t1 + f.t2) {
        // over the hump and through the air
        const k = (t - f.t1) / f.t2,
          a = new T.Vector3(f.hx, 0.99 + BALLR, 0.3);
        pos = a.clone().lerp(f.land, k);
        pos.y += Math.sin(k * Math.PI) * f.arc;
        if (!f.air) {
          f.air = true;
          L.sfx('whoosh');
        }
      } else {
        // land, rattle, roll round to the hole, drop in
        const t3 = t - f.t1 - f.t2;
        if (!f.landed) {
          f.landed = true;
          clack(0.5);
        }
        const path = f.path,
          n = path.length - 1,
          dur = f.t3,
          k = clamp(t3 / dur, 0, 1),
          e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2,
          i = Math.min(n - 1, Math.floor(e * n)),
          kk = e * n - i;
        const pt = [path[i][0] + (path[i + 1][0] - path[i][0]) * kk, path[i][1] + (path[i + 1][1] - path[i][1]) * kk];
        const bounce = Math.max(0, Math.sin(t3 * 22)) * 0.03 * Math.max(0, 1 - t3 * 3);
        const sink = clamp((t3 - dur) / 0.25, 0, 1);
        pos = tgt(T, pt[0], pt[1], BALLR + bounce - sink * BALLR * 2.2);
        if (sink > 0 && !f.sunk) {
          f.sunk = true;
          {
            const q = L.state && L.state.pub,
              c = q && q.P && q.P[q.cur];
            if (c && q.scores) drawSB(q.scores[c] || 0, Math.min(3, q.ball + 1), colOf(L.state, c));
          }
          holeFlash(f.b, now);
          clack(0.25);
          try {
            L.sfx(f.b.v >= 50 ? 'win' : f.b.v >= 30 ? 'ding' : 'pop');
          } catch (error) {
            report(error);
          }
        }
        if (sink >= 1) {
          W.ball.visible = false;
          if (now - f.t0 > (f.t1 + f.t2 + dur + 0.9) * 1000) W.roll = null;
        }
      }
      if (pos) {
        if (f.o3 && t < 0.34) {
          const k = 1 - t / 0.34,
            e = k * k * (3 - 2 * k);
          pos.x += f.o3.x * e;
          pos.z += f.o3.z * e;
          pos.y += f.o3.y * (1 - (1 - k) * (1 - k)) + Math.sin(k * Math.PI) * 0.06;
        }
        // from the hand onto the lane
        const d = pos.distanceTo(W.ball.position);
        W.ball.position.copy(pos);
        W.ball.rotation.x -= d / BALLR;
      }
    }
    const fl = W.flash;
    if (fl.userData.t0) {
      const k = (now - fl.userData.t0) / 1000;
      fl.material.opacity = Math.max(0, 1 - k / 1.4) * (0.6 + 0.4 * Math.sin(k * 20));
      if (k > 1.4) fl.userData.t0 = 0;
    }
    if (f && W.mode === 'roll' && W.ball.visible) {
      // ride behind the ball, then look at the target as it flies
      const b = W.ball.position,
        k = clamp((b.z - 0.3) / 1.2, 0, 1);
      W.camT = [
        new T.Vector3(b.x * 0.6 * k, 1.45 + b.y * 0.2, b.z + 0.95).lerp(new T.Vector3(0, 1.8, 0.98), 1 - k),
        new T.Vector3(b.x * 0.4 * k, b.y + 0.13, b.z - 0.6).lerp(new T.Vector3(0, 1.4, -0.45), 1 - k),
      ]; // ends close on the rings, clear of the score row
    }
    if (W.camT) {
      const sp = f && W.mode === 'roll' ? 5.5 : 2.6;
      W.camP.lerp(W.camT[0], Math.min(1, dt * sp));
      W.camL.lerp(W.camT[1], Math.min(1, dt * sp));
    }
    {
      const ft = W.fovT || 55,
        df = ft - W.cam.fov;
      if (Math.abs(df) > 0.02) {
        W.cam.fov += df * Math.min(1, dt * 4);
        W.cam.updateProjectionMatrix();
      }
    }
    W.cam.position.copy(W.camP);
    W.cam.lookAt(W.camL);
    if (window.batchDrawing) window.batchDrawing(W.T, W.scene);
    W.R.render(W.scene, W.cam);
  }
  function holeFlash(b, now) {
    const h = DROP[b.hole];
    if (!h) return;
    const fl = W.flash,
      big = b.v === 100;
    fl.geometry.dispose();
    fl.geometry = new W.T.RingGeometry(big ? 0.05 : 0.034, big ? 0.085 : 0.058, 40);
    fl.position.copy(tgt(W.T, h[0], h[1], 0.004));
    fl.material.color.set(big ? '#ffd84a' : b.v >= 50 ? '#7bd34d' : '#ffffff');
    fl.userData.t0 = now;
  }

  // Skee-Ball: the ball rolls and falls into a hole
  function clack(vol) {
    try {
      const a = L.ac && L.ac();
      if (a && !L.muted) {
        const now = a.currentTime,
          b = a.createBuffer(1, Math.floor(a.sampleRate * 0.06), a.sampleRate),
          ch = b.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 6);
        const s = a.createBufferSource();
        s.buffer = b;
        const fl = a.createBiquadFilter();
        fl.type = 'bandpass';
        fl.frequency.value = 1400;
        const g = a.createGain();
        g.gain.value = vol;
        s.connect(fl).connect(g).connect(a.destination);
        s.start(now);
      }
    } catch (error) {
      report(error);
    }
  }
  /* the way the ball goes once it lands: round inside its ring to the hole at the bottom (or straight into a cup) */
  function pathOf(b) {
    const h = DROP[b.hole];
    if (!h)
      return [
        [b.x, b.y],
        [b.x, b.y],
      ];
    if (b.hole === 'h50' || b.hole === 'c100l' || b.hole === 'c100r')
      return [[b.x, b.y], [(b.x + h[0]) / 2, (b.y + h[1]) / 2], h];
    const r0 = Math.hypot(b.x, b.y),
      a0 = Math.atan2(b.y, b.x || 0.0001),
      a1 = -Math.PI / 2,
      rm = RMID[b.hole];
    let da = a1 - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const out = [];
    for (let i = 0; i <= 8; i++) {
      const k = i / 8,
        r = r0 + (rm - r0) * Math.min(1, k * 1.6),
        a = a0 + da * k;
      out.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    out[8] = h;
    return out;
  }
  function startRoll(S, b) {
    const h3 = W.ball.visible ? W.ball.position.clone() : null;
    try {
      const s3 = S.pub.P[S.pub.cur];
      if (window.GamePlayers3d && GamePlayers3d.ready && GamePlayers3d.rec(W, s3))
        GamePlayers3d.act(W, s3, 'roll', { from: 0.42, then: 'stay', yaw: Math.PI });
    } catch (error) {
      report(error);
    }
    const T = W.T,
      s = S.pub.P[S.pub.cur],
      a = startPos(T, b.th && b.th.lane);
    W.ball.material.color.set(colOf(S, s));
    W.ball.visible = true;
    const land = tgt(T, b.x, b.y, BALLR),
      sp = clamp((b.th && b.th.speed) || 0.5, 0, 1),
      path = pathOf(b),
      len = path.reduce((acc, p, i) => (i ? acc + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0);
    if (b.net) land.copy(tgt(T, b.x, 0.42, BALLR)); // hits the net first
    W.roll = {
      b,
      a,
      hx: a.x + (b.x - a.x) * 0.45,
      land,
      t0: performance.now(),
      t1: 1.25 - sp * 0.35,
      t2: 0.42,
      arc: 0.1 + sp * 0.08,
      t3: b.hole === 'h50' || b.v === 100 ? 0.25 : 0.35 + len * 1.6,
      path,
    };
    {
      const o = h3 && h3.sub(a);
      if (o && o.length() < 2.4 && o.y > 0) W.roll.o3 = o;
    }
    if (b.net) {
      W.roll.path = [[b.x, 0.42], [b.x * 0.8, (0.42 + b.y) / 2], ...path];
      W.roll.t3 += 0.25;
    }
    L.sfx('tap');
  }

  // Skee-Ball: the camera, and whose turn it is
  function camTo(p, l, snap) {
    const T = W.T;
    W.camT = [new T.Vector3(...p), new T.Vector3(...l)];
    if (snap) {
      W.camP.copy(W.camT[0]);
      W.camL.copy(W.camT[1]);
    }
  }
  function sync(S) {
    const p = S.pub,
      cur = p.P[p.cur],
      ph = p.phase;
    window.resultDelay = () => !!(L.state && L.state.key === 'tvskee' && W && W.roll && !(W.roll.sunk || W.roll.done));
    if (W.seenK === 0 && p.k && ph !== 'roll') W.seenK = p.k; // a TV that joins late does not replay old balls
    if (ph === 'roll' && p.last && p.last.k > W.seenK) {
      W.seenK = p.last.k;
      startRoll(S, p.last);
    }
    W.mode = ph;
    W.lane = (p.lane || {})[cur] || 0;
    if (ph !== 'aim') {
      W.hold = false;
    }
    if (ph === 'aim' && !W.roll) W.ball.material.color.set(colOf(S, cur));
    if (ph === 'turn' || ph === 'setup' || ph === 'end') {
      if (!W.roll) W.ball.visible = false;
    }
    drawSB((p.scores[cur] || 0) - (resultDelay() && p.last ? p.last.v : 0), Math.min(3, p.ball + 1), colOf(S, cur));
    W.fovT = (ph === 'roll' || ph === 'tally') && W.cam.aspect > 1.2 ? 46 : 55;
    // rings bigger on a wide screen
    if (ph === 'setup') camTo([0.9, 2.0, 5.4], [0, 1.2, 0], !W.camT);
    else if (ph === 'tally' || ph === 'end') camTo([0, 1.78, 0.78], [0, 1.36, -0.45]);
    else if (ph === 'roll')
      camTo([0, 1.8, 0.98], [0, 1.4, -0.45]); // close on the rings
    else if (window.GamePlayers3d && GamePlayers3d.ready) {
      if (ph !== 'aim') {
        camTo([-0.05, 1.9, 5.0], [0, 0.84, -0.3]);
        W.fovT = 55;
      } else if (W.cam.aspect > 1.2) {
        camTo([0.3, 1.98, 4.95], [-0.02, 1.02, -0.4]); // over your shoulder, with the rings as big as the ball allows
        W.fovT = 33;
      } else {
        camTo([0, 1.86, 4.1], [0, 1.02, -0.4]);
        W.fovT = 40;
      }
    } else camTo(AIMC, AIML); // step back so you stand behind the ball, beside the lane
    W.F.hideAll();
    if (
      window.GamePlayers3d &&
      GamePlayers3d.ready &&
      cur &&
      (ph === 'turn' || ph === 'aim' || (ph === 'roll' && W.roll && performance.now() - (W.roll.t0 || 0) < 600))
    ) {
      const g = GamePlayers3d.fig(
        W,
        cur,
        ph === 'turn' ? 'wave' : 'idle',
        ph === 'turn' ? { h: 1.45 } : { h: 1.45, yaw: Math.PI /* solid */ },
      );
      if (g) g.position.set(ph === 'turn' ? -0.2 : -0.56, 0, ph === 'turn' ? 3.1 : 2.75);
    }
    if (ph === 'roll' && window.GamePlayers3d) {
      clearTimeout(W.g3to);
      W.g3to = setTimeout(() => {
        if (W && window.GamePlayers3d) {
          W.g3hid = null;
          GamePlayers3d.hideAll(W);
        }
      }, 650);
    }
  }
  function dispose() {
    try {
      cancelAnimationFrame(W.raf);
      W.R.dispose();
      W.R.forceContextLoss && W.R.forceContextLoss();
    } catch (error) {
      report(error);
    }
    W = null;
  }

  // Skee-Ball: the score on the big screen
  /* a handful of paper bits flying out from behind a good score */
  const burst = v =>
    `<span class="sbburst">${Array.from({ length: v === 100 ? 22 : 12 }, (_, i) => {
      const angle = i * 2.4,
        far = 150 + ((i * 67) % 190);
      return `<i style="--c:${['#ffd84a', '#5be0ff', '#ff5fa2', '#7bd34d'][i % 4]};--x:${Math.round(Math.cos(angle) * far * 1.4)}px;--y:${Math.round(Math.sin(angle) * far)}px"></i>`;
    }).join('')}</span>`;
  function hud(S) {
    const p = S.pub,
      cur = p.P[p.cur];
    if (p.phase === 'setup')
      return `<div class="sbsetup"><h1>Skee-Ball</h1><p>3 turns of 3 balls. Roll up the lane into the rings. The corner cups score 100.</p>
      <div class="ppl">${p.P.map(s => `<div>${L.fig(s, 'happy')}${nm(S, s)}</div>`).join('')}</div><p class="pill y">${nm(S, p.P[0])} presses Start</p></div>`;
    const board = `<div class="sbboard"><h3>Skee-Ball · Turn ${Math.min(p.frame + 1, p.frames)} of ${p.frames}</h3>${[...p.P].map(s => `<div class="${s === cur ? 'cur' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nm(S, s)}</span><b>${p.scores[s]}</b></div>`).join('')}</div>`;
    const balls = `<span class="sbballs" style="--pc:${colOf(S, cur)}">${[0, 1, 2].map(i => `<i class="${i < p.balls.length ? 'used' : ''}"></i>`).join('')}</span>`;
    const ban = `<div class="sbban">${L.av(cur)}<div><b>${nm(S, cur)}</b><span>${p.scores[cur]} points</span></div>${balls}</div>`;
    const SB = window.ScorePanel
      ? ScorePanel.turn(S, {
          title: 'Skee-Ball',
          goal: `Turn ${Math.min(p.frame + 1, p.frames)} of ${p.frames}`,
          score: s => p.scores[s],
          sub: (s, on) =>
            on
              ? p.balls.length < 3
                ? `${3 - p.balls.length} ${3 - p.balls.length === 1 ? 'ball' : 'balls'} left`
                : p.phase === 'tally' || p.phase === 'turn'
                  ? 'Turn done'
                  : 'Last ball'
              : 'points',
          tag: 'Rolling',
        })
      : ''; // shared score panel
    const last = p.balls.length ? p.balls[p.balls.length - 1] : null,
      done = (W && W.roll && W.roll.sunk) || (W && W.roll && W.roll.done) || (W && !W.roll);

    const fig = ''; // the player is the character: nobody stands beside the lane
    const shown = done || p.phase !== 'roll' ? p.balls : p.balls.slice(0, -1),
      col = colOf(S, cur),
      goal =
        p.phase === 'tally'
          ? ''
          : chase({
              ...p,
              balls: shown,
              scores: { ...p.scores, [cur]: p.scores[cur] - (shown.length < p.balls.length ? last.v : 0) },
            }),
      card = L.onePhone
        ? ''
        : `<div class="sbcard">${targetPic(shown, col, p.phase === 'roll')}<div class="sbrow">${[0, 1, 2].map(i => (shown[i] ? `<span>${shown[i].v}</span>` : '<span class="wait">0</span>')).join('')}</div>${goal ? `<p>${goal}</p>` : ''}</div>`;
    if (p.phase === 'turn') return (SB || ban + board) + fig;
    if (p.phase === 'aim')
      return (
        (SB || ban + board) +
        fig +
        card +
        (p.frame + p.ball > 0 && !(W && W.hold) && !(S.seats[cur] && S.seats[cur].bot)
          ? ''
          : `<div class="sbprompt ${S.seats[cur] && S.seats[cur].bot ? 'rvbt ' : ''}${W && W.hold ? 'go' : ''}"><span class="ph"></span>${W && W.hold ? 'Roll it!' : S.seats[cur] && S.seats[cur].bot ? `${nm(S, cur)} is lining up` : 'Hold the big button and roll the ball'}</div>`)
      );
    if (p.phase === 'roll' && last)
      return (
        (SB || ban + board) +
        fig +
        card +
        (done
          ? `<div class="sbpop ${last.back ? 'back' : last.v === 100 ? 'big' : last.v <= 20 ? 'small' : ''}">${last.v >= 40 ? burst(last.v) : ''}${esc(say(last))}</div>`
          : '')
      );
    if (p.phase === 'tally') {
      const tot = turnTotal(p.balls),
        praise =
          p.best && p.k > 3 && tot >= Math.max(...p.P.map(s => p.best[s] || 0))
            ? 'Best turn yet!'
            : tot >= 150
              ? 'Wow!'
              : tot >= 100
                ? 'Great turn!'
                : '';
      return (
        (SB || ban + board) +
        fig +
        card +
        `<div class="sbtally">${p.balls.map((b, i) => `<span><small>ball ${i + 1}</small>${b.v}</span>`).join('')}<b>${tot}</b>${praise ? `<span class="sbsay">${praise}</span>` : ''}</div>`
      );
    }
    return board;
  }

  // Skee-Ball: the game itself
  L.game('tvskee', {
    title: 'Skee-Ball',
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      if (!el.querySelector('.sbtv')) {
        el.innerHTML = `<div class="sbtv"><canvas class="sbcv"></canvas><div class="sbhud"></div></div>`;
        el.__hk = null;
        if (W) dispose();
      }
      const h = el.querySelector('.sbhud');
      if (!W) {
        if (!el.__sbLoading) {
          el.__sbLoading = 1;
          paint(h, '<div class="sbload">Warming up the lanes…</div>');
          K.libs()
            .then(async ({ T }) => {
              const built = el.isConnected && (await build(el.querySelector('.sbtv'), T));
              el.__sbLoading = 0;
              if (!built) return;
              const S2 = L.state;
              if (S2 && S2.key === 'tvskee') {
                sync(S2);
                h.__hk = null;
                paint(h, hud(S2));
              }
            })
            .catch(e => {
              el.__sbLoading = 0;
              console.error(e);
              paint(h, '<div class="sbload">This TV could not draw 3D</div>');
            });
        }
        return;
      }
      sync(S);
      paint(h, hud(S));
      clearInterval(el.__sbT);
      if (S.pub.phase === 'roll') {
        let n = 0;
        el.__sbT = setInterval(() => {
          if (!L.state || L.state.key !== 'tvskee' || !W || ++n > 20) return clearInterval(el.__sbT);
          paint(h, hud(L.state));
          if (W.roll && (W.roll.sunk || W.roll.done)) clearInterval(el.__sbT);
        }, 200);
      }
    },
    tvMsg(m, S) {
      if (m.t !== 'skin' || !W || !S || !S.pub || S.pub.phase !== 'aim') return;
      if (m.a === 'hold') {
        const was = W.hold;
        W.hold = !!m.on;
        if (m.arm != null) W.arm = +m.arm || 0;
        if (!W.hold) W.arm = 0;
        if (was !== W.hold) {
          const h = document.querySelector('.sbhud');
          if (h) paint(h, hud(S));
        }
      }
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat,
        cur = p.P[p.cur],
        mine = me === cur;
      if (p.over) {
        el.dataset.sb = '';
        return paint(
          el,
          `<div class="waitbox"><b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      }
      if (!p.P.includes(me)) {
        el.dataset.sb = '';
        return paint(el, `<div class="waitbox"><b>Watch the TV</b><span>Skee-Ball is on</span></div>`);
      }
      if (p.phase === 'setup') {
        el.dataset.sb = '';
        if (me !== p.P[0])
          return paint(
            el,
            `<div class="waitbox">${L.fig(me, 'happy')}<b>Skee-Ball</b><span>${nm(S, p.P[0])} starts the game.</span>${K.motionRow('roll')}</div>`,
          );
        return paint(
          el,
          `<h1 class="h">Skee-Ball</h1><p class="hs">3 turns of 3 balls each. Rings score 10 to 50, the two corner cups score 100.</p>
          <p class="hs" style="margin-top:12px">Use the arrows to pick your spot. Then hold the big button and swing your phone underhand, like rolling the ball up the lane. Medium power lands in the middle, harder goes higher up the rings.</p>${K.motionRow('roll')}<button class="btn pink" data-a="sb-go" style="margin-top:auto">Start</button>`,
        );
      }
      if (mine && p.phase === 'aim') return controller(el, S);
      el.dataset.sb = '';
      const last = p.balls.length ? p.balls[p.balls.length - 1] : null;
      const rank = [...p.P]
        .sort((a, b) => p.scores[b] - p.scores[a])
        .map(s => `<div>${L.av(s)}<span>${nm(S, s)}</span><b>${p.scores[s]}</b></div>`)
        .join('');
      if (mine && p.phase === 'turn')
        return paint(
          el,
          `<div class="waitbox">${L.fig(me, 'happy')}<b>You're up!</b><span>3 balls</span><button class="btn pink" data-a="sb-skip">Ready</button>${K.motionRow('roll')}</div>`,
        );
      if (p.phase === 'roll' && last && el.lastShown !== last.k) {
        el.lastShown = last.k;
        el.callShownAt = Date.now();
        clearTimeout(el.hideTimer);
        el.hideTimer = setTimeout(
          () => {
            if (L.state && L.state.key === 'tvskee' && el.isConnected) this.ph(el, L.state);
          },
          last.back ? 2250 : 2350,
        );
      }
      if (p.phase === 'roll' && last && Date.now() - el.callShownAt < (last.back ? 2250 : 2350) - 15)
        return paint(el, `<div class="waitbox"><b>Rolling…</b><span>Watch the TV</span></div>`);
      if (mine && (p.phase === 'roll' || p.phase === 'tally')) {
        if (last && el.__sbk !== last.k) {
          el.__sbk = last.k;
          if (last.v >= 50) L.buzz && L.buzz([40, 50, 40, 50, 120]);
        }
        return paint(
          el,
          `<div class="waitbox"><div class="sbres">${L.onePhone ? '' : targetPic(p.balls, colOf(S, me), true)}</div><b>${esc(last ? (last.back ? 'Rolled back' : last.v + ' points') : '')}</b><span>${esc(last && last.th && last.th.auto ? 'Time ran out, so it rolled for you' : feel(last))}</span><span>${p.scores[me]} total</span></div>`,
        );
      }
      return paint(
        el,
        `<div class="waitbox"><b>${nm(S, cur)} is rolling</b><span>Turn ${Math.min(p.frame + 1, p.frames)} of ${p.frames}</span>${L.onePhone ? '' : `<div class="sbgap">${targetPic(p.phase === 'roll' && last && Date.now() - el.callShownAt < 2300 ? p.balls.slice(0, -1) : p.balls, colOf(S, cur))}</div>`}<div class="sblist">${rank}</div></div>`,
      );
    },
    act(a, b) {
      if (a === 'sb-go') {
        K.askMotion();
        L.g('go');
      }
      if (a === 'sb-skip') {
        K.askMotion();
        L.g('skip');
      }
    },
  });

  // Skee-Ball: the phone: roll the ball
  const feel = b => {
    if (!b || !b.th || b.th.auto) return '';
    const p = b.th.speed;
    return b.back
      ? 'Too soft, it did not make the hump'
      : b.net
        ? 'Too hard, it hit the net'
        : p < 0.45
          ? 'A bit soft, it landed low'
          : p > 0.66
            ? 'A bit hard, it went high'
            : 'Good power';
  };
  K.on(() => {
    try {
      const S = L.state;
      if (S && S.key === 'tvskee') {
        const gm = document.getElementById('gm');
        if (gm) {
          gm.__hk = null;
          GameViews.tvskee.ph(gm, S);
        }
      }
    } catch (error) {
      report(error);
    }
  });

  /* the phone: pick your spot, then swing underhand */
  const LANEK = 'sb-lane';
  function controller(el, S) {
    const p = S.pub,
      me = L.seat,
      key = p.frame + ':' + p.cur + ':' + p.ball;
    if (el.dataset.sb !== key || !el.querySelector('.sbc')) {
      el.dataset.sb = key;
      el.__hk = null;
      el.innerHTML = `<div class="sbc" style="--pc:${colOf(S, me)}"><div class="sbhd"><b>Ball ${p.ball + 1} of 3</b><span>${p.scores[me]} points</span></div>
        <div class="sblane"><button data-sbl="-1" aria-label="Move left">◀</button><div class="sbstrip">${[-2, -1, 0, 1, 2].map(v => `<i style="left:${50 + v * 20}%"></i>`).join('')}<em></em></div><button data-sbl="1" aria-label="Move right">▶</button></div>
        <div class="skpad g2${L.onePhone ? ' sbflat' : ''}"><div class="sbart"><div class="sbway"></div>${targetPic(p.balls, colOf(S, me))}<em></em></div><i class="skgrip">${K.GRIP ? K.GRIP.remote : ''}</i><div><b></b><span></span></div></div><div class="skfeel"></div><div class="sbmoh"></div></div>`;
      bind(el, S, me);
    }
    const lb = el.querySelector('.skpad b'),
      lt = K.MO.ok ? 'Hold & swing' : 'Hold & swipe up';
    if (lb.textContent !== lt) lb.textContent = lt;
    const tip = el.querySelector('.skpad span'),
      t = K.MO.ok
        ? 'Thumb here, phone up. Swing back, then roll it underhand and let go.'
        : 'A medium swipe lands in the middle.';
    if (tip.textContent !== t) tip.textContent = t;
    const mh = el.querySelector('.sbmoh'),
      mr = K.motionRow('roll');
    if (mh.__h !== mr) {
      mh.__h = mr;
      mh.innerHTML = mr;
    }
  }
  function bind(el, S, me) {
    let lane = (S.pub.lane || {})[me];
    if (lane == null) {
      lane = +Saved.get(LANEK) || 0;
    }
    const pad = el.querySelector('.skpad'),
      em = el.querySelector('.sbstrip em'),
      show = () => {
        em.style.left = 50 + lane * 20 + '%';
        pad.style.setProperty('--lane', lane);
      };
    const set = v => {
      lane = clamp(Math.round(v), -2, 2);
      show();
      L.g('lane', { v: lane });
      Saved.set(LANEK, String(lane));
      L.buzz && L.buzz(10);
    };
    el.querySelectorAll('[data-sbl]').forEach(b => b.addEventListener('click', () => set(lane + +b.dataset.sbl)));
    show();
    L.g('lane', { v: lane });
    /* the ball on the button follows your thumb, and rolls away when you let go */
    let downY = null;
    const ballY = y => pad.style.setProperty('--dy', y + 'px');
    pad.addEventListener('pointerdown', e => (downY = e.clientY));
    pad.addEventListener(
      'pointermove',
      e => downY != null && ballY(Math.max(-pad.clientHeight * 0.5, Math.min(24, e.clientY - downY))),
    );
    for (const done of ['pointerup', 'pointercancel'])
      pad.addEventListener(done, () => {
        downY = null;
        ballY(0);
      });
    const fb = el.querySelector('.skfeel');
    K.pad(pad, {
      game: 'skee',
      v2: !!K.readSwing2,
      lo: 110,
      hi: 650,
      noLate: true,
      onHold: on => L.g('hold', { on: on ? 1 : 0 }),
      onArm: a => L.g('hold', { on: 1, arm: a }),
      onThrow: t => {
        fb.textContent =
          t.how === 'swing'
            ? `Swing read: power ${Math.round(t.speed * 100)}%`
            : `Swipe power ${Math.round(t.speed * 100)}%`;
        L.g('roll', {
          speed: Math.round(t.speed * 100) / 100,
          line: Math.round((t.line || 0) * 100) / 100,
          rel: t.rel || 0,
          how: t.how,
        });
      },
    });
  }
})();
