/* Made by tools/one-phone-screens.js from public/games/tvduo.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvduo. Change it there. */
// Rock, paper and scissors
/* Rock Paper Scissors uses the same rock / paper / scissors pictures as the phone game */
var RPSI = {
  r: '<img class="rpi" src="./art/rps/rock.webp" alt="Rock" draggable="false">',
  p: '<img class="rpi" src="./art/rps/paper.webp" alt="Paper" draggable="false">',
  s: '<img class="rpi" src="./art/rps/scissors.webp" alt="Scissors" draggable="false">',
};

(() => {
// Two-player games: names and colors
/* real Connect 4 front, pen-stroke X and O, Super TTT send-off, RPS count-in, Mancala stones that travel */
/*
 * Connect 4, Tic Tac Toe, Super Tic Tac Toe, Rock Paper Scissors and Mancala on the TV. TV: the board
 * big on a wooden table, the two players at the side. Phones: the controls.
 */
const { esc, playerColor, playerName, paintOnce } = L;

addStyles(`
/* Two-player games: how the TV and the phones look */
html.ingame:has(.dutv) #stage {
  top: 0;
  padding: 0;
}
html.ingame:has(.dutv) .tvtop,
html.ingame:has(.dutv) #host,
html.ingame:has(.dutv) #bubble {
  display: none !important;
}
.dutv {
  position: absolute;
  inset: 0;
  overflow: hidden;
  font-family: 'Lavi Text', ui-rounded, system-ui, sans-serif;
  color: #fff;
  background:
    url(./art/mm/wood_mid.webp) center/cover,
    #8a5530;
}
.dutv::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 40% 45%, rgba(255, 220, 170, 0.16), rgba(40, 20, 5, 0.58) 78%);
}
.dutv .dust {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 1920px;
  height: 1080px;
  transform: translate(-50%, -50%) scale(var(--gs, 0.6667));
}
.dutv .duside {
  position: absolute;
  right: 40px;
  top: 50px;
  bottom: 50px;
  width: 570px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 30px;
}
.dutv .duttl {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 84px;
  line-height: 1;
  color: #ffc1da;
  text-shadow: 0 6px 0 #2a2035;
}
.dutv .dusub {
  font-size: 36px;
  font-weight: 900;
  color: #fff;
  margin-top: -6px;
}
.dutv .durow {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px 22px;
  border-radius: 28px;
  background: rgba(30, 20, 10, 0.68);
  border: 5px solid transparent;
  transition: transform 0.3s;
}
.dutv .durow.on {
  border-color: #f2559a;
  transform: translateX(-14px);
  box-shadow: 0 0 0 6px rgba(242, 85, 154, 0.25);
}
:root .dutv .durow .av {
  width: 116px !important;
  height: 116px !important;
  border: 5px solid var(--pc) !important;
  border-radius: 50%;
  background: #fff;
}
.dutv .durow b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 54px;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dutv .durow .tok {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--pc);
  border: 5px solid #2a2035;
  display: grid;
  place-items: center;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 50px;
  color: #fff;
  flex: none;
}
.dutv .durow .sc {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 70px;
  color: #ffc1da;
  min-width: 60px;
  text-align: right;
}
.dutv .dumsg {
  padding: 26px 28px;
  border-radius: 30px;
  background: linear-gradient(180deg, #2a2035, #1d1626);
  border-bottom: 8px solid #f2559a;
  font-size: 44px;
  font-weight: 900;
  text-align: center;
  line-height: 1.2;
}
.dutv .dubd {
  position: absolute;
  left: 60px;
  top: 40px;
  width: 1250px;
  height: 1000px;
  display: grid;
  place-items: center;
}
/* connect 4: real board = discs fall behind a blue front with round windows */
.dutv .c4 {
  --cs: 122px;
  position: relative;
  margin-top: 96px;
  padding: 26px;
  border-radius: 44px;
  background: #1b3f9e;
  border: 7px solid #2a2035;
  box-shadow:
    0 16px 0 #2a2035,
    0 40px 70px rgba(0, 0, 0, 0.5);
  margin-bottom: 46px;
}
.dutv .c4::before,
.dutv .c4::after {
  content: '';
  position: absolute;
  bottom: -62px;
  width: 150px;
  height: 66px;
  background: linear-gradient(180deg, #2b5fe0, #173a94);
  border: 7px solid #2a2035;
  border-radius: 0 0 26px 26px;
  z-index: -1;
}
.dutv .c4::before {
  left: 70px;
}
.dutv .c4::after {
  right: 70px;
}
.dutv .c4d,
.dutv .c4f {
  display: grid;
  grid-template-columns: repeat(7, var(--cs));
  grid-auto-rows: var(--cs);
}
.dutv .c4d {
  background:
    radial-gradient(circle at 50% 38%, transparent 26px, rgba(120, 160, 255, 0.2) 52px) 0 0 / var(--cs) var(--cs),
    linear-gradient(#13265f, #0b1840);
  border-radius: 22px;
  overflow: hidden;
}
.dutv .c4f {
  position: absolute;
  inset: 26px;
  border-radius: 22px;
  background:
    radial-gradient(ellipse 70% 55% at 28% 8%, rgba(255, 255, 255, 0.34), transparent 70%),
    linear-gradient(165deg, #5c97ff, #2c64ee 45%, #1f4fc9);
  -webkit-mask: radial-gradient(circle at 50% 50%, transparent 51px, #000 52.5px) 0 0 / var(--cs) var(--cs);
  mask: radial-gradient(circle at 50% 50%, transparent 51px, #000 52.5px) 0 0 / var(--cs) var(--cs);
}
.dutv .c4r {
  position: absolute;
  inset: 26px;
  background: radial-gradient(
      circle at 50% 50%,
      transparent 50px,
      rgba(10, 25, 80, 0.55) 51px 55px,
      rgba(170, 208, 255, 0.55) 56px 58px,
      transparent 59px
    )
    0 0 / var(--cs) var(--cs);
  pointer-events: none;
}
.dutv .c4d i {
  position: relative;
}
.dutv .c4d i b {
  position: absolute;
  inset: 6px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 50%, transparent 33px, rgba(0, 0, 0, 0.16) 34px 37px, transparent 38px),
    radial-gradient(
      circle at 34% 26%,
      #fff 0 5px,
      color-mix(in srgb, var(--pc) 45%, #fff) 12px,
      var(--pc) 62%,
      color-mix(in srgb, var(--pc) 72%, #000)
    );
  box-shadow: inset 0 -9px 0 rgba(0, 0, 0, 0.18);
}
.dutv .c4d i b.new {
  animation: c4drop var(--dt, 0.6s) linear;
}
#dufx {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 40;
  overflow: hidden;
}
#dufx .w {
  position: absolute;
  white-space: nowrap;
  line-height: 1;
  font-family: 'Lavi Display', Fredoka, ui-rounded, sans-serif;
  font-weight: 600;
  color: var(--pc);
  -webkit-text-stroke: 0.2em #fff;
  paint-order: stroke;
  filter: drop-shadow(0 0.06em 0.08em rgba(42, 45, 58, 0.45));
}
@keyframes c4drop {
  0% {
    transform: translateY(calc(var(--r) * var(--cs) * -1 - 150px));
    animation-timing-function: cubic-bezier(0.45, 0, 0.9, 0.6);
  }
  62% {
    transform: none;
    animation-timing-function: cubic-bezier(0.2, 0.7, 0.5, 1);
  }
  76% {
    transform: translateY(-34px);
    animation-timing-function: cubic-bezier(0.5, 0, 0.8, 0.5);
  }
  88% {
    transform: none;
  }
  94% {
    transform: translateY(-9px);
  }
  100% {
    transform: none;
  }
}
.dutv .c4.won i b:not(.win) {
  filter: brightness(0.86) saturate(0.6);
  opacity: 0.72;
  transition:
    filter 0.4s 0.7s,
    opacity 0.4s 0.7s;
}
.dutv .c4 i b.win {
  animation: c4win 0.7s 0.7s ease-in-out infinite alternate;
}
@keyframes c4win {
  0% {
    transform: scale(1);
  }
  100% {
    transform: scale(0.9);
    box-shadow:
      inset 0 0 0 9px #f2559a,
      0 0 34px 8px #f2559a;
  }
}
.dutv .c4 i em {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  box-shadow: inset 0 0 0 9px rgba(255, 255, 255, 0.85);
  margin: 9px;
  opacity: 0;
  animation: c4last 0.3s 0.75s forwards;
}
@keyframes c4last {
  to {
    opacity: 1;
  }
}
.dutv .c4hov {
  position: absolute;
  left: 26px;
  top: -112px;
  width: var(--cs);
  height: var(--cs);
  transform: translateX(calc(var(--c) * var(--cs)));
  transition:
    transform 0.16s cubic-bezier(0.3, 1.3, 0.5, 1),
    opacity 0.2s;
  opacity: 0;
}
.dutv .c4hov.on {
  opacity: 1;
}
.dutv .c4hov b {
  position: absolute;
  inset: 8px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 50%, transparent 33px, rgba(0, 0, 0, 0.16) 34px 37px, transparent 38px),
    radial-gradient(
      circle at 34% 26%,
      #fff 0 5px,
      color-mix(in srgb, var(--pc) 45%, #fff) 12px,
      var(--pc) 62%,
      color-mix(in srgb, var(--pc) 72%, #000)
    );
  box-shadow:
    inset 0 -9px 0 rgba(0, 0, 0, 0.18),
    0 10px 14px rgba(0, 0, 0, 0.35);
  animation: c4bob 1.5s ease-in-out infinite;
}
.dutv .c4lit {
  position: absolute;
  left: 26px;
  top: 26px;
  bottom: 26px;
  width: var(--cs);
  transform: translateX(calc(var(--c) * var(--cs)));
  transition:
    transform 0.16s,
    opacity 0.2s;
  opacity: 0;
  border-radius: 22px;
  background: linear-gradient(rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.22));
  -webkit-mask: radial-gradient(circle at 50% 50%, transparent 51px, #000 52.5px) 0 0 / var(--cs) var(--cs);
  mask: radial-gradient(circle at 50% 50%, transparent 51px, #000 52.5px) 0 0 / var(--cs) var(--cs);
  pointer-events: none;
}
.dutv .c4lit.on {
  opacity: 1;
}
@keyframes c4bob {
  50% {
    transform: translateY(-9px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .dutv .c4hov b {
    animation: none;
  }
}
/* tic tac toe: marks are drawn with a pen stroke */
.dutv .t3 {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 280px);
  gap: 24px;
  padding: 30px;
  border-radius: 40px;
  background: linear-gradient(160deg, #fffdf6, #fff0d2);
  border: 7px solid #2a2035;
  box-shadow:
    0 14px 0 #2a2035,
    0 34px 60px rgba(0, 0, 0, 0.5);
}
.dutv .t3 i {
  height: 280px;
  border-radius: 26px;
  background: #f3e8d2;
  box-shadow: inset 0 7px 0 rgba(90, 60, 20, 0.12);
  display: grid;
  place-items: center;
  color: var(--pc);
}
.dutv .t3 i svg {
  width: 210px;
  height: 210px;
}
.duxo {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.duxo .o {
  fill: none;
  stroke: #2a2035;
  stroke-width: 27;
  stroke-linecap: round;
}
.duxo .c {
  fill: none;
  stroke: currentColor;
  stroke-width: 17;
  stroke-linecap: round;
}
.duxo.new path {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: duxo 0.26s ease-out forwards;
}
.duxo.new .p2 {
  animation-delay: 0.24s;
}
.duxo.new .ring {
  animation-duration: 0.5s;
}
@keyframes duxo {
  to {
    stroke-dashoffset: 0;
  }
}
.dutv .t3.won i:not(.win) {
  opacity: 0.5;
  transition: opacity 0.4s 0.5s;
}
.dutv .t3 i.win {
  animation: tile-win 0.5s 0.5s ease-in-out infinite alternate;
}
@keyframes tile-win {
  0% {
    background: #ffe9a0;
  }
  100% {
    background: #ffc1da;
    transform: scale(1.05);
  }
}
/* super ttt */
.dutv .nine-boards {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 300px);
  gap: 20px;
  padding: 24px;
  border-radius: 40px;
  background: linear-gradient(160deg, #fffdf6, #fff0d2);
  border: 7px solid #2a2035;
  box-shadow:
    0 14px 0 #2a2035,
    0 34px 60px rgba(0, 0, 0, 0.5);
}
.dutv .nine-boards .ub {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 8px;
  border-radius: 18px;
  background: #eadfc8;
  border: 5px solid transparent;
}
.dutv .nine-boards .ub.off {
  opacity: 0.72;
}
.dutv .nine-boards .ub.nx {
  border-color: var(--tc, #ffb21a);
  background: color-mix(in srgb, var(--tc, #ffb21a) 30%, #fff7d8);
  animation: ubnx 0.8s ease-in-out infinite alternate;
}
@keyframes ubnx {
  0% {
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--tc, #ffb21a) 30%, transparent);
  }
  100% {
    box-shadow:
      0 0 0 13px color-mix(in srgb, var(--tc, #ffb21a) 45%, transparent),
      0 0 34px var(--tc, #ffb21a);
  }
}
.dutv .nine-boards .ub i {
  height: 88px;
  border-radius: 10px;
  background: #fff;
  display: grid;
  place-items: center;
  color: var(--pc);
}
.dutv .nine-boards .ub i svg {
  width: 68px;
  height: 68px;
}
.dutv .nine-boards .ub i.new {
  background: #ffc1da;
}
.dutv .nine-boards .ub.done i {
  opacity: 0.12;
}
.dutv .nine-boards .ub .big {
  position: absolute;
  inset: 0;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: var(--pc);
  background: color-mix(in srgb, var(--pc) 24%, rgba(255, 255, 255, 0.7));
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 200px;
  line-height: 1;
}
.dutv .nine-boards .ub .big svg {
  width: 225px;
  height: 225px;
}
.dutv .nine-boards .ub.just .big {
  animation: ubbig 0.6s cubic-bezier(0.2, 1.6, 0.4, 1);
}
@keyframes ubbig {
  0% {
    transform: scale(1.7) rotate(-8deg);
    opacity: 0;
  }
}
.dutv .nine-boards .ub.win .big {
  background: #ffc1da;
  animation: tile-win 0.5s 0.5s ease-in-out infinite alternate;
}
.dutv .nine-boards .usend {
  position: absolute;
  left: 0;
  top: 0;
  width: 88px;
  height: 88px;
  border-radius: 14px;
  border: 9px solid var(--tc);
  box-shadow: 0 0 30px var(--tc);
  pointer-events: none;
  box-sizing: border-box;
  opacity: 0;
  z-index: 3;
}

.dutv .t3,
.dutv .nine-boards {
  border: 0;
  padding: 34px;
  background: linear-gradient(170deg, #ffb3d3, #f277ad 60%, #e45a99);
  box-shadow:
    inset 0 6px 0 rgba(255, 255, 255, 0.55),
    inset 0 -8px 14px rgba(160, 24, 88, 0.35),
    0 18px 0 #b92a6e,
    0 44px 60px rgba(0, 0, 0, 0.45);
}
.dutv .nine-boards {
  padding: 26px;
}
.dutv .t3 i {
  background: linear-gradient(180deg, #f3e1ec, #fffbfd 55%);
  box-shadow:
    inset 0 12px 16px rgba(130, 40, 90, 0.26),
    inset 0 -4px 0 #fff,
    0 3px 0 rgba(255, 255, 255, 0.6);
}
.dutv .nine-boards .ub {
  background: #f7d3e3;
  box-shadow:
    inset 0 6px 9px rgba(130, 40, 90, 0.24),
    0 3px 0 rgba(255, 255, 255, 0.55);
}
.dutv .nine-boards .ub i {
  background: linear-gradient(180deg, #fffdfe, #fdf1f7);
  box-shadow: 0 3px 0 rgba(170, 60, 115, 0.26);
}
.dutv .nine-boards .ub.off {
  opacity: 1;
}
.dutv .nine-boards .ub.off:not(.done) i {
  background: #f8e6ef;
}
.dutv .t3.won i:not(.win) {
  opacity: 1;
}
.dutv .t3.won i:not(.win) svg {
  opacity: 0.42;
  transition: opacity 0.4s 0.5s;
}
.duxo .o {
  stroke: color-mix(in srgb, currentColor 55%, #2a1035);
  stroke-width: 26;
}
.duxo .h {
  stroke: #fff;
  stroke-width: 4.2;
  stroke-linecap: round;
  opacity: 0.62;
}
.duxo.new .h {
  animation: duxh 0.25s 0.46s ease-out both !important;
  stroke-dasharray: none;
  stroke-dashoffset: 0;
}
@keyframes duxh {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 0.62;
  }
}
.dutv .t3 i svg {
  filter: drop-shadow(0 11px 5px rgba(70, 20, 60, 0.3));
}
.dutv .t3 i.win {
  animation-name: tile-winp;
}
@keyframes tile-winp {
  0% {
    background: color-mix(in srgb, var(--pc) 16%, #fff);
  }
  100% {
    background: color-mix(in srgb, var(--pc) 38%, #fff);
    transform: scale(1.05);
  }
}
.dutv .nine-boards .ub.win .big {
  background: color-mix(in srgb, var(--pc) 34%, #fff);
  animation-name: tile-winp;
}
/* Rock Paper Scissors on the big screen: the phone's table lying down, one half for each player */
.rpi {
  width: 72%;
  height: 72%;
  object-fit: contain;
  pointer-events: none;
}
.rpsp .rpi {
  display: block;
  width: 64px;
  height: 64px;
  margin: 0;
}
.dutv .rps {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 1920px;
  height: 1080px;
  transform: translate(-50%, -50%);
  font-family: 'Lavi Display', Fredoka, ui-rounded, sans-serif;
  color: #2a2d3a;
}
.rpt-half {
  position: absolute;
  top: -540px;
  bottom: -540px;
  left: -960px;
  right: -960px;
  overflow: hidden;
}
.rpt-half.a {
  background: radial-gradient(
    circle at 37.5% 50%,
    color-mix(in srgb, var(--pa) 26%, #fff),
    color-mix(in srgb, var(--pa) 84%, #fff) 34%
  );
}
.rpt-half.b {
  background: radial-gradient(
    circle at 62.5% 50%,
    color-mix(in srgb, var(--pb) 26%, #fff),
    color-mix(in srgb, var(--pb) 84%, #fff) 34%
  );
  clip-path: polygon(calc(50% + 150px) 0, 100% 0, 100% 100%, calc(50% - 150px) 100%);
}
.rpt-half::before {
  content: '';
  position: absolute;
  left: 37.5%;
  top: 50%;
  width: 2900px;
  height: 2900px;
  margin: -1450px;
  background: repeating-conic-gradient(rgba(255, 255, 255, 0.17) 0 9deg, transparent 9deg 18deg);
}
.rpt-half.b::before {
  left: 62.5%;
}
.rpt-seam {
  position: absolute;
  left: 50%;
  top: -540px;
  height: 2160px;
  width: 18px;
  margin-left: -9px;
  background: #fff;
  transform: rotate(7.92deg);
}
.rpt-who {
  position: absolute;
  top: 36px;
  width: 480px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 14px 26px 14px 14px;
  border-radius: 36px;
  background: #fff;
  box-shadow:
    inset 0 0 0 6px var(--pc),
    0 10px 0 rgba(40, 20, 60, 0.16);
}
.rpt-who.a {
  left: 44px;
  --pc: var(--pa);
}
.rpt-who.b {
  right: 44px;
  --pc: var(--pb);
}
:root .rpt-who .av {
  flex: none;
  width: 96px !important;
  height: 96px !important;
  border: 0 !important;
  border-radius: 50%;
  overflow: hidden;
}
.rpt-who div {
  min-width: 0;
}
.rpt-who b {
  display: block;
  font-size: 46px;
  line-height: 1.1;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rpt-who p {
  display: flex;
  gap: 12px;
  margin: 8px 0 0;
}
.rpt-who i {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #dcdde8;
}
.rpt-who i.on {
  background: var(--pc);
}
.rpt-who i.new {
  animation: rpt-pip 0.5s cubic-bezier(0.2, 1.9, 0.4, 1);
}
@keyframes rpt-pip {
  0% {
    transform: scale(0);
  }
}
.rpt-plate {
  position: absolute;
  top: 256px;
  width: 560px;
  height: 560px;
  z-index: 3;
}
.rpt-plate.a {
  left: 180px;
}
.rpt-plate.b {
  right: 180px;
}
.rpt-plate::before {
  content: '';
  position: absolute;
  left: -7%;
  right: -7%;
  bottom: -3%;
  height: 34%;
  border-radius: 50%;
  background: radial-gradient(#fff 55%, #e9ebf3 57% 88%, #c9cddc 90%);
  box-shadow:
    0 16px 0 #a9aec4,
    0 34px 34px rgba(40, 20, 60, 0.28);
}
.rpt-slot {
  position: absolute;
  inset: 20% 14% 24%;
  border-radius: 50%;
  border: 9px dashed rgba(42, 45, 58, 0.3);
  display: grid;
  place-items: center;
  font-size: 46px;
  font-weight: 600;
  color: rgba(42, 45, 58, 0.72);
}
.rpt-plate:is(.ready, .open, .lift) .rpt-slot {
  visibility: hidden;
}
.rpt-hand {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: grid;
  grid-template: 100%/100%;
  place-items: center;
  visibility: hidden;
}
.rpt-plate.open .rpt-hand {
  visibility: visible;
}
.rpt-hand .rpi {
  width: 90%;
  height: 90%;
  filter: drop-shadow(0 16px 10px rgba(50, 25, 60, 0.32));
}
.rpt-plate.b .rpi {
  transform: scaleX(-1);
}
.rpt-hand .half {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template: 100%/100%;
  place-items: center;
}
.rpt-lid {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 8%;
  height: 76%;
  z-index: 3;
  visibility: hidden;
}
.rpt-plate:is(.ready, .lift) .rpt-lid {
  visibility: visible;
}
.rpt-lid svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  filter: drop-shadow(0 12px 10px rgba(50, 25, 60, 0.25));
}
.rpt-tag {
  position: absolute;
  left: 50%;
  top: 634px;
  transform: translateX(-50%);
  padding: 10px 34px;
  border-radius: 99px;
  background: #1b7a3a;
  color: #fff;
  font-size: 44px;
  font-weight: 600;
  white-space: nowrap;
  visibility: hidden;
}
.rpt-plate.ready .rpt-tag {
  visibility: visible;
}
.rpt-clock {
  position: absolute;
  left: 50%;
  top: 536px;
  width: 230px;
  height: 230px;
  margin: -115px;
  z-index: 4;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background:
    radial-gradient(#fff 61%, transparent 62%), conic-gradient(#f2559a calc(var(--left, 1) * 1turn), #eadde6 0);
  box-shadow:
    0 0 0 10px #fff,
    0 16px 0 10px rgba(40, 20, 60, 0.16);
  font-size: 104px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.rpt-clock.hot {
  background:
    radial-gradient(#fff 61%, transparent 62%), conic-gradient(#d81f5b calc(var(--left, 1) * 1turn), #eadde6 0);
  color: #d81f5b;
}
.rpt-word {
  position: absolute;
  left: 0;
  right: 0;
  top: 536px;
  z-index: 7;
  text-align: center;
  font-size: 230px;
  line-height: 1;
  margin-top: -0.5em;
  font-weight: 600;
  color: #fff;
  -webkit-text-stroke: 34px #2a2d3a;
  paint-order: stroke fill;
  opacity: 0;
  pointer-events: none;
}
.rpt-word.shoot {
  -webkit-text-stroke-color: #d93c84;
}
.rpt-say {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 38px;
  z-index: 6;
  text-align: center;
}
.rpt-say span {
  display: inline-block;
  padding: 20px 52px;
  border-radius: 44px;
  background: #fff;
  font-size: 58px;
  font-weight: 600;
  line-height: 1.1;
  box-shadow: 0 10px 0 rgba(40, 20, 60, 0.16);
}
.rpt-say span.won {
  background: #d93c84;
  color: #fff;
}
.rpt-say small {
  display: block;
  font-size: 42px;
  margin-top: 6px;
}
.rpt-top {
  position: absolute;
  left: 0;
  right: 0;
  top: 44px;
  text-align: center;
}
.rpt-bit {
  position: absolute;
  z-index: 8;
  pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
  .rpt-plate.wait .rpt-slot {
    animation: rpt-wait 1.1s ease-in-out infinite alternate;
  }
}
@keyframes rpt-wait {
  to {
    transform: scale(1.05);
  }
}
.dutv .pips {
  display: flex;
  gap: 14px;
  justify-content: center;
  margin-top: 12px;
}
.dutv .pips u {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 5px solid #fff3da;
  box-sizing: border-box;
}
.dutv .pips u.on {
  background: #ffc1da;
  border-color: #f2559a;
  box-shadow: 0 0 16px #f2559a;
}
/* mancala: 48 glass stones that really travel from pit to pit */
.dutv .mc {
  position: relative;
  width: 1286px;
  height: 640px;
  border-radius: 120px;
  background:
    radial-gradient(ellipse 70% 60% at 34% 12%, rgba(255, 236, 200, 0.4), transparent 70%),
    repeating-linear-gradient(
      1.2deg,
      rgba(70, 32, 8, 0.16) 0 2px,
      transparent 2px 13px,
      rgba(255, 220, 170, 0.1) 13px 15px,
      transparent 15px 31px
    ),
    repeating-linear-gradient(-0.7deg, transparent 0 41px, rgba(70, 32, 8, 0.14) 41px 45px, transparent 45px 97px),
    linear-gradient(165deg, #d29a5c, #9a612f 55%, #7a471f);
  border: 7px solid #2a2035;
  box-shadow:
    inset 0 10px 0 rgba(255, 235, 200, 0.28),
    0 16px 0 #2a2035,
    0 40px 70px rgba(0, 0, 0, 0.5);
  box-sizing: border-box;
}
.dutv .mc i {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(ellipse at 50% 24%, #341a07, #6b4120 62%, #a06c3c 100%);
  box-shadow:
    inset 0 14px 14px rgba(0, 0, 0, 0.5),
    0 4px 0 rgba(255, 230, 190, 0.35);
  border: 6px solid var(--pc);
  box-sizing: border-box;
  transition: box-shadow 0.2s;
}
.dutv .mc i.store {
  border-radius: 78px;
}
.dutv .mc i.can {
  animation: mccan 0.9s ease-in-out infinite alternate;
}
@keyframes mccan {
  to {
    box-shadow:
      inset 0 14px 14px rgba(0, 0, 0, 0.5),
      0 0 0 9px color-mix(in srgb, var(--pc) 45%, transparent),
      0 0 26px var(--pc);
  }
}
.dutv .mc i.hit {
  box-shadow:
    inset 0 14px 14px rgba(0, 0, 0, 0.4),
    0 0 0 8px #f2559a,
    0 0 30px #f2559a;
}
.dutv .mc .n {
  position: absolute;
  transform: translate(-50%, -50%);
  min-width: 66px;
  padding: 2px 12px;
  border-radius: 26px;
  background: #fff;
  border: 5px solid var(--pc);
  box-sizing: border-box;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 46px;
  line-height: 1.1;
  color: #2a2d3a;
  text-align: center;
  z-index: 3;
}
.dutv .mc .n.st {
  font-size: 66px;
  min-width: 100px;
}
.dutv .mc .n.bump {
  animation: mcb 0.22s ease-out;
}
@keyframes mcb {
  50% {
    transform: translate(-50%, -50%) scale(1.3);
  }
}
.dutv .mc u {
  position: absolute;
  left: 0;
  top: 0;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  z-index: 2;
  text-decoration: none;
  background: radial-gradient(
    circle at 32% 26%,
    #fff 0 5px,
    color-mix(in srgb, var(--sc) 45%, #fff) 12px,
    var(--sc) 60%,
    color-mix(in srgb, var(--sc) 65%, #000)
  );
  box-shadow: 0 5px 5px rgba(0, 0, 0, 0.45);
  transition: transform 0.3s cubic-bezier(0.3, 0.1, 0.3, 1);
}
.dutv .mc u.fly {
  z-index: 5;
  transition: transform 0.34s cubic-bezier(0.3, -0.35, 0.45, 1);
}
.dutv .mcw {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: stretch;
  width: 1286px;
}
.dutv .mclab {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 10px 26px 10px 12px;
  border-radius: 60px;
  background: var(--pc);
  color: #fff;
  font-size: 42px;
  font-weight: 900;
  align-self: flex-start;
  border: 5px solid #fff;
  box-shadow: 0 8px 0 rgba(30, 20, 10, 0.45);
  transition:
    transform 0.3s,
    box-shadow 0.3s;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.3);
}
html.tv:not(.tv3d) .mcw {
  transform: scale(0.965);
  transform-origin: 0 50%;
}
.mclab:not(.on) {
  box-shadow: none;
  border-color: rgba(255, 255, 255, 0.55);
}
.dutv .mclab.r {
  align-self: flex-end;
}
.dutv .mclab.on {
  opacity: 1;
  transform: scale(1.06);
}
:root .dutv .mclab .av {
  width: 74px !important;
  height: 74px !important;
  border-radius: 50%;
  background: #fff;
  border: 0 !important;
}

.duend {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 16px;
  text-align: center;
}
.duend b {
  font-size: 30px;
  font-weight: 900;
}
.duend span {
  font-size: 17px;
  opacity: 0.8;
}
/* the picnic things on the Tic Tac Toe table, the same on the big screen and in your hand */
:root {
  --picnic-daisy: url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 120 100%22%3E%3Cellipse cx=%2242%22 cy=%2221.2%22 rx=%2210.4%22 ry=%2216.8%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(0 42 46)%22/%3E%3Cellipse cx=%2242%22 cy=%2221.2%22 rx=%2210.4%22 ry=%2216.8%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(45 42 46)%22/%3E%3Cellipse cx=%2242%22 cy=%2221.2%22 rx=%2210.4%22 ry=%2216.8%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(90 42 46)%22/%3E%3Cellipse cx=%2242%22 cy=%2221.2%22 rx=%2210.4%22 ry=%2216.8%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(135 42 46)%22/%3E%3Cellipse cx=%2242%22 cy=%2221.2%22 rx=%2210.4%22 ry=%2216.8%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(180 42 46)%22/%3E%3Cellipse cx=%2242%22 cy=%2221.2%22 rx=%2210.4%22 ry=%2216.8%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(225 42 46)%22/%3E%3Cellipse cx=%2242%22 cy=%2221.2%22 rx=%2210.4%22 ry=%2216.8%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(270 42 46)%22/%3E%3Cellipse cx=%2242%22 cy=%2221.2%22 rx=%2210.4%22 ry=%2216.8%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(315 42 46)%22/%3E%3Ccircle cx=%2242%22 cy=%2246%22 r=%2212.8%22 fill=%22%23FFC93C%22 stroke=%22%232A2D3A%22 stroke-width=%223%22/%3E%3Cellipse cx=%2290%22 cy=%2248.64%22 rx=%227.28%22 ry=%2211.76%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(0 90 66)%22/%3E%3Cellipse cx=%2290%22 cy=%2248.64%22 rx=%227.28%22 ry=%2211.76%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(45 90 66)%22/%3E%3Cellipse cx=%2290%22 cy=%2248.64%22 rx=%227.28%22 ry=%2211.76%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(90 90 66)%22/%3E%3Cellipse cx=%2290%22 cy=%2248.64%22 rx=%227.28%22 ry=%2211.76%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(135 90 66)%22/%3E%3Cellipse cx=%2290%22 cy=%2248.64%22 rx=%227.28%22 ry=%2211.76%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(180 90 66)%22/%3E%3Cellipse cx=%2290%22 cy=%2248.64%22 rx=%227.28%22 ry=%2211.76%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(225 90 66)%22/%3E%3Cellipse cx=%2290%22 cy=%2248.64%22 rx=%227.28%22 ry=%2211.76%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(270 90 66)%22/%3E%3Cellipse cx=%2290%22 cy=%2248.64%22 rx=%227.28%22 ry=%2211.76%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22 transform=%22rotate(315 90 66)%22/%3E%3Ccircle cx=%2290%22 cy=%2266%22 r=%228.96%22 fill=%22%23FFC93C%22 stroke=%22%232A2D3A%22 stroke-width=%223%22/%3E%3C/svg%3E');
  --picnic-lemonade: url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 110 150%22%3E%3Cellipse cx=%2258%22 cy=%22136%22 rx=%2240%22 ry=%2210%22 fill=%22%232A1830%22 opacity=%22.2%22/%3E%3Cpath d=%22M70 44L88 6%22 stroke=%22%23F2559A%22 stroke-width=%229%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M22 40H88L80 134Q55 142 30 134Z%22 fill=%22%23fff%22 fill-opacity=%22.85%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M26 62H84L78 128Q55 135 32 128Z%22 fill=%22%23FFD94A%22/%3E%3Crect x=%2238%22 y=%2270%22 width=%2218%22 height=%2218%22 rx=%224%22 fill=%22%23fff%22 opacity=%22.7%22 transform=%22rotate(-12 47 79)%22/%3E%3Crect x=%2256%22 y=%2288%22 width=%2217%22 height=%2217%22 rx=%224%22 fill=%22%23fff%22 opacity=%22.6%22 transform=%22rotate(14 64 96)%22/%3E%3Ccircle cx=%2224%22 cy=%2238%22 r=%2220%22 fill=%22%23FFE98A%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M24 22V54M8 38H40M13 27L35 49M35 27L13 49%22 stroke=%22%23fff%22 stroke-width=%223%22/%3E%3Cpath d=%22M34 74L38 116%22 stroke=%22%23fff%22 stroke-width=%225%22 stroke-linecap=%22round%22 opacity=%22.8%22/%3E%3C/svg%3E');
  --picnic-cookies: url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 160 130%22%3E%3Cellipse cx=%2280%22 cy=%2298%22 rx=%2274%22 ry=%2224%22 fill=%22%232A1830%22 opacity=%22.2%22/%3E%3Cellipse cx=%2280%22 cy=%2280%22 rx=%2272%22 ry=%2242%22 fill=%22%23fff%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cellipse cx=%2280%22 cy=%2278%22 rx=%2254%22 ry=%2229%22 fill=%22%23FFE3EE%22/%3E%3Ccircle cx=%2254%22 cy=%2268%22 r=%2225%22 fill=%22%23E0A35B%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M38.5 59.25A18.0 18.0 0 0 1 56.5 50.5%22 fill=%22none%22 stroke=%22%23FFD9A0%22 stroke-width=%225%22 stroke-linecap=%22round%22/%3E%3Ccircle cx=%2244.0%22 cy=%2260.5%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2261.5%22 cy=%2256.75%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2265.25%22 cy=%2273.0%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2251.5%22 cy=%2270.5%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2245.25%22 cy=%2280.5%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2259.0%22 cy=%2283.0%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%22103%22 cy=%2272%22 r=%2225%22 fill=%22%23E0A35B%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M87.5 63.25A18.0 18.0 0 0 1 105.5 54.5%22 fill=%22none%22 stroke=%22%23FFD9A0%22 stroke-width=%225%22 stroke-linecap=%22round%22/%3E%3Ccircle cx=%2293.0%22 cy=%2264.5%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%22110.5%22 cy=%2260.75%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%22114.25%22 cy=%2277.0%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%22100.5%22 cy=%2274.5%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2294.25%22 cy=%2284.5%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%22108.0%22 cy=%2287.0%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2278%22 cy=%2248%22 r=%2225%22 fill=%22%23E0A35B%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M62.5 39.25A18.0 18.0 0 0 1 80.5 30.5%22 fill=%22none%22 stroke=%22%23FFD9A0%22 stroke-width=%225%22 stroke-linecap=%22round%22/%3E%3Ccircle cx=%2268.0%22 cy=%2240.5%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2285.5%22 cy=%2236.75%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2289.25%22 cy=%2253.0%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2275.5%22 cy=%2250.5%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2269.25%22 cy=%2260.5%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3Ccircle cx=%2283.0%22 cy=%2263.0%22 r=%223.2%22 fill=%22%235A3018%22/%3E%3C/svg%3E');
  --picnic-berries: url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 150 110%22%3E%3Cellipse cx=%2276%22 cy=%2292%22 rx=%2262%22 ry=%2212%22 fill=%22%232A1830%22 opacity=%22.2%22/%3E%3Cg transform=%22translate(48 56) rotate(-18) scale(1.05)%22%3E%3Cpath d=%22M0 34C-30 16-32-14-12-18C-4-20 4-20 12-18C32-14 30 16 0 34Z%22 fill=%22%23F2415F%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-12-20L0-8L12-20L6-24L0-34L-6-24Z%22 fill=%22%235FBE5E%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cellipse cx=%22-12%22 cy=%22-4%22 rx=%222%22 ry=%223%22 fill=%22%23FFE98A%22/%3E%3Cellipse cx=%2210%22 cy=%22-3%22 rx=%222%22 ry=%223%22 fill=%22%23FFE98A%22/%3E%3Cellipse cx=%220%22 cy=%226%22 rx=%222%22 ry=%223%22 fill=%22%23FFE98A%22/%3E%3Cellipse cx=%22-9%22 cy=%2212%22 rx=%222%22 ry=%223%22 fill=%22%23FFE98A%22/%3E%3Cellipse cx=%229%22 cy=%2213%22 rx=%222%22 ry=%223%22 fill=%22%23FFE98A%22/%3E%3Cpath d=%22M-17-8Q-19 0-15 8%22 stroke=%22%23fff%22 stroke-width=%224%22 fill=%22none%22 stroke-linecap=%22round%22 opacity=%22.7%22/%3E%3C/g%3E%3Cg transform=%22translate(102 60) rotate(14) scale(1.15)%22%3E%3Cpath d=%22M0 34C-30 16-32-14-12-18C-4-20 4-20 12-18C32-14 30 16 0 34Z%22 fill=%22%23F2415F%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-12-20L0-8L12-20L6-24L0-34L-6-24Z%22 fill=%22%235FBE5E%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cellipse cx=%22-12%22 cy=%22-4%22 rx=%222%22 ry=%223%22 fill=%22%23FFE98A%22/%3E%3Cellipse cx=%2210%22 cy=%22-3%22 rx=%222%22 ry=%223%22 fill=%22%23FFE98A%22/%3E%3Cellipse cx=%220%22 cy=%226%22 rx=%222%22 ry=%223%22 fill=%22%23FFE98A%22/%3E%3Cellipse cx=%22-9%22 cy=%2212%22 rx=%222%22 ry=%223%22 fill=%22%23FFE98A%22/%3E%3Cellipse cx=%229%22 cy=%2213%22 rx=%222%22 ry=%223%22 fill=%22%23FFE98A%22/%3E%3Cpath d=%22M-17-8Q-19 0-15 8%22 stroke=%22%23fff%22 stroke-width=%224%22 fill=%22none%22 stroke-linecap=%22round%22 opacity=%22.7%22/%3E%3C/g%3E%3C/svg%3E');
}
html.ph:root:root:has(.duph.tvttt) body {
  background:
    linear-gradient(90deg, rgba(255, 255, 255, 0.5) 50%, transparent 50%) 0 0/72px 72px,
    linear-gradient(rgba(255, 255, 255, 0.5) 50%, transparent 50%) 0 0/72px 72px,
    #7cc4f0 !important;
}
html.ph:root:root:has(.duph.tvttt) :is(#app, #gm) {
  background: none !important;
}
.duph .tttray {
  box-sizing: border-box;
  width: min(100%, calc(100dvh - 392px));
  min-width: 220px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  padding: 14px;
  border-radius: 28px;
  background: linear-gradient(170deg, #ffb3d3, #f277ad 60%, #e45a99);
  box-shadow:
    inset 0 3px 0 rgba(255, 255, 255, 0.55),
    0 8px 0 #b92a6e,
    0 16px 24px rgba(60, 20, 50, 0.28);
}
.duph .tttray button {
  aspect-ratio: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  border-radius: 18px;
  display: grid;
  place-items: center;
  background: linear-gradient(#f6ecf2, #fff 40%);
  box-shadow: inset 0 5px 7px rgba(130, 40, 90, 0.2);
  opacity: 1;
}
.duph .tttray button .duxo {
  width: 74%;
  height: 74%;
}
.duph .tttray button[data-a]:not(:disabled):active {
  background: #ffc1da;
}
.duph .tttray.yours button:not(:disabled) {
  box-shadow:
    inset 0 5px 7px rgba(130, 40, 90, 0.2),
    0 0 0 3px rgba(255, 255, 255, 0.85);
}
.duph .tttray.done button:not(.win) .duxo {
  opacity: 0.32;
}
.duph .tttray button.win {
  background: color-mix(in srgb, var(--pc) 22%, #fff);
  animation: ttwin 0.5s ease-in-out infinite alternate;
}
@keyframes ttwin {
  to {
    transform: scale(1.06);
  }
}
@media (prefers-reduced-motion: reduce) {
  .duph .tttray button.win {
    animation: none;
  }
}
.duph .ttpicnic {
  flex: 1 1 96px;
  min-height: 0;
  max-height: 150px;
  background:
    var(--picnic-cookies) 0 100%/104px auto no-repeat,
    var(--picnic-daisy) 42% 100%/76px auto no-repeat,
    var(--picnic-berries) 70% 100%/76px auto no-repeat,
    var(--picnic-lemonade) 100% 100%/60px auto no-repeat;
}
.ttpips {
  display: inline-flex;
  gap: 6px;
}
.ttpips.ttpips u {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  box-sizing: border-box;
  border: 3px solid color-mix(in srgb, var(--pc) 45%, #fff);
  background: #fff;
}
.ttpips.ttpips u.on {
  background: var(--pc);
  border-color: var(--pc);
}
.duph .ttpips.ttpips {
  gap: 4px;
}
.duph .ttpips.ttpips u {
  width: 18px !important;
  height: 18px !important;
  margin: 0 !important;
  flex: none;
}
.duph.tvttt .dutwo > div {
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 2px 10px;
  padding: 8px 10px;
}
:root .duph.tvttt .dutwo .av {
  grid-row: 1/3;
  width: 64px !important;
  height: 64px !important;
}
.duph.tvttt .dutwo b {
  align-self: end;
  font-size: 18px;
}
.duph.tvttt .dutwo em u:not(.on) {
  background: #fff;
}
.duph.tvttt .dutwo em {
  justify-self: start;
  align-self: start;
  display: inline-flex;
}
html.ph:root .duph.tvttt .dubox {
  margin: 0 !important;
  flex: 1;
}
html.tv3d.slim .duph.tvttt .dupill {
  margin-right: 54px;
}
.duph {
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: stretch;
  min-height: calc(100dvh - 128px);
}
.duph .dubox {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: auto 0;
}
.duph .dutwo {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.duph .dutwo > div {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px 7px 7px;
  border-radius: 18px;
  background: #fff;
  border: 3px solid transparent;
  box-shadow: 0 3px 10px rgba(194, 58, 120, 0.12);
  font-weight: 900;
  min-width: 0;
  color: #2a2d3a;
}
.duph .dutwo > div.on {
  border-color: var(--pc);
}
:root .duph .dutwo .av {
  width: 42px !important;
  height: 42px !important;
  flex: none;
  border-radius: 50%;
  box-shadow: 0 0 0 3px var(--pc);
}
.duph .dutwo b {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 16px;
}
.duph .dutwo em {
  font-style: normal;
  font-size: 24px;
  color: var(--pc);
  display: inline-grid;
  place-items: center;
  min-width: 26px;
}
.duph .dutwo em .duxo {
  width: 26px;
  height: 26px;
  margin: 0;
}
.duph .dutwo em u {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--pc);
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.2);
}
.duph .dupill {
  padding: 12px 14px;
  border-radius: 16px;
  background: #f4f0fa;
  font-weight: 900;
  text-align: center;
  font-size: 18px;
}
.duph .dupill.go {
  background: #ffc1da;
}
.duph .c4p {
  --gap: 5px;
  position: relative;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: var(--gap);
  padding: 10px;
  border-radius: 20px;
  background: linear-gradient(165deg, #5c97ff, #2c64ee 45%, #1f4fc9);
  border: 3px solid #1b3f9e;
  box-shadow:
    0 6px 0 #1b3f9e,
    0 14px 22px rgba(27, 63, 158, 0.28);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  overflow: hidden;
}
.duph .c4p i {
  position: relative;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 30%, #1b2f70, #0b1840);
  box-shadow:
    0 0 0 2px rgba(10, 25, 80, 0.45),
    0 2px 0 2px rgba(170, 208, 255, 0.55);
}
.duph .c4p i.aim {
  background: radial-gradient(circle at 50% 30%, #3d57a8, #1e3375);
}
.duph .c4p i.land {
  background: color-mix(in srgb, var(--mc) 45%, #0b1840);
  box-shadow: 0 0 0 3px #fff;
}
.duph .c4p i b,
.duph .c4c em {
  display: block;
  border-radius: 50%;
  background: radial-gradient(
    circle at 34% 26%,
    #fff 0 4%,
    color-mix(in srgb, var(--pc) 45%, #fff) 12%,
    var(--pc) 62%,
    color-mix(in srgb, var(--pc) 72%, #000)
  );
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.18);
}
.duph .c4p i b {
  position: absolute;
  inset: 0;
}
.duph .c4p i b.lst::after {
  content: '';
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  border: 3px solid #fff;
}
.duph .c4p i b.new {
  animation: c4fall 0.42s cubic-bezier(0.5, 0, 0.8, 0.7);
}
@keyframes c4fall {
  0% {
    transform: translateY(calc((var(--r) + 1) * -112%));
  }
  78% {
    transform: none;
  }
  89% {
    transform: translateY(-10%);
  }
  100% {
    transform: none;
  }
}
.duph .c4p.won i b:not(.win) {
  opacity: 0.4;
}
.duph .c4p.won i b.win {
  box-shadow:
    0 0 0 3px #fff,
    0 0 14px 4px #fff;
  animation: c4beat 0.6s ease-in-out infinite alternate;
}
@keyframes c4beat {
  to {
    transform: scale(0.9);
  }
}
.duph .c4c {
  position: relative;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 5px;
  padding: 0 13px;
  height: 58px;
  align-items: center;
}
.duph .c4c button {
  height: 52px;
  border: 0;
  border-radius: 14px;
  background: color-mix(in srgb, var(--pc) 14%, #fff);
  color: var(--pc);
  padding: 0;
  display: grid;
  place-items: center;
}
.duph .c4c button::before {
  content: '';
  width: 12px;
  height: 12px;
  border: solid currentColor;
  border-width: 0 4px 4px 0;
  border-radius: 2px;
  transform: translateY(-3px) rotate(45deg);
}
.duph .c4c button:disabled {
  opacity: 0.4;
}
.duph .c4c em {
  position: absolute;
  left: calc(13px + (100% - 26px + 5px) / 7 * var(--c));
  top: 4px;
  width: calc((100% - 56px) / 7);
  aspect-ratio: 1;
  pointer-events: none;
  box-shadow:
    inset 0 -3px 0 rgba(0, 0, 0, 0.18),
    0 5px 8px rgba(42, 45, 58, 0.3);
  transition: left 0.1s;
  opacity: 0;
}
.duph .c4c em.on {
  opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
  .duph .c4p i b {
    animation: none !important;
  }
}
.duph .duxo {
  width: 70%;
  height: 70%;
  margin: auto;
}
.dutv .uthere {
  position: absolute;
  left: 50%;
  top: -34px;
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 22px 5px 6px;
  border-radius: 99px;
  background: var(--pc);
  color: #fff;
  transform: translateX(-50%);
  box-shadow:
    0 0 0 5px #fff,
    0 9px 14px rgba(60, 20, 50, 0.35);
  animation: utbob 0.7s 0.6s ease-in-out infinite alternate both;
}
.dutv .uthere b {
  font:
    600 34px/1 'Lavi Display',
    Fredoka,
    sans-serif;
}
:root .dutv .uthere .av {
  width: 56px !important;
  height: 56px !important;
  border: 0 !important;
  border-radius: 50%;
  background: #fff;
}
@keyframes utbob {
  from {
    transform: translate(-50%, 0);
  }
  to {
    transform: translate(-50%, -12px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .dutv .uthere {
    animation: none;
  }
}
html.ph:root:root:has(.duph.tvuttt) body {
  background: repeating-linear-gradient(115deg, #c9f0dd 0 44px, #b5e6cf 44px 88px) fixed !important;
}
html.ph:root:root:has(.duph.tvuttt) :is(#app, #gm) {
  background: none !important;
}
.duph .uttray {
  box-sizing: border-box;
  width: min(100%, calc(100dvh - 350px));
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding: 11px;
  border-radius: 24px;
  background: linear-gradient(170deg, #ffb3d3, #f277ad 60%, #e45a99);
  box-shadow:
    inset 0 3px 0 rgba(255, 255, 255, 0.55),
    0 7px 0 #b92a6e,
    0 14px 22px rgba(60, 20, 50, 0.25);
}
.duph .uttray .ub {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 2px;
  padding: 3px;
  border-radius: 10px;
  background: #f7d3e3;
  box-shadow: inset 0 2px 4px rgba(130, 40, 90, 0.24);
}
.duph .uttray button {
  aspect-ratio: 1;
  min-width: 0;
  border: 0;
  border-radius: 5px;
  padding: 0;
  display: grid;
  place-items: center;
  background: linear-gradient(#fffdfe, #fdf1f7);
  box-shadow: 0 1px 0 rgba(170, 60, 115, 0.26);
  opacity: 1;
}
.duph .uttray .off button {
  background: #f8e0eb;
}
.duph .uttray button.last {
  background: #ffc1da;
}
.duph .uttray .nx {
  background: var(--tc);
  box-shadow:
    0 0 0 4px #fff,
    0 0 0 7px var(--tc);
  z-index: 1;
}
.duph .uttray button .duxo {
  width: 86%;
  height: 86%;
}
.duph .uttray button[data-a]:active {
  background: #ffc1da;
}
.duph .uttray .big {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: var(--bc);
  border-radius: 10px;
  background: color-mix(in srgb, var(--bc) 26%, #fff);
  pointer-events: none;
}
.duph .uttray .big .duxo {
  width: 86%;
  height: 86%;
}
.duph .uttray.zoom {
  width: min(100%, calc(100dvh - 480px), 440px);
  gap: 10px;
  padding: 14px;
  background: color-mix(in srgb, var(--tc) 72%, #fff);
  box-shadow:
    inset 0 3px 0 rgba(255, 255, 255, 0.5),
    0 7px 0 color-mix(in srgb, var(--tc) 72%, #000),
    0 14px 22px rgba(60, 20, 50, 0.25);
  animation: utopen 0.32s cubic-bezier(0.2, 1.5, 0.4, 1);
}
.duph .uttray.zoom button {
  border-radius: 14px;
  box-shadow: 0 4px 0 rgba(40, 30, 80, 0.22);
}
.duph .uttray.zoom button .duxo {
  width: 76%;
  height: 76%;
}
.duph .uttray.mini {
  width: min(56%, 190px);
  gap: 4px;
  padding: 6px;
  border-radius: 15px;
  margin-top: 4px;
}
.duph .uttray.mini .ub {
  gap: 1px;
  padding: 2px;
  border-radius: 6px;
}
.duph .uttray.mini button {
  border-radius: 2px;
  pointer-events: none;
}
.duph .uttray.mini .nx {
  box-shadow:
    0 0 0 2px #fff,
    0 0 0 4px var(--tc);
}
@keyframes utopen {
  from {
    transform: scale(0.82);
    opacity: 0.4;
  }
}
@media (prefers-reduced-motion: reduce) {
  .duph .uttray.zoom {
    animation: none;
  }
}
html.ph:root .duph.tvuttt .dubox {
  margin: 0 !important;
}
html.tv3d.slim .duph.tvuttt .dupill {
  margin-right: 54px;
}
.duph .utnote span {
  white-space: nowrap;
}
.duph .utnote {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 16px;
  background: #fff;
  color: #2a2d3a;
  font-size: 15px;
  font-weight: 600;
  box-shadow: 0 3px 10px rgba(20, 90, 60, 0.16);
}
.duph .utnote i {
  width: 26px;
  height: 26px;
  display: grid;
  margin-right: auto;
}
.duph .utnote .duxo {
  width: 26px;
  height: 26px;
  margin: 0;
}
.duph .utnote b {
  font-weight: 600;
  text-align: right;
}
.duph .rpsp {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.duph .rpsp button {
  height: clamp(96px, 17.5vh, 190px);
  border-radius: 24px;
  border: 3px solid #f9b7d2;
  background: #fff;
  box-shadow: 0 6px 0 #f7c9dc;
  color: #2a2035;
  font-size: 64px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  justify-items: center;
  gap: 0;
  padding: 0 16px;
  font-weight: 900;
}
.duph .rpsp .rpi {
  width: clamp(80px, 14.5vh, 150px);
  height: clamp(80px, 14.5vh, 150px);
  filter: drop-shadow(0 3px 3px rgba(90, 40, 70, 0.38));
}
.duph:has(.rpsp) .dupill {
  min-height: 68px;
  display: grid;
  place-items: center;
  align-content: center;
}
.duph .rpsp button span {
  font-size: clamp(24px, 8vw, 34px);
  justify-self: start;
}
.duph .rpsp button.on {
  background: #f2559a;
  color: #fff;
  border-color: #a81f5c;
  opacity: 1 !important;
  transform: scale(1.03);
}
.duph .rpsp button {
  transition:
    transform 0.2s,
    opacity 0.2s;
}
.duph .rpsp.lk button:not(.on) {
  opacity: 0.38;
}
.duph .mcp {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
}
.duph .mcb {
  display: grid;
  grid-template-columns: 44px 1fr 44px;
  gap: 6px;
  padding: 12px 7px;
  border-radius: 34px;
  background: linear-gradient(165deg, #d29a5c, #8a5327);
  border: 3px solid #2a2035;
  box-shadow: 0 5px 0 #2a2035;
}
.duph .mcb .st {
  border-radius: 26px;
  background: radial-gradient(ellipse at 50% 30%, #40230c, #6b4120);
  border: 3px solid var(--pc);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #fff;
  font-weight: 900;
  font-size: 25px;
}
.duph .mcb .st small {
  font-size: 12px;
  line-height: 1;
  opacity: 0.9;
}
.duph .mcm {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
}
.duph .mcp,
.duph .mcrow {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 5px;
}
.duph .mcp button,
.duph .mcrow i {
  position: relative;
  height: clamp(128px, 21dvh, 190px);
  border-radius: 26px;
  border: 3px solid var(--pc);
  background: radial-gradient(ellipse at 50% 30%, #40230c, #6b4120);
  color: #fff;
  font-style: normal;
  font-size: 23px;
  font-weight: 900;
  padding: 0 0 5px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.duph .mcrow i {
  height: clamp(112px, 17dvh, 150px);
  font-size: 20px;
}
.duph .mcp button.can {
  box-shadow:
    0 0 0 3px #fff,
    0 0 0 6px var(--pc);
}
.duph .mcp button.can.again::after {
  content: 'Again!';
  position: absolute;
  top: -13px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 9px;
  background: #ffc1da;
  color: #2a2d3a;
}
.duph .mcp button:disabled {
  opacity: 1;
  filter: saturate(0.55) brightness(0.92);
}
.duph .mcp .sd,
.duph .mcrow .sd {
  position: absolute;
  left: 4px;
  right: 4px;
  top: 7px;
  bottom: 28px;
  pointer-events: none;
}
.duph .sd u {
  position: absolute;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 32% 26%,
    #fff 0 10%,
    color-mix(in srgb, var(--sc) 45%, #fff) 26%,
    var(--sc) 62%,
    color-mix(in srgb, var(--sc) 70%, #000)
  );
}
.duph .mcarr {
  text-align: center;
  color: #fff;
  font-weight: 900;
  font-size: 12px;
  letter-spacing: 0.02em;
}
.duph .mcst {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 900;
  font-size: 17px;
}
.duph .mcst .me {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--pc);
}
.duph .mcst .me .duxo {
  width: 34px;
  height: 34px;
  margin: 0;
}
`);
// Two-player games: the board's size, names, scores and big words
function fit(el) {
  const g = el.querySelector('.dutv');
  if (g && g.clientWidth) g.style.setProperty('--gs', Math.min(g.clientWidth / 1920, g.clientHeight / 1080).toFixed(4));
}
addEventListener('resize', () => {
  const g = document.querySelector('.dutv');
  g && fit(g.parentNode);
});
const TT = {
  tvc4: 'Connect 4',
  tvttt: 'Tic Tac Toe',
  tvuttt: 'Super Tic Tac Toe',
  tvrps: 'Rock Paper Scissors',
  tvmanc: 'Mancala',
};
const BOARD_NAMES = [
  'top left',
  'top middle',
  'top right',
  'middle left',
  'center',
  'middle right',
  'bottom left',
  'bottom middle',
  'bottom right',
];
// X and O as pen strokes (new ones draw themselves)
const xo = (m, nw) =>
  m === 'X'
    ? `<svg class="duxo ${nw ? 'new' : ''}" viewBox="0 0 100 100"><path class="o" pathLength="1" d="M18 18L82 82"/><path class="o p2" pathLength="1" d="M82 18L18 82"/><path class="c" pathLength="1" d="M18 18L82 82"/><path class="c p2" pathLength="1" d="M82 18L18 82"/><path class="h" fill="none" d="M17 14.5L35 32.5M80 14.5L63 31.5"/></svg>`
    : m === 'O'
      ? `<svg class="duxo ${nw ? 'new' : ''}" viewBox="0 0 100 100"><path class="o ring" pathLength="1" d="M50 14A36 36 0 1 0 50.1 14"/><path class="c ring" pathLength="1" d="M50 14A36 36 0 1 0 50.1 14"/><path class="h" fill="none" d="M17.5 38A35 35 0 0 1 41 15.2"/></svg>`
      : '';
const sfx = (k, ms) =>
  setTimeout(() => {
    L.sfx?.(k);
  }, ms || 0);
// plays a sound once per move on the TV: fn runs only when the move counter goes up in the same game
function onMove(el, p, fn) {
  const id = p.gid + ':' + (p.g || 0),
    m = el.boardBefore;
  if (m && m.id === id && p.k > m.k) fn();
  el.boardBefore = { id, k: p.k };
}
/*
 * a word over the board, and a line through the winning row; drawn in a layer over the
 * page, so a repaint can't cut it short
 */
function fxLayer(ms) {
  let l = document.getElementById('dufx');
  if (l) l.remove();
  l = document.createElement('div');
  l.id = 'dufx';
  document.body.appendChild(l);
  setTimeout(() => l.remove(), ms);
  return l;
}
function callOut(el, word, col, fy, delay, cells, fx = 0.5) {
  // when one phone shows only the board you tap, the sign and the winning line go there
  const picture = document.getElementById('tvwrap'),
    hidden = picture && getComputedStyle(picture).visibility === 'hidden',
    tray = L.onePhone && document.querySelector(hidden ? '.tttray, #gm .c4p, #gm .mcb' : '.tttray'),
    bd = tray || el.querySelector('.dubd');
  if (!bd || !bd.animate) return;
  if (tray && cells) cells = cells.map(c => tray.children[[...c.parentElement.children].indexOf(c)]);
  const b = bd.getBoundingClientRect(),
    k = L.onePhone ? Math.max(b.width / 1300, Math.min(innerWidth, innerHeight) / 1050) : b.width / 1300,
    lay = fxLayer((delay || 0) + 2300);
  if (cells && cells.length > 1) {
    const c = cells.map(e => e.getBoundingClientRect()).map(q => [q.left + q.width / 2, q.top + q.height / 2, q.width]),
      A = c[0],
      Z = c[c.length - 1],
      L0 = Math.hypot(Z[0] - A[0], Z[1] - A[1]),
      ux = (Z[0] - A[0]) / L0,
      uy = (Z[1] - A[1]) / L0,
      o = A[2] * 0.32,
      x1 = A[0] - ux * o,
      y1 = A[1] - uy * o,
      x2 = Z[0] + ux * o,
      y2 = Z[1] + uy * o;
    lay.innerHTML = `<svg width="100%" height="100%">${['#fff', col].map((q, i) => `<line pathLength="1" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${q}" stroke-width="${A[2] * (i ? 0.13 : 0.23)}" stroke-linecap="round"/>`).join('')}</svg>`;
    lay.querySelectorAll('line').forEach(e => {
      e.style.strokeDasharray = '1 2';
      e.animate(
        [
          { strokeDashoffset: 1.05, opacity: 0 },
          { strokeDashoffset: 1, opacity: 1, offset: 0.02 },
          { strokeDashoffset: 0, opacity: 1 },
        ],
        { duration: 480, delay, fill: 'both', easing: 'ease-in-out' },
      );
    });
  }
  const w = document.createElement('div');
  w.className = 'w';
  w.textContent = word;
  w.style.cssText = `left:${b.left + b.width * fx}px;top:${b.top + b.height * fy}px;font-size:${Math.min(118, 1500 / word.length) * k}px;--pc:${col}`;
  lay.appendChild(w);
  w.animate(
    [
      { transform: 'translate(-50%,-50%) scale(.3) rotate(-6deg)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(1.15) rotate(-3deg)', opacity: 1, offset: 0.16 },
      { transform: 'translate(-50%,-50%) scale(1) rotate(-3deg)', opacity: 1, offset: 0.26 },
      { transform: 'translate(-50%,-50%) scale(1) rotate(-3deg)', opacity: 1, offset: 0.84 },
      { transform: 'translate(-50%,-70%) scale(1) rotate(-3deg)', opacity: 0 },
    ],
    { duration: 1700, delay: (delay || 0) + (cells ? 380 : 0), fill: 'both' },
  );
}
function side(S, p, key, sub, tok, sc, msg) {
  return `<div class="duside"><div><div class="duttl">${TT[key]}</div><div class="dusub">${sub || ''}</div></div>${p.P.map(s => `<div class="durow ${p.phase === 'play' && p.turn === s && key !== 'tvrps' ? 'on' : ''}" style="--pc:${playerColor(S, s)}">${L.av(s)}<b>${playerName(S, s)}</b>${tok ? `<span class="tok">${tok(s)}</span>` : ''}${sc ? `<span class="sc">${sc(s)}</span>` : ''}</div>`).join('')}${msg ? `<div class="dumsg">${msg}</div>` : ''}</div>`;
}
const wonMsg = (S, p, t) => (p.win === 'tie' ? 'It’s a tie!' : p.win ? `${playerName(S, p.win)} ${t}` : '');
const turnMsg = (S, p) => (p.phase === 'play' ? `${playerName(S, p.turn)}’s turn` : '');
function wrap(el, inner) {
  paintOnce(el, `<div class="dutv"><div class="dust">${inner}</div></div>`);
  fit(el);
}

// Two-player games: the Mancala board
/* Mancala board: stones keep their identity and are moved one by one */
const MC = (() => {
  const SC = ['#4FC3FF', '#FF6FA5', '#FFC93C', '#5EDB8A', '#B58CFF', '#FF8A5C'],
    PW = 136,
    PH = 218;
  const at = i =>
    i === 13
      ? { x: 38, y: 60, w: 150, h: 506 }
      : i === 6
        ? { x: 1084, y: 60, w: 150, h: 506 }
        : i < 6
          ? { x: 206 + i * 145, y: 336, w: PW, h: PH }
          : { x: 206 + (12 - i) * 145, y: 72, w: PW, h: PH };
  const spot = (i, k) => {
    const r = at(i),
      st = i === 6 || i === 13;
    let x, y;
    if (st) {
      const c = k % 3,
        w = Math.floor(k / 3);
      x = r.x + 11 + c * 38 + (w % 2) * 5;
      y = r.y + 392 - (w % 12) * 33 - (k > 35 ? 16 : 0);
    } else {
      const a = k * 2.4 + i,
        d = k ? 24 + (k % 7) * 3 : 3;
      x = r.x + r.w / 2 - 24 + Math.cos(a) * d;
      y = r.y + 72 + Math.sin(a) * d * 1.3;
    }
    return `translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`;
  };
  function build(M, b) {
    M.pit = Array.from({ length: 14 }, () => []);
    M.els.forEach(e => e.classList.remove('fly'));
    let k = 0;
    for (let i = 0; i < 14; i++)
      for (let n = 0; n < b[i] && k < 48; n++) {
        const e = M.els[k++];
        M.pit[i].push(e);
        e.style.transform = spot(i, n);
      }
    M.nums(b);
  }
  function make(el, S, p) {
    const [a, z] = p.P,
      own = i => (i < 7 ? a : z);
    wrap(
      el,
      `<div class="dubd" style="left:24px;width:1300px"><div class="mcw"><div class="mclab" data-s="${z}" style="--pc:${playerColor(S, z)}">${L.av(z)}<span>◀ ${playerName(S, z)}’s side</span></div><div class="mc">${Array.from(
        { length: 14 },
        (_, i) => {
          const r = at(i),
            st = i === 6 || i === 13;
          return `<i data-i="${i}" class="${st ? 'store' : ''}" style="--pc:${playerColor(S, own(i))};left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></i><span class="n ${st ? 'st' : ''}" data-n="${i}" style="--pc:${playerColor(S, own(i))};left:${r.x + r.w / 2}px;top:${st ? r.y + r.h - 6 : r.y + r.h - 8}px"></span>`;
        },
      ).join(
        '',
      )}${Array.from({ length: 48 }, (_, k) => `<u style="--sc:${SC[(k * 7 + Math.floor(k / 5)) % 6]}"></u>`).join('')}</div><div class="mclab r" data-s="${a}" style="--pc:${playerColor(S, a)}">${L.av(a)}<span>${playerName(S, a)}’s side ▶</span></div></div></div><div class="mcside"></div>`,
    );
    const M = (el.mancalaView = {
      gid: p.gid,
      root: el.querySelector('.dutv'),
      k: p.k,
      b: p.b.slice(),
      busy: 0,
      q: null,
      els: [...el.querySelectorAll('.mc u')],
      cnt: [],
    });
    const ns = [...el.querySelectorAll('.mc .n')];
    M.num = (i, v) => {
      if (M.cnt[i] === v) return;
      const first = M.cnt[i] == null;
      M.cnt[i] = v;
      ns[i].textContent = v;
      if (!first) {
        ns[i].classList.remove('bump');
        void ns[i].offsetWidth;
        ns[i].classList.add('bump');
      }
    };
    M.nums = b => b.forEach((v, i) => M.num(i, v));
    build(M, p.b);
    return M;
  }
  function sideUp(el, S, p, M, moving) {
    const [a, z] = p.P,
      L1 = p.last,
      show = moving || p;
    const msg = moving
      ? `${playerName(S, p.last.by)} is sowing ${p.last.n} seed${p.last.n === 1 ? '' : 's'}`
      : p.phase === 'won'
        ? wonMsg(S, p, 'won!')
        : p.phase === 'play'
          ? L1 && L1.again && p.turn === L1.by
            ? `${playerName(S, L1.by)} ended in their store. <span style="color:#FFC1DA">Go again!</span>`
            : L1 && L1.cap
              ? `${playerName(S, L1.by)} captured ${L1.cap}!<br><small style="font-size:34px;opacity:.85">${turnMsg(S, p)}</small>`
              : turnMsg(S, p) + '<br><small style="font-size:32px;opacity:.8">Tap a pit on your phone</small>'
          : '';
    const h = side(
        S,
        moving ? Object.assign({}, p, { turn: L1.by, phase: 'play' }) : p,
        'tvmanc',
        'Most seeds in your store wins',
        null,
        s => M.cnt[s === a ? 6 : 13],
        msg,
      ),
      w = el.querySelector('.mcside');
    if (w && w.drawnHtml !== h) {
      w.drawnHtml = h;
      w.innerHTML = h;
    }
    void show;
    const t = moving ? L1.by : p.phase === 'play' ? p.turn : null;
    el.querySelectorAll('.mclab').forEach(x => x.classList.toggle('on', x.dataset.s === t));
    const base = p.turn === z ? 7 : 0;
    el.querySelectorAll('.mc i').forEach(x => {
      const i = +x.dataset.i;
      x.classList.toggle('can', !moving && p.phase === 'play' && i >= base && i < base + 6 && p.b[i] > 0);
    });
  }
  // on one phone the sign stands on the store, so every pit stays in sight
  const storeAt = (el, p) => {
    const b = el.querySelector('.dubd').getBoundingClientRect(),
      r = el.querySelector(`.mc i[data-i="${p.P.indexOf(p.last.by) ? 13 : 6}"]`).getBoundingClientRect();
    return b.height ? (r.top + r.height / 2 - b.top) / b.height : 0.5;
  };
  function finish(el, S, p, M) {
    M.busy = 0;
    if (p.phase === 'play' && p.last && p.last.again && p.k === M.k + 1)
      callOut(
        el,
        'Go again!',
        playerColor(S, p.last.by),
        L.onePhone ? storeAt(el, p) : 0.05,
        0,
        null,
        L.onePhone ? 0.5 : 0.63,
      );
    const ok = p.b.every((v, i) => M.pit[i].length === v);
    if (!ok) build(M, p.b);
    M.b = p.b.slice();
    M.k = p.k;
    sideUp(el, S, p, M);
    const q = M.q;
    M.q = null;
    if (q && q.p.k !== M.k) step(el, q.S, q.p, M);
  }
  function step(el, S, p, M) {
    if (M.busy) {
      M.q = { S, p };
      return;
    }
    const L1 = p.last;
    if (p.k === M.k) {
      if (!M.busy) sideUp(el, S, p, M);
      return;
    }
    const sd = L1 ? p.P.indexOf(L1.by) : 0,
      src = L1 ? (sd ? 7 : 0) + L1.pit : -1;
    if (p.k !== M.k + 1 || !L1 || !M.pit[src] || M.pit[src].length !== L1.n) {
      build(M, p.b);
      M.k = p.k;
      M.b = p.b.slice();
      sideUp(el, S, p, M);
      return;
    } // missed a move: show it as it is
    M.busy = 1;
    const hand = M.pit[src];
    M.pit[src] = [];
    const skip = sd ? 6 : 13,
      own = sd ? 13 : 6,
      pits = [...el.querySelectorAll('.mc i')],
      alive = () => el.mancalaView === M && M.root.isConnected;
    let i = src;
    const r0 = at(src);
    hand.forEach((e, k) => {
      e.classList.add('fly');
      e.style.transform = `translate(${r0.x + 20 + (k % 3) * 28}px,${r0.y + (src < 7 ? -10 : 30) + Math.floor(k / 3) * 14}px) scale(1.18)`;
    });
    M.num(src, 0);
    pits[src].classList.add('hit');
    setTimeout(() => pits[src].classList.remove('hit'), 500);
    sfx('pop');
    sideUp(el, S, p, M, 1);
    const total = hand.length;
    let lastI = src;
    hand.forEach((e, k) => {
      do {
        i = (i + 1) % 14;
      } while (i === skip);
      const d = i;
      lastI = d;
      setTimeout(
        () => {
          if (!alive()) return;
          M.pit[d].push(e);
          e.style.transform = spot(d, M.pit[d].length - 1);
          setTimeout(() => {
            if (!alive()) return;
            e.classList.remove('fly');
            M.num(d, M.pit[d].length);
            sfx(d === own ? 'coin' : 'tok');
            if (k === total - 1) {
              pits[d].classList.add('hit');
              setTimeout(() => pits[d].classList.remove('hit'), 900);
            }
          }, 300);
        },
        330 + k * 190,
      );
    });
    let t = 330 + total * 190 + 260;
    const toStore = (from, st) => {
      const l = M.pit[from];
      M.pit[from] = [];
      l.forEach((e, k) => {
        e.classList.add('fly');
        M.pit[st].push(e);
        const n = M.pit[st].length - 1;
        setTimeout(() => {
          e.style.transform = spot(st, n);
          setTimeout(() => e.classList.remove('fly'), 340);
        }, k * 45);
      });
      M.num(from, 0);
      setTimeout(() => alive() && M.num(st, M.pit[st].length), 330);
    };
    if (L1.cap) {
      setTimeout(() => {
        if (!alive()) return;
        pits[12 - lastI] && pits[12 - lastI].classList.add('hit');
        setTimeout(() => pits[12 - lastI] && pits[12 - lastI].classList.remove('hit'), 900);
        toStore(lastI, own);
        toStore(12 - lastI, own);
        sfx('score');
        callOut(el, `Captured ${L1.cap}!`, playerColor(S, L1.by), L.onePhone ? 0.5 : 0.09, 0); // above the board, the counts stay readable
        const r = at(own);
        setTimeout(
          () =>
            alive() &&
            bits(
              el.querySelector('.mc'),
              r.x + r.w / 2,
              r.y + 200,
              26,
              [playerColor(S, L1.by), '#fff', '#FFC1DA'],
              260,
            ),
          330,
        );
      }, t + 120);
      t += 760;
    }
    if (p.phase !== 'play') {
      setTimeout(() => {
        if (!alive()) return;
        for (let j = 0; j < 6; j++) {
          toStore(j, 6);
          toStore(7 + j, 13);
        }
      }, t + 100);
      t += 900;
    }
    setTimeout(() => {
      if (alive()) {
        const S2 = L.state;
        finish(el, S2 && S2.pub && S2.pub.gid === p.gid ? S2 : S, p, M);
      }
    }, t);
  }
  return {
    tv(el, S, p) {
      let M = el.mancalaView;
      if (!M || M.gid !== p.gid || !el.contains(M.root)) {
        el.drawnPage = null;
        el.drawnHtml = null;
        M = make(el, S, p);
      }
      step(el, S, p, M);
    },
  };
})();
// the disc a player bought in the shop
const discLook = seat => (window.GameItems && GameItems.disc ? GameItems.disc(seat) : '');

// Two-player games: shows where the player is aiming
// the disc waiting over the board follows the thumb on the phone
function hover(el, S, p, wait) {
  const disc = el.querySelector('.c4hov'),
    lit = el.querySelector('.c4lit');
  clearTimeout(el.hoverTimer);
  const show = () => {
    const now = L.state && L.state.key === 'tvc4' ? L.state.pub : p,
      on = now.phase === 'play' && !now.over,
      c = now.aim == null ? 3 : now.aim;
    for (const x of [disc, lit]) x.style.setProperty('--c', c);
    disc.style.setProperty('--pc', playerColor(S, now.turn));
    disc.firstElementChild.className = discLook(now.turn);
    disc.classList.toggle('on', on);
    lit.classList.toggle('on', on && now.aim != null);
  };
  if (wait) el.hoverUntil = Date.now() + wait;
  const left = (el.hoverUntil || 0) - Date.now();
  if (left > 0) el.hoverTimer = setTimeout(show, left);
  else show();
}
// three wins take the match
const pips = (p, s) =>
  `<span class="ttpips">${[0, 1, 2].map(i => `<u class="${p.wins[s] > i ? 'on' : ''}"></u>`).join('')}</span>`;

// Two-player games: the board of every game
const TV = {
  tvc4(el, S, p) {
    const win = new Set(p.line || []),
      lr = p.last == null ? 0 : Math.floor(p.last / 7),
      dt = (0.42 + lr * 0.07).toFixed(2);
    let go = 0;
    onMove(el, p, () => {
      go = 1;
      sfx('clack', dt * 620);
      sfx('tok', dt * 880);
      if (p.win && p.win !== 'tie') sfx('strike', 750);
    });
    const cells = p.b
      .map(
        (s, i) =>
          `<i>${s ? `<b class="${i === p.last && !win.has(i) ? 'new' : ''} ${win.has(i) ? 'win' : ''} ${discLook(s)}" style="--pc:${playerColor(S, s)};--r:${Math.floor(i / 7)};--dt:${dt}s"></b>${i === p.last && !p.win ? '<em></em>' : ''}` : ''}</i>`,
      )
      .join('');
    wrap(
      el,
      `<div class="dubd"><div class="c4 ${win.size ? 'won' : ''}"><div class="c4d">${cells}</div><div class="c4f"></div><div class="c4lit"></div><div class="c4r"></div><div class="c4hov"><b></b></div></div></div>${side(S, p, 'tvc4', 'Four in a row wins', () => '', null, p.phase === 'play' ? turnMsg(S, p) + '<br><small style="font-size:32px;opacity:.8">Pick a column on your phone</small>' : wonMsg(S, p, 'connects four!'))}`,
    );
    hover(el, S, p, go ? +dt * 1000 + 150 : 0);
    if (go && win.size)
      callOut(
        el,
        'Four in a row!',
        playerColor(S, p.win),
        0.06,
        +dt * 1000 + 100,
        [...el.querySelectorAll('.c4d>i')].filter((e, i) => win.has(i)),
      );
  },
  tvttt(el, S, p) {
    const win = new Set(p.line || []);
    let go = 0;
    onMove(el, p, () => {
      go = 1;
      if (p.last != null) sfx('tap');
      if (p.res && p.res !== 'tie') sfx('score', 450);
    });
    if (go && p.res === 'tie') callOut(el, "It's a tie!", '#C2337A', 0.5, 420);
    const cells = p.b
      .map(
        (s, i) =>
          `<i class="${win.has(i) ? 'win' : ''}" style="--pc:${s ? playerColor(S, s) : '#000'}">${s ? xo(p.mark[s], i === p.last) : ''}</i>`,
      )
      .join('');
    const msg =
      p.phase === 'won'
        ? wonMsg(S, p, 'won!')
        : p.res
          ? p.res === 'tie'
            ? 'A tie this game'
            : `${playerName(S, p.res)} won game ${p.g}`
          : turnMsg(S, p);
    wrap(
      el,
      `<div class="dubd"><div class="t3 ${win.size ? 'won' : ''}">${cells}</div></div>${side(
        S,
        p,
        'tvttt',
        `Game ${p.g} · first to 3 wins`,
        s =>
          `<svg viewBox="0 0 100 100" width="44" height="44" style="color:#fff">${xo(p.mark[s])
            .replace(/^<svg[^>]*>|<\/svg>$/g, '')
            .replace(/class="o[^"]*"/g, 'style="display:none"')
            .replace(/class="c[^"]*"/g, 'style="fill:none;stroke:#fff;stroke-width:19;stroke-linecap:round"')}</svg>`,
        s => pips(p, s),
        msg,
      )}`,
    );
    if (go && win.size && p.res)
      callOut(
        el,
        p.phase === 'won' ? 'Won!' : 'Three in a row!',
        playerColor(S, p.res),
        p.line[0] > 2 || p.line[2] > 2 ? 0.17 : 0.5,
        520,
        [...el.querySelectorAll('.t3>i')].filter((e, i) => win.has(i)),
      );
  },
  tvuttt(el, S, p) {
    const win = new Set(p.line || []),
      psw = el.switchesBefore && el.switchesBefore.g === p.gid ? el.switchesBefore.sw : p.sw;
    const tc = p.turn ? playerColor(S, p.turn) : '#FFB21A';
    let moved = false;
    onMove(el, p, () => {
      moved = true;
      sfx('tap');
      if (p.sw.some((w, b) => w && !psw[b] && w !== 'tie')) sfx('score', 300);
    });
    const boards = Array.from({ length: 9 }, (_, b) => {
      const w = p.sw[b],
        nx = p.phase === 'play' && !w && (p.nb == null || p.nb === b);
      return `<div class="ub ${nx ? 'nx' : p.phase === 'play' && !w ? 'off' : ''} ${w ? 'done' : ''} ${w && !psw[b] ? 'just' : ''} ${win.has(b) ? 'win' : ''}" style="--tc:${tc}">${Array.from(
        { length: 9 },
        (_, c) => {
          const s = p.b[b * 9 + c],
            nw = b * 9 + c === p.last;
          return `<i class="${nw ? 'new' : ''}" style="--pc:${s ? playerColor(S, s) : '#000'}">${s ? xo(p.mark[s], nw && moved) : ''}</i>`;
        },
      ).join(
        '',
      )}${w && w !== 'tie' ? `<div class="big" style="--pc:${playerColor(S, w)}">${xo(p.mark[w])}</div>` : w === 'tie' ? '<div class="big" style="--pc:#8C8C9E">–</div>' : ''}${p.phase === 'play' && p.nb === b && !w ? `<div class="uthere" style="--pc:${tc}">${L.av(p.turn)}<b>Here!</b></div>` : ''}</div>`;
    }).join('');
    wrap(
      el,
      `<div class="dubd"><div class="nine-boards" style="--tc:${tc}">${boards}<span class="usend"></span></div></div>${side(
        S,
        p,
        'tvuttt',
        'Win three boards in a row',
        s =>
          `<svg viewBox="0 0 100 100" width="44" height="44">${xo(p.mark[s])
            .replace(/^<svg[^>]*>|<\/svg>$/g, '')
            .replace(/class="o[^"]*"/g, 'style="display:none"')
            .replace(/class="c[^"]*"/g, 'style="fill:none;stroke:#fff;stroke-width:19;stroke-linecap:round"')}</svg>`,
        s => p.scores[s],
        p.phase === 'play'
          ? turnMsg(S, p) +
              `<br><small style="font-size:32px;opacity:.8">${p.nb == null ? 'Play on any open board' : 'Play on the glowing board'}</small>`
          : wonMsg(S, p, 'won!'),
      )}`,
    );
    el.switchesBefore = { g: p.gid, sw: p.sw.slice() };
    // the square you played flies out and becomes the next board, so the rule explains itself
    if (moved && p.nb != null && p.phase === 'play' && p.last != null) {
      const u = el.querySelector('.nine-boards'),
        fly = u && u.querySelector('.usend'),
        ubs = u && u.querySelectorAll('.ub');
      if (fly && ubs) {
        const a = ubs[Math.floor(p.last / 9)],
          c = a.querySelectorAll('i')[p.last % 9],
          d = ubs[p.nb];
        const x0 = a.offsetLeft + a.clientLeft + c.offsetLeft,
          y0 = a.offsetTop + a.clientTop + c.offsetTop;
        // a small filled square flies over and opens up on the next board only when it gets there
        const mx = d.offsetLeft + d.offsetWidth / 2 - 44,
          my = d.offsetTop + d.offsetHeight / 2 - 44,
          T = (x, y) => `translate(${x}px,${y}px)`,
          sm = { width: '88px', height: '88px', background: 'color-mix(in srgb,var(--tc) 45%,transparent)' };
        fly.animate(
          [
            { opacity: 1, transform: T(x0, y0), ...sm },
            { opacity: 1, transform: T(x0, y0), ...sm, offset: 0.25 },
            { opacity: 1, transform: T(mx, my), ...sm, offset: 0.7 },
            {
              opacity: 0,
              transform: T(d.offsetLeft, d.offsetTop),
              width: d.offsetWidth + 'px',
              height: d.offsetHeight + 'px',
              background: 'transparent',
            },
          ],
          { duration: 950, easing: 'ease-in-out' },
        );
      }
    }
  },
  tvrps(el, S, p) {
    wrap(
      el,
      `<div class="rps"><div class="rpt-half a"></div><div class="rpt-half b"></div><div class="rpt-seam"></div>${[
        'a',
        'b',
      ]
        .map(
          k =>
            `<div class="rpt-who ${k}"></div><div class="rpt-plate ${k}"><div class="rpt-slot">Picking…</div><div class="rpt-hand"></div><div class="rpt-lid">${LID_PICTURE}</div><div class="rpt-tag">Ready!</div></div>`,
        )
        .join(
          '',
        )}<div class="rpt-clock"></div><div class="rpt-word"></div><div class="rpt-say"></div></div><div class="rpt-top"><div class="duttl">Rock Paper Scissors</div></div>`,
    );
    table(el.querySelector('.rps'), S, p);
  },
  tvmanc(el, S, p) {
    MC.tv(el, S, p);
  },
};

// Two-player games: puts a game on the TV
/*
 * The big screen's table. The page is built once and then only moved, so nothing starts over when
 * a player picks: a lid lands on a plate when its player is ready, three beats, both lids fly off,
 * and the winner crosses the table and really crushes, covers or cuts.
 */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const BEAT = 460;
function table(t, S, p) {
  const T = t.handsShown || (t.handsShown = { round: '', timers: [], done: '' }),
    round = p.gid + ':' + p.rd,
    $ = q => t.querySelector(q),
    side = s => (s === p.P[0] ? 'a' : 'b'),
    plate = s => $('.rpt-plate.' + side(s)),
    later = (ms, f) =>
      T.timers.push(
        setTimeout(() => {
          if (!t.isConnected || T.round !== round) return;
          f();
        }, ms),
      );
  t.style.setProperty('--pa', playerColor(S, p.P[0]));
  t.style.setProperty('--pb', playerColor(S, p.P[1]));
  if (T.round !== round) {
    T.timers.forEach(clearTimeout);
    T.timers = [];
    T.round = round;
    T.fresh = !p.show;
    T.shown = false;
    for (const s of p.P) {
      const e = plate(s);
      e.className = 'rpt-plate wait ' + side(s);
      e.style.zIndex = '';
      for (const q of ['.rpt-hand', '.rpt-lid'])
        e.querySelector(q)
          .getAnimations()
          .forEach(a => a.cancel());
      e.querySelector('.rpt-hand').innerHTML = '';
    }
    say(`Round ${p.rd}: pick on your phone`);
  }
  function say(html, won) {
    const h = `<span class="${won ? 'won' : ''}">${html}</span>`;
    if (T.said !== h) $('.rpt-say').innerHTML = T.said = h;
  }
  function scores() {
    for (const s of p.P) {
      const box = $('.rpt-who.' + side(s)),
        won = p.wins[s] - (p.show && p.show.w === s && T.done !== round ? 1 : 0),
        key = playerName(S, s) + won;
      if (box.drawnKey === key) continue;
      const grew = box.drawnKey && won > box.wonShown;
      box.drawnKey = key;
      box.wonShown = won;
      box.innerHTML = `${L.av(s)}<div><b>${playerName(S, s)}</b><p>${[0, 1, 2].map(i => `<i class="${i < won ? 'on' : ''}${grew && i === won - 1 ? ' new' : ''}"></i>`).join('')}</p></div>`;
    }
  }
  scores();
  clearInterval(T.clock);
  const clock = $('.rpt-clock'),
    tick = () => {
      const left = Math.max(0, (p.dl - L.now()) / 1000);
      clock.style.setProperty('--left', Math.min(1, left / 20));
      clock.classList.toggle('hot', left < 6);
      const n = String(Math.min(20, Math.ceil(left)));
      if (clock.textContent !== n) {
        clock.textContent = n;
        if (left > 0 && left < 5 && T.last !== round + n) {
          T.last = round + n;
          sfx('tick');
        }
      }
      if (!t.isConnected) clearInterval(T.clock);
    };
  clock.style.visibility = p.show || p.P.every(s => p.locked[s]) ? 'hidden' : 'visible';
  if (!p.show) {
    tick();
    T.clock = setInterval(tick, 200);
    for (const s of p.P) {
      const e = plate(s);
      if (!p.locked[s] || e.classList.contains('ready')) continue;
      e.classList.remove('wait');
      e.classList.add('ready');
      animate(
        e.querySelector('.rpt-lid'),
        [
          { transform: 'translateY(-900px) rotate(-14deg)' },
          { transform: 'none', offset: 0.62 },
          { transform: 'translateY(-26px)', offset: 0.78 },
          { transform: 'none' },
        ],
        { duration: calm ? 1 : 520, easing: 'ease-in', fill: 'none' },
      );
      setTimeout(() => sfx('tok'), 320);
    }
    return;
  }
  if (T.shown) return;
  T.shown = true;
  const show = p.show,
    other = s => p.P.find(x => x !== s),
    hands = () => {
      for (const s of p.P) {
        plate(s).querySelector('.rpt-hand').innerHTML = RPSI[show[s]];
        plate(s).classList.remove('wait', 'ready');
        plate(s).classList.add('open');
      }
    },
    verdict = () => {
      T.done = round;
      const w = show.w;
      say(
        w
          ? `${playerName(S, w)} won round ${p.rd}!<small>${WHY_IT_WINS[show[w] + show[other(w)]]}</small>`
          : 'Same pick! Go again',
        w,
      );
      scores();
    };
  if (!T.fresh) {
    hands();
    return verdict();
  }
  say('Here it comes…');
  const word = (text, last) => {
    const e = $('.rpt-word');
    e.textContent = text;
    e.classList.toggle('shoot', !!last);
    animate(
      e,
      [
        { opacity: 0, transform: 'scale(.35)' },
        { opacity: 1, transform: 'scale(1.12)', offset: 0.18 },
        { opacity: 1, transform: 'none', offset: 0.3 },
        { opacity: 1, transform: 'none', offset: 0.82 },
        { opacity: 0, transform: 'scale(1.04)' },
      ],
      { duration: last ? 620 : 440, easing: 'ease-out' },
    );
  };
  for (const s of p.P) {
    plate(s).classList.remove('wait', 'ready');
    plate(s).classList.add('lift');
  }
  ['Rock', 'Paper', 'Scissors'].forEach((w, i) =>
    later(i * BEAT, () => {
      word(w);
      sfx('tok');
      if (!calm)
        for (const s of p.P)
          animate(
            plate(s).querySelector('.rpt-lid'),
            [
              { transform: 'none' },
              { transform: `translateY(-58px) rotate(${side(s) === 'a' ? -5 : 5}deg)`, offset: 0.35 },
              { transform: 'none' },
            ],
            { duration: 400, easing: 'ease-in-out' },
          );
    }),
  );
  later(3 * BEAT, () => {
    word('Shoot!', true);
    say(`${HAND_NAMES[show[p.P[0]]]} against ${HAND_NAMES[show[p.P[1]]].toLowerCase()}`);
    sfx('pop');
    hands();
    for (const s of p.P) {
      const e = plate(s),
        out = side(s) === 'a' ? -1 : 1;
      animate(
        e.querySelector('.rpt-hand'),
        [{ transform: 'scale(.6)' }, { transform: 'scale(1.12)', offset: 0.6 }, { transform: 'none' }],
        { duration: 380, fill: 'none' },
      );
      const off = animate(
        e.querySelector('.rpt-lid'),
        [{ transform: 'none' }, { transform: `translate(${out * 700}px,-1000px) rotate(${out * 130}deg)` }],
        { duration: calm ? 1 : 560, easing: 'cubic-bezier(.3,.1,.6,1)' },
      );
      if (off) off.onfinish = () => e.classList.remove('lift');
      else e.classList.remove('lift');
    }
  });
  if (!calm) later(3 * BEAT + 620, () => clash(t, show, plate, side, other, later));
  later(3 * BEAT + 1400, () => {
    verdict();
    sfx(show.w ? 'score' : 'tok');
    if (show.w)
      bits(
        t,
        plate(show.w).offsetLeft + plate(show.w).offsetWidth / 2,
        470,
        34,
        ['#F2559A', '#fff', '#7CC8FF', '#FFC1DA', '#8EE28E'],
        520,
      );
  });
}

// Two-player games: Rock Paper Scissors: the big reveal
function bits(t, x, y, n, colours, far) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'),
      a = Math.random() * 6.283,
      d = far * (0.4 + Math.random() * 0.8),
      z = 16 + Math.random() * 20,
      dx = Math.cos(a) * d,
      dy = Math.sin(a) * d;
    e.className = 'rpt-bit';
    e.style.cssText = `left:${x}px;top:${y}px;width:${z}px;height:${z * (i % 2 ? 1 : 0.55)}px;border-radius:${i % 3 ? 6 : 50}px;background:${colours[i % colours.length]}`;
    t.appendChild(e);
    animate(
      e,
      [
        { transform: 'none', opacity: 1 },
        {
          transform: `translate(${dx}px,${dy - 40}px) rotate(${a * 200}deg)`,
          opacity: 1,
          offset: 0.6,
          easing: 'ease-in',
        },
        { transform: `translate(${dx * 1.15}px,${dy + 200}px) rotate(${a * 320}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.1,.7,.3,1)' },
    );
    setTimeout(() => e.remove(), 1500);
  }
}
function clash(t, show, plate, side, other, later) {
  const hand = s => plate(s).querySelector('.rpt-hand'),
    w = show.w,
    // the middle of a plate, and how far apart the two are: one phone has a narrower table than the TV
    middle = s => plate(s).offsetLeft + plate(s).offsetWidth / 2,
    seats = Object.keys(show).filter(k => k !== 'w'),
    apart = Math.abs(middle(seats[0]) - middle(seats[1]));
  if (!w) {
    for (const s of seats)
      animate(
        hand(s),
        [
          { transform: 'none' },
          { transform: `translateX(${(side(s) === 'a' ? 1 : -1) * apart * 0.27}px)`, offset: 0.4 },
          { transform: 'none' },
        ],
        { duration: 560, easing: 'ease-in-out' },
      );
    later(210, () => {
      sfx('tok');
      bits(t, t.offsetWidth / 2, 530, 12, ['#fff', '#FFC1DA'], 260);
    });
    return;
  }
  const l = other(w),
    dir = side(w) === 'a' ? 1 : -1,
    dx = dir * apart,
    x = middle(l),
    W = hand(w),
    Z = hand(l),
    split = (left, right, turn, move) => {
      const h = Z.innerHTML;
      Z.innerHTML = `<div class="half" style="clip-path:polygon(${left})">${h}</div><div class="half" style="clip-path:polygon(${right})">${h}</div>`;
      [...Z.children].forEach((e, i) =>
        animate(
          e,
          [
            { transform: 'none' },
            { transform: `translate(${(i ? 1 : -1) * move}%,14%) rotate(${(i ? 1 : -1) * turn}deg) scale(.84)` },
          ],
          { duration: 460, easing: 'cubic-bezier(.1,.8,.3,1)' },
        ),
      );
    };
  plate(w).style.zIndex = 5;
  if (show[w] === 'r') {
    animate(
      W,
      [
        { transform: 'none' },
        { transform: `translate(${-dx * 0.08}px,-70px) scale(1.16)`, offset: 0.3, easing: 'cubic-bezier(.6,0,1,.6)' },
        { transform: `translate(${dx * 0.96}px,0) scale(1.1) rotate(${dir * 22}deg)`, offset: 0.52 },
        { transform: `translate(${dx * 0.78}px,-60px) scale(1.04) rotate(${dir * 8}deg)`, offset: 0.7 },
        { transform: `translate(${dx * 0.82}px,0) scale(1.04) rotate(${dir * 12}deg)` },
      ],
      { duration: 900 },
    );
    later(460, () => {
      sfx('thunk');
      bits(t, x, 520, 26, ['#FF7DB0', '#C9CEDB', '#fff', '#8E93A8'], 460);
      animate(
        t,
        [
          { translate: '0 0' },
          { translate: '18px -14px' },
          { translate: '-16px 12px' },
          { translate: '8px -6px' },
          { translate: '0 0' },
        ],
        { duration: 300, fill: 'none' },
      );
      split('0 0,52% 0,46% 100%,0 100%', '52% 0,100% 0,100% 100%,46% 100%', 40, 32);
    });
  } else if (show[w] === 'p') {
    animate(
      W,
      [
        { transform: 'none' },
        {
          transform: `translate(${dx * 0.6}px,-150px) scale(1.3) rotate(${dir * -16}deg)`,
          offset: 0.45,
          easing: 'ease-in',
        },
        { transform: `translate(${dx}px,0) scale(1.2,1) rotate(${dir * 5}deg)`, offset: 0.75 },
        { transform: `translate(${dx}px,0) scale(1.14,1.06)` },
      ],
      { duration: 900, easing: 'ease-in-out' },
    );
    animate(Z, [{ transform: 'none' }, { transform: 'scale(.74)' }], { duration: 300, delay: 600 });
    later(640, () => {
      sfx('swish');
      bits(t, x, 520, 16, ['#fff', '#FFC1DA', '#DCE6FF'], 400);
    });
  } else {
    animate(
      W,
      [
        { transform: 'none' },
        { transform: `translate(${dx * 0.55}px,-40px) rotate(${dir * -14}deg)`, offset: 0.3 },
        { transform: `translate(${dx * 0.64}px,0) rotate(${dir * 14}deg)`, offset: 0.45 },
        { transform: `translate(${dx * 0.8}px,-20px) rotate(${dir * -12}deg)`, offset: 0.6 },
        { transform: `translate(${dx * 0.95}px,0) rotate(${dir * 6}deg)`, offset: 0.8 },
        { transform: `translate(${dx * 0.72}px,0)` },
      ],
      { duration: 950, easing: 'ease-in-out' },
    );
    [250, 420, 570].forEach(ms => later(ms, () => sfx('tick')));
    later(600, () => {
      sfx('swish');
      bits(t, x, 520, 18, ['#fff', '#F4F0E6', '#FFC1DA'], 400);
      split(
        '0 0,54% 0,48% 25%,55% 50%,47% 75%,52% 100%,0 100%',
        '54% 0,100% 0,100% 100%,52% 100%,47% 75%,55% 50%,48% 25%',
        17,
        26,
      );
    });
  }
}

