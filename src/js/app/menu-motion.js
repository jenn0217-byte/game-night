(function () {
  const R = matchMedia('(prefers-reduced-motion:reduce)');
  let dn = null;
  const menu = () =>
    !document.body.classList.contains('ingame') &&
    !document.getElementById('g3d') &&
    !document.getElementById('gisl') &&
    !document.getElementById('tn3d');
  const pick = element => {
    const e = element && element.closest && element.closest('button,[data-act],a.btn');
    if (!e || e.disabled) return null;
    const rect = e.getBoundingClientRect();
    if (rect.width * rect.height > innerWidth * innerHeight * 0.45) return null;
    return e;
  };
  document.addEventListener(
    'pointerdown',
    event => {
      if (!menu()) return;
      const element = pick(event.target);
      if (!element) return;
      dn = element;
      element.classList.remove('motion-pop');
      element.classList.add('motion-dn');
    },
    { passive: true, capture: true },
  );
  const up = () => {
    const element = dn;
    dn = null;
    if (!element) return;
    element.classList.remove('motion-dn');
    if (R.matches || !element.isConnected) return;
    void element.offsetWidth;
    element.classList.add('motion-pop');
    setTimeout(() => element.classList.remove('motion-pop'), 400);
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
      const v = Saved.get(K);
      return v === '0' ? 'off' : v === 'menu' ? 'menu' : 'on';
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
  const SONG_SECONDS = {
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
  const SONG_GAME_OF = {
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
  const cat = k => OWN[k] || M22[SONG_GAME_OF[k] || (window.OnePhoneGames && OnePhoneGames.K[k]) || k] || 'board';
  let audio = null,
    gamePlayers = null,
    output = null,
    src = null,
    now = null,
    want = null,
    wantedSince = 0,
    play = false,
    armed = false;
  const buffers = {},
    L = {},
    bad = {};
  const id = x => document.getElementById(x);
  const pickSong = () => {
    const element = id('tv3d');
    if (element) {
      let g = '';
      const frame = element.querySelector('iframe');
      if (!frame) return null;
      attempt(() => (g = new URLSearchParams(frame.contentWindow.TV3DQ).get('g')));
      return M22[g] || (g ? 'board' : null);
    }
    if (id('g3d')) return 'golf';
    if (id('tn3d')) return 'sports';
    if (id('gisl')) return 'isle';
    if (document.body.classList.contains('ingame')) {
      let k = null;
      attempt(() => (k = window.closeKeyboard && closeKeyboard()));
      return k ? cat(k) : null;
    }
    return 'menu';
  };
  async function get(c) {
    if (buffers[c] || L[c] || bad[c] > 2) return;
    L[c] = 1;
    try {
      const r = await fetch('snd/mus/' + c + '.mp3?v=1');
      if (!r.ok) throw 0;
      const ab = await r.arrayBuffer();
      const O = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000);
      buffers[c] = await new Promise((a, b) => {
        const q = O.decodeAudioData(ab, a, b);
        if (q && q.catch) q.catch(b);
      });
      const ks = Object.keys(buffers).filter(x => x !== 'menu' && x !== c && x !== now);
      while (ks.length > 1) delete buffers[ks.shift()];
    } catch (_) {
      bad[c] = (bad[c] || 0) + 1;
    }
    L[c] = 0;
  }
  function ac() {
    if (audio) return audio;
    audio = new (window.AudioContext || window.webkitAudioContext)();
    gamePlayers = audio.createGain();
    output = audio.createGain();
    gamePlayers.gain.value = 0.3;
    output.connect(gamePlayers);
    gamePlayers.connect(audio.destination);
    return audio;
  }
  function stop(d) {
    if (!src) return;
    const s = src;
    src = null;
    now = null;
    play = false;
    attempt(() => {
      const t = audio.currentTime;
      s.g.gain.cancelScheduledValues(t);
      s.g.gain.setTargetAtTime(0, t, (d || 0.6) / 3);
      s.s.stop(t + (d || 0.6) * 2);
    });
  }
  function start(c) {
    attempt(() => {
      ac();
      if (audio.state !== 'running') audio.resume();
      const buffer = buffers[c],
        source = audio.createBufferSource(),
        gain = audio.createGain(),
        t = audio.currentTime;
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = 0.1;
      source.loopEnd = 0.1 + SONG_SECONDS[c];
      gain.gain.setValueAtTime(0, t);
      gain.gain.setTargetAtTime(1, t + 0.05, 0.5);
      source.connect(gain);
      gain.connect(output);
      source.start(t, 0.1);
      src = { s: source, g: gain };
      now = c;
      play = true;
    });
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
    const t = audio.currentTime;
    output.gain.cancelScheduledValues(t);
    output.gain.setTargetAtTime(d[0], t, 0.04);
    output.gain.setTargetAtTime(1, t + d[1] / 1000, 0.35);
  };
  const hook = w => {
    try {
      const soundKit = w.SoundKit;
      if (!soundKit || soundKit.usesRecordedMusic) return;
      soundKit.usesRecordedMusic = 1;
      const p = soundKit.play;
      soundKit.play = function (n) {
        const r = p.apply(this, arguments);
        if (r) dip(soundKit.name(n));
        return r;
      };
    } catch (error) {
      report(error);
    }
  };
  function tick() {
    hook(window);
    const element = document.querySelector('#tv3d iframe,#g3d iframe,#tn3d iframe,#gisl iframe');
    if (element) hook(element.contentWindow);
    const m = mode();
    let c =
      armed && m !== 'off' && !document.hidden && !SoundState.muted && !document.querySelector('#view .chsave')
        ? pickSong()
        : null;
    if (c === 'none' || (m === 'menu' && c !== 'menu')) c = null;
    if (c !== want) {
      want = c;
      wantedSince = performance.now();
    }
    if (src && now !== c) stop(c ? 0.6 : document.hidden ? 0.1 : 0.5);
    if (audio && document.hidden && audio.state === 'running' && !src) audio.suspend();
    if (src && audio.state === 'suspended' && !document.hidden) audio.resume().catch(() => {}); // the phone stopped it meanwhile
    if (!c || src) return;
    const dt = performance.now() - wantedSince;
    if (buffers[c]) {
      if (dt > 350) start(c);
    } else if (dt > (c === 'menu' ? 600 : 2200)) get(c);
  } // a game's own files load first
  document.addEventListener(
    'pointerdown',
    () => {
      if (!armed && on()) {
        attempt(() => ac().resume());
      }
      armed = true;
      setTimeout(tick, 50);
    },
    { passive: true, capture: true },
  );
  setInterval(tick, 500);
  document.addEventListener('visibilitychange', tick);
  window.MenuMusic = {
    on,
    mode,
    set(v) {
      Saved.set(K, v === true || v === 'on' ? '1' : v === 'menu' ? 'menu' : '0');
      armed = true;
      tick();
    },
    _state: () => ({ play, now, want, ready: Object.keys(buffers), bad }),
  };
  window.GameMusic = {
    has: c => mode() === 'on' && (now === c || !!buffers[c] || (want === c && !(bad[c] > 2))),
    rate(r) {
      if (src) attempt(() => src.s.playbackRate.setTargetAtTime(r, audio.currentTime, 0.3));
    },
  };
})();
