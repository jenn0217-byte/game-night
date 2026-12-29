var KQ_SY = 1,
  KQ_KS = { k: 1.5, sy: 1 },
  KQ_TIPT = 0;
const KQ_SYMAX = 1.32;
/*
 * first guess before any layout (header 62 + player row 76 above the board, bottom bar 96 below), so
 * the board art is built once
 */
function kqSYest() {
  const v = +Saved.get('gn-clue-sy-' + innerWidth + 'x' + innerHeight);
  if (v >= 1 && v <= KQ_SYMAX) return v;
  try {
    return kqFitCalc(innerWidth, innerHeight - 138 - 96).sy;
  } catch (_) {
    return 1;
  }
}
KQ_SY = kqSYest();
addEventListener('resize', () => {
  const game = cur();
  if (!game || game.type !== 'clue' || route.screen !== 'game') KQ_SY = kqSYest();
});
function kqSYq() {
  return KQ_SY;
}
/* 1: in Clue a toast is shown in the status pill (one status spot) */
{
  around(toast, (next, ...args) => {
    const [m] = args;
    try {
      const game = cur();
      if (
        game &&
        game.type === 'clue' &&
        route.screen === 'game' &&
        document.querySelector('#view .gp-clue .gp-pill')
      ) {
        ui.g.kqTip = { m: String(m), u: Date.now() + 2600 };
        clearTimeout(KQ_TIPT);
        /*
         * the pill is patched in place (no extra render in the tap / hand-off task); the view draws
         * the same markup until it expires
         */
        const element = document.querySelector('#view .gp-clue .gp-pill');
        if (element) element.innerHTML = '<span class="kqtip">' + esc(ui.g.kqTip.m) + '</span>';
        KQ_TIPT = setTimeout(() => {
          const game = cur();
          if (game && game.type === 'clue' && route.screen === 'game' && ui.g.kqTip) render();
        }, 2650);
        return;
      }
    } catch (error) {
      report(error);
    }
    return next(...args);
  });
}
/* 7: small plate at the top edge of the room (plate units are screen-proportional: the plate group is counter-scaled) */
/* 6: every token in a room gets its own cell of a grid under the plate (sizes are the on-screen token sizes) */
function clueSpots(game) {
  const out = {},
    KS = KQ_KS || { k: 1.5, sy: 1 },
    k = KS.k || 1.5,
    ky = k * (KS.sy || 1),
    own = s => P.some(p => game.who && game.who[p] === s);
  ROOMS.forEach((room, i) => {
    const id = 'r' + i,
      x = CPAD + room.c * CU,
      y = CPAD + room.r * CU,
      w = room.w * CU,
      h = room.h * CU;
    const ps = Object.keys(game.tok)
        .filter(s => game.tok[s] === id)
        .sort(),
      ws = Object.keys(game.wpn || {})
        .filter(w2 => game.wpn[w2] === id)
        .sort();
    const order = [...ps.filter(own), ...ps.filter(s => !own(s)), ...ws];
    if (!order.length) return;
    const startTime = y + kqPlq(game, i).bot + 1,
      l = x + 2.5,
      FW = w - 5,
      FH = y + h - 2 - startTime;
    const sz = t => (t[0] === 'w' ? [22 / k, 22 / ky] : own(t) ? [31 / k, 31 / ky] : [21 / k, 29 / ky]);
    const count = order.length,
      mw = Math.max(...order.map(t => sz(t)[0])),
      mh = Math.max(...order.map(t => sz(t)[1]));
    let fit = null;
    for (let c = 1; c <= count; c++) {
      const rows = Math.ceil(count / c),
        f = Math.min(FW / c / mw, FH / rows / mh);
      if (!fit || f > fit.f + 1e-6) fit = { c, rows, f };
    }
    const sc = Math.max(0.6, Math.min(1, fit.f)),
      cw = Math.min(FW / fit.c, mw * 1.3),
      ch = Math.min(FH / fit.rows, mh * 1.12),
      top = startTime + (FH - ch * fit.rows) / 2;
    order.forEach((t, j) => {
      const rw = Math.floor(j / fit.c),
        cl = j % fit.c,
        inR = Math.min(fit.c, count - rw * fit.c),
        x0 = l + (FW - inR * cw) / 2;
      out[t] = [x0 + cl * cw + cw / 2, top + rw * ch + ch / 2, sc];
    });
  });
  Object.keys(game.tok).forEach(s => {
    const v = game.tok[s];
    if (v[0] === 'x') {
      const [x, y] = cellXY(v.slice(1));
      out[s] = [x, y];
    }
  });
  return out;
}
function clueK() {
  const clueSvg = document.getElementById('clue-svg');
  if (!clueSvg) return null;
  const element = clueSvg.parentElement,
    W = BC * CU + CPAD * 2,
    H = BR * CU + CPAD * 2;
  if (element && element.classList.contains('cbw')) {
    const w = parseFloat(element.style.width),
      h = parseFloat(element.style.height);
    if (w > 0) return { k: w / W, ky: h > 0 ? h / H : w / W, ox: 0, oy: 0 };
  }
  const rect = clueSvg.getBoundingClientRect(),
    bounds = clueSvg.parentElement.getBoundingClientRect();
  return { k: rect.width / W, ky: rect.height / H, ox: rect.left - bounds.left, oy: rect.top - bounds.top };
}
/* 8: the board fills the height (stretched cells, art counter-scaled); g = short screen (board left, "+" beside it),
   f = filled (no strip: "+" hidden, pinch / double tap), u = very tall screen (max stretch, "+" in a strip below) */
