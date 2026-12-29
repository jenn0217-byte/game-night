/* Made by tools/one-phone-screens.js from public/games/draw.js. Do not edit here. */
/* Made by tools/build.js from src/games/draw. Change it there. */
(() => {
// Draw and Guess: small pictures
/* Draw and Guess: our Drawful-style party game, 2 to 8 phones. Full screen during play (no app bar, no Lavi bubble). */
const { esc, paint } = L;
const AW = 800; // drawing space from the phones
const DOOD = (() => {
  const s = `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><g fill='none' stroke='#8d8576' stroke-width='3' stroke-linecap='round' stroke-linejoin='round' opacity='.22'>
<path d='M40 60 q10 -22 24 -4 t24 2 t24 -4'/><path d='M300 40 l8 18 20 2 -15 13 5 20 -18 -11 -18 11 5 -20 -15 -13 20 -2z'/>
<path d='M200 140 m-4 0 a4 4 0 1 1 8 0 a10 10 0 1 1 -20 0 a16 16 0 1 1 32 0 a22 22 0 1 1 -44 0'/>
<path d='M60 250 v-40 l26 -22 26 22 v40 z M78 250 v-16 h14 v16'/><path d='M330 230 c-20 -30 -50 0 -20 26 c-12 10 -8 30 10 26 c6 18 30 14 30 -4 c18 2 22 -22 6 -28 c10 -20 -14 -34 -26 -20z'/>
<path d='M150 330 l18 -20 18 20 18 -20 18 20 18 -20'/><path d='M330 350 c-10 -14 -30 -4 -20 14 l20 18 20 -18 c10 -18 -10 -28 -20 -14z'/>
<path d='M40 370 c20 -10 30 10 50 0 s30 -10 40 4'/><path d='M250 90 c10 -10 30 -8 34 6 c12 0 18 16 8 22 h-46 c-12 -4 -10 -24 4 -28z'/>
<circle cx='130' cy='60' r='9'/><path d='M120 190 l14 6 M150 210 l4 14 M110 220 l-12 8'/></g></svg>`;
  return 'url("data:image/svg+xml,' + encodeURIComponent(s.replace(/\n/g, '')) + '")';
})();

// Draw and Guess: how the TV and the phones look
addStyles(`
      html.ingame:has(.dwroot) .tvtop,
      html.ingame:has(.dwroot) #host,
      html.ingame:has(.dwroot) #bubble {
        display: none !important;
      }
      html.ingame:has(.dwroot) #stage {
        top: 0;
        padding: 0;
      }
      .dwroot {
        position: absolute;
        inset: 0;
        overflow: hidden;
        color: #23201c;
        --ink: #23201c;
        --mus: #f2b632;
        --tom: #e8553d;
        --tag: #f28c28;
        --blu: #2f6fd0;
        font-family: "Patrick Hand", var(--font);
      }
      .dwbg {
        position: absolute;
        inset: 0;
        background: #f3efe6;
      }
      .dwbg i {
        position: absolute;
        display: block;
        pointer-events: none;
      }
      .dwbg .dd {
        inset: -420px;
        background-image: ${DOOD};
        background-size: 420px 420px;
        animation: ywpan 60s linear infinite;
      }
      .dwbg .gr {
        inset: 0;
        opacity: 0.35;
        mix-blend-mode: multiply;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .38  0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
      }
      .dwbg .vg {
        inset: 0;
        background: radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(120, 100, 70, 0.28) 100%);
      }
      .dwc {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 0 70px;
      }
      .dwc .T {
        font-family: "Special Elite", monospace;
        font-weight: 400;
      }
      .dwc .ybadge {
        position: absolute;
        left: 0;
        top: 18px;
        z-index: 5;
        background: var(--ink);
        color: #fff;
        border-radius: 0 26px 26px 0;
        padding: 10px 34px 10px 30px;
        box-shadow:
          0 0 0 5px var(--mus),
          0 8px 0 rgba(0, 0, 0, 0.2);
        display: flex;
        flex-direction: column;
        align-items: center;
        line-height: 1.05;
      }
      .dwc .ybadge small {
        font-family: "Patrick Hand";
        font-size: 22px;
        color: var(--mus);
      }
      .dwc .ybadge b {
        font-family: "Lilita One";
        font-weight: 400;
        font-size: 34px;
        letter-spacing: 0.04em;
      }
      .dwc .yhl {
        font-family: "Special Elite", monospace;
        font-size: 96px;
        line-height: 1;
        margin-top: 70px;
        transform: rotate(-2deg);
        text-shadow: 3px 3px 0 rgba(255, 255, 255, 0.8);
        flex: none;
        text-align: center;
      }
      .dwc .yhl.ysm {
        font-size: 76px;
        margin-top: 56px;
      }
      .dwc .ysub {
        font-family: "Patrick Hand";
        font-size: 44px;
        margin-top: 12px;
        transform: rotate(-1deg);
        flex: none;
        color: #4a443b;
        text-align: center;
      }
      .dwc .yul {
        display: block;
        width: 70%;
        height: 22px;
        margin: 4px auto 0;
        overflow: visible;
      }
      .dwc .yul path {
        fill: none;
        stroke: var(--tom);
        stroke-width: 9;
        stroke-linecap: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        animation: ywdraw 0.8s 0.3s ease-out forwards;
      }
      .dwc .ymid {
        flex: 1;
        min-height: 0;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px 0;
      }
      .dwc .ysheet {
        position: relative;
        height: 100%;
        max-height: 720px;
        aspect-ratio: 1;
        background: #fffdf8;
        border-radius: 6px;
        box-shadow:
          0 2px 0 #e2dccf,
          0 18px 40px rgba(80, 60, 30, 0.25);
        transform: rotate(-1.4deg);
        flex: none;
      }
      .dwc .ysheet:before,
      .dwc .ysheet:after {
        content: "";
        position: absolute;
        top: -22px;
        width: 150px;
        height: 46px;
        background: rgba(236, 214, 160, 0.78);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
      }
      .dwc .ysheet:before {
        left: -40px;
        transform: rotate(-32deg);
      }
      .dwc .ysheet:after {
        right: -40px;
        transform: rotate(30deg);
      }
      .dwc .yart {
        position: absolute;
        inset: 3%;
        width: 94%;
        height: 94%;
      }
      .dwc .yart path {
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .dwc .yart.yan path {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        animation: ywdraw 0.45s ease-out forwards;
      }
      .dwc .yby {
        position: absolute;
        right: -20px;
        bottom: -34px;
        font-family: "Patrick Hand";
        font-size: 38px;
        background: #fff;
        padding: 2px 22px;
        border-radius: 8px;
        transform: rotate(3deg);
        box-shadow: 0 4px 0 var(--mus);
      }
      .dwc .yheads {
        display: flex;
        gap: 30px;
        justify-content: center;
        flex: none;
        padding-bottom: 8px;
      }
      .dwc .yhd {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        position: relative;
      }
      .dwc .yhd .yring {
        width: 134px;
        height: 134px;
        border-radius: 50%;
        border: 6px solid var(--ink);
        background: #fff;
        display: grid;
        place-items: center;
        overflow: hidden;
        box-shadow: 0 6px 0 rgba(0, 0, 0, 0.12);
      }
      .dwc .yhd .av {
        width: 118px;
        height: 118px;
        position: relative;
      }
      .dwc .yhd .av svg {
        width: 100%;
        height: 100%;
      }
      .dwc .yhd span {
        font-family: "Patrick Hand";
        font-size: 32px;
        line-height: 1;
      }
      .dwc .yhd.ywait .yring {
        opacity: 0.7;
        filter: grayscale(0.45);
        animation: ydw 1.3s ease-in-out infinite;
      }
      .dwc .yhd.ywait:nth-child(2n) .yring {
        animation-delay: -0.65s;
      }
      .dwc .yhd.ywait:after {
        content: "✏️";
        position: absolute;
        top: -10px;
        right: -14px;
        font-size: 40px;
        animation: ydp 0.45s ease-in-out infinite alternate;
      }
      .dwc .yhd.ywait:nth-child(2n):after {
        animation-delay: -0.2s;
      }
      @keyframes ydw {
        0%,
        100% {
          transform: rotate(-4deg);
        }
        50% {
          transform: rotate(4deg) translateY(-5px);
        }
      }
      @keyframes ydp {
        to {
          transform: translate(-8px, 7px) rotate(-14deg);
        }
      }
      .dwc .yhd.ywait span {
        opacity: 0.55;
      }
      .dwc .yhd .ychk {
        position: absolute;
        top: -6px;
        right: -8px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: var(--mus);
        color: var(--ink);
        font-family: "Lilita One";
        font-size: 32px;
        display: grid;
        place-items: center;
        box-shadow: 0 4px 0 var(--ink);
      }
      .dwc .yhd .ypen2 {
        position: absolute;
        top: -10px;
        left: -12px;
        font-size: 40px;
        transform: rotate(-20deg);
      }
      .dwc .yhd.ypop {
        animation: ywjump 0.7s cubic-bezier(0.3, 1.6, 0.5, 1);
      }
      .dwc .yhd.ypop .ychk {
        animation: ywstamp 0.45s 0.15s both;
      }
      .dwc .yheads.ymany {
        gap: 22px;
      }
      .dwc .yheads.ymany .yring {
        width: 110px;
        height: 110px;
      }
      .dwc .yheads.ymany .av {
        width: 96px;
        height: 96px;
      }
      .dwc .yheads.ymany span {
        font-size: 27px;
      }
      .dwc .yheads.ytiny .yring {
        width: 88px;
        height: 88px;
        border-width: 5px;
      }
      .dwc .yheads.ytiny .av {
        width: 76px;
        height: 76px;
      }
      .dwc .yheads.ytiny span {
        font-size: 23px;
      }
      .dwc .ypen {
        position: relative;
        width: calc(100% + 60px);
        height: 96px;
        flex: none;
        margin-bottom: 8px;
        padding-right: 110px;
      }
      .dwc .ypbar {
        position: relative;
        height: 54px;
        margin-top: 6px;
      }
      .dwc .ypbody {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 100%;
        border-radius: 10px 0 0 10px;
        background: repeating-linear-gradient(-55deg, #f2b632 0 26px, #e8a51f 26px 52px);
        box-shadow:
          inset 0 -8px 0 rgba(0, 0, 0, 0.12),
          inset 0 6px 0 rgba(255, 255, 255, 0.35),
          0 5px 0 rgba(0, 0, 0, 0.18);
        animation: ywwid linear forwards;
      }
      .dwc .ypbody:before {
        content: "";
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 46px;
        border-radius: 10px 0 0 10px;
        background: #f08aa0;
        box-shadow: inset -10px 0 0 #b9b6b0;
      }
      .dwc .yptip {
        position: absolute;
        right: -104px;
        top: 0;
        width: 104px;
        height: 54px;
        background: #f1d3a3;
        clip-path: polygon(0 0, 100% 50%, 0 100%);
        display: block;
      }
      .dwc .yptip:after {
        content: "";
        position: absolute;
        right: 0;
        top: 19px;
        width: 30px;
        height: 16px;
        background: var(--ink);
        clip-path: polygon(0 0, 100% 50%, 0 100%);
      }
      .dwc .ypsec {
        position: absolute;
        right: -60px;
        top: -62px;
        font-family: "Lilita One";
        font-size: 48px;
        color: var(--ink);
        background: #fff;
        border-radius: 14px;
        padding: 0 14px;
        box-shadow: 0 4px 0 rgba(0, 0, 0, 0.15);
      }
      .dwc .ypsec .low {
        color: var(--tom);
      }
      .dwc .ymarks {
        position: absolute;
        left: 0;
        right: 110px;
        top: 66px;
        height: 30px;
      }
      .dwc .ymarks i {
        position: absolute;
        top: 0;
        font-style: normal;
        font-family: "Special Elite";
        font-size: 24px;
        color: #7c7366;
        transform: translateX(-50%);
      }
      .dwc .ymarks i:before {
        content: "";
        position: absolute;
        left: 50%;
        top: -10px;
        width: 3px;
        height: 9px;
        background: #9b9183;
      }
      .dwc .ycray {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .dwc .ybig,
      .dwc .ysub {
        position: relative;
        z-index: 2;
      } /* title above the crayon lines */
      .dwc .ymarks i {
        color: #4a4038 !important;
        font-weight: 700;
        opacity: 1 !important;
      }
      .dwc .yinkp {
        position: relative;
        width: 150px;
        height: 118px;
        margin: 0 auto 10px;
        background: #fffdf8;
        border-radius: 10px;
        box-shadow:
          0 4px 0 rgba(0, 0, 0, 0.12),
          0 0 0 4px var(--ic);
        transform: rotate(-2deg);
      }
      .dwc .yinkp svg {
        position: absolute;
        inset: 6px;
        width: calc(100% - 12px);
        height: calc(100% - 12px);
      }
      .dwc .yinkp path {
        fill: none;
        stroke: var(--ic);
        stroke-width: 3.2;
        stroke-linecap: round;
        opacity: 0.8;
      }
      .dwc .yinkp path.ynw {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        animation: ywdraw 0.7s ease-out forwards;
      }
      .dwc .yinkp.ylive {
        animation: yinkw 0.25s ease-in-out 4;
      }
      @keyframes yinkw {
        0%,
        100% {
          transform: rotate(-2deg);
        }
        50% {
          transform: rotate(2deg) translateY(-4px);
        }
      }
      .dwc .yinkp.yfin {
        opacity: 0.55;
      }
      .dwc .yinkp em {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font: 700 34px sans-serif;
        color: #b9b0a4;
        font-style: normal;
        animation: yinkd 1.2s ease-in-out infinite;
      }
      @keyframes yinkd {
        50% {
          opacity: 0.3;
        }
      }
      .dwc .ycray path {
        fill: none;
        stroke-width: 22;
        stroke-linecap: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        animation: ywdraw 1.6s ease-out forwards;
        opacity: 0.9;
      }
      .dwc .ybig {
        font-family: "Special Elite", monospace;
        font-size: 170px;
        line-height: 1;
        transform: rotate(-3deg);
        text-shadow: 4px 4px 0 #fff;
        animation: ywslam 0.6s cubic-bezier(0.3, 1.5, 0.5, 1) both;
        text-align: center;
      }
      .dwc .ycards {
        display: flex;
        gap: 44px;
        justify-content: center;
        flex-wrap: wrap;
      }
      .dwc .ycard {
        --r: 0deg;
        width: 440px;
        padding: 26px 30px 30px;
        background: #fffdf8;
        border-radius: 6px;
        box-shadow: 0 14px 28px rgba(80, 60, 30, 0.2);
        transform: rotate(var(--r));
        background-image: repeating-linear-gradient(transparent 0 46px, #cfe0f0 46px 48px);
        background-position: 0 70px;
        position: relative;
        animation: ywdeal 0.55s cubic-bezier(0.3, 1.4, 0.5, 1) both;
      }
      .dwc .ycard:before {
        content: "";
        position: absolute;
        left: 54px;
        top: 0;
        bottom: 0;
        width: 3px;
        background: #f2a7a7;
      }
      .dwc .ycard b {
        display: block;
        font-family: "Lilita One";
        font-weight: 400;
        font-size: 60px;
        color: var(--tom);
        line-height: 1;
      }
      .dwc .ycard span {
        display: block;
        font-family: "Patrick Hand";
        font-size: 40px;
        line-height: 1.15;
        margin-top: 10px;
        padding-left: 40px;
      }
      .dwc .ygrid {
        flex: 1;
        min-height: 0;
        width: 100%;
        display: grid;
        grid-template-columns: 1fr minmax(0, auto) 1fr;
        align-items: center;
        gap: 0 40px;
        padding: 16px 0;
      }
      .dwc .ygrid .ymid {
        padding: 0;
        height: 100%;
      }
      .dwc .ycol {
        display: flex;
        flex-direction: column;
        justify-content: space-around;
        height: 100%;
        gap: 14px;
      }
      .dwc .ycol.yl {
        align-items: flex-end;
        text-align: right;
      }
      .dwc .ycol.yr {
        align-items: flex-start;
        text-align: left;
      }
      .dwc .yt {
        --r: 0deg;
        font-family: "Special Elite", monospace;
        font-size: 50px;
        line-height: 1.08;
        max-width: 560px;
        transform: rotate(var(--r));
        text-shadow: 2px 2px 0 #fff;
        animation: ywfly 0.55s cubic-bezier(0.3, 1.4, 0.5, 1) both;
      }
      .dwc .yt.ys2 {
        font-size: 42px;
      }
      .dwc .yt.ys3 {
        font-size: 58px;
      }
      .dwc .yrv {
        flex: 1;
        min-height: 0;
        width: 100%;
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 70px;
        align-items: center;
        padding: 30px 20px 10px;
      }
      .dwc .yrv .ymid {
        height: 100%;
        padding: 0;
      }
      .dwc .yrv .ysheet {
        max-height: 600px;
      }
      .dwc .yrt {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
        position: relative;
        min-width: 0;
      }
      .dwc .ylab {
        font-family: "Patrick Hand";
        font-size: 46px;
        color: #5b544a;
        animation: ywpop 0.4s both;
      }
      .dwc .ylab.yact {
        font-family: "Lilita One";
        font-size: 52px;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--ink);
        background: linear-gradient(transparent 45%, var(--mus) 45% 88%, transparent 88%);
        padding: 0 10px;
      }
      .dwc .ybt {
        font-family: "Special Elite", monospace;
        font-size: 96px;
        line-height: 1.04;
        max-width: 1000px;
        animation: ywslam 0.55s cubic-bezier(0.3, 1.5, 0.5, 1) both;
        text-shadow: 3px 3px 0 #fff;
      }
      .dwc .ywho {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        min-height: 270px;
        align-items: flex-end;
      }
      .dwc .ypl {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 180px;
        animation: ywdrop 0.55s cubic-bezier(0.3, 1.5, 0.5, 1) both;
      }
      .dwc .ypl .yfig {
        width: 170px;
        height: 230px;
      }
      .dwc .ypl .yfig svg {
        width: 100%;
        height: 100%;
      }
      .dwc .ypl .ynm {
        font-family: "Patrick Hand";
        font-size: 32px;
        background: #fff;
        padding: 0 14px;
        border-radius: 8px;
        box-shadow: 0 4px 0 var(--pc, var(--mus));
        transform: rotate(-2deg);
      }
      .dwc .ypl .ypts {
        font-family: "Lilita One";
        font-size: 38px;
        color: var(--tom);
        animation: ywfloat 0.8s both;
      }
      .dwc .ywho.ysmall .ypl {
        width: 140px;
      }
      .dwc .ywho.ysmall .yfig {
        width: 130px;
        height: 180px;
      }
      .dwc .ystamp {
        position: absolute;
        right: 0;
        top: -30px;
        font-family: "Lilita One";
        font-size: 58px;
        line-height: 1;
        color: var(--tom);
        border: 8px solid var(--tom);
        border-radius: 16px;
        padding: 12px 26px 8px;
        transform: rotate(-10deg);
        background: rgba(255, 253, 248, 0.92);
        animation: ywstamp 0.45s 1.4s both;
        text-align: center;
        z-index: 3;
      }
      .dwc .ystamp em {
        display: block;
        font-style: normal;
        font-family: "Patrick Hand";
        font-size: 40px;
        color: var(--ink);
        margin-top: 4px;
      }
      .dwc .ystamp.ylv {
        color: #7a3ad6;
        border-color: #7a3ad6;
      }
      .dwc .ynone {
        font-family: "Patrick Hand";
        font-size: 54px;
        color: var(--tom);
        animation: ywpop 0.5s 1s both;
      }
      .dwc .ytags {
        display: flex;
        flex-direction: column;
        gap: 14px;
        align-items: flex-start;
        max-height: 100%;
        justify-content: center;
      }
      .dwc .ytag {
        --r: 0deg;
        position: relative;
        display: flex;
        align-items: center;
        gap: 22px;
        background: #e9d3a8;
        padding: 12px 28px 12px 56px;
        border-radius: 6px 16px 16px 6px;
        clip-path: polygon(26px 0, 100% 0, 100% 100%, 26px 100%, 0 50%);
        transform: rotate(var(--r));
        box-shadow: inset 0 -5px 0 rgba(0, 0, 0, 0.08);
        animation: ywrow 0.45s both;
        max-width: 1080px;
      }
      .dwc .ytag:before {
        content: "";
        position: absolute;
        left: 22px;
        top: 50%;
        width: 14px;
        height: 14px;
        margin-top: -7px;
        border-radius: 50%;
        background: #f3efe6;
        box-shadow: inset 0 0 0 3px #b99a63;
      }
      .dwc .ytag .ytx {
        font-family: "Special Elite", monospace;
        font-size: 40px;
        line-height: 1.05;
      }
      .dwc .ytag small {
        font-family: "Patrick Hand";
        font-size: 28px;
        color: #5b4a2c;
        white-space: nowrap;
      }
      .dwc .ytag .yp {
        font-family: "Lilita One";
        font-size: 36px;
        color: var(--tom);
        margin-left: auto;
        white-space: nowrap;
      }
      .dwc .ytag.ytru {
        background: var(--mus);
      }
      .dwc .ytag.ydim {
        opacity: 0.5;
      }
      .dwc .ytags.ysm .ytag {
        padding: 8px 24px 8px 52px;
      }
      .dwc .ytags.ysm .ytx {
        font-size: 33px;
      }
      .dwc .ytags.ysm small {
        font-size: 24px;
      }
      .dwc .yboard {
        display: flex;
        flex-direction: column;
        gap: 12px;
        width: 1300px;
        margin-top: 20px;
        flex: 1;
        min-height: 0;
        justify-content: center;
      }
      .dwc .yrow {
        display: grid;
        grid-template-columns: 92px 84px 1fr 220px;
        align-items: center;
        gap: 18px;
        height: 92px;
        background: var(--tag);
        color: #fff;
        border-radius: 10px;
        padding: 0 30px 0 0;
        clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
        box-shadow: inset 0 -7px 0 rgba(0, 0, 0, 0.14);
        animation: ywrow 0.45s both;
        position: relative;
      }
      .dwc .yrow:nth-child(odd) {
        transform: rotate(-0.6deg);
      }
      .dwc .yrow:nth-child(even) {
        transform: rotate(0.5deg);
      }
      .dwc .yrow .yrk {
        height: 100%;
        display: grid;
        place-items: center;
        font-family: "Lilita One";
        font-size: 50px;
        background: var(--ink);
        border-radius: 10px 0 0 10px;
      }
      .dwc .yrow .av {
        width: 78px;
        height: 78px;
        position: relative;
        background: #fff;
        border-radius: 50%;
        overflow: hidden;
      }
      .dwc .yrow .av svg {
        width: 100%;
        height: 100%;
      }
      .dwc .yrow .ynm2 {
        font-family: "Patrick Hand";
        font-size: 50px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: 0 3px 0 rgba(0, 0, 0, 0.15);
      }
      .dwc .yrow .ytt {
        font-family: "Lilita One";
        font-size: 52px;
        text-align: right;
      }
      .dwc .yboard.ymany .yrow {
        height: 76px;
      }
      .dwc .yboard.ymany .yrk {
        font-size: 42px;
      }
      .dwc .yboard.ymany .av {
        width: 64px;
        height: 64px;
      }
      .dwc .yboard.ymany .ynm2,
      .dwc .yboard.ymany .ytt {
        font-size: 42px;
      }
      .dwc .ypod {
        display: flex;
        align-items: flex-end;
        gap: 22px;
        justify-content: center;
        margin-top: auto;
      }
      .dwc .ypod .ycl {
        display: flex;
        flex-direction: column;
        align-items: center;
        animation: ywup 0.7s cubic-bezier(0.3, 1.4, 0.5, 1) both;
      }
      .dwc .ypod .yped {
        width: 170px;
        border-radius: 10px 10px 0 0;
        background: #fffdf8;
        background-image: repeating-linear-gradient(transparent 0 30px, #cfe0f0 30px 32px);
        color: var(--ink);
        font-family: "Lilita One";
        font-size: 36px;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-top: 10px;
        box-shadow:
          0 0 0 4px var(--ink),
          inset 0 -12px 0 rgba(0, 0, 0, 0.06);
      }
      .dwc .ypod .yped small {
        font-family: "Patrick Hand";
        font-size: 30px;
        color: var(--tom);
      }
      .dwc .ywin {
        font-family: "Special Elite", monospace;
        font-size: 200px;
        line-height: 1;
        transform: rotate(-4deg);
        text-shadow: 5px 5px 0 var(--mus);
        animation: ywslam 0.7s cubic-bezier(0.3, 1.5, 0.5, 1) both;
        margin-top: 60px;
      }
      .dwc .ycrown {
        font-size: 110px;
        animation: ywdrop 0.6s 0.6s both;
      }
      .dwc .yconf {
        position: absolute;
        top: -40px;
        width: 16px;
        height: 26px;
        animation: ywfall linear infinite;
        opacity: 0.95;
      }
      .dwc .lvav {
        display: inline-block;
        width: 100%;
        height: 100%;
      }
      .dwc .lvav svg {
        width: 100%;
        height: 100%;
      }
      .dwc.ystill .yt,
      .dwc.ystill .ytag,
      .dwc.ystill .yrow,
      .dwc.ystill .ybig,
      .dwc.ystill .ycard,
      .dwc.ystill .ybt,
      .dwc.ystill .yhd.ypop {
        animation: none;
      }
      .dwc.ystill .yart.yan path,
      .dwc.ystill .ycray path,
      .dwc.ystill .yul path {
        animation: none;
        stroke-dashoffset: 0;
      }
      /* after the first 4-player test: bigger type, fill the height */
      .dwc .ymid {
        padding: 46px 0 18px;
      }
      .dwc .ysub {
        margin-top: 18px;
      }
      .dwc .ybig {
        font-size: 210px;
      }
      .dwc .ycard {
        width: 500px;
        padding: 30px 34px 36px;
      }
      .dwc .ycard span {
        font-size: 46px;
      }
      .dwc .yt {
        font-size: 64px;
        max-width: 620px;
      }
      .dwc .yt.ys2 {
        font-size: 52px;
      }
      .dwc .yt.ys3 {
        font-size: 76px;
      }
      .dwc .ygrid {
        padding: 36px 0 10px;
      }
      .dwc .ybt {
        font-size: 124px;
      }
      .dwc .ylab {
        font-size: 56px;
      }
      .dwc .ylab.yact {
        font-size: 60px;
      }
      .dwc .ypl {
        width: 230px;
      }
      .dwc .ypl .yfig {
        width: 220px;
        height: 290px;
      }
      .dwc .ypl .ynm {
        font-size: 38px;
      }
      .dwc .ypl .ypts {
        font-size: 46px;
      }
      .dwc .ystamp {
        top: -84px;
        font-size: 62px;
      }
      .dwc .ystamp.ytr2 {
        top: -118px;
        right: -10px;
        font-size: 46px;
        padding: 10px 22px 6px;
        border-width: 7px;
        transform: rotate(3deg);
      }
      .dwc .ystamp.ytr2 em {
        font-size: 32px;
        margin-top: 0;
      }
      .dwc .ytags {
        gap: 20px;
      }
      .dwc .ytag {
        padding: 20px 38px 20px 66px;
        gap: 26px;
      }
      .dwc .ytag .ytx {
        font-size: 56px;
      }
      .dwc .ytag small {
        font-size: 32px;
      }
      .dwc .ytag .yp {
        font-size: 50px;
      }
      .dwc .ytags.ysm .ytag {
        padding: 12px 30px 12px 60px;
      }
      .dwc .ytags.ysm .ytx {
        font-size: 42px;
      }
      .dwc .ytags.ysm small {
        font-size: 27px;
      }
      .dwc .ytags.ysm .yp {
        font-size: 40px;
      }
      .dwc .yrv {
        gap: 80px;
      }
      .dwc .yrv .ysheet {
        max-height: 680px;
      }
      .dwc .yboard {
        width: 1500px;
        gap: 18px;
      }
      .dwc .yrow {
        height: 124px;
        grid-template-columns: 110px 104px 1fr 260px;
      }
      .dwc .yrow .yrk {
        font-size: 64px;
      }
      .dwc .yrow .av {
        width: 100px;
        height: 100px;
      }
      .dwc .yrow .ynm2 {
        font-size: 64px;
      }
      .dwc .yrow .ytt {
        font-size: 68px;
      }
      .dwc .yboard.ymany .yrow {
        height: 92px;
      }
      .dwc .yboard.ymany .yrk {
        font-size: 50px;
      }
      .dwc .yboard.ymany .av {
        width: 78px;
        height: 78px;
      }
      .dwc .yboard.ymany .ynm2,
      .dwc .yboard.ymany .ytt {
        font-size: 50px;
      }
      /* one phone: the picture is upright, so the drawing goes on top and the words under it */
      html.tv3d .dwc.dwc .ybig {
        color: #e0407f !important;
        text-shadow: 6px 6px 0 #fff !important;
      }
      html.tv3d .dwc .ypbody {
        background: repeating-linear-gradient(-55deg, #f77fb4 0 26px, #f2559a 26px 52px);
      }
      html.tv3d .dwc .ypbody:before {
        background: #ffd1e5;
      }
      html.tv3d .dwc .ybadge {
        background: #fff;
        color: #23201c;
        box-shadow: 0 0 0 5px #f77fb4;
      }
      html.tv3d .dwc .ybadge small {
        display: none;
      }
      html.tv3d .dwc .ytag.ytru {
        background: #ffd1e5;
      }
      html.tv3d.tv .dwc .yhd .av {
        width: 122px !important;
        height: 122px !important;
        border: 0;
      }
      html.tv3d.tv .dwc .yrow .av {
        width: 100px !important;
        height: 100px !important;
        border: 0;
      }
      html.tv3d.tv .dwph .ydrow .av {
        width: 100% !important;
        height: 100% !important;
        border: 0;
      }
      html.tv3d .dwc .ysub {
        font-size: 62px !important;
      }
      html.tv3d .dwc .ycards {
        flex-direction: column;
        gap: 30px;
        align-items: center;
      }
      html.tv3d .dwc .ycard {
        width: 1000px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 56px;
        background-image: none;
      }
      html.tv3d .dwc .ycard b {
        font-size: 90px;
      }
      html.tv3d .dwc .ycard span {
        font-size: 58px;
        margin: 0;
        padding: 0;
      }
      html.tv3d .dwc .yrv {
        grid-template-columns: 1fr;
        grid-template-rows: auto 1fr;
        gap: 56px;
        padding-top: 70px;
        align-items: start;
      }
      html.tv3d .dwc .yrv .ymid {
        height: 560px;
      }
      html.tv3d .dwc .yrt {
        align-items: center;
        text-align: center;
        height: 100%;
      }
      html.tv3d .dwc .yrv .ytags {
        align-items: stretch;
        width: 100%;
        justify-content: flex-start;
      }
      html.tv3d .dwc .ytag {
        max-width: none;
      }
      html.tv3d .dwc .ywho {
        justify-content: center;
      }
      html.tv3d .dwc .ystamp {
        top: -330px;
        right: -30px;
      }
      html.tv3d .dwc .ystamp.ytr2 {
        top: -250px;
        bottom: auto;
        right: -30px;
      }
      html.tv3d .dwc .ysheet {
        max-height: 900px;
      }
      html.tv3d .dwc .ygrid {
        grid-template-columns: 1fr;
      }
      html.tv3d .dwc .ycol {
        display: none;
      }
      html.tv3d .dwc .yheads {
        zoom: 1.45;
      }
      html.tv3d .dwc .yrv .ypl:not(.ysmall *) {
        width: 320px;
      }
      html.tv3d .dwc .yrv .ywho:not(.ysmall) .yfig,
      html.tv3d .dwc .yfkr .yfig {
        width: 300px;
        height: 400px;
      }
      html.tv3d .dwc .yfkr {
        width: 300px;
        right: -20px;
      }
      html.tv3d .dwc .ypl .ynm {
        font-size: 58px;
      }
      html.tv3d .dwc .ylab {
        font-size: 70px;
      }
      html.tv3d .dwc .ytags .ytag {
        padding: 26px 44px 26px 74px;
      }
      html.tv3d .dwc .ytags .ytx {
        font-size: 68px;
      }
      html.tv3d .dwc .ytags small {
        font-size: 50px;
      }
      /* bigger people and words, so the couch can read who fell for what */
      .dwc .ypl .yfig,
      .dwc .yfkr .yfig {
        position: relative;
        overflow: visible;
      }
      .dwc .yrv .yfig > * {
        transform: scale(1.75);
        transform-origin: 50% 76%;
      }
      .dwc .yrv .yfig > .lvav {
        transform: none;
      }
      .dwc .yrv .ywho {
        gap: 26px;
        min-height: 390px;
        padding-top: 80px;
      }
      .dwc .yrv .ypl {
        width: 250px;
      }
      .dwc .yrv .ywho.ysmall .ypl {
        width: 165px;
      }
      .dwc .yrv .ywho.ysmall .yfig > * {
        transform: scale(1.4);
      }
      .dwc .ypl .ynm {
        font-size: 44px;
        margin-top: 8px;
        z-index: 1;
      }
      .dwc .yrv .ypts {
        position: absolute;
        top: -70px;
        font-size: 58px;
        text-shadow:
          0 0 0 #fff,
          3px 3px 0 #fff,
          -2px -2px 0 #fff,
          3px -2px 0 #fff,
          -2px 3px 0 #fff;
        z-index: 2;
      }
      .dwc .ynone {
        font-size: 88px;
        font-family: "Lilita One";
        line-height: 1;
        transform: rotate(-2deg);
      }
      .dwc.ystill :is(.yfkr, .ypl) {
        animation: none;
      }
      .dwc .yfkr {
        position: absolute;
        right: 20px;
        bottom: 0;
        width: 260px;
        animation: ywfkr 0.6s 1.5s cubic-bezier(0.3, 1.4, 0.5, 1) both;
      }
      .dwc .yfkr .yfig {
        width: 260px;
        height: 340px;
      }
      .dwc .yfkr .yfig svg,
      .dwc .yfkr .yfig img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
      @keyframes ywfkr {
        from {
          transform: translateX(500px) rotate(12deg);
        }
        to {
          transform: none;
        }
      }
      .dwc .yrv .ysheet {
        max-height: 760px;
      }
      .dwc .yrv .yby {
        font-size: 52px;
      }
      .dwc .ytag {
        flex-wrap: wrap;
        gap: 4px 26px;
        max-width: 1010px;
      }
      .dwc .ytag small,
      .dwc .ytags.ysm small {
        font-size: 38px;
      }
      .dwc .ytags:not(.ysm) .ytag {
        padding: 18px 44px 18px 70px;
      }
      @keyframes ywpan {
        to {
          transform: translate(420px, 420px);
        }
      }
      @keyframes ywdraw {
        to {
          stroke-dashoffset: 0;
        }
      }
      @keyframes ywwid {
        to {
          width: 0;
        }
      }
      @keyframes ywjump {
        0% {
          transform: translateY(0);
        }
        40% {
          transform: translateY(-40px);
        }
        100% {
          transform: none;
        }
      }
      @keyframes ywstamp {
        from {
          transform: rotate(-10deg) scale(2.6);
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes ywslam {
        from {
          transform: scale(2.2) rotate(-10deg);
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes ywdeal {
        from {
          transform: translateY(60px) rotate(calc(var(--r) - 12deg)) scale(0.6);
          opacity: 0;
        }
        to {
          transform: rotate(var(--r));
          opacity: 1;
        }
      }
      @keyframes ywfly {
        from {
          transform: scale(0.4) rotate(calc(var(--r) - 20deg));
          opacity: 0;
        }
        to {
          transform: rotate(var(--r));
          opacity: 1;
        }
      }
      @keyframes ywdrop {
        from {
          transform: translateY(-200px);
          opacity: 0;
        }
        70% {
          transform: translateY(8px);
        }
        to {
          transform: none;
          opacity: 1;
        }
      }
      @keyframes ywup {
        from {
          transform: translateY(160px);
          opacity: 0;
        }
        to {
          transform: none;
          opacity: 1;
        }
      }
      @keyframes ywpop {
        from {
          transform: scale(0.3);
          opacity: 0;
        }
        to {
          transform: none;
          opacity: 1;
        }
      }
      @keyframes ywfloat {
        from {
          transform: translateY(20px);
          opacity: 0;
        }
        to {
          transform: none;
          opacity: 1;
        }
      }
      @keyframes ywrow {
        from {
          transform: translateX(-60px);
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes ywfall {
        to {
          transform: translateY(1200px) rotate(720deg);
        }
      }
      /* phones */
      .dwph {
        margin: -6px -12px;
        padding: 12px 14px 22px;
        min-height: calc(100vh - 80px);
        background: #f3efe6;
        background-image: ${DOOD};
        background-size: 300px 300px;
        color: #23201c;
        font-family: "Patrick Hand", var(--font);
      }
      .dwph .tm,
      .dwph .tm * {
        color: #23201c !important;
      }
      .dwph .tm b {
        font-family: "Lilita One";
        font-size: 30px;
        font-weight: 400;
      }
      .dwph .hs {
        font-family: "Special Elite", monospace;
        font-size: 22px;
        color: #e8553d;
        margin: 10px 0 6px;
      }
      .dwph input.field {
        font-family: "Special Elite", monospace;
        font-size: 21px;
        width: 100%;
        margin-bottom: 10px;
        border: 3px solid #23201c;
        border-radius: 10px;
        padding: 13px;
        background: #fffdf8;
        color: #23201c;
      }
      .dwph .btn {
        font-family: "Lilita One";
        font-weight: 400;
        font-size: 20px;
      }
      .dwph .ybl {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-top: 8px;
      }
      .dwph .ybl button {
        font-family: "Special Elite", monospace;
        font-size: 20px;
        padding: 15px 16px;
        border: 3px solid #23201c;
        border-radius: 10px;
        background: #fffdf8;
        color: #23201c;
        text-align: left;
        box-shadow: 0 4px 0 #23201c;
      }
      .dwph .ybl button:nth-child(odd) {
        transform: rotate(-0.6deg);
      }
      .dwph .ybl button:nth-child(even) {
        transform: rotate(0.6deg);
      }
      .dwph .ybl button[disabled] {
        opacity: 0.35;
      }
      .dwph .ybl button.like {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
      }
      .dwph .ybl button.like.on {
        background: #f2b632;
      }
      .dwph .ybl button.like i {
        font-style: normal;
        font-family: "Lilita One";
        font-size: 15px;
        color: #e8553d;
        letter-spacing: 0.08em;
      }
      .dwph .ybl button.like.on i {
        font-size: 22px;
      }
      .dwph .wbx {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 10px;
        padding-top: 40px;
      }
      .dwph .wbx > *:first-child {
        width: 150px !important;
        height: 150px !important;
        max-width: 150px;
        max-height: 150px;
      }
      .dwph .wbx > *:first-child svg {
        width: 100%;
        height: 100%;
      }
      .dwph .wbx b {
        font-family: "Special Elite", monospace;
        font-size: 28px;
        font-weight: 400;
      }
      .dwph .wbx span {
        font-size: 21px;
      }
      .dwph .wbx .tkx {
        font-family: "Special Elite", monospace;
        font-size: 22px;
        background: #fffdf8;
        border: 3px solid #23201c;
        border-radius: 8px;
        padding: 12px 20px;
        transform: rotate(-2deg);
      }
      .dwph .ypt {
        display: flex;
        align-items: center;
        gap: 10px;
        background: #23201c;
        color: #fff;
        border-radius: 12px;
        padding: 8px 12px;
      }
      .dwph .ypt small {
        font-family: "Patrick Hand";
        font-size: 17px;
        color: #f2b632;
      }
      .dwph .ypt b {
        flex: 1;
        font-family: "Special Elite", monospace;
        font-weight: 400;
        font-size: 19px;
        line-height: 1.15;
      }
      .dwph .ypt .ytm {
        font-family: "Lilita One";
        font-size: 24px;
        color: #f2b632;
        white-space: nowrap;
      }
      .dwph .ypad {
        width: 100%;
        max-width: calc(100vh - 300px);
        min-width: 240px;
        aspect-ratio: 1;
        margin: 10px auto 8px;
        background: #fffdf8;
        border: 3px solid #23201c;
        border-radius: 8px;
        touch-action: none;
        position: relative;
      }
      .dwph .ypad canvas {
        width: 100%;
        height: 100%;
        display: block;
        touch-action: none;
        border-radius: 6px;
      }
      .dwph .ytools {
        display: flex;
        gap: 8px;
        justify-content: center;
        align-items: center;
        flex-wrap: wrap;
      }
      .dwph .ytools button {
        min-width: 52px;
        height: 52px;
        border-radius: 12px;
        border: 3px solid #23201c;
        background: #fffdf8;
        font-family: "Lilita One";
        font-size: 16px;
        color: #23201c;
        display: grid;
        place-items: center;
        padding: 0 10px;
      }
      .dwph .ytools button.on {
        box-shadow: 0 0 0 3px #f2b632;
        transform: translateY(-2px);
      }
      .dwph .ytools .yc {
        width: 52px;
        padding: 0;
        background: var(--c);
      }
      .dwph .ytools .ysz i {
        display: block;
        border-radius: 50%;
        background: #23201c;
      }
      .dwph .yend {
        display: flex;
        gap: 10px;
        margin-top: 14px;
      }
      .dwph .yend .btn {
        flex: 1 1 0;
        min-width: 0;
        min-height: 60px;
        margin: 0;
        padding: 0 8px;
      }
      .dwph .yend .ydone {
        flex: 1.7 1 0;
      }
      .dwph .ytools {
        gap: 10px;
        flex-wrap: nowrap;
        margin-top: 12px;
      }
      .dwph .ytools button {
        flex: 1 1 0;
        min-width: 0;
        height: 60px;
        padding: 0;
      }
      .dwph .ytools .yc {
        width: auto;
      }
      .dwph .ytools button.on {
        box-shadow: 0 0 0 4px #f77fb4;
      }
      /* one phone: only half the screen, so the tools stand beside the paper */
      html.tv3d .dwph:has(.ypad) {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 92px;
        gap: 10px;
        align-content: start;
        min-height: 0;
        padding-bottom: 8px;
      }
      html.tv3d .dwph .ypt {
        grid-column: 1/3;
      }
      html.tv3d .dwph .ypad {
        grid-row: 2/4;
        width: 100%;
        min-width: 0;
        max-width: calc(50vh - 92px);
        margin: 0 0 0 auto;
      }
      html.tv3d .dwph .ytools {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 8px;
        margin: 0;
        align-content: start;
      }
      html.tv3d .dwph .ytools button {
        height: 44px;
        grid-column: span 2;
      }
      html.tv3d .dwph .ytools .yc {
        grid-column: span 3;
      }
      html.tv3d .dwph .ysz i {
        zoom: 0.7;
      }
      html.tv3d .dwph .yend {
        flex-direction: column;
        gap: 8px;
        margin: 0;
        justify-content: flex-end;
      }
      html.tv3d .dwph .yend .btn {
        flex: 0 0 auto;
        width: 100%;
        min-height: 42px;
        height: 42px;
        font-size: 16px;
      }
      html.tv3d .dwph .yend .ydone {
        height: 56px;
      }
      @media (orientation: landscape) {
        html.tv3d .dwph .ypad {
          max-width: calc(100vh - 92px);
        }
      }
      .dwph .yphart {
        width: min(100%, 42vh);
        aspect-ratio: 1;
        margin: 0 auto 6px;
        background: #fffdf8;
        border-radius: 6px;
        box-shadow:
          0 2px 0 #e2dccf,
          0 10px 24px rgba(80, 60, 30, 0.25);
        transform: rotate(-1.4deg);
        position: relative;
      }
      .dwph .yphart:before,
      .dwph .yphart:after {
        content: "";
        position: absolute;
        top: -10px;
        width: 70px;
        height: 24px;
        background: rgba(236, 214, 160, 0.85);
      }
      .dwph .yphart:before {
        left: -18px;
        transform: rotate(-32deg);
      }
      .dwph .yphart:after {
        right: -18px;
        transform: rotate(30deg);
      }
      .dwph .yphart.sm {
        width: min(74%, 32vh);
        margin: 14px auto 14px;
      }
      .dwph .yphart svg {
        width: 100%;
        height: 100%;
        padding: 4%;
        box-sizing: border-box;
      }
      .dwph .yphart path {
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .dwph .yhow {
        margin: 0 0 10px;
        font-size: 19px;
        text-align: center;
      }
      .dwph .wbx > .yphart:first-child {
        width: min(86%, 42vh) !important;
        height: auto !important;
        max-width: none;
        max-height: none;
        margin-bottom: 14px;
      }
      .dwph .wbx.ywt {
        min-height: calc(100vh - 150px);
        justify-content: center;
        padding: 14px 0;
      }
      .dwph .ydrow {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 14px;
        margin-top: 18px;
      }
      .dwph .ydrow div {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        max-width: 84px;
        opacity: 0.5;
      }
      .dwph .ydrow i {
        position: relative;
        display: block;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: #fff;
        border: 3px dashed #b9b0a4;
      }
      .dwph .ydrow i .av {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        overflow: hidden;
        display: block;
      }
      .dwph .ydrow i .av > * {
        width: 100%;
        height: 100%;
      }
      .dwph .ydrow .on {
        opacity: 1;
      }
      .dwph .ydrow .on i {
        border: 3px solid var(--pc);
      }
      .dwph .ydrow .on i:after {
        content: "✓";
        position: absolute;
        right: -8px;
        top: -8px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #1fa65a;
        color: #fff;
        font: 700 15px/24px sans-serif;
        text-align: center;
      }
      .dwph .ydrow span {
        font-size: 17px;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `);

// Draw and Guess: names, faces and places
const PL = p => p.players || [],
  nm = (S, s) => (s === 'lavi' ? 'Lavi' : esc(S.names[s] || ''));
const FC = {},
  /* kept once the 3D picture is really there; an empty frame that still waits for its picture is never kept */
  memo = (k, f) => {
    if (FC[k]) return FC[k];
    const h = f();
    if (!/data-c3[kw]=/.test(h)) FC[k] = h;
    return h;
  };
const fig = (s, mood) =>
  memo('f' + s + (mood || '') + (L.names ? L.names[s] : ''), () =>
    s === 'lavi'
      ? `<span class="lvav">${L.laviSVG(mood === 'cheer' ? 'cheer' : mood === 'shocked' ? 'shock' : 'smug')}</span>`
      : L.full(s, mood),
  );
const av = s =>
  memo('a' + s, () =>
    s === 'lavi' ? `<span class="av"><span class="lvav">${L.laviSVG('smug')}</span></span>` : L.av(s),
  );
const n = x => (x || 0).toLocaleString();
const rot = i => (((i * 37 + 11) % 9) - 4) * 0.9;
const WORD = ['zero', 'one', 'two', 'three'];
const order = p => [...PL(p)].sort((a, b) => (p.scores[b] || 0) - (p.scores[a] || 0));
const place = (p, s) => PL(p).filter(x => (p.scores[x] || 0) > (p.scores[s] || 0)).length + 1;
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
const confetti = k =>
  Array.from(
    { length: k },
    (_, i) =>
      `<i class="yconf" style="left:${(i * 53) % 100}%;background:${['#f2b632', '#e8553d', '#2f6fd0', '#1fa65a', '#8b4de0'][i % 5]};animation-duration:${3 + (i % 5) * 0.7}s;animation-delay:${-(i % 7) * 0.6}s;transform:rotate(${i * 40}deg)"></i>`,
  ).join('');
const badge = (S, p) =>
  `<div class="ybadge"><small>${esc(
    String(S.join || '')
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, ''),
  )}</small><b>ROUND ${p.round || 1}${p.di ? ' · ' + p.di + '/' + p.dn : ''}</b></div>`;
const ul = () =>
  `<svg class="yul" viewBox="0 0 600 22" preserveAspectRatio="none"><path pathLength="1" d="M6 14 C 120 4, 220 20, 330 10 S 520 6, 594 12"/></svg>`;
const heads = (S, p, list, done, nw, artist, cls) =>
  `<div class="yheads ${cls || (list.length > 5 ? 'ymany' : '')}">${list.map(s => `<div class="yhd ${s === artist ? '' : done.includes(s) ? (nw.has(s) ? 'ypop' : '') : 'ywait'}"><div class="yring">${av(s)}</div>${s === artist ? '<b class="ypen2">✏️</b>' : done.includes(s) ? '<b class="ychk">✓</b>' : ''}<span>${nm(S, s)}</span></div>`).join('')}</div>`;

// Draw and Guess: shows a drawing, line by line
/* a little sketch pad over each player that fills with scribbles as they draw (count of lines only, never the drawing) */
const inkSeen = {};
function inkHeads(p, h, list, done) {
  if (!p.ink || p.phase !== 'draw') return h;
  let i = 0;
  return h.replace(/<div class="yhd([^"]*)">/g, (m0, c) => {
    const s = list[i],
      k = i++;
    if (!s) return m0;
    const n = Math.min(16, p.ink[s] || 0),
      was = inkSeen[p.gid + s] || 0;
    inkSeen[p.gid + s] = n;
    let ps = '';
    for (let j = 0; j < n; j++) {
      const r = q => {
        const x = Math.sin((k + 1) * 97.3 + j * 13.7 + q * 7.1) * 43758.5;
        return x - Math.floor(x);
      };
      const x0 = 14 + r(1) * 60,
        y0 = 14 + r(2) * 60,
        x1 = 14 + r(3) * 70,
        y1 = 14 + r(4) * 70,
        cx = 10 + r(5) * 80,
        cy = 10 + r(6) * 80;
      ps += `<path d="M${x0.toFixed(0)} ${y0.toFixed(0)} Q${cx.toFixed(0)} ${cy.toFixed(0)} ${x1.toFixed(0)} ${y1.toFixed(0)}"${j >= was ? ' class="ynw" pathLength="1"' : ''}/>`;
    }
    const fin = done.includes(s);
    return `<div class="yhd${c}"><div class="yinkp ${fin ? 'yfin' : n > was ? 'ylive' : ''}" style="--ic:var(--${s})"><svg viewBox="0 0 100 100">${ps}</svg>${!n && !fin ? '<em>...</em>' : ''}</div>`;
  });
}
function pencil(p) {
  // timer: a pencil along the bottom that wears down, with seconds marks under it
  const D = Math.max(1, (p.dl - p.t0) / 1000),
    step = D > 60 ? 15 : D > 30 ? 10 : 5,
    marks = [];
  for (let s = step; s < D - step / 2; s += step) marks.push(`<i style="left:${(s / D) * 100}%">${s}</i>`);
  return `<div class="ypen"><div class="ypbar"><div class="ypbody" data-t0="${p.t0}" data-dl="${p.dl}"><i class="yptip"></i><span class="ypsec"><b data-dl="${p.dl}" data-tick="1"></b></span></div></div><div class="ymarks">${marks.join('')}</div></div>`;
}
// the drawing as SVG, so it scales with the TV and survives repaints
const art = { id: null, still: '', anim: '' };
function pathD(q) {
  if (q.length <= 2) return `M${q[0]} ${q[1]}l.1 0`;
  let d = `M${q[0]} ${q[1]}`;
  for (let i = 2; i < q.length; i += 2) {
    const mx = (q[i - 2] + q[i]) / 2,
      my = (q[i - 1] + q[i + 1]) / 2;
    d += i === 2 ? `L${mx} ${my}` : `Q${q[i - 2]} ${q[i - 1]} ${mx} ${my}`;
  }
  return d + `L${q[q.length - 2]} ${q[q.length - 1]}`;
}
function artSVG(tp) {
  if (!tp || tp.artId == null) return '';
  if (art.id !== tp.artId) {
    const ks = tp.art || [],
      N = Math.max(1, ks.length),
      paths = ks.map(k => [pathD(k.p), k]);
    art.id = tp.artId;
    art.still = `<svg class="yart" viewBox="0 0 ${AW} ${AW}">${paths.map(([d, k]) => `<path d="${d}" stroke="${k.c}" stroke-width="${k.w}"/>`).join('')}</svg>`;
    art.anim = `<svg class="yart yan" viewBox="0 0 ${AW} ${AW}">${paths.map(([d, k], i) => `<path pathLength="1" d="${d}" stroke="${k.c}" stroke-width="${k.w}" style="animation-delay:${(200 + (i / N) * 2400) | 0}ms"/>`).join('')}</svg>`;
  }
  return art;
}
/* the same drawing on the phones: each phone asks for it once and keeps it */
const mine = { id: null, svg: '', asked: '', at: 0 };
const strokesSVG = ks =>
  `<svg viewBox="0 0 ${AW} ${AW}">${ks.map(k => `<path d="${pathD(k.p)}" stroke="${esc(k.c)}" stroke-width="${+k.w || 10}"/>`).join('')}</svg>`;