// Two-player games: the phone's page of every game
// the three hands stay on the page the whole round, yours lit once you picked
const rpsRow = (p, me) => {
    const mine = p.locked[me] || !!p.show,
      k0 = p.show ? p.show[me] : p.locked[me] && RPK.id === p.gid + ':' + p.rd ? RPK.v : '';
    return `<div class="rpsp ${k0 ? 'lk' : ''}">${[
      ['r', RPSI.r, 'Rock'],
      ['p', RPSI.p, 'Paper'],
      ['s', RPSI.s, 'Scissors'],
    ]
      .map(
        ([k, e, t]) =>
          `<button class="${k === k0 ? 'on' : ''}" data-a="du" data-v='{"a":"pick","v":"${k}"}' ${mine ? 'disabled' : ''}>${e}<span>${t}</span></button>`,
      )
      .join('')}</div>`;
  },
  RPK = { id: '', v: '' };
// when the big screen has shown who won: the phones say it only then
const told = p => (p.at || 0) + 900;
// slide a thumb over the board: your disc follows it, here and on the big screen; let go to drop
const AIM = { board: null, c: null, sent: null };
function aimAt(c) {
  const box = AIM.board && AIM.board.closest('.duph'),
    p = L.state && L.state.pub;
  AIM.c = c;
  if (!box || !p || !p.b) return;
  const disc = box.querySelector('.c4c em');
  disc.classList.toggle('on', c != null);
  if (c != null) disc.style.setProperty('--c', c);
  let low = -1;
  if (c != null) for (let row = 5; row >= 0 && low < 0; row--) if (!p.b[row * 7 + c]) low = row * 7 + c;
  [...AIM.board.children].forEach((cell, i) => {
    cell.classList.toggle('aim', c != null && i % 7 === c && !p.b[i]);
    cell.classList.toggle('land', i === low);
  });
  if (c != null && c !== AIM.sent) {
    AIM.sent = c;
    L.g('aim', { c });
  }
}
const columnAt = x => {
  const r = AIM.board.getBoundingClientRect();
  return Math.max(0, Math.min(6, Math.floor(((x - r.left - 10) / (r.width - 20)) * 7)));
};
document.addEventListener('pointerdown', e => {
  const board = e.target.closest && e.target.closest('.duph .c4p.my');
  if (!board || !e.isPrimary) return;
  AIM.board = board;
  AIM.sent = null;
  aimAt(columnAt(e.clientX));
});
document.addEventListener('pointermove', e => {
  if (!AIM.board || !e.isPrimary) return;
  const c = columnAt(e.clientX);
  if (c !== AIM.c) {
    aimAt(c);
    L.buzz?.(5);
  }
});
const letGo = drop => e => {
  if (!AIM.board || !e.isPrimary) return;
  const c = AIM.c,
    r = AIM.board.getBoundingClientRect(),
    live = AIM.board.isConnected && e.clientY > r.top - 120 && e.clientY < r.bottom + 60;
  aimAt(null);
  AIM.board = null;
  if (!drop || !live) return;
  L.g('drop', { c });
  L.buzz?.(15);
};
document.addEventListener('pointerup', letGo(true));
document.addEventListener('pointercancel', letGo(false));
const PH = {
  tvc4(S, p, me, my) {
    const full = c => !!p.b[c],
      win = new Set(p.line || []);
    return `<div class="c4c">${Array.from({ length: 7 }, (_, c) => `<button aria-label="Column ${c + 1}" style="--pc:${playerColor(S, me)}" data-a="du" data-v='{"a":"drop","c":${c}}' ${!my || full(c) ? 'disabled' : ''}></button>`).join('')}<em class="${discLook(me)}" style="--c:3;--pc:${playerColor(S, me)}"></em></div><div class="c4p ${my ? 'my' : ''} ${win.size ? 'won' : ''}" style="--mc:${playerColor(S, me)}">${p.b
      .map(
        (s, i) =>
          `<i>${s ? `<b class="${i === p.last ? 'lst new' : ''} ${win.has(i) ? 'win' : ''} ${discLook(s)}" style="--pc:${playerColor(S, s)};--r:${Math.floor(i / 7)}"></b>` : ''}</i>`,
      )
      .join(
        '',
      )}</div>${my ? `<div class="hs" style="text-align:center">${L.onePhone ? 'Tap a column to drop your disc' : 'Slide to aim, let go to drop'}</div>` : ''}`;
  },
  // the same pink tray on the same picnic table as the big screen
  tvttt(S, p, me, my) {
    const line = p.line || [],
      note = p.res
        ? p.res === 'tie'
          ? 'A tie, nobody scores'
          : `${p.res === me ? 'You won' : playerName(S, p.res) + ' won'} game ${p.g}`
        : `Game ${p.g}, first to 3`;
    return `<div class="utnote"><span>You are</span><i style="color:${playerColor(S, me)}">${xo(p.mark[me])}</i><b>${note}</b></div><div class="tttray ${my ? 'yours' : ''} ${line.length ? 'done' : ''}">${p.b.map((s, i) => `<button aria-label="Square ${i + 1}" class="${line.includes(i) ? 'win' : ''}" style="--pc:${s ? playerColor(S, s) : '#000'};color:${s ? playerColor(S, s) : '#000'}" data-a="du" data-v='{"a":"mark","i":${i}}' ${!my || s || p.pause ? 'disabled' : ''}>${s ? xo(p.mark[s]) : ''}</button>`).join('')}</div><div class="ttpicnic" aria-hidden="true"></div>`;
  },
  /*
   * Super Tic Tac Toe: the pink candy board of the big screen. Sent to one board, that board
   * opens up big enough to tap, with the whole table small under it.
   */
  tvuttt(S, p, me, my) {
    const zoomed = my && p.nb != null && !document.documentElement.classList.contains('once'),
      tc = p.turn ? playerColor(S, p.turn) : '#F2559A';
    const board = mini =>
      `<div class="uttray ${mini ? 'mini' : ''}" style="--tc:${tc}">${Array.from({ length: 9 }, (_, b) => {
        const w = p.sw[b],
          open = p.phase === 'play' && !w && (p.nb == null || p.nb === b);
        return `<div class="ub ${open ? 'nx' : p.phase === 'play' && !w ? 'off' : ''}">${Array.from(
          { length: 9 },
          (_, c) => {
            const i = b * 9 + c,
              s = p.b[i],
              ok = !mini && my && open && !s;
            return `<button class="${i === p.last ? 'last' : ''}" style="color:${s ? playerColor(S, s) : '#000'}" ${ok ? `data-a="du" data-v='{"a":"mark","i":${i}}'` : 'disabled'}>${s ? xo(p.mark[s]) : ''}</button>`;
          },
        ).join(
          '',
        )}${w ? `<div class="big" style="--bc:${w === 'tie' ? '#8C8C9E' : playerColor(S, w)}">${w === 'tie' ? '' : xo(p.mark[w])}</div>` : ''}</div>`;
      }).join('')}</div>`;
    const zoom = zoomed
      ? `<div class="uttray zoom" style="--tc:${tc}">${Array.from({ length: 9 }, (_, c) => {
          const i = p.nb * 9 + c,
            s = p.b[i];
          return `<button style="color:${s ? playerColor(S, s) : '#000'}" ${s ? 'disabled' : `data-a="du" data-v='{"a":"mark","i":${i}}'`}>${s ? xo(p.mark[s]) : ''}</button>`;
        }).join('')}</div>`
      : '';
    const place = p.nb == null ? '' : BOARD_NAMES[p.nb],
      who = my ? 'Play' : `${playerName(S, p.turn)} plays`,
      note =
        p.phase !== 'play'
          ? 'Three boards in a row wins'
          : p.nb == null
            ? `${who} on any open board`
            : `${who} on the ${place} board`;
    return `<div class="utnote"><span>You are</span><i style="color:${playerColor(S, me)}">${xo(p.mark[me])}</i><b>${note}</b></div>${zoom}${board(zoomed)}`;
  },
  tvrps(S, p, me) {
    if (p.show && told(p) > L.now()) {
      clearTimeout(PH.redrawTimer);
      PH.redrawTimer = setTimeout(
        () => {
          const S2 = L.state,
            el = document.querySelector('.duph');
          if (S2 && S2.key === 'tvrps' && el) {
            const h = el.parentNode;
            h.drawnPage = null;
            GameViews.tvrps.ph(h, S2);
          }
        },
        Math.max(60, told(p) - L.now() + 40),
      );
      return rpsRow(p, me);
    }
    if (p.show) return rpsRow(p, me);
    return rpsRow(p, me);
  },
  tvmanc(S, p, me, my) {
    const side = p.P.indexOf(me),
      b = p.b,
      base = side ? 7 : 0,
      oppBase = side ? 0 : 7,
      myStore = side ? 13 : 6,
      oStore = side ? 6 : 13;
    const op = p.P[1 - side],
      SC = ['#4FC3FF', '#FF6FA5', '#FFC93C', '#5EDB8A', '#B58CFF', '#FF8A5C'];
    const sd = (n, i) =>
      `<span class="sd">${Array.from({ length: Math.min(n, 12) }, (_, k) => {
        const row = k >> 1,
          x = (k % 2 ? 7 : -7) + Math.sin(k * 7 + i) * 1.4;
        return `<u style="left:calc(50% + ${(x - 9).toFixed(1)}px);bottom:${(row * 15 + (k % 2) * 5).toFixed(1)}px;--sc:${SC[(k + i) % 6]}"></u>`;
      }).join('')}</span>`;
    return `<div class="mcb"><div class="st" style="--pc:${playerColor(S, op)}">${b[oStore]}<small style="line-height:1.05;text-align:center">${playerName(S, op)}</small></div><div class="mcm"><div class="mcrow" style="--pc:${playerColor(S, op)}">${[5, 4, 3, 2, 1, 0].map(k => `<i>${sd(b[oppBase + k], k)}${b[oppBase + k]}</i>`).join('')}</div><div class="mcarr">Your seeds go this way ▶</div><div class="mcp">${[
      0, 1, 2, 3, 4, 5,
    ]
      .map(k => {
        const n = b[base + k],
          ok = my && n;
        return `<button class="${ok ? 'can' : ''} ${ok && n % 13 === 6 - k ? 'again' : ''}" style="--pc:${playerColor(S, me)}" ${ok ? `data-a="du" data-v='{"a":"sow","i":${k}}'` : 'disabled'}>${sd(n, k)}${n}</button>`;
      })
      .join(
        '',
      )}</div></div><div class="st" style="--pc:${playerColor(S, me)}">${b[myStore]}<small>You</small></div></div><div class="hs" style="text-align:center">${my ? 'Tap a pit in your color to drop its seeds. End in your store to go again.' : 'Watch the seeds on the TV'}</div>`;
  },
};

