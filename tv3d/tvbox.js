/* Made by tools/one-phone-screens.js from public/games/tvbox.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvbox. Change it there. */
(() => {
// Boxing: names and sizes
/*
 * TV: split screen, each half seen from behind that player's own gloves looking at the other boxer.
 * Every punch winds up, then lands; the TV shows the tell so the other person can guard or dodge.
 * Phones: two big glove pads, dodge arrows, a MASH button when you're down. The server runs the
 * fight; this file only shows it.
 */
const { esc } = L;
const K = SwingKit;
const TM = TimingKit;
const { paint, clamp, colOf } = K;
const { playerName } = L;
const GAP = 1.05; // each boxer stands this far from the middle of the ring
let W = null;

addStyles(`
/* Boxing: how the TV and the phones look */
.bxtv {
  position: absolute;
  inset: 0;
  background: #120a14;
  overflow: hidden;
  font-family: 'Lavi Text', ui-rounded, system-ui, sans-serif;
  color: #fff;
}
.bxtv canvas.bxcv {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.bxhud {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.bxload {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font:
    400 48px 'Lavi Display',
    ui-rounded,
    sans-serif;
}
.bxmid {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 8px;
  margin-left: -4px;
  background: #fff;
  box-shadow: 0 0 18px rgba(0, 0, 0, 0.6);
}
.bxtv[data-solo='0'] .bxmid,
.bxtv[data-solo='1'] .bxmid,
.bxtv[data-solo='0'] .bxtip.b,
.bxtv[data-solo='1'] .bxtip.a {
  display: none;
}
.bxtv[data-solo='0'] :is(.bxtip, .bxcount),
.bxtv[data-solo='1'] :is(.bxtip, .bxcount) {
  left: 50%;
}
.bxtv[data-solo='0'] .bxfx.a,
.bxtv[data-solo='1'] .bxfx.b {
  left: 50%;
  top: 21%;
}
.bxtv[data-solo='0'] .bxfx.b,
.bxtv[data-solo='1'] .bxfx.a {
  left: 50%;
  top: 62%;
}
.bxbar {
  position: absolute;
  top: 22px;
  width: calc(50% - 150px);
  display: flex;
  align-items: center;
  gap: 12px;
}
.bxbar.a {
  left: 24px;
}
.bxbar.b {
  right: 24px;
  flex-direction: row-reverse;
}
.bxbar .av {
  width: 72px;
  height: 72px;
  flex: none;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  box-shadow: 0 0 0 5px var(--pc, #fff);
  background: #fff;
}
.bxbar .av > * {
  width: 100% !important;
  height: 100% !important;
}
.bxbar .in {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.bxbar.b .in {
  align-items: flex-end;
}
.bxbar .nm {
  font:
    400 34px 'Lavi Display',
    ui-rounded,
    sans-serif;
  text-shadow: 0 3px 0 rgba(0, 0, 0, 0.5);
  display: flex;
  gap: 10px;
  align-items: center;
}
.bxbar .nm i {
  font-style: normal;
  font-size: 24px;
  color: #ffc1da;
  letter-spacing: 2px;
}
.bxhp {
  width: 100%;
  height: 26px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.15);
  border: 3px solid #f2559a;
  overflow: hidden;
  position: relative;
}
.bxhp u {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  background: rgba(255, 255, 255, 0.18);
}
.bxhp b {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  background: linear-gradient(#7cf07c, #2bb673);
  transition: width 0.25s;
}
.bxbar.b .bxhp b,
.bxbar.b .bxhp u {
  left: auto;
  right: 0;
}
.bxhp b.low {
  background: linear-gradient(#ff8a8a, #e5322b);
}
.bxhp b.mid {
  background: linear-gradient(#ffe27a, #f5b800);
}
.bxclock {
  position: absolute;
  left: 50%;
  top: 18px;
  transform: translateX(-50%);
  min-width: 220px;
  text-align: center;
  padding: 8px 20px;
  border-radius: 22px;
  background: linear-gradient(#2b2a4a, #171722);
  border: 4px solid #f2559a;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.5);
}
.bxclock small {
  display: block;
  font:
    400 18px 'Lavi Display',
    ui-rounded,
    sans-serif;
  letter-spacing: 0.16em;
  color: #ffc1da;
}
.bxclock b {
  font:
    400 50px 'Lavi Display',
    ui-rounded,
    sans-serif;
  font-variant-numeric: tabular-nums;
}
.bxfx {
  position: absolute;
  top: max(21%, 190px);
  transform: translate(-50%, -50%);
  font:
    400 90px 'Lavi Display',
    ui-rounded,
    sans-serif;
  white-space: nowrap;
  -webkit-text-stroke: 7px #171722;
  paint-order: stroke fill;
  animation: bxpop 0.45s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
.bxfx.a {
  left: 25%;
}
.bxfx.b {
  left: 75%;
}
.bxfx.counter {
  color: #ffc1da;
  font-size: 120px;
}
.bxfx.dodge {
  color: #7fd8ff;
}
.bxfx.block {
  color: #ddd;
  font-size: 70px;
}
.bxfx.break {
  color: #ff9cc8;
}
.bxfx.hit {
  font-size: 72px;
  color: #fff;
}
.bxfx.big {
  font-size: 110px;
  color: #ffd0e3;
}
.bxfx small {
  display: block;
  margin-top: 6px;
  font-size: 0.42em;
  text-align: center;
  color: #fff;
}
.bxhp s {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  background: #fff;
  transition: width 0.55s 0.4s ease-in;
}
.bxbar.b .bxhp s {
  left: auto;
  right: 0;
}
.bxlow {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50%;
  box-shadow: inset 0 0 170px 30px rgba(255, 40, 90, 0.6);
  animation: bxbeat 0.7s ease-in-out infinite alternate;
}
.bxlow.a {
  left: 0;
}
.bxlow.b {
  right: 0;
}
.bxtv[data-solo='0'] .bxlow.a,
.bxtv[data-solo='1'] .bxlow.b {
  width: 100%;
}
.bxtv[data-solo='0'] .bxlow.b,
.bxtv[data-solo='1'] .bxlow.a {
  display: none;
}
.bxlast {
  position: absolute;
  left: 50%;
  top: max(27%, 240px);
  transform: translate(-50%, -50%);
  font:
    600 clamp(90px, 15vh, 190px)/1 'Lavi Display',
    Fredoka,
    ui-rounded,
    sans-serif;
  color: #fff;
  -webkit-text-stroke: 14px #c2337a;
  paint-order: stroke fill;
  animation: bxpop 0.3s both;
}
.bxface {
  position: absolute;
  left: 50%;
  bottom: 7%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  font:
    600 74px/1 'Lavi Display',
    Fredoka,
    ui-rounded,
    sans-serif;
  white-space: nowrap;
  animation: bxrise 0.5s cubic-bezier(0.2, 1.4, 0.4, 1) both;
}
.bxface div {
  min-width: 420px;
  max-width: 38vw;
  box-sizing: border-box;
  padding: 22px 90px 26px;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: center;
  color: #fff;
  background: var(--pc);
  background: linear-gradient(color-mix(in srgb, var(--pc) 88%, #fff), color-mix(in srgb, var(--pc) 88%, #000));
  border: 6px solid #fff;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
}
.bxface .a {
  border-radius: 40px 0 0 40px;
  border-right: 0;
}
.bxface .b {
  border-radius: 0 40px 40px 0;
  border-left: 0;
}
.bxface em {
  z-index: 1;
  margin: 0 -56px;
  width: 140px;
  height: 140px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-style: normal;
  font-size: 60px;
  color: #c2337a;
  background: #fff;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
}
.bxnext {
  position: absolute;
  left: 50%;
  top: 150px;
  transform: translateX(-50%);
  padding: 16px 30px;
  border-radius: 30px;
  background: #fff;
  color: #2a2d3a;
  text-align: center;
}
.bxnext h2 {
  margin: 0 0 10px;
  font:
    600 36px 'Lavi Display',
    Fredoka,
    sans-serif;
  color: #c2337a;
}
html.tv:root .bxcard.bxwin {
  left: auto;
  right: 5%;
  top: 54%;
  transform: translateY(-50%);
  min-width: 640px;
  max-width: 46%;
  box-sizing: border-box;
  gap: 10px;
  padding: 34px 48px 40px;
  animation: bxside 0.5s 0.5s cubic-bezier(0.2, 1.3, 0.4, 1) both;
}
html.tv:root .bxcard.bxwin h1 {
  font-size: 88px;
  line-height: 1.05;
  text-align: center;
}
html.tv:root .bxcard.bxwin h2 {
  font-size: 38px;
}
.bxsum {
  align-self: stretch;
  display: grid;
  grid-template-columns: 1fr 110px 110px;
  gap: 10px 14px;
  align-items: center;
  margin-top: 14px;
  font:
    600 36px 'Lavi Text',
    Fredoka,
    sans-serif;
}
.bxsum b {
  display: grid;
  place-items: center;
}
.bxsum .av {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  overflow: hidden;
  display: grid;
  background: #fff;
  box-shadow: 0 0 0 4px #f7b6d2;
}
.bxsum .av > * {
  width: 100% !important;
  height: 100% !important;
}
.bxsum i {
  font-style: normal;
  text-align: center;
  font-size: 44px;
  border-radius: 18px;
  padding: 2px 0;
}
.bxsum i.more {
  background: #f2559a;
  color: #fff;
}
@media (max-aspect-ratio: 23/20) {
  html.tv:root .bxcard.bxwin {
    right: 4%;
    left: 4%;
    top: auto;
    bottom: 3%;
    transform: none;
    max-width: none;
    min-width: 0;
  }
  .bxface {
    font-size: 44px;
  }
  .bxface div {
    min-width: 0;
    padding: 16px 60px 18px 24px;
  }
  .bxface .b {
    padding: 16px 24px 18px 60px;
  }
}
@keyframes bxbeat {
  from {
    opacity: 0.25;
  }
}
@keyframes bxrise {
  from {
    transform: translate(-50%, 160%);
  }
}
@keyframes bxside {
  from {
    opacity: 0;
    translate: 80px 0;
  }
}
.bxcount {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  animation: bxpop 0.3s both;
}
.bxcount.a {
  left: 25%;
}
.bxcount.b {
  left: 75%;
}
.dptv .bxcount,
.bxcount.bxcount {
  left: 50%;
  top: 86%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 34px;
  white-space: nowrap;
}
.bxcount.bxcount b {
  font-size: clamp(70px, 8vw, 150px);
}
.bxcount.bxcount span {
  font-size: clamp(30px, 3.5vw, 66px);
}
.bxcount b {
  display: block;
  font:
    400 260px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #fff;
  -webkit-text-stroke: 12px #171722;
  paint-order: stroke fill;
  line-height: 1;
}
.bxcount span {
  font:
    400 44px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #ffc1da;
  -webkit-text-stroke: 5px #171722;
  paint-order: stroke fill;
}
.bxbig {
  position: absolute;
  left: 50%;
  top: 44%;
  transform: translate(-50%, -50%);
  text-align: center;
  white-space: nowrap;
  animation: bxpop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
.bxbig b {
  display: block;
  font:
    400 190px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #ffc1da;
  -webkit-text-stroke: 11px #171722;
  paint-order: stroke fill;
  text-shadow: 0 12px 0 rgba(0, 0, 0, 0.4);
  line-height: 1;
}
.bxbig span {
  font:
    400 56px 'Lavi Display',
    ui-rounded,
    sans-serif;
  -webkit-text-stroke: 6px #171722;
  paint-order: stroke fill;
}
.bxcard {
  position: absolute;
  left: 50%;
  top: 52%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 28px 56px;
  border-radius: 40px;
  background: linear-gradient(#2b2a4a, #171722);
  border: 6px solid #f2559a;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.6);
  animation: bxup 0.45s both;
}
.bxcard h1 {
  margin: 0;
  font:
    400 90px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #ffc1da;
  text-shadow: 0 6px 0 rgba(0, 0, 0, 0.45);
}
.bxcard h2 {
  margin: 0;
  font:
    400 44px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #ffc1da;
}
.bxcard p {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
  text-align: center;
  max-width: 1000px;
}
.bxcard .pill {
  padding: 8px 24px;
  border-radius: 999px;
  background: #ffc1da;
  color: #171722;
  font-weight: 700;
  font-size: 26px;
}
.bxvs {
  display: flex;
  align-items: center;
  gap: 34px;
}
.bxvs div {
  display: flex;
  flex-direction: column;
  align-items: center;
  font:
    400 42px 'Lavi Display',
    ui-rounded,
    sans-serif;
}
.bxvs .fig {
  width: 170px;
  height: 230px;
}
.bxvs em {
  font:
    400 84px 'Lavi Display',
    ui-rounded,
    sans-serif;
  color: #ffc1da;
  font-style: normal;
}
.bxppl {
  display: flex;
  gap: 16px;
}
.bxppl .fig {
  width: 110px;
  height: 150px;
}
.bxppl div {
  text-align: center;
  font-weight: 700;
  font-size: 22px;
}
.bxbr {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
  max-width: 1300px;
}
.bxbr span {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.1);
  font-size: 22px;
  font-weight: 700;
}
.bxbr span.now {
  background: #ffc1da;
  color: #171722;
}
.bxbr span.done {
  opacity: 0.6;
}
.bxbr .av {
  width: 40px;
  height: 40px;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  box-shadow: 0 0 0 3px var(--pc, #fff);
  background: #fff;
}
.bxbr .av > * {
  width: 100% !important;
  height: 100% !important;
}
.bxtip {
  position: absolute;
  bottom: 30px;
  transform: translateX(-50%);
  padding: 10px 26px;
  border-radius: 999px;
  background: #fff;
  color: #171722;
  border: 4px solid #f2559a;
  font-size: 34px;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 8px 0 #c2337a;
}
.bxtip.a {
  left: 25%;
}
.bxtip.b {
  left: 75%;
}
@keyframes bxpop {
  from {
    transform: translate(-50%, -50%) scale(0.3);
    opacity: 0;
  }
}
@keyframes bxup {
  from {
    transform: translate(-50%, -40%);
    opacity: 0;
  }
}

.bxc {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}
.bxhd {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.bxhd b {
  font-size: 20px;
  font-weight: 900;
}
.bxhd .mhp {
  flex: 1;
  height: 14px;
  border-radius: 999px;
  background: #e9e2ea;
  overflow: hidden;
}
.bxhd .mhp i {
  display: block;
  height: 100%;
  background: #2bb673;
  transition: width 0.2s;
}
.bxdg {
  display: flex;
  gap: 8px;
}
.bxdg button {
  flex: 1;
  height: 54px;
  border-radius: 16px;
  border: 0;
  font-size: 18px;
  font-weight: 900;
  background: #e9eef7;
  color: #1b2a4a;
  box-shadow: 0 4px 0 #b9c4d8;
}
.bxdg button:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #b9c4d8;
}
.bxpads {
  flex: 1;
  display: flex;
  gap: 10px;
  min-height: 260px;
}
.bxpad {
  flex: 1;
  border-radius: 26px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #fff;
  font-weight: 900;
  touch-action: none;
  box-shadow: 0 7px 0 rgba(0, 0, 0, 0.35);
  background: linear-gradient(var(--pc, #e5322b), color-mix(in srgb, var(--pc, #e5322b) 60%, #000));
}
.bxpad b {
  font-size: 30px;
}
.bxpad span {
  font-size: 16px;
  line-height: 1.35;
  opacity: 0.9;
  text-align: center;
  padding: 0 8px;
}
.bxpad.dn {
  transform: translateY(4px);
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.35);
  filter: brightness(1.15);
}
.bxc.guard .bxpad {
  background: linear-gradient(#5b6a96, #2c355a);
}
.bxmash {
  flex: 1;
  border-radius: 30px;
  display: grid;
  place-items: center;
  background: linear-gradient(#ffd447, #f5b800);
  color: #171722;
  font-size: 48px;
  font-weight: 900;
  box-shadow: 0 7px 0 #a87d00;
  touch-action: none;
}
.bxmash.dn {
  transform: translateY(4px);
}
.bxinfo {
  font-size: 19px;
  font-weight: 700;
  text-align: center;
  min-height: 30px;
  line-height: 30px;
  border-radius: 999px;
}
.bxinfo.good {
  background: #d9f6e4;
  color: #14663c;
}
.bxinfo.bad {
  background: #ffd9e2;
  color: #a0143c;
}
.bxvsbar {
  display: flex;
  align-items: center;
  gap: 10px;
}
.bxvsbar em {
  flex: none;
  min-width: 58px;
  text-align: center;
  font:
    600 19px 'Lavi Display',
    Fredoka,
    sans-serif;
  font-style: normal;
  color: #c2337a;
}
.bxvsbar span {
  flex: 1;
  min-width: 0;
  display: grid;
  grid-template-columns: 38px 1fr;
  column-gap: 7px;
  align-items: center;
}
.bxvsbar span.foe {
  grid-template-columns: 1fr 38px;
}
.bxvsbar .av {
  grid-row: 1/3;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  overflow: hidden;
  display: grid;
  background: #fff;
  box-shadow: 0 0 0 2px var(--pc);
}
.bxvsbar .foe .av {
  grid-column: 2;
  box-shadow: 0 0 0 2px var(--foe);
}
.bxvsbar .av > * {
  width: 100% !important;
  height: 100% !important;
}
.bxvsbar b {
  font-size: 15px;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bxvsbar .foe b {
  grid-column: 1;
  grid-row: 1;
  text-align: right;
}
.bxvsbar .foe .mhp {
  grid-column: 1;
  transform: scaleX(-1);
}
.bxvsbar .mhp {
  height: 13px;
  border-radius: 999px;
  background: #fff;
  overflow: hidden;
  box-shadow: inset 0 0 0 1px #f3c6da;
}
.bxvsbar .mhp i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: #2bb673;
  transition: width 0.2s;
}
.bxvsbar .mhp i.mid {
  background: #f2a03d;
}
.bxvsbar .mhp i.low {
  background: #e0315a;
}
.bxpad {
  position: relative;
  overflow: hidden;
}
.bxglove {
  width: min(78%, 170px);
  max-height: 46%;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 8px 8px rgba(80, 0, 40, 0.35));
  transition: transform 0.15s;
}
.bxpad[data-h='R'] .bxglove {
  scale: -1 1;
}
.bxpad.dn .bxglove {
  transform: translateY(8px) scale(0.95);
}
.bxpad.jab .bxglove {
  animation: bxjab 0.28s ease-out;
}
.bxpad.hook .bxglove {
  animation: bxhook 0.34s ease-out;
}
.bxpad.upper .bxglove {
  animation: bxupper 0.34s ease-out;
}
.bxpad::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
}
.bxpad.landed::after {
  background: radial-gradient(circle at 50% 35%, #fff, rgba(255, 255, 255, 0) 65%);
  animation: bxflash 0.45s ease-out;
}
.bxpad.off .bxglove {
  filter: grayscale(0.5) drop-shadow(0 8px 8px rgba(80, 0, 40, 0.35));
}
.bxc.hurt {
  animation: bxhurt 0.32s ease-out;
}
@keyframes bxjab {
  40% {
    transform: translateY(-22px) scale(1.18);
  }
}
@keyframes bxhook {
  40% {
    transform: translate(26px, -12px) rotate(28deg) scale(1.15);
  }
}
@keyframes bxupper {
  25% {
    transform: translateY(20px);
  }
  60% {
    transform: translateY(-52px) scale(1.15);
  }
}
@keyframes bxflash {
  from {
    opacity: 0.85;
  }
}
@keyframes bxhurt {
  0% {
    box-shadow: 0 0 0 14px rgba(224, 49, 90, 0.55);
  }
  25% {
    transform: translateX(-9px);
  }
  60% {
    transform: translateX(7px);
  }
}
.bxopt {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin: 8px 0;
}
.bxopt button {
  flex: 1;
  max-width: 110px;
  padding: 12px 0;
  border-radius: 14px;
  border: 0;
  font-size: 17px;
  font-weight: 900;
  background: #e9eef7;
  color: #1b2a4a;
}
.bxopt button.on {
  background: #ffc1da;
  color: #171722;
  box-shadow: 0 0 0 3px #171722;
}
.bxlist {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  max-width: 340px;
  margin-top: 8px;
}
.bxlist div {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 17px;
}
.bxlist div b {
  margin-left: auto;
}
.bxlist .av {
  width: 30px;
  height: 30px;
}
`);
// Boxing: builds the ring
/* the ring */
function build(el, T) {
  const cv = el.querySelector('canvas.bxcv'),
    C = K.canvasTex;
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  R.toneMapping = T.ACESFilmicToneMapping;
  R.setScissorTest(true);
  const scene = Object.assign(new T.Scene(), { skipUnready: true });
  scene.background = new T.Color('#140b18');
  scene.fog = new T.Fog('#140b18', 9, 26);
  scene.add(new T.HemisphereLight('#ffe9f6', '#2a1238', 1.1));
  const spot = new T.SpotLight('#fff3dc', 60, 20, 0.7, 0.5);
  spot.position.set(0, 9, 0);
  spot.target.position.set(0, 0, 0);
  scene.add(spot, spot.target);
  const key = new T.DirectionalLight('#ffffff', window.finishLook ? 1.5 : 0.9);
  key.position.set(3, 6, 4);
  scene.add(key);
  try {
    window.finishLook?.(T, R, scene, {
      ds: 1,
      env: 0.3,
      night: 1,
      cast: 1,
      maxR: 6,
      fin: 0,
      once: 1,
      bb: 0.3,
      inten: 0.8,
      sun: { light: key, w: 4.4, h: 4.4, at: [0, 0, 0], dist: 9, deep: 8, nb: 0.02 },
    });
  } catch (e) {
    console.warn('gfin', e);
  }
  const floor = new T.Mesh(
    new T.BoxGeometry(6.4, 0.5, 6.4),
    new T.MeshLambertMaterial({
      map: C(T, 1024, 1024, (x, w, h) => {
        x.scale(2, 2);
        w /= 2;
        h /= 2;
        x.fillStyle = '#2f5fb8';
        x.fillRect(0, 0, w, h);
        x.fillStyle = '#3a6fd0';
        x.fillRect(24, 24, w - 48, h - 48);
        x.strokeStyle = 'rgba(255,255,255,.25)';
        x.lineWidth = 10;
        x.beginPath();
        x.arc(w / 2, h / 2, 110, 0, 7);
        x.stroke();
        x.fillStyle = 'rgba(255,255,255,.3)';
        x.font = '900 64px system-ui';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        // star, reads the same from both corners
        x.fillStyle = 'rgba(255,255,255,.28)';
        x.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 34 : 80,
            an = -Math.PI / 2 + (i * Math.PI) / 5;
          x.lineTo(w / 2 + r * Math.cos(an), h / 2 + r * Math.sin(an));
        }
        x.closePath();
        x.fill();
        // the name on all four sides, each readable from the opposite side: that is where the cameras are
        x.font = '600 40px "Lavi Display",Fredoka,system-ui';
        x.fillStyle = 'rgba(255,255,255,.5)';
        for (let i = 0; i < 4; i++) {
          x.save();
          x.translate(w / 2, h / 2);
          x.rotate((i * Math.PI) / 2);
          x.fillText('LAVI GAMES', 0, -196);
          x.restore();
        }
      }),
    }),
  );
  floor.position.y = -0.25;
  scene.add(floor);
  const apron = new T.Mesh(new T.BoxGeometry(7.2, 0.9, 7.2), new T.MeshLambertMaterial({ color: '#1b1a2c' }));
  apron.position.y = -0.7;
  scene.add(apron);
  const postM = [
      new T.MeshLambertMaterial({ color: '#e5322b' }),
      new T.MeshLambertMaterial({ color: '#3d7bff' }),
      new T.MeshLambertMaterial({ color: '#e9eef7' }),
    ],
    ropeM = ['#3d7bff', '#ffffff', '#ff4f9a'].map(
      c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.35 }),
    ),
    padM = ['#ff4f9a', '#ffffff', '#3d7bff', '#ffffff'].map(
      c => new T.MeshStandardMaterial({ color: c, roughness: 0.45 }),
    ),
    beamM = ['#ff8fc4', '#9fc4ff'].map(
      c =>
        new T.MeshBasicMaterial({
          map: C(T, 8, 128, (x, w, h) => {
            const g = x.createLinearGradient(0, 0, 0, h);
            g.addColorStop(0, 'rgba(255,255,255,.95)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            x.clearRect(0, 0, w, h);
            x.fillStyle = g;
            x.fillRect(0, 0, w, h);
          }),
          color: c,
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
          fog: false,
          blending: T.AdditiveBlending,
          side: T.DoubleSide,
        }),
    );
  const cs = [
    [-3, -3],
    [3, -3],
    [3, 3],
    [-3, 3],
  ];
  const beams = [],
    near = (scene.userData.near = []);
  cs.forEach((c, i) => {
    const p = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 1.6, 10), postM[i === 0 ? 0 : i === 2 ? 1 : 2]);
    p.position.set(c[0], 0.8, c[1]);
    scene.add(p);
    // a soft pad in the corner, and a stage light above it
    const pad = new T.Mesh(new T.BoxGeometry(0.34, 1.05, 0.2), padM[i]);
    pad.position.set(c[0] * 0.955, 0.86, c[1] * 0.955);
    pad.rotation.y = Math.atan2(c[0], c[1]);
    scene.add(pad);
    const beam = new T.Mesh(new T.CylinderGeometry(0.12, 1.5, 7, 20, 1, true), beamM[i % 2]);
    beam.position.set(c[0] * 1.7, 4.2, c[1] * 1.7);
    beam.rotation.set(c[1] * 0.07, 0, -c[0] * 0.07);
    scene.add(beam);
    beams.push(beam);
  });
  for (let i = 0; i < 4; i++) {
    const a = cs[i],
      b = cs[(i + 1) % 4];
    for (const [n, y] of [0.5, 0.9, 1.3].entries()) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
        r = new T.Mesh(new T.CylinderGeometry(0.032, 0.032, len, 8), ropeM[n]);
      r.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2);
      r.rotation.set(Math.PI / 2, 0, 0);
      r.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
      r.rotation.order = 'YXZ';
      r.rotation.set(Math.PI / 2, Math.atan2(b[0] - a[0], b[1] - a[1]), 0);
      scene.add(r);
      // the side the winner's picture is taken from
      if (i === 1) near.push(r);
    }
  }
  const crowd = C(
    T,
    1024,
    256,
    (x, w, h) => {
      // rows of little fans: shirts, heads, hair, a few waving arms
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#3a2350');
      g.addColorStop(1, '#1d1230');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      const sh = ['#ff5fa2', '#3dc6f0', '#ffd84a', '#7bd34d', '#ffffff', '#ff8a3d', '#a46cff', '#F2559A', '#5fd0c0'],
        sk = ['#F6D2B8', '#E8B48F', '#C98A62', '#8D5A3B', '#5E3B26'],
        hr = ['#2b1a12', '#5a3418', '#a0642a', '#e2c07a', '#1a1a1a', '#7a2a1a'];
      for (let r = 0; r < 6; r++) {
        const y = 20 + r * 40,
          sc = 0.8 + r * 0.06;
        for (let i = 0; i < 34; i++) {
          const X = i * 30.5 + (r % 2) * 15 + (Math.random() - 0.5) * 6,
            c = sh[(Math.random() * sh.length) | 0];
          x.globalAlpha = 0.55 + r * 0.07;
          x.fillStyle = c;
          x.beginPath();
          x.roundRect
            ? x.roundRect(X - 10 * sc, y + 10 * sc, 20 * sc, 18 * sc, 6 * sc)
            : x.rect(X - 10 * sc, y + 10 * sc, 20 * sc, 18 * sc);
          x.fill();
          if (Math.random() < 0.18) {
            x.strokeStyle = c;
            x.lineWidth = 4 * sc;
            x.lineCap = 'round';
            x.beginPath();
            x.moveTo(X + 8 * sc, y + 13 * sc);
            x.lineTo(X + 14 * sc, y - 2 * sc);
            x.stroke();
          }
          x.fillStyle = sk[(Math.random() * sk.length) | 0];
          x.beginPath();
          x.arc(X, y + 4 * sc, 7.5 * sc, 0, 7);
          x.fill();
          x.fillStyle = hr[(Math.random() * hr.length) | 0];
          x.beginPath();
          x.arc(X, y + 2 * sc, 7.8 * sc, Math.PI * 1.05, Math.PI * 1.95);
          x.fill();
        }
      }
      x.globalAlpha = 1;
    },
    true,
  );
  crowd.repeat.set(3, 2);
  const ring = new T.Mesh(
    new T.CylinderGeometry(14, 16, 9, 40, 1, true),
    new T.MeshBasicMaterial({ map: crowd, side: T.BackSide }),
  );
  ring.position.y = 2.5;
  scene.add(ring);
  if (window.SceneryPainter) {
    // a rendered crowd, dimmed so the boxers stand out
    const put = im => {
        const c = document.createElement('canvas');
        c.width = 2048;
        c.height = 594;
        const x = c.getContext('2d');
        x.drawImage(im, 0, 0, 2048, 594);
        const g = x.createLinearGradient(0, 0, 0, 594);
        g.addColorStop(0, '#4b3f78');
        g.addColorStop(0.55, '#8679b4');
        g.addColorStop(1, '#a093cc');
        x.globalCompositeOperation = 'multiply';
        x.fillStyle = g;
        x.fillRect(0, 0, 2048, 594);
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.repeat.set(3, 1);
        t.anisotropy = 8;
        ring.material.map = t;
        ring.material.needsUpdate = true;
        crowd.dispose();
      },
      im = SceneryPainter.plate('arena', put);
    if (im) put(im);
  }
  // flashes on the crowd
  const glove = col => {
    const m = new T.Mesh(
      new T.SphereGeometry(0.15, 18, 14),
      new T.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.05, emissive: '#000000' }),
    );
    m.scale.set(1, 0.9, 1.2);
    const cuff = new T.Mesh(
      new T.CylinderGeometry(0.08, 0.08, 0.1, 12),
      new T.MeshLambertMaterial({ color: '#2b2a4a' }),
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.z = 0.14;
    m.add(cuff);
    scene.add(m);
    return m;
  };
  const star = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    x.translate(64, 64);
    x.fillStyle = '#FFD447';
    x.beginPath();
    for (let i = 0; i < 20; i++) {
      const r = i % 2 ? 26 : 60,
        a = (i * Math.PI) / 10;
      x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(0, 0, 22, 0, 7);
    x.fill();
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
    s.visible = false;
    s.renderOrder = 5;
    scene.add(s);
    return s;
  };
  // little round lights: camera flashes in the crowd, and sweat flying off a good punch
  const dotT = C(T, 64, 64, x => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,.75)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.clearRect(0, 0, 64, 64);
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  });
  const dot = add => {
    const d = new T.Sprite(
      new T.SpriteMaterial({
        map: dotT,
        transparent: true,
        depthWrite: false,
        fog: false,
        blending: add ? T.AdditiveBlending : T.NormalBlending,
      }),
    );
    d.visible = false;
    scene.add(d);
    return d;
  };
  const flashes = Array.from({ length: 16 }, () => dot(true)),
    drops = Array.from({ length: 28 }, () => dot(false));
  const paper = Array.from({ length: 70 }, (_, i) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(0.07, 0.11),
      new T.MeshBasicMaterial({
        color: ['#ff4f9a', '#ffffff', '#3dc6f0', '#ffd84a', '#7bd34d', '#a46cff'][i % 6],
        side: T.DoubleSide,
        fog: false,
      }),
    );
    m.visible = false;
    scene.add(m);
    return m;
  });
  W = {
    T,
    R,
    scene,
    beams,
    crowdRing: ring,
    flashes,
    drops,
    paper,
    el,
    cv,
    cams: [new T.PerspectiveCamera(58, 8 / 9, 0.05, 60), new T.PerspectiveCamera(58, 8 / 9, 0.05, 60)],
    gl: {},
    glove,
    stars: [star(), star()],
    fx: [],
    seen: new Set(),
    react: {},
    fall: {},
    fid: null,
  };
  W.F = K.figs(W);
  W.raf = requestAnimationFrame(loop);
  return W;
}

