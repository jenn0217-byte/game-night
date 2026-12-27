(() => {
  const D = ARC.dance;
  if (!D) return;
  const BG = new Image();
  if ((window.GNART || {}).bg_dance) BG.src = GNART.bg_dance;
  D.rules = [
    'Highest score wins',
    'Tap a lane when its arrow reaches the gray arrow at the bottom.',
    'Green freeze arrows: hold until the tail ends (OK). Letting go early is NG.',
    'MARVELOUS and PERFECT score the most, then GREAT and GOOD. Misses drain the life bar; if it empties the song ends.',
  ];
  const ROT = [
    Math.PI / 2,
    0,
    Math.PI,
    -Math.PI / 2,
  ]; /* arrow shape points down at rotation 0: left, down, up, right */
  const QC = {
    4: ['#FF5A5A', '#E0101E', '#7A0008'],
    8: ['#6FA8FF', '#1748E8', '#06216E'],
    12: ['#D58BFF', '#9324E0', '#43087A'],
    16: ['#FFF07A', '#F2B600', '#7A5200'],
    F: ['#B8FF9A', '#2FD34A', '#0B6A1A'],
  };
  const JW = [
    ['MARVELOUS', 0.034, 1000],
    ['PERFECT', 0.067, 900],
    ['GREAT', 0.12, 500],
    ['GOOD', 0.17, 200],
  ];
  function apath(c) {
    c.beginPath();
    c.moveTo(0, 5.4);
    c.lineTo(5.4, 0);
    c.lineTo(5.4, -0.6);
    c.quadraticCurveTo(5.4, -1.7, 4.3, -1.7);
    c.lineTo(2.1, -1.7);
    c.lineTo(2.1, -4.6);
    c.quadraticCurveTo(2.1, -5.4, 1.3, -5.4);
    c.lineTo(-1.3, -5.4);
    c.quadraticCurveTo(-2.1, -5.4, -2.1, -4.6);
    c.lineTo(-2.1, -1.7);
    c.lineTo(-4.3, -1.7);
    c.quadraticCurveTo(-5.4, -1.7, -5.4, -0.6);
    c.lineTo(-5.4, 0);
    c.closePath();
  }
  function note(c, x, y, s, rot, q, t, alpha) {
    const C = QC[q] || QC[16];
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(s, s);
    if (alpha != null) c.globalAlpha = alpha;
    apath(c);
    c.lineJoin = 'round';
    c.lineWidth = 1.5;
    c.strokeStyle = '#0D0A1C';
    c.stroke();
    const g = c.createLinearGradient(0, -5.4, 0, 5.4);
    g.addColorStop(0, C[0]);
    g.addColorStop(0.45, C[1]);
    g.addColorStop(1, C[2]);
    c.fillStyle = g;
    c.fill();
    c.save();
    apath(c);
    c.clip();
    c.globalAlpha = (alpha ?? 1) * 0.35;
    c.fillStyle = '#fff';
    const off = ((t * 2.2) % 1) * 3;
    for (let k = -3; k < 4; k++) c.fillRect(-6, -6 + k * 3 + off, 12, 0.9);
    c.restore();
    c.lineWidth = 0.55;
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.save();
    c.scale(0.78, 0.78);
    apath(c);
    c.restore();
    c.stroke();
    c.restore();
  }
  function receptor(c, x, y, s, rot, glow, press, hold) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    const k = s * (press ? 0.9 : 1);
    c.scale(k, k);
    apath(c);
    c.lineJoin = 'round';
    c.fillStyle = hold
      ? 'rgba(60,220,90,.55)'
      : `rgba(${Math.round(60 + 150 * glow)},${Math.round(60 + 150 * glow)},${Math.round(80 + 150 * glow)},.55)`;
    c.fill();
    c.lineWidth = 1.1;
    c.strokeStyle = hold ? '#B8FF9A' : `rgba(255,255,255,${0.55 + 0.45 * glow})`;
    c.stroke();
    c.save();
    c.scale(0.72, 0.72);
    apath(c);
    c.restore();
    c.lineWidth = 0.5;
    c.strokeStyle = 'rgba(20,16,40,.9)';
    c.stroke();
    c.restore();
  }

  /* the song: written per match from the seed, same for both players */
  const SONGS = [
    { title: 'Lavi Groove', bpm: 118, key: 57, prog: [0, -4, 3, -2] },
    { title: 'Candy Rush', bpm: 128, key: 60, prog: [0, 5, -3, -5] },
    { title: 'Neon Paws', bpm: 122, key: 55, prog: [0, -2, -4, -5] },
  ];
  const PENTA = [0, 3, 5, 7, 10, 12, 15, 17];
  function makeSong(S) {
    if (window.__dnRK && window.__dnRK(S)) return;
    const R = S.rnd,
      song = SONGS[Math.floor(R() * SONGS.length)],
      b = 60 / song.bpm,
      bar = 4 * b,
      nb = Math.min(28, Math.floor(55 / bar));
    S.bpm = song.bpm;
    S.title = song.title;
    S.diff = 'BASIC';
    S.len = nb * bar + b;
    S.b = b;
    /* melody motif: 2 bars of 8ths/quarters ending on a long note; chorus motif a bit busier and higher */
    const motif = (busy, hi) => {
      const m = [];
      let pos = 0,
        deg = 2 + Math.floor(R() * 3);
      while (pos < 8) {
        let d = pos >= 6 ? 8 - pos : R() < busy ? 0.5 : 1;
        if (pos < 6 && pos + d > 6) d = 6 - pos;
        deg = Math.max(0, Math.min(PENTA.length - 1, deg + [-2, -1, -1, 1, 1, 2][Math.floor(R() * 6)]));
        m.push({ p: pos, d: Math.min(d, 8 - pos), n: PENTA[deg] + (hi ? 12 : 0) });
        pos += d;
      }
      return m;
    };
    const verse = motif(0.35, 0),
      chorus = motif(0.6, 1);
    const sec = bi => (bi < 2 ? 'intro' : bi < 10 ? 'verse' : bi < 18 ? 'chorus' : bi < 22 ? 'verse' : 'chorus');
    const ev = [],
      notes = [],
      busy = [-9, -9, -9, -9];
    let lastL = 1,
      lastNote = -9;
    const free = (l, t) => {
      for (let k = 0; k < 4 && (busy[l] > t - 0.01 || (l === lastL && t - lastNote < b * 0.6)); k++) l = (l + 1) % 4;
      return l;
    };
    const lane = (n, prev, t) => {
      let l = n > prev ? (R() < 0.5 ? 2 : 3) : n < prev ? (R() < 0.5 ? 0 : 1) : Math.floor(R() * 4);
      if (l === lastL && (t - lastNote < b * 0.6 || R() < 0.6)) l = (l + 1 + Math.floor(R() * 3)) % 4;
      return l;
    };
    let prevN = 0;
    for (let bi = 0; bi < nb; bi++) {
      const t0 = bi * bar,
        s = sec(bi),
        root = song.key - 24 + song.prog[bi % 4];
      for (let k = 0; k < 4; k++) {
        ev.push({ t: t0 + k * b, ty: 'kick' });
        if (k % 2) ev.push({ t: t0 + k * b, ty: 'snare' });
        ev.push({ t: t0 + k * b + b / 2, ty: 'hat' });
        if (s === 'chorus')
          (ev.push({ t: t0 + k * b + b / 4, ty: 'hat', v: 0.5 }),
            ev.push({ t: t0 + k * b + (3 * b) / 4, ty: 'hat', v: 0.5 }));
      }
      /* crash on every new section, a snare roll into each chorus, a soft chord pad under the chorus */
      if (bi > 0 && sec(bi) !== sec(bi - 1)) ev.push({ t: t0, ty: 'crash' });
      if (bi + 1 < nb && sec(bi + 1) === 'chorus' && s !== 'chorus')
        for (let k = 0; k < 4; k++) ev.push({ t: t0 + 3 * b + (k * b) / 4, ty: 'snare', v: 0.45 + k * 0.18 });
      if (s === 'chorus') for (const iv of [24, 31, 36]) ev.push({ t: t0, ty: 'pad', f: root + iv, d: bar * 0.98 });
      if (bi === 0) continue;
      for (let k = 0; k < 8; k++)
        ev.push({
          t: t0 + (k * b) / 2,
          ty: 'bass',
          f: root + (k % 4 === 3 ? 7 : 0) + (k === 6 ? 12 : 0),
          d: (b / 2) * 0.9,
        });
      if (s === 'intro') {
        if (bi === 1) for (let k = 0; k < 4; k++) notes.push({ t: t0 + k * b, l: [0, 3, 1, 2][k] });
        continue;
      }
      const mo = s === 'chorus' ? chorus : verse,
        half = (bi % 2) * 4;
      for (const m of mo) {
        if (m.p < half || m.p >= half + 4) continue;
        const t = t0 + (m.p - half) * b,
          dur = m.d * b;
        ev.push({ t, ty: 'lead', f: song.key + 12 + m.n + song.prog[bi % 4] * 0, d: dur * 0.95 });
        if (t - lastNote < b - 0.001) continue;
        let l = lane(m.n, prevN, t);
        prevN = m.n;
        l = free(l, t);
        lastL = l;
        lastNote = t;
        const nt = { t, l };
        if (m.d >= 1.5 && s === 'chorus' && t + dur < S.len - b) {
          nt.len = dur * 0.9;
          busy[l] = t + nt.len + b * 0.6;
        }
        notes.push(nt);
      }
      /* keep the feet moving on beats the melody leaves empty */
      for (let k = 0; k < 4; k++) {
        const t = t0 + k * b;
        if (
          !notes.some(n => Math.abs(n.t - t) < b * 0.45 || (n.len && t > n.t && t < n.t + n.len + b * 0.3)) &&
          R() < (s === 'chorus' ? 0.85 : 0.6)
        ) {
          let l = Math.floor(R() * 4);
          if (l === lastL) l = (l + 2) % 4;
          l = free(l, t);
          lastL = l;
          lastNote = t;
          notes.push({ t, l });
        }
      }
      /* chorus downbeats are jumps */
      if (s === 'chorus' && bi % 2 === 0) {
        const n0 = notes.find(n => Math.abs(n.t - t0) < 0.001);
        if (n0 && !n0.len) {
          const pr = [
            [0, 3],
            [1, 2],
            [0, 2],
            [1, 3],
          ][Math.floor(R() * 4)];
          const pv = notes.filter(n => n.t < t0 - 0.01 && t0 - n.t < b * 0.6).map(n => n.l);
          if (busy[pr[0]] < t0 && busy[pr[1]] < t0 && !pv.includes(pr[0]) && !pv.includes(pr[1])) {
            n0.l = pr[0];
            notes.push({ t: t0, l: pr[1], jump: 1 });
          }
        }
      }
    }
    notes.sort((a, b2) => a.t - b2.t || a.l - b2.l);
    notes.forEach(n => {
      n.t += 0;
      n.s = 0;
      const f = (((n.t / b) % 1) + 1) % 1;
      n.q = n.len
        ? 'F'
        : f < 0.06 || f > 0.94
          ? 4
          : Math.abs(f - 0.5) < 0.06
            ? 8
            : Math.abs(f - 1 / 3) < 0.06 || Math.abs(f - 2 / 3) < 0.06
              ? 12
              : 16;
    });
    ev.push({ t: nb * bar, ty: 'crash' }, { t: nb * bar, ty: 'kick' });
    for (const iv of [24, 31, 36])
      ev.push({ t: nb * bar, ty: 'pad', f: song.key - 24 + song.prog[0] + iv, d: bar * 1.5 });
    ev.sort((a, b2) => a.t - b2.t);
    S.notes = notes;
    S.ev = ev;
    S.ei = 0;
  }
  /* synth */
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function audio() {
    try {
      if (GN_SND.muted) return null;
      const A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
      if (A.state === 'suspended') A.resume();
      return A;
    } catch (_) {
      return null;
    }
  }
  let NOISE = null;
  function noise(A) {
    if (NOISE && NOISE.sampleRate === A.sampleRate) return NOISE;
    const b = A.createBuffer(1, A.sampleRate * 0.5, A.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return (NOISE = b);
  }
  function play(A, out, e, at) {
    const g = A.createGain();
    g.connect(out);
    if (e.ty === 'kick') {
      const o = A.createOscillator();
      o.frequency.setValueAtTime(150, at);
      o.frequency.exponentialRampToValueAtTime(42, at + 0.12);
      g.gain.setValueAtTime(0.9, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
      o.connect(g);
      o.start(at);
      o.stop(at + 0.25);
      return;
    }
    if (e.ty === 'snare' || e.ty === 'hat') {
      const s = A.createBufferSource();
      s.buffer = noise(A);
      const f = A.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = e.ty === 'hat' ? 7000 : 1400;
      const d = e.ty === 'hat' ? 0.04 : 0.14;
      g.gain.setValueAtTime((e.ty === 'hat' ? 0.12 : 0.4) * (e.v || 1), at);
      g.gain.exponentialRampToValueAtTime(0.001, at + d);
      s.connect(f);
      f.connect(g);
      s.start(at);
      s.stop(at + d + 0.02);
      return;
    }
    if (e.ty === 'crash') {
      const s = A.createBufferSource();
      s.buffer = noise(A);
      s.loop = true;
      const f = A.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = 4200;
      g.gain.setValueAtTime(0.22, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 1.4);
      s.connect(f);
      f.connect(g);
      s.start(at);
      s.stop(at + 1.45);
      return;
    }
    if (e.ty === 'pad') {
      const f = A.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1500;
      f.connect(g);
      for (const dt of [-7, 7]) {
        const o = A.createOscillator();
        o.type = 'triangle';
        o.frequency.value = mtof(e.f);
        o.detune.value = dt;
        o.connect(f);
        o.start(at);
        o.stop(at + e.d + 0.05);
      }
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.03, at + 0.25);
      g.gain.setValueAtTime(0.03, at + e.d - 0.3);
      g.gain.linearRampToValueAtTime(0, at + e.d);
      return;
    }
    const o = A.createOscillator(),
      f = A.createBiquadFilter();
    o.type = e.ty === 'bass' ? 'sawtooth' : 'square';
    o.frequency.value = mtof(e.f);
    f.type = 'lowpass';
    f.frequency.value = e.ty === 'bass' ? 520 : 2600;
    const v = e.ty === 'bass' ? 0.16 : 0.07;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(v, at + 0.01);
    g.gain.setValueAtTime(v * 0.8, at + Math.max(0.02, e.d - 0.05));
    g.gain.linearRampToValueAtTime(0, at + e.d);
    o.connect(f);
    f.connect(g);
    o.start(at);
    o.stop(at + e.d + 0.02);
  }

  D.init = function (S) {
    makeSong(S);
    S.pick = 1;
    S.combo = 0;
    S.maxc = 0;
    S.t = -2.5;
    S.bi = -1;
    S.life = 70;
    S.jc = { MARVELOUS: 0, PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0, OK: 0, NG: 0 };
    S.burst = [];
    S.held = [0, 0, 0, 0];
    S.hold = [null, null, null, null];
    S.fj = [];
    S.A0 = null;
  };
  function judge(S, lane) {
    let best = null,
      bd = 1;
    for (const n of S.notes) {
      if (n.s || n.l !== lane) continue;
      const d = Math.abs(n.t - S.t);
      if (d < bd) {
        bd = d;
        best = n;
      }
      if (n.t - S.t > 0.4) break;
    }
    if (!best || bd > JW[3][1]) return null;
    const j = JW.find(w => bd <= w[1]);
    best.s = 1;
    S.combo++;
    S.maxc = Math.max(S.maxc, S.combo);
    if (S.combo % 25 === 0) S.ms = { n: S.combo, t: S.t };
    S.score += Math.round(j[2] * Math.min(1.5, 1 + S.combo / 100));
    S.jc[j[0]]++;
    S.lastG = { g: j[0], t: S.t, fs: j[0] === 'GREAT' || j[0] === 'GOOD' ? (best.t > S.t ? 'FAST' : 'SLOW') : null };
    if (best.len) {
      S.hold[lane] = best;
      best.hs = 1;
    }
    return [best, j[0]];
  }
  const laneOf = p => Math.max(0, Math.min(3, Math.floor(p.x / 25)));
  const dnPC = p => {
    try {
      return wantsPink(p) ? '#FF2D87' : '#1F6BFF';
    } catch (_) {
      return '#1F6BFF';
    }
  };
  function dnDiff(S, d) {
    const b = S.b;
    let N = S.notes.filter(n => !n.jump);
    let last = -9,
      lastEnd = -9;
    if (d === 'BEGINNER') {
      N = N.filter(n => n.q === 4 || n.len).map(n => {
        if (n.len) {
          delete n.len;
          delete n.hs;
        }
        n.q = 4;
        return n;
      });
      N = N.filter(n => {
        if (n.t - last < b * 1.99) return false;
        last = n.t;
        return true;
      });
    } else {
      N = N.filter(n => n.len || n.q === 4 || n.q === 8);
      N = N.filter(n => {
        if (n.t - last < b * 0.99 || n.t < lastEnd + b * 0.5) return false;
        last = n.t;
        lastEnd = n.len ? n.t + n.len : -9;
        return true;
      });
    }
    if (d === 'BASIC' && !N.some(n => n.len))
      N.forEach((n, i) => {
        const nx = N[i + 1];
        if (i % 4 === 2 && nx && nx.t - n.t >= b * 2.4 && n.t > b * 8) {
          n.len = b * 1.25;
          n.q = 'F';
        }
      });
    N.forEach(n => {
      n.s = 0;
      n.jump = 0;
    });
    S.notes = N;
    S.diff = d;
  }
  const fitT = (c, t, px, max, F) => {
    c.font = F(px);
    const w = c.measureText(t).width;
    if (w > max) c.font = F((px * max) / w);
  };
  /* which frame: the pose of the arrow you hit, a miss, or the groove */
  const dnPickF = (S, k, f) => {
    const g = S.lastG,
      a = g ? S.t - g.t : 9,
      l = S.dl;
    if (S.res) return S.res.clear ? 'w' : 'm';
    if (g && g.g === 'MISS' && a < 0.42) return 'm';
    if (l && !S.pick) {
      const e = S.t - l[1],
        h = S.hold && S.hold[l[0]];
      if (e >= 0 && (h || e < Math.min(0.42, S.b * 0.95)))
        return e < 0.045 || (!h && e > Math.min(0.36, S.b * 0.8)) ? 'l' + l[0] + '2' : 'l' + l[0];
    }
    const w = k % 2 ? 'b' : 'a';
    return f < 0.16 || f > 0.8 ? (f > 0.92 || f < 0.06 ? 'g' : w + '2') : w;
  };
  function dnMe2(c, S, t, h, y, al) {
    let im = null;
    try {
      im = WKD.get(CH.get(me));
    } catch (e) {
      report(e);
    }
    if (!im) return 0;
    const b = S.res ? 0 : S.t > 0 && !S.pick ? S.t / S.b : t / 520,
      k = Math.floor(b),
      f = b - k,
      v = im[dnPickF(S, k, f)],
      z = h / (400 * 0.835),
      up = Math.abs(Math.sin(Math.PI * f)),
      low = 1 - up,
      hit = S.dl && !S.pick && !S.res ? Math.max(0, 1 - (S.t - S.dl[1]) / 0.14) : 0;
    c.save();
    c.globalAlpha = al * 0.45;
    c.fillStyle = '#000';
    c.beginPath();
    c.ellipse(50, y, h * 0.25, h * 0.035, 0, 0, 7);
    c.fill();
    c.globalAlpha = al;
    c.translate(50, y);
    c.scale(1 + low * 0.02 + hit * 0.05, 1 - low * 0.025 + hit * 0.02);
    c.drawImage(v, -190 * z, -400 * 0.94 * z, 380 * z, 400 * z);
    c.restore();
    return 1;
  }
  function dnMe(c, S, t, h, y, al) {
    if (dnMe2(c, S, t, h, y, Math.min(1, al * 1.3))) return;
    const b = S.t > 0 ? S.t / S.b : t / 520,
      k = Math.floor(b),
      f = b - k,
      hot = S.combo >= 8,
      mis = S.lastG && S.lastG.g === 'MISS' && S.t - S.lastG.t < 0.5,
      md = S.pick ? (k % 4 < 2 ? 'happy' : 'cheer') : mis ? 'shocked' : hot || k % 4 === 3 ? 'cheer' : 'happy',
      im = sfImgBB(me, md);
    if (!im) return;
    const B = window.__wkBox ? __wkBox(im) : [0, im._h],
      z = h / Math.max(1, B[1] - B[0]),
      up = Math.abs(Math.sin(Math.PI * f)),
      sd = k % 2 ? 1 : -1,
      sw = Math.cos(Math.PI * f) * sd;
    c.save();
    c.globalAlpha = al * 0.45;
    c.fillStyle = '#000';
    c.beginPath();
    c.ellipse(50, y, h * 0.24 - up * h * 0.05, h * 0.035, 0, 0, 7);
    c.fill();
    c.globalAlpha = al;
    c.translate(50 + sw * h * 0.05, y - up * h * (hot ? 0.07 : 0.04));
    c.rotate(sw * 0.1);
    c.scale((k % 8 > 5 ? -1 : 1) * (1 + (1 - up) * 0.05), 1 - (1 - up) * 0.05);
    c.drawImage(im, -100 * z, -B[1] * z, 200 * z, im._h * z);
    c.restore();
  }
  function dnPick(c, S) {
    const H = S.H;
    c.fillStyle = '#08051A';
    c.fillRect(0, 0, 100, H);
    {
      const t = performance.now();
      if (BG.complete && BG.naturalWidth) {
        const h = (100 * BG.naturalHeight) / BG.naturalWidth;
        c.globalAlpha = 0.62;
        c.drawImage(BG, 0, (H - h) / 2, 100, h);
        c.globalAlpha = 1;
      }
      dnMe(c, S, t, H * 0.17, H * 0.975, 1);
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    fitT(c, S.title.toUpperCase(), 7, 90, IT);
    c.lineJoin = 'round';
    c.lineWidth = 1.6;
    c.strokeStyle = '#0D0A1C';
    c.strokeText(S.title.toUpperCase(), 50, H * 0.16);
    c.fillStyle = '#FFA3CF';
    c.fillText(S.title.toUpperCase(), 50, H * 0.16);
    c.font = mgFont(3.2, 800);
    c.fillStyle = '#fff';
    c.fillText(S.bpm + ' BPM · pick your level', 50, H * 0.16 + 8);
    let pref = 'BEGINNER';
    try {
      pref = localStorage.getItem('gn-dance-diff') || 'BEGINNER';
    } catch (e) {
      report(e);
    }
    [
      ['BEGINNER', 'One arrow at a time, on the beat', 'You can’t fail', H * 0.34, '#3FE08A'],
      ['BASIC', 'More arrows and green hold arrows', 'Misses drain your life', H * 0.66, '#FF5A5A'],
    ].forEach(([d, a, b2, y, col]) => {
      c.fillStyle = 'rgba(20,12,52,.86)';
      c.strokeStyle = d === pref ? col : 'rgba(255,255,255,.55)';
      c.lineWidth = d === pref ? 1.2 : 0.5;
      c.beginPath();
      c.roundRect(10, y - H * 0.12, 80, H * 0.24, 5);
      c.fill();
      c.stroke();
      c.font = IT(8);
      c.lineWidth = 1.6;
      c.strokeStyle = '#0D0A1C';
      c.strokeText(d, 50, y - 6);
      c.fillStyle = col;
      c.fillText(d, 50, y - 6);
      c.font = mgFont(3.3, 800);
      c.fillStyle = '#fff';
      c.fillText(a, 50, y + 3.5);
      c.font = mgFont(3, 700);
      c.fillStyle = 'rgba(255,255,255,.7)';
      c.fillText(b2, 50, y + 9);
    });
  }

  D.down = function (S, p) {
    if (S.pick) {
      if (p.y < S.H * 0.2 || p.y > S.H * 0.6) return;
      const d = p.y < S.H * 0.39 ? 'BEGINNER' : 'BASIC';
      try {
        localStorage.setItem('gn-dance-diff', d);
      } catch (e) {
        report(e);
      }
      dnDiff(S, d);
      S.pick = 0;
      S.t = -2.5;
      S.A0 = null;
      S.ei = 0;
      audio();
      return;
    }
    if (S.res) return;
    const l = laneOf(p);
    S.held[l] = 1;
    S.press = [l, S.t];
    const r = judge(S, l);
    if (r) {
      S.dl = [l, S.t];
      const w = r[1];
      S.life = Math.min(100, S.life + (w === 'GOOD' ? 1 : w === 'GREAT' ? 2 : 3));
      S.burst.push({ l, t: S.t, q: r[0].q, w });
      const C = QC[r[0].q] || QC[4],
        n = w === 'MARVELOUS' ? 14 : w === 'PERFECT' ? 10 : 6;
      S.pt = S.pt || [];
      for (let k = 0; k < n; k++) {
        const a = -Math.PI * (0.1 + 0.8 * Math.random()),
          v = 30 + Math.random() * 45;
        S.pt.push({
          x: l * 25 + 12.5,
          vx: Math.cos(a) * v * 0.6,
          vy: Math.sin(a) * v,
          t: S.t,
          c: k % 3 ? C[0] : '#FFFFFF',
        });
      }
    }
    if (!audio())
      try {
        r ? gnFx('pop', { vol: 0.4, pitch: 1 + l * 0.12 }) : gnFx('tick', { vol: 0.25 });
      } catch (e) {
        report(e);
      }
  };
  D.up = function (S, p) {
    if (S.res) return;
    const l = laneOf(p);
    S.held[l] = 0;
    const h = S.hold[l];
    if (h && S.t < h.t + h.len - 0.12) {
      h.hs = 3;
      S.hold[l] = null;
      S.jc.NG++;
      S.combo = 0;
      S.life -= 4.5;
      S.fj.push({ l, w: 'NG', t: S.t });
    }
  };
  D.move = function (S, p) {};
  D.step = function (S, dt) {
    if (S.pick) return;
    if (S.res) {
      if (performance.now() - S.res.at > 4200) S.over = true;
      return;
    }
    const A = audio();
    /* lock the chart to the audio clock so arrows and music never drift apart */
    if (A && A.state === 'running' && !S.noA) {
      try {
        if (S.A0 == null) {
          S.A0 = A.currentTime - S.t;
          S.out = A.createGain();
          S.out.gain.value = 0.55;
          S.out.connect(A.destination);
          S.acL = A.currentTime;
          S.acS = 0;
        }
        if (A.currentTime === S.acL) {
          S.acS += dt;
          if (S.acS > 0.3) S.noA = 1;
        } else {
          S.acS = 0;
          S.acL = A.currentTime;
        }
        if (!S.noA) {
          S.t = A.currentTime - S.A0;
          while (S.ei < S.ev.length && S.ev[S.ei].t < S.t + 0.25) {
            const e = S.ev[S.ei++];
            if (e.t >= S.t - 0.02) play(A, S.out, e, S.A0 + e.t);
          }
        }
      } catch (_) {
        S.noA = 1;
      }
    }
    const b = S.b,
      bi = Math.floor(S.t / b);
    if (bi !== S.bi && S.t > 0) {
      S.bi = bi;
      if (!A)
        try {
          gnFx(bi % 2 ? 'tok' : 'thunk', { vol: 0.35, pitch: bi % 4 === 0 ? 0.8 : 1 });
        } catch (e) {
          report(e);
        }
    }
    for (const n of S.notes) {
      if (n.s) continue;
      if (S.t - n.t > JW[3][1]) {
        n.s = 2;
        S.combo = 0;
        S.jc.MISS++;
        S.life -= 2.6;
        S.lastG = { g: 'MISS', t: S.t };
        if (n.len) n.hs = 3;
      } else if (n.t > S.t) break;
    }
    for (let l = 0; l < 4; l++) {
      const h = S.hold[l];
      if (!h) continue;
      if (S.t >= h.t + h.len) {
        h.hs = 2;
        S.hold[l] = null;
        S.jc.OK++;
        S.score += 300;
        S.life = Math.min(100, S.life + 2);
        S.fj.push({ l, w: 'OK', t: S.t });
      }
    }
    S.burst = S.burst.filter(x => S.t - x.t < 0.35);
    S.fj = S.fj.filter(x => S.t - x.t < 0.6);
    if (S.res) {
      if (performance.now() - S.res.at > 4200) S.over = true;
      return;
    }
    if (S.diff === 'BEGINNER') S.life = Math.max(S.life, 8);
    if (S.life <= 0 && S.t > 0) {
      S.life = 0;
      if (S.t > S.len * 0.5) results(S, 0);
    } else if (S.t > S.len + 1.2) results(S, 1);
  };
  function results(S, clear) {
    const tot = S.notes.length,
      fz = S.notes.filter(n => n.len).length,
      max = tot * 1000 + fz * 300,
      got = S.jc.MARVELOUS * 1000 + S.jc.PERFECT * 900 + S.jc.GREAT * 500 + S.jc.GOOD * 200 + S.jc.OK * 300,
      pct = max ? got / max : 0;
    const gr = !clear
      ? 'E'
      : pct >= 0.99
        ? 'AAA'
        : pct >= 0.95
          ? 'AA+'
          : pct >= 0.9
            ? 'AA'
            : pct >= 0.8
              ? 'A'
              : pct >= 0.7
                ? 'B'
                : pct >= 0.6
                  ? 'C'
                  : 'D';
    S.res = { at: performance.now(), clear, gr, pct, fc: clear && !S.jc.MISS && !S.jc.NG };
    try {
      gnFx(clear ? 'win' : 'lose');
    } catch (e) {
      report(e);
    }
  }
  D.hud = S => (S.pick ? 'Get ready' : S.combo > 2 ? `${S.combo} combo` : `${Math.max(0, Math.ceil(S.len - S.t))}s`);
  const JCOL = {
    PERFECT: ['#FFFBD0', '#FFD21F', '#B87800'],
    GREAT: ['#E6FFD8', '#57E04A', '#118A12'],
    GOOD: ['#DFF1FF', '#55B6FF', '#0B5BC2'],
    MISS: ['#FFD9D9', '#FF4E4E', '#8A0A0A'],
  };
  const IT = n => `italic 900 ${n}px -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif`;
  D.draw = function (c, S, t) {
    const H = S.H,
      ty = H - 31,
      sp = (H - 60) / 1.6,
      AS = 1.82,
      beat = S.t > 0 ? S.t / S.b : 0,
      bf = beat % 1,
      glow = S.t > 0 ? Math.max(0, 1 - bf * 3.2) : 0;
    if (BG.complete && BG.naturalWidth) {
      const r = BG.naturalHeight / BG.naturalWidth,
        h = 100 * r;
      c.drawImage(BG, 0, (H - h) / 2, 100, h);
    } else arcBg(c, H, '#240046', '#5A189A');
    c.fillStyle = `rgba(6,4,22,${(0.72 - glow * 0.08).toFixed(3)})`;
    c.fillRect(0, 0, 100, H);
    if (S.t > 0 && !S.res) {
      const bar = Math.floor(beat) % 4 === 0,
        a = (bar ? 0.34 : 0.16) * glow;
      if (a > 0.01) {
        for (const sx of [0, 100]) {
          const g = c.createRadialGradient(sx, H, 0, sx, H, H * 0.75);
          g.addColorStop(0, `rgba(255,90,200,${a})`);
          g.addColorStop(1, 'rgba(255,90,200,0)');
          c.fillStyle = g;
          c.fillRect(0, 0, 100, H);
        }
      }
    }
    const o4 = [0.5, 0.42];
    const sf = c.createLinearGradient(0, 0, 0, H);
    sf.addColorStop(0, 'rgba(0,0,0,' + o4[0] + ')');
    sf.addColorStop(1, 'rgba(0,0,0,' + o4[1] + ')');
    c.fillStyle = sf;
    c.fillRect(2, 32, 96, ty + 15 - 32);
    if (!S.res && !S.pick) dnMe(c, S, t, Math.min(62, ty - 74), ty - 19, 0.6);
    /* neon lane tracks that pulse with the beat */
    for (let l = 0; l <= 4; l++) {
      const x = l * 25;
      c.fillStyle = `rgba(${l % 4 ? '190,140,255' : '255,90,200'},${(0.18 + glow * 0.35).toFixed(3)})`;
      c.fillRect(x - 0.25 + (l === 0 ? 2.2 : l === 4 ? -2.2 : 0), 32, 0.5, ty + 15 - 32);
    }
    for (let l = 0; l < 4; l++) {
      const g = c.createLinearGradient(0, ty - 40, 0, ty + 14);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(
        1,
        ['rgba(255,79,163,.22)', 'rgba(63,179,255,.22)', 'rgba(63,224,138,.22)', 'rgba(255,107,79,.22)'][l],
      );
      c.fillStyle = g;
      c.fillRect(l * 25 + 1.5, ty - 40, 22, 54);
    }
    /* life gauge: segmented, rainbow when full, red DANGER when low */
    {
      c.font = mgFont(3, 900);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.fillText('LIFE', 4, 17 + 2.1);
      const x0 = 15,
        w = 81,
        y = 17,
        h = 4.2,
        segs = 40,
        lv = Math.max(0, S.life) / 100;
      c.fillStyle = 'rgba(0,0,0,.75)';
      c.beginPath();
      c.roundRect(x0 - 0.8, y - 0.8, w + 1.6, h + 1.6, 1.2);
      c.fill();
      for (let k = 0; k < segs; k++) {
        const on = k / segs < lv,
          sx = x0 + (k * w) / segs;
        let col = 'rgba(255,255,255,.08)';
        if (on) {
          if (lv >= 0.999) col = `hsl(${(k * 9 + t / 6) % 360},95%,60%)`;
          else if (lv < 0.25) col = Math.floor(t / 180) % 2 ? '#FF3B30' : '#B0101A';
          else col = k / segs > 0.8 ? '#FFE45A' : '#3BE8FF';
        }
        c.fillStyle = col;
        c.fillRect(sx + 0.15, y + 0.3, w / segs - 0.3, h - 0.6);
      }
      c.strokeStyle = 'rgba(255,255,255,.75)';
      c.lineWidth = 0.3;
      c.beginPath();
      c.roundRect(x0 - 0.8, y - 0.8, w + 1.6, h + 1.6, 1.2);
      c.stroke();
      if (lv < 0.25 && S.t > 0 && !S.res && Math.floor(t / 250) % 2) {
        c.font = mgFont(3, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#FF3B30';
        c.fillText('DANGER', 50, y + h + 3.4);
      }
    }
    /* lane beam: a column of light while a lane is pressed */
    for (let l = 0; l < 4; l++) {
      const age = S.press && S.press[0] === l ? S.t - S.press[1] : 9,
        on = S.held[l] ? 1 : Math.max(0, 1 - age / 0.18);
      if (on <= 0 || S.res) continue;
      const x = l * 25 + 12.5,
        C = dnPC(me),
        g = c.createLinearGradient(0, ty + 8, 0, 32);
      g.addColorStop(0, C);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.save();
      c.globalAlpha = 0.4 * on;
      c.fillStyle = g;
      c.fillRect(x - 11.5, 32, 23, ty + 8 - 32);
      c.restore();
    }
    /* step zone */
    c.fillStyle = `rgba(255,255,255,${(0.1 + glow * 0.22).toFixed(3)})`;
    c.fillRect(2, ty - 14, 96, 28);
    for (let l = 0; l < 4; l++) {
      const x = l * 25 + 12.5,
        pr = S.press && S.press[0] === l && S.t - S.press[1] < 0.12;
      if (pr) {
        c.fillStyle = 'rgba(255,255,255,.55)';
        c.fillRect(l * 25 + 1.5, ty - 14, 22, 28);
      }
      receptor(c, x, ty, AS * 1.12, ROT[l], Math.min(1, glow + 0.35), pr, !!S.hold[l]);
    }
    c.save();
    c.beginPath();
    c.rect(0, 32, 100, H);
    c.clip();
    /* freeze tails first, then arrows (latest on the bottom so earlier arrows sit on top) */
    for (const n of S.notes) {
      if (!n.len) continue;
      const y0 = ty - (n.t - S.t) * sp,
        y1 = ty - (n.t + n.len - S.t) * sp;
      if (y0 < -14) break;
      if (y1 > ty + 2 || n.hs === 2) continue;
      const x = n.l * 25 + 12.5,
        bot = n.hs === 1 ? ty : y0,
        bad = n.hs === 3;
      if (y1 >= bot) continue;
      const g = c.createLinearGradient(x - 4.6, 0, x + 4.6, 0);
      g.addColorStop(0, bad ? 'rgba(90,90,100,.6)' : 'rgba(40,170,60,.75)');
      g.addColorStop(0.5, bad ? 'rgba(150,150,160,.7)' : 'rgba(170,255,140,.9)');
      g.addColorStop(1, bad ? 'rgba(90,90,100,.6)' : 'rgba(40,170,60,.75)');
      c.fillStyle = g;
      c.fillRect(x - 4.6, y1, 9.2, bot - y1);
      c.strokeStyle = 'rgba(13,10,28,.9)';
      c.lineWidth = 0.6;
      c.strokeRect(x - 4.6, y1, 9.2, bot - y1);
      c.fillStyle = bad ? '#777' : '#2FD34A';
      c.beginPath();
      c.roundRect(x - 5.4, y1 - 1.4, 10.8, 3.4, 1.4);
      c.fill();
      c.stroke();
    }
    for (let i = S.notes.length - 1; i >= 0; i--) {
      const n = S.notes[i],
        y = ty - (n.t - S.t) * sp;
      if (y > H + 14 || y < -14) continue;
      if (n.s === 1 && !(n.len && n.hs === 1)) continue;
      const x = n.l * 25 + 12.5;
      if (n.len && n.hs === 1) {
        note(c, x, ty, AS, ROT[n.l], 'F', t / 1000);
        continue;
      }
      note(c, x, y, AS, ROT[n.l], n.q, t / 1000, n.s === 2 ? 0.35 : null);
    }
    c.restore();
    /* hit explosions */
    if (!S.res)
      for (const b of S.burst) {
        const e = (S.t - b.t) / 0.35,
          x = b.l * 25 + 12.5,
          C = QC[b.q] || QC[4];
        c.save();
        c.globalAlpha = 1 - e;
        const g = c.createRadialGradient(x, ty, 0, x, ty, 13 + e * 6);
        g.addColorStop(0, 'rgba(255,255,255,.95)');
        g.addColorStop(0.35, C[0]);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, ty, 13 + e * 6, 0, 7);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 1.2 * (1 - e);
        c.beginPath();
        c.arc(x, ty, 8 + e * 12, 0, 7);
        c.stroke();
        c.restore();
      }
    /* sparks fly up out of the step zone on good hits */
    if (S.pt) {
      S.pt = S.pt.filter(p => S.t - p.t < 0.55);
      if (!S.res)
        for (const p of S.pt) {
          const e = S.t - p.t,
            x = p.x + p.vx * e,
            y = ty + p.vy * e + 60 * e * e;
          c.globalAlpha = Math.max(0, 1 - e / 0.55);
          c.fillStyle = p.c;
          c.save();
          c.translate(x, y);
          c.rotate(e * 8);
          c.fillRect(-1.3, -1.3, 2.6, 2.6);
          c.restore();
        }
      c.globalAlpha = 1;
    }
    /* OK / NG above the lane for freezes */
    if (!S.res)
      for (const f of S.fj) {
        const e = (S.t - f.t) / 0.6;
        c.globalAlpha = 1 - e;
        c.font = IT(5);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineWidth = 1.2;
        c.strokeStyle = '#0D0A1C';
        const y = ty - 14 - e * 3;
        c.strokeText(f.w === 'OK' ? 'OK!' : 'NG', f.l * 25 + 12.5, y);
        c.fillStyle = f.w === 'OK' ? '#FFE45A' : '#9A9AA8';
        c.fillText(f.w === 'OK' ? 'OK!' : 'NG', f.l * 25 + 12.5, y);
        c.globalAlpha = 1;
      }
    /* judgment + combo in the middle of the lanes */
    if (!S.res && S.lastG && S.t - S.lastG.t < 0.6) {
      const e = (S.t - S.lastG.t) / 0.6,
        sc = e < 0.1 ? 1.3 - e * 3 : 1,
        w = S.lastG.g,
        txt = w === 'MARVELOUS' ? 'MARVELOUS!!' : w === 'PERFECT' ? 'PERFECT!!' : w === 'GREAT' ? 'GREAT!' : w;
      c.save();
      c.translate(50, 40.5);
      c.scale(sc, sc);
      c.globalAlpha = 1 - Math.max(0, e - 0.75) / 0.25;
      c.font = IT(w === 'MARVELOUS' ? 7.4 : 8.4);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      let g = c.createLinearGradient(0, -5, 0, 5);
      if (w === 'MARVELOUS') {
        g = c.createLinearGradient(-30, 0, 30, 0);
        for (let k = 0; k < 6; k++) g.addColorStop(k / 5, `hsl(${(k * 60 + t / 3) % 360},100%,70%)`);
      } else {
        const C = JCOL[w];
        g.addColorStop(0, C[0]);
        g.addColorStop(0.55, C[1]);
        g.addColorStop(1, C[2]);
      }
      c.lineWidth = 2;
      c.strokeStyle = '#0D0A1C';
      c.lineJoin = 'round';
      c.strokeText(txt, 0, 0);
      c.fillStyle = g;
      c.fillText(txt, 0, 0);
      if (S.lastG.fs) {
        c.font = IT(4.6);
        c.lineWidth = 1.2;
        c.textAlign = 'left';
        c.strokeText(S.lastG.fs, 30, 0);
        c.fillStyle = S.lastG.fs === 'FAST' ? '#5AC8FF' : '#FF7A5A';
        c.fillText(S.lastG.fs, 30, 0);
      }
      c.restore();
      c.globalAlpha = 1;
    }
    if (!S.res && S.combo >= 4) {
      const pop = S.lastG && S.t - S.lastG.t < 0.08 ? 1.12 : 1;
      c.save();
      c.translate(50, 49.5);
      c.scale(pop, pop);
      c.font = IT(5.5);
      c.textAlign = 'right';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = 1.4;
      c.strokeStyle = '#0D0A1C';
      c.strokeText(String(S.combo), 2, 0);
      c.fillStyle = '#fff';
      c.fillText(String(S.combo), 2, 0);
      c.font = IT(3.6);
      c.textAlign = 'left';
      c.lineWidth = 1;
      c.strokeText('COMBO', 3.5, 0.6);
      c.fillStyle = '#FFD21F';
      c.fillText('COMBO', 3.5, 0.6);
      c.restore();
    }
    /* combo milestone: a banner sweeps across every 25 in a row */
    if (!S.res && S.ms && S.t - S.ms.t < 1.1) {
      const e = (S.t - S.ms.t) / 1.1,
        x = e < 0.2 ? -50 + (e / 0.2) * 100 : e > 0.8 ? 50 + ((e - 0.8) / 0.2) * 100 : 50;
      c.save();
      c.globalAlpha = e > 0.8 ? 1 - (e - 0.8) / 0.2 : 1;
      c.fillStyle = 'rgba(0,0,0,.55)';
      c.fillRect(0, H * 0.28 - 6, 100, 12);
      const g = c.createLinearGradient(x - 30, 0, x + 30, 0);
      for (let k = 0; k < 6; k++) g.addColorStop(k / 5, `hsl(${(k * 60 + t / 3) % 360},100%,68%)`);
      c.font = IT(7);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = 1.6;
      c.strokeStyle = '#0D0A1C';
      c.strokeText(S.ms.n + ' COMBO!', x, H * 0.28);
      c.fillStyle = g;
      c.fillText(S.ms.n + ' COMBO!', x, H * 0.28);
      c.restore();
    }
    /* song banner + score at the top, under the life gauge */
    {
      const y = 27.5;
      c.fillStyle = 'rgba(0,0,0,.6)';
      c.beginPath();
      c.roundRect(4, y - 4.6, 92, 9.2, 2);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.35)';
      c.lineWidth = 0.3;
      c.stroke();
      c.font = mgFont(2.9, 900);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillStyle = '#FFA3CF';
      c.fillText(S.diff, 7, y - 1.6);
      c.fillStyle = '#fff';
      c.font = mgFont(2.6, 800);
      c.fillText(S.title + ' · ' + S.bpm + ' BPM', 7, y + 1.9);
    }
    if (S.t < 0.4 && !S.res) {
      const w = S.t < -1.4 ? S.title.toUpperCase() : S.t < -0.2 ? 'READY' : 'HERE WE GO!',
        big = S.t >= -1.4;
      c.save();
      c.translate(50, H * 0.44);
      const e = S.t < -1.4 ? 0 : (S.t + 1.4) % 1.2;
      c.scale(big ? 1 + Math.max(0, 0.25 - e) * 1.2 : 1, big ? 1 + Math.max(0, 0.25 - e) * 1.2 : 1);
      fitT(c, w, big ? 9 : 6, 90, IT);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = 2;
      c.strokeStyle = '#0D0A1C';
      c.strokeText(w, 0, 0);
      const g = c.createLinearGradient(0, -5, 0, 5);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(1, w === 'HERE WE GO!' ? '#FF5AA8' : '#FF8DC1');
      c.fillStyle = g;
      c.fillText(w, 0, 0);
      if (!big) {
        c.font = mgFont(3.2, 800);
        c.fillStyle = '#fff';
        c.fillText(S.diff + ' · ' + S.bpm + ' BPM', 0, 7);
      }
      c.restore();
    }
    if (S.pick) dnPick(c, S);
    if (S.res) drawRes(c, S, t);
  };
  function drawRes(c, S, t) {
    const H = S.H,
      e = Math.min(1, (performance.now() - S.res.at) / 400),
      R = S.res;
    c.fillStyle = `rgba(4,2,16,${0.82 * e})`;
    c.fillRect(0, 0, 100, H);
    c.globalAlpha = e;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.font = IT(7);
    c.lineWidth = 1.8;
    c.strokeStyle = '#0D0A1C';
    const head = R.clear ? (R.fc ? 'FULL COMBO!' : 'CLEARED!') : 'FAILED';
    c.strokeText(head, 50, H * 0.17);
    c.fillStyle = R.clear ? (R.fc ? '#7FFFD4' : '#FFD21F') : '#FF4E4E';
    c.fillText(head, 50, H * 0.17);
    c.font = mgFont(3, 800);
    c.fillStyle = '#fff';
    c.fillText(S.title + ' · ' + S.diff, 50, H * 0.17 + 7);
    const pop = Math.max(0, 1 - (performance.now() - R.at - 500) / 300);
    c.save();
    c.translate(50, H * 0.36);
    c.scale(1 + pop * 0.6, 1 + pop * 0.6);
    c.font = IT(R.gr.length > 2 ? 20 : 24);
    const g = c.createLinearGradient(0, -12, 0, 12);
    g.addColorStop(0, '#FFFBD0');
    g.addColorStop(0.5, R.gr[0] === 'A' ? '#FFD21F' : R.gr === 'E' ? '#FF4E4E' : '#7FC8FF');
    g.addColorStop(1, R.gr[0] === 'A' ? '#B87800' : '#2A3E9A');
    c.lineWidth = 2.4;
    c.strokeText(R.gr, 0, 0);
    c.fillStyle = g;
    c.fillText(R.gr, 0, 0);
    c.restore();
    const rows = [
      ['MARVELOUS', S.jc.MARVELOUS, '#fff'],
      ['PERFECT', S.jc.PERFECT, '#FFD21F'],
      ['GREAT', S.jc.GREAT, '#57E04A'],
      ['GOOD', S.jc.GOOD, '#55B6FF'],
      ['MISS', S.jc.MISS, '#FF4E4E'],
      ['OK', S.jc.OK, '#FFE45A'],
      ['MAX COMBO', S.maxc, '#fff'],
    ];
    rows.forEach(([k, v, col], i) => {
      const y = H * 0.5 + i * 5.4;
      c.font = mgFont(3.2, 900);
      c.textAlign = 'left';
      c.fillStyle = col;
      c.fillText(k, 22, y);
      c.textAlign = 'right';
      c.fillStyle = '#fff';
      c.fillText(String(v), 78, y);
    });
    c.textAlign = 'center';
    c.font = mgFont(6, 900);
    c.fillStyle = '#fff';
    c.fillText(String(Math.round(S.score)).padStart(7, '0'), 50, H * 0.5 + rows.length * 5.4 + 5);
    c.globalAlpha = 1;
    {
      const y0 = H * 0.5 + rows.length * 5.4 + 9,
        h = Math.min(62, H - 7 - y0);
      if (h > 24) dnMe2(c, S, t, h, y0 + h, e);
    }
  }
  /*
   * Arrow Dance: a bright dance stage in the app's own look, one colour per lane, friendly words,
   * stars at the end. Same songs, timing and scoring.
   */
  {
    const PK = '#F2559A',
      INK = '#2A2D3A',
      LC = [
        ['#FF9CC8', '#F0438F'],
        ['#9AD2FF', '#2F86EA'],
        ['#A2EDC0', '#23A866'],
        ['#FFC79A', '#F47A2A'],
      ],
      NM = { BEGINNER: 'Easy', BASIC: 'Full dance' },
      WD = { MARVELOUS: 'Amazing!', PERFECT: 'Perfect!', GREAT: 'Great!', GOOD: 'Good', MISS: 'Missed' },
      WC = { MARVELOUS: PK, PERFECT: '#7A48DC', GREAT: '#1E9A5C', GOOD: '#2C7FDC', MISS: '#5C6072' };
    D.rules = [
      'Highest score wins',
      'Pick a song first. You both dance to the same song.',
      'Tap a lane as its arrow lands on the row at the bottom. Every tap plays that note of the song.',
      'Long arrows: keep your finger down until the tail is gone.',
      'Long combos score more. Missing too many ends the song early.',
    ];
    let RM85 = null;
    const rm = () =>
      RM85 ??
      (RM85 = (() => {
        try {
          return matchMedia('(prefers-reduced-motion:reduce)').matches;
        } catch (_) {
          return false;
        }
      })());
    const O = (w, h, f) => {
      const k = ARS.k * ARS.dpr,
        q = document.createElement('canvas');
      q.width = Math.ceil(w * k);
      q.height = Math.ceil(h * k);
      const c = q.getContext('2d');
      c.setTransform(k, 0, 0, k, 0, 0);
      f(c);
      return q;
    };
    let st85 = null,
      sk = '',
      ar85 = {},
      ak = '';
    const HZ = H => H * 0.56;
    const stage = H => {
      const id = H.toFixed(1) + '|' + (ARS.k * ARS.dpr).toFixed(2);
      if (sk === id) return st85;
      sk = id;
      return (st85 = O(100, H, c => {
        const hz = HZ(H);
        let g = c.createLinearGradient(0, 0, 0, hz);
        g.addColorStop(0, '#5B3BB8');
        g.addColorStop(0.55, '#9A55CF');
        g.addColorStop(1, '#F08BC0');
        c.fillStyle = g;
        c.fillRect(0, 0, 100, H);
        /* sun rays on the back wall */ c.save();
        c.beginPath();
        c.rect(0, 0, 100, hz);
        c.clip();
        c.translate(50, hz - H * 0.1);
        for (let i = 0; i < 20; i++) {
          c.rotate(Math.PI / 10);
          c.fillStyle = 'rgba(255,255,255,.055)';
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(-11, -H);
          c.lineTo(11, -H);
          c.fill();
        }
        c.restore();
        g = c.createRadialGradient(50, hz - H * 0.1, 0, 50, hz - H * 0.1, 46);
        g.addColorStop(0, 'rgba(255,225,240,.6)');
        g.addColorStop(1, 'rgba(255,225,240,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, 100, hz);
        /* floor */ g = c.createLinearGradient(0, hz, 0, H);
        g.addColorStop(0, '#C46BD0');
        g.addColorStop(1, '#5A349E');
        c.fillStyle = g;
        c.fillRect(0, hz, 100, H - hz);
        /* speakers at both sides */ for (const q of [0, 1]) {
          const x = q ? 86 : -3,
            y = hz - 26;
          c.fillStyle = 'rgba(50,20,90,.35)';
          c.beginPath();
          c.ellipse(x + 8.5, hz + 1.5, 11, 2.2, 0, 0, 7);
          c.fill();
          g = c.createLinearGradient(x, 0, x + 17, 0);
          g.addColorStop(0, '#6C47C6');
          g.addColorStop(1, '#4A2E98');
          c.fillStyle = g;
          c.beginPath();
          c.roundRect(x, y, 17, 28, 2.4);
          c.fill();
          c.strokeStyle = 'rgba(255,255,255,.35)';
          c.lineWidth = 0.5;
          c.stroke();
        }
        /* curtains */ for (const q of [0, 1]) {
          c.save();
          if (q) {
            c.translate(100, 0);
            c.scale(-1, 1);
          }
          g = c.createLinearGradient(0, 0, 14, 0);
          g.addColorStop(0, '#D83C82');
          g.addColorStop(1, '#FF86B8');
          c.fillStyle = g;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(17, 0);
          c.quadraticCurveTo(13, hz * 0.35, 3.4, hz * 0.52);
          c.lineTo(0, hz * 0.54);
          c.fill();
          c.strokeStyle = 'rgba(150,20,80,.25)';
          c.lineWidth = 0.8;
          for (const x of [4, 8, 12.4]) {
            c.beginPath();
            c.moveTo(x, 0);
            c.quadraticCurveTo(x * 0.8, hz * 0.3, x * 0.2, hz * 0.5);
            c.stroke();
          }
          c.restore();
        }
      }));
    };
    const tile = (H, i, j) => {
      const hz = HZ(H),
        y = v => hz + (H - hz) * Math.pow(v, 1.7),
        x = (u, v) => 50 + (u - 0.5) * (100 + 150 * Math.pow(v, 1.7));
      const a = j / 5,
        b = (j + 1) / 5;
      return [
        [x(i / 6, a), y(a)],
        [x((i + 1) / 6, a), y(a)],
        [x((i + 1) / 6, b), y(b)],
        [x(i / 6, b), y(b)],
      ];
    };
    /* How excited the room is, 0 to 1. It climbs with arrows hit in a row and falls gently after a miss. */
    const heatOf = (S, t) => {
      if (S.pick || S.res) return 0;
      const want = Math.min(1, S.combo / 24),
        dt = Math.min(0.1, Math.max(0, (t - (S.heatAt || t)) / 1000));
      S.heatAt = t;
      S.heat = (S.heat || 0) + (want - (S.heat || 0)) * Math.min(1, dt * 2.5);
      return S.heat;
    };
    const BEAM = ['255,150,205', '150,215,255', '255,222,150', '190,160,255'];
    /* Bars of light on the back wall that jump with the beat */
    const soundWall = (c, hz, t, up, heat, still) => {
      for (let i = 0; i < 13; i++) {
        const wave = still ? 0.5 : 0.5 + 0.5 * Math.sin(t / 170 + i * 1.9) * Math.cos(t / 390 + i * 0.7),
          lit = Math.round(2 + (3 + heat * 7) * (0.35 + 0.65 * wave) * (0.6 + 0.4 * up)),
          x = 18.6 + i * 4.9;
        for (let j = 0; j < lit; j++) {
          c.globalAlpha = (0.42 + heat * 0.5) * (1 - j / 22);
          c.fillStyle = j > 7 ? '#FFE08A' : j > 4 ? '#FF5FA8' : '#7A4BE0';
          c.beginPath();
          c.roundRect(x, hz - 3.2 - j * 3, 3.9, 2.2, 0.7);
          c.fill();
        }
      }
      c.globalAlpha = 1;
    };
    /* People at the front of the stage, seen from behind: they sway, then throw their hands up */
    const crowd = (c, S, t, H, bf) => {
      const still = rm(),
        heat = S.heat || 0,
        beat = still ? 0 : Math.max(0, 1 - bf * 1.8);
      for (const [row, col] of [
        [0, '#6A41B4'],
        [1, '#3E2280'],
      ]) {
        const n = row ? 8 : 9;
        for (let i = 0; i < n; i++) {
          const seed = Math.sin((i + row * 11) * 12.99) * 0.5 + 0.5,
            hop = beat * (0.5 + heat * 2.6) * (0.6 + seed * 0.6),
            sway = still ? 0 : Math.sin(t / 420 + seed * 6) * (0.4 + heat),
            x = (i + (row ? 0.5 : 0)) * 12.5 + sway,
            y = H - (row ? 3.6 : 8.2) - seed * 1.4 - hop,
            arms = heat > 0.25 + seed * 0.45;
          c.strokeStyle = c.fillStyle = col;
          c.lineCap = 'round';
          if (arms) {
            c.lineWidth = 1.9;
            const wave = still ? 0 : Math.sin(t / 150 + seed * 9) * 1.3;
            for (const q of [-1, 1]) {
              c.beginPath();
              c.moveTo(x + q * 3.6, y + 4);
              c.lineTo(x + q * 4.6 + wave, y - 4.6);
              c.stroke();
              if ((i + row) % 3 === 0 && q > 0) {
                c.strokeStyle = LC[(i + row) % 4][0];
                c.lineWidth = 1.2;
                c.beginPath();
                c.moveTo(x + q * 4.6 + wave, y - 5);
                c.lineTo(x + q * 5 + wave * 1.6, y - 9.4);
                c.stroke();
                c.strokeStyle = col;
                c.lineWidth = 1.9;
              }
            }
          }
          c.beginPath();
          c.arc(x, y, 3.1, 0, 7);
          c.fill();
          c.beginPath();
          c.roundRect(x - 5, y + 2.6, 10, 14, 4);
          c.fill();
        }
      }
    };
    /* Paper falls from the ceiling each time you reach another 25 in a row */
    const paper = (c, S, H) => {
      const e = S.ms ? S.t - S.ms.t : 9;
      if (rm() || e < 0 || e > 2.6) return;
      for (let i = 0; i < 46; i++) {
        const a = Math.sin(i * 91.7) * 0.5 + 0.5,
          b = Math.sin(i * 37.3) * 0.5 + 0.5,
          y = -6 + (e - a * 0.5) * H * (0.38 + b * 0.22);
        if (y < 0) continue;
        c.save();
        c.globalAlpha = Math.min(1, (2.6 - e) * 1.6);
        c.translate(a * 100 + Math.sin(e * 3 + i) * 4, y);
        c.rotate(e * (2 + b * 4) + i);
        c.scale(1, Math.cos(e * 7 + i));
        c.fillStyle = LC[i % 4][0];
        c.fillRect(-1.5, -0.9, 3, 1.8);
        c.restore();
      }
    };
    const scene = (c, S, t, H, bf) => {
      const hz = HZ(H),
        still = rm(),
        bt = S.pick || S.res ? Math.floor(t / 520) : Math.max(0, Math.floor(S.t / S.b)),
        up = still ? 0.4 : S.pick || S.res ? 0.5 + 0.5 * Math.sin(t / 260) : Math.max(0, 1 - bf * 1.6);
      const heat = heatOf(S, t);
      c.drawImage(stage(H), 0, 0, 100, H);
      if (!S.pick && !S.res) soundWall(c, hz, t, up, heat, still);
      /* soft light beams */ c.save();
      c.beginPath();
      c.rect(0, 0, 100, hz);
      c.clip();
      for (let k = 0; k < 4; k++) {
        const a = (still ? 0 : Math.sin(t / 1500 + k * 1.7) * 0.22) + (k - 1.5) * 0.28;
        c.save();
        c.translate(14 + k * 24, -4);
        c.rotate(-a);
        const g = c.createLinearGradient(0, 0, 0, H * 0.5);
        const tint = heat > 0.3 ? BEAM[(k + (still ? 0 : Math.floor(bt / 4))) % 4] : '255,255,255';
        g.addColorStop(0, `rgba(${tint},${(0.2 + up * 0.16 + heat * 0.3).toFixed(3)})`);
        g.addColorStop(1, `rgba(${tint},0)`);
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(-1.5, 0);
        c.lineTo(-10, H * 0.5);
        c.lineTo(10, H * 0.5);
        c.lineTo(1.5, 0);
        c.fill();
        c.restore();
      }
      c.restore();
      /* floor tiles light up with the beat */ for (let j = 0; j < 5; j++)
        for (let i = 0; i < 6; i++) {
          const r = (i * 7 + j * 13 + bt * (still ? 0 : 5)) % 4,
            on = (i + j + bt * (still ? 0 : 1)) % 2 === 0,
            q = tile(H, i, j);
          c.beginPath();
          q.forEach((p, n) => (n ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
          c.closePath();
          c.globalAlpha = on ? 0.2 + up * (0.38 + heat * 0.3) : 0.12;
          c.fillStyle = on ? ['#FF9CC8', '#9AD2FF', '#D9B8FF', '#FFC2DC'][r] : '#fff';
          c.fill();
          c.globalAlpha = 0.35;
          c.strokeStyle = '#fff';
          c.lineWidth = 0.35;
          c.stroke();
        }
      c.globalAlpha = 1;
      /* speaker cones jump on the beat */ for (const x of [5.5, 94.5])
        for (const [y, r] of [
          [hz - 19.5, 3.4],
          [hz - 7.5, 5.6],
        ]) {
          const k = r * (1 + up * 0.09);
          c.fillStyle = '#FFC2DC';
          c.beginPath();
          c.arc(x, y, k + 0.7, 0, 7);
          c.fill();
          c.fillStyle = '#3A2478';
          c.beginPath();
          c.arc(x, y, k, 0, 7);
          c.fill();
          c.fillStyle = '#8E6BE0';
          c.beginPath();
          c.arc(x, y, k * 0.42, 0, 7);
          c.fill();
        }
    };
    const pill = (c, txt, x, y, s, col, bg, max) => {
      c.save();
      c.font = mgFont(s, 600);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      let w = c.measureText(txt).width;
      if (max && w > max) {
        s *= max / w;
        c.font = mgFont(s, 600);
        w = max;
      }
      w += s * 1.5;
      c.fillStyle = 'rgba(50,15,80,.25)';
      c.beginPath();
      c.roundRect(x - w / 2, y - s * 0.95 + 0.8, w, s * 1.9, s * 0.95);
      c.fill();
      c.fillStyle = bg;
      c.beginPath();
      c.roundRect(x - w / 2, y - s * 0.95, w, s * 1.9, s * 0.95);
      c.fill();
      c.fillStyle = col;
      c.fillText(txt, x, y + s * 0.08);
      c.restore();
    };
    /* arrow pictures, kept per lane: 0 the falling arrow, 1 the landing spot, 2 a missed one */
    const AZ = 26,
      arrow = (l, m) => {
        const id = (ARS.k * ARS.dpr).toFixed(2);
        if (ak !== id) {
          ak = id;
          ar85 = {};
        }
        return (
          ar85[l + '|' + m] ||
          (ar85[l + '|' + m] = O(AZ, AZ, c => {
            c.translate(AZ / 2, AZ / 2);
            const s = 1.86;
            c.lineJoin = 'round';
            const P = (dy, k) => {
              c.save();
              c.translate(0, dy || 0);
              c.rotate(ROT[l]);
              c.scale(s * (k || 1), s * (k || 1));
              apath(c);
              c.restore();
            };
            if (m === 1) {
              P(0, 1.06);
              c.fillStyle = 'rgba(60,20,110,.38)';
              c.fill();
              c.lineWidth = 1.5;
              c.strokeStyle = '#fff';
              c.stroke();
              return;
            }
            if (m === 2) c.globalAlpha = 0.4;
            P(1.1);
            c.lineWidth = 2.6;
            c.strokeStyle = 'rgba(50,15,90,.45)';
            c.stroke();
            P();
            c.lineWidth = 2.6;
            c.strokeStyle = '#fff';
            c.stroke();
            const g = c.createLinearGradient(0, -9, 0, 9);
            g.addColorStop(0, m === 2 ? '#D5D7E2' : LC[l][0]);
            g.addColorStop(1, m === 2 ? '#9599AC' : LC[l][1]);
            c.fillStyle = g;
            c.fill();
            c.save();
            P();
            c.clip();
            c.fillStyle = 'rgba(255,255,255,.3)';
            c.beginPath();
            c.ellipse(-2, -6.4, 11, 5, -0.2, 0, 7);
            c.fill();
            c.restore();
          }))
        );
      };
    const putA = (c, l, m, x, y, k) => {
      const z = AZ * (k || 1);
      c.drawImage(arrow(l, m), x - z / 2, y - z / 2, z, z);
    };
    const heart = (c, x, y, r, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x, y + r);
      c.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.9, y - r * 1.25, x, y - r * 0.4);
      c.bezierCurveTo(x + r * 0.9, y - r * 1.25, x + r * 1.7, y - r * 0.1, x, y + r);
      c.fill();
    };
    const pick85 = (c, S, t) => {
      const H = S.H;
      pill(c, S.title, 50, H * 0.125, 6.4, PK, '#fff', 80);
      c.font = mgFont(3.5, 600);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.fillText('How do you want to dance?', 50, H * 0.125 + 10.5);
      let pref = 'BEGINNER';
      try {
        pref = localStorage.getItem('gn-dance-diff') || 'BEGINNER';
      } catch (e) {
        report(e);
      }
      [
        ['BEGINNER', 'One arrow at a time.|You can’t fail.', [1]],
        ['BASIC', 'More arrows, and|long ones to hold.', [0, 2, 3]],
      ].forEach(([d, a, ls], i) => {
        const h = H * 0.165,
          y = H * (i ? 0.4 : 0.215),
          on = d === pref;
        c.fillStyle = 'rgba(50,15,80,.28)';
        c.beginPath();
        c.roundRect(8, y + 1.6, 84, h, 7);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.roundRect(8, y, 84, h, 7);
        c.fill();
        if (on) {
          c.strokeStyle = PK;
          c.lineWidth = 1.4;
          c.stroke();
        }
        const n = ls.length,
          bx = 22;
        ls.forEach((l, k) =>
          putA(
            c,
            l,
            0,
            bx + (k - (n - 1) / 2) * 7.4,
            y + h / 2 + (n > 1 ? [2.6, -3.4, 2.6][k] : rm() ? 0 : Math.sin(t / 300) * 1.2),
            n > 1 ? 0.56 : 0.92,
          ),
        );
        c.textAlign = 'left';
        c.fillStyle = INK;
        c.font = mgFont(6, 600);
        c.fillText(NM[d], 38, y + h * 0.3);
        c.font = mgFont(3.6, 500);
        c.fillStyle = '#5F6275';
        a.split('|').forEach((q, z) => c.fillText(q, 38, y + h * 0.6 + z * 4.6));
      });
    };
    const res85 = (c, S, t) => {
      const H = S.H,
        R = S.res,
        a = performance.now() - R.at,
        e = Math.min(1, a / 350),
        n = !R.clear ? 0 : R.pct >= 0.85 ? 3 : R.pct >= 0.6 ? 2 : 1,
        y = H * 0.1,
        h = 88;
      c.save();
      c.globalAlpha = e;
      c.fillStyle = 'rgba(50,15,80,.3)';
      c.beginPath();
      c.roundRect(9, y + 2, 82, h, 8);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.roundRect(9, y, 82, h, 8);
      c.fill();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = R.clear ? PK : INK;
      c.font = mgFont(7.4, 600);
      c.fillText(
        !R.clear
          ? 'Song over'
          : R.fc
            ? 'Not one missed!'
            : n > 2
              ? 'What a dance!'
              : n > 1
                ? 'Nice moves!'
                : 'You did it!',
        50,
        y + 11,
        74,
      );
      c.fillStyle = '#5F6275';
      c.font = mgFont(3.2, 500);
      c.fillText(S.title + ' · ' + (NM[S.diff] || ''), 50, y + 18.6, 72);
      for (let k = 0; k < 3; k++) {
        const u = Math.max(0, Math.min(1, (a - 450 - k * 260) / 240)),
          on = k < n,
          x = 50 + (k - 1) * 19,
          yy = y + 33 - (k === 1 ? 2.4 : 0),
          r = 8.4;
        c.save();
        c.translate(x, yy);
        const q = on ? u * (1 + 0.3 * Math.sin(u * Math.PI)) : 1;
        const sp = z => {
          c.beginPath();
          for (let j = 0; j < 10; j++) {
            const rr = (j % 2 ? r * 0.5 : r) * z,
              an = -Math.PI / 2 + (j * Math.PI) / 5;
            c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
          }
          c.closePath();
        };
        c.lineJoin = 'round';
        sp(1);
        c.fillStyle = '#EFE6F3';
        c.strokeStyle = '#EFE6F3';
        c.lineWidth = 2.2;
        c.stroke();
        c.fill();
        if (on && u > 0) {
          sp(q);
          const g = c.createLinearGradient(0, -r, 0, r);
          g.addColorStop(0, '#FFE08A');
          g.addColorStop(1, '#FFB42E');
          c.fillStyle = g;
          c.strokeStyle = '#FFB42E';
          c.lineWidth = 2.2;
          c.stroke();
          c.fill();
        }
        c.restore();
      }
      const J = S.jc,
        rows = [
          ['Amazing', J.MARVELOUS, WC.MARVELOUS],
          ['Perfect', J.PERFECT, WC.PERFECT],
          ['Great', J.GREAT, WC.GREAT],
          ['Good', J.GOOD, WC.GOOD],
          ['Missed', J.MISS, WC.MISS],
          ['Longest combo', S.maxc, INK],
        ];
      rows.forEach(([k, v, cc], i) => {
        const x = i % 2 ? 53 : 16,
          yy = y + 50 + Math.floor(i / 2) * 8.4;
        c.fillStyle = '#F8F1F8';
        c.beginPath();
        c.roundRect(x, yy - 3.5, 31, 7, 3.5);
        c.fill();
        c.textAlign = 'left';
        c.fillStyle = cc;
        c.font = mgFont(3, 600);
        c.fillText(k, x + 3, yy + 0.2, 21);
        c.textAlign = 'right';
        c.fillStyle = INK;
        c.fillText(String(v), x + 28.4, yy + 0.2);
      });
      c.textAlign = 'center';
      c.fillStyle = INK;
      c.font = mgFont(6, 600);
      c.fillText(Math.round(S.score).toLocaleString() + ' points', 50, y + h - 8.4, 72);
      c.restore();
    };
    const D85 = (c, S, t) => {
      const H = S.H,
        ty = H - 31,
        sp = (H - 60) / 1.6,
        beat = S.t > 0 ? S.t / S.b : 0,
        bf = beat % 1,
        glow = S.t > 0 && !rm() ? Math.max(0, 1 - bf * 3.2) : 0,
        top = 30;
      scene(c, S, t, H, bf);
      if (S.pick) {
        dnMe(c, S, t, Math.min(H * 0.36, 78), H * 0.965, 1);
        pick85(c, S, t);
        return;
      }
      if (S.res) {
        const h = Math.min(H - 10 - (H * 0.1 + 94), 70);
        if (h > 22) dnMe2(c, S, t, h, H * 0.965, 1);
        res85(c, S, t);
        return;
      }
      /* four see-through lanes */ for (let l = 0; l < 4; l++) {
        const x = l * 25 + 1.6,
          age = S.press && S.press[0] === l ? S.t - S.press[1] : 9,
          on = S.held[l] ? 1 : Math.max(0, 1 - age / 0.18),
          g = c.createLinearGradient(0, top, 0, ty + 14);
        g.addColorStop(0, 'rgba(70,30,130,.10)');
        g.addColorStop(1, 'rgba(70,30,130,.42)');
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(x, top, 21.8, ty + 15 - top, 6);
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,.28)';
        c.lineWidth = 0.4;
        c.stroke();
        if (on > 0) {
          const q = c.createLinearGradient(0, ty + 12, 0, top + 20);
          q.addColorStop(0, LC[l][0]);
          q.addColorStop(1, 'rgba(255,255,255,0)');
          c.save();
          c.globalAlpha = 0.6 * on;
          c.fillStyle = q;
          c.fill();
          c.restore();
        }
      }
      dnMe(c, S, t, Math.min(66, ty - 72), ty - 19, 1);
      crowd(c, S, t, H, S.t > 0 ? (S.t / S.b) % 1 : 1);
      paper(c, S, H);
      /* the word and the combo, behind the arrows so they never hide one */ if (S.lastG && S.t - S.lastG.t < 0.6) {
        const e = (S.t - S.lastG.t) / 0.6,
          z = rm() ? 1 : e < 0.12 ? 0.7 + e * 3 : 1.06 - Math.min(0.06, (e - 0.12) * 0.3),
          w = S.lastG.g;
        c.save();
        c.translate(50, 42);
        c.scale(z, z);
        c.globalAlpha = 1 - Math.max(0, e - 0.75) / 0.25;
        pill(
          c,
          WD[w],
          0,
          0,
          w === 'MISS' || w === 'GOOD' ? 5.2 : 6.6,
          w === 'MARVELOUS' ? '#fff' : WC[w],
          w === 'MARVELOUS' ? PK : '#fff',
        );
        c.restore();
      }
      if (S.combo >= 4 && !(S.ms && S.t - S.ms.t < 1.2))
        pill(
          c,
          S.combo + ' in a row',
          50,
          53.4,
          S.lastG && S.t - S.lastG.t < 0.08 ? 4.1 : 3.7,
          '#fff',
          'rgba(80,35,150,.72)',
        );
      if (S.ms && S.t - S.ms.t < 1.2) {
        const e = (S.t - S.ms.t) / 1.2;
        c.save();
        c.globalAlpha = e > 0.8 ? (1 - e) / 0.2 : 1;
        const z = rm() ? 1 : 1 + 0.35 * Math.exp(-e * 14) * Math.cos(e * 30);
        c.translate(50, H * 0.36 + 4);
        c.scale(z, z);
        pill(c, S.ms.n + ' in a row!', 0, 0, 7.4, '#fff', PK);
        c.restore();
      }
      for (let l = 0; l < 4; l++) {
        const x = l * 25 + 12.5,
          pr = S.press && S.press[0] === l && S.t - S.press[1] < 0.12;
        if (glow > 0) {
          c.globalAlpha = glow * 0.5;
          c.fillStyle = '#fff';
          c.beginPath();
          c.arc(x, ty, 12.2, 0, 7);
          c.fill();
          c.globalAlpha = 1;
        }
        putA(c, l, 1, x, ty, pr ? 0.9 : 1 + glow * 0.05);
      }
      c.save();
      c.beginPath();
      c.rect(0, top, 100, H);
      c.clip();
      for (const n of S.notes) {
        if (!n.len) continue;
        const y0 = ty - (n.t - S.t) * sp,
          y1 = ty - (n.t + n.len - S.t) * sp;
        if (y0 < -14) break;
        if (y1 > ty + 2 || n.hs === 2) continue;
        const x = n.l * 25 + 12.5,
          bot = n.hs === 1 ? ty : y0,
          bad = n.hs === 3;
        if (y1 >= bot) continue;
        c.lineCap = 'round';
        c.strokeStyle = bad ? 'rgba(255,255,255,.4)' : '#fff';
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(x, bot);
        c.lineTo(x, Math.min(bot, y1 + 3));
        c.stroke();
        c.strokeStyle = bad ? '#9599AC' : n.hs === 1 && !rm() && Math.floor(t / 90) % 2 ? LC[n.l][0] : LC[n.l][1];
        c.lineWidth = 6;
        c.stroke();
      }
      for (let i = S.notes.length - 1; i >= 0; i--) {
        const n = S.notes[i],
          y = n.len && n.hs === 1 ? ty : ty - (n.t - S.t) * sp;
        if (y > H + 14 || y < -14) continue;
        if (n.s === 1 && !(n.len && n.hs === 1)) continue;
        putA(c, n.l, n.s === 2 ? 2 : 0, n.l * 25 + 12.5, n.len && n.hs === 1 ? ty : y);
      }
      c.restore();
      for (const b of S.burst) {
        const e = (S.t - b.t) / 0.35,
          x = b.l * 25 + 12.5,
          q = 1 - (1 - e) * (1 - e);
        c.save();
        c.globalAlpha = 1 - e;
        c.fillStyle = 'rgba(255,255,255,.55)';
        c.beginPath();
        c.arc(x, ty, 9 + q * 4, 0, 7);
        c.fill();
        c.strokeStyle = LC[b.l][0];
        c.lineWidth = 2.4 * (1 - e) + 0.3;
        c.beginPath();
        c.arc(x, ty, 9 + q * 9, 0, 7);
        c.stroke();
        c.restore();
      }
      if (S.pt) {
        S.pt = S.pt.filter(p => S.t - p.t < 0.55);
        for (const p of S.pt) {
          const e = S.t - p.t,
            x = p.x + p.vx * e,
            y = ty + p.vy * e + 60 * e * e,
            l = Math.max(0, Math.min(3, Math.floor(p.x / 25)));
          c.globalAlpha = Math.max(0, 1 - e / 0.55);
          c.fillStyle = p.c === '#FFFFFF' ? '#fff' : LC[l][0];
          c.beginPath();
          c.arc(x, y, 1.3, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      for (const f of S.fj) {
        const e = (S.t - f.t) / 0.6;
        c.globalAlpha = 1 - e;
        pill(
          c,
          f.w === 'OK' ? 'Held!' : 'Too soon',
          f.l * 25 + 12.5,
          ty - 17 - e * 3,
          3.4,
          f.w === 'OK' ? LC[f.l][1] : '#5C6072',
          '#fff',
          18,
        );
        c.globalAlpha = 1;
      }
      /* life bar and song line */ {
        const lv = Math.max(0, S.life) / 100,
          low = lv < 0.25 && S.t > 0;
        c.fillStyle = 'rgba(50,15,80,.3)';
        c.beginPath();
        c.roundRect(4, 16.2, 92, 6.4, 3.2);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.roundRect(4, 15.6, 92, 6.4, 3.2);
        c.fill();
        c.fillStyle = '#F6E3EE';
        c.beginPath();
        c.roundRect(12.4, 17.1, 81.6, 3.4, 1.7);
        c.fill();
        const w = 81.6 * lv;
        if (w > 1) {
          const g = c.createLinearGradient(12.4, 0, 94, 0);
          g.addColorStop(0, '#FF8FC0');
          g.addColorStop(1, PK);
          c.fillStyle = low ? (!rm() && Math.floor(t / 220) % 2 ? '#FF8FA8' : '#E5335F') : g;
          c.beginPath();
          c.roundRect(12.4, 17.1, Math.max(3.4, w), 3.4, 1.7);
          c.fill();
        }
        heart(c, 8.2, 18.9, 1.9 * (low && !rm() ? 1 + 0.15 * Math.sin(t / 90) : 1), low ? '#E5335F' : PK);
        const p = Math.max(0, Math.min(1, S.t / S.len));
        c.font = mgFont(3, 600);
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillStyle = '#fff';
        c.fillText(S.title, 5, 26, 58);
        c.fillStyle = 'rgba(255,255,255,.3)';
        c.beginPath();
        c.roundRect(66, 25.1, 29, 1.8, 0.9);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.roundRect(66, 25.1, Math.max(1.8, 29 * p), 1.8, 0.9);
        c.fill();
        if (low) pill(c, 'Careful, keep dancing!', 50, 33.4, 3.3, '#fff', '#E5335F');
      }
      if (S.t < 0.4) {
        const w = S.t < -1.4 ? S.title : S.t < -0.2 ? 'Ready?' : 'Dance!',
          e = S.t < -1.4 ? 9 : (S.t + 1.4) % 1.2;
        c.save();
        c.translate(50, H * 0.36);
        const z = rm() ? 1 : 1 + Math.max(0, 0.25 - e);
        c.scale(z, z);
        pill(c, w, 0, 0, S.t < -1.4 ? 6.6 : 9, S.t < -0.2 ? PK : '#fff', S.t < -0.2 ? '#fff' : PK, 76);
        c.restore();
      }
    };
    D.draw = function (c, S, t) {
      c.save();
      try {
        D85(c, S, t);
      } catch (e) {
        console.error('dance85', e);
      }
      c.restore();
    };
  }
})();