// Two-player games: Rock Paper Scissors on the TV: when it runs
// both players at a glance on the phone: face, name, disc or mark, score
const two = (S, p, key, me) =>
  `<div class="dutwo">${[me, p.P.find(x => x !== me)]
    .map(s => {
      const i = p.P.indexOf(s),
        v =
          key === 'tvc4'
            ? '<u></u>'
            : key === 'tvttt'
              ? pips(p, s)
              : key === 'tvuttt'
                ? p.scores[s]
                : key === 'tvrps'
                  ? p.wins[s] - (p.show && p.show.w === s && told(p) > L.now() ? 1 : 0)
                  : p.b[i ? 13 : 6];
      return `<div class="${key !== 'tvrps' && p.phase === 'play' && p.turn === s ? 'on' : ''}" style="--pc:${playerColor(S, s)}">${L.av(s)}<b>${s === me ? 'You' : playerName(S, s)}</b><em>${v}</em></div>`;
    })
    .join('')}</div>`;
/*
 * Rock Paper Scissors on one phone held upright: the whole screen is the table. Your pick sits on
 * your plate, theirs waits under a lid, three beats, the lid flies off and the winner really
 * crushes, covers or cuts. Rules untouched, no characters on the table.
 */
const RX = { el: null, iv: 0, id: '', run: '', done: '', tm: [], v: '' };
const canDuel = S => {
  try {
    const p = S.pub,
      o = p.P.find(x => x !== L.seat);
    return (
      !window.plainTables &&
      S.key === 'tvrps' &&
      !!window.TV3D_CFG &&
      !/\/tv/.test(location.pathname) &&
      innerHeight > innerWidth * 1.15 &&
      !!((S.seats || {})[o] || {}).bot &&
      (p.over ? !!RX.el && Date.now() - p.over.at < 1700 : p.phase === 'play')
    );
  } catch (_) {
    return false;
  }
};
const LESS_MOTION = matchMedia('(prefers-reduced-motion:reduce)').matches;
const WHY_IT_WINS = { rs: 'Rock crushes scissors', pr: 'Paper covers rock', sp: 'Scissors cut paper' },
  HAND_NAMES = { r: 'Rock', p: 'Paper', s: 'Scissors' };
