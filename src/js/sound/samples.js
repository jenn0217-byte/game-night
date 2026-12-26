/* q63: Kenney CC0 samples behind gnFx / gnSfx (see the patch notes) */
(() => {
  const S = {
      k_tap: 'data:audio/wav;base64,@s9',
      k_ding: 'data:audio/wav;base64,@s10',
      k_tick: 'data:audio/wav;base64,@s11',
      k_tok: 'data:audio/wav;base64,@s12',
      k_clack: 'data:audio/wav;base64,@s13',
      k_thwip: 'data:audio/wav;base64,@s14',
      k_swish: 'data:audio/wav;base64,@s15',
      k_whoosh: 'data:audio/wav;base64,@s16',
      k_pop: 'data:audio/wav;base64,@s17',
      k_plip: 'data:audio/wav;base64,@s18',
      k_thunk: 'data:audio/wav;base64,@s19',
      k_clunk: 'data:audio/wav;base64,@s20',
      k_coin: 'data:audio/wav;base64,@s21',
      k_win: 'data:audio/mpeg;base64,@s22',
      k_lose: 'data:audio/mpeg;base64,@s23',
    },
    B = {};
  let started = 0;
  const dec = () => {
    const A = window.__gnAC;
    if (started || !A) return;
    started = 1;
    for (const k in S) {
      try {
        const bin = __gatob(S[k].slice(S[k].indexOf(',') + 1)),
          u = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        const ok = b => {
            B[k] = b;
          },
          p = A.decodeAudioData(u.buffer, ok, () => {});
        if (p && p.catch) p.catch(() => {});
      } catch (e) {
        report(e);
      }
    }
  };
  const play = (k, vol, rate) => {
    const A = window.__gnAC,
      b = B[k];
    if (!A || !b) return false;
    try {
      if (A.state === 'suspended') A.resume();
      const s = A.createBufferSource(),
        g = A.createGain();
      s.buffer = b;
      s.playbackRate.value = rate || 1;
      g.gain.value = vol;
      s.connect(g).connect(A.destination);
      s.start();
      return true;
    } catch (_) {
      return false;
    }
  };
  /* name -> [sample, gain]; gains bring each sample to about the loudness of the sound it replaces */
  const FX = {
    tick: ['k_tick', 0.16],
    tok: ['k_tok', 0.3],
    clack: ['k_clack', 0.38],
    thwip: ['k_thwip', 0.34],
    swish: ['k_swish', 0.3],
    whoosh: ['k_whoosh', 0.3],
    pop: ['k_pop', 0.3],
    plip: ['k_plip', 0.26],
    thunk: ['k_thunk', 0.4],
    clunk: ['k_clunk', 0.42],
    coin: ['k_coin', 0.34],
    win: ['k_win', 0.42],
  };
  const SFX = { tap: ['k_tap', 0.22], ding: ['k_ding', 0.3], win: ['k_win', 0.42], lose: ['k_lose', 0.38] };
  const muted = () => {
    try {
      return GN_SND.muted;
    } catch (_) {
      return false;
    }
  };
  const oFx = window.gnFx,
    oSfx = window.gnSfx;
  if (oFx)
    window.gnFx = gnFx = function (k, o) {
      o = o || {};
      const m = FX[k];
      if (m && B[m[0]]) {
        window.__gnSndT = performance.now();
        if (muted()) return;
        dec();
        play(m[0], m[1] * (o.vol != null ? o.vol : 1), o.pitch || 1);
        return;
      }
      if (!window.__gnAC || !started) setTimeout(dec, 0);
      return oFx.apply(this, arguments);
    };
  if (oSfx)
    window.gnSfx = gnSfx = function (k) {
      if (k === 'ding') {
        const t = performance.now();
        if (t - (window.__gnDingT || -1e9) < 300) return;
        window.__gnDingT = t;
      }
      const m = SFX[k];
      if (m && B[m[0]]) {
        window.__gnSndT = performance.now();
        try {
          navigator.vibrate &&
            navigator.vibrate(k === 'tap' ? 8 : k === 'ding' ? [12, 40, 12] : k === 'win' ? [20, 40, 20, 40, 60] : 30);
        } catch (e) {
          report(e);
        }
        if (muted()) return;
        play(m[0], m[1], 1);
        return;
      }
      const r = oSfx.apply(this, arguments);
      setTimeout(dec, 0);
      return r;
    };
  /* first touch: make sure the context exists (same call gnFx makes) and decode everything once */
  const first = () => {
    try {
      if (!window.__gnAC) window.__gnAC = new (window.AudioContext || window.webkitAudioContext)();
      if (window.__gnAC.state === 'suspended') window.__gnAC.resume();
    } catch (e) {
      report(e);
    }
    dec();
  };
  /* the same set-up while the app is idle after launch, one sample at a time (ok says whether to go on now) */
  window.__gnSndWarm = ok => {
    try {
      if (started) return;
      if (!window.__gnAC) window.__gnAC = new (window.AudioContext || window.webkitAudioContext)();
      const A = window.__gnAC;
      started = 1;
      const ks = Object.keys(S);
      const one = () => {
        if (!ks.length) return;
        if (ok && !ok()) {
          setTimeout(one, 300);
          return;
        }
        const k = ks.shift();
        try {
          const bin = __gatob(S[k].slice(S[k].indexOf(',') + 1)),
            u = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          const p = A.decodeAudioData(
            u.buffer,
            b => {
              B[k] = b;
            },
            () => {},
          );
          if (p && p.catch) p.catch(() => {});
        } catch (e) {
          report(e);
        }
        setTimeout(one, 40);
      };
      one();
    } catch (e) {
      report(e);
    }
  };
  ['pointerdown', 'touchend', 'keydown'].forEach(t =>
    document.addEventListener(t, first, { capture: true, once: true, passive: true }),
  );
  window.__gnK = { B, dec, FX, SFX };
})();
