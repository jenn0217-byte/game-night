arcDefine('bubble', {
  title: 'Bubble Shooter',
  blurb: 'Aim, bounce, pop three or more. Same level for both.',
  c1: '#3D7BFF',
  c2: '#1B2E7A',
  how: 'Drag to aim, let go to shoot. Match 3 or more of a color to pop them; anything left hanging drops for bonus points. 45 shots.',
  icon: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#1F3A9A"/><circle cx="11" cy="10" r="4.2" fill="#FF3B5C"/><circle cx="19.5" cy="10" r="4.2" fill="#FFC400"/><circle cx="28" cy="10" r="4.2" fill="#2BB673"/><circle cx="15" cy="17.5" r="4.2" fill="#1F8BFF"/><circle cx="23.5" cy="17.5" r="4.2" fill="#FF3B5C"/><circle cx="19" cy="30" r="4.2" fill="#9B5CFF"/><path d="M19 30l-5-6" stroke="#fff" stroke-width="1.2" stroke-dasharray="1.5 1.5"/></svg>`,
  init(S) {
    S.top = 16;
    S.shift = 0;
    S.g = [];
    for (let r = 0; r < 16; r++) {
      S.g.push(Array(BUB.C).fill(null));
    }
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < bubCols(S, r); c++) S.g[r][c] = Math.floor(S.rnd() * BUB.COLS.length);
    S.cur = bubNext(S);
    S.nxt = bubNext(S);
    S.shots = BUB.SHOTS;
    S.aim = null;
    S.ball = null;
    S.miss = 0;
    S.pops = [];
    S.drops = [];
  },
  hud: S => `${S.shots} shots`,
  down(S, p) {
    S.aim = p;
  },
  move(S, p) {
    S.aim = p;
  },
  up(S, p) {
    if (S.ball || S.shots <= 0 || !S.aim) {
      S.aim = null;
      return;
    }
    const sx = 50,
      sy = S.H - 12,
      a = Math.atan2(p.y - sy, p.x - sx);
    S.aim = null;
    if (p.y > sy - 4) return;
    const ang = Math.max(-Math.PI + 0.17, Math.min(-0.17, a));
    S.ball = { x: sx, y: sy, vx: Math.cos(ang) * BUB.SPD, vy: Math.sin(ang) * BUB.SPD, c: S.cur };
    S.cur = S.nxt;
    S.nxt = bubNext(S);
    S.shots--;
    S.gsh = S.t || 0;
    try {
      gnFx('pop', { vol: 0.5 });
    } catch (e) {
      report(e);
    }
  },
  step(S, dt) {
    const R = bubR();
    for (const q of S.pops) q.t += dt;
    S.pops = S.pops.filter(q => q.t < 0.3);
    for (const q of S.drops) {
      q.vy += 400 * dt;
      q.y += q.vy * dt;
      q.x += (q.vx || 0) * dt;
    }
    S.drops = S.drops.filter(q => q.y < S.H + 10);
    const b = S.ball;
    if (!b) return;
    const n = Math.ceil((dt * BUB.SPD) / 1.2);
    for (let i = 0; i < n; i++) {
      b.x += (b.vx * dt) / n;
      b.y += (b.vy * dt) / n;
      if (b.x < R) {
        b.x = R;
        b.vx = Math.abs(b.vx);
        try {
          gnFx('tick', { vol: 0.4 });
        } catch (e) {
          report(e);
        }
      }
      if (b.x > 100 - R) {
        b.x = 100 - R;
        b.vx = -Math.abs(b.vx);
        try {
          gnFx('tick', { vol: 0.4 });
        } catch (e) {
          report(e);
        }
      }
      let hit = b.y <= S.top + R;
      if (!hit) {
        for (let r = 0; r < S.g.length && !hit; r++)
          for (let c = 0; c < bubCols(S, r); c++) {
            if (S.g[r][c] == null) continue;
            const [x, y] = bubXY(S, r, c);
            if ((x - b.x) ** 2 + (y - b.y) ** 2 < (R * 1.75) ** 2) {
              hit = true;
              break;
            }
          }
      }
      if (hit) {
        this.land(S, b);
        S.ball = null;
        return;
      }
    }
  },
  land(S, b) {
    const R = bubR();
    let best = null,
      bd = 1e9;
    for (let r = 0; r < S.g.length; r++)
      for (let c = 0; c < bubCols(S, r); c++) {
        if (S.g[r][c] != null) continue;
        const [x, y] = bubXY(S, r, c);
        const d = (x - b.x) ** 2 + (y - b.y) ** 2;
        if (d < bd) {
          bd = d;
          best = [r, c];
        }
      }
    if (!best) {
      S.over = true;
      return;
    }
    const [r0, c0] = best;
    S.g[r0][c0] = b.c;
    {
      const q = bubXY(S, r0, c0),
        v = Math.hypot(b.vx, b.vy) || 1;
      S.gl = {
        r: r0,
        c: c0,
        dx: b.x - q[0],
        dy: b.y - q[1],
        vx: b.vx / v,
        vy: b.vy / v,
        x: q[0],
        y: q[1] - S.top,
        t: S.t || 0,
      };
    }
    /* match */ const seen = new Set([r0 + ',' + c0]),
      q = [[r0, c0]],
      grp = [];
    while (q.length) {
      const [r, c] = q.pop();
      grp.push([r, c]);
      for (const [a, d] of bubNeighbors(S, r, c)) {
        const k = a + ',' + d;
        if (!seen.has(k) && S.g[a][d] === b.c) {
          seen.add(k);
          q.push([a, d]);
        }
      }
    }
    if (grp.length >= 3) {
      for (const [r, c] of grp) {
        const [x, y] = bubXY(S, r, c);
        S.pops.push({
          x,
          y,
          c: S.g[r][c],
          t: -Math.min(0.16, (Math.hypot(x - b.x, y - b.y) / R) * 0.022),
        });
        S.g[r][c] = null;
      }
      S.score += grp.length * 10;
      arcPop(S, '+' + grp.length * 10, b.x, b.y, '#FFD60A');
      S.miss = 0;
      try {
        gnFx('pop');
        navigator.vibrate(14);
      } catch (e) {
        report(e);
      }
      /* anything not hanging from the ceiling falls */ const keep = new Set(),
        st = [];
      for (let c = 0; c < bubCols(S, 0); c++)
        if (S.g[0][c] != null) {
          keep.add('0,' + c);
          st.push([0, c]);
        }
      while (st.length) {
        const [r, c] = st.pop();
        for (const [a, d] of bubNeighbors(S, r, c)) {
          const k = a + ',' + d;
          if (!keep.has(k) && S.g[a][d] != null) {
            keep.add(k);
            st.push([a, d]);
          }
        }
      }
      let fell = 0;
      for (let r = 0; r < S.g.length; r++)
        for (let c = 0; c < bubCols(S, r); c++) {
          if (S.g[r][c] != null && !keep.has(r + ',' + c)) {
            const [x, y] = bubXY(S, r, c);
            S.drops.push({
              x,
              y,
              c: S.g[r][c],
              vy: -20 - Math.random() * 26,
              vx: (x - b.x) * 0.35 + (Math.random() - 0.5) * 16,
            });
            S.g[r][c] = null;
            fell++;
          }
        }
      if (fell) {
        S.score += fell * 20;
        arcPop(S, `Drop +${fell * 20}`, 50, S.H * 0.45, '#7FE3FF', true);
        try {
          gnFx('whoosh', { vol: 0.5 });
          gnImpact('light');
        } catch (e) {
          report(e);
        }
      }
    } else {
      S.miss++;
      try {
        gnFx('tick');
      } catch (e) {
        report(e);
      }
    }
    if (!bubColors(S).length) {
      S.score += 500 + S.shots * 20;
      arcPop(S, 'CLEARED! +' + (500 + S.shots * 20), 50, S.H * 0.4, '#FFD60A', true);
      try {
        gnConfetti(60);
      } catch (e) {
        report(e);
      }
      S.over = true;
      return;
    }
    if ((BUB.SHOTS - S.shots) % 6 === 0) {
      S.top += R * 1.74;
      S.gtp = { d: R * 1.74, t: S.t || 0 };
    }
    for (let r = 0; r < S.g.length; r++)
      for (let c = 0; c < bubCols(S, r); c++)
        if (S.g[r][c] != null && bubXY(S, r, c)[1] > S.H - 26) {
          S.over = true;
          arcPop(S, 'Too low!', 50, S.H * 0.5, '#FF5A5A', true);
        }
    if (S.shots <= 0) S.over = true;
    if (!bubColors(S).includes(S.cur)) S.cur = bubNext(S);
    if (!bubColors(S).includes(S.nxt)) S.nxt = bubNext(S);
  },
  draw(c, S, t) {
    const R = bubR(),
      H = S.H,
      WK = !!window.__wkLagoon;
    if (WK) __wkLagoon(c, S);
    else {
      const bg = c.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#27409F');
      bg.addColorStop(0.6, '#152267');
      bg.addColorStop(1, '#0A1034');
      c.fillStyle = bg;
      c.fillRect(0, 0, 100, H);
      for (let i = 0; i < 14; i++) {
        const bx = (i * 61) % 100,
          by = (i * 97) % Math.max(1, H),
          br = 5 + ((i * 7) % 9);
        c.fillStyle = 'rgba(120,160,255,' + (0.035 + (i % 3) * 0.015) + ')';
        c.beginPath();
        c.arc(bx, by, br, 0, 7);
        c.fill();
      }
    }
    {
      const cg = c.createLinearGradient(0, S.top - 3, 0, S.top);
      cg.addColorStop(0, WK ? '#FF8FBE' : '#5A6B9E');
      cg.addColorStop(0.5, WK ? '#FFC3DC' : '#9AA8D0');
      cg.addColorStop(1, WK ? '#E0317D' : '#3C4A78');
      c.fillStyle = WK ? '#FFD9E8' : '#0C1440';
      c.fillRect(0, 0, 100, Math.max(0, S.top - 3));
      c.fillStyle = cg;
      c.fillRect(0, S.top - 3, 100, 3);
      c.fillStyle = 'rgba(255,255,255,.55)';
      for (let x = 6; x < 100; x += 11) {
        c.beginPath();
        c.arc(x, S.top - 1.5, 0.5, 0, 7);
        c.fill();
      }
      {
        const lo = WK && __wkBubLow(S);
        c.strokeStyle = WK
          ? lo
            ? `rgba(224,32,80,${0.6 + 0.4 * Math.sin((S.t || 0) * 9)})`
            : 'rgba(224,49,125,.4)'
          : 'rgba(255,110,110,.55)';
        c.lineWidth = lo ? 0.9 : 0.45;
      }
      c.setLineDash([2, 1.6]);
      c.beginPath();
      c.moveTo(0, H - 26);
      c.lineTo(100, H - 26);
      c.stroke();
      c.setLineDash([]);
    }
    const ball = (x, y, ci, r) => {
      const BP = WK && __wkPic('wk_bu' + ci);
      if (BP) {
        const d = r * 1.03;
        c.drawImage(BP, x - d, y - d, d * 2, d * 2);
        return;
      }
      const K = window.__bubSpr || (window.__bubSpr = {});
      let sp = K[ci];
      if (!sp) {
        sp = K[ci] = document.createElement('canvas');
        sp.width = sp.height = 96;
        const q = sp.getContext('2d'),
          m = 48,
          rr2 = 45,
          col = BUB.COLS[ci];
        q.fillStyle = col;
        q.beginPath();
        q.arc(m, m, rr2, 0, 7);
        q.fill();
        let gr = q.createRadialGradient(m, m, rr2 * 0.35, m, m, rr2);
        gr.addColorStop(0, 'rgba(0,0,0,0)');
        gr.addColorStop(1, 'rgba(0,0,30,.38)');
        q.fillStyle = gr;
        q.beginPath();
        q.arc(m, m, rr2, 0, 7);
        q.fill();
        gr = q.createRadialGradient(m - 15, m - 18, 0, m - 15, m - 18, 30);
        gr.addColorStop(0, 'rgba(255,255,255,.95)');
        gr.addColorStop(0.25, 'rgba(255,255,255,.55)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        q.fillStyle = gr;
        q.beginPath();
        q.arc(m, m, rr2, 0, 7);
        q.fill();
        q.fillStyle = 'rgba(255,255,255,.3)';
        q.beginPath();
        q.ellipse(m + 14, m + 22, 13, 5, -0.6, 0, 7);
        q.fill();
        q.strokeStyle = 'rgba(8,12,44,.6)';
        q.lineWidth = 2.5;
        q.beginPath();
        q.arc(m, m, rr2, 0, 7);
        q.stroke();
      }
      const d = (r * 0.99 * 96) / 90;
      c.drawImage(sp, x - d, y - d, d * 2, d * 2);
    };
    c.save();
    if (WK) c.translate(__wkBubOff(S), 0);
    for (let r = 0; r < S.g.length; r++)
      for (let cc = 0; cc < bubCols(S, r); cc++) {
        const v = S.g[r][cc];
        if (v == null) continue;
        const [x, y] = bubXY(S, r, cc),
          o9 = GNBUB.off(S, r, cc, x, y, R);
        ball(x + o9[0], y + o9[1], v, R);
        if (S.fish && S.fish[r + ',' + cc]) __wkFishIn(c, S, x + o9[0], y + o9[1], R, v);
      }
    c.restore();
    for (const q of S.pops) {
      const k9 = Math.max(0, q.t);
      c.globalAlpha = 1 - k9 / 0.3;
      ball(q.x, q.y, q.c, R * (1 + k9 * 2));
      c.globalAlpha = 1;
    }
    for (const q of S.drops) ball(q.x, q.y, q.c, R * 0.9);
    if (WK) __wkBubFx(c, S, t);
    const sx = 50,
      sy = H - 12;
    if (S.aim && !S.ball && S.aim.y < sy - 4 && !(S.wv != null && window.__wkAim && __wkAim(c, S, sx, sy, R))) {
      /* dotted aim with one bounce */ let a = Math.atan2(S.aim.y - sy, S.aim.x - sx);
      a = Math.max(-Math.PI + 0.17, Math.min(-0.17, a));
      let x = sx,
        y = sy,
        vx = Math.cos(a),
        vy = Math.sin(a);
      c.fillStyle = WK ? BUB.COLS[S.cur] : 'rgba(255,255,255,.75)';
      for (let i = 0; i < 70 && y > S.top; i++) {
        x += vx * 2.4;
        y += vy * 2.4;
        if (x < R || x > 100 - R) vx = -vx;
        if (i % 2 === 0) {
          c.beginPath();
          c.arc(x, y, WK ? 0.8 : 0.55, 0, 7);
          c.fill();
        }
      }
    }
    {
      let la = -Math.PI / 2;
      if (S.aim && S.aim.y < sy - 4)
        la = Math.max(-Math.PI + 0.17, Math.min(-0.17, Math.atan2(S.aim.y - sy, S.aim.x - sx)));
      const CB = WK && __wkPic('wk_cbase'),
        CT = WK && __wkPic('wk_ctube');
      if (CB && CT) {
        c.save();
        c.translate(sx, sy);
        c.rotate(la + Math.PI / 2);
        c.drawImage(CT, -R * 0.85, -R * 2.72 + R * 0.7 * GNBUB.kick(S), R * 1.7, R * 2.6);
        c.restore();
        c.fillStyle = 'rgba(150,95,40,.28)';
        c.beginPath();
        c.ellipse(sx, sy + R * 1.42, R * 2.2, R * 0.34, 0, 0, 7);
        c.fill();
        c.drawImage(CB, sx - R * 2.1, sy - R * 0.9, R * 4.2, R * 2.6);
      } else {
        c.save();
        c.translate(sx, sy);
        c.rotate(la + Math.PI / 2);
        c.fillStyle = WK ? '#FFC3DC' : '#8FA0D6';
        c.strokeStyle = WK ? '#B3246A' : '#0C1440';
        c.lineWidth = 0.4;
        c.beginPath();
        c.roundRect(-R * 0.55, -R * 2.1, R * 1.1, R * 2.1, R * 0.3);
        c.fill();
        c.stroke();
        c.restore();
        c.fillStyle = WK ? '#FF6FA8' : '#3C4A78';
        c.strokeStyle = WK ? '#B3246A' : '#0C1440';
        c.lineWidth = 0.4;
        c.beginPath();
        c.arc(sx, sy + R * 0.2, R * 1.5, Math.PI, 0);
        c.lineTo(sx + R * 1.9, sy + R * 1.6);
        c.lineTo(sx - R * 1.9, sy + R * 1.6);
        c.closePath();
        c.fill();
        c.stroke();
      }
    }
    if (S.ball) {
      const B = S.ball;
      for (let k = 3; k; k--) {
        c.globalAlpha = 0.3 - k * 0.07;
        ball(B.x - B.vx * 0.011 * k, B.y - B.vy * 0.011 * k, B.c, R * (1 - k * 0.1));
      }
      c.globalAlpha = 1;
      ball(B.x, B.y, B.c, R);
    } else {
      const u = GNBUB.nx(S);
      ball(sx + 17 * (1 - u), sy + 3 * (1 - u) - Math.sin(u * Math.PI) * R * 1.3, S.cur, R * (0.7 + 0.3 * u));
    }
    if (S.ball) ball(sx + 17, sy + 3, S.cur, R * 0.7);
    else ball(sx + 17, sy + 3, S.nxt, Math.max(0.01, R * 0.7 * GNBUB.nx(S)));
    c.font = mgFont(2.4, 800);
    c.fillStyle = WK ? '#2A2D3A' : 'rgba(255,255,255,.6)';
    c.textAlign = 'center';
    if (S.wv == null) c.fillText('Next', sx + 17, sy + 8.5);
  },
});
/* Bubble Shooter motion */
window.GNBUB = {
  Z: [0, 0],
  off(S, r, c, x, y, R) {
    const g = S.gl;
    if (!g) return this.Z;
    const a = (S.t || 0) - g.t;
    if (a < 0 || a > 0.34) return this.Z;
    if (r === g.r && c === g.c) {
      const k = a < 0.08 ? Math.pow(1 - a / 0.08, 2) : 0,
        w = a > 0.08 ? Math.sin(((a - 0.08) / 0.26) * Math.PI * 2) * Math.exp(-(a - 0.08) * 11) * R * 0.2 : 0;
      return [g.dx * k + g.vx * w, g.dy * k + g.vy * w];
    }
    const dx = x - g.x,
      dy = y - S.top - g.y,
      d = Math.hypot(dx, dy);
    if (d > R * 4.6 || d < 0.01) return this.Z;
    const u = (a - 0.03 - (d / R) * 0.012) / 0.24;
    if (u <= 0 || u >= 1) return this.Z;
    const m = R * 0.36 * (1 - d / (R * 4.6)) * Math.sin(Math.PI * u) * (1 - u * 0.4);
    return [((dx / d) * 0.6 + g.vx * 0.4) * m, ((dy / d) * 0.6 + g.vy * 0.4) * m];
  },
  kick(S) {
    const a = ((S.t || 0) - (S.gsh == null ? -9 : S.gsh)) / 0.24;
    return a < 0 || a > 1 ? 0 : a < 0.18 ? a / 0.18 : Math.pow(1 - (a - 0.18) / 0.82, 2);
  },
  nx(S) {
    if (!S.gl) return 1;
    const u = Math.max(0, Math.min(1, ((S.t || 0) - S.gl.t) / 0.22));
    return u * u * (3 - 2 * u);
  },
  gy(S) {
    const g = S.gtp;
    if (!g) return 0;
    const u = ((S.t || 0) - g.t - 0.1) / 0.34;
    if (u >= 1) return 0;
    if (u <= 0) return -g.d;
    const e = u < 0.6 ? Math.pow(u / 0.6, 2) : 1 - 0.14 * Math.sin(((u - 0.6) / 0.4) * Math.PI);
    return -g.d * (1 - e);
  },
};
{
  const D9 = ARC.bubble,
    d9 = D9.draw;
  D9.draw = function (c, S, t) {
    const g = GNBUB.gy(S),
      T = S.top;
    if (!g) return d9.call(this, c, S, t);
    S.top = T + g;
    try {
      return d9.call(this, c, S, t);
    } finally {
      S.top = T;
    }
  };
}
