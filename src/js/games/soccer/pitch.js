/* Retro Soccer: the pitch, the kits and the drawn players */
const Z = ARC.soccer;
if (!Z) return;
const PX = 2.4,
  BH = 240,
  L = 105,
  WD = 68,
  SQ = 0.46,
  MID = WD / 2,
  GW = 7.32,
  G0 = MID - GW / 2,
  G1 = MID + GW / 2,
  GH = 2.44,
  MX = 14,
  MY = 18;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  hyp = Math.hypot,
  rnd0 = Math.random;
const KITS = [
  ['#D7263D', '#FFFFFF', '#D7263D'],
  ['#1D4ED8', '#FFFFFF', '#1D4ED8'],
  ['#F4F4F4', '#1E2233', '#F4F4F4'],
  ['#FFD60A', '#1E2233', '#FFD60A'],
  ['#16A34A', '#FFFFFF', '#16A34A'],
  ['#7C3AED', '#F4F4F4', '#7C3AED'],
  ['#F97316', '#1E2233', '#F97316'],
  ['#111827', '#111827', '#E5E7EB'],
  ['#06B6D4', '#0E3A4A', '#06B6D4'],
  ['#EC4899', '#FFFFFF', '#EC4899'],
];
const NM = [
  'EVANS',
  'KAI',
  'ROSA',
  'MAYA',
  'LEO',
  'SKYE',
  'NIA',
  'JACK',
  'LILY',
  'IMANI',
  'OWEN',
  'ZOE',
  'DEV',
  'ARI',
  'SOL',
  'BEA',
  'MILO',
  'IVY',
  'REX',
  'TESS',
  'HANK',
  'RORY',
  'WALT',
  'MEI',
  'TYLER',
  'GRACE',
  'MATEO',
  'ZURI',
  'FRANK',
  'JUNE',
  'OTTO',
  'PIA',
];
const SKIN = ['#F1C7A5', '#D9A07A', '#A86B45', '#6E4329', '#F3D2B8'],
  HAIR = ['#2B1B12', '#5A3A22', '#C9A15A', '#111', '#8B3A1A'];
/* 4-4-2, as fractions of the half the team defends (x from own goal, y across) */
const FORM = [
  ['G', 0.03, 0.5],
  ['D', 0.2, 0.14],
  ['D', 0.17, 0.38],
  ['D', 0.17, 0.62],
  ['D', 0.2, 0.86],
  ['M', 0.4, 0.13],
  ['M', 0.37, 0.38],
  ['M', 0.37, 0.62],
  ['M', 0.4, 0.87],
  ['F', 0.55, 0.4],
  ['F', 0.55, 0.6],
];
const LSJ = (k, d) => ({
  get() {
    return Saved.json(k, d());
  },
  set(o) {
    Saved.set(k, JSON.stringify(o));
  },
});
/*ART*/
const RSART = {
  faces: 'gi/8fbe60251db8a9.png?v=1',
  crowd: 'gi/881328b054fed7.png?v=1',
  trophy: 'gi/f5e58936fe197e.png?v=1',
  goal: 'gi/680616859da231.png?v=1',
};
const RSIMG = {};
Object.keys(RSART).forEach(k => {
  try {
    const i = new Image();
    i.src = RSART[k];
    RSIMG[k] = i;
  } catch (e) {
    report(e);
  }
});
const rsImg = k => {
  const i = RSIMG[k];
  return i && i.complete && i.naturalWidth ? i : null;
};
const TIPK = LSJ('gn-rs-tips', () => ({})),
  WXK = LSJ('gn-rs-wx', () => ({ w: 'random' })),
  KITK = LSJ('gn-rs-kit', () => ({ k: 0 })),
  RECK = LSJ('gn-rs-rec', () => ({}));
const wxPick = w => {
  w = w || WXK.get().w || 'random';
  if (w !== 'random') return w;
  const r = rnd0();
  return r < 0.5 ? 'clear' : r < 0.67 ? 'rain' : r < 0.84 ? 'snow' : 'night';
};
let gnFxS = (n, o) => {
    gnFx(n, o);
  },
  HAP = k => {
    gnImpact && gnImpact(k);
  };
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
const abbr = n =>
  String(n || 'YOU')
    .replace(/[^A-Za-z ]/g, '')
    .trim()
    .slice(0, 3)
    .toUpperCase() || 'YOU';
const dirOf = (S, t) => ((t === 0) === (S.half === 1) ? 1 : -1),
  goalX = (S, t) => (dirOf(S, t) > 0 ? L : 0);
