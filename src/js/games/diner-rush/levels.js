/* Diner Rush: the levels and their goals */
/* Diner Dash levels + play together */
const DNUI = { pick: null, last: null, res: null };
const REST = [
  { name: "Lavi's Diner", pat: 'check', floor: '#FBEBD3', floor2: '#F3D3BD' },
  {
    name: 'Tiki Hut',
    floor: '#E9D9A6',
    plank: 'rgba(120,100,50,.22)',
    wall: '#BFE9E1',
    stripe: '#1FA89A',
    tint: 'rgba(31,168,154,.12)',
    carpet: '#2E9E5B',
    cf: '#8A5A2E',
    cs: '#B07A45',
  },
  {
    name: 'Seaside Grill',
    pat: 'check',
    floor: '#DCEEF7',
    floor2: '#D1E7F3',
    wall: '#FFFFFF',
    stripe: '#2E6FD0',
    tint: 'rgba(46,111,208,.10)',
    carpet: '#1F4FA8',
    cf: '#1F4FA8',
    cs: '#3E7BE0',
  },
  {
    name: 'Pizza Garden',
    pat: 'check',
    floor: '#F6E7C8',
    floor2: '#EEDCC0',
    wall: '#FFF6E0',
    stripe: '#2E8B3A',
    tint: 'rgba(46,139,58,.12)',
    carpet: '#B3261E',
    cf: '#2E8B3A',
    cs: '#49A657',
  },
  {
    name: 'Starlight Lounge',
    pat: 'diamond',
    floor: '#3A3166',
    floor2: '#3F366E',
    wall: '#2B2350',
    stripe: '#E7B84B',
    tint: 'rgba(231,184,75,.10)',
    carpet: '#7A1F5C',
    cf: '#4B2A7A',
    cs: '#6A45A6',
  },
];
const NLV = 60;
window.dinerPlainRestaurant = S => REST[(S.cfg && S.cfg.r) || 0];
/* sideways phone: stretch the canvas over the whole screen; upright phone: put it back the way the app made it */
window.dinerFitScreen = (c, G) => {
  const cv = c.canvas,
    dpr = (ARS && ARS.dpr) || 1,
    btn = document.querySelector('.cpmenu');
  if (G.full) {
    const w = Math.round(innerWidth * dpr),
      h = Math.round(innerHeight * dpr);
    if (cv.width !== w || cv.height !== h || cv.style.position !== 'fixed') {
      cv.width = w;
      cv.height = h;
      cv.style.position = 'fixed';
      cv.style.left = '0';
      cv.style.top = '0';
      cv.style.width = '100vw';
      cv.style.height = '100vh';
      cv.style.zIndex = '50';
      if (btn) {
        btn.style.position = 'fixed';
        btn.style.zIndex = '60';
        btn.style.left = '8px';
        btn.style.top = 'auto';
        btn.style.bottom = '8px';
        btn.style.transform = '';
        btn.dataset.dn = '';
      }
    }
    c.setTransform((dpr * innerHeight) / 100, 0, 0, (dpr * innerHeight) / 100, 0, 0);
  } else if (cv.style.position === 'fixed') {
    cv.style.position = '';
    cv.style.left = '';
    cv.style.top = '';
    cv.style.zIndex = '';
    const w = cv.parentElement.clientWidth || 360,
      k = w / 100;
    ARS.k = k;
    cv.style.width = w + 'px';
    cv.style.height = Math.round(ARS.H * k) + 'px';
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(ARS.H * k * dpr);
    if (btn) {
      btn.style.position = '';
      btn.style.zIndex = '';
      btn.style.left = '';
      btn.style.top = '';
      btn.style.bottom = '';
      btn.dataset.dn = '';
    }
    c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
  }
};
window.dinerPattern = (c, TH, W, K) => {
  const s = TH.pat === 'diamond' ? 9 : 8;
  c.fillStyle = TH.floor2;
  if (TH.pat === 'check') {
    for (let y = K - 12, r = 0; y < 100; y += s, r++)
      for (let x = (r % 2) * s; x < W; x += 2 * s) c.fillRect(x, y, s, s);
    c.strokeStyle = 'rgba(0,0,0,.06)';
    c.lineWidth = 0.25;
    for (let y = K - 12; y < 100; y += s) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(W, y);
      c.stroke();
    }
  } else {
    for (let y = K - 12, r = 0; y < 104; y += s, r++)
      for (let x = (r % 2) * s - s; x < W + s; x += 2 * s) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + s * 0.5, y + s * 0.5);
        c.lineTo(x, y + s);
        c.lineTo(x - s * 0.5, y + s * 0.5);
        c.closePath();
        c.fill();
      }
    c.fillStyle = 'rgba(255,230,150,.5)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 47.3) % W,
        y = K - 8 + ((i * 29.7) % (108 - K));
      c.beginPath();
      c.arc(x, y, 0.35, 0, 7);
      c.fill();
    }
  }
};
/* goal for 1 star and for 3 stars per level, set from thousands of simulated rounds (see tools/dnsim.js) */
const GOALS = /*GOALS*/ [
  [1100, 3300],
  [1150, 3300],
  [1350, 3900],
  [1500, 3900],
  [1700, 3600],
  [1950, 3900],
  [2100, 4300],
  [2300, 4450],
  [2300, 4800],
  [2400, 5850],
  [2700, 7000],
  [3400, 7300],
  [3400, 7900],
  [3400, 8150],
  [3750, 8350],
  [4200, 10100],
  [4950, 11850],
  [5200, 11850],
  [5900, 13750],
  [6450, 13750],
  [5900, 13750],
  [7050, 14350],
  [7050, 15950],
  [8250, 16450],
  [8000, 13850],
  [8250, 18000],
  [9550, 19650],
  [10450, 19650],
  [10450, 19650],
  [10450, 19750],
  [11200, 24050],
  [11900, 25400],
  [13600, 25400],
  [14450, 25900],
  [12750, 25100],
  [14500, 32100],
  [14500, 32800],
  [15700, 32800],
  [15700, 32800],
  [18750, 36150],
  [17450, 33800],
  [18300, 33800],
  [18300, 36700],
  [20400, 39100],
  [20200, 33650],
  [24550, 49550],
  [26550, 49550],
  [26550, 52350],
  [26550, 54050],
  [27250, 54050],
];
const r50 = v => Math.round(v / 50) * 50;
const NEWS = {
  0: 'Drag customers to a table, then tap what lights up.',
  2: 'Teens hate waiting in line. Seniors are patient but slow.',
  3: 'Dessert! Happy tables order a sweet for a bigger tip.',
  4: 'A third color! Seat each group on chairs their color used last time for a streak bonus.',
  6: 'Big eaters order twice.',
  10: 'Thieves! If someone runs for the door, tap them. Some diners come alone now.',
  13: 'Phone talkers annoy the tables next to them. Bookworms hate it most.',
  16: 'A food critic may visit. Serve them fast to clear a strike.',
  20: 'Families need a high chair: tap it, then their table.',
  24: 'Spills slow you down. Tap a puddle to mop it.',
  30: 'VIPs tip triple but hate waiting.',
  40: 'Birthday parties always order cake.',
  45: 'A counter! Single diners can sit on the stools. More customers tonight.',
};
const dnCfg = dn => {
  if (!dn)
    return {
      tables: 6,
      rate: 1,
      kinds: null,
      minN: 2,
      maxN: 4,
      colors: 4,
      mix: true,
      mixAt: 30,
      T: 120,
      goal: null,
      r: 0,
      k: 0,
      cook: 1,
      calm: 0.75,
    };
  const n0 = dn.lv,
    n = n0 >= 50 ? dinerRoomOf(n0) * 10 + 9 : n0,
    r = dinerRoomOf(n0),
    k = dinerNumberInRoom(n0),
    co = dn.mode === 'co',
    rush = k === 4 || k === 10,
    gala = k === 9 || k === 11,
    G = GOALS[n0] || [900 + n * 40, 2000 + n * 90],
    goal = r50(G[0] * (co ? 1.9 : 1)),
    expert = Math.max(goal + 100, r50(G[1] * (co ? 2 : 1)));
  return {
    lv: n0,
    r,
    k,
    co,
    kind: k === 11 ? 'fin' : rush ? 'rush' : gala ? 'gala' : '',
    tables: dnTabN(n),
    ctr: n >= 45 ? 2 : 0,
    rate: (0.7 + k * 0.02 + r * 0.04) * (n >= 45 ? 1.12 : 1) * (rush ? 1.25 : gala ? 1.1 : 1) * (co ? 1.7 : 1),
    kinds: n === 0 ? [0] : n === 1 ? [0, 2] : n === 2 ? [0, 1, 2] : [0, 1, 2, 3],
    minN: n >= 10 ? 1 : 2,
    maxN: n === 0 ? 2 : n === 1 ? 3 : 4,
    colors: n === 0 ? 1 : n < 4 ? 2 : n < 8 ? 3 : 4,
    mix: n >= 4,
    mixAt: 12,
    T: Math.min(130, 95 + k * 3 + r * 4) + (rush ? -15 : gala ? 15 : 0),
    goal,
    g2: r50((goal + expert) / 2),
    expert,
    dessert: n >= 3,
    big: n >= 6,
    thief: n >= 10,
    noise: n >= 13,
    critic: n >= 16,
    baby: n >= 20,
    spill: n >= 24,
    vip: n >= 30,
    party: n >= 40,
    pay: (1 + n * 0.05) * (1 + r * 0.75),
    calm: (0.78 + r * 0.055) * Math.min(1, 6 / dnTabN(n)),
    cook: (co ? 0.7 : 1) * (1 - r * 0.08),
  };
};
const starsOf = (cf, sc) => (sc >= cf.expert ? 3 : sc >= cf.g2 ? 2 : sc >= cf.goal ? 1 : 0);
const dnProg = () => {
  try {
    return JSON.parse(Saved.get('gn-diner-prog')) || {};
  } catch (_) {
    return {};
  }
};
window.dinerTrayLoad = F =>
  (F.order ? F.order.length : 0) + (F.hand ? F.hand.length : 0) + (F.dish || 0) + (F.drink ? 1 : 0) + (F.hc ? 1 : 0);
