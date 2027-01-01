/* Kart Dash: engine, music, and everything that sparks */
const KA = {
  eng: null,
  last: 0,
  mus: { on: 0, nt: 0, st: 0, bpm: 138 },
  nz: null,
  A() {
    try {
      if (SoundState.muted) return null;
      const audio = sharedAudio();
      return audio;
    } catch (_) {
      return null;
    }
  },
  noiseBuf(audio) {
    if (!this.nz || this.nz.sampleRate !== audio.sampleRate) {
      const sampleRate = audio.sampleRate,
        buffer = audio.createBuffer(1, sampleRate, sampleRate),
        samples = buffer.getChannelData(0);
      for (let i = 0; i < sampleRate; i++) samples[i] = Math.random() * 2 - 1;
      this.nz = buffer;
    }
    return this.nz;
  },
  tone(audio, f, f2, d, type, vol, at, out) {
    const t = audio.currentTime + (at || 0),
      oscillator = audio.createOscillator(),
      gain = audio.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(f, t);
    if (f2) oscillator.frequency.exponentialRampToValueAtTime(f2, t + d);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol || 0.1, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0006, t + d);
    oscillator.connect(gain).connect(out || audio.destination);
    oscillator.start(t);
    oscillator.stop(t + d + 0.03);
  },
  noise(audio, d, f, q, vol, at, type, f2) {
    const t = audio.currentTime + (at || 0),
      source = audio.createBufferSource();
    source.buffer = this.noiseBuf(audio);
    const filter = audio.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.setValueAtTime(f, t);
    if (f2) filter.frequency.exponentialRampToValueAtTime(f2, t + d);
    filter.Q.value = q || 1;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(vol || 0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.0006, t + d);
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start(t, Math.random() * 0.5, d + 0.05);
  },
  seq(audio, notes, step, type, vol, len) {
    notes.forEach((note, i) => {
      if (note != null)
        this.tone(
          audio,
          440 * Math.pow(2, (note - 69) / 12),
          0,
          len || step * 1.4,
          type || 'triangle',
          vol || 0.06,
          i * step,
        );
    });
  },
  sfx(k, options) {
    const audio = this.A();
    if (!audio) return;
    options = options || {};
    const T = (...a) => this.tone(audio, ...a),
      noise = (...a) => this.noise(audio, ...a);
    switch (k) {
      case 'beep':
        T(660, 0, 0.16, 'square', 0.045);
        T(1320, 0, 0.12, 'sine', 0.03);
        break;
      case 'go':
        T(1320, 0, 0.5, 'square', 0.05);
        T(660, 0, 0.5, 'triangle', 0.07);
        noise(0.3, 3000, 0.8, 0.03);
        break;
      case 'coin':
        T(988, 0, 0.07, 'square', 0.03);
        T(1319, 0, 0.22, 'square', 0.03, 0.065);
        break;
      case 'box':
        this.seq(audio, [79, 83, 86, 91], 0.035, 'triangle', 0.06, 0.09);
        noise(0.25, 6000, 2, 0.03, 0, 'highpass');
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
        const tier = options.tier || 1;
        noise(0.5 + tier * 0.08, 700, 0.7, 0.12, 0, 'bandpass', 2400);
        T(150 + tier * 30, 480 + tier * 90, 0.38, 'sawtooth', 0.03);
        T(300, 900 + tier * 150, 0.3, 'triangle', 0.04, 0.04);
        break;
      }
      case 'tier':
        T(900 + (options.tier || 1) * 280, 0, 0.08, 'triangle', 0.06);
        T(1800 + (options.tier || 1) * 400, 0, 0.05, 'sine', 0.025, 0.03);
        break;
      case 'jump':
        T(220, 700, 0.2, 'triangle', 0.07);
        noise(0.25, 1500, 0.8, 0.05);
        break;
      case 'land':
        T(110, 50, 0.16, 'sine', 0.2);
        noise(0.09, 900, 1, 0.08);
        break;
      case 'spin':
        T(760, 150, 0.75, 'triangle', 0.07);
        T(380, 90, 0.7, 'sawtooth', 0.02);
        noise(0.55, 2600, 4, 0.06, 0, 'bandpass', 1400);
        break;
      case 'bonk':
        T(130, 55, 0.2, 'sine', 0.22);
        noise(0.1, 900, 1.2, 0.16);
        T(420, 300, 0.08, 'square', 0.03);
        break;
      case 'bump':
        noise(0.06, 1800, 2, 0.12);
        T(200, 140, 0.07, 'triangle', 0.06);
        break;
      case 'shell':
        noise(0.14, 4200, 2, 0.08);
        T(380, 980, 0.12, 'triangle', 0.06);
        break;
      case 'hit':
        T(320, 110, 0.18, 'triangle', 0.08);
        noise(0.12, 1200, 1, 0.1);
        this.seq(audio, [84, 88], 0.06, 'square', 0.02, 0.08);
        break;
      case 'banana':
        T(520, 260, 0.12, 'triangle', 0.05);
        break;
      case 'starb': {
        const sc = [72, 76, 79, 84, 79, 76];
        T(440 * Math.pow(2, (sc[(options.i || 0) % 6] + 12 - 69) / 12), 0, 0.1, 'square', 0.018);
        break;
      }
      case 'star':
        this.seq(audio, [72, 76, 79, 84, 88, 91, 96], 0.045, 'square', 0.025, 0.08);
        break;
      case 'bolt':
        noise(0.6, 600, 0.5, 0.25, 0, 'lowpass', 120);
        T(90, 40, 0.6, 'sawtooth', 0.06);
        break;
      case 'lap':
        T(784, 0, 0.12, 'triangle', 0.07);
        T(1046, 0, 0.28, 'triangle', 0.07, 0.11);
        break;
      case 'final':
        attempt(() => window.GameMusic?.rate(1.07));
        this.seq(audio, [72, 76, 79, 84, null, 84], 0.09, 'square', 0.035, 0.12);
        this.seq(audio, [60, 64, 67, 72, null, 72], 0.09, 'triangle', 0.06, 0.12);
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
        noise(0.12, 2200, 1.5, 0.05);
        break;
      case 'tap':
        T(1500, 0, 0.03, 'triangle', 0.02);
        break;
      case 'count':
        T(1200 + (options.i || 0) * 30, 0, 0.03, 'square', 0.015);
        break;
      case 'fin': {
        const place = options.place || 8;
        if (place === 1) {
          this.seq(audio, [60, 64, 67, 72, 67, 72, 76, 79], 0.1, 'square', 0.03, 0.14);
          this.seq(audio, [48, 52, 55, 60, 55, 60, 64, 67], 0.1, 'triangle', 0.08, 0.14);
          this.seq(audio, [null, null, null, null, null, null, null, null, 84], 0.1, 'triangle', 0.06, 0.7);
        } else if (place <= 3) {
          this.seq(audio, [67, 72, 76, 79, 76, 79], 0.11, 'square', 0.028, 0.15);
          this.seq(audio, [55, 60, 64, 67, 64, 67], 0.11, 'triangle', 0.07, 0.15);
        } else {
          this.seq(audio, [67, 65, 64, 60], 0.16, 'triangle', 0.07, 0.22);
          this.seq(audio, [55, 53, 52, 48], 0.16, 'triangle', 0.05, 0.22);
        }
        break;
      }
    }
  },
  /* engine: buzzy saw through a lowpass, pitch follows speed; tyre squeal while drifting */
  engStart() {
    const audio = this.A();
    if (!audio || this.eng) return;
    const rideArt = {},
      t = audio.currentTime;
    rideArt.out = audio.createGain();
    rideArt.out.gain.setValueAtTime(0, t);
    rideArt.out.gain.linearRampToValueAtTime(0.05, t + 0.25);
    rideArt.out.connect(audio.destination);
    rideArt.lp = audio.createBiquadFilter();
    rideArt.lp.type = 'lowpass';
    rideArt.lp.frequency.value = 500;
    rideArt.lp.Q.value = 3;
    rideArt.lp.connect(rideArt.out);
    rideArt.o1 = audio.createOscillator();
    rideArt.o1.type = 'sawtooth';
    rideArt.o1.frequency.value = 48;
    rideArt.o2 = audio.createOscillator();
    rideArt.o2.type = 'square';
    rideArt.o2.frequency.value = 24;
    const gain = audio.createGain();
    gain.gain.value = 0.45;
    rideArt.o1.connect(rideArt.lp);
    rideArt.o2.connect(gain).connect(rideArt.lp);
    rideArt.lfo = audio.createOscillator();
    rideArt.lfo.frequency.value = 9;
    const lg = audio.createGain();
    lg.gain.value = 0.012;
    rideArt.lfo.connect(lg).connect(rideArt.out.gain);
    rideArt.sq = audio.createBufferSource();
    rideArt.sq.buffer = this.noiseBuf(audio);
    rideArt.sq.loop = true;
    rideArt.bp = audio.createBiquadFilter();
    rideArt.bp.type = 'bandpass';
    rideArt.bp.frequency.value = 2600;
    rideArt.bp.Q.value = 5;
    rideArt.sg = audio.createGain();
    rideArt.sg.gain.value = 0;
    rideArt.sq.connect(rideArt.bp).connect(rideArt.sg).connect(audio.destination);
    for (const o of [rideArt.o1, rideArt.o2, rideArt.lfo, rideArt.sq]) o.start(t);
    rideArt.A = audio;
    this.eng = rideArt;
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
    const engine = this.eng;
    if (!engine) return;
    const t = engine.A.currentTime;
    engine.o1.frequency.setTargetAtTime(f, t, 0.07);
    engine.o2.frequency.setTargetAtTime(f * 0.5, t, 0.07);
    engine.lfo.frequency.setTargetAtTime(f * 0.18, t, 0.1);
    engine.lp.frequency.setTargetAtTime(lp, t, 0.08);
    engine.sg.gain.setTargetAtTime(sq, t, 0.05);
    engine.bp.frequency.setTargetAtTime(sf, t, 0.1);
  },
  engStop() {
    const engine = this.eng;
    if (!engine) return;
    this.eng = null;
    attempt(() => {
      const t = engine.A.currentTime;
      engine.out.gain.cancelScheduledValues(t);
      engine.out.gain.setTargetAtTime(0, t, 0.06);
      engine.sg.gain.setTargetAtTime(0, t, 0.04);
      for (const o of [engine.o1, engine.o2, engine.lfo, engine.sq]) o.stop(t + 0.4);
    });
  },
  /* music: a light original loop (C Am F G), faster on the final lap */
  music(on) {
    const audio = this.A();
    const mus = this.mus;
    // the recorded song plays instead of this one
    if (window.GameMusic && GameMusic.has('kart')) {
      mus.on = 0;
      attempt(() => GameMusic.rate(1));
      return;
    }
    const isOff = window.MenuMusic && MenuMusic.mode() !== 'on';
    if (!on || isOff) {
      mus.on = 0;
      return;
    }
    if (!audio) return;
    mus.on = 1;
    mus.nt = audio.currentTime + 0.08;
    mus.st = 0;
    mus.bpm = 138;
  },
  musTick() {
    const mus = this.mus;
    if (mus.on && window.GameMusic?.has('kart')) mus.on = 0; // the recorded song is here now
    if (!mus.on) return;
    const audio = this.A();
    if (!audio) {
      mus.on = 0;
      return;
    }
    const e = 60 / mus.bpm / 2;
    if (mus.nt < audio.currentTime - 0.3) mus.nt = audio.currentTime + 0.05;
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
    while (mus.nt < audio.currentTime + 0.18) {
      const state = mus.st,
        bar = (state >> 3) % 8,
        b = state & 7,
        ch = CH[bar % 4],
        startTime = mus.nt - audio.currentTime;
      const f = m => 440 * Math.pow(2, (m - 69) / 12);
      this.tone(audio, f(ch[0] + (b % 2 ? 12 : 0) - 12), 0, e * 0.9, 'triangle', 0.07, startTime);
      const li = LA[(bar % 4) + (bar >= 4 ? 0 : 0)][b],
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24];
      if (li != null)
        this.tone(audio, f(arp[li] + (bar >= 4 && b === 0 ? 2 : 0)), 0, e * 1.6, 'square', 0.016, startTime);
      if (b % 2 === 0) this.noise(audio, 0.03, 8000, 1, 0.012, startTime, 'highpass');
      if (b === 2 || b === 6) this.noise(audio, 0.09, 1800, 0.7, 0.03, startTime);
      mus.nt += e;
      mus.st++;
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
  tops(random) {
    const a = [1.22, 1.2, 1.185, 1.17, 1.155, 1.14, 1.125];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  /* rubber band: rivals behind you push harder, rivals far ahead ease off, so the pack stays close */
  rub(gap, race) {
    if (window.kartWordsHidden && kartWordsHidden() && window.Kart3D) {
      const a = Math.abs(gap);
      if (a < 0.015) return 0;
      return gap > 0 ? Math.min(0.08, (gap - 0.015) * 1.6) : Math.max(-0.05, gap + 0.015);
    }
    if (window.kartWordsHidden && kartWordsHidden() && window.Kart3D)
      return gap > 0 ? Math.min(0.24, 0.03 + gap * 7) : Math.max(-0.12, gap * 3);
    if (window.kartWordsHidden && kartWordsHidden() && window.Kart3D)
      return gap > 0 ? Math.min(0.09, gap * 2.2) : Math.max(-0.06, gap * 1.6);
    return gap > 0 ? Math.min(0.055, gap * 1.2) : Math.max(-0.022, gap * 0.55);
  },
  react(m, dur) {
    const G = this.G;
    if (!G) return;
    G.mood = { m, t0: G.t, until: G.t + (dur || 1) };
  },
  mood(G) {
    const mood = G.mood;
    return mood && G.t < mood.until ? mood : null;
  },
  frame(state, race, mine, dt) {
    this.G = race;
    KA.last = performance.now();
    const run = !state.over && !(race.fin && race.fin.t > 2.5);
    if (run && !KA.eng) KA.engStart();
    if (!run && KA.eng) KA.engStop();
    if (KA.eng) {
      const pct = mine.v / MAX,
        off = Math.abs(mine.x) > 1.02;
      let f, lp;
      if (race.cd > 0) {
        const rev = state.dr ? 1 : 0;
        f = rev ? 118 + Math.sin(race.t * 30) * 10 : 40 + Math.sin(race.t * 6) * 2;
        lp = rev ? 1500 : 480;
      } else {
        f = 46 + pct * 112 + (mine.boost > 0 ? 26 : 0) + (off ? -10 : 0) + (mine.spin > 0 ? -20 : 0);
        lp = 520 + pct * 1300 + (mine.boost > 0 ? 500 : 0);
      }
      if (window.Kart3D && Kart3D.on && Kart3D.ok && race.cd <= 0) {
        attempt(() => {
          const r = Kart3D.eng(race, mine, pct, off, dt);
          f = r[0];
          lp = r[1];
        });
      }
      const tt = mine.drift ? mine.drift.t : 0;
      KA.engSet(
        f,
        lp,
        mine.drift && !off ? 0.028 : off && pct > 0.3 ? 0.012 : 0,
        tt >= 2.4 ? 3600 : tt >= 1.5 ? 3100 : 2600,
      );
    }
    KA.musTick();
    if (mine.inv > 0 && !race.fin) {
      if (Math.random() < dt * 30)
        this.burst(
          race,
          VW / 2 + (Math.random() - 0.5) * 140,
          (race.myY || 600) - 40 - Math.random() * 90,
          1,
          ['#FFE36B', '#fff', '#FF9AE0', '#9BE8FF'],
          160,
          0.5,
          -60,
        );
      if (Math.floor(race.t * 6.6) !== Math.floor((race.t - dt) * 6.6))
        KA.sfx('starb', { i: Math.floor(race.t * 6.6) });
    }
    if (mine.sq > 0) mine.sq = Math.max(0, mine.sq - dt * 2.2);
    if (race.parts && race.parts.length) {
      for (const part of race.parts) {
        part.t += dt;
        part.x += part.vx * dt;
        part.y += part.vy * dt;
        part.vy += part.g * dt;
      }
      race.parts = race.parts.filter(part => part.t < part.life);
    }
  },
  burst(G, x, y, n, cols, sp, life, game) {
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
        g: game == null ? 900 : game,
        col: cols[i % cols.length],
        r: 4 + Math.random() * 5,
        rot: Math.random() * 6,
      });
    }
  },
  drawParts(ctx, race) {
    if (!race.parts) return;
    for (const part of race.parts) {
      const u = part.t / part.life;
      ctx.globalAlpha = Math.max(0, 1 - u * u);
      ctx.fillStyle = part.col;
      const fw = part.r * (0.25 + 0.75 * Math.abs(Math.cos(part.rot + part.t * 8)));
      ctx.fillRect(part.x - fw / 2, part.y - part.r * 0.35, fw, part.r * 0.7);
    }
    ctx.globalAlpha = 1;
  },
  hopH(d) {
    return d.hop > 0 && d.hop0 ? Math.sin(Math.PI * (1 - d.hop / d.hop0)) * (d.hop0 > 0.3 ? 0.9 : 0.6) : 0;
  },
  placeChg(race, a, place) {
    if (a == null || race.cd > 0 || race.fin || race.t - (race.pcT || 0) < 0.35) return;
    race.pcT = race.t;
    if (place < a) {
      KA.sfx('up');
      if (!this.mood(race)) this.react('cheer', 0.9);
    } else {
      KA.sfx('down');
      if (!this.mood(race)) this.react('pout', 0.9);
    }
  },
  face(ctx, mood, x, y, r, t, Z) {
    try {
      if (window.Reactions && Reactions.face(ctx, me, mood || '', x, y, r, t, Z)) return true;
      if (typeof Reactions !== 'undefined' && Reactions.face(ctx, me, mood || '', x, y, r, t, Z)) return true;
    } catch (error) {
      report(error);
    }
    ctx.fillStyle = PLAYER_COLORS[me] || '#FF2D87';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
    return false;
  },
  list(ctx, race, d, t, Z, PZ0) {
    const trackLength = race.LEN,
      list = race.cpu.map(C => ({ id: C.name, nid: C.nid, col: C.col, v: C.wraps * trackLength + C.z, me: 0 }));
    list.push({ id: '_me', col: PLAYER_COLORS[me] || '#FF2D87', v: d.tot + PZ0, me: 1 });
    list.sort((a, b) => b.v - a.v);
    race.ly = race.ly || {};
    const y0 = 212,
      rh = 39,
      dt = Math.min(0.05, race.ldt || 0.016);
    list.forEach((o, i) => {
      const ty = y0 + i * rh;
      let y = race.ly[o.id];
      y = y == null ? ty : y + (ty - y) * Math.min(1, dt * 12);
      race.ly[o.id] = y;
      o.y = y;
      o.i = i;
      o.ox = y > ty + 1 ? Math.min(22, (y - ty) * 0.7) : 0;
    });
    list.sort((a, b) => a.me - b.me);
    for (const o of list) {
      const y = o.y;
      ctx.save();
      ctx.translate(o.ox, 0);
      if (o.me) {
        const M = this.mood(race);
        ctx.fillStyle = 'rgba(28,27,84,.72)';
        rr(ctx, 6, y - 21, 96, 42, 21);
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#FFD24A';
        rr(ctx, 6, y - 21, 96, 42, 21);
        ctx.stroke();
        txt(ctx, String(o.i + 1), 28, y + 1, 24, '#FFD24A', 'center', '#1C1B3A');
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(70, y, 20, 0, 7);
        ctx.fill();
        this.face(ctx, M ? M.m : '', 70, y, 17.5, M ? race.t - M.t0 : -1, Z);
      } else {
        ctx.fillStyle = 'rgba(28,27,84,.5)';
        rr(ctx, 10, y - 16, 66, 32, 16);
        ctx.fill();
        txt(ctx, String(o.i + 1), 26, y + 1, 17, '#fff', 'center');
        this.npcFace(ctx, o.nid, '', 54, y, 13, o.col);
      }
      ctx.restore();
    }
  },
  /*
   * Where everything stands on the results board. Upright: face, places, points, button from top to bottom.
   * Sideways there is no height for that, so the places go beside the rest and grow to fill the board.
   */
  boardPlaces(viewWidth, viewHeight, teams) {
    if (viewWidth <= viewHeight * 1.2) {
      const px = viewWidth * 0.1,
        pw = viewWidth * 0.8,
        py = viewHeight * 0.14,
        rh = 38,
        phase = 176 + rh * 8 + 104;
      return {
        px,
        pw,
        py,
        ph: phase,
        rh,
        big: 1,
        mid: viewWidth / 2,
        face: py + 62,
        cup: px + 24,
        place: px + pw - 80,
        title: py + 136,
        lx: px,
        lw: pw,
        rows: py + 180,
        points: py + phase - 80,
        go: py + phase - 32,
      };
    }
    const px = viewWidth * 0.03,
      pw = viewWidth * 0.94,
      py = viewHeight * 0.03,
      panelHeight = viewHeight * (teams ? 0.7 : 0.94), // the team banner stands under the board
      col = Math.max(320, pw * 0.36),
      mid = px + col / 2,
      rh = (panelHeight - 28) / 8,
      lw = pw - col;
    return {
      side: true,
      px,
      pw,
      py,
      ph: panelHeight,
      rh,
      big: Math.min(rh / 38, lw / 330),
      mid,
      face: py + panelHeight * 0.24,
      cup: mid - 142,
      place: mid + 98,
      title: py + panelHeight * 0.24 + 90,
      lx: px + col,
      lw,
      rows: py + 14 + rh / 2,
      points: py + panelHeight * 0.68,
      go: py + panelHeight * 0.86,
    };
  },
  fin(ctx, state, race, viewWidth, viewHeight, t, dt, zoom) {
    const fin = race.fin;
    if (!fin.order) {
      const L3 = race.LEN,
        arr = race.cpu
          .map(C => ({ n: C.name, nid: C.nid, col: C.col, tot: C.wraps * L3 + C.z }))
          .sort((p, q) => q.tot - p.tot);
      arr.splice(fin.place - 1, 0, { n: 'YOU', me: 1, col: PLAYER_COLORS[me] });
      fin.order = arr;
      fin.sc0 = state.score;
    }
    if (fin.t > 0.35 && !fin.bs) {
      fin.bs = 1;
      KA.sfx('fin', { place: fin.place });
      KV(fin.place <= 3 ? [20, 40, 20, 40, 60] : 30);
      if (fin.place <= 3) {
        const cols = ['#FFD24A', '#FF5FB8', '#4FB8FF', '#3DD68C', '#fff', '#FF8A3D'];
        for (let i = 0; i < 95; i++) {
          const x = Math.random() * viewWidth;
          (race.parts = race.parts || []).push({
            x,
            y: -20 - Math.random() * viewHeight * 0.5,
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
    const progress = Math.min(1, Math.max(0, (fin.t - 0.25) / 0.45)),
      k = progress <= 0 ? 0 : this.ease.back(progress),
      board = this.boardPlaces(viewWidth, viewHeight, race.team),
      { px, pw, py, ph: phase, rh, big, mid } = board;
    if (progress <= 0) return;
    race.pops.length = 0;
    ctx.fillStyle = `rgba(12,10,40,${0.38 * Math.min(1, progress * 2)})`;
    ctx.fillRect(0, 0, viewWidth, viewHeight);
    ctx.save();
    ctx.translate(viewWidth / 2, py + phase / 2);
    ctx.scale(0.55 + 0.45 * k, 0.55 + 0.45 * k);
    ctx.translate(-viewWidth / 2, -(py + phase / 2));
    const BODY = ctx => {
      ctx.fillStyle = '#1E1B52';
      rr(ctx, px, py, pw, phase, 26);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = fin.place === 1 ? '#FFD24A' : fin.place <= 3 ? '#9FD3FF' : 'rgba(255,255,255,.6)';
      rr(ctx, px, py, pw, phase, 26);
      ctx.stroke();
      let lz = 'pout';
      attempt(() => (lz = CH.get(me).lose || 'pout'));
      const M = fin.place <= 3 ? 'cheer' : fin.place <= 6 ? '' : lz,
        ft = fin.t - 0.7;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(mid, board.face, 47, 0, 7);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = fin.place === 1 ? '#FFD24A' : '#fff';
      ctx.stroke();
      this.face(ctx, M, mid, board.face, 43, ft > 0 && ft < 1 ? ft : -1, zoom);
      const placePicture = placeBadge(fin.place),
        ps = 0.62;
      ctx.save();
      ctx.translate(board.place, board.face + 16);
      ctx.rotate(-0.08);
      ctx.scale(ps, ps);
      ctx.drawImage(placePicture.cv, -placePicture.w / 2, -placePicture.h + 70, placePicture.w, placePicture.h);
      ctx.restore();
      const trophy = window.kartItems && kartItems.trophy;
      if (fin.place <= 3 && trophy && trophy.complete && trophy.naturalWidth) {
        const th = 78,
          tw = (th * trophy.naturalWidth) / trophy.naturalHeight;
        ctx.drawImage(trophy, board.cup, board.face - 40, tw, th);
      }
      txt(
        ctx,
        fin.place === 1 ? 'You won!' : fin.place <= 3 ? 'Podium!' : 'Finished',
        mid,
        board.title,
        40,
        fin.place === 1 ? '#FFD24A' : '#fff',
        'center',
        '#1C1B3A',
      );
      ctx.save();
      rr(ctx, board.lx + 4, py, board.lw - 8, phase, 22);
      ctx.clip();
      fin.order.forEach((racer, i) => {
        const a = fin.t - 0.75 - i * 0.09;
        if (a <= 0) return;
        const e = this.ease.out(Math.min(1, a / 0.3)),
          y = board.rows + i * rh,
          dx = (1 - e) * 60;
        ctx.globalAlpha = e;
        if (racer.me) {
          ctx.fillStyle = '#FFD24A';
          rr(ctx, board.lx + 12 + dx, y - rh / 2 + 3, board.lw - 24, rh - 6, 12);
          ctx.fill();
        }
        txt(
          ctx,
          String(i + 1),
          board.lx + 12 + 28 * big + dx,
          y + 1,
          24 * big,
          racer.me ? '#1C1B3A' : '#fff',
          'center',
        );
        if (racer.me) {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(board.lx + 12 + 68 * big + dx, y, 14 * big, 0, 7);
          ctx.fill();
          this.face(ctx, M, board.lx + 12 + 68 * big + dx, y, 12.5 * big, -1, zoom);
        } else
          this.npcFace(ctx, racer.nid, i === 0 ? 'cheer' : '', board.lx + 12 + 68 * big + dx, y, 12 * big, racer.col);
        txt(ctx, racer.n, board.lx + 12 + 92 * big + dx, y + 1, 22 * big, racer.me ? '#1C1B3A' : '#fff', 'left');
        txt(
          ctx,
          '+' + (KartItems.PTS[i] || 0),
          board.lx + board.lw - 12 - (racer.me ? 110 : 16) * big + dx,
          y + 1,
          20 * big,
          racer.me ? '#B2560A' : '#FFD24A',
          'right',
        );
        if (racer.me) {
          const time = fin.time,
            mm = Math.floor(time / 60),
            ss = (time % 60).toFixed(2).padStart(5, '0');
          txt(ctx, `${mm}:${ss}`, board.lx + board.lw - 12 - 16 * big + dx, y + 1, 20 * big, '#1C1B3A', 'right');
        }
        ctx.globalAlpha = 1;
      });
      ctx.restore();
    };
    /* once everything has landed the board is a still picture: paint it once */
    if (fin.t > 1.85 && k >= 1) {
      const drawn = window.C3D ? C3D.ver : 0; // a face that was still missing came in: paint it again
      if (!fin.cv || fin.drawn !== drawn) {
        fin.drawn = drawn;
        fin.cv = document.createElement('canvas');
        fin.cv.width = Math.round(viewWidth * zoom);
        fin.cv.height = Math.round(viewHeight * zoom);
        const ctx = fin.cv.getContext('2d');
        ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
        BODY(ctx);
      }
      ctx.drawImage(fin.cv, 0, 0, viewWidth, viewHeight);
    } else BODY(ctx);
    const cardTime = fin.t - 1.75;
    if (cardTime > 0) {
      const e = Math.min(1, cardTime / 0.8),
        v = Math.round(fin.sc0 * this.ease.out(e));
      if (e < 1 && Math.floor(cardTime * 30) !== Math.floor((cardTime - dt) * 30))
        KA.sfx('count', { i: Math.floor(e * 20) });
      if (e >= 1 && !fin.cd1) {
        fin.cd1 = 1;
        KA.sfx('coin');
      }
      const sc = e >= 1 ? 1 + 0.18 * Math.max(0, 1 - (cardTime - 0.8) / 0.25) : 1;
      ctx.save();
      ctx.translate(mid, board.points);
      ctx.scale(sc, sc);
      txt(ctx, v.toLocaleString() + ' points', 0, 0, 30, '#fff', 'center', '#1C1B3A');
      ctx.restore();
    }
    if (fin.t > 2.8) {
      const pu = 1 + 0.04 * Math.sin(fin.t * 5);
      ctx.save();
      ctx.translate(mid, board.go);
      ctx.scale(pu, pu);
      ctx.fillStyle = '#c93a80';
      rr(ctx, -110, -20, 220, 40, 20);
      ctx.fill();
      txt(
        ctx,
        `${matchMedia('(hover: hover) and (pointer: fine)').matches ? 'Click' : 'Tap'} to continue`,
        0,
        1,
        21,
        '#fff',
        'center',
      );
      ctx.restore();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    if (race.parts && race.parts.length && fin.place <= 3) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, viewWidth, viewHeight);
      rr(ctx, px, py, pw, board.side ? phase : 170, 26);
      ctx.clip('evenodd');
      this.drawParts(ctx, race);
      ctx.restore();
    }
  },
  /* touch ring: answers every press on the same frame */
  touch(ctx, state, viewWidth, VH) {
    const D = state.dr;
    if (!D) return;
    const x0 = (D.x0 * viewWidth) / 100,
      y0 = (D.y0 / state.H) * VH,
      x1 = (D.lx * viewWidth) / 100;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x0, y0, 76, 0, 7);
    ctx.stroke();
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x0 + clamp(x1 - x0, -76, 76), y0, 16, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
};
/*
 * sprite mipmaps: big 2x sprite canvases scaled down every frame cost a lot without a GPU; keep
 * halves down to the size drawn
 */
KX.mip = function (img, px) {
  if (!img || !img.width) return img;
  let smallerCopies = img.smallerCopies;
  if (!smallerCopies) {
    if (
      img.complete === false ||
      (img.naturalWidth === 0 && img.complete !== undefined && !(img instanceof HTMLCanvasElement))
    )
      return img;
    smallerCopies = img.smallerCopies = [img];
    let cur = img,
      width = img.width,
      height = img.height;
    while (width > 48) {
      width = Math.ceil(width / 2);
      height = Math.ceil(height / 2);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(cur, 0, 0, width, height);
      smallerCopies.push(canvas);
      cur = canvas;
    }
  }
  let i = 0;
  while (i < smallerCopies.length - 1 && smallerCopies[i + 1].width >= px * 1.15) i++;
  return smallerCopies[i];
};
KX.rme = {};
KX.rider3 = function (ctx, options) {
  if (!window.KartPictures || !KartPictures.rider) return false;
  let ch = null;
  attempt(() => {
    if (options.me) {
      let R = this.rme[me];
      if (!R || ++R.n > 90) R = this.rme[me] = { c: CH.get(me), n: 0 };
      ch = R.c;
    } else if (options.npc != null) ch = (this.npcD(options.npc) || {}).ch;
  });
  return !!(ch && KartPictures.rider(ctx, options, ch));
};
KX.drv = null;
KX.driver = function (ctx, L, options) {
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
    const mkI = back => {
      const image = new Image();
      image.src =
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(back.replace('<svg ', '<svg width="172" height="194" '));
      return image;
    };
    D = this.drv = { k: key, B: mkI(pd.back), sh: pd.shirt || '#FF2D87' };
  }
  const B = D.B;
  if (!B.complete || !B.naturalWidth) return;
  const hx = (L || 0) * 7,
    hy = -90;
  ctx.fillStyle = D.sh;
  ctx.beginPath();
  ctx.ellipse(hx * 0.7, hy + 24, 25, 12, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath();
  ctx.ellipse(hx * 0.7, hy + 30, 22, 6, 0, 0, 7);
  ctx.fill();
  const w = 60,
    h = (w * 194) / 172,
    sk = Math.abs(ctx.getTransform().a) / (this.Z || 1) || 1;
  ctx.drawImage(this.ras(B, w * sk, h * sk), hx - w / 2, hy - h * 0.53, w, h);
};
KX.T0 = 408;
KX.T1 = 518;
KX.ring = function (ctx, race, segmentNow, viewWidth, VH, n) {
  const near = segmentNow.p1.s;
  if (!near.sc || n < 1) return;
  const ARCH_HEIGHT = 2500,
    halfWidth = near.w * 1.5,
    groundY = near.y,
    topY = near.y - (near.sc * ARCH_HEIGHT * VH) / 2,
    centerX = near.x,
    arch = groundY - topY;
  if (arch < 1) return;
  const ent = !race.segs[(segmentNow.i - 1 + race.N) % race.N].tun,
    fog = (1 - Math.exp(-((n / DRAW) ** 2) * 3.2)) * 0.55,
    r = Math.min(halfWidth * 0.55, arch * 0.5);
  const hole = () => {
    ctx.moveTo(centerX - halfWidth, groundY);
    ctx.lineTo(centerX - halfWidth, topY + r);
    ctx.quadraticCurveTo(centerX - halfWidth, topY, centerX - halfWidth + r, topY);
    ctx.lineTo(centerX + halfWidth - r, topY);
    ctx.quadraticCurveTo(centerX + halfWidth, topY, centerX + halfWidth, topY + r);
    ctx.lineTo(centerX + halfWidth, groundY);
    ctx.closePath();
  };
  if (ent) {
    /* hillside over the entrance, full width so nothing past the entrance shows beside it */
    const top = topY - arch * 1.15;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let i = 0; i <= 12; i++) {
      const x = (i / 12) * viewWidth,
        u = (x - centerX) / (viewWidth * 0.9);
      ctx.lineTo(x, Math.min(groundY, top + arch * 0.9 * u * u + Math.sin(i * 1.7) * arch * 0.06));
    }
    ctx.lineTo(viewWidth, groundY);
    ctx.closePath();
    hole();
    const gradient = ctx.createLinearGradient(0, top, 0, groundY);
    gradient.addColorStop(0, fc('#6CCB5A', fog));
    gradient.addColorStop(0.45, fc('#3E9A44', fog));
    gradient.addColorStop(1, fc('#2F7A38', fog));
    ctx.fillStyle = gradient;
    ctx.fill('evenodd');
    // stone portal
    const rimWidth = halfWidth * 0.16;
    ctx.beginPath();
    ctx.moveTo(centerX - halfWidth - rimWidth, groundY);
    ctx.lineTo(centerX - halfWidth - rimWidth, topY + r);
    ctx.quadraticCurveTo(centerX - halfWidth - rimWidth, topY - rimWidth, centerX - halfWidth + r, topY - rimWidth);
    ctx.lineTo(centerX + halfWidth - r, topY - rimWidth);
    ctx.quadraticCurveTo(centerX + halfWidth + rimWidth, topY - rimWidth, centerX + halfWidth + rimWidth, topY + r);
    ctx.lineTo(centerX + halfWidth + rimWidth, groundY);
    ctx.closePath();
    hole();
    ctx.fillStyle = fc('#B9A88E', fog);
    ctx.fill('evenodd');
    ctx.strokeStyle = fc('#7D6B55', fog);
    ctx.lineWidth = Math.max(1, rimWidth * 0.18);
    for (let i = 1; i < 8; i++) {
      const u = i / 8,
        x = centerX - halfWidth - rimWidth + (2 * halfWidth + 2 * rimWidth) * u;
      ctx.beginPath();
      ctx.moveTo(x, topY - rimWidth);
      ctx.lineTo(x, topY + rimWidth * 0.2);
      ctx.stroke();
    }
    if (arch > 18) {
      txt(ctx, '', 0, 0, 1, '#fff');
    }
    return;
  }
  if (!race.segs[(segmentNow.i + 1) % race.N].tun) {
    ctx.beginPath();
    hole();
    const gradient = ctx.createLinearGradient(0, topY, 0, groundY);
    gradient.addColorStop(0, window.KartExtras ? KartExtras.exitCol(0) : 'rgba(190,230,255,.95)');
    gradient.addColorStop(0.6, window.KartExtras ? KartExtras.exitCol(1) : 'rgba(255,255,240,.7)');
    gradient.addColorStop(1, 'rgba(255,255,255,.15)');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = window.KartExtras ? KartExtras.exitCol(2) : 0.25;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(centerX, (topY + groundY) / 2, halfWidth * 2.2, arch * 1.4, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  const segment = race.segs[(segmentNow.i - 1 + race.N) % race.N];
  ctx.beginPath();
  if (n > 1 && segment.n === n - 1 && segment.p1.s.sc) {
    const q = segment.p1.s,
      qw = q.w * 1.5 + 2,
      qC = q.y - (q.sc * ARCH_HEIGHT * VH) / 2 - 2;
    ctx.rect(
      Math.max(0, q.x - qw),
      Math.max(0, qC),
      Math.min(viewWidth, q.x + qw) - Math.max(0, q.x - qw),
      Math.min(groundY, q.y) - Math.max(0, qC),
    );
  } else ctx.rect(0, 0, viewWidth, groundY);
  hole();
  ctx.fillStyle = fc(segmentNow.i % 4 < 2 ? '#5E5280' : '#54497A', fog);
  ctx.fill('evenodd');
  if (segmentNow.i % 6 === 0) {
    // lamps on the ceiling corners, warm glow
    const lr = Math.max(1.5, halfWidth * 0.05);
    ctx.fillStyle = fc('#FFE08A', fog * 0.5);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(centerX + side * (halfWidth - r * 0.45), topY + r * 0.25, lr * 2.2, lr, 0, 0, 7);
      ctx.fill();
    }
  }
  if (segmentNow.i % 2 === 0) {
    ctx.fillStyle = fc('#7A6EA0', fog);
    const sw = Math.max(1, halfWidth * 0.025);
    ctx.fillRect(centerX - halfWidth - sw, topY + arch * 0.45, sw, arch * 0.08);
    ctx.fillRect(centerX + halfWidth, topY + arch * 0.45, sw, arch * 0.08);
  }
};
KX.B0 = 640;
KX.B1 = 845;
/* beach umbrella + beach ball sprites for the seaside stretch */
KX.umb = function (seed) {
  return mk(220, 260, ctx => {
    const cols = [
      ['#FF5F7E', '#fff'],
      ['#3DB7FF', '#fff'],
      ['#FFC93C', '#FF7A3D'],
    ][seed % 3];
    ctx.fillStyle = 'rgba(120,90,40,.25)';
    ctx.beginPath();
    ctx.ellipse(110, 252, 70, 9, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#8C6A45';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(112, 250);
    ctx.lineTo(104, 70);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a0 = Math.PI + (i * Math.PI) / 8,
        a1 = a0 + Math.PI / 8;
      ctx.fillStyle = cols[i % 2];
      ctx.beginPath();
      ctx.moveTo(104, 64);
      ctx.arc(104, 96, 100, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(104, 96, 100, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(104, 62, 7, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#FFF2D6';
    rr(ctx, 130, 226, 70, 18, 8);
    ctx.fill();
    ctx.fillStyle = cols[0];
    rr(ctx, 130, 226, 70, 6, 3);
    ctx.fill();
  });
};
KX.sea = function (ctx, sg, x1, y1, width, far, fog) {
  const e = 1.72,
    f = 0.16,
    col = sg.i % 4 < 2 ? '#36A3F0' : '#3DACF7';
  ctx.fillStyle = fc(col, fog);
  ctx.beginPath();
  ctx.moveTo(-2, y1);
  ctx.lineTo(-2, far.y);
  ctx.lineTo(far.x - far.w * e, far.y);
  ctx.lineTo(x1 - width * e, y1);
  ctx.fill();
  ctx.fillStyle = fc(sg.i % 3 ? '#E9F8FF' : '#FFFFFF', fog);
  ctx.beginPath();
  ctx.moveTo(x1 - width * e, y1);
  ctx.lineTo(far.x - far.w * e, far.y);
  ctx.lineTo(far.x - far.w * (e - f), far.y);
  ctx.lineTo(x1 - width * (e - f), y1);
  ctx.fill();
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
    const image = new Image();
    image.src =
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', `<svg width="${w}" height="${h}" `));
    return image;
  };
  D = { ch, face: {} };
  attempt(() => (D.B = mk2(CH.pupData(ch).back, 172, 194)));
  // a face asked for before its character was drawn is empty: ask again when a new one is ready
  D.img = m => {
    const face = D.face[m] || (D.face[m] = { drawn: -1, next: null }),
      drawn = window.C3D ? C3D.ver : 0;
    if (!Reactions.whole(face.next) && face.drawn !== drawn) {
      face.drawn = drawn;
      try {
        face.next = mk2(CH.svgBust(ch, m), 132, 132);
      } catch (_) {
        face.next = null;
      }
    }
    return Reactions.whole(face.next) ? face.next : null;
  };
  return (this.npcC[i] = D);
};
KX.npcFace = function (ctx, nid, mood, x, y, r, col) {
  const driver = this.npcD(nid),
    im = driver && driver.img(mood || '');
  if (!(im && im.complete && im.naturalWidth)) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
    return;
  }
  const Z = this.Z || 1,
    outerRadius = r + 3,
    px = Math.max(8, Math.round(2 * outerRadius * Z)),
    k = nid + '|' + (mood || '') + '|' + px;
  driver.bk = driver.bk || {};
  let canvas = driver.bk[k];
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = canvas.height = px;
    const ctx = canvas.getContext('2d'),
      s = px / (2 * outerRadius);
    ctx.scale(s, s);
    ctx.translate(outerRadius, outerRadius);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 0, r + 2, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.clip();
    ctx.drawImage(im, -r, -r, 2 * r, 2 * r);
    ctx.restore();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r + 1.5, 0, 7);
    ctx.stroke();
    driver.bk[k] = canvas;
  }
  ctx.drawImage(canvas, x - outerRadius, y - outerRadius, 2 * outerRadius, 2 * outerRadius);
};
KX.npcDriver = function (ctx, L, i) {
  const D = this.npcD(i);
  if (!D || !D.B || !D.B.complete || !D.B.naturalWidth) return;
  const hx = (L || 0) * 7,
    hy = -90,
    w = 60,
    h = (w * 194) / 172,
    sk = Math.abs(ctx.getTransform().a) / (this.Z || 1) || 1;
  ctx.drawImage(this.ras(D.B, w * sk, h * sk), hx - w / 2, hy - h * 0.53, w, h);
};

KX.rc = new Map();
KX.ras = function (img, w, h) {
  const Z = this.Z || 1,
    q = v => Math.max(4, Math.round(Math.pow(1.12, Math.ceil(Math.log(Math.max(4, v)) / Math.log(1.12))))),
    W = q(w * Z),
    H = Math.round((W * h) / w);
  let recolored = img.recolored;
  if (!recolored) recolored = img.recolored = new Map();
  let canvas = recolored.get(W * 10000 + H);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    canvas.getContext('2d').drawImage(img, 0, 0, W, H);
    if (recolored.size > 12) recolored.clear();
    recolored.set(W * 10000 + H, canvas);
  }
  return canvas;
};

const findSeg = (race, z) => race.segs[Math.floor((((z % race.LEN) + race.LEN) % race.LEN) / SEG) % race.N];
function project(cam, cx, cy, cz, VH, HY) {
  const z = cam.w.z - cz;
  cam.s.sc = CAMERA_DEPTH / z;
  cam.s.x = VW / 2 + (cam.s.sc * -cx * VW) / 2;
  cam.s.y = HY - (cam.s.sc * (cam.w.y - cy) * VH) / 2;
  cam.s.w = (cam.s.sc * RW * VW) / 2;
  cam.cz = z;
}
const charKeys = {};
/* the seat whose kart this is: yours, or your friend's in a live race (rem); none for a computer racer */
const racerSeat = C => (!C ? me : C.rem ? other(me) : '');
function charKeyOf(o) {
  const k = o || 'me' + me,
    charKey = charKeys[k];
  const now = performance.now();
  if (charKey && now - charKey.t < 2500) return charKey.v;
  let v = '';
  try {
    v = JSON.stringify(/^p\d$/.test(o) ? CH.get(o) : o ? (KX.npcD(o) || {}).ch || '' : CH.get(me));
  } catch (_) {
    v = '';
  }
  charKeys[k] = { t: now, v };
  return v;
}
function viewOptions(state, race, mine, viewWidth, viewHeight, Z, t, dt, FZ, FH) {
  return {
    G: race,
    VW: viewWidth,
    VH: viewHeight,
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
    tvHud: !!state.tvHud,
    tvk: !!state.tvk,
    camH: () => KartArt.camH(),
    camK: () => KartArt.camK(),
    hopH: q => KX.hopH(q),
    trail: it => KM.trail(it),
    myCol: PLAYER_COLORS[me] || '#FF2D87',
    meId: me,
    charOf: C => {
      try {
        if (!C) {
          let R = KX.rme[me];
          if (!R || ++R.n > 90) R = KX.rme[me] = { c: CH.get(me), n: 0 };
          return R.c;
        }
        if (C.rem) return CH.get(racerSeat(C));
        return (KX.npcD(C.nid) || {}).ch || null;
      } catch (_) {
        return null;
      }
    },
    charKey: C => (C ? 'n' + C.nid : 'me' + me) + '|' + charKeyOf(C ? racerSeat(C) || C.nid : null),
    paintOf: C => {
      // shop kart paint of a player's kart in 3D
      try {
        const v = String((window.wornGlove && wornGlove(racerSeat(C), 'kart')) || '').replace(/^\|/, '');
        return /^(flame|stripe|check|star|gold)$/.test(v) ? v : '';
      } catch (_) {
        return '';
      }
    },
    vcol: C => {
      // the colour + finish a player picked in the shop for their ride
      try {
        let id = '',
          k = null;
        if (window.wornGlove3d && !window.CH) {
          const g = wornGlove3d(racerSeat(C), 'kart');
          if (!g) return null;
          id = g.id;
          k = { c: g.c, f: g.f };
        } else {
          const shop = ((window.CH && CH.get(racerSeat(C))) || {}).shop || {};
          id = (shop.wear || {})['g-kart'] || '';
          if (!id || !window.wornGlove || !wornGlove(racerSeat(C), 'kart')) return null;
          k = (shop.gcol || {})[id] || {};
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
      attempt(() => {
        if (racerSeat(C)) {
          v = window.KartPictures && window.wornGlove ? wornGlove(racerSeat(C), 'kart') || '' : '';
        } else v = window.KartPictures && KartPictures.npcVeh ? KartPictures.npcVeh(C.nid) : '';
      });
      v = String(v || '').replace(/^\|/, '');
      return /^(car|truck|moto|buggy|hotdog|scooter)$/.test(v) ? v : 'kart';
    },
  };
}
function finishPicture(ctx, state, race, mine, viewWidth, viewHeight, t, dt) {
  const myY = race.myY || viewHeight * 0.7,
    myX = race.myX || viewWidth / 2;
  attempt(() =>
    KartItems.draw(
      ctx,
      race,
      mine,
      myX,
      myY,
      ((((0.36 * RW * viewWidth) / 2) * CAMERA_DEPTH) / PZ) * KartArt.camK(),
      t,
    ),
  );
}
function pop(G, txt0, col, size) {
  if (window.kartWordsHidden && kartWordsHidden()) return;
  G.pops.length = 0;
  G.pops.push({ s: txt0, t: 0, col: col || '#FFD24A', size: size || 56 });
}
function spinOut(race, mine, why, isMe) {
  if (mine.inv > 0 || mine.spin > 0) return false;
  if (KartItems.E && KartItems.guard(race, mine, isMe)) return false;
  mine.spin = 0.95;
  mine.v *= 0.35;
  mine.drift = null;
  mine.boost = 0;
  if (isMe) {
    mine.shake = 0.5;
    const lost = Math.min(3, mine.coins);
    mine.coins -= lost;
    race.cs = [...Array(lost)].map((_, i) => ({ a: -Math.PI / 2 + (i - (lost - 1) / 2) * 0.7, t: 0 }));
    pop(race, why, '#FF6B8A', 60);
    KA.sfx('spin');
    KV([30, 30, 50]);
    race.hs = 0.08;
    KX.react('shocked', 1.4);
  }
  return true;
}
