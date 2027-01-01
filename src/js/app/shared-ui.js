/* shared ui bits */
/* hosted copy: one tap texts the other player that it's their turn */
function nudgeButton() {
  if (!window.firebaseTools || practice) return '';
  const game = cur();
  if (!game || game.status !== 'active' || !me) return '';
  let mine = false;
  attempt(() => (mine = !!G[game.type].myMove(game)));
  if (mine) return '<span class="nudge nudge-slot" aria-hidden="true"></span>';
  return `<button class="nudge" data-act="nudge" aria-label="Text ${esc(nameOf(other(me)))} it's their turn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 20 17H10l-4.5 3.5V17H4a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 4 5.5z" fill="currentColor"/></svg></button>`;
}
/* the page while the other person has not played yet: a text to them, or on to another game */
function waitingFoot(game) {
  if (game.bot || !nudgeButton().includes('data-act="nudge"')) return '';
  return `<div class="tfoot"><button class="btn" data-act="nudge">Text ${esc(nameOf(other(me)))}</button><button class="btn ghost" data-act="home">Back to games</button></div>`;
}
function nudgeSend() {
  const g = cur();
  if (!g) return;
  const o = nameOf(other(me)),
    u = location.origin + location.pathname;
  const msg = `${o}, your turn in ${G[g.type].title} 🎲 ${u}`;
  location.href = 'sms:&body=' + encodeURIComponent(msg);
}
const head = t =>
  `<div class="bar gbar"><button class="back" data-act="home">←${(n => (n ? `<i class="bdg" aria-label="${n} new">${n}</i>` : ''))(homeBadge())}</button><h1>${t}</h1>${(() => {
    const g = cur();
    return g && hereIn(g.id)
      ? `<span class="herepill" title="${esc(nameOf(other(me)))} has this game open"><i></i><b>here</b></span>`
      : '';
  })()}${rulesButton()}${nudgeButton()}${me ? `<button class="pill me-${me}${practice ? ' swap' : ''}" data-act="switch" ${practice ? 'aria-label="Switch player"' : ''}>${practice ? '⇄ ' : ''}<span class="chmini">${CH.mini(me)}</span><span class="pnm">${nameHtml(me)}</span></button>` : ''}</div>`;
const banner = (cls, html) => `<div class="banner ${cls}">${html}</div>`;
function winBanner(game, extra = '') {
  if (game.winner === 'tie') return banner('wait', 'It’s a tie!' + extra);
  return banner(game.winner, `${nameHtml(game.winner)} won!${extra}`);
}
const doneRow = (game, label = 'Play again') =>
  `<div class="row"><button class="btn" data-act="${game.type}-again">${label}</button><button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`;
const optChips = (k, f, list, val, num) =>
  `<div class="opts">${list.map(([v, l]) => `<button class="opt" data-act="opt" data-k="${k}" data-f="${f}" data-v="${v}" ${num ? 'data-num="1"' : ''} aria-pressed="${String(val) === String(v)}">${l}</button>`).join('')}</div>`;