// Draw and Guess: the drawing on the phone
function phoneArt(el, p) {
  const box = el.querySelector('.yphart[data-art]');
  if (!box) return;
  if (mine.id === p.gid + ':' + p.artId) {
    if (!box.firstChild) box.innerHTML = mine.svg;
    return;
  }
  const want = p.gid + ':' + p.artId;
  if (mine.asked === want && Date.now() - mine.at < 3000) return;
  mine.asked = want;
  mine.at = Date.now();
  L.g('look');
}
const artBox = (p, cls) => (L.onePhone ? '' : `<div class="yphart ${cls || ''}" data-art="${p.artId}"></div>`);
/* who is finished, as a row of faces */
const doneRow = (S, list, done, me) =>
  `<div class="ydrow">${list.map(s => `<div class="${done.includes(s) ? 'on' : ''}" style="--pc:var(--${s})"><i>${av(s)}</i><span>${s === me ? 'You' : nm(S, s)}</span></div>`).join('')}</div>`;
const sheet = (tp, anim, by) => {
  const a = artSVG(tp);
  return `<div class="ysheet">${a ? (anim ? a.anim : a.still) : ''}${by || ''}</div>`;
};
function crayons(p) {
  // one crayon line per player, from the screen edges, in their colour
  const P = PL(p),
    out = [];
  P.forEach((s, i) => {
    const side = i % 4,
      k = Math.floor(i / 4),
      o = 180 + k * 420 + ((i * 97) % 160);
    const d =
      side === 0
        ? `M-20 ${o} C 90 ${o - 70}, 150 ${o + 90}, 230 ${o + 20} S 320 ${o - 60}, 370 ${o + 10}`
        : side === 1
          ? `M1940 ${o + 120} C 1840 ${o + 40}, 1780 ${o + 200}, 1690 ${o + 130} S 1600 ${o + 60}, 1550 ${o + 150}`
          : side === 2
            ? `M${70 + o / 2} -20 C ${130 + o / 2} 60, ${10 + o / 2} 110, ${100 + o / 2} 190`
            : `M${1500 - o} 1100 C ${1440 - o} 1000, ${1560 - o} 960, ${1480 - o} 880`;
    out.push(`<path pathLength="1" d="${d}" stroke="var(--${s})" style="animation-delay:${i * 260}ms"/>`);
  });
  return `<svg class="ycray" viewBox="0 0 1920 1080" preserveAspectRatio="none"><defs><filter id="ywcr"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="7"/></filter></defs><g filter="url(#ywcr)">${out.join('')}</g></svg>`;
}

