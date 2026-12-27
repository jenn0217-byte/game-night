/* Sky Hopper */
arcDefine('hopper', {
  title: 'Sky Hopper',
  blurb: 'Bounce up the grassy ledges. Don’t fall.',
  c1: '#7FB8FF',
  c2: '#3D62D8',
  icon: arcIco(
    '#5B8DFF',
    '<ellipse cx="13" cy="28" rx="7" ry="3" fill="#fff"/><ellipse cx="26" cy="17" rx="7" ry="3" fill="#fff"/><ellipse cx="17" cy="9" rx="6" ry="2.6" fill="#FFD60A"/><circle cx="26" cy="10" r="3.4" fill="#FF7DB8"/>',
  ),
});

(() => {
  const D = ARC.hopper;
  if (!D) return;

  D.rules = [
    'Highest climb wins',
    'You bounce automatically. Slide left or right to steer; go off one side to come in the other.',
    'Green pads are solid. Blue ones slide. Brown ones crumble when you land.',
    'Springs launch you extra high.',
    'Land on a monster to stomp it. Touch it any other way and it’s over.',
  ];
})();
/*
 * Sky Hopper v3: fewer pads that never overlap, spacing widens slowly but always reachable, bigger
 * pup with a halo, clean top bar with a big height number, best-height lines (yours and the other
 * player's), pad types added gradually (moving, crumbling, vanishing), springs, propeller hat and
 * jetpack, stomp or shoot monsters (tap to shoot).
 */
