/* ARCADE BATCH D: backyard sports, racing, tennis, boxing */
/* Home Run Derby */
arcDefine('derby', {
  title: 'Home Run Derby',
  blurb: 'Time your swing. Ten pitches. Longest bombs win.',
  c1: '#2D6A4F',
  c2: '#1B4332',
  icon: arcIco(
    '#2D6A4F',
    '<path d="M4 34L19 18 34 34z" fill="#C9A35A"/><path d="M19 22l2 2-2 2-2-2z" fill="#fff"/><path d="M8 10l12 12" stroke="#E8C07D" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="9" r="3" fill="#fff"/>',
  ),
  step(S, dt) {
    if (S.hit) {
      S.hit.t += dt;
      if (S.hit.t > 2.2) {
        const h = S.hit;
        if (h.hr) {
          S.score += h.dist;
          S.hrs++;
        }
        S.hit = null;
        S.pitch = null;
        S.n++;
        S.wait = 1;
        if (S.n >= 10) S.over = true;
      }
      return;
    }
    if (!S.pitch) {
      S.wait -= dt;
      if (S.wait <= 0 && S.n < 10) this.newPitch(S);
      return;
    }
    const P = S.pitch;
    P.t += dt;
    if (P.t > P.dur + 0.45) {
      S.pitch = null;
      S.n++;
      S.wait = 0.9;
      arcPop(S, P.swung ? 'STRIKE' : 'STRIKE (no swing)', 50, S.H * 0.45, '#fff');
      if (S.n >= 10) S.over = true;
    }
  },
});

/* QB Toss (backyard football) */
arcDefine('qb', {
  title: 'QB Toss',
  blurb: 'Lead your receivers. Hit them in stride. 8 throws.',
  c1: '#6A994E',
  c2: '#386641',
  icon: arcIco(
    '#6A994E',
    '<path d="M4 8h30M4 16h30M4 24h30" stroke="#fff" stroke-width=".8" opacity=".6"/><ellipse cx="19" cy="20" rx="7" ry="4.4" fill="#8B4513" transform="rotate(-30 19 20)"/><path d="M16 21l6-3" stroke="#fff" stroke-width=".9"/>',
  ),
  path(R, t, H) {
    const s = R.sp * t,
      turn = 22;
    const Y0 = R.y0;
    if (s < turn) return [R.x0, Y0 - s];
    const k = s - turn,
      dir = R.x0 < 50 ? 1 : R.x0 > 50 ? -1 : R.route % 2 ? 1 : -1;
    switch (R.route) {
      case 0:
        return [R.x0, Y0 - s];
      case 1:
        return [R.x0 + dir * k * 0.9, Y0 - turn - k * 0.4];
      case 2:
        return [R.x0 + dir * k * 0.7, Y0 - turn - k * 0.7];
      default:
        return [R.x0 - dir * k * 0.8, Y0 - turn - k * 0.5];
    }
  },
  step(S, dt) {
    const el = S.t - S.p0;
    if (S.res) {
      if (S.t - S.res.t > 1.4) {
        S.n++;
        if (S.n >= 8) S.over = true;
        else this.play(S);
      }
      return;
    }
    if (el < 0.6) return;
    S.rec.forEach(R => {
      R.t = el - 0.6;
      const [x, y] = this.path(R, R.t, S.H);
      R.x = x;
      R.y = y;
    });
    S.def.forEach((D, i) => {
      const R = S.rec[i],
        dx = R.x - D.x,
        dy = R.y - 6 - D.y,
        d = Math.hypot(dx, dy) || 1;
      D.x += (dx / d) * D.sp * dt;
      D.y += (dy / d) * D.sp * dt;
    });
    const B = S.ball;
    if (B) {
      B.t += dt;
      if (B.t >= B.dur) {
        let best = null,
          bd = 6;
        S.rec.forEach(R => {
          const d = Math.hypot(R.x - B.tx, R.y - B.ty);
          if (d < bd) {
            bd = d;
            best = R;
          }
        });
        let dd = 99;
        S.def.forEach(D => {
          dd = Math.min(dd, Math.hypot(D.x - B.tx, D.y - B.ty));
        });
        if (best && dd > bd + 1) {
          const yds = Math.max(1, Math.round((S.los - B.ty) / 2.2)),
            td = B.ty < S.H * 0.16,
            pts = yds + (td ? 50 : 0);
          S.score += pts;
          S.res = { t: S.t, txt: td ? `TOUCHDOWN! +${pts}` : `CATCH! +${pts}`, ok: 1 };
          try {
            gnFx(td ? 'clunk' : 'thup');
            gnImpact(td ? 'win' : 'light');
          } catch (e) {
            report(e);
          }
        } else {
          S.res = { t: S.t, txt: dd < 6 ? 'BROKEN UP!' : 'INCOMPLETE', ok: 0 };
          try {
            gnFx('thunk', { pitch: 0.7 });
          } catch (e) {
            report(e);
          }
        }
        arcPop(S, S.res.txt, 50, S.H * 0.4, S.res.ok ? '#FFD60A' : '#fff', true);
      }
    } else if (el > 5.5) {
      S.res = { t: S.t, txt: 'SACKED!', ok: 0 };
      arcPop(S, 'SACKED!', 50, S.H * 0.4, '#fff', true);
    }
  },
});

