/* Tennis Rally */
arcDefine('tennis', {
  title: 'Tennis',
  blurb: 'Swipe to swing. Your player runs to the ball for you.',
  c1: '#80B918',
  c2: '#2B9348',
  icon: arcadeIcon(
    '#2B9348',
    '<path d="M8 4h22l6 30H2z" fill="#4A9E3F"/><path d="M19 4v30M5 19h28" stroke="#fff" stroke-width=".8"/><circle cx="26" cy="12" r="2.6" fill="#E9FF70"/><ellipse cx="12" cy="27" rx="4" ry="5" fill="none" stroke="#FF2D87" stroke-width="1.4"/>',
  ),

  geo(state, u) {
    // u 0 far baseline, 1 near
    const height = state.H,
      top = height * 0.2,
      bot = height * 0.86,
      y = top + (bot - top) * u,
      w = 0.55 + 0.45 * u;
    return { y, w };
  },
});

/* Boxing */
arcDefine('boxing', {
  title: 'Boxing',
  blurb: 'Three rounds. Jab, dodge, block, knock them down.',
  c1: '#D00000',
  c2: '#370617',
  icon: arcadeIcon(
    '#D00000',
    '<circle cx="19" cy="14" r="8" fill="#FFE0B8"/><circle cx="16" cy="13" r="1" fill="#333"/><circle cx="22" cy="13" r="1" fill="#333"/><ellipse cx="9" cy="27" rx="6" ry="5" fill="#FF2D87"/><ellipse cx="29" cy="27" rx="6" ry="5" fill="#3D7BFF"/>',
  ),
  foe(state) {
    state.f = {
      hp: 60 + state.lvl * 25,
      st: 'idle',
      t: 1.2,
      side: 0,
      open: 0,
      col: ['#3D7BFF', '#2BB673', '#9D4EDD', '#FF9F1C', '#1E2233'][state.lvl % 5],
    };
  },
});

