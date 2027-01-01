/* Diner Rush: saved progress, equipment and what each upgrade does */
const DINER_KEY = 'gn-diner-prog',
  DINER_BACKUP_KEY = 'gn-diner-prog-bak';
/* A copy of your progress in the shared room, so a new or wiped phone never starts from nothing. */
const DinerBackup = {
  known: null, // your copy in the room, once the room has answered
  asking: null,
  timer: 0,
  canAsk: () => !!store.db && !!me && !practice,
  stars(progress) {
    let sum = 0;
    for (const mode of ['solo', 'co']) for (const n of Object.values(progress?.[mode]?.s || {})) sum += n;
    return sum;
  },
  /* the copy with more stars, and from the other one what was better there: nothing goes down */
  best(more, less) {
    const highest = (into = {}, from = {}) => {
        const all = { ...into };
        for (const [k, n] of Object.entries(from)) all[k] = Math.max(all[k] || 0, n);
        return all;
      },
      all = { ...more, up: highest(more.up, less.up), coins: Math.max(more.coins || 0, less.coins || 0) };
    for (const mode of ['solo', 'co']) {
      const a = more[mode] || {},
        b = less[mode] || {};
      all[mode] = { ...b, ...a, u: Math.max(a.u || 0, b.u || 0), b: highest(a.b, b.b), s: highest(a.s, b.s) };
    }
    return all;
  },
  /* asks the room once; the copy comes to this phone when it has more stars */
  ask() {
    if (!this.canAsk()) return Promise.resolve();
    return (this.asking ||= docAnswer(store.db, 'meta/diner').then(
      copies => {
        this.known = copies?.[me] || {};
        const own = dinerProgress();
        if (this.stars(this.known) <= this.stars(own)) return;
        Saved.set(DINER_KEY, JSON.stringify(this.best(this.known, own)));
        attempt(() => render());
      },
      () => (this.asking = null), // no connection: asked again next time
    ));
  },
  keep() {
    clearTimeout(this.timer);
    this.timer = setTimeout(async () => {
      await this.ask();
      const own = dinerProgress();
      if (!this.canAsk() || !this.known || this.stars(own) < this.stars(this.known)) return;
      await store.db.doc('meta/diner').seat(me, own).catch(report);
      this.known = own;
    }, 1500);
  },
};
/* every save keeps the one before it, and a damaged save falls back to that copy */
attempt(() => {
  const model = Storage.prototype;
  if (!model.sheetsReady) {
    model.sheetsReady = 1;
    const getItem = model.getItem,
      setItem = model.setItem;
    model.setItem = function (k, v) {
      if (k === DINER_KEY && this === window.localStorage) {
        attempt(() => {
          const o = getItem.call(this, DINER_KEY);
          if (o) {
            JSON.parse(o);
            setItem.call(this, DINER_BACKUP_KEY, o);
          }
        });
        attempt(() => {
          const P = JSON.parse(v);
          if (P && typeof P === 'object') {
            P.v = 2;
            P.at = Date.now();
            v = JSON.stringify(P);
            DinerBackup.keep();
          }
        });
      }
      return setItem.call(this, k, v);
    };
    model.getItem = function (k) {
      const v = getItem.call(this, k);
      if (k === DINER_KEY && this === window.localStorage) {
        let ok = false;
        attempt(() => {
          const P = JSON.parse(v);
          ok = !!P && typeof P === 'object';
        });
        if (!ok) {
          const b = getItem.call(this, DINER_BACKUP_KEY);
          if (b) return b;
        }
      }
      return v;
    };
  }
});