const VWm = S => S.FBW / S.PPM;
const HOME = (S, p, bx, by, A) => {
  const d = dirOf(S, p.t),
    own = d > 0 ? 0 : L;
  if (p.r === 'G') return [own + d * p.fx0 * L, p.fy0 * WD];
  const att = p.t === A;
  let hx =
      bx -
      d * (att ? 3 : 13) +
      d * (p.fx0 - 0.37) * L * 0.72 +
      (att ? d * (p.r === 'F' ? 9 : p.r === 'M' ? 3 : -2) : 0),
    hy = MID + (p.fy0 - 0.5) * WD * 0.74 + (by - MID) * 0.38;
  if (d > 0) hx = Math.max(hx, own + 5 + p.fx0 * 20);
  else hx = Math.min(hx, own - 5 - p.fx0 * 20);
  return [clamp(hx, 3, L - 3), clamp(hy, 3, WD - 3)];
};
Z.title = 'Retro Soccer';
try {
  G.soccer.title = 'Retro Soccer';
  G.soccer.blurb = 'Retro Goal style. Pass, shoot, slide tackle. Play a season or live.';
} catch (e) {
  report(e);
}
Z.how =
  'Turn your phone sideways. One chance at a time. Attacking: drag anywhere to aim (longer = harder), let go to pass or shoot; double tap for a quick shot; a quick swipe dribbles. Defending: drag to run, flick at the ball to slide tackle (not from behind!). Free kicks, corners and penalties use the same drag.';
Z.rules = [
  'Turn your phone sideways.',
  'Matches are highlights: about 5 chances each. The clock jumps between them.',
  'Attacking: drag anywhere to aim. The dotted line shows where the ball goes; a longer drag kicks harder. Let go to pass or shoot.',
  'Double tap for a quick shot. A short quick swipe dribbles past a man.',
  'Time slows while you aim, but defenders still close in.',
  'Defending: you control the yellow-ringed player. Drag to run, flick toward the ball to slide tackle. Tackles from behind are fouls (yellow, then red).',
  'Fouls in the box are penalties. Drag to aim the kick; as keeper, tap the side to dive.',
  'Live: both phones at once. Whoever has the chance attacks, the other defends. A tie goes to penalties.',
  'Weather: rain makes the ball skid, snow slows everyone, night uses floodlights.',
];
/* sprites */
const SC = {};
function spr(kit, sk, hr, fr, flip, gk) {
  const key = kit.join() + sk + hr + fr + (flip ? 1 : 0) + (gk ? 1 : 0);
  if (SC[key]) return SC[key];
  const o = document.createElement('canvas');
  o.width = 8;
  o.height = 14;
  const c = o.getContext('2d');
  const px = (x, y, col, w, h) => {
    c.fillStyle = col;
    c.fillRect(flip ? 8 - x - (w || 1) : x, y, w || 1, h || 1);
  };
  const sh = gk ? '#2E2E2E' : kit[0],
    st = gk ? '#2E2E2E' : kit[1],
    so = gk ? '#2E2E2E' : kit[2];
  px(2, 0, hr, 4, 1);
  px(2, 1, hr, 1, 1);
  px(3, 1, sk, 3, 2);
  px(2, 2, sk, 1, 1);
  px(5, 1, hr, 1, 1);
  px(2, 3, sh, 4, 4);
  px(3, 3, gk ? '#555' : kit[1], 2, 1);
  px(1, 4, fr === 2 ? sk : sh, 1, 2);
  px(6, 4, fr === 1 ? sk : sh, 1, 2);
  px(1, 6, sk);
  px(6, 6, sk);
  px(4, 3, 'rgba(0,0,0,.15)');
  px(2, 7, st, 4, 2);
  if (fr === 0) {
    px(2, 9, sk, 1, 2);
    px(5, 9, sk, 1, 2);
    px(2, 11, so, 1, 2);
    px(5, 11, so, 1, 2);
    px(2, 13, '#111', 2, 1);
    px(5, 13, '#111', 2, 1);
  } else if (fr === 1) {
    px(2, 9, sk, 1, 2);
    px(5, 9, sk, 1, 1);
    px(6, 10, so, 1, 2);
    px(1, 11, so, 1, 2);
    px(1, 13, '#111', 2, 1);
    px(6, 12, '#111', 2, 1);
  } else {
    px(5, 9, sk, 1, 2);
    px(2, 9, sk, 1, 1);
    px(1, 10, so, 1, 2);
    px(6, 11, so, 1, 2);
    px(6, 13, '#111', 2, 1);
    px(1, 12, '#111', 2, 1);
  }
  return (SC[key] = o);
}
/* pitch cache */
let PC = null,
  PCk = '';
