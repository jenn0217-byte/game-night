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
  GHOST_KEY = 2.44,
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
  attempt(() => {
    const image = new Image();
    image.src = RSART[k];
    RSIMG[k] = image;
  });
});
const rsImg = k => {
  const i = RSIMG[k];
  return i && i.complete && i.naturalWidth ? i : null;
};
const TIPK = LSJ('gn-rs-tips', () => ({})),
  weatherChoice = LSJ('gn-rs-wx', () => ({ w: 'random' })),
  KITK = LSJ('gn-rs-kit', () => ({ k: 0 })),
  RECK = LSJ('gn-rs-rec', () => ({}));
const pickWeather = w => {
  w = w || weatherChoice.get().w || 'random';
  if (w !== 'random') return w;
  const r = rnd0();
  return r < 0.5 ? 'clear' : r < 0.67 ? 'rain' : r < 0.84 ? 'snow' : 'night';
};
let playMatchEffect = (n, o) => {
    playEffect(n, o);
  },
  HAP = k => {
    hitFeel && hitFeel(k);
  };
const geo = state => {
  if (innerWidth > innerHeight) {
    let vis = state.H;
    attempt(() => {
      const canvas = document.getElementById('arccv');
      vis = Math.min(state.H, (innerHeight - canvas.getBoundingClientRect().top) / ARS.k);
    });
    const k = vis / 100;
    return { rot: 0, W: 100 / k, k };
  }
  return { rot: 1, W: state.H, k: 1 };
};
const toL = (state, p) => {
  const geometry = geo(state);
  return geometry.rot ? { x: p.y, y: 100 - p.x } : { x: p.x / geometry.k, y: p.y / geometry.k };
};
const T = (ctx, s, x, y, sz, col, al, sh) => {
  ctx.font = `${sz}px PS2P`;
  ctx.textAlign = al || 'left';
  ctx.textBaseline = 'middle';
  if (sh) {
    ctx.fillStyle = sh;
    ctx.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
  }
  ctx.fillStyle = col;
  ctx.fillText(s, Math.round(x), Math.round(y));
};
const abbr = n =>
  String(n || 'YOU')
    .replace(/[^A-Za-z ]/g, '')
    .trim()
    .slice(0, 3)
    .toUpperCase() || 'YOU';
const dirOf = (state, attacking) => ((attacking === 0) === (state.half === 1) ? 1 : -1),
  goalX = (state, attacking) => (dirOf(state, attacking) > 0 ? L : 0);
