/* board, tokens, motion */
const cellPosition = k => {
  const [r, c] = k.split('_').map(Number);
  return [BOARD_PADDING + c * CELL_UNIT + CELL_UNIT / 2, BOARD_PADDING + r * CELL_UNIT + CELL_UNIT / 2];
};
const roomMid = i => {
  const R = ROOMS[i];
  return [
    BOARD_PADDING + R.c * CELL_UNIT + (R.w * CELL_UNIT) / 2,
    BOARD_PADDING + R.r * CELL_UNIT + (R.h * CELL_UNIT) / 2,
  ];
};
/* ms since this phone started tumbling the die for the current roll (0 = it is about to; 9e3 = long ago / already seen) */
function lastRollKey(game) {
  const lastRoll = game.lastRoll;
  if (lastRoll && lastRoll.at) {
    const rk = game.id + ':lr:' + lastRoll.at;
    if (clueRoll && clueRoll.key === rk) return performance.now() - clueRoll.t0;
    return !clueRollsSeen.has(rk) && clueSceneStore('gn-clue-lr-' + game.id + '-' + me) < lastRoll.at ? 0 : 9e3;
  }
  const rk = game.id + ':' + game.turns + ':' + game.roll;
  if (clueRoll && clueRoll.key === rk) return performance.now() - clueRoll.t0;
  return clueRollsSeen.has(rk) ? 9e3 : 0;
}
function clueBoard(game, reach) {
  const W = BOARD_COLUMNS * CELL_UNIT + BOARD_PADDING * 2,
    H = BOARD_ROWS * CELL_UNIT + BOARD_PADDING * 2;
  let lit = '';
  if (reach) {
    reach.cells.forEach(cell => {
      const [r, c] = cell.split('_').map(Number);
      const x = BOARD_PADDING + c * CELL_UNIT,
        y = BOARD_PADDING + r * CELL_UNIT;
      lit += `<rect class="clit" x="${x - 1}" y="${y - 1}" width="${CELL_UNIT + 2}" height="${CELL_UNIT + 2}" rx="3"/>`;
    });
    reach.rooms.forEach(room => {
      const R = ROOMS[room],
        x = BOARD_PADDING + R.c * CELL_UNIT,
        y = BOARD_PADDING + R.r * CELL_UNIT,
        w = R.w * CELL_UNIT,
        h = R.h * CELL_UNIT;
      lit += `<rect class="croom" x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="2"/>`;
    });
    // wait for the dice to land before showing where you can go
    if (lit) lit = lastRollKey(game) < 780 ? '' : `<g class="kqlitg">${lit}</g>`;
  }
  const here = pawnPos(game, me);
  let mine = '';
  if (here && here[0] === 'r') {
    const R = ROOMS[+here.slice(1)],
      x = BOARD_PADDING + R.c * CELL_UNIT,
      y = BOARD_PADDING + R.r * CELL_UNIT;
    mine = `<rect x="${x + 1.2}" y="${y + 1.2}" width="${R.w * CELL_UNIT - 2.4}" height="${R.h * CELL_UNIT - 2.4}" rx="2" fill="none" stroke="${PLAYER_COLORS[me]}" stroke-width="1.6" stroke-dasharray="4 2.4" opacity=".95"/>`;
  }
  return `<svg class="cb" id="clue-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" ${reach ? 'data-act="clue-tap"' : ''} role="img" aria-label="Game board">${markedPiece('art', clueArt(game))}${mine}${lit}${reach ? `<rect class="kqhit" x="0" y="0" width="${W}" height="${H}" fill="none" pointer-events="all"/>` : ''}</svg>`;
}
/* token spots in board units: pawns sit low in a room, weapons sit just under the name plaque */
function clueTokens(game) {
  const owner = s => P.find(p => game.who && game.who[p] === s);
  const pawnToMove = game.status === 'active' && !game.pending ? myPawn(game, game.turn) : null;
  return `<div class="ctoks">${Object.keys(game.tok)
    .map(s => {
      const o = owner(s),
        i = +s.slice(1);
      return `<div class="cpw k${i}${o ? ' own' : ''}${o && game.chm ? ' chown' : ''}${s === pawnToMove ? ' go' : ''}${o && isOut(game, o) ? ' out' : ''}" id="ctk-${s}" style="--c:${SUS_COL[i]}${o ? ';--pc:' + PLAYER_COLORS[o] : ''}"><i>${markedPiece('tk-' + s, o ? (game.chm ? `<span class="chava">${CH.mini(o)}</span>` : initialHtml(o)) : cluePawn(SUS_COL[i]))}</i></div>`;
    })
    .join('')}${Object.keys(game.wpn || {})
    .map(w => `<div class="cwp" id="ctk-${w}">${markedPiece('wp-' + w, weaponGlyph(+w.slice(1), game))}</div>`)
    .join('')}</div>`;
}
/* walks and slides survive re-renders: each one remembers when it started */
let clueWalk = {},
  clueIsBusy = 0,
  clueRoll = null;
