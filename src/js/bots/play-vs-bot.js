/*
 * Play vs Bot from a game's start sheet: Easy / Medium / Hard. A bot game lives in practice storage
 * on this phone only, so it is never sent and never counts in stats (stats read the real games). The
 * bot plays the other seat by calling the game's own act with `me` swapped to its seat, the same way
 * a tap does (G[k].act(a,t,g)).
 */
const botEngine = (window.BotGames = {
  B: {},
  busy: false,
  quiet: 0 /* above 0 while the bot takes its turn: nothing is drawn for its seat */,
  t: null,
  pend: null,
  ugs: {},
  mem: {},
  real: null,
  LV: [
    ['easy', 'Easy'],
    ['med', 'Medium'],
    ['hard', 'Hard'],
  ],
  NAME: 'Bot',
});
botEngine.ls = (k, v) => {
  if (v === undefined) return Saved.get(k);
  if (v === null) Saved.remove(k);
  else Saved.set(k, v);
};
botEngine.can = k => !!botEngine.B[k];
botEngine.rnd = n => Math.floor(Math.random() * n);
botEngine.pickR = a => (a && a.length ? a[botEngine.rnd(a.length)] : null);
botEngine.on = game => !!(game && game.bot && game.bot.seat);
botEngine.cur = () => {
  try {
    const g = cur();
    return botEngine.on(g) ? g : null;
  } catch (_) {
    return null;
  }
};
window.GNCH = CH;
botEngine.face = () => {
  try {
    const chars = window.chars || (window.chars = {});
    chars.isBot = botEngine.look();
    return CH.mini('isBot', 'happy');
  } catch (_) {
    return '';
  }
};
botEngine.BOTN = ['Mochi', 'Pickles', 'Waffles', 'Noodle', 'Biscuit', 'Pepper', 'Ziggy'];
botEngine.hash = game => {
  let h = 2166136261;
  for (const ch of String((game && game.id) || 'x')) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
};
botEngine.nameFor = game => botEngine.BOTN[botEngine.hash(game) % botEngine.BOTN.length];
botEngine.LOOKS = {
  Mochi: {
    skin: 3,
    face: 3,
    fw: 0.95,
    blush: 1,
    blc: 0,
    freck: 0,
    mole: 0,
    dimp: 0,
    paint: 0,
    hb: 1,
    hf: 11,
    hc: 9,
    flip: 0,
    streak: 0,
    hacc: 0,
    haccc: 0,
    eye: 2,
    ec: 5,
    es: 1.02,
    ey: 0,
    eg: 23,
    et: 0,
    shadow: 0,
    brow: 4,
    bw: 1,
    by: 0,
    bc: -1,
    nose: 2,
    ns: 1,
    ny: 0,
    mouth: 5,
    lc: 3,
    ms: 1,
    my: 0,
    fh: 0,
    gl: 0,
    gc: 0,
    ear: 0,
    nring: 0,
    top: 0,
    tc: 15,
    tc2: 9,
    bot: 0,
    pc: 4,
    shoe: 14,
    h: 1,
    b: 1,
    hat: 0,
    hatc: 0,
    win: 'cheer',
    lose: 'pout',
    ew: 1,
    bs: 1,
    bg: 0,
    bt: 0,
    mw: 1,
    gs: 1,
    gy: 0,
  },
  Pickles: {
    skin: 9,
    face: 2,
    fw: 0.94,
    blush: 0,
    blc: 1,
    freck: 0,
    mole: 0,
    dimp: 0,
    paint: 0,
    hb: 1,
    hf: 3,
    hc: 2,
    flip: 0,
    streak: 0,
    hacc: 0,
    haccc: 0,
    eye: 0,
    ec: 4,
    es: 1.06,
    ey: 0,
    eg: 23,
    et: 0,
    shadow: 0,
    brow: 2,
    bw: 1,
    by: 0,
    bc: -1,
    nose: 3,
    ns: 1,
    ny: 0,
    mouth: 5,
    lc: 2,
    ms: 1,
    my: 0,
    fh: 3,
    gl: 0,
    gc: 0,
    ear: 0,
    nring: 0,
    top: 0,
    tc: 10,
    tc2: 6,
    bot: 0,
    pc: 9,
    shoe: 11,
    h: 1,
    b: 1,
    hat: 0,
    hatc: 0,
    win: 'cheer',
    lose: 'pout',
    ew: 1,
    bs: 1,
    bg: 0,
    bt: 0,
    mw: 1,
    gs: 1,
    gy: 0,
  },
  Waffles: {
    skin: 2,
    face: 5,
    fw: 0.98,
    blush: 1,
    blc: 3,
    freck: 0,
    mole: 0,
    dimp: 0,
    paint: 0,
    hb: 5,
    hf: 7,
    hc: 5,
    flip: 0,
    streak: 0,
    hacc: 0,
    haccc: 0,
    eye: 0,
    ec: 8,
    es: 1.04,
    ey: 0,
    eg: 25,
    et: 0,
    shadow: 0,
    brow: 1,
    bw: 1,
    by: 0,
    bc: -1,
    nose: 4,
    ns: 1,
    ny: 0,
    mouth: 1,
    lc: 7,
    ms: 1,
    my: 0,
    fh: 0,
    gl: 0,
    gc: 0,
    ear: 0,
    nring: 0,
    top: 0,
    tc: 1,
    tc2: 10,
    bot: 0,
    pc: 9,
    shoe: 1,
    h: 1,
    b: 1,
    hat: 0,
    hatc: 0,
    win: 'cheer',
    lose: 'pout',
    ew: 1,
    bs: 1,
    bg: 0,
    bt: 0,
    mw: 1,
    gs: 1,
    gy: 0,
  },
  Noodle: {
    skin: 2,
    face: 3,
    fw: 0.98,
    blush: 1,
    blc: 1,
    freck: 0,
    mole: 0,
    dimp: 0,
    paint: 0,
    hb: 4,
    hf: 6,
    hc: 1,
    flip: 1,
    streak: 0,
    hacc: 0,
    haccc: 0,
    eye: 5,
    ec: 4,
    es: 0.96,
    ey: 0,
    eg: 24,
    et: 0,
    shadow: 0,
    brow: 0,
    bw: 1,
    by: 0,
    bc: -1,
    nose: 3,
    ns: 1,
    ny: 0,
    mouth: 6,
    lc: 4,
    ms: 1,
    my: 0,
    fh: 0,
    gl: 0,
    gc: 0,
    ear: 0,
    nring: 0,
    top: 0,
    tc: 3,
    tc2: 11,
    bot: 0,
    pc: 4,
    shoe: 8,
    h: 1,
    b: 1,
    hat: 0,
    hatc: 0,
    win: 'cheer',
    lose: 'pout',
    ew: 1,
    bs: 1,
    bg: 0,
    bt: 0,
    mw: 1,
    gs: 1,
    gy: 0,
  },
  Biscuit: {
    skin: 3,
    face: 2,
    fw: 0.93,
    blush: 0,
    blc: 2,
    freck: 0,
    mole: 0,
    dimp: 0,
    paint: 0,
    hb: 0,
    hf: 1,
    hc: 4,
    flip: 0,
    streak: 0,
    hacc: 0,
    haccc: 0,
    eye: 4,
    ec: 0,
    es: 0.93,
    ey: 0,
    eg: 27,
    et: 0,
    shadow: 0,
    brow: 4,
    bw: 1,
    by: 0,
    bc: -1,
    nose: 4,
    ns: 1,
    ny: 0,
    mouth: 7,
    lc: 2,
    ms: 1,
    my: 0,
    fh: 1,
    gl: 0,
    gc: 0,
    ear: 0,
    nring: 0,
    top: 0,
    tc: 2,
    tc2: 0,
    bot: 0,
    pc: 6,
    shoe: 12,
    h: 1,
    b: 1,
    hat: 0,
    hatc: 0,
    win: 'cheer',
    lose: 'pout',
    ew: 1,
    bs: 1,
    bg: 0,
    bt: 0,
    mw: 1,
    gs: 1,
    gy: 0,
  },
  Pepper: {
    skin: 11,
    face: 2,
    fw: 0.94,
    blush: 0,
    blc: 2,
    freck: 0,
    mole: 0,
    dimp: 0,
    paint: 0,
    hb: 3,
    hf: 10,
    hc: 8,
    flip: 0,
    streak: 0,
    hacc: 0,
    haccc: 0,
    eye: 3,
    ec: 5,
    es: 0.99,
    ey: 0,
    eg: 26,
    et: 0,
    shadow: 0,
    brow: 4,
    bw: 1,
    by: 0,
    bc: -1,
    nose: 5,
    ns: 1,
    ny: 0,
    mouth: 1,
    lc: 2,
    ms: 1,
    my: 0,
    fh: 3,
    gl: 0,
    gc: 0,
    ear: 0,
    nring: 0,
    top: 0,
    tc: 1,
    tc2: 8,
    bot: 0,
    pc: 4,
    shoe: 4,
    h: 1,
    b: 1,
    hat: 0,
    hatc: 0,
    win: 'cheer',
    lose: 'pout',
    ew: 1,
    bs: 1,
    bg: 0,
    bt: 0,
    mw: 1,
    gs: 1,
    gy: 0,
  },
  Ziggy: {
    skin: 8,
    face: 3,
    fw: 1.07,
    blush: 0,
    blc: 2,
    freck: 0,
    mole: 0,
    dimp: 0,
    paint: 0,
    hb: 1,
    hf: 0,
    hc: 3,
    flip: 1,
    streak: 0,
    hacc: 0,
    haccc: 0,
    eye: 4,
    ec: 4,
    es: 0.93,
    ey: 0,
    eg: 23,
    et: 0,
    shadow: 0,
    brow: 4,
    bw: 1,
    by: 0,
    bc: -1,
    nose: 1,
    ns: 1,
    ny: 0,
    mouth: 1,
    lc: 6,
    ms: 1,
    my: 0,
    fh: 0,
    gl: 0,
    gc: 0,
    ear: 0,
    nring: 0,
    top: 0,
    tc: 3,
    tc2: 9,
    bot: 0,
    pc: 5,
    shoe: 0,
    h: 1,
    b: 1,
    hat: 0,
    hatc: 0,
    win: 'cheer',
    lose: 'pout',
    ew: 1,
    bs: 1,
    bg: 0,
    bt: 0,
    mw: 1,
    gs: 1,
    gy: 0,
  },
};
botEngine.look = game => {
  let L = null;
  game = game || botEngine.cur();
  const W = botEngine.LOOKS[botEngine.nameFor(game).replace(/^Bot /, '')];
  if (W) return { ...W };
  attempt(() => (L = CH.npc(500 + (botEngine.hash(game) % 997), { hat: 0, paint: 0 })));
  return L;
};
/* the bot seat shows as "Bot" with its own look while a bot game is open; the real name/look come back everywhere else */
botEngine.sync = function () {
  const g = botEngine.cur();
  if (g) {
    const seat = g.bot.seat,
      now = (window.chars || {})[seat];
    if (botEngine.real && botEngine.real.seat === seat) {
      // the player's real name or character arrived while the computer has their seat: that is the one to give back
      if (now && !now.isBot) botEngine.real.char = now;
      if (names[seat] !== botEngine.NAME) botEngine.real.name = names[seat];
    } else {
      botEngine.unsync();
      botEngine.real = { seat: seat, name: names[seat], char: now };
    }
    botEngine.NAME = botEngine.nameFor(g);
    if (names[seat] !== botEngine.NAME) names = { ...names, [seat]: botEngine.NAME };
    const L = botEngine.look(g);
    if (L) {
      const chars = window.chars || (window.chars = {});
      const keep = botEngine.real.char && botEngine.real.char.gcol != null ? { gcol: botEngine.real.char.gcol } : {};
      if (!chars[seat] || !chars[seat].isBot || chars[seat].botGame !== g.id)
        chars[seat] = { ...L, ...keep, isBot: 1, botGame: g.id };
    }
    document.body.classList.add('vbon');
  } else botEngine.unsync();
};
botEngine.unsync = function () {
  const real = botEngine.real;
  if (real) {
    botEngine.real = null;
    const n = { ...names };
    if (real.name == null) delete n[real.seat];
    else n[real.seat] = real.name;
    names = n;
    const chars = window.chars || {};
    if (chars[real.seat] && chars[real.seat].isBot) {
      if (real.char) chars[real.seat] = real.char;
      else delete chars[real.seat];
    }
  }
  document.body.classList.remove('vbon');
};
addStep(store, 'setNames', (next, n) => {
  botEngine.unsync();
  if (n) n = { ...n, ...names, ...n };
  return next(n);
});
addStep(store, 'setChar', (next, ...args) => {
  botEngine.unsync();
  return next(...args);
});