function plainClueFit() {
  const mid = document.querySelector('.gp-clue .gp-mid'),
    element = mid && mid.querySelector('.cbw');
  if (!element) return;
  const rect = mid.getBoundingClientRect();
  const W = BC * CU + CPAD * 2,
    H = BR * CU + CPAD * 2;
  const bot = !!(mid.parentElement && mid.parentElement.querySelector(':scope>.gp-bot')),
    fit = kqFitCalc(rect.width, rect.height - (bot ? 0 : 96)),
    sy = Math.abs(fit.sy - KQ_SY) <= 0.03 ? KQ_SY : fit.sy;
  mid.boardFit = fit.m;
  {
    const style = mid.style,
      jc = fit.m === 'g' ? 'flex-start' : '',
      pl = fit.m === 'g' ? '4px' : '',
      pb = fit.m === 'u' ? '52px' : '',
      zd = fit.m === 'f' ? 'none' : '';
    if (style.justifyContent !== jc) style.justifyContent = jc;
    if (style.paddingLeft !== pl) style.paddingLeft = pl;
    if (style.paddingBottom !== pb) style.paddingBottom = pb;
    if (style.getPropertyValue('--kqzd') !== zd) {
      if (zd) style.setProperty('--kqzd', zd);
      else style.removeProperty('--kqzd');
    }
  }
  element.style.width = Math.floor(W * fit.k) + 'px';
  element.style.height = Math.floor(H * fit.k * sy) + 'px';
  KQ_KS = { k: fit.k, sy };
  if (sy !== KQ_SY) {
    KQ_SY = sy;
    Saved.set('gn-clue-sy-' + innerWidth + 'x' + innerHeight, String(sy));
    requestAnimationFrame(() => {
      const game = cur();
      if (game && game.type === 'clue' && route.screen === 'game') render();
    });
  }
}
function kqFitNeed(element) {
  const mid = element.querySelector('.gp-mid'),
    bw = mid && mid.querySelector('.cbw');
  if (!bw) return false;
  const H = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
    pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  const h = Math.max(300, Math.floor(H - element.getBoundingClientRect().top - pb));
  if (
    Math.abs(h - parseFloat(element.style.height || 0)) > 1.5 &&
    document.documentElement.scrollHeight - innerHeight <= 0
  )
    return true;
  if (document.documentElement.scrollHeight - innerHeight > 0) return true;
  const rect = mid.getBoundingClientRect(),
    W = BC * CU + CPAD * 2,
    HH = BR * CU + CPAD * 2,
    F = kqFitCalc(rect.width, rect.height - (element.querySelector(':scope>.gp-bot') ? 0 : 96)),
    sy = Math.abs(F.sy - KQ_SY) <= 0.03 ? KQ_SY : F.sy;
  return (
    Math.abs(Math.floor(W * F.k) - parseFloat(bw.style.width || 0)) > 1.5 ||
    Math.abs(Math.floor(HH * F.k * sy) - parseFloat(bw.style.height || 0)) > 1.5 ||
    mid.boardFit !== F.m
  );
}
function kqFitKeep(element) {
  const mid = element.querySelector(':scope>.gp-mid'),
    box = mid && mid.querySelector(':scope>.cbw');
  if (!box || !box.style.width || !box.style.height || !mid.boardFit) return false;
  const style = mid.style,
    boardFit = mid.boardFit;
  return (
    style.paddingBottom === (boardFit === 'u' ? '52px' : '') &&
    style.paddingLeft === (boardFit === 'g' ? '4px' : '') &&
    style.getPropertyValue('--kqzd') === (boardFit === 'f' ? 'none' : '')
  );
}