const sportsFigures = (() => {
  const SKIN = [
    '#FFEFE4',
    '#FDE2CF',
    '#F7D2B3',
    '#F0C29C',
    '#EDB98A',
    '#DFA676',
    '#D09060',
    '#BC7B4F',
    '#A06640',
    '#8E5A39',
    '#6A3E26',
    '#472A19',
  ];
  const HAIR_COLORS = [
    '#1F1A17',
    '#3A2418',
    '#4A2E1F',
    '#7B4A2A',
    '#9B5B32',
    '#B5763C',
    '#E0B46A',
    '#F3DD9A',
    '#C2452D',
    '#E2683A',
    '#A3A3A8',
    '#F4F4F4',
    '#EE73AC',
    '#B04A8C',
    '#7064E0',
    '#36A7C9',
    '#2DBE8C',
  ];
  const CLOTH = [
    '#FF4F8B',
    '#FF8FB8',
    '#C9302C',
    '#FF7A3D',
    '#FFC93C',
    '#2DBE8C',
    '#0E8F6E',
    '#7FB8E6',
    '#3D7BFF',
    '#2F3D63',
    '#8B5CF6',
    '#C3A6FF',
    '#8B5A3C',
    '#E8D9C0',
    '#F4F4F4',
    '#6B7189',
    '#1E2233',
  ];
  const PANTS = [
    '#2F3D63',
    '#3B6E9E',
    '#7FB8E6',
    '#1E2233',
    '#6B7189',
    '#8B5A3C',
    '#C9B79C',
    '#FF8FB8',
    '#2DBE8C',
    '#C9302C',
  ];
  const sportsPictures = {};
  const img = k => {
    if (!sportsPictures[k]) {
      sportsPictures[k] = gamePicture(k);
    }
    const i = sportsPictures[k];
    return i.complete && i.naturalWidth ? i : null;
  };
  const col = p => {
    let c = {};
    attempt(() => (c = CH.get(p) || {}));
    return {
      skin: SKIN[c.skin ?? 4] || SKIN[4],
      hair: HAIR_COLORS[c.hc ?? 3] || HAIR_COLORS[3],
      shirt: CLOTH[c.tc ?? 0] || CLOTH[0],
      pants: PANTS[c.pc ?? 0] || PANTS[0],
    };
  };
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16,
      g = (n >> 8) & 255,
      b = n & 255;
    const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  };
  const ball = (ctx, x, y, r, hex) => {
    const gradient = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gradient.addColorStop(0, shade(hex, 0.45));
    gradient.addColorStop(0.6, hex);
    gradient.addColorStop(1, shade(hex, -0.28));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  };
  const capsule = (ctx, x, y, w, h, hex) => {
    const gradient = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    gradient.addColorStop(0, shade(hex, 0.25));
    gradient.addColorStop(0.5, hex);
    gradient.addColorStop(1, shade(hex, -0.25));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y, w, h, Math.min(w, h) * 0.45);
    ctx.fill();
  };
  /* h = height. hands: [[dx,dy],...] relative to shoulders (units of h) */
  function back(ctx, x, y, h, p, options = {}) {
    const colors = col(p),
      alpha = options.alpha ?? 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, h * 0.2, h * 0.04, 0, 0, 7);
    ctx.fill();
    const lean = options.lean || 0;
    ctx.translate(x, y);
    ctx.rotate(lean);
    ctx.translate(-x, -y);
    capsule(ctx, x - h * 0.07, y - h * 0.27, h * 0.1, h * 0.27, colors.pants);
    capsule(ctx, x + h * 0.07, y - h * 0.27, h * 0.1, h * 0.27, colors.pants);
    ball(ctx, x - h * 0.075, y - h * 0.01, h * 0.055, '#3A3A46');
    ball(ctx, x + h * 0.075, y - h * 0.01, h * 0.055, '#3A3A46');
    capsule(ctx, x, y - h * 0.6, h * 0.34, h * 0.36, colors.shirt);
    const hx = x + (options.headX || 0) * h,
      hy = y - h * 0.78;
    ball(ctx, hx - h * 0.2, hy + h * 0.01, h * 0.05, colors.skin);
    ball(ctx, hx + h * 0.2, hy + h * 0.01, h * 0.05, colors.skin);
    ball(ctx, hx, hy, h * 0.2, colors.skin);
    ctx.save();
    ctx.beginPath();
    ctx.arc(hx, hy, h * 0.205, 0, 7);
    ctx.clip();
    ball(ctx, hx, hy - h * 0.04, h * 0.215, colors.hair);
    ctx.restore();
    (
      options.hands || [
        [-0.22, 0.1],
        [0.22, 0.1],
      ]
    ).forEach(([dx, dy], k) => {
      const gx = x + dx * h,
        gy = y - h * 0.58 + dy * h;
      if (options.gloves) ball(ctx, gx, gy, h * 0.12, k ? '#2E7BFF' : '#E0202E');
      else ball(ctx, gx, gy, h * 0.06, colors.skin);
    });
    ctx.restore();
  }
  function face(c, p, x, y, w, mood) {
    const im = snowballKidPicture(p, mood || 'happy');
    if (!im) return;
    const h = (w * im._h) / 200;
    c.drawImage(im, x - w / 2, y - h, w, h);
  }
  function bg(ctx, H, k, fill) {
    const i = img(k);
    if (!i) {
      ctx.fillStyle = fill || '#5BB0F0';
      ctx.fillRect(0, 0, 100, H);
      return { Y: f => f * H };
    }
    const h = (100 * i.naturalHeight) / i.naturalWidth;
    ctx.drawImage(i, 0, H - h, 100, h);
    return { Y: f => H - h + f * h, h };
  }
  function bigText(ctx, t, x, y, s, c1, c2) {
    if (/^#(FFD60A|FFE14A|FFB21F)$/i.test(c1) && /^#F0(8A12|5A12)$/i.test(c2)) {
      c1 = '#FF9CC8';
      c2 = '#E0317D';
    }
    ctx.save();
    ctx.font = golfFont(s, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = s * 0.34;
    ctx.strokeStyle = '#fff';
    ctx.strokeText(t, x, y);
    ctx.lineWidth = s * 0.14;
    ctx.strokeStyle = shade(c2, -0.35);
    ctx.strokeText(t, x, y);
    const gradient = ctx.createLinearGradient(0, y - s / 2, 0, y + s / 2);
    gradient.addColorStop(0, c1);
    gradient.addColorStop(1, c2);
    ctx.fillStyle = gradient;
    ctx.fillText(t, x, y);
    ctx.restore();
  }
  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.strokeStyle = 'rgba(30,100,200,.55)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h * 0.4);
    ctx.fill();
    ctx.stroke();
  }
  return { back, face, bg, bigText, panel, ball, col, img };
})();

(() => {
  const derby = ARC.derby;
  if (!derby) return;
})();