const LID_PICTURE = `<svg viewBox="0 0 200 150"><defs><linearGradient id="rpqg" x1="0" x2="1"><stop offset="0" stop-color="#AEB5CB"/><stop offset=".3" stop-color="#FFFFFF"/><stop offset=".62" stop-color="#CDD3E4"/><stop offset="1" stop-color="#8F97B3"/></linearGradient></defs><circle cx="100" cy="16" r="12" fill="url(#rpqg)" stroke="#7D85A3" stroke-width="3"/><path d="M14 132C14 66 52 26 100 26s86 40 86 106z" fill="url(#rpqg)" stroke="#7D85A3" stroke-width="4"/><path d="M40 104c3-28 16-46 34-55" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/><rect x="4" y="128" width="192" height="17" rx="8.5" fill="url(#rpqg)" stroke="#7D85A3" stroke-width="4"/><text x="104" y="104" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="56" fill="#6E7694">?</text></svg>`;
const animate = (e, k, o) => {
  try {
    return e.animate(k, Object.assign({ fill: 'both' }, o));
  } catch (_) {
    return null;
  }
};
const duelTimer = (ms, f) =>
  RX.tm.push(
    setTimeout(() => {
      if (RX.el)
        try {
          f();
        } catch (e) {
          console.error('rpx', e);
        }
    }, ms),
  );