(() => {
  const D = ARC.hopper;
  if (!D) return;
  const IC = {},
    im = k => {
      if (!IC[k]) {
        IC[k] = __gip(k);
      }
      const i = IC[k];
      return i.complete && i.naturalWidth ? i : null;
    };
  const spr = (c, k, x, y, w, flip) => {
    const i = im(k);
    if (!i) return;
    const h = (w * i.naturalHeight) / i.naturalWidth;
    c.save();
    c.translate(x, y);
    if (flip) c.scale(-1, 1);
    c.drawImage(i, -w / 2, -h, w, h);
    c.restore();
  };
  const PW = 20,
    PUP = 17;
  D.rules = [
    'Highest climb wins',
    'Hold and slide left or right to steer; go off one side to come in the other.',
    'Quick tap to shoot monsters. Landing on top of one stomps it.',
    'Springs, the propeller hat and the jetpack launch you.',
    'Blue pads slide, brown ones crumble, faded ones vanish after one bounce.',
  ];
  try {
  } catch (e) {
    report(e);
  }
  const free = (S, x, y) => !S.cl.some(q => Math.abs(q.y - y) < 8 && Math.abs(q.x - x) < PW + 3);
  function gen(S) {
    while (S.lastY > S.top - 30) {
      const lvl = -S.lastY,
        gap = 11.5 + Math.min(6, lvl / 400) + S.rnd() * 3;
      S.lastY -= gap;
      const y = S.lastY;
      let x = 12 + S.rnd() * 76;
      for (let k = 0; k < 8 && !free(S, x, y); k++) x = 12 + S.rnd() * 76;
      const r = S.rnd();
      let k = 'g';
      if (lvl > 300 && r < Math.min(0.3, 0.08 + lvl / 8000)) k = 'b';
      else if (lvl > 900 && r < Math.min(0.45, 0.3 + lvl / 20000)) k = 'v';
      const q = { x, y, k };
      if (k === 'b') q.vx = (S.rnd() < 0.5 ? -1 : 1) * (9 + Math.min(14, lvl / 180));
      const r2 = S.rnd();
      if (k !== 'v') {
        if (lvl > 40 && r2 < 0.13) q.spr = 1;
        else if (lvl > 350 && r2 < 0.16) q.pu = 'dj_hat';
        else if (lvl > 1400 && r2 < 0.18) q.pu = 'dj_jet';
      }
      if (window.__wkHopGen) __wkHopGen(S, q, gap, lvl);
      S.cl.push(q);
      if (lvl > 500 && S.rnd() < 0.22) {
        const bx = x + (x < 50 ? 1 : -1) * (32 + S.rnd() * 12),
          by = y + gap * 0.5;
        if (bx > 11 && bx < 89 && free(S, bx, by)) S.cl.push({ x: bx, y: by, k: 'r' });
      }
      if (lvl > 600 && S.rnd() < 0.06) {
        const mx = 15 + S.rnd() * 70,
          my = y - gap * 0.5;
        if (!S.cl.some(q => Math.abs(q.y - my) < 9 && Math.abs(q.x - mx) < 20))
          S.mon.push({ x: mx, y: my, k: 'dj_m' + (1 + Math.floor(S.rnd() * 4)), ph: S.rnd() * 6 });
      }
    }
  }
  D.init = function (S) {
    S.p = { x: 50, y: 0, vy: -82, face: 1, fly: 0, fk: null };
    S.top0 = -(S.H || 170) * 0.8;
    S.top = S.top0;
    S.cl = [{ x: 50, y: 6, k: 'g' }];
    S.lastY = 6;
    S.hi = 0;
    S.tx = 50;
    S.mon = [];
    S.shots = [];
    S.hold = null;
    try {
      S.best = +localStorage.getItem('gn-hop-best') || 0;
    } catch (_) {
      S.best = 0;
    }
    try {
      const g = games.find(x => x.id === ARS.gid),
        o = g && g.res && g.res[other(me)];
      S.obest = o ? o.score : 0;
      S.oname = nameOf(other(me));
    } catch (_) {
      S.obest = 0;
    }
    gen(S);
  };
  D.down = function (S, p) {
    S.hold = { t: S.t, x: p.x, y: p.y, mv: 0 };
  };
  D.move = function (S, p) {
    const h = S.hold;
    if (h && Math.abs(p.x - h.x) > 3) h.mv = 1;
    S.tx = p.x;
    if (h) h.x2 = p.x;
  };
  D.up = function (S, p) {
    const h = S.hold;
    S.hold = null;
    if (h && !h.mv && S.t - h.t < 0.22 && !S.over) {
      S.shots.push({ x: S.p.x, y: S.p.y - PUP * 0.8 });
      try {
        gnFx('pop', { pitch: 1.5, vol: 0.4 });
      } catch (e) {
        report(e);
      }
    }
  };
  D.step = function (S, dt) {
    const P = S.p,
      H = S.H;
    if (S.hold && !S.hold.mv && S.t - S.hold.t > 0.15) S.tx = S.hold.x;
    const dx = S.tx - P.x;
    P.face = dx < -1 ? -1 : dx > 1 ? 1 : P.face;
    P.x += dx * Math.min(1, dt * 7);
    if (P.x < 0) P.x += 100;
    if (P.x > 100) P.x -= 100;
    if (P.fly > 0) {
      P.fly -= dt;
      P.vy = P.fk === 'dj_jet' ? -160 : -85;
      if (P.fly <= 0) P.fk = null;
    } else P.vy += 150 * dt;
    const py = P.y;
    P.y += P.vy * dt;
    for (const q of S.cl) {
      if (q.k === 'b' && q.vx) {
        q.x += q.vx * dt;
        if (q.x < 11 || q.x > 89) q.vx *= -1;
      }
      if (q.broke) q.fy = (q.fy || 0) + dt * 60;
      if (q.gone) q.ga = Math.max(0, (q.ga ?? 1) - dt * 3);
    }
    if (P.vy > 0 && !P.fly)
      for (const q of S.cl) {
        if (q.broke || q.gone) continue;
        if (py <= q.y && P.y >= q.y && Math.abs(P.x - q.x) < PW / 2 + 2) {
          if (q.k === 'r') {
            q.broke = 1;
            try {
              gnFx('crunch', { vol: 0.4 });
            } catch (e) {
              report(e);
            }
            continue;
          }
          P.y = q.y;
          const onS = q.spr && Math.abs(P.x - (q.x + 5)) < 5.5;
          P.vy = onS ? -138 : q.k === 'c' ? -116 : -82;
          if (q.k === 'c') {
            q.tT = S.t;
            try {
              gnFx('boing', { pitch: 0.85 });
            } catch (e) {
              report(e);
            }
          }
          if (q.k === 'v') q.gone = 1;
          if (onS) {
            q.sprT = S.t;
            try {
              gnFx('boing', { pitch: 1.1 });
            } catch (e) {
              report(e);
            }
          } else
            try {
              gnFx('note', { pitch: 1.2 });
            } catch (e) {
              report(e);
            }
        }
      }
    for (const q of S.cl) {
      if (!q.pu) continue;
      const ux = q.x - 4,
        uy = q.y - 5;
      if (Math.abs(P.x - ux) < 8 && Math.abs(P.y - PUP * 0.4 - uy) < 10) {
        P.fk = q.pu;
        P.fly = q.pu === 'dj_jet' ? 2.2 : 2.8;
        q.pu = null;
        arcPop(S, P.fk === 'dj_jet' ? 'JETPACK!' : 'PROPELLER!', P.x, P.y - S.top - 18, '#1F6BFF');
        try {
          gnFx('whoosh');
        } catch (e) {
          report(e);
        }
      }
    }
    for (const s of S.shots) s.y -= 230 * dt;
    S.shots = S.shots.filter(s => s.y > S.top - 10 && !s.hit);
    for (const m of S.mon) {
      if (m.dead) {
        m.y += dt * 80;
        continue;
      }
      m.x += Math.sin(S.t * 2 + m.ph) * dt * 8;
      for (const s of S.shots)
        if (Math.abs(s.x - m.x) < 7 && Math.abs(s.y - (m.y - 6)) < 8) {
          s.hit = 1;
          m.dead = 1;
          S.score += 50;
          arcPop(S, '+50', m.x, m.y - S.top - 12, '#FFD21F');
          try {
            gnFx('pop');
          } catch (e) {
            report(e);
          }
        }
      if (m.dead) continue;
      if (Math.abs(P.x - m.x) < 8 && Math.abs(P.y - (m.y - 4)) < 8) {
        if (P.fly > 0 || (P.vy > 0 && py < m.y - 6)) {
          m.dead = 1;
          if (!P.fly) P.vy = -110;
          S.score += 50;
          arcPop(S, '+50', m.x, m.y - S.top - 12, '#FFD21F');
          try {
            gnFx('pop');
          } catch (e) {
            report(e);
          }
        } else if (window.__wkHopSave && __wkHopSave(S)) {
          m.dead = 1;
        } else {
          S.over = true;
          arcPop(S, 'GOT YOU!', 50, H * 0.4, '#E0202E', true);
          try {
            gnFx('thunk');
          } catch (e) {
            report(e);
          }
        }
      }
    }
    const want = P.y - H * 0.5;
    if (want < S.top) S.top = want;
    const h = Math.max(0, Math.round(S.top0 - S.top));
    if (h > S.hi) {
      S.score += h - S.hi;
      S.hi = h;
    }
    S.cl = S.cl.filter(q => q.y < S.top + H + 12);
    S.mon = S.mon.filter(m => m.y < S.top + H + 20);
    gen(S);
    if (P.y > S.top + H + 8 && !S.over && !(window.__wkHopSave && __wkHopSave(S, 1))) {
      S.over = true;
      try {
        gnFx('whoosh');
      } catch (e) {
        report(e);
      }
    }
    if (S.over && S.hi > S.best) {
      try {
        localStorage.setItem('gn-hop-best', String(S.hi));
      } catch (e) {
        report(e);
      }
    }
  };
  D.draw = function (c, S, t) {
    const H = S.H,
      WK = !!window.__wkSky,
      off = -S.top % 6;
    if (WK) __wkSky(c, S, t);
    else {
      c.fillStyle = '#FBF6E6';
      c.fillRect(0, 0, 100, H);
      c.strokeStyle = 'rgba(120,160,220,.35)';
      c.lineWidth = 0.25;
      for (let y = off; y < H; y += 6) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(100, y);
        c.stroke();
      }
      c.strokeStyle = 'rgba(230,90,90,.45)';
      c.lineWidth = 0.35;
      c.beginPath();
      c.moveTo(9, 0);
      c.lineTo(9, H);
      c.stroke();
    }
    /* best-height lines */
    const line = (hv, lab, col) => {
      if (!hv) return;
      const y = S.top0 - hv + H * 0.5 - S.top;
      if (y < 23 || y > H) return;
      c.save();
      c.strokeStyle = col;
      c.lineWidth = 0.6;
      c.setLineDash([2, 1.4]);
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(100, y);
      c.stroke();
      c.setLineDash([]);
      c.font = mgFont(2.8, 900);
      c.textAlign = 'right';
      c.textBaseline = 'bottom';
      c.fillStyle = col;
      c.fillText(lab + ' ' + hv.toLocaleString(), 98, y - 0.6);
      c.restore();
    };
    line(S.best, 'YOUR BEST', '#1F6BFF');
    line(S.obest, (S.oname || 'THEIR').toUpperCase() + '’S BEST', '#FF2D87');
    for (const q of S.cl) {
      const y = q.y - S.top + (q.fy || 0);
      if (y < -10 || y > H + 10) continue;
      if (q.k === 'c') {
        __wkHopTramp(c, S, q, y);
        continue;
      }
      const pi = im(q.k === 'b' ? 'dj_blue' : q.k === 'r' ? 'dj_brown' : 'dj_green');
      if (pi) {
        const ph = (PW * pi.naturalHeight) / pi.naturalWidth;
        c.save();
        if (q.k === 'v') {
          c.globalAlpha = 0.5 * (q.ga ?? 1);
        }
        c.drawImage(pi, q.x - PW / 2, y - 1.6, PW, ph);
        c.restore();
        if (q.k === 'v' && !q.gone) {
          c.save();
          c.strokeStyle = 'rgba(60,60,80,.6)';
          c.lineWidth = 0.35;
          c.setLineDash([1.2, 1]);
          c.strokeStyle = 'rgba(255,255,255,.95)';
          c.lineWidth = 0.5;
          c.beginPath();
          c.roundRect(q.x - PW / 2 - 0.6, y - 2.2, PW + 1.2, ph + 1.2, 2.6);
          c.stroke();
          c.restore();
        }
      }
      if (q.spr) {
        const sq = q.sprT && S.t - q.sprT < 0.2;
        spr(c, 'dj_spring', q.x + 5, y + 0.6, sq ? 7.5 : 6.5);
      }
      if (q.pu) {
        const b = Math.sin(t / 200 + q.x) * 0.8;
        c.save();
        const g = c.createRadialGradient(q.x - 4, y - 6 + b, 0, q.x - 4, y - 6 + b, 7);
        g.addColorStop(0, 'rgba(255,230,90,.7)');
        g.addColorStop(1, 'rgba(255,230,90,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(q.x - 4, y - 6 + b, 7, 0, 7);
        c.fill();
        c.restore();
        spr(c, q.pu, q.x - 4, y - 1 + b, 8);
      }
    }
    if (window.__wkHopStars) __wkHopStars(c, S);
    for (const m of S.mon) {
      const y = m.y - S.top;
      if (y < -20 || y > H + 20) continue;
      c.save();
      if (m.dead) c.globalAlpha = 0.6;
      spr(c, m.k, m.x, y, 14);
      c.restore();
    }
    c.fillStyle = WK ? '#FF2D87' : '#3A2A1A';
    for (const s of S.shots) {
      c.beginPath();
      c.arc(s.x, s.y - S.top, 1.3, 0, 7);
      c.fill();
    }
    const P = S.p,
      px = P.x,
      py = P.y - S.top + 1;
    if (WK) __wkHopFx(c, S);
    if (WK) {
      const q = __wkHopSq(S) * 0.2;
      c.save();
      c.translate(px, py);
      c.scale(1 + q, 1 - q);
      c.translate(-px, -py);
    }
    if (!WK) {
      const g = c.createRadialGradient(px, py - PUP * 0.42, 0, px, py - PUP * 0.42, PUP * 0.75);
      g.addColorStop(0, 'rgba(255,255,255,.95)');
      g.addColorStop(0.7, 'rgba(255,240,200,.55)');
      g.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(px, py - PUP * 0.42, PUP * 0.75, 0, 7);
      c.fill();
    }
    spr(
      c,
      P.fly > 0 ? 'dj_jump' : P.vy < -40 ? 'dj_jump' : P.vy > 40 ? 'dj_fall' : 'dj_stand',
      px,
      py,
      PUP,
      P.face < 0,
    );
    if (P.fly > 0)
      spr(
        c,
        P.fk,
        px + (P.fk === 'dj_jet' ? -PUP * 0.35 * P.face : 0),
        py - (P.fk === 'dj_jet' ? PUP * 0.25 : PUP * 1.0),
        P.fk === 'dj_jet' ? 9 : 10,
      );
    if (WK) {
      c.restore();
      if (window.__wkHopTop) __wkHopTop(c, S, px, py);
      if (S.hi < 30 && !S.over) __wkPill(c, 'Hold and slide to steer · tap to shoot', H * 0.92);
      return;
    }
    /* clean top bar with a big height number */
    c.fillStyle = '#FBF6E6';
    c.fillRect(0, 0, 100, 24);
    c.strokeStyle = 'rgba(60,60,80,.55)';
    c.lineWidth = 0.4;
    c.beginPath();
    c.moveTo(0, 24);
    for (let x = 0; x <= 100; x += 4) c.lineTo(x, 24 + Math.sin(x) * 0.5);
    c.stroke();
    c.save();
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.font = mgFont(2.4, 900);
    c.fillStyle = 'rgba(42,32,53,.6)';
    c.fillText('HEIGHT', 4, 19.2);
    c.font = mgFont(5.6, 900);
    c.fillStyle = '#2A2035';
    c.fillText(S.hi.toLocaleString(), 15, 19);
    c.restore();
    if (S.hi < 30 && !S.over) {
      c.save();
      c.font = mgFont(3.2, 900);
      c.textAlign = 'center';
      c.fillStyle = '#2A2035';
      c.fillText('Hold and slide to steer · quick tap to shoot', 50, H * 0.92);
      c.restore();
    }
  };
})();
