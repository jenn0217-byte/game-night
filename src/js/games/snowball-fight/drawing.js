function sfDraw(T) {
  const S = SnowballState,
    cv = S.cv;
  if (!cv || !cv.isConnected) return;
  const c = cv.getContext('2d'),
    k = S.sc;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(sfBg(), 0, 0);
  const Lw = S.Lw;
  {
    const sh = S.shakeT && T - S.shakeT < 220 ? (1 - (T - S.shakeT) / 220) * 1.6 * S.sc : 0;
    sfLand(c, k, S.ox + (Math.random() - 0.5) * sh, S.oy + (Math.random() - 0.5) * sh);
  }
  const meCol = sfCol('me'),
    thCol = sfCol('them'),
    items = [];
  items.push({
    y: 58,
    f: () => {
      const sp = sfFortSprite(SF_F1, 110, 58);
      c.drawImage(sp, 110 - 22, 58 - 14, 44, 26);
    },
  });
  items.push({
    y: 32,
    f: () => {
      const sp = sfFortSprite(SF_F2, 50, 32);
      c.drawImage(sp, 50 - 22, 32 - 14, 44, 26);
    },
  });
  const s = SF.KH / 34;
  const kidItem = (K, col, isMine, idx) =>
    items.push({
      y: K.y + (K.down ? -2 : 0),
      f: () => {
        const pose = sfKidPose(K, T),
          sp = sfSprite(col, pose, isMine);
        // shadow falls to the lower right
        c.fillStyle = 'rgba(95,118,150,.26)';
        c.beginPath();
        c.ellipse(
          K.x + (K.down ? 2.2 : 3.6),
          K.y - 0.2,
          K.down ? 6.4 : 5,
          K.down ? 1.6 : 1.5,
          K.down ? 0 : -0.22,
          0,
          7,
        );
        c.fill();
        if (isMine && idx === S.sel && !K.down && S.phase !== 'menu') {
          c.strokeStyle = '#2F7598';
          c.lineWidth = 0.32;
          c.beginPath();
          c.ellipse(K.x, K.y + 0.3, 4.4, 1.75, 0, 0, 7);
          c.stroke();
          c.fillStyle = '#2F7598';
          [
            [-4.9, 0, -1],
            [4.9, 0, 1],
          ].forEach(([dx, dy, d]) => {
            c.beginPath();
            c.moveTo(K.x + dx + d * 0.9, K.y + 0.3);
            c.lineTo(K.x + dx, K.y - 0.25);
            c.lineTo(K.x + dx, K.y + 0.85);
            c.fill();
          });
          [
            [0, -2.15, -1],
            [0, 2.75, 1],
          ].forEach(([dx, dy, d]) => {
            c.beginPath();
            c.moveTo(K.x, K.y + dy + d * 0.6);
            c.lineTo(K.x - 0.5, K.y + dy);
            c.lineTo(K.x + 0.5, K.y + dy);
            c.fill();
          });
        }
        const hop =
          !K.down && isMine && (S.phase === 'won' || (S.phase === 'rend' && S.rendWin))
            ? -Math.abs(Math.sin(T / 140 + idx * 1.3)) * 2.2
            : 0;
        c.save();
        c.translate(K.x, K.y + hop);
        if (K.big) c.scale(1.35, 1.35);
        if (K.fx > 0 && !K.down) c.scale(-1, 1);
        c.drawImage(sp, -23 * s, -38 * s, 46 * s, 42 * s);
        c.restore();
        if (K.down && T - K.downT < 3200) {
          for (let i = 0; i < 3; i++) {
            const a = T / 260 + i * 2.09,
              sx = K.x - 2.6 + Math.cos(a) * 2.2,
              sy = K.y - 5 + Math.sin(a) * 0.8;
            c.fillStyle = '#FFD23F';
            c.strokeStyle = '#C98A00';
            c.lineWidth = 0.12;
            c.beginPath();
            for (let j = 0; j < 10; j++) {
              const r = j % 2 ? 0.35 : 0.85,
                aa = j * 0.628 - 1.57;
              c.lineTo(sx + Math.cos(aa) * r, sy + Math.sin(aa) * r);
            }
            c.closePath();
            c.fill();
            c.stroke();
          }
        }
        if (isMine && idx === S.sel && S.power && !K.down) {
          const by = K.y - SF.KH - 3.8 + Math.sin(T / 200) * 0.4;
          c.fillStyle = 'rgba(255,255,255,.95)';
          c.strokeStyle = 'rgba(47,117,152,.9)';
          c.lineWidth = 0.22;
          if (S.power === 'big') {
            c.beginPath();
            c.arc(K.x, by, 1.6, 0, 7);
            c.fill();
            c.stroke();
          } else
            [-1.7, 0, 1.7].forEach(o => {
              c.beginPath();
              c.arc(K.x + o, by, 0.8, 0, 7);
              c.fill();
              c.stroke();
            });
        }
        if (!K.down && (T - K.hitT < 2200 || (isMine && idx === S.sel && S.phase !== 'menu'))) {
          const mh = K.mh || SF.HITS;
          for (let i = 0; i < mh; i++) {
            const px = K.x + (i - (mh - 1) / 2) * 1.5,
              py = K.y - SF.KH * (K.big ? 1.35 : 1) - 1.6;
            c.fillStyle = i < mh - K.hits ? (isMine ? col : '#FFFFFF') : 'rgba(255,255,255,.55)';
            c.strokeStyle = 'rgba(40,60,90,.55)';
            c.lineWidth = 0.18;
            c.beginPath();
            c.arc(px, py, 0.55, 0, 7);
            c.fill();
            c.stroke();
          }
        }
        /* wind-up meter: green bars stacking up beside the kid */
        if (K.chg && !K.down) {
          const n = Math.ceil(K.charge * 10),
            bx = K.x + (K.fx > 0 ? -4.6 : 3.4);
          for (let i = 0; i < n; i++) {
            c.fillStyle = '#1F8A25';
            c.fillRect(bx - 0.08, K.y - 1.4 - i * 0.8 - 0.08, 1.66, 0.6);
            c.fillStyle = '#4BD34F';
            c.fillRect(bx, K.y - 1.4 - i * 0.8, 1.5, 0.44);
          }
        }
      },
    });
  for (const d of SF_DECO) items.push({ y: d[2], f: () => sfDeco(c, d) });
  for (const g of [...(S.gifts || []), ...(S.oppGifts || [])]) items.push({ y: g.y, f: () => sfGift(c, g, T) });
  for (const q of S.prints || []) {
    const a = Math.max(0, 1 - (T - q.t) / 9000) * 0.5;
    if (a <= 0) continue;
    c.fillStyle = `rgba(120,150,195,${a})`;
    c.beginPath();
    c.ellipse(q.x + q.s * 0.55, q.y, 0.42, 0.24, 0, 0, 7);
    c.fill();
  }
  S.them.forEach((K, i) => kidItem(K, thCol, false, i));
  S.mine.forEach((K, i) => kidItem(K, meCol, true, i));
  for (const b of S.balls)
    if (b.x != null)
      items.push({
        y: b.y + 0.01,
        f: () => {
          for (let i = 1; i < 4; i++) {
            const u = Math.max(0, (b.t - i * 0.035) / b.dur);
            if (u <= 0) break;
            const x = b.x0 + (b.tx - b.x0) * u,
              y = b.y0 + (b.ty - b.y0) * u,
              z = 7.5 * (1 - u) + b.pk * 4 * u * (1 - u);
            c.fillStyle = `rgba(255,255,255,${0.5 - i * 0.13})`;
            c.beginPath();
            c.arc(x, y - z, 1.18 - i * 0.22, 0, 7);
            c.fill();
          }
          c.fillStyle = 'rgba(70,70,74,.7)';
          c.beginPath();
          c.ellipse(b.x, b.y, 1.05, 0.5, 0, 0, 7);
          c.fill();
          c.fillStyle = '#FFFFFF';
          c.strokeStyle = '#4F5560';
          c.lineWidth = 0.26;
          c.beginPath();
          c.arc(b.x, b.y - b.z, b.big ? 2.3 : 1.18, 0, 7);
          c.fill();
          c.stroke();
        },
      });
  items.sort((a, b) => a.y - b.y).forEach(it => it.f());
  {
    const K = S.mine[S.sel],
      P = S.press;
    if (K && K.chg && P && P.chg && !K.down) {
      let dx = P.x - K.x,
        dy = P.y - K.y,
        L = Math.hypot(dx, dy);
      const A = sfAim(K, P.x, P.y);
      dx = A.x - K.x;
      dy = A.y - K.y;
      L = Math.hypot(dx, dy);
      if (L < 0.5) {
        dx = -1;
        dy = -0.55;
        L = Math.hypot(dx, dy);
      }
      dx /= L;
      dy /= L;
      const d = SF.RMIN + A.pw * (SF.RMAX - SF.RMIN),
        pk = 2.4 + d * 0.085,
        tx = K.x + dx * d,
        ty = K.y + dy * d;
      if (A.lock !== S.lockE) {
        S.lockE = A.lock;
        if (A.lock) {
          playSound('tap');
        }
      }
      for (let i = 1; i < 14; i++) {
        const u = i / 14,
          x = K.x + dx * d * u,
          y = K.y + dy * d * u,
          z = 7.5 * (1 - u) + pk * 4 * u * (1 - u);
        c.fillStyle = 'rgba(255,255,255,.95)';
        c.strokeStyle = 'rgba(47,117,152,.6)';
        c.lineWidth = 0.2;
        c.beginPath();
        c.arc(x, y - z, 0.6, 0, 7);
        c.fill();
        c.stroke();
      }
      const pu = 0.5 + 0.5 * Math.sin(T / 120);
      c.strokeStyle = 'rgba(47,117,152,.9)';
      c.lineWidth = 0.32;
      c.beginPath();
      c.ellipse(tx, ty, 2.4 + pu * 0.5, 1 + pu * 0.2, 0, 0, 7);
      c.stroke();
      c.fillStyle = 'rgba(47,117,152,.18)';
      c.fill();
      if (A.lock) {
        const E = A.lock,
          ks = E.big ? 1.35 : 1,
          r = 4.8 * ks + pu * 0.5;
        c.strokeStyle = 'rgba(226,48,64,.95)';
        c.lineWidth = 0.45;
        c.beginPath();
        c.ellipse(E.x, E.y + 0.3, r, r * 0.42, 0, 0, 7);
        c.stroke();
        c.fillStyle = 'rgba(226,48,64,.95)';
        [
          [-1, 0],
          [1, 0],
        ].forEach(([sx]) => {
          c.beginPath();
          c.moveTo(E.x + sx * (r + 0.2), E.y + 0.3);
          c.lineTo(E.x + sx * (r + 1.5), E.y - 0.35);
          c.lineTo(E.x + sx * (r + 1.5), E.y + 0.95);
          c.fill();
        });
        const hy = E.y - SF.KH * ks - 2.4 - Math.abs(Math.sin(T / 160)) * 0.6;
        c.beginPath();
        c.moveTo(E.x, hy + 1.3);
        c.lineTo(E.x - 0.9, hy);
        c.lineTo(E.x + 0.9, hy);
        c.fill();
      }
    }
  }
  sfSnowfall(c, T);
  // walk-to marker
  for (const m of S.marks) {
    const a = 1 - (T - m.t) / 700;
    c.strokeStyle = `rgba(47,117,152,${a})`;
    c.lineWidth = 0.3;
    c.beginPath();
    c.ellipse(m.x, m.y, 1.6 + (1 - a) * 1.4, 0.7 + (1 - a) * 0.6, 0, 0, 7);
    c.stroke();
  }
  for (const q of S.pops || []) {
    const u = (T - q.t) / 1200,
      a = u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25,
      sz = (q.big ? 3.6 : 2.8) * (u < 0.12 ? 0.6 + u * 3.3 : 1);
    c.globalAlpha = a;
    c.font = `900 ${sz}px Nunito,system-ui`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 0.55;
    c.strokeStyle = '#2F6E9C';
    c.lineJoin = 'round';
    const qx = Math.max(14, Math.min(SF.W - 14, q.x)),
      qy = Math.max(4.5, q.y - u * 4);
    c.strokeText(q.w, qx, qy);
    c.fillStyle = q.big ? '#FFC1DA' : '#FFFFFF';
    c.fillText(q.w, qx, qy);
    c.globalAlpha = 1;
  }
  // snow bursts
  for (const f of S.fx) {
    const u = (T - f.t) / 800,
      a = 1 - u;
    c.fillStyle = `rgba(255,255,255,${a})`;
    c.strokeStyle = `rgba(150,175,205,${a * 0.8})`;
    c.lineWidth = 0.18;
    const n = f.k === 'land' ? 5 : f.k === 'boom' ? 12 : 8,
      R = (f.k === 'land' ? 1.4 : f.k === 'boom' ? 4.5 : 2.2) * (0.5 + u);
    for (let i = 0; i < n; i++) {
      const an = (i * 6.283) / n + (f.k === 'bonk' ? 0.3 : 0),
        r = f.k === 'land' ? 0.55 : 0.75;
      c.beginPath();
      c.arc(
        f.x + Math.cos(an) * R,
        f.y + Math.sin(an) * R * (f.k === 'land' ? 0.45 : 0.8) - (f.k === 'land' ? 0 : u * 1.2),
        r * (1 - u * 0.4),
        0,
        7,
      );
      c.fill();
      c.stroke();
    }
  }
  /* first-time tips */
  if (S.phase === 'play') {
    const st = sfCoach();
    if (st) {
      const t =
        st === 'throw' ? 'Hold, slide the ring onto a kid, then let go' : 'Tap the snow to walk. Tap a kid to switch.';
      sfLand(c, 1, 0, 0);
      c.font = `800 ${Math.round(3.3 * S.sc)}px Nunito,system-ui`;
      const w = c.measureText(t).width + 8 * S.sc,
        h = 7 * S.sc,
        x = Lw / 2 - w / 2,
        y = S.oy + SF.H * S.sc - 12 * S.sc;
      c.fillStyle = 'rgba(30,52,82,.82)';
      c.beginPath();
      c.roundRect ? c.roundRect(x, y, w, h, h / 2) : c.rect(x, y, w, h);
      c.fill();
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(t, Lw / 2, y + h / 2 + 0.3 * S.sc);
      const pu = (T % 1400) / 1400,
        fx = x - 5 * S.sc,
        fy = y + h / 2;
      c.strokeStyle = `rgba(255,255,255,${1 - pu})`;
      c.lineWidth = 0.5 * S.sc;
      c.beginPath();
      c.arc(fx, fy, (1.2 + pu * 3) * S.sc, 0, 7);
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.95)';
      c.beginPath();
      c.arc(fx, fy, 1.2 * S.sc, 0, 7);
      c.fill();
    }
  }
  /* words, in the original's soft blue serif */
  sfLand(c, 1, 0, 0);
  const txt = (t, y, sz, col) => {
    c.font = `800 ${Math.round(sz * S.sc)}px 'Fredoka',"Arial Black",system-ui,sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.fillText(t, Lw / 2 + 1, y + 1);
    c.fillStyle = col || '#3A7DAE';
    c.fillText(t, Lw / 2, y);
  };
  const midY = S.oy + SF.H * S.sc * 0.47,
    ph = S.phase;
  if (ph === 'menu') txt('Snowball Fight', midY, 8.4);
  else if (ph === 'level' && S.greetAt && T - S.greetAt < 1700) {
    c.globalAlpha = Math.min(1, (1700 - (T - S.greetAt)) / 500);
    txt("Season's Greetings", midY, 7.2);
    c.globalAlpha = 1;
  } else if (ph === 'level' || ph === 'won') txt(ph === 'won' ? 'Well thrown!' : 'Level ' + S.level, midY, 7.2);
  else if (ph === 'over' && S.mode === 'solo') txt('Game over', midY - 4 * S.sc, 7.2);
  if (S.mode === 'solo' && ['play', 'won', 'level'].includes(ph) && S.score) {
    c.font = `700 ${Math.round(3.4 * S.sc)}px Georgia,serif`;
    c.textAlign = 'center';
    c.textBaseline = 'top';
    c.fillStyle = 'rgba(58,125,174,.9)';
    c.fillText(String(S.score), Lw / 2, S.oy + 2.5 * S.sc);
  } else if (ph === 'lobby') txt(`Waiting for ${nameOf(other(me))}…`, midY, 5.4);
  else if (ph === 'count') {
    const n = Math.ceil((S.goAt - T) / 1000);
    txt(S.myLost + S.oppLost ? `Round ${S.myLost + S.oppLost + 1}` : "Season's Greetings", midY - 5 * S.sc, 5.4);
    txt(String(Math.max(1, n)), midY + 4 * S.sc, 9);
  } else if (ph === 'rend') txt(S.rendWin ? 'You won the round!' : `${nameOf(other(me))} won the round!`, midY, 6);
  else if (ph === 'over' && S.mode === 'live') {
    const g = cur(),
      w = g && g.winner;
    txt(
      w === 'tie' ? 'It’s a tie!' : w === me ? 'You won!' : w ? `${nameOf(w)} won!` : 'Game over',
      midY - 4 * S.sc,
      7.2,
    );
  }
  if (S.mode === 'live' && ['play', 'count', 'rend'].includes(ph)) {
    // rounds won, small, top middle
    const y = S.oy + 5 * S.sc,
      dot = (x, on, col) => {
        c.beginPath();
        c.arc(x, y, 1.3 * S.sc, 0, 7);
        c.fillStyle = on ? col : 'rgba(255,255,255,.8)';
        c.fill();
        c.strokeStyle = col;
        c.lineWidth = 0.35 * S.sc;
        c.stroke();
      };
    c.font = `700 ${Math.round(3 * S.sc)}px Nunito,system-ui`;
    c.textBaseline = 'middle';
    c.fillStyle = '#3A5C7E';
    c.textAlign = 'right';
    c.fillText('You', Lw / 2 - 9 * S.sc, y);
    c.textAlign = 'left';
    c.fillText(nameOf(other(me)), Lw / 2 + 9 * S.sc, y);
    for (let i = 0; i < SF.WIN; i++) {
      dot(Lw / 2 - 6 * S.sc + i * 3.2 * S.sc, i < S.oppLost, meCol);
      dot(Lw / 2 + 2.8 * S.sc + i * 3.2 * S.sc, i < S.myLost, thCol);
    }
    if (S.lostConn) txt(`${nameOf(other(me))} lost connection…`, S.oy + SF.H * S.sc * 0.85, 3.6, '#7A8BA0');
  }
}
/* buttons on top of the field (turned with it on an upright phone) */
function sfUI() {
  const S = SnowballState,
    ov = document.getElementById('sfov');
  if (!S || !ov) return;
  const g = cur();
  const key = S.mode + S.phase + (g ? g.status : '') + sfColOf(me) + sfColOf(other(me));
  if (S.ui === key) return;
  S.ui = key;
  const b = (a, t, cls) => `<button class="btn ${cls || ''}" data-act="${a}">${t}</button>`,
    best = sfBest.get(),
    canLive = !!store.db && !practice;
  let h = '';
  if (S.phase === 'menu') {
    const done = g && g.status === 'done';
    const mine = sfColOf(me),
      theirs = sfColOf(other(me)),
      sw = `<div class="sfsw"><span>Your color</span>${SF_PAL.map(([n, c]) => `<button data-act="bb-col" data-c="${c}" aria-label="${n}" title="${n}" style="background:${c}" class="${c === mine ? 'on' : ''}"${c === theirs || (c === '#FF2D87' && !sfIsK(me)) ? ' disabled' : ''}></button>`).join('')}</div>`;
    h =
      sw +
      `<div class="sfrow">${b('bb-solo', 'On my own')}${canLive && !done ? b('bb-live', 'Play live with ' + esc(nameOf(other(me))), 'sfalt') : ''}</div><div class="sfnote">${done ? (g.winner === 'tie' ? 'Last game was a tie' : g.winner === me ? 'You won the last game' : esc(nameOf(g.winner)) + ' won the last game') : best ? 'Best on your own: level ' + best : 'Tap a kid, tap the snow to walk, hold to wind up'}</div>${done ? `<div class="sfrow">${b('bb-again', 'New live game', 'sfalt')}</div>` : ''}`;
  } else if (S.phase === 'over' && S.mode === 'solo')
    h = `<div class="sfnote sfbig">Level ${S.level} · ${S.score || 0} points${(S.score || 0) > (S.prevBestScore || 0) ? ' · new best!' : ' · best ' + (S.prevBestScore || 0)}</div><div class="sfrow">${b('bb-solo', 'Play again')}${b('bb-menu', 'Menu', 'sfalt')}</div>`;
  else if (S.phase === 'over' && S.mode === 'live')
    h = `<div class="sfrow">${b('bb-again', 'Play again')}${b('bb-menu', 'Menu', 'sfalt')}</div>`;
  else if (S.phase === 'lobby')
    h = `<div class="sfnote">They open this game and tap Play live</div><div class="sfrow">${b('bb-menu', 'Back', 'sfalt')}</div>`;
  ov.innerHTML = h;
  ov.className = 'sfov' + (h ? ' on' : '');
}

/*
 * Snowball Fight detail pass Art only. No rules, speeds or sizes change. Layers on top of
 * 63_snowball: kids get scarves, hat bands, hems, soles, a second arm and outlines; forts get
 * snow-block courses and packed snowballs; the field gets a frozen pond on the middle line, grass
 * tufts, little mounds, tracks, fences, rocks, a sled, a lamp, log pile, snowball piles, team flags
 * and a tree line in the side margins.
 */
