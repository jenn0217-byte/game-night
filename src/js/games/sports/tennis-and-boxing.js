/* Tennis Rally */
arcDefine('tennis', {
  title: 'Tennis Rally',
  blurb: 'Time your swing, aim for the corners. Three lives.',
  c1: '#80B918',
  c2: '#2B9348',
  icon: arcIco(
    '#2B9348',
    '<path d="M8 4h22l6 30H2z" fill="#4A9E3F"/><path d="M19 4v30M5 19h28" stroke="#fff" stroke-width=".8"/><circle cx="26" cy="12" r="2.6" fill="#E9FF70"/><ellipse cx="12" cy="27" rx="4" ry="5" fill="none" stroke="#FF2D87" stroke-width="1.4"/>',
  ),
  serve(S) {
    S.ball = { dir: 1, x0: S.cpu, tx: 30 + S.rnd() * 40, t: 0, dur: S.score > 0 ? 1.5 : 1.9, hit: 0 };
    S.rally = 0;
    S.wait = 0;
  },
  geo(S, u) {
    /* u 0 far baseline, 1 near */ const H = S.H,
      top = H * 0.2,
      bot = H * 0.86,
      y = top + (bot - top) * u,
      w = 0.55 + 0.45 * u;
    return { y, w };
  },
});

/* Boxing */
arcDefine('boxing', {
  title: 'Boxing',
  blurb: 'Dodge the big swings, counter when they miss. Knock them out!',
  c1: '#D00000',
  c2: '#370617',
  icon: arcIco(
    '#D00000',
    '<circle cx="19" cy="14" r="8" fill="#FFE0B8"/><circle cx="16" cy="13" r="1" fill="#333"/><circle cx="22" cy="13" r="1" fill="#333"/><ellipse cx="9" cy="27" rx="6" ry="5" fill="#FF2D87"/><ellipse cx="29" cy="27" rx="6" ry="5" fill="#3D7BFF"/>',
  ),
  foe(S) {
    S.f = {
      hp: 60 + S.lvl * 25,
      st: 'idle',
      t: 1.2,
      side: 0,
      open: 0,
      col: ['#3D7BFF', '#2BB673', '#9D4EDD', '#FF9F1C', '#1E2233'][S.lvl % 5],
    };
  },
});

