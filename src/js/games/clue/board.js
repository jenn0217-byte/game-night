var KQ_SY = 1,
  KQ_KS = { k: 1.5, sy: 1 },
  KQ_TIPT = 0;
const KQ_SYMAX = 1.32;
/*
 * first guess before any layout (header 62 + player row 76 above the board, bottom bar 96 below), so
 * the board art is built once
 */
function kqSYest() {
  try {
    const v = +localStorage.getItem('gn-clue-sy-' + innerWidth + 'x' + innerHeight);
    if (v >= 1 && v <= KQ_SYMAX) return v;
  } catch (e) {
    report(e);
  }
  try {
    return kqFitCalc(innerWidth, innerHeight - 138 - 96).sy;
  } catch (_) {
    return 1;
  }
}
KQ_SY = kqSYest();
addEventListener('resize', () => {
  const c = cur();
  if (!c || c.type !== 'clue' || route.screen !== 'game') KQ_SY = kqSYest();
});
function kqSYq() {
  return KQ_SY;
}
/* 1: in Clue a toast is shown in the status pill (one status spot) */
{
  around(toast, (next, ...args) => {
    const [m] = args;
    try {
      const g = cur();
      if (g && g.type === 'clue' && route.screen === 'game' && document.querySelector('#view .gp-clue .gp-pill')) {
        ui.g.kqTip = { m: String(m), u: Date.now() + 2600 };
        clearTimeout(KQ_TIPT);
        /*
         * the pill is patched in place (no extra render in the tap / hand-off task); the view draws
         * the same markup until it expires
         */
        const pl = document.querySelector('#view .gp-clue .gp-pill');
        if (pl) pl.innerHTML = '<span class="kqtip">' + esc(ui.g.kqTip.m) + '</span>';
        KQ_TIPT = setTimeout(() => {
          const c = cur();
          if (c && c.type === 'clue' && route.screen === 'game' && ui.g.kqTip) render();
        }, 2650);
        return;
      }
    } catch (e) {
      report(e);
    }
    return next(...args);
  });
}
/* 7: small plate at the top edge of the room (plate units are screen-proportional: the plate group is counter-scaled) */
/* 6: every token in a room gets its own cell of a grid under the plate (sizes are the on-screen token sizes) */
function clueSpots(g) {
  const out = {},
    KS = KQ_KS || { k: 1.5, sy: 1 },
    k = KS.k || 1.5,
    ky = k * (KS.sy || 1),
    own = s => P.some(p => g.who && g.who[p] === s);
  ROOMS.forEach((R, i) => {
    const id = 'r' + i,
      x = CPAD + R.c * CU,
      y = CPAD + R.r * CU,
      w = R.w * CU,
      h = R.h * CU;
    const ps = Object.keys(g.tok)
        .filter(s => g.tok[s] === id)
        .sort(),
      ws = Object.keys(g.wpn || {})
        .filter(w2 => g.wpn[w2] === id)
        .sort();
    const it = [...ps.filter(own), ...ps.filter(s => !own(s)), ...ws];
    if (!it.length) return;
    const t0 = y + kqPlq(g, i).bot + 1,
      l = x + 2.5,
      FW = w - 5,
      FH = y + h - 2 - t0;
    const sz = t => (t[0] === 'w' ? [22 / k, 22 / ky] : own(t) ? [31 / k, 31 / ky] : [21 / k, 29 / ky]);
    const n = it.length,
      mw = Math.max(...it.map(t => sz(t)[0])),
      mh = Math.max(...it.map(t => sz(t)[1]));
    let B = null;
    for (let c = 1; c <= n; c++) {
      const rows = Math.ceil(n / c),
        f = Math.min(FW / c / mw, FH / rows / mh);
      if (!B || f > B.f + 1e-6) B = { c, rows, f };
    }
    const sc = Math.max(0.6, Math.min(1, B.f)),
      cw = Math.min(FW / B.c, mw * 1.3),
      ch = Math.min(FH / B.rows, mh * 1.12),
      top = t0 + (FH - ch * B.rows) / 2;
    it.forEach((t, j) => {
      const rw = Math.floor(j / B.c),
        cl = j % B.c,
        inR = Math.min(B.c, n - rw * B.c),
        x0 = l + (FW - inR * cw) / 2;
      out[t] = [x0 + cl * cw + cw / 2, top + rw * ch + ch / 2, sc];
    });
  });
  Object.keys(g.tok).forEach(s => {
    const v = g.tok[s];
    if (v[0] === 'x') {
      const [x, y] = cellXY(v.slice(1));
      out[s] = [x, y];
    }
  });
  return out;
}
function clueK() {
  const sv = document.getElementById('clue-svg');
  if (!sv) return null;
  const bw = sv.parentElement,
    W = BC * CU + CPAD * 2,
    H = BR * CU + CPAD * 2;
  if (bw && bw.classList.contains('cbw')) {
    const w = parseFloat(bw.style.width),
      h = parseFloat(bw.style.height);
    if (w > 0) return { k: w / W, ky: h > 0 ? h / H : w / W, ox: 0, oy: 0 };
  }
  const r = sv.getBoundingClientRect(),
    q = sv.parentElement.getBoundingClientRect();
  return { k: r.width / W, ky: r.height / H, ox: r.left - q.left, oy: r.top - q.top };
}
/* 8: the board fills the height (stretched cells, art counter-scaled); g = short screen (board left, "+" beside it),
   f = filled (no strip: "+" hidden, pinch / double tap), u = very tall screen (max stretch, "+" in a strip below) */
