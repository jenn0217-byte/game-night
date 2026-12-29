/* Made by tools/one-phone-rules.js from server/games/tvlife.js. Do not edit here. */
(function(){var module={exports:{}},process={env:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// The Game of Life on the TV, 2 to 6 players. Same board, spaces, careers, salaries, houses and rules as the phone game
// (G.life in the phone app), widened from 2 players to everyone at the table. The TV shows the board, the wheel and every car
// each phone is your own controller: flick the wheel, pick careers, salary, houses, stock and insurance.
'use strict';
const andList = (function(){var module={exports:{}};
/* "Ann, Ben and Mom": names in a sentence, for any number of players */
module.exports = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

;return module.exports})();
const SP = [
  '$-5|Buy textbooks',
  'L|Make the dean’s list',
  '$-10|Spring break trip',
  'L|Join a study group',
  '$+5|Part-time job',
  'J|Haircut|Hair Stylist|5',
  'L|Study abroad',
  '$+10|Win a scholarship',
  'J|New laptop|Computer Designer|10',
  'G|Graduation day',
  'P',
  '$+20|Win a radio contest',
  'L|Adopt a puppy',
  'A|Flat tire|car|10',
  'P',
  'J|Parking ticket|Police Officer|5',
  'L|Run a marathon',
  'J|Concert tickets|Entertainer|10',
  'P',
  'L|Volunteer at a shelter',
  'F|You’re fired!',
  'W|Spin to Win',
  'M|Get married!',
  'J|Honeymoon flight|Pilot|15',
  'P',
  'B|It’s a baby!',
  'L|Plant a garden',
  '$+25|Win a cooking contest',
  'P',
  'D|Taxes due',
  'B|It’s a baby!',
  'L|Family vacation',
  '$+30|Find buried treasure',
  'P',
  'J|Vet bill|Veterinarian|15',
  'H|Buy a house',
  'T|Twins!',
  'P',
  'A|Tornado damage|home|25',
  'L|Coach Little League',
  '$+40|Invent a gadget',
  'P',
  'B|It’s a baby!',
  'N|Night school',
  'W|Spin to Win',
  'P',
  '$+50|Write a best seller',
  'A|Car accident|car|30',
  'L|Learn to skydive',
  'P',
  'B|It’s a baby!',
  'J|Doctor visit|Doctor|20',
  'J|Big game tickets|Pro Athlete|15',
  'P',
  '$+35|Win a game show',
  'J|Lawsuit|Lawyer|25',
  'J|Bridge toll|Engineer|5',
  'P',
  'T|Twins!',
  'J|Car repair|Mechanic|10',
  'J|Newspaper ad|Journalist|5',
  'P',
  'K|Mid-life crisis!',
  'W|Spin to Win',
  '$+60|Stocks soar',
  'P',
  'A|Roof leaks|home|20',
  'J|New phone|Salesperson|10',
  'P',
  'J|Tutoring|Teacher|10',
  'D|Taxes due',
  'L|Tour Europe',
  'P',
  '$+40|Hit the lottery',
  'J|Dinner party|Chef|15',
  'L|Teach a grandkid to fish',
  'P',
  '$+20|Rare stamp',
  'L|Retirement party',
  'R|Retire!',
].map(x => {
  const f = x.split('|'),
    t = f[0][0];
  if (t === 'J') return { t, txt: f[1], job: f[2], amt: +f[3] };
  if (t === 'A') return { t, txt: f[1], ins: f[2], amt: +f[3] };
  return {
    t,
    amt: t === '$' ? +f[0].slice(1) : 0,
    txt: f[1] || (t === 'P' ? 'Pay Day' : t === 'D' ? 'Taxes due' : ''),
  };
});
const COLLEGE = [
  'Doctor',
  'Lawyer',
  'Engineer',
  'Veterinarian',
  'Accountant',
  'Computer Designer',
  'Teacher',
  'Journalist',
];
const CAREER = [
  'Salesperson',
  'Hair Stylist',
  'Mechanic',
  'Police Officer',
  'Entertainer',
  'Pro Athlete',
  'Chef',
  'Pilot',
];
const PAY = {
  Doctor: [95, 120],
  Lawyer: [85, 115],
  Engineer: [75, 100],
  Veterinarian: [70, 95],
  Accountant: [60, 85],
  'Computer Designer': [70, 95],
  Teacher: [45, 65],
  Journalist: [50, 75],
  Salesperson: [40, 65],
  'Hair Stylist': [30, 50],
  Mechanic: [35, 60],
  'Police Officer': [45, 70],
  Entertainer: [40, 80],
  'Pro Athlete': [60, 90],
  Chef: [35, 55],
  Pilot: [55, 85],
};
const HOUSES = [
  ['Mobile Home', 40],
  ['Starter Home', 60],
  ['Condo', 75],
  ['Split-Level', 90],
  ['Farmhouse', 110],
  ['Log Cabin', 130],
  ['Victorian', 150],
  ['Beach House', 200],
  ['Mansion', 300],
];
const TILES = [50, 100, 100, 150, 150, 200, 250, 50, 100, 200, 250, 150, 100, 50, 200];
// how long the TV needs to show a move: spin, drive space by space, then the event card (must match the TV's timings)
const SPIN_MS = 2400,
  TILE_MS = 330,
  CARD_MS = 3000;
const RIG = String(process.env.LIFE_SPINS || '')
  .split(',')
  .filter(Boolean)
  .map(Number); // test hook only: fixed first spins
const S2W_PICK_MS = 20000,
  S2W_SPIN_MS = 1700,
  S2W_PRIZE = 200,
  RET_BONUS = [100, 50, 20, 10, 5, 0];

const money = k => (k < 0 ? '−' : '') + '$' + (Math.abs(k) * 1000).toLocaleString('en-US');
const degree = v => v.path === 'college' || !!v.degree;
const tax = v => (v.career ? Math.max(5, Math.round((v.career[1] * 0.2) / 5) * 5) : 0);
const homeIns = h => (h ? Math.max(10, Math.round((h.buy * 0.15) / 5) * 5) : 0);
const net = v =>
  v.cash + (v.house ? v.house.sale : 0) + (v.tiles || []).reduce((a, b) => a + b, 0) - Math.round(v.loans * 1.25);
const repay = v => {
  if (!v.loans || !v.career) return 0;
  const r = Math.min(v.loans, Math.floor(v.career[1] / 2 / 10) * 10 || 10, Math.floor(Math.max(0, v.cash) / 10) * 10);
  if (r > 0) {
    v.cash -= r;
    v.loans -= r;
  }
  return r;
};
const fix = v => {
  while (v.cash < 0) {
    v.cash += 20;
    v.loans += 20;
  }
};
const mk = () => ({
  pos: null,
  cash: 10,
  loans: 0,
  career: null,
  house: null,
  kids: 0,
  married: 0,
  tiles: [],
  path: null,
  retired: 0,
  stock: 0,
  carIns: 0,
  homeIns: 0,
  degree: 0,
  home2: null,
});

function shuffle(a, r) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const others = (st, s) => st.P.filter(q => q !== s);
const takenJobs = (st, s) =>
  others(st, s)
    .map(q => st.pl[q].career && st.pl[q].career[0])
    .filter(Boolean);
function dealJobs(st, s, r, degOnly) {
  const v = st.pl[s],
    pool = (degOnly ? COLLEGE : degree(v) ? COLLEGE.concat(CAREER) : CAREER).filter(
      j => !takenJobs(st, s).includes(j) && !(v.career && v.career[0] === j),
    );
  return shuffle(pool, r).slice(0, 3);
}
function dealSal(st, s, job, r) {
  const v = st.pl[s],
    [a, b] = PAY[job];
  let deck = Array.from({ length: Math.floor((b - a) / 5) + 1 }, (_, k) => a + k * 5);
  const used = others(st, s)
    .map(q => st.pl[q].career && st.pl[q].career[1])
    .filter(Boolean);
  const d2 = deck.filter(x => !used.includes(x) && !(v.career && v.career[1] === x));
  if (d2.length >= 3) deck = d2; // never another player's salary, while there are enough cards
  return shuffle(deck, r)
    .slice(0, 3)
    .sort((x, y) => x - y);
}
const dealHouses = (st, s, r) =>
  shuffle(
    HOUSES.filter(
      h =>
        !others(st, s).some(q => st.pl[q].house && st.pl[q].house.n === h[0]) &&
        !(st.pl[s].house && st.pl[s].house.n === h[0]),
    ),
    r,
  ).slice(0, 2);
const tile = (v, r) => {
  v.tiles = [...(v.tiles || []), TILES[Math.floor(r() * TILES.length)]];
};

function finishNotes(st, r) {
  // Millionaire Estates: the richest player there, if richer than everyone, takes 4 Life tiles; any other Estates player loses their best 2
  const E = st.P.filter(q => st.pl[q].home2 === 'estates'),
    notes = {};
  if (!E.length) return notes;
  const rich = E.slice().sort((a, b) => st.pl[b].cash - st.pl[a].cash)[0],
    top = Math.max(...st.P.map(q => st.pl[q].cash));
  const sole = st.P.filter(q => st.pl[q].cash === top).length === 1 && st.pl[rich].cash === top;
  E.forEach(q => {
    const v = st.pl[q];
    if (q === rich && sole) {
      v.tiles = [...v.tiles, ...shuffle(TILES, r).slice(0, 4)];
      notes[q] = 'Richest at Millionaire Estates: +4 Life tiles';
    } else {
      const t = v.tiles.slice().sort((a, b) => b - a);
      v.tiles = t.slice(2);
      notes[q] =
        `Millionaire Estates gamble lost: gave back ${Math.min(2, t.length)} Life tile${t.length === 1 ? '' : 's'}`;
    }
  });
  return notes;
}
function end(st, ctx) {
  st.fin = finishNotes(st, ctx.rng);
  st.phase = 'end';
  const sc = Object.fromEntries(st.P.map(q => [q, net(st.pl[q])]));
  st.final = sc;
  const top = Math.max(...Object.values(sc)),
    best = st.P.filter(q => sc[q] === top),
    w = best.length === 1 ? best[0] : 'tie';
  const sorted = st.P.slice().sort((a, b) => sc[b] - sc[a]),
    second = sorted[1] ? sc[sorted[1]] : 0;
  const summary =
    w === 'tie'
      ? `${andList(best.map(q => ctx.names[q]))} tie at ${money(top)}`
      : `${ctx.names[w]} retires richest with ${money(top)}, ${money(top - second)} ahead`;
  const hl = [],
    most = (f, t, fmt) => {
      const k = st.P.slice().sort((a, b) => f(st.pl[b]) - f(st.pl[a]))[0];
      if (k && f(st.pl[k]) > 0) hl.push({ s: k, t, v: fmt(f(st.pl[k])) });
    };
  most(
    v => v.kids,
    'Biggest family',
    n => n + (n === 1 ? ' kid' : ' kids'),
  );
  most(v => (v.tiles || []).length, 'Most Life tiles', String);
  most(v => (v.career ? v.career[1] : 0), 'Top salary', money);
  most(v => (v.house ? v.house.sale : 0), 'Best house', money);
  const sv = (ctx.saved.seen.tvlife = ctx.saved.seen.tvlife || {});
  if (w !== 'tie' && (!sv.best || top > sv.best)) {
    sv.best = top;
    sv.bestBy = ctx.names[w];
  }
  ctx.persist();
  ctx.after(CARD_MS + 2500, () => ctx.finish(w, summary, hl)); // the TV plays the retirement count-up first
}
function nextTurn(st, ctx) {
  st.again = 0;
  st.offer = null;
  if (st.P.every(q => st.pl[q].retired && st.pl[q].home2)) return end(st, ctx);
  const i = st.P.indexOf(st.turn);
  for (let k = 1; k <= st.P.length; k++) {
    const q = st.P[(i + k) % st.P.length];
    if (!st.pl[q].retired) {
      st.turn = q;
      break;
    }
  }
  st.turns++;
  auto(st, ctx);
}
function lockFor(st, ctx, ms) {
  st.busy = 1;
  ctx.cancel(st.busyT);
  st.busyT = ctx.after(ms, () => {
    st.busy = 0;
    auto(st, ctx);
  });
}
// a phone that has dropped off (or a player who walked away from a finished choice) never stalls the table: its turn plays itself after a pause
function auto(st, ctx) {
  ctx.cancel(st.autoT);
  if (st.phase !== 'play' || st.busy) return;
  const o = st.offer;
  if (o && o.k === 's2w') {
    if (st.P.every(p => (o.picks[p] || []).length >= s2wWant(o, p) || !ctx.isOn(p))) return s2wGo(st, ctx);
    return;
  }
  const s = st.turn;
  if (ctx.isOn(s)) return;
  st.autoT = ctx.after(7000, () => {
    if (st.phase !== 'play' || st.busy || st.turn !== s || ctx.isOn(s)) return;
    st.autoBy = s;
    botMove(st, s, ctx);
    st.autoBy = null;
    if (!st.busy && st.turn === s) auto(st, ctx);
  }); // job, then salary: the second pick needs the clock too
}
function botMove(st, s, ctx) {
  const v = st.pl[s];
  if (!v.path) return act(st, s, { a: 'path', v: ctx.rng() < 0.5 ? 'college' : 'career' }, ctx);
  if (st.offer && st.offer.k === 's2w') return; // the pick clock handles it
  if (st.offer) {
    const o = st.offer,
      n = o.k === 'retire' ? 2 : o.k === 'night' ? 2 : (o.o || []).length;
    return act(
      st,
      s,
      {
        a: 'pick',
        i: o.k === 'house' && v.cash < 20 ? -1 : o.k === 'night' ? 1 : Math.floor(ctx.rng() * Math.max(1, n)),
      },
      ctx,
    );
  }
  return act(st, s, { a: 'spin' }, ctx);
}
// Spin to Win (real Life rule): whoever lands picks 2 numbers, everyone else at the table picks 1 on their phone, then the wheel spins
// until one of the numbers comes up. That player wins $200,000. Nobody waits forever: after 20 s the missing picks are made for them.
function s2wFree(o) {
  const used = Object.values(o.picks).flat();
  return Array.from({ length: 10 }, (_, k) => k + 1).filter(n => !used.includes(n));
}
const s2wWant = (o, q) => (q === o.by ? 2 : 1);
function s2wPick(st, q, n, ctx) {
  const o = st.offer;
  if (!o || o.k !== 's2w' || o.done || st.busy || !st.P.includes(q)) return; // picks open once the TV has shown the space
  n = +n;
  if (!s2wFree(o).includes(n)) return; // 1 to 10, and nobody has it yet
  const mine = (o.picks[q] = o.picks[q] || []);
  if (mine.length >= s2wWant(o, q)) return;
  mine.push(n);
  if (st.P.every(p => (o.picks[p] || []).length >= s2wWant(o, p)) && !st.busy) s2wGo(st, ctx);
}
function s2wGo(st, ctx) {
  const o = st.offer,
    r = ctx.rng;
  if (!o || o.k !== 's2w' || o.done) return;
  o.done = 1;
  ctx.cancel(st.s2wT);
  st.P.forEach(q => {
    const mine = (o.picks[q] = o.picks[q] || []);
    while (mine.length < s2wWant(o, q)) {
      const f = s2wFree(o);
      mine.push(f[Math.floor(r() * f.length)]);
      o.auto = o.auto || [];
      if (!o.auto.includes(q)) o.auto.push(q);
    }
  });
  const owner = n => st.P.find(q => o.picks[q].includes(n)),
    spins = [];
  let win = null;
  for (let k = 0; k < 40 && !win; k++) {
    const n = 1 + Math.floor(r() * 10);
    spins.push(n);
    win = owner(n) || null;
  }
  if (!win) {
    win = o.by;
    spins.push(o.picks[o.by][0]);
  }
  st.pl[win].cash += S2W_PRIZE;
  const N = ctx.names;
  st.ev = { k: 's2w', s: o.by, win, spins, picks: o.picks, auto: o.auto || [], n: (st.evn = (st.evn || 0) + 1) };
  st.msg = `Spin to Win: ${N[win]} wins ${money(S2W_PRIZE)}!`;
  st.log.push({ s: win, t: st.msg });
  if (st.log.length > 30) st.log.shift();
  st.offer = null;
  lockFor(st, ctx, spins.length * S2W_SPIN_MS + CARD_MS + 900);
  nextTurn(st, ctx);
}
function act(st, s, m, ctx) {
  const r = ctx.rng,
    me = st.pl[s],
    N = ctx.names,
    isJob = (v, j) => v.career && v.career[0] === j,
    holder = j => st.P.find(q => isJob(st.pl[q], j));
  const say = t => {
    st.msg = t;
    st.log.push({ s, t });
    if (st.log.length > 30) st.log.shift();
  };
  if (m.a === 'path' && !me.path && (m.v === 'college' || m.v === 'career')) {
    me.path = m.v;
    st.mv = {
      by: s,
      k: (st.mvk = (st.mvk || 0) + 1),
      from: { pos: null, path: null },
      to: { pos: m.v === 'college' ? -1 : 9, path: m.v },
    };
    if (m.v === 'college') {
      me.loans += 100;
      me.pos = -1;
      say(`${N[s]} heads to college`);
      st.ev = { k: 'path', v: 'college' };
      lockFor(st, ctx, 1600);
      return nextTurn(st, ctx);
    }
    me.pos = 9;
    st.offer = { k: 'career', o: dealJobs(st, s, r), why: 'start' };
    say(`${N[s]} starts a career`);
    st.ev = { k: 'path', v: 'career' };
    lockFor(st, ctx, 1600);
    return;
  }
  if (!me.path) return;
  if (
    m.a === 'stock' &&
    !st.offer &&
    !me.stock &&
    Number.isInteger(+m.n) &&
    m.n >= 1 &&
    m.n <= 10 &&
    !others(st, s).some(q => st.pl[q].stock === +m.n)
  ) {
    me.stock = +m.n;
    me.cash -= 50;
    fix(me);
    say(`${N[s]} bought stock: lucky number ${m.n}`);
    st.buy = { s, k: 'stock', n: +m.n, at: (st.buyN = (st.buyN || 0) + 1) };
    return;
  }
  if (m.a === 'ins' && !st.offer) {
    if (m.k === 'car' && !me.carIns) {
      me.carIns = 1;
      me.cash -= 10;
    } else if (m.k === 'home' && me.house && !me.homeIns) {
      me.homeIns = 1;
      me.cash -= homeIns(me.house);
    } else return;
    fix(me);
    say(`${N[s]} bought ${m.k} insurance`);
    st.buy = { s, k: m.k, at: (st.buyN = (st.buyN || 0) + 1) };
    return;
  }
  if (m.a === 'pick' && st.offer) {
    const o = st.offer,
      i = +m.i;
    if (o.k === 'career') {
      const job = o.o[i];
      if (!job) return;
      if (takenJobs(st, s).includes(job)) {
        st.offer = Object.assign({}, o, { o: dealJobs(st, s, r, o.why === 'night') });
        return;
      }
      st.offer = { k: 'salary', o: dealSal(st, s, job, r), job, why: o.why };
      return;
    }
    if (o.k === 'salary') {
      const sal = o.o[i];
      if (sal == null) return;
      me.career = [o.job, sal];
      say(`${N[s]} became ${/^[AEIOU]/.test(o.job) ? 'an' : 'a'} ${o.job} (${money(sal)} salary)`);
      st.ev = { k: 'job', s, job: o.job, sal, n: (st.evn = (st.evn || 0) + 1) };
      lockFor(st, ctx, 2200);
      if (o.why === 'start') {
        st.offer = null;
        return nextTurn(st, ctx);
      }
      if (o.why === 'grad') {
        st.offer = null;
        st.again = 1;
        return;
      }
      return nextTurn(st, ctx);
    }
    if (o.k === 'house') {
      if (i >= 0) {
        const h = o.o[i];
        if (!h) return;
        if (others(st, s).some(q => st.pl[q].house && st.pl[q].house.n === h[0])) {
          st.offer = { k: 'house', o: dealHouses(st, s, r) };
          return;
        }
        me.cash -= h[1];
        me.house = { n: h[0], buy: h[1], sale: Math.round(h[1] * (1.15 + r() * 0.4)) };
        fix(me);
        say(`${N[s]} bought a ${h[0]}`);
        st.ev = { k: 'house', s, n: h[0], buy: h[1], i: (st.evn = (st.evn || 0) + 1) };
        lockFor(st, ctx, 2200);
      } else say(`${N[s]} keeps renting`);
      st.offer = null;
      st.again = 1;
      return auto(st, ctx);
    }
    if (o.k === 'night') {
      if (i === 0) {
        me.cash -= 20;
        me.degree = 1;
        fix(me);
        st.offer = { k: 'career', o: dealJobs(st, s, r, true), why: 'night' };
        say(`${N[s]} goes to night school`);
        return;
      }
      say(`${N[s]} skips night school`);
      return nextTurn(st, ctx);
    }
    if (o.k === 'retire') {
      me.home2 = i === 0 ? 'estates' : 'acres';
      if (i === 1) tile(me, r);
      say(`${N[s]} retires to ${i === 0 ? 'Millionaire Estates' : 'Countryside Acres'}`);
      st.ev = { k: 'retire', s, home2: me.home2, n: (st.evn = (st.evn || 0) + 1) };
      lockFor(st, ctx, 2200);
      return nextTurn(st, ctx);
    }
    return;
  }
  if (m.a === 'spin' && !st.offer && !me.retired) {
    const n = RIG.length ? RIG.shift() : 1 + Math.floor(r() * 10),
      from = { pos: me.pos, path: me.path };
    let pos = me.pos == null ? -1 : me.pos;
    const paid = [],
      sx = [];
    st.P.forEach(q => {
      if (st.pl[q].stock === n) {
        st.pl[q].cash += 10;
        sx.push({ c: 'pay', s: q, t: `Lucky ${n}! ${N[q]} gets $10,000` });
      }
    }); // lucky numbers pay on every spin
    const cop = holder('Police Officer');
    if (n === 10 && cop && cop !== s) {
      me.cash -= 5;
      st.pl[cop].cash += 5;
      sx.push({ c: 'stop', s: cop, t: `Speeding! ${N[s]} pays ${N[cop]} $5,000` });
    } // a 10 is speeding
    for (let k = 0; k < n; k++) {
      pos++;
      const q = SP[pos];
      if (q.t === 'P' && me.career) {
        me.cash += me.career[1];
        const rp = repay(me);
        paid.push({ i: pos, amt: me.career[1], rp });
      }
      if ('GMHR'.includes(q.t) && !(q.t === 'G' && me.path !== 'college')) break;
      if (pos >= 79) break;
    }
    me.pos = pos;
    const q = SP[pos];
    let offer = null,
      again = 0,
      ev = { k: 'sq', i: pos },
      line = '';
    const payTo = (amt, job) => {
      const h = holder(job);
      if (h === s) return { big: 'Free', note: `You’re the ${job}` };
      me.cash -= amt;
      if (h) {
        st.pl[h].cash += amt;
        return { big: '−' + money(amt), note: `Paid to ${N[h]}, the ${job}`, to: h };
      }
      return { big: '−' + money(amt), note: 'Paid to the bank' };
    };
    if (q.t === '$') {
      me.cash += q.amt;
      line = `${q.txt}: ${q.amt > 0 ? '+' : '−'}${money(Math.abs(q.amt))}`;
    } else if (q.t === 'P') line = me.career ? `Pay Day! +${money(me.career[1])}` : 'Pay Day, but no job yet';
    else if (q.t === 'L') {
      tile(me, r);
      line = `${q.txt}. Collect a Life tile`;
    } else if (q.t === 'B') {
      me.kids++;
      tile(me, r);
      line = `${q.txt} +1 Life tile`;
    } else if (q.t === 'T') {
      me.kids += 2;
      tile(me, r);
      line = `${q.txt} +1 Life tile`;
    } else if (q.t === 'G') {
      offer = { k: 'career', o: dealJobs(st, s, r), why: 'grad' };
      line = 'Graduation! Job search';
    } else if (q.t === 'M') {
      // wedding gifts: everyone else chips in $5,000 (if they have it), the bank adds $10,000
      me.married = 1;
      let g = 10;
      const from2 = [];
      others(st, s).forEach(o => {
        const v = st.pl[o],
          a = Math.min(5, Math.max(0, v.cash));
        if (a) {
          v.cash -= a;
          g += a;
          from2.push(o);
        }
      });
      me.cash += g;
      tile(me, r);
      again = 1;
      line = `Got married! Wedding gifts +${money(g)}`;
      ev.gift = { amt: g, from: from2 };
    } else if (q.t === 'H') {
      offer = { k: 'house', o: dealHouses(st, s, r) };
      line = 'Time to buy a house';
    } else if (q.t === 'R') {
      me.retired = 1;
      const place = st.P.filter(o => st.pl[o].retired).length,
        bon = RET_BONUS[place - 1] || 0;
      me.retPlace = place;
      me.cash += bon;
      ev.place = place;
      ev.bonus = bon;
      offer = { k: 'retire' };
      line = bon
        ? `Retired ${['1st', '2nd', '3rd', '4th', '5th', '6th'][place - 1]}: bonus +${money(bon)}`
        : `Retired with ${money(me.cash)} cash`;
    } // the sooner you retire, the bigger the bonus
    else if (q.t === 'J') {
      Object.assign(ev, payTo(q.amt, q.job));
      line = `${q.txt}: ${ev.big === 'Free' ? 'free' : '−' + money(q.amt)}`;
    } else if (q.t === 'D') {
      const tx = tax(me);
      if (!tx) Object.assign(ev, { big: '$0', note: 'No salary, no taxes' });
      else Object.assign(ev, payTo(tx, 'Accountant'));
      line = `Taxes due: ${ev.big}`;
    } else if (q.t === 'A') {
      const has = q.ins === 'car' ? me.carIns : me.homeIns;
      if (q.ins === 'home' && !me.house) Object.assign(ev, { big: '$0', note: 'No house, no damage' });
      else if (has) Object.assign(ev, { big: 'Covered', note: `Your ${q.ins} insurance paid` });
      else {
        me.cash -= q.amt;
        Object.assign(ev, { big: '−' + money(q.amt), note: `No ${q.ins} insurance` });
      }
      line = `${q.txt}: ${ev.big}`;
    } else if (q.t === 'F' || q.t === 'K') {
      offer = { k: 'career', o: dealJobs(st, s, r), why: q.t === 'F' ? 'fired' : 'crisis' };
      line = q.t === 'F' ? 'You’re fired!' : 'Mid-life crisis!';
    } else if (q.t === 'N') {
      offer = { k: 'night' };
      line = 'Night school?';
    } else if (q.t === 'W') {
      offer = { k: 's2w', by: s, picks: {}, done: 0 };
      line = 'Spin to Win! Everyone picks a number';
    }
    fix(me);
    st.spin = n;
    st.spinId++;
    st.sx = sx;
    st.paid = paid;
    st.ev = Object.assign(ev, { s, n: st.spinId });
    st.offer = offer;
    st.again = again;
    st.mv = { by: s, k: (st.mvk = (st.mvk || 0) + 1), from, to: { pos: me.pos, path: me.path }, spin: n };
    say(`${N[s]} spun ${n}. ${line}`);
    const steps = from.pos == null ? me.pos + 1 : me.pos - from.pos;
    const lockMs = SPIN_MS + 400 + steps * TILE_MS + 220 + CARD_MS + sx.length * 600;
    lockFor(st, ctx, lockMs);
    if (offer && offer.k === 's2w') {
      offer.until = Date.now() + lockMs + S2W_PICK_MS;
      ctx.cancel(st.s2wT);
      st.s2wT = ctx.after(lockMs + S2W_PICK_MS, () => s2wGo(st, ctx));
    }
    if (!offer && !again) return nextTurn(st, ctx);
    return;
  }
}

module.exports = {
  key: 'tvlife',
  title: 'The Game of Life',
  icon: '🚗',
  cat: 'Board',
  min: 2,
  max: 6,
  blurb:
    'Spin the wheel and drive through life on the big screen: college or career, pay days, weddings, kids, houses and Life tiles. Richest at retirement wins.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 6),
      r = ctx.rng;
    return {
      P,
      phase: 'play',
      pl: Object.fromEntries(P.map(s => [s, mk()])),
      turn: P[0],
      turns: 0,
      offer: null,
      again: 0,
      spin: 0,
      spinId: 0,
      mv: null,
      mvk: 0,
      ev: null,
      sx: [],
      paid: [],
      msg: '',
      log: [],
      busy: 0,
      fin: null,
      final: null,
      best: (ctx.saved.seen.tvlife || {}).best || 0,
      opts: o,
      rk: Math.floor(r() * 1e9),
    };
  },
  begin(st, ctx) {
    ctx.lavi('talk', `The Game of Life! ${ctx.names[st.turn]} goes first. Pick college or a career on your phone.`);
    auto(st, ctx);
  },
  input(st, s, m, ctx) {
    if (!s || st.phase !== 'play' || !st.P.includes(s)) return;
    if (m.a === 's2w') return s2wPick(st, s, m.n, ctx); // everyone at the table picks
    if (st.busy && m.a !== 'stock' && m.a !== 'ins') return; // the TV is still showing the last move
    if (m.a === 'stock' || m.a === 'ins') {
      if (s !== st.turn) return;
      return act(st, s, m, ctx);
    }
    if (s !== st.turn) return;
    act(st, s, m, ctx);
  },
  gone(st, s, ctx) {
    auto(st, ctx);
  }, // a phone that drops in the middle of its own turn starts the auto-play clock (the game waited forever)
  pub(st) {
    // the TV and phones never heard that the game was over: no results, no Play again
    return {
      gid: st.gid,
      over: st.over,
      scores:
        st.over && st.final
          ? Object.fromEntries(Object.entries(st.final).map(([k, v]) => [k, Math.round(v * 1000)]))
          : undefined,
      phase: st.phase,
      P: st.P,
      pl: st.pl,
      turn: st.turn,
      offer: st.offer,
      again: st.again,
      spin: st.spin,
      spinId: st.spinId,
      mv: st.mv,
      ev: st.ev,
      sx: st.sx,
      paid: st.paid,
      msg: st.msg,
      log: st.log.slice(-8),
      busy: st.busy,
      fin: st.fin,
      final: st.final,
      best: st.best,
      autoBy: st.autoBy || null,
      buy: st.buy || null,
    };
  },
  _t: { SP, net, act, end, dealJobs, dealSal, dealHouses, finishNotes, money }, // for the self-test
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvlife"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvlife"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvlife"})||module.exports})();
