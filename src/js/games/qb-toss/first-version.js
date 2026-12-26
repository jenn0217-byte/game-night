/* QB Toss: Retro Bowl */
const RB = (() => {
  const C = {
    g1: '#306C08',
    g2: '#377C08',
    g3: '#295B06',
    line: '#CDDEC1',
    side: '#4F8F23',
    stand: '#B9BDC4',
    stand2: '#9AA0A8',
  };
  const IC = {},
    im = k => {
      if (!IC[k]) {
        IC[k] = __gip(k);
      }
      const i = IC[k];
      return i.complete && i.naturalWidth ? i : null;
    };
  try {
    document.fonts && document.fonts.load('10px PS2P');
  } catch (e) {
    report(e);
  }
  const txt = (c, s, x, y, sz, col, al, sh) => {
    c.font = `${sz}px PS2P`;
    c.textAlign = al || 'left';
    c.textBaseline = 'middle';
    if (sh !== false) {
      c.fillStyle = sh || '#000';
      c.fillText(s, x + sz * 0.12, y + sz * 0.12);
    }
    c.fillStyle = col;
    c.fillText(s, x, y);
  };
  const banner = (c, s, x, y, sz, col) => {
    c.font = `${sz}px PS2P`;
    const w = c.measureText(s).width + sz * 2.2,
      h = sz * 2.4;
    c.fillStyle = '#071003';
    c.fillRect(x - w / 2 - 0.8, y - h / 2 - 0.8, w + 1.6, h + 1.6);
    c.fillStyle = '#000';
    c.fillRect(x - w / 2, y - h / 2, w, h);
    c.fillStyle = '#1E2A12';
    c.fillRect(x - w / 2, y - h / 2, w, 0.6);
    txt(c, s, x, y + 0.3, sz, col || '#fff', 'center', '#3A3A3A');
  };
  return { C, im, txt, banner };
})();
(() => {
  const Q = ARC.qb;
  if (!Q) return;
  Q.rules = [
    'Most points wins',
    'Drag back anywhere and let go to throw (like a slingshot). The dotted line shows where it lands.',
    'Catches score the yards gained, plus the run after the catch.',
    'A touchdown is +50 and starts a new drive.',
    'Hold it too long and you get sacked. 8 throws.',
  ];
  const ROUTES = [
    [[16, 0]],
    [
      [6, 0],
      [0, 9],
    ],
    [
      [3, 0],
      [9, -6],
    ],
    [
      [10, 0],
      [-2, 0],
    ],
    [
      [8, 0],
      [8, -8],
    ],
    [
      [5, 0],
      [0, -7],
      [8, 0],
    ],
  ];
  Q.play = function (S) {
    const r = S.rnd,
      los = S.los;
    const ys = [9, 19, 44];
    S.rec = ys.map((y, i) => {
      const rt = ROUTES[Math.floor(r() * ROUTES.length)].map(([dx, dy]) => [dx, y < 26.6 ? dy : -dy]);
      return { x: los, y, x0: los, y0: y, rt, sp: 7.4 + r() * 0.8, run: 0, nm: ['D.Z', 'J.K', 'T.M'][i] };
    });
    S.def = S.rec.map(R => ({ x: R.x + 6 + r() * 2, y: R.y + (r() - 0.5) * 3, sp: 6.4 + r() * 0.5, tgt: R }));
    S.def.push({ x: los + 15, y: 26.6, sp: 6.6, tgt: null });
    S.line = [
      [-0.8, 20.6, 0],
      [-0.8, 24.6, 0],
      [-0.8, 28.6, 0],
      [-0.8, 32.6, 0],
      [1.4, 22.2, 1],
      [1.4, 26.8, 1],
      [1.4, 31, 1],
    ];
    S.qb = { x: los - 2, y: 26.6 };
    S.ball = null;
    S.carrier = null;
    S.res = null;
    S.p0 = S.t;
    S.ph = 'pre';
    S.aim = null;
  };
  Q.toU = function (S, x, y) {
    const V = this.view(S);
    return [(x - S.cam) * V.g, V.fy + y * V.g];
  };
  Q.toY = function (S, u, v) {
    const V = this.view(S);
    return [u / V.g + S.cam, (v - V.fy) / V.g];
  };
  Q.result = function (S, txt, ok, endX, td) {
    const gained = Math.round(endX - S.los);
    let pts = 0;
    if (ok) {
      pts = Math.max(0, gained) + (td ? 50 : 0);
      S.score += pts;
    }
    S.res = { t: S.t, txt: td ? 'TOUCHDOWN!' : txt, ok, pts };
    try {
      gnFx(td ? 'clunk' : ok ? 'thup' : 'thunk', { pitch: ok ? 1 : 0.7 });
      if (td) gnImpact('win');
    } catch (e) {
      report(e);
    }
    if (td) {
      S.nlos = 35;
      S.nfd = 45;
      S.ndown = 1;
    } else if (ok) {
      S.nlos = Math.min(105, endX);
      if (S.nlos >= S.fd) {
        S.nfd = Math.min(110, S.nlos + 10);
        S.ndown = 1;
      } else {
        S.nfd = S.fd;
        S.ndown = Math.min(4, S.down + 1);
      }
    } else {
      S.nlos = S.los + (txt === 'SACKED!' ? -6 : 0);
      S.nfd = S.fd;
      S.ndown = Math.min(4, S.down + 1);
    }
  };
})();