// Boxing: how a boxer stands, punches and falls
const dz = i => (i === 0 ? 1 : -1); // fighter a stands at +z facing -z; b at -z facing +z
/* where a glove is: fighter i, hand 'L'|'R', given the fighter's current moves */
function box3(f, s, i, t, now, down, rc, ph) {
  // pick the clip for one boxer from the fight log
  const B = W.b3 || (W.b3 = {}),
    b = B[s] || (B[s] = {}),
    go = (k, n, o) => {
      if (b.k === k) return;
      b.k = k;
      GamePlayers3d.act(W, s, n, Object.assign({ then: 'guard' }, o || {}));
    };
  if (ph === 'result' && f.res) return go('res' + f.id, f.res.w === s ? 'celebrate' : 'sulk', { then: 'stay' });
  if (down) return go('down' + (f.down.k || f.down.t0), 'down', { then: 'stay' });
  if (f.down) return go('dw' + (f.down.k || f.down.t0), 'cheer');
  // the one still standing
  if (b.k && b.k.startsWith('dw')) b.k = '';
  const a = f.acts.filter(x => x.s === s && ['jab', 'hook', 'upper'].includes(x.type)).pop();
  const sa = b.sa || (b.sa = {});
  if (a && !sa[a.k]) sa[a.k] = now;
  // the TV often hears of a punch only as it lands, so time it from when the TV first sees it
  if (a && ((t < a.land + 300 && t > a.t0 - 60) || now - sa[a.k] < 450))
    return go('p' + a.k, a.type + '_' + (a.h === 'L' ? 'L' : 'R')); // punch first
  const pr = W.figures3D && W.figures3D[s];
  if (rc && !(b.k && b.k[0] === 'p' && pr && pr.act)) return go('hit' + rc.t, 'hit'); // a punch already flying finishes
  const dg = f.dodge[s];
  if (dg && dg.until > t) return go('dg' + dg.until, dg.d === 'R' ? 'dodge_R' : 'dodge_L');
  if (
    !b.k ||
    b.k === 'res' ||
    b.k.startsWith('down') ||
    (b.k.startsWith('hit') && !rc) ||
    (b.k.startsWith('dg') && !(dg && dg.until > t))
  ) {
    b.k = 'g';
    GamePlayers3d.act(W, s, 'guard', { then: 'guard' });
  }
}
/* down on the floor: legs out, leaning on the hands, head going round; then up again. The other boxer steps back meanwhile */
const SEATED = 0.09;
/* down on the floor: legs out, leaning on the hands, head going round; then up again. The other boxer steps back meanwhile */
function knock3(f, s, i, z, g, t, now, down) {
  const r = W.figures3D && W.figures3D[s],
    K = (W.kn = W.kn || {})[s] || (W.kn[s] = { e: 0, b: 0, t: now }),
    h = Math.min(0.05, (now - K.t) / 1000);
  K.t = now;
  if (!r) return;
  K.e = clamp(K.e + (down ? h / 0.55 : -h / 0.45), 0, 1);
  K.b = clamp(K.b + (f.down && !down ? h / 0.7 : -h / 0.5), 0, 1);
  const e = K.e * K.e * (3 - 2 * K.e),
    b = K.b * K.b * (3 - 2 * K.b);
  if (b) {
    g.position.z += z * 0.62 * b;
    g.position.y += Math.abs(Math.sin(K.b * Math.PI * 2)) * 0.05;
  }
  if (!e) {
    if (K.on) {
      K.on = 0;
      r.p.over = null;
    }
    return;
  }
  K.on = 1;
  const d = Math.sin(now / 430),
    c = Math.cos(now / 430),
    y = [['x', 0]];
  r.p.over = {
    thighL: [
      ['x', -88 * e],
      ['z', 12 * e],
    ],
    thighR: [
      ['x', -124 * e],
      ['z', -12 * e],
    ],
    shinL: [['x', 2 * e]],
    shinR: [['x', 72 * e]],
    footL: y,
    footR: y,
    spine: [['x', 14 * e]],
    chest: [
      ['x', 8 * e],
      ['z', 3 * d * e],
    ],
    neck: [
      ['x', -10 * e],
      ['z', 6 * d * e],
    ],
    head: [
      ['x', (8 + 6 * c) * e],
      ['z', 10 * d * e],
    ],
    upper_armL: [
      ['x', 42 * e],
      ['z', 10 * e],
    ],
    upper_armR: [
      ['x', 42 * e],
      ['z', -10 * e],
    ],
  };
  const hips = r.p.bones.hips.getWorldPosition(new W.T.Vector3()).y - r.wrap.getWorldPosition(new W.T.Vector3()).y;
  g.position.y += (SEATED - hips - g.position.y) * e;
  g.position.x = W.dx[i] - 0.12 * z;
  g.position.z += z * 0.12 * e;
}
function glovePos(f, i, h, t, guard, dodgeX) {
  const z = dz(i),
    side = (h === 'R' ? 1 : -1) * (i === 0 ? 1 : -1),
    base = [dodgeX, 0, z * GAP];
  let lat = side * 0.2,
    up = guard ? 1.5 : 1.25,
    fwd = guard ? 0.28 : 0.36;
  // the newest punch by this hand still moving
  const a = f.acts
    .filter(x => x.s === (i === 0 ? f.a : f.b) && x.h === h && ['jab', 'hook', 'upper'].includes(x.type))
    .pop();
  if (a) {
    const wind = a.land - a.t0,
      k = (t - a.t0) / wind,
      back = (t - a.land) / 220;
    if (k >= 0 && back < 1) {
      const ext = k < 0.45 ? -0.25 * (k / 0.45) : k < 1 ? -0.25 + 1.25 * ((k - 0.45) / 0.55) : 1 - back,
        e = clamp(ext, -0.3, 1);
      if (a.type === 'jab') {
        fwd = 0.36 + e * 1.35;
        up = 1.25 + Math.max(0, e) * 0.32;
        lat = side * (0.2 - Math.max(0, e) * 0.14);
      }
      if (a.type === 'hook') {
        fwd = 0.36 + Math.max(0, e) * 1.2;
        lat = side * (0.2 + Math.sin(clamp(e, 0, 1) * Math.PI) * 0.45 - Math.max(0, e) * 0.16);
        up = 1.4 + (e < 0 ? 0.1 : 0);
      }
      if (a.type === 'upper') {
        fwd = 0.36 + Math.max(0, e) * 1.15;
        up = 1.25 - (e < 0 ? -e * 1.4 : 0) + Math.max(0, e) * 0.32 - (k < 0.5 ? 0.2 : 0);
        lat = side * 0.14;
      }
    }
  }
  return [base[0] + lat * (i === 0 ? 1 : -1) * (i === 0 ? 1 : -1), up, base[2] - z * fwd];
}