/* Backyard Soccer (dribble past defenders, then shoot) */
arcDefine('soccer', {
  title: 'Backyard Soccer',
  blurb: 'Dribble past defenders, then bury it. 75 seconds.',
  c1: '#38B000',
  c2: '#007200',
  icon: arcIco(
    '#38B000',
    '<rect x="9" y="5" width="20" height="9" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="19" cy="27" r="5" fill="#fff"/><path d="M19 24l2.4 1.8-1 2.8h-2.8l-1-2.8z" fill="#1E2233"/>',
  ),
  attack(S) {
    const r = S.rnd;
    S.px = 50;
    S.dist = 0;
    S.len = 140 + S.att * 20;
    S.sp = 34 + S.att * 5;
    S.defs = [];
    for (let d = 30; d < S.len - 25; d += 16 + r() * 12)
      S.defs.push({ d, x: 15 + r() * 70, vx: (r() - 0.5) * (10 + S.att * 4) });
    S.coins = [];
    for (let d = 20; d < S.len - 20; d += 9) if (r() < 0.5) S.coins.push({ d, x: 15 + r() * 70 });
    S.shoot = 0;
    S.shot = null;
    S.gk = { x: 50, dir: 1 };
    S.tackled = 0;
  },
});

/* Retro Bowl / Retro Goal */
const PX = (() => {
  const IC = {};
  const im = k => {
    if (!IC[k]) {
      IC[k] = __gip(k);
    }
    const i = IC[k];
    return i.complete && i.naturalWidth ? i : null;
  };
  const spr = (c, k, x, y, h, flip) => {
    const i = im(k);
    if (!i) return;
    const w = (h * i.naturalWidth) / i.naturalHeight;
    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    if (flip) {
      c.translate(x, 0);
      c.scale(-1, 1);
      c.drawImage(i, -w / 2, y - h, w, h);
    } else c.drawImage(i, x - w / 2, y - h, w, h);
    c.restore();
  };
  const TC = {};
  function text(c, str, x, y, size, col, al) {
    str = String(str).toUpperCase();
    const key = str + '|' + col;
    let o = TC[key];
    if (!o) {
      o = document.createElement('canvas');
      const g = o.getContext('2d');
      g.font = '900 8px "Courier New",monospace';
      const w = Math.ceil(g.measureText(str).width) + 4;
      o.width = w;
      o.height = 12;
      g.font = '900 8px "Courier New",monospace';
      g.textBaseline = 'middle';
      g.fillStyle = '#000';
      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
        [1, 1],
      ])
        g.fillText(str, 2 + dx, 6 + dy);
      g.fillStyle = col;
      g.fillText(str, 2, 6);
      const d = g.getImageData(0, 0, o.width, o.height);
      for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0;
      g.putImageData(d, 0, 0);
      TC[key] = o;
    }
    const s = size / 8,
      w = o.width * s;
    c.save();
    c.imageSmoothingEnabled = false;
    c.drawImage(o, al === 'l' ? x : al === 'r' ? x - w : x - w / 2, y - 6 * s, w, 12 * s);
    c.restore();
  }
  function banner(c, str, y, col, bg) {
    const w = Math.min(92, str.length * 5 + 12);
    c.fillStyle = '#000';
    c.fillRect(50 - w / 2 - 1, y - 6, w + 2, 12);
    c.fillStyle = bg || '#1B1A3A';
    c.fillRect(50 - w / 2, y - 5, w, 10);
    c.fillStyle = 'rgba(255,255,255,.18)';
    c.fillRect(50 - w / 2, y - 5, w, 1.2);
    text(c, str, 50, y, 7, col || '#FFD21F');
  }
  return { im, spr, text, banner };
})();

/* QB Toss: Retro Bowl */
(() => {
  const Q = ARC.qb;
  if (!Q) return;
})();

/* Backyard Soccer: Retro Goal */
(() => {
  const Z = ARC.soccer;
  if (!Z) return;
})();
