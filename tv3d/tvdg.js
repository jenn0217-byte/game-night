/* Made by tools/one-phone-screens.js from public/games/tvdg.js. Do not edit here. */
/*
 * Draw & Guess on the TV. TV: the drawing big on a paper sheet as it is drawn, the two players at the
 * side. Phones: the drawer picks a word and draws, the guesser spells it from letter tiles (same look
 * as the phone game).
 */
(function () {
  const { esc } = L,
    TITLE = 'Doodle Duo';
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const paint = (el, h) => {
    if (el.__hk === h && el.firstChild) return false;
    el.__hk = h;
    return L.paint ? L.paint(el, h) : ((el.innerHTML = h), true);
  };
  const COL = [
      '#1E2233',
      '#FFFFFF',
      '#FF3B5C',
      '#FF9F1C',
      '#FFD60A',
      '#2BB673',
      '#1F8BFF',
      '#9B5CFF',
      '#8B5E3C',
      '#FFB3C7',
    ],
    SZ = [6, 14, 30];
  const svgArt = (a, cls) =>
    `<svg class="${cls || ''}" viewBox="0 0 800 800" aria-hidden="true">${(a || [])
      .map(k => {
        const p = k.p;
        let d = 'M' + p[0] + ' ' + p[1];
        for (let i = 2; i < p.length; i += 2) d += 'L' + p[i] + ' ' + p[i + 1];
        if (p.length === 2) d += 'l.1 .1';
        return `<path d="${d}" stroke="${k.c}" stroke-width="${k.w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      })
      .join('')}</svg>`;
  /* the empty page: a pencil doodles on it while the drawer picks a word or gets ready */
  const LOOPS =
    'M90 210C130 70 230 70 220 160S120 250 170 270 330 90 360 110 250 260 300 280 470 80 500 110 390 260 440 280 600 120 640 150 540 270 700 230';
  const doodling = words =>
    `<div class="ph idle"><svg viewBox="0 0 800 340" aria-hidden="true"><path class="line" pathLength="1" d="${LOOPS}"/><g class="pen"><g transform="rotate(38)"><path d="M0 0l-15-34h30z" fill="#F1D3A2"/><path d="M0 0l-6-13h12z" fill="#2A2D3A"/><path d="M-15-34h30v-104h-30z" fill="#F2559A"/><path d="M-5-34h10v-104h-10z" fill="#FF8DBB"/><path d="M-15-138h30v-14h-30z" fill="#C9CEDA"/><path d="M-15-152h30v-10a15 15 0 0 0-30 0z" fill="#FFC1DA"/></g></g></svg><span>${words}</span></div>`;
  addStyles(`
    html.ingame:has(.ddtv) #stage {
      top: 0;
      padding: 0;
    }
    html.ingame:has(.ddtv) .tvtop,
    html.ingame:has(.ddtv) #host,
    html.ingame:has(.ddtv) #bubble {
      display: none !important;
    }
    .ddtv {
      position: absolute;
      inset: 0;
      overflow: hidden;
      font-family: "Lavi Text", ui-rounded, system-ui, sans-serif;
      color: #2a2d3a;
      background: #fce7f0;
    }
    .ddtv .st {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 1920px;
      height: 1080px;
      transform: translate(-50%, -50%) scale(var(--gs, 0.6667));
    }
    .ddtv::before {
      content: "";
      position: absolute;
      inset: 0;
      opacity: 0.5;
      background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='420' fill='none' stroke='%23fff' stroke-width='7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M52 62l12 24 27 4-20 18 5 27-24-13-24 13 5-27-20-18 27-4zM262 70c-14-30-56-10-34 22l34 34 34-34c22-32-20-52-34-22zM40 268q18-26 36 0t36 0 36 0 36 0M330 226a34 34 0 1 0 .1 0M330 212v-16M330 324v-16M288 260h-16M388 260h-16M212 356l22-44 60 30-22 44-34 8zM60 372q30-60 60 0'/%3E%3C/svg%3E")
        0 0/420px 420px;
    }
    .ddtv .paper {
      position: absolute;
      left: 80px;
      top: 62px;
      width: 956px;
      height: 956px;
      background: #fffdf6;
      border-radius: 18px;
      box-shadow: 0 18px 40px rgba(42, 45, 58, 0.25);
      transform: rotate(-1.2deg);
    }
    .ddtv .paper::before,
    .ddtv .paper::after {
      content: "";
      position: absolute;
      top: -22px;
      width: 190px;
      height: 52px;
      background: rgba(255, 214, 232, 0.85);
      border-radius: 6px;
    }
    .ddtv .paper::before {
      left: -40px;
      transform: rotate(-24deg);
    }
    .ddtv .paper::after {
      right: -40px;
      transform: rotate(24deg);
    }
    .ddtv .paper svg {
      position: absolute;
      left: 28px;
      top: 28px;
      width: 900px;
      height: 900px;
    }
    .ddtv .paper .ph {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      text-align: center;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 64px;
      color: #c2337a;
      padding: 80px;
      line-height: 1.15;
    }
    .ddtv .blanks {
      flex-wrap: wrap;
      display: flex;
      justify-content: center;
      gap: 12px;
    }
    .ddtv .blanks i {
      width: var(--b);
      height: calc(var(--b) * 1.22);
      box-sizing: border-box;
      border-radius: 14px;
      background: #fff;
      border-bottom: 8px solid #c2337a;
      font-style: normal;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: calc(var(--b) * 0.8);
      display: grid;
      place-items: center;
      box-shadow: 0 6px 16px rgba(42, 45, 58, 0.12);
    }
    .ddtv .blanks.ok i:not(.sp) {
      background: #2bb673;
      border-color: #1d8a56;
      color: #fff;
    }
    @media (prefers-reduced-motion: no-preference) {
      .ddtv .blanks.ok i {
        animation: ddhop 0.5s ease-in-out calc(var(--i) * 0.07s) 3 both;
      }
      .ddtv .blanks.miss {
        animation: ddno 0.45s;
      }
      .ddtv .paper.ok {
        animation: ddjoy 0.6s cubic-bezier(0.2, 1.5, 0.4, 1);
      }
      .ddtv .msg.miss {
        animation: ddno 0.45s;
      }
    }
    @keyframes ddhop {
      50% {
        transform: translateY(-20px);
      }
    }
    @keyframes ddno {
      20%,
      60% {
        transform: translateX(-16px);
      }
      40%,
      80% {
        transform: translateX(16px);
      }
    }
    @keyframes ddjoy {
      40% {
        transform: rotate(1.6deg) scale(1.03);
      }
    }
    .ddtv .blanks i.sp {
      background: none;
      border: 0;
      width: 24px;
    }
    .ddtv .side {
      position: absolute;
      right: 64px;
      top: 52px;
      bottom: 52px;
      width: 760px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 28px;
    }
    .ddtv .ttl {
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 92px;
      line-height: 1;
      color: #c2337a;
    }
    .ddtv .sub {
      font-size: 38px;
      font-weight: 900;
      margin-top: 4px;
    }
    .ddtv .row {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 18px 24px;
      border-radius: 30px;
      background: #fff;
      border: 5px solid transparent;
      box-shadow: 0 6px 18px rgba(42, 45, 58, 0.12);
    }
    .ddtv .row.on {
      border-color: var(--pc);
    }
    :root .ddtv .row .av {
      width: 120px !important;
      height: 120px !important;
      border: 5px solid var(--pc) !important;
      border-radius: 50%;
      background: #fff;
      flex: none;
    }
    .ddtv .row b {
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 56px;
      flex: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ddtv .row span {
      font-size: 38px;
      font-weight: 900;
      color: #c2337a;
    }
    .ddtv .streak {
      display: flex;
      gap: 40px;
      justify-content: center;
      font-size: 44px;
      font-weight: 900;
    }
    .ddtv .marks {
      display: flex;
      gap: 12px;
      margin-top: 16px;
    }
    .ddtv .marks i {
      flex: 1;
      max-width: 112px;
      height: 50px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.75);
      display: grid;
      place-items: center;
      font:
        600 34px/1 "Lavi Display",
        Fredoka,
        sans-serif;
      color: #c2337a;
    }
    .ddtv .marks i.now {
      box-shadow: 0 0 0 5px #f2559a;
      background: #fff;
    }
    .ddtv .marks i.ok {
      background: #2bb673;
      color: #fff;
    }
    .ddtv .marks i.no {
      background: #fff;
      color: #8a8396;
    }
    .ddtv .streak b {
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 72px;
      color: #c2337a;
    }
    .ddtv .msg small {
      display: block;
      font-size: 34px;
      margin-top: 8px;
    }
    .ddtv .msg {
      padding: 26px 30px;
      border-radius: 30px;
      background: #2a2d3a;
      color: #fff;
      font-size: 46px;
      font-weight: 900;
      text-align: center;
      line-height: 1.2;
    }
    .ddtv .msg.ok {
      background: #2bb673;
    }
    .ddtv .msg.no {
      background: #c2337a;
    }
    .ddtv .gal {
      position: absolute;
      inset: 60px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 30px;
      align-content: center;
    }
    .ddtv .gal figure {
      margin: 0;
      background: #fffdf6;
      border-radius: 16px;
      padding: 14px;
      box-shadow: 0 10px 24px rgba(42, 45, 58, 0.2);
      text-align: center;
    }
    .ddtv .gal svg {
      width: 100%;
      aspect-ratio: 1;
    }
    .ddtv .gal figcaption {
      font-size: 30px;
      font-weight: 900;
    }

    .ddph {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 10px 12px;
      min-height: 100%;
      box-sizing: border-box;
      font-family: "Fredoka", system-ui, sans-serif;
      color: #2a2d3a;
    }
    .ddph .pill {
      align-self: center;
      background: #2a2d3a;
      color: #fff;
      border-radius: 999px;
      padding: 6px 16px;
      font-weight: 600;
    }
    .ddph .pill.go {
      background: #c2337a;
    }
    .ddph .words {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ddph .words button {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      min-width: 260px;
      border: 0;
      border-radius: 18px;
      padding: 16px 18px;
      background: #fff;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
      font:
        600 22px Fredoka,
        system-ui,
        sans-serif;
      color: #2a2d3a;
    }
    .ddph .words button span {
      font-size: 14px;
      color: #c2337a;
    }
    .ddph .own {
      display: flex;
      gap: 8px;
    }
    .ddph .own input {
      flex: 1;
      min-width: 0;
      border: 2px solid #f3c6d9;
      border-radius: 14px;
      padding: 10px 12px;
      font:
        500 16px Fredoka,
        system-ui,
        sans-serif;
    }
    /* one phone: the page alone in the middle, the letters are right below */
    .ddtv.page .paper {
      left: 482px;
    }
    .ddtv.page .side {
      display: none;
    }
    .ddtv .paper .ph.idle {
      align-content: center;
      gap: 34px;
      font-size: 58px;
    }
    .ddtv .paper .idle svg {
      position: static;
      width: 640px;
      height: auto;
      overflow: visible;
    }
    .idle .line {
      fill: none;
      stroke: #f7b6d2;
      stroke-width: 13;
      stroke-linecap: round;
      stroke-dasharray: 1.02;
    }
    .idle .pen {
      offset-path: path(
        "M90 210C130 70 230 70 220 160S120 250 170 270 330 90 360 110 250 260 300 280 470 80 500 110 390 260 440 280 600 120 640 150 540 270 700 230"
      );
      offset-rotate: 0deg;
      offset-distance: 100%;
    }
    @media (prefers-reduced-motion: no-preference) {
      .idle .line {
        animation: dgline 5s linear infinite;
      }
      .idle .pen {
        animation: dgpen 5s linear infinite;
      }
    }
    @keyframes dgline {
      0% {
        stroke-dashoffset: 1.02;
        opacity: 1;
      }
      72%,
      88% {
        stroke-dashoffset: 0;
        opacity: 1;
      }
      100% {
        stroke-dashoffset: 0;
        opacity: 0;
      }
    }
    @keyframes dgpen {
      0% {
        offset-distance: 0%;
        opacity: 1;
      }
      72%,
      88% {
        offset-distance: 100%;
        opacity: 1;
      }
      100% {
        offset-distance: 100%;
        opacity: 0;
      }
    }
    .ddph .btn2 {
      border: 0;
      border-radius: 14px;
      padding: 10px 14px;
      background: #2a2d3a;
      color: #fff;
      font:
        600 16px Fredoka,
        system-ui,
        sans-serif;
    }
    .ddph .btn2.pk {
      background: #ff4f7b;
    }
    .ddph .btn2.lt {
      background: #fff;
      color: #2a2d3a;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
    }
    .ddph .lnk {
      min-height: 44px;
      border: 0;
      background: none;
      color: #c2337a;
      font:
        600 15px Fredoka,
        system-ui,
        sans-serif;
      text-decoration: underline;
    }
    .ddph .wd {
      text-align: center;
      font-size: 18px;
    }
    .ddph .wd b {
      font-size: 24px;
      color: #c2337a;
      letter-spacing: 0.04em;
    }
    .ddph .cvw {
      position: relative;
      width: min(100%, 58vh);
      aspect-ratio: 1;
      align-self: center;
      background: #fffdf6;
      border-radius: 14px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
      touch-action: none;
    }
    .ddph .cvw canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      border-radius: 14px;
    }
    .ddph .tools {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
      align-items: center;
    }
    .ddph .c {
      flex: 1 1 0;
      width: 0;
      max-width: 38px;
      padding: 0;
      aspect-ratio: 1;
      box-sizing: border-box;
      border-radius: 50%;
      border: 3px solid #fff;
      background: var(--c);
      box-shadow: 0 0 0 1px #d9c3cf;
    }
    .ddph .c.on {
      box-shadow: 0 0 0 3px #2a2d3a;
    }
    .ddph .z {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 0;
      background: #fff;
      display: grid;
      place-items: center;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }
    .ddph .z.on {
      background: #2a2d3a;
    }
    .ddph .z i {
      background: #c2337a;
      border-radius: 50%;
    }
    .ddph .tools:has(.c) {
      flex-wrap: nowrap;
    }
    .ddph .bl {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
    }
    .ddph .bl button {
      width: 38px;
      height: 46px;
      border: 0;
      border-radius: 10px;
      background: #fff;
      border-bottom: 4px solid #c2337a;
      font:
        600 24px Fredoka,
        system-ui,
        sans-serif;
      color: #2a2d3a;
    }
    .ddph .bl .sp {
      width: 14px;
    }
    .ddph .bl:not(:has(> :nth-child(13))) {
      flex-wrap: nowrap;
    }
    .ddph .bl:not(:has(> :nth-child(13))) > button {
      flex: 0 1 38px;
      min-width: 0;
      padding: 0;
    }
    .ddph .bk {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 6px;
    }
    .ddph .bk button {
      height: 48px;
      border: 0;
      border-radius: 12px;
      background: #ff4f7b;
      color: #fff;
      font:
        600 24px Fredoka,
        system-ui,
        sans-serif;
      box-shadow: 0 3px 0 #c2337a;
    }
    .ddph .bk button:disabled {
      opacity: 0.25;
    }
    .ddph .row3 {
      display: flex;
      gap: 8px;
      justify-content: center;
    }
    .ddph .wait {
      flex: 1;
      display: grid;
      place-content: center;
      text-align: center;
      gap: 8px;
      font-size: 20px;
      font-weight: 600;
    }
    .ddph .wait b {
      font-size: 28px;
      color: #c2337a;
    }
    .ddph.shake .bl {
      animation: dgsh 0.4s;
    }
    @keyframes dgsh {
      25% {
        transform: translateX(-8px);
      }
      75% {
        transform: translateX(8px);
      }
    }
  `);
  function fit(el) {
    const g = el.querySelector('.ddtv');
    if (g && g.clientWidth)
      g.style.setProperty('--gs', Math.min(g.clientWidth / 1920, g.clientHeight / 1080).toFixed(4));
  }
  addEventListener('resize', () => {
    const g = document.querySelector('.ddtv');
    g && fit(g.parentNode);
  });
  function tv(el, S) {
    const p = S.pub;
    if (!p) return;
    if (p.phase === 'end' && p.gal) {
      paint(
        el,
        `<div class="ddtv"><div class="st"><div class="gal">${p.gal
          .slice(-8)
          .map(
            d =>
              `<figure>${svgArt(d.a)}<figcaption>${esc(d.w.toUpperCase())}${d.ok ? ' ✓' : ''}<br><small>by ${nm(S, d.by)}</small></figcaption></figure>`,
          )
          .join('')}</div></div></div>`,
      );
      return fit(el);
    }
    const dr = p.drawer,
      gs = p.guesser;
    let paper = '',
      msg = '',
      cls = '';
    if (p.phase === 'pick') {
      paper = doodling(`${nm(S, dr)} is picking a word`);
      msg = `${nm(S, dr)}, pick a word on your phone`;
    } else if (p.phase === 'draw') {
      paper = svgArt(p.ink) + (p.ink && p.ink.length ? '' : doodling(`${nm(S, dr)} is drawing`));
      msg = `${nm(S, dr)} is drawing. No peeking at their phone!`;
    } else if (p.phase === 'guess') {
      paper = svgArt(p.ink);
      msg = `${nm(S, gs)}, spell it on your phone${p.wrong ? `<small>${p.miss ? `Not ${esc(p.miss)}. Try again!` : `${p.wrong} wrong guess${p.wrong === 1 ? '' : 'es'}`}</small>` : ''}`;
      if (p.miss && el.__miss !== p.k) {
        cls = 'miss';
        if (el.__missAt !== p.k) {
          el.__missAt = p.k;
          setTimeout(() => (el.__miss = p.k), 500); // it shakes once
        }
      }
    } else if (p.phase === 'result' && p.last) {
      paper = svgArt(p.ink);
      cls = p.last.ok ? 'ok' : 'no';
      msg = p.last.ok
        ? `${nm(S, p.last.by)} got it: ${esc(p.last.word.toUpperCase())}!`
        : `It was ${esc(p.last.word.toUpperCase())}. Streak reset`;
    }
    let bl = '';
    if (p.len) {
      let k = 0;
      const W = p.phase === 'result' && p.last ? p.last.word.toUpperCase().replace(/[^A-Z ]/g, '') : '';
      const spaces = p.len.filter(x => !x).length,
        letters = p.len.length - spaces, // one row, as big as it fits; very long ones take two
        size = Math.min(104, Math.floor((760 - spaces * 36) / letters - 12));
      bl = `<div class="blanks ${cls}" style="--b:${size < 40 ? 58 : size}px">${p.len.map((x, i) => (x ? `<i style="--i:${i}">${W ? esc(W.replace(/ /g, '')[k++] || '') : p.hint[k++] || ''}</i>` : '<i class="sp"></i>')).join('')}</div>`;
    }
    const marks =
      p.N <= 10
        ? `<div class="marks">${Array.from({ length: p.N }, (_, i) => {
            const done = (p.marks || [])[i];
            return `<i class="${done === undefined ? (i === p.n - 1 ? 'now' : '') : done ? 'ok' : 'no'}">${done === undefined ? i + 1 : done ? '✓' : '–'}</i>`;
          }).join('')}</div>`
        : '';
    const row = (s, role) =>
      `<div class="row ${((p.phase === 'draw' || p.phase === 'pick') && s === dr) || (p.phase === 'guess' && s === gs) ? 'on' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<b>${nm(S, s)}</b><span>${role}</span></div>`;
    paint(
      el,
      `<div class="ddtv${L.onePhone && (p.phase === 'guess' || p.phase === 'result') ? ' page' : ''}"><div class="st"><div class="paper ${cls}">${paper}</div><div class="side"><div><div class="ttl">${TITLE}</div><div class="sub">Drawing ${Math.min(p.n, p.N)} of ${p.N}</div>${marks}</div>${row(dr, '✏️ draws')}${row(gs, '🔍 guesses')}<div class="streak"><span>🔥 Streak <b>${p.streak}</b></span><span>Best <b>${p.best}</b></span></div>${bl}<div class="msg ${cls}">${msg}</div></div></div></div>`,
    );
    fit(el);
    if (p.phase === 'draw' || p.phase === 'guess') growInk(el, p.ink || []);
    if (p.phase === 'result' && p.last)
      L.moment(
        p.last.ok
          ? {
              key: `${p.gid}:${p.k}`,
              seat: p.last.by,
              word: 'Got it!',
              note: p.streak > 1 ? `${p.streak} in a row` : `It is ${p.last.word}`,
              x: L.onePhone ? 50 : 27,
              y: 88,
              ms: 3000,
            }
          : {
              key: `${p.gid}:${p.k}`,
              word: 'So close!',
              note: `It was ${p.last.word}`,
              tone: 'bad',
              x: L.onePhone ? 50 : 27,
              y: 88,
              ms: 3000,
            },
      );
  }
  /* the drawing arrives a few times a second: the new bit of each line is drawn on, so it looks like a moving pen */
  let inkSeen = [];
  function growInk(el, ink) {
    const paths = el.querySelectorAll('.paper svg path'),
      before = inkSeen;
    inkSeen = ink.map(k => k.p.length);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ink.forEach((k, i) => {
      const had = before[i] || 0,
        path = paths[i];
      if (!path || had >= k.p.length || k.p.length < 4 || !path.animate) return;
      let start = 0;
      for (let j = 2; j < had; j += 2) start += Math.hypot(k.p[j] - k.p[j - 2], k.p[j + 1] - k.p[j - 1]);
      const full = path.getTotalLength();
      path.animate([{ strokeDasharray: `${start} ${full + 9}` }, { strokeDasharray: `${full} ${full + 9}` }], {
        duration: 330,
        easing: 'linear',
      });
    });
  }
  const D = { k: null, strokes: [], cur: null, c: 0, s: 1, fill: [], fk: null, sentAt: 0 };
  function cvDraw(cv) {
    const x = cv.getContext('2d'),
      r = cv.width / 800;
    x.clearRect(0, 0, cv.width, cv.height);
    x.lineCap = x.lineJoin = 'round';
    for (const k of D.strokes.concat(D.cur ? [D.cur] : [])) {
      x.strokeStyle = k.c;
      x.lineWidth = k.w * r;
      x.beginPath();
      x.moveTo(k.p[0] * r, k.p[1] * r);
      for (let i = 2; i < k.p.length; i += 2) x.lineTo(k.p[i] * r, k.p[i + 1] * r);
      if (k.p.length === 2) x.lineTo(k.p[0] * r + 0.1, k.p[1] * r + 0.1);
      x.stroke();
    }
  }
  function ink() {
    const w = 350 - (Date.now() - D.sentAt);
    if (w > 0) {
      if (!D.inkT)
        D.inkT = setTimeout(() => {
          D.inkT = 0;
          ink();
        }, w);
      return;
    }
    const S = L.state,
      p = S && S.pub;
    if (!p || p.phase !== 'draw' || p.drawer !== L.seat) return;
    D.sentAt = Date.now();
    L.g('ink', { strokes: D.cur ? D.strokes.concat([D.cur]) : D.strokes });
  } // the TV follows the pen while it moves
  function hookCanvas(el) {
    const cv = el.querySelector('canvas.dgcv');
    if (!cv || cv.__h) return;
    cv.__h = 1;
    const box = cv.getBoundingClientRect();
    cv.width = Math.round(box.width * 2);
    cv.height = Math.round(box.height * 2);
    cvDraw(cv);
    const pt = e => {
      const b = cv.getBoundingClientRect();
      return [Math.round(((e.clientX - b.left) / b.width) * 800), Math.round(((e.clientY - b.top) / b.height) * 800)];
    };
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
      D.cur = { c: COL[D.c], w: SZ[D.s], p: pt(e) };
      cvDraw(cv);
    });
    cv.addEventListener('pointermove', e => {
      if (!D.cur) return;
      const q = pt(e),
        p = D.cur.p;
      if (Math.abs(q[0] - p[p.length - 2]) + Math.abs(q[1] - p[p.length - 1]) < 4) return;
      p.push(q[0], q[1]);
      cvDraw(cv);
      ink();
    });
    const up = () => {
      if (!D.cur) return;
      D.strokes.push(D.cur);
      D.cur = null;
      cvDraw(cv);
      ink();
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
  }
  function ph(el, S) {
    const p = S.pub,
      me = L.seat,
      v = S.priv || {};
    if (!p) return;
    if (!p.P.includes(me))
      return paint(
        el,
        `<div class="ddph"><div class="wait"><b>Look at the TV</b><span>${TITLE} is on</span></div></div>`,
      );
    if (p.phase === 'end' || p.over)
      return paint(
        el,
        `<div class="ddph"><div class="wait">${L.fig ? L.fig(me, 'cheer') : ''}<b>Good drawing!</b><span>${esc((p.over && p.over.summary) || '')}</span></div></div>`,
      );
    const dr = p.drawer === me,
      kk = p.k + ':' + p.phase;
    if (D.k !== p.n + ':' + p.drawer) {
      D.k = p.n + ':' + p.drawer;
      D.strokes = p.phase === 'draw' && p.drawer === me ? (p.ink || []).slice() : []; // a phone that was refreshed gets its picture back
      D.cur = null;
      D.fill = [];
    }
    const pill = (t, go) => `<div class="pill ${go ? 'go' : ''}">${t}</div>`;
    let h = '';
    if (p.phase === 'pick')
      h = dr
        ? `${pill('Pick a word to draw', 1)}<div class="words">${(v.choices || []).map((w, i) => (w ? `<button data-a="dg" data-v='{"a":"word","i":${i}}'><b>${esc(w.toUpperCase())}</b><span>${['Easy', 'Medium', 'Hard'][i]}</span></button>` : '')).join('')}</div><div class="own"><input id="dgown" maxlength="20" placeholder="Or type your own" autocomplete="off"><button class="btn2" data-a="dgown">Draw it</button></div><button class="lnk" data-a="dg" data-v='{"a":"reroll"}'>New words</button>`
        : `${pill(`${nm(S, p.drawer)} is picking a word`)}<div class="wait tall">${L.fig ? L.fig(p.drawer, 'happy') : ''}<b>Get ready to guess</b><span>🔥 Streak ${p.streak}</span></div>`;
    else if (p.phase === 'draw')
      h = dr
        ? `<div class="wd">Draw: <b>${esc(String(v.word || '').toUpperCase())}</b></div><div class="cvw"><canvas class="dgcv"></canvas></div><div class="tools">${COL.map((c, i) => `<button class="c ${D.c === i ? 'on' : ''}" style="--c:${c}" data-a="dgc" data-i="${i}" aria-label="Color ${i + 1}"></button>`).join('')}</div><div class="tools">${SZ.map((s, i) => `<button class="z ${D.s === i ? 'on' : ''}" data-a="dgz" data-i="${i}" aria-label="Brush ${i + 1}"><i style="width:${4 + i * 6}px;height:${4 + i * 6}px"></i></button>`).join('')}<button class="btn2 lt" data-a="dgundo">↶ Undo</button><button class="btn2 lt" data-a="dgclear">Clear</button><button class="btn2 pk" data-a="dgsend">Send</button></div>`
        : `${pill(`${nm(S, p.drawer)} is drawing`)}<div class="dgsee">${svgArt(p.ink)}${p.ink && p.ink.length ? '' : '<span>Their drawing shows up here</span>'}</div><div class="dgsub">Get your guess ready</div>`;
    else if (p.phase === 'guess') {
      if (dr)
        h = `${pill(`${nm(S, p.guesser)} is guessing`)}<div class="dgsee">${svgArt(p.ink)}</div><div class="wait"><b>${esc(String(v.word || '').toUpperCase())}</b><span>Fingers crossed${p.wrong ? ` · ${p.wrong} wrong` : ''}</span></div>`;
      else {
        const bank = v.bank || [],
          w = String(v.word || '');
        let j = 0;
        const blanks = [...w]
          .map(ch =>
            ch === '_'
              ? (() => {
                  const q = j++,
                    f = D.fill[q],
                    hl = p.hint[q];
                  return f != null
                    ? `<button data-a="dgun" data-j="${q}">${bank[f]}</button>`
                    : `<button disabled>${hl || ''}</button>`;
                })()
              : '<span class="sp"></span>',
          )
          .join('');
        h = `${pill('Spell the word', 1)}<div class="dgsee sm">${svgArt(p.ink)}</div><div class="bl">${blanks}</div><div class="bk">${bank.map((c, i) => `<button data-a="dgt" data-i="${i}" ${D.fill.includes(i) ? 'disabled' : ''}>${c}</button>`).join('')}</div><div class="row3"><button class="btn2 lt" data-a="dg" data-v='{"a":"hint"}'>💡 Hint</button><button class="btn2 lt" data-a="dgback">Clear</button><button class="btn2 lt" data-a="dg" data-v='{"a":"giveup"}'>Give up</button></div>`;
      }
    } else if (p.phase === 'result' && p.last)
      h = `<div class="dgsee">${svgArt(p.ink)}</div><div class="wait"><b>${p.last.ok ? 'Got it! 🎉' : 'So close'}</b><span>${esc(p.last.word.toUpperCase())} · 🔥 Streak ${p.streak}</span></div>`;
    const key =
      kk +
      '|' +
      (p.phase === 'guess' && !dr
        ? D.fill.join(',') + '|' + p.hint
        : p.phase === 'draw' && !dr
          ? (p.ink || []).length + '.' + (p.ink || []).reduce((n, k) => n + k.p.length, 0)
          : '') +
      '|' +
      D.c +
      D.s +
      (v.choices || []).join();
    if (el.__dgk !== key || !el.firstChild) {
      el.__dgk = key;
      el.__hk = null;
      el.innerHTML = `<div class="ddph">${h}</div>`;
    }
    hookCanvas(el);
  }
  function act(a, b, S) {
    const p = S && S.pub,
      v = (S && S.priv) || {};
    L.buzz && L.buzz(12);
    const el = document.getElementById('gm'),
      rer = () => {
        el.__dgk = null;
        ph(el, S);
      };
    if (a === 'dg') {
      let m = null;
      try {
        m = JSON.parse(b.dataset.v);
      } catch (error) {
        report(error);
      }
      if (!m) return;
      const x = m.a;
      delete m.a;
      L.g(x, m);
      return;
    }
    if (a === 'dgown') {
      const i = document.getElementById('dgown');
      if (i && i.value.trim().length > 1) L.g('own', { w: i.value.trim() });
      return;
    }
    if (a === 'dgc') {
      D.c = +b.dataset.i;
      return rer();
    }
    if (a === 'dgz') {
      D.s = +b.dataset.i;
      return rer();
    }
    if (a === 'dgundo') {
      D.strokes.pop();
      D.sentAt = 0;
      ink();
      return rer();
    }
    if (a === 'dgclear') {
      D.strokes = [];
      D.sentAt = 0;
      ink();
      return rer();
    }
    if (a === 'dgsend') {
      if (!D.strokes.length) {
        L.sfx && L.sfx('buzz');
        return;
      }
      L.g('art', { strokes: D.strokes });
      L.sfx && L.sfx('pop');
      return;
    }
    if (a === 'dgt') {
      const i = +b.dataset.i,
        n = String(v.word || '')
          .split('')
          .filter(c => c === '_').length;
      if (D.fill.length >= n || D.fill.includes(i)) return;
      D.fill.push(i);
      rer();
      if (D.fill.length === n) {
        const g = D.fill.map(k => (v.bank || [])[k]).join('');
        L.g('guess', { w: g });
        setTimeout(() => {
          if (p && el.querySelector('.ddph')) {
            D.fill = [];
            el.querySelector('.ddph').classList.add('shake');
            setTimeout(rer, 450);
          }
        }, 700);
      }
      return;
    }
    if (a === 'dgun') {
      D.fill.splice(+b.dataset.j, 1);
      return rer();
    }
    if (a === 'dgback') {
      D.fill = [];
      return rer();
    }
  }
  L.game('tvdg', { title: TITLE, hideHost: true, noBubble: true, noLeadBan: true, tv, ph, act });
})();