// Boxing: the crowd, sweat and the camera
/* the lights, the crowd's cameras, flying sweat and the winner's confetti */
function lively(now, result) {
  const dt = Math.min(0.05, (now - (W.fxT || now)) / 1000);
  W.fxT = now;
  const loud = W.loud && now - W.loud < 1500 ? 1 - (now - W.loud) / 1500 : 0;
  W.beams.forEach((b, i) => {
    b.rotation.y = Math.sin(now / 1700 + i * 1.7) * 0.3;
    b.material.opacity = 0.17 + loud * 0.2 + (result ? 0.08 : 0);
  });
  W.crowdRing.position.y = 2.5 + Math.abs(Math.sin(now / 130)) * 0.16 * Math.max(loud, result ? 0.7 : 0);
  for (const s of W.flashes) {
    const u = s.userData;
    if (!u.t && Math.random() < dt * (0.06 + loud * 2.4 + (result ? 1.4 : 0))) {
      const a = Math.random() * Math.PI * 2;
      u.t = now;
      s.position.set(Math.cos(a) * 12.5, 1.2 + Math.random() * 3.6, Math.sin(a) * 12.5);
    }
    const k = u.t ? (now - u.t) / 190 : 1;
    s.visible = k < 1;
    if (k >= 1) u.t = 0;
    else s.scale.setScalar(1.5 * Math.sin(Math.PI * (0.15 + 0.85 * k)));
  }
  for (const d of W.drops) {
    const u = d.userData;
    if (!u.life) continue;
    u.life -= dt;
    if (u.life <= 0) {
      u.life = 0;
      d.visible = false;
      continue;
    }
    u.v.y -= 6 * dt;
    d.position.addScaledVector(u.v, dt);
    d.material.opacity = Math.min(1, u.life * 4);
  }
  W.paper.forEach((m, i) => {
    if (!result) {
      m.visible = false;
      m.userData.on = 0;
      return;
    }
    if (!m.userData.on) {
      m.userData.on = 1;
      m.visible = true;
      m.position.set((Math.random() - 0.3) * 3, 2.4 + Math.random() * 3, (Math.random() - 0.5) * 5);
    }
    m.position.y -= dt * (0.7 + (i % 5) * 0.12);
    m.position.x += Math.sin(now / 400 + i) * dt * 0.3;
    m.rotation.set(now / 300 + i, now / 420 + i * 2, 0);
    if (m.position.y < 0.05) m.position.y = 3.4 + Math.random();
  });
}
function sweat(at, dir, n) {
  let left = n;
  for (const d of W.drops) {
    if (!left) break;
    const u = d.userData;
    if (u.life) continue;
    left--;
    u.life = 0.35 + Math.random() * 0.3;
    u.v = new W.T.Vector3((Math.random() - 0.5) * 3, 0.8 + Math.random() * 2, dir * (0.4 + Math.random() * 1.8));
    d.position.set(at.x + (Math.random() - 0.5) * 0.2, at.y + (Math.random() - 0.5) * 0.2, at.z);
    d.scale.setScalar(0.035 + Math.random() * 0.05);
    d.visible = true;
  }
}
/* one picture for everybody: both boxers before the bell, the winner after it */
function wideShot(p, f, ids, now, w, h) {
  const cam = W.cams[0],
    tall = w / h < 1.15;
  cam.aspect = w / h;
  if (p.phase === 'result') {
    const win = f.res.w === 'draw' ? null : f.res.w,
      k = clamp((now - W.resT) / 900, 0, 1),
      e = 1 - Math.pow(1 - k, 3);
    const z0 = win ? 0.62 : 0;
    cam.fov = tall ? 58 : 42;
    cam.position.set(4.6 - e * 0.75, 1.08 + (1 - e) * 0.7, z0 - 0.35);
    cam.lookAt(0.2, tall ? 1.3 : 0.98, tall ? z0 : z0 - 0.75);
  } else {
    const u = (now - W.introT) / 1000;
    cam.fov = tall ? 66 : 40;
    cam.position.set(4.6 - Math.min(u, 6) * 0.16, 1.35, Math.sin(u * 0.45) * 0.5);
    cam.lookAt(0, tall ? 1 : 0.86, 0);
  }
  cam.updateProjectionMatrix();
  for (const s of ids) {
    const g3 = W.figures3D && W.figures3D[s];
    if (g3) g3.p.ghost(false);
    if (W.gl[s]) W.gl[s].L.visible = W.gl[s].R.visible = false;
  }
  for (const r of W.scene.userData.near) r.visible = p.phase !== 'result';
  W.R.setViewport(0, 0, w, h);
  W.R.setScissor(0, 0, w, h);
  W.R.render(W.scene, cam);
  for (const r of W.scene.userData.near) r.visible = true;
  cam.fov = 58;
  cam.updateProjectionMatrix();
  for (const s of ids) if (W.gl[s]) W.gl[s].L.visible = W.gl[s].R.visible = true;
}

