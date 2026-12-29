/* Kart Dash: engine, music, and everything that sparks */
const KA = {
  eng: null,
  last: 0,
  mus: { on: 0, nt: 0, st: 0, bpm: 138 },
  nz: null,
  A() {
    try {
      if (SoundState.muted) return null;
      const A = sharedAudio();
      return A;
    } catch (_) {
      return null;
    }
  },
  noiseBuf(A) {
    if (!this.nz || this.nz.sampleRate !== A.sampleRate) {
      const n = A.sampleRate,
        b = A.createBuffer(1, n, n),
        ch = b.getChannelData(0);
      for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
      this.nz = b;
    }
    return this.nz;
  },
  tone(A, f, f2, d, type, vol, at, out) {
    const t = A.currentTime + (at || 0),
      os = A.createOscillator(),
      g = A.createGain();
    os.type = type || 'sine';
    os.frequency.setValueAtTime(f, t);
    if (f2) os.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol || 0.1, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0006, t + d);
    os.connect(g).connect(out || A.destination);
    os.start(t);
    os.stop(t + d + 0.03);
  },
  noise(A, d, f, q, vol, at, type, f2) {
    const t = A.currentTime + (at || 0),
      s = A.createBufferSource();
    s.buffer = this.noiseBuf(A);
    const fl = A.createBiquadFilter();
    fl.type = type || 'bandpass';
    fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    fl.Q.value = q || 1;
    const g = A.createGain();
    g.gain.setValueAtTime(vol || 0.1, t);
    g.gain.exponentialRampToValueAtTime(0.0006, t + d);
    s.connect(fl).connect(g).connect(A.destination);
    s.start(t, Math.random() * 0.5, d + 0.05);
  },
  seq(A, notes, step, type, vol, len) {
    notes.forEach((m, i) => {
      if (m != null)
        this.tone(A, 440 * Math.pow(2, (m - 69) / 12), 0, len || step * 1.4, type || 'triangle', vol || 0.06, i * step);
    });
  },
  sfx(k, o) {
    const A = this.A();
    if (!A) return;
    o = o || {};
    const T = (...a) => this.tone(A, ...a),
      N = (...a) => this.noise(A, ...a);
    switch (k) {
      case 'beep':
        T(660, 0, 0.16, 'square', 0.045);
        T(1320, 0, 0.12, 'sine', 0.03);
        break;
      case 'go':
        T(1320, 0, 0.5, 'square', 0.05);
        T(660, 0, 0.5, 'triangle', 0.07);
        N(0.3, 3000, 0.8, 0.03);
        break;
      case 'coin':
        T(988, 0, 0.07, 'square', 0.03);
        T(1319, 0, 0.22, 'square', 0.03, 0.065);
        break;
      case 'box':
        this.seq(A, [79, 83, 86, 91], 0.035, 'triangle', 0.06, 0.09);
        N(0.25, 6000, 2, 0.03, 0, 'highpass');
        T(300, 900, 0.1, 'sine', 0.05);
        break;
      case 'roul':
        T(1700 + Math.random() * 300, 0, 0.025, 'triangle', 0.022);
        break;
      case 'item':
        T(880, 1760, 0.12, 'triangle', 0.07);
        T(1320, 0, 0.14, 'sine', 0.04, 0.09);
        break;
      case 'boost': {
        const tr = o.tier || 1;
        N(0.5 + tr * 0.08, 700, 0.7, 0.12, 0, 'bandpass', 2400);
        T(150 + tr * 30, 480 + tr * 90, 0.38, 'sawtooth', 0.03);
        T(300, 900 + tr * 150, 0.3, 'triangle', 0.04, 0.04);
        break;
      }
      case 'tier':
        T(900 + (o.tier || 1) * 280, 0, 0.08, 'triangle', 0.06);
        T(1800 + (o.tier || 1) * 400, 0, 0.05, 'sine', 0.025, 0.03);
        break;
      case 'jump':
        T(220, 700, 0.2, 'triangle', 0.07);
        N(0.25, 1500, 0.8, 0.05);
        break;
      case 'land':
        T(110, 50, 0.16, 'sine', 0.2);
        N(0.09, 900, 1, 0.08);
        break;
      case 'spin':
        T(760, 150, 0.75, 'triangle', 0.07);
        T(380, 90, 0.7, 'sawtooth', 0.02);
        N(0.55, 2600, 4, 0.06, 0, 'bandpass', 1400);
        break;
      case 'bonk':
        T(130, 55, 0.2, 'sine', 0.22);
        N(0.1, 900, 1.2, 0.16);
        T(420, 300, 0.08, 'square', 0.03);
        break;
      case 'bump':
        N(0.06, 1800, 2, 0.12);
        T(200, 140, 0.07, 'triangle', 0.06);
        break;
      case 'shell':
        N(0.14, 4200, 2, 0.08);
        T(380, 980, 0.12, 'triangle', 0.06);
        break;
      case 'hit':
        T(320, 110, 0.18, 'triangle', 0.08);
        N(0.12, 1200, 1, 0.1);
        this.seq(A, [84, 88], 0.06, 'square', 0.02, 0.08);
        break;
      case 'banana':
        T(520, 260, 0.12, 'triangle', 0.05);
        break;
      case 'starb': {
        const sc = [72, 76, 79, 84, 79, 76];
        T(440 * Math.pow(2, (sc[(o.i || 0) % 6] + 12 - 69) / 12), 0, 0.1, 'square', 0.018);
        break;
      }
      case 'star':
        this.seq(A, [72, 76, 79, 84, 88, 91, 96], 0.045, 'square', 0.025, 0.08);
        break;
      case 'bolt':
        N(0.6, 600, 0.5, 0.25, 0, 'lowpass', 120);
        T(90, 40, 0.6, 'sawtooth', 0.06);
        break;
      case 'lap':
        T(784, 0, 0.12, 'triangle', 0.07);
        T(1046, 0, 0.28, 'triangle', 0.07, 0.11);
        break;
      case 'final':
        try {
          window.GameMusic && GameMusic.rate(1.07);
        } catch (e) {
          report(e);
        }
        this.seq(A, [72, 76, 79, 84, null, 84], 0.09, 'square', 0.035, 0.12);
        this.seq(A, [60, 64, 67, 72, null, 72], 0.09, 'triangle', 0.06, 0.12);
        break;
      case 'whistle':
        T(2400, 2300, 0.18, 'sine', 0.06);
        T(2400, 2600, 0.3, 'sine', 0.06, 0.2);
        break;
      case 'up':
        T(1046, 0, 0.06, 'triangle', 0.035);
        T(1397, 0, 0.09, 'triangle', 0.035, 0.055);
        break;
      case 'down':
        T(523, 392, 0.14, 'triangle', 0.03);
        break;
      case 'hop':
        T(260, 560, 0.1, 'triangle', 0.08);
        N(0.12, 2200, 1.5, 0.05);
        break;
      case 'tap':
        T(1500, 0, 0.03, 'triangle', 0.02);
        break;
      case 'count':
        T(1200 + (o.i || 0) * 30, 0, 0.03, 'square', 0.015);
        break;
      case 'fin': {
        const pl = o.place || 8;
        if (pl === 1) {
          this.seq(A, [60, 64, 67, 72, 67, 72, 76, 79], 0.1, 'square', 0.03, 0.14);
          this.seq(A, [48, 52, 55, 60, 55, 60, 64, 67], 0.1, 'triangle', 0.08, 0.14);
          this.seq(A, [null, null, null, null, null, null, null, null, 84], 0.1, 'triangle', 0.06, 0.7);
        } else if (pl <= 3) {
          this.seq(A, [67, 72, 76, 79, 76, 79], 0.11, 'square', 0.028, 0.15);
          this.seq(A, [55, 60, 64, 67, 64, 67], 0.11, 'triangle', 0.07, 0.15);
        } else {
          this.seq(A, [67, 65, 64, 60], 0.16, 'triangle', 0.07, 0.22);
          this.seq(A, [55, 53, 52, 48], 0.16, 'triangle', 0.05, 0.22);
        }
        break;
      }
    }
  },
  /* engine: buzzy saw through a lowpass, pitch follows speed; tyre squeal while drifting */
  engStart() {
    const A = this.A();
    if (!A || this.eng) return;
    const E = {},
      t = A.currentTime;
    E.out = A.createGain();
    E.out.gain.setValueAtTime(0, t);
    E.out.gain.linearRampToValueAtTime(0.05, t + 0.25);
    E.out.connect(A.destination);
    E.lp = A.createBiquadFilter();
    E.lp.type = 'lowpass';
    E.lp.frequency.value = 500;
    E.lp.Q.value = 3;
    E.lp.connect(E.out);
    E.o1 = A.createOscillator();
    E.o1.type = 'sawtooth';
    E.o1.frequency.value = 48;
    E.o2 = A.createOscillator();
    E.o2.type = 'square';
    E.o2.frequency.value = 24;
    const g2 = A.createGain();
    g2.gain.value = 0.45;
    E.o1.connect(E.lp);
    E.o2.connect(g2).connect(E.lp);
    E.lfo = A.createOscillator();
    E.lfo.frequency.value = 9;
    const lg = A.createGain();
    lg.gain.value = 0.012;
    E.lfo.connect(lg).connect(E.out.gain);
    E.sq = A.createBufferSource();
    E.sq.buffer = this.noiseBuf(A);
    E.sq.loop = true;
    E.bp = A.createBiquadFilter();
    E.bp.type = 'bandpass';
    E.bp.frequency.value = 2600;
    E.bp.Q.value = 5;
    E.sg = A.createGain();
    E.sg.gain.value = 0;
    E.sq.connect(E.bp).connect(E.sg).connect(A.destination);
    for (const o of [E.o1, E.o2, E.lfo, E.sq]) o.start(t);
    E.A = A;
    this.eng = E;
    if (!this.wd) {
      this.wd = setInterval(() => {
        if ((this.eng || this.mus.on) && performance.now() - this.last > 350) {
          this.engStop();
          this.mus.on = 0;
        }
      }, 250);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.engStop();
          this.mus.on = 0;
        }
      });
    }
  },
  engSet(f, lp, sq, sf) {
    const E = this.eng;
    if (!E) return;
    const t = E.A.currentTime;
    E.o1.frequency.setTargetAtTime(f, t, 0.07);
    E.o2.frequency.setTargetAtTime(f * 0.5, t, 0.07);
    E.lfo.frequency.setTargetAtTime(f * 0.18, t, 0.1);
    E.lp.frequency.setTargetAtTime(lp, t, 0.08);
    E.sg.gain.setTargetAtTime(sq, t, 0.05);
    E.bp.frequency.setTargetAtTime(sf, t, 0.1);
  },
  engStop() {
    const E = this.eng;
    if (!E) return;
    this.eng = null;
    try {
      const t = E.A.currentTime;
      E.out.gain.cancelScheduledValues(t);
      E.out.gain.setTargetAtTime(0, t, 0.06);
      E.sg.gain.setTargetAtTime(0, t, 0.04);
      for (const o of [E.o1, E.o2, E.lfo, E.sq]) o.stop(t + 0.4);
    } catch (e) {
      report(e);
    }
  },
  /* music: a light original loop (C Am F G), faster on the final lap */
  music(on) {
    const A = this.A();
    const M = this.mus;
    /* the recorded song plays instead of this one */ if (window.GameMusic && GameMusic.has('kart')) {
      M.on = 0;
      try {
        GameMusic.rate(1);
      } catch (e) {
        report(e);
      }
      return;
    }
    if (!on) {
      M.on = 0;
      return;
    }
    if (!A) return;
    M.on = 1;
    M.nt = A.currentTime + 0.08;
    M.st = 0;
    M.bpm = 138;
  },
  musTick() {
    const M = this.mus;
    if (!M.on) return;
    const A = this.A();
    if (!A) {
      M.on = 0;
      return;
    }
    const e = 60 / M.bpm / 2;
    if (M.nt < A.currentTime - 0.3) M.nt = A.currentTime + 0.05;
    const CH = [
        [48, 52, 55],
        [45, 48, 52],
        [41, 45, 48],
        [43, 47, 50],
      ],
      LA = [
        [0, null, 2, 1, 0, null, 2, 3],
        [3, null, 2, null, 1, 0, 1, 2],
        [0, 1, 2, null, 3, 2, 1, null],
        [2, null, 1, null, 0, null, null, null],
      ];
    while (M.nt < A.currentTime + 0.18) {
      const s = M.st,
        bar = (s >> 3) % 8,
        b = s & 7,
        ch = CH[bar % 4],
        t0 = M.nt - A.currentTime;
      const f = m => 440 * Math.pow(2, (m - 69) / 12);
      this.tone(A, f(ch[0] + (b % 2 ? 12 : 0) - 12), 0, e * 0.9, 'triangle', 0.07, t0);
      const li = LA[(bar % 4) + (bar >= 4 ? 0 : 0)][b],
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24];
      if (li != null) this.tone(A, f(arp[li] + (bar >= 4 && b === 0 ? 2 : 0)), 0, e * 1.6, 'square', 0.016, t0);
      if (b % 2 === 0) this.noise(A, 0.03, 8000, 1, 0.012, t0, 'highpass');
      if (b === 2 || b === 6) this.noise(A, 0.09, 1800, 0.7, 0.03, t0);
      M.nt += e;
      M.st++;
    }
  },
};
const KX = {
  ease: {
    back: u => {
      const c1 = 1.70158,
        c3 = c1 + 1;
      return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
    },
    out: u => 1 - Math.pow(1 - u, 3),
    el: u => (u <= 0 ? 0 : u >= 1 ? 1 : Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * 2.094) + 1),
  },
  tops(r) {
    const a = [1.22, 1.2, 1.185, 1.17, 1.155, 1.14, 1.125];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  /* rubber band: rivals behind you push harder, rivals far ahead ease off, so the pack stays close */
  rub(gap, G) {
    if (window.kartWordsHidden && kartWordsHidden() && window.Kart3D && Kart3D.K.pack4) {
      const a = Math.abs(gap);
      if (a < 0.015) return 0;
      return gap > 0 ? Math.min(0.08, (gap - 0.015) * 1.6) : Math.max(-0.05, gap + 0.015);
    }
    if (window.kartWordsHidden && kartWordsHidden() && window.Kart3D && Kart3D.K.pack3)
      return gap > 0 ? Math.min(0.24, 0.03 + gap * 7) : Math.max(-0.12, gap * 3);
    if (window.kartWordsHidden && kartWordsHidden() && window.Kart3D && Kart3D.K.pack)
      return gap > 0 ? Math.min(0.09, gap * 2.2) : Math.max(-0.06, gap * 1.6);
    return gap > 0 ? Math.min(0.055, gap * 1.2) : Math.max(-0.022, gap * 0.55);
  },
  react(m, dur) {
    const G = this.G;
    if (!G) return;
    G.mood = { m, t0: G.t, until: G.t + (dur || 1) };
  },
  mood(G) {
    const M = G.mood;
    return M && G.t < M.until ? M : null;
  },
  frame(S, G, d, dt) {
    this.G = G;
    KA.last = performance.now();
    const run = !S.over && !(G.fin && G.fin.t > 2.5);
    if (run && !KA.eng) KA.engStart();
    if (!run && KA.eng) KA.engStop();
    if (KA.eng) {
      const pct = d.v / MAX,
        off = Math.abs(d.x) > 1.02;
      let f, lp;
      if (G.cd > 0) {
        const rev = S.dr ? 1 : 0;
        f = rev ? 118 + Math.sin(G.t * 30) * 10 : 40 + Math.sin(G.t * 6) * 2;
        lp = rev ? 1500 : 480;
      } else {
        f = 46 + pct * 112 + (d.boost > 0 ? 26 : 0) + (off ? -10 : 0) + (d.spin > 0 ? -20 : 0);
        lp = 520 + pct * 1300 + (d.boost > 0 ? 500 : 0);
      }
      if (window.Kart3D && Kart3D.on && Kart3D.ok && G.cd <= 0) {
        try {
          const r = Kart3D.eng(G, d, pct, off, dt);
          f = r[0];
          lp = r[1];
        } catch (e) {
          report(e);
        }
      }
      const tt = d.drift ? d.drift.t : 0;
      KA.engSet(
        f,
        lp,
        d.drift && !off ? 0.028 : off && pct > 0.3 ? 0.012 : 0,
        tt >= 2.4 ? 3600 : tt >= 1.5 ? 3100 : 2600,
      );
    }
    KA.musTick();
    if (d.inv > 0 && !G.fin) {
      if (Math.random() < dt * 30)
        this.burst(
          G,
          VW / 2 + (Math.random() - 0.5) * 140,
          (G.myY || 600) - 40 - Math.random() * 90,
          1,
          ['#FFE36B', '#fff', '#FF9AE0', '#9BE8FF'],
          160,
          0.5,
          -60,
        );
      if (Math.floor(G.t * 6.6) !== Math.floor((G.t - dt) * 6.6)) KA.sfx('starb', { i: Math.floor(G.t * 6.6) });
    }
    if (d.sq > 0) d.sq = Math.max(0, d.sq - dt * 2.2);
    if (G.parts && G.parts.length) {
      for (const q of G.parts) {
        q.t += dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.vy += q.g * dt;
      }
      G.parts = G.parts.filter(q => q.t < q.life);
    }
  },
  burst(G, x, y, n, cols, sp, life, g) {
    G.parts = G.parts || [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283,
        v = sp * (0.4 + Math.random() * 0.6);
      G.parts.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - sp * 0.4,
        t: 0,
        life: life * (0.7 + Math.random() * 0.5),
        g: g == null ? 900 : g,
        col: cols[i % cols.length],
        r: 4 + Math.random() * 5,
        rot: Math.random() * 6,
      });
    }
  },
  drawParts(c, G) {
    if (!G.parts) return;
    for (const q of G.parts) {
      const u = q.t / q.life;
      c.globalAlpha = Math.max(0, 1 - u * u);
      c.fillStyle = q.col;
      const fw = q.r * (0.25 + 0.75 * Math.abs(Math.cos(q.rot + q.t * 8)));
      c.fillRect(q.x - fw / 2, q.y - q.r * 0.35, fw, q.r * 0.7);
    }
    c.globalAlpha = 1;
  },
  hopH(d) {
    return d.hop > 0 && d.hop0 ? Math.sin(Math.PI * (1 - d.hop / d.hop0)) * (d.hop0 > 0.3 ? 0.9 : 0.6) : 0;
  },
  placeChg(G, a, b) {
    if (a == null || G.cd > 0 || G.fin || G.t - (G.pcT || 0) < 0.35) return;
    G.pcT = G.t;
    if (b < a) {
      KA.sfx('up');
      if (!this.mood(G)) this.react('cheer', 0.9);
    } else {
      KA.sfx('down');
      if (!this.mood(G)) this.react('pout', 0.9);
    }
  },
  face(c, mood, x, y, r, t, Z) {
    try {
      if (window.Reactions && Reactions.face(c, me, mood || '', x, y, r, t, Z)) return true;
      if (typeof Reactions !== 'undefined' && Reactions.face(c, me, mood || '', x, y, r, t, Z)) return true;
    } catch (e) {
      report(e);
    }
    c.fillStyle = PCOL[me] || '#FF2D87';
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
    return false;
  },
  list(c, G, d, t, Z, PZ0) {
    const L2 = G.LEN,
      list = G.cpu.map(C => ({ id: C.name, nid: C.nid, col: C.col, v: C.wraps * L2 + C.z, me: 0 }));
    list.push({ id: '_me', col: PCOL[me] || '#FF2D87', v: d.tot + PZ0, me: 1 });
    list.sort((a, b) => b.v - a.v);
    G.ly = G.ly || {};
    const y0 = 212,
      rh = 39,
      dt = Math.min(0.05, G.ldt || 0.016);
    list.forEach((o, i) => {
      const ty = y0 + i * rh;
      let y = G.ly[o.id];
      y = y == null ? ty : y + (ty - y) * Math.min(1, dt * 12);
      G.ly[o.id] = y;
      o.y = y;
      o.i = i;
      o.ox = y > ty + 1 ? Math.min(22, (y - ty) * 0.7) : 0;
    });
    list.sort((a, b) => a.me - b.me);
    for (const o of list) {
      const y = o.y;
      c.save();
      c.translate(o.ox, 0);
      if (o.me) {
        const M = this.mood(G);
        c.fillStyle = 'rgba(28,27,84,.72)';
        rr(c, 6, y - 21, 96, 42, 21);
        c.fill();
        c.lineWidth = 2.5;
        c.strokeStyle = '#FFD24A';
        rr(c, 6, y - 21, 96, 42, 21);
        c.stroke();
        txt(c, String(o.i + 1), 28, y + 1, 24, '#FFD24A', 'center', '#1C1B3A');
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(70, y, 20, 0, 7);
        c.fill();
        this.face(c, M ? M.m : '', 70, y, 17.5, M ? G.t - M.t0 : -1, Z);
      } else {
        c.fillStyle = 'rgba(28,27,84,.5)';
        rr(c, 10, y - 16, 66, 32, 16);
        c.fill();
        txt(c, String(o.i + 1), 26, y + 1, 17, '#fff', 'center');
        this.npcFace(c, o.nid, '', 54, y, 13, o.col);
      }
      c.restore();
    }
  },
  /*
   * Where everything stands on the results board. Upright: face, places, points, button from top to bottom.
   * Sideways there is no height for that, so the places go beside the rest and grow to fill the board.
   */
  boardPlaces(VW, VH, teams) {
    if (VW <= VH * 1.2) {
      const px = VW * 0.1,
        pw = VW * 0.8,
        py = VH * 0.14,
        rh = 38,
        ph = 176 + rh * 8 + 104;
      return {
        px,
        pw,
        py,
        ph,
        rh,
        big: 1,
        mid: VW / 2,
        face: py + 62,
        cup: px + 24,
        place: px + pw - 80,
        title: py + 136,
        lx: px,
        lw: pw,
        rows: py + 180,
        points: py + ph - 80,
        go: py + ph - 32,
      };
    }
    const px = VW * 0.03,
      pw = VW * 0.94,
      py = VH * 0.03,
      ph = VH * (teams ? 0.7 : 0.94), // the team banner stands under the board
      col = Math.max(320, pw * 0.36),
      mid = px + col / 2,
      rh = (ph - 28) / 8,
      lw = pw - col;
    return {
      side: true,
      px,
      pw,
      py,
      ph,
      rh,
      big: Math.min(rh / 38, lw / 330),
      mid,
      face: py + ph * 0.24,
      cup: mid - 142,
      place: mid + 98,
      title: py + ph * 0.24 + 90,
      lx: px + col,
      lw,
      rows: py + 14 + rh / 2,
      points: py + ph * 0.68,
      go: py + ph * 0.86,
    };
  },
  fin(c, S, G, VW, VH, t, dt, Z) {
    const F = G.fin;
    if (!F.order) {
      const L3 = G.LEN,
        arr = G.cpu
          .map(C => ({ n: C.name, nid: C.nid, col: C.col, tot: C.wraps * L3 + C.z }))
          .sort((p, q) => q.tot - p.tot);
      arr.splice(F.place - 1, 0, { n: 'YOU', me: 1, col: PCOL[me] });
      F.order = arr;
      F.sc0 = S.score;
    }
    if (F.t > 0.35 && !F.bs) {
      F.bs = 1;
      KA.sfx('fin', { place: F.place });
      KV(F.place <= 3 ? [20, 40, 20, 40, 60] : 30);
      if (F.place <= 3) {
        const cols = ['#FFD24A', '#FF5FB8', '#4FB8FF', '#3DD68C', '#fff', '#FF8A3D'];
        for (let i = 0; i < 95; i++) {
          const x = Math.random() * VW;
          (G.parts = G.parts || []).push({
            x,
            y: -20 - Math.random() * VH * 0.5,
            vx: (Math.random() - 0.5) * 80,
            vy: 120 + Math.random() * 160,
            t: 0,
            life: 4 + Math.random() * 1.5,
            g: 40,
            col: cols[i % cols.length],
            r: 7 + Math.random() * 7,
            rot: Math.random() * 6,
          });
        }
      }
    }
    const u = Math.min(1, Math.max(0, (F.t - 0.25) / 0.45)),
      k = u <= 0 ? 0 : this.ease.back(u),
      B = this.boardPlaces(VW, VH, G.team),
      { px, pw, py, ph, rh, big, mid } = B;
    if (u <= 0) return;
    G.pops.length = 0;
    c.fillStyle = `rgba(12,10,40,${0.38 * Math.min(1, u * 2)})`;
    c.fillRect(0, 0, VW, VH);
    c.save();
    c.translate(VW / 2, py + ph / 2);
    c.scale(0.55 + 0.45 * k, 0.55 + 0.45 * k);
    c.translate(-VW / 2, -(py + ph / 2));
    const BODY = c => {
      c.fillStyle = '#1E1B52';
      rr(c, px, py, pw, ph, 26);
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = F.place === 1 ? '#FFD24A' : F.place <= 3 ? '#9FD3FF' : 'rgba(255,255,255,.6)';
      rr(c, px, py, pw, ph, 26);
      c.stroke();
      let lz = 'pout';
      try {
        lz = CH.get(me).lose || 'pout';
      } catch (e) {
        report(e);
      }
      const M = F.place <= 3 ? 'cheer' : F.place <= 6 ? '' : lz,
        ft = F.t - 0.7;
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(mid, B.face, 47, 0, 7);
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = F.place === 1 ? '#FFD24A' : '#fff';
      c.stroke();
      this.face(c, M, mid, B.face, 43, ft > 0 && ft < 1 ? ft : -1, Z);
      const PI = placeImg(F.place),
        ps = 0.62;
      c.save();
      c.translate(B.place, B.face + 16);
      c.rotate(-0.08);
      c.scale(ps, ps);
      c.drawImage(PI.cv, -PI.w / 2, -PI.h + 70, PI.w, PI.h);
      c.restore();
      const TR = window.kartItems && kartItems.trophy;
      if (F.place <= 3 && TR && TR.complete && TR.naturalWidth) {
        const th = 78,
          tw = (th * TR.naturalWidth) / TR.naturalHeight;
        c.drawImage(TR, B.cup, B.face - 40, tw, th);
      }
      txt(
        c,
        F.place === 1 ? 'YOU WIN!' : F.place <= 3 ? 'PODIUM!' : 'Finished',
        mid,
        B.title,
        40,
        F.place === 1 ? '#FFD24A' : '#fff',
        'center',
        '#1C1B3A',
      );
      c.save();
      rr(c, B.lx + 4, py, B.lw - 8, ph, 22);
      c.clip();
      F.order.forEach((o, i) => {
        const a = F.t - 0.75 - i * 0.09;
        if (a <= 0) return;
        const e = this.ease.out(Math.min(1, a / 0.3)),
          y = B.rows + i * rh,
          dx = (1 - e) * 60;
        c.globalAlpha = e;
        if (o.me) {
          c.fillStyle = '#FFD24A';
          rr(c, B.lx + 12 + dx, y - rh / 2 + 3, B.lw - 24, rh - 6, 12);
          c.fill();
        }
        txt(c, String(i + 1), B.lx + 12 + 28 * big + dx, y + 1, 24 * big, o.me ? '#1C1B3A' : '#fff', 'center');
        if (o.me) {
          c.fillStyle = '#fff';
          c.beginPath();
          c.arc(B.lx + 12 + 68 * big + dx, y, 14 * big, 0, 7);
          c.fill();
          this.face(c, M, B.lx + 12 + 68 * big + dx, y, 12.5 * big, -1, Z);
        } else this.npcFace(c, o.nid, i === 0 ? 'cheer' : '', B.lx + 12 + 68 * big + dx, y, 12 * big, o.col);
        txt(c, o.n, B.lx + 12 + 92 * big + dx, y + 1, 22 * big, o.me ? '#1C1B3A' : '#fff', 'left');
        txt(
          c,
          '+' + (KartItems.PTS[i] || 0),
          B.lx + B.lw - 12 - (o.me ? 110 : 16) * big + dx,
          y + 1,
          20 * big,
          o.me ? '#B2560A' : '#FFD24A',
          'right',
        );
        if (o.me) {
          const tm = F.time,
            mm = Math.floor(tm / 60),
            ss = (tm % 60).toFixed(2).padStart(5, '0');
          txt(c, `${mm}:${ss}`, B.lx + B.lw - 12 - 16 * big + dx, y + 1, 20 * big, '#1C1B3A', 'right');
        }
        c.globalAlpha = 1;
      });
      c.restore();
    };
    /* once everything has landed the board is a still picture: paint it once */
    if (F.t > 1.85 && k >= 1) {
      if (!F.cv) {
        F.cv = document.createElement('canvas');
        F.cv.width = Math.round(VW * Z);
        F.cv.height = Math.round(VH * Z);
        const q = F.cv.getContext('2d');
        q.setTransform(Z, 0, 0, Z, 0, 0);
        BODY(q);
      }
      c.drawImage(F.cv, 0, 0, VW, VH);
    } else BODY(c);
    const ca = F.t - 1.75;
    if (ca > 0) {
      const e = Math.min(1, ca / 0.8),
        v = Math.round(F.sc0 * this.ease.out(e));
      if (e < 1 && Math.floor(ca * 30) !== Math.floor((ca - dt) * 30)) KA.sfx('count', { i: Math.floor(e * 20) });
      if (e >= 1 && !F.cd1) {
        F.cd1 = 1;
        KA.sfx('coin');
      }
      const sc = e >= 1 ? 1 + 0.18 * Math.max(0, 1 - (ca - 0.8) / 0.25) : 1;
      c.save();
      c.translate(mid, B.points);
      c.scale(sc, sc);
      txt(c, v.toLocaleString() + ' points', 0, 0, 30, '#fff', 'center', '#1C1B3A');
      c.restore();
    }
    if (F.t > 2.8) {
      const pu = 1 + 0.04 * Math.sin(F.t * 5);
      c.save();
      c.translate(mid, B.go);
      c.scale(pu, pu);
      c.fillStyle = '#FFD24A';
      rr(c, -110, -20, 220, 40, 20);
      c.fill();
      txt(c, 'Tap to continue', 0, 1, 21, '#1C1B3A', 'center');
      c.restore();
    }
    c.restore();
    c.globalAlpha = 1;
    if (G.parts && G.parts.length && F.place <= 3) {
      c.save();
      c.beginPath();
      c.rect(0, 0, VW, VH);
      rr(c, px, py, pw, B.side ? ph : 170, 26);
      c.clip('evenodd');
      this.drawParts(c, G);
      c.restore();
    }
  },
  /* touch ring: answers every press on the same frame */
  touch(c, S, VW, VH) {
    const D = S.dr;
    if (!D) return;
    const x0 = (D.x0 * VW) / 100,
      y0 = (D.y0 / S.H) * VH,
      x1 = (D.lx * VW) / 100;
    c.globalAlpha = 0.22;
    c.lineWidth = 4;
    c.strokeStyle = '#fff';
    c.beginPath();
    c.arc(x0, y0, 76, 0, 7);
    c.stroke();
    c.globalAlpha = 0.32;
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x0 + clamp(x1 - x0, -76, 76), y0, 16, 0, 7);
    c.fill();
    c.globalAlpha = 1;
  },
};
/*
 * sprite mipmaps: big 2x sprite canvases scaled down every frame cost a lot without a GPU; keep
 * halves down to the size drawn
 */
