/* real-app shell: settings, splash, slide transitions, swipe back, connection banner, profile cards, achievements, holiday looks */
/* Rhythm Rock / Arrow Dance: Play always reachable. The song list scrolls by itself. */
(function () {
  const H = document.documentElement;
  function rkFit() {
    const sc = document.querySelector('#view .tsc.arcsc'),
      card = sc && sc.querySelector('.arccard');
    H.classList.remove('rk-tight', 'rk-tight2', 'rk-tight3');
    if (!card || !card.querySelector('[data-act=rock-play],[data-act=dance-play]')) {
      if (card) card.classList.remove('rkfit');
      if (sc) sc.style.height = '';
      return;
    }
    const f = card.querySelector('.field.rksong'),
      o = f && f.querySelector('.opts');
    const vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      pb = parseFloat(getComputedStyle(H).paddingBottom) || 0;
    const hgt = Math.max(260, Math.floor(vh - sc.getBoundingClientRect().top - pb));
    sc.style.minHeight = hgt + 'px';
    sc.style.height = hgt + 'px';
    card.classList.add('rkfit');
    const over = () => card.scrollHeight - card.clientHeight;
    if (!o) {
      if (over() > 0) H.classList.add('rk-tight');
      if (over() > 0) H.classList.add('rk-tight2');
      if (over() > 0) H.classList.add('rk-tight3');
      return;
    }
    o.style.maxHeight = '';
    if (!f.querySelector('.rkhint')) {
      const d = document.createElement('div');
      d.className = 'rkhint';
      d.textContent = 'Scroll for more songs';
      f.appendChild(d);
    }
    const squeeze = min => {
      const ex = over();
      if (ex > 0) o.style.maxHeight = Math.max(min, o.offsetHeight - ex - 2) + 'px';
    };
    squeeze(150);
    if (over() > 0) {
      H.classList.add('rk-tight');
      o.style.maxHeight = '';
      squeeze(120);
    }
    if (over() > 0) {
      H.classList.add('rk-tight2');
      o.style.maxHeight = '';
      squeeze(110);
    }
    if (over() > 0) {
      H.classList.add('rk-tight3');
      o.style.maxHeight = '';
      squeeze(84);
    }
    const more = o.scrollHeight > o.clientHeight + 2;
    o.classList.toggle('rkmore', more && o.scrollTop + o.clientHeight < o.scrollHeight - 4);
    f.querySelector('.rkhint').style.display = more ? '' : 'none';
    if (!o.__rk) {
      o.__rk = 1;
      o.addEventListener(
        'scroll',
        () => o.classList.toggle('rkmore', o.scrollTop + o.clientHeight < o.scrollHeight - 4),
        { passive: true },
      );
    }
  }
  window.__rkFit = rkFit;
  for (const k of ['rock', 'dance']) {
    const T = G[k];
    if (!T || T.__rkfit) continue;
    T.__rkfit = 1;
    const a0 = T.after;
    T.after = function () {
      const r = a0 ? a0.apply(this, arguments) : undefined;
      try {
        rkFit();
      } catch (e) {
        report(e);
      }
      setTimeout(() => {
        try {
          rkFit();
        } catch (e) {
          report(e);
        }
      }, 300);
      setTimeout(() => {
        try {
          rkFit();
        } catch (e) {
          report(e);
        }
      }, 1200);
      return r;
    };
  }
  let rt = 0;
  const re = () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      try {
        rkFit();
      } catch (e) {
        report(e);
      }
    }, 120);
  };
  addEventListener('resize', re);
  addEventListener('orientationchange', re);
  if (window.visualViewport) visualViewport.addEventListener('resize', re);
})();
const GN_VER = '__VERSION__';
/* achievements, worked out from finished games (nothing extra stored) */
const ACH = [
  ['first', '🏆', 'First win', 'Win any game', (w, all, p) => w.length >= 1],
  ['hat', '🎩', 'Hat trick', 'Win 3 in a row', (w, all, p) => achStreak(all, p).best >= 3],
  ['fire', '🔥', 'On fire', 'Win 5 in a row', (w, all, p) => achStreak(all, p).best >= 5],
  ['ten', '🔟', 'Ten wins', 'Win 10 games', w => w.length >= 10],
  ['fifty', '💯', 'Fifty wins', 'Win 50 games', w => w.length >= 50],
  ['collector', '🎲', 'Collector', 'Win 5 different games', w => new Set(w.map(g => g.type)).size >= 5],
  ['allstar', '🌟', 'All-star', 'Win 12 different games', w => new Set(w.map(g => g.type)).size >= 12],
  ['detective', '🔍', 'Detective', 'Solve a game of Clue', w => w.some(g => g.type === 'clue')],
  ['domino', '🁫', 'Train boss', 'Win a game of Dominos', w => w.some(g => g.type === 'mtrain')],
  [
    'words',
    '🔤',
    'Wordsmith',
    'Win Hangman, Word Duel and Word Search',
    w => ['hang', 'wordle', 'ws'].every(t => w.some(g => g.type === t)),
  ],
  [
    'sports',
    '🏅',
    'Athlete',
    'Win Bowling, Hoops, Mini Golf and Cup Pong',
    w => ['bowl', 'hoops', 'golf', 'cup'].every(t => w.some(g => g.type === t)),
  ],
  [
    'board',
    '♟️',
    'Board boss',
    'Win Clue, Life and Sorry',
    w => ['clue', 'life', 'race'].every(t => w.some(g => g.type === t)),
  ],
  ['snow', '❄️', 'Snow champ', 'Win a Snowball Fight', w => w.some(g => g.type === 'bb')],
  [
    'owl',
    '🦉',
    'Night owl',
    'Win a game after midnight',
    w =>
      w.some(g => {
        const h = new Date(g.updatedAt || 0).getHours();
        return h < 4;
      }),
  ],
  ['marathon', '🎮', 'Game night', 'Finish 25 games together', (w, all) => all.length >= 25],
  ['century', '💞', 'Century', 'Finish 100 games together', (w, all) => all.length >= 100],
];
function achDone() {
  return games.filter(g => G[g.type] && g.status === 'done').sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0));
}
function achStreak(all, p) {
  let cur = 0,
    best = 0;
  for (const g of all) {
    if (g.winner === p) {
      cur++;
      best = Math.max(best, cur);
    } else if (g.winner === 'p1' || g.winner === 'p2') cur = 0;
  }
  return { cur, best };
}
function achFor(p) {
  const all = achDone(),
    w = all.filter(g => g.winner === p);
  return ACH.map(a => ({ id: a[0], ic: a[1], t: a[2], d: a[3], ok: !!a[4](w, all, p) }));
}
/* toast once when you earn one on this phone */
function achCheck() {
  if (!me || practice || !games.length) return;
  {
    const g0 = route && route.screen === 'game' && games.find(x => x.id === route.id);
    if (
      g0 &&
      g0.status === 'done' &&
      (window.__achN = (window.__achN || 0) + 1) < 100 &&
      (performance.now() - (window.__lgBeat || -1e9) < 3200 ||
        (g0.type === 'life' && LG_END[g0.id] !== 2) ||
        document.querySelector('body>.chres'))
    ) {
      clearTimeout(window.__achT);
      window.__achT = setTimeout(achCheck, 1200);
      return;
    }
    window.__achN = 0;
  }
  try {
    const c = cur();
    if (c && c.status === 'done' && window.__resHold && window.__resHold(c)) {
      clearTimeout(window.__achT);
      window.__achT = setTimeout(achCheck, 700);
      return;
    }
  } catch (e) {
    report(e);
  }
  let seen = null;
  try {
    seen = JSON.parse(localStorage.getItem('gn-ach-' + me) || 'null');
  } catch (e) {
    report(e);
  }
  const now = achFor(me)
    .filter(a => a.ok)
    .map(a => a.id);
  if (seen === null) {
    try {
      localStorage.setItem('gn-ach-' + me, JSON.stringify(now));
    } catch (e) {
      report(e);
    }
    return;
  }
  const fresh = now.filter(id => !seen.includes(id));
  if (fresh.length) {
    const a = ACH.find(x => x[0] === fresh[0]);
    gnAchSay(`${a[1]} Achievement: ${a[2]}!`);
    try {
      localStorage.setItem('gn-ach-' + me, JSON.stringify(now));
    } catch (e) {
      report(e);
    }
  }
}
/* profile card */
function profSheet(p) {
  const all = achDone(),
    w = all.filter(g => g.winner === p),
    o = other(p),
    lw = all.filter(g => g.winner === o).length,
    st = achStreak(all, p);
  const cnt = {};
  games.filter(g => G[g.type]).forEach(g => (cnt[g.type] = (cnt[g.type] || 0) + 1));
  const fav = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  const wins = {};
  w.forEach(g => (wins[g.type] = (wins[g.type] || 0) + 1));
  const best = Object.entries(wins).sort((a, b) => b[1] - a[1])[0];
  const A = achFor(p),
    got = A.filter(a => a.ok).length;
  return `<div class="cpdim" data-act="prof-x"></div><div class="gp-sheet profsheet"><div class="proftop"><div class="proffig">${CH.full(p, 'happy')}</div><div><h3>${esc(nameOf(p))}</h3><p class="sub">${p === me ? 'You' : 'Your opponent'} · ${got} of ${ACH.length} badges</p></div></div>
   <div class="profstats"><div><b>${w.length}</b><span>wins</span></div><div><b>${lw}</b><span>losses</span></div><div><b>${st.cur}</b><span>streak now</span></div><div><b>${st.best}</b><span>best streak</span></div></div>
   ${p === me && window.GNWAL && !practice ? `<div class="profcoins">${GNWAL.chip()}</div>` : ''}<p class="proffacts">${fav ? `Most played: <b>${titleOf(fav[0])}</b>` : ''}${best ? ` · Best game: <b>${titleOf(best[0])}</b> (${best[1]} win${best[1] === 1 ? '' : 's'})` : ''}</p>
   <div class="achgrid">${A.map(a => `<div class="ach${a.ok ? ' ok' : ''}" title="${esc(a.d)}"><i>${a.ic}</i><b>${esc(a.t)}</b><small>${esc(a.d)}</small></div>`).join('')}</div>
   <div class="row">${p === me ? '<button class="btn ghost" data-act="chars">Edit my character</button>' : ''}<button class="btn" data-act="prof-x">Done</button></div></div>`;
}
document.addEventListener('click', e => {
  const a = e.target.closest('.chava');
  if (!a || e.target.closest('button[data-act],a,[data-act=chars]')) return;
  const ring = a.closest('[class]');
  let p = null;
  for (let el = a; el && el !== document.body; el = el.parentElement) {
    const c = el.className && el.className.baseVal === undefined ? el.className : '';
    const m = /\b(p1|p2)\b/.exec(c);
    if (m) {
      p = m[1];
      break;
    }
  }
  if (!p) return;
  ui.prof = p;
  render();
});
/* holiday looks */
function holiday() {
  let m = 'auto';
  try {
    m = localStorage.getItem('gn-hol') || 'auto';
  } catch (e) {
    report(e);
  }
  if (m === 'off') return null;
  if (typeof HOL !== 'undefined' && HOL[m]) return m;
  const d = new Date(),
    mo = d.getMonth() + 1,
    da = d.getDate();
  if (mo === 12 && da >= 1 && da <= 26) return 'xmas';
  if ((mo === 12 && da === 31) || (mo === 1 && da === 1)) return 'ny';
  if (mo === 2 && da >= 7 && da <= 14) return 'val';
  if (mo === 10 && da >= 20) return 'hal';
  if (mo === 11 && da >= 20 && da <= 28) return 'thx';
  if (mo === 3 && da === 17) return 'stp';
  if (mo === 7 && da === 4) return 'jul';
  return null;
}
const HOL = {
  xmas: ['🎄 Merry Christmas', '❄', 'hol-xmas'],
  ny: ['🎉 Happy New Year', '✨', 'hol-ny'],
  val: ['💘 Happy Valentine’s Day', '❤', 'hol-val'],
  hal: ['🎃 Happy Halloween', '🦇', 'hol-hal'],
  thx: ['🦃 Happy Thanksgiving', '🍁', 'hol-thx'],
  stp: ['☘️ Happy St. Patrick’s Day', '☘', 'hol-stp'],
  jul: ['🎆 Happy Fourth of July', '✦', 'hol-jul'],
};
function holApply(...args) {
  return throughSteps(holApply, plainHolApply, args);
}
function plainHolApply() {
  const h = holiday();
  document.documentElement.classList.remove(...Object.values(HOL).map(x => x[2]));
  let fx = document.getElementById('holfx');
  if (!h) {
    if (fx) fx.remove();
    return;
  }
  document.documentElement.classList.add(HOL[h][2]);
  if (!fx) {
    fx = document.createElement('div');
    fx.id = 'holfx';
    fx.setAttribute('aria-hidden', 'true');
    document.body.appendChild(fx);
  }
  if (fx.dataset.h !== h) {
    fx.dataset.h = h;
    fx.innerHTML = Array.from(
      { length: 14 },
      (_, i) =>
        `<i style="left:${(i * 71) % 100}%;animation-delay:${-(i * 1.7) % 12}s;animation-duration:${9 + (i % 5) * 2}s;font-size:${12 + (i % 4) * 5}px">${HOL[h][1]}</i>`,
    ).join('');
  }
  fx.hidden = !(route.screen === 'home' && (typeof homeTab === 'undefined' || homeTab === 'play') && !ui.prof);
}
/* connection banner */
const NET = { off: !navigator.onLine };
addEventListener('online', () => {
  NET.off = false;
  netBar();
  toast('Back online');
});
addEventListener('offline', () => {
  NET.off = true;
  netBar();
});
function netBar() {
  let b = document.getElementById('netbar');
  const msg = NET.off
    ? 'Offline · your moves will send when you’re back'
    : !shared && !practice && window.GN_FB && !store.db && NET.tried
      ? 'Reconnecting…'
      : '';
  if (!msg) {
    if (b) b.remove();
    return;
  }
  if (!b) {
    b = document.createElement('div');
    b.id = 'netbar';
    document.body.appendChild(b);
  }
  b.textContent = msg;
}
/* splash: logo + both characters while it connects */
function splashOff() {
  const s = document.getElementById('splash');
  if (!s || s.classList.contains('out')) return;
  s.classList.add('out');
  setTimeout(() => s.remove(), 450);
}
function splashOn() {
  let s = document.getElementById('splash');
  if (s && s.querySelector('.splchars')) return;
  if (!s) {
    s = document.createElement('div');
    s.id = 'splash';
    document.body.appendChild(s);
  }
  s.innerHTML = `<div class="splin"><div class="splchars"><span>${CH.full('p1', 'cheer')}</span><span>${CH.full('p2', 'cheer')}</span></div><p class="splbrand"><span class="d" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Lavi Games</p><small>for ${esc(nameOf('p1'))} &amp; ${esc(nameOf('p2'))}</small></div>`;
  setTimeout(splashOff, 4000);
}
/* slide between screens, swipe from the left edge to go back */

