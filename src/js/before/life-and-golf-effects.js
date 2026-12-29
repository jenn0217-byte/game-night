/* sounds, reactions and end beats for Life and Mini Golf */
window.EndMoments = {};

window.LifeMover = { p: null, u: 0 };
/* the sounds of Life: [kit sound, its volume] */
const LIFE_SOUNDS = {
  hub: ['tok', 0.43],
  stop: ['tok', 0.43],
  land: ['tok', 0.43],
  step: ['tap', 1],
  pay: ['coin', 1],
  cash: ['coin', 1],
  loss: ['miss', 1],
  sparkle: ['jingle', 1],
  bells: ['jingle', 1],
  baby: ['select', 1],
  choose: ['select', 1],
  house: ['ding', 1],
  retire: ['ding', 1],
  deal: ['flick', 1],
  win: ['win', 1],
  lose: ['lose', 1],
  tie: ['tie', 1],
};
const STEP_GAP = 40; // ms: a pawn that runs does not rattle
let lastStep = -Infinity;
function lifeGolfSound(name, { pitch } = {}) {
  const now = performance.now();
  if (name === 'step' && now - lastStep < STEP_GAP) return;
  if (name === 'step') lastStep = now;
  const [sound, vol] = LIFE_SOUNDS[name];
  SoundKit.play(sound, { vol, pitch });
}
window.lgBuzz = function (ms) {
  navigator.vibrate(typeof ms === 'number' ? Math.max(22, ms) : ms);
};
/* a player's plate (Life) hops or droops, and their face pops out with the matching look */
window.lgReact = function (p, mood, face, ms) {
  try {
    const element = document.querySelector('#view .gp-life .lpp.' + p);
    if (!element) return;
    element.classList.remove('lgjoy', 'lgsad');
    void element.offsetWidth;
    element.classList.add(mood === 'pout' ? 'lgsad' : 'lgjoy');
    if (face) {
      const old = element.querySelector('.lgface');
      if (old) old.remove();
      const box = document.createElement('span');
      box.className = 'lgface ' + (mood === 'pout' ? 'sad' : 'joy');
      box.innerHTML = face;
      const host = element.querySelector('.lpp-car') || element;
      host.appendChild(box);
      host.classList.add('lgfhost');
      setTimeout(() => {
        box.classList.add('out');
        setTimeout(() => {
          box.remove();
          if (!host.querySelector('.lgface')) host.classList.remove('lgfhost');
        }, 260);
      }, ms || 1500);
    }
    setTimeout(() => element.classList.remove('lgjoy', 'lgsad'), 760);
  } catch (error) {
    report(error);
  }
};
window.lgEv = function (k, t, seat, mood, face) {
  const snd =
    k === 'pay'
      ? 'pay'
      : k === 'gain'
        ? 'cash'
        : k === 'loss'
          ? 'loss'
          : k === 'life'
            ? 'sparkle'
            : k === 'baby'
              ? 'baby'
              : k === 'wed'
                ? 'bells'
                : k === 'ret'
                  ? 'retire'
                  : t === 'H'
                    ? 'house'
                    : t === 'F' || t === 'K'
                      ? 'loss'
                      : 'stop';
  setTimeout(() => lifeGolfSound(snd), 60);
  if (k === 'loss' || t === 'F') lgBuzz(24);
  if (mood) lgReact(seat, mood, face, 1500);
};
/* shrink a long game title to fit beside the header buttons instead of cutting it off */
window.lgPillSwap = function () {
  try {
    const element = document.querySelector('#view .lp-pill');
    if (!element) return;
    if (window.LifeMover && LifeMover.p && LifeMover.u > performance.now()) {
      element.classList.add('dim');
      clearTimeout(lgPillSwap.mv);
      lgPillSwap.mv = setTimeout(
        () => {
          const element = document.querySelector('#view .lp-pill');
          if (element && !(LifeMover.u > performance.now() && LifeMover.p)) {
            element.classList.remove('dim');
            lgPillSwap.t = element.textContent;
          } else lgPillSwap();
        },
        Math.max(60, LifeMover.u - performance.now() + 40),
      );
    }
    const textContent = element.textContent;
    if (lgPillSwap.t !== undefined && lgPillSwap.t !== textContent) {
      element.classList.remove('lgswap');
      void element.offsetWidth;
      element.classList.add('lgswap');
    }
    lgPillSwap.t = textContent;
  } catch (error) {
    report(error);
  }
};
window.lgFitTitle = function () {
  try {
    const element = document.querySelector('#view .gbar h1');
    if (!element) return;
    const key = innerWidth + '|' + element.textContent;
    window.lifeFaces = window.lifeFaces || {};
    const lifeFace = lifeFaces[key];
    if (lifeFace != null) {
      if (lifeFace) element.style.fontSize = lifeFace + 'px';
      return;
    }
    if (element.scrollWidth <= element.clientWidth + 1) {
      lifeFaces[key] = 0;
      return;
    }
    let fs = parseFloat(getComputedStyle(element).fontSize),
      n = 0;
    while (element.scrollWidth > element.clientWidth + 1 && fs > 14 && n < 12) {
      fs -= 1;
      element.style.fontSize = fs + 'px';
      n++;
    }
    lifeFaces[key] = fs;
  } catch (error) {
    report(error);
  }
};
/* Life end: count each plate up from cash to the final total, then carry on */
window.lgCount = function (rows, then) {
  try {
    const els = rows
      .map(([q, a, b]) => {
        const element = document.querySelector('#view .gp-life .lpp.' + q);
        return { e: element && element.querySelector('em'), pl: element, a, b };
      })
      .filter(r => r.e);
    if (!els.length || rows.every(row => row[1] === row[2])) return then();
    const T = 1500,
      startTime = performance.now(),
      f = n => (n < 0 ? '−$' : '$') + (Math.abs(Math.round(n)) * 1000).toLocaleString('en-US');
    let lt = 0;
    els.forEach(r => {
      r.e.classList.add('lgcount');
    });
    const step = () => {
      const k = Math.min(1, (performance.now() - startTime) / T),
        eased = 1 - Math.pow(1 - k, 3);
      els.forEach(r => {
        if (r.e.isConnected) r.e.textContent = f(r.a + (r.b - r.a) * eased);
      });
      if (performance.now() - lt > 90 && k < 1) {
        lt = performance.now();
        lifeGolfSound('step', { pitch: 1 + eased * 0.8 });
      }
      if (k < 1) requestAnimationFrame(step);
      else {
        lifeGolfSound('cash');
        els.forEach(r => r.e.classList.remove('lgcount'));
        setTimeout(then, 450);
      }
    };
    requestAnimationFrame(step);
  } catch (_) {
    then();
  }
};