/* Clue: tap-to-close overlays are clickable in iPhone WebKit */
{
  const kqNoop = () => {};
  document.addEventListener(
    'touchstart',
    event => {
      if (route.screen !== 'game') return;
      const game = cur();
      if (!game || game.type !== 'clue') return;
      const button = event.target && event.target.closest && event.target.closest('[data-act]');
      if (button && button.tagName !== 'BUTTON' && button.tagName.toLowerCase() !== 'svg' && !button.onclick)
        button.onclick = kqNoop;
    },
    { capture: true, passive: true },
  );
}

var KQ_VT = 2000,
  KQ_OPEN = 600,
  KQ_FSU = 0;
/* Rooms: a door within the roll. Hall: exactly the roll, no square twice, no pawn squares. */
const KQ_RC = new Map();
function kqReach(pos, roll, blocked) {
  roll = Math.max(1, Math.min(12, roll | 0));
  const bk = [...blocked].sort().join(','),
    key = pos + '|' + roll + '|' + bk;
  const hit = KQ_RC.get(key);
  if (hit) return hit;
  const rooms = new Set(),
    cells = new Set(),
    vis = new Uint8Array(BR * BC);
  let cur = -1;
  const DI =
    kqReach.DI ||
    (kqReach.DI = (() => {
      const a = [];
      for (const k in DOORS) {
        const [r, c] = k.split('_').map(Number);
        a[r * BC + c] = DOORS[k];
      }
      return a;
    })());
  const free = i => !blocked.has('x' + ((i / BC) | 0) + '_' + (i % BC));
  const dfs = (i, u) => {
    const d = DI[i];
    if (d) for (const ri of d) if (ri !== cur && u + 1 <= roll) rooms.add(ri);
    if (u === roll) {
      cells.add(((i / BC) | 0) + '_' + (i % BC));
      return;
    }
    vis[i] = 1;
    const r = (i / BC) | 0,
      c = i % BC;
    if (r > 0) {
      const j = i - BC;
      if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
    }
    if (r < BR - 1) {
      const j = i + BC;
      if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
    }
    if (c > 0) {
      const j = i - 1;
      if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
    }
    if (c < BC - 1) {
      const j = i + 1;
      if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
    }
    vis[i] = 0;
  };
  if (pos[0] === 'r') {
    cur = +pos.slice(1);
    ROOMS[cur].doors.forEach(([r, c]) => {
      const i = r * BC + c;
      if (free(i)) dfs(i, 1);
    });
  } else {
    const [r, c] = pos.slice(1).split('_').map(Number);
    dfs(r * BC + c, 0);
  }
  const out = { cells, rooms };
  if (KQ_RC.size > 40) KQ_RC.clear();
  KQ_RC.set(key, out);
  return out;
}
function kqPickLoad(game) {
  try {
    const v = JSON.parse(Visit.get('gn-clue-pick-' + game.id + '-' + me) || 'null');
    if (v && v.t === (game.turns || 0) && game.phase === 'suggest' && game.turn === me)
      return { s: v.s || undefined, w: v.w || undefined };
  } catch (error) {
    report(error);
  }
  return {};
}
function kqPickSave(game) {
  attempt(() => {
    const pick = ui.g.pick || {};
    Visit.set(
      'gn-clue-pick-' + game.id + '-' + me,
      JSON.stringify({ t: game.turns || 0, s: pick.s || null, w: pick.w || null }),
    );
  });
}
G.clue.resume = true;
/*
 * HUD faces. "Our characters": the face shows a mood for 2.6 s after a beat; classic pawns hop.
 * Presence dot on the other face.
 */