/* frame + motion pass */
function navSnap(...args) {
  return throughSteps(navSnap, plainNavSnap, args);
}
function plainNavSnap() {
  const v = document.getElementById('view');
  if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches || !v.firstElementChild) return null;
  const r = v.getBoundingClientRect(),
    w = document.createElement('div');
  w.id = 'navsnap';
  let c;
  /*mf-snap*/ if (!document.body.classList.contains('ingame') && v.children.length > 2) {
    c = v.cloneNode(false);
    c.removeAttribute('id');
    c.className = 'navclone';
    c.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0`;
    const vh = innerHeight;
    for (const k of v.children) {
      const kr = k.getBoundingClientRect(),
        ps = getComputedStyle(k).position;
      if (ps === 'absolute' || ps === 'fixed') {
        c.appendChild(k.cloneNode(true));
        continue;
      }
      if (kr.bottom < -40 || kr.top > vh + 40 || (!kr.height && !kr.width)) continue;
      const kc = k.cloneNode(true);
      const ca = k.querySelectorAll('canvas'),
        cb = kc.querySelectorAll('canvas');
      ca.forEach((x, i) => {
        try {
          cb[i].getContext('2d').drawImage(x, 0, 0);
        } catch (e) {
          report(e);
        }
      });
      Object.assign(kc.style, {
        position: 'absolute',
        left: kr.left - r.left + 'px',
        top: kr.top - r.top + 'px',
        width: kr.width + 'px',
        height: kr.height + 'px',
        margin: '0',
        boxSizing: 'border-box',
      });
      c.appendChild(kc);
    }
    c.__mf = 1;
  } else {
    c = v.cloneNode(true);
    c.removeAttribute('id');
    c.className = 'navclone';
    c.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;margin:0`;
  }
  if (!c.__mf) {
    const src = v.querySelectorAll('canvas'),
      dst = c.querySelectorAll('canvas');
    src.forEach((x, i) => {
      try {
        dst[i].getContext('2d').drawImage(x, 0, 0);
      } catch (e) {
        report(e);
      }
    });
  }
  w.appendChild(c);
  return w;
}
function gnSent() {
  if (route.screen !== 'game') return;
  const cap = document.querySelector('#view .tcap,#view .twcap,#view .pill-turn');
  const el = document.createElement('div');
  el.className = 'gnsent';
  el.innerHTML = '<b>✓</b> Sent';
  if (cap) {
    const r = cap.getBoundingClientRect();
    if (r.width) {
      el.style.left = r.left + r.width / 2 + 'px';
      el.style.top = r.top + r.height / 2 + 'px';
    }
  }
  document.body.appendChild(el);
  try {
    navigator.vibrate && navigator.vibrate(10);
  } catch (e) {
    report(e);
  }
  setTimeout(() => el.remove(), 1100);
}
function gnColorOf(el) {
  for (let k = 0; el && k < 3; k++, el = el.firstElementChild) {
    const cs = getComputedStyle(el);
    if (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) return cs.backgroundColor;
    const m = /(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})/.exec(
      (cs.backgroundImage || '').replace(/rgba\([^)]*,\s*(0|0?\.[0-4]\d*)\)/g, ''),
    );
    if (m) return m[1];
  }
  return null;
}
function gbarTint(...args) {
  return throughSteps(gbarTint, plainGbarTint, args);
}
function plainGbarTint() {
  const meta = document.querySelector('meta[name=theme-color]');
  const set = c => {
    if (meta) meta.setAttribute('content', c);
    document.documentElement.style.setProperty('--gtint', c);
  };
  const bar = document.querySelector('#view>.bar.gbar');
  if (route.screen !== 'game' || !bar) {
    document.documentElement.classList.remove('gtinted');
    set(document.documentElement.classList.contains('dark') ? '#111216' : '#ffffff');
    return;
  }
  let col;
  {
    const M = gbarTint.__m,
      n0 = bar.nextElementSibling,
      dk = document.documentElement.classList.contains('dark'),
      cl = n0 ? String(n0.getAttribute('class') || '') : '';
    if (M && M.bar === bar && M.n0 === n0 && M.cl === cl && M.dk === dk && M.id === route.id) col = M.col;
    else {
      let nx = n0;
      while (
        nx &&
        (nx.offsetHeight < 4 ||
          getComputedStyle(nx).position === 'absolute' ||
          getComputedStyle(nx).position === 'fixed')
      )
        nx = nx.nextElementSibling;
      col = nx && gnColorOf(nx);
      gbarTint.__m = col ? { bar: bar, n0: n0, cl: cl, dk: dk, id: route.id, col: col } : null;
    }
  }
  if (!col || /255, 255, 255\)|#fff\b|#ffffff/i.test(col)) {
    bar.classList.remove('tint');
    document.documentElement.classList.remove('gtinted');
    return;
  }
  bar.classList.add('tint');
  bar.style.setProperty('--tint', col);
  {
    const m =
      /rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/.exec(col) ||
      (/^#([0-9a-f]{6})/i.exec(col)
        ? [0, parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)]
        : null);
    bar.classList.toggle('lt', !!m && 0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3] > 178);
  }
  document.documentElement.classList.add('gtinted');
  set(col);
}
function navSlide(dir) {
  const v = document.getElementById('view');
  const zf = ui.zoomFrom;
  ui.zoomFrom = null;
  if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  /*mf-rf*/ if (
    v.classList.contains('slidein') ||
    v.classList.contains('slideback') ||
    v.classList.contains('zoomin')
  ) {
    v.classList.remove('slidein', 'slideback', 'zoomin');
    void v.offsetWidth;
  }
  if (dir > 0 && zf) {
    const r = v.getBoundingClientRect();
    v.style.setProperty('--zx', Math.round(zf.x - r.left) + 'px');
    v.style.setProperty('--zy', Math.round(zf.y - r.top) + 'px');
    v.classList.add('zoomin');
  } else v.classList.add(dir > 0 ? 'slidein' : 'slideback');
  clearTimeout(navSlide.t);
  navSlide.t = setTimeout(() => {
    v.classList.remove('slidein', 'slideback', 'zoomin');
    v.style.transformOrigin = '';
  }, 400);
}
(() => {
  let sx = null,
    sy = 0,
    t0 = 0;
  addEventListener(
    'touchstart',
    e => {
      const t = e.touches[0];
      if (e.touches.length === 1 && t.clientX < 22 && route.screen !== 'home') {
        sx = t.clientX;
        sy = t.clientY;
        t0 = Date.now();
      } else sx = null;
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    e => {
      if (sx == null) return;
      const t = e.changedTouches[0],
        dx = t.clientX - sx,
        dy = Math.abs(t.clientY - sy);
      sx = null;
      if (dx > 80 && dy < 60 && Date.now() - t0 < 700) {
        const b = document.querySelector('[data-act=home],[data-act=ch-back],[data-act=set-back]');
        if (b) b.click();
      }
    },
    { passive: true },
  );
})();
/* settings screen */
function viewSettings() {
  const F = homePrefs(),
    dk = (() => {
      try {
        return localStorage.getItem('gn-dark') || 'auto';
      } catch (_) {
        return 'auto';
      }
    })(),
    hl = (() => {
      try {
        return localStorage.getItem('gn-hol') || 'auto';
      } catch (_) {
        return 'auto';
      }
    })();
  const seg = (act, cur, opts) =>
    `<div class="segc">${opts.map(([v, l]) => `<button data-act="${act}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;
  const row = (t, sub, ctl) =>
    `<div class="setrow"><div><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</div>${ctl}</div>`;
  return `<div class="bar"><button class="back" data-act="set-back">←</button><h1>Settings</h1></div><div class="setw">
  <div class="setcard"><div class="setme"><span class="setfig">${CH.full(me, 'happy')}</span><div><b>${esc(nameOf(me))}</b><small>${practice ? 'Practice: you play both sides' : 'Your player on this phone'}</small><div class="row"><button class="btn ghost" data-act="chars">Edit character</button><button class="btn ghost" data-act="prof" data-p="${me}">My profile</button></div></div></div></div>
  <h3 class="sethd">You</h3><div class="setcard">${row('Your name', esc(nameOf(me)), '<button class="btn ghost" data-act="names">Change</button>')}${window.LaviJoin && multi() ? row('Username', ...LaviJoin.settings().split('|')) + (LaviJoin.signedIn() ? row('Log out', 'Your games and coins stay in your account', '<button class="btn ghost" data-lj="logout">Log out</button>') : '') : ''}</div>
  ${pushOn() ? `<h3 class="sethd">Notifications</h3><div class="setcard">${wpRow()}${wpCan() && !pushMyTopic() ? '' : pushMyTopic() ? `<div class="pushset"><p>Get a lock-screen alert when ${esc(nameOf(other(me)))} challenges you or it's your turn.</p><ol><li>Get the free <a href="https://apps.apple.com/us/app/ntfy/id1625396347" target="_blank" rel="noopener">ntfy app</a> (no account).</li><li>In ntfy tap <b>+</b>, paste your code, tap Subscribe. Allow notifications.</li></ol><div class="pushcode"><code>${esc(pushMyTopic())}</code><button class="btn ghost" data-act="push-copy">Copy</button></div><button class="btn" data-act="push-test">Send me a test</button><small class="pushnote">Keep your code private: anyone with it can see your game alerts.</small></div>` : row('Lock-screen alerts', `Know when ${esc(nameOf(other(me)))} challenges you`, '<button class="btn" data-act="push-setup">Set up</button>')}</div>` : ''}
  <h3 class="sethd">Sound and look</h3><div class="setcard">${row(
    'Sound',
    'Clicks, turn chime, win and lose tunes',
    seg('set-snd', GN_SND.muted ? 'off' : 'on', [
      ['on', 'On'],
      ['off', 'Off'],
    ]),
  )}${row(
    'Music',
    'A song on the menus and one that fits each game',
    seg('set-mus', window.GNMUS ? GNMUS.mode() : 'on', [
      ['on', 'On'],
      ['menu', 'Menus only'],
      ['off', 'Off'],
    ]),
  )}${row(
    'Vibration',
    'Taps on big moments (sinks, strikes, wins)',
    seg('set-buzz', window.GN_BUZZ ? 'on' : 'off', [
      ['on', 'On'],
      ['off', 'Off'],
    ]),
  )}${row(
    'Appearance',
    'Auto follows your phone',
    seg('set-dark', dk, [
      ['auto', 'Auto'],
      ['off', 'Light'],
      ['on', 'Dark'],
    ]),
  )}${row(
    'Holiday looks',
    'Decorations on holidays',
    seg('set-hol', hl, [
      ['auto', 'On'],
      ['off', 'Off'],
    ]),
  )}${row(
    'Color-blind colors',
    'Word Duel uses orange and blue instead of green and yellow',
    seg('set-hc', document.documentElement.classList.contains('hc') ? 'on' : 'off', [
      ['off', 'Off'],
      ['on', 'On'],
    ]),
  )}${row(
    'Fast moves',
    'Pawns hop faster in Sorry!, Candy Land and Chutes',
    seg('set-fast', gnSpeed() > 1 ? 'on' : 'off', [
      ['off', 'Normal'],
      ['on', 'Fast'],
    ]),
  )}</div>
  <h3 class="sethd">Games list</h3><div class="setcard">${row(
    'Favorites',
    F.fav.length
      ? F.fav
          .filter(k => G[k])
          .map(k => titleOf(k))
          .join(', ')
      : 'None yet',
    '<button class="btn ghost" data-act="set-editlist">Edit list</button>',
  )}${
    F.hide.length
      ? F.hide
          .filter(k => G[k])
          .map(k => row(titleOf(k), 'Hidden', `<button class="btn ghost" data-act="hide" data-k="${k}">Show</button>`))
          .join('')
      : row('Hidden games', 'None', '')
  }</div>
  <h3 class="sethd">Notifications</h3><div class="setcard">${row('Lock-screen alerts', 'Coming soon', `<span class="setpill">Soon</span>`)}</div>
  <h3 class="sethd">About</h3><div class="setcard">${row('Lavi Games', 'Version ' + GN_VER + ' · ' + (shared ? 'saved online' : 'saved on this phone'), '') + row('Text size', 'Make words bigger on every screen', `<span class="ppbig"><button class="btn ghost ${document.documentElement.classList.contains('gnbig') ? '' : 'on'}" data-ppbig="0">Normal</button><button class="btn ghost ${document.documentElement.classList.contains('gnbig') ? 'on' : ''}" data-ppbig="1">Larger</button></span>`) + row('Credits', 'Who made the music, sounds and art', `<button class="btn ghost" data-ppcred="1">See</button>`)}${row('3D Lavi', 'Cat model by JonasDichelle (Blend Swap 18519), CC-BY', '')}${practice ? /*mf-prac*/ row('Practice solo', 'Play both sides, nothing is sent', `<button class="btn ghost" data-act="practice-off">Stop</button>`) : ''}</div></div>`;
}

/* hosted copy only: the app saves itself on the phone so it opens instantly; a new version shows a small reload bar */
if (window.GN_FB && 'serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data === 'gn-updated' && !document.getElementById('updbar')) {
      const b = document.createElement('div');
      b.id = 'updbar';
      b.innerHTML = '<span>New version ready</span><button type="button">Reload</button>';
      b.querySelector('button').onclick = () => {
        try {
          store.flushAll();
        } catch (e) {
          report(e);
        }
        location.reload();
      };
      document.body.appendChild(b);
    }
  });
}
/* update check: the phone's saved copy can be a version behind. When a newer copy has arrived, switch to it by itself on the home screen; anywhere else show the "New version ready" bar. Also checks when the app comes back to the front. */
(() => {
  if (!('caches' in window) || !('serviceWorker' in navigator)) return;
  let busy = false,
    tries = 0,
    timer = 0;
  const verOf = t => {
    const m = t.match(/GN_VER\s*=\s*'(\d+)'/);
    return m ? +m[1] : 0;
  };
  const safe = () =>
    document.visibilityState === 'visible' &&
    route &&
    route.screen === 'home' &&
    !ui.modal &&
    !document.querySelector('.gnsaved') &&
    !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
  async function newest() {
    let v = 0;
    try {
      for (const k of await caches.keys()) {
        const r = await (await caches.open(k)).match('./');
        if (r) v = Math.max(v, verOf(await r.text()));
      }
    } catch (e) {
      report(e);
    }
    return v;
  }
  function bar() {
    if (document.getElementById('updbar')) return;
    const b = document.createElement('div');
    b.id = 'updbar';
    b.innerHTML = '<span>New version ready</span><button type="button">Reload</button>';
    b.querySelector('button').onclick = () => {
      try {
        store.flushAll();
      } catch (e) {
        report(e);
      }
      location.reload();
    };
    document.body.appendChild(b);
  }
  async function check() {
    if (busy) return false;
    busy = true;
    try {
      const v = await newest();
      if (!(v > +GN_VER)) return false;
      let done = 0;
      try {
        done = +sessionStorage.getItem('gn-upd') || 0;
      } catch (e) {
        report(e);
      }
      if (safe() && done !== v) {
        try {
          sessionStorage.setItem('gn-upd', String(v));
        } catch (e) {
          report(e);
        }
        try {
          store.flushAll();
        } catch (e) {
          report(e);
        }
        location.reload();
      } else bar();
      return true;
    } finally {
      busy = false;
    }
  }
  function poll() {
    clearTimeout(timer);
    if (tries++ > 30) return;
    timer = setTimeout(
      async () => {
        if (!(await check())) poll();
      },
      tries < 10 ? 3000 : 8000,
    );
  }
  window.addEventListener('load', () => {
    tries = 0;
    poll();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    try {
      fetch('./', { cache: 'no-cache' }).catch(() => {});
    } catch (e) {
      report(e);
    }
    tries = 0;
    poll();
  });
})();