function closeDuel() {
  if (!RX.el) return;
  document.documentElement.classList.remove('hyxon', 'rpqon');
  clearInterval(RX.iv);
  RX.tm.forEach(clearTimeout);
  RX.tm = [];
  attempt(() => RX.el.remove());
  RX.el = null;
  RX.id = RX.run = RX.done = '';
}

// Two-player games: Rock Paper Scissors on the TV: words and flying bits
const duelPart = q => RX.el.querySelector(q);
function bigWord(t, w, ms) {
  const b = duelPart('.rpqbig');
  b.textContent = t;
  b.classList.toggle('w', !!w);
  animate(
    b,
    [
      { opacity: 0, transform: 'scale(.35)' },
      { opacity: 1, transform: 'scale(1.12)', offset: 0.18 },
      { opacity: 1, transform: 'none', offset: 0.3 },
      { opacity: 1, transform: 'none', offset: 0.82 },
      { opacity: 0, transform: 'scale(1.04)' },
    ],
    { duration: ms, easing: 'ease-out' },
  );
}
function throwBits(y, n, cols, far) {
  if (LESS_MOTION) return;
  const W = innerWidth;
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'),
      a = Math.random() * 6.283,
      d = far * (0.4 + Math.random() * 0.8),
      z = 7 + Math.random() * 9;
    e.className = 'rpqf';
    e.style.cssText = `left:${W / 2}px;top:${y}px;width:${z}px;height:${z * (i % 2 ? 1 : 0.55)}px;border-radius:${i % 3 ? 3 : 50}px;background:${cols[i % cols.length]};z-index:8`;
    RX.el.appendChild(e);
    animate(
      e,
      [
        { transform: 'none', opacity: 1 },
        {
          transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 20}px) rotate(${a * 200}deg)`,
          opacity: 1,
          offset: 0.6,
          easing: 'ease-in',
        },
        {
          transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d + 90}px) rotate(${a * 320}deg)`,
          opacity: 0,
        },
      ],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.1,.7,.3,1)' },
    );
    setTimeout(() => e.remove(), 1500);
  }
}

