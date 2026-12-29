/*
 * Paintball Rush: live paintball. The other team pops up from behind bunkers. Tap them before they
 * fire. Hold your cover to duck and reload.
 */
(() => {
  const IM = {};
  for (const k in PR_SRC) {
    const i = new Image();
    i.src = PR_SRC[k];
    IM[k] = i;
  }
  const TC = {};
  const tinted = (k, col) => {
    const id = k + col;
    if (TC[id]) return TC[id];
    const b = IM[k],
      m = IM[k + 'T'];
    if (!b.complete || !b.naturalWidth || !m.complete || !m.naturalWidth) return null;
    const cv = document.createElement('canvas');
    cv.width = b.naturalWidth;
    cv.height = b.naturalHeight;
    const x = cv.getContext('2d');
    x.drawImage(m, 0, 0);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = col;
    x.fillRect(0, 0, cv.width, cv.height);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(m, 0, 0);
    const o = document.createElement('canvas');
    o.width = cv.width;
    o.height = cv.height;
    const y = o.getContext('2d');
    y.drawImage(b, 0, 0);
    y.drawImage(cv, 0, 0);
    return (TC[id] = o);
  };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    OL = '#2A2035';
  const PRN = [26, 31, 11, 7, 20, 8];
  // the other team = our own characters
  const PRCH = [],
    PRI = {};
  // moving frames for the other team
  const PRH = () => {
    let h = 7;
    attempt(() => {
      for (const ch of JSON.stringify(CH.get(me))) h = (h * 31 + ch.charCodeAt(0)) | 0;
    });
    return h >>> 0;
  };
  const PRM = (() => {
    const F = {},
      q = [],
      YW = { down: 0.3, side: 1.35, up: Math.PI - 0.3 },
      SH = [0, 0.85, 1.55];
    let G = null,
      busy = false,
      fail = false;
    const snap = (ch, anim, t, yaw) =>
      G.snapshotSoon(ch, { w: 210, h: 280, anim, t, yaw, y0: -0.03, y1: 1.1, el: 0.42 });
    async function make(i) {
      const ch =
        i === 'me'
          ? CH.get(me)
          : PRCH[i] ||
            (typeof CH !== 'undefined' && CH.npc
              ? (PRCH[i] = CH.npc(301 + PRN[i % 6] * 7, { hat: 0, gl: 0, hacc: 0 }))
              : null);
      if (!ch) return;
      try {
        await G.preload(ch);
      } catch (e) {
        report(e);
      }
      const o = { walk: {}, shoot: [], down: [] },
        tick = () => new Promise(r => setTimeout(r, 16));
      for (const d of ['down', 'side', 'up']) {
        o.walk[d] = [];
        for (let j = 0; j < 4; j++) {
          o.walk[d].push(await snap(ch, 'walk', j / 4, YW[d]));
          await tick();
        }
      }
      for (const y of SH) {
        o.shoot.push(await snap(ch, 'jab_R', 0.2, y));
        await tick();
      }
      for (const tt of [0.25, 0.55, 0.95]) {
        o.down.push(await snap(ch, 'down', tt, 0.3));
        await tick();
      }
      const all = [...o.walk.down, ...o.walk.side, ...o.walk.up, ...o.shoot, ...o.down];
      let x0 = 1e9,
        y0 = 1e9,
        x1 = -1,
        y1 = -1;
      for (const cv of all) {
        cv._b = 0;
        const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
        for (let y = 0; y < cv.height; y += 2)
          for (let x = 0; x < cv.width; x += 2)
            if (d[(y * cv.width + x) * 4 + 3] > 10) {
              if (y > cv._b) cv._b = y;
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
      }
      if (x1 < 0) return;
      const cx = (x0 + x1) / 2,
        hw = Math.max(cx - x0, x1 - cx) + 2;
      o.cr = {
        x: Math.max(0, cx - hw),
        y: Math.max(0, y0 - 2),
        w: hw * 2,
        h: Math.min(280, y1 + 2) - Math.max(0, y0 - 2),
      };
      F[i] = o;
    }
    const KU = i =>
        new URL(
          'dnpic/' + (typeof GN_VER !== 'undefined' ? GN_VER : 0) + '/pr' + (i === 'me' ? 'me' + PRH() : i),
          document.baseURI,
        ).href,
      KC = () => (!window.caches ? Promise.reject(0) : caches.open('gn-dnpics')),
      flat = o => [...o.walk.down, ...o.walk.side, ...o.walk.up, ...o.shoot, ...o.down],
      kGet = async i => {
        try {
          const r = await (await KC()).match(KU(i));
          if (!r) return false;
          const j = await r.json();
          if (!j || Date.now() - j.t > 2592e5) return false;
          const im = new Image();
          im.src = j.u;
          await im.decode();
          const n = j.b.length,
            w = im.naturalWidth / n,
            h = im.naturalHeight,
            cv = j.b.map((b, k) => {
              const c = document.createElement('canvas');
              c.width = w;
              c.height = h;
              c.getContext('2d').drawImage(im, k * w, 0, w, h, 0, 0, w, h);
              c._b = b;
              return c;
            });
          if (n !== 18) return false;
          F[i] = {
            walk: { down: cv.slice(0, 4), side: cv.slice(4, 8), up: cv.slice(8, 12) },
            shoot: cv.slice(12, 15),
            down: cv.slice(15),
            cr: j.cr,
          };
          return true;
        } catch (_) {
          return false;
        }
      },
      kPut = async i => {
        try {
          const o = F[i];
          if (!o) return;
          const a = flat(o),
            w = a[0].width,
            h = a[0].height,
            c = document.createElement('canvas');
          if (a.length !== 18) return;
          c.width = w * 18;
          c.height = h;
          const x = c.getContext('2d');
          a.forEach((v, k) => x.drawImage(v, k * w, 0));
          await (
            await KC()
          ).put(
            KU(i),
            new Response(
              JSON.stringify({ t: Date.now(), u: c.toDataURL('image/png'), b: a.map(v => v._b || 0), cr: o.cr }),
              { headers: { 'content-type': 'application/json' } },
            ),
          );
        } catch (e) {
          report(e);
        }
      };
    async function pump() {
      if (busy || fail || !q.length) return;
      busy = true;
      try {
        while (q.length) {
          const i = q.shift();
          if (await kGet(i)) continue;
          if (!G) G = window.Models3d ? await window.Models3d() : null;
          if (!G) {
            fail = true;
            return;
          }
          try {
            await make(i);
            kPut(i);
          } catch (e) {
            console.warn('prmove', i, e && e.message);
          }
        }
      } catch (e) {
        fail = true;
      } finally {
        busy = false;
      }
    }
    const asked = {};
    return {
      get(i) {
        if (fail) return null;
        if (!asked[i]) {
          asked[i] = 1;
          q.push(i);
          setTimeout(pump, 0);
        }
        return F[i] || null;
      },
      pick(e, t) {
        const o = this.get(e.lk === 'me' ? 'me' : e.lk || 0);
        if (!o) return null;
        const now = performance.now();
        if (e.out) {
          return { im: o.down[Math.min(2, Math.floor(e.out * 7))], flip: false, gun: 0, cr: o.cr };
        }
        const mv = Math.abs(e.vx || 0) + Math.abs(e.vy || 0) > 1,
          sh = e.ft && now - e.ft < 380;
        let dx = mv && !sh ? e.vx : e.ax,
          dy = mv && !sh ? e.vy : e.ay;
        const a = Math.atan2(dx, dy),
          aa = Math.abs(a);
        if (sh) {
          const k = aa < 0.5 ? 0 : aa < 1.2 ? 1 : 2;
          if (aa > 2.2) return { im: o.walk.up[0], flip: dx < 0, gun: -1, cr: o.cr };
          return { im: o.shoot[k], flip: dx < 0, gun: 1, cr: o.cr };
        }
        const d = aa < 0.7 ? 'down' : aa > 2.4 ? 'up' : 'side',
          fr = mv ? Math.floor(t / 120 + (+e.lk || 0)) % 4 : 0;
        return { im: o.walk[d][fr], flip: d === 'side' ? dx < 0 : false, gun: d === 'up' ? -1 : 1, cr: o.cr };
      },
      ready: i => !!F[i],
    };
  })();

  const prImg = (i, mood) => {
    if (typeof CH === 'undefined' || !CH.npc || !CH.svgFull) return null;
    const v = (window.C3D && C3D.ver) || 0;
    const ch = PRCH[i] || (PRCH[i] = CH.npc(301 + PRN[i % 6] * 7, { hat: 0, gl: 0, hacc: 0 }));
    const k = i + '|' + mood;
    let o = PRI[k] || (PRI[k] = {});
    const ok = e => e && e.complete && e.naturalWidth;
    if (!o.n || o.v !== v) {
      o.v = v;
      const e = new Image();
      attempt(() => {
        const vb = CH.vb(ch, mood);
        e._h = vb[1];
        e.src =
          'data:image/svg+xml;charset=utf-8,' +
          encodeURIComponent(CH.svgFull(ch, mood).replace('<svg ', '<svg width="200" height="' + e._h + '" '));
      });
      o.n = e;
    }
    if (ok(o.n)) o.c = o.n;
    return ok(o.c) ? o.c : null;
  };
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16),
      m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')';
  };
  const splat = (c, x, y, r, col, seed) => {
    const T = window.tintedSprite && tintedSprite('paint3', col);
    if (T) {
      c.save();
      c.translate(x, y);
      c.rotate(seed * 2.4);
      c.scale(Math.sin(seed * 5) < 0 ? -1 : 1, 0.82 + 0.3 * Math.abs(Math.sin(seed * 9)));
      const w = r * (2.3 + 0.7 * Math.abs(Math.cos(seed * 7)));
      c.drawImage(T, -w / 2, ((-w / 2) * T.height) / T.width, w, (w * T.height) / T.width);
      c.restore();
      return;
    }
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r * 0.6, 0, 7);
    c.fill();
    for (let i = 0; i < 7; i++) {
      const a = seed * 3 + i * 0.9,
        d = r * (0.5 + ((i * 37) % 10) / 22);
      c.beginPath();
      c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.14 + ((i * 53) % 10) / 60), 0, 7);
      c.fill();
    }
  };
  /* modelled bunkers by footprint + a turf picture drawn once; the old drawings stay as the fallback */
  const PRB = {
      '16x7': ['pr_a', 17, 0.4],
      '7x13': ['pr_b', 8, 0.6],
      '20x6': ['pr_c', 21, 0.4],
      '9x9': ['pb_pyr', 11.6, 1.2],
      '6x6': ['pb_can', 7, 1],
    },
    PRO = {};
  const prArt = n => {
    const u = (window.GameArt || {})[n];
    if (!u) return null;
    let o = PRO[n];
    if (!o) {
      o = PRO[n] = new Image();
      o.onerror = () => {
        o.bad = 1;
      };
      o.src = u;
    }
    return o.bad || !o.complete || !o.naturalWidth ? null : o;
  };
  const prTurf = H => {
    const h = Math.round((H - 21) * 8);
    if (PRO._t && PRO._t.height === h) return PRO._t;
    const T = (PRO._t = document.createElement('canvas'));
    T.width = 800;
    T.height = h;
    const q = T.getContext('2d'),
      n = 12,
      b = h / n;
    let sd = 7;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const g = q.createLinearGradient(0, i * b, 0, i * b + b);
      g.addColorStop(0, i % 2 ? '#45B257' : '#5CCB69');
      g.addColorStop(1, i % 2 ? '#3CA54E' : '#50BF5F');
      q.fillStyle = g;
      q.fillRect(0, i * b, 800, b + 1);
    }
    q.lineCap = 'round';
    q.lineWidth = 1.6;
    for (let i = 0; i < 2600; i++) {
      const x = rn() * 800,
        y = rn() * h,
        l = 4 + rn() * 7,
        a = (rn() - 0.5) * 5;
      q.strokeStyle = rn() < 0.5 ? 'rgba(20,95,45,.20)' : 'rgba(190,255,170,.20)';
      q.beginPath();
      q.moveTo(x, y);
      q.lineTo(x + a, y - l);
      q.stroke();
    }
    /* soft lighter and darker patches, sun from the upper left */
    for (let i = 0; i < 40; i++) {
      const x = rn() * 800,
        y = rn() * h,
        r = 60 + rn() * 130,
        soft = q.createRadialGradient(x, y, 0, x, y, r),
        tone = i % 2 ? '10,96,48' : '190,255,150';
      soft.addColorStop(0, `rgba(${tone},${0.07 + rn() * 0.07})`);
      soft.addColorStop(1, `rgba(${tone},0)`);
      q.fillStyle = soft;
      q.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const sun = q.createLinearGradient(0, 0, 800, h);
    sun.addColorStop(0, 'rgba(255,255,200,.18)');
    sun.addColorStop(0.5, 'rgba(255,255,200,0)');
    sun.addColorStop(1, 'rgba(0,60,50,.18)');
    q.fillStyle = sun;
    q.fillRect(0, 0, 800, h);
    /* the bunkers never move: their long soft shade is part of the grass */
    for (const b of BUNK(H))
      for (const grow of [2.2, 1.4, 0.7]) {
        q.fillStyle = 'rgba(0,54,30,.13)';
        q.beginPath();
        q.roundRect(
          (b.x - b.w / 2 - grow + 1.4) * 8,
          (b.y - b.h / 2 - 21 - grow + 2.4) * 8,
          (b.w + grow * 2) * 8,
          (b.h + grow * 2) * 8,
          (Math.min(b.w, b.h) * 0.4 + grow) * 8,
        );
        q.fill();
      }
    return T;
  };
  /* top-down arena. bunkers are rounded boxes [x,y,w,h,colour] in a mirrored layout */
  const BUNK = H => {
    const m = (H + 22) / 2,
      B = [
        [50, m, 16, 7, '#FF8DC1'],
        [22, m - 14, 9, 9, '#FFB6D6'],
        [78, m + 14, 9, 9, '#FF8DC1'],
        [78, m - 22, 7, 13, '#FFB6D6'],
        [22, m + 22, 7, 13, '#FF8DC1'],
        [50, m - 34, 20, 6, '#FFB6D6'],
        [50, m + 34, 20, 6, '#FF8DC1'],
        [12, m, 6, 6, '#FFB6D6'],
        [88, m, 6, 6, '#FF8DC1'],
      ];
    return B.map(([x, y, w, h, c]) => ({ x, y, w, h, c }));
  };
  const inB = (B, x, y, r) => B.some(b => Math.abs(x - b.x) < b.w / 2 + r && Math.abs(y - b.y) < b.h / 2 + r);
  const los = (B, x0, y0, x1, y1) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2);
    for (let i = 1; i < n; i++) {
      const k = i / n;
      if (inB(B, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 0.4)) return false;
    }
    return true;
  };
  const moveC = (B, o, dx, dy, r, H) => {
    let nx = cl(o.x + dx, r + 1, 99 - r);
    if (!inB(B, nx, o.y, r)) o.x = nx;
    let ny = cl(o.y + dy, 22 + r, H - 3 - r);
    if (!inB(B, o.x, ny, r)) o.y = ny;
  };
  /* camera: world <-> screen (both in the 100-wide canvas units) */
  const PZ = () => 1.5,
    PTOP = 17;
  const pcam = S => {
    const Z = PZ();
    if (Z === 1) return { Z, x: 0, y: 0, X: v => v, Y: v => v, ix: v => v, iy: v => v };
    const c = S.cam || (S.cam = { x: S.me.x, y: S.me.y - 14 }),
      hw = 50 / Z,
      vh = (S.H - PTOP) / Z,
      ox = cl(c.x, hw, 100 - hw) - hw,
      oy = cl(c.y, 10 + vh / 2, S.H - vh / 2) - vh / 2;
    return {
      Z,
      ox,
      oy,
      X: v => (v - ox) * Z,
      Y: v => PTOP + (v - oy) * Z,
      ix: v => v / Z + ox,
      iy: v => (v - PTOP) / Z + oy,
    };
  };
  const pfollow = (S, dt) => {
    const P = S.me,
      A = S.aj;
    let lx = 0,
      ly = -9;
    if (A) {
      const dx = A.x - A.x0,
        dy = A.y - A.y0,
        d = Math.hypot(dx, dy);
      if (d > 2.5) {
        lx = (dx / d) * 11;
        ly = (dy / d) * 15;
      }
    }
    const c = S.cam || (S.cam = { x: P.x, y: P.y - 9 }),
      k = 1 - Math.pow(0.02, dt);
    c.x += (P.x + lx - c.x) * k;
    c.y += (P.y + ly - c.y) * k;
  };
  const ppop = (S, txt, x, y, col, big) => {
    const m = pcam(S);
    arcPop(S, txt, cl(m.X(x), 12, 88), cl(m.Y(y), 22, S.H - 8), col, big);
  };
  /* paint that stays: every splat is put on the grass once */
  const pfloor = S => {
    const h = Math.round((S.H - 21) * 8);
    let F = S.fl;
    if (!F || F.height !== h) {
      F = S.fl = document.createElement('canvas');
      F.width = 800;
      F.height = h;
      for (const q of S.sp) q.d = 0;
    }
    const g = F.getContext('2d');
    for (const q of S.sp) {
      if (q.d || q.bk) continue;
      q.d = 1;
      g.setTransform(8, 0, 0, 6.6, q.x * 8, (q.y - 21) * 8);
      g.globalAlpha = 0.9;
      splat(g, 0, 0, q.r, q.col, q.seed);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    return F;
  };
  /* the marker: body, barrel, paint hopper */
  const pgun = (c, x, y, ax, ay, col, kick) => {
    const a = Math.atan2(ay * 0.62, ax),
      f = ax < 0 ? -1 : 1;
    c.save();
    c.translate(x - ax * (kick || 0) * 0.9, y - ay * (kick || 0) * 0.6);
    c.rotate(a);
    c.scale(0.86, f * 0.86);
    c.lineJoin = 'round';
    c.strokeStyle = OL;
    c.lineWidth = 0.34;
    c.fillStyle = '#4A4F63';
    c.beginPath();
    c.roundRect(2.1, -0.45, 3, 0.85, 0.3);
    c.fill();
    c.stroke();
    c.fillStyle = OL;
    c.beginPath();
    c.roundRect(4.7, -0.6, 0.7, 1.15, 0.25);
    c.fill();
    c.fillStyle = '#3A3E50';
    c.beginPath();
    c.roundRect(0.1, 0.3, 0.95, 1.7, 0.3);
    c.fill();
    c.stroke();
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(-0.7, -0.7, 3.1, 1.35, 0.45);
    c.fill();
    c.stroke();
    c.fillStyle = '#fff';
    c.beginPath();
    c.ellipse(0.7, -1.45, 1.25, 0.95, 0, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = col;
    c.globalAlpha *= 0.85;
    c.beginPath();
    c.ellipse(0.7, -1.2, 1, 0.62, 0, 0, 7);
    c.fill();
    c.globalAlpha /= 0.85;
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.beginPath();
    c.ellipse(0.3, -1.85, 0.4, 0.22, -0.3, 0, 7);
    c.fill();
    c.restore();
  };
  /* the round starts after a short "Ready, go!", so nobody loses time finding the thumb sticks */
  const READY = 1.8;
  const moment = (S, word, note, opt) => {
    arcSign(S, word, note, opt);
    playEffect('note', { pitch: 1.2, vol: 0.6 });
    hitFeel('light');
  };
  const splatSign = (S, e, pts) => {
    if (e.cap) moment(S, 'Captain down!', `+${pts} and a power-up`, { rank: 2 });
    else if ([4, 7, 10, 15, 20].includes(S.combo))
      moment(S, `${S.combo} in a row!`, S.combo >= 10 ? 'Unstoppable' : S.combo >= 7 ? 'On fire' : 'Nice shooting');
    const rival = S.passed ? null : arcRival();
    if (rival && S.score > rival.score) {
      S.passed = 1;
      moment(S, 'You are ahead!', `${rival.name} got ${rival.score.toLocaleString()}`, { rank: 3, ms: 1800 });
    }
  };
  const PUS = ['triple', 'shield', 'heart'];
  const pupIc = (c, k, x, y, r) => {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    const col = k === 'heart' ? '#FF3B6B' : k === 'shield' ? '#2FA8FF' : '#8E4DFF';
    c.fillStyle = '#fff';
    c.strokeStyle = col;
    c.lineWidth = 0.22;
    c.beginPath();
    c.arc(0, 0, 1, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = col;
    if (k === 'heart') {
      c.beginPath();
      c.moveTo(0, 0.6);
      c.bezierCurveTo(-1, 0, -0.75, -0.75, 0, -0.25);
      c.bezierCurveTo(0.75, -0.75, 1, 0, 0, 0.6);
      c.fill();
    } else if (k === 'shield') {
      c.beginPath();
      c.moveTo(0, -0.62);
      c.lineTo(0.52, -0.4);
      c.quadraticCurveTo(0.52, 0.3, 0, 0.64);
      c.quadraticCurveTo(-0.52, 0.3, -0.52, -0.4);
      c.closePath();
      c.fill();
    } else
      for (const a of [-0.5, 0, 0.5]) {
        c.beginPath();
        c.arc(Math.sin(a) * 0.62, 0.12 - Math.cos(a) * 0.42, 0.23, 0, 7);
        c.fill();
      }
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath();
    c.ellipse(-0.45, -0.6, 0.24, 0.12, -0.6, 0, 7);
    c.fill();
    c.restore();
  };
  // the small field
  function plainField(c, S, W6) {
    if (!W6) {
      {
        const g = c.createLinearGradient(0, 0, 0, 22);
        g.addColorStop(0, '#1F6A43');
        g.addColorStop(1, '#2E8A52');
        c.fillStyle = g;
        c.fillRect(0, 0, 100, 22);
        c.strokeStyle = 'rgba(255,255,255,.09)';
        c.lineWidth = 0.25;
        c.beginPath();
        for (let i = -8; i < 36; i++) {
          c.moveTo(i * 3, 0);
          c.lineTo(i * 3 + 22, 22);
          c.moveTo(i * 3 + 22, 0);
          c.lineTo(i * 3, 22);
        }
        c.stroke();
        c.fillStyle = 'rgba(8,60,34,.25)';
        c.fillRect(0, 20, 100, 2);
      }
    } else {
      const g = c.createLinearGradient(0, 8, 0, 22),
        zb = window.ArcadeScenery && ArcadeScenery.on.paint ? ArcadeScenery.bar(S, 1) : '';
      g.addColorStop(0, zb || '#2E8A52');
      g.addColorStop(1, zb || '#267A47');
      c.fillStyle = g;
      c.fillRect(-9, 0, 118, 21.6);
      c.strokeStyle = 'rgba(255,255,255,.10)';
      c.lineWidth = 0.25;
      c.beginPath();
      for (let i = -8; i < 36; i++) {
        c.moveTo(i * 3, 0);
        c.lineTo(i * 3 + 22, 22);
        c.moveTo(i * 3 + 22, 0);
        c.lineTo(i * 3, 22);
      }
      c.stroke();
      c.fillStyle = 'rgba(8,60,34,.3)';
      c.fillRect(0, 19.6, 100, 2);
    }
  }
  // the big field
  function bigField(c, S, H, W6) {
    if (W6) {
      c.drawImage(pfloor(S), 0, 21, 100, H - 21);
      for (const q of S.sp)
        if (!q.bk && q.t < 0.18) {
          c.save();
          c.translate(q.x, q.y);
          const z = 1.5 - q.t * 2.6;
          c.scale(z, z * 0.82);
          splat(c, 0, 0, q.r, q.col, q.seed);
          c.restore();
        }
      for (const u of S.pu) {
        const y = u.y - 2.6 - Math.abs(Math.sin(u.t * 3.2)) * 1.5,
          a = u.t > 7 ? (Math.sin(u.t * 16) > 0 ? 1 : 0.35) : 1,
          z = Math.min(1, u.t / 0.25);
        c.fillStyle = 'rgba(0,50,20,.3)';
        c.beginPath();
        c.ellipse(u.x, u.y + 0.8, 2.4, 0.9, 0, 0, 7);
        c.fill();
        c.globalAlpha = a;
        pupIc(c, u.k, u.x, y, 3 * z * (1 + 0.12 * Math.sin(Math.min(1, u.t / 0.5) * Math.PI)));
        c.globalAlpha = 1;
      }
    } else
      for (const q of S.sp) {
        c.globalAlpha = Math.min(0.9, 0.35 + Math.max(0, 1 - q.t) * 0.6);
        c.save();
        c.translate(q.x, q.y);
        c.scale(1, 0.8);
        splat(c, 0, 0, q.r, q.col, q.seed);
        c.restore();
      }
  }
  // blocks and players, the far ones first
  function fieldThings(c, S, t, { P, oc, mc, W6, ys, big, gun }) {
    for (const o of ys) {
      if (o.b) {
        const b = o.b,
          x = b.x - b.w / 2,
          y = b.y - b.h / 2,
          lift = 3.2,
          A = PRB[b.w + 'x' + b.h],
          im = A && prArt(A[0]);
        if (im) {
          const iw = A[1],
            ih = (iw * im.naturalHeight) / im.naturalWidth,
            by = b.y + b.h / 2 + A[2];
          c.fillStyle = 'rgba(0,50,20,.28)';
          c.beginPath();
          c.roundRect(x + 0.6, y + 1.4, b.w + 0.8, b.h, Math.min(b.w, b.h) * 0.42);
          c.fill();
          c.drawImage(im, b.x - iw / 2, by - ih, iw, ih);
          if (W6)
            for (const q of S.sp)
              if (q.bk === b) {
                c.save();
                c.globalAlpha = Math.min(0.95, (9 - q.t) * 0.6);
                const z = q.t < 0.15 ? 1.4 - q.t * 2.6 : 1;
                c.translate(cl(q.x, x + 1.6, x + b.w - 1.6), cl(q.y - 1.6, by - ih + 2.2, by - 1.8));
                c.scale(z * 0.62, z * 0.55);
                splat(c, 0, 0, q.r, q.col, q.seed);
                c.restore();
              }
          continue;
        }
        c.fillStyle = 'rgba(0,0,0,.22)';
        c.beginPath();
        c.roundRect(x + 0.8, y + 1.2, b.w, b.h, 2.2);
        c.fill();
        c.fillStyle = shade(b.c, -0.3);
        c.strokeStyle = OL;
        c.lineWidth = 0.6;
        c.beginPath();
        c.roundRect(x, y - lift + 2, b.w, b.h + lift - 2, 2.2);
        c.fill();
        c.stroke();
        const g = c.createLinearGradient(x, 0, x + b.w, 0);
        g.addColorStop(0, shade(b.c, 0.25));
        g.addColorStop(1, b.c);
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(x, y - lift, b.w, b.h, 2.2);
        c.fill();
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,.3)';
        c.beginPath();
        c.roundRect(x + 1.2, y - lift + 1, Math.max(1.5, b.w * 0.3), 1.3, 0.6);
        c.fill();
      } else if (o.e) {
        const e = o.e,
          a = e.out ? Math.max(0, 1 - e.out * 1.6) : 1;
        big(e.x, e.y);
        c.globalAlpha = a;
        c.fillStyle = 'rgba(0,0,0,.22)';
        c.beginPath();
        c.ellipse(e.x, e.y + 0.6, 3, 1.1, 0, 0, 7);
        c.fill();
        const pm = PRM.pick(e, t);
        if (pm && pm.im) {
          c.strokeStyle = e.cap ? '#FFC83D' : oc;
          c.lineWidth = 0.5;
          c.beginPath();
          c.ellipse(e.x, e.y + 0.6, 4.2, 1.7, 0, 0, 7);
          c.stroke();
          const gn = () => {
            if (e.out) return;
            if (W6) {
              const q = e.ft ? Math.max(0, 1 - (performance.now() - e.ft) / 160) : 0;
              pgun(c, e.x + (e.ax < 0 ? -1 : 1) * 1.5, e.y - 3.9, e.ax, e.ay, e.cap ? '#FFC83D' : oc, q);
              return;
            }
            const sg = (e.ax || 0) < 0 ? -1 : 1,
              ex = sg * Math.max(Math.abs(e.ax || 0) * 3.4, 2.4),
              ey = (e.ay || 0) * 1.1,
              gx = e.x + sg * 1.1,
              gy = e.y - 4.4 + (e.ay || 0) * 0.4;
            c.lineCap = 'round';
            c.strokeStyle = OL;
            c.lineWidth = 1.9;
            c.beginPath();
            c.moveTo(gx, gy);
            c.lineTo(gx + ex, gy + ey);
            c.stroke();
            c.strokeStyle = e.cap ? '#FFC83D' : oc;
            c.lineWidth = 1.1;
            c.beginPath();
            c.moveTo(gx, gy);
            c.lineTo(gx + ex * 0.95, gy + ey * 0.95);
            c.stroke();
            c.fillStyle = OL;
            c.beginPath();
            c.arc(gx + ex * 0.35, gy + ey * 0.35 - 1.1, 0.95, 0, 7);
            c.fill();
            c.fillStyle = e.cap ? '#FFC83D' : oc;
            c.beginPath();
            c.arc(gx + ex * 0.35, gy + ey * 0.35 - 1.1, 0.6, 0, 7);
            c.fill();
          };
          if (pm.gun < 0) gn();
          const R = pm.cr,
            h = 10.5,
            w = (h * R.w) / R.h;
          c.save();
          c.translate(e.x, e.y + 1);
          if (pm.flip) c.scale(-1, 1);
          if (e.out) c.globalAlpha *= 1;
          const ly = pm.im._b ? Math.max(0, ((R.y + R.h - 2 - pm.im._b) * h) / R.h) : 0;
          c.drawImage(pm.im, R.x, R.y, R.w, R.h, -w / 2, -h + ly, w, h);
          c.restore();
          if (pm.gun > 0) gn();
        } else {
          if (!e.out) {
            if (W6) pgun(c, e.x + (e.ax < 0 ? -1 : 1) * 1.5, e.y - 3.9, e.ax, e.ay, e.cap ? '#FFC83D' : oc, 0);
            else gun(e.x, e.y, e.ax, e.ay);
          }
          const i3 = prImg(e.lk || 0, e.out ? 'cry' : 'smug');
          if (i3) {
            c.strokeStyle = e.cap ? '#FFC83D' : oc;
            c.lineWidth = 0.5;
            c.beginPath();
            c.ellipse(e.x, e.y + 0.6, 4.2, 1.7, 0, 0, 7);
            c.stroke();
            const w = 9.5,
              h = (w * i3._h) / 200;
            c.save();
            c.translate(e.x, e.y + 1);
            if (e.out) c.rotate(e.out * 2);
            const bob = e.vx || e.vy ? Math.sin(t / 70 + e.x) * 0.4 : 0;
            {
              const b9 = window.figureBox ? figureBox(i3) : null,
                ly = b9 ? Math.max(0, ((i3._h - b9[1]) * w) / 200) : 0;
              c.drawImage(i3, -w / 2, -h + bob + ly, w, h);
            }
            c.restore();
          } else {
            const im = tinted('stand', e.cap ? '#FFC83D' : oc),
              hh = 9.5;
            if (im) {
              const w = (hh * im.width) / im.height;
              c.save();
              c.translate(e.x, e.y + 0.8);
              if (e.out) c.rotate(e.out * 2);
              const bob = e.vx || e.vy ? Math.sin(t / 70 + e.x) * 0.4 : 0;
              c.drawImage(im, -w * 0.42, -hh + bob, w, hh);
              c.restore();
            } else {
              c.fillStyle = oc;
              c.beginPath();
              c.arc(e.x, e.y - 3, 2.6, 0, 7);
              c.fill();
            }
          }
        }
        if (W6 && e.wd && !e.out) {
          const z = 1 + 0.18 * Math.sin(t / 45);
          c.save();
          c.translate(e.x + (e.cap ? 3.4 : 0), e.y - 12.4);
          c.scale(z, z);
          c.fillStyle = '#fff';
          c.strokeStyle = '#E0317D';
          c.lineWidth = 0.45;
          c.beginPath();
          c.arc(0, 0, 1.9, 0, 7);
          c.fill();
          c.stroke();
          c.fillStyle = '#E0317D';
          c.beginPath();
          c.roundRect(-0.38, -1.15, 0.76, 1.4, 0.3);
          c.fill();
          c.beginPath();
          c.arc(0, 0.85, 0.42, 0, 7);
          c.fill();
          c.restore();
        }
        if (e.cap && !e.out) {
          c.fillStyle = '#FFD60A';
          c.strokeStyle = OL;
          c.lineWidth = 0.3;
          c.beginPath();
          for (let i = 0; i < 10; i++) {
            const an = -Math.PI / 2 + (i * Math.PI) / 5,
              r = i % 2 ? 0.8 : 1.8;
            c.lineTo(e.x + Math.cos(an) * r, e.y - 11 + Math.sin(an) * r);
          }
          c.closePath();
          c.fill();
          c.stroke();
        }
        c.restore();
        c.globalAlpha = 1;
      } else {
        big(P.x, P.y);
        c.fillStyle = 'rgba(0,0,0,.25)';
        c.beginPath();
        c.ellipse(P.x, P.y + 0.6, 3.2, 1.2, 0, 0, 7);
        c.fill();
        const pm =
          W6 &&
          PRM.pick(
            {
              lk: 'me',
              vx: P.mv > 0.1 ? (P.x - (P.lx == null ? P.x : P.lx)) * 99 : 0,
              vy: P.mv > 0.1 ? (P.y - (P.ly == null ? P.y : P.ly)) * 99 : 0,
              ax: P.ax,
              ay: P.ay,
              ft: P.ft,
              out: S.lives <= 0 ? Math.min(0.9, S.t - (S.endT || S.t) + 0.01) : 0,
            },
            t,
          );
        const oh = !(P.inv > 0 && Math.floor(t / 90) % 2) || S.lives <= 0,
          g9 = () =>
            pgun(
              c,
              P.x + (P.ax < 0 ? -1 : 1) * 1.5,
              P.y - 3.9,
              P.ax,
              P.ay,
              mc,
              P.ft ? Math.max(0, 1 - (performance.now() - P.ft) / 160) : 0,
            );
        if (pm && pm.im) {
          P.lx = P.x;
          P.ly = P.y;
          c.strokeStyle = mc;
          c.lineWidth = 0.6;
          c.beginPath();
          c.ellipse(P.x, P.y + 0.6, 4.2, 1.7, 0, 0, 7);
          c.stroke();
          if (oh) {
            if (pm.gun < 0) g9();
            const R = pm.cr,
              h = 10.5,
              w = (h * R.w) / R.h,
              ly = pm.im._b ? Math.max(0, ((R.y + R.h - 2 - pm.im._b) * h) / R.h) : 0;
            c.save();
            c.translate(P.x, P.y + 1);
            if (pm.flip) c.scale(-1, 1);
            c.drawImage(pm.im, R.x, R.y, R.w, R.h, -w / 2, -h + ly, w, h);
            c.restore();
            if (pm.gun > 0) g9();
          }
        } else {
          gun(P.x, P.y, P.ax, P.ay);
          if (oh) {
            const md = S.flash > 0 ? 'cry' : S.combo > 3 ? 'cheer' : 'happy',
              im = sfImgBB(me, md),
              bb = im && window.figureBox ? figureBox(im) : null,
              by = P.y + 1 + (P.mv > 0.1 ? Math.sin(t / 70) * 0.4 : 0);
            if (bb) {
              const k = 9.6 / (bb[1] - bb[0]);
              c.drawImage(im, P.x - 100 * k, by - bb[1] * k, 200 * k, im._h * k);
            } else arcMe(c, P.x, by, 9.5, md);
          }
          c.strokeStyle = mc;
          c.lineWidth = 0.5;
          c.beginPath();
          c.ellipse(P.x, P.y + 0.6, 4.2, 1.7, 0, 0, 7);
          c.stroke();
        }
        if (S.sh) {
          c.globalAlpha = 0.8;
          const g = c.createRadialGradient(P.x - 2, P.y - 7, 1, P.x, P.y - 4.4, 7);
          g.addColorStop(0, 'rgba(255,255,255,.55)');
          g.addColorStop(0.6, 'rgba(120,200,255,.16)');
          g.addColorStop(1, 'rgba(70,170,255,.6)');
          c.fillStyle = g;
          c.beginPath();
          c.arc(P.x, P.y - 4.4, 7, 0, 7);
          c.fill();
          c.globalAlpha = 1;
        }
        if (S.tri > 0) {
          c.strokeStyle = '#8E4DFF';
          c.lineWidth = 0.8;
          c.lineCap = 'round';
          c.beginPath();
          c.ellipse(P.x, P.y + 0.6, 5.6, 2.4, 0, -Math.PI / 2, -Math.PI / 2 + (6.283 * S.tri) / 7);
          c.stroke();
        }
        c.restore();
      }
    }
  }
  // the paint balls in the air
  function paintBalls(c, S, oc, mc) {
    for (const b of S.balls) {
      c.fillStyle = b.mine ? mc : oc;
      c.strokeStyle = OL;
      c.lineWidth = 0.3;
      c.beginPath();
      c.arc(b.x, b.y - 2.4, b.mine ? 1.1 : 1.35, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = 'rgba(0,0,0,.2)';
      c.beginPath();
      c.ellipse(b.x, b.y + 0.4, 1, 0.4, 0, 0, 7);
      c.fill();
    }
  }
  // the clock and the score
  function clock(c, S, W6) {
    if (W6) {
      const left = Math.max(0, Math.ceil(S.T - S.t)),
        low = left <= 10,
        beat = low && S.endT == null && (S.T - S.t) % 1 > 0.75 ? 1.14 : 1;
      c.save();
      c.translate(11, PTOP + 5);
      c.scale(beat, beat);
      c.fillStyle = low ? '#E0317D' : 'rgba(255,255,255,.92)';
      c.beginPath();
      c.roundRect(-9, -3.9, 18, 7.8, 3.9);
      c.fill();
      c.font = mgFont(5, 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = low ? '#fff' : '#2A2D3A';
      c.fillText(`${left}s`, 0, 0.3);
      c.restore();
    }
  }
  // your hearts
  function hearts(c, S, W6) {
    /* hud */ for (let i = 0; i < 3; i++) {
      const hx = 84 + i * 5,
        hy = W6 ? PTOP + 4.4 : 17;
      if (W6 && !i) {
        c.fillStyle = 'rgba(255,255,255,.88)';
        c.beginPath();
        c.roundRect(79.6, PTOP + 1.2, 18.8, 6.2, 3.1);
        c.fill();
      }
      c.fillStyle = i < S.lives ? '#FF3B5C' : W6 ? 'rgba(42,32,53,.16)' : 'rgba(0,0,0,.3)';
      c.beginPath();
      c.moveTo(hx, hy + 1.7);
      c.bezierCurveTo(hx - 2.8, hy, hx - 2.1, hy - 2.1, hx, hy - 0.7);
      c.bezierCurveTo(hx + 2.1, hy - 2.1, hx + 2.8, hy, hx, hy + 1.7);
      c.fill();
    }
  }
  // the two thumb sticks
  function thumbSticks(c, S, { H, P, mc, W6, M }) {
    const stick = (j, col) => {
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.arc(j.x0, j.y0, 11, 0, 7);
      c.stroke();
      const dx = j.x - j.x0,
        dy = j.y - j.y0,
        d = Math.hypot(dx, dy) || 1,
        k = Math.min(11, d) / d;
      c.fillStyle = col;
      c.beginPath();
      c.arc(j.x0 + dx * k, j.y0 + dy * k, 4.2, 0, 7);
      c.fill();
    };
    if (S.js) stick(S.js, 'rgba(255,255,255,.55)');
    if (S.aj) {
      stick(S.aj, 'rgba(255,90,120,.7)');
      const dx = S.aj.x - S.aj.x0,
        dy = S.aj.y - S.aj.y0,
        d = Math.hypot(dx, dy);
      if (d > 2.5) {
        c.save();
        c.setLineDash([1.4, 1.2]);
        c.strokeStyle = mc;
        c.globalAlpha = 0.75;
        c.lineWidth = 0.6;
        c.lineCap = 'round';
        if (W6) c.lineWidth = 1;
        c.beginPath();
        c.moveTo(M.X(P.x + (dx / d) * 6), M.Y(P.y - 3.9 + (dy / d) * 6));
        c.lineTo(M.X(P.x + (dx / d) * 34), M.Y(P.y - 3.9 + (dy / d) * 34));
        c.stroke();
        c.restore();
      }
    }
    if (S.t < 6 && !S.hits) {
      const al = Math.min(1, (6 - S.t) / 1.2) * 0.5;
      c.globalAlpha = al;
      c.strokeStyle = '#fff';
      c.lineWidth = 0.6;
      for (const [x, lab] of [
        [22, 'RUN'],
        [78, 'SHOOT'],
      ]) {
        c.beginPath();
        c.arc(x, H - 18, 10, 0, 7);
        c.stroke();
        c.font = mgFont(3.2, 900);
        c.textAlign = 'center';
        c.fillStyle = '#fff';
        c.globalAlpha = Math.min(1, al * 2);
        c.fillText(lab, x, H - 17);
        c.globalAlpha = al;
      }
      c.globalAlpha = 1;
    }
  }
  // the word at the end
  function lastWord(c, S, H, W6) {
    if (W6 && S.endT != null) {
      const k = cl((S.t - S.endT) / 0.22, 0, 1),
        z = 1.7 - 0.7 * k;
      c.save();
      c.globalAlpha = k;
      c.translate(50, H * 0.42);
      c.scale(z, z);
      c.rotate(-0.03);
      c.fillStyle = '#fff';
      c.strokeStyle = '#E0317D';
      c.lineWidth = 1.6;
      c.beginPath();
      c.roundRect(-36, -15, 72, 36, 8);
      c.fill();
      c.stroke();
      c.fillStyle = '#E0317D';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = mgFont(12, 900);
      c.fillText(S.lives > 0 ? 'Time!' : 'Splatted!', 0, -5);
      c.fillStyle = '#2A2D3A';
      c.font = mgFont(5.4, 700);
      c.fillText(`${S.hits} ${S.hits === 1 ? 'splat' : 'splats'}`, 0, 6);
      c.fillText(S.bestRun > 1 ? `Best run ${S.bestRun} in a row` : `${Math.round(S.score)} points`, 0, 13);
      c.restore();
      c.globalAlpha = 1;
    }
  }
  arcDefine('paintrush', {
    title: 'Paintball Rush',
    blurb: 'Top-down paintball. Splat them before they splat you.',
    c1: '#3DBE6B',
    c2: '#1E7A47',
    how: 'Two thumbs: left side of the screen runs, right side shoots. Drag your right thumb to aim and keep it down to keep firing. Tap the right side to shoot at that spot. Hide behind the bunkers, and grab what captains drop. 75 seconds, 3 lives.',
    rules: [
      'Most points wins',
      'Left thumb (left half of the screen): drag to run.',
      'Right thumb (right half): drag to aim, hold to keep firing. Hold still to fire at the nearest player you can see. Quick tap to shoot at that spot. You shoot faster standing still.',
      'Bunkers block paint. Their captain takes two hits and is worth more.',
      'Knock out a captain (gold ring) and a power-up drops: triple shot, shield or an extra heart.',
      'Three hits on you and the round is over.',
    ],
    icon: arcIco(
      '#3DBE6B',
      '<circle cx="14" cy="16" r="8" fill="#FF2D87"/><circle cx="24" cy="12" r="3" fill="#FF2D87"/><circle cx="9" cy="26" r="2.4" fill="#FF2D87"/><circle cx="26" cy="25" r="6" fill="#1F6BFF"/><circle cx="31" cy="17" r="2" fill="#1F6BFF"/>',
    ),
    init(S) {
      attempt(() => {
        PRM.get('me');
        for (let i = 0; i < 6; i++) {
          PRM.get(i);
          prImg(i, 'smug');
        }
      });
      S.T = 75;
      S.lives = 3;
      S.B = BUNK(S.H);
      S.me = { x: 50, y: S.H - 12, vx: 0, vy: 0, cd: 0.6, inv: 0, ax: 0, ay: -1, mv: 0 };
      S.en = [];
      S.balls = [];
      S.sp = [];
      S.combo = 0;
      S.hits = 0;
      S.next = 0.4;
      S.n = 0;
      S.js = null;
      S.flash = 0;
      S.pu = [];
      S.pn = 0;
      S.tri = 0;
      S.sh = 0;
      S.shk = 0;
      S.me.lk = 'me';
      S.wait = ARS && ARS.gid === 'arcparty' ? 0 : READY;
      S.bestRun = 0;
      for (const k in PRB) prArt(PRB[k][0]);
    },
    endMs: 1700,
    hud: S => `${S.hits} ${S.hits === 1 ? 'splat' : 'splats'}`,
    down(S, p) {},
    move(S, p) {},
    up(S, p) {},
    fire(S, o, tx, ty, mine) {
      const d = Math.hypot(tx - o.x, ty - o.y) || 1,
        sp = mine ? 95 : 44;
      o.ax = (tx - o.x) / d;
      o.ay = (ty - o.y) / d;
      o.ft = performance.now();
      S.balls.push({ x: o.x + o.ax * 3, y: o.y + o.ay * 3, vx: o.ax * sp, vy: o.ay * sp, mine: !!mine, t: 0 });
      if (mine && S.tri > 0) {
        const a0 = Math.atan2(o.ay, o.ax);
        for (const k of [-0.2, 0.2])
          S.balls.push({
            x: o.x + o.ax * 3,
            y: o.y + o.ay * 3,
            vx: Math.cos(a0 + k) * sp,
            vy: Math.sin(a0 + k) * sp,
            mine: true,
            t: 0,
          });
      }
      if (mine) o.cd = 0.3;
      playEffect('thwip', { vol: mine ? 0.45 : 0.25, pitch: mine ? 1.2 : 0.8 });
    },
    spawn(S) {
      const cap = !S.en.some(e => e.cap) && S.n % 3 === 0;
      S.n++;
      const x = 12 + S.rnd() * 76;
      S.en.push({
        lk: S.n % 6,
        x,
        y: 23,
        cap,
        hp: cap ? 2 : 1,
        cd: 1 + S.rnd(),
        wx: x,
        wy: 40 + S.rnd() * 30,
        wt: 0,
        ax: 0,
        ay: 1,
        st: 0,
      });
    },
    step(S, dt) {
      if (S.wait > 0) {
        if (S.wait === READY) arcSign(S, 'Ready?', 'Left thumb runs, right thumb shoots', { ms: 1200, y: 0.4 });
        S.wait -= dt;
        S.t -= dt;
        if (S.wait <= 0) moment(S, 'Go!', '', { rank: 2, ms: 700, y: 0.4 });
        pfollow(S, dt);
        return;
      }
      if (S.t > S.T - 10 && !S.last10) {
        S.last10 = 1;
        moment(S, 'Last 10 seconds!', '', { rank: 2 });
      }
      if (S.t >= S.T || S.lives <= 0) {
        if (!S.endT) S.endT = S.t;
        if (S.t - S.endT > 0.9) S.over = true;
        return;
      }
      const B = S.B,
        H = S.H,
        P = S.me;
      /* me */ let mx = 0,
        my = 0;
      const j = S.js;
      if (j) {
        const dx = j.x - j.x0,
          dy = j.y - j.y0,
          d = Math.hypot(dx, dy);
        if (d > 2.5) {
          const k = Math.min(1, d / 11) / d;
          mx = dx * k;
          my = dy * k;
        }
      }
      P.mv = Math.hypot(mx, my);
      moveC(B, P, mx * 38 * dt, my * 38 * dt, 2.8, H);
      if (P.mv > 0.1) {
        P.fx = mx < 0 ? -1 : 1;
      }
      P.inv = Math.max(0, P.inv - dt);
      P.cd -= dt * (P.mv < 0.1 ? 1.6 : 1);
      S.flash = Math.max(0, S.flash - dt);
      const A = S.aj;
      if (A && P.cd <= 0) {
        let tx = null,
          ty = null;
        const adx = A.x - A.x0,
          ady = A.y - A.y0,
          ad = Math.hypot(adx, ady);
        if (ad > 2.5) {
          const ux = adx / ad,
            uy = ady / ad;
          let best = null,
            bc = Math.cos((14 * Math.PI) / 180);
          for (const e of S.en) {
            if (e.out) continue;
            const ex = e.x - P.x,
              ey = e.y - P.y,
              ed = Math.hypot(ex, ey) || 1,
              cs = (ex * ux + ey * uy) / ed;
            if (cs > bc && ed < 150 && los(B, P.x, P.y, e.x, e.y)) {
              bc = cs;
              best = e;
            }
          }
          if (best) {
            const lead = Math.hypot(best.x - P.x, best.y - P.y) / 95;
            tx = best.x + (best.vx || 0) * lead;
            ty = best.y + (best.vy || 0) * lead;
          } else {
            tx = P.x + ux * 40;
            ty = P.y + uy * 40;
          }
        } else if (performance.now() - A.t > 260) {
          let best = null,
            bd = 150,
            alt = null,
            ab = 150;
          for (const e of S.en) {
            if (e.out) continue;
            const d = Math.hypot(e.x - P.x, e.y - P.y);
            if (d < ab) {
              ab = d;
              alt = e;
            }
            if (d < bd && los(B, P.x, P.y, e.x, e.y)) {
              bd = d;
              best = e;
            }
          }
          if (!best && alt) {
            best = alt;
            bd = ab;
          }
          if (best) {
            const lead = bd / 95;
            tx = best.x + (best.vx || 0) * lead;
            ty = best.y + (best.vy || 0) * lead;
          }
        }
        if (tx != null) {
          this.fire(S, P, tx, ty, true);
          P.cd = 0.24;
        }
      }
      // them
      S.next -= dt;
      const lv = Math.min(1, S.t / 60),
        want = S.t < 6 ? 2 : S.t < 30 ? 3 : 4;
      if (S.next <= 0 && S.en.filter(e => !e.out).length < want) {
        this.spawn(S);
        S.next = 1.2 - lv * 0.5;
      }
      for (const e of S.en) {
        if (e.out) {
          e.out += dt;
          continue;
        }
        e.wt -= dt;
        const d = Math.hypot(e.wx - e.x, e.wy - e.y);
        if (d < 2 || e.wt <= 0) {
          const b = B[Math.floor(S.rnd() * B.length)],
            side = S.rnd() < 0.5 ? -1 : 1;
          e.wx = cl(b.x + side * (b.w / 2 + 5), 6, 94);
          e.wy = cl(b.y + (S.rnd() - 0.5) * 10 - (S.rnd() < 0.6 ? b.h / 2 + 4 : 0), 26, H - 30);
          e.wt = 2 + S.rnd() * 2.5;
          e.st = 0.5 + S.rnd() * 0.9;
        }
        if (e.st > 0 && d < 2.5) {
          e.st -= dt;
          e.vx = e.vy = 0;
        } else {
          const sp = (e.cap ? 21 : 17) + lv * 5;
          e.vx = ((e.wx - e.x) / (d || 1)) * sp;
          e.vy = ((e.wy - e.y) / (d || 1)) * sp;
          moveC(B, e, e.vx * dt, e.vy * dt, 2.6, H);
        }
        e.cd -= dt;
        const dp = Math.hypot(P.x - e.x, P.y - e.y);
        if (e.cd <= 0) {
          if (dp < 75 && los(B, e.x, e.y, P.x, P.y)) {
            if (!e.wd) {
              e.wd = 1;
              e.cd = 0.36;
              e.ax = (P.x - e.x) / (dp || 1);
              e.ay = (P.y - e.y) / (dp || 1);
              continue;
            }
            e.wd = 0;

            const er = (1 - lv * 0.4) * 19;
            this.fire(S, e, P.x + (S.rnd() - 0.5) * er, P.y + (S.rnd() - 0.5) * er, false);
            e.cd = 2.8 - lv * 0.7 + S.rnd() * 0.8;
          } else {
            e.cd = 0.3;
            e.wd = 0;
          }
        }
      }

      pfollow(S, dt);
      S.tri = Math.max(0, S.tri - dt);
      S.shk = Math.max(0, S.shk - dt);
      for (const u of S.pu) {
        u.t += dt;
        if (u.t > 9) u.x = -99;
        else if (u.t > 0.35 && Math.hypot(u.x - P.x, u.y - P.y) < 6) {
          u.x = -99;
          S.pw = S.t;
          if (u.k === 'heart' && S.lives < 3) {
            S.lives++;
            arcSign(S, 'Extra life!');
          } else if (u.k === 'shield') {
            S.sh = 1;
            arcSign(S, 'Shield!', 'Blocks one hit');
          } else {
            S.tri = 7;
            arcSign(S, 'Triple shot!', '7 seconds');
          }
          playEffect('note', { pitch: 1.4 });
          hitFeel('light');
        }
      }
      S.pu = S.pu.filter(u => u.x > -9);

      S.en = S.en.filter(e => !(e.out > 1));
      // paint
      for (const b of S.balls) {
        b.t += dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const col = b.mine ? PCOL[me] : PCOL[other(me)];
        if (inB(B, b.x, b.y, 0.3) || b.x < 0 || b.x > 100 || b.y < 21 || b.y > H - 2 || b.t > 1.6) {
          b.dead = 1;
          S.sp.push({
            x: b.x,
            y: b.y,
            r: 2.4,
            col,
            seed: b.x + b.y,
            t: 0,
            bk: B.find(k => inB([k], b.x, b.y, 0.3)) || null,
          });
          continue;
        }
        if (b.mine) {
          for (const e of S.en) {
            if (e.out) continue;
            if (Math.hypot(e.x - b.x, e.y - 1 - b.y) < 3.6) {
              b.dead = 1;
              e.hp--;
              S.sp.push({ x: e.x, y: e.y, r: 3.4, col, seed: e.x, t: 0 });
              if (e.hp <= 0) {
                e.out = 0.001;
                S.combo++;
                S.hits++;
                S.bestRun = Math.max(S.bestRun, S.combo);
                const pts = (e.cap ? 250 : 100) + Math.min(8, S.combo - 1) * 20;
                S.score += pts;
                ppop(S, '+' + pts, e.x, e.y - 12, '#fff', true);
                splatSign(S, e, pts);

                for (let q = 0; q < 4; q++)
                  S.sp.push({
                    x: e.x + Math.cos(q * 1.6 + e.x) * 4.2,
                    y: e.y + Math.sin(q * 1.6 + e.x) * 3.2,
                    r: 1.1 + q * 0.25,
                    col,
                    seed: e.x + q,
                    t: 0,
                  });
                if (e.cap) S.pu.push({ x: cl(e.x, 8, 92), y: cl(e.y, 28, H - 12), k: PUS[S.pn++ % 3], t: 0 });

                playEffect('pop');
                hitFeel('light');
              } else {
                ppop(S, 'ONE MORE!', e.x, e.y - 12, '#fff');
                playEffect('tick');
              }
              break;
            }
          }
        } else if (P.inv <= 0 && Math.hypot(P.x - b.x, P.y - 1 - b.y) < 3.2) {
          b.dead = 1;
          if (S.sh) {
            S.sh = 0;
            P.inv = 1;
            S.shk = 0.2;
            ppop(S, 'BLOCKED!', P.x, P.y - 12, '#BFE4FF', true);
            playEffect('clank', { vol: 0.5 });
            continue;
          }
          S.shk = 0.35;
          S.lives--;
          S.combo = 0;
          P.inv = 2.2;
          S.flash = 0.4;
          S.sp.push({ x: P.x, y: P.y, r: 4, col, seed: P.x, t: 0 });
          if (S.lives > 0) arcSign(S, 'Splat!', S.lives === 1 ? 'Last life, take cover' : '2 lives left', { rank: 2 });
          playEffect('clank');
          hitFeel('heavy');
        }
      }
      S.balls = S.balls.filter(b => !b.dead);
      if (S.sp.length > 46) S.sp.splice(0, S.sp.length - 46);
      S.sp = S.sp.filter(q => (q.bk ? q.t < 9 : q.t < 0.3 || !q.d));
      S.sp.forEach(q => (q.t += dt));
    },
    draw(c, S, t) {
      const H = S.H,
        B = S.B,
        P = S.me,
        oc = PCOL[other(me)],
        mc = PCOL[me],
        W6 = true,
        M = pcam(S);
      if (W6) {
        c.save();
        if (S.shk > 0) c.translate((Math.random() - 0.5) * S.shk * 7, (Math.random() - 0.5) * S.shk * 7);
        c.translate(-M.ox * M.Z, PTOP - M.oy * M.Z);
        c.scale(M.Z, M.Z);
      }
      // field
      c.fillStyle = '#57B04A';
      c.fillRect(0, 0, 100, H);
      for (let i = 0; i < 12; i++) {
        c.fillStyle = i % 2 ? '#5DB850' : '#52A845';
        c.fillRect(0, 21 + (i * (H - 21)) / 12, 100, (H - 21) / 12 + 0.2);
      }

      if (window.ArcadeScenery && ArcadeScenery.on.paint) ArcadeScenery.turf(c, S, t, H, prTurf);
      else c.drawImage(prTurf(H), 0, 21, 100, H - 21);
      c.lineJoin = 'round';
      c.strokeStyle = '#C9306F';
      c.lineWidth = 1.5;
      c.strokeRect(1.4, 23.2, 97.2, H - 25.6);
      c.strokeStyle = '#FF7DB0';
      c.lineWidth = 1.3;
      c.strokeRect(1.4, 22.7, 97.2, H - 25.6);
      c.strokeStyle = 'rgba(255,255,255,.65)';
      c.lineWidth = 0.3;
      c.strokeRect(1.2, 22.4, 97.4, H - 25.4);

      c.strokeStyle = 'rgba(255,255,255,.6)';
      c.lineWidth = 0.5;

      c.beginPath();
      c.moveTo(2.5, (H + 22) / 2);
      c.lineTo(97.5, (H + 22) / 2);
      c.stroke();
      c.beginPath();
      c.arc(50, (H + 22) / 2, 11, 0, 7);
      c.stroke();
      plainField(c, S, W6);
      bigField(c, S, H, W6);
      c.globalAlpha = 1;
      const ys = [];
      for (const b of B) ys.push({ y: b.y + b.h / 2, b });
      for (const e of S.en) ys.push({ y: e.y, e });
      ys.push({ y: P.y, p: 1 });
      ys.sort((a, b) => a.y - b.y);
      const K4 = 1.5,
        big = (x, y) => {
          c.save();
          c.translate(x, y);
          c.scale(K4, K4);
          c.translate(-x, -y);
        };
      const gun = (x, y, ax, ay) => {
        c.strokeStyle = OL;
        c.lineWidth = 1.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x + ax * 1.5, y - 3.2 + ay * 1.5);
        c.lineTo(x + ax * 5, y - 3.2 + ay * 5);
        c.stroke();
        c.strokeStyle = '#C9CEDA';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(x + ax * 1.5, y - 3.2 + ay * 1.5);
        c.lineTo(x + ax * 4.8, y - 3.2 + ay * 4.8);
        c.stroke();
      };
      fieldThings(c, S, t, { P, oc, mc, W6, ys, big, gun });
      paintBalls(c, S, oc, mc);
      if (W6) {
        c.restore();
        // rivals you can't see: an arrow at the edge
        for (const e of S.en) {
          if (e.out) continue;
          const x = M.X(e.x),
            y = M.Y(e.y - 5);
          if (x > -1 && x < 101 && y > PTOP && y < H) continue;
          const px = cl(x, 5, 95),
            py = cl(y, PTOP + 7, H - 7),
            a = Math.atan2(y - py, x - px);
          c.save();
          c.translate(px, py);
          c.fillStyle = e.cap ? '#FFC83D' : oc;
          c.strokeStyle = '#fff';
          c.lineWidth = 0.7;
          c.lineJoin = 'round';
          const z = e.wd ? 1.25 + 0.2 * Math.sin(t / 45) : 1;
          c.scale(z, z);
          c.rotate(a);
          c.beginPath();
          c.moveTo(3.2, 0);
          c.lineTo(-1.8, -2.6);
          c.lineTo(-0.7, 0);
          c.lineTo(-1.8, 2.6);
          c.closePath();
          c.fill();
          c.stroke();
          c.restore();
        }
        const zn = window.ArcadeScenery && ArcadeScenery.on.paint;
        if (zn) ArcadeScenery.air(c, S, t, PTOP);
        const g = c.createLinearGradient(0, 0, 0, PTOP);
        g.addColorStop(0, zn ? ArcadeScenery.bar(S, 0) : '#1F6A43');
        g.addColorStop(1, zn ? ArcadeScenery.bar(S, 1) : '#2E8A52');
        c.fillStyle = g;
        c.fillRect(0, 0, 100, PTOP);
        c.fillStyle = 'rgba(255,255,255,.28)';
        c.fillRect(0, PTOP - 0.35, 100, 0.35);
        const g2 = c.createLinearGradient(0, PTOP, 0, PTOP + 3);
        g2.addColorStop(0, 'rgba(0,50,25,.28)');
        g2.addColorStop(1, 'rgba(0,50,25,0)');
        c.fillStyle = g2;
        c.fillRect(0, PTOP, 100, 3);
      }
      clock(c, S, W6);
      hearts(c, S, W6);
      thumbSticks(c, S, { H, P, mc, W6, M });
      if (S.flash > 0) {
        c.fillStyle = 'rgba(255,60,90,' + S.flash * 0.5 + ')';
        c.fillRect(0, 0, 100, H);
      }
      lastWord(c, S, H, W6);
    },
  });
  /*
   * two thumbs on the Paintball canvas. Left half = run stick (S.js), right half = aim stick (S.aj).
   * Tracks each finger by pointerId.
   */
  (function () {
    const P = {};
    const gp = e => {
      const cv = e.target,
        r = cv.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * ARS.H };
    };
    const ok = e => ARS && ARS.key === 'paintrush' && ARS.S && !ARS.S.over && e.target && e.target.id === 'arccv';
    document.addEventListener(
      'pointerdown',
      e => {
        if (!ok(e)) return;
        const S = ARS.S,
          p = gp(e),
          side = p.x < 50 ? 'js' : 'aj';
        if (S[side]) return;
        S[side] = { id: e.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y, t: performance.now(), mv: 0 };
        P[e.pointerId] = side;
      },
      true,
    );
    document.addEventListener(
      'pointermove',
      e => {
        const side = P[e.pointerId];
        if (!side || !ARS || !ARS.S) return;
        const j = ARS.S[side];
        if (!j || j.id !== e.pointerId) return;
        const p = gp(e);
        j.x = p.x;
        j.y = p.y;
        j.mv = Math.max(j.mv, Math.hypot(p.x - j.x0, p.y - j.y0));
      },
      true,
    );
    const up = e => {
      const side = P[e.pointerId];
      delete P[e.pointerId];
      if (!side || !ARS || !ARS.S) return;
      const S = ARS.S,
        j = S[side];
      if (!j || j.id !== e.pointerId) return;
      S[side] = null;
      if (side === 'aj' && j.mv < 3 && performance.now() - j.t < 260 && !S.over && ARC.paintrush)
        (() => {
          const m = pcam(S);
          ARC.paintrush.fire(S, S.me, m.ix(j.x0), m.iy(j.y0) + 3, true);
        })();
    };
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
  })();
})();