function plainClueFit() {
  const mid = document.querySelector('.gp-clue .gp-mid'),
    bw = mid && mid.querySelector('.cbw');
  if (!bw) return;
  const r = mid.getBoundingClientRect();
  const W = BC * CU + CPAD * 2,
    H = BR * CU + CPAD * 2;
  const bot = !!(mid.parentElement && mid.parentElement.querySelector(':scope>.gp-bot')),
    F = kqFitCalc(r.width, r.height - (bot ? 0 : 96)),
    sy = Math.abs(F.sy - KQ_SY) <= 0.03 ? KQ_SY : F.sy;
  mid.__kqf = F.m;
  {
    const ms = mid.style,
      jc = F.m === 'g' ? 'flex-start' : '',
      pl = F.m === 'g' ? '4px' : '',
      pb = F.m === 'u' ? '52px' : '',
      zd = F.m === 'f' ? 'none' : '';
    if (ms.justifyContent !== jc) ms.justifyContent = jc;
    if (ms.paddingLeft !== pl) ms.paddingLeft = pl;
    if (ms.paddingBottom !== pb) ms.paddingBottom = pb;
    if (ms.getPropertyValue('--kqzd') !== zd) {
      if (zd) ms.setProperty('--kqzd', zd);
      else ms.removeProperty('--kqzd');
    }
  }
  bw.style.width = Math.floor(W * F.k) + 'px';
  bw.style.height = Math.floor(H * F.k * sy) + 'px';
  KQ_KS = { k: F.k, sy };
  if (sy !== KQ_SY) {
    KQ_SY = sy;
    try {
      localStorage.setItem('gn-clue-sy-' + innerWidth + 'x' + innerHeight, String(sy));
    } catch (e) {
      report(e);
    }
    requestAnimationFrame(() => {
      const c = cur();
      if (c && c.type === 'clue' && route.screen === 'game') render();
    });
  }
}
function kqFitNeed(sc) {
  const mid = sc.querySelector('.gp-mid'),
    bw = mid && mid.querySelector('.cbw');
  if (!bw) return false;
  const H = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
    pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  const h = Math.max(300, Math.floor(H - sc.getBoundingClientRect().top - pb));
  if (Math.abs(h - parseFloat(sc.style.height || 0)) > 1.5 && document.documentElement.scrollHeight - innerHeight <= 0)
    return true;
  if (document.documentElement.scrollHeight - innerHeight > 0) return true;
  const r = mid.getBoundingClientRect(),
    W = BC * CU + CPAD * 2,
    HH = BR * CU + CPAD * 2,
    F = kqFitCalc(r.width, r.height - (sc.querySelector(':scope>.gp-bot') ? 0 : 96)),
    sy = Math.abs(F.sy - KQ_SY) <= 0.03 ? KQ_SY : F.sy;
  return (
    Math.abs(Math.floor(W * F.k) - parseFloat(bw.style.width || 0)) > 1.5 ||
    Math.abs(Math.floor(HH * F.k * sy) - parseFloat(bw.style.height || 0)) > 1.5 ||
    mid.__kqf !== F.m
  );
}
function kqFitKeep(sc) {
  const mid = sc.querySelector(':scope>.gp-mid'),
    bw = mid && mid.querySelector(':scope>.cbw');
  if (!bw || !bw.style.width || !bw.style.height || !mid.__kqf) return false;
  const ms = mid.style,
    f = mid.__kqf;
  return (
    ms.paddingBottom === (f === 'u' ? '52px' : '') &&
    ms.paddingLeft === (f === 'g' ? '4px' : '') &&
    ms.getPropertyValue('--kqzd') === (f === 'f' ? 'none' : '')
  );
}

