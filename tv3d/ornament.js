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
    VX = PH ? 0.56 : 1;
  // the name sits in the score pill, so the family is listed once, not twice
  const nmFit = (c, S, s, x, y, max, z) => {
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
  /* The cabin, the ornaments and the star are Blender pictures in art/orntoss */
  const picture = name => {
    const image = new Image();
    image.src = `./art/orntoss/${name}.webp`;
    return image;
  };
  const ROOM = picture('room'),
    STAR = picture('star');
  /* the room is 1600 x 1720 and the 1600 x 880 the game is played in starts 520 down */
  function drawRoom(c, t) {
    if (!ROOM.naturalWidth) {
      c.fillStyle = '#6B4524';
      c.fillRect(0, 0, W, H);
      return;
    }
    const left = TX - 800,
      top = OY - 520;
    c.drawImage(ROOM, left, top);
    /* the fire flickers */
    const fire = 0.2 + Math.sin(t * 9) * 0.04 + Math.sin(t * 23.7) * 0.04,
      fx = left + 222,
      fy = top + 1185,
      glow = c.createRadialGradient(fx, fy, 10, fx, fy, 330);
    glow.addColorStop(0, `rgba(255,170,70,${fire + 0.15})`);
    glow.addColorStop(1, 'rgba(255,140,50,0)');
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = glow;
    c.fillRect(fx - 330, fy - 330, 660, 660);
    c.restore();
    /* it snows outside the window */
    c.save();
    c.beginPath();
    c.rect(left + 1100, top + 790, 322, 278);
    c.clip();
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 34; i++) {
      const y = (i * 61 + t * (26 + (i % 5) * 9)) % 290,
        x = (i * 97 + Math.sin(t * 0.8 + i) * 14) % 322;
      c.beginPath();
      c.arc(left + 1100 + x, top + 782 + y, 1.6 + (i % 3) * 0.8, 0, 7);
      c.fill();
    }
    c.restore();
  }
  function orn(c, x, y, r, col, kind, rot) {
    const image = OrnamentToss.picture(kind, col);
    if (!image) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      return;
    }
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.drawImage(image, -r * 1.5, -r * 1.5, r * 3, r * 3);
    c.restore();
  }
  /* a hook to aim for: a pearl badge with its points, pink for 50, blue for 25, green for 10 */
  const RIM = { 50: ['#FF8FC4', '#C2337A'], 25: ['#8FC6FF', '#2E6FD0'], 10: ['#8FE3B0', '#1F8A52'] };
  function hookBadge(c, h, r, double) {
    const [light, dark] = RIM[h.v];
    c.strokeStyle = '#E9D9A8';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(h.x, h.y - r - 9, 6, Math.PI * 0.9, Math.PI * 2.3);
    c.stroke();
    c.fillStyle = 'rgba(6,30,18,.38)';
    c.beginPath();
    c.ellipse(h.x + 3, h.y + 8, r + 3, r + 2, 0, 0, 7);
    c.fill();
    let g = c.createLinearGradient(0, h.y - r, 0, h.y + r);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    c.fillStyle = g;
    c.beginPath();
    c.arc(h.x, h.y, r, 0, 7);
    c.fill();
    g = c.createRadialGradient(h.x - r * 0.3, h.y - r * 0.4, 1, h.x, h.y, r);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.6, '#FFF6FA');
    g.addColorStop(1, '#F0DCE8');
    c.fillStyle = g;
    c.beginPath();
    c.arc(h.x, h.y, r * 0.76, 0, 7);
    c.fill();
    text(c, String(double ? h.v * 2 : h.v), h.x, h.y + 1, (r / 27) * (double && h.v === 50 ? 21 : 25), dark);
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
    const GN = window.GamePlayers3d,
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
  /* what the phones draw: which hooks are taken, the double one and how the last toss went */
  function tell(G) {
    G.stats = {
      turn: G.turn || null,
      left: { ...G.left },
      hooks: G.hooks.map(h => h.by),
      bonus: G.bonus,
      star: G.starBy,
      last: G.last || null,
    };
  }
  function pickBonus(G) {
    const free = G.hooks.map((h, i) => (h.by ? -1 : i)).filter(i => i >= 0);
    G.bonus = free.length ? free[Math.floor(Math.random() * free.length)] : -1;
  }
  return {
    init(S) {
      const hooks = OrnamentToss.hooks().map((h, i) => ({ ...h, x: TX + h.x, by: null, kind: (i * 2) % 3 }));
      const P = (S && S.pub && S.pub.P) || ['p1', 'p2'],
        per = P.length <= 2 ? 8 : P.length === 3 ? 6 : 5,
        fill = v => Object.fromEntries(P.map(x => [x, typeof v === 'function' ? v() : v]));
      const G = {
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
      };
      pickBonus(G);
      tell(G);
      return G;
    },
    /* moments on the page's clock (seconds) carry on after this screen opens again */
    again(G, clock) {
      const by = clock / 1000;
      G.aim = G.tk = null;
      if (G.starT) G.starT += by;
      for (const s of G.P) if (G.mood[s]) G.mood[s].t += by;
      for (const h of G.hooks) if (h.at) h.at += by;
      if (G.ball) G.ball.trail = [];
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
            (w > 4 && S && S.seats && S.seats[G.turn] && !S.seats[G.turn].on && !S.seats[G.turn].bot) // a phone that dropped off doesn't hold everyone up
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
        G.last = { s: b.s, text: 'The star! +100' };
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
          G.last = { s: b.s, text: (dbl ? 'Double! +' : '+') + v };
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
        G.last = { s: b.s, text: 'On a branch +5' };
        sfx('pop');
        end = true;
      }
      if (!end && (b.y > 830 || b.x < -60 || b.x > W + 60)) {
        G.row[b.s] = 0;
        G.mood[b.s] = { m: 'pout', t: T + 1.6 };
        G.last = { s: b.s, text: 'Missed the tree' };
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
          say(G, b.s, 'MISSED!', '#fff', 36); // miss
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
        tell(G);
        if (!G.turn) {
          G.done = 2.2;
          G.fin = T;
        }
      }
    },
    draw(c, G, t, dt, S) {
      const T = now();
      drawRoom(c, t);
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
      c.strokeStyle = '#1E3B2A';
      c.lineWidth = 3;
      c.beginPath();
      for (let x = 0; x <= W; x += 10) c.lineTo(x, 14 - (PH ? OY : 0) + Math.sin(((x - 25) / 50) * (Math.PI / 2)) * 9);
      c.stroke();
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
        if (STAR.naturalWidth) c.drawImage(STAR, -72, -72, 144, 144);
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
          orn(c, 0, 40, 25, COL[h.by], h.kind);
          c.restore();
          return;
        }
        const dbl = i === G.bonus && !!G.turn;
        if (dbl) {
          const g = c.createRadialGradient(h.x, h.y, 20, h.x, h.y, 66);
          g.addColorStop(0, `rgba(255,190,225,${0.75 + Math.sin(t * 6) * 0.2})`);
          g.addColorStop(1, 'rgba(255,120,190,0)');
          c.fillStyle = g;
          c.beginPath();
          c.arc(h.x, h.y, 66, 0, 7);
          c.fill();
          for (let k = 0; k < 4; k++) {
            const a = t * 2 + (k * Math.PI) / 2;
            c.fillStyle = '#fff';
            star(c, h.x + Math.cos(a) * 44, h.y + Math.sin(a) * 44, 9, 3.5);
            c.fill();
          }
        }
        hookBadge(c, h, (dbl ? 31 : 27) * (PH ? 1.14 : 1) * (1 + Math.sin(t * 5 + i) * (dbl ? 0.07 : 0.03)), dbl);
        if (dbl) text(c, 'Double', h.x, h.y + 48, 22, '#fff', 'center', '#A82868');
      });
      for (const r of G.rest) orn(c, r.x, r.y, 22, COL[r.s], r.kind, Math.sin(t + r.x) * 0.1);
      /* throwers */
      const many = G.P.length > 2,
        FH = PH ? (many ? 205 : 250) : many ? 420 : 460;
      for (const s of G.P) {
        const x = xOf(G, s),
          mine = G.turn === s && !G.ball,
          md = G.mood[s] && G.mood[s].t > T ? G.mood[s].m : lead === s ? 'happy' : '';
        if (mine) {
          const sg = c.createRadialGradient(x, 830, 20, x, 830, 190);
          sg.addColorStop(0, 'rgba(255,160,210,.6)');
          sg.addColorStop(1, 'rgba(255,160,210,0)');
          c.fillStyle = sg;
          c.beginPath();
          c.ellipse(x, 830, 190, 46, 0, 0, 7);
          c.fill();
        }
        orn3(c, G, s, x, FH, md) || figAt(c, s, x, PH ? 846 : 908, FH, md);
        if (mine) orn(c, x + sideOf(G, s) * (many ? 58 : 70), 700 + Math.sin(t * 5) * 6, 28, COL[s], G.n % 3);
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
        // chips down each side, clear of the star
        {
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
          c.strokeStyle = G.turn === s ? '#F2559A' : COL[s];
          c.lineWidth = G.turn === s ? 9 : 4;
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
          if (k < G.left[s]) orn(c, ox, oy + 4, 11, COL[s], 0);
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
        } // turn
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
        orn(c, b.x, b.y, 26, COL[b.s], b.kind, b.rot);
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

/* where the hooks hang, x counted from the middle of the tree */
OrnamentToss.hooks = () =>
  [
    [250, 50, 3],
    [380, 25, 4],
    [520, 25, 4],
    [660, 10, 5],
  ].flatMap(([y, v, n]) => {
    const half = (60 + (y - 120) * 0.45) * 0.8;
    return Array.from({ length: n }, (_, i) => ({ x: ((i + 0.5) * half * 2) / n - half, y: y + (i % 2) * 18, v }));
  });

/* an ornament in a player's colour: the pictures are red, and red turns into the colour. Null until they are loaded */
OrnamentToss.picture = (() => {
  const red = [0, 1, 2].map(kind => {
    const image = new Image();
    image.src = `./art/orntoss/ornament${kind}.webp`;
    return image;
  });
  const made = {};
  return (kind, colour) => {
    const key = kind + colour,
      image = red[kind];
    if (made[key] || !image.naturalWidth) return made[key] || null;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const c = canvas.getContext('2d');
    c.fillStyle = colour;
    c.fillRect(0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    c.clearRect(0, 0, 1, 1);
    c.drawImage(image, 0, 0);
    const pixels = c.getImageData(0, 0, canvas.width, canvas.height),
      d = pixels.data;
    for (let i = 0; i < d.length; i += 4) {
      const paint = Math.max(0, d[i] - d[i + 1]) / 255,
        shine = d[i + 1];
      d[i] = paint * r * 1.05 + shine;
      d[i + 1] = paint * g * 1.05 + shine;
      d[i + 2] = paint * b * 1.05 + shine;
    }
    c.putImageData(pixels, 0, 0);
    return (made[key] = canvas);
  };
})();
