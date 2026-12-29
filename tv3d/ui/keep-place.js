/* Made by tools/one-phone-screens.js from public/ui/keep-place.js. Do not edit here. */
/*
 * Some games move on the screen itself (Sled Race, Chimney Drop, Retro Bowl...). When that screen opens again in the
 * middle of a game, the game carries on from here instead of from the start.
 *   const place = KeepPlace('sled', { skip: ['segs'], inside: ['S'] });
 *   place.back(gid, G);   fills a fresh G with the kept one (true when there was one)
 *   place.keep(gid, G);   called on every picture; written down once a second and when the page goes away
 * skip = parts a fresh game already has right. inside = parts that other code holds on to, so they are filled, not replaced.
 * Functions and pictures can't be written down: those stay the fresh game's own.
 */
window.KeepPlace = (() => {
  'use strict';
  const SLOT = 'lavi-place',
    EVERY_MS = 1000,
    SLOW_MS = 6, // a game that takes longer to write down is written less often
    MAX_AGE = 30 * 60e3,
    LISTS = { a: () => [], s: () => new Set(), m: () => new Map(), o: () => ({}) },
    LEFT_OUT = { x: 1 };

  /* every object once, by number, so two names for the same thing still are the same thing afterwards */
  function pack(root, skip) {
    const place = new Map(),
      all = [];
    const one = v => {
      if (v === undefined) return { u: 1 };
      if (typeof v === 'number' && !Number.isFinite(v)) return { n: String(v) };
      if (typeof v === 'function') return LEFT_OUT;
      if (v === null || typeof v !== 'object') return v;
      if (place.has(v)) return { o: place.get(v) };
      const kind = Object.getPrototypeOf(v),
        plain = kind === Object.prototype || kind === null;
      if (!plain && !Array.isArray(v) && !(v instanceof Set) && !(v instanceof Map) && !ArrayBuffer.isView(v))
        return LEFT_OUT;
      const id = all.length;
      place.set(v, id);
      all.push(null);
      if (Array.isArray(v)) all[id] = ['a', Array.from(v, one)];
      else if (v instanceof Set) all[id] = ['s', [...v].map(one)];
      else if (v instanceof Map) all[id] = ['m', [...v].map(([a, b]) => [one(a), one(b)])];
      else if (plain) {
        const entries = Object.entries(v).filter(([k]) => v !== root || !skip.includes(k));
        all[id] = ['o', Object.fromEntries(entries.map(([k, x]) => [k, one(x)]))];
      } else all[id] = [v.constructor.name, Array.from(v)];
      return { o: id };
    };
    one(root);
    return all;
  }

  function unpack(all, root, { skip, inside }) {
    const made = all.map(([kind, x]) => (LISTS[kind] ? LISTS[kind]() : new window[kind](x))),
      fresh = [root]; // what a fresh game has in the same place
    made[0] = root;
    const meet = (v, own) => {
      if (v && typeof v === 'object' && 'o' in v && v.o && !fresh[v.o] && own && typeof own === 'object')
        fresh[v.o] = own;
    };
    for (const k of inside) {
      const id = (all[0][1][k] || {}).o;
      if (id && root[k]) made[id] = fresh[id] = root[k];
    }
    all.forEach(([kind, x], id) => {
      const own = fresh[id];
      if (!own) return;
      if (kind === 'a') x.forEach((v, i) => meet(v, own[i]));
      if (kind === 'o') for (const k of Object.keys(x)) meet(x[k], own[k]);
    });
    const one = v => {
      if (v === null || typeof v !== 'object') return v;
      if ('o' in v) return made[v.o];
      return 'n' in v ? Number(v.n) : undefined;
    };
    all.forEach(([kind, x], id) => {
      const v = made[id],
        own = fresh[id];
      if (kind === 'a') x.forEach((y, i) => v.push(y === null || !y.x ? one(y) : own && own[i]));
      else if (kind === 's') x.forEach(y => v.add(one(y)));
      else if (kind === 'm') x.forEach(([a, b]) => v.set(one(a), one(b)));
      else if (kind === 'o') {
        if (v === own) for (const k of Object.keys(v)) if (!(k in x) && !(id === 0 && skip.includes(k))) delete v[k];
        for (const k of Object.keys(x)) {
          const rule = own && Object.getOwnPropertyDescriptor(own, k);
          if (rule && rule.get) {
            if (v !== own) Object.defineProperty(v, k, rule); // worked out from the rest
          } else if (x[k] && x[k].x) {
            if (own && own[k] !== undefined) v[k] = own[k];
          } else v[k] = one(x[k]);
        }
      }
    });
  }

  let current = null; // { game, gid, state, skip }
  function write() {
    if (!current) return;
    const { game, gid, state, skip } = current,
      began = performance.now();
    try {
      localStorage.setItem(SLOT, JSON.stringify({ game, gid, at: Date.now(), clock: began, all: pack(state, skip) }));
    } catch (error) {
      report(error); // no room on this screen: the game goes on without it
      localStorage.removeItem(SLOT);
    }
    const took = performance.now() - began;
    current.next = began + (took > SLOW_MS ? took * 200 : EVERY_MS);
  }
  addEventListener('pagehide', write);

  return (game, { skip = [], inside = [] } = {}) => ({
    back(gid, state) {
      try {
        const kept = JSON.parse(localStorage.getItem(SLOT));
        if (!kept || kept.game !== game || kept.gid !== gid || Date.now() - kept.at > MAX_AGE) return false;
        unpack(kept.all, state, { skip, inside });
        return { clock: performance.now() - kept.clock }; // add this to moments on the page's clock
      } catch (error) {
        report(error);
        return false;
      }
    },
    keep(gid, state) {
      if (!current || current.state !== state) current = { game, gid, state, skip, next: 0 };
      if (performance.now() >= current.next) write();
    },
    done() {
      if (!current) return;
      current = null;
      localStorage.removeItem(SLOT);
    },
  });
})();