// Boxing: one frame
const solo9 = (S, f) => {
  const b = s => !!(S.seats && S.seats[s] && S.seats[s].bot) || /^Bot /.test((S.names && S.names[s]) || '');
  const x = b(f.a),
    y = b(f.b);
  return x === y ? -1 : x ? 1 : 0;
};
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
  const S = L.state,
    p = S && S.key === 'tvbox' && S.pub,
    f = p && p.f,
    t = L.now();
  const r = W.cv.getBoundingClientRect();
  if (
    r.width &&
    (W.cv.width !== Math.round(r.width * W.R.getPixelRatio()) ||
      W.cv.height !== Math.round(r.height * W.R.getPixelRatio()))
  )
    W.R.setSize(r.width, r.height, false);
  const w = r.width || 1920,
    h = r.height || 1080;
  if (!f) {
    W.R.setViewport(0, 0, w, h);
    W.R.setScissor(0, 0, w, h);
    W.cams[0].aspect = w / h;
    W.cams[0].updateProjectionMatrix();
    W.cams[0].position.set(0, 3.2, 7);
    W.cams[0].lookAt(0, 1, 0);
    W.F.hideAll();
    W.R.render(W.scene, W.cams[0]);
    return;
  }
  const ids = [f.a, f.b],
    figs = [],
    is3D = !!(window.GamePlayers3d && GamePlayers3d.ready),
    won = p.phase === 'result' && f.res && is3D,
    wide = is3D && (p.phase === 'intro' || won);
  if (won && W.resId !== f.id) {
    W.resId = f.id;
    W.resT = now;
  }
  if (p.phase === 'intro' && W.introId !== f.id) {
    W.introId = f.id;
    W.introT = now;
  }
  lively(now, won && f.res.w !== 'draw');
  for (let i = 0; i < 2; i++) {
    const s = ids[i],
      z = dz(i),
      dg = f.dodge[s],
      dgo = dg && dg.until > t ? (dg.d === 'L' ? -1 : dg.d === 'R' ? 1 : 0) * 0.45 * (i === 0 ? 1 : -1) : 0;
    W.dx = W.dx || [0, 0];
    W.dx[i] += (dgo - W.dx[i]) * 0.35;
    const down = f.down && f.down.s === s,
      rc = W.react[s] && now - W.react[s].t < 380 ? W.react[s] : null,
      kb = rc ? Math.sin(((now - rc.t) / 380) * Math.PI) * rc.a : 0;
    const g = W.F.setFig(
      s,
      down ? 'sad' : window.GamePlayers3d && GamePlayers3d.ready ? 'guard' : 'happy',
      window.GamePlayers3d && GamePlayers3d.ready
        ? {
            h: 1.72,
            yaw: won ? Math.PI / 2 : i === 0 ? Math.PI : 0, // after the last bell they turn to the camera
            gloves: colOf(S, s),
          }
        : { h: 1.72, yaw: i === 0 ? Math.PI : 0 },
    );
    if (g && !g.isSprite && window.GamePlayers3d && GamePlayers3d.ready) box3(f, s, i, t, now, down, rc, p.phase);
    if (g) {
      if (!g.isSprite && window.GamePlayers3d && GamePlayers3d.ready) {
        const pk = W.b3 && W.b3[s] && W.b3[s].k,
          pr = W.figures3D && W.figures3D[s],
          lg = pk && pk[0] === 'p' && pr && pr.act ? 0.16 : 0;
        W.lg = W.lg || {};
        W.lg[s] = (W.lg[s] || 0) + (lg - (W.lg[s] || 0)) * 0.3;
        g.position.set(
          W.dx[i] - 0.12 * z + Math.sin(now / 520 + i * 2) * 0.07,
          Math.abs(Math.sin(now / 260 + i)) * 0.035,
          z * (0.5 + kb * 0.2 - W.lg[s] * 1.5 + Math.sin(now / 700 + i) * 0.03),
        );
      } /* step into the punch */ else g.position.set(W.dx[i], 0, z * (GAP + 0.3 + kb * 0.3));
      if (g.isSprite) {
        g.material.rotation = down
          ? (i === 0 ? 1 : -1) * Math.min(1.45, (now - (W.fall[s] || now)) / 300)
          : kb * 0.12 * (i === 0 ? 1 : -1);
        if (down) g.position.y = -0.05;
      }
    }
    if (g && !g.isSprite && window.GamePlayers3d && GamePlayers3d.ready) knock3(f, s, i, z, g, t, now, down);
    if (won && g && !g.isSprite) {
      const lead = f.res.w === 'draw' ? null : f.res.w === s,
        e = clamp((now - W.resT) / 700, 0, 1);
      if (lead === null) g.position.set(0.3, 0, z * 0.55);
      else if (lead) g.position.set(0.9 * e, g.position.y * 0.4, 0.62);
      else if (!down) g.position.set(-1.5, 0, -0.75);
      else {
        g.position.x -= 1.4;
        g.position.z = -0.6;
      }
    }
    figs.push(g);
    const gl = W.gl[s] || (W.gl[s] = { L: W.glove(colOf(S, s)), R: W.glove(colOf(S, s)) });
    for (const hd of ['L', 'R']) {
      const q = glovePos(f, i, hd, t, f.guard[s], W.dx[i]);
      if (down) {
        q[1] = 0.25;
        q[2] = z * (GAP + 0.6) + (hd === 'L' ? 0.2 : -0.2);
      }
      gl[hd].position.set(q[0], q[1], q[2]);
      gl[hd].rotation.y = i === 0 ? 0 : Math.PI;
      gl[hd].material.emissive.set(f.counter[s] > t ? '#6a5000' : '#000000');
    }
  }
  for (const s in W.gl)
    if (!ids.includes(s)) {
      W.gl[s].L.visible = W.gl[s].R.visible = false;
    } else {
      W.gl[s].L.visible = W.gl[s].R.visible = true;
    }
  W.F.hideAll(ids);
  // stars where punches land
  W.stars.forEach(st => {
    if (st.userData.t && now - st.userData.t < 300) {
      const k = (now - st.userData.t) / 300;
      st.visible = !wide;
      st.material.rotation = k * 0.7;
      st.scale.setScalar((0.35 + k * 0.45) * (st.userData.a || 1));
      st.material.opacity = 1 - k;
    } else st.visible = false;
  });
  {
    const g3 =
        window.GamePlayers3d && GamePlayers3d.ready && figs[0] && !figs[0].isSprite && figs[1] && !figs[1].isSprite,
      fd = f.down && W.fall[f.down.s],
      el = fd ? (now - W.fall[f.down.s]) / 1000 : 0;
    // slow motion on a dodge
    const sl = W.slow && now - W.slow.t < 650;
    if (W.figures3D)
      for (const s2 of ids) {
        const r2 = W.figures3D[s2];
        if (r2 && r2.p.mixer) r2.p.mixer.timeScale = sl ? 0.3 : 1;
      }
    {
      const md = document.querySelector('.bxmid');
      if (md && md.style.visibility) md.style.visibility = '';
    }
    if (g3 && wide) {
      figs.forEach(g => (g.visible = true));
      wideShot(p, f, ids, now, w, h);
      return;
    }
    if (g3 && fd && el > 0.35) {
      const cam = W.cams[0],
        sd = f.down ? (f.down.s === f.a ? 1 : -1) : 0,
        dol = Math.min(el, 5) * 0.1;
      // both heads in the picture
      cam.aspect = w / h;
      cam.fov = cam.aspect < 1.15 ? 72 : 56;
      cam.updateProjectionMatrix();
      cam.position.set(2.95 - dol * 0.3, 1.25, -sd * 0.1);
      cam.lookAt(0, 1.05, -sd * 0.22);
      const md = document.querySelector('.bxmid');
      if (md) md.style.visibility = 'hidden';
      for (const s2 of ids) {
        const r2 = W.figures3D && W.figures3D[s2];
        if (r2) r2.p.ghost(false);
        if (W.gl[s2]) W.gl[s2].L.visible = W.gl[s2].R.visible = false;
      }
      figs.forEach(g => g && (g.visible = true));
      W.R.setViewport(0, 0, w, h);
      W.R.setScissor(0, 0, w, h);
      W.R.render(W.scene, cam);
      cam.fov = 58;
      cam.updateProjectionMatrix();
      for (const s of ids)
        if (W.gl[s]) {
          W.gl[s].L.visible = W.gl[s].R.visible = true;
        }
      return;
    }
  }
  /* no scenery joining in Boxing, it made the see-through player solid dark */
  // two halves, each from behind that boxer, looking at the other one; your own body stays out of your half (gloves only)
  const solo = solo9(S, f);
  {
    const e9 = W.cv.closest('.bxtv');
    if (e9 && e9.dataset.solo !== String(solo)) e9.dataset.solo = solo;
  }
  for (let i = 0; i < 2; i++) {
    if (solo >= 0 && i !== solo) continue;
    const vw = solo >= 0 ? w : Math.ceil(w / 2),
      cam = W.cams[i],
      z = dz(i),
      x0 = i === 0 || solo >= 0 ? 0 : Math.floor(w / 2),
      shake = W.shake && W.shake[i] && now - W.shake[i] < 250 ? (Math.random() - 0.5) * 0.06 : 0;
    cam.aspect = vw / h;
    cam.fov =
      W.slow && W.slow.i === i && now - W.slow.t < 650
        ? solo >= 0 && vw > h
          ? 42
          : 52
        : solo >= 0 && vw > h
          ? 47
          : 58;
    cam.updateProjectionMatrix();
    const c3 = window.GamePlayers3d && GamePlayers3d.ready && figs[1 - i] && !figs[1 - i].isSprite;
    if (c3) {
      cam.position.set(W.dx[i] + 0.3 * z + shake, 1.92 + shake, z * 2.05);
      cam.lookAt(
        W.dx[1 - i] * 0.5,
        1.1,
        -z * 0.5,
      ); /* right in front */ /* straight behind and above your boxer: the other boxer's face shows over your head */
    } /* over your own shoulder */ else {
      cam.position.set(W.dx[i] * 0.6 + 0.12 * (i === 0 ? 1 : -1) + shake, 1.62 + shake, z * (GAP + 1.45));
      cam.lookAt(W.dx[1 - i] * 0.5, 1.25, -z * GAP);
    }
    if (figs[i]) figs[i].visible = !!c3;
    if (figs[1 - i]) figs[1 - i].visible = true; // you stay in your own half
    if (c3 && W.figures3D)
      for (const [s2, v] of [
        [ids[i], 0.5],
        [ids[1 - i], 1],
      ]) {
        const r = W.figures3D[s2];
        if (r) r.p.ghost(v < 1, 0.16);
        if (r.p.gl)
          for (const m of r.p.gl)
            if (!m.userData.ol) {
              const o = new W.T.Mesh(m.geometry, new W.T.MeshBasicMaterial({ color: '#1d1030', side: W.T.BackSide }));
              o.scale.setScalar(1.13);
              m.add(o);
              m.userData.ol = 1;
            }
      }
    if (c3) {
      for (const s2 of ids) if (W.gl[s2]) W.gl[s2].L.visible = W.gl[s2].R.visible = false;
    } else if (figs[1 - i] && !figs[1 - i].isSprite) {
      const o = W.gl[ids[1 - i]],
        me = W.gl[ids[i]];
      if (o) o.L.visible = o.R.visible = false;
      if (me) {
        me.L.visible = me.R.visible = true;
        for (const gg of [me.L, me.R]) {
          gg.position.x = W.dx[i] + (gg.position.x - W.dx[i]) * 1.9;
          gg.position.y -= 0.3;
          gg.scale.setScalar(0.7);
        }
      }
    } // the other boxer wears their own gloves; yours sit low and wide so you can see them
    W.R.setViewport(x0, 0, vw, h);
    W.R.setScissor(x0, 0, vw, h);
    W.R.render(W.scene, cam);
  }
  figs.forEach(g => g && (g.visible = true));
  for (const s of ids)
    if (W.gl[s]) {
      W.gl[s].L.visible = W.gl[s].R.visible = true;
      W.gl[s].L.scale.setScalar(1);
      W.gl[s].R.scale.setScalar(1);
    }
}