// Two-player games: Rock Paper Scissors on the TV: the hands meet
const putHand = (who, v) => {
  const i = duelPart(`.rpqp.${who} .rpqi`);
  i.getAnimations().forEach(a => a.cancel());
  i.style.zIndex = '';
  i.innerHTML = v ? RPSI[v] : '';
  duelPart('.rpqp.' + who).classList.toggle('has', !!v);
  return i;
};
function showClash(sh, me, op) {
  const M = duelPart('.rpqp.m .rpqi'),
    O = duelPart('.rpqp.o .rpqi'),
    a = duelPart('.rpqp.m').getBoundingClientRect(),
    b = duelPart('.rpqp.o').getBoundingClientRect(),
    D = a.top - b.top,
    mid = (a.top + b.top + a.height) / 2;
  if (!sh.w) {
    animate(
      M,
      [{ transform: 'none' }, { transform: `translateY(${-D * 0.3}px)`, offset: 0.4 }, { transform: 'none' }],
      {
        duration: 520,
        easing: 'ease-in-out',
      },
    );
    animate(O, [{ transform: 'none' }, { transform: `translateY(${D * 0.3}px)`, offset: 0.4 }, { transform: 'none' }], {
      duration: 520,
      easing: 'ease-in-out',
    });
    duelTimer(200, () => {
      L.sfx('tok');
      throwBits(mid, 8, ['#fff', '#FFC1DA'], 90);
    });
    return;
  }
  const iw = sh.w === me,
    W = iw ? M : O,
    Z = iw ? O : M,
    dy = iw ? -D : D,
    k = sh[sh.w],
    y = (iw ? b : a).top + a.height / 2,
    sg = iw ? 1 : -1;
  (iw ? duelPart('.rpqp.m') : duelPart('.rpqp.o')).style.zIndex = 4;
  (iw ? duelPart('.rpqp.o') : duelPart('.rpqp.m')).style.zIndex = 3;
  if (k === 'r') {
    animate(
      W,
      [
        { transform: 'none' },
        { transform: `translateY(${-dy * 0.12}px) scale(1.18)`, offset: 0.3, easing: 'cubic-bezier(.6,0,1,.6)' },
        { transform: `translateY(${dy * 0.94}px) scale(1.12) rotate(${sg * 22}deg)`, offset: 0.52 },
        { transform: `translateY(${dy * 0.72}px) scale(1.05) rotate(${sg * 10}deg)`, offset: 0.68 },
        { transform: `translateY(${dy * 0.8}px) scale(1.05) rotate(${sg * 14}deg)` },
      ],
      { duration: 900 },
    );
    duelTimer(460, () => {
      L.sfx('thunk');
      L.buzz?.([30, 30, 60]);
      throwBits(y, 18, ['#FF7DB0', '#C9CEDB', '#fff', '#8E93A8'], 170);
      animate(
        RX.el,
        [
          { transform: 'none' },
          { transform: 'translate(6px,-8px)' },
          { transform: 'translate(-6px,5px)' },
          { transform: 'none' },
        ],
        { duration: 240 },
      );
      const h = Z.innerHTML;
      Z.innerHTML = `<div class="hf" style="clip-path:polygon(0 0,52% 0,46% 100%,0 100%)">${h}</div><div class="hf" style="clip-path:polygon(52% 0,100% 0,100% 100%,46% 100%)">${h}</div>`;
      const q = Z.children;
      animate(q[0], [{ transform: 'none' }, { transform: 'translate(-34%,12%) rotate(-38deg) scale(.82)' }], {
        duration: 420,
        easing: 'cubic-bezier(.1,.8,.3,1)',
      });
      animate(q[1], [{ transform: 'none' }, { transform: 'translate(34%,16%) rotate(42deg) scale(.82)' }], {
        duration: 420,
        easing: 'cubic-bezier(.1,.8,.3,1)',
      });
    });
  } else if (k === 'p') {
    animate(
      W,
      [
        { transform: 'none' },
        {
          transform: `translateY(${dy * 0.6}px) scale(1.35) rotate(${sg * -16}deg)`,
          offset: 0.45,
          easing: 'ease-in',
        },
        { transform: `translateY(${dy}px) scale(1.24,1.02) rotate(${sg * 5}deg)`, offset: 0.75 },
        { transform: `translateY(${dy}px) scale(1.18,1.08)` },
      ],
      { duration: 900, easing: 'ease-in-out' },
    );
    animate(Z, [{ transform: 'none' }, { transform: 'scale(.72)' }], { duration: 300, delay: 600 });
    duelTimer(640, () => {
      L.sfx('swish');
      L.buzz?.(25);
      throwBits(y, 12, ['#fff', '#FFC1DA', '#DCE6FF'], 150);
    });
  } else {
    animate(
      W,
      [
        { transform: 'none' },
        { transform: `translateY(${dy * 0.55}px) rotate(${sg * -14}deg)`, offset: 0.3 },
        { transform: `translateY(${dy * 0.62}px) rotate(${sg * 14}deg)`, offset: 0.45 },
        { transform: `translateY(${dy * 0.78}px) rotate(${sg * -12}deg)`, offset: 0.6 },
        { transform: `translateY(${dy * 0.92}px) rotate(${sg * 6}deg)`, offset: 0.8 },
        { transform: `translateY(${dy * 0.7}px)` },
      ],
      { duration: 950, easing: 'ease-in-out' },
    );
    [250, 420, 570].forEach(t => duelTimer(t, () => L.sfx('tick')));
    duelTimer(600, () => {
      L.sfx('swish');
      L.buzz?.([15, 40, 15]);
      throwBits(y, 14, ['#fff', '#F4F0E6', '#FFC1DA'], 150);
      const h = Z.innerHTML;
      Z.innerHTML = `<div class="hf" style="clip-path:polygon(0 0,54% 0,48% 25%,55% 50%,47% 75%,52% 100%,0 100%)">${h}</div><div class="hf" style="clip-path:polygon(54% 0,100% 0,100% 100%,52% 100%,47% 75%,55% 50%,48% 25%)">${h}</div>`;
      const q = Z.children;
      animate(q[0], [{ transform: 'none' }, { transform: 'translate(-26%,8%) rotate(-17deg)' }], {
        duration: 480,
        easing: 'cubic-bezier(.1,.8,.3,1)',
      });
      animate(q[1], [{ transform: 'none' }, { transform: 'translate(26%,8%) rotate(17deg)' }], {
        duration: 480,
        easing: 'cubic-bezier(.1,.8,.3,1)',
      });
    });
  }
}

