/*
 * Paintball Rush: live paintball. The other team pops up from behind bunkers. Tap them before they
 * fire. Hold your cover to duck and reload.
 */
(() => {
  const IM = {};
  for (const k in PLAYER_PICTURES) {
    const image = new Image();
    image.src = PLAYER_PICTURES[k];
    IM[k] = image;
  }
  const tintedPictures = {};
  const tinted = (k, col) => {
    const id = k + col;
    if (tintedPictures[id]) return tintedPictures[id];
    const b = IM[k],
      m = IM[k + 'T'];
    if (!b.complete || !b.naturalWidth || !m.complete || !m.naturalWidth) return null;
    const canvas = document.createElement('canvas');
    canvas.width = b.naturalWidth;
    canvas.height = b.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(m, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = col;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(m, 0, 0);
    const o = document.createElement('canvas');
    o.width = canvas.width;
    o.height = canvas.height;
    const y = o.getContext('2d');
    y.drawImage(b, 0, 0);
    y.drawImage(canvas, 0, 0);
    return (tintedPictures[id] = o);
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    lineColor = '#2A2035';
  const RIVAL_NUMBERS = [26, 31, 11, 7, 20, 8];
  // the other team = our own characters
  const rivalLooks = [],
    rivalFrames = {};
  // moving frames for the other team
  const rivalHash = () => {
    let h = 7;
    attempt(() => {
      for (const ch of JSON.stringify(CH.get(me))) h = (h * 31 + ch.charCodeAt(0)) | 0;
    });
    return h >>> 0;
  };
  const RUSH_MAP = (() => {
    const spots = {},
      q = [],
      YW = { down: 0.3, side: 1.35, up: Math.PI - 0.3 },
      SH = [0, 0.85, 1.55];
    let gamePlayers = null,
      busy = false,
      fail = false;
    const snap = (ch, anim, t, yaw) =>
      gamePlayers.snapshotSoon(ch, { w: 210, h: 280, anim, t, yaw, y0: -0.03, y1: 1.1, el: 0.42 });
    async function make(i) {
      const character =
        i === 'me'
          ? CH.get(me)
          : rivalLooks[i] ||
            (typeof CH !== 'undefined' && CH.npc
              ? (rivalLooks[i] = CH.npc(301 + RIVAL_NUMBERS[i % 6] * 7, { hat: 0, gl: 0, hacc: 0 }))
              : null);
      if (!character) return;
      try {
        await gamePlayers.preload(character);
      } catch (error) {
        report(error);
      }
      const frames = { walk: {}, shoot: [], down: [] },
        tick = () => new Promise(r => setTimeout(r, 16));
      for (const d of ['down', 'side', 'up']) {
        frames.walk[d] = [];
        for (let j = 0; j < 4; j++) {
          frames.walk[d].push(await snap(character, 'walk', j / 4, YW[d]));
          await tick();
        }
      }
      for (const y of SH) {
        frames.shoot.push(await snap(character, 'jab_R', 0.2, y));
        await tick();
      }
      for (const tt of [0.25, 0.55, 0.95]) {
        frames.down.push(await snap(character, 'down', tt, 0.3));
        await tick();
      }
      const all = [...frames.walk.down, ...frames.walk.side, ...frames.walk.up, ...frames.shoot, ...frames.down];
      let x0 = 1e9,
        y0 = 1e9,
        x1 = -1,
        y1 = -1;
      for (const canvas of all) {
        canvas._b = 0;
        const d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
        for (let y = 0; y < canvas.height; y += 2)
          for (let x = 0; x < canvas.width; x += 2)
            if (d[(y * canvas.width + x) * 4 + 3] > 10) {
              if (y > canvas._b) canvas._b = y;
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
      }
      if (x1 < 0) return;
      const cx = (x0 + x1) / 2,
        hw = Math.max(cx - x0, x1 - cx) + 2;
      frames.cr = {
        x: Math.max(0, cx - hw),
        y: Math.max(0, y0 - 2),
        w: hw * 2,
        h: Math.min(280, y1 + 2) - Math.max(0, y0 - 2),
      };
      spots[i] = frames;
    }
    const KU = i =>
        new URL(
          'dnpic/' + (typeof GN_VER !== 'undefined' ? GN_VER : 0) + '/pr' + (i === 'me' ? 'me' + rivalHash() : i),
          document.baseURI,
        ).href,
      KC = () => (!window.caches ? Promise.reject(0) : caches.open('gn-dnpics')),
      flat = options => [
        ...options.walk.down,
        ...options.walk.side,
        ...options.walk.up,
        ...options.shoot,
        ...options.down,
      ],
      kGet = async i => {
        try {
          const match = await (await KC()).match(KU(i));
          if (!match) return false;
          const j = await match.json();
          if (!j || Date.now() - j.t > 2592e5) return false;
          const image = new Image();
          image.src = j.u;
          await image.decode();
          const count = j.b.length,
            w = image.naturalWidth / count,
            imageHeight = image.naturalHeight,
            canvas = j.b.map((b, k) => {
              const canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = imageHeight;
              canvas.getContext('2d').drawImage(image, k * w, 0, w, imageHeight, 0, 0, w, imageHeight);
              canvas._b = b;
              return canvas;
            });
          if (count !== 18) return false;
          spots[i] = {
            walk: { down: canvas.slice(0, 4), side: canvas.slice(4, 8), up: canvas.slice(8, 12) },
            shoot: canvas.slice(12, 15),
            down: canvas.slice(15),
            cr: j.cr,
          };
          return true;
        } catch (_) {
          return false;
        }
      },
      kPut = async i => {
        try {
          const spot = spots[i];
          if (!spot) return;
          const a = flat(spot),
            width = a[0].width,
            height = a[0].height,
            canvas = document.createElement('canvas');
          if (a.length !== 18) return;
          canvas.width = width * 18;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          a.forEach((v, k) => ctx.drawImage(v, k * width, 0));
          await (
            await KC()
          ).put(
            KU(i),
            new Response(
              JSON.stringify({
                t: Date.now(),
                u: canvas.toDataURL('image/png'),
                b: a.map(v => v._b || 0),
                cr: spot.cr,
              }),
              { headers: { 'content-type': 'application/json' } },
            ),
          );
        } catch (error) {
          report(error);
        }
      };
    async function pump() {
      if (busy || fail || !q.length) return;
      busy = true;
      try {
        while (q.length) {
          const i = q.shift();
          if (await kGet(i)) continue;
          if (!gamePlayers) gamePlayers = window.Models3d ? await window.Models3d() : null;
          if (!gamePlayers) {
            fail = true;
            return;
          }
          try {
            await make(i);
            kPut(i);
          } catch (error) {
            console.warn('prmove', i, error && error.message);
          }
        }
      } catch (error) {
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
        return spots[i] || null;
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
        const angle = Math.atan2(dx, dy),
          aa = Math.abs(angle);
        if (sh) {
          const k = aa < 0.5 ? 0 : aa < 1.2 ? 1 : 2;
          if (aa > 2.2) return { im: o.walk.up[0], flip: dx < 0, gun: -1, cr: o.cr };
          return { im: o.shoot[k], flip: dx < 0, gun: 1, cr: o.cr };
        }
        const d = aa < 0.7 ? 'down' : aa > 2.4 ? 'up' : 'side',
          fr = mv ? Math.floor(t / 120 + (+e.lk || 0)) % 4 : 0;
        return { im: o.walk[d][fr], flip: d === 'side' ? dx < 0 : false, gun: d === 'up' ? -1 : 1, cr: o.cr };
      },
      ready: i => !!spots[i],
    };
  })();

  const rushPicture = (i, mood) => {
    if (typeof CH === 'undefined' || !CH.npc || !CH.svgFull) return null;
    const v = (window.C3D && C3D.ver) || 0;
    const ch = rivalLooks[i] || (rivalLooks[i] = CH.npc(301 + RIVAL_NUMBERS[i % 6] * 7, { hat: 0, gl: 0, hacc: 0 }));
    const k = i + '|' + mood;
    let o = rivalFrames[k] || (rivalFrames[k] = {});
    const ok = e => e && e.complete && e.naturalWidth;
    if (!o.n || o.v !== v) {
      o.v = v;
      const image = new Image();
      attempt(() => {
        const vb = CH.vb(ch, mood);
        image._h = vb[1];
        image.src =
          'data:image/svg+xml;charset=utf-8,' +
          encodeURIComponent(CH.svgFull(ch, mood).replace('<svg ', '<svg width="200" height="' + image._h + '" '));
      });
      o.n = image;
    }
    if (ok(o.n)) o.c = o.n;
    return ok(o.c) ? o.c : null;
  };
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16),
      m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')';
  };
  const splat = (ctx, x, y, random, col, seed) => {
    const T = window.tintedSprite && tintedSprite('paint3', col);
    if (T) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(seed * 2.4);
      ctx.scale(Math.sin(seed * 5) < 0 ? -1 : 1, 0.82 + 0.3 * Math.abs(Math.sin(seed * 9)));
      const w = random * (2.3 + 0.7 * Math.abs(Math.cos(seed * 7)));
      ctx.drawImage(T, -w / 2, ((-w / 2) * T.height) / T.width, w, (w * T.height) / T.width);
      ctx.restore();
      return;
    }
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, random * 0.6, 0, 7);
    ctx.fill();
    for (let i = 0; i < 7; i++) {
      const a = seed * 3 + i * 0.9,
        d = random * (0.5 + ((i * 37) % 10) / 22);
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, random * (0.14 + ((i * 53) % 10) / 60), 0, 7);
      ctx.fill();
    }
  };
  /* modelled bunkers by footprint + a turf picture drawn once; the old drawings stay as the fallback */
  const RUSH_BUNKERS = {
      '16x7': ['pr_a', 17, 0.4],
      '7x13': ['pr_b', 8, 0.6],
      '20x6': ['pr_c', 21, 0.4],
      '9x9': ['pb_pyr', 11.6, 1.2],
      '6x6': ['pb_can', 7, 1],
    },
    PRO = {};
  const rushArt = n => {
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
  const rushTurf = height => {
    const h = Math.round((height - 21) * 8);
    if (PRO._t && PRO._t.height === h) return PRO._t;
    const canvas = (PRO._t = document.createElement('canvas'));
    canvas.width = 800;
    canvas.height = h;
    const ctx = canvas.getContext('2d'),
      n = 12,
      bandHeight = h / n;
    let sd = 7;
    const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const gradient = ctx.createLinearGradient(0, i * bandHeight, 0, i * bandHeight + bandHeight);
      gradient.addColorStop(0, i % 2 ? '#45B257' : '#5CCB69');
      gradient.addColorStop(1, i % 2 ? '#3CA54E' : '#50BF5F');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, i * bandHeight, 800, bandHeight + 1);
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 2600; i++) {
      const x = random() * 800,
        y = random() * h,
        l = 4 + random() * 7,
        a = (random() - 0.5) * 5;
      ctx.strokeStyle = random() < 0.5 ? 'rgba(20,95,45,.20)' : 'rgba(190,255,170,.20)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + a, y - l);
      ctx.stroke();
    }
    /* soft lighter and darker patches, sun from the upper left */
    for (let i = 0; i < 40; i++) {
      const x = random() * 800,
        y = random() * h,
        r = 60 + random() * 130,
        soft = ctx.createRadialGradient(x, y, 0, x, y, r),
        tone = i % 2 ? '10,96,48' : '190,255,150';
      soft.addColorStop(0, `rgba(${tone},${0.07 + random() * 0.07})`);
      soft.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = soft;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const sun = ctx.createLinearGradient(0, 0, 800, h);
    sun.addColorStop(0, 'rgba(255,255,200,.18)');
    sun.addColorStop(0.5, 'rgba(255,255,200,0)');
    sun.addColorStop(1, 'rgba(0,60,50,.18)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, 800, h);
    /* the bunkers never move: their long soft shade is part of the grass */
    for (const b of BUNK(height))
      for (const grow of [2.2, 1.4, 0.7]) {
        ctx.fillStyle = 'rgba(0,54,30,.13)';
        ctx.beginPath();
        ctx.roundRect(
          (b.x - b.w / 2 - grow + 1.4) * 8,
          (b.y - b.h / 2 - 21 - grow + 2.4) * 8,
          (b.w + grow * 2) * 8,
          (b.h + grow * 2) * 8,
          (Math.min(b.w, b.h) * 0.4 + grow) * 8,
        );
        ctx.fill();
      }
    return canvas;
  };
  /* top-down arena. bunkers are rounded boxes [x,y,w,h,colour] in a mirrored layout */
  const BUNK = height => {
    const m = (height + 22) / 2,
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
  const isInBunker = (B, x, y, r) => B.some(b => Math.abs(x - b.x) < b.w / 2 + r && Math.abs(y - b.y) < b.h / 2 + r);
  const los = (blocks, x0, y0, x1, y1) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2);
    for (let i = 1; i < n; i++) {
      const k = i / n;
      if (isInBunker(blocks, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 0.4)) return false;
    }
    return true;
  };
  const moveCircle = (blocks, o, dx, dy, r, height) => {
    let nx = clamp(o.x + dx, r + 1, 99 - r);
    if (!isInBunker(blocks, nx, o.y, r)) o.x = nx;
    let ny = clamp(o.y + dy, 22 + r, height - 3 - r);
    if (!isInBunker(blocks, o.x, ny, r)) o.y = ny;
  };
  /* camera: world <-> screen (both in the 100-wide canvas units) */
  const PZ = () => 1.5,
    RUSH_TOP = 17;
  const rushCamera = state => {
    const Z = PZ();
    if (Z === 1) return { Z, x: 0, y: 0, X: v => v, Y: v => v, ix: v => v, iy: v => v };
    const camera = state.cam || (state.cam = { x: state.me.x, y: state.me.y - 14 }),
      hw = 50 / Z,
      vh = (state.H - RUSH_TOP) / Z,
      ox = clamp(camera.x, hw, 100 - hw) - hw,
      oy = clamp(camera.y, 10 + vh / 2, state.H - vh / 2) - vh / 2;
    return {
      Z,
      ox,
      oy,
      X: v => (v - ox) * Z,
      Y: v => RUSH_TOP + (v - oy) * Z,
      ix: v => v / Z + ox,
      iy: v => (v - RUSH_TOP) / Z + oy,
    };
  };
  const rushFollow = (state, dt) => {
    const me = state.me,
      aim = state.aj;
    let lx = 0,
      ly = -9;
    if (aim) {
      const dx = aim.x - aim.x0,
        dy = aim.y - aim.y0,
        distance = Math.hypot(dx, dy);
      if (distance > 2.5) {
        lx = (dx / distance) * 11;
        ly = (dy / distance) * 15;
      }
    }
    const camera = state.cam || (state.cam = { x: me.x, y: me.y - 9 }),
      k = 1 - Math.pow(0.02, dt);
    camera.x += (me.x + lx - camera.x) * k;
    camera.y += (me.y + ly - camera.y) * k;
  };
  const rushPopText = (state, txt, x, y, col, big) => {
    const m = rushCamera(state);
    arcPop(state, txt, clamp(m.X(x), 12, 88), clamp(m.Y(y), 22, state.H - 8), col, big);
  };
  /* paint that stays: every splat is put on the grass once */
  const rushFloor = state => {
    const h = Math.round((state.H - 21) * 8);
    let canvas = state.fl;
    if (!canvas || canvas.height !== h) {
      canvas = state.fl = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = h;
      for (const q of state.sp) q.d = 0;
    }
    const ctx = canvas.getContext('2d');
    for (const q of state.sp) {
      if (q.d || q.bk) continue;
      q.d = 1;
      ctx.setTransform(8, 0, 0, 6.6, q.x * 8, (q.y - 21) * 8);
      ctx.globalAlpha = 0.9;
      splat(ctx, 0, 0, q.r, q.col, q.seed);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return canvas;
  };
  /* the marker: body, barrel, paint hopper */
  const drawRushGun = (ctx, x, y, ax, ay, col, kick) => {
    const angle = Math.atan2(ay * 0.62, ax),
      f = ax < 0 ? -1 : 1;
    ctx.save();
    ctx.translate(x - ax * (kick || 0) * 0.9, y - ay * (kick || 0) * 0.6);
    ctx.rotate(angle);
    ctx.scale(0.86, f * 0.86);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 0.34;
    ctx.fillStyle = '#4A4F63';
    ctx.beginPath();
    ctx.roundRect(2.1, -0.45, 3, 0.85, 0.3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = lineColor;
    ctx.beginPath();
    ctx.roundRect(4.7, -0.6, 0.7, 1.15, 0.25);
    ctx.fill();
    ctx.fillStyle = '#3A3E50';
    ctx.beginPath();
    ctx.roundRect(0.1, 0.3, 0.95, 1.7, 0.3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(-0.7, -0.7, 3.1, 1.35, 0.45);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(0.7, -1.45, 1.25, 0.95, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.globalAlpha *= 0.85;
    ctx.beginPath();
    ctx.ellipse(0.7, -1.2, 1, 0.62, 0, 0, 7);
    ctx.fill();
    ctx.globalAlpha /= 0.85;
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath();
    ctx.ellipse(0.3, -1.85, 0.4, 0.22, -0.3, 0, 7);
    ctx.fill();
    ctx.restore();
  };
  /* the round starts after a short "Ready, go!", so nobody loses time finding the thumb sticks */
  const READY = 1.8;
  const moment = (state, word, note, opt) => {
    arcSign(state, word, note, opt);
    playEffect('note', { pitch: 1.2, vol: 0.6 });
    hitFeel('light');
  };
  const splatSign = (state, enemy, pts) => {
    if (enemy.cap) moment(state, 'Captain down!', `+${pts} and a power-up`, { rank: 2 });
    else if ([4, 7, 10, 15, 20].includes(state.combo))
      moment(
        state,
        `${state.combo} in a row!`,
        state.combo >= 10 ? 'Unstoppable' : state.combo >= 7 ? 'On fire' : 'Nice shooting',
      );
    const rival = state.passed ? null : arcRival();
    if (rival && state.score > rival.score) {
      state.passed = 1;
      moment(state, 'You are ahead!', `${rival.name} got ${rival.score.toLocaleString()}`, { rank: 3, ms: 1800 });
    }
  };
  const PUS = ['triple', 'shield', 'heart'];
  const drawPowerUpIcon = (ctx, k, x, y, r) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r, r);
    const col = k === 'heart' ? '#FF3B6B' : k === 'shield' ? '#2FA8FF' : '#8E4DFF';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = col;
    ctx.lineWidth = 0.22;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = col;
    if (k === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, 0.6);
      ctx.bezierCurveTo(-1, 0, -0.75, -0.75, 0, -0.25);
      ctx.bezierCurveTo(0.75, -0.75, 1, 0, 0, 0.6);
      ctx.fill();
    } else if (k === 'shield') {
      ctx.beginPath();
      ctx.moveTo(0, -0.62);
      ctx.lineTo(0.52, -0.4);
      ctx.quadraticCurveTo(0.52, 0.3, 0, 0.64);
      ctx.quadraticCurveTo(-0.52, 0.3, -0.52, -0.4);
      ctx.closePath();
      ctx.fill();
    } else
      for (const a of [-0.5, 0, 0.5]) {
        ctx.beginPath();
        ctx.arc(Math.sin(a) * 0.62, 0.12 - Math.cos(a) * 0.42, 0.23, 0, 7);
        ctx.fill();
      }
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath();
    ctx.ellipse(-0.45, -0.6, 0.24, 0.12, -0.6, 0, 7);
    ctx.fill();
    ctx.restore();
  };
  // the small field
  function plainField(ctx, state, newLook) {
    if (!newLook) {
      {
        const gradient = ctx.createLinearGradient(0, 0, 0, 22);
        gradient.addColorStop(0, '#1F6A43');
        gradient.addColorStop(1, '#2E8A52');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 100, 22);
        ctx.strokeStyle = 'rgba(255,255,255,.09)';
        ctx.lineWidth = 0.25;
        ctx.beginPath();
        for (let i = -8; i < 36; i++) {
          ctx.moveTo(i * 3, 0);
          ctx.lineTo(i * 3 + 22, 22);
          ctx.moveTo(i * 3 + 22, 0);
          ctx.lineTo(i * 3, 22);
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(8,60,34,.25)';
        ctx.fillRect(0, 20, 100, 2);
      }
    } else {
      const gradient = ctx.createLinearGradient(0, 8, 0, 22),
        zb = window.ArcadeScenery && ArcadeScenery.on.paint ? ArcadeScenery.bar(state, 1) : '';
      gradient.addColorStop(0, zb || '#2E8A52');
      gradient.addColorStop(1, zb || '#267A47');
      ctx.fillStyle = gradient;
      ctx.fillRect(-9, 0, 118, 21.6);
      ctx.strokeStyle = 'rgba(255,255,255,.10)';
      ctx.lineWidth = 0.25;
      ctx.beginPath();
      for (let i = -8; i < 36; i++) {
        ctx.moveTo(i * 3, 0);
        ctx.lineTo(i * 3 + 22, 22);
        ctx.moveTo(i * 3 + 22, 0);
        ctx.lineTo(i * 3, 22);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(8,60,34,.3)';
      ctx.fillRect(0, 19.6, 100, 2);
    }
  }
  // the big field
  function bigField(ctx, state, height, newLook) {
    if (newLook) {
      ctx.drawImage(rushFloor(state), 0, 21, 100, height - 21);
      for (const q of state.sp)
        if (!q.bk && q.t < 0.18) {
          ctx.save();
          ctx.translate(q.x, q.y);
          const z = 1.5 - q.t * 2.6;
          ctx.scale(z, z * 0.82);
          splat(ctx, 0, 0, q.r, q.col, q.seed);
          ctx.restore();
        }
      for (const u of state.pu) {
        const y = u.y - 2.6 - Math.abs(Math.sin(u.t * 3.2)) * 1.5,
          a = u.t > 7 ? (Math.sin(u.t * 16) > 0 ? 1 : 0.35) : 1,
          z = Math.min(1, u.t / 0.25);
        ctx.fillStyle = 'rgba(0,50,20,.3)';
        ctx.beginPath();
        ctx.ellipse(u.x, u.y + 0.8, 2.4, 0.9, 0, 0, 7);
        ctx.fill();
        ctx.globalAlpha = a;
        drawPowerUpIcon(ctx, u.k, u.x, y, 3 * z * (1 + 0.12 * Math.sin(Math.min(1, u.t / 0.5) * Math.PI)));
        ctx.globalAlpha = 1;
      }
    } else
      for (const q of state.sp) {
        ctx.globalAlpha = Math.min(0.9, 0.35 + Math.max(0, 1 - q.t) * 0.6);
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.scale(1, 0.8);
        splat(ctx, 0, 0, q.r, q.col, q.seed);
        ctx.restore();
      }
  }
  // blocks and players, the far ones first
  function fieldThings(ctx, state, t, { P: player, oc: paintColor, mc, W6, ys, big, gun }) {
    for (const o of ys) {
      if (o.b) {
        const block = o.b,
          x = block.x - block.w / 2,
          y = block.y - block.h / 2,
          lift = 3.2,
          A = RUSH_BUNKERS[block.w + 'x' + block.h],
          im = A && rushArt(A[0]);
        if (im) {
          const iw = A[1],
            ih = (iw * im.naturalHeight) / im.naturalWidth,
            by = block.y + block.h / 2 + A[2];
          ctx.fillStyle = 'rgba(0,50,20,.28)';
          ctx.beginPath();
          ctx.roundRect(x + 0.6, y + 1.4, block.w + 0.8, block.h, Math.min(block.w, block.h) * 0.42);
          ctx.fill();
          ctx.drawImage(im, block.x - iw / 2, by - ih, iw, ih);
          if (W6)
            for (const q of state.sp)
              if (q.bk === block) {
                ctx.save();
                ctx.globalAlpha = Math.min(0.95, (9 - q.t) * 0.6);
                const z = q.t < 0.15 ? 1.4 - q.t * 2.6 : 1;
                ctx.translate(clamp(q.x, x + 1.6, x + block.w - 1.6), clamp(q.y - 1.6, by - ih + 2.2, by - 1.8));
                ctx.scale(z * 0.62, z * 0.55);
                splat(ctx, 0, 0, q.r, q.col, q.seed);
                ctx.restore();
              }
          continue;
        }
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        ctx.beginPath();
        ctx.roundRect(x + 0.8, y + 1.2, block.w, block.h, 2.2);
        ctx.fill();
        ctx.fillStyle = shade(block.c, -0.3);
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.roundRect(x, y - lift + 2, block.w, block.h + lift - 2, 2.2);
        ctx.fill();
        ctx.stroke();
        const gradient = ctx.createLinearGradient(x, 0, x + block.w, 0);
        gradient.addColorStop(0, shade(block.c, 0.25));
        gradient.addColorStop(1, block.c);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y - lift, block.w, block.h, 2.2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.3)';
        ctx.beginPath();
        ctx.roundRect(x + 1.2, y - lift + 1, Math.max(1.5, block.w * 0.3), 1.3, 0.6);
        ctx.fill();
      } else if (o.e) {
        const enemy = o.e,
          a = enemy.out ? Math.max(0, 1 - enemy.out * 1.6) : 1;
        big(enemy.x, enemy.y);
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        ctx.beginPath();
        ctx.ellipse(enemy.x, enemy.y + 0.6, 3, 1.1, 0, 0, 7);
        ctx.fill();
        const pose = RUSH_MAP.pick(enemy, t);
        if (pose && pose.im) {
          ctx.strokeStyle = enemy.cap ? '#FFC83D' : paintColor;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.ellipse(enemy.x, enemy.y + 0.6, 4.2, 1.7, 0, 0, 7);
          ctx.stroke();
          const gn = () => {
            if (enemy.out) return;
            if (W6) {
              const q = enemy.ft ? Math.max(0, 1 - (performance.now() - enemy.ft) / 160) : 0;
              drawRushGun(
                ctx,
                enemy.x + (enemy.ax < 0 ? -1 : 1) * 1.5,
                enemy.y - 3.9,
                enemy.ax,
                enemy.ay,
                enemy.cap ? '#FFC83D' : paintColor,
                q,
              );
              return;
            }
            const sg = (enemy.ax || 0) < 0 ? -1 : 1,
              ex = sg * Math.max(Math.abs(enemy.ax || 0) * 3.4, 2.4),
              ey = (enemy.ay || 0) * 1.1,
              gx = enemy.x + sg * 1.1,
              gy = enemy.y - 4.4 + (enemy.ay || 0) * 0.4;
            ctx.lineCap = 'round';
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.lineTo(gx + ex, gy + ey);
            ctx.stroke();
            ctx.strokeStyle = enemy.cap ? '#FFC83D' : paintColor;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.lineTo(gx + ex * 0.95, gy + ey * 0.95);
            ctx.stroke();
            ctx.fillStyle = lineColor;
            ctx.beginPath();
            ctx.arc(gx + ex * 0.35, gy + ey * 0.35 - 1.1, 0.95, 0, 7);
            ctx.fill();
            ctx.fillStyle = enemy.cap ? '#FFC83D' : paintColor;
            ctx.beginPath();
            ctx.arc(gx + ex * 0.35, gy + ey * 0.35 - 1.1, 0.6, 0, 7);
            ctx.fill();
          };
          if (pose.gun < 0) gn();
          const crop = pose.cr,
            h = 10.5,
            w = (h * crop.w) / crop.h;
          ctx.save();
          ctx.translate(enemy.x, enemy.y + 1);
          if (pose.flip) ctx.scale(-1, 1);
          if (enemy.out) ctx.globalAlpha *= 1;
          const ly = pose.im._b ? Math.max(0, ((crop.y + crop.h - 2 - pose.im._b) * h) / crop.h) : 0;
          ctx.drawImage(pose.im, crop.x, crop.y, crop.w, crop.h, -w / 2, -h + ly, w, h);
          ctx.restore();
          if (pose.gun > 0) gn();
        } else {
          if (!enemy.out) {
            if (W6)
              drawRushGun(
                ctx,
                enemy.x + (enemy.ax < 0 ? -1 : 1) * 1.5,
                enemy.y - 3.9,
                enemy.ax,
                enemy.ay,
                enemy.cap ? '#FFC83D' : paintColor,
                0,
              );
            else gun(enemy.x, enemy.y, enemy.ax, enemy.ay);
          }
          const icon = rushPicture(enemy.lk || 0, enemy.out ? 'cry' : 'smug');
          if (icon) {
            ctx.strokeStyle = enemy.cap ? '#FFC83D' : paintColor;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.ellipse(enemy.x, enemy.y + 0.6, 4.2, 1.7, 0, 0, 7);
            ctx.stroke();
            const w = 9.5,
              h = (w * icon._h) / 200;
            ctx.save();
            ctx.translate(enemy.x, enemy.y + 1);
            if (enemy.out) ctx.rotate(enemy.out * 2);
            const bob = enemy.vx || enemy.vy ? Math.sin(t / 70 + enemy.x) * 0.4 : 0;
            {
              const b9 = window.figureBox ? figureBox(icon) : null,
                ly = b9 ? Math.max(0, ((icon._h - b9[1]) * w) / 200) : 0;
              ctx.drawImage(icon, -w / 2, -h + bob + ly, w, h);
            }
            ctx.restore();
          } else {
            const im = tinted('stand', enemy.cap ? '#FFC83D' : paintColor),
              hh = 9.5;
            if (im) {
              const w = (hh * im.width) / im.height;
              ctx.save();
              ctx.translate(enemy.x, enemy.y + 0.8);
              if (enemy.out) ctx.rotate(enemy.out * 2);
              const bob = enemy.vx || enemy.vy ? Math.sin(t / 70 + enemy.x) * 0.4 : 0;
              ctx.drawImage(im, -w * 0.42, -hh + bob, w, hh);
              ctx.restore();
            } else {
              ctx.fillStyle = paintColor;
              ctx.beginPath();
              ctx.arc(enemy.x, enemy.y - 3, 2.6, 0, 7);
              ctx.fill();
            }
          }
        }
        if (W6 && enemy.wd && !enemy.out) {
          const z = 1 + 0.18 * Math.sin(t / 45);
          ctx.save();
          ctx.translate(enemy.x + (enemy.cap ? 3.4 : 0), enemy.y - 12.4);
          ctx.scale(z, z);
          ctx.fillStyle = '#fff';
          ctx.strokeStyle = '#E0317D';
          ctx.lineWidth = 0.45;
          ctx.beginPath();
          ctx.arc(0, 0, 1.9, 0, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#E0317D';
          ctx.beginPath();
          ctx.roundRect(-0.38, -1.15, 0.76, 1.4, 0.3);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(0, 0.85, 0.42, 0, 7);
          ctx.fill();
          ctx.restore();
        }
        if (enemy.cap && !enemy.out) {
          ctx.fillStyle = '#FFD60A';
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = 0.3;
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const an = -Math.PI / 2 + (i * Math.PI) / 5,
              r = i % 2 ? 0.8 : 1.8;
            ctx.lineTo(enemy.x + Math.cos(an) * r, enemy.y - 11 + Math.sin(an) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      } else {
        big(player.x, player.y);
        ctx.fillStyle = 'rgba(0,0,0,.25)';
        ctx.beginPath();
        ctx.ellipse(player.x, player.y + 0.6, 3.2, 1.2, 0, 0, 7);
        ctx.fill();
        const pose =
          W6 &&
          RUSH_MAP.pick(
            {
              lk: 'me',
              vx: player.mv > 0.1 ? (player.x - (player.lx == null ? player.x : player.lx)) * 99 : 0,
              vy: player.mv > 0.1 ? (player.y - (player.ly == null ? player.y : player.ly)) * 99 : 0,
              ax: player.ax,
              ay: player.ay,
              ft: player.ft,
              out: state.lives <= 0 ? Math.min(0.9, state.t - (state.endT || state.t) + 0.01) : 0,
            },
            t,
          );
        const oh = !(player.inv > 0 && Math.floor(t / 90) % 2) || state.lives <= 0,
          g9 = () =>
            drawRushGun(
              ctx,
              player.x + (player.ax < 0 ? -1 : 1) * 1.5,
              player.y - 3.9,
              player.ax,
              player.ay,
              mc,
              player.ft ? Math.max(0, 1 - (performance.now() - player.ft) / 160) : 0,
            );
        if (pose && pose.im) {
          player.lx = player.x;
          player.ly = player.y;
          ctx.strokeStyle = mc;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.ellipse(player.x, player.y + 0.6, 4.2, 1.7, 0, 0, 7);
          ctx.stroke();
          if (oh) {
            if (pose.gun < 0) g9();
            const crop = pose.cr,
              h = 10.5,
              w = (h * crop.w) / crop.h,
              ly = pose.im._b ? Math.max(0, ((crop.y + crop.h - 2 - pose.im._b) * h) / crop.h) : 0;
            ctx.save();
            ctx.translate(player.x, player.y + 1);
            if (pose.flip) ctx.scale(-1, 1);
            ctx.drawImage(pose.im, crop.x, crop.y, crop.w, crop.h, -w / 2, -h + ly, w, h);
            ctx.restore();
            if (pose.gun > 0) g9();
          }
        } else {
          gun(player.x, player.y, player.ax, player.ay);
          if (oh) {
            const md = state.flash > 0 ? 'cry' : state.combo > 3 ? 'cheer' : 'happy',
              im = snowballKidPicture(me, md),
              figureBounds = im && window.figureBox ? figureBox(im) : null,
              by = player.y + 1 + (player.mv > 0.1 ? Math.sin(t / 70) * 0.4 : 0);
            if (figureBounds) {
              const k = 9.6 / (figureBounds[1] - figureBounds[0]);
              ctx.drawImage(im, player.x - 100 * k, by - figureBounds[1] * k, 200 * k, im._h * k);
            } else arcMe(ctx, player.x, by, 9.5, md);
          }
          ctx.strokeStyle = mc;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.ellipse(player.x, player.y + 0.6, 4.2, 1.7, 0, 0, 7);
          ctx.stroke();
        }
        if (state.sh) {
          ctx.globalAlpha = 0.8;
          const gradient = ctx.createRadialGradient(player.x - 2, player.y - 7, 1, player.x, player.y - 4.4, 7);
          gradient.addColorStop(0, 'rgba(255,255,255,.55)');
          gradient.addColorStop(0.6, 'rgba(120,200,255,.16)');
          gradient.addColorStop(1, 'rgba(70,170,255,.6)');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(player.x, player.y - 4.4, 7, 0, 7);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        if (state.tri > 0) {
          ctx.strokeStyle = '#8E4DFF';
          ctx.lineWidth = 0.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.ellipse(player.x, player.y + 0.6, 5.6, 2.4, 0, -Math.PI / 2, -Math.PI / 2 + (6.283 * state.tri) / 7);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }
  // the paint balls in the air
  function paintBalls(ctx, state, oc, mc) {
    for (const ball of state.balls) {
      ctx.fillStyle = ball.mine ? mc : oc;
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 0.3;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y - 2.4, ball.mine ? 1.1 : 1.35, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.2)';
      ctx.beginPath();
      ctx.ellipse(ball.x, ball.y + 0.4, 1, 0.4, 0, 0, 7);
      ctx.fill();
    }
  }
  // the clock and the score
  function clock(ctx, state, W6) {
    if (W6) {
      const left = Math.max(0, Math.ceil(state.T - state.t)),
        low = left <= 10,
        beat = low && state.endT == null && (state.T - state.t) % 1 > 0.75 ? 1.14 : 1;
      ctx.save();
      ctx.translate(11, RUSH_TOP + 5);
      ctx.scale(beat, beat);
      ctx.fillStyle = low ? '#E0317D' : 'rgba(255,255,255,.92)';
      ctx.beginPath();
      ctx.roundRect(-9, -3.9, 18, 7.8, 3.9);
      ctx.fill();
      ctx.font = golfFont(5, 800);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = low ? '#fff' : '#2A2D3A';
      ctx.fillText(`${left}s`, 0, 0.3);
      ctx.restore();
    }
  }
  // your hearts
  function hearts(ctx, state, W6) {
    /* hud */ for (let i = 0; i < 3; i++) {
      const hx = 84 + i * 5,
        hy = W6 ? RUSH_TOP + 4.4 : 17;
      if (W6 && !i) {
        ctx.fillStyle = 'rgba(255,255,255,.88)';
        ctx.beginPath();
        ctx.roundRect(79.6, RUSH_TOP + 1.2, 18.8, 6.2, 3.1);
        ctx.fill();
      }
      ctx.fillStyle = i < state.lives ? '#FF3B5C' : W6 ? 'rgba(42,32,53,.16)' : 'rgba(0,0,0,.3)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 1.7);
      ctx.bezierCurveTo(hx - 2.8, hy, hx - 2.1, hy - 2.1, hx, hy - 0.7);
      ctx.bezierCurveTo(hx + 2.1, hy - 2.1, hx + 2.8, hy, hx, hy + 1.7);
      ctx.fill();
    }
  }
  // the two thumb sticks
  function thumbSticks(ctx, state, { H, P, mc, W6, M }) {
    const stick = (j, col) => {
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(j.x0, j.y0, 11, 0, 7);
      ctx.stroke();
      const dx = j.x - j.x0,
        dy = j.y - j.y0,
        distance = Math.hypot(dx, dy) || 1,
        k = Math.min(11, distance) / distance;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(j.x0 + dx * k, j.y0 + dy * k, 4.2, 0, 7);
      ctx.fill();
    };
    if (state.js) stick(state.js, 'rgba(255,255,255,.55)');
    if (state.aj) {
      stick(state.aj, 'rgba(255,90,120,.7)');
      const dx = state.aj.x - state.aj.x0,
        dy = state.aj.y - state.aj.y0,
        distance = Math.hypot(dx, dy);
      if (distance > 2.5) {
        ctx.save();
        ctx.setLineDash([1.4, 1.2]);
        ctx.strokeStyle = mc;
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 0.6;
        ctx.lineCap = 'round';
        if (W6) ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(M.X(P.x + (dx / distance) * 6), M.Y(P.y - 3.9 + (dy / distance) * 6));
        ctx.lineTo(M.X(P.x + (dx / distance) * 34), M.Y(P.y - 3.9 + (dy / distance) * 34));
        ctx.stroke();
        ctx.restore();
      }
    }
    if (state.t < 6 && !state.hits) {
      const al = Math.min(1, (6 - state.t) / 1.2) * 0.5;
      ctx.globalAlpha = al;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 0.6;
      for (const [x, lab] of [
        [22, 'RUN'],
        [78, 'SHOOT'],
      ]) {
        ctx.beginPath();
        ctx.arc(x, H - 18, 10, 0, 7);
        ctx.stroke();
        ctx.font = golfFont(3.2, 900);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = Math.min(1, al * 2);
        ctx.fillText(lab, x, H - 17);
        ctx.globalAlpha = al;
      }
      ctx.globalAlpha = 1;
    }
  }
  // the word at the end
  function lastWord(ctx, state, height, newLook) {
    if (newLook && state.endT != null) {
      const progress = clamp((state.t - state.endT) / 0.22, 0, 1),
        z = 1.7 - 0.7 * progress;
      ctx.save();
      ctx.globalAlpha = progress;
      ctx.translate(50, height * 0.42);
      ctx.scale(z, z);
      ctx.rotate(-0.03);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#E0317D';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-36, -15, 72, 36, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E0317D';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = golfFont(12, 900);
      ctx.fillText(state.lives > 0 ? 'Time!' : 'Splatted!', 0, -5);
      ctx.fillStyle = '#2A2D3A';
      ctx.font = golfFont(5.4, 700);
      ctx.fillText(`${state.hits} ${state.hits === 1 ? 'splat' : 'splats'}`, 0, 6);
      ctx.fillText(
        state.bestRun > 1 ? `Best run ${state.bestRun} in a row` : `${Math.round(state.score)} points`,
        0,
        13,
      );
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }
  arcDefine('paintrush', {
    title: 'Paintball Rush',
    blurb: 'Top-down paintball. Splat them before they splat you.',
    c1: '#3DBE6B',
    c2: '#1E7A47',
    how: 'Two thumbs: left side of the screen runs, right side shoots. Drag your right thumb to aim and keep it down to keep firing. Tap SHOOT to fire at the nearest player, or tap a spot to shoot there. Hide behind the bunkers, and grab what captains drop. 75 seconds, 3 lives.',
    rules: [
      'Most points wins',
      'Left thumb (left half of the screen): drag to run.',
      'Right thumb (right half): drag to aim, hold to keep firing. Hold still to fire at the nearest player you can see. Tap SHOOT for one shot at the nearest player, or tap a spot to shoot there. You shoot faster standing still.',
      'Bunkers block paint. Their captain takes two hits and is worth more.',
      'Knock out a captain (gold ring) and a power-up drops: triple shot, shield or an extra heart.',
      'Three hits on you and the round is over.',
    ],
    icon: arcadeIcon(
      '#3DBE6B',
      '<circle cx="14" cy="16" r="8" fill="#FF2D87"/><circle cx="24" cy="12" r="3" fill="#FF2D87"/><circle cx="9" cy="26" r="2.4" fill="#FF2D87"/><circle cx="26" cy="25" r="6" fill="#1F6BFF"/><circle cx="31" cy="17" r="2" fill="#1F6BFF"/>',
    ),
    init(state) {
      attempt(() => {
        RUSH_MAP.get('me');
        for (let i = 0; i < 6; i++) {
          RUSH_MAP.get(i);
          rushPicture(i, 'smug');
        }
      });
      state.T = 75;
      state.lives = 3;
      state.B = BUNK(state.H);
      state.me = { x: 50, y: state.H - 12, vx: 0, vy: 0, cd: 0.6, inv: 0, ax: 0, ay: -1, mv: 0 };
      state.en = [];
      state.balls = [];
      state.sp = [];
      state.combo = 0;
      state.hits = 0;
      state.next = 0.4;
      state.n = 0;
      state.js = null;
      state.flash = 0;
      state.pu = [];
      state.pn = 0;
      state.tri = 0;
      state.sh = 0;
      state.shk = 0;
      state.me.lk = 'me';
      state.wait = ARS && ARS.gid === 'arcparty' ? 0 : READY;
      state.bestRun = 0;
      for (const k in RUSH_BUNKERS) rushArt(RUSH_BUNKERS[k][0]);
    },
    endMs: 1700,
    hud: state => `${state.hits} ${state.hits === 1 ? 'splat' : 'splats'}`,
    down(state, p) {},
    move(state, p) {},
    up(state, p) {},
    /* where to shoot to hit the nearest player: one in plain sight first, a little ahead of where they run */
    nearest(state) {
      const player = state.me;
      let best = null;
      for (const enemy of state.en) {
        if (enemy.out) continue;
        const far = Math.hypot(enemy.x - player.x, enemy.y - player.y),
          seen = los(state.B, player.x, player.y, enemy.x, enemy.y);
        if (far < 150 && (!best || (seen === best.seen ? far < best.far : seen))) best = { enemy, far, seen };
      }
      if (!best) return null;
      const lead = best.far / 95;
      return [best.enemy.x + (best.enemy.vx || 0) * lead, best.enemy.y + (best.enemy.vy || 0) * lead];
    },
    /* a quick tap: on the SHOOT corner it goes to the nearest player, anywhere else to that spot */
    tapShot(state, x, y) {
      const player = state.me,
        camera = rushCamera(state),
        spot = [camera.ix(x), camera.iy(y) + 3],
        onSomebody = state.en.some(enemy => !enemy.out && Math.hypot(enemy.x - spot[0], enemy.y - spot[1]) < 10),
        corner = y > state.H - 42 && !onSomebody,
        ahead = [player.x + (player.ax || 0) * 40, player.y + (player.ay ?? -1) * 40];
      this.fire(state, player, ...(corner ? this.nearest(state) || ahead : spot), true);
    },
    fire(state, o, tx, ty, mine) {
      const distance = Math.hypot(tx - o.x, ty - o.y) || 1,
        sp = mine ? 95 : 44;
      o.ax = (tx - o.x) / distance;
      o.ay = (ty - o.y) / distance;
      o.ft = performance.now();
      state.balls.push({ x: o.x + o.ax * 3, y: o.y + o.ay * 3, vx: o.ax * sp, vy: o.ay * sp, mine: !!mine, t: 0 });
      if (mine && state.tri > 0) {
        const angle = Math.atan2(o.ay, o.ax);
        for (const k of [-0.2, 0.2])
          state.balls.push({
            x: o.x + o.ax * 3,
            y: o.y + o.ay * 3,
            vx: Math.cos(angle + k) * sp,
            vy: Math.sin(angle + k) * sp,
            mine: true,
            t: 0,
          });
      }
      if (mine) o.cd = 0.3;
      playEffect('thwip', { vol: mine ? 0.45 : 0.25, pitch: mine ? 1.2 : 0.8 });
    },
    spawn(state) {
      const cap = !state.en.some(e => e.cap) && state.n % 3 === 0;
      state.n++;
      const x = 12 + state.rnd() * 76;
      state.en.push({
        lk: state.n % 6,
        x,
        y: 23,
        cap,
        hp: cap ? 2 : 1,
        cd: 1 + state.rnd(),
        wx: x,
        wy: 40 + state.rnd() * 30,
        wt: 0,
        ax: 0,
        ay: 1,
        st: 0,
      });
    },
    step(state, dt) {
      if (state.wait > 0) {
        // your own figure comes first, then "Ready?"
        if (state.wait === READY && !RUSH_MAP.ready('me') && (state.dressing = (state.dressing || 0) + dt) < 2) {
          state.t -= dt;
          rushFollow(state, dt);
          return;
        }
        if (state.wait === READY) arcSign(state, 'Ready?', 'Left thumb runs, right thumb shoots', { ms: 1200, y: 0.4 });
        state.wait -= dt;
        state.t -= dt;
        if (state.wait <= 0) moment(state, 'Go!', '', { rank: 2, ms: 700, y: 0.4 });
        rushFollow(state, dt);
        return;
      }
      if (state.t > state.T - 10 && !state.last10) {
        state.last10 = 1;
        moment(state, 'Last 10 seconds!', '', { rank: 2 });
      }
      if (state.t >= state.T || state.lives <= 0) {
        if (!state.endT) state.endT = state.t;
        if (state.t - state.endT > 0.9) state.over = true;
        return;
      }
      const blocks = state.B,
        height = state.H,
        player = state.me;
      /* me */ let mx = 0,
        my = 0;
      const j = state.js;
      if (j) {
        const dx = j.x - j.x0,
          dy = j.y - j.y0,
          distance = Math.hypot(dx, dy);
        if (distance > 2.5) {
          const k = Math.min(1, distance / 11) / distance;
          mx = dx * k;
          my = dy * k;
        }
      }
      player.mv = Math.hypot(mx, my);
      moveCircle(blocks, player, mx * 38 * dt, my * 38 * dt, 2.8, height);
      if (player.mv > 0.1) {
        player.fx = mx < 0 ? -1 : 1;
      }
      player.inv = Math.max(0, player.inv - dt);
      player.cd -= dt * (player.mv < 0.1 ? 1.6 : 1);
      state.flash = Math.max(0, state.flash - dt);
      const aim = state.aj;
      if (aim && player.cd <= 0) {
        let tx = null,
          ty = null;
        const adx = aim.x - aim.x0,
          ady = aim.y - aim.y0,
          distance = Math.hypot(adx, ady);
        if (distance > 2.5) {
          const ux = adx / distance,
            uy = ady / distance;
          let best = null,
            bc = Math.cos((14 * Math.PI) / 180);
          for (const enemy of state.en) {
            if (enemy.out) continue;
            const ex = enemy.x - player.x,
              ey = enemy.y - player.y,
              distance = Math.hypot(ex, ey) || 1,
              cs = (ex * ux + ey * uy) / distance;
            if (cs > bc && distance < 150 && los(blocks, player.x, player.y, enemy.x, enemy.y)) {
              bc = cs;
              best = enemy;
            }
          }
          if (best) {
            const lead = Math.hypot(best.x - player.x, best.y - player.y) / 95;
            tx = best.x + (best.vx || 0) * lead;
            ty = best.y + (best.vy || 0) * lead;
          } else {
            tx = player.x + ux * 40;
            ty = player.y + uy * 40;
          }
        } else if (performance.now() - aim.t > 260) {
          const near = this.nearest(state);
          if (near) [tx, ty] = near;
        }
        if (tx != null) {
          this.fire(state, player, tx, ty, true);
          player.cd = 0.24;
        }
      }
      // them
      state.next -= dt;
      const lv = Math.min(1, state.t / 60),
        want = state.t < 6 ? 2 : state.t < 30 ? 3 : 4;
      if (state.next <= 0 && state.en.filter(e => !e.out).length < want) {
        this.spawn(state);
        state.next = 1.2 - lv * 0.5;
      }
      for (const enemy of state.en) {
        if (enemy.out) {
          enemy.out += dt;
          continue;
        }
        enemy.wt -= dt;
        const distance = Math.hypot(enemy.wx - enemy.x, enemy.wy - enemy.y);
        if (distance < 2 || enemy.wt <= 0) {
          const block = blocks[Math.floor(state.rnd() * blocks.length)],
            side = state.rnd() < 0.5 ? -1 : 1;
          enemy.wx = clamp(block.x + side * (block.w / 2 + 5), 6, 94);
          enemy.wy = clamp(
            block.y + (state.rnd() - 0.5) * 10 - (state.rnd() < 0.6 ? block.h / 2 + 4 : 0),
            26,
            height - 30,
          );
          enemy.wt = 2 + state.rnd() * 2.5;
          enemy.st = 0.5 + state.rnd() * 0.9;
        }
        if (enemy.st > 0 && distance < 2.5) {
          enemy.st -= dt;
          enemy.vx = enemy.vy = 0;
        } else {
          const sp = (enemy.cap ? 21 : 17) + lv * 5;
          enemy.vx = ((enemy.wx - enemy.x) / (distance || 1)) * sp;
          enemy.vy = ((enemy.wy - enemy.y) / (distance || 1)) * sp;
          moveCircle(blocks, enemy, enemy.vx * dt, enemy.vy * dt, 2.6, height);
        }
        enemy.cd -= dt;
        const dp = Math.hypot(player.x - enemy.x, player.y - enemy.y);
        if (enemy.cd <= 0) {
          if (dp < 75 && los(blocks, enemy.x, enemy.y, player.x, player.y)) {
            if (!enemy.wd) {
              enemy.wd = 1;
              enemy.cd = 0.36;
              enemy.ax = (player.x - enemy.x) / (dp || 1);
              enemy.ay = (player.y - enemy.y) / (dp || 1);
              continue;
            }
            enemy.wd = 0;

            const er = (1 - lv * 0.4) * 19;
            this.fire(state, enemy, player.x + (state.rnd() - 0.5) * er, player.y + (state.rnd() - 0.5) * er, false);
            enemy.cd = 2.8 - lv * 0.7 + state.rnd() * 0.8;
          } else {
            enemy.cd = 0.3;
            enemy.wd = 0;
          }
        }
      }

      rushFollow(state, dt);
      state.tri = Math.max(0, state.tri - dt);
      state.shk = Math.max(0, state.shk - dt);
      for (const u of state.pu) {
        u.t += dt;
        if (u.t > 9) u.x = -99;
        else if (u.t > 0.35 && Math.hypot(u.x - player.x, u.y - player.y) < 6) {
          u.x = -99;
          state.pw = state.t;
          if (u.k === 'heart' && state.lives < 3) {
            state.lives++;
            arcSign(state, 'Extra life!');
          } else if (u.k === 'shield') {
            state.sh = 1;
            arcSign(state, 'Shield!', 'Blocks one hit');
          } else {
            state.tri = 7;
            arcSign(state, 'Triple shot!', '7 seconds');
          }
          playEffect('note', { pitch: 1.4 });
          hitFeel('light');
        }
      }
      state.pu = state.pu.filter(u => u.x > -9);

      state.en = state.en.filter(e => !(e.out > 1));
      // paint
      for (const ball of state.balls) {
        ball.t += dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        const col = ball.mine ? PLAYER_COLORS[me] : PLAYER_COLORS[other(me)];
        if (
          isInBunker(blocks, ball.x, ball.y, 0.3) ||
          ball.x < 0 ||
          ball.x > 100 ||
          ball.y < 21 ||
          ball.y > height - 2 ||
          ball.t > 1.6
        ) {
          ball.dead = 1;
          state.sp.push({
            x: ball.x,
            y: ball.y,
            r: 2.4,
            col,
            seed: ball.x + ball.y,
            t: 0,
            bk: blocks.find(block => isInBunker([block], ball.x, ball.y, 0.3)) || null,
          });
          continue;
        }
        if (ball.mine) {
          for (const enemy of state.en) {
            if (enemy.out) continue;
            if (Math.hypot(enemy.x - ball.x, enemy.y - 1 - ball.y) < 3.6) {
              ball.dead = 1;
              enemy.hp--;
              state.sp.push({ x: enemy.x, y: enemy.y, r: 3.4, col, seed: enemy.x, t: 0 });
              if (enemy.hp <= 0) {
                enemy.out = 0.001;
                state.combo++;
                state.hits++;
                state.bestRun = Math.max(state.bestRun, state.combo);
                const pts = (enemy.cap ? 250 : 100) + Math.min(8, state.combo - 1) * 20;
                state.score += pts;
                rushPopText(state, '+' + pts, enemy.x, enemy.y - 12, '#fff', true);
                splatSign(state, enemy, pts);

                for (let q = 0; q < 4; q++)
                  state.sp.push({
                    x: enemy.x + Math.cos(q * 1.6 + enemy.x) * 4.2,
                    y: enemy.y + Math.sin(q * 1.6 + enemy.x) * 3.2,
                    r: 1.1 + q * 0.25,
                    col,
                    seed: enemy.x + q,
                    t: 0,
                  });
                if (enemy.cap)
                  state.pu.push({
                    x: clamp(enemy.x, 8, 92),
                    y: clamp(enemy.y, 28, height - 12),
                    k: PUS[state.pn++ % 3],
                    t: 0,
                  });

                playEffect('pop');
                hitFeel('light');
              } else {
                rushPopText(state, 'ONE MORE!', enemy.x, enemy.y - 12, '#fff');
                playEffect('tick');
              }
              break;
            }
          }
        } else if (player.inv <= 0 && Math.hypot(player.x - ball.x, player.y - 1 - ball.y) < 3.2) {
          ball.dead = 1;
          if (state.sh) {
            state.sh = 0;
            player.inv = 1;
            state.shk = 0.2;
            rushPopText(state, 'BLOCKED!', player.x, player.y - 12, '#BFE4FF', true);
            playEffect('clank', { vol: 0.5 });
            continue;
          }
          state.shk = 0.35;
          state.lives--;
          state.combo = 0;
          player.inv = 2.2;
          state.flash = 0.4;
          state.sp.push({ x: player.x, y: player.y, r: 4, col, seed: player.x, t: 0 });
          if (state.lives > 0)
            arcSign(state, 'Splat!', state.lives === 1 ? 'Last life, take cover' : '2 lives left', { rank: 2 });
          playEffect('clank');
          hitFeel('heavy');
        }
      }
      state.balls = state.balls.filter(ball => !ball.dead);
      if (state.sp.length > 46) state.sp.splice(0, state.sp.length - 46);
      state.sp = state.sp.filter(q => (q.bk ? q.t < 9 : q.t < 0.3 || !q.d));
      state.sp.forEach(q => (q.t += dt));
    },
    draw(ctx, state, t) {
      const height = state.H,
        blocks = state.B,
        player = state.me,
        oc = PLAYER_COLORS[other(me)],
        mc = PLAYER_COLORS[me],
        newLook = true,
        camera = rushCamera(state);
      if (newLook) {
        ctx.save();
        if (state.shk > 0) ctx.translate((Math.random() - 0.5) * state.shk * 7, (Math.random() - 0.5) * state.shk * 7);
        ctx.translate(-camera.ox * camera.Z, RUSH_TOP - camera.oy * camera.Z);
        ctx.scale(camera.Z, camera.Z);
      }
      // field
      ctx.fillStyle = '#57B04A';
      ctx.fillRect(0, 0, 100, height);
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 ? '#5DB850' : '#52A845';
        ctx.fillRect(0, 21 + (i * (height - 21)) / 12, 100, (height - 21) / 12 + 0.2);
      }

      if (window.ArcadeScenery && ArcadeScenery.on.paint) ArcadeScenery.turf(ctx, state, t, height, rushTurf);
      else ctx.drawImage(rushTurf(height), 0, 21, 100, height - 21);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#C9306F';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(1.4, 23.2, 97.2, height - 25.6);
      ctx.strokeStyle = '#FF7DB0';
      ctx.lineWidth = 1.3;
      ctx.strokeRect(1.4, 22.7, 97.2, height - 25.6);
      ctx.strokeStyle = 'rgba(255,255,255,.65)';
      ctx.lineWidth = 0.3;
      ctx.strokeRect(1.2, 22.4, 97.4, height - 25.4);

      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 0.5;

      ctx.beginPath();
      ctx.moveTo(2.5, (height + 22) / 2);
      ctx.lineTo(97.5, (height + 22) / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(50, (height + 22) / 2, 11, 0, 7);
      ctx.stroke();
      plainField(ctx, state, newLook);
      bigField(ctx, state, height, newLook);
      ctx.globalAlpha = 1;
      const sprites = [];
      for (const block of blocks) sprites.push({ y: block.y + block.h / 2, b: block });
      for (const enemy of state.en) sprites.push({ y: enemy.y, e: enemy });
      sprites.push({ y: player.y, p: 1 });
      sprites.sort((a, b) => a.y - b.y);
      const K4 = 1.5,
        big = (x, y) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(K4, K4);
          ctx.translate(-x, -y);
        };
      const gun = (x, y, ax, ay) => {
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + ax * 1.5, y - 3.2 + ay * 1.5);
        ctx.lineTo(x + ax * 5, y - 3.2 + ay * 5);
        ctx.stroke();
        ctx.strokeStyle = '#C9CEDA';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(x + ax * 1.5, y - 3.2 + ay * 1.5);
        ctx.lineTo(x + ax * 4.8, y - 3.2 + ay * 4.8);
        ctx.stroke();
      };
      fieldThings(ctx, state, t, { P: player, oc, mc, W6: newLook, ys: sprites, big, gun });
      paintBalls(ctx, state, oc, mc);
      if (newLook) {
        ctx.restore();
        // rivals you can't see: an arrow at the edge
        for (const enemy of state.en) {
          if (enemy.out) continue;
          const x = camera.X(enemy.x),
            y = camera.Y(enemy.y - 5);
          if (x > -1 && x < 101 && y > RUSH_TOP && y < height) continue;
          const px = clamp(x, 5, 95),
            py = clamp(y, RUSH_TOP + 7, height - 7),
            angle = Math.atan2(y - py, x - px);
          ctx.save();
          ctx.translate(px, py);
          ctx.fillStyle = enemy.cap ? '#FFC83D' : oc;
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 0.7;
          ctx.lineJoin = 'round';
          const z = enemy.wd ? 1.25 + 0.2 * Math.sin(t / 45) : 1;
          ctx.scale(z, z);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(3.2, 0);
          ctx.lineTo(-1.8, -2.6);
          ctx.lineTo(-0.7, 0);
          ctx.lineTo(-1.8, 2.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        const paint = window.ArcadeScenery && ArcadeScenery.on.paint;
        if (paint) ArcadeScenery.air(ctx, state, t, RUSH_TOP);
        const gradient = ctx.createLinearGradient(0, 0, 0, RUSH_TOP);
        gradient.addColorStop(0, paint ? ArcadeScenery.bar(state, 0) : '#1F6A43');
        gradient.addColorStop(1, paint ? ArcadeScenery.bar(state, 1) : '#2E8A52');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 100, RUSH_TOP);
        ctx.fillStyle = 'rgba(255,255,255,.28)';
        ctx.fillRect(0, RUSH_TOP - 0.35, 100, 0.35);
        const g2 = ctx.createLinearGradient(0, RUSH_TOP, 0, RUSH_TOP + 3);
        g2.addColorStop(0, 'rgba(0,50,25,.28)');
        g2.addColorStop(1, 'rgba(0,50,25,0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, RUSH_TOP, 100, 3);
      }
      clock(ctx, state, newLook);
      hearts(ctx, state, newLook);
      thumbSticks(ctx, state, { H: height, P: player, mc, W6: newLook, M: camera });
      if (state.flash > 0) {
        ctx.fillStyle = 'rgba(255,60,90,' + state.flash * 0.5 + ')';
        ctx.fillRect(0, 0, 100, height);
      }
      lastWord(ctx, state, height, newLook);
    },
  });
  /*
   * two thumbs on the Paintball canvas. Left half = run stick (S.js), right half = aim stick (S.aj).
   * Tracks each finger by pointerId.
   */
  (function () {
    const P = {};
    const gp = event => {
      const target = event.target,
        rect = target.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * 100,
        y: ((event.clientY - rect.top) / rect.height) * ARS.H,
      };
    };
    const ok = e => ARS && ARS.key === 'paintrush' && ARS.S && !ARS.S.over && e.target && e.target.id === 'arccv';
    document.addEventListener(
      'pointerdown',
      event => {
        if (!ok(event)) return;
        const S = ARS.S,
          p = gp(event),
          side = p.x < 50 ? 'js' : 'aj';
        if (S[side]) return;
        S[side] = { id: event.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y, t: performance.now(), mv: 0 };
        P[event.pointerId] = side;
      },
      true,
    );
    document.addEventListener(
      'pointermove',
      event => {
        const side = P[event.pointerId];
        if (!side || !ARS || !ARS.S) return;
        const j = ARS.S[side];
        if (!j || j.id !== event.pointerId) return;
        const p = gp(event);
        j.x = p.x;
        j.y = p.y;
        const reach = Math.hypot(p.x - j.x0, p.y - j.y0);
        j.mv = Math.max(j.mv, reach);
        // the stick follows a thumb that slides away, so turning round is always one short move
        if (reach > 14) {
          j.x0 += ((p.x - j.x0) * (reach - 14)) / reach;
          j.y0 += ((p.y - j.y0) * (reach - 14)) / reach;
        }
      },
      true,
    );
    const onRelease = event => {
      const side = P[event.pointerId];
      delete P[event.pointerId];
      if (!side || !ARS || !ARS.S) return;
      const state = ARS.S,
        j = state[side];
      if (!j || j.id !== event.pointerId) return;
      state[side] = null;
      if (side === 'aj' && j.mv < 3 && performance.now() - j.t < 260 && !state.over && ARC.paintrush)
        ARC.paintrush.tapShot(state, j.x0, j.y0);
    };
    document.addEventListener('pointerup', onRelease, true);
    document.addEventListener('pointercancel', onRelease, true);
  })();
})();
