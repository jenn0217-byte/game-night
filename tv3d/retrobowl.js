/* Made by tools/one-phone-screens.js from public/games/retrobowl.js. Do not edit here. */
/* Made by tools/build.js from src/games/retrobowl. Change it there. */
(() => {
// Football: what it needs
/* Retro Bowl on the TV. The TV runs the game with the same engine as the phone app (rbengine.js, generated);
   phones are controllers: offense = drag pad (drag back to throw, swipes to dodge) + RUN, kick button, 4th-down buttons;
   defense = joystick + JUMP + SWITCH. vs = offense vs defense, swap every drive. coop = both of you vs a computer team. */
const { esc, paint } = L;
const PADS = 260; // pad width in the engine's screen units: a full-width drag is a long bomb
let G = null;

const X = () => window.RetroBowlEngine;

addStyles(`
/* Football: how the TV and the phones look */
.rbtv {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: #111;
}
.rbtv canvas {
  flex: 1;
  width: 100%;
  min-height: 0;
  image-rendering: pixelated;
  display: block;
}
.rbroles {
  height: 56px;
  display: flex;
  gap: 28px;
  align-items: center;
  justify-content: center;
  font: 900 22px system-ui;
  color: #fff;
  background: #111;
}
.rbroles span {
  display: flex;
  gap: 10px;
  align-items: center;
}
.rbroles i {
  font-style: normal;
  padding: 4px 12px;
  border-radius: 999px;
  background: #2a62e8;
}
.rbroles i.d {
  background: #c0392b;
}
.rbprev {
  width: 420px;
  height: 180px;
  image-rendering: pixelated;
}
.rbwrap {
  flex: 1;
  display: flex;
  gap: 12px;
  min-height: 0;
  padding: 4px 0;
  user-select: none;
  -webkit-user-select: none;
}
.rbpad {
  flex: 1;
  border-radius: 22px;
  background: #1f5a12;
  box-shadow: inset 0 0 0 4px #2e7d1e;
  touch-action: none;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: rgba(255, 255, 255, 0.75);
  font: 800 15px system-ui;
  padding: 14px;
  min-height: 240px;
}
.rbside {
  width: 128px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.rbbtn {
  flex: 1;
  border: 0;
  border-radius: 22px;
  color: #fff;
  font: 900 22px system-ui;
  touch-action: none;
  box-shadow: 0 6px 0 rgba(0, 0, 0, 0.35);
}
.rbbtn:disabled {
  opacity: 0.35;
}
.rbrun {
  background: #2a62e8;
}
.rbjump {
  background: #c0392b;
}
.rbsw {
  background: #555;
}
.rbkick {
  background: #e8a400;
  font-size: 34px;
}
.rbcol {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.rbsws {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}
.rbsws button {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 0 0 1px #ccd;
}
.rbsws button.on {
  box-shadow: 0 0 0 4px #1e2233;
}
.rbsws button:disabled {
  opacity: 0.25;
}

.rbc {
  --tm: #2a62e8;
  --tm2: #1e4fb8;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  background: #10140f;
  border-radius: 18px;
  padding: 8px;
  color: #fff;
  font-family: system-ui;
  user-select: none;
  -webkit-user-select: none;
  box-shadow: inset 0 0 0 3px #232b20;
}
.rbsb {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #000;
  border-radius: 10px;
  padding: 6px 10px;
  font:
    10px Press Start,
    monospace;
  letter-spacing: 0.5px;
  white-space: nowrap;
}
.rbt {
  display: flex;
  align-items: center;
  gap: 6px;
}
.rbt b {
  font-weight: 400;
}
.rbt em {
  font-style: normal;
  color: #ffc1da;
  min-width: 18px;
}
.rbdot {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  border: 2px solid #fff;
  display: inline-block;
}
.rbq {
  margin-left: auto;
  color: #cfd;
}
.rbdd {
  color: #ffc1da;
}
.rbban {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 0 4px;
  min-height: 22px;
}
.rbrole {
  font:
    12px Press Start,
    monospace;
  color: var(--tmt, #fff);
  background: var(--tm);
  padding: 6px 10px;
  border-radius: 8px;
  box-shadow: 0 3px 0 var(--tm2);
}
.rbwho {
  font: 800 13px system-ui;
  color: #cfd;
}
.rbres {
  margin-left: auto;
  font:
    10px Press Start,
    monospace;
  color: #ffc1da;
  animation: rbblink 0.5s steps(2) infinite;
}
@keyframes rbblink {
  50% {
    opacity: 0.35;
  }
}
.rbmain {
  flex: 1;
  display: flex;
  gap: 10px;
  min-height: 0;
}
.rbpad {
  position: relative;
  flex: 1;
  border-radius: 16px;
  overflow: hidden;
  touch-action: none;
  background: repeating-linear-gradient(90deg, #2e7d1e 0 38px, #357f22 38px 76px);
  box-shadow:
    inset 0 0 0 4px #1f5a12,
    inset 0 0 0 7px rgba(255, 255, 255, 0.18);
}
.rbpad::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(90deg, transparent 0 37px, rgba(255, 255, 255, 0.28) 37px 39px);
  pointer-events: none;
}
.rbpad canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.rbhint {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  pointer-events: none;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.5);
}
.rbhint b {
  font:
    13px Press Start,
    monospace;
  color: #fff;
}
.rbhint span {
  font: 800 13px system-ui;
  color: rgba(255, 255, 255, 0.8);
}
.rbhint::before {
  content: '';
  width: 56px;
  height: 36px;
  border-radius: 50%;
  background: #8b4a1c;
  box-shadow: inset 0 0 0 3px #5e2f0e;
  margin-bottom: 4px;
  background-image: linear-gradient(90deg, transparent 44%, #fff 44% 56%, transparent 56%);
}
.rbpad.on .rbhint,
.rbpad.on .rbsw {
  opacity: 0;
}
.rbsw {
  position: absolute;
  font:
    9px Press Start,
    monospace;
  font-style: normal;
  color: rgba(255, 255, 255, 0.7);
  background: rgba(0, 0, 0, 0.35);
  padding: 5px 7px;
  border-radius: 6px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s;
}
.rbpad.carry .rbsw {
  opacity: 1;
}
.rbpad.carry .rbhint b {
  font-size: 0;
}
.rbpad.carry .rbhint b::after {
  content: 'SWIPE';
  font-size: 13px;
}
.rbpad.carry .rbhint span {
  font-size: 0;
}
.rbpad.carry .rbhint span::after {
  content: 'you have the ball, run!';
  font-size: 13px;
}
.rbsw.u {
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
}
.rbsw.d {
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
}
.rbsw.l {
  left: 8px;
  top: 50%;
  transform: translateY(-50%);
}
.rbsw.r {
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
}
.rbyl {
  position: absolute;
  left: 10px;
  top: 8px;
  font:
    8px Press Start,
    monospace;
  color: rgba(255, 255, 255, 0.7);
  pointer-events: none;
}
.rbside {
  width: 132px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.rbbtn {
  flex: 1;
  position: relative;
  border: 0;
  border-radius: 16px;
  color: #fff;
  font:
    15px Press Start,
    monospace;
  touch-action: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-shadow:
    0 6px 0 rgba(0, 0, 0, 0.45),
    inset 0 -4px 0 rgba(0, 0, 0, 0.18),
    inset 0 3px 0 rgba(255, 255, 255, 0.18);
  transition: transform 0.05s;
}
.rbbtn:active {
  transform: translateY(4px);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.45);
}
.rbbtn small {
  font: 800 11px system-ui;
  opacity: 0.85;
  text-transform: none;
}
.rbbtn .ic {
  font-size: 22px;
  line-height: 1;
}
.rbbtn:disabled {
  filter: grayscale(0.8);
  opacity: 0.35;
}
.rbrun {
  background: var(--tm);
  color: var(--tmt, #fff);
}
.rbjump {
  background: #c0392b;
}
.rbswb {
  background: #4a5160;
}
.rbgo {
  background: #2e9e44;
  color: #fff;
}
.rbkick {
  background: linear-gradient(#f2b21b, #d98e00);
  color: #1b1b1b;
  font-size: 22px;
}
.rbbig {
  flex: 1;
}
.rbkick .ring {
  position: absolute;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 4px solid rgba(255, 255, 255, 0.7);
  animation: rbring 1s ease-out infinite;
  pointer-events: none;
}
@keyframes rbring {
  from {
    transform: scale(0.4);
    opacity: 1;
  }
  to {
    transform: scale(1.6);
    opacity: 0;
  }
}
.rbdlg .rbbtn {
  font-size: 14px;
}
.rbstickw {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 0;
}
.rbstick {
  width: min(100%, calc(100vh - 190px), 280px) !important;
  aspect-ratio: 1;
  background: radial-gradient(circle, #2a2f3a 0 55%, #1b1f27 56%) !important;
  box-shadow:
    inset 0 0 0 6px var(--tm),
    0 0 0 4px #000 !important;
  position: relative;
}
.rbstick i {
  width: 30% !important;
  height: 30% !important;
  margin: -15% !important;
  background: radial-gradient(circle at 35% 35%, #fff7a8, #fbf236 45%, #c9bf1c) !important;
}
.rbstick .ar {
  position: absolute;
  color: rgba(255, 255, 255, 0.35);
  font-size: 14px;
}
.rbstick .ar.u {
  top: 6%;
  left: 50%;
  transform: translateX(-50%);
}
.rbstick .ar.d {
  bottom: 6%;
  left: 50%;
  transform: translateX(-50%);
}
.rbstick .ar.l {
  left: 6%;
  top: 50%;
  transform: translateY(-50%);
}
.rbstick .ar.r {
  right: 6%;
  top: 50%;
  transform: translateY(-50%);
}
.rbcap {
  font: 800 11px system-ui;
  color: rgba(255, 255, 255, 0.6);
}
.rbwatch {
  align-items: center;
  justify-content: center;
  text-align: center;
}
.rbwatch div {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.rbwatch b {
  font:
    16px Press Start,
    monospace;
}
.rbwatch span {
  font: 800 14px system-ui;
  color: #cfd;
}

.nes {
  --tm: #2a62e8;
  --tm2: #1e4fb8;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: 0;
  user-select: none;
  -webkit-user-select: none;
  font-family: system-ui;
}
.nesbar {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #0c0c0c;
  border-radius: 8px;
  padding: 6px 10px;
  color: #fff;
  font:
    10px Press Start,
    monospace;
  white-space: nowrap;
  box-shadow: inset 0 0 0 2px #2a2a2a;
}
.nesbody {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  background: linear-gradient(#dcdcdc, #c4c4c4);
  border-radius: 14px;
  padding: 8px 12px 12px;
  box-shadow:
    inset 0 2px 0 #f2f2f2,
    inset 0 -3px 0 #9d9d9d,
    0 6px 14px rgba(0, 0, 0, 0.35);
}
.neslab {
  font:
    11px Press Start,
    monospace;
  color: #c8102e;
  letter-spacing: 1px;
  white-space: nowrap;
}
.nesrole {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 22px;
}
.nesrole .rbrole {
  font:
    10px Press Start,
    monospace;
  background: var(--tm);
  color: var(--tmt, #fff);
  padding: 5px 8px;
  border-radius: 5px;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35);
}
.nesrole .rbwho {
  font: 800 12px system-ui;
  color: #333;
}
.nesrole .rbres {
  font:
    9px Press Start,
    monospace;
  color: #c8102e;
  animation: rbblink 0.5s steps(2) infinite;
}
.nesface {
  flex: 1;
  min-height: 0;
  margin-top: 6px;
  display: grid;
  grid-template-columns: 1fr 1.25fr 1.15fr;
  gap: 10px;
  background: #141414;
  border-radius: 10px;
  padding: 12px;
  box-shadow:
    inset 0 0 0 3px #2b2b2b,
    inset 0 4px 10px rgba(0, 0, 0, 0.6);
}
.nesL {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.dpad {
  position: relative;
  width: min(100%, 150px);
  aspect-ratio: 1;
  touch-action: none;
}
.dpad .dh,
.dpad .dv {
  position: absolute;
  background: linear-gradient(#2c2c2c, #111);
  border-radius: 6px;
  box-shadow:
    0 3px 0 #000,
    inset 0 1px 0 #444;
}
.dpad .dh {
  left: 0;
  right: 0;
  top: 33%;
  height: 34%;
}
.dpad .dv {
  top: 0;
  bottom: 0;
  left: 33%;
  width: 34%;
}
.dpad .dc {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 22%;
  height: 22%;
  margin: -11%;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #333, #0d0d0d);
  box-shadow: inset 0 2px 3px #000;
}
.dpad b {
  position: absolute;
  color: #555;
  font-size: 12px;
  line-height: 1;
  pointer-events: none;
}
.dpad .tu {
  top: 6%;
  left: 50%;
  transform: translateX(-50%);
}
.dpad .td {
  bottom: 6%;
  left: 50%;
  transform: translateX(-50%);
}
.dpad .tl {
  left: 6%;
  top: 50%;
  transform: translateY(-50%);
}
.dpad .tr {
  right: 6%;
  top: 50%;
  transform: translateY(-50%);
}
.dpad[data-d='u'] .tu,
.dpad[data-d='d'] .td,
.dpad[data-d='l'] .tl,
.dpad[data-d='r'] .tr {
  color: #e4002b;
}
.dpad.off {
  opacity: 0.35;
}
.dlab {
  font:
    8px Press Start,
    monospace;
  color: #bbb;
  min-height: 10px;
}
.nesM {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  touch-action: none;
}
.nesstripe {
  position: absolute;
  left: 6px;
  right: 6px;
  top: 10px;
  height: 60%;
  background: repeating-linear-gradient(#bdbdbd 0 7px, #141414 7px 14px);
  border-radius: 4px;
  opacity: 0.9;
}
.nesM.drag .nesstripe {
  background: repeating-linear-gradient(#9a9a9a 0 7px, #141414 7px 14px);
}
.nesM canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}
.neshint {
  position: relative;
  z-index: 1;
  margin-top: -18%;
  font:
    9px Press Start,
    monospace;
  color: #fff;
  background: #141414;
  padding: 5px 7px;
  border-radius: 4px;
  text-align: center;
  line-height: 1.5;
}
.nesM.on .neshint {
  opacity: 0;
}
.neshint:empty {
  display: none;
}
.nesss {
  position: absolute;
  bottom: 10px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 12px;
}
.nesss span {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font:
    7px Press Start,
    monospace;
  color: #c8102e;
}
.nesss i {
  width: 38px;
  height: 12px;
  border-radius: 7px;
  background: #2d2d2d;
  box-shadow:
    0 0 0 3px #bdbdbd,
    inset 0 2px 0 #444;
}
.nesR {
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  gap: 8px;
}
.nesbtn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  position: relative;
}
.nesbtn:first-child {
  margin-top: 26px;
}
.nesbtn .well {
  width: min(15vh, 78px, 9vw + 20px);
  aspect-ratio: 1;
  background: #cfcfcf;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 -2px 0 #9e9e9e;
}
.nesbtn button {
  width: 80%;
  height: 80%;
  border-radius: 50%;
  border: 0;
  background: radial-gradient(circle at 38% 32%, #ff5a5a, #c8102e 55%, #8e0a1f);
  box-shadow:
    0 4px 0 #5e0614,
    inset 0 -3px 0 rgba(0, 0, 0, 0.25);
  touch-action: none;
  transition: transform 0.04s;
}
.nesbtn button.dn {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #5e0614;
}
.nesbtn button:disabled {
  filter: grayscale(1) brightness(0.6);
}
.nesbtn i {
  font: 900 16px system-ui;
  font-style: normal;
  color: #c8102e;
  position: absolute;
  right: -12px;
  bottom: 26px;
}
.nesbtn small {
  font:
    8px Press Start,
    monospace;
  color: #fff;
  min-height: 10px;
  text-align: center;
  max-width: 90px;
  line-height: 1.4;
}
.nes.kick .na {
  box-shadow:
    0 4px 0 #5e0614,
    0 0 0 4px #f2559a;
  animation: rbpulse 0.8s ease-in-out infinite;
}
@keyframes rbpulse {
  50% {
    box-shadow:
      0 4px 0 #5e0614,
      0 0 0 9px rgba(255, 79, 154, 0.3);
  }
}

#app:has(.nes) {
  max-width: none;
}
.sn {
  display: flex;
  height: calc(100vh - 146px);
  height: calc(100dvh - 146px);
  min-height: 190px;
}
.snbody {
  flex: 1;
  position: relative;
  display: grid;
  grid-template-columns: min(38%, calc(100dvh - 150px)) minmax(150px, 1fr) min(38%, calc(100dvh - 150px));
  align-items: center;
  background: linear-gradient(#e2e2e6, #c6c6cc);
  border-radius: 999px;
  padding: 10px 14px;
  min-height: 0;
  box-shadow:
    inset 0 3px 0 #f6f6f8,
    inset 0 -5px 0 #a6a6ae,
    0 8px 16px rgba(0, 0, 0, 0.35);
}
.snL {
  width: 100%;
  aspect-ratio: 1;
  max-height: 100%;
  justify-self: center;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: radial-gradient(circle, #d6d6db 0 58%, #cbcbd1 59% 62%, transparent 63%);
}
.snL .dpad {
  width: 62%;
}
.snL .dpad .dh,
.snL .dpad .dv {
  background: linear-gradient(#3a3a3e, #18181b);
  box-shadow:
    0 3px 0 #0a0a0a,
    inset 0 1px 0 #55555a;
}
.snL .dlab {
  color: #55555c;
}
.nesM {
  height: 100%;
  min-width: 0;
  margin: 0 6px;
  border-radius: 24px;
  background: rgba(0, 0, 0, 0.04);
  box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.06);
  justify-content: flex-start;
  padding-top: 10px;
}
.nesM.drag {
  background: repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.035) 0 22px, rgba(0, 0, 0, 0.07) 22px 24px);
  box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.12);
}
.nesM .nesrole {
  position: relative;
  z-index: 3;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-height: 0;
}
.nesM .rbwho {
  font: 800 12px system-ui;
  color: #55555c;
}
.nesM .neshint {
  margin-top: auto;
  margin-bottom: auto;
  background: none;
  color: #6a6a72;
  font:
    9px Press Start,
    monospace;
}
.nesM .rbres {
  position: absolute;
  top: 58px;
  left: 0;
  right: 0;
  text-align: center;
  font:
    9px Press Start,
    monospace;
  color: #c8102e;
  animation: rbblink 0.5s steps(2) infinite;
  z-index: 3;
}
.snss {
  position: absolute;
  bottom: 14px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 14px;
}
.snss span {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  font:
    7px Press Start,
    monospace;
  color: #7a7a82;
}
.snss i {
  width: 34px;
  height: 11px;
  border-radius: 7px;
  background: linear-gradient(#5a5a60, #2e2e33);
  transform: rotate(-28deg);
  box-shadow: 0 2px 0 #1b1b1e;
}
.snR {
  width: 100%;
  aspect-ratio: 1;
  max-height: 100%;
  justify-self: center;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: radial-gradient(circle, #d6d6db 0 58%, #cbcbd1 59% 62%, transparent 63%);
}
.sndisc {
  position: relative;
  width: 88%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 45% 40%, #6c6c74, #4a4a52);
  box-shadow:
    inset 0 3px 6px rgba(0, 0, 0, 0.45),
    0 2px 0 #f2f2f4;
  transform: rotate(-22deg);
}
.sb {
  position: absolute;
  width: 30%;
  aspect-ratio: 1;
  transform: rotate(22deg);
}
.sb.x {
  left: 35%;
  top: 4%;
}
.sb.b {
  left: 35%;
  bottom: 4%;
}
.sb.y {
  left: 4%;
  top: 35%;
}
.sb.a {
  right: 4%;
  top: 35%;
}
.sb button {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 0;
  touch-action: none;
  transition: transform 0.04s;
  box-shadow:
    0 4px 0 rgba(0, 0, 0, 0.45),
    inset 0 -3px 0 rgba(0, 0, 0, 0.2),
    inset 0 3px 0 rgba(255, 255, 255, 0.35);
}
.sb.x button {
  background: radial-gradient(circle at 38% 32%, #6f8dff, #2f4fd8 60%, #1f339a);
}
.sb.a button {
  background: radial-gradient(circle at 38% 32%, #ff6464, #d3202e 60%, #8c0f19);
}
.sb.b button {
  background: radial-gradient(circle at 38% 32%, #ffe06b, #f2b21b 60%, #b07a00);
}
.sb.y button {
  background: radial-gradient(circle at 38% 32%, #6be08a, #1e9e4a 60%, #11632d);
}
.sb button.dn {
  transform: translateY(3px);
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.45);
}
.sb button:disabled {
  filter: saturate(0.55) brightness(0.8);
  opacity: 0.5;
}
.sb i {
  position: absolute;
  font: 900 11px system-ui;
  font-style: normal;
  color: #e8e8ec;
  pointer-events: none;
}
.sb.x i {
  left: -14%;
  top: -6%;
}
.sb.a i {
  right: -14%;
  top: -6%;
}
.sb.b i {
  right: -14%;
  bottom: -6%;
}
.sb.y i {
  left: -14%;
  bottom: -6%;
}
.sb small {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font:
    7px Press Start,
    monospace;
  text-align: center;
  line-height: 1.3;
  width: 110%;
  white-space: normal;
  color: #fff;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.6);
  pointer-events: none;
  white-space: nowrap;
}
.sb i {
  display: none;
}
.sb button:disabled + i + small {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
}
.snL .dpad.off {
  opacity: 0.75;
  filter: none;
}
.nes.kick .sb.a button {
  box-shadow:
    0 4px 0 rgba(0, 0, 0, 0.45),
    0 0 0 4px #f2559a;
  animation: rbpulse2 0.8s ease-in-out infinite;
}
@keyframes rbpulse2 {
  50% {
    box-shadow:
      0 4px 0 rgba(0, 0, 0, 0.45),
      0 0 0 9px rgba(255, 79, 154, 0.35);
  }
}
.nesbar {
  margin-bottom: 2px;
}

html:has(.nes),
html:has(.nes) body {
  overscroll-behavior: none;
}
.snL {
  position: relative;
  touch-action: none;
  overflow: hidden;
}
.snL canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}
.stk {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 46%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(circle at 50% 45%, #3b3b41, #1d1d21 70%);
  box-shadow:
    inset 0 3px 8px rgba(0, 0, 0, 0.6),
    0 2px 0 #f4f4f6;
  pointer-events: none;
  transition: opacity 0.15s;
}
.stk .knob {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 58%;
  height: 58%;
  margin: -29%;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #6b6b73, #2a2a2f 70%);
  box-shadow:
    0 5px 0 #0c0c0e,
    inset 0 2px 0 rgba(255, 255, 255, 0.18);
  transition: transform 0.05s;
}
.stk .knob::after {
  content: '';
  position: absolute;
  inset: 22%;
  border-radius: 50%;
  background: repeating-radial-gradient(circle, #38383e 0 2px, #2c2c31 2px 4px);
}
.snL[data-k='throw'] .stk,
.snL[data-k='swipe'] .stk {
  opacity: 0;
}
.snL[data-k='throw']::before,
.snL[data-k='swipe']::before {
  content: '';
  position: absolute;
  inset: 16%;
  border-radius: 50%;
  border: 3px dashed rgba(80, 80, 90, 0.35);
  pointer-events: none;
}
.snL[data-k='throw']::after {
  content: '🏈';
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: 30px;
  opacity: 0.55;
  pointer-events: none;
}
.snL[data-k='swipe']::after {
  content: '⇅';
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font: 900 38px system-ui;
  color: rgba(60, 60, 70, 0.5);
  pointer-events: none;
}
.snL.on::after,
.snL.on::before,
.snL.on .dlab {
  opacity: 0;
}
.snL.off .stk {
  opacity: 0.5;
}
.snL .dlab {
  position: absolute;
  bottom: 9%;
  left: 0;
  right: 0;
  text-align: center;
  font:
    8px Press Start,
    monospace;
  color: #55555c;
  pointer-events: none;
}
.nesM .neshint {
  font: 800 12px system-ui;
  color: #55555c;
  line-height: 1.35;
  padding: 0 10px;
}

/* cartoon skin */
.sn {
  position: relative;
  padding-top: 14px;
  --ink: #26262e;
}
.shb {
  position: absolute;
  top: 2px;
  width: 26%;
  height: 34px;
  background: linear-gradient(#cfcfd6, #a9a9b3);
  border: 3px solid var(--ink);
  border-bottom: 0;
  border-radius: 22px 22px 0 0;
  z-index: 0;
  display: flex;
  justify-content: center;
  padding-top: 5px;
  box-shadow: inset 0 3px 0 rgba(255, 255, 255, 0.6);
}
.shb.l {
  left: 9%;
  transform: rotate(-4deg);
}
.shb.r {
  right: 9%;
  transform: rotate(4deg);
}
.shb b {
  font:
    9px Press Start,
    monospace;
  color: #7d7d88;
}
.snbody {
  z-index: 1;
  border: 4px solid var(--ink);
  background:
    radial-gradient(circle at 1px 1px, rgba(0, 0, 0, 0.035) 1px, transparent 1.5px) 0 0/5px 5px,
    linear-gradient(#ececf1, #d2d2d9 55%, #bdbdc6);
  box-shadow:
    inset 0 6px 0 rgba(255, 255, 255, 0.75),
    inset 0 -9px 0 #a4a4ae,
    0 8px 0 var(--ink),
    0 18px 22px rgba(0, 0, 0, 0.28);
}
.gloss {
  position: absolute;
  left: 6%;
  top: 7%;
  width: 30%;
  height: 18%;
  border-radius: 50%;
  background: linear-gradient(rgba(255, 255, 255, 0.75), rgba(255, 255, 255, 0));
  transform: rotate(-8deg);
  pointer-events: none;
  z-index: 0;
}
.snL,
.snR {
  background: radial-gradient(circle, transparent 0 59%, rgba(0, 0, 0, 0.08) 60% 63%, transparent 64%);
}
.snL {
  box-shadow: none;
}
.snL::before {
  border-color: rgba(38, 38, 46, 0.35) !important;
}
.stk {
  border: 3px solid var(--ink);
  background: radial-gradient(circle at 50% 40%, #45454c, #1c1c20 68%);
  box-shadow:
    inset 0 4px 8px rgba(0, 0, 0, 0.7),
    0 4px 0 #f6f6f8,
    0 0 0 6px rgba(0, 0, 0, 0.07);
}
.stk .knob {
  border: 3px solid var(--ink);
  background: radial-gradient(circle at 38% 30%, #8a8a94, #3a3a41 55%, #222226);
  box-shadow:
    0 6px 0 var(--ink),
    inset 0 -4px 0 rgba(0, 0, 0, 0.35);
}
.stk .knob::after {
  inset: 18%;
  background: repeating-radial-gradient(circle, #3c3c43 0 2px, #2a2a2f 2px 4px);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6);
}
.stk .knob::before {
  content: '';
  position: absolute;
  left: 18%;
  top: 10%;
  width: 34%;
  height: 20%;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.35);
  z-index: 1;
}
.nesM {
  background: none;
  box-shadow: none;
  border-radius: 0;
  padding: 6px 4px 40px;
}
.lcd {
  position: relative;
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px 8px;
  border-radius: 12px;
  background: linear-gradient(#a9bd5a, #8fa83d);
  border: 4px solid #3a3a44;
  box-shadow:
    inset 0 3px 6px rgba(0, 0, 0, 0.35),
    0 0 0 4px #55555f,
    0 3px 0 5px var(--ink);
}
.lcd::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 8px;
  background: repeating-linear-gradient(transparent 0 2px, rgba(0, 0, 0, 0.05) 2px 3px);
  pointer-events: none;
}
.lcd .led {
  position: absolute;
  left: -26px;
  top: 10px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #ff3b3b;
  border: 2px solid var(--ink);
  box-shadow: 0 0 8px #ff3b3b;
}
.lcd .nesrole .rbwho,
.lcd .neshint {
  color: #24350b;
}
.lcd .neshint {
  font: 800 12px system-ui;
  margin: auto 0;
}
.lcd .rbres {
  position: static;
  color: #24350b;
  font:
    9px Press Start,
    monospace;
}
.lcd .rbrole {
  border: 2px solid var(--ink);
}
.snss {
  bottom: 6px;
}
.snss span {
  color: #6b6b75;
  font-weight: 400;
}
.snss::before {
  content: '';
  position: absolute;
  left: 50%;
  top: -4px;
  width: 120px;
  height: 30px;
  transform: translateX(-50%);
  border-radius: 16px;
  background: rgba(0, 0, 0, 0.08);
  box-shadow: inset 0 2px 3px rgba(0, 0, 0, 0.15);
  z-index: -1;
}
.snss i {
  border: 2px solid var(--ink);
  background: linear-gradient(#6a6a72, #34343a);
}
.sndisc {
  border: 4px solid var(--ink);
  background: radial-gradient(circle at 45% 35%, #7a7a84, #4c4c56 70%);
  box-shadow:
    inset 0 4px 8px rgba(0, 0, 0, 0.5),
    0 3px 0 #f2f2f4;
}
.sb button {
  border: 3px solid var(--ink);
  position: relative;
  box-shadow:
    0 5px 0 var(--ink),
    inset 0 -4px 0 rgba(0, 0, 0, 0.25);
}
.sb button::after {
  content: '';
  position: absolute;
  left: 18%;
  top: 12%;
  width: 36%;
  height: 22%;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
  transform: rotate(-20deg);
  pointer-events: none;
}
.sb button.dn {
  box-shadow: 0 1px 0 var(--ink);
}
.sb i {
  display: block !important;
  position: absolute;
  font: 900 12px system-ui;
  font-style: normal;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.4);
}
.sb.x i {
  color: #8fa6ff;
  left: auto;
  right: -26%;
  top: -14%;
}
.sb.a i {
  color: #ff8b8b;
  right: -22%;
  top: auto;
  bottom: -20%;
}
.sb.b i {
  color: #ffd35c;
  left: -24%;
  right: auto;
  bottom: -16%;
}
.sb.y i {
  color: #7fe39c;
  left: -24%;
  top: -16%;
}
.sb small {
  font-size: 7px;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.7);
}
.sb button:disabled + i + small {
  font-size: 13px;
}
.nesbar {
  border: 3px solid var(--ink, #26262e);
}

/* retro pocket skin */
.ii {
  position: relative;
  padding-top: 12px;
  display: flex;
}
.ii .iib {
  flex: 1;
  position: relative;
  display: grid;
  grid-template-columns: 31% 1fr 35%;
  align-items: center;
  gap: 0;
  padding: 14px 18px 16px;
  background: linear-gradient(170deg, #efebe8 0%, #e3dfdc 45%, #d6d1cd 100%);
  border-radius: 18px 18px 70px 18px;
  box-shadow:
    inset 0 2px 0 #fff,
    inset 0 -4px 0 #c3bdb8,
    inset -3px 0 0 #cfc9c4,
    0 3px 0 #bdb6b1,
    0 7px 0 #a9a29d,
    0 16px 22px rgba(60, 50, 45, 0.28);
}
.ii .iib::before {
  content: '';
  position: absolute;
  left: 12px;
  right: 12px;
  top: 6px;
  height: 7px;
  border-radius: 4px;
  background: linear-gradient(#f7f5f3, #e1ddda);
  box-shadow: inset 0 -1px 0 #c9c3be;
}
.ii .tabs {
  position: absolute;
  top: -10px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 6%;
  z-index: -1;
}
.ii .tabs b {
  width: 15%;
  height: 16px;
  border-radius: 7px 7px 0 0;
  background: linear-gradient(#bdb8b4, #a39e9a);
}
.ii .tabs b:nth-child(2) {
  margin-right: auto;
  margin-left: 3%;
}
.ii .tabs b:nth-child(3) {
  margin-left: auto;
  margin-right: 3%;
}
/* D-pad (the stick lives here) */
.ii .snL {
  width: 100%;
  aspect-ratio: 1;
  max-height: 100%;
  justify-self: center;
  background: none;
  position: relative;
  touch-action: none;
  overflow: visible;
}
.ii .snL::before {
  display: none;
}
.ii .stk {
  position: absolute;
  left: 50% !important;
  top: 46% !important;
  width: 78%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  background: none;
  border: 0;
  box-shadow: none;
  border-radius: 0;
  opacity: 1;
}
.ii .stk .dh,
.ii .stk .dv {
  position: absolute;
  background: linear-gradient(145deg, #3a3a3c, #141415 60%, #0b0b0c);
  border-radius: 9px;
  box-shadow:
    0 4px 0 #050505,
    0 7px 10px rgba(0, 0, 0, 0.35),
    inset 0 2px 0 rgba(255, 255, 255, 0.12);
}
.ii .stk .dh {
  left: 0;
  right: 0;
  top: 32%;
  height: 36%;
}
.ii .stk .dv {
  top: 0;
  bottom: 0;
  left: 32%;
  width: 36%;
}
.ii .stk .dc {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 26%;
  height: 26%;
  margin: -13%;
  border-radius: 50%;
  background: radial-gradient(circle at 45% 40%, #2e2e30, #0e0e0f 70%);
  box-shadow:
    inset 0 3px 5px rgba(0, 0, 0, 0.8),
    0 1px 0 rgba(255, 255, 255, 0.08);
  z-index: 1;
}
.ii .stk b {
  position: absolute;
  width: 0;
  height: 0;
  border: 7px solid transparent;
  z-index: 1;
}
.ii .stk .tu {
  left: 50%;
  top: 9%;
  transform: translateX(-50%);
  border-bottom: 9px solid #4a4a4d;
  border-top: 0;
}
.ii .stk .td {
  left: 50%;
  bottom: 9%;
  transform: translateX(-50%);
  border-top: 9px solid #4a4a4d;
  border-bottom: 0;
}
.ii .stk .tl {
  top: 50%;
  left: 9%;
  transform: translateY(-50%);
  border-right: 9px solid #4a4a4d;
  border-left: 0;
}
.ii .stk .tr {
  top: 50%;
  right: 9%;
  transform: translateY(-50%);
  border-left: 9px solid #4a4a4d;
  border-right: 0;
}
.ii .stk .knob {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 18%;
  height: 18%;
  margin: -9%;
  border-radius: 50%;
  background: radial-gradient(circle, #fff6, #fff0 70%);
  border: 0;
  box-shadow: none;
  z-index: 2;
  opacity: 0;
  transition: opacity 0.1s;
}
.ii .stk .knob::before,
.ii .stk .knob::after {
  display: none;
}
.ii .snL.on .stk .knob {
  opacity: 1;
}
.ii .snL[data-k='throw'] .stk,
.ii .snL[data-k='swipe'] .stk {
  opacity: 0.18;
}
.ii .snL[data-k='throw']::after,
.ii .snL[data-k='swipe']::after {
  z-index: 3;
  opacity: 0.8;
}
.ii .snL.off .stk {
  opacity: 0.55;
}
.ii .snL .dlab {
  bottom: -2%;
  color: #8d8781;
}
.ii .tri {
  position: absolute;
  left: 30px;
  bottom: 18px;
  width: 0;
  height: 0;
  border-left: 13px solid transparent;
  border-right: 13px solid transparent;
  border-bottom: 20px solid #222;
  transform: rotate(-38deg);
  filter: drop-shadow(0 3px 0 #000);
}
/* middle: printed name, status */
.ii .nesM {
  height: 100%;
  padding: 0 6px 34px;
  background: none;
  box-shadow: none;
  justify-content: flex-start;
}
.ii .pm {
  display: flex;
  justify-content: center;
  gap: 26%;
  width: 100%;
  margin: 2px 0 4px;
}
.ii .pm i {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #3a3a3c, #111 70%);
  color: #ddd;
  font: 900 16px/26px system-ui;
  font-style: normal;
  text-align: center;
  box-shadow:
    0 3px 0 #000,
    0 0 0 3px rgba(0, 0, 0, 0.06);
}
.ii .lcd {
  background: none;
  border: 0;
  box-shadow: none;
  padding: 2px 0 0;
  gap: 3px;
  justify-content: flex-start;
}
.ii .lcd::after,
.ii .lcd .led {
  display: none;
}
.ii .brand {
  font: italic 900 19px/1 system-ui;
  letter-spacing: 0.5px;
  color: #4a46b8;
  text-align: center;
  transform: skewX(-6deg);
}
.ii .brand small {
  display: block;
  font: italic 800 7px system-ui;
  letter-spacing: 1.5px;
  color: #6f6bc9;
  margin-top: 2px;
}
.ii .nesrole {
  flex-direction: row;
  gap: 6px;
  justify-content: center;
  align-items: center;
  min-height: 0;
}
.ii .rbrole {
  font:
    8px Press Start,
    monospace;
  border: 0;
  padding: 4px 6px;
  border-radius: 4px;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.25);
}
.ii .rbwho {
  font: 800 11px system-ui;
  color: #6d6762;
}
.ii .neshint {
  margin: 4px 0 0;
  font: 700 11px system-ui;
  color: #6d6762;
  line-height: 1.3;
  padding: 0 4px;
  text-align: center;
}
.ii .rbres {
  position: static;
  font:
    8px Press Start,
    monospace;
  color: #b3245a;
}
.ii .snss {
  position: absolute;
  bottom: 4px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 16px;
}
.ii .snss::before {
  display: none;
}
.ii .snss span {
  flex-direction: column;
  gap: 6px;
  font: italic 800 8px system-ui;
  letter-spacing: 0.5px;
  color: #7b7570;
}
.ii .snss i {
  width: 46px;
  height: 14px;
  border-radius: 8px;
  border: 0;
  background: linear-gradient(#9d9894, #7d7874);
  transform: rotate(-30deg);
  box-shadow:
    0 3px 0 #5f5a56,
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}
/* face buttons */
.ii .snR {
  width: 100%;
  aspect-ratio: 1;
  max-height: 100%;
  justify-self: center;
  background: none;
  position: relative;
}
.ii .sndisc {
  width: 96%;
  background: none;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ii .sb {
  width: 31%;
  transform: none;
}
.ii .sb.x {
  left: 34.5%;
  top: 2%;
}
.ii .sb.b {
  left: 34.5%;
  bottom: 2%;
  top: auto;
}
.ii .sb.y {
  left: 2%;
  top: 34.5%;
}
.ii .sb.a {
  right: 2%;
  left: auto;
  top: 34.5%;
}
.ii .sb button {
  border: 0;
  background: radial-gradient(circle at 40% 32%, #c4568a, #a33a6f 58%, #7f2753) !important;
  box-shadow:
    0 5px 0 #5c1a3b,
    0 8px 10px rgba(0, 0, 0, 0.25),
    inset 0 2px 0 rgba(255, 255, 255, 0.25),
    inset 0 -3px 0 rgba(0, 0, 0, 0.2);
}
.ii .sb button::after {
  left: 20%;
  top: 12%;
  width: 32%;
  height: 18%;
  background: rgba(255, 255, 255, 0.3);
}
.ii .sb button.dn {
  transform: translateY(4px);
  box-shadow: 0 1px 0 #5c1a3b;
}
.rbblu .ii .sb button {
  background: radial-gradient(circle at 40% 32%, #5fa4ea, #2b74c4 58%, #18477f) !important;
  box-shadow:
    0 5px 0 #123863,
    0 8px 10px rgba(0, 0, 0, 0.25),
    inset 0 2px 0 rgba(255, 255, 255, 0.25),
    inset 0 -3px 0 rgba(0, 0, 0, 0.2);
}
.rbblu .ii .sb button.dn {
  box-shadow: 0 1px 0 #123863;
}
.ii .sb button:disabled {
  filter: saturate(0.35) brightness(1.08);
  opacity: 0.7;
}
.ii .sb i {
  display: block !important;
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-55%);
  text-align: center;
  font: 900 20px system-ui;
  color: #5e1b3e;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.25);
  pointer-events: none;
}
.ii .sb small {
  position: absolute;
  left: 50%;
  top: auto;
  bottom: -26%;
  transform: translateX(-50%);
  font: italic 800 9px system-ui;
  letter-spacing: 0.3px;
  color: #6d6762;
  text-shadow: none;
  white-space: nowrap;
  width: auto;
}
.ii .sb button:disabled + i + small {
  font-size: 9px;
  color: #6d6762;
}
.ii .sb.x small {
  bottom: auto;
  top: -24%;
}
.nes.kick .ii .sb.a button {
  box-shadow:
    0 5px 0 #5c1a3b,
    0 0 0 5px #f2559a !important;
  animation: none;
}
.ii .grill {
  position: absolute;
  right: -6%;
  bottom: -4%;
  display: flex;
  gap: 7px;
  transform: rotate(-40deg);
  pointer-events: none;
}
.ii .grill b {
  width: 8px;
  height: 34px;
  border-radius: 5px;
  background: linear-gradient(#c9c3be, #ece8e5);
  box-shadow: inset 0 2px 2px rgba(0, 0, 0, 0.18);
}
.ii .grill b:first-child,
.ii .grill b:last-child {
  height: 24px;
  margin-top: 5px;
}

.ii .iib {
  z-index: 0;
  height: 100%;
  box-sizing: border-box;
  grid-template-columns: auto 1fr auto;
  grid-template-rows: 100%;
}
.ii .snL,
.ii .snR {
  height: 100%;
  width: auto;
  aspect-ratio: 1;
  max-height: none;
}
.ii .tabs {
  z-index: -1;
}
.ii .grill {
  right: 4%;
  bottom: 2%;
}
.ii .sb i {
  top: 42%;
}
.ii .sb small,
.ii .sb.x small {
  top: 64%;
  bottom: auto;
  color: rgba(255, 255, 255, 0.92);
  font: italic 900 8px system-ui;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.35);
}
.ii .sb button:disabled + i + small {
  color: rgba(255, 255, 255, 0.9);
}
.ii .tri {
  left: 22px;
  bottom: 14px;
}
.ii .snss {
  bottom: 2px;
}

/* feel pass */
.ii .stk {
  width: 74%;
  top: 47% !important;
}
.ii .stk .ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 45%, #d9d4d0 0 40%, #c9c3be 41% 62%, #b8b2ad 63%);
  box-shadow:
    inset 0 4px 8px rgba(0, 0, 0, 0.28),
    0 2px 0 #fff;
}
.ii .stk .ring::after {
  content: '';
  position: absolute;
  inset: 22%;
  border-radius: 50%;
  background: radial-gradient(circle, #2a2a2d, #141416 70%);
  box-shadow: inset 0 3px 6px rgba(0, 0, 0, 0.8);
}
.ii .stk .knob {
  opacity: 1 !important;
  width: 52%;
  height: 52%;
  margin: -26%;
  border-radius: 50%;
  z-index: 3;
  background: radial-gradient(circle at 50% 45%, #3b3b3f 0 52%, #262628 53% 64%, #18181a 65%);
  box-shadow:
    0 7px 0 #0b0b0c,
    0 10px 14px rgba(0, 0, 0, 0.35),
    inset 0 2px 0 rgba(255, 255, 255, 0.15);
  transition: transform 0.14s cubic-bezier(0.3, 1.6, 0.5, 1);
}
.ii .snL.on .stk .knob {
  transition: transform 0.03s linear;
}
.ii .stk .knob::before {
  display: block !important;
  content: '';
  position: absolute;
  inset: 14%;
  border-radius: 50%;
  background: repeating-radial-gradient(circle, #323235 0 2px, #252527 2px 4px);
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.6);
}
.ii .stk .knob::after {
  display: block !important;
  content: '';
  position: absolute;
  left: 22%;
  top: 10%;
  width: 30%;
  height: 16%;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
}
.ii .snL .dlab {
  font: 900 10px system-ui;
  letter-spacing: 1.5px;
  color: #8d8781;
  bottom: 0;
}
.ii .sb button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  padding: 0;
}
.ii .sb button i {
  position: static !important;
  transform: none !important;
  display: block !important;
  font: 900 22px/1 system-ui;
  color: #5e1b3e;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.3);
}
.ii .sb button small {
  position: static !important;
  transform: none !important;
  font: 900 9px/1.05 system-ui !important;
  letter-spacing: 0.2px;
  color: #fff !important;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.45) !important;
  text-align: center;
  max-width: 92%;
  white-space: normal;
}
.ii .sb button small:empty {
  display: none;
}
.ii .sb button:disabled i {
  color: #7b5568;
}
.ii .lcd {
  gap: 4px;
}
.ii .brand {
  font-size: 17px;
}
.ii .nesrole .rbrole {
  font:
    9px Press Start,
    monospace;
}
.ii .nesrole .rbwho {
  font: 800 12px system-ui;
  color: #5f5954;
}
.ii .neshint {
  font: 800 13px/1.3 system-ui;
  color: #4d4843;
  max-width: 260px;
  margin-top: 2px;
}
.ii .rbres {
  font:
    9px Press Start,
    monospace;
  min-height: 11px;
}
.ii .play {
  width: 100%;
  max-width: 230px;
  height: 64px;
  border-radius: 8px;
  box-shadow:
    0 0 0 3px #bdb6b1,
    inset 0 0 0 1px rgba(0, 0, 0, 0.2);
}
.ii .snss span {
  font: 900 9px system-ui;
  font-style: normal;
  letter-spacing: 1px;
  color: #7b7570;
}
.nes.flash .iib {
  animation: rbflash 0.7s ease-out;
}
@keyframes rbflash {
  0% {
    box-shadow:
      0 0 0 6px #f2559a,
      0 0 30px 10px rgba(255, 79, 154, 0.7);
  }
  100% {
    box-shadow:
      inset 0 2px 0 #fff,
      inset 0 -4px 0 #c3bdb8,
      0 3px 0 #bdb6b1,
      0 7px 0 #a9a29d,
      0 16px 22px rgba(60, 50, 45, 0.28);
  }
}
.ii .sb button:not(:disabled):active {
  filter: brightness(1.08);
}

.ii .nesM canvas.play {
  position: static !important;
  inset: auto;
  z-index: 1;
  pointer-events: none;
}
.ii .lcd.hasplay .brand {
  display: none;
}

.rbrec {
  margin-top: 1.6rem;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 14px 22px;
  min-width: 520px;
  text-align: left;
}
.rbrec b {
  display: block;
  font: 900 15px system-ui;
  letter-spacing: 3px;
  color: #ffc1da;
  margin-bottom: 8px;
  text-align: center;
}
.rbrec div {
  display: flex;
  justify-content: space-between;
  gap: 30px;
  font: 700 19px system-ui;
  padding: 4px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.rbrec em {
  font-style: normal;
  color: #fff;
}
.rbrec span {
  color: #aaa;
}
.ii .sb button.sel {
  box-shadow:
    0 5px 0 #5c1a3b,
    0 0 0 4px #f2559a !important;
}

.rbhelp {
  display: none;
}
.nes.help .rbhelp {
  display: flex;
  flex-direction: column;
  gap: 6px;
  position: fixed;
  inset: 12px;
  z-index: 20;
  background: rgba(30, 28, 26, 0.94);
  color: #fff;
  border-radius: 16px;
  padding: 14px 18px;
  overflow: auto;
}
.rbhelp b {
  font:
    10px Press Start,
    monospace;
  color: #ffc1da;
}
.rbhelp div {
  display: flex;
  gap: 10px;
  font: 700 13px system-ui;
}
.rbhelp em {
  font-style: normal;
  color: #ffc1da;
  min-width: 170px;
}
.rbhelp small {
  opacity: 0.6;
  margin-top: auto;
  text-align: center;
}
.nes {
  position: relative;
}
.ii .snss span {
  cursor: pointer;
  touch-action: none;
}
@media (orientation: portrait) {
  html.wantland.ph body:has(.nes):after {
    display: none;
  }
  .nes {
    position: fixed;
    left: 0;
    top: 0;
    width: 100vh;
    width: 100dvh;
    height: 100vw;
    transform-origin: 0 0;
    transform: rotate(90deg) translateY(-100%);
    z-index: 30;
    background: #f3f0ec;
    padding: 6px 10px;
    box-sizing: border-box;
  }
  .nes .sn {
    height: calc(100vw - 54px);
  }
  .nes .ii .snL,
  .nes .ii .snR {
    height: auto;
    width: min(250px, 33vh, calc(100vw - 80px));
    max-width: none;
    max-height: none;
    aspect-ratio: 1;
  }
}
`);
// Football: who plays which part
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const names = st => (st && st.names) || L.names || { p1: 'Player 1', p2: 'Player 2' };
function roles(S, p) {
  if (S.live) {
    const off = S.persp === 0 ? 'p1' : 'p2';
    return { o: off, d: off === 'p1' ? 'p2' : 'p1' };
  }
  const qb = p.qb || 'p1',
    df = qb === 'p1' ? 'p2' : 'p1';
  return S.dpos ? { o: null, d: df } : { o: qb, d: null };
}
const away = s => {
  const q = s && L.state && L.state.seats && L.state.seats[s],
    A = G.offAt || (G.offAt = {});
  if (!q || (q.on !== false && q.on !== 0)) {
    if (s) A[s] = 0;
    return false;
  }
  if (!A[s]) A[s] = performance.now();
  return performance.now() - A[s] > 9000;
}; // this phone has been gone for 9 s
function standIn(S, p, dt) {
  /* plays for a phone that is gone: snaps, throws or runs, kicks */
  if (S.paused) return;
  const R = roles(S, p),
    Q = X().Q,
    K = S.kk,
    ko = K && K.kind === 'ko',
    who = S.ph === 'kick' && ko ? R.d : R.o;
  if (!who || !away(who)) return;
  if (S.ph === 'kick' && K) {
    const w = S.t - (K.st === 'aim' ? K.t0 : K.t1);
    if (K.st === 'aim' && w > 1.2 && (Math.abs(Q.kOff(S)) < 0.7 || w > 5)) Q.kTap(S);
    else if (K.st === 'pow' && w > 0.5 && (Q.kPow(S) > 0.78 || w > 4)) Q.kTap(S);
    return;
  }
  if (S.ph === 'pre' && !S.res) {
    if (S.t - S.gr < 3) return;
    if (S.dlg === 'fg') {
      S.dlg = null;
      Q.kickStart(S, 'fg');
      return;
    }
    if (S.dlg) {
      S.dlg = null;
      Q.end(S, 'punt', S.los);
      return;
    }
    S.cplan = Q.planD(S);
    S.aim = null;
    S.ph = 'live';
    S.snap = S.t;
    return;
  }
  if (S.ph === 'live' && !S.kr && !S.res && S.cplan && S.snap) Q.cpuBrain(S, dt, S.t - S.snap);
}
const place = window.KeepPlace('retrobowl', { inside: ['S'] });
function newGame(st, cv) {
  const p = st.pub,
    R = X(),
    Q = R.Q,
    n = names(st);
  const S = { W: 100, H: 56.25, rnd: rng(p.seed || 1), score: 0, t: 0, over: false, fx: [] };
  const cfg =
    p.mode === 'vs'
      ? { mode: 'quick' }
      : {
          mode: 'quick',
          myName: `${n.p1} & ${n.p2}`,
          myPal: p.team,
          op: { name: p.opp.name, pal: p.opp.pal, off: p.opp.lvl || 3, def: p.opp.lvl || 3 },
        };
  R.setARS({ k: Math.max(1, cv.getBoundingClientRect().width) / 100, qbm: cfg });
  Q.init(S);
  if (p.mode === 'vs') {
    S.live = 1;
    S.persp = 0;
    S.M.my = { name: n.p1, pal: p.pal.p1 };
    const cpuDef = { easy: 1, hard: 5 }[p.cpu] || 3;
    S.M.op = {
      name: n.p2,
      pal: p.pal.p2,
      off: 3,
      get def() {
        return S.persp ? 6 - cpuDef : cpuDef;
      },
    };
    // the defense on the field: the computer's, or yours when it has the ball
    S.M.playoff = true;
    S.M.mode = 'live';
    S.ros = R.DEFROS();
    S.ros.QB.n = n.p1;
    S.ros2 = R.DEFROS();
    S.ros2.QB.n = n.p2;
    Q.liveKick(S);
  } else {
    S.M.first = S.rnd() < 0.5 ? 0 : 1;
    S.M.label = '';
    Q.startPoss(S);
  }
  return {
    gid: p.gid,
    S,
    last: performance.now(),
    stick: null,
    sig: '',
    scSig: '',
    rolesSig: '',
    ended: false,
    res: null,
    st: { p1: { td: 0, pick: 0, sack: 0, lp: 0, lr: 0 }, p2: { td: 0, pick: 0, sack: 0, lp: 0, lr: 0 } },
    frames: [],
    plays: null,
    sel: 0,
    guess: null,
  };
}
function doSwitch(S) {
  if (!S.D || !S.D.length) return;
  let i = null;
  if (S.ph === 'pre') i = ((S.uPick != null ? S.uPick : 5) + 1) % S.D.length;
  else {
    const tg = S.car || (S.ball ? { x: S.ball.tx, y: S.ball.ty } : S.qb);
    let bd = 1e9;
    S.D.forEach((D, j) => {
      if (D === S.uD) return;
      const d = Math.hypot(D.x - tg.x, D.y - tg.y);
      if (d < bd) {
        bd = d;
        i = j;
      }
    });
  }
  if (i != null) {
    S.uPick = i;
    S.uD = S.D[i];
    L.sfx('tick');
  }
}
function watchRes(S, p, n) {
  // highlights and Lavi's lines
  if (!S.res || S.res === G.res) return;
  G.res = S.res;
  const R = roles(S, p),
    t = String(S.res.txt || '');
  const off = p.mode === 'vs' ? R.o : p.qb,
    def = p.mode === 'vs' ? R.d : p.qb === 'p1' ? 'p2' : 'p1';
  if (t === 'TOUCHDOWN!' && off) {
    G.st[off].td++;
    if (Math.random() < 0.7) L.g('say', { text: `${n[off]} scores!`, mood: 'cheer' });
  }
  if (/INTERCEPTED/.test(t) && def && (p.mode === 'vs' || S.dpos)) {
    G.st[def].pick++;
    L.g('say', { text: `Picked off! Nice one, ${n[def]}.`, mood: 'cheer' });
  }
  if (/SACK/.test(t) && def && (p.mode === 'vs' || S.dpos)) G.st[def].sack++;
  watchMore(S, p, n, t, off, def);
}

// Football: the score and the next down
const lum = h => {
  const n = parseInt(String(h).slice(1), 16);
  return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
};
const accent = c => {
  if (lum(c.J) > 0.16) return c;
  const alt = [c.j, c.M, c.H, c.L].find(x => x && lum(x) > 0.3 && lum(x) < 0.9) || '#2A62E8';
  return { J: alt, H: c.J };
};
const QN = ['1st', '2nd', '3rd', '4th'];
function info(S, p) {
  const R0 = X(),
    n = names(L.state),
    ab = R0.abbr,
    mm = c => Math.floor(c / 60) + ':' + String(Math.round(c % 60)).padStart(2, '0');
  let a, b;
  if (p.mode === 'vs') {
    const [x, y] = R0.hostPts(S),
      pa = S.persp ? S.M.op.pal : S.M.my.pal,
      pb = S.persp ? S.M.my.pal : S.M.op.pal;
    a = [ab(n.p1), x, pa];
    b = [ab(n.p2), y, pb];
  } else {
    a = [ab(S.M.my.name), R0.myPts(S), S.M.my.pal];
    b = [ab(S.M.op.name), R0.opPts(S), S.M.op.pal];
  }
  const qt = S.M.pi < 8 ? QN[Math.floor(S.M.pi / 2)] + ' QTR' : 'OT',
    togo = S.fd <= 10 ? 'Goal' : Math.max(1, Math.round(S.los - S.fd));
  const live = S.ph === 'pre' || S.ph === 'live';
  const opal = S.dpos ? S.M.op.pal : S.M.my.pal,
    dpal = S.dpos ? S.M.my.pal : S.M.op.pal;
  const nm = q => (q ? `${q.nm || ''} ${q.r ? '[' + q.r + ']' : ''}`.trim() : '');
  return {
    a,
    b,
    q: `${qt} ${mm(S.clk || 0)}`,
    dd: live && !S.kr ? `${QN[Math.min(3, S.down - 1)]} & ${togo}` : '',
    yl: Math.round(S.los > 60 ? 110 - S.los : S.los - 10),
    opal,
    dpal,
    pc: (() => {
      const P = window.RetroBowl3d && window.RetroBowl3d.pal,
        q = {};
      if (P)
        for (const i of [opal, dpal]) {
          const c = P[i];
          if (c) q[i] = { J: c.J, H: c.H, L: c.L, M: c.M, j: c.j };
        }
      return q;
    })(),
    on: S.uD && (S.dpos || S.live) && S.D && S.D.includes(S.uD) ? nm(S.uD) : '',
    car: S.car ? nm(S.car) : S.kk ? 'Kicker' : S.ros && S.ros.QB ? S.ros.QB.n + ' [QB]' : '',
    rt:
      S.ph === 'pre' && !S.kr && S.E && R0.pathOf
        ? S.E.map(q => ({
            t: q.tg || '',
            r: q.r,
            s: q.star ? 1 : 0,
            p: R0.pathOf(q).map(([x, y]) => [Math.round((S.los - x) * 2) / 2, Math.round(y * 2) / 2]),
          }))
        : null,
    cr: S.car && S.ph === 'live' ? 1 : 0,
    res: S.res && S.t - S.res.t < 1.9 ? String(S.res.txt || '') : '',
  };
}

// Football: the play book
/* features: play picker + defense guess, stats for records, replays, Lavi commentary, weather */
const PLAYBOOK = [
  ['SLANTS', 'pass', ['slant', 'slant', 'in', 'drag', 'flat']],
  ['DEEP SHOT', 'pass', ['go', 'post', 'corner', 'seam', 'wheel']],
  ['CURL FLAT', 'pass', ['curl', 'out', 'curl', 'curl', 'flat']],
  ['CROSSERS', 'pass', ['in', 'post', 'drag', 'out', 'angle']],
  ['SIDELINE', 'pass', ['out', 'out', 'corner', 'flat', 'wheel']],
  ['HB DIVE', 'run', ['go', 'go', 'slant', 'drag', 'angle']],
  ['HB TOSS', 'run', ['out', 'slant', 'go', 'flat', 'flat']],
  ['PLAY ACTION', 'pass', ['post', 'go', 'in', 'seam', 'flat']],
];
function applyPlay(S, i) {
  const R0 = X(),
    pl = G.plays && G.plays[i];
  if (!pl || !S.E) return;
  G.sel = i;
  S.E.forEach((q, j) => {
    const rn = pl[2][j];
    if (rn && R0.RT[rn]) {
      q.rt = R0.RT[rn];
      q.rn = rn;
    }
  });
}
function lavi(text, mood, p) {
  const t = performance.now();
  if (t - (G.sayAt || 0) < (p || 6500)) return;
  G.sayAt = t;
  L.g('say', { text, mood: mood || 'happy' });
}
const pick = a => a[Math.floor(Math.random() * a.length)];
function rbPre(S, p) {
  // true = hold the game (replay running)
  if (G.rp) {
    G.rp.k += (1 / 60) * 0.5;
    if (G.rp.k >= G.rp.len) {
      restore(S, G.rp.end);
      G.rp = null;
      return false;
    }
    return true;
  }
  return false;
}

// Football: keeps and shows the last play again
const snapF = S => ({
  O: (S.O || []).map(q => [q.x, q.y, q.vx || 0, q.fell ? 1 : 0, q.dive ? 1 : 0]),
  D: (S.D || []).map(q => [q.x, q.y, q.vx || 0, q.fell ? 1 : 0]),
  qb: S.qb ? [S.qb.x, S.qb.y] : null,
  b: S.ball ? Object.assign({}, S.ball, { who: null }) : null,
  car: S.car ? (S.O || []).indexOf(S.car) : -1,
  cam: Object.assign({}, S.cam),
  t: S.t,
});
function restore(S, f) {
  if (!f) return;
  (S.O || []).forEach((q, i) => {
    const a = f.O[i];
    if (!a) return;
    q.x = a[0];
    q.y = a[1];
    q.vx = a[2];
    q.fell = a[3];
    q.dive = a[4] ? q.dive || 1 : 0;
  });
  (S.D || []).forEach((q, i) => {
    const a = f.D[i];
    if (!a) return;
    q.x = a[0];
    q.y = a[1];
    q.vx = a[2];
    q.fell = a[3];
  });
  if (S.qb && f.qb) {
    S.qb.x = f.qb[0];
    S.qb.y = f.qb[1];
  }
  S.ball = f.b ? Object.assign({}, f.b) : null;
  S.car = f.car >= 0 ? S.O[f.car] : null;
  S.cam = Object.assign({}, f.cam);
}
function rbPost(S, p, n) {
  const R = roles(S, p),
    live = S.ph === 'live';
  // a new play lines up: 3 plays to choose from (people only), guesses reset, weather slows feet
  const key = S.ph === 'pre' ? `${S.M.pi}-${S.plays}-${S.los}-${S.down}-${S.dpos ? 1 : 0}` : null;
  if (key && key !== G.preKey) {
    G.preKey = key;
    G.guess = null;
    G.read = 0;
    G.frames = [];
    G.snapLos = null;
    G.drop = 0;
    if (R.o && !S.dpos) {
      const pb = PLAYBOOK.slice()
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      G.plays = pb;
      applyPlay(S, 0);
    } else G.plays = null;
    if (p.wx === 'snow')
      [].concat(S.O || [], S.D || []).forEach(q => {
        if (q.sp && !q._wx) {
          q.sp *= 0.9;
          q._wx = 1;
        }
      });
  }
  if (live && G.snapLos == null && !S.kr) G.snapLos = S.los;
  if (live || S.kr) {
    G.frames.push(snapF(S));
    if (G.frames.length > 480) G.frames.shift();
  }
  // the defense read the play: faster defenders this play
  if (live && G.guess && !G.read && !S.kr) {
    const isRun = S.dpos ? S.cplan && S.cplan.run : !!S.hoff,
      isPass = S.dpos ? !(S.cplan && S.cplan.run) && S.thrown : !!S.thrown;
    if ((isRun && G.guess === 'run') || (isPass && G.guess === 'pass')) {
      G.read = 1;
      S.D.forEach(q => {
        q.sp = (q.sp || 6) * 1.14;
      });
      G.ban = { txt: 'READ IT!', t: performance.now() };
      L.g('say', {
        text: pick([`${n[R.d]} read that from a mile away.`, 'Saw it coming!', `${n[R.d]} called it.`]),
        mood: 'cheer',
      });
    } else if (isRun || isPass) G.read = -1;
  }
  // rain: wet ball, catches slip sometimes
  if (p.wx === 'rain' && live && !G.drop && G.hadBall && !S.ball && S.car && S.car !== S.RB && !S.hoff && !S.kr) {
    G.drop = 1;
    if (Math.random() < 0.14) X().Q.end(S, 'inc', S.los, 'DROPPED! WET BALL');
  }
  G.hadBall = !!S.ball;
}
function watchMore(S, p, n, t, off, def) {
  // stats + commentary, called once per result
  const yd = t === 'TOUCHDOWN!' ? (G.snapLos || S.los) - 10 : G.snapLos != null ? G.snapLos - S.los : 0,
    wasRun = !!S.run,
    myOff = p.mode === 'vs' || !S.dpos;
  if (off && myOff && !S.kr && yd > 0 && !/INCOMPLETE|INTERCEPT|SACK|BROKEN|DROPPED/.test(t)) {
    const s = G.st[off];
    if (wasRun) s.lr = Math.max(s.lr || 0, Math.round(yd));
    else s.lp = Math.max(s.lp || 0, Math.round(yd));
  }
  if (yd >= 25 && myOff) G.rpWant = 1;
  if (/TOUCHDOWN|INTERCEPT|FUMBLE/.test(t)) G.rpWant = 1;
  const o = n[off] || 'They',
    d = n[def] || 'The defense';
  if (/FIRST DOWN/.test(t) && Math.random() < 0.35)
    lavi(pick([`Moving the chains.`, `First down, ${o}.`, `${o} keeps it going.`]));
  else if (/BIG PLAY/.test(t))
    lavi(
      pick([
        `Look at that! ${o} is rolling.`,
        `Big play! I spilled my kibble.`,
        `That's ${Math.round(yd)} yards. Show-off.`,
      ]),
      'cheer',
      3000,
    );
  else if (/SACK/.test(t))
    lavi(
      pick([`Sacked! ${d} is in the backfield.`, `Ouch. Somebody check on ${o}.`, `Get the ball out faster, ${o}!`]),
      'cheer',
      3000,
    );
  else if (/BROKEN UP/.test(t) && Math.random() < 0.5) lavi(pick([`Knocked away by ${d}.`, `Nope. Not today.`]));
  else if (/TURNOVER ON DOWNS/.test(t))
    lavi(pick([`4th down stop! ${d} wins that one.`, `Denied. Big stop.`]), 'cheer', 2000);
  else if (/IT'S GOOD/.test(t)) lavi(pick([`Right down the middle.`, `Three points. I'll allow it.`]), 'happy', 3000);
  else if (/NO GOOD/.test(t))
    lavi(
      pick([`Doinked it. Ouch.`, `Wide! The crowd is crying.`, `Missed. I would have made that, and I'm a cat.`]),
      'sad',
      3000,
    );
  else if (/FUMBLE/.test(t)) lavi(pick([`Fumble! Hold on to it!`, `It's loose! Butterfingers.`]), 'cheer', 2000);
  else if (/DROPPED/.test(t)) lavi(pick([`Slippery out there.`, `The rain wins that one.`]), 'sad', 3000);
  else if (/PUNT/.test(t) && Math.random() < 0.4) lavi(pick([`Boot it away.`, `Punt. Boring, but smart.`]));
}

// Football: draws the field on the TV
/* never show the old flat picture while the 3D stadium loads: start it early, cover the wait (9 s at most) */
let covAt = 0,
  warmT = 0;
const warmUp = () => {
  if (warmT) return;
  let k = 0;
  warmT = setInterval(() => {
    const R = window.RetroBowl3d;
    if ((R && R.warm && R.warm()) || ++k > 60) {
      clearInterval(warmT);
      warmT = 0;
    }
  }, 400);
};
const covered = (c, H) => {
  const R = window.RetroBowl3d;
  if (R && (R.ready || R.failed || !R.on)) return false;
  const t = performance.now();
  if (!covAt || t - covAt > 60000) covAt = t;
  if (t - covAt > 9000) return false;
  c.save();
  c.fillStyle = '#FFF0F6';
  c.fillRect(0, 0, 100, H);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#E0357F';
  c.font = '700 5px Fredoka, sans-serif';
  c.fillText('Getting the field ready', 50, H * 0.46);
  for (let i = 0; i < 3; i++) {
    c.globalAlpha = 0.3 + 0.7 * Math.max(0, Math.sin(t / 220 - i * 0.9));
    c.beginPath();
    c.arc(46.5 + i * 3.5, H * 0.58, 0.8, 0, 7);
    c.fill();
  }
  c.restore();
  return true;
};
function rbDraw(c, S, now, A, dpr, r, p) {
  const Q = X().Q;

  if (!window.RetroBowl3d && !document.getElementById('rb3d-js')) {
    const sc = document.createElement('script');
    sc.id = 'rb3d-js';
    sc.src = './rb3d.js?v=1';
    document.head.appendChild(sc);
  }
  {
    const R3 = window.RetroBowl3d,
      host = c.canvas.parentNode,
      ok = R3 && !['intro', 'lobby', 'count'].includes(S.ph) && R3.want();
    if (host) host.classList.toggle('rb3', !!ok);
    if (ok) {
      const RX = X();
      let res,
        ph,
        done = false;
      S.__3d = 1;
      try {
        if (G.rp) {
          const fr = G.rp.f,
            k = Math.min(fr.length - 1, Math.floor((G.rp.k / G.rp.len) * (fr.length - 1)));
          restore(S, fr[k]);
          res = S.res;
          ph = S.ph;
          S.res = null;
          S.ph = 'live';
        }
        Q.draw(c, S, now);
        done = R3.frame(host, S, now, {
          Q,
          PAL: RX.PAL,
          CUR: RX.CUR,
          pathOf: RX.pathOf,
          hostPts: RX.hostPts,
          myPts: RX.myPts,
          opPts: RX.opPts,
          roles: roles(S, p),
          wx: p.wx,
          rp: !!G.rp,
          ban: G.ban,
        });
      } finally {
        S.__3d = 0;
        if (G.rp) {
          S.res = res;
          S.ph = ph;
        }
      }
      if (done) {
        if (G.rpWant && S.res && !G.rp && S.t - S.res.t > 0.9 && G.frames && G.frames.length > 30) {
          G.rpWant = 0;
          const f = G.frames.slice(-180);
          G.rp = { f, k: 0, len: f.length / 60, end: snapF(S) };
        }
        if (!S.res) G.rpWant = 0;
        return;
      }
      if (host) host.classList.remove('rb3');
    }
  }
  if (covered(c, S.H)) return;
  if (G.rp) {
    const fr = G.rp.f,
      k = Math.min(fr.length - 1, Math.floor((G.rp.k / G.rp.len) * (fr.length - 1)));
    restore(S, fr[k]);
    const res = S.res,
      ph = S.ph;
    S.res = null;
    S.ph = 'live';
    Q.draw(c, S, now);
    S.res = res;
    S.ph = ph;
  } else Q.draw(c, S, now);
  const W = 100,
    H = S.H;
  c.save();
  if (p.wx === 'night') {
    const g = c.createRadialGradient(W * 0.5, H * 0.1, 2, W * 0.5, H * 0.5, W * 0.8);
    g.addColorStop(0, 'rgba(10,15,40,.28)');
    g.addColorStop(1, 'rgba(4,6,22,.68)');
    c.fillStyle = g;
    c.fillRect(0, H * 0.07, W, H);
    [0.15, 0.85].forEach(x => {
      const l = c.createRadialGradient(W * x, H * 0.12, 0, W * x, H * 0.12, 22);
      l.addColorStop(0, 'rgba(255,250,210,.28)');
      l.addColorStop(1, 'rgba(255,250,210,0)');
      c.fillStyle = l;
      c.fillRect(0, 0, W, H);
    });
  }
  if (p.wx === 'rain') {
    c.strokeStyle = 'rgba(200,215,255,.35)';
    c.lineWidth = 0.12;
    const t = now / 1000;
    for (let i = 0; i < 90; i++) {
      const x = ((i * 37.7 + t * 30) % 110) - 5,
        y = ((i * 13.3 + t * 70) % (H + 10)) - 5;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 0.8, y + 2.6);
      c.stroke();
    }
    c.fillStyle = 'rgba(40,50,80,.12)';
    c.fillRect(0, 0, W, H);
  }
  if (p.wx === 'snow') {
    c.fillStyle = 'rgba(255,255,255,.85)';
    const t = now / 1000;
    for (let i = 0; i < 70; i++) {
      const x = ((i * 41.3 + Math.sin(t + i) * 3 + t * 4) % 104) - 2,
        y = ((i * 17.9 + t * 9) % (H + 4)) - 2;
      c.beginPath();
      c.arc(x, y, 0.25 + (i % 3) * 0.12, 0, 7);
      c.fill();
    }
  }
  if (G.rp) {
    c.fillStyle = 'rgba(0,0,0,.18)';
    for (let y = 0; y < H; y += 0.8) c.fillRect(0, y, W, 0.25);
    const ry = (H * 15) / 240 + 2.2;
    c.fillStyle = 'rgba(0,0,0,.55)';
    c.fillRect(W - 15.5, ry - 1.6, 13.5, 3.2);
    c.fillStyle = '#E4002B';
    c.beginPath();
    c.arc(W - 13.8, ry, 0.7, 0, 7);
    c.fill();
    c.font = '1.5px Press Start,monospace';
    c.fillStyle = '#fff';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText('REPLAY', W - 12.6, ry + 0.1);
  }
  if (G.ban && performance.now() - G.ban.t < 1400) {
    c.font = '2.4px Press Start,monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 0.5;
    c.strokeStyle = '#000';
    c.strokeText(G.ban.txt, W / 2, H * 0.3);
    c.fillStyle = '#FFB3D4';
    c.fillText(G.ban.txt, W / 2, H * 0.3);
  }
  c.restore();
  // a big play just ended: show it again, slower
  if (G.rpWant && S.res && !G.rp && S.t - S.res.t > 0.9 && G.frames && G.frames.length > 30) {
    G.rpWant = 0;
    const f = G.frames.slice(-180);
    G.rp = { f, k: 0, len: f.length / 60, end: snapF(S) };
  }
  if (!S.res) G.rpWant = 0;
}

// Football: sends a play and ends the game
function sendPlay(S, p) {
  const R = roles(S, p),
    K = S.kk;
  const v = {
    o: R.o,
    d: R.d,
    ph: S.ph,
    dlg: S.dlg || null,
    kst: S.ph === 'kick' && K ? K.st : null,
    kr: S.kr ? 1 : 0,
    knee: S.kr && S.knee && S.car && !S.car.go && S.t - S.knee < 1.3 ? 1 : 0,
  };
  v.i = info(S, p);
  v.pz = S.paused ? 1 : 0;
  v.pb = G.plays && S.ph === 'pre' ? G.plays.map(q => q[0]) : null;
  v.ps = G.sel || 0;
  v.gs = S.ph === 'pre' ? G.guess : null;
  v.rp = G.rp ? 1 : 0;
  v.kk = S.ph === 'kick' && K ? K.kind : null;
  const sig = JSON.stringify(v);
  if (sig !== G.sig) {
    G.sig = sig;
    L.g('st', { v });
  }
  const R0 = X();
  let sc, line;
  if (p.mode === 'vs') {
    const [a, b] = R0.hostPts(S);
    sc = { p1: a, p2: b };
  } else {
    line = `${R0.myPts(S)} - ${R0.opPts(S)}`;
  }
  const s2 = JSON.stringify([sc, line]);
  if (s2 !== G.scSig) {
    G.scSig = s2;
    L.g('score', { sc, line });
  }
}
function finish(S, p, n) {
  const R0 = X(),
    hl = [];
  const add = (s, t, v) => {
    if (v) hl.push({ s, t, v });
  };
  if (p.mode === 'vs') {
    const r = S.liveRes || { h: R0.hostPts(S)[0], g: R0.hostPts(S)[1] },
      w = r.h > r.g ? 'p1' : r.h < r.g ? 'p2' : 'tie';
    ['p1', 'p2'].forEach(s => {
      add(s, 'Touchdowns', G.st[s].td);
      add(s, 'Interceptions', G.st[s].pick);
    });
    L.g('end', { winner: w, summary: `${n.p1} ${r.h} - ${r.g} ${n.p2}`, hl, stats: G.st });
  } else {
    const a = R0.myPts(S),
      b = R0.opPts(S),
      df = p.qb === 'p1' ? 'p2' : 'p1';
    add(p.qb, 'Touchdowns thrown', G.st[p.qb].td);
    add(df, 'Interceptions', G.st[df].pick);
    add(df, 'Sacks', G.st[df].sack);
    L.g('end', { win: a > b, summary: `${n.p1} & ${n.p2} ${a} - ${b} ${p.opp.name}`, hl, stats: G.st });
  }
}
function recHTML(p, n, tv) {
  const r = p.rec || {},
    h = r.h2h || {},
    b = r.best || {},
    rows = [];
  if ((h.p1 || 0) + (h.p2 || 0) + (h.tie || 0))
    rows.push(['Head to head', `${n.p1} ${h.p1 || 0} · ${n.p2} ${h.p2 || 0}${h.tie ? ` · ties ${h.tie}` : ''}`]);
  [
    ['lp', 'Longest pass'],
    ['lr', 'Longest run'],
    ['pick', 'Most picks in a game'],
    ['td', 'Most TDs in a game'],
  ].forEach(([k, t]) => {
    const x = b[k];
    if (x && x.v) rows.push([t, `${n[x.s] || x.s} · ${x.v}${k === 'lp' || k === 'lr' ? ' yds' : ''}`]);
  });
  if (p.mode === 'coop') rows.push(['Team up level', `${p.lvl || 2} of 5${r.coopW ? ` · ${r.coopW} wins` : ''}`]);
  if (!rows.length) return '';
  return tv
    ? `<div class="rbrec"><b>RECORDS</b>${rows.map(([a, c]) => `<div><span>${esc(a)}</span><em>${esc(c)}</em></div>`).join('')}</div>`
    : `<p class="hs">Records</p><div class="note" style="text-align:left">${rows.map(([a, c]) => `<div><b>${esc(a)}:</b> ${esc(c)}</div>`).join('')}</div>`;
}
function rolesStrip(el, S, p, n) {
  const R = roles(S, p),
    sig = R.o + '|' + R.d;
  if (sig === G.rolesSig) return;
  G.rolesSig = sig;
  const b = el.querySelector('.rbroles');
  if (!b) return;
  b.innerHTML =
    (R.o ? `<span><i>BALL</i>${esc(n[R.o])}</span>` : `<span><i>BALL</i>${esc(p.opp ? p.opp.name : '')}</span>`) +
    (R.d ? `<span><i class="d">DEFENSE</i>${esc(n[R.d])}</span>` : '');
}
function preview(cv, mine, theirs) {
  const R = X();
  if (!cv || !R) return;
  const c = cv.getContext('2d');
  cv.width = 84;
  cv.height = 36;
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, 84, 36);
  R.CUR.o = mine;
  R.CUR.d = theirs;
  const a = R.spr('st', 'o', 1, true),
    b = R.spr('st', 'd', 1, false);
  c.drawImage(a, 14, 2, 18, a.height * 2);
  c.drawImage(b, 52, 2, 18, b.height * 2);
}

