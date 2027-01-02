function snowballDraw(THREE) {
  const state = SnowballState,
    canvas = state.cv;
  if (!canvas || !canvas.isConnected) return;
  const ctx = canvas.getContext('2d'),
    score = state.sc;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(snowballBackground(), 0, 0);
  const landWidth = state.Lw;
  {
    const sh = state.shakeT && THREE - state.shakeT < 220 ? (1 - (THREE - state.shakeT) / 220) * 1.6 * state.sc : 0;
    snowballLand(ctx, score, state.ox + (Math.random() - 0.5) * sh, state.oy + (Math.random() - 0.5) * sh);
  }
  const meCol = snowballColor('me'),
    thCol = snowballColor('them'),
    items = [];
  items.push({
    y: 58,
    f: () => {
      const sp = snowballFortSprite(SNOWBALL_FORT_LEFT, 110, 58);
      ctx.drawImage(sp, 110 - 22, 58 - 14, 44, 26);
    },
  });
  items.push({
    y: 32,
    f: () => {
      const sp = snowballFortSprite(SNOWBALL_FORT_RIGHT, 50, 32);
      ctx.drawImage(sp, 50 - 22, 32 - 14, 44, 26);
    },
  });
  const s = SNOWBALL_FIELD.KH / 34;
  const kidItem = (item, col, isMine, idx) =>
    items.push({
      y: item.y + (item.down ? -2 : 0),
      f: () => {
        const pose = snowballKidPose(item, THREE),
          sp = snowballSprite(col, pose, isMine);
        // shadow falls to the lower right
        ctx.fillStyle = 'rgba(95,118,150,.26)';
        ctx.beginPath();
        ctx.ellipse(
          item.x + (item.down ? 2.2 : 3.6),
          item.y - 0.2,
          item.down ? 6.4 : 5,
          item.down ? 1.6 : 1.5,
          item.down ? 0 : -0.22,
          0,
          7,
        );
        ctx.fill();
        if (isMine && idx === state.sel && !item.down && state.phase !== 'menu') {
          ctx.strokeStyle = '#2F7598';
          ctx.lineWidth = 0.32;
          ctx.beginPath();
          ctx.ellipse(item.x, item.y + 0.3, 4.4, 1.75, 0, 0, 7);
          ctx.stroke();
          ctx.fillStyle = '#2F7598';
          [
            [-4.9, 0, -1],
            [4.9, 0, 1],
          ].forEach(([dx, dy, d]) => {
            ctx.beginPath();
            ctx.moveTo(item.x + dx + d * 0.9, item.y + 0.3);
            ctx.lineTo(item.x + dx, item.y - 0.25);
            ctx.lineTo(item.x + dx, item.y + 0.85);
            ctx.fill();
          });
          [
            [0, -2.15, -1],
            [0, 2.75, 1],
          ].forEach(([dx, dy, d]) => {
            ctx.beginPath();
            ctx.moveTo(item.x, item.y + dy + d * 0.6);
            ctx.lineTo(item.x - 0.5, item.y + dy);
            ctx.lineTo(item.x + 0.5, item.y + dy);
            ctx.fill();
          });
        }
        const hop =
          !item.down && isMine && (state.phase === 'won' || (state.phase === 'rend' && state.rendWin))
            ? -Math.abs(Math.sin(THREE / 140 + idx * 1.3)) * 2.2
            : 0;
        ctx.save();
        ctx.translate(item.x, item.y + hop);
        if (item.big) ctx.scale(1.35, 1.35);
        if (item.fx > 0 && !item.down) ctx.scale(-1, 1);
        ctx.drawImage(sp, -23 * s, -38 * s, 46 * s, 42 * s);
        ctx.restore();
        if (item.down && THREE - item.downT < 3200) {
          for (let i = 0; i < 3; i++) {
            const a = THREE / 260 + i * 2.09,
              sx = item.x - 2.6 + Math.cos(a) * 2.2,
              sy = item.y - 5 + Math.sin(a) * 0.8;
            ctx.fillStyle = '#FFD23F';
            ctx.strokeStyle = '#C98A00';
            ctx.lineWidth = 0.12;
            ctx.beginPath();
            for (let j = 0; j < 10; j++) {
              const r = j % 2 ? 0.35 : 0.85,
                aa = j * 0.628 - 1.57;
              ctx.lineTo(sx + Math.cos(aa) * r, sy + Math.sin(aa) * r);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
        if (isMine && idx === state.sel && state.power && !item.down) {
          const by = item.y - SNOWBALL_FIELD.KH - 3.8 + Math.sin(THREE / 200) * 0.4;
          ctx.fillStyle = 'rgba(255,255,255,.95)';
          ctx.strokeStyle = 'rgba(47,117,152,.9)';
          ctx.lineWidth = 0.22;
          if (state.power === 'big') {
            ctx.beginPath();
            ctx.arc(item.x, by, 1.6, 0, 7);
            ctx.fill();
            ctx.stroke();
          } else
            [-1.7, 0, 1.7].forEach(o => {
              ctx.beginPath();
              ctx.arc(item.x + o, by, 0.8, 0, 7);
              ctx.fill();
              ctx.stroke();
            });
        }
        if (!item.down && (THREE - item.hitT < 2200 || (isMine && idx === state.sel && state.phase !== 'menu'))) {
          const mh = item.mh || SNOWBALL_FIELD.HITS;
          for (let i = 0; i < mh; i++) {
            const px = item.x + (i - (mh - 1) / 2) * 1.5,
              py = item.y - SNOWBALL_FIELD.KH * (item.big ? 1.35 : 1) - 1.6;
            ctx.fillStyle = i < mh - item.hits ? (isMine ? col : '#FFFFFF') : 'rgba(255,255,255,.55)';
            ctx.strokeStyle = 'rgba(40,60,90,.55)';
            ctx.lineWidth = 0.18;
            ctx.beginPath();
            ctx.arc(px, py, 0.55, 0, 7);
            ctx.fill();
            ctx.stroke();
          }
        }
        /* wind-up meter: green bars stacking up beside the kid */
        if (item.chg && !item.down) {
          const n = Math.ceil(item.charge * 10),
            bx = item.x + (item.fx > 0 ? -4.6 : 3.4);
          for (let i = 0; i < n; i++) {
            ctx.fillStyle = '#1F8A25';
            ctx.fillRect(bx - 0.08, item.y - 1.4 - i * 0.8 - 0.08, 1.66, 0.6);
            ctx.fillStyle = '#4BD34F';
            ctx.fillRect(bx, item.y - 1.4 - i * 0.8, 1.5, 0.44);
          }
        }
      },
    });
  for (const d of SNOWBALL_DECO) items.push({ y: d[2], f: () => snowballDeco(ctx, d) });
  for (const g of [...(state.gifts || []), ...(state.oppGifts || [])])
    items.push({ y: g.y, f: () => snowballGift(ctx, g, THREE) });
  for (const q of state.prints || []) {
    const a = Math.max(0, 1 - (THREE - q.t) / 9000) * 0.5;
    if (a <= 0) continue;
    ctx.fillStyle = `rgba(120,150,195,${a})`;
    ctx.beginPath();
    ctx.ellipse(q.x + q.s * 0.55, q.y, 0.42, 0.24, 0, 0, 7);
    ctx.fill();
  }
  state.them.forEach((K, i) => kidItem(K, thCol, false, i));
  state.mine.forEach((K, i) => kidItem(K, meCol, true, i));
  for (const ball of state.balls)
    if (ball.x != null)
      items.push({
        y: ball.y + 0.01,
        f: () => {
          for (let i = 1; i < 4; i++) {
            const u = Math.max(0, (ball.t - i * 0.035) / ball.dur);
            if (u <= 0) break;
            const x = ball.x0 + (ball.tx - ball.x0) * u,
              y = ball.y0 + (ball.ty - ball.y0) * u,
              z = 7.5 * (1 - u) + ball.pk * 4 * u * (1 - u);
            ctx.fillStyle = `rgba(255,255,255,${0.5 - i * 0.13})`;
            ctx.beginPath();
            ctx.arc(x, y - z, 1.18 - i * 0.22, 0, 7);
            ctx.fill();
          }
          ctx.fillStyle = 'rgba(70,70,74,.7)';
          ctx.beginPath();
          ctx.ellipse(ball.x, ball.y, 1.05, 0.5, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#4F5560';
          ctx.lineWidth = 0.26;
          ctx.beginPath();
          ctx.arc(ball.x, ball.y - ball.z, ball.big ? 2.3 : 1.18, 0, 7);
          ctx.fill();
          ctx.stroke();
        },
      });
  items.sort((a, b) => a.y - b.y).forEach(it => it.f());
  {
    const thrower = state.mine[state.sel],
      press = state.press;
    if (thrower && thrower.chg && press && press.chg && !thrower.down) {
      let dx = press.x - thrower.x,
        dy = press.y - thrower.y,
        distance = Math.hypot(dx, dy);
      const aim = snowballAim(thrower, press.x, press.y);
      dx = aim.x - thrower.x;
      dy = aim.y - thrower.y;
      distance = Math.hypot(dx, dy);
      if (distance < 0.5) {
        dx = -1;
        dy = -0.55;
        distance = Math.hypot(dx, dy);
      }
      dx /= distance;
      dy /= distance;
      const reach = SNOWBALL_FIELD.RMIN + aim.pw * (SNOWBALL_FIELD.RMAX - SNOWBALL_FIELD.RMIN),
        pk = 2.4 + reach * 0.085,
        tx = thrower.x + dx * reach,
        ty = thrower.y + dy * reach;
      if (aim.lock !== state.lockE) {
        state.lockE = aim.lock;
        if (aim.lock) {
          playSound('tap');
        }
      }
      for (let i = 1; i < 14; i++) {
        const u = i / 14,
          x = thrower.x + dx * reach * u,
          y = thrower.y + dy * reach * u,
          z = 7.5 * (1 - u) + pk * 4 * u * (1 - u);
        ctx.fillStyle = 'rgba(255,255,255,.95)';
        ctx.strokeStyle = 'rgba(47,117,152,.6)';
        ctx.lineWidth = 0.2;
        ctx.beginPath();
        ctx.arc(x, y - z, 0.6, 0, 7);
        ctx.fill();
        ctx.stroke();
      }
      const pu = 0.5 + 0.5 * Math.sin(THREE / 120);
      ctx.strokeStyle = 'rgba(47,117,152,.9)';
      ctx.lineWidth = 0.32;
      ctx.beginPath();
      ctx.ellipse(tx, ty, 2.4 + pu * 0.5, 1 + pu * 0.2, 0, 0, 7);
      ctx.stroke();
      ctx.fillStyle = 'rgba(47,117,152,.18)';
      ctx.fill();
      if (aim.lock) {
        const lock = aim.lock,
          ks = lock.big ? 1.35 : 1,
          r = 4.8 * ks + pu * 0.5;
        ctx.strokeStyle = 'rgba(226,48,64,.95)';
        ctx.lineWidth = 0.45;
        ctx.beginPath();
        ctx.ellipse(lock.x, lock.y + 0.3, r, r * 0.42, 0, 0, 7);
        ctx.stroke();
        ctx.fillStyle = 'rgba(226,48,64,.95)';
        [
          [-1, 0],
          [1, 0],
        ].forEach(([sx]) => {
          ctx.beginPath();
          ctx.moveTo(lock.x + sx * (r + 0.2), lock.y + 0.3);
          ctx.lineTo(lock.x + sx * (r + 1.5), lock.y - 0.35);
          ctx.lineTo(lock.x + sx * (r + 1.5), lock.y + 0.95);
          ctx.fill();
        });
        const hy = lock.y - SNOWBALL_FIELD.KH * ks - 2.4 - Math.abs(Math.sin(THREE / 160)) * 0.6;
        ctx.beginPath();
        ctx.moveTo(lock.x, hy + 1.3);
        ctx.lineTo(lock.x - 0.9, hy);
        ctx.lineTo(lock.x + 0.9, hy);
        ctx.fill();
      }
    }
  }
  snowballSnowfall(ctx, THREE);
  // walk-to marker
  for (const mark of state.marks) {
    const a = 1 - (THREE - mark.t) / 700;
    ctx.strokeStyle = `rgba(47,117,152,${a})`;
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.ellipse(mark.x, mark.y, 1.6 + (1 - a) * 1.4, 0.7 + (1 - a) * 0.6, 0, 0, 7);
    ctx.stroke();
  }
  for (const pop of state.pops || []) {
    const u = (THREE - pop.t) / 1200,
      a = u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25,
      sz = (pop.big ? 3.6 : 2.8) * (u < 0.12 ? 0.6 + u * 3.3 : 1);
    ctx.globalAlpha = a;
    ctx.font = `900 ${sz}px Nunito,system-ui`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 0.55;
    ctx.strokeStyle = '#2F6E9C';
    ctx.lineJoin = 'round';
    const qx = Math.max(14, Math.min(SNOWBALL_FIELD.W - 14, pop.x)),
      qy = Math.max(4.5, pop.y - u * 4);
    ctx.strokeText(pop.w, qx, qy);
    ctx.fillStyle = pop.big ? '#FFC1DA' : '#FFFFFF';
    ctx.fillText(pop.w, qx, qy);
    ctx.globalAlpha = 1;
  }
  // snow bursts
  for (const f of state.fx) {
    const u = (THREE - f.t) / 800,
      a = 1 - u;
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.strokeStyle = `rgba(150,175,205,${a * 0.8})`;
    ctx.lineWidth = 0.18;
    const n = f.k === 'land' ? 5 : f.k === 'boom' ? 12 : 8,
      R = (f.k === 'land' ? 1.4 : f.k === 'boom' ? 4.5 : 2.2) * (0.5 + u);
    for (let i = 0; i < n; i++) {
      const an = (i * 6.283) / n + (f.k === 'bonk' ? 0.3 : 0),
        r = f.k === 'land' ? 0.55 : 0.75;
      ctx.beginPath();
      ctx.arc(
        f.x + Math.cos(an) * R,
        f.y + Math.sin(an) * R * (f.k === 'land' ? 0.45 : 0.8) - (f.k === 'land' ? 0 : u * 1.2),
        r * (1 - u * 0.4),
        0,
        7,
      );
      ctx.fill();
      ctx.stroke();
    }
  }
  /* first-time tips */
  if (state.phase === 'play') {
    const st = snowballCoach();
    if (st) {
      const t =
        st === 'throw' ? 'Hold, slide the ring onto a kid, then let go' : 'Tap the snow to walk. Tap a kid to switch.';
      snowballLand(ctx, 1, 0, 0);
      ctx.font = `800 ${Math.round(3.3 * state.sc)}px Nunito,system-ui`;
      const textWidth = ctx.measureText(t).width + 8 * state.sc,
        h = 7 * state.sc,
        x = landWidth / 2 - textWidth / 2,
        y = state.oy + SNOWBALL_FIELD.H * state.sc - 12 * state.sc;
      ctx.fillStyle = 'rgba(30,52,82,.82)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, textWidth, h, h / 2) : ctx.rect(x, y, textWidth, h);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t, landWidth / 2, y + h / 2 + 0.3 * state.sc);
      const pu = (THREE % 1400) / 1400,
        fx = x - 5 * state.sc,
        fy = y + h / 2;
      ctx.strokeStyle = `rgba(255,255,255,${1 - pu})`;
      ctx.lineWidth = 0.5 * state.sc;
      ctx.beginPath();
      ctx.arc(fx, fy, (1.2 + pu * 3) * state.sc, 0, 7);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      ctx.beginPath();
      ctx.arc(fx, fy, 1.2 * state.sc, 0, 7);
      ctx.fill();
    }
  }
  /* words, in the original's soft blue serif */
  snowballLand(ctx, 1, 0, 0);
  const txt = (t, y, sz, col) => {
    ctx.font = `800 ${Math.round(sz * state.sc)}px 'Fredoka',"Arial Black",system-ui,sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.fillText(t, landWidth / 2 + 1, y + 1);
    ctx.fillStyle = col || '#3A7DAE';
    ctx.fillText(t, landWidth / 2, y);
  };
  const greeting = () => (isChristmasGame() ? "Season's Greetings" : 'Ready to throw');
  const midY = state.oy + SNOWBALL_FIELD.H * state.sc * 0.47,
    phase = state.phase;
  if (phase === 'menu') txt('Snowball Fight', midY, 8.4);
  else if (phase === 'level' && state.greetAt && THREE - state.greetAt < 1700) {
    ctx.globalAlpha = Math.min(1, (1700 - (THREE - state.greetAt)) / 500);
    txt(greeting(), midY, 7.2);
    ctx.globalAlpha = 1;
  } else if (phase === 'level' || phase === 'won')
    txt(phase === 'won' ? 'Well thrown!' : 'Level ' + state.level, midY, 7.2);
  else if (phase === 'over' && state.mode === 'solo') txt('Game over', midY - 4 * state.sc, 7.2);
  if (state.mode === 'solo' && ['play', 'won', 'level'].includes(phase) && state.score) {
    ctx.font = `700 ${Math.round(3.4 * state.sc)}px Georgia,serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(58,125,174,.9)';
    ctx.fillText(String(state.score), landWidth / 2, state.oy + 2.5 * state.sc);
  } else if (phase === 'lobby') txt(`Waiting for ${nameOf(other(me))}…`, midY, 5.4);
  else if (phase === 'count') {
    const n = Math.ceil((state.goAt - THREE) / 1000);
    txt(
      state.myLost + state.oppLost ? `Round ${state.myLost + state.oppLost + 1}` : greeting(),
      midY - 5 * state.sc,
      5.4,
    );
    txt(String(Math.max(1, n)), midY + 4 * state.sc, 9);
  } else if (phase === 'rend')
    txt(state.rendWin ? 'You won the round!' : `${nameOf(other(me))} won the round!`, midY, 6);
  else if (phase === 'over' && state.mode === 'live') {
    const g = cur(),
      winner = g && g.winner;
    txt(
      winner === 'tie' ? 'It’s a tie!' : winner === me ? 'You won!' : winner ? `${nameOf(winner)} won!` : 'Game over',
      midY - 4 * state.sc,
      7.2,
    );
  }
  if (state.mode === 'live' && ['play', 'count', 'rend'].includes(phase)) {
    // rounds won, small, top middle
    const y = state.oy + 5 * state.sc,
      dot = (x, on, col) => {
        ctx.beginPath();
        ctx.arc(x, y, 1.3 * state.sc, 0, 7);
        ctx.fillStyle = on ? col : 'rgba(255,255,255,.8)';
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 0.35 * state.sc;
        ctx.stroke();
      };
    ctx.font = `700 ${Math.round(3 * state.sc)}px Nunito,system-ui`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3A5C7E';
    ctx.textAlign = 'right';
    ctx.fillText('You', landWidth / 2 - 9 * state.sc, y);
    ctx.textAlign = 'left';
    ctx.fillText(nameOf(other(me)), landWidth / 2 + 9 * state.sc, y);
    for (let i = 0; i < SNOWBALL_FIELD.WIN; i++) {
      dot(landWidth / 2 - 6 * state.sc + i * 3.2 * state.sc, i < state.oppLost, meCol);
      dot(landWidth / 2 + 2.8 * state.sc + i * 3.2 * state.sc, i < state.myLost, thCol);
    }
    if (state.lostConn)
      txt(`${nameOf(other(me))} lost connection…`, state.oy + SNOWBALL_FIELD.H * state.sc * 0.85, 3.6, '#7A8BA0');
  }
}
/* buttons on top of the field (turned with it on an upright phone) */
function drawSnowballUi() {
  const state = SnowballState,
    element = document.getElementById('sfov');
  if (!state || !element) return;
  const game = cur();
  const key = state.mode + state.phase + (game ? game.status : '') + snowballColorOf(me) + snowballColorOf(other(me));
  if (state.ui === key) return;
  state.ui = key;
  const b = (a, t, cls) => `<button class="btn ${cls || ''}" data-act="${a}">${t}</button>`,
    best = snowballBest.get(),
    canLive = !!store.db && !practice;
  let h = '';
  if (state.phase === 'menu') {
    const done = game && game.status === 'done';
    const mine = snowballColorOf(me),
      theirs = snowballColorOf(other(me)),
      sw = `<div class="sfsw"><span>Your color</span>${SNOWBALL_COLORS.map(([n, c]) => `<button data-act="bb-col" data-c="${c}" aria-label="${n}" title="${n}" style="background:${c}" class="${c === mine ? 'on' : ''}"${c === theirs || (c === '#FF2D87' && !usesPinkKid(me)) ? ' disabled' : ''}></button>`).join('')}</div>`;
    h =
      sw +
      `<div class="sfrow">${b('bb-solo', 'On my own')}${canLive && !done ? b('bb-live', 'Play live with ' + esc(nameOf(other(me))), 'sfalt') : ''}</div><div class="sfnote">${done ? (game.winner === 'tie' ? 'Last game was a tie' : game.winner === me ? 'You won the last game' : esc(nameOf(game.winner)) + ' won the last game') : best ? 'Best on your own: level ' + best : 'Tap a kid, tap the snow to walk, hold to wind up'}</div>${done ? `<div class="sfrow">${b('bb-again', 'New live game', 'sfalt')}</div>` : ''}`;
  } else if (state.phase === 'over' && state.mode === 'solo')
    h = `<div class="sfnote sfbig">Level ${state.level} · ${state.score || 0} points${(state.score || 0) > (state.prevBestScore || 0) ? ' · new best!' : ' · best ' + (state.prevBestScore || 0)}</div><div class="sfrow">${b('bb-solo', 'Play again')}${b('bb-menu', 'Menu', 'sfalt')}</div>`;
  else if (state.phase === 'over' && state.mode === 'live')
    h = `<div class="sfrow">${b('bb-again', 'Play again')}${b('bb-menu', 'Menu', 'sfalt')}</div>`;
  else if (state.phase === 'lobby')
    h = `<div class="sfnote">They open this game and tap Play live</div><div class="sfrow">${b('bb-menu', 'Back', 'sfalt')}</div>`;
  element.innerHTML = h;
  element.className = 'sfov' + (h ? ' on' : '');
}

/*
 * Snowball Fight detail pass Art only. No rules, speeds or sizes change. Layers on top of
 * 63_snowball: kids get scarves, hat bands, hems, soles, a second arm and outlines; forts get
 * snow-block courses and packed snowballs; the field gets a frozen pond on the middle line, grass
 * tufts, little mounds, tracks, fences, rocks, a sled, a lamp, log pile, snowball piles, team flags
 * and a tree line in the side margins.
 */
