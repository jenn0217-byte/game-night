/* Made by tools/one-phone-rules.js from server/games/tvsea.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Sea Battle on the TV, 2-5 players. Everyone hides a fleet; every volley each player secretly picks
// 3 shots on any rivals' seas from their phone, then the TV fires them all one by one (splash, hit, sunk). A fleet that is
// all sunk is out; the last fleet afloat wins. Same ship rules as the phone game (ships never touch, even at the corners).
// Ties: fleets sunk in the same volley share their place; if the last ones go down together it's a tie.
'use strict';
const num = (v, lo, hi, d) => {
  v = +v;
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
};
const FLEETS = { 7: [3, 2, 2, 1, 1], 8: [4, 3, 2, 2, 1, 1], 10: [4, 3, 3, 2, 2, 2, 1, 1, 1, 1] };
const SPV = 3,
  AIM_MS = 30000,
  PLACE_MS = 45000,
  PLACE_ONE_PHONE_MS = 90000,
  MAXV = 60,
  shotMs = st => (st.P.length > 3 ? 700 : 950);
function fleet(n, r) {
  const sizes = FLEETS[n];
  for (;;) {
    const block = new Set(),
      ships = [];
    let ok = true;
    for (const s of sizes) {
      let placed = false;
      for (let t = 0; t < 400 && !placed; t++) {
        const h = r() < 0.5,
          rr = Math.floor(r() * (h ? n : n - s + 1)),
          cc = Math.floor(r() * (h ? n - s + 1 : n));
        const cells = Array.from({ length: s }, (_, k) => (h ? rr * n + cc + k : (rr + k) * n + cc));
        if (cells.some(x => block.has(x))) continue;
        cells.forEach(x => {
          const a = Math.floor(x / n),
            b = x % n;
          for (let i = -1; i <= 1; i++)
            for (let j = -1; j <= 1; j++) {
              const a2 = a + i,
                b2 = b + j;
              if (a2 >= 0 && a2 < n && b2 >= 0 && b2 < n) block.add(a2 * n + b2);
            }
        });
        ships.push(cells);
        placed = true;
      }
      if (!placed) {
        ok = false;
        break;
      }
    }
    if (ok) return ships;
  }
}
const around = (cells, n) => {
  const o = new Set();
  cells.forEach(x => {
    const a = Math.floor(x / n),
      b = x % n;
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const a2 = a + i,
          b2 = b + j;
        if (a2 >= 0 && a2 < n && b2 >= 0 && b2 < n) o.add(a2 * n + b2);
      }
  });
  cells.forEach(x => o.delete(x));
  return o;
};
const alive = st => st.P.filter(s => !st.out[s]);
// cells nobody needs to shoot: already shot, or next to a sunk ship (ships never touch)
function known(st, t) {
  const k = new Set(Object.keys(st.marks[t]).map(Number));
  (st.sunkCells[t] || []).forEach(s => around(s, st.n).forEach(x => k.add(x)));
  return k;
}
const lined = (hits, c, n) => +[1, -1, n, -n].some(d => hits.includes(c + d));
// the open cells where most of the ships still afloat could lie, from what everyone can see
function likely(st, t, K, open) {
  const left = FLEETS[st.n].slice();
  for (const s of st.sunkCells[t] || []) left.splice(left.indexOf(s.length), 1);
  const n = st.n,
    w = {};
  for (const len of left)
    for (let i = 0; i < n; i++)
      for (let j = 0; j + len <= n; j++)
        for (const c of [k => i * n + j + k, k => (j + k) * n + i]) {
          const cells = Array.from({ length: len }, (_, k) => c(k));
          if (!cells.some(x => K.has(x))) for (const x of cells) w[x] = (w[x] || 0) + 1;
        }
  const top = Math.max(0, ...open.map(c => w[c] || 0));
  return open.filter(c => (w[c] || 0) >= top * 0.85);
}
function autoPicks(st, s, r, level) {
  // a sensible shot for a phone that ran out of time: finish a burning ship first, else a random open cell
  const P = (st.picks[s] = st.picks[s] || []),
    rivals = alive(st).filter(x => x !== s);
  if (!rivals.length) return;
  let guard = 0;
  while (P.length < SPV && guard++ < 50) {
    let pick = null;
    if (r() >= ({ easy: 0.85, hard: 0 }[level] ?? 0.12))
      for (const t of rivals) {
        // next to a hit that isn't sunk yet
        const K = known(st, t),
          hits = Object.keys(st.marks[t])
            .map(Number)
            .filter(c => st.marks[t][c] === 1 && !(st.sunkCells[t] || []).some(sh => sh.includes(c)));
        if (level === 'hard') hits.sort((a, b) => lined(hits, b, st.n) - lined(hits, a, st.n)); // two hits in a row: carry on along that line
        for (const h of hits) {
          const a = Math.floor(h / st.n),
            b = h % st.n;
          const ways = [
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, 0],
          ];
          if (level === 'hard')
            ways.sort((p, q) => +hits.includes(h - q[0] * st.n - q[1]) - +hits.includes(h - p[0] * st.n - p[1]));
          for (const [i, j] of ways) {
            const a2 = a + i,
              b2 = b + j,
              c = a2 * st.n + b2;
            if (a2 >= 0 && a2 < st.n && b2 >= 0 && b2 < st.n && !K.has(c) && !P.some(p => p.t === t && p.c === c)) {
              pick = { t, c };
              break;
            }
          }
          if (pick) break;
        }
        if (pick) break;
      }
    if (!pick) {
      const t = rivals[Math.floor(r() * rivals.length)],
        K = known(st, t),
        open = [];
      for (let c = 0; c < st.n * st.n; c++) if (!K.has(c) && !P.some(p => p.t === t && p.c === c)) open.push(c);
      const from = level === 'hard' ? likely(st, t, K, open) : open;
      // hard: no ship hides from every second square
      if (from.length) pick = { t, c: from[Math.floor(r() * from.length)] };
    }
    if (pick) P.push(pick);
    else break;
  }
}
function place(st, ctx) {
  const ms = ctx.onePhone ? PLACE_ONE_PHONE_MS : PLACE_MS;
  st.phase = 'place';
  st.dl = Date.now() + ms;
  st.ready = {};
  ctx.cancel(st.tm);
  st.tm = ctx.after(ms, () => aim(st, ctx));
}
function aim(st, ctx) {
  st.volley++;
  st.phase = 'aim';
  st.picks = {};
  st.locked = {};
  st.reveal = null;
  const anyOn = alive(st).some(s => ctx.isOn(s)),
    ms = anyOn ? AIM_MS : 3000;
  st.dl = Date.now() + ms;
  ctx.cancel(st.tm);
  st.tm = ctx.after(ms, () => resolve(st, ctx));
}
function resolve(st, ctx) {
  if (st.phase !== 'aim') return;
  const r = ctx.rng || Math.random,
    A = alive(st);
  A.forEach(s => {
    if ((st.picks[s] || []).length < SPV) autoPicks(st, s, r, ctx.isBot && ctx.isBot(s) ? ctx.level : 'normal');
  });
  // interleave: everyone's 1st shot, then everyone's 2nd...
  const order = [];
  for (let k = 0; k < SPV; k++)
    A.forEach(s => {
      const p = (st.picks[s] || [])[k];
      if (p) order.push({ by: s, t: p.t, c: p.c, auto: !st.locked[s] });
    });
  if (ctx.onePhone && st.P.length === 2) order.sort((a, b) => st.P.indexOf(a.by) - st.P.indexOf(b.by)); // one phone: your three shots, then theirs
  const out = [],
    sunkNow = new Set();
  for (const o of order) {
    const t = o.t,
      m = st.marks[t];
    if (m[o.c] != null) {
      out.push(Object.assign(o, { r: m[o.c], dup: 1 }));
      continue;
    }
    const ship = st.fleet[t].findIndex(sh => sh.includes(o.c));
    m[o.c] = ship >= 0 ? 1 : 0;
    o.r = m[o.c];
    st.shots[o.by] = (st.shots[o.by] || 0) + 1;
    if (ship >= 0) {
      st.hits[o.by] = (st.hits[o.by] || 0) + 1;
      const sh = st.fleet[t][ship];
      if (sh.every(c => m[c] === 1)) {
        st.sunkCells[t].push(sh);
        o.sunk = sh;
        st.sank[o.by] = (st.sank[o.by] || 0) + 1;
        st.scores[o.by] = st.sank[o.by];
        if (st.sunkCells[t].length === st.fleet[t].length && !st.out[t]) {
          st.out[t] = st.volley;
          o.out = 1;
          sunkNow.add(t);
        }
      }
    }
    out.push(o);
  }
  st.reveal = out;
  st.phase = 'reveal';
  st.rt0 = Date.now() + 600;
  const ms = 600 + out.length * shotMs(st) + 2200;
  st.dl = Date.now() + ms;
  const left = alive(st);
  st.tm = ctx.after(ms, () => {
    if (left.length <= 1 || st.volley >= MAXV) end(st, ctx);
    else aim(st, ctx);
  });
}
function end(st, ctx) {
  st.phase = 'end';
  st.dl = 0;
  const P = st.P,
    left = alive(st);
  // places: still afloat first (by ships left), then by the volley they went down (later = better); same volley shares
  const key = s =>
    st.out[s]
      ? [0, st.out[s], 0]
      : [1, st.fleet[s].length - st.sunkCells[s].length, st.fleet[s].flat().filter(c => st.marks[s][c] !== 1).length];
  const cmp = (a, b) => {
    const x = key(a),
      y = key(b);
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return y[i] - x[i];
    return 0;
  };
  const rank = [...P].sort(cmp),
    top = rank.filter(s => cmp(s, rank[0]) === 0);
  st.rank = rank;
  st.place = {};
  rank.forEach((s, i) => {
    st.place[s] = i && cmp(s, rank[i - 1]) === 0 ? st.place[rank[i - 1]] : i + 1;
  });
  st.scores = {};
  P.forEach(s => {
    st.scores[s] = st.out[s] || st.volley + 1;
  }); // podium: volleys each fleet lasted (orders like the places)
  const w = top.length === 1 ? top[0] : 'tie',
    nm = s => (ctx.names || {})[s] || s;
  const sum =
    w === 'tie'
      ? left.length
        ? 'Fleets tied'
        : `The last fleets sank together in volley ${st.volley}`
      : `${nm(w)}'s fleet is the last afloat`;
  const hl = [];
  const most = (o, t, f) => {
    const s = P.filter(x => o[x]).sort((a, b) => o[b] - o[a])[0];
    if (s) hl.push({ s, t, v: f ? f(s) : String(o[s]) });
  };
  most(st.sank, 'Ships sunk');
  const acc = {};
  P.forEach(s => {
    if ((st.shots[s] || 0) >= 6) acc[s] = Math.round(((st.hits[s] || 0) / st.shots[s]) * 100);
  });
  most(acc, 'Sharpshooter', s => acc[s] + '%');
  ctx.finish(w, sum, hl);
}
module.exports = {
  key: 'tvsea',
  title: 'Sea Battle',
  icon: '🚢',
  cat: 'Board',
  min: 2,
  max: 5,
  hideHost: true,
  blurb:
    "Hide your fleet and hunt everyone else's. Pick 3 shots a volley on your phone, then watch them land on the TV. Last fleet afloat wins.",
  FLEETS,
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 5),
      sv = (ctx.saved.seen && ctx.saved.seen.tvsea) || {};
    const z = v => Object.fromEntries(P.map(s => [s, typeof v === 'function' ? v() : v]));
    return {
      P,
      phase: 'setup',
      n: FLEETS[sv.n] ? +sv.n : P.length > 3 ? 7 : 8,
      volley: 0,
      fleet: {},
      marks: z(() => ({})),
      sunkCells: z(() => []),
      out: {},
      ready: {},
      picks: {},
      locked: {},
      shots: {},
      hits: {},
      sank: {},
      scores: z(0),
      reveal: null,
      dl: 0,
      opts: o,
    };
  },
  gone(st, s, ctx) {
    if (!st.P.some(x => ctx.isOn(x))) return; // the others don't wait for someone who left
    if (st.phase === 'place' && st.P.every(x => st.ready[x] || !ctx.isOn(x))) {
      ctx.cancel(st.tm);
      st.dl = Date.now() + 1200;
      st.tm = ctx.after(1200, () => aim(st, ctx));
    } else if (st.phase === 'aim' && alive(st).every(x => st.locked[x] || !ctx.isOn(x)) && st.dl - Date.now() > 800) {
      ctx.cancel(st.tm);
      st.dl = Date.now() + 800;
      st.tm = ctx.after(800, () => resolve(st, ctx));
    }
  },
  input(st, s, m, ctx) {
    if (!s) {
      if (m.a === 'say' && m.text) ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 120));
      return;
    }
    if (!st.P.includes(s)) return;
    const r = ctx.rng || Math.random;
    if (st.phase === 'setup') {
      if (s !== st.P[0]) return;
      if (m.a === 'n' && FLEETS[m.v]) {
        st.n = +m.v;
        ctx.saved.seen.tvsea = { n: st.n };
        ctx.persist();
      }
      if (m.a === 'go') {
        st.P.forEach(x => {
          st.fleet[x] = fleet(st.n, r);
        });
        place(st, ctx);
      }
      return;
    }
    if (st.phase === 'place') {
      if (m.a === 'shuf' && !st.ready[s]) st.fleet[s] = fleet(st.n, r);
      if (m.a === 'mv' && !st.ready[s]) {
        // drag a ship or turn it: same rules as the shuffle, ships never touch
        const F = st.fleet[s],
          n = st.n,
          i = m.i | 0,
          len = F[i] && F[i].length,
          r = m.r | 0,
          c = m.c | 0,
          across = !!m.h;
        if (!len || r < 0 || c < 0 || r + (across ? 1 : len) > n || c + (across ? len : 1) > n) return;
        const to = Array.from({ length: len }, (_, k) => (across ? r * n + c + k : (r + k) * n + c));
        const near = (x, y) => Math.abs(Math.floor(x / n) - Math.floor(y / n)) < 2 && Math.abs((x % n) - (y % n)) < 2;
        if (F.some((ship, k) => k !== i && ship.some(x => to.some(y => near(x, y))))) return;
        F[i] = to;
        return;
      }
      if (m.a === 'ready') {
        st.ready[s] = 1;
        if (st.P.every(x => st.ready[x] || !ctx.isOn(x))) {
          ctx.cancel(st.tm);
          st.dl = Date.now() + 1200;
          st.tm = ctx.after(1200, () => aim(st, ctx));
        }
      }
      return;
    }
    if (st.phase !== 'aim' || st.out[s] || st.locked[s]) return;
    const P = (st.picks[s] = st.picks[s] || []);
    if (m.a === 'pick') {
      const t = String(m.tg || m.t),
        c = Math.round(num(m.c, 0, st.n * st.n - 1, -1));
      if (t === s || !st.P.includes(t) || st.out[t] || c < 0) return;
      const i = P.findIndex(p => p.t === t && p.c === c);
      if (i >= 0) {
        P.splice(i, 1);
        return;
      }
      if (known(st, t).has(c) || P.length >= SPV) return;
      P.push({ t, c });
      return;
    }
    if (m.a === 'fire' && P.length) {
      st.locked[s] = 1;
      if (alive(st).every(x => st.locked[x] || !ctx.isOn(x))) {
        ctx.cancel(st.tm);
        st.dl = Date.now() + 800;
        st.tm = ctx.after(800, () => resolve(st, ctx));
      }
    }
  },
  priv(st, s) {
    return st.fleet[s]
      ? { fleet: st.fleet[s], picks: (st.picks[s] || []).slice(), locked: !!st.locked[s], ready: !!st.ready[s] }
      : null;
  },
  pub(st) {
    const sizes = Object.fromEntries(st.P.map(s => [s, (st.fleet[s] || []).map(x => x.length)]));
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      n: st.n,
      spv: SPV,
      sizes0: FLEETS[st.n],
      volley: st.volley,
      dl: st.dl,
      rt0: st.rt0,
      shotMs: shotMs(st),
      marks: st.marks,
      sunk: st.sunkCells,
      out: st.out,
      ready: st.ready,
      locked: st.locked,
      npick: Object.fromEntries(st.P.map(s => [s, (st.picks[s] || []).length])),
      sizes,
      reveal: st.phase === 'reveal' || st.phase === 'end' ? st.reveal : null,
      scores: st.scores,
      sank: st.sank,
      hits: st.hits,
      shots: st.shots,
      rank: st.rank,
      place: st.place,
      fleetEnd: st.phase === 'end' ? st.fleet : null,
    };
  },
  _t: { fleet, autoPicks, resolve, aim, end, known, FLEETS },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvsea"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvsea"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvsea"})||module.exports})();