/* the people playing, standing on their uniform's colours, instead of a tiny pixel picture */
const rvVs = (n, vs, c1, c2) =>
  `<div class="rvvs">${[
    ['p1', c1],
    ['p2', c2],
  ]
    .map(
      ([s, c], i) =>
        `${i ? `<b>${vs ? 'VS' : '+'}</b>` : ''}<div class="rvp" style="--a:${c[0]};--b:${c[1]}">${L.fig(s, 'happy')}<i></i><span>${esc(n[s])}</span></div>`,
    )
    .join('')}</div>`;

// Football: the game itself
L.game('retrobowl', {
  title: 'Retro Bowl',
  hideHost: false,
  tv(el, S) {
    const p = S.pub,
      n = names(S);
    if (p.phase === 'setup' || p.phase === 'ready') {
      if (!window.RetroBowl3d && !document.getElementById('rb3d-js')) {
        const sc = document.createElement('script');
        sc.id = 'rb3d-js';
        sc.src = './rb3d.js?v=1';
        document.head.appendChild(sc);
      }
      warmUp();
      G = null;
      const vs = p.mode === 'vs',
        WXN = { clear: 'Clear skies', rain: 'Rain: wet ball', snow: 'Snow: slow feet', night: 'Night game' };
      paint(
        el,
        `<div class="tsetup"><canvas class="rbprev"></canvas>${
          L.onePhone
            ? ''
            : (() => {
                const Q = (X() && X().PAL) || [],
                  g = (i, s) => {
                    const k = L.pcol && L.pcol[s];
                    if (k) return [k, k];
                    const c = Q[i] || { J: '#F2559A', H: '#fff' };
                    return [c.J, c.H];
                  };
                return rvVs(n, vs, g(vs ? p.pal.p1 : p.team, 'p1'), g(vs ? p.pal.p2 : p.team, vs ? 'p2' : 'p1'));
              })()
        }<h1 class="h1">Retro Bowl</h1><p class="sub">${vs ? `${esc(n.p1)} vs ${esc(n.p2)}. One of you throws, the other defends. Swap every drive.` : `${esc(n.p1)} and ${esc(n.p2)} vs the computer. ${esc(n[p.qb])} throws, ${esc(n[p.qb === 'p1' ? 'p2' : 'p1'])} defends.`}</p><p class="pill y" style="margin-top:1.4rem">${p.phase === 'ready' ? (vs ? 'Coin toss...' : `Today: ${esc(p.opp.name)}`) : L.onePhone ? 'Pick your game, then press Start' : 'Press Start on your phone'}</p>${p.phase === 'ready' && p.wx ? `<p class="sub" style="margin-top:.8rem">${WXN[p.wx] || ''}${!vs && p.opp ? ` · Computer level ${p.opp.lvl}` : ''}</p>` : ''}${recHTML(p, n, 1)}</div>`,
      );
      preview(el.querySelector('.rbprev'), vs ? p.pal.p1 : p.team, vs ? p.pal.p2 : p.opp ? p.opp.pal : 1);
      return;
    }
    if (!el.querySelector('#arccv')) {
      el.innerHTML = `<div class="rbtv"><canvas id="arccv"></canvas><div class="rbroles"></div></div>`;
      el.__h = null;
    }
    const cv = el.querySelector('#arccv');
    if (!G || G.gid !== p.gid) {
      G = newGame(S, cv);
      if (place.back(G.gid, G)) {
        Object.assign(G, {
          last: performance.now(),
          stick: null,
          offAt: {},
          sayAt: 0,
          ban: null,
          sig: '',
          scSig: '',
          rolesSig: '',
        });
        G.S.ufing = null;
      }
      const loop = now => {
        const st = L.state;
        if (!G || !st || !st.pub || st.pub.gid !== G.gid || !cv.isConnected) return;
        const S0 = G.S,
          pb = st.pub,
          dt = Math.min(0.033, (now - G.last) / 1000);
        G.last = now;
        const r = cv.getBoundingClientRect(),
          dpr = Math.min(2, devicePixelRatio || 1),
          A = X().getARS();
        A.k = Math.max(1, r.width) / 100;
        S0.H = r.height / A.k;
        if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) {
          cv.width = Math.round(r.width * dpr);
          cv.height = Math.round(r.height * dpr);
        }
        if (pb.phase === 'play' && !pb.over && !S0.over) {
          if (G.stick && performance.now() - (G.stickAt || 0) > 900) G.stick = null;
          if (G.stick && S0.uD && S0.ph === 'live' && !S0.kr && (S0.dpos || S0.live))
            S0.ufing = { X: S0.uD.x + G.stick.x * 4, Y: Math.max(0.5, Math.min(52.8, S0.uD.y + G.stick.y * 4)) };
          else if (!G.stick) S0.ufing = null;
          if (!rbPre(S0, pb)) {
            S0.t += dt;
            standIn(S0, pb, dt);
            X().Q.step(S0, dt);
          }
          if (!G.rp) rbPost(S0, pb, names(st));
        }
        const c = cv.getContext('2d');
        c.setTransform(A.k * dpr, 0, 0, A.k * dpr, 0, 0);
        rbDraw(c, S0, now, A, dpr, r, pb);
        if (pb.phase === 'play') {
          watchRes(S0, pb, names(st));
          sendPlay(S0, pb);
          rolesStrip(el, S0, pb, names(st));
          if (!S0.over && !pb.over) place.keep(G.gid, G);
          if (S0.over && !G.ended) {
            G.ended = true;
            place.done();
            finish(S0, pb, names(st));
          }
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  },
  tvMsg(m) {
    if (m.t !== 'rbin' || !G) return;
    const S = G.S,
      p = L.state && L.state.pub;
    if (!p || S.over) return;
    if (m.a === 'pause') {
      S.paused = S.paused ? 0 : 1;
      S.aim = null;
      G.stick = null;
      return;
    }
    if (S.paused) return;
    const R = roles(S, p),
      Q = X().Q,
      w = (x, y) => ({ bx: (+x || 0) * PADS, by: (+y || 0) * PADS, X: NaN, Y: NaN });
    if (m.s === R.o) {
      if (m.a === 'pad') {
        const pt = w(m.x, m.y);
        if (m.k === 'd') Q.dW(S, pt, 'o');
        else if (m.k === 'm') Q.mW(S, pt, 'o');
        else if (m.k === 'u') Q.uW(S, pt, 'o');
      }
      if (m.a === 'tap' && !(S.kk && S.kk.kind === 'ko')) {
        Q.dW(S, w(0, 0), 'o');
        Q.uW(S, w(0, 0), 'o');
      }
      if (m.a === 'run' && S.ph === 'pre' && !S.dlg && !S.res && S.t - S.gr >= 1.1 && S.RB) {
        S.ph = 'live';
        S.snap = S.t;
        S.hoff = S.t;
        S.run = 1;
        L.sfx('tick');
      }
      if (m.a === 'play' && S.ph === 'pre' && G.plays) {
        applyPlay(S, Math.max(0, Math.min(2, +m.v || 0)));
      }
      if (m.a === 'dlg' && S.dlg && S.ph === 'pre' && !S.res) {
        if (+m.v === 1) {
          if (S.dlg === 'fg') {
            S.dlg = null;
            Q.kickStart(S, 'fg');
          } else {
            S.dlg = null;
            Q.end(S, 'punt', S.los);
          }
        } else S.dlg = null;
      }
    }
    if (m.s === R.d) {
      if (m.a === 'stick') {
        G.stickAt = performance.now();
        const x = +m.x || 0,
          y = +m.y || 0,
          l = Math.hypot(x, y);
        G.stick = l > 0.15 ? { x: x / Math.max(1, l), y: y / Math.max(1, l) } : null;
      }
      if (m.a === 'jump') S.ujump = S.t;
      if (m.a === 'switch') doSwitch(S);
      if (m.a === 'guess' && S.ph === 'pre' && (m.v === 'run' || m.v === 'pass')) G.guess = m.v;
      if (m.a === 'tap' && S.ph === 'kick' && S.kk && S.kk.kind === 'ko') Q.dW(S, w(0, 0), 'd');
    }
  },
  ph(el, S) {
    const p = S.pub,
      me = L.seat,
      n = names(S),
      o = me === 'p1' ? 'p2' : 'p1',
      R = X();
    if (p.over) {
      el.dataset.rbm = '';
      return paint(
        el,
        `<div class="waitbox"><b>${p.over.winner === me || p.over.winner === 'coop-win' ? 'Touchdown, champ.' : p.over.winner === 'coop-lose' ? 'Next time.' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game.'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    }
    if (p.phase === 'setup' && !R) {
      clearTimeout(this.__kw);
      this.__kw = setTimeout(() => {
        const S2 = L.state;
        if (el.isConnected && S2 && S2.key === 'retrobowl' && S2.pub && S2.pub.phase === 'setup') this.ph(el, S2);
      }, 250);
    }
    if (p.phase === 'setup') {
      el.dataset.rbm = '';
      const vs = p.mode === 'vs',
        PAL = R ? R.PAL : [],
        ownColour = L.pcol && L.pcol[vs ? me : 'p1']; // the team wears the player's own colour, so there is nothing to pick
      const sw = (cur, block) =>
        `<div class="rbsws">${PAL.map((c, i) => `<button class="${cur === i ? 'on' : ''}" ${block === i ? 'disabled' : ''} style="background:linear-gradient(135deg,${c.H} 50%,${c.J} 50%)" data-a="rb-pal" data-v="${i}" aria-label="${esc(c.n)}"></button>`).join('')}</div>`;
      return paint(
        el,
        `<h1 class="h">Retro Bowl</h1><p class="hs">${L.onePhone ? (ownColour ? 'Pick a side and the weather' : 'Pick a side, a uniform and the weather') : 'The game is on the TV. Your phone is the controller'}.</p>
          <div class="row"><button class="btn ${vs ? '' : 'ghost'}" data-a="rb-mode" data-v="vs">${esc(n.p1)} vs ${esc(n.p2)}</button><button class="btn ${vs ? 'ghost' : ''}" data-a="rb-mode" data-v="coop">Team up vs computer</button></div>
          ${ownColour ? '' : `<p class="hs">${vs ? 'Your uniform' : 'Team uniform'}</p>${vs ? sw(p.pal[me], p.pal[o]) : sw(p.team, -1)}`}
          ${vs ? '' : `<p class="hs">Who throws?</p><div class="row">${['p1', 'p2'].map(s => `<button class="btn ${p.qb === s ? '' : 'ghost'}" data-a="rb-qb" data-v="${s}">${esc(n[s])}</button>`).join('')}</div><p class="note">The other one plays defense.</p>`}
          <p class="hs">Weather</p><div class="row" style="flex-wrap:wrap">${['random', 'clear', 'rain', 'snow', 'night'].map(w => `<button class="btn ${p.wx === w ? '' : 'ghost'}" style="flex:1;min-width:0;padding:8px 2px" data-a="rb-wx" data-v="${w}"><i class="wxi ${w}"></i>${w[0].toUpperCase() + w.slice(1)}</button>`).join('')}</div>
          ${recHTML(p, n)}<button class="btn pink" data-a="rb-go" style="margin-top:auto">Start</button>`,
      );
    }
    if (p.phase === 'ready') {
      el.dataset.rbm = '';
      return paint(
        el,
        `<div class="waitbox turnbox"><svg class="turnph" viewBox="0 0 200 200" aria-hidden="true"><path d="M150 34a78 78 0 0 1 22 82" fill="none" stroke="#F2559A" stroke-width="9" stroke-linecap="round"/><path d="M156 104l15 18 17-16" fill="none" stroke="#F2559A" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 166a78 78 0 0 1-22-82" fill="none" stroke="#F2559A" stroke-width="9" stroke-linecap="round"/><path d="M44 96L29 78 12 94" fill="none" stroke="#F2559A" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><g class="tph"><rect x="66" y="42" width="68" height="116" rx="14" fill="#2A2D3A"/><rect x="73" y="52" width="54" height="94" rx="6" fill="#58B948"/><path d="M73 64h54M73 81h54M73 117h54M73 134h54" fill="none" stroke="#fff" stroke-width="2.6"/><ellipse cx="100" cy="99" rx="9" ry="14" fill="#8A4B22" stroke="#fff" stroke-width="1.6"/><path d="M100 92v14M97 95h6M97 99h6M97 103h6" stroke="#fff" stroke-width="1.5"/><circle cx="100" cy="152" r="2.4" fill="#fff"/></g></svg><b>Best with your phone sideways</b><span>${p.mode === 'vs' ? 'Coin toss on the TV. Whoever has the ball drags to throw, the other plays defense.' : `${esc(n[p.qb])} throws. ${esc(n[p.qb === 'p1' ? 'p2' : 'p1'])} plays defense.`}</span></div>`,
      );
    }
    const lv = p.live || {},
      role = lv.o === me ? 'o' : lv.d === me ? 'd' : null,
      I = lv.i || {},
      ko = lv.kk === 'ko',
      toKick = lv.ph === 'krpre'; // the TV says who kicks off
    const mode =
      role === 'o' && !ko
        ? lv.dlg && lv.ph === 'pre'
          ? 'dlg-' + lv.dlg
          : lv.kst
            ? 'kick-' + lv.kst
            : lv.knee
              ? 'knee'
              : 'pad'
        : role === 'd'
          ? ko && lv.kst
            ? 'kick-' + lv.kst
            : ko
              ? 'watch'
              : 'def'
          : 'watch';
    const col = i => (I.pc && I.pc[i] ? I.pc[i] : R && R.PAL[i] ? R.PAL[i] : { J: '#555', H: '#777' }),
      myPal = role === 'd' ? I.dpal : I.opal,
      mc = accent(col(myPal == null ? 0 : myPal));
    el.classList.toggle('rbblu', me === 'p1');
    if (!el.querySelector('.nes')) {
      el.__h = null;
      el.innerHTML = `<div class="nes"><div class="nesbar"><span class="rbt"><i class="rbdot a"></i><b class="rbna"></b><em class="rbpa"></em></span><span class="rbt"><i class="rbdot b"></i><b class="rbnb"></b><em class="rbpb"></em></span><span class="rbq"></span><span class="rbdd"></span></div>
          <div class="sn ii"><div class="iib"><i class="tabs"><b></b><b></b><b></b><b></b></i>
            <div class="snL"><canvas></canvas><div class="stk"><i class="ring"></i><i class="knob"></i></div><small class="dlab"></small></div>
            <i class="tri"></i>
            <div class="nesM"><div class="pm"><i>−</i><i>+</i></div><div class="lcd"><div class="nesrole"><b class="rbrole"></b><span class="rbwho"></span></div><div class="brand">RETRO BOWL<small>LAVI GAMES</small></div><canvas class="play"></canvas><div class="neshint"></div><span class="rbres"></span></div>
              <div class="snss"><span data-s="sel"><i></i>▸ SELECT</span><span data-s="start"><i></i>▸ START</span></div><div class="rbhelp"></div></div>
            <div class="snR"><div class="sndisc">
              <div class="sb x"><button class="nx" data-k="x"><i>X</i><small class="lx"></small></button></div>
              <div class="sb y"><button class="ny" data-k="y"><i>Y</i><small class="ly"></small></button></div>
              <div class="sb a"><button class="na" data-k="a"><i>A</i><small class="la"></small></button></div>
              <div class="sb b"><button class="nb" data-k="b"><i>B</i><small class="lb"></small></button></div>
            </div><i class="grill"><b></b><b></b><b></b><b></b><b></b></i></div>
          </div></div></div>`;
      bind(el);
    }
    el.dataset.rbm = mode;
    const set = (sel, v, prop) => {
      const e = el.querySelector(sel);
      if (e && e[prop || 'textContent'] !== v) e[prop || 'textContent'] = v;
    };
    if (I.a) {
      set('.rbna', I.a[0]);
      set('.rbpa', String(I.a[1]));
      set('.rbnb', I.b[0]);
      set('.rbpb', String(I.b[1]));
      const da = el.querySelector('.rbdot.a'),
        db = el.querySelector('.rbdot.b');
      if (da) da.style.background = col(I.a[2]).J;
      if (db) db.style.background = col(I.b[2]).J;
    }
    set('.rbq', I.q || '');
    set('.rbdd', I.dd || '');
    const c = el.querySelector('.nes');
    if (c) {
      c.style.setProperty('--tm', mc.J);
      c.style.setProperty('--tm2', mc.H);
      c.style.setProperty('--tmt', lum(mc.J) > 0.55 ? '#1b1b1b' : '#fff');
    }
    set(
      '.rbrole',
      role === 'o' && !ko
        ? toKick
          ? 'GET READY'
          : lv.kr
            ? 'RETURN IT'
            : mode.startsWith('kick')
              ? 'KICKING'
              : 'YOUR BALL'
        : mode.startsWith('kick') || (toKick && role === 'd')
          ? 'KICKOFF'
          : role === 'd'
            ? 'DEFENSE'
            : 'WATCH THE TV',
    );
    set('.rbwho', mode === 'watch' ? '' : role === 'o' ? (I.car ? I.car : '') : role === 'd' && !ko ? I.on || '' : '');
    set('.rbres', lv.pz ? 'PAUSED: START to play' : I.res || '');
    const carry = mode === 'pad' && !!I.cr,
      pre = mode === 'pad' && lv.ph === 'pre',
      toCatch = mode === 'pad' && (toKick || (lv.kr && !carry));
    const J = {
      pad: [
        'RUN',
        '',
        carry
          ? 'Swipe up or down to dodge, forward to dive'
          : pre
            ? 'Drag back on the left and let go to throw. Or A to run.'
            : 'Drag back on the left to throw',
        carry ? 'SWIPE' : 'THROW',
        carry ? 'SLOW' : '',
        carry ? 'DIVE' : '',
      ],
      def: ['JUMP', 'SWITCH', 'Stick moves your player. Touch the runner to tackle. A jumps for passes.', 'MOVE'],
      knee: ['KNEE', '', 'A to take a knee, or wait and run it out', ''],
      'dlg-fg': ['FIELD GOAL', 'GO FOR IT', '4th down. A kicks, B goes for it.', ''],
      'dlg-punt': ['PUNT', 'GO FOR IT', '4th down. A punts, B goes for it.', ''],
      ready: [
        '',
        '',
        role === 'd' ? 'You kick first. Watch for A to light up.' : 'They kick to you. Catch it, then swipe to dodge.',
        '',
      ],
      watch: ['', '', ko ? 'They are kicking off' : 'Watch the TV', ''],
    };
    const dpre = mode === 'def' && lv.ph === 'pre',
      pbk = mode === 'pad' && pre && lv.pb ? lv.pb : null;
    if (pbk) {
      J.pad[1] = pbk[2];
      J.pad[4] = pbk[0];
      J.pad[5] = pbk[1];
      J.pad[2] = 'Pick a play with X, Y or B. Drag back on the left to throw, or A to run.';
    }
    if (dpre) {
      J.def[4] = lv.gs === 'run' ? 'RUN ✓' : 'RUN?';
      J.def[5] = lv.gs === 'pass' ? 'PASS ✓' : 'PASS?';
      J.def[2] = 'Guess run or pass with X or Y. Guess right and your defense is faster.';
    }
    el.dataset.pre = pbk ? 'o' : dpre ? 'd' : '';
    const k = mode.startsWith('kick')
      ? [
          lv.kst === 'fly' ? '' : 'KICK',
          '',
          lv.kst === 'aim'
            ? 'Tap A when the line looks right'
            : lv.kst === 'pow'
              ? 'Tap A to set the power. Stop it in the green.'
              : 'There it goes...',
          '',
        ]
      : toCatch || (toKick && mode === 'def')
        ? J.ready
        : J[mode] || J.watch;
    const pc = el.querySelector('.play');
    if (pc) {
      const show = mode === 'pad' && pre && I.rt && I.rt.length;
      pc.style.display = show ? '' : 'none';
      const lc = el.querySelector('.lcd');
      if (lc) lc.classList.toggle('hasplay', !!show);
      if (show) drawPlay(pc, I.rt);
    }
    set('.la', k[0] || '');
    set('.lb', k[1] || '');
    set('.neshint', k[2]);
    set('.dlab', k[3]);
    set('.lx', k[4] || '');
    set('.ly', k[5] || '');
    const Xb = el.querySelector('.nx'),
      Yb = el.querySelector('.ny');
    if (Xb) Xb.disabled = !k[4];
    if (Yb) Yb.disabled = !k[5];
    ['nx', 'ny', 'nb'].forEach((c, i) => {
      const b = el.querySelector('.' + c);
      if (b)
        b.classList.toggle(
          'sel',
          !!(pbk && lv.ps === [0, 1, 2][i]) || !!(dpre && lv.gs === (i === 0 ? 'run' : i === 1 ? 'pass' : '-')),
        );
    });
    const A = el.querySelector('.na'),
      B = el.querySelector('.nb');
    if (A) A.disabled = !k[0] || (mode === 'pad' && !pre);
    if (B) B.disabled = !k[1];
    const sl = el.querySelector('.snL');
    sl.classList.toggle('off', !k[3]);
    sl.dataset.k = mode === 'def' ? 'stick' : mode === 'pad' ? (carry ? 'swipe' : 'throw') : '';
    if (I.res && I.res !== el._res) {
      const big = /SACK|INTERCEPT|TOUCHDOWN|FUMBLE|GOOD|PICK/.test(I.res);
      hap(big ? 'big' : 'mid');
      if (big) {
        const n = el.querySelector('.nes');
        n.classList.remove('flash');
        void n.offsetWidth;
        n.classList.add('flash');
      }
    }
    el._res = I.res;
    el.querySelector('.nes').classList.toggle('kick', (mode.startsWith('kick') && lv.kst !== 'fly') || mode === 'knee');
    el.querySelector('.nes').classList.toggle('carry', carry);
  },
  act(a, b, S) {
    if (a === 'rb-mode') L.g('mode', { v: b.dataset.v });
    if (a === 'rb-pal') L.g('pal', { v: +b.dataset.v });
    if (a === 'rb-qb') L.g('qb', { v: b.dataset.v });
    if (a === 'rb-go') L.g('go');
    if (a === 'rb-wx') L.g('wx', { v: b.dataset.v });
  },
});

// Football: the phone's buzz and the drawn play
/* haptics: Android vibrates; iPhone (iOS 18+) ticks through a hidden switch toggle */
let hsw = null;
function hap(kind) {
  if (window.PhoneBuzz) {
    PhoneBuzz.play({ tick: 'light', tap: 'light', mid: 'medium', big: 'burst' }[kind] || 'light');
    return;
  }
  const pat = { tick: 6, tap: 10, mid: 22, big: [35, 50, 35, 50, 60] }[kind] || 10;
  if (navigator.vibrate) {
    navigator.vibrate(pat);
    return;
  }
  try {
    if (!hsw) {
      hsw = document.createElement('label');
      hsw.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';
      const i = document.createElement('input');
      i.type = 'checkbox';
      i.setAttribute('switch', '');
      hsw.appendChild(i);
      document.body.appendChild(hsw);
    }
    const n = kind === 'big' ? 3 : kind === 'mid' ? 2 : 1;
    for (let j = 0; j < n; j++) setTimeout(() => hsw.click(), j * 70);
  } catch (error) {
    report(error);
  }
}
/* the play, drawn for the passer: downfield is to the left, like the TV */
function drawPlay(cv, rt) {
  const dpr = devicePixelRatio || 1,
    W = cv.offsetWidth,
    H = cv.offsetHeight;
  if (!W || !H) return;
  const sig = JSON.stringify(rt) + W + 'x' + H;
  if (cv._sig === sig) return;
  cv._sig = sig;
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = '#2E7D1E';
  c.fillRect(0, 0, W, H);
  let mx = 10;
  rt.forEach(q =>
    q.p.forEach(([d]) => {
      mx = Math.max(mx, d);
    }),
  );
  mx = Math.min(45, mx + 3);
  const los = W * 0.88,
    sx = (los - 8) / mx,
    X = d => los - d * sx,
    Y = y => 4 + (y / 53.3) * (H - 8);
  c.strokeStyle = 'rgba(255,255,255,.18)';
  c.lineWidth = 1;
  for (let d = 5; d < mx; d += 5) {
    c.beginPath();
    c.moveTo(X(d), 0);
    c.lineTo(X(d), H);
    c.stroke();
  }
  c.strokeStyle = '#5B8CFF';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(los, 0);
  c.lineTo(los, H);
  c.stroke();
  rt.forEach(q => {
    const col = q.r === 'RB' ? '#9CC0FF' : q.s ? '#FFB3D4' : '#fff';
    c.strokeStyle = col;
    c.fillStyle = col;
    c.lineWidth = 2.2;
    c.lineJoin = 'round';
    c.beginPath();
    q.p.forEach(([d, y], i) => (i ? c.lineTo(X(d), Y(y)) : c.moveTo(X(d), Y(y))));
    c.stroke();
    const n = q.p.length;
    if (n > 1) {
      const [d1, y1] = q.p[n - 2],
        [d2, y2] = q.p[n - 1],
        an = Math.atan2(Y(y2) - Y(y1), X(d2) - X(d1)),
        ex = X(d2),
        ey = Y(y2);
      c.beginPath();
      c.moveTo(ex + Math.cos(an) * 6, ey + Math.sin(an) * 6);
      c.lineTo(ex + Math.cos(an + 2.5) * 6, ey + Math.sin(an + 2.5) * 6);
      c.lineTo(ex + Math.cos(an - 2.5) * 6, ey + Math.sin(an - 2.5) * 6);
      c.fill();
    }
    const [d0, y0] = q.p[0];
    c.beginPath();
    c.arc(X(d0), Y(y0), 3.5, 0, 7);
    c.fill();
    if (q.t) {
      c.font = '800 9px system-ui';
      c.fillText(q.t, X(d0) + 5, Y(y0) - 4);
    }
  });
}
function helpHTML(m) {
  const rows =
    m === 'def'
      ? [
          ['Stick', 'move your player'],
          ['Touch the runner', 'tackle'],
          ['A', 'jump for a pass'],
          ['B', 'switch to the player nearest the ball'],
          ['X / Y before the snap', 'guess run or pass (right guess = faster defense)'],
        ]
      : m === 'watch'
        ? [['', 'Watch the TV. Your phone wakes up when it is your turn.']]
        : [
            ['X / Y / B before the snap', 'pick a play (routes show here)'],
            ['Drag back on the left, let go', 'throw (arrow shows where)'],
            ['A before the snap', 'hand off and run'],
            ['Swipe the left while carrying', 'up/down dodge, forward dive, back slow'],
            ['A on kicks', 'tap once for direction, again for power'],
          ];
  return `<b>CONTROLS</b>${rows.map(([a, b]) => `<div>${a ? `<em>${a}</em>` : ''}<span>${b}</span></div>`).join('')}<div><em>START</em><span>pause the game for both of you</span></div><small>tap to close</small>`;
}

// Football: what the phone's buttons do
let wake = null;
const keepAwake = () => {
  try {
    if (navigator.wakeLock && !wake && document.visibilityState === 'visible')
      navigator.wakeLock
        .request('screen')
        .then(w => {
          wake = w;
          w.addEventListener('release', () => {
            wake = null;
          });
        })
        .catch(() => {});
  } catch (error) {
    report(error);
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.querySelector('.nes')) keepAwake();
});
const rotd = () => {
  return matchMedia('(orientation: portrait)').matches;
};
function bind(el) {
  keepAwake();
  const mode = () => el.dataset.rbm || '';
  const fire = k => {
    const m = mode();
    hap('tap');
    L.sfx('tick');
    if (k === 'a') {
      if (m === 'pad') L.g('run');
      else if (m.startsWith('kick') || m === 'knee') L.g('tap');
      else if (m.startsWith('dlg')) L.g('dlg', { v: 1 });
      else if (m === 'def') L.g('jump');
    }
    const pr = el.dataset.pre;
    if (pr === 'o' && (k === 'x' || k === 'y' || k === 'b')) {
      L.g('play', { v: k === 'x' ? 0 : k === 'y' ? 1 : 2 });
      return;
    }
    if (pr === 'd' && (k === 'x' || k === 'y')) {
      L.g('guess', { v: k === 'x' ? 'run' : 'pass' });
      return;
    }
    if (k === 'b') {
      if (m.startsWith('dlg')) L.g('dlg', { v: 0 });
      else if (m === 'def') L.g('switch');
    }
    if ((k === 'x' || k === 'y') && m === 'pad') {
      const dx = k === 'y' ? -0.1 : 0.1;
      L.g('pad', { k: 'd', x: 0.5, y: 0.5 });
      L.g('pad', { k: 'u', x: 0.5 + dx, y: 0.5 });
    }
  };
  el.querySelectorAll('.snss span').forEach(b =>
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      hap('tap');
      if (b.dataset.s === 'start') L.g('pause');
      else {
        const h = el.querySelector('.rbhelp');
        h.innerHTML = helpHTML(mode());
        el.querySelector('.nes').classList.toggle('help');
      }
    }),
  );
  el.querySelector('.rbhelp').addEventListener('pointerdown', e => {
    e.preventDefault();
    el.querySelector('.nes').classList.remove('help');
  });
  el.querySelectorAll('.sb button').forEach(b =>
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (b.disabled) return;
      b.classList.add('dn');
      fire(b.dataset.k);
    }),
  );
  el.querySelectorAll('.sb button').forEach(b =>
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, () => b.classList.remove('dn'))),
  );
  // left side: floating joystick on defense, throw / swipe pad on offense
  const z = el.querySelector('.snL'),
    cv = z.querySelector('canvas'),
    stk = z.querySelector('.stk'),
    knob = z.querySelector('.knob');
  let id = null,
    o = null,
    p0 = null,
    last = 0,
    kind = '';
  const loc = e => {
    const r = z.getBoundingClientRect(),
      w = z.offsetWidth,
      h = z.offsetHeight;
    return rotd()
      ? { px: e.clientY - r.top, py: r.right - e.clientX, w, h }
      : { px: e.clientX - r.left, py: e.clientY - r.top, w, h };
  };
  const nrm = q => ({ x: +(q.px / q.w).toFixed(4), y: +(q.py / q.w).toFixed(4) });
  const placeStick = (x, y) => {
    stk.style.left = x + 'px';
    stk.style.top = y + 'px';
  };
  const draw = q => {
    const r = { width: z.offsetWidth, height: z.offsetHeight },
      dpr = devicePixelRatio || 1;
    if (cv.width !== Math.round(r.width * dpr)) {
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
    }
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, r.width, r.height);
    if (!p0 || !q || kind !== 'throw') return;
    const ax = p0.px,
      ay = p0.py,
      dx = q.px - ax,
      dy = q.py - ay,
      l = Math.hypot(dx, dy);
    if (l < 5) return;
    const k = Math.min(1, l / (r.width * 0.45)),
      tx = ax - (dx / l) * (30 + 70 * k),
      ty = ay - (dy / l) * (30 + 70 * k);
    c.setLineDash([4, 4]);
    c.strokeStyle = 'rgba(60,60,70,.55)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(q.px, q.py);
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = '#D3202E';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(tx, ty);
    c.stroke();
    const an = Math.atan2(ty - ay, tx - ax);
    c.fillStyle = '#D3202E';
    c.beginPath();
    c.moveTo(tx + Math.cos(an) * 11, ty + Math.sin(an) * 11);
    c.lineTo(tx + Math.cos(an + 2.4) * 12, ty + Math.sin(an + 2.4) * 12);
    c.lineTo(tx + Math.cos(an - 2.4) * 12, ty + Math.sin(an - 2.4) * 12);
    c.fill();
    const bw = r.width * 0.5,
      bx = r.width / 2 - bw / 2,
      by = r.height * 0.86;
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.fillRect(bx, by, bw, 7);
    c.fillStyle = k > 0.85 ? '#D3202E' : '#FF6FAE';
    c.fillRect(bx, by, bw * k, 7);
  };
  z.addEventListener('pointerdown', e => {
    kind = z.dataset.k || '';
    if (!kind) return;
    e.preventDefault();
    id = e.pointerId;
    L.holdPointer(z, id);
    const q = loc(e);
    hap('tap');
    if (kind === 'stick') {
      o = q;
      placeStick(q.px, q.py);
      z.classList.add('on');
      knob.style.transform = '';
      z._sv = { x: 0, y: 0 };
      L.g('stick', z._sv);
      clearInterval(z._hb);
      z._hb = setInterval(() => {
        if (id != null && z._sv) L.g('stick', z._sv);
      }, 250);
    } else {
      p0 = q;
      z.classList.add('on');
      L.g('pad', Object.assign({ k: 'd' }, nrm(q)));
    }
  });
  z.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const q = loc(e),
      t = performance.now();
    if (kind === 'stick') {
      const R = Math.min(q.w, q.h) * 0.26;
      let x = (q.px - o.px) / R,
        y = (q.py - o.py) / R;
      const l = Math.hypot(x, y);
      if (l > 1) {
        x /= l;
        y /= l;
      }
      knob.style.transform = `translate(${x * R * 0.62}px,${y * R * 0.62}px)`;
      const edge = Math.hypot(x, y) > 0.95;
      if (edge && !z._edge) hap('tick');
      z._edge = edge;
      z._sv = { x: +x.toFixed(2), y: +y.toFixed(2) };
      if (t - last < 45) return;
      last = t;
      L.g('stick', z._sv);
    } else {
      draw(q);
      if (t - last < 33) return;
      last = t;
      L.g('pad', Object.assign({ k: 'm' }, nrm(q)));
    }
  });
  const up = e => {
    if (e.pointerId !== id) return;
    id = null;
    const q = loc(e);
    z.classList.remove('on');
    if (kind === 'stick') {
      clearInterval(z._hb);
      z._sv = null;
      knob.style.transform = '';
      stk.style.left = '';
      stk.style.top = '';
      L.g('stick', { x: 0, y: 0 });
    } else {
      L.g('pad', Object.assign({ k: 'm' }, nrm(q)));
      L.g('pad', Object.assign({ k: 'u' }, nrm(q)));
      if (p0 && Math.hypot(q.px - p0.px, q.py - p0.py) > 14) hap('mid');
      p0 = null;
      draw(null);
    }
  };
  z.addEventListener('pointerup', up);
  z.addEventListener('pointercancel', up);
}

})();