/* Clue: tap-to-close overlays are clickable in iPhone WebKit */
{
  const kqNoop = () => {};
  document.addEventListener(
    'touchstart',
    e => {
      try {
        if (route.screen !== 'game') return;
        const g = cur();
        if (!g || g.type !== 'clue') return;
        const b = e.target && e.target.closest && e.target.closest('[data-act]');
        if (b && b.tagName !== 'BUTTON' && b.tagName.toLowerCase() !== 'svg' && !b.onclick) b.onclick = kqNoop;
      } catch (e) {
        report(e);
      }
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
function kqPickLoad(g) {
  try {
    const v = JSON.parse(sessionStorage.getItem('gn-clue-pick-' + g.id + '-' + me) || 'null');
    if (v && v.t === (g.turns || 0) && g.phase === 'suggest' && g.turn === me)
      return { s: v.s || undefined, w: v.w || undefined };
  } catch (e) {
    report(e);
  }
  return {};
}
function kqPickSave(g) {
  try {
    const p = ui.g.pick || {};
    sessionStorage.setItem(
      'gn-clue-pick-' + g.id + '-' + me,
      JSON.stringify({ t: g.turns || 0, s: p.s || null, w: p.w || null }),
    );
  } catch (e) {
    report(e);
  }
}
G.clue.resume = true;
/*
 * HUD faces. "Our characters": the face shows a mood for 2.6 s after a beat; classic pawns hop.
 * Presence dot on the other face.
 */
function kqBeat(g) {
  const L = (g.log || [])[0],
    A = (g.accs || [])[(g.accs || []).length - 1];
  let b = null;
  if (L && L.at) b = { at: L.at, by: L.by, from: L.from, kind: L.card ? 'shown' : 'none' };
  if (A && A.at && (!b || A.at > b.at)) b = { at: A.at, by: A.by, kind: A.correct ? 'solved' : 'wrong' };
  if (!b) return null;
  const age = Date.now() - b.at;
  return age >= 0 && age < 2600 ? b : null;
}
function kqMood(g, p) {
  const b = kqBeat(g);
  if (!b) return null;
  if (b.kind === 'solved') return b.by === p ? 'cheer' : 'shocked';
  if (b.kind === 'wrong') return b.by === p ? 'cry' : 'smug';
  if (b.kind === 'none') return b.by === p ? 'smug' : 'shocked';
  if (b.kind === 'shown') return b.by === p ? 'happy' : b.from === p ? 'pout' : null;
  return null;
}
function kqAv(g, p, pawn) {
  const m = kqMood(g, p),
    here =
      p !== me &&
      !practice &&
      (() => {
        try {
          return hereIn(g.id);
        } catch (_) {
          return false;
        }
      })();
  const dot = here ? `<em class="kqhere" aria-label="${esc(nameOf(p))} is here"></em>` : '';
  if (g.chm) {
    try {
      return `<span class="cav kqav kqface${m ? ' kqm' : ''}">${CH.mini(p, m || undefined)}${dot}</span>`;
    } catch (e) {
      report(e);
    }
  }
  return `<span class="cav kqav${m ? ' kqm' : ''}">${kqPawn(SUS_COL[+pawn.slice(1)])}${dot}</span>`;
}
let KQ_MT = 0;
function kqMoodTimer(g) {
  clearTimeout(KQ_MT);
  const b = kqBeat(g);
  if (!b) return;
  const left = 2650 - (Date.now() - b.at);
  KQ_MT = setTimeout(
    () => {
      const c = cur();
      if (c && c.id === g.id && route.screen === 'game' && !drag) render();
    },
    Math.max(60, left),
  );
}
/* a locked control answers */
function kqShake(el) {
  try {
    if (!el || !el.animate || GN_RM) return;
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
  } catch (e) {
    report(e);
  }
}
function kqLocked(t, msg) {
  try {
    gnFx('tok', { pitch: 0.55, vol: 0.5 });
  } catch (e) {
    report(e);
  }
  kqBuzz(12);
  kqShake(t);
  if (msg) toast(msg);
}
/* one exit for every sheet close */
function kqSheetOut(sh, from, fin) {
  if (!sh || sh.__out) {
    return;
  }
  sh.__out = 1;
  const done = () => {
    if (sh.__done) return;
    sh.__done = 1;
    fin();
  };
  try {
    gnFx('tick', { pitch: 0.7 });
  } catch (e) {
    report(e);
  }
  if (!sh.animate || GN_RM) {
    done();
    return;
  }
  sh.style.pointerEvents = 'none';
  const a = sh.animate([{ transform: `translateY(${from || 0}px)` }, { transform: 'translateY(105%)' }], {
    duration: 190,
    easing: 'cubic-bezier(.4,0,1,1)',
    fill: 'forwards',
  });
  a.onfinish = done;
  setTimeout(done, 260);
}
const kqOpenSheet = () => {
  const e = document.querySelector('#view>.gp-sheet.kqcards,#view>.gp-sheet.kqhelp,#view>.gp-sheet.kqcase');
  return e && e.getClientRects().length ? e : null;
};
const kqCloseAct = sh =>
  sh.classList.contains('kqcards') ? 'clue-cardsx' : sh.classList.contains('kqhelp') ? 'clue-helpx' : 'clue-casex';
{
  const a0 = G.clue.act;
  G.clue.act = function (a, t, g) {
    try {
      if (g && g.type === 'clue') {
        if (a === 'clue-cardsx' || a === 'clue-helpx' || a === 'clue-casex') {
          const sh = kqOpenSheet();
          if (sh && !(t && t.__kqfin)) {
            kqSheetOut(sh, 0, () => {
              const c = cur();
              if (c && c.id === g.id) G.clue.act(a, { __kqfin: 1, dataset: {} }, c);
            });
            return;
          }
          if (a === 'clue-casex') {
            ui.g.caseOpen = false;
            render();
            return;
          }
        }
        if (a === 'clue-revok') {
          const el = document.querySelector('#view>.creveal');
          if (el && el.firstSeenAt && performance.now() - el.firstSeenAt < 350) return;
        }
        if (a === 'clue-pickpawn' && t && t.getAttribute && t.getAttribute('aria-disabled') === 'true') {
          kqLocked(t, `Taken by ${nameOf(other(me))}. Pick another suspect`);
          return;
        }
        if (a === 'clue-accsure' && t && t.getAttribute && t.getAttribute('aria-disabled') === 'true') {
          const A = ui.g.acc || {};
          kqLocked(t, !A.s ? 'Pick a suspect first' : !A.w ? 'Pick a weapon too' : 'Pick a room too');
          return;
        }
        if (a === 'clue-ask' && t && t.getAttribute && t.getAttribute('aria-disabled') === 'true') {
          const p = ui.g.pick || {};
          kqLocked(t, !p.s ? 'Pick a suspect first' : 'Pick a weapon too');
          return;
        }
        if (a === 'clue-acok') {
          const u = kqAccU(g);
          if (u && !kqAccRv(g, u) && kqAccSee(g, u) && kqAccEl(u) >= 1000) {
            kqAccFire(g, u);
            return;
          }
        }
        if (a === 'clue-again') {
          const r = g.rematchId && games.find(x => x.id === g.rematchId && x.status !== 'done' && !x.archived);
          if (r) {
            try {
              gnFx('pop', { vol: 0.7 });
            } catch (e) {
              report(e);
            }
            go(r.id);
            return;
          }
          ui.rematchFrom = g.id;
        }
      }
    } catch (e) {
      report(e);
    }
    const r = a0.apply(this, arguments);
    try {
      if (a === 'clue-pick' && g) kqPickSave(g);
    } catch (e) {
      report(e);
    }
    return r;
  };
}
/* outside tap and swipe down on the cards / help / case sheets */
{
  let od = null,
    sw = null,
    eat = 0,
    ex = 0,
    ey = 0;
  document.addEventListener(
    'pointerdown',
    e => {
      od = null;
      sw = null;
      try {
        if (route.screen !== 'game') return;
        const g = cur();
        if (!g || g.type !== 'clue') return;
        const sh = kqOpenSheet();
        if (!sh || sh.__out) return;
        const t = e.target;
        if (t && t.closest && t.closest('.gp-sheet') === sh) {
          if (t.closest('button,a,input,[data-act]')) return;
          const r = sh.getBoundingClientRect();
          if (e.clientY - r.top <= 56 && sh.scrollTop <= 0)
            sw = { sh, y: e.clientY, id: e.pointerId, t: performance.now(), dy: 0, on: 0 };
          return;
        }
        if (t && t.closest && (t.closest('.bar') || t.closest('#modal') || t.closest('.chres'))) return;
        od = { sh, x: e.clientX, y: e.clientY, t: performance.now() };
      } catch (e) {
        report(e);
      }
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (!sw || e.pointerId !== sw.id) return;
      const dy = Math.max(0, e.clientY - sw.y);
      sw.dy = dy;
      if (dy > 5 || sw.on) {
        if (!sw.on) {
          sw.on = 1;
          sw.sh.style.animation = 'none';
        }
        sw.sh.style.transform = `translateY(${dy.toFixed(1)}px)`;
      }
    },
    true,
  );
  const up = e => {
    try {
      if (sw && e.pointerId === sw.id) {
        const s = sw;
        sw = null;
        if (s.on) {
          const v = s.dy / Math.max(1, performance.now() - s.t);
          if (s.dy > 70 || (s.dy > 24 && v > 0.5)) {
            eat = performance.now();
            ex = e.clientX;
            ey = e.clientY;
            const g = cur();
            s.sh.style.transform = '';
            kqSheetOut(s.sh, s.dy, () => {
              const c = cur();
              if (c && g && c.id === g.id) G.clue.act(kqCloseAct(s.sh), { __kqfin: 1, dataset: {} }, c);
            });
          } else {
            s.sh.style.transform = '';
            if (s.sh.animate && !GN_RM)
              s.sh.animate([{ transform: `translateY(${s.dy}px)` }, { transform: 'translateY(0)' }], {
                duration: 200,
                easing: 'cubic-bezier(.2,.9,.3,1.2)',
              });
          }
        }
      }
      const o = od;
      od = null;
      if (!o || e.type !== 'pointerup') return;
      if (Math.hypot(e.clientX - o.x, e.clientY - o.y) > 12 || performance.now() - o.t > 700) return;
      const g = cur();
      if (!g || g.type !== 'clue' || kqOpenSheet() !== o.sh) return;
      eat = performance.now();
      ex = e.clientX;
      ey = e.clientY;
      kqSheetOut(o.sh, 0, () => {
        const c = cur();
        if (c && c.id === g.id) G.clue.act(kqCloseAct(o.sh), { __kqfin: 1, dataset: {} }, c);
      });
    } catch (e) {
      report(e);
    }
  };
  document.addEventListener('pointerup', up, true);
  document.addEventListener('pointercancel', up, true);
  /* the click that follows the closing tap must not reach the board under the sheet */
  document.addEventListener(
    'click',
    e => {
      if (eat && performance.now() - eat < 450 && Math.hypot(e.clientX - ex, e.clientY - ey) < 24) {
        eat = 0;
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
}
/* the accusation's beats */
let KQ_AT = [],
  KQ_AF = '';
function kqAccFire(g, a) {
  const k = g.id + '|' + a.at;
  if (KQ_AF === k) return;
  KQ_AF = k;
  KQ_AT.forEach(clearTimeout);
  KQ_AT = [];
  const vt = kqAccVt(g, a);
  if (KQ_ACS === a.at) KQ_ACT = Math.min(KQ_ACT, performance.now() - vt);
  const id = g.id,
    at = a.at,
    live = () => {
      const c = cur();
      if (!c || c.id !== id || route.screen !== 'game') return null;
      const u = kqAccU(c);
      return u && u.at === at ? c : null;
    };
  if (live() && !drag) kqLite();
  if (a.correct) {
    if (live())
      requestAnimationFrame(() => {
        try {
          const v = document.querySelector('#view .kq-env .kq-verdict');
          if (v && !GN_RM) gnSparkle(v, 12);
        } catch (e) {
          report(e);
        }
      });
    kqVerdictSnd(true);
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
    kqVerdictSnd(false);
    kqBuzz(30);
  }
}
function kqVerdictSnd(win) {
  try {
    const K = window.__gnK;
    if (K && K.B && K.B[win ? 'k_win' : 'k_lose']) {
      gnSfx(win ? 'win' : 'lose');
      return;
    }
  } catch (e) {
    report(e);
  }
  try {
    if (win) {
      gnFx('note', { pitch: 1.19, vol: 0.8 });
      setTimeout(() => gnFx('note', { pitch: 1.5, vol: 0.8 }), 120);
      setTimeout(() => gnFx('note', { pitch: 2, vol: 0.8 }), 240);
    } else {
      gnFx('note', { pitch: 0.7, vol: 0.8 });
      setTimeout(() => {
        gnFx('note', { pitch: 0.53, vol: 0.8 });
        gnFx('thunk', { vol: 0.5 });
      }, 190);
    }
  } catch (e) {
    report(e);
  }
}
function kqAccArm(g, a) {
  if (a.at === -7 || KQ_ACS === a.at) return;
  KQ_ACS = a.at;
  KQ_ACT = performance.now();
  KQ_AT.forEach(clearTimeout);
  KQ_AT = [];
  KQ_AF = '';
  const see = kqAccSee(g, a),
    vt = kqAccVt(g, a),
    id = g.id,
    at = a.at;
  const live = () => {
    const c = cur();
    if (!c || c.id !== id || route.screen !== 'game') return null;
    const u = kqAccU(c);
    return u && u.at === at ? c : null;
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
          gnFx('tick', { pitch: 0.7, vol: 0.35 });
        },
        KQ_OPEN + j * 200,
      );
      T(
        () => {
          if (KQ_AF) return;
          gnFx('thwip', { vol: 0.7 });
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
    if (c) kqAccFire(c, a);
    else KQ_AF = id + '|' + at;
  }, vt);
}
/* the landed dice sit on the centre block */
{
  const t0 = instead(kqTumble, function (sc) {
    t0(sc);
    try {
      const o = sc.querySelector('.gp-mid>.kq-roll:last-child'),
        R = KQ_ROLL;
      if (!o || !R) return;
      const mid = sc.querySelector('.gp-mid'),
        bw = mid && mid.querySelector('.cbw'),
        K = clueK();
      if (!bw || !K) return;
      const op = o.offsetParent || mid,
        mr = op.getBoundingClientRect(),
        br = bw.getBoundingClientRect(),
        cx = br.left - mr.left + K.k * (CPAD + (CENTER.c + CENTER.w / 2) * CU),
        cy = br.top - mr.top + (K.ky || K.k) * (CPAD + (CENTER.r + CENTER.h / 2) * CU);
      o.style.cssText = `inset:auto;left:${(cx - 120).toFixed(1)}px;top:${(cy - 120).toFixed(1)}px;width:240px;height:240px;overflow:visible;align-content:center;justify-content:center`;
      o.style.setProperty(
        '--kqds',
        (R.d && R.d.length > 1
          ? Math.min(0.4, (CENTER.w * CU * K.k - 6) / 160)
          : Math.min(0.55, (CENTER.w * CU * K.k - 10) / 74)
        ).toFixed(3),
      );
      const el = performance.now() - R.t0,
        land = () => {
          if (o.isConnected) o.classList.add('kqland');
        };
      if (el >= 560) land();
      else setTimeout(land, 560 - el);
    } catch (e) {
      report(e);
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
function kqPlq(g, i) {
  const R = ROOMS[i],
    w = R.w * CU,
    full = cn(g, 'r' + i).toUpperCase(),
    SY = kqSYq(),
    FS = KQ_FSU || 7.4,
    AW = 0.74,
    max = w - 5,
    MINSQ = 0.84;
  const fits = t => t.length * FS * AW <= max / MINSQ;
  let ln = [full];
  if (!fits(full)) {
    const sh = full.replace(/ ROOM$/, '');
    if (sh !== full && fits(sh)) ln = [sh];
    else {
      const ws = sh.split(' ');
      if (ws.length > 1) {
        let b = null;
        for (let k = 1; k < ws.length; k++) {
          const a = ws.slice(0, k).join(' '),
            c = ws.slice(k).join(' '),
            m = Math.max(a.length, c.length);
          if (!b || m < b[0]) b = [m, a, c];
        }
        ln = [b[1], b[2]];
        ln = ln.flatMap(t => (fits(t) ? [t] : KQ_HY[t] || [t]));
        if (ln.length > 2) ln = [ln[0], ln.slice(1).join(' ')];
      } else ln = KQ_HY[sh] || [sh];
    }
  }
  const L = Math.max(...ln.map(t => t.length)),
    fs = FS,
    pad = 1.1,
    lh = fs * 1.0,
    ph = pad * 2 + lh * ln.length,
    pw = Math.min(w - 2, L * fs * AW + 4);
  return {
    ln,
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
    try {
      const K = KQ_KS;
      if (K && K.k) {
        const fs = kqFsu(K.k);
        if (Math.abs(fs - KQ_FSU) > 0.05) {
          KQ_FSU = fs;
          requestAnimationFrame(() => {
            const c = cur();
            if (c && c.type === 'clue' && route.screen === 'game') render();
          });
        }
      }
    } catch (e) {
      report(e);
    }
    return r;
  });
}
{
  around(kqArt, (next, g) => {
    const k0 = 'v4:' + (g.theme || 'manor') + ':' + kqSYq() + ':' + g.cats.r.join('|');
    const k1 = k0 + ':f' + KQ_FSU;
    if (KQ_ART[k1]) return KQ_ART[k1];
    delete KQ_ART[k0];
    const h = next(g);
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
    const [g, cat, sel, act, k] = args;
    let h = next(...args);
    try {
      h = h.replace(/<small>([^<]*)<\/small>/g, (m, t) => '<small>' + kqSoft(t) + '</small>');
    } catch (e) {
      report(e);
    }
    return h;
  });
}
/* after every render: reveal start time, mood timer, help fade, presence */
{
  const af = G.clue.after;
  G.clue.after = function (g) {
    const r = af.apply(this, arguments);
    try {
      const rv = document.querySelector('#view>.creveal');
      if (rv && !rv.firstSeenAt) rv.firstSeenAt = performance.now();
      kqMoodTimer(g);
      try {
        const sc = document.querySelector('#view .gp-clue');
        if (sc && sc.style.getPropertyValue('--kqpc') !== PCOL[me]) sc.style.setProperty('--kqpc', PCOL[me]);
      } catch (e) {
        report(e);
      }
      const hp = document.querySelector('#view>.gp-sheet.kqhelp');
      if (hp) {
        const cue = () => {
          const more = hp.scrollHeight > hp.clientHeight + 2 && hp.scrollTop + hp.clientHeight < hp.scrollHeight - 6;
          hp.classList.toggle('kqmore', more);
        };
        if (!hp.__cue) {
          hp.__cue = 1;
          hp.addEventListener('scroll', cue, { passive: true });
        }
        cue();
      }
    } catch (e) {
      report(e);
    }
    return r;
  };
}
/* a dotted route from the pawn to the pressed target */
{
  around(kqPvPaint, (next, ...args) => {
    next(...args);
    try {
      const P = KQ_PV;
      if (!P || !P.k) return;
      const el = document.querySelector('#view .cbw>.kqpv>svg');
      if (!el) return;
      const g = cur();
      if (!g) return;
      const from = pawnPos(g, me);
      if (!from) return;
      const path = cluePath(from, P.k[0] === 'r' ? P.k : P.k);
      if (!path || path.length < 1) return;
      const pts = path.map(k => cellXY(k));
      if (from[0] === 'x') {
      } else {
        pts.unshift(roomMid(+from.slice(1)));
      }
      if (P.k[0] === 'r') pts.push(roomMid(+P.k.slice(1)));
      const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
      if (!el.querySelector('.kqroute'))
        el.insertAdjacentHTML('afterbegin', `<path class="kqroute" d="${d}" style="stroke:${PCOL[me]}"/>`);
    } catch (e) {
      report(e);
    }
  });
}
