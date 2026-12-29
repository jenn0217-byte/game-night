/*
 * your own 3D character leaps up in the corner when YOU do something big (strike, home run, bullseye,
 * touchdown...). Reads the word the game already shows, on the canvas or on the page. Never blocks a
 * tap, at most once every 6 s, only after your own touch, and never over the result card.
 */
(function () {
  if (window.CPH) return;
  const H = (window.CPH = { n: 0, log: [] }),
    GAP = 6000,
    MINE = 7000;
  const still = GN_RM;
  const BIG =
    /^(STRIKE|SPARE|TURKEY|DOUBLE|HOLE IN ONE|ALBATROSS|EAGLE|BIRDIE|BULLSEYE|TOP BINS|HOME RUN|HEATING UP|ON FIRE|PERFECT|TOUCHDOWN|NEW TOP|NEW BEST|NEW RECORD|GIN|MULTIBALL|JACKPOT|FULL COMBO|LEVEL COMPLETE|TETRIS|4 LINES|ALL CLEAR|KNOCKOUT|K\.?O\.?)(!+( .*)?| [\d+].*| X ?\d+.*)$/;
  let touch = 0,
    gameTouch = 0,
    used = 0,
    last = 0,
    scr = '';
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown'])
    addEventListener(
      e,
      () => {
        touch = Date.now();
      },
      { capture: true, passive: true },
    );
  const playing = () => {
    try {
      return X().route.screen === 'game' && !!X().me;
    } catch (_) {
      return false;
    }
  };
  const covered = () => !!document.querySelector('.chres:not(.chrespre .chres),#modal.on,.kvmenu') || document.hidden;
  H.say = function (word, x) {
    const t = Date.now();
    if (t - last < GAP || t - touch > MINE || touch <= used || !playing() || covered()) return false;
    used = touch;
    last = t;
    show(word, x);
    return true;
  };
  const X = () => window.CupPongLink || {};
  function look() {
    return X().CH.get(X().me);
  }
  /* 9 frames of your own 3D character jumping for joy, drawn quietly while a game is open (one at a time, never mid-touch) */
  const N = 9,
    F = { k: '', f: [], busy: 0 };
  H.frames = F;
  function warm() {
    try {
      if (!window.C3D || !C3D.snap || !X().me || !C3D.ready()) return;
      const L = X().CH.get(X().me),
        k = JSON.stringify(L);
      if (F.k !== k) {
        F.k = k;
        F.f = [];
      }
      if (F.busy || F.f.length >= N) return;
      F.busy = 1;
      const next = () => {
        const i = F.f.length;
        if (F.k !== k || i >= N) {
          F.busy = 0;
          return;
        }
        if (
          document.hidden ||
          Date.now() - Math.max(touch, gameTouch) < 900 ||
          (window.race3dShownAt && performance.now() - window.race3dShownAt < 1500)
        ) {
          setTimeout(next, 500);
          return;
        }
        C3D.snap(L, { w: 220, h: 330, anim: 'celebrate', t: (i / N) * H.SEC, y0: 0.05, y1: 1.1 })
          .then(c => {
            if (!c) {
              F.busy = 0;
              return;
            }
            if (F.k === k) F.f.push(c);
            setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(next, { timeout: 2500 }) : next()), 120);
          })
          .catch(() => {
            F.busy = 0;
          });
      };
      next();
    } catch (_) {
      F.busy = 0;
    }
  }
  H.warm = warm;
  /* a game in its own frame says when it is touched, so that no picture is drawn right then */
  H.touched = () => {
    gameTouch = Date.now();
  };
  H.SEC = 1.2;
  /* a TV game running on this phone (tv3d host.js ) says when you scored: base = the bottom edge of its picture, in px */
  H.celebrate = function (word, base) {
    const t = Date.now();
    if (document.hidden || !X().me || t - last < 2500) return false;
    last = t;
    show(word, null, base);
    return true;
  };
  function show(word, x, base) {
    let fig = '';
    const mov = F.f.length >= N && !still && F.k === JSON.stringify(look());
    if (!mov)
      try {
        fig = X().CH.svgFull(look(), 'cheer');
      } catch (_) {
        return;
      }
    const o = document.createElement('div');
    o.id = 'cph';
    o.className = (x != null && x > innerWidth * 0.6 ? 'l' : 'r') + (still ? ' still' : '');
    o.setAttribute('aria-hidden', 'true');
    const star = i => {
      const c = ['#F2559A', '#FFD24A', '#FFFFFF', '#7FD6FF'][i % 4];
      return `<i class="cphs" style="--a:${i * 40 - 160}deg;--d:${78 + (i % 3) * 16}px"><svg viewBox="0 0 24 24"><path d="M12 1.800l3 6.600 7.200.8-5.400 4.900 1.500 7.100-6.300-3.600-6.300 3.600 1.500-7.100-5.400-4.900 7.200-.8z" fill="${c}" stroke="#2A2D3A" stroke-width="1.6" stroke-linejoin="round"/></svg></i>`;
    };
    let nm = '';
    try {
      nm = X().nameOf(X().me);
    } catch (e) {
      report(e);
    }
    o.innerHTML = `<div class="cphb"><div class="cphg"></div>${[...Array(9)].map((_, i) => star(i)).join('')}<div class="cphf">${fig}</div>${nm ? '<b class="cphn"></b>' : ''}</div>`;
    if (nm) o.querySelector('.cphn').textContent = nm;
    if (!base) o.className += ' side';
    else {
      o.className += ' up';
      o.style.bottom = Math.max(0, innerHeight - base) + 'px';
    }
    const old = document.getElementById('cph');
    if (old) old.remove();
    if (mov) {
      const f = o.querySelector('.cphf'),
        c = document.createElement('canvas'),
        x = c.getContext('2d');
      c.width = 220;
      c.height = 330;
      f.appendChild(c);
      const t0 = performance.now();
      const d = () => {
        if (!c.isConnected && performance.now() - t0 > 200) return;
        const n = Math.floor(((performance.now() - t0) / 1000 / H.SEC) * N) % N;
        x.clearRect(0, 0, 220, 330);
        x.drawImage(F.f[n], 0, 0);
        requestAnimationFrame(d);
      };
      d();
    } else if (!o.querySelector('[data-c3="1"],image'))
      try {
        C3D.fill(o);
      } catch (e) {
        report(e);
      }
    H.n++;
    H.log.push([word, Date.now()]);
    document.body.appendChild(o);
    setTimeout(() => o.remove(), still ? 1500 : 1780);
  }
  /* words drawn on a canvas: only visible, large ones; the check is a first-letter test for everything else */
  const P = CanvasRenderingContext2D.prototype,
    ft = P.fillText,
    seen = new Map();
  P.fillText = function (t, x, y) {
    const r = ft.apply(this, arguments);
    try {
      if (typeof t === 'string' && t.length > 3 && t.length < 34) {
        const c = t.charCodeAt(0);
        if (
          ((c >= 65 && c <= 90) || c === 52) &&
          this.globalAlpha > 0.25 &&
          x > -50 &&
          this.canvas.isConnected &&
          BIG.test(t)
        )
          hear(t);
      }
    } catch (e) {
      report(e);
    }
    return r;
  };
  /* a word that stays on screen counts once: it must have been away for 1.2 s */
  function hear(t) {
    const k = t.replace(/[ !]*[\d+].*$/, '').replace(/!.*$/, ''),
      n = Date.now(),
      p = seen.get(k) || 0;
    seen.set(k, n);
    if (n - p > 1200) H.say(k);
  }
  /* words shown as page text */
  const chk = n => {
    if (n.nodeType !== 1 || n.id === 'cph') return;
    const t = (n.textContent || '').trim();
    if (t.length > 3 && t.length < 40) {
      const u = t.toUpperCase();
      if (BIG.test(u)) hear(u);
      return;
    }
    if (n.children && n.children.length && n.children.length < 12)
      for (const c of n.children) {
        const q = (c.textContent || '').trim();
        if (q.length > 3 && q.length < 40 && BIG.test(q.toUpperCase())) {
          hear(q.toUpperCase());
          break;
        }
      }
  };
  const start = () => {
    const v = document.body;
    new MutationObserver(l => {
      if (!playing() || Date.now() - last < GAP) return;
      let k = 0;
      for (const m of l)
        for (const n of m.addedNodes) {
          if (++k > 40) return;
          chk(n);
        }
    }).observe(v, { childList: true, subtree: true });
    setInterval(() => {
      let s = '';
      try {
        const r = X().route;
        s = r.screen + '/' + r.id + '/' + X().me;
      } catch (e) {
        report(e);
      }
      if (s !== scr) {
        scr = s;
        if (playing()) setTimeout(warm, 2500);
      }
    }, 1500);
  };
  if (document.body) start();
  else addEventListener('DOMContentLoaded', start);
})();
