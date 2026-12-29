/* Made by tools/one-phone-screens.js from public/games/tvderby.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvderby. Change it there. */
(() => {
  // Home Run Derby: sizes and helpers
  /*
   * TV: a ballpark seen from just behind home plate; the pitcher winds up, the ball comes in, the
   * batter swings, and on contact the camera chases the ball over the wall while the distance counts
   * up. Phones: the bat. Swing it like a bat when the ball reaches the plate (or tap the big button).
   * The server judges the timing on its own clock; this file only shows it.
   */
  const { esc } = L;
  const K = SwingKit;
  const TM = TimingKit;
  const { paint, clamp, colOf } = K;
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const FT = 0.3048,
    MOUND = 18.44,
    PLATE = [0, 0.82, 0.25],
    HAND = [0.35, 1.95, -17.7];
  const fenceFt = d => Math.round(405 - 75 * Math.pow(Math.min(1, Math.abs(d) / 45), 1.4));
  const mph = t => Math.round(40 + ((1350 - t) / 590) * 50);
  const dirV = d => [Math.sin((d * Math.PI) / 180), -Math.cos((d * Math.PI) / 180)];
  let W = null;

  addStyles(`
/* Home Run Derby: how the TV and the phones look */
html.ingame:has(.hdtv, .tntv, .bxtv) .tvtop,
html.ingame:has(.hdtv, .tntv, .bxtv) #host,
html.ingame:has(.hdtv, .tntv, .bxtv) #bubble {
  display: none !important;
}
html.ingame:has(.hdtv, .tntv, .bxtv) #stage {
  top: 0;
  padding: 0;
}
.hdtv {
  position: absolute;
  inset: 0;
  background: #7cc3f0;
  overflow: hidden;
  font-family: 'Lavi Text', ui-rounded, system-ui, sans-serif;
  color: #fff;
}
.hdtv canvas.hdcv {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.hdhud {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.hdload {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font:
    400 48px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #fff;
  text-shadow: 0 4px 0 rgba(0, 0, 0, 0.35);
}
.hdban {
  position: absolute;
  left: 0;
  top: 34px;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 12px 70px 12px 30px;
  background: linear-gradient(#2b2a4a, #171722);
  border-left: 14px solid var(--pc, #f2559a);
  box-shadow:
    inset 0 -5px 0 #f2559a,
    0 8px 18px rgba(0, 0, 0, 0.35);
  clip-path: polygon(0 0, 100% 0, calc(100% - 40px) 100%, 0 100%);
  animation: hdin 0.35s both;
}
.hdban .av {
  width: 78px;
  height: 78px;
  flex: none;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  box-shadow: 0 0 0 5px var(--pc, #fff);
  background: #fff;
}
.hdban .av > * {
  width: 100% !important;
  height: 100% !important;
}
.hdban b {
  font:
    400 46px 'Lavi Display',
    ui-rounded,
    sans-serif;
  display: block;
  line-height: 1;
}
.hdban span {
  font-size: 24px;
  font-weight: 600;
  opacity: 0.9;
}
.hdballs {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
.hdballs i {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  display: grid;
  place-items: center;
  font-style: normal;
  font-size: 15px;
  font-weight: 700;
}
.hdballs i.hr {
  background: radial-gradient(circle at 35% 30%, #fff, #ffe8a0 50%, #d9a400);
  box-shadow: 0 0 12px #f2559a;
  color: #5a3c00;
}
.hdballs i.out {
  background: rgba(255, 255, 255, 0.3);
  color: #171722;
}
.hdballs i.now {
  box-shadow: 0 0 0 3px #f2559a;
}
.hdboard {
  position: absolute;
  right: 26px;
  top: 30px;
  min-width: 320px;
  background: linear-gradient(#2b2a4a, #1b1a2c);
  border: 4px solid #f2559a;
  border-radius: 26px;
  padding: 12px 16px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
}
.hdboard h3 {
  margin: 0 0 6px;
  font:
    400 22px 'Lavi Display',
    ui-rounded,
    sans-serif;
  letter-spacing: 0.14em;
  color: #ffc1da;
  text-align: center;
}
.hdboard div {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 25px;
  font-weight: 700;
  margin: 4px 0;
}
.hdboard div.cur {
  background: var(--pc);
  box-shadow:
    0 0 0 3px #fff,
    0 0 22px var(--pc);
}
.hdboard .av {
  width: 42px !important;
  height: 42px !important;
  flex: none;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  box-shadow: 0 0 0 3px var(--pc, #fff);
  background: #fff;
}
.hdboard .av > * {
  width: 100% !important;
  height: 100% !important;
}
.hdboard div b {
  margin-left: auto;
  font:
    400 32px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #ffc1da;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.4);
}
.hdboard div.cur b {
  color: #fff;
}
.hdboard div small {
  font-size: 16px;
  opacity: 0.75;
  margin-left: 6px;
}
.hdprompt {
  position: absolute;
  left: 50%;
  bottom: 44px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 14px 36px 14px 20px;
  border-radius: 999px;
  background: #fff;
  color: #171722;
  border: 4px solid #f2559a;
  box-shadow:
    0 8px 0 #c2337a,
    0 14px 30px rgba(0, 0, 0, 0.35);
  font-size: 32px;
  font-weight: 700;
  white-space: nowrap;
}
.hdprompt .ph {
  width: 46px;
  height: 74px;
  border-radius: 12px;
  background: #171722;
  position: relative;
  flex: none;
  animation: hdbat 1.1s ease-in-out infinite;
  transform-origin: 50% 90%;
}
.hdprompt .ph:after {
  content: '';
  position: absolute;
  inset: 8px 6px 16px;
  border-radius: 5px;
  background: #ffc1da;
}
.hdprompt.go {
  background: #ffc1da;
  border-color: #fff;
}
.hdprompt .hdw {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.hdwbar {
  width: 340px;
  height: 14px;
  border-radius: 9px;
  background: #e4e6ef;
  overflow: hidden;
}
.hdwbar i {
  display: block;
  height: 100%;
  width: 0;
  border-radius: 9px;
  background: linear-gradient(90deg, #ffd447, #ff8a3d);
}
.hdhud .hdban:not(.in) {
  animation: none;
}
.hdgo {
  position: absolute;
  left: 50%;
  top: 30%;
  transform: translate(-50%, -50%);
  font:
    400 110px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #ffc1da;
  -webkit-text-stroke: 8px #171722;
  paint-order: stroke fill;
  animation: hdgo 0.55s ease-out both;
  pointer-events: none;
}
@keyframes hdgo {
  0% {
    transform: translate(-50%, -50%) scale(0.4);
    opacity: 0;
  }
  25% {
    transform: translate(-50%, -50%) scale(1.12);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0;
  }
}
.hdpitch {
  position: absolute;
  left: 50%;
  top: 150px;
  transform: translateX(-50%);
  padding: 8px 26px;
  border-radius: 999px;
  background: rgba(23, 23, 34, 0.78);
  font-size: 28px;
  font-weight: 700;
  white-space: nowrap;
  animation: hdfade 0.3s both;
}
.hdpitch b {
  color: #ffc1da;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  margin-left: 8px;
}
.hdpop {
  position: absolute;
  left: 50%;
  top: 38%;
  transform: translate(-50%, -50%);
  text-align: center;
  white-space: nowrap;
  animation: hdpop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
.hdpop b {
  display: block;
  font:
    400 150px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #ffc1da;
  -webkit-text-stroke: 9px #171722;
  paint-order: stroke fill;
  text-shadow: 0 10px 0 rgba(0, 0, 0, 0.35);
  line-height: 1;
}
.hdpop span {
  display: inline-block;
  margin-top: 10px;
  font:
    400 54px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #fff;
  -webkit-text-stroke: 6px #171722;
  paint-order: stroke fill;
}
.hdpop.hr b {
  color: #ff5fa2;
  font-size: 180px;
}
.hdpop.miss b {
  color: #fff;
  font-size: 120px;
}
.hdpop.foul b {
  color: #dfe6ff;
  font-size: 120px;
}
.hdperf {
  position: absolute;
  left: 50%;
  top: 22%;
  transform: translateX(-50%);
  font:
    400 64px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #fff;
  -webkit-text-stroke: 6px #c79a00;
  paint-order: stroke fill;
  animation:
    hdpop 0.4s both,
    hdgone 0.35s 1.15s forwards;
}
@keyframes hdgone {
  to {
    opacity: 0;
    transform: translateX(-50%) translateY(-40px);
  }
}
.hddist {
  position: absolute;
  left: 50%;
  bottom: 48px;
  transform: translateX(-50%);
  padding: 10px 40px;
  border-radius: 24px;
  background: linear-gradient(#2b2a4a, #171722);
  border: 4px solid #f2559a;
  font:
    400 68px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #ffc1da;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
}
.hddist small {
  font-size: 34px;
  color: #fff;
  margin-left: 8px;
}
.hdtally {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 30px 50px;
  border-radius: 34px;
  background: linear-gradient(#2b2a4a, #171722);
  border: 5px solid #f2559a;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.5);
  animation: hdup 0.4s both;
}
.hdtally h2 {
  margin: 0;
  font:
    400 64px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #ffc1da;
}
.hdtally .row {
  display: flex;
  gap: 10px;
}
.hdtally .row i {
  width: 58px;
  height: 58px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  font-style: normal;
  font-size: 18px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.12);
}
.hdtally .row i.hr {
  background: #ffc1da;
  color: #171722;
  font-size: 22px;
}
.hdtally p {
  margin: 0;
  font-size: 30px;
  font-weight: 600;
}
.hdtally .fig {
  width: 150px;
  height: 200px;
}
.hdsetup {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 34px 70px;
  border-radius: 40px;
  background: linear-gradient(#2b2a4a, #171722);
  border: 6px solid #f2559a;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.5);
  animation: hdup 0.45s both;
}
.hdsetup h1 {
  font:
    400 100px 'Lavi Display',
    ui-rounded,
    sans-serif;
  margin: 0;
  color: #ffc1da;
  text-shadow: 0 6px 0 rgba(0, 0, 0, 0.45);
}
.hdsetup p {
  font-size: 30px;
  font-weight: 600;
  margin: 0;
  text-align: center;
  max-width: 1000px;
}
.hdsetup .ppl {
  display: flex;
  gap: 16px;
}
.hdsetup .ppl .fig {
  width: 110px;
  height: 150px;
}
.hdsetup .ppl div {
  text-align: center;
  font-weight: 700;
  font-size: 22px;
}
.hdsetup .pill {
  padding: 8px 24px;
  border-radius: 999px;
  background: #ffc1da;
  color: #171722;
  font-weight: 700;
  font-size: 26px;
}
.hdup {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 26px 60px;
  border-radius: 34px;
  background: linear-gradient(#2b2a4a, #171722);
  border: 5px solid #f2559a;
  animation: hdup 0.4s both;
}
.hdup .fig {
  width: 170px;
  height: 230px;
}
.hdup b {
  font:
    400 66px 'Lavi Display',
    ui-rounded,
    sans-serif;
}
.hdup span {
  font-size: 28px;
  font-weight: 600;
  opacity: 0.9;
}
@keyframes hdin {
  from {
    transform: translateX(-110%);
  }
}
@keyframes hdup {
  from {
    transform: translate(-50%, -40%);
    opacity: 0;
  }
}
@keyframes hdfade {
  from {
    opacity: 0;
  }
}
@keyframes hdpop {
  from {
    transform: translate(-50%, -50%) scale(0.3);
    opacity: 0;
  }
}
@keyframes hdbat {
  0%,
  100% {
    transform: rotate(-40deg);
  }
  50% {
    transform: rotate(50deg);
  }
}

.hdc {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  user-select: none;
  -webkit-user-select: none;
}
.hdhd {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.hdhd b {
  font-size: 24px;
  font-weight: 900;
}
.hdhd span {
  font-size: 15px;
  font-weight: 800;
  opacity: 0.7;
}
.hdc .skpad {
  --sk1: #3a8a3a;
  --sk2: #246b26;
  --sk3: #164a18;
  flex: 1;
  min-height: 220px;
}
.hdc .skpad b {
  font-size: 44px;
}
.hdres {
  font-size: 20px;
  font-weight: 900;
  text-align: center;
  min-height: 28px;
}
/* the phone shows the plate: the pitch comes at you, the bat loads and swings */
.hdview {
  display: none;
}
html.ph:not(.tv3d) .hdc .skpad {
  padding: 0;
  overflow: hidden;
  display: block;
  position: relative;
  background: #6fbf57 !important;
}
html.ph:not(.tv3d) .hdview {
  display: block;
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}
.hdview svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.hdview .bl {
  position: absolute;
  left: 50%;
  top: 64%;
  width: 74px;
  height: 74px;
  margin: -37px;
  border-radius: 50%;
  opacity: 0;
  background: radial-gradient(circle at 34% 28%, #fff 0 40%, #e3e6ee 78%, #c3c8d6);
  box-shadow: 0 6px 14px rgba(20, 40, 20, 0.35);
}
.hdview .bl svg {
  overflow: visible;
}
.hdview .bt {
  position: absolute;
  right: 16%;
  top: 36%;
  width: 42px;
  height: 230px;
  transform-origin: 50% 92%;
  transform: rotate(14deg);
  transition: transform 0.22s cubic-bezier(0.3, 1.3, 0.5, 1);
}
.skpad.ld .hdview .bt {
  transform: rotate(46deg) translateY(-6px);
}
.hdcap {
  position: relative;
}
html.ph:not(.tv3d) .hdcap {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 16px 16px 18px;
  background: linear-gradient(#f2559a, #c2337a);
  border-top: 4px solid #fff;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
}
html.ph:not(.tv3d) .skpad:is(.dn, .ld) .hdcap {
  background: linear-gradient(#c2337a, #a82868);
}
html.ph:not(.tv3d) .hdcap b {
  font-size: 38px !important;
  line-height: 1.05;
}
html.ph:not(.tv3d) .hdcap span {
  font-size: 15px !important;
  line-height: 1.25;
}
.hdsign {
  position: absolute;
  left: 50%;
  top: 27%;
  transform: translate(-50%, -50%);
  display: grid;
  gap: 2px;
  justify-items: center;
  white-space: nowrap;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
}
.hdsign:empty {
  display: none;
}
html.ph:root body .skpad .hdsign em {
  font-style: normal;
  font-size: min(50px, 12.5vw);
  line-height: 1;
  padding: 8px 20px 10px;
  border-radius: 20px;
  background: #2a2d3a;
  box-shadow: 0 5px 0 rgba(0, 0, 0, 0.25);
}
html.ph:root body .skpad .hdsign.hr em {
  background: #f2559a;
  box-shadow: 0 5px 0 #a81f5c;
}
html.ph:root body .skpad .hdsign u {
  text-decoration: none;
  font-size: 20px;
  padding: 3px 14px;
  border-radius: 99px;
  background: #fff;
  color: #2a2d3a !important;
}
.hdhd .hdballs {
  margin: 0;
  gap: 5px;
  flex-wrap: wrap;
  justify-content: center;
  flex: 1;
  padding: 0 8px;
}
.hdhd .hdballs i {
  width: 20px;
  height: 20px;
  font-size: 10px;
  font-weight: 900;
  background: #fff;
  color: #2a2d3a;
  box-shadow: inset 0 0 0 2px #f7b6d2;
}
.hdhd .hdballs i.hr {
  background: #f2559a;
  color: #fff;
  box-shadow: none;
}
.hdhd .hdballs i.now {
  box-shadow: inset 0 0 0 3px #f2559a;
}
@media (max-width: 380px) {
  .hdhd .hdballs {
    gap: 3px;
    padding: 0 4px;
  }
  .hdhd .hdballs i {
    width: 17px;
    height: 17px;
    font-size: 9px;
  }
}
@media (max-height: 560px) {
  .hdview {
    display: none !important;
  }
}
.hdopt {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin: 10px 0;
}
.hdopt button {
  flex: 1;
  max-width: 110px;
  padding: 12px 0;
  border-radius: 14px;
  border: 0;
  font-size: 18px;
  font-weight: 900;
  background: #e9eef7;
  color: #1b2a4a;
}
.hdopt button.on {
  background: #ffc1da;
  color: #171722;
  box-shadow: 0 0 0 3px #171722;
}
.hdlist {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  max-width: 340px;
  margin-top: 8px;
}
.hdlist div {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 17px;
}
.hdlist div b {
  margin-left: auto;
}
.hdlist .av {
  width: 30px;
  height: 30px;
}
`);
  // real little fans instead of coloured dots
  function littleFans(crowd) {
    if (window.finishLook) {
      /* real little fans instead of coloured dots */
      const cv = document.createElement('canvas');
      cv.width = 2048;
      cv.height = 512;
      const x = cv.getContext('2d'),
        P = a => a[(Math.random() * a.length) | 0];
      const sh = ['#ff5fa2', '#3dc6f0', '#ffd84a', '#7bd34d', '#ffffff', '#ff8a3d', '#a46cff', '#e84a4a'],
        sk = ['#f6d2b8', '#e8b48f', '#c98a62', '#8d5a3b'],
        hr = ['#2b1a12', '#5a3418', '#a0642a', '#e2c07a', '#1a1a1a'],
        W = 2048 / 40;
      for (let r = 0; r < 8; r++) {
        const y = r * 64;
        x.fillStyle = '#35508c';
        x.fillRect(0, y, 2048, 64);
        x.fillStyle = '#5b78b8';
        x.fillRect(0, y + 54, 2048, 10);
        for (let i = 0; i < 40; i++) {
          const X = (i + 0.5) * W,
            up = Math.random() * 5;
          x.fillStyle = '#2a4279';
          x.fillRect(X - 19, y + 30, 38, 24);
          if (Math.random() < 0.1) continue;
          const c = P(sh);
          x.fillStyle = c;
          x.beginPath();
          x.roundRect(X - 15, y + 30 - up, 30, 34, 9);
          x.fill();
          if (Math.random() < 0.14) {
            x.strokeStyle = c;
            x.lineWidth = 7;
            x.lineCap = 'round';
            x.beginPath();
            x.moveTo(X + 12, y + 36 - up);
            x.lineTo(X + 19, y + 14 - up);
            x.stroke();
          }
          x.fillStyle = P(sk);
          x.beginPath();
          x.arc(X, y + 20 - up, 11.5, 0, 7);
          x.fill();
          x.fillStyle = Math.random() < 0.25 ? P(sh) : P(hr);
          x.beginPath();
          x.arc(X, y + 17 - up, 12, Math.PI, 0);
          x.fill();
        }
      }
      crowd.image = cv;
      crowd.needsUpdate = true;
    }
  }
  // low stands down both lines
  function lowStands(T, C, scene, padM) {
    /* low ballpark grandstands down both lines */
    const row = C(
      T,
      256,
      64,
      (x, w, h) => {
        x.fillStyle = '#2d5fb8';
        x.fillRect(0, 0, w, h);
        x.fillStyle = '#244f9c';
        x.fillRect(0, h * 0.72, w, h * 0.28);
        const cols = [
            '#ff5fa2',
            '#3dc6f0',
            '#ffd84a',
            '#7bd34d',
            '#ffffff',
            '#ff8a3d',
            '#a46cff',
            '#e8c39e',
            '#8a5a3a',
            '#e84a4a',
          ],
          skin = ['#f2d0b0', '#e0b48c', '#b07a52', '#7a4e32'];
        for (let i = 0; i < 8; i++) {
          if (Math.random() < 0.18) continue;
          const X = i * 32 + 16 + (Math.random() - 0.5) * 6;
          x.fillStyle = cols[(Math.random() * cols.length) | 0];
          x.beginPath();
          x.roundRect ? x.roundRect(X - 9, 26, 18, 26, 6) : x.rect(X - 9, 26, 18, 26);
          x.fill();
          x.fillStyle = skin[(Math.random() * skin.length) | 0];
          x.beginPath();
          x.arc(X, 18, 8, 0, 7);
          x.fill();
        }
      },
      true,
    );
    row.wrapS = T.RepeatWrapping;
    row.anisotropy = 4;
    const rowM = new T.MeshLambertMaterial({ map: row }),
      stepM = new T.MeshLambertMaterial({ color: '#c9ccd6' }),
      lowM = new T.MeshLambertMaterial({ color: '#1f5a3a' }),
      backM = new T.MeshLambertMaterial({ color: '#8f97a8' });
    const uvx = (g, k) => {
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * k);
      uv.needsUpdate = true;
      return g;
    };
    const rOut = a => fenceFt(Math.min(45, Math.abs(a))) * FT;
    const rIn = a => {
      const t = Math.min(1, (Math.abs(a) - 47) / 70),
        e = t * t * (3 - 2 * t);
      return rOut(47) * (1 - e) + 26 * e;
    };
    const ROWS = 6,
      DEP = 1.6,
      RISE = 0.75;
    for (const sg of [-1, 1])
      for (let i = 0; i < 30; i++) {
        const b0 = sg * (47 + (70 * i) / 30),
          b1 = sg * (47 + (70 * (i + 1)) / 30),
          bm = (b0 + b1) / 2,
          q0 = dirV(b0).map(v => v * rIn(b0)),
          q1 = dirV(b1).map(v => v * rIn(b1));
        const len = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) + 0.06,
          ang = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]),
          d = dirV(bm);
        const put = (geo, mat, out, y) => {
          const m = new T.Mesh(geo, mat);
          m.position.set((q0[0] + q1[0]) / 2 + d[0] * out, y, (q0[1] + q1[1]) / 2 + d[1] * out);
          m.rotation.y = -ang;
          scene.add(m);
          return m;
        };
        put(new T.BoxGeometry(len, 1.2, 0.3), lowM, 0, 0.6);
        put(new T.BoxGeometry(len, 0.15, 0.35), padM, 0, 1.25);
        for (let k = 0; k < ROWS; k++) {
          const y = 0.9 + k * RISE;
          put(new T.BoxGeometry(len, RISE, DEP), stepM, 1 + k * DEP, y - RISE / 2 + 0.02);
          put(uvx(new T.PlaneGeometry(len, 1.0), len / 7), rowM, 1 + k * DEP + 0.15, y + 0.45).rotation.y += 0;
        }
        put(new T.BoxGeometry(len, 2.2, 0.4), backM, 1 + ROWS * DEP + 0.1, 0.9 + ROWS * RISE + 0.2);
      }
    for (const a of [-58, -95, 58, 95]) {
      const d = dirV(a),
        r = rIn(a) + 14,
        h = 26;
      const pole = new T.Mesh(new T.CylinderGeometry(0.35, 0.5, h, 10), stepM);
      pole.position.set(d[0] * r, h / 2, d[1] * r);
      scene.add(pole);
      const bank = new T.Mesh(new T.BoxGeometry(6, 2.6, 0.6), new T.MeshBasicMaterial({ color: '#fffbe6' }));
      bank.position.set(d[0] * r, h + 1.3, d[1] * r);
      bank.lookAt(0, h, 0);
      scene.add(bank);
    }
  }
  // Home Run Derby: builds the ball park
  /* the ballpark */
  /* built in small steps, so the phone never stands still */
  async function build(el, T) {
    const turn = K.inTurns();
    const cv = el.querySelector('canvas.hdcv'),
      C = K.canvasTex;
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.05;
    const scene = Object.assign(new T.Scene(), { __aw: 1 });
    scene.background = C(T, 4, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#3d8fe0');
      g.addColorStop(0.55, '#8fd0ff');
      g.addColorStop(1, '#e8f6ff');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
    });
    scene.fog = new T.Fog('#cfeaff', 120, 260);
    const SCN1 = window.SceneryPainter ? SceneryPainter : null;
    await turn();
    if (SCN1) {
      SCN1.sky(T, scene, { r: 520, seed: 9, clouds: 11, hills: 0, turn: 0.2 });
      scene.fog.near = 260;
      scene.fog.far = 900;
    }
    const cam = new T.PerspectiveCamera(50, 16 / 9, 0.05, 600);
    scene.add(new T.HemisphereLight('#ffffff', '#4a7a3a', 1.5));
    const sun = new T.DirectionalLight('#fff4dc', 1.7);
    sun.position.set(-30, 60, 40);
    scene.add(sun);
    await turn();
    try {
      window.finishLook &&
        finishLook(T, R, scene, {
          ds: 1.4,
          env: 0.12,
          hm: 0.95,
          cast: 1,
          maxR: 9,
          sun: { light: sun, w: 26, h: 26, at: [0, 0, -14], dist: 70, deep: 60, nb: 0.05 },
        });
    } catch (e) {
      console.warn('gfin', e);
    }
    await turn();
    // grass with mowing stripes, the dirt infield, mound and lines
    const grass = C(
      T,
      512,
      512,
      (x, w, h) => {
        for (let i = 0; i < 16; i++) {
          x.fillStyle = i % 2 ? '#4aa44a' : '#57b455';
          x.fillRect(0, (i * h) / 16, w, h / 16);
        }
        x.globalAlpha = 0.08;
        for (let i = 0; i < 4000; i++) {
          x.fillStyle = Math.random() < 0.5 ? '#1d5a1d' : '#bdf0a0';
          x.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        }
        x.globalAlpha = 1;
      },
      true,
    );
    grass.repeat.set(6, 6);
    const ground = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshLambertMaterial({ map: grass }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, -150);
    scene.add(ground);
    const dirtM = new T.MeshLambertMaterial({ color: '#c8925a' });
    if (SCN1) {
      dirtM.color.set('#ffffff');
      dirtM.map = C(
        T,
        512,
        512,
        (x, w, h) => {
          x.fillStyle = '#c58d55';
          x.fillRect(0, 0, w, h);
          const q = SCN1.rng(4);
          for (let i = 0; i < 90; i++) {
            const a = q() * w,
              b = q() * h,
              r = 20 + q() * 50,
              g = x.createRadialGradient(a, b, 0, a, b, r),
              k = q() < 0.5 ? '176,118,66' : '222,172,116';
            g.addColorStop(0, `rgba(${k},.28)`);
            g.addColorStop(1, `rgba(${k},0)`);
            x.fillStyle = g;
            x.fillRect(a - r, b - r, r * 2, r * 2);
          }
          SCN1.grain(x, w, h, 5200, ['rgba(120,74,36,.35)', 'rgba(244,206,156,.4)', 'rgba(150,96,50,.3)']);
        },
        true,
      );
    }
    const diamond = new T.Mesh(new T.PlaneGeometry(29, 29), dirtM);
    diamond.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
    diamond.position.set(0, 0.01, -20.4);
    scene.add(diamond);
    const inner = new T.Mesh(new T.PlaneGeometry(23.5, 23.5), new T.MeshLambertMaterial({ map: grass }));
    inner.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
    inner.position.set(0, 0.02, -19.4);
    scene.add(inner);
    const circ = (r, z, y) => {
      const m = new T.Mesh(new T.CircleGeometry(r, 40), dirtM);
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, y || 0.03, z);
      scene.add(m);
      return m;
    };
    circ(4.2, 0, 0.03);
    const mound = new T.Mesh(new T.CylinderGeometry(2.4, 2.8, 0.25, 32), dirtM);
    mound.position.set(0, 0.12, -MOUND);
    scene.add(mound);
    const rubber = new T.Mesh(new T.BoxGeometry(0.6, 0.03, 0.15), new T.MeshLambertMaterial({ color: '#fff' }));
    rubber.position.set(0, 0.26, -MOUND);
    scene.add(rubber);
    const plateG = new T.Shape(
      [
        [-0.22, 0],
        [0.22, 0],
        [0.22, 0.22],
        [0, 0.43],
        [-0.22, 0.22],
      ].map(p => new T.Vector2(p[0], p[1])),
    );
    const plate = new T.Mesh(new T.ShapeGeometry(plateG), new T.MeshLambertMaterial({ color: '#fff' }));
    plate.rotation.x = -Math.PI / 2;
    plate.position.set(0, 0.04, 0.43);
    scene.add(plate);
    const lineM = new T.MeshBasicMaterial({ color: '#ffffff' });
    for (const s of [-1, 1]) {
      const len = fenceFt(45) * FT;
      const l = new T.Mesh(new T.PlaneGeometry(0.12, len), lineM);
      l.rotation.set(-Math.PI / 2, 0, (-s * Math.PI) / 4);
      l.position.set(((s * len) / 2) * Math.SQRT1_2, 0.04, (-len / 2) * Math.SQRT1_2);
      scene.add(l);
      const box = new T.Mesh(
        new T.PlaneGeometry(1.2, 1.8),
        new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0 }),
      );
      scene.add(box);
    }
    if (SCN1)
      for (const s of [-1, 1])
        for (const [w, h, x, z] of [
          [1.28, 0.08, 0, -0.9],
          [1.28, 0.08, 0, 0.9],
          [0.08, 1.8, -0.6, 0],
          [0.08, 1.8, 0.6, 0],
        ]) {
          const c = new T.Mesh(new T.PlaneGeometry(w, h), lineM);
          c.rotation.x = -Math.PI / 2;
          c.position.set(s * 0.95 + x, 0.045, 0.3 + z);
          scene.add(c);
        } // chalked, not a hair line
    for (const s of SCN1 ? [] : [-1, 1]) {
      const bx = new T.LineSegments(
        new T.EdgesGeometry(new T.PlaneGeometry(1.2, 1.8)),
        new T.LineBasicMaterial({ color: '#ffffff' }),
      );
      bx.rotation.x = -Math.PI / 2;
      bx.position.set(s * 0.95, 0.045, 0.3);
      scene.add(bx);
    }
    await turn();
    // bases
    for (const p of [
      [19.4, -19.4],
      [0, -38.8],
      [-19.4, -19.4],
    ]) {
      const b = new T.Mesh(new T.BoxGeometry(0.38, 0.08, 0.38), new T.MeshLambertMaterial({ color: '#fff' }));
      b.position.set(p[0], 0.05, p[1]);
      b.rotation.y = Math.PI / 4;
      scene.add(b);
    }
    await turn();
    // outfield wall, warning track and the stands, following the real fence distances
    const wallM = new T.MeshLambertMaterial({ color: '#1f5a3a' }),
      padM = new T.MeshLambertMaterial({ color: '#FFD447' }),
      trackM = new T.MeshLambertMaterial({ color: '#b5814f' });
    const crowd = C(
      T,
      512,
      128,
      (x, w, h) => {
        x.fillStyle = '#2b3550';
        x.fillRect(0, 0, w, h);
        const cols = [
          '#ff5fa2',
          '#3dc6f0',
          '#ffd84a',
          '#7bd34d',
          '#ffffff',
          '#ff8a3d',
          '#a46cff',
          '#e8c39e',
          '#8a5a3a',
        ];
        for (let r = 0; r < 8; r++)
          for (let i = 0; i < 64; i++) {
            x.fillStyle = cols[(Math.random() * cols.length) | 0];
            const X = i * 8 + 2 + Math.random() * 2,
              Y = r * 16 + 4;
            x.beginPath();
            x.arc(X, Y + 3, 3, 0, 7);
            x.fill();
            x.fillRect(X - 3, Y + 6, 6, 6);
          }
      },
      true,
    );
    littleFans(crowd);
    crowd.repeat.set(window.finishLook ? 0.2 : 2, window.finishLook ? 0.25 : 1);
    crowd.anisotropy = 4;
    await turn();
    const standM = new T.MeshLambertMaterial({ map: crowd }),
      roofM = new T.MeshLambertMaterial({ color: '#e9eef7' });
    const N = 36,
      A0 = -50,
      A1 = 50;
    for (let i = 0; i < N; i++) {
      const a0 = A0 + ((A1 - A0) * i) / N,
        a1 = A0 + ((A1 - A0) * (i + 1)) / N,
        am = (a0 + a1) / 2;
      const r0 = fenceFt(Math.min(45, Math.abs(a0))) * FT,
        r1 = fenceFt(Math.min(45, Math.abs(a1))) * FT;
      const p0 = dirV(a0).map(v => v * r0),
        p1 = dirV(a1).map(v => v * r1),
        len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.05,
        ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      const seg = (geo, mat, out, y) => {
        const m = new T.Mesh(geo, mat);
        const d = dirV(am);
        m.position.set((p0[0] + p1[0]) / 2 + d[0] * out, y, (p0[1] + p1[1]) / 2 + d[1] * out);
        m.rotation.y = -ang;
        scene.add(m);
        return m;
      };
      seg(new T.BoxGeometry(len, 3, 0.5), wallM, 0, 1.5);
      seg(new T.BoxGeometry(len, 0.25, 0.55), padM, 0, 3.1);
      {
        const tk = seg(new T.PlaneGeometry(len + 0.3, 4.5), trackM, -2.4, 0.06);
        tk.rotation.order = 'YXZ';
        tk.rotation.x = -Math.PI / 2;
      } // flat on the wall
      for (let k = 0; k < 4; k++) {
        const s = seg(new T.BoxGeometry(len, 2.6, 3.2), standM, 3 + k * 3.2, 3.4 + k * 2.6);
        s.rotation.x = 0;
        if (window.finishLook) {
          const uv = s.geometry.attributes.uv;
          for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getX(q) + i, uv.getY(q) + ((i * 3 + k) % 4));
        }
      }
      seg(new T.BoxGeometry(len, 0.5, 6), roofM, 9.5, 15.5);
    }
    await turn();
    lowStands(T, C, scene, padM);
    if (SCN1) {
      const Q = SCN1.rng(6),
        tr = [];
      for (const s of [-1, 1])
        for (let i = 0; i < 34; i++) {
          const b = s * (50 + i * 2.1),
            d = dirV(b),
            t = Math.min(1, (Math.abs(b) - 47) / 70),
            e = t * t * (3 - 2 * t),
            r = fenceFt(45) * FT * (1 - e) + 26 * e + 17 + Q() * 16;
          tr.push({ x: d[0] * r, z: d[1] * r, h: 11 + Q() * 7, k: i % 4 === 1 ? 2 : i % 7 === 3 ? 1 : 0 });
        }
      await turn();
      SCN1.trees(T, scene, tr, { near: 1 }).forEach(m => {
        m.castShadow = false;
      });
    }
    await turn();
    // a big scoreboard in centre field
    const sbc = document.createElement('canvas');
    sbc.width = 512;
    sbc.height = 256;
    const sbt = new T.CanvasTexture(sbc);
    sbt.colorSpace = T.SRGBColorSpace;
    const sb = new T.Mesh(new T.PlaneGeometry(26, 13), new T.MeshBasicMaterial({ map: sbt, toneMapped: false }));
    sb.position.set(0, 24, -fenceFt(0) * FT - 18);
    scene.add(sb);
    const sbp = new T.Mesh(new T.BoxGeometry(27.5, 14.5, 1), new T.MeshLambertMaterial({ color: '#171722' }));
    sbp.position.set(0, 24, -fenceFt(0) * FT - 18.6);
    scene.add(sbp);
    // backstop behind home
    // bat (a pivot at the batter's hands) and the ball with its shadow
    const bat = new T.Group(),
      bm = new T.Mesh(
        new T.CylinderGeometry(0.045, 0.022, 0.9, 14),
        new T.MeshStandardMaterial({ color: '#c98b4f', roughness: 0.5 }),
      );
    bm.position.y = 0.45;
    bat.add(bm);
    const knob = new T.Mesh(new T.SphereGeometry(0.03, 10, 8), bm.material);
    bat.add(knob);
    bat.rotation.order = 'YXZ';
    bat.position.set(-0.66, 1.15, 0.32);
    scene.add(bat);
    const ball = new T.Mesh(
      new T.SphereGeometry(0.1, 20, 14),
      new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, emissive: '#555555' }),
    );
    ball.visible = false;
    scene.add(ball);
    const bsh = new T.Mesh(
      new T.CircleGeometry(0.09, 16),
      new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.3, depthWrite: false }),
    );
    bsh.rotation.x = -Math.PI / 2;
    bsh.visible = false;
    scene.add(bsh);
    const ring = new T.Mesh(
      new T.RingGeometry(1.2, 1.6, 40),
      new T.MeshBasicMaterial({
        color: '#FFD447',
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.visible = false;
    scene.add(ring);
    const trail = K.ribbon(T, scene, { width: 0.16, points: 34, ref: 26 }),
      sparks = K.fireworks(T, scene);
    await turn();
    if (!el.isConnected) return R.dispose(); // the game was closed meanwhile
    W = {
      T,
      R,
      scene,
      cam,
      el,
      cv,
      bat,
      ball,
      bsh,
      ring,
      trail,
      sparks,
      sbc,
      sbt,
      seenK: 0,
      fly: null,
      swingT: 0,
      camP: new T.Vector3(0.55, 2.3, 6.2),
      camL: new T.Vector3(0, 1.1, -18),
      camT: null,
    };
    W.F = K.figs(W);
    W.raf = requestAnimationFrame(loop);
    return W;
  }

  // Home Run Derby: the sign in the park
  function drawSB(S) {
    const p = S.pub,
      x = W.sbc.getContext('2d'),
      w = W.sbc.width,
      h = W.sbc.height;
    x.fillStyle = '#0d1020';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#FFD447';
    x.font = '700 34px Fredoka, ui-rounded, system-ui, sans-serif';
    x.textAlign = 'center';
    x.fillText('HOME RUN DERBY', w / 2, 46);
    const list = p.P.slice(0, 6);
    list.forEach((s, i) => {
      const y = 92 + i * 27;
      x.textAlign = 'left';
      x.fillStyle = s === p.P[p.cur] ? '#FFD447' : '#ffffff';
      x.font = '700 24px Fredoka, ui-rounded, system-ui, sans-serif';
      x.fillText(
        String((S.names || {})[s] || s)
          .slice(0, 14)
          .toUpperCase(),
        40,
        y,
      );
      x.textAlign = 'right';
      x.fillText(String(p.hr[s] || 0), w - 40, y);
    });
    W.sbt.needsUpdate = true;
  }
  /* where the pitch is at time t (ms on the server clock) */
  function pitchPos(pt, t) {
    const k = clamp((t - pt.rel) / pt.t, 0, 1.25),
      e = k;
    const x =
      HAND[0] +
      (PLATE[0] + pt.x - HAND[0]) * e +
      Math.sin(Math.min(1, k) * Math.PI) * pt.curve * 0.55 * (k < 1 ? 1 : 0) +
      (k > 1 ? pt.x * (k - 1) : 0);
    const y =
      HAND[1] +
      (PLATE[1] - HAND[1]) * e +
      Math.sin(Math.min(1, k) * Math.PI) * 0.45 -
      pt.drop * 0.5 * k * k +
      0.3 * pt.drop;
    const z = HAND[2] + (PLATE[2] - HAND[2]) * e;
    return [x, y, z];
  }

  // Home Run Derby: how the batter and the pitcher move
  /* the hit: from the plate out to where it lands (and a bit of bounce and roll) */
  // real swing clips
  const HDSW = [
    {
      name: 'batload',
      sec: 0.7,
      tr: [
        [
          'hips.quaternion',
          4,
          [
            0.0255, -0.7747, 0.0651, 0.6285, 0.0233, -0.7833, 0.0655, 0.6177, 0.0218, -0.7918, 0.0659, 0.6068, 0.0212,
            -0.8001, 0.066, 0.5959, 0.0213, -0.8082, 0.0659, 0.5849, 0.022, -0.8162, 0.0657, 0.5736, 0.0234, -0.8242,
            0.0653, 0.562, 0.0249, -0.8322, 0.065, 0.55, 0.0263, -0.8403, 0.065, 0.5376, 0.0276, -0.8481, 0.0656,
            0.5251, 0.0289, -0.8552, 0.0669, 0.5132, 0.0302, -0.8612, 0.0691, 0.5027, -0.0319, 0.8659, -0.0722, -0.4939,
            -0.0344, 0.8692, -0.0759, -0.4874, -0.0378, 0.8706, -0.0803, -0.4839, -0.0417, 0.87, -0.0854, -0.4839,
            -0.0457, 0.867, -0.0912, -0.4877, -0.0494, 0.8618, -0.0975, -0.4953, 0.053, -0.8542, 0.104, 0.5067, 0.0572,
            -0.8434, 0.1104, 0.5226, 0.0629, -0.8285, 0.1163, 0.5442, 0.069, -0.8074, 0.1212, 0.5733,
          ],
        ],
        [
          'spine.quaternion',
          4,
          [
            -0.0146, -0.0188, -0.0087, 0.9997, -0.014, -0.0183, -0.0105, 0.9997, -0.0135, -0.0171, -0.0122, 0.9997,
            -0.013, -0.0155, -0.0133, 0.9997, -0.0125, -0.0142, -0.014, 0.9997, -0.0119, -0.0137, -0.0144, 0.9997,
            -0.0112, -0.014, -0.015, 0.9997, -0.0103, -0.0149, -0.0164, 0.9997, -0.0094, -0.0162, -0.0189, 0.9996,
            -0.0085, -0.0179, -0.0222, 0.9996, 0.0078, 0.0202, 0.0256, -0.9994, 0.0071, 0.0232, 0.0288, -0.9993,
            -0.0064, -0.027, -0.0316, 0.9991, -0.0058, -0.0316, -0.0338, 0.9989, -0.0052, -0.0371, -0.0353, 0.9987,
            -0.005, -0.0437, -0.0361, 0.9984, -0.0051, -0.0508, -0.0367, 0.998, -0.0053, -0.0578, -0.037, 0.9976,
            0.0054, 0.064, 0.0369, -0.9973, 0.0054, 0.0682, 0.036, -0.997, 0.0056, 0.0697, 0.0334, -0.997, -0.0067,
            -0.0685, -0.0287, 0.9972,
          ],
        ],
        [
          'chest.quaternion',
          4,
          [
            0.1336, -0.0314, -0.0294, 0.9901, 0.1354, -0.0301, -0.0303, 0.9899, 0.1369, -0.0277, -0.0314, 0.9897,
            0.1385, -0.0247, -0.0327, 0.9895, 0.14, -0.0222, -0.0339, 0.9893, 0.1414, -0.0213, -0.035, 0.9891, 0.143,
            -0.022, -0.0365, 0.9888, 0.1448, -0.0235, -0.0388, 0.9884, -0.1469, 0.0253, 0.0423, -0.9879, -0.1489,
            0.0276, 0.0469, -0.9874, 0.1507, -0.0307, -0.0521, 0.9867, 0.1524, -0.0349, -0.057, 0.9861, 0.1541, -0.0403,
            -0.0611, 0.9853, 0.1559, -0.047, -0.0642, 0.9846, 0.1576, -0.0554, -0.0663, 0.9837, 0.1587, -0.0656,
            -0.0676, 0.9828, 0.1592, -0.0769, -0.0684, 0.9819, 0.1592, -0.0884, -0.0683, 0.9809, 0.1591, -0.0988,
            -0.0664, 0.9801, 0.1588, -0.1065, -0.062, 0.9796, 0.1578, -0.1101, -0.0541, 0.9798, -0.1549, 0.1098, 0.0417,
            -0.9809,
          ],
        ],
        [
          'neck.quaternion',
          4,
          [
            0.247, 0.1219, -0.1007, 0.956, 0.2552, 0.1222, -0.1023, 0.9537, 0.262, 0.122, -0.1014, 0.9519, 0.2674,
            0.1215, -0.0992, 0.9507, 0.2714, 0.1214, -0.0972, 0.9498, 0.2744, 0.1219, -0.0961, 0.949, 0.2765, 0.1228,
            -0.0957, 0.9483, 0.2772, 0.124, -0.0949, 0.948, -0.2758, -0.1252, 0.0936, -0.9484, -0.2721, -0.1266, 0.0922,
            -0.9494, -0.2673, -0.1279, 0.0912, -0.9507, -0.2624, -0.1292, 0.0909, -0.9519, -0.2577, -0.1305, 0.0915,
            -0.953, -0.253, -0.1316, 0.0928, -0.954, -0.2483, -0.1325, 0.0938, -0.955, 0.2442, 0.1331, -0.0932, 0.956,
            0.2417, 0.1332, -0.0906, 0.9569, 0.2415, 0.133, -0.0871, 0.9573, 0.2443, 0.1323, -0.0829, 0.9571, 0.2504,
            0.1303, -0.0762, 0.9563, 0.259, 0.1262, -0.0646, 0.9554, 0.2685, 0.12, -0.0488, 0.9545,
          ],
        ],
        [
          'head.quaternion',
          4,
          [
            -0.1616, 0.5041, -0.0461, 0.8471, -0.1678, 0.5014, -0.0489, 0.8474, -0.1735, 0.4988, -0.0517, 0.8476,
            -0.1785, 0.4964, -0.0549, 0.8478, -0.1828, 0.4951, -0.0586, 0.8473, -0.1868, 0.4959, -0.0633, 0.8457,
            -0.1908, 0.4988, -0.0687, 0.8427, -0.1944, 0.5033, -0.0741, 0.8387, -0.1975, 0.509, -0.0786, 0.8341,
            -0.1999, 0.5156, -0.0823, 0.8291, -0.2024, 0.5222, -0.086, 0.824, 0.2053, -0.528, 0.0904, -0.8191, 0.2092,
            -0.5323, 0.0954, -0.8147, 0.2138, -0.5354, 0.1, -0.811, 0.2185, -0.5377, 0.1041, -0.8077, 0.2226, -0.5398,
            0.109, -0.8044, 0.2261, -0.5422, 0.1154, -0.801, 0.2296, -0.5442, 0.1231, -0.7975, 0.2343, -0.5447, 0.1314,
            -0.7944, 0.2401, -0.5418, 0.1398, -0.7932, 0.2457, -0.5343, 0.1471, -0.7953, 0.2488, -0.5217, 0.1505,
            -0.802,
          ],
        ],
        [
          'shoulderL.quaternion',
          4,
          [
            -0.6021, -0.5272, -0.5016, 0.3285, -0.6004, -0.5269, -0.507, 0.3237, -0.5979, -0.5273, -0.5133, 0.3178,
            -0.5948, -0.5278, -0.5204, 0.3112, -0.5912, -0.5291, -0.5266, 0.3053, -0.5872, -0.5318, -0.5308, 0.3011,
            -0.583, -0.5354, -0.5335, 0.2983, -0.5784, -0.5392, -0.5364, 0.2951, 0.5731, 0.543, 0.5403, -0.291, 0.5671,
            0.5474, 0.5449, -0.2861, 0.5604, 0.5521, 0.5497, -0.2809, 0.5538, 0.5567, 0.5544, -0.2757, 0.5478, 0.5607,
            0.5587, -0.271, 0.5422, 0.5648, 0.5618, -0.2673, 0.536, 0.5701, 0.5634, -0.2649, 0.5287, 0.5776, 0.5632,
            -0.2641, 0.5205, 0.5865, 0.5613, -0.2646, 0.5129, 0.5955, 0.558, -0.2664, 0.5068, 0.6035, 0.5533, -0.2697,
            0.5017, 0.6112, 0.5472, -0.2744, 0.4955, 0.6206, 0.5391, -0.2806, 0.4873, 0.6326, 0.5281, -0.2888,
          ],
        ],
        [
          'upper_armL.quaternion',
          4,
          [
            -0.6171, -0.1857, -0.2497, 0.7227, -0.6236, -0.1753, -0.2401, 0.723, -0.6291, -0.1656, -0.2305, 0.7237,
            -0.6332, -0.1565, -0.2216, 0.7249, -0.6371, -0.1486, -0.2142, 0.7254, -0.6411, -0.1427, -0.2091, 0.7245,
            -0.6441, -0.1396, -0.2075, 0.7229, -0.6449, -0.14, -0.2104, 0.7213, -0.6434, -0.1441, -0.2184, 0.7195,
            -0.6406, -0.1517, -0.2312, 0.7164, -0.6376, -0.1625, -0.2475, 0.7112, -0.6353, -0.1761, -0.2648, 0.7037,
            -0.635, -0.1919, -0.2814, 0.6933, -0.6382, -0.2095, -0.2968, 0.6788, -0.6446, -0.2278, -0.3114, 0.6601,
            -0.6519, -0.246, -0.3249, 0.6395, -0.6576, -0.2631, -0.3365, 0.6206, -0.6606, -0.2783, -0.3461, 0.6053,
            -0.662, -0.2913, -0.3545, 0.5927, -0.6639, -0.3026, -0.3622, 0.58, -0.6681, -0.3134, -0.368, 0.5657,
            -0.6735, -0.3244, -0.3691, 0.5523,
          ],
        ],
        [
          'forearmL.quaternion',
          4,
          [
            0.5811, 0.0381, 0.2304, -0.7796, 0.5705, 0.0385, 0.2262, -0.7886, 0.5608, 0.0389, 0.2223, -0.7966, 0.5522,
            0.0393, 0.2189, -0.8035, 0.5438, 0.0396, 0.2156, -0.8101, 0.535, 0.0399, 0.2121, -0.8168, 0.5262, 0.0402,
            0.2086, -0.8234, -0.5176, -0.0405, -0.2052, 0.8297, -0.5087, -0.0408, -0.2017, 0.836, 0.4994, 0.0412, 0.198,
            -0.8424, 0.4909, 0.0414, 0.1946, -0.8482, 0.4844, 0.0417, 0.192, -0.8525, 0.4801, 0.0418, 0.1903, -0.8553,
            0.4761, 0.0419, 0.1887, -0.8579, 0.4711, 0.0421, 0.1868, -0.8611, 0.4659, 0.0422, 0.1847, -0.8643, 0.463,
            0.0423, 0.1835, -0.8661, 0.4632, 0.0423, 0.1836, -0.866, 0.4643, 0.0423, 0.1841, -0.8653, 0.4616, 0.0424,
            0.183, -0.867, 0.4511, 0.0427, 0.1788, -0.8733, 0.4346, 0.0431, 0.1723, -0.8829,
          ],
        ],
        [
          'handL.quaternion',
          4,
          [
            -0.0404, -0.1211, -0.2766, 0.9525, -0.0495, -0.1221, -0.2791, 0.9512, -0.0569, -0.1233, -0.2791, 0.9506,
            -0.0641, -0.1289, -0.2785, 0.9496, -0.0719, -0.1397, -0.2797, 0.9471, -0.0802, -0.1543, -0.2823, 0.9435,
            -0.088, -0.1716, -0.2838, 0.9393, -0.0955, -0.1923, -0.2826, 0.9349, -0.1038, -0.2169, -0.2781, 0.93,
            -0.1127, -0.2454, -0.2705, 0.9241, -0.1203, -0.2775, -0.2588, 0.9174, -0.1245, -0.3103, -0.2412, 0.9111,
            -0.1235, -0.3379, -0.2202, 0.9067, -0.116, -0.357, -0.2041, 0.9041, -0.1032, -0.3704, -0.1963, 0.902,
            -0.0876, -0.3826, -0.1885, 0.9002, -0.0687, -0.3939, -0.1707, 0.9006, -0.0448, -0.4027, -0.1438, 0.9028,
            -0.016, -0.4089, -0.1161, 0.905, 0.0156, -0.4139, -0.0912, 0.9056, 0.0509, -0.4165, -0.0686, 0.9051, 0.0953,
            -0.4084, -0.0473, 0.9066,
          ],
        ],
        [
          'shoulderR.quaternion',
          4,
          [
            -0.5457, 0.6143, 0.4065, 0.3995, -0.5509, 0.6089, 0.407, 0.4, -0.5575, 0.6024, 0.4062, 0.4016, 0.5649,
            -0.595, -0.4045, -0.404, 0.5718, -0.5882, -0.4026, -0.4062, 0.5766, -0.5832, -0.4014, -0.4077, 0.5799,
            -0.5799, -0.4008, -0.4085, 0.5823, -0.5774, -0.4003, -0.4091, -0.5842, 0.5755, 0.3994, 0.4099, -0.585,
            0.5749, 0.3973, 0.4116, 0.5842, -0.5763, -0.3932, -0.4146, 0.5819, -0.5797, -0.3871, -0.4189, 0.5784,
            -0.5845, -0.3793, -0.4242, 0.5746, -0.5894, -0.3711, -0.4298, 0.5718, -0.5931, -0.3634, -0.4351, 0.5705,
            -0.5949, -0.3567, -0.4397, 0.5711, -0.5947, -0.3515, -0.4435, 0.5731, -0.5928, -0.3482, -0.446, 0.5762,
            -0.5895, -0.3477, -0.4467, 0.5809, -0.5843, -0.3508, -0.4452, 0.5885, -0.5755, -0.3584, -0.4405, 0.6015,
            -0.5599, -0.3726, -0.4311,
          ],
        ],
        [
          'upper_armR.quaternion',
          4,
          [
            0.1027, -0.2897, 0.0426, -0.9506, 0.0951, -0.2748, 0.0426, -0.9558, 0.0875, -0.2588, 0.0419, -0.9611,
            0.0788, -0.2444, 0.0399, -0.9656, 0.0704, -0.2338, 0.0379, -0.969, 0.0648, -0.2271, 0.0373, -0.971, 0.062,
            -0.2242, 0.0378, -0.9718, 0.0607, -0.2261, 0.0383, -0.9715, 0.0595, -0.2334, 0.0388, -0.9698, 0.0577,
            -0.2461, 0.0397, -0.9667, 0.0547, -0.2641, 0.0411, -0.9621, 0.0497, -0.2868, 0.0434, -0.9557, 0.0422,
            -0.3144, 0.0479, -0.9471, 0.0331, -0.3492, 0.0545, -0.9349, -0.024, 0.3911, -0.0609, 0.918, -0.0162, 0.4338,
            -0.0666, 0.8984, -0.0109, 0.4695, -0.0741, 0.8798, -0.0103, 0.4975, -0.084, 0.8633, -0.0177, 0.5227,
            -0.0943, 0.8471, -0.0351, 0.5487, -0.1029, 0.8289, -0.0652, 0.5755, -0.1065, 0.8082, 0.1106, -0.5988,
            0.1008, -0.7868,
          ],
        ],
        [
          'forearmR.quaternion',
          4,
          [
            0.8234, -0.0227, -0.3264, -0.4636, 0.8207, -0.0229, -0.3253, -0.4692, 0.8184, -0.0231, -0.3244, -0.4738,
            0.8175, -0.0232, -0.3241, -0.4756, 0.8175, -0.0232, -0.3241, -0.4755, 0.8176, -0.0232, -0.3242, -0.4753,
            0.8175, -0.0232, -0.3241, -0.4755, 0.8174, -0.0232, -0.3241, -0.4757, 0.8179, -0.0232, -0.3243, -0.4747,
            0.8193, -0.0231, -0.3248, -0.4719, 0.8219, -0.0228, -0.3258, -0.4667, 0.8257, -0.0224, -0.3273, -0.459,
            0.83, -0.022, -0.329, -0.4499, 0.8334, -0.0216, -0.3304, -0.4426, 0.8352, -0.0214, -0.3311, -0.4387, 0.8362,
            -0.0213, -0.3315, -0.4365, 0.8372, -0.0212, -0.3319, -0.4342, 0.8371, -0.0212, -0.3319, -0.4344, 0.8339,
            -0.0216, -0.3306, -0.4413, 0.8273, -0.0223, -0.328, -0.4556, 0.8156, -0.0234, -0.3234, -0.4792, 0.7954,
            -0.0253, -0.3154, -0.5169,
          ],
        ],
        [
          'handR.quaternion',
          4,
          [
            -0.2333, 0.3923, 0.2731, 0.8468, -0.2401, 0.3932, 0.2719, 0.8449, -0.2457, 0.3946, 0.2731, 0.8422, -0.2449,
            0.3978, 0.2734, 0.8408, -0.2378, 0.4026, 0.2698, 0.8417, -0.2271, 0.408, 0.263, 0.8442, -0.2142, 0.414,
            0.2557, 0.847, -0.1977, 0.4213, 0.2489, 0.8494, -0.1756, 0.4302, 0.2427, 0.8516, -0.1477, 0.4412, 0.2369,
            0.8529, -0.1133, 0.4564, 0.2307, 0.8518, -0.0738, 0.4771, 0.2239, 0.8466, -0.0372, 0.5015, 0.2145, 0.8373,
            -0.0119, 0.5284, 0.1951, 0.8262, 0.0032, 0.557, 0.163, 0.8143, 0.0166, 0.5859, 0.1283, 0.8, 0.0321, 0.6136,
            0.1035, 0.7821, 0.0455, 0.6396, 0.0876, 0.7624, 0.0524, 0.6626, 0.0693, 0.7439, 0.0555, 0.6819, 0.0409,
            0.7282, 0.0554, 0.6979, 0.0009, 0.714, 0.0415, 0.711, -0.0449, 0.7006,
          ],
        ],
        [
          'thighL.quaternion',
          4,
          [
            -0.9304, -0.1387, 0.0492, -0.3358, -0.9263, -0.1218, 0.0558, -0.3522, -0.922, -0.1053, 0.064, -0.3672,
            -0.9176, -0.0891, 0.0725, -0.3805, -0.9133, -0.0738, 0.0814, -0.3923, -0.9089, -0.0605, 0.091, -0.4025,
            -0.9045, -0.0508, 0.101, -0.4112, -0.9007, -0.0463, 0.1105, -0.4175, -0.8987, -0.0478, 0.1182, -0.4197,
            -0.8992, -0.0548, 0.1228, -0.4164, -0.9025, -0.0658, 0.1237, -0.4072, -0.9084, -0.079, 0.1219, -0.392,
            0.9164, 0.0934, -0.1197, 0.3703, 0.9256, 0.1082, -0.1191, 0.3427, 0.9344, 0.1231, -0.1212, 0.3115, 0.9417,
            0.1369, -0.1256, 0.2805, 0.9471, 0.149, -0.1311, 0.2522, 0.9509, 0.1585, -0.1366, 0.228, -0.9527, -0.1659,
            0.1431, -0.2106, -0.9509, -0.1721, 0.1544, -0.2058, -0.9441, -0.1765, 0.1714, -0.2194, 0.9337, 0.1753,
            -0.1868, 0.2501,
          ],
        ],
        [
          'shinL.quaternion',
          4,
          [
            0.4874, -0.0495, -0.0253, 0.8714, 0.5261, -0.0518, -0.0171, 0.8487, 0.5574, -0.0438, -0.0015, 0.8291,
            0.5815, -0.0274, 0.0208, 0.8129, -0.5982, 0.0085, -0.045, -0.8, -0.6095, -0.0087, -0.0668, -0.7899, -0.6176,
            -0.0202, -0.0821, -0.782, -0.6239, -0.0235, -0.0885, -0.7761, -0.6288, -0.0211, -0.0878, -0.7723, -0.6323,
            -0.0169, -0.0831, -0.7701, -0.6345, -0.0122, -0.076, -0.7691, -0.6344, -0.0079, -0.068, -0.77, -0.6294,
            -0.0056, -0.0608, -0.7747, -0.6162, -0.0016, -0.0519, -0.7859, -0.5926, 0.0118, -0.0367, -0.8045, -0.5578,
            0.0351, -0.0168, -0.8291, 0.513, -0.0571, 0.001, 0.8565, 0.4615, -0.066, -0.0053, 0.8846, 0.4075, -0.065,
            -0.0054, 0.9109, 0.3569, -0.0645, -0.0027, 0.9319, 0.3185, -0.0677, 0.0036, 0.9455, 0.3043, -0.0694, 0.0132,
            0.95,
          ],
        ],
        [
          'footL.quaternion',
          4,
          [
            -0.4697, 0.0275, -0.0481, 0.8811, -0.4633, 0.0273, -0.0471, 0.8845, -0.4613, 0.0217, -0.0378, 0.8862,
            -0.4625, 0.0097, -0.0179, 0.8864, -0.4663, -0.0084, 0.0103, 0.8845, -0.4746, -0.0274, 0.0377, 0.879,
            -0.4874, -0.0403, 0.0545, 0.8706, -0.5005, -0.0449, 0.0586, 0.8626, -0.5111, -0.043, 0.0535, 0.8568,
            -0.5201, -0.0372, 0.0433, 0.8522, -0.5288, -0.0299, 0.0315, 0.8476, 0.5362, 0.0216, -0.0183, -0.8436,
            0.5424, 0.0107, -0.001, -0.84, 0.5518, -0.0031, 0.0209, -0.8337, 0.5663, -0.0172, 0.0426, -0.8229, 0.5819,
            -0.028, 0.0601, -0.8105, 0.5949, -0.0302, 0.0731, -0.7999, 0.6061, -0.0161, 0.0836, -0.7908, 0.6156, 0.0127,
            0.0935, -0.7824, -0.618, -0.0457, -0.102, 0.7782, -0.6116, -0.0734, -0.1033, 0.7809, -0.6077, -0.0837,
            -0.0927, 0.7843,
          ],
        ],
        [
          'thighR.quaternion',
          4,
          [
            -0.9506, 0.027, -0.0064, -0.3091, -0.953, 0.0221, -0.0038, -0.3021, -0.9549, 0.0173, -0.0012, -0.2963,
            -0.9563, 0.0124, 0.0023, -0.292, -0.9573, 0.0072, 0.0066, -0.289, -0.9577, 0.0022, 0.0108, -0.2874, -0.9577,
            -0.0021, 0.0139, -0.2873, -0.9574, -0.0056, 0.0161, -0.2884, -0.9567, -0.0084, 0.0182, -0.2904, -0.9558,
            -0.0107, 0.0208, -0.2931, -0.9547, -0.0121, 0.0238, -0.2963, -0.9535, -0.0119, 0.0266, -0.2998, 0.9523,
            0.0101, -0.0289, 0.3035, 0.951, 0.0071, -0.0308, 0.3074, 0.9497, 0.0032, -0.0319, 0.3117, 0.9481, -0.0024,
            -0.0322, 0.3163, 0.9464, -0.0108, -0.0313, 0.3214, 0.9443, -0.0223, -0.0285, 0.327, -0.9421, 0.036, 0.0224,
            -0.3326, -0.9398, 0.0516, 0.0125, -0.3376, -0.9371, 0.0693, 0.0004, -0.3421, -0.9318, 0.0933, -0.0104,
            -0.3506,
          ],
        ],
        [
          'shinR.quaternion',
          4,
          [
            -0.349, -0.0168, -0.0295, -0.9365, -0.3382, -0.0069, -0.0294, -0.9406, -0.329, 0.0029, -0.0296, -0.9439,
            -0.3218, 0.012, -0.0308, -0.9462, -0.3164, 0.0205, -0.0327, -0.9478, -0.3126, 0.0292, -0.0341, -0.9488,
            -0.31, 0.0391, -0.034, -0.9493, -0.3083, 0.0504, -0.0323, -0.9494, -0.3067, 0.0622, -0.0305, -0.9493,
            -0.3046, 0.074, -0.0296, -0.9491, -0.3014, 0.085, -0.0298, -0.9492, -0.2963, 0.0948, -0.0304, -0.9499,
            -0.2885, 0.1024, -0.0309, -0.9515, -0.2783, 0.1076, -0.0319, -0.9539, -0.2666, 0.11, -0.0339, -0.9569,
            -0.2538, 0.1101, -0.036, -0.9603, -0.2397, 0.106, -0.038, -0.9643, -0.2255, 0.0967, -0.0399, -0.9686,
            -0.2121, 0.0892, -0.0408, -0.9723, -0.1985, 0.0867, -0.0411, -0.9754, -0.1856, 0.0804, -0.0423, -0.9784,
            -0.1903, 0.0617, -0.0424, -0.9789,
          ],
        ],
        [
          'footR.quaternion',
          4,
          [
            0.636, 0.0315, -0.0753, -0.7673, 0.6325, 0.0342, -0.0785, -0.7698, 0.6294, 0.0364, -0.0809, -0.772, 0.6271,
            0.0378, -0.082, -0.7737, 0.6253, 0.0385, -0.082, -0.7751, 0.6238, 0.039, -0.0817, -0.7763, 0.6224, 0.0396,
            -0.0818, -0.7774, 0.6207, 0.0404, -0.0821, -0.7787, 0.6186, 0.0411, -0.0821, -0.7804, 0.6159, 0.0409,
            -0.0809, -0.7826, 0.6127, 0.0399, -0.0783, -0.7854, 0.6084, 0.0384, -0.0745, -0.7892, 0.6029, 0.0371,
            -0.0692, -0.7939, 0.5962, 0.0354, -0.0625, -0.7996, 0.589, 0.0332, -0.0544, -0.8056, 0.5812, 0.0295,
            -0.0457, -0.8119, 0.5724, 0.0263, -0.0357, -0.8188, 0.5633, 0.025, -0.0237, -0.8255, 0.5543, 0.0204,
            -0.0132, -0.832, 0.5449, 0.0091, -0.0053, -0.8384, 0.5354, -0.0045, 0.0036, -0.8446, 0.5329, -0.0153,
            0.0162, -0.8459,
          ],
        ],
        [
          'hips.position',
          3,
          [
            -0.0073, -0.36, -0.0589, -0.008, -0.3587, -0.0603, -0.0088, -0.3577, -0.0614, -0.0096, -0.3569, -0.0621,
            -0.0103, -0.3565, -0.0625, -0.0109, -0.3562, -0.0624, -0.0114, -0.3562, -0.062, -0.0117, -0.3562, -0.0613,
            -0.0118, -0.3563, -0.0602, -0.0117, -0.3565, -0.0586, -0.0116, -0.3566, -0.0567, -0.0114, -0.3567, -0.0542,
            -0.0111, -0.3567, -0.0513, -0.0106, -0.3566, -0.0479, -0.0101, -0.3566, -0.044, -0.0094, -0.3567, -0.0398,
            -0.0087, -0.3569, -0.0351, -0.0078, -0.3573, -0.0299, -0.0068, -0.3579, -0.0242, -0.0054, -0.3588, -0.0178,
            -0.0037, -0.3602, -0.0105, -0.002, -0.3623, -0.0026,
          ],
        ],
      ],
      g: [
        [
          0.5956, 0.2816, -0.7523, 0.0674, 0.8023, -0.2566, 0.539, -0.0198, -0.0413, -0.9246, -0.3787, 0.0348, 0, 0, 0,
          1,
        ],
        [
          0.6111, 0.282, -0.7397, 0.0667, 0.788, -0.3059, 0.5344, -0.0193, -0.0756, -0.9093, -0.4091, 0.0368, 0, 0, 0,
          1,
        ],
        [
          0.6296, 0.2817, -0.724, 0.0657, 0.7694, -0.3554, 0.5308, -0.0188, -0.1078, -0.8912, -0.4405, 0.0389, 0, 0, 0,
          1,
        ],
        [
          0.6482, 0.2789, -0.7085, 0.0646, 0.7475, -0.4102, 0.5224, -0.0181, -0.1449, -0.8683, -0.4744, 0.0412, 0, 0, 0,
          1,
        ],
        [
          0.6645, 0.2731, -0.6956, 0.0637, 0.7233, -0.4692, 0.5067, -0.017, -0.188, -0.8398, -0.5093, 0.0437, 0, 0, 0,
          1,
        ],
        [0.68, 0.2643, -0.6839, 0.063, 0.6952, -0.5287, 0.487, -0.0157, -0.2329, -0.8066, -0.5432, 0.046, 0, 0, 0, 1],
        [
          0.6949, 0.2573, -0.6715, 0.0622, 0.6642, -0.5875, 0.4622, -0.0141, -0.2756, -0.7672, -0.5792, 0.0485, 0, 0, 0,
          1,
        ],
        [
          0.7081, 0.2493, -0.6606, 0.0616, 0.6298, -0.6459, 0.4314, -0.0122, -0.3192, -0.7216, -0.6144, 0.0509, 0, 0, 0,
          1,
        ],
        [
          0.7173, 0.2371, -0.6552, 0.0613, 0.592, -0.7033, 0.3936, -0.0099, -0.3676, -0.6702, -0.6448, 0.0531, 0, 0, 0,
          1,
        ],
        [
          0.7203, 0.2211, -0.6575, 0.0615, 0.5516, -0.7573, 0.3496, -0.0073, -0.4206, -0.6145, -0.6674, 0.0549, 0, 0, 0,
          1,
        ],
        [
          0.7172, 0.2054, -0.6659, 0.0621, 0.5098, -0.8062, 0.3004, -0.0043, -0.4751, -0.5549, -0.6829, 0.0563, 0, 0, 0,
          1,
        ],
        [
          0.7093, 0.1936, -0.6778, 0.0629, 0.4695, -0.8469, 0.2494, -0.0012, -0.5258, -0.4952, -0.6916, 0.0572, 0, 0, 0,
          1,
        ],
        [
          0.6943, 0.1918, -0.6937, 0.0639, 0.4437, -0.873, 0.2027, 0.0016, -0.5667, -0.4485, -0.6912, 0.0576, 0, 0, 0,
          1,
        ],
        [
          0.6661, 0.2112, -0.7153, 0.0653, 0.4492, -0.8792, 0.1588, 0.0042, -0.5954, -0.4271, -0.6805, 0.0574, 0, 0, 0,
          1,
        ],
        [0.6037, -0.2937, -0.7412, 0.067, -0.3188, -0.941, 0.1133, 0.007, -0.7307, 0.1679, -0.6617, 0.0567, 0, 0, 0, 1],
        [
          0.5798, -0.2882, -0.7621, 0.0682, -0.3637, -0.9285, 0.0744, 0.0094, -0.729, 0.2341, -0.6432, 0.056, 0, 0, 0,
          1,
        ],
        [0.5628, -0.304, -0.7687, 0.0683, -0.4128, -0.909, 0.0572, 0.0105, -0.7161, 0.2851, -0.6371, 0.056, 0, 0, 0, 1],
        [
          0.5576, -0.3383, -0.758, 0.0674, -0.456, -0.8879, 0.0609, 0.0103, -0.6937, 0.3117, -0.6493, 0.0569, 0, 0, 0,
          1,
        ],
        [
          0.5715, -0.3718, -0.7315, 0.0659, -0.4793, -0.8748, 0.0702, 0.0097, -0.6661, 0.3105, -0.6782, 0.0587, 0, 0, 0,
          1,
        ],
        [
          0.6126, -0.3912, -0.6868, 0.0634, -0.4769, -0.8759, 0.0736, 0.0095, -0.6303, 0.2825, -0.7231, 0.0617, 0, 0, 0,
          1,
        ],
        [
          0.7037, -0.4192, -0.5736, 0.0564, -0.4406, -0.8909, 0.1105, 0.0074, -0.5573, 0.175, -0.8116, 0.0677, 0, 0, 0,
          1,
        ],
        [
          0.6591, 0.1964, -0.726, 0.0658, 0.7444, -0.3075, 0.5926, -0.0232, -0.1068, -0.931, -0.3489, 0.0329, 0, 0, 0,
          1,
        ],
        [
          0.6591, 0.1964, -0.726, 0.0658, 0.7444, -0.3075, 0.5926, -0.0232, -0.1068, -0.931, -0.3489, 0.0329, 0, 0, 0,
          1,
        ],
      ],
    },
    {
      name: 'bat2',
      sec: 0.9667,
      tr: [
        [
          'hips.quaternion',
          4,
          [
            0, 0, 0, 1, -0.0058, 0.0467, 0.0031, 0.9989, -0.0135, 0.1101, -0.0006, 0.9938, -0.025, 0.1901, -0.0126,
            0.9814, -0.0421, 0.285, -0.0322, 0.9571, -0.0638, 0.3842, -0.0575, 0.9192, -0.086, 0.4701, -0.0841, 0.8744,
            -0.106, 0.5276, -0.1083, 0.8359, -0.1212, 0.5523, -0.1242, 0.8154, -0.1294, 0.5562, -0.1273, 0.811, -0.1293,
            0.5609, -0.119, 0.809, -0.1228, 0.5831, -0.1062, 0.796, -0.1144, 0.623, -0.0961, 0.7678, -0.1071, 0.6675,
            -0.0922, 0.7311, -0.1006, 0.7035, -0.0944, 0.6972, -0.094, 0.7272, -0.1002, 0.6726, -0.0878, 0.7419,
            -0.1069, 0.6561, -0.0832, 0.7522, -0.112, 0.6439, -0.0813, 0.7606, -0.1136, 0.6341, -0.0821, 0.7678,
            -0.1107, 0.6257, -0.0837, 0.7758, -0.1045, 0.6166, -0.0845, 0.7863, -0.0981, 0.6041, -0.0836, 0.799,
            -0.0945, 0.588, -0.0818, 0.8107, -0.0943, 0.5721, -0.0806, 0.8181, -0.0965, 0.5612, -0.0801, 0.8203,
            -0.1005, 0.5573, -0.0788, 0.8188, -0.1061, 0.5586, -0.0754, 0.8153, -0.1131, 0.5629, -0.0707, 0.8101,
            -0.1189, 0.5698, -0.0678, 0.8018, -0.1204, 0.5814,
          ],
        ],
        [
          'spine.quaternion',
          4,
          [
            -0.0359, -0.0111, 0.1665, 0.9853, -0.0421, -0.0082, 0.1617, 0.9859, -0.0511, -0.0027, 0.1546, 0.9866,
            -0.0637, 0.0067, 0.1458, 0.9872, -0.0795, 0.0221, 0.1348, 0.9874, -0.0965, 0.0437, 0.1208, 0.987, -0.1098,
            0.0664, 0.1059, 0.9861, -0.1147, 0.0831, 0.0956, 0.9853, -0.1108, 0.0913, 0.0946, 0.9851, -0.1021, 0.0966,
            0.1004, 0.985, -0.0935, 0.106, 0.1056, 0.9843, -0.0875, 0.1207, 0.1045, 0.9833, -0.0834, 0.1358, 0.0982,
            0.9823, -0.08, 0.1472, 0.0914, 0.9816, -0.0779, 0.1551, 0.0873, 0.9809, -0.0784, 0.1613, 0.0852, 0.9801,
            -0.0811, 0.1661, 0.084, 0.9792, -0.0838, 0.1688, 0.0832, 0.9785, -0.0837, 0.1694, 0.0839, 0.9784, -0.0796,
            0.1686, 0.0863, 0.9787, -0.0732, 0.1663, 0.0897, 0.9793, -0.0676, 0.1617, 0.0931, 0.9801, -0.0649, 0.1552,
            0.0966, 0.981, -0.0644, 0.1487, 0.1009, 0.9816, -0.0638, 0.1446, 0.1069, 0.9816, -0.062, 0.1431, 0.1143,
            0.9811, -0.0605, 0.1426, 0.1214, 0.9804, -0.0606, 0.1409, 0.1268, 0.98, -0.0603, 0.1364, 0.1301, 0.9802,
            -0.0558, 0.1295, 0.1322, 0.9811,
          ],
        ],
        [
          'chest.quaternion',
          4,
          [
            -0.0396, 0.0085, 0.1187, 0.9921, -0.0511, 0.0122, 0.1049, 0.9931, 0.0649, -0.0186, -0.0874, -0.9939, 0.0805,
            -0.0307, -0.0683, -0.9939, 0.0972, -0.0547, -0.0482, -0.9926, 0.1123, -0.0926, -0.0261, -0.989, 0.1211,
            -0.1355, -0.0043, -0.9833, 0.1213, -0.1676, 0.0104, -0.9783, 0.1164, -0.1821, 0.0122, -0.9763, 0.1108,
            -0.1895, 0.0043, -0.9756, 0.1051, -0.2053, -0.0027, -0.973, 0.0965, -0.2329, -0.001, -0.9677, 0.0841,
            -0.2624, 0.0078, -0.9613, 0.0706, -0.2845, 0.0164, -0.9559, 0.0602, -0.2989, 0.02, -0.9522, 0.0544, -0.31,
            0.0194, -0.949, 0.0516, -0.3195, 0.0173, -0.946, 0.0493, -0.3261, 0.015, -0.9439, 0.045, -0.3292, 0.0119,
            -0.9431, 0.0373, -0.3294, 0.0072, -0.9434, 0.0264, -0.326, 0.0006, -0.945, 0.0147, -0.3177, -0.0075,
            -0.9481, 0.0054, -0.3052, -0.0169, -0.9521, -0.0007, -0.2925, -0.0282, -0.9558, -0.0051, -0.2836, -0.0422,
            -0.958, -0.0097, -0.2786, -0.0582, -0.9586, -0.0143, -0.2741, -0.0742, -0.9587, -0.0176, -0.2673, -0.0868,
            -0.9595, -0.0205, -0.2575, -0.094, -0.9615, -0.0261, -0.2465, -0.0962, -0.964,
          ],
        ],
        [
          'neck.quaternion',
          4,
          [
            -0.1044, 0.0153, 0.2521, 0.9619, 0.1229, -0.0081, -0.2514, -0.96, 0.1374, 0.0002, -0.252, -0.9579, 0.1455,
            0.0113, -0.253, -0.9564, 0.1465, 0.0283, -0.2523, -0.9561, 0.1443, 0.0521, -0.252, -0.9555, 0.1469, 0.0778,
            -0.2581, -0.9517, 0.1595, 0.0975, -0.272, -0.944, 0.1779, 0.1081, -0.2822, -0.9365, 0.1933, 0.1147, -0.2725,
            -0.9355, 0.2022, 0.125, -0.2394, -0.9414, 0.2088, 0.14, -0.1993, -0.9471, 0.2185, 0.1554, -0.1735, -0.9476,
            0.2316, 0.1669, -0.1678, -0.9436, 0.2433, 0.1733, -0.1729, -0.9385, 0.2491, 0.1757, -0.1804, -0.9352,
            0.2476, 0.1756, -0.1899, -0.9337, 0.2412, 0.1738, -0.2041, -0.9327, 0.2327, 0.1706, -0.2222, -0.9313,
            0.2238, 0.1667, -0.241, -0.9295, 0.2147, 0.1628, -0.258, -0.9278, 0.2054, 0.159, -0.2718, -0.9266, 0.1969,
            0.1558, -0.2825, -0.9258, 0.1919, 0.1535, -0.29, -0.9249, 0.1927, 0.1522, -0.2951, -0.9234, 0.1991, 0.1516,
            -0.2996, -0.9207, 0.2081, 0.1506, -0.306, -0.9167, 0.2162, 0.1485, -0.3162, -0.9117, 0.2213, 0.1453,
            -0.3296, -0.9063, 0.2227, 0.1414, -0.3435, -0.9014,
          ],
        ],
        [
          'head.quaternion',
          4,
          [
            0.1799, 0, -0.5101, 0.8411, 0.1823, -0.0218, -0.5083, 0.8414, 0.181, -0.0555, -0.5034, 0.843, 0.1808,
            -0.1092, -0.4964, 0.842, 0.186, -0.194, -0.4841, 0.8327, 0.1944, -0.3108, -0.4589, 0.8094, 0.1995, -0.4344,
            -0.4154, 0.7739, 0.2002, -0.5256, -0.3624, 0.7432, 0.2015, -0.5655, -0.3196, 0.7331, 0.2045, -0.5722,
            -0.2992, 0.7357, 0.2036, -0.5828, -0.2981, 0.7281, 0.1922, -0.6176, -0.3065, 0.6983, 0.171, -0.6649,
            -0.3175, 0.6541, 0.1479, -0.7033, -0.329, 0.6126, 0.1301, -0.7256, -0.3389, 0.5845, 0.1186, -0.7378,
            -0.3436, 0.5688, 0.1106, -0.7464, -0.3429, 0.5596, 0.1033, -0.7532, -0.3415, 0.5526, 0.0948, -0.7579,
            -0.3429, 0.5469, 0.0854, -0.7602, -0.3466, 0.5429, 0.0763, -0.7609, -0.3503, 0.5408, 0.0682, -0.7609,
            -0.3537, 0.5396, 0.0611, -0.7608, -0.358, 0.5378, 0.0543, -0.7606, -0.364, 0.5349, 0.0461, -0.76, -0.3715,
            0.5313, 0.0347, -0.759, -0.3802, 0.5274, 0.019, -0.7576, -0.389, 0.5238, 0.0006, -0.7558, -0.3959, 0.5216,
            -0.0186, -0.7538, -0.3977, 0.5227, -0.0372, -0.7522, -0.3905, 0.5295,
          ],
        ],
        [
          'shoulderL.quaternion',
          4,
          [
            0.5978, -0.3276, 0.3989, 0.6134, 0.5862, -0.3315, 0.3868, 0.63, 0.5759, -0.3323, 0.3706, 0.6486, 0.5684,
            -0.3279, 0.3488, 0.6691, 0.5662, -0.3166, 0.321, 0.69, 0.5735, -0.2982, 0.2928, 0.7046, 0.5918, -0.2764,
            0.276, 0.7051, 0.6184, -0.2571, 0.2785, 0.6884, 0.6515, -0.2395, 0.2954, 0.6564, 0.6894, -0.218, 0.3146,
            0.615, 0.723, -0.1948, 0.3285, 0.5757, 0.7419, -0.1801, 0.3363, 0.5515, 0.7454, -0.1768, 0.3372, 0.5471,
            0.7414, -0.1775, 0.3299, 0.5567, 0.7363, -0.1761, 0.3158, 0.572, 0.731, -0.1729, 0.2985, 0.5888, -0.7259,
            0.1679, -0.2792, -0.6058, -0.7238, 0.1582, -0.2571, -0.6204, -0.7266, 0.1437, -0.2352, -0.6293, -0.7324,
            0.1298, -0.2202, -0.6311, -0.7387, 0.1215, -0.2162, -0.6267, -0.7463, 0.1174, -0.2215, -0.6166, -0.7573,
            0.1128, -0.2325, -0.5997, -0.7714, 0.1065, -0.2465, -0.577, -0.7843, 0.1013, -0.2617, -0.5532, -0.7931,
            0.0999, -0.277, -0.5333, -0.7979, 0.102, -0.2919, -0.5175, -0.8009, 0.1052, -0.306, -0.5038, -0.8032,
            0.1077, -0.3173, -0.4924, -0.8043, 0.1092, -0.3232, -0.4866,
          ],
        ],
        [
          'upper_armL.quaternion',
          4,
          [
            0.7142, -0.5622, 0.2822, 0.3069, 0.7153, -0.5686, 0.2761, 0.2978, 0.7098, -0.5789, 0.2656, 0.3008, 0.707,
            -0.5837, 0.2588, 0.3039, 0.7206, -0.5719, 0.2651, 0.2888, 0.7496, -0.54, 0.2825, 0.2582, 0.779, -0.4983,
            0.29, 0.2464, 0.7983, -0.4694, 0.2591, 0.2744, 0.8011, -0.4853, 0.1775, 0.3022, 0.753, -0.5693, 0.0334,
            0.3283, 0.6594, -0.6515, -0.1447, 0.3462, 0.5929, -0.6869, -0.2744, 0.3184, 0.549, -0.725, -0.3311, 0.2516,
            -0.496, 0.784, 0.3327, -0.1692, 0.4322, -0.8428, -0.2988, 0.1164, 0.3658, -0.8834, -0.2677, 0.1186, 0.3052,
            -0.9002, -0.2726, 0.1489, 0.2531, -0.899, -0.3122, 0.1741, 0.2052, -0.8896, -0.3601, 0.1919, 0.1556,
            -0.8775, -0.398, 0.2177, 0.1043, -0.8609, -0.4251, 0.2592, 0.0617, -0.8385, -0.444, 0.31, 0.0392, -0.8162,
            -0.4524, 0.3572, 0.0383, -0.8022, -0.4495, 0.3911, 0.0528, -0.7979, -0.4381, 0.4106, 0.0772, -0.8008,
            -0.4186, 0.4214, 0.1132, -0.8127, -0.3818, 0.4253, 0.1474, -0.8291, -0.3353, 0.4225, 0.1541, -0.8402,
            -0.3074, 0.4192, 0.1382, -0.8484, -0.2973, 0.4155,
          ],
        ],
        [
          'forearmL.quaternion',
          4,
          [
            -0.3983, 0.272, 0.245, -0.8411, 0.3862, -0.2742, -0.2376, 0.8481, 0.382, -0.275, -0.235, 0.8504, 0.3727,
            -0.2766, -0.2292, 0.8556, -0.3384, 0.2823, 0.2082, -0.8732, -0.2747, 0.2912, 0.1689, -0.9007, -0.199,
            0.2991, 0.1224, -0.9252, -0.1261, 0.3043, 0.0776, -0.941, -0.0452, 0.3072, 0.0278, -0.9502, 0.0955, -0.3057,
            -0.0588, 0.9455, 0.3154, -0.2858, -0.194, 0.8838, 0.4986, -0.2494, -0.3067, 0.7714, 0.576, -0.2266, -0.3543,
            0.7009, 0.574, -0.2273, -0.353, 0.703, 0.5299, -0.2409, -0.3259, 0.7449, 0.493, -0.2509, -0.3032, 0.7759,
            0.4853, -0.2528, -0.2985, 0.7819, 0.4935, -0.2508, -0.3035, 0.7755, 0.4984, -0.2495, -0.3065, 0.7716,
            0.4943, -0.2506, -0.304, 0.7749, 0.4829, -0.2534, -0.297, 0.7838, 0.4613, -0.2586, -0.2837, 0.7999, -0.4247,
            0.2667, 0.2612, -0.8248, -0.3753, 0.2762, 0.2309, -0.8541, -0.3201, 0.2851, 0.1969, -0.8818, -0.2593,
            0.2931, 0.1595, -0.9064, -0.1705, 0.3014, 0.1049, -0.9322, -0.0693, 0.3066, 0.0426, -0.9483, -0.0168,
            0.3076, 0.0104, -0.9513, -0.0046, 0.3076, 0.0028, -0.9515,
          ],
        ],
        [
          'handL.quaternion',
          4,
          [
            -0.0538, -0.1259, -0.1386, -0.9808, 0.0096, -0.1604, -0.1416, -0.9768, -0.0911, 0.2141, 0.1105, 0.9663,
            -0.1649, 0.2706, 0.0487, 0.9472, -0.2006, 0.3281, 0.0036, 0.9231, 0.2178, -0.3929, -0.0068, -0.8934, 0.2893,
            -0.4459, -0.044, -0.8459, 0.4668, -0.3149, -0.0314, -0.8258, -0.5093, -0.0023, -0.0935, 0.8555, -0.2817,
            -0.3088, -0.1976, 0.8867, -0.0077, 0.4092, 0.1904, -0.8923, -0.1404, 0.3306, 0.1584, -0.9197, -0.1652,
            0.2414, 0.0905, -0.952, -0.1995, 0.1656, -0.0625, -0.9638, 0.2397, -0.1605, 0.2294, 0.9296, 0.2558, -0.2156,
            0.375, 0.8646, 0.237, -0.2633, 0.521, 0.7766, 0.209, -0.2697, 0.6248, 0.7022, -0.1804, 0.2601, -0.6639,
            -0.6776, -0.1423, 0.2535, -0.6697, -0.6834, -0.0978, 0.2354, -0.6626, -0.7043, -0.047, 0.1985, -0.6419,
            -0.7392, 0.0108, 0.1692, -0.6096, -0.7743, 0.059, 0.1559, -0.5786, -0.7984, 0.0884, 0.1443, -0.5505,
            -0.8175, 0.1012, 0.1374, -0.5087, -0.8439, 0.1041, 0.1488, -0.441, -0.879, 0.1073, 0.1703, -0.361, -0.9106,
            0.1172, 0.18, -0.3001, -0.9294, 0.118, 0.1703, -0.2579, -0.9437,
          ],
        ],
        [
          'shoulderR.quaternion',
          4,
          [
            0.5776, 0.1178, 0.4086, -0.6968, -0.6069, -0.1152, -0.4174, 0.6665, -0.6481, -0.1079, -0.4238, 0.6235,
            -0.6936, -0.092, -0.4206, 0.5775, -0.7279, -0.0692, -0.4058, 0.5484, -0.7391, -0.0501, -0.3865, 0.5495,
            -0.7305, -0.0415, -0.3716, 0.5714, -0.7185, -0.0393, -0.3635, 0.5917, -0.7152, -0.0341, -0.3556, 0.6007,
            -0.7142, -0.0216, -0.34, 0.6114, -0.701, -0.0067, -0.3158, 0.6394, -0.6741, 0.0037, -0.291, 0.6789, -0.6474,
            0.0072, -0.2757, 0.7105, -0.6337, 0.0051, -0.2733, 0.7237, -0.6324, 0.0006, -0.2788, 0.7227, -0.6378,
            -0.0047, -0.2874, 0.7145, -0.6481, -0.0115, -0.3002, 0.6998, -0.6636, -0.0215, -0.3194, 0.6762, -0.6803,
            -0.0339, -0.3421, 0.6473, -0.6927, -0.046, -0.3623, 0.6219, -0.698, -0.0557, -0.3768, 0.6064, -0.697,
            -0.0639, -0.387, 0.6003, -0.6918, -0.0724, -0.3959, 0.5995, -0.6847, -0.081, -0.404, 0.6011, -0.6783,
            -0.0874, -0.4096, 0.6037, -0.6753, -0.0902, -0.412, 0.605, -0.6761, -0.0903, -0.4124, 0.6038, -0.6783,
            -0.0898, -0.4128, 0.6012, -0.6776, -0.091, -0.4139, 0.6011, -0.6715, -0.0935, -0.4147, 0.6069,
          ],
        ],
        [
          'upper_armR.quaternion',
          4,
          [
            0.1465, 0.3691, -0.0306, -0.9173, 0.171, 0.3485, -0.0841, -0.9177, 0.2043, 0.3415, -0.1312, -0.908, 0.2519,
            0.3298, -0.1599, -0.8957, -0.3179, -0.2791, 0.182, 0.8877, -0.4006, -0.1905, 0.2107, 0.8711, -0.4876,
            -0.1355, 0.2277, 0.8319, -0.5353, -0.1817, 0.2033, 0.7994, -0.4483, -0.2726, 0.2678, 0.8081, -0.253,
            -0.3044, 0.5218, 0.7557, -0.1299, -0.2982, 0.7118, 0.6226, -0.1377, -0.2895, 0.7626, 0.5618, -0.1821,
            -0.1981, 0.8148, 0.5136, 0.2321, 0.1301, -0.8358, -0.4802, 0.2758, 0.1681, -0.8089, -0.4913, 0.2854, 0.2427,
            -0.7787, -0.5033, 0.2692, 0.3358, -0.7407, -0.5159, 0.241, 0.4308, -0.6954, -0.5222, 0.2191, 0.5163,
            -0.6435, -0.5209, 0.2213, 0.5813, -0.5885, -0.5165, 0.2546, 0.6203, -0.5333, -0.5158, 0.3103, 0.6334,
            -0.4782, -0.5233, 0.37, 0.6269, -0.4222, -0.5402, 0.418, 0.612, -0.3664, -0.5625, 0.4479, 0.5973, -0.3171,
            -0.5849, 0.4608, 0.5862, -0.2787, -0.6052, 0.4616, 0.5791, -0.2489, -0.6242, 0.4554, 0.5786, -0.2169,
            -0.6409, 0.4478, 0.5915, -0.1726, -0.648, 0.4433, 0.623, -0.1141, -0.6344,
          ],
        ],
        [
          'forearmR.quaternion',
          4,
          [
            -0.0726, 0.4112, 0.8526, 0.3142, -0.0701, 0.4475, 0.8233, 0.342, -0.0681, 0.474, 0.7997, 0.3622, -0.0666,
            0.492, 0.7824, 0.376, -0.0636, 0.526, 0.7468, 0.4019, -0.0575, 0.5845, 0.675, 0.4466, -0.0497, 0.644,
            0.5836, 0.4921, -0.0466, 0.6644, 0.5465, 0.5077, 0.04, -0.7007, -0.4699, -0.5354, 0.0195, -0.7734, -0.2284,
            -0.591, 0.0103, -0.7886, -0.1215, -0.6026, 0.0227, -0.7655, -0.2669, -0.585, 0.0194, -0.7735, -0.2277,
            -0.5911, 0.011, -0.7879, -0.1291, -0.6021, 0.0219, -0.7678, -0.2566, -0.5867, 0.0367, -0.7166, -0.4305,
            -0.5476, 0.0485, -0.6519, -0.5697, -0.4981, 0.0554, -0.6018, -0.6505, -0.4599, 0.0581, -0.5793, -0.6819,
            -0.4427, 0.0576, -0.5839, -0.6758, -0.4462, 0.0545, -0.6089, -0.6402, -0.4653, 0.0496, -0.645, -0.5819,
            -0.4929, 0.0439, -0.6802, -0.5151, -0.5198, 0.0383, -0.7092, -0.4493, -0.5419, 0.0323, -0.7346, -0.3797,
            -0.5614, 0.0255, -0.7579, -0.2992, -0.5791, 0.018, -0.7765, -0.2111, -0.5934, 0.0123, -0.7862, -0.1443,
            -0.6008, 0.0118, -0.7869, -0.1383, -0.6013, 0.0179, -0.7766, -0.2107, -0.5934,
          ],
        ],
        [
          'handR.quaternion',
          4,
          [
            0.069, 0.0697, -0.0535, 0.9937, -0.0275, -0.0878, 0.0442, -0.9948, -0.022, -0.1032, 0.0106, -0.9944,
            -0.0326, -0.1055, -0.0255, -0.9936, 0.0146, -0.0898, -0.0422, -0.995, 0.1344, -0.079, -0.0316, -0.9873,
            -0.2264, 0.119, -0.0245, 0.9664, -0.139, 0.1674, -0.2112, 0.9529, 0.0391, 0.0789, -0.4608, 0.8831, 0.1032,
            -0.1909, -0.5606, 0.7991, 0.1217, -0.4549, -0.4802, 0.7401, 0.1403, -0.5812, -0.3426, 0.7247, 0.058,
            -0.6338, -0.1087, 0.7636, 0.0912, -0.647, 0.1805, 0.7352, 0.1813, -0.646, 0.2799, 0.6866, 0.145, -0.6551,
            0.2436, 0.7004, 0.1429, -0.6579, 0.2249, 0.7044, 0.1702, -0.6374, 0.2243, 0.7172, 0.201, -0.5995, 0.2249,
            0.7414, 0.236, -0.5606, 0.2283, 0.7602, 0.2662, -0.5265, 0.2377, 0.7716, 0.2833, -0.4936, 0.2473, 0.7842,
            0.2963, -0.4664, 0.2458, 0.7964, 0.3119, -0.4478, 0.2313, 0.8054, -0.315, 0.4292, -0.2096, -0.8202, -0.2841,
            0.4052, -0.1889, -0.8482, 0.2214, -0.3792, 0.1738, 0.8814, 0.1507, -0.3582, 0.1534, 0.9086, 0.0919, -0.3413,
            0.1171, 0.9281, 0.0569, -0.3189, 0.0694, 0.9435,
          ],
        ],
        [
          'thighL.quaternion',
          4,
          [
            0.9697, -0.1554, 0.0001, 0.1886, 0.9664, -0.1904, -0.002, 0.1724, 0.9654, -0.216, 0.0185, 0.1447, 0.9662,
            -0.2275, 0.057, 0.1072, 0.9666, -0.2276, 0.0981, 0.0652, 0.9675, -0.2164, 0.1281, 0.0276, 0.9711, -0.1896,
            0.1447, 0.0029, 0.9764, -0.1517, 0.1536, -0.0079, 0.9805, -0.1157, 0.1587, -0.0105, 0.9824, -0.0948, 0.1608,
            -0.0101, 0.9823, -0.0961, 0.1604, -0.0069, 0.9805, -0.1138, 0.1603, 0, 0.9773, -0.1335, 0.1642, 0.008,
            0.9739, -0.1453, 0.174, 0.015, 0.9707, -0.1487, 0.1873, 0.0222, 0.9683, -0.1487, 0.1985, 0.0308, 0.9667,
            -0.149, 0.2039, 0.0404, 0.9658, -0.1513, 0.2052, 0.0465, 0.9647, -0.1578, 0.2061, 0.0453, 0.9623, -0.1712,
            0.2079, 0.0376, 0.9586, -0.1934, 0.2074, 0.0275, 0.9543, -0.2201, 0.2013, 0.0202, 0.9509, -0.2432, 0.1906,
            0.0181, 0.9487, -0.2587, 0.1808, 0.0191, 0.947, -0.2678, 0.1763, 0.021, 0.9449, -0.2738, 0.1781, 0.024,
            0.9422, -0.279, 0.1835, 0.0293, 0.9394, -0.2834, 0.1889, 0.0382, 0.9383, -0.2828, 0.1925, 0.0507, 0.9415,
            -0.2678, 0.1938, 0.0652,
          ],
        ],
        [
          'shinL.quaternion',
          4,
          [
            0.0268, 0.1118, -0.2828, 0.9523, 0.0349, 0.1108, -0.2915, 0.9495, 0.0364, 0.108, -0.3086, 0.9443, 0.0367,
            0.1164, -0.3203, 0.9394, 0.0492, 0.1502, -0.3243, 0.9327, 0.0752, 0.2005, -0.318, 0.9236, 0.0986, 0.24,
            -0.2981, 0.9186, 0.1062, 0.2561, -0.2707, 0.9219, 0.0998, 0.2599, -0.2437, 0.929, 0.0891, 0.2637, -0.2233,
            0.9341, 0.0824, 0.268, -0.2152, 0.9355, 0.081, 0.2695, -0.2167, 0.9348, 0.0799, 0.2699, -0.2176, 0.9346,
            0.0741, 0.2718, -0.2121, 0.9358, 0.0635, 0.2743, -0.2031, 0.9378, 0.0524, 0.276, -0.1957, 0.9396, 0.0443,
            0.2783, -0.1898, 0.9405, 0.0393, 0.2803, -0.186, 0.9409, 0.0364, 0.2802, -0.1887, 0.9405, 0.0372, 0.2802,
            -0.2004, 0.938, 0.0453, 0.2801, -0.2195, 0.9334, 0.0602, 0.278, -0.238, 0.9287, 0.0739, 0.2683, -0.2479,
            0.9279, 0.0787, 0.2485, -0.2507, 0.9323, -0.0757, -0.2318, 0.2509, -0.9368, -0.0696, -0.2282, 0.253,
            -0.9376, -0.0625, -0.2311, 0.2606, -0.9353, 0.0549, 0.2344, -0.2702, 0.9322, 0.0462, 0.2397, -0.2719,
            0.9308, 0.0325, 0.2472, -0.2507, 0.9354,
          ],
        ],
        [
          'footL.quaternion',
          4,
          [
            -0.3919, -0.0368, 0.0256, 0.9189, -0.3855, -0.021, 0.0449, 0.9214, -0.3815, 0.0047, 0.0727, 0.9215, -0.3782,
            0.0269, 0.0938, 0.9206, -0.3887, 0.042, 0.0943, 0.9156, -0.4118, 0.0602, 0.0799, 0.9058, -0.4291, 0.0947,
            0.0683, 0.8957, -0.4321, 0.1365, 0.0644, 0.8891, -0.4237, 0.1596, 0.0637, 0.8893, -0.412, 0.159, 0.0614,
            0.8951, -0.4031, 0.1564, 0.063, 0.8995, -0.3972, 0.1735, 0.0735, 0.8982, -0.3895, 0.2098, 0.0901, 0.8923,
            -0.3765, 0.2488, 0.1067, 0.886, -0.3605, 0.2777, 0.1202, 0.8823, -0.3457, 0.2964, 0.1305, 0.8807, -0.3336,
            0.3103, 0.1377, 0.8795, -0.3248, 0.3149, 0.1326, 0.8819, -0.3222, 0.3035, 0.1146, 0.8894, -0.3259, 0.2778,
            0.0921, 0.899, -0.3338, 0.248, 0.0662, 0.907, -0.3426, 0.2277, 0.0393, 0.9106, -0.3485, 0.227, 0.016,
            0.9093, -0.3492, 0.2431, 0.0008, 0.905, -0.3448, 0.259, -0.0069, 0.9022, -0.3364, 0.2632, -0.0083, 0.9041,
            -0.3267, 0.2572, -0.0047, 0.9094, -0.317, 0.2482, 0.0018, 0.9154, -0.3053, 0.2372, 0.0072, 0.9222, -0.2872,
            0.2218, 0.0053, 0.9318,
          ],
        ],
        [
          'thighR.quaternion',
          4,
          [
            0.9726, -0.1768, -0.0116, -0.1506, 0.9659, -0.1803, -0.0097, -0.1854, 0.9599, -0.1731, -0.0102, -0.2202,
            0.9588, -0.1385, -0.0032, -0.2482, -0.9609, 0.0762, -0.019, 0.2655, -0.9617, -0.0047, -0.0554, 0.2684,
            -0.9582, -0.0896, -0.0943, 0.2548, -0.9527, -0.1581, -0.1176, 0.2313, -0.951, -0.1946, -0.1148, 0.2109,
            -0.9542, -0.2001, -0.0964, 0.2002, -0.9584, -0.1929, -0.0848, 0.1926, -0.9611, -0.194, -0.0906, 0.1748,
            -0.9616, -0.2104, -0.1066, 0.1404, -0.9603, -0.2328, -0.1206, 0.0951, -0.959, -0.2481, -0.1273, 0.0508,
            -0.9586, -0.2532, -0.1288, 0.0164, -0.9589, -0.2524, -0.1294, -0.0077, -0.9596, -0.2482, -0.1303, -0.0246,
            -0.9616, -0.2392, -0.1298, -0.0366, -0.9653, -0.2241, -0.1259, -0.0462, -0.9697, -0.2054, -0.1192, -0.0573,
            -0.973, -0.1877, -0.1125, -0.0731, -0.9748, -0.1726, -0.1083, -0.0913, -0.9762, -0.1569, -0.1074, -0.1047,
            -0.9784, -0.138, -0.1079, -0.1095, -0.981, -0.1189, -0.1084, -0.1088, -0.9823, -0.1058, -0.1089, -0.1094,
            -0.982, -0.1016, -0.1094, -0.116, -0.9803, -0.1044, -0.1082, -0.1278, -0.9783, -0.1119, -0.104, -0.14,
          ],
        ],
        [
          'shinR.quaternion',
          4,
          [
            -0.0044, -0.0388, -0.2481, 0.9679, -0.0185, -0.0099, -0.2848, 0.9583, -0.0334, 0.02, -0.3349, 0.9415,
            -0.0426, 0.0381, -0.3709, 0.9269, -0.0474, 0.0428, -0.3881, 0.9194, 0.0477, -0.0435, 0.3893, -0.9189,
            0.0443, -0.0455, 0.3794, -0.923, 0.042, -0.0467, 0.3717, -0.9262, 0.0434, -0.0509, 0.378, -0.9234, 0.0464,
            -0.0572, 0.3942, -0.916, 0.0502, -0.0556, 0.4067, -0.9105, 0.0532, -0.0462, 0.4045, -0.9118, 0.0569,
            -0.0399, 0.3872, -0.9194, 0.0631, -0.0459, 0.3647, -0.9278, 0.0705, -0.0619, 0.3492, -0.9323, 0.079,
            -0.0754, 0.345, -0.9322, 0.0879, -0.0806, 0.3472, -0.9302, 0.0969, -0.0818, 0.3518, -0.9275, 0.1055,
            -0.0825, 0.36, -0.9233, 0.1122, -0.0829, 0.3731, -0.9172, 0.1166, -0.0824, 0.3867, -0.9111, -0.1201, 0.082,
            -0.3944, 0.9074, -0.1265, 0.0829, -0.3957, 0.9058, -0.1391, 0.0852, -0.4005, 0.9017, -0.1567, 0.0888,
            -0.4174, 0.8907, -0.1747, 0.0923, -0.4417, 0.8751, -0.189, 0.0949, -0.4611, 0.8618, -0.1983, 0.0963,
            -0.4669, 0.8564, -0.2017, 0.0954, -0.4583, 0.8603, -0.1961, 0.0943, -0.4372, 0.8727,
          ],
        ],
        [
          'footR.quaternion',
          4,
          [
            -0.653, -0.0984, 0.162, 0.7332, -0.6504, -0.1069, 0.1729, 0.7319, -0.6372, -0.1117, 0.1934, 0.7376, -0.6271,
            -0.099, 0.2294, 0.7378, -0.6166, -0.0683, 0.2755, 0.7343, -0.6032, -0.0361, 0.3154, 0.7317, -0.5806,
            -0.0298, 0.3376, 0.7402, 0.5373, 0.0603, -0.3337, -0.7722, 0.4814, 0.1098, -0.3046, -0.8145, 0.4414, 0.1561,
            -0.2753, -0.8397, 0.4323, 0.1854, -0.2659, -0.8415, 0.4421, 0.1956, -0.2719, -0.8321, 0.4489, 0.1976,
            -0.2823, -0.8245, 0.4457, 0.1982, -0.287, -0.8244, 0.4409, 0.1963, -0.2831, -0.8288, 0.4409, 0.1913,
            -0.2784, -0.8315, 0.444, 0.1858, -0.2786, -0.8311, 0.445, 0.1807, -0.2844, -0.8297, 0.4405, 0.1733, -0.2975,
            -0.8291, 0.4306, 0.1643, -0.3195, -0.8279, 0.4164, 0.1566, -0.3497, -0.8245, 0.3995, 0.1511, -0.3829,
            -0.8191, 0.3817, 0.1442, -0.4114, -0.815, -0.3648, -0.1307, 0.4319, 0.8144, -0.3495, -0.1094, 0.4453, 0.817,
            -0.3348, -0.085, 0.4526, 0.8221, -0.3191, -0.0665, 0.4535, 0.8295, -0.3051, -0.0606, 0.4504, 0.8369, -0.302,
            -0.0674, 0.4499, 0.8377, -0.3158, -0.079, 0.4521, 0.8305,
          ],
        ],
        [
          'hips.position',
          3,
          [
            0, -0.3396, 0, 0.0017, -0.3427, 0.0087, 0.0029, -0.3459, 0.0169, 0.0037, -0.3485, 0.0242, 0.0038, -0.35,
            0.0303, 0.0028, -0.3501, 0.0352, 0.0004, -0.3488, 0.0386, -0.0037, -0.3465, 0.0401, -0.0087, -0.3442,
            0.0397, -0.0139, -0.3429, 0.0384, -0.0192, -0.3428, 0.037, -0.0253, -0.3436, 0.0361, -0.0326, -0.3445,
            0.0357, -0.0405, -0.345, 0.0354, -0.0477, -0.3451, 0.0348, -0.0533, -0.3452, 0.0339, -0.0573, -0.3455,
            0.0325, -0.0603, -0.3459, 0.0303, -0.0629, -0.3469, 0.0273, -0.0655, -0.3487, 0.0236, -0.0681, -0.3516,
            0.0196, -0.0709, -0.3552, 0.0153, -0.0738, -0.3583, 0.011, -0.0769, -0.3608, 0.0068, -0.08, -0.3629, 0.0028,
            -0.0832, -0.3651, -0.0007, -0.0865, -0.3674, -0.0034, -0.09, -0.3694, -0.0052, -0.0942, -0.3703, -0.0063,
            -0.0993, -0.3689, -0.0067,
          ],
        ],
      ],
      g: [
        [
          -0.3968, -0.4073, -0.8226, 0.0658, -0.1713, -0.8475, 0.5023, -0.0308, -0.9018, 0.3403, 0.2665, -0.0233, 0, 0,
          0, 1,
        ],
        [
          -0.1685, -0.8494, -0.5002, 0.0421, -0.0533, -0.4988, 0.8651, -0.0528, -0.9842, 0.1725, 0.0388, -0.0099, 0, 0,
          0, 1,
        ],
        [
          0.1806, -0.963, -0.1999, 0.0184, 0.1215, -0.1798, 0.9762, -0.0577, -0.976, -0.2006, 0.0845, -0.0142, 0, 0, 0,
          1,
        ],
        [
          0.4439, -0.8916, 0.0892, -0.004, -0.3086, -0.0586, 0.9494, -0.0532, -0.8412, -0.449, -0.3012, 0.0063, 0, 0, 0,
          1,
        ],
        [
          0.3206, -0.5942, 0.7377, -0.0467, -0.8059, 0.2381, 0.542, -0.0263, -0.4977, -0.7683, -0.4026, 0.0064, 0, 0, 0,
          1,
        ],
        [
          0.4743, -0.1908, 0.8594, -0.0546, -0.7803, 0.3608, 0.5108, -0.024, -0.4075, -0.9129, 0.0223, -0.0278, 0, 0, 0,
          1,
        ],
        [0.5962, 0.209, 0.7752, -0.0467, -0.775, 0.402, 0.4877, -0.0241, -0.2097, -0.8915, 0.4016, -0.0571, 0, 0, 0, 1],
        [0.8855, 0.3384, 0.3182, -0.011, -0.4233, 0.3055, 0.853, -0.0533, 0.1915, -0.89, 0.4138, -0.0545, 0, 0, 0, 1],
        [
          0.9949, 0.0696, -0.0737, 0.0215, 0.0848, -0.1745, 0.981, -0.0614, 0.0554, -0.9822, -0.1795, -0.007, 0, 0, 0,
          1,
        ],
        [
          0.8871, -0.3406, -0.3116, 0.0426, -0.126, -0.828, 0.5464, -0.0259, -0.4441, -0.4454, -0.7774, 0.0331, 0, 0, 0,
          1,
        ],
        [
          0.4198, -0.478, -0.7716, 0.0752, -0.6524, -0.7499, 0.1096, 0.0006, -0.631, 0.4574, -0.6266, 0.0153, 0, 0, 0,
          1,
        ],
        [
          -0.2446, -0.3563, -0.9018, 0.0855, -0.8967, -0.2707, 0.3502, -0.0296, -0.3689, 0.8943, -0.2533, -0.0075, 0, 0,
          0, 1,
        ],
        [
          -0.6081, -0.1504, -0.7795, 0.0679, -0.7862, -0.0221, 0.6176, -0.0577, -0.1101, 0.9884, -0.1049, -0.0115, 0, 0,
          0, 1,
        ],
        [-0.6222, 0.0584, -0.7807, 0.053, -0.6866, 0.4383, 0.58, -0.052, 0.3761, 0.8969, -0.2326, 0.0022, 0, 0, 0, 1],
        [
          -0.6154, 0.1393, -0.7758, 0.0476, -0.4571, 0.7388, 0.4952, -0.0408, 0.6422, 0.6593, -0.391, 0.0029, 0, 0, 0,
          1,
        ],
        [
          -0.7817, 0.2013, -0.5903, 0.0387, -0.3607, 0.6262, 0.6912, -0.0457, 0.5088, 0.7532, -0.4169, -0.011, 0, 0, 0,
          1,
        ],
        [
          -0.7739, 0.3605, -0.5207, 0.0347, -0.3098, 0.5015, 0.8078, -0.0458, 0.5523, 0.7865, -0.2765, -0.0321, 0, 0, 0,
          1,
        ],
        [
          -0.5938, 0.4608, -0.6596, 0.0386, -0.3772, 0.5646, 0.7341, -0.0351, 0.7107, 0.6847, -0.1614, -0.0495, 0, 0, 0,
          1,
        ],
        [
          -0.4086, 0.2743, -0.8705, 0.0544, -0.4676, 0.7562, 0.4578, -0.0286, 0.7838, 0.5941, -0.1807, 0.0113, 0, 0, 0,
          1,
        ],
        [
          -0.2681, -0.0585, -0.9616, 0.0601, -0.5304, 0.8422, 0.0966, -0.006, 0.8042, 0.5359, -0.2569, 0.016, 0, 0, 0,
          1,
        ],
        [
          -0.0901, -0.3115, -0.946, 0.0591, -0.5447, 0.8106, -0.215, 0.0134, 0.8338, 0.4959, -0.2427, 0.0152, 0, 0, 0,
          1,
        ],
        [0.1229, -0.5348, -0.836, 0.0522, -0.4768, 0.707, -0.5223, 0.0326, 0.8704, 0.4628, -0.1681, 0.0105, 0, 0, 0, 1],
        [0.3276, -0.7148, -0.6179, 0.0386, -0.3089, 0.537, -0.785, 0.049, 0.8929, 0.448, -0.0449, 0.0028, 0, 0, 0, 1],
        [
          0.4825, -0.8171, -0.3156, 0.0197, -0.0688, 0.3238, -0.9436, 0.0589, 0.8732, 0.477, 0.1001, -0.0062, 0, 0, 0,
          1,
        ],
        [0.554, -0.8324, 0.016, -0.001, 0.1686, 0.0934, -0.9812, 0.0613, 0.8153, 0.5463, 0.1921, -0.012, 0, 0, 0, 1],
        [
          0.5411, -0.7812, 0.3114, -0.0194, 0.3414, -0.1344, -0.9303, 0.0581, 0.7686, 0.6097, 0.194, -0.0121, 0, 0, 0,
          1,
        ],
        [
          0.4673, -0.6951, 0.5463, -0.0341, 0.4508, -0.3441, -0.8236, 0.0514, 0.7605, 0.6312, 0.1526, -0.0095, 0, 0, 0,
          1,
        ],
        [
          0.3475, -0.5978, 0.7224, -0.0451, 0.5184, -0.5195, -0.6793, 0.0424, 0.7814, 0.6105, 0.1294, -0.0081, 0, 0, 0,
          1,
        ],
        [
          0.2022, -0.5185, 0.8308, -0.0519, 0.5432, -0.6465, -0.5357, 0.0335, 0.8149, 0.5597, 0.1509, -0.0094, 0, 0, 0,
          1,
        ],
        [
          -0.3274, -0.9445, -0.0264, 0.016, 0.6416, -0.2427, 0.7276, -0.0448, -0.6936, 0.2214, 0.6855, -0.0495, 0, 0, 0,
          1,
        ],
        [
          -0.3274, -0.9445, -0.0264, 0.016, 0.6416, -0.2427, 0.7276, -0.0448, -0.6936, 0.2214, 0.6855, -0.0495, 0, 0, 0,
          1,
        ],
      ],
    },
  ];
  function hdReg() {
    if (hdReg.ok) return;
    const G = window.GamePlayers3d && GamePlayers3d.G;
    if (!G || !G.T || !G.clip || !G.clip('idle')) return;
    const T = G.T;
    for (const c of HDSW) {
      const tr = c.tr.map(([nm, st, v]) => {
        const n = v.length / st,
          ts = Array.from({ length: n }, (_, i) => i / 30);
        return st === 4 ? new T.QuaternionKeyframeTrack(nm, ts, v) : new T.VectorKeyframeTrack(nm, ts, v);
      });
      G.addClip(c.name, new T.AnimationClip(c.name, c.sec, tr), {
        loop: false,
        rel: { batload: 0.99, bat2: 0.24 }[c.name],
        prop: ['bat', 0, 1],
        bat_in_handR: c.g,
      });
    }
    hdReg.ok = 1;
  }

  // Home Run Derby: the ball flies away
  function startFly(c, p0) {
    try {
      window.PP && PP.hit('bat');
    } catch (error) {
      report(error);
    } // hit
    const d = dirV(c.dir),
      dist = c.dist * FT,
      apexBase =
        c.kind === 'pop'
          ? Math.max(25, dist * 0.9)
          : c.kind === 'ground'
            ? 0.6
            : (Math.tan((c.ang * Math.PI) / 180) * dist) / 4;
    const T1 =
      c.kind === 'ground'
        ? Math.min(1.5, 0.5 + dist / 38)
        : c.kind === 'pop'
          ? 2.7
          : c.kind === 'hr'
            ? clamp(1.1 + dist / 58, 1.2, 3.1)
            : clamp(0.8 + dist / 60, 1.1, c.kind === 'foul' ? 2 : 2.5); // it lands and rolls before the next pitch
    W.fly = {
      c,
      p0,
      land: [d[0] * dist, d[1] * dist],
      apex: clamp(apexBase, 0.6, 60),
      T1,
      t0: performance.now(),
      last: 0,
      hr: c.kind === 'hr',
    };
    W.ring.visible = false;
    W.trail.clear();
    if (L.state && W.who) W.trail.color(colOf(L.state, W.who));
    crack(c.perfect ? 1 : 0.6);
    if (c.kind === 'hr' || c.perfect)
      setTimeout(() => roar(c.kind === 'hr' ? 3.2 : 1.5, c.kind === 'hr' ? 0.28 : 0.12), 120);
  }

  // Home Run Derby: the pitcher throws
  /* the pitcher's own arm throws: the move starts early enough that the ball leaves the hand on time */
  let throwMove = null;
  function throwing(pt, sNow) {
    const r = W.figures3D && W.pitcher && W.figures3D[W.pitcher];
    if (!r || !window.GamePlayers3d || !GamePlayers3d.ready) return null;
    if (!throwMove) {
      throwMove = { at: 0.6 };
      GamePlayers3d.load().then(g => {
        if (g && g.ANIMS && g.ANIMS.throw) throwMove.at = g.ANIMS.throw.at;
      });
    }
    const early = pt.rel - sNow;
    if (W.throwK !== pt.k && early <= throwMove.at * 1000 && early > -200) {
      W.throwK = pt.k;
      TM.act3(W, W.pitcher, 'throw', { then: 'idle', from: Math.max(0, throwMove.at - early / 1000), yaw: 0 });
    }
    if (W.pc) W.pc.position.y = 0.25;
    r.wrap.updateMatrixWorld(true);
    return early > 0 ? r.p.handPos('R') : null;
  }

  // Home Run Derby: one frame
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
    if (!W.opened && drawn()) {
      W.opened = true;
      const h = W.el.querySelector('.hdhud');
      if (h && L.state && L.state.key === 'tvderby') paint(h, hud(L.state));
    }
    const dt = Math.min(0.05, (now - (W.last || now)) / 1000);
    W.last = now;
    const T = W.T,
      S = L.state;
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
    const p = S && S.key === 'tvderby' && S.pub,
      sNow = L.now();
    if (!W.syncT || now - W.syncT > 20000) {
      W.syncT = now;
      TM.sync && TM.sync(5);
    }
    // the pitch in the air
    // a hit decided early waits here until the ball reaches the bat on this TV, then turns around
    if (W.pend && p && p.pitch && sNow >= W.pend.show) {
      const pd = W.pend;
      W.pend = null;
      if (!W.swingT) W.swingT = performance.now() - 120;
      startFly(pd.c, pitchPos(p.pitch, pd.show));
      if (pd.c.kind === 'hr')
        setTimeout(() => {
          L.sfx('win');
        }, 700);
    }
    // the HUD pops the result on that same frame (not on the next 150 ms repaint)
    if (p && p.phase === 'result' && p.last && !W.pend && W.hudK !== p.last.k) {
      const c = p.last,
        fl = ['hr', 'hit', 'pop', 'ground', 'foul'].includes(c.kind),
        until = fl ? c.show || 0 : Math.max(p.pitch ? p.pitch.at : 0, c.show || 0) + 150;
      if (sNow >= until) {
        W.hudK = c.k;
        const h = W.el.querySelector('.hdhud');
        if (h) paint(h, hud(S));
      }
    }
    if (p && p.pitch && !W.fly && (p.phase === 'pitch' || W.pend || (p.phase === 'result' && W.missK === p.pitch.k))) {
      const pt = p.pitch,
        k = (sNow - pt.rel) / pt.t,
        wu = p.windup || 1700,
        u = 1 - (pt.rel - sNow) / wu;
      // the wind-up: bar on the HUD, pitcher rocks back and kicks, ball shows in the hand, then a click as it leaves the hand
      const wb = W.el.querySelector('.hdwbar i');
      if (wb) wb.style.width = Math.round(clamp(u, 0, 1) * 100) + '%';
      const arm = throwing(pt, sNow);
      if (W.pc && !arm) {
        if (k < 0 && u > 0) {
          W.pc.position.y = 0.25 + 0.22 * Math.sin(clamp(u, 0, 1) * Math.PI);
          W.pc.rotation.x = -0.25 * Math.sin(clamp(u, 0, 1) * Math.PI);
        } else if (k >= 0 && k < 0.35) {
          W.pc.position.y = 0.25;
          W.pc.rotation.x = 0.35 * Math.sin((k / 0.35) * Math.PI);
        } else {
          W.pc.position.y = 0.25;
          W.pc.rotation.x = 0;
        }
      }
      if (k >= 0 && W.relK !== pt.k) {
        W.relK = pt.k;
        if (k < 0.5) {
          click();
          const g = document.createElement('div');
          g.className = 'hdgo';
          g.textContent = 'PITCH!';
          W.el.appendChild(g);
          setTimeout(() => g.remove(), 650);
        }
      }
      if (k < 0 && u > 0.55) {
        W.ball.visible = true;
        if (arm) W.ball.position.copy(arm);
        else W.ball.position.set(HAND[0], HAND[1] + 0.25 * Math.sin(clamp(u, 0, 1) * Math.PI), HAND[2]);
        W.bsh.visible = false;
      } else if (k >= 0 && k < 1.5) {
        const q = pitchPos(pt, sNow);
        W.ball.visible = true;
        W.ball.position.set(q[0], q[1], q[2]);
        W.bsh.visible = true;
        W.bsh.position.set(q[0], 0.05, q[2]);
      } else if (k >= 1.5) {
        W.ball.visible = false;
        W.bsh.visible = false;
      } else {
        W.ball.visible = false;
        W.bsh.visible = false;
      }
      // the timing ring on the ground at the plate closes in as the ball arrives
      if (k > 0 && k < 1) {
        W.ring.visible = true;
        const s = 0.3 + (1 - k) * 1.6;
        W.ring.scale.set(s, s, s);
        W.ring.position.set(PLATE[0] + pt.x, 0.06, PLATE[2]);
        W.ring.material.opacity = 0.25 + 0.6 * k;
      } else W.ring.visible = false;
    }
    // the hit ball
    const f = W.fly;
    if (f) {
      const t = (now - f.t0) / 1000,
        k = clamp(t / f.T1, 0, 1);
      let x, y, z;
      if (k < 1) {
        x = f.p0[0] + (f.land[0] - f.p0[0]) * k;
        z = f.p0[2] + (f.land[1] - f.p0[2]) * k;
        y = f.p0[1] * (1 - k) + 4 * f.apex * k * (1 - k) + 0.08;
        if (f.c.kind === 'ground') {
          // a grounder skips and slows
          const g = 1 - Math.pow(1 - k, 1.5);
          x = f.p0[0] + (f.land[0] - f.p0[0]) * g;
          z = f.p0[2] + (f.land[1] - f.p0[2]) * g;
          y =
            0.08 +
            (k < 0.12
              ? f.p0[1] * (1 - k / 0.12)
              : Math.abs(Math.sin(((k - 0.12) / 0.88) * Math.PI * 4)) * 0.75 * Math.pow(1 - k, 1.3));
        }
      } else {
        const t2 = t - f.T1,
          b = f.hr
            ? 0
            : f.c.kind === 'ground'
              ? 0
              : [
                  [0, 0.8, 1],
                  [0.8, 0.55, 0.42],
                  [1.35, 0.36, 0.17],
                  [1.71, 0.22, 0.06],
                ].reduce(
                  (h, q) =>
                    t2 >= q[0] && t2 < q[0] + q[1]
                      ? ((4 * q[2] * 2 * (t2 - q[0])) / q[1]) * (1 - (t2 - q[0]) / q[1])
                      : h,
                  0,
                ),
          v0 =
            Math.min(16, Math.hypot(f.land[0], f.land[1]) / f.T1) *
            (f.c.kind === 'pop' ? 0.15 : f.c.kind === 'ground' ? 0.12 : 0.5),
          rl = f.hr ? 0 : v0 * 0.7 * (1 - Math.exp(-t2 / 0.7)),
          // keeps rolling at the speed it lands
          d = dirV(f.c.dir);
        x = f.land[0] + d[0] * rl;
        z = f.land[1] + d[1] * rl;
        y = f.hr ? Math.max(0.1, 4 - t2 * 6) : 0.08 + b;
        if (!f.landed) {
          f.landed = true;
          if (f.hr) {
            /* fireworks go up behind the wall, first where the ball went out and then round the park */
            const at = (a, up, when, size) => {
              const v = dirV(a),
                r = fenceFt(clamp(a, -45, 45)) * FT + 20;
              return { x: v[0] * r, y: up, z: v[1] * r, at: when, size };
            };
            W.sparks.go([
              at(f.c.dir - 7, 25, 0, 15),
              at(f.c.dir + 8, 30, 0.15, 18),
              at(-6, 30, 0.55, 18),
              at(10, 26, 0.8, 16),
              at(2, 33, 1.15, 20),
              at(-14, 27, 1.5, 18),
              at(8, 31, 1.8, 18),
            ]);
          }
          if (!f.hr) thud();
          else if (S && S.pub) {
            const h9 = W.el.querySelector('.hdhud');
            if (h9) paint(h9, hud(S));
          }
          W.ring.visible = true;
          W.ring.position.set(f.land[0], 0.06, f.land[1]);
          W.ring.scale.set(1.4, 1.4, 1.4);
          W.ring.material.opacity = 0.9;
        }
      }
      W.ball.visible = true;
      W.ball.position.set(x, y, z);
      W.bsh.visible = true;
      W.bsh.position.set(x, 0.05, z);
      W.bz = Math.max(1, W.cam.position.distanceTo(W.ball.position) * 0.12);
      W.ball.scale.setScalar(W.bz);
      W.bsh.scale.setScalar(Math.max(1, W.bz * 0.8));
      W.ball.position.y += 0.1 * (W.bz - 1); // big enough to follow from the sofa
      if (k < 1) W.trail.push(x, W.ball.position.y, z, W.cam, W.bz);
      f.ft = Math.round(Math.hypot(x, z) / FT);
      // camera chases the ball, then holds on where it landed
      const look = new T.Vector3(x, Math.max(1, y * 0.85), z),
        back = new T.Vector3(x * 0.7, Math.max(4, y * 0.6 + 4), z * 0.7 + 13); // closer behind the ball
      if (f.hr && f.landed) look.y = 17; // up to the fireworks
      W.camT = [back, look];
      if (f.hr && f.landed && k >= 1 && t - f.T1 > 1.1 && W.bx3 && W.who && W.figures3D && W.figures3D[W.who]) {
        /* then the batter cheers, not an empty outfield */
        if (!f.cut) {
          f.cut = 1;
          const r = W.figures3D[W.who];
          r.yaw = 0.3;
          r.wrap.visible = true;
          TM.act3(W, W.who, 'celebrate', { then: 'cheer', yaw: 0.3 });
          if (W.pc) W.pc.visible = false;
          camTo([0.7, 1.55, 4.3], [0.7, 1.2, 0], true);
        } else camTo([0.7, 1.5, 3.9], [0.7, 1.2, 0]);
        W.ball.visible = false;
        W.bsh.visible = false;
        W.ring.visible = false;
        W.trail.clear();
      }
    } else {
      W.trail.clear();
      if (W.bz) {
        W.bz = 0;
        W.ball.scale.setScalar(1);
        W.bsh.scale.setScalar(1);
      }
    }
    W.gaze = W.ball.visible ? W.ball.position : null; // the batter watches the pitch in and the ball out
    // the bat: ready over the shoulder, or the swing (about a quarter of a second, then follow-through)
    const sw = W.swingT ? (now - W.swingT) / 1000 : -1,
      B = W.bat;
    B.visible = !W.bx3; // the 3D batter holds their own bat
    if (sw >= 0 && sw < 1.2) {
      const k = clamp(sw / 0.2, 0, 1),
        e = 1 - Math.pow(1 - k, 3);
      B.rotation.set(
        0.15 + 0.25 * e,
        2.3 - 4.6 * e - (sw > 0.2 ? Math.min(0.5, (sw - 0.2) * 2) : 0),
        1.0 + 0.5 * Math.sin(e * Math.PI) - 0.3 * e,
      );
    } else {
      const b = Math.sin(now / 300) * 0.04;
      B.rotation.set(-0.35 + b, 2.0, 0.45);
    }
    if (W.bx3 && W.figures3D)
      for (const r of Object.values(W.figures3D)) {
        const pb = r.p.props && r.p.props.bat;
        if (!pb) continue;
        const rd = r.wrap.visible && r.p.anim === 'batready' && sw < 0;
        pb.visible = r.p.propK === 'bat' && !rd;
        if (rd) {
          r.wrap.updateMatrixWorld(true);
          const hp = r.p.handPos('R');
          if (hp) {
            B.visible = true;
            B.position.copy(hp);
            B.rotation.set(W.bra != null ? W.bra : 0.55, 0, W.brz != null ? W.brz : 0.8);
          }
        } else if (
          r.wrap.visible &&
          W.who &&
          W.figures3D[W.who] === r &&
          !['batready', 'batload', 'bat2', 'happy'].includes(r.p.anim)
        ) {
          pb.visible = false;
          r.wrap.updateMatrixWorld(true);
          const up = r.p.anim === 'celebrate',
            hp = r.p.handPos('L');
          if (hp) {
            B.visible = true;
            B.position.copy(hp);
            const q = up ? [0.2, 0, 0.6] /* off the face */ : [2.25, 0, 0.3];
            B.rotation.set(q[0], q[1], q[2]);
          }
        } // bat hangs from the hand between swings
      }
    W.sparks.tick(dt);
    if (W.camT) {
      const kk = Math.min(1, dt * (W.fly ? 3.2 : 2.4));
      W.camP.lerp(W.camT[0], kk);
      W.camL.lerp(W.camT[1], kk);
    }
    {
      // longer lens while batting: the pitcher looks bigger, the batter keeps their size
      const cl = W.closeOn && !W.fly,
        f0 = cl ? HDF : 50,
        f = W.fovSnap ? f0 : W.cam.fov + (f0 - W.cam.fov) * Math.min(1, dt * 6);
      W.fovSnap = 0;
      if (Math.abs(f - W.cam.fov) > 0.01) {
        W.cam.fov = f;
        W.cam.updateProjectionMatrix();
      }
    }
    W.cam.position.copy(W.camP);
    W.cam.lookAt(W.camL);
    // the distance counter on the HUD follows the ball
    const dEl = W.el.querySelector('.hddist b');
    if (dEl && W.fly) {
      const v = String(W.fly.ft || 0);
      if (dEl.textContent !== v) dEl.textContent = v;
    }
    if (window.batchDrawing) window.batchDrawing(W.T, W.scene);
    W.R.render(W.scene, W.cam);
  }

  // Home Run Derby: the bat, the glove and the crowd
  function crack(v) {
    try {
      const a = L.ac && L.ac();
      if (!a || L.muted) return;
      const n = a.currentTime,
        b = a.createBuffer(1, Math.floor(a.sampleRate * 0.09), a.sampleRate),
        ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 5);
      const s = a.createBufferSource();
      s.buffer = b;
      const fl = a.createBiquadFilter();
      fl.type = 'bandpass';
      fl.frequency.value = 2400;
      fl.Q.value = 0.8;
      const g = a.createGain();
      g.gain.value = 0.9 * v;
      s.connect(fl).connect(g).connect(a.destination);
      s.start(n);
      const o = a.createOscillator(),
        og = a.createGain();
      o.frequency.setValueAtTime(900, n);
      o.frequency.exponentialRampToValueAtTime(300, n + 0.06);
      og.gain.setValueAtTime(0.25 * v, n);
      og.gain.exponentialRampToValueAtTime(0.001, n + 0.08);
      o.connect(og).connect(a.destination);
      o.start(n);
      o.stop(n + 0.1);
    } catch (error) {
      report(error);
    }
  }
  function click() {
    try {
      const a = L.ac && L.ac();
      if (!a || L.muted) return;
      const n = a.currentTime,
        o = a.createOscillator(),
        g = a.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(1500, n);
      o.frequency.exponentialRampToValueAtTime(700, n + 0.05);
      g.gain.setValueAtTime(0.35, n);
      g.gain.exponentialRampToValueAtTime(0.001, n + 0.07);
      o.connect(g).connect(a.destination);
      o.start(n);
      o.stop(n + 0.08);
    } catch (error) {
      report(error);
    }
  }
  function thud() {
    try {
      const a = L.ac && L.ac();
      if (!a || L.muted) return;
      const n = a.currentTime,
        o = a.createOscillator(),
        g = a.createGain();
      o.frequency.setValueAtTime(160, n);
      o.frequency.exponentialRampToValueAtTime(60, n + 0.12);
      g.gain.setValueAtTime(0.3, n);
      g.gain.exponentialRampToValueAtTime(0.001, n + 0.15);
      o.connect(g).connect(a.destination);
      o.start(n);
      o.stop(n + 0.16);
    } catch (error) {
      report(error);
    }
  }
  function roar(sec, vol) {
    try {
      const a = L.ac && L.ac();
      if (!a || L.muted) return;
      const n = a.currentTime,
        b = a.createBuffer(1, Math.floor(a.sampleRate * sec), a.sampleRate),
        ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) {
        const k = i / ch.length;
        ch[i] = (Math.random() * 2 - 1) * Math.min(1, k * 6) * Math.pow(1 - k, 1.4);
      }
      const s = a.createBufferSource();
      s.buffer = b;
      const fl = a.createBiquadFilter();
      fl.type = 'bandpass';
      fl.frequency.value = 900;
      fl.Q.value = 0.5;
      const g = a.createGain();
      g.gain.value = vol;
      s.connect(fl).connect(g).connect(a.destination);
      s.start(n);
    } catch (error) {
      report(error);
    }
  }

  // Home Run Derby: where the camera is
  function camTo(p, l, snap) {
    const T = W.T;
    W.camT = [new T.Vector3(...p), new T.Vector3(...l)];
    if (snap) {
      W.camP.copy(W.camT[0]);
      W.camL.copy(W.camT[1]);
    }
  }
  const HDF = 20,
    HDC = [
      [1, 2.05, 9.6],
      [-0.05, 0.3, -18],
    ],
    CLOSE = () => W && W.cam.aspect >= 1;
  let BATCAM = [
    [0.55, 2.3, 6.2],
    [-0.2, 1.1, -18],
  ]; // mirrored when the 3D batter stands in the other box
  window.mirrorBatter = () => {
    const q = L.state && L.state.key === 'tvderby' && L.state.pub,
      l = q && q.last;
    return !!(W && q && q.phase === 'result' && l && l.kind === 'hr' && !(W.fly && W.fly.c.k === l.k && W.fly.landed));
  }; // the home run counts when it clears the wall

  // Home Run Derby: whose turn it is
  function sync(S) {
    window.resultDelay = window.mirrorBatter;
    const p = S.pub,
      cur = p.P[p.cur],
      ph = p.phase;
    // a TV that joins late doesn't replay old swings; the pitch in the air right now still counts
    if (W.seenK === 0 && p.k && ph !== 'result') W.seenK = ph === 'pitch' ? p.k - 1 : p.k;
    drawSB(S);
    // figures: the batter at the plate, the next one up pitching
    const pitcher = p.P.length > 1 ? p.P[(p.cur + 1) % p.P.length] : cur === 'p1' ? 'p2' : 'p1';
    if (ph !== 'setup' && ph !== 'end') {
      const g3b = window.GamePlayers3d && GamePlayers3d.ready,
        bt = W.F.setFig(
          cur,
          g3b ? 'batready' : 'happy',
          g3b ? { h: 1.75, yaw: -Math.PI / 2, prop: 'bat' } : { h: 1.75, yaw: Math.PI / 2 },
        );
      /* */ if (g3b) {
        BATCAM =
          W.cam && W.cam.aspect < 1
            ? [
                [0, 2.05, 5.0],
                [-0.8, -0.3, -18],
              ]
            : CLOSE()
              ? HDC
              : [
                  [0.4, 1.9, 3.8],
                  [-0.45, -0.4, -18],
                ];
        if (!W.bx3) {
          W.bx3 = -0.7;
          try {
            camTo(BATCAM[0], BATCAM[1], true);
          } catch (error) {
            report(error);
          } // snap
        }
      }
      bt.position.set(W.bx3 || -0.95, 0, 0.3);
      if (g3b && W.figures3D && W.figures3D[cur]) {
        const r9 = W.figures3D[cur];
        r9.p.root.scale.x = -Math.abs(r9.p.root.scale.x);
        r9.yaw = W.fly && W.fly.cut && ph === 'result' ? 0.3 : 2.2;
      } // mirrored = right-handed
      const pc = W.F.setFig(pitcher, 'happy', { h: 1.75, yaw: 0 });
      pc.position.set(0.05, 0.25, -MOUND - 0.35);
      W.pc = pc;
      W.pitcher = pitcher;
      if (W.who !== cur) {
        W.who = cur;
        TM.act3(W, cur, 'batready');
      }
      W.F.hideAll([cur, pitcher]);
    } else W.F.hideAll();
    if (ph === 'pitch' && p.pitch && W.pk !== p.pitch.k) {
      hdReg();
      W.pk = p.pitch.k;
      W.swingT = 0;
      W.ld = 0;
      clearTimeout(W.ldT);
      {
        const pk = p.pitch.k,
          wait = Math.max(0, p.pitch.rel - L.now() - 250);
        W.ldT = setTimeout(() => {
          if (W && W.pk === pk && !W.swingT && !W.ld && W.bx3) {
            W.ld = 1;
            (hdReg(), TM.act3(W, cur, 'batload', { then: 'stay' }));
          }
        }, wait);
      }
      W.fly = null;
      W.pend = null;
      W.missK = 0;
      camTo(BATCAM[0], BATCAM[1], true);
      W.fovSnap = 1;
      if (W.bx3) TM.act3(W, cur, 'batready', { then: 'batready' });
      L.sfx('whoosh');
    }
    if (ph === 'result' && p.last && p.last.k > W.seenK) {
      W.seenK = p.last.k;
      const c = p.last;
      if (['hr', 'hit', 'foul', 'pop', 'ground'].includes(c.kind)) {
        if (p.pitch && c.show) W.pend = { c, show: c.show };
        else {
          if (!W.swingT) W.swingT = performance.now();
          startFly(c, p.pitch ? pitchPos(p.pitch, p.pitch.at) : PLATE);
          if (c.kind === 'hr' && window.GamePlayers3d && GamePlayers3d.ready)
            setTimeout(() => {
              if (W) TM.act3(W, cur, 'celebrate', { then: 'batready' });
            }, 900);
          if (c.kind === 'hr')
            setTimeout(() => {
              L.sfx('win');
            }, 700);
        }
      } else {
        W.missK = c.k;
        if (c.kind === 'miss' && window.GamePlayers3d && GamePlayers3d.ready)
          setTimeout(() => {
            if (W) TM.act3(W, cur, 'sulk', { then: 'batready' });
          }, 700);
        if (c.kind === 'miss' && !W.swingT) W.swingT = performance.now();
        L.sfx(c.kind === 'take' ? 'pop' : 'wrong');
      }
    }
    if (ph === 'turn' || ph === 'tally' || ph === 'setup' || ph === 'end') {
      W.fly = null;
      W.pend = null;
      W.ball.visible = false;
      W.bsh.visible = false;
      W.ring.visible = false;
    }
    {
      const on = CLOSE() && window.GamePlayers3d && GamePlayers3d.ready && (ph === 'pitch' || ph === 'result');
      if (on && !W.closeOn) W.fovSnap = 1;
      W.closeOn = on;
    }
    if (ph === 'setup' || ph === 'end') camTo([0, 30, 34], [0, 0, -60], !W.camT);
    else if (ph === 'turn' || ph === 'tally') camTo([2.6, 2.2, 7.5], [-0.6, 1.1, -4]);
    else if (!W.fly) camTo(BATCAM[0], BATCAM[1]);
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

  // Home Run Derby: the score
  const chip = c =>
    c.kind === 'hr'
      ? `<i class="hr">HR</i>`
      : c.kind === 'take'
        ? `<i class="out">–</i>`
        : `<i class="out">${c.kind === 'miss' ? 'K' : c.kind === 'foul' ? 'F' : '•'}</i>`;
  const popOf = c =>
    c.kind === 'hr'
      ? ['hr', 'HOME RUN!', c.dist + ' ft']
      : c.kind === 'miss'
        ? ['miss', 'STRIKE', c.late ? 'A little late' : 'A little early']
        : c.kind === 'take'
          ? ['miss', 'No swing', 'Swing when it reaches the plate']
          : c.kind === 'foul'
            ? ['foul', 'FOUL', c.dir < 0 ? 'Way early, pulled foul' : 'Way late, sliced foul']
            : c.kind === 'pop'
              ? ['foul', 'Pop up', c.dist + ' ft']
              : c.kind === 'ground'
                ? ['foul', 'Grounder', c.off < 0 ? 'A bit early' : 'A bit late']
                : ['', 'Base hit', c.dist + ' ft, short of the wall'];
  function hud(S) {
    const p = S.pub,
      cur = p.P[p.cur],
      ph = p.phase;
    if (ph === 'setup')
      return `<div class="hdsetup"><h1>Home Run Derby</h1><p>${p.pitches} pitches each. Swing your phone like a bat when the ball reaches the plate. Early pulls to the left, late goes right. Most home runs wins.</p>
      <div class="ppl">${p.P.map(s => `<div>${L.fig(s, 'happy')}${nm(S, s)}</div>`).join('')}</div><p class="pill">${nm(S, p.P[0])} presses Start</p></div>`;
    const board = `<div class="hdboard"><h3>Home runs</h3>${p.P.map(s => `<div class="${s === cur ? 'cur' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nm(S, s)}</span><b>${p.hr[s] || 0}</b></div>`).join('')}</div>`;
    const balls = `<div class="hdballs">${Array.from({ length: p.pitches }, (_, i) => (p.res[i] && !(i === p.res.length - 1 && window.mirrorBatter()) ? chip(p.res[i]) : `<i class="${i === p.n ? 'now' : ''}"></i>`)).join('')}</div>`;
    const ban = `<div class="hdban${ph === 'turn' ? ' in' : ''}" style="--pc:${colOf(S, cur)}">${L.av(cur)}<div><b>${nm(S, cur)}</b><span>Pitch ${Math.min(p.n + 1, p.pitches)} of ${p.pitches} · ${p.hr[cur] || 0} home run${p.hr[cur] === 1 ? '' : 's'}</span>${balls}</div></div>`;
    const SB = window.ScorePanel
      ? ScorePanel.turn(S, {
          title: 'Home Run Derby',
          goal: `${p.pitches} pitches each · most home runs wins`,
          col: colOf,
          score: s => p.hr[s] || 0,
          sub: (s, on) => (on ? `Pitch ${Math.min(p.n + 1, p.pitches)} of ${p.pitches}` : 'home runs'),
          tag: 'Batting',
        })
      : ''; // shared score panel
    if (ph === 'turn')
      return (
        (SB ? SB + balls.replace('hdballs', 'hdballs score-panel-balls') : ban + board) +
        `<div class="hdup" style="--pc:${colOf(S, cur)}">${L.full ? L.full(cur, 'happy') : ''}<b>${nm(S, cur)}</b><span>Batter up! ${p.pitches} pitches</span></div>`
      );
    if (ph === 'pitch') {
      const pt = p.pitch,
        thrown = pt && L.now() > pt.rel;
      // a clear wind-up (bar fills as the pitcher winds up), then PITCH! the moment the ball leaves the hand
      return (
        (SB ? SB + balls.replace('hdballs', 'hdballs score-panel-balls') : ban + board) +
        (thrown ? `<div class="hdpitch">${esc(pt.name)}<b>${mph(pt.t)} mph</b></div>` : '') +
        (thrown
          ? `<div class="hdprompt go"><span class="ph"></span>Swing when it reaches you!</div>`
          : `<div class="hdprompt"><span class="ph"></span><div class="hdw"><span>${nm(S, cur)}, bat up! Wind-up…</span><div class="hdwbar"><i></i></div></div></div>`)
      );
    }
    if (ph === 'result' && p.last) {
      const c = p.last,
        [cls, big, small] = popOf(c),
        flying = ['hr', 'hit', 'pop', 'ground', 'foul'].includes(c.kind),
        landed = !W || !W.fly || W.fly.landed;
      // the result is decided at the swing, but nothing shows until the ball actually gets there on the TV
      const pt = p.pitch,
        until = flying ? c.show || 0 : Math.max(pt ? pt.at : 0, c.show || 0) + 150;
      if ((W && W.pend) || L.now() < until)
        return SB ? SB + balls.replace('hdballs', 'hdballs score-panel-balls') : ban + board;
      return (
        (SB ? SB + balls.replace('hdballs', 'hdballs score-panel-balls') : ban + board) +
        (c.perfect && !landed ? `<div class="hdperf">PERFECT!</div>` : '') +
        (flying && !landed
          ? `<div class="hddist"><b>0</b><small>ft</small></div>`
          : `<div class="hdpop ${cls}"><b>${big}</b><span>${esc(small)}</span></div>`)
      );
    }
    if (ph === 'tally') {
      const n = p.hr[cur] || 0;
      return (
        (SB || board) +
        `<div class="hdtally">${L.full ? L.full(cur, n >= 3 ? 'cheer' : n ? 'happy' : 'sad') : ''}<h2>${nm(S, cur)}: ${n} home run${n === 1 ? '' : 's'}</h2><div class="row">${p.res.map(chip).join('')}</div>${p.long[cur] ? `<p>Longest: ${p.long[cur]} ft</p>` : ''}</div>`
      );
    }
    return SB || board;
  }

  /* the words over the picture; the ballpark opens with its first full picture */
  const OPENING = '<div class="hdload">Opening the ballpark…</div>';
  const drawn = () => !W.scene.__warm || !!W.scene.__warm.shown;
  const board = S => (drawn() ? hud(S) : OPENING);

  // Home Run Derby: the game itself
  L.game('tvderby', {
    title: 'Home Run Derby',
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      if (!el.querySelector('.hdtv')) {
        el.innerHTML = `<div class="hdtv"><canvas class="hdcv"></canvas><div class="hdhud"></div></div>`;
        el.__hk = null;
        if (W) dispose();
      }
      const h = el.querySelector('.hdhud');
      if (!W) {
        if (!el.__hdLoading) {
          el.__hdLoading = 1;
          paint(h, OPENING);
          K.libs(false)
            .then(async ({ T }) => {
              if (el.isConnected) await build(el.querySelector('.hdtv'), T);
              el.__hdLoading = 0;
              if (!el.isConnected || !W) return;
              const S2 = L.state;
              if (S2 && S2.key === 'tvderby') {
                sync(S2);
                h.__hk = null;
                paint(h, board(S2));
              }
            })
            .catch(e => {
              el.__hdLoading = 0;
              console.error(e);
              paint(h, '<div class="hdload">This TV could not draw 3D</div>');
            });
        }
        return;
      }
      sync(S);
      paint(h, board(S));
      // repaint while things move (pitch thrown, ball landing)
      clearInterval(el.__hdT);
      if (S.pub.phase === 'pitch' || S.pub.phase === 'result') {
        let n = 0;
        el.__hdT = setInterval(() => {
          if (!L.state || L.state.key !== 'tvderby' || !W || ++n > 40) return clearInterval(el.__hdT);
          paint(h, board(L.state));
        }, 150);
      }
    },
    tvMsg(m, S) {
      if (m.t !== 'skin' || !W || !S || !S.pub) return;
      if (m.a === 'grip' && !m.sw && S.pub.phase === 'pitch' && !W.swingT) {
        W.held = !!m.on;
        if (m.on) {
          if (!W.ld) {
            W.ld = 1;
            (hdReg(), TM.act3(W, S.pub.P[S.pub.cur], 'batload', { then: 'stay' }));
          }
        }
        return;
      }
      if (m.a === 'grip' && m.sw && S.pub.phase === 'pitch' && !W.swingT) {
        W.swingT = performance.now();
        (hdReg(),
          TM.act3(W, S.pub.P[S.pub.cur], 'bat2', {
            then: 'batready',
            from: 0,
          })); // contact lands with the phone swing
      }
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat,
        cur = p.P[p.cur],
        mine = me === cur;
      if (p.over) {
        el.dataset.hd = '';
        return paint(
          el,
          `<div class="waitbox"><b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      }
      if (!p.P.includes(me)) {
        el.dataset.hd = '';
        return paint(el, `<div class="waitbox"><b>Watch the TV</b><span>Home Run Derby is on</span></div>`);
      }
      if (p.phase === 'setup') {
        el.dataset.hd = '';
        if (me !== p.P[0])
          return paint(
            el,
            `<div class="waitbox">${L.fig(me, 'happy')}<b>Home Run Derby</b><span>${nm(S, p.P[0])} starts the game.</span>${K.motionRow('swing', 'Tap the big button to swing.')}</div>`,
          );
        return paint(
          el,
          `<h1 class="h">Home Run Derby</h1><p class="hs">Each player gets a turn at the plate. Most home runs wins.</p><p class="hs" style="margin-top:8px">How many pitches?</p>
          <div class="hdopt">${[5, 10, 15].map(v => `<button data-a="hd-n" data-v="${v}" class="${p.pitches === v ? 'on' : ''}">${v}</button>`).join('')}</div>
          <p class="hs">Hold the ${L.onePhone ? 'big button to load up, then let go to swing when the ball reaches the plate. Early goes left, late goes right' : 'button and bring your phone back by your shoulder to load up, like a real batter. Then swing it through when the ball reaches you on the TV. Early pulls it to the left, late goes to the right. No motion? Tap the big button instead'}.</p>${K.motionRow('swing', 'Tap the big button to swing.')}<button class="btn pink" data-a="hd-go" style="margin-top:auto">Start</button>`,
        );
      }
      if (mine && p.phase === 'turn') {
        el.dataset.hd = '';
        return paint(
          el,
          `<div class="waitbox">${L.fig(me, 'happy')}<b>You're up!</b><span>${p.pitches} pitches</span><button class="btn pink" data-a="hd-ready">Ready</button>${K.motionRow('swing', 'Tap the big button to swing.')}</div>`,
        );
      }
      if (mine && (p.phase === 'pitch' || p.phase === 'result')) return bat(el, S);
      el.dataset.hd = '';
      const rank = [...p.P]
        .sort((a, b) => p.hr[b] - p.hr[a] || p.dist[b] - p.dist[a])
        .map(s => `<div>${L.av(s)}<span>${nm(S, s)}</span><b>${p.hr[s]}</b></div>`)
        .join('');
      if (mine && p.phase === 'tally')
        return paint(
          el,
          `<div class="waitbox">${L.fig(me, p.hr[me] ? 'cheer' : 'sad')}<b>${p.hr[me]} home run${p.hr[me] === 1 ? '' : 's'}</b><span>Nice batting</span></div>`,
        );
      return paint(
        el,
        `<div class="waitbox"><b>${nm(S, cur)} is batting</b><span>${p.phase === 'pitch' || p.phase === 'result' ? `Pitch ${Math.min(p.n + 1, p.pitches)} of ${p.pitches}` : ''}</span><div class="hdlist">${rank}</div></div>`,
      );
    },
    act(a, b) {
      if (a === 'hd-go') {
        K.askMotion();
        L.g('go');
      }
      if (a === 'hd-ready') {
        K.askMotion();
        L.g('ready');
      }
      if (a === 'hd-n') L.g('pitches', { v: +b.dataset.v });
    },
  });

  // Home Run Derby: the ball that comes at you on the phone
  K.on(() => {
    try {
      const S = L.state;
      if (S && S.key === 'tvderby') {
        const gm = document.getElementById('gm');
        if (gm) {
          gm.__hk = null;
          gm.dataset.hd = '';
          GameViews.tvderby.ph(gm, S);
        }
      }
    } catch (error) {
      report(error);
    }
  });

  /* the phone is the bat */
  let WT = null;
  const fb = c =>
    !c
      ? ''
      : c.kind === 'hr'
        ? `${c.perfect ? 'PERFECT! ' : ''}Home run, ${c.dist} ft`
        : c.kind === 'miss'
          ? c.late
            ? 'Strike: a little late'
            : 'Strike: a little early'
          : c.kind === 'take'
            ? 'No swing'
            : c.kind === 'foul'
              ? c.dir < 0
                ? 'Foul: early'
                : 'Foul: late'
              : `${c.kind === 'pop' ? 'Pop up' : c.kind === 'ground' ? 'Grounder' : 'Hit'}, ${c.dist} ft (${c.off < 0 ? 'a bit early' : 'a bit late'})`;
  // the view from the plate on the phone
  const FIELD = `<svg viewBox="0 0 300 520" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="hdsky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6fc3f7"/><stop offset="1" stop-color="#d6f0ff"/></linearGradient><pattern id="hdcrowd" width="24" height="16" patternUnits="userSpaceOnUse"><rect width="24" height="16" fill="#46507e"/><circle cx="5" cy="6" r="3.6" fill="#f2559a"/><circle cx="13" cy="10" r="3.6" fill="#ffd9ea"/><circle cx="20" cy="5" r="3.6" fill="#7cc8ff"/></pattern></defs><rect width="300" height="110" fill="url(#hdsky)"/><g fill="#fff"><ellipse cx="62" cy="42" rx="34" ry="12"/><ellipse cx="78" cy="33" rx="20" ry="12"/><ellipse cx="236" cy="60" rx="30" ry="10"/><ellipse cx="224" cy="52" rx="17" ry="10"/></g><rect y="92" width="300" height="48" fill="url(#hdcrowd)"/><rect y="138" width="300" height="20" fill="#1f6b3a"/><rect y="138" width="300" height="4" fill="#fff" opacity=".7"/><rect y="158" width="300" height="362" fill="#58b04a"/><g fill="#6cc25a"><path d="M0 172h300v16H0zM0 208h300v22H0zM0 256h300v30H0z"/></g><path d="M150 176L-90 420V520H390V420Z" fill="#cf8f55"/><path d="M150 204L20 330Q150 372 280 330Z" fill="#6cc25a"/><ellipse cx="150" cy="222" rx="44" ry="12" fill="#cf8f55"/><rect x="139" y="217" width="22" height="4" rx="2" fill="#fff"/><path d="M150 176L-90 420M150 176L390 420" stroke="#fff" stroke-width="3" opacity=".85"/><g fill="none" stroke="#fff" stroke-width="5"><path d="M20 334h70l-12 96h-90zM210 334h70l32 96h-90z"/></g><path d="M120 352h60l6 18-36 22-36-22z" fill="#fff" stroke="#c9cede" stroke-width="3"/></svg>`,
    BAT = `<svg viewBox="0 0 42 230"><path d="M21 4C32 4 36 13 35 28L28 150 26 212H16L14 150 7 28C6 13 10 4 21 4Z" fill="#d79a56" stroke="#2a2d3a" stroke-width="4" stroke-linejoin="round"/><path d="M14 22L18 140" stroke="#f3c791" stroke-width="5" stroke-linecap="round"/><path d="M14.500 158h13L26 212H16Z" fill="#f2559a"/><rect x="11" y="209" width="20" height="13" rx="6" fill="#c2337a" stroke="#2a2d3a" stroke-width="4"/></svg>`,
    SEAMS = `<svg viewBox="0 0 74 74"><g fill="none" stroke="#e0357f" stroke-width="3" stroke-linecap="round"><path d="M18 9Q34 37 18 65M56 9Q40 37 56 65"/><path d="M21 20l8-3M25 31l8-1M25 43l8 1M21 54l8 3M53 20l-8-3M49 31l-8-1M49 43l-8 1M53 54l-8 3" stroke-width="2.200"/></g></svg>`;
  function sign(el, word, small, cls) {
    const e = el.querySelector('.hdsign');
    if (!e) return;
    e.className = 'hdsign ' + (cls || '');
    e.innerHTML = word ? `<em>${word}</em>${small ? `<u>${esc(small)}</u>` : ''}` : '';
    if (word && e.animate)
      e.animate(
        [
          { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
          { transform: 'translate(-50%,-50%) scale(1.08)', opacity: 1, offset: 0.7 },
          { transform: 'translate(-50%,-50%)', opacity: 1 },
        ],
        { duration: 320, easing: 'ease-out' },
      );
  }
  // the pitch grows as it comes at you and reaches the plate at the same moment as on the TV
  function throwBall(el, pt) {
    const b = el.querySelector('.hdview .bl');
    if (!b || !b.animate) return;
    if (b.__a) b.__a.cancel();
    const from = pt.rel - L.now(),
      ms = Math.max(200, (pt.at || pt.rel + pt.t) - pt.rel),
      h = el.querySelector('.hdview').clientHeight;
    b.__a = b.animate(
      [
        { transform: `translateY(${-h * 0.235}px) scale(.13)`, opacity: 1 },
        { transform: `translateY(${-h * 0.18}px) scale(.3)`, opacity: 1, offset: 0.6 },
        { transform: 'none', opacity: 1, offset: 0.93 },
        { transform: `translateY(${h * 0.1}px) scale(1.25)`, opacity: 0 },
      ],
      { duration: ms * 1.075, delay: from, easing: 'linear' },
    );
  }
  function swingBat(el) {
    const t = el.querySelector('.hdview .bt');
    if (t && t.animate)
      t.animate(
        [
          { transform: 'rotate(46deg)' },
          { transform: 'rotate(-96deg) translateY(-14px)', offset: 0.45 },
          { transform: 'rotate(-120deg)', offset: 0.7 },
          { transform: 'rotate(14deg)' },
        ],
        { duration: 620, easing: 'cubic-bezier(.2,.7,.3,1)' },
      );
  }
  function hitBall(el, c) {
    const b = el.querySelector('.hdview .bl');
    if (!b || !b.animate || !['hr', 'hit', 'pop', 'ground', 'foul'].includes(c.kind)) return;
    if (b.__a) b.__a.cancel();
    const v = el.querySelector('.hdview'),
      h = v.clientHeight,
      x = Math.max(-1, Math.min(1, (c.dir || 0) / 35)) * v.clientWidth * 0.42,
      low = c.kind === 'ground';
    b.__a = b.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${x * 0.6}px,${-h * (low ? 0.16 : 0.52)}px) scale(.42)`, opacity: 1, offset: 0.5 },
        {
          transform: `translate(${x}px,${-h * (c.kind === 'hr' ? 0.62 : low ? 0.26 : 0.38)}px) scale(.1)`,
          opacity: c.kind === 'hr' ? 0 : 1,
        },
      ],
      { duration: 900, easing: 'ease-out' },
    );
  }

  // Home Run Derby: the phone's pages
  function bat(el, S) {
    const p = S.pub,
      me = L.seat,
      key = 'bat' + p.cur;
    if (el.dataset.hd !== key || !el.querySelector('.hdc')) {
      el.dataset.hd = key;
      el.__hk = null;
      el.innerHTML = `<div class="hdc"><div class="hdhd"><b></b><div class="hdballs"></div><span></span></div><div class="skpad"><div class="hdview">${FIELD}<div class="bt">${BAT}</div><div class="bl">${SEAMS}</div><div class="hdsign"></div></div><div class="hdcap"><b>Swing!</b><span></span></div></div><div class="hdres"></div><div class="hdmo"></div></div>`;
      // a swing only counts once the ball is well on its way (35%), so cocking the bat or a nervous wave during
      // the wind-up never uses the pitch up. The swing is caught as it STARTS (not after the follow-through) and sent at once.
      const can = () => {
        const s = L.state,
          pt = s && s.pub && s.pub.pitch;
        return (
          s &&
          s.key === 'tvderby' &&
          s.pub.phase === 'pitch' &&
          pt &&
          s.pub.P[s.pub.cur] === L.seat &&
          L.now() > pt.rel + pt.t * (s.pub.early || 0.35) &&
          el.__k !== pt.k
        );
      };
      const cal = () => {
        return +Saved.get('hd-cal-' + L.seat) || 0;
      };
      const go = sw => {
        const s = L.state;
        el.__k = s.pub.pitch.k;
        el.__sk = s.pub.pitch.k;
        L.g('grip', { on: 1, sw: 1 });
        L.g('swing', { at: sw.at, pow: sw.pow, how: sw.how, early: sw.early ? 1 : 0, cal: cal() });
        L.buzz && L.buzz([30, 20, 60]);
        swingBat(el);
        const r = el.querySelector('.hdres');
        if (r) r.textContent = L.onePhone ? 'Swing!' : '';
      };
      const pow = pw => {
        if (el.__sk) L.g('swpow', { k: el.__sk, pow: pw });
      };
      {
        const pad = el.querySelector('.skpad');
        let dn = null; // hold to load, swing to hit
        pad.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (K.needPerm() && !K.MO.ok && !K.MO.asked) K.askMotion();
          dn = { id: e.pointerId, t: performance.now(), at: L.now() };
          pad.classList.add('dn', 'ld');
          L.buzz && L.buzz(12);
          L.g('grip', { on: 1 });
        });
        const up = e => {
          if (!dn || e.pointerId !== dn.id) return;

          dn = null;
          pad.classList.remove('dn', 'ld');
          const s = L.state;
          if (s && s.pub && s.pub.pitch && el.__k === s.pub.pitch.k) return;
          if (!K.MO.ok && can()) {
            go({ t: performance.now(), at: Math.round(L.now()), pow: 0.75, how: 'tap' });
            return;
          }
          L.g('grip', { on: 0 });
        };
        pad.addEventListener('pointerup', up);
        pad.addEventListener('pointercancel', up);
      }
      if (WT) WT.stop();
      WT = TM.watch({
        can,
        wait: () => {
          return L.state.pub.pitch.at - L.now();
        },
        onSwing: go,
        onPower: pow,
        lo: 300,
        hi: 1800,
        thr: 300,
        early: 520,
        lead: 75,
      });
      TM.sync && TM.sync(6);
    }
    const hd = el.querySelector('.hdhd');
    hd.firstChild.textContent = `Pitch ${Math.min(p.n + 1, p.pitches)} of ${p.pitches}`;
    hd.lastChild.textContent = `${p.hr[me] || 0} home run${p.hr[me] === 1 ? '' : 's'}`;
    // the pitches so far; the newest one waits until its ball has landed
    const row = hd.querySelector('.hdballs'),
      wait = p.phase === 'result' && p.last && L.now() < Math.max(p.pitch ? p.pitch.at : 0, p.last.show || 0),
      dots = L.onePhone
        ? ''
        : Array.from({ length: p.pitches }, (_, i) =>
            p.res[i] && !(wait && i === p.res.length - 1)
              ? chip(p.res[i])
              : `<i class="${i === p.n ? 'now' : ''}"></i>`,
          ).join('');
    if (row.__h !== dots) row.innerHTML = row.__h = dots;
    const tip = el.querySelector('.hdcap span'),
      t = K.MO.ok
        ? 'Hold the button and bring the phone back by your shoulder to load up. Then swing it through like a real bat when the ball gets to you.'
        : 'Hold the button to load up. Let go to swing when the ball gets to the plate.';
    if (tip.textContent !== t) tip.textContent = t;
    if (p.phase === 'result' && p.last && el.__rk !== p.last.k) {
      el.__rk = p.last.k;
      const c = p.last;
      hitBall(el, c);
      const wait = Math.max(0, Math.max(p.pitch ? p.pitch.at : 0, c.show || 0) - L.now());
      if (c.cal != null && c.how === 'swing') {
        Saved.set('hd-cal-' + me, String(c.cal));
      }
      clearTimeout(el.__rt);
      el.__rt = setTimeout(() => {
        const r = el.querySelector('.hdres');
        if (r) r.textContent = L.onePhone ? fb(c) : '';
        const q = popOf(c);
        sign(
          el,
          c.kind === 'hr' && c.perfect ? 'PERFECT!' : q[1],
          c.kind === 'hr' ? `Home run, ${c.dist} ft` : q[2],
          c.kind === 'hr' ? 'hr' : '',
        );
        bat(el, L.state && L.state.key === 'tvderby' && L.state.pub.P[L.state.pub.cur] === me ? L.state : S);
        if (c.kind === 'hr') L.buzz && L.buzz([40, 50, 40, 50, 150]);
      }, wait);
    }
    // the pad says what the pitcher is doing, and buzzes (Android) the moment the ball leaves the hand
    const pt = p.pitch,
      pad = el.querySelector('.hdcap b');
    if (p.phase === 'pitch' && pt && el.__pk !== pt.k) {
      el.__pk = pt.k;
      const r = el.querySelector('.hdres');
      if (r) r.textContent = '';
      sign(el, '');
      throwBall(el, pt);
      clearTimeout(el.__bz);
      el.__bz = setTimeout(
        () => {
          L.buzz && L.buzz(25);
          const b = el.querySelector('.hdcap b');
          if (b) b.textContent = 'Swing!';
        },
        Math.max(0, pt.rel - L.now()),
      );
    }
    if (pad) {
      const want =
        p.phase === 'pitch' && pt && L.now() < pt.rel
          ? el.querySelector('.skpad.ld')
            ? 'Loaded!'
            : 'Hold to load'
          : el.querySelector('.skpad.ld')
            ? 'Swing!'
            : 'Hold & swing!';
      if (pad.textContent !== want) pad.textContent = want;
    }
    const mh = el.querySelector('.hdmo'),
      mr = K.motionRow('swing', 'Tap the big button to swing.');
    if (mh.__h !== mr) {
      mh.__h = mr;
      mh.innerHTML = mr;
    }
  }
})();