const VWm = state => state.FBW / state.PPM;
const HOME = (state, player, bx, by, attacking) => {
  const direction = dirOf(state, player.t),
    own = direction > 0 ? 0 : L;
  if (player.r === 'G') return [own + direction * player.fx0 * L, player.fy0 * WD];
  const att = player.t === attacking;
  let hx =
      bx -
      direction * (att ? 3 : 13) +
      direction * (player.fx0 - 0.37) * L * 0.72 +
      (att ? direction * (player.r === 'F' ? 9 : player.r === 'M' ? 3 : -2) : 0),
    hy = MID + (player.fy0 - 0.5) * WD * 0.74 + (by - MID) * 0.38;
  if (direction > 0) hx = Math.max(hx, own + 5 + player.fx0 * 20);
  else hx = Math.min(hx, own - 5 - player.fx0 * 20);
  return [clamp(hx, 3, L - 3), clamp(hy, 3, WD - 3)];
};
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
function spr(kit, skin, hr, fr, flip, gk) {
  const key = kit.join() + skin + hr + fr + (flip ? 1 : 0) + (gk ? 1 : 0);
  if (SC[key]) return SC[key];
  const canvas = document.createElement('canvas');
  canvas.width = 8;
  canvas.height = 14;
  const ctx = canvas.getContext('2d');
  const px = (x, y, col, w, h) => {
    ctx.fillStyle = col;
    ctx.fillRect(flip ? 8 - x - (w || 1) : x, y, w || 1, h || 1);
  };
  const sh = gk ? '#2E2E2E' : kit[0],
    st = gk ? '#2E2E2E' : kit[1],
    socks = gk ? '#2E2E2E' : kit[2];
  px(2, 0, hr, 4, 1);
  px(2, 1, hr, 1, 1);
  px(3, 1, skin, 3, 2);
  px(2, 2, skin, 1, 1);
  px(5, 1, hr, 1, 1);
  px(2, 3, sh, 4, 4);
  px(3, 3, gk ? '#555' : kit[1], 2, 1);
  px(1, 4, fr === 2 ? skin : sh, 1, 2);
  px(6, 4, fr === 1 ? skin : sh, 1, 2);
  px(1, 6, skin);
  px(6, 6, skin);
  px(4, 3, 'rgba(0,0,0,.15)');
  px(2, 7, st, 4, 2);
  if (fr === 0) {
    px(2, 9, skin, 1, 2);
    px(5, 9, skin, 1, 2);
    px(2, 11, socks, 1, 2);
    px(5, 11, socks, 1, 2);
    px(2, 13, '#111', 2, 1);
    px(5, 13, '#111', 2, 1);
  } else if (fr === 1) {
    px(2, 9, skin, 1, 2);
    px(5, 9, skin, 1, 1);
    px(6, 10, socks, 1, 2);
    px(1, 11, socks, 1, 2);
    px(1, 13, '#111', 2, 1);
    px(6, 12, '#111', 2, 1);
  } else {
    px(5, 9, skin, 1, 2);
    px(2, 9, skin, 1, 1);
    px(1, 10, socks, 1, 2);
    px(6, 11, socks, 1, 2);
    px(6, 13, '#111', 2, 1);
    px(1, 12, '#111', 2, 1);
  }
  return (SC[key] = canvas);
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
    canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const toScreenX = x => Math.round((x + MX) * PPM),
    toY = y => Math.round((y + MY) * PPM * SQ);
  ctx.fillStyle = '#2E8F1E';
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(toScreenX(-7), toY(-2.2), toScreenX(L + 7) - toScreenX(-7), toY(WD + 3) - toY(-2.2));
  ctx.clip();
  for (let r = 80, i = 0; r > 0; r -= 4.4, i++) {
    ctx.fillStyle = i % 2 ? '#3FAE29' : '#48BC30';
    ctx.beginPath();
    ctx.ellipse(toScreenX(L / 2), toY(MID), r * PPM, r * PPM * SQ, 0, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  /* crowd and ad boards along the far touchline */
  ctx.fillStyle = '#5B4636';
  ctx.fillRect(0, 0, w, toY(-4.6));
  let s = 11;
  const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const plainClearInterval = rsImg('crowd');
  if (plainClearInterval) {
    const hh = toY(-4.6),
      ww = Math.round((plainClearInterval.width * hh) / plainClearInterval.height);
    for (let x = 0; x < w; x += ww) ctx.drawImage(plainClearInterval, x, 0, ww, hh);
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.fillRect(0, 0, w, hh);
  } else
    for (let y = 2; y < toY(-5.2); y += 3)
      for (let x = y % 6 ? 1 : 0; x < w; x += 3) {
        const r = R();
        ctx.fillStyle =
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
        ctx.fillRect(x, y, 2, 2);
      }
  ctx.fillStyle = '#2A2F3A';
  ctx.fillRect(0, toY(-4.6), w, toY(-2.6) - toY(-4.6));
  for (let x = 0, i = 0; x < w; x += Math.round(16 * PPM), i++) {
    ctx.fillStyle = i % 2 ? '#C81E3A' : '#1E3A8A';
    ctx.fillRect(x, toY(-4.4), Math.round(16 * PPM) - 2, toY(-2.8) - toY(-4.4));
    ctx.font = '6px PS2P';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText(
      i % 3 === 0 ? 'LAVI GAMES' : i % 3 === 1 ? 'GOAL!' : 'PLAY TOGETHER',
      x + 8 * PPM,
      Math.round((toY(-4.4) + toY(-2.8)) / 2) + 1,
    );
  }
  ctx.fillStyle = '#8A6A4A';
  ctx.fillRect(0, toY(WD + 3), w, h - toY(WD + 3));
  ctx.fillStyle = '#2E8F1E';
  ctx.fillRect(0, toY(WD + 2.2), w, toY(WD + 3) - toY(WD + 2.2));
  /* lines */
  ctx.strokeStyle = '#F2F7EE';
  ctx.lineWidth = Math.max(1, Math.round(PPM * 0.14));
  const ln = (a, b, cc, d) => {
    ctx.beginPath();
    ctx.moveTo(toScreenX(a), toY(b));
    ctx.lineTo(toScreenX(cc), toY(d));
    ctx.stroke();
  };
  ctx.strokeRect(toScreenX(0), toY(0), toScreenX(L) - toScreenX(0), toY(WD) - toY(0));
  ln(L / 2, 0, L / 2, WD);
  ctx.beginPath();
  ctx.ellipse(toScreenX(L / 2), toY(MID), 9.15 * PPM, 9.15 * PPM * SQ, 0, 0, 7);
  ctx.stroke();
  [
    [0, 1],
    [L, -1],
  ].forEach(([gx, side]) => {
    ctx.strokeRect(
      Math.min(toScreenX(gx), toScreenX(gx + side * 16.5)),
      toY(MID - 20.16),
      Math.abs(toScreenX(gx + side * 16.5) - toScreenX(gx)),
      toY(MID + 20.16) - toY(MID - 20.16),
    );
    ctx.strokeRect(
      Math.min(toScreenX(gx), toScreenX(gx + side * 5.5)),
      toY(MID - 9.16),
      Math.abs(toScreenX(gx + side * 5.5) - toScreenX(gx)),
      toY(MID + 9.16) - toY(MID - 9.16),
    );
    ctx.fillStyle = '#F2F7EE';
    ctx.fillRect(toScreenX(gx + side * 11) - 1, toY(MID) - 1, 3, 2);
    ctx.beginPath();
    ctx.ellipse(
      toScreenX(gx + side * 11),
      toY(MID),
      9.15 * PPM,
      9.15 * PPM * SQ,
      0,
      side > 0 ? -0.93 : Math.PI - 0.93,
      side > 0 ? 0.93 : Math.PI + 0.93,
    );
    ctx.save();
    ctx.beginPath();
    ctx.rect(side > 0 ? toScreenX(gx + 16.5) : 0, 0, side > 0 ? w : toScreenX(gx - 16.5), h);
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(toScreenX(gx + side * 11), toY(MID), 9.15 * PPM, 9.15 * PPM * SQ, 0, 0, 7);
    ctx.stroke();
    ctx.restore();
  });
  ctx.fillStyle = '#F2F7EE';
  ctx.fillRect(toScreenX(L / 2) - 1, toY(MID) - 1, 3, 2);
  [
    [0, 0],
    [L, 0],
    [0, WD],
    [L, WD],
  ].forEach(([x, y]) => {
    ctx.fillStyle = '#ddd';
    ctx.fillRect(toScreenX(x), toY(y) - Math.round(PPM * 1.3), 1, Math.round(PPM * 1.3));
    ctx.fillStyle = '#E4002B';
    ctx.fillRect(toScreenX(x) + 1, toY(y) - Math.round(PPM * 1.3), 4, 3);
  });
  return (PC = canvas);
}
/* state */