function kqBeat(game) {
  const L = (game.log || [])[0],
    A = (game.accs || [])[(game.accs || []).length - 1];
  let b = null;
  if (L && L.at) b = { at: L.at, by: L.by, from: L.from, kind: L.card ? 'shown' : 'none' };
  if (A && A.at && (!b || A.at > b.at)) b = { at: A.at, by: A.by, kind: A.correct ? 'solved' : 'wrong' };
  if (!b) return null;
  const age = Date.now() - b.at;
  return age >= 0 && age < 2600 ? b : null;
}
function kqMood(game, p) {
  const b = kqBeat(game);
  if (!b) return null;
  if (b.kind === 'solved') return b.by === p ? 'cheer' : 'shocked';
  if (b.kind === 'wrong') return b.by === p ? 'cry' : 'smug';
  if (b.kind === 'none') return b.by === p ? 'smug' : 'shocked';
  if (b.kind === 'shown') return b.by === p ? 'happy' : b.from === p ? 'pout' : null;
  return null;
}
function kqAv(game, p, pawn) {
  const m = kqMood(game, p),
    here =
      p !== me &&
      !practice &&
      (() => {
        try {
          return hereIn(game.id);
        } catch (_) {
          return false;
        }
      })();
  const dot = here ? `<em class="kqhere" aria-label="${esc(nameOf(p))} is here"></em>` : '';
  if (game.chm) {
    try {
      return `<span class="cav kqav kqface${m ? ' kqm' : ''}">${CH.mini(p, m || undefined)}${dot}</span>`;
    } catch (error) {
      report(error);
    }
  }
  return `<span class="cav kqav${m ? ' kqm' : ''}">${kqPawn(SUS_COL[+pawn.slice(1)])}${dot}</span>`;
}
let KQ_MT = 0;
function kqMoodTimer(game) {
  clearTimeout(KQ_MT);
  const b = kqBeat(game);
  if (!b) return;
  const left = 2650 - (Date.now() - b.at);
  KQ_MT = setTimeout(
    () => {
      const gameState = cur();
      if (gameState && gameState.id === game.id && route.screen === 'game' && !drag) render();
    },
    Math.max(60, left),
  );
}
/* a locked control answers */
function kqShake(el) {
  try {
    if (!el || !el.animate || LESS_MOTION) return;
    el.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-7px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(3px)' },
        { transform: 'translateX(-1px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 360, easing: 'ease-out' },
    );
  } catch (error) {
    report(error);
  }
}
function kqLocked(t, msg) {
  playEffect('tok', { pitch: 0.55, vol: 0.5 });
  kqBuzz(12);
  kqShake(t);
  if (msg) toast(msg);
}
/* one exit for every sheet close */
function kqSheetOut(element, from, fin) {
  if (!element || element.isLeaving) {
    return;
  }
  element.isLeaving = 1;
  const done = () => {
    if (element.isDone) return;
    element.isDone = 1;
    element.remove(); /* the page drawn next must not reuse the one that just slid away */
    fin();
  };
  playEffect('tick', { pitch: 0.7 });
  if (!element.animate || LESS_MOTION) {
    done();
    return;
  }
  element.style.pointerEvents = 'none';
  const a = element.animate([{ transform: `translateY(${from || 0}px)` }, { transform: 'translateY(105%)' }], {
    duration: 190,
    easing: 'cubic-bezier(.4,0,1,1)',
    fill: 'forwards',
  });
  a.onfinish = done;
  setTimeout(done, 260);
}
const kqOpenSheet = () => {
  const element = document.querySelector('#view>.gp-sheet.kqcards,#view>.gp-sheet.kqhelp,#view>.gp-sheet.kqcase');
  return element && element.getClientRects().length ? element : null;
};
const kqCloseAct = element =>
  element.classList.contains('kqcards')
    ? 'clue-cardsx'
    : element.classList.contains('kqhelp')
      ? 'clue-helpx'
      : 'clue-casex';

