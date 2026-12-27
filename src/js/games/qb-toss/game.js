/* QB Toss: Retro Bowl, full games vs the computer, a season, and head-to-head drives vs the other player */
(() => {
  const Q = ARC.qb;
  if (!Q) return;
  const PX = 2.4,
    BH = 240,
    FT = 56,
    YP = 2.89,
    XP = 8.96,
    FH = 53.3,
    MID = FH / 2,
    POST = 3.08;
  const C = { g1: '#306C08', g2: '#377C08', line: '#CDDEC1', side: '#377C08' };
  const geo = S => {
    if (innerWidth > innerHeight) {
      let vis = S.H;
      try {
        const cv = document.getElementById('arccv');
        vis = Math.min(S.H, (innerHeight - cv.getBoundingClientRect().top) / ARS.k);
      } catch (e) {
        report(e);
      }
      const k = vis / 100;
      return { rot: 0, W: 100 / k, k };
    }
    return { rot: 1, W: S.H, k: 1 };
  };
  const toL = (S, p) => {
    const G = geo(S);
    return G.rot ? { x: p.y, y: 100 - p.x } : { x: p.x / G.k, y: p.y / G.k };
  };
  const LSJ = (k, d) => ({
    get() {
      try {
        return JSON.parse(localStorage.getItem(k) || 'null') || d();
      } catch (_) {
        return d();
      }
    },
    set(o) {
      try {
        localStorage.setItem(k, JSON.stringify(o));
      } catch (e) {
        report(e);
      }
    },
  });
  const LS = LSJ('gn-qb-rec', () => ({})),
    ACHS = LSJ('gn-qb-ach', () => ({}));
  /* team colors */
  const PAL = [
    {
      n: 'Red',
      H: '#A51C27',
      h: '#6A0F17',
      L: '#D9505A',
      M: '#D8D8D8',
      J: '#B3202D',
      D: '#7E1620',
      j: '#FFFFFF',
      W: '#EDEDED',
      w: '#B9B9B9',
      K: '#B3202D',
    },
    {
      n: 'Blue',
      H: '#A9AFB7',
      h: '#737A84',
      L: '#DCE0E5',
      M: '#2F2F2F',
      J: '#1E73BE',
      D: '#13508A',
      j: '#FFFFFF',
      W: '#C9CED4',
      w: '#949BA4',
      K: '#1E73BE',
    },
    {
      n: 'Green',
      H: '#1E5A32',
      h: '#123A20',
      L: '#3E8A55',
      M: '#D8D8D8',
      J: '#1F6B3A',
      D: '#134726',
      j: '#FFFFFF',
      W: '#EDEDED',
      w: '#B9B9B9',
      K: '#1F6B3A',
    },
    {
      n: 'Purple',
      H: '#4B2A7A',
      h: '#2E1A4C',
      L: '#7A55B0',
      M: '#E8C547',
      J: '#5A3392',
      D: '#3B2061',
      j: '#E8C547',
      W: '#EDEDED',
      w: '#B9B9B9',
      K: '#5A3392',
    },
    {
      n: 'Orange',
      H: '#E8E8E8',
      h: '#B5B5B5',
      L: '#FFFFFF',
      M: '#222222',
      J: '#F07D12',
      D: '#B65A08',
      j: '#1A1A1A',
      W: '#F2F2F2',
      w: '#BDBDBD',
      K: '#F07D12',
    },
    {
      n: 'Black',
      H: '#1E1E1E',
      h: '#0A0A0A',
      L: '#4A4A4A',
      M: '#C9A43A',
      J: '#232323',
      D: '#111111',
      j: '#C9A43A',
      W: '#C9A43A',
      w: '#9E7F25',
      K: '#232323',
    },
    {
      n: 'Teal',
      H: '#0E6E6E',
      h: '#084848',
      L: '#29A3A3',
      M: '#E8E8E8',
      J: '#0F8080',
      D: '#095858',
      j: '#FFFFFF',
      W: '#EDEDED',
      w: '#B9B9B9',
      K: '#0F8080',
    },
    {
      n: 'Pink',
      H: '#E0418A',
      h: '#A82A63',
      L: '#FF86BC',
      M: '#E8E8E8',
      J: '#E0418A',
      D: '#A82A63',
      j: '#FFFFFF',
      W: '#F2F2F2',
      w: '#BDBDBD',
      K: '#E0418A',
    },
    {
      n: 'Gold',
      H: '#C9A43A',
      h: '#8F7322',
      L: '#EBCB6A',
      M: '#222222',
      J: '#1F2F5A',
      D: '#121D3B',
      j: '#C9A43A',
      W: '#C9A43A',
      w: '#9E7F25',
      K: '#1F2F5A',
    },
    {
      n: 'Navy',
      H: '#1A2A55',
      h: '#0E1833',
      L: '#3A5090',
      M: '#D8D8D8',
      J: '#1F3466',
      D: '#132244',
      j: '#FFFFFF',
      W: '#C9CED4',
      w: '#949BA4',
      K: '#1F3466',
    },
  ];
  const XTRA = {
    ref: {
      H: '#111',
      h: '#000',
      L: '#333',
      M: '#111',
      J: '#F4F4F4',
      D: '#CFCFCF',
      j: '#111',
      W: '#222',
      w: '#111',
      K: '#222',
    },
    coach: {
      H: '#2A2A2A',
      h: '#1A1A1A',
      L: '#444',
      M: '#2A2A2A',
      J: '#3A4250',
      D: '#272D37',
      j: '#3A4250',
      W: '#2D2D2D',
      w: '#1E1E1E',
      K: '#2D2D2D',
    },
  };
  const CUR = { o: 0, d: 1 };
  /* the league: 15 computer teams in two conferences (you are the 16th, in conference 0) */
  const CPU = [
    ['New England', 9, 0],
    ['Miami', 6, 0],
    ['New York J', 2, 0],
    ['Buffalo', 1, 0],
    ['Pittsburgh', 5, 0],
    ['Baltimore', 3, 0],
    ['Cleveland', 4, 0],
    ['Green Bay', 2, 1],
    ['Chicago', 9, 1],
    ['Dallas', 1, 1],
    ['Kansas City', 0, 1],
    ['Las Vegas', 5, 1],
    ['Denver', 4, 1],
    ['Seattle', 6, 1],
    ['Los Angeles', 8, 1],
  ];
  const abbr = n => {
    const w = String(n || '')
      .trim()
      .split(/\s+/);
    if (w.length >= 3)
      return w
        .map(x => x[0])
        .join('')
        .toUpperCase()
        .slice(0, 3);
    if (w.length === 2) return (w[0][0] + '.' + w[1][0]).toUpperCase();
    return (w[0] || 'YOU').slice(0, 3).toUpperCase();
  };
  /* pixel sprites */
  const BODY = [
    '...OOOO..',
    '..OLHHhO.',
    '.OLHHHhhO',
    'OMMHHHhhO',
    'OMSsHHhO.',
    '.OSsSOO..',
    '..OJJDO..',
    '.OJJJJDO.',
    'OSJjjJDSO',
    'OsJJJJDsO',
    '.OJJJJDO.',
    '.OWWWWwO.',
  ];
  const LEGS = {
    st: ['.OWWOWwO.', '.OWO.OwO.', '.OKO.OKO.', '.OKO.OKO.', 'OBBO.OBBO'],
    ra: ['.OWWWwO..', 'OWWO.OwO.', 'OKO...OKO', 'OKO...OBB', 'BBO......'],
    rb: ['..OWWwO..', '..OWwO...', '..OKKO...', '..OKKO...', '.OBBBO...'],
  };
  const CROUCH = BODY.slice(0, 11).concat(['OWWWWWwwO', 'OWO...OwO', 'OBBO..OBO']);
  const SKIN = ['#F1C7A0', '#C68A5E', '#8D5A3B', '#6B3F26', '#E0AC80'],
    SKD = ['#D9A57C', '#A46D45', '#6F432A', '#4F2C19', '#C48C60'];
  const SC = {};
  const palOf = tm => (tm === 'o' ? PAL[CUR.o] : tm === 'd' ? PAL[CUR.d] : XTRA[tm]);
  function spr(pose, tm, sk, flip) {
    const pid = tm === 'o' ? 'p' + CUR.o : tm === 'd' ? 'p' + CUR.d : tm,
      key = pose + pid + sk + (flip ? 1 : 0);
    if (SC[key]) return SC[key];
    const rows = pose === 'cr' ? CROUCH : BODY.concat(LEGS[pose] || LEGS.st),
      h = rows.length,
      o = document.createElement('canvas');
    o.width = 9;
    o.height = h;
    const c = o.getContext('2d');
    const P = Object.assign({ O: '#141414', S: SKIN[sk % 5], s: SKD[sk % 5], B: '#111' }, palOf(tm));
    rows.forEach((r, y) => {
      for (let x = 0; x < 9; x++) {
        const ch = r[x];
        if (!ch || ch === '.') continue;
        c.fillStyle = P[ch] || '#f0f';
        c.fillRect(flip ? 8 - x : x, y, 1, 1);
      }
    });
    if (tm === 'ref') {
      c.fillStyle = '#111';
      for (let y = 7; y < 11; y++) for (let x = 2; x < 7; x += 2) c.fillRect(flip ? 8 - x : x, y, 1, 1);
    }
    return (SC[key] = o);
  }
  function drawP(b, pose, tm, sk, flip, x, y) {
    x = Math.round(x);
    y = Math.round(y);
    if (pose === 'dn') {
      const o = spr('st', tm, sk, flip);
      b.fillStyle = 'rgba(0,0,0,.28)';
      b.fillRect(x - 8, y - 1, 17, 2);
      b.save();
      b.translate(x, y - 4);
      b.rotate(flip ? Math.PI / 2 : -Math.PI / 2);
      b.drawImage(o, -Math.floor(o.width / 2), -Math.floor(o.height / 2));
      b.restore();
      return;
    }
    const o = spr(pose, tm, sk, flip);
    b.fillStyle = 'rgba(0,0,0,.28)';
    b.fillRect(x - 3, y - 1, 8, 2);
    b.fillRect(x - 2, y, 6, 1);
    b.drawImage(o, x - 4, y - o.height);
  }
  let CROWD = {};
  function crowd() {
    const k = CUR.o + '-' + CUR.d;
    if (CROWD[k]) return CROWD[k];
    const w = 1300,
      o = document.createElement('canvas');
    o.width = w;
    o.height = 40;
    const c = o.getContext('2d');
    let s = 7;
    const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const a = PAL[CUR.o].J,
      bb = PAL[CUR.d].J;
    c.fillStyle = '#7D848E';
    c.fillRect(0, 0, w, 40);
    for (let row = 0; row < 5; row++) {
      const y = 2 + row * 6;
      c.fillStyle = row % 2 ? '#8E959F' : '#99A0AA';
      c.fillRect(0, y + 4, w, 2);
      for (let x = 1; x < w; x += 4) {
        if (R() < 0.1) continue;
        const sh = [bb, bb, a, '#F2F2F2', a, bb, '#6E7783', '#F2F2F2'][Math.floor(R() * 8)],
          sk = SKIN[Math.floor(R() * 5)],
          up = R() < 0.15 ? -1 : 0;
        c.fillStyle = sh;
        c.fillRect(x, y + 2 + up, 3, 3);
        c.fillStyle = sk;
        c.fillRect(x + 1, y + up, 1, 2);
        if (R() < 0.4) {
          c.fillStyle = '#222';
          c.fillRect(x + 1, y - 1 + up, 1, 1);
        }
        if (up && R() < 0.5) {
          c.fillStyle = sk;
          c.fillRect(x + (R() < 0.5 ? 0 : 2), y - 2, 1, 2);
        }
      }
    }
    c.fillStyle = '#C9CDD2';
    c.fillRect(0, 32, w, 6);
    c.fillStyle = '#E9EBEE';
    c.fillRect(0, 32, w, 1);
    c.fillStyle = '#9AA0A8';
    c.fillRect(0, 37, w, 1);
    for (let x = 20; x < w; x += 170) {
      c.fillStyle = a;
      c.fillRect(x, 33, 60, 4);
      c.fillStyle = '#fff';
      c.fillRect(x + 6, 34, 48, 1);
    }
    return (CROWD[k] = o);
  }
  /* routes */
  const RT = {
    go: [[18, 0]],
    slant: [
      [3, 0],
      [8, 6],
    ],
    out: [
      [7, 0],
      [0, -6],
    ],
    in: [
      [8, 0],
      [0, 8],
    ],
    post: [
      [8, 0],
      [11, 5],
    ],
    corner: [
      [8, 0],
      [9, -5],
    ],
    curl: [
      [10, 0],
      [-2, 1],
    ],
    seam: [[16, 0]],
    drag: [
      [2, 0],
      [2, 11],
    ],
    flat: [
      [1, 0],
      [2, -7],
    ],
    wheel: [
      [1, -4],
      [13, 0],
    ],
    angle: [
      [2, -3],
      [3, 6],
    ],
  };
  const WRR = ['go', 'slant', 'out', 'in', 'post', 'corner', 'curl'],
    TER = ['seam', 'drag', 'out', 'curl'],
    RBR = ['flat', 'wheel', 'angle'];
  const DEFROS = () => ({
    QB: { n: '', s: 3 },
    RB: { n: 'R.Diaz', s: 3 },
    WR1: { n: 'D.Ross', s: 3 },
    WR2: { n: 'J.Kim', s: 3 },
    WR3: { n: 'T.Moss', s: 3 },
    TE: { n: 'B.Hale', s: 3 },
    K: { n: 'L.Vale', s: 3 },
    OL: { n: 'Offensive line', s: 3 },
    DEF: { n: 'Defense', s: 3 },
  });
  const tagOf = n => {
    const p = String(n)
      .split(/[.\s]+/)
      .filter(Boolean);
    return p.length > 1 ? (p[0][0] + '.' + p[p.length - 1][0]).toUpperCase() : String(n).slice(0, 3).toUpperCase();
  };
  const pathOf = p => {
    const sg = p.y0 < MID ? 1 : -1;
    let x = p.x0,
      y = p.y0;
    const pts = [[x, y]];
    for (const [f, i] of p.rt) {
      x -= f;
      y += i * sg;
      pts.push([x, y]);
    }
    return pts;
  };
  function posOn(p, d) {
    const pts = pathOf(p);
    let x = pts[0][0],
      y = pts[0][1];
    for (let k = 1; k < pts.length; k++) {
      const dx = pts[k][0] - x,
        dy = pts[k][1] - y,
        L = Math.hypot(dx, dy) || 1;
      if (d <= L) return [x + (dx * d) / L, y + (dy * d) / L];
      d -= L;
      x = pts[k][0];
      y = pts[k][1];
    }
    const n = pts.length,
      dx = pts[n - 1][0] - pts[n - 2][0],
      dy = pts[n - 1][1] - pts[n - 2][1],
      L = Math.hypot(dx, dy) || 1;
    return [x + (dx / L) * d * 0.7, y + (dy / L) * d * 0.7];
  }
  const mv = (p, tx, ty, sp, dt) => {
    const dx = tx - p.x,
      dy = ty - p.y,
      d = Math.hypot(dx, dy);
    if (d < 0.05) {
      p.vx = 0;
      return 0;
    }
    const s = Math.min(d, sp * dt);
    p.x += (dx / d) * s;
    p.y += (dy / d) * s;
    p.vx = dx / d;
    return d;
  };
  /* achievements */
  const ACH = [
    ['td1', 'Score a touchdown', 1],
    ['run5', 'Make a 5 yard running play', 1],
    ['run20', 'Make a 20 yard run', 1],
    ['pass30', 'Complete a 30 yard pass (air)', 1],
    ['pass50', 'Complete a 50 yard pass (air)', 2],
    ['krtd', 'Return a kickoff for a touchdown', 3],
    ['fg40', 'Kick a 40+ yard field goal', 1],
    ['fg50', 'Kick a 50+ yard field goal', 2],
    ['dive', 'Dive for a first down', 1],
    ['td4', 'Score 4 touchdowns in one game', 2],
    ['win1', 'Win a game', 1],
    ['shut', 'Win without letting them score', 2],
    ['streak3', 'Win 3 games in a row', 2],
    ['playoff', 'Make the playoffs', 2],
    ['champ', 'Win the Retro Bowl', 5],
    ['perfect', 'Go unbeaten in a regular season', 5],
    ['beatK', 'Win a head to head game', 1],
    ['pick1', 'Make an interception', 1],
    ['sack1', 'Sack the quarterback', 1],
    ['stop4', 'Stop them on 4th down', 1],
  ];
  const ACHN = Object.fromEntries(ACH.map(a => [a[0], a]));
  /* rules text */
  Q.how =
    'Retro Bowl. Turn your phone sideways. Offense: after the snap tap the button over a receiver to throw to him (tap = bullet, hold = touch, hold longer = lob), or tap the blue circle to hand off; swipe to dodge, slow or dive; two taps to kick. Defense: call MAN, ZONE or BLITZ up top, tap a defender to control him (or SWITCH during the play to the one closest to the ball), drag to move, touch the runner to tackle, tap to jump for passes. Play a season against computer teams, or take turns with drives against each other.';
  Q.rules = [
    'Turn your phone sideways.',
    'Coin toss: call heads or tails. The winner picks Receive or Kick.',
    'Kicking: field goals, extra points, punts and your kickoffs are all two taps, first for direction, then for power. Stop the power bar in the green.',
    'Kick returns: catch it and run. In the end zone you can tap to take a knee (ball at your 25).',
    'Passing, like Madden: tap anywhere to snap. Every receiver gets a button over his head. Tap it for a fast bullet, hold it for a touch pass, hold longer for a high lob. The ball leads him along his route. (Dragging back to aim still works.) Or tap the blue circle to hand off.',
    'Running: swipe up or down to side-step, back to slow up, forward to dive (diving stops fumbles).',
    'Kicking: tap once for direction, again when the power bar is in the green.',
    '4 downs to go 10 yards. Touchdown 6 + extra point, field goal 3.',
    'Defense: when they have the ball, tap one of your defenders to control him. During the play, tap SWITCH to take the defender closest to the ball. Drag to move him, touch the ball carrier to tackle, tap to jump when a pass is in the air (picks!).',
    'Plays: before each snap the passer picks one of three plays at the top of the screen; on defense, call MAN (stick to your man), ZONE (guard an area, jump the throw) or BLITZ (two linebackers rush the passer, but the middle is open).',
    'Weather: pick it on the QB Toss card (or random). Rain = wet ball, night = dark field.',
    'Big plays replay in slow motion.',
    'Play live: you and a friend on your own phones at the same time. One of you has the ball, the other plays defense, and you swap every drive.',
    'Season: 14 games against computer teams, then the playoffs and the Retro Bowl.',
    'Head to head: you take turns. Each turn you play one drive; the scoreboard is shared. 4 drives each, then overtime if tied.',
  ];
  Q.hud = undefined;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ST = (S, k) => (S.dpos && k !== 'DEF' ? (S.M && S.M.op.off) || 3 : (S.ros && S.ros[k] && S.ros[k].s) || 3);
  Q.init = function (S) {
    let cfg = null;
    try {
      cfg = ARS && ARS.qbm;
    } catch (e) {
      report(e);
    }
    cfg = cfg || { mode: 'quick' };
    S.cfg = cfg;
    const o = other(me);
    S.ros = cfg.ros ? JSON.parse(JSON.stringify(cfg.ros)) : DEFROS();
    if (!S.ros.QB.n) S.ros.QB.n = nameOf(me) || 'You';
    const my = {
      name: cfg.myName || (cfg.mode === 'h2h' ? nameOf(me) : 'Tampa Bay'),
      pal: cfg.myPal != null ? cfg.myPal : 0,
    };
    const op = Object.assign(
      {},
      cfg.op ||
        (cfg.mode === 'h2h' ? { name: nameOf(o), pal: 1, off: 3, def: 3 } : { name: 'Miami', pal: 6, off: 3, def: 3 }),
    );
    if (op.pal === my.pal) op.pal = my.pal === 1 ? 6 : 1;
    S.M = {
      mode: cfg.mode,
      my,
      op,
      base: cfg.mode === 'h2h' ? [cfg.sc[0] || 0, cfg.sc[1] || 0] : [0, 0],
      sc: [0, 0],
      pi: cfg.mode === 'h2h' ? cfg.n || 0 : 0,
      first: 0,
      next: null,
      cnext: null,
      label: cfg.label || '',
      playoff: !!cfg.playoff,
      newAch: [],
      last: cfg.last || null,
    };
    CUR.o = my.pal;
    CUR.d = op.pal;
    S.score = 0;
    S.cam = { x: 40, y: 0, z: 1 };
    S.yds = 0;
    S.plays = 0;
    S.rec = LS.get();
    S.ach = ACHS.get();
    S.pop = null;
    S.popQ = [];
    S.tds = 0;
    S.clk = 120;
    S.gr = S.t;
    S.los = 85;
    S.fd = 75;
    S.down = 1;
    S.O = [];
    S.D = [];
    S.E = [];
    S.qb = { x: 89, y: MID, hide: 1 };
    S.RB = null;
    S.ph = 'toss';
    S.toss = { st: 'call', t: S.t };
    if (cfg.mode === 'h2h' && !cfg.needToss) {
      S.toss = null;
      this.startMine(S, cfg.next || { kick: 1 });
    } else if (cfg.mode !== 'h2h') {
      S.ph = 'intro';
      S.toss = null;
    }
    S.cam.x = S.los - 0.6 * ((S.H * PX) / XP);
  };
  const myPts = S => S.M.base[0] + S.score,
    opPts = S => S.M.base[1] + S.M.sc[1];
  const qtr = S => (S.M.pi < 8 ? Math.floor(S.M.pi / 2) + 1 : 5);
  const owner = S => (S.M.pi % 2 === 0 ? S.M.first : 1 - S.M.first);
  Q.achieve = function (S, id) {
    if (S.ach[id] || !ACHN[id]) return;
    S.ach[id] = 1;
    ACHS.set(S.ach);
    S.M.newAch.push(id);
    const p = { t: S.t, head: 'ACHIEVEMENT!', txt: ACHN[id][1] };
    if (S.pop) S.popQ.push(p);
    else S.pop = p;
  };
  Q.record = function (S, k, v, txt) {
    const min = { pass: 15, run: 10, pts: 7 }[k] || 1;
    if (!(v >= min && v > (S.rec[k] || 0))) return;
    S.rec[k] = Math.round(v);
    LS.set(S.rec);
    const p = { t: S.t, head: 'NEW RECORD!', txt };
    if (S.pop) S.popQ.push(p);
    else S.pop = p;
  };
  Q.afterToss = function (S, rec) {
    S.toss = null;
    if (S.M.mode === 'h2h') {
      if (rec === 0) return this.startMine(S, { kick: 1 });
      S.h2hOut = S.tossLost ? { tossLost: 1 } : { kickChoice: 1 };
      S.final = 1;
      S.res = { t: S.t, txt: `${String(nameOf(other(me))).toUpperCase()} RECEIVES`, sub: 'Her drive is next' };
      S.ph = 'res';
      return;
    }
    S.M.first = rec;
    this.startPoss(S);
  };
  Q.gameDone = function (S) {
    if (S.M.mode === 'h2h') return false;
    const pi = S.M.pi,
      a = myPts(S),
      b = opPts(S);
    if (pi < 8 || pi % 2) return false;
    if (a !== b) return true;
    return pi >= (S.M.playoff ? 20 : 10);
  };
  Q.finish = function (S) {
    let a = myPts(S),
      b = opPts(S);
    if (a === b && S.M.playoff) {
      if (S.rnd() < 0.5) S.score += 3;
      else S.M.sc[1] += 3;
      a = myPts(S);
      b = opPts(S);
    }
    S.final = 1;
    S.res = {
      t: S.t,
      txt: a > b ? 'YOU WIN!' : a < b ? 'FINAL' : 'Tie game',
      sub: `${abbr(S.M.my.name)} ${a} - ${b} ${abbr(S.M.op.name)}`,
      ok: a > b,
      fin: 1,
    };
    S.ph = 'res';
    if (a > b) this.record(S, 'pts', a, 'Most points');
  };
  Q.startPoss = function (S) {
    if (this.gameDone(S)) return this.finish(S);
    if (owner(S) === 0) this.startMine(S, S.M.next || { kick: 1 });
    else this.startDef(S, S.M.cnext || { kick: 1 });
  };
  Q.startMine = function (S, st) {
    S.dpos = 0;
    S.uD = null;
    S.clk = 120;
    S.over2 = 0;
    S.gr = S.t;
    S.lastEnd = null;
    S.res = null;
    S.qb.hide = 0;
    if (st.kick) {
      S.ph = 'krpre';
      S.los = 85;
      S.fd = 75;
      S.down = 1;
      S.O = [];
      S.D = [];
      S.E = [];
      S.kk = null;
      S.car = null;
      S.ball = null;
      S.qb = { x: 89, y: MID, hide: 1 };
      S.kr = 0;
      return;
    }
    S.los = clamp(st.los, 12, 105);
    S.fd = Math.max(10, S.los - 10);
    S.down = 1;
    this.setup(S);
  };
  Q.possEnd = function (S) {
    const L = S.lastEnd || { kind: 'punt', x: S.los };
    let nx;
    if (L.kind === 'td' || L.kind === 'fg' || L.kind === 'xp') nx = { kick: 1 };
    else if (L.kind === 'punt') {
      const land = S.los - (S.puntD || 40);
      S.puntD = 0;
      nx = { ytg: land <= 10 ? 80 : 110 - land };
    } else if (L.kind === 'int' || L.kind === 'fum') nx = { ytg: clamp(110 - (L.x || S.los), 5, 95) };
    else if (L.kind === 'downs') nx = { ytg: clamp(110 - S.los, 5, 95) };
    else nx = { ytg: 75 };
    if (S.M.mode === 'h2h') {
      S.h2hOut = {
        pts: S.score,
        kind: L.kind,
        next: nx.kick ? { kick: 1 } : { los: 10 + nx.ytg },
        yds: Math.round(S.yds),
        plays: S.plays,
      };
      S.final = 1;
      S.res = { t: S.t, txt: 'END OF DRIVE', sub: `${nameOf(other(me))} gets the ball` };
      S.ph = 'res';
      return;
    }
    S.M.pi++;
    S.M.cnext = nx;
    this.startPoss(S);
  };
  Q.startCpu = function (S, st) {
    const r = S.rnd,
      op = S.M.op,
      T = op.name,
      ytg = st.kick ? Math.round(62 + r() * 14) : Math.round(st.ytg),
      diff = (op.off || 3) - ST(S, 'DEF');
    let pTD = clamp(0.17 + 0.06 * diff + (ytg < 35 ? 0.2 : ytg < 55 ? 0.07 : 0), 0.04, 0.7),
      pFG = clamp(0.15 + (ytg < 55 ? 0.06 : 0), 0.05, 0.3),
      pTO = clamp(0.1 - 0.02 * diff, 0.03, 0.2),
      pDN = 0.05,
      u = r(),
      kind;
    kind =
      u < pTD
        ? 'td'
        : u < pTD + pFG
          ? 'fg'
          : u < pTD + pFG + pTO
            ? r() < 0.6
              ? 'int'
              : 'fum'
            : u < pTD + pFG + pTO + pDN
              ? 'downs'
              : 'punt';
    const msgs = [];
    const own = 100 - ytg;
    msgs.push(ytg > 50 ? `${T} ball on their own ${own}` : `${T} ball on your ${ytg}`);
    let toY = ytg;
    if (kind === 'td') {
      if (ytg > 50) msgs.push(`${T} cross midfield`);
      msgs.push(`${T} in the red zone`);
      toY = 0;
    } else if (kind === 'fg') {
      if (ytg > 50) msgs.push(`${T} cross midfield`);
      toY = Math.round(15 + r() * 20);
      msgs.push(`${T} line up a field goal`);
    } else if (kind === 'punt') {
      toY = Math.max(25, ytg - Math.round(r() * 25));
      msgs.push(toY > 50 ? `${T} deep in their own half` : `${T} stall out`);
    } else {
      toY = Math.max(5, ytg - Math.round(r() * 35));
      msgs.push(toY > 50 ? `${T} deep in their own half` : `${T} driving`);
    }
    let pts = 0,
      txt,
      sub = '',
      nextMe;
    if (kind === 'td') {
      pts = 6 + (r() < 0.94 ? 1 : 0);
      txt = `${T.toUpperCase()} TOUCHDOWN`;
      sub = '+' + pts;
      nextMe = { kick: 1 };
    } else if (kind === 'fg') {
      const ok = r() < 0.86;
      pts = ok ? 3 : 0;
      txt = ok ? `${T.toUpperCase()} FIELD GOAL` : 'FIELD GOAL MISSED';
      sub = ok ? '+3' : 'Your ball';
      nextMe = ok ? { kick: 1 } : { los: clamp(110 - toY - 7, 20, 95) };
    } else if (kind === 'punt') {
      txt = `${T.toUpperCase()} PUNT`;
      sub = 'Your ball';
      nextMe = { los: Math.round(78 + r() * 14) };
    } else if (kind === 'downs') {
      txt = 'TURNOVER ON DOWNS';
      sub = 'Your defense holds';
      nextMe = { los: clamp(110 - toY, 15, 100) };
    } else {
      txt = kind === 'int' ? 'INTERCEPTED!' : 'FUMBLE RECOVERED!';
      sub = 'Your defense has the ball';
      nextMe = { los: clamp(110 - toY, 15, 100) };
    }
    S.cpu = { t0: S.t, msgs, pts, txt, sub, nextMe, y0: ytg, y1: toY };
    S.clk = 120;
    S.ph = 'cpu';
    S.O = [];
    S.D = [];
    S.E = [];
    S.qb = { x: 89, y: MID, hide: 1 };
    S.ball = null;
    S.car = null;
    S.kk = null;
    S.kr = 0;
    S.res = null;
    S.dlg = null;
  };
  Q.cpuStep = function (S, dt) {
    const P = S.cpu,
      e = S.t - P.t0,
      n = P.msgs.length;
    S.clk = Math.max(0, S.clk - dt * 14);
    const prog = Math.min(1, e / (n * 1.5)),
      y = P.y0 + (P.y1 - P.y0) * prog;
    S.cpuX = 110 - y;
    if (e > n * 1.5 + 0.2) {
      S.M.sc[1] += P.pts;
      S.M.next = P.nextMe;
      S.res = { t: S.t, txt: P.txt, sub: P.sub, ok: 0 };
      S.cpuRes = 1;
      S.ph = 'res';
      try {
        gnFx(P.pts ? 'thunk' : 'thup', { pitch: P.pts ? 0.7 : 1 });
      } catch (e) {
        report(e);
      }
    }
  };
  /* the kickoff return */
  Q.setupKR = function (S) {
    const r = S.rnd;
    S.kr = 1;
    S.los = 85;
    S.fd = 75;
    S.down = 1;
    const R = { r: 'KR', x: 112, y: MID, sk: 2, nm: S.ros.RB.n, tg: tagOf(S.ros.RB.n), sp: 6.8 + ST(S, 'RB') * 0.15 };
    const O = [];
    for (let i = 0; i < 5; i++) O.push({ r: 'OL', x: 74, y: 7 + i * 9.8, sk: i });
    for (let i = 0; i < 5; i++) O.push({ r: 'OL', x: 93, y: 11 + i * 7.8, sk: i + 2 });
    O.push(R);
    const D = [];
    for (let i = 0; i < 11; i++) D.push({ r: 'LB', x: 44, y: 2.5 + i * 4.8, sp: 6.4 + r() * 0.7, sk: i % 5 });
    const tx = S.koD ? clamp(44 + S.koD + (r() - 0.5) * 3, 80, 119) : 104 + r() * 12,
      ty = S.koD ? clamp(MID + (S.koY || 0) + (r() - 0.5) * 4, 3, FH - 3) : MID + (r() - 0.5) * 18;
    S.koD = 0;
    S.O = O;
    S.E = [R];
    S.D = D;
    S.RB = R;
    S.qb = { x: 44, y: MID, hide: 1 };
    S.ball = { x0: 44, y0: MID, tx, ty, t: 0, dur: 2.3, kr: 1 };
    S.ph = 'live';
    S.snap = S.t;
    S.car = null;
    S.aim = null;
    S.res = null;
    S.thrown = S.t;
    S.hoff = 0;
    S.kk = null;
    S.run = 0;
    S.dlg = null;
    S.knee = null;
    S.lastF = null;
    try {
      gnFx('thup');
    } catch (e) {
      report(e);
    }
  };
  /* one offensive play */
  Q.setup = function (S) {
    const r = S.rnd,
      L = S.los,
      pk = a => a[Math.floor(r() * a.length)],
      R0 = S.dpos ? Object.fromEntries(Object.keys(ONAMES).map(k => [k, { n: ONAMES[k], s: S.M.op.off || 3 }])) : S.ros;
    const STQ = k => R0[k].s;
    const O = [];
    [-3.2, -1.6, 0, 1.6, 3.2].forEach((dy, i) => O.push({ r: 'OL', x: L + 0.8, y: MID + dy, sk: i + 1 }));
    const mk = (k, r0, x, y, rt, sp, star) => ({
      r: r0,
      k,
      x,
      y,
      x0: x,
      y0: y,
      rt: RT[rt],
      rn: rt,
      sp,
      nm: R0[k].n,
      tg: tagOf(R0[k].n),
      star,
      st: R0[k].s,
      sk: Math.floor(r() * 5),
    });
    O.push(
      mk('WR1', 'WR', L + 0.8, 5, pk(WRR), 6.9 + STQ('WR1') * 0.22 + r() * 0.3, STQ('WR1') >= 4),
      mk('WR2', 'WR', L + 0.8, 48.3, pk(WRR), 6.9 + STQ('WR2') * 0.22 + r() * 0.3, STQ('WR2') >= 4),
      mk('WR3', 'WR', L + 1.8, 14, pk(WRR), 6.8 + STQ('WR3') * 0.2 + r() * 0.3, STQ('WR3') >= 4),
      mk('TE', 'TE', L + 1, MID - 5, pk(TER), 6.0 + STQ('TE') * 0.2, STQ('TE') >= 4),
      mk('RB', 'RB', L + 5, MID + 3.6, pk(RBR), 6.4 + STQ('RB') * 0.2, STQ('RB') >= 4),
    );
    S.qb = { r: 'QB', x: L + 4.5, y: MID, sk: 0 };
    const df = S.dpos ? 0.95 + 0.03 * ST(S, 'DEF') : 0.94 + 0.025 * (S.M.op.def || 3),
      E = O.filter(p => p.rt),
      D = [];
    [-4.5, -1.5, 1.5, 4.5].forEach((dy, i) => D.push({ r: 'DL', x: L - 1.2, y: MID + dy, sp: 3, sk: (i + 2) % 5 }));
    D.push(
      { r: 'LB', x: L - 5, y: MID - 6, sp: 6.4 * df, man: E[3], sk: 1 },
      { r: 'LB', x: L - 5.5, y: MID, sp: 6.4 * df, man: E[4], sk: 3 },
      { r: 'LB', x: L - 5, y: MID + 6, sp: 6.5 * df, man: E[2], sk: 2 },
    );
    D.push(
      { r: 'CB', x: L - 6, y: 5.5, sp: 7.15 * df, man: E[0], sk: 3 },
      { r: 'CB', x: L - 6, y: 47.8, sp: 7.05 * df, man: E[1], sk: 2 },
      { r: 'S', x: L - 14, y: 16, sp: 7.2 * df, sk: 4 },
      { r: 'S', x: L - 14, y: 37, sp: 7.1 * df, sk: 0 },
    );
    D[Math.floor(r() * 4)].win = 1;
    S.O = O;
    S.E = E;
    S.D = D;
    S.RB = E[4];
    S.ph = 'pre';
    S.ball = null;
    S.car = null;
    S.aim = null;
    S.res = null;
    S.snap = 0;
    S.thrown = 0;
    S.hoff = 0;
    S.kk = null;
    S.run = 0;
    S.kr = 0;
    S.knee = null;
    S.dlg = S.down === 4 && !S.dpos ? (S.los <= 47 ? 'fg' : 'punt') : null;
    if (S.dpos || S.live) {
      D.forEach((p, i) => {
        p.nm = DNAMES[i];
        p.tg = tagOf(DNAMES[i]);
      });
      if (!S.uD || !D.includes(S.uD)) S.uD = D[S.uPick != null ? S.uPick : 5];
      S.cplan = this.planD(S);
      S.ufing = null;
      S.ujump = 0;
    }
  };
  Q.view = function (S) {
    const W = Math.round(geo(S).W * PX),
      z = S.cam.z;
    return { W, VW: Math.ceil(W / z), VH: Math.ceil(BH / z), z };
  };
  Q.toWorld = function (S, p) {
    const l = toL(S, p),
      bx = l.x * PX,
      by = l.y * PX,
      z = S.cam.z;
    const wx = Math.round(S.cam.x * XP) + bx / z,
      wy = Math.round(S.cam.y) + by / z;
    return { bx, by, X: wx / XP, Y: (wy - FT) / YP, wx, wy };
  };
  const PAUSE_X = W => Math.round(W * 0.5) + 64;
  const BTN = (W, i) => ({ x: Math.round(W * (i ? 0.68 : 0.32)), y: BH - 34, w: 78, h: 20 });
  const inB = (w, B) => Math.abs(w.bx - B.x) < B.w / 2 + 4 && Math.abs(w.by - B.y) < B.h / 2 + 4;
  Q.down = function (S, p) {
    if (isG(S)) return this.gDown(S, p);
    return this.dW(S, this.toWorld(S, p), vRole(S));
  };
  Q.dW = function (S, w, role, e) {
    const V = this.view(S);
    if (S.ph === 'lobby' || S.ph === 'count') return;
    S.tdns = S.tdns || {};
    S.tdn = S.tdns[role] = { t: S.t, bx: w.bx, by: w.by };
    if (S.paused) {
      S.paused = 0;
      return;
    }
    if (!S.live && !S.tv && w.by < 17 && Math.abs(w.bx - PAUSE_X(V.W)) < 14 && !S.final) {
      S.paused = 1;
      S.aim = null;
      return;
    }
    if (S.ph === 'intro' && inB(w, UB(V.W))) {
      this.uniCycle(S);
      return;
    }
    if (S.ph === 'intro') {
      if (inB(w, BTN(V.W, 1)) || (S.t - S.gr > 0.6 && w.by > 60)) {
        S.ph = 'toss';
        S.toss = { st: 'call', t: S.t };
        try {
          gnFx('tok');
        } catch (e) {
          report(e);
        }
      }
      return;
    }
    if (S.ph === 'toss') {
      const T = S.toss;
      if (!T) return;
      const i = inB(w, BTN(V.W, 0)) ? 0 : inB(w, BTN(V.W, 1)) ? 1 : -1;
      if (i < 0) return;
      if (T.st === 'call') {
        T.call = i ? 'T' : 'H';
        T.res = S.rnd() < 0.5 ? 'H' : 'T';
        T.st = 'flip';
        T.t = S.t;
        try {
          gnFx('tok');
        } catch (e) {
          report(e);
        }
      } else if (T.st === 'won') {
        this.afterToss(S, i === 0 ? 0 : 1);
      }
      return;
    }
    if (S.rp && S._rp) {
      rpSet(S, S._rp.end);
      S._rp = null;
      S.rp = 0;
      return;
    }
    if (S.res) return;
    if (role === 'd') {
      if (S.ph === 'kick') {
        if (S.kk && S.kk.kind === 'ko') this.kTap(S, e);
        return;
      }
      if (S.ph === 'pre' && !S.tv && !S.res) {
        const i = ptHit(w, V.W, 3);
        if (i >= 0) {
          S.cov = ['man', 'zone', 'blitz'][i];
          Q.applyCov(S);
          try {
            gnFx('tok');
          } catch (e) {
            report(e);
          }
          return;
        }
      }
      if (S.ph === 'pre') {
        let b = null,
          bd = 24;
        S.D.forEach((D, i) => {
          const k = Math.hypot((w.X - D.x) * XP, (w.Y - D.y) * YP + 8);
          if (k < bd) {
            bd = k;
            b = i;
          }
        });
        if (b != null) {
          S.uPick = b;
          S.uD = S.D[b];
          try {
            gnFx('tok');
          } catch (e) {
            report(e);
          }
        }
        return;
      }
      if (S.ph === 'live') {
        S.ufing = { X: w.X, Y: w.Y };
      }
      return;
    }
    if (S.ph === 'kick') {
      if (S.kk.kind !== 'ko') this.kTap(S, e);
      return;
    }
    if (S.kr && S.knee && S.t - S.knee < 1.3 && S.car && !S.car.go) {
      S.lastF = [S.car.x, S.car.y];
      return this.end(S, 'tb', 85);
    }
    if (S.ph === 'pre' && !S.tv && S.pk && !S.dlg && !S.res) {
      const i = ptHit(w, V.W, 3);
      if (i >= 0) {
        this.applyPlay(S, i);
        try {
          gnFx('tok');
        } catch (e) {
          report(e);
        }
        return;
      }
    }
    if (S.ph === 'pre') {
      if (S.t - S.gr < 1.1) return;
      if (S.dlg) {
        if (inB(w, BTN(V.W, 0))) {
          S.dlg = null;
          return;
        }
        if (inB(w, BTN(V.W, 1))) {
          if (S.dlg === 'fg') {
            S.dlg = null;
            this.kickStart(S, 'fg');
          } else {
            S.dlg = null;
            this.puntStart(S);
          }
        }
        return;
      }
      const R = S.RB,
        dx = (w.X - R.x) * XP,
        dy = (w.Y - R.y) * YP + 8;
      if (Math.hypot(dx, dy) < 18) {
        S.ph = 'live';
        S.snap = S.t;
        S.hoff = S.t;
        S.run = 1;
        try {
          gnFx('tok');
        } catch (e) {
          report(e);
        }
        return;
      }
      S.ph = 'live';
      S.snap = S.t;
      try {
        gnFx('tok');
      } catch (e) {
        report(e);
      }
    }
    if (S.ph !== 'live' || S.car || S.kr) return;
    if (!S.ball && !S.hoff) S.aim = { a: w, b: w };
  };
  Q.move = function (S, p) {
    if (isG(S)) return this.gMove(S, p);
    this.mW(S, this.toWorld(S, p), vRole(S));
  };
  Q.mW = function (S, w, role) {
    if (role === 'd') {
      if (S.ufing) S.ufing = { X: w.X, Y: w.Y };
      return;
    }
    if (S.aim) S.aim.b = w;
  };
  Q.tgt = function (S) {
    const A = S.aim;
    if (!A) return null;
    const z = S.cam.z,
      dx = (A.b.bx - A.a.bx) / z,
      dy = (A.b.by - A.a.by) / z;
    let fx = (dx / XP) * 2.4,
      fy = (dy / YP) * 1.25;
    if (Math.hypot(fx, fy * 0.5) < 3) return null;
    const mx = 25 + ST(S, 'QB') * 7,
      d = Math.hypot(fx, fy);
    if (d > mx) {
      fx *= mx / d;
      fy *= mx / d;
    }
    return [Math.max(0.5, S.qb.x - fx), Math.max(0.5, Math.min(FH - 0.5, S.qb.y - fy))];
  };
  Q.up = function (S, p) {
    if (isG(S)) return this.gUp(S, p);
    this.uW(S, this.toWorld(S, p), vRole(S));
  };
  Q.uW = function (S, w, role) {
    const td = S.tdns && S.tdns[role];
    if (!td) return;
    S.tdn = td;
    S.tdns[role] = null;
    const dxb = w.bx - td.bx,
      dyb = w.by - td.by;
    if (role === 'd') {
      if (S.t - S.tdn.t < 0.25 && Math.hypot(dxb, dyb) < 10) S.ujump = S.t;
      S.ufing = null;
      return;
    }
    if (S.car && S.ph === 'live') {
      const R = S.car;
      if (R.dive) return;
      if (Math.abs(dyb) > Math.abs(dxb) && Math.abs(dyb) > 9) {
        R.ss = { t: S.t, d: Math.sign(dyb) };
        R.go = 1;
        try {
          gnFx('whoosh', { vol: 0.3 });
        } catch (e) {
          report(e);
        }
      } else if (dxb < -9) {
        R.dive = S.t;
        R.go = 1;
        try {
          gnFx('whoosh', { vol: 0.4 });
        } catch (e) {
          report(e);
        }
      } else if (dxb > 9) {
        R.slow = S.t;
      }
      return;
    }
    const T = this.tgt(S);
    S.aim = null;
    if (!T || S.ball || S.ph !== 'live' || S.hoff || S.kr) return;
    const er = Math.max(0, 0.9 - 0.15 * ST(S, 'QB')),
      tx = T[0] + (S.rnd() - 0.5) * 2 * er,
      ty = clamp(T[1] + (S.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
    const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
    S.ball = { x0: S.qb.x, y0: S.qb.y, tx, ty, t: 0, dur: 0.34 + d / 25 };
    S.thrown = S.t;
    if (!S.tv)
      try {
        gnImpact('light');
      } catch (e) {
        report(e);
      }
    let best = null,
      bd = 1e9;
    S.E.forEach(R => {
      const dd = Math.hypot(R.x - tx, R.y - ty);
      if (dd < bd) {
        bd = dd;
        best = R;
      }
    });
    S.ball.who = bd < 8 ? best : null;
    try {
      gnFx('whoosh', { vol: 0.5 });
    } catch (e) {
      report(e);
    }
  };
  /* kicking: tap for direction, tap for power */
  Q.kTap = function (S, e) {
    const K = S.kk;
    if (!K) return;
    if (e && ((K.st === 'aim' && e.kp != null) || (K.st === 'pow' && e.ko != null))) return;
    if (K.st === 'aim') {
      K.off = e && e.ko != null ? e.ko : this.kOff(S);
      K.st = 'pow';
      K.t1 = S.t;
      try {
        gnFx('tok');
      } catch (e) {
        report(e);
      }
    } else if (K.st === 'pow') {
      K.p = e && e.kp != null ? e.kp : this.kPow(S);
      K.st = 'fly';
      K.t2 = S.t;
      try {
        gnFx('thup');
      } catch (e) {
        report(e);
      }
      if (K.kind === 'punt' || K.kind === 'ko') this.kFar(S);
      else this.kResolve(S);
    }
  };
  /* punts and kickoffs: power sets the distance (past the green zone = shanked), direction off-center costs distance */
  Q.kFar = function (S) {
    const K = S.kk,
      [g0, g1] = this.kZone(S),
      q = clamp(1 - Math.abs(K.off || 0) / 7, 0, 1),
      over = K.p > g1 + 0.02;
    let d;
    if (K.kind === 'punt') {
      d = over
        ? Math.round(24 + S.rnd() * 8)
        : Math.round((24 + 30 * clamp(K.p / g1, 0, 1)) * (0.78 + 0.22 * q) + ST(S, 'K') - 3);
      S.puntD = clamp(d, 15, 60);
      K.res = S.puntD;
    } else {
      d = over
        ? Math.round(42 + S.rnd() * 6)
        : Math.round((48 + 24 * clamp(K.p / g1, 0, 1)) * (0.82 + 0.18 * q) + ST(S, 'K') - 3);
      S.koD = clamp(d, 38, 76);
      S.koY = clamp((K.off || 0) * 2.2, -20, 20);
      K.res = S.koD;
    }
    K.done = S.t;
  };
  Q.puntStart = function (S) {
    S.kk = { kind: 'punt', dist: 30, x: S.los, st: 'aim', t0: S.t };
    S.ph = 'kick';
    S.res = null;
    S.aim = null;
    S.car = null;
    S.ball = null;
    S.dlg = null;
  };
  Q.koStart = function (S, then) {
    S.kk = { kind: 'ko', dist: 40, x: S.los, st: 'aim', t0: S.t, then };
    S.ph = 'kick';
    S.res = null;
    S.aim = null;
    S.car = null;
    S.ball = null;
    S.dlg = null;
  };
  Q.kickStart = function (S, kind) {
    const dist = kind === 'xp' ? 33 : Math.round(S.los + 7);
    S.kk = { kind, dist, x: dist, st: 'aim', t0: S.t };
    S.ph = 'kick';
    S.res = null;
    S.aim = null;
    S.car = null;
    S.ball = null;
    S.kr = 0;
  };
  Q.kOff = function (S) {
    const K = S.kk;
    return Math.sin((S.t - K.t0) * 2.3 * (1.15 - 0.05 * ST(S, 'K'))) * (4.6 + K.dist / 12);
  };
  Q.kPow = function (S) {
    const K = S.kk,
      u = ((S.t - K.t1) * 0.95) % 2;
    return u < 1 ? u : 2 - u;
  };
  Q.kZone = function (S) {
    if (S.kk && (S.kk.kind === 'punt' || S.kk.kind === 'ko')) return [0.5, 0.86];
    const d = S.kk.dist,
      g0 = 0.24 + d / 140,
      w = Math.max(0.08, (0.44 - d / 140) * (0.8 + 0.07 * ST(S, 'K')));
    return [g0, Math.min(0.97, g0 + w)];
  };
  Q.kResolve = function (S) {
    const K = S.kk,
      [g0, g1] = this.kZone(S);
    let off = K.off,
      short = 0;
    if (K.p < g0) short = 1;
    else if (K.p > g1) off = off * 1.6 + (off >= 0 ? 1.8 : -1.8);
    K.fin = off;
    K.short = short;
    K.ok = !short && Math.abs(off) <= POST;
  };
  /* the end of a play */
  Q.end = function (S, kind, x, extra) {
    if (S.dpos) return this.endD(S, kind, x, extra);
    const le = S.snap ? S.t - S.snap : 0;
    if (kind !== 'xp' && kind !== 'kr' && kind !== 'tb') S.plays++;
    S.aim = null;
    if (kind === 'gain' || kind === 'sack' || kind === 'fum' || kind === 'kr') {
      const P = S.car || S.qb;
      if (!(P.y < 0.4 || P.y > FH - 0.4)) {
        P.fell = 1;
        let n = null,
          nb = 2.2;
        (S.D || []).forEach(D => {
          const k = Math.hypot(D.x - P.x, D.y - P.y);
          if (k < nb) {
            nb = k;
            n = D;
          }
        });
        if (n) n.fell = 1;
      }
    }
    const used = ['td', 'fg', 'xp', 'kr', 'tb', 'punt'].includes(kind)
      ? 0
      : Math.round(Math.min(10, le) * 2 + (kind === 'inc' ? 3 : 9));
    S.clk = Math.max(0, S.clk - used);
    let txt = '',
      sub = '',
      ok = 0,
      over = 0,
      endK = null;
    if (kind === 'td') {
      const g = S.los - 10;
      S.score += 6;
      txt = 'TOUCHDOWN!';
      sub = '+6';
      ok = 1;
      over = 1;
      S.xpNext = 1;
      S.tds++;
      this.achieve(S, 'td1');
      if (S.tds >= 4) this.achieve(S, 'td4');
      if (S.kr) this.achieve(S, 'krtd');
      else {
        S.yds += g;
        if (S.run) {
          this.record(S, 'run', g, 'Longest run');
          if (g >= 5) this.achieve(S, 'run5');
          if (g >= 20) this.achieve(S, 'run20');
        }
      }
      try {
        gnFx('clunk');
        gnImpact('win');
      } catch (e) {
        report(e);
      }
    } else if (kind === 'kr' || kind === 'tb') {
      const nx = kind === 'tb' ? 85 : Math.round(clamp(x, 12, 105));
      S.los = nx;
      S.fd = Math.max(10, nx - 10);
      S.down = 1;
      S.afterKR = 1;
      txt =
        kind === 'tb'
          ? 'TOUCHBACK'
          : 'RETURN TO THE ' + (nx - 10 <= 50 ? 'OWN ' : '') + (nx - 10 <= 50 ? 100 - (nx - 10) : nx - 10);
      if (kind !== 'tb') {
        const v = nx - 10;
        txt = v >= 50 ? `BALL ON YOUR OWN ${110 - nx}` : `BALL ON THEIR ${nx - 10}`;
      }
      sub = kind === 'tb' ? 'Ball on your 25' : '';
      S.kr = 0;
    } else if (kind === 'int') {
      txt = 'INTERCEPTED!';
      over = 1;
      endK = { kind: 'int', x: S.los };
      try {
        gnFx('thunk', { pitch: 0.6 });
      } catch (e) {
        report(e);
      }
    } else if (kind === 'fum') {
      txt = 'FUMBLE!';
      sub = 'Turnover';
      over = 1;
      endK = { kind: 'fum', x };
      try {
        gnFx('thunk', { pitch: 0.6 });
      } catch (e) {
        report(e);
      }
    } else if (kind === 'punt') {
      txt = 'PUNT';
      sub = S.puntD ? `${S.puntD} YARDS` : '';
      over = 1;
      endK = { kind: 'punt' };
    } else if (kind === 'fg') {
      if (extra) {
        S.score += 3;
        txt = "IT'S GOOD!";
        sub = `${S.ros.K.n} ${S.kk.dist} YDS`;
        ok = 1;
        if (S.kk.dist >= 40) this.achieve(S, 'fg40');
        if (S.kk.dist >= 50) this.achieve(S, 'fg50');
        endK = { kind: 'fg' };
      } else {
        txt = 'NO GOOD';
        sub = S.kk.short ? 'Short' : 'Wide';
        endK = { kind: 'downs' };
      }
      over = 1;
    } else if (kind === 'xp') {
      if (extra) {
        S.score += 1;
        txt = 'EXTRA POINT GOOD';
        sub = '+1';
        ok = 1;
      } else {
        txt = 'NO GOOD';
        sub = S.kk.short ? 'Short' : 'Wide';
      }
      over = 1;
      endK = { kind: 'xp' };
    } else {
      const nx = kind === 'inc' ? S.los : Math.min(109, x),
        g = S.los - nx;
      S.yds += g;
      if (kind === 'sack') {
        txt = 'SACKED!';
        sub = Math.round(g) + ' YDS';
      } else if (kind === 'inc') {
        txt = extra || 'INCOMPLETE';
      } else {
        txt = g >= 0 ? 'GAIN OF ' + Math.round(g) : 'LOSS OF ' + Math.round(-g);
      }
      if (kind === 'gain' && S.run) {
        this.record(S, 'run', g, 'Longest run');
        if (g >= 5) this.achieve(S, 'run5');
        if (g >= 20) this.achieve(S, 'run20');
      }
      S.los = nx;
      if (kind !== 'inc' && kind !== 'sack' && nx <= S.fd) {
        S.down = 1;
        S.fd = Math.max(10, nx - 10);
        txt = g >= 15 ? 'BIG PLAY!' : 'FIRST DOWN!';
        sub = '+' + Math.round(g) + ' YDS';
        ok = 1;
        if (S.car && S.car.dive) this.achieve(S, 'dive');
      } else {
        S.down++;
        if (S.down > 4) {
          txt = 'TURNOVER ON DOWNS';
          sub = '';
          over = 1;
          endK = { kind: 'downs' };
        }
      }
      try {
        gnFx(ok ? 'thup' : 'thunk', { pitch: ok ? 1 : 0.7 });
      } catch (e) {
        report(e);
      }
    }
    if (kind === 'td') endK = { kind: 'td' };
    if (!over && S.clk <= 0 && !S.afterKR) {
      over = 1;
      sub = 'END OF QUARTER';
      endK = { kind: 'clock' };
    }
    if (endK && !(kind === 'td')) S.lastEnd = endK;
    if (kind === 'td') S.lastEnd = { kind: 'td' };
    S.over2 = S.over2 || over;
    S.res = { t: S.t, txt, sub, ok };
    S.ph = 'res';
  };
  Q.next = function (S) {
    if (S.final) {
      S.over = true;
      return;
    }
    if (S.xpNext) {
      S.xpNext = 0;
      this.kickStart(S, 'xp');
      return;
    }
    if (S.afterKR) {
      S.afterKR = 0;
      S.res = null;
      this.setup(S);
      return;
    }
    if (S.cpuRes) {
      S.cpuRes = 0;
      S.res = null;
      S.M.pi++;
      return this.startPoss(S);
    }
    if (S.over2) {
      S.over2 = 0;
      S.res = null;
      return S.dpos ? this.possEndD(S) : this.possEnd(S);
    }
    this.setup(S);
  };
  Q.forceEnd = function (S) {
    if (S.final) return;
    S.lastEnd = { kind: 'punt' };
    S.res = null;
    S.ph = 'res';
    this.possEnd(S);
    S.over = true;
  };
  Q.camStep = function (S, dt) {
    const cam = S.cam;
    let fx = S.los,
      fy = MID,
      zt = 1.45,
      ax = 0.6;
    if (S.ph === 'live' || S.ph === 'res') {
      const B = S.ball;
      if (S.car && S.ph === 'live') {
        fx = S.car.x;
        fy = S.car.y;
        zt = 1.9;
        ax = S.kr ? 0.45 : 0.55;
      } else if (B) {
        const e = Math.min(1, B.t / B.dur);
        fx = B.x0 + (B.tx - B.x0) * e;
        fy = B.y0 + (B.ty - B.y0) * e;
        zt = B.kr ? 1.45 : 1.6;
        ax = 0.5;
      } else if (S.ph === 'live') {
        fx = S.los - 4;
        zt = 1.5;
        ax = 0.55;
      } else if (S.lastF) {
        fx = S.lastF[0];
        fy = S.lastF[1];
        zt = 1.75;
        ax = 0.5;
      }
    }
    if (S.ph === 'krpre') {
      fx = 70;
      ax = 0.5;
    }
    if (S.ph === 'cpu' || (S.ph === 'res' && S.cpuRes)) {
      fx = S.cpuX || 60;
      ax = 0.5;
      zt = 1.2;
    }
    const V2 = this.view(S);
    cam.z += (zt - cam.z) * Math.min(1, dt * 2.2);
    const vw2 = V2.VW / XP;
    let wx = Math.max(-3, Math.min(122 - vw2, fx - vw2 * ax));
    if (S.kk && (S.ph === 'kick' || (S.ph === 'res' && !S.cpuRes))) {
      const K = S.kk,
        fl = K.st === 'fly' ? Math.min(1, (S.t - K.t2) / 1.4) : 0;
      wx = Math.max(-3.5, Math.min(K.x + 7 - vw2, (K.x + 7 - vw2) * (1 - fl) + -3.5 * fl));
    }
    const wy = Math.max(0, Math.min(BH - V2.VH, FT + fy * YP - V2.VH * 0.55));
    cam.x += (wx - cam.x) * Math.min(1, dt * 3.2);
    cam.y += (wy - cam.y) * Math.min(1, dt * 3.2);
  };
  /* the ball carrier: runs on his own; swipes side-step, slow up or dive. Returns true when the play ended. */
  Q.carry = function (S, dt, le) {
    const R = S.car;
    R.vx = -1;
    if (S.dpos && !R.ss && !R.dive) {
      let nd = null,
        nb = 2.4;
      S.D.forEach(D => {
        if (D.blk > S.t || D.x > R.x + 0.5) return;
        const k = Math.hypot(D.x - R.x, D.y - R.y);
        if (k < nb && Math.abs(D.y - R.y) < 1.6) {
          nb = k;
          nd = D;
        }
      });
      if (nd && S.rnd() < dt * 3.5) {
        let dir = nd.y > R.y ? -1 : 1;
        if (R.y + dir * 2.8 < 1 || R.y + dir * 2.8 > FH - 1) dir = -dir;
        R.ss = { t: S.t, d: dir };
      } else if (nd && nb < 1.2 && S.los - R.x > -1 && R.x - S.fd < 2 && S.rnd() < dt * 2) R.dive = S.t;
    }
    if (R.wait && !R.go) {
      if (S.t - S.knee < 1.3) {
        R.vx = 0;
        return false;
      }
      R.go = 1;
    }
    const base = R.r === 'RB' || R.r === 'KR' ? 6.6 + ST(S, 'RB') * 0.2 : 6.5 + (R.st || 3) * 0.13;
    if (R.dive) {
      R.x -= 10 * dt;
      if (S.t - R.dive > 0.35) {
        S.lastF = [R.x, R.y];
        this.end(S, S.kr ? 'kr' : 'gain', R.x);
        return true;
      }
    } else {
      const sp = R.slow && S.t - R.slow < 0.7 ? 4 : base;
      R.x -= sp * dt;
      if (R.ss) {
        const e = (S.t - R.ss.t) / 0.24;
        if (e < 1) R.y += (R.ss.d * 2.8 * dt) / 0.24;
        else R.ss = null;
      }
    }
    if (R.x <= 10) {
      S.lastF = [10, R.y];
      this.end(S, 'td', 10);
      return true;
    }
    if (R.y < 0.3 || R.y > FH - 0.3) {
      R.y = clamp(R.y, 0.3, FH - 0.3);
      S.lastF = [R.x, R.y];
      this.end(S, S.kr ? 'kr' : 'gain', R.x);
      return true;
    }
    if (
      (S.dpos || (!R.dive && !R.ss)) &&
      S.D.some(D => !(D.blk > S.t) && Math.hypot(D.x - R.x, (D.y - R.y) * 1.2) < 0.9)
    ) {
      S.lastF = [R.x, R.y];
      if (!S.kr && S.rnd() < 0.04) {
        this.end(S, 'fum', R.x);
        return true;
      }
      this.end(S, S.kr ? 'kr' : 'gain', R.x);
      return true;
    }
    return false;
  };
  Q.blocks = function (S, extra) {
    S.O.concat(extra || []).forEach(p => {
      if (p === S.car || p.bk || p.r === 'KR') return;
      let d = null,
        bd = 1.5;
      S.D.forEach(D => {
        if (D.bkd) return;
        const k = Math.hypot(D.x - p.x, D.y - p.y);
        if (k < bd) {
          bd = k;
          d = D;
        }
      });
      if (d) {
        p.bk = 1;
        d.bkd = 1;
        d.blk = S.t + (d.r === 'DL' ? 1.9 : 1.1) * (0.7 + S.rnd() * 0.6) * (0.75 + 0.08 * ST(S, 'OL'));
        d.by = p;
      }
    });
  };
  Q.step = function (S, dt) {
    if (S.paused) {
      S.t -= dt;
      return;
    }
    if (S.pop && S.t - S.pop.t > 3) {
      S.pop = S.popQ.shift() || null;
      if (S.pop) S.pop.t = S.t;
    }
    if (S.res) {
      if (S.t - S.res.t > (S.res.fin ? 3.2 : 1.9)) this.next(S);
      this.camStep(S, dt);
      return;
    }
    if (S.ph === 'intro') {
      this.camStep(S, dt);
      return;
    }
    if (S.ph === 'toss') {
      const T = S.toss;
      if (T && T.st === 'flip' && S.t - T.t > 1.3) {
        const won = T.call === T.res;
        T.st = won ? 'won' : 'lost';
        T.t = S.t;
        if (!won) S.tossLost = 1;
      } else if (T && T.st === 'lost' && S.t - T.t > 2.2) this.afterToss(S, 1);
      this.camStep(S, dt);
      return;
    }
    if (S.ph === 'krpre') {
      if (S.t - S.gr > 1.4) {
        if (S.live) this.koStart(S, () => this.setupKR(S));
        else this.setupKR(S);
      }
      this.camStep(S, dt);
      return;
    }
    if (S.ph === 'cpu') {
      this.cpuStep(S, dt);
      this.camStep(S, dt);
      return;
    }
    if (S.ph === 'pre') {
      if (S.dpos && S.t - S.gr > (S.plays ? 3 : 3.4)) {
        const P = S.cplan;
        if (P.fg) {
          const dist = S.los + 7;
          return this.end(S, 'fg', 0, S.rnd() < clamp(1.05 - (dist - 20) / 45, 0.3, 0.97));
        }
        if (P.punt) return this.end(S, 'punt');
        S.ph = 'live';
        S.snap = S.t;
        try {
          gnFx('tok');
        } catch (e) {
          report(e);
        }
      }
      this.camStep(S, dt);
      return;
    }
    if (S.ph === 'kick') {
      const K = S.kk;
      if (K.kind === 'punt' || K.kind === 'ko') {
        if (K.st !== 'fly' && S.t - (K.st === 'aim' ? K.t0 : K.t1) > 7) {
          if (K.st === 'aim') {
            K.off = 0;
            K.st = 'pow';
            K.t1 = S.t;
          } else {
            K.p = 0.4;
            K.st = 'fly';
            K.t2 = S.t;
            this.kFar(S);
          }
        }
        if (K.done && S.t - K.done > 0.9) {
          if (K.kind === 'punt') this.end(S, 'punt', S.los);
          else {
            const f = K.then;
            S.kk = null;
            f && f();
          }
        }
        this.camStep(S, dt);
        return;
      }
      if (K.st === 'fly' && S.t - K.t2 > 1.5) this.end(S, K.kind, 0, K.ok);
      this.camStep(S, dt);
      return;
    }
    const le = S.t - S.snap,
      B = S.ball;
    if (S.kr) {
      /* kickoff return */
      if (B && !S.car) {
        B.t += dt;
        mv(S.RB, B.tx, B.ty, 7, dt);
        S.D.forEach(D => mv(D, Math.min(B.tx - 4, D.x + 9), D.y + (B.ty - D.y) * 0.25, D.sp, dt));
        S.O.forEach(p => {
          if (p.r === 'KR') return;
          let d = null,
            bd = 1e9;
          S.D.forEach(D => {
            const k = Math.hypot(D.x - p.x, D.y - p.y);
            if (k < bd) {
              bd = k;
              d = D;
            }
          });
          if (d && p.x > d.x + 1.5) mv(p, d.x + 1, d.y, 4.2, dt);
        });
        if (B.t >= B.dur) {
          S.ball = null;
          S.car = S.RB;
          S.RB.x = B.tx;
          S.RB.y = B.ty;
          S.carT = le;
          if (B.tx > 110) {
            S.knee = S.t;
            S.car.wait = 1;
          }
          try {
            gnFx('thup');
          } catch (e) {
            report(e);
          }
        }
      } else if (S.car) {
        this.blocks(S);
        S.D.forEach(D => {
          if (D.blk > S.t) {
            if (D.by) mv(D.by, D.x + 0.9, D.y, 2, dt);
            D.vx = 0;
            return;
          }
          if (le - (S.carT || 0) < 0.2) return;
          mv(D, S.car.x - 1.6, S.car.y, D.sp, dt);
        });
        S.O.forEach(p => {
          if (p.r === 'KR' || p.bk) return;
          let d = null,
            bd = 1e9;
          S.D.forEach(D => {
            if (D.blk > S.t) return;
            const k = Math.hypot(D.x - p.x, D.y - p.y);
            if (k < bd) {
              bd = k;
              d = D;
            }
          });
          if (d) mv(p, d.x + 0.8, d.y, 4.6, dt);
        });
        if (this.carry(S, dt, le)) return;
      }
      this.camStep(S, dt);
      return;
    }
    if (S.dpos) this.cpuBrain(S, dt, le);
    /* QB: drop back, or hand off */
    const RB = S.RB;
    if (S.hoff && !S.car) {
      mv(RB, S.qb.x - 0.4, S.qb.y + 0.9, 6.5, dt);
      if (Math.hypot(RB.x - S.qb.x, RB.y - S.qb.y) < 1.3 || S.t - S.hoff > 0.6) {
        S.car = RB;
        S.carT = le;
        S.qb.hand = 1;
      }
    } else if (!B && !S.car && !S.thrown) mv(S.qb, S.los + 7, MID, 3.2, dt);
    else S.qb.vx = 0;
    /* receivers run their routes */
    S.E.forEach(R => {
      if (R === S.car || (S.hoff && R === RB)) return;
      if (B && B.who === R && B.t / B.dur > 0.3) {
        mv(R, B.tx, B.ty, R.sp, dt);
        return;
      }
      const [x, y] = posOn(R, le * R.sp);
      R.vx = x < R.x ? -1 : x > R.x ? 1 : 0;
      R.x = x;
      R.y = Math.max(0.6, Math.min(FH - 0.6, y));
    });
    /* line */
    const DL = S.D.filter(q => q.r === 'DL');
    S.O.forEach(p => {
      if (p.r !== 'OL') return;
      let d = null,
        bd = 1e9;
      DL.forEach(q => {
        const k = Math.abs(q.y - p.y);
        if (k < bd) {
          bd = k;
          d = q;
        }
      });
      if (!d) return;
      if (S.hoff) mv(p, d.x + 0.9, d.y, 2.6, dt);
      else if (!S.car) mv(p, Math.min(S.los + 3, d.x + 1.1), p.y + (d.y - p.y) * 0.5, 1.8, dt);
    });
    if (S.car || S.hoff) this.blocks(S, S.hoff ? [S.E[3]] : []);
    /* defense */
    const win = 0.8 + 0.12 * ST(S, 'OL');
    S.D.forEach(D => {
      if ((S.dpos || S.live) && D === S.uD && S.ufing) {
        D.blk = 0;
        mv(D, S.ufing.X, S.ufing.Y, D.sp * 1.08, dt);
        return;
      }
      if (D.blk > S.t) {
        if (D.by) mv(D.by, D.x + 0.9, D.y, 2, dt);
        D.vx = 0;
        return;
      }
      if (S.car) {
        if (le - (S.carT || 0) < 0.25) return;
        const R = S.car;
        let sp = D.r === 'DL' ? (S.hoff && le < 1.2 ? 1.4 : 4.2) : D.sp * 0.99;
        if (S.hoff && D.r === 'LB' && le < 0.7) sp = 1.5;
        mv(D, R.x - 1.6, R.y, sp, dt);
        return;
      }
      if (D.r === 'DL') {
        if (!B && !S.thrown) mv(D, S.qb.x, S.qb.y, D.win && le > win ? 4.3 : 1.0, dt);
        else D.vx = 0;
        return;
      }
      if (B && B.t / B.dur > 0.45 && ((D.man && D.man === B.who) || Math.hypot(D.x - B.tx, D.y - B.ty) < 6)) {
        mv(D, B.tx, B.ty, D.sp * 0.9, dt);
        return;
      }
      if (D.blz) {
        if (!B && !S.thrown) mv(D, S.qb.x, S.qb.y, le < 0.15 ? 2 : D.sp * 1.02, dt);
        else D.vx = 0;
        return;
      }
      if (D.zn && !D.man) {
        qbZone(S, D, dt, le, B);
        return;
      }
      if (D.man) {
        const R = D.man;
        mv(D, R.x + 0.8, R.y + (R.y < MID ? 0.9 : -0.9), le < 0.4 ? 1 : D.sp, dt);
        return;
      }
      if (D.r === 'S') {
        const mine = S.E.filter(R => R.y < MID === D.y < MID);
        const deep = mine.reduce((m, R) => Math.min(m, R.x), 1e9);
        mv(D, Math.min(S.los - 12, deep - 4), D.y < MID ? 14 : 39, D.sp, dt);
      }
    });
    /* sack */
    if (
      !B &&
      !S.car &&
      !S.thrown &&
      !S.hoff &&
      S.D.some(D => (D.r === 'DL' || D.blz) && Math.hypot(D.x - S.qb.x, D.y - S.qb.y) < 1)
    ) {
      S.lastF = [S.qb.x, S.qb.y];
      return this.end(S, 'sack', S.qb.x);
    }
    /* ball arrives */
    if (B && !S.car) {
      B.t += dt;
      if (B.t >= B.dur) {
        let best = null,
          bd = 2.4;
        S.E.forEach(R => {
          const d = Math.hypot(R.x - B.tx, R.y - B.ty);
          if (d < bd) {
            bd = d;
            best = R;
          }
        });
        let dd = 99;
        S.D.forEach(D => {
          dd = Math.min(dd, Math.hypot(D.x - B.tx, D.y - B.ty));
        });
        S.ball = null;
        S.lastF = [B.tx, B.ty];
        if ((S.dpos || S.live) && S.uD) {
          const ud = Math.hypot(S.uD.x - B.tx, S.uD.y - B.ty),
            jump = S.ujump && S.t - S.ujump < 0.8,
            reach = jump ? 2.1 : 1.2;
          if (ud < reach && (!best || ud <= bd + 0.4)) {
            if (S.rnd() < (jump ? 0.55 : 0.35)) return this.end(S, 'int', B.tx);
            return this.end(S, 'inc', S.los, 'BROKEN UP!');
          }
        }
        if (!best && S.dpos) return this.end(S, 'inc', S.los, 'THROWN AWAY');
        if (S.dpos && dd < Math.max(1.5, bd + 0.4) && S.rnd() < 0.5)
          return this.end(S, 'inc', S.los, dd < 1 ? 'BROKEN UP!' : 'INCOMPLETE');
        const wr = best ? best.st || 3 : 3,
          mor = ((S.cfg.morale || 60) - 60) / 400;
        if (best && (dd > bd - 0.25 - (wr - 3) * 0.15 - mor || S.rnd() < 0.22 + 0.03 * wr)) {
          if (S.wx === 'rain' && !S.tv && S.rnd() < 0.14) return this.end(S, 'inc', S.los, 'DROPPED! WET BALL');
          S.car = best;
          best.x = B.tx;
          best.y = B.ty;
          S.carT = le;
          const air = B.x0 - B.tx;
          if (!S.dpos) this.record(S, 'pass', air, 'Longest pass (air)');
          if (!S.dpos && air >= 30) this.achieve(S, 'pass30');
          if (!S.dpos && air >= 50) this.achieve(S, 'pass50');
          try {
            gnFx('thup');
          } catch (e) {
            report(e);
          }
          if (best.x <= 10) return this.end(S, 'td', 10);
        } else if (S.dpos) return this.end(S, 'inc', S.los, dd < 2.4 ? 'BROKEN UP!' : 'INCOMPLETE');
        else if (dd < 1 && S.rnd() < 0.28) return this.end(S, 'int', S.los);
        else return this.end(S, 'inc', S.los, dd < 2.4 ? 'BROKEN UP!' : 'INCOMPLETE');
      }
    }
    if (S.car && this.carry(S, dt, le)) return;
    this.camStep(S, dt);
  };

  /* DEFENSE: the computer has the ball, you control one defender */
  const DNAMES = [
    'M.Cole',
    'A.Reyes',
    'K.Ford',
    'T.Banks',
    'S.Lopez',
    'J.Wade',
    'C.Ortiz',
    'P.Hunt',
    'D.Shaw',
    'R.Vance',
    'L.Park',
  ];
  const ONAMES = {
    QB: 'K.Ward',
    RB: 'D.Hill',
    WR1: 'A.Grant',
    WR2: 'M.Stone',
    WR3: 'J.Price',
    TE: 'C.Burke',
    K: 'N.Fox',
    OL: 'Line',
    DEF: 'Defense',
  };
  Q.startDef = function (S, st) {
    if (st.kick && !st.kicked) {
      S.dpos = 1;
      S.O = [];
      S.D = [];
      S.E = [];
      S.qb = { x: 89, y: MID, hide: 1 };
      S.los = 75;
      S.fd = 65;
      S.down = 1;
      S.clk = 120;
      S.gr = S.t;
      S.kickNote = '';
      return this.koStart(S, () => {
        const d = S.koD || 60,
          yl = 65 - d;
        S.koD = 0;
        const ytg = yl <= 0 ? 75 : clamp(100 - (yl + 14 + Math.round(S.rnd() * 10)), 45, 90);
        this.startDef(S, { ytg, kicked: 1 });
        S.kickNote = yl <= 0 ? 'Touchback' : `Kickoff ${d} yds, returned to their ${100 - ytg}`;
      });
    }
    const r = S.rnd;
    S.dpos = 1;
    S.clk = 120;
    S.over2 = 0;
    S.gr = S.t;
    S.lastEnd = null;
    S.res = null;
    S.kr = 0;
    S.kk = null;
    let ytg = st.kick ? Math.round(62 + r() * 14) : Math.round(st.ytg);
    ytg = clamp(ytg, 5, 95);
    S.los = 10 + ytg;
    S.fd = Math.max(10, S.los - 10);
    S.down = 1;
    S.kickNote = st.kick ? `Kickoff: ball on their ${100 - ytg}` : '';
    this.setup(S);
  };
  Q.possEndD = function (S) {
    const L = S.lastEnd || { kind: 'punt' };
    let nx;
    if (L.kind === 'td' || L.kind === 'fg') nx = { kick: 1 };
    else if (L.kind === 'punt') {
      const land = S.los - 40;
      nx = { los: land <= 10 ? 90 : clamp(120 - land, 20, 95) };
    } else if (L.kind === 'int' || L.kind === 'fum') nx = { los: clamp(Math.round(120 - (L.x || S.los)), 12, 105) };
    else nx = { los: clamp(Math.round(120 - S.los), 12, 105) };
    S.dpos = 0;
    S.uD = null;
    S.M.pi++;
    S.M.next = nx;
    this.startPoss(S);
  };
  Q.planD = function (S) {
    const r = S.rnd,
      tg = S.los - S.fd,
      short = tg <= 3;
    if (S.down === 4) {
      if (S.los <= 45) return { fg: 1 };
      if (tg <= 2 && S.los <= 65 && r() < 0.6) return { run: r() < 0.6 };
      return { punt: 1 };
    }
    return { run: r() < (short ? 0.6 : 0.42), t: 1.3 + r() * 1.4 };
  };
  Q.cpuBrain = function (S, dt, le) {
    const P = S.cplan;
    if (S.car || S.ball || S.thrown || S.hoff) return;
    if (P.run) {
      if (le > 0.12) {
        S.hoff = S.t;
        S.run = 1;
      }
      return;
    }
    const pressed = S.D.some(
      D => (D.r === 'DL' || (D.blz && !(S.cplan && S.cplan.blind))) && Math.hypot(D.x - S.qb.x, D.y - S.qb.y) < 1.8,
    );
    if (le < 0.7 || (le < P.t && !pressed)) return;
    let best = null,
      bs = -1e9,
      bsep = 0;
    S.E.forEach(R => {
      const sep = Math.min(...S.D.map(D => Math.hypot(D.x - R.x, D.y - R.y)));
      const sc = sep * 2 + (S.los - R.x) * 0.12 + (R.x <= S.fd ? 1.5 : 0);
      if (sc > bs) {
        bs = sc;
        best = R;
        bsep = sep;
      }
    });
    if (!best) return;
    if (bsep < 1.5 && le < 2.9 && !pressed) return;
    const off = S.M.op.off || 3,
      er = Math.max(0.5, 1.9 - 0.22 * off);
    let tx = best.x,
      ty = best.y,
      dur = 0.5;
    if (bsep < 1.2 && le > 2.9 && S.rnd() < 0.5) {
      tx = S.qb.x - 12;
      ty = S.qb.y < MID ? 0.4 : FH - 0.4;
      best = null;
    } else
      for (let k = 0; k < 2; k++) {
        const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
        dur = 0.34 + d / 25;
        const [fx, fy] = posOn(best, (le + dur) * best.sp);
        tx = fx;
        ty = clamp(fy, 0.6, FH - 0.6);
      }
    tx += (S.rnd() - 0.5) * 2 * er;
    ty = clamp(ty + (S.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
    const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
    S.ball = { x0: S.qb.x, y0: S.qb.y, tx, ty, t: 0, dur: 0.34 + d / 25, who: best };
    S.thrown = S.t;
    try {
      gnFx('whoosh', { vol: 0.45 });
    } catch (e) {
      report(e);
    }
  };
  Q.endD = function (S, kind, x, extra) {
    const le = S.snap ? S.t - S.snap : 0;
    S.plays++;
    S.aim = null;
    const OPN = String(S.M.op.name).toUpperCase();
    if (kind === 'gain' || kind === 'sack' || kind === 'fum') {
      const P = S.car || S.qb;
      if (!(P.y < 0.4 || P.y > FH - 0.4)) {
        P.fell = 1;
        let n = null,
          nb = 2.2;
        S.D.forEach(D => {
          const k = Math.hypot(D.x - P.x, D.y - P.y);
          if (k < nb) {
            nb = k;
            n = D;
          }
        });
        if (n) n.fell = 1;
      }
    }
    const used = ['td', 'fg', 'punt'].includes(kind) ? 0 : Math.round(Math.min(10, le) * 2 + (kind === 'inc' ? 3 : 9));
    S.clk = Math.max(0, S.clk - used);
    let txt = '',
      sub = '',
      ok = 0,
      over = 0,
      endK = null;
    if (kind === 'td') {
      const xp = S.rnd() < 0.94 ? 1 : 0;
      S.M.sc[1] += 6 + xp;
      txt = `${OPN} TOUCHDOWN`;
      sub = xp ? '+7' : '+6, extra point missed';
      over = 1;
      endK = { kind: 'td' };
      try {
        gnFx('thunk', { pitch: 0.6 });
      } catch (e) {
        report(e);
      }
    } else if (kind === 'int') {
      txt = 'INTERCEPTED!';
      sub = 'Your ball';
      ok = 1;
      over = 1;
      endK = { kind: 'int', x: x || S.los };
      this.achieve(S, 'pick1');
      try {
        gnFx('clunk');
        gnImpact('win');
      } catch (e) {
        report(e);
      }
    } else if (kind === 'fum') {
      txt = 'FUMBLE RECOVERED!';
      sub = 'Your ball';
      ok = 1;
      over = 1;
      endK = { kind: 'fum', x };
      try {
        gnFx('clunk');
      } catch (e) {
        report(e);
      }
    } else if (kind === 'punt') {
      txt = `${OPN} PUNT`;
      sub = 'Your ball';
      ok = 1;
      over = 1;
      endK = { kind: 'punt' };
    } else if (kind === 'fg') {
      if (extra) {
        S.M.sc[1] += 3;
        txt = `${OPN} FIELD GOAL`;
        sub = `+3 from ${S.los + 7} yds`;
      } else {
        txt = 'FIELD GOAL MISSED';
        sub = 'Your ball';
        ok = 1;
      }
      over = 1;
      endK = extra ? { kind: 'fg' } : { kind: 'downs' };
    } else {
      const nx = kind === 'inc' ? S.los : Math.min(109, x),
        g = S.los - nx;
      if (kind === 'sack') {
        txt = 'SACK!';
        sub = Math.round(-g) + ' YDS';
        ok = 1;
        this.achieve(S, 'sack1');
        try {
          gnFx('clunk');
        } catch (e) {
          report(e);
        }
      } else if (kind === 'inc') {
        txt = extra || 'INCOMPLETE';
        ok = 1;
      } else {
        txt = g >= 0 ? 'GAIN OF ' + Math.round(g) : 'LOSS OF ' + Math.round(-g);
        ok = g <= 2;
      }
      S.los = nx;
      if (kind === 'gain' && nx <= S.fd) {
        S.down = 1;
        S.fd = Math.max(10, nx - 10);
        txt = 'FIRST DOWN';
        sub = `${S.M.op.name} +${Math.round(g)} yds`;
        ok = 0;
      } else {
        S.down++;
        if (S.down > 4) {
          txt = 'TURNOVER ON DOWNS';
          sub = 'Your ball';
          ok = 1;
          over = 1;
          endK = { kind: 'downs' };
          this.achieve(S, 'stop4');
        }
      }
      try {
        gnFx(ok ? 'thup' : 'thunk', { pitch: ok ? 1 : 0.7 });
      } catch (e) {
        report(e);
      }
    }
    if (!over && S.clk <= 0) {
      over = 1;
      sub = 'END OF QUARTER';
      endK = { kind: 'clock' };
    }
    if (endK) S.lastEnd = endK;
    S.over2 = S.over2 || over;
    S.res = { t: S.t, txt, sub, ok };
    S.ph = 'res';
  };
  /* drawing */
  let WB = null,
    FBUF = null;
  const T = (b, s, x, y, sz, col, al, sh) => {
    b.font = `${sz}px PS2P`;
    b.textAlign = al || 'left';
    b.textBaseline = 'middle';
    if (sh) {
      b.fillStyle = sh;
      b.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
    }
    b.fillStyle = col;
    b.fillText(s, Math.round(x), Math.round(y));
  };
  const lab = X => {
    const m = X - 10;
    return String(m <= 50 ? m : 100 - m);
  };
  function logo(b, x, y, flip) {
    b.save();
    b.translate(Math.round(x), Math.round(y));
    if (flip) b.rotate(Math.PI);
    b.font = '12px PS2P';
    b.textAlign = 'center';
    b.textBaseline = 'middle';
    b.fillStyle = '#1E4FB0';
    for (const [ox, oy] of [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
      [-1, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
    ])
      b.fillText('LGN', ox, oy);
    b.fillStyle = '#E9F0E4';
    b.fillText('LGN', 0, 0);
    b.fillStyle = '#8F969E';
    b.beginPath();
    b.arc(-1, -2, 5, 0, 7);
    b.fill();
    b.fillStyle = '#B9BEC5';
    b.fillRect(-4, -5, 4, 2);
    b.restore();
  }
  function tgtR(S) {
    const Tg = Q.tgt(S);
    if (!Tg) return (S.ball && S.ball.who) || null;
    let best = null,
      bd = 8;
    S.E.forEach(R => {
      const d = Math.hypot(R.x - Tg[0], R.y - Tg[1]);
      if (d < bd) {
        bd = d;
        best = R;
      }
    });
    return best;
  }
  const playLines = S =>
    !S.kr &&
    S.ph !== 'krpre' &&
    S.ph !== 'cpu' &&
    S.ph !== 'toss' &&
    S.ph !== 'kick' &&
    !S.cpuRes &&
    !(S.kk && S.kk.kind === 'xp') &&
    !S.final;
  function world(b, S, t, V) {
    const cx = Math.round(S.cam.x * XP),
      cy = Math.round(S.cam.y),
      X = x => Math.round(x * XP) - cx,
      Y = y => Math.round(FT + y * YP) - cy,
      W = V.VW,
      H = V.VH;
    b.fillStyle = C.side;
    b.fillRect(0, 0, W, H);
    b.drawImage(crowd(), -100 - cx, -cy);
    for (let k = 0; k < 44; k++) {
      const x = 28 * XP + k * 13.5 + (k % 3) * 3,
        sx = Math.round(x) - cx,
        sy = 52 - (k % 2) * 2 - cy;
      if (sx < -10 || sx > W + 10) continue;
      const tm = k % 11 === 5 ? 'coach' : k % 13 === 7 ? 'ref' : 'o';
      drawP(b, k % 4 === 1 ? 'cr' : 'st', tm, k, k % 2 === 0, sx, sy);
    }
    for (const tx of [36, 60, 84]) {
      const sx = Math.round(tx * XP) - cx,
        sy = 44 - cy;
      b.fillStyle = '#F07D12';
      b.fillRect(sx, sy, 18, 5);
      b.fillStyle = '#FFB04A';
      b.fillRect(sx, sy, 18, 1);
      b.fillStyle = '#fff';
      b.fillRect(sx + 3, sy + 2, 12, 1);
      b.fillStyle = '#F07D12';
      b.fillRect(sx + 2, sy - 5, 3, 5);
      b.fillRect(sx + 13, sy - 5, 3, 5);
    }
    for (let x = 10; x < 110; x += 5) {
      const u = X(x);
      if (u > W || u + 50 < 0) continue;
      b.fillStyle = ((x - 10) / 5) % 2 ? C.g2 : C.g1;
      b.fillRect(u, Y(0), X(x + 5) - u, Y(FH) - Y(0));
    }
    for (const [x0, pl, nm] of [
      [0, CUR.d, S.dpos ? S.M.my.name : S.M.op.name],
      [110, CUR.o, S.dpos ? S.M.op.name : S.M.my.name],
    ]) {
      const u = X(x0),
        w = X(x0 + 10) - u;
      if (u > W || u + w < 0) continue;
      b.fillStyle = PAL[pl].J;
      b.fillRect(u, Y(0), w, Y(FH) - Y(0));
      b.save();
      b.translate(u + w / 2, Y(MID));
      b.rotate(x0 ? Math.PI / 2 : -Math.PI / 2);
      T(b, String(nm).toUpperCase().slice(0, 12), 0, 0, 11, '#F2F2F2', 'center', 'rgba(0,0,0,.35)');
      b.restore();
    }
    b.fillStyle = C.line;
    b.fillRect(X(0), Y(0) - 2, X(120) - X(0), 2);
    b.fillRect(X(0), Y(FH), X(120) - X(0), 2);
    b.fillRect(X(0) - 1, Y(0), 2, Y(FH) - Y(0));
    b.fillRect(X(120) - 1, Y(0), 2, Y(FH) - Y(0));
    for (let x = 10; x <= 110; x += 5) {
      const u = X(x);
      if (u < -2 || u > W + 2) continue;
      b.fillRect(u, Y(0), 1, Y(FH) - Y(0) + 1);
    }
    for (let x = 11; x < 110; x++) {
      if (x % 5 === 0) continue;
      const u = X(x);
      if (u < -2 || u > W + 2) continue;
      b.fillRect(u, Y(0) + 1, 1, 3);
      b.fillRect(u, Y(FH) - 3, 1, 3);
      b.fillRect(u, Y(FH * 0.41), 1, 3);
      b.fillRect(u, Y(FH * 0.59) - 1, 1, 3);
    }
    b.font = '25px Georgia,"Times New Roman",serif';
    b.textAlign = 'center';
    b.textBaseline = 'middle';
    for (let x = 20; x <= 100; x += 10) {
      const u = X(x);
      if (u < -40 || u > W + 40) continue;
      const s = lab(x),
        m = x - 10,
        ar = m < 50 ? -1 : m > 50 ? 1 : 0;
      for (const [yy, fl] of [
        [FH * 0.17, 1],
        [FH * 0.83, 0],
      ]) {
        const v = Y(yy);
        b.fillStyle = C.line;
        b.save();
        b.translate(u, v);
        if (fl) b.rotate(Math.PI);
        b.fillText(s, 0, 1);
        b.restore();
        if (ar) {
          const ax = u + ar * 21;
          b.beginPath();
          b.moveTo(ax + ar * 3, v);
          b.lineTo(ax, v - 2);
          b.lineTo(ax, v + 2);
          b.fill();
          b.fillRect(u - ar * 21 - 1, v - 1, 2, 2);
        } else {
          b.fillRect(u - 23, v - 1, 2, 2);
          b.fillRect(u + 21, v - 1, 2, 2);
        }
      }
    }
    for (const x of [35, 85]) {
      const u = X(x);
      if (u < -50 || u > W + 50) continue;
      logo(b, u, Y(FH * 0.11), 1);
      logo(b, u, Y(FH * 0.89), 0);
    }
    if (playLines(S)) {
      b.fillStyle = '#2F5FE0';
      b.fillRect(X(S.los), Y(0), 1, Y(FH) - Y(0));
      if (S.fd > 10) {
        b.fillStyle = '#F2E21B';
        b.fillRect(X(S.fd), Y(0), 1, Y(FH) - Y(0));
      }
    }
    for (let x = -(cx % 12); x < W; x += 12) {
      b.fillStyle = '#F2F2E0';
      b.fillRect(x, Y(FH) + 9, 7, 1);
      b.fillStyle = '#E0C21B';
      b.fillRect(x + 3, Y(FH) + 12, 7, 1);
    }
    if (playLines(S))
      for (const x of [S.los, S.fd]) {
        if (x <= 10) continue;
        const u = X(x),
          v = Y(FH) + 10;
        b.fillStyle = '#E8701A';
        b.fillRect(u - 2, v - 3, 5, 5);
        b.fillStyle = '#5A2A08';
        b.fillRect(u - 1, v - 2, 3, 1);
      }
    if (
      S.kk &&
      S.kk.kind !== 'punt' &&
      S.kk.kind !== 'ko' &&
      (S.ph === 'kick' || (S.ph === 'res' && !S.cpuRes && !S.afterKR))
    ) {
      worldKick(b, S, t, X, Y);
      postsDraw(b, X, Y, W);
      return;
    }
    if (S.ph === 'pre' && vRole(S) === 'o') {
      S.E.forEach(R => {
        const pts = pathOf(R),
          col = R.r === 'RB' ? '#5B8CFF' : '#4CDB5A';
        b.strokeStyle = col;
        b.fillStyle = col;
        b.lineWidth = 2;
        b.beginPath();
        pts.forEach(([x, y], i) => {
          const u = X(x) + 0.5,
            v = Y(y) - 4;
          i ? b.lineTo(u, v) : b.moveTo(u, v);
        });
        b.stroke();
        const n = pts.length,
          [x1, y1] = pts[n - 1],
          [x0, y0] = pts[n - 2],
          a = Math.atan2((y1 - y0) * YP, (x1 - x0) * XP),
          ex = X(x1) + 0.5,
          ey = Y(y1) - 4;
        b.beginPath();
        b.moveTo(ex + Math.cos(a) * 4, ey + Math.sin(a) * 4);
        b.lineTo(ex + Math.cos(a + 2.3) * 4, ey + Math.sin(a + 2.3) * 4);
        b.lineTo(ex + Math.cos(a - 2.3) * 4, ey + Math.sin(a - 2.3) * 4);
        b.fill();
      });
    }
    if (S.RB && !S.kr && vRole(S) === 'o' && (S.ph === 'pre' || (S.ph === 'live' && S.hoff && !S.car))) {
      const u = X(S.RB.x),
        v = Y(S.RB.y) - 8,
        pul = 1 + Math.sin(t / 160) * 0.08;
      b.strokeStyle = '#5B8CFF';
      b.lineWidth = 2;
      b.beginPath();
      b.arc(u + 0.5, v, 11 * pul, 0, 7);
      b.stroke();
    }
    const fr = Math.floor(t / 120) % 2 ? 'ra' : 'rb',
      L = [],
      moving = p => Math.abs(p.vx || 0) > 0.1,
      lv = S.ph === 'live';
    const put = (p, tm, flip, pose) => L.push([p.y, () => drawP(b, pose, tm, p.sk || 0, flip, X(p.x), Y(p.y))]);
    S.O.forEach(p =>
      put(
        p,
        'o',
        (p.vx || 0) > 0.1,
        p.fell
          ? 'dn'
          : p.r === 'OL' && !S.kr
            ? 'cr'
            : S.ph === 'pre'
              ? 'st'
              : lv && (moving(p) || p === S.car)
                ? fr
                : 'st',
      ),
    );
    S.D.forEach(p =>
      put(
        p,
        'd',
        !((p.vx || 0) < -0.1),
        p.fell ? 'dn' : S.ph === 'pre' ? (p.r === 'DL' ? 'cr' : 'st') : lv && moving(p) ? fr : 'st',
      ),
    );
    if (!S.qb.hide)
      L.push([
        S.qb.y,
        () => {
          const u = X(S.qb.x),
            v = Y(S.qb.y);
          drawP(b, S.qb.fell ? 'dn' : moving(S.qb) && !S.aim && lv ? fr : 'st', 'o', 0, false, u, v);
          if (S.aim) {
            b.fillStyle = SKIN[0];
            b.fillRect(u + 2, v - 19, 2, 4);
            b.fillStyle = '#7A3E14';
            b.fillRect(u + 1, v - 22, 4, 3);
          }
        },
      ]);
    L.sort((a, c) => a[0] - c[0]).forEach(f => f[1]());
    const TG = tgtR(S);
    S.E.forEach(R => {
      const u = X(R.x),
        v = Y(R.y);
      if (S.ph === 'pre' && R.r === 'WR' && vRole(S) === 'o') T(b, R.tg, u + 6, v - 11, 6, '#111', 'left');
      if (vRole(S) === 'o' && ((S.ph === 'pre' && R.star) || TG === R)) {
        b.fillStyle = '#FFE14A';
        b.fillRect(u - 1, v - 25, 3, 3);
        b.fillRect(u - 3, v - 24, 7, 1);
        b.fillRect(u - 2, v - 22, 2, 1);
        b.fillRect(u + 1, v - 22, 2, 1);
      }
    });
    if ((S.dpos || S.live) && S.uD && !S.res && !S.kr && S.D.includes(S.uD)) {
      const D = S.uD,
        u = X(D.x),
        v = Y(D.y),
        bob = Math.round(Math.sin(t / 140));
      b.strokeStyle = '#FFE14A';
      b.lineWidth = 1;
      b.beginPath();
      b.ellipse(u + 0.5, v, 9, 3.5, 0, 0, 7);
      b.stroke();
      b.fillStyle = '#FFE14A';
      b.beginPath();
      b.moveTo(u - 3, v - 27 + bob);
      b.lineTo(u + 4, v - 27 + bob);
      b.lineTo(u + 0.5, v - 22 + bob);
      b.fill();
      if (S.ufing) {
        b.fillStyle = 'rgba(255,225,74,.5)';
        b.fillRect(X(S.ufing.X) - 2, Y(S.ufing.Y) - 1, 5, 3);
      }
    }
    if (S.car && lv) {
      const R = S.car,
        u = X(R.x),
        v = Y(R.y);
      b.strokeStyle = 'rgba(255,255,255,.85)';
      b.lineWidth = 1;
      b.beginPath();
      b.ellipse(u + 0.5, v, 8, 3, 0, 0, 7);
      b.stroke();
      if (!S.kr) {
        const g = Math.round(S.los - R.x);
        T(b, `${g}y`, u, v - 26, 7, '#111', 'center');
      }
    }
    const B = S.ball;
    if (B) {
      const e = Math.min(1, B.t / B.dur),
        x = B.x0 + (B.tx - B.x0) * e,
        y = B.y0 + (B.ty - B.y0) * e,
        zz = Math.sin(e * Math.PI) * (B.kr ? 70 : (10 + Math.hypot(B.tx - B.x0, B.ty - B.y0) * 0.9) * (B.lob || 1)),
        u = X(x),
        v = Y(y);
      b.fillStyle = 'rgba(0,0,0,.3)';
      b.fillRect(u - 2, v - 1, 4, 2);
      b.fillStyle = '#7A3E14';
      b.fillRect(u - 2, Math.round(v - 12 - zz), 5, 3);
      b.fillStyle = '#fff';
      b.fillRect(u, Math.round(v - 11 - zz), 1, 1);
    }
    if (S.aim) {
      const z = S.cam.z,
        qu = X(S.qb.x),
        qv = Y(S.qb.y) - 9,
        ddx = (S.aim.b.bx - S.aim.a.bx) / z,
        ddy = (S.aim.b.by - S.aim.a.by) / z,
        dl = Math.hypot(ddx, ddy),
        cap = dl > 34 ? 34 / dl : 1,
        dx = Math.round(ddx * cap),
        dy = Math.round(ddy * cap);
      b.strokeStyle = '#fff';
      b.lineWidth = 2;
      b.beginPath();
      b.moveTo(qu, qv);
      b.lineTo(qu + dx, qv + dy);
      b.stroke();
      b.fillStyle = '#fff';
      b.fillRect(qu + dx - 2, qv + dy - 2, 5, 5);
      const Tg = Q.tgt(S);
      if (Tg) {
        const tu = X(Tg[0]),
          tv = Y(Tg[1]),
          D = Math.hypot(tu - qu, tv - qv),
          n = Math.max(6, Math.round(D / 7));
        for (let i = 1; i < n; i++) {
          const e = i / n,
            u = qu + (tu - qu) * e,
            v = qv + (tv - qv) * e - Math.sin(e * Math.PI) * Math.min(30, D * 0.18);
          b.fillRect(Math.round(u) - 1, Math.round(v) - 1, 2, 2);
        }
        b.strokeStyle = 'rgba(255,255,255,.9)';
        b.lineWidth = 1;
        b.beginPath();
        b.ellipse(tu + 0.5, tv, 8, 3.5, 0, 0, 7);
        b.stroke();
      }
    }
    postsDraw(b, X, Y, W);
  }
  function postsDraw(b, X, Y, W) {
    for (const x0 of [0, 120]) {
      const u = X(x0) + (x0 ? 3 : -4),
        v = Y(MID);
      if (u < -20 || u > W + 20) continue;
      b.fillStyle = '#1E4FB0';
      b.fillRect(u - 1, v + 2, 3, 10);
      b.fillStyle = '#F2D21B';
      b.fillRect(u, v - 34, 2, 36);
      b.fillRect(u - 1, Y(MID - POST) - 30, 4, 2);
      b.fillRect(u - 1, Y(MID + POST) - 30, 4, 2);
      b.fillRect(u, Y(MID - POST) - 30, 2, Y(MID + POST) - Y(MID - POST));
    }
  }
  function worldKick(b, S, t, X, Y) {
    const K = S.kk,
      sx = X(K.x),
      sy = Y(MID);
    b.fillStyle = 'rgba(255,255,255,.10)';
    b.beginPath();
    b.moveTo(sx, sy);
    b.lineTo(X(0), Y(MID - POST));
    b.lineTo(X(0), Y(MID + POST));
    b.fill();
    if (K.st === 'aim' || K.st === 'pow') {
      const off = K.st === 'aim' ? Q.kOff(S) : K.off,
        ex = X(0);
      b.fillStyle = 'rgba(255,255,255,.45)';
      b.beginPath();
      b.moveTo(sx - 4, sy);
      b.lineTo(ex, Y(MID + off - 1.2));
      b.lineTo(ex, Y(MID + off + 1.2));
      b.fill();
      b.fillStyle = '#fff';
      b.fillRect(ex - 3, Y(MID + off) - 1, 6, 3);
    }
    drawP(b, 'cr', 'o', 2, false, sx - 2, sy + 2);
    drawP(b, K.st === 'fly' ? 'ra' : 'st', 'o', 4, false, sx + 9 + (K.st === 'fly' ? -6 : 0), sy + 1);
    if (K.st !== 'fly') {
      b.fillStyle = '#7A3E14';
      b.fillRect(sx - 3, sy - 8, 4, 3);
    } else {
      const e = Math.min(1, (S.t - K.t2) / 1.4),
        reach = K.short ? 0.72 : 1.05,
        x = K.x - K.x * reach * e,
        y = MID + K.fin * e,
        zz = Math.sin(Math.min(1, e / reach) * Math.PI * (K.short ? 1 : 0.62)) * (30 + K.dist * 0.6),
        u = X(x),
        v = Y(y);
      b.fillStyle = 'rgba(0,0,0,.3)';
      b.fillRect(u - 2, v - 1, 4, 2);
      b.fillStyle = '#7A3E14';
      b.fillRect(u - 2, Math.round(v - 6 - zz), 5, 3);
    }
  }
  const qn = ['1st', '2nd', '3rd', '4th'],
    mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const togo = S => (S.fd <= 10 ? 'Goal' : Math.max(1, Math.round(S.los - S.fd)));
  function box(d, s, x, y, sz, col) {
    d.font = `${sz}px PS2P`;
    const mw = ((d.canvas && d.canvas.width) || 400) * 0.9 - sz * 1.6;
    let L = [s];
    if (d.measureText(s).width > mw) {
      L = [];
      let cur = '';
      for (const wd of String(s).split(' ')) {
        const t = cur ? cur + ' ' + wd : wd;
        if (cur && d.measureText(t).width > mw) {
          L.push(cur);
          cur = wd;
        } else cur = t;
      }
      L.push(cur);
    }
    const tw = Math.max(...L.map(t => d.measureText(t).width)),
      lh = Math.round(sz * 1.5),
      w = Math.round(tw + sz * 1.6),
      h = Math.round(sz * 0.7 + lh * L.length);
    x = Math.round(x - w / 2);
    y = Math.round(
      y - h / 2 - (L.length > 1 && y > ((d.canvas && d.canvas.height) || 240) * 0.7 ? (lh * (L.length - 1)) / 2 : 0),
    );
    d.fillStyle = '#000';
    d.fillRect(x, y, w, h);
    L.forEach((t, k) =>
      T(d, t, x + w / 2, y + Math.round(sz * 0.35) + lh * k + lh / 2 + 1, sz, col || '#fff', 'center'),
    );
  }
  function band(d, W, s, sub, col) {
    const h = sub ? 40 : 30,
      y = Math.round(BH * 0.46 - h / 2);
    d.fillStyle = 'rgba(8,12,6,.78)';
    d.fillRect(0, y, W, h);
    T(d, s, W / 2, y + (sub ? 14 : h / 2 + 1), s.length > 18 ? 11 : 14, col || '#fff', 'center', '#000');
    if (sub) T(d, sub, W / 2, y + 31, 7, '#DDE8D0', 'center');
  }
  function blueBtn(d, B, s) {
    d.fillStyle = '#fff';
    d.fillRect(B.x - B.w / 2 - 2, B.y - B.h / 2 - 2, B.w + 4, B.h + 4);
    d.fillStyle = '#2A62E8';
    d.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
    d.fillStyle = '#1846B8';
    d.fillRect(B.x - B.w / 2, B.y + B.h / 2 - 3, B.w, 3);
    T(d, s, B.x, B.y, 7, '#fff', 'center');
  }
  function dialog(d, W, q, b0, b1) {
    d.fillStyle = 'rgba(255,255,255,.45)';
    d.fillRect(0, 15, W, BH - 15);
    d.font = '7px PS2P';
    const bw = Math.round(d.measureText(q).width + 20);
    d.fillStyle = '#fff';
    d.fillRect(W / 2 - bw / 2 - 2, BH * 0.42 - 14, bw + 4, 28);
    d.fillStyle = '#2A62E8';
    d.fillRect(W / 2 - bw / 2, BH * 0.42 - 12, bw, 24);
    T(d, q, W / 2, BH * 0.42, 7, '#fff', 'center');
    if (b0) blueBtn(d, BTN(W, 0), b0);
    if (b1) blueBtn(d, BTN(W, 1), b1);
  }
  function hud(d, S, W) {
    d.fillStyle = '#000';
    d.fillRect(0, 0, W, 15);
    if (S.live) {
      const [a, b] = hostPts(S),
        hn = S.persp ? S.M.op.name : S.M.my.name,
        gn = S.persp ? S.M.my.name : S.M.op.name;
      T(d, `${abbr(hn)} ${a}  ${abbr(gn)} ${b}`, 30, 8, 8, '#fff');
    } else T(d, `${abbr(S.M.my.name)} ${myPts(S)}  ${abbr(S.M.op.name)} ${opPts(S)}`, 30, 8, 8, '#fff');
    if (S.live && S.net && !S.final && (S.net.gone || (S.net.ot && performance.now() - S.net.ot > 8000)))
      box(d, `${String(nameOf(other(me))).toUpperCase()} LOST CONNECTION`, W / 2, 26, 7, '#FF8A8A');
    const q = qtr(S);
    T(d, `${q > 4 ? 'OT' : qn[q - 1] + ' Qtr'} ${mmss(S.clk)}`, W * 0.5 - 8, 8, 8, '#fff', 'center');
    const px = PAUSE_X(W);
    if (!S.live && !S.tv) {
      d.fillStyle = '#fff';
      d.fillRect(px - 4, 3, 3, 10);
      d.fillRect(px + 2, 3, 3, 10);
    }
    if (playLines(S))
      T(
        d,
        `${vRole(S) === 'd' ? 'D · ' : ''}${qn[Math.min(3, S.down - 1)]} & ${togo(S)}`,
        W - 10,
        8,
        8,
        '#fff',
        'right',
      );
    if (S.ph === 'cpu' || S.ph === 'toss' || (S.cpuRes && S.res)) return;
    const nm =
      vRole(S) === 'd' && S.uD && !S.kr
        ? `${S.uD.nm} [${S.uD.r}] · YOU`
        : S.kk
          ? `${S.ros.K.n} [K]`
          : S.car
            ? `${S.car.nm} [${S.car.r}]`
            : S.kr
              ? `${S.ros.RB.n} [KR]`
              : `${S.ros.QB.n} [QB]`;
    d.fillStyle = '#F2D21B';
    d.beginPath();
    d.arc(12, BH - 9, 4.5, 0, 7);
    d.fill();
    d.fillStyle = '#111';
    d.fillRect(10, BH - 11, 1, 1);
    d.fillRect(13, BH - 11, 1, 1);
    d.fillRect(10, BH - 8, 4, 1);
    T(d, nm, 21, BH - 8, 7, '#111', 'left');
  }
  function kickHud(d, S, W) {
    const K = S.kk;
    if (!K || S.res || S.ph !== 'kick' || K.done) return;
    const bw = 110,
      bx = Math.round(W / 2 - bw / 2),
      by = 20,
      [g0, g1] = Q.kZone(S);
    d.fillStyle = '#000';
    d.fillRect(bx - 2, by - 2, bw + 4, 14);
    d.fillStyle = '#E02424';
    d.fillRect(bx, by, Math.round(bw * g0), 10);
    d.fillStyle = '#2BD12B';
    d.fillRect(bx + Math.round(bw * g0), by, Math.round(bw * (g1 - g0)), 10);
    d.fillStyle = '#000';
    d.fillRect(bx + Math.round(bw * g1), by, bw - Math.round(bw * g1), 10);
    if (K.st !== 'aim') {
      const p = K.st === 'pow' ? Q.kPow(S) : K.p;
      d.fillStyle = '#fff';
      d.fillRect(bx + Math.round(bw * p) - 1, by - 3, 3, 16);
    }
    const kr0 = K.kind === 'ko' ? 'd' : 'o',
      vr0 = vRole(S);
    if (vr0 !== 'tv' && vr0 !== kr0) box(d, 'Their kick', W * 0.48, BH - 30, 7);
    else if (K.st === 'aim') box(d, 'Tap to set direction', W * 0.48, BH - 30, 7);
    else if (K.st === 'pow') box(d, 'Tap to set power', W * 0.48, BH - 30, 7);
    box(
      d,
      K.kind === 'xp'
        ? 'EXTRA POINT'
        : K.kind === 'punt'
          ? K.res
            ? `PUNT ${K.res} YARDS`
            : 'PUNT'
          : K.kind === 'ko'
            ? K.res
              ? `KICKOFF ${K.res} YARDS`
              : 'KICKOFF'
            : `FIELD GOAL ${K.dist} YDS`,
      W * 0.48,
      BH * 0.3,
      7,
      '#FFE14A',
    );
  }
  Q.draw = function (c, S, t) {
    const G = geo(S),
      V = this.view(S);
    if (S.dpos) {
      CUR.o = S.M.op.pal;
      CUR.d = S.M.my.pal;
    } else {
      CUR.o = S.M.my.pal;
      CUR.d = S.M.op.pal;
    }
    const VR = vRole(S);
    if (!WB) WB = document.createElement('canvas');
    if (WB.width !== V.VW || WB.height !== V.VH) {
      WB.width = V.VW;
      WB.height = V.VH;
    }
    if (!FBUF) FBUF = document.createElement('canvas');
    if (FBUF.width !== V.W || FBUF.height !== BH) {
      FBUF.width = V.W;
      FBUF.height = BH;
    }
    const b = WB.getContext('2d');
    b.imageSmoothingEnabled = false;
    b.setTransform(1, 0, 0, 1, 0, 0);
    world(b, S, t, V);
    const d = FBUF.getContext('2d');
    d.imageSmoothingEnabled = false;
    d.setTransform(1, 0, 0, 1, 0, 0);
    d.drawImage(WB, 0, 0, V.VW, V.VH, 0, 0, V.VW * V.z, V.VH * V.z);
    wxDraw(d, S, V.W, t);
    hud(d, S, V.W);
    const W = V.W;
    kickHud(d, S, W);
    const OPN = String(S.M.op.name).toUpperCase();
    if (S.ph === 'intro') {
      d.fillStyle = '#2B63D9';
      d.fillRect(0, 0, W, BH);
      d.fillStyle = '#1E4FB8';
      d.fillRect(0, BH - 40, W, 40);
      const st = (x, y, c) => {
        d.fillStyle = c;
        d.fillRect(x - 1, y - 4, 3, 9);
        d.fillRect(x - 4, y - 1, 9, 3);
        d.fillRect(x - 3, y - 3, 7, 7);
      };
      st(W / 2 - 92, 20, '#E03A3A');
      st(W / 2 - 80, 20, '#fff');
      st(W / 2 - 68, 20, '#1A2A55');
      st(W / 2 + 68, 20, '#1A2A55');
      st(W / 2 + 80, 20, '#fff');
      st(W / 2 + 92, 20, '#E03A3A');
      T(d, 'NEXT GAME', W / 2, 21, 11, '#fff', 'center', '#123A9A');
      const big = (tm, x, flip) => {
        const o = spr('st', tm, 1, flip);
        d.fillStyle = 'rgba(10,30,90,.45)';
        d.fillRect(x - 28, 124, 56, 6);
        d.drawImage(o, x - 22, 40, 45, o.height * 5);
      };
      big('o', W * 0.27, true);
      big('d', W * 0.73, false);
      const stars = (x, y, n, col) => {
        for (let k = 0; k < 5; k++) {
          const sx = x + k * 9;
          d.fillStyle = k < n ? col : 'rgba(255,255,255,.25)';
          d.fillRect(sx + 2, y - 3, 3, 7);
          d.fillRect(sx, y - 1, 7, 3);
          d.fillRect(sx + 1, y, 5, 3);
        }
      };
      const ln = (x, a, rec, off, def) => {
        T(d, String(a).toUpperCase().slice(0, 14), x, 140, 10, '#fff', 'center', '#123A9A');
        T(d, rec || '', x, 153, 7, '#fff', 'center');
        T(d, 'OFFENSE', x - 6, 168, 6, '#fff', 'right');
        stars(x + 2, 168, off, '#7FB2FF');
        T(d, 'DEFENSE', x - 6, 181, 6, '#fff', 'right');
        stars(x + 2, 181, def, '#FF6B6B');
      };
      const opT = S.M.op,
        R0 = S.ros,
        myOff = Math.round((R0.QB.s + R0.RB.s + R0.WR1.s + R0.WR2.s + R0.TE.s) / 5);
      ln(W * 0.27, S.M.my.name, S.cfg.myRec, myOff, R0.DEF.s);
      ln(W * 0.73, opT.name, S.cfg.opRec, opT.off || 3, opT.def || 3);
      if (S.M.label) T(d, S.M.label.toUpperCase(), W / 2, 90, 8, '#fff', 'center', '#123A9A');
      const B = BTN(W, 1);
      blueBtn(d, B, 'PLAY  >');
      blueBtn(d, UB(W), 'UNIFORMS');
    }
    if (S.ph === 'toss' && S.toss) {
      const T0 = S.toss;
      if (T0.st === 'call')
        dialog(d, W, S.M.label ? `${S.M.label}: call the coin toss` : 'Coin toss: call it', 'HEADS', 'TAILS');
      else if (T0.st === 'flip') {
        band(d, W, 'COIN TOSS', `You called ${T0.call === 'H' ? 'heads' : 'tails'}...`);
      } else if (T0.st === 'won')
        dialog(d, W, `It's ${T0.res === 'H' ? 'heads' : 'tails'}! You won the toss`, 'RECEIVE', 'KICK');
      else band(d, W, `IT'S ${T0.res === 'H' ? 'HEADS' : 'TAILS'}`, `${S.M.op.name} won the toss and will receive`);
    }
    if (S.ph === 'krpre')
      band(
        d,
        W,
        S.live ? (VR === 'o' ? 'YOU RECEIVE' : 'YOU KICK OFF') : 'GET READY!',
        `${qtr(S) > 4 ? 'OVERTIME' : qn[qtr(S) - 1] + ' QUARTER'} · KICKOFF${(S.M.mode === 'h2h' || S.live) && S.M.last ? ' · ' + S.M.last : ''}`,
      );
    if (S.kr && S.knee && S.car && !S.car.go && S.t - S.knee < 1.3)
      box(d, 'Tap to take a knee', W * 0.46, BH - 30, 7, '#FFE14A');
    if (S.ph === 'cpu' && S.cpu) {
      const i = Math.min(S.cpu.msgs.length - 1, Math.floor((S.t - S.cpu.t0) / 1.5));
      box(d, S.cpu.msgs[i], W * 0.46, BH * 0.42, 7);
    }
    if (S.ph === 'pre' && VR === 'd') {
      if (S.t - S.gr < 1.4)
        band(
          d,
          W,
          'DEFENSE',
          S.kickNote || `${S.live ? S.M.my.name : S.M.op.name} ${S.live ? 'has' : 'have'} the ball`,
        );
      else {
        box(d, `${qn[Math.min(3, S.down - 1)]} & ${togo(S)}`, W * 0.46, BH * 0.76, 7);
        box(
          d,
          S.plays < 3
            ? S.tv
              ? 'SWITCH on the phone picks your defender'
              : 'Call MAN, ZONE or BLITZ up top. Tap a defender to control him'
            : 'Defense',
          W / 2,
          BH - 30,
          8,
          '#FFE14A',
        );
      }
    } else if (S.ph === 'pre') {
      if (S.t - S.gr < 1.4) band(d, W, 'GET READY!', S.M.mode === 'h2h' && S.M.last && S.plays === 0 ? S.M.last : '');
      else if (S.dlg)
        dialog(
          d,
          W,
          S.dlg === 'fg' ? 'Kick a field goal or play 4th down?' : 'Play 4th down or punt?',
          '4TH DOWN',
          S.dlg === 'fg' ? 'FIELD GOAL' : 'PUNT',
        );
      else {
        box(d, `${qn[Math.min(3, S.down - 1)]} & ${togo(S)}`, W * 0.46, BH * 0.76, 7);
        if (S.plays < 2)
          box(
            d,
            S.tv
              ? 'Drag back on the phone to throw, or tap RUN'
              : S.pk
                ? 'Pick a play up top. Tap to snap, then tap a receiver button to throw'
                : 'Tap to snap, then tap a receiver button to throw',
            W / 2,
            BH - 30,
            8,
            '#FFE14A',
          );
      }
    }
    if (VR === 'd' && S.ph === 'live' && !S.kr && S.plays < 4)
      box(
        d,
        S.tv
          ? 'Joystick to move. Touch the runner to tackle. JUMP for passes'
          : 'Drag to move. Touch the runner to tackle. Tap to jump',
        W / 2,
        BH - 30,
        8,
        '#FFE14A',
      );
    if (VR === 'o' && S.car && S.ph === 'live' && S.plays < 4 && !(S.knee && !S.car.go))
      box(d, 'Swipe up/down to dodge, back to slow, forward to dive', W / 2, BH - 30, 8, '#FFE14A');
    if (S.res && !S.rp && S.t - S.res.t < (S.res.fin ? 3.1 : 1.85)) {
      const th = x =>
        S.live && VR === 'd' && !S.res.fin && x ? String(x).replace(/YOUR/g, 'THEIR').replace(/Your/g, 'Their') : x;
      band(d, W, th(S.res.txt), th(S.res.sub), S.res.ok ? '#FFE14A' : '#fff');
    }
    if (S.pop) {
      const x = 8,
        y = BH - 46,
        hd = S.pop.head || 'NEW RECORD!';
      d.font = '6px PS2P';
      const tw = Math.max(122, Math.round(d.measureText(S.pop.txt).width + 16));
      d.fillStyle = '#fff';
      d.fillRect(x, y, tw, 30);
      d.fillStyle = '#4E8A2C';
      d.fillRect(x + 2, y + 2, tw - 4, 26);
      d.fillStyle = '#fff';
      d.fillRect(x + tw / 2 - 40, y - 8, 80, 10);
      d.fillStyle = '#4E8A2C';
      d.fillRect(x + tw / 2 - 38, y - 6, 76, 8);
      T(d, hd, x + tw / 2, y - 1, 6, '#fff', 'center', '#000');
      T(d, S.pop.txt, x + tw / 2, y + 16, 6, '#fff', 'center');
    }
    xtraDraw(d, S, W, t);
    try {
      qbIcoDraw(d, S, W, t);
      qbFlash(d, S, W);
      qbSwDraw(d, S, W);
    } catch (e) {
      report(e);
    }
    if (S.paused) {
      d.fillStyle = 'rgba(0,0,0,.55)';
      d.fillRect(0, 15, W, BH - 15);
      band(d, W, 'PAUSED', S.tv ? 'Press START on a phone to keep playing' : 'Tap anywhere to keep playing');
    }
    c.save();
    c.imageSmoothingEnabled = false;
    if (G.rot) {
      c.translate(100, 0);
      c.rotate(Math.PI / 2);
    } else c.scale(G.k, G.k);
    c.drawImage(FBUF, 0, 0, G.W, 100);
    c.restore();
    c.imageSmoothingEnabled = true;
    const h = document.getElementById('archud');
    if (h) h.style.display = 'none';
  };
  /*
   * LIVE head to head: both phones at once. One phone (host) runs the game; the other sends its
   * touches and draws what the host sends (Firestore live/<game>_<player>, like Diner Together). One
   * of you has the ball, the other controls a defender; you swap every possession. The game is always
   * drawn sideways.
   */
  const UNI = LSJ('gn-qb-uni', () => ({ p: 0 }));
  const UB = W => ({ x: Math.round(W / 2), y: 112, w: 70, h: 16 });
  const isG = S => !!(S && S.live && S.net && S.net.role === 'guest');
  const vRole = S =>
    S.tv
      ? S.live
        ? 'tv'
        : S.dpos
          ? 'd'
          : 'o'
      : !S.live
        ? S.dpos
          ? 'd'
          : 'o'
        : !!(S.net && S.net.role === 'guest') === (S.persp === 1)
          ? 'o'
          : 'd';
  const hostPts = S => (S.persp ? [opPts(S), myPts(S)] : [myPts(S), opPts(S)]);
  Q.uniCycle = function (S) {
    const m = S.M.my;
    let p = m.pal;
    do {
      p = (p + 1) % PAL.length;
    } while (p === S.M.op.pal);
    m.pal = p;
    CUR.o = p;
    try {
      gnFx('tok');
    } catch (e) {
      report(e);
    }
    try {
      if (S.M.mode === 'season') {
        const SV = SVS.get();
        if (SV) {
          SV.team.pal = p;
          const T0 = SV.lg.find(x => x.id === 0);
          if (T0) T0.pal = p;
          SVS.set(SV);
        }
      } else UNI.set({ p });
    } catch (e) {
      report(e);
    }
  };
  {
    const i0 = Q.init;
    Q.init = function (S) {
      i0.call(this, S);
      if (S.cfg.mode === 'live') this.liveInit(S);
    };
  }
  Q.liveInit = function (S) {
    const cfg = S.cfg,
      o = other(me),
      host = cfg.role !== 'guest',
      hn = host ? me : o,
      gn = host ? o : me;
    S.live = 1;
    S.persp = 0;
    const mp = cfg.myPal || 0,
      alt = mp === 1 ? 6 : 1;
    S.M.my = { name: nameOf(hn), pal: host ? mp : alt };
    S.M.op = { name: nameOf(gn), pal: host ? alt : mp, off: 3, def: 3 };
    S.M.playoff = true;
    S.M.mode = 'live';
    S.ros = DEFROS();
    S.ros.QB.n = nameOf(hn);
    S.ros2 = DEFROS();
    S.ros2.QB.n = nameOf(gn);
    S.ph = 'lobby';
    S.toss = null;
    qbNet(S, host ? 'host' : 'guest');
  };
  Q.swapP = function (S) {
    const a = myPts(S),
      b = opPts(S);
    S.persp ^= 1;
    const m = S.M.my;
    S.M.my = S.M.op;
    S.M.op = m;
    S.M.base = [0, 0];
    S.score = b;
    S.M.sc = [0, a];
    const r = S.ros;
    S.ros = S.ros2;
    S.ros2 = r;
    S.uPick = null;
    S.uD = null;
    S.tdns = {};
  };
  Q.liveKick = function (S) {
    const rec = S.rnd() < 0.5 ? 0 : 1,
      nm = rec ? S.M.op.name : S.M.my.name;
    if (rec) this.swapP(S);
    S.M.pi = 0;
    S.M.last = `${nm} won the toss`;
    S.M.next = { kick: 1 };
    this.startMine(S, { kick: 1 });
  };
  {
    const sp0 = Q.startPoss;
    Q.startPoss = function (S) {
      if (!S.live) return sp0.call(this, S);
      if (this.gameDone(S)) return this.finish(S);
      this.startMine(S, S.M.next || { kick: 1 });
    };
  }
  {
    const pe0 = Q.possEnd;
    Q.possEnd = function (S) {
      if (!S.live) return pe0.call(this, S);
      const L = S.lastEnd || { kind: 'punt', x: S.los };
      let nx;
      if (L.kind === 'td' || L.kind === 'fg' || L.kind === 'xp') nx = { kick: 1 };
      else if (L.kind === 'punt') {
        const land = S.los - (S.puntD || 40);
        S.puntD = 0;
        nx = { los: land <= 10 ? 90 : clamp(Math.round(120 - land), 20, 95) };
      } else if (L.kind === 'int' || L.kind === 'fum') nx = { los: clamp(Math.round(120 - (L.x || S.los)), 12, 105) };
      else if (L.kind === 'clock') nx = { los: 85 };
      else nx = { los: clamp(Math.round(120 - S.los), 12, 105) };
      this.swapP(S);
      S.M.last = null;
      S.M.pi++;
      S.M.next = nx;
      this.startPoss(S);
    };
  }
  {
    const fi0 = Q.finish;
    Q.finish = function (S) {
      if (!S.live) return fi0.call(this, S);
      if (myPts(S) === opPts(S)) {
        if (S.rnd() < 0.5) S.score += 3;
        else S.M.sc[1] += 3;
      }
      const [a, b] = hostPts(S),
        hn = S.persp ? S.M.op.name : S.M.my.name,
        gn = S.persp ? S.M.my.name : S.M.op.name;
      S.liveRes = { h: a, g: b };
      S.final = 1;
      S.res = {
        t: S.t,
        txt: `${String(a > b ? hn : gn)} wins!`,
        sub: `${abbr(hn)} ${a} - ${b} ${abbr(gn)}`,
        ok: 1,
        fin: 1,
      };
      S.ph = 'res';
    };
  }
  {
    const a0 = Q.achieve,
      r0 = Q.record;
    Q.achieve = function (S, id) {
      if (!S.live) return a0.call(this, S, id);
    };
    Q.record = function (S, k, v, txt) {
      if (!S.live) return r0.call(this, S, k, v, txt);
    };
  }
  {
    const st0 = Q.step;
    Q.step = function (S, dt) {
      if (!S.live) return st0.call(this, S, dt);
      const N = S.net;
      if (!N) {
        st0.call(this, S, dt);
        return;
      }
      if (N.role === 'guest') {
        gStep(S, dt);
        qbSend(S);
        return;
      }
      const n = performance.now();
      if (S.ph === 'lobby') {
        if (N.ot && n - N.ot < 4000 && !N.gone) {
          S.ph = 'count';
          N.goAt = n + 3000;
        }
        qbSend(S);
        return;
      }
      if (S.ph === 'count') {
        if (n >= N.goAt) {
          N.goAt = 0;
          this.liveKick(S);
        }
        qbSend(S);
        return;
      }
      st0.call(this, S, dt);
      qbSend(S, !!S.over);
    };
  }
  /* the other phone: send touches, draw what the host sends */
  Q.gEv = function (S, k, p, extra) {
    const w = this.toWorld(S, p),
      V = this.view(S),
      N = S.net;
    const e = Object.assign(
      { n: ++N.seq, k, X: +w.X.toFixed(2), Y: +w.Y.toFixed(2), fx: +(w.bx / V.W).toFixed(4), by: +w.by.toFixed(1) },
      extra || {},
    );
    const L = N.out[N.out.length - 1];
    if (k === 'm' && L && L.k === 'm' && !N.sentM) N.out[N.out.length - 1] = e;
    else N.out.push(e);
    N.sentM = 0;
    if (N.out.length > 40) N.out.splice(0, N.out.length - 40);
    N.dirty = 1;
    qbSend(S);
    return w;
  };
  Q.gDown = function (S, p) {
    if (S.ph === 'lobby' || S.ph === 'count') return;
    const r = vRole(S),
      N = S.net,
      x = {};
    if (((r === 'o' && S.kk && S.kk.kind !== 'ko') || (r === 'd' && S.kk && S.kk.kind === 'ko')) && S.ph === 'kick') {
      if (N.kst === S.kk.st + S.kk.t0) return;
      N.kst = S.kk.st + S.kk.t0;
      if (S.kk.st === 'aim') x.ko = +this.kOff(S).toFixed(3);
      else if (S.kk.st === 'pow') x.kp = +this.kPow(S).toFixed(3);
    }
    const w = this.gEv(S, 'd', p, x);
    N.tdn = { t: S.t, bx: w.bx, by: w.by };
    if (r === 'o') N.aimL = { a: w, b: w };
    else N.fing = { X: w.X, Y: w.Y };
  };
  Q.gMove = function (S, p) {
    const N = S.net;
    if (!N.tdn) return;
    const w = this.gEv(S, 'm', p);
    if (N.aimL) N.aimL.b = w;
    if (N.fing) N.fing = { X: w.X, Y: w.Y };
  };
  Q.gUp = function (S, p) {
    const N = S.net;
    if (!N.tdn) return;
    this.gEv(S, 'u', p);
    N.tdn = null;
    N.aimL = null;
    N.fing = null;
  };
  function gStep(S, dt) {
    const N = S.net,
      k = Math.min(1, dt * 14),
      ex = performance.now() - (N.zat || 0) < 300 ? dt : 0;
    [].concat(S.O || [], S.D || [], S.qb ? [S.qb] : []).forEach(p => {
      if (p._tx == null) return;
      p._tx += (p._vx || 0) * ex;
      p._ty += (p._vy || 0) * ex;
      p.x += (p._tx - p.x) * k;
      p.y += (p._ty - p.y) * k;
    });
    if (S.ball && S.ph === 'live') S.ball.t = Math.min(S.ball.dur, S.ball.t + dt);
    if (S.camT) {
      S.cam.x += (S.camT.x - S.cam.x) * k;
      S.cam.y += (S.camT.y - S.cam.y) * k;
      S.cam.z += (S.camT.z - S.cam.z) * k;
    }
  }
  const SNK = [
    'wx',
    'pk',
    'gs',
    'cov',
    'rp',
    'readT',
    't',
    'ph',
    'los',
    'fd',
    'down',
    'clk',
    'plays',
    'res',
    'pop',
    'dlg',
    'knee',
    'kr',
    'hoff',
    'snap',
    'run',
    'thrown',
    'final',
    'over',
    'persp',
    'score',
    'M',
    'cam',
    'O',
    'D',
    'qb',
    'ball',
    'car',
    'uD',
    'RB',
    'E',
    'aim',
    'kk',
    'lastF',
    'gr',
    'ufing',
    'ujump',
    'ros',
    'tds',
    'afterKR',
    'xpNext',
    'yds',
    'liveRes',
  ];
  function qbSnap(S) {
    const Z = {};
    S.O.forEach((q, i) => (q.__i = 'O' + i));
    S.D.forEach((q, i) => (q.__i = 'D' + i));
    if (S.qb) S.qb.__i = 'Q';
    SNK.forEach(k => (Z[k] = S[k]));
    Z.go = S.net.goAt ? Math.max(0, S.net.goAt - performance.now()) : 0;
    return JSON.stringify(Z, function (k, v) {
      if (v && typeof v === 'object' && v.__i && !(this === S.O || this === S.D || (this === Z && k === 'qb')))
        return { $r: v.__i };
      if (typeof v === 'number') return Math.round(v * 100) / 100;
      return v;
    });
  }
  function qbApply(S, z) {
    const N = S.net,
      old = {};
    [].concat(S.O || [], S.D || [], S.qb ? [S.qb] : []).forEach(q => {
      if (q.__i) old[q.__i] = q;
    });
    const mp = {};
    (z.O || []).forEach(q => (mp[q.__i] = q));
    (z.D || []).forEach(q => (mp[q.__i] = q));
    if (z.qb && z.qb.__i) mp[z.qb.__i] = z.qb;
    const fix = v => {
      if (Array.isArray(v)) {
        for (let i = 0; i < v.length; i++) v[i] = fix(v[i]);
        return v;
      }
      if (v && typeof v === 'object') {
        if (v.$r) return mp[v.$r] || null;
        for (const k in v) v[k] = fix(v[k]);
        return v;
      }
      return v;
    };
    const keep = S.cam || { x: 40, y: 0, z: 1 };
    fix(z);
    const sdt = Math.max(0.05, z.t - (N.zt || z.t - 0.12));
    N.zt = z.t;
    N.zat = performance.now();
    Object.keys(mp).forEach(id => {
      const q = mp[id],
        o = old[id];
      q._tx = q.x;
      q._ty = q.y;
      q._vx = 0;
      q._vy = 0;
      if (o && o._tx != null && Math.hypot(o.x - q.x, o.y - q.y) < 6) {
        q._vx = clamp((q.x - o._tx) / sdt, -12, 12);
        q._vy = clamp((q.y - o._ty) / sdt, -12, 12);
        q.x = o.x;
        q.y = o.y;
      }
    });
    if (S.ball && z.ball && S.ball.x0 === z.ball.x0 && S.ball.tx === z.ball.tx) z.ball.t = Math.max(z.ball.t, S.ball.t);
    N.go = z.go;
    S.camT = z.cam;
    delete z.cam;
    delete z.go;
    const ov = z.over;
    delete z.over;
    Object.assign(S, z);
    S.cam = keep;
    if (Math.abs(S.cam.x - S.camT.x) > 30) S.cam = Object.assign({}, S.camT);
    if (ov && S.final)
      setTimeout(() => {
        if (ARS && ARS.S === S) S.over = true;
      }, 600);
  }
  /* link */
  function qbNet(S, role) {
    S.net = { role, seq: 0, out: [], seen: 0, last: 0, ot: 0, goAt: 0, pal: S.cfg.myPal || 0 };
    const db = store.db,
      gid = ARS && ARS.gid;
    if (!db || !gid) return;
    try {
      S.net.my = db.doc('live/' + gid + '_' + me);
      S.net.unsub = db.doc('live/' + gid + '_' + other(me)).onSnapshot(
        s => {
          const d = s.exists ? s.data() : null;
          if (ARS && ARS.S === S && S.net) qbIn(S, d);
        },
        () => {},
      );
    } catch (e) {
      report(e);
    }
    qbSend(S, true);
  }
  function qbSend(S, force) {
    const N = S.net;
    if (!N || !N.my) return;
    const n = performance.now(),
      host = N.role === 'host';
    if (!force) {
      if (host) {
        if (n - N.last < 110) return;
      } else if (!(N.dirty && n - N.last >= 70) && n - N.last < 1000) {
        if (N.dirty && !N.tm)
          N.tm = setTimeout(() => {
            N.tm = 0;
            qbSend(S);
          }, 75);
        return;
      }
    }
    N.last = n;
    N.dirty = 0;
    if (!host) N.sentM = 1;
    try {
      N.my
        .set(
          host
            ? { qb: 1, host: 1, at: Date.now(), pal: N.pal, s: qbSnap(S) }
            : { qb: 1, host: 0, at: Date.now(), pal: N.pal, acts: JSON.stringify(N.out) },
        )
        .catch(() => {});
    } catch (e) {
      report(e);
    }
  }
  function qbIn(S, d) {
    const N = S.net;
    if (!d || !d.qb) return;
    const fresh = !d.bye && Math.abs(Date.now() - d.at) < 8000;
    if (N.role === 'host') {
      if (d.host) {
        if (fresh && S.ph === 'lobby' && me === 'p2') {
          N.role = 'guest';
          if (ARS && ARS.qbm) ARS.qbm.role = 'guest';
          const o = other(me);
          S.M.my = { name: nameOf(o), pal: d.pal || 0 };
          S.M.op = { name: nameOf(me), pal: N.pal, off: 3, def: 3 };
          N.last = 0;
          qbSend(S, true);
          try {
            qbApply(S, JSON.parse(d.s));
          } catch (e) {
            report(e);
          }
        }
        return;
      }
      if (d.bye) {
        N.gone = 1;
        return;
      }
      if (!fresh) return;
      N.ot = performance.now();
      N.gone = 0;
      if (S.ph === 'lobby' && d.pal != null) {
        let gp = d.pal;
        const hp = S.M.my.pal;
        if (gp === hp) gp = (hp + 1) % PAL.length;
        S.M.op.pal = gp;
      }
      let acts = [];
      try {
        acts = JSON.parse(d.acts || '[]');
      } catch (e) {
        report(e);
      }
      if (S.ph === 'lobby' || S.ph === 'count') {
        acts.forEach(a => {
          if (a.n > N.seen) N.seen = a.n;
        });
        return;
      }
      const role = S.persp === 1 ? 'o' : 'd',
        V = Q.view(S);
      acts.forEach(a => {
        if (a.n <= N.seen) return;
        N.seen = a.n;
        const w = { X: a.X, Y: a.Y, bx: a.fx * V.W, by: a.by };
        if (S.over) return;
        if (a.k === 'd') Q.dW(S, w, role, a);
        else if (a.k === 'm') Q.mW(S, w, role);
        else Q.uW(S, w, role);
      });
      return;
    }
    if (!d.host) return;
    if (d.bye) {
      N.gone = 1;
      return;
    }
    if (!fresh || !d.s) return;
    N.ot = performance.now();
    N.gone = 0;
    let z;
    try {
      z = JSON.parse(d.s);
    } catch (_) {
      return;
    }
    qbApply(S, z);
  }
  function qbStop(S) {
    const N = S && S.net;
    if (!N) return;
    try {
      N.unsub && N.unsub();
    } catch (e) {
      report(e);
    }
    try {
      N.my && N.my.set({ qb: 1, host: N.role === 'host' ? 1 : 0, at: 0, bye: 1 }).catch(() => {});
    } catch (e) {
      report(e);
    }
    S.net = null;
  }
  async function liveDone(g, m, S) {
    const role = S.net ? S.net.role : m.role,
      r = S.liveRes;
    qbStop(S);
    if (!r) return;
    const o = other(me),
      hostWho = role === 'host' ? me : o,
      guestWho = role === 'host' ? o : me;
    const win = r.h > r.g ? hostWho : guestWho,
      mine = win === me;
    try {
      gnSfx(mine ? 'win' : 'lose');
    } catch (e) {
      report(e);
    }
    if (role !== 'host') return;
    try {
      const gg = games.find(x => x.id === g.id) || g,
        L = JSON.parse(JSON.stringify(gg.qbl || { w: {} }));
      L.w = L.w || {};
      L.w[win] = (L.w[win] || 0) + 1;
      L.last = { [hostWho]: r.h, [guestWho]: r.g, at: Date.now() };
      await store.update(g.id, { qbl: L });
    } catch (e) {
      console.error(e);
    }
  }
  /* lobby screen (sideways, like NEXT GAME) */
  {
    const dr0 = Q.draw;
    Q.draw = function (c, S, t) {
      if (S.live && (S.ph === 'lobby' || S.ph === 'count')) return lobbyDraw(c, S, t);
      if (isG(S)) {
        const N = S.net,
          sa = S.aim,
          sf = S.ufing,
          r = vRole(S);
        if (r === 'o' && N.aimL && S.ph === 'live' && !S.hoff && !S.car && !S.ball && !S.kr) S.aim = N.aimL;
        if (r === 'd' && N.fing) S.ufing = N.fing;
        dr0.call(this, c, S, t);
        S.aim = sa;
        S.ufing = sf;
        return;
      }
      dr0.call(this, c, S, t);
    };
  }
  function lobbyDraw(c, S, t) {
    const G = geo(S),
      V = Q.view(S),
      W = V.W;
    if (!FBUF) FBUF = document.createElement('canvas');
    if (FBUF.width !== W || FBUF.height !== BH) {
      FBUF.width = W;
      FBUF.height = BH;
    }
    const d = FBUF.getContext('2d');
    d.imageSmoothingEnabled = false;
    d.setTransform(1, 0, 0, 1, 0, 0);
    const N = S.net,
      A = S.M.my,
      B = S.M.op;
    CUR.o = A.pal;
    CUR.d = B.pal;
    d.fillStyle = '#2B63D9';
    d.fillRect(0, 0, W, BH);
    d.fillStyle = '#1E4FB8';
    d.fillRect(0, BH - 40, W, 40);
    T(d, 'LIVE GAME', W / 2, 21, 11, '#fff', 'center', '#123A9A');
    const big = (tm, x, flip) => {
      const o = spr('st', tm, 1, flip);
      d.fillStyle = 'rgba(10,30,90,.45)';
      d.fillRect(x - 28, 124, 56, 6);
      d.drawImage(o, x - 22, 40, 45, o.height * 5);
    };
    big('o', W * 0.27, true);
    big('d', W * 0.73, false);
    T(d, String(A.name).toUpperCase().slice(0, 12), W * 0.27, 142, 10, '#fff', 'center', '#123A9A');
    T(d, String(B.name).toUpperCase().slice(0, 12), W * 0.73, 142, 10, '#fff', 'center', '#123A9A');
    T(d, 'VS', W / 2, 86, 12, '#FFE14A', 'center', '#123A9A');
    T(d, 'Offense and defense swap every drive', W / 2, 162, 6, '#fff', 'center');
    let msg,
      sub = '';
    if (!N || !N.my) {
      msg = 'NO CONNECTION';
      sub = 'Playing live needs you both online';
    } else if (S.ph === 'count') {
      const ms = N.role === 'host' ? N.goAt - performance.now() : N.go || 0;
      msg = String(Math.max(1, Math.ceil(ms / 1000)));
    } else if (N.role === 'guest') {
      msg = 'CONNECTING...';
    } else {
      msg = `Waiting for ${String(B.name)}`;
      sub = 'Ask her to open QB Toss and tap Play live';
    }
    T(d, msg, W / 2, BH - 26, S.ph === 'count' ? 14 : 9, '#FFE14A', 'center', '#123A9A');
    if (sub) T(d, sub, W / 2, BH - 11, 6, '#fff', 'center');
    c.save();
    c.imageSmoothingEnabled = false;
    if (G.rot) {
      c.translate(100, 0);
      c.rotate(Math.PI / 2);
    } else c.scale(G.k, G.k);
    c.drawImage(FBUF, 0, 0, G.W, 100);
    c.restore();
    c.imageSmoothingEnabled = true;
    const h = document.getElementById('archud');
    if (h) h.style.display = 'none';
  }
  /* menu pieces */
  const swatch = (cur, act) =>
    `<div class="qbsw" style="margin-top:4px;gap:5px">${PAL.map((p, i) => `<button class="${cur === i ? 'on' : ''}" style="width:26px;height:26px;border-width:2px;background:linear-gradient(135deg,${p.H} 50%,${p.J} 50%)" data-act="${act}" data-c="${i}" aria-label="${p.n}"></button>`).join('')}</div>`;
  function liveBox(g) {
    const o = other(me),
      L = g && g.qbl,
      w = (L && L.w) || {};
    let rec = '';
    if (L && (w[me] || w[o]))
      rec = `<span>Live wins: ${esc(nameOf(me))} ${w[me] || 0} · ${esc(nameOf(o))} ${w[o] || 0}</span>`;
    return `<div class="qbbox"><small>Play live together</small><span>Both phones at once. One of you has the ball, the other plays defense.</span>${rec}${`<small style="margin-top:6px">Weather</small><div class="qbsw" style="gap:6px">${['random', 'clear', 'rain', 'night'].map(w => `<button class="${WXK.get().w === w ? 'on' : ''}" style="width:auto;height:auto;border-radius:12px;padding:5px 9px;font:800 .72rem var(--body);background:#fff" data-act="qb-wx" data-w="${w}">${{ random: '🎲', clear: '☀️', rain: '🌧️', snow: '❄️', night: '🌙' }[w]} ${w}</button>`).join('')}</div>`}<small style="margin-top:6px">Your uniform</small>${swatch(UNI.get().p, 'qb-uni')}<button class="btn arcplay" data-act="qb-live">▶ Play live</button></div>`;
  }

  /* plays, guesses, weather and replays in the phone game (the TV has its own copy, so all of this skips S.tv) */
  const PBOOK = [
    ['SLANTS', 0, ['slant', 'slant', 'in', 'drag', 'flat']],
    ['DEEP SHOT', 0, ['go', 'post', 'corner', 'seam', 'wheel']],
    ['CURL FLAT', 0, ['curl', 'out', 'curl', 'curl', 'flat']],
    ['CROSSERS', 0, ['in', 'post', 'drag', 'out', 'angle']],
    ['SIDELINE', 0, ['out', 'out', 'corner', 'flat', 'wheel']],
    ['HB DIVE', 1, ['go', 'go', 'slant', 'drag', 'angle']],
    ['HB TOSS', 1, ['out', 'slant', 'go', 'flat', 'flat']],
    ['PLAY ACTION', 0, ['post', 'go', 'in', 'seam', 'flat']],
  ];
  const WXK = LSJ('gn-qb-wx', () => ({ w: 'random' }));
  const wxPick = w => {
    w = w || WXK.get().w || 'random';
    if (w === 'snow') w = 'clear';
    if (w !== 'random') return w;
    const r = Math.random();
    return r < 0.6 ? 'clear' : r < 0.8 ? 'rain' : 'night';
  };
  const PT = (W, i, n) => {
    const sp = Math.min(W * 0.66, n * 120);
    return { x: Math.round(W / 2 - sp / 2 + (sp * (i + 0.5)) / n), y: 31, w: Math.round(sp / n) - 8, h: 15 };
  };
  const ptHit = (w, W, n) => {
    for (let i = 0; i < n; i++) if (inB(w, PT(W, i, n))) return i;
    return -1;
  };
  Q.applyPlay = function (S, i) {
    const pk = S.pk;
    if (!pk || !pk.l[i] || !S.E) return;
    pk.s = i;
    const pl = PBOOK.find(q => q[0] === pk.l[i]);
    if (!pl) return;
    S.E.forEach((q, j) => {
      const rn = pl[2][j];
      if (rn && RT[rn]) {
        q.rt = RT[rn];
        q.rn = rn;
      }
    });
  };
  {
    const se0 = Q.setup;
    Q.setup = function (S) {
      se0.call(this, S);
      if (S.tv) return;
      S.gs = null;
      S.readT = 0;
      S.pk = null;
      S.rd0 = 0;
      if (!S.dpos || S.live) {
        const l = PBOOK.slice()
          .sort(() => S.rnd() - 0.5)
          .slice(0, 3)
          .map(q => q[0]);
        S.pk = { l, s: 0 };
        this.applyPlay(S, 0);
      }
      if (S.wx === 'snow')
        [].concat(S.O || [], S.D || []).forEach(q => {
          if (q.sp) q.sp *= 0.9;
        });
    };
  }
  {
    const i1 = Q.init;
    Q.init = function (S) {
      i1.call(this, S);
      if (S.tv) return;
      S.wx = S.cfg.mode === 'live' && S.cfg.role === 'guest' ? null : wxPick(S.cfg.wx);
    };
  }
  /* replays: keep the last 3 s of each play; big plays run again at half speed (both phones see it in a live game) */
  const rpF = S => ({
    O: (S.O || []).map(q => [q.x, q.y, q.vx || 0, q.fell ? 1 : 0]),
    D: (S.D || []).map(q => [q.x, q.y, q.vx || 0, q.fell ? 1 : 0]),
    qb: S.qb ? [S.qb.x, S.qb.y] : null,
    b: S.ball ? Object.assign({}, S.ball, { who: null }) : null,
    car: S.car ? (S.O || []).indexOf(S.car) : -1,
    cam: Object.assign({}, S.cam),
  });
  const rpSet = (S, f) => {
    if (!f) return;
    (S.O || []).forEach((q, i) => {
      const a = f.O[i];
      if (a) {
        q.x = a[0];
        q.y = a[1];
        q.vx = a[2];
        q.fell = a[3];
      }
    });
    (S.D || []).forEach((q, i) => {
      const a = f.D[i];
      if (a) {
        q.x = a[0];
        q.y = a[1];
        q.vx = a[2];
        q.fell = a[3];
      }
    });
    if (S.qb && f.qb) {
      S.qb.x = f.qb[0];
      S.qb.y = f.qb[1];
    }
    S.ball = f.b ? Object.assign({}, f.b) : null;
    S.car = f.car >= 0 ? S.O[f.car] : null;
    S.cam = Object.assign({}, f.cam);
  };
  {
    const st1 = Q.step;
    Q.step = function (S, dt) {
      if (S.tv || (S.net && S.net.role === 'guest')) return st1.call(this, S, dt);
      if (S._rp) {
        const R = S._rp;
        S.t -= dt;
        R.k += dt * 0.5;
        const t0 = R.f[0].ts;
        while (R.i < R.f.length - 1 && R.f[R.i + 1].ts - t0 <= R.k) R.i++;
        rpSet(S, R.f[R.i]);
        if (R.k >= R.len) {
          rpSet(S, R.end);
          S._rp = null;
          S.rp = 0;
        }
        if (S.live && S.net && S.net.role === 'host') qbSend(S);
        return;
      }
      st1.call(this, S, dt);
      if (S.ph === 'live' || S.kr) {
        const F = rpF(S);
        F.ts = S.t;
        (S._fr = S._fr || []).push(F);
        while (S._fr.length > 2 && S.t - S._fr[0].ts > 3) S._fr.shift();
      } else if (S.ph === 'pre' && S._fr && S._fr.length && !S.res) S._fr = [];
      if (S.ph === 'live' && !S.kr && S.rd0 === 0) {
        const human = S.live || S.dpos,
          isRun = S.dpos && !S.live ? S.cplan && S.cplan.run : !!S.hoff,
          isPass = S.dpos && !S.live ? !(S.cplan && S.cplan.run) && !!S.thrown : !!S.thrown;
        if (S.snap && S.snapLos == null) S.snapLos = S.los;
        if (human && S.gs && (isRun || isPass)) {
          S.rd0 = 1;
          if ((isRun && S.gs === 'run') || (isPass && S.gs === 'pass')) {
            S.D.forEach(q => {
              q.sp = (q.sp || 6) * 1.14;
            });
            S.readT = S.t;
            try {
              gnFx('clunk');
            } catch (e) {
              report(e);
            }
          }
        }
      }
      if (S.res && S.res !== S._rs) {
        S._rs = S.res;
        const t = String(S.res.txt || ''),
          y = S.snapLos != null ? S.snapLos - (t === 'TOUCHDOWN!' ? 10 : S.los) : 0;
        S.snapLos = null;
        S._rw = /TOUCHDOWN|INTERCEPT|FUMBLE/.test(t) || y >= 25;
      }
      if (S._rw && S.res && S.t - S.res.t > 0.9 && S._fr && S._fr.length > 10 && !S.final) {
        S._rw = 0;
        const f = S._fr.slice();
        S._rp = { f, k: 0, i: 0, len: Math.max(0.5, f[f.length - 1].ts - f[0].ts), end: rpF(S) };
        S.rp = 1;
      }
      if (!S.res) S._rw = 0;
    };
  }
  function wxDraw(d, S, W, t) {
    if (S.wx === 'night') {
      d.fillStyle = 'rgba(6,10,30,.45)';
      d.fillRect(0, 15, W, BH - 15);
      [0.15, 0.85].forEach(x => {
        const g = d.createRadialGradient(W * x, 26, 2, W * x, 26, 120);
        g.addColorStop(0, 'rgba(255,250,210,.25)');
        g.addColorStop(1, 'rgba(255,250,210,0)');
        d.fillStyle = g;
        d.fillRect(0, 15, W, BH - 15);
      });
    }
    if (S.wx === 'rain') {
      d.strokeStyle = 'rgba(200,215,255,.45)';
      d.lineWidth = 1;
      const s = t / 1000;
      for (let i = 0; i < 70; i++) {
        const x = ((i * 53.3 + s * 90) % (W + 20)) - 10,
          y = 15 + ((i * 29.1 + s * 260) % (BH - 10));
        d.beginPath();
        d.moveTo(x, y);
        d.lineTo(x - 3, y + 9);
        d.stroke();
      }
    }
    if (S.wx === 'snow') {
      d.fillStyle = 'rgba(255,255,255,.9)';
      const s = t / 1000;
      for (let i = 0; i < 60; i++) {
        const x = ((i * 61.7 + Math.sin(s + i) * 8 + s * 12) % (W + 6)) - 3,
          y = 15 + ((i * 37.3 + s * 28) % (BH - 15));
        d.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, i % 3 ? 2 : 3);
      }
    }
  }
  function xtraDraw(d, S, W, t) {
    const VR = vRole(S);
    d.globalAlpha = 1;
    if (S.ph === 'pre' && !S.res && !S.dlg) {
      if (VR === 'o' && S.pk && S.pk.l)
        S.pk.l.forEach((nm, i) => {
          const B = PT(W, i, 3),
            on = S.pk.s === i;
          d.fillStyle = '#fff';
          d.fillRect(B.x - B.w / 2 - 1, B.y - B.h / 2 - 1, B.w + 2, B.h + 2);
          d.fillStyle = on ? '#FFE14A' : '#000';
          d.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
          T(d, nm, B.x, B.y + 1, 6, on ? '#111' : '#fff', 'center');
        });
      if (VR === 'd' && (S.dpos || S.live))
        [
          ['man', 'MAN'],
          ['zone', 'ZONE'],
          ['blitz', 'BLITZ'],
        ].forEach(([k, nm], i) => {
          const B = PT(W, i, 3),
            on = (S.cov || 'man') === k;
          d.fillStyle = '#fff';
          d.fillRect(B.x - B.w / 2 - 1, B.y - B.h / 2 - 1, B.w + 2, B.h + 2);
          d.fillStyle = on ? '#FFE14A' : '#000';
          d.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
          T(d, on ? nm.replace('?', ' ✓') : nm, B.x, B.y + 1, 6, on ? '#111' : '#fff', 'center');
        });
    }
    if (S.readT && S.t - S.readT < 1.3) box(d, 'READ IT!', W / 2, BH * 0.3, 9, '#FFE14A');
    if (S.rp) {
      d.fillStyle = 'rgba(0,0,0,.6)';
      d.fillRect(W - 74, 19, 68, 13);
      d.fillStyle = '#E4002B';
      d.fillRect(W - 70, 23, 5, 5);
      T(d, 'REPLAY', W - 38, 26, 6, '#fff', 'center');
    }
  }

  /* Madden-style passing icons, MAN/ZONE/BLITZ coverage, no snow */
  const QBIC = [
    ['A', '#3BB54A'],
    ['B', '#E23B3B'],
    ['X', '#2F7BEA'],
    ['Y', '#F2C200'],
    ['RB', '#7A7F8C'],
  ];
  const qbIcoOK = S =>
    S &&
    S.ph === 'live' &&
    !S.ball &&
    !S.hoff &&
    !S.car &&
    !S.kr &&
    !S.thrown &&
    !S.res &&
    !S.paused &&
    !S.rp &&
    S.E &&
    S.E.length;
  const QB_IY = 23; /* icon sits this many world px above the receiver's feet (just over the helmet) */
  const qbIcoXY = (S, R) => {
    const z = S.cam.z,
      cx = Math.round(S.cam.x * XP),
      cy = Math.round(S.cam.y),
      u = (Math.round(R.x * XP) - cx) * z,
      f = (Math.round(FT + R.y * YP) - cy) * z;
    return { u, v: Math.max(26, f - QB_IY * z), f };
  };
  const qbIcoHit = (S, w) => {
    let best = null,
      bd = 16;
    S.E.forEach(R => {
      const P = qbIcoXY(S, R),
        a = Math.hypot(w.bx - P.u, w.by - P.v),
        b = Math.hypot(w.bx - P.u, w.by - (P.f - 8 * S.cam.z)) * 1.2,
        k = Math.min(a, b);
      if (k < bd) {
        bd = k;
        best = R;
      }
    });
    return best;
  };
  Q.applyCov = function (S) {
    if (!S.D) return;
    const c = S.cov || 'man',
      L = S.los;
    S.D.forEach(D => {
      if (D.man0 === undefined) D.man0 = D.man || null;
      D.man = D.man0;
      D.zn = null;
      D.blz = 0;
    });
    if (c === 'zone') {
      S.D.forEach(D => {
        if (D.r === 'CB') {
          D.man = null;
          D.zn = { x: L - 10, y: D.y0z != null ? D.y0z : D.y };
        }
      });
      let k = 0;
      S.D.forEach(D => {
        if (D.r === 'LB') {
          D.man = null;
          D.zn = { x: L - 6, y: MID + [-10, 0, 10][k++] };
        }
      });
    }
    if (c === 'blitz') {
      let k = 0;
      S.D.forEach(D => {
        if (D.r === 'LB') {
          if (k !== 1) {
            D.blz = 1;
            D.man = null;
          }
          k++;
        }
      });
    }
  };
  function qbZone(S, D, dt, le, B) {
    const Z = D.zn;
    if (B && Math.hypot(D.x - B.tx, D.y - B.ty) < 9 && B.t / B.dur > 0.3) {
      mv(D, B.tx, B.ty, D.sp * 0.95, dt);
      return;
    }
    let R0 = null,
      bd = 8;
    S.E.forEach(R => {
      if (R === S.car) return;
      const k = Math.hypot(R.x - Z.x, R.y - Z.y);
      if (k < bd) {
        bd = k;
        R0 = R;
      }
    });
    if (R0) mv(D, R0.x - 1 + (Z.x - R0.x) * 0.25, R0.y + (Z.y - R0.y) * 0.3, le < 0.3 ? 1 : D.sp * 0.95, dt);
    else mv(D, Z.x, Z.y, le < 0.3 ? 1 : D.sp * 0.7, dt);
  }
  function qbThrowTo(S, R, hold) {
    const le = S.t - S.snap,
      kind = hold < 0.22 ? 'bullet' : hold < 0.6 ? 'touch' : 'lob',
      ds = kind === 'bullet' ? 32 : kind === 'touch' ? 25 : 19,
      d0 = kind === 'bullet' ? 0.22 : kind === 'touch' ? 0.34 : 0.5;
    let tx = R.x,
      ty = R.y,
      dur = 0.5;
    for (let k = 0; k < 3; k++) {
      const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
      dur = d0 + d / ds;
      const [fx, fy] = posOn(R, (le + dur) * R.sp + (kind === 'lob' ? 1.2 : kind === 'touch' ? 0.4 : 0));
      tx = fx;
      ty = clamp(fy, 0.6, FH - 0.6);
    }
    const er = Math.max(0, 0.9 - 0.15 * ST(S, 'QB')) * (kind === 'bullet' ? 0.7 : kind === 'lob' ? 1.25 : 1);
    tx += (S.rnd() - 0.5) * 2 * er;
    ty = clamp(ty + (S.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
    const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
    S.ball = {
      x0: S.qb.x,
      y0: S.qb.y,
      tx,
      ty,
      t: 0,
      dur: d0 + d / ds,
      who: R,
      lob: kind === 'lob' ? 2.1 : kind === 'touch' ? 1.3 : 0.75,
      kind,
    };
    S.thrown = S.t;
    S.qbKind = { k: kind, t: S.t };
    if (!S.tv)
      try {
        gnImpact('light');
      } catch (e) {
        report(e);
      }
    try {
      gnFx('whoosh', { vol: kind === 'bullet' ? 0.6 : 0.45 });
    } catch (e) {
      report(e);
    }
  }
  {
    const d0 = Q.dW;
    Q.dW = function (S, w, role, e) {
      if (role === 'd' && !S.tv && S.ph === 'live' && !S.res && !S.paused && S.D && inB(w, QSW(Q.view(S).W))) {
        qbSwitch(S);
        return;
      }
      if (role === 'o' && !S.tv && qbIcoOK(S)) {
        const R = qbIcoHit(S, w);
        if (R) {
          S.tdns = S.tdns || {};
          S.tdn = S.tdns[role] = { t: S.t, bx: w.bx, by: w.by };
          S.icp = { R, t: S.t, bx: w.bx, by: w.by };
          S.aim = { a: w, b: w };
          try {
            gnFx('tok');
          } catch (e) {
            report(e);
          }
          return;
        }
      }
      const r = d0.call(this, S, w, role, e);
      S.gs = null;
      return r;
    };
  }
  {
    const u0 = Q.uW;
    Q.uW = function (S, w, role) {
      const I = S.icp;
      if (I && role === 'o') {
        S.icp = null;
        if (Math.hypot(w.bx - I.bx, w.by - I.by) > 28 && S.aim)
          return u0.call(this, S, w, role); /* dragged away: normal aim throw */
        if (S.tdns) S.tdns[role] = null;
        S.aim = null;
        if (!qbIcoOK(S)) return;
        qbThrowTo(S, I.R, S.t - I.t);
        return;
      }
      return u0.call(this, S, w, role);
    };
  }
  {
    const se = Q.setup;
    Q.setup = function (S) {
      se.call(this, S);
      if (S.tv || !S.D) return;
      S.icp = null;
      S.qbKind = null;
      S.D.forEach(D => {
        D.y0z = D.y;
        D.man0 = D.man || null;
      });
      if (S.dpos && !S.live && !S.cov) S.cov = 'man';
      if (!S.dpos && !S.live) {
        const r = S.rnd();
        S.cov = r < 0.45 ? 'man' : r < 0.82 ? 'zone' : 'blitz';
      }
      if (S.cplan) S.cplan.blind = S.rnd() < 0.6;
      this.applyCov(S);
    };
  }
  {
    const dr = Q.draw;
    Q.draw = function (c, S, t) {
      if (
        !(S.live && (S.ph === 'lobby' || S.ph === 'count')) &&
        !S.tv &&
        S.E &&
        vRole(S) === 'o' &&
        (qbIcoOK(S) || S.icp)
      ) {
        /* draw the icons into the field buffer after the world is drawn: hook FBUF via a one-shot wrapper on xtraDraw's box */
        S._qbIco = 1;
      } else S._qbIco = 0;
      return dr.call(this, c, S, t);
    };
  }
  const qbIcoDraw = (d, S, W, t) => {
    if (!S._qbIco) return;
    S.E.forEach((R, i) => {
      const ic = QBIC[Math.min(i, QBIC.length - 1)],
        P = qbIcoXY(S, R),
        u = P.u,
        v = P.v,
        hold = S.icp && S.icp.R === R,
        r = 7 + (hold ? 1 : 0);
      d.fillStyle = 'rgba(0,0,0,.45)';
      d.beginPath();
      d.arc(u + 1, v + 1.5, r + 1.5, 0, 7);
      d.fill();
      d.fillStyle = '#fff';
      d.beginPath();
      d.arc(u, v, r + 1.5, 0, 7);
      d.fill();
      d.fillStyle = ic[1];
      d.beginPath();
      d.arc(u, v, r, 0, 7);
      d.fill();
      T(
        d,
        ic[0],
        u + (ic[0].length > 1 ? 0 : 0.5),
        v + 3,
        ic[0].length > 1 ? 5 : 7,
        ic[0] === 'Y' ? '#111' : '#fff',
        'center',
      );
      if (hold) {
        const h = S.t - S.icp.t,
          k = h < 0.22 ? 'BULLET' : h < 0.6 ? 'TOUCH' : 'LOB',
          f = Math.min(1, h / 0.6);
        d.fillStyle = '#000';
        d.fillRect(u - 17, v - r - 10, 34, 5);
        d.fillStyle = h < 0.22 ? '#FFE14A' : h < 0.6 ? '#7FDB5A' : '#5BB8FF';
        d.fillRect(u - 16, v - r - 9, 32 * f, 3);
        T(d, k, u, v - r - 13, 5, '#fff', 'center', '#000');
      }
    });
  };
  window.__qbIco = qbIcoXY;
  const QSW = W => ({ x: 38, y: BH - 62, w: 58, h: 17 });
  function qbSwitch(S) {
    const B = S.ball,
      P = B ? [B.tx, B.ty] : S.car ? [S.car.x, S.car.y] : [S.qb.x, S.qb.y];
    const ds = S.D.map((D, i) => [Math.hypot(D.x - P[0], D.y - P[1]), i]).sort((a, b) => a[0] - b[0]);
    let pick = ds[0][1];
    if (S.D[pick] === S.uD && ds[1]) pick = ds[1][1];
    S.uD = S.D[pick];
    S.ufing = null;
    S.swT = S.t;
    try {
      gnFx('tok');
      gnImpact('light');
    } catch (e) {
      report(e);
    }
  }
  const qbSwDraw = (d, S, W) => {
    if (S.tv || S.ph !== 'live' || S.res || vRole(S) !== 'd' || !S.D) return;
    blueBtn(d, QSW(W), 'SWITCH');
    if (S.swT && S.t - S.swT < 0.6) box(d, 'SWITCHED', W / 2, BH * 0.22, 8, '#FFE14A');
  };
  const qbFlash = (d, S, W) => {
    if (S.qbKind && S.t - S.qbKind.t < 0.7 && vRole(S) === 'o')
      box(
        d,
        S.qbKind.k === 'bullet' ? 'BULLET!' : S.qbKind.k === 'lob' ? 'LOB!' : 'TOUCH PASS',
        W / 2,
        BH * 0.3,
        8,
        '#FFE14A',
      );
    if (S.cov === 'blitz' && S.ph === 'live' && S.snap && S.t - S.snap < 1.1 && !S.kr && !S.car)
      box(d, vRole(S) === 'o' ? 'BLITZ! THROW QUICK' : 'BLITZ!', W / 2, BH * 0.22, 8, '#FF6B6B');
  };

  window.__qb = Q;
  window.__qbVR = vRole;
  try {
    const st = document.createElement('style');
    st.textContent = '@media (orientation:landscape){body.gn-qbwide .wrap{max-width:none}}';
    document.head.appendChild(st);
    let QWL = null;
    setInterval(() => {
      let on = false;
      try {
        on = !!(ARS && (ARS.key === 'qb' || ARS.key === 'soccer') && document.getElementById('arccv'));
      } catch (e) {
        report(e);
      }
      try {
        if (on && !QWL && navigator.wakeLock && document.visibilityState === 'visible') {
          QWL = 1;
          navigator.wakeLock
            .request('screen')
            .then(w => {
              QWL = w;
              w.addEventListener('release', () => {
                QWL = null;
              });
            })
            .catch(() => {
              QWL = null;
            });
        } else if (!on && QWL && QWL.release) {
          QWL.release();
          QWL = null;
        }
      } catch (e) {
        report(e);
      }
      const has = document.body.classList.contains('gn-qbwide');
      if (on !== has) {
        document.body.classList.toggle('gn-qbwide', on);
        if (innerWidth > innerHeight)
          setTimeout(() => {
            try {
              render();
            } catch (e) {
              report(e);
            }
          }, 30);
      }
    }, 400);
  } catch (e) {
    report(e);
  }
  /* SEASON vs the computer (saved on this phone) */
  const SVS = LSJ('gn-qb-season', () => null);
  const STAR = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const POS = [
    ['QB', 'Quarterback'],
    ['RB', 'Running back'],
    ['WR1', 'Receiver'],
    ['WR2', 'Receiver'],
    ['WR3', 'Receiver'],
    ['TE', 'Tight end'],
    ['K', 'Kicker'],
    ['OL', 'Offensive line'],
    ['DEF', 'Defense'],
  ];
  const PO_NAMES = ['Wildcard', 'Conference final', 'Retro Bowl'];
  function rr(ids) {
    const n = ids.length,
      a = ids.slice(),
      out = [];
    for (let r = 0; r < n - 1; r++) {
      const w = [];
      for (let i = 0; i < n / 2; i++) w.push([a[i], a[n - 1 - i]]);
      out.push(w);
      a.splice(1, 0, a.pop());
    }
    return out;
  }
  function newLeague(team, pal) {
    const R = Math.random,
      lg = [{ id: 0, name: team, pal, conf: 0, me: 1, off: 0, def: 0 }];
    CPU.forEach((c, i) =>
      lg.push({
        id: i + 1,
        name: c[0],
        pal: c[1],
        conf: c[2],
        off: clamp(Math.round(1.4 + R() * 3.6), 1, 5),
        def: clamp(Math.round(1.4 + R() * 3.6), 1, 5),
      }),
    );
    const r0 = rr(lg.filter(t => t.conf === 0).map(t => t.id)),
      r1 = rr(lg.filter(t => t.conf === 1).map(t => t.id)),
      wk = [];
    for (let k = 0; k < 14; k++) wk.push(r0[k % 7].concat(r1[k % 7]).map(([x, y]) => (k < 7 ? [x, y] : [y, x])));
    const rec = {};
    lg.forEach(t => (rec[t.id] = { w: 0, l: 0, t: 0, pf: 0, pa: 0 }));
    return { lg, sched: wk, res: {}, rec, wk: 0, po: null, champ: null };
  }
  function SVnew(name, pal) {
    const R = DEFROS();
    R.QB = { n: nameOf(me) || 'You', s: 3 };
    const SV = Object.assign(
      { v: 2, yr: 1, team: { name, pal }, ros: R, hist: [], streak: 0, last: null },
      newLeague(name, pal),
    );
    SVS.set(SV);
    return SV;
  }
  function SVnext() {
    const SV = SVS.get();
    if (!SV) return;
    SV.hist.push({ yr: SV.yr, rec: SV.rec[0], champ: SV.champ });
    const L = newLeague(SV.team.name, SV.team.pal);
    Object.assign(SV, L, { yr: SV.yr + 1, last: null, press: null, streak: 0 });
    SVS.set(SV);
  }
  const teamOf = (SV, id) => SV.lg.find(t => t.id === id);
  function simPts(off, def) {
    const R = Math.random;
    let p = 0;
    for (let i = 0; i < 5; i++) {
      const u = R(),
        td = clamp(0.2 + 0.06 * (off - def), 0.05, 0.6);
      if (u < td) p += R() < 0.94 ? 7 : 6;
      else if (u < td + 0.16) p += 3;
    }
    return p;
  }
  function simGame(SV, a, b, po) {
    const A = teamOf(SV, a),
      B = teamOf(SV, b);
    let sa = simPts(A.off, B.def),
      sb = simPts(B.off, A.def);
    if (sa === sb && (po || Math.random() < 0.6)) {
      if (Math.random() < 0.5) sa += 3;
      else sb += 3;
    }
    return [a, b, sa, sb];
  }
  function applyRes(SV, [a, b, sa, sb]) {
    const A = SV.rec[a],
      B = SV.rec[b];
    A.pf += sa;
    A.pa += sb;
    B.pf += sb;
    B.pa += sa;
    if (sa > sb) {
      A.w++;
      B.l++;
    } else if (sb > sa) {
      B.w++;
      A.l++;
    } else {
      A.t++;
      B.t++;
    }
  }
  function table(SV, conf) {
    return SV.lg
      .filter(t => t.conf === conf)
      .map(t => ({ t, r: SV.rec[t.id] }))
      .sort((x, y) => {
        const px = (x.r.w + x.r.t / 2) / Math.max(1, x.r.w + x.r.l + x.r.t),
          py = (y.r.w + y.r.t / 2) / Math.max(1, y.r.w + y.r.l + y.r.t);
        return py - px || y.r.pf - y.r.pa - (x.r.pf - x.r.pa);
      });
  }
  function nextGame(SV) {
    if (SV.champ != null) return null;
    if (!SV.po) {
      const g = (SV.sched[SV.wk] || []).find(p => p.includes(0));
      if (!g) return null;
      return { op: g[0] === 0 ? g[1] : g[0], label: 'Week ' + (SV.wk + 1), po: false };
    }
    const g = SV.po.games.find((p, i) => p.includes(0) && !SV.po.res[i]);
    return g ? { op: g[0] === 0 ? g[1] : g[0], label: PO_NAMES[SV.po.r], po: true } : null;
  }
  function poAdvance(SV) {
    const P = SV.po;
    for (let guard = 0; guard < 5; guard++) {
      P.games.forEach((g, i) => {
        if (!P.res[i] && !g.includes(0)) P.res[i] = simGame(SV, g[0], g[1], 1);
      });
      if (P.res.filter(Boolean).length < P.games.length) return;
      const win = P.res.map(r => (r[2] > r[3] ? r[0] : r[1]));
      P.hist = (P.hist || []).concat([P.res.slice()]);
      if (win.length === 1) {
        SV.champ = win[0];
        return;
      }
      P.r++;
      P.games = [];
      for (let i = 0; i < win.length; i += 2) P.games.push([win[i], win[i + 1]]);
      P.res = [];
    }
  }
  function startPlayoffs(SV) {
    const s0 = table(SV, 0).map(x => x.t.id),
      s1 = table(SV, 1).map(x => x.t.id);
    SV.po = {
      r: 0,
      games: [
        [s0[0], s0[3]],
        [s0[1], s0[2]],
        [s1[0], s1[3]],
        [s1[1], s1[2]],
      ],
      res: [],
      seeds: [s0.slice(0, 4), s1.slice(0, 4)],
    };
    poAdvance(SV);
  }
  const PRESS = {
    win: [
      'Great win today. What made the difference?',
      [
        ['The whole team stepped up.', 2, 6],
        ['Our offense was unstoppable.', 5, -2],
      ],
    ],
    loss: [
      'Tough loss. Is this team in trouble?',
      [
        ["We'll learn from it and bounce back.", 1, 5],
        ['Some players need to step up.', 4, -6],
      ],
    ],
    big: [
      'Big game coming up. Any message for the fans?',
      [
        ['Bring the noise. We need you.', 6, 1],
        ["We're just focused on our work.", 0, 4],
      ],
    ],
  };
  function SVafter(SV, my, op, S) {
    const ng = nextGame(SV);
    if (!ng) return [];
    const won = my > op,
      newA = [];
    const ach = id => {
      const A = ACHS.get();
      if (!A[id]) {
        A[id] = 1;
        ACHS.set(A);
        newA.push(id);
      }
    };
    if (!ng.po) {
      const res = SV.sched[SV.wk].map(p =>
        p.includes(0) ? (p[0] === 0 ? [0, p[1], my, op] : [p[0], 0, op, my]) : simGame(SV, p[0], p[1], 0),
      );
      res.forEach(r => applyRes(SV, r));
      SV.res[SV.wk] = res;
      SV.wk++;
      if (SV.wk >= 14) {
        const r0 = SV.rec[0];
        if (r0.l === 0 && r0.t === 0) ach('perfect');
        startPlayoffs(SV);
        if (SV.po && SV.po.seeds[0].includes(0)) ach('playoff');
      }
    } else {
      const P = SV.po,
        i = P.games.findIndex((p, k) => p.includes(0) && !P.res[k]);
      const p = P.games[i];
      let a = my,
        b = op;
      if (a === b) a += 3;
      P.res[i] = p[0] === 0 ? [0, p[1], a, b] : [p[0], 0, b, a];
      poAdvance(SV);
      if (SV.champ === 0) ach('champ');
    }
    if (won) {
      SV.streak = (SV.streak || 0) + 1;
      ach('win1');
      if (op === 0) ach('shut');
      if (SV.streak >= 3) ach('streak3');
    } else SV.streak = 0;
    const all = (S.M.newAch || []).concat(newA),
      opT = teamOf(SV, ng.op);
    SV.last = { txt: `${ng.label}: ${won ? 'Won' : my < op ? 'Lost' : 'Tied'} ${my}-${op} vs ${opT.name}`, ach: all };
    return all;
  }
  function SVpress(i) {
    const SV = SVS.get();
    if (!SV || !SV.press) return;
    const P = PRESS[SV.press.k],
      a = P[1][i];
    SV.fans = clamp(SV.fans + a[1], 0, 100);
    SV.morale = clamp((SV.morale || 60) + a[2], 0, 100);
    SV.press = null;
    SVS.set(SV);
  }
  function SVup(k) {
    const SV = SVS.get();
    if (!SV) return;
    const p = SV.ros[k];
    if (!p || p.s >= 5) return;
    const cost = p.s + 1;
    if (SV.cc < cost) {
      toast(`You need ${cost} coaching credits`);
      return;
    }
    SV.cc -= cost;
    p.s++;
    SVS.set(SV);
    try {
      gnSfx('ding');
    } catch (e) {
      report(e);
    }
  }
  /* menus */
  const QBUI = (window.__qbui = { pick: null, tab: 'home', col: 0 });
  const css = document.createElement('style');
  css.textContent = `.qbs{width:100%;max-width:340px;text-align:left;display:flex;flex-direction:column;gap:8px}.qbs h3{text-align:center}
.qbtabs{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}.qbtabs button{border:0;border-radius:99px;padding:5px 10px;font:800 .75rem var(--body);background:#EEF0F5;color:#1E2233}.qbtabs button.on{background:#1E2233;color:#fff}
.qbbox{background:#F2F4F8;border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:4px}.qbbox small{font:800 .7rem var(--body);color:#6B7189;text-transform:uppercase;letter-spacing:.06em}.qbbox b{font:900 1.05rem var(--display);color:#1E2233}.qbbox span{font:700 .82rem var(--body);color:#4A5068}
.qbt{width:100%;border-collapse:collapse;font:700 .74rem var(--body);color:#1E2233}.qbt td,.qbt th{padding:3px 4px;text-align:right}.qbt td:first-child,.qbt th:first-child{text-align:left}.qbt tr.me{background:#FFF3B0}.qbt th{color:#6B7189;font-size:.66rem}
.qbrow{display:flex;align-items:center;gap:6px;font:700 .8rem var(--body);color:#1E2233}.qbrow .s{color:#E8A400;letter-spacing:1px}.qbrow button{margin-left:auto;border:0;border-radius:10px;background:#2A62E8;color:#fff;font:800 .72rem var(--body);padding:5px 8px}.qbrow button[disabled]{background:#C8CCD6}
.qbsw{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.qbsw button{width:30px;height:30px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #ccd}.qbsw button.on{box-shadow:0 0 0 3px #1E2233}
.qbin{width:100%;font:800 1rem var(--body);padding:10px;border-radius:12px;border:2px solid #DDE1EA}
html.dark .qbbox,html.dark .qbtabs button{background:#2A2F42;color:#fff}html.dark .qbbox b,html.dark .qbt,html.dark .qbrow{color:#fff}html.dark .qbt tr.me{background:#4A4320}`;
  document.head.appendChild(css);
  const KLAB = {
    td: 'Touchdown',
    xp: 'Touchdown',
    fg: 'Field goal',
    punt: 'Punt',
    int: 'Interception',
    fum: 'Fumble',
    downs: 'Turnover on downs',
    clock: 'End of quarter',
    kick: 'Kicked off',
  };
  function seasonHTML(g) {
    const SV = SVS.get();
    if (!SV)
      return `<div class="qbs"><h3>New season</h3><p style="margin:0 auto;text-align:center">Name your team and pick your colors. 14 games against computer teams, then the playoffs and the Retro Bowl. You play offense and defense. Saved on this phone.</p>
    <input class="qbin" id="qbteam" value="Tampa Bay" maxlength="16"><div class="qbsw">${PAL.map((p, i) => `<button class="${QBUI.col === i ? 'on' : ''}" style="background:${p.J}" data-act="qb-col" data-c="${i}" aria-label="${p.n}"></button>`).join('')}</div>
    <button class="btn arcplay" data-act="qb-new">Start season</button><button class="link" data-act="qb-back">Back</button></div>`;
    const tab = QBUI.tab,
      r0 = SV.rec[0],
      ng = nextGame(SV),
      tabs = [
        ['home', 'Home'],
        ['table', 'Table'],
        ['sched', 'Schedule'],
        ['ach', 'Awards'],
      ];
    let h = `<div class="qbs"><h3 style="margin:0">${esc(SV.team.name)}</h3><div style="text-align:center;font:800 .8rem var(--body);color:#6B7189">Year ${SV.yr} · ${r0.w}-${r0.l}${r0.t ? '-' + r0.t : ''}</div>
    <div class="qbtabs">${tabs.map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="qb-tab" data-t="${k}">${l}</button>`).join('')}</div>`;
    if (tab === 'home') {
      if (SV.last)
        h += `<div class="qbbox"><small>Last game</small><span>${esc(SV.last.txt)}</span>${(SV.last.ach || []).map(id => `<span>🏅 ${esc(ACHN[id][1])}</span>`).join('')}</div>`;
      h += `<div class="qbbox">${`<small style="margin-top:6px">Weather</small><div class="qbsw" style="gap:6px">${['random', 'clear', 'rain', 'night'].map(w => `<button class="${WXK.get().w === w ? 'on' : ''}" style="width:auto;height:auto;border-radius:12px;padding:5px 9px;font:800 .72rem var(--body);background:#fff" data-act="qb-wx" data-w="${w}">${{ random: '🎲', clear: '☀️', rain: '🌧️', snow: '❄️', night: '🌙' }[w]} ${w}</button>`).join('')}</div>`}</div>`;
      h += `<div class="qbbox"><small>Uniform</small>${swatch(SV.team.pal, 'qb-suni')}</div>`;
      if (ng) {
        const T = teamOf(SV, ng.op);
        h += `<div class="qbbox"><small>${ng.label}${SV.po ? '' : ' of 14'}</small><b>vs ${esc(T.name)}</b><span>Offense ${STAR(T.off)} · Defense ${STAR(T.def)}</span><button class="btn arcplay" data-act="qb-sgo">▶ Play game</button></div>`;
      } else {
        const C = teamOf(SV, SV.champ);
        h += `<div class="qbbox"><small>Season over</small><b>${SV.champ === 0 ? '🏆 You won the Retro Bowl!' : esc(C.name) + ' won the Retro Bowl'}</b><span>Your record: ${r0.w}-${r0.l}${r0.t ? '-' + r0.t : ''}${SV.po && !SV.po.seeds[0].includes(0) ? ' · missed the playoffs' : ''}</span><button class="btn" data-act="qb-nextyr">Start year ${SV.yr + 1}</button></div>`;
      }
      try {
        const o = other(me),
          k = g && g.qbs && g.qbs[o];
        if (k)
          h += `<div class="qbbox"><small>${esc(nameOf(o))}'s season</small><span>${esc(k.team)} · Year ${k.yr} · ${esc(k.rec)}${k.note ? ' · ' + esc(k.note) : ''}</span></div>`;
      } catch (e) {
        report(e);
      }
    }
    if (tab === 'table') {
      [0, 1].forEach(cf => {
        h += `<table class="qbt"><tr><th>${cf ? 'West' : 'East'}</th><th>W</th><th>L</th><th>T</th><th>PF</th><th>PA</th></tr>${table(
          SV,
          cf,
        )
          .map(
            (x, i) =>
              `<tr class="${x.t.id === 0 ? 'me' : ''}"><td>${i + 1}. ${esc(x.t.name)}</td><td>${x.r.w}</td><td>${x.r.l}</td><td>${x.r.t}</td><td>${x.r.pf}</td><td>${x.r.pa}</td></tr>`,
          )
          .join('')}</table>`;
      });
      h += '<small style="color:#6B7189">Top 4 in each conference make the playoffs.</small>';
    }
    if (tab === 'sched') {
      h +=
        '<table class="qbt">' +
        SV.sched
          .map((wk, k) => {
            const p = wk.find(x => x.includes(0)),
              op = p[0] === 0 ? p[1] : p[0],
              r = SV.res[k] && SV.res[k].find(x => x[0] === 0 || x[1] === 0);
            let s = '';
            if (r) {
              const m = r[0] === 0 ? r[2] : r[3],
                o = r[0] === 0 ? r[3] : r[2];
              s = `${m > o ? 'W' : m < o ? 'L' : 'T'} ${m}-${o}`;
            }
            return `<tr class="${k === SV.wk && !SV.po ? 'me' : ''}"><td>Week ${k + 1} vs ${esc(teamOf(SV, op).name)}</td><td>${s}</td></tr>`;
          })
          .join('') +
        '</table>';
      if (SV.po) {
        (SV.po.hist || [])
          .concat(SV.po.res.filter(Boolean).length ? [SV.po.res.filter(Boolean)] : [])
          .forEach((rd, i) => {
            h +=
              `<b style="font:900 .85rem var(--display)">${PO_NAMES[i]}</b>` +
              rd
                .map(
                  r =>
                    `<span style="font:700 .75rem var(--body)">${esc(teamOf(SV, r[0]).name)} ${r[2]} - ${r[3]} ${esc(teamOf(SV, r[1]).name)}</span>`,
                )
                .join('');
          });
      }
    }
    if (tab === 'ros') {
      h +=
        `<small style="color:#6B7189">Spend coaching credits to add a star. Stars make players faster, surer and stronger.</small>` +
        POS.map(([k, lab]) => {
          const p = SV.ros[k],
            cost = p.s + 1;
          return `<div class="qbrow"><span style="width:84px">${lab}</span><b style="flex:1">${esc(p.n)}</b><span class="s">${STAR(p.s)}</span><button data-act="qb-up" data-p="${k}" ${p.s >= 5 || SV.cc < cost ? 'disabled' : ''}>${p.s >= 5 ? 'MAX' : `+★ ${cost}`}</button></div>`;
        }).join('');
    }
    if (tab === 'ach') {
      const A = ACHS.get();
      h += ACH.map(
        a => `<div class="qbrow"><span>${A[a[0]] ? '🏅' : '⬜'}</span><span style="flex:1">${esc(a[1])}</span></div>`,
      ).join('');
    }
    return h + `<button class="link" data-act="qb-back">Back</button></div>`;
  }
  const rs = r => `${r.w}-${r.l}${r.t ? '-' + r.t : ''}`;
  const initQ = () => ({ v: 3, n: 0, sc: { [me]: 0, [other(me)]: 0 }, log: [], toss: null, next: { kick: 1 } });
  function h2hHTML(g) {
    const o = other(me),
      q = g.qbm,
      s = q.sc || {},
      myT = g.status === 'active' && g.turn === me;
    const qt = q.n < 8 ? `${['1st', '2nd', '3rd', '4th'][Math.floor(q.n / 2)]} quarter` : 'Overtime';
    let h = `<div class="qbs"><h3>QB Toss · head to head</h3><div class="arcsc2" style="margin:0 auto"><div class="${g.winner === me ? 'w' : ''}"><span>${esc(nameOf(me))}</span><b>${s[me] || 0}</b></div><div class="${g.winner === o ? 'w' : ''}"><span>${esc(nameOf(o))}</span><b>${s[o] || 0}</b></div></div>
    <div style="text-align:center;font:800 .8rem var(--body);color:#6B7189">${g.status === 'done' ? 'Final' : qt + ' · ' + (myT ? 'your drive' : esc(nameOf(o)) + "'s drive")}${q.wx ? ' · ' + ({ clear: '☀️ Clear', rain: '🌧️ Rain', snow: '❄️ Snow', night: '🌙 Night' }[q.wx] || '') : ''}</div>`;
    if (q.log.length)
      h += `<div class="qbbox"><small>Drives</small>${q.log
        .slice(-6)
        .map(
          e =>
            `<span>${e.n < 8 ? 'Q' + (Math.floor(e.n / 2) + 1) : 'OT'} ${esc(nameOf(e.w))}: ${KLAB[e.kind] || e.kind}${e.pts ? ` (+${e.pts})` : ''}${e.yds != null && e.kind !== 'kick' ? ` · ${e.yds} yds` : ''}</span>`,
        )
        .join('')}</div>`;
    if (myT)
      h += `<button class="btn arcplay" data-act="qb-h2h">▶ ${q.n === 0 && !q.toss ? 'Coin toss' : 'Play your drive'}</button>`;
    else if (g.status === 'active')
      h += `<p style="text-align:center;margin:0 auto">Waiting for ${esc(nameOf(o))} to finish this drive.</p>`;
    else
      h += `<div class="tfoot">${wgAgain(g, `<button class="btn" data-act="qb-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`;
    return (
      h + liveBox(g) + `<button class="btn ghost" data-act="qb-season">🏆 My season vs the computer</button></div>`
    );
  }
  {
    const GQ = G.qb,
      ov = GQ.view,
      oa = GQ.act,
      omy = GQ.myMove,
      osub = GQ.sub;
    GQ.start = async function () {
      await create(
        base('qb', {
          seed: Math.floor(Math.random() * 2147483646) + 1,
          res: {},
          turn: me,
          qbm: Object.assign(initQ(), { wx: wxPick() }),
        }),
      );
    };
    GQ.myMove = g => (g.qbm ? g.status === 'active' && g.turn === me : omy(g));
    GQ.sub = g => {
      if (!g.qbm) return osub(g);
      const o = other(me),
        s = g.qbm.sc || {},
        line = `${nameOf(me)} ${s[me] || 0}, ${nameOf(o)} ${s[o] || 0}`;
      return g.status !== 'active' ? line : g.turn === me ? `Your drive · ${line}` : `${nameOf(o)}'s drive · ${line}`;
    };
    GQ.view = function (g) {
      const playing = ARS && ARS.gid === g.id && ARS.on,
        html = ov.call(this, g);
      if (playing) return html;
      const i = html.indexOf('<div class="arccard">');
      if (i < 0) return html;
      const o = other(me),
        myT = g.qbm ? g.status === 'active' && g.turn === me : false;
      let top = html.slice(0, i);
      if (QBUI.pick === 'season') {
        top = top.replace(
          /<span class="tcap[^"]*">[^<]*<\/span><small class="tnote">[\s\S]*?<\/small>/,
          `<span class="tcap">SEASON</span><small class="tnote">Your season vs the computer</small>`,
        );
      } else if (g.qbm) {
        top = top.replace(
          /<span class="tcap[^"]*">[^<]*<\/span><small class="tnote">[\s\S]*?<\/small>/,
          `<span class="tcap${myT ? ' go' : ''}">${g.status === 'done' ? 'Final' : myT ? 'Your go' : 'Waiting'}</span><small class="tnote">${g.status === 'done' ? (g.winner === 'tie' ? 'A tie!' : g.winner === me ? 'You win!' : esc(nameOf(g.winner)) + ' wins') : myT ? 'Your drive' : esc(nameOf(o)) + ' has the ball'}</small>`,
        );
      }
      let card;
      if (QBUI.pick === 'season') card = seasonHTML(g);
      else if (g.qbm) card = h2hHTML(g);
      else
        card = html
          .slice(i + '<div class="arccard">'.length)
          .replace(/<\/div><\/div>\s*$/, '')
          .replace(
            /(<\/p>)/,
            `$1<div style="display:flex;gap:8px;margin:2px 0 10px">${g.status === 'active' ? '<button class="btn" style="flex:1" data-act="qb-h2hinit">Take turns</button>' : ''}<button class="btn" style="flex:1" data-act="qb-season">Season</button></div>${liveBox(g)}`,
          );
      return top + '<div class="arccard">' + card + '</div></div>';
    };
    GQ.act = async function (a, t, g) {
      if (a === 'qb-wx') {
        WXK.set({ w: t.dataset.w });
        render();
        return;
      }
      if (a === 'qb-uni') {
        UNI.set({ p: +t.dataset.c });
        render();
        return;
      }
      if (a === 'qb-suni') {
        const SV = SVS.get();
        if (SV) {
          SV.team.pal = +t.dataset.c;
          const T0 = SV.lg.find(x => x.id === 0);
          if (T0) T0.pal = SV.team.pal;
          SVS.set(SV);
        }
        render();
        return;
      }
      if (a === 'qb-live' && g) {
        if (!store.db) {
          toast('Playing live needs you both online');
          return;
        }
        let done = false,
          un = null;
        const go = role => {
          QBUI.pick = null;
          ARS = {
            gid: g.id,
            key: 'qb',
            on: true,
            counts: false,
            seed: Math.floor(Math.random() * 1e9) + 1,
            qbm: { mode: 'live', role, myPal: UNI.get().p },
          };
          render();
        };
        try {
          un = store.db.doc('live/' + g.id + '_' + other(me)).onSnapshot(
            s => {
              if (done) return;
              done = true;
              setTimeout(() => {
                try {
                  un && un();
                } catch (e) {
                  report(e);
                }
              }, 0);
              const d = s.exists ? s.data() : null;
              go(d && d.qb && d.host && !d.bye && Math.abs(Date.now() - d.at) < 6000 ? 'guest' : 'host');
            },
            () => toast('Could not connect'),
          );
        } catch (_) {
          toast('Could not connect');
        }
        return;
      }
      if (a === 'qb-quit' && ARS && ARS.qbm && ARS.qbm.mode === 'live') {
        if (!ARS.quitAsk) {
          ARS.quitAsk = 1;
          toast('Tap again to leave the live game');
          setTimeout(() => {
            if (ARS) ARS.quitAsk = 0;
          }, 2500);
          return;
        }
        const S = ARS.S;
        if (S) qbStop(S);
        ARS = null;
        render();
        return;
      }
      if (a === 'qb-season') {
        QBUI.pick = 'season';
        QBUI.tab = 'home';
        render();
        return;
      }
      if (a === 'qb-back') {
        QBUI.pick = null;
        render();
        return;
      }
      if (a === 'qb-tab') {
        QBUI.tab = t.dataset.t;
        render();
        return;
      }
      if (a === 'qb-col') {
        const v = (document.getElementById('qbteam') || {}).value;
        QBUI.col = +t.dataset.c;
        render();
        setTimeout(() => {
          const el = document.getElementById('qbteam');
          if (el && v != null) el.value = v;
        }, 0);
        return;
      }
      if (a === 'qb-new') {
        const v = ((document.getElementById('qbteam') || {}).value || '').trim().slice(0, 16) || 'Tampa Bay';
        SVnew(v, QBUI.col);
        QBUI.tab = 'home';
        render();
        return;
      }
      if (a === 'qb-up') {
        SVup(t.dataset.p);
        render();
        return;
      }
      if (a === 'qb-press') {
        SVpress(+t.dataset.i);
        render();
        return;
      }
      if (a === 'qb-nextyr') {
        SVnext();
        QBUI.tab = 'home';
        render();
        return;
      }
      if (a === 'qb-sgo' && g) {
        const SV = SVS.get(),
          ng = SV && nextGame(SV);
        if (!ng) return;
        const T = teamOf(SV, ng.op);
        QBUI.pick = null;
        ARS = {
          gid: g.id,
          key: 'qb',
          on: true,
          counts: false,
          seed: Math.floor(Math.random() * 1e9) + 1,
          qbm: {
            mode: 'season',
            myName: SV.team.name,
            myPal: SV.team.pal,
            op: { name: T.name, pal: T.pal, off: T.off, def: T.def },
            ros: SV.ros,
            playoff: ng.po,
            label: ng.label,
            myRec: rs(SV.rec[0]),
            opRec: rs(SV.rec[T.id]),
          },
        };
        render();
        return;
      }
      if (a === 'qb-h2hinit' && g) {
        await store.update(g.id, { qbm: Object.assign(initQ(), { wx: wxPick() }), turn: me });
        render();
        return;
      }
      if (a === 'qb-h2h' && g) {
        const q = g.qbm;
        if (!q || g.status !== 'active' || g.turn !== me) return;
        if (!q.wx) {
          q.wx = wxPick();
          try {
            await store.update(g.id, { qbm: q });
          } catch (e) {
            report(e);
          }
        }
        const o = other(me),
          L = q.log[q.log.length - 1];
        const last = L && L.w === o ? `${nameOf(o)}: ${KLAB[L.kind] || L.kind}${L.pts ? ' (+' + L.pts + ')' : ''}` : '';
        ARS = {
          gid: g.id,
          key: 'qb',
          on: true,
          counts: false,
          seed: (g.seed || 1) + q.n * 7919,
          qbm: {
            mode: 'h2h',
            n: q.n,
            sc: [q.sc[me] || 0, q.sc[o] || 0],
            next: q.next || { kick: 1 },
            needToss: !q.toss && q.n === 0,
            last,
            wx: q.wx,
            myName: nameOf(me),
            myPal: 0,
            op: { name: nameOf(o), pal: 1, off: 3, def: 3 },
          },
        };
        render();
        return;
      }
      if (a === 'qb-quit' && ARS && ARS.qbm && ARS.S && !ARS.S.over) {
        const S = ARS.S;
        if (!ARS.quitAsk) {
          ARS.quitAsk = 1;
          toast(
            ARS.qbm.mode === 'h2h' && !S.toss
              ? 'Tap again to give up this drive (it counts as a punt)'
              : 'Tap again to leave. This game will not count.',
          );
          setTimeout(() => {
            if (ARS) ARS.quitAsk = 0;
          }, 2500);
          return;
        }
        if (ARS.qbm.mode === 'h2h' && !S.toss) {
          Q.forceEnd(S);
          return;
        }
        ARS = null;
        render();
        return;
      }
      return oa.call(this, a, t, g);
    };
  }
  window.__qbG = () => ({ games, me });
  window.__qbS = { get: () => SVS.get(), set: o => SVS.set(o), nextGame, SVafter, table, SVnext, SVnew };
  window.qbDone = async (g, m, S) => {
    try {
      if (m.mode === 'live') return await liveDone(g, m, S);
      if (m.mode === 'season') {
        const SV = SVS.get();
        if (!SV) return;
        const my = myPts(S),
          op = opPts(S);
        SVafter(SV, my, op, S);
        SVS.set(SV);
        QBUI.pick = 'season';
        QBUI.tab = 'home';
        try {
          gnSfx(my > op ? 'win' : 'lose');
        } catch (e) {
          report(e);
        }
        try {
          const r0 = SV.rec[0],
            note =
              SV.champ === 0
                ? 'Retro Bowl champs'
                : SV.po
                  ? nextGame(SV)
                    ? 'in the playoffs'
                    : 'season over'
                  : 'Week ' + (SV.wk + 1);
          const gg = games.find(x => x.id === g.id) || g;
          await store.update(g.id, {
            qbs: Object.assign({}, gg.qbs || {}, {
              [me]: { team: SV.team.name, yr: SV.yr, rec: `${r0.w}-${r0.l}${r0.t ? '-' + r0.t : ''}`, note },
            }),
          });
        } catch (e) {
          report(e);
        }
        return;
      }
      if (m.mode === 'h2h') {
        const out = S.h2hOut;
        if (!out) return;
        const gg = games.find(x => x.id === g.id) || g,
          q = JSON.parse(JSON.stringify(gg.qbm || initQ())),
          o = other(me);
        if (out.tossLost) {
          q.toss = { w: o };
          q.next = { kick: 1 };
        } else if (out.kickChoice) {
          q.toss = { w: me, k: 1 };
          q.next = { kick: 1 };
          q.log.push({ w: me, n: -1, kind: 'kick', pts: 0 });
        } else {
          if (!q.toss) q.toss = { w: me };
          q.sc[me] = (q.sc[me] || 0) + out.pts;
          q.log.push({ w: me, n: q.n, kind: out.kind, pts: out.pts, yds: out.yds, plays: out.plays });
          q.n++;
          q.next = out.next;
        }
        q.log = q.log.filter(e => e.n >= 0 || e.kind === 'kick');
        const a = q.sc[me] || 0,
          b = q.sc[o] || 0,
          done = q.n >= 8 && q.n % 2 === 0 && (a !== b || q.n >= 12),
          patch = { qbm: q, turn: o };
        if (done) {
          patch.status = 'done';
          patch.winner = a > b ? me : a < b ? o : 'tie';
          if (a > b) {
            const A = ACHS.get();
            A.beatK = 1;
            ACHS.set(A);
          }
        }
        await store.update(g.id, patch);
        try {
          gnSfx(done ? (a > b ? 'win' : 'lose') : 'ding');
        } catch (e) {
          report(e);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };
})();