/* six more upgrades (tips), 2 levels each */
Object.assign(SERVER_UPGRADES, {
  pad: ['Order pad', 'Guests choose 15% faster per level', 2, 'Waitress'],
  serve: ['Friendly smile', 'Waiting tables 10% calmer per level, more hearts', 2, 'Waitress'],
  clear: ['Bus tub', 'Carry one more dirty plate per level', 2, 'Waitress'],
  station: ['Second cook', 'Kitchen 15% faster per level when 2+ orders cook', 2, 'Kitchen'],
  tables: ['Comfy tables', 'Guests eat 10% faster per level', 2, 'Guests'],
  equip: ['Quick reset', 'Podium and coffee 10% quicker per level', 2, 'Guests'],
});
window.DINER_UPGRADES = {
  pad: [400, 1200],
  serve: [400, 1200],
  clear: [500, 1300],
  station: [500, 1300],
  tables: [400, 1200],
  equip: [400, 1200],
};
UPS.length = 0;
['Waitress', 'Kitchen', 'Guests'].forEach(gp =>
  Object.keys(SERVER_UPGRADES).forEach(k => {
    if (SERVER_UPGRADES[k][3] === gp)
      UPS.push([k, SERVER_UPGRADES[k][0], SERVER_UPGRADES[k][1], SERVER_UPGRADES[k][2]]);
  }),
);
UPGRADE_ICONS.pad = svg(
  `<rect x="6" y="3" width="12" height="18" rx="2" fill="#fff" ${sk}/><path d="M9 8h6M9 12h6M9 16h4" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round"/>`,
);
UPGRADE_ICONS.serve = svg(
  `<circle cx="12" cy="12" r="9" fill="#FFE14A" ${sk}/><circle cx="9" cy="10" r="1.2" fill="#2A2035"/><circle cx="15" cy="10" r="1.2" fill="#2A2035"/><path d="M8 14c2 3 6 3 8 0" fill="none" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round"/>`,
);
UPGRADE_ICONS.clear = svg(
  `<path d="M3 9h18l-2 10H5z" fill="#9BD8FF" ${sk}/><ellipse cx="12" cy="9" rx="7" ry="2" fill="#fff" ${sk}/>`,
);
UPGRADE_ICONS.station = svg(
  `<path d="M7 11a4 4 0 113-6 4 4 0 117 3 3 3 0 01-2 5H8a3 3 0 01-1-2z" fill="#fff" ${sk}/><rect x="8" y="13" width="9" height="7" rx="1" fill="#fff" ${sk}/>`,
);
UPGRADE_ICONS.tables = svg(
  `<rect x="3" y="8" width="18" height="4" rx="1.5" fill="#C98A4B" ${sk}/><path d="M6 12v8M18 12v8" ${sk}/>`,
);
UPGRADE_ICONS.equip = svg(
  `<circle cx="12" cy="13" r="8" fill="#fff" ${sk}/><path d="M12 8v5l3 2" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M10 3h4" ${sk}/>`,
);

/* restaurant equipment, bought with stars */
const EQUIPMENT_ITEMS = [
    [
      ['grill', 'Double burger grill', 'Food cooks 10% faster', 'cook'],
      ['soda', 'Faster soda fountain', 'Podium and coffee 10% quicker', 'equip'],
      ['dess', 'Specialty dessert menu', 'Tips 8% bigger', 'tip'],
    ],
    [
      ['blend', 'Smoothie blender bar', 'Food cooks 10% faster', 'cook'],
      ['torch', 'Tiki torches', 'Guests 8% more patient', 'pat'],
      ['fruit', 'Fruit platter menu', 'Tips 8% bigger', 'tip'],
    ],
    [
      ['grill2', 'Second grill', 'Food cooks 10% faster', 'cook'],
      ['view', 'Ocean view booths', 'Guests 8% more patient', 'pat'],
      ['catch', 'Fresh catch menu', 'Tips 8% bigger', 'tip'],
    ],
    [
      ['brick', 'Brick pizza oven', 'Food cooks 10% faster', 'cook'],
      ['bread', 'Breadstick basket', 'Guests 8% more patient', 'pat'],
      ['patio', 'Garden patio', 'Guests eat 10% faster', 'eat'],
    ],
    [
      ['cart', 'Dessert cart', 'Tips 8% bigger', 'tip'],
      ['velvet', 'Velvet booths', 'Guests 8% more patient', 'pat'],
      ['espr', 'Espresso machine', 'Podium and coffee 10% quicker', 'equip'],
    ],
  ],
  EQUIPMENT_COSTS = [4, 6, 8];
