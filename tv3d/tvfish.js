/* Made by tools/one-phone-screens.js from public/games/tvfish.js. Do not edit here. */
/*
 * Go Fish on the TV, 1-6 players. TV: the green felt table with the pond, every ask played out big,
 * books per player. Phones: your own hand. On your turn tap a card, pick who to ask, tap Ask.
 */
(function () {
  const { esc, playerColor, playerName, isComputer } = L;
  const SY = { S: '♠', H: '♥', D: '♦', C: '♣' },
    RED = { H: 1, D: 1 };
  const plural = r =>
    r === '6'
      ? 'sixes'
      : r === 'A'
        ? 'Aces'
        : r === 'J'
          ? 'Jacks'
          : r === 'Q'
            ? 'Queens'
            : r === 'K'
              ? 'Kings'
              : r + 's';
  const card = (c, cls) => {
    const r = c.slice(0, -1),
      s = c.slice(-1);
    return `<span class="gqc ${RED[s] ? 'red' : ''} ${cls || ''}"><b>${r}</b><i>${SY[s]}</i><em>${SY[s]}</em></span>`;
  };
  addStyles(`
    html.ingame:has(.gqtv) #stage {
      top: 0;
      padding: 0;
    }
    html.ingame:has(.gqtv) .tvtop,
    html.ingame:has(.gqtv) #host,
    html.ingame:has(.gqtv) #bubble {
      display: none !important;
    }
    .gqtv {
      position: absolute;
      inset: 0;
      overflow: hidden;
      font-family: "Lavi Text", ui-rounded, system-ui, sans-serif;
      color: #fff;
      background:
        url(./art/mm/wood_mid.webp) center/cover,
        #8a5530;
    }
    .gqtv .gqfelt {
      position: absolute;
      left: 40px;
      top: 40px;
      width: 1300px;
      height: 1000px;
      border-radius: 60px;
      background:
        radial-gradient(ellipse 58% 50% at 45% 34%, rgba(206, 255, 196, 0.3), transparent 72%),
        repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.022) 0 2px, transparent 2px 5px),
        repeating-linear-gradient(-45deg, rgba(0, 30, 12, 0.06) 0 2px, transparent 2px 5px),
        radial-gradient(ellipse at 46% 40%, #2fa866, #1b7a45 58%, #0f5230);
      border: 14px solid #6b4122;
      box-shadow:
        inset 0 20px 26px -8px rgba(0, 24, 10, 0.55),
        inset 0 0 90px rgba(0, 34, 16, 0.42),
        inset 0 0 0 3px rgba(20, 8, 0, 0.35),
        0 -3px 0 #a8703f,
        0 12px 0 #3a2010,
        0 30px 44px rgba(20, 8, 0, 0.5);
      box-sizing: border-box;
    }
    .gqc {
      position: relative;
      display: inline-block;
      width: var(--cw, 96px);
      height: calc(var(--cw, 96px) * 1.4);
      border-radius: calc(var(--cw, 96px) * 0.12);
      background: linear-gradient(160deg, #fff, #fff6e4);
      border: calc(var(--cw, 96px) * 0.035) solid #2a2035;
      box-shadow:
        0 calc(var(--cw, 96px) * 0.05) 0 #2a2035,
        0 calc(var(--cw, 96px) * 0.1) calc(var(--cw, 96px) * 0.16) rgba(0, 0, 0, 0.3);
      color: #2a2035;
      box-sizing: border-box;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      flex: none;
    }
    .gqc.red {
      color: #e23d5a;
    }
    .gqc b {
      position: absolute;
      left: 8%;
      top: 3%;
      font-size: calc(var(--cw, 96px) * 0.34);
      line-height: 1;
    }
    .gqc i {
      position: absolute;
      left: 10%;
      top: 28%;
      font-style: normal;
      font-size: calc(var(--cw, 96px) * 0.22);
      line-height: 1;
    }
    .gqc em {
      position: absolute;
      right: 8%;
      bottom: 4%;
      font-style: normal;
      font-size: calc(var(--cw, 96px) * 0.6);
      line-height: 1;
      opacity: 0.9;
    }
    .gqback {
      position: absolute;
      width: var(--cw, 80px);
      height: calc(var(--cw, 80px) * 1.4);
      border-radius: calc(var(--cw, 80px) * 0.12);
      background:
        url(./art/mm/pawback.webp) center/100% 100% no-repeat,
        #fb60a6;
      box-shadow:
        0 4px 0 rgba(0, 0, 0, 0.35),
        0 8px 14px rgba(0, 0, 0, 0.3);
    }
    .gqtv .gqpond {
      position: absolute;
      left: 50%;
      top: 53%;
      width: 700px;
      height: 420px;
      --cw: 92px;
      transform: translate(-50%, -50%);
    }
    /* the pond is water, players talk, a new book gets its moment */
    .gqtv .gqpond::before {
      content: "";
      position: absolute;
      inset: -72px -134px -78px;
      background: url(./art/fish/pond.webp) center/100% 100% no-repeat;
      filter: drop-shadow(0 12px 12px rgba(0, 20, 10, 0.4));
    }
    .gqtv .gqpond::after {
      content: "";
      position: absolute;
      left: 50%;
      top: 50%;
      width: 300px;
      height: 180px;
      margin: -90px 0 0 -150px;
      border-radius: 50%;
      border: 5px solid rgba(255, 255, 255, 0.55);
      animation: gqrip 3.4s ease-out infinite;
    }
    @keyframes gqrip {
      0% {
        transform: scale(0.3);
        opacity: 0.9;
      }
      100% {
        transform: scale(1.7);
        opacity: 0;
      }
    }
    .gqtv .gqsay {
      position: absolute;
      bottom: 186px;
      z-index: 7;
      max-width: 330px;
      transform: translateX(-50%);
      padding: 14px 28px 15px;
      border-radius: 30px;
      background: #fff;
      color: #2a2d3a;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 40px;
      line-height: 1.05;
      text-align: center;
      white-space: nowrap;
      box-shadow:
        0 0 0 5px var(--pc),
        0 12px 22px rgba(0, 0, 0, 0.35);
      transform-origin: 50% 120%;
      animation: gqsay 0.32s cubic-bezier(0.2, 1.5, 0.4, 1) var(--d, 0s) both;
    }
    .gqtv .gqsay::after {
      content: "";
      position: absolute;
      left: 50%;
      bottom: -19px;
      width: 26px;
      height: 26px;
      margin-left: -13px;
      background: #fff;
      transform: rotate(45deg);
      border-right: 5px solid var(--pc);
      border-bottom: 5px solid var(--pc);
      box-sizing: border-box;
    }
    .gqtv .gqsay.no {
      background: #2389c4;
      color: #fff;
    }
    .gqtv .gqsay.no::after {
      background: #2389c4;
    }
    @keyframes gqsay {
      from {
        transform: translateX(-50%) scale(0.2);
        opacity: 0;
      }
    }
    .gqtv .gqbook {
      position: absolute;
      left: 50%;
      top: 54%;
      z-index: 8;
      --cw: 158px;
      width: 0;
      height: 0;
      pointer-events: none;
      animation: gqbk 3.1s ease both var(--d, 0s);
    }
    @keyframes gqbk {
      0% {
        transform: scale(0.3);
        opacity: 0;
      }
      9% {
        transform: scale(1.12);
        opacity: 1;
      }
      15%,
      84% {
        transform: none;
        opacity: 1;
      }
      100% {
        transform: translateY(-40px) scale(0.8);
        opacity: 0;
      }
    }
    .gqtv .gqbook .gqc {
      position: absolute;
      left: -79px;
      top: -150px;
      transform-origin: 50% 130%;
      transform: rotate(var(--r));
    }
    .gqtv .gqbook > b {
      position: absolute;
      left: 0;
      top: 92px;
      transform: translateX(-50%);
      white-space: nowrap;
      padding: 12px 38px 14px;
      border-radius: 999px;
      background: var(--pc);
      color: #fff !important;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 52px;
      line-height: 1.05;
      box-shadow:
        0 0 0 6px #fff,
        0 14px 26px rgba(0, 0, 0, 0.4);
    }
    html:root:root .gqtv .gqbooks u {
      font-size: 25px !important;
      line-height: 1.1;
      padding: 2px 11px 3px !important;
      border-radius: 9px !important;
      background: #ffdcea !important;
      color: #b0175c !important;
      box-shadow: none !important;
    }
    .gqkoi {
      position: absolute;
      left: 0;
      top: 0;
      width: 132px;
      height: 66px;
      background: url(./art/fish/koi.webp) 0 0/800% 300% no-repeat;
      offset-rotate: auto;
      filter: drop-shadow(0 9px 5px rgba(0, 30, 80, 0.4));
    }
    .gqtv .gqsplash {
      position: absolute;
      left: 50%;
      top: calc(53% + 10px);
      width: 0;
      height: 0;
      z-index: 5;
      pointer-events: none;
    }
    .gqtv .gqsplash > * {
      position: absolute;
      left: 0;
      top: 0;
    }
    .gqtv .gqsplash u {
      width: 420px;
      height: 230px;
      margin: -115px 0 0 -210px;
      border-radius: 50%;
      border: 9px solid #fff;
      box-sizing: border-box;
      opacity: 0;
      animation: gqrg 0.95s ease-out both var(--d);
    }
    @keyframes gqrg {
      0% {
        transform: scale(0.1);
        opacity: 0;
      }
      15% {
        opacity: 0.95;
      }
      100% {
        transform: scale(1.5);
        opacity: 0;
      }
    }
    .gqtv .gqsplash s {
      width: 20px;
      height: 26px;
      margin: -13px;
      border-radius: 50% 50% 50% 50%/62% 62% 40% 40%;
      background: #e9faff;
      box-shadow: inset -3px -4px 0 #9bd9f2;
      opacity: 0;
      animation: gqdr 0.8s linear both var(--d);
    }
    @keyframes gqdr {
      0% {
        transform: none;
        opacity: 0;
        animation-timing-function: cubic-bezier(0.1, 0.6, 0.4, 1);
      }
      8% {
        opacity: 1;
      }
      50% {
        transform: translate(calc(var(--x) * 0.55), var(--y));
        opacity: 1;
        animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.4);
      }
      100% {
        transform: translate(var(--x), 40px) scale(0.6);
        opacity: 0;
      }
    }
    .gqtv .gqsplash i {
      width: 264px;
      height: 132px;
      margin: -66px 0 0 -132px;
      background: url(./art/fish/koi.webp) 0 0/800% 300% no-repeat;
      opacity: 0;
      animation: gqleap 1.1s linear both var(--d);
    }
    @keyframes gqleap {
      0% {
        transform: translate(-150px, 40px) rotate(-60deg) scale(0.4);
        opacity: 0;
        animation-timing-function: cubic-bezier(0.15, 0.6, 0.5, 1);
      }
      10% {
        opacity: 1;
      }
      50% {
        transform: translate(0, -250px) rotate(0) scale(1.15);
        opacity: 1;
        animation-timing-function: cubic-bezier(0.5, 0, 0.85, 0.4);
      }
      90% {
        opacity: 1;
      }
      100% {
        transform: translate(150px, 40px) rotate(60deg) scale(0.4);
        opacity: 0;
      }
    }
    .gqtv .gqsplash b {
      transform: translate(-50%, -50%);
      white-space: nowrap;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-weight: 400;
      font-size: 150px;
      line-height: 1;
      color: #fff;
      -webkit-text-stroke: 26px #1666a8;
      paint-order: stroke fill;
      filter: drop-shadow(0 9px 0 rgba(8, 50, 95, 0.55));
      animation: gqword 1.9s cubic-bezier(0.3, 1.4, 0.5, 1) both var(--d);
    }
    @keyframes gqword {
      0% {
        transform: translate(-50%, -50%) scale(0.2);
        opacity: 0;
      }
      14% {
        transform: translate(-50%, -50%) scale(1.1);
        opacity: 1;
      }
      22%,
      86% {
        transform: translate(-50%, -50%);
        opacity: 1;
      }
      100% {
        transform: translate(-50%, -60%) scale(0.9);
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .gqtv .gqpond::after,
      .gqtv .gqsay {
        animation: none;
      }
      .gqtv .gqsplash :is(i, s, u) {
        display: none;
      }
    }
    .gqtv .gqpond .lab {
      position: absolute;
      left: 50%;
      bottom: -58px;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.35);
      padding: 8px 22px;
      border-radius: 999px;
      font-size: 26px;
      font-weight: 900;
      white-space: nowrap;
    }
    .gqtv .gqmsg {
      position: absolute;
      left: 60px;
      right: 60px;
      top: 56px;
      text-align: center;
    }
    .gqtv .gqmsg b {
      display: block;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 72px;
      line-height: 1.05;
      color: #ffc1da;
      text-shadow: 0 5px 0 rgba(0, 0, 0, 0.35);
    }
    .gqtv .gqmsg span {
      display: block;
      font-size: 34px;
      font-weight: 900;
      margin-top: 10px;
      text-shadow: 0 3px 0 rgba(0, 0, 0, 0.3);
    }
    .gqtv .gqshow {
      position: absolute;
      left: 50%;
      top: 48%;
      transform: translate(-50%, -50%);
      display: flex;
      gap: 18px;
      --cw: 150px;
      z-index: 3;
      animation: gfpop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1);
    }
    @keyframes gfpop {
      0% {
        transform: translate(-50%, -50%) scale(0.3);
        opacity: 0;
      }
    }
    .gqtv .gqshow.fish {
      --cw: 170px;
    }
    .gqtv .gqside {
      position: absolute;
      left: 1380px;
      right: 40px;
      top: 40px;
      bottom: 40px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .gqtv .gqban {
      background: linear-gradient(180deg, #2a2035, #1d1626);
      border-radius: 26px;
      padding: 18px 26px;
      border-bottom: 6px solid #f2559a;
    }
    .gqtv .gqban b {
      display: block;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 50px;
      line-height: 1;
      color: #ffc1da;
    }
    .gqtv .gqban span {
      display: block;
      font-size: 24px;
      font-weight: 800;
      color: #e9e2ff;
      margin-top: 8px;
    }
    .gqtv .gqrow {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 10px 16px;
      border-radius: 24px;
      background: rgba(30, 20, 10, 0.62);
      border: 4px solid transparent;
      transition:
        transform 0.3s,
        border-color 0.3s;
    }
    .gqtv .gqrow.turn {
      border-color: var(--pc);
      transform: scale(1.04);
      background: rgba(30, 20, 10, 0.85);
    }
    .gqtv .gqrow.hit {
      border-color: #f2559a;
    }
    :root .gqtv .gqrow .av {
      width: 62px !important;
      height: 62px !important;
      flex: none;
      border-radius: 50%;
      background: #fff;
      border: 0 !important;
      box-shadow: 0 0 0 4px var(--pc);
      overflow: hidden;
      box-sizing: border-box;
    }
    .gqtv .gqrow .cpu {
      width: 62px;
      height: 62px;
      flex: none;
      border-radius: 50%;
      background: #fff;
      box-shadow: 0 0 0 4px var(--pc);
      display: grid;
      place-items: center;
      font-size: 36px;
    }
    .gqtv .gqrow .n {
      flex: 1;
      min-width: 0;
      font-size: 28px;
      font-weight: 900;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .gqtv .gqrow .n small {
      display: block;
      font-size: 17px;
      font-weight: 800;
      color: #ffe7a8;
    }
    .gqtv .gqrow .bk {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 44px;
      line-height: 1;
      color: #ffc1da;
    }
    .gqtv .gqrow .bk small {
      font-family: "Lavi Text", ui-rounded, sans-serif;
      font-size: 14px;
      font-weight: 900;
      color: #e9e2ff;
    }
    .gqtv .gqbooks {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: 4px;
    }
    .gqtv .gqbooks u {
      text-decoration: none;
      font-family: "Lavi Display", ui-rounded, sans-serif;
      font-size: 16px;
      background: #fff;
      color: #2a2035;
      border-radius: 6px;
      padding: 1px 6px;
      box-shadow: 0 2px 0 #2a2035;
    }
    .gqtv .gqhint {
      margin-top: auto;
      background: #fff;
      color: #2a2035;
      border-radius: 26px;
      padding: 18px 24px;
      font-size: 26px;
      font-weight: 900;
      border-bottom: 6px solid #f2559a;
    }

    .gqph {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .gqph .gqhand {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
      --cw: 58px;
    }
    .gqph .gqhand button.nw {
      position: relative;
    }
    .gqph .gqhand button.nw::after {
      content: "New";
      position: absolute;
      right: -4px;
      top: -10px;
      background: #f2559a;
      color: #fff;
      font:
        600 14px/1 Fredoka,
        system-ui,
        sans-serif;
      border-radius: 99px;
      padding: 4px 10px;
      box-shadow: 0 0 0 2px #fff;
      z-index: 2;
      animation: nw29 0.35s cubic-bezier(0.3, 1.6, 0.5, 1);
    }
    @keyframes nw29 {
      from {
        transform: scale(0.2);
      }
    }
    .gqph .gqhand button {
      border: 0;
      padding: 0;
      background: none;
      border-radius: 10px;
      transition: transform 0.15s;
    }
    .gqph .gqhand {
      gap: 8px;
    }
    .gqph .gqhand:not(:has(> :nth-child(5))) {
      --cw: calc((min(100vw, 430px) - 60px) / 4);
    }
    .gqph .gqhand:has(> :nth-child(5)):not(:has(> :nth-child(7))) {
      --cw: calc((min(100vw, 430px) - 60px) / 4);
      max-width: calc(3 * var(--cw) + 18px);
      margin-left: auto;
      margin-right: auto;
    }
    .gqph .gqhand:has(> :nth-child(7)):not(:has(> :nth-child(9))) {
      --cw: calc((min(100vw, 430px) - 60px) / 4);
    }
    .gqph .gqhand:has(> :nth-child(9)):not(:has(> :nth-child(11))) {
      --cw: calc((min(100vw, 430px) - 68px) / 5);
    }
    .gqph .gqhand button.on {
      transform: translateY(-10px);
    }
    .gqph .gqhand button.on .gqc {
      box-shadow:
        0 0 0 4px #ff4fa3,
        0 4px 0 #2a2035;
    }
    .gqph .gqhand button.dim .gqc {
      opacity: 0.55;
    }
    .gqph .gqwho {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .gqph .gqwho button {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px 6px 6px;
      border-radius: 999px;
      border: 3px solid var(--pc);
      background: #fff;
      font-weight: 900;
      font-size: 15px;
      color: #2a2035;
    }
    .gqph .gqwho button.on {
      background: var(--pc);
      color: #fff;
    }
    .gqph .gqwho .av {
      width: 34px !important;
      height: 34px !important;
      border-radius: 50%;
    }
    .gqph .gqwho .cpu {
      font-size: 22px;
    }
    .gqph .gqask[disabled] {
      opacity: 0.45;
    }
    /* the 13 books */
    .gqset {
      background: #fff;
      border-radius: 20px;
      padding: 12px 14px 12px;
      box-shadow: 0 4px 14px rgba(194, 58, 120, 0.12);
      color: #2a2d3a;
    }
    .gqset b {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 17px;
      font-weight: 700;
    }
    .gqset b small {
      font-size: 13px;
      font-weight: 500;
      color: #6e6474;
    }
    .gqset > div {
      display: grid;
      grid-template-columns: repeat(13, 1fr);
      gap: 3px;
      margin: 9px 0;
    }
    .gqset u {
      text-decoration: none;
      text-align: center;
      font-weight: 700;
      font-size: 13px;
      line-height: 32px;
      border-radius: 7px;
      background: #f6edf3;
      color: #7a6f80;
    }
    .gqset u.got {
      background: var(--pc);
      color: #fff;
      animation: gfpop2 0.45s cubic-bezier(0.2, 1.6, 0.4, 1);
    }
    @keyframes gfpop2 {
      0% {
        transform: scale(0.3);
      }
    }
    .gqset span {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 6px;
      align-items: center;
      font-size: 14px;
      font-weight: 600;
    }
    .gqset span i {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--pc);
    }
    .gqset span i:not(:first-child) {
      margin-left: 10px;
    }
    .gqph .gqlast {
      background: #fff;
      border-radius: 16px;
      padding: 10px 14px;
      font-weight: 800;
      border: 3px solid #2a2035;
    }
  `);
  const { paintOnce } = L;
  const R = (i, k) => {
    const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  function what(S, p) {
    // the latest ask, as a headline and a line
    const l = p.last;
    if (!l) return null;
    const a = playerName(S, l.by),
      b = playerName(S, l.to),
      r = plural(l.r);
    const head = `${a} asks ${b} for ${r}`;
    const res = l.got
      ? `${b} hands over ${l.got === 1 ? 'one' : l.got}! ${a} goes again.`
      : l.lucky
        ? `Go Fish... and ${a} fished one! Go again.`
        : l.empty
          ? 'Go Fish... but the pond is empty.'
          : `Go Fish! ${a} takes a card from the pond.`;
    const you = t =>
      t
        .replace(/\bYou asks\b/, 'You ask')
        .replace(/\bYou hands\b/, 'You hand')
        .replace(/\bYou goes\b/, 'You go')
        .replace(/\bYou takes\b/, 'You take')
        .replace(/ asks You /, ' asks you ');
    return { head: you(head), res: you(res) + (l.book ? ` New book of ${L.andList(l.book.map(plural))}!` : '') };
  }
  function side(S, p) {
    const rows = p.P.map(
      s =>
        `<div class="gqrow ${p.turn === s && p.phase === 'play' ? 'turn' : ''} ${p.last && p.last.to === s && p.busy ? 'hit' : ''}" style="--pc:${playerColor(S, s)}">${s === 'cpu' ? '<div class="cpu">🤖</div>' : L.av(s)}<div class="n">${playerName(S, s)}${p.books[s].length ? '' : '<small>No books yet</small>' /* counts sit under the hands */}<div class="gqbooks">${p.books[s].map(r => `<u><q>${r}</q></u>`).join('')}</div></div><div class="bk">${p.books[s].length}<small>books</small></div></div>`,
    ).join('');
    const hint =
      p.phase !== 'play'
        ? 'All the books are made!'
        : p.busy
          ? `${playerName(S, p.turn)} is asking...` /* */
          : isComputer(S, p.turn)
            ? `${playerName(S, p.turn)} is thinking...`
            : `${playerName(S, p.turn)}, ask someone on your phone`;
    return `<div class="gqside"><div class="gqban"><b>Go Fish</b><span>${p.P.reduce((a, s) => a + p.books[s].length, 0)} of 13 books made</span></div>${rows}<div class="gqhint">${hint}</div></div>`;
  }
  /* cards travel. A layer inside the TV picture, so it scales with it; the next repaint clears it */
  const CF = {
    still: () => {
      return matchMedia('(prefers-reduced-motion: reduce)').matches;
    },
    at(root, e, s, r) {
      const R = root.getBoundingClientRect(),
        k = R.width / root.offsetWidth || 1,
        b = e.getBoundingClientRect();
      return { x: (b.left + b.width / 2 - R.left) / k, y: (b.top + b.height / 2 - R.top) / k, s: s || 1, r: r || 0 };
    },
    fly(root, html, cw, pts, o) {
      let l = root.querySelector('.gncf');
      if (!l) {
        l = document.createElement('div');
        l.className = 'gncf';
        l.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden';
        root.appendChild(l);
      }
      const e = document.createElement('div');
      e.style.cssText = `position:absolute;left:0;top:0;--cw:${cw}px;width:${cw}px;height:${cw * 1.4}px;margin:${-cw * 0.7}px 0 0 ${-cw / 2}px`;
      e.innerHTML = html;
      const c = e.firstElementChild;
      if (c) {
        c.style.position = 'absolute';
        c.style.left = c.style.top = '0';
        c.style.transform = 'none';
        c.style.animation = 'none';
      }
      l.appendChild(e);
      const T = (p, lift, r) =>
          `translate(${p.x.toFixed(1)}px,${(p.y - (lift || 0)).toFixed(1)}px) rotate(${r != null ? r : p.r}deg) scale(${p.s})`,
        K = [];
      pts.forEach((p, i) => {
        if (i) {
          const q = pts[i - 1],
            d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d > 40)
            K.push({
              offset: (p.t + q.t) / 2,
              transform: T(
                { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, s: Math.max(p.s, q.s) * 0.98 },
                Math.min(90, d * 0.12),
                (p.r + q.r) / 2 + (p.x > q.x ? 7 : -7),
              ),
              easing: 'cubic-bezier(.3,.6,.35,1)',
            });
        }
        K.push({ offset: p.t, transform: T(p), easing: i < pts.length - 1 ? 'cubic-bezier(.6,0,.75,.45)' : 'linear' });
      });
      const a = e.animate(K, { duration: o.dur, delay: o.delay || 0, fill: 'both' });
      if (o.fade)
        e.animate([{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], {
          duration: o.dur,
          delay: o.delay || 0,
          fill: 'both',
        });
      if (o.hide) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: o.delay || 0, fill: 'both' });
      a.onfinish = () => {
        e.remove();
      };
    },
  };
  let cfK = null;
  function cfFish(el, p) {
    const root = el.querySelector('.gqtv'),
      l = p.last,
      k = p.gid + ':' + (l ? l.k : 0);
    if (!root || !root.animate || k === cfK) return;
    const first = cfK === null || cfK.split(':')[0] !== String(p.gid);
    cfK = k;
    if (CF.still()) return;
    const row = s => {
        const h = root.querySelectorAll('.hand-count .fan')[p.P.indexOf(s)];
        if (h && h.offsetWidth) return h;
        const r = root.querySelectorAll('.gqrow')[p.P.indexOf(s)];
        return r && (r.querySelector('.av,.cpu') || r);
      },
      pond = root.querySelector('.gqpond'),
      back = '<span class="gqback"></span>';
    if (!pond) return;
    const P0 = CF.at(root, pond);
    if (!l) {
      if (first && p.phase === 'play') {
        const n = Math.min(7, (30 / p.P.length) | 0);
        for (let i = 0; i < n * p.P.length; i++) {
          const r = row(p.P[i % p.P.length]);
          if (r)
            CF.fly(
              root,
              back,
              80,
              [
                { ...P0, t: 0 },
                { ...CF.at(root, r, 0.45, 12), t: 1 },
              ],
              { dur: 420, delay: 250 + i * 55, fade: 1, hide: 1 },
            );
        }
      }
      return;
    }
    if (first || !p.busy) return;
    const by = row(l.by),
      to = row(l.to),
      show = root.querySelector('.gqshow');
    if (show && by && (l.got ? to : 1)) {
      show.style.animation = 'none';
      const cs = [...show.children],
        cw = l.got ? 150 : 170,
        src = l.got ? CF.at(root, to, 0.4, -10) : { ...P0, s: 0.5, r: -14 },
        dst = CF.at(root, by, 0.38, 10);
      const go = cs.map((c, i) => [c.outerHTML, { ...CF.at(root, c), r: (i - (cs.length - 1) / 2) * 3 }]);
      show.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1700 });
      go.forEach(([h, m], i) =>
        CF.fly(
          root,
          h,
          cw,
          [
            { ...src, t: 0 },
            { ...m, t: 0.3 },
            { ...m, t: 0.66 },
            { ...dst, t: 1 },
          ],
          { dur: 1380, delay: i * 60, fade: 1 },
        ),
      );
    } else if (l.fished && by)
      CF.fly(
        root,
        back,
        80,
        [
          { ...P0, t: 0 },
          { ...CF.at(root, by, 0.5, 12), t: 1 },
        ],
        { dur: 620, delay: 380, fade: 1, hide: 1 },
      );
  }
  /* who says what, over their own cards */
  const talk = (S, p, l) => {
    if (!l || !p.busy || !document.documentElement.classList.contains('has-players-strip')) return '';
    const n = p.P.length,
      x = s => `left:${(30 + ((p.P.indexOf(s) + 0.5) / n) * 1212).toFixed(0)}px;--pc:${playerColor(S, s)}`;
    return `<div class="gqsay" style="${x(l.by)}">Got any ${plural(l.r)}?</div><div class="gqsay ${l.got ? '' : 'no'}" style="${x(l.to)};--d:.45s${Math.abs(p.P.indexOf(l.to) - p.P.indexOf(l.by)) === 1 && n > 3 ? ';bottom:262px' : ''}">${l.got ? 'Here you go!' : 'Go Fish!' + '\u200b'.repeat(7) /* longer than the game's name, or uni5 turns it into the logo */}</div>`;
  };
  /* koi swim round the pond. Their clock is the page's own, so a redraw never makes them jump */
  const KOI = [
    [0, 330, 196, 26, 1, 0],
    [1, 262, 150, 21, -1, 0.35],
    [2, 366, 214, 33, 1, 0.55],
    [0, 208, 116, 18, -1, 0.8],
    [1, 380, 168, 29, -1, 0.1],
  ];
  function swim(el) {
    const pond = el.querySelector('.gqpond');
    if (!pond || pond.querySelector('.gqkoi') || !pond.animate) return;
    const lay = document.createDocumentFragment();
    KOI.forEach(([k, a, b, sec, dir, at]) => {
      const f = document.createElement('span'),
        x = 350,
        y = 214,
        w = dir > 0 ? 1 : 0;
      f.className = 'gqkoi';
      f.style.offsetPath = `path("M${x - a} ${y}A${a} ${b} 0 1 ${w} ${x + a} ${y}A${a} ${b} 0 1 ${w} ${x - a} ${y}Z")`;
      lay.append(f);
      const y0 = k * 50 + '%',
        still = CF.still();
      const go = f.animate([{ offsetDistance: '0%' }, { offsetDistance: '100%' }], {
        duration: sec * 1000,
        iterations: Infinity,
      });
      go.startTime = -at * sec * 1000;
      const tail = f.animate([{ backgroundPosition: '0% ' + y0 }, { backgroundPosition: 800 / 7 + '% ' + y0 }], {
        duration: 700 + sec * 14,
        iterations: Infinity,
        easing: 'steps(8)',
      });
      tail.startTime = 0;
      if (still) [go, tail].forEach(q => q.pause());
    });
    pond.prepend(lay);
  }
  /* nobody had it: a fish jumps and the words fill the pond */
  let spK = '',
    spT = 0;
  const splash = (S, p, l) => {
    if (!l || l.got || !p.busy) return '';
    const k = p.gid + ':' + l.k,
      now = performance.now();
    if (k !== spK) {
      spK = k;
      spT = now;
    }
    const d = ms => `--d:${Math.round((ms - (now - spT)) / 10) / 100}s`,
      kind = l.k % 3;
    const drops = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 11 - 0.5) * 2;
      return `<s style="${d(560 + (i % 3) * 40)};--x:${Math.round(a * 260)}px;--y:${-Math.round(150 + 90 * R(i, 4))}px"></s>`;
    }).join('');
    return `<div class="gqsplash" data-n><u style="${d(520)}"></u><u style="${d(740)}"></u>${drops}<i style="${d(480)};background-position:0 ${kind * 50}%"></i><b style="${d(620)}">${l.empty ? 'No fish left!' : l.lucky ? 'Lucky fish!' : 'Go Fish!' + '\u200b'.repeat(7)}</b></div>`;
  };
  let bkK = '',
    bkT = 0;
  const bookUp = (S, p, l) => {
    if (!l || !l.book || !l.book.length) return '';
    const k = p.gid + ':' + l.k,
      now = performance.now();
    if (k !== bkK) {
      bkK = k;
      bkT = now;
    }
    const d = 900 - (now - bkT);
    if (d < -3000) return '';
    const b = l.book[l.book.length - 1];
    return `<div class="gqbook" data-n style="--pc:${playerColor(S, l.by)};--d:${Math.round((d / 1000) * 100) / 100}s">${['S', 'H', 'C', 'D'].map((u, i) => card(b + u).replace('class="gqc', `style="--r:${(i - 1.5) * 15}deg" class="gqc`)).join('')}<b>${playerName(S, l.by)} made a book of ${plural(b)}!</b></div>`;
  };
  function tv(el, S) {
    const p = S.pub;
    if (!p) return;
    const w = what(S, p),
      l = p.last;
    const pv = Math.min(p.pond, 13),
      pond = Array.from({ length: pv }, (_, k) => {
        const a = R(k, 1) * Math.PI * 2,
          rad = Math.sqrt(R(k, 2));
        return `<span class="gqback" style="left:${(50 + Math.cos(a) * rad * 40).toFixed(1)}%;top:${(50 + Math.sin(a) * rad * 32).toFixed(1)}%;transform:translate(-50%,-50%) rotate(${(R(k, 3) * 70 - 35).toFixed(0)}deg)"></span>`;
      }).join('');
    const show =
      l && p.busy
        ? l.got && l.cards
          ? `<div class="gqshow">${l.cards.map(c => card(c)).join('')}</div>`
          : l.lucky && l.fishCard
            ? `<div class="gqshow fish">${card(l.fishCard)}</div>`
            : ''
        : '';
    const msg =
      p.phase === 'done'
        ? `<b>All 13 books made!</b>`
        : w && !p.busy && l && l.by !== p.turn
          ? `<b class="fish-turn">${playerName(S, p.turn)}’s turn</b><span>Last: ${w.head.replace(/ asks? /, ' asked ')}. ${w.res.replace(/ goes again\.| Go again\./, '')}</span>`
          : w
            ? `<b>${w.head}</b><span>${w.res}</span>`
            : `<b class="fish-turn">${playerName(S, p.turn)} goes first</b><span>Ask anyone for a card like one of yours. Four alike make a book.</span>`;
    paintOnce(
      el,
      `<div class="gqtv"><div class="gqfelt"><div class="gqmsg">${msg}</div><div class="gqpond">${pond}<span class="lab">${p.pond ? `Pond · ${p.pond}` : 'The pond is empty'}</span></div>${show}${splash(S, p, l)}${talk(S, p, l)}${bookUp(S, p, l)}</div>${side(S, p)}</div>`,
    );
    swim(el);
    requestAnimationFrame(() => cfFish(el, p));
  }
  let pick = { r: null, to: null, k: -1 };
  let N29 = { g: null, h: null, f: [], t: 0 };
  const new29 = (g, hand) => {
    if (N29.g !== g || !N29.h) {
      N29 = { g, h: hand.slice(), f: [], t: 0 };
      return [];
    }
    const add = hand.filter(c => !N29.h.includes(c));
    if (add.length || hand.length !== N29.h.length) {
      N29.h = hand.slice();
      if (add.length) {
        N29.f = add.length <= 3 ? add : [];
        N29.t = Date.now();
      }
    }
    return N29.f;
  };
  function ph(el, S) {
    const p = S.pub,
      me = L.seat,
      hand = (S.priv || {}).hand || [],
      nw = new29(p.gid || 0, hand);
    if (p.over)
      return paintOnce(
        el,
        `<div class="cxwait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    if (!p.P.includes(me))
      return paintOnce(el, `<div class="cxwait"><b>Watch the TV</b><span>Go Fish is on</span></div>`);
    const mine = p.phase === 'play' && p.turn === me && !p.busy,
      opp = p.P.filter(s => s !== me && p.n[s]);
    if (pick.k !== p.k) pick = { r: null, to: null, k: p.k };
    if (pick.r && !hand.some(c => c.slice(0, -1) === pick.r)) pick.r = null;
    if (!pick.to && opp.length === 1) pick.to = opp[0];
    const w = what(S, p),
      ranks = new Set(hand.map(c => c.slice(0, -1)));
    const head = mine
      ? pick.r
        ? pick.to
          ? `Ask ${playerName(S, pick.to)} for ${plural(pick.r)}?`
          : `Who has ${plural(pick.r)}?`
        : opp.length > 1
          ? 'Your turn: pick a card'
          : 'Your turn: tap a card'
      : p.turn === me
        ? 'Asking...'
        : `${playerName(S, p.turn)}'s turn`;
    const cards =
      hand
        .map(c => {
          const r = c.slice(0, -1);
          return `<button ${mine ? `data-a="gfr" data-r="${esc(r)}"` : 'disabled'} class="${pick.r === r ? 'on' : pick.r ? 'dim' : ''}${nw.includes(c) && Date.now() - N29.t < 7000 ? ' nw' : ''}">${card(c)}</button>`;
        })
        .join('') || '<p class="hs">No cards right now</p>';
    const who =
      mine && opp.length > 1
        ? `<div class="gqwho">${opp.map(s => `<button data-a="gft" data-s="${esc(s)}" class="${pick.to === s ? 'on' : ''}" style="--pc:${playerColor(S, s)}">${s === 'cpu' ? '<span class="cpu">🤖</span>' : L.av(s)}<b>${playerName(S, s)}</b><small>${p.n[s]} card${p.n[s] === 1 ? '' : 's'}</small></button>`).join('')}</div>`
        : '';
    const go = mine
      ? `<button class="btn pink gqask" data-a="gfgo" ${pick.r && pick.to ? '' : 'disabled'}>${pick.r && pick.to ? `Ask ${playerName(S, pick.to)} for ${plural(pick.r)}` : pick.r ? 'Now tap who to ask' : pick.to ? 'Now tap a card' : 'Tap a card, then a player'}</button>`
      : '';
    void ranks;
    return paintOnce(
      el,
      `<div class="gqph"><h1 class="h">${head}</h1>${w ? `<div class="gqlast" style="--pc:${playerColor(S, p.last.by)}">${p.last.by === 'cpu' ? '<i>🤖</i>' : L.av(p.last.by)}<span><b>${w.head.replace(/ asks? /, ' asked ')}</b>${w.res}</span></div>` : ''}<div class="gqhand">${cards}</div>${who}${go}<div class="gqset"><b>Books<small>Four of a kind. Most books wins.</small></b><div>${[
        'A',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
        '10',
        'J',
        'Q',
        'K',
      ]
        .map(r => {
          const o = p.P.find(s => p.books[s].includes(r));
          return `<u class="${o ? 'got' : ''}" style="--pc:${o ? playerColor(S, o) : '#fff'}">${r}</u>`;
        })
        .join(
          '',
        )}</div><span>${p.P.map(s => `<span class="fish-player" style="white-space:nowrap;margin:0"><i style="--pc:${playerColor(S, s)}"></i>${s === me ? 'You' : playerName(S, s)} ${p.books[s].length}</span>`).join(' ') /* dot and name stay together */}</span></div></div>`,
    );
  }
  function rerender() {
    const S = L.state;
    const el = document.querySelector('.gqph') && document.querySelector('.gqph').parentNode;
    if (S && el) {
      el.drawnPage = null;
      ph(el, S);
    }
  }
  function act(a, b) {
    if (a === 'gfr') {
      pick.r = b.dataset.r;
      L.buzz?.(8);
      return rerender();
    }
    if (a === 'gft') {
      pick.to = b.dataset.s;
      L.buzz?.(8);
      return rerender();
    }
    if (a === 'gfgo' && pick.r && pick.to) {
      L.send({ t: 'g', a: 'ask', to: pick.to, r: pick.r });
      L.buzz?.(20);
      pick.r = null;
    }
  }
  L.game('tvfish', { title: 'Go Fish', hideHost: true, noBubble: true, noLeadBan: true, tv, ph, act });
})();