G.clue.act = function (action, t, game) {
  try {
    if (game && game.type === 'clue') {
      if (action === 'clue-cardsx' || action === 'clue-helpx' || action === 'clue-casex') {
        const sh = kqOpenSheet();
        if (sh && !(t && t.isFinish)) {
          kqSheetOut(sh, 0, () => {
            const gameState = cur();
            if (gameState && gameState.id === game.id) G.clue.act(action, { isFinish: 1, dataset: {} }, gameState);
          });
          return;
        }
        if (action === 'clue-casex') {
          ui.g.caseOpen = false;
          render();
          return;
        }
      }
      if (action === 'clue-revok') {
        const element = document.querySelector('#view>.creveal');
        if (element && element.firstSeenAt && performance.now() - element.firstSeenAt < 350) return;
      }
      if (action === 'clue-pickpawn' && t && t.getAttribute && t.getAttribute('aria-disabled') === 'true') {
        kqLocked(t, `Taken by ${nameOf(other(me))}. Pick another suspect`);
        return;
      }
      if (action === 'clue-accsure' && t && t.getAttribute && t.getAttribute('aria-disabled') === 'true') {
        const A = ui.g.acc || {};
        kqLocked(t, !A.s ? 'Pick a suspect first' : !A.w ? 'Pick a weapon too' : 'Pick a room too');
        return;
      }
      if (action === 'clue-ask' && t && t.getAttribute && t.getAttribute('aria-disabled') === 'true') {
        const pick = ui.g.pick || {};
        kqLocked(t, !pick.s ? 'Pick a suspect first' : 'Pick a weapon too');
        return;
      }
      if (action === 'clue-acok') {
        const u = kqAccU(game);
        if (u && !kqAccRv(game, u) && kqAccSee(game, u) && kqAccEl(u) >= 1000) {
          kqAccFire(game, u);
          return;
        }
      }
      if (action === 'clue-again') {
        const r = game.rematchId && games.find(x => x.id === game.rematchId && x.status !== 'done' && !x.archived);
        if (r) {
          playEffect('pop', { vol: 0.7 });
          go(r.id);
          return;
        }
        ui.rematchFrom = game.id;
      }
    }
  } catch (error) {
    report(error);
  }
  const r = G.clue.onTap(...arguments);
  attempt(() => {
    if (action === 'clue-pick' && game) kqPickSave(game);
  });
  return r;
};