const earned = (progress, m) => Object.values((progress[m] || {}).s || {}).reduce((a, b) => a + (+b || 0), 0);
const allStars = progress => earned(progress, 'solo') + earned(progress, 'co');
const wallet = progress => Math.max(0, allStars(progress) + (progress.sb || 0) - (progress.ssp || 0));
/* stars open the next restaurant (solo). Anything already open stays open. */
const GATE = [0, 12, 26, 42, 60];
const gate = progress => {
  const solo = progress.solo;
  if (!solo) return;
  const g13 = (progress.g13 || {}).solo || 0,
    tot = earned(progress, 'solo');
  solo.wait = 0;
  for (let r = 1; r < REST.length; r++) {
    const first = r * 10;
    if (g13 >= first) continue;
    const cleared = ((solo.s || {})[first - 1] || 0) > 0;
    if ((solo.u || 0) >= first - 1 && cleared) {
      if (tot >= GATE[r]) {
        if (solo.u < first) solo.u = first;
      } else {
        solo.u = first - 1;
        solo.wait = r;
        break;
      }
    }
  }
};
const g13 = progress => {
  if (!progress.g13) {
    progress.g13 = { solo: (progress.solo || {}).u || 0, co: (progress.co || {}).u || 0 };
    return true;
  }
  return false;
};
/* new kinds of guests, opened by your total stars (solo shifts) */
const CUSTOMER_KINDS = [
  ['exec', 10, 'EXECUTIVE', '#1F4FA8', 'In a hurry, but tips double'],
  ['gen', 20, 'BIG TIPPER', '#1F8A3B', 'Keep them happy for a huge tip'],
  ['spec', 35, 'SPECIAL ORDER', '#D97F08', 'Their food takes longer, tips double'],
  ['fam', 50, 'FAMILY', '#2E9E5B', 'A group of four, tips big'],
];

/* each restaurant's own twist in its later levels (levels 6-10) */
const DINER_LESSONS = [
  ['shake', 'Milkshakes!', 'Pink MILKSHAKE guests want a shake. Get a drink at COFFEE and bring it over for a big tip'],
  [
    'torch',
    'Tiki torches!',
    'When the torch beside the podium goes out, the line gets grumpy. Tap the podium to light it again',
  ],
  [
    'flip',
    'Grill flip!',
    'When FLIP! shows over the grill, tap it. The food is ready much sooner. Wait too long and it burns',
  ],
  ['hot', 'Hot pizza!', 'Serve food within 8 seconds of it reaching the counter for a HOT! bonus tip'],
  ['spot', 'Spotlight!', 'Collect the check from the table in the spotlight for almost double tips'],
];
attempt(() =>
  DINER_LESSONS.forEach((m, r) => {
    const n = r * 10 + 5;
    NEWS[n] = (NEWS[n] ? NEWS[n] + ' ' : '') + m[1] + ' ' + m[2] + '.';
  }),
);
window.dinerTick = (state, layout, dt) => {
  try {
    const m = state.mech;
    if (!m || state.phase === 'intro') return;
    if (!state.mi && state.t > 0.3) {
      state.mi = 1;
      const d = DINER_LESSONS.find(x => x[0] === m);
      const firstTime = state.cfg.k === 5;
      dnPop(state, (firstTime ? 'NEW HERE: ' : '') + d[1].toUpperCase(), layout.W / 2, 34, '#FFE14A', true);
      playEffect('chime');
    }
    if (m === 'torch' && !state.torOut) {
      state.tor -= dt;
      if (state.tor <= 0) {
        state.torOut = 1;
        dnPop(state, 'TORCH OUT!', layout.pod[0], layout.pod[1] - 20, '#FF8A3D');
        playEffect('thunk', { pitch: 1.2 });
      }
    }
    if (m === 'flip')
      state.kit.forEach(k => {
        if (k.t0 == null) k.t0 = k.t;
        if (!k.fl && k.t < k.t0 * 0.8) {
          k.fl = 1;
          k.fw = 5;
        } else if (k.fl === 1) {
          k.fw -= dt;
          if (k.fw <= 0) {
            k.fl = 2;
            k.t += 1.5;
            dnPop(state, 'BURNT!', grillSpot(layout).x, 34, '#C9C5D6');
          }
        }
      });
    if (m === 'spot') {
      if (state.spot != null && !(state.tab[state.spot] && state.tab[state.spot].c))
        state.spotTime = Math.min(state.spotTime, 0.8);
      state.spotTime -= dt;
      if (state.spotTime <= 0) {
        const occ = state.tab.map((T, i) => (T.c && T.st !== 'dirty' ? i : -1)).filter(i => i >= 0);
        state.spot = occ.length ? occ[Math.floor(state.rnd() * occ.length)] : null;
        state.spotTime = 12;
      }
    }
  } catch (error) {
    report(error);
  }
};
/* food on the grill waits to be turned; a phone that only watches hears it from the other one */
window.dinerFlipDue = state => state.mech === 'flip' && (!!state.flipSeen || state.kit.some(k => k.fl === 1));
const grillSpot = layout => ({ x: layout.x0 + 25, y: layout.K - 18 });
window.dinerFlipAll = (state, server) => {
  if (state.mech !== 'flip') return;
  let n = 0;
  state.kit.forEach(k => {
    if (k.fl === 1) {
      k.fl = 2;
      k.t *= 0.35;
      n++;
    }
  });
  if (n) {
    attempt(() => {
      const layout = D.lay(state);
      dnPop(state, 'FLIPPED!', grillSpot(layout).x, 34, '#FFB347');
      playEffect('pop', { pitch: 1.3 });
    });
  }
};
window.dinerRelightTorch = (state, server) => {
  if (state.mech !== 'torch' || !state.torOut) return;
  state.torOut = 0;
  state.tor = 12 + state.rnd() * 10;
  attempt(() => {
    const layout = D.lay(state);
    dnPop(state, 'TORCH LIT!', layout.pod[0], layout.pod[1] - 20, '#FFB347');
    playEffect('pop');
  });
};
window.dinerPassed = (state, k) => {
  if (state.mech !== 'hot') return;
  const T = state.tab[k.i];
  if (T) T.hotT = state.t;
};

