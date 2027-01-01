/*
 * your own 3D character leaps up in the corner when YOU do something big (strike, home run, bullseye,
 * touchdown...). Reads the word the game already shows, on the canvas or on the page. Never blocks a
 * tap, at most once every 6 s, only after your own touch, and never over the result card.
 */
(function () {
  if (window.CPH) return;
  const celebration = (window.CPH = { n: 0, log: [] }),
    GAP = 6000,
    MINE = 7000;
  const still = LESS_MOTION;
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
      return cupPong().route.screen === 'game' && !!cupPong().me;
    } catch (_) {
      return false;
    }
  };
  const covered = () => !!document.querySelector('.chres:not(.chrespre .chres),#modal.on,.kvmenu') || document.hidden;
  celebration.say = function (word, x) {
    const now = Date.now();
    if (now - last < GAP || now - touch > MINE || touch <= used || !playing() || covered()) return false;
    used = touch;
    last = now;
    show(word, x);
    return true;
  };
  const cupPong = () => window.CupPongLink || {};
  function look() {
    return cupPong().CH.get(cupPong().me);
  }
  /* 9 frames of your own 3D character jumping for joy, drawn quietly while a game is open (one at a time, never mid-touch) */
  const frameCount = 9,
    frames = { k: '', f: [], busy: 0 };
  celebration.frames = frames;
  function warm() {
    try {
      if (!window.C3D || !C3D.snap || !cupPong().me || !C3D.ready()) return;
      const L = cupPong().CH.get(cupPong().me),
        k = JSON.stringify(L);
      if (frames.k !== k) {
        frames.k = k;
        frames.f = [];
      }
      if (frames.busy || frames.f.length >= frameCount) return;
      frames.busy = 1;
      const next = () => {
        const count = frames.f.length;
        if (frames.k !== k || count >= frameCount) {
          frames.busy = 0;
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
        C3D.snap(L, { w: 220, h: 330, anim: 'celebrate', t: (count / frameCount) * celebration.SEC, y0: 0.05, y1: 1.1 })
          .then(c => {
            if (!c) {
              frames.busy = 0;
              return;
            }
            if (frames.k === k) frames.f.push(c);
            setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(next, { timeout: 2500 }) : next()), 120);
          })
          .catch(() => {
            frames.busy = 0;
          });
      };
      next();
    } catch (_) {
      frames.busy = 0;
    }
  }
  celebration.warm = warm;
  /* a game in its own frame says when it is touched, so that no picture is drawn right then */
  celebration.touched = () => {
    gameTouch = Date.now();
  };
  celebration.SEC = 1.2;
  /* a TV game running on this phone (tv3d host.js ) says when you scored: base = the bottom edge of its picture, in px */
  celebration.celebrate = function (word, base) {
    const now = Date.now();
    if (document.hidden || !cupPong().me || now - last < 2500) return false;
    last = now;
    show(word, null, base);
    return true;
  };
  function show(word, x, base) {
    let fig = '';
    const mov = frames.f.length >= frameCount && !still && frames.k === JSON.stringify(look());
    if (!mov)
      try {
        fig = cupPong().CH.svgFull(look(), 'cheer');
      } catch (_) {
        return;
      }
    const element = document.createElement('div');
    element.id = 'cph';
    element.className = (x != null && x > innerWidth * 0.6 ? 'l' : 'r') + (still ? ' still' : '');
    element.setAttribute('aria-hidden', 'true');
    const star = i => {
      const c = ['#F2559A', '#FFD24A', '#FFFFFF', '#7FD6FF'][i % 4];
      return `<i class="cphs" style="--a:${i * 40 - 160}deg;--d:${78 + (i % 3) * 16}px"><svg viewBox="0 0 24 24"><path d="M12 1.800l3 6.600 7.200.8-5.400 4.900 1.500 7.100-6.300-3.600-6.300 3.600 1.500-7.100-5.400-4.900 7.200-.8z" fill="${c}" stroke="#2A2D3A" stroke-width="1.6" stroke-linejoin="round"/></svg></i>`;
    };
    let nm = '';
    attempt(() => (nm = cupPong().nameOf(cupPong().me)));
    element.innerHTML = `<div class="cphb"><div class="cphg"></div>${[...Array(9)].map((_, i) => star(i)).join('')}<div class="cphf">${fig}</div>${nm ? '<b class="cphn"></b>' : ''}</div>`;
    if (nm) element.querySelector('.cphn').textContent = nm;
    if (!base) element.className += ' side';
    else {
      element.className += ' up';
      element.style.bottom = Math.max(0, innerHeight - base) + 'px';
    }
    const old = document.getElementById('cph');
    if (old) old.remove();
    if (mov) {
      const f = element.querySelector('.cphf'),
        canvas = document.createElement('canvas'),
        ctx = canvas.getContext('2d');
      canvas.width = 220;
      canvas.height = 330;
      f.appendChild(canvas);
      const startTime = performance.now();
      const d = () => {
        if (!canvas.isConnected && performance.now() - startTime > 200) return;
        const n = Math.floor(((performance.now() - startTime) / 1000 / celebration.SEC) * frameCount) % frameCount;
        ctx.clearRect(0, 0, 220, 330);
        ctx.drawImage(frames.f[n], 0, 0);
        requestAnimationFrame(d);
      };
      d();
    } else if (!element.querySelector('[data-c3="1"],image')) attempt(() => C3D.fill(element));
    celebration.n++;
    celebration.log.push([word, Date.now()]);
    document.body.appendChild(element);
    setTimeout(() => element.remove(), still ? 1500 : 1780);
  }
  /* words drawn on a canvas: only visible, large ones; the check is a first-letter test for everything else */
  const model = CanvasRenderingContext2D.prototype,
    fillText = model.fillText,
    seen = new Map();
  model.fillText = function (t, x, y) {
    const r = fillText.apply(this, arguments);
    attempt(() => {
      if (typeof t === 'string' && t.length > 3 && t.length < 34) {
        const charCode = t.charCodeAt(0);
        if (
          ((charCode >= 65 && charCode <= 90) || charCode === 52) &&
          this.globalAlpha > 0.25 &&
          x > -50 &&
          this.canvas.isConnected &&
          BIG.test(t)
        )
          hear(t);
      }
    });
    return r;
  };
  /* a word that stays on screen counts once: it must have been away for 1.2 s */
  function hear(t) {
    const k = t.replace(/[ !]*[\d+].*$/, '').replace(/!.*$/, ''),
      now = Date.now(),
      p = seen.get(k) || 0;
    seen.set(k, now);
    if (now - p > 1200) celebration.say(k);
  }
  /* words shown as page text */
  const chk = element => {
    if (element.nodeType !== 1 || element.id === 'cph') return;
    const t = (element.textContent || '').trim();
    if (t.length > 3 && t.length < 40) {
      const u = t.toUpperCase();
      if (BIG.test(u)) hear(u);
      return;
    }
    if (element.children && element.children.length && element.children.length < 12)
      for (const child of element.children) {
        const q = (child.textContent || '').trim();
        if (q.length > 3 && q.length < 40 && BIG.test(q.toUpperCase())) {
          hear(q.toUpperCase());
          break;
        }
      }
  };
  const start = () => {
    const body = document.body;
    new MutationObserver(l => {
      if (!playing() || Date.now() - last < GAP) return;
      let k = 0;
      for (const m of l)
        for (const node of m.addedNodes) {
          if (++k > 40) return;
          chk(node);
        }
    }).observe(body, { childList: true, subtree: true });
    setInterval(() => {
      let s = '';
      attempt(() => {
        const { route, me } = cupPong();
        if (route) s = route.screen + '/' + route.id + '/' + me; // Arcade Party's frame has no pages of its own
      });
      if (s !== scr) {
        scr = s;
        if (playing()) setTimeout(warm, 2500);
      }
    }, 1500);
  };
  if (document.body) start();
  else addEventListener('DOMContentLoaded', start);
})();
