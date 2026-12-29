/* Made by tools/one-phone-screens.js from public/games/tvhang.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvhang. Change it there. */
(() => {
// Hangman: colors and names
/*
 * Hangman on the TV, the real drawing, 1-6 players. TV: the phrase as letter tiles, the category, the
 * gallows (a wrong guess draws the next part), the letters tried, and everyone's points. Phones: on
 * your turn pick a letter or solve.
 */
const { esc, playerColor, playerName, isComputer } = L;

addStyles(`
/* Hangman: how the TV and the phones look */
html.ingame:has(.hgtv) #stage {
  top: 0;
  padding: 0;
}
html.ingame:has(.hgtv) .tvtop,
html.ingame:has(.hgtv) #host,
html.ingame:has(.hgtv) #bubble {
  display: none !important;
}
.hgtv {
  position: absolute;
  inset: 0;
  overflow: hidden;
  font-family: 'Lavi Text', ui-rounded, system-ui, sans-serif;
  color: #fff;
  background: radial-gradient(ellipse at 30% 20%, #5bb8ff, #2f7fd8 55%, #1d4fa0);
}
.hgtv::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.08) 2px, transparent 3px) 0 0/48px 48px;
}
.hgtv .hgsky {
  position: absolute;
  left: 60px;
  top: 40px;
  width: 560px;
  height: 620px;
}
.hgtv .hgsky svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.hgtv .hgmain {
  position: absolute;
  left: 660px;
  right: 440px;
  top: 60px;
  bottom: 60px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 34px;
}
.hgtv .hgcat {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 44px;
  background: #ffc1da;
  color: #2a2035;
  padding: 10px 34px;
  border-radius: 999px;
  box-shadow: 0 6px 0 #c2337a;
}
.hgtv .hgword {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 26px 50px;
}
.hgtv .hgw {
  display: flex;
  gap: 10px;
}
.hgtv .t {
  width: 74px;
  height: 96px;
  border-radius: 14px;
  background: #fff;
  color: #2a2035;
  display: grid;
  place-items: center;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 62px;
  box-shadow:
    0 6px 0 #1b3e7a,
    0 10px 18px rgba(0, 0, 0, 0.25);
}
.hgtv .t.h {
  background: linear-gradient(180deg, #e8f1ff, #c9dcfa);
  color: transparent;
}
.hgtv .t.new {
  animation: hgt 0.55s cubic-bezier(0.2, 1.5, 0.4, 1);
}
@keyframes hgt {
  0% {
    transform: rotateX(90deg);
  }
  100% {
    transform: none;
  }
}
.hgtv .t.miss {
  background: #ffe1e1;
  color: #c2283c;
}
.hgtv .hgmsg {
  flex: none;
  font-size: 38px;
  font-weight: 900;
  background: rgba(10, 30, 70, 0.55);
  padding: 14px 30px;
  border-radius: 24px;
  min-height: 52px;
}
.hgtv .hgside {
  position: absolute;
  right: 40px;
  top: 40px;
  bottom: 40px;
  width: 380px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.hgtv .hgban {
  background: #1b2a55;
  border-radius: 24px;
  padding: 18px 22px;
  border-bottom: 6px solid #f2559a;
}
.hgtv .hgban b {
  display: block;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 46px;
  color: #ffc1da;
  line-height: 1;
}
.hgtv .hgban span {
  font-size: 22px;
  font-weight: 800;
  color: #dde8ff;
}
.hgtv .hgrow {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-radius: 22px;
  background: rgba(10, 30, 70, 0.6);
  border: 4px solid transparent;
  transition: transform 0.3s;
}
.hgtv .hgrow.turn {
  border-color: var(--pc);
  transform: scale(1.04);
  background: rgba(10, 30, 70, 0.85);
}
:root .hgtv .hgrow .av {
  width: 60px !important;
  height: 60px !important;
  flex: none;
  border-radius: 50%;
  background: #fff;
  border: 0 !important;
  box-shadow: 0 0 0 4px var(--pc);
  overflow: hidden;
  box-sizing: border-box;
}
.hgtv .hgrow .n {
  flex: 1;
  font-size: 28px;
  font-weight: 900;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hgtv .hgrow .n small {
  display: block;
  font-size: 16px;
  color: #ffe7a8;
}
.hgtv .hgrow .p {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 40px;
  color: #ffc1da;
}
.hgtv .hgclock {
  height: 10px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.2);
  overflow: hidden;
}
.hgtv .hgclock i {
  display: block;
  height: 100%;
  background: #ffc1da;
  transform-origin: left;
}

.hgph {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.hgph h1.h {
  font-size: clamp(24px, 8vw, 36px) !important;
  line-height: 1.15 !important;
  white-space: normal !important;
  overflow: visible !important;
  text-overflow: clip !important;
  max-width: 100% !important;
}
.hgph .pw {
  font-family: ui-monospace, monospace;
  font-size: 24px;
  font-weight: 900;
  letter-spacing: 4px;
  text-align: center;
  word-break: break-word;
  background: #fff;
  border-radius: 14px;
  padding: 10px;
}
.hgph .kb {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}
.hgph .kb button {
  min-height: 48px;
  border-radius: 12px;
  border: 0;
  background: #2f7fd8;
  color: #fff;
  font-weight: 900;
  font-size: 20px;
  box-shadow: 0 3px 0 #1b3e7a;
}
.hgph .kb button[disabled] {
  background: #ddd;
  color: #999;
  box-shadow: none;
}
.hgph .kb button.w[disabled] {
  background: #dce9f8;
  color: #48658c;
}
.hgph .kb button.y[disabled] {
  background: #bdeba7;
  color: #2d5d16;
}
.hgph .kb button.n[disabled] {
  background: #ffc2cf;
  color: #9c2238;
}
`);
// Hangman: the gallows and the figure
const { paintOnce } = L;
/*
 * Hangman: the real drawing. Chalk gallows and a stick figure, one part for each wrong guess: head,
 * body, arms, legs. m wrong guesses, prev how many were drawn before, state '' | 'lost' | 'won',
 * tight = a shorter picture for small spaces
 */
function hgDraw(m, prev, state, cls) {
  prev = prev == null ? m : prev;
  const lost = state === 'lost',
    won = state === 'won',
    W = '#FFFFFF',
    T = '#F1D3A2';
  const ln = (d, c, w) =>
    `<path pathLength="1" d="${d}" stroke="${c}" stroke-width="${w}"/><path class="hgd-g" d="${d}" stroke="${c}" stroke-width="${w * 0.55}" stroke-dasharray="19 3 31 2 11 4" transform="translate(${w * 0.42} ${w * -0.36})" opacity=".55"/>`;
  const part = (i, s) =>
    won || m > i
      ? `<g class="hgd-p${!won && i >= prev ? ' new' : ''}" style="--d:${((i - prev) * 0.12).toFixed(2)}s">${s}</g>`
      : '';
  const eye = lost
    ? ln('M149 72l8 8M157 72l-8 8M165 72l8 8M173 72l-8 8', W, 3)
    : `<circle cx="153" cy="77" r="3" fill="${W}"/><circle cx="169" cy="77" r="3" fill="${W}"/>`;
  const mouth = won || m < 3 ? 'M152 87q9 8 18 0' : m < 5 && !lost ? 'M153 90h16' : 'M152 93q9 -9 18 0';
  const arms = won ? ['M161 118L133 92', 'M161 118L189 92'] : ['M161 118L135 146', 'M161 118L187 146'],
    legs = won ? ['M161 162L141 208h-9', 'M161 162L181 208h9'] : ['M161 162L141 206h-9', 'M161 162L181 206h9'];
  return `<svg class="${cls || ''} hgd${lost ? ' lost' : ''}${won ? ' won' : ''}" viewBox="0 0 240 256" role="img" aria-label="Hangman drawing, ${m} of 6 wrong guesses"><g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g>${ln('M16 244q50 -4 104 0t104 -1', T, 5)}${ln('M54 242V20', T, 8)}${ln('M36 20H178', T, 8)}${ln('M54 66L98 22', T, 6)}${ln('M34 243L54 214L74 243', T, 5)}</g>
    <g class="hgd-r">${won ? ln('M161 22V44', '#FFB3D3', 4) + ln('M161 44a9 11 0 1 0 .1 0', '#FFB3D3', 4) : ln('M161 22V56', '#FFB3D3', 4)}
      <g class="hgd-f"${won ? ' transform="translate(0 32)"' : ''}>
      ${part(0, ln('M161 56a24 24 0 1 0 .1 0', W, 6) + eye + ln(mouth, W, 3.5))}
      ${part(1, ln('M161 105V162', W, 6))}
      ${part(2, ln(arms[0], W, 6))}${part(3, ln(arms[1], W, 6))}
      ${part(4, ln(legs[0], W, 6))}${part(5, ln(legs[1], W, 6))}</g></g></g></svg>`;
}

// Hangman: how the figure and the letters look
const HGD_CSS = `
    .hgd {
      overflow: visible;
    }
    .hgd-r {
      transform-box: view-box;
      transform-origin: 161px 22px;
    }
    .hgd-f {
      transform-box: fill-box;
      transform-origin: 50% 100%;
    }
    @media (prefers-reduced-motion: no-preference) {
      .hgd-p.new path:not(.hgd-g) {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        animation: hgdln 0.45s ease-out var(--d, 0s) forwards;
      }
      .hgd-p.new .hgd-g {
        animation: hgdin 0.15s linear calc(var(--d, 0s) + 0.4s) backwards;
      }
      .hgd.lost .hgd-r {
        animation: hgdsw 2.2s ease-in-out infinite;
      }
      .hgd.won .hgd-r > .hgd-f {
        animation: hgdj 0.5s ease-in-out 5 alternate;
      }
    }
    @keyframes hgdln {
      to {
        stroke-dashoffset: 0;
      }
    }
    @keyframes hgdin {
      from {
        opacity: 0;
      }
    }
    @keyframes hgdsw {
      0%,
      100% {
        transform: rotate(-3.5deg);
      }
      50% {
        transform: rotate(3.5deg);
      }
    }
    @keyframes hgdj {
      from {
        transform: translateY(32px);
      }
      to {
        transform: translateY(16px);
      }
    }
  `;
addStyles(
  HGD_CSS +
    `
        .hgtv {
          background:
            radial-gradient(46% 12% at 20% 21%, rgba(255, 255, 255, 0.1), transparent 72%),
            radial-gradient(38% 9% at 34% 52%, rgba(255, 255, 255, 0.07), transparent 72%),
            radial-gradient(44% 11% at 64% 68%, rgba(255, 255, 255, 0.08), transparent 72%),
            radial-gradient(30% 8% at 60% 12%, rgba(255, 255, 255, 0.07), transparent 72%),
            repeating-linear-gradient(98deg, rgba(255, 255, 255, 0.014) 0 5px, transparent 5px 17px, rgba(0, 20, 12, 0.03) 17px 24px),
            radial-gradient(ellipse 74% 78% at 40% 36%, #3f7a68, #2f5f50 58%, #214538) !important;
        }
        .hgtv::before {
          display: none !important;
        }
        .hgtv::after {
          content: "";
          position: absolute;
          inset: 0;
          border: 16px solid #c98f55;
          box-shadow:
            inset 0 0 0 4px #8a5a33,
            inset 0 8px 24px 4px rgba(0, 0, 0, 0.35);
          pointer-events: none;
        }
        .hgtv .hgsky {
          top: 110px;
          height: 800px;
          left: 70px;
        }
        .hgtv .t {
          box-shadow: 0 6px 0 rgba(0, 0, 0, 0.35) !important;
        }
        html .hgtv .hgword .hgw .t {
          width: var(--t);
          height: calc(var(--t) * 1.28);
          font-size: calc(var(--t) * 0.84);
          border-radius: calc(var(--t) * 0.18);
        }
        .hgtv .t.new {
          animation-delay: calc(var(--i) * 0.14s);
          animation-fill-mode: both;
          background: #ffd9e8;
        }
        .hgtv .t.won {
          background: #ffd9e8;
        }
        @media (prefers-reduced-motion: no-preference) {
          .hgtv .t.won {
            animation: hghop 0.5s ease-in-out calc(var(--i) * 0.06s) 3 both;
          }
        }
        @keyframes hghop {
          50% {
            transform: translateY(-22px);
          }
        }
        .hgtv .hgabc {
          display: grid;
          grid-template-columns: repeat(13, 1fr);
          gap: 10px;
          width: 100%;
        }
        .hgtv.hgtv .hgmain {
          top: 225px;
          bottom: 44px;
          gap: 34px;
        }
        .hgtv .hgabc i {
          height: 74px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          font:
            600 44px/1 "Lavi Display",
            Fredoka,
            sans-serif;
          color: #fff;
          background: rgba(255, 255, 255, 0.13);
          box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.22);
        }
        .hgtv .hgabc i.y {
          background: #f2559a;
          box-shadow: none;
        }
        .hgtv .hgabc i.n {
          background: none;
          box-shadow: none;
          color: rgba(255, 255, 255, 0.42);
          text-decoration: line-through;
          text-decoration-thickness: 5px;
        }
        .hgtv .hgleft {
          position: absolute;
          left: 70px;
          width: 600px;
          bottom: 62px;
          text-align: center;
          color: #fff;
          font:
            600 36px/1 "Lavi Display",
            Fredoka,
            sans-serif;
        }
        .hgtv .hgleft b {
          font-weight: 600;
        }
        .hgtv .hgleft span {
          display: flex;
          justify-content: center;
          gap: 14px;
          margin-bottom: 16px;
        }
        .hgtv .hgleft i {
          position: relative;
          width: 38px;
          height: 38px;
          box-sizing: border-box;
          border-radius: 50%;
          border: 6px solid #fff;
        }
        .hgtv .hgleft i.gone {
          border-color: rgba(255, 255, 255, 0.35);
        }
        .hgtv .hgleft i.gone::after {
          content: "";
          position: absolute;
          left: -10px;
          top: 10px;
          width: 46px;
          height: 6px;
          border-radius: 6px;
          background: #ffb3d3;
          transform: rotate(-38deg);
        }
        .hgtv .hgleft.last b {
          color: #ffb3d3;
        }
        @media (prefers-reduced-motion: no-preference) {
          .hgtv .hgleft.last {
            animation: hglast 0.7s ease-in-out infinite alternate;
          }
        }
        @keyframes hglast {
          to {
            transform: scale(1.06);
          }
        }
        .hgph .hgboard {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 12px 10px 14px;
          border-radius: 20px;
          border: 5px solid #c98f55;
          color: #fff;
          background:
            radial-gradient(60% 60% at 24% 20%, rgba(255, 255, 255, 0.12), transparent 70%), linear-gradient(#34695a, #28503f);
        }
        .hgph .hgboard .hgd {
          height: min(21vh, 180px);
          width: auto;
        }
        .tv3d .hgph .hgboard .hgd {
          height: min(27vh, 250px);
        }
        .hgph .hgmsg {
          font:
            600 16px/1.2 Fredoka,
            system-ui,
            sans-serif;
          color: #fff;
          text-align: center;
          min-height: 1.2em;
        }
        .hgscore {
          display: flex;
          gap: 8px;
          padding-right: 0;
        }
        .hgscore span {
          flex: 1 1 0;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px 4px 4px;
          border-radius: 99px;
          background: #fff;
          box-shadow: inset 0 0 0 2px rgba(42, 45, 58, 0.08);
        }
        .hgscore span.on {
          box-shadow: inset 0 0 0 3px var(--pc);
        }
        .hgscore .av {
          width: 32px;
          height: 32px;
          flex: none;
        }
        .hgscore b {
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font:
            600 15px/1 Fredoka,
            system-ui,
            sans-serif;
          color: #2a2d3a;
        }
        .hgscore i {
          font:
            600 20px/1 "Lavi Display",
            Fredoka,
            sans-serif;
          color: #c2337a;
        }
        .hgph .hgboard .hgpw {
          width: 100%;
          box-sizing: border-box;
        }
        html.slim .hgph h1.h {
          padding-left: 50px;
        }
        @media (max-height: 720px) {
          .hgph .hgboard .hgmsg {
            grid-column: 1/3;
          }
          .tv3d .hgph .hgboard .hgd {
            height: 104px;
          }
          .hgph .hgboard {
            display: grid;
            grid-template-columns: 96px minmax(0, 1fr);
            gap: 4px 10px;
            padding: 8px;
          }
          .hgph .hgboard .hgd {
            height: 104px;
            grid-row: 1/3;
          }
          html:root.ph #gm .hgph .hgboard .hgpw {
            gap: 5px 14px;
            padding: 4px 6px 9px !important;
            align-self: center;
          }
          html:root.ph #gm .hgph .hgboard .hgpw i {
            height: 32px;
            font-size: 20px;
            line-height: 28px;
          }
          .hgph .kb.kb button {
            min-height: 42px;
          }
        }
        .hgph .hgboard p {
          margin: 0;
          font:
            600 17px/1.2 Fredoka,
            system-ui,
            sans-serif;
          color: #fff !important;
          text-align: center;
        }
        .hgph .hgboard p b {
          color: #ffb3d3;
          font-weight: 600;
        }
        .hgph .kb button {
          min-height: clamp(46px, 6.6vh, 62px);
          background: #fff;
          color: #2a2d3a;
          font:
            600 23px/1 "Lavi Display",
            Fredoka,
            sans-serif;
          box-shadow: 0 3px 0 rgba(194, 58, 120, 0.35);
        }
        .hgph .kb button.w[disabled] {
          background: #fbeaf2;
          color: #6b5a68;
        }
        .hgph .kb button.y[disabled] {
          background: #f2559a;
          color: #fff;
        }
        .hgph .kb button.n[disabled] {
          background: rgba(42, 45, 58, 0.1);
          color: #8c8794;
          text-decoration: line-through;
        }
      `,
);

// Hangman: the letters
/* the whole alphabet on the board: what was tried is marked, what is left stays readable */
const alphabet = p =>
  `<div class="hgabc">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
    .map(c => `<i class="${!p.used.includes(c) ? '' : p.board.includes(c) ? 'y' : 'n'}">${c}</i>`)
    .join('')}</div>`;
const guessesLeft = p => {
  const left = p.POPS - p.pops;
  return `<div class="hgleft${left === 1 && p.phase === 'play' ? ' last' : ''}"><span>${Array.from({ length: p.POPS }, (_, i) => `<i class="${i < p.pops ? 'gone' : ''}"></i>`).join('')}</span><b>${left === 1 ? '1 wrong guess left' : left ? `${left} wrong guesses left` : 'Out of guesses'}</b></div>`;
};
/* the tiles are as big as the longest word and the number of lines allow */
const tileSize = words => {
  const longest = Math.max(...words.map(w => w.length)),
    ROOM = 800,
    wide = Math.min(112, Math.floor((ROOM - (longest - 1) * 10) / longest));
  for (let size = wide; size > 40; size -= 2) {
    let lines = 1,
      x = 0;
    for (const w of words) {
      const need = w.length * (size + 10) - 10;
      if (x && x + 50 + need > ROOM) {
        lines++;
        x = need;
      } else x += (x ? 50 : 0) + need;
    }
    if (lines * size * 1.28 + (lines - 1) * 26 <= 310) return size;
  }
  return 40;
};
/* the moments worth a big sign: a solved phrase, a letter that is there three times, the last guess, a loss */
function bigMoment(S, p) {
  const l = p.last || {},
    key = `${p.gid}:${p.k}`,
    name = (S.names || {})[l.by] || '';
  if (l.kind === 'solved' || l.kind === 'done')
    L.moment({
      key,
      seat: l.by,
      word: l.kind === 'solved' ? 'Solved it!' : 'Got it!',
      note: `${name} +${l.pts}`,
      x: 56,
      y: 10.5,
      ms: 3600,
    });
  else if (l.kind === 'lost')
    L.moment({ key, word: 'Out of guesses!', note: 'Here is the answer', tone: 'bad', x: 56, y: 10.5, ms: 3600 });
  else if (l.kind === 'hit' && l.n > 2)
    L.moment({ key, seat: l.by, word: `${l.n} ${l.c}’s!`, note: `+${l.pts}`, x: 56, y: 10.5, ms: 1500 });
  else if (/^(miss|wrong)$/.test(l.kind || '') && p.POPS - p.pops === 1)
    L.moment({ key, word: 'Last guess!', note: 'One more miss ends it', tone: 'bad', x: 56, y: 10.5, ms: 1900 });
}
const drawing = p => {
  const l = p.last || {},
    k = /^(miss|wrong|lost)$/.test(l.kind || '');
  return hgDraw(
    p.pops,
    k ? p.pops - 1 : p.pops,
    p.pops >= p.POPS ? 'lost' : (p.phase === 'end' || p.phase === 'done') && p.won ? 'won' : '',
  );
};

// Hangman: the page for one phone: open and close
/*
 * one phone held upright: the chalkboard drawing gets the whole screen, both players stand in front
 * of it, and the letters sit under the phrase. Rules and turns are untouched, only the picture.
 *
 */
const GX = { el: null, S: null, k: -1 };
const gxE = p => p.phase === 'end' || p.phase === 'done';
const gxOK = p => {
  try {
    return (
      !window.plainTables &&
      !!window.TV3D_CFG &&
      !/\/tv/.test(location.pathname) &&
      innerHeight > innerWidth * 1.15 &&
      p.P[0] === L.seat &&
      (p.phase === 'play' || ((GX.el || !p.over) && gxE(p)))
    );
  } catch (_) {
    return false;
  }
};
const gxRM = matchMedia('(prefers-reduced-motion:reduce)').matches;
function gxOff() {
  if (!GX.el) return;
  document.documentElement.classList.remove('hyxon', 'hgxon');
  attempt(() => GX.el.remove());
  GX.el = null;
}
function gxOn() {
  if (GX.el && GX.el.isConnected) return;
  gxOff();
  GX.k = -1;
  const d = document.createElement('div');
  d.id = 'hgx';
  d.innerHTML =
    '<div class="gxhud"></div><div class="gxsky"><div class="gxhill"></div><div class="gxfig a"></div><div class="gxfig b"></div><div class="gxbal"></div></div><div class="gxw"><div class="gxcat"></div><div class="gxb"></div><div class="gxm"></div></div><div class="gxk"></div><form class="gxsol"><b>Know the whole thing?</b><small>A wrong answer counts as a wrong guess.</small><input maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters" enterkeyhint="send" aria-label="Your answer"><div><button type="button" data-x="1">Not yet</button><button type="submit">Solve it</button></div></form><div class="gxcf"></div>';
  document.body.appendChild(d);
  GX.el = d;
  d.addEventListener('scroll', () => {
    if (d.scrollTop || d.scrollLeft) d.scrollTop = d.scrollLeft = 0;
  });
  document.documentElement.classList.add('hyxon', 'hgxon');
  const f = d.querySelector('.gxsol'),
    i = f.querySelector('input'),
    shut = () => {
      f.classList.remove('on');
      i.blur();
    };
  d.querySelector('.gxk').addEventListener('click', e => {
    const b = e.target.closest('button'),
      p = GX.S && GX.S.pub;
    if (!b || !p || p.phase !== 'play' || p.turn !== L.seat) return;
    if (b.dataset.s) {
      f.classList.add('on');
      i.value = '';
      i.focus();
      return;
    }
    if (b.dataset.c && !p.used.includes(b.dataset.c)) {
      L.g('letter', { v: b.dataset.c });
      L.buzz?.(15);
    }
  });
  f.addEventListener('click', e => {
    if (e.target.dataset.x) shut();
  });
  f.addEventListener('submit', e => {
    e.preventDefault();
    e.stopPropagation();
    const v = i.value.trim();
    if (!v) return;
    shut();
    L.g('solve', { v });
    L.buzz?.(15);
  });
  GX.shut = shut;
  attempt(() => ['pout', 'cheer', 'happy'].forEach(m => GX.S.pub.P.slice(0, 2).forEach(s => L.fig(s, m))));
}

// Hangman: the page for one phone
function gxBal(p, l) {
  const k = /^(miss|wrong|lost)$/.test(l.kind || '');
  return hgDraw(p.pops, k ? p.pops - 1 : p.pops, gxE(p) ? (p.won ? 'won' : 'lost') : '');
}
function gxPaint(q, h) {
  const e = GX.el.querySelector(q);
  if (e.drawnPage !== h) {
    e.drawnPage = h;
    L.paint(e, h);
  }
  return e;
}
function hgx(S) {
  const p = S.pub;
  GX.S = S;
  if (!gxOK(p) || (p.over && GX.out === p.gid)) {
    gxOff();
    return;
  }
  gxOn();
  if (p.over) {
    if (!GX.ot)
      GX.ot = setTimeout(() => {
        GX.ot = 0;
        GX.out = p.gid;
        gxOff();
      }, 1500);
  } else if (GX.ot) {
    clearTimeout(GX.ot);
    GX.ot = 0;
  }
  if (!p.over) GX.out = null;
  const me = L.seat,
    l = p.last || {},
    mine = p.phase === 'play' && p.turn === me,
    fresh = GX.k !== p.k,
    first = GX.k < 0;
  GX.k = p.k;
  const opp =
    p.P.length > 1
      ? p.turn !== me
        ? p.turn
        : l.by && l.by !== me
          ? l.by
          : GX.opp && p.P.includes(GX.opp)
            ? GX.opp
            : p.P[1]
      : null;
  GX.opp = opp;
  if (!mine) GX.shut();
  const many = p.P.length > 2;
  gxPaint(
    '.gxhud',
    p.P.map(
      s =>
        `<div class="gxc${p.phase === 'play' && p.turn === s ? ' t' : ''}" style="--pc:${playerColor(S, s)}">${L.av(s)}<div><b>${s === me ? 'You' : playerName(S, s)}</b><span>${s === me ? `Round ${p.round}/${p.rounds}` : p.turn === s && p.phase === 'play' ? 'Thinking...' : 'Points'}</span></div><i>${p.scores[s]}</i></div>`,
    ).join(''),
  ).classList.toggle('m', many);
  gxPaint('.gxbal', gxBal(p, fresh ? l : GX.l || l));
  GX.l = l;
  const mood = s =>
    gxE(p)
      ? p.won
        ? p.won === s
          ? 'cheer'
          : 'happy'
        : 'pout'
      : l.by === s
        ? l.kind === 'hit'
          ? 'cheer'
          : 'pout'
        : 'happy';
  [
    ['.a', me],
    ['.b', opp],
  ].forEach(([c, s]) => {
    const e = gxPaint('.gxfig' + c, s ? L.fig(s, mood(s)) : '');
    e.style.display = s ? '' : 'none';
    e.classList.toggle('jump', !!s && mood(s) === 'cheer');
  });
  gxPaint('.gxcat', esc(p.cat || ''));
  const words = p.board.split(' '),
    W = innerWidth,
    H = innerHeight,
    mx = Math.max(...words.map(w => w.length)),
    rowsAt = t => {
      let r = 1,
        x = 0;
      for (const w of words) {
        const q = w.length * (t + 4) - 4;
        if (x && x + t * 0.5 + q > W - 20) {
          r++;
          x = q;
        } else x += (x ? t * 0.5 : 0) + q;
      }
      return r;
    };
  let t = Math.min(W > 600 ? 64 : 42, Math.floor((W - 22 - (mx - 1) * 4) / mx));
  while (t > 20 && rowsAt(t) * (t * 1.2 + 7) > H * 0.2) t--;
  let n = 0;
  const lost = gxE(p) && !p.won,
    c = l.kind === 'hit' ? l.c : null,
    all = gxE(p);
  const b = gxPaint(
    '.gxb',
    words
      .map(
        w =>
          `<div>${w
            .split('')
            .map(x =>
              x === '_'
                ? '<i class="gh"></i>'
                : `<i class="${x === c || (all && !p.used.includes(x)) ? 'gn' : ''}${lost && !p.used.includes(x) ? ' x' : ''}" style="--i:${x === c || all ? n++ : 0}">${x}</i>`,
            )
            .join('')}</div>`,
      )
      .join(''),
  );
  b.style.setProperty('--t', t + 'px');
  b.setAttribute('aria-label', p.board.replace(/_/g, ' blank '));
  const who = s => (s === me ? 'You' : playerName(S, s));
  let m = '',
    mc = '';
  if (l.kind === 'solved' || l.kind === 'done') {
    m = `${who(l.by)} got it! +${l.pts}`;
    mc = 'good';
  } else if (gxE(p)) {
    m = 'Out of guesses!';
    mc = 'bad';
  } else if (l.kind === 'hit') {
    m = mine
      ? `${l.n} ${l.c}${l.n > 1 ? '’s' : ''}! +${l.pts}. Go again`
      : `${who(l.by)}: ${l.n} ${l.c}${l.n > 1 ? '’s' : ''}! +${l.pts}`;
    mc = 'good';
  } else if (l.kind === 'miss') {
    m = `No ${l.c}. ${mine ? 'Your turn' : playerName(S, p.turn) + '’s turn'}`;
    mc = 'bad';
  } else if (l.kind === 'wrong') {
    m = `Not “${esc(l.guess)}”. ${mine ? 'Your turn' : playerName(S, p.turn) + '’s turn'}`;
    mc = 'bad';
  } else {
    m = mine ? 'Tap a letter' : `${playerName(S, p.turn)} is thinking...`;
    mc = 'me';
  }
  gxPaint('.gxm', m).className = 'gxm ' + mc;
  const K = gxPaint(
    '.gxk',
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      .split('')
      .map(x => {
        const u = p.used.includes(x),
          y = u && p.board.includes(x);
        return `<button type="button" data-c="${x}" class="${u ? (y ? 'y' : 'n') : ''}"${u ? ` aria-disabled="true" aria-label="${x}, ${y ? 'in the phrase' : 'not in it'}"` : ''}>${x}</button>`;
      })
      .join('') + '<button type="button" class="s" data-s="1">Solve</button>',
  );
  K.classList.toggle('w', !mine);
  if (fresh && !first && gxE(p) && p.won && !gxRM) {
    const C = ['#F2559A', '#FFFFFF', '#FFC1DA', '#4FA3FF', '#7ED957', '#B57BFF'];
    const e = GX.el.querySelector('.gxcf');
    e.innerHTML = [...Array(44)]
      .map(
        (_, i) =>
          `<i style="left:${(i * 37.7) % 100}%;background:${C[i % 6]};--dx:${((i * 53) % 90) - 45}px;animation-delay:${((i * 29) % 90) / 100}s"></i>`,
      )
      .join('');
    clearTimeout(GX.ct);
    GX.ct = setTimeout(() => {
      e.innerHTML = '';
    }, 4200);
  }
}
addEventListener('resize', () => {
  const a = document.activeElement;
  if (GX.S && !(a && a.tagName === 'INPUT')) hgx(GX.S);
});

// Hangman: the TV's and the phone's page
function msg(S, p) {
  const l = p.last || {};
  if (p.phase === 'intro') return 'Get ready...';
  if (l.kind === 'hit') return `${playerName(S, l.by)}: ${l.n} ${l.c}${l.n > 1 ? "'s" : ''}! +${l.pts}`;
  if (l.kind === 'miss') return `${playerName(S, l.by)}: no ${l.c}.`;
  if (l.kind === 'wrong') return `${playerName(S, l.by)} guessed "${esc(l.guess)}".`;
  if (l.kind === 'solved' || l.kind === 'done') return `${playerName(S, l.by)} got it! +${l.pts}`;
  if (l.kind === 'lost') return 'Out of guesses!';
  return isComputer(S, p.turn)
    ? `${playerName(S, p.turn)} is thinking...`
    : `${playerName(S, p.turn)}, pick a letter on your phone`;
}
function tv(el, S) {
  const p = S.pub;
  if (!p) return;
  try {
    hgx(S);
  } catch (e) {
    console.error('hgx', e);
    gxOff();
  }
  const words = p.board.split(' ');
  let idx = 0;
  const fresh =
      p.last &&
      p.last.kind === 'hit' &&
      (el.guessSeen !== p.last.k
        ? ((el.guessSeen = p.last.k), (el.guessSeenAt = Date.now()), true)
        : Date.now() - el.guessSeenAt < 520)
        ? p.last.c
        : null,
    lost = p.phase === 'end' && !p.won,
    won = p.phase === 'end' && p.won;
  let n = 0;
  const tiles = words
    .map(
      w =>
        `<div class="hgw">${w
          .split('')
          .map(c => {
            const real = c !== '_';
            const t = `<div class="t ${real ? (lost && !p.used.includes(c) ? 'miss' : won ? 'won' : '') : 'h'} ${real && c === fresh ? 'new' : ''}" style="--i:${won ? idx : real && c === fresh ? n++ : 0}">${real ? c : ''}</div>`;
            idx++;
            return t;
          })
          .join('')}</div>`,
    )
    .join('');
  const rows = p.P.map(
    s =>
      `<div class="hgrow ${p.turn === s && p.phase === 'play' ? 'turn' : ''}" style="--pc:${playerColor(S, s)}">${L.av(s)}<div class="n">${playerName(S, s)}<small>${p.turn === s && p.phase === 'play' ? 'Turn' : isComputer(S, s) ? 'computer' : ''}</small></div><div class="p">${p.scores[s]}</div></div>`,
  ).join('');
  paintOnce(
    el,
    `<div class="hgtv"><div class="hgsky">${drawing(p)}</div>${guessesLeft(p)}
      <div class="hgmain"><div class="hgcat">${esc(p.cat || '')}</div><div class="hgword" style="--t:${tileSize(words)}px">${tiles}</div><div class="hgmsg">${msg(S, p)}</div>${alphabet(p)}</div>
      <div class="hgside"><div class="hgban"><b>Hangman</b><span>Phrase ${p.round} of ${p.rounds}</span></div>${rows}</div></div>`,
  );
  bigMoment(S, p);
}
function ph(el, S) {
  const p = S.pub,
    me = L.seat;
  if (p.over)
    return paintOnce(
      el,
      `<div class="cxwait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'You won!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
    );
  if (!p.P.includes(me))
    return paintOnce(el, `<div class="cxwait"><b>Watch the TV</b><span>Hangman is on</span></div>`);
  const board = `<div class="pw hgpw">${p.board
    .split(' ')
    .filter(Boolean)
    .map(w => `<span>${[...w].map(c => (c === '_' ? '<i></i>' : `<i class="on">${esc(c)}</i>`)).join('')}</span>`)
    .join('')}</div>`;
  const onBoard = `<div class="hgboard">${drawing(p)}<p>${esc(p.cat || '')} · <b>${p.pops < p.POPS ? `${p.POPS - p.pops} wrong guess${p.POPS - p.pops === 1 ? '' : 'es'} left` : 'Out of guesses'}</b></p>${board}${L.onePhone ? `<div class="hgmsg">${msg(S, p)}</div>` : ''}</div>`;
  // one phone shows no big screen beside it, so the points and the last guess stand here
  const score = L.onePhone
    ? `<div class="hgscore">${p.P.map(s => `<span class="${s === p.turn && p.phase === 'play' ? 'on' : ''}" style="--pc:${playerColor(S, s)}">${L.av(s)}<b>${playerName(S, s)}</b><i>${p.scores[s]}</i></span>`).join('')}</div>`
    : '';
  const keys = live =>
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      .split('')
      .map(c => {
        const u = p.used.includes(c);
        return `<button class="${u ? (p.board.includes(c) ? 'y' : 'n') : live ? '' : 'w'}" ${u || !live ? 'disabled' : `data-a="hg" data-c="${c}"`}>${c}</button>`;
      })
      .join(''); // the letters stay in view while you wait
  if (p.phase !== 'play' || p.turn !== me)
    return paintOnce(
      el,
      `<div class="hgph"><h1 class="h">${p.phase === 'play' ? `${playerName(S, p.turn)}'s turn` : 'Next phrase coming up'}</h1>${score}${L.onePhone && p.phase !== 'play' ? '' : onBoard}${p.phase === 'play' ? `<div class="kb">${keys(false)}</div>` : ''}<p class="hs">You have ${p.scores[me]} points. ${p.phase === 'play' ? 'Plan your next letter!' : 'Watch the TV!'}</p></div>`,
    );
  const kb = keys(true);
  paintOnce(
    el,
    `<div class="hgph"><h1 class="h">Your turn!</h1>${score}${onBoard}<div class="kb">${kb}</div>
      <form data-form="hg" class="dgform"><input class="field" maxlength="40" autocomplete="off" autocapitalize="characters" placeholder="Know it? Type the whole thing" enterkeyhint="send"><div class="row"><button class="btn pink">Solve it</button></div></form></div>`,
  );
}

// Hangman: the game itself
function act(a, b) {
  if (a !== 'hg') return;
  L.g('letter', { v: b.dataset.c });
  L.buzz?.(15);
}
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form=hg]');
  if (!f) return;
  e.preventDefault();
  const i = f.querySelector('input');
  if (i.value.trim()) {
    L.g('solve', { v: i.value.trim() });
    i.value = '';
    L.buzz?.(15);
  }
});
L.game('tvhang', { title: 'Hangman', hideHost: true, noBubble: true, noLeadBan: true, tv, ph, act });

addStyles(`
/* Hangman: how the page for one phone looks */
html.hgxon #tvwrap,
html.hgxon #gm,
html.hgxon #bighint {
  visibility: hidden !important;
}
#hgx {
  position: fixed;
  inset: 0;
  z-index: 45;
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  -webkit-user-select: none;
  user-select: none;
  font-family: 'Lavi Display', Fredoka, system-ui, sans-serif;
  color: #2a2d3a;
  background:
    radial-gradient(60% 26% at 22% 20%, rgba(255, 255, 255, 0.1), transparent 70%),
    radial-gradient(50% 22% at 80% 36%, rgba(255, 255, 255, 0.08), transparent 70%), linear-gradient(#34695a, #28503f);
}
#hgx * {
  box-sizing: border-box;
}
.gxhud {
  flex: none;
  margin: calc(9px + env(safe-area-inset-top, 0px)) 10px 0 62px;
  display: flex;
  gap: 6px;
  position: relative;
  z-index: 4;
}
.gxc {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 46px;
  padding: 0 6px 0 5px;
  border-radius: 16px;
  background: #fff;
  box-shadow:
    inset 0 0 0 2px #e3e6f0,
    0 3px 8px rgba(20, 50, 110, 0.2);
}
.gxc.t {
  box-shadow:
    inset 0 0 0 3px var(--pc),
    0 3px 10px rgba(20, 50, 110, 0.28);
}
:root .gxc .av {
  width: 34px !important;
  height: 34px !important;
  flex: none;
  border-radius: 50%;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 0 0 2px var(--pc);
  border: 0 !important;
  display: grid;
}
:root .gxc .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
}
.gxc > div {
  flex: 1;
  min-width: 0;
}
.gxc b {
  display: block;
  font-weight: 600;
  font-size: 15px;
  line-height: 1.1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.gxc span {
  display: block;
  overflow: hidden;
  font-size: 12px;
  line-height: 1.2;
  color: #5e6273;
  white-space: nowrap;
}
.gxc i {
  font-style: normal;
  font-weight: 600;
  font-size: 19px;
  line-height: 32px;
  min-width: 32px;
  padding: 0 5px;
  text-align: center;
  border-radius: 10px;
  background: var(--pc);
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
  flex: none;
}
.gxhud.m .gxc {
  flex-direction: column;
  height: auto;
  padding: 5px 2px 4px;
  gap: 2px;
}
.gxhud.m .gxc > div,
.gxhud.m .gxc .av {
  flex: none;
  max-width: 100%;
}
.gxhud.m .gxc span {
  display: none;
}
.gxhud.m .gxc b {
  font-size: 12px;
  padding: 0 2px;
}
.gxhud.m .gxc i {
  font-size: 15px;
  line-height: 20px;
  border-radius: 7px;
}
@media (max-width: 350px) {
  .gxhud:not(.m) .gxc .av {
    display: none !important;
  }
  .gxhud:not(.m) .gxc {
    padding-left: 9px;
  }
}
.gxsky {
  flex: 1 1 0;
  min-height: 0;
  position: relative;
}
.gxhill {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 14px;
  background: linear-gradient(#dda468, #b97b43);
  box-shadow:
    0 -1px 0 #8a5a33,
    inset 0 2px 0 rgba(255, 255, 255, 0.35);
}
.gxhill::before {
  content: '';
  position: absolute;
  left: 40%;
  top: -5px;
  width: 26px;
  height: 7px;
  border-radius: 3px;
  background: #fff;
  box-shadow: 34px 0 0 #ffb3d3;
}
.gxfig {
  position: absolute;
  bottom: 5px;
  height: max(min(36%, 230px), min(96px, 60%));
  aspect-ratio: 0.8;
  z-index: 2;
  pointer-events: none;
}
.gxfig.a {
  left: 1%;
}
.gxfig.b {
  right: 1%;
}
.gxfig::before {
  content: '';
  position: absolute;
  left: 18%;
  right: 18%;
  bottom: 0;
  height: 7%;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.25);
}
.gxfig .fig {
  position: absolute;
  inset: 0;
  width: 100% !important;
  height: 100% !important;
  margin: 0 !important;
  display: grid;
  place-items: center;
}
.gxfig .fig img,
.gxfig .fig svg,
.gxfig .fig canvas {
  width: 100% !important;
  height: 100% !important;
  object-fit: contain;
  object-position: 50% 100%;
  max-width: none !important;
}
.gxfig.jump {
  animation: gxj 0.36s ease-in-out 6 alternate;
}
@keyframes gxj {
  to {
    transform: translateY(-12%);
  }
}
.gxbal {
  position: absolute;
  left: 0;
  right: 0;
  top: 8px;
  bottom: 12px;
  z-index: 1;
}
.gxbal > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.gxw {
  flex: none;
  position: relative;
  z-index: 3;
  padding: 6px 10px 0;
  text-align: center;
}
#hgx .gxw::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -1px;
  height: 120vh;
  z-index: -1;
  background: linear-gradient(#8a5a33 0 3px, #234739 3px, #1d3b30 60%);
}
.gxcat {
  display: inline-block;
  background: #f2559a;
  color: #fff;
  font-weight: 600;
  font-size: 17px;
  line-height: 1;
  padding: 7px 16px;
  border-radius: 99px;
  box-shadow: 0 3px 0 #c2337a;
}
.gxb {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 7px calc(var(--t) * 0.5);
  margin: 9px 0 8px;
}
.gxb div {
  display: flex;
  gap: 4px;
}
.gxb i {
  font-style: normal;
  width: var(--t);
  height: calc(var(--t) * 1.2);
  border-radius: calc(var(--t) * 0.2);
  display: grid;
  place-items: center;
  font-weight: 600;
  font-size: calc(var(--t) * 0.82);
  line-height: 1;
  background: #fff;
  box-shadow:
    0 3px 0 rgba(0, 0, 0, 0.4),
    0 6px 10px rgba(0, 0, 0, 0.25);
}
.gxb i.gh {
  background: linear-gradient(#f4f9ff, #d3e4fb);
}
.gxb i.x {
  background: #ffe0ea;
  color: #b3174f;
}
.gxb i.gn {
  animation: gxn 0.5s cubic-bezier(0.2, 1.5, 0.4, 1) both;
  animation-delay: calc(var(--i) * 70ms);
}
@keyframes gxn {
  0% {
    transform: rotateX(90deg);
  }
  100% {
    transform: none;
  }
}
.gxm {
  display: inline-block;
  max-width: 100%;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.2;
  padding: 7px 18px;
  border-radius: 99px;
  background: #2a2d3a;
  color: #fff;
}
.gxm.me {
  background: #fff;
  box-shadow: 0 3px 8px rgba(20, 50, 110, 0.18);
  color: #2a2d3a;
}
.gxm.good {
  background: #d9f7dc;
  color: #155a2a;
}
.gxm.bad {
  background: #ffe0ea;
  color: #a3154a;
}
.gxk {
  flex: none;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 7px 6px;
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 10px 10px calc(14px + env(safe-area-inset-bottom, 0px));
  position: relative;
  z-index: 3;
}
.gxk button {
  height: clamp(44px, 6.4vh, 70px);
  border: 0;
  border-radius: 13px;
  background: #fff;
  color: #2a2d3a;
  font:
    600 clamp(20px, 2.7vh, 30px)/1 'Lavi Display',
    Fredoka,
    sans-serif;
  box-shadow:
    0 3px 0 rgba(0, 0, 0, 0.4),
    0 5px 10px rgba(0, 0, 0, 0.2);
  padding: 0;
  touch-action: manipulation;
}
.gxk button:active {
  transform: translateY(3px);
  box-shadow: none;
}
.gxk button.y {
  background: #ffc1da;
  color: #8e1650;
  box-shadow: none;
}
.gxk button.n {
  background: #36584c;
  color: #bfd6cc;
  box-shadow: none;
  text-decoration: line-through;
}
.gxk.w button:not(.y):not(.n) {
  background: #ddefe2;
  color: #4b6a57;
  box-shadow: none;
}
.gxk.w button.s {
  background: #c9849f !important;
  color: #fff !important;
}
.gxk button.s {
  grid-column: span 2;
  background: linear-gradient(#f2559a, #d93c84);
  color: #fff;
  font-size: clamp(17px, 2.2vh, 24px);
  box-shadow: 0 3px 0 #a82a66;
}
.gxsol {
  position: absolute;
  left: 10px;
  right: 10px;
  top: calc(62px + env(safe-area-inset-top, 0px));
  z-index: 9;
  max-width: 520px;
  margin: 0 auto;
  background: #fff;
  border-radius: 22px;
  padding: 14px;
  box-shadow: 0 14px 40px rgba(20, 30, 80, 0.4);
  display: none;
}
.gxsol.on {
  display: block;
  animation: gxn 0.25s ease-out;
}
.gxsol b {
  display: block;
  font-weight: 600;
  font-size: 19px;
  margin: 0 0 2px;
}
.gxsol small {
  display: block;
  font-size: 14px;
  color: #5e6273;
  margin-bottom: 9px;
}
.gxsol input {
  width: 100%;
  height: 50px;
  border-radius: 14px;
  border: 2.5px solid #2a2d3a;
  background: #fff;
  color: #2a2d3a;
  font:
    600 20px 'Lavi Display',
    Fredoka,
    sans-serif;
  padding: 0 14px;
  text-transform: uppercase;
  -webkit-user-select: text;
  user-select: text;
}
.gxsol div {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
.gxsol button {
  flex: 1;
  height: 48px;
  border: 0;
  border-radius: 99px;
  font:
    600 18px 'Lavi Display',
    Fredoka,
    sans-serif;
  background: #eef0f6;
  color: #2a2d3a;
}
.gxsol button[type='submit'] {
  background: linear-gradient(#f2559a, #d93c84);
  color: #fff;
}
.gxcf {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  overflow: hidden;
}
.gxcf i {
  position: absolute;
  top: -16px;
  width: 9px;
  height: 14px;
  border-radius: 2px;
  animation: gxc 2.4s linear both;
}
@keyframes gxc {
  to {
    transform: translate(var(--dx), 110vh) rotate(900deg);
  }
}
@media (min-width: 600px) {
  .gxm,
  .gxcat {
    font-size: 23px;
  }
  .gxc {
    height: 56px;
  }
  .gxc b {
    font-size: 19px;
  }
  .gxc span {
    font-size: 15px;
  }
  .gxk {
    gap: 10px;
  }
}
@media (prefers-reduced-motion: reduce) {
  #hgx * {
    animation: none !important;
    transition: none !important;
  }
  .gxp,
  .gxpt {
    display: none;
  }
}
`);
})();
