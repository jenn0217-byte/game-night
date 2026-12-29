/* Made by tools/one-phone-screens.js from public/games/snowman.js. Do not edit here. */
/*
 * One shared snowy yard, every player's snowman side by side, snowballs swing on ropes from one
 * string of lights, candy-cane height gauge, score pills along the top, name badge at each base, 3D
 * parts (games/snowart/: ball, head, arms, hat0-6, scarf0-6 in player colours). Same rules as tap to
 * drop the swinging snowball. Land it on the one below to grow the snowman. Clip the edge and the
 * whole snowman comes down (TIMBER). Miss completely and the ball just splats in the yard (you only
 * lose time). A PERFECT drop is worth an extra half. Three PERFECTs in a row puts you IN THE ZONE:
 * PERFECT is easier to hit and counts double until you slip. Tallest (with PERFECT bonus) after 60 s
 * wins. When snowmen get tall the whole yard zooms out so everyone stays on screen.
 */
window.SnowmanStack = function (E) {
  const { W, H, COL, text, headAt, snow, flakes } = E,
    INK = '#16224A',
    PH = E.ph,
    GND = PH ? H - 128 : 810,
    LY = PH ? 158 : 145;
  const sfx = k => {
    try {
      E.sfx(k);
    } catch (error) {
      report(error);
    }
  };
  /* art */
  const ART = E.snowBase || 'games/snowart/',
    PIC = {};
  const PCOL = ['#3E7BFA', '#F2559A', '#9B5CFF', '#F59A23', '#2FB36A', '#E8443A', '#F5C518'];
  function pic(f) {
    if (f in PIC) return PIC[f];
    PIC[f] = null;
    const im = new Image();
    im.onload = () => {
      PIC[f] = im;
      BGC = null;
    };
    im.src = ART + f + '.webp';
    return null;
  }
  const preload = () => {
    ['ball', 'head', 'arms'].forEach(f => pic(f));
    for (let i = 0; i < 7; i++) {
      pic('hat' + i);
      pic('scarf' + i);
    }
    pic('yard');
  }; // TV only: called from init
  const rgb = h => {
    h = String(h || '#888').replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const ARTI = {},
    ARTK = { v: '' }; // every player gets their own art colour, never two the same
  function artIdx(s) {
    const S = window.L && L.state,
      P = ((S && S.pub && S.pub.P) || Object.keys((S && S.seats) || {})).filter(x => COL[x]);
    if (!P.includes(s)) P.push(s);
    const key = P.map(x => x + COL[x]).join();
    if (ARTK.v === key && ARTI[s] != null) return ARTI[s];
    ARTK.v = key;
    for (const x in ARTI) delete ARTI[x];
    const all = [];
    P.forEach((x, n) => {
      const a = rgb(COL[x]);
      PCOL.forEach((p, i) => {
        const q = rgb(p);
        all.push([(a[0] - q[0]) ** 2 * 2 + (a[1] - q[1]) ** 2 * 4 + (a[2] - q[2]) ** 2 * 3 + n * 0.01, x, i]);
      });
    });
    const used = new Set();
    all
      .sort((a, b) => a[0] - b[0])
      .forEach(([, x, i]) => {
        if (ARTI[x] == null && !used.has(i)) {
          ARTI[x] = i;
          used.add(i);
        }
      });
    if (ARTI[s] == null) ARTI[s] = 0;
    return ARTI[s];
  }
  const img = (c, f, x, y, w, rot, cxp, cyp) => {
    const im = PIC[f];
    if (!im) return false;
    const h = (w * im.height) / im.width;
    if (rot) {
      c.save();
      c.translate(x + w * (cxp == null ? 0.5 : cxp), y + h * (cyp == null ? 0.5 : cyp));
      c.rotate(rot);
      c.drawImage(im, -w * (cxp == null ? 0.5 : cxp), -h * (cyp == null ? 0.5 : cyp), w, h);
      c.restore();
    } else c.drawImage(im, x, y, w, h);
    return true;
  };
  /* plain ball fallback (before the art loads) */
  function ballFb(c, x, y, r) {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.6, '#EEF5FF');
    g.addColorStop(1, '#BCD3EE');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  function ball(c, x, y, r, rot, f) {
    if (!img(c, f || 'ball', x - r, y - r, r * 2, rot)) ballFb(c, x, y, r);
  }
  /* backdrop (cached) */
  let BGC = null;
  function backdrop() {
    if (BGC) return BGC;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const q = cv.getContext('2d'),
      sx = W / 1920,
      sy = H / 960;
    let g = q.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a245e');
    g.addColorStop(0.45, '#24367c');
    g.addColorStop(0.72, '#4d4a9a');
    g.addColorStop(0.86, '#7d6bb4');
    q.fillStyle = g;
    q.fillRect(0, 0, W, H);
    const yard = PIC.yard;
    if (yard) {
      // the village (a Blender picture): its street always lies right behind the snowmen's feet
      const h = PH ? H * 0.62 : H,
        w = (h * yard.width) / yard.height,
        y = PH ? GND + 50 - h * 0.975 : 0;
      if (y > 0) {
        // its top edge melts into the sky above it
        const soft = document.createElement('canvas');
        soft.width = Math.ceil(w);
        soft.height = Math.ceil(h);
        const s = soft.getContext('2d');
        s.drawImage(yard, 0, 0, w, h);
        s.globalCompositeOperation = 'destination-in';
        const fade = s.createLinearGradient(0, 0, 0, h * 0.45);
        fade.addColorStop(0, 'rgba(0,0,0,0)');
        fade.addColorStop(1, '#000');
        s.fillStyle = fade;
        s.fillRect(0, 0, w, h);
        q.drawImage(soft, (W - w) / 2, y);
      } else {
        q.globalAlpha = 0.94;
        q.drawImage(yard, (W - w) / 2, y, w, h);
        q.globalAlpha = 1;
      }
      const front = q.createLinearGradient(0, GND + 6, 0, H);
      front.addColorStop(0, 'rgba(234,241,251,0)');
      front.addColorStop(0.4, '#dfe8f8');
      q.fillStyle = front;
      q.fillRect(0, GND + 6, W, H - GND - 6);
    } else {
      q.fillStyle = '#dfe8f8';
      q.fillRect(0, GND - 30, W, H - GND + 30);
    }
    let sd = 11;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 130; i++) {
      const x = rn() * W,
        y = rn() * 440,
        z = rn();
      q.globalAlpha = 0.3 + z * 0.7;
      q.fillStyle = '#fff';
      q.beginPath();
      q.arc(x, y, 1 + z * 1.6, 0, 7);
      q.fill();
    }
    q.globalAlpha = 1;
    const mx = 1745 * sx,
      my = 215 * sy;
    g = q.createRadialGradient(mx, my, 30, mx, my, 110);
    g.addColorStop(0, 'rgba(255,240,190,.35)');
    g.addColorStop(1, 'rgba(255,240,190,0)');
    q.fillStyle = g;
    q.beginPath();
    q.arc(mx, my, 110, 0, 7);
    q.fill();
    g = q.createRadialGradient(mx - 10, my - 10, 4, mx, my, 38);
    g.addColorStop(0, '#fffbe6');
    g.addColorStop(0.7, '#f3e2a8');
    g.addColorStop(1, '#efd98f');
    q.fillStyle = g;
    q.beginPath();
    q.arc(mx, my, 37, 0, 7);
    q.fill();
    return (BGC = cv);
  }
  /* layout */
  const lay = G => {
    const N = G.P.length,
      R = PH ? (N > 2 ? 34 : 50) : N > 5 ? 34 : 40,
      colW = PH ? (W - 80) / N : N <= 2 ? 580 : 1420 / N,
      cxs = G.P.map((s, j) => (PH ? 80 + colW * (j + 0.5) : N <= 2 ? [550, 1130][j] : 100 + colW * (j + 0.5)));
    return { N, R, D: R * 2, STEP: R * 1.6, colW, cxs };
  };
  const ampW = (Ly, n) => Math.min(Ly.R * 4, Ly.colW * 0.36) * Math.min(1, 0.45 + n * 0.06);
  const stackTop = (Ly, z, n) => GND - z * (n * Ly.STEP + Ly.R * 1.55); // screen y of the hat top for n balls (n>=1)
  function ropeLen(Ly, z, n) {
    const a = ampW(Ly, n) * z,
      lmin = a * 1.12 + 26,
      lmax = a * 1.25 + 70,
      avail = stackTop(Ly, z, Math.max(1, n)) - 34 - LY - Ly.R * z * 1.1;
    return Math.max(lmin, Math.min(lmax, avail));
  }
  function zoomFor(G, Ly) {
    let nm = 1;
    for (const s of G.P) {
      const sd = G.sides[s];
      if (!sd.fall) nm = Math.max(nm, sd.stack.length + 1);
    }
    for (let z = PH ? 1 : 1.7; z > 0.22; z -= 0.02) {
      const a = ampW(Ly, nm) * z,
        lmin = a * 1.12 + 26;
      if (z > 1 && a + Ly.R * z > Ly.colW * 0.47) continue;
      if (stackTop(Ly, z, nm) - 34 - LY - Ly.R * z * 1.1 >= lmin) return z;
    }
    return 0.22;
  }
  const yOf = (Ly, z, i) => GND - z * (Ly.R + i * Ly.STEP);
  /* helpers */
  function puff(sd, x, y, n, pow) {
    for (let i = 0; i < n; i++) {
      const a = Math.PI + Math.random() * Math.PI;
      sd.puffs.push({
        x,
        y,
        vx: Math.cos(a) * (60 + Math.random() * 200) * pow,
        vy: Math.sin(a) * (40 + Math.random() * 150) * pow,
        t: 0,
        r: 4 + Math.random() * 8,
      });
    }
  }
  const nameOf = (S, s) => (S && S.names && S.names[s]) || '';
  // the name sits in the score pill, so the family is listed once, not twice
  const nmFit = (c, S, s, x, y, max, z) => {
    const n = (S && S.names && S.names[s]) || '';
    c.font = `900 ${z}px Fredoka, ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
    const w = c.measureText(n).width;
    text(c, n, x, y, w > max ? (z * max) / w : z, '#2A2D3A', 'left');
  };
  function pop(G, s, x, y, str, sub, col, size) {
    G.pops = G.pops.filter(p => p.s !== s || p.txt !== str); // the same words again take the place of the old ones
    y = Math.max(200, Math.min(GND - 150, y));
    const near = () => G.pops.some(p => p.s === s && p.t < 1 && Math.abs(p.y - y) < 104);
    let k = 0,
      d = -104;
    while (near() && k++ < 8) {
      y += d;
      if (y < 200) {
        y = 200;
        d = 104;
      }
    }
    G.pops.push({ s, x, y, txt: str, sub, col: col || '#FFD34D', size: size || 44, t: 0 });
  }
  /* a burst of little stars in the player's colour */
  function sparkle(G, x, y, colour, n) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4,
        v = 160 + Math.random() * 260;
      G.sparks.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 90,
        t: 0,
        r: 7 + Math.random() * 9,
        c: i % 3 ? colour : '#fff',
      });
    }
  }
  function star(c, x, y, r, turn) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = turn + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.45 : r;
      c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q);
    }
    c.fill();
  }
  const landed = (sd, how, points) => {
    sd.drop = { n: ((sd.drop && sd.drop.n) || 0) + 1, how, points };
  };
  const stats = G => {
    const m = f => Object.fromEntries(G.P.map(x => [x, f(G.sides[x])]));
    return {
      n: m(d => (d.fall ? 0 : d.stack.length)),
      st: m(d => d.streak),
      b: m(d => d.maxn || 0),
      // for the phones: the colours, the top of the snowman as it stands, and how the last drop went
      art: Object.fromEntries(G.P.map(x => [x, artIdx(x)])),
      top: m(d => (d.fall ? [] : d.stack.slice(-5).map(b => Math.round((b.dx / lay(G).R) * 100)))),
      drop: m(d => d.drop || null),
    };
  };
  /* one snowman: balls, arms, head, scarf, hat (mockup proportions, B = ball width) */
  function snowman(c, s, cx, Ly, z, stack, look) {
    const n = stack.length;
    if (!n) return;
    const B = Ly.D * z,
      STEP = Ly.STEP * z,
      ai = artIdx(s);
    // the shadow in the snow
    c.fillStyle = 'rgba(48,62,122,.3)';
    c.beginPath();
    c.ellipse(cx + B * 0.1, GND - 3, B * 0.62, B * 0.13, 0, 0, 7);
    c.fill();
    const sqOf = b => (b.sq > 0 && b.sq <= 0.28 ? Math.sin((Math.PI * b.sq) / 0.28) : 0);
    // the landing runs down the stack ball by ball
    for (let k = 0; k < n - 1; k++) {
      const b = stack[k],
        q = sqOf(b) * (b.sa || 1),
        x = cx + b.dx * z,
        y = GND - B / 2 - k * STEP;
      if (q) {
        c.save();
        c.translate(x, y + B / 2);
        c.scale(1 + q * 0.07, 1 - q * 0.1);
        ball(c, 0, -B / 2, B / 2);
        c.restore();
      } else ball(c, x, y, B / 2);
    }
    const hb = stack[n - 1],
      hdx = hb.dx * z,
      hq = sqOf(hb),
      hy = GND - B - (n - 1) * STEP + hq * B * 0.09;
    if (n >= 2) {
      const adx = stack[n - 2].dx * z;
      img(c, 'arms', cx - B + adx, hy + STEP * 0.95, B * 2, n >= 5 ? Math.sin(Date.now() / 260) * 0.05 : 0);
    }
    if (!img(c, 'head', cx - B / 2 + hdx, hy, B)) ballFb(c, cx + hdx, hy + B / 2, B / 2);
    if (n > 1) img(c, 'scarf' + ai, cx - B * 0.47 + hdx, hy + B * 0.8, B * 0.94);
    else if (PIC['scarf' + ai]) {
      // only a head so far: the scarf lies on the snow
      const im = PIC['scarf' + ai];
      c.drawImage(
        im,
        0,
        0,
        im.width,
        im.height * 0.42,
        cx - B * 0.47 + hdx,
        hy + B * 0.76,
        B * 0.94,
        ((B * 0.94 * im.height) / im.width) * 0.42,
      );
    }
    img(c, 'hat' + ai, cx - B * 0.42 + hdx + (6 * B) / 96, hy - B * 0.5, B * 0.84, -0.14 + look * 0.05);
  }
  let S0 = null;
  return {
    init(S) {
      preload();
      const P = (S && S.pub && S.pub.P) || ['p1', 'p2'];
      const G = {
        P,
        sides: {},
        sc: Object.fromEntries(P.map(x => [x, 0])),
        pops: [],
        sparks: [],
        lead: null,
        fps: 60,
        lo: false,
        flakes: flakes(55, 0, H),
        z: PH ? 1 : 1.4,
        sayT: 0,
      };
      for (const s of P)
        G.sides[s] = {
          stack: [],
          best: 0,
          ball: null,
          ph: Math.random() * 6,
          fall: null,
          puffs: [],
          streak: 0,
          mile: 0,
          lastOff: 0,
        };
      G.stats = stats(G);
      return G;
    },
    input(G, m) {
      if (m.a !== 'drop') return;
      const sd = G.sides[m.s];
      if (!sd || sd.ball || sd.fall) return;
      if (PH && !m.go && S0 && S0.seats && S0.seats[m.s] && S0.seats[m.s].bot) {
        sd.want = {
          t: 0,
          e:
            Math.random() < ({ easy: 0.1, hard: 0.35 }[(S0.settings || {}).level] || 0.2)
              ? 0.16
              : 0.42 + Math.random() * 1,
        };
        return;
      }
      const Ly = lay(G),
        n = sd.stack.length,
        z = G.z;
      const dxw = Math.sin(sd.ph) * ampW(Ly, n),
        L = ropeLen(Ly, z, n),
        dxs = dxw * z,
        by = LY + Math.sqrt(Math.max(1, L * L - dxs * dxs)) + Ly.R * z;
      sd.ball = { dx: dxw, y: by, vy: 0, rot: 0 };
      sfx('whoosh');
    },
    step(G, dt, S) {
      S0 = S;
      if (PH) {
        const L0 = lay(G);
        for (const s of G.P) {
          // the computer player waits for its spot, and slips now and then
          const sd = G.sides[s],
            w = sd.want;
          if (!w || sd.ball || sd.fall) continue;
          w.t += dt;
          const n = sd.stack.length,
            off = Math.sin(sd.ph) * ampW(L0, n) - (n ? sd.stack[n - 1].dx : 0);
          if (Math.abs(off) < L0.R * (n ? Math.max(0.08, w.e - (w.t > 1.6 ? 9 : 0) + (w.t > 1.6 ? 9 : 0)) : 0.5)) {
            sd.want = null;
            this.input(G, { a: 'drop', s, go: 1 });
          }
        }
      }
      G.sayT = Math.max(0, G.sayT - dt);
      const Ly = lay(G);
      const zt = zoomFor(G, Ly);
      G.z += (zt - G.z) * Math.min(1, dt * 3);
      G.P.forEach((s, j) => {
        const sd = G.sides[s],
          cx = Ly.cxs[j],
          n = sd.stack.length,
          z = G.z,
          R = Ly.R;
        sd.ph += dt * (1.4 + Math.min(n, 18) * 0.12);
        for (const b of sd.stack) if (b.sq > 0) b.sq = Math.max(0, b.sq - dt);
        if (sd.fall) {
          const f = sd.fall;
          f.t += dt;
          if (!f.rep) {
            f.rep = 1;
            G.stats = stats(G);
            G.report = true;
          }
          for (const q of f.loose) {
            q.vy += 2300 * dt;
            q.x += q.vx * dt;
            q.y += q.vy * dt;
            q.rot += q.vr * dt;
            if (q.x > W - 12 - q.r) {
              q.x = W - 12 - q.r;
              q.vx = -Math.abs(q.vx) * 0.5;
            }
            if (q.x < 60 + q.r) {
              q.x = 60 + q.r;
              q.vx = Math.abs(q.vx) * 0.5;
            }
            if (q.y > GND - q.r) {
              q.y = GND - q.r;
              if (q.vy > 260) {
                puff(sd, q.x, GND, 5, 0.8);
                if (!f.hit) {
                  f.hit = 1;
                  sfx('pop');
                }
              }
              q.vy = -q.vy * 0.32;
              q.vx *= 0.82;
              q.vr = q.vx / q.r;
            }
          }
          if (f.t > 1.9) {
            sd.fall = null;
            sd.stack = [];
            sd.streak = 0;
            G.stats = stats(G);
            G.report = true;
          }
          return;
        }
        const b = sd.ball;
        if (!b) return;
        b.vy += 1400 * dt;
        b.y += b.vy * dt;
        b.rot += dt * 2;
        if (b.miss) {
          if (b.y >= GND - R * z) {
            puff(sd, cx + b.dx * z, GND, 12, 0.9);
            sfx('pop');
            sd.ball = null;
          }
          return;
        }
        if (b.y >= yOf(Ly, z, n)) {
          const below = n ? sd.stack[n - 1] : { dx: 0 },
            off = b.dx - below.dx,
            ao = Math.abs(off),
            topY = stackTop(Ly, z, Math.max(1, n));
          if (n && ao > R * 1.6) {
            b.miss = 1;
            sd.streak = 0;
            landed(sd, 'miss', 0);
            pop(G, s, cx, topY - 40, 'MISS', nameOf(S, s), '#BFD3FF', 40);
            G.stats = stats(G);
            G.report = true;
            return;
          }
          if (n && ao > R * 1.05) {
            const dir = Math.sign(off),
              B = Ly.D * z,
              STEP = Ly.STEP * z,
              ai = artIdx(s);
            const loose = sd.stack.map((q, i) => ({
              x: cx + q.dx * z,
              y: GND - B / 2 - i * STEP,
              r: B / 2,
              f: i === n - 1 ? 'head' : 'ball',
              vx: dir * (40 + i * 46 + Math.random() * 40),
              vy: -60 - Math.random() * 80,
              rot: 0,
              vr: dir * (1 + i * 0.25),
            }));
            loose.push({ x: cx + b.dx * z, y: b.y, r: B / 2, f: 'ball', vx: dir * 240, vy: -260, rot: 0, vr: dir * 5 });
            const top = loose[n - 1];
            loose.push({
              x: top.x,
              y: top.y - B * 0.6,
              r: B * 0.3,
              f: 'hat' + ai,
              w: B * 0.84,
              vx: dir * (120 + n * 30),
              vy: -520,
              rot: 0,
              vr: dir * 6,
            });
            sd.fall = { t: 0, dir, hit: 0, loose };
            landed(sd, 'fall', 0);
            sd.ball = null;
            sd.streak = 0;
            sfx('wrong');
            pop(
              G,
              s,
              cx,
              Math.max(300, topY - 30),
              'TIMBER!',
              G.P.length > 3 ? nameOf(S, s) : (nameOf(S, s) ? nameOf(S, s) + ' · ' : '') + 'start a new one',
              '#fff',
              60,
            );
            return;
          }
          const zoneNow = sd.streak >= 3,
            perfect = n && ao < R * (zoneNow ? 0.26 : 0.14);
          sd.stack.push({ dx: perfect ? below.dx : b.dx, perfect, pv: perfect ? (zoneNow ? 1 : 0.5) : 0, sq: 0.28 });
          {
            const m = sd.stack.length;
            for (let k = 0; k < m - 1; k++) {
              const g = m - 1 - k;
              sd.stack[k].sq = 0.28 + Math.min(g, 10) * 0.045;
              sd.stack[k].sa = Math.max(0.25, 1 - g * 0.14);
            }
          }
          sd.nb = 0;
          sd.ball = null;
          sd.lastOff = n ? ao / R : 0;
          sfx(perfect ? 'ding' : 'pop');
          puff(sd, cx + b.dx * z, yOf(Ly, z, n) + R * z * 0.7, perfect ? 14 : 8, perfect ? 1 : 0.7);
          if (perfect) {
            sd.streak++;
            sparkle(G, cx + b.dx * z, yOf(Ly, z, n), COL[s], 14);
            pop(
              G,
              s,
              cx,
              topY - 70,
              sd.streak === 3 ? 'IN THE ZONE!' : 'PERFECT!' + (sd.streak > 1 ? ' ×' + sd.streak : ''),
              (nameOf(S, s) ? nameOf(S, s) : '') + (sd.streak >= 3 ? ' · IN THE ZONE' : ''),
              sd.streak === 3 ? '#7FE3FF' : '#FFD34D',
              sd.streak === 3 ? 60 : 50,
            );
          } else sd.streak = 0;
          sd.maxn = Math.max(sd.maxn || 0, sd.stack.length);
          const h = sd.stack.length + sd.stack.reduce((a, x) => a + (x.pv || 0), 0);
          if (h > sd.best) sd.best = h;
          const before = G.sc[s];
          G.sc[s] = Math.floor(sd.best * 10);
          landed(sd, perfect ? 'perfect' : 'on', G.sc[s] - before);
          G.stats = stats(G);
          G.report = true;
          const tall = sd.stack.length;
          if (tall % 5 === 0 && tall > sd.mile) {
            sd.mile = tall;
            pop(G, s, cx, topY - 130, tall + ' TALL!', nameOf(S, s), '#7FE3FF', 64);
            sparkle(G, cx, topY, COL[s], 26);
            if (E.say && G.sayT <= 0 && S && S.names) {
              G.sayT = 8;
              E.say(`${S.names[s]}'s snowman is ${tall} tall!`, 'cheer');
            }
          }
        }
      });
    },
    draw(c, G, t, dt, S) {
      const Ly = lay(G),
        z = G.z,
        R = Ly.R,
        B = Ly.D * z,
        N = Ly.N;
      if (dt > 0) {
        G.fps += (1 / dt - G.fps) * 0.04;
        if (!G.lo && t - (G.t0 || (G.t0 = t)) > 3 && G.fps < 42) G.lo = true;
      }
      const lo = G.lo;
      c.drawImage(backdrop(), 0, 0);
      const top0 = Math.max(...G.P.map(x => G.sc[x])),
        tops = G.P.filter(x => G.sc[x] === top0),
        lead = tops.length === 1 && top0 > 0 ? tops[0] : null;
      if (lead && G.lead && lead !== G.lead) {
        const j = G.P.indexOf(lead);
        pop(G, lead, Ly.cxs[j], 300, 'TAKES THE LEAD!', nameOf(S, lead), '#fff', 36);
        sfx('ding');
      }
      if (lead) G.lead = lead;
      {
        // the plain sky goes on past both sides, before lights and snow (they were smeared into streaks)
        const cv = c.canvas,
          m = c.getTransform(),
          ox = Math.ceil(m.e),
          cw = cv.width,
          ch = cv.height;
        if (ox > 0 && ox * 2 < cw) {
          c.save();
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.drawImage(cv, ox + 1, 0, 2, ch, 0, 0, ox + 1, ch);
          c.drawImage(cv, cw - ox - 3, 0, 2, ch, cw - ox - 1, 0, ox + 1, ch);
          c.restore();
        }
      }
      /* candy-cane height gauge on the left, marks at the middle of each ball */
      const every = z > 0.62 ? 2 : z > 0.36 ? 5 : 10,
        maxMark = Math.max(8, Math.ceil((GND - 230) / (Ly.STEP * z)));
      const gTop = Math.max(190, yOf(Ly, z, Math.min(maxMark, Math.floor((GND - 210) / (Ly.STEP * z)))) - 10),
        gx = 20;
      c.save();
      c.beginPath();
      c.roundRect(gx, gTop, 22, GND - 7 - gTop, 11);
      c.clip();
      c.fillStyle = '#fff';
      c.fillRect(gx, gTop, 22, GND - 7 - gTop);
      c.strokeStyle = '#E8443A';
      c.lineWidth = 8;
      for (let y = GND + 10; y > gTop - 30; y -= 22) {
        c.beginPath();
        c.moveTo(gx - 6, y);
        c.lineTo(gx + 28, y - 26);
        c.stroke();
      }
      c.restore();
      for (let k = every; ; k += every) {
        const y = yOf(Ly, z, k - 1);
        if (y < gTop + 8) break;
        c.strokeStyle = 'rgba(255,255,255,.14)';
        c.lineWidth = 2;
        c.setLineDash([6, 6]);
        c.beginPath();
        c.moveTo(94, y);
        c.lineTo(W - 20, y);
        c.stroke();
        c.setLineDash([]);
        text(c, String(k), 52, y, 30, '#fff', 'left', 'rgba(0,0,0,.5)');
      }
      /* string of fairy lights the snowballs hang from */
      c.strokeStyle = '#2a2a3a';
      c.lineWidth = 3;
      c.beginPath();
      for (let x = -330; x <= W + 330; x += 33) {
        const y = LY - 8 + Math.sin(x / 100) * 7;
        x > -330 ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
      for (let x = -330, i = 0; x <= W + 330; x += 33, i++) {
        const y = LY + Math.sin(x / 100) * 7,
          lc = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'][i % 4],
          on = lo || (i + Math.floor(t * 2)) % 5 !== 0;
        if (on && !lo) {
          c.globalAlpha = 0.3;
          c.fillStyle = lc;
          c.beginPath();
          c.arc(x, y, 12, 0, 7);
          c.fill();
          c.globalAlpha = 1;
        }
        c.fillStyle = on ? lc : '#55607F';
        c.beginPath();
        c.arc(x, y, 6, 0, 7);
        c.fill();
      }
      G.P.forEach((s, j) => {
        const sd = G.sides[s],
          cx = Ly.cxs[j],
          n = sd.stack.length,
          col = COL[s],
          zone = sd.streak >= 3;
        /* IN THE ZONE glow behind the snowman */
        if (zone && n && !sd.fall) {
          const h = n * Ly.STEP * z + B,
            gy = GND - h / 2,
            gg = c.createRadialGradient(cx, gy, 10, cx, gy, Math.max(130, h * 0.62));
          const [r0, g0, b0] = rgb(col);
          gg.addColorStop(0, `rgba(${r0},${g0},${b0},.42)`);
          gg.addColorStop(1, `rgba(${r0},${g0},${b0},0)`);
          c.fillStyle = gg;
          c.beginPath();
          c.ellipse(cx, gy, 130, h * 0.62 + 30, 0, 0, 7);
          c.fill();
        }
        /* a little flag marks your tallest snowman so far */
        if (sd.maxn > 2 && (sd.fall || n < sd.maxn) && !G.pops.some(p => p.s === s)) {
          const fy = stackTop(Ly, z, sd.maxn) + B * 0.5;
          c.strokeStyle = '#fff';
          c.lineWidth = 3;
          c.setLineDash([10, 8]);
          c.globalAlpha = 0.7;
          c.beginPath();
          c.moveTo(cx - B * 0.9, fy);
          c.lineTo(cx + B * 0.9, fy);
          c.stroke();
          c.setLineDash([]);
          c.globalAlpha = 1;
          c.fillStyle = col;
          c.beginPath();
          c.roundRect(cx + B * 0.9, fy - 21, 92, 42, 12);
          c.fill();
          text(c, 'best ' + sd.maxn, cx + B * 0.9 + 46, fy + 1, 23, '#fff', 'center');
        }
        if (sd.fall) {
          const fa = Math.max(0, Math.min(1, (1.9 - sd.fall.t) / 0.3));
          c.globalAlpha = fa;
          for (const q of sd.fall.loose) {
            if (q.w) img(c, q.f, q.x - q.w / 2, q.y - q.w * 0.37, q.w, q.rot);
            else ball(c, q.x, q.y, q.r, q.rot, q.f);
          }
          c.globalAlpha = 1;
        } else {
          const look = Math.max(-1, Math.min(1, Math.sin(sd.ph)));
          snowman(c, s, cx, Ly, z, sd.stack, look);
        }
        /* swinging snowball on its rope */
        const L = ropeLen(Ly, z, n),
          dxs = Math.sin(sd.ph) * ampW(Ly, n) * z,
          ang = Math.asin(Math.max(-1, Math.min(1, dxs / L))),
          bx = cx + dxs,
          by = LY + Math.cos(ang) * L + R * z;
        if (!sd.ball && !sd.fall) {
          sd.nb = Math.min(1, (sd.nb == null ? 1 : sd.nb) + dt * 4.5);
          const nq = 1 - Math.pow(1 - sd.nb, 3),
            nk = Math.max(0.01, nq + Math.sin(sd.nb * Math.PI) * 0.12);
          const ty = n ? stackTop(Ly, z, n) + B * 0.5 : GND - 6;
          c.globalAlpha = 0.55;
          c.strokeStyle = col;
          c.lineWidth = 3;
          c.setLineDash([3, 7]);
          c.beginPath();
          c.moveTo(bx, by + R * z + 4);
          c.lineTo(bx, Math.max(by + R * z + 4, ty));
          c.stroke();
          c.setLineDash([]);
          c.globalAlpha = 1;
          if (zone) {
            const zg = c.createRadialGradient(bx, by, R * z * 0.8, bx, by, R * z * 1.8);
            zg.addColorStop(0, 'rgba(127,227,255,.55)');
            zg.addColorStop(1, 'rgba(127,227,255,0)');
            c.fillStyle = zg;
            c.beginPath();
            c.arc(bx, by, R * z * 1.8, 0, 7);
            c.fill();
          }
          const rg = c.createLinearGradient(0, LY, 0, by);
          rg.addColorStop(0, '#e9e1c8');
          rg.addColorStop(1, '#b9a77a');
          c.strokeStyle = rg;
          c.lineWidth = 4;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(cx, LY);
          c.lineTo(bx, by - R * z * 0.9);
          c.stroke();
          if (nk === 1 || sd.nb >= 1) ball(c, bx, by, R * z, ang * 0.6);
          else {
            c.save();
            c.translate(bx, by - R * z * 0.9);
            c.scale(nk, nk);
            ball(c, 0, R * z * 0.9, R * z, ang * 0.6);
            c.restore();
          }
        }
        if (sd.ball) {
          const b = sd.ball,
            x = cx + b.dx * z;
          c.globalAlpha = 0.22;
          if (!lo)
            for (let k = 1; k <= 3; k++) ball(c, x, b.y - k * Math.min(36, b.vy * 0.03), R * z * (1 - k * 0.08), b.rot);
          c.globalAlpha = 1;
          ball(c, x, b.y, R * z, b.rot);
        }
        for (const p of sd.puffs) {
          p.t += dt;
          p.vy += 420 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          c.globalAlpha = Math.max(0, 0.9 - p.t * 1.6);
          c.fillStyle = '#fff';
          c.beginPath();
          c.arc(p.x, p.y, p.r * (1 + p.t), 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
        sd.puffs = sd.puffs.filter(p => p.t < 0.6);
        /* name badge at the base */
        const nm = nameOf(S, s) || s,
          fs = N > 5 ? 24 : 30;
        c.font = `700 ${fs}px Fredoka, sans-serif`;
        const tw = Math.min(Ly.colW - 70, c.measureText(nm).width),
          bw = tw + 64,
          bh = 48,
          bx0 = cx - bw / 2,
          by0 = GND + 10;
        c.fillStyle = 'rgba(12,18,52,.88)';
        c.beginPath();
        c.roundRect(bx0, by0, bw, bh, bh / 2);
        c.fill();
        c.strokeStyle = col;
        c.lineWidth = 4;
        c.stroke();
        headAt(c, s, bx0 + 25, by0 + bh / 2, 19);
        text(c, nm, bx0 + 52 + tw / 2, by0 + bh / 2 + 1, fs, '#fff', 'center', '#0B1433');
      });
      for (const p of G.sparks) {
        p.t += dt;
        p.vy += 420 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        c.globalAlpha = Math.max(0, 1 - p.t / 0.9);
        c.fillStyle = p.c;
        star(c, p.x, p.y, p.r, p.t * 5);
      }
      c.globalAlpha = 1;
      G.sparks = G.sparks.filter(p => p.t < 0.9);
      snow(c, G.flakes, dt, 0, H);
      /* pop-ups at the snowman */
      for (const p of G.pops) {
        p.t += dt;
        const a = p.t < 0.12 ? p.t / 0.12 : Math.max(0, 1 - (p.t - 1) / 0.4),
          k2 = p.t < 0.18 ? 1 + (0.18 - p.t) * 2 : 1,
          yy = Math.max(200, p.y) - Math.min(1, p.t) * 10;
        c.globalAlpha = a;
        text(c, p.txt, p.x, yy, p.size * k2, p.col, 'center', '#16224A');
        if (p.sub) text(c, p.sub, p.x, yy + p.size * 0.72, 28, '#fff', 'center', '#16224A');
      }
      c.globalAlpha = 1;
      G.pops = G.pops.filter(p => p.t < 1.4);
      /* score pills across the top (the timer sits top-right) */
      const avail = W - (PH ? 150 : 200),
        gap = 14,
        pw = Math.min(300, (avail - gap * (N - 1)) / N),
        ph = PH ? 66 : 80;
      G.P.forEach((s, i) => {
        const x = 24 + i * (pw + gap),
          y = PH ? 30 : 20,
          col = COL[s],
          sd = G.sides[s];
        {
          const gg = c.createLinearGradient(0, y, 0, y + ph);
          gg.addColorStop(0, '#ffffff');
          gg.addColorStop(1, '#FFF3F8');
          c.fillStyle = 'rgba(20,5,30,.28)';
          c.beginPath();
          c.roundRect(x, y + 6, pw, ph, ph / 2);
          c.fill();
          c.fillStyle = gg;
          c.beginPath();
          c.roundRect(x, y, pw, ph, ph / 2);
          c.fill();
          c.strokeStyle = col;
          c.lineWidth = 5;
          c.stroke();
          c.fillStyle = col;
          c.beginPath();
          c.arc(x + 36, y + ph / 2, 30, 0, 7);
          c.fill();
        }
        headAt(c, s, x + 36, y + ph / 2, 25);
        if (PH)
          text(
            c,
            String(G.sc[s]),
            x + 36 + 28 + (pw - 100) * 0.3,
            y + ph / 2 + 1,
            Math.min(44, pw * 0.18),
            '#2A2D3A',
            'center',
            '#fff',
          );
        else {
          nmFit(c, S, s, x + 76, y + 24, pw - 98, 24);
          text(c, String(G.sc[s]), x + 76, y + 54, Math.min(38, pw * 0.16), '#2A2D3A', 'left');
        }
        const tx = x + pw - Math.min(70, pw * 0.26);
        text(
          c,
          (sd.fall ? 0 : sd.stack.length) + ' tall',
          tx,
          PH ? y + ph / 2 + 1 : y + 55,
          Math.min(24, pw * 0.1),
          '#C2337A',
          'center',
          '#fff',
        );
        if (lead === s) {
          c.fillStyle = '#FFD24A';
          c.strokeStyle = INK;
          c.lineWidth = 3;
          const kx = x + 36,
            ky = y + 15;
          c.beginPath();
          c.moveTo(kx - 18, ky);
          c.lineTo(kx - 22, ky - 20);
          c.lineTo(kx - 9, ky - 10);
          c.lineTo(kx, ky - 24);
          c.lineTo(kx + 9, ky - 10);
          c.lineTo(kx + 22, ky - 20);
          c.lineTo(kx + 18, ky);
          c.closePath();
          c.fill();
          c.stroke();
        }
      });
    },
  };
};
