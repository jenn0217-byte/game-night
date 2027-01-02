/* one phone runs the TV's own game (same 3D scene, same rules, own 3D characters). The TV game's rules (server/games/<key>.js, wrapped as srv/<key>.js) run here; GameViews[key].tv draws the TV picture on top; GameViews[key].ph is the pad underneath. You vs computer players. */
(function () {
  'use strict';
  const Q = new URLSearchParams(window.TV3DQ || location.search),
    PAR = (() => {
      try {
        return parent !== window && parent.document ? parent : null;
      } catch (_) {
        return null;
      }
    })();
  const KEY = Q.get('g') || 'tvbowl',
    RULES = (window.TV3D_SRV || {})[KEY],
    /* two phones, one match (app/live-match.js): 'host' runs the rules, 'guest' gets the match from the host's phone */
    LIVE = PAR && PAR.LiveMatch ? Q.get('live') || '' : '',
    GUEST = LIVE === 'guest',
    G = GUEST ? { pub: state => state, input() {} } : RULES,
    V = () => (window.GameViews || {})[KEY];
  const ME = /^p[1-8]$/.test(Q.get('me') || '') ? Q.get('me') : 'p1';
  const SOLO =
    Q.get('solo') === '1' && KEY !== 'tvbox'; /* a "Send it" score duel = you alone, your score against theirs */
  const BOT_COUNT = SOLO
    ? 0
    : Math.max(1, Math.min(7, +(Q.get('n') || ((window.TV3D_CFG || {})[Q.get('g') || 'tvbowl'] || {}).n) - 1 || 1));
  const BOT_NAMES = [
    'Mochi',
    'Pickles',
    'Waffles',
    'Noodle',
    'Biscuit',
    'Pepper',
    'Ziggy',
  ]; /* same players and looks as the TV */
  const BOT_LOOKS = {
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
  const THEM = ME === 'p1' ? 'p2' : 'p1';
  const SEATS = [ME].concat(
    LIVE ? [THEM] : ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'].filter(s => s !== ME).slice(0, BOT_COUNT),
  );
  const names = {};
  SEATS.forEach(
    (s, i) => (names[s] = i ? (LIVE ? Q.get('them') || 'Friend' : BOT_NAMES[i - 1]) : Q.get('name') || 'You'),
  );
  const KEPT0 = Q.get('keep') === '1' && window.LaviKeep.last(KEY); /* a refresh in the middle of a game */
  let LV = KEPT0
    ? KEPT0.lv
    : ['easy', 'normal', 'hard'].includes(Q.get('lv'))
      ? Q.get('lv')
      : localStorage.getItem('tv3d-lv') || 'normal';
  try {
    const C = PAR && (PAR.CH || PAR.GNCH);
    if (C && C.get) {
      window.chars = {};
      const v = C.get(Q.get('look') || ME);
      if (v) window.chars[ME] = JSON.parse(JSON.stringify(v));
      const friend = LIVE && C.get(THEM);
      if (friend) window.chars[THEM] = JSON.parse(JSON.stringify(friend));
    }
  } catch (error) {
    report(error);
  }
  window.chars = window.chars || {};
  SEATS.slice(1).forEach((s, i) => {
    if (BOT_LOOKS[BOT_NAMES[i]]) window.chars[s] = Object.assign({}, BOT_LOOKS[BOT_NAMES[i]]);
  });
  window.realCharacters = null;
  L.names = window.seatNames = names;
  try {
    L.applyCols(window.chars);
  } catch (error) {
    report(error);
  }
  const cols = {
    p1: L.pcol.p1,
    p2: L.pcol.p2,
    p3: '#FFB020',
    p4: '#2DBE8C',
    p5: '#8B5CF6',
    p6: '#36A7C9',
    p7: '#C2452D',
    p8: '#6B7189',
  };
  try {
    const pc = Q.get('col');
    if (pc && /^#[0-9a-f]{6}$/i.test(pc)) cols[ME] = pc;
  } catch (error) {
    report(error);
  }
  SEATS.forEach(s => {
    L.pcol[s] = cols[s];
    document.documentElement.style.setProperty('--' + s, cols[s]);
  });
  // one phone is the screen AND the controller: no phone-swinging, the pad's tap / swipe is used
  try {
    const K = window.SwingKit;
    if (K) {
      K.needPerm = () => false;
      K.askMotion = () => {};
      K.motionRow = () => '';
      if (K.MO) K.MO.ok = false;
    }
  } catch (error) {
    report(error);
  }
  // which inputs come from the TV picture (pins down, bags landed...): read from the rules' "if (!s)" block
  const SCREEN_ACTIONS = new Set((window.TV3D_TVA || {})[KEY] || []);

  const keep = window.LaviKeep(KEY),
    KEPT = () => ({ st, over });
  let st = null,
    v = 0,
    over = null;
  let saved = { seen: {}, settings: { level: LV, len: 'quick' }, record: {} };
  const ctx = {
    get saved() {
      return saved;
    },
    persist() {},
    rid: () => Math.random().toString(36).slice(2, 8),
    lavi() {},
    lights() {},
    ollama: async () => null,
    relay() {},
    blob() {},
    names,
    get players() {
      return SEATS.slice();
    },
    isHost: s => s === ME,
    real: s => s,
    lab: s => s,
    bank: n => (window.TV3D_BANK || {})[n] || [],
    isOn: s =>
      s === ME ||
      (LIVE && line?.here()) || // gone for a while: the rules box for them
      (SEATS.includes(s) && !!((window.TV3D_BOTS || {})[KEY] || {}).wait),
    /* party games wait for a bot like a person */ isBot: s => s !== ME && !LIVE,
    cu: () => 1,
    get level() {
      return LV;
    },
    onePhone: true,
    lag: LIVE ? 120 : 0, // a punch takes this long to be seen on the other phone
    len: 'quick',
    tmul: 1,
    pick3: q => q,
    partyMini() {},
    inParty: () => false,
    seatsOn: () => true,
    rng: () => Math.random(),
    after(ms, fn, who) {
      if (who && who === ME) {
        keep.later(() => {
          if (st && typeof st.dl === 'number') st.dl = Date.now() + 9e6;
        });
        return 0;
      }
      /* nobody is waiting on one phone: your turn never plays itself */ const gid = st && st.gid;
      return keep.after(ms, () => {
        if (!st || st.gid !== gid) return;
        try {
          fn();
        } catch (e) {
          console.error(e);
        }
        push();
      });
    },
    cancel(t) {
      keep.cancel(t);
    },
    finish(w, sum, hl) {
      if (!st || st.over) return;
      st.over = over = { winner: w, summary: sum || '', at: Date.now(), highlights: (hl || []).slice(0, 4) };
      keep.done();
      if (keep.replaying) return;
      keep.out(sendResult);
      if (holding()) {
        setTimeout(push, HOLD + 30);
        if (w === ME || w === 'coop-win' || (Array.isArray(w) && w.includes(ME)))
          setTimeout(() => {
            if (holding() && KEY !== 'tvrps') popCheer('win');
          }, 350);
      }
    },
    toTV(m) {
      keep.out(() => {
        try {
          const x = V();
          x && x.tvMsg && x.tvMsg(m, screenState());
        } catch (e) {
          console.error(e);
        }
      });
    },
    toSeat(s, m) {
      if (s !== ME) return;
      keep.out(() => {
        try {
          const x = V();
          x && x.phMsg && x.phMsg(m, phoneState());
        } catch (e) {
          console.error(e);
        }
      });
    },
    toAll(m) {
      ctx.toTV(m);
      ctx.toSeat(ME, m);
    },
    push() {
      push();
    },
  };
  const seatObject = () =>
    Object.fromEntries(SEATS.map(s => [s, { on: true, name: names[s], col: cols[s], bot: s !== ME && !LIVE }]));
  const base = () => ({
    t: 'state',
    key: KEY,
    screen: 'game',
    now: Date.now(),
    v,
    names,
    seats: seatObject(),
    allSeats: seatObject(),
    match: Object.fromEntries(SEATS.map(s => [s, s])),
    chars: Object.assign({ cols }, window.chars),
    settings: saved.settings,
    intro: null,
    pause: null,
    lavi: { mood: 'happy' },
    pub: st ? Object.assign(G.pub ? G.pub(st) : st.pub, { gid: st.gid, over: st.over }) : null,
    gover: over ? { gid: st.gid, at: over.at } : null,
  });
  function screenState() {
    const s = base();
    if (G.tvpriv && st) s.tvpriv = G.tvpriv(st);
    return s;
  }
  function phoneState() {
    const s = base();
    s.me = ME;
    if (st) s.priv = G.priv ? G.priv(st, ME) : null;
    return s;
  }
  /* your own 3D character leaps up beside the picture when YOU score big (drawn by the phone app, CPH.celebrate), and the final play stays in view for a beat before the end card. Off: __cphOff on the app. */
  const HOLD = 1700,
    COIN_WINS = { tvbowl: 1, tvqb: 1, retrosoccer: 1 },
    COIN_MINIMUMS = { tvskee: 50, tvcandy: 12, tvmanc: 4, tvhang: 30 },
    C0 = {
      tanks: 1,
      tvrps: 1,
      sled: 1,
      // here you already stand in the picture and react there: a second you jumped in front of the others
      ornament: 1,
      tvcorn: 1,
      tvdarts: 1,
      tvarch: 1,
      tvflick: 1,
      tvderby: 1,
      tvbingo: 1, // the page below cheers, the winning card stands on top
    };
  let cp = null,
    cheerBestScore = 0,
    lastGainAt = -1e9,
    lastWordAt = -1e9,
    lastCheerAt = -1e9;
  const cheerApp = () =>
    PAR &&
    PAR.CPH &&
    PAR.CPH.celebrate &&
    !(
      document.documentElement.classList.contains('xph') && KEY !== 'ornament'
    ) /* nobody jumps in front of the snowmen */
      ? PAR.CPH
      : null;
  const holding = () => !!over && !Q.get('duel') && !!cheerApp() && Date.now() - over.at < HOLD;
  function popCheer(w) {
    const a = cheerApp(),
      n = Date.now();
    if (!a || (n - lastCheerAt < 7000 && w !== 'win')) return;
    const g = tvEl.getBoundingClientRect(),
      pad = parseFloat(document.documentElement.style.getPropertyValue('--tvpad')) || 0;
    lastCheerAt = n;
    try {
      a.celebrate(w, Math.round(Math.max(200, Math.min(innerHeight - pad, g.bottom || innerHeight))));
    } catch (error) {
      report(error);
    }
  }
  function scanCheers() {
    if (!st || C0[KEY]) return;
    let q = null;
    try {
      q = G.pub ? G.pub(st) : st.pub || {};
    } catch (_) {
      return;
    }
    /* Rock Paper Scissors, no winner's jump before the hands are shown */ if (
      KEY === 'tvrps' &&
      q.show &&
      (q.at || 0) + 700 > Date.now()
    ) {
      clearTimeout(scanCheers.t);
      scanCheers.t = setTimeout(push, q.at + 760 - Date.now());
      return;
    }
    if (KEY === 'tvcorn') {
      const e = q.res;
      if (e && e.k !== cheerBestScore) {
        cheerBestScore = e.k;
        if (!over && e.seat === ME && (e.mark === 'cornhole' || e.mark === 'airmail' || e.extra === 'push'))
          popCheer('score');
      }
      return;
    }
    if (KEY === 'tvlife') {
      const e = q.ev;
      if (!e || e.n === cheerBestScore) return;
      const old = cp;
      cheerBestScore = e.n;
      cp = 1;
      if (old && !over && ((e.k === 'retire' && e.s === ME) || (e.k === 's2w' && e.win === ME)))
        setTimeout(() => {
          if (!over) popCheer('score');
        }, 900);
      return;
    }
    const F = KEY === 'tvbox' && q.f,
      c = F
        ? (F.kd || {})[F.a === ME ? F.b : F.a]
        : KEY === 'tvcup'
          ? (q.by || {})[ME]
          : KEY === 'tanks'
            ? q.g && q.g.hp && -q.g.hp[ME === 'p1' ? 'p2' : 'p1']
            : q.scores && q.scores[ME];
    if (typeof c !== 'number' || (F && F.a !== ME && F.b !== ME)) return;
    const k = F ? st.gid + ':' + F.id : st.gid; /* a knockdown in Boxing, your own cups in Cup Pong */
    if (!cp || cp.k !== k) {
      cp = { k, c };
      cheerBestScore = 0;
      return;
    }
    const d = (c - cp.c) * (q.lowWins ? -1 : 1);
    cp.c = c;
    if (d <= 0 || over) return;
    const n = Date.now();
    lastGainAt = n;
    if (COIN_WINS[KEY]) {
      if (n - lastWordAt < 3500) {
        lastWordAt = -1e9;
        popCheer('score');
      }
      return;
    }
    if (d >= Math.max(cheerBestScore, COIN_MINIMUMS[KEY] || 0)) {
      cheerBestScore = d;
      popCheer('score');
    }
  }
  try {
    const I = window.ImpactFx,
      h = I && I.hit;
    if (h)
      I.hit = function (x, y, tier) {
        if (tier === 2 && COIN_WINS[KEY]) {
          const n = Date.now();
          if (n - lastGainAt < 3500) {
            lastGainAt = -1e9;
            popCheer('score');
          } else lastWordAt = n;
        }
        return h.apply(this, arguments);
      };
  } catch (error) {
    report(error);
  }
  setTimeout(() => {
    try {
      const a = cheerApp();
      a && a.warm && a.warm();
      if (a && a.touched) addEventListener('pointerdown', a.touched, { capture: true, passive: true });
    } catch (error) {
      report(error);
    }
  }, 3000);
  window.tvGame = { st: () => st, tvS: screenState, phS: phoneState, key: KEY };
  L.seat = ME;
  L.real = ME;
  L.off = 0;
  L.role = 'phone';
  L.send = m => {
    if (!st || !m) return;
    const x = Object.assign({}, m);
    delete x.t;
    if (GUEST) {
      if (m.t !== 'g' || !line) return;
      line.do({ ...x, t: Math.round(performance.now()) });
      return Mine.did(x);
    }
    const who = SCREEN_ACTIONS.has(x.a) ? null : ME;
    const was = m.t === 'g' && inSetup();
    try {
      if (m.t === 'g') keep.do('tap', [who, x]);
      else if (m.t === 'live' && G.live) keep.do('live', [who, m]);
    } catch (e) {
      console.error(e);
    }
    if (was) recordSetup(x, was);
    push();
  };
  L.g = (a, x) => L.send(Object.assign({ t: 'g', a }, x || {}));
  /* a short message in the middle: how to throw, whose turn it is */
  L.toast = (text, ms) => {
    document.querySelector('body > .toast')?.remove();
    const d = document.createElement('div');
    d.className = 'toast';
    d.setAttribute('role', 'status');
    d.textContent = text;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), ms || 2200);
  };
  L.live = (a, x) => L.send(Object.assign({ t: 'live', a }, x || {}));
  // computer players that need to be told what to do (most games play empty seats on their own)
  const BOT = (window.TV3D_BOTS || {})[KEY];
  const botFunction = BOT && (BOT.bot || (typeof BOT === 'function' && BOT));
  keep.on('tap', ([who, m]) => G.input(st, who, m, ctx));
  keep.on('live', ([who, m]) => G.live(st, who, m, ctx));
  keep.on('tick', () => {
    if (G.tick && G.tick(st, ctx)) push();
  });
  keep.on('bots', () => {
    let any = false;
    for (const s of SEATS.slice(1)) {
      try {
        botFunction(st, s, {
          send: m => {
            any = true;
            G.input(st, s, Object.assign({ t: 'g' }, m), ctx);
          },
          ctx,
          bots: SEATS.slice(1),
          now: Date.now(),
        });
      } catch (e) {
        console.error('bot', e);
      }
    }
    if (any) push();
  });
  keep.on('start', h => {
    saved = JSON.parse(h.saved);
    st = G.create(ctx, {});
    st.gid = h.gid;
    st.key = KEY;
    st.t0 = Date.now();
    try {
      G.begin && G.begin(st, ctx);
    } catch (e) {
      console.error(e);
    }
  });
  if (botFunction && !LIVE)
    setInterval(() => {
      if (st && !st.over) keep.do('bots');
    }, 400);
  if (G.tick)
    setInterval(() => {
      if (st && !st.over) keep.do('tick');
    }, 250);

  /* screens */
  const tvEl = document.getElementById('tvstage'),
    phoneFrame = document.getElementById('gm');
  /* a 3D game says when its first picture is still being made ready: a cover instead of an empty colour */
  (function () {
    let cover = null;
    setInterval(() => {
      const waiting = performance.now() - (window.warmingUpAt || -1e9) < 260;
      if (waiting && !cover) {
        cover = document.createElement('div');
        cover.id = 'opening';
        cover.innerHTML = '<span>Getting the picture ready</span><i><u></u><u></u><u></u></i>';
        tvEl.parentNode.appendChild(cover);
      } else if (!waiting && cover) {
        const old = cover;
        cover = null;
        old.classList.add('gone');
        setTimeout(() => old.remove(), 260);
      }
    }, 100);
  })();
  let pq = false;
  /* something happened in the game */
  function push() {
    window.quiet?.stir();
    if (LIVE === 'host' && line && st?.f) line.tell({ now: Date.now(), pub: phoneState().pub });
    refresh();
  }
  function refresh() {
    v++;
    if (pq || keep.replaying) return;
    pq = true;
    requestAnimationFrame(() => {
      pq = false;
      render();
    });
  }
  /* the TV game's words, said for one phone (no "on the TV", no phone swings) */
  const WORDS = (((window.TV3D_CFG || {})[KEY] || {}).words || [])
    .concat([
      ['\\bYou (starts the game on their phone|presses Start)', 'Press Start to play'],
      ['\\bYou picks? the rounds and starts? on their phone', 'Pick the rounds, then press Start'],
      ['\\bYou picks? (the [a-z ]+?|how many [a-z ]+?) and starts? on their phone', 'Pick $1, then press Start'],
      // the same with your own name in front, as most games write it
      ...(names[ME] && names[ME] !== 'You'
        ? [names[ME].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')].flatMap(me => [
            [`${me} (?:starts the game on their phone|presses Start)`, 'Press Start to play'],
            [`${me} picks (the [a-z ]+?|how [a-z ]+?) and starts on their phone`, 'Pick $1, then press Start'],
            [`${me} starts on their phone`, 'Press Start to play'],
          ])
        : []),
      ['\\bYOU.S\\b', 'YOUR'],
      ['\\b(You|YOU) (?:Has|HAS) ', '$1 Have '],
      ['\\bYou is ', 'You are '],
      ['\\bYou has ', 'You have '],
      ['\\bYou (go|need|take)e?s ', 'You $1 '],
      [
        '\\bYou (win|pick|score|get|start|roll|draw|play|lead|kick|break|attack|defend|receive|throw|lose|shoot)s\\b',
        'You $1',
      ],
      ['\\bYou Wins ', 'You Win '],
      ['\\bYou Breaks ', 'You Break '],
      ['\\bYou Kicks ', 'You Kick '],
      ['tap jab \u00b7 swipe up uppercut \u00b7 swipe out hook', 'Tap: jab\nSwipe up: uppercut\nSwipe out: hook'],
      ["\\bYou[\u2019']s\\b", 'Your'],
      ['Draw a card on your phone', 'Draw a card'],
      ['(Tap Draw|Pick a move) on your phone', '$1'],
      ["Your phone buzzes when it's your turn", ''],
      ['([Tt])ouch your phone to hike', '$1ouch the field to hike'],
      ['Line up on your phone, then', 'Line up, then'],
      ['line up on your phone, then hold the big button and toss', 'line up and toss'],
      [': swipe up on your phone', ': swipe up'],
      ['Motion is off for this site, so swipe up instead\\.', ''],
      ['\\(Moving the phone needs the https link\\.\\)', ''],
      [' (is|are) on the TV([.!])', ' $1 in the picture$2'],
      [' on the TV([.!])', '$1'],
      ['Watch the TV[!.]?', 'Watch the game!'],
      ['Look at the TV[!.]?', 'Watch the picture!'],
      ["\\bYou's\\b", 'Your'] /* rv10 */,
      // the Christmas games on a computer
      ...(matchMedia('(hover: hover) and (pointer: fine)').matches
        ? [
            ['Hold left or right to steer\\.', 'Steer with \u2190 and \u2192.'],
            ['tap your item to use it\\.', 'press space to use your item.'],
            ['Tap: (?=throws ahead|drops behind|big boost|super speed)', 'Space: '],
            ['Tap to drop', 'Press space to drop'],
            // a mouse is flicked, not swiped
            ...(['tvbowl', 'tvdarts', 'tvcorn', 'tvskee'].includes(KEY)
              ? [
                  ['Hold and swipe up', 'Hold the mouse button and flick up'],
                  ['\\bswipe\\b', 'flick'],
                ]
              : []),
          ]
        : []),
    ])
    .map(w => [new RegExp(w[0], 'g'), w[1]]);
  function words(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) {
      const t = n.nodeValue;
      if (t.length < 4 || n.fittedText === t) continue;
      let u = t;
      for (const [re, r] of WORDS) u = u.replace(re, r);
      if (u !== t) n.nodeValue = u;
      n.fittedText = u;
    }
  }
  /* some games also draw between two moves, by their own clock */
  new MutationObserver(list => {
    for (const { target, addedNodes } of list) if (addedNodes.length && target.isConnected) words(target);
  }).observe(tvEl, { subtree: true, childList: true });
  function render() {
    scanCheers();
    const T = screenState();
    L.state = T;
    try {
      V().tv(tvEl, T);
    } catch (e) {
      console.error('tv', e);
    }
    const P = phoneState();
    L.state = P;
    L.seat = ME;
    if (holding()) return;
    {
      const ph = over ? 'over' : (P.pub && P.pub.phase) || '';
      if (document.body.dataset.ph !== ph) {
        document.body.dataset.ph = ph;
        fit();
      }
    }
    {
      const C9 = (window.TV3D_CFG || {})[KEY] || {},
        m9 = C9.slimMe && !over && (P.pub || {})[C9.slimMe] === ME ? '1' : '';
      if ((document.body.dataset.mine || '') !== m9) {
        document.body.dataset.mine = m9;
        fit();
      }
    }
    {
      /* while someone else plays, the pad shrinks so the picture gets bigger */ const pb = P.pub || {},
        c = pb.cur != null ? pb.cur : pb.kicker != null ? pb.kicker : pb.turn,
        who = c == null ? null : (Array.isArray(pb.P) && pb.P[c]) || c,
        wt = !over && who != null && who !== ME && document.body.dataset.ph !== 'setup' ? '1' : '';
      if ((document.body.dataset.wait || '') !== wt) {
        document.body.dataset.wait = wt;
        fit();
      }
    }
    if (over) return showOver(P);
    keepPad(P, true);
    try {
      V().ph(phoneFrame, P);
    } catch (e) {
      console.error('pad', e);
    }
    keepPad(P, false);
    if (/^tv(bowl|corn|skee|arch|qb|snow|darts)$/.test(KEY)) {
      /* sp36-idle: nothing to press (the ball is on its way, the result shows): the picture gets the room, not an empty pad */ const b =
        !document.body.dataset.wait &&
        !['setup', ''].includes(document.body.dataset.ph) &&
        (!!phoneFrame.querySelector('.qbpad.wait') ||
          !phoneFrame.querySelector('button,[data-a],input,canvas,[class*="pad"]')) &&
        !padStays
          ? '1'
          : '';
      if ((document.body.dataset.idle || '') !== b) {
        document.body.dataset.idle = b;
        fit();
      }
    }
    try {
      if (
        !hasQuickSetup &&
        document.body.dataset.ph === 'setup' &&
        phoneFrame.querySelector('[data-a]:not([data-a$=go])')
      )
        hasQuickSetup = true;
    } catch (error) {
      report(error);
    }
    try {
      showSteps();
      loadWalkingHero();
    } catch (error) {
      report(error);
    }
    try {
      words(phoneFrame);
      words(tvEl);
    } catch (error) {
      report(error);
    }
    if (picture.moved()) {
      frameBox();
      fitScoreboard();
    }
    if (controls.moved() && !padStays) fitPad();
    showOverlayOnce();
  }
  function lookout(el, read) {
    let changed = true,
      shows = '',
      was = '',
      looks = 0,
      age = 0;
    const note = list => {
        if (list.some(m => m.target !== el || m.type !== 'attributes')) changed = true;
      },
      watch = new MutationObserver(note);
    watch.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    return {
      moved() {
        note(watch.takeRecords()); /* what this very drawing changed counts too */
        if (changed) shows = read(el);
        changed = false;
        const { ph, wait, idle, mine } = document.body.dataset,
          root = document.documentElement,
          now = [shows, ph, wait, idle, mine, innerWidth, innerHeight, root.className, root.style.cssText].join('|');
        if (now !== was || ++age > 7) {
          was = now;
          age = 0;
          looks = 2;
        }
        return looks > 0 && looks-- > 0;
      },
    };
  }
  /* while your own throw is on its way the controls stay where they are, resting, and the button tells what happens: the picture never jumps */
  const THROWS = /^tv(bowl|corn|skee|arch|darts)$/.test(KEY);
  let padStays = null,
    padCopy = null;
  function keepPad(P, before) {
    if (!THROWS) return;
    const pub = P.pub || {},
      mine = !document.body.dataset.wait && !['setup', 'over', ''].includes(pub.phase || '');
    if (before) {
      if (padStays) padStays.remove();
      const live = phoneFrame.querySelector('.skpad, .bwpad, .chpad, .arpad');
      if (!mine || /^(aim|ready)$/.test(pub.phase)) padCopy = null;
      else if (live && !padCopy) padCopy = restingPad();
      return;
    }
    const wait = mine && padCopy && phoneFrame.querySelector('.waitbox:not(:has(button))');
    padStays = wait ? padCopy : null;
    if (!wait) return;
    const say = wait.querySelector('b, h1, h2'),
      more = wait.querySelector('span, small, p'),
      [title, line] = padCopy.told;
    for (const [to, from] of [
      [title, say],
      [line, more],
    ]) {
      const text = from && !/^Watch the/.test(from.textContent) ? from.textContent : '';
      if (to && to.textContent !== text) to.textContent = text;
    }
    phoneFrame.append(padCopy);
  }
  function restingPad() {
    const copy = document.createElement('div');
    copy.className = 'padstays';
    for (const part of phoneFrame.children) copy.append(part.cloneNode(true));
    const drawn = phoneFrame.querySelectorAll('canvas');
    copy.querySelectorAll('canvas').forEach((canvas, i) => {
      if (drawn[i].width && drawn[i].height) canvas.getContext('2d').drawImage(drawn[i], 0, 0);
    });
    copy.querySelectorAll('[data-a]').forEach(button => button.removeAttribute('data-a'));
    const pad = copy.querySelector('.skpad, .bwpad, .chpad, .arpad');
    pad.classList.remove('dn', 'full');
    copy.told = [pad.querySelector('b'), pad.querySelector('span')];
    copy.setAttribute('aria-hidden', 'true');
    return copy;
  }
  /* the page before a throwing game explains itself in three rows with signs, like every other start page; a short phone keeps the plain sentences */
  const SIGN = {
      side: '<circle class="f" cx="12" cy="12" r="3.5"/><path d="M6 8l-4 4 4 4M18 8l4 4-4 4"/>',
      up: '<circle class="f" cx="12" cy="19" r="3.5"/><path d="M12 13V3M7 8l5-5 5 5"/>',
      hold: '<circle class="f" cx="12" cy="9" r="4.5"/><path d="M5 20h14M8 16.5h8"/>',
      time: '<circle cx="12" cy="13" r="8.5"/><path class="p" d="M12 8.5V13l3 2M9.5 2h5"/>',
      star: '<path class="f" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
    },
    HOW = {
      tvbowl: [
        ['side', 'Line up with the arrows'],
        ['up', 'Hold and swipe up to roll'],
        ['side', 'Bend the end of your swipe to curve it'],
      ],
      tvdarts: [
        ['side', 'Drag on the little board to aim'],
        ['up', 'Hold and swipe up to throw'],
        ['star', 'A medium swipe hits where you aim'],
      ],
      tvcorn: [
        ['side', 'Line up with the arrows'],
        ['up', 'Hold and swipe up, faster goes farther'],
        ['star', 'In the hole is 3, on the board is 1'],
      ],
      tvskee: [
        ['side', 'Pick your spot with the arrows'],
        ['up', 'Hold and swipe up to roll. Medium lands in the middle'],
        ['star', 'Rings are 10 to 50, corner cups are 100'],
      ],
      tvarch: [
        ['hold', 'Hold the button to draw your bow'],
        ['side', 'Slide to aim, a little into the wind, then let go'],
        ['star', 'The gold middle is worth 10'],
      ],
      tvderby: [
        ['hold', 'Hold the button to load up'],
        ['time', 'Let go when the ball reaches the plate'],
        ['side', 'Early goes left, late goes right'],
      ],
      tvsnow: [
        ['hold', 'Hold to wind up, let go in the green to throw'],
        ['side', 'Walk with the stick, tap a face to aim'],
        ['star', "Three hits and you're out. Last one standing wins"],
      ],
    }[KEY];
  function showSteps() {
    if (!HOW || over || document.body.dataset.ph !== 'setup' || phoneFrame.querySelector('.howrows')) return;
    const said = [...phoneFrame.querySelectorAll(':scope > p.hs')].filter(p => p.textContent.trim().endsWith('.'));
    if (!said.length) return;
    const rows = document.createElement('ul');
    rows.className = ['tvdarts', 'tvsnow'].includes(KEY) ? 'howrows long' : 'howrows';
    rows.innerHTML = HOW.map(
      ([sign, text]) =>
        `<li><i><svg viewBox="0 0 24 24" aria-hidden="true">${SIGN[sign]}</svg></i><span>${text}</span></li>`,
    ).join('');
    for (const p of said) p.classList.add('said');
    said[said.length - 1].after(rows);
  }
  let drawings = 0;
  const picture = lookout(tvEl, () => ++drawings),
    controls = lookout(phoneFrame, el => el.innerHTML.replace(/ style="[^"]*"/g, ''));
  function fitScoreboard() {
    /* sp54 the score row always ends inside the screen (four players were cut off at both sides) */ const r =
        tvEl.querySelector('.score-panel-wrap.fit>.score-panel>.score-panel-row'),
      w = r ? r.offsetWidth : 0,
      W = tvEl.offsetWidth,
      k = w && W < 1900 ? Math.min(0.86, (W - 40) / w) : 0.86;
    if (fitScoreboard.k !== k) {
      fitScoreboard.k = k;
      tvEl.style.setProperty('--sbk', k.toFixed(3));
    }
  }
  setInterval(() => {
    if (st && !over) refresh();
  }, 250);
  let FB = null; /* frame the part of the TV picture that matters (measured live, so any number of players fits) */
  function frameBox() {
    const F = ((window.TV3D_CFG || {})[KEY] || {}).fbox,
      ph = document.body.dataset.ph;
    if (!F) return;
    if (['setup', 'over'].includes(ph) || (F.ph && !F.ph.includes(ph))) {
      if (FB) {
        FB = null;
        fit();
      }
      return;
    }
    if (!FB && !document.documentElement.classList.contains('foc')) document.documentElement.classList.add('foc');
    const s = tvEl.getBoundingClientRect(),
      k = s.width / (tvEl.offsetWidth || 1920);
    if (!k || document.documentElement.classList.contains('big')) return;
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    tvEl.querySelectorAll(F.sels && F.sels[ph] ? F.sels[ph][0] : F.sel).forEach(e => {
      const q = e.getBoundingClientRect();
      if (q.width < 2) return;
      a = Math.min(a, (q.left - s.left) / k);
      b = Math.min(b, (q.top - s.top) / k);
      c = Math.max(c, (q.right - s.left) / k);
      d = Math.max(d, (q.bottom - s.top) / k);
    });
    if (c - a < 60) return;
    const m = F.m == null ? 22 : F.m,
      mx = F.sels && F.sels[ph] ? F.sels[ph][1] : 0;
    a = Math.max(0, a - m - mx);
    c += mx;
    b = Math.max(0, b - m);
    c = Math.min(1920, c + m);
    d = Math.min(1080, d + m + (F.b || 0));
    const N = [a, b, c - a, d - b];
    if (FB && N.every((v, i) => Math.abs(v - FB[i]) < 26)) return;
    FB = N;
    fit();
  }
  let OB = null; /* where the TV board sits on the 1920x1080 stage */
  function showOverlayOnce() {
    const C = (window.TV3D_CFG || {})[KEY] || {};
    if (!C.once) return;
    const R = document.documentElement;
    const up9 = innerHeight > innerWidth;
    if (C.cap && OB && OB.up !== up9) OB = null;
    if (!OB) {
      const el = tvEl.querySelector(C.once.tv),
        s = tvEl.getBoundingClientRect(),
        k = s.width / (tvEl.offsetWidth || 1920);
      if (!el || !k) return;
      const r = el.getBoundingClientRect();
      OB = { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k, up: up9 };
      fit();
    }
    if (!R.classList.contains('once')) return;
    for (const [ps, ts] of C.once.map) {
      const pe = [...phoneFrame.querySelectorAll(ps)],
        te = [...tvEl.querySelectorAll(ts)];
      pe.forEach((e, i) => {
        const t = te.length === pe.length ? te[i] : te[0];
        if (!t) return;
        let r = t.getBoundingClientRect();
        if (te.length === 1 && pe.length > 1) {
          const cw = r.width / pe.length;
          r = { left: r.left + cw * i, top: r.top, width: cw, height: r.height };
        }
        /* one board, a row of buttons: one column each */ Object.assign(e.style, {
          position: 'fixed',
          left: r.left + 'px',
          top: r.top + 'px',
          width: r.width + 'px',
          height: r.height + 'px',
          margin: '0',
          zIndex: 30,
          opacity: 0,
          boxSizing: 'border-box',
        });
      });
    }
  }
  function fitPad() {
    // the pad's controls must fit the strip under the TV picture: shrink them if needed
    if (document.body.dataset.ph === 'setup' || document.documentElement.classList.contains('once')) {
      phoneFrame.style.setProperty('--pz', 1);
      return;
    }
    const z0 = +getComputedStyle(phoneFrame).getPropertyValue('--pz') || 1,
      z = 1;
    if (z0 !== 1) phoneFrame.style.setProperty('--pz', 1); /* always measured at full size, so it can grow back */
    const need = Math.max(
        phoneFrame.scrollHeight + (phoneFrame.scrollHeight > phoneFrame.clientHeight ? 14 : 0),
        document.documentElement.classList.contains('foc')
          ? (() => {
              const g = phoneFrame.getBoundingClientRect();
              let q = 0;
              phoneFrame.querySelectorAll('*').forEach(e => {
                const y = e.getBoundingClientRect();
                if (y.height) q = Math.max(q, y.bottom);
              });
              return (q - g.top + 10) / z;
            })()
          : 0,
      ),
      have = phoneFrame.clientHeight;
    const k = Math.max(
      document.body.dataset.wait || document.body.dataset.idle ? 0.3 : 0.55,
      Math.min(1, have / Math.max(1, need)),
    );
    const key =
      have +
      '|' +
      innerWidth +
      '|' +
      phoneFrame.querySelectorAll('*').length +
      '|' +
      phoneFrame.textContent.length +
      '|' +
      k.toFixed(2);
    let k1 = k;
    if (fitPad.key === key) k1 = fitPad.k; /* nothing changed: same size as last time */
    else {
      /* rows squeezed into each other count as "does not fit" too: step down until nothing sticks out of its box */
      const out = () => {
        for (const e of phoneFrame.querySelectorAll('*')) {
          if (e.closest('svg') || !e.parentElement || e.parentElement === phoneFrame) continue;
          const cs = getComputedStyle(e);
          if (
            cs.position === 'absolute' ||
            cs.position === 'fixed' ||
            cs.display === 'inline' ||
            cs.transform !== 'none'
          )
            continue;
          const a = e.getBoundingClientRect(),
            b = e.parentElement.getBoundingClientRect(),
            po = getComputedStyle(e.parentElement).overflowY;
          if (a.height && b.height && po !== 'auto' && po !== 'scroll' && a.bottom > b.bottom + 3) return true;
        }
        return false;
      };
      phoneFrame.style.setProperty('--pz', k.toFixed(3));
      let q = k,
        bad = out();
      while (bad && q > 0.6) {
        q -= 0.06;
        phoneFrame.style.setProperty('--pz', q.toFixed(3));
        bad = out();
      }
      k1 = bad ? k : q;
      fitPad.key = key;
      fitPad.k = k1;
    }
    if (k1 < 0.995) phoneFrame.style.setProperty('--pz', k1.toFixed(3));
    else phoneFrame.style.setProperty('--pz', 1);
  }
  /* a setup sheet with room to spare shows who is playing: your 3D character and your opponent */
  let walkingHero = null;
  function loadWalkingHero() {
    if (document.body.dataset.ph !== 'setup' || over) {
      if (walkingHero) {
        walkingHero.remove();
        walkingHero = null;
      }
      return;
    }
    const go = phoneFrame.querySelector(':scope > .btn.pink, :scope > .dmph > .btn.pink');
    if (!go || SOLO) return;
    // beside a picture that already shows who plays, the same faces stand there once, not twice
    if (
      document.documentElement.classList.contains('land') &&
      innerWidth >= 900 &&
      tvEl.innerText.includes(names[ME]) &&
      tvEl.innerText.includes(names[SEATS[1]])
    ) {
      walkingHero?.remove();
      walkingHero = null;
      return;
    }
    if (walkingHero && walkingHero.parentNode === go.parentNode) return fitHero();
    const last = go.previousElementSibling,
      room = innerHeight - (last ? last.getBoundingClientRect().bottom : 0) - 110;
    if (room < 170) return;
    if (!walkingHero) {
      walkingHero = document.createElement('div');
      walkingHero.className = 'wkhero';
      walkingHero.innerHTML = `<i></i><b>VS</b><span>${L.esc(names[ME])}</span><span>${L.esc(names[SEATS[1]])}</span>${[ME, SEATS[1]].map(s => `<u data-first="${L.esc([...names[s]][0] || '')}">${L.av(s)}</u>`).join('')}`; // round faces until the figures stand there
      const box = walkingHero.firstChild;
      // three or more: everybody's face in a row, nobody is left out
      if (SEATS.length > 2) {
        walkingHero.classList.add('crowd');
        walkingHero.innerHTML = SEATS.map(
          s =>
            `<div><u data-first="${L.esc([...names[s]][0] || '')}">${L.av(s)}</u><span>${L.esc(names[s])}</span></div>`,
        ).join('');
      } else
        loadGamePlayers3d().then(g => {
          const O = g && g.overlay && g.overlay(box);
          if (O) {
            O.place(ME, 0.25, 0.97, 'cheer', { h: 4.3 });
            O.place(SEATS[1], 0.75, 0.97, 'happy', { h: 4.3 });
          }
        });
    }
    go.parentNode.insertBefore(walkingHero, go);
    fitHero();
    setTimeout(loadWalkingHero, 700); // the picture beside it may have drawn the players by now
  }
  /* on a very small phone the words may leave too little for the faces: then no half faces */
  function fitHero() {
    walkingHero.style.display = '';
    if (walkingHero.offsetHeight < 130) walkingHero.style.display = 'none';
  }
  function paintIf(el, h) {
    if (el.drawnHtml === h) return;
    el.drawnHtml = h;
    el.innerHTML = h;
  }
  function place() {
    const sc = ((st && (G.pub ? G.pub(st) : st.pub)) || {}).scores;
    if (!sc || typeof sc[ME] !== 'number') return null;
    const low = !!((G.pub ? G.pub(st) : st.pub) || {}).lowWins,
      n = 1 + SEATS.filter(s => s !== ME && (low ? sc[s] < sc[ME] : sc[s] > sc[ME])).length,
      w = over && over.winner;
    return w === ME ? 1 : typeof w === 'string' && SEATS.includes(w) ? Math.max(2, n) : n;
  }
  /* the end card is a real results moment. Your own 3D character celebrates (or sulks, with the winner celebrating beside you), a place medal, every player's score, confetti on a win. */
  const ORD = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  function loadGamePlayers3d() {
    if (window.GamePlayers3d) return Promise.resolve(window.GamePlayers3d);
    return new Promise(r => {
      const sc = document.createElement('script');
      sc.src = 'gn3dgames.js';
      sc.onload = () => r(window.GamePlayers3d || null);
      sc.onerror = () => r(null);
      document.body.appendChild(sc);
    });
  }
  /* stills of the players' own 3D characters for every L.fig on the phone. The flat figure is only used when 3D is not there. */
  {
    const FP = {},
      full0 = L.full,
      fig0 = L.fig,
      face = m =>
        /cheer|win|proud|smug|clap/.test(m) ? 'cheer' : /sad|pout|cry|angry|shocked|lose/.test(m) ? 'sulk' : 'idle';
    let no3 = false,
      q = Promise.resolve();
    const pic = u =>
      `<img src="${u}" alt="" draggable="false" style="display:block;width:100%;height:100%;object-fit:cover">`;
    const FC = () => (!window.caches ? Promise.reject(0) : caches.open('gn-figs')),
      DAY3 = 2592e5;
    const fkey = (s, m) => {
      const t = JSON.stringify(window.CH && CH.get ? CH.get(s) : {}) + '|' + m;
      let a = 5381,
        b = 52711;
      for (let i = 0; i < t.length; i++) {
        const x = t.charCodeAt(i);
        a = (a * 33) ^ x;
        b = (b * 31) ^ x;
      }
      return new URL(
        'fig-' + (a >>> 0).toString(36) + (b >>> 0).toString(36) + '-' + t.length + '.png',
        document.baseURI,
      ).href;
    };
    const fget = u =>
      FC()
        .then(c => c.match(u))
        .then(r => (r && Date.now() - +r.headers.get('x-t') < DAY3 ? r.blob() : null))
        .then(b => {
          if (b && b.size > 500) {
            window.figuresDrawn = (window.figuresDrawn || 0) + 1;
            return b;
          }
          return null;
        })
        .catch(() => null);
    const fput = (u, b) => {
      if (b && b.size > 500)
        FC()
          .then(async c => {
            const ks = await c.keys();
            for (const k of ks.slice(0, Math.max(0, ks.length - 23))) await c.delete(k);
            await c.put(u, new Response(b, { headers: { 'content-type': 'image/png', 'x-t': String(Date.now()) } }));
          })
          .catch(() => {});
    };
    const shot = m => ({ w: 420, h: 420, anim: m, t: m === 'cheer' ? 0.45 : 0.2, y0: -0.05, y1: 1.07 });
    const keep = (s, m, u, b) => {
      if (b && u === fkey(s, m)) fput(u, b);
      return b;
    };
    /* the app around the game has the characters loaded already: it draws the picture, and a board game never loads them */
    const fromApp = async (s, m, u) => {
      const C = PAR && PAR.C3D;
      if (!C || !C.still) return null;
      const c = await C.still(window.CH && CH.get ? CH.get(s) : {}, shot(m));
      return c && keep(s, m, u, await new Promise(r => c.toBlob(r)));
    };
    const ownPicture = async (s, m, u) => {
      const g = await loadGamePlayers3d(),
        G3 = g && g.load && (await g.load());
      if (!G3 || !G3.snapshot) throw 0;
      const c = window.CH && CH.get ? CH.get(s) : {};
      await G3.preload(c);
      const picture = await G3.snapshotSoon(c, shot(m));
      return keep(s, m, u, await new Promise(r => picture.toBlob(r)));
    };
    const want = (s, m) => {
      const k = s + '|' + m;
      if (FP[k] !== undefined || no3) return;
      FP[k] = '';
      const u = fkey(s, m);
      q = q
        .then(() => fget(u))
        .then(
          hit =>
            hit ||
            (window.GamePlayers3d ? ownPicture(s, m, u) : fromApp(s, m, u).catch(() => null)).then(
              b => b || ownPicture(s, m, u),
            ),
        )
        .then(b => {
          if (!b) throw 0;
          FP[k] = URL.createObjectURL(b);
          document.querySelectorAll('.fig[data-fk="' + k + '"]').forEach(e => {
            e.innerHTML = pic(FP[k]);
          });
        })
        .catch(() => {
          no3 = true;
          document.querySelectorAll('.fig[data-fk]').forEach(e => {
            if (!e.firstChild) {
              const [x, y] = e.dataset.fk.split('|');
              e.innerHTML = full0(x, y === 'cheer' ? 'cheer' : y === 'sulk' ? 'sad' : 'happy');
            }
          });
        });
    };

    L.fig = (s, mood, cls) => {
      if (no3 || !s) return fig0(s, mood, cls);
      const m = face(mood || ''),
        k = s + '|' + m;
      want(s, m);
      return `<div class="fig ${cls || ''} ${s}" data-fk="${k}">${FP[k] ? pic(FP[k]) : ''}</div>`;
    };
    if (KEY === 'tvderby')
      L.full = (s, mood) =>
        no3 || !s ? full0(s, mood) : L.fig(s, mood); /* sp38: the turn card shows your own 3D character */
    setTimeout(() => {
      const go = () => {
        want(ME, 'idle');
        if (SEATS[1]) want(SEATS[1], 'idle');
      };
      window.requestIdleCallback ? requestIdleCallback(go, { timeout: 3000 }) : go();
    }, 2500);
  }
  /* a sent Boxing game: your punches, knockdowns and a win against the computer make your score */
  const duelBox = (who = ME) => {
    const f = KEY === 'tvbox' && Q.get('duel') && st && st.f;
    if (!f) return null;
    const o = f.a === who ? f.b : f.a,
      l = f.landed[who] || 0,
      k = f.kd[o] || 0,
      w = !!over && over.winner === who;
    return {
      n: l + 50 * k + (w ? 100 : 0),
      t: `${l} punch${l === 1 ? '' : 'es'}, ${k} knockdown${k === 1 ? '' : 's'}${w ? ' and the win' : ''}`,
    };
  };
  function showOver(s) {
    if (Q.get('duel') && !LIVE) {
      const dB = duelBox(),
        sc = dB
          ? dB.n
          : (() => {
              try {
                const x = (G.pub ? G.pub(st) : st.pub || {}).scores;
                return x && typeof x[ME] === 'number' ? x[ME] : null;
              } catch (_) {
                return null;
              }
            })(); /* your run in a score duel */
      return paintIf(
        phoneFrame,
        `<div class="tvover"><h1>${sc != null ? 'You scored ' + L.esc(String(sc)) : 'All done!'}</h1><p>${dB ? dB.t + '.<br>' : ''}Your score is sent. Higher score wins.</p><button class="btn pink big" data-t3="quit">Done</button></div>`,
      );
    }
    const C = (window.TV3D_CFG || {})[KEY] || {},
      w = over.winner,
      { won, kid, tie } = outcome();
    const pb = (st && (G.pub ? G.pub(st) : st.pub)) || {},
      sc = pb.scores,
      pl = place(),
      n = SEATS.length;
    const wseat =
      !C.coop && !won && !tie && typeof w === 'string' && SEATS.includes(w)
        ? w
        : Array.isArray(w) && !won
          ? w.find(x => SEATS.includes(x))
          : null;
    const kind = C.coop || won ? 'win' : tie ? 'tie' : 'lose';
    const medal =
      !C.coop && !kid && pl && n > 1
        ? `<div class="tvmedal m${Math.min(pl, 4)}">${ORD(pl)}<small>of ${n}</small></div>`
        : '';
    const rows =
      !C.coop && sc && n > 1
        ? `<div class="tvsc">${SEATS.filter(x => typeof sc[x] === 'number')
            .sort((a, b) => sc[b] - sc[a])
            .map(
              x =>
                `<span class="${x === ME ? 'me' : ''}"><i style="background:${L.pcol[x] || '#ccc'}"></i>${L.esc(names[x] || x)}<b>${KEY === 'tvlife' && !pb.theme ? (sc[x] < 0 ? '−$' : '$') + Math.abs(sc[x]).toLocaleString('en-US') : sc[x]}</b></span>`,
            )
            .join('')}</div>`
        : '';
    const h = `<div class="tvover ${kind}"><div class="tvfig"></div>${medal}<h1>${C.coop ? 'Nice teamwork!' : won ? 'You won!' : tie ? "It's a tie!" : kid || w === 'cpu' ? 'The computer won!' : wseat ? L.esc(names[wseat] || '') + ' won!' : 'Good game'}</h1><p>${L.esc(L.past(over.summary).replace(/\bYou (score|lead)s\b/, 'You $1'))}</p>${rows}${LIVE ? '<button class="btn pink big" data-t3="quit">Done</button></div>' : `<button class="btn pink big" data-t3="again">Play again</button><div class="tvrow">${hasQuickSetup && canQuickStart ? '<button class="tvchip" data-t3="set">Change settings</button>' : ''}<button class="tvchip" data-t3="tv"><svg data-wk28tv viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px;margin-right:4px" fill="none" stroke="#C2347A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="13" rx="3" fill="#FFD3E6"/><path d="M8 21h8"/></svg>Play together on the TV</button><button class="tvchip" data-t3="quit">Done</button></div></div>`}`;
    if (phoneFrame.drawnHtml === h) return;
    paintIf(phoneFrame, h);
    const box = phoneFrame.querySelector('.tvfig');
    if (!box) return;
    loadGamePlayers3d().then(g => {
      const O = g && g.overlay && g.overlay(box);
      if (!O) {
        box.remove();
        return;
      }
      if (wseat) {
        O.place(wseat, 0.3, 0.98, 'win', { h: 4.3 });
        O.place(ME, 0.7, 0.98, pl && pl < n ? 'cheer' : 'sad', { h: 4.3 });
      } else O.place(ME, 0.5, 0.98, kind === 'lose' ? 'sad' : kind === 'tie' ? 'cheer' : 'win', { h: 4.6 });
    });
    if (kind === 'win' && window.ImpactFx && ImpactFx.burst) {
      const r = box.getBoundingClientRect();
      [0, 450, 900].forEach((t, i) =>
        setTimeout(() => {
          try {
            ImpactFx.burst(r.left + r.width * (0.3 + 0.2 * i), r.top + r.height * 0.45, 2);
          } catch (error) {
            report(error);
          }
        }, t),
      );
    }
  }
  /* how it ended for you; the end card and the saved result both say this */
  function outcome() {
    const w = over.winner,
      won = w === ME || w === 'coop-win' || (Array.isArray(w) && w.includes(ME)),
      // Snowball Fight: a computer kid won, so no "A tie!" with a gold medal
      kid = w === 'tie' && /\(computer\) won the most rounds/.test(over.summary || '');
    return { won, kid, tie: w === 'tie' && !kid && !(place() > 1) }; // two others may share the first place
  }
  function sendResult() {
    const { won, tie } = outcome(),
      msg = {
        tv3d: 'over',
        g: KEY,
        me: ME,
        win: won,
        tie,
        place: place(),
        n: SEATS.length,
        level: LV,
        summary: over.summary,
        solo: SOLO,
        low: !!(G.pub ? G.pub(st) : st.pub || {}).lowWins,
        score: (() => {
          try {
            const dB = duelBox();
            if (dB) return dB.n;
            const sc = (G.pub ? G.pub(st) : st.pub || {}).scores;
            return sc && typeof sc[ME] === 'number' ? sc[ME] : null;
          } catch (_) {
            return null;
          }
        })(),
        duel: Q.get('duel') || null,
        live: LIVE,
        scores: LIVE && { [ME]: duelBox(ME)?.n || 0, [THEM]: duelBox(THEM)?.n || 0 },
        ms: keep.played(),
      };
    try {
      PAR && PAR.postMessage(msg, '*');
    } catch (error) {
      report(error);
    }
    try {
      L.sfx(msg.win ? 'win' : 'lose');
    } catch (error) {
      report(error);
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-t3]');
    if (!b) return;
    const a = b.dataset.t3;
    try {
      L.sfx('tap');
    } catch (error) {
      report(error);
    }
    if (a === 'again') {
      start('again');
      return;
    }
    if (a === 'set') {
      start('set');
      return;
    }
    if (a === 'tv') {
      try {
        PAR && PAR.postMessage({ tv3d: 'tv', g: KEY }, '*');
      } catch (error) {
        report(error);
      }
      return;
    }
    if (a === 'quit') {
      try {
        PAR && (keep.end(), PAR.postMessage({ tv3d: 'close', g: KEY }, '*'));
      } catch (error) {
        report(error);
      }
      if (!PAR) history.back();
      return;
    }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b || !phoneFrame.contains(b)) return;
    const x = V();
    if (x && x.act) {
      const S = phoneState();
      L.state = S;
      x.act(b.dataset.a, b, S, e);
      push();
    }
  });
  /* played this game before? Then skip the settings page: last time's choices are put back and the game starts by itself after a short "Same settings as last time" card with a Change settings button. First time, and score duels, still open on the settings page. */
  if (Q.get('duel') && !window.plainTables) document.documentElement.classList.add('t3duel');
  const SETUP_KEY = 'tv3d-set-' + KEY,
    /* the page before a score duel has shown the rules and its Play button already: no second page with the same rules */
    sentGame = !!Q.get('duel') && !LIVE,
    canQuickStart = sentGame || (!Q.get('duel') && Q.get('setup') !== '1');
  let quickSetup = null,
    quickMemory = {},
    hasQuickSetup = false,
    stopCount = () => {};
  try {
    const q = JSON.parse(localStorage.getItem(SETUP_KEY) || 'null');
    if (q && typeof q === 'object') {
      quickSetup = q;
      hasQuickSetup = !!q._o;
      delete q._o;
      quickMemory = Object.assign({}, q);
    }
  } catch (error) {
    report(error);
  }
  if (sentGame) {
    /* both play the same game, so nobody's own settings count here */
    quickSetup = {};
    quickMemory = {};
    hasQuickSetup = false;
  }
  const inSetup = () => !!st && !st.over && ((G.pub ? G.pub(st) : st.pub) || {}).phase === 'setup';
  function recordSetup(m, was) {
    if (!was || !m || !m.a) return;
    if (m.a !== 'go') {
      if (m.a !== 'shuffle' && m.a !== 'side') quickMemory[m.a] = Object.assign({}, m);
      return;
    }
    if (inSetup()) return;
    quickSetup = Object.assign({}, quickMemory);
    try {
      localStorage.setItem(SETUP_KEY, JSON.stringify(Object.assign({ _o: hasQuickSetup ? 1 : 0 }, quickSetup)));
    } catch (error) {
      report(error);
    }
  }
  function stopQuickStart() {
    stopCount();
    document.body.classList.remove('qs');
    const b = document.getElementById('t3qs');
    if (b) b.remove();
  }
  function goQuickStart() {
    stopQuickStart();
    if (!inSetup()) return;
    keep.do('tap', [ME, { a: 'go' }]);
    push();
  }
  function startQuickStart(again) {
    stopQuickStart();
    if (!quickSetup || !canQuickStart || !inSetup()) return;
    for (const k of Object.keys(quickSetup)) keep.do('tap', [ME, Object.assign({}, quickSetup[k])]);
    if (again) {
      goQuickStart();
      return;
    }
    document.body.classList.add('qs');
    const b = document.createElement('div');
    b.id = 't3qs';
    b.innerHTML = `<p>${hasQuickSetup ? 'Same settings as last time' : 'Get ready!'}</p><i><u></u></i>${hasQuickSetup ? '<button type="button" class="tvchip">Change settings</button>' : ''}`;
    document.body.appendChild(b);
    const c = b.querySelector('button');
    if (c)
      c.addEventListener('click', () => {
        stopQuickStart();
        try {
          L.sfx('tap');
        } catch (error) {
          report(error);
        }
        push();
      });
    // long enough to reach for the button, and never shorter than the game needs to load
    const atOnce = ['tvderby', 'tvbox'].includes(KEY); // the ball or the first punch comes by itself
    const [least, most] = hasQuickSetup ? [1300, 2100] : atOnce ? [2000, 3000] : [500, 1500];
    b.querySelector('u').style.animationDuration = least + 'ms';
    stopCount = window.FirstPicture.whenReady(least, most, goQuickStart);
  }
  function start(mode) {
    over = null;
    phoneFrame.drawnHtml = null;
    phoneFrame.innerHTML = '';
    keep.start(
      { gid: Math.random().toString(36).slice(2, 10), saved: JSON.stringify(saved), lv: LV, q: Q.toString() },
      KEPT,
    );
    if (Q.get('duel')) keep.done(); /* a sent score is one run, it can't be opened twice */
    push();
    if (mode === 'set') stopQuickStart();
    else startQuickStart(mode === 'again');
  }
  /*
   * live with the other phone, which runs the rules: your own punch, dodge and guard show at once, not only when the
   * other phone has answered. The answer then takes over (whether it landed is always the other phone's word)
   */
  const WIND = { jab: 350, hook: 500, upper: 570 },
    REST = { jab: 380, hook: 650, upper: 760 };
  const Mine = {
    moves: [], // mine, newest last: { x, at, act, k }
    count: 0,
    did(x) {
      const now = L.now(),
        fight = st?.f;
      if (!fight || st.phase !== 'fight' || fight.down) return;
      if (x.a === 'guard') this.guard = { on: !!x.on, until: now + 1500 };
      else if (x.a === 'dodge') {
        if (fight.dodge[ME]?.next > now) return;
        this.dodge = { d: ['L', 'R'].includes(x.d) ? x.d : 'B', until: now + 480, next: now + 950, at: now };
      } else if (x.a === 'punch') {
        const h = x.h === 'L' ? 'L' : 'R',
          type = WIND[x.type] ? x.type : 'jab';
        if (this.moves.some(m => m.h === h && now < m.at + REST[m.type])) return;
        this.guard = null;
        this.moves.push({ k: 'mine' + ++this.count, h, type, at: now });
      } else return;
      st = this.into(st);
      push();
    },
    /* the match as it came, with what this phone did since */
    into(match) {
      const fight = match.f,
        now = L.now();
      if (!fight) return match;
      if (this.fight !== fight.id) Object.assign(this, { fight: fight.id, moves: [], guard: null, dodge: null });
      const acts = fight.acts.filter(act => !String(act.k).startsWith('mine'));
      for (const act of acts) {
        if (act.s !== ME || !WIND[act.type]) continue;
        const move = this.moves.find(m =>
          m.real ? m.real === act.k : m.h === act.h && m.type === act.type && act.t0 > m.at - 300,
        );
        if (move) move.real = act.k;
      }
      // no answer for so long: it didn't count
      this.moves = this.moves.filter(m => (m.real ? acts.some(act => act.k === m.real) : now - m.at < 2500));
      const shown = acts.map(act => {
        const move = this.moves.find(m => m.real === act.k);
        return move ? { ...act, k: move.k, t0: Math.min(move.at, act.t0) } : act;
      });
      if (match.phase === 'fight' && !fight.down)
        for (const { real, k, h, type, at } of this.moves)
          if (!real) shown.push({ k, s: ME, h, type, t0: at, land: at + WIND[type] });
      const f = { ...fight, acts: shown };
      if (this.guard && now < this.guard.until) f.guard = { ...f.guard, [ME]: this.guard.on };
      if (this.dodge && now < this.dodge.at + 1600) f.dodge = { ...f.dodge, [ME]: this.dodge };
      return { ...match, f };
    },
  };
  /* the other phone's punches as far apart as they were thrown: on a slow line two can arrive at once */
  const Theirs = {
    tap: 0,
    due: 0,
    take({ t, ...message }) {
      const now = performance.now(),
        gap = t - this.tap;
      this.due = gap > 0 && gap < 1000 ? Math.min(now + 450, Math.max(now, this.due + gap)) : now;
      this.tap = t;
      const play = () => {
        if (Match.began && !over) keep.do('tap', [THEM, message]);
        push();
      };
      if (this.due - now < 8) play();
      else setTimeout(play, this.due - now);
    },
  };
  /* live with the other phone: a page that says what we are waiting for, until both are ready */
  let line = null;
  const Match = {
    ready: false, // this phone has its picture
    theirs: false, // so has the other one
    began: false,
    say(title, text) {
      let page = document.getElementById('livewait');
      if (!title) return page?.remove();
      if (!page) {
        page = document.createElement('div');
        page.id = 'livewait';
        page.setAttribute('role', 'status');
        page.innerHTML =
          '<div><b></b><p></p><i><u></u><u></u><u></u></i><button type="button" class="tvchip" data-t3="quit">Leave</button></div>';
        document.body.appendChild(page);
      }
      page.querySelector('b').textContent = title;
      page.querySelector('p').textContent = text;
    },
    look() {
      const friend = names[THEM];
      if (over) return this.say();
      if (!line.here()) {
        this.theirs = false;
        if (!this.began && !this.stopped)
          return this.say(`Waiting for ${friend}`, `${friend} opens Boxing and taps “Box live” too.`);
        if (LIVE === 'host' && !line.left()) return; // the rules box for them until they are back
        return this.say(
          line.left() ? `${friend} left the ring` : `Looking for ${friend}`,
          'The fight goes on when they are back.',
        );
      }
      if (!this.ready || !this.theirs) return this.say(`${friend} is here!`, 'Getting the ring ready…');
      this.say();
      if (LIVE === 'host' && !this.began) this.begin();
    },
    begin() {
      this.began = true;
      if (this.stopped) start(); // they left and came back: a new fight
      this.stopped = false;
      keep.do('tap', [ME, { a: 'rounds', v: 3 }]);
      keep.do('tap', [ME, { a: 'go' }]);
      push();
    },
    heard(message) {
      if (message.a === 'ready') {
        this.theirs = true;
        return this.look();
      }
      if (LIVE === 'host') return Theirs.take(message);
      if (!message.pub) return;
      this.theirs = this.began = true;
      // the other phone's clock, as the quickest message so far tells it
      const ahead = message.now - Date.now();
      if (this.gid !== message.pub.gid || ahead > L.off || L.off - ahead > 1500) L.off = ahead;
      if (this.gid !== message.pub.gid) {
        this.gid = message.pub.gid;
        over = null;
      }
      st = Mine.into(message.pub);
      if (st.over && !over) {
        over = { ...st.over, at: Date.now() };
        sendResult();
      }
      this.look();
      push();
    },
    open() {
      line = PAR.LiveMatch.open(Q.get('duel'), {
        heard: message => this.heard(message),
        changed: () => {
          if (line && this.ready && line.here()) line.do({ a: 'ready' });
          if (line?.left() && LIVE === 'host' && this.began && !over) {
            this.began = false;
            this.stopped = true;
            keep.end();
            line.tell(null);
          }
          if (line) this.look();
        },
      });
      this.look();
      window.FirstPicture.whenReady(200, 9000, () => {
        this.ready = true;
        if (line.here()) line.do({ a: 'ready' });
        this.look();
      });
    },
  };
  window.tvGame.start = start;
  window.tvGame.finishNow = w => {
    try {
      ctx.finish(w || ME, 'Test finish');
    } catch (e) {
      console.error(e);
    }
    push();
  };
  addEventListener('resize', fit);
  /* a phone that was just turned tells a moment later where its camera is */
  addEventListener('resize', () => setTimeout(fit, 800));
  fit();
  window.FirstPicture.whenPicked(Q, ({ level }) => {
    if (level) saved.settings.level = LV = level;
    window.tvGame.kept = !!KEPT0 && keep.resume(KEPT);
    if (window.tvGame.kept) {
      render();
      window.WaitingRoom && window.WaitingRoom.welcome();
    } else if (GUEST) {
      /* the ring, empty, until the host's phone sends the match */
      st = RULES.pub(RULES.create(ctx, {}));
      st.gid = 'waiting';
      push();
    } else start();
    if (LIVE) Match.open();
    window.FirstPicture.shown();
  });
  /* a phone held sideways loses this much at the left and right to its camera. The page around the game knows it for sure */
  function cameraSide() {
    const size = innerWidth + 'x' + innerHeight,
      now = performance.now();
    if (cameraSide.size === size && now - cameraSide.at < 700) return cameraSide.px;
    let page = document;
    try {
      if (parent.innerWidth === innerWidth) page = parent.document;
    } catch (error) {
      report(error);
    }
    const probe = page.createElement('div');
    probe.style.cssText =
      'position:fixed;visibility:hidden;padding:0 env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)';
    page.body.append(probe);
    const style = getComputedStyle(probe);
    cameraSide.px = Math.round(
      Math.max(parseFloat(style.paddingLeft) || 0, parseFloat(style.paddingRight) || 0) * 0.85,
    );
    cameraSide.size = size;
    cameraSide.at = now;
    probe.remove();
    return cameraSide.px;
  }
  function fit() {
    // the TV picture is laid out for 1920 wide: scale it to the phone
    const asked = (window.TV3D_CFG || {})[KEY] || {},
      w = innerWidth,
      h = innerHeight,
      /* a short phone gives the buttons more room, a thumb needs them that big */
      C = h > w && h < 620 && asked.shortPad ? { ...asked, pad: asked.shortPad } : asked,
      land = w > h,
      R = document.documentElement;
    const big = R.classList.contains('big'),
      SLIM =
        !land &&
        !big &&
        (C.slim || []).includes(document.body.dataset.ph) &&
        (!C.slimMe || document.body.dataset.mine === '1');
    R.classList.toggle('slim', SLIM);
    /* on an almost square screen (an open folding phone) the board alone would show half of the side panel:
       the whole picture fits there */
    const resting = document.body.dataset.wait || document.body.dataset.idle,
      /* on a tablet held upright the height decides the size: one height for every turn, so the picture doesn't jump */
      onePad = !land && w >= 600 && C.tabletPad,
      nearPad = Math.round(h * (onePad || (resting ? 0.22 : C.pad || 0.34))),
      nearOk = C.focus && !land && !(C.wide && w / C.focus[2] > ((h - nearPad) / C.focus[3]) * 1.15),
      near = nearOk && !['setup', 'over'].includes(document.body.dataset.ph),
      boardOnly =
        land && C.boardOnly && !['setup', 'over'].includes(document.body.dataset.ph) && (C.focus || C.boardOnly);
    let sc,
      W,
      H,
      pad = 0,
      top = 0,
      left = 0,
      rot = '';
    if (big) {
      sc = Math.min(h / 1920, w / 1080);
      W = 1920;
      H = 1080;
      left = Math.round((w + 1080 * sc) / 2);
      top = Math.round((h - 1920 * sc) / 2);
      rot = ' rotate(90deg)';
    } else if (land && C.ovl) {
      sc = Math.min(w / 1920, h / 1080);
      W = /^retro/.test(KEY) && w / h > 1.8 ? Math.min(2480, Math.round(w / (h / 1080))) : 1920;
      if (W > 1920) sc = h / 1080;
      /* a tablet: the field fills the whole screen instead of leaving dark bars above and below */
      if (/^retro/.test(KEY) && h > 560 && w / h < 1.76) {
        sc = h / 1080;
        W = Math.max(1400, Math.round(w / sc));
        sc = w / W;
      }
      H = 1080;
      top = Math.round((h - 1080 * sc) / 2);
      left = Math.round((w - W * sc) / 2);
    } else if (land) {
      /* buttons and picture both keep clear of the phone's camera */
      const edge = cameraSide(),
        // a tablet or computer has room for a larger hand of cards, tiles or a larger Bingo card beside the table
        roomy = w > 1000 && h > 620 && /^tv(bingo|fish|dom)$/.test(KEY),
        // a pad with one big button needs less room than the picture
        slimPad = C.side && !['setup', 'over'].includes(document.body.dataset.ph) ? C.side : 0.38,
        pw = Math.min(Math.round(Math.max((w - 2 * edge) * slimPad, C.sideMin || 0)), roomy ? 416 : 320),
        room = w - pw - 2 * edge;
      R.style.setProperty('--camera-side', edge + 'px');
      R.style.setProperty('--side-pad', pw + edge + 'px');
      R.classList.toggle('roomy', roomy);
      /* a 3D game draws itself for any shape: it gets the whole height, with no empty bars */
      sc = C.tall ? h / 1080 : Math.min(room / 1920, h / 1080);
      W = C.tall ? Math.round(room / sc) : 1920;
      H = 1080;
      /* the board alone, as high as the phone: the list beside it says what the pad says */
      if (boardOnly) {
        sc = Math.min(room / boardOnly[2], h / 1080);
        left = Math.round((room - boardOnly[2] * sc) / 2);
      }
      top = Math.round((h - 1080 * sc) / 2);
      /* Cup Pong: the table without the empty floor beside it, as tall as the phone */
      if (KEY === 'tvcup') {
        sc = Math.max(h / 1080, room / 1360);
        left = Math.round(room / 2 - 680 * sc);
        top = Math.round((h - 1080 * sc) / 2);
      }
      /* Air Hockey, QB Toss: the middle of the picture as high as the phone, C.middle wide at least */
      if (C.middle && !['setup', 'over'].includes(document.body.dataset.ph)) {
        sc = Math.min(h / 1080, room / C.middle);
        left = Math.round(room / 2 - 960 * sc);
        top = Math.round((h - 1080 * sc) / 2);
      }
      left += edge;
      /* Sled Race: one arrow on each side of the picture, a thumb on each */
      if (C.keysBeside) {
        const key = Math.min(150, Math.round(w * 0.14));
        R.style.setProperty('--key-left', key + 'px');
        R.style.setProperty('--side-pad', pw - key + edge + 'px');
        left += key;
        top = Math.max(8, top);
      }
    } else if (SLIM) {
      sc = w / 1920;
      W = 1920;
      H = 1080;
      pad = h;
    } /* the pad gets the whole phone */
    else if (C.once && OB && !land && !['setup', 'over'].includes(document.body.dataset.ph)) {
      const m = 10;
      sc = Math.min((w - 2 * m) / OB.w, (h * (C.cap || 0.62)) / OB.h);
      W = 1920;
      H = 1080;
      pad = Math.round(h * (C.pad || 0.3));
      sc = Math.min(sc, (h - pad - 2 * m) / OB.h);
      left = Math.round(w / 2 - (OB.x + OB.w / 2) * sc);
      top = Math.round((h - pad - OB.h * sc) / 2 - OB.y * sc);
    } /* small board games show the board once, big, and you tap it */
    else if (near) {
      const [fx, fy, fw, fh] = C.focus;
      pad = nearPad;
      sc = Math.min(w / fw, (h - pad) / fh);
      W = 1920;
      H = 1080;
      left = Math.round(w / 2 - (fx + fw / 2) * sc);
      const gap = h - pad - fh * sc;
      if (C.snug) pad += Math.max(0, Math.round(gap));
      else if (gap > 74) pad += Math.round(gap - 62);
      /* no empty bands, the pad gets the room */ top = Math.round(
        (h - pad - fh * sc) * (gap > 74 ? 0.12 : 0.5) - fy * sc,
      );
    } /* show the board part of the TV picture, as big as the phone allows */
    else if (C.fbox && FB && !land && !['setup', 'over'].includes(document.body.dataset.ph)) {
      const [fx, fy, fw, fh] = FB;
      sc = Math.min(w / fw, (h * (C.fbox.max || 0.46)) / fh);
      pad = Math.round(h - fh * sc);
      W = 1920;
      H = 1080;
      left = Math.round(w / 2 - (fx + fw / 2) * sc);
      top = Math.round(-fy * sc);
    } else if (C.crop || C.ovl) {
      /* a sideways game held upright = picture on top, controller under it */ pad = Math.round(
        h * ((document.body.dataset.wait || document.body.dataset.idle) && !C.still ? 0.17 : C.pad || 0.3),
      );
      sc = Math.min((h - pad) / 1080, w / (C.minw || 700));
      pad = Math.max(pad, h - Math.round(1080 * sc));
      W = 1920;
      H = 1080;
      left = Math.round((w - 1920 * sc) / 2);
    } /* fill the picture by height, keep the middle */
    else if (C.wide) {
      sc = w / 1920;
      W = 1920;
      H = 1080;
      pad = C.pad ? Math.round(h * C.pad) : Math.round(h - 1080 * sc);
      const gap = h - pad - 1080 * sc,
        big1 = C.pad && gap > 74;
      if (big1) pad += Math.round(gap - 62);
      top = big1 ? 0 : Math.max(0, Math.round((h - pad - 1080 * sc) / 2));
    } else {
      pad = Math.round(
        h *
          ((document.body.dataset.wait || document.body.dataset.idle) && !C.nowait
            ? Math.min(C.pad || 0.3, 0.17)
            : C.pad || 0.3),
      );
      sc = w / 1080;
      W = 1080;
      H = Math.round((h - pad) / sc);
    }
    R.classList.toggle(
      'foc',
      !!(C.fbox && FB && !land && !big && !['setup', 'over'].includes(document.body.dataset.ph)),
    );
    R.classList.toggle('ovl', !!C.ovl);
    R.classList.toggle('upr', !!((C.crop || KEY === 'retrobowl') && !land && !big));
    R.style.setProperty('--vx', Math.max(0, Math.round(960 - w / sc / 2)) + 'px');
    /* how much of the TV picture is cut off left and right */ R.classList.toggle('turnme', false);
    R.classList.toggle('tvwide', !!(C.wide && !land) && !(C.once && OB));
    R.classList.toggle('once', !!(C.once && OB && !land && !big));
    R.classList.toggle('focus', !!(nearOk && !big));
    R.classList.toggle('land', land);
    R.style.setProperty('--tvpad', pad + 'px');
    tvEl.style.top = top + 'px';
    tvEl.style.left = left + 'px';
    tvEl.style.width = W + 'px';
    tvEl.style.height = H + 'px';
    tvEl.style.transform = `translate(0,0)${rot} scale(${sc})`;
    /* Sled Race on a short phone: nothing of the other half beside yours */
    const only = boardOnly || (near && C.snug && C.focus);
    tvEl.style.clipPath = only ? `inset(0 ${1920 - only[0] - only[2]}px 0 ${only[0]}px)` : '';
  }
  /* on a tall phone, a wide TV picture can be tapped to see it sideways, full size; tap again to go back */
  document.getElementById('tvwrap').addEventListener('click', e => {
    const C = (window.TV3D_CFG || {})[KEY] || {};
    if (!C.wide || C.once || innerWidth > innerHeight) return;
    if (e.target.closest('button,[data-a],input')) return;
    document.documentElement.classList.toggle('big');
    fit();
    try {
      L.sfx('tap');
    } catch (error) {
      report(error);
    }
    try {
      localStorage.setItem('tv3d-bigseen', '1');
    } catch (error) {
      report(error);
    }
    const t = document.getElementById('bighint');
    if (t) t.remove();
  });
  setTimeout(() => {
    const C = (window.TV3D_CFG || {})[KEY] || {};
    let seen = 0;
    try {
      seen = localStorage.getItem('tv3d-bigseen');
    } catch (error) {
      report(error);
    }
    if (!C.wide || C.once || C.fbox || seen || innerWidth > innerHeight) return;
    const t = document.createElement('div');
    t.id = 'bighint';
    t.textContent = 'Tap the picture to see it bigger';
    document.getElementById('tvwrap').appendChild(t);
    setTimeout(() => t.remove(), 6000);
  }, 2500);

  /* a way out mid-game. The phone's games that run the TV game had no X until the end card. Round X, asks first, then closes like the end card's Done. Kept off the game's HUD by GNXD. */
  (function () {
    /* how to play */ const HOW = window.plainTables
      ? null
      : {
          tvbowl: [
            'Most pins wins',
            'Tap the arrows to move and turn.',
            'Hold the big button and swipe up to roll. Bend the end of your swipe to curve the ball.',
            'Knock down all ten with one ball for a strike, with two for a spare. Both earn bonus points from your next balls.',
          ],
          tvcup: [
            'Sink every cup first',
            'You get 2 balls a turn. Flick the ball up toward the cups.',
            'A longer, faster flick goes farther.',
            'Sink both balls and you throw again.',
            'The cups close up at 6 and at 3 left.',
          ],
          tvskee: [
            'Most points wins',
            'Use the arrows to pick your spot, then swipe up to roll.',
            'Rings score 10 on the outside up to 50 in the middle.',
            'The two small corner cups score 100.',
            'You get 3 turns of 3 balls.',
          ],
          retrobowl: [
            'Score more than the other team',
            'With the ball, pick a play with X, Y or B.',
            'Drag back on the left and let go to throw, or tap A to run.',
            'While running, swipe up or down on the left to dodge, forward to dive.',
            'On defense, guess run or pass with X or Y, then touch the runner to tackle. A jumps for passes.',
            'To kick, tap A to stop the power in the green, then tap A when the line looks right.',
          ],
          retrosoccer: [
            'Score more goals than they do',
            'With the ball, drag on the left toward a teammate to pass or toward the goal to shoot, then let go.',
            'A longer drag is harder. Too hard goes over the goal.',
            'On defense, move with the stick. A slides at the ball, but never from behind.',
            'On a penalty against you, pick where to dive before the kick.',
          ],
          tvws: [
            'Find the most words',
            'Drag across a word: across, down or slanted.',
            'The words to find are in the list. Each one counts for whoever finds it first.',
            'It ends when every word is found or the time is up.',
          ],
          draw: [
            'Fool everyone with your titles',
            'Draw your secret title before the time is up.',
            'For each other drawing, make up a title that sounds real.',
            'Then pick the title you think is the real one.',
            'Finding it is 500 points, and so is each player your title fools. The artist gets 1,000 for each player who finds it.',
            'The second round counts double.',
          ],
          tvarch: [
            'Most points wins',
            'Hold the button to draw your bow. Wait until it is fully drawn, or the arrow drops short.',
            'Slide your finger to move the sight, then let go to shoot.',
            'The gold middle is worth 10, the outside ring is worth 1.',
            'Aim a little into the wind. It gets stronger each round.',
          ],
          tvflick: [
            'Score past the keeper',
            'Swipe up from the ball to shoot. A faster swipe goes higher.',
            'Curve your swipe to bend the ball.',
            'A goal is 10, a top corner is 30, the target is 50.',
            'A tie goes to sudden death.',
          ],
          tvqb: [
            'Most points wins',
            'Touch the field to start the play.',
            'Drag to aim ahead of a receiver, then let go to throw.',
            'A catch scores the yards you gain. A touchdown scores 50.',
            'A tie goes to sudden death.',
          ],
          tvbox: [
            'Knock them down or win the cards',
            'Tap LEFT or RIGHT to jab.',
            'Swipe up for an uppercut. Swipe out for a hook.',
            'Hold both to guard.',
            'Dodge, then punch right away. That counter does double damage and can’t be blocked.',
          ],
          tvderby: [
            'Most home runs wins',
            'Hold the button to load up.',
            'Let go to swing when the ball reaches the plate.',
            'Early goes left, late goes right.',
            'A tie goes to the longest total distance.',
          ],
          tvcorn: [
            'First to 21',
            'Line up, then swipe up to toss the bag.',
            'In the hole is 3, on the board is 1.',
            'Only the difference counts: your points cancel out theirs each round.',
            'A bag that hits the ground first doesn’t count.',
          ],
          tvsnow: [
            'Last one standing wins',
            'Move with the stick. Hold the big button to wind up, then let go to throw.',
            'Hold DUCK inside your fort to hide and make more snowballs.',
            'Three hits and you’re out.',
          ],
          tvhockey: [
            'Get the puck in their goal',
            'Drag your finger to move your mallet.',
            'Hit the puck while you are moving for a harder shot.',
            'Guard your goal at the bottom.',
            'With two players, first to the goal count wins.',
          ],
          tvdarts: [
            'Count-Up or 301',
            'Drag to aim, then swipe up to throw. You get 3 darts a turn.',
            'The thin outer ring doubles the number, the inner ring triples it. The bullseye is 50.',
            'Count-Up: the highest total wins.',
            '301: get down to exactly zero. Go under and that turn is a bust.',
          ],
          lifeSchool: [
            'Win the House Cup',
            'Answer the hat to find your house, then pick a wand with a lucky number.',
            'Flick the wheel and fly. Red spaces stop you to pick classes, a pet or a club.',
            'Classes and pets give house points at every feast. Dark spaces are mischief.',
            'Spell cards stay secret until the end. 10 gold is 1 point.',
            'The house with the most points wins the cup.',
          ],
          tvlife: [
            'Retire with the most money',
            'Pick college or a career. College costs $100,000, but its careers pay the most.',
            'Flick the wheel and drive that many spaces.',
            'Pass a pay day to get paid.',
            'Life tiles are worth secret money at the end.',
            'Your cash, house and Life tiles all count. Loans cost you extra.',
          ],
          tvclue: [
            'Who, with what, and where?',
            'Roll and walk into a room.',
            'Suggest a person and a weapon in that room. The others show you a card if they have one.',
            'Mark off every card you see. What nobody has is in the envelope.',
            'Corner rooms have a secret passage.',
            'Accuse only when you’re sure. If you’re wrong, you’re out, but you still show cards.',
          ],
          mystery: [
            'Who took the sack, where, and how?',
            'Roll the die and walk to a place.',
            'Name a suspect and a tool there. The others show you a card if they have one.',
            'Cards you see are crossed off. What nobody has is in the secret envelope.',
            'Accuse only when you’re sure. If you’re wrong, you’re out, but you still show cards.',
          ],
          tvcandy: [
            'First to the Candy Castle',
            'Tap the cards and hop to the next square of that color. Two squares on the card means hop twice.',
            'A picture card sends you straight to that pink square, even backward.',
            'Land on a shortcut to climb it.',
            'Bubble gum holds you until you draw its color.',
            'Sweet Swap trades places with the leader.',
          ],
          tvsea: [
            'Last fleet afloat wins',
            'Drag your ships to move them, tap to turn them, then tap Ready.',
            'Each round, pick 3 squares to fire at. Everyone fires at once.',
            'Ships never touch, not even at the corners. Use that to rule out squares.',
            'A ship sinks when all of its squares are hit.',
          ],
          tvsorry: [
            'Get all your pawns Home',
            'A 1, 2 or 3 brings a pawn out of Start. A 2 also lets you draw again.',
            'A 4 goes backward. A 7 can be split between two pawns.',
            'A 10 goes forward 10 or back 1. An 11 goes forward or swaps places.',
            'Sorry! takes a pawn from Start and bumps someone back to theirs.',
            'Land on a slide that isn’t your color and you ride it, bumping everyone on the way.',
          ],
          tvdom: [
            'Lowest score wins',
            'Match the number at the end of a train.',
            'Play on your own train, the Mexican Train, or any train that is open.',
            'Can’t play? Pick up one tile. Still stuck? Your train opens to everyone.',
            'Play a double and it has to be covered.',
            'The round ends when someone runs out. The dots left in your hand count against you.',
          ],
          tvfish: [
            'Most sets of four wins',
            'Pick a card you hold and ask someone for it.',
            'If they have any, you get them all and go again.',
            'If not, go fish: draw a card. Draw the one you asked for and you go again.',
            'Four of a kind makes a set.',
          ],
          tvwho: [
            'Find their secret person',
            'Ask a yes or no question.',
            'Flip down everyone it rules out.',
            'Guess when you’re sure. A right guess wins, a wrong one loses.',
          ],
          tvbingo: [
            'Shout BINGO first',
            'Tap your numbers when they are called. Auto-mark can do it for you.',
            'Finish the pattern, then tap BINGO!',
            'Two people on the same ball share it.',
          ],
          tvdg: [
            'Keep the streak going',
            'One of you picks a word and draws it.',
            'The other one spells it from the letter tiles.',
            'You play as a team. A right guess keeps your streak alive.',
          ],
          tvhang: [
            'Guess it before the drawing is done',
            'Pick a letter. You get 10 points each time it shows up, and you go again.',
            'A wrong letter draws the next part and ends your turn.',
            'Solve the whole thing for 50 points, plus 10 for each hidden letter.',
            'Six wrong guesses and the drawing is done.',
          ],
          tanks: [
            '3 hits wins',
            'Drag around the picture to aim your tank.',
            'Set the power, then tap FIRE!',
            'Watch the wind. It pushes your shot.',
            'You have 20 seconds a shot.',
          ],
          tvc4: [
            'Four in a row',
            'Tap a column to drop your disc.',
            'Get four in a row: across, down or slanted.',
            'Block them before they get there.',
          ],
          tvttt: ['Three in a row', 'Take turns filling a square.', 'Get three in a row: across, down or slanted.'],
          tvuttt: [
            'Win three little boards in a row',
            'Each little board is its own tic tac toe.',
            'The square you pick sends them to that same board.',
            'If that board is finished, they can play anywhere.',
          ],
          tvrps: [
            'Rock Paper Scissors',
            'Pick your hand. They can’t see it.',
            'Rock beats scissors, scissors beats paper, paper beats rock.',
          ],
          tvmanc: [
            'Most seeds in your store wins',
            'Tap one of your pits. Its seeds drop one by one toward your store.',
            'Last seed in your store? You go again.',
            'Last seed in an empty pit on your side captures the seeds across from it.',
            'When one side runs out, the other side keeps what is left.',
          ],
          ornament: [
            'Most points wins',
            'Swipe up to toss an ornament onto a hook.',
            'Higher hooks score more. The star is worth 100.',
            'Take turns until everyone is out of ornaments.',
          ],
          chimney: [
            'Most points wins',
            'Your sleigh flies over the houses. Tap to drop a present.',
            'Get it down a chimney to score. The glowing ring counts double.',
          ],
          snowman: [
            'Stack your snowman high',
            'A snowball swings above you. Tap to drop it.',
            'Line it up. If it hangs over too far, it all falls down.',
          ],
          sled: [
            'First across the line',
            'Hold an arrow to turn. Keep holding to drift.',
            'Drive through a present to get an item, then tap it to use it.',
            'Three laps.',
          ],
        }[KEY === 'tvlife' && st && st.theme ? 'lifeSchool' : KEY];
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const WITH_KEYS = {
        tvbox: {
          1: 'Jab with F (left) or J (right).',
          2: 'D and K are uppercuts, S and L are hooks.',
          3: 'Hold space to guard. Dodge with ←, ↓ and →.',
        },
        retrobowl: {
          2: 'Drag back on the left and let go to throw, or press A to run.',
          4: 'On defense, guess run or pass with X or Y, then steer with the arrow keys. A jumps for passes.',
          5: 'To kick, press A to stop the power in the green, then A again when the line looks right.',
        },
        retrosoccer: { 3: 'On defense, run with the arrow keys. A slides at the ball, but never from behind.' },
        tvhockey: { 1: 'Move the mouse to move your mallet.' },
      };
      if (HOW && WITH_KEYS[KEY]) Object.assign(HOW, WITH_KEYS[KEY]);
    }
    if (KEY === 'sled' && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      HOW[1] = 'Turn with ← and →. Keep holding to drift.';
      HOW[2] = 'Drive through a present to get an item, then press space to use it.';
    }
    if (['chimney', 'snowman'].includes(KEY) && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      HOW[1] = HOW[1].replace('Tap', 'Press space or click');
      // the space bar does what a finger on the large button does
      document.addEventListener('keydown', event => {
        const pad = event.code === 'Space' && !event.repeat && document.querySelector('[data-xpad="drop"]');
        if (!pad || event.target.closest?.('button')) return;
        event.preventDefault();
        pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
      });
    }
    const X = document.createElement('button');
    X.id = 't3x';
    X.type = 'button';
    X.setAttribute('aria-label', 'Leave this game');
    X.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>';
    document.body.appendChild(X);
    try {
      window.GNXD &&
        GNXD(X, () => {
          if (document.documentElement.classList.contains('hyxon')) return [{ l: 10, t: 10 }];
          if (
            !document.body.dataset.ph ||
            document.body.dataset.ph === 'setup' ||
            document.documentElement.classList.contains('slim')
          )
            return [{ r: 10, t: 10 }];
          /* always right: the title starts at the left */ /* the how-to sheet has no picture: top corner */ if (
            document.body.dataset.ph === 'ready' &&
            innerHeight > innerWidth &&
            document.querySelector('#tvstage :is(.rbtv,.rbprev,.rsprev)')
          )
            return [{ r: 10, t: 10 }];
          /* held sideways these pictures start with names or the game's sign in the corner: the X stands under them */
          const below = { chimney: 0.125, snowman: 0.125, ornament: 0.22, tvlife: 64 }[KEY];
          if (below && document.documentElement.classList.contains('land')) {
            const wide = document.getElementById('tvstage').getBoundingClientRect().width * 0.5625; // the picture's own height
            return [
              { l: 10, t: below > 1 ? below : Math.round(Math.max(0, innerHeight - wide) / 2 + wide * below + 6) },
            ];
          }
          const w = document.getElementById('tvwrap');
          if (!w) return;
          const r = w.getBoundingClientRect();
          if (r.height < 60 || r.bottom > innerHeight - 80) return;
          const t = Math.round(r.bottom - 54);
          return [
            { l: 10, t },
            { r: 10, t },
            { l: 10, t: 64 },
            { l: 10, t: 10 },
            { r: 10, t: 10 },
          ];
        });
    } catch (error) {
      report(error);
    } // the TV game draws its names and scores at the top of its picture, out of reach of a page check: sit at the picture's bottom corner
    setInterval(() => {
      let o = !!document.querySelector('.tvover,#t3xs,#livewait');
      try {
        const g = window.parent !== window && window.parent.document.getElementById('gnx');
        if (g && !g.hidden) o = true;
      } catch (error) {
        report(error);
      }
      /* the app's own round X is showing: one X only */ if (X.hidden !== o) X.hidden = o;
    }, 400);
    X.addEventListener('click', e => {
      e.stopPropagation();
      try {
        L.sfx('tap');
      } catch (error) {
        report(error);
      }
      if (document.getElementById('t3xs')) return;
      const d = document.createElement('div');
      d.id = 't3xs';
      d.innerHTML =
        '<div class="t3xc" role="dialog" aria-label="Leave this game"><b>Leave this game?</b><p>You\u2019ll go back to home.</p><button class="btn pink big" data-t3x="leave">Leave game</button>' +
        (HOW ? '<button class="tvchip" data-t3x="how">How to play</button>' : '') +
        '<button class="tvchip" data-t3x="stay">Keep playing</button></div>';
      document.body.appendChild(d);
      X.hidden = true;
      d.addEventListener('click', ev => {
        const b = ev.target.closest('[data-t3x]');
        if (!b && ev.target !== d) return;
        ev.stopPropagation();
        if (b && b.dataset.t3x === 'how') {
          const c = d.firstChild;
          c.setAttribute('aria-label', 'How to play');
          c.classList.add('wkhow');
          c.innerHTML =
            '<b>' +
            HOW[0] +
            '</b><ol>' +
            HOW.slice(1)
              .map(x => '<li>' + x + '</li>')
              .join('') +
            '</ol><button class="btn pink big" data-t3x="stay">Got it</button>';
          return;
        }
        d.remove();
        if (b && b.dataset.t3x === 'leave') {
          try {
            PAR && (keep.end(), PAR.postMessage({ tv3d: 'close', g: KEY }, '*'));
          } catch (error) {
            report(error);
          }
          if (!PAR) history.back();
        }
      });
    });
  })();
  if (PAR && PAR.answerTaps) PAR.answerTaps(document);
  if (PAR && PAR.holdIsPlaying) PAR.holdIsPlaying(document);
})();
