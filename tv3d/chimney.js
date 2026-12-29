/* Made by tools/one-phone-screens.js from public/games/chimney.js. Do not edit here. */
/*
 * One shared snowy street for everyone; each player's 3D sleigh (Blender, games/chimart/) flies in
 * its own sky lane, staggered, with their face in the seat. Same rules as tap to drop a present (2 in
 * the air at most); chimney 10, dead centre 20; each house takes one present from each player per
 * pass; one gold chimney per street counts double; 3 in a row is ON A ROLL (+5 each); light every
 * house on a pass for WHOLE STREET +30. Lanes rotate every pass so nobody keeps the high (harder)
 * lane. 45 s. Drawn fallbacks until art loads.
 */
window.ChimneyDrop = function (E) {
  const { W, H, COL, text, headAt } = E,
    INK = '#16224A',
    PH = E.ph,
    GROUND = H - (PH ? 118 : 46),
    GRAVITY = PH ? 1100 : 700,
    CF = PH ? 0.35 : 1,
    BON = PH ? 15 : 30,
    LAST = 10; // seconds left when the final rush starts
  const sfx = k => {
    try {
      E.sfx(k);
    } catch (error) {
      report(error);
    }
  };
  /* art */
  const ART = E.chimBase || 'games/chimart/',
    PIC = {};
  const PCOL = ['#3E7BFA', '#F2559A', '#9B5CFF', '#F59A23', '#2FB36A', '#E8443A', '#F5C518'];
  function pic(f) {
    if (f in PIC) return PIC[f];
    PIC[f] = null;
    const im = new Image();
    im.onload = () => {
      PIC[f] = im;
    };
    im.src = ART + f + '.webp';
    return null;
  }
  const preload = () => {
    ['night', 'cabin0', 'cabin1', 'cabin2', 'cabin3'].forEach(pic);
    for (let i = 0; i < 7; i++) {
      pic('sleigh' + i);
      pic('present' + i);
    }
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
  let SW = 178; // sleigh drawn width, bigger with fewer players; the picture is 1097x824
  /* backdrop: a painted sky, and mountains, woods and a far village (a Blender picture) that run on past both sides */
  const SIDE = 320;
  let SKY = null;
  function sky() {
    if (SKY && SKY.land === !!PIC.night) return SKY;
    const cv = document.createElement('canvas');
    cv.land = !!PIC.night;
    cv.width = W + SIDE * 2;
    cv.height = H;
    const q = cv.getContext('2d'),
      full = cv.width;
    const g = q.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0C1445');
    g.addColorStop(0.4, '#243684');
    g.addColorStop(0.7, '#5A5FB8');
    g.addColorStop(0.85, '#A98FD0');
    q.fillStyle = g;
    q.fillRect(0, 0, full, H);
    let sd = 11;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    q.fillStyle = '#fff';
    for (let i = 0; i < 210; i++) {
      const z = rnd();
      q.globalAlpha = 0.25 + z * 0.7;
      q.beginPath();
      q.arc(rnd() * full, 20 + rnd() * H * 0.45, 0.8 + z * 1.8, 0, 7);
      q.fill();
    }
    q.globalAlpha = 1;
    const mx = SIDE + (PH ? W - 130 : 1240),
      my = PH ? 210 : 165,
      mg = q.createRadialGradient(mx, my, 30, mx, my, 230);
    mg.addColorStop(0, 'rgba(255,240,200,.5)');
    mg.addColorStop(0.35, 'rgba(230,214,255,.16)');
    mg.addColorStop(1, 'rgba(230,214,255,0)');
    q.fillStyle = mg;
    q.fillRect(mx - 230, my - 230, 460, 460);
    const mm = q.createRadialGradient(mx - 16, my - 16, 6, mx, my, 52);
    mm.addColorStop(0, '#FFFDF0');
    mm.addColorStop(1, '#F6E3B0');
    q.fillStyle = mm;
    q.beginPath();
    q.arc(mx, my, 48, 0, 7);
    q.fill();
    const land = PIC.night,
      deep = PH ? 70 : 0; // snow under the street on an upright phone
    if (land) {
      const k = PH ? 0.9 : 1,
        w = land.width * k,
        h = land.height * k;
      q.drawImage(land, (full - w) / 2, H - deep - h, w, h);
    }
    const sg = q.createLinearGradient(0, GROUND - 60, 0, H);
    sg.addColorStop(0, land ? 'rgba(232,240,255,0)' : '#EAF1FB');
    sg.addColorStop(0.45, '#E4ECFF');
    sg.addColorStop(1, '#BDCDF3');
    q.fillStyle = sg;
    q.fillRect(0, GROUND - 60, full, H - GROUND + 60);
    return (SKY = cv);
  }
  /* street */
  const HW = () => (PH ? 205 + Math.random() * 15 : 285 + Math.random() * 30);
  function street() {
    const hs = [];
    let x = PH ? 16 + Math.random() * 24 : 70 + Math.random() * 40,
      i = 0;
    const id0 = Math.floor(Math.random() * 1e6);
    while (x < W - (PH ? 215 : 300)) {
      const w = HW(),
        art = 'cabin' + (i % 4),
        flip = Math.random() < 0.5,
        dh = (w * 852) / 1104,
        top = GROUND + 8 - dh,
        cx = x + w * (flip ? 0.325 : 0.675),
        ct = top + dh * 0.135;
      hs.push({
        id: id0 + '_' + i,
        x,
        w,
        dh,
        top,
        art,
        flip,
        cx,
        ct,
        roof: ['#8A2F36', '#2F4C7A', '#4C3478', '#256A4E'][i % 4],
        wall: ['#8A5A33', '#7A4C28', '#96683C'][i % 3],
      });
      x += w + (PH ? 8 + Math.random() * 20 : 20 + Math.random() * 70);
      i++;
    }
    const gold = Math.floor(Math.random() * hs.length);
    hs.forEach((h, k) => {
      h.gold = k === gold;
    });
    return hs;
  }
  /* a house nobody has reached yet is a dark night copy of its picture, so the ones with a present stand out */
  const NIGHT = {};
  function atNight(name) {
    if (NIGHT[name]) return NIGHT[name];
    const im = PIC[name],
      cv = document.createElement('canvas');
    cv.width = 640;
    cv.height = Math.round((640 * im.height) / im.width);
    const q = cv.getContext('2d');
    q.drawImage(im, 0, 0, cv.width, cv.height);
    q.globalCompositeOperation = 'source-atop';
    q.fillStyle = 'rgba(34,44,128,.34)';
    q.fillRect(0, 0, cv.width, cv.height);
    return (NIGHT[name] = cv);
  }
  const clone = st => st.map(h => ({ ...h, done: false }));
  /* drawn fallback house (only until the cabin picture arrives) */
  function houseDraw(c, h) {
    const bt = h.top + h.dh * 0.42,
      b = GROUND + 8;
    c.fillStyle = '#8C4A3A';
    c.fillRect(h.cx - 14, h.ct, 28, bt - h.ct);
    c.fillStyle = h.wall;
    c.fillRect(h.x + h.w * 0.12, bt, h.w * 0.76, b - bt);
    c.fillStyle = h.roof;
    c.beginPath();
    c.moveTo(h.x, bt + 8);
    c.lineTo(h.x + h.w / 2, h.top + h.dh * 0.12);
    c.lineTo(h.x + h.w, bt + 8);
    c.fill();
    c.fillStyle = '#F6FAFF';
    c.beginPath();
    c.moveTo(h.x - 4, bt + 10);
    c.lineTo(h.x + h.w / 2, h.top + h.dh * 0.1);
    c.lineTo(h.x + h.w + 4, bt + 10);
    c.lineTo(h.x + h.w / 2, h.top + h.dh * 0.2);
    c.fill();
  }
  function gift(c, x, y, s, r, kind) {
    const im = PIC['present' + artIdx(s)];
    c.save();
    c.translate(x, y);
    c.rotate(r || 0);
    if (im) {
      const w = SW * 0.29,
        hh = (w * im.height) / im.width;
      c.drawImage(im, -w / 2, -hh * 0.6, w, hh);
    } else {
      c.fillStyle = COL[s];
      c.strokeStyle = INK;
      c.lineWidth = 2.5;
      c.beginPath();
      c.roundRect(-17, -17, 34, 34, 4);
      c.fill();
      c.stroke();
      c.fillStyle = '#FFD24A';
      c.fillRect(-4, -17, 8, 34);
      c.fillRect(-17, -4, 34, 8);
    }
    c.restore();
  }
  function sleigh(c, x, y, s) {
    /* x = front tip, y = top of the picture */
    const im = PIC['sleigh' + artIdx(s)],
      hh = (SW * 824) / 1097,
      l = x - SW;
    if (im) c.drawImage(im, l, y, SW, hh);
    else {
      c.fillStyle = COL[s];
      c.strokeStyle = INK;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(l + 20, y + 50);
      c.lineTo(l + 150, y + 70);
      c.quadraticCurveTo(l + 170, y + 40, l + 160, y + 30);
      c.lineTo(l + 160, y + 110);
      c.lineTo(l + 30, y + 110);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = '#E8B730';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(l + 10, y + 125);
      c.lineTo(l + 165, y + 125);
      c.stroke();
    }
    headAt(c, s, l + SW * 0.415, y + SW * 0.13, SW * 0.13);
  }
  const inSky = (G, s) => {
    const x = G.gx - offOf(G, s);
    return x > (PH ? 10 : 40) && x < W + (PH ? 60 : 20);
  };
  const statsOf = G => ({
    art: Object.fromEntries(G.P.map(x => [x, artIdx(x)])),
    sky: Object.fromEntries(G.P.map(x => [x, inSky(G, x)])),
    got: { ...G.got },
    d: Object.fromEntries(G.P.map(x => [x, G.lanes[x].del])),
    no: { ...G.no } /* presents that landed in the snow, for each phone */,
    st: Object.fromEntries(G.P.map(x => [x, G.lanes[x].streak])),
  });
  /* two players at one chimney: the newer words go above the older ones */
  const pop = (G, x, y, s, sub, col, size) => {
    const hit = () => G.pops.find(p => p.t < 1.1 && Math.abs(p.x - x) < 230 && Math.abs(p.y - p.t * 30 - y) < 84);
    for (let o, k = 0; (o = hit()) && k < 6; k++) y = o.y - o.t * 30 - 86;
    G.pops.push({ x, y: Math.max(150, y), s, sub, col: col || '#FFD34D', size: size || 44, t: 0 });
  };
  const nameOf = (S, s) => (S && S.names && S.names[s]) || '';
  // the name sits in the score pill, so the family is listed once, not twice
  const nmFit = (c, S, s, x, y, max, z) => {
    const n = (S && S.names && S.names[s]) || '';
    c.font = `900 ${z}px Fredoka, ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
    const w = c.measureText(n).width;
    text(c, n, x, y, w > max ? (z * max) / w : z, '#2A2D3A', 'left');
  };
  const laneGap = G => (G.P.length <= 3 ? (PH ? 92 : 118) : G.P.length <= 4 ? (PH ? 72 : 96) : 56);
  const laneY = (G, s) => {
    const N = G.P.length,
      k = (G.P.indexOf(s) + G.pass) % N;
    return (PH ? Math.max(120, GROUND - 640 + Math.min(0, (H - 1130) * -0.0)) : 120) + k * laneGap(G);
  };
  const offOf = (G, s) => {
    const N = G.P.length,
      gap = PH ? 170 : N <= 2 ? 260 : N <= 4 ? 200 : 150;
    return G.P.indexOf(s) * gap;
  };
  let S0 = null;
  return {
    init(S) {
      preload();
      const P = (S && S.pub && S.pub.P) || ['p1', 'p2'],
        fill = f => Object.fromEntries(P.map(x => [x, f()]));
      SW = PH || P.length > 4 ? 178 : P.length > 3 ? 210 : 236;
      const G = {
        P,
        lanes: {},
        sc: fill(() => 0),
        no: fill(() => 0),
        got: {} /* each player's newest delivery, for their phone */,
        pops: [],
        street: street(),
        pass: 0,
        since: 0 /* seconds this street has been up */,
        gx: 120,
        v: 300,
        hits: fill(() => 0),
        lead: null,
        band: null,
        fps: 60,
        lo: false,
        flakes: Array.from({ length: 90 }, () => ({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 1.5 + Math.random() * 2.5,
          v: 30 + Math.random() * 45,
          p: Math.random() * 100,
        })),
      };
      for (const s of P) G.lanes[s] = { pres: [], fx: [], trail: [], houses: clone(G.street), streak: 0, del: 0, n: 0 };
      G.stats = statsOf(G);
      return G;
    },
    again(G) {
      G.t0 = 0; // measures this page's speed anew
    },
    xOf(G, s) {
      return G.gx - offOf(G, s);
    },
    newPass(G) {
      G.pass++;
      G.street = street();
      G.gx = SW * 0.9; // the first sleigh is already in the picture
      G.since = 0;
      for (const s of G.P) {
        const ln = G.lanes[s];
        ln.houses = clone(G.street);
        ln.trail = [];
      }
    },
    input(G, m) {
      if (m.a !== 'drop') return;
      const ln = G.lanes[m.s];
      if (!ln) return;
      const x = this.xOf(G, m.s);
      if (ln.pres.length >= 2 || !inSky(G, m.s)) return;
      if (PH && !m.go && S0 && S0.seats && S0.seats[m.s] && S0.seats[m.s].bot) {
        ln.want = {
          t: 0,
          e:
            Math.random() < ({ easy: 0.42, hard: 0.7 }[(S0.settings || {}).level] || 0.55)
              ? 10 + Math.random() * 16
              : 34 + Math.random() * 40,
        };
        return;
      }
      const y = laneY(G, m.s);
      ln.pres.push({ x: x - SW * 0.5, y: y + SW * 0.5, vy: 0, r: 0, kind: ln.n++ % 2 });
      ln.kick = 1;
      sfx('whoosh');
    },
    step(G, dt, S) {
      S0 = S;
      if (PH)
        for (const s of G.P) {
          // the computer player waits for a chimney, and misses now and then
          const ln = G.lanes[s],
            w = ln.want;
          if (!w) continue;
          w.t += dt;
          if (w.t > 2.2) {
            ln.want = null;
            continue;
          }
          if (ln.pres.length) continue;
          const px = this.xOf(G, s) - SW * 0.5,
            y0 = laneY(G, s) + SW * 0.5;
          for (const h of ln.houses) {
            if (h.done) continue;
            const at = px + Math.sqrt((2 * Math.max(1, h.ct - y0)) / GRAVITY) * G.v * CF;
            if (at > h.cx - w.e && at < h.cx + w.e + 6) {
              ln.want = null;
              this.input(G, { a: 'drop', s, go: 1 });
              break;
            }
          }
        }
      const el = S && S.pub && S.pub.t0 ? (Date.now() + ((window.L && L.off) || 0) - S.pub.t0) / 1000 : 0;
      G.v = 300 + el * 6;
      G.gx += G.v * dt;
      G.since += dt;
      G.clock = S && S.pub && S.pub.dl ? (S.pub.dl - L.now()) / 1000 : null;
      if (G.clock != null && G.clock <= LAST && !G.rush) {
        G.rush = { t: 0 };
        sfx('ding');
      }
      if (G.P.some(s => inSky(G, s) !== G.stats.sky[s])) G.stats = statsOf(G);
      const last = Math.min(...G.P.map(s => this.xOf(G, s)));
      if (last > W + SW * 0.55 && G.P.every(s => !G.lanes[s].pres.length)) this.newPass(G);
      for (const s of G.P) {
        const ln = G.lanes[s];
        for (const p of ln.pres) {
          p.vy += GRAVITY * dt;
          p.x += G.v * CF * dt;
          p.y += p.vy * dt;
          p.r += dt * 3;
          for (const h of ln.houses) {
            if (p.done || p.y < h.ct || p.y > h.ct + 30 || Math.abs(p.x - h.cx) >= 30) continue;
            p.done = true;
            if (h.done) {
              ln.fx.push({ k: 'puff', x: h.cx, y: h.ct, t: 0 });
              pop(G, h.cx, h.ct - 40, 'FULL', nameOf(S, s), '#BFD3FF', 30);
              sfx('pop');
              continue;
            }
            const bull = Math.abs(p.x - h.cx) < 11;
            let v = (bull ? 20 : 10) * (h.gold ? 2 : 1);
            h.done = true;
            ln.streak++;
            ln.del++;
            G.hits[s]++;
            if (ln.streak >= 3) v += 5;
            G.sc[s] += v;
            pop(
              G,
              h.cx,
              h.ct - 50,
              '+' + v,
              (nameOf(S, s) ? nameOf(S, s) + ' · ' : '') + (h.gold ? 'Gold chimney!' : bull ? 'Bullseye!' : 'Chimney!'),
              h.gold || bull ? '#FFD34D' : '#fff',
              h.gold || bull ? 50 : 42,
            );
            if (ln.streak === 3) pop(G, h.cx, h.ct - 140, 'ON A ROLL', nameOf(S, s), '#7FE3FF', 34);
            ln.fx.push({ k: 'spark', x: h.cx, y: h.ct, t: 0, gold: h.gold || bull, s });
            sfx(bull || h.gold ? 'win' : 'jingle');
            G.got[s] = {
              n: ln.del,
              v,
              w: h.gold ? 'Gold chimney!' : bull ? 'Bullseye!' : ln.streak >= 3 ? 'On a roll!' : 'In!',
            };
            if (ln.houses.every(q => q.done)) {
              G.sc[s] += BON;
              G.band = { s, t: 0 };
              sfx('win');
              G.got[s] = { n: ln.del, v: v + BON, w: 'Whole street!' };
            }
            G.stats = statsOf(G);
            G.report = true;
          }
          if (!p.done && p.y > GROUND) {
            p.done = true;
            ln.streak = 0;
            G.no[s]++;
            ln.fx.push({ k: 'puff', x: p.x, y: GROUND, t: 0 });
            sfx('pop');
            G.stats = statsOf(G);
            G.report = true;
          }
        }
        ln.pres = ln.pres.filter(p => !p.done);
      }
    },
    draw(c, G, t, dt, S) {
      const top0 = Math.max(...G.P.map(x => G.sc[x])),
        tops = G.P.filter(x => G.sc[x] === top0),
        lead = tops.length === 1 && top0 > 0 ? tops[0] : null;
      if (lead && G.lead && lead !== G.lead) {
        const x = this.xOf(G, lead);
        pop(
          G,
          Math.max(140, Math.min(W - 140, x - SW / 2)),
          laneY(G, lead) - 10,
          'TAKES THE LEAD!',
          nameOf(S, lead),
          '#fff',
          34,
        );
        sfx('ding');
      }
      if (lead) G.lead = lead;
      if (dt > 0) {
        G.fps += (1 / dt - G.fps) * 0.04;
        if (!G.lo && t - (G.t0 || (G.t0 = t)) > 3 && G.fps < 42) G.lo = true;
      }
      const lo = G.lo,
        T = performance.now() / 1000;
      c.drawImage(sky(), -SIDE, 0);
      /* houses: shared street; dots = who has delivered here this pass */
      for (let k = 0; k < G.street.length; k++) {
        const h = G.street[k],
          who = G.P.filter(s => G.lanes[s].houses[k] && G.lanes[s].houses[k].done),
          lit = who.length > 0,
          im = PIC[h.art];
        h.glow = Math.min(1, (h.glow || 0) + (lit ? dt * 5 : 0));
        if (lit) {
          /* light spills over the snow and the sky around the house */
          const gx = h.x + h.w / 2,
            gy = h.top + h.dh * 0.62,
            g = c.createRadialGradient(gx, gy, 10, gx, gy, h.w * 0.85);
          g.addColorStop(0, 'rgba(255,206,104,.75)');
          g.addColorStop(0.5, 'rgba(255,190,90,.28)');
          g.addColorStop(1, 'rgba(255,190,90,0)');
          c.globalAlpha = h.glow * (0.9 + Math.sin(t * 3 + k) * 0.1);
          c.fillStyle = g;
          c.fillRect(gx - h.w * 0.85, gy - h.w * 0.85, h.w * 1.7, h.w * 1.7);
          c.globalAlpha = 1;
        }
        let hq = 0;
        for (const s of G.P)
          for (const f of G.lanes[s].fx)
            if (f.k === 'spark' && f.x === h.cx) hq = Math.sin(f.t * 22) * Math.exp(-f.t * 7) * 0.07;
        // the house bounces when a present lands
        c.save();
        const up = Math.min(1, Math.max(0, (G.since - k * 0.07) / 0.45)),
          rise = G.pass ? 1 + 2.7 * (up - 1) ** 3 + 1.7 * (up - 1) ** 2 : 1; // a new street pops up house by house
        if (rise <= 0.02) {
          c.restore();
          continue;
        }
        if (hq || rise !== 1) {
          const bx = h.x + h.w / 2,
            by = h.top + h.dh;
          c.translate(bx, by);
          c.scale(1 + hq * 0.6, (1 - hq) * rise);
          c.translate(-bx, -by);
        }
        if (im) {
          if (h.flip) {
            c.translate(2 * h.x + h.w, 0);
            c.scale(-1, 1);
          }
          if (h.glow < 1) c.drawImage(atNight(h.art), h.x, h.top, h.w, h.dh);
          if (h.glow > 0) {
            c.globalAlpha = h.glow;
            c.drawImage(im, h.x, h.top, h.w, h.dh);
            c.globalAlpha = 1;
          }
        } else houseDraw(c, h);
        c.restore();
        if (G.pass && up < 1) continue;
        if (lit && !lo)
          for (let q = 0; q < 3; q++) {
            const u = (t * 0.4 + q / 3) % 1;
            c.globalAlpha = 0.3 * (1 - u);
            c.fillStyle = '#E8EEFA';
            c.beginPath();
            c.arc(h.cx + Math.sin(u * 5 + q) * 8 + u * 18, h.ct - 16 - u * 60, 7 + u * 14, 0, 7);
            c.fill();
          }
        c.globalAlpha = 1;
        const allDone = G.P.every(s => G.lanes[s].houses[k] && G.lanes[s].houses[k].done),
          p = 1 + Math.sin(t * 5 + h.x) * 0.08;
        if (h.gold && !allDone) {
          c.save();
          c.shadowColor = 'rgba(255,211,77,.8)';
          c.shadowBlur = lo ? 0 : 24;
          c.strokeStyle = '#FFD34D';
          c.lineWidth = 5;
          c.setLineDash([10, 8]);
          c.lineDashOffset = -t * 20;
          c.beginPath();
          c.arc(h.cx, h.ct + 4, 52 * p, 0, 7);
          c.stroke();
          c.restore();
          text(c, 'x2', h.cx, h.ct - 72, 40, '#FFD34D', 'center', '#5A3500');
        } else if (!allDone) {
          c.strokeStyle = 'rgba(255,255,255,.6)';
          c.lineWidth = 3;
          c.setLineDash([7, 7]);
          c.lineDashOffset = -t * 16;
          c.beginPath();
          c.ellipse(h.cx, h.ct + 2, 34 * p, 12 * p, 0, 0, 7);
          c.stroke();
          c.setLineDash([]);
        }
        c.setLineDash([]);
        if (who.length) {
          const dw = 22,
            pw = who.length * dw + 14,
            py = h.ct - (h.gold && !allDone ? 128 : 52);
          c.fillStyle = 'rgba(12,18,52,.85)';
          c.beginPath();
          c.roundRect(h.cx - pw / 2, py - 15, pw, 30, 15);
          c.fill();
          who.forEach((s, i) => {
            c.fillStyle = COL[s];
            c.beginPath();
            c.arc(h.cx - pw / 2 + 7 + dw / 2 + i * dw, py, 8.5, 0, 7);
            c.fill();
          });
        }
      }
      /* falling snow */
      c.fillStyle = 'rgba(255,255,255,.85)';
      for (const f of G.flakes) {
        f.y += f.v * dt;
        f.x += Math.sin((f.y + f.p) / 40) * 12 * dt;
        if (f.y > H) {
          f.y = -5;
          f.x = Math.random() * W;
        }
        c.beginPath();
        c.arc(f.x, f.y, f.r, 0, 7);
        c.fill();
      }
      /* sleighs, aim arcs, presents */
      for (const s of G.P) {
        const ln = G.lanes[s],
          x = this.xOf(G, s),
          y = laneY(G, s) + Math.sin(t * 3 + G.P.indexOf(s)) * 4,
          col = COL[s];
        if (x > 40 && x < W + 20 && ln.pres.length < 2) {
          c.globalAlpha = 0.45;
          c.fillStyle = col;
          let px = x - SW * 0.5,
            py = y + SW * 0.5,
            vy = 0;
          for (let i = 0; i < 40; i++) {
            vy += GRAVITY * 0.03;
            px += G.v * CF * 0.03;
            py += vy * 0.03;
            if (py > GROUND) break;
            if (i % 2 === 0) {
              c.beginPath();
              c.arc(px, py, 3, 0, 7);
              c.fill();
            }
          }
          c.globalAlpha = 1;
        }
        if (!lo && x > -SW && x < W + SW) {
          const sx = x > SW && x < W + 10;
          ln.trail.push([x - SW + 10, y + SW * 0.5, T]);
          if (ln.trail.length > 16) ln.trail.shift();
          for (const [tx, ty, tt] of ln.trail) {
            const a = Math.max(0, 1 - (T - tt) / 0.5);
            c.globalAlpha = a * 0.8;
            c.fillStyle = '#FFF4C2';
            c.beginPath();
            c.arc(tx, ty + Math.sin(tt * 30) * 6, 4 * a + 1, 0, 7);
            c.fill();
          }
          c.globalAlpha = 1;
          if (sx) {
            c.strokeStyle = 'rgba(255,255,255,.35)';
            c.lineWidth = 4;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(x - SW - 120, y + SW * 0.42);
            c.lineTo(x - SW - 10, y + SW * 0.42);
            c.moveTo(x - SW - 70, y + SW * 0.6);
            c.lineTo(x - SW, y + SW * 0.6);
            c.stroke();
          }
        }
        const far = PH ? 20 : 120;
        if (x > -far && x < W + SW + far) {
          // the nose follows the bob, and lifts for a moment when a present leaves
          ln.kick = Math.max(0, (ln.kick || 0) - dt * 2.2);
          const u = 1 - ln.kick,
            kk = ln.kick > 0 ? Math.sin(u * Math.PI * 2) * (1 - u) : 0,
            px = x - SW * 0.5,
            py = y + SW * 0.4;
          c.save();
          c.translate(px, py - Math.max(0, kk) * 9);
          c.rotate(Math.cos(t * 3 + G.P.indexOf(s)) * 0.04 - kk * 0.1);
          c.translate(-px, -py);
          sleigh(c, x, y, s);
          c.restore();
        }
        for (const p of ln.pres) gift(c, p.x, p.y, s, p.r, p.kind);
        for (const f of ln.fx) {
          f.t += dt;
          const u = f.t / 0.7;
          if (f.k === 'spark') {
            for (let k = 0; k < 10; k++) {
              const a = k * 0.63 - 1.6,
                r = 20 + u * 80;
              c.globalAlpha = Math.max(0, 1 - u);
              c.fillStyle = f.gold ? '#FFD24A' : k % 2 ? '#fff' : col;
              c.beginPath();
              c.arc(f.x + Math.cos(a) * r * 0.8, f.y - 10 + Math.sin(a) * r - u * 30, 5 * (1 - u) + 1.5, 0, 7);
              c.fill();
            }
          } else {
            for (let k = 0; k < 7; k++) {
              c.globalAlpha = Math.max(0, 0.8 - u);
              c.fillStyle = '#fff';
              c.beginPath();
              c.arc(f.x + (k - 3) * 12 * (1 + u), f.y - u * 26 - (k % 2) * 8, 7 + u * 10, 0, 7);
              c.fill();
            }
          }
        }
        c.globalAlpha = 1;
        ln.fx = ln.fx.filter(f => f.t < 0.7);
      }
      /* pop-ups at the house */
      for (const p of G.pops) {
        p.t += dt;
        const a = p.t < 0.12 ? p.t / 0.12 : Math.max(0, 1 - (p.t - 1) / 0.4),
          k2 = p.t < 0.18 ? 1 + (0.18 - p.t) * 2 : 1,
          yy = p.y - p.t * 30;
        c.globalAlpha = a;
        text(c, p.s, p.x, yy, p.size * k2, '#fff', 'center', '#A82868');
        if (p.sub) text(c, p.sub, p.x, yy + p.size * 0.72, PH ? 26 : 32, '#fff', 'center', '#16224A');
      }
      c.globalAlpha = 1;
      G.pops = G.pops.filter(p => p.t < 1.4);
      /* score pills across the top (the timer sits top-right) */
      const N = G.P.length,
        avail = W - (PH ? 150 : 200),
        gap = 14,
        pw = Math.min(300, (avail - gap * (N - 1)) / N),
        ph = PH ? 66 : 80;
      G.P.forEach((s, i) => {
        const x = 24 + i * (pw + gap),
          y = PH ? 34 : 24,
          col = COL[s];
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
            x + 36 + 28 + (pw - 100) * 0.36,
            y + ph / 2 + 2,
            Math.min(44, pw * 0.17),
            '#2A2D3A',
            'center',
            '#fff',
          );
        else {
          nmFit(c, S, s, x + 76, y + 24, pw - 98, 24);
          text(c, String(G.sc[s]), x + 76, y + 54, Math.min(38, pw * 0.16), '#2A2D3A', 'left');
        }
        const gx = x + pw - (PH ? Math.min(84, pw * 0.3) : Math.min(74, pw * 0.28)),
          gy = PH ? y + ph / 2 : y + 54;
        c.fillStyle = col;
        c.strokeStyle = INK;
        c.lineWidth = 2;
        c.beginPath();
        c.roundRect(gx - 13, gy - 12, 26, 26, 4);
        c.fill();
        c.stroke();
        c.fillStyle = '#F7C948';
        c.fillRect(gx - 3, gy - 12, 6, 26);
        c.fillRect(gx - 13, gy - 2, 26, 6);
        text(c, String(G.lanes[s].del), gx + 20, gy + 1, Math.min(28, pw * 0.12), '#2A2D3A', 'left');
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
        if (G.lanes[s].streak >= 3)
          text(c, 'ON A ROLL ×' + G.lanes[s].streak, x + pw / 2, y + ph + 16, 20, '#7FE3FF', 'center', '#0B1433');
      });
      /* WHOLE STREET moment */
      if (G.band) {
        const b = G.band;
        b.t += dt;
        const a = b.t < 0.15 ? b.t / 0.15 : Math.max(0, 1 - (b.t - 1.6) / 0.4),
          s = b.s,
          col = COL[s],
          cy = H * 0.42;
        c.save();
        if (PH) {
          c.translate(W / 2, cy);
          c.scale(0.62, 0.62);
          c.translate(-W / 2, -cy);
        }
        c.globalAlpha = a;
        const g = c.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.18, col);
        g.addColorStop(0.82, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = 'rgba(5,10,35,.35)';
        c.fillRect(-W, -H, W * 3, H * 3);
        c.globalAlpha = a * 0.93;
        c.fillStyle = PH ? col : g;
        c.fillRect(-W, cy - 95, W * 3, 190);
        c.globalAlpha = a;
        headAt(c, s, W / 2 - 390, cy, 62);
        text(c, 'WHOLE STREET!', W / 2 + 60, cy - 26, 92, '#fff', 'center', 'rgba(0,0,0,.35)');
        text(
          c,
          (nameOf(S, s) ? nameOf(S, s) + ' ' : '') + '+' + BON + ' · a gift down every chimney',
          W / 2 + 60,
          cy + 52,
          40,
          '#fff',
          'center',
          'rgba(0,0,0,.35)',
        );
        c.globalAlpha = 1;
        c.restore();
        if (b.t > 2) G.band = null;
      }
      /* the last ten seconds: say it once, then count the final five big in the sky */
      if (G.rush && G.clock > 0) {
        G.rush.t += dt;
        const y = PH ? H * 0.34 : 470;
        if (G.rush.t < 1.6 && !G.band) {
          c.globalAlpha = Math.min(1, G.rush.t * 6, (1.6 - G.rush.t) * 3);
          const z = (PH ? 64 : 96) * (1 + Math.max(0, 0.2 - G.rush.t) * 2);
          text(c, 'Last 10 seconds!', W / 2, y, z, '#fff', 'center', '#C2337A');
        } else if (G.clock <= 5 && !G.band) {
          const n = Math.ceil(G.clock),
            u = n - G.clock; // 0 as the number changes, 1 just before the next
          c.globalAlpha = 0.75 * (1 - u * 0.7);
          text(c, String(n), W / 2, y, (PH ? 190 : 260) * (1.15 - u * 0.15), '#fff', 'center', '#C2337A');
        }
        c.globalAlpha = 1;
      }
    },
  };
};