const WII = (() => {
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
  const HAIRC = [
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
  const IC = {};
  const img = k => {
    if (!IC[k]) {
      IC[k] = __gip(k);
    }
    const i = IC[k];
    return i.complete && i.naturalWidth ? i : null;
  };
  const col = p => {
    let c = {};
    try {
      c = CH.get(p) || {};
    } catch (e) {
      report(e);
    }
    return {
      skin: SKIN[c.skin ?? 4] || SKIN[4],
      hair: HAIRC[c.hc ?? 3] || HAIRC[3],
      shirt: CLOTH[c.tc ?? 0] || CLOTH[0],
      pants: PANTS[c.pc ?? 0] || PANTS[0],
    };
  };
  const sh = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16,
      g = (n >> 8) & 255,
      b = n & 255;
    const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  };
  const ball = (c, x, y, r, hex) => {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, sh(hex, 0.45));
    g.addColorStop(0.6, hex);
    g.addColorStop(1, sh(hex, -0.28));
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  const capsule = (c, x, y, w, h, hex) => {
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, sh(hex, 0.25));
    g.addColorStop(0.5, hex);
    g.addColorStop(1, sh(hex, -0.25));
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(x - w / 2, y, w, h, Math.min(w, h) * 0.45);
    c.fill();
  };
  /* h = height. hands: [[dx,dy],...] relative to shoulders (units of h) */
  function back(c, x, y, h, p, o = {}) {
    const C = col(p),
      a = o.alpha ?? 1;
    c.save();
    c.globalAlpha = a;
    c.fillStyle = 'rgba(0,0,0,.22)';
    c.beginPath();
    c.ellipse(x, y, h * 0.2, h * 0.04, 0, 0, 7);
    c.fill();
    const lean = o.lean || 0;
    c.translate(x, y);
    c.rotate(lean);
    c.translate(-x, -y);
    capsule(c, x - h * 0.07, y - h * 0.27, h * 0.1, h * 0.27, C.pants);
    capsule(c, x + h * 0.07, y - h * 0.27, h * 0.1, h * 0.27, C.pants);
    ball(c, x - h * 0.075, y - h * 0.01, h * 0.055, '#3A3A46');
    ball(c, x + h * 0.075, y - h * 0.01, h * 0.055, '#3A3A46');
    capsule(c, x, y - h * 0.6, h * 0.34, h * 0.36, C.shirt);
    const hx = x + (o.headX || 0) * h,
      hy = y - h * 0.78;
    ball(c, hx - h * 0.2, hy + h * 0.01, h * 0.05, C.skin);
    ball(c, hx + h * 0.2, hy + h * 0.01, h * 0.05, C.skin);
    ball(c, hx, hy, h * 0.2, C.skin);
    c.save();
    c.beginPath();
    c.arc(hx, hy, h * 0.205, 0, 7);
    c.clip();
    ball(c, hx, hy - h * 0.04, h * 0.215, C.hair);
    c.restore();
    (
      o.hands || [
        [-0.22, 0.1],
        [0.22, 0.1],
      ]
    ).forEach(([dx, dy], k) => {
      const gx = x + dx * h,
        gy = y - h * 0.58 + dy * h;
      if (o.gloves) ball(c, gx, gy, h * 0.12, k ? '#2E7BFF' : '#E0202E');
      else ball(c, gx, gy, h * 0.06, C.skin);
    });
    c.restore();
  }
  function face(c, p, x, y, w, mood) {
    const im = sfImgBB(p, mood || 'happy');
    if (!im) return;
    const h = (w * im._h) / 200;
    c.drawImage(im, x - w / 2, y - h, w, h);
  }
  function bg(c, H, k, fill) {
    const i = img(k);
    if (!i) {
      c.fillStyle = fill || '#5BB0F0';
      c.fillRect(0, 0, 100, H);
      return { Y: f => f * H };
    }
    const h = (100 * i.naturalHeight) / i.naturalWidth;
    c.drawImage(i, 0, H - h, 100, h);
    return { Y: f => H - h + f * h, h };
  }
  function bigText(c, t, x, y, s, c1, c2) {
    if (/^#(FFD60A|FFE14A|FFB21F)$/i.test(c1) && /^#F0(8A12|5A12)$/i.test(c2)) {
      c1 = '#FF9CC8';
      c2 = '#E0317D';
    }
    c.save();
    c.font = mgFont(s, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineWidth = s * 0.34;
    c.strokeStyle = '#fff';
    c.strokeText(t, x, y);
    c.lineWidth = s * 0.14;
    c.strokeStyle = sh(c2, -0.35);
    c.strokeText(t, x, y);
    const g = c.createLinearGradient(0, y - s / 2, 0, y + s / 2);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    c.fillStyle = g;
    c.fillText(t, x, y);
    c.restore();
  }
  function panel(c, x, y, w, h) {
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.strokeStyle = 'rgba(30,100,200,.55)';
    c.lineWidth = 0.5;
    c.beginPath();
    c.roundRect(x, y, w, h, h * 0.4);
    c.fill();
    c.stroke();
  }
  return { back, face, bg, bigText, panel, ball, col, img };
})();