// Boxing: the punch and the bell
function thump(v) {
  if (v >= 0.5) attempt(() => window.PP?.hit('punch', v));
  /* hit */ try {
    const a = L.ac && L.ac();
    if (!a || L.muted) return;
    const n = a.currentTime,
      o = a.createOscillator(),
      g = a.createGain();
    o.frequency.setValueAtTime(140, n);
    o.frequency.exponentialRampToValueAtTime(50, n + 0.12);
    g.gain.setValueAtTime(0.5 * v, n);
    g.gain.exponentialRampToValueAtTime(0.001, n + 0.16);
    o.connect(g).connect(a.destination);
    o.start(n);
    o.stop(n + 0.18);
    const b = a.createBuffer(1, Math.floor(a.sampleRate * 0.05), a.sampleRate),
      ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 4);
    const s = a.createBufferSource();
    s.buffer = b;
    const gg = a.createGain();
    gg.gain.value = 0.5 * v;
    s.connect(gg).connect(a.destination);
    s.start(n);
  } catch (error) {
    report(error);
  }
}
function bell() {
  try {
    const a = L.ac && L.ac();
    if (!a || L.muted) return;
    const n = a.currentTime;
    for (const fr of [880, 1320, 2210]) {
      const o = a.createOscillator(),
        g = a.createGain();
      o.frequency.value = fr;
      g.gain.setValueAtTime(0.18, n);
      g.gain.exponentialRampToValueAtTime(0.001, n + 1.6);
      o.connect(g).connect(a.destination);
      o.start(n);
      o.stop(n + 1.7);
    }
  } catch (error) {
    report(error);
  }
}

