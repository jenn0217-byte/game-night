/*
 * (menu-sounds-nov28): softer menu taps. Out of a game (home, Settings, game lists, start sheets),
 * the click samples (tick/tap/pop) are replaced by one soft synthesized tap. In-game sounds are
 * untouched. Also: Candy Land Draw makes no click and the pawn hops make no notes; spinner
 * ratchet/whirr sounds are gone from every game (Clue envelope kept). Sorry: all its sounds play
 * bubble / wood / chime voices. Snake: apple and crash play bubble / wood voices. Skee-Ball: roll,
 * hump, drop and gutter play wood / bubble voices (end-of-round sounds kept). Sea Battle
 * miss/hit/sunk play clean synth voices instead of the splash and explosion samples.
 */
(() => {
  const V = {
    /* soft water-drop blip: sine sliding up, rounded */
    bubble(A, out, t, p, big) {
      const o = A.createOscillator(),
        g = A.createGain(),
        f = A.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 2400;
      const f0 = 520 * p,
        f1 = (big ? 880 : 760) * p,
        d = big ? 0.11 : 0.075;
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.6);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.55, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(f).connect(g).connect(out);
      o.start(t);
      o.stop(t + d + 0.02);
    },
    /* muted wooden knock: low sine thump + a quiet overtone, everything above 1.6 kHz rolled off */
    wood(A, out, t, p, big) {
      const f = A.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1600;
      f.connect(out);
      const d = big ? 0.1 : 0.07;
      [
        [330, 250, 0.7],
        [660, 520, 0.18],
      ].forEach(([a, b, v]) => {
        const o = A.createOscillator(),
          g = A.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(a * p * (big ? 0.9 : 1), t);
        o.frequency.exponentialRampToValueAtTime(b * p * (big ? 0.9 : 1), t + d);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g).connect(f);
        o.start(t);
        o.stop(t + d + 0.02);
      });
    },
    /* tiny glass tick: two soft high sines, short ring */
    glass(A, out, t, p, big) {
      const d = big ? 0.22 : 0.12;
      [
        [1318, 0.26],
        [1976, 0.09],
      ]
        .concat(big ? [[2637, 0.05]] : [])
        .forEach(([fr, v], i) => {
          const o = A.createOscillator(),
            g = A.createGain();
          o.type = 'sine';
          o.frequency.value = fr * p;
          const at = t + (big ? i * 0.035 : 0);
          g.gain.setValueAtTime(0, at);
          g.gain.linearRampToValueAtTime(v, at + 0.003);
          g.gain.exponentialRampToValueAtTime(0.001, at + d);
          o.connect(g).connect(out);
          o.start(at);
          o.stop(at + d + 0.02);
        });
    },
  };
  const MT = (window.GN_MT = window.GN_MT || {});
  MT.style = MT.style || 'bubble';
  MT.V = V;
  MT.bigStyle = MT.bigStyle === undefined ? 'glass' : MT.bigStyle;
  MT.vol = MT.vol || 1;
  MT.L = { bubble: 0.28, wood: 0.27, glass: 0.4 };
  /* play(pitch, big): big = opening something (a game card, Play) */
  MT.play = (A, p, big, vol) => {
    try {
      if (A.state === 'suspended') A.resume();
      const out = A.createGain();
      out.gain.value = (vol != null ? vol : 1) * MT.vol * (MT.L[big && MT.bigStyle ? MT.bigStyle : MT.style] || 0.3);
      out.connect(A.destination);
      (V[big && MT.bigStyle ? MT.bigStyle : MT.style] || V.bubble)(
        A,
        out,
        A.currentTime + 0.002,
        Math.max(0.75, Math.min(1.3, p || 1)),
        !!big,
      );
    } catch (e) {
      report(e);
    }
  };
  /* Sea Battle: clean synth voices, no noise or splash */
  MT.SB = {
    /* miss: a soft muted knock */
    miss(A, out, t) {
      const f = A.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1400;
      f.connect(out);
      [
        [330, 230, 0.6, 0.12],
        [495, 345, 0.15, 0.09],
      ].forEach(([a, b, v, d]) => {
        const o = A.createOscillator(),
          g = A.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(a, t);
        o.frequency.exponentialRampToValueAtTime(b, t + d);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g).connect(f);
        o.start(t);
        o.stop(t + d + 0.02);
      });
    },
    /* hit: a round low punch with a bright click on top */
    hit(A, out, t) {
      const o = A.createOscillator(),
        g = A.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(52, t + 0.26);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(1, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.32);
      const c = A.createOscillator(),
        cg = A.createGain();
      c.type = 'triangle';
      c.frequency.setValueAtTime(1100, t);
      c.frequency.exponentialRampToValueAtTime(500, t + 0.04);
      cg.gain.setValueAtTime(0.35, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      c.connect(cg).connect(out);
      c.start(t);
      c.stop(t + 0.07);
    },
    /* sunk: the punch, then a rising three-note chime */
    sunk(A, out, t) {
      MT.SB.hit(A, out, t);
      [1047, 1319, 1568].forEach((fr, i) => {
        const at = t + 0.14 + i * 0.09,
          o = A.createOscillator(),
          g = A.createGain();
        o.type = 'sine';
        o.frequency.value = fr;
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.28, at + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, at + 0.32);
        o.connect(g).connect(out);
        o.start(at);
        o.stop(at + 0.34);
      });
    },
  };
  MT.sb = (A, k, vol) => {
    try {
      if (A.state === 'suspended') A.resume();
      const out = A.createGain();
      out.gain.value = (vol != null ? vol : 1) * ({ miss: 0.32, hit: 0.5, sunk: 0.5 }[k] || 0.5);
      out.connect(A.destination);
      MT.SB[k](A, out, A.currentTime + 0.002);
    } catch (e) {
      report(e);
    }
  };
  if (!window.gnFx) return; /* preview page stops here */
  const P = () => performance.now();
  let menuT = -1e9,
    drawT = -1e9;
  const ac = () => window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
  const muted = () => {
    try {
      return GN_SND.muted;
    } catch (_) {
      return false;
    }
  };
  const ingame = () => document.body.classList.contains('ingame');
  const inView = sel => {
    try {
      return !!document.querySelector('#view ' + sel);
    } catch (_) {
      return false;
    }
  };
  /* which taps count as menu taps, and which of them start a game (chime) */
  const BIG = /^(new|open|surprise|practice-on|[a-z0-9]+-(start|play|go))$/;
  const kindOf = t => {
    try {
      if (!t || !t.closest || t.closest('canvas,input,textarea,select')) return null;
      const b = t.closest('[data-act],button');
      if (!b || b.disabled) return null;
      const a = b.dataset.act || '';
      if (ingame()) {
        if (a === 'home' || a === 'tab') return 'small';
        return null;
      }
      if (a === 'new' && !b.dataset.k) return 'small';
      return BIG.test(a) ? 'big' : 'small';
    } catch (_) {
      return null;
    }
  };
  document.addEventListener(
    'click',
    e => {
      const k = kindOf(e.target);
      try {
        const d = e.target.closest && e.target.closest('[data-act=trail-draw]');
        if (d) drawT = P();
      } catch (e) {
        report(e);
      }
      if (!k) return;
      menuT = P();
      window.__gnSndT = menuT;
      if (muted()) return;
      try {
        MT.play(ac(), 1, k === 'big', 1);
      } catch (e) {
        report(e);
      }
    },
    true,
  );
  const inMenu = () => P() - menuT < 450;
  const QUIET = { tick: 1, tap: 1, tok: 1, plip: 1, pop: 1, clack: 1 };
  const cdl = () => ingame() && inView('.gp-cdl');
  const sea = () => inView('#sea-main');
  const SBK = { sbsplash: 'miss', sbboom: 'hit', sbkaboom: 'sunk' };
  const sorry = () => ingame() && inView('.rhscene');
  /* Sorry: every Sorry sound becomes a bubble, wood or chime voice [voice, pitch, big] */
  const SRY = {
    tick: ['bubble', 1, 0],
    clack: ['bubble', 0.85, 0],
    plip: ['bubble', 1.1, 0],
    tok: ['bubble', 0.95, 0],
    tap: ['bubble', 1, 0],
    thwip: ['glass', 1, 0],
    whoosh: ['glass', 1.1, 1],
    note: ['glass', 1, 1],
    boing: ['wood', 0.8, 1],
    thunk: ['wood', 0.75, 0],
  };
  const voice = (v, p, big, vol) => {
    window.__gnSndT = P();
    if (muted()) return;
    const s0 = MT.style,
      b0 = MT.bigStyle;
    MT.style = v;
    MT.bigStyle = null;
    try {
      MT.play(ac(), p, big, vol);
    } finally {
      MT.style = s0;
      MT.bigStyle = b0;
    }
  };
  /* Snake: apple = bubble, crash = soft wood knock */
  const snake = () => ingame() && inView('[data-act=snake-quit]');
  const SNK = {
    pop: ['bubble', 1.15, 0],
    thunk: ['wood', 0.75, 1],
    tick: ['bubble', 1, 0],
    tok: ['bubble', 0.95, 0],
    plip: ['bubble', 1.1, 0],
    clack: ['bubble', 0.9, 0],
    whoosh: ['glass', 1, 0],
  };
  /* Skee-Ball: roll = soft wood, hump = wood knock, drop in a hole = bubble plunk, gutter = low wood */
  const skee = () => ingame() && inView('[data-act=skee-quit]');
  const SKE = (k, o) =>
    k === 'whoosh'
      ? ['wood', 0.9, 0]
      : k === 'clunk'
        ? ['wood', 1.1, 0]
        : k === 'thunk'
          ? o && o.pitch > 1
            ? ['bubble', 0.9, 1]
            : ['wood', 0.75, 0]
          : k === 'tick' || k === 'tok' || k === 'plip' || k === 'pop'
            ? ['bubble', 1, 0]
            : null;
  const clue = () => inView('.kq,.gp-clue,.kq-env');
  const wrap = () => {
    const f0 = window.gnFx;
    if (f0 && !f0.__mt) {
      const f = function (k, o) {
        if (QUIET[k] && inMenu()) {
          window.__gnSndT = P();
          return;
        } /* the menu tap already played */
        if (SBK[k] || (sea() && (k === 'splash' || k === 'thunk'))) {
          window.__gnSndT = P();
          if (!muted())
            MT.sb(ac(), SBK[k] || (k === 'splash' ? 'miss' : 'hit'), o && o.vol != null ? Math.min(1, o.vol + 0.1) : 1);
          return;
        } /* Sea Battle */
        if (SRY[k] && sorry()) {
          const v = SRY[k],
            pp = (o && o.pitch) || 1;
          voice(
            v[0],
            v[1] * Math.max(0.8, Math.min(1.25, pp)),
            v[2],
            o && o.vol != null ? Math.min(1, o.vol + 0.3) : 1,
          );
          return;
        } /* Sorry */
        if (SNK[k] && snake()) {
          const v = SNK[k];
          voice(
            v[0],
            v[1] * Math.max(0.8, Math.min(1.25, (o && o.pitch) || 1)),
            v[2],
            o && o.vol != null ? Math.min(1, o.vol + 0.3) : 1,
          );
          return;
        } /* Snake */
        if (skee()) {
          const v = SKE(k, o);
          if (v) {
            voice(v[0], v[1], v[2], 1);
            return;
          }
        } /* Skee-Ball */
        if (k === 'note' && cdl()) return; /* Candy Land pawn hops */
        if (k === 'ratchet' && !clue()) return; /* spinner clicks (Chutes and Ladders, Life wheel) */
        return f0.apply(this, arguments);
      };
      f.__mt = 1;
      window.gnFx = gnFx = f;
    }
    const s0 = window.gnSfx;
    if (s0 && !s0.__mt) {
      const s = function (k) {
        if (k === 'tap' && sorry() && !inMenu()) {
          try {
            navigator.vibrate && navigator.vibrate(8);
          } catch (e) {
            report(e);
          }
          voice('bubble', 1, 0, 1);
          return;
        }
        if (k === 'tap' && (inMenu() || (P() - drawT < 600 && cdl()))) {
          window.__gnSndT = P();
          try {
            navigator.vibrate && navigator.vibrate(8);
          } catch (e) {
            report(e);
          }
          return;
        }
        return s0.apply(this, arguments);
      };
      s.__mt = 1;
      window.gnSfx = gnSfx = s;
    }
    const l0 = window.lgFx;
    if (l0 && !l0.__mt) {
      const l = function (k) {
        if (k === 'spin') return;
        return l0.apply(this, arguments);
      };
      l.__mt = 1;
      window.lgFx = l;
      try {
        lgFx = l;
      } catch (e) {
        report(e);
      }
    }
  };
  wrap();
  addEventListener('load', () => {
    wrap();
    setTimeout(wrap, 1500);
  });
})();
