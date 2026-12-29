/* Made by tools/one-phone-screens.js from public/ui/sounds.js. Do not edit here. */
/*
 * Every sound that is not from the Lavi Sound Kit goes through one gentle limiter, and short noise bursts lose
 * their hiss. Three sound names play a sound from the kit, the winner music and clapping are as loud as the rest,
 * and games that only had music get kit sounds for their moves.
 */
(function () {
  const X = (window.soundCount = { n: 0, last: 0 });
  /* 1. limiter + soft noise */
  const AN = window.AudioNode && AudioNode.prototype,
    OFF = window.OfflineAudioContext || function () {};
  if (AN && !AN.softened) {
    AN.softened = 1;
    const con = AN.connect,
      dis = AN.disconnect,
      GEN = new WeakSet();
    let kit = 0;
    X.kit = v => {
      kit += v;
    };
    const lim = A => {
      // unity below the knee: the makeup gain the browser adds to a compressor is taken back out
      if (A.softLimiter) return A.softLimiter;
      const c = A.createDynamicsCompressor(),
        g = A.createGain();
      c.threshold.value = -10;
      c.knee.value = 6;
      c.ratio.value = 10;
      c.attack.value = 0.003;
      c.release.value = 0.2;
      const isMusic = A === window.L?.music?.ac; // music has its own volume
      g.gain.value = isMusic ? X.mk : X.mk * level;
      if (!isMusic) outputs.push(g);
      con.call(c, g);
      con.call(g, A.destination);
      return (A.softLimiter = c);
    };
    X.mk = 0.615;
    /* how loud every sound of every game is, from 0 to 1 (the Sounds slider in Settings) */
    let level = 1;
    const outputs = [];
    X.setLevel = to => {
      if (to === level) return;
      level = to;
      for (const out of outputs) out.gain.setTargetAtTime(X.mk * level, out.context.currentTime, 0.05);
    };
    const isOut = d => window.AudioDestinationNode && d instanceof AudioDestinationNode;
    const cb = (window.BaseAudioContext || window.AudioContext || {}).prototype;
    if (cb && cb.createBuffer) {
      const o = cb.createBuffer;
      cb.createBuffer = function () {
        const b = o.apply(this, arguments);
        if (!kit) GEN.add(b);
        return b;
      };
    }
    AN.connect = function (d) {
      const A = this.context;
      if (!A || A instanceof OFF || !(d instanceof AudioNode)) return con.apply(this, arguments);
      try {
        if (isOut(d)) {
          con.call(this, lim(A));
          return d;
        }
        if (
          !kit &&
          !X.raw &&
          this instanceof AudioBufferSourceNode &&
          this.buffer &&
          GEN.has(this.buffer) &&
          this.buffer.duration < 2.5 &&
          !(d instanceof BiquadFilterNode && d.type === 'highpass' && d.frequency.value >= 5000)
        ) {
          const f = A.createBiquadFilter();
          f.type = 'lowpass';
          f.frequency.value = 1900;
          f.Q.value = 0.4;
          con.call(this, f);
          con.call(f, d);
          return d;
        }
      } catch (error) {
        report(error);
      }
      return con.apply(this, arguments);
    };
    AN.disconnect = function (d) {
      try {
        if (d && isOut(d) && this.context.softLimiter) return dis.call(this, this.context.softLimiter);
      } catch (_) {
        return;
      }
      return dis.apply(this, arguments);
    };
  }
  /* harsh wave shapes become soft ones on every page (the TV page already does this in buttons.js) */
  attempt(() => {
    const d = Object.getOwnPropertyDescriptor(OscillatorNode.prototype, 'type');
    if (d && d.set && !OscillatorNode.prototype.softened) {
      OscillatorNode.prototype.softened = 1;
      Object.defineProperty(OscillatorNode.prototype, 'type', {
        configurable: true,
        enumerable: true,
        get: d.get,
        set(v) {
          d.set.call(this, v === 'square' || v === 'sawtooth' ? 'triangle' : v);
        },
      });
    }
  });
  /* 3. winner music + clapping */
  const MP = window.HTMLMediaElement && HTMLMediaElement.prototype;
  if (MP) {
    const p = MP.play;
    MP.play = function () {
      if (!this.softVolume && /\/(win|cheer)\.mp3/.test(this.currentSrc || this.src || '')) {
        this.softVolume = 1;
        this.volume *= 0.55;
      }
      return p.apply(this, arguments);
    };
  }
  /* 2. names */
  const K = window.SoundKit;
  if (!K) return;
  Object.assign(K.alias, { boop: 'tok', bubble: 'pop', pocket: 'plop' });
  const kp = K.play;
  K.play = function () {
    if (X.kit) X.kit(1);
    try {
      const r = kp.apply(this, arguments);
      if (r) X.last = performance.now();
      return r;
    } finally {
      if (X.kit) X.kit(-1);
    }
  };
  /* 4. moves in the silent games */
  if (!document.documentElement.classList.contains('tv')) return; // the TV view and the TV games on one phone
  const say = (k, ms, vol, seat) =>
    setTimeout(() => {
      X.n++;
      L.sfx(k, { vol: vol || 1, seat });
    }, ms || 0);
  const n = o => (o ? Object.keys(o).length : 0),
    sum = o => {
      let t = 0;
      for (const k in o || {}) t += +o[k] || 0;
      return t;
    };
  // how many answers are in: a list, or one true (or one word) for each player
  const count = o => (Array.isArray(o) ? o.length : Object.values(o || {}).filter(Boolean).length);
  const part = (p, q, sounds) => {
    const s = p.phase !== q.phase && sounds[p.phase];
    if (s) say(s[0], 0, s[1]);
    return !!s;
  };
  const came = (p, q, ...lists) => {
    if (p.phase === q.phase && lists.some(l => count(p[l]) > count(q[l]))) say('drop', 0, 0.6);
  };
  const nw = (p, q) => p.last && p.last.k !== (q.last || {}).k; // a new move
  const EV = {
    tvjenga(p, q) {
      if (!nw(p, q)) return;
      const l = p.last;
      say('tok', 60);
      if (l.ok) say('thud', 1300, 0.6, l.by);
      else say('bighit', 850, 1, l.by);
    },
    tvgin(p, q) {
      if (p.res && !q.res) return say('reveal', 0, 0.9);
      if (p.hn !== q.hn) return say('flick');
      if (p.k !== q.k) say(p.ph === 'discard' ? 'flick' : 'tok', 0, 0.8);
    },
    tvdots(p, q) {
      if (!nw(p, q)) return;
      const g = p.last.got,
        m = Array.isArray(g) ? g.length : +g || 0;
      say('tok');
      if (m) say('coin', 160, 1, p.last.by);
    },
    tvop(p, q) {
      if (nw(p, q)) p.last.ok ? say('coin', 0, 1, p.last.by) : say('buzz', 0, 0.9, p.last.by);
    },
    tvice(p, q) {
      if (p.phase === 'splash' && q.phase !== 'splash') {
        say('clack', 0, 0.9);
        return say('bounce', 350, 1, p.loser);
      }
      if (p.taps > q.taps) say('tok');
      if (p.phase !== 'splash' && n(p.fell) > n(q.fell)) say('clack', 200, 0.8);
    },
    tvhang(p, q) {
      if (!nw(p, q)) return;
      const l = p.last,
        m = { hit: 'ding', miss: 'miss', wrong: 'miss', solved: 'right', done: 'right', lost: 'lose' }[l.kind];
      if (m) say(m, 0, 1, l.by);
    },
    tvfish(p, q) {
      if (n(p.books) && JSON.stringify(p.books).length > JSON.stringify(q.books || {}).length + 2)
        return say('right', 500);
      if (nw(p, q)) p.last.got ? say('ding', 0, 1, p.last.by) : say('drop');
    },
    tvmemory(p, q) {
      if (!nw(p, q)) return;
      const l = p.last;
      if (l.hit) {
        say('tap');
        say('right', 420, 0.9, l.by);
      } else if (l.miss) {
        say('tap');
        say('miss', 520);
      } else say('tap');
    },
    tvword(p, q) {
      const t = r => {
        let a = 0;
        for (const s in r || {}) a += (r[s] || []).length;
        return a;
      };
      if (p.phase === 'reveal' && q.phase !== 'reveal') return say('reveal', 0, 0.8);
      if (p.round !== q.round) return;
      let f = 0;
      for (const s in p.fin || {})
        if (!(q.fin || {})[s]) {
          f = 1;
          p.fin[s].n ? say('right', 300, 0.9, s) : say('miss', 300);
        }
      if (!f && t(p.rows) > t(q.rows)) say('tap');
    },
    tvws(p, q) {
      if (n(p.found) > n(q.found)) say('ding', 0, 1, p.last && p.last.by);
    },
    tvxw(p, q) {
      if (nw(p, q)) p.last.ok ? say('ding', 0, 1, p.last.by) : say('miss');
    },
    tvarcade(p, q) {
      if (n(p.fin) > n(q.fin)) return say('ding', 0, 0.8);
      if (p.phase === 'play' && q.phase !== 'play') return say('start');
      const t = performance.now();
      if (p.round === q.round && sum(p.live) > sum(q.live) && t - (X.arc || 0) > 1100) {
        X.arc = t;
        say('drop', 0, 0.5);
      }
    },
    tvpool(p, q) {
      if (p.shot && (!q.shot || p.shot.k !== q.shot.k)) say('clack', 420);
    },
    tvsea(p, q) {
      if (p.phase !== 'reveal' || q.phase === 'reveal' || !p.reveal) return;
      const off = p.rt0 - (L.now ? L.now() : Date.now()),
        g = p.gid; // each shot as it lands: a soft knock, a hit, a sunk ship. No water sound
      p.reveal.forEach((o, i) => {
        if (o.dup) return;
        const at = Math.max(0, off + i * p.shotMs + p.shotMs * 0.5);
        setTimeout(() => {
          const s = L.state;
          if (!s || s.key !== 'tvsea' || !s.pub || s.pub.gid !== g || s.pub.phase === 'aim') return;
          o.sunk ? say('strike', 0, 0.8, o.by) : o.r ? say('hit', 0, 1, o.by) : say('drop', 0, 0.6);
        }, at);
      });
    },
    tvcup(p, q) {
      if (nw(p, q)) {
        say('flick');
        X.cup = p.last.k;
      }
    },
    /* quiz, writing and drawing games: a soft sound for each new part, and a drop for each answer that comes in */
    tvdg(p, q) {
      if (part(p, q, { pick: ['pop'], draw: ['start', 0.8], guess: ['pop'] })) return;
      if (p.phase === 'result' && q.phase !== 'result') return p.got ? say('right', 0, 0.9) : say('wrong', 0, 0.9);
      if ((p.wrong || 0) > (q.wrong || 0)) say('miss');
    },
    draw(p, q) {
      if (part(p, q, { draw: ['start', 0.8], write: ['pop'], pick: ['pop'], tally: ['coin', 0.9] })) return;
      came(p, q, 'drew', 'wrote', 'picked');
    },
    bluff(p, q) {
      const parts = {
        cat: ['pop'],
        read: ['reveal', 0.6],
        write: ['start', 0.8],
        pick: ['pop'],
        all: ['pop'],
        scores: ['coin', 0.9],
      };
      if (!part(p, q, parts)) came(p, q, 'wrote', 'picked');
    },
    madlibs(p, q) {
      if (!part(p, q, { read: ['reveal', 0.6], vote: ['pop'], fav: ['ding', 0.9] })) came(p, q, 'done', 'voted');
    },
    trivia(p, q) {
      const parts = { pickcat: ['pop'], wager: ['drum', 0.6], read: ['reveal', 0.6], open: ['start', 0.7] };
      if (!part(p, q, parts)) came(p, q, 'locked', 'betIn');
    },
    spooky(p, q) {
      if (part(p, q, { read: ['reveal', 0.5], open: ['start', 0.7] })) return;
      if (p.phase === 'reveal' && q.phase !== 'reveal') {
        const right = Object.values((p.hist || []).at(-1) || {}).some(Boolean);
        return say(right ? 'ding' : 'miss', 0, 0.9);
      }
      came(p, q, 'locked');
    },
    judges(p, q) {
      if (p.phase === 'answer' && p.n !== q.n) return say('reveal', 0, 0.8);
      came(p, q, 'done');
    },
    codenames(p, q) {
      if (p.clue && !q.clue) return say('ding', 0, 0.9);
      if (p.tokens < q.tokens) say('tok');
    },
    headsup(p, q) {
      part(p, q, { ready: ['pop'], act: ['start'], show: ['reveal', 0.8] });
    },
    jigsaw(p, q) {
      const got = s => s && (p.held || {})[s] != null && (p.held || {})[s] !== (q.held || {})[s];
      if (Object.keys(p.held || {}).some(got)) say('tap', 0, 0.6);
    },
    mystery(p, q) {
      if (p.step === 'show' && q.step !== 'show') say('flick', 0, 0.9);
    },
    tvclue(p, q) {
      if (p.step === 'after' && q.step !== 'after') say('flick', 0, 0.9);
    },
    tvknock(p, q) {
      came(p, q, 'lock');
    },
    tvodd(p, q) {
      came(p, q, 'ready', 'voted');
    },
    tvsnack(p, q) {
      const parts = { night: ['reveal', 0.6], dawn: ['ding', 0.8], talk: ['pop'], vote: ['drum', 0.6] };
      if (!part(p, q, parts)) came(p, q, 'ok', 'acted', 'voted', 'claims');
    },
  };
  // Cup Pong: the ball's own flight says when it bounces, drops in or misses
  const cup = () => {
    let e = document.querySelector('.pgstage'),
      i = 0;
    while (e && !e.gameView && i++ < 6) e = e.parentElement;
    const A = e && e.gameView && e.gameView.anim;
    if (!A || !A.sim) return;
    if ((A.sim.rims || 0) > (A.rimsHeard || 0)) {
      A.rimsHeard = A.sim.rims;
      say('tok', 0, 0.8);
    }
    if (A.sim.done && !A.endHeard) {
      A.endHeard = 1;
      if (A.sim.made >= 0) {
        say('plop', 0, 1);
        say('coin', 240, 0.9, A.L && A.L.by);
      } else say('miss');
    }
  };
  let P = null,
    key = null,
    sig = '';
  X.t = setInterval(() => {
    const S = window.L && L.state;
    if (!S || !EV[S.key] || S.screen !== 'game' || !S.pub || (L.role === 'phone' && !window.TV3D_MAP)) {
      P = null;
      return;
    }
    if (key === 'tvcup') cup();
    if (P && S.pub === X.o) return;
    X.o = S.pub;
    const p = S.pub,
      s = JSON.stringify(p);
    if (s === sig && P) return;
    sig = s;
    const c = JSON.parse(s);
    if (!P || key !== S.key || P.gid !== c.gid) {
      P = c;
      key = S.key;
      return;
    }
    const q = P;
    P = c;
    if (c.over && q.over) return;
    const f = EV[S.key];
    if (f) f(c, q);
  }, 70);
})();