window.dinerTrayRoom = (S, F) => 2 + (((F && F.up) || S.up || {}).tray || 0);
window.dinerHandsFull = (S, F) => {
  try {
    if (!S.hfT || S.t - S.hfT > 0.8) {
      S.hfT = S.t;
      dnPop(S, 'HANDS FULL', F.x, F.y * S.H - 24, '#FFD60A');
    }
  } catch (e) {
    report(e);
  }
};
const mkF = (k, who) => ({
  x: 100 + k * 16,
  y: 0.2,
  hand: [],
  busy: 0,
  dish: 0,
  drink: 0,
  order: [],
  q: [],
  who,
  face: 1,
});
const FCOL = ['#FF4F9A', '#3E8BFF'];
D.initShift = function (S, seed, dn0) {
  const dn = dn0 || (ARS && ARS.dn) || null,
    cf = dnCfg(dn),
    co = !!(dn && dn.mode === 'co'),
    guest = co && dn.role === 'guest';
  S.cfg = cf;
  S.T = cf.T;
  S.L = [];
  S.gid = 0;
  S.tab = Array.from({ length: cf.tables + (cf.ctr || 0) }, (_, i) =>
    i >= cf.tables
      ? { c: null, st: 'free', sc: [null, null, null, null], cap: 1, ctr: 1 }
      : { c: null, st: 'free', sc: [null, null, null, null], cap: dnCap(cf.tables, i) },
  );
  S.stars = 3;
  S.lvl = dn ? cf.k + 1 : 1;
  S.fl = [mkF(0, co ? (guest ? other(me) : me) : me)];
  if (co) S.fl.push(mkF(1, guest ? me : other(me)));
  S.flo = S.fl[0];
  try {
    const L0 = D.lay(S),
      H0 = S.H || 140;
    S.fl.forEach((F, k) => {
      F.x = L0.home[0] + k * 9;
      F.y = L0.home[1] / H0;
    });
  } catch (e) {
    report(e);
  }
  S.meI = guest ? 1 : 0;
  S.q = S.fl[S.meI].q;
  S.pass = [];
  S.kit = [];
  S.nextC = 0.4;
  S.served = 0;
  S.left = 0;
  S.sel = -1;
  S.drag = null;
  S.ch = null;
  S.chs = [null, null];
  S.tips = [0, 0];
  S.podCd = 0;
  S.drinkCd = 0;
  S.run = [];
  S.spill = [];
  S.spT = 18;
  S.crit = 0;
  S.up = dn ? dnProg().up || {} : {};
  S.fl[0].up = Object.assign({}, S.up);
  S.phase = dn && !co && !dn0 ? 'intro' : 'play';
  S.goalHit = 0;
  if (co && !dn0) netStart(S, dn.role);
};
const canTab = T => T.st === 'order' || T.st === 'wait' || T.st === 'check' || T.st === 'dirty';