function gnBadge() {
  try {
    if (!navigator.setAppBadge || !me || practice) return;
    const n = games.filter(g => G[g.type] && g.status !== 'done' && !g.archived && mmv(g)).length;
    if (n !== gnBadge.n) {
      gnBadge.n = n;
      n ? navigator.setAppBadge(n) : navigator.clearAppBadge();
    }
  } catch (e) {
    report(e);
  }
}
function homePrefs() {
  let f = { fav: [], hide: [] };
  try {
    f = JSON.parse(localStorage.getItem('gn-home-prefs') || 'null') || f;
  } catch (e) {
    report(e);
  }
  f.fav = f.fav || [];
  f.hide = f.hide || [];
  return f;
}
function homePrefsSet(f) {
  try {
    localStorage.setItem('gn-home-prefs', JSON.stringify(f));
  } catch (e) {
    report(e);
  }
}
function renderChips() {
  const c = $('#chips'),
    h = me ? gnMenuHtml() : '';
  if (c.__h === h && c.firstChild) return;
  c.__h = h;
  c.innerHTML = h;
}
let pracT = null;
function practiceHandoff(...args) {
  return throughSteps(practiceHandoff, plainPracticeHandoff, args);
}
function plainPracticeHandoff() {
  clearTimeout(pracT);
  if (!practice) return;
  pracT = setTimeout(() => {
    const g = cur();
    if (!g || g.status === 'done' || ui.modal || !me) return;
    if (drag) {
      practiceHandoff();
      return;
    }
    const T = G[g.type];
    if (!T || !T.myMove) return;
    if (T.busy && T.busy(g)) {
      practiceHandoff();
      return;
    }
    let mine = false,
      theirs = false;
    try {
      mine = !!T.myMove(g);
    } catch (e) {
      report(e);
    }
    if (mine) return;
    const keep = me;
    me = other(keep);
    try {
      theirs = !!T.myMove(g);
    } catch (e) {
      report(e);
    }
    me = keep;
    if (theirs) {
      me = other(keep);
      ui.g = {};
      ui.enter = true;
      cvDestroy();
      render();
      if (!G[g.type].cv && g.type !== 'tower') toast(nameOf(me) + '’s turn');
    }
  }, 1800);
}