// Boxing: rounds and results
function sync(S) {
  const p = S.pub,
    f = p.f;
  if (!f) return;
  if (W.fid !== f.id) {
    W.fid = f.id;
    W.seen = new Set(f.acts.map(a => a.k + ':' + (a.res || '')));
    W.react = {};
    W.fall = {};
    W.run = {};
    W.fx = [];
  }
  if (W.ph !== p.phase) {
    if (p.phase === 'fight' && W.ph !== 'down') bell();
    if (p.phase === 'result') {
      bell();
      L.sfx('win');
    }
    W.ph = p.phase;
  }
  if (f.down && !W.fall[f.down.s]) {
    W.loud = performance.now() + 900;
    W.fall[f.down.s] = performance.now();
    thump(1.4);
  }
  if (!f.down) W.fall = {};
  const now = performance.now();
  for (const a of f.acts) {
    const key = a.k + ':' + (a.res || '');
    if (!a.res || W.seen.has(key)) continue;
    W.seen.add(key);
    const di = a.s === f.a ? 1 : 0,
      d = di === 0 ? f.a : f.b; // the one being punched
    if (['hit', 'big', 'counter', 'break'].includes(a.res)) {
      W.react[d] = { t: now, a: a.res === 'hit' ? 0.5 : 1 };
      W.shake = W.shake || [0, 0];
      W.shake[di] = now;
      const st = W.stars[di],
        big = a.res !== 'hit';
      st.userData.t = now;
      st.userData.a = big ? 1.5 : 1;
      const run = (W.run = W.run || {}),
        mine = (run[a.s] = run[a.s] && now - run[a.s].t < 2600 ? run[a.s] : { n: 0 });
      mine.n++;
      mine.t = now;
      run[d] = null;
      if (big) W.loud = now;
      st.position.set(0, 1.5, (di === 0 ? 1 : -1) * (window.GamePlayers3d && GamePlayers3d.ready ? 0.5 : GAP));
      sweat(st.position, di === 0 ? 1 : -1, big ? 14 : 6);
      thump(a.res === 'hit' ? 0.7 : 1.2);
    }
    if (a.res === 'dodged') W.slow = { t: now, i: di }; // the one who dodged
    if (a.res === 'blocked') thump(0.3);
    const txt =
      a.res === 'counter'
        ? ['counter', 'COUNTER!']
        : a.res === 'dodged'
          ? ['dodge', 'DODGE!']
          : a.res === 'blocked'
            ? ['block', 'Blocked']
            : a.res === 'break'
              ? ['break', 'Guard break!']
              : a.res === 'up'
                ? ['dodge', 'Back up!']
                : a.res === 'big'
                  ? ['big', a.type === 'upper' ? 'Uppercut!' : 'Hook!']
                  : a.res === 'hit'
                    ? ['hit', 'Pow!']
                    : null;
    const row = W.run && W.run[a.s] && W.run[a.s].n;
    if (txt)
      W.fx.push({
        side: a.res === 'dodged' || a.res === 'blocked' ? (di === 0 ? 'b' : 'a') : di === 0 ? 'b' : 'a',
        cls: txt[0],
        txt: txt[1],
        more: ['hit', 'big', 'counter', 'break'].includes(a.res) && row > 2 ? `${row} in a row!` : '',
        t: now,
        k: a.k,
      });
    if (a.res === 'dodged') {
      L.sfx('whoosh');
    }
  }
  W.fx = W.fx.filter((x, i) => now - x.t < 900 && !W.fx.slice(i + 1).some(y => y.side === x.side)); // the newest word only
}
function dispose() {
  attempt(() => {
    cancelAnimationFrame(W.raf);
    W.R.dispose();
    W.R.forceContextLoss?.();
  });
  W = null;
}

