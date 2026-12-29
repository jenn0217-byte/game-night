/* Made by tools/one-phone-screens.js from public/games/tvsnow.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvsnow. Change it there. */
(() => {
// Snowball Fight: names and small pictures
/*
 * Snowball Fight on the TV. One big snowy field (three.js), a snow fort for every player round the
 * edge, the players' own characters (3D when the 3D characters are on, else their character picture),
 * computer snowmen to fill in. The server runs the fight; the TV draws it from snapshots (15 a
 * second, smoothed) and throw/hit events. Phones: stick to walk, hold DUCK in your fort to hide and
 * pack snowballs, hold the big button and swing overhand to throw (no motion: hold to wind up, let go
 * in the green). Tap a face to pick who you aim at.
 */
const { esc } = L;
const K = SwingKit;
const { paint, clamp, colOf } = K;
const nm = (S, id) => {
  const k = kid(S, id);
  return esc(k ? k.name : (S.names || {})[id] || id);
};
const kid = (S, id) => S && S.pub && (S.pub.kids || []).find(k => k.id === id);
const kcol = (S, k) => (k.bot ? k.col : colOf(S, k.id));
const HEART = (n, of) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
const SNOWMAN = c =>
  `<svg viewBox="0 0 64 64" class="snman"><circle cx="32" cy="44" r="17" fill="#fff" stroke="#c9d9ee" stroke-width="2"/><circle cx="32" cy="20" r="12" fill="#fff" stroke="#c9d9ee" stroke-width="2"/><circle cx="28" cy="18" r="2" fill="#223"/><circle cx="36" cy="18" r="2" fill="#223"/><path d="M32 22 l9 2 -9 2z" fill="#ff8a1f"/><path d="M19 30 q13 7 26 0 v5 q-13 7 -26 0z" fill="${c}"/><rect x="22" y="2" width="20" height="9" rx="2" fill="#2a2a3a"/><rect x="18" y="10" width="28" height="3" rx="1.5" fill="#2a2a3a"/></svg>`;
/* a computer player's face = its 3D character's head, made once (snowman until then) */
const SNBF = {};
const botFace = k => {
  const id = k.id,
    u = SNBF[id];
  if (typeof u === 'string') return `<span class="av snbot snb3" data-snb="${id}"><img src="${u}" alt=""></span>`;
  if (!u && window.GamePlayers3d && GamePlayers3d.ready && GamePlayers3d.G && GamePlayers3d.G.portrait) {
    SNBF[id] = 1;
    try {
      Promise.resolve(GamePlayers3d.G.portrait(snbChar(k), 160))
        .then(url => {
          if (!url) return;
          SNBF[id] = url;
          document.querySelectorAll(`[data-snb="${id}"]`).forEach(e => {
            e.classList.add('snb3');
            e.innerHTML = `<img src="${url}" alt="">`;
          });
        })
        .catch(() => {
          SNBF[id] = 0;
        });
    } catch (_) {
      SNBF[id] = 0;
    }
  }
  return `<span class="av snbot" data-snb="${id}">${SNOWMAN(k.col)}</span>`;
};
const face = (S, k) => (k.bot ? botFace(k) : L.av(k.id));

addStyles(`
/* Snowball Fight: how the TV and the phones look */
html.ingame:has(.sntv) .tvtop,
html.ingame:has(.sntv) #host,
html.ingame:has(.sntv) #bubble {
  display: none !important;
}
html.ingame:has(.sntv) #stage {
  top: 0;
  padding: 0;
}
.sntv {
  position: absolute;
  inset: 0;
  background: #cfe6ff;
  overflow: hidden;
  font-family: 'Lavi Text', ui-rounded, system-ui, sans-serif;
  color: #fff;
}
.sntv canvas.sncv {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.snlabs,
.snhud {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.snload {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 44px;
  font-weight: 900;
  color: #1b2a4a;
}
.snlab {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-50%, -100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  transition: opacity 0.3s;
  will-change: transform;
}
.snlab .nm {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 24px;
  line-height: 1;
  padding: 5px 14px 6px;
  border-radius: 999px;
  background: var(--pc);
  color: #fff;
  box-shadow:
    0 0 0 3px #fff,
    0 5px 12px rgba(0, 0, 0, 0.35);
  white-space: nowrap;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.25);
}
.snlab .ht {
  display: flex;
  gap: 4px;
}
.snlab .ht i,
.snboard .ht i {
  width: 20px;
  height: 18px;
  background: #ff4f7b;
  clip-path: path('M10 18 L1.5 9.5 A5 5 0 0 1 10 3 A5 5 0 0 1 18.5 9.5Z');
  opacity: 0.22;
  display: block;
}
.snlab .ht i.on,
.snboard .ht i.on {
  opacity: 1;
  filter: drop-shadow(0 1px 0 rgba(0, 0, 0, 0.4));
}
.snlab .am {
  display: flex;
  gap: 3px;
}
.snlab .am i {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 2px #7fa6d6;
}
.snlab.out {
  opacity: 0.55;
}
.snlab.out .nm {
  background: #6b7189;
}
.snlab .tag {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 20px;
  color: #173a6b;
  background: #fff;
  border-radius: 10px;
  padding: 2px 10px;
  box-shadow: 0 3px 0 #8fb3e0;
}
.snban {
  position: absolute;
  left: 0;
  top: 34px;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 14px 70px 18px 34px;
  background: linear-gradient(#2b2a4a, #171722);
  border-left: 14px solid #f2559a;
  box-shadow:
    inset 0 -5px 0 #f2559a,
    0 8px 18px rgba(0, 0, 0, 0.35);
  clip-path: polygon(0 0, 100% 0, calc(100% - 40px) 100%, 0 100%);
}
.snban b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 48px;
  font-weight: 400;
  letter-spacing: 1px;
  line-height: 1;
}
.snban span {
  display: block;
  font-size: 22px;
  font-weight: 700;
  opacity: 0.9;
  margin-top: 4px;
}
.snban .tm {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 40px;
  color: #ffc1da;
  min-width: 80px;
  text-align: right;
}
.snstrip {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 7px;
  background: #ffc1da;
  transition: width 1s linear;
}
.snboard {
  position: absolute;
  left: 50%;
  bottom: 22px;
  transform: translateX(-50%);
  display: flex;
  gap: 14px;
}
.snboard .i {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.snboard .ht em {
  font-style: normal;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 18px;
  color: #ff8fab;
  letter-spacing: 1px;
}
.snboard .st {
  display: flex;
  gap: 2px;
}
.snboard .st i {
  font-style: normal;
  opacity: 0.25;
}
.snboard .st i.on {
  opacity: 1;
}
.snboard .r {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 18px 8px 8px;
  border-radius: 999px;
  font-size: 24px;
  font-weight: 700;
  background: linear-gradient(#2b2a4a, #1b1a2c);
  border: 4px solid var(--pc);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
}
.snboard .r.out {
  opacity: 0.55;
  border-color: #6b7189;
}
.snboard .r.lead {
  box-shadow:
    0 0 0 4px #f2559a,
    0 8px 20px rgba(0, 0, 0, 0.35);
}
:root .snboard .av,
:root .snrend .av,
:root .snset .av {
  width: 56px !important;
  height: 56px !important;
  flex: none;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 4px var(--pc, #fff);
  border: 0 !important;
  box-sizing: border-box;
}
:root .snboard .av > *,
:root .snrend .av > *,
:root .snset .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.snboard .n {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 150px;
  line-height: 1;
}
.snboard .st {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  color: #ffc1da;
  font-size: 30px;
}
.snboard .ht {
  display: flex;
  gap: 2px;
}
.snboard .ht i {
  width: 16px;
  height: 15px;
  clip-path: path('M8 15 L1 8 A4 4 0 0 1 8 2.5 A4 4 0 0 1 15 8Z');
}
.snbot {
  background: #e8f3ff !important;
}
.snman {
  width: 100%;
  height: 100%;
}
.snb3 {
  background: #fff !important;
  overflow: hidden;
}
.snb3 img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.snfeed {
  position: absolute;
  left: 34px;
  top: 150px;
  transform: none;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
} /* out of the middle */
.snfeed div {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.95);
  color: #2a2d3a;
  box-shadow: 0 4px 12px rgba(42, 45, 58, 0.18);
  padding: 6px 16px;
  border-radius: 999px;
  font-size: 22px;
  font-weight: 700;
  animation: snin 0.3s both;
}
.snfeed div b {
  color: var(--pc);
}
.snfeed div.ko {
  background: #c8264f;
}
.snprompt {
  position: absolute;
  left: 50%;
  bottom: 150px;
  transform: translateX(-50%);
  background: #fff;
  color: #171722;
  border: 4px solid #f2559a;
  box-shadow:
    0 8px 0 #c2337a,
    0 14px 30px rgba(0, 0, 0, 0.35);
  border-radius: 999px;
  padding: 14px 34px;
  font-size: 28px;
  font-weight: 700;
  white-space: nowrap;
}
.sncount {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 220px;
  color: #fff;
  -webkit-text-stroke: 10px #171722;
  paint-order: stroke;
  text-shadow: 0 14px 0 rgba(0, 0, 0, 0.25);
  animation: snpop 0.5s both;
}
.sncount.go {
  color: #ffc1da;
}
.snpop {
  position: absolute;
  transform: translate(-50%, -100%);
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 46px;
  color: #fff;
  -webkit-text-stroke: 6px #171722;
  paint-order: stroke;
  animation: snup 1.2s ease-out both;
  white-space: nowrap;
}
.snpop.ko {
  font-size: 72px;
  color: #ff4f7b;
}
.snrend {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(#2b2a4a, #171722);
  border: 6px solid #f2559a;
  border-radius: 34px;
  padding: 30px 54px;
  text-align: center;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.5);
  animation: snin 0.4s both;
  min-width: 560px;
  max-width: 1300px;
}
.snrend h2 {
  margin: 0 0 6px;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 64px;
  color: #ffc1da;
  line-height: 1.05;
}
.snrend p {
  margin: 0 0 18px;
  font-size: 26px;
  font-weight: 700;
  opacity: 0.9;
}
.snrend .who {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin: 8px 0 18px;
}
.snrend .snfull {
  display: block;
  width: 190px;
  height: 250px;
}
.snrend .snfull > * {
  width: 100%;
  height: 100%;
}
:root .snrend .who .av {
  width: 190px !important;
  height: 190px !important;
  box-shadow: 0 0 0 6px var(--pc, #fff);
  border: 0 !important;
  box-sizing: border-box;
}
.snrend .tbl {
  display: flex;
  justify-content: center;
  gap: 14px;
  flex-wrap: nowrap;
}
.snrend .tbl div {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  padding: 5px 14px 5px 6px;
  font-size: 22px;
  font-weight: 700;
}
.snrend .tbl b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  color: #ffc1da;
  font-weight: 400;
  letter-spacing: 2px;
}
.snset {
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
  min-width: 760px;
}
.snset h1 {
  margin: 0;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 84px;
  color: #ffc1da;
  text-shadow: 0 6px 0 rgba(0, 0, 0, 0.45);
}
.snset p {
  font-size: 28px;
  font-weight: 700;
  margin: 10px 0;
}
.snset .ppl {
  display: flex;
  justify-content: center;
  gap: 22px;
  margin: 22px 0;
}
.snset .ppl div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 22px;
  font-weight: 700;
}
:root .snset .ppl .av {
  width: 84px !important;
  height: 84px !important;
  border: 0 !important;
  box-sizing: border-box;
}
.snset .how {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 20px;
}
.snset .how div {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 14px;
  font-size: 21px;
  font-weight: 700;
}
.snset .how b {
  display: block;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 30px;
  color: #ffc1da;
}
@keyframes snin {
  from {
    opacity: 0;
    transform: translate(-50%, -40%) scale(0.92);
  }
}
.snfeed div {
  animation-name: snin2;
}
@keyframes snin2 {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
}
@keyframes snpop {
  from {
    opacity: 0;
    transform: scale(1.6);
  }
}
@keyframes snup {
  0% {
    opacity: 0;
    margin-top: 20px;
  }
  15% {
    opacity: 1;
    margin-top: 0;
  }
  75% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    margin-top: -50px;
  }
}

.snc {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: calc(100dvh - 90px);
  padding: 4px 2px 10px;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}
.snc.hit {
  animation: snred 0.45s;
}
@keyframes snred {
  0% {
    box-shadow: inset 0 0 0 400px rgba(255, 40, 80, 0.35);
  }
  100% {
    box-shadow: inset 0 0 0 400px rgba(255, 40, 80, 0);
  }
}
.snhd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-weight: 900;
}
.snhd .ht {
  display: flex;
  gap: 4px;
}
.snhd .ht i {
  width: 28px;
  height: 25px;
  background: #ff4f7b;
  clip-path: path('M14 25 L2 13 A7 7 0 0 1 14 4 A7 7 0 0 1 26 13Z');
  opacity: 0.2;
  display: block;
}
.snhd .ht i.on {
  opacity: 1;
}
.snhd .am {
  display: flex;
  gap: 4px;
}
.snhd .am i {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow:
    inset 0 -3px 0 #b9cde8,
    0 0 0 2px #7fa6d6;
}
.snhd .am i.e {
  opacity: 0.18;
}
.snhd small {
  font-size: 14px;
  opacity: 0.75;
  font-weight: 800;
}
.sntg {
  display: flex;
  gap: 8px;
  align-items: center;
  overflow-x: auto;
  padding: 4px 2px;
}
.sntg > span {
  font-size: 13px;
  font-weight: 900;
  opacity: 0.7;
  flex: none;
}
.sntg button {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  border: 0;
  background: rgba(127, 127, 127, 0.12);
  border-radius: 16px;
  padding: 6px 8px;
  font: inherit;
  font-size: 12px;
  font-weight: 800;
  color: inherit;
  min-width: 62px;
}
:root .sntg button .av {
  width: 40px !important;
  height: 40px !important;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 3px var(--pc, #ccc);
  border: 0 !important;
  box-sizing: border-box;
}
:root .sntg button .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.sntg button.on {
  background: var(--pc);
  color: #fff;
  box-shadow:
    0 0 0 3px #fff,
    0 0 0 6px var(--pc);
}
.sntg button.dn {
  opacity: 0.3;
}
.sntg button.lock::after {
  content: '🔒';
  font-size: 11px;
}
.snmid {
  display: flex;
  gap: 12px;
  align-items: stretch;
}
.snstick {
  position: relative;
  flex: 1.15;
  aspect-ratio: 1;
  max-height: 200px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(127, 160, 220, 0.28), rgba(127, 160, 220, 0.12));
  box-shadow: inset 0 0 0 3px rgba(127, 160, 220, 0.5);
  touch-action: none;
}
.snstick em {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 38%;
  height: 38%;
  margin: -19% 0 0 -19%;
  border-radius: 50%;
  background: linear-gradient(#fff, #d8e6f8);
  box-shadow:
    0 5px 0 #8fb0dc,
    0 8px 14px rgba(0, 0, 0, 0.25);
}
.snstick span {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 11px;
  text-align: center;
  font-size: 12px;
  font-weight: 900;
  opacity: 0.6;
}
.snduck {
  flex: 1;
  border: 0;
  border-radius: 24px;
  background: linear-gradient(#7bd3ff, #3c9be0);
  box-shadow: 0 6px 0 #22679c;
  color: #fff;
  font: inherit;
  font-size: 24px;
  font-weight: 900;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  touch-action: none;
}
.snduck small {
  font-size: 12px;
  font-weight: 800;
  opacity: 0.92;
  padding: 0 6px;
  text-align: center;
}
.snduck.dn {
  transform: translateY(4px);
  box-shadow: 0 2px 0 #22679c;
  background: linear-gradient(#5fbff0, #2a7fc4);
}
.snthrow {
  position: relative;
  height: 150px;
  border-radius: 26px;
  background: linear-gradient(#ff6fa5, #e0407a);
  box-shadow: 0 7px 0 #a42a59;
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  touch-action: none;
  overflow: hidden;
}
.snthrow b {
  font-size: 32px;
  font-weight: 900;
  letter-spacing: 1px;
  position: relative;
}
.snthrow span {
  font-size: 14px;
  font-weight: 800;
  opacity: 0.92;
  text-align: center;
  padding: 0 12px;
  position: relative;
}
.snthrow.dn {
  background: linear-gradient(#e0407a, #c22f66);
  color: #fff;
  box-shadow: 0 3px 0 #8a2149;
  transform: translateY(4px);
}
.snthrow.off {
  opacity: 0.45;
}
.snmeter {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 12px;
  height: 14px;
  border-radius: 7px;
  background: rgba(0, 0, 0, 0.22);
  overflow: hidden;
}
.snmeter u {
  position: absolute;
  top: 0;
  bottom: 0;
  background: rgba(80, 230, 140, 0.8);
  text-decoration: none;
}
.snmeter i {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: #fff;
  width: 0;
}
.snfeel {
  font-size: 15px;
  font-weight: 900;
  text-align: center;
  min-height: 20px;
}
.snwait {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
  padding-top: 10px;
}
.snwait b {
  font-size: 26px;
}
.snwait span {
  font-size: 16px;
  font-weight: 700;
  opacity: 0.85;
}
.snleft {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(86vw, 340px);
  margin-top: 10px;
}
.snleft div {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fff;
  border-radius: 18px;
  padding: 8px 14px;
  box-shadow: 0 3px 10px rgba(60, 20, 50, 0.12);
}
.snleft .ht {
  display: flex;
  gap: 4px;
  margin-left: auto;
  opacity: 1;
}
.snleft .ht i {
  width: 20px;
  height: 18px;
  background: #ff4f7b;
  clip-path: path('M10 18 L1.5 9.5 A5 5 0 0 1 10 3 A5 5 0 0 1 18.5 9.5Z');
  opacity: 0.2;
}
.snleft .ht i.on {
  opacity: 1;
}
:root .snleft .av {
  width: 44px !important;
  height: 44px !important;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 0 0 3px var(--pc);
}
.snsplat {
  position: fixed;
  inset: 0;
  z-index: 70;
  pointer-events: none;
  overflow: hidden;
}
.snsplat i {
  position: absolute;
  width: var(--s);
  height: var(--s);
  margin: calc(var(--s) / -2);
  background: radial-gradient(circle at 40% 35%, #fff 40%, #e3efff 72%, #c4daf5);
  border-radius: 47% 53% 58% 42%/52% 44% 56% 48%;
  filter: drop-shadow(0 4px 6px rgba(40, 70, 120, 0.28));
  animation: snslide 1.7s cubic-bezier(0.5, 0, 0.8, 0.6) both;
  animation-delay: var(--d);
}
@keyframes snslide {
  0% {
    transform: scale(0);
  }
  9% {
    transform: scale(1.12);
  }
  14%,
  45% {
    transform: none;
    opacity: 1;
  }
  100% {
    transform: translateY(46vh) scale(0.8, 1.25);
    opacity: 0;
  }
}
/* the throw button when it can't throw: white with the reason in dark words, and Duck asks to be held */
html.ph:root:root body .snthrow.why {
  opacity: 1 !important;
  background: #fff !important;
  box-shadow: 0 6px 0 #f3c9dc !important;
}
html.ph:root:root body #gm .snthrow.why :is(b, span) {
  color: #2a2d3a !important;
}
html.ph body .snthrow.why .snmeter {
  display: none;
}
html.ph body .snc.empty .snduck:not(.dn) {
  animation: snduck-ask 1s ease-in-out infinite alternate;
}
@keyframes snduck-ask {
  to {
    background: #ffd3e4;
    transform: scale(1.03);
  }
}
/* how the throw went: a pill you can read at a glance */
html.ph:root:root body #gm .snfeel:not(:empty) {
  align-self: center;
  padding: 6px 18px !important;
  border-radius: 999px;
  background: #fff;
  color: #2a2d3a !important;
  font-size: 18px !important;
  box-shadow: 0 3px 10px rgba(60, 20, 50, 0.14);
}
html.ph:root:root body #gm .snfeel[data-k='good']:not(:empty) {
  background: #1e9e5a;
  color: #fff !important;
}
html.ph:root:root body #gm .snfeel[data-k='bad']:not(:empty) {
  background: #c8264f;
  color: #fff !important;
}
/* one phone: hearts and snowballs stand with each name, so the row of tiny score chips is not needed */
html.tv3d body #tvstage .snboard {
  display: none !important;
}
html.tv3d body #tvstage .snlab .ht {
  display: flex !important;
}
.snopt {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 12px 0;
}
.snopt div {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.snopt label {
  font-weight: 900;
  font-size: 15px;
}
.snseg {
  display: flex;
  gap: 6px;
}
.snseg button {
  flex: 1;
  border: 0;
  border-radius: 14px;
  padding: 12px 4px;
  font: inherit;
  font-weight: 900;
  font-size: 16px;
  background: rgba(127, 127, 127, 0.15);
  color: inherit;
}
.snseg button.on {
  background: #3c9be0;
  color: #fff;
}
`);
// Snowball Fight: builds the yard
/* TV: the 3D field */
let W = null;
const FA = 12.5,
  FB = 7.1,
  KH = 2.95; /* bigger players */ // field half sizes (same as the server) and how tall the characters stand
// the three yards: a snowy park, a moonlit village, a crystal valley
function yardLook(T, { scene, sun, ground, field, pond, capM, snowM, woodM, part, halo, haloM }) {
  /* arenas: 0 snowy park, 1 moonlit village, 2 crystal valley */

  const TH = L.pickById((L.state && L.state.pub && L.state.pub.gid) || 0, 3);
  W.arn = TH;
  const lights = o => {
    if (o.isHemisphereLight) {
      o.color.set(TH === 1 ? 0xc3cff7 : 0xffd9f2);
      o.groundColor.set(TH === 1 ? 0x6a74b0 : 0xa58be0);
      o.intensity *= TH === 1 ? 0.78 : 0.9;
    } else if (o === sun) {
      sun.color.set(TH === 1 ? 0xe2e8ff : 0xffc9a8);
      sun.intensity *= TH === 1 ? 0.72 : 0.95;
    }
  };
  if (!TH)
    // daylight: a little less glow, so the drifts and footprints show instead of one flat white
    [ground, field].forEach(o => {
      o.material.emissiveIntensity = 0.14;
      o.material.color.set(0xf3f7ff);
    });
  if (TH) {
    scene.children.forEach(lights);
    scene.fog.color.set(TH === 1 ? 0x2a3770 : 0xf0c4e6);
    scene.background = K.canvasTex(T, 4, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      (TH === 1 ? ['#0d1440', '#24347c', '#4a5fb0'] : ['#8a7be0', '#f3b0dc', '#ffe0cc']).forEach((q, i) =>
        g.addColorStop(i / 2, q),
      );
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
    });
    for (const m of [ground.material, field.material, snowM, pond.material]) {
      m.emissive.set(TH === 1 ? 0x7f90d0 : 0xffc6ec);
      if (TH === 1) m.color.set(0xd6defa);
    }
    const at = (o, x, y, z) => {
      o.position.set(x, y, z);
      scene.add(o);
      return o;
    };
    if (TH === 1) {
      /* warm pools of light under the lamps, and little cabins with lit windows */
      haloM.color.set(0xffd890);
      const pool = new T.MeshBasicMaterial({
        map: halo,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0.8,
      });
      for (const [x, z] of [
        [-9.6, -7.6],
        [9.6, -7.6],
        [-4.4, -9.3],
        [4.4, -9.3],
      ]) {
        const o = at(new T.Mesh(new T.PlaneGeometry(7.5, 7.5), pool), x, 0.05, z + 0.8);
        o.rotation.x = -Math.PI / 2;
      }
      const wall = new T.MeshLambertMaterial({ color: 0x8a5a3c }),
        win = new T.MeshBasicMaterial({ color: 0xffdc82 }),
        door = new T.MeshLambertMaterial({ color: 0x5b2f28 });
      for (const [x, z, r, s] of [
        [-13.4, -8.6, 0.55, 1],
        [13.4, -8.6, -0.55, 1],
        [0, -12.6, 0, 1.1],
        [-7.6, -12.4, 0.2, 0.95],
        [7.6, -12.4, -0.2, 0.95],
      ]) {
        const g = new T.Group();
        part(g, new T.BoxGeometry(3.4, 2, 2.6), wall, 0, 1, 0);
        for (const q of [-1, 1]) {
          const rf = part(g, new T.BoxGeometry(3.9, 0.26, 2.1), capM, 0, 2.55, q * 0.8, q * 0.72, 0, 0);
          rf.castShadow = false;
          part(g, new T.BoxGeometry(0.72, 0.72, 0.08), win, q * 1.05, 1.15, 1.32);
          part(g, new T.BoxGeometry(0.08, 0.74, 0.1), wall, q * 1.05, 1.15, 1.34);
          part(g, new T.BoxGeometry(0.74, 0.08, 0.1), wall, q * 1.05, 1.15, 1.34);
        }
        part(g, new T.BoxGeometry(0.7, 1.3, 0.08), door, 0, 0.65, 1.32);
        part(g, new T.BoxGeometry(0.5, 1.1, 0.5), woodM, 1.1, 3, -0.3);
        part(g, new T.BoxGeometry(0.6, 0.16, 0.6), capM, 1.1, 3.6, -0.3);
        const o = new T.Mesh(new T.PlaneGeometry(5, 3.4), pool);
        o.rotation.x = -Math.PI / 2;
        o.position.set(0, 0.06, 2.6);
        g.add(o);
        g.position.set(x, 0, z);
        g.rotation.y = r;
        g.scale.setScalar(s);
        scene.add(g);
      }
    }
    if (TH === 2) {
      /* big ice crystals all round, a few beside the field */
      const cm = ['#8fe6ff', '#ff9fdc', '#b9a2ff'].map(
          q =>
            new T.MeshStandardMaterial({
              color: q,
              emissive: q,
              emissiveIntensity: 0.32,
              roughness: 0.12,
              flatShading: true,
              transparent: true,
              opacity: 0.92,
            }),
        ),
        geo = new T.CylinderGeometry(0.5, 0.62, 1, 6),
        tip = new T.ConeGeometry(0.5, 0.7, 6);
      const R9 = L.randomFrom(5);
      const cl = (x, z, s) => {
        const g = new T.Group();
        for (let i = 0; i < 5; i++) {
          const b = new T.Group(),
            h = i ? 1 + R9() * 1.7 : 3.1,
            m = cm[(i + Math.round(Math.abs(x))) % 3],
            a = i * 1.5;
          const A = new T.Mesh(geo, m);
          A.scale.y = h;
          A.position.y = h / 2;
          b.add(A);
          const B = new T.Mesh(tip, m);
          B.position.y = h + 0.35;
          b.add(B);
          if (i) {
            b.position.set(Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75);
            b.rotation.set(Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42);
          }
          b.scale.x = b.scale.z = i ? 0.7 : 1;
          g.add(b);
        }
        g.position.set(x, 0, z);
        g.scale.setScalar(s);
        scene.add(g);
      };
      for (const [x, z, s] of [
        [-13.6, -7.6, 1.25],
        [-11.6, -10.4, 1.5],
        [-6.8, -11, 1.1],
        [-1.6, -11.8, 1.45],
        [3, -11.4, 1],
        [7.4, -11.2, 1.3],
        [11.6, -10, 1.55],
        [13.8, -7, 1.1],
        [-15.4, 1.2, 1],
        [15.6, -0.6, 1.1],
        [-15, 5.6, 0.85],
        [15.2, 6, 0.9],
      ])
        cl(x, z, s);
    }
  }
}
function build(root, T) {
  const cv = root.querySelector('canvas.sncv'),
    R = new T.WebGLRenderer({ canvas: cv, antialias: true });
  R.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  R.outputColorSpace = T.SRGBColorSpace;
  const scene = Object.assign(new T.Scene(), { skipUnready: true });
  scene.background = K.canvasTex(T, 4, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7fb6ef');
    g.addColorStop(0.55, '#cfe6ff');
    g.addColorStop(1, '#eef6ff');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  });
  scene.fog = new T.Fog(0xdcebfb, 38, 80);
  const cam = new T.PerspectiveCamera(40, 16 / 9, 0.5, 200);
  scene.add(new T.HemisphereLight(0xeaf5ff, 0x9fb4d6, 1.25));
  const sun = new T.DirectionalLight(window.finishLook ? 0xfff9f0 : 0xfff2dc, window.finishLook ? 2.0 : 1.35);
  sun.position.set(-10, 20, 12);
  scene.add(sun);
  try {
    window.finishLook?.(T, R, scene, {
      ds: 1.6,
      env: 0.12,
      hm: 1,
      cast: 1,
      maxR: 9,
      inten: 0.75,
      fin: 0,
      sun: { light: sun, w: 24, h: 20, at: [0, 0, -2], dist: 40, deep: 38, nb: 0.05 },
    });
  } catch (e) {
    console.warn('gfin', e);
  }
  W = {
    T,
    R,
    scene,
    cam,
    root,
    kids: {},
    balls: new Map(),
    fx: [],
    snaps: [],
    labs: {},
    fort: '',
    forts: [],
    spr: {},
  };
  W.F = K.figs(W);
  // snow ground: soft blue speckles + a trampled field in the middle
  const snowTex = K.canvasTex(
    T,
    512,
    512,
    (x, w, h) => {
      x.fillStyle = '#f4f9ff';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        x.fillStyle = `rgba(${(150 + Math.random() * 60) | 0},${(180 + Math.random() * 40) | 0},235,${Math.random() * 0.16})`;
        const r = Math.random() * 3 + 0.5;
        x.beginPath();
        x.arc(Math.random() * w, Math.random() * h, r, 0, 7);
        x.fill();
      }
    },
    true,
  );
  snowTex.repeat.set(14, 14);
  const ground = new T.Mesh(
    new T.PlaneGeometry(160, 160),
    new T.MeshLambertMaterial({
      map: snowTex,
      emissive: 0xdfeaff,
      emissiveMap: snowTex,
      emissiveIntensity: 0.3 /* white snow, not grey */,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const fieldTex = K.canvasTex(T, 512, 512, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, w * 0.1, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(236,244,255,.9)');
    g.addColorStop(0.85, 'rgba(240,247,255,.7)');
    g.addColorStop(1, 'rgba(244,249,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    // low drifts: each one has a blue side away from the sun and a bright side towards it
    const drift = (cx, cy, r, color, strength) => {
      const soft = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      soft.addColorStop(0, `rgba(${color},${strength})`);
      soft.addColorStop(1, `rgba(${color},0)`);
      x.fillStyle = soft;
      x.fillRect(cx - r, cy - r, r * 2, r * 2);
    };
    for (let i = 0; i < 30; i++) {
      const cx = Math.random() * w,
        cy = Math.random() * h,
        r = 30 + Math.random() * 46;
      drift(cx + r * 0.35, cy + r * 0.3, r, '112,152,220', 0.15);
      drift(cx - r * 0.2, cy - r * 0.2, r * 0.8, '255,255,255', 0.4);
    }
    for (let i = 0; i < 900; i++) {
      x.fillStyle = `rgba(120,150,200,${Math.random() * 0.12})`;
      x.fillRect(Math.random() * w, Math.random() * h, 6, 2);
    }
    // footprint trails + sparkle
    for (let t = 0; t < 14; t++) {
      let px = w / 2 + (Math.random() - 0.5) * w * 0.7,
        py = h / 2 + (Math.random() - 0.5) * h * 0.7;
      const a0 = Math.random() * 7;
      for (let k = 0; k < 9; k++) {
        const a = a0 + Math.sin(k * 0.7 + t) * 0.5,
          side = k % 2 ? 1 : -1;
        px += Math.cos(a) * 13;
        py += Math.sin(a) * 13;
        x.save();
        x.translate(px - Math.sin(a) * 4 * side, py + Math.cos(a) * 4 * side);
        x.rotate(a);
        x.fillStyle = 'rgba(110,150,205,.22)';
        x.beginPath();
        x.ellipse(0, 0, 4.6, 2.6, 0, 0, 7);
        x.fill();
        x.restore();
      }
    }
    for (let i = 0; i < 260; i++) {
      x.fillStyle = `rgba(255,255,255,${0.5 + Math.random() * 0.5})`;
      x.beginPath();
      x.arc(Math.random() * w, Math.random() * h, Math.random() * 1.6 + 0.4, 0, 7);
      x.fill();
    }
  });
  const field = new T.Mesh(
    new T.CircleGeometry(1, 64),
    new T.MeshLambertMaterial({
      map: fieldTex,
      emissive: 0xdfeaff,
      emissiveMap: fieldTex,
      emissiveIntensity: 0.3,
      transparent: true,
      depthWrite: false,
    }),
  );
  field.rotation.x = -Math.PI / 2;
  field.scale.set(FA + 2, FB + 1.9, 1);
  field.position.y = 0.01;
  scene.add(field);
  // frozen pond in the middle (just for looks; snowballs skid on it)
  /* ice with a light edge, skate marks and a shine, instead of one flat blue circle */
  const iceTex = K.canvasTex(T, 512, 512, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, w * 0.08, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#8cc6ee');
    g.addColorStop(0.7, '#a9d8f6');
    g.addColorStop(1, '#e4f5ff');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      x.strokeStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.4})`;
      x.lineWidth = 1 + Math.random() * 1.6;
      x.beginPath();
      const a = Math.random() * 7,
        q = 60 + Math.random() * 130,
        cx = w * (0.3 + Math.random() * 0.4),
        cy = h * (0.3 + Math.random() * 0.4);
      x.arc(cx, cy, q, a, a + 0.5 + Math.random() * 1.3);
      x.stroke();
    }
    x.fillStyle = 'rgba(255,255,255,.28)';
    for (const [a, b] of [
      [0.18, 0.1],
      [0.34, 0.045],
    ]) {
      x.beginPath();
      x.moveTo(w * a, h);
      x.lineTo(w * (a + b), h);
      x.lineTo(w * (a + b + 0.38), 0);
      x.lineTo(w * (a + 0.38), 0);
      x.fill();
    }
  });
  const pond = new T.Mesh(
    new T.CircleGeometry(1, 48),
    new T.MeshStandardMaterial({
      map: iceTex,
      emissive: 0xffffff,
      emissiveMap: iceTex,
      emissiveIntensity: 0.22,
      roughness: 0.25,
    }),
  );
  pond.rotation.x = -Math.PI / 2;
  pond.scale.set(3.4, 1.9, 1);
  pond.position.y = 0.02;
  scene.add(pond);
  // pine trees and snow banks round the field
  const trunkM = new T.MeshLambertMaterial({ color: 0x6b4428 }),
    leafM = new T.MeshLambertMaterial({ color: 0x1f6b48 }),
    leafM2 = new T.MeshLambertMaterial({ color: 0x2a8257 }),
    capM = new T.MeshLambertMaterial({ color: 0xffffff });
  const tree = (x, z, s) => {
    const g = new T.Group();
    const tr = new T.Mesh(new T.CylinderGeometry(0.18, 0.24, 1, 8), trunkM);
    tr.position.y = 0.5;
    g.add(tr);
    for (let i = 0; i < 3; i++) {
      const r = 1.5 - i * 0.38,
        c = new T.Mesh(new T.ConeGeometry(r, 1.6, 9), i % 2 ? leafM2 : leafM);
      c.position.y = 1.4 + i * 0.9;
      g.add(c);
      const cap = new T.Mesh(new T.ConeGeometry(r * 0.62, 0.55, 9), capM);
      cap.position.y = 1.4 + i * 0.9 + 0.55;
      g.add(cap);
    }
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    g.rotation.y = Math.random() * 6;
    scene.add(g);
  };
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + Math.random() * 0.08;
    if (Math.sin(a) > 0.55) continue;
    const r = 1.22 + Math.random() * 0.35;
    tree(
      Math.cos(a) * (FA + 2) * r,
      Math.sin(a) * (FB + 1.9) * r - (Math.sin(a) < 0 ? 2 : 0),
      0.9 + Math.random() * 0.7,
    );
  }
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * (0.05 + Math.random() * 0.9);
    tree(Math.cos(a) * (28 + Math.random() * 14), Math.sin(a) * (18 + Math.random() * 10) - 4, 1.2 + Math.random());
  }
  /* one soft rolling snowdrift all the way round, blue in the hollows, plus lamps, a bench and a sled */
  const snowM = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0xdfeaff, emissiveIntensity: 0.24 });
  const drift = (rx, rz, wide, tall, seed) => {
    const N = 176,
      M = 9,
      P = [],
      C = [],
      I = [],
      c0 = new T.Color('#c3d8f2'),
      c1 = new T.Color('#ffffff'),
      cc = new T.Color();
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2,
        n = Math.sin(a * 7 + seed) * 0.5 + Math.sin(a * 13 + seed * 2.3) * 0.32 + Math.sin(a * 23 + seed * 3.1) * 0.18,
        hh = tall * (1 + n * 0.42),
        ww = wide * (1 + n * 0.2);
      for (let k = 0; k <= M; k++) {
        const u = k / M,
          d = (u - 0.42) * ww * 2,
          y = Math.pow(Math.sin(Math.PI * u), 1.15) * hh - 0.03;
        P.push(Math.cos(a) * (rx + d), y, Math.sin(a) * (rz + d));
        cc.copy(c0).lerp(c1, Math.min(1, Math.max(0, y / hh) * 1.25));
        C.push(cc.r, cc.g, cc.b);
        if (i < N && k < M) {
          const q = i * (M + 1) + k;
          I.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    const m = new T.Mesh(g, snowM);
    m.material.side = T.DoubleSide;
    scene.add(m);
  };
  drift(FA + 2.7, FB + 2.3, 1.15, 0.72, 1.4);
  drift(FA + 4.9, FB + 4.2, 1.7, 1.0, 4.2);
  const woodM = new T.MeshLambertMaterial({ color: 0x9a5f35 }),
    ironM = new T.MeshLambertMaterial({ color: 0x3b3a55 }),
    glowM = new T.MeshBasicMaterial({ color: 0xffe2a0 }),
    redM = new T.MeshLambertMaterial({ color: 0xe23b5d, emissive: 0x7a1030, emissiveIntensity: 0.25 });
  const part = (g, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    g.add(o);
    return o;
  };
  const halo = K.canvasTex(T, 64, 64, (x, w) => {
      const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      g.addColorStop(0, 'rgba(255,222,150,.75)');
      g.addColorStop(1, 'rgba(255,222,150,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, w, w);
    }),
    haloM = new T.SpriteMaterial({ map: halo, transparent: true, depthWrite: false });
  for (const [x, z] of [
    [-9.6, -7.6],
    [9.6, -7.6],
    [-4.4, -9.3],
    [4.4, -9.3],
  ]) {
    const g = new T.Group();
    part(g, new T.CylinderGeometry(0.09, 0.13, 3, 8), ironM, 0, 1.5, 0);
    part(g, new T.CylinderGeometry(0.3, 0.2, 0.56, 6), glowM, 0, 3.25, 0);
    part(g, new T.ConeGeometry(0.42, 0.32, 6), ironM, 0, 3.68, 0);
    part(g, new T.SphereGeometry(0.24, 10, 6), capM, 0, 3.8, 0).scale.y = 0.5;
    const h = new T.Sprite(haloM);
    h.scale.set(3, 3, 1);
    h.position.y = 3.25;
    g.add(h);
    g.position.set(x, 0, z);
    scene.add(g);
  }
  {
    const g = new T.Group();
    for (const z of [-0.2, 0.08, 0.36]) part(g, new T.BoxGeometry(2.4, 0.1, 0.22), woodM, 0, 0.72, z);
    for (const y of [1.05, 1.35]) part(g, new T.BoxGeometry(2.4, 0.22, 0.1), woodM, 0, y, -0.36);
    for (const x of [-0.95, 0.95]) {
      part(g, new T.BoxGeometry(0.12, 0.72, 0.7), ironM, x, 0.36, 0);
      part(g, new T.BoxGeometry(0.12, 0.8, 0.1), ironM, x, 1.1, -0.42);
    }
    part(g, new T.BoxGeometry(2.3, 0.1, 0.2), capM, 0, 1.5, -0.36);
    g.position.set(-14.2, 0.1, -3.4);
    g.rotation.y = 1.15;
    scene.add(g);
  }
  {
    const g = new T.Group();
    for (const z of [-0.34, 0, 0.34]) part(g, new T.BoxGeometry(2, 0.09, 0.27), redM, 0, 0.42, z);
    for (const z of [-0.38, 0.38]) {
      part(g, new T.BoxGeometry(2.1, 0.07, 0.08), ironM, 0, 0.1, z);
      part(g, new T.TorusGeometry(0.2, 0.04, 6, 10, Math.PI), ironM, 1.05, 0.28, z, 0, 0, -Math.PI / 2);
      for (const x of [-0.7, 0.5]) part(g, new T.BoxGeometry(0.07, 0.3, 0.07), ironM, x, 0.26, z);
    }
    g.position.set(14.3, 0.28, 3.2);
    g.rotation.set(0, 1.9, 0.1);
    g.scale.setScalar(1.15);
    scene.add(g);
  }
  yardLook(T, { scene, sun, ground, field, pond, capM, snowM, woodM, part, halo, haloM });
  // falling snow
  const NF = 1100,
    pos = new Float32Array(NF * 3);
  for (let i = 0; i < NF; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 50;
    pos[i * 3 + 1] = Math.random() * 20;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 34;
  }
  const fg = new T.BufferGeometry();
  fg.setAttribute('position', new T.BufferAttribute(pos, 3));
  const flake = K.canvasTex(T, 32, 32, (x, w) => {
    const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, w);
  });
  W.flakes = new T.Points(fg, new T.PointsMaterial({ size: 0.22, map: flake, transparent: true, depthWrite: false }));
  scene.add(W.flakes);
  // shared bits
  W.ballG = new T.SphereGeometry(0.16, 14, 10);
  W.ballM = new T.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.6,
    emissive: 0x223344,
    emissiveIntensity: 0.15,
  });
  W.shadowM = new T.MeshBasicMaterial({ color: 0x23324f, transparent: true, opacity: 0.22, depthWrite: false });
  W.shadowG = new T.CircleGeometry(1, 20);
  W.splatG = new T.CircleGeometry(1, 14);
  W.puffG = new T.SphereGeometry(0.09, 6, 5);
  W.blockM = new T.MeshStandardMaterial({
    color: 0xf6fbff,
    roughness: 0.9,
    emissive: 0xb9cfee,
    emissiveIntensity: 0.3,
  });
  const resize = () => {
    const w = root.clientWidth || innerWidth,
      h = root.clientHeight || innerHeight;
    {
      const b9 = document.getElementById('tvstage') && root.getBoundingClientRect();
      if (b9 && b9.width)
        R.setPixelRatio(Math.max(0.4, Math.min(1.5, (b9.width / w) * Math.min(2.5, window.devicePixelRatio || 1))));
    }
    R.setSize(w, h, false);
    cam.aspect = w / h;
    frame(cam, w / h);
    cam.updateProjectionMatrix();
  };
  W.resize = resize;
  resize();
  addEventListener('resize', resize);
  const loop = () => {
    if (!W || W.R !== R) return;
    if (!root.isConnected) return dispose();
    try {
      draw();
    } catch (e) {
      console.error('tvsnow draw', e);
    }
    W.raf = requestAnimationFrame(loop);
  };
  W.raf = requestAnimationFrame(loop);
  if (window.GamePlayers3d && GamePlayers3d.load) GamePlayers3d.load();
}

// Snowball Fight: the camera, and starting and leaving the yard
function frame(cam, ar) {
  if (ar < 1.15) {
    // upright phone: the camera stands behind your own player
    const m = (W && W.kids && W.kids[L.seat]) || null,
      x = Math.max(-9, Math.min(9, m ? m.x : 0)),
      z = m ? m.z : FB * 0.8,
      g = cam.groundSpot || (cam.groundSpot = [x, z]);
    g[0] += (x - g[0]) * 0.08;
    g[1] += (z - g[1]) * 0.08;
    cam.fov = 73;
    // the players at both sides stay in the picture
    cam.position.set(g[0] * 0.5, 13.9, g[1] + (ar > 0.85 ? 7.1 : 7.1 + (0.85 - ar) * 20));
    cam.lookAt(g[0] * 0.3, 0, g[1] - 4); // looking down on the field, so snow fights fill the picture and not empty snow
    return;
  }
  cam.fov = 40;
  /* the camera moves in on whoever is still standing: the whole field at the start, a close duel at the end */
  const kids = (L.state && L.state.pub && L.state.pub.kids) || [],
    live = kids.filter(k => !k.out && W && W.kids && W.kids[k.id]).map(k => W.kids[k.id]);
  let near = 1,
    x = 0,
    z = 0;
  if (live.length > 1 && L.state.pub.phase === 'play') {
    const xs = live.map(o => o.x),
      zs = live.map(o => o.z),
      left = Math.min(...xs),
      right = Math.max(...xs),
      back = Math.min(...zs),
      front = Math.max(...zs);
    near = clamp(Math.max((right - left + 9) / 27, (front - back + 9) / 21), 0.6, 1);
    const shift = (1 - near) / 0.4;
    x = ((left + right) / 2) * shift;
    z = ((back + front) / 2) * shift;
  }
  const v = cam.viewNow || (cam.viewNow = [1, 0, 0]);
  v[0] += (near - v[0]) * 0.025;
  v[1] += (x - v[1]) * 0.025;
  v[2] += (z - v[2]) * 0.025;
  const k = Math.max(1, 1.78 / ar) * v[0];
  cam.position.set(v[1], 15.8 * k, 15.6 * k + v[2]);
  cam.lookAt(v[1], 0, v[2] - 0.15); // room for the name of the player at the back
}
function dispose() {
  if (!W) return;
  cancelAnimationFrame(W.raf);
  removeEventListener('resize', W.resize);
  attempt(() => W.R.dispose());
  W = null;
}

/* forts, kids and snowmen: (re)built when the line-up changes */
function ensure(S) {
  const p = S.pub,
    ks = p.kids || [],
    key = ks.map(k => k.id + '@' + k.home.x + ',' + k.home.z).join('|');
  if (W.fort === key) return;
  W.fort = key;
  const T = W.T;
  W.forts.forEach(g => W.scene.remove(g));
  W.forts = [];
  Object.values(W.kids).forEach(o => {
    if (o.snow) W.scene.remove(o.snow);
    if (o.sh) W.scene.remove(o.sh);
    if (o.pile) W.scene.remove(o.pile);
  });
  W.kids = {};
  if (W.F) W.F.hideAll([]);
  ks.forEach(k => {
    const g = new T.Group(),
      c = new T.Color(kcol(S, k)),
      ph = Math.atan2(-k.home.z, -k.home.x);
    for (let row = 0; row < 2; row++)
      for (let j = 0; j < (row ? 7 : 9); j++) {
        const a = ph - 1.25 + ((j + (row ? 1 : 0)) * 2.5) / 8,
          b = new T.Mesh(new T.BoxGeometry(0.66, 0.42, 0.5), W.blockM);
        b.position.set(Math.cos(a) * 1.55, 0.21 + row * 0.4, Math.sin(a) * 1.55);
        b.rotation.y = -a + (Math.random() - 0.5) * 0.12;
        b.scale.y = 0.9 + Math.random() * 0.2;
        g.add(b);
      }
    const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.1, 6), new T.MeshLambertMaterial({ color: 0x5a3a22 })),
      fa = ph + 1.35;
    pole.position.set(Math.cos(fa) * 1.6, 1.05, Math.sin(fa) * 1.6);
    g.add(pole);
    const flag = new T.Mesh(new T.PlaneGeometry(0.8, 0.5), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }));
    flag.position.set(Math.cos(fa) * 1.6 + 0.4, 1.85, Math.sin(fa) * 1.6);
    g.add(flag);
    g.userData.flag = flag;
    g.position.set(k.home.x, 0, k.home.z);
    W.scene.add(g);
    W.forts.push(g);
    const o = (W.kids[k.id] = {
      id: k.id,
      bot: k.bot,
      mood: '',
      x: k.home.x,
      z: k.home.z,
      face: ph,
      fl: 0,
      hop: 0,
      hitT: 0,
      home: k.home,
    });
    o.sh = new T.Mesh(W.shadowG, W.shadowM);
    o.sh.rotation.x = -Math.PI / 2;
    o.sh.scale.setScalar(0.55);
    o.sh.position.y = 0.03;
    W.scene.add(o.sh);
    o.pile = new T.Group();
    for (let i = 0; i < 5; i++) {
      const s = new T.Mesh(W.ballG, W.ballM),
        lay = [
          [0, 0],
          [0.3, 0],
          [-0.3, 0],
          [0.15, 0.24],
          [-0.15, 0.24],
        ][i];
      s.position.set(lay[0], 0.15 + (i > 2 ? 0.2 : 0), lay[1] * 0.3);
      s.scale.setScalar(1.1);
      o.pile.add(s);
    }
    const pa = ph + Math.PI * 0.72;
    o.pile.position.set(k.home.x + Math.cos(pa) * 0.95, 0, k.home.z + Math.sin(pa) * 0.95);
    W.scene.add(o.pile);
    if (k.bot) o.snow = snowman(k.col);
  });
}

// Snowball Fight: the snowmen
function snowman(col) {
  const T = W.T,
    g = new T.Group(),
    wm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, emissive: 0xb9cfee, emissiveIntensity: 0.3 });
  const b1 = new T.Mesh(new T.SphereGeometry(0.46, 18, 14), wm);
  b1.position.y = 0.42;
  g.add(b1);
  const b2 = new T.Mesh(new T.SphereGeometry(0.34, 18, 14), wm);
  b2.position.y = 0.98;
  g.add(b2);
  const hd = new T.Mesh(new T.SphereGeometry(0.25, 18, 14), wm);
  hd.position.y = 1.42;
  g.add(hd);
  const dark = new T.MeshLambertMaterial({ color: 0x222233 });
  for (const sx of [-1, 1]) {
    const e = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), dark);
    e.position.set(sx * 0.08, 1.47, 0.22);
    g.add(e);
  }
  for (let i = 0; i < 3; i++) {
    const bt = new T.Mesh(new T.SphereGeometry(0.04, 8, 6), dark);
    bt.position.set(0, 0.85 + i * 0.14, 0.32 - Math.abs(i - 1) * 0.02);
    g.add(bt);
  }
  const nose = new T.Mesh(new T.ConeGeometry(0.045, 0.24, 8), new T.MeshLambertMaterial({ color: 0xff8a1f }));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.41, 0.33);
  g.add(nose);
  const sc = new T.Mesh(new T.TorusGeometry(0.26, 0.07, 8, 18), new T.MeshLambertMaterial({ color: new T.Color(col) }));
  sc.rotation.x = Math.PI / 2;
  sc.position.y = 1.2;
  g.add(sc);
  const tail = new T.Mesh(new T.BoxGeometry(0.12, 0.34, 0.05), sc.material);
  tail.position.set(0.14, 1.05, 0.25);
  tail.rotation.z = 0.2;
  g.add(tail);
  const hat = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.3, 16), dark);
  hat.position.y = 1.72;
  g.add(hat);
  const brim = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.04, 18), dark);
  brim.position.y = 1.58;
  g.add(brim);
  const stick = new T.MeshLambertMaterial({ color: 0x6b4428 });
  g.userData.arms = [];
  for (const sx of [-1, 1]) {
    const a = new T.Group(),
      m = new T.Mesh(new T.CylinderGeometry(0.025, 0.02, 0.55, 5), stick);
    m.position.y = 0.27;
    a.add(m);
    a.position.set(sx * 0.3, 1.02, 0);
    a.rotation.z = -sx * 1.1;
    g.add(a);
    g.userData.arms.push(a);
  }
  g.scale.setScalar(1.25);
  W.scene.add(g);
  return g;
}

// Snowball Fight: everything is drawn a moment later, so it moves smoothly
/* snapshots in, smoothed out */
const DELAY = 110;
const snT = () => (W.snTs ? L.now() : performance.now());
function snDelay() {
  if (!W.snTs) return DELAY;
  const t = performance.now(),
    q = W.late || [],
    want = clamp((q.length ? Math.max(...q) : 0) + 75, DELAY, 300),
    dt = Math.min(100, t - (W.dlT || t));
  W.dlT = t;
  W.dly = W.dly == null ? want : W.dly + clamp(want - W.dly, -dt * 0.04, dt * 0.15);
  return W.dly;
}
function snIn(m) {
  const z0 = W.snaps[W.snaps.length - 1];
  let at = m.ts;
  if (W.snTs && z0 && m.ts - z0.at > 0 && m.ts - z0.at < 400) {
    W.snI = (W.snI || 66) + (m.ts - (W.snR || m.ts - 66) - (W.snI || 66)) * 0.05;
    const pr = z0.at + W.snI;
    at = pr + (m.ts - pr) * 0.12; // the server's ticks are uneven too
  }
  W.snR = m.ts;
  const late = L.now() - at,
    ts = m.ts > 0 && Math.abs(late) < 1500;
  if (ts !== !!W.snTs) {
    W.snTs = ts;
    W.snaps.length = 0;
    W.dly = null;
  }
  if (ts) {
    (W.late = W.late || []).push(late);
    if (W.late.length > 60) W.late.shift();
    const z = W.snaps[W.snaps.length - 1];
    if (z && at <= z.at) W.snaps.length = 0;
  }
  W.snaps.push({ at: ts ? at : performance.now(), k: m.k });
  if (W.snaps.length > 12) W.snaps.shift();
}
function sample(i) {
  const S = W.snaps;
  if (!S.length) return null;
  const t = snT() - snDelay();
  let a = S[0],
    b = S[0];
  for (let j = 0; j < S.length; j++) {
    if (S[j].at <= t) a = S[j];
    if (S[j].at >= t) {
      b = S[j];
      break;
    }
    b = S[j];
  }
  const A = a.k[i],
    B = b.k[i];
  if (!A || !B) return A || B;
  if (a === b) return A;
  const u = clamp((t - a.at) / Math.max(1, b.at - a.at), 0, 1);
  let df = B[2] - A[2];
  df = Math.atan2(Math.sin(df), Math.cos(df));
  return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + df * u, u < 0.5 ? A[3] : B[3], B[4]];
}

/* moves for the 3D people. mood picks the looping clip; one-shots (hit flinch, knocked down) play on change */
function snm(W, seat, o, out, duck, now) {
  if (!window.GamePlayers3d) return null;
  const r = GamePlayers3d.rec(W, seat);
  if (!r) return null;
  if (out && !o.snmOut) {
    o.snmOut = 1;
    attempt(() => GamePlayers3d.act(W, seat, 'down', { then: 'stay' }));
  }
  if (!out) o.snmOut = 0;
  if (!out && o.hitT > now && o.snmHit !== o.hitT) {
    o.snmHit = o.hitT;
    attempt(() => GamePlayers3d.act(W, seat, 'hit_body', { then: duck ? 'sit' : 'idle' }));
  }
  return r;
}

// Snowball Fight: the players duck, walk and throw
const snmMood = (out, duck, hit, walk) => (out ? 'sad' : duck ? 'sit' : hit ? 'sad' : walk ? 'walk' : 'happy');
function snmPose(ob, out, duck, y, now, o) {
  /* the body, not the clip: lean in while packing snow; no plank, no wobble */

  ob.rotation.x = duck && !out ? 0.32 : 0;
  ob.rotation.z = 0;
  if (duck && !out) ob.position.y = -0.18 + Math.abs(Math.sin(now / 160)) * 0.03;
  else if (out) ob.position.y = 0;
  return true;
}
/* computer players drawn as our own 3D characters (snowman only while 3D loads) */
const SNB_HB = [0, 2, 4, 5, 6];
function snbChar(k) {
  let base = {};
  attempt(() => (base = window.CH && window.CH.get ? window.CH.get('p3') : {}));
  let h = 2166136261;
  for (const ch of String('snow' + k.id + (k.name || ''))) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const r = n => {
    h ^= h << 13;
    h >>>= 0;
    h ^= h >>> 17;
    h ^= h << 5;
    h >>>= 0;
    return h % n;
  };
  const ch = Object.assign({}, base, {
    skin: r(10),
    hb: SNB_HB[r(5)],
    hf: r(12),
    hc: r(11),
    eye: r(8),
    ec: r(5),
    nose: r(6),
    mouth: r(8),
    brow: r(6),
    lash: r(2),
    freck: r(4) === 0 ? 1 : 0,
    c3: null,
    wear: [],
  });
  try {
    const L0 = GamePlayers3d.G.look(ch);
    return {
      c3: Object.assign({}, L0, {
        top: 'hoodie',
        topHex: k.col || '#7FD3FF',
        pattern: 'plain',
        bottom: 'jeans',
        wear: [],
      }),
    };
  } catch (_) {
    return ch;
  }
}
function snb3(k, o, x, y, z, out, walk, now) {
  const GN = window.GamePlayers3d,
    seat = 'snb' + k.id;
  if (!GN || !GN.ready) {
    if (o.snb) {
      o.snb.visible = false;
      o.snb = null;
    }
    if (o.snow) o.snow.visible = true;
    return false;
  }
  const duck = !!(o.fl & 2),
    mood = snmMood(out, duck, o.hitT > now, walk);
  if (mood !== o.mood || !o.snb) {
    o.mood = mood;
    let ob = null;
    attempt(
      () => (ob = GN.fig(W, seat, mood, { h: KH, yaw: Math.PI / 2 - o.face, char: o.snbC || (o.snbC = snbChar(k)) })),
    );
    if (!ob) {
      if (o.snow) o.snow.visible = true;
      return false;
    }
    o.snb = ob;
    o.is3 = true;
  }
  if (o.snow) o.snow.visible = false;
  const ob = o.snb;
  ob.visible = true;
  ob.position.set(x, out ? 0 : y, z);
  const r = GN.rec(W, seat);
  if (r) r.yaw = Math.PI / 2 - o.face;
  snm(W, seat, o, out, duck, now);
  if (!snmPose(ob, out, duck, y, now, o)) {
    ob.rotation.x = out ? -1.3 : 0;
    ob.rotation.z = o.hitT > now ? Math.sin(now / 30) * 0.15 : 0;
  }
  return true;
}
const g3 = () => window.GamePlayers3d && GamePlayers3d.ready;
/* overhand throw, in degrees from standing: cocked back, letting go, followed through */
const SNT = {
  cock: {
    upper_armR: [-88, -46, 0],
    forearmR: [-112, 0, 0],
    handR: [18, 0, 0],
    upper_armL: [-74, 0, 12],
    forearmL: [-14, 0, 0],
    spine: [-9, -18, 0],
    chest: [-6, -18, 0],
    neck: [6, 16, 0],
    head: [2, 18, 0],
  },
  let: {
    upper_armR: [-124, -26, 0],
    forearmR: [-18, 0, 0],
    handR: [-14, 0, 0],
    upper_armL: [-22, 0, 16],
    forearmL: [-40, 0, 0],
    spine: [10, 8, 0],
    chest: [8, 10, 0],
    neck: [-6, -8, 0],
    head: [-6, -8, 0],
  },
  thru: {
    upper_armR: [-38, 0, 14],
    forearmR: [-26, 0, 0],
    handR: [6, 0, 0],
    upper_armL: [16, 0, 16],
    forearmL: [-46, 0, 0],
    spine: [17, 16, 0],
    chest: [10, 14, 0],
    neck: [-12, -12, 0],
    head: [-10, -12, 0],
  },
  rest: {
    upper_armR: [0, 0, -8],
    forearmR: [-12, 0, 0],
    handR: [0, 0, 0],
    upper_armL: [0, 0, 8],
    forearmL: [-12, 0, 0],
    spine: [0, 0, 0],
    chest: [0, 0, 0],
    neck: [0, 0, 0],
    head: [0, 0, 0],
  },
};
const snE = u => {
  u = clamp(u, 0, 1);
  return u * u * (3 - 2 * u);
};
function snThrow(k, o, hold, stop, now, dt) {
  const r = o.is3 && window.GamePlayers3d && GamePlayers3d.rec(W, k.bot ? 'snb' + k.id : k.id),
    p = r && r.p;
  o.snHand = null;
  if (!p || !p.bones) return;
  const t = o.thr ? now - o.thr : 1e9;
  if (stop || r.act) {
    o.thr = 0;
    o.cock = 0;
    if (o.snOv && p.over === o.snOv) p.over = null;
    o.snOv = null;
    if (o.snB) o.snB.visible = false;
    return;
  }
  o.cock = clamp((o.cock || 0) + (hold && t > 420 ? dt / 0.24 : t > 600 ? -dt / 0.22 : 0), 0, 1);
  if (t < 420) o.cock = 0;
  let a, b, u;
  if (t < 80) {
    a = SNT.cock;
    b = SNT.let;
    u = clamp(t / 80, 0, 1);
  } else if (t < 230) {
    a = SNT.let;
    b = SNT.thru;
    u = 1 - Math.pow(1 - (t - 80) / 150, 2);
  } else if (t < 620) {
    a = SNT.thru;
    b = SNT.rest;
    u = snE((t - 250) / 370);
  } else {
    a = SNT.rest;
    b = SNT.cock;
    u = snE(o.cock);
  }
  if (t >= 620 && o.cock <= 0) {
    if (o.snOv && p.over === o.snOv) p.over = null;
    o.snOv = null;
  } else {
    const ov = o.snOv || (o.snOv = {});
    for (const n in a) {
      const v = i => a[n][i] + (b[n][i] - a[n][i]) * u;
      ov[n] = [
        ['x', v(0)],
        ['y', v(1)],
        ['z', v(2)],
      ];
    }
    p.over = ov;
  }
  const inH = t < 80 || (hold && t > 420 && o.cock > 0.15); // the ball sits in the hand until it is let go
  if (t < 400 || inH) {
    const h = p.bones.handR,
      f = p.bones.forearmR;
    if (h && f) {
      const T = W.T,
        A = h.getWorldPosition(new T.Vector3()),
        B = f.getWorldPosition(new T.Vector3());
      o.snHand = A.add(A.clone().sub(B).setLength(0.16));
    }
  }
  if (inH && !o.snB) {
    o.snB = new W.T.Mesh(W.ballG, W.ballM);
    W.scene.add(o.snB);
  }
  if (o.snB) {
    o.snB.visible = !!(inH && o.snHand && (t < 80 || o.ammo > 0));
    if (o.snB.visible) o.snB.position.copy(o.snHand);
  }
  if (t < 80 && o.snHand) (o.snRel = o.snRel || new W.T.Vector3()).copy(o.snHand);
}

// Snowball Fight: one frame
function draw() {
  const S = L.state;
  if (!S || S.key !== 'tvsnow' || !S.pub) return;
  const T = W.T,
    now = performance.now(),
    p = S.pub,
    ks = p.kids || [],
    dt = Math.min(0.05, (now - (W.last || now)) / 1000);
  W.last = now;
  // snow
  const fp = W.flakes.geometry.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    let y = fp.getY(i) - dt * 1.6;
    if (y < 0) y += 20;
    fp.setY(i, y);
    fp.setX(i, fp.getX(i) + Math.sin(now / 900 + i) * dt * 0.25);
  }
  fp.needsUpdate = true;
  W.forts.forEach((g, i) => {
    const f = g.userData.flag;
    if (f) f.rotation.y = Math.sin(now / 400 + i) * 0.3;
  });
  const live = p.phase === 'play' || p.phase === 'rend';
  /* read once, before anything moves: a read after a move makes the phone lay the page out again */
  W.wide = W.root.clientWidth;
  W.tall = W.root.clientHeight;
  ks.forEach((k, i) => {
    const o = W.kids[k.id];
    if (!o) return;
    const sn = live ? sample(i) : null,
      x = sn ? sn[0] : p.phase === 'end' ? o.x : k.home.x,
      z = sn ? sn[1] : p.phase === 'end' ? o.z : k.home.z,
      fl = sn ? sn[3] : k.out ? 4 : 0;
    o.x = x;
    o.z = z;
    o.face = sn ? sn[2] : Math.atan2(-k.home.z, -k.home.x);
    o.fl = fl;
    o.ammo = sn ? sn[4] : k.ammo;
    const out = !!(fl & 4),
      duck = !!(fl & 2),
      walk = !!(fl & 16),
      hold = !!(fl & 1);
    let y = duck ? -0.5 : 0;
    if (o.hop > now) y += Math.sin((1 - (o.hop - now) / 380) * Math.PI) * 0.25;
    o.pile.children.forEach((b, j) => {
      b.visible = j < (o.ammo || 0);
    });
    o.sh.position.set(x, 0.03, z);
    o.sh.visible = !out;
    if (k.bot && snb3(k, o, x, y, z, out, walk, now)) {
    } else if (k.bot) {
      const g = o.snow;
      g.position.set(x, out ? -0.1 : y + (walk ? Math.abs(Math.sin(now / 120)) * 0.08 : 0), z);
      g.rotation.set(out ? -1.35 : 0, Math.PI / 2 - o.face, 0);
      const A = g.userData.arms;
      A[0].rotation.x = 0;
      A[1].rotation.x = hold ? -2.3 : o.hop > now ? 0.9 : Math.sin(now / 300) * 0.1;
      if (o.hitT > now) g.rotation.z = Math.sin(now / 30) * 0.18;
    } else {
      const mood =
        o.is3 || g3()
          ? snmMood(out, duck, o.hitT > now, walk)
          : out
            ? 'sad'
            : o.hitT > now
              ? 'sad'
              : walk
                ? 'walk'
                : 'happy';
      if (mood !== o.mood || !o.obj || o.is3 !== !!g3()) {
        o.mood = mood;
        o.is3 = !!g3();
        o.obj = W.F.setFig(k.id, mood, { h: KH, yaw: Math.PI / 2 - o.face });
      }
      const ob = o.obj;
      if (ob) {
        ob.position.set(x, out ? 0 : y, z);
        if (o.is3 && W.figures3D && W.figures3D[k.id]) {
          const r = W.figures3D[k.id];
          r.yaw = Math.PI / 2 - o.face;
          snm(W, k.id, o, out, duck, now);
          if (!snmPose(ob, out, duck, y, now, o)) {
            ob.rotation.x = out ? -1.3 : 0;
            ob.rotation.z = o.hitT > now ? Math.sin(now / 30) * 0.15 : 0;
          }
        } else if (ob.material) {
          ob.material.rotation = out ? Math.PI / 2 : o.hitT > now ? Math.sin(now / 30) * 0.15 : 0;
          ob.material.opacity = out ? 0.6 : 1;
          if (out) ob.position.y = 0.1;
        }
      }
    }
    snThrow(k, o, hold && live, out || duck || o.hitT > now || !live, now, dt);
    label(S, k, o, out, duck, hold);
  });
  aimLines(S, ks, now);
  // snowballs, flying in an arc on the server's clock
  const sn = L.now();
  for (const [id, b] of W.balls) {
    const u = (sn - b.at) / (b.T * 1000);
    if (u > 1.15) {
      removeBall(id);
      continue;
    }
    const v = clamp(u, 0, 1);
    const x = b.x0 + (b.x1 - b.x0) * v,
      z = b.z0 + (b.z1 - b.z0) * v,
      yy = 1.5 * (1 - v) + 4 * b.h * v * (1 - v);
    b.m.position.set(x, Math.max(0.12, yy), z);
    b.m.visible = u >= 0;
    {
      const o = W.kids[b.by],
        ta = now - b.tv;
      if (b.thr && o && o.snRel) {
        if (ta < 80) b.m.visible = false;
        else if (ta < 300) {
          const q = 1 - snE((ta - 80) / 220);
          b.m.position.lerp(o.snRel.clone().add(new T.Vector3((x - b.x0) * 0.6, 0, (z - b.z0) * 0.6)), q);
        }
      }
    }
    b.s.position.set(x, 0.035, z);
    b.s.scale.setScalar(0.16 + 0.1 / (1 + yy * 0.3));
    b.s.visible = u >= 0;
  }
  // effects
  for (let i = W.fx.length - 1; i >= 0; i--) {
    const f = W.fx[i],
      a = (now - f.t0) / f.len;
    if (a >= 1) {
      W.scene.remove(f.o);
      W.fx.splice(i, 1);
      continue;
    }
    f.step(a, dt);
  }
  frame(W.cam, W.cam.aspect);
  W.cam.updateProjectionMatrix();
  if (W.shakeT > now) {
    const k = ((W.shakeT - now) / 420) * 0.22;
    W.cam.position.x += Math.sin(now / 17) * k;
    W.cam.position.y += Math.cos(now / 13) * k;
  }
  W.cam.updateMatrixWorld();
  window.batchDrawing?.(W.T, W.scene);
  W.R.render(W.scene, W.cam);
}
function label(S, k, o, out, duck, hold) {
  let el = W.labs[k.id];
  const box = W.root.querySelector('.snlabs');
  if (!box) return;
  if (!el || !el.isConnected) {
    el = W.labs[k.id] = document.createElement('div');
    el.className = 'snlab';
    box.appendChild(el);
  }
  const sig = [k.name, k.hits, out, o.ammo, duck, kcol(S, k)].join('|');
  if (el.drawnKey !== sig) {
    el.drawnKey = sig;
    el.style.setProperty('--pc', kcol(S, k));
    el.classList.toggle('out', out);
    el.innerHTML = `${duck && !out ? '<span class="tag">Packing snow</span>' : ''}<span class="nm">${esc(k.name)}</span>${out ? '<span class="tag">Out</span>' : `<span class="ht">${HEART(3 - k.hits, 3)}</span><span class="am">${'<i></i>'.repeat(o.ammo || 0)}</span>`}`;
  }
  const v = new W.T.Vector3(o.x, out ? 0.9 : duck ? 1.9 : KH + (o.is3 || k.bot ? 0.75 : 1.25), o.z).project(W.cam),
    w = W.wide,
    h = W.tall;
  if (el.worldKey !== sig) {
    el.worldKey = sig;
    el.signHalfWidth = el.offsetWidth / 2 + 8;
    el.signHeight = el.offsetHeight + 12;
  }
  // names stay clear of the buttons on a phone, and never run off the side
  const edge = el.signHalfWidth + (document.documentElement.classList.contains('ph') ? 72 : 0),
    lx = Math.max(edge, Math.min(w - edge, ((v.x + 1) / 2) * w));
  el.style.transform = `translate(${lx}px,${Math.max(el.signHeight, ((1 - v.y) / 2) * h)}px) translate(-50%,-100%)`;
}
function aimLines(S, ks, now) {
  const T = W.T;
  W.aim = W.aim || {};
  ks.forEach(k => {
    const o = W.kids[k.id],
      hold = o && o.fl & 1 && !(o.fl & 4),
      t = hold && W.kids[k.tgt || k.auto];
    let a = W.aim[k.id];
    if (!t) {
      if (a) {
        a.line.visible = false;
        a.ring.visible = false;
      }
      return;
    }
    if (!a) {
      const c = new T.Color(kcol(S, k));
      const dm = new T.MeshBasicMaterial({ color: c }),
        line = new T.Group();
      for (let i = 0; i < 18; i++) line.add(new T.Mesh(W.puffG, dm));
      a = W.aim[k.id] = {
        line,
        ring: new T.Mesh(
          new T.RingGeometry(0.7, 0.92, 32),
          new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, depthWrite: false }),
        ),
      };
      a.ring.rotation.x = -Math.PI / 2;
      W.scene.add(a.line);
      W.scene.add(a.ring);
    }
    const d = Math.hypot(t.x - o.x, t.z - o.z),
      hh = 1.1 + d * 0.15,
      sh = (now / 600) % 1;
    a.line.children.forEach((m, i) => {
      const u = (i + sh) / 18;
      m.position.set(o.x + (t.x - o.x) * u, 1.5 * (1 - u) + 4 * hh * u * (1 - u) + 0.05, o.z + (t.z - o.z) * u);
      m.scale.setScalar(1.3);
    });
    a.line.visible = true;
    a.ring.position.set(t.x, 0.05, t.z);
    a.ring.scale.setScalar(1 + Math.sin(now / 120) * 0.08);
    a.ring.visible = true;
  });
}

// Snowball Fight: balls, puffs and splats
function addBall(b) {
  if (!W || W.balls.has(b.id)) return;
  const T = W.T;
  const m = new T.Mesh(W.ballG, W.ballM),
    s = new T.Mesh(W.shadowG, W.shadowM);
  s.rotation.x = -Math.PI / 2;
  m.visible = s.visible = false;
  W.scene.add(m);
  W.scene.add(s);
  W.balls.set(b.id, Object.assign({}, b, { m, s }));
  const o = W.kids[b.by];
  if (o) {
    if (g3()) {
      o.thr = performance.now();
      const B = W.balls.get(b.id);
      if (B) {
        B.thr = 1;
        B.tv = o.thr;
      }
    } else o.hop = performance.now() + 380;
  }
  L.sfx?.('tap');
}
function removeBall(id) {
  const b = W && W.balls.get(id);
  if (!b) return;
  W.scene.remove(b.m);
  W.scene.remove(b.s);
  W.balls.delete(id);
}
function puff(x, y, z, n, big) {
  const T = W.T,
    g = new T.Group(),
    parts = [];
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(W.puffG, W.ballM);
    const a = Math.random() * 7,
      e = Math.random() * 1.2;
    parts.push({
      m,
      v: [Math.cos(a) * (1 + Math.random() * 2), 1.5 + Math.random() * 2.5 * e, Math.sin(a) * (1 + Math.random() * 2)],
    });
    m.scale.setScalar(big ? 1.6 : 1);
    g.add(m);
  }
  g.position.set(x, y, z);
  W.scene.add(g);
  W.fx.push({
    o: g,
    t0: performance.now(),
    len: 700,
    step(a, dt) {
      parts.forEach(p => {
        p.v[1] -= 9 * dt;
        p.m.position.x += p.v[0] * dt;
        p.m.position.y = Math.max(0, p.m.position.y + p.v[1] * dt);
        p.m.position.z += p.v[2] * dt;
        p.m.scale.setScalar((big ? 1.6 : 1) * (1 - a * 0.7));
      });
    },
  });
}
function splat(x, z, r) {
  const T = W.T,
    m = new T.Mesh(
      W.splatG,
      new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false }),
    );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.04, z);
  m.scale.setScalar(r || 0.35);
  W.scene.add(m);
  W.fx.push({
    o: m,
    t0: performance.now(),
    len: 2200,
    step(a) {
      m.material.opacity = 0.95 * (1 - a);
      m.scale.setScalar((r || 0.35) * (1 + a * 0.3));
    },
  });
}
function pop(x, y, z, text, ko) {
  if (!W) return;
  const v = new W.T.Vector3(x, y, z).project(W.cam),
    d = document.createElement('div'),
    h = W.root.querySelector('.snlabs');
  if (!h) return;
  d.className = 'snpop' + (ko ? ' ko' : '');
  d.textContent = text;
  const wide = W.root.clientWidth,
    edge = L.onePhone ? 150 : 110; // the word never runs off the side
  d.style.left = clamp(((v.x + 1) / 2) * wide, edge, wide - edge) + 'px';
  d.style.top = ((1 - v.y) / 2) * W.root.clientHeight + 'px';
  h.appendChild(d);
  setTimeout(() => d.remove(), 1300);
}

/* TV: the HUD */
const secs = p => (p.dl ? Math.max(0, Math.ceil((p.dl - L.now()) / 1000)) : 0);

// Snowball Fight: hearts, time and names
function hud(S) {
  const p = S.pub,
    ks = p.kids || [];
  if (p.phase === 'setup') {
    const host = p.P[0],
      auto = p.botsPick < 0,
      nb = auto ? Math.max(0, Math.min(3, 4 - p.P.length)) : Math.min(p.botsPick, 6 - p.P.length);
    return `<div class="snset"><h1>Snowball Fight</h1><p>Everyone for themselves. Last kid standing wins the round.</p>
        <div class="ppl">${p.P.map(s => `<div style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nm(S, s)}</span></div>`).join('')}${Array.from({ length: nb }, (_, i) => `<div style="--pc:#bfe3ff">${botFace({ id: 'b' + (i + 1), name: ['Frosty', 'Flurry', 'Sleet'][i], col: ['#7FD3FF', '#B79CFF', '#8EE6B4'][i] })}<span>${['Frosty', 'Flurry', 'Sleet'][i]}</span></div>`).join('')}</div>
        <p>First to ${p.W} round${p.W > 1 ? 's' : ''}${nb ? ` · ${nb} computer player${nb > 1 ? 's' : ''}` : ''}</p>
        <div class="how"><div><b>Swing</b>Hold the big button and throw your phone hand forward</div><div><b>Duck</b>Hold Duck inside your fort to hide and pack snowballs</div><div><b>3 hits</b>and you're out. Use the stick to dodge</div></div>
        <p style="margin-top:20px;opacity:.85">${nm(S, host)} picks the rounds and starts on their phone</p></div>`;
  }
  const lead = Math.max(0, ...ks.map(k => k.wins));
  const board = `<div class="snboard">${ks.map(k => `<div class="r ${k.out ? 'out' : ''} ${k.wins && k.wins === lead ? 'lead' : ''}" style="--pc:${kcol(S, k)}">${face(S, k)}<div class="i"><span class="n">${esc(k.name)}</span><span class="ht">${k.out ? '<em>Out</em>' : HEART(3 - k.hits, 3)}</span></div><span class="st">${Array.from({ length: p.W }, (_, i) => `<i class="${i < k.wins ? 'on' : ''}">★</i>`).join('')}</span></div>`).join('')}</div>`;
  const t = p.phase === 'play' ? secs(p) : p.len,
    w = p.phase === 'play' ? Math.max(0, ((p.dl - L.now()) / (p.len * 1000)) * 100) : 100;
  const wins = `irst to ${p.W} round${p.W > 1 ? 's' : ''} wins`,
    head = L.onePhone
      ? `<b>ROUND ${p.round}</b><span>F${wins}</span>`
      : `<b>Snowball Fight</b><span>Round ${p.round} · f${wins}</span>`;
  const ban = `<div class="snban"><div>${head}</div><div class="tm">${t}</div><i class="snstrip" style="width:${w.toFixed(1)}%"></i></div>`;
  const feed =
    p.phase === 'play'
      ? `<div class="snfeed">${(p.feed || [])
          .slice(-3)
          .map(f => {
            const a = kid(S, f.by),
              v = kid(S, f.v);
            return a && v
              ? `<div class="${f.out ? 'ko' : ''}" data-k="${f.k}"><b style="--pc:${kcol(S, a)}">${esc(a.name)}</b>${f.out ? 'knocked out' : 'hit'}<b style="--pc:${kcol(S, v)}">${esc(v.name)}</b></div>`
              : '';
          })
          .join('')}</div>`
      : '';
  let mid = '';
  if (p.phase === 'ready') {
    for (const k of ks) if (!k.bot) L.fig(k.id, 'cheer'); // drawn ahead, for the round card
    const n = secs(p);
    mid = `<div class="sncount ${n <= 0 ? 'go' : ''}" data-n="${n}">${n > 0 ? n : 'THROW!'}</div>`;
  }
  if (p.phase === 'play' && p.round === 1 && L.now() - (p.t0 || 0) < 7000)
    mid = `<div class="snprompt">${L.onePhone ? 'Hold the big button to throw' : 'Swing your phone to throw'} · Hold Duck in your fort for snowballs</div>`;
  if (p.phase === 'rend' && p.rres) {
    const r = p.rres,
      wk = r.win !== 'tie' && kid(S, r.win),
      who = wk ? [wk] : (r.tie || []).map(id => kid(S, id)).filter(Boolean);
    const why =
      {
        last: 'Last kid standing',
        both: 'Out at the same moment',
        time: 'Time! Fewest hits wins',
        bots: 'Only computer players left: fewest hits wins',
      }[r.why] || '';
    mid = `<div class="snrend"><h2>${wk ? `${esc(wk.name)} wins round ${r.r}!` : 'Tie round!'}</h2><p>${why}${wk ? '' : '. Nobody gets the point'}</p><div class="who">${who.map(k => `<span class="${k.bot ? '' : 'snfull'}" style="--pc:${kcol(S, k)}">${k.bot ? face(S, k) : L.fig(k.id, 'cheer')}</span>`).join('')}</div>
        <div class="tbl">${[...ks]
          .sort((a, b) => b.wins - a.wins)
          .map(
            k => `<div style="--pc:${kcol(S, k)}">${face(S, k)}${esc(k.name)}<b>${'★'.repeat(k.wins) || '–'}</b></div>`,
          )
          .join('')}</div></div>`;
  }
  return ban + board + feed + mid;
}

// Snowball Fight: the game itself
L.game('tvsnow', {
  title: 'Snowball Fight',
  hideHost: true,
  noBubble: true,
  noLeadBan: true,
  tv(el, S) {
    if (!el.querySelector('.sntv')) {
      el.innerHTML = `<div class="sntv"><canvas class="sncv"></canvas><div class="snlabs"></div><div class="snhud"></div></div>`;
      el.drawnPage = null;
      if (W) dispose();
    }
    const h = el.querySelector('.snhud');
    if (!W) {
      if (!el.isLoading) {
        el.isLoading = 1;
        paint(h, '<div class="snload">Packing the snow…</div>');
        K.libs(false).then(({ T }) => {
          el.isLoading = 0;
          if (!el.isConnected) return;
          h.drawnPage = null;
          build(el.querySelector('.sntv'), T);
          const S2 = L.state;
          if (S2 && S2.key === 'tvsnow') {
            ensure(S2);
            paint(h, hud(S2));
          }
        });
      }
      return;
    }
    if ((S.pub.kids || []).length) ensure(S);
    paint(h, hud(S));
    clearInterval(el.readyTimer);
    el.readyTimer = setInterval(() => {
      const S2 = L.state;
      if (!S2 || S2.key !== 'tvsnow' || !W) return clearInterval(el.readyTimer);
      const hh = document.querySelector('.snhud');
      if (hh) paint(hh, hud(S2));
    }, 250);
  },
  tvMsg(m, S) {
    if (!W || !S || S.key !== 'tvsnow') return;
    if (m.t === 'sbf') {
      snIn(m);
      return;
    }
    if (m.t !== 'sbe') return;
    if (m.e === 'ball') return addBall(m.b);
    const b = W.balls.get(m.id);
    if (m.e === 'splat') {
      removeBall(m.id);
      splat(m.x, m.z, 0.4);
      puff(m.x, 0.05, m.z, 6);
    }
    if (m.e === 'wall') {
      removeBall(m.id);
      puff(m.x, m.y, m.z, 10);
      L.sfx?.('tick');
    }
    if (m.e === 'hit' || m.e === 'out') {
      const o = W.kids[m.v];
      if (b) removeBall(m.id);
      if (o) {
        if (m.e === 'out' && !window.matchMedia?.('(prefers-reduced-motion:reduce)').matches)
          W.shakeT = performance.now() + 420;
        o.hitT = performance.now() + 450;
        puff(o.x, 1.2, o.z, m.e === 'out' ? 22 : 12, m.e === 'out');
        pop(
          o.x + 1.5,
          1.7,
          o.z + 0.4 /* beside the player, not over the name and hearts */,
          m.e === 'out' ? 'OUT!' : 'SPLAT!',
          m.e === 'out',
        );
      }
      L.sfx?.(m.e === 'out' ? 'right' : 'hit');
    }
  },
  ph(el, S) {
    const p = S.pub,
      me = L.seat,
      k = kid(S, me);
    if (p.over) {
      el.dataset.sn = '';
      return paint(
        el,
        `<div class="snwait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    }
    if (!p.P.includes(me)) {
      el.dataset.sn = '';
      return paint(el, `<div class="snwait"><b>Watch the TV</b><span>Snowball Fight is on</span></div>`);
    }
    if (p.phase === 'setup') {
      el.dataset.sn = '';
      if (me !== p.P[0])
        return paint(
          el,
          `<div class="snwait">${L.fig(me, 'happy')}<b>Snowball Fight</b><span>${nm(S, p.P[0])} picks the rounds and starts.</span><span>Hold the big button and swing your phone forward like throwing a snowball. Hold Duck in your fort to make more.</span>${K.motionRow('throw', 'Hold the big button to wind up and let go in the green.')}</div>`,
        );
      const seg = (a, opts, cur) =>
        `<div class="snseg">${opts.map(([v, t]) => `<button class="${v === cur ? 'on' : ''}" data-a="sn-${a}" data-v="${v}">${t}</button>`).join('')}</div>`;
      return paint(
        el,
        `<h1 class="h">Snowball Fight</h1><p class="hs">Everyone for themselves. Three hits and you're out. Last one standing wins the round.</p>
          <div class="snopt"><div><label>Win the match by winning</label>${seg(
            'w',
            [
              [1, '1 round'],
              [2, '2 rounds'],
              [3, '3 rounds'],
            ],
            p.W,
          )}</div>
          <div><label>Computer players</label>${seg(
            'bots',
            [
              [-1, 'Auto'],
              [0, 'None'],
              [1, '1'],
              [2, '2'],
              [3, '3'],
            ],
            p.botsPick,
          )}</div></div>
          ${K.motionRow('throw', 'Hold the big button to wind up and let go in the green.')}<button class="btn pink" data-a="sn-go">Start</button>`,
      );
    }
    if (!k) {
      el.dataset.sn = '';
      return paint(el, `<div class="snwait"><b>Get ready…</b></div>`);
    }
    if (p.phase === 'rend' && p.rres) {
      el.dataset.sn = '';
      const r = p.rres,
        won = r.win === me;
      return paint(
        el,
        `<div class="snwait">${L.fig(me, won ? 'cheer' : 'happy')}<b>${won ? 'You won the round!' : r.win === 'tie' ? 'Tie round' : `${nm(S, r.win)} won round ${r.r}`}</b><span>You have ${k.wins} of ${p.W} round${p.W > 1 ? 's' : ''}</span></div>`,
      );
    }
    if (k.out && p.phase === 'play') {
      el.dataset.sn = '';
      return paint(
        el,
        `<div class="snwait">${L.fig(me, 'sad')}<b>You're out!</b><span>${L.onePhone ? '' : 'Watch the TV. '}Next round you're back in.</span><div class="snleft">${(
          p.kids || []
        )
          .filter(o => !o.out)
          .map(
            o =>
              `<div style="--pc:${kcol(S, o)}">${face(S, o)}<span>${esc(o.name)}</span><span class="ht">${HEART(3 - o.hits, 3)}</span></div>`,
          )
          .join('')}</div></div>`,
      );
    }
    return controller(el, S, k);
  },
  phMsg(m) {
    const el = document.querySelector('.snc');
    if (!el) return;
    const fb = el.querySelector('.snfeel');
    if (m.t === 'sbfeel' && fb)
      fb.textContent =
        (m.v === 'good' ? 'Just right!' : m.v === 'soft' ? 'A bit soft, it fell short' : 'Too hard, it flew long') +
        (L.onePhone ? '' : ` · power ${m.p}%`);
    if (m.t === 'sbhit') {
      el.classList.remove('hit');
      void el.offsetWidth;
      el.classList.add('hit');
      L.buzz?.(m.out ? [120, 60, 200] : [70, 40, 70]);
      splatPhone(m.out ? 16 : 9);
      if (fb) fb.textContent = m.out ? "You're out!" : 'You got hit!';
    }
    if (fb) fb.dataset.k = m.t === 'sbgot' ? 'good' : m.t === 'sbhit' ? 'bad' : m.v === 'good' ? 'good' : 'soft';
    if (m.t === 'sbgot') {
      L.buzz?.(m.out ? [30, 40, 30, 40, 120] : 25);
      if (fb) fb.textContent = m.out ? 'Knockout!' : 'Hit!';
    }
  },
  act(a, b) {
    const v = b && b.dataset ? b.dataset.v : null;
    if (a === 'sn-go') {
      K.askMotion();
      L.g('go');
    }
    if (a === 'sn-w') L.g('w', { v: +v });
    if (a === 'sn-bots') L.g('bots', { v: +v });
  },
});

