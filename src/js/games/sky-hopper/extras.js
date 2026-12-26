/* Sky Hopper: stars to grab, a bubble that saves you once, trampolines, bobbing ledges */
(() => {
  const P = ARC.hopper,
    NEED = 12;
  if (!P) return;
  const RM = () => {
    try {
      return matchMedia('(prefers-reduced-motion:reduce)').matches;
    } catch (_) {
      return false;
    }
  };
  const fx = (k, o) => {
      try {
        gnFx(k, o);
      } catch (e) {
        report(e);
      }
    },
    buzz = v => {
      try {
        navigator.vibrate && navigator.vibrate(v);
      } catch (e) {
        report(e);
      }
    };
  let sc = null;
  const starPic = () => {
    if (sc) return sc;
    const v = (sc = document.createElement('canvas'));
    v.width = v.height = 96;
    const g = v.getContext('2d');
    g.translate(48, 50);
    const p = (R, r) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          q = i % 2 ? r : R;
        g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      g.closePath();
    };
    g.lineJoin = 'round';
    g.strokeStyle = '#8A4B00';
    g.lineWidth = 17;
    p(29, 15);
    g.stroke();
    g.strokeStyle = '#FFB52E';
    g.lineWidth = 11;
    g.stroke();
    const q = g.createLinearGradient(-20, -34, 14, 30);
    q.addColorStop(0, '#FFF3B0');
    q.addColorStop(0.45, '#FFD23F');
    q.addColorStop(1, '#FFA41F');
    g.fillStyle = q;
    p(30, 16);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.beginPath();
    g.ellipse(-9, -12, 8, 3.6, -0.7, 0, 7);
    g.fill();
    return v;
  };
  const drawStar = (c, x, y, w, sx) => {
    c.save();
    c.translate(x, y);
    c.scale(sx, 1);
    c.drawImage(starPic(), -w / 2, -w / 2, w, w);
    c.restore();
  };
  /* called by the ledge maker for every new ledge */
  window.__wkHopGen = (S, q, gap, lvl) => {
    const L = S.st || (S.st = []);
    if (q.k === 'g' && !q.spr && !q.pu) {
      const r = S.rnd();
      if (lvl > 130 && r < 0.1) q.k = 'c';
      else if (lvl > 700 && r < 0.24) {
        q.by = q.y;
        q.bp = S.rnd() * 6;
      }
    }
    const r = S.rnd();
    if (lvl < 50) return;
    if (q.spr) {
      if (r < 0.7) for (let i = 0; i < 5; i++) L.push({ x: q.x + 5, y: q.y - 22 - i * 9 });
    } else if (q.k === 'c') {
      if (r < 0.75) for (let i = 0; i < 3; i++) L.push({ x: q.x + (i - 1) * 9, y: q.y - (i === 1 ? 30 : 25) });
    } else if (r < 0.2) {
      const d = q.x < 50 ? 1 : -1;
      for (let i = 0; i < 3; i++)
        L.push({
          x: Math.max(8, Math.min(92, q.x + d * (12 + i * 8))),
          y: q.y - 9 - Math.sin(((i + 1) / 4) * Math.PI) * 6,
        });
    }
  };
  const i0 = P.init;
  P.init = function (S) {
    S.st = [];
    S.ns = 0;
    S.bub = 0;
    return i0.apply(this, arguments);
  };
  const s0 = P.step;
  P.step = function (S, dt) {
    for (const q of S.cl) if (q.by != null && !RM()) q.y = q.by + Math.sin(S.t * 1.7 + q.bp) * 3.4;
    s0.call(this, S, dt);
    if (!S.st) return;
    const p = S.p,
      cy = p.y - 7,
      R = p.fly > 0 ? 15 : 9.5;
    let n = 0;
    for (const s of S.st) {
      if (s.got) continue;
      const dx = s.x - p.x,
        dy = s.y - cy,
        d = Math.hypot(dx, dy);
      if (d < R) {
        s.got = S.t;
        S.score += 5;
        S.ns++;
        n++;
        S._run = S.t - (S._rt || -9) < 0.7 ? (S._run || 0) + 1 : 0;
        S._rt = S.t;
        fx('note', { pitch: 1.15 + Math.min(8, S._run) * 0.09, vol: 0.5 });
      }
    }
    if (n) {
      buzz(6);
      if (S.ns >= NEED && !S.over) {
        S.ns -= NEED;
        if (S.bub) {
          S.score += 100;
          arcPop(S, '+100', p.x, p.y - S.top - 20, '#FFD25E', true);
        } else {
          S.bub = 1;
          S._bt = S.t;
          arcPop(S, 'BUBBLE!', p.x, p.y - S.top - 20, '#BDEBFF', true);
        }
        fx('chime', { vol: 0.6, pitch: 1.15 });
        buzz([12, 30, 18]);
      }
    }
    S.st = S.st.filter(s => s.y < S.top + S.H + 14 && !(s.got && S.t - s.got > 0.3));
  };
  /* the bubble pops: from a monster or from a fall */
  window.__wkHopSave = (S, fall) => {
    if (!S.bub) return false;
    S.bub = 0;
    const p = S.p;
    p.vy = fall ? -168 : -96;
    if (fall) p.y = S.top + S.H + 3;
    S._pop = [S.t, p.x, p.y];
    arcPop(S, 'SAVED!', 50, S.H * 0.42, '#BDEBFF', true);
    fx('pop', { pitch: 0.8 });
    fx('whoosh');
    buzz([20, 30, 40]);
    return true;
  };
  window.__wkHopTramp = (c, S, q, y) => {
    const b = q.tT != null ? (S.t - q.tT) / 0.4 : 1,
      d = b < 1 ? Math.sin(b * Math.PI * 3) * (1 - b) * 2.4 : 0,
      w = 11.5;
    c.save();
    c.translate(q.x, y);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = '#2A2D3A';
    c.lineWidth = 2;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(s * (w - 2.6), 1);
      c.lineTo(s * (w - 1), 7);
      c.stroke();
    }
    c.strokeStyle = '#B9A7F2';
    c.lineWidth = 1.1;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(s * (w - 2.6), 1);
      c.lineTo(s * (w - 1), 7);
      c.stroke();
    }
    c.fillStyle = '#2A2D3A';
    c.beginPath();
    c.ellipse(0, 1.1, w + 0.6, 3.3, 0, 0, 7);
    c.fill();
    let g = c.createLinearGradient(-w, 0, w, 0);
    g.addColorStop(0, '#E0317D');
    g.addColorStop(0.35, '#FF8FBE');
    g.addColorStop(1, '#C2337A');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, 1.1, w, 2.8, 0, 0, 7);
    c.fill();
    c.fillStyle = '#5A2BA8';
    c.beginPath();
    c.ellipse(0, 0.6 + d * 0.3, w - 2, 2 + Math.max(0, d) * 0.4, 0, 0, 7);
    c.fill();
    g = c.createLinearGradient(0, -1, 0, 3);
    g.addColorStop(0, '#A884F5');
    g.addColorStop(1, '#7A4FE0');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, 0.9 + d, w - 2.8, 1.5, 0, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.beginPath();
    c.ellipse(-w * 0.45, -0.6, 2.6, 0.42, -0.12, 0, 7);
    c.fill();
    c.restore();
  };
  window.__wkHopStars = (c, S) => {
    for (const s of S.st || []) {
      const y = s.y - S.top;
      if (y < -6 || y > S.H + 6) continue;
      if (s.got) {
        const k = (S.t - s.got) / 0.3;
        c.globalAlpha = Math.max(0, 1 - k);
        drawStar(c, s.x, y - k * 7, 6.6 * (1 + k * 0.7), 1);
        c.globalAlpha = 1;
      } else
        drawStar(
          c,
          s.x,
          y + Math.sin(S.t * 3 + s.x) * 0.5,
          6.6,
          RM() ? 1 : 0.55 + 0.45 * Math.abs(Math.cos(S.t * 2.2 + s.y * 0.07)),
        );
    }
  };
  window.__wkHopTop = (c, S, px, py) => {
    if (S.bub) {
      const a = Math.min(1, (S.t - S._bt) / 0.25),
        r = 11.4 * (a < 1 ? 1.25 - 0.25 * a : 1) + Math.sin(S.t * 4) * 0.25,
        y = py - 8;
      c.save();
      const g = c.createRadialGradient(px - 3, y - 4, 1, px, y, r);
      g.addColorStop(0, 'rgba(255,255,255,.12)');
      g.addColorStop(0.75, 'rgba(170,225,255,.2)');
      g.addColorStop(1, 'rgba(120,200,255,.6)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(px, y, r, 0, 7);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.95)';
      c.lineWidth = 0.6;
      c.stroke();
      c.lineWidth = 1.1;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(px, y, r - 2, 3.5, 4.4);
      c.stroke();
      c.restore();
    }
    if (S._pop && S.t - S._pop[0] < 0.4) {
      const k = (S.t - S._pop[0]) / 0.4,
        y = Math.min(S.H - 4, S._pop[2] - S.top - 8);
      c.strokeStyle = `rgba(255,255,255,${1 - k})`;
      c.lineWidth = 1.2 * (1 - k) + 0.2;
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628;
        c.beginPath();
        c.moveTo(S._pop[1] + Math.cos(a) * (11 + k * 5), y + Math.sin(a) * (11 + k * 5));
        c.lineTo(S._pop[1] + Math.cos(a) * (13 + k * 9), y + Math.sin(a) * (13 + k * 9));
        c.stroke();
      }
    }
    /* star meter */
    const w = 34,
      x = 4,
      y = 19.5,
      h = 7;
    c.fillStyle = 'rgba(42,45,58,.82)';
    c.beginPath();
    c.roundRect(x, y, w, h, 3.5);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)';
    c.beginPath();
    c.roundRect(x + 8.2, y + 2.3, w - 10.8, 2.4, 1.2);
    c.fill();
    const f = S.bub ? 1 : (S.ns || 0) / NEED;
    if (f > 0) {
      c.fillStyle = S.bub ? '#9BE0FF' : '#FFD23F';
      c.beginPath();
      c.roundRect(x + 8.2, y + 2.3, Math.max(2.4, (w - 10.8) * f), 2.4, 1.2);
      c.fill();
    }
    const jp = S._rt != null && S.t - S._rt < 0.2 ? 1 + Math.sin(((S.t - S._rt) / 0.2) * Math.PI) * 0.3 : 1;
    drawStar(c, x + 4.2, y + 3.4, 7.6 * jp, 1);
  };
  P.how =
    'Your pup bounces on its own. Hold and slide left or right to steer. Quick tap to shoot straight up. Grab 12 stars for a bubble that saves you once.';
  P.rules = [
    'Most points wins',
    'Every step up is a point. Hold and slide left or right to steer; go off one side to come in the other.',
    'Stars are 5 points. Twelve of them make a bubble that saves you from one fall or one monster.',
    'Quick tap to shoot monsters. Landing on top of one stomps it.',
    'Trampolines, springs, the propeller hat and the jetpack launch you.',
    'Blue ledges slide, brown ones crumble, faded ones vanish after one bounce.',
  ];
  try {
  } catch (e) {
    report(e);
  }
})();
