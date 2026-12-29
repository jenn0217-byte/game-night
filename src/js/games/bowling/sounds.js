/* Bowling: its sounds */
/* bowling sounds. Rolling rumble (filtered noise), release thud, a clatter per pin as it falls. */
const playBowlingSound = {
  ac() {
    if (SoundState.muted) return null;
    const audio = sharedAudio();
    return audio;
  },
  roll(TR, sp) {
    const audio = this.ac();
    playEffect('thunk', { pitch: 0.45, vol: 0.8 });
    hitFeel('light');
    if (!audio) return;
    const t = audio.currentTime,
      len = TR + 0.15,
      n = Math.floor(audio.sampleRate * len),
      buffer = audio.createBuffer(1, n, audio.sampleRate),
      samples = buffer.getChannelData(0);
    let l = 0;
    for (let i = 0; i < n; i++) {
      l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      samples[i] = l * 3.2;
    }
    const src = audio.createBufferSource();
    src.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 160 + Math.min(1, (sp || 150) / 230) * 90;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.9, t + 0.12);
    gain.gain.linearRampToValueAtTime(0.35, t + TR * 0.8);
    gain.gain.linearRampToValueAtTime(0, t + len);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    src.start(t);
    src.stop(t + len);
  },
  crash(count) {
    const audio = this.ac();
    if (!audio) return;
    const t = audio.currentTime,
      n = Math.floor(audio.sampleRate * 0.5),
      buffer = audio.createBuffer(1, n, audio.sampleRate),
      samples = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) samples[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const src = audio.createBufferSource();
    src.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.7;
    const gain = audio.createGain();
    gain.gain.value = Math.min(1, 0.35 + count * 0.07);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    src.start(t);
  },
  tick(pl, startTime, t1) {
    if (!pl.snd) pl.snd = { hit: false, pins: {} };
    const state = pl.snd;
    if (!state.hit && t1 >= pl.TR && startTime < pl.TR + 0.5) {
      state.hit = true;
      const count = Object.keys(pl.falls || {}).length;
      if (count) {
        this.crash(count);
        playEffect('clank', { pitch: 0.7, vol: 0.5 });
      }
    }
    for (const i in pl.falls || {}) {
      const fall = pl.falls[i];
      if (!state.pins[i] && t1 >= fall.t0) {
        state.pins[i] = 1;
        playEffect(Math.random() < 0.5 ? 'clack' : 'tok', { pitch: 0.8 + Math.random() * 0.6, vol: 0.45 });
      }
    }
  },
};
