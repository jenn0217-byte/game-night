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

  const topOf = (S, i) => S.H - S.TH * (i + 1) + S.y - S.TH * 1.2;
  P.hud = S => (S.score >= 150 ? '3 stars' : S.score >= 100 ? '2 stars' : S.score >= 50 ? '1 star' : 'Star at 50');
  P.tapTile = function (S, p) {
    const lane = Math.max(0, Math.min(3, Math.floor(p.x / 25))),
      i = S.next,
      ty = topOf(S, i),
      pad = S.started ? S.TH * 0.3 : 0;
    if (p.y >= ty - pad && p.y <= ty + S.TH + pad && lane === S.rows[i % S.rows.length]) {
      S.hit[i] = performance.now();
      S.next++;
      S.score++;
      S.started = true;
      const n = PT_SONG[i % PT_SONG.length];
      fx('note', { pitch: Math.pow(2, [0, 2, 4, 5, 7, 9, 11][n] / 12) });
      buzz(8);
      const cx = lane * 25 + 12.5;
      burst(S, cx, p.y, 6, ['#fff', '#FFD3E4', '#FF7DB0'], 30, { up: 1, r: 0.8, l: 0.5 });
      (S.note || (S.note = [])).push({
        x: cx + (Math.random() - 0.5) * 8,
        y: p.y - 4,
        t: performance.now(),
        k: i % 2,
      });
      if (S.score === 50 || S.score === 100 || S.score === 150) {
        S.starT = performance.now();
        arcPop(S, '★ ' + S.score + ' tiles!', 50, S.H * 0.36, '#FFD25E', true);
        burst(S, 50, S.H * 0.36, 26, ['#FFD25E', '#fff', '#FF7DB0'], 46, { s: 1, l: 0.9 });
        fx('note', { pitch: 2 });
        buzz([15, 30, 15]);
      }
      if (S.next >= S.rows.length - 6) for (let k = 0; k < 20; k++) S.rows.push(Math.floor(S.rnd() * 4));
    } else if (!S.started)
      return; // nothing is lost before the first tile
    else {
      S.over = true;
      S.miss = { lane, y: p.y, t: performance.now() };
      shake(S, 4);
      fx('clank');
      buzz(40);
    }
  };
  P.stepTiles = function (S, dt) {
    if (!S.started) return;
    S.sp = Math.min(S.H * 2.4, S.sp + dt * S.H * 0.04);
    S.y += S.sp * dt;
    if (topOf(S, S.next) > S.H) {
      S.over = true;
      S.late = { t: performance.now(), y: S.y };
      shake(S, 4);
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
    const KB = 17,
      LEN = (S, i) => {
        const L = S.lg || (S.lg = []);
        for (let k = L.length; k < S.rows.length - 1; k++) {
          const on =
            k > 7 &&
            !L[k - 1] &&
            !L[k - 2] &&
            (k * 7919 + S.rows[k] * 31 + S.rows[k + 1] * 17 + S.rows[k - 1] * 5) % 6 === 0;
          if (on) S.rows[k + 1] = S.rows[k];
          L[k] = on ? 1 : 0;
        }
        return L[i];
      },
      key = (S, l) => {
        (S.pr || (S.pr = [0, 0, 0, 0]))[l] = performance.now();
        S.bop = performance.now();
        S.bl = l;
      },
      star5 = (c, x, y, r) => {
        c.beginPath();
        for (let j = 0; j < 10; j++) {
          const q = j % 2 ? r * 0.45 : r,
            a = -Math.PI / 2 + (j * Math.PI) / 5;
          c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
        }
        c.closePath();
        c.fill();
      };

    P.down = function (S, p) {
      LEN(S, 0);
      const i = S.next,
        sc = S.score,
        lane = Math.max(0, Math.min(3, Math.floor(p.x / 25)));
      P.tapTile(S, p);
      if (S.score > sc) {
        key(S, lane);
        if (LEN(S, i) && S.next === i + 1) S.hd = { i: i + 1, l: lane, y: p.y };
      }
    };
    P.move = function (S, p) {
      if (S.hd) {
        if (Math.abs(p.x - (S.hd.l * 25 + 12.5)) > 20) S.hd = null;
        else S.hd.y = p.y;
      }
    };
    P.up = function (S) {
      S.hd = null;
    };
    P.step = function (S, dt) {
      LEN(S, 0);
      const h = S.hd;
      if (h && S.started && !S.over && S.next === h.i) {
        const y = topOf(S, h.i) + S.TH * 0.5;
        if (y >= Math.min(h.y, S.H - KB - 4)) {
          S.hd = null;
          const sc = S.score;
          P.tapTile(S, { x: h.l * 25 + 12.5, y: topOf(S, h.i) + S.TH * 0.5 });
          if (S.score > sc) {
            key(S, h.l);
            S.lhit = S.lhit || {};
            S.lhit[h.i] = 1;
            arcPop(S, 'Held!', h.l * 25 + 12.5, Math.max(34, topOf(S, h.i)), '#fff');
          }
        }
      }
      P.stepTiles(S, dt);
    };
    P.draw = function (c, S, t) {
      const H = S.H,
        TH = S.TH,
        dt = tick(S, t),
        T = t / 1000,
        lv = Math.floor(S.score / 50) % 4,
        FY = H * 0.74;
      LEN(S, 0);
      if (window.ArcadeScenery && ArcadeScenery.on.piano) ArcadeScenery.piano(c, S, t, FY);
      else
        c.drawImage(
          still(S, 'pianoB' + lv, g => {
            const G = CONCERTS[lv],
              q = g.createLinearGradient(0, 0, 0, H);
            q.addColorStop(0, G[0]);
            q.addColorStop(0.62, G[1]);
            q.addColorStop(1, G[2]);
            g.fillStyle = q;
            g.fillRect(0, 0, 100, H);
            for (const [x, a] of [
              [12, 0.22],
              [50, 0],
              [88, -0.22],
            ]) {
              const s = g.createLinearGradient(0, 0, 0, H * 0.8);
              s.addColorStop(0, 'rgba(255,255,255,.3)');
              s.addColorStop(1, 'rgba(255,255,255,0)');
              g.fillStyle = s;
              g.beginPath();
              g.moveTo(x - 3, 0);
              g.lineTo(x + 3, 0);
              g.lineTo(x + 17 + a * 110, H * 0.8);
              g.lineTo(x - 17 + a * 110, H * 0.8);
              g.fill();
            }
            g.fillStyle = 'rgba(255,255,255,.5)';
            for (let i = 0; i < 34; i++) {
              g.globalAlpha = 0.2 + ((i * 7) % 5) * 0.12;
              g.beginPath();
              g.arc((i * 37.3) % 100, ((i * 61.7) % H) * 0.7, 0.3 + (i % 3) * 0.22, 0, 7);
              g.fill();
            }
            g.globalAlpha = 1;
            // the round stage
            g.fillStyle = 'rgba(40,14,70,.28)';
            g.beginPath();
            g.ellipse(50, FY + 5, 47, 11, 0, 0, 7);
            g.fill();
            const f = g.createLinearGradient(0, FY - 9, 0, FY + 9);
            f.addColorStop(0, 'rgba(255,255,255,.78)');
            f.addColorStop(1, 'rgba(255,255,255,.34)');
            g.fillStyle = f;
            g.beginPath();
            g.ellipse(50, FY, 45, 9.5, 0, 0, 7);
            g.fill();
          }),
          0,
          0,
          100,
          H,
        );
      /* your character keeps the beat, leaning to the key you hit */
      {
        const b = S.bop ? Math.min(1, (t - S.bop) / 260) : 1,
          k = 1 - b,
          sw = S.started ? (S.bl == null ? 1.5 : S.bl) - 1.5 : Math.sin(T * 2),
          up = S.started ? Math.sin(b * Math.PI) * 7 : Math.abs(Math.sin(T * 3)) * 2,
          w = 86,
          i9 = sfImgBB(me, S.over ? 'pout' : S.started ? 'cheer' : 'happy'),
          im = i9 && i9._h ? (S.im9 = i9) : S.im9;
        if (!S.pl9) {
          S.pl9 = 1;
          sfImgBB(me, 'cheer');
          sfImgBB(me, 'pout');
        }
        if (im && im._h) {
          const h = (w * im._h) / 200;
          c.save();
          c.globalAlpha = 0.22;
          c.fillStyle = '#28104A';
          c.beginPath();
          c.ellipse(50 + sw * 3, FY, 14 - up * 0.5, 3, 0, 0, 7);
          c.fill();
          c.globalAlpha = 1;
          c.translate(50 + sw * 3, FY - up);
          c.rotate(sw * 0.07 * (0.4 + k));
          c.scale(1 + k * 0.05, 1 - k * 0.06);
          c.drawImage(im, -w / 2, -h * 0.775, w, h);
          c.restore();
        }
      }
      /* lanes: a light veil so the dark tiles read first */
      for (let l = 0; l < 4; l++) {
        const a = S.pr ? Math.max(0, 1 - (t - S.pr[l]) / 260) : 0;
        c.fillStyle = l % 2 ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.3)';
        c.fillRect(l * 25, 0, 25, H);
        if (a > 0) {
          const g = c.createLinearGradient(0, H * 0.35, 0, H);
          g.addColorStop(0, 'rgba(255,125,176,0)');
          g.addColorStop(1, `rgba(255,125,176,${0.75 * a})`);
          c.fillStyle = g;
          c.fillRect(l * 25, H * 0.35, 25, H * 0.65);
        }
      }
      c.fillStyle = 'rgba(255,255,255,.55)';
      for (let x = 25; x < 100; x += 25) c.fillRect(x - 0.15, 0, 0.3, H);
      c.save();
      shaken(c, S, dt);
      if (S.late) {
        const e = Math.min(1, (t - S.late.t) / 320);
        S.y = S.late.y - TH * 1.25 * (1 - Math.pow(1 - e, 3));
      }
      const dark = (x, y, w, h, bad, next) => {
        c.fillStyle = 'rgba(30,14,60,.3)';
        c.beginPath();
        c.roundRect(x + 0.4, y + 1.8, w, h, 3);
        c.fill();
        const g = c.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, bad ? '#FF7C86' : '#565B78');
        g.addColorStop(Math.min(0.2, 8 / h), bad ? '#EF4056' : '#2A2D3A');
        g.addColorStop(1, bad ? '#C91F3D' : '#141620');
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(x, y, w, h, 3);
        c.fill();
        c.strokeStyle = next ? '#FF7DB0' : 'rgba(255,255,255,.55)';
        c.lineWidth = next ? 1.1 : 0.45;
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,.2)';
        c.beginPath();
        c.roundRect(x + 1.5, y + 1.2, w - 3, 2.2, 1.1);
        c.fill();
      };
      for (let i = Math.max(0, S.next - 6); i < S.next + 8; i++) {
        const y = topOf(S, i);
        if (y > H || y + TH < 0) continue;
        const l = S.rows[i % S.rows.length],
          x = l * 25 + 0.9,
          w = 23.2,
          h = TH - 1.3,
          hit = S.hit[i],
          lg = LEN(S, i),
          tail = i > 0 && LEN(S, i - 1);
        if (hit) {
          if (tail || lg) continue;
          const e = Math.min(1, (t - hit) / 260);
          c.globalAlpha = (1 - e) * 0.9;
          c.fillStyle = '#fff';
          c.beginPath();
          c.roundRect(x + e * 1.2, y + 0.6 + e * 1.2, w - e * 2.4, h - e * 2.4, 3);
          c.fill();
          if (e < 1) {
            c.strokeStyle = `rgba(255,255,255,${1 - e})`;
            c.lineWidth = 1;
            c.beginPath();
            c.roundRect(x - e * 3, y + 0.6 - e * 3, w + e * 6, h + e * 6, 4);
            c.stroke();
          }
          c.globalAlpha = 1;
          continue;
        }
        const bad = S.late && i === S.next && Math.floor((t - S.late.t) / 130) % 2 === 0;
        if (tail && !S.hit[i - 1]) continue; // drawn with its first half
        if (lg) {
          const y2 = topOf(S, i + 1);
          dark(x, y2 + 0.6, w, TH * 2 - 1.3, bad, i === S.next);
          c.fillStyle = '#FF9CC6';
          c.beginPath();
          c.roundRect(x + w / 2 - 0.8, y2 + TH * 0.42, 1.6, TH * 1.05, 0.8);
          c.fill();
          c.beginPath();
          c.arc(x + w / 2, y2 + TH * 1.5, 3.1, 0, 7);
          c.fill();
          c.fillStyle = '#fff';
          star5(c, x + w / 2, y2 + TH * 0.36, 3);
          continue;
        }
        if (tail) {
          const on = S.hd && S.hd.i === i;
          dark(x, y + 0.6, w, on ? h + TH * 0.5 : h, bad, i === S.next);
          if (on) {
            const g = c.createLinearGradient(0, y, 0, y + h + TH * 0.5);
            g.addColorStop(0, 'rgba(255,125,176,.15)');
            g.addColorStop(1, 'rgba(255,125,176,.95)');
            c.fillStyle = g;
            c.beginPath();
            c.roundRect(x, y + 0.6, w, h + TH * 0.5, 3);
            c.fill();
            if (Math.random() < 0.4)
              burst(S, l * 25 + 12.5, Math.min(S.hd.y, H - KB), 1, ['#fff', '#FFD3E4'], 26, {
                up: 1,
                r: 0.7,
                l: 0.4,
              });
          }
          c.fillStyle = '#fff';
          star5(c, x + w / 2, y + TH * 0.36, 3 * (on ? 1.25 + Math.sin(T * 14) * 0.12 : 1));
          continue;
        }
        dark(x, y + 0.6, w, h, bad, i === S.next);
        if (i === S.next && !S.started)
          arcTxt(c, 'START', l * 25 + 12.5, y + TH / 2, 4.6 * (1 + Math.sin(T * 5) * 0.05), '#fff');
      }
      if (S.miss) {
        const e = (t - S.miss.t) / 1000;
        c.fillStyle = `rgba(239,64,86,${Math.floor(e * 8) % 2 ? 0.35 : 0.7})`;
        c.beginPath();
        c.roundRect(S.miss.lane * 25 + 0.9, S.miss.y - TH / 2, 23.2, TH, 2.8);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 1.6;
        c.lineCap = 'round';
        const X = S.miss.lane * 25 + 12.5;
        c.beginPath();
        c.moveTo(X - 4, S.miss.y - 4);
        c.lineTo(X + 4, S.miss.y + 4);
        c.moveTo(X + 4, S.miss.y - 4);
        c.lineTo(X - 4, S.miss.y + 4);
        c.stroke();
      }
      /* the keys */
      {
        const y = H - KB;
        c.fillStyle = 'rgba(30,10,50,.35)';
        c.fillRect(0, y - 2.4, 100, 3);
        c.fillStyle = '#E2468A';
        c.fillRect(0, y - 1.4, 100, KB + 1.4);
        c.fillStyle = '#FF9CC6';
        c.fillRect(0, y - 1.4, 100, 0.6);
        for (let l = 0; l < 4; l++) {
          const a = S.pr ? Math.max(0, 1 - (t - S.pr[l]) / 220) : 0,
            on = S.hd && S.hd.l === l ? 1 : a,
            d = on * 1.8;
          c.fillStyle = '#B9A9C9';
          c.beginPath();
          c.roundRect(l * 25 + 0.4, y, 24.2, KB + 4, [0, 0, 2.4, 2.4]);
          c.fill();
          const g = c.createLinearGradient(0, y, 0, H);
          g.addColorStop(0, on > 0.05 ? '#FFD3E4' : '#FFFFFF');
          g.addColorStop(1, on > 0.05 ? '#FF9CC6' : '#F1EAF6');
          c.fillStyle = g;
          c.beginPath();
          c.roundRect(l * 25 + 0.4, y, 24.2, KB - 3.2 + d, [0, 0, 2.4, 2.4]);
          c.fill();
        }
        for (const x of [25, 50, 75]) {
          const g = c.createLinearGradient(0, y, 0, y + 9);
          g.addColorStop(0, '#4A4E66');
          g.addColorStop(1, '#171923');
          c.fillStyle = 'rgba(30,14,60,.25)';
          c.beginPath();
          c.roundRect(x - 3.6, y, 8, 9.6, [0, 0, 1.6, 1.6]);
          c.fill();
          c.fillStyle = g;
          c.beginPath();
          c.roundRect(x - 4, y, 8, 8.8, [0, 0, 1.6, 1.6]);
          c.fill();
          c.fillStyle = 'rgba(255,255,255,.22)';
          c.fillRect(x - 2.8, y + 0.6, 1.2, 6.4);
        }
      }
      if (S.note) {
        for (const n of S.note) {
          const e = (t - n.t) / 800;
          if (e > 1) continue;
          c.globalAlpha = 1 - e;
          c.fillStyle = '#fff';
          const x = n.x + Math.sin(e * 6) * 2,
            y = n.y - e * 22;
          c.beginPath();
          c.ellipse(x, y, 1.7, 1.25, -0.4, 0, 7);
          c.fill();
          c.fillRect(x + 1.2, y - 6.4, 0.6, 6.4);
          c.beginPath();
          c.moveTo(x + 1.2, y - 6.4);
          c.quadraticCurveTo(x + 4.4, y - 5, x + 3.8, y - 2.6);
          c.quadraticCurveTo(x + 3.4, y - 4.4, x + 1.2, y - 4.4);
          c.fill();
        }
        c.globalAlpha = 1;
        S.note = S.note.filter(n => t - n.t < 800);
      }
      parts(c, S, dt);
      c.restore();
      const BY = 20,
        pr = Math.min(1, S.score / 150);
      c.fillStyle = 'rgba(42,45,58,.4)';
      c.beginPath();
      c.roundRect(14, BY, 72, 2.8, 1.4);
      c.fill();
      if (pr > 0) {
        c.fillStyle = '#FF2D87';
        c.beginPath();
        c.roundRect(14, BY, Math.max(2.8, 72 * pr), 2.8, 1.4);
        c.fill();
      }
      [50, 100, 150].forEach(v => {
        const x = 14 + (72 * v) / 150,
          on = S.score >= v,
          pp =
            on && S.starT && t - S.starT < 400 && v === Math.floor(S.score / 50) * 50
              ? 1 + Math.sin(((t - S.starT) / 400) * Math.PI) * 0.7
              : 1;
        c.fillStyle = 'rgba(42,45,58,.4)';
        star(c, x, BY + 1.9, 3.4 * pp);
        c.fillStyle = on ? '#FFD25E' : '#fff';
        star(c, x, BY + 1.4, 3 * pp);
      });
    };
  }
}