/* outside tap and swipe down on the cards / help / case sheets */
{
  let od = null,
    swipe = null,
    eat = 0,
    ex = 0,
    ey = 0;
  document.addEventListener(
    'pointerdown',
    event => {
      od = null;
      swipe = null;
      if (route.screen !== 'game') return;
      const game = cur();
      if (!game || game.type !== 'clue') return;
      const element = kqOpenSheet();
      if (!element || element.isLeaving) return;
      const target = event.target;
      if (target && target.closest && target.closest('.gp-sheet') === element) {
        if (target.closest('button,a,input,[data-act]')) return;
        const rect = element.getBoundingClientRect();
        if (event.clientY - rect.top <= 56 && element.scrollTop <= 0)
          swipe = { sh: element, y: event.clientY, id: event.pointerId, t: performance.now(), dy: 0, on: 0 };
        return;
      }
      if (target && target.closest && (target.closest('.bar') || target.closest('#modal') || target.closest('.chres')))
        return;
      od = { sh: element, x: event.clientX, y: event.clientY, t: performance.now() };
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    event => {
      if (!swipe || event.pointerId !== swipe.id) return;
      const dy = Math.max(0, event.clientY - swipe.y);
      swipe.dy = dy;
      if (dy > 5 || swipe.on) {
        if (!swipe.on) {
          swipe.on = 1;
          swipe.sh.style.animation = 'none';
        }
        swipe.sh.style.transform = `translateY(${dy.toFixed(1)}px)`;
      }
    },
    true,
  );
  const onRelease = event => {
    try {
      if (swipe && event.pointerId === swipe.id) {
        const s = swipe;
        swipe = null;
        if (s.on) {
          const v = s.dy / Math.max(1, performance.now() - s.t);
          if (s.dy > 70 || (s.dy > 24 && v > 0.5)) {
            eat = performance.now();
            ex = event.clientX;
            ey = event.clientY;
            const game = cur();
            s.sh.style.transform = '';
            kqSheetOut(s.sh, s.dy, () => {
              const gameState = cur();
              if (gameState && game && gameState.id === game.id)
                G.clue.act(kqCloseAct(s.sh), { isFinish: 1, dataset: {} }, gameState);
            });
          } else {
            s.sh.style.transform = '';
            if (s.sh.animate && !LESS_MOTION)
              s.sh.animate([{ transform: `translateY(${s.dy}px)` }, { transform: 'translateY(0)' }], {
                duration: 200,
                easing: 'cubic-bezier(.2,.9,.3,1.2)',
              });
          }
        }
      }
      const offset = od;
      od = null;
      if (!offset || event.type !== 'pointerup') return;
      if (Math.hypot(event.clientX - offset.x, event.clientY - offset.y) > 12 || performance.now() - offset.t > 700)
        return;
      const game = cur();
      if (!game || game.type !== 'clue' || kqOpenSheet() !== offset.sh) return;
      eat = performance.now();
      ex = event.clientX;
      ey = event.clientY;
      kqSheetOut(offset.sh, 0, () => {
        const gameState = cur();
        if (gameState && gameState.id === game.id)
          G.clue.act(kqCloseAct(offset.sh), { isFinish: 1, dataset: {} }, gameState);
      });
    } catch (error) {
      report(error);
    }
  };
  document.addEventListener('pointerup', onRelease, true);
  document.addEventListener('pointercancel', onRelease, true);
  /* the click that follows the closing tap must not reach the board under the sheet */
  document.addEventListener(
    'click',
    event => {
      if (eat && performance.now() - eat < 450 && Math.hypot(event.clientX - ex, event.clientY - ey) < 24) {
        eat = 0;
        event.stopPropagation();
        event.preventDefault();
      }
    },
    true,
  );
}
/* the accusation's beats */
let KQ_AT = [],
  KQ_AF = '';
function kqAccFire(game, accusation) {
  const k = game.id + '|' + accusation.at;
  if (KQ_AF === k) return;
  KQ_AF = k;
  KQ_AT.forEach(clearTimeout);
  KQ_AT = [];
  const vt = kqAccVt(game, accusation);
  if (KQ_ACS === accusation.at) KQ_ACT = Math.min(KQ_ACT, performance.now() - vt);
  const id = game.id,
    at = accusation.at,
    live = () => {
      const game = cur();
      if (!game || game.id !== id || route.screen !== 'game') return null;
      const u = kqAccU(game);
      return u && u.at === at ? game : null;
    };
  if (live() && !drag) kqLite();
  if (accusation.correct) {
    if (live())
      requestAnimationFrame(() => {
        const element = document.querySelector('#view .kq-env .kq-verdict');
        if (element && !LESS_MOTION) sparkleOver(element, 12);
      });
    playSound('win');
    kqBuzz([20, 40, 20]);
    KQ_AT.push(
      setTimeout(() => {
        const c = live();
        if (c) {
          kqAccSeen(c, at);
          render();
        }
      }, 900),
    );
  } else {
    playSound('lose');
    kqBuzz(30);
  }
}
function kqAccArm(game, accusation) {
  if (accusation.at === -7 || KQ_ACS === accusation.at) return;
  KQ_ACS = accusation.at;
  KQ_ACT = performance.now();
  KQ_AT.forEach(clearTimeout);
  KQ_AT = [];
  KQ_AF = '';
  const see = kqAccSee(game, accusation),
    vt = kqAccVt(game, accusation),
    id = game.id,
    at = accusation.at;
  const live = () => {
    const game = cur();
    if (!game || game.id !== id || route.screen !== 'game') return null;
    const u = kqAccU(game);
    return u && u.at === at ? game : null;
  };
  const poke = () => {
    if (live() && !drag) kqLite();
  };
  const T = (f, d) => KQ_AT.push(setTimeout(f, d));
  [0, 150, 300, 450].forEach((d, i) => kqFx('ratchet', { vol: 0.55 + i * 0.06 }, d));
  if (see) {
    T(poke, KQ_OPEN);
    [0, 1, 2].forEach(j => {
      T(
        () => {
          if (KQ_AF) return;
          playEffect('tick', { pitch: 0.7, vol: 0.35 });
        },
        KQ_OPEN + j * 200,
      );
      T(
        () => {
          if (KQ_AF) return;
          playEffect('thwip', { vol: 0.7 });
        },
        KQ_OPEN + 450 + j * 200,
      );
    });
  } else {
    kqFx('ratchet', { vol: 0.85 }, 640);
    kqFx('ratchet', { vol: 0.9 }, 800);
  }
  T(() => {
    const c = live();
    if (c) kqAccFire(c, accusation);
    else KQ_AF = id + '|' + at;
  }, vt);
}
/* the landed dice sit on the centre block */
{
  const startTime = instead(kqTumble, function (element) {
    startTime(element);
    try {
      const box = element.querySelector('.gp-mid>.kq-roll:last-child'),
        roll = KQ_ROLL;
      if (!box || !roll) return;
      const mid = element.querySelector('.gp-mid'),
        bw = mid && mid.querySelector('.cbw'),
        board = clueK();
      if (!bw || !board) return;
      const offsetParent = box.offsetParent || mid,
        rect = offsetParent.getBoundingClientRect(),
        bounds = bw.getBoundingClientRect(),
        cx = bounds.left - rect.left + board.k * (CPAD + (CENTER.c + CENTER.w / 2) * CU),
        cy = bounds.top - rect.top + (board.ky || board.k) * (CPAD + (CENTER.r + CENTER.h / 2) * CU);
      box.style.cssText = `inset:auto;left:${(cx - 120).toFixed(1)}px;top:${(cy - 120).toFixed(1)}px;width:240px;height:240px;overflow:visible;align-content:center;justify-content:center`;
      box.style.setProperty(
        '--kqds',
        (roll.d && roll.d.length > 1
          ? Math.min(0.4, (CENTER.w * CU * board.k - 6) / 160)
          : Math.min(0.55, (CENTER.w * CU * board.k - 10) / 74)
        ).toFixed(3),
      );
      const el = performance.now() - roll.t0,
        land = () => {
          if (box.isConnected) box.classList.add('kqland');
        };
      if (el >= 560) land();
      else setTimeout(land, 560 - el);
    } catch (error) {
      report(error);
    }
  });
}
/* the plate type size follows the board scale (11.4 px on screen) */
function kqFsu(k) {
  return Math.max(6.4, Math.ceil((11.4 / Math.max(0.5, k)) * 10) / 10);
}
KQ_FSU = (() => {
  try {
    return kqFsu(kqFitCalc(innerWidth, innerHeight - 138 - 96).k);
  } catch (_) {
    return 7.4;
  }
})();
const KQ_HY = { CONSERVATORY: ['CONSERV-', 'ATORY'], BATHROOM: ['BATH-', 'ROOM'] };
function kqPlq(game, i) {
  const R = ROOMS[i],
    w = R.w * CU,
    full = cn(game, 'r' + i).toUpperCase(),
    SY = kqSYq(),
    FS = KQ_FSU || 7.4,
    AW = 0.74,
    max = w - 5,
    MINSQ = 0.84;
  const fits = t => t.length * FS * AW <= max / MINSQ;
  let pieces = [full];
  if (!fits(full)) {
    const sh = full.replace(/ ROOM$/, '');
    if (sh !== full && fits(sh)) pieces = [sh];
    else {
      const parts = sh.split(' ');
      if (parts.length > 1) {
        let b = null;
        for (let k = 1; k < parts.length; k++) {
          const a = parts.slice(0, k).join(' '),
            c = parts.slice(k).join(' '),
            m = Math.max(a.length, c.length);
          if (!b || m < b[0]) b = [m, a, c];
        }
        pieces = [b[1], b[2]];
        pieces = pieces.flatMap(piece => (fits(piece) ? [piece] : KQ_HY[piece] || [piece]));
        if (pieces.length > 2) pieces = [pieces[0], pieces.slice(1).join(' ')];
      } else pieces = KQ_HY[sh] || [sh];
    }
  }
  const L = Math.max(...pieces.map(piece => piece.length)),
    fs = FS,
    pad = 1.1,
    lh = fs * 1.0,
    ph = pad * 2 + lh * pieces.length,
    pw = Math.min(w - 2, L * fs * AW + 4);
  return {
    ln: pieces,
    fs,
    pad,
    lh,
    ph,
    pw,
    tl: t => (t.length * fs * AW > pw - 3 ? f1(pw - 3) : 0),
    y0: 1.2,
    bot: 1.2 + ph / SY,
  };
}
/* always fill, never pin left; the "+" is gone (pinch / double tap zoom) */
var KQ_SYMAX_ = 1.62;
function kqFitCalc(iw, ih) {
  const W = BC * CU + CPAD * 2,
    H = BR * CU + CPAD * 2;
  const k = Math.min((iw - 8) / W, (ih - 4) / H);
  const sf = Math.floor(((ih - 6) / (H * k)) * 50) / 50;
  return { k, sy: Math.max(1, Math.min(KQ_SYMAX_, sf)), m: 'f' };
}
{
  around(clueFit, (next, ...args) => {
    const r = next(...args);
    const K = KQ_KS;
    if (K && K.k) {
      const fs = kqFsu(K.k);
      if (Math.abs(fs - KQ_FSU) > 0.05) {
        KQ_FSU = fs;
        requestAnimationFrame(() => {
          const game = cur();
          if (game && game.type === 'clue' && route.screen === 'game') render();
        });
      }
    }
    return r;
  });
}
{
  around(kqArt, (next, game) => {
    const k0 = 'v4:' + (game.theme || 'manor') + ':' + kqSYq() + ':' + game.cats.r.join('|');
    const k1 = k0 + ':f' + KQ_FSU;
    if (KQ_ART[k1]) return KQ_ART[k1];
    delete KQ_ART[k0];
    const h = next(game);
    delete KQ_ART[k0];
    KQ_ART[k1] = h;
    return h;
  });
}
/* picker labels: soft hyphens in long single words */
const KQ_SOFT = { Candlestick: 'Candle­stick', Conservatory: 'Conserv­atory' };
const kqSoft = n =>
  String(n)
    .split(' ')
    .map(
      w =>
        KQ_SOFT[w] ||
        (w.length >= 10 ? w.slice(0, Math.ceil(w.length * 0.55)) + '­' + w.slice(Math.ceil(w.length * 0.55)) : w),
    )
    .join(' ');
{
  around(cluePickRow, (next, ...args) => {
    let h = next(...args);
    attempt(() => (h = h.replace(/<small>([^<]*)<\/small>/g, (m, t) => '<small>' + kqSoft(t) + '</small>')));
    return h;
  });
}
/* after every render: reveal start time, mood timer, help fade, presence */
{
  const after = G.clue.after;
  G.clue.after = function (game) {
    const r = after.apply(this, arguments);
    attempt(() => {
      const element = document.querySelector('#view>.creveal');
      if (element && !element.firstSeenAt) element.firstSeenAt = performance.now();
      kqMoodTimer(game);
      attempt(() => {
        const element = document.querySelector('#view .gp-clue');
        if (element && element.style.getPropertyValue('--kqpc') !== PCOL[me])
          element.style.setProperty('--kqpc', PCOL[me]);
      });
      const box = document.querySelector('#view>.gp-sheet.kqhelp');
      if (box) {
        const cue = () => {
          const more =
            box.scrollHeight > box.clientHeight + 2 && box.scrollTop + box.clientHeight < box.scrollHeight - 6;
          box.classList.toggle('kqmore', more);
        };
        if (!box.cueGiven) {
          box.cueGiven = 1;
          box.addEventListener('scroll', cue, { passive: true });
        }
        cue();
      }
    });
    return r;
  };
}
/* a dotted route from the pawn to the pressed target */
{
  around(kqPvPaint, (next, ...args) => {
    next(...args);
    try {
      const picked = KQ_PV;
      if (!picked || !picked.k) return;
      const element = document.querySelector('#view .cbw>.kqpv>svg');
      if (!element) return;
      const game = cur();
      if (!game) return;
      const from = pawnPos(game, me);
      if (!from) return;
      const path = cluePath(from, picked.k[0] === 'r' ? picked.k : picked.k);
      if (!path || path.length < 1) return;
      const pts = path.map(k => cellXY(k));
      if (from[0] === 'x') {
      } else {
        pts.unshift(roomMid(+from.slice(1)));
      }
      if (picked.k[0] === 'r') pts.push(roomMid(+picked.k.slice(1)));
      const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
      if (!element.querySelector('.kqroute'))
        element.insertAdjacentHTML('afterbegin', `<path class="kqroute" d="${d}" style="stroke:${PCOL[me]}"/>`);
    } catch (error) {
      report(error);
    }
  });
}
