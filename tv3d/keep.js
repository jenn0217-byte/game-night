/* Keeps a one-phone game through a refresh or a closed tab. The rules only depend on what goes into them: taps, timers, the clock and the dice. Those are written down in order, and after a refresh the same list is played through the rules again, which gives back exactly the same game. const keep = LaviKeep('tvbowl'); keep.on('tap', m => G.input(st, ME, m, ctx)); what each kind of event does keep.do('tap', m); write it down, then do it keep.after(ms, fn), keep.cancel(id) timers that survive too keep.out(fn) drawing and sound: real clock and dice, silent while catching up keep.start(head) / keep.resume(stateOf) / keep.end */
(function () {
  'use strict';
  const SLOT = 'lavi-keep',
    MAX_AGE = 30 * 60e3,
    MAX_SIZE = 600e3,
    SAVE_EVERY = 1500;
  const real = {
    now: Date.now.bind(Date),
    random: Math.random,
    si: window.setInterval.bind(window),
    ci: window.clearInterval.bind(window),
    st: window.setTimeout.bind(window),
    ct: window.clearTimeout.bind(window),
  };
  let shift = 0; // how long the game was away, so its clock carries on where it stopped
  const clock = () => real.now() - shift;
  Date.now = clock;

  function dice(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const sum = o => {
    let s;
    try {
      s = JSON.stringify(o) || '';
    } catch (_) {
      return 0;
    }
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i);
    return h >>> 0;
  };
  const brief = o => {
    const g = (o && o.st) || {};
    return JSON.stringify([g.phase, g.round, g.cur, g.turn, g.scores]);
  }; // the parts a player would notice
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(SLOT));
    } catch (_) {
      return null;
    }
  };
  const drop = () => {
    try {
      localStorage.removeItem(SLOT);
    } catch (error) {
      report(error);
    }
  };

  const last = game => {
    const s = read();
    return s && s.game === game && new Date().getTime() - s.at < MAX_AGE ? s.head : null;
  };
  window.LaviKeep = function (game) {
    const does = {},
      timers = new Map();
    let head = null,
      prev = 0,
      done = false,
      tail = [],
      log = '',
      n = 0,
      ids = 0,
      busy = false,
      replaying = false,
      savedAt = 0,
      state = null;

    function inside(at, fn) {
      // the clock stands still and the dice are known while the rules run
      const was = [
        Date.now,
        Math.random,
        window.setInterval,
        window.clearInterval,
        window.setTimeout,
        window.clearTimeout,
      ];
      busy = true;
      Date.now = () => at;
      Math.random = dice(head.seed ^ Math.imul(n, 0x9e3779b9));
      window.setInterval = (f, ms) => add(f, ms, true);
      window.setTimeout = (f, ms) => add(f, ms);
      window.clearInterval = window.clearTimeout = cancel;
      let r;
      try {
        r = fn();
      } catch (e) {
        if (!replaying) console.error(e);
      }
      try {
        while (tail.length) tail.shift()();
        return r;
      } catch (e) {
        console.error(e);
      } finally {
        [Date.now, Math.random, window.setInterval, window.clearInterval, window.setTimeout, window.clearTimeout] = was;
        busy = false;
      }
    }
    function event(at, kind, data) {
      n++;
      return inside(at, () => {
        if (kind !== 't') return does[kind](data);
        const t = timers.get(data);
        if (!t) return;
        if (t.every) t.due = at + t.ms;
        else timers.delete(data);
        t.fn();
      });
    }
    function run(kind, data) {
      if (busy) return does[kind](data);
      if (!head) return;
      const at = clock();
      if (!done && log.length < MAX_SIZE)
        log += ',' + JSON.stringify(data === undefined ? [at - prev, kind] : [at - prev, kind, data]);
      prev = at;
      const r = event(at, kind, data);
      if (at - savedAt > SAVE_EVERY) save();
      return r;
    }
    function arm(id) {
      const t = timers.get(id);
      t.h = real.st(
        () => {
          if (timers.get(id) !== t) return;
          const every = t.every;
          run('t', id);
          if (every && timers.get(id) === t) arm(id);
        },
        Math.max(0, t.due - clock()),
      );
    }
    function add(fn, ms, every) {
      const id = ++ids;
      ms = +ms || 0;
      timers.set(id, { fn, ms, due: Date.now() + ms, every });
      if (!replaying) arm(id);
      return id;
    }
    function cancel(id) {
      const t = timers.get(id);
      if (t) {
        real.ct(t.h);
        timers.delete(id);
      }
    }

    function save() {
      if (!head || done || replaying) return;
      if (log.length >= MAX_SIZE) return drop();
      savedAt = clock();
      const s = state && state();
      try {
        localStorage.setItem(
          SLOT,
          JSON.stringify({
            game,
            head,
            end: savedAt,
            at: new Date().getTime(),
            brief: brief(s),
            sum: sum(s),
            log: '[' + log.slice(1) + ']',
          }),
        );
      } catch (_) {
        drop();
      }
    }
    addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save();
    });

    return {
      on(kind, fn) {
        does[kind] = fn;
      },
      do: run,
      after: (ms, fn) => add(fn, ms),
      cancel,
      save,
      later(fn) {
        busy ? tail.push(fn) : fn();
      }, // right after the rules have finished this step
      out(fn) {
        if (replaying) return;
        if (!busy) return fn();
        const was = [
          Date.now,
          Math.random,
          window.setInterval,
          window.clearInterval,
          window.setTimeout,
          window.clearTimeout,
        ];
        Date.now = clock;
        Math.random = real.random;
        window.setInterval = real.si;
        window.clearInterval = real.ci;
        window.setTimeout = real.st;
        window.clearTimeout = real.ct;
        try {
          return fn();
        } finally {
          [Date.now, Math.random, window.setInterval, window.clearInterval, window.setTimeout, window.clearTimeout] =
            was;
        }
      },
      get replaying() {
        return replaying;
      },
      start(h, stateOf) {
        for (const id of [...timers.keys()]) cancel(id);
        state = stateOf;
        head = Object.assign({}, h, { seed: (real.random() * 4294967296) >>> 0 });
        log = '';
        done = false;
        tail = [];
        n = ids = 0;
        prev = clock();
        savedAt = prev;
        head.t0 = prev;
        drop();
        run('start', h);
      },
      resume(stateOf) {
        // true when the same game is back
        const s = read();
        drop();
        let list;
        try {
          list = JSON.parse(s.log);
        } catch (_) {
          return false;
        }
        head = s.head;
        state = stateOf;
        replaying = true;
        let at = head.t0;
        for (const [dt, kind, data] of list) {
          at += dt;
          event(at, kind, data);
        }
        replaying = false;
        const now = stateOf(),
          same = brief(now) === s.brief;
        window.keptExactly = sum(now) === s.sum;
        if (!same) {
          for (const id of [...timers.keys()]) cancel(id);
          head = null;
          return false;
        }
        shift = real.now() - s.end;
        prev = at;
        log = s.log.slice(1, -1);
        log = log && ',' + log;
        for (const id of timers.keys()) arm(id);
        real.st(save, 4000);
        return true;
      },
      /* how long this game has been played, without the time it was away */
      played: () => (head ? Math.max(0, clock() - head.t0) : 0),
      done() {
        done = true;
        drop();
      }, // the game is over: nothing left to keep, but its last timers still run
      end() {
        head = null;
        for (const id of [...timers.keys()]) cancel(id);
        drop();
      },
    };
  };
  window.LaviKeep.last = last;
})();