(function () {
  const css = `
    .gp-life .lpp {
      position: relative;
    }
    .gp-life .lpp.lgjoy {
      animation: lgjoy 0.7s cubic-bezier(0.3, 1.6, 0.5, 1) both;
    }
    .gp-life .lpp.lgsad {
      animation: lgsad 0.6s ease both;
    }
    @keyframes lgjoy {
      0% {
        transform: none;
      }
      30% {
        transform: translateY(-7px) scale(1.04);
      }
      55% {
        transform: translateY(1px) scale(0.99, 1.01);
      }
      100% {
        transform: none;
      }
    }
    @keyframes lgsad {
      0%,
      100% {
        transform: none;
      }
      20% {
        transform: translateX(-4px) rotate(-1deg);
      }
      45% {
        transform: translateX(4px) rotate(1deg);
      }
      70% {
        transform: translateX(-2px);
      }
    }
    .gp-life .lp-pill.lgswap:not(.dim) {
      animation: lgswap 0.28s ease-out;
    }
    @keyframes lgswap {
      0% {
        opacity: 0.15;
        transform: translateX(-50%) translateY(4px) scale(0.96);
      }
      100% {
        opacity: 1;
        transform: translateX(-50%);
      }
    }
    .gp-life .gp-msg.show:not(.win):not(.lose):not(.sub) {
      font-size: 1.5rem;
      padding: 16px 32px;
      letter-spacing: 0.02em;
      background: #2b7be4;
      color: #fff;
      box-shadow:
        0 6px 0 #1a4fa0,
        0 12px 30px rgba(0, 0, 0, 0.35);
    }
    .gp-life .lgface {
      position: absolute;
      top: 4px;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: #fff;
      box-shadow:
        0 3px 10px rgba(0, 0, 0, 0.35),
        0 0 0 3px #ffd60a;
      z-index: 9;
      pointer-events: none;
      overflow: hidden;
      animation: lgfin 0.38s cubic-bezier(0.2, 1.5, 0.5, 1) both;
    }
    .gp-life .lgface.sad {
      box-shadow:
        0 3px 10px rgba(0, 0, 0, 0.35),
        0 0 0 3px #9aa3b5;
    }
    .gp-life .lptop .lpp:first-child .lgface {
      right: 4px;
      left: auto;
    }
    .gp-life .lptop .lpp:last-child .lgface {
      left: 4px;
      right: auto;
    }
    .gp-life .lgface {
      width: 30px;
      height: 30px;
      top: -6px;
    }
    .gp-life .lpp-t small {
      display: flex !important;
      flex-wrap: nowrap !important;
      gap: 3px;
      overflow: hidden;
      white-space: nowrap;
      max-width: 100%;
    }
    .gp-life .lpp-t small > i {
      flex: none;
      font-size: 0.62rem !important;
      padding: 1px 4px !important;
      line-height: 1.25;
    }
    .gp-life .lpp-car.lgfhost {
      position: relative;
      overflow: visible;
    }
    .gp-life .lpp-car.lgfhost > svg {
      opacity: 0;
      transition: opacity 0.15s;
    }
    .gp-life .lpp-car .lgface {
      left: 50% !important;
      right: auto !important;
      top: 50% !important;
      width: 34px;
      height: 34px;
      margin: -17px 0 0 -17px;
    }
    .gp-life .lpdk.fin .lgwait {
      visibility: hidden;
    }
    .gp-life .lgface > * {
      width: 100%;
      height: 100%;
      display: block;
    }
    .gp-life .lgface svg,
    .gp-life .lgface img {
      width: 100%;
      height: 100%;
    }
    .gp-life .lgface.out {
      animation: lgfout 0.25s ease both;
    }
    @keyframes lgfin {
      from {
        transform: scale(0.2) translateY(10px);
        opacity: 0;
      }
      to {
        transform: none;
        opacity: 1;
      }
    }
    @keyframes lgfout {
      to {
        transform: scale(0.5);
        opacity: 0;
      }
    }
    .gp-life .lpsheet {
      max-height: calc(100vh - 128px);
      max-height: calc(100dvh - 128px);
    }
    .lpbreak tbody th {
      white-space: nowrap;
      width: 28%;
    }
    body.ingame:has(.gp-life) #toast {
      top: calc(134px + env(safe-area-inset-top, 0px));
      white-space: nowrap;
      max-width: calc(100% - 24px);
    }
    .lpsheet:has([data-act="life-again"]) > .row {
      position: sticky;
      bottom: -14px;
      background: #fff;
      margin: 0 -14px -4px;
      padding: 8px 14px 4px;
      box-shadow: 0 -8px 12px -8px rgba(0, 0, 0, 0.18);
      z-index: 2;
    }
    .lpsheet:has([data-act="life-again"]) .lpbreak tr.tot > th,
    .lpsheet:has([data-act="life-again"]) .lpbreak tr.tot > td {
      position: sticky;
      bottom: 48px;
      background: #fff;
      z-index: 1;
    }
    @media (max-height: 640px) {
      .lpsheet:has([data-act="life-again"]) {
        gap: 6px;
        padding-top: 10px;
      }
      .lpsheet:has([data-act="life-again"]) h3 {
        margin: 0;
      }
      .lpsheet .lpbreak th,
      .lpsheet .lpbreak td {
        padding: 3px 5px;
      }
      .lpsheet .lpbreak {
        font-size: 0.8rem;
      }
      .lpsheet .lpfin {
        font-size: 0.72rem;
        padding: 3px 8px;
      }
      .lpsheet .lptl i {
        font-size: 0.6rem;
        padding: 1px 3px;
      }
    }
    .gp-life .lpdk.fin .gp-x[data-act="life-again"] {
      min-height: 44px;
      padding: 10px 26px;
      font-size: 0.92rem;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.14);
      color: #fff;
      margin-top: 4px;
    }
    body.ingame:has(.gp-life) .gnsent {
      top: calc(146px + env(safe-area-inset-top, 0px));
    }
    body.ingame:has(.gp-life) .gnflash {
      opacity: 0.35 !important;
    }
    @media (max-height: 600px) {
      .gp-life .lpkard {
        min-height: 0 !important;
      }
      .gp-life .lpkard .lpart {
        height: 42px !important;
      }
      .gp-life .lpkard .lph {
        padding: 4px 0;
      }
      .gp-life .lpsheet {
        gap: 6px;
        padding-top: 10px;
        padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px));
      }
      .gp-life .lpsheet h3 {
        margin: 0;
      }
    }
    body:has(> .chres) #view .gp-life .lpdk.fin {
      visibility: hidden;
    }
    .gp-life .lpcall {
      border: 0;
      border-radius: 12px;
      font-size: 1.02rem;
      padding: 9px 18px;
      text-shadow: 0 1px 0 rgba(0, 0, 0, 0.35);
      box-shadow:
        0 0 0 3px #fff,
        0 6px 16px rgba(0, 0, 0, 0.35);
      animation: lgcall 2.1s cubic-bezier(0.2, 1.4, 0.4, 1) both;
    }
    .gp-life .lpcall.pay {
      background: linear-gradient(#34c46b, #1e9a4e);
    }
    @keyframes lgcall {
      0% {
        opacity: 0;
        transform: translate(-50%, 8px) scale(1.25);
      }
      10% {
        opacity: 1;
        transform: translate(-50%, 0) scale(1);
      }
      85% {
        opacity: 1;
        transform: translate(-50%, 0) scale(1);
      }
      100% {
        opacity: 0;
        transform: translate(-50%, -10px) scale(0.96);
      }
    }
    #view:has(.lpsheet:not(.hold)) #lp-pill {
      opacity: 0;
      transition: opacity 0.2s;
    }
    .gp-life .lpp em.lgcount {
      color: #ffd60a;
      transform: scale(1.08);
      transform-origin: left center;
      display: inline-block;
      transition: transform 0.2s;
    }
    #view:has(.lpev:not(.out)) .gp-life .gp-msg.show {
      opacity: 0 !important;
      visibility: hidden;
    }
    @media (prefers-reduced-motion: reduce) {
      .gp-life .lpp.lgjoy,
      .gp-life .lpp.lgsad {
        animation: none;
      }
    }
  `;
  const style = document.createElement('style');
  style.id = 'gn-life-golf-css';
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);
})();