const clueRollsSeen = new Set();
/* sound: every Clue action makes a sound, timed to its frame */
let clueQuietTime = 0;
let clueSoundTimers = [];
const clueEffects = (k, o, at) => {
  if (at > 0) {
    clueSoundTimers.push(
      setTimeout(() => {
        playEffect(k, o);
      }, at),
    );
  } else {
    playEffect(k, o);
  }
};
const clueVibrate = p => {
  const userActivation = navigator.userActivation;
  if (userActivation && !userActivation.hasBeenActive) return;
  navigator.vibrate(p);
};
function clueDiceSound(n) {
  [0, 95, 200, 320, 455, 600].forEach((d, i) =>
    clueEffects('clack', { pitch: 0.8 + ((i * 7) % 5) * 0.09, vol: 0.5 - i * 0.04 }, d),
  );
  for (let i = 0; i < (n || 1); i++) clueEffects('tok', { pitch: 0.9 + i * 0.12, vol: 0.9 }, 760 + i * 70);
  clueSoundTimers.push(setTimeout(() => clueVibrate(24), 760));
}
function clueWalkSound(n, dur, walk) {
  if (!walk) {
    clueEffects('whoosh', { vol: 0.22 });
    clueEffects('tok', { pitch: 0.8, vol: 0.5 }, Math.max(0, dur - 140));
    return;
  }
  for (let i = 1; i <= n; i++) {
    const last = i === n;
    clueEffects(
      last ? 'tok' : 'tick',
      last ? { pitch: 0.75, vol: 0.7 } : { pitch: 0.55 + (i % 2) * 0.07, vol: 0.6 },
      Math.round((i * dur) / n) - 20,
    );
  }
  clueSoundTimers.push(setTimeout(() => clueVibrate(20), dur));
}
const CLUE_ACTION_SOUNDS = {
  'clue-pickpawn': ['pop'],
  'clue-dealok': ['thwip', { vol: 0.7 }],
  'clue-show': ['thwip', { vol: 0.8 }],
  'clue-revok': ['thwip', { vol: 0.6 }],
  'clue-scok': ['tick', { pitch: 0.8 }],
  'clue-acok': ['tick', { pitch: 0.8 }],
  'clue-pick': ['tick'],
  'clue-accpick': ['tick'],
  'clue-ask': ['whoosh', { vol: 0.3 }],
  'clue-stay': ['tick', { pitch: 0.7 }],
  'clue-end': ['tick', { pitch: 0.7 }],
  'clue-passage': ['whoosh', { vol: 0.35 }],
  'clue-mark': ['tick', { pitch: 1.2 }],
  'clue-note': ['tick', { pitch: 1.2 }],
  'clue-accuse': ['clunk', { vol: 0.5 }],
  'clue-accsure': ['clunk', { vol: 0.6 }],
  'clue-accback': ['tick', { pitch: 0.7 }],
  'clue-acccancel': ['tick', { pitch: 0.7 }],
  'clue-cards': ['thwip', { vol: 0.5 }],
  'clue-cardsx': ['tick', { pitch: 0.7 }],
  'clue-help': ['tick'],
  'clue-helpx': ['tick', { pitch: 0.7 }],
  'clue-tab': ['tick'],
  'clue-case': ['thwip', { vol: 0.6 }],
  'clue-undo': ['tick', { pitch: 0.7 }],
  'clue-notes': ['tick'],
};
const CLUE_STEP = 240;
function cluePlace(game, from, hold) {
  const board = clueBoardScale();
  if (!board) return;
  const spots = clueSpots(game),
    time = performance.now();
  const T = (px, py) =>
    `translate(${(board.ox + px * board.k).toFixed(1)}px,${(board.oy + py * (board.ky || board.k)).toFixed(1)}px) translate(-50%,-50%)`;
  Object.keys(spots).forEach(id => {
    const element = document.getElementById('ctk-' + id);
    if (!element) return;
    if (hold && hold[id]) {
      element.style.transform = T(...hold[id]);
      return;
    }
    const [x, y, s9] = spots[id],
      to = T(x, y) + (s9 && s9 < 0.99 ? ' scale(' + s9.toFixed(2) + ')' : ''),
      key = game.id + '|' + x.toFixed(1) + ',' + y.toFixed(1);
    element.style.transform = to;
    let w = null;
    if (from && from[id]) {
      const pts = from[id],
        walk = pts.length > 1;
      const dur = walk ? Math.min(4600, pts.length * CLUE_STEP + 260) : 900;
      w = clueWalk[id] = { pts, walk, dur, t0: time, key };
      clueWalkSound(pts.length, dur, walk);
      clueIsBusy = Math.max(clueIsBusy, time + dur + 300);
    } else if (clueWalk[id] && clueWalk[id].key === key && time - clueWalk[id].t0 < clueWalk[id].dur) w = clueWalk[id];
    if (!w || !element.animate) return;
    const fr = w.pts.map(p => T(p[0], p[1]));
    fr.push(to);
    const n = fr.length - 1;
    const a = element.animate(
      fr.map((tr, i) => ({ transform: tr, offset: i / n, easing: w.walk ? 'cubic-bezier(.4,0,.6,1)' : 'linear' })),
      { duration: w.dur, easing: w.walk ? 'linear' : 'cubic-bezier(.3,.75,.3,1)' },
    );
    a.currentTime = Math.max(0, time - w.t0);
    element.classList.add('moving');
    setTimeout(
      () => {
        element.classList.remove('moving');
        const child = element.firstElementChild;
        if (child && child.animate && !LESS_MOTION)
          child.animate(
            [{ transform: 'scale(1.16,.84)' }, { transform: 'scale(.94,1.07)', offset: 0.55 }, { transform: 'none' }],
            { duration: 260, easing: 'ease-out' },
          );
      },
      Math.max(0, w.dur - (time - w.t0)),
    );
    const inner = element.firstElementChild;
    if (w.walk && inner && inner.animate) {
      const h = inner.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }],
        { duration: w.dur / n, iterations: n, easing: 'ease-out' },
      );
      h.currentTime = Math.max(0, time - w.t0);
    }
  });
}
function clueFit(...args) {
  return throughSteps(clueFit, plainClueFit, args);
}
/* tumbling die: random faces while it rolls in, then it lands on the real number */
const pipsHtml = n =>
  Array.from({ length: 9 }, (_, i) => `<i class="${(PIPS[n] || PIPS[1]).includes(i) ? 'on' : ''}"></i>`).join('');