/* acting as the bot */
botEngine.ug = id => botEngine.ugs[id] || (botEngine.ugs[id] = {});
botEngine.as = function (seat, id, fn) {
  const m0 = me,
    u0 = ui.g;
  me = seat;
  ui.g = botEngine.ug(id);
  try {
    return fn();
  } finally {
    me = m0;
    ui.g = u0;
  }
};
botEngine.fakeT = ds => ({
  dataset: { ...ds },
  checked: false,
  classList: {
    add() {},
    remove() {},
    toggle() {},
    contains() {
      return false;
    },
  },
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10, right: 10, bottom: 10 }),
  closest: () => null,
  querySelector: () => null,
  setAttribute() {},
  style: {},
});
/* every enabled button the bot seat could tap right now, read from the game's own view for that seat */
botEngine.SKIP =
  /-(start|again|help|helpx|menu|menux|rules|resign|resign2|gear|gearx|pref|tab|cards|cardsx|sheet|sheetx|peek|map|score|score-x|shop|shop-x|look|look-done|tiles|tiles-x|garage|stock|seex|see|zin|zout|z0|sort|undo|replay|gal|galx|fdok|list|back|col|style|rand|auto|skip|case|casex|note|mark|clear)$/;
botEngine.cands = function (game) {
  const T = G[game.type];
  let h = '';
  try {
    h = T.view(game);
  } catch (error) {
    return [];
  }
  const element = document.createElement('template');
  element.innerHTML = h;
  const out = [];
  element.content.querySelectorAll('[data-act]').forEach(element => {
    if (element.disabled || element.getAttribute('aria-disabled') === 'true') return;
    const act = element.dataset.act;
    const { allow, skip } = botEngine.B[game.type] || {};
    if (!act.startsWith(game.type + '-') || (allow ? !allow.test(act) : botEngine.SKIP.test(act))) return;
    if (skip && skip(game, act, element.dataset)) return;
    out.push({ a: act, ds: { ...element.dataset } });
  });
  return out;
};
botEngine.doAs = async function (game, choice, seat) {
  seat = seat || game.bot.seat;
  const m0 = me,
    u0 = ui.g;
  me = seat;
  ui.g = botEngine.ug(game.id + (seat === game.bot.seat ? '' : '#' + seat));
  botEngine.quiet++;
  try {
    const gg = games.find(x => x.id === game.id) || game;
    if (choice.fn) await choice.fn(gg);
    else await G[choice.k || game.type].act(choice.a, botEngine.fakeT(choice.ds || {}), gg);
  } catch (error) {
    console.error('vsbot act', error);
  } finally {
    me = m0;
    ui.g = u0;
    botEngine.quiet--;
  }
  attempt(() => {
    if (route.screen === 'game') render();
  });
};
botEngine.delay = game => {
  const B = botEngine.B[game.type] || {};
  return (B.think || 900) + botEngine.rnd(B.jitter == null ? 500 : B.jitter);
};
botEngine.tick = function () {
  const game = botEngine.cur();
  /* steady: a tap of yours does not start its thinking time again. As a function it names what the bot is thinking about. */
  const { steady } = (game && botEngine.B[game.type]) || {},
    about = typeof steady === 'function' ? game.id + steady(game) : '';
  if (steady && game.status !== 'done' && botEngine.tPend && about === botEngine.about) return;
  botEngine.about = about;
  clearTimeout(botEngine.t);
  botEngine.tPend = 0;
  if (!game || game.status === 'done') return;
  botEngine.tPend = 1;
  botEngine.t = setTimeout(() => {
    botEngine.tPend = 0;
    botEngine.step();
  }, botEngine.delay(game));
};
/* one move for a seat (the bot's, or any seat in tests); false when that seat has nothing to do */
botEngine.run = async function (game, seat, lv) {
  const T = G[game.type],
    brains = botEngine.B[game.type];
  if (!T || !brains || game.status === 'done') return false;
  const key = game.id + (seat === game.bot.seat ? '' : '#' + seat);
  const as = fn => {
    const m0 = me,
      u0 = ui.g;
    me = seat;
    ui.g = botEngine.ug(key);
    try {
      return fn();
    } finally {
      me = m0;
      ui.g = u0;
    }
  };
  let mine = false;
  attempt(() => (mine = as(() => !!T.myMove(game) || !!(brains.also && brains.also(game)))));
  if (!mine) return false;
  let choice = null;
  try {
    choice = as(() => {
      const c = brains.noCands ? [] : botEngine.cands(game);
      return brains.pick ? brains.pick(game, c, lv, botEngine.memo(game, seat)) : botEngine.pickR(c);
    });
  } catch (error) {
    console.error('vsbot pick', error);
  }
  if (!choice) return false;
  if (Array.isArray(choice)) {
    for (const m of choice) {
      await botEngine.doAs(games.find(x => x.id === game.id) || game, m, seat);
      await new Promise(r => setTimeout(r, m.gap || 350));
    }
  } else await botEngine.doAs(game, choice, seat);
  return true;
};
botEngine.step = async function () {
  const game = botEngine.cur();
  if (!game || game.status === 'done' || botEngine.busy) return;
  if (ui.modal || drag) {
    botEngine.tick();
    return;
  }
  const T = G[game.type],
    brains = botEngine.B[game.type];
  if (!T || !brains) return;
  try {
    if ((T.busy && T.busy(game)) || (brains.wait && brains.wait(game)) || document.querySelector('body>.chres')) {
      botEngine.tick();
      return;
    }
  } catch (error) {
    report(error);
  }
  botEngine.busy = true;
  document.body.classList.add('vbthink');
  let did = false;
  try {
    did = await botEngine.run(game, game.bot.seat, game.bot.lvl || 'med');
  } finally {
    botEngine.busy = false;
    document.body.classList.remove('vbthink');
  }
  if (did) botEngine.tick();
};
botEngine.memo = (game, seat) => {
  const k = game.id + '|' + (seat || me);
  return botEngine.mem[k] || (botEngine.mem[k] = {});
};
/* while the bot is moving, taps on the board wait */
['click', 'pointerdown', 'touchstart'].forEach(ev =>
  document.addEventListener(
    ev,
    event => {
      if (!botEngine.busy) return;
      const view = document.getElementById('view');
      if (
        view &&
        event.target &&
        view.contains(event.target) &&
        !(event.target.closest && event.target.closest('.gbar'))
      ) {
        event.stopPropagation();
        if (event.cancelable && ev !== 'touchstart') event.preventDefault();
      }
    },
    { capture: true, passive: false },
  ),
);