(() => {
  const D = ARC.derby;
  if (!D) return;
  D.draw = function (c, S, t) {
    const H = S.H,
      B = WII.bg(c, H, 'bg_baseball', '#6FB7EE'),
      Y = B.Y,
      plate = Y(0.83),
      mound = Y(0.565);
    /* scoreboard text */
    const sbx = 50,
      sby = Y(0.385);
    c.save();
    c.font = mgFont(3.6, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#FFD21F';
    const last = S.lastHit;
    c.fillText(
      S.hit && S.hit.t > 1.2
        ? S.hit.hr
          ? 'HOME RUN!'
          : S.hit.dist + ' FT'
        : last
          ? last.hr
            ? last.dist + ' FT HOME RUN'
            : 'LAST: ' + last.dist + ' FT'
          : 'HOME RUN DERBY',
      sbx,
      sby - 2.2,
    );
    c.font = mgFont(2.6, 800);
    c.fillStyle = '#fff';
    c.fillText(`PITCH ${Math.min(10, S.n + 1)} OF 10 · ${S.hrs} HR`, sbx, sby + 2.6);
    c.restore();
    /* pitcher (the other player) */
    const P = S.pitch,
      wind = P && P.t < 0.25;
    WII.face(c, other(me), 50, mound + 1.4, wind ? 7.8 : 7.2, 'happy');
    /* swing guide */
    const gx = 50,
      gy = plate - 5.2;
    c.fillStyle = 'rgba(60,140,255,.18)';
    c.strokeStyle = 'rgba(80,160,255,.85)';
    c.lineWidth = 0.5;
    c.beginPath();
    c.roundRect(gx - 6, gy - 7, 12, 9, 1.5);
    c.fill();
    c.stroke();
    if (P && !P.done) {
      const e = Math.min(1.15, P.t / P.dur),
        ex = Math.pow(e, 1.7),
        y = mound - 4 + (gy - 2 - (mound - 4)) * ex,
        r = 0.45 + ex * 1.9,
        dx = P.kind === 'c' ? Math.sin(e * 3) * 1.6 : 0,
        x = 50 + P.x * ex * 0.6 + dx;
      c.fillStyle = 'rgba(0,0,0,.18)';
      c.beginPath();
      c.ellipse(x, mound + (plate - mound) * ex, r, r * 0.35, 0, 0, 7);
      c.fill();
      WII.ball(c, x, y, r, '#FFFFFF');
      c.strokeStyle = '#E5383B';
      c.lineWidth = 0.18;
      c.beginPath();
      c.arc(x - r * 0.5, y, r * 0.75, -1, 1);
      c.stroke();
      if (e > 0.75 && e < 1.05) {
        c.strokeStyle = 'rgba(255,255,255,' + (1 - Math.abs(e - 0.93) * 6) + ')';
        c.lineWidth = 0.6;
        c.beginPath();
        c.roundRect(gx - 6, gy - 7, 12, 9, 1.5);
        c.stroke();
      }
    }
    if (S.hit) {
      const h = S.hit,
        T2 = h.hr ? 1.7 : 1.3,
        e = Math.min(1, h.t / T2),
        a = (h.ang * Math.PI) / 180,
        d = Math.min(1.08, h.dist / 400),
        x = 50 + Math.sin(a) * d * 40 * e,
        gy2 = gy - (gy - Y(0.42)) * d * e,
        bnc = !h.hr && e >= 1 ? Math.abs(Math.sin((h.t - T2) * 9)) * Math.max(0, 1 - (h.t - T2) * 2.2) * 3 : 0,
        y = gy2 - Math.sin(e * Math.PI) * H * (h.hr ? 0.26 : 0.1) * (0.6 + 0.4 * (h.q || 0.5)) - bnc,
        r = Math.max(0.5, 2.4 * (1 - e * 0.8));
      c.fillStyle = 'rgba(0,0,0,' + (0.28 - 0.15 * e) + ')';
      c.beginPath();
      c.ellipse(x, gy2 + r * 0.6, r * 1.1, r * 0.4, 0, 0, 7);
      c.fill();
      if (!(h.hr && e >= 1)) WII.ball(c, x, y, r, '#FFFFFF');
      else {
        const k = Math.min(1, (h.t - T2) / 0.5);
        c.save();
        c.globalAlpha = 1 - k;
        c.strokeStyle = '#FFE94A';
        c.lineWidth = 0.6;
        for (let i = 0; i < 8; i++) {
          const an = i * 0.785;
          c.beginPath();
          c.moveTo(x + Math.cos(an) * (1 + k * 3), gy2 + Math.sin(an) * (1 + k * 3));
          c.lineTo(x + Math.cos(an) * (2.5 + k * 7), gy2 + Math.sin(an) * (2.5 + k * 7));
          c.stroke();
        }
        c.restore();
      }
      if (h.t > 0.9 && h.hr) WII.bigText(c, 'Home Run!', 50, H * 0.24, 10, '#FFB21F', '#F05A12');
      else if (h.t > 0.9) WII.bigText(c, h.dist + ' ft', 50, H * 0.24, 8, '#FFFFFF', '#9BB4D6');
    }
    /* batter from behind */
    const sw0 = S.swingT != null && S.t - S.swingT < 0.8 ? Math.min(1, (S.t - S.swingT) / 0.2) : 0,
      sw = sw0 ? 1 - Math.pow(1 - sw0, 3) : 0,
      base = H - 1,
      bh = Math.min(64, H * 0.36),
      bx = 33;
    if (sw0 > 0 && sw0 < 1) {
      c.save();
      c.strokeStyle = 'rgba(255,255,255,.4)';
      c.lineWidth = 2.4;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(bx + bh * 0.2, base - bh * 0.6, bh * 0.5, -2.5, -2.5 + sw * 4.5);
      c.stroke();
      c.restore();
    }
    const ang = -2.5 - (S.hold ? 0.4 : 0) + sw * 4.5,
      hx = bx + bh * (0.16 + sw * 0.12),
      hy = base - bh * 0.6;
    c.save();
    c.translate(hx, hy);
    c.rotate(ang);
    const bg = c.createLinearGradient(0, -1.5, 0, 1.5);
    bg.addColorStop(0, '#FFF0A8');
    bg.addColorStop(0.5, '#F2B81C');
    bg.addColorStop(1, '#B07800');
    c.fillStyle = bg;
    c.beginPath();
    c.moveTo(0, -0.9);
    c.lineTo(bh * 0.62, -1.9);
    c.arc(bh * 0.62, 0, 1.9, -Math.PI / 2, Math.PI / 2);
    c.lineTo(0, 0.9);
    c.closePath();
    c.fill();
    c.restore();
    WII.back(c, bx, base, bh, me, {
      hands: [
        [0.16 + sw * 0.12, -0.02],
        [0.2 + sw * 0.12, 0.03],
      ],
      lean: -0.06 + sw * 0.12,
      headX: -0.02,
    });
    /* HUD: balls row, distance */
    WII.panel(c, 4, 15, 46, 6.6);
    for (let i = 0; i < 10; i++) {
      const x = 7.8 + i * 4.2,
        y = 18.3,
        r = 1.5,
        h = (S.log || [])[i];
      if (h === 'hr') {
        c.fillStyle = '#FFC21F';
        c.strokeStyle = '#C27A00';
        c.lineWidth = 0.25;
        c.beginPath();
        for (let j = 0; j < 10; j++) {
          const rr = j % 2 ? 0.8 : 1.8,
            aa = -Math.PI / 2 + (j * Math.PI) / 5;
          c.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr);
        }
        c.closePath();
        c.fill();
        c.stroke();
      } else {
        WII.ball(c, x, y, r, h === 'out' ? '#9AA3B5' : '#FFFFFF');
        c.strokeStyle = 'rgba(0,0,0,.2)';
        c.lineWidth = 0.2;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.stroke();
      }
    }
    WII.panel(c, 62, 15, 34, 6.6);
    c.font = mgFont(3.6, 900);
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    c.fillStyle = '#1E64C8';
    c.fillText(S.score.toLocaleString() + ' ft', 93, 18.4);
    if (!S.n && !P && !S.hit) WII.bigText(c, 'Hold, then let go', 50, H * 0.62, 6, '#FFFFFF', '#BFD7F5');
  };
})();
