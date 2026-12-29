/* drawn on the next frame: a quick tap commits before any preview work is done, a held finger sees it within one frame */
function kqPvDraw() {
  const picked = KQ_PV;
  if (!picked || picked.rq) return;
  picked.rq = requestAnimationFrame(() => {
    picked.rq = 0;
    if (KQ_PV === picked) kqPvPaint();
  });
}
function kqPvPaint(...args) {
  return throughSteps(kqPvPaint, plainKqPvPaint, args);
}
function plainKqPvPaint() {
  const picked = KQ_PV,
    svg = document.getElementById('clue-svg');
  if (!svg) return;
  if (!picked || !picked.k) {
    kqPvClear();
    if (picked) picked.shown = null;
    return;
  }
  const element = svg.parentNode;
  let box = element.querySelector(':scope>.kqpv');
  if (picked.shown === picked.k && box) return;
  if (picked.shown !== picked.k) kqFx('tick', { pitch: 1.3, vol: 0.3 });
  picked.shown = picked.k;
  const col = PCOL[me];
  let h = '';
  if (picked.k[0] === 'r') {
    const R = ROOMS[+picked.k.slice(1)],
      x = CPAD + R.c * CU,
      y = CPAD + R.r * CU;
    h = `<rect class="kqpvr" x="${x + 1.5}" y="${y + 1.5}" width="${R.w * CU - 3}" height="${R.h * CU - 3}" rx="2" style="stroke:${col}"/>`;
  } else {
    const [x, y] = cellXY(picked.k.slice(1)),
      up = y > 40,
      py = up ? y - 26 : y + 26;
    const isy = (1 / ((KQ_KS && KQ_KS.sy) || 1)).toFixed(4);
    h = `<g transform="translate(${x},${y}) scale(1,${isy}) translate(${-x},${-y})"><circle class="kqpvo" cx="${x}" cy="${y}" r="11.5" style="stroke:${col}"/><rect class="kqpvc" x="${x - 6}" y="${y - 6}" width="12" height="12" rx="3" style="fill:${col}"/></g><g transform="translate(${x},${py}) scale(1,${isy})"><g class="kqpvp"><path d="M0 ${up ? 17 : -17}L-6.5 ${up ? 7 : -7}H6.5Z" fill="#fff"/><circle r="11" fill="#fff"/><circle r="8.4" style="fill:${col}"/><circle cx="-2.8" cy="-3" r="2.5" fill="#fff" opacity=".6"/></g></g>`;
  }
  /* drawn in its own layer above the pawns (the pin must not hide behind one); gnkeep: the diff render leaves it alone */
  if (!box) {
    box = document.createElement('div');
    box.className = 'kqpv gnkeep';
    element.appendChild(box);
  }
  box.innerHTML = `<svg viewBox="0 0 ${BC * CU + CPAD * 2} ${BR * CU + CPAD * 2}" preserveAspectRatio="none" aria-hidden="true">${h}</svg>`;
}
function kqPvMove(event) {
  const picked = KQ_PV,
    point = picked.svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const q = point.matrixTransform(picked.inv);
  picked.k = kqHit(picked.reach, (q.y - CPAD) / CU, (q.x - CPAD) / CU);
  kqPvDraw();
}
document.addEventListener(
  'pointerdown',
  event => {
    try {
      if (KQ_PV) {
        KQ_PV = null;
        kqPvClear();
        return;
      } // a second finger: pinch, not a move
      const svg = event.target && event.target.closest && event.target.closest('#clue-svg[data-act="clue-tap"]');
      if (!svg || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
      const game = cur();
      if (
        !game ||
        game.type !== 'clue' ||
        route.screen !== 'game' ||
        game.status !== 'active' ||
        game.pending ||
        game.turn !== me ||
        game.phase !== 'move' ||
        isOut(game, me)
      )
        return;
      if (performance.now() < KQ_BUSY - 300 || !svg.querySelector('.clit,.croom')) return; // die still rolling: the tap is buffered by the click path
      const matrix = svg.getScreenCTM();
      if (!matrix) return;
      KQ_PV = {
        pid: event.pointerId,
        sx: event.clientX,
        sy: event.clientY,
        inv: matrix.inverse(),
        svg,
        reach: clueReachFor(game),
        gid: game.id,
        k: null,
        shown: null,
      };
      kqPvMove(event);
    } catch (_) {
      KQ_PV = null;
    }
  },
  true,
);
document.addEventListener(
  'pointermove',
  event => {
    const picked = KQ_PV;
    if (!picked || event.pointerId !== picked.pid) return;
    try {
      if (Math.hypot(event.clientX - picked.sx, event.clientY - picked.sy) > 8 && bzZ(picked.gid).s > 1) {
        KQ_PV = null;
        kqPvClear();
        return;
      } // zoomed in: a drag pans the board
      kqPvMove(event);
    } catch (_) {
      KQ_PV = null;
    }
  },
  true,
);
const kqPvUp = (event, cancel) => {
  const picked = KQ_PV;
  if (!picked || event.pointerId !== picked.pid) return;
  KQ_PV = null;
  kqPvClear();
  if (cancel) return;
  const game = cur();
  if (!game || game.id !== picked.gid || route.screen !== 'game') return;
  KQ_PVAT = performance.now();
  window.boardTouchedAt = KQ_PVAT;
  lastTap = { x: event.clientX, y: event.clientY };
  attempt(() => G.clue.act('clue-tap', { isPreview: 1, k: picked.k, dataset: {} }, game));
};
document.addEventListener('pointerup', event => kqPvUp(event, false), true);
document.addEventListener('pointercancel', event => kqPvUp(event, true), true);
/* the pick sheet is hidden (not removed) by the render that follows a pick, and removed when idle */
let KQ_PK = null,
  KQ_PKT = 0;
const KQ_PKP = '<div class="gp-sheet csheet kqsh">';
function kqPkWrap(game, sheet) {
  if (sheet.slice(0, KQ_PKP.length) !== KQ_PKP || sheet.slice(-6) !== '</div>') return sheet;
  const inner = sheet.slice(KQ_PKP.length, -6);
  KQ_PK = { id: game.id, me: me, inner: inner, gone: 0 };
  clearTimeout(KQ_PKT);
  return KQ_PKP + markedPiece('pks', inner) + '</div>';
}
function kqPkHid(game, shown) {
  const K = KQ_PK;
  if (!K || K.gone || K.id !== game.id || K.me !== me || shown) return '';
  if (!(game.status === 'setup' && !game.who[me])) kqPkSweep();
  return '<div class="gp-sheet csheet kqsh kqpkx" aria-hidden="true">' + markedPiece('pks', K.inner) + '</div>';
}
/* the header drawer (cards, notes, case log) is part of the view's own markup */
function kqHead(dr) {
  const hd = head('Clue').replace(/<span class="herepill"[^>]*>[\s\S]*?<\/span>/, '');
  let i = hd.indexOf('<button class="pill ');
  if (i < 0) i = hd.lastIndexOf('</div>');
  if (i < 0) return hd + dr;
  return (
    hd.slice(0, i) +
    '<details class="drawer"' +
    (ui.drawerOpen ? ' open=""' : '') +
    '><summary aria-label="Cards and notes">Notes</summary><div class="dbody"><div class="dgrab"></div>' +
    dr +
    '</div></details>' +
    hd.slice(i)
  );
}
document.addEventListener(
  'toggle',
  event => {
    const target = event.target;
    if (target && !target.open && target.matches && target.matches('#view .bar details.drawer')) {
      const game = cur();
      if (game && game.type === 'clue' && route.screen === 'game') ui.drawerOpen = false;
    }
  },
  true,
);
function kqPkSweep() {
  clearTimeout(KQ_PKT);
  KQ_PKT = setTimeout(() => {
    const K = KQ_PK;
    if (!K || K.gone) return;
    const game = cur(),
      time = performance.now();
    if (game && game.id === K.id && K.me === me && route.screen === 'game' && game.type === 'clue') {
      if (game.status === 'setup' && !game.who[me]) return;
      if (time < KQ_BUSY + 250 || time - KQ_TAPAT < 600 || drag || document.hidden) {
        kqPkSweep();
        return;
      }
      const element = document.querySelector('#view>.gp-sheet.kqpkx');
      if (element) element.remove();
    }
    K.gone = 1;
  }, 650);
}
/* lay out hidden copies of the sheets once, so their first real appearance does not drop a frame */
let KQ_WFOR = '',
  KQ_WQ = [],
  KQ_WT = 0,
  KQ_TAPAT = 0;
document.addEventListener(
  'pointerdown',
  () => {
    KQ_TAPAT = performance.now();
    if (KQ_WQ.length) {
      KQ_WQ = [];
      clearTimeout(KQ_WT);
      const element = document.getElementById('kqwarm');
      if (element) element.remove();
    }
  },
  true,
);
function kqWarmJobs(...args) {
  return throughSteps(kqWarmJobs, plainKqWarmJobs, args);
}
function plainKqWarmJobs(game) {
  const cs = c => cardHtml(game, c),
    tabOf = v => g2 => {
      const tab = ui.g.tab;
      ui.g.tab = v;
      try {
        return kqCardsSheet(g2, ui.g._pad || '', ui.g._log || '');
      } finally {
        ui.g.tab = tab;
      }
    };
  return [
    game => (game.status === 'setup' && game.hands && game.hands[me] ? kqDealHtml(game) : ''),
    g2 =>
      `<div class="gp-sheet csheet kqsh"><h3>Suggest in the Hall</h3><p class="sub">Who did it, and with what? They’ll be moved in here.</p>${cluePickRow(g2, 's', null, 'clue-pick', {})}</div>`,
    g2 =>
      `<div class="gp-sheet csheet kqsh">${cluePickRow(g2, 'w', null, 'clue-pick', {})}<div class="row"><button class="btn ghost cundo">↶</button><button class="btn ghost">Skip</button><button class="btn cgo">Suggest</button></div><button class="link cacc">Make an accusation instead</button></div>`,
    g2 => {
      const o = KQ_SC;
      KQ_SC = { at: -7, g: g2.id, t0: performance.now() - 9000 };
      try {
        return kqSceneHtml(g2, { by: me, ask: ['s0', 'w0', 'r0'], at: -7 });
      } finally {
        KQ_SC = o;
      }
    },
    g2 =>
      `<div class="creveal"><div class="crv-in"><p>The Witness shows you</p><span class="cflip one"><span class="cback"><b>?</b></span>${cs('s1')}</span><p class="kqcap"><b>✓</b>Crossed off in your notes</p><small class="kqtapx">Tap anywhere to close</small></div></div><div class="gp-sheet csheet kqsh"><h3>Show ${nm(other(me))} one card</h3><p class="sub">“${kqLine(g2, ['s0', 'w0', 'r0'])}?” You have one of these.</p><div class="cardset"><button class="cardbtn kqbefore">${cs('w1')}<em>Shown before</em></button></div></div>`,
    tabOf('cards'),
    tabOf('notes'),
    tabOf('log'),
    () => clueHelp(),
    g2 =>
      `<div class="gp-sheet csheet kqsh acc"><h3>Accuse</h3><p class="sub">Pick one of each. Cards you’ve seen have a ✓.</p>${cluePickRow(g2, 'r', null, 'clue-accpick', {})}<div class="kqwarn">⚠ You’ve already seen <b>${cn(g2, 's0')}</b>, so it can’t be in the envelope. This accusation will lose.</div><div class="row"><button class="btn ghost">Cancel</button><button class="btn danger">Accuse</button></div></div>`,
    g2 => {
      const o = KQ_ACS;
      KQ_ACS = -7;
      try {
        return kqAccHtml(g2, { by: other(me), ask: ['s0', 'w0', 'r0'], correct: false, at: -7 });
      } finally {
        KQ_ACS = o;
      }
    },
  ];
}
/*
 * pieces of the board as they will look in later states, painted once ahead of time (see kqWarmStep).
 * The real view builds them from a made-up copy of the game (own id, so no stage counter, roll timer
 * or seen-flag of the real game is touched).
 */
function kqPwView(game, patch, drop) {
  const sv = Object.assign({}, ui.g),
    pk = KQ_PK,
    g2 = Object.assign({}, game, { id: game.id + '~w' }, patch),
    rk = g2.id + ':' + g2.turns + ':' + g2.roll;
  let h = '';
  try {
    KQ_ROLLSEEN.add(rk);
    ui.g.dealSeen = 1;
    ui.g.help = false;
    ui.g.cards = false;
    ui.g.acc = null;
    ui.g.caseOpen = false;
    ui.g.cSent = 0;
    h = String(G.clue.view(g2) || '');
  } catch (error) {
    h = '';
  }
  KQ_ROLLSEEN.delete(rk);
  for (const k of Object.keys(ui.g)) if (!(k in sv)) delete ui.g[k];
  Object.assign(ui.g, sv);
  KQ_PK = pk;
  const a = h.indexOf('<div class="gp gp-clue kq">');
  if (a < 0) return '';
  let z = h.indexOf('<div class="panel cardsp">', a);
  if (z < 0) z = h.length;
  h = h.slice(a, z).replace(/<image [^>]*>/g, '');
  if (drop) {
    const element = document.createElement('template');
    element.innerHTML = h;
    if (typeof drop === 'function') drop(element.content);
    else element.content.querySelectorAll(drop).forEach(element => element.remove());
    h = element.innerHTML;
  }
  return h;
}
function kqPwJobs(game) {
  const opp = other(me),
    free = i => ['s0', 's1', 's2', 's3', 's4', 's5'].filter(x => x !== i)[0];
  const ms = (game.who && game.who[me]) || free(game.who && game.who[opp]),
    os = (game.who && game.who[opp]) || free(ms);
  const base = () => ({
    status: 'active',
    winner: null,
    pending: null,
    sug: null,
    accusation: null,
    who: { [me]: ms, [opp]: os },
    turn: me,
    turns: 6,
    phase: 'roll',
    roll: null,
    lastRoll: null,
    moveFrom: null,
    pulled: { p1: 0, p2: 0 },
    out: { p1: 0, p2: 0 },
  });
  return [
    game =>
      game.status === 'setup' && !(game.who && game.who[me])
        ? kqPwView(game, { who: Object.assign({}, game.who, { [me]: ms }) }, 'svg.cb')
        : '',
    g2 =>
      kqPwView(
        g2,
        Object.assign(base(), { tok: Object.assign({}, g2.tok, { [ms]: 'r0' }), pulled: { [me]: 1, [opp]: 0 } }),
        '.gp-mid',
      ),
    g2 =>
      kqPwView(
        g2,
        Object.assign(base(), {
          phase: 'move',
          roll: 9,
          tok: Object.assign({}, g2.tok, { [ms]: SUS_START[+ms.slice(1)] }),
        }),
        element => {
          element.querySelectorAll('.ctoks').forEach(element => element.remove());
          const box = element.querySelector('svg.cb');
          if (box)
            [...box.children].forEach(child => {
              if (!child.matches('.kqlitg,rect')) child.remove();
            });
        },
      ),
    g2 => kqPwView(g2, Object.assign(base(), { turn: opp }), '.gp-mid'),
    g2 => kqPwView(g2, Object.assign(base(), { status: 'done', winner: me }), '.gp-mid'),
    /* the first focus change of a page costs 12-14 ms at 4x (it was paid inside the first tap): do one here */
    g2 => {
      setTimeout(() => {
        const element = document.querySelector('#kqwarm button');
        if (element && document.activeElement === document.body) {
          element.focus({ preventScroll: true });
          element.blur();
        }
      }, 0);
      return '<button class="btn">.</button>';
    },
    /*
     * the first sound of a page builds the audio context and its first nodes (21 ms at 4x inside the
     * first tap of a phone that opened the game from a link): build them here, silent, nothing is
     * connected or started
     */
    g2 => {
      attempt(() => {
        if (!SoundState.muted) {
          const audioContext = window.AudioContext || window.webkitAudioContext;
          if (audioContext) {
            const audio = sharedAudio();
            audio.createGain();
            audio.createOscillator();
            audio.createBufferSource();
            audio.createBiquadFilter();
            audio.createBuffer(1, 256, audio.sampleRate);
          }
        }
      });
      return '';
    },
  ];
}
function kqWarm(game) {
  if (!game || game.status === 'done' || !me) return;
  const k = game.id;
  if (KQ_WFOR === k) return;
  KQ_WFOR = k;
  {
    const W = kqWarmJobs(game),
      Q = kqPwJobs(game);
    KQ_WQ =
      W.length === 11
        ? [Q[5], Q[6], Q[0], W[0], Q[1], Q[2], W[1], W[2], W[3], W[4], Q[3], W[9], W[10], W[5], W[6], W[7], W[8], Q[4]]
        : Q.concat(W);
  }
  clearTimeout(KQ_WT);
  KQ_WT = setTimeout(kqWarmStep, 800);
}
setTimeout(() => {
  const after = G.clue.after;
  G.clue.after = game => {
    after(game);
    attempt(() => kqWarm(game));
  };
}, 0);
document.addEventListener(
  'scroll',
  event => {
    const target = event.target;
    if (target && target.classList && target.classList.contains('kqcards') && ui && ui.g)
      ui.g._shY = [ui.g.tab || 'cards', target.scrollTop];
  },
  true,
);
setTimeout(() => {
  const after = G.clue.after;
  G.clue.after = game => {
    after(game);
    const element = document.querySelector('.gp-sheet.kqcards'),
      y = ui.g._shY;
    if (element && y && y[0] === (ui.g.tab || 'cards')) element.scrollTop = y[1];
  };
}, 0);
setTimeout(() => {
  const prev = window.holdResultCard;
  window.holdResultCard = game =>
    game && game.type === 'clue'
      ? !!kqAccU(game) || !!kqScene(game) || performance.now() < KQ_BUSY
      : prev
        ? prev(game)
        : false;
}, 0);
/*
 * practice mode (all games): a ⇄ tap right after the automatic handoff would flip back to the side
 * you just left; ignore it and cancel any pending handoff
 */
let bfxMe = null,
  bfxAutoAt = 0,
  bfxSwAt = 0;
setInterval(() => {
  if (me !== bfxMe) {
    if (bfxMe && Date.now() - bfxSwAt > 400) bfxAutoAt = Date.now();
    bfxMe = me;
  }
}, 120);
document.addEventListener(
  'click',
  event => {
    const target = event.target && event.target.closest && event.target.closest('[data-act="switch"]');
    if (!target || !practice) return;
    if (Date.now() - bfxAutoAt < 1500) {
      event.stopPropagation();
      event.preventDefault();
      toast('Already switched to ' + nameOf(me));
      return;
    }
    bfxSwAt = Date.now();
    clearTimeout(pracT);
  },
  true,
);
