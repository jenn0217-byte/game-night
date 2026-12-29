/* Made by tools/one-phone-screens.js from public/games/tvdom.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvdom. Change it there. */
(() => {
// Mexican Train: the dominoes and the trains
/*
 * Dominos (Mexican Train) on the TV, 2 to 8 players. TV: the hub with the round's double, one train
 * per player plus the shared Mexican Train (gold), train markers that pop up when a train opens, the
 * players along the bottom. Phone: your hand (drag tiles to plan, linked tiles get numbers), tap a
 * tile, then tap a glowing train (or drag the tile onto it). Same tiles and pips as the phone game.
 */
const esc = L.esc,
  paint = L.paint;
const { playerName } = L;
const col = s => (s === 'mx' ? '#F2A900' : (L.pcol && L.pcol[s]) || '#888');
const T = s => s.split('-').map(Number);

/* the phone game's tiles, verbatim (pips, colours, face) */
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
  const P = [
    [],
    [c(0.5, 0.5)],
    [c(0.27, 0.27), c(0.73, 0.73)],
    [c(0.27, 0.27), c(0.5, 0.5), c(0.73, 0.73)],
    [c(0.27, 0.27), c(0.73, 0.27), c(0.27, 0.73), c(0.73, 0.73)],
    [c(0.27, 0.27), c(0.73, 0.27), c(0.5, 0.5), c(0.27, 0.73), c(0.73, 0.73)],
  ];
  P[6] = [0, 1, 2].flatMap(r => [c(0.3, g3[r]), c(0.7, g3[r])]);
  P[7] = [...P[6], c(0.5, 0.5)];
  P[8] = g3.flatMap(y => g3.map(x => c(x, y))).filter(p => !(p[0] === 0.5 && p[1] === 0.5));
  P[9] = g3.flatMap(y => g3.map(x => c(x, y)));
  P[10] = g4.flatMap(y => g3.map(x => c(x, y))).filter((p, i) => !(p[0] === 0.5 && (i === 4 || i === 7)));
  P[11] = g4.flatMap(y => g3.map(x => c(x, y))).filter((p, i) => i !== 7);
  P[12] = g4.flatMap(y => g3.map(x => c(x, y)));
  return P;
})();
const DEFS = `<defs><linearGradient id="dmface" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF7"/><stop offset=".55" stop-color="#F8F3E6"/><stop offset="1" stop-color="#EAE1CC"/></linearGradient></defs>`;
function tileG(a, b, x, y, Lg, vert, cls) {
  const W = Lg / 2,
    w = vert ? W : Lg,
    h = vert ? Lg : W,
    R = W * 0.17,
    ed = W * 0.075;
  const half = (n, ox, oy) => {
    const r = W * (n <= 5 ? 0.098 : n <= 9 ? 0.084 : 0.074);
    return (MT_PIP[n] || [])
      .map(([px, py]) => {
        const cx = ox + px * W,
          cy = oy + py * W;
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 1.12).toFixed(2)}" fill="#000" opacity=".22"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(2)}" fill="${MT_COL[n]}"/>`;
      })
      .join('');
  };
  const bar = vert
    ? `<rect x="${(x + W * 0.14).toFixed(1)}" y="${(y + W - W * 0.022).toFixed(1)}" width="${(W * 0.72).toFixed(1)}" height="${(W * 0.044).toFixed(2)}" rx="${(W * 0.02).toFixed(2)}" fill="#3A342A"/>`
    : `<rect x="${(x + W - W * 0.022).toFixed(1)}" y="${(y + W * 0.14).toFixed(1)}" width="${(W * 0.044).toFixed(2)}" height="${(W * 0.72).toFixed(1)}" rx="${(W * 0.02).toFixed(2)}" fill="#3A342A"/>`;
  const sx = x + (vert ? W / 2 : W),
    sy = y + (vert ? W : W / 2);
  const spin = `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${(W * 0.062).toFixed(2)}" fill="#B8902F"/>`;
  return `<g class="dmg${cls ? ' ' + cls : ''}"><rect x="${(x + W * 0.05).toFixed(1)}" y="${(y + ed + W * 0.06).toFixed(1)}" width="${w}" height="${h}" rx="${R}" fill="rgba(0,0,0,.3)"/><rect x="${x}" y="${(y + ed).toFixed(1)}" width="${w}" height="${h}" rx="${R}" fill="#C9BFA8"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${R}" fill="url(#dmface)" stroke="#BDB39C" stroke-width="${(W * 0.025).toFixed(2)}"/><rect x="${(x + W * 0.05).toFixed(1)}" y="${(y + W * 0.04).toFixed(1)}" width="${(w - W * 0.1).toFixed(1)}" height="${(W * 0.05).toFixed(2)}" rx="${(W * 0.025).toFixed(2)}" fill="#fff" opacity=".7"/>${bar}${half(a, x, y)}${half(b, vert ? x : x + W, vert ? y + W : y)}${spin}</g>`;
}
const tileSVG = (s, Lg, o) => {
  o = o || {};
  const [a0, b0] = T(s),
    [a, b] = o.flip ? [b0, a0] : [a0, b0],
    v = o.v !== false,
    W = Lg / 2,
    w = v ? W : Lg,
    h = v ? Lg : W;
  return `<svg class="dmtile${o.cls ? ' ' + o.cls : ''}" viewBox="-1 -1 ${w + 3} ${h + 4}" width="${w + 3}" height="${h + 4}" aria-label="${a} and ${b}">${DEFS}${tileG(a, b, 0, 0, Lg, v)}</svg>`;
};
const loco = (c, x, y, s) =>
  `<g class="dmloco" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="1" rx="13" ry="3" fill="rgba(0,0,0,.3)"/><rect x="-12" y="-11" width="15" height="10" rx="2" fill="${c}"/><rect x="1" y="-17" width="10" height="16" rx="2.2" fill="${c}"/><rect x="-9" y="-19" width="4" height="8" rx="1" fill="${c}"/><path d="M-13 -1h4l-2 -4h-2z" fill="${c}"/><circle cx="-7" cy="-1" r="3.2" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><circle cx="1" cy="-1" r="3.2" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><circle cx="8" cy="-1" r="3.2" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><rect x="3" y="-15" width="6" height="5" rx="1" fill="rgba(0,0,0,.35)"/><rect x="-11" y="-10" width="13" height="3" rx="1.5" fill="#fff" opacity=".45"/></g>`;
const locoSVG = (c, px) =>
  `<svg class="dmlocos" viewBox="-15 -21 30 25" width="${px}" height="${(px * 25) / 30}" aria-hidden="true">${loco(c, 0, 0, 1)}</svg>`;
const endOf = (p, tr) => {
  const t = (p.trains[tr] || {}).t || [];
  return t.length ? t[t.length - 1][1] : p.eng;
};
const trName = (S, tr, me) =>
  tr === 'mx' ? 'Mexican Train' : tr === me ? 'Your train' : playerName(S, tr) + '’s train';

// Mexican Train: a tile clicks, a train toots
/* sounds (the TV is the main speaker): soft clack, train toot */
function clack(dbl) {
  try {
    const a = L.ac();
    if (!a || L.muted) return;
    const t0 = a.currentTime;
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
      const g = a.createGain();
      g.gain.value = 0.7;
      n.connect(f).connect(g).connect(a.destination);
      n.start(t0 + dt);
    });
  } catch (error) {
    report(error);
  }
}
function toot() {
  try {
    const a = L.ac();
    if (!a || L.muted) return;
    const t = a.currentTime;
    [0, 0.32].forEach(d =>
      [392, 494].forEach(f => {
        const o = a.createOscillator(),
          g = a.createGain();
        o.type = 'sine';
        o.frequency.value = f * 2;
        const lp = a.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3000;
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.exponentialRampToValueAtTime(0.06, t + d + 0.02);
        // chime
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.26);
        o.connect(lp).connect(g).connect(a.destination);
        o.start(t + d);
        o.stop(t + d + 0.3);
      }),
    );
  } catch (error) {
    report(error);
  }
}