KX.mip = function (img, px) {
  if (!img || !img.width) return img;
  let m = img.__mips;
  if (!m) {
    if (
      img.complete === false ||
      (img.naturalWidth === 0 && img.complete !== undefined && !(img instanceof HTMLCanvasElement))
    )
      return img;
    m = img.__mips = [img];
    let cur = img,
      w = img.width,
      h = img.height;
    while (w > 48) {
      w = Math.ceil(w / 2);
      h = Math.ceil(h / 2);
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const x = cv.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(cur, 0, 0, w, h);
      m.push(cv);
      cur = cv;
    }
  }
  let i = 0;
  while (i < m.length - 1 && m[i + 1].width >= px * 1.15) i++;
  return m[i];
};
KX.rme = {};
KX.rider3 = function (c, o) {
  if (!window.KartPictures || !KartPictures.rider) return false;
  let ch = null;
  try {
    if (o.me) {
      let R = this.rme[me];
      if (!R || ++R.n > 90) R = this.rme[me] = { c: CH.get(me), n: 0 };
      ch = R.c;
    } else if (o.npc != null) ch = (this.npcD(o.npc) || {}).ch;
  } catch (e) {
    report(e);
  }
  return !!(ch && KartPictures.rider(c, o, ch));
};
KX.drv = null;
KX.driver = function (c, L, o) {
  let D = this.drv;
  let key = D && D.k;
  if (!D || (this.dk = (this.dk || 0) + 1) % 90 === 0) {
    try {
      key = JSON.stringify(CH.get(me));
    } catch (_) {
      return;
    }
  }
  if (!D || D.k !== key) {
    let pd;
    try {
      pd = CH.pupData(CH.get(me));
    } catch (_) {
      return;
    }
    const mkI = s => {
      const i = new Image();
      i.src =
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg width="172" height="194" '));
      return i;
    };
    D = this.drv = { k: key, B: mkI(pd.back), sh: pd.shirt || '#FF2D87' };
  }
  const B = D.B;
  if (!B.complete || !B.naturalWidth) return;
  const hx = (L || 0) * 7,
    hy = -90;
  c.fillStyle = D.sh;
  c.beginPath();
  c.ellipse(hx * 0.7, hy + 24, 25, 12, 0, 0, 7);
  c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)';
  c.beginPath();
  c.ellipse(hx * 0.7, hy + 30, 22, 6, 0, 0, 7);
  c.fill();
  const w = 60,
    h = (w * 194) / 172,
    sk = Math.abs(c.getTransform().a) / (this.Z || 1) || 1;
  c.drawImage(this.ras(B, w * sk, h * sk), hx - w / 2, hy - h * 0.53, w, h);
};
KX.T0 = 408;
KX.T1 = 518;
KX.ring = function (c, G, sg, VW, VH, n) {
  const a = sg.p1.s;
  if (!a.sc || n < 1) return;
  const HC = 2500,
    ww = a.w * 1.5,
    yG = a.y,
    yC = a.y - (a.sc * HC * VH) / 2,
    xc = a.x,
    H = yG - yC;
  if (H < 1) return;
  const ent = !G.segs[(sg.i - 1 + G.N) % G.N].tun,
    fog = (1 - Math.exp(-((n / DRAW) ** 2) * 3.2)) * 0.55,
    r = Math.min(ww * 0.55, H * 0.5);
  const hole = () => {
    c.moveTo(xc - ww, yG);
    c.lineTo(xc - ww, yC + r);
    c.quadraticCurveTo(xc - ww, yC, xc - ww + r, yC);
    c.lineTo(xc + ww - r, yC);
    c.quadraticCurveTo(xc + ww, yC, xc + ww, yC + r);
    c.lineTo(xc + ww, yG);
    c.closePath();
  };
  if (ent) {
    /* hillside over the entrance, full width so nothing past the entrance shows beside it */
    const top = yC - H * 1.15;
    c.beginPath();
    c.moveTo(0, yG);
    for (let i = 0; i <= 12; i++) {
      const x = (i / 12) * VW,
        u = (x - xc) / (VW * 0.9);
      c.lineTo(x, Math.min(yG, top + H * 0.9 * u * u + Math.sin(i * 1.7) * H * 0.06));
    }
    c.lineTo(VW, yG);
    c.closePath();
    hole();
    const g = c.createLinearGradient(0, top, 0, yG);
    g.addColorStop(0, fc('#6CCB5A', fog));
    g.addColorStop(0.45, fc('#3E9A44', fog));
    g.addColorStop(1, fc('#2F7A38', fog));
    c.fillStyle = g;
    c.fill('evenodd');
    /* stone portal */ const rw = ww * 0.16;
    c.beginPath();
    c.moveTo(xc - ww - rw, yG);
    c.lineTo(xc - ww - rw, yC + r);
    c.quadraticCurveTo(xc - ww - rw, yC - rw, xc - ww + r, yC - rw);
    c.lineTo(xc + ww - r, yC - rw);
    c.quadraticCurveTo(xc + ww + rw, yC - rw, xc + ww + rw, yC + r);
    c.lineTo(xc + ww + rw, yG);
    c.closePath();
    hole();
    c.fillStyle = fc('#B9A88E', fog);
    c.fill('evenodd');
    c.strokeStyle = fc('#7D6B55', fog);
    c.lineWidth = Math.max(1, rw * 0.18);
    for (let i = 1; i < 8; i++) {
      const u = i / 8,
        x = xc - ww - rw + (2 * ww + 2 * rw) * u;
      c.beginPath();
      c.moveTo(x, yC - rw);
      c.lineTo(x, yC + rw * 0.2);
      c.stroke();
    }
    if (H > 18) {
      txt(c, '', 0, 0, 1, '#fff');
    }
    return;
  }
  if (!G.segs[(sg.i + 1) % G.N].tun) {
    c.beginPath();
    hole();
    const lg = c.createLinearGradient(0, yC, 0, yG);
    lg.addColorStop(0, window.KartExtras ? KartExtras.exitCol(0) : 'rgba(190,230,255,.95)');
    lg.addColorStop(0.6, window.KartExtras ? KartExtras.exitCol(1) : 'rgba(255,255,240,.7)');
    lg.addColorStop(1, 'rgba(255,255,255,.15)');
    c.fillStyle = lg;
    c.fill();
    c.save();
    c.globalAlpha = window.KartExtras ? KartExtras.exitCol(2) : 0.25;
    c.fillStyle = '#fff';
    c.beginPath();
    c.ellipse(xc, (yC + yG) / 2, ww * 2.2, H * 1.4, 0, 0, 7);
    c.fill();
    c.restore();
  }
  const pv = G.segs[(sg.i - 1 + G.N) % G.N];
  c.beginPath();
  if (n > 1 && pv.n === n - 1 && pv.p1.s.sc) {
    const q = pv.p1.s,
      qw = q.w * 1.5 + 2,
      qC = q.y - (q.sc * HC * VH) / 2 - 2;
    c.rect(
      Math.max(0, q.x - qw),
      Math.max(0, qC),
      Math.min(VW, q.x + qw) - Math.max(0, q.x - qw),
      Math.min(yG, q.y) - Math.max(0, qC),
    );
  } else c.rect(0, 0, VW, yG);
  hole();
  c.fillStyle = fc(sg.i % 4 < 2 ? '#5E5280' : '#54497A', fog);
  c.fill('evenodd');
  if (sg.i % 6 === 0) {
    /* lamps on the ceiling corners, warm glow */ const lr = Math.max(1.5, ww * 0.05);
    c.fillStyle = fc('#FFE08A', fog * 0.5);
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(xc + s * (ww - r * 0.45), yC + r * 0.25, lr * 2.2, lr, 0, 0, 7);
      c.fill();
    }
  }
  if (sg.i % 2 === 0) {
    c.fillStyle = fc('#7A6EA0', fog);
    const sw = Math.max(1, ww * 0.025);
    c.fillRect(xc - ww - sw, yC + H * 0.45, sw, H * 0.08);
    c.fillRect(xc + ww, yC + H * 0.45, sw, H * 0.08);
  }
};
KX.B0 = 640;
KX.B1 = 845;
/* beach umbrella + beach ball sprites for the seaside stretch */
KX.umb = function (seed) {
  return mk(220, 260, c => {
    const cols = [
      ['#FF5F7E', '#fff'],
      ['#3DB7FF', '#fff'],
      ['#FFC93C', '#FF7A3D'],
    ][seed % 3];
    c.fillStyle = 'rgba(120,90,40,.25)';
    c.beginPath();
    c.ellipse(110, 252, 70, 9, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#8C6A45';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(112, 250);
    c.lineTo(104, 70);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      const a0 = Math.PI + (i * Math.PI) / 8,
        a1 = a0 + Math.PI / 8;
      c.fillStyle = cols[i % 2];
      c.beginPath();
      c.moveTo(104, 64);
      c.arc(104, 96, 100, a0, a1);
      c.closePath();
      c.fill();
    }
    c.strokeStyle = 'rgba(0,0,0,.18)';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(104, 96, 100, Math.PI, 0);
    c.stroke();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(104, 62, 7, 0, 7);
    c.fill();
    c.fillStyle = '#FFF2D6';
    rr(c, 130, 226, 70, 18, 8);
    c.fill();
    c.fillStyle = cols[0];
    rr(c, 130, 226, 70, 6, 3);
    c.fill();
  });
};
KX.sea = function (c, sg, x1, y1, w1, b, fog) {
  const e = 1.72,
    f = 0.16,
    col = sg.i % 4 < 2 ? '#36A3F0' : '#3DACF7';
  c.fillStyle = fc(col, fog);
  c.beginPath();
  c.moveTo(-2, y1);
  c.lineTo(-2, b.y);
  c.lineTo(b.x - b.w * e, b.y);
  c.lineTo(x1 - w1 * e, y1);
  c.fill();
  c.fillStyle = fc(sg.i % 3 ? '#E9F8FF' : '#FFFFFF', fog);
  c.beginPath();
  c.moveTo(x1 - w1 * e, y1);
  c.lineTo(b.x - b.w * e, b.y);
  c.lineTo(b.x - b.w * (e - f), b.y);
  c.lineTo(x1 - w1 * (e - f), y1);
  c.fill();
};
KX.NS = [11, 29, 47, 83, 131, 197, 263];
KX.npcC = {};
KX.npcD = function (i) {
  let D = this.npcC[i];
  if (D) return D;
  let ch;
  try {
    ch = CH.npc(this.NS[i]);
  } catch (_) {
    return null;
  }
  const mk2 = (s, w, h) => {
    const im = new Image();
    im.src =
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', `<svg width="${w}" height="${h}" `));
    return im;
  };
  D = { ch, face: {} };
  try {
    D.B = mk2(CH.pupData(ch).back, 172, 194);
  } catch (e) {
    report(e);
  }
  D.img = m => {
    if (!D.face[m]) {
      try {
        D.face[m] = mk2(CH.svgBust(ch, m), 132, 132);
      } catch (_) {
        D.face[m] = null;
      }
    }
    return D.face[m];
  };
  return (this.npcC[i] = D);
};
KX.npcFace = function (c, i, mood, x, y, r, col) {
  const D = this.npcD(i),
    im = D && D.img(mood || '');
  if (!(im && im.complete && im.naturalWidth)) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
    return;
  }
  const Z = this.Z || 1,
    R2 = r + 3,
    px = Math.max(8, Math.round(2 * R2 * Z)),
    k = i + '|' + (mood || '') + '|' + px;
  D.bk = D.bk || {};
  let cv = D.bk[k];
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = cv.height = px;
    const q = cv.getContext('2d'),
      s = px / (2 * R2);
    q.scale(s, s);
    q.translate(R2, R2);
    q.fillStyle = '#fff';
    q.beginPath();
    q.arc(0, 0, r + 2, 0, 7);
    q.fill();
    q.save();
    q.beginPath();
    q.arc(0, 0, r, 0, 7);
    q.clip();
    q.drawImage(im, -r, -r, 2 * r, 2 * r);
    q.restore();
    q.lineWidth = 2.5;
    q.strokeStyle = col;
    q.beginPath();
    q.arc(0, 0, r + 1.5, 0, 7);
    q.stroke();
    D.bk[k] = cv;
  }
  c.drawImage(cv, x - R2, y - R2, 2 * R2, 2 * R2);
};
KX.npcDriver = function (c, L, i) {
  const D = this.npcD(i);
  if (!D || !D.B || !D.B.complete || !D.B.naturalWidth) return;
  const hx = (L || 0) * 7,
    hy = -90,
    w = 60,
    h = (w * 194) / 172,
    sk = Math.abs(c.getTransform().a) / (this.Z || 1) || 1;
  c.drawImage(this.ras(D.B, w * sk, h * sk), hx - w / 2, hy - h * 0.53, w, h);
};