// Boxing: the score on the big screen
const clock = ms => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
function bracket(S, p) {
  if (p.mode !== 'bracket') return '';
  const all = (p.pairs || []).map(
    (pr, i) =>
      `<span class="${i === p.fi ? 'now' : i < p.fi ? 'done' : ''}">${pr.map(s => `<i style="--pc:${colOf(S, s)}">${L.av(s)}</i>${playerName(S, s)}`).join(' vs ')}</span>`,
  );
  if (p.bye) all.push(`<span>${L.av(p.bye)} ${playerName(S, p.bye)} waits for the next round</span>`);
  return `<h2>${p.pool.length === 2 && !p.bye ? 'The final' : 'Round ' + p.rnd}</h2><div class="bxbr">${all.join('')}</div>`;
}
function hud(S) {
  const p = S.pub,
    f = p.f,
    ph = p.phase,
    t = L.now();
  if (ph === 'setup')
    return `<div class="bxcard"><h1>Boxing</h1><p>${p.mode === 'fight' ? `${p.nRounds} round${p.nRounds > 1 ? 's' : ''}.` : `A knockout bracket of one-round fights for ${p.P.length}.`} Your phone is your gloves: tap left or right to jab, swipe up for an uppercut, sideways for a hook, hold both to guard. Tilt or tap the arrows to dodge, then punch right away for a counter.</p>
      <div class="bxppl">${p.P.map(s => `<div>${L.fig(s, 'happy')}${playerName(S, s)}</div>`).join('')}</div><p class="pill">${playerName(S, p.P[0])} presses Start</p></div>`;
  if (!f) return '';
  const bar = (s, c) => {
    const hp = f.hp[s],
      mx = f.max[s];
    return `<div class="bxbar ${c}" style="--pc:${colOf(S, s)}">${L.av(s)}<div class="in"><div class="nm">${playerName(S, s)}<i>${f.kd[s] ? `down ${f.kd[s]}` : ''}</i></div><div class="bxhp"><u style="width:${mx}%"></u><s style="width:${hp}%"></s><b class="${hp < 30 ? 'low' : hp < 60 ? 'mid' : ''}" style="width:${hp}%"></b></div></div></div>`;
  };
  const top =
    (ph === 'fight' || ph === 'bell' || ph === 'down' ? `<div class="bxmid"></div>` : '') +
    bar(f.a, 'a') +
    bar(f.b, 'b') +
    `<div class="bxclock"><small>Round ${f.round} of ${f.rounds}</small><b>${ph === 'fight' ? clock(f.rEnd - t) : ph === 'down' ? clock(f.down.pause) : ph === 'result' ? 'Final' : clock(/* the full time before a round */ p.mode === 'fight' ? 60000 : 75000)}</b></div>`;
  if (ph === 'intro')
    return (
      top +
      `<div class="bxface"><div class="a" style="--pc:${colOf(S, f.a)}">${playerName(S, f.a)}</div><em>VS</em><div class="b" style="--pc:${colOf(S, f.b)}">${playerName(S, f.b)}</div></div>${p.mode === 'bracket' ? `<div class="bxnext">${bracket(S, p)}</div>` : ''}`
    );
  if (ph === 'bell') return top + `<div class="bxbig"><b>ROUND ${f.round}</b><span>Get ready!</span></div>`;
  if (ph === 'down') {
    const d = f.down,
      c = d.s === f.a ? 'a' : 'b',
      n = Math.min(10, Math.max(1, Math.floor((t - d.t0) / 1000)));
    return (
      top +
      `<div class="bxcount ${c}"><b>${d.tko ? 'T.K.O.' : n}</b><span>${d.tko ? 'Three knockdowns!' : 'Mash your phone to get up!'}</span></div>`
    );
  }
  if (ph === 'result' && f.res) {
    const r = f.res,
      w = r.w === 'draw' ? null : r.w;
    return (
      top +
      `<div class="bxcard bxwin"><h2>${r.how === 'KO' ? 'Knockout' : r.how === 'TKO' ? 'Three knockdowns' : w ? "Judges' decision" : 'Level on the cards'}</h2><h1>${w ? `${playerName(S, w)} won!` : "It's a tie!"}</h1>${!w && r.adv && r.adv !== 'draw' ? `<p>The judges send ${playerName(S, r.adv)} through</p>` : ''}<div class="bxsum"><b></b><b>${L.av(f.a)}</b><b>${L.av(f.b)}</b>${[
        ['Punches landed', f.landed],
        ['Counters', f.counters],
        ['Knockdowns', { [f.a]: f.kd[f.b], [f.b]: f.kd[f.a] }],
      ]
        .filter(x => x[1])
        .map(
          ([word, n]) =>
            `<span>${word}</span>${[f.a, f.b].map((s, i) => `<i class="${n[s] > n[i ? f.a : f.b] ? 'more' : ''}">${n[s] || 0}</i>`).join('')}`,
        )
        .join('')}</div>${bracket(S, p)}</div>`
    );
  }
  if (ph === 'fight') {
    const fx = W
      ? W.fx
          .map(x => `<div class="bxfx ${x.side} ${x.cls}">${x.txt}${x.more ? `<small>${x.more}</small>` : ''}</div>`)
          .join('')
      : '';
    const low = [f.a, f.b].map((s, i) => (f.hp[s] < 30 ? `<div class="bxlow ${'ab'[i]}"></div>` : '')).join(''),
      left = Math.ceil((f.rEnd - t) / 1000);
    return (
      low +
      top +
      (left > 0 && left <= 5 ? `<div class="bxlast">${left}</div>` : '') +
      fx +
      (f.round === 1 && t - (f.rEnd - (p.mode === 'fight' ? 60000 : 75000)) < 6000
        ? `<div class="bxtip a">${playerName(S, f.a)}: tap left or right to jab</div><div class="bxtip b">${playerName(S, f.b)}: hold both sides to guard</div>`
        : '')
    );
  }
  return top;
}

