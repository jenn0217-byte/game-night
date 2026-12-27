(function () {
  const R = matchMedia('(prefers-reduced-motion:reduce)');
  let dn = null;
  const menu = () =>
    !document.body.classList.contains('ingame') &&
    !document.getElementById('g3d') &&
    !document.getElementById('gisl') &&
    !document.getElementById('tn3d');
  const pick = t => {
    const e = t && t.closest && t.closest('button,[data-act],a.btn');
    if (!e || e.disabled) return null;
    const r = e.getBoundingClientRect();
    if (r.width * r.height > innerWidth * innerHeight * 0.45) return null;
    return e;
  };
  document.addEventListener(
    'pointerdown',
    e => {
      if (!menu()) return;
      const b = pick(e.target);
      if (!b) return;
      dn = b;
      b.classList.remove('motion-pop');
      b.classList.add('motion-dn');
    },
    { passive: true, capture: true },
  );
  const up = () => {
    const b = dn;
    dn = null;
    if (!b) return;
    b.classList.remove('motion-dn');
    if (R.matches || !b.isConnected) return;
    void b.offsetWidth;
    b.classList.add('motion-pop');
    setTimeout(() => b.classList.remove('motion-pop'), 400);
  };
  document.addEventListener('pointerup', up, { passive: true, capture: true });
  document.addEventListener('pointercancel', up, { passive: true, capture: true });
  /*
   * real songs on the menus and in every game, the same ones as on the TV (FreePD.com, public
   * domain). A song is fetched once, only when its game is opened, then stays on the phone. WebAudio:
   * the ringer switch silences it and it never stops the phone's own music app.
   */
  const K = 'gn-mus',
    mode = () => {
      try {
        const v = localStorage.getItem(K);
        return v === '0' ? 'off' : v === 'menu' ? 'menu' : 'on';
      } catch (_) {
        return 'on';
      }
    },
    on = () => mode() !== 'off';
  /* which song each game gets (TV keys). */
  const M22 = {};
  for (const [c, ks] of Object.entries({
    kart: 'tvkart',
    isle: 'tvisland',
    laser: 'tvlaser',
    adv: 'tvadv',
    spooky: 'spooky',
    spy: 'codenames bluff',
    court: 'judges',
    country: 'tvcorn',
    ballpark: 'tvderby',
    bar: 'tvpool tvdarts tvcup tvjenga',
    street: 'tvhoops tvpaint',
    retro: 'retrobowl retrosoccer tanks cats tvarcade tvpong',
    golf: 'tvgolf',
    fair: 'tvskee tvbingo',
    ice: 'tvice tvknock',
    gym: 'tvbox',
    bow: 'tvarch',
    words: 'tvws tvxw tvword tvhang',
    kids: 'tvcandy tvchutes tvsimon tvop tvtilt',
    cards: 'tvfish tvgin tvdom',
    story: 'madlibs',
    sneaky: 'tvwho tvclue mystery',
    chill: 'draw tvdg jigsaw',
    quiz: 'trivia',
    party: 'headsup tvdance',
    sports: 'tvbowl tvtennis tvhockey tvqb tvflick',
    board: 'tvlife tvsorry tvdots tvmemory tvsea tvc4 tvttt tvuttt tvrps tvmanc',
    xmas: 'ornament chimney snowman sled tvsnow xmas',
    none: 'tvrock',
  }))
    for (const k of ks.split(' ')) M22[k] = c;
  const LEN = {
    laser: 62.2222,
    isle: 63.9997,
    kart: 59.0769,
    adv: 108.2353,
    spooky: 52.3636,
    spy: 56.4706,
    court: 49.0245,
    ballpark: 43.6358,
    country: 57.6,
    bar: 76.7742,
    retro: 61.4397,
    street: 60.0,
    golf: 59.0769,
    bow: 39.7241,
    fair: 61.7099,
    ice: 51.4282,
    gym: 52.3636,
    words: 53.2989,
    story: 51.2,
    cards: 59.3802,
    kids: 60.0,
    xmas: 95.989,
    party: 47.9951,
    menu: 69.517,
    board: 88.2758,
    quiz: 90.9631,
    sports: 51.2,
    sneaky: 74.4631,
    chill: 82.2855,
  };
  const P2T = {
    golf: 'tvgolf',
    hoops: 'tvhoops',
    tower: 'tvjenga',
    pool: 'tvpool',
    pong: 'tvpong',
    xword: 'tvxw',
    wordle: 'tvword',
    dots: 'tvdots',
    memory: 'tvmemory',
    gin: 'tvgin',
    simon: 'tvsimon',
    knock: 'tvknock',
    paint: 'tvpaint',
    paintrush: 'tvpaint',
    slides: 'tvchutes',
    ice: 'tvice',
    surgeon: 'tvop',
    tennis: 'tvtennis',
    kart: 'tvkart',
    tilt: 'tvtilt',
  };
  const OWN = {
    bubble: 'kids',
    hopper: 'kids',
    salon: 'kids',
    stack: 'retro',
    snake: 'retro',
    roadhop: 'retro',
    pinball: 'retro',
    diner: 'story',
    piano: 'none',
    rock: 'none',
    dance: 'none',
    tvparty: 'party',
    witty: 'party',
  };
  const cat = k => OWN[k] || M22[P2T[k] || (window.GNTV3D && GNTV3D.K[k]) || k] || 'board';
  let A = null,
    G = null,
    D = null,
    src = null,
    now = null,
    want = null,
    wantT = 0,
    play = false,
    rate = 1,
    armed = false;
  const B = {},
    L = {},
    bad = {};
  const id = x => document.getElementById(x);
  const pickSong = () => {
    const t = id('tv3d');
    if (t) {
      let g = '';
      const frame = t.querySelector('iframe');
      if (!frame) return null;
      try {
        g = new URLSearchParams(frame.contentWindow.TV3DQ).get('g');
      } catch (e) {
        report(e);
      }
      return M22[g] || (g ? 'board' : null);
    }
    if (id('g3d')) return 'golf';
    if (id('tn3d')) return 'sports';
    if (id('gisl')) return 'isle';
    if (document.body.classList.contains('ingame')) {
      let k = null;
      try {
        k = window.GNKEY && GNKEY();
      } catch (e) {
        report(e);
      }
      return k ? cat(k) : null;
    }
    return 'menu';
  };
  async function get(c) {
    if (B[c] || L[c] || bad[c] > 2) return;
    L[c] = 1;
    try {
      const r = await fetch('snd/mus/' + c + '.mp3?v=1');
      if (!r.ok) throw 0;
      const ab = await r.arrayBuffer();
      const O = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000);
      B[c] = await new Promise((a, b) => {
        const q = O.decodeAudioData(ab, a, b);
        if (q && q.catch) q.catch(b);
      });
      const ks = Object.keys(B).filter(x => x !== 'menu' && x !== c && x !== now);
      while (ks.length > 1) delete B[ks.shift()];
    } catch (_) {
      bad[c] = (bad[c] || 0) + 1;
    }
    L[c] = 0;
  }
  function ac() {
    if (A) return A;
    A = new (window.AudioContext || window.webkitAudioContext)();
    G = A.createGain();
    D = A.createGain();
    G.gain.value = 0.3;
    D.connect(G);
    G.connect(A.destination);
    return A;
  }
  function stop(d) {
    if (!src) return;
    const s = src;
    src = null;
    now = null;
    play = false;
    rate = 1;
    try {
      const t = A.currentTime;
      s.g.gain.cancelScheduledValues(t);
      s.g.gain.setTargetAtTime(0, t, (d || 0.6) / 3);
      s.s.stop(t + (d || 0.6) * 2);
    } catch (e) {
      report(e);
    }
  }
  function start(c) {
    try {
      ac();
      if (A.state === 'suspended') A.resume();
      const b = B[c],
        s = A.createBufferSource(),
        g = A.createGain(),
        t = A.currentTime;
      s.buffer = b;
      s.loop = true;
      s.loopStart = 0.1;
      s.loopEnd = 0.1 + LEN[c];
      g.gain.setValueAtTime(0, t);
      g.gain.setTargetAtTime(1, t + 0.05, 0.5);
      s.connect(g);
      g.connect(D);
      s.start(t, 0.1);
      src = { s, g };
      now = c;
      play = true;
    } catch (e) {
      report(e);
    }
  }
  const DIP = {
    strike: [0.35, 700],
    win: [0.3, 1700],
    score: [0.55, 450],
    right: [0.55, 450],
    bighit: [0.6, 300],
    lose: [0.45, 900],
    tie: [0.45, 900],
    reveal: [0.5, 600],
    start: [0.6, 350],
  };
  const dip = n => {
    const d = DIP[n];
    if (!d || !src) return;
    const t = A.currentTime;
    D.gain.cancelScheduledValues(t);
    D.gain.setTargetAtTime(d[0], t, 0.04);
    D.gain.setTargetAtTime(1, t + d[1] / 1000, 0.35);
  };
  const hook = w => {
    try {
      const k = w.LSK;
      if (!k || k.usesRecordedMusic) return;
      k.usesRecordedMusic = 1;
      const p = k.play;
      k.play = function (n) {
        const r = p.apply(this, arguments);
        if (r) dip(k.name(n));
        return r;
      };
    } catch (e) {
      report(e);
    }
  };
  function tick() {
    hook(window);
    const f = document.querySelector('#tv3d iframe,#g3d iframe,#tn3d iframe,#gisl iframe');
    if (f) hook(f.contentWindow);
    const m = mode();
    let c =
      armed &&
      m !== 'off' &&
      !document.hidden &&
      !(window.GN_SND && GN_SND.muted) &&
      !document.querySelector('#view .chsave')
        ? pickSong()
        : null;
    if (c === 'none' || (m === 'menu' && c !== 'menu')) c = null;
    if (c !== want) {
      want = c;
      wantT = performance.now();
    }
    if (src && now !== c) stop(c ? 0.6 : document.hidden ? 0.1 : 0.5);
    if (A && document.hidden && A.state === 'running' && !src) A.suspend();
    if (!c || src) return;
    const dt = performance.now() - wantT;
    if (B[c]) {
      if (dt > 350) start(c);
    } else if (dt > (c === 'menu' ? 600 : 2200)) get(c);
  } /* a game's own files load first */
  document.addEventListener(
    'pointerdown',
    () => {
      if (!armed && on()) {
        try {
          ac().resume();
        } catch (e) {
          report(e);
        }
      }
      armed = true;
      setTimeout(tick, 50);
    },
    { passive: true, capture: true },
  );
  setInterval(tick, 500);
  document.addEventListener('visibilitychange', tick);
  window.GNMUS = {
    on,
    mode,
    set(v) {
      try {
        localStorage.setItem(K, v === true || v === 'on' ? '1' : v === 'menu' ? 'menu' : '0');
      } catch (e) {
        report(e);
      }
      armed = true;
      tick();
    },
    _state: () => ({ play, now, want, ready: Object.keys(B), bad }),
  };
  window.GNMUSIC = {
    has: c => mode() === 'on' && (now === c || !!B[c] || (want === c && !(bad[c] > 2))),
    rate(r) {
      rate = r;
      try {
        src.s.playbackRate.setTargetAtTime(r, A.currentTime, 0.3);
      } catch (e) {
        report(e);
      }
    },
  };
})();
