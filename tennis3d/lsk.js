/* lsk-p1 Lavi Sound Kit (Dec 6). ONE soft sound set for every game, on the phone app, the TV and the TV phone controllers.
   Built on the voices Jen picked Nov 28 (bubble, wood knock, glass chime): only sine/triangle tones, a soft lowpass on
   everything, and no water, splash, spin, ratchet, square or sawtooth sounds.
   API: LSK.play(name, {vol, pitch, at, ac}) ; LSK.lv[name] = haptic level for that sound (light/medium/heavy/burst/win/lose)
        LSK.alias maps the old sound names (gnFx, gnSfx, L.sfx) onto the kit. LSK.names lists every sound. */
(function () {
  if (window.LSK) return;
  const K = window.LSK = { vol: 1, muted: () => false };
  const getAC = () => { try { return (K.ac && K.ac()) || window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)()) } catch (_) { return null } };
  /* one master chain per audio context: gentle top cut + a soft compressor so nothing ever gets sharp or loud */
  const bus = A => {
    if (A.__lsk) return A.__lsk;
    const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = .5;
    const cp = A.createDynamicsCompressor(); cp.threshold.value = -16; cp.knee.value = 12; cp.ratio.value = 4; cp.attack.value = .004; cp.release.value = .18;
    const g = A.createGain(); g.gain.value = .9;
    lp.connect(cp).connect(g).connect(A.destination); return (A.__lsk = lp);
  };
  /* building blocks */
  const tone = (A, out, t, f, f2, d, v, type, atk) => {
    const o = A.createOscillator(), g = A.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2 && f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + d * .7);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (atk || .006)); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    o.connect(g).connect(out); o.start(t); o.stop(t + d + .03);
  };
  const air = (A, out, t, d, f, v, f2) => { /* soft breath of air: lowpassed noise, slow rise and fall (never a hiss) */
    const n = Math.floor(A.sampleRate * d), C = A.__lskN || (A.__lskN = {});
    const b = C[n] || (C[n] = (() => { const b = A.createBuffer(1, n, A.sampleRate), c = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * .86 + (Math.random() * 2 - 1) * .14; c[i] = l * 3 } return b })());
    const s = A.createBufferSource(); s.buffer = b; const fl = A.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = .9;
    fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    s.connect(fl).connect(g).connect(out); s.start(t); s.stop(t + d + .02);
  };
  const bubble = (A, o, t, p, big, v) => tone(A, o, t, 520 * p, (big ? 880 : 760) * p, big ? .11 : .075, (v || 1) * .55);
  const wood = (A, o, t, p, big, v) => { const d = big ? .12 : .075; tone(A, o, t, 330 * p, 250 * p, d, (v || 1) * .8, 'sine', .003); tone(A, o, t, 660 * p, 520 * p, d * .8, (v || 1) * .2, 'sine', .003) };
  const glass = (A, o, t, p, v, d) => { d = d || .3; tone(A, o, t, 1318 * p, 0, d, (v || 1) * .32, 'sine', .003); tone(A, o, t, 1976 * p, 0, d * .6, (v || 1) * .1, 'sine', .003) };
  const thump = (A, o, t, p, v) => { tone(A, o, t, 150 * p, 55 * p, .3, (v || 1) * .95, 'sine', .005); tone(A, o, t, 900 * p, 420 * p, .05, (v || 1) * .22, 'triangle', .002) };
  /* mus22-p1 a warm chord held under the big moments */
  const pad = (A, o, t, fs, d, v) => fs.forEach((f, i) => { tone(A, o, t, f, 0, d, v, 'sine', .05); tone(A, o, t, f * 1.004, 0, d, v * .6, 'triangle', .07) });
  const notes = (A, o, t, fs, gap, d, v, type) => fs.forEach((f, i) => tone(A, o, t + i * gap, f, 0, d, v, type || 'triangle', .008));
  /* the sounds. Each: (A, out, t, pitch) */
  const S = {
    tap: (A, o, t, p) => bubble(A, o, t, p, 0, .55),
    select: (A, o, t, p) => bubble(A, o, t, p * 1.12, 1, .6),
    tick: (A, o, t, p) => tone(A, o, t, 1500 * p, 1300 * p, .035, .12, 'sine', .002),
    clock: (A, o, t, p) => { wood(A, o, t, 1.5 * p, 0, .45); wood(A, o, t + .5, 1.3 * p, 0, .38) },
    beep: (A, o, t, p) => tone(A, o, t, 740 * p, 0, .08, .22, 'sine'),
    start: (A, o, t, p) => { [0, .035, .07].forEach((d, i) => tone(A, o, t + d, [1318, 1976, 2637][i] * p, 0, .26, [.3, .12, .06][i], 'sine', .003)) },
    join: (A, o, t, p) => { bubble(A, o, t, p, 1, .7); bubble(A, o, t + .1, p * 1.33, 1, .6) },
    turn: (A, o, t, p) => { glass(A, o, t, p * .9, .7, .2); glass(A, o, t + .11, p * 1.2, .7, .3) },
    pop: (A, o, t, p) => bubble(A, o, t, p * .9, 1, .9),
    drop: (A, o, t, p) => bubble(A, o, t, p * 1.35, 0, .7),
    note: (A, o, t, p) => tone(A, o, t, 440 * p, 0, .2, .3, 'triangle', .008),
    /* throwing and moving */
    throw: (A, o, t, p) => { air(A, o, t, .32, 500 * p, .28, 1300 * p); tone(A, o, t, 260 * p, 420 * p, .22, .08, 'sine', .04) },
    flick: (A, o, t, p) => { air(A, o, t, .14, 1400 * p, .22, 2400 * p); tone(A, o, t, 900 * p, 1500 * p, .07, .05) },
    swish: (A, o, t, p) => { air(A, o, t, .24, 1600 * p, .16, 900 * p); glass(A, o, t + .08, p, .35, .18) },
    roll: (A, o, t, p) => { for (let i = 0; i < 5; i++) wood(A, o, t + i * .07, (.55 + i * .02) * p, 0, .22 - i * .03) },
    /* hits */
    tok: (A, o, t, p) => wood(A, o, t, 1.6 * p, 0, .6),
    clack: (A, o, t, p) => { wood(A, o, t, 2 * p, 0, .7); wood(A, o, t + .012, 2.6 * p, 0, .3) },
    hit: (A, o, t, p) => { wood(A, o, t, .9 * p, 1, .95); tone(A, o, t, 150 * p, 82 * p, .13, .38, 'sine', .004); bubble(A, o, t + .01, .8 * p, 0, .2) },
    thud: (A, o, t, p) => { wood(A, o, t, .55 * p, 1, 1); tone(A, o, t, 120 * p, 70 * p, .14, .5, 'sine', .004) },
    bighit: (A, o, t, p) => { thump(A, o, t, p, 1); wood(A, o, t + .02, .7 * p, 1, .5); tone(A, o, t + .01, 92 * p, 44 * p, .42, .42, 'sine', .006); air(A, o, t, .16, 620 * p, .14, 300 * p) },
    rim: (A, o, t, p) => { wood(A, o, t, 1.2 * p, 0, .6); glass(A, o, t + .01, .62 * p, .4, .35) },
    bounce: (A, o, t, p) => { tone(A, o, t, 200 * p, 560 * p, .16, .3); tone(A, o, t + .15, 560 * p, 260 * p, .2, .2) },
    plop: (A, o, t, p) => { bubble(A, o, t, .62 * p, 1, .9); wood(A, o, t + .02, .8 * p, 0, .3) },
    /* good and bad moments */
    ding: (A, o, t, p) => { glass(A, o, t, .75 * p, .9, .22); glass(A, o, t + .11, p, .9, .34) },
    coin: (A, o, t, p) => { glass(A, o, t, 1.19 * p, .8, .12); glass(A, o, t + .075, 1.6 * p, .8, .3) },
    score: (A, o, t, p) => { wood(A, o, t, .62 * p, 1, .5); [1, 1.26, 1.5].forEach((m, i) => glass(A, o, t + .05 + i * .07, m * p, .85, .36)); pad(A, o, t + .06, [523, 659].map(f => f * p), .5, .05) },
    right: (A, o, t, p) => { notes(A, o, t, [660, 880, 1320].map(f => f * p), .1, .24, .15); glass(A, o, t + .2, 1.0 * p, .26, .45); pad(A, o, t + .16, [440, 554, 659].map(f => f * p), .5, .03) },
    strike: (A, o, t, p) => { thump(A, o, t, p * 1.1, .65); [1, 1.26, 1.5, 2, 2.52].forEach((m, i) => glass(A, o, t + .07 + i * .075, m * p, .8, .45)); pad(A, o, t + .1, [262, 523, 659, 784].map(f => f * p), .95, .06) },
    miss: (A, o, t, p) => bubble(A, o, t, .7 * p, 1, .45),
    wrong: (A, o, t, p) => { tone(A, o, t, 392 * p, 330 * p, .2, .22); tone(A, o, t + .16, 330 * p, 262 * p, .3, .2) },
    buzz: (A, o, t, p) => { const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; lp.connect(o); tone(A, lp, t, 150 * p, 120 * p, .4, .45, 'triangle', .01); tone(A, lp, t, 153 * p, 122 * p, .4, .3, 'triangle', .01) },
    reveal: (A, o, t, p) => { tone(A, o, t, 330 * p, 660 * p, .45, .2); glass(A, o, t + .3, p, .5, .3) },
    drum: (A, o, t, p) => { for (let i = 0; i < 16; i++) wood(A, o, t + i * .06, (.5 + (i % 2) * .05) * p, 0, .12 + i * .02) },
    jingle: (A, o, t, p) => [1, 1.12, 1.33, 1.5].forEach((m, i) => glass(A, o, t + i * .07, 1.2 * m * p, .55, .3)),
    win: (A, o, t, p) => { [[392, 0], [523, .13], [659, .26], [784, .39], [659, .58], [1047, .7]].forEach(([f, d], i) => tone(A, o, t + d, f * p, 0, i === 5 ? .95 : .22, .19, 'triangle', .008)); [[131, 0], [196, .39], [131, .7]].forEach(([f, d]) => tone(A, o, t + d, f * p, 0, .38, .2, 'sine', .01)); pad(A, o, t + .7, [523, 659, 784].map(f => f * p), 1.2, .07); [1, 1.26, 1.5, 2].forEach((m, i) => glass(A, o, t + .76 + i * .08, 1.19 * m * p, .42, .5)) },
    lose: (A, o, t, p) => notes(A, o, t, [440, 392, 330].map(f => f * p), .2, .4, .16, 'sine'),
    tie: (A, o, t, p) => { notes(A, o, t, [523, 659].map(f => f * p), .14, .3, .18); notes(A, o, t + .3, [659, 523].map(f => f * p), .14, .35, .16) },
    meow: (A, o, t, p) => { tone(A, o, t, 620 * p, 820 * p, .18, .14, 'triangle', .03); tone(A, o, t + .16, 820 * p, 480 * p, .3, .12, 'triangle', .02) },
    spooky: (A, o, t, p) => { tone(A, o, t, 220 * p, 110 * p, 1.4, .22, 'sine', .2); tone(A, o, t + .1, 330 * p, 160 * p, 1.2, .1, 'triangle', .2) },
    scream: (A, o, t, p) => { tone(A, o, t, 700 * p, 1300 * p, .35, .2, 'triangle', .02); tone(A, o, t + .3, 1300 * p, 900 * p, .25, .12, 'triangle', .01) },
  };
  /* haptic level for each sound (GN_HAP levels) */
  K.lv = { tap: 'light', select: 'light', tick: 'light', clock: 'light', beep: 'light', note: 'light', drop: 'light', miss: 'light', flick: 'light',
    start: 'medium', join: 'medium', turn: 'medium', pop: 'medium', throw: 'medium', swish: 'medium', roll: 'light', tok: 'light', clack: 'medium', hit: 'medium', thud: 'medium',
    rim: 'medium', bounce: 'medium', plop: 'medium', ding: 'medium', coin: 'medium', wrong: 'medium', reveal: 'medium', jingle: 'medium', tie: 'medium', meow: 'light',
    bighit: 'heavy', buzz: 'heavy', spooky: 'heavy', scream: 'heavy', score: 'burst', right: 'burst', strike: 'burst', win: 'win', lose: 'lose', drum: 'light' };
  /* old names -> kit (phone gnFx/gnSfx, TV L.sfx, own game synths) */
  K.alias = { whoosh: 'throw', thwip: 'flick', splash: 'plop', thup: 'thud', thunk: 'thud', clunk: 'thud', clank: 'rim', plip: 'drop', crunch: 'bighit',
    ratchet: 'tick', boing: 'bounce', chime: 'score', catch: 'hit', hike: 'tap', td: 'strike', no: 'miss', tackle: 'bighit', goal: 'score', save: 'thud', bar: 'rim', make: 'score' };
  K.LOUD = { tap: .8, tick: .7, start: 1, throw: .9, win: 1, lose: .9 };
  K.names = Object.keys(S);
  K.has = k => !!(S[k] || S[K.alias[k]]);
  K.name = k => S[k] ? k : K.alias[k] || null;
  /* mus22-p1 scores in a row climb a gentle scale; knocks are never exactly the same twice */
  const RUN = { coin: 1, ding: 1, score: 1 }, STEP = [1, 1.122, 1.26, 1.335, 1.498], VARY = { hit: 1, tok: 1, clack: 1, thud: 1, bighit: 1, drop: 1, throw: 1, flick: 1, plop: 1, bounce: 1 }; let runN = 0, runT = 0;
  const shape = (n, p, now) => { if (RUN[n]) { runN = now - runT < 2200 ? Math.min(4, runN + 1) : 0; runT = now; return p * STEP[runN] } return VARY[n] ? p * (.965 + Math.random() * .07) : p };
  let lastK = '', lastT = 0;
  K.play = function (k, o) {
    o = o || {}; const n = K.name(k); if (!n) return false;
    try { if (K.muted()) return false } catch (_) { }
    const A = o.ac || getAC(); if (!A) return false; if (A.state === 'suspended') try { A.resume() } catch (_) { }
    const now = performance.now(); if (n === lastK && now - lastT < 45) return false; lastK = n; lastT = now; /* same sound twice in one frame stacks into a harsh click */
    try {
      const out = A.createGain(); out.gain.value = Math.max(0, Math.min(1.6, (o.vol != null ? o.vol : 1) * K.vol)); out.connect(bus(A));
      S[n](A, out, A.currentTime + .004 + (o.at || 0), Math.max(.4, Math.min(2.5, o.pitch ? o.pitch : shape(n, 1, now))));
    } catch (_) { return false }
    return true;
  };
})();
