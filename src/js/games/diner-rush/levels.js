/* Diner Rush: the levels and their goals */
/* Diner Dash levels + play together */
const dinerUi = { pick: null, last: null, res: null };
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
const DINER_LEVELS = 60;
window.dinerPlainRestaurant = state => REST[(state.cfg && state.cfg.r) || 0];
/* sideways phone: stretch the canvas over the whole screen; upright phone: put it back the way the app made it */
window.dinerFitScreen = (ctx, geometry) => {
  const canvas = ctx.canvas,
    dpr = (ARS && ARS.dpr) || 1,
    btn = document.querySelector('.cpmenu');
  if (geometry.full) {
    const w = Math.round(innerWidth * dpr),
      h = Math.round(innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h || canvas.style.position !== 'fixed') {
      canvas.width = w;
      canvas.height = h;
      canvas.style.position = 'fixed';
      canvas.style.left = '0';
      canvas.style.top = '0';
      canvas.style.width = '100vw';
      canvas.style.height = '100vh';
      canvas.style.zIndex = '50';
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
    ctx.setTransform((dpr * innerHeight) / 100, 0, 0, (dpr * innerHeight) / 100, 0, 0);
  } else if (canvas.style.position === 'fixed') {
    canvas.style.position = '';
    canvas.style.left = '';
    canvas.style.top = '';
    canvas.style.zIndex = '';
    const width = canvas.parentElement.clientWidth || 360,
      k = width / 100;
    ARS.k = k;
    canvas.style.width = width + 'px';
    canvas.style.height = Math.round(ARS.H * k) + 'px';
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(ARS.H * k * dpr);
    if (btn) {
      btn.style.position = '';
      btn.style.zIndex = '';
      btn.style.left = '';
      btn.style.top = '';
      btn.style.bottom = '';
      btn.dataset.dn = '';
    }
    ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
  }
};
window.dinerPattern = (ctx, theme, width, floorY) => {
  const tile = theme.pat === 'diamond' ? 9 : 8;
  ctx.fillStyle = theme.floor2;
  if (theme.pat === 'check') {
    for (let y = floorY - 12, r = 0; y < 100; y += tile, r++)
      for (let x = (r % 2) * tile; x < width; x += 2 * tile) ctx.fillRect(x, y, tile, tile);
    ctx.strokeStyle = 'rgba(0,0,0,.06)';
    ctx.lineWidth = 0.25;
    for (let y = floorY - 12; y < 100; y += tile) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  } else {
    for (let y = floorY - 12, r = 0; y < 104; y += tile, r++)
      for (let x = (r % 2) * tile - tile; x < width + tile; x += 2 * tile) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + tile * 0.5, y + tile * 0.5);
        ctx.lineTo(x, y + tile);
        ctx.lineTo(x - tile * 0.5, y + tile * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    ctx.fillStyle = 'rgba(255,230,150,.5)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 47.3) % width,
        y = floorY - 8 + ((i * 29.7) % (108 - floorY));
      ctx.beginPath();
      ctx.arc(x, y, 0.35, 0, 7);
      ctx.fill();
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
const dinerLevelConfig = dinerGame => {
  if (!dinerGame)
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
  const level = dinerGame.lv,
    n = level >= 50 ? dinerRoomOf(level) * 10 + 9 : level,
    dinerRoom = dinerRoomOf(level),
    k = dinerNumberInRoom(level),
    coop = dinerGame.mode === 'co',
    rush = k === 4 || k === 10,
    gala = k === 9 || k === 11,
    G = GOALS[level] || [900 + n * 40, 2000 + n * 90],
    goal = r50(G[0] * (coop ? 1.9 : 1)),
    expert = Math.max(goal + 100, r50(G[1] * (coop ? 2 : 1)));
  return {
    lv: level,
    r: dinerRoom,
    k,
    co: coop,
    kind: k === 11 ? 'fin' : rush ? 'rush' : gala ? 'gala' : '',
    tables: dinerTabCount(n),
    ctr: n >= 45 ? 2 : 0,
    rate:
      (0.7 + k * 0.02 + dinerRoom * 0.04) * (n >= 45 ? 1.12 : 1) * (rush ? 1.25 : gala ? 1.1 : 1) * (coop ? 1.7 : 1),
    kinds: n === 0 ? [0] : n === 1 ? [0, 2] : n === 2 ? [0, 1, 2] : [0, 1, 2, 3],
    minN: n >= 10 ? 1 : 2,
    maxN: n === 0 ? 2 : n === 1 ? 3 : 4,
    colors: n === 0 ? 1 : n < 4 ? 2 : n < 8 ? 3 : 4,
    mix: n >= 4,
    mixAt: 12,
    T: Math.min(130, 95 + k * 3 + dinerRoom * 4) + (rush ? -15 : gala ? 15 : 0),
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
    pay: (1 + n * 0.05) * (1 + dinerRoom * 0.75),
    calm: (0.78 + dinerRoom * 0.055) * Math.min(1, 6 / dinerTabCount(n)),
    cook: (coop ? 0.7 : 1) * (1 - dinerRoom * 0.08),
  };
};
const starsOf = (settings, score) =>
  score >= settings.expert ? 3 : score >= settings.g2 ? 2 : score >= settings.goal ? 1 : 0;
const dinerProgress = () => {
  try {
    return JSON.parse(Saved.get('gn-diner-prog')) || {};
  } catch (_) {
    return {};
  }
};
window.dinerTrayLoad = F =>
  (F.order ? F.order.length : 0) + (F.hand ? F.hand.length : 0) + (F.dish || 0) + (F.drink ? 1 : 0) + (F.hc ? 1 : 0);
window.dinerTrayRoom = (state, server) => 2 + (((server && server.up) || state.up || {}).tray || 0);
window.dinerHandsFull = (state, server) => {
  attempt(() => {
    if (!state.hfT || state.t - state.hfT > 0.8) {
      state.hfT = state.t;
      dnPop(state, 'HANDS FULL', server.x, server.y * state.H - 24, '#FFD60A');
    }
  });
};
const makeFriend = (k, who) => ({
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
D.initShift = function (state, seed, dn0) {
  const dinerGame = dn0 || (ARS && ARS.dn) || null,
    settings = dinerLevelConfig(dinerGame),
    coop = !!(dinerGame && dinerGame.mode === 'co'),
    guest = coop && dinerGame.role === 'guest';
  state.cfg = settings;
  state.T = settings.T;
  state.L = [];
  state.gid = 0;
  state.tab = Array.from({ length: settings.tables + (settings.ctr || 0) }, (_, i) =>
    i >= settings.tables
      ? { c: null, st: 'free', sc: [null, null, null, null], cap: 1, ctr: 1 }
      : { c: null, st: 'free', sc: [null, null, null, null], cap: dinerSeatsAt(settings.tables, i) },
  );
  state.stars = 3;
  state.lvl = dinerGame ? settings.k + 1 : 1;
  state.fl = [makeFriend(0, coop ? (guest ? other(me) : me) : me)];
  if (coop) state.fl.push(makeFriend(1, guest ? me : other(me)));
  state.flo = state.fl[0];
  attempt(() => {
    const layout = D.lay(state),
      height = state.H || 140;
    state.fl.forEach((server, k) => {
      /* two servers: the second one waits in the aisle, so neither hides the other or a sign */
      server.x = k ? (layout.tab[0][0] + layout.tab[1][0]) / 2 : layout.home[0];
      server.y = layout.home[1] / height;
    });
  });
  state.meI = guest ? 1 : 0;
  state.q = state.fl[state.meI].q;
  state.pass = [];
  state.kit = [];
  state.nextC = 0.4;
  state.served = 0;
  state.left = 0;
  state.sel = -1;
  state.drag = null;
  state.ch = null;
  state.chs = [null, null];
  state.tips = [0, 0];
  state.podCd = 0;
  state.drinkCd = 0;
  state.run = [];
  state.spill = [];
  state.spT = 18;
  state.crit = 0;
  state.up = dinerGame ? dinerProgress().up || {} : {};
  state.fl[0].up = Object.assign({}, state.up);
  state.phase = dinerGame && !coop && !dn0 ? 'intro' : 'play';
  state.goalHit = 0;
  if (coop && !dn0) netStart(state, dinerGame.role);
};
const canTab = T => T.st === 'order' || T.st === 'wait' || T.st === 'check' || T.st === 'dirty';
