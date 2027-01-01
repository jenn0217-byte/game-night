/* SLIDES & LADDERS */
const LADDER_JUMP = {
  1: 38,
  4: 14,
  9: 31,
  21: 42,
  28: 84,
  36: 44,
  51: 67,
  71: 91,
  80: 100,
  16: 6,
  47: 26,
  49: 11,
  56: 53,
  62: 19,
  64: 60,
  87: 24,
  93: 73,
  95: 75,
  98: 78,
};
/*
 * layouts: 1 = classic (all saved games), 2 = tidy board with no crossing pieces (new games default).
 * g.quick: spins count double and reaching 100 wins
 */
const QUICK_SPINS = [2, 3, 5, 8, 11, 12]; // quick spinner, odd and even
const LADDER_LAYOUTS = {
  1: LADDER_JUMP,
  2: {
    11: 30,
    15: 35,
    21: 39,
    32: 50,
    56: 66,
    63: 83,
    71: 89,
    80: 62,
    13: 28,
    18: 4,
    27: 7,
    37: 24,
    38: 23,
    69: 53,
    77: 64,
    86: 75,
    93: 67,
  },
};
const ladderJumps = game => LADDER_LAYOUTS[(game && game.lay) || 1] || LADDER_JUMP;
const ladderPosition = land => {
  const i = land - 1,
    row = Math.floor(i / 10),
    col = row % 2 ? 9 - (i % 10) : i % 10;
  return [16 + col * 32, 304 - row * 32];
};
G.slides = {
  title: 'Chutes and Ladders',
  blurb: 'Spin, climb ladders, slide down. Land exactly on 100.',
  modal() {
    const slides = ui.opt.slides || (ui.opt.slides = { lay: '2', len: 'full' });
    return `<h2>New Chutes and Ladders</h2><p class="sub">Spin and move. Land at the bottom of a ladder to climb, or the top of a slide to go down. You go first.</p>
    <div class="field"><span class="lbl">Board</span>${optChips(
      'slides',
      'lay',
      [
        ['2', 'Easy to read'],
        ['1', 'Classic'],
      ],
      slides.lay,
    )}</div>
    <div class="field"><span class="lbl">Length</span>${optChips(
      'slides',
      'len',
      [
        ['full', 'Full game'],
        ['quick', 'Quick game'],
      ],
      slides.len,
    )}<p class="sub" style="margin:6px 0 0">${slides.len === 'quick' ? 'Quick: the spinner has bigger numbers (2 to 12) and reaching 100 wins. About 15 spins each.' : 'Full: land exactly on 100 to win. About 30 spins each.'}</p></div>${startRow('slides')}`;
  },
  async start() {
    const slides = ui.opt.slides || { lay: '2', len: 'full' };
    const x = { pos: { p1: 0, p2: 0 }, turn: me, spin: null, msg: '' };
    if (slides.lay === '2') x.lay = 2;
    if (slides.len === 'quick') x.quick = 1;
    await create(base('slides', x));
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => {
    const move = game.mv,
      opponent = other(me);
    if (game.status === 'active' && game.turn === me && move && move.by === opponent) {
      return move.to > move.land
        ? `${nameOf(opponent)} climbed to ${move.to} · you’re on ${game.pos[me] || 'start'}`
        : move.to < move.land
          ? `${nameOf(opponent)} slid to ${move.to} · you’re on ${game.pos[me] || 'start'}`
          : `${nameOf(opponent)} is on ${move.to} · you’re on ${game.pos[me] || 'start'}`;
    }
    return `You’re on ${game.pos[me] || 'start'}`;
  },
  view(game) {
    const can = game.status === 'active' && game.turn === me,
      opp = other(me),
      move = game.mv;
    const A = ladderBoardArt((game && game.lay) || 1);
    const board = `<div class="slbw"><div class="slcam"><svg class="slb" viewBox="0 0 320 352" role="img" aria-label="Slides and Ladders board">${A}</svg><div class="slpawns">${P.map(p => `<div class="slpw ${p}${game.status === 'active' && game.turn === p ? ' turn' : ''}" id="slpw-${p}"><i>${ava(p)}</i></div>`).join('')}</div></div></div>`;
    const theirs =
      move && move.by === opp && can
        ? move.to > move.land
          ? `${nameHtml(opp)} climbed to ${move.to} · your turn`
          : move.to < move.land
            ? `${nameHtml(opp)} slid to ${move.to} · your turn`
            : move.land === move.from
              ? `${nameHtml(opp)} spun ${game.quick ? QUICK_SPINS[move.s - 1] : move.s} · your turn`
              : `${nameHtml(opp)} moved to ${move.to} · your turn`
        : null;
    const pill =
      game.status === 'done'
        ? game.winner === me
          ? 'You won!'
          : `${nameHtml(game.winner)} won!`
        : can
          ? theirs || 'Your turn: tap the spinner'
          : `Waiting for ${nameHtml(opp)}`;
    const top = `<div class="gp-top">${playerBadge(me, 'You', game.pos[me] ? 'Square ' + game.pos[me] : 'Start', can)}<div class="gp-pill${game.status === 'done' ? (ladderSpinToShow(game) ? '' : game.winner === me ? ' won' : ' lost') : can ? ' go' : ''}">${pill}</div>${playerBadge(opp, nameHtml(opp), game.pos[opp] ? 'Square ' + game.pos[opp] : 'Start', game.status === 'active' && game.turn === opp)}</div>`;
    const wedges = LADDER_WHEEL_COLORS.map((c, k) => {
      const a0 = k * 60 - 90,
        a1 = a0 + 60,
        Pt = (a, r) => [50 + r * Math.cos((a * Math.PI) / 180), 50 + r * Math.sin((a * Math.PI) / 180)],
        [x0, y0] = Pt(a0, 46),
        [x1, y1] = Pt(a1, 46),
        [tx, ty] = Pt(a0 + 30, 36);
      return `<path d="M50 50L${x0.toFixed(2)} ${y0.toFixed(2)}A46 46 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z" fill="${c}"/><text x="${tx.toFixed(1)}" y="${(ty + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="Fredoka,Arial,sans-serif">${game.quick ? QUICK_SPINS[k] : k + 1}</text>`;
    }).join('');
    const spinner = `<button class="slspin${can ? '' : ' idle'}" ${can ? 'data-act="slides-spin" aria-label="Spin"' : 'disabled aria-label="Spinner"'}><svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="slspg" cx=".5" cy=".28" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#3A0A2A" stop-opacity=".22"/></radialGradient></defs><circle cx="50" cy="50" r="49" fill="#E45A99"/><circle cx="50" cy="50" r="48" fill="#fff"/>${wedges}<circle cx="50" cy="50" r="46" fill="url(#slspg)"/><circle cx="50" cy="50" r="46.6" fill="none" stroke="#fff" stroke-width="3.4"/><g class="slarrow" id="sl-disc" style="transform:rotate(${ladderRest(game.spin)}deg)"><path d="M50 21.5L58 40H42Z" fill="#fff" stroke="#2A2035" stroke-width="2" stroke-linejoin="round"/></g><circle cx="50" cy="50" r="16" fill="#fff" stroke="#2A2035" stroke-width="2"/><text id="sl-hub" x="50" text-anchor="middle" font-weight="700" fill="#C2337A" font-family="Fredoka,Arial,sans-serif"></text></svg></button>`;
    const bot =
      game.status === 'done' && !ladderSpinToShow(game)
        ? ladderEndButtons(game)
        : `<div class="gp-bot slbot">${spinner}</div>`;
    const cap =
      game.status === 'done'
        ? `<div class="gp-msg ${game.winner === me ? 'win' : 'lose'}" id="sl-cap">${game.winner === me ? 'You won!' : nameHtml(game.winner) + ' won!'}</div>`
        : '';
    return `${head('Chutes and Ladders')}<div class="gp gp-sl">${top}<div class="gp-mid">${board}${cap}</div>${bot}</div>`;
  },
  after(game) {
    const element = document.querySelector('#view .gp-sl');
    if (!element) return;
    fitGameHeight(element);
    fitLadderBoard();
    const id = game.id || 'x',
      key = game.spinN || 0,
      seen = lastLadderSpinSeen(game);
    const A = LADDER_MOTION[id];
    if (key > seen && game.mv && !(A && A.key === key)) {
      LADDER_MOTION[id] = {
        t0: performance.now(),
        key,
        a0: ladderRest(A ? A.spin : ui.g.slSpinPrev),
        a1: ladderRest(game.spin) + 360 * 3,
        spin: game.spin,
        mv: game.mv,
        done: false,
      };
    }
    LADDER_SEEN[id] = key;
    Saved.set('gn-sl-seen-' + id, String(key));
    const B = LADDER_MOTION[id];
    if (B && B.key === key && !B.done) runLadderMove(game, B);
    else {
      placeLadderPawns(game);
      ladderHub(game.status === 'active' && game.turn === me ? 'SPIN' : game.spin ? ladderStep(game, game.spin) : '');
      if (game.status === 'done') document.getElementById('sl-cap')?.classList.add('show');
    }
    if (game.status === 'active' && game.turn === me && !ui.g.slHinted && showOnce('gn-sl-hint')) {
      ui.g.slHinted = 1;
      element.insertAdjacentHTML('beforeend', '<div class="gp-hint">Tap the spinner to take your turn</div>');
      setTimeout(() => {
        const box = element.querySelector('.gp-hint');
        if (box) box.remove();
      }, 3000);
    }
  },
  async act(a, t, game) {
    if (a === 'slides-start' || a === 'slides-again') return this.start();
    if (a === 'slides-help') {
      openModal('rules-slides');
      return;
    }
    if (a !== 'slides-spin' || !game || game.turn !== me || game.status !== 'active') return;
    const A = LADDER_MOTION[game.id];
    if (A && !A.done) return;
    const J = ladderJumps(game),
      s = 1 + randomInt(6),
      step = game.quick ? QUICK_SPINS[s - 1] : s;
    const from = game.pos[me] || 0;
    let square = from,
      msg,
      land = from;
    const tgt = game.quick ? Math.min(100, square + step) : square + step;
    if (tgt > 100) msg = `${nameOf(me)} spun ${step}. Needs exactly ${100 - square}`;
    else {
      square = tgt;
      land = tgt;
      msg = `${nameOf(me)} spun ${step}`;
      if (J[square]) {
        const to = J[square];
        msg += to > square ? ` and climbed a ladder to ${to}!` : ` and slid down to ${to}`;
        square = to;
      }
    }
    ui.g.slSpinPrev = game.spin;
    const patch = {
      pos: { [me]: square },
      spin: s,
      msg,
      turn: other(me),
      spinN: (game.spinN || 0) + 1,
      mv: { by: me, from, s, land, to: square },
    };
    if (square === 100) {
      patch.status = 'done';
      patch.winner = me;
    }
    await upd(game, patch);
  },
};
const LADDER_WHEEL_COLORS = ['#F2437F', '#FF8C3A', '#F2B21B', '#2DB67C', '#2E86EE', '#9257DB'],
  LADDER_SEEN = {},
  LADDER_MOTION = {},
  LADDER_SPIN_MS = 1600,
  LADDER_HOP_MS = 380,
  LADDER_RIDE_MS = 2000;
const ladderStep = (game, spin) => (game.quick ? QUICK_SPINS[spin - 1] : spin);
/* the middle of the spinner: Spin on your turn, then the number it landed on */
/* the number of the last spin this phone has shown */
function lastLadderSpinSeen(game) {
  const id = game.id || 'x',
    key = game.spinN || 0;
  if (LADDER_SEEN[id] != null) return LADDER_SEEN[id];
  const kept = Saved.get('gn-sl-seen-' + id);
  if (kept == null || isNaN(+kept)) return game.mv && game.mv.by !== me && game.turn === me ? key - 1 : key;
  return +kept;
}
/* true while the last spin and its hops still have to be seen here */
function ladderSpinToShow(game) {
  const key = game.spinN || 0,
    run = LADDER_MOTION[game.id || 'x'];
  if (run && run.key === key) return !run.done;
  return !!game.mv && key > lastLadderSpinSeen(game);
}
const ladderEndButtons = game =>
  `<div class="gp-bot"><div class="gp-res"><button class="gp-btn" data-act="slides-again">Play again</button><button class="gp-x" data-act="archive" data-id="${game.id}">Clear from list</button></div></div>`;
function ladderHub(t) {
  const element = document.getElementById('sl-hub');
  if (!element) return;
  t = String(t);
  const word = t.length > 2;
  element.setAttribute('font-size', word ? 10 : 20);
  element.setAttribute('y', word ? 53.4 : 57);
  if (element.textContent !== t) element.textContent = t;
}
const ladderRest = spin => (spin ? (spin - 1) * 60 + 30 : 0);
/* pawn spot in board units (320 x 352; start strip at the bottom) */
function ladderAt(n, opponent, pos) {
  if (!n) return [opponent === 'p1' ? 22 : 48, 336];
  const [x, y] = ladderPosition(n);
  const o = pos && pos.p1 === pos.p2 && pos.p1 ? (opponent === 'p1' ? -6 : 6) : 0;
  return [x + o, y + (o ? 2 : 0)];
}
/* slide geometry: S-curve cubic from top square to bottom square, shared by the art and the ride */
function ladderSlide(land, t) {
  const [x1, y1] = ladderPosition(land),
    [x2, y2] = ladderPosition(t),
    dx = x2 - x1,
    dy = y2 - y1,
    distance = Math.hypot(dx, dy),
    nx = -dy / distance,
    ny = dx / distance,
    k = Math.min(30, distance * 0.3) * (land % 2 ? 1 : -1);
  const c1 = [x1 + dx * 0.28 + nx * k, y1 + dy * 0.28 + ny * k],
    c2 = [x1 + dx * 0.72 - nx * k, y1 + dy * 0.72 - ny * k];
  return {
    d: `M${x1} ${y1}C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${x2} ${y2}`,
    at: u => {
      const v = 1 - u;
      return [
        v * v * v * x1 + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * x2,
        v * v * v * y1 + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * y2,
      ];
    },
  };
}
function ladderCurve(land, t) {
  if (t > land) {
    const [x1, y1] = ladderPosition(land),
      [x2, y2] = ladderPosition(t);
    return u => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u];
  }
  return ladderSlide(land, t).at;
}
/* flat vector board, built once per layout */
let LADDER_ART = {}; // modelled look: pillowy squares, tube chutes, turned-wood ladders
const SLIDE_COLORS = [
  ['#FF6F9F', '#E0357F', '#8E1650'],
  ['#5AA6FF', '#2E77E6', '#173F96'],
  ['#B685F7', '#8A4FD8', '#4B2391'],
  ['#4FD6B4', '#1FA988', '#0B5F4B'],
  ['#FF9A5C', '#EE6A24', '#93380A'],
];
function ladderBoardArt(lay) {
  lay = lay || 1;
  if (LADDER_ART[lay]) return LADDER_ART[lay];
  const J = LADDER_LAYOUTS[lay] || LADDER_JUMP;
  let sq = '',
    num = '';
  const PAL = ['#FFD0DF', '#FFE9B8', '#C9E6FA', '#D2F0C6', '#FFDDBD', '#E6D6F8', '#FFF5D4', '#C6F0E7'];
  for (let n = 1; n <= 100; n++) {
    const [x, y] = ladderPosition(n),
      i = n - 1,
      row = Math.floor(i / 10),
      col = row % 2 ? 9 - (i % 10) : i % 10;
    sq += `<rect x="${x - 15.2}" y="${y - 14.6}" width="30.4" height="30.4" rx="5" fill="#B9577F" fill-opacity=".34"/><rect x="${x - 15.2}" y="${y - 15.4}" width="30.4" height="29.6" rx="5" fill="${n === 100 ? 'url(#slgold)' : PAL[(row * 3 + col * 5 + row * col) % PAL.length]}"/><rect x="${x - 15.2}" y="${y - 15.4}" width="30.4" height="29.6" rx="5" fill="url(#slsq)"/>`;
    num += `<text x="${x - 12.6}" y="${y - 6}" class="slnum">${n}</text>`;
  }
  {
    const [x, y] = ladderPosition(100);
    let st = '';
    for (let j = 0; j < 10; j++) {
      const a = -Math.PI / 2 + (j * Math.PI) / 5,
        q = j % 2 ? 3.4 : 7.6;
      st += (j ? 'L' : 'M') + (x + 2 + q * Math.cos(a)).toFixed(1) + ' ' + (y + 3 + q * Math.sin(a)).toFixed(1);
    }
    num += `<path d="${st}Z" fill="#fff" stroke="#D98A00" stroke-width="1.4" stroke-linejoin="round"/>`;
  }
  let lad = '',
    sld = '',
    k = 0;
  const oneDecimal = v => v.toFixed(1);
  for (const [f0, t] of Object.entries(J)) {
    const f = +f0;
    if (t > f) {
      let [x1, y1] = ladderPosition(f),
        [x2, y2] = ladderPosition(t);
      const dx = x2 - x1,
        dy = y2 - y1,
        distance = Math.hypot(dx, dy),
        ux = dx / distance,
        uy = dy / distance,
        nx = -uy * 5.6,
        ny = ux * 5.6;
      x1 -= ux * 7;
      y1 -= uy * 7;
      x2 += ux * 7;
      y2 += uy * 7;
      const LL = distance + 14;
      const rl = q =>
          `M${oneDecimal(x1 + nx * q)} ${oneDecimal(y1 + ny * q)}L${oneDecimal(x2 + nx * q)} ${oneDecimal(y2 + ny * q)}`,
        rails = rl(1) + rl(-1);
      let rg = '',
        nl = '';
      const kk = Math.max(3, Math.round(LL / 9.5));
      for (let j = 1; j < kk; j++) {
        const px = x1 + ((x2 - x1) * j) / kk,
          py = y1 + ((y2 - y1) * j) / kk;
        rg += `M${oneDecimal(px + nx)} ${oneDecimal(py + ny)}L${oneDecimal(px - nx)} ${oneDecimal(py - ny)}`;
        nl += `<circle cx="${oneDecimal(px + nx)}" cy="${oneDecimal(py + ny)}" r=".75"/><circle cx="${oneDecimal(px - nx)}" cy="${oneDecimal(py - ny)}" r=".75"/>`;
      }
      lad += `<g fill="none" stroke-linecap="round"><path d="${rg}" stroke="#6E3A16" stroke-width="4.2"/><path d="${rg}" stroke="#C98243" stroke-width="2.8"/><path d="${rg}" stroke="#F3C48A" stroke-width=".9" transform="translate(-.3 -.7)"/><path d="${rails}" stroke="#6E3A16" stroke-width="5.4"/><path d="${rails}" stroke="#DD9A56" stroke-width="3.9"/><path d="${rails}" stroke="#FFE0B0" stroke-width="1.1" transform="translate(-.8 -.6)"/><g fill="#7A431B" stroke="none">${nl}</g></g>`;
    } else {
      const state = ladderSlide(f, t),
        [ex, ey] = ladderPosition(t),
        [sx, sy] = ladderPosition(f),
        [c1, c2, c3] = SLIDE_COLORS[k++ % SLIDE_COLORS.length];
      const q0 = state.at(1),
        q1 = state.at(0.95),
        ang2 = (Math.atan2(q0[1] - q1[1], q0[0] - q1[0]) * 180) / Math.PI;
      let off = q => {
        let d = '';
        for (let j = 0; j <= 22; j++) {
          const u = 0.03 + (j / 22) * 0.94,
            a = state.at(u),
            b = state.at(Math.min(1, u + 0.01)),
            c = state.at(Math.max(0, u - 0.01)),
            tx = b[0] - c[0],
            ty = b[1] - c[1],
            distance = Math.hypot(tx, ty) || 1;
          d += (j ? 'L' : 'M') + oneDecimal(a[0] - (ty / distance) * q) + ' ' + oneDecimal(a[1] + (tx / distance) * q);
        }
        return d;
      };
      sld +=
        `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${state.d}" stroke="${c3}" stroke-width="16.4"/><path d="${state.d}" stroke="${c1}" stroke-width="14.4"/><path d="${state.d}" stroke="${c3}" stroke-opacity=".55" stroke-width="9.6"/><path d="${state.d}" stroke="${c2}" stroke-width="8.2" transform="translate(.4 .7)"/><path d="${state.d}" stroke="${c1}" stroke-opacity=".75" stroke-width="3.2" transform="translate(.6 1)"/><path d="${state.d}" stroke="#1B0E2A" stroke-opacity=".16" stroke-width="5" transform="translate(2.1 1.5)"/><path d="${state.d}" stroke="#fff" stroke-opacity=".3" stroke-width="1.8" transform="translate(-2 -1.6)"/><path d="${off(5.9)}" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/><path d="${off(-5.9)}" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/></g>` +
        `<g transform="translate(${ex} ${ey}) rotate(${ang2.toFixed(1)})"><path d="M-3-8.2Q10-13 11.4 0Q10 13-3 8.2Z" fill="${c3}"/><path d="M-3-7.2Q9-11.6 10.2 0Q9 11.6-3 7.2Z" fill="${c1}"/><path d="M-4-4.2Q6.4-7.4 7.2 0Q6.4 7.4-4 4.2Z" fill="${c2}"/></g>` +
        `<g transform="translate(${sx} ${sy})"><circle r="11.4" fill="${c3}"/><circle r="10.3" fill="${c1}"/><circle r="10.3" fill="url(#slring)"/><circle r="6.9" fill="${c3}"/><circle r="6.1" cy=".7" fill="#1B0E2A" fill-opacity=".62"/><path d="M-7.9-3.7A8.7 8.7 0 0 1-1.6-8.5" stroke="#fff" stroke-opacity=".9" stroke-width="1.7" fill="none" stroke-linecap="round"/></g>`;
    }
  }
  const strip = `<rect x="0" y="324" width="320" height="28" rx="10" fill="#fff" fill-opacity=".9"/><rect x="0" y="324" width="320" height="28" rx="10" fill="url(#slsq)"/><text x="80" y="341.6" class="slstart">START</text><path d="M120 338h18m-4.5-4.5l4.5 4.5-4.5 4.5" stroke="#E0357F" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  LADDER_ART[lay] =
    `<defs><linearGradient id="slsq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".3" stop-color="#fff" stop-opacity=".16"/><stop offset=".7" stop-color="#A33A6C" stop-opacity=".05"/><stop offset="1" stop-color="#A33A6C" stop-opacity=".2"/></linearGradient><linearGradient id="slgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE071"/><stop offset="1" stop-color="#FFB21A"/></linearGradient><linearGradient id="slring" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient><linearGradient id="slfr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB3D3"/><stop offset="1" stop-color="#E45A99"/></linearGradient><filter id="slsh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="2.2" dy="4.2" stdDeviation="2.2" flood-color="#5A1238" flood-opacity=".46"/></filter></defs><rect x="0" y="0" width="320" height="320" rx="6" fill="#F49BC0"/>${sq}<g filter="url(#slsh)">${lad}${sld}</g>${num}${strip}`;
  return LADDER_ART[lay];
}
/* board scale + pawn placement (pawns are HTML, moved with CSS transforms) */
function ladderBoardScale() {
  const element = document.querySelector('.gp-sl .slbw');
  return element && element.offsetWidth ? { k: element.offsetWidth / 320, ox: 0, oy: 0 } : null;
}
/* the picture moves in on a pawn while it climbs or slides (at = board units), then back out */
const LADDER_CAMERA = { z: 1, x: 160, y: 176, t: 0 };
function ladderCamera(at, now) {
  const element = document.querySelector('.gp-sl .slcam'),
    K = ladderBoardScale();
  if (!element || !K) return;
  const c = LADDER_CAMERA,
    k = 1 - Math.exp(-Math.min(100, now - c.t) / 260);
  c.t = now;
  c.z += ((at ? 1.6 : 1) - c.z) * k;
  if (at) {
    c.x += (at[0] - c.x) * k * 1.4;
    c.y += (at[1] - c.y) * k * 1.4;
  } else if (c.z < 1.004) c.z = 1;
  const edge = (v, size) => Math.max(size - size * c.z, Math.min(0, size / 2 - v * c.z)) * K.k;
  element.style.transform =
    c.z === 1
      ? ''
      : `translate(${edge(c.x, 320).toFixed(1)}px,${edge(c.y, 352).toFixed(1)}px) scale(${c.z.toFixed(4)})`;
}
/* one happy word where a ride starts */
function ladderWord(land, up) {
  const cam = document.querySelector('.gp-sl .slcam'),
    K = ladderBoardScale();
  if (!cam || !K) return;
  const [x, y] = ladderPosition(land),
    element = document.createElement('div');
  element.className = 'slword' + (up ? ' up' : '');
  element.textContent = up ? 'Up we go!' : 'Wheeee!';
  element.style.left = Math.max(62, Math.min(258, x)) * K.k + 'px';
  element.style.top = (y < 60 ? y + 38 : y - 38) * K.k + 'px';
  cam.appendChild(element);
  setTimeout(() => element.remove(), 1500);
}
function fitLadderBoard() {
  const mid = document.querySelector('.gp-sl .gp-mid'),
    element = mid && mid.querySelector('.slbw');
  if (!element) return;
  const rect = mid.getBoundingClientRect();
  const k = Math.min((rect.width - 26) / 320, (rect.height - (innerHeight > 700 ? 30 : 16)) / 352);
  element.style.width = Math.floor(320 * k) + 'px';
  element.style.height = Math.floor(352 * k) + 'px';
}
function setLadderPawn(opponent, x, y, extra) {
  const element = document.getElementById('slpw-' + opponent),
    K = ladderBoardScale();
  if (!element || !K) return;
  element.style.transform = `translate(${(K.ox + x * K.k).toFixed(1)}px,${(K.oy + y * K.k).toFixed(1)}px) translate(-50%,-50%)${extra || ''}`;
}
function placeLadderPawns(game) {
  P.forEach(p => {
    const [x, y] = ladderAt(game.pos[p], p, game.pos);
    setLadderPawn(p, x, y);
  });
}
function runLadderMove(game, run) {
  const disc = document.getElementById('sl-disc'),
    move = run.mv,
    seat = move.by,
    opponent = other(seat);
  const hops = move.land > move.from ? move.land - move.from : 0,
    ride = move.to !== move.land,
    T1 = LADDER_SPIN_MS + 450,
    T2 = T1 + hops * LADDER_HOP_MS,
    TP = T2 + (ride ? 500 : 0),
    T3 = TP + (ride ? LADDER_RIDE_MS : 0),
    END = T3 + 250;
  const easeOut = u => 1 - Math.pow(1 - u, 4),
    io = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  let popped = false,
    hinted = false;
  /* the line on top must not tell the result before the pawn gets there */
  const pill = document.querySelector('.gp-sl .gp-pill'),
    say = t => {
      if (pill && pill.textContent !== t) pill.textContent = t;
    };
  if (pill && !pill.dataset.after) pill.dataset.after = pill.textContent;
  const mover = seat === me ? 'You' : nameOf(seat),
    spun = ladderStep(game, game.spin),
    wheel = disc && disc.closest('.slspin');
  if (wheel) wheel.classList.remove('idle');
  {
    const [ox, oy] = ladderAt(game.pos[opponent], opponent, {});
    setLadderPawn(opponent, ox, oy);
  }
  const squareName = n => (n ? 'Square ' + n : 'Start');
  badgeLine(seat, squareName(move.from));
  const tick = now => {
    const t = (now - run.t0) * animationSpeed();
    const el = document.getElementById('slpw-' + seat);
    if (!el || !el.isConnected) {
      run.done = true;
      return;
    }
    if (disc && disc.isConnected) {
      const u = Math.min(1, t / LADDER_SPIN_MS),
        ang = run.a0 + (run.a1 - run.a0) * easeOut(u);
      disc.style.transform = `rotate(${ang}deg)`;
      const slot = Math.floor(ang / 60);
      if (run.rk != null && slot !== run.rk && u < 1) {
        playEffect('ratchet');
      }
      run.rk = slot;
    }
    say(t < LADDER_SPIN_MS ? (seat === me ? 'Spinning…' : `${mover} is spinning…`) : `${mover} spun ${spun}`);
    ladderHub(t < LADDER_SPIN_MS ? '' : spun);
    let x,
      y,
      lift = 0;
    if (t < T1) {
      [x, y] = ladderAt(move.from, seat, {});
    } else if (t < T2) {
      const s = (t - T1) / LADDER_HOP_MS,
        k = Math.floor(s),
        u = s - k;
      const [ax, ay] = ladderAt(move.from + k, seat, {}),
        [bx, by] = ladderAt(move.from + k + 1, seat, {});
      const e = k === hops - 1 ? 1 - Math.pow(1 - u, 2) : u;
      x = ax + (bx - ax) * e;
      y = ay + (by - ay) * e;
      lift = Math.sin(u * Math.PI) * 5;
      if (run.hk !== k) {
        run.hk = k;
        playEffect('note', { pitch: 1 + k * 0.07 });
      }
    } else if (t < TP) {
      [x, y] = ladderAt(move.land, seat, {});
      if (!popped) {
        popped = true;
        ladderGlow(move.land, move.to > move.land ? '#2DB34A' : '#E5322B');
        ladderWord(move.land, move.to > move.land);
      }
    } else if (t < T3) {
      const u = (t - TP) / LADDER_RIDE_MS,
        up = move.to > move.land,
        c = ladderCurve(move.land, move.to);
      [x, y] = c(io(u));
      if (up) {
        const r = Math.floor(io(u) * 7);
        if (run.rr !== r) {
          run.rr = r;
          playEffect('tok', { pitch: 1 + r * 0.05 });
        }
      } else if (!run.wh) {
        run.wh = 1;
        playEffect('whoosh');
      }
      if (!popped) {
        popped = true;
        ladderGlow(move.land, up ? '#2DB34A' : '#E5322B');
        ladderWord(move.land, up);
      }
    } else {
      [x, y] = ladderAt(move.to, seat, game.pos);
      if (!hinted) {
        hinted = true;
        badgeLine(seat, squareName(move.to));
        ladderGlow(move.to, PLAYER_COLORS[seat]);
      }
    }
    setLadderPawn(
      seat,
      x,
      y,
      lift ? ` translateY(${(-lift).toFixed(1)}px) scale(1.3)` : t > T1 && t < T3 ? ' scale(1.3)' : '',
    );
    ladderCamera(ride && t > T2 && t < T3 && boardZoomOf(game.id).s === 1 ? [x, y] : null, now);
    if (t < END || LADDER_CAMERA.z !== 1) requestAnimationFrame(tick);
    else {
      run.done = true;
      if (wheel) wheel.classList.toggle('idle', !(game.status === 'active' && game.turn === me));
      if (pill && pill.dataset.after) {
        say(pill.dataset.after);
        delete pill.dataset.after;
      }
      if (game.status === 'active' && game.turn === me) ladderHub('SPIN');
      if (disc && disc.isConnected) disc.style.transform = `rotate(${ladderRest(game.spin)}deg)`;
      placeLadderPawns(game);
      if (game.status === 'done') {
        const element = document.getElementById('sl-cap');
        if (element) element.classList.add('show');
        if (pill) pill.classList.add(game.winner === me ? 'won' : 'lost');
        const spinner = document.querySelector('.gp-sl .slbot');
        if (spinner) {
          spinner.outerHTML = ladderEndButtons(game);
          fitLadderBoard();
        }
      }
      if (game.status === 'active' && game.turn === me && seat !== me) {
        const pill = document.querySelector('.gp-sl .gp-pill');
        if (pill) pill.classList.add('go');
      }
    }
  };
  {
    const element = document.getElementById('sl-cap');
    if (element) element.classList.remove('show');
  }
  requestAnimationFrame(tick);
}
/* the result card waits until the last spin, hops and ride have been seen */
holdResultCard('slides', game => {
  const run = LADDER_MOTION[game.id];
  return !!run && !run.done && performance.now() - run.t0 < 15000;
});
/* one calm landing glow on a square */
function ladderGlow(land, col) {
  const element = document.querySelector('.gp-sl .slcam'),
    K = ladderBoardScale();
  if (!element || !K || !land) return;
  const [x, y] = ladderPosition(land);
  const box = document.createElement('div');
  box.className = 'slglow';
  box.style.setProperty('--c', col);
  box.style.transform = `translate(${(K.ox + (x - 16) * K.k).toFixed(1)}px,${(K.oy + (y - 16) * K.k).toFixed(1)}px)`;
  box.style.width = box.style.height = (32 * K.k).toFixed(1) + 'px';
  element.appendChild(box);
  setTimeout(() => box.remove(), 900);
}
