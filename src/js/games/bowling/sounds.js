/* Bowling: its sounds */
/* bowling sounds. Rolling rumble (filtered noise), release thud, a clatter per pin as it falls. */
const bwSnd = {
  ac() {
    if (SoundState.muted) return null;
    const A = sharedAudio();
    return A;
  },
  roll(TR, sp) {
    const A = this.ac();
    playEffect('thunk', { pitch: 0.45, vol: 0.8 });
    hitFeel('light');
    if (!A) return;
    const t = A.currentTime,
      len = TR + 0.15,
      n = Math.floor(A.sampleRate * len),
      b = A.createBuffer(1, n, A.sampleRate),
      d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < n; i++) {
      l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = l * 3.2;
    }
    const src = A.createBufferSource();
    src.buffer = b;
    const f = A.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 160 + Math.min(1, (sp || 150) / 230) * 90;
    const g = A.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.9, t + 0.12);
    g.gain.linearRampToValueAtTime(0.35, t + TR * 0.8);
    g.gain.linearRampToValueAtTime(0, t + len);
    src.connect(f);
    f.connect(g);
    g.connect(A.destination);
    src.start(t);
    src.stop(t + len);
  },
  crash(k) {
    const A = this.ac();
    if (!A) return;
    const t = A.currentTime,
      n = Math.floor(A.sampleRate * 0.5),
      b = A.createBuffer(1, n, A.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const src = A.createBufferSource();
    src.buffer = b;
    const f = A.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1800;
    f.Q.value = 0.7;
    const g = A.createGain();
    g.gain.value = Math.min(1, 0.35 + k * 0.07);
    src.connect(f);
    f.connect(g);
    g.connect(A.destination);
    src.start(t);
  },
  tick(pl, t0, t1) {
    if (!pl.snd) pl.snd = { hit: false, pins: {} };
    const S = pl.snd;
    if (!S.hit && t1 >= pl.TR && t0 < pl.TR + 0.5) {
      S.hit = true;
      const k = Object.keys(pl.falls || {}).length;
      if (k) {
        this.crash(k);
        playEffect('clank', { pitch: 0.7, vol: 0.5 });
      }
    }
    for (const i in pl.falls || {}) {
      const fl = pl.falls[i];
      if (!S.pins[i] && t1 >= fl.t0) {
        S.pins[i] = 1;
        playEffect(Math.random() < 0.5 ? 'clack' : 'tok', { pitch: 0.8 + Math.random() * 0.6, vol: 0.45 });
      }
    }
  },
};
