/* Made by tools/one-phone-screens.js from public/games/xmas.js. Do not edit here. */
// one phone: no motion
if (window.L && !L.motion)
  L.motion = {
    ok: false,
    on: false,
    avail: false,
    sub: function () {
      return function () {};
    },
    swing: function () {
      return function () {};
    },
    steer: function () {
      return 0;
    },
  };
/* Christmas on the TV: Ornament Toss, Chimney Drop, Snowman Stack, Sled Race.
   The TV runs each game (60 fps canvas). Phones send swipes/taps. The TV reports scores to the server. */
(function () {
  const { esc, paint } = L;
  // upright phone: the picture is made for the screen
  const PH = (() => {
    try {
      if (!window.TV3D_CFG || /\/tv/.test(location.pathname) || innerWidth > innerHeight) return null;
      const k = new URLSearchParams(window.TV3DQ || location.search).get('g'),
        w = { ornament: 800, chimney: 760, snowman: 800 }[k];
      if (!w) return null;
      const C = (window.TV3D_CFG[k] = Object.assign({}, window.TV3D_CFG[k], {
        pad: innerHeight < 720 ? 0.32 : 0.3,
        nowait: 1,
      }));
      delete C.wide;
      delete C.once;
      document.documentElement.classList.add('xph');
      return { k, W: w, H: Math.max(900, Math.min(1700, Math.round((w * innerHeight * (1 - C.pad)) / innerWidth))) };
    } catch (_) {
      return null;
    }
  })();
  const W = PH ? PH.W : 1600,
    H = PH ? PH.H : 880,
    COL = L.pcol; // live player colours
  let sim = null; // the running game on this TV
  const sledTrack = ['segs', 'map', 'col', 'look', 'sky'],
    places = {}; // per game: carries on after this screen opens again
  const placeOf = key =>
    (places[key] = places[key] || window.KeepPlace(key, { skip: key === 'sled' ? sledTrack : [] })); // the running game on this TV
  let missedGift = { at: 0 }; // Chimney Drop: the last present of yours that fell in the snow
  let landed = { at: 0 }; // Chimney Drop: the delivery this phone celebrated last

  /* shared drawing */
  function sky(c, t, top, h) {
    const g = c.createLinearGradient(0, top, 0, top + h);
    g.addColorStop(0, '#0E1B3D');
    g.addColorStop(1, '#27406E');
    c.fillStyle = g;
    c.fillRect(0, top, W, h);
  }
  function snow(c, flakes, dt, top, h) {
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (const f of flakes) {
      f.y += f.v * dt;
      f.x += Math.sin((f.y + f.p) / 40) * 12 * dt;
      if (f.y > top + h) {
        f.y = top - 5;
        f.x = Math.random() * W;
      }
      c.beginPath();
      c.arc(f.x, f.y, f.r, 0, 7);
      c.fill();
    }
  }
  const flakes = (n, top, h) =>
    Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: top + Math.random() * h,
      r: 1.5 + Math.random() * 3,
      v: 30 + Math.random() * 50,
      p: Math.random() * 100,
    }));
  // full-body characters drawn on the canvas (same art as the phone app), cached per mood
  const FIG = {};
  function figImg(s, mood) {
    const k = s + (mood || '') + JSON.stringify((window.chars || {})[s] || '');
    let e = FIG[k];
    if (e && e.drawnWith != null && window.C3D && C3D.ver !== e.drawnWith) e = null;
    // look again once the picture is ready
    if (!e) {
      e = FIG[k] = new Image();
      attempt(() => {
        const svg = CH.full(s, mood || '');
        e.drawnWith = /data-c3[wk]=/.test(svg) && window.C3D ? C3D.ver : null;
        const m = /viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/.exec(svg);
        e.ar = m ? +m[3] / +m[4] : 0.75;
        const sv = svg.replace('<svg ', '<svg width="400" height="' + Math.round(400 / (e.ar || 0.75)) + '" ');
        if (window.embedPictures) embedPictures(e, sv);
        else e.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv);
      });
    }
    return e;
  }
  function figAt(c, s, x, footY, h, mood) {
    const e = figImg(s, mood);
    if (!e.complete || !e.naturalWidth) return;
    const w = h * (e.ar || 0.75);
    c.drawImage(e, x - w / 2, footY - h, w, h);
  }
  function headAt(c, s, x, y, r) {
    attempt(() => CH.drawHead(c, s, x, y, r));
    c.save();
    c.lineWidth = r * 0.14;
    c.strokeStyle = COL[s];
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.stroke();
    c.restore();
  }
  function text(c, t, x, y, size, col, align, stroke) {
    c.font = `900 ${size}px Fredoka, ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
    c.textAlign = align || 'center';
    c.textBaseline = 'middle';
    if (stroke) {
      c.lineWidth = size * 0.18;
      c.strokeStyle = stroke;
      c.lineJoin = 'round';
      c.strokeText(t, x, y);
    }
    c.fillStyle = col || '#fff';
    c.fillText(t, x, y);
  }
  function pops(c, list, dt) {
    for (const p of list) {
      p.t += dt;
      c.globalAlpha = Math.max(0, 1 - p.t / 1.2);
      text(c, p.s, p.x, p.y - p.t * 60, p.size || 44, p.col || '#FFC83D', 'center', '#111');
      c.globalAlpha = 1;
    }
    for (let i = list.length - 1; i >= 0; i--) if (list[i].t > 1.2) list.splice(i, 1);
  }
  function house(c, x, y, w, h, roof, wall, lightsOn, t) {
    c.fillStyle = wall;
    c.fillRect(x, y, w, h);
    c.fillStyle = roof;
    c.beginPath();
    c.moveTo(x - 14, y + 4);
    c.lineTo(x + w / 2, y - h * 0.5);
    c.lineTo(x + w + 14, y + 4);
    c.closePath();
    c.fill();
    c.fillStyle = '#FFE27A';
    c.fillRect(x + w * 0.18, y + h * 0.3, w * 0.22, h * 0.25);
    c.fillRect(x + w * 0.6, y + h * 0.3, w * 0.22, h * 0.25);
    c.fillStyle = '#7A4A1D';
    c.fillRect(x + w * 0.42, y + h * 0.58, w * 0.16, h * 0.42);
    if (lightsOn)
      for (let i = 0; i <= 8; i++) {
        const lx = x - 10 + (i * (w + 20)) / 8,
          ly = y + 2 - Math.abs(i - 4) * 0;
        c.fillStyle = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'][(i + Math.floor(t * 3)) % 4];
        c.beginPath();
        c.arc(lx, ly + 6, 5, 0, 7);
        c.fill();
      }
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(x - 14, y + 4);
    c.lineTo(x + w / 2, y - h * 0.5);
    c.lineTo(x + w + 14, y + 4);
    c.lineTo(x + w + 6, y - 6);
    c.lineTo(x + w / 2, y - h * 0.5 + 12);
    c.lineTo(x - 6, y - 6);
    c.closePath();
    c.fill();
  }
  function sleigh(c, x, y, s, t) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = '#C9A36A';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(-60, 32);
    c.lineTo(50, 32);
    c.quadraticCurveTo(70, 32, 70, 14);
    c.stroke();
    c.fillStyle = COL[s];
    c.beginPath();
    c.moveTo(-60, -10);
    c.lineTo(40, -10);
    c.quadraticCurveTo(60, -10, 56, 20);
    c.lineTo(-56, 24);
    c.quadraticCurveTo(-70, 0, -60, -10);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(-58, -14, 98, 8);
    headAt(c, s, -10, -34, 24);
    c.fillStyle = '#8B5E3C';
    for (let k = 0; k < 2; k++) {
      const rx = 110 + k * 70,
        ry = -6 + Math.sin(t * 8 + k) * 4;
      c.beginPath();
      c.ellipse(rx, ry, 26, 14, 0, 0, 7);
      c.fill();
      c.beginPath();
      c.arc(rx + 26, ry - 12, 10, 0, 7);
      c.fill();
      c.strokeStyle = '#8B5E3C';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(rx + 28, ry - 20);
      c.lineTo(rx + 34, ry - 34);
      c.stroke();
      if (k === 1) {
        c.fillStyle = '#F2433A';
        c.beginPath();
        c.arc(rx + 36, ry - 12, 5, 0, 7);
        c.fill();
        c.fillStyle = '#8B5E3C';
      }
    }
    c.strokeStyle = 'rgba(255,255,255,.5)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(56, 0);
    c.lineTo(100, -6);
    c.stroke();
    c.restore();
  }
  function present(c, x, y, s, r) {
    c.save();
    c.translate(x, y);
    c.rotate(r || 0);
    c.fillStyle = COL[s];
    c.fillRect(-16, -16, 32, 32);
    c.fillStyle = '#FFC83D';
    c.fillRect(-4, -16, 8, 32);
    c.fillRect(-16, -4, 32, 8);
    c.restore();
  }

  /* the four games */
  const GAMES = {
    ornament: {
      init(S) {
        const hooks = [];
        const tiers = [
          [250, 50, 3],
          [380, 25, 4],
          [520, 25, 4],
          [660, 10, 5],
        ];
        for (const [y, v, n] of tiers) {
          const half = 60 + (y - 120) * 0.45;
          for (let i = 0; i < n; i++)
            hooks.push({ x: 800 - half * 0.8 + ((i + 0.5) * half * 1.6) / n, y: y + (i % 2) * 18, v, by: null });
        }
        return {
          hooks,
          turn: 'p1',
          left: { p1: 8, p2: 8 },
          ball: null,
          shards: [],
          pops: [],
          sc: { p1: 0, p2: 0 },
          flakes: flakes(120, 0, H),
        };
      },
      input(G, m) {
        if (m.a !== 'toss' || G.ball || m.s !== G.turn || G.left[m.s] <= 0) return;
        const side = m.s === 'p1' ? 1 : -1,
          pw = Math.max(0.15, Math.min(1, Math.hypot(m.x, m.y))),
          up = Math.max(0.2, -m.y / (Math.hypot(m.x, m.y) || 1));
        const sx = m.s === 'p1' ? 230 : 1370;
        G.ball = {
          s: m.s,
          x: sx,
          y: 790,
          vx: side * (240 + 420 * pw) * (1 - up * 0.35) + m.x * 520,
          vy: -(520 + 820 * pw) * (0.55 + up * 0.45),
          rot: 0,
        };
        G.left[m.s]--;
        L.sfx('whoosh');
      },
      step(G, dt, S) {
        const b = G.ball;
        if (!b) return;
        b.vy += 900 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += dt * 6;
        for (const h of G.hooks)
          if (!h.by && b.vy > -150 && Math.hypot(b.x - h.x, b.y - h.y) < 34) {
            h.by = b.s;
            h.at = performance.now();
            G.sc[b.s] += h.v;
            (G.mood = G.mood || {})[b.s] = { m: 'cheer', t: performance.now() / 1000 + 1.6 };
            G.pops.push({ s: '+' + h.v, x: h.x, y: h.y - 40, t: 0, col: h.v === 50 ? '#FFC83D' : '#fff' });
            L.sfx(h.v === 50 ? 'win' : 'jingle');
            G.ball = null;
            break;
          }
        if (G.ball && (b.y > 900 || b.x < -60 || b.x > W + 60)) {
          if (b.y > 900 || (b.x > 0 && b.x < W)) {
            (G.mood = G.mood || {})[b.s] = { m: 'pout', t: performance.now() / 1000 + 1.6 };
            for (let i = 0; i < 10; i++)
              G.shards.push({
                x: b.x,
                y: Math.min(b.y, 860),
                vx: (Math.random() - 0.5) * 400,
                vy: -Math.random() * 300,
                t: 0,
                c: COL[b.s],
              });
            L.sfx('pop');
          }
          G.ball = null;
        }
        if (!G.ball) {
          G.report = true;
          const o = G.turn === 'p1' ? 'p2' : 'p1';
          G.turn = G.left[o] > 0 ? o : G.left[G.turn] > 0 ? G.turn : null;
          if (!G.turn) G.done = 1.5;
        }
      },
      draw(c, G, t, dt, S) {
        sky(c, t, 0, H);
        snow(c, G.flakes, dt, 0, H);
        c.fillStyle = '#EAF2FF';
        c.fillRect(0, 800, W, 80);
        // tree
        c.fillStyle = '#7A4A1D';
        c.fillRect(770, 760, 60, 60);

        c.fillStyle = '#1F7A4A';
        c.beginPath();
        c.moveTo(800, 110);
        c.lineTo(1120, 780);
        c.lineTo(480, 780);
        c.closePath();
        c.fill();
        c.fillStyle = '#2E9A5E';
        c.beginPath();
        c.moveTo(800, 130);
        c.lineTo(1080, 740);
        c.lineTo(520, 740);
        c.closePath();
        c.fill();
        c.strokeStyle = '#1F7A4A';
        c.lineWidth = 6;
        for (const y of [330, 470, 610]) {
          c.beginPath();
          c.moveTo(800 - (y - 110) * 0.48, y);
          c.quadraticCurveTo(800, y + 30, 800 + (y - 110) * 0.48, y);
          c.stroke();
        }
        // lights garland
        for (let i = 0; i < 30; i++) {
          const y = 200 + i * 19,
            half = (y - 110) * 0.46,
            x = 800 + Math.sin(i * 1.7) * half;
          c.fillStyle = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'][(i + Math.floor(t * 2)) % 4];
          c.globalAlpha = 0.9;
          c.beginPath();
          c.arc(x, y, 5, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
        // star
        c.save();
        c.translate(800, 100);
        c.rotate(Math.sin(t) * 0.05);
        c.fillStyle = '#FFD84D';
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 22 : 50,
            a = -Math.PI / 2 + (i * Math.PI) / 5;
          c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        c.fill();
        c.restore();
        // hooks and hung ornaments
        for (const h of G.hooks) {
          if (h.by) {
            const sw = Math.sin(t * 2 + h.x) * 0.08;
            c.save();
            c.translate(h.x, h.y - 26);
            c.rotate(sw);
            c.strokeStyle = '#ddd';
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(0, 10);
            c.stroke();
            c.fillStyle = '#C9A36A';
            c.fillRect(-7, 8, 14, 9);
            const g = c.createRadialGradient(-8, 22, 3, 0, 32, 22);
            g.addColorStop(0, '#fff');
            g.addColorStop(0.25, COL[h.by]);
            g.addColorStop(1, '#111');
            c.fillStyle = g;
            c.beginPath();
            c.arc(0, 34, 20, 0, 7);
            c.fill();
            c.restore();
          } else {
            c.strokeStyle =
              h.v === 50 ? 'rgba(255,216,77,.9)' : h.v === 25 ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.45)';
            c.lineWidth = 4;
            c.setLineDash([8, 8]);
            c.lineDashOffset = -t * 20;
            c.beginPath();
            c.arc(h.x, h.y, 26, 0, 7);
            c.stroke();
            c.setLineDash([]);
            text(c, h.v, h.x, h.y, 20, c.strokeStyle);
          }
        }
        // throwers
        for (const s of ['p1', 'p2']) {
          const x = s === 'p1' ? 230 : 1370,
            md =
              G.mood && G.mood[s] && G.mood[s].t > t
                ? G.mood[s].m
                : G.sc[s] > G.sc[s === 'p1' ? 'p2' : 'p1']
                  ? 'happy'
                  : '';
          figAt(c, s, x, 830, 250, md);
          text(c, '●'.repeat(G.left[s]), x, 852, 22, COL[s]);
          text(
            c,
            `${S.names[s]}  ${G.sc[s]}`,
            s === 'p1' ? 30 : W - 30,
            40,
            34,
            '#fff',
            s === 'p1' ? 'left' : 'right',
            '#111',
          );
          if (G.turn === s && !G.ball) {
            c.strokeStyle = '#FFC83D';
            c.lineWidth = 6;
            c.beginPath();
            c.ellipse(x, 830, 80 + Math.sin(t * 6) * 4, 16, 0, 0, 7);
            c.stroke();
            text(c, 'Your toss!', x, 548, 30, '#FFC83D', 'center', '#111');
          }
        }
        const b = G.ball;
        if (b) {
          c.save();
          c.translate(b.x, b.y);
          c.rotate(b.rot);
          const g = c.createRadialGradient(-6, -6, 2, 0, 0, 20);
          g.addColorStop(0, '#fff');
          g.addColorStop(0.3, COL[b.s]);
          g.addColorStop(1, '#111');
          c.fillStyle = g;
          c.beginPath();
          c.arc(0, 0, 20, 0, 7);
          c.fill();
          c.fillStyle = '#C9A36A';
          c.fillRect(-6, -26, 12, 8);
          c.restore();
        }
        for (const p of G.shards) {
          p.t += dt;
          p.vy += 900 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          c.fillStyle = p.c;
          c.globalAlpha = Math.max(0, 1 - p.t);
          c.fillRect(p.x, p.y, 6, 6);
        }
        c.globalAlpha = 1;
        G.shards = G.shards.filter(p => p.t < 1);
        pops(c, G.pops, dt);
      },
    },
    chimney: {
      init() {
        const G = { lanes: {}, sc: { p1: 0, p2: 0 }, pops: [], flakes: flakes(90, 0, H), hits: { p1: 0, p2: 0 } };
        G.streets = [this.houses()];
        for (const s of ['p1', 'p2'])
          G.lanes[s] = { x: -100, v: 300, pres: [], pass: 0, houses: G.streets[0].map(h => ({ ...h })) };
        return G;
      }, // same street for both of you, every pass
      houses() {
        const hs = [];
        let x = 120 + Math.random() * 80;
        while (x < W - 160) {
          const w = 170 + Math.random() * 60;
          hs.push({
            x,
            w,
            h: 120 + Math.random() * 40,
            cx: x + w * (0.2 + Math.random() * 0.6),
            roof: ['#B8323A', '#3C5A8A', '#5A3C8A', '#2E7A5A'][hs.length % 4],
            wall: ['#F4E3C7', '#E8D2B0', '#DCC7A8'][hs.length % 3],
            lit: Math.random() < 0.7,
          });
          x += w + 90 + Math.random() * 120;
        }
        return hs;
      },
      input(G, m) {
        if (m.a !== 'drop') return;
        const ln = G.lanes[m.s];
        if (ln.pres.length >= 2 || ln.x < 0 || ln.x > W) return;
        ln.pres.push({ x: ln.x - 10, y: 0, vx: ln.v, vy: 0, r: 0 });
        L.sfx('whoosh');
      },
      step(G, dt, S) {
        const el = (Date.now() + L.off - S.pub.t0) / 1000;
        for (const s of ['p1', 'p2']) {
          const ln = G.lanes[s],
            top = s === 'p1' ? 0 : H / 2,
            base = top + H / 2 - 30;
          ln.v = 300 + el * 6;
          ln.x += ln.v * dt;
          if (ln.x > W + 260) {
            ln.x = -160;
            ln.pass++;
            if (!G.streets[ln.pass]) G.streets[ln.pass] = this.houses();
            ln.houses = G.streets[ln.pass].map(h => ({ ...h }));
          }
          for (const p of ln.pres) {
            p.vy += 700 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.r += dt * 3;
            const sy = top + 70 + p.y;
            for (const h of ln.houses) {
              const cy = base - h.h - 50;
              if (!p.done && sy >= cy && sy <= cy + 30 && Math.abs(p.x - h.cx) < 30) {
                p.done = true;
                const bull = Math.abs(p.x - h.cx) < 11;
                const v = bull ? 20 : 10;
                G.sc[s] += v;
                G.hits[s]++;
                G.pops.push({ s: bull ? 'BULLSEYE +20' : '+10', x: h.cx, y: cy - 20, t: 0, size: bull ? 40 : 36 });
                L.sfx(bull ? 'win' : 'jingle');
                G.report = true;
              }
            }
            if (!p.done && sy > base) {
              p.done = true;
              G.pops.push({ s: 'oops', x: p.x, y: base - 30, t: 0, col: '#ccc', size: 28 });
            }
          }
          ln.pres = ln.pres.filter(p => !p.done);
        }
      },
      draw(c, G, t, dt, S) {
        for (const s of ['p1', 'p2']) {
          const ln = G.lanes[s],
            top = s === 'p1' ? 0 : H / 2,
            base = top + H / 2 - 30;
          c.save();
          c.beginPath();
          c.rect(0, top, W, H / 2);
          c.clip();
          sky(c, t, top, H / 2);
          c.fillStyle = 'rgba(255,255,255,.9)';
          c.beginPath();
          c.arc(1450, top + 70, 34, 0, 7);
          c.fill();
          snow(c, s === 'p1' ? G.flakes.slice(0, 45) : G.flakes.slice(45), dt, top, H / 2);
          c.fillStyle = '#EAF2FF';
          c.fillRect(0, base, W, 40);
          for (const h of ln.houses) {
            house(c, h.x, base - h.h, h.w, h.h, h.roof, h.wall, h.lit, t);
            const cy = base - h.h - 50;
            c.fillStyle = '#9A4A3A';
            c.fillRect(h.cx - 30, cy, 60, 70);
            c.fillStyle = '#fff';
            c.fillRect(h.cx - 34, cy - 6, 68, 12);
            c.fillStyle = '#1a1010';
            c.fillRect(h.cx - 24, cy + 6, 48, 10);
          }
          sleigh(c, ln.x, top + 60, s, t);
          for (const p of ln.pres) present(c, p.x, top + 70 + p.y, s, p.r);
          text(c, `${S.names[s]} ${G.sc[s]}`, 30, top + 36, 32, '#fff', 'left', '#111');
          c.restore();
        }
        c.fillStyle = '#111';
        c.fillRect(0, H / 2 - 3, W, 6);
        pops(c, G.pops, dt);
      },
    },
    snowman: {
      init() {
        const G = { sides: {}, sc: { p1: 0, p2: 0 }, pops: [], flakes: flakes(80, 0, H) };
        for (const s of ['p1', 'p2'])
          G.sides[s] = { stack: [], best: 0, ball: null, ph: Math.random() * 6, fall: null };
        return G;
      },
      R: 56,
      input(G, m) {
        if (m.a !== 'drop') return;
        const sd = G.sides[m.s];
        if (sd.ball || sd.fall) return;
        const cx = m.s === 'p1' ? 400 : 1200;
        sd.ball = { x: cx + Math.sin(sd.ph) * 230 * Math.min(1, 0.45 + sd.stack.length * 0.06), y: 0, vy: 0 };
        L.sfx('whoosh');
      },
      step(G, dt, S) {
        for (const s of ['p1', 'p2']) {
          const sd = G.sides[s],
            R = this.R,
            cx = s === 'p1' ? 400 : 1200;
          sd.ph += dt * (1.4 + sd.stack.length * 0.12);
          if (sd.fall) {
            sd.fall.t += dt;
            if (sd.fall.t > 1.3) {
              sd.fall = null;
              sd.stack = [];
            }
            continue;
          }
          const b = sd.ball;
          if (!b) continue;
          b.vy += 1400 * dt;
          b.y += b.vy * dt;
          const n = sd.stack.length,
            cam = Math.max(0, n * R * 1.7 - 420),
            target = 800 - n * R * 1.7 - R * 0.7;
          if (90 + R + b.y - cam >= target) {
            const below = n ? sd.stack[n - 1] : { x: cx };
            const off = b.x - below.x;
            if (n && Math.abs(off) > R * 1.05) {
              sd.fall = { t: 0, dir: Math.sign(off) };
              sd.ball = null;
              L.sfx('wrong');
              G.pops.push({ s: 'TIMBER!', x: cx, y: 300, t: 0, col: '#FF4F7B', size: 56 });
              continue;
            }
            const perfect = n && Math.abs(off) < 8;
            sd.stack.push({ x: n ? b.x : b.x, perfect });
            sd.ball = null;
            L.sfx(perfect ? 'ding' : 'pop');
            if (perfect) {
              sd.stack[sd.stack.length - 1].x = below.x;
              G.pops.push({ s: 'PERFECT', x: below.x, y: 220, t: 0, size: 38 });
            }
            const h = sd.stack.length + sd.stack.filter(x => x.perfect).length * 0.5;
            if (h > sd.best) sd.best = h;
            G.sc[s] = Math.floor(sd.best * 10);
            G.report = true;
          }
        }
      },
      draw(c, G, t, dt, S) {
        sky(c, t, 0, H);
        snow(c, G.flakes, dt, 0, H);
        for (const s of ['p1', 'p2']) {
          const sd = G.sides[s],
            R = this.R,
            cx = s === 'p1' ? 400 : 1200,
            n = sd.stack.length,
            cam = Math.max(0, n * R * 1.7 - 420);
          c.save();
          c.beginPath();
          c.rect(s === 'p1' ? 0 : W / 2, 0, W / 2, H);
          c.clip();
          c.translate(0, cam);
          c.fillStyle = '#EAF2FF';
          c.beginPath();
          c.ellipse(cx, 860, 360, 60, 0, 0, 7);
          c.fill();
          const fall = sd.fall;
          c.save();
          if (fall) {
            c.translate(cx, 800);
            c.rotate(fall.dir * Math.min(1.4, fall.t * fall.t * 2));
            c.translate(-cx, -800);
          }
          sd.stack.forEach((b, i) => {
            const y = 800 - i * R * 1.7 - R * 0.7;
            const g = c.createRadialGradient(b.x - R * 0.3, y - R * 0.3, R * 0.1, b.x, y, R);
            g.addColorStop(0, '#fff');
            g.addColorStop(1, '#C9DDF2');
            c.fillStyle = g;
            c.beginPath();
            c.arc(b.x, y, R, 0, 7);
            c.fill();
            c.fillStyle = '#222';
            if (i > 0)
              for (let k = -1; k <= 1; k++) {
                c.beginPath();
                c.arc(b.x, y + k * 18, 5, 0, 7);
                c.fill();
              }
          });
          if (n) {
            const tb = sd.stack[n - 1],
              y = 800 - (n - 1) * R * 1.7 - R * 0.7;
            c.fillStyle = '#222';
            c.beginPath();
            c.arc(tb.x - 18, y - 12, 6, 0, 7);
            c.arc(tb.x + 18, y - 12, 6, 0, 7);
            c.fill();
            c.fillStyle = '#FF8A1F';
            c.beginPath();
            c.moveTo(tb.x, y);
            c.lineTo(tb.x + 34, y + 6);
            c.lineTo(tb.x, y + 10);
            c.fill();
            c.fillStyle = '#222';
            c.fillRect(tb.x - 34, y - R - 4, 68, 10);
            c.fillRect(tb.x - 22, y - R - 44, 44, 42);
            c.fillStyle = COL[s];
            c.fillRect(tb.x - 22, y - R - 16, 44, 8);
          }
          c.restore();
          c.restore();
          // crane + swinging ball (screen space)
          const swing = cx + Math.sin(sd.ph) * 230 * Math.min(1, 0.45 + n * 0.06);
          c.strokeStyle = 'rgba(255,255,255,.6)';
          c.lineWidth = 3;
          if (!sd.ball && !sd.fall) {
            c.beginPath();
            c.moveTo(cx, 0);
            c.lineTo(swing, 90);
            c.stroke();
            c.fillStyle = '#fff';
            c.beginPath();
            c.arc(swing, 90 + R, R, 0, 7);
            c.fill();
          }
          if (sd.ball) {
            c.fillStyle = '#fff';
            c.beginPath();
            c.arc(sd.ball.x, 90 + R + sd.ball.y - cam * 0, R, 0, 7);
            c.fill();
          }
          figAt(c, s, s === 'p1' ? 110 : W - 110, 860, 230, sd.fall ? 'cry' : n >= 5 ? 'cheer' : n ? 'happy' : '');
          text(
            c,
            `${Math.floor(sd.best)} tall`,
            s === 'p1' ? 120 : W - 120,
            60,
            34,
            '#fff',
            s === 'p1' ? 'left' : 'right',
            '#111',
          );
        }
        c.fillStyle = '#111';
        c.fillRect(W / 2 - 3, 0, 6, H);
        pops(c, G.pops, dt);
      },
    },
    sled: window.SledRace
      ? SledRace({
          W,
          H,
          text,
          headAt,
          sfx: (k, s) => !window.sledWarmingUp && L.sfx(k, s ? { seat: s } : undefined),
          colOf: s => (COL[s] === '#FF5FA8' ? '#FF2D87' : COL[s]),
        })
      : null,
  };
  if (!GAMES.sled) delete GAMES.sled;
  if (window.ChimneyDrop) GAMES.chimney = ChimneyDrop({ ph: PH, W, H, COL, text, headAt, sfx: k => L.sfx(k) });
  if (window.OrnamentToss)
    GAMES.ornament = OrnamentToss({ ph: PH, W, H, COL, text, figAt, headAt, sfx: k => L.sfx(k) });
  /* warm-up: draw a few silent Sled Race frames off-screen so the first race doesn't stutter */
  if (/\/tv/.test(location.pathname) && GAMES.sled) {
    /* the whole Sled world was built behind the menu, up to 2 s frozen, also on evenings without a Sled Race */
  }
  if (window.SnowmanStack)
    GAMES.snowman = SnowmanStack({
      ph: PH,
      W,
      H,
      COL,
      text,
      figAt,
      headAt,
      pops,
      snow,
      flakes,
      sfx: k => L.sfx(k),
      say: (text, mood) => L.g('say', { text, mood }),
    });

  /* running a game on the TV */
  function run(el, S, key) {
    if (!el.querySelector('.xcv')) {
      el.innerHTML = `<canvas class="xcv"></canvas><div class="xhud"></div>`;
      el.drawnHtml = null;
    }
    const cv = el.querySelector('canvas');
    if (!sim || sim.gid !== S.pub.gid) {
      const def = GAMES[key];
      sim = { gid: S.pub.gid, key, def, G: def.init(S), last: performance.now(), sent: '' };
      sim.G.report = true;
      const kept = placeOf(key).back(sim.gid, sim.G);
      if (kept && def.again) def.again(sim.G, kept.clock);
      attempt(() => {
        // a reloaded TV keeps the points so far
        const ps = S.pub.scores || {},
          st0 = S.pub.stats || {},
          G0 = sim.G;
        if (!kept && S.pub.phase === 'play' && Object.values(ps).some(v => +v > 0)) {
          if (G0.sc) for (const k of Object.keys(G0.sc)) if (ps[k] != null) G0.sc[k] = +ps[k] || 0;
          if (st0.turn && G0.left && typeof st0.left === 'object' && st0.left) {
            G0.turn = st0.turn;
            for (const k of Object.keys(G0.left)) if (st0.left[k] != null) G0.left[k] = +st0.left[k];
          }
        }
      });
      const loop = now => {
        if (!sim || sim.gid !== S.pub.gid || !cv.isConnected) return;
        const st = L.state,
          p = st && st.pub;
        if (!p || p.gid !== sim.gid) return;
        const dt = Math.min(0.05, (now - sim.last) / 1000);
        sim.last = now;
        // adaptive resolution: after 2 s, if frames average over 24 ms, draw at 75% then 50% (remembered per game on this TV)
        if (sim.q == null) {
          sim.t0 = now;
          sim.ft = 16;
          sim.q = Math.min(1, (+(Saved.get('lavi-tvq-' + key) || 1) || 1) + 0.25);
        } else {
          sim.ft = sim.ft * 0.94 + Math.min(60, now - sim.pf) * 0.06;
          if (now - sim.t0 > 2000 && sim.ft > 24 && sim.q > 0.5 && now - (sim.qa || 0) > 1500) {
            sim.q = Math.max(0.5, sim.q - 0.25);
            sim.qa = now;
            sim.ft = 16;
            Saved.set('lavi-tvq-' + key, sim.q);
          }
        }
        sim.pf = now;
        const r = cv.getBoundingClientRect(),
          d =
            Math.min(2, devicePixelRatio || 1) *
            ((window.sledQuality = key === 'sled' ? sim.q : 0), window.sledQuality ? 1 : sim.q);
        if (cv.width !== Math.round(r.width * d)) {
          cv.width = Math.round(r.width * d);
          cv.height = Math.round(r.height * d);
        }
        const c = cv.getContext('2d'),
          k = Math.min(cv.width / W, cv.height / H);
        c.setTransform(k, 0, 0, k, (cv.width - W * k) / 2, (cv.height - H * k) / 2);
        c.clearRect(-1000, -1000, W + 2000, H + 2000);
        if (p.phase === 'play' && !p.over) {
          def.step(sim.G, dt, st);
          if (p.dl && L.now() > p.dl && !sim.G.done) sim.G.done = 0.01;
          if (sim.G.done) {
            sim.G.done -= dt;
            if (sim.G.done <= 0 && !sim.ended) {
              sim.ended = true;
              placeOf(key).done();
              L.g('score', { scores: sim.G.sc });
              L.g('end');
            }
          }
        }
        def.draw(c, sim.G, now / 1000, dt, st);
        if (p.phase === 'play' && !p.over && !sim.ended) placeOf(key).keep(sim.gid, sim.G);
        if (p.phase === 'ready' && !def.ownReady) {
          c.fillStyle = 'rgba(0,0,0,.45)';
          c.fillRect(-W, -H, W * 3, H * 3);
          // edge to edge
          const n = p.dl ? Math.max(1, Math.ceil((p.dl - L.now()) / 1000)) : 9;
          text(c, n > 3 ? 'Get ready!' : n, W / 2, H / 2, n > 3 ? 110 : 220, '#fff', 'center', '#111');
        }
        {
          const cw = cv.width,
            ch = cv.height,
            ox = Math.ceil((cw - W * k) / 2),
            oy = Math.ceil((ch - H * k) / 2); // edge fill
          c.setTransform(1, 0, 0, 1, 0, 0);
          const splitBody = key === 'sled' && window.Sled3D && Sled3D.on && Sled3D.ok && !Sled3D.dead && true;
          // the 3D sled already paints the whole screen
          if (
            !splitBody &&
            key !== 'snowman' &&
            key !== 'chimney' /* paints its own sides */ &&
            ox > 0 &&
            ox * 2 < cw
          ) {
            c.drawImage(cv, ox + 1, 0, 2, ch, 0, 0, ox + 1, ch);
            c.drawImage(cv, cw - ox - 3, 0, 2, ch, cw - ox - 1, 0, ox + 1, ch);
          }
          if (!splitBody && oy > ch * 0.04 && oy * 2 < ch) {
            // one calm colour, the middle one of 24 spots along the edge
            const kk = sim.gid + cw + 'x' + ch;
            let q = run.drawQueue;
            if (!q || q.kk !== kk) q = run.drawQueue = { kk, n: 0, col: [] };
            if (q.n++ % 20 === 0) {
              const t = document.createElement('canvas');
              t.width = 24;
              t.height = 1;
              const tc = t.getContext('2d', { willReadFrequently: true });
              tc.imageSmoothingEnabled = false;
              const nc = [oy + 3, ch - oy - 5].map(sy => {
                  for (let i = 0; i < 24; i++)
                    tc.drawImage(cv, Math.round(((i + 0.5) * cw) / 24), sy, 1, 1, i, 0, 1, 1);
                  const d = tc.getImageData(0, 0, 24, 1).data,
                    L9 = [];
                  for (let i = 0; i < 24; i++) L9.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
                  L9.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
                  return L9[12];
                }),
                near = o => o && nc.every((v, i) => v.every((x, k) => Math.abs(x - o[i][k]) < 14));
              if (!q.col.length || near(q.last)) q.col = nc.map(v => 'rgb(' + v + ')');
              q.last = nc;
            }
            if (key === 'ornament') q.col = ['#6B4524', '#3E2413'];
            c.fillStyle = q.col[0];
            c.fillRect(0, 0, cw, oy + 1);
            c.fillStyle = q.col[1];
            c.fillRect(0, ch - oy - 1, cw, oy + 1);
          } else if (!splitBody && oy > 0 && oy * 2 < ch) {
            c.drawImage(cv, 0, oy + 1, cw, 2, 0, 0, cw, oy + 1);
            c.drawImage(cv, 0, ch - oy - 3, cw, 2, 0, ch - oy - 1, cw, oy + 1);
          }
          c.setTransform(k, 0, 0, k, (cw - W * k) / 2, (ch - H * k) / 2);
        }
        const sc = JSON.stringify([sim.G.sc, sim.G.turn, sim.G.left, sim.G.stats]),
          now2 = performance.now();
        if ((sim.G.report || (sim.G.stats && sc !== sim.sent && now2 - (sim.sentT || 0) > 120)) && sc !== sim.sent) {
          sim.G.report = false;
          sim.sent = sc;
          sim.sentT = now2;
          L.g('score', {
            scores: sim.G.sc,
            stats: sim.G.stats || { turn: sim.G.turn || null, left: sim.G.left || null },
          });
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    paint(
      el.querySelector('.xhud'),
      S.pub.dl && S.pub.phase === 'play' ? `<span class="timer" data-dl="${S.pub.dl}" data-tick="1"></span>` : '',
    );
  }
  const intro = {
    ornament: 'Swipe up on your phone to toss. Take turns. Higher hooks score more.',
    chimney: 'Tap your phone to drop a present into the chimneys.',
    snowman: 'Tap to drop. Stack it high, but if it hangs over too far, TIMBER.',
    sled: 'Hold left or right to steer. Hold a turn to drift, let go to boost. Drive through the ? presents and tap your item to use it. 3 laps!',
  };

  let mOff = null,
    mKey = null,
    steerT = 0,
    lastSteer = 0;
  function motionFor(key, on) {
    if (!L.motion.ok || !on) {
      if (mOff) {
        mOff();
        mOff = null;
        mKey = null;
      }
      return;
    }
    if (mKey === key) return;
    if (mOff) mOff();
    mKey = key;
    if (key === 'sled') {
      let zero = null,
        sm = 0;
      L.motion.newGrip();
      mOff = L.motion.sub(() => {
        const raw = (L.motion.steer() * 5) / 3.8;
        // how it is held at GO is "straight", but never more than a little tilted, or the sled would pull to one side all race
        if (zero === null) zero = Math.max(-0.45, Math.min(0.45, raw));
        let flip = Saved.get('lavi-tilt-flip2') === '1' ? -1 : 1;
        sm += ((raw - zero) * flip - sm) * 0.35;
        const a = Math.abs(sm),
          v0 = a < 0.08 ? 0 : Math.sign(sm) * Math.min(1, (a - 0.08) / 0.92),
          v = Math.round(v0 * 20) / 20,
          now = performance.now();
        const w = document.getElementById('xwheel');
        if (w) w.style.transform = `rotate(${v * 70}deg)`;
        if (Math.abs(v - lastSteer) >= 0.06 || (v !== lastSteer && now - steerT > 120) || now - steerT > 600) {
          lastSteer = v;
          steerT = now;
          L.g('steer', { v });
        }
      });
    } else if (key === 'ornament')
      mOff = L.motion.swing((pw, side, dir) => {
        if (dir === 'up') {
          L.g('toss', { x: side * 0.5, y: -(0.35 + pw * 0.65) });
          L.buzz(20);
        }
      });
    else
      mOff = L.motion.swing((pw, side, dir) => {
        L.g('drop');
        L.buzz(15);
      });
  }
  /* Snowman Stack: your own snowman grows on your phone, and every drop says how it went */
  const DROPS = {
    perfect: ['PERFECT!', 'good'],
    on: ['Nice!', 'good'],
    miss: ['Missed', 'bad'],
    fall: ['TIMBER!', 'bad'],
  };
  function snowPad(el, p, me, small, before) {
    const st = p.stats || {},
      tall = (st.n && st.n[me]) || 0,
      best = (st.b && st.b[me]) || 0,
      streak = (st.st && st.st[me]) || 0,
      art = (st.art && st.art[me]) || 0,
      top = (st.top && st.top[me]) || [],
      drop = st.drop && st.drop[me];
    if (drop && landed.gid + landed.n !== p.gid + drop.n) {
      landed = { gid: p.gid, n: drop.n, at: Date.now() };
      L.buzz({ perfect: [30, 40, 60], on: 30, miss: 90, fall: [120, 60, 160] }[drop.how]);
    }
    const said = drop && Date.now() - landed.at < 1300 && DROPS[drop.how],
      balls = top
        .map((dx, i) => {
          const head = i === top.length - 1,
            wear = head
              ? `${top.length > 1 ? '<img class="arms" src="games/snowart/arms.webp" alt="">' : ''}<img class="scarf" src="games/snowart/scarf${art}.webp" alt=""><img class="hat" src="games/snowart/hat${art}.webp" alt="">`
              : '';
          return `<i class="ball${head ? ' head' : ''}" style="--i:${i};--dx:${dx / 100}"><img src="games/snowart/${head ? 'head' : 'ball'}.webp" alt="">${wear}</i>`;
        })
        .join('');
    return paint(
      el,
      `${before}<div class="xpad go xsnow${small ? ' small' : ''}" data-xpad="drop" style="--pc:${COL[me]}">
        <div class="snow-count"><b>${tall}</b> tall${best > tall ? `<small>best ${best}</small>` : ''}</div>
        <div class="snow-zone" aria-label="${Math.min(3, streak)} of 3 perfect drops in a row">${streak >= 3 ? '<b>In the zone!</b>' : [0, 1, 2].map(i => `<i class="${i < streak ? 'on' : ''}"></i>`).join('')}</div>
        ${said ? `<em class="snow-said ${said[1]}">${said[0]}${drop.points ? `<small>+${drop.points}</small>` : ''}</em>` : ''}
        <div class="snow-man">${balls || '<span>Drop your first snowball</span>'}</div>
        <div class="snow-btn">Tap to drop</div>
      </div>`,
    );
  }
  /* Chimney Drop: your sleigh over a snowy roof; a tap drops the present down to the chimney */
  function chimneyPad(el, me, before, now) {
    const { streak, got, missed, away, art } = now,
      small = PH || L.onePhone; // the street is on the same screen already
    return paint(
      el,
      `${before}<div class="xpad go xsnow xchim${away ? ' away' : ''}${small ? ' small' : ''}" data-xpad="drop" style="--pc:${COL[me]}">
        <div class="snow-count"><b>${now.in}</b> ${now.in === 1 ? 'gift in' : 'gifts in'}</div>
        <div class="snow-zone" aria-label="${Math.min(3, streak)} of 3 chimneys in a row">${streak >= 3 ? `<b>On a roll x${streak}</b>` : [0, 1, 2].map(i => `<i class="${i < streak ? 'on' : ''}"></i>`).join('')}</div>
        ${got ? `<em class="snow-said good">${got.w}<small>+${got.v}</small></em>` : missed ? '<em class="snow-said bad">In the snow!</em>' : ''}
        <div class="chim-roof"><img src="games/chimart/cabin1.webp" alt=""></div>
        <div class="chim-ride"><i class="xgift" style="background-image:url(games/chimart/present${art}.webp)"></i><div class="chim-sleigh"><img src="games/chimart/sleigh${art}.webp" alt=""><span>${L.head(me)}</span></div></div>
        <div class="snow-btn">${away ? 'Back in a second' : 'Tap to drop'}</div>
      </div>`,
    );
  }
  /* Ornament Toss: the same cabin and tree as the big screen, with your ornament on the rug to swipe up */
  function ornamentPad(S, me, turn, mine) {
    const st = S.pub.stats || {},
      left = (st.left && st.left[me]) || 0,
      art = colour => {
        const image = OrnamentToss.picture(0, colour);
        return image ? `<img src="${(image.src ||= image.toDataURL())}" alt="">` : '';
      },
      small = PH || L.onePhone, // the tree is on the same screen already
      hooks = small
        ? ''
        : OrnamentToss.hooks()
            .map((h, i) => {
              const by = st.hooks && st.hooks[i],
                double = i === st.bonus && turn;
              return `<i class="orn-hook v${h.v}${by ? ' taken' : ''}${double ? ' double' : ''}" style="--x:${h.x.toFixed(0)};--y:${h.y}">${by ? art(COL[by]) : double ? h.v * 2 : h.v}</i>`;
            })
            .join('') + `<i class="orn-star" style="--x:0;--y:98">${st.star ? L.head(st.star) : 100}</i>`,
      last =
        st.last && S.names[st.last.s] ? `${st.last.s === me ? 'You' : esc(S.names[st.last.s])}: ${st.last.text}` : '',
      title = mine
        ? 'Swipe up to toss'
        : turn
          ? `${esc(S.names[turn])} is tossing`
          : S.pub.phase === 'play'
            ? 'All ornaments are up'
            : 'Get ready';
    return `<div class="orn-pad${mine ? ' go' : ''}${small ? ' small' : ''}" data-xpad="toss" style="--pc:${COL[me]}"><div class="orn-scene">
      ${hooks}
      ${last && !small ? `<em class="orn-last">${last}</em>` : ''}
      ${mine ? `<i class="orn-aim"></i><i class="orn-mine">${art(COL[me])}</i>` : turn ? `<i class="orn-who">${L.head(turn)}</i>` : ''}
      <div class="orn-say"><b>${title}</b><span>${small && last ? `${last} · ` : ''}${small && last ? `${left} left` : left ? `You have ${left} left` : 'You have none left'}</span></div>
    </div></div>`;
  }
  /* Sled Race: your place, your lap, the present you carry, and two big buttons where the thumbs are */
  function sledPad({ hd, pl, lap, fin, dr, it, I, me, gift }) {
    const place = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'][pl] || '',
      laps = [1, 2, 3].map(n => `<i class="${n < lap || fin ? 'done' : n === lap ? 'now' : ''}"></i>`).join(''),
      small = L.onePhone ? ' small' : '';
    if (fin)
      return `<div class="xsled sledpad over${small}"><div class="sled-end">${L.fig(me, pl === 1 ? 'cheer' : 'happy')}<b>${place}</b><span>${pl === 1 ? 'You won the race!' : 'You are over the line!'}</span></div></div>`;
    const arrow = (way, point) =>
      `<button class="sled-key ${way < 0 ? 'left' : 'right'}${hd.includes(way) ? ' on' : ''}" data-xhold="${way}" aria-label="Steer ${way < 0 ? 'left' : 'right'}"><svg viewBox="0 0 24 24"><path d="${point}" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg></button>`;
    return `<div class="xsled sledpad dr${dr}${small}">
      <div class="sled-top"><b class="p${pl || 0}">${place || 'Go!'}</b><div><span>${lap >= 3 ? 'Final lap!' : `Lap ${lap} of 3`}</span><div class="sled-laps">${laps}</div></div></div>
      <button class="sled-item${I ? ' on' : ''}${it === '?' ? ' roll' : ''}" data-xitem="1"><i>${I ? I[0] : gift}</i><span><b>${I ? I[1] : it === '?' ? 'Opening...' : 'No item yet'}</b><small>${I ? `Tap: ${I[2]}` : it === '?' ? 'What will it be?' : 'Drive through a present'}</small></span></button>
      <div class="sled-drift"><span>${dr ? 'Let go to boost!' : 'Hold a turn to drift'}</span><div>${[1, 2, 3].map(n => `<i class="${dr >= n ? 'on' : ''}"></i>`).join('')}</div></div>
      ${arrow(-1, 'M16 5L7 12l9 7z')}${arrow(1, 'M8 5l9 7-9 7z')}
    </div>`;
  }
  function phone(key) {
    return function (el, S) {
      const p = S.pub,
        me = L.seat;
      if (p.over)
        return paint(
          el,
          `<div class="waitbox"><b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      const PP = p.P || ['p1', 'p2'],
        sc =
          PH || (L.onePhone && key === 'ornament')
            ? ''
            : PP.length > 2
              ? (() => {
                  const rk = [...PP].sort((x, y) => (p.scores[y] || 0) - (p.scores[x] || 0)),
                    M9 = p.scores[me] || 0,
                    i = PP.filter(x => (p.scores[x] || 0) > M9).length,
                    ld = rk.find(x => x !== me);
                  return `<div class="tm">You ${p.scores[me] || 0} · ${['1st', '2nd', '3rd', '4th', '5th', '6th'][i] || ''} · ${i ? 'leader ' : (p.scores[ld] || 0) === M9 ? 'tied with ' : 'next '}${esc(S.names[ld])} ${p.scores[ld] || 0}</div>`;
                })()
              : `<div class="tm">You ${p.scores[me] || 0} · ${esc(S.names[L.other(me)])} ${p.scores[L.other(me)] || 0}</div>`;
      if (p.phase === 'ready')
        return paint(
          el,
          `<div class="waitbox">${L.laviSVG('happy', 'xmas')}<b>Look at the TV!</b><span>${esc(intro[key])}</span>${key === 'sled' && L.motion.avail ? (L.motion.ok ? '<p class="note">Tilt is on. Hold your phone steady like a wheel at GO.</p>' : '<button class="btn ghost" data-a="motion-on">Steer by tilting the phone</button>') : ''}</div>`,
        );
      if (key === 'ornament') {
        const turn = p.stats && p.stats.turn,
          mine = turn === me;
        motionFor(key, p.phase === 'play');
        const ask =
          L.motion.avail && !L.motion.ok && mine
            ? '<button class="btn ghost" data-a="motion-on">Toss by swinging your phone</button>'
            : '';
        return paint(el, `${sc}${ask}${ornamentPad(S, me, turn, mine)}`);
      }
      const mot =
        L.motion.avail && !L.motion.ok
          ? `<button class="btn ghost" data-a="motion-on">${key === 'sled' ? 'Turn on motion: tilt to steer' : key === 'ornament' ? 'Turn on motion: swing your phone to toss' : 'Turn on motion: flick down to drop'}</button>`
          : L.motion.ok
            ? `<p class="note">Motion is on${key === 'sled' ? ': tilt to steer' : key === 'ornament' ? ': swing up to toss' : ': flick down to drop'}</p>`
            : '';
      motionFor(key, p.phase === 'play');
      const XI = {
        // icons
        snowball:
          '<svg viewBox="0 0 60 60"><circle cx="30" cy="31" r="22" fill="#fff" stroke="#9DB2E2" stroke-width="3"/><circle cx="38" cy="39" r="9" fill="#DDE6FA"/><circle cx="23" cy="23" r="5" fill="#fff"/></svg>',
        coal: '<svg viewBox="0 0 60 60"><path d="M10 38 L18 18 L36 12 L50 24 L48 44 L28 50 Z" fill="#2B2B36"/><path d="M18 18 L36 12 L32 26 Z" fill="#4A4A5A"/><circle cx="38" cy="34" r="3" fill="#FF7A3D"/></svg>',
        rocket:
          '<svg viewBox="0 0 60 60"><path d="M30 6 C42 16 42 34 38 44 H22 C18 34 18 16 30 6Z" fill="#fff" stroke="#E23B4A" stroke-width="3"/><path d="M24 18 L36 14 M22 28 L38 22 M22 38 L38 32" stroke="#E23B4A" stroke-width="4"/><path d="M22 44 L14 52 L22 48 M38 44 L46 52 L38 48" fill="#E23B4A"/><path d="M26 46 Q30 58 34 46Z" fill="#FFB23D"/></svg>',
        cocoa:
          '<svg viewBox="0 0 60 60"><path d="M14 22 H42 L39 50 H17Z" fill="#C0392B"/><path d="M42 27 Q52 28 50 37 Q48 44 40 43" fill="none" stroke="#C0392B" stroke-width="4"/><ellipse cx="28" cy="22" rx="14" ry="4" fill="#6B3B22"/><circle cx="24" cy="18" r="5" fill="#fff"/><circle cx="32" cy="17" r="5" fill="#fff"/><path d="M22 10 Q26 6 24 2 M32 10 Q36 6 34 2" stroke="#C9D3EA" stroke-width="2" fill="none"/></svg>',
        gift: '<svg viewBox="0 0 60 60"><rect x="10" y="24" width="40" height="28" rx="3" fill="#E23B4A"/><rect x="7" y="17" width="46" height="10" rx="3" fill="#FF5A68"/><rect x="26" y="17" width="8" height="35" fill="#FFD24A"/><path d="M30 17 Q18 4 16 14 Q16 18 30 17 Q42 4 44 14 Q44 18 30 17" fill="#FFD24A"/></svg>',
      };
      if (key === 'sled') {
        const st = p.stats || {},
          it = st.item && st.item[me],
          pl = st.place && st.place[me],
          lap = (st.lap && st.lap[me]) || 1,
          fin = st.fin && st.fin[me],
          I = {
            snowball: [XI.snowball, 'Snowball', 'throws ahead'],
            coal: [XI.coal, 'Lump of coal', 'drops behind you'],
            rocket: [XI.rocket, 'Candy Rocket', 'big boost'],
            cocoa: [XI.cocoa, 'Hot Cocoa', 'super speed'],
          }[it] /* items */,
          hd = [...xHolds.values()],
          hits = (st.hit && st.hit[me]) || 0,
          dr = (st.dr && st.dr[me]) || 0;
        if (xLastGid !== p.gid) {
          xLastGid = p.gid;
          xLastHit = 0;
        }
        if (hits > xLastHit) {
          L.buzz(220);
        }
        xLastHit = hits;
        return paint(
          el,
          `${L.motion.ok ? `<div class="xtilt"><span class="xwheel" id="xwheel"><i></i></span><b>Tilt like a steering wheel</b><button class="btn ghost" data-a="tilt-flip">Backwards? Flip</button></div>` : mot}${sledPad({ hd, pl, lap, fin, dr, it, I, me, gift: XI.gift })}`,
        );
      }
      if (key === 'snowman') return snowPad(el, p, me, PH || L.onePhone, sc + mot);
      if (key === 'chimney') {
        const st = p.stats || {},
          n = (st.d && st.d[me]) || 0,
          k = (st.st && st.st[me]) || 0,
          got = st.got && st.got[me],
          away = st.sky && st.sky[me] === false,
          art = (st.art && st.art[me]) || 0;
        if (got && landed.gid + landed.n !== p.gid + got.n) {
          landed = { gid: p.gid, n: got.n, at: Date.now() };
          L.buzz(got.v >= 20 ? [30, 40, 60] : 35);
        }
        const fresh = got && Date.now() - landed.at < 1300,
          snowed = (st.no && st.no[me]) || 0;
        if (missedGift.gid !== p.gid) missedGift = { gid: p.gid, n: snowed, at: 0 };
        else if (snowed > missedGift.n) missedGift = { gid: p.gid, n: snowed, at: Date.now() };
        const missed = !fresh && Date.now() - missedGift.at < 1100;
        return chimneyPad(el, me, sc + mot, { in: n, streak: k, got: fresh && got, missed, away, art });
      }
      paint(
        el,
        `${sc}${mot}<div class="xpad go" data-xpad="drop"><b>${key === 'chimney' ? 'Tap to drop' : 'Tap to drop' /* pad */}</b></div>`,
      );
    };
  }
  for (const k of Object.keys(GAMES))
    L.game(k, {
      title: { ornament: 'Ornament Toss', chimney: 'Chimney Drop', snowman: 'Snowman Stack', sled: 'Sled Race' }[k],
      noLeadBan: k !== 'sled',
      noBubble: true,
      // Lavi's line covered the scores
      tv: (el, S) => run(el, S, k),
      tvMsg: m => {
        if (m.t === 'xin' && sim && sim.key === k) GAMES[k].input(sim.G, m);
      },
      ph: phone(k),
    });

  /* phone gestures */
  let sw = null;
  const xHolds = new Map();
  let xLastHit = 0,
    xLastGid = '';
  const xSteer = () => {
    const v = [...xHolds.values()].pop() || 0;
    L.g('steer', { v });
    document
      .querySelectorAll('[data-xhold]')
      .forEach(b => b.classList.toggle('on', [...xHolds.values()].includes(+b.dataset.xhold)));
  };
  document.addEventListener(
    'pointerdown',
    e => {
      const pad = e.target.closest('[data-xpad]');
      if (pad) {
        e.preventDefault();
        if (pad.dataset.xpad === 'drop') {
          L.g('drop');
          L.buzz(15);
          pad
            .querySelector('.chim-ride .xgift')
            ?.animate(
              [
                { transform: 'none' },
                { transform: 'translateY(var(--fall)) rotate(20deg) scale(0.8)', opacity: 1, offset: 0.9 },
                { transform: 'translateY(var(--fall)) scale(0.5)', opacity: 0 },
              ],
              { duration: 480, easing: 'cubic-bezier(0.5, 0, 0.9, 0.7)' },
            );
          pad.classList.add('hit');
          setTimeout(() => pad.classList.remove('hit'), 120);
        } else sw = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
        return;
      }
      const h = e.target.closest('[data-xhold]');
      if (h) {
        e.preventDefault();
        xHolds.set(e.pointerId, +h.dataset.xhold);
        xSteer();
        L.buzz(8);
      }
      const xi = e.target.closest('[data-xitem]');
      if (xi) {
        e.preventDefault();
        L.g('item');
        L.buzz(25);
        xi.classList.add('hit');
        setTimeout(() => xi.classList.remove('hit'), 150);
      }
    },
    { passive: false },
  );
  let swT = 0;
  document.addEventListener('pointermove', e => {
    if (!sw || e.pointerId !== sw.id) return;
    const n = performance.now();
    if (n - swT < 70) return;
    swT = n;
    const dx = (e.clientX - sw.x) / innerHeight,
      dy = (e.clientY - sw.y) / innerHeight;
    L.g('aim', { x: dx * 2, y: dy * 2 });
    const pad = document.querySelector('.orn-pad.go');
    if (pad) {
      const pw = dy < -0.05 ? Math.max(0.15, Math.min(1, Math.hypot(dx * 2, dy * 2))) : 0;
      pad.style.setProperty('--pw', pw);
      pad.style.setProperty('--turn', `${Math.max(-50, Math.min(50, (Math.atan2(dx, -dy) * 180) / Math.PI))}deg`);
      pad.classList.toggle('aim', pw > 0);
      const sp = pad.querySelector('.orn-say span');
      if (sp && pw)
        sp.textContent =
          pw > 0.85 ? 'Full power: top of the tree' : pw > 0.5 ? 'Medium: middle hooks' : 'Soft: low hooks';
    }
  });
  document.addEventListener('pointerup', e => {
    if (sw && e.pointerId === sw.id) {
      const dx = (e.clientX - sw.x) / innerHeight,
        dy = (e.clientY - sw.y) / innerHeight;
      if (dy < -0.05) {
        L.g('toss', { x: dx * 2, y: dy * 2 });
        L.buzz(20);
        document.querySelector('.orn-pad.go')?.classList.add('thrown');
      }
      sw = null;
    }
    if (xHolds.has(e.pointerId)) {
      xHolds.delete(e.pointerId);
      xSteer();
    }
  });
  document.addEventListener('pointercancel', e => {
    if (sw && e.pointerId === sw.id) sw = null;
    if (xHolds.has(e.pointerId)) {
      xHolds.delete(e.pointerId);
      xSteer();
    }
  });
})();

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a=motion-on]');
  if (!b || !L.state || !['ornament', 'chimney', 'snowman', 'sled'].includes(L.state.key)) return;
  L.motion.ask().then(ok => {
    L.toast?.(
      ok
        ? 'Motion is on'
        : 'Motion did not turn on. ' +
            (L.state.key === 'ornament' ? 'Swipe' : L.state.key === 'sled' ? 'Use the arrows' : 'Tap') +
            ' on the screen instead.',
    );
    const gm = document.getElementById('gm');
    gm.drawnHtml = null;
    GameViews[L.state.key].ph(gm, L.state);
  });
});

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a=tilt-flip]');
  if (!b) return;
  const f = Saved.get('lavi-tilt-flip2') === '1';
  Saved.set('lavi-tilt-flip2', f ? '0' : '1');
  L.toast?.(f ? 'Tilt set back to normal' : 'Tilt flipped');
});