window.dinerCoffee = (state, server, T, x, y) => {
  const c = T && T.c,
    want = c && c.shake && !c.shook;
  window.dinerPourCoffee(state, server, T, x, y);
  if (want) {
    c.shook = 1;
    attempt(() => love(state, c, 1.5, x, y - 22));
    dnPop(state, 'MILKSHAKE!', x, y - 28, '#FF8FC4');
  }
};

window.dinerUpgradeSigns = (ctx, state, layout, t) => {
  window.dinerOvenSigns(ctx, state, layout, t);
  try {
    const m = state.mech;
    if (!m || state.phase !== 'play') return;
    if (m === 'torch') {
      const x = layout.pod[0] - 8,
        y = layout.pod[1] + 2;
      ctx.fillStyle = '#8A5A2E';
      ctx.strokeStyle = OL;
      ctx.lineWidth = 0.3;
      ctx.fillRect(x - 1, y - 16, 2, 16);
      ctx.strokeRect(x - 1, y - 16, 2, 16);
      ctx.fillStyle = '#C98A4B';
      ctx.fillRect(x - 2, y - 18, 4, 3);
      if (!state.torOut) {
        const f = 1 + Math.sin(t / 90) * 0.15;
        ctx.fillStyle = '#FF8A1F';
        ctx.beginPath();
        ctx.ellipse(x, y - 21, 2.6 * f, 4 * f, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#FFE14A';
        ctx.beginPath();
        ctx.ellipse(x, y - 20.2, 1.3, 2.2, 0, 0, 7);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(120,120,130,.6)';
        for (let q = 0; q < 2; q++) {
          const ph = (t / 500 + q * 0.5) % 1;
          ctx.beginPath();
          ctx.arc(x + q, y - 20 - ph * 6, 1.2 + ph, 0, 7);
          ctx.fill();
        }
        pill(ctx, 'TAP TO RELIGHT', layout.pod[0] + 2, layout.pod[1] - 26, '#E5322B', '#fff', 1.3);
      }
    }
    if (window.dinerFlipDue(state)) {
      const grill = grillSpot(layout),
        beat = 0.5 + 0.5 * Math.sin(t / 130);
      ctx.strokeStyle = 'rgba(255,179,71,' + (0.55 + 0.45 * beat) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(grill.x, grill.y + 2, 8 + beat, 5.5 + beat, 0, 0, 7);
      ctx.stroke();
      pill(ctx, 'FLIP!', grill.x - 4.5, grill.y - 4, '#FFB347', '#2A2035', 1.6 + 0.15 * beat);
    }
    if (m === 'hot')
      state.pass.forEach((o, j) => {
        if (!o) return;
        const T = state.tab[o.i];
        if (T && T.hotT != null && state.t - T.hotT < 8)
          pill(
            ctx,
            'HOT ' + Math.ceil(8 - (state.t - T.hotT)),
            layout.pass[j][0],
            layout.pass[j][1] - 17.3,
            '#FF7A1A',
            '#fff',
            1.2,
          );
      });
    if (m === 'spot' && state.spot != null && state.tab[state.spot] && state.tab[state.spot].c) {
      const [x, y] = layout.tab[state.spot];
      ctx.fillStyle = 'rgba(255,236,140,.28)';
      ctx.beginPath();
      ctx.moveTo(x - 3, 0);
      ctx.lineTo(x + 3, 0);
      ctx.lineTo(x + 16, y + 6);
      ctx.lineTo(x - 16, y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,236,140,.35)';
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 16, 6, 0, 0, 7);
      ctx.fill();
    }
  } catch (error) {
    report(error);
  }
};