// Two-player games: Rock Paper Scissors on the TV: shows the round
function showDuel(S, p, id, fresh) {
  const me = L.seat,
    op = p.P.find(x => x !== me),
    sh = p.show;
  RX.run = id;
  putHand('m', sh[me]);
  const lid = duelPart('.rpqp.o .rpqlid'),
    msg = duelPart('.rpqmsg');
  duelPart('.rpqp.o').classList.remove('wait');
  const fin = () => {
    RX.done = id;
    const w = sh.w;
    msg.style.marginTop = w ? (w === me ? 30 : -34) + 'px' : '';
    msg.innerHTML = `<span class="w2${w === me ? ' go' : ''}">${w ? (w === me ? 'You won' : playerName(S, w) + ' won') + ' this one!' + `<small>${WHY_IT_WINS[sh[w] + sh[w === me ? op : me]]}</small>` : 'Same pick! Go again'}</span>`;
    duelScore(L.state);
  };
  if (!fresh) {
    putHand('o', sh[op]);
    lid.classList.add('off');
    return fin();
  }
  msg.innerHTML = '';
  const M = duelPart('.rpqp.m .rpqi'),
    O = lid,
    t0 = 460;
  ['Rock', 'Paper', 'Scissors'].forEach((w, i) =>
    duelTimer(i * t0, () => {
      bigWord(w, 0, 440);
      L.sfx('tok');
      L.buzz?.(10);
      for (const [e, d] of [
        [M, -1],
        [O, 1],
      ])
        animate(
          e,
          [
            { transform: 'none' },
            { transform: `translateY(${d * 22}px) scale(1.06)`, offset: 0.35 },
            { transform: 'none' },
          ],
          { duration: 400, easing: 'ease-in-out' },
        );
    }),
  );
  duelTimer(3 * t0, () => {
    bigWord('Shoot!', 1, 620);
    L.sfx('pop');
    const o = putHand('o', sh[op]);
    if (sh[op] === 's') o.firstElementChild.style.transform = 'rotate(180deg)';
    animate(o, [{ transform: 'scale(.6)' }, { transform: 'scale(1.12)', offset: 0.6 }, { transform: 'none' }], {
      duration: 380,
    });
    const q = animate(
      lid,
      [
        { transform: 'none', opacity: 1 },
        { transform: 'translate(70vw,-46vh) rotate(130deg)', opacity: 1 },
      ],
      { duration: 560, easing: 'cubic-bezier(.3,.1,.6,1)' },
    );
    if (q)
      q.onfinish = () => {
        lid.classList.add('off');
        q.cancel();
      };
    else lid.classList.add('off');
  });
  duelTimer(3 * t0 + 620, () => {
    if (LESS_MOTION) return;
    showClash(sh, me, op);
  });
  duelTimer(3 * t0 + 1350, () => {
    fin();
    if (sh.w) {
      L.sfx(sh.w === me ? 'score' : 'tok');
      if (sh.w === me)
        throwBits(innerHeight * 0.45, 26, ['#F2559A', '#fff', '#7CC8FF', '#FFC1DA', '#8EE28E'], innerWidth * 0.55);
    }
  });
}
function duelScore(S) {
  const p = S.pub,
    me = L.seat,
    op = p.P.find(x => x !== me),
    id = p.gid + ':' + p.rd,
    el = RX.el;
  el.style.setProperty('--mc', playerColor(S, me));
  el.style.setProperty('--oc', playerColor(S, op));
  for (const [q, s] of [
    ['.rpqc.a', me],
    ['.rpqc.b', op],
  ]) {
    const c = duelPart(q),
      n = p.wins[s] - (p.show && p.show.w === s && RX.done !== id ? 1 : 0),
      k = playerName(S, s) + n;
    if (c.cellKey !== k) {
      c.cellKey = k;
      c.style.setProperty('--pc', playerColor(S, s));
      c.innerHTML = `${L.av(s)}<div><b>${s === me ? 'You' : playerName(S, s)}</b><p>${[0, 1, 2].map(i => `<i class="${i < n ? 'x' : ''}"></i>`).join('')}</p></div>`;
    }
  }
  if (RX.id !== id) {
    RX.id = id;
    RX.v = '';
    RX.tm.forEach(clearTimeout);
    RX.tm = [];
    for (const w of ['m', 'o']) {
      putHand(w, '');
      duelPart('.rpqp.' + w).style.zIndex = '';
    }
    const l = duelPart('.rpqp.o .rpqlid');
    l.getAnimations().forEach(a => a.cancel());
    l.classList.remove('off');
    duelPart('.rpqp.o').classList.add('wait');
    animate(l, [{ transform: 'translateY(-60vh)' }, { transform: 'none' }], {
      duration: 420,
      easing: 'cubic-bezier(.3,1.3,.5,1)',
    });
    duelPart('.rpqmsg').style.marginTop = '';
    duelPart('.rpqmsg').innerHTML = `<span class="go">Round ${p.rd}. Pick one!</span>`;
    RX.seen = p.show ? '' : id;
  }
  const v = p.show ? p.show[me] : p.locked[me] ? RX.v || (RPK.id === id ? RPK.v : '') : '';
  const d = duelPart('.rpqd');
  d.classList.toggle('lk', !!(v || p.locked[me] || p.show));
  d.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === v));
  if (v && !p.show && !duelPart('.rpqp.m').classList.contains('has')) pickHand(v, id);
  const t = duelPart('.rpqt'),
    left = Math.max(0, (p.dl - L.now()) / 20000);
  t.style.opacity = p.show || p.locked[me] ? 0 : 1;
  t.classList.toggle('hot', left < 0.28);
  t.firstElementChild.style.transform = `scaleX(${Math.min(1, left)})`;
  if (p.show && RX.run !== id) showDuel(S, p, id, RX.seen === id);
}
function pickHand(v, id) {
  RX.v = v;
  const i = putHand('m', v);
  animate(
    i,
    [
      { transform: `translate(${(['r', 'p', 's'].indexOf(v) - 1) * 32}vw,34vh) scale(.6)` },
      { transform: 'translateY(-14%) scale(1.12)', offset: 0.7 },
      { transform: 'none' },
    ],
    { duration: 360, easing: 'ease-out' },
  );
  duelPart('.rpqmsg').innerHTML = '';
}

// Two-player games: Rock Paper Scissors on the TV: the table and its look
function openDuel() {
  if (RX.el && RX.el.isConnected) return;
  closeDuel();
  addStyles(
    `
    html.rpqon #tvwrap,
    html.rpqon #gm,
    html.rpqon #bighint,
    html.rpqon #impfx {
      visibility: hidden !important;
    }
    #rpx {
      position: fixed;
      inset: 0;
      z-index: 45;
      overflow: hidden;
      overflow: clip;
      -webkit-user-select: none;
      user-select: none;
      touch-action: manipulation;
      font-family: "Lavi Display", Fredoka, system-ui, sans-serif;
      color: #2a2d3a;
      background: var(--mc);
      --b: clamp(148px, 23vh, 232px);
      --h: calc(68px + env(safe-area-inset-top, 0px));
      --z: min(50vw, calc((100vh - var(--b) - var(--h)) * 0.36));
    }
    #rpx * {
      box-sizing: border-box;
    }
    .rpqs {
      position: absolute;
      left: 0;
      right: 0;
      overflow: hidden;
    }
    .rpqs.o {
      top: 0;
      height: calc(var(--h) + (100% - var(--b) - var(--h)) / 2 + 24px);
      background: radial-gradient(
        circle at 50% 62%,
        color-mix(in srgb, var(--oc) 30%, #fff),
        color-mix(in srgb, var(--oc) 82%, #fff) 78%
      );
      clip-path: polygon(0 0, 100% 0, 100% calc(100% - 48px), 0 100%);
      z-index: 1;
    }
    .rpqs.m {
      inset: 0;
      background: radial-gradient(
        circle at 50% 58%,
        color-mix(in srgb, var(--mc) 30%, #fff),
        color-mix(in srgb, var(--mc) 82%, #fff) 62%
      );
    }
    .rpqs::before {
      content: "";
      position: absolute;
      left: 50%;
      top: 62%;
      width: 220vmax;
      height: 220vmax;
      transform: translate(-50%, -50%);
      background: repeating-conic-gradient(rgba(255, 255, 255, 0.17) 0 9deg, transparent 9deg 18deg);
      animation: rpqray 60s linear infinite;
    }
    @keyframes rpqray {
      to {
        transform: translate(-50%, -50%) rotate(360deg);
      }
    }
    .rpqhud {
      position: absolute;
      left: 62px;
      right: 10px;
      top: calc(9px + env(safe-area-inset-top, 0px));
      z-index: 6;
      display: flex;
      gap: 8px;
    }
    .rpqc {
      flex: 1 1 0;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 8px;
      height: 48px;
      padding: 0 10px 0 6px;
      border-radius: 16px;
      background: #fff;
      box-shadow:
        inset 0 0 0 2.5px var(--pc),
        0 3px 8px rgba(40, 20, 60, 0.18);
    }
    :root .rpqc .av {
      width: 35px !important;
      height: 35px !important;
      flex: none;
      border-radius: 50%;
      overflow: hidden;
      background: #fff;
      border: 0 !important;
      box-shadow: 0 0 0 2px var(--pc);
      display: grid;
    }
    :root .rpqc .av > * {
      width: 100% !important;
      height: 100% !important;
      border: 0 !important;
    }
    .rpqc > div {
      min-width: 0;
      flex: 1;
    }
    .rpqc b {
      display: block;
      font-weight: 600;
      font-size: 16px;
      line-height: 1.1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .rpqc p {
      display: flex;
      gap: 5px;
      margin: 4px 0 0;
    }
    .rpqc p i {
      width: 15px;
      height: 15px;
      border-radius: 50%;
      background: #e3e5ee;
      transition: background 0.3s;
    }
    .rpqc p i.x {
      background: var(--pc);
      animation: rpqpip 0.5s cubic-bezier(0.2, 1.9, 0.4, 1);
    }
    @keyframes rpqpip {
      0% {
        transform: scale(0);
      }
    }
    .rpqp {
      position: absolute;
      left: 50%;
      width: var(--z);
      height: var(--z);
      margin-left: calc(var(--z) / -2);
      z-index: 3;
    }
    .rpqp.o {
      top: calc(var(--h) + (100% - var(--b) - var(--h)) * 0.255 - var(--z) / 2);
    }
    .rpqp.m {
      top: calc(var(--h) + (100% - var(--b) - var(--h)) * 0.755 - var(--z) / 2);
    }
    .rpqp::before {
      content: "";
      position: absolute;
      left: -6%;
      right: -6%;
      bottom: -3%;
      height: 34%;
      border-radius: 50%;
      background: radial-gradient(#fff 55%, #e9ebf3 57% 88%, #c9cddc 90%);
      box-shadow:
        0 7px 0 #a9aec4,
        0 15px 16px rgba(40, 20, 60, 0.28);
    }
    .rpqi {
      position: absolute;
      inset: 0;
      z-index: 2;
      display: grid;
      grid-template: 100%/100%;
      place-items: center;
    }
    .rpqi img {
      width: 88%;
      height: 88%;
      object-fit: contain;
      filter: drop-shadow(0 7px 5px rgba(50, 25, 60, 0.35));
      pointer-events: none;
    }
    .rpqi .hf {
      position: absolute;
      inset: 6%;
    }
    .rpqi .hf img {
      width: 100%;
      height: 100%;
    }
    .rpqi:empty {
      display: none;
    }
    .rpqlid {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 9%;
      height: 74%;
      z-index: 3;
    }
    .rpqlid svg {
      width: 100%;
      height: 100%;
      overflow: visible;
      filter: drop-shadow(0 5px 5px rgba(50, 25, 60, 0.25));
    }
    .rpqp.m .rpqlid.off,
    .rpqp .rpqlid.off {
      display: none;
    }
    .rpqp.m .rpqslot {
      position: absolute;
      inset: 12% 12% 26%;
      border-radius: 50%;
      border: 4px dashed rgba(42, 45, 58, 0.28);
      z-index: 1;
      display: grid;
      place-items: center;
      font-weight: 600;
      font-size: clamp(17px, 4.8vw, 30px);
      color: rgba(42, 45, 58, 0.62);
    }
    .rpqp.m.has .rpqslot {
      display: none;
    }
    .rpqp.o.wait .rpqlid {
      animation: rpqwob 1.5s ease-in-out infinite;
    }
    @keyframes rpqwob {
      0%,
      70%,
      100% {
        transform: none;
      }
      78% {
        transform: rotate(-4deg);
      }
      86% {
        transform: rotate(4deg);
      }
      93% {
        transform: rotate(-2deg);
      }
    }
    .rpqmsg {
      position: absolute;
      left: 0;
      right: 0;
      top: calc(var(--h) + (100% - var(--b) - var(--h)) * 0.5);
      transform: translateY(-50%);
      z-index: 5;
      text-align: center;
      pointer-events: none;
    }
    .rpqmsg span {
      display: inline-block;
      padding: 9px 20px;
      border-radius: 99px;
      background: #2a2d3a;
      color: #fff;
      font-weight: 600;
      font-size: clamp(18px, 5vw, 30px);
      line-height: 1.15;
      box-shadow: 0 4px 10px rgba(40, 20, 60, 0.3);
      max-width: calc(100vw - 24px);
    }
    .rpqmsg span small {
      display: block;
      font-size: 0.72em;
      font-weight: 500;
      margin-top: 2px;
    }
    .rpqmsg span.w2 {
      border-radius: 24px;
    }
    .rpqmsg span.go {
      background: #d93c84;
    }
    .rpqmsg:empty {
      display: none;
    }
    .rpqbig {
      position: absolute;
      left: 0;
      right: 0;
      top: calc(var(--h) + (100% - var(--b) - var(--h)) * 0.5);
      z-index: 7;
      text-align: center;
      pointer-events: none;
      font-weight: 600;
      font-size: clamp(56px, 19vw, 150px);
      line-height: 1;
      margin-top: -0.5em;
      color: #fff;
      -webkit-text-stroke: 12px #2a2d3a;
      paint-order: stroke fill;
      opacity: 0;
    }
    .rpqbig.w {
      -webkit-text-stroke-color: #d93c84;
      font-size: clamp(42px, 13vw, 110px);
    }
    .rpqd {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: var(--b);
      z-index: 6;
      padding: 26px 12px calc(12px + env(safe-area-inset-bottom, 0px));
      background: #fff;
      border-radius: 26px 26px 0 0;
      box-shadow: 0 -6px 18px rgba(40, 20, 60, 0.2);
      display: flex;
      gap: 10px;
      justify-content: center;
    }
    .rpqt {
      position: absolute;
      left: 18px;
      right: 18px;
      top: 10px;
      height: 8px;
      border-radius: 9px;
      background: #f1e3ea;
      overflow: hidden;
      transition: opacity 0.2s;
    }
    .rpqt i {
      display: block;
      height: 100%;
      width: 100%;
      border-radius: 9px;
      background: #f2559a;
      transform-origin: 0 50%;
    }
    .rpqt.hot i {
      background: #d81f5b;
    }
    .rpqd button {
      flex: 1 1 0;
      max-width: 220px;
      min-width: 0;
      border: 0;
      border-radius: 22px;
      background: linear-gradient(#fff5f9, #ffe3ee);
      box-shadow:
        inset 0 0 0 3px #ffc6dc,
        0 5px 0 #f3b2cc;
      font:
        600 clamp(18px, 5vw, 28px)/1 "Lavi Display",
        Fredoka,
        sans-serif;
      color: #2a2d3a;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 6px 4px;
      margin-bottom: 5px;
      transition:
        opacity 0.25s,
        transform 0.15s;
    }
    .rpqd button img {
      height: calc(100% - 34px);
      max-height: 120px;
      width: 86%;
      min-height: 0;
      object-fit: contain;
      filter: drop-shadow(0 3px 3px rgba(90, 40, 70, 0.35));
      pointer-events: none;
    }
    .rpqd button:active {
      transform: translateY(4px);
    }
    .rpqd.lk button {
      pointer-events: none;
      opacity: 0.35;
    }
    .rpqd.lk button.on {
      opacity: 1;
      background: linear-gradient(#f2559a, #d93c84);
      box-shadow: 0 5px 0 #a82a66;
      color: #fff;
    }
    .rpqf {
      position: absolute;
      z-index: 4;
      pointer-events: none;
    }
    @media (min-width: 600px) {
      .rpqhud {
        left: 80px;
        right: 16px;
      }
      .rpqc {
        height: 62px;
      }
      .rpqc b {
        font-size: 21px;
      }
      .rpqc p i {
        width: 18px;
        height: 18px;
      }
      :root .rpqc .av {
        width: 46px !important;
        height: 46px !important;
      }
      #rpx {
        --h: calc(86px + env(safe-area-inset-top, 0px));
      }
    }
    @media (max-width: 350px) {
      .rpqc {
        padding: 0 6px 0 5px;
        gap: 6px;
      }
      :root .rpqc .av {
        width: 29px !important;
        height: 29px !important;
      }
      .rpqc b {
        font-size: 14px;
      }
      .rpqc p i {
        width: 13px;
        height: 13px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      #rpx *,
      #rpx *::before {
        animation: none !important;
      }
    }
  `,
    'rpq-css',
  );
  const d = document.createElement('div');
  d.id = 'rpx';
  d.innerHTML = `<div class="rpqs m"></div><div class="rpqs o"></div><div class="rpqhud"><div class="rpqc a"></div><div class="rpqc b"></div></div><div class="rpqp o"><div class="rpqi"></div><div class="rpqlid">${LID_PICTURE}</div></div><div class="rpqp m"><div class="rpqslot">Your pick</div><div class="rpqi"></div></div><div class="rpqmsg"></div><div class="rpqbig"></div><div class="rpqd"><div class="rpqt"><i></i></div>${['r', 'p', 's'].map(k => `<button data-k="${k}">${RPSI[k]}${HAND_NAMES[k]}</button>`).join('')}</div>`;
  document.body.appendChild(d);
  RX.el = d;
  document.documentElement.classList.add('hyxon', 'rpqon');
  d.querySelector('.rpqd').addEventListener('click', e => {
    const b = e.target.closest('button'),
      p = L.state && L.state.pub;
    if (!b || !p || p.show || p.locked[L.seat] || RX.v) return;
    e.stopPropagation();
    const id = p.gid + ':' + p.rd;
    RPK.id = id;
    RPK.v = b.dataset.k;
    pickHand(b.dataset.k, id);
    L.sfx('pop');
    L.buzz?.(15);
    d.querySelector('.rpqd').classList.add('lk');
    b.classList.add('on');
    L.g('pick', { v: b.dataset.k });
  });
  RX.iv = setInterval(() => {
    try {
      const S = L.state;
      if (!RX.el) return;
      if (!S || S.key !== 'tvrps' || !canDuel(S)) closeDuel();
      else duelScore(S);
    } catch (e) {
      console.error('rpx', e);
      window.plainTables = 1;
      closeDuel();
    }
  }, 150);
}

