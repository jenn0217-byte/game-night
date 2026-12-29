/* Arrow Dance: the songs */
const D = ARC.dance;
if (!D) return;
const BG = new Image();
if ((window.GameArt || {}).bg_dance) BG.src = GameArt.bg_dance;
const ROT = [Math.PI / 2, 0, Math.PI, -Math.PI / 2]; // arrow shape points down at rotation 0: left, down, up, right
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

/* the song: written per match from the seed, same for both players */
const SONGS = [
  { title: 'Lavi Groove', bpm: 118, key: 57, prog: [0, -4, 3, -2] },
  { title: 'Candy Rush', bpm: 128, key: 60, prog: [0, 5, -3, -5] },
  { title: 'Neon Paws', bpm: 122, key: 55, prog: [0, -2, -4, -5] },
];
const PENTA = [0, 3, 5, 7, 10, 12, 15, 17];
function makeSong(S) {
  if (window.drawBandRow && window.drawBandRow(S)) return;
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
    if (SoundState.muted) return null;
    const A = sharedAudio();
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