/* How to play: one short card per game, opened from the ? in the game bar (or the game menu) */
const RULES = {
  rps: [
    'First to 3 wins',
    'Pick rock, paper or scissors. They can’t see your pick.',
    'When you’ve both picked, your characters throw.',
    'Rock beats scissors, scissors beats paper, paper beats rock.',
  ],
  hockey: [
    'First to 7 goals',
    'A live game: open it together.',
    'Drag to move your mallet on your half.',
    'Smash the puck into their goal. Hit it moving for a harder shot.',
  ],
  xword: [
    'Solve it together',
    'Tap a square to pick a word, tap again to switch across or down.',
    'Type letters with the keyboard. Your letters show in your color.',
    'Tap CHECK to see any wrong letters in red.',
    'It finishes itself when every square is right.',
  ],
  uttt: [
    'Win three little boards in a row',
    'Each little board is its own tic tac toe.',
    'The square you pick sends them to that same board (top right square, top right board).',
    'Play in the glowing board. If it is finished, play anywhere.',
    'Win three little boards in a line to win the game.',
  ],
  bingo: [
    'Shout BINGO first',
    'You each get your own card.',
    'On your turn, call two balls. Called numbers on your card glow.',
    'Tap your called numbers to mark them. Auto-mark can do it for you.',
    'When you finish the pattern, tap BINGO! The mini card shows how close they are.',
  ],
  pong: [
    'First to 7 points',
    'A live game: open it together.',
    'Drag anywhere to slide your paddle.',
    'Hit near the edge of the paddle to angle the ball. It speeds up every hit.',
    'Miss it and they score. The player who lost the point serves.',
  ],
  dg: [
    'Keep the streak going',
    'Pick a word (easy, medium or hard) or type your own, then draw it.',
    'They watch your drawing play back and spell the word from letter tiles.',
    'Get it right and you both earn coins and the streak grows. Then they draw back.',
    'Give up and the streak resets.',
  ],
  ttt: [
    'Get three in a row',
    'Tap an empty square to place your mark.',
    'Three across, down or diagonal wins.',
    'Best of 5: first to 3 games takes the match.',
  ],
  c4: ['Line up four', 'Tap a column to drop your disc.', 'Four in a row across, down or diagonal wins.'],
  dots: [
    'Claim the most boxes',
    'Tap between two dots to draw a line.',
    'Close the fourth side of a box to claim it and go again.',
    'Try not to draw the third side of a box.',
  ],
  hang: [
    'Guess their word',
    'One of you picks a word or phrase, the other guesses letters.',
    'Six wrong letters and the guesser loses.',
    'Spaces, hyphens and apostrophes are shown for you.',
  ],
  wordle: [
    'Solve their word first',
    'You each pick a secret 5-letter word for the other.',
    'Green: right letter, right spot. Yellow: in the word, wrong spot.',
    'Fewest guesses wins.',
  ],
  ws: [
    'Find the most words',
    'Drag across a word to circle it, any direction your level allows.',
    'Race: same grid, live, most words wins.',
    'Speed: your own copy, any time, fastest wins.',
  ],
  pool: [
    'Sink your group, then the 8',
    'Drag anywhere to aim the cue. Pull the power bar to shoot.',
    'First ball you sink picks solids or stripes.',
    'Sink the 8 last. Sinking it early loses.',
  ],
  golf: [
    'Fewest strokes wins',
    'Pull back from the ball and let go to putt.',
    'Farther back is a harder shot.',
    'Play each hole until the ball drops.',
  ],
  bowl: [
    'Knock down the most pins',
    'Line up with the arrows, then hold and swipe up to roll.',
    'Bend the end of your swipe to curve the ball.',
    'All ten with one ball is a strike, with two a spare. Both earn bonus points from your next balls.',
  ],
  hoops: [
    'Make the most baskets',
    'Swipe the ball up at the hoop.',
    '45 seconds a round, two rounds each.',
    'Every basket is 1 point.',
  ],
  tower: [
    'Don’t topple it',
    'On your turn, drag one block out of the tower.',
    'Swipe up to see the higher layers.',
    'If the tower falls on your pull, you lose.',
  ],
  fish: [
    'Collect sets of four',
    'Tap a card to ask them for that rank.',
    'They hand them over, or you Go Fish from the pond.',
    'Four of a kind is a book. Most books wins.',
  ],
  cup: [
    'Sink all their cups',
    'Swipe the ball up toward the cups.',
    'Two throws a turn. Sink both and you get the balls back.',
    'At 6 and 3 cups left, the cups re-rack into a smaller triangle.',
    'Sink their last cup and they get a redemption: they keep throwing until they miss. If they clear your cups too, it goes to overtime with 3 cups each.',
    'Clear every cup first to win.',
  ],
  archery: [
    'Most points wins',
    'Hold the button until your bow is fully drawn. Slide your finger to aim, then let go to shoot.',
    'Aim a little into the wind. It gets stronger each round.',
    '3 rounds of 3 arrows, a little farther back each time. The gold middle is 10.',
  ],
  bb: [
    'Three hits knock a kid down',
    'Tap one of your kids to pick them. Tap the snow to walk there.',
    'Press and hold, slide your finger to where the snowball should land, then let go.',
    'On my own: knock down every kid to reach the next level. Live: first to win 2 rounds.',
  ],
  ice: [
    'Don’t drop the penguin',
    'Tap one ice block a turn to knock it out.',
    'Blocks only hold while they touch the frame or each other.',
    'Whoever drops the penguin loses.',
  ],
  surgeon: [
    'Earn the most money',
    'Drag the glowing piece out to the green dot.',
    'Touch the metal edge and it buzzes, turn over.',
    'Each piece pays its doctor card.',
  ],
  race: [
    'Get all four pawns home',
    'Tap the deck to draw a card, then tap a pawn to move it.',
    'A 1, 2 or 3 gets a pawn out of Start. Stuck in Start? Your next draw is likely to be one.',
    'Land on them to bump them back to Start. A Sorry! card does it straight from your Start.',
    '2 draws again, 4 goes back, 7 can split, 10 can go back 1, 11 can swap.',
    'Slides on your color don’t move you; theirs zoom you ahead.',
  ],
  mtrain: [
    'Empty your hand first',
    'Tap a tile, then tap the train to put it on: yours, the shared Mexican train, or theirs when its marker is up. You can drag it there too.',
    'Can’t play? Pick up one. Still can’t? Your train marker goes up and the other player can play on your train until you play on it again.',
    'Play a double and it must be covered next.',
    'Lowest total after all rounds wins. Drag tiles in your hand to plan your train: tiles that link up from your train get numbered.',
  ],
  life: [
    'Retire with the most money',
    'Tap the spinner and drive. Red spaces stop you.',
    'Pay Days pay your salary. Orange spaces cost money.',
    'Collect Life tiles. Most money at the end wins.',
  ],
  lifeSchool: [
    'Win the House Cup',
    'Answer the hat to find your house, then pick a wand with a lucky number.',
    'Tap the spinner and fly. Red spaces stop you to pick classes, a pet or a club.',
    'Classes and pets give house points at every feast. Dark spaces are mischief.',
    'Spell cards stay secret until the end. 10 gold is 1 point. The most points win the cup.',
  ],
  slides: [
    'Reach 100 first',
    'Tap or swipe the spinner to move.',
    'Land on a ladder bottom to climb up.',
    'Land on a slide top and down you go.',
    'You need the exact number to land on 100.',
  ],
  who: [
    'Find their mystery person',
    'Ask one yes or no question a turn, in chat or out loud.',
    'Tap the faces that don’t match to flip them down.',
    'Tap Guess when you know. A wrong guess loses.',
  ],
};
const OWN_HELP_GAMES = new Set(['clue', 'trail', 'battle']);
const NO_SHEET_GAMES = new Set([
  'paintrush',
  'pinball',
  'diner',
  'salon',
  'dance',
  'rock',
  'derby',
  'qb',
  'soccer',
  'kart',
  'tennis',
  'boxing',
  'tanks',
  'knock',
  'cornhole',
  'paint',
  'gin',
  'simon',
  'mancala',
  'stack',
  'snake',
  'hopper',
  'roadhop',
  'piano',
  'flick',
  'skee',
  'tilt',
  'rps',
  'bubble',
  'xword',
  'uttt',
  'dg',
  'ttt',
  'c4',
  'fish',
  'ice',
  'tower',
  'surgeon',
  'bowl',
  'archery',
  'race',
  'trail',
  'who',
]);
const AUTO_RULES_GAMES = new Set(['race', 'mtrain', 'who', 'bb', 'uttt', 'pong', 'dg', 'hockey', 'xword']);
/* head-to-head record for one game type, from every finished game (cleared ones too) */
function headToHead(k) {
  const r = { p1: 0, p2: 0 };
  for (const game of games) {
    if (game.type === k && game.status === 'done' && (game.winner === 'p1' || game.winner === 'p2')) r[game.winner]++;
  }
  return r;
}
const NO_RESIGN_GAMES = new Set(['bb', 'pong']);
if (Saved.get('gn-hc') === '1') document.documentElement.classList.add('hc');
document.addEventListener(
  'pointerdown',
  event => {
    ui.lastPt = { x: event.clientX, y: event.clientY };
  },
  true,
);
function animationSpeed() {
  return Saved.get('gn-fast') === '1' ? 2.2 : 1;
}
/* a tiny live picture of the board for the game list (falls back to the game's icon) */
function miniBoard(game) {
  try {
    const colors = { p1: PLAYER_COLORS.p1, p2: PLAYER_COLORS.p2 },
      wrap = (bg, inner) =>
        `<svg class="ico mini" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="${bg}"/>${inner}</svg>`;
    if (game.type === 'ttt' && game.b) {
      const own = c => (c === 'X' ? game.x : other(game.x));
      let h = '<path d="M15 7v24M23 7v24M7 15h24M7 23h24" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>';
      [...game.b].forEach((c, i) => {
        if (c === '.') return;
        const x = 11 + (i % 3) * 8,
          y = 11 + Math.floor(i / 3) * 8,
          col = colors[own(c)];
        h +=
          c === 'X'
            ? `<path d="M${x - 2.4} ${y - 2.4}l4.8 4.8M${x + 2.4} ${y - 2.4}l-4.8 4.8" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`
            : `<circle cx="${x}" cy="${y}" r="2.6" fill="none" stroke="${col}" stroke-width="1.6"/>`;
      });
      return wrap('#1F5F78', h);
    }
    if (game.type === 'c4' && game.board) {
      let h = '';
      [...game.board].forEach((c, i) => {
        const x = 7.6 + (i % 7) * 3.8,
          y = 9 + Math.floor(i / 7) * 3.9;
        h += `<circle cx="${x}" cy="${y}" r="1.55" fill="${c === '1' ? colors.p1 : c === '2' ? colors.p2 : 'rgba(255,255,255,.16)'}"/>`;
      });
      return wrap('#1B2552', h);
    }
    if (game.type === 'uttt' && game.W) {
      let h = '';
      for (let k = 0; k < 9; k++) {
        const x = 5 + (k % 3) * 9.6,
          y = 5 + Math.floor(k / 3) * 9.6,
          w = game.W[k];
        h += `<rect x="${x}" y="${y}" width="8.4" height="8.4" rx="1.8" fill="${w === 'X' ? colors[game.x] : w === 'O' ? colors[other(game.x)] : 'rgba(255,255,255,.18)'}"/>`;
        if (w === '.')
          for (let c = 0; c < 9; c++) {
            const ch = game.b[k * 9 + c];
            if (ch !== '.')
              h += `<rect x="${x + 0.6 + (c % 3) * 2.6}" y="${y + 0.6 + Math.floor(c / 3) * 2.6}" width="2" height="2" rx=".5" fill="${colors[ch === 'X' ? game.x : other(game.x)]}"/>`;
          }
      }
      return wrap('#3B4CB8', h);
    }
    if (game.type === 'dots' && game.n) {
      const n = game.n,
        cs = 24 / n;
      let h = '';
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++) {
          const box = (game.boxes || {})[r + '-' + c];
          h += `<rect x="${7 + c * cs + 0.5}" y="${7 + r * cs + 0.5}" width="${cs - 1}" height="${cs - 1}" rx="1" fill="${box ? colors[box] : 'rgba(255,255,255,.12)'}"/>`;
        }
      return wrap('#2A2F42', h);
    }
    if (game.type === 'bingo' && game.cards) {
      const card = game.cards[me],
        cl = new Set(game.balls || []),
        dd = game['d' + me] || '';
      let h = '';
      for (let i = 0; i < 25; i++) {
        const on = i === 12 || (dd[i] === '1' && cl.has(card[i]));
        h += `<rect x="${6.5 + (i % 5) * 5.2}" y="${6.5 + Math.floor(i / 5) * 5.2}" width="4.4" height="4.4" rx="1" fill="${on ? '#FF4F8B' : 'rgba(255,255,255,.85)'}"/>`;
      }
      return wrap('#7B3FE4', h);
    }
    if (game.type === 'mancala' && game.b) {
      let h = '';
      const bs = me === 'p1' ? 0 : 7,
        os = me === 'p1' ? 7 : 0;
      h += `<rect x="7" y="4" width="24" height="5" rx="2.5" fill="#6F4325"/><rect x="7" y="29" width="24" height="5" rx="2.5" fill="#6F4325"/><text x="19" y="8.3" font-size="4" font-weight="900" text-anchor="middle" fill="#fff">${game.b[os + 6]}</text><text x="19" y="33.3" font-size="4" font-weight="900" text-anchor="middle" fill="#FFD60A">${game.b[bs + 6]}</text>`;
      for (let r = 0; r < 6; r++) {
        const L = game.b[os + 5 - r],
          R = game.b[bs + r],
          y = 11.5 + r * 3.2;
        h += `<circle cx="14" cy="${y}" r="1.45" fill="#6F4325"/><circle cx="24" cy="${y}" r="1.45" fill="${R ? '#FFD60A' : '#6F4325'}"/>`;
        if (L) h += `<circle cx="14" cy="${y}" r=".7" fill="#fff"/>`;
      }
      return wrap('#9C6644', h);
    }
    if (game.type === 'memory' && game.cards) {
      const got = game.got || {};
      let h = '';
      game.cards.forEach((card, i) => {
        h += `<rect x="${7.5 + (i % 4) * 6}" y="${4.5 + Math.floor(i / 4) * 6}" width="5" height="5" rx="1" fill="${got[i] ? colors[got[i]] : '#2B2D42'}"/>`;
      });
      return wrap('#FF7AA8', h);
    }
  } catch (error) {
    report(error);
  }
  return '';
}
/* an arcade game carries its own rules, the others are in the list above */
const rulesOf = k => {
  const game = k === 'life' && cur(),
    rules = (ARC[k] && ARC[k].rules) || RULES[game && game.theme === 'wizard' ? 'lifeSchool' : k],
    keys = window.arcadeKeys?.[k];
  return rules && keys ? [rules[0], `Keyboard: ${keys}.`, ...rules.slice(1)] : rules;
};
function rulesHtml(k) {
  const rules = rulesOf(k);
  if (!rules) return '';
  const title = (G[k] && G[k].title) || '';
  const game = cur(),
    rec = headToHead(k),
    canRes = game && game.type === k && game.status === 'active' && !NO_RESIGN_GAMES.has(k) && !practice;
  return `<div class="rules"><p class="rk">How to play ${esc(title)}</p><h2>${esc(rules[0])}</h2><ol>${rules
    .slice(1)
    .concat(HAS_KEYS && window.BoardKeys.has(k) ? 'On a keyboard: arrow keys to choose, Enter to play' : [])
    .map(rule => `<li>${esc(rule)}</li>`)
    .join(
      '',
    )}</ol>${rec.p1 + rec.p2 ? `<p class="rrec">All-time: <b class="p1">${esc(nameOf('p1'))} ${rec.p1}</b> · <b class="p2">${esc(nameOf('p2'))} ${rec.p2}</b></p>` : ''}<button class="btn" data-act="close">Got it</button>${canRes ? '<button class="link rres" data-act="resign">Resign this game</button>' : ''}</div>`;
}
function rulesButton() {
  const g = cur();
  if (g && g.type === 'trail') return `<button class="hq" data-act="trail-help" aria-label="How to play">?</button>`;
  return g && rulesOf(g.type) && !OWN_HELP_GAMES.has(g.type)
    ? `<button class="hq" data-act="rules" aria-label="How to play">?</button>`
    : '';
}
function rulesAuto(game) {
  try {
    if (!game || !AUTO_RULES_GAMES.has(game.type) || ui.modal || practice) return;
    if (game.by === me && !NO_SHEET_GAMES.has(game.type) && Date.now() - (game.createdAt || 0) < 60000) {
      Saved.set('gn-rules-' + game.type, '1');
      return;
    }
    const k = 'gn-rules-' + game.type;
    if (Saved.get(k)) return;
    Saved.set(k, '1');
    setTimeout(() => {
      if (!ui.modal && cur() && cur().type === game.type) openModal('rules-' + game.type);
    }, 500);
  } catch (error) {
    report(error);
  }
}