addStyles(`
/* Mexican Train: how the TV and the phones look */
/* styles */
html.ingame:has(.dmroot) .tvtop,
html.ingame:has(.dmroot) #host,
html.ingame:has(.dmroot) #bubble {
  display: none !important;
}
html.ingame:has(.dmroot) #stage {
  top: 0;
  padding: 0;
}
html.ingame:has(.dmroot) #joinqr {
  transform: scale(0.62);
  transform-origin: 100% 100%;
  opacity: 0.85;
}
.dmroot {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  font-family: 'Lavi Text', system-ui, sans-serif;
  color: #fff;
  overflow: hidden;
  background: radial-gradient(1200px 700px at 50% 40%, #2c2a44 0%, #1b1a2b 60%, #141322 100%);
}
.dmroot:before {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0.07;
  background-image:
    radial-gradient(circle at 12px 12px, #fff 2.5px, transparent 3px),
    radial-gradient(circle at 36px 36px, #fff 2.5px, transparent 3px);
  background-size: 48px 48px;
  animation: dmpat 40s linear infinite;
  pointer-events: none;
}
@keyframes dmpat {
  to {
    background-position: 480px 480px;
  }
}
html.tv:root:root .dmroot {
  background:
    url(art/mm/wood_mid.webp) center/cover,
    #8a5530;
}
html.tv:root:root .dmroot:before {
  display: none;
}
html.tv:root:root .dmrow .dmnm {
  font:
    700 calc(var(--fs) * 0.5)/1.05 Fredoka,
    'Lavi Display',
    sans-serif;
}
html.tv:root:root .dmrow .dmnm small {
  font:
    600 max(2.4vh, calc(var(--fs) * 0.34))/1.15 Fredoka,
    'Lavi Text',
    sans-serif;
  color: #fff;
}
html.tv:root:root .dmrow.mx .dmnm {
  font-size: calc(var(--fs) * 0.4);
}
html.tv:root:root .dmp em {
  font-size: 2.5vh;
}
html.tv3d:root:root .dmrow .dmwho {
  gap: 18px;
}
html.tv3d:root:root .dmrow .dmnm {
  text-shadow:
    0 2px 0 rgba(0, 0, 0, 0.55),
    0 0 10px rgba(0, 0, 0, 0.35);
}
.dmtop {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 2vh;
  padding: 1.6vh 2.2vw 0;
}
.dmlogo {
  font: 400 4.4vh/1 'Lavi Display';
  letter-spacing: 0.04em;
  color: #ffc1da;
  text-shadow: 0 0.4vh 0 #8a5a00;
}
.dmban {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.7vh;
}
.dmban em {
  font:
    600 2.7vh/1.1 Fredoka,
    'Lavi Text',
    sans-serif;
  font-style: normal;
  color: #fff;
  white-space: nowrap;
}
html .dmban b {
  border: 0;
  border-radius: 99px;
  background: #fff;
  color: #2a2d3a;
  font:
    700 4.6vh/1 Fredoka,
    'Lavi Display',
    sans-serif;
  padding: 0.8vh 2.6vw 0.8vh 0.9vh;
  transform: none;
  box-shadow: 0 0.5vh 1.6vh rgba(0, 0, 0, 0.35);
}
html .dmban b > span {
  display: flex;
  align-items: center;
  gap: 1vw;
  transform: none;
}
.dmban .dmav {
  width: 6.4vh;
  height: 6.4vh;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 0.5vh var(--c);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dmban .dmav svg {
  width: 118%;
  height: 118%;
  margin-top: 12%;
}
html:root body .dmban b,
html:root body .dmban b span {
  color: #2a2d3a !important;
  -webkit-text-fill-color: #2a2d3a !important;
  text-shadow: none !important;
}
html:root body .dmban {
  padding: 1vh 2vw !important;
  border-radius: 0 0 2.6vh 2.6vh !important;
  flex: 0 1 auto !important;
  margin: -1.6vh auto 0 !important;
}
html .dmp b {
  font-size: 3.1vh;
  max-width: 12vw;
}
html .dmp em {
  font-size: 2.3vh;
}
html .dmp .dmpf {
  width: 7vh;
  height: 7vh;
}
html .dmp .dmsc {
  font-size: 5vh;
}
html .dmrow .dmnm small {
  font-size: max(2.2vh, 0.36em);
}
.dmban b {
  display: inline-block;
  background: #12111d;
  border: 0.35vh solid #f2559a;
  color: #fff;
  font: 400 3.6vh/1 'Lavi Display';
  letter-spacing: 0.02em;
  padding: 1.1vh 3vw;
  transform: skewX(-8deg);
  border-radius: 1vh;
  box-shadow: 0 0.8vh 0 rgba(0, 0, 0, 0.35);
  max-width: 58vw;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dmban b > span {
  display: inline-block;
  transform: skewX(8deg);
}
.dmban b.pop {
  animation: dmpop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1);
}
@keyframes dmpop {
  0% {
    transform: scale(0.7);
  }
  100% {
    transform: scale(1);
  }
}
.dmmeta {
  display: flex;
  gap: 1vw;
  font: 600 2.3vh/1 'Lavi Text';
}
.dmmeta span {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 99px;
  padding: 0.9vh 1.4vw;
  white-space: nowrap;
}
.dmmeta span b {
  color: #ffc1da;
}
.dmtable {
  position: relative;
  z-index: 1;
  flex: 1;
  margin: 1.6vh 2.2vw 1vh;
  border-radius: 3vh;
  background: radial-gradient(ellipse at 40% 45%, #2f8a57 0%, #1f6b42 55%, #17553a 100%);
  box-shadow:
    inset 0 0 0 0.6vh #6b3f1e,
    inset 0 0 0 1.2vh #8a5428,
    inset 0 1.8vh 4vh rgba(0, 0, 0, 0.35),
    0 1vh 3vh rgba(0, 0, 0, 0.5);
  overflow: hidden;
}
.dmtable:after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: repeating-linear-gradient(35deg, rgba(255, 255, 255, 0.018) 0 3px, transparent 3px 7px);
  pointer-events: none;
}
.dmwire {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.dmhub {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #55575f, #2a2b31 60%, #1b1c20);
  box-shadow:
    0 1vh 2vh rgba(0, 0, 0, 0.45),
    inset 0 0 0 0.5vh #777a84,
    inset 0 0 0 1vh #2a2b31;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dmhub .dmtile {
  filter: drop-shadow(0 0.5vh 0.4vh rgba(0, 0, 0, 0.5));
}
.dmhub i {
  position: absolute;
  bottom: -4.2vh;
  left: 50%;
  transform: translateX(-50%);
  font: 400 2.2vh/1 'Lavi Display';
  color: #ffc1da;
  white-space: nowrap;
  text-shadow: 0 0.25vh 0 rgba(0, 0, 0, 0.5);
}
.dmrow {
  position: absolute;
  display: flex;
  align-items: center;
}
.dmrow .dmwho {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 0.8vw;
  position: relative;
}
.dmrow .dmface {
  width: var(--fs);
  height: var(--fs);
  border-radius: 50%;
  background: #fff;
  box-shadow:
    0 0 0 0.45vh var(--c),
    0 0.5vh 1vh rgba(0, 0, 0, 0.4);
  overflow: hidden;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dmrow .dmface svg {
  width: 118%;
  height: 118%;
  margin-top: 12%;
}
.dmrow.mx .dmface {
  background: radial-gradient(circle at 40% 35%, #ffe27a, #f2a900);
  font-size: calc(var(--fs) * 0.6);
  line-height: 1;
}
.dmrow .dmnm {
  font: 400 calc(var(--fs) * 0.42)/1 'Lavi Display';
  color: #fff;
  text-shadow: 0 0.3vh 0 rgba(0, 0, 0, 0.45);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: var(--nw);
}
.dmrow .dmnm small {
  display: block;
  font: 600 calc(var(--fs) * 0.26)/1.25 'Lavi Text';
  color: rgba(255, 255, 255, 0.8);
  text-shadow: none;
}
.dmrow.turn .dmface {
  box-shadow:
    0 0 0 0.45vh var(--c),
    0 0 0 1vh #f2559a,
    0 0 2.4vh #f2559a;
}
.dmrow .dmtrk {
  position: relative;
  flex: 1;
  height: 100%;
  display: flex;
  align-items: center;
}
.dmrow .dmtrk:before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: calc(var(--th) * 0.5);
  transform: translateY(-50%);
  border-radius: 99px;
  background: var(--c);
  opacity: 0.28;
}
.dmrow svg.dmtrain {
  position: relative;
  overflow: visible;
}
.dmrow .dmlocow {
  position: absolute;
  left: calc(var(--fs) * -0.46);
  top: calc(var(--fs) * 0.46);
  transform-origin: 50% 100%;
  z-index: 2;
  line-height: 0;
}
.dmrow .dmlocow svg {
  width: calc(var(--fs) * 0.74);
  height: auto;
}
.dmrow .dmlocow.up {
  animation: dmup 0.7s cubic-bezier(0.2, 1.7, 0.4, 1) both;
}
@keyframes dmup {
  0% {
    transform: translateY(60%) scale(0.3);
    opacity: 0;
  }
  100% {
    transform: none;
    opacity: 1;
  }
}
.dmend {
  position: relative;
  flex: 0 0 auto;
  margin-left: 0.6vw;
  min-width: calc(var(--th) * 0.9);
  height: calc(var(--th) * 0.9);
  border-radius: 99px;
  background: var(--c);
  color: #fff;
  font: 400 calc(var(--th) * 0.56)/calc(var(--th) * 0.9) 'Lavi Display';
  text-align: center;
  padding: 0 0.6vw;
  box-shadow: 0 0.4vh 0 rgba(0, 0, 0, 0.3);
  text-shadow: 0 0.2vh 0 rgba(0, 0, 0, 0.35);
}
.dmrow.mx .dmend {
  color: #3a2800;
  text-shadow: none;
}
.dmrow.can .dmend {
  background: #ffc1da;
  color: #2a2100;
  box-shadow:
    0 0 0 0.5vh var(--c),
    0 0 3vh #f2559a;
  animation: dmglow 1s ease-in-out infinite alternate;
}
@keyframes dmglow {
  to {
    box-shadow:
      0 0 0 0.5vh var(--c),
      0 0 5vh #f2559a;
  }
}
.dmrow.pend .dmend {
  background: #e5322b;
  animation: dmglow 1s ease-in-out infinite alternate;
}
.dmmore {
  flex: 0 0 auto;
  font: 700 calc(var(--th) * 0.34)/1 'Lavi Text';
  background: rgba(0, 0, 0, 0.35);
  border-radius: 99px;
  padding: 0.6vh 0.7vw;
  margin-right: 0.5vw;
  white-space: nowrap;
}
.dmg.new {
  animation: dmdrop 0.55s cubic-bezier(0.2, 1.4, 0.4, 1) both;
  transform-box: fill-box;
  transform-origin: center;
}
@keyframes dmdrop {
  0% {
    transform: translateY(-70%) scale(1.5);
    opacity: 0;
  }
  60% {
    opacity: 1;
  }
  100% {
    transform: none;
  }
}
.dmg.hot rect:nth-child(3) {
  stroke: #ffd447;
  stroke-width: 3;
}
.dmbot {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: center;
  gap: 1.2vw;
  padding: 0 2.2vw 1.8vh;
}
.dmp {
  display: flex;
  align-items: center;
  gap: 0.7vw;
  background: #252435;
  border-radius: 99px;
  padding: 0.6vh 1.4vw 0.6vh 0.6vh;
  box-shadow: 0 0.5vh 0 rgba(0, 0, 0, 0.35);
  border: 0.3vh solid transparent;
  min-width: 0;
}
.dmp.turn {
  border-color: #f2559a;
  background: #34324a;
}
.dmp .dmpf {
  width: 5.4vh;
  height: 5.4vh;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 0.4vh var(--c);
  overflow: hidden;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dmp .dmpf svg {
  width: 118%;
  height: 118%;
  margin-top: 12%;
}
.dmp b {
  display: block;
  font: 400 2.3vh/1.05 'Lavi Display';
  white-space: nowrap;
  max-width: 9vw;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dmp em {
  display: block;
  font: 600 1.7vh/1.2 'Lavi Text';
  font-style: normal;
  color: rgba(255, 255, 255, 0.75);
  white-space: nowrap;
}
.dmp .dmsc {
  font: 400 3.2vh/1 'Lavi Display';
  color: #ffc1da;
  margin-left: 0.4vw;
}
.dmp.off {
  opacity: 0.55;
}
.dmov {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(10, 9, 20, 0.62);
}
.dmcard {
  background: #fff7e3;
  color: #2a2238;
  border: 0.6vh solid #e7b53c;
  border-radius: 3vh;
  padding: 3vh 3vw;
  min-width: 56vw;
  max-width: 88vw;
  box-shadow: 0 2vh 5vh rgba(0, 0, 0, 0.5);
}
.dmcard h2 {
  margin: 0 0 0.4vh;
  font: 400 5vh/1 'Lavi Display';
  color: #2a2238;
  text-align: center;
}
.dmcard p.sub {
  margin: 0 0 2vh;
  text-align: center;
  font: 600 2.4vh/1.2 'Lavi Text';
  color: #6a5d7a;
}
.dmres {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  gap: 0.9vh 1.4vw;
  align-items: center;
}
.dmres .h {
  font: 700 1.8vh/1 'Lavi Text';
  color: #8a7d9a;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}
.dmres .f {
  width: 5vh;
  height: 5vh;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 0.35vh var(--c);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dmres .f svg {
  width: 118%;
  height: 118%;
  margin-top: 12%;
}
.dmres .n {
  font: 400 2.8vh/1 'Lavi Display';
  display: flex;
  align-items: center;
  gap: 1vw;
  min-width: 0;
}
.dmres .n span {
  display: flex;
  gap: 0.25vw;
  flex-wrap: nowrap;
  overflow: hidden;
}
.dmres .n .dmtile {
  height: 4.2vh;
  width: auto;
}
.dmres .r,
.dmres .t {
  font: 400 3.4vh/1 'Lavi Display';
  text-align: right;
  min-width: 7vw;
}
.dmres .t {
  color: #c2185b;
}
.dmres .out {
  color: #2db34a;
}
html.tv:not(.tv3d):root:root .dmcard {
  padding: 4vh 3.4vw;
  min-width: 80vw;
  box-sizing: border-box;
}
html.tv:not(.tv3d):root:root .dmcard h2 {
  font-size: 6.4vh;
  margin-bottom: 1vh;
}
html.tv:not(.tv3d):root:root .dmcard p.sub {
  font-size: 2.8vh;
  color: #5b5069 !important;
  margin-bottom: 2.6vh;
}
html.tv:not(.tv3d):root:root .dmres {
  gap: 1.5vh 1.6vw;
}
html.tv:not(.tv3d):root:root .dmres .h {
  font-size: 2.2vh;
  color: #5b5069;
}
html.tv:not(.tv3d):root:root .dmres .f {
  width: 6.6vh;
  height: 6.6vh;
}
html.tv:not(.tv3d):root:root .dmres .n {
  display: grid;
  grid-template-columns: 13.4vw 1fr;
  font-size: 3.5vh;
  white-space: nowrap;
}
html.tv:not(.tv3d):root:root .dmres .n .dmtile {
  height: 4.9vh;
  flex: none;
}
html.tv:not(.tv3d):root:root .dmres .r,
html.tv:not(.tv3d):root:root .dmres .t {
  font-size: 4.6vh;
}
.dmres .n em {
  font-style: normal;
  align-self: center;
  margin-left: 0.4vw;
  color: #5b5069;
}
@media (orientation: portrait) {
  html.tv3d:root:root .dmcard {
    zoom: 1.75;
    padding: 2.4vh 3vw;
    min-width: 84vw;
    max-width: none;
    box-sizing: border-box;
  }
  html.tv3d:root:root .dmcard h2 {
    white-space: nowrap;
  }
  html.tv3d:root:root .dmcard p.sub {
    display: none;
  }
  html.tv3d:root:root .dmres .n .dmtile,
  html.tv3d:root:root .dmres .n em {
    display: none;
  }
}
.dmbar {
  height: 1vh;
  border-radius: 99px;
  background: rgba(0, 0, 0, 0.1);
  margin-top: 2.4vh;
  overflow: hidden;
}
.dmbar i {
  display: block;
  height: 100%;
  background: #f2559a;
  transform-origin: 0 50%;
}
.dmsetup {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3vh;
  z-index: 3;
}
.dmsetup .dmbig {
  display: flex;
  gap: 0.5vw;
  align-items: center;
}
.dmsetup .dmbig .dmlocos {
  margin-right: 0.6vw;
}
@media (prefers-reduced-motion: no-preference) {
  .dmsetup .dmbig > * {
    animation: dmride 0.7s cubic-bezier(0.2, 1.2, 0.4, 1) both;
  }
  .dmsetup .dmbig > :nth-child(2) {
    animation-delay: 0.08s;
  }
  .dmsetup .dmbig > :nth-child(3) {
    animation-delay: 0.16s;
  }
  .dmsetup .dmbig > :nth-child(4) {
    animation-delay: 0.24s;
  }
  .dmsetup .dmbig > :nth-child(5) {
    animation-delay: 0.32s;
  }
  .dmsetup .dmbig > :nth-child(6) {
    animation-delay: 0.4s;
  }
}
@keyframes dmride {
  from {
    transform: translateX(70vw);
  }
}
html.tv .dmsetup h1 {
  margin: 0;
  font:
    700 7.6vh/1 Fredoka,
    'Lavi Display',
    sans-serif;
  color: #fff;
  text-shadow: 0 0.4vh 1.2vh rgba(0, 0, 0, 0.35);
}
html:root body .dmban b:not(:has(.dmav)) {
  padding: 0.9vh 2.6vw !important;
}
.dmsetup p {
  margin: 0;
  font:
    600 3.8vh/1.35 Fredoka,
    'Lavi Text',
    sans-serif;
  text-align: center;
  max-width: 70vw;
}

.dmph {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 100%;
  padding-bottom: 10px;
  -webkit-user-select: none;
  user-select: none;
}
.dmph .dmstat {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: space-between;
}
.dmph .dmpill {
  font: 800 15px/1 var(--body, system-ui);
  padding: 9px 14px;
  border-radius: 99px;
  background: #eceaf2;
  color: #3b3550;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}
.dmph .dmpill.go {
  background: #2db34a;
  color: #fff;
}
.dmph .dmpill.warn {
  background: #e5322b;
  color: #fff;
}
.dmph .dmpile {
  font: 700 13px/1.1 var(--body, system-ui);
  color: #6a6380;
  text-align: right;
}
.dmph .dmhint {
  font: 700 14px/1.3 var(--body, system-ui);
  color: #4b4560;
  text-align: center;
  min-height: 18px;
}
.dmph .dmtrs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
}
html:not(.tv3d) .dmph .dmtrs:has(> :nth-child(4)):not(:has(> :nth-child(5))) {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.dmph .dmchip {
  position: relative;
  display: flex;
  align-items: center;
  gap: 5px;
  border: 0;
  border-radius: 14px;
  background: #f4f2f8;
  padding: 6px 6px 6px 10px;
  min-height: 52px;
  min-width: 0;
  width: 100%;
  color: #2a2238;
  text-align: left;
  text-transform: none;
  justify-content: flex-start;
  box-shadow: inset 0 0 0 2px var(--c);
  font: inherit;
  letter-spacing: 0;
}
.dmph .dmchip .dmcf {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 2px var(--c);
  overflow: hidden;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}
.dmph .dmchip .dmcf svg {
  width: 118%;
  height: 118%;
  margin-top: 12%;
}
.dmph .dmchip .dmcn {
  display: block;
  flex: 1 1 auto;
  min-width: 0;
  font: 800 13px/1.15 var(--body, system-ui);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-transform: none;
  background: none;
  padding: 0;
  color: #2a2238;
}
.dmph .dmchip .dmcn small {
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: #7a7290;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dmph .dmchip .dmce {
  display: block;
  flex: 0 0 auto;
  min-width: 30px;
  height: 30px;
  border-radius: 99px;
  background: var(--c);
  color: #fff;
  font: 900 17px/30px var(--body, system-ui);
  text-align: center;
  padding: 0 4px;
}
.dmph .dmchip.mx .dmce {
  color: #3a2800;
}
.dmph .dmchip .dmlocos {
  position: absolute;
  right: -4px;
  top: -12px;
}
.dmph .dmchip.dim {
  opacity: 0.5;
}
.dmph .dmchip.can {
  background: #fff3b8;
  box-shadow:
    inset 0 0 0 3px #ffb800,
    0 0 0 3px rgba(242, 85, 154, 0.55),
    0 4px 14px rgba(255, 184, 0, 0.45);
  animation: dmchip 1s ease-in-out infinite alternate;
  opacity: 1;
}
.dmph .dmchip.over {
  transform: scale(1.06);
}
@keyframes dmchip {
  to {
    box-shadow:
      inset 0 0 0 3px #ffb800,
      0 0 0 6px rgba(242, 85, 154, 0.35),
      0 4px 18px rgba(255, 184, 0, 0.6);
  }
}
.dmph .dmhandh {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 2px;
}
.dmph .dmhandh b {
  font: 800 14px/1 var(--body, system-ui);
  color: #3b3550;
}
.dmph .dmhandh button {
  border: 0;
  border-radius: 99px;
  background: #eceaf2;
  color: #3b3550;
  font: 800 13px/1 var(--body, system-ui);
  padding: 10px 14px;
  min-height: 40px;
}
.dmph .dmhand {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 6px;
  justify-content: center;
  touch-action: none;
  padding: 4px 0;
}
.dmph .dmh {
  position: relative;
  border: 0;
  background: none;
  padding: 2px;
  border-radius: 10px;
  touch-action: none;
  transition: transform 0.15s;
}
.dmph .dmh .dmtile {
  display: block;
}
.dmph .dmh.ok {
  background: rgba(45, 179, 74, 0.14);
}
.dmph .dmh.no .dmtile {
  opacity: 0.55;
}
.dmph .dmh.sel {
  transform: translateY(-10px);
  background: #fff3b8;
  box-shadow: 0 0 0 3px #ffb800;
}
.dmph .dmh.newt {
  animation: dmnewt 0.9s ease-out 2;
}
@keyframes dmnewt {
  50% {
    box-shadow: 0 0 0 4px #29a9ee;
  }
}
.dmph .dmh i {
  position: absolute;
  top: -6px;
  left: -4px;
  min-width: 20px;
  height: 20px;
  border-radius: 99px;
  background: #2e9e57;
  color: #fff;
  font: 900 12px/20px var(--body, system-ui);
  text-align: center;
  font-style: normal;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}
.dmph .dmh.flip .dmtile {
  transform: rotate(180deg);
}
.dmph .dmh.src {
  opacity: 0.2;
}
.dmph .dmh.shake {
  animation: dmshake 0.3s;
}
@keyframes dmshake {
  25% {
    transform: translateX(-5px);
  }
  75% {
    transform: translateX(5px);
  }
}
.dmdragc {
  position: fixed;
  z-index: 60;
  pointer-events: none;
  filter: drop-shadow(0 10px 12px rgba(0, 0, 0, 0.4));
}
.dmins {
  position: fixed;
  z-index: 59;
  width: 4px;
  border-radius: 2px;
  background: #ffd60a;
  box-shadow: 0 0 10px rgba(255, 214, 10, 0.8);
  pointer-events: none;
}
.dmph .dmact {
  display: flex;
  justify-content: center;
}
.dmph .dmact .btn {
  min-width: 70%;
  font-size: 18px;
}
.dmph .dmrs {
  background: #fff7e3;
  border: 3px solid #e7b53c;
  border-radius: 18px;
  padding: 14px;
  color: #2a2238;
}
.dmph .dmrs h3 {
  margin: 0 0 4px;
  font: 900 20px/1.1 var(--body, system-ui);
  text-align: center;
}
.dmph .dmrs table {
  width: 100%;
  border-collapse: collapse;
  font: 700 15px/1.3 var(--body, system-ui);
}
.dmph .dmrs td,
.dmph .dmrs th {
  padding: 5px 4px;
  text-align: right;
}
.dmph .dmrs th:first-child,
.dmph .dmrs td:first-child {
  text-align: left;
}
.dmph .dmrs tr.me td {
  background: #fff3b8;
}
.dmph .dmopts {
  display: flex;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
}
`);
// Mexican Train: what just happened
const seen = {}; // last-move ids the TV has already animated
function fresh(id) {
  if (id == null) return false;
  const t = seen[id] || (seen[id] = performance.now());
  return performance.now() - t < 1500;
}
let lastBan = '',
  lastId = null,
  lastOpen = {};
