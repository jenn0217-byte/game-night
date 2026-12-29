/* Made by tools/one-phone-screens.js from public/games/tvpuz.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvpuz. Change it there. */
(() => {
// Puzzles: colors and names
/* Word Search and Crossword on the TV. TV: the puzzle big. Phones: your own grid / the clues. */
const { esc } = L;
const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
const nm = (S, s) => esc((S.names || {})[s] || s);
const paint = (el, h) => {
  if (el.__hk === h && el.firstChild) return false;
  el.__hk = h;
  return L.paint(el, h);
};

addStyles(`
/* Puzzles: how the TV and the phones look */
html.ingame:has(.pztv) #stage {
  top: 0;
  padding: 0;
}
html.ingame:has(.pztv) .tvtop,
html.ingame:has(.pztv) #host,
html.ingame:has(.pztv) #bubble {
  display: none !important;
}
.pztv {
  position: absolute;
  inset: 0;
  overflow: hidden;
  font-family: 'Lavi Text', ui-rounded, system-ui, sans-serif;
  color: #fff;
  background: linear-gradient(160deg, #2b3f8f, #1a2459);
}
.pztv::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 30% 40%, rgba(255, 255, 255, 0.12), transparent 60%),
    radial-gradient(rgba(255, 255, 255, 0.07) 2px, transparent 2.5px) 0 0/34px 34px;
}
.pztv.xw {
  background: linear-gradient(160deg, #1f6b5a, #0f3a33);
}
.pztv .pzst {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 1920px;
  height: 1080px;
  transform: translate(-50%, -50%) scale(var(--gs, 0.6667));
}
.pztv .pzbd {
  position: absolute;
  left: 70px;
  top: 70px;
  width: 940px;
  height: 940px;
  display: grid;
  place-items: center;
}
.pztv .wsg {
  position: relative;
  display: grid;
  grid-template-columns: repeat(12, 72px);
  grid-auto-rows: 72px;
  padding: 22px;
  border-radius: 36px;
  background: #fffdf6;
  border: 7px solid #1e2233;
  box-shadow:
    0 14px 0 #1e2233,
    0 34px 60px rgba(0, 0, 0, 0.45);
}
.pztv .wsg i {
  display: grid;
  place-items: center;
  font-style: normal;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 44px;
  color: #1e2233;
  position: relative;
  z-index: 1;
}
.pztv .wsg svg {
  position: absolute;
  left: 22px;
  top: 22px;
  width: 864px;
  height: 864px;
  z-index: 0;
  overflow: visible;
}
.pztv .wsg svg line,
.pzph .wsp svg line {
  stroke-linecap: round;
  stroke-width: 0.8;
  opacity: 0.55;
}
.pztv .wsg svg line.at {
  opacity: 0.28;
  stroke-width: 0.7;
}
.pztv .wsg svg line.new {
  stroke-dasharray: 1.02;
  animation: wsdraw 0.55s ease-out;
}
.pzph .wsp svg line.new {
  animation: wsdraw 0.4s ease-out;
  stroke-dasharray: 1.02;
}
@keyframes wsdraw {
  0% {
    stroke-dashoffset: 1.02;
    opacity: 1;
  }
  100% {
    stroke-dashoffset: 0;
  }
}
.pztv .wsg.done i {
  animation: xwwave 0.7s calc(var(--n, 0) * 60ms) ease-out both;
}
.pztv .pzside {
  position: absolute;
  right: 56px;
  top: 56px;
  width: 800px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.pztv .pzttl {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 66px;
  line-height: 1;
  color: #ffc1da;
  text-shadow: 0 6px 0 #10152e;
}
.pztv .pzsub {
  font-size: 30px;
  font-weight: 900;
  color: #e6ecff;
  margin-top: -4px;
  display: flex;
  justify-content: space-between;
}
.pztv .pzsub b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  color: #ffc1da;
}
.pztv .pzpl {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.pztv .pzp {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 18px 10px 10px;
  border-radius: 40px;
  background: rgba(10, 15, 40, 0.6);
  border: 5px solid var(--pc);
}
:root .pztv .pzp .av {
  width: 60px !important;
  height: 60px !important;
  border-radius: 50%;
  background: #fff;
}
.pztv .pzp b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 34px;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pztv .pzp span {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 40px;
  color: #ffc1da;
  min-width: 34px;
  text-align: right;
}
.pztv .wsw {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 16px;
  padding: 20px 24px;
  border-radius: 28px;
  background: rgba(10, 15, 40, 0.55);
}
.pztv .wsw div {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 40px;
  letter-spacing: 2px;
  padding: 6px 16px;
  border-radius: 18px;
  color: #fff;
}
.pztv .wsw div.f {
  background: var(--pc);
  color: #1e2233;
  text-decoration: line-through;
  text-decoration-thickness: 4px;
}
.pztv .pzmsg {
  padding: 18px 24px;
  border-radius: 26px;
  background: #10152e;
  border-bottom: 7px solid #f2559a;
  font-size: 34px;
  font-weight: 900;
  text-align: center;
}
.pztv .xwg {
  display: grid;
  gap: 8px;
  padding: 22px;
  border-radius: 30px;
  background: #1e2233;
  box-shadow:
    0 14px 0 #0b0f1f,
    0 34px 60px rgba(0, 0, 0, 0.45);
}
.pztv .xwg i {
  position: relative;
  width: 160px;
  height: 160px;
  border-radius: 12px;
  background: #fffdf6;
  display: grid;
  place-items: center;
  font-style: normal;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 100px;
  color: var(--pc, #1e2233);
}
.pztv .xwg i.blk {
  background: transparent;
}
.pztv.xw .pzsub {
  margin-top: 12px;
}
.pztv.xw .pzside {
  bottom: 56px;
  gap: 16px;
}
.pztv.xw .pzpl:has(.pzp:nth-child(4)) {
  gap: 8px;
}
:root .pztv.xw .pzpl:has(.pzp:nth-child(4)) .pzp {
  padding: 5px 12px 5px 5px;
  gap: 8px;
}
:root .pztv.xw .pzpl:has(.pzp:nth-child(4)) .pzp .av {
  width: 46px !important;
  height: 46px !important;
}
.pztv.xw .pzpl:has(.pzp:nth-child(4)) .pzp b {
  font-size: 27px;
  max-width: 130px;
}
.pztv.xw .pzpl:has(.pzp:nth-child(4)) .pzp span {
  font-size: 30px;
}
.pztv.xw .xwc {
  flex: 1;
  min-height: 0;
  align-content: start;
}
html.tv:root .pztv.xw .xwc div.c {
  font-size: 32px;
  line-height: 1.08;
  padding: 10px 14px;
  margin-bottom: 8px;
}
.pztv .xwg i u {
  position: absolute;
  inset: 0;
  border-radius: 12px;
  box-shadow: inset 0 0 0 9px var(--oc);
  background: color-mix(in srgb, var(--oc) 16%, transparent);
}
.pztv .xwg i em {
  font-style: normal;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: var(--oc);
  animation: xwdot 0.25s ease-out;
}
.pztv .xwg i .av {
  position: absolute;
  right: 8px;
  top: 8px;
  width: 50px !important;
  height: 50px !important;
}
@keyframes xwdot {
  0% {
    transform: scale(0.2);
  }
  70% {
    transform: scale(1.25);
  }
}
.pztv .xwg.done i:not(.blk) {
  animation: xwwave 0.7s calc(var(--n) * 90ms) ease-out both;
}
@keyframes xwwave {
  40% {
    transform: translateY(-34px) scale(1.1) rotate(-5deg);
    background: #ffc1da;
  }
}
.pztv .xwc div.c .av {
  flex: none;
  align-self: center;
  margin-left: auto;
  width: 48px !important;
  height: 48px !important;
}
.pztv .xwc div.c.w {
  box-shadow: inset 0 0 0 5px var(--pc) !important;
}
.pztv .pzmsg.xwok {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  animation: xwok 0.5s ease-out;
}
.pztv .pzmsg.xwok .av {
  width: 72px !important;
  height: 72px !important;
}
.pztv .pzmsg.xwok b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 58px;
  line-height: 1;
  letter-spacing: 4px;
  color: #ffc1da;
}
@keyframes xwok {
  0% {
    transform: scale(0.8);
    opacity: 0;
  }
  60% {
    transform: scale(1.05);
  }
}
@media (prefers-reduced-motion: reduce) {
  .pztv .xwg.done i:not(.blk),
  .pztv .pzmsg.xwok,
  .pzph .xwp.bad button.hi {
    animation: none;
  }
}
.pztv .xwg i.new {
  animation: pzcell 0.8s ease-out;
}
@keyframes pzcell {
  0% {
    transform: scale(1.18);
    background: #ffc1da;
  }
  100% {
    transform: scale(1);
  }
}
.pztv .xwg i small {
  position: absolute;
  left: 10px;
  top: 6px;
  font-family: 'Lavi Text', ui-rounded, sans-serif;
  font-weight: 900;
  font-size: 30px;
  color: #1e2233;
}
.pztv .xwc {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.pztv .xwc h3 {
  margin: 0 0 8px;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 40px;
  color: #ffc1da;
}
.pztv .xwc div.c {
  display: flex;
  gap: 12px;
  align-items: baseline;
  font-size: 30px;
  font-weight: 800;
  line-height: 1.2;
  padding: 8px 12px;
  border-radius: 14px;
  margin-bottom: 6px;
  background: rgba(0, 0, 0, 0.25);
}
.pztv .xwc div.c b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 32px;
  color: #ffc1da;
  min-width: 34px;
}
.pztv .xwc div.c.s {
  background: var(--pc);
  color: #1e2233;
}
.pztv .xwc div.c.s b {
  color: #1e2233;
} /* readable on the pink stage */
.pztv .pzmsg {
  background: #2a2d3a !important;
  color: #fff !important;
  border-bottom-color: #f2559a !important;
}
.pztv .pzsub {
  color: #b04a7a !important;
}
.pztv .pzsub b {
  color: #c2337a !important;
}
.pztv .wsw {
  background: #2a2d3a !important;
}
.pztv .xwc div.c:not(.s) {
  background: #fff !important;
  color: #2a2d3a !important;
  box-shadow: 0 2px 8px rgba(176, 74, 122, 0.14);
}
.pztv .xwc h3 {
  color: #c2337a !important;
}

.pzph {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: stretch;
}
.pzph .pzpill {
  padding: 10px 12px;
  border-radius: 14px;
  background: #f4f0fa;
  font-weight: 900;
  text-align: center;
  font-size: 17px;
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.pzph .pzpill.go {
  background: #ffc1da;
}
.pzph .wsp {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 0;
  padding: 6px;
  border-radius: 18px;
  background: #fffdf6;
  border: 3px solid #1e2233;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  position: relative;
  width: min(100%, 56vh);
  margin: 0 auto;
  box-sizing: border-box;
}
.pzph .wsp i {
  position: relative;
  z-index: 1;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  font-style: normal;
  font-weight: 900;
  font-size: clamp(14px, min(4.8vw, 2.7vh), 23px);
  color: #1e2233;
}
.pzph .wsp i.sel {
  font-size: clamp(17px, min(6vw, 3.4vh), 29px);
}
.pzph .wsp svg {
  position: absolute;
  left: 6px;
  top: 6px;
  width: calc(100% - 12px);
  height: calc(100% - 12px);
  pointer-events: none;
}
.pzph .wsp svg.mine line {
  opacity: 0.75;
}
.pzph .wstop {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 18px;
  background: #f2559a;
  color: #fff;
}
.pzph .wstop em {
  font-style: normal;
  flex: none;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: #fff;
  display: grid;
  place-items: center;
  font-size: 30px;
  line-height: 1;
}
.pzph .wstop div {
  flex: 1;
  min-width: 0;
}
.pzph .wstop b {
  display: block;
  font-size: 22px;
  line-height: 1.1;
  font-weight: 600;
}
.pzph .wstop span {
  font-size: 15px;
  font-weight: 600;
}
.pzph .pzclock {
  flex: none;
  font-style: normal;
  font-weight: 600;
  font-size: 22px;
  font-variant-numeric: tabular-nums;
  padding: 6px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.22);
}
.pzph .pzclock.low {
  background: #fff;
  color: #c2337a;
}
.pzph .wsline {
  min-height: 22px;
  text-align: center;
  font-size: 15px;
  font-weight: 600;
  color: #6b5a68;
}
.pzph .wsline b {
  color: #c2337a;
  font-weight: 600;
  font-size: 17px;
}
.pzph .wsline b.yes {
  color: color-mix(in srgb, var(--pc) 70%, #000);
}
.pzph .wsl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(46%, 150px), 1fr));
  gap: 6px;
}
.pzph .wsl span {
  padding: clamp(3px, 0.8vh, 9px) 10px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 6px rgba(176, 74, 122, 0.12);
  color: #2a2d3a;
  font-weight: 600;
  font-size: clamp(15px, 2.2vh, 19px);
  letter-spacing: 1.5px;
  text-align: center;
}
.pzph .wsl span.f {
  background: color-mix(in srgb, var(--pc) 45%, #fff);
  text-decoration: line-through;
  box-shadow: none;
}
.pzph .wsme {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 8px;
  font-size: 17px;
  font-weight: 600;
  color: #2a2d3a;
}
.pzph .wsme b {
  font-size: 26px;
  color: #c2337a;
}
.pzph .wsme em {
  font-style: normal;
  color: #c2337a;
}
.pzph .wsme em::before {
  content: '· ';
}
@media (max-height: 700px) {
  .pzph .wsme {
    display: none;
  }
  .pzph .wsl {
    grid-template-columns: repeat(3, 1fr);
  }
  .pzph .wsl span {
    font-size: 13px;
    letter-spacing: 0.5px;
    padding: 4px 2px;
  }
}
.pztv .pzclock {
  flex: none;
  padding: 14px 24px;
  border-radius: 26px;
  background: #fff;
  color: #2a2d3a;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 54px;
  line-height: 1;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 8px 24px rgba(60, 20, 50, 0.18);
}
.pztv .pzclock.low {
  background: #c2337a;
  color: #fff;
}
@media (prefers-reduced-motion: no-preference) {
  .pztv .pzclock.low,
  .pzph .pzclock.low {
    animation: wsbeat 1s ease-in-out infinite;
  }
  .pzph .wsp.no {
    animation: xwshake 0.35s;
  }
  .pzph .wsline b.yes {
    display: inline-block;
    animation: xwok 0.45s ease-out;
  }
}
@keyframes wsbeat {
  50% {
    transform: scale(1.08);
  }
}
.pztv.ws .wshead {
  display: flex;
  align-items: center;
  gap: 24px;
}
.pztv.ws .wshead > em {
  font-style: normal;
  flex: none;
  width: 130px;
  height: 130px;
  border-radius: 34px;
  background: #fff;
  display: grid;
  place-items: center;
  font-size: 92px;
  line-height: 1;
  box-shadow: 0 8px 24px rgba(60, 20, 50, 0.18);
}
.pztv.ws .wshead > div {
  flex: 1;
  min-width: 0;
}
html.tv .pztv.ws .pzttl {
  color: #c2337a;
  text-shadow: none;
  font-size: 66px;
  white-space: nowrap;
}
.pztv.ws .wsbar {
  position: relative;
  height: 46px;
  margin-top: 12px;
  border-radius: 23px;
  background: #fff;
  overflow: hidden;
  box-shadow: inset 0 0 0 3px #f6bad3;
}
.pztv.ws .wsbar i {
  position: absolute;
  inset: 0;
  background: #ffb3d1;
  transform-origin: left;
  transform: scaleX(var(--f));
  transition: transform 0.5s;
}
.pztv.ws .wsbar span {
  position: relative;
  display: block;
  text-align: center;
  font-size: 30px;
  line-height: 46px;
  font-weight: 600;
  color: #2a2d3a;
}
.pztv.xw .pzpl:is(.n4, .n5) {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
}
.pztv.xw .pzpl.n4 .pzp {
  grid-column: span 3;
}
.pztv.xw .pzpl.n5 .pzp {
  grid-column: span 2;
}
.pztv.xw .pzpl.n5 .pzp:nth-child(n + 4) {
  grid-column: span 3;
}
.pztv.xw .pzpl:is(.n4, .n5) .pzp b {
  flex: 1;
  max-width: none !important;
}
.pztv.ws .pzpl {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.pztv.ws .pzpl.n1 {
  grid-template-columns: 1fr;
}
.pztv.ws .pzpl:is(.n3, .n5) {
  grid-template-columns: repeat(6, 1fr);
}
.pztv.ws .pzpl:is(.n3, .n5) .pzp {
  grid-column: span 2;
}
.pztv.ws .pzpl.n5 .pzp:nth-child(n + 4) {
  grid-column: span 3;
}
.pztv.ws .pzp b {
  flex: 1;
  max-width: none;
}
.pztv.ws .pzp {
  position: relative;
}
.pztv.ws .pzpl:is(.n1, .n2) .pzp b {
  font-size: 42px;
}
:root .pztv.ws .pzpl:is(.n1, .n2) .pzp .av {
  width: 88px !important;
  height: 88px !important;
}
.pztv.ws .pzp.most::after {
  content: 'Most';
  position: absolute;
  left: 12px;
  top: -14px;
  padding: 2px 12px 3px;
  border-radius: 14px;
  background: #c2337a;
  color: #fff;
  font-size: 22px;
  font-weight: 600;
}
.pztv.ws .wsw div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 42px;
}
.pztv.ws .wsw div .av {
  width: 46px !important;
  height: 46px !important;
  border-radius: 50%;
  background: #fff;
  overflow: hidden;
  flex: none;
}
.pztv.ws .pzmsg b {
  color: #c2337a;
  letter-spacing: 3px;
}
.pzph .xwp {
  display: grid;
  gap: 3px;
  margin: 0 auto;
  padding: 6px;
  border-radius: 12px;
  background: #1e2233;
  width: min(100%, 43vh);
  box-sizing: border-box;
}
.pzph .xwp i,
.pzph .xwp button {
  aspect-ratio: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: #fff;
  display: grid;
  place-items: center;
  font-style: normal;
  font-family: inherit;
  font-weight: 900;
  font-size: clamp(20px, 7vw, 32px);
  line-height: 1;
  color: var(--pc, #1e2233);
  position: relative;
  touch-action: manipulation;
}
.pzph .xwp i {
  background: transparent;
}
.pzph .xwp button.hi {
  background: #ffd9e8;
}
.pzph .xwp button.now {
  background: #ff9cc4;
}
.pzph .xwp button.oth {
  box-shadow: inset 0 0 0 3px var(--oc);
}
.pzph .xwp.bad button.hi {
  animation: xwshake 0.4s;
}
@keyframes xwshake {
  25% {
    transform: translateX(-5px);
  }
  50% {
    transform: translateX(5px);
  }
  75% {
    transform: translateX(-3px);
  }
}
.pzph .xwp small {
  position: absolute;
  left: 4px;
  top: 3px;
  font-size: 11px;
  line-height: 1;
  color: #1e2233;
}
.pzph .xwbar {
  display: flex;
  align-items: center;
  min-height: 62px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 3px 10px rgba(176, 74, 122, 0.16);
  color: #2a2d3a;
}
.pzph .xwbar button {
  flex: none;
  width: 48px;
  height: 52px;
  margin: 0 4px;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: #ffe3ee;
  color: #c2337a;
  font-size: 28px;
  font-weight: 900;
  line-height: 1;
}
.pzph .xwbar span {
  flex: 1;
  text-align: center;
  font-size: 18px;
  font-weight: 800;
  line-height: 1.2;
}
.pzph .xwbar b {
  display: block;
  font-size: 14px;
  color: #c2337a;
}
.pzph .xwkeys {
  display: grid;
  gap: 7px;
  margin: 0 -8px;
}
.pzph .xwkeys div {
  display: flex;
  gap: 5px;
  justify-content: center;
}
.pzph .xwkeys button {
  flex: 1;
  max-width: 38px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 0 #e3c2d0;
  color: #2a2d3a;
  font-size: 19px;
  font-weight: 900;
  touch-action: manipulation;
}
.pzph .xwkeys button:active {
  background: #ffc1da;
  transform: translateY(2px);
  box-shadow: none;
}
.pzph .xwkeys button.wide {
  max-width: 64px;
  flex: 1.7;
  font-size: 14px;
  background: #2a2d3a;
  color: #fff;
  box-shadow: none;
}
.pzph h3 {
  margin: 6px 0 0;
  font-size: 16px;
}
.pzend {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 16px;
  text-align: center;
}
.pzend b {
  font-size: 30px;
  font-weight: 900;
}
.pzend span {
  font-size: 17px;
  opacity: 0.8;
}
`);
// Puzzles: fits the page, and counts down
function fit(el) {
  const g = el.querySelector('.pztv');
  if (g && g.clientWidth) g.style.setProperty('--gs', Math.min(g.clientWidth / 1920, g.clientHeight / 1080).toFixed(4));
}
addEventListener('resize', () => {
  const g = document.querySelector('.pztv');
  g && fit(g.parentNode);
});
const left = dl => {
  const s = Math.max(0, Math.ceil((dl - (L.now ? L.now() : Date.now())) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const pzTk = () => {
  document.querySelectorAll('[data-pzdl]').forEach(e => {
    const t = left(+e.dataset.pzdl);
    if (e.textContent !== t) e.textContent = t;
  });
};
setInterval(pzTk, 250);
// a redrawn clock is filled in the same frame, it blinked before
try {
  new MutationObserver(() => {
    let u = 0;
    for (const e of document.querySelectorAll('[data-pzdl]'))
      if (!e.__sy) {
        e.__sy = 1;
        u = 1;
      }
    if (u) {
      pzTk();
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
} catch (error) {
  report(error);
}
const players = (S, p) =>
  `<div class="pzpl n${p.P.length}">${p.P.map(s => `<div class="pzp" style="--pc:${colOf(S, s)}">${L.av(s)}<b>${nm(S, s)}</b><span>${p.scores[s]}</span></div>`).join('')}</div>`;

// Puzzles: the found words
/* one picture for each puzzle, by its theme */
const ART = {
  food: '🌮',
  breakfast: '🥞',
  dessert: '🧁',
  candy: '🍭',
  fruit: '🍓',
  veg: '🥕',
  pizza: '🍕',
  snacks: '🍿',
  zoo: '🐼',
  wild: '🦁',
  farm: '🐮',
  pets: '🐹',
  dogs: '🐶',
  birds: '🦜',
  sea: '🐳',
  bugs: '🐝',
  beach: '🏖️',
  camp: '🏕️',
  sports: '⚽',
  space: '🚀',
  music: '🎸',
  garden: '🌷',
  weather: '🌈',
  colors: '🎨',
  jobs: '🧑‍🍳',
  school: '🎒',
};
const midOf = (i, n) => [(i % n) + 0.5, Math.floor(i / n) + 0.5]; // the middle of a letter, counted in squares
const stroke = (from, to, n, col, cls = '') => {
  const [x1, y1] = midOf(from, n),
    [x2, y2] = midOf(to, n);
  return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" pathLength="1"/>`;
};
const foundStrokes = (S, p) =>
  p.words
    .filter(w => p.found[w.w])
    .map(w =>
      stroke(
        w.cells[0],
        w.cells[w.cells.length - 1],
        p.n,
        colOf(S, p.found[w.w]),
        p.last && p.last.w === w.w ? 'new' : '',
      ),
    )
    .join('');
/* the signs over the board: a long word, a run of words, half a minute left, the finished puzzle */
const seen = { gid: null, k: 0, low: false, done: false };
function wsMoments(S, p) {
  if (!L.moment) return;
  if (seen.gid !== p.gid) Object.assign(seen, { gid: p.gid, k: p.last ? p.last.k : 0, low: false, done: false });
  // while the others are still looking, a sign stays off the letters: it lies on the message strip
  const at = L.onePhone ? { x: 50, y: 40 } : p.phase === 'solved' ? { x: 28, y: 50 } : { spot: '.pztv.ws .pzmsg' },
    name = s => (S.names || {})[s] || s,
    left = Object.keys(p.found).length < p.words.length;
  if (p.phase === 'solved' && !seen.done) {
    seen.done = true;
    const top = Math.max(...p.P.map(s => p.scores[s])),
      first = p.P.filter(s => p.scores[s] === top);
    L.moment({
      ...at,
      key: `${p.gid}:done`,
      seat: first.length === 1 ? first[0] : '',
      word: 'Every word found!',
      note:
        p.P.length === 1 ? 'Puzzle finished' : first.length === 1 ? `${name(first[0])} has the most` : "It's a tie!",
      ms: 2500,
    });
    return;
  }
  if (p.phase !== 'play') return;
  if (p.last && p.last.k !== seen.k) {
    seen.k = p.last.k;
    const { by, w } = p.last,
      run = (p.row && p.row.n) || 1;
    if (run >= 3 && p.P.length > 1)
      L.moment({
        ...at,
        key: `${p.gid}:${p.last.k}`,
        seat: by,
        word: `${run} in a row!`,
        note: `${name(by)} found ${w}`,
        ms: 1700,
      });
    else if (w.length >= 8)
      L.moment({ ...at, key: `${p.gid}:${p.last.k}`, seat: by, word: `${w}!`, note: 'What a long one', ms: 1700 });
    else if (left && Object.keys(p.found).length === p.words.length - 1)
      L.moment({ ...at, key: `${p.gid}:${p.last.k}`, word: 'One word left!', tone: 'plain', ms: 1700 });
  }
}
/* half a minute before the end the clock turns red, once a minute has gone by it has no reason to redraw */
setInterval(() => {
  const S = L.state,
    p = S && S.key === 'tvws' && S.pub;
  if (!p || p.phase !== 'play' || S.paused) return;
  const ms = p.dl - (L.now ? L.now() : Date.now());
  document.querySelectorAll('.pztv .pzclock,.pzph .pzclock').forEach(e => e.classList.toggle('low', ms < 30000));
  if (ms < 30000 && ms > 25000 && !seen.low && seen.gid === p.gid && document.querySelector('.pztv')) {
    seen.low = true;
    L.moment &&
      L.moment({
        key: `${p.gid}:low`,
        word: '30 seconds left!',
        tone: 'plain',
        ...(L.onePhone ? { x: 50, y: 40 } : { spot: '.pztv.ws .pzmsg' }),
        ms: 1700,
      });
  }
}, 500);

// Puzzles: Word Search on the TV
function tvWs(el, S, p) {
  const n = p.n,
    playing = p.phase === 'play',
    hint = p.hint && playing ? midOf(p.hint.i, n) : null;
  const lines =
    (p.phase === 'end'
      ? p.words
          .filter(w => !p.found[w.w])
          .map(w => stroke(w.cells[0], w.cells[w.cells.length - 1], n, '#B9B2C6'))
          .join('')
      : '') +
    foundStrokes(S, p) +
    (playing
      ? Object.keys(p.at || {})
          .map(s => stroke(p.at[s].s, p.at[s].e, n, colOf(S, s), 'at'))
          .join('')
      : '') +
    (hint ? `<circle class="wshint" cx="${hint[0]}" cy="${hint[1]}" r=".45"/>` : '');
  const cells = p.grid
    .split('')
    .map((c, i) => `<i${p.phase === 'solved' ? ` style="--n:${Math.floor(i / n) + (i % n)}"` : ''}>${c}</i>`)
    .join('');
  const nf = Object.keys(p.found).length,
    most = Math.max(...p.P.map(s => p.scores[s]));
  const msg = p.hint
    ? `<div class="pzmsg">Hint: <b>${p.hint.w}</b> starts at the circle</div>`
    : p.last
      ? `<div class="pzmsg xwok">${L.av(p.last.by)}<b>${p.last.w}</b><span>${nm(S, p.last.by)} found it!</span></div>`
      : '<div class="pzmsg">Drag across a word on your phone</div>';
  const people = p.P.map(
    s =>
      `<div class="pzp${p.P.length > 1 && most && p.scores[s] === most ? ' most' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<b>${nm(S, s)}</b><span>${p.scores[s]}</span></div>`,
  ).join('');
  paint(
    el,
    `<div class="pztv ws"><div class="pzst"><div class="pzbd"><div class="wsg${p.phase === 'solved' ? ' done' : ''}">${cells}<svg viewBox="0 0 ${n} ${n}">${lines}</svg></div></div>
      <div class="pzside"><div class="wshead"><em>${ART[p.about] || '🔎'}</em><div><div class="pzttl">${esc(p.theme)}</div><div class="wsbar"><i style="--f:${nf / p.words.length}"></i><span>${nf} of ${p.words.length} found</span></div></div>${playing ? `<b class="pzclock" data-pzdl="${p.dl}">${left(p.dl)}</b>` : ''}</div><div class="pzpl n${p.P.length}">${people}</div>
      <div class="wsw">${p.words.map(w => `<div class="${p.found[w.w] ? 'f' : ''}" style="--pc:${p.found[w.w] ? colOf(S, p.found[w.w]) : '#fff'}">${w.w}${p.found[w.w] ? L.av(p.found[w.w]) : ''}</div>`).join('')}</div>${playing || p.phase === 'solved' ? msg : ''}</div></div></div>`,
  );
  fit(el);
  wsMoments(S, p);
}

// Puzzles: the Crossword on the TV
function tvXw(el, S, p) {
  const nums = {},
    mark = {}, // cell -> what a player on that word is doing there
    busy = {}; // word -> who is on it
  p.words.forEach(w => (nums[w.cells[0]] = w.n));
  if (p.phase === 'play')
    for (const s of p.P) {
      const at = p.at[s],
        w = at && p.words.find(x => x.id === at.id && !x.by);
      if (!w) continue;
      (busy[w.id] = busy[w.id] || []).push(s);
      let typed = at.n;
      w.cells.forEach((c, j) => {
        const dot = !p.fill[c] && typed-- > 0;
        mark[c] =
          (mark[c] || '') +
          `<u style="--oc:${colOf(S, s)}"></u>${dot ? `<em style="--oc:${colOf(S, s)}"></em>` : ''}${j ? '' : L.av(s)}`;
      });
    }
  const lw = p.last && p.words.find(w => w.id === p.last.id),
    lab = lw ? `${lw.n} ${lw.d ? 'Down' : 'Across'}` : '',
    lastCells = new Set(lw && p.last.ok ? lw.cells : []),
    done = p.words.every(w => w.by);
  const cells = Array.from({ length: p.R * p.C }, (_, i) =>
    p.block.includes(i)
      ? '<i class="blk"></i>'
      : `<i class="${lastCells.has(i) ? 'new' : ''}" style="--n:${Math.floor(i / p.C) + (i % p.C)};--pc:${p.cellBy[i] ? colOf(S, p.cellBy[i]) : '#1E2233'}">${mark[i] || ''}${nums[i] ? `<small>${nums[i]}</small>` : ''}${p.fill[i] || ''}</i>`,
  ).join('');
  const clue = w => {
    const on = busy[w.id];
    return `<div class="c ${w.by ? 's' : on ? 'w' : ''}" style="--pc:${w.by ? colOf(S, w.by) : on ? colOf(S, on[0]) : '#fff'}"><b>${w.n}</b><span>${esc(w.cl)}</span>${(
      on || []
    )
      .slice(0, 2)
      .map(s => L.av(s))
      .join('')}</div>`;
  };
  let msg = '';
  if (done) msg = '<div class="pzmsg xwok"><b>Solved!</b></div>';
  else if (p.phase === 'play') {
    if (!p.last) msg = '<div class="pzmsg">Type your answer on your phone</div>';
    else if (p.last.ok)
      msg = `<div class="pzmsg xwok">${L.av(p.last.by)}<b>${esc(p.last.ans)}</b><span>${nm(S, p.last.by)} got it!</span></div>`;
    else msg = `<div class="pzmsg">Not quite, ${nm(S, p.last.by)}. Try ${lab} again</div>`;
  }
  const solved = p.words.filter(w => w.by).length;
  paint(
    el,
    `<div class="pztv xw"><div class="pzst"><div class="pzbd"><div class="xwg${done ? ' done' : ''}" style="grid-template-columns:repeat(${p.C},160px)">${cells}</div></div>
      <div class="pzside"><div><div class="pzttl">Crossword</div><div class="pzsub"><span>Solve it together · ${solved} of ${p.words.length}</span>${p.phase === 'play' ? `<b data-pzdl="${p.dl}">${left(p.dl)}</b>` : ''}</div></div>${players(S, p)}
      <div class="xwc"><div><h3>Across</h3>${p.words
        .filter(w => !w.d)
        .map(clue)
        .join('')}</div><div><h3>Down</h3>${p.words
        .filter(w => w.d)
        .map(clue)
        .join('')}</div></div>${msg}</div></div></div>`,
  );
  fit(el);
}

// Puzzles: Word Search on the phone
let drag = null;
const X = { gid: null, pick: null, typed: {}, told: '', wrong: 0, bad: false }; // your crossword: the word you are on, letters typed by square
function phWs(S, p, me) {
  const mine = p.scores[me] || 0,
    nf = Object.keys(p.found).length,
    place = p.P.filter(s => p.scores[s] > mine).length + 1,
    hint = p.hint && midOf(p.hint.i, p.n),
    missed = p.miss && p.miss[me] && p.miss[me] === p.k;
  const line = missed
    ? '<b>Not one of the words. Try again</b>'
    : p.hint
      ? `<b>Hint: ${p.hint.w} starts at the ring</b>`
      : p.last && p.last.k === p.k
        ? `<b class="yes" style="--pc:${colOf(S, p.last.by)}">${p.last.by === me ? 'You' : nm(S, p.last.by)} found ${p.last.w}!</b>`
        : 'Drag across a word: across, down or slanted';
  return `<div class="wstop"><em>${ART[p.about] || '🔎'}</em><div><b>${esc(p.theme)}</b><span>${nf} of ${p.words.length} found</span></div><i class="pzclock" data-pzdl="${p.dl}">${left(p.dl)}</i></div>
      <div class="wsp${missed ? ' no' : ''}" data-pzg="1">${p.grid
        .split('')
        .map((c, i) => `<i data-ci="${i}">${c}</i>`)
        .join(
          '',
        )}<svg viewBox="0 0 ${p.n} ${p.n}">${foundStrokes(S, p)}${hint ? `<circle class="wshint" cx="${hint[0]}" cy="${hint[1]}" r=".44"/>` : ''}</svg><svg class="mine" viewBox="0 0 ${p.n} ${p.n}" style="--pc:${colOf(S, me)}"></svg></div>
      <div class="wsline">${line}</div>
      <div class="wsl">${p.words.map(w => `<span class="${p.found[w.w] ? 'f' : ''}" style="--pc:${p.found[w.w] ? colOf(S, p.found[w.w]) : '#eee'}">${w.w}</span>`).join('')}</div>
      <div class="wsme"><b>${mine}</b><span>${mine === 1 ? 'word' : 'words'} for you</span>${p.P.length > 1 && nf ? `<em>${place}${['', 'st', 'nd', 'rd'][place] || 'th'} place</em>` : ''}</div>`;
}

// Puzzles: typing in the Crossword
const xwWord = p => p.words.find(w => w.id === X.pick);
const xwBlanks = (p, w) => w.cells.filter(i => !p.fill[i]);
/* the next (or previous) clue that still needs an answer */
function xwStep(p, by) {
  const from = p.words.indexOf(xwWord(p)),
    N = p.words.length;
  for (let j = 1; j <= N; j++) {
    const w = p.words[(from + by * j + N * 2) % N];
    if (!w.by) return xwPick(w.id);
  }
}
function xwPick(id) {
  X.pick = id;
  X.typed = {};
  X.bad = false;
}
/* bring the saved word and letters in line with what the TV says now */
function xwSync(p, me) {
  if (X.gid !== p.gid) Object.assign(X, { gid: p.gid, pick: null, typed: {}, told: '', wrong: 0, bad: false });
  const mine = p.wrong[me];
  if (mine && mine.k !== X.wrong) {
    X.wrong = mine.k;
    if (mine.id === X.pick) {
      X.typed = {};
      X.bad = true;
      X.told = X.pick + ':0'; // the TV cleared them too
      L.buzz && L.buzz([30, 40, 30]);
    }
  }
  const w = xwWord(p);
  if (!w || w.by) {
    const taken = Object.keys(p.at)
        .filter(s => s !== me)
        .map(s => p.at[s].id),
      open = p.words.filter(x => !x.by),
      free = open.filter(x => !taken.includes(x.id)),
      next = free.length ? free[p.P.indexOf(me) % free.length] : open[0]; // everyone starts on a different clue
    if (next) xwPick(next.id);
  }
  for (const c in X.typed) if (p.fill[c]) delete X.typed[c];
}
/* tell the TV which word you are on and how far you are */
function xwTell() {
  const n = Object.keys(X.typed).length,
    now = X.pick + ':' + n;
  if (X.pick == null || X.told === now) return;
  X.told = now;
  L.g('at', { id: X.pick, n });
}
function xwDo(v) {
  const S = L.state,
    p = S && S.pub,
    el = document.querySelector('.pzph.xw');
  if (!p || p.phase !== 'play' || !el) return;
  const w = xwWord(p);
  if (!w) return;
  const blanks = xwBlanks(p, w),
    at = blanks.find(i => !X.typed[i]);
  if (v.step) xwStep(p, v.step);
  else if (v.cell != null) {
    const here = p.words.filter(x => x.cells.includes(v.cell) && !x.by);
    if (!here.length) return;
    const k = here.indexOf(w);
    if (k < 0 || here.length > 1) xwPick(here[(k + 1) % here.length].id);
  } else if (v.key === 'DEL') {
    const last = blanks.filter(i => X.typed[i]).pop();
    if (last != null) delete X.typed[last];
  } else if (at != null) {
    X.bad = false;
    X.typed[at] = v.key;
    if (blanks.every(i => X.typed[i]))
      L.g('solve', { id: w.id, txt: w.cells.map(i => p.fill[i] || X.typed[i]).join('') });
  }
  L.buzz && L.buzz(8);
  G_XW.ph(el.parentNode, S);
}
const press = e => e.target.closest && e.target.closest('.pzph.xw [data-xw]');
document.addEventListener(
  'pointerdown',
  e => {
    const b = press(e);
    if (!b) return;
    e.preventDefault();
    xwDo(JSON.parse(b.dataset.xw));
  },
  { passive: false },
);
document.addEventListener('click', e => {
  const b = e.detail === 0 && press(e); // a button chosen with a keyboard or a screen reader
  if (b) xwDo(JSON.parse(b.dataset.xw));
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !document.querySelector('.pzph.xw')) return;
  if (/^(INPUT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return;
  if (/^[a-z]$/i.test(e.key)) xwDo({ key: e.key.toUpperCase() });
  else if (e.key === 'Backspace') xwDo({ key: 'DEL' });
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') xwDo({ step: e.key === 'ArrowLeft' ? -1 : 1 });
});

// Puzzles: the Crossword on the phone
const xwBtn = (v, text, cls = '', more = '') =>
  `<button class="${cls}" data-xw='${JSON.stringify(v)}' ${more}>${text}</button>`;
function phXw(S, p, me) {
  xwSync(p, me);
  xwTell();
  const nums = {},
    others = {};
  p.words.forEach(w => (nums[w.cells[0]] = w.n));
  for (const s of p.P) {
    const w = s !== me && p.at[s] && p.words.find(x => x.id === p.at[s].id && !x.by);
    if (w) w.cells.forEach(c => (others[c] = colOf(S, s)));
  }
  const w = xwWord(p);
  if (!w) return `<div class="cxwait">${L.fig(me, 'cheer')}<b>Solved!</b></div>`;
  const now = xwBlanks(p, w).find(i => !X.typed[i]);
  const grid = Array.from({ length: p.R * p.C }, (_, i) => {
    if (p.block.includes(i)) return '<i></i>';
    const cls = [w.cells.includes(i) && 'hi', i === now && 'now', others[i] && 'oth'].filter(Boolean).join(' '),
      col = p.cellBy[i] ? `--pc:color-mix(in srgb,${colOf(S, p.cellBy[i])} 75%,#000);` : '';
    return xwBtn(
      { cell: i },
      `${nums[i] ? `<small>${nums[i]}</small>` : ''}${p.fill[i] || X.typed[i] || ''}`,
      cls,
      `style="${col}${others[i] ? `--oc:${others[i]}` : ''}"`,
    );
  }).join('');
  const keys = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
    .map(
      (row, r) =>
        `<div>${[...row].map(k => xwBtn({ key: k }, k)).join('')}${r === 2 ? xwBtn({ key: 'DEL' }, 'Delete', 'wide') : ''}</div>`,
    )
    .join('');
  const head = X.bad
    ? `${esc((p.wrong[me] || {}).txt || 'That')} isn't it. Try again`
    : `${w.n} ${w.d ? 'Down' : 'Across'} · ${w.len} letters`;
  return `<div class="xwp${X.bad ? ' bad' : ''}" style="grid-template-columns:repeat(${p.C},1fr)">${grid}</div>
      <div class="xwbar">${xwBtn({ step: -1 }, '‹', '', 'aria-label="Previous clue"')}<span><b>${head}</b>${esc(w.cl)}</span>${xwBtn({ step: 1 }, '›', '', 'aria-label="Next clue"')}</div>
      <div class="xwkeys">${keys}</div>`;
}

// Puzzles: a finger marks a word
// word search drag (pointer events on the page, so a repaint mid-drag doesn't lose it)
const cellAt = (x, y) => {
  const e = document.elementFromPoint(x, y);
  return e && e.closest && e.closest('[data-ci]');
};
function selLine(a, b) {
  const n = 12,
    r0 = Math.floor(a / n),
    c0 = a % n,
    r1 = Math.floor(b / n),
    c1 = b % n,
    dr = r1 - r0,
    dc = c1 - c0;
  let R = r1,
    C = c1;
  if (dr && dc && Math.abs(dr) !== Math.abs(dc)) {
    if (Math.abs(dr) > 2 * Math.abs(dc)) C = c0;
    else if (Math.abs(dc) > 2 * Math.abs(dr)) R = r0;
    else {
      const m = Math.min(Math.abs(dr), Math.abs(dc));
      R = r0 + Math.sign(dr) * m;
      C = c0 + Math.sign(dc) * m;
    }
  }
  const sr = Math.sign(R - r0),
    sc = Math.sign(C - c0),
    Ln = Math.max(Math.abs(R - r0), Math.abs(C - c0)) + 1;
  return Array.from({ length: Ln }, (_, i) => (r0 + sr * i) * n + c0 + sc * i);
}
function showSel(cells) {
  const over = document.querySelector('.wsp svg.mine');
  document.querySelectorAll('.wsp i.sel').forEach(e => e.classList.remove('sel'));
  if (!over) return;
  over.innerHTML = cells && cells.length ? stroke(cells[0], cells[cells.length - 1], 12, 'var(--pc)') : '';
  (cells || []).forEach(i => {
    const e = document.querySelector(`.wsp [data-ci="${i}"]`);
    e && e.classList.add('sel');
  });
}
/* the big screen draws along with the finger, five times a second at most */
let told = 0;
function tellDrag() {
  if (Date.now() - told < 200 || drag.cells.length < 2 || L.onePhone) return;
  told = Date.now();
  L.g('at', { s: drag.cells[0], e: drag.cells[drag.cells.length - 1] });
}
document.addEventListener(
  'pointerdown',
  e => {
    const c = e.target.closest && e.target.closest('.wsp [data-ci]');
    if (!c) return;
    e.preventDefault();
    drag = { a: +c.dataset.ci, cells: [+c.dataset.ci] };
    showSel(drag.cells);
  },
  { passive: false },
);
document.addEventListener('pointermove', e => {
  if (!drag) return;
  const c = cellAt(e.clientX, e.clientY);
  if (!c) return;
  const now = selLine(drag.a, +c.dataset.ci);
  if (now[now.length - 1] === drag.cells[drag.cells.length - 1]) return;
  drag.cells = now;
  showSel(now);
  tellDrag();
  L.buzz && L.buzz(5);
});
const up = () => {
  if (!drag) return;
  const d = drag;
  drag = null;
  if (d.cells.length > 1) {
    L.g('find', { s: d.cells[0], e: d.cells[d.cells.length - 1] });
    L.buzz && L.buzz(12);
  } else if (told) L.g('at', {}); // let go without a word
  setTimeout(() => showSel(null), 250);
};
document.addEventListener('pointerup', up);
document.addEventListener('pointercancel', up);

// Puzzles: both games
const TT = { tvws: 'Word Search', tvxw: 'Crossword' };
function mk(key) {
  return {
    title: TT[key],
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      const p = S.pub;
      if (p) {
        (key === 'tvws' ? tvWs : tvXw)(el, S, p);
        const l = p.last,
          wd = l && l.ok !== false && p.words.find(w => (key === 'tvws' ? w.w === l.w : w.id === l.id)),
          k = wd && p.phase === 'play' ? p.gid + ':' + (wd.w || wd.id) : '';
        const n = performance.now();
        if (k && el.__hop !== k) {
          el.__hop = k;
          el.__ht = n;
        }
        const g = el.querySelector('.wsg,.xwg'),
          el0 = n - el.__ht;
        if (k && g && el0 < 700 + wd.cells.length * 85 && el.__hg !== g) {
          el.__hg = g;
          const is = el.querySelectorAll(key === 'tvws' ? '.wsg i' : '.xwg i'),
            col = colOf(S, l.by);
          if (is.length >= wd.cells.length)
            wd.cells.forEach((c, j) => {
              const e = is[c];
              if (e && e.animate) {
                e.style.position = 'relative';
                e.style.zIndex = 5;
                e.animate(
                  [
                    { transform: 'none' },
                    { transform: 'translateY(-26px) scale(1.45) rotate(-7deg)', color: col, offset: 0.4 },
                    { transform: 'translateY(4px) scale(.94)', offset: 0.75 },
                    { transform: 'none' },
                  ],
                  { duration: 620, delay: j * 85, easing: 'ease-out' },
                ).currentTime = el0;
              }
            });
        }
      }
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat;
      if (!p) return;
      if (!p.P.includes(me))
        return paint(el, `<div class="cxwait pzend"><b>Watch the TV</b><span>${TT[key]} is on</span></div>`);
      if (key === 'tvws' && p.phase === 'solved')
        return paint(
          el,
          `<div class="cxwait pzend">${L.fig(me, 'cheer')}<b>Every word found!</b><span>You found ${p.scores[me] || 0}</span></div>`,
        );
      if (p.phase === 'end' || p.over) {
        const w = p.over && p.over.winner;
        return paint(
          el,
          `<div class="cxwait pzend">${L.fig(me, w === me ? 'cheer' : 'happy')}<b>${w === me ? 'You won!' : w === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc((p.over && p.over.summary) || '')}</span></div>`,
        );
      }
      const h = `<div class="pzph${key === 'tvxw' ? ' xw' : ''}">${key === 'tvws' ? '' : `<h1 class="h" style="margin:0">${TT[key]}</h1>`}${key === 'tvws' ? phWs(S, p, me) : phXw(S, p, me)}</div>`;
      paint(el, h);
      if (drag) showSel(drag.cells);
    },
  };
}
const G_XW = mk('tvxw');
L.game('tvws', mk('tvws'));
L.game('tvxw', G_XW);

})();
// Puzzles: hints and marked words
addStyles(
  'html.tv .pztv{background:radial-gradient(ellipse at 40% 35%,#FFFFFF,#FFF0F6 45%,#FFDCEA)!important;color:#2A2D3A!important}',
);
addStyles(`
      .pztv .wshint,
      .pzph .wshint {
        fill: none;
        stroke: #f2559a;
        stroke-width: 0.1;
        transform-box: fill-box;
        transform-origin: center;
        animation: ptcring 1.1s ease-in-out infinite;
      }
      @keyframes ptcring {
        50% {
          transform: scale(1.14);
        }
      }
      .pztv .xwc div.c.s,
      .pztv .wsw div.f {
        background: color-mix(in srgb, var(--pc) 45%, #fff) !important;
        color: #1e2233 !important;
      }
      .pztv .pzp {
        background: #fff !important;
        color: #2a2d3a;
      }
      .pztv .pzp span {
        color: #c2337a !important;
      }
    `);

