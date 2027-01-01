/* Sky Hopper */
arcDefine('hopper', {
  title: 'Sky Hopper',
  endMs: 1500,
  leadSignAt: 0.3,
  blurb: 'Bounce up the grassy ledges. Don’t fall.',
  c1: '#7FB8FF',
  c2: '#3D62D8',
  icon: arcadeIcon(
    '#5B8DFF',
    '<ellipse cx="13" cy="28" rx="7" ry="3" fill="#fff"/><ellipse cx="26" cy="17" rx="7" ry="3" fill="#fff"/><ellipse cx="17" cy="9" rx="6" ry="2.6" fill="#FFD60A"/><circle cx="26" cy="10" r="3.4" fill="#FF7DB8"/>',
  ),
});

(() => {
  const hopper = ARC.hopper;
  if (!hopper) return;
})();
/*
 * Sky Hopper: fewer pads that never overlap, spacing widens slowly but always reachable, bigger
 * pup with a halo, clean top bar with a big height number, best-height lines (yours and the other
 * player's), pad types added gradually (moving, crumbling, vanishing), springs, propeller hat and
 * jetpack, stomp or shoot monsters (tap to shoot).
 */
(() => {
  const hopper = ARC.hopper;
  if (!hopper) return;
  const hopperPictures = {},
    im = k => {
      if (!hopperPictures[k]) {
        hopperPictures[k] = gamePicture(k);
      }
      const i = hopperPictures[k];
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
  const platformWidth = 20,
    PUP = 17;

  const free = (state, x, y) => !state.cl.some(q => Math.abs(q.y - y) < 8 && Math.abs(q.x - x) < platformWidth + 3);
  function gen(state) {
    while (state.lastY > state.top - 30) {
      const lvl = -state.lastY,
        gap = 11.5 + Math.min(6, lvl / 400) + state.rnd() * 3;
      state.lastY -= gap;
      const lastY = state.lastY;
      let x = 12 + state.rnd() * 76;
      for (let k = 0; k < 8 && !free(state, x, lastY); k++) x = 12 + state.rnd() * 76;
      const r = state.rnd();
      let k = 'g';
      if (lvl > 300 && r < Math.min(0.3, 0.08 + lvl / 8000)) k = 'b';
      else if (lvl > 900 && r < Math.min(0.45, 0.3 + lvl / 20000)) k = 'v';
      const platform = { x, y: lastY, k };
      if (k === 'b') platform.vx = (state.rnd() < 0.5 ? -1 : 1) * (9 + Math.min(14, lvl / 180));
      const r2 = state.rnd();
      if (k !== 'v') {
        if (lvl > 40 && r2 < 0.13) platform.spr = 1;
        else if (lvl > 350 && r2 < 0.16) platform.pu = 'dj_hat';
        else if (lvl > 1400 && r2 < 0.18) platform.pu = 'dj_jet';
      }
      if (window.hopperNewLedge) hopperNewLedge(state, platform, gap, lvl);
      state.cl.push(platform);
      if (lvl > 500 && state.rnd() < 0.22) {
        const bx = x + (x < 50 ? 1 : -1) * (32 + state.rnd() * 12),
          by = lastY + gap * 0.5;
        if (bx > 11 && bx < 89 && free(state, bx, by)) state.cl.push({ x: bx, y: by, k: 'r' });
      }
      if (lvl > 600 && state.rnd() < 0.06) {
        const mx = 15 + state.rnd() * 70,
          my = lastY - gap * 0.5;
        if (!state.cl.some(q => Math.abs(q.y - my) < 9 && Math.abs(q.x - mx) < 20))
          state.mon.push({ x: mx, y: my, k: 'dj_m' + (1 + Math.floor(state.rnd() * 4)), ph: state.rnd() * 6 });
      }
    }
  }
  hopper.initClimb = function (state) {
    state.p = { x: 50, y: 0, vy: -82, face: 1, fly: 0, fk: null };
    state.top0 = -(state.H || 170) * 0.8;
    state.top = state.top0;
    state.cl = [{ x: 50, y: 6, k: 'g' }];
    state.lastY = 6;
    state.hi = 0;
    state.tx = 50;
    state.mon = [];
    state.shots = [];
    state.hold = null;
    state.best = +Saved.get('gn-hop-best') || 0;
    try {
      const game = games.find(game => game.id === ARS.gid),
        o = game && game.res && game.res[other(me)];
      state.obest = o ? o.score : 0;
      state.oname = nameOf(other(me));
    } catch (_) {
      state.obest = 0;
    }
    gen(state);
  };
  hopper.down = function (state, p) {
    state.hold = { t: state.t, x: p.x, y: p.y, mv: 0 };
  };
  hopper.move = function (state, p) {
    const hold = state.hold;
    if (hold && Math.abs(p.x - hold.x) > 3) hold.mv = 1;
    state.tx = p.x;
    if (hold) hold.x2 = p.x;
  };
  hopper.up = function (state, p) {
    const hold = state.hold;
    state.hold = null;
    if (hold && !hold.mv && state.t - hold.t < 0.22 && !state.over) {
      state.shots.push({ x: state.p.x, y: state.p.y - PUP * 0.8 });
      playEffect('pop', { pitch: 1.5, vol: 0.4 });
    }
  };
  hopper.stepClimb = function (state, dt) {
    const player = state.p,
      height = state.H;
    if (state.hold && !state.hold.mv && state.t - state.hold.t > 0.15) state.tx = state.hold.x;
    // the sides are joined: to the far side the way out through the nearer edge is shorter
    let dx = state.tx - player.x;
    if (Math.abs(dx) > 60) dx -= Math.sign(dx) * 100;
    player.face = dx < -1 ? -1 : dx > 1 ? 1 : player.face;
    player.x += dx * Math.min(1, dt * 7);
    if (player.x < 0) player.x += 100;
    if (player.x > 100) player.x -= 100;
    if (player.fly > 0) {
      player.fly -= dt;
      player.vy = player.fk === 'dj_jet' ? -160 : -85;
      if (player.fly <= 0) player.fk = null;
    } else player.vy += 150 * dt;
    const py = player.y;
    player.y += player.vy * dt;
    for (const cloud of state.cl) {
      if (cloud.k === 'b' && cloud.vx) {
        cloud.x += cloud.vx * dt;
        if (cloud.x < 11 || cloud.x > 89) cloud.vx *= -1;
      }
      if (cloud.broke) cloud.fy = (cloud.fy || 0) + dt * 60;
      if (cloud.gone) cloud.ga = Math.max(0, (cloud.ga ?? 1) - dt * 3);
    }
    if (player.vy > 0 && !player.fly)
      for (const cloud of state.cl) {
        if (cloud.broke || cloud.gone) continue;
        if (
          py <= Math.max(cloud.y, cloud.wasY ?? cloud.y) &&
          player.y >= cloud.y &&
          Math.abs(player.x - cloud.x) < platformWidth / 2 + 2
        ) {
          if (cloud.k === 'r') {
            cloud.broke = 1;
            playEffect('crunch', { vol: 0.4 });
            continue;
          }
          player.y = cloud.y;
          const onS = cloud.spr && Math.abs(player.x - (cloud.x + 5)) < 5.5;
          player.vy = onS ? -138 : cloud.k === 'c' ? -116 : -82;
          if (cloud.k === 'c') {
            cloud.tT = state.t;
            playEffect('boing', { pitch: 0.85 });
          }
          if (cloud.k === 'v') cloud.gone = 1;
          if (onS) {
            cloud.sprT = state.t;
            playEffect('boing', { pitch: 1.1 });
          } else {
            playEffect('note', { pitch: 1.2 });
          }
        }
      }
    for (const cloud of state.cl) {
      if (!cloud.pu) continue;
      const ux = cloud.x - 4,
        uy = cloud.y - 5;
      if (Math.abs(player.x - ux) < 8 && Math.abs(player.y - PUP * 0.4 - uy) < 10) {
        player.fk = cloud.pu;
        player.fly = cloud.pu === 'dj_jet' ? 2.2 : 2.8;
        cloud.pu = null;
        arcPop(
          state,
          player.fk === 'dj_jet' ? 'JETPACK!' : 'PROPELLER!',
          player.x,
          player.y - state.top - 18,
          '#1F6BFF',
        );
        playEffect('whoosh');
      }
    }
    for (const shot of state.shots) shot.y -= 230 * dt;
    state.shots = state.shots.filter(shot => shot.y > state.top - 10 && !shot.hit);
    for (const monster of state.mon) {
      if (monster.dead) {
        monster.y += dt * 80;
        continue;
      }
      monster.x += Math.sin(state.t * 2 + monster.ph) * dt * 8;
      for (const shot of state.shots)
        if (Math.abs(shot.x - monster.x) < 7 && Math.abs(shot.y - (monster.y - 6)) < 8) {
          shot.hit = 1;
          monster.dead = 1;
          state.score += 50;
          arcPop(state, '+50', monster.x, monster.y - state.top - 12, '#FFD21F');
          playEffect('pop');
        }
      if (monster.dead) continue;
      if (Math.abs(player.x - monster.x) < 8 && Math.abs(player.y - (monster.y - 4)) < 8) {
        if (player.fly > 0 || (player.vy > 0 && py < monster.y - 6)) {
          monster.dead = 1;
          if (!player.fly) player.vy = -110;
          state.score += 50;
          arcPop(state, '+50', monster.x, monster.y - state.top - 12, '#FFD21F');
          playEffect('pop');
        } else if (window.hopperBubblePop && hopperBubblePop(state)) {
          monster.dead = 1;
        } else {
          state.over = true;
          arcPop(state, 'GOT YOU!', 50, height * 0.4, '#E0202E', true);
          playEffect('thunk');
        }
      }
    }
    const want = player.y - height * 0.5;
    if (want < state.top) state.top = want;
    const h = Math.max(0, Math.round(state.top0 - state.top));
    if (h > state.hi) {
      state.score += h - state.hi;
      state.hi = h;
    }
    state.cl = state.cl.filter(q => q.y < state.top + height + 12);
    state.mon = state.mon.filter(m => m.y < state.top + height + 20);
    gen(state);
    if (player.y > state.top + height + 8 && !state.over && !(window.hopperBubblePop && hopperBubblePop(state, 1))) {
      state.over = true;
      arcSign(state, 'You fell!', `${state.hi.toLocaleString()} high`, { rank: 4, ms: 2000, y: 0.4 });
      playEffect('whoosh');
    }
    if (state.over && state.hi > state.best) {
      Saved.set('gn-hop-best', String(state.hi));
    }
  };
  hopper.draw = function (ctx, state, t) {
    const height = state.H,
      newSky = !!window.hopperSky,
      off = -state.top % 6;
    if (newSky) hopperSky(ctx, state, t);
    else {
      ctx.fillStyle = '#FBF6E6';
      ctx.fillRect(0, 0, 100, height);
      ctx.strokeStyle = 'rgba(120,160,220,.35)';
      ctx.lineWidth = 0.25;
      for (let y = off; y < height; y += 6) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(100, y);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(230,90,90,.45)';
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(9, height);
      ctx.stroke();
    }
    /* best-height lines */
    const line = (hv, lab, col, shown = hv) => {
      if (!hv || hv < 0) return;
      const y = state.top0 - hv + height * 0.5 - state.top;
      if (y < 23 || y > height) return;
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.6;
      ctx.setLineDash([2, 1.4]);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(100, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = golfFont(3.3, 900);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = col;
      ctx.fillText(lab + ' ' + shown.toLocaleString(), 98, y - 0.6);
      ctx.restore();
    };
    line(state.best, 'Your best', '#1F6BFF');
    // their score counts bonuses too: the line stands where your score passes it
    if (state.obest)
      line(state.obest - (state.score - state.hi), (state.oname || 'Their') + '’s score', '#FF2D87', state.obest);
    for (const cloud of state.cl) {
      const y = cloud.y - state.top + (cloud.fy || 0);
      if (y < -10 || y > height + 10) continue;
      if (cloud.k === 'c') {
        hopperTrampoline(ctx, state, cloud, y);
        continue;
      }
      const pi = im(cloud.k === 'b' ? 'dj_blue' : cloud.k === 'r' ? 'dj_brown' : 'dj_green');
      if (pi) {
        const ph = (platformWidth * pi.naturalHeight) / pi.naturalWidth;
        ctx.save();
        if (cloud.k === 'v') {
          ctx.globalAlpha = 0.5 * (cloud.ga ?? 1);
        }
        ctx.drawImage(pi, cloud.x - platformWidth / 2, y - 1.6, platformWidth, ph);
        ctx.restore();
        if (cloud.k === 'v' && !cloud.gone) {
          ctx.save();
          ctx.strokeStyle = 'rgba(60,60,80,.6)';
          ctx.lineWidth = 0.35;
          ctx.setLineDash([1.2, 1]);
          ctx.strokeStyle = 'rgba(255,255,255,.95)';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.roundRect(cloud.x - platformWidth / 2 - 0.6, y - 2.2, platformWidth + 1.2, ph + 1.2, 2.6);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (cloud.spr) {
        const sq = cloud.sprT && state.t - cloud.sprT < 0.2;
        spr(ctx, 'dj_spring', cloud.x + 5, y + 0.6, sq ? 7.5 : 6.5);
      }
      if (cloud.pu) {
        const b = Math.sin(t / 200 + cloud.x) * 0.8;
        ctx.save();
        const gradient = ctx.createRadialGradient(cloud.x - 4, y - 6 + b, 0, cloud.x - 4, y - 6 + b, 7);
        gradient.addColorStop(0, 'rgba(255,230,90,.7)');
        gradient.addColorStop(1, 'rgba(255,230,90,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(cloud.x - 4, y - 6 + b, 7, 0, 7);
        ctx.fill();
        ctx.restore();
        spr(ctx, cloud.pu, cloud.x - 4, y - 1 + b, 8);
      }
    }
    if (window.hopperStars) hopperStars(ctx, state);
    for (const monster of state.mon) {
      const y = monster.y - state.top;
      if (y < -20 || y > height + 20) continue;
      ctx.save();
      if (monster.dead) ctx.globalAlpha = 0.6;
      spr(ctx, monster.k, monster.x, y, 14);
      ctx.restore();
    }
    ctx.fillStyle = newSky ? '#FF2D87' : '#3A2A1A';
    for (const shot of state.shots) {
      ctx.beginPath();
      ctx.arc(shot.x, shot.y - state.top, 1.3, 0, 7);
      ctx.fill();
    }
    const player = state.p,
      px = player.x,
      py = player.y - state.top + 1;
    if (newSky) hopperEffects(ctx, state);
    if (newSky) {
      const q = hopperSquash(state) * 0.2;
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(1 + q, 1 - q);
      ctx.translate(-px, -py);
    }
    if (!newSky) {
      const gradient = ctx.createRadialGradient(px, py - PUP * 0.42, 0, px, py - PUP * 0.42, PUP * 0.75);
      gradient.addColorStop(0, 'rgba(255,255,255,.95)');
      gradient.addColorStop(0.7, 'rgba(255,240,200,.55)');
      gradient.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(px, py - PUP * 0.42, PUP * 0.75, 0, 7);
      ctx.fill();
    }
    // half out on one side, half in on the other
    for (const x of px < 9 ? [px, px + 100] : px > 91 ? [px, px - 100] : [px])
      spr(
        ctx,
        player.fly > 0 ? 'dj_jump' : player.vy < -40 ? 'dj_jump' : player.vy > 40 ? 'dj_fall' : 'dj_stand',
        x,
        py,
        PUP,
        player.face < 0,
      );
    if (player.fly > 0)
      spr(
        ctx,
        player.fk,
        px + (player.fk === 'dj_jet' ? -PUP * 0.35 * player.face : 0),
        py - (player.fk === 'dj_jet' ? PUP * 0.25 : PUP * 1.0),
        player.fk === 'dj_jet' ? 9 : 10,
      );
    if (newSky) {
      ctx.restore();
      if (window.hopperTopLayer) hopperTopLayer(ctx, state, px, py);
      if (state.hi < 30 && !state.over)
        scorePill(ctx, handWords('Hold and slide to steer · tap to shoot', '← → steer · space shoots'), height * 0.92);
      return;
    }
    /* clean top bar with a big height number */
    ctx.fillStyle = '#FBF6E6';
    ctx.fillRect(0, 0, 100, 24);
    ctx.strokeStyle = 'rgba(60,60,80,.55)';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.moveTo(0, 24);
    for (let x = 0; x <= 100; x += 4) ctx.lineTo(x, 24 + Math.sin(x) * 0.5);
    ctx.stroke();
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = golfFont(2.4, 900);
    ctx.fillStyle = 'rgba(42,32,53,.6)';
    ctx.fillText('HEIGHT', 4, 19.2);
    ctx.font = golfFont(5.6, 900);
    ctx.fillStyle = '#2A2035';
    ctx.fillText(state.hi.toLocaleString(), 15, 19);
    ctx.restore();
    if (state.hi < 30 && !state.over) {
      ctx.save();
      ctx.font = golfFont(3.2, 900);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#2A2035';
      ctx.fillText('Hold and slide to steer · quick tap to shoot', 50, height * 0.92);
      ctx.restore();
    }
  };
})();