/* what each upgrade, item, guest and the gentle help do in play */
const has = (state, e) => !!(state && state.eqs && state.eqs.includes(e));
/* the equipment this restaurant owns, by name */
window.dinerEquipment = state =>
  (EQUIPMENT_ITEMS[(state.cfg && state.cfg.r) || 0] || []).filter(item => has(state, item[3])).map(item => item[0]);
window.dinerBonus = (state, kind, x) => {
  try {
    const upgrade = k => upgradeLevel(state, k);
    let factor = 1;
    if (kind === 'menu') return 1 + 0.15 * upgrade('pad');
    if (kind === 'eat') return (1 + 0.1 * upgrade('tables')) * (has(state, 'eat') ? 1.1 : 1);
    if (kind === 'pat') {
      const T = x;
      if (T && (T.st === 'wait' || T.st === 'kitchen' || T.st === 'kitchen0')) factor *= 1 - 0.1 * upgrade('serve');
      if (has(state, 'pat')) factor *= 0.92;
      if (T && T.c && T.c.exec) factor *= 1.6;
      if (T && T.c && T.c.shake && !T.c.shook) factor *= 1.25;
      return factor;
    }
    if (kind === 'line') {
      if (has(state, 'pat')) factor *= 0.92;
      if (x && x.exec) factor *= 1.6;
      if (state.mech === 'torch' && state.torOut) factor *= 1.4;
      return factor;
    }
    if (kind === 'tip') {
      const c = x || {};
      if (has(state, 'tip')) factor *= 1.08;
      if (c.exec) factor *= 2.2;
      if (c.gen) factor *= c.p >= 3.5 ? 1.8 : 1.2;
      if (c.spec) factor *= 2;
      if (c.fam) factor *= 1.8;
      if (c.hot) factor *= 1.5;
      if (c.shook) factor *= 1.5;
      if (
        state.mech === 'spot' &&
        state.spot != null &&
        state.tab &&
        state.tab[state.spot] &&
        state.tab[state.spot].c === c
      ) {
        factor *= 1.8;
        attempt(() => {
          const layout = D.lay(state);
          dnPop(state, 'SPOTLIGHT!', layout.tab[state.spot][0], layout.tab[state.spot][1] - 38, '#FFE14A');
        });
      }
      return factor;
    }
    if (kind === 'kit') {
      if (state.kit && state.kit.length >= 2) factor *= 1 + 0.15 * upgrade('station');
      if (has(state, 'cook')) factor *= 1.1;
      const T = x && state.tab && state.tab[x.i];
      if (T && T.c && T.c.spec) factor /= 1.4;
      return factor;
    }
    if (kind === 'pod') return 1 / (1 + 0.1 * upgrade('equip') + (has(state, 'equip') ? 0.1 : 0));
    return 1;
  } catch (_) {
    return 1;
  }
};
window.dinerServeBonus = (state, T) => {
  let h = 0.4 * upgradeLevel(state, 'serve');
  attempt(() => {
    if (state.mech === 'hot' && T && T.c && T.hotT != null && state.t - T.hotT < 8) {
      T.c.hot = 1;
      h += 0.5;
      const layout = D.lay(state),
        i = state.tab.indexOf(T);
      if (i >= 0) dnPop(state, 'HOT!', layout.tab[i][0], layout.tab[i][1] - 34, '#FF7A1A');
    }
  });
  return h;
};
window.dinerDishRoom = (state, server) => 2 + (((server && server.up) || (state && state.up) || {}).clear || 0);
/* a bigger bus tub also means dirty plates take less room in your hands */