function banner(S, ev) {
  const p = S.pub,
    l = p.last;
  if (p.phase === 'setup') return 'Get ready';
  if (p.phase === 'rend') return p.rend.out ? `${playerName(S, p.rend.out)} went out!` : 'Blocked! Nobody can play';
  if (p.phase === 'end') return 'Game over';
  if (ev && p.pend) return `Cover the double ${p.pend.v}`;
  if (ev && l && p.phase === 'play') {
    if (l.kind === 'play' && !l.closed)
      return `${playerName(S, l.by)} played on ${l.tr === l.by ? 'their own train' : l.tr === 'mx' ? 'the Mexican train' : playerName(S, l.tr) + '’s train'}`;
    if (l.kind === 'pass') return `${playerName(S, l.by)}’s train is open!`;
    if (l.kind === 'draw') return `${playerName(S, l.by)} picked up a tile`;
    if (l.kind === 'play' && l.closed) return `${playerName(S, l.by)} closed their train`;
  }
  return ev ? '' : `${playerName(S, p.turn)}’s turn`;
}

// Mexican Train: the trains on the table
function rowsLayout(el, n) {
  const DE = document.documentElement,
    XR =
      L.onePhone && innerHeight > innerWidth && !DE.classList.contains('big')
        ? 0.8
        : 1 /* room for the X under the last train on an upright phone */,
    W = el.clientWidth || 1600,
    H = (el.clientHeight || 800) * XR,
    pad = H * 0.04,
    hubD = Math.min(H * 0.34, W * 0.17),
    hubX = W * 0.03,
    rowsX = hubX + hubD + W * 0.045;
  const rh = Math.min((H - pad * 2) / n, H * (L.onePhone ? (XR < 1 ? 0.3 : 0.2) : 0.225)),
    top = (H - rh * n) / 2;
  return { W, H: H / XR, hubD, hubX, hubY: H / 2 - hubD / 2, rowsX, rh, top };
}
function trainRow(S, tr, G, i, can, fz) {
  const p = S.pub,
    t = (p.trains[tr] || {}).t || [],
    open = tr === 'mx' || (p.trains[tr] && p.trains[tr].open),
    c = col(tr);
  const th = G.rh * 0.82,
    Lg = L.onePhone ? Math.min(th, G.rh * 0.82) : G.big ? G.rh * 0.96 : th,
    Wt = Lg / 2,
    PU = L.onePhone && innerHeight > innerWidth && !document.documentElement.classList.contains('big'),
    fs = Math.min(G.rh * 0.72, L.onePhone && !PU ? 70 : 104),
    nw = PU ? 0 : L.onePhone ? Math.min(G.W * 0.12, 215) : Math.max(Math.min(G.W * 0.12, 215), fs * 2.6);
  if (PU && !G.pu) {
    G = Object.assign({}, G, { pu: 1, W: Math.min(G.W, G.rowsX + 1130) });
  } // upright phone: shorter rows, so everything is drawn bigger; the buttons below carry the names
  const avail = G.W - G.rowsX - fs - nw - G.W * 0.04 - th * 1.6;
  // tiles from the hub outward; doubles sit crosswise. Older tiles fold into +N when the row is full.
  const w = q => (q[0] === q[1] ? Wt : Lg) + Wt * 0.14;
  let sum = 0,
    from = t.length;
  while (from > 0 && sum + w(t[from - 1]) <= avail - (from > 1 ? th * 1.1 : 0)) {
    sum += w(t[from - 1]);
    from--;
  }
  const l = p.last,
    newId = l && l.kind === 'play' && l.tr === tr && fresh(l.id) ? 1 : 0;
  let x = 0,
    g = '';
  t.slice(from).forEach((q, k) => {
    const dbl = q[0] === q[1],
      last = from + k === t.length - 1,
      tw = dbl ? Wt : Lg,
      th2 = dbl ? Lg : Wt,
      y = (Lg - th2) / 2;
    g += tileG(q[0], q[1], +x.toFixed(1), +y.toFixed(1), Lg, dbl, last && newId ? 'new' : last ? 'lastt' : '');
    x += tw + Wt * 0.14;
  });
  const pend = p.pend && p.pend.tr === tr,
    turn = p.turn === tr && p.phase === 'play';
  const who =
    tr === 'mx'
      ? `<span class="dmface">🚂</span><span class="dmnm">${L.onePhone ? 'Mexican<small>Train · everyone</small>' : 'Mexican Train<small>Open to everyone</small>'}</span>`
      : `<span class="dmface">${L.head(tr)}</span><span class="dmnm">${playerName(S, tr)}${p.counts[tr] <= 3 ? `<small>${p.counts[tr]} tile${p.counts[tr] === 1 ? '' : 's'} left!</small>` : ''}</span>`;
  const lup =
    open && tr !== 'mx'
      ? `<span class="dmlocow${lastOpen[tr] === false || fresh(l && l.kind === 'pass' && l.by === tr ? l.id : null) ? ' up' : ''}">${locoSVG(c, fs * 0.9)}</span>`
      : '';
  return `<div class="dmrow ${tr === 'mx' ? 'mx' : ''}${can ? ' can' : ''}${pend ? ' pend' : ''}${turn ? ' turn' : ''}" style="left:${G.rowsX}px;top:${G.top + i * G.rh}px;width:${G.W - G.rowsX - G.W * 0.02}px;height:${G.rh}px;--c:${c};--fs:${fs}px;--nw:${nw}px;--th:${th}px">
      <div class="dmwho">${who}${lup}</div><div class="dmtrk" style="margin-left:${G.W * 0.022}px">${from > 0 ? `<span class="dmmore">+${from}</span>` : ''}${t.length ? `<svg class="dmtrain" width="${Math.ceil(x)}" height="${Lg + 4}" viewBox="0 -1 ${Math.ceil(x)} ${Lg + 4}">${DEFS}${g}</svg>` : ''}<span class="dmend">${endOf(p, tr)}</span></div></div>`;
}
function tvTable(el, S) {
  const p = S.pub,
    trs = ['mx', ...p.P],
    G = rowsLayout(el, trs.length);
  {
    const L1 = G.rh * 0.96,
      av = G.W - G.rowsX - Math.min(G.rh * 0.72, 70) - Math.min(G.W * 0.12, 215) - G.W * 0.04 - G.rh * 1.32;
    G.big = trs.every(
      tr => ((p.trains[tr] || {}).t || []).reduce((a, q) => a + L1 * (q[0] === q[1] ? 0.57 : 1.07), 0) <= av,
    );
  }
  const sel = p.sel && p.sel.by === p.turn ? p.sel.s : null;
  const fits = tr => {
    if (!sel) return false;
    if (p.pend) return p.pend.tr === tr && T(sel).includes(endOf(p, tr));
    if (!(tr === p.turn || tr === 'mx' || (p.trains[tr] && p.trains[tr].open))) return false;
    return T(sel).includes(endOf(p, tr));
  };
  const cx = G.hubX + G.hubD / 2,
    cy = G.H / 2;
  const wires = trs
    .map((tr, i) => {
      const y = G.top + i * G.rh + G.rh / 2,
        x2 = G.rowsX - 6;
      const a = Math.atan2(y - cy, x2 - cx),
        sx = cx + Math.cos(a) * G.hubD * 0.5,
        sy = cy + Math.sin(a) * G.hubD * 0.5;
      return `<path d="M${sx.toFixed(0)} ${sy.toFixed(0)} C ${(sx + (x2 - sx) * 0.5).toFixed(0)} ${sy.toFixed(0)}, ${(sx + (x2 - sx) * 0.5).toFixed(0)} ${y.toFixed(0)}, ${x2} ${y.toFixed(0)}" stroke="${col(tr)}" stroke-width="${Math.max(4, G.rh * 0.1).toFixed(0)}" fill="none" stroke-linecap="round" opacity=".75"/><circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${(G.hubD * 0.045).toFixed(0)}" fill="${col(tr)}" stroke="#1b1c20" stroke-width="2"/>`;
    })
    .join('');
  const engL = G.hubD * 0.55;
  return `<svg class="dmwire" viewBox="0 0 ${G.W} ${G.H}" preserveAspectRatio="none">${wires}</svg>
      <div class="dmhub" style="left:${G.hubX}px;top:${G.hubY}px;width:${G.hubD}px;height:${G.hubD}px">${tileSVG(p.eng + '-' + p.eng, engL)}<i>Double ${p.eng}</i></div>
      ${trs.map((tr, i) => trainRow(S, tr, G, i, fits(tr), 0)).join('')}`;
}
function tvBottom(S) {
  const p = S.pub;
  return p.P.map(
    s =>
      `<div class="dmp${p.turn === s && p.phase === 'play' ? ' turn' : ''}${S.seats && S.seats[s] && !S.seats[s].on && !S.seats[s].bot /* a computer player is not away */ ? ' off' : ''}" style="--c:${col(s)}"><span class="dmpf">${L.head(s)}</span><span><b>${playerName(S, s)}</b><em>${p.counts[s] != null && p.phase !== 'setup' ? p.counts[s] + (p.P.length > 6 ? ' left' : ' in hand') : 'Ready'}</em></span><span class="dmsc">${p.totals[s] || 0}</span></div>`,
  ).join('');
}

