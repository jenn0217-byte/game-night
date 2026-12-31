/*
 * An arcade run that was going when the page was refreshed (or closed by the phone) carries on where it was.
 * What the run knows about itself (ARS.S) is written down when the page goes away, and every few seconds. Things that
 * can't be written down (pictures, sounds, physics) are left out: a fresh run brings its own, and a game that has to
 * rebuild something from the rest says how in again(S).
 */
const ArcadeKeep = (() => {
  const SLOT = 'gn-arcade-run',
    EVERY_MS = 3000,
    SLOW_MS = 5, // a run that takes longer to write down is only kept when the page goes away
    COUNT_MS = 650,
    LEFT_OUT = { x: 1 };
  let slow = false,
    mine = false; // the slot holds the run of this page

  /* ---- writing a run down: every list and object once, with numbers for what points where ---- */
  const isPicture = v => /Canvas|Image|Path2D|Bitmap/.test(Object.prototype.toString.call(v));
  const isSound = v => /Audio(Context|Node|Buffer)|GainNode/.test(Object.prototype.toString.call(v)),
    isKit = v => !!v && typeof v === 'object' && Object.values(v).some(isSound); // a mixer with its sounds
  function pack(root) {
    const place = new Map(),
      all = [];
    const one = v => {
      if (v === undefined) return { u: 1 };
      if (typeof v === 'number' && !Number.isFinite(v)) return { n: String(v) };
      if (typeof v === 'function') return v.seedNow ? { r: v.seedNow() } : LEFT_OUT;
      if (v === null || typeof v !== 'object') return v;
      if (place.has(v)) return { o: place.get(v) };
      const kind = Object.getPrototypeOf(v),
        plain = kind === Object.prototype || kind === null;
      if (!plain && !Array.isArray(v) && !(v instanceof Set) && !(v instanceof Map) && !ArrayBuffer.isView(v))
        return LEFT_OUT;
      const count = all.length;
      place.set(v, count);
      all.push(null);
      if (Array.isArray(v))
        all[count] = ['a', Array.from(v, one).filter(x => x !== LEFT_OUT)]; // sparks in the air
      else if (v instanceof Set) all[count] = ['s', [...v].map(one)];
      else if (v instanceof Map) all[count] = ['m', [...v].map(([a, b]) => [one(a), one(b)])];
      else if (plain)
        all[count] = [
          'o',
          Object.fromEntries(
            Object.entries(v).map(([k, x]) => [k, !count && (k === 'net' || isKit(x)) ? LEFT_OUT : one(x)]),
          ),
        ];
      else all[count] = [v.constructor.name, Array.from(v)];
      return { o: count };
    };
    one(root);
    return all;
  }
  function unpack(all, root) {
    const made = all.map(([kind, x], id) =>
      !id
        ? root
        : kind === 'a'
          ? []
          : kind === 'o'
            ? {}
            : kind === 's'
              ? new Set()
              : kind === 'm'
                ? new Map()
                : new window[kind](x),
    );
    const one = v => {
      if (v === null || typeof v !== 'object') return v;
      if ('o' in v) return made[v.o];
      if ('n' in v) return Number(v.n);
      return 'r' in v ? arcRng(v.r) : undefined;
    };
    all.forEach(([kind, x], id) => {
      const v = made[id];
      if (kind === 'a') x.forEach(y => v.push(one(y)));
      else if (kind === 's') x.forEach(y => v.add(one(y)));
      else if (kind === 'm') x.forEach(([a, b]) => v.set(one(a), one(b)));
      else if (kind === 'o') for (const k of Object.keys(x)) v[k] = one(x[k]);
    });
  }

  /*
   * Runs remember moments (when a sign came up) on the page's clock, which starts at zero again after a refresh.
   * While a kept run goes on, the clock goes on too.
   */
  const clock = { now: performance.now.bind(performance), frame: window.requestAnimationFrame.bind(window), ahead: 0 };
  function clockFrom(moment) {
    clock.ahead = Math.max(0, moment - clock.now());
    performance.now = () => clock.now() + clock.ahead;
    window.requestAnimationFrame = draw => clock.frame(t => draw(t + clock.ahead));
  }
  function clockAsUsual() {
    if (!clock.ahead) return;
    clock.ahead = 0;
    delete performance.now;
    window.requestAnimationFrame = clock.frame;
  }

  /* ---- keeping ---- */
  const EXTRAS = ['rsm', 'qbm', 'dn']; // a season match, a restaurant's level
  const twoPhones = run => EXTRAS.some(k => run[k] && (run[k].role || run[k].mode === 'live')),
    LIVE_MS = 6e5; // the other player does not wait longer than this
  /* On two phones the host runs the match, so it is kept there. A race goes on without the phone that left. */
  const isKept = run => {
    if (run.kl) return false;
    if (!twoPhones(run)) return true;
    const { net, ph, phase } = run.S;
    return !!net && net.role === 'host' && !['lobby', 'count'].includes(ph || phase);
  };
  /* does this run keep the round menu button? The others stop from the X */
  const ownMenu = run =>
    run.key === 'diner' || run.gid === 'arcparty' || !!run.kl || EXTRAS.some(k => run[k]) || !!(run.S && run.S.own);
  function save() {
    const run = ARS;
    if (!run || !run.on || !run.S || run.S.over || run.done || run.gid === 'arcparty') return;
    if (!isKept(run)) return;
    const began = clock.now(),
      { gid, key, counts, seed } = run,
      kept = { gid, key, counts, seed };
    for (const k of EXTRAS) if (run[k]) kept[k] = run[k];
    try {
      const text = JSON.stringify({
        at: Date.now(),
        place: gid + (practice ? '|bot' : ''),
        clock: performance.now(),
        run: kept,
        S: pack(run.S),
      });
      Saved.set(SLOT, text);
      mine = true;
    } catch (error) {
      report(error);
      forget();
    }
    slow = clock.now() - began > SLOW_MS;
  }
  function forget() {
    mine = false;
    Saved.remove(SLOT);
  }
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => document.hidden && save());
  setInterval(() => {
    if (ARS && !ARS.S) return;
    if (ARS && !ARS.S.over) {
      if (!slow && !ARS.hold) save();
      return;
    }
    if (mine) forget(); // finished, or left on purpose
    if (!ARS) clockAsUsual();
  }, EVERY_MS);

  /* ---- coming back ---- */
  /* the game of a kept run is about to open: open it in the run */
  function open(game) {
    const kept = Saved.json(SLOT, null);
    if (!kept || kept.run.gid !== game.id || kept.run.key !== game.type || ARS) return;
    if (twoPhones(kept.run) && Date.now() - kept.at > LIVE_MS) return forget();
    if (kept.run.counts && (game.status !== 'active' || (game.res && game.res[me]))) return forget(); // it was finished elsewhere
    if (game.own && !OwnSongs.here(game)) {
      // a song of your own is still on this phone, but it has to be read again first
      return OwnSongs.fetch(game).then(found => {
        const now = cur();
        if (!now || now.id !== game.id || ARS) return;
        if (!found) return forget();
        open(now);
        render();
      });
    }
    ARS = { ...kept.run, on: true, kept };
  }
  /* run.S is a fresh run: it becomes the kept one (the same object, its sounds already look after it) */
  function fill(run) {
    const { kept, S: state } = run,
      game = ARC[run.key];
    mine = true;
    try {
      clockFrom(kept.clock);
      const own = { ...state },
        [, top] = kept.S[0];
      for (const k of Object.keys(state)) delete state[k];
      unpack(kept.S, state);
      for (const k of Object.keys(top)) if (top[k] && top[k].x && own[k] && !isPicture(own[k])) state[k] = own[k];
      state.H = run.H;
      if ('A0' in state) state.A0 = null; // the song finds its place again from S.t
      if (game.again) game.again(state);
      run.hold = 1;
    } catch (error) {
      report(error); // a fresh run is a fair second best
      delete run.kept;
      run.S = arcFresh(run);
      forget();
    }
  }
  /* "Keep playing", then 3, 2, 1: nobody is ready the moment a page opens */
  function cover(host) {
    if (host.querySelector('.arcback')) return;
    const page = document.createElement('div');
    page.className = 'arcback';
    page.innerHTML =
      '<div><b>Welcome back</b><span>Your game is just as you left it.</span><button class="btn">Keep playing</button></div>';
    host.appendChild(page);
    page.addEventListener('pointerdown', event => event.stopPropagation());
    page.querySelector('button').addEventListener('click', goOn);
  }
  /* call it from a tap: sound and tilt may only start from one */
  function goOn() {
    const run = ARS,
      game = run && ARC[run.key],
      covers = () => document.querySelectorAll('.arcback');
    if (!run || !run.hold) return covers().forEach(cover => cover.remove());
    sharedAudio();
    if (game.wake) game.wake(run.S);
    const host = document.getElementById('archost');
    if (host && !covers().length) host.insertAdjacentHTML('beforeend', '<div class="arcback"></div>');
    let n = 3;
    const count = () => {
      if (ARS !== run) return;
      if (!n) {
        run.hold = 0;
        delete run.kept;
        covers().forEach(cover => cover.remove());
        if (game.goOn) game.goOn(run.S);
        return;
      }
      for (const cover of covers()) cover.innerHTML = `<i>${n}</i>`;
      playEffect('tick', { pitch: 0.9 });
      n--;
      setTimeout(count, COUNT_MS);
    };
    count();
  }

  /* ---- a break: the way out holds the run still ---- */
  /* a run with its own rules for stopping (a season match, a race on two phones, a restaurant) keeps its own menu */
  const canPause = () =>
    !!ARS && ARS.on && !!ARS.S && !ARS.S.over && !ARS.S.own && !ownMenu(ARS) && !!document.getElementById('arccv');
  function pause() {
    ARS.hold = 1;
    const sound = sharedAudio();
    if (sound && sound.state === 'running') sound.suspend();
  }
  /*
   * A call, a message, another app: the run stands still at once, and after more than a moment away it asks
   * "Keep playing" and counts 3, 2, 1. A run that already stands still (the X was open) stays as it is.
   */
  const MOMENT_MS = 1000;
  let left = null; // the run that was left, and when
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (!canPause() || ARS.hold) return;
      left = { run: ARS, at: Date.now() };
      pause();
      return;
    }
    const host = document.getElementById('archost'),
      back = left;
    left = null;
    if (!back || ARS !== back.run || !ARS.hold || !host) return;
    if (Date.now() - back.at > MOMENT_MS) return cover(host);
    ARS.hold = 0;
    for (const page of document.querySelectorAll('.arcback')) page.remove();
    sharedAudio();
  });
  return { open, fill, cover, save, ownMenu, canPause, pause, goOn };
})();