// Boxing: the game itself
L.game('tvbox', {
  title: 'Boxing',
  hideHost: true,
  noBubble: true,
  noLeadBan: true,
  tv(el, S) {
    if (!el.querySelector('.bxtv')) {
      el.innerHTML = `<div class="bxtv"><canvas class="bxcv"></canvas><div class="bxhud"></div></div>`;
      el.drawnPage = null;
      if (W) dispose();
    }
    const h = el.querySelector('.bxhud');
    if (!W) {
      if (!el.isLoading) {
        el.isLoading = 1;
        paint(h, '<div class="bxload">Lacing up the gloves…</div>');
        K.libs(false)
          .then(({ T }) => {
            el.isLoading = 0;
            if (!el.isConnected) return;
            build(el.querySelector('.bxtv'), T);
            const S2 = L.state;
            if (S2 && S2.key === 'tvbox') {
              sync(S2);
              h.drawnPage = null;
              paint(h, hud(S2));
            }
          })
          .catch(e => {
            el.isLoading = 0;
            console.error(e);
            paint(h, '<div class="bxload">The 3D picture could not start</div>');
          });
      }
      return;
    }
    sync(S);
    paint(h, hud(S));
    clearInterval(el.readyTimer);
    el.readyTimer = setInterval(() => {
      const s = L.state;
      if (!s || s.key !== 'tvbox' || !W) return clearInterval(el.readyTimer);
      if (['fight', 'down'].includes(s.pub.phase)) {
        W.fx = W.fx.filter(x => performance.now() - x.t < 900);
        paint(h, hud(s));
      }
    }, 250);
  },
  ph(el, S) {
    const p = S.pub,
      me = L.seat,
      f = p.f;
    if (p.over) {
      el.dataset.bx = '';
      return paint(
        el,
        `<div class="waitbox"><b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good fight'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    }
    if (!p.P.includes(me)) {
      el.dataset.bx = '';
      return paint(el, `<div class="waitbox"><b>Watch the TV</b><span>Boxing is on</span></div>`);
    }
    if (p.phase === 'setup') {
      el.dataset.bx = '';
      if (me !== p.P[0])
        return paint(
          el,
          `<div class="waitbox">${L.fig(me, 'happy')}<b>Boxing</b><span>${playerName(S, p.P[0])} starts the game.</span>${K.motionRow('punch', 'Tap the glove pads to punch.')}</div>`,
        );
      return paint(
        el,
        `<h1 class="h">Boxing</h1><p class="hs">${p.mode === 'fight' ? 'One fight. How many rounds?' : `A knockout bracket for ${p.P.length}. Round length:`}</p>
          ${p.mode === 'fight' ? `<div class="bxopt">${[1, 2, 3].map(v => `<button data-a="bx-r" data-v="${v}" class="${p.nRounds === v ? 'on' : ''}">${v} round${v > 1 ? 's' : ''}</button>`).join('')}</div>` : ''}
          <div class="bxopt">${[
            ['short', 'Short'],
            ['normal', 'Normal'],
          ]
            .map(([v, t]) => `<button data-a="bx-len" data-v="${v}" class="${p.len === v ? 'on' : ''}">${t}</button>`)
            .join('')}</div>
          <p class="hs">Tap the left or right glove to jab. Swipe up for an uppercut, sideways for a hook. Hold both to guard. ${L.onePhone ? 'Tap' : 'Tilt your phone hard or tap'} the arrows to dodge, then punch straight away for a counter.</p>${K.motionRow('punch', 'Tap the glove pads to punch.')}<button class="btn pink" data-a="bx-go" style="margin-top:auto">Start</button>`,
      );
    }
    if (f && (f.a === me || f.b === me) && ['intro', 'bell', 'fight', 'down'].includes(p.phase)) return gloves(el, S);
    el.dataset.bx = '';
    const rank = [...p.P]
      .sort((a, b) => (p.wins[b] || 0) - (p.wins[a] || 0))
      .map(
        s =>
          `<div>${L.av(s)}<span>${playerName(S, s)}</span><b>${p.wins[s] || 0} win${p.wins[s] === 1 ? '' : 's'}</b></div>`,
      )
      .join('');
    const out = (p.out || []).some(o => o.s === me);
    return paint(
      el,
      `<div class="waitbox">${L.fig(me, out ? 'sad' : 'happy')}<b>${f && p.phase === 'result' && (f.a === me || f.b === me) ? (f.res && (f.res.w === me || f.res.adv === me) ? 'You won the fight!' : f.res && f.res.w === 'draw' && f.res.adv === 'draw' ? "It's a tie!" : 'Out of this one') : out ? 'Watch the rest' : 'Your fight is coming'}</b><span>${f ? `${playerName(S, f.a)} vs ${playerName(S, f.b)}` : ''}</span><div class="bxlist">${rank}</div></div>`,
    );
  },
  act(a, b) {
    if (a === 'bx-go') {
      K.askMotion();
      L.g('go');
    }
    if (a === 'bx-r') L.g('rounds', { v: +b.dataset.v });
    if (a === 'bx-len') L.g('len', { v: b.dataset.v });
  },
});

// Boxing: the phone: two gloves
K.on(() => {
  attempt(() => {
    const S = L.state;
    if (S && S.key === 'tvbox') {
      const gm = document.getElementById('gm');
      if (gm) {
        gm.drawnPage = null;
        gm.dataset.bx = '';
        GameViews.tvbox.ph(gm, S);
      }
    }
  });
});

const GLOVE = `<img class="bxglove" src="./art/box/glove.webp" alt="" draggable="false">`;
/* what your last punch did, and a red flash when one lands on you */
function feel(el, f, me) {
  const c = el.querySelector('.bxc'),
    info = el.querySelector('.bxinfo');
  if (!c || !info) return;
  const old = c.punchesSeen;
  c.punchesSeen = new Set(f.acts.filter(a => a.res).map(a => a.k + ':' + a.res));
  if (!old) return;
  for (const a of f.acts) {
    if (!a.res || old.has(a.k + ':' + a.res)) continue;
    const mine = a.s === me,
      word = {
        hit: ['Landed!', 'Ouch!'],
        big: [a.type === 'upper' ? 'Big uppercut!' : 'Big hook!', 'That was a big one!'],
        counter: ['Counter! Double damage', 'They countered you'],
        break: ['You broke the guard!', 'Your guard broke!'],
        blocked: ['Blocked', 'You blocked it!'],
        dodged: ['They dodged it', 'Dodged! Punch now!'],
      }[a.res];
    if (!word) continue;
    info.textContent = word[mine ? 0 : 1];
    const good = mine === ['hit', 'big', 'counter', 'break'].includes(a.res);
    info.classList.toggle('good', good);
    info.classList.toggle('bad', !good);
    const hurt = !mine && !good,
      at = mine ? c.querySelector(`.bxpad[data-h="${a.h}"]`) : c;
    if (!at || (!mine && !hurt)) continue;
    at.classList.remove('landed', 'hurt');
    void at.offsetWidth; // so the same flash can play twice
    at.classList.add(hurt ? 'hurt' : good ? 'landed' : 'off');
    if (hurt && L.buzz) L.buzz(a.res === 'hit' ? 40 : [60, 30, 90]);
  }
}

/* the phone is your gloves */
let PW = null,
  LW = null;
function gloves(el, S) {
  const p = S.pub,
    me = L.seat,
    f = p.f,
    down = f.down && f.down.s === me,
    key = down ? 'down' : 'fight';
  if (el.dataset.bx !== key || !el.querySelector('.bxc')) {
    el.dataset.bx = key;
    el.drawnPage = null;
    if (PW) {
      PW.stop();
      PW = null;
    }
    if (LW) {
      LW.stop();
      LW = null;
    }
    if (down) {
      el.innerHTML = `<div class="bxc"><div class="bxhd"><b>You're down!</b></div><div class="bxmash">MASH!</div><div class="bxinfo">Tap as fast as you can ${L.onePhone ? 'to' : '(or shake your phone) to'} get up before 10</div></div>`;
      const m = el.querySelector('.bxmash');
      m.addEventListener('pointerdown', e => {
        e.preventDefault();
        m.classList.add('dn');
        L.g('mash');
        L.buzz?.(12);
      });
      m.addEventListener('pointerup', () => m.classList.remove('dn'));
      PW = TM.punchWatch({ can: () => true, thr: 11, shake: true, onPunch: () => L.g('mash') });
    } else {
      const foe = f.a === me ? f.b : f.a;
      el.innerHTML = `<div class="bxc" style="--pc:${colOf(S, me)};--foe:${colOf(S, foe)}">
          <div class="bxvsbar"><span class="me">${L.av(me)}<b>You</b><div class="mhp"><i></i></div></span><em></em><span class="foe">${L.av(foe)}<b>${playerName(S, foe)}</b><div class="mhp"><i></i></div></span></div>
          <div class="bxdg"><button data-d="L">◀ Dodge</button><button data-d="B">▼ Duck</button><button data-d="R">Dodge ▶</button></div>
          <div class="bxpads"><div class="bxpad" data-h="L">${GLOVE}<b>Left</b><span>Tap: jab<br>Swipe up: uppercut<br>Swipe out: hook</span></div><div class="bxpad" data-h="R">${GLOVE}<b>Right</b><span>Tap: jab<br>Swipe up: uppercut<br>Swipe out: hook</span></div></div>
          <div class="bxinfo">Hold both to guard</div><div class="bxmo"></div></div>`;
      const c = el.querySelector('.bxc'),
        held = {},
        info = el.querySelector('.bxinfo');
      let justUp = null;
      const fighting = () => {
        const s = L.state;
        return s && s.key === 'tvbox' && s.pub.phase === 'fight';
      };
      const guard = () => {
        const on = Object.keys(held).length >= 2;
        if (on !== !!c.glows) {
          c.glows = on;
          c.classList.toggle('guard', on);
          L.g('guard', { on: on ? 1 : 0 });
          info.textContent = on ? 'GUARD UP' : 'Hold both to guard';
        }
      };
      const punch = (h, type, how) => {
        if (!fighting()) return;
        L.g('punch', { h, type, how });
        L.buzz?.(type === 'jab' ? 20 : [20, 20, 40]);
        info.textContent =
          (h === 'L' ? 'Left ' : 'Right ') +
          (type === 'upper' ? 'uppercut!' : type) +
          (how === 'swing' ? ' (motion)' : '');
        info.classList.remove('good', 'bad');
        const pad = el.querySelector(`.bxpad[data-h="${h}"]`);
        pad.classList.remove('jab', 'hook', 'upper', 'landed', 'off');
        void pad.offsetWidth;
        pad.classList.add(type);
      };
      el.querySelectorAll('.bxpad').forEach(pd => {
        const h = pd.dataset.h;
        pd.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (K.needPerm() && !K.MO.ok && !K.MO.asked) K.askMotion();
          held[e.pointerId] = { h, x: e.clientX, y: e.clientY, t: performance.now(), mo: false };
          pd.classList.add('dn');
          guard();
        });
        const up = e => {
          const d = held[e.pointerId];
          if (!d) return;
          const wasGuard = Object.keys(held).length >= 2;
          delete held[e.pointerId];
          pd.classList.remove('dn');
          guard();
          if (wasGuard || d.mo) return;
          justUp = d; // let go in the middle of a punch: it still counts
          d.up = performance.now();
          const dx = (e.clientX - d.x) * (h === 'L' ? -1 : 1),
            dy = d.y - e.clientY,
            ms = performance.now() - d.t;
          const kind = dy > 45 && dy > Math.abs(dx) ? 'upper' : Math.abs(dx) > 45 ? 'hook' : ms < 450 ? 'jab' : null;
          if (!kind) return;
          justUp = null;
          punch(h, kind, kind === 'jab' ? 'tap' : 'swipe');
        };
        pd.addEventListener('pointerup', up);
        pd.addEventListener('pointercancel', e => {
          delete held[e.pointerId];
          pd.classList.remove('dn');
          guard();
        });
      });
      el.querySelectorAll('[data-d]').forEach(b =>
        b.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (fighting()) {
            L.g('dodge', { d: b.dataset.d });
            L.buzz?.(15);
            info.textContent = 'Dodge! Punch now for a counter';
          }
        }),
      );
      // motion: hold a glove pad and punch the air; tilt hard to dodge
      const glove = () => {
        const on = Object.values(held);
        return on.length === 1 ? on[0] : !on.length && justUp && performance.now() - justUp.up < 200 ? justUp : null;
      };
      // motion: hold a glove pad and punch the air; tilt hard to dodge
      PW = TM.punchWatch({
        can: () => fighting() && !!glove(),
        onPunch: x => {
          const d = glove();
          if (!d) return;
          justUp = null;
          d.mo = true;
          punch(d.h, x.type, 'swing');
        },
      });
      LW = TM.leanWatch({
        can: () => fighting() && Object.keys(held).length === 0,
        onLean: d => {
          L.g('dodge', { d });
          info.textContent = 'Dodge! Punch now for a counter';
        },
      });
    }
  }
  if (!down) {
    const foe = f.a === me ? f.b : f.a;
    for (const [who, s] of [
      ['me', me],
      ['foe', foe],
    ]) {
      const bar = el.querySelector(`.bxvsbar .${who} .mhp i`);
      if (!bar) continue;
      bar.style.width = f.hp[s] + '%';
      bar.className = f.hp[s] < 30 ? 'low' : f.hp[s] < 60 ? 'mid' : '';
    }
    const clk = el.querySelector('.bxvsbar em');
    if (clk) {
      const tick = () => {
        const g = L.state && L.state.key === 'tvbox' && L.state.pub.f;
        if (!g || !clk.isConnected) return clearInterval(clk.clockTimer);
        clk.textContent = L.state.pub.phase === 'fight' ? clock(g.rEnd - L.now()) : 'Round ' + g.round;
      };
      clearInterval(clk.clockTimer);
      clk.clockTimer = setInterval(tick, 250);
      tick();
    }
    feel(el, f, me);
    const mh = el.querySelector('.bxmo'),
      mr = K.motionRow('punch', 'Tap the glove pads to punch.');
    if (mh && mh.drawnHtml !== mr) {
      mh.drawnHtml = mr;
      mh.innerHTML = mr;
    }
  }
}

})();
