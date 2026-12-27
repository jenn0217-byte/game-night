/* Made by tools/one-phone-screens.js from public/games/ornament.js. Do not edit here. */
/*
 * Ornament Toss rebuilt to the Sled Race / Snowman Stack standard. TV runs the physics; phones send
 * "toss". Rules (same core): take turns, 8 ornaments each, swipe up to toss, land on a hook to hang
 * it. Top hooks 50, middle 25, bottom 10. New: one hook sparkles each turn and counts double; the
 * star on top is worth 100 once; an ornament that drops onto the lowest boughs rests there for 5; two
 * hangs in a row is +10. While you drag on the phone the TV shows a dotted arc of where the toss
 * would go. Miss the tree and it smashes on the floor.
 */
window.OrnamentToss = function (E) {
  const { W, H, COL, text, figAt, headAt } = E,
    INK = '#16224A',
    PH = E.ph,
    TX = PH ? W / 2 : 800,
    OY = PH ? Math.round((H - 880) * 0.62) : 0,
    VX = PH ? 0.68 : 1;
  /* the name sits in the score pill, so the family is listed once, not twice */ const nmFit = (
    c,
    S,
    s,
    x,
    y,
    max,
    z,
  ) => {
    const n = (S && S.names && S.names[s]) || '';
    c.font = `900 ${z}px Fredoka, ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
    const w = c.measureText(n).width;
    text(c, n, x, y, w > max ? (z * max) / w : z, '#2A2D3A', 'left');
  };
  const sfx = k => {
      try {
        E.sfx(k);
      } catch (error) {
        report(error);
      }
    },
    now = () => performance.now() / 1000;
  /* 2 to 6 throwers: two keep their old spots; more stand in a row on each side of the tree */
  const SX = P =>
    PH
      ? P.map((s, i) => (P.length <= 2 ? [84, W - 84][i] : i % 2 ? W - 84 - (i >> 1) * 70 : 84 + (i >> 1) * 70))
      : P.length <= 2
        ? [230, 1370]
        : (() => {
            const nl = Math.ceil(P.length / 2),
              nr = P.length - nl,
              a = [];
            for (let i = 0; i < nl; i++) a.push(nl === 1 ? 230 : 130 + (i * 320) / (nl - 1));
            for (let i = 0; i < nr; i++) a.push(nr === 1 ? 1370 : 1150 + (i * 320) / (nr - 1));
            return a;
          })();
  const xOf = (G, s) => G.sx[G.P.indexOf(s)] || 230,
    sideOf = (G, s) => (xOf(G, s) < TX ? 1 : -1);
  let BG = null;
  function bg() {
    if (BG) return BG;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const q = cv.getContext('2d');
    q.translate(0, OY);
    /* log wall */
    for (let y = PH ? -Math.ceil(OY / 64) * 64 : 0, i = 0; y < 800; y += 64, i++) {
      const g = q.createLinearGradient(0, y, 0, y + 64);
      g.addColorStop(0, '#9A6336');
      g.addColorStop(0.45, '#7C4C26');
      g.addColorStop(1, '#4E2E15');
      q.fillStyle = g;
      q.fillRect(0, y, W, 64);
      q.fillStyle = 'rgba(0,0,0,.35)';
      q.fillRect(0, y + 61, W, 3);
      q.fillStyle = 'rgba(255,220,170,.10)';
      q.fillRect(0, y + 6, W, 5);
      q.strokeStyle = 'rgba(60,30,10,.35)';
      q.lineWidth = 2;
      for (let k = 0; k < 5; k++) {
        const kx = (i * 331 + k * 347) % W;
        q.beginPath();
        q.ellipse(kx, y + 30, 16, 7, 0, 0, 7);
        q.stroke();
      }
    }
    /* windows with a snowy night outside */
    for (const wx of PH ? [-40, W - 220] : [90, 1250]) {
      const g = q.createLinearGradient(0, 150, 0, 440);
      g.addColorStop(0, '#0B1433');
      g.addColorStop(1, '#3B4E86');
      q.fillStyle = g;
      q.fillRect(wx, 150, 260, 290);
      q.fillStyle = '#1B2B52';
      for (const [px, ph] of [
        [40, 120],
        [110, 160],
        [200, 130],
      ]) {
        q.beginPath();
        q.moveTo(wx + px, 440 - ph);
        q.lineTo(wx + px + ph * 0.32, 440);
        q.lineTo(wx + px - ph * 0.32, 440);
        q.fill();
      }
      q.fillStyle = '#EAF2FF';
      q.beginPath();
      q.moveTo(wx, 440);
      q.quadraticCurveTo(wx + 130, 395, wx + 260, 440);
      q.fill();
      q.fillStyle = '#fff';
      for (let k = 0; k < 26; k++) {
        q.beginPath();
        q.arc(wx + ((k * 71) % 250) + 5, 160 + ((k * 53) % 260), 1.5 + (k % 3), 0, 7);
        q.fill();
      }
      q.strokeStyle = '#3A220F';
      q.lineWidth = 16;
      q.strokeRect(wx, 150, 260, 290);
      q.lineWidth = 8;
      q.beginPath();
      q.moveTo(wx + 130, 150);
      q.lineTo(wx + 130, 440);
      q.moveTo(wx, 295);
      q.lineTo(wx + 260, 295);
      q.stroke();
      q.fillStyle = '#F6FAFF';
      q.beginPath();
      q.roundRect(wx - 18, 436, 296, 22, 10);
      q.fill();
    }
    /* floor + rug */
    const fg = q.createLinearGradient(0, 790, 0, H);
    fg.addColorStop(0, '#6B3F1F');
    fg.addColorStop(1, '#3E230F');
    q.fillStyle = fg;
    q.fillRect(0, 790, W, H - OY - 790);
    q.strokeStyle = 'rgba(0,0,0,.3)';
    q.lineWidth = 3;
    for (let x = -200; x < W + 200; x += 130) {
      q.beginPath();
      q.moveTo(TX + (x - TX) * 0.8, 790);
      q.lineTo(TX + (x - TX) * 1.25, H - (PH ? OY : 0));
      q.stroke();
    }
    q.fillStyle = 'rgba(0,0,0,.35)';
    q.fillRect(0, 786, W, 8);
    q.fillStyle = '#B8323A';
    q.beginPath();
    q.ellipse(TX, 838, 430, 40, 0, 0, 7);
    q.fill();
    q.strokeStyle = '#F4E3C7';
    q.lineWidth = 6;
    q.beginPath();
    q.ellipse(TX, 838, 395, 31, 0, 0, 7);
    q.stroke();
    /* tree: trunk, four scalloped tiers */
    q.fillStyle = '#5B3A1E';
    q.fillRect(TX - 30, 740, 60, 80);
    q.fillStyle = '#B8323A';
    q.beginPath();
    q.roundRect(TX - 62, 790, 124, 46, 10);
    q.fill();
    q.fillStyle = '#FFD24A';
    q.fillRect(TX - 62, 806, 124, 10);
    const tiers = [
      [530, 780],
      [390, 620],
      [250, 470],
      [130, 330],
    ];
    tiers.forEach(([yt, yb], i) => {
      const wb = (yb - 110) * 0.48,
        n = 7 - i,
        g = q.createLinearGradient(0, yt, 0, yb + 30);
      g.addColorStop(0, '#2FA862');
      g.addColorStop(1, '#14603A');
      q.fillStyle = g;
      q.beginPath();
      q.moveTo(TX, yt - 40);
      q.lineTo(TX + wb, yb);
      for (let k = 0; k < n; k++) {
        const x1 = TX + wb - (k + 1) * ((2 * wb) / n),
          xm = TX + wb - (k + 0.5) * ((2 * wb) / n);
        q.quadraticCurveTo(xm, yb + 44, x1, yb);
      }
      q.closePath();
      q.fill();
      q.fillStyle = 'rgba(255,255,255,.55)';
      for (let k = 0; k <= n; k++) {
        const x1 = TX + wb - k * ((2 * wb) / n);
        q.beginPath();
        q.ellipse(x1, yb + 1, 10, 4.5, 0, 0, 7);
        q.fill();
      }
      q.strokeStyle = 'rgba(10,60,30,.35)';
      q.lineWidth = 4;
      for (let k = 1; k < 5; k++) {
        const yy = yt + ((yb - yt) * k) / 5,
          ww = (yy - 110) * 0.4;
        q.beginPath();
        q.moveTo(TX - ww, yy);
        q.quadraticCurveTo(TX, yy + 22, TX + ww, yy);
        q.stroke();
      }
    });
    /* presents under the tree */
    [
      [TX - 250, 60, 54, '#3E8EF7'],
      [TX - 180, 44, 40, '#FFC83D'],
      [TX + 170, 66, 50, '#FF5FA8'],
      [TX + 250, 46, 42, '#3DD68C'],
    ].forEach(([x, w, h, col]) => {
      q.fillStyle = col;
      q.fillRect(x, 826 - h, w, h);
      q.fillStyle = 'rgba(255,255,255,.85)';
      q.fillRect(x + w / 2 - 5, 826 - h, 10, h);
      q.fillRect(x, 826 - h * 0.6, w, 8);
      q.strokeStyle = INK;
      q.lineWidth = 3;
      q.strokeRect(x, 826 - h, w, h);
    });
    /* warm vignette */
    const vg = q.createRadialGradient(TX, 430, 200, TX, 430, 1000);
    vg.addColorStop(0, 'rgba(255,190,110,.10)');
    vg.addColorStop(1, 'rgba(10,5,20,.55)');
    q.fillStyle = vg;
    q.fillRect(0, -OY, W, H);
    return (BG = cv);
  }
  function orn(c, x, y, r, col, kind, rot) {
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.fillStyle = '#D9B24A';
    c.beginPath();
    c.roundRect(-r * 0.28, -r * 1.28, r * 0.56, r * 0.4, 3);
    c.fill();
    c.strokeStyle = '#D9B24A';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(0, -r * 1.38, r * 0.16, 0, 7);
    c.stroke();
    c.fillStyle = col;
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.clip();
    if (kind === 1) {
      c.fillStyle = 'rgba(255,255,255,.85)';
      c.fillRect(-r, -r * 0.22, r * 2, r * 0.44);
      c.fillStyle = '#FFD24A';
      c.fillRect(-r, -r * 0.32, r * 2, r * 0.09);
      c.fillRect(-r, r * 0.23, r * 2, r * 0.09);
    } else if (kind === 2) {
      c.fillStyle = 'rgba(255,255,255,.85)';
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05;
        c.beginPath();
        c.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.14, 0, 7);
        c.fill();
      }
    } else {
      c.strokeStyle = 'rgba(255,255,255,.7)';
      c.lineWidth = r * 0.1;
      c.beginPath();
      c.moveTo(-r, r * 0.1);
      c.quadraticCurveTo(0, -r * 0.5, r, r * 0.1);
      c.stroke();
    }
    let g = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,30,.42)');
    c.fillStyle = g;
    c.fillRect(-r, -r, r * 2, r * 2);
    g = c.createRadialGradient(-r * 0.35, -r * 0.4, 0, -r * 0.35, -r * 0.4, r * 0.7);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(-r, -r, r * 2, r * 2);
    c.restore();
    c.strokeStyle = 'rgba(10,16,40,.6)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.stroke();
    c.restore();
  }
  const star = (c, x, y, ro, ri) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? ri : ro,
        a = -Math.PI / 2 + (i * Math.PI) / 5;
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.closePath();
  };
  function say(G, s, txt, col, size) {
    const L2 = G.sp[s],
      used = L2.filter(p => p.t < 0.9).map(p => p.row);
    let row = 0;
    while (used.includes(row)) row++;
    L2.push({ s: txt, t: 0, row, col: col || '#fff', size: size || 40 });
  }
  /*
   * the players' own 3D characters stand by the tree and really throw (flat picture until they are
   * loaded)
   */
  function orn3(c, G, s, x, fh, md) {
    const GN = window.GN3DG,
      cv = c.canvas,
      h = cv && cv.parentNode;
    if (!GN || !GN.overlay || !h || !h.isConnected) return false;
    const O = h.__ornO || (h.__ornO = GN.overlay(h));
    if (!O || !O.on) return false;
    const a = h.getBoundingClientRect(),
      b = cv.getBoundingClientRect();
    if (!a.width || !b.width) return false;
    const m = c.getTransform(),
      px = b.width / cv.width,
      py = b.height / cv.height,
      fx = (b.left - a.left + (m.a * x + m.e) * px) / a.width,
      fy = (b.top - a.top + (m.d * 846 + m.f) * py) / a.height,
      hh = ((fh * m.d * py) / a.height) * 5.44,
      K = O.k || (O.k = {}),
      sd = sideOf(G, s),
      k = [md, fx.toFixed(3), fy.toFixed(3), hh.toFixed(2)].join('|');
    if (K[s] !== k) {
      if (!O.place(s, fx, fy, md || 'idle', { h: hh, yaw: sd * 0.5 })) return false;
      K[s] = k;
    }
    if (G.ball && G.ball.s === s && O.tn !== G.n) {
      O.tn = G.n;
      O.act(s, 'throw', { yaw: sd * 1.1, then: 'idle' });
      try {
        const r = GN.rec(O.W, s);
        r.p.mixer.update(0.34);
      } catch (error) {
        report(error);
      }
    }
    return true;
  }
  function pickBonus(G) {
    const free = G.hooks.map((h, i) => (h.by ? -1 : i)).filter(i => i >= 0);
    G.bonus = free.length ? free[Math.floor(Math.random() * free.length)] : -1;
  }
  return {
    init(S) {
      const hooks = [],
        tiers = [
          [250, 50, 3],
          [380, 25, 4],
          [520, 25, 4],
          [660, 10, 5],
        ];
      for (const [y, v, n] of tiers) {
        const half = 60 + (y - 120) * 0.45;
        for (let i = 0; i < n; i++)
          hooks.push({
            x: TX - half * 0.8 + ((i + 0.5) * half * 1.6) / n,
            y: y + (i % 2) * 18,
            v,
            by: null,
            kind: (hooks.length * 2) % 3,
          });
      }
      const P = (S && S.pub && S.pub.P) || ['p1', 'p2'],
        per = P.length <= 2 ? 8 : P.length === 3 ? 6 : 5,
        fill = v => Object.fromEntries(P.map(x => [x, typeof v === 'function' ? v() : v]));
      const G = (window.__orn = {
        P,
        per,
        sx: SX(P),
        hooks,
        turn: P[0],
        left: fill(per),
        ball: null,
        shards: [],
        rest: [],
        pops: [],
        sp: fill(() => []),
        sc: fill(0),
        row: fill(0),
        mood: {},
        starBy: null,
        starT: 0,
        lead: null,
        bonus: -1,
        fin: 0,
        n: 0,
      });
      pickBonus(G);
      return G;
    },
    input(G, m) {
      if (m.a === 'aim') {
        if (m.s === G.turn && !G.ball) G.aim = m.y < -0.05 ? { s: m.s, x: +m.x || 0, y: +m.y || 0, t: now() } : null;
        return;
      }
      if (m.a !== 'toss' || G.ball || m.s !== G.turn || G.left[m.s] <= 0) return;
      if (!G.sp[m.s]) return;
      const side = sideOf(G, m.s),
        hy = Math.hypot(m.x, m.y),
        pw = Math.max(0.15, Math.min(1, hy)),
        up = Math.max(0.2, -m.y / (hy || 1)),
        sx = xOf(G, m.s);
      G.ball = {
        s: m.s,
        x: sx,
        y: 700,
        vx: (side * (240 + 420 * pw) * (1 - up * 0.35) + m.x * 520) * VX,
        vy: -(520 + 820 * pw) * (0.55 + up * 0.45),
        rot: 0,
        kind: G.n++ % 3,
        trail: [],
      };
      G.left[m.s]--;
      G.aim = null;
      sfx('whoosh');
    },
    step(G, dt, S) {
      if (!G.ball && G.turn && G.left[G.turn] > 0) {
        const k = G.turn + ':' + G.n;
        if (G.tk !== k) {
          G.tk = k;
          G.tAt = now();
          G.tWarn = 0;
        } else {
          const w = now() - G.tAt;
          if (w > 12 && !G.tWarn) {
            G.tWarn = 1;
            say(G, G.turn, '5 seconds!', '#fff', 38);
          }
          if (
            w > 17 ||
            (w > 4 &&
              S &&
              S.seats &&
              S.seats[G.turn] &&
              !S.seats[G.turn].on &&
              !S.seats[G.turn].bot) /* a phone that dropped off doesn't hold everyone up */
          )
            this.input(G, { a: 'toss', s: G.turn, x: (Math.random() - 0.5) * 0.3, y: -0.75 });
        }
      }
      const b = G.ball;
      if (!b) return;
      const T = now();
      b.vy += 900 * dt;
      const py = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += dt * 6;
      b.trail.push([b.x, b.y, T]);
      if (b.trail.length > 14) b.trail.shift();
      let end = false;
      if (!G.starBy && Math.hypot(b.x - TX, b.y - 98) < 46) {
        G.starBy = b.s;
        G.starT = T;
        G.sc[b.s] += 100;
        G.row[b.s]++;
        G.mood[b.s] = { m: 'cheer', t: T + 2 };
        say(G, b.s, 'THE STAR! +100', '#fff', 46);
        sfx('win');
        end = true;
      }
      if (!end)
        for (let i = 0; i < G.hooks.length; i++) {
          const h = G.hooks[i];
          if (h.by || b.vy <= -150 || Math.hypot(b.x - h.x, b.y - h.y) >= 34) continue;
          const dbl = i === G.bonus,
            v = h.v * (dbl ? 2 : 1);
          h.by = b.s;
          h.at = T;
          h.kind = b.kind;
          G.sc[b.s] += v;
          G.row[b.s]++;
          G.mood[b.s] = { m: 'cheer', t: T + 1.6 };
          say(G, b.s, (dbl ? 'DOUBLE! +' : '+') + v, '#fff', dbl ? 46 : 42);
          if (G.row[b.s] >= 2) {
            G.sc[b.s] += 10;
            say(G, b.s, G.row[b.s] + ' IN A ROW +10', '#7FE3FF', 34);
          }
          sfx(h.v === 50 || dbl ? 'win' : 'jingle');
          end = true;
          break;
        }
      if (!end && b.vy > 0 && py < 716 && b.y >= 716 && Math.abs(b.x - TX) < 290) {
        G.rest.push({ x: b.x, y: 722, s: b.s, kind: b.kind, at: T });
        G.sc[b.s] += 5;
        G.row[b.s] = 0;
        G.mood[b.s] = { m: 'happy', t: T + 1.2 };
        say(G, b.s, 'ON A BRANCH +5', '#FFFFFF', 40);
        sfx('pop');
        end = true;
      }
      if (!end && (b.y > 830 || b.x < -60 || b.x > W + 60)) {
        G.row[b.s] = 0;
        G.mood[b.s] = { m: 'pout', t: T + 1.6 };
        if (b.x > -60 && b.x < W + 60) {
          for (let i = 0; i < 16; i++)
            G.shards.push({
              x: b.x,
              y: Math.min(b.y, 826),
              vx: (Math.random() - 0.5) * 520,
              vy: -Math.random() * 380,
              t: 0,
              c: i % 3 ? COL[b.s] : '#fff',
              r: Math.random() * 6,
            });
          sfx('pop');
          say(G, b.s, 'MISSED!', '#fff', 36); /* miss */
        }
        end = true;
      }
      if (end) {
        G.ball = null;
        G.report = true;
        {
          const i0 = G.P.indexOf(G.turn);
          let nx = null;
          for (let k = 1; k <= G.P.length; k++) {
            const c2 = G.P[(i0 + k) % G.P.length];
            if (G.left[c2] > 0) {
              nx = c2;
              break;
            }
          }
          G.turn = nx;
        }
        pickBonus(G);
        if (!G.turn) {
          G.done = 2.2;
          G.fin = T;
        }
      }
    },
    draw(c, G, t, dt, S) {
      const T = now();
      c.drawImage(bg(), 0, 0);
      c.save();
      c.translate(0, OY);
      const top = Math.max(...G.P.map(x => G.sc[x])),
        tops = G.P.filter(x => G.sc[x] === top),
        lead = tops.length === 1 && top > 0 ? tops[0] : null;
      if (lead && G.lead && lead !== G.lead) {
        say(G, lead, 'TAKES THE LEAD!', '#fff', 34);
        sfx('ding');
      }
      if (lead) G.lead = lead;
      /* garland of lights along the wall top and down the tree */
      for (let i = 0; i < 33; i++) {
        const x = 25 + i * 50,
          y = 22 - (PH ? OY : 0) + Math.sin((i * Math.PI) / 2) * 9,
          on = (i + Math.floor(t * 2.5)) % 3 !== 0,
          lc = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'][i % 4];
        if (on) {
          c.globalAlpha = 0.3;
          c.fillStyle = lc;
          c.beginPath();
          c.arc(x, y, 14, 0, 7);
          c.fill();
          c.globalAlpha = 1;
        }
        c.fillStyle = on ? lc : '#5A4630';
        c.beginPath();
        c.ellipse(x, y, 5, 7, 0, 0, 7);
        c.fill();
      }
      const party = G.fin ? 6 : 2;
      for (let i = 0; i < 34; i++) {
        const y = 190 + i * 17,
          half = (y - 110) * 0.44,
          x = TX + Math.sin(i * 1.7) * half,
          on = (i + Math.floor(t * party)) % 4 !== 0,
          lc = ['#FF4F7B', '#FFC83D', '#7FE3FF', '#fff'][i % 4];
        if (!on) continue;
        c.globalAlpha = 0.28;
        c.fillStyle = lc;
        c.beginPath();
        c.arc(x, y, 12, 0, 7);
        c.fill();
        c.globalAlpha = 1;
        c.beginPath();
        c.arc(x, y, 4.5, 0, 7);
        c.fill();
      }
      /* star topper */
      {
        const pulse = 1 + Math.sin(t * 3) * 0.06,
          hit = G.starBy ? Math.max(0, 1 - (T - G.starT) / 1.2) : 0;
        const sg = c.createRadialGradient(TX, 98, 10, TX, 98, 120 + hit * 120);
        sg.addColorStop(0, `rgba(255,220,110,${0.5 + hit * 0.4})`);
        sg.addColorStop(1, 'rgba(255,220,110,0)');
        c.fillStyle = sg;
        c.beginPath();
        c.arc(TX, 98, 240, 0, 7);
        c.fill();
        c.save();
        c.translate(TX, 98);
        c.rotate(Math.sin(t) * 0.05);
        c.scale(pulse + hit * 0.5, pulse + hit * 0.5);
        c.fillStyle = '#FFD84D';
        c.strokeStyle = '#B8860B';
        c.lineWidth = 4;
        star(c, 0, 0, 52, 23);
        c.fill();
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,.6)';
        star(c, -6, -8, 20, 9);
        c.fill();
        c.restore();
        if (!G.starBy) text(c, '100', TX, 100, 22, '#7A4A00');
        else headAt(c, G.starBy, TX, 100, 20);
      }
      /* hooks and hung ornaments */
      G.hooks.forEach((h, i) => {
        if (h.by) {
          const age = T - h.at,
            sw = Math.sin(t * 2 + h.x) * 0.08 + Math.sin(age * 9) * 0.5 * Math.max(0, 1 - age / 1.4);
          c.save();
          c.translate(h.x, h.y - 30);
          c.rotate(sw);
          c.strokeStyle = '#E6D08A';
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(0, 12);
          c.stroke();
          orn(c, 0, 40, 22, COL[h.by], h.kind);
          c.restore();
          return;
        }
        const dbl = i === G.bonus && !!G.turn,
          col = h.v === 50 ? '#FFD84D' : h.v === 25 ? '#fff' : '#CFE8D6',
          p = 1 + Math.sin(t * 5 + i) * 0.05;
        if (dbl) {
          c.globalAlpha = 0.35 + Math.sin(t * 8) * 0.15;
          c.fillStyle = '#FFD24A';
          c.beginPath();
          c.arc(h.x, h.y, 44, 0, 7);
          c.fill();
          c.globalAlpha = 1;
          for (let k = 0; k < 4; k++) {
            const a = t * 2 + (k * Math.PI) / 2;
            c.fillStyle = '#fff';
            star(c, h.x + Math.cos(a) * 44, h.y + Math.sin(a) * 44, 8, 3);
            c.fill();
          }
        }
        c.fillStyle = 'rgba(11,20,51,.88)'; /* hook */
        c.beginPath();
        c.arc(h.x, h.y, 27 * p, 0, 7);
        c.fill();
        c.strokeStyle = col;
        c.lineWidth = 5;
        c.setLineDash([9, 7]);
        c.lineDashOffset = -t * 20;
        c.beginPath();
        c.arc(h.x, h.y, 27 * p, 0, 7);
        c.stroke();
        c.setLineDash([]);
        c.strokeStyle = '#E6D08A';
        c.lineWidth = 4;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(h.x, h.y - 44);
        c.lineTo(h.x, h.y - 30);
        c.stroke();
        text(c, String(dbl ? h.v * 2 : h.v), h.x, h.y + 1, 24, dbl ? '#FFD24A' : col);
        if (dbl) text(c, 'Double', h.x, h.y + 48, 22, '#fff', 'center', '#A82868'); /* dbl */
      });
      for (const r of G.rest) orn(c, r.x, r.y, 18, COL[r.s], r.kind, Math.sin(t + r.x) * 0.1);
      /* throwers */
      const many = G.P.length > 2,
        FH = PH ? (many ? 205 : 250) : many ? 420 : 460;
      for (const s of G.P) {
        const x = xOf(G, s),
          mine = G.turn === s && !G.ball,
          md = G.mood[s] && G.mood[s].t > T ? G.mood[s].m : lead === s ? 'happy' : '';
        if (mine) {
          const sg = c.createRadialGradient(x, 830, 20, x, 830, 190);
          sg.addColorStop(0, 'rgba(255,220,110,.45)');
          sg.addColorStop(1, 'rgba(255,220,110,0)');
          c.fillStyle = sg;
          c.beginPath();
          c.ellipse(x, 830, 190, 46, 0, 0, 7);
          c.fill();
        }
        orn3(c, G, s, x, FH, md) || figAt(c, s, x, PH ? 846 : 908, FH, md);
        if (mine) orn(c, x + sideOf(G, s) * (many ? 58 : 70), 700 + Math.sin(t * 5) * 6, 22, COL[s], G.n % 3);
        /* chip */
        const pi = G.P.indexOf(s),
          nl = Math.ceil(G.P.length / 2),
          cw = many ? 310 : 348,
          hx = many ? (pi < nl ? 20 : W - 20 - cw) : s === 'p1' ? 20 : W - 20 - cw,
          hy = PH
            ? 60 - OY + (many ? (pi < nl ? pi : pi - nl) * 104 : 0)
            : many
              ? 56 + (pi < nl ? pi : pi - nl) * 104
              : 56;
        /* chips down each side, clear of the star */ {
          const gg = c.createLinearGradient(0, hy, 0, hy + 84);
          gg.addColorStop(0, '#ffffff');
          gg.addColorStop(1, '#FFF3F8');
          c.fillStyle = 'rgba(20,5,30,.28)';
          c.beginPath();
          c.roundRect(hx, hy + 6, cw, 84, 42);
          c.fill();
          c.fillStyle = gg;
          c.beginPath();
          c.roundRect(hx, hy, cw, 84, 42);
          c.fill();
          c.strokeStyle = mine ? '#F2559A' : COL[s];
          c.lineWidth = mine ? 7 : 4;
          c.stroke();
        }
        headAt(c, s, hx + 42, hy + 42, 31);
        if (PH) text(c, String(G.sc[s]), hx + (many ? 120 : 140), hy + 44, many ? 46 : 52, '#2A2D3A', 'center', '#fff');
        else {
          nmFit(c, S, s, hx + 84, hy + 25, cw - 84 - (many ? 116 : 140), 24);
          text(c, String(G.sc[s]), hx + 84, hy + 57, 38, '#2A2D3A', 'left');
        }
        for (let k = 0; k < G.per; k++) {
          const pr = many ? 3 : 4,
            ox = hx + (many ? cw - 98 : 226) + (k % pr) * 28,
            oy = hy + 28 + Math.floor(k / pr) * 30;
          if (k < G.left[s]) orn(c, ox, oy + 4, 9, COL[s], 0);
          else {
            c.fillStyle = 'rgba(42,45,58,.14)';
            c.beginPath();
            c.arc(ox, oy + 4, 9, 0, 7);
            c.fill();
          }
        }
        if (lead === s) {
          c.fillStyle = '#FFD24A';
          c.strokeStyle = INK;
          c.lineWidth = 3;
          const kx = hx + 42,
            ky = hy - 6;
          c.beginPath();
          c.moveTo(kx - 22, ky);
          c.lineTo(kx - 26, ky - 24);
          c.lineTo(kx - 11, ky - 12);
          c.lineTo(kx, ky - 30);
          c.lineTo(kx + 11, ky - 12);
          c.lineTo(kx + 26, ky - 24);
          c.lineTo(kx + 22, ky);
          c.closePath();
          c.fill();
          c.stroke();
        }
        if (mine && (PH || !(many && G.sp[s].length))) {
          text(
            c,
            S && S.names && S.names[s] === 'You' ? 'Your toss' : (S && S.names ? S.names[s] : 'Your') + "'s toss",
            many ? Math.min(W - 200, Math.max(200, x)) : hx + cw / 2,
            many ? (PH ? 488 : 374) : hy + 120,
            PH || many ? 46 : 54,
            '#fff',
            'center',
            '#A82868',
          ); /* toss */ /* above the head, it was hidden behind it */
          const bb = Math.sin(t * 5) * 7;
          if (PH) text(c, '▼', x, 566 + bb, 44, '#F2559A', 'center', '#fff');
          else text(c, '▼', x, (many ? 412 : 470) + bb * (many ? 0.6 : 1), many ? 34 : 44, '#F2559A', 'center', '#fff');
        } /* turn */
        const L2 = G.sp[s];
        for (const p of L2) {
          p.t += dt;
          const a = p.t < 0.12 ? p.t / 0.12 : Math.max(0, 1 - (p.t - 1.1) / 0.4),
            k2 = p.t < 0.18 ? 1 + (0.18 - p.t) * 2 : 1;
          c.globalAlpha = a;
          text(
            c,
            p.s,
            many ? Math.min(W - 170, Math.max(170, x)) : s === 'p1' ? 24 : W - 24,
            (many ? 400 : 520) + p.row * 54 - Math.min(1, p.t) * 8,
            p.size * k2 * (many ? 0.85 : 1),
            p.col,
            many ? 'center' : s === 'p1' ? 'left' : 'right',
            '#A82868',
          );
        }
        c.globalAlpha = 1;
        G.sp[s] = L2.filter(p => p.t < 1.5);
      }
      /* aim guide while the thrower is dragging on the phone */
      if (G.aim && !G.ball && G.aim.s === G.turn && T - G.aim.t < 1.2) {
        const m = G.aim,
          side = sideOf(G, m.s),
          hy = Math.hypot(m.x, m.y),
          pw = Math.max(0.15, Math.min(1, hy)),
          up = Math.max(0.2, -m.y / (hy || 1));
        let x = xOf(G, m.s),
          y = 700,
          vx = (side * (240 + 420 * pw) * (1 - up * 0.35) + m.x * 520) * VX,
          vy = -(520 + 820 * pw) * (0.55 + up * 0.45);
        c.fillStyle = COL[m.s];
        for (let i = 0; i < 46; i++) {
          vy += 900 * 0.04;
          x += vx * 0.04;
          y += vy * 0.04;
          if (y > 830 || x < 0 || x > W) break;
          c.globalAlpha = Math.max(0.15, 0.9 - i * 0.02);
          c.beginPath();
          c.arc(x, y, i % 2 ? 4 : 6, 0, 7);
          c.fill();
          c.strokeStyle = '#fff';
          c.lineWidth = 1.5;
          c.stroke();
        }
        c.globalAlpha = 1;
      }
      const b = G.ball;
      if (b) {
        for (const [x, y, tt] of b.trail) {
          const a = Math.max(0, 1 - (T - tt) / 0.35);
          c.globalAlpha = a * 0.8;
          c.fillStyle = '#FFF4C2';
          star(c, x, y, 7 * a + 2, 3 * a + 1);
          c.fill();
        }
        c.globalAlpha = 1;
        orn(c, b.x, b.y, 22, COL[b.s], b.kind, b.rot);
      }
      for (const p of G.shards) {
        p.t += dt;
        p.vy += 900 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > 832) {
          p.y = 832;
          p.vy *= -0.3;
          p.vx *= 0.6;
        }
        c.fillStyle = p.c;
        c.globalAlpha = Math.max(0, 1 - p.t / 1.2);
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.r + p.t * 6);
        c.fillRect(-5, -3, 10, 6);
        c.restore();
      }
      c.globalAlpha = 1;
      G.shards = G.shards.filter(p => p.t < 1.2);
      if (G.fin) {
        for (let k = 0; k < 24; k++) {
          const a = k * 0.7 + t,
            r = ((T - G.fin) * 260 + k * 37) % 520;
          c.globalAlpha = Math.max(0, 1 - r / 520);
          c.fillStyle = ['#FFD24A', '#fff', '#7FE3FF'][k % 3];
          star(c, TX + Math.cos(a) * r, 98 + Math.sin(a) * r * 0.8, 10, 4);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      c.restore();
    },
  };
};