function pitch(PPM) {
  const key = PPM.toFixed(2) + (rsImg('crowd') ? 'c' : '');
  if (PC && PCk === key) return PC;
  PCk = key;
  const w = Math.round((L + 2 * MX) * PPM),
    h = Math.round((WD + 2 * MY) * PPM * SQ),
    o = document.createElement('canvas');
  o.width = w;
  o.height = h;
  const c = o.getContext('2d');
  c.imageSmoothingEnabled = false;
  const X = x => Math.round((x + MX) * PPM),
    Y = y => Math.round((y + MY) * PPM * SQ);
  c.fillStyle = '#2E8F1E';
  c.fillRect(0, 0, w, h);
  c.save();
  c.beginPath();
  c.rect(X(-7), Y(-2.2), X(L + 7) - X(-7), Y(WD + 3) - Y(-2.2));
  c.clip();
  for (let r = 80, i = 0; r > 0; r -= 4.4, i++) {
    c.fillStyle = i % 2 ? '#3FAE29' : '#48BC30';
    c.beginPath();
    c.ellipse(X(L / 2), Y(MID), r * PPM, r * PPM * SQ, 0, 0, 7);
    c.fill();
  }
  c.restore();
  /* crowd and ad boards along the far touchline */
  c.fillStyle = '#5B4636';
  c.fillRect(0, 0, w, Y(-4.6));
  let s = 11;
  const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const CI = rsImg('crowd');
  if (CI) {
    const hh = Y(-4.6),
      ww = Math.round((CI.width * hh) / CI.height);
    for (let x = 0; x < w; x += ww) c.drawImage(CI, x, 0, ww, hh);
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.fillRect(0, 0, w, hh);
  } else
    for (let y = 2; y < Y(-5.2); y += 3)
      for (let x = y % 6 ? 1 : 0; x < w; x += 3) {
        const r = R();
        c.fillStyle =
          r < 0.16
            ? '#E9E2D0'
            : r < 0.3
              ? '#C0392B'
              : r < 0.42
                ? '#2E5AAC'
                : r < 0.52
                  ? '#F2C14E'
                  : r < 0.62
                    ? '#222'
                    : r < 0.7
                      ? '#E8A0B4'
                      : '#7A6250';
        c.fillRect(x, y, 2, 2);
      }
  c.fillStyle = '#2A2F3A';
  c.fillRect(0, Y(-4.6), w, Y(-2.6) - Y(-4.6));
  for (let x = 0, i = 0; x < w; x += Math.round(16 * PPM), i++) {
    c.fillStyle = i % 2 ? '#C81E3A' : '#1E3A8A';
    c.fillRect(x, Y(-4.4), Math.round(16 * PPM) - 2, Y(-2.8) - Y(-4.4));
    c.font = '6px PS2P';
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    c.fillText(
      i % 3 === 0 ? 'LAVI GAMES' : i % 3 === 1 ? 'GOAL!' : 'PLAY TOGETHER',
      x + 8 * PPM,
      Math.round((Y(-4.4) + Y(-2.8)) / 2) + 1,
    );
  }
  c.fillStyle = '#8A6A4A';
  c.fillRect(0, Y(WD + 3), w, h - Y(WD + 3));
  c.fillStyle = '#2E8F1E';
  c.fillRect(0, Y(WD + 2.2), w, Y(WD + 3) - Y(WD + 2.2));
  /* lines */
  c.strokeStyle = '#F2F7EE';
  c.lineWidth = Math.max(1, Math.round(PPM * 0.14));
  const ln = (a, b, cc, d) => {
    c.beginPath();
    c.moveTo(X(a), Y(b));
    c.lineTo(X(cc), Y(d));
    c.stroke();
  };
  c.strokeRect(X(0), Y(0), X(L) - X(0), Y(WD) - Y(0));
  ln(L / 2, 0, L / 2, WD);
  c.beginPath();
  c.ellipse(X(L / 2), Y(MID), 9.15 * PPM, 9.15 * PPM * SQ, 0, 0, 7);
  c.stroke();
  [
    [0, 1],
    [L, -1],
  ].forEach(([gx, s]) => {
    c.strokeRect(
      Math.min(X(gx), X(gx + s * 16.5)),
      Y(MID - 20.16),
      Math.abs(X(gx + s * 16.5) - X(gx)),
      Y(MID + 20.16) - Y(MID - 20.16),
    );
    c.strokeRect(
      Math.min(X(gx), X(gx + s * 5.5)),
      Y(MID - 9.16),
      Math.abs(X(gx + s * 5.5) - X(gx)),
      Y(MID + 9.16) - Y(MID - 9.16),
    );
    c.fillStyle = '#F2F7EE';
    c.fillRect(X(gx + s * 11) - 1, Y(MID) - 1, 3, 2);
    c.beginPath();
    c.ellipse(
      X(gx + s * 11),
      Y(MID),
      9.15 * PPM,
      9.15 * PPM * SQ,
      0,
      s > 0 ? -0.93 : Math.PI - 0.93,
      s > 0 ? 0.93 : Math.PI + 0.93,
    );
    c.save();
    c.beginPath();
    c.rect(s > 0 ? X(gx + 16.5) : 0, 0, s > 0 ? w : X(gx - 16.5), h);
    c.clip();
    c.beginPath();
    c.ellipse(X(gx + s * 11), Y(MID), 9.15 * PPM, 9.15 * PPM * SQ, 0, 0, 7);
    c.stroke();
    c.restore();
  });
  c.fillStyle = '#F2F7EE';
  c.fillRect(X(L / 2) - 1, Y(MID) - 1, 3, 2);
  [
    [0, 0],
    [L, 0],
    [0, WD],
    [L, WD],
  ].forEach(([x, y]) => {
    c.fillStyle = '#ddd';
    c.fillRect(X(x), Y(y) - Math.round(PPM * 1.3), 1, Math.round(PPM * 1.3));
    c.fillStyle = '#E4002B';
    c.fillRect(X(x) + 1, Y(y) - Math.round(PPM * 1.3), 4, 3);
  });
  return (PC = o);
}
/* state */