/* the practice hand-off never swaps to the bot's seat: the bot plays it */
around(practiceHandoff, (next, ...args) => {
  const g = botEngine.cur();
  if (g) {
    clearTimeout(practiceTimer);
    botEngine.tick();
    return;
  }
  return next(...args);
});
around(render, next => {
  if (botEngine.quiet) return;
  attempt(() => botEngine.sync());
  const out = next();
  attempt(() => {
    if (!botEngine.tPend && !botEngine.busy && botEngine.cur()) botEngine.tick();
  });
  return out;
});

/* starting a bot game */
around(create, async (next, ...args) => {
  const [doc] = args;
  attempt(() => {
    const c = cur();
    if (botEngine.pend && doc && doc.type === botEngine.pend.k) {
      doc.bot = { seat: other(me), lvl: botEngine.pend.lvl };
      botEngine.pend = null;
      botEngine.enter();
    } else if (practice && botEngine.on(c) && doc && doc.type === c.type && !doc.bot) doc.bot = { ...c.bot };
  });
  return next(...args);
});
botEngine.enter = function () {
  if (practice) return;
  botEngine.ls('gn-vb-auto', '1');
  store.setPractice(true);
};
botEngine.leave = function () {
  if (botEngine.ls('gn-vb-auto') !== '1') return false;
  botEngine.ls('gn-vb-auto', null);
  botEngine.unsync();
  store.setPractice(false);
  return true;
};
botEngine.start = async function (k, lvl) {
  closeModal();
  botEngine.pend = { k, lvl };
  if (NO_SHEET_GAMES.has(k) && G[k]) {
    await G[k].start();
    return;
  }
  openModal('new-' + k);
};
botEngine.lvName = l => (botEngine.LV.find(x => x[0] === l) || [0, ''])[1];
botEngine.sheet = function (k) {
  const B = botEngine.B[k],
    ppl = (() => {
      try {
        return peopleList();
      } catch (_) {
        return [];
      }
    })();
  const howTogether =
    k === 'boxing' ? 'Box each other live, each on your own phone.' : 'Send it. Take turns on your own phones.';
  const people = ppl.length
    ? ppl
        .map(
          p =>
            `<button class="prow wp" data-act="with-pick" data-k="${p.k}"><span class="pc">${withRoom(p.act ? null : p.k, () => ava(p.o))}</span><div class="ptx"><b>${esc(p.name)}</b><small>${howTogether}</small></div><i>›</i></button>`,
        )
        .join('')
    : `<button class="prow wp" data-act="vb-human" data-k="${k}"><span class="pc">${ava(other(me || 'p1'))}</span><div class="ptx"><b>${nameHtml(other(me || 'p1'))}</b><small>${howTogether}</small></div><i>›</i></button>`;
  const lv =
    B.lv === false
      ? `<div class="vblv one"><button class="btn" data-act="vb-go" data-k="${k}" data-l="med">Play the computer</button></div>`
      : `<div class="vblv">${botEngine.LV.map(([l, n]) => `<button class="vbl ${l}" data-act="vb-go" data-k="${k}" data-l="${l}"><b>${n}</b></button>`).join('')}</div>`;
  if (practice)
    return `<h2>Play ${titleOf(k)}</h2><div class="vbbox"><div class="vbhd"><span class="pc">${botEngine.face()}</span><div class="ptx"><b>Play the computer</b><small>Wins and losses earn coins.</small></div></div>${lv}</div><div class="withl"><button class="prow wp" data-act="vb-human" data-k="${k}"><span class="pc">${ava(me || 'p1')}</span><div class="ptx"><b>Play both sides</b><small>You take every turn on this phone.</small></div><i>›</i></button></div><button class="link" data-act="close">Cancel</button>`;
  return `<h2>Play ${titleOf(k)}</h2><div class="withl">${people}</div>
    <div class="vbbox"><div class="vbhd"><span class="pc">${botEngine.face()}</span><div class="ptx"><b>Play the computer</b><small>Wins and losses earn coins.</small></div></div>${lv}</div>
    <button class="link" data-act="close">Cancel</button>`;
};
