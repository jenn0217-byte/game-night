/* Made by tools/one-phone-screens.js from public/games/tvwho.js. Do not edit here. */
/*
 * Guess Who? on the TV. TV: both boards from the back, only how many faces each player still has up,
 * the question and the answer. Phones: your own 24 faces and your secret person, ask (list or your
 * own words), answer YES/NO.
 */
(function () {
  const { esc } = L;
  const CAST = [
      [50, 'Leo'],
      [51, 'Maya'],
      [52, 'Walt'],
      [53, 'Zuri'],
      [54, 'Rory'],
      [55, 'Mei'],
      [56, 'Gloria'],
      [57, 'Jack'],
      [58, 'Ruby'],
      [59, 'Marcus'],
      [60, 'Skye'],
      [61, 'Frank'],
      [62, 'Lily'],
      [63, 'Andre'],
      [64, 'Rosa'],
      [65, 'Tyler'],
      [66, 'Imani'],
      [67, 'Hank'],
      [68, 'Grace'],
      [69, 'Mateo'],
      [70, 'Nia'],
      [71, 'Abe'],
      [72, 'Jasmine'],
      [73, 'Charlie'],
    ],
    QS = [
      'Is your person a woman?',
      'Is your person a man?',
      'Do they wear glasses?',
      'Do they wear a hat?',
      'Do they have a beard?',
      'Are they bald?',
      'Do they wear earrings?',
      'Do they have blue eyes?',
      'Do they have black hair?',
      'Do they have brown hair?',
      'Do they have blond hair?',
      'Do they have red hair?',
      'Do they have white hair?',
      'Is their hair long?',
      'Is their hair curly?',
      'Do they wear their hair in a bun?',
    ],
    SQ = [
      'Woman?',
      'Man?',
      'Glasses?',
      'Hat?',
      'Beard?',
      'Bald?',
      'Earrings?',
      'Blue eyes?',
      'Black hair?',
      'Brown hair?',
      'Blond hair?',
      'Red hair?',
      'White hair?',
      'Long hair?',
      'Curly hair?',
      'Hair in a bun?',
    ],
    SHEET = [
      [
        'Person',
        [
          [0, 'Woman?'],
          [1, 'Man?'],
        ],
      ],
      [
        'Face',
        [
          [2, 'Glasses?'],
          [3, 'Hat?'],
          [4, 'Beard?'],
          [6, 'Earrings?'],
          [7, 'Blue eyes?'],
        ],
      ],
      [
        'Hair',
        [
          [8, 'Black?'],
          [9, 'Brown?'],
          [10, 'Blond?'],
          [11, 'Red?'],
          [12, 'White?'],
          [5, 'Bald?'],
          [13, 'Long?'],
          [14, 'Curly?'],
          [15, 'Bun?'],
        ],
      ],
    ];
  const img = ci => `./art/who/${CAST[ci][0]}.webp`,
    nmC = ci => esc(CAST[ci][1]);
  const { playerColor, playerName } = L;
  const qL = x => (x && x.t ? esc(x.t) : esc(QS[x.q] || '')),
    qS = x => (x && x.t ? esc(x.t) : esc(SQ[x.q] || ''));
  const { paintOnce } = L;
  addStyles(`
    html.ingame:has(.gwtv) #stage {
      top: 0;
      padding: 0;
    }
    html.ingame:has(.gwtv) .tvtop,
    html.ingame:has(.gwtv) #host,
    html.ingame:has(.gwtv) #bubble {
      display: none !important;
    }
    .gwtv {
      position: absolute;
      inset: 0;
      overflow: hidden;
      font-family: "Lavi Text", ui-rounded, system-ui, sans-serif;
      color: #fff;
      background:
        url(./art/mm/wood_mid.webp) center/cover,
        #8a5530;
    }
    .gwtv .gwst {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 1920px;
      height: 1080px;
      transform: translate(-50%, -50%) scale(var(--gs, 0.6667));
    }
    .gwtv::before {
      content: "";
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 50% 40%, rgba(255, 220, 170, 0.16), rgba(40, 20, 5, 0.6) 78%);
    }
    .gwtv .gwtitle {
      position: absolute;
      left: 0;
      right: 0;
      top: 18px;
      text-align: center;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 76px;
      color: #ffc1da;
      text-shadow: 0 6px 0 #2a2035;
    }
    .gwtv .gwturn {
      position: absolute;
      left: 0;
      right: 0;
      top: 114px;
      text-align: center;
      font-size: 38px;
      font-weight: 900;
      color: #fff3da;
      text-shadow: 0 3px 0 rgba(0, 0, 0, 0.4);
    }
    .gwtv .gwb {
      position: absolute;
      top: 132px;
      width: 780px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      transition: transform 0.4s;
    }
    .gwtv .gwb.l {
      left: 60px;
      align-items: flex-start;
    }
    .gwtv .gwb.r {
      right: 60px;
      align-items: flex-end;
    }
    .gwtv .gwb.on {
      transform: translateY(-6px);
    }
    .gwtv .gwfr {
      position: relative;
      width: 100%;
      padding: 26px 24px 34px;
      border-radius: 34px;
      background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.38), transparent 10px),
        linear-gradient(0deg, rgba(10, 4, 30, 0.34), transparent 22px),
        radial-gradient(80% 70% at 30% 6%, rgba(255, 255, 255, 0.3), transparent),
        linear-gradient(170deg, color-mix(in srgb, var(--pc) 92%, #fff), color-mix(in srgb, var(--pc) 70%, #000));
      border: 6px solid #2a2035;
      box-shadow:
        0 12px 0 #2a2035,
        0 30px 50px rgba(0, 0, 0, 0.45);
    }
    .gwtv .gwb.on .gwfr {
      box-shadow:
        0 12px 0 #2a2035,
        0 0 0 10px #f2559a,
        0 30px 50px rgba(0, 0, 0, 0.45);
    }
    .gwtv .gwgrid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 14px 14px;
    }
    .gwtv .gwt {
      position: relative;
      height: 128px;
      perspective: 500px;
    }
    .gwtv .gwt i {
      position: absolute;
      inset: 0;
      border-radius: 12px;
      background: linear-gradient(180deg, #fdfbf5, #e6dfd0);
      border: 4px solid #2a2035;
      box-shadow: inset 0 -10px 0 rgba(0, 0, 0, 0.08);
      transform-origin: 50% 100%;
      transition:
        transform 0.45s cubic-bezier(0.4, 1.5, 0.5, 1),
        opacity 0.45s;
      display: grid;
      place-items: center;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 48px;
      color: color-mix(in srgb, var(--pc) 70%, #2a2035);
    }
    .gwtv .gwt.dn i {
      transform: rotateX(-78deg);
      color: transparent;
    }
    .gwtv .gwt.dn i::after {
      content: "";
    }
    .gwtv .gwt::after {
      content: "";
      position: absolute;
      left: -4px;
      right: -4px;
      bottom: -8px;
      height: 10px;
      border-radius: 5px;
      background: linear-gradient(180deg, rgba(20, 10, 34, 0.75), rgba(42, 32, 53, 0.45));
      box-shadow: 0 3px 0 rgba(255, 255, 255, 0.22);
    }
    .gwtv .gwwho {
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 12px 26px 12px 14px;
      border-radius: 999px;
      background: rgba(30, 20, 10, 0.7);
      border: 4px solid var(--pc);
    }
    :root .gwtv .gwwho .av {
      width: 96px !important;
      height: 96px !important;
      border: 4px solid var(--pc) !important;
      border-radius: 50%;
      background: #fff;
    }
    .gwtv .gwwho b {
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 52px;
    }
    .gwtv .gwwho span {
      font-size: 44px;
      font-weight: 900;
      color: #ffc1da;
      margin-left: 14px;
    }
    .gwtv .gwmid {
      position: absolute;
      left: 870px;
      right: 870px;
      top: 240px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }
    .gwtv .gwq {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: 22px;
      width: 1240px;
      min-height: 156px;
      box-sizing: border-box;
      padding: 16px 40px 16px 24px;
      border-radius: 40px;
      background: #fff;
      display: flex;
      align-items: center;
      gap: 28px;
      box-shadow:
        0 0 0 7px var(--pc, #f2559a),
        0 20px 40px rgba(0, 0, 0, 0.4);
    }
    .gwtv .gwq > p {
      flex: 1;
      margin: 0;
      min-width: 0;
    }
    :root .gwtv .gwq > .av {
      width: 122px !important;
      height: 122px !important;
      flex: none;
      border-radius: 50%;
      border: 0 !important;
      box-shadow: 0 0 0 6px var(--pc) !important;
      background: #fff;
    }
    .gwtv .gwq .nx {
      flex: none;
      max-width: 330px;
      padding: 12px 24px;
      border-radius: 24px;
      background: #ffe7f1;
      color: #a81e5e;
      font-size: 30px;
      line-height: 1.15;
      font-weight: 700;
      text-align: center;
    }
    .gwtv .gwq small {
      display: block;
      font-size: 28px;
      font-weight: 900;
      color: #cfc3ff;
    }
    .gwtv .gwq b {
      display: block;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 60px;
      line-height: 1.08;
      margin-top: 4px;
    }
    .gwtv .gwq b.lg {
      font-size: 46px;
    }
    .gwtv .gwq .ans {
      display: inline-block;
      margin-left: 16px;
      padding: 4px 26px;
      border-radius: 18px;
      font-size: 54px;
      color: #fff;
      animation: gwpop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1);
    }
    .gwtv .gwq .ans.y {
      background: #22a45d;
    }
    .gwtv .gwq .ans.n {
      background: #e5484d;
    }
    @keyframes gwpop {
      0% {
        transform: scale(0.3);
      }
    }
    .gwtv .gwstamp {
      position: absolute;
      left: 850px;
      top: 548px;
      width: 220px;
      height: 220px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-family: Fredoka, "Lavi Display", ui-rounded, sans-serif;
      font-weight: 700;
      font-size: 92px;
      color: #fff;
      border: 10px solid #fff;
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45);
      transform: rotate(-8deg);
      z-index: 3;
    }
    .gwtv .gwstamp.y {
      background: #22a45d;
    }
    .gwtv .gwstamp.n {
      background: #e5484d;
    }
    .gwtv .gwstamp.q {
      background: #2a2d3a;
      font-size: 140px;
      transform: none;
      animation: gwthink 0.8s ease-in-out infinite alternate;
    }
    .gwtv .gwstamp.new {
      animation: gwst 0.55s cubic-bezier(0.2, 1.5, 0.4, 1);
    }
    @keyframes gwst {
      0% {
        transform: scale(2.4) rotate(14deg);
        opacity: 0;
      }
      60% {
        opacity: 1;
        transform: scale(0.92) rotate(-10deg);
      }
      100% {
        transform: rotate(-8deg);
      }
    }
    @keyframes gwthink {
      to {
        transform: translateY(-10px);
      }
    }
    .gwtv .gwhist {
      position: absolute;
      left: 845px;
      width: 230px;
      top: 140px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      align-items: center;
    }
    .gwtv .gwhist span {
      text-align: center;
      font-size: 27px;
      font-weight: 900;
      padding: 8px 16px;
      border-radius: 16px;
      background: rgba(30, 20, 10, 0.72);
      border: 3px solid var(--pc);
    }
    .gwtv .gwhist em {
      font-style: normal;
      margin-left: 8px;
      color: #9bf0b5;
    }
    .gwtv .gwhist em.n {
      color: #ffa3a6;
    }
    .gwtv .gwend {
      position: absolute;
      top: 150px;
      width: 470px;
      text-align: center;
      perspective: 1600px;
    }
    .gwtv .gwend.l {
      left: 90px;
    }
    .gwtv .gwend.r {
      right: 90px;
    }
    .gwtv .gwend > div {
      position: relative;
      height: 540px;
      transform-style: preserve-3d;
      animation: gwturnup 0.8s cubic-bezier(0.3, 1.3, 0.5, 1) both;
      animation-delay: var(--fd, 0.2s);
    }
    @keyframes gwturnup {
      0% {
        transform: rotateY(180deg);
      }
    }
    .gwtv .gwend > div > * {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      border-radius: 40px;
      border: 12px solid var(--pc);
      backface-visibility: hidden;
      box-shadow: 0 16px 34px rgba(0, 0, 0, 0.45);
    }
    .gwtv .gwend img {
      object-fit: cover;
      background: #fff;
    }
    .gwtv .gwend i {
      transform: rotateY(180deg);
      display: grid;
      place-items: center;
      background: linear-gradient(180deg, #fdfbf5, #e6dfd0);
      color: var(--pc);
      font:
        400 260px "Lavi Display",
        ui-rounded,
        sans-serif;
    }
    .gwtv .gwend b {
      display: block;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-weight: 400;
      font-size: 70px;
      line-height: 1.05;
      margin-top: 22px;
    }
    .gwtv .gwend small {
      display: block;
      font-size: 34px;
      font-weight: 700;
    }
    .gwtv .gwend u {
      display: block;
      width: max-content;
      max-width: 520px;
      margin: 14px -25px 0;
      padding: 10px 22px;
      border-radius: 20px;
      background: #fff;
      color: #2a2d3a;
      font-size: 26px;
      line-height: 1.2;
      font-weight: 600;
      text-decoration: none;
    }
    .gwtv .gwsum {
      position: absolute;
      left: 600px;
      right: 600px;
      top: 150px;
      text-align: center;
      font:
        400 62px/1.1 "Lavi Display",
        ui-rounded,
        sans-serif;
      color: #fff;
      text-shadow: 0 4px 0 rgba(0, 0, 0, 0.35);
    }

    .gwph {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding-bottom: 96px;
    }
    .gwph .gwtop {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .gwph .gwme {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;
    }
    .gwph .gwme img {
      width: 58px;
      height: 64px;
      object-fit: cover;
      border-radius: 10px;
      border: 3px solid #2a2035;
      background: #fff;
    }
    .gwph .gwme small {
      display: block;
      font-size: 12px;
      font-weight: 800;
      opacity: 0.7;
    }
    .gwph .gwme b {
      font-size: 20px;
    }
    .gwph .gwopp {
      text-align: right;
      font-weight: 800;
      font-size: 14px;
    }
    .gwph .gwpill {
      padding: 10px 14px;
      border-radius: 16px;
      background: #f4f0fa;
      font-weight: 800;
      text-align: center;
    }
    .gwph .gwpill.go {
      background: #ffe1ee;
      color: #a81e5e;
    }
    .gwph .gwpill b {
      display: block;
      font-size: 17px;
    }
    .gwph .gwpill small {
      display: block;
      font-size: 13px;
      opacity: 0.8;
      margin-top: 2px;
    }
    .gwph .gwlog {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .gwph .gwlog span {
      font-size: 12px;
      font-weight: 800;
      padding: 4px 8px;
      border-radius: 10px;
      background: #f4f0fa;
    }
    .gwph .gwlog em {
      font-style: normal;
      margin-left: 4px;
      color: #1e8e4e;
    }
    .gwph .gwlog em.n {
      color: #c9262c;
    }
    .gwph .gwfaces {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 7px;
    }
    .gwph .gwf {
      position: relative;
      border: 3px solid #2a2035;
      border-radius: 12px;
      background: #fff;
      padding: 0;
      overflow: hidden;
      aspect-ratio: 0.82;
      font: inherit;
    }
    .gwph .gwf img {
      width: 100%;
      height: 84%;
      object-fit: cover;
      display: block;
    }
    .gwph .gwf span {
      display: block;
      font-size: 11px;
      font-weight: 900;
      line-height: 16%;
      height: 16%;
      display: grid;
      place-items: center;
      background: #2a2035;
      color: #fff;
    }
    .gwph .gwf {
      transform-origin: 50% 100%;
    }
    .gwph .gwf.dn {
      transform: perspective(400px) rotateX(-48deg);
      opacity: 0.42;
      filter: grayscale(1);
    }
    .gwph .gwpill em {
      display: inline-block;
      margin-left: 4px;
      padding: 1px 12px 2px;
      border-radius: 99px;
      background: #1e8e4e;
      color: #fff;
      font-style: normal;
    }
    .gwph .gwpill em.n {
      background: #d32f3d;
    }
    html:root:root .gwsh .gwyn .btn.yes {
      background: #1e8e4e !important;
      color: #fff !important;
    }
    html:root:root .gwsh .gwyn .btn.no {
      background: #d32f3d !important;
      color: #fff !important;
    }
    html:root:root .gwsh .gwyn .btn {
      min-height: 68px;
      font-size: 26px;
    }
    .gwph .gwf.pick {
      outline: 4px solid #e5484d;
      outline-offset: 1px;
    }
    .gwph .gwdock {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      display: flex;
      gap: 10px;
      padding: 10px 14px calc(12px + env(safe-area-inset-bottom, 0px));
      background: rgba(255, 255, 255, 0.96);
      box-shadow: 0 -6px 20px rgba(0, 0, 0, 0.12);
      z-index: 20;
    }
    .gwph .gwdock .btn {
      flex: 1;
      margin: 0;
    }
    .gwsh {
      position: fixed;
      inset: 0;
      z-index: 40;
      background: rgba(20, 16, 40, 0.45);
      display: flex;
      align-items: flex-end;
    }
    .gwsh .gwdim {
      position: absolute;
      inset: 0;
      border: 0;
      background: transparent;
      padding: 0;
    }
    .gwsh .gwin {
      position: relative;
      width: 100%;
      max-height: 86vh;
      overflow: auto;
      background: #fff;
      border-radius: 22px 22px 0 0;
      padding: 16px 14px calc(16px + env(safe-area-inset-bottom, 0px));
    }
    .gwsh h3 {
      margin: 0 0 6px;
      font-size: 20px;
    }
    .gwsh p {
      margin: 0 0 10px;
      font-size: 13px;
      font-weight: 700;
      opacity: 0.7;
    }
    .gwsh .gwsec i {
      display: block;
      font-style: normal;
      font-weight: 900;
      font-size: 12px;
      opacity: 0.6;
      margin: 8px 0 4px;
    }
    .gwsh .gwqs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }
    .gwsh .gwqs button {
      font: inherit;
      font-weight: 800;
      font-size: 14px;
      padding: 10px 4px;
      border-radius: 12px;
      border: 2px solid #d9d2f0;
      background: #f7f4ff;
      color: #2a2035;
    }
    .gwsh .gwqs button:disabled {
      opacity: 0.6;
    }
    .gwsh .gwqs em {
      display: block;
      font-style: normal;
      font-size: 11px;
      color: #1e8e4e;
    }
    .gwsh .gwqs em.n {
      color: #c9262c;
    }
    .gwsh .gwown .gwaskb {
      margin: 0;
      flex: none;
      width: auto;
      padding: 0 20px;
    }
    .gwsh .gwown {
      display: flex;
      gap: 8px;
      margin-top: 12px;
    }
    .gwsh .gwown input {
      flex: 1;
      min-width: 0;
      font: inherit;
      font-size: 16px;
      padding: 10px 12px;
      border-radius: 12px;
      border: 2px solid #d9d2f0;
    }
    .gwsh .gwask {
      font-size: 28px;
      line-height: 1.15;
      font-weight: 900;
      text-align: center;
      margin: 6px 0 12px;
    }
    .gwsh .gwcard {
      display: flex;
      align-items: center;
      gap: 12px;
      justify-content: center;
      margin-bottom: 14px;
    }
    .gwsh .gwcard img {
      width: 104px;
      height: 116px;
      object-fit: cover;
      border-radius: 12px;
      border: 3px solid #2a2035;
    }
    .gwsh .gwyn {
      display: flex;
      gap: 10px;
    }
    .gwsh .gwyn .btn {
      flex: 1;
      margin: 0;
      font-size: 20px;
    }
    .gwsh .gwyn .yes {
      background: #22a45d;
      color: #fff;
    }
    .gwsh .gwyn .no {
      background: #e5484d;
      color: #fff;
    }
  `);
  function fit(el) {
    const g = el.querySelector('.gwtv');
    if (g && g.clientWidth)
      g.style.setProperty('--gs', Math.min(g.clientWidth / 1920, g.clientHeight / 1080).toFixed(4));
  }
  addEventListener('resize', () => {
    const g = document.querySelector('.gwtv');
    g && fit(g.parentNode);
  });
  function tv(el, S) {
    const p = S.pub;
    if (!p) return;
    const [a, b] = p.P;
    // every tap redraws the table: the NO stamp slammed down again each time and the tiles jumped flat. Now the stamp lands once and each tile falls once
    const now = performance.now(),
      dt = (el.cardsDown = (el.drawnGame === p.gid && el.cardsDown) || {}),
      first = el.drawnGame !== p.gid;
    el.drawnGame = p.gid;
    let fell = 0;
    const board = (s, side) => {
      const dn = new Set((p.downAt || {})[s] || []),
        fl = i => {
          const k = s + i;
          if (!dn.has(i)) {
            delete dt[k];
            return '';
          }
          if (dt[k] == null) {
            dt[k] = first ? -9e9 : now;
            if (!first) fell++;
          }
          const a = now - dt[k];
          return a < 520 ? ` fl" style="--fd:-${Math.round(a)}ms` : '';
        };
      return `<div class="gwb ${side} ${p.phase === 'play' && p.turn === s ? 'on' : ''}" style="--pc:${playerColor(S, s)}"><div class="gwfr"><div class="gwgrid">${Array.from({ length: 24 }, (_, i) => `<div class="gwt ${dn.has(i) ? 'dn' : ''}${fl(i)}"><i>?</i></div>`).join('')}</div></div><div class="gwwho">${L.av(s)}<b>${playerName(S, s)}</b><span>${p.up[s]} left</span></div></div>`;
    };
    if (p.phase === 'end') {
      const sec = p.secrets || {},
        w = p.over && p.over.winner;
      const gs = p.guess;
      if (el.endShownFor !== p.gid) {
        el.endShownFor = p.gid;
        el.endShownAt = now;
      }
      const card = (s, side, i) => {
        const oops = (p.slips || []).filter(x => x.by === s),
          c = p.cast[sec[s]];
        return `<div class="gwend ${side}" style="--pc:${playerColor(S, s)};--fd:${Math.round(i * 500 + 250 - (now - el.endShownAt)) / 1000}s"><div><img src="${img(c)}" alt=""><i>?</i></div><b>${nmC(c)}</b><small>${playerName(S, s)}’s person</small>${oops.length ? `<u>Oops, ${playerName(S, s)} said ${oops[0].a ? 'Yes' : 'No'} to “${esc(QS[oops[0].q])}”${oops.length > 1 ? ` and ${oops.length - 1} more` : ''}</u>` : ''}</div>`;
      };
      return fit(
        el,
        paintOnce(
          el,
          `<div class="gwtv"><div class="gwst"><div class="gwtitle">Guess Who?</div>${card(a, 'l', 0)}${card(b, 'r', 1)}<div class="gwsum">${gs ? `${playerName(S, gs.by)} guessed ${nmC(p.cast[gs.i])}${gs.ok ? '!' : '. Wrong!'}` : w ? playerName(S, w) + ' won!' : 'Game over'}</div></div></div>`,
        ),
      );
    }
    let q = '';
    const op = s => p.P.find(x => x !== s),
      box = (s, small, big, next) =>
        `<div class="gwq" style="--pc:${playerColor(S, s)}">${L.av(s)}<p><small>${small}</small><b class="${big.replace(/<.*/, '').length > 22 ? 'lg' : ''}">${big}</b></p>${next ? `<span class="nx">${next}</span>` : ''}</div>`;
    if (p.pend)
      q = box(
        p.pend.by,
        `${playerName(S, p.pend.by)} asks`,
        qL(p.pend),
        `${playerName(S, op(p.pend.by))} answers on their phone`,
      );
    else if (p.last)
      q = box(
        op(p.last.by),
        `${playerName(S, p.last.by)} asked “${qL(p.last)}”`,
        `${playerName(S, op(p.last.by))} says<span class="ans ${p.last.a ? 'y' : 'n'}"${now - (el.answerShown !== 'a' + p.k ? now : el.answerShownAt || 0) < 510 ? '' : ' style="animation:none"'}>${p.last.a ? 'Yes' : 'No'}</span>`,
        `${playerName(S, p.turn)}’s turn to ask or guess`,
      );
    else
      q = box(
        p.turn,
        `${playerName(S, p.turn)} goes first`,
        `Who is ${playerName(S, op(p.turn))}’s person?`,
        'Ask on your phone',
      );
    const ak = p.last ? 'a' + p.k : 0;
    if (el.answerShown !== ak) el.answerShownAt = now;
    const akE = now - (el.answerShownAt || 0),
      stamp = p.pend
        ? '<div class="gwstamp q">?</div>'
        : p.last
          ? `<div class="gwstamp ${p.last.a ? 'y' : 'n'}${akE < 560 ? ` new" style="animation-delay:-${Math.round(akE)}ms` : ''}" data-k="${ak}">${p.last.a ? 'Yes' : 'No'}</div>`
          : '';
    if (el.answerShown !== undefined && ak && el.answerShown !== ak) {
      attempt(() => L.sfx(p.last.a ? 'right' : 'wrong'));
    }
    el.answerShown = ak;
    const H = (p.asked || [])
      .filter(x => x.a != null)
      .slice(-5)
      .map(
        x =>
          `<span style="--pc:${playerColor(S, x.by)}">${qS(x)}<em class="${x.a ? '' : 'n'}">${x.a ? 'Yes' : 'No'}</em></span>`,
      )
      .join('');
    paintOnce(
      el,
      `<div class="gwtv"><div class="gwst"><div class="gwtitle">Guess Who?</div>${board(a, 'l')}${board(b, 'r')}<div class="gwhist">${H}</div>${stamp}${q}</div></div>`,
    );
    fit(el);
    if (fell) {
      L.sfx('pop');
    }
  }
  const U = { guess: false, pick: null, sheet: false, own: '' };
  function ph(el, S) {
    const p = S.pub,
      me = L.seat,
      pv = S.priv || {};
    if (!p.P.includes(me))
      return paintOnce(el, `<div class="cxwait"><b>Watch the TV</b><span>Guess Who? is on</span></div>`);
    const op = p.P.find(x => x !== me),
      dn = new Set(pv.down || []),
      mine = pv.secret;
    if (p.phase === 'end') {
      const w = p.over && p.over.winner;
      return paintOnce(
        el,
        `<div class="cxwait">${L.fig(me, w === me ? 'cheer' : 'happy')}<b>${w === me ? 'You won!' : 'Good game'}</b><span>${esc((p.over && p.over.summary) || '')}</span></div>`,
      );
    }
    if (mine == null) return paintOnce(el, `<div class="cxwait"><b>Getting your person…</b></div>`);
    const my = p.turn === me && !p.pend,
      mustAns = p.pend && p.pend.by === op && p.turn === me;
    if (!my) {
      U.guess = false;
      U.pick = null;
      U.sheet = false;
    }
    const mq = (p.asked || []).filter(x => x.by === me && x.a != null);
    let pb,
      ps,
      pc = '';
    if (mustAns) {
      pc = 'go';
      pb = `${playerName(S, op)} asks you`;
      ps = qL(p.pend);
    } else if (p.pend) {
      pb = `Waiting for ${playerName(S, op)} to answer`;
      ps = `You asked “${qL(p.pend)}”`;
    } else if (my) {
      pc = 'go';
      pb = U.guess ? (U.pick != null ? `Guess ${nmC(p.cast[U.pick])}?` : 'Tap who you think it is') : 'Your turn';
      ps = U.guess ? 'A wrong guess loses the game' : 'Ask a question, or guess who it is';
    } else {
      const heard = p.last && p.last.by === me;
      pb = heard
        ? `${qL(p.last)} <em class="${p.last.a ? '' : 'n'}">${p.last.a ? 'Yes' : 'No'}</em>`
        : `${playerName(S, op)}’s turn`;
      ps = heard ? 'Now tap the faces it can’t be, to flip them down' : 'You can flip faces while you wait';
    }
    const faces = p.cast
      .map(
        (ci, i) =>
          `<button class="gwf ${dn.has(i) ? 'dn' : ''} ${U.pick === i ? 'pick' : ''}" data-a="gw" data-v='${JSON.stringify({ a: U.guess ? 'pick' : 'flip', i })}'><img src="${img(ci)}" alt="" draggable="false"><span>${nmC(ci)}</span></button>`,
      )
      .join('');
    const log = mq.length
      ? `<div class="gwlog">${mq
          .slice()
          .reverse()
          .map(x => `<span>${qS(x)}<em class="${x.a ? '' : 'n'}">${x.a ? 'Yes' : 'No'}</em></span>`)
          .join('')}</div>`
      : '';
    let dock = '';
    if (my && U.guess)
      dock = `<div class="gwdock"><button class="btn ghost" data-a="gw" data-v='{"a":"guessx"}'>Back</button>${U.pick != null ? `<button class="btn pink" data-a="gw" data-v='{"a":"guess","i":${U.pick}}'>Guess ${nmC(p.cast[U.pick])}</button>` : '<button class="btn" disabled>Tap a face</button>'}</div>`;
    else if (my)
      dock = `<div class="gwdock"><button class="btn ghost" data-a="gw" data-v='{"a":"guessmode"}'>Guess</button><button class="btn pink" data-a="gw" data-v='{"a":"sheet"}'>Ask a question</button></div>`;
    let sh = '';
    if (mustAns)
      sh = `<div class="gwsh"><div class="gwin"><h3>${playerName(S, op)} asks</h3><div class="gwask">${qL(p.pend)}</div><div class="gwcard"><img src="${img(p.cast[mine])}" alt=""><div><small>Your person</small><br><b>${nmC(p.cast[mine])}</b></div></div><div class="gwyn"><button class="btn yes" data-a="gw" data-v='{"a":"ans","v":1}'>Yes</button><button class="btn no" data-a="gw" data-v='{"a":"ans","v":0}'>No</button></div></div></div>`;
    else if (my && U.sheet) {
      const done = new Map(mq.filter(x => x.q >= 0).map(x => [x.q, x.a]));
      sh = `<div class="gwsh"><button class="gwdim" data-a="gw" data-v='{"a":"sheetx"}' aria-label="Close"></button><div class="gwin"><h3>Ask ${playerName(S, op)}</h3><p>${playerName(S, op)} answers yes or no on their phone.</p>${SHEET.map(
        ([lab, qs]) =>
          `<div class="gwsec"><i>${lab}</i><div class="gwqs">${qs
            .map(([q, t]) => {
              const d = done.has(q);
              return `<button data-a="gw" data-v='{"a":"ask","q":${q}}' ${d ? 'disabled' : ''}>${t}${d ? `<em class="${done.get(q) ? '' : 'n'}">${done.get(q) ? 'Yes' : 'No'}</em>` : ''}</button>`;
            })
            .join('')}</div></div>`,
      ).join(
        '',
      )}<div class="gwown"><input id="gwown" maxlength="60" autocomplete="off" placeholder="Or type your own question"><button class="btn gwaskb" data-a="gw" data-v='{"a":"askt"}'>Ask</button></div></div></div>`;
    }
    const inp = document.getElementById('gwown'),
      keep = inp ? inp.value : U.own,
      foc = inp && document.activeElement === inp;
    paintOnce(
      el,
      `<div class="gwph"><div class="gwtop"><div class="gwme"><img src="${img(p.cast[mine])}" alt=""><div><small>Your person</small><b>${nmC(p.cast[mine])}</b></div></div><div class="gwopp">${playerName(S, op)}<br>${p.up[op]} left</div></div><div class="gwpill ${pc}"><b>${pb}</b><small>${ps}</small></div>${log}<div class="gwfaces">${faces}</div>${dock}${sh}</div>`,
    );
    /* the face that was just tapped folds over; a redraw in the middle carries on where it was */
    const fc = U.fl && performance.now() - U.fl.t < 380 && el.querySelectorAll('.gwf')[U.fl.i];
    if (fc && fc.animate && !U.guess) {
      const up = !fc.classList.contains('dn'),
        F = [{ transform: 'perspective(400px) rotateX(0)', opacity: 1, filter: 'none' }, {}];
      fc.animate(up ? F.reverse() : F, { duration: 380, easing: 'cubic-bezier(.4,1.4,.5,1)' }).currentTime =
        performance.now() - U.fl.t;
    }
    const i2 = document.getElementById('gwown');
    if (i2 && keep && !i2.value) {
      i2.value = keep;
      if (foc) i2.focus();
    }
  }
  function act(a, b) {
    if (a !== 'gw') return;
    let v = null;
    attempt(() => (v = JSON.parse(b.dataset.v)));
    if (!v) return;
    const S = L.state,
      el = document.querySelector('.gwph');
    const re = () => {
      const host = el && el.parentNode;
      if (host && S) {
        host.drawnPage = null;
        ph(host, S);
      }
    };
    if (v.a === 'sheet') {
      U.sheet = true;
      return re();
    }
    if (v.a === 'sheetx') {
      U.sheet = false;
      return re();
    }
    if (v.a === 'guessmode') {
      U.guess = true;
      U.pick = null;
      return re();
    }
    if (v.a === 'guessx') {
      U.guess = false;
      U.pick = null;
      return re();
    }
    if (v.a === 'pick') {
      U.pick = U.pick === v.i ? null : v.i;
      return re();
    }
    if (v.a === 'askt') {
      const i = document.getElementById('gwown'),
        t = ((i && i.value) || '').trim();
      if (t.length < 3) return;
      U.sheet = false;
      U.own = '';
      L.g('ask', { txt: t });
      L.buzz?.(15);
      return;
    }
    if (v.a === 'ask') {
      U.sheet = false;
      L.g('ask', { q: v.q });
      L.buzz?.(15);
      return;
    }
    if (v.a === 'guess') {
      U.guess = false;
      L.g('guess', { i: v.i });
      return;
    }
    if (v.a === 'flip') {
      b.classList.toggle('dn');
      U.fl = { i: v.i, t: performance.now() };
      L.g('flip', { i: v.i });
      L.buzz?.(8);
      return;
    }
    if (v.a === 'ans') {
      L.g('ans', { v: v.v });
      L.buzz?.(20);
      return;
    }
  }
  L.game('tvwho', { title: 'Guess Who?', hideHost: true, noBubble: true, noLeadBan: true, tv, ph, act });
})();
