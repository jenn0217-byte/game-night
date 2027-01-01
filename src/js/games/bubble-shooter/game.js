arcDefine('bubble', {
  title: 'Bubble Shooter',
  leadSignAt: 0.56,
  scoreStep: 10,
  scoreLeast: 30,
  blurb: 'Aim, bounce, pop three or more. Same level for both.',
  c1: '#3D7BFF',
  c2: '#1B2E7A',
  icon: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#1F3A9A"/><circle cx="11" cy="10" r="4.2" fill="#FF3B5C"/><circle cx="19.5" cy="10" r="4.2" fill="#FFC400"/><circle cx="28" cy="10" r="4.2" fill="#2BB673"/><circle cx="15" cy="17.5" r="4.2" fill="#1F8BFF"/><circle cx="23.5" cy="17.5" r="4.2" fill="#FF3B5C"/><circle cx="19" cy="30" r="4.2" fill="#9B5CFF"/><path d="M19 30l-5-6" stroke="#fff" stroke-width="1.2" stroke-dasharray="1.5 1.5"/></svg>`,
  init(state) {
    state.top = 16;
    state.shift = 0;
    state.g = [];
    for (let r = 0; r < 16; r++) {
      state.g.push(Array(BUB.C).fill(null));
    }
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < bubCols(state, r); c++) state.g[r][c] = Math.floor(state.rnd() * BUB.COLS.length);
    state.cur = bubNext(state);
    state.nxt = bubNext(state);
    state.shots = BUB.SHOTS;
    state.aim = null;
    state.ball = null;
    state.miss = 0;
    state.pops = [];
    state.drops = [];
  },
  hud: state => `${state.shots} ${state.shots === 1 ? 'shot' : 'shots'}`,
  down(state, p) {
    state.waiting = null; // aiming again takes a shot back that has not left yet
    state.aim = p;
  },
  move(state, p) {
    state.aim = p;
  },
  up(state, p) {
    if (state.ball || state.shots <= 0 || !state.aim) {
      // let go while the last bubble still flies: this one leaves as soon as that one has landed
      if (state.ball && state.aim && p.y <= state.H - 16) state.waiting = p;
      state.aim = null;
      return;
    }
    const sx = 50,
      sy = state.H - 12,
      angle = Math.atan2(p.y - sy, p.x - sx);
    state.aim = null;
    if (p.y > sy - 4) return;
    const ang = Math.max(-Math.PI + 0.17, Math.min(-0.17, angle));
    state.ball = { x: sx, y: sy, vx: Math.cos(ang) * BUB.SPD, vy: Math.sin(ang) * BUB.SPD, c: state.cur };
    state.cur = state.nxt;
    state.nxt = bubNext(state);
    state.shots--;
    state.gsh = state.t || 0;
    playEffect('pop', { vol: 0.5 });
  },
  stepBubbles(state, dt) {
    const radius = bubbleRadius();
    for (const pop of state.pops) pop.t += dt;
    state.pops = state.pops.filter(pop => pop.t < 0.3);
    for (const drop of state.drops) {
      drop.vy += 400 * dt;
      drop.y += drop.vy * dt;
      drop.x += (drop.vx || 0) * dt;
    }
    state.drops = state.drops.filter(drop => drop.y < state.H + 10);
    const ball = state.ball;
    if (!ball) return;
    const n = Math.ceil((dt * BUB.SPD) / 1.2);
    for (let i = 0; i < n; i++) {
      ball.x += (ball.vx * dt) / n;
      ball.y += (ball.vy * dt) / n;
      if (ball.x < radius) {
        ball.x = radius;
        ball.vx = Math.abs(ball.vx);
        playEffect('tick', { vol: 0.4 });
      }
      if (ball.x > 100 - radius) {
        ball.x = 100 - radius;
        ball.vx = -Math.abs(ball.vx);
        playEffect('tick', { vol: 0.4 });
      }
      let hit = ball.y <= state.top + radius;
      if (!hit) {
        for (let r = 0; r < state.g.length && !hit; r++)
          for (let c = 0; c < bubCols(state, r); c++) {
            if (state.g[r][c] == null) continue;
            const [x, y] = bubblePosition(state, r, c);
            if ((x - ball.x) ** 2 + (y - ball.y) ** 2 < (radius * 1.75) ** 2) {
              hit = true;
              break;
            }
          }
      }
      if (hit) {
        const color = state.cur,
          waiting = state.waiting;
        this.land(state, ball);
        state.ball = null;
        state.waiting = null;
        if (waiting && !state.over && state.cur === color) {
          state.aim = waiting;
          this.up(state, waiting);
        }
        return;
      }
    }
  },
  landBubble(state, bubble) {
    const radius = bubbleRadius();
    let best = null,
      nearest = 1e9;
    for (let r = 0; r < state.g.length; r++)
      for (let c = 0; c < bubCols(state, r); c++) {
        if (state.g[r][c] != null) continue;
        const [x, y] = bubblePosition(state, r, c);
        const d = (x - bubble.x) ** 2 + (y - bubble.y) ** 2;
        if (d < nearest) {
          nearest = d;
          best = [r, c];
        }
      }
    if (!best) {
      state.over = true;
      return;
    }
    const [bestRow, bestColumn] = best;
    state.g[bestRow][bestColumn] = bubble.c;
    {
      const q = bubblePosition(state, bestRow, bestColumn),
        speed = Math.hypot(bubble.vx, bubble.vy) || 1;
      state.gl = {
        r: bestRow,
        c: bestColumn,
        dx: bubble.x - q[0],
        dy: bubble.y - q[1],
        vx: bubble.vx / speed,
        vy: bubble.vy / speed,
        x: q[0],
        y: q[1] - state.top,
        t: state.t || 0,
      };
    }
    // match
    const seen = new Set([bestRow + ',' + bestColumn]),
      q = [[bestRow, bestColumn]],
      grp = [];
    while (q.length) {
      const [r, c] = q.pop();
      grp.push([r, c]);
      for (const [a, d] of bubNeighbors(state, r, c)) {
        const k = a + ',' + d;
        if (!seen.has(k) && state.g[a][d] === bubble.c) {
          seen.add(k);
          q.push([a, d]);
        }
      }
    }
    if (grp.length >= 3) {
      for (const [r, c] of grp) {
        const [x, y] = bubblePosition(state, r, c);
        state.pops.push({
          x,
          y,
          c: state.g[r][c],
          t: -Math.min(0.16, (Math.hypot(x - bubble.x, y - bubble.y) / radius) * 0.022),
        });
        state.g[r][c] = null;
      }
      state.score += grp.length * 10;
      arcPop(state, '+' + grp.length * 10, bubble.x, bubble.y, '#FFD60A');
      state.miss = 0;
      playEffect('pop');
      navigator.vibrate(14);
      // anything not hanging from the ceiling falls
      const keep = new Set(),
        st = [];
      for (let c = 0; c < bubCols(state, 0); c++)
        if (state.g[0][c] != null) {
          keep.add('0,' + c);
          st.push([0, c]);
        }
      while (st.length) {
        const [r, c] = st.pop();
        for (const [a, d] of bubNeighbors(state, r, c)) {
          const k = a + ',' + d;
          if (!keep.has(k) && state.g[a][d] != null) {
            keep.add(k);
            st.push([a, d]);
          }
        }
      }
      let fell = 0;
      for (let r = 0; r < state.g.length; r++)
        for (let c = 0; c < bubCols(state, r); c++) {
          if (state.g[r][c] != null && !keep.has(r + ',' + c)) {
            const [x, y] = bubblePosition(state, r, c);
            state.drops.push({
              x,
              y,
              c: state.g[r][c],
              vy: -20 - Math.random() * 26,
              vx: (x - bubble.x) * 0.35 + (Math.random() - 0.5) * 16,
            });
            state.g[r][c] = null;
            fell++;
          }
        }
      if (fell) {
        state.score += fell * 20;
        arcPop(state, `Drop +${fell * 20}`, 50, state.H * 0.45, '#7FE3FF', true);
        playEffect('whoosh', { vol: 0.5 });
        hitFeel('light');
      }
    } else {
      state.miss++;
      playEffect('tick');
    }
    if (!bubColors(state).length) {
      state.score += 500 + state.shots * 20;
      arcPop(state, 'CLEARED! +' + (500 + state.shots * 20), 50, state.H * 0.4, '#FFD60A', true);
      throwConfetti(60);
      state.over = true;
      return;
    }
    if ((BUB.SHOTS - state.shots) % 6 === 0) {
      state.top += radius * 1.74;
      state.gtp = { d: radius * 1.74, t: state.t || 0 };
    }
    for (let r = 0; r < state.g.length; r++)
      for (let c = 0; c < bubCols(state, r); c++)
        if (state.g[r][c] != null && bubblePosition(state, r, c)[1] > state.H - 26) {
          state.over = true;
          arcPop(state, 'Too low!', 50, state.H * 0.5, '#FF5A5A', true);
        }
    if (state.shots <= 0) state.over = true;
    if (!bubColors(state).includes(state.cur)) state.cur = bubNext(state);
    if (!bubColors(state).includes(state.nxt)) state.nxt = bubNext(state);
  },
  drawBubbles(ctx, state, t) {
    const radius = bubbleRadius(),
      height = state.H,
      lagoon = !!window.drawLagoon;
    if (lagoon) drawLagoon(ctx, state);
    else {
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#27409F');
      gradient.addColorStop(0.6, '#152267');
      gradient.addColorStop(1, '#0A1034');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, height);
      for (let i = 0; i < 14; i++) {
        const bx = (i * 61) % 100,
          by = (i * 97) % Math.max(1, height),
          br = 5 + ((i * 7) % 9);
        ctx.fillStyle = 'rgba(120,160,255,' + (0.035 + (i % 3) * 0.015) + ')';
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, 7);
        ctx.fill();
      }
    }
    {
      const gradient = ctx.createLinearGradient(0, state.top - 3, 0, state.top);
      gradient.addColorStop(0, lagoon ? '#FF8FBE' : '#5A6B9E');
      gradient.addColorStop(0.5, lagoon ? '#FFC3DC' : '#9AA8D0');
      gradient.addColorStop(1, lagoon ? '#E0317D' : '#3C4A78');
      ctx.fillStyle = lagoon ? '#FFD9E8' : '#0C1440';
      ctx.fillRect(0, 0, 100, Math.max(0, state.top - 3));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, state.top - 3, 100, 3);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (let x = 6; x < 100; x += 11) {
        ctx.beginPath();
        ctx.arc(x, state.top - 1.5, 0.5, 0, 7);
        ctx.fill();
      }
      {
        const lo = lagoon && bubbleLowest(state);
        ctx.strokeStyle = lagoon
          ? lo
            ? `rgba(224,32,80,${0.6 + 0.4 * Math.sin((state.t || 0) * 9)})`
            : 'rgba(224,49,125,.4)'
          : 'rgba(255,110,110,.55)';
        ctx.lineWidth = lo ? 0.9 : 0.45;
      }
      ctx.setLineDash([2, 1.6]);
      ctx.beginPath();
      ctx.moveTo(0, height - 26);
      ctx.lineTo(100, height - 26);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const ball = (x, y, ci, r) => {
      const BP = lagoon && arcadePicture('wk_bu' + ci);
      if (BP) {
        const d = r * 1.03;
        ctx.drawImage(BP, x - d, y - d, d * 2, d * 2);
        return;
      }
      const bubbleSprites = window.bubbleSprites || (window.bubbleSprites = {});
      let bubbleSprite = bubbleSprites[ci];
      if (!bubbleSprite) {
        bubbleSprite = bubbleSprites[ci] = document.createElement('canvas');
        bubbleSprite.width = bubbleSprite.height = 96;
        const ctx = bubbleSprite.getContext('2d'),
          middle = 48,
          rr2 = 45,
          col = BUB.COLS[ci];
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(middle, middle, rr2, 0, 7);
        ctx.fill();
        let gradient = ctx.createRadialGradient(middle, middle, rr2 * 0.35, middle, middle, rr2);
        gradient.addColorStop(0, 'rgba(0,0,0,0)');
        gradient.addColorStop(1, 'rgba(0,0,30,.38)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(middle, middle, rr2, 0, 7);
        ctx.fill();
        gradient = ctx.createRadialGradient(middle - 15, middle - 18, 0, middle - 15, middle - 18, 30);
        gradient.addColorStop(0, 'rgba(255,255,255,.95)');
        gradient.addColorStop(0.25, 'rgba(255,255,255,.55)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(middle, middle, rr2, 0, 7);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.3)';
        ctx.beginPath();
        ctx.ellipse(middle + 14, middle + 22, 13, 5, -0.6, 0, 7);
        ctx.fill();
        ctx.strokeStyle = 'rgba(8,12,44,.6)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(middle, middle, rr2, 0, 7);
        ctx.stroke();
      }
      const d = (r * 0.99 * 96) / 90;
      ctx.drawImage(bubbleSprite, x - d, y - d, d * 2, d * 2);
    };
    ctx.save();
    if (lagoon) ctx.translate(bubbleOffset(state), 0);
    for (let r = 0; r < state.g.length; r++)
      for (let cc = 0; cc < bubCols(state, r); cc++) {
        const v = state.g[r][cc];
        if (v == null) continue;
        const [x, y] = bubblePosition(state, r, cc),
          o9 = BubbleMotion.off(state, r, cc, x, y, radius);
        ball(x + o9[0], y + o9[1], v, radius);
        if (state.fish && state.fish[r + ',' + cc]) bubbleFish(ctx, state, x + o9[0], y + o9[1], radius, v);
      }
    ctx.restore();
    for (const pop of state.pops) {
      const k9 = Math.max(0, pop.t);
      ctx.globalAlpha = 1 - k9 / 0.3;
      ball(pop.x, pop.y, pop.c, radius * (1 + k9 * 2));
      ctx.globalAlpha = 1;
    }
    for (const drop of state.drops) ball(drop.x, drop.y, drop.c, radius * 0.9);
    if (lagoon) bubbleEffects(ctx, state, t);
    const sx = 50,
      sy = height - 12;
    if (
      state.aim &&
      state.aim.y < sy - 4 &&
      !(state.wv != null && window.bubbleAim && bubbleAim(ctx, state, sx, sy, radius))
    ) {
      // dotted aim with one bounce, also while the last bubble still flies
      let angle = Math.atan2(state.aim.y - sy, state.aim.x - sx);
      angle = Math.max(-Math.PI + 0.17, Math.min(-0.17, angle));
      let x = sx,
        y = sy,
        vx = Math.cos(angle),
        vy = Math.sin(angle);
      ctx.fillStyle = lagoon ? BUB.COLS[state.cur] : 'rgba(255,255,255,.75)';
      for (let i = 0; i < 70 && y > state.top; i++) {
        x += vx * 2.4;
        y += vy * 2.4;
        if (x < radius || x > 100 - radius) vx = -vx;
        if (i % 2 === 0) {
          ctx.beginPath();
          ctx.arc(x, y, lagoon ? 0.8 : 0.55, 0, 7);
          ctx.fill();
        }
      }
    }
    {
      let la = -Math.PI / 2;
      if (state.aim && state.aim.y < sy - 4)
        la = Math.max(-Math.PI + 0.17, Math.min(-0.17, Math.atan2(state.aim.y - sy, state.aim.x - sx)));
      const CB = lagoon && arcadePicture('wk_cbase'),
        CT = lagoon && arcadePicture('wk_ctube');
      if (CB && CT) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(la + Math.PI / 2);
        ctx.drawImage(
          CT,
          -radius * 0.85,
          -radius * 2.72 + radius * 0.7 * BubbleMotion.kick(state),
          radius * 1.7,
          radius * 2.6,
        );
        ctx.restore();
        ctx.fillStyle = 'rgba(150,95,40,.28)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + radius * 1.42, radius * 2.2, radius * 0.34, 0, 0, 7);
        ctx.fill();
        ctx.drawImage(CB, sx - radius * 2.1, sy - radius * 0.9, radius * 4.2, radius * 2.6);
      } else {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(la + Math.PI / 2);
        ctx.fillStyle = lagoon ? '#FFC3DC' : '#8FA0D6';
        ctx.strokeStyle = lagoon ? '#B3246A' : '#0C1440';
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.roundRect(-radius * 0.55, -radius * 2.1, radius * 1.1, radius * 2.1, radius * 0.3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = lagoon ? '#FF6FA8' : '#3C4A78';
        ctx.strokeStyle = lagoon ? '#B3246A' : '#0C1440';
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.arc(sx, sy + radius * 0.2, radius * 1.5, Math.PI, 0);
        ctx.lineTo(sx + radius * 1.9, sy + radius * 1.6);
        ctx.lineTo(sx - radius * 1.9, sy + radius * 1.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    if (state.ball) {
      const B = state.ball;
      for (let k = 3; k; k--) {
        ctx.globalAlpha = 0.3 - k * 0.07;
        ball(B.x - B.vx * 0.011 * k, B.y - B.vy * 0.011 * k, B.c, radius * (1 - k * 0.1));
      }
      ctx.globalAlpha = 1;
      ball(B.x, B.y, B.c, radius);
    } else {
      const u = BubbleMotion.nx(state);
      ball(
        sx + 17 * (1 - u),
        sy + 3 * (1 - u) - Math.sin(u * Math.PI) * radius * 1.3,
        state.cur,
        radius * (0.7 + 0.3 * u),
      );
    }
    if (state.ball) ball(sx + 17, sy + 3, state.cur, radius * 0.7);
    else ball(sx + 17, sy + 3, state.nxt, Math.max(0.01, radius * 0.7 * BubbleMotion.nx(state)));
    ctx.font = golfFont(2.4, 800);
    ctx.fillStyle = lagoon ? '#2A2D3A' : 'rgba(255,255,255,.6)';
    ctx.textAlign = 'center';
    if (state.wv == null) ctx.fillText('Next', sx + 17, sy + 8.5);
  },
});
/* Bubble Shooter motion */
window.BubbleMotion = {
  Z: [0, 0],
  off(state, r, c, x, y, R) {
    const g = state.gl;
    if (!g) return this.Z;
    const a = (state.t || 0) - g.t;
    if (a < 0 || a > 0.34) return this.Z;
    if (r === g.r && c === g.c) {
      const k = a < 0.08 ? Math.pow(1 - a / 0.08, 2) : 0,
        w = a > 0.08 ? Math.sin(((a - 0.08) / 0.26) * Math.PI * 2) * Math.exp(-(a - 0.08) * 11) * R * 0.2 : 0;
      return [g.dx * k + g.vx * w, g.dy * k + g.vy * w];
    }
    const dx = x - g.x,
      dy = y - state.top - g.y,
      distance = Math.hypot(dx, dy);
    if (distance > R * 4.6 || distance < 0.01) return this.Z;
    const u = (a - 0.03 - (distance / R) * 0.012) / 0.24;
    if (u <= 0 || u >= 1) return this.Z;
    const m = R * 0.36 * (1 - distance / (R * 4.6)) * Math.sin(Math.PI * u) * (1 - u * 0.4);
    return [((dx / distance) * 0.6 + g.vx * 0.4) * m, ((dy / distance) * 0.6 + g.vy * 0.4) * m];
  },
  kick(state) {
    const a = ((state.t || 0) - (state.gsh == null ? -9 : state.gsh)) / 0.24;
    return a < 0 || a > 1 ? 0 : a < 0.18 ? a / 0.18 : Math.pow(1 - (a - 0.18) / 0.82, 2);
  },
  nx(state) {
    if (!state.gl) return 1;
    const progress = Math.max(0, Math.min(1, ((state.t || 0) - state.gl.t) / 0.22));
    return progress * progress * (3 - 2 * progress);
  },
  gy(state) {
    const g = state.gtp;
    if (!g) return 0;
    const u = ((state.t || 0) - g.t - 0.1) / 0.34;
    if (u >= 1) return 0;
    if (u <= 0) return -g.d;
    const e = u < 0.6 ? Math.pow(u / 0.6, 2) : 1 - 0.14 * Math.sin(((u - 0.6) / 0.4) * Math.PI);
    return -g.d * (1 - e);
  },
};
{
  const bubble = ARC.bubble;
  bubble.drawSliding = function (ctx, state, t) {
    const g = BubbleMotion.gy(state),
      T = state.top;
    if (!g) return bubble.drawBubbles(ctx, state, t);
    state.top = T + g;
    try {
      return bubble.drawBubbles(ctx, state, t);
    } finally {
      state.top = T;
    }
  };
}
