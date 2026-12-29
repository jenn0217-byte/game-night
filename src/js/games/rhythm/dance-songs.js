/* Arrow Dance: the songs */
const D = ARC.dance;
if (!D) return;
const roomBackground = new Image();
if ((window.GameArt || {}).bg_dance) roomBackground.src = GameArt.bg_dance;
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
function apath(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, 5.4);
  ctx.lineTo(5.4, 0);
  ctx.lineTo(5.4, -0.6);
  ctx.quadraticCurveTo(5.4, -1.7, 4.3, -1.7);
  ctx.lineTo(2.1, -1.7);
  ctx.lineTo(2.1, -4.6);
  ctx.quadraticCurveTo(2.1, -5.4, 1.3, -5.4);
  ctx.lineTo(-1.3, -5.4);
  ctx.quadraticCurveTo(-2.1, -5.4, -2.1, -4.6);
  ctx.lineTo(-2.1, -1.7);
  ctx.lineTo(-4.3, -1.7);
  ctx.quadraticCurveTo(-5.4, -1.7, -5.4, -0.6);
  ctx.lineTo(-5.4, 0);
  ctx.closePath();
}

/* the song: written per match from the seed, same for both players */
const SONGS = [
  { title: 'Lavi Groove', bpm: 118, key: 57, prog: [0, -4, 3, -2] },
  { title: 'Candy Rush', bpm: 128, key: 60, prog: [0, 5, -3, -5] },
  { title: 'Neon Paws', bpm: 122, key: 55, prog: [0, -2, -4, -5] },
];
const PENTA = [0, 3, 5, 7, 10, 12, 15, 17];
function makeSong(state) {
  if (window.drawBandRow && window.drawBandRow(state)) return;
  const random = state.rnd,
    song = SONGS[Math.floor(random() * SONGS.length)],
    beat = 60 / song.bpm,
    bar = 4 * beat,
    barCount = Math.min(28, Math.floor(55 / bar));
  state.bpm = song.bpm;
  state.title = song.title;
  state.diff = 'BASIC';
  state.len = barCount * bar + beat;
  state.b = beat;
  /* melody motif: 2 bars of 8ths/quarters ending on a long note; chorus motif a bit busier and higher */
  const motif = (busy, hi) => {
    const m = [];
    let pos = 0,
      deg = 2 + Math.floor(random() * 3);
    while (pos < 8) {
      let d = pos >= 6 ? 8 - pos : random() < busy ? 0.5 : 1;
      if (pos < 6 && pos + d > 6) d = 6 - pos;
      deg = Math.max(0, Math.min(PENTA.length - 1, deg + [-2, -1, -1, 1, 1, 2][Math.floor(random() * 6)]));
      m.push({ p: pos, d: Math.min(d, 8 - pos), n: PENTA[deg] + (hi ? 12 : 0) });
      pos += d;
    }
    return m;
  };
  const verse = motif(0.35, 0),
    chorus = motif(0.6, 1);
  const sec = bi => (bi < 2 ? 'intro' : bi < 10 ? 'verse' : bi < 18 ? 'chorus' : bi < 22 ? 'verse' : 'chorus');
  const events = [],
    notes = [],
    busy = [-9, -9, -9, -9];
  let lastLetter = 1,
    lastNote = -9;
  const free = (l, t) => {
    for (let k = 0; k < 4 && (busy[l] > t - 0.01 || (l === lastLetter && t - lastNote < beat * 0.6)); k++)
      l = (l + 1) % 4;
    return l;
  };
  const lane = (n, prev, t) => {
    let l = n > prev ? (random() < 0.5 ? 2 : 3) : n < prev ? (random() < 0.5 ? 0 : 1) : Math.floor(random() * 4);
    if (l === lastLetter && (t - lastNote < beat * 0.6 || random() < 0.6)) l = (l + 1 + Math.floor(random() * 3)) % 4;
    return l;
  };
  let prevN = 0;
  for (let barNow = 0; barNow < barCount; barNow++) {
    const startTime = barNow * bar,
      section = sec(barNow),
      root = song.key - 24 + song.prog[barNow % 4];
    for (let k = 0; k < 4; k++) {
      events.push({ t: startTime + k * beat, ty: 'kick' });
      if (k % 2) events.push({ t: startTime + k * beat, ty: 'snare' });
      events.push({ t: startTime + k * beat + beat / 2, ty: 'hat' });
      if (section === 'chorus')
        (events.push({ t: startTime + k * beat + beat / 4, ty: 'hat', v: 0.5 }),
          events.push({ t: startTime + k * beat + (3 * beat) / 4, ty: 'hat', v: 0.5 }));
    }
    /* crash on every new section, a snare roll into each chorus, a soft chord pad under the chorus */
    if (barNow > 0 && sec(barNow) !== sec(barNow - 1)) events.push({ t: startTime, ty: 'crash' });
    if (barNow + 1 < barCount && sec(barNow + 1) === 'chorus' && section !== 'chorus')
      for (let k = 0; k < 4; k++)
        events.push({ t: startTime + 3 * beat + (k * beat) / 4, ty: 'snare', v: 0.45 + k * 0.18 });
    if (section === 'chorus')
      for (const iv of [24, 31, 36]) events.push({ t: startTime, ty: 'pad', f: root + iv, d: bar * 0.98 });
    if (barNow === 0) continue;
    for (let k = 0; k < 8; k++)
      events.push({
        t: startTime + (k * beat) / 2,
        ty: 'bass',
        f: root + (k % 4 === 3 ? 7 : 0) + (k === 6 ? 12 : 0),
        d: (beat / 2) * 0.9,
      });
    if (section === 'intro') {
      if (barNow === 1) for (let k = 0; k < 4; k++) notes.push({ t: startTime + k * beat, l: [0, 3, 1, 2][k] });
      continue;
    }
    const mo = section === 'chorus' ? chorus : verse,
      half = (barNow % 2) * 4;
    for (const m of mo) {
      if (m.p < half || m.p >= half + 4) continue;
      const t = startTime + (m.p - half) * beat,
        dur = m.d * beat;
      events.push({ t, ty: 'lead', f: song.key + 12 + m.n + song.prog[barNow % 4] * 0, d: dur * 0.95 });
      if (t - lastNote < beat - 0.001) continue;
      let l = lane(m.n, prevN, t);
      prevN = m.n;
      l = free(l, t);
      lastLetter = l;
      lastNote = t;
      const nt = { t, l };
      if (m.d >= 1.5 && section === 'chorus' && t + dur < state.len - beat) {
        nt.len = dur * 0.9;
        busy[l] = t + nt.len + beat * 0.6;
      }
      notes.push(nt);
    }
    /* keep the feet moving on beats the melody leaves empty */
    for (let k = 0; k < 4; k++) {
      const t = startTime + k * beat;
      if (
        !notes.some(
          note => Math.abs(note.t - t) < beat * 0.45 || (note.len && t > note.t && t < note.t + note.len + beat * 0.3),
        ) &&
        random() < (section === 'chorus' ? 0.85 : 0.6)
      ) {
        let l = Math.floor(random() * 4);
        if (l === lastLetter) l = (l + 2) % 4;
        l = free(l, t);
        lastLetter = l;
        lastNote = t;
        notes.push({ t, l });
      }
    }
    /* chorus downbeats are jumps */
    if (section === 'chorus' && barNow % 2 === 0) {
      const note = notes.find(note => Math.abs(note.t - startTime) < 0.001);
      if (note && !note.len) {
        const pr = [
          [0, 3],
          [1, 2],
          [0, 2],
          [1, 3],
        ][Math.floor(random() * 4)];
        const pv = notes
          .filter(note => note.t < startTime - 0.01 && startTime - note.t < beat * 0.6)
          .map(note => note.l);
        if (busy[pr[0]] < startTime && busy[pr[1]] < startTime && !pv.includes(pr[0]) && !pv.includes(pr[1])) {
          note.l = pr[0];
          notes.push({ t: startTime, l: pr[1], jump: 1 });
        }
      }
    }
  }
  notes.sort((a, b2) => a.t - b2.t || a.l - b2.l);
  notes.forEach(note => {
    note.t += 0;
    note.s = 0;
    const f = (((note.t / beat) % 1) + 1) % 1;
    note.q = note.len
      ? 'F'
      : f < 0.06 || f > 0.94
        ? 4
        : Math.abs(f - 0.5) < 0.06
          ? 8
          : Math.abs(f - 1 / 3) < 0.06 || Math.abs(f - 2 / 3) < 0.06
            ? 12
            : 16;
  });
  events.push({ t: barCount * bar, ty: 'crash' }, { t: barCount * bar, ty: 'kick' });
  for (const iv of [24, 31, 36])
    events.push({ t: barCount * bar, ty: 'pad', f: song.key - 24 + song.prog[0] + iv, d: bar * 1.5 });
  events.sort((a, b2) => a.t - b2.t);
  state.notes = notes;
  state.ev = events;
  state.ei = 0;
}
/* synth */
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function audio() {
  try {
    if (SoundState.muted) return null;
    const audio = sharedAudio();
    return audio;
  } catch (_) {
    return null;
  }
}
let NOISE = null;
function noise(audio) {
  if (NOISE && NOISE.sampleRate === audio.sampleRate) return NOISE;
  const buffer = audio.createBuffer(1, audio.sampleRate * 0.5, audio.sampleRate),
    samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return (NOISE = buffer);
}
function play(audio, out, note, startAt) {
  const gain = audio.createGain();
  gain.connect(out);
  if (note.ty === 'kick') {
    const oscillator = audio.createOscillator();
    oscillator.frequency.setValueAtTime(150, startAt);
    oscillator.frequency.exponentialRampToValueAtTime(42, startAt + 0.12);
    gain.gain.setValueAtTime(0.9, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.22);
    oscillator.connect(gain);
    oscillator.start(startAt);
    oscillator.stop(startAt + 0.25);
    return;
  }
  if (note.ty === 'snare' || note.ty === 'hat') {
    const source = audio.createBufferSource();
    source.buffer = noise(audio);
    const filter = audio.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = note.ty === 'hat' ? 7000 : 1400;
    const d = note.ty === 'hat' ? 0.04 : 0.14;
    gain.gain.setValueAtTime((note.ty === 'hat' ? 0.12 : 0.4) * (note.v || 1), startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + d);
    source.connect(filter);
    filter.connect(gain);
    source.start(startAt);
    source.stop(startAt + d + 0.02);
    return;
  }
  if (note.ty === 'crash') {
    const source = audio.createBufferSource();
    source.buffer = noise(audio);
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 4200;
    gain.gain.setValueAtTime(0.22, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + 1.4);
    source.connect(filter);
    filter.connect(gain);
    source.start(startAt);
    source.stop(startAt + 1.45);
    return;
  }
  if (note.ty === 'pad') {
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1500;
    filter.connect(gain);
    for (const dt of [-7, 7]) {
      const oscillator = audio.createOscillator();
      oscillator.type = 'triangle';
      oscillator.frequency.value = mtof(note.f);
      oscillator.detune.value = dt;
      oscillator.connect(filter);
      oscillator.start(startAt);
      oscillator.stop(startAt + note.d + 0.05);
    }
    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(0.03, startAt + 0.25);
    gain.gain.setValueAtTime(0.03, startAt + note.d - 0.3);
    gain.gain.linearRampToValueAtTime(0, startAt + note.d);
    return;
  }
  const oscillator = audio.createOscillator(),
    filter = audio.createBiquadFilter();
  oscillator.type = note.ty === 'bass' ? 'sawtooth' : 'square';
  oscillator.frequency.value = mtof(note.f);
  filter.type = 'lowpass';
  filter.frequency.value = note.ty === 'bass' ? 520 : 2600;
  const v = note.ty === 'bass' ? 0.16 : 0.07;
  gain.gain.setValueAtTime(0, startAt);
  gain.gain.linearRampToValueAtTime(v, startAt + 0.01);
  gain.gain.setValueAtTime(v * 0.8, startAt + Math.max(0.02, note.d - 0.05));
  gain.gain.linearRampToValueAtTime(0, startAt + note.d);
  oscillator.connect(filter);
  filter.connect(gain);
  oscillator.start(startAt);
  oscillator.stop(startAt + note.d + 0.02);
}