const clueFaces = game =>
  game && game.rd && game.rd.length
    ? game.rd
    : [game && game.roll && game.roll <= 6 ? game.roll : 5].concat(
        game && game.dice === 2 && !(game.rd && game.rd.length) ? [2] : [],
      );
function clueTumble(...args) {
  return throughSteps(clueTumble, plainClueTumble, args);
}
function plainClueTumble(element) {
  const roll = clueRoll;
  if (!roll) return;
  const el = performance.now() - roll.t0;
  if (el > 1450) return;
  const mid = element.querySelector('.gp-mid');
  if (!mid) return;
  const F = roll.d && roll.d.length ? roll.d : [roll.n];
  const box = document.createElement('div');
  box.className = 'kq-roll' + (el > 1100 ? ' out' : '');
  box.innerHTML = `<div class="kq-dice">${F.map((f, i) => `<span class="cdie kq-d" style="--t:-${Math.round(el) + i * 90}ms">${pipsHtml(el > 760 ? f : 1 + randomInt(6))}</span>`).join('')}</div>${roll.by && roll.by !== me ? `<b class="kq-rcap" style="opacity:${el > 760 ? 1 : 0}">${esc(nameOf(roll.by))} rolled ${roll.n}</b>` : F.length > 1 ? `<b class="kq-rcap" style="opacity:${el > 760 ? 1 : 0}">${roll.n}</b>` : ''}`;
  mid.appendChild(box);
  const ds = [...box.querySelectorAll('.kq-d')];
  let last = 0;
  const step = t => {
    if (!box.isConnected) return;
    const e = t - roll.t0;
    if (e < 760) {
      if (e - last > 80) {
        last = e;
        ds.forEach(element => (element.innerHTML = pipsHtml(1 + randomInt(6))));
      }
      requestAnimationFrame(step);
    } else {
      ds.forEach((element, i) => (element.innerHTML = pipsHtml(F[i])));
      const element = box.querySelector('.kq-rcap');
      if (element) element.style.opacity = 1;
    }
  };
  if (el < 760) requestAnimationFrame(step);
  if (el <= 1100) setTimeout(() => box.classList.add('out'), 1100 - el);
  setTimeout(() => box.remove(), 1450 - el);
}
function cluePickRow(...args) {
  return throughSteps(cluePickRow, plainCluePickRow, args);
}
function plainCluePickRow(game, cat, sel, act, k) {
  return `<div class="cprow">${game.cats[cat]
    .map((n, i) => {
      const id = cat + i;
      return `<button class="cpk2 kq${cat}${sel === id ? ' on' : ''}${k && k[id] ? ' dim kqseen' : ''}" data-act="${act}" data-cat="${cat}" data-c="${id}" aria-label="${esc(n)}${k && k[id] ? ', seen' : ''}">${k && k[id] ? '<em class="kqck" aria-hidden="true">✕</em>' : ''}<i${cat === 'r' ? ` style="--c:${clueFloor(roomKindOf(game, i))[0]}"` : ''}>${cat === 'w' ? weaponGlyph(i, game) : cat === 's' ? ((game.theme || 'manor') === 'manor' && (window.GameArt || {})['cs_' + i] ? `<span class="kqps" style="--c:${SUS_COL[i]}"><img src="${GameArt['cs_' + i]}" alt="" draggable="false"></span>` : cluePawn(SUS_COL[i])) : (window.GameArt || {})['cr_' + roomKindOf(game, i)] ? `<img class="kqrp" src="${GameArt['cr_' + roomKindOf(game, i)]}" alt="" draggable="false">` : '<b>' + esc(n.charAt(0)) + '</b>'}</i><small>${esc(cat === 's' ? suspectShortName(n) : n.replace(/ Room$/, ''))}</small></button>`;
    })
    .join('')}</div>`;
}
/* cards */
function cluePortrait(...args) {
  return throughSteps(cluePortrait, plainCluePortrait, args);
}
function plainCluePortrait(game, i) {
  const col = SUS_COL[i];
  const bg = `<rect width="40" height="44" fill="${col}" fill-opacity=".22"/><ellipse cx="20" cy="22" rx="17" ry="20" fill="#FBF6E6" stroke="${col}" stroke-width="2.2"/>`;
  if (i === 0 && (window.GameArt || {}).cs_lavi)
    return (
      bg +
      `<image href="${GameArt.cs_lavi}" x="3.5" y="3.5" width="33" height="38" preserveAspectRatio="xMidYMid meet"/>`
    );
  if (i === 0)
    return (
      bg +
      `<path d="M9 40C9 30 13 27 20 27S31 30 31 40Z" fill="#7A7A80"/><circle cx="20" cy="20" r="9" fill="#8C8C94"/><path d="M12 15L13 6L18 12ZM28 15L27 6L22 12Z" fill="#8C8C94" stroke="#555" stroke-width=".6"/><circle cx="16.5" cy="19" r="1.6" fill="#E3C200"/><circle cx="23.5" cy="19" r="1.6" fill="#E3C200"/><path d="M19 23h2l-1 1.2zM14 24l-4-1M14 25.5l-4 1M26 24l4-1M26 25.5l4 1" stroke="#333" stroke-width=".5" fill="#F48FB1"/>`
    );
  if (i === 5)
    return (
      bg +
      `<ellipse cx="20" cy="28" rx="13" ry="7" fill="#333" /><ellipse cx="20" cy="26" rx="13" ry="7" fill="#5A5A60" stroke="#222" stroke-width=".6"/><circle cx="20" cy="25" r="3" fill="#7FD4FF"/><path d="M10 26a10 4 0 0 0 20 0" fill="none" stroke="#9A9AA0" stroke-width=".6"/>`
    );
  return null;
}
function cardArt(game, card) {
  const t = card[0],
    i = +card.slice(1);
  if (t === 's') {
    const ap = game.theme === 'apt' && cluePortrait(game, i);
    if (ap) return `<svg viewBox="0 0 40 44" class="cart" preserveAspectRatio="xMidYMid slice">${ap}</svg>`;
    if ((game.theme || 'manor') === 'manor' && (window.GameArt || {})['cs_' + i])
      return `<span class="kq-sfr kq-simg" style="--c:${SUS_COL[i]}"><img src="${GameArt['cs_' + i]}" alt="" draggable="false"></span>`;
    return `<span class="kq-sfr" style="--c:${SUS_COL[i]}">${cluePawn(SUS_COL[i])}</span>`;
  }
  if (t === 'w') return `<span class="kq-wfr">${weaponGlyph(i, game)}</span>`;
  return clueRoomPicture(game, i);
}
const cardHtml = (game, card, extra = '') => {
  const t = card[0],
    i = +card.slice(1);
  const band = t === 's' ? SUS_COL[i] : t === 'w' ? '#8C939C' : clueFloor(roomKindOf(game, i))[1];
  return `<span class="ccard kqc ${t}${extra}" style="--band:${band}"><small>${CAT1[t]}</small><span class="cfr">${cardArt(game, card)}</span><b${cn(game, card).length > 11 ? ` class="lg${/\S{11}/.test(cn(game, card)) ? ' longword' : ''}"` : ''}>${cn(game, card)}</b></span>`;
};