// Mexican Train: the end of a round
function rendCard(S) {
  const p = S.pub,
    R = p.rend;
  if (!R) return '';
  const rows = p.P.slice()
    .sort((a, b) => (p.totals[a] || 0) - (p.totals[b] || 0))
    .map(s => {
      const hl = R.hands[s] || [],
        h =
          hl
            .slice(0, 8)
            .map(x => tileSVG(x, 40, { v: false }))
            .join('') + (hl.length > 8 ? `<em>+${hl.length - 8}</em>` : '');
      return `<span class="f" style="--c:${col(s)}">${L.head(s)}</span><span class="n">${playerName(S, s)}<span>${R.out === s ? '<b class="out">Out!</b>' : h}</span></span><span class="r">${R.pips[s]}</span><span class="t">${p.totals[s]}</span>`;
    })
    .join('');
  return `<div class="dmov"><div class="dmcard"><h2>Round ${R.round + 1} of ${p.R} done</h2><p class="sub">${R.out ? playerName(S, R.out) + ' went out. Everyone else scores the pips left in their hand.' : 'Blocked. Everyone scores the pips left in their hand.'} Lowest total wins.</p>
      <div class="dmres"><span></span><span class="h">Player</span><span class="h" style="text-align:right">Round</span><span class="h" style="text-align:right">Total</span>${rows}</div>
      ${R.until ? `<div class="dmbar"><i data-bar="${R.until - 14000},${R.until}"></i></div>` : ''}</div></div>`;
}
/* tiles travel: hand -> train, pile -> hand */
function dmFly(el, p, l) {
  try {
    const root = el.querySelector('.dmroot');
    if (!root || !root.animate) return;
    const vis = e => {
      const r = e && e.getBoundingClientRect();
      return r && r.width > 4 ? r : null;
    };
    const i = p.P.indexOf(l.by),
      R0 = root.getBoundingClientRect();
    let chip = vis((el.querySelectorAll('.dmbot .dmp')[i] || root).querySelector('.dmpf'));
    if (i < 0) return;
    if (!chip) {
      const t = el.querySelector('.dmtable').getBoundingClientRect(),
        z = t.height * 0.22;
      chip =
        l.by === L.seat || p.P.length > 2
          ? { left: t.left + t.width / 2 - z / 2, top: t.bottom - z / 2, width: z, height: z }
          : { left: t.left + t.width / 2 - z / 2, top: t.top - z / 2, width: z, height: z };
    }
    const k = R0.width / (root.offsetWidth || R0.width) || 1,
      mid = r => [(r.left + r.width / 2 - R0.left) / k, (r.top + r.height / 2 - R0.top) / k];
    const go = (html, w, h, A, B, s0, s1, ms, r0) => {
      const d = document.createElement('div');
      d.className = 'gndomf';
      d.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;z-index:6;pointer-events:none;filter:drop-shadow(0 ${h * 0.12}px ${h * 0.1}px rgba(0,0,0,.4))`;
      d.innerHTML = html;
      root.appendChild(d);
      const lift = Math.min((R0.height / k) * 0.14, Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.3),
        F = [];
      for (let n = 0; n <= 14; n++) {
        const u = n / 14,
          e = 1 - Math.pow(1 - u, 2.6),
          x = A[0] + (B[0] - A[0]) * e,
          y = A[1] + (B[1] - A[1]) * e - Math.sin(e * Math.PI) * lift,
          sc = s0 + (s1 - s0) * e + Math.sin(e * Math.PI) * 0.22;
        F.push({
          transform: `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px) rotate(${(r0 * (1 - e)).toFixed(1)}deg) scale(${sc.toFixed(3)})`,
          opacity: s1 < 0.6 && u > 0.8 ? (1 - u) / 0.2 : 1,
        });
      }
      const a = d.animate(F, { duration: ms, fill: 'both', easing: 'linear' });
      a.onfinish = () => d.remove();
      setTimeout(() => d.remove(), ms + 400);
    };
    if (l.kind === 'play') {
      const n = el.querySelector('.dmtable .dmg.new');
      if (n) n.style.animation = 'none';
      const f = n && vis(n.querySelectorAll('rect')[2] || n);
      if (!f) return;
      n.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 540 });
      const end = n.closest('.dmrow').querySelector('.dmend');
      if (end)
        end.animate(
          [
            { opacity: 0, transform: 'scale(.3)' },
            { opacity: 0, transform: 'scale(.3)', offset: 0.72 },
            { opacity: 1, transform: 'scale(1.25)', offset: 0.88 },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 780 },
        );
      if (l.dbl && window.ImpactFx && ImpactFx.burst)
        setTimeout(() => ImpactFx.burst(f.left + f.width / 2, f.top + f.height / 2, 2), 540); // a double lands with a bang
      const c = n.cloneNode(true);
      c.removeAttribute('class');
      c.removeAttribute('style');
      const g = n.ownerSVGElement,
        q = n.querySelectorAll('rect')[2].getBBox(),
        z = f.width / k / q.width,
        defs = g && g.querySelector('defs');
      go(
        `<svg viewBox="${q.x} ${q.y} ${q.width} ${q.height}" width="100%" height="100%" style="overflow:visible;display:block">${defs ? defs.outerHTML : ''}${c.outerHTML}</svg>`,
        q.width * z,
        q.height * z,
        mid(chip),
        mid(f),
        0.45,
        1,
        560,
        i % 2 ? 70 : -70,
      );
    } else if (l.kind === 'draw') {
      const m = el.querySelectorAll('.dmmeta span'),
        s = vis(m[m.length - 1]);
      if (!s) return;
      const h = (chip.height / k) * 0.62;
      go(
        `<div style="width:100%;height:100%;border-radius:${h * 0.16}px;background:linear-gradient(#FFFDF6,#EFE6D2);box-shadow:0 ${h * 0.1}px 0 #C9BFA8,inset 0 0 0 ${h * 0.04}px #BDB39C"></div>`,
        h * 2,
        h,
        mid(s),
        mid(chip),
        0.8,
        0.5,
        620,
        40,
      );
    }
  } catch (error) {
    report(error);
  }
}
/* the round ends on the table: the last tile lands and the sign says who went out, then the card comes */
const CARD_MS = 3000;
let rendKey = '',
  rendAt = 0;
function cardIsDue(el, S) {
  const p = S.pub,
    R = p.rend,
    key = `${p.gid}:${R.round}`;
  if (key !== rendKey) {
    rendKey = key;
    // a screen that joins later goes straight to the card
    rendAt = R.until - L.now() < 11000 ? 0 : Date.now();
    if (rendAt)
      setTimeout(
        () => L.state && L.state.key === 'tvdom' && L.state.pub.phase === 'rend' && tvView(el, L.state),
        CARD_MS + 30,
      );
  }
  if (Date.now() - rendAt >= CARD_MS) return true;
  setTimeout(
    () =>
      L.moment(
        R.out
          ? {
              key: `dom:${key}`,
              seat: R.out,
              word: `${(S.names || {})[R.out] || ''} is out!`,
              note: 'Everyone else counts their dots',
              x: 50,
              y: 50,
              ms: 2000,
            }
          : { key: `dom:${key}`, word: 'Blocked!', note: 'Nobody can play', tone: 'plain', x: 50, y: 50, ms: 2000 },
      ),
    650,
  );
  return false;
}

// Mexican Train: the big screen
function tvView(el, S) {
  const p = S.pub;
  if (!el.querySelector('.dmroot')) {
    el.innerHTML = `<div class="dmroot"><div class="dmtop"><div class="dmlogo">DOMINOS</div><div class="dmban"></div><div class="dmmeta"></div></div><div class="dmtable"></div><div class="dmbot"></div><div class="dmovw"></div></div>`;
    window.addEventListener('resize', () => {
      const t = el.querySelector('.dmtable');
      if (t) {
        t.drawnHtml = null;
        L.state && L.state.key === 'tvdom' && tvView(el, L.state);
      }
    });
  }
  const ban = banner(S),
    bEl = el.querySelector('.dmban');
  const ev = banner(S, 1),
    evs = p.phase === 'play' && ev !== ban ? ev : '',
    who = p.phase === 'play' ? `<i class="dmav" style="--c:${col(p.turn)}">${L.head(p.turn)}</i>` : '';
  if (paint(bEl, `<b><span>${who}${ban}</span></b><em>${evs || '&nbsp;'}</em>`) && ban !== lastBan) {
    const b = bEl.querySelector('b');
    b?.classList.add('pop');
  }
  lastBan = ban;
  paint(
    el.querySelector('.dmmeta'),
    p.phase === 'setup'
      ? `<span>${p.P.length} players</span>`
      : `<span>Round <b>${p.round + 1}</b> of ${p.R}</span><span>Pick up pile <b>${p.bone}</b></span>`,
  );
  paint(el.querySelector('.dmbot'), tvBottom(S)); // first, so the table is measured right
  const tb = el.querySelector('.dmtable');
  if (p.phase === 'setup')
    paint(
      tb,
      `<div class="dmsetup"><h1>Mexican Train</h1><div class="dmbig">${locoSVG('#F2559A', 190)}${['12-12', '12-7', '7-7', '7-3', '3-9'].map(t => tileSVG(t, 170, { v: T(t)[0] === T(t)[1] })).join('')}</div><p>${playerName(S, p.P[0])} is picking how many rounds on their phone.<br>Your tiles show up on your own phone. Keep them secret!</p></div>`,
    );
  else paint(tb, tvTable(tb, S));
  paint(el.querySelector('.dmovw'), p.phase === 'rend' && cardIsDue(el, S) ? rendCard(S) : '');
  // sounds once per move
  const l = p.last;
  if (l && l.id !== lastId) {
    const first = lastId === null;
    lastId = l.id;
    if (!first) {
      dmFly(el, p, l);
      if (l.kind === 'play') clack(l.dbl);
      if (l.kind === 'play' && p.phase === 'play' && p.counts[l.by] === 1)
        L.moment({
          key: `last:${p.gid}:${l.id}`,
          seat: l.by,
          word: 'One tile left!',
          note: (S.names || {})[l.by],
          x: 50,
          y: 50,
          ms: 1500,
          tone: 'plain',
        });
      if (l.kind === 'pass') toot();
      if (l.kind === 'draw') L.sfx('whoosh');
    }
  }
  if (p.trains) for (const s of p.P) lastOpen[s] = !!(p.trains[s] && p.trains[s].open);
}

// Mexican Train: the tiles in your hand, in order
const PH = {
  sel: null,
  sort: Saved.get('gn-dm-sort') || 'num',
  drag: null,
  swallow: 0,
};
const ordKey = S => 'gn-dm-ord-' + S.pub.gid + '-' + L.seat + '-' + S.pub.round;
function getOrd(S) {
  return Saved.json(ordKey(S), null);
}
function setOrd(S, a) {
  attempt(() => Saved.set(ordKey(S), JSON.stringify(a)));
}
function sorted(hand) {
  const pip = s => {
    const [a, b] = T(s);
    return a + b;
  };
  return hand.slice().sort((x, y) => {
    const [a, b] = T(x),
      [c, d] = T(y);
    return PH.sort === 'tot'
      ? pip(y) - pip(x) || Math.max(c, d) - Math.max(a, b)
      : Math.max(c, d) - Math.max(a, b) || Math.min(c, d) - Math.min(a, b);
  });
}
function handOrder(S, hand) {
  const o = (getOrd(S) || []).filter(s => hand.includes(s));
  for (const s of sorted(hand)) if (!o.includes(s)) o.push(s);
  return o;
}
function chainFrom(order, e) {
  const out = new Map();
  let cur = e,
    n = 1;
  for (const s of order) {
    const [a, b] = T(s);
    if (a === cur) {
      out.set(s, { n: n++, flip: false });
      cur = b;
    } else if (b === cur) {
      out.set(s, { n: n++, flip: true });
      cur = a;
    } else break;
  }
  return out;
}

// Mexican Train: the phone's pages
function phView(el, S) {
  const p = S.pub,
    me = L.seat,
    pv = S.priv || {};
  if (!p.P.includes(me)) return paint(el, `<div class="waitbox"><b>Watch the TV</b><span>Dominos is on</span></div>`);
  if (p.over || p.phase === 'end')
    return paint(
      el,
      `<div class="waitbox"><b>${p.over && p.over.winner === me ? 'You won!' : p.over && p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over ? p.over.summary : '')}</span><span>Your total: ${p.totals[me]}</span></div>`,
    );
  if (p.phase === 'setup') {
    if (me !== p.P[0])
      return paint(
        el,
        `<div class="waitbox">${L.fig(me, 'happy')}<b>Dominos</b><span>${playerName(S, p.P[0])} is picking how many rounds.</span></div>`,
      );
    return paint(
      el,
      `<div class="dmph"><h1 class="h">Dominos</h1><p class="hs">Mexican Train, double twelve. ${p.P.length} players, ${p.H} tiles each. Lowest score wins.</p><p class="hs">How many rounds?</p><div class="dmopts">${[
        [1, '1 round'],
        [3, '3 rounds'],
        [13, 'Full game (13)'],
      ]
        .map(([v, t]) => `<button class="btn ${p.R === v ? '' : 'ghost'}" data-a="dm-r" data-v="${v}">${t}</button>`)
        .join('')}</div><button class="btn pink" data-a="dm-go" style="margin-top:auto">Start</button></div>`,
    );
  }
  if (p.phase === 'rend') {
    const R = p.rend,
      rows = p.P.slice()
        .sort((a, b) => p.totals[a] - p.totals[b])
        .map(
          s =>
            `<tr class="${s === me ? 'me' : ''}"><td>${s === me ? 'You' : playerName(S, s)}</td><td>${R.pips[s]}</td><td><b>${p.totals[s]}</b></td></tr>`,
        )
        .join('');
    const ok = R.ok && R.ok[me];
    return paint(
      el,
      `<div class="dmph"><div class="dmrs"><h3>Round ${R.round + 1} done</h3><p class="hs" style="text-align:center">${R.out === me ? 'You went out!' : R.out ? playerName(S, R.out) + ' went out.' : 'Blocked: nobody could play.'}</p><table><tr><th></th><th>Round</th><th>Total</th></tr>${rows}</table></div>
        <div class="dmact"><button class="btn${ok ? ' ghost' : ''}" data-a="dm-next">${me === p.P[0] ? (R.last ? 'See result' : 'Next round') : ok ? 'Ready ✓' : 'Ready'}</button></div></div>`,
    );
  }
  const hand = pv.hand || [],
    legal = pv.legal || [],
    myTurn = p.turn === me && p.phase === 'play',
    canPlay = new Set(legal.map(m => m.s));
  if (PH.sel && (!hand.includes(PH.sel.s) || PH.sel.g !== p.gid || !myTurn || !canPlay.has(PH.sel.s))) PH.sel = null;
  const sel = PH.sel && PH.sel.s,
    selTr = new Set(legal.filter(m => m.s === sel).map(m => m.tr));
  const order = handOrder(S, hand),
    chain = chainFrom(order, endOf(p, me));
  const noPlay = myTurn && !legal.length && !p.busy;
  const pill = myTurn
    ? p.pend
      ? `<span class="dmpill warn">Cover the double ${p.pend.v}</span>`
      : `<span class="dmpill go">Your turn</span>`
    : `<span class="dmpill">${playerName(S, p.turn)}’s turn</span>`; // sentence case like every other game
  const hint = !myTurn
    ? p.pend
      ? `${playerName(S, p.turn)} must cover the double ${p.pend.v}`
      : 'Drag tiles to plan your train'
    : noPlay
      ? p.bone && !p.drew
        ? 'No tile fits. Pick one up.'
        : 'Still no play. Pass and your train opens.'
      : sel
        ? 'Tap a glowing train'
        : 'Tap a tile, then tap a train';
  const trs = [me, 'mx', ...p.P.filter(q => q !== me)];
  const chips = trs
    .map(tr => {
      const c = col(tr),
        open = tr === 'mx' || (p.trains[tr] && p.trains[tr].open),
        can = selTr.has(tr),
        avail = tr === me || tr === 'mx' || open;
      return `<button class="dmchip${tr === 'mx' ? ' mx' : ''}${can ? ' can' : ''}${!avail && !can ? ' dim' : ''}" style="--c:${c}" data-a="dm-tr" data-tr="${esc(tr)}" aria-label="${esc(trName(S, tr, me))} ends on ${endOf(p, tr)}"><span class="dmcn">${tr === me ? 'You' : tr === 'mx' ? 'Mexican' : playerName(S, tr)}<small>${tr === 'mx' ? 'everyone' : open ? 'open' : tr === me ? 'your train' : 'closed'}</small></span><span class="dmce">${endOf(p, tr)}</span>${open && tr !== 'mx' ? locoSVG(c, 26) : ''}</button>`;
    })
    .join('');
  const W25 = Math.min(innerWidth, 430) - 34,
    fit25 = n => Math.floor((W25 / n - 13.6) * 2),
    chipRows = Math.ceil(trs.length / (trs.length === 4 ? 2 : 3)),
    room = innerHeight - 270 - chipRows * 70 - (noPlay ? 66 : 0),
    // big screen's phone: the biggest tiles that still show the whole hand
    largest = Math.max(
      66,
      ...[4, 5, 6, 7, 8].map(n => {
        const byWidth = fit25(n),
          byHeight = room / Math.ceil(hand.length / n) - 14;
        return Math.min(144, byWidth, byHeight);
      }),
    ),
    TL = !L.onePhone
      ? Math.floor(largest)
      : hand.length > 14
        ? 66
        : innerHeight > 760 && !document.documentElement.classList.contains('tv3d')
          ? hand.length <= 8
            ? Math.min(144, fit25(4))
            : hand.length <= 10
              ? Math.min(120, fit25(5))
              : hand.length <= 12
                ? 94
                : 76
          : hand.length <= 12 && innerHeight > 760
            ? 94
            : 76,
    nt = pv.newTile && pv.newTile.p === me ? pv.newTile.s : null;
  const tiles = order
    .map(s => {
      const ch = chain.get(s),
        ok = myTurn && canPlay.has(s);
      return `<button class="dmh${ok ? ' ok' : myTurn ? ' no' : ''}${s === sel ? ' sel' : ''}${ch ? ' ch' : ''}${ch && ch.flip ? ' flip' : ''}${s === nt ? ' newt' : ''}" data-s="${s}" data-a="dm-t" aria-label="${s.replace('-', ' and ')}">${tileSVG(s, TL)}${ch ? `<i>${ch.n}</i>` : ''}</button>`;
    })
    .join('');
  const act = noPlay
    ? `<div class="dmact">${p.bone && !p.drew ? `<button class="btn pink" data-a="dm-draw">Pick up a tile</button>` : `<button class="btn pink" data-a="dm-pass">Pass</button>`}</div>`
    : '';
  paint(
    el,
    `<div class="dmph"><div class="dmstat">${pill}<span class="dmpile">Round ${p.round + 1} of ${p.R}<br>Pile ${p.bone} · Score ${p.totals[me]}</span></div>
      <div class="dmtrs">${chips}</div><div class="dmhint">${hint}</div>${act}
      <div class="dmhandh"><b>Your tiles · ${hand.length}</b><button data-a="dm-sort">Sort by ${PH.sort === 'num' ? 'total' : 'number'}</button></div>
      <div class="dmhand">${tiles}</div></div>`,
  );
  bindDrag(el);
}
function toast(t) {
  (L.toast || (() => {}))(t, 1800);
}
function pick(S, s, btn) {
  const p = S.pub,
    pv = S.priv || {},
    me = L.seat,
    legal = pv.legal || [];
  if (p.turn !== me) {
    toast(`It’s ${(S.names || {})[p.turn] || 'their'}’s turn. You can drag tiles to plan.`);
    shake(btn);
    return;
  }
  if (p.busy) return;
  if (!legal.some(m => m.s === s)) {
    shake(btn);
    toast(p.pend ? `That one can’t cover the double ${p.pend.v}` : 'That tile doesn’t fit any open train');
    return;
  }
  PH.sel = PH.sel && PH.sel.s === s ? null : { s, g: p.gid };
  L.buzz?.(8);
  L.g('sel', { s: PH.sel ? s : null });
  phView(document.getElementById('gm'), S);
}
function playOn(S, tr) {
  const pv = S.priv || {},
    s = PH.sel && PH.sel.s;
  if (!s) return false;
  const m = (pv.legal || []).find(x => x.s === s && x.tr === tr);
  if (!m) return false;
  PH.sel = null;
  L.buzz?.(T(s)[0] === T(s)[1] ? [12, 30, 12] : 10);
  L.g('play', { s, tr });
  return true;
}
function shake(b) {
  if (!b) return;
  b.classList.remove('shake');
  void b.offsetWidth;
  b.classList.add('shake');
}

// Mexican Train: drag a tile to a train
/* drag a tile: reorder your hand (plan), or drop it on a glowing train to play it */
function bindDrag(el) {
  const hd = el.querySelector('.dmhand');
  if (!hd || hd.hasListener) return;
  hd.hasListener = 1;
  hd.addEventListener('pointerdown', e => {
    const b = e.target.closest('.dmh');
    if (!b) return;
    const r = b.getBoundingClientRect();
    PH.drag = {
      b,
      s: b.dataset.s,
      x0: e.clientX,
      y0: e.clientY,
      dx: e.clientX - r.left,
      dy: e.clientY - r.top,
      on: false,
      id: e.pointerId,
    };
  });
  const mv = e => {
    const d = PH.drag;
    if (!d || e.pointerId !== d.id) return;
    if (!d.on) {
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 9) return;
      d.on = true;
      d.c = d.b.cloneNode(true);
      d.c.className = 'dmdragc';
      document.body.appendChild(d.c);
      d.b.classList.add('src');
      d.ins = document.createElement('div');
      d.ins.className = 'dmins';
      document.body.appendChild(d.ins);
      const S = L.state;
      if (S && S.pub.turn === L.seat && (S.priv.legal || []).some(m => m.s === d.s) && !(PH.sel && PH.sel.s === d.s)) {
        PH.sel = { s: d.s, g: S.pub.gid };
        L.g('sel', { s: d.s });
        el.querySelectorAll('.dmchip').forEach(c =>
          c.classList.toggle(
            'can',
            (S.priv.legal || []).some(m => m.s === d.s && m.tr === c.dataset.tr),
          ),
        );
      }
    }
    e.preventDefault();
    d.c.style.left = e.clientX - d.dx + 'px';
    d.c.style.top = e.clientY - d.dy - 30 + 'px';
    // over a glowing train?
    const chip = [...el.querySelectorAll('.dmchip.can')].find(c => {
      const r = c.getBoundingClientRect();
      return e.clientX > r.left && e.clientX < r.right && e.clientY - 30 > r.top - 10 && e.clientY - 30 < r.bottom + 10;
    });
    el.querySelectorAll('.dmchip.over').forEach(c => c !== chip && c.classList.remove('over'));
    if (chip) chip.classList.add('over');
    d.chip = chip;
    // insertion point in the hand
    const tiles = [...el.querySelectorAll('.dmhand .dmh')].filter(x => x !== d.b);
    let best = null,
      bd = 1e9,
      after = false;
    for (const t of tiles) {
      const r = t.getBoundingClientRect(),
        cx = r.left + r.width / 2,
        cy = r.top + r.height / 2,
        dd = Math.hypot(e.clientX - cx, (e.clientY - cy) * 1.6);
      if (dd < bd) {
        bd = dd;
        best = t;
        after = e.clientX > cx;
      }
    }
    if (best && !chip) {
      const r = best.getBoundingClientRect();
      d.ins.style.display = 'block';
      d.ins.style.left = (after ? r.right : r.left) - 2 + 'px';
      d.ins.style.top = r.top + 'px';
      d.ins.style.height = r.height + 'px';
      d.to = { s: best.dataset.s, after };
    } else {
      d.ins.style.display = 'none';
      d.to = null;
    }
  };
  const up = e => {
    const d = PH.drag;
    if (!d || e.pointerId !== d.id) return;
    PH.drag = null;
    if (!d.on) return; // a tap: the click handler picks it
    PH.swallow = Date.now() + 450;
    d.c.remove();
    d.ins.remove();
    d.b.classList.remove('src');
    const S = L.state;
    if (!S) return;
    if (d.chip) {
      if (playOn(S, d.chip.dataset.tr)) return;
    }
    if (d.to) {
      const o = handOrder(S, (S.priv || {}).hand || []).filter(x => x !== d.s);
      let i = o.indexOf(d.to.s);
      if (i < 0) i = o.length;
      else if (d.to.after) i++;
      o.splice(i, 0, d.s);
      setOrd(S, o);
    }
    phView(document.getElementById('gm'), S);
  };
  window.addEventListener('pointermove', mv, { passive: false });
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  hd.addEventListener(
    'touchmove',
    e => {
      if (PH.drag && PH.drag.on) e.preventDefault();
    },
    { passive: false },
  );
}

// Mexican Train: the game itself
L.game('tvdom', {
  title: 'Dominos',
  hideHost: true,
  noBubble: true,
  noLeadBan: true,
  tv(el, S) {
    try {
      tvView(el, S);
    } catch (e) {
      console.error(e);
    }
  },
  ph(el, S) {
    phView(el, S);
  },
  act(a, b, S) {
    if (a === 'dm-r') L.g('rounds', { v: +b.dataset.v });
    if (a === 'dm-go') L.g('go');
    if (a === 'dm-next') L.g('next');
    if (a === 'dm-draw') {
      PH.sel = null;
      L.g('draw');
    }
    if (a === 'dm-pass') {
      PH.sel = null;
      L.g('pass');
    }
    if (a === 'dm-sort') {
      PH.sort = PH.sort === 'num' ? 'tot' : 'num';
      attempt(() => {
        Saved.set('gn-dm-sort', PH.sort);
        Saved.remove(ordKey(S));
      });
      phView(document.getElementById('gm'), S);
    }
    if (a === 'dm-t') {
      if (Date.now() < PH.swallow) return;
      pick(S, b.dataset.s, b);
    }
    if (a === 'dm-tr') {
      if (Date.now() < PH.swallow) return;
      if (!PH.sel) {
        if (S.pub.turn === L.seat) toast('Tap a tile first');
        return;
      }
      if (!playOn(S, b.dataset.tr)) {
        shake(b);
        toast('That tile doesn’t fit there');
      }
    }
  },
});

})();