// Two-player games: the games themselves
function mk(key) {
  return {
    title: TT[key],
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      const p = S.pub;
      if (p) TV[key](el, S, p);
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat;
      if (!p) return;
      if (key === 'tvrps') {
        if (canDuel(S)) {
          openDuel();
          duelScore(S);
          return;
        }
        closeDuel();
      }
      if (!p.P.includes(me))
        return paintOnce(el, `<div class="cxwait"><b>Watch the TV</b><span>${TT[key]} is on</span></div>`);
      if (p.phase === 'end' || p.over) {
        const w = p.over && p.over.winner;
        return paintOnce(
          el,
          `<div class="cxwait duend">${L.fig(me, w === me ? 'cheer' : 'happy')}<b>${w === me ? 'You won!' : w === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc((p.over && p.over.summary) || '')}</span></div>`,
        );
      }
      const my = key === 'tvrps' ? !p.locked[me] && !p.show : p.phase === 'play' && p.turn === me,
        op = p.P.find(x => x !== me);
      const pill =
        p.phase === 'won'
          ? p.win === me
            ? 'You won!'
            : p.win === 'tie'
              ? 'It’s a tie!'
              : `${playerName(S, p.win)} won!`
          : key === 'tvrps'
            ? p.show
              ? told(p) > L.now()
                ? 'Rock, paper, scissors… look at the TV!'
                : p.show.w
                  ? `${p.show.w === me ? 'You won' : playerName(S, op) + ' won'} this round!<br>${WHY_IT_WINS[p.show[p.show.w] + p.show[p.show.w === me ? op : me]]}`
                  : `You both picked ${HAND_NAMES[p.show[me]].toLowerCase()}. Go again!`
              : p.locked[me]
                ? `Locked in. Waiting for ${playerName(S, op)}`
                : `Round ${p.rd}: pick your hand`
            : my
              ? 'Your turn'
              : `${playerName(S, op)}’s turn`;
      paintOnce(
        el,
        `<div class="duph ${key}"><h1 class="h" style="margin:0">${TT[key]}</h1>${pill ? `<div class="dupill ${my ? 'go' : ''}">${pill}</div>` : ''}<div class="dubox">${two(S, p, key, me)}${PH[key](S, p, me, my)}</div></div>`,
      );
    },
    act(a, b) {
      if (a !== 'du') return;
      let v = null;
      attempt(() => (v = JSON.parse(b.dataset.v)));
      if (!v) return;
      const { a: x } = v;
      delete v.a;
      if (x === 'pick') {
        const q = L.state && L.state.pub;
        if (q) {
          RPK.id = q.gid + ':' + q.rd;
          RPK.v = v.v;
        }
      }
      L.g(x, v);
      L.buzz?.(15);
    },
  };
}
for (const k of Object.keys(TT)) L.game(k, mk(k));

})();
(() => {
// Two-player games: Lavi watches
/* themed tables, bigger faces that react (kit themed-tables-dec22) */
if (typeof GameViews === 'undefined' || document.documentElement.classList.contains('tv3d')) return;
const KEYS = ['tvttt', 'tvuttt', 'tvmanc'];
addStyles(
  `@keyframes tbt{0%,100%{transform:rotate(-2.5deg)}50%{transform:translateY(-5px) rotate(2.5deg)}}@keyframes tbh{0%,100%{transform:none}40%{transform:translateY(-18px) scale(1.12)}}@keyframes tbs{0%,100%{transform:none}25%{transform:translateX(-9px) rotate(-6deg)}75%{transform:translateX(9px) rotate(6deg)}}@keyframes tbn{50%{transform:scale(1.1) rotate(5deg)}}\nhtml.tv:not(.tv3d) body #stage [data-tm=cheer]{animation:tbh .55s cubic-bezier(.3,1.5,.5,1) 3!important}html.tv:not(.tv3d) body #stage :is([data-tm=shocked],[data-tm=pout]){animation:tbs .4s ease-in-out 2!important}html.tv:not(.tv3d) body #stage [data-tm=smug]{animation:tbn .6s ease-in-out 2!important}html.tv:not(.tv3d) body #stage .dutv:has(.t3){background:linear-gradient(90deg,rgba(255,255,255,.5) 50%,transparent 50%) 0 0/150px 150px,linear-gradient(rgba(255,255,255,.5) 50%,transparent 50%) 0 0/150px 150px,#7CC4F0!important}html.tv:not(.tv3d) body #stage .dutv:has(.t3)::before{background:radial-gradient(ellipse at 40% 45%,transparent 60%,rgba(60,30,50,.22))!important}html.tv:not(.tv3d) body #stage .dutv:has(.t3) .dusub{align-self:flex-start;display:table;margin-top:6px;padding:4px 20px;border-radius:99px;background:#fff!important;color:#2A2D3A!important;text-shadow:none!important}html.tv:not(.tv3d) body #stage .dutv:has(.t3) .dust::before{content:"";position:absolute;inset:0;background:var(--picnic-daisy) 22px 40px/165px auto no-repeat,var(--picnic-lemonade) 34px 290px/132px auto no-repeat,var(--picnic-cookies) 8px 560px/186px auto no-repeat,var(--picnic-berries) 22px 850px/160px auto no-repeat}html.tv:not(.tv3d) body #stage .dutv:has(.nine-boards){background:repeating-linear-gradient(115deg,#BDEFD9 0 70px,#E3FAF0 70px 140px)!important}html.tv:not(.tv3d) body #stage .dutv:has(.nine-boards)::before{background:radial-gradient(ellipse at 40% 45%,transparent 60%,rgba(60,30,50,.22))!important}html.tv:not(.tv3d) body #stage .dutv:has(.nine-boards) .dusub{align-self:flex-start;display:table;margin-top:6px;padding:4px 20px;border-radius:99px;background:#fff!important;color:#2A2D3A!important;text-shadow:none!important}html.tv:not(.tv3d) body #stage .dutv:has(.nine-boards) .dust::before{content:"";position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 120 150%22%3E%3Cpath d=%22M62 78L84 142%22 stroke=%22%23fff%22 stroke-width=%2213%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M62 78L84 142%22 stroke=%22%232A2D3A%22 stroke-width=%223%22 opacity=%22.25%22/%3E%3Ccircle cx=%2256%22 cy=%2250%22 r=%2244%22 fill=%22%23FF9CC6%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M56 50C56 38 74 38 74 52C74 72 40 72 38 50C36 22 78 16 90 44%22 fill=%22none%22 stroke=%22%23fff%22 stroke-width=%2210%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M24 40Q30 22 46 16%22 fill=%22none%22 stroke=%22%23fff%22 stroke-width=%226%22 stroke-linecap=%22round%22 opacity=%22.8%22/%3E%3C/svg%3E") 34px 40px/125px auto no-repeat,url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 150 120%22%3E%3Cellipse cx=%2276%22 cy=%22104%22 rx=%2262%22 ry=%229%22 fill=%22%232A1830%22 opacity=%22.2%22/%3E%3Cg transform=%22translate(52 44) rotate(-20)%22%3E%3Cpath d=%22M-24 0L-46-16L-42 0L-46 16ZM24 0L46-16L42 0L46 16Z%22 fill=%22%234FC3FF%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Ccircle r=%2225%22 fill=%22%234FC3FF%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-12-20Q6 0-12 20M8-23Q26 0 8 23%22 stroke=%22%23fff%22 stroke-width=%226%22 fill=%22none%22/%3E%3Cpath d=%22M-17-8Q-14-15-7-18%22 stroke=%22%23fff%22 stroke-width=%224%22 fill=%22none%22 stroke-linecap=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(98 80) rotate(12)%22%3E%3Cpath d=%22M-24 0L-46-16L-42 0L-46 16ZM24 0L46-16L42 0L46 16Z%22 fill=%22%23FF7A5C%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Ccircle r=%2225%22 fill=%22%23FF7A5C%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-12-20Q6 0-12 20M8-23Q26 0 8 23%22 stroke=%22%23fff%22 stroke-width=%226%22 fill=%22none%22/%3E%3Cpath d=%22M-17-8Q-14-15-7-18%22 stroke=%22%23fff%22 stroke-width=%224%22 fill=%22none%22 stroke-linecap=%22round%22/%3E%3C/g%3E%3C/svg%3E") 14px 300px/160px auto no-repeat,url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 130 160%22%3E%3Cellipse cx=%2266%22 cy=%22146%22 rx=%2252%22 ry=%2210%22 fill=%22%232A1830%22 opacity=%22.2%22/%3E%3Cpath d=%22M20 52Q14 60 14 74V130Q14 148 34 148H96Q116 148 116 130V74Q116 60 110 52Z%22 fill=%22%23fff%22 fill-opacity=%22.8%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Ccircle cx=%2234%22 cy=%22132%22 r=%2213%22 fill=%22%23F2559A%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22/%3E%3Ccircle cx=%2230%22 cy=%22128%22 r=%223.5%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2261%22 cy=%22133%22 r=%2213%22 fill=%22%23FFC93C%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22/%3E%3Ccircle cx=%2257%22 cy=%22129%22 r=%223.5%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2288%22 cy=%22132%22 r=%2213%22 fill=%22%234FC3FF%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22/%3E%3Ccircle cx=%2284%22 cy=%22128%22 r=%223.5%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Ccircle cx=%22102%22 cy=%22112%22 r=%2213%22 fill=%22%235EDB8A%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22/%3E%3Ccircle cx=%2298%22 cy=%22108%22 r=%223.5%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2275%22 cy=%22111%22 r=%2213%22 fill=%22%23FF7A5C%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22/%3E%3Ccircle cx=%2271%22 cy=%22107%22 r=%223.5%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2248%22 cy=%22110%22 r=%2213%22 fill=%22%23B58CFF%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22/%3E%3Ccircle cx=%2244%22 cy=%22106%22 r=%223.5%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2228%22 cy=%22107%22 r=%2213%22 fill=%22%235EDB8A%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22/%3E%3Ccircle cx=%2224%22 cy=%22103%22 r=%223.5%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2236%22 cy=%2288%22 r=%2213%22 fill=%22%234FC3FF%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22/%3E%3Ccircle cx=%2232%22 cy=%2284%22 r=%223.5%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2262%22 cy=%2289%22 r=%2213%22 fill=%22%23F2559A%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22/%3E%3Ccircle cx=%2258%22 cy=%2285%22 r=%223.5%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2290%22 cy=%2290%22 r=%2213%22 fill=%22%23FFC93C%22 stroke=%22%232A2D3A%22 stroke-width=%222.5%22/%3E%3Ccircle cx=%2286%22 cy=%2286%22 r=%223.5%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Crect x=%2220%22 y=%2230%22 width=%2290%22 height=%2224%22 rx=%229%22 fill=%22%23F2559A%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Ccircle cx=%2265%22 cy=%2220%22 r=%2211%22 fill=%22%23FF9CC6%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M24 72V120%22 stroke=%22%23fff%22 stroke-width=%226%22 stroke-linecap=%22round%22 opacity=%22.9%22/%3E%3C/svg%3E") 22px 540px/142px auto no-repeat,url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 150 120%22%3E%3Cellipse cx=%2276%22 cy=%22104%22 rx=%2262%22 ry=%229%22 fill=%22%232A1830%22 opacity=%22.2%22/%3E%3Cg transform=%22translate(52 44) rotate(-20)%22%3E%3Cpath d=%22M-24 0L-46-16L-42 0L-46 16ZM24 0L46-16L42 0L46 16Z%22 fill=%22%234FC3FF%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Ccircle r=%2225%22 fill=%22%234FC3FF%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-12-20Q6 0-12 20M8-23Q26 0 8 23%22 stroke=%22%23fff%22 stroke-width=%226%22 fill=%22none%22/%3E%3Cpath d=%22M-17-8Q-14-15-7-18%22 stroke=%22%23fff%22 stroke-width=%224%22 fill=%22none%22 stroke-linecap=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(98 80) rotate(12)%22%3E%3Cpath d=%22M-24 0L-46-16L-42 0L-46 16ZM24 0L46-16L42 0L46 16Z%22 fill=%22%23FF7A5C%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Ccircle r=%2225%22 fill=%22%23FF7A5C%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-12-20Q6 0-12 20M8-23Q26 0 8 23%22 stroke=%22%23fff%22 stroke-width=%226%22 fill=%22none%22/%3E%3Cpath d=%22M-17-8Q-14-15-7-18%22 stroke=%22%23fff%22 stroke-width=%224%22 fill=%22none%22 stroke-linecap=%22round%22/%3E%3C/g%3E%3C/svg%3E") 14px 850px/160px auto no-repeat}html.tv:not(.tv3d) body #stage .dutv:has(.mc){background:radial-gradient(circle at 20% 30%,rgba(190,135,60,.3) 0 1.5px,transparent 2px) 0 0/44px 44px,radial-gradient(circle at 70% 75%,rgba(255,255,255,.75) 0 1.5px,transparent 2px) 0 0/58px 58px,linear-gradient(180deg,#FBE7BC,#F2D193)!important}html.tv:not(.tv3d) body #stage .dutv:has(.mc)::before{background:radial-gradient(ellipse at 40% 45%,transparent 60%,rgba(60,30,50,.22))!important}html.tv:not(.tv3d) body #stage .dutv:has(.mc) .dusub{align-self:flex-start;display:table;margin-top:6px;padding:4px 20px;border-radius:99px;background:#fff!important;color:#2A2D3A!important;text-shadow:none!important}html.tv:not(.tv3d) body #stage .dutv:has(.mc) .dust::before{content:"";position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 130 130%22%3E%3Cpolygon points=%2273.1,12.6 83.2,47.5 118.3,57.2 88.2,77.6 89.9,113.9 61.1,91.6 27.1,104.5 39.4,70.2 16.7,41.8 53.1,43.0%22 fill=%22%23FF9A5C%22 stroke=%22none%22 stroke-linejoin=%22round%22/%3E%3Cpolygon points=%2273.1,12.6 83.2,47.5 118.3,57.2 88.2,77.6 89.9,113.9 61.1,91.6 27.1,104.5 39.4,70.2 16.7,41.8 53.1,43.0%22 fill=%22%23FF9A5C%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Ccircle cx=%2265%22 cy=%2266%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2268%22 cy=%2242%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2288%22 cy=%2258%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2280%22 cy=%2282%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2252%22 cy=%2284%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2243%22 cy=%2260%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2256%22 cy=%2256%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2275%22 cy=%2270%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3C/svg%3E") 1130px 14px/110px auto no-repeat,url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 130 110%22%3E%3Cellipse cx=%2266%22 cy=%2296%22 rx=%2250%22 ry=%229%22 fill=%22%232A1830%22 opacity=%22.2%22/%3E%3Cpath d=%22M66 98C30 96 8 66 14 40C24 36 26 22 40 22C48 10 58 14 66 10C74 14 84 10 92 22C106 22 108 36 118 40C124 66 102 96 66 98Z%22 fill=%22%23FFB5CF%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M66 94V16M60 94L38 28M72 94L94 28M54 92L20 46M78 92L112 46%22 stroke=%22%23E0709F%22 stroke-width=%224%22 stroke-linecap=%22round%22/%3E%3C/svg%3E") 960px 34px/100px auto no-repeat,url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 140 160%22%3E%3Cellipse cx=%2270%22 cy=%22148%22 rx=%2250%22 ry=%229%22 fill=%22%232A1830%22 opacity=%22.2%22/%3E%3Cpath d=%22M24 58C24 0 116 0 116 58%22 fill=%22none%22 stroke=%22%23fff%22 stroke-width=%228%22/%3E%3Cpath d=%22M24 58C24 0 116 0 116 58%22 fill=%22none%22 stroke=%22%232A2D3A%22 stroke-width=%223%22 opacity=%22.5%22/%3E%3Cpath d=%22M34 54Q70 22 106 54Z%22 fill=%22%23F3D08E%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M18 56H122L108 144Q70 154 32 144Z%22 fill=%22%23F2559A%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M23 84H117L113 108H27Z%22 fill=%22%23fff%22 opacity=%22.85%22/%3E%3Cpath d=%22M34 68L42 132%22 stroke=%22%23fff%22 stroke-width=%226%22 stroke-linecap=%22round%22 opacity=%22.6%22/%3E%3C/svg%3E") 60px 900px/120px auto no-repeat,url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 130 110%22%3E%3Cellipse cx=%2266%22 cy=%2296%22 rx=%2250%22 ry=%229%22 fill=%22%232A1830%22 opacity=%22.2%22/%3E%3Cpath d=%22M66 98C30 96 8 66 14 40C24 36 26 22 40 22C48 10 58 14 66 10C74 14 84 10 92 22C106 22 108 36 118 40C124 66 102 96 66 98Z%22 fill=%22%23FFB5CF%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M66 94V16M60 94L38 28M72 94L94 28M54 92L20 46M78 92L112 46%22 stroke=%22%23E0709F%22 stroke-width=%224%22 stroke-linecap=%22round%22/%3E%3C/svg%3E") 240px 945px/105px auto no-repeat,url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 130 130%22%3E%3Cpolygon points=%2273.1,12.6 83.2,47.5 118.3,57.2 88.2,77.6 89.9,113.9 61.1,91.6 27.1,104.5 39.4,70.2 16.7,41.8 53.1,43.0%22 fill=%22%23FF9A5C%22 stroke=%22none%22 stroke-linejoin=%22round%22/%3E%3Cpolygon points=%2273.1,12.6 83.2,47.5 118.3,57.2 88.2,77.6 89.9,113.9 61.1,91.6 27.1,104.5 39.4,70.2 16.7,41.8 53.1,43.0%22 fill=%22%23FF9A5C%22 stroke=%22%232A2D3A%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Ccircle cx=%2265%22 cy=%2266%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2268%22 cy=%2242%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2288%22 cy=%2258%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2280%22 cy=%2282%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2252%22 cy=%2284%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2243%22 cy=%2260%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2256%22 cy=%2256%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3Ccircle cx=%2275%22 cy=%2270%22 r=%224%22 fill=%22%23FFD9B0%22/%3E%3C/svg%3E") 420px 940px/100px auto no-repeat}html.tv:not(.tv3d) body #stage .dutv:has(.t3,.nine-boards) .duside{width:640px}:root.tv:not(.tv3d) body #stage .dutv:has(.t3,.nine-boards) .durow .av{width:176px!important;height:176px!important}:root.tv:not(.tv3d) body #stage .dutv:has(.t3) .durow .av{width:226px!important;height:226px!important;grid-row:1/3}html.tv:not(.tv3d) body #stage .dutv:has(.t3,.nine-boards) .durow{background:rgba(42,32,53,.86);padding:16px 22px}html.tv:not(.tv3d) body #stage .dutv:has(.t3,.nine-boards) .durow.on .av{animation:tbt 1.5s ease-in-out infinite}:root.tv:not(.tv3d) body #stage .dutv:has(.mc) .mclab .av{width:118px!important;height:118px!important;margin:-22px 0;box-shadow:0 0 0 5px #fff,0 6px 12px rgba(0,0,0,.3)}html.tv:not(.tv3d) body #stage .dutv:has(.mc) .mclab.on .av{animation:tbt 1.5s ease-in-out infinite}`,
);
const LN = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ],
  two = (b, s) =>
    LN.some(l => {
      const v = l.map(i => b[i]);
      return v.filter(x => x === s).length === 2 && v.some(x => !x);
    });
const all = (p, a, s, o) => {
  const m = {};
  (p.P || []).forEach(x => (m[x] = x === s ? a : o));
  return m;
};
function mood(k, p, o) {
  if (k === 'tvdots') {
    const l = p.last;
    return l && l.got ? all(p, 'cheer', l.by, l.got === 2 ? 'shocked' : 'pout') : null;
  }
  if (k === 'tvmanc') {
    const l = p.last;
    return l && l.cap ? all(p, 'cheer', l.by, 'shocked') : l && l.again ? all(p, 'smug', l.by, '') : null;
  }
  const s = p.last == null ? null : p.b[p.last];
  if (!s) return null;
  if (k === 'tvttt')
    return p.res
      ? p.res === 'tie'
        ? null
        : all(p, 'cheer', p.res, 'pout')
      : two(p.b, s)
        ? all(p, 'smug', s, 'shocked')
        : all(p, 'happy', s, '');
  const n = Math.floor(p.last / 9);
  return p.sw[n] === s && !o.sw[n]
    ? all(p, 'cheer', s, 'shocked')
    : two(p.b.slice(n * 9, n * 9 + 9), s)
      ? all(p, 'smug', s, '')
      : all(p, 'happy', s, '');
}
function show(el, k, p, m) {
  const P = p.P || [];
  el.querySelectorAll('.durow,.dbrow,.mclab').forEach((r, i) => {
    const s = r.dataset.s || P[i % P.length],
      a = r.querySelector('.av');
    if (!a || !s || s === 'cpu') return;
    const v = (m && m[s]) || '';
    if ((a.dataset.tm || '') === v) return;
    if (v) a.dataset.tm = v;
    else delete a.dataset.tm;
    a.innerHTML = L.head(s, v);
  });
}
KEYS.forEach(k => {
  const g = GameViews[k];
  if (!g || !g.tv || g.hasTurnBanner) return;
  g.hasTurnBanner = 1;
  const t0 = g.tv;
  let R = {},
    M = null,
    tm = 0,
    td = 0;
  g.tv = function (el, S) {
    const r = t0.apply(this, arguments);
    try {
      const p = S && S.pub;
      if (!p || !p.P) return r;
      const id = p.gid + ':' + (p.g || 0),
        kk = k === 'tvdots' ? Object.keys(p.lines || {}).length : p.k;
      const w = k === 'tvdots' ? p.phase !== 'play' && p.over && p.over.winner : p.phase !== 'play' && p.win,
        end = w && w !== 'tie' ? all(p, 'cheer', w, 'pout') : null,
        fresh = R.id === id && kk > R.k,
        o = R;
      if (R.id !== id) {
        M = null;
        clearTimeout(tm);
        clearTimeout(td);
      }
      if (fresh) {
        const m = end || mood(k, p, o),
          wait = k === 'tvmanc' && p.last ? 500 + (p.last.n || 0) * 190 : k === 'tvdots' ? 400 : 250;
        clearTimeout(td);
        clearTimeout(tm);
        if (!m) M = null;
        else
          td = setTimeout(() => {
            M = m;
            const q = L.state && L.state.pub;
            if (el.isConnected && q) show(el, k, q, M);
            tm = setTimeout(
              () => {
                M = null;
                const q = L.state && L.state.pub;
                if (el.isConnected && q && L.state.key === k) show(el, k, q, null);
              },
              end ? 6000 : 2600,
            );
          }, wait);
      }
      R = { id, k: kk, sw: (p.sw || []).slice() };
      show(el, k, p, M);
    } catch (error) {
      report(error);
    }
    return r;
  };
});

})();
