/* Made by tools/one-phone-screens.js from public/impact.js. Do not edit here. */
/*
 * Watches for a callout word appearing (DOM text in #stage, or fillText on a visible game canvas) and
 * adds: a short hit-stop (rAF held ~80 ms), a burst of sparks/confetti at the word, a shockwave ring,
 * and a small stage shake. Big moments (K.O., STRIKE!, HOME RUN!, BULLSEYE!, GOAL!...) get more;
 * small hits (POW!, BONK!...) get a little.
 */
(function () {
  if (window.ImpactFx || !document.documentElement.classList.contains('tv')) return;
  const BIG = [
    'K.O.!',
    'T.K.O.!',
    'STRIKE!',
    'TURKEY!',
    'BULLSEYE',
    'HOME RUN!',
    'GOAL!',
    'TOP BINS!',
    'TOUCHDOWN!',
    'HOLE IN ONE!',
    'JACKPOT',
    'BINGO!',
    'TIMBER!',
    'SUNK!',
    'ALL LIT!',
    'PERFECT',
    '180!',
    '100!',
    'ACE!',
    'EAGLE',
    'TAKES THE LEAD!',
    'SPARE!',
    'DOUBLE!',
    'LIGHTNING!',
    'ULTRA BOOST!',
    'SACKED!',
    'PICKED OFF!',
    'CORNHOLE!',
    'AIRMAIL!',
  ];
  const SMALL = [
    'POW!',
    'WHAM!',
    'BONK!',
    'SMASH!',
    'SPLAT!',
    'HIT!',
    'KICK!',
    'CATCH!',
    'BLOCKED!',
    'CROSSBAR!',
    'SHELL!',
    'BZZZT!',
    'BIRDIE',
    'SWISH!',
    'BROKEN UP!',
    'TREBLE',
  ];
  const tierOf = s => {
    if (!s || s.length > 60) return 0;
    for (const w of BIG) if (s.indexOf(w) >= 0) return 2;
    for (const w of SMALL) if (s.indexOf(w) >= 0) return 1;
    return 0;
  };
  const I = (window.ImpactFx = { on: true, n: 0 });
  /* overlay for sparks */
  const cv = document.createElement('canvas');
  cv.id = 'impfx';
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:60';
  const add = () => document.body.appendChild(cv);
  document.body ? add() : addEventListener('DOMContentLoaded', add);
  const x = cv.getContext('2d');
  let parts = [],
    rings = [],
    running = false;
  const COLS = ['#ffd447', '#ffffff', '#ff6bb5', '#47d4ff', '#7dff8a', '#ff9a3c'];
  /* hit-stop: hold every game frame for a moment (the overlay keeps animating) */
  const rAF0 = window.requestAnimationFrame.bind(window);
  let holdTill = 0,
    held = [];
  window.requestAnimationFrame = function (f) {
    if (performance.now() < holdTill && f !== tick) {
      held.push(f);
      if (held.length === 1)
        setTimeout(
          () => {
            const h = held;
            held = [];
            h.forEach(g => rAF0(g));
          },
          holdTill - performance.now() + 1,
        );
      return 0;
    }
    return rAF0(f);
  };
  function tick() {
    const W = innerWidth,
      H = innerHeight;
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    x.clearRect(0, 0, W, H);
    for (const r of rings) {
      r.t += 1;
      if (r.t <= 0) continue;
      const k = Math.min(1, r.t / r.life);
      x.globalAlpha = Math.max(0, 1 - k);
      x.lineWidth = r.w * (1 - k) + 1;
      x.strokeStyle = r.c;
      x.beginPath();
      x.arc(r.x, r.y, r.r0 + r.r1 * (1 - Math.pow(1 - k, 3)), 0, 7);
      x.stroke();
    }
    rings = rings.filter(r => r.t < r.life);
    for (const p of parts) {
      p.t++;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.a += p.va;
      const k = p.t / p.life;
      x.globalAlpha = Math.max(0, 1 - k * k);
      x.fillStyle = p.c;
      if (p.kind === 0) {
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.a);
        x.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9);
        x.restore();
      } else {
        x.beginPath();
        x.moveTo(p.x, p.y);
        x.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2);
        x.strokeStyle = p.c;
        x.lineWidth = p.s;
        x.lineCap = 'round';
        x.stroke();
      }
    }
    parts = parts.filter(p => p.t < p.life);
    x.globalAlpha = 1;
    if (parts.length || rings.length) rAF0(tick);
    else running = false;
  }
  I.burst = function (px, py, tier) {
    const W = innerWidth,
      H = innerHeight;
    px = Math.max(40, Math.min(W - 40, px));
    py = Math.max(40, Math.min(H - 40, py));
    const sc = Math.min(W, H) / 1080,
      n = tier === 2 ? 70 : 22;
    for (let i = 0; i < n; i++) {
      const an = Math.random() * 6.283,
        sp = (tier === 2 ? 9 : 7) * sc * (0.45 + Math.random()),
        spark = i % 3 !== 0 || tier === 1;
      parts.push({
        x: px,
        y: py,
        vx: Math.cos(an) * sp,
        vy: Math.sin(an) * sp - (spark ? 0 : 4 * sc),
        g: spark ? 0.12 * sc : 0.28 * sc,
        drag: spark ? 0.9 : 0.975,
        a: Math.random() * 6,
        va: (Math.random() - 0.5) * 0.4,
        s: (spark ? 4 : 9) * sc * (0.6 + Math.random() * 0.6),
        c: spark && Math.random() < 0.6 ? '#fff6c2' : COLS[i % COLS.length],
        kind: spark ? 1 : 0,
        t: 0,
        life: spark ? 26 + Math.random() * 14 : 70 + Math.random() * 40,
      });
    }
    rings.push({
      x: px,
      y: py,
      r0: 16 * sc,
      r1: (tier === 2 ? 150 : 90) * sc,
      w: (tier === 2 ? 12 : 8) * sc,
      c: 'rgba(255,255,255,.7)',
      t: 0,
      life: tier === 2 ? 14 : 10,
    });
    /* no second big ring */
    if (!running) {
      running = true;
      rAF0(tick);
    }
  };
  I.hit = function (px, py, tier, el) {
    if (!I.on) return;
    const now = performance.now();
    I.n++;
    holdTill = now + (tier === 2 ? 90 : 55);
    I.burst(px, py, tier);
    const st = document.getElementById('stage'),
      a = tier === 2 ? 12 : 5;
    try {
      st &&
        st.animate(
          [
            { transform: 'translate(0,0)' },
            { transform: `translate(${a}px,${-a * 0.6}px)` },
            { transform: `translate(${-a * 0.8}px,${a * 0.5}px)` },
            { transform: `translate(${a * 0.5}px,${a * 0.3}px)` },
            { transform: 'translate(0,0)' },
          ],
          { duration: tier === 2 ? 320 : 200, composite: 'add', easing: 'ease-out' },
        );
    } catch (error) {
      report(error);
    }
    if (tier === 2) {
      try {
        cv.animate([{ background: 'rgba(255,255,255,.18)' }, { background: 'rgba(255,255,255,0)' }], { duration: 220 });
      } catch (error) {
        report(error);
      }
    }
    if (el && el.animate)
      try {
        el.animate(
          [
            { transform: 'scale(1.7)', filter: 'brightness(1.25)' },
            { transform: 'scale(.92)', offset: 0.55 },
            { transform: 'scale(1)', filter: 'none' },
          ],
          { duration: 380, composite: 'add', easing: 'cubic-bezier(.2,1.4,.4,1)' },
        );
      } catch (error) {
        report(error);
      }
  };
  /* DOM callouts: a word that was not on screen a moment ago */
  const seen = new Map();
  let qd = false;
  function scanDom() {
    qd = false;
    const st = document.getElementById('stage');
    if (!st) return;
    const now = performance.now(),
      cur = new Set();
    const tw = document.createTreeWalker(st, NodeFilter.SHOW_TEXT);
    let nd,
      fired = 0;
    while ((nd = tw.nextNode())) {
      const s = nd.nodeValue;
      const tr = tierOf(s);
      if (!tr) continue;
      const el = nd.parentElement;
      if (!el || !el.offsetParent) continue;
      if (window.L && L.state && L.state.pub && L.state.pub.phase === 'setup') continue; /* start card words */
      const key = s.trim();
      cur.add(key);
      if (!seen.has(key) && !fired) {
        const r = el.getBoundingClientRect();
        if (r.width && r.bottom > 0 && r.top < innerHeight) {
          fired = 1;
          I.hit(r.left + r.width / 2, r.top + r.height / 2, tr, el);
        }
      }
      seen.set(key, now);
    }
    for (const [k, t] of seen) if (!cur.has(k) && now - t > 900) seen.delete(k);
  }
  const mo = new MutationObserver(() => {
    if (!qd) {
      qd = true;
      rAF0(scanDom);
    }
  });
  const start = () => {
    const st = document.getElementById('stage');
    if (st) mo.observe(st, { childList: true, subtree: true, characterData: true });
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
  /* canvas callouts: fillText/strokeText on a visible on-screen canvas */
  const lastDraw = new Map();
  const wrap = P => {
    const o = P.fillText;
    P.fillText = function (t, a, b) {
      try {
        canvasWord(this, t, a, b);
      } catch (error) {
        report(error);
      }
      return o.apply(this, arguments);
    };
  };
  function canvasWord(ctx, t, a, b) {
    if (typeof t !== 'string' || t.length < 3 || t.length > 60) return;
    const tr = tierOf(t);
    if (!tr) return;
    if (t === 'TIMBER!' && window.L && L.state && L.state.key === 'snowman') return; /* a fall is not a win */
    const c = ctx.canvas;
    if (!c || !c.isConnected || c.width < 300 || c.id === 'impfx') return;
    const now = performance.now(),
      key = t,
      prev = lastDraw.get(key);
    lastDraw.set(key, now);
    if (prev && now - prev < 900) return;
    const r = c.getBoundingClientRect();
    if (!r.width) return;
    let m = null;
    try {
      m = ctx.getTransform();
    } catch (error) {
      report(error);
    }
    try {
      const tw = ctx.measureText(t).width,
        al = ctx.textAlign;
      a += al === 'center' ? 0 : al === 'right' || al === 'end' ? -tw / 2 : tw / 2;
      const bl = ctx.textBaseline;
      b += bl === 'top' || bl === 'hanging' ? 30 : bl === 'middle' ? 0 : -30;
    } catch (error) {
      report(error);
    }
    const ux = m ? m.a * a + m.c * b + m.e : a,
      uy = m ? m.b * a + m.d * b + m.f : b;
    I.hit(r.left + (ux * r.width) / c.width, r.top + (uy * r.height) / c.height, tr);
  }
  wrap(CanvasRenderingContext2D.prototype);
})();