window.dinerLoad = server => {
  const n = window.dinerTrayLoad(server),
    dinerClearLevel = window.dinerClearLevel || 0;
  if (!dinerClearLevel || !server || !server.dish) return n;
  return n - server.dish + Math.ceil(server.dish / (1 + dinerClearLevel));
};

window.dinerGuestExtras = (state, game) => {
  try {
    if (state.mech === 'shake' && !game.critic && !game.thief && state.rnd() < 0.18) {
      game.shake = 1;
      return game;
    }
    if (
      !state.ct ||
      !state.ct.length ||
      game.critic ||
      game.baby ||
      game.vip ||
      game.loud ||
      game.book ||
      game.big ||
      game.party ||
      game.thief
    )
      return game;
    const random = state.rnd;
    if (random() > 0.16) return game;
    const k = state.ct[Math.floor(random() * state.ct.length)];
    if (k === 'fam') {
      if (game.n < 2 || (game.n < 3 && dinerBigTablesFull(state))) return game;
      game.n = 4;
      const col = game.cols[0],
        c1 = game.cols[game.cols.length - 1];
      game.cols = [col, col, c1, c1];
      if (state.cfg.baby) game.baby = 1;
    }
    game[k] = 1;
    if (!state.seen13) state.seen13 = {};
    if (!state.seen13[k]) {
      state.seen13[k] = 1;
      const progress = dinerProgress();
      progress.cseen = progress.cseen || {};
      if (!progress.cseen[k]) {
        progress.cseen[k] = 1;
        save(progress);
        const d = CUSTOMER_KINDS.find(x => x[0] === k),
          layout = D.lay(state);
        dnPop(state, 'NEW GUEST: ' + d[2] + '!', layout.W / 2, 36, d[3], true);
        setTimeout(() => {
          dnPop(state, d[4], layout.W / 2, 44, '#fff');
        }, 900);
        playEffect('chime');
      }
    }
  } catch (error) {
    report(error);
  }
  return game;
};

D.init = function (state, seed, dn0) {
  D.initStyles(state, seed, dn0);
  try {
    const dinerGame = dn0 || (ARS && ARS.dn) || null;
    state.mech = dinerGame && state.cfg && state.cfg.k >= 5 ? (DINER_LESSONS[state.cfg.r] || [''])[0] : '';
    state.tor = 14;
    state.torOut = 0;
    state.spot = null;
    state.spotTime = 3;
    state.mi = 0;
    state.eqs = [];
    state.ct = [];
    state.ease = 0;
    state.bg = 0;
    window.dinerClearLevel = upgradeLevel(state, 'clear');
    if (!dinerGame) return;
    const progress = dinerProgress(),
      r = (state.cfg && state.cfg.r) || 0,
      own = (progress.eq || {})[r] || {};
    state.eqs = (EQUIPMENT_ITEMS[r] || []).filter(e => own[e[0]]).map(e => e[3]);
    if (dinerGame.mode === 'solo' && !state.cfg.co) {
      const tot = allStars(progress);
      state.ct = CUSTOMER_KINDS.filter(c => tot >= c[1]).map(c => c[0]);
      const e = ((progress.ad || {})[r] || {}).e || 0;
      if (e > 0) {
        state.cfg.rate *= 1 - e;
        state.cfg.calm *= 1 - e;
        state.ease = e;
      }
      if ((progress.s3 || 0) >= 3) state.bg = 1;
    }
  } catch (error) {
    report(error);
  }
};

/* the 3-star streak bonus goal sits under the score while it is on */

window.dinerSigns = (ctx, state, layout, t) => {
  window.dinerUpgradeSigns(ctx, state, layout, t);
  attempt(() => {
    if (state.bg && state.phase === 'play') {
      const ok = !state.left;
      pill(
        ctx,
        ok ? 'BONUS: NOBODY WALKS OUT  +2 STARS' : 'BONUS MISSED',
        layout.W / 2,
        layout.K - 31,
        ok ? '#3DB65A' : '#9A96A8',
        '#fff',
      );
    }
  });
};

/* arcade achievements, each one gives one free pick */
