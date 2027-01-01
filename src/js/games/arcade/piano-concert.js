/* Piano Tiles: the concert */
/* Piano Tiles: concert stage, kinder taps, streak lights, the missed tile is shown */
const P = ARC.piano;
if (P) {
  const CONCERTS = [
    ['#5B3FA8', '#C45BB0', '#FFB3CC'],
    ['#234E9E', '#4F8FE0', '#B9E2FF'],
    ['#7A2E6E', '#F0628F', '#FFD0A8'],
    ['#17665F', '#3DB59C', '#D5F5C9'],
  ];

  const topOf = (state, i) => state.H - state.TH * (i + 1) + state.y - state.TH * 1.2;
  const endSign = (state, word) =>
    arcSign(state, word, state.score === 1 ? '1 tile' : `${state.score.toLocaleString()} tiles`, { rank: 4, ms: 2000 });
  P.hud = state =>
    state.score >= 150 ? '3 stars' : state.score >= 100 ? '2 stars' : state.score >= 50 ? '1 star' : 'Star at 50';
  P.tapTile = function (state, touch) {
    const lane = Math.max(0, Math.min(3, Math.floor(touch.x / 25))),
      next = state.next,
      ty = topOf(state, next),
      pad = state.started ? state.TH * 0.3 : 0;
    if (touch.y >= ty - pad && touch.y <= ty + state.TH + pad && lane === state.rows[next % state.rows.length]) {
      state.hit[next] = performance.now();
      state.next++;
      state.score++;
      state.started = true;
      const n = PIANO_SONG[next % PIANO_SONG.length];
      fx('note', { pitch: Math.pow(2, [0, 2, 4, 5, 7, 9, 11][n] / 12) });
      buzz(8);
      const cx = lane * 25 + 12.5;
      burst(state, cx, touch.y, 6, ['#fff', '#FFD3E4', '#FF7DB0'], 30, { up: 1, r: 0.8, l: 0.5 });
      (state.note || (state.note = [])).push({
        x: cx + (Math.random() - 0.5) * 8,
        y: touch.y - 4,
        t: performance.now(),
        k: next % 2,
      });
      if (state.score === 50 || state.score === 100 || state.score === 150) {
        state.starT = performance.now();
        arcPop(state, '★ ' + state.score + ' tiles!', 50, state.H * 0.36, '#FFD25E', true);
        burst(state, 50, state.H * 0.36, 26, ['#FFD25E', '#fff', '#FF7DB0'], 46, { s: 1, l: 0.9 });
        fx('note', { pitch: 2 });
        buzz([15, 30, 15]);
      }
      if (state.next >= state.rows.length - 6)
        for (let k = 0; k < 20; k++) state.rows.push(Math.floor(state.rnd() * 4));
    } else if (!state.started)
      return; // nothing is lost before the first tile
    else {
      state.over = true;
      endSign(state, 'Wrong tile!');
      state.miss = { lane, y: touch.y, t: performance.now() };
      shake(state, 4);
      fx('clank');
      buzz(40);
    }
  };
  P.stepTiles = function (state, dt) {
    if (!state.started) return;
    state.sp = Math.min(state.H * 2.4, state.sp + dt * state.H * 0.04);
    state.y += state.sp * dt;
    if (topOf(state, state.next) > state.H) {
      state.over = true;
      endSign(state, 'You missed one!');
      state.late = { t: performance.now(), y: state.y };
      shake(state, 4);
      fx('clank');
      buzz(40);
    }
  };
  /*
   * Piano Tiles: your character dances on the stage behind the lanes, real keys at the bottom that
   * press down, long tiles to hold.
   */
  {
    P.rules = [
      'Most tiles wins',
      'Tap the dark tiles from the bottom up.',
      'Keep your finger on a long tile to play both notes.',
      'Miss one or tap an empty lane and the song ends.',
      'It keeps getting faster. 50, 100 and 150 tiles earn a star.',
    ];

    P.how =
      'Dark tiles slide down four lanes. Tap each one before it reaches the bottom. Hold the long ones. It speeds up.';
    const keyboardTop = 17,
      LEN = (state, i) => {
        const L = state.lg || (state.lg = []);
        for (let count = L.length; count < state.rows.length - 1; count++) {
          const on =
            count > 7 &&
            !L[count - 1] &&
            !L[count - 2] &&
            (count * 7919 + state.rows[count] * 31 + state.rows[count + 1] * 17 + state.rows[count - 1] * 5) % 6 === 0;
          if (on) state.rows[count + 1] = state.rows[count];
          L[count] = on ? 1 : 0;
        }
        return L[i];
      },
      key = (state, l) => {
        (state.pr || (state.pr = [0, 0, 0, 0]))[l] = performance.now();
        state.bop = performance.now();
        state.bl = l;
      },
      star5 = (ctx, x, y, r) => {
        ctx.beginPath();
        for (let j = 0; j < 10; j++) {
          const q = j % 2 ? r * 0.45 : r,
            a = -Math.PI / 2 + (j * Math.PI) / 5;
          ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
        }
        ctx.closePath();
        ctx.fill();
      };

    P.down = function (state, p) {
      LEN(state, 0);
      const next = state.next,
        score = state.score,
        lane = Math.max(0, Math.min(3, Math.floor(p.x / 25))),
        now = performance.now();
      // one finger can touch the glass twice by accident: the second touch does not count
      if (lane === state.tapLane && now - state.tapAt < 90) return;
      P.tapTile(state, p);
      if (state.score > score) {
        key(state, lane);
        state.tapLane = lane;
        state.tapAt = now;
        if (LEN(state, next) && state.next === next + 1) state.hd = { i: next + 1, l: lane, y: p.y, id: p.id };
      }
    };
    P.move = function (state, p) {
      if (state.hd && state.hd.id === p.id) {
        if (Math.abs(p.x - (state.hd.l * 25 + 12.5)) > 20) state.hd = null;
        else state.hd.y = p.y;
      }
    };
    P.up = function (state, p) {
      if (state.hd && state.hd.id === p.id) state.hd = null;
    };
    P.step = function (state, dt) {
      LEN(state, 0);
      const head = state.hd;
      if (head && state.started && !state.over && state.next === head.i) {
        const y = topOf(state, head.i) + state.TH * 0.5;
        if (y >= Math.min(head.y, state.H - keyboardTop - 4)) {
          state.hd = null;
          const score = state.score;
          P.tapTile(state, { x: head.l * 25 + 12.5, y: topOf(state, head.i) + state.TH * 0.5 });
          if (state.score > score) {
            key(state, head.l);
            state.lhit = state.lhit || {};
            state.lhit[head.i] = 1;
            arcPop(state, 'Held!', head.l * 25 + 12.5, Math.max(34, topOf(state, head.i)), '#fff');
          }
        }
      }
      P.stepTiles(state, dt);
    };
    P.draw = function (ctx, state, t) {
      const height = state.H,
        tileHeight = state.TH,
        dt = tick(state, t),
        T = t / 1000,
        lv = Math.floor(state.score / 50) % 4,
        lineY = height * 0.74;
      LEN(state, 0);
      if (window.ArcadeScenery && ArcadeScenery.on.piano) ArcadeScenery.piano(ctx, state, t, lineY);
      else
        ctx.drawImage(
          still(state, 'pianoB' + lv, game => {
            const G = CONCERTS[lv],
              gradient = game.createLinearGradient(0, 0, 0, height);
            gradient.addColorStop(0, G[0]);
            gradient.addColorStop(0.62, G[1]);
            gradient.addColorStop(1, G[2]);
            game.fillStyle = gradient;
            game.fillRect(0, 0, 100, height);
            for (const [x, a] of [
              [12, 0.22],
              [50, 0],
              [88, -0.22],
            ]) {
              const gradient = game.createLinearGradient(0, 0, 0, height * 0.8);
              gradient.addColorStop(0, 'rgba(255,255,255,.3)');
              gradient.addColorStop(1, 'rgba(255,255,255,0)');
              game.fillStyle = gradient;
              game.beginPath();
              game.moveTo(x - 3, 0);
              game.lineTo(x + 3, 0);
              game.lineTo(x + 17 + a * 110, height * 0.8);
              game.lineTo(x - 17 + a * 110, height * 0.8);
              game.fill();
            }
            game.fillStyle = 'rgba(255,255,255,.5)';
            for (let i = 0; i < 34; i++) {
              game.globalAlpha = 0.2 + ((i * 7) % 5) * 0.12;
              game.beginPath();
              game.arc((i * 37.3) % 100, ((i * 61.7) % height) * 0.7, 0.3 + (i % 3) * 0.22, 0, 7);
              game.fill();
            }
            game.globalAlpha = 1;
            // the round stage
            game.fillStyle = 'rgba(40,14,70,.28)';
            game.beginPath();
            game.ellipse(50, lineY + 5, 47, 11, 0, 0, 7);
            game.fill();
            const f = game.createLinearGradient(0, lineY - 9, 0, lineY + 9);
            f.addColorStop(0, 'rgba(255,255,255,.78)');
            f.addColorStop(1, 'rgba(255,255,255,.34)');
            game.fillStyle = f;
            game.beginPath();
            game.ellipse(50, lineY, 45, 9.5, 0, 0, 7);
            game.fill();
          }),
          0,
          0,
          100,
          height,
        );
      /* your character keeps the beat, leaning to the key you hit */
      {
        const b = state.bop ? Math.min(1, (t - state.bop) / 260) : 1,
          k = 1 - b,
          sw = state.started ? (state.bl == null ? 1.5 : state.bl) - 1.5 : Math.sin(T * 2),
          up = state.started ? Math.sin(b * Math.PI) * 7 : Math.abs(Math.sin(T * 3)) * 2,
          w = 86,
          i9 = snowballKidPicture(me, state.over ? 'pout' : state.started ? 'cheer' : 'happy'),
          im = i9 && i9._h ? (state.im9 = i9) : state.im9;
        if (!state.pl9) {
          state.pl9 = 1;
          snowballKidPicture(me, 'cheer');
          snowballKidPicture(me, 'pout');
        }
        if (im && im._h) {
          const h = (w * im._h) / 200;
          ctx.save();
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = '#28104A';
          ctx.beginPath();
          ctx.ellipse(50 + sw * 3, lineY, 14 - up * 0.5, 3, 0, 0, 7);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.translate(50 + sw * 3, lineY - up);
          ctx.rotate(sw * 0.07 * (0.4 + k));
          ctx.scale(1 + k * 0.05, 1 - k * 0.06);
          ctx.drawImage(im, -w / 2, -h * 0.775, w, h);
          ctx.restore();
        }
      }
      /* lanes: a light veil so the dark tiles read first */
      for (let l = 0; l < 4; l++) {
        const a = state.pr ? Math.max(0, 1 - (t - state.pr[l]) / 260) : 0;
        ctx.fillStyle = l % 2 ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.3)';
        ctx.fillRect(l * 25, 0, 25, height);
        if (a > 0) {
          const gradient = ctx.createLinearGradient(0, height * 0.35, 0, height);
          gradient.addColorStop(0, 'rgba(255,125,176,0)');
          gradient.addColorStop(1, `rgba(255,125,176,${0.75 * a})`);
          ctx.fillStyle = gradient;
          ctx.fillRect(l * 25, height * 0.35, 25, height * 0.65);
        }
      }
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (let x = 25; x < 100; x += 25) ctx.fillRect(x - 0.15, 0, 0.3, height);
      ctx.save();
      shaken(ctx, state, dt);
      if (state.late) {
        const e = Math.min(1, (t - state.late.t) / 320);
        state.y = state.late.y - tileHeight * 1.25 * (1 - Math.pow(1 - e, 3));
      }
      const dark = (x, y, w, h, bad, next) => {
        ctx.fillStyle = 'rgba(30,14,60,.3)';
        ctx.beginPath();
        ctx.roundRect(x + 0.4, y + 1.8, w, h, 3);
        ctx.fill();
        const gradient = ctx.createLinearGradient(0, y, 0, y + h);
        gradient.addColorStop(0, bad ? '#FF7C86' : '#565B78');
        gradient.addColorStop(Math.min(0.2, 8 / h), bad ? '#EF4056' : '#2A2D3A');
        gradient.addColorStop(1, bad ? '#C91F3D' : '#141620');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 3);
        ctx.fill();
        ctx.strokeStyle = next ? '#FF7DB0' : 'rgba(255,255,255,.55)';
        ctx.lineWidth = next ? 1.1 : 0.45;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.34)';
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y + 1.2, w - 3, 2.2, 1.1);
        ctx.fill();
        if (bad) return;
        // polished like a grand piano: a slanted shine, and the stage lights along the lower edge
        const shine = ctx.createLinearGradient(x, y, x + w, y + h * 0.5);
        shine.addColorStop(0, 'rgba(255,255,255,.24)');
        shine.addColorStop(1, 'rgba(255,255,255,.03)');
        ctx.fillStyle = shine;
        ctx.beginPath();
        ctx.moveTo(x + 1.5, y + 4.4);
        ctx.lineTo(x + w * 0.62, y + 4.4);
        ctx.lineTo(x + w * 0.3, y + h - 3);
        ctx.lineTo(x + 1.5, y + h - 3);
        ctx.fill();
        const glow = ctx.createLinearGradient(0, y + h - 11, 0, y + h);
        glow.addColorStop(0, 'rgba(255,125,176,0)');
        glow.addColorStop(1, 'rgba(255,125,176,.5)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.roundRect(x + 0.5, y + h - 11, w - 1, 10.6, [0, 0, 2.6, 2.6]);
        ctx.fill();
      };
      for (let i = Math.max(0, state.next - 6); i < state.next + 8; i++) {
        const y = topOf(state, i);
        if (y > height || y + tileHeight < 0) continue;
        const row = state.rows[i % state.rows.length],
          x = row * 25 + 0.9,
          w = 23.2,
          h = tileHeight - 1.3,
          hit = state.hit[i],
          lg = LEN(state, i),
          tail = i > 0 && LEN(state, i - 1);
        if (hit) {
          if (tail || lg) continue;
          const e = Math.min(1, (t - hit) / 260);
          ctx.globalAlpha = (1 - e) * 0.9;
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.roundRect(x + e * 1.2, y + 0.6 + e * 1.2, w - e * 2.4, h - e * 2.4, 3);
          ctx.fill();
          if (e < 1) {
            ctx.strokeStyle = `rgba(255,255,255,${1 - e})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(x - e * 3, y + 0.6 - e * 3, w + e * 6, h + e * 6, 4);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          continue;
        }
        const bad = state.late && i === state.next && Math.floor((t - state.late.t) / 130) % 2 === 0;
        if (tail && !state.hit[i - 1]) continue; // drawn with its first half
        if (lg) {
          const y2 = topOf(state, i + 1);
          dark(x, y2 + 0.6, w, tileHeight * 2 - 1.3, bad, i === state.next);
          ctx.fillStyle = '#FF9CC6';
          ctx.beginPath();
          ctx.roundRect(x + w / 2 - 0.8, y2 + tileHeight * 0.42, 1.6, tileHeight * 1.05, 0.8);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x + w / 2, y2 + tileHeight * 1.5, 3.1, 0, 7);
          ctx.fill();
          ctx.fillStyle = '#fff';
          star5(ctx, x + w / 2, y2 + tileHeight * 0.36, 3);
          continue;
        }
        if (tail) {
          const on = state.hd && state.hd.i === i;
          dark(x, y + 0.6, w, on ? h + tileHeight * 0.5 : h, bad, i === state.next);
          if (on) {
            const gradient = ctx.createLinearGradient(0, y, 0, y + h + tileHeight * 0.5);
            gradient.addColorStop(0, 'rgba(255,125,176,.15)');
            gradient.addColorStop(1, 'rgba(255,125,176,.95)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(x, y + 0.6, w, h + tileHeight * 0.5, 3);
            ctx.fill();
            if (Math.random() < 0.4)
              burst(state, row * 25 + 12.5, Math.min(state.hd.y, height - keyboardTop), 1, ['#fff', '#FFD3E4'], 26, {
                up: 1,
                r: 0.7,
                l: 0.4,
              });
          }
          ctx.fillStyle = '#fff';
          star5(ctx, x + w / 2, y + tileHeight * 0.36, 3 * (on ? 1.25 + Math.sin(T * 14) * 0.12 : 1));
          continue;
        }
        dark(x, y + 0.6, w, h, bad, i === state.next);
        if (i === state.next && !state.started)
          arcadeText(ctx, 'START', row * 25 + 12.5, y + tileHeight / 2, 4.6 * (1 + Math.sin(T * 5) * 0.05), '#fff');
      }
      if (state.miss) {
        const e = (t - state.miss.t) / 1000;
        ctx.fillStyle = `rgba(239,64,86,${Math.floor(e * 8) % 2 ? 0.35 : 0.7})`;
        ctx.beginPath();
        ctx.roundRect(state.miss.lane * 25 + 0.9, state.miss.y - tileHeight / 2, 23.2, tileHeight, 2.8);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        const X = state.miss.lane * 25 + 12.5;
        ctx.beginPath();
        ctx.moveTo(X - 4, state.miss.y - 4);
        ctx.lineTo(X + 4, state.miss.y + 4);
        ctx.moveTo(X + 4, state.miss.y - 4);
        ctx.lineTo(X - 4, state.miss.y + 4);
        ctx.stroke();
      }
      /* the keys */
      {
        const y = height - keyboardTop;
        ctx.fillStyle = 'rgba(30,10,50,.35)';
        ctx.fillRect(0, y - 2.4, 100, 3);
        ctx.fillStyle = '#E2468A';
        ctx.fillRect(0, y - 1.4, 100, keyboardTop + 1.4);
        ctx.fillStyle = '#FF9CC6';
        ctx.fillRect(0, y - 1.4, 100, 0.6);
        for (let l = 0; l < 4; l++) {
          const a = state.pr ? Math.max(0, 1 - (t - state.pr[l]) / 220) : 0,
            on = state.hd && state.hd.l === l ? 1 : a,
            d = on * 1.8;
          ctx.fillStyle = '#B9A9C9';
          ctx.beginPath();
          ctx.roundRect(l * 25 + 0.4, y, 24.2, keyboardTop + 4, [0, 0, 2.4, 2.4]);
          ctx.fill();
          const gradient = ctx.createLinearGradient(0, y, 0, height);
          gradient.addColorStop(0, on > 0.05 ? '#FFD3E4' : '#FFFFFF');
          gradient.addColorStop(1, on > 0.05 ? '#FF9CC6' : '#F1EAF6');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.roundRect(l * 25 + 0.4, y, 24.2, keyboardTop - 3.2 + d, [0, 0, 2.4, 2.4]);
          ctx.fill();
          if (HAS_KEYS) arcadeText(ctx, 'DFJK'[l], l * 25 + 12.5, y + 8 + d, 4.6, '#7A6A8C');
        }
        for (const x of [25, 50, 75]) {
          const gradient = ctx.createLinearGradient(0, y, 0, y + 9);
          gradient.addColorStop(0, '#4A4E66');
          gradient.addColorStop(1, '#171923');
          ctx.fillStyle = 'rgba(30,14,60,.25)';
          ctx.beginPath();
          ctx.roundRect(x - 3.6, y, 8, 9.6, [0, 0, 1.6, 1.6]);
          ctx.fill();
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.roundRect(x - 4, y, 8, 8.8, [0, 0, 1.6, 1.6]);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.22)';
          ctx.fillRect(x - 2.8, y + 0.6, 1.2, 6.4);
        }
      }
      if (state.note) {
        for (const n of state.note) {
          const e = (t - n.t) / 800;
          if (e > 1) continue;
          ctx.globalAlpha = 1 - e;
          ctx.fillStyle = '#fff';
          const x = n.x + Math.sin(e * 6) * 2,
            y = n.y - e * 22;
          ctx.beginPath();
          ctx.ellipse(x, y, 1.7, 1.25, -0.4, 0, 7);
          ctx.fill();
          ctx.fillRect(x + 1.2, y - 6.4, 0.6, 6.4);
          ctx.beginPath();
          ctx.moveTo(x + 1.2, y - 6.4);
          ctx.quadraticCurveTo(x + 4.4, y - 5, x + 3.8, y - 2.6);
          ctx.quadraticCurveTo(x + 3.4, y - 4.4, x + 1.2, y - 4.4);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        state.note = state.note.filter(n => t - n.t < 800);
      }
      parts(ctx, state, dt);
      ctx.restore();
      const BY = 20,
        pr = Math.min(1, state.score / 150);
      ctx.fillStyle = 'rgba(42,45,58,.4)';
      ctx.beginPath();
      ctx.roundRect(14, BY, 72, 2.8, 1.4);
      ctx.fill();
      if (pr > 0) {
        ctx.fillStyle = '#FF2D87';
        ctx.beginPath();
        ctx.roundRect(14, BY, Math.max(2.8, 72 * pr), 2.8, 1.4);
        ctx.fill();
      }
      [50, 100, 150].forEach(v => {
        const x = 14 + (72 * v) / 150,
          on = state.score >= v,
          pp =
            on && state.starT && t - state.starT < 400 && v === Math.floor(state.score / 50) * 50
              ? 1 + Math.sin(((t - state.starT) / 400) * Math.PI) * 0.7
              : 1;
        ctx.fillStyle = 'rgba(42,45,58,.4)';
        star(ctx, x, BY + 1.9, 3.4 * pp);
        ctx.fillStyle = on ? '#FFD25E' : '#fff';
        star(ctx, x, BY + 1.4, 3 * pp);
      });
    };
  }
}