// Snowball Fight: the phone: aim, throw and duck
K.on(() => {
  attempt(() => {
    const S = L.state;
    if (S && S.key === 'tvsnow') {
      const gm = document.getElementById('gm');
      if (gm) {
        gm.drawnPage = null;
        GameViews.tvsnow.ph(gm, S);
      }
    }
  });
});

/* snow on your own phone when a ball gets you: it lands, sticks for a moment and slides off */
function splatPhone(n) {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  document.querySelector('.snsplat')?.remove();
  const el = document.createElement('div');
  el.className = 'snsplat';
  for (let i = 0; i < n; i++) {
    const bit = document.createElement('i');
    bit.style.cssText = `--s:${i % 3 ? 26 + ((i * 53) % 40) : 90 + ((i * 31) % 50)}px;--d:${i * 0.03}s;left:${(18 + i * 61 + Math.random() * 20) % 100}%;top:${(20 + i * 37) % 80}%`;
    el.appendChild(bit);
  }
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2100);
}

/* the phone: stick, duck, throw */
function controller(el, S, k) {
  const p = S.pub,
    me = L.seat,
    key = 'r' + p.round;
  if (el.dataset.sn !== key || !el.querySelector('.snc')) {
    el.dataset.sn = key;
    el.drawnPage = null;
    el.innerHTML = `<div class="snc" style="--pc:${colOf(S, me)}"><div class="snhd"><span class="ht"></span><span class="am"></span><small></small></div>
        <div class="sntg"></div>
        <div class="snmid"><div class="snstick"><em></em><span>Walk</span></div><button class="snduck"><span>Duck</span><small>In your fort: hide and make snowballs</small></button></div>
        <div class="snthrow"><b>Hold & swing</b><span></span><div class="snmeter"><u></u><i></i></div></div><div class="snfeel"></div><div class="snmoh"></div></div>`;
    bind(el, me);
  }
  const hd = el.querySelector('.snhd');
  const hs = `<span class="ht">${HEART(3 - k.hits, 3)}</span><span class="am">${Array.from({ length: 5 }, (_, i) => `<i class="${i < k.ammo ? '' : 'e'}"></i>`).join('')}</span><small>Round ${p.round} · ${k.wins} of ${p.W} ★</small>`;
  if (hd.drawnHtml !== hs) {
    hd.drawnHtml = hs;
    hd.innerHTML = hs;
  }
  const tg = el.querySelector('.sntg'),
    cur = k.tgt || k.auto;
  const ts = `<span>Aim at</span>${(p.kids || [])
    .filter(o => o.id !== me)
    .map(
      o =>
        `<button data-sntg="${o.id}" class="${o.id === cur ? 'on' : ''} ${o.out ? 'dn' : ''} ${o.id === k.tgt ? 'lock' : ''}" style="--pc:${kcol(S, o)}">${face(S, o)}${esc(o.name)}</button>`,
    )
    .join('')}`;
  if (tg.drawnHtml !== ts.replace(/\bg[0-9a-z]{1,8}_/g, 'g_').replace(/--chd:[^;"]*;?/g, '')) {
    tg.drawnHtml = ts.replace(/\bg[0-9a-z]{1,8}_/g, 'g_').replace(/--chd:[^;"]*;?/g, '');
    tg.innerHTML = ts;
  }
  const u = el.querySelector('.snmeter u');
  u.style.left = clamp(k.sw - 0.16, 0, 1) * 100 + '%';
  u.style.width = 32 + '%';
  /* a pale button says why it is pale */
  const why =
    p.phase !== 'play'
      ? null
      : k.duck
        ? ['Packing snow', 'Let go of Duck to throw']
        : k.ammo
          ? null
          : ['No snowballs', 'Go to your fort and hold Duck to make more'];
  el.querySelector('.snc').classList.toggle('empty', !!why && !k.duck);
  el.querySelector('.snthrow').classList.toggle('why', !!why);
  const lt = el.querySelector('.snthrow span'),
    t = why
      ? why[1]
      : K.MO.ok
        ? 'Hold, swing your phone forward like a throw, let go'
        : 'Hold to wind up, let go in the green';
  if (lt.textContent !== t) lt.textContent = t;
  const lb = el.querySelector('.snthrow b'),
    bt = why ? why[0] : K.MO.ok ? 'Hold & swing' : 'Hold & let go';
  if (lb.textContent !== bt) lb.textContent = bt;
  el.querySelector('.snthrow').classList.toggle('off', !k.ammo || !!k.duck || p.phase !== 'play');
  el.querySelector('.snduck small').textContent = k.duck
    ? k.ammo >= 5
      ? 'Full! Let go to throw'
      : 'Packing snowballs…'
    : 'In your fort: hide and make snowballs';
  const mh = el.querySelector('.snmoh'),
    mr = K.motionRow('throw', 'Hold the big button and let go in the green.');
  if (mh.drawnHtml !== mr) {
    mh.drawnHtml = mr;
    mh.innerHTML = mr;
  }
}
const tri = ms => {
  const x = (ms / 1100) % 2;
  return x <= 1 ? x : 2 - x;
}; // the wind-up meter fills and comes back
function bind(el, me) {
  // target faces
  el.querySelector('.sntg').addEventListener('click', e => {
    const b = e.target.closest('[data-sntg]');
    if (!b) return;
    const S = L.state,
      k = kid(S, me),
      id = b.dataset.sntg;
    L.g('tgt', { v: k && k.tgt === id ? null : id });
    L.buzz?.(10);
  });
  // stick
  const st = el.querySelector('.snstick'),
    knob = st.querySelector('em');
  let sid = null,
    sx = 0,
    sz = 0,
    sentAt = 0,
    sentK = '';
  const send = force => {
    const t = performance.now(),
      kk = sx.toFixed(2) + ',' + sz.toFixed(2);
    if (!force && (t - sentAt < 60 || (kk === sentK && t - sentAt < 400))) return;
    sentAt = t;
    sentK = kk;
    L.g('mv', { x: +sx.toFixed(2), z: +sz.toFixed(2) });
  };
  const at = e => {
    const r = st.getBoundingClientRect(),
      cx = r.left + r.width / 2,
      cy = r.top + r.height / 2,
      R = (r.width / 2) * 0.62;
    let dx = (e.clientX - cx) / R,
      dy = (e.clientY - cy) / R;
    const n = Math.hypot(dx, dy);
    if (n > 1) {
      dx /= n;
      dy /= n;
    }
    sx = dx;
    sz = dy;
    knob.style.transform = `translate(${dx * R}px,${dy * R}px)`;
    send();
  };
  st.addEventListener('pointerdown', e => {
    e.preventDefault();
    sid = e.pointerId;
    L.holdPointer(st, sid);
    at(e);
  });
  st.addEventListener('pointermove', e => {
    if (e.pointerId === sid) at(e);
  });
  const up = e => {
    if (e.pointerId !== sid) return;
    sid = null;
    sx = sz = 0;
    knob.style.transform = '';
    send(true);
  };
  st.addEventListener('pointerup', up);
  st.addEventListener('pointercancel', up);
  clearInterval(el.moveTimer);
  el.moveTimer = setInterval(() => {
    if (!el.isConnected || !el.querySelector('.snc')) return clearInterval(el.moveTimer);
    if (sid != null) send(true);
  }, 400); // keep walking while the thumb rests
  // duck
  const dk = el.querySelector('.snduck');
  let did = null;
  dk.addEventListener('pointerdown', e => {
    e.preventDefault();
    did = e.pointerId;
    L.holdPointer(dk, did);
    dk.classList.add('dn');
    L.g('duck', { on: 1 });
    L.buzz?.(12);
  });
  const dup = e => {
    if (e.pointerId !== did) return;
    did = null;
    dk.classList.remove('dn');
    L.g('duck', { on: 0 });
  };
  dk.addEventListener('pointerup', dup);
  dk.addEventListener('pointercancel', dup);
  // throw: hold, swing (or let go in the green)
  const pad = el.querySelector('.snthrow'),
    bar = pad.querySelector('.snmeter i');
  let H = null,
    flying = false;
  pad.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (flying || pad.classList.contains('off')) {
      L.buzz?.(8);
      return;
    }
    L.holdPointer(pad, e.pointerId);
    if (K.needPerm() && !K.MO.ok && !K.MO.asked) K.askMotion();
    H = { id: e.pointerId, t0: performance.now() };
    pad.classList.add('dn');
    L.g('hold', { on: 1 });
    L.buzz?.(15);
    const H0 = H;
    const anim = () => {
      if (H !== H0) return;
      bar.style.width = tri(performance.now() - H0.t0) * 100 + '%';
      requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);
  });
  const end = (e, cancel) => {
    if (!H || e.pointerId !== H.id) return;
    const H0 = H;
    H = null;
    pad.classList.remove('dn');
    if (cancel) {
      L.g('hold', { on: 0 });
      bar.style.width = '0%';
      return;
    }
    const now = performance.now();
    const send = t => {
      if (!t || t.speed < 0.05) t = { speed: tri(now - H0.t0), how: 'hold' };
      bar.style.width = t.speed * 100 + '%';
      L.g('throw', { s: Math.round(t.speed * 100) / 100, how: t.how });
      L.buzz?.([20, 30, 50]);
    };
    if (!K.MO.ok) return send(null);
    // the arm keeps going a moment after the thumb lifts, so that counts too
    flying = true;
    setTimeout(() => {
      flying = false;
      const win = K.MO.s.filter(x => x.t >= H0.t0 - 150 && x.t <= now + K.AFTER + 25);
      send(win.length > 4 ? K.readSwing2(win, now, H0, { lo: 150, hi: 900, noLate: true }) : null);
    }, K.AFTER);
  };
  pad.addEventListener('pointerup', e => end(e));
  pad.addEventListener('pointercancel', e => end(e, true));
}

})();
