/* Sky Hopper: stars to grab, a bubble that saves you once, trampolines, bobbing ledges */
(() => {
  const hopper = ARC.hopper,
    NEED = 12;
  if (!hopper) return;
  const reducedMotion = () => {
    return LESS_MOTION;
  };
  const fx = (k, o) => {
      playEffect(k, o);
    },
    buzz = v => {
      navigator.vibrate(v);
    };
  let sc = null;
  const starPic = () => {
    if (sc) return sc;
    const canvas = (sc = document.createElement('canvas'));
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.translate(48, 50);
    const p = (R, r) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          q = i % 2 ? r : R;
        ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      ctx.closePath();
    };
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#8A4B00';
    ctx.lineWidth = 17;
    p(29, 15);
    ctx.stroke();
    ctx.strokeStyle = '#FFB52E';
    ctx.lineWidth = 11;
    ctx.stroke();
    const gradient = ctx.createLinearGradient(-20, -34, 14, 30);
    gradient.addColorStop(0, '#FFF3B0');
    gradient.addColorStop(0.45, '#FFD23F');
    gradient.addColorStop(1, '#FFA41F');
    ctx.fillStyle = gradient;
    p(30, 16);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath();
    ctx.ellipse(-9, -12, 8, 3.6, -0.7, 0, 7);
    ctx.fill();
    return canvas;
  };
  const drawStar = (ctx, x, y, w, sx) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, 1);
    ctx.drawImage(starPic(), -w / 2, -w / 2, w, w);
    ctx.restore();
  };
  /* called by the ledge maker for every new ledge */
  window.hopperNewLedge = (state, platform, gap, lvl) => {
    const L = state.st || (state.st = []);
    if (platform.k === 'g' && !platform.spr && !platform.pu) {
      const r = state.rnd();
      if (lvl > 130 && r < 0.1) platform.k = 'c';
      else if (lvl > 700 && r < 0.24) {
        platform.by = platform.y;
        platform.bp = state.rnd() * 6;
      }
    }
    const r = state.rnd();
    if (lvl < 50) return;
    if (platform.spr) {
      if (r < 0.7) for (let i = 0; i < 5; i++) L.push({ x: platform.x + 5, y: platform.y - 22 - i * 9 });
    } else if (platform.k === 'c') {
      if (r < 0.75)
        for (let i = 0; i < 3; i++) L.push({ x: platform.x + (i - 1) * 9, y: platform.y - (i === 1 ? 30 : 25) });
    } else if (r < 0.2) {
      const d = platform.x < 50 ? 1 : -1;
      for (let i = 0; i < 3; i++)
        L.push({
          x: Math.max(8, Math.min(92, platform.x + d * (12 + i * 8))),
          y: platform.y - 9 - Math.sin(((i + 1) / 4) * Math.PI) * 6,
        });
    }
  };

  hopper.init = function (state) {
    state.st = [];
    state.ns = 0;
    state.bub = 0;
    return hopper.initClimb(...arguments);
  };

  hopper.step = function (state, dt) {
    for (const cloud of state.cl)
      if (cloud.by != null && !reducedMotion()) {
        cloud.wasY = cloud.y;
        cloud.y = cloud.by + Math.sin(state.t * 1.7 + cloud.bp) * 3.4;
      }
    hopper.stepSparks(state, dt);
    if (!state.st) return;
    const player = state.p,
      cy = player.y - 7,
      R = player.fly > 0 ? 15 : 9.5;
    let n = 0;
    for (const s of state.st) {
      if (s.got) continue;
      const dx = s.x - player.x,
        dy = s.y - cy,
        distance = Math.hypot(dx, dy);
      if (distance < R) {
        s.got = state.t;
        state.score += 5;
        state.ns++;
        n++;
        state._run = state.t - (state._rt || -9) < 0.7 ? (state._run || 0) + 1 : 0;
        state._rt = state.t;
        fx('note', { pitch: 1.15 + Math.min(8, state._run) * 0.09, vol: 0.5 });
      }
    }
    if (n) {
      buzz(6);
      if (state.ns >= NEED && !state.over) {
        state.ns -= NEED;
        if (state.bub) {
          state.score += 100;
          arcPop(state, '+100', player.x, player.y - state.top - 20, '#FFD25E', true);
        } else {
          state.bub = 1;
          state._bt = state.t;
          arcPop(state, 'BUBBLE!', player.x, player.y - state.top - 20, '#BDEBFF', true);
        }
        fx('chime', { vol: 0.6, pitch: 1.15 });
        buzz([12, 30, 18]);
      }
    }
    state.st = state.st.filter(s => s.y < state.top + state.H + 14 && !(s.got && state.t - s.got > 0.3));
  };
  /* the bubble pops: from a monster or from a fall */
  window.hopperBubblePop = (state, fall) => {
    if (!state.bub) return false;
    state.bub = 0;
    const player = state.p;
    player.vy = fall ? -168 : -96;
    if (fall) player.y = state.top + state.H + 3;
    state._pop = [state.t, player.x, player.y];
    arcPop(state, 'SAVED!', 50, state.H * 0.42, '#BDEBFF', true);
    fx('pop', { pitch: 0.8 });
    fx('whoosh');
    buzz([20, 30, 40]);
    return true;
  };
  window.hopperTrampoline = (ctx, state, cloud, y) => {
    const b = cloud.tT != null ? (state.t - cloud.tT) / 0.4 : 1,
      d = b < 1 ? Math.sin(b * Math.PI * 3) * (1 - b) * 2.4 : 0,
      w = 11.5;
    ctx.save();
    ctx.translate(cloud.x, y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2A2D3A';
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * (w - 2.6), 1);
      ctx.lineTo(side * (w - 1), 7);
      ctx.stroke();
    }
    ctx.strokeStyle = '#B9A7F2';
    ctx.lineWidth = 1.1;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * (w - 2.6), 1);
      ctx.lineTo(side * (w - 1), 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#2A2D3A';
    ctx.beginPath();
    ctx.ellipse(0, 1.1, w + 0.6, 3.3, 0, 0, 7);
    ctx.fill();
    let gradient = ctx.createLinearGradient(-w, 0, w, 0);
    gradient.addColorStop(0, '#E0317D');
    gradient.addColorStop(0.35, '#FF8FBE');
    gradient.addColorStop(1, '#C2337A');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, 1.1, w, 2.8, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#5A2BA8';
    ctx.beginPath();
    ctx.ellipse(0, 0.6 + d * 0.3, w - 2, 2 + Math.max(0, d) * 0.4, 0, 0, 7);
    ctx.fill();
    gradient = ctx.createLinearGradient(0, -1, 0, 3);
    gradient.addColorStop(0, '#A884F5');
    gradient.addColorStop(1, '#7A4FE0');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, 0.9 + d, w - 2.8, 1.5, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath();
    ctx.ellipse(-w * 0.45, -0.6, 2.6, 0.42, -0.12, 0, 7);
    ctx.fill();
    ctx.restore();
  };
  window.hopperStars = (ctx, state) => {
    for (const s of state.st || []) {
      const y = s.y - state.top;
      if (y < -6 || y > state.H + 6) continue;
      if (s.got) {
        const k = (state.t - s.got) / 0.3;
        ctx.globalAlpha = Math.max(0, 1 - k);
        drawStar(ctx, s.x, y - k * 7, 6.6 * (1 + k * 0.7), 1);
        ctx.globalAlpha = 1;
      } else
        drawStar(
          ctx,
          s.x,
          y + Math.sin(state.t * 3 + s.x) * 0.5,
          6.6,
          reducedMotion() ? 1 : 0.55 + 0.45 * Math.abs(Math.cos(state.t * 2.2 + s.y * 0.07)),
        );
    }
  };
  window.hopperTopLayer = (ctx, state, px, py) => {
    if (state.bub) {
      const a = Math.min(1, (state.t - state._bt) / 0.25),
        r = 11.4 * (a < 1 ? 1.25 - 0.25 * a : 1) + Math.sin(state.t * 4) * 0.25,
        y = py - 8;
      ctx.save();
      const gradient = ctx.createRadialGradient(px - 3, y - 4, 1, px, y, r);
      gradient.addColorStop(0, 'rgba(255,255,255,.12)');
      gradient.addColorStop(0.75, 'rgba(170,225,255,.2)');
      gradient.addColorStop(1, 'rgba(120,200,255,.6)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(px, y, r, 0, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 0.6;
      ctx.stroke();
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(px, y, r - 2, 3.5, 4.4);
      ctx.stroke();
      ctx.restore();
    }
    if (state._pop && state.t - state._pop[0] < 0.4) {
      const k = (state.t - state._pop[0]) / 0.4,
        y = Math.min(state.H - 4, state._pop[2] - state.top - 8);
      ctx.strokeStyle = `rgba(255,255,255,${1 - k})`;
      ctx.lineWidth = 1.2 * (1 - k) + 0.2;
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628;
        ctx.beginPath();
        ctx.moveTo(state._pop[1] + Math.cos(a) * (11 + k * 5), y + Math.sin(a) * (11 + k * 5));
        ctx.lineTo(state._pop[1] + Math.cos(a) * (13 + k * 9), y + Math.sin(a) * (13 + k * 9));
        ctx.stroke();
      }
    }
    /* star meter */
    const w = 34,
      x = 4,
      y = 19.5,
      h = 7;
    ctx.fillStyle = 'rgba(42,45,58,.82)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 3.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.beginPath();
    ctx.roundRect(x + 8.2, y + 2.3, w - 10.8, 2.4, 1.2);
    ctx.fill();
    const f = state.bub ? 1 : (state.ns || 0) / NEED;
    if (f > 0) {
      ctx.fillStyle = state.bub ? '#9BE0FF' : '#FFD23F';
      ctx.beginPath();
      ctx.roundRect(x + 8.2, y + 2.3, Math.max(2.4, (w - 10.8) * f), 2.4, 1.2);
      ctx.fill();
    }
    const jp =
      state._rt != null && state.t - state._rt < 0.2 ? 1 + Math.sin(((state.t - state._rt) / 0.2) * Math.PI) * 0.3 : 1;
    drawStar(ctx, x + 4.2, y + 3.4, 7.6 * jp, 1);
  };
  hopper.how =
    'Your pup bounces on its own. Hold and slide left or right to steer. Quick tap to shoot straight up. Grab 12 stars for a bubble that saves you once.';
  hopper.rules = [
    'Most points wins',
    'Every step up is a point. Hold and slide left or right to steer; go off one side to come in the other.',
    'Stars are 5 points. Twelve of them make a bubble that saves you from one fall or one monster.',
    'Quick tap to shoot monsters. Landing on top of one stomps it.',
    'Trampolines, springs, the propeller hat and the jetpack launch you.',
    'Blue ledges slide, brown ones crumble, faded ones vanish after one bounce.',
  ];
})();
