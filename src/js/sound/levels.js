/*
 * Every sound that is not from the Lavi Sound Kit goes through one gentle limiter, and short noise bursts lose
 * their hiss. Three sound names play a sound from the kit, the winner music and clapping are as loud as the rest,
 * and games that only had music get kit sounds for their moves.
 */
(function () {
  if (window.soundCount) return;
  const counter = (window.soundCount = { n: 0, last: 0 });
  /* 1. limiter + soft noise */
  const model = window.AudioNode && AudioNode.prototype,
    OFF = window.OfflineAudioContext || function () {};
  if (model && !model.softened) {
    model.softened = 1;
    const con = model.connect,
      dis = model.disconnect,
      GEN = new WeakSet();
    let kit = 0;
    counter.kit = v => {
      kit += v;
    };
    const lim = audio => {
      // unity below the knee: the makeup gain the browser adds to a compressor is taken back out
      if (audio.softLimiter) return audio.softLimiter;
      const dynamicsCompressor = audio.createDynamicsCompressor(),
        gain = audio.createGain();
      dynamicsCompressor.threshold.value = -10;
      dynamicsCompressor.knee.value = 6;
      dynamicsCompressor.ratio.value = 10;
      dynamicsCompressor.attack.value = 0.003;
      dynamicsCompressor.release.value = 0.2;
      gain.gain.value = counter.mk;
      con.call(dynamicsCompressor, gain);
      con.call(gain, audio.destination);
      return (audio.softLimiter = dynamicsCompressor);
    };
    counter.mk = 0.615;
    const isOut = d => window.AudioDestinationNode && d instanceof AudioDestinationNode;
    const audio = (window.BaseAudioContext || window.AudioContext || {}).prototype;
    if (audio && audio.createBuffer) {
      const createBuffer = audio.createBuffer;
      audio.createBuffer = function () {
        const b = createBuffer.apply(this, arguments);
        if (!kit) GEN.add(b);
        return b;
      };
    }
    model.connect = function (d) {
      const context = this.context;
      if (!context || context instanceof OFF || !(d instanceof AudioNode)) return con.apply(this, arguments);
      try {
        if (isOut(d)) {
          con.call(this, lim(context));
          return d;
        }
        if (
          !kit &&
          !counter.raw &&
          this instanceof AudioBufferSourceNode &&
          this.buffer &&
          GEN.has(this.buffer) &&
          this.buffer.duration < 2.5 &&
          !(d instanceof BiquadFilterNode && d.type === 'highpass' && d.frequency.value >= 5000)
        ) {
          const filter = context.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 1900;
          filter.Q.value = 0.4;
          con.call(this, filter);
          con.call(filter, d);
          return d;
        }
      } catch (error) {
        report(error);
      }
      return con.apply(this, arguments);
    };
    model.disconnect = function (d) {
      try {
        if (d && isOut(d) && this.context.softLimiter) return dis.call(this, this.context.softLimiter);
      } catch (_) {
        return;
      }
      return dis.apply(this, arguments);
    };
  }
  /* harsh wave shapes become soft ones on every page (the TV page does the same) */
  attempt(() => {
    const ownPropertyDescriptor = Object.getOwnPropertyDescriptor(OscillatorNode.prototype, 'type');
    if (ownPropertyDescriptor && ownPropertyDescriptor.set && !OscillatorNode.prototype.softened) {
      OscillatorNode.prototype.softened = 1;
      Object.defineProperty(OscillatorNode.prototype, 'type', {
        configurable: true,
        enumerable: true,
        get: ownPropertyDescriptor.get,
        set(v) {
          ownPropertyDescriptor.set.call(this, v === 'square' || v === 'sawtooth' ? 'triangle' : v);
        },
      });
    }
  });
  /* 3. winner music + clapping */
  const mediaProto = window.HTMLMediaElement && HTMLMediaElement.prototype;
  if (mediaProto) {
    const p = mediaProto.play;
    mediaProto.play = function () {
      if (!this.softVolume && /\/(win|cheer)\.mp3/.test(this.currentSrc || this.src || '')) {
        this.softVolume = 1;
        this.volume *= 0.55;
      }
      return p.apply(this, arguments);
    };
  }
  /* 2. names */
  const soundKit = window.SoundKit;
  if (!soundKit) return;
  Object.assign(soundKit.alias, { boop: 'tok', bubble: 'pop', pocket: 'plop' });
  const kp = soundKit.play;
  soundKit.play = function () {
    if (counter.kit) counter.kit(1);
    try {
      const r = kp.apply(this, arguments);
      if (r) counter.last = performance.now();
      return r;
    } finally {
      if (counter.kit) counter.kit(-1);
    }
  };
  /* 4. moves in the silent games */
  if (!document.documentElement.classList.contains('tv')) return; // the TV view and the TV games on one phone
  const say = (k, ms, vol, seat) =>
    setTimeout(() => {
      counter.n++;
      L.sfx(k, { vol: vol || 1, seat });
    }, ms || 0);
  const n = o => (o ? Object.keys(o).length : 0),
    sum = o => {
      let t = 0;
      for (const k in o || {}) t += +o[k] || 0;
      return t;
    };
  const newMove = (p, q) => p.last && p.last.k !== (q.last || {}).k; // a new move
  const SOUND_EVENTS = {
    tvjenga(p, q) {
      if (!newMove(p, q)) return;
      const last = p.last;
      say('tok', 60);
      if (last.ok) say('thud', 1300, 0.6, last.by);
      else say('bighit', 850, 1, last.by);
    },
    tvgin(p, q) {
      if (p.res && !q.res) return say('reveal', 0, 0.9);
      if (p.hn !== q.hn) return say('flick');
      if (p.k !== q.k) say(p.ph === 'discard' ? 'flick' : 'tok', 0, 0.8);
    },
    tvdots(p, q) {
      if (!newMove(p, q)) return;
      const got = p.last.got,
        m = Array.isArray(got) ? got.length : +got || 0;
      say('tok');
      if (m) say('coin', 160, 1, p.last.by);
    },
    tvop(p, q) {
      if (newMove(p, q)) p.last.ok ? say('coin', 0, 1, p.last.by) : say('buzz', 0, 0.9, p.last.by);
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
      if (!newMove(p, q)) return;
      const last = p.last,
        m = { hit: 'ding', miss: 'miss', wrong: 'miss', solved: 'right', done: 'right', lost: 'lose' }[last.kind];
      if (m) say(m, 0, 1, last.by);
    },
    tvfish(p, q) {
      if (n(p.books) && JSON.stringify(p.books).length > JSON.stringify(q.books || {}).length + 2)
        return say('right', 500);
      if (newMove(p, q)) p.last.got ? say('ding', 0, 1, p.last.by) : say('drop');
    },
    tvmemory(p, q) {
      if (!newMove(p, q)) return;
      const last = p.last;
      if (last.hit) {
        say('tap');
        say('right', 420, 0.9, last.by);
      } else if (last.miss) {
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
      if (p.k !== q.k) return;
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
      if (newMove(p, q)) p.last.ok ? say('ding', 0, 1, p.last.by) : say('miss');
    },
    tvarcade(p, q) {
      if (n(p.fin) > n(q.fin)) return say('ding', 0, 0.8);
      if (p.phase === 'play' && q.phase !== 'play') return say('start');
      const now = performance.now();
      if (p.round === q.round && sum(p.live) > sum(q.live) && now - (counter.arc || 0) > 1100) {
        counter.arc = now;
        say('drop', 0, 0.5);
      }
    },
    tvpool(p, q) {
      if (p.shot && (!q.shot || p.shot.k !== q.shot.k)) say('clack', 420);
    },
    tvsea(p, q) {
      if (p.phase !== 'reveal' || q.phase === 'reveal' || !p.reveal) return;
      const off = p.rt0 - (L.now ? L.now() : Date.now()),
        gid = p.gid; // each shot as it lands: a soft knock, a hit, a sunk ship. No water sound
      p.reveal.forEach((o, i) => {
        if (o.dup) return;
        const at = Math.max(0, off + i * p.shotMs + p.shotMs * 0.5);
        setTimeout(() => {
          const state = L.state;
          if (!state || state.key !== 'tvsea' || !state.pub || state.pub.gid !== gid || state.pub.phase === 'aim')
            return;
          o.sunk ? say('strike', 0, 0.8, o.by) : o.r ? say('hit', 0, 1, o.by) : say('drop', 0, 0.6);
        }, at);
      });
    },
    tvcup(p, q) {
      if (newMove(p, q)) {
        say('flick');
        counter.cup = p.last.k;
      }
    },
  };
  // Cup Pong: the ball's own flight says when it bounces, drops in or misses
  const cup = () => {
    let element = document.querySelector('.pgstage'),
      i = 0;
    while (element && !element.gameView && i++ < 6) element = element.parentElement;
    const anim = element && element.gameView && element.gameView.anim;
    if (!anim || !anim.sim) return;
    if ((anim.sim.rims || 0) > (anim.rimsHeard || 0)) {
      anim.rimsHeard = anim.sim.rims;
      say('tok', 0, 0.8);
    }
    if (anim.sim.done && !anim.endHeard) {
      anim.endHeard = 1;
      if (anim.sim.made >= 0) {
        say('plop', 0, 1);
        say('coin', 240, 0.9, anim.L && anim.L.by);
      } else say('miss');
    }
  };
  let previous = null,
    key = null,
    sig = '';
  counter.t = setInterval(() => {
    const state = window.L && L.state;
    if (
      !state ||
      !SOUND_EVENTS[state.key] ||
      state.screen !== 'game' ||
      !state.pub ||
      (L.role === 'phone' && !window.TV3D_MAP)
    ) {
      previous = null;
      return;
    }
    if (key === 'tvcup') cup();
    if (previous && state.pub === counter.o) return;
    counter.o = state.pub;
    const pub = state.pub,
      s = JSON.stringify(pub);
    if (s === sig && previous) return;
    sig = s;
    const c = JSON.parse(s);
    if (!previous || key !== state.key || previous.gid !== c.gid) {
      previous = c;
      key = state.key;
      return;
    }
    const q = previous;
    previous = c;
    if (c.over && q.over) return;
    const f = SOUND_EVENTS[state.key];
    if (f) f(c, q);
  }, 70);
})();
