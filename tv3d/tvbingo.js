/* Made by tools/one-phone-screens.js from public/games/tvbingo.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvbingo. Change it there. */
(() => {
// Bingo: colors, letters and patterns
/*
 * Bingo on the TV, 2-5 players. TV: the caller. Big ball, the called board (B I N G O x 15),
 * everyone's card as a mini map along the bottom, and a big BINGO! moment with the winning card. Lavi
 * reads every ball. Phones: your own card (same cards, colors and patterns as the phone Bingo), tap
 * called numbers to daub them (or turn on auto-mark), tap BINGO when the pattern is done.
 */
const { esc } = L;
const COL = ['#FF3B5C', '#FF9F1C', '#2BB673', '#1F8BFF', '#9B5CFF'],
  LET = 'BINGO';
const letter = n => LET[Math.floor((n - 1) / 15)],
  colN = n => COL[Math.floor((n - 1) / 15)];
const paint = (el, h) => {
  const hk = h.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_');
  if (el.__hk === hk && el.firstChild) return false;
  el.__hk = hk;
  return L.paint(el, h);
};
const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
const nm = (S, s) => esc((S.names || {})[s] || s);
const PATS = [
  ['line', 'Any line'],
  ['corners', 'Corners'],
  ['x', 'Big X'],
  ['full', 'Blackout'],
];
const PAT_CELLS = {
  line: [10, 11, 12, 13, 14],
  corners: [0, 4, 20, 24],
  x: [0, 6, 12, 18, 24, 4, 8, 16, 20],
  full: [...Array(25).keys()],
};
const patIcon = k =>
  `<span class="bgpi">${Array.from({ length: 25 }, (_, i) => `<i class="${PAT_CELLS[k].includes(i) ? 'on' : ''}"></i>`).join('')}</span>`;
const ball = (n, cls) =>
  n
    ? `<span class="bgb ${cls || ''}" style="--c:${colN(n)}"><span><small>${letter(n)}</small>${n}</span></span>`
    : `<span class="bgb empty ${cls || ''}"><span>?</span></span>`;
// squares one away from finishing a line (counting only daubed called squares)
function nearSet(p, s) {
  const c = p.cards[s],
    d = p.daub[s] || '',
    cl = new Set(p.balls),
    o = new Set();
  if (!c) return o;
  for (const l of p.lines) {
    const miss = l.filter(i => !(i === 12 || (d[i] === '1' && cl.has(c[i]))));
    if (miss.length === 1) l.forEach(i => o.add(i));
  }
  return o;
}

addStyles(`
/* Bingo: how the TV and the phones look */
html.ingame:has(.bgtv) .tvtop,
html.ingame:has(.bgtv) #host,
html.ingame:has(.bgtv) #bubble {
  display: none !important;
}
html.ingame:has(.bgtv) #stage {
  top: 0;
  padding: 0;
}
.bgtv {
  position: absolute;
  inset: 0;
  overflow: hidden;
  font-family: 'Lavi Text', ui-rounded, system-ui, sans-serif;
  color: #fff;
  background: radial-gradient(ellipse at 50% 20%, #4a2a8a, #24164f 60%, #140c30);
}
.bgtv::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.06) 2px, transparent 3px) 0 0/46px 46px;
}
.bgban {
  position: absolute;
  left: 0;
  top: 34px;
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 14px 70px 18px 34px;
  background: linear-gradient(#2b2a4a, #171722);
  border-left: 14px solid #f2559a;
  box-shadow:
    inset 0 -5px 0 #f2559a,
    0 8px 18px rgba(0, 0, 0, 0.35);
  clip-path: polygon(0 0, 100% 0, calc(100% - 40px) 100%, 0 100%);
  z-index: 2;
}
.bgban b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 48px;
  font-weight: 400;
  letter-spacing: 1px;
  line-height: 1;
}
.bgban span {
  display: block;
  font-size: 22px;
  font-weight: 700;
  opacity: 0.9;
  margin-top: 4px;
}
.bgstrip {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 7px;
  background: #ffc1da;
  transition: width 0.2s linear;
}
.bgb {
  --c: #888;
  position: relative;
  display: inline-grid;
  place-items: center;
  width: var(--s, 80px);
  height: var(--s, 80px);
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 30%,
    #fff 0 6%,
    color-mix(in srgb, var(--c) 55%, #fff) 20%,
    var(--c) 62%,
    color-mix(in srgb, var(--c) 70%, #000) 100%
  );
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.35);
  flex: none;
}
.bgb > span {
  display: grid;
  place-items: center;
  width: 62%;
  height: 62%;
  border-radius: 50%;
  background: #fff;
  color: #1b1430;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: calc(var(--s, 80px) * 0.3);
  line-height: 0.9;
}
.bgb > span small {
  font-size: 0.5em;
  color: var(--c);
}
.bgb.empty {
  --c: #5b4a8a;
}
.bgb.empty > span {
  color: #9a8cc4;
}
.bgb.big {
  --s: 240px;
  animation: bgdrop 0.7s cubic-bezier(0.2, 1.5, 0.4, 1) both;
}
@keyframes bgdrop {
  from {
    transform: translateY(-160px) scale(0.6) rotate(-90deg);
    opacity: 0;
  }
}
.bgleft {
  position: absolute;
  left: 40px;
  top: 145px;
  width: 520px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}
.bgleft .cnt {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 40px;
}
.bgleft .cnt em {
  font-style: normal;
  color: #ffc1da;
}
.bgrail {
  position: absolute;
  left: 580px;
  top: 372px;
  width: 1260px;
  display: flex;
  gap: 16px;
  align-items: center;
  min-height: 96px;
}
.bgrail > b {
  font-family: Fredoka, ui-rounded, sans-serif;
  font-weight: 700;
  font-size: 32px;
  color: #8a4468;
  margin-right: 8px;
  white-space: nowrap;
}
.bgrail .bgb {
  --s: 98px;
}
.bgrail .bgb:nth-child(n + 4) {
  opacity: 0.8;
}
.bgboard {
  position: absolute;
  left: 620px;
  right: 40px;
  top: 30px;
  display: flex;
  flex-direction: column;
  gap: 26px;
  padding: 20px 24px;
  border-radius: 30px;
  background: rgba(20, 12, 48, 0.65);
  border: 4px solid rgba(255, 255, 255, 0.12);
}
.bgrow {
  display: flex;
  gap: 8px;
  align-items: center;
}
.bgrow > b {
  width: 64px;
  height: 64px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 16px;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 44px;
  background: var(--c);
  box-shadow: inset 0 -5px 0 rgba(0, 0, 0, 0.25);
}
.bgrow > i {
  flex: 1;
  aspect-ratio: 1;
  max-width: 72px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-style: normal;
  font-weight: 700;
  font-size: 27px;
  color: rgba(255, 255, 255, 0.28);
  background: rgba(255, 255, 255, 0.05);
}
.bgrow > i.on {
  color: #1b1430;
  background: radial-gradient(circle at 35% 30%, #fff 0 30%, color-mix(in srgb, var(--c) 40%, #fff) 70%);
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 30px;
  box-shadow: 0 0 0 4px var(--c);
}
.bgtv.play .bgrow > i.new {
  animation:
    bglit9 0.25s 2.2s backwards,
    bgnew 1.2s 2.3s ease-out 2;
}
@keyframes bglit9 {
  from {
    color: rgba(255, 255, 255, 0.28);
    background: rgba(255, 255, 255, 0.05);
    box-shadow: none;
  }
}
.bgrow > i.new {
  animation: bgnew 1.2s ease-out 2;
  box-shadow:
    0 0 0 5px #f2559a,
    0 0 28px #f2559a;
}
@keyframes bgnew {
  50% {
    transform: scale(1.25);
  }
}
.bgseats {
  --q: 58px;
  position: absolute;
  left: 40px;
  right: 40px;
  bottom: 34px;
  display: flex;
  justify-content: center;
  gap: 24px;
}
.bgseats:has(> :nth-child(4)) {
  --q: 52px;
  gap: 20px;
}
.bgseats:has(> :nth-child(5)) {
  --q: 45px;
  gap: 14px;
}
.bgseat {
  flex: 0 1 560px;
  min-width: 0;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 14px 16px;
  border-radius: 30px;
  background: #fff;
  color: #2a2d3a;
  border: 5px solid var(--pc);
  box-shadow: 0 10px 26px rgba(194, 58, 120, 0.18);
}
.bgseats:has(> :nth-child(5)) .bgseat {
  flex-direction: column;
  gap: 10px;
  padding: 12px 10px;
}
.bgseats:has(> :nth-child(5)) .bgseat .who {
  flex: none;
  width: 100%;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0 12px;
  justify-items: start;
}
.bgseats:has(> :nth-child(5)) .bgseat .who > :is(.av, .nd) {
  grid-row: 1/3;
  grid-column: 1;
  align-self: center;
}
.bgseats:has(> :nth-child(5)) .bgseat .who > .nd {
  grid-column: 3;
}
.bgseats:has(> :nth-child(5)) .bgseat .who > b {
  grid-column: 2;
  align-self: end;
}
.bgseats:has(> :nth-child(5)) .bgseat .st {
  grid-column: 2;
  font-size: 24px;
}
.bgseat .who {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}
:root .bgseat .av {
  width: 96px !important;
  height: 96px !important;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 5px var(--pc);
  border: 0 !important;
  box-sizing: border-box;
}
:root .bgseat .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
}
:root .bgseats:has(> :nth-child(5)) .bgseat .av {
  width: 60px !important;
  height: 60px !important;
}
.bgseat .who b {
  max-width: 100%;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 34px;
  line-height: 1.05;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bgseats:has(> :nth-child(4)) .bgseat .who b {
  font-size: 28px;
}
.bgseat .nd {
  padding: 5px 14px;
  border-radius: 999px;
  background: #fff0f6;
  font-size: 26px;
  font-weight: 800;
  white-space: nowrap;
}
.bgseats:has(> :nth-child(5)) .bgseat .nd {
  padding: 4px 9px;
  font-size: 22px;
}
.bgseat .st {
  color: #e0357f;
  font-size: 30px;
  line-height: 1;
  letter-spacing: 2px;
}
.bgseat.hot {
  animation: bgseathot 0.8s ease-in-out infinite alternate;
}
.bgseat.hot .nd {
  background: #e0317d;
  color: #fff;
}
@keyframes bgseathot {
  to {
    transform: translateY(-8px);
    box-shadow:
      0 0 0 7px #f2559a,
      0 18px 34px rgba(242, 85, 154, 0.5);
  }
}
.bgseat.won {
  background: #ffd9e8;
  box-shadow: 0 0 0 7px #f2559a;
}
.bgtiny {
  flex: none;
  display: grid;
  grid-template-columns: repeat(5, var(--q));
  gap: 4px;
}
.bgtiny i {
  height: var(--q);
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: #f6edf3;
  font-style: normal;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: calc(var(--q) * 0.5);
  line-height: 1;
  color: #7b5f70;
}
.bgtiny i.hd {
  height: calc(var(--q) * 0.62);
  border-radius: 8px;
  background: var(--c);
  color: #fff;
  font-size: calc(var(--q) * 0.46);
}
.bgtiny i.on {
  border-radius: 50%;
  background: var(--pc);
  color: #fff;
  box-shadow: inset 0 -4px 0 rgba(0, 0, 0, 0.18);
}
.bgtiny i.nr {
  background: #ffe3ee;
  color: #2a2d3a;
  box-shadow: inset 0 0 0 3px #f2559a;
}
@media (prefers-reduced-motion: reduce) {
  .bgseat.hot {
    animation: none;
  }
}
.bgset {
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
  z-index: 2;
}
.bgset h1 {
  margin: 0;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 96px;
  line-height: 1;
  text-shadow: 0 6px 0 rgba(0, 0, 0, 0.45);
}
.bgset h1 span {
  display: inline-block;
  margin: 0 2px;
}
.bgset p {
  font-size: 28px;
  font-weight: 700;
  margin: 12px 0;
}
.bgset .ppl {
  display: flex;
  justify-content: center;
  gap: 22px;
  margin: 22px 0;
}
.bgset .ppl div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 22px;
  font-weight: 700;
}
:root .bgset .ppl .av {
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
:root .bgset .ppl .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.bgset .how {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 20px;
}
.bgset .how div {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 14px;
  font-size: 21px;
  font-weight: 700;
}
.bgset .how b {
  display: block;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 30px;
  color: #ffc1da;
}
.bgset .pat {
  display: inline-flex;
  align-items: center;
  gap: 16px;
  font-size: 30px;
  font-weight: 700;
}
.bgset .pat .bgpi {
  width: 70px;
}
.bgpi {
  display: inline-grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 2px;
  width: 44px;
  flex: none;
}
.bgpi i {
  aspect-ratio: 1;
  border-radius: 2px;
  background: rgba(127, 127, 127, 0.3);
}
.bgpi i.on {
  background: #ff3b5c;
}
.bgover {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  background: rgba(14, 8, 34, 0.9);
  animation: bgfade 0.3s both;
}
@keyframes bgfade {
  from {
    opacity: 0;
  }
}
.bgover .shoutout {
  display: flex;
  gap: 14px;
}
.bgover .shoutout .bgb {
  --s: 158px;
  animation: bgletter 0.7s calc(var(--j) * 0.12s) cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
.bgover .shoutout .bgb > span {
  font-size: 78px;
}
@keyframes bgletter {
  0% {
    transform: translateY(-420px) rotate(-200deg);
  }
  70% {
    transform: translateY(14px) scale(1.06, 0.94);
  }
}
.bgover h2 {
  margin: 0;
  font-size: 40px;
  font-weight: 700;
}
.bgover .cards {
  display: flex;
  gap: 40px;
  align-items: flex-end;
}
.bgover .wc {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.bgover .wc > b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 40px;
  color: var(--pc);
}
.bgover .nx {
  font-size: 26px;
  font-weight: 700;
  opacity: 0.85;
}
.bgover .tbl {
  display: flex;
  gap: 22px;
}
.bgover .tbl div {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 26px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.08);
  padding: 8px 18px 8px 8px;
  border-radius: 999px;
}
:root .bgover .tbl .av {
  width: 48px !important;
  height: 48px !important;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 3px var(--pc);
  border: 0 !important;
  box-sizing: border-box;
}
:root .bgover .tbl .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.bgcard {
  --pc: #ff3b5c;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.3);
  color: #1b1430;
}
.bgcard .hd {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}
.bgcard .hd b {
  display: grid;
  place-items: center;
  border-radius: 10px;
  color: #fff;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: var(--hf, 30px);
  padding: 2px 0;
}
.bgcard .gr {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}
.bgsq {
  position: relative;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 12px;
  background: #f2eefa;
  font: inherit;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: var(--nf, 30px);
  color: #1b1430;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}
.bgsq.free {
  font-size: calc(var(--nf, 30px) * 0.5);
  color: #9b5cff;
}
.bgsq .dab {
  position: absolute;
  inset: 9%;
  border-radius: 50%;
  background: var(--pc);
  opacity: 0.82;
  box-shadow: inset 0 -4px 0 rgba(0, 0, 0, 0.18);
}
.bgsq .dab.fresh {
  animation: bgdab 0.25s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
@keyframes bgdab {
  from {
    transform: scale(0.3);
    opacity: 0;
  }
}
.bgsq.dabbed span {
  position: relative;
  color: #fff;
}
.bgsq.hot {
  background: #fff2b8;
  box-shadow: inset 0 0 0 3px #ffc21a;
  animation: bghot 1s ease-in-out infinite alternate;
}
@keyframes bghot {
  to {
    box-shadow: inset 0 0 0 5px #ffc21a;
  }
}
.bgsq.nr {
  box-shadow: inset 0 0 0 3px var(--pc);
}
.bgsq.win {
  background: #ffc1da;
}
.bgsq.win .dab {
  background: #e0317d;
}
.bgover .bgsq.win {
  animation: bgwin 0.5s calc(0.5s + var(--j, 0) * 0.16s) ease-out both;
}
.bgover .bgsq.win .dab {
  animation: bgwin 0.5s calc(0.5s + var(--j, 0) * 0.16s) ease-out both;
}
@keyframes bgwin {
  0% {
    transform: none;
  }
  40% {
    transform: scale(1.35) rotate(-8deg);
  }
  100% {
    transform: none;
  }
}
.bgover .cheer {
  width: 340px;
  height: 520px;
  display: grid;
  place-items: end center;
}
.bgover .cheer > * {
  width: 100%;
  height: 100%;
}
.bgsq.no {
  animation: bgno 0.35s;
}
@keyframes bgno {
  25% {
    transform: translateX(-5px);
  }
  75% {
    transform: translateX(5px);
  }
}

.bgp {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 12px;
}
.bgp .top {
  display: flex;
  align-items: center;
  gap: 12px;
}
.bgp .top .bgb {
  --s: 78px;
}
.bgp .top .info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.bgp .top .info b {
  font-size: 20px;
  font-weight: 900;
  white-space: nowrap;
}
.bgp .top .info span {
  white-space: nowrap;
  font-size: 14px;
  font-weight: 700;
  opacity: 0.75;
}
.bgp .top .nd {
  font-weight: 900;
  font-size: 16px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(127, 127, 127, 0.14);
}
.bgp .top .nd.h {
  background: #ffc1da;
  color: #2a1a00;
}
.bgp .bgcard {
  --nf: 26px;
  --hf: 24px;
  padding: 8px;
}
.bgshout {
  border: 0;
  border-radius: 20px;
  padding: 16px;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 40px;
  letter-spacing: 2px;
  background: #d9d3e6;
  color: #fff;
  box-shadow: inset 0 -6px 0 rgba(0, 0, 0, 0.12);
}
.bgshout.ready {
  background: linear-gradient(#ff5c7a, #e0284e);
  animation: bgready 0.6s ease-in-out infinite alternate;
  box-shadow:
    inset 0 -6px 0 rgba(0, 0, 0, 0.2),
    0 8px 24px rgba(224, 40, 78, 0.45);
}
@keyframes bgready {
  to {
    transform: scale(1.04);
  }
}
.bgshout.sent {
  background: #2bb673;
}
.bgauto {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 800;
  font-size: 15px;
}
.bgauto input {
  width: 22px;
  height: 22px;
}
.bgseg {
  display: flex;
  gap: 6px;
  margin: 6px 0 12px;
}
.bgseg button {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  border: 0;
  border-radius: 14px;
  padding: 10px 4px;
  font: inherit;
  font-weight: 900;
  font-size: 14px;
  background: rgba(127, 127, 127, 0.15);
  color: inherit;
}
.bgseg button.on {
  background: #7b3fe4;
  color: #fff;
}
.bgseg button.on .bgpi i.on {
  background: #ffc1da;
}
.bglbl {
  font-weight: 900;
  font-size: 14px;
  opacity: 0.7;
  text-transform: uppercase;
  letter-spacing: 1px;
}
.bgwait {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
  padding-top: 8px;
}
.bgwait b {
  font-size: 24px;
}
.bgwait span {
  font-size: 16px;
  font-weight: 700;
  opacity: 0.85;
}
`);
// Bingo: a card, and the TV's page
// one card (TV or phone). o: { act: tap action, nr: near set, win: winning cells }
function cardHTML(p, s, S, o) {
  o = o || {};
  const c = p.cards[s] || [],
    d = p.daub[s] || '',
    cl = new Set(p.balls),
    win = new Set(o.win || []);
  const hd = LET.split('')
    .map((x, i) => `<b style="background:${COL[i]}">${x}</b>`)
    .join('');
  const sq = c
    .map((n, i) => {
      const dab = i === 12 || (d[i] === '1' && cl.has(n)),
        hot = o.act && n && cl.has(n) && !dab && (p.phase === 'call' || p.phase === 'check');
      return `<button class="bgsq${dab ? ' dabbed' : ''}${hot ? ' hot' : ''}${o.nr && o.nr.has(i) && !dab ? ' nr' : ''}${win.has(i) ? ' win' : ''}${n === 0 ? ' free' : ''}" ${o.act && !dab && n ? `data-a="${o.act}" data-i="${i}"` : 'disabled'}>${dab ? `<i class="dab"${win.has(i) ? ` style="--j:${[...win].indexOf(i)}"` : ''}></i>` : ''}<span>${n === 0 ? 'FREE' : n}</span></button>`;
    })
    .join('');
  return `<div class="bgcard" style="--pc:${colOf(S, s)};${o.style || ''}"><div class="hd">${hd}</div><div class="gr">${sq}</div></div>`;
}

function tvHTML(S) {
  const p = S.pub,
    P = p.P;
  const pat = `<span class="pat">${patIcon(p.pat)}${esc(p.patName)}</span>`;
  if (p.phase === 'setup')
    return `<div class="bgtv"><div class="bgset"><h1>${LET.split('')
      .map((x, i) => `<span style="color:${COL[i]}">${x}</span>`)
      .join('')}</h1><p>Everyone gets a card on their phone. I call the balls.</p>
      <div class="ppl">${P.map(s => `<div style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nm(S, s)}</span></div>`).join('')}</div>
      <p>${pat} · first to ${p.W} bingo${p.W === 1 ? '' : 's'}</p>
      <div class="how"><div><b>Watch</b>A new ball every few seconds</div><div><b>Daub</b>Tap the called numbers on your card</div><div><b>Shout</b>Pattern done? Tap BINGO! first</div></div>
      <p style="margin-top:20px;opacity:.85">${nm(S, P[0])} picks the pattern and starts on their phone</p></div></div>`;
  const b = p.balls,
    last = b[b.length - 1];
  const sub =
    p.phase === 'ready'
      ? 'Here come the balls'
      : p.phase === 'check'
        ? 'Checking the card…'
        : `${esc(p.patName)} · first to ${p.W}`;
  const ban = `<div class="bgban"><div><b>Bingo</b><span>Game ${p.g} · ${sub}</span></div><i class="bgstrip"></i></div>${(() => {
    // a big moment when someone is one number away
    const o = p.phase === 'call' ? P.filter(s => p.need[s] === 1) : [];
    return o.length
      ? `<div class="bgone" style="--pc:${colOf(S, o[0])}">${o
          .slice(0, 5)
          .map(s => L.av(s))
          .join(
            '',
          )}<b>${o.length === 1 ? nm(S, o[0]) + ' needs one number!' : o.length === 2 ? nm(S, o[0]) + ' and ' + nm(S, o[1]) + ' need one number!' : o.length === P.length ? 'Everyone needs one number!' : o.length + ' players need one number!'}</b></div>`
      : '';
  })()}`;
  const left = `<div class="bgleft">${
    p.phase === 'ready'
      ? `<span class="bgb empty" style="--s:300px"><span>${Math.max(1, Math.ceil((p.dl - L.now()) / 1000))}</span></span><div class="cnt">Get ready!</div>`
      : `<div class="bgcage${p.phase === 'call' ? ' spin' : ''}"><div class="drum"><i></i><i></i><i></i><i></i><b style="--c:#E8433B"></b><b style="--c:#F2A516"></b><b style="--c:#2BB673"></b><b style="--c:#2E86DE"></b><b style="--c:#9B59D0"></b></div><span class="crank"></span><span class="chute"></span></div>${(() => {
          const nb = window.bingoLastCall !== last;
          window.bingoLastCall = last;
          return ball(last, 'big' + (nb ? ' bgnew' : ''));
        })()}`
  }
      ${
        b.length
          ? `<div class="bgrail"><span class="cnt">Ball <em>${b.length}</em> of 75</span>${b
              .slice(-9, -1)
              .reverse()
              .map(n => ball(n))
              .join('')}</div>`
          : ''
      }</div>`;
  const cl = new Set(b);
  const board = `<div class="bgboard">${LET.split('')
    .map(
      (x, r) =>
        `<div class="bgrow" style="--c:${COL[r]}"><b>${x}</b>${Array.from({ length: 15 }, (_, k) => {
          const n = r * 15 + k + 1;
          return `<i class="${cl.has(n) ? 'on' : ''}${n === last ? ' new' : ''}">${n}</i>`;
        }).join('')}</div>`,
    )
    .join('')}</div>`;
  const heads = LET.split('')
    .map((x, i) => `<i class="hd" style="--c:${COL[i]}">${x}</i>`)
    .join('');
  const ppl = `<div class="bgseats">${P.map(s => {
    const nd = p.need[s],
      d = p.daub[s] || '',
      nr = nearSet(p, s),
      won = p.shout.includes(s);
    const squares = (p.cards[s] || [])
      .map(
        (n, i) =>
          `<i class="${i === 12 || (d[i] === '1' && cl.has(n)) ? 'on' : nr.has(i) ? 'nr' : ''}">${n || '★'}</i>`,
      )
      .join('');
    return `<div class="bgseat ${won ? 'won' : nd <= 1 ? 'hot' : ''}" style="--pc:${colOf(S, s)}"><div class="who">${L.av(s)}<b>${nm(S, s)}</b><span class="nd">${won || nd === 0 ? 'BINGO!' : nd + ' to go'}</span><span class="st">${'★'.repeat(p.wins[s] || 0)}${'☆'.repeat(Math.max(0, p.W - (p.wins[s] || 0)))}</span></div><div class="bgtiny">${heads}${squares}</div></div>`;
  }).join('')}</div>`;
  let over = '';
  if (p.phase === 'check' || p.phase === 'gend') {
    const W = p.phase === 'gend' && p.gres ? p.gres.win : p.shout,
      wl = (p.gres && p.gres.lines) || {};
    const sc = W.length > 3 ? 0.5 : W.length > 2 ? 0.62 : W.length > 1 ? 0.8 : 0.9;
    const cards = W.map(
      s =>
        `<div class="wc" style="--pc:${colOf(S, s)}"><b>${nm(S, s)}</b>${cardHTML(p, s, S, { win: p.phase === 'gend' ? wl[s] : [], style: `width:${Math.round(400 * sc)}px;--nf:${Math.round(40 * sc)}px;--hf:${Math.round(38 * sc)}px` })}</div>`,
    ).join('');
    const tbl =
      p.phase === 'gend'
        ? `<div class="tbl">${P.map(s => `<div style="--pc:${colOf(S, s)}">${L.av(s)}${nm(S, s)} <span style="color:#FFD447">${'★'.repeat(p.wins[s] || 0) || '–'}</span></div>`).join('')}</div>`
        : '';
    over = `<div class="bgover"><div class="shoutout">${LET.split('')
      .map((x, i) => `<span class="bgb" style="--c:${COL[i]};--j:${i}"><span>${x}</span></span>`)
      .join(
        '',
      )}</div><h2>${W.length > 1 ? 'Shared! ' + L.andList(W.map(s => nm(S, s))) + (W.length > 2 ? ' all got it' : ' both got it') : W.length ? nm(S, W[0]) + ' got it on ball ' + b.length : ''}</h2><div class="cards">${W.length === 1 ? `<div class="cheer">${L.fig(W[0], 'cheer')}</div>` : ''}${cards}</div>${tbl}
        <div class="nx">${p.phase === 'check' ? 'Anyone else? Tap BINGO now!' : p.last ? "And that's the match…" : 'New cards coming up…'}</div></div>`;
  }
  return { ban, left, board, ppl, over };
}
// the TV is painted in zones so a new ball (or someone daubing) only redraws what changed
function tvPaint(el, S) {
  const h = tvHTML(S);
  if (typeof h === 'string') return paint(el, h);
  if (!el.querySelector('.bgtv.play')) {
    el.__hk = null;
    L.paint(
      el,
      '<div class="bgtv play"><div class="z-ban"></div><div class="z-left"></div><div class="z-board"></div><div class="z-ppl"></div><div class="z-over"></div></div>',
    );
  }
  for (const k of ['ban', 'left', 'board', 'ppl', 'over']) paint(el.querySelector('.z-' + k), h[k]);
}

// Bingo: the game itself
L.game('tvbingo', {
  title: 'Bingo',
  hideHost: true,
  noBubble: true,
  noLeadBan: true,
  tv(el, S) {
    const draw = () => {
      const S2 = L.state;
      if (!S2 || S2.key !== 'tvbingo' || !el.isConnected) return false;
      const p = S2.pub;
      // caller: a ding and Lavi reads the ball; a fanfare on BINGO
      const nb = p.balls ? p.balls.length : 0,
        k = p.g + ':' + nb;
      if (el.__ball !== k) {
        const first = el.__ball == null;
        el.__ball = k;
        if (!first && nb && p.phase === 'call') {
          const n = p.balls[nb - 1];
          try {
            window.bingoRollSound && document.querySelector('#stage .bgcage.has3d')
              ? window.bingoRollSound()
              : L.sfx('ding');
          } catch (error) {
            report(error);
          }
          try {
            L.say(letter(n) + ' ' + n);
          } catch (error) {
            report(error);
          }
        }
      }
      const ns = (p.shout || []).length + ':' + p.g;
      if (el.__sh !== ns) {
        const first = el.__sh == null;
        el.__sh = ns;
        if (!first && p.shout && p.shout.length) {
          try {
            L.sfx('win');
            L.confetti(140);
          } catch (error) {
            report(error);
          }
        }
      }
      const sig = S2.v + ':' + (p.phase === 'call' ? '' : p.dl ? Math.ceil((p.dl - L.now()) / 1000) : '');
      if (el.__sig !== sig) {
        el.__sig = sig;
        tvPaint(el, S2);
      }
      const sb = el.querySelector('.bgstrip');
      if (sb) {
        const ms = { slow: 8000, normal: 6000, fast: 4500 }[p.speed] || 6000;
        sb.style.width =
          (p.phase === 'call' ? Math.max(0, Math.min(100, ((p.dl - L.now()) / ms) * 100)) : 0).toFixed(1) + '%';
      }
      return true;
    };
    draw();
    clearInterval(el.__bgT);
    el.__bgT = setInterval(() => {
      if (!draw()) clearInterval(el.__bgT);
    }, 150);
  },
  ph(el, S) {
    const p = S.pub,
      me = L.seat,
      pv = S.priv || {};
    if (p.over)
      return paint(
        el,
        `<div class="bgwait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'You won !' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    if (!p.P.includes(me)) return paint(el, `<div class="bgwait"><b>Watch the TV</b><span>Bingo is on</span></div>`);
    if (p.phase === 'setup') {
      if (me !== p.P[0])
        return paint(
          el,
          `<div class="bgwait">${L.fig(me, 'happy')}<b>Bingo</b><span>${nm(S, p.P[0])} picks the pattern and starts.</span></div>`,
        );
      const seg = (a, list, cur) =>
        `<div class="bgseg">${list.map(([v, t, x]) => `<button class="${v === cur ? 'on' : ''}" data-a="bg-opt" data-k="${a}" data-v="${v}">${x || ''}${t}</button>`).join('')}</div>`;
      return paint(
        el,
        `<h1 class="h">Bingo</h1><p class="hs">Everyone gets a card. The TV calls the balls.</p>
          <div class="bglbl">Win with</div>${seg(
            'pat',
            PATS.map(([k, t]) => [k, t, patIcon(k)]),
            p.pat,
          )}
          <div class="bglbl">Ball speed</div>${seg(
            'speed',
            [
              ['slow', 'Relaxed'],
              ['normal', 'Normal'],
              ['fast', 'Quick'],
            ],
            p.speed,
          )}
          <div class="bglbl">First to</div>${seg(
            'W',
            [
              [1, '1 bingo'],
              [2, '2 bingos'],
              [3, '3 bingos'],
            ],
            p.W,
          )}
          <p class="hs">About ${Math.max(2, Math.round(((({ line: 35, corners: 50, x: 60, full: 70 }[p.pat] || 40) * ({ slow: 8, normal: 6, fast: 4.5 }[p.speed] || 6)) / 60) * p.W))} minutes${p.pat === 'full' ? '. Blackout is the long one' : ''}.</p><button class="btn pink" data-a="bg-go">Start</button>`,
      );
    }
    const b = p.balls,
      last = b[b.length - 1],
      nd = p.need[me],
      sent = p.shout.includes(me),
      ready = nd === 0 && !sent && (p.phase === 'call' || p.phase === 'check');
    if (p.phase === 'gend') {
      const W = p.gres ? p.gres.win : [],
        mine = W.includes(me);
      return paint(
        el,
        `<div class="bgwait">${L.fig(me, mine ? 'cheer' : 'happy')}<b>${mine ? (W.length > 1 ? 'Shared BINGO!' : 'BINGO! You got it!') : L.andList(W.map(s => nm(S, s))) + ' got BINGO'}</b><span>You have ${p.wins[me] || 0} of ${p.W} bingo${p.W === 1 ? '' : 's'}</span><span>${p.last ? "That's the match!" : 'New cards coming…'}</span></div>`,
      );
    }
    const top = `<div class="top">${p.phase === 'ready' ? `<span class="bgb empty"><span>…</span></span>` : ball(last)}<div class="info"><b>${p.phase === 'ready' ? 'New card!' : `Ball ${b.length} of 75`}</b><span>${esc(p.patName)} · ★ ${p.wins[me] || 0} of ${p.W}</span></div><span class="nd ${nd <= 1 ? 'h' : ''}">${nd === 0 ? 'BINGO!' : nd === 1 ? 'One to go!' : nd + ' to go'}</span></div>`;
    return paint(
      el,
      `<div class="bgp">${top}${cardHTML(p, me, S, { act: 'bg-d', nr: nearSet(p, me) })}
        <button class="bgshout ${sent ? 'sent' : ready ? 'ready' : ''}" ${ready ? 'data-a="bg-bingo"' : 'disabled'}>${sent ? 'BINGO! ✓' : 'BINGO!'}</button>
        <label class="bgauto"><input type="checkbox" data-a="bg-auto" ${pv.auto ? 'checked' : ''}> Auto-mark my numbers</label></div>`,
    );
  },
  act(a, b) {
    const d = (b && b.dataset) || {};
    if (a === 'bg-opt') L.g(d.k, { v: d.k === 'W' ? +d.v : d.v });
    if (a === 'bg-go') L.g('go');
    if (a === 'bg-auto') L.g('auto', { v: b && b.checked ? 1 : 0 });
    if (a === 'bg-bingo') {
      L.g('bingo');
      L.buzz && L.buzz([30, 40, 80]);
    }
    if (a === 'bg-d') {
      const S = L.state,
        p = S && S.pub,
        n = p && p.cards[L.seat] && p.cards[L.seat][+d.i];
      if (n && !p.balls.includes(n)) {
        b.classList.remove('no');
        void b.offsetWidth;
        b.classList.add('no');
        L.sfx('tick');
        return;
      }
      if (b && !b.querySelector('.dab')) {
        b.insertAdjacentHTML('afterbegin', '<i class="dab fresh"></i>');
        b.classList.add('dabbed');
        b.classList.remove('hot');
      }
      L.g('daub', { i: +d.i });
      L.buzz && L.buzz(12);
    }
  },
});

})();
addStyles(`
/* Bingo: light colors */
html.tv .bgtv {
  background: radial-gradient(ellipse at 40% 35%, #ffffff, #fff0f6 45%, #ffdcea) !important;
  color: #2a2d3a !important;
}
html.tv .bgboard {
  background: #fff !important;
  border-color: #f7b6d2 !important;
  box-shadow: 0 0.6rem 1.6rem rgba(194, 58, 120, 0.14) !important;
}
html.tv .bgrow > i:not(.on) {
  color: #c9b3c0 !important;
  background: #fff0f6 !important;
}
`);
addStyles(`
/* Bingo: the cage without 3D */
.bgcage {
  position: relative;
  width: 250px;
  height: 190px;
  margin-bottom: -30px;
  z-index: 0;
}
.bgcage .drum {
  position: absolute;
  left: 20px;
  top: 0;
  width: 170px;
  height: 170px;
  border-radius: 50%;
  border: 7px solid #f2559a;
  background: radial-gradient(circle at 40% 35%, rgba(255, 255, 255, 0.9), rgba(255, 240, 246, 0.55));
  box-shadow:
    0 10px 24px rgba(194, 58, 120, 0.25),
    inset 0 0 0 4px rgba(255, 255, 255, 0.7);
  overflow: hidden;
}
.bgcage .drum i {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 3px solid rgba(242, 85, 154, 0.55);
  transform: rotate(calc(var(--k, 0) * 45deg)) scaleX(0.35);
}
.bgcage .drum i:nth-child(2) {
  --k: 1;
}
.bgcage .drum i:nth-child(3) {
  --k: 2;
}
.bgcage .drum i:nth-child(4) {
  --k: 3;
}
.bgcage .drum b {
  position: absolute;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff 0 18%, var(--c) 55%);
  box-shadow: 0 2px 3px rgba(0, 0, 0, 0.2);
  left: 70px;
  top: 110px;
}
.bgcage .drum b:nth-child(6) {
  left: 40px;
  top: 120px;
}
.bgcage .drum b:nth-child(7) {
  left: 100px;
  top: 118px;
}
.bgcage .drum b:nth-child(8) {
  left: 58px;
  top: 88px;
}
.bgcage .drum b:nth-child(9) {
  left: 88px;
  top: 84px;
}
.bgcage.spin .drum {
  animation: bgspin 1.4s linear infinite;
}
.bgcage.spin .drum b {
  animation: bgtumble 0.7s ease-in-out infinite alternate;
}
.bgcage.spin .drum b:nth-child(odd) {
  animation-duration: 0.55s;
}
@keyframes bgspin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes bgtumble {
  to {
    transform: translate(-14px, -46px);
  }
}
.bgcage .crank {
  position: absolute;
  left: 180px;
  top: 72px;
  width: 46px;
  height: 12px;
  border-radius: 6px;
  background: #c2337a;
  transform-origin: 0 50%;
}
.bgcage .crank:after {
  content: '';
  position: absolute;
  right: -8px;
  top: -8px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #f2559a;
  box-shadow: inset 0 -3px 0 #c2337a;
}
.bgcage.spin .crank {
  animation: bgspin 1.4s linear infinite;
}
.bgcage .chute {
  position: absolute;
  left: 92px;
  top: 160px;
  width: 34px;
  height: 26px;
  border-radius: 0 0 12px 12px;
  background: #f2559a;
  box-shadow: inset 0 -4px 0 #c2337a;
}
.bgleft .bgb.big {
  position: relative;
  z-index: 1;
}
.bgleft .bgb.big.bgnew {
  animation: bgroll 1s cubic-bezier(0.3, 1.25, 0.5, 1) both;
}
@keyframes bgroll {
  0% {
    transform: translate(-10px, -150px) scale(0.12) rotate(-260deg);
    opacity: 0;
  }
  25% {
    opacity: 1;
  }
  70% {
    transform: translate(0, 12px) scale(1.04) rotate(8deg);
  }
  85% {
    transform: translate(0, -6px) scale(0.99);
  }
  100% {
    transform: none;
  }
}
`);
(() => {
// Bingo: the 3D cage: sizes and colors
/*
 * real 3D bingo cage in the game's look (pink wire barrel, white glossy stand), balls match the big
 * ball, each new ball rolls down a chute into the big ball
 */
let W = 420,
  H = 300,
  G = null,
  started = false,
  COL = ['#FF3B5C', '#FF9F1C', '#2BB673', '#1F8BFF', '#9B5CFF'];

addStyles(`
/* Bingo: the 3D cage on the page */
.bgcage.has3d {
  width: 420px;
  height: 300px;
  margin-bottom: -64px;
}
.bgcage.has3d > *:not(canvas) {
  display: none !important;
}
.bgcage > canvas.bgc3 {
  position: absolute;
  left: 0;
  top: 0;
  width: 420px;
  height: 300px;
}
.bgleft .bgcage.has3d ~ .bgb.big.bgnew {
  animation: bgout 1.1s cubic-bezier(0.25, 1.15, 0.4, 1) 1.35s both;
}
@keyframes bgout {
  0% {
    transform: translate(0, -195px) scale(0.11);
    opacity: 0;
  }
  6% {
    opacity: 1;
  }
  65% {
    transform: translate(0, 10px) scale(1.04);
  }
  82% {
    transform: translate(0, -5px) scale(0.99);
  }
  100% {
    transform: none;
    opacity: 1;
  }
}
`);
// Bingo: a ball rolls down
/*
 * sound: soft glass notes step down with the ball in the chute, then a bell chord when the big
 * ball lands. Sine/triangle only, lowpassed (Lavi Sound Kit rules). bingoRollSound(A,t0,out) also
 * renders offline for the preview video.
 */
const DUR = 1.4,
  LAND = 1.35 + 1.1 * 0.65;
window.bingoRollSound = function (A, t0, out) {
  try {
    if (!A) {
      if (window.SoundKit && SoundKit.muted && SoundKit.muted()) return;
      A =
        (window.SoundKit && SoundKit.ac && SoundKit.ac()) ||
        window.soundContext ||
        (window.soundContext = new (window.AudioContext || window.webkitAudioContext)());
      if (A.state === 'suspended') A.resume();
    }
    t0 = t0 == null ? A.currentTime + 0.02 : t0;
    const vol = window.SoundKit && SoundKit.vol != null ? SoundKit.vol : 1;
    const lp = A.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 4200;
    const mg = A.createGain();
    mg.gain.value = 0.8 * vol;
    lp.connect(mg).connect(out || A.destination);
    function note(t, f, d, v, ty) {
      [
        [1, ty || 'sine', v],
        [2, 'sine', v * 0.18],
      ].forEach(h => {
        const o = A.createOscillator(),
          g = A.createGain();
        o.type = h[1];
        o.frequency.value = f * h[0];
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(h[2], t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0006, t + d);
        o.connect(g).connect(lp);
        o.start(t);
        o.stop(t + d + 0.05);
      });
    }
    // cage lift: two soft wood-ish taps as the ball leaves the drum
    note(t0, 392, 0.16, 0.16, 'triangle');
    note(t0 + 0.1, 330, 0.16, 0.12, 'triangle');
    // ball rolling down: pentatonic steps placed where the ball is in the chute (same ease as the picture)
    const fs = [1318.5, 1174.7, 1046.5, 880, 784, 659.3];
    fs.forEach((f, k) => {
      const pr = (k + 1) / (fs.length + 1),
        t = (Math.acos(1 - 2 * pr) / Math.PI) * DUR;
      note(t0 + 0.12 + t, f, 0.5, 0.13);
    });
    // landing: warm bell chord C major when the big ball settles
    [523.3, 659.3, 784, 1046.5].forEach((f, k) => {
      note(t0 + LAND + k * 0.03, f, 1.6, 0.16 - k * 0.02);
    });
    note(t0 + LAND, 261.6, 1.2, 0.12, 'triangle');
  } catch (error) {
    report(error);
  }
};

// Bingo: the 3D cage
function ballTex(T, c) {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 64;
  const x = cv.getContext('2d');
  x.fillStyle = c;
  x.fillRect(0, 0, 128, 64);
  x.fillStyle = '#fff';
  [32, 96].forEach(u => {
    x.beginPath();
    x.ellipse(u, 32, 15, 19, 0, 0, 7);
    x.fill();
  });
  const t = new T.CanvasTexture(cv);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function build(T) {
  const cv = document.createElement('canvas');
  cv.className = 'bgc3';
  const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(2);
  r.setSize(W, H, false);
  r.outputColorSpace = T.SRGBColorSpace;
  r.shadowMap.enabled = true;
  const sc = new T.Scene(),
    cam = new T.PerspectiveCamera(28, W / H, 0.1, 50);
  cam.position.set(0, 2.2, 6.6);
  cam.lookAt(0, 1.0, 0);
  sc.add(new T.HemisphereLight(0xffffff, 0xf7c6da, 1.7));
  const d = new T.DirectionalLight(0xffffff, 2.2);
  d.position.set(2.5, 6, 4);
  d.castShadow = true;
  d.shadow.mapSize.set(1024, 1024);
  d.shadow.camera.left = -3;
  d.shadow.camera.right = 3;
  d.shadow.camera.top = 3;
  d.shadow.camera.bottom = -3;
  sc.add(d);
  const ec = document.createElement('canvas');
  ec.width = 64;
  ec.height = 32;
  const x = ec.getContext('2d'),
    g = x.createLinearGradient(0, 0, 0, 32);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.48, '#fff0f6');
  g.addColorStop(0.56, '#e7a9c3');
  g.addColorStop(1, '#b86a8c');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 32);
  const et = new T.CanvasTexture(ec);
  et.mapping = T.EquirectangularReflectionMapping;
  et.colorSpace = T.SRGBColorSpace;
  sc.environment = et;
  const pink = new T.MeshStandardMaterial({ color: 0xf2559a, metalness: 0.35, roughness: 0.28 });
  const pinkD = new T.MeshStandardMaterial({ color: 0xc2337a, metalness: 0.3, roughness: 0.3 });
  const white = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.05, roughness: 0.22 });

  function cyl(r1, r2, h, m, s) {
    const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, s || 24), m);
    o.castShadow = true;
    return o;
  }
  function rbox(w, h, dd, rad, m) {
    const s = new T.Shape(),
      a = w / 2 - rad,
      b = dd / 2 - rad;
    s.absarc(a, b, rad, 0, Math.PI / 2);
    s.absarc(-a, b, rad, Math.PI / 2, Math.PI);
    s.absarc(-a, -b, rad, Math.PI, 1.5 * Math.PI);
    s.absarc(a, -b, rad, 1.5 * Math.PI, 2 * Math.PI);
    const ge = new T.ExtrudeGeometry(s, {
      depth: h,
      bevelEnabled: true,
      bevelSize: 0.04,
      bevelThickness: 0.04,
      bevelSegments: 4,
      curveSegments: 10,
    });
    ge.rotateX(Math.PI / 2);
    ge.translate(0, h, 0);
    const o = new T.Mesh(ge, m);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  const base = rbox(2.7, 0.22, 1.5, 0.25, white);
  base.position.y = 0.06;
  sc.add(base);
  const band = rbox(2.78, 0.07, 1.58, 0.27, pink);
  band.position.y = 0;
  sc.add(band);
  const AX = 1.1,
    AY = 1.32,
    R = 0.8,
    L = 0.92;
  [-1, 1].forEach(s => {
    [-1, 1].forEach(k => {
      const u = cyl(0.05, 0.05, 1.34, pinkD, 14);
      u.position.set(s * AX, 0.88, k * 0.27);
      u.rotation.x = -k * 0.21;
      sc.add(u);
    });
    const hub = new T.Mesh(new T.SphereGeometry(0.11, 20, 14), pink);
    hub.position.set(s * AX, AY, 0);
    hub.castShadow = true;
    sc.add(hub);
  });
  const axle = cyl(0.035, 0.035, 2.3, pinkD, 12);
  axle.rotation.z = Math.PI / 2;
  axle.position.y = AY;
  sc.add(axle);
  const drum = new T.Group();
  drum.position.y = AY;
  sc.add(drum);
  function prof(t) {
    return R * Math.sqrt(Math.max(0, 1 - Math.pow((t / L) * 0.92, 2)));
  }
  for (let i = 0; i < 7; i++) {
    const t = -L + i * ((2 * L) / 6),
      rr = prof(t);
    const tor = new T.Mesh(new T.TorusGeometry(rr, i % 3 == 0 ? 0.034 : 0.02, 10, 56), i % 3 == 0 ? pinkD : pink);
    tor.rotation.y = Math.PI / 2;
    tor.position.x = t;
    tor.castShadow = true;
    drum.add(tor);
  }
  const NW = 14;
  for (let j = 0; j < NW; j++) {
    const a = (j / NW) * Math.PI * 2,
      pts = [];
    for (let q = 0; q <= 16; q++) {
      const t2 = -L + q * ((2 * L) / 16),
        r2 = prof(t2);
      pts.push(new T.Vector3(t2, Math.cos(a) * r2, Math.sin(a) * r2));
    }
    const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.018, 6, false), pink);
    tb.castShadow = true;
    drum.add(tb);
  }
  [-1, 1].forEach(s => {
    const c = cyl(0.14, 0.14, 0.07, white);
    c.rotation.z = Math.PI / 2;
    c.position.x = s * L * 0.99;
    drum.add(c);
  });
  const crank = new T.Group();
  crank.position.set(AX + 0.13, AY, 0);
  sc.add(crank);
  const arm = rbox(0.07, 0.07, 0.5, 0.03, pink);
  arm.rotation.x = Math.PI / 2;
  arm.position.set(-0.035, -0.02, 0.0);
  arm.geometry.translate(0, 0, 0);
  crank.add(arm);
  const arm2 = new T.Mesh(new T.BoxGeometry(0.06, 0.48, 0.07), pink);
  arm2.position.y = -0.22;
  crank.add(arm2);
  crank.remove(arm);
  const kn = cyl(0.075, 0.075, 0.26, white);
  kn.rotation.z = Math.PI / 2;
  kn.position.set(0.15, -0.44, 0);
  crank.add(kn);
  // chute: from drum bottom-front, curving down to the front of the base, centre
  const cp = [
    new T.Vector3(0, AY - R * 0.75, R * 0.45),
    new T.Vector3(0, AY - R * 1.0, R * 0.85),
    new T.Vector3(0, 0.62, 1.05),
    new T.Vector3(0, 0.34, 1.22),
  ];
  const ccurve = new T.CatmullRomCurve3(cp);
  const chuteM = new T.MeshStandardMaterial({
    color: 0xf2559a,
    metalness: 0.3,
    roughness: 0.3,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const chute = new T.Mesh(new T.TubeGeometry(ccurve, 32, 0.19, 16, false), chuteM);
  sc.add(chute);
  const lip = new T.Mesh(new T.TorusGeometry(0.19, 0.035, 10, 32), pinkD);
  lip.position.copy(cp[3]);
  const tg = ccurve.getTangent(1);
  lip.lookAt(cp[3].clone().add(tg));
  sc.add(lip);
  const balls = [],
    texs = COL.map(c => {
      return ballTex(T, c);
    });
  for (let b = 0; b < 16; b++) {
    const m = new T.Mesh(
      new T.SphereGeometry(0.15, 22, 16),
      new T.MeshStandardMaterial({ map: texs[b % 5], roughness: 0.2, metalness: 0 }),
    );
    m.castShadow = true;
    m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    balls.push({
      m,
      x: -L * 0.65 + Math.random() * L * 1.3,
      ph: Math.random() * 6.28,
      sp: 0.7 + Math.random() * 0.6,
    });
    sc.add(m);
  }
  const out = new T.Mesh(
    new T.SphereGeometry(0.17, 22, 16),
    new T.MeshStandardMaterial({ map: texs[0], roughness: 0.2 }),
  );
  out.visible = false;
  sc.add(out);
  const ground = new T.Mesh(new T.PlaneGeometry(8, 6), new T.ShadowMaterial({ opacity: 0.14 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  sc.add(ground);
  return {
    T,
    cv,
    r,
    sc,
    cam,
    drum,
    crank,
    balls,
    out,
    texs,
    ccurve,
    ang: 0,
    spd: 0,
    t: 0,
    AY,
    R,
    outT: -1,
    seen: null,
  };
}

// Bingo: the cage turns
function frame() {
  const host = document.querySelector('#stage .bgcage');
  if (!host) {
    G.loop = 0;
    return;
  }
  if (G.cv.parentNode !== host) {
    host.appendChild(G.cv);
    host.classList.add('has3d');
  }
  const spin = host.classList.contains('spin') || undefined;
  G.spd += ((spin ? 3.2 : 0) - G.spd) * 0.05;
  G.ang += G.spd / 60;
  G.t += 1 / 60;
  G.drum.rotation.x = -G.ang;
  G.crank.rotation.x = -G.ang;
  const mov = Math.min(1, G.spd / 3.2);
  G.balls.forEach((b, i) => {
    const a = Math.PI + mov * (0.9 + 0.5 * Math.sin(G.t * b.sp * 3 + b.ph)) + 0.12 * Math.sin(b.ph + i);
    const rr = G.R * (0.62 + 0.2 * Math.abs(Math.sin(b.ph))) * (1 - Math.pow(b.x / 1.0, 2) * 0.5);
    let y = G.AY + Math.cos(a) * rr * 0.95,
      z = Math.sin(a) * rr * 0.95;
    if (mov < 0.05) {
      y = G.AY - rr * 0.9 + (i % 3) * 0.15;
      z = ((i % 5) - 2) * 0.12;
    }
    b.m.position.set(b.x + mov * 0.08 * Math.sin(G.t * 2 + b.ph), y, z);
    if (mov > 0.05) {
      b.m.rotation.x += 0.15 * mov;
      b.m.rotation.z += 0.07 * mov;
    }
  });
  // new ball -> roll down the chute
  const n = window.bingoLastCall;
  if (n !== G.seen) {
    if (G.seen !== null && n) {
      G.out.material.map = G.texs[Math.max(0, Math.min(4, Math.floor((n - 1) / 15)))];
      G.out.material.needsUpdate = true;
      G.out.material.emissive = new G.T.Color(0x222222);
      G.outT = 0;
    }
    G.seen = n;
  }
  if (G.outT >= 0) {
    G.outT += 1 / 60 / 1.4;
    if (G.outT >= 1) {
      G.out.visible = false;
      G.outT = -1;
    } else {
      const e = 0.5 - 0.5 * Math.cos(Math.PI * G.outT);
      G.out.visible = true;
      G.out.position.copy(G.ccurve.getPointAt(e));
      G.out.rotation.x += 0.3;
    }
  }
  G.r.render(G.sc, G.cam);
  G.loop = requestAnimationFrame(frame);
}
function watch() {
  if (document.querySelector('#stage .bgcage')) {
    if (!started) {
      started = true;
      import('../c3d/vendor/three.module.min.js')
        .then(T => {
          G = build(T);
          G.loop = requestAnimationFrame(frame);
        })
        .catch(report);
    } else if (G && !G.loop) {
      G.loop = requestAnimationFrame(frame);
    }
  }
}
new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true });
watch();

})();