// Draw and Guess: one sound per moment
let lastSfx = '';
const sfxOnce = (key, k) => {
  if (lastSfx !== key) {
    lastSfx = key;
    L.sfx && L.sfx(k);
  }
};
function root(el) {
  let r = el.querySelector(':scope > .dwroot');
  if (!r) {
    el.innerHTML = `<div class="dwroot"><div class="dwbg"><i class="dd"></i><i class="gr"></i><i class="vg"></i></div><div class="dwc"></div></div>`;
    r = el.firstElementChild;
  }
  const w = el.clientWidth || innerWidth,
    h = el.clientHeight || innerHeight,
    z = L.onePhone ? w / 1920 : Math.min(w / 1920, (h / 1080) * 1.0001);
  if (r.__z !== z + ':' + h) {
    r.__z = z + ':' + h;
    r.style.zoom = z;
    r.style.width = w / z + 'px';
    r.style.height = h / z + 'px';
    r.style.right = 'auto';
    r.style.bottom = 'auto';
  }
  return r;
}
const label = (S, c) =>
  c.kind === 'truth' ? 'the actual title' : c.kind === 'lavi' ? "Lavi's title" : nm(S, c.kind) + "'s fake";

// Draw and Guess: the game itself
L.game('draw', {
  title: 'Scribble Party',
  noLeadBan: true,
  tv(el, S) {
    const p = S.pub,
      tp = S.tvpriv || {};
    if (p.phase === 'start' || p.phase === 'done') return paint(el, '');
    const R = root(el),
      C = R.querySelector('.dwc');
    const key = [p.gid, p.phase, p.round, p.di, p.step].join(':'),
      fresh = C.__k !== key;
    if (C.__g !== p.gid) {
      C.__g = p.gid;
      for (const k in FC) delete FC[k];
    }
    if (fresh) {
      C.__k = key;
      C.__seen = new Set(
        p.phase === 'draw'
          ? p.drew || []
          : p.phase === 'write'
            ? p.wrote || []
            : p.phase === 'pick'
              ? p.picked || []
              : [],
      );
    }
    const W = h => {
      const hk = h.replace(/--chd:[^;"]*;?/g, '').replace(/\bgm[0-9a-z]{1,8}_/g, 'gm_');
      if (!fresh && C.__hk === hk) return;
      C.__hk = hk;
      C.classList.toggle('ystill', !fresh);
      paint(C, h);
      C.querySelectorAll('.ypbody[data-t0]').forEach(f => {
        if (f.__set) return;
        f.__set = 1;
        const D = Math.max(1, +f.dataset.dl - +f.dataset.t0);
        f.style.animationDuration = D + 'ms';
        f.style.animationDelay = -Math.min(D, Math.max(0, Date.now() - +f.dataset.t0)) + 'ms';
      });
    };
    const popIn = list => {
      const out = new Set();
      for (const s of list)
        if (!C.__seen.has(s)) {
          C.__seen.add(s);
          out.add(s);
        }
      return out;
    };
    const many = PL(p).length > 5;
    if (p.phase === 'round') {
      sfxOnce('r' + p.round + p.gid, 'whoosh');
      for (const s of PL(p)) (fig(s, 'cheer'), fig(s, 'shocked')); // drawn ahead, for the reveals
      const m = p.round;
      return W(`${badge(S, p)}<div class="ymid" style="flex-direction:column;gap:50px"><div><div class="ybig">round ${WORD[m] || m}</div>${ul()}</div>
          <div class="ysub" style="font-size:52px">${m === 1 ? 'Everyone gets something weird to draw.' : 'New drawings. Everything is worth double!'}</div>
          <div class="ycards"><div class="ycard" style="--r:-2deg;animation-delay:.5s"><b>1</b><span>Draw your secret prompt${L.onePhone ? '' : ' on your phone'}</span></div><div class="ycard" style="--r:1.5deg;animation-delay:.75s"><b>2</b><span>Write a fake title for each drawing. +${n(500 * m)} for each player you fool</span></div><div class="ycard" style="--r:-1deg;animation-delay:1s"><b>3</b><span>Find the actual title. +${n(500 * m)}, and the artist gets +${n(1000 * m)} too</span></div></div></div>`);
    }
    if (p.phase === 'draw' || p.phase === 'collect') {
      const d = p.drew || [],
        nw = popIn(d),
        col = p.phase === 'collect';
      return W(`${crayons(p)}${badge(S, p)}<div class="ymid" style="flex-direction:column;gap:30px"><div class="ybig">${col ? 'pencils down!' : 'time to draw!'}</div>
          <div class="ysub" style="font-size:54px">${col ? 'Sending your drawings...' : L.onePhone ? 'Draw your prompt on the paper below!' : "Your prompt is on your phone. Don't let anyone see it!"}</div></div>
          ${inkHeads(p, heads(S, p, PL(p), d, nw), PL(p), d)}${col ? '<div style="height:104px"></div>' : pencil(p)}`);
    }
    if (p.phase === 'show') {
      sfxOnce('sh' + key, 'whoosh');
      return W(
        `${badge(S, p)}<div class="yhl">what is it?</div><div class="ymid">${sheet(tp, true)}</div><div style="height:40px"></div>`,
      );
    }
    if (p.phase === 'write') {
      const w = p.wrote || [],
        nw = popIn(w);
      return W(
        `${badge(S, p)}<div class="yhl ysm">what is it?</div><div class="ysub">${L.onePhone ? 'Make up a title for this drawing' : 'Make up a title for this drawing on your phone'}</div><div class="ymid">${sheet(tp, false)}</div>${heads(S, p, PL(p), w, nw, p.artist)}${pencil(p)}`,
      );
    }
    if (p.phase === 'pick') {
      const k = p.picked || [],
        nk = popIn(k),
        ch = p.ch || [],
        L1 = [],
        R1 = [];
      ch.forEach((c, i) =>
        (i % 2 ? R1 : L1).push(
          `<span class="yt ${c.text.length > 26 ? 'ys2' : c.text.length < 14 ? 'ys3' : ''}" style="--r:${rot(i)}deg;animation-delay:${200 + i * 160}ms">${esc(c.text)}</span>`,
        ),
      );
      return W(
        `${badge(S, p)}<div class="yhl ysm">find the actual title</div><div class="ygrid"><div class="ycol yl">${L1.join('')}</div><div class="ymid">${sheet(tp, false)}</div><div class="ycol yr">${R1.join('')}</div></div>${heads(S, p, PL(p), k, nk, p.artist, many ? 'ytiny' : '')}${pencil(p)}`,
      );
    }
    if (p.phase === 'reveal') {
      const c = (p.ch || [])[p.rv];
      if (!c) return;
      const truth = c.kind === 'truth',
        who = c.who || [];
      sfxOnce('rv' + key, truth ? 'right' : 'whoosh');
      const ws = (truth && !who.length ? PL(p).filter(s => s !== p.artist) : who)
        .map(
          (s, i) =>
            `<div class="ypl" style="--pc:var(--${s});animation-delay:${500 + i * 170}ms"><div class="yfig">${fig(s, truth && who.length ? 'cheer' : 'shocked')}</div><span class="ynm">${nm(S, s)}</span>${truth && who.length ? `<span class="ypts" style="animation-delay:${900 + i * 170}ms">+${n(500 * p.mult)}</span>` : ''}</div>`,
        )
        .join('');
      const stamp = truth
        ? who.length
          ? `<div class="ystamp ytr2" style="animation-delay:1.8s">${nm(S, p.artist)} +${n(1000 * p.mult * who.length)}<em>for drawing it</em></div>`
          : ''
        : `<div class="ystamp ${c.kind === 'lavi' ? 'ylv' : ''}">${label(S, c)}${c.kind !== 'lavi' ? `<em>+${n(500 * p.mult * who.length)}</em>` : ''}</div>`;
      /* whoever made up the title walks in to take the credit */
      const faker =
        truth || c.kind === 'lavi' ? '' : `<div class="yfkr"><div class="yfig">${fig(c.kind, 'cheer')}</div></div>`;
      const by = truth ? `<span class="yby">by ${nm(S, p.artist)}</span>` : '';
      return W(`${badge(S, p)}<div class="yrv"><div class="ymid">${sheet(tp, false, by)}</div><div class="yrt">${stamp}
          <span class="ylab ${truth ? 'yact' : ''}">${truth ? 'the actual title' : who.length === 1 ? 'one player picked' : who.length + ' players picked'}</span>
          <div class="ybt"${c.text.length > 30 ? ` style="font-size:${c.text.length > 44 ? 78 : 98}px"` : ''}>${esc(c.text)}</div>
          ${truth && !who.length ? '<div class="ynone">Nobody found it!</div>' : ''}<div class="ywho ${(who.length || PL(p).length - 1) > 4 ? 'ysmall' : ''}">${ws}</div>${faker}</div></div>`);
    }
    if (p.phase === 'tally') {
      const ch = (p.ch || []).map((c, i) => ({ c, i })),
        fakes = ch.filter(x => x.c.kind !== 'truth').sort((a, b) => b.c.who.length - a.c.who.length),
        tr = ch.find(x => x.c.kind === 'truth');
      const tag = ({ c }, j) => {
        const t = c.kind === 'truth',
          pts = t ? 1000 * p.mult * c.who.length : c.kind === 'lavi' ? 0 : 500 * p.mult * c.who.length;
        return `<div class="ytag ${t ? 'ytru' : !c.who.length ? 'ydim' : ''}" style="--r:${rot(j) * 0.3}deg;animation-delay:${150 + j * 110}ms"><span class="ytx">${esc(c.text)}</span><small>${label(S, c)}${c.who.length ? ' · ' + (t ? 'found by ' : 'fooled ') + c.who.length : ''}${c.likes ? ' · 👍 ' + c.likes : ''}</small>${pts ? `<span class="yp">+${n(pts)}</span>` : ''}</div>`;
      };
      const all = [...fakes, tr].filter(Boolean);
      return W(
        `${badge(S, p)}<div class="yrv"><div class="ymid">${sheet(tp, false, `<span class="yby">by ${nm(S, p.artist)}</span>`)}</div><div class="ytags ${all.length > 6 ? 'ysm' : ''}">${all.map(tag).join('')}</div></div><div style="height:30px"></div>`,
      );
    }
    if (p.phase === 'scores') {
      sfxOnce('s' + key, 'pop');
      return W(
        `${badge(S, p)}<div class="yhl ysm">${p.round >= p.rounds ? 'final scores' : 'scores'}</div><div class="yboard ${PL(p).length > 6 ? 'ymany' : ''}">${order(
          p,
        )
          .map(
            (s, i) =>
              `<div class="yrow" style="animation-delay:${200 + i * 110}ms"><span class="yrk">${place(p, s)}</span>${av(s)}<span class="ynm2">${nm(S, s)}</span><span class="ytt">${n(p.scores[s])}</span></div>`,
          )
          .join('')}</div><div style="height:40px"></div>`,
      );
    }
    if (p.phase === 'podium') {
      const o = order(p).reverse(),
        mx = Math.max(1, ...PL(p).map(s => p.scores[s] || 0));
      return W(
        `${badge(S, p)}<div class="yhl">final scores</div><div class="ypod">${o.map((s, i) => `<div class="ycl" style="animation-delay:${i * 1.1}s"><div class="ypl" style="--pc:var(--${s});animation:none"><div class="yfig">${fig(s, i === o.length - 1 ? 'cheer' : 'happy')}</div><span class="ynm">${nm(S, s)}</span></div><div class="yped" style="height:${70 + Math.round(((p.scores[s] || 0) / mx) * 280)}px">${n(p.scores[s])}<small>${ORD[place(p, s) - 1]}</small></div></div>`).join('')}</div>`,
      );
    }
    if (p.phase === 'winner') {
      sfxOnce('w' + p.gid, 'right');
      const Wn = p.winners || [];
      return W(
        `${confetti(40)}<div class="ywin">${Wn.length > 1 ? "It's a tie!" : `${nm(S, Wn[0])} won!`}</div><div class="ywho" style="margin:auto 0 40px;justify-content:center;gap:40px">${Wn.map(s => `<div class="ypl" style="--pc:var(--${s});width:320px"><span class="ycrown">👑</span><div class="yfig" style="width:240px;height:320px">${fig(s, 'cheer')}</div><span class="ynm" style="font-size:50px">${nm(S, s)}</span><span class="ypts" style="font-size:56px">${n(p.scores[s])}</span></div>`).join('')}</div>`,
      );
    }
  },
  ph(el, S) {
    const p = S.pub,
      me = L.seat,
      pv = S.priv || {};
    const W = h => {
        el.__k = null;
        paint(el, `<div class="dwph">${h}</div>`);
        phoneArt(el, p);
      },
      wait = (b, s, x, pic, row) =>
        W(
          `<div class="wbx ywt">${pic && !L.onePhone ? pic : L.laviSVG('idle', 'auto')}<b>${b}</b>${x || ''}${s ? `<span>${s}</span>` : ''}${row || ''}</div>`,
        );
    if (p.over)
      return W(
        `<div class="wbx"><b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    if (!PL(p).includes(me)) return wait('Watch the TV', 'Scribble Party is on');
    const others = PL(p).filter(s => s !== p.artist);
    const stand = `${ORD[place(p, me) - 1]} place · ${n(p.scores[me])} points`;
    if (p.phase === 'start' || p.phase === 'round')
      return wait(`Round ${p.round || 1}`, p.round > 1 ? stand : 'Look at the TV');
    if (p.phase === 'draw' || p.phase === 'collect') {
      const key = p.gid + ':' + p.round;
      if (pv.sent || pad.sent === key)
        return wait(
          'Masterpiece sent!',
          'Watch the TV while the others finish',
          '',
          pad.key === key && pad.strokes.length ? `<div class="yphart">${strokesSVG(pad.strokes)}</div>` : '',
          doneRow(S, PL(p), p.drew || [], me),
        );
      if (p.phase === 'collect') {
        pad.send(key);
        return wait('Pencils down!', 'Sending your drawing');
      }
      if (el.__k === key && el.querySelector('.ypad canvas')) return;
      el.__k = key;
      const cols = pv.cols || ['#1E2233', '#E8344E'];
      el.innerHTML = `<div class="dwph"><div class="ypt"><small>Draw</small><b>${esc(pv.prompt || '')}</b><span class="ytm"><b data-dl="${p.dl}"></b><small>sec</small></span></div>
          <div class="ypad"><canvas></canvas></div>
          <div class="ytools">${cols.map((c, i) => `<button class="yc ${i === 0 ? 'on' : ''}" data-a="dw-col" data-c="${c}" style="--c:${c}" aria-label="Color ${i + 1}"></button>`).join('')}${SZ.map((z, i) => `<button class="ysz ${i === 0 ? 'on' : ''}" data-a="dw-sz" data-i="${i}" aria-label="${['Thin', 'Thick', 'Extra thick'][i]}"><i style="width:${8 + i * 9}px;height:${8 + i * 9}px"></i></button>`).join('')}</div>
          <div class="yend"><button class="btn ghost" data-a="dw-undo">Undo</button><button class="btn ghost" data-a="dw-clear">Clear</button><button class="btn pink ydone" data-a="dw-done">I'm done</button></div></div>`;
      pad.init(el.querySelector('canvas'), key, cols[0]);
      return;
    }
    if (['show', 'write'].includes(p.phase)) {
      if (pv.artist)
        return wait(
          'This is your drawing!',
          p.phase === 'write' ? 'Everyone is writing fake titles for it. Sit back.' : 'Look at the TV',
          `<span class="tkx">${esc(pv.myPrompt || '')}</span>`,
          artBox(p),
          p.phase === 'write' ? doneRow(S, others, p.wrote || [], me) : '',
        );
      if (p.phase === 'show') return wait('What is it?', 'Look at the drawing on the TV');
      if (pv.fake)
        return wait(
          'Title locked in',
          'Watch the TV',
          `<span class="tkx">${esc(pv.fake)}</span>`,
          artBox(p),
          doneRow(S, others, p.wrote || [], me),
        );
      return W(
        `<div class="tm"><b data-dl="${p.dl}"></b> seconds</div><p class="hs">what is it? make up a title</p>${artBox(p, 'sm')}<p class="yhow">Write a title that sounds like the real one.</p><form data-form="dw" class="dgform"><input id="dwin" class="field" maxlength="${pv.limit || 45}" autocomplete="off" placeholder="a very believable title..." enterkeyhint="send"><div class="row"><button type="button" class="btn ghost" data-a="dw-sug">✏️ Title for me</button><button class="btn pink">Send</button></div></form>`,
      );
    }
    if (p.phase === 'pick') {
      if (pv.artist)
        return wait(
          'They are guessing your drawing',
          'Fingers crossed',
          `<span class="tkx">${esc(pv.myPrompt || '')}</span>`,
          artBox(p),
          doneRow(S, others, p.picked || [], me),
        );
      if (pv.pick != null)
        return wait(
          'Locked in',
          'Watch the TV',
          `<span class="tkx">${esc(((p.ch || [])[pv.pick] || {}).text || '')}</span>`,
          artBox(p),
          doneRow(S, others, p.picked || [], me),
        );
      return W(
        `<div class="tm"><b data-dl="${p.dl}"></b> seconds</div><p class="hs">find the actual title</p>${artBox(p, 'sm')}<div class="ybl">${(p.ch || []).map((c, i) => (i === pv.mine ? '' : `<button data-a="dw-pick" data-i="${i}">${esc(c.text)}</button>`)).join('')}</div>`,
      );
    }
    if (['reveal', 'tally'].includes(p.phase)) {
      const liked = pv.liked || [],
        mine = pv.mine,
        pts = p.pts ? p.pts[me] || 0 : null;
      const shown = (p.ch || [])
        .map((c, i) => ({ c, i }))
        .filter(x => x.c.kind && x.c.kind !== 'truth' && x.i !== mine);
      if (L.onePhone && !shown.length && p.phase === 'reveal') return wait('Who picked what?', 'Watch the TV');
      return W(`<p class="hs">${p.phase === 'reveal' ? 'watch the TV' : pts ? `+${n(pts)} this drawing` : 'no points this time'}</p>${p.phase === 'tally' ? `<p style="margin:0 0 6px;font-size:19px">${stand}</p>` : ''}${artBox(p, 'sm')}
          ${shown.length ? `<p class="hs">like the titles you loved</p><div class="ybl">${shown.map(({ c, i }) => `<button class="like ${liked.includes(i) ? 'on' : ''}" data-a="dw-like" data-i="${i}"><span>${esc(c.text)}</span><i>${liked.includes(i) ? '👍' : 'LIKE'}</i></button>`).join('')}</div>` : ''}`);
    }
    if (p.phase === 'scores' || p.phase === 'podium')
      return wait(p.round >= p.rounds ? 'Final scores' : 'Scores', stand);
    if (p.phase === 'winner')
      return wait(
        (p.winners || []).includes(me) ? ((p.winners || []).length > 1 ? "It's a tie!" : 'You won!') : 'Watch the TV',
        stand,
      );
  },
  act(a, b, S) {
    if (a === 'dw-col') {
      pad.c = b.dataset.c;
      b.parentNode.querySelectorAll('.yc').forEach(x => x.classList.toggle('on', x === b));
    }
    if (a === 'dw-sz') {
      pad.w = SZ[+b.dataset.i];
      b.parentNode.querySelectorAll('.ysz').forEach(x => x.classList.toggle('on', x === b));
    }
    if (a === 'dw-undo') {
      pad.strokes.pop();
      pad.redraw();
      pad.save();
    }
    if (a === 'dw-clear') {
      if (!pad.strokes.length) return;
      pad.strokes = [];
      pad.total = 0;
      pad.redraw();
      pad.save();
      L.sfx && L.sfx('whoosh');
    }
    if (a === 'dw-done') {
      if (!pad.strokes.length) {
        L.sfx && L.sfx('buzz');
        return;
      }
      pad.send(pad.key);
      L.sfx && L.sfx('pop');
      L.buzz && L.buzz(15);
      GameViews.draw.ph(document.getElementById('gm'), S);
    }
    if (a === 'dw-pick') {
      L.g('pick', { i: +b.dataset.i });
      L.buzz && L.buzz(15);
      L.sfx && L.sfx('pop');
      (S.priv = S.priv || {}).pick = +b.dataset.i;
      GameViews.draw.ph(document.getElementById('gm'), S);
    }
    if (a === 'dw-like') {
      const i = +b.dataset.i,
        pv = (S.priv = S.priv || {});
      if ((pv.liked = pv.liked || []).includes(i)) return;
      L.g('like', { i });
      L.buzz && L.buzz(10);
      pv.liked.push(i);
      b.classList.add('on');
      b.querySelector('i').textContent = '👍';
    }
    if (a === 'dw-sug') {
      L.g('suggest');
      b.textContent = 'Thinking...';
      b.disabled = true;
    }
  },
  phMsg(m) {
    if (m.t === 'drawart') {
      mine.id = mine.asked.replace(/:\d+$/, ':' + m.artId);
      mine.svg = strokesSVG(m.art || []);
      const box = document.querySelector(`.yphart[data-art="${m.artId}"]`);
      if (box) box.innerHTML = mine.svg;
    }
    if (m.t === 'drawsug') {
      const i = document.getElementById('dwin');
      if (i) {
        i.value = m.text;
        i.focus();
      }
      const b = document.querySelector('[data-a=dw-sug]');
      if (b) {
        b.textContent = '✏️ Another one';
        b.disabled = false;
      }
    }
  },
});

// Draw and Guess: the drawing pad
/* the drawing pad: everyone draws at once, nothing goes to the TV until it is sent */
const SZ = [10, 20, 30],
  MAXP = 3900,
  MAXT = 56000;
function sizeCanvas(cv) {
  const r = cv.getBoundingClientRect(),
    d = Math.min(2, devicePixelRatio || 1);
  const w = Math.round(r.width * d),
    h = Math.round(r.height * d);
  if (w && (cv.width !== w || cv.height !== h)) {
    cv.width = w;
    cv.height = h;
    return true;
  }
  return false;
}
function stroke(x, k) {
  const q = k.p;
  x.strokeStyle = k.c;
  x.fillStyle = k.c;
  x.lineWidth = k.w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  if (q.length <= 2) {
    x.beginPath();
    x.arc(q[0], q[1], k.w / 2, 0, 7);
    x.fill();
    return;
  }
  x.beginPath();
  x.moveTo(q[0], q[1]);
  for (let i = 2; i < q.length; i += 2) {
    const mx = (q[i - 2] + q[i]) / 2,
      my = (q[i - 1] + q[i + 1]) / 2;
    x.quadraticCurveTo(q[i - 2], q[i - 1], mx, my);
  }
  x.lineTo(q[q.length - 2], q[q.length - 1]);
  x.stroke();
}
const pad = {
  c: '#1E2233',
  w: SZ[0],
  strokes: [],
  cv: null,
  key: null,
  sent: null,
  total: 0,
  init(cv, key, c0) {
    this.cv = cv;
    this.c = c0;
    this.w = SZ[0];
    if (this.key !== key) {
      this.key = key;
      this.strokes = [];
      try {
        const s = JSON.parse(Visit.get('dw-pad') || 'null');
        if (s && s.key === key) this.strokes = s.strokes;
      } catch (error) {
        report(error);
      }
    }
    this.total = this.strokes.reduce((a, k) => a + k.p.length, 0);
    requestAnimationFrame(() => this.redraw());
    addEventListener('resize', () => this.cv === cv && this.redraw());
    let down = false;
    const pt = e => {
      const r = cv.getBoundingClientRect();
      return [
        Math.max(0, Math.min(AW, Math.round(((e.clientX - r.left) / r.width) * AW))),
        Math.max(0, Math.min(AW, Math.round(((e.clientY - r.top) / r.height) * AW))),
      ];
    };
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (this.total > MAXT) return;
      cv.setPointerCapture(e.pointerId);
      down = true;
      const [x, y] = pt(e);
      this.strokes.push({ c: this.c, w: this.w, p: [x, y] });
      this.total += 2;
      this.drawLast();
    });
    cv.addEventListener('pointermove', e => {
      if (!down) return;
      e.preventDefault();
      const k = this.strokes[this.strokes.length - 1];
      for (const ev of e.getCoalescedEvents ? e.getCoalescedEvents() : [e]) {
        if (k.p.length >= MAXP || this.total > MAXT) break;
        const [x, y] = pt(ev);
        const lx = k.p[k.p.length - 2],
          ly = k.p[k.p.length - 1];
        if (Math.abs(x - lx) + Math.abs(y - ly) < 4) continue;
        k.p.push(x, y);
        this.total += 2;
      }
      this.drawLast();
    });
    const up = () => {
      if (!down) return;
      down = false;
      this.save();
      try {
        const n = this.strokes.length,
          t = Date.now();
        if (n !== this.inkN && t - (this.inkT || 0) > 450) {
          this.inkN = n;
          this.inkT = t;
          L.g('ink', { n });
        }
      } catch (error) {
        report(error);
      }
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  },
  ctx() {
    const x = this.cv.getContext('2d');
    x.setTransform(this.cv.width / AW, 0, 0, this.cv.height / AW, 0, 0);
    return x;
  },
  redraw() {
    if (!this.cv || !this.cv.isConnected) return;
    sizeCanvas(this.cv);
    const x = this.ctx();
    x.fillStyle = '#fffdf8';
    x.fillRect(0, 0, AW, AW);
    for (const k of this.strokes) stroke(x, k);
  },
  drawLast() {
    if (sizeCanvas(this.cv)) return this.redraw();
    stroke(this.ctx(), this.strokes[this.strokes.length - 1]);
  },
  save() {
    Visit.set('dw-pad', JSON.stringify({ key: this.key, strokes: this.strokes }));
  },
  send(key) {
    if (this.sent === key) return;
    this.sent = key;
    let ks = this.key === key ? this.strokes : [];
    if (this.key !== key)
      try {
        const s = JSON.parse(Visit.get('dw-pad') || 'null');
        if (s && s.key === key) ks = s.strokes;
      } catch (error) {
        report(error);
      }
    L.g('art', { strokes: ks });
    Visit.remove('dw-pad');
  },
};
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form=dw]');
  if (!f) return;
  e.preventDefault();
  const i = f.querySelector('input');
  if (i.value.trim()) {
    L.g('fake', { text: i.value.trim() });
    L.sfx && L.sfx('pop');
    L.buzz && L.buzz(15);
  }
});

})();
