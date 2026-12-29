/*
 * Lavi Sound Kit. ONE soft sound set for every game, on the phone app, the TV and the TV phone
 * controllers. API: SoundKit.play(name, {vol, pitch, at, ac}); SoundKit.lv[name] = haptic level for that sound
 * (light/medium/heavy/burst/win/lose) SoundKit.alias maps the old sound names (playEffect, playSound, L.sfx) onto
 * the kit. SoundKit.names lists every sound.
 */
(function () {
  if (window.SoundKit) return;
  const soundKit = (window.SoundKit = { vol: 1, muted: () => false });
  const sharedAudioContext = () => {
    try {
      return (soundKit.ac && soundKit.ac()) || sharedAudio();
    } catch (_) {
      return null;
    }
  };
  /* one master chain per audio context: gentle top cut + a soft compressor so nothing ever gets sharp or loud */
  const bus = audio => {
    if (audio.soundKitOut) return audio.soundKitOut;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 5200;
    filter.Q.value = 0.5;
    const dynamicsCompressor = audio.createDynamicsCompressor();
    dynamicsCompressor.threshold.value = -16;
    dynamicsCompressor.knee.value = 12;
    dynamicsCompressor.ratio.value = 4;
    dynamicsCompressor.attack.value = 0.004;
    dynamicsCompressor.release.value = 0.18;
    const gain = audio.createGain();
    gain.gain.value = 0.9;
    filter.connect(dynamicsCompressor).connect(gain).connect(audio.destination);
    return (audio.soundKitOut = filter);
  };
  /* building blocks */
  const tone = (audio, out, t, f, f2, d, v, type, atk) => {
    const oscillator = audio.createOscillator(),
      gain = audio.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(f, t);
    if (f2 && f2 !== f) oscillator.frequency.exponentialRampToValueAtTime(f2, t + d * 0.7);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(v, t + (atk || 0.006));
    gain.gain.exponentialRampToValueAtTime(0.0008, t + d);
    oscillator.connect(gain).connect(out);
    oscillator.start(t);
    oscillator.stop(t + d + 0.03);
  };
  const air = (audio, out, t, d, f, v, f2) => {
    /* soft breath of air: lowpassed noise, slow rise and fall (never a hiss) */
    const n = Math.floor(audio.sampleRate * d),
      soundKitNoises = audio.soundKitNoises || (audio.soundKitNoises = {});
    const soundKitNoise =
      soundKitNoises[n] ||
      (soundKitNoises[n] = (() => {
        const buffer = audio.createBuffer(1, n, audio.sampleRate),
          samples = buffer.getChannelData(0);
        let l = 0;
        for (let i = 0; i < n; i++) {
          l = l * 0.86 + (Math.random() * 2 - 1) * 0.14;
          samples[i] = l * 3;
        }
        return buffer;
      })());
    const source = audio.createBufferSource();
    source.buffer = soundKitNoise;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(f, t);
    if (f2) filter.frequency.exponentialRampToValueAtTime(f2, t + d);
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(v, t + d * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + d);
    source.connect(filter).connect(gain).connect(out);
    source.start(t);
    source.stop(t + d + 0.02);
  };
  const bubble = (A, o, t, p, big, v) =>
    tone(A, o, t, 520 * p, (big ? 880 : 760) * p, big ? 0.11 : 0.075, (v || 1) * 0.55);
  const wood = (A, o, t, p, big, v) => {
    const d = big ? 0.12 : 0.075;
    tone(A, o, t, 330 * p, 250 * p, d, (v || 1) * 0.8, 'sine', 0.003);
    tone(A, o, t, 660 * p, 520 * p, d * 0.8, (v || 1) * 0.2, 'sine', 0.003);
  };
  const glass = (A, o, t, p, v, d) => {
    d = d || 0.3;
    tone(A, o, t, 1318 * p, 0, d, (v || 1) * 0.32, 'sine', 0.003);
    tone(A, o, t, 1976 * p, 0, d * 0.6, (v || 1) * 0.1, 'sine', 0.003);
  };
  const thump = (A, o, t, p, v) => {
    tone(A, o, t, 150 * p, 55 * p, 0.3, (v || 1) * 0.95, 'sine', 0.005);
    tone(A, o, t, 900 * p, 420 * p, 0.05, (v || 1) * 0.22, 'triangle', 0.002);
  };
  /* a warm chord held under the big moments */
  const pad = (A, o, t, fs, d, v) =>
    fs.forEach((f, i) => {
      tone(A, o, t, f, 0, d, v, 'sine', 0.05);
      tone(A, o, t, f * 1.004, 0, d, v * 0.6, 'triangle', 0.07);
    });
  const notes = (A, o, t, fs, gap, d, v, type) =>
    fs.forEach((f, i) => tone(A, o, t + i * gap, f, 0, d, v, type || 'triangle', 0.008));
  /* the sounds. Each: (A, out, t, pitch) */
  const sounds = {
    tap: (A, o, t, p) => bubble(A, o, t, p, 0, 0.55),
    select: (A, o, t, p) => bubble(A, o, t, p * 1.12, 1, 0.6),
    tick: (A, o, t, p) => tone(A, o, t, 1500 * p, 1300 * p, 0.035, 0.12, 'sine', 0.002),
    clock: (A, o, t, p) => {
      wood(A, o, t, 1.5 * p, 0, 0.45);
      wood(A, o, t + 0.5, 1.3 * p, 0, 0.38);
    },
    beep: (A, o, t, p) => tone(A, o, t, 740 * p, 0, 0.08, 0.22, 'sine'),
    start: (A, o, t, p) => {
      [0, 0.035, 0.07].forEach((d, i) =>
        tone(A, o, t + d, [1318, 1976, 2637][i] * p, 0, 0.26, [0.3, 0.12, 0.06][i], 'sine', 0.003),
      );
    },
    join: (A, o, t, p) => {
      bubble(A, o, t, p, 1, 0.7);
      bubble(A, o, t + 0.1, p * 1.33, 1, 0.6);
    },
    turn: (A, o, t, p) => {
      glass(A, o, t, p * 0.9, 0.7, 0.2);
      glass(A, o, t + 0.11, p * 1.2, 0.7, 0.3);
    },
    pop: (A, o, t, p) => bubble(A, o, t, p * 0.9, 1, 0.9),
    drop: (A, o, t, p) => bubble(A, o, t, p * 1.35, 0, 0.7),
    note: (A, o, t, p) => tone(A, o, t, 440 * p, 0, 0.2, 0.3, 'triangle', 0.008),
    /* throwing and moving */
    throw: (A, o, t, p) => {
      air(A, o, t, 0.32, 500 * p, 0.28, 1300 * p);
      tone(A, o, t, 260 * p, 420 * p, 0.22, 0.08, 'sine', 0.04);
    },
    flick: (A, o, t, p) => {
      air(A, o, t, 0.14, 1400 * p, 0.22, 2400 * p);
      tone(A, o, t, 900 * p, 1500 * p, 0.07, 0.05);
    },
    swish: (A, o, t, p) => {
      air(A, o, t, 0.24, 1600 * p, 0.16, 900 * p);
      glass(A, o, t + 0.08, p, 0.35, 0.18);
    },
    roll: (A, o, t, p) => {
      for (let i = 0; i < 5; i++) wood(A, o, t + i * 0.07, (0.55 + i * 0.02) * p, 0, 0.22 - i * 0.03);
    },
    /* hits */
    tok: (A, o, t, p) => wood(A, o, t, 1.6 * p, 0, 0.6),
    clack: (A, o, t, p) => {
      wood(A, o, t, 2 * p, 0, 0.7);
      wood(A, o, t + 0.012, 2.6 * p, 0, 0.3);
    },
    hit: (A, o, t, p) => {
      wood(A, o, t, 0.9 * p, 1, 0.95);
      tone(A, o, t, 150 * p, 82 * p, 0.13, 0.38, 'sine', 0.004);
      bubble(A, o, t + 0.01, 0.8 * p, 0, 0.2);
    },
    thud: (A, o, t, p) => {
      wood(A, o, t, 0.55 * p, 1, 1);
      tone(A, o, t, 120 * p, 70 * p, 0.14, 0.5, 'sine', 0.004);
    },
    bighit: (A, o, t, p) => {
      thump(A, o, t, p, 1);
      wood(A, o, t + 0.02, 0.7 * p, 1, 0.5);
      tone(A, o, t + 0.01, 92 * p, 44 * p, 0.42, 0.42, 'sine', 0.006);
      air(A, o, t, 0.16, 620 * p, 0.14, 300 * p);
    },
    rim: (A, o, t, p) => {
      wood(A, o, t, 1.2 * p, 0, 0.6);
      glass(A, o, t + 0.01, 0.62 * p, 0.4, 0.35);
    },
    bounce: (A, o, t, p) => {
      tone(A, o, t, 200 * p, 560 * p, 0.16, 0.3);
      tone(A, o, t + 0.15, 560 * p, 260 * p, 0.2, 0.2);
    },
    plop: (A, o, t, p) => {
      bubble(A, o, t, 0.62 * p, 1, 0.9);
      wood(A, o, t + 0.02, 0.8 * p, 0, 0.3);
    },
    /* good and bad moments */
    ding: (A, o, t, p) => {
      glass(A, o, t, 0.75 * p, 0.9, 0.22);
      glass(A, o, t + 0.11, p, 0.9, 0.34);
    },
    coin: (A, o, t, p) => {
      glass(A, o, t, 1.19 * p, 0.8, 0.12);
      glass(A, o, t + 0.075, 1.6 * p, 0.8, 0.3);
    },
    score: (A, o, t, p) => {
      wood(A, o, t, 0.62 * p, 1, 0.5);
      [1, 1.26, 1.5].forEach((m, i) => glass(A, o, t + 0.05 + i * 0.07, m * p, 0.85, 0.36));
      pad(
        A,
        o,
        t + 0.06,
        [523, 659].map(f => f * p),
        0.5,
        0.05,
      );
    },
    right: (A, o, t, p) => {
      notes(
        A,
        o,
        t,
        [660, 880, 1320].map(f => f * p),
        0.1,
        0.24,
        0.15,
      );
      glass(A, o, t + 0.2, 1.0 * p, 0.26, 0.45);
      pad(
        A,
        o,
        t + 0.16,
        [440, 554, 659].map(f => f * p),
        0.5,
        0.03,
      );
    },
    strike: (A, o, t, p) => {
      thump(A, o, t, p * 1.1, 0.65);
      [1, 1.26, 1.5, 2, 2.52].forEach((m, i) => glass(A, o, t + 0.07 + i * 0.075, m * p, 0.8, 0.45));
      pad(
        A,
        o,
        t + 0.1,
        [262, 523, 659, 784].map(f => f * p),
        0.95,
        0.06,
      );
    },
    miss: (A, o, t, p) => bubble(A, o, t, 0.7 * p, 1, 0.45),
    wrong: (A, o, t, p) => {
      tone(A, o, t, 392 * p, 330 * p, 0.2, 0.22);
      tone(A, o, t + 0.16, 330 * p, 262 * p, 0.3, 0.2);
    },
    buzz: (A, o, t, p) => {
      // soft uh-oh
      tone(A, o, t, 349 * p, 330 * p, 0.22, 0.26, 'sine', 0.02);
      tone(A, o, t + 0.2, 294 * p, 262 * p, 0.36, 0.26, 'sine', 0.02);
    },
    reveal: (A, o, t, p) => {
      tone(A, o, t, 330 * p, 660 * p, 0.45, 0.2);
      glass(A, o, t + 0.3, p, 0.5, 0.3);
    },
    drum: (A, o, t, p) => {
      for (let i = 0; i < 16; i++) wood(A, o, t + i * 0.06, (0.5 + (i % 2) * 0.05) * p, 0, 0.12 + i * 0.02);
    },
    jingle: (A, o, t, p) => [1, 1.12, 1.33, 1.5].forEach((m, i) => glass(A, o, t + i * 0.07, 1.2 * m * p, 0.55, 0.3)),
    win: (A, o, t, p) => {
      [
        [392, 0],
        [523, 0.13],
        [659, 0.26],
        [784, 0.39],
        [659, 0.58],
        [1047, 0.7],
      ].forEach(([f, d], i) => tone(A, o, t + d, f * p, 0, i === 5 ? 0.95 : 0.22, 0.19, 'triangle', 0.008));
      [
        [131, 0],
        [196, 0.39],
        [131, 0.7],
      ].forEach(([f, d]) => tone(A, o, t + d, f * p, 0, 0.38, 0.2, 'sine', 0.01));
      pad(
        A,
        o,
        t + 0.7,
        [523, 659, 784].map(f => f * p),
        1.2,
        0.07,
      );
      [1, 1.26, 1.5, 2].forEach((m, i) => glass(A, o, t + 0.76 + i * 0.08, 1.19 * m * p, 0.42, 0.5));
    },
    lose: (A, o, t, p) =>
      notes(
        A,
        o,
        t,
        [440, 392, 330].map(f => f * p),
        0.2,
        0.4,
        0.16,
        'sine',
      ),
    tie: (A, o, t, p) => {
      notes(
        A,
        o,
        t,
        [523, 659].map(f => f * p),
        0.14,
        0.3,
        0.18,
      );
      notes(
        A,
        o,
        t + 0.3,
        [659, 523].map(f => f * p),
        0.14,
        0.35,
        0.16,
      );
    },
    meow: (A, o, t, p) => {
      tone(A, o, t, 620 * p, 820 * p, 0.18, 0.14, 'triangle', 0.03);
      tone(A, o, t + 0.16, 820 * p, 480 * p, 0.3, 0.12, 'triangle', 0.02);
    },
    spooky: (A, o, t, p) => {
      tone(A, o, t, 220 * p, 110 * p, 1.4, 0.22, 'sine', 0.2);
      tone(A, o, t + 0.1, 330 * p, 160 * p, 1.2, 0.1, 'triangle', 0.2);
    },
    scream: (A, o, t, p) => {
      tone(A, o, t, 700 * p, 1300 * p, 0.35, 0.2, 'triangle', 0.02);
      tone(A, o, t + 0.3, 1300 * p, 900 * p, 0.25, 0.12, 'triangle', 0.01);
    },
  };
  /* haptic level for each sound (levels) */
  soundKit.lv = {
    tap: 'light',
    select: 'light',
    tick: 'light',
    clock: 'light',
    beep: 'light',
    note: 'light',
    drop: 'light',
    miss: 'light',
    flick: 'light',
    start: 'medium',
    join: 'medium',
    turn: 'medium',
    pop: 'medium',
    throw: 'medium',
    swish: 'medium',
    roll: 'light',
    tok: 'light',
    clack: 'medium',
    hit: 'medium',
    thud: 'medium',
    rim: 'medium',
    bounce: 'medium',
    plop: 'medium',
    ding: 'medium',
    coin: 'medium',
    wrong: 'medium',
    reveal: 'medium',
    jingle: 'medium',
    tie: 'medium',
    meow: 'light',
    bighit: 'heavy',
    buzz: 'heavy',
    spooky: 'heavy',
    scream: 'heavy',
    score: 'burst',
    right: 'burst',
    strike: 'burst',
    win: 'win',
    lose: 'lose',
    drum: 'light',
  };
  /* old names -> kit (phone playEffect/playSound, TV L.sfx, own game synths) */
  soundKit.alias = {
    whoosh: 'throw',
    thwip: 'flick',
    splash: 'plop',
    thup: 'thud',
    thunk: 'thud',
    clunk: 'thud',
    clank: 'rim',
    plip: 'drop',
    crunch: 'bighit',
    ratchet: 'tick',
    boing: 'bounce',
    chime: 'score',
    catch: 'hit',
    hike: 'tap',
    td: 'strike',
    no: 'miss',
    tackle: 'bighit',
    goal: 'score',
    save: 'thud',
    bar: 'rim',
    make: 'score',
  };

  soundKit.names = Object.keys(sounds);
  soundKit.has = k => !!(sounds[k] || sounds[soundKit.alias[k]]);
  soundKit.name = k => (sounds[k] ? k : soundKit.alias[k] || null);
  /* scores in a row climb a gentle scale; knocks are never exactly the same twice */
  const RUN = { coin: 1, ding: 1, score: 1 },
    STEP = [1, 1.122, 1.26, 1.335, 1.498],
    VARY = { hit: 1, tok: 1, clack: 1, thud: 1, bighit: 1, drop: 1, throw: 1, flick: 1, plop: 1, bounce: 1 };
  let runLength = 0,
    runTime = 0;
  const shape = (n, p, now) => {
    if (RUN[n]) {
      runLength = now - runTime < 2200 ? Math.min(4, runLength + 1) : 0;
      runTime = now;
      return p * STEP[runLength];
    }
    return VARY[n] ? p * (0.965 + Math.random() * 0.07) : p;
  };
  /* a sound that keeps coming back (hits in a long match, the bumps of eight sleds) steps back: half as loud at most */
  const OFTEN = 5, // times within about SOON
    SOON = 6000, // ms
    heard = {};
  const stepBack = (name, now) => {
    const last = heard[name] || { count: 0, at: now };
    const count = last.count * Math.exp((last.at - now) / SOON) + 1;
    heard[name] = { count, at: now };
    return Math.max(0.5, 1 - Math.max(0, count - OFTEN) * 0.07);
  };
  let lastKey = '',
    lastT = 0;
  soundKit.play = function (k, options) {
    options = options || {};
    const n = soundKit.name(k);
    if (!n) return false;
    try {
      if (soundKit.muted()) return false;
    } catch (error) {
      report(error);
    }
    const audio = options.ac || sharedAudioContext();
    if (!audio) return false;
    if (audio.state !== 'running') attempt(() => audio.resume());
    const now = performance.now();
    if (n === lastKey && now - lastT < 45) return false;
    lastKey = n;
    lastT = now; // same sound twice in one frame stacks into a harsh click
    try {
      const out = audio.createGain();
      out.gain.value = Math.max(
        0,
        Math.min(1.6, (options.vol != null ? options.vol : 1) * soundKit.vol * stepBack(n, now)),
      );
      out.connect(bus(audio));
      sounds[n](
        audio,
        out,
        audio.currentTime + 0.004 + (options.at || 0),
        Math.max(0.4, Math.min(2.5, options.pitch ? options.pitch : shape(n, 1, now))),
      );
    } catch (_) {
      return false;
    }
    return true;
  };
})();

/* the phone app's own audio and mute switch */
SoundKit.ac = sharedAudio;
SoundKit.muted = () => SoundState.muted;