KX.rc = new Map();
KX.ras = function (img, w, h) {
  const Z = this.Z || 1,
    q = v => Math.max(4, Math.round(Math.pow(1.12, Math.ceil(Math.log(Math.max(4, v)) / Math.log(1.12))))),
    W = q(w * Z),
    H = Math.round((W * h) / w);
  let m = img.__kr;
  if (!m) m = img.__kr = new Map();
  let cv = m.get(W * 10000 + H);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    cv.getContext('2d').drawImage(img, 0, 0, W, H);
    if (m.size > 12) m.clear();
    m.set(W * 10000 + H, cv);
  }
  return cv;
};

const findSeg = (G, z) => G.segs[Math.floor((((z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N];
function project(p, cx, cy, cz, VH, HY) {
  const z = p.w.z - cz;
  p.s.sc = camD / z;
  p.s.x = VW / 2 + (p.s.sc * -cx * VW) / 2;
  p.s.y = HY - (p.s.sc * (p.w.y - cy) * VH) / 2;
  p.s.w = (p.s.sc * RW * VW) / 2;
  p.cz = z;
}
const __kvCK = {};
function __kvKey(o) {
  const k = o || 'me' + me,
    e = __kvCK[k];
  const n = performance.now();
  if (e && n - e.t < 2500) return e.v;
  let v = '';
  try {
    v = JSON.stringify(o ? (KX.npcD(o) || {}).ch || '' : CH.get(me));
  } catch (_) {
    v = '';
  }
  __kvCK[k] = { t: n, v };
  return v;
}
function __kvX(S, G, d, VW, VH, Z, t, dt, FZ, FH) {
  return {
    G,
    VW,
    VH,
    Z,
    t,
    dt,
    FZ,
    FH,
    SEG,
    RW,
    PZ,
    MAX,
    LINE,
    ART,
    SPR,
    tvHud: !!S.tvHud,
    tvk: !!S.tvk,
    camH: () => KartArt.camH(),
    camK: () => KartArt.camK(),
    hopH: q => KX.hopH(q),
    trail: it => KM.trail(it),
    myCol: PCOL[me] || '#FF2D87',
    meId: me,
    charOf: C => {
      try {
        if (!C) {
          let R = KX.rme[me];
          if (!R || ++R.n > 90) R = KX.rme[me] = { c: CH.get(me), n: 0 };
          return R.c;
        }
        return (KX.npcD(C.nid) || {}).ch || null;
      } catch (_) {
        return null;
      }
    },
    charKey: C => (C ? 'n' + C.nid : 'me' + me) + '|' + __kvKey(C ? C.nid : null),
    paintOf: () => {
      /* shop kart paint for your kart in 3D */ try {
        const v = String((window.wornGlove && wornGlove(me, 'kart')) || '').replace(/^\|/, '');
        return /^(flame|stripe|check|star|gold)$/.test(v) ? v : '';
      } catch (_) {
        return '';
      }
    },
    vcol: () => {
      /* the colour + finish picked in the shop for your ride */ try {
        let id = '',
          k = null;
        if (window.wornGlove3d && !window.CH) {
          const g = wornGlove3d(me, 'kart');
          if (!g) return null;
          id = g.id;
          k = { c: g.c, f: g.f };
        } else {
          const s = ((window.CH && CH.get(me)) || {}).shop || {};
          id = (s.wear || {})['g-kart'] || '';
          if (!id || !window.wornGlove || !wornGlove(me, 'kart')) return null;
          k = (s.gcol || {})[id] || {};
        }
        if (!k || id === 'gk-gold') return null;
        const c = /^#[0-9A-Fa-f]{6}$/.test(k.c || '') ? k.c : '';
        return c || k.f ? { c, f: k.f || 'glossy' } : null;
      } catch (_) {
        return null;
      }
    },
    vehOf: C => {
      let v = '';
      try {
        if (!C) {
          v = window.KartPictures && window.wornGlove ? wornGlove(me, 'kart') || '' : '';
        } else v = window.KartPictures && KartPictures.npcVeh ? KartPictures.npcVeh(C.nid) : '';
      } catch (e) {
        report(e);
      }
      v = String(v || '').replace(/^\|/, '');
      return /^(car|truck|moto|buggy|hotdog|scooter)$/.test(v) ? v : 'kart';
    },
  };
}
function __kvPost(c, S, G, d, VW, VH, t, dt) {
  const myY = G.myY || VH * 0.7,
    mx = G.myX || VW / 2;
  try {
    KartItems.draw(c, G, d, mx, myY, ((((0.36 * RW * VW) / 2) * camD) / PZ) * KartArt.camK(), t);
  } catch (e) {
    report(e);
  }
}
function pop(G, txt0, col, size) {
  if (window.kartWordsHidden && kartWordsHidden()) return;
  G.pops.length = 0;
  G.pops.push({ s: txt0, t: 0, col: col || '#FFD24A', size: size || 56 });
}
function spinOut(G, d, why, isMe) {
  if (d.inv > 0 || d.spin > 0) return false;
  if (KartItems.E && KartItems.guard(G, d, isMe)) return false;
  d.spin = 0.95;
  d.v *= 0.35;
  d.drift = null;
  d.boost = 0;
  if (isMe) {
    d.shake = 0.5;
    const lost = Math.min(3, d.coins);
    d.coins -= lost;
    G.cs = [...Array(lost)].map((_, i) => ({ a: -Math.PI / 2 + (i - (lost - 1) / 2) * 0.7, t: 0 }));
    pop(G, why, '#FF6B8A', 60);
    KA.sfx('spin');
    KV([30, 30, 50]);
    G.hs = 0.08;
    KX.react('shocked', 1.4);
  }
  return true;
}