/* own class names: they clashed with another game played on the same phone */
addStyles(`
      .ddph .dgsee {
        position: relative;
        width: min(82vw, 330px);
        aspect-ratio: 1;
        margin: 10px auto;
        border-radius: 20px;
        background: #fff;
        border: 3px solid #f7b6d2;
        display: grid;
        place-items: center;
        overflow: hidden;
      }
      .ddph .dgsee svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }
      .ddph .dgsee span {
        font-weight: 800;
        color: #8a8396;
      }
      .ddph .tools:has(.c) {
        gap: 4px;
      }
      .ddph .tools .btn2.pk {
        flex: 1 0 100%;
        font-size: 19px;
        padding: 13px;
        background: #2a2d3a;
      }
      .ddph .bk button {
        height: clamp(46px, 7.4vh, 66px);
      }
      .ddph .words button {
        padding: clamp(14px, 2.6vh, 24px) 18px;
      }
      .ddph .row3 .btn2,
      .ddph .own .btn2 {
        padding: clamp(10px, 1.7vh, 16px) 16px;
      }
      .ddph .dgsee.sm {
        width: min(100%, 38vh);
      }
      html.ph:not(.tv3d) .ddph .dgsee.sm {
        width: min(100%, calc(100dvh - 424px));
        margin: 4px auto;
      }
      .ddph .wait.tall {
        min-height: 56vh;
      }
      .ddph .wait .fig {
        height: min(34vh, 280px);
        justify-self: center;
      }
      .ddph .dgsub {
        text-align: center;
        font-weight: 900;
        font-size: 18px;
      }
    `);
