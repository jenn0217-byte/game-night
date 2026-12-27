/*
 * Four tracks, each with its own road shape, ground colours, sky and time of day, roadside scenery
 * and music speed: - Sunny Circuit (the original, unchanged), Sunset Beach (long beach run, palms,
 * sunset sky), Moonlight City (night, neon kerbs, buildings and street lamps, tight 90-degree
 * corners, an underpass), Snowy Peaks (snow, snowy pines and snowmen, big climbs and drops, a
 * snow-shed tunnel). - TRACK chip during the countdown (practice and solo): tap to change track, the
 * race restarts on it. Saved on the phone. - Score turns against the other player: the track comes
 * from the game, so both play the same one. - Live race: the host's track is used (the host's saved
 * choice).
 */
(function () {
  const K = {};
  window.KartTracks = K;
  let E = null;
  const LS = 'gn-kart-trk';
  const T = (K.TRACKS = [
    { id: 'sunny', n: 'Sunny Circuit', bpm: 138 },
    {
      id: 'beach',
      n: 'Sunset Beach',
      bpm: 128,
      T: [860, 900],
      B: [300, 780],
      fog: [255, 214, 186],
      map: {
        '#4FB847': '#7CC85A',
        '#6CD25C': '#93D46A',
        '#46A940': '#6DBE52',
        '#5EC352': '#85CB60',
        '#565C74': '#5F5C72',
        '#626982': '#6A677E',
        '#5C6279': '#66637A',
        '#686F88': '#726E86',
      },
      sky: ['#FF8A5B', '#FFB36B', '#FFE2A8'],
      sun: 'rgba(255,214,140,',
      hill: ['#E8A3A0', '#D98C9A'],
    },
    {
      id: 'city',
      n: 'Moonlight City',
      bpm: 150,
      T: [600, 740],
      B: [1, 0],
      fog: [34, 30, 70],
      night: 1,
      map: {
        '#4FB847': '#272B42',
        '#6CD25C': '#2E3350',
        '#46A940': '#23273C',
        '#5EC352': '#2A2E47',
        '#E9D49A': '#5B6080',
        '#F0DDA8': '#666B8C',
        '#E8394B': '#FF3DA8',
        '#FFFFFF': '#3DE0FF',
        '#3A3D4E': '#12131C',
        '#565C74': '#34374C',
        '#626982': '#3B3E55',
        '#5C6279': '#393C52',
        '#686F88': '#40435B',
        '#F4F4F4': '#FFE36B',
        '#3E3552': '#1E1B33',
        '#463C5C': '#24203B',
      },
      sky: ['#0B0B2B', '#1E1A55', '#4A3A8A'],
      hill: ['#2A2660', '#221E52'],
    },
    {
      id: 'snow',
      n: 'Snowy Peaks',
      bpm: 132,
      T: [520, 610],
      B: [1, 0],
      fog: [230, 238, 250],
      map: {
        '#4FB847': '#E4EEF8',
        '#6CD25C': '#F4F8FD',
        '#46A940': '#D6E3F1',
        '#5EC352': '#E9F1FA',
        '#E9D49A': '#BFD0E3',
        '#F0DDA8': '#CCDAEA',
        '#565C74': '#5A6380',
        '#626982': '#646D8A',
        '#5C6279': '#606A87',
        '#686F88': '#6B7592',
      },
      sky: ['#7FB2F0', '#B9D7F7', '#EEF6FF'],
      hill: ['#FFFFFF', '#DDE8F6'],
    },
  ]);
  K.env = e => {
    E = e;
  };
  K.cur = T[0];
  K.saved = () => {
    try {
      const v = localStorage.getItem(LS);
      return v === 'random' || T.find(t => t.id === v) ? v : 'sunny';
    } catch (_) {
      return 'sunny';
    }
  };
  K.save = id => {
    try {
      localStorage.setItem(LS, id);
    } catch (e) {
      report(e);
    }
  };
  /* which track this race uses */
  K.pick = S => {
    const A = E.ars && E.ars();
    if (A && A.kl && A.kl.trk && A.kl.trk !== 'random') return A.kl.trk;
    if (A && A.kl && A.kl.trk === 'random') return T[(A.seed >>> 3) % T.length].id;
    if (A && A.counts) return T[(A.seed >>> 3) % T.length].id;
    const v = K.saved();
    return v === 'random' ? T[Math.floor(Math.random() * T.length)].id : v;
  };
  K.canPick = S => {
    const A = E.ars && E.ars();
    return !(A && (A.counts || A.kl)) && !(S && S.gp);
  };
  /* before the track is built */
  K.pre = S => {
    const id = S.trkId || K.pick(S);
    S.trkId = id;
    const t = (K.cur = T.find(x => x.id === id) || T[0]);
    const KX = E.KX;
    if (!K.d0) K.d0 = { T0: KX.T0, T1: KX.T1, B0: KX.B0, B1: KX.B1, fog: E.FOG.slice() };
    KX.T0 = t.T ? t.T[0] : K.d0.T0;
    KX.T1 = t.T ? t.T[1] : K.d0.T1;
    KX.B0 = t.B ? t.B[0] : K.d0.B0;
    KX.B1 = t.B ? t.B[1] : K.d0.B1;
    const f = t.fog || K.d0.fog;
    E.FOG[0] = f[0];
    E.FOG[1] = f[1];
    E.FOG[2] = f[2];
    for (const k in E.FC) delete E.FC[k];
    E.ART.sky = null;
    K.sprites();
  };
  K.col = h => {
    const m = K.cur.map;
    return (m && m[h]) || h;
  };
  /* road shapes: road(enter, hold, leave, curve, hill) */
  K.layout = (road, last, SEG) => {
    const id = K.cur.id;
    if (id === 'beach') {
      road(0, 40, 0, 0, 0);
      road(30, 60, 30, -3, 0);
      road(20, 60, 20, 0, 6);
      road(25, 50, 25, 4, -6);
      road(15, 40, 15, -2, 0);
      road(30, 100, 30, 0, 0);
      road(25, 60, 25, 5, 4);
      road(20, 40, 20, -5, -4);
      road(20, 60, 20, 2, 0);
      road(30, 50, 30, -3, 8);
      road(25, 50, 25, 0, -last() / SEG);
      return true;
    }
    if (id === 'city') {
      road(0, 40, 0, 0, 0);
      road(10, 30, 10, 6, 0);
      road(10, 60, 10, 0, 0);
      road(10, 30, 10, -6, 0);
      road(15, 40, 15, 0, 12);
      road(15, 40, 15, 0, -12);
      road(10, 30, 10, 6, 0);
      road(10, 80, 10, 0, 0);
      road(10, 30, 10, 6, 0);
      road(10, 40, 10, -4, 0);
      road(10, 30, 10, 6, 0);
      road(20, 100, 20, 0, 0);
      road(10, 30, 10, -6, 0);
      road(10, 60, 10, 4, 6);
      road(10, 30, 10, 6, -6);
      road(20, 60, 20, 0, -last() / SEG);
      return true;
    }
    if (id === 'snow') {
      road(0, 40, 0, 0, 0);
      road(25, 50, 25, 3, 20);
      road(20, 40, 20, -4, 10);
      road(30, 60, 30, 0, -25);
      road(20, 30, 20, 5, 0);
      road(20, 30, 20, -5, 15);
      road(25, 70, 25, 2, -15);
      road(15, 20, 15, -3, 10);
      road(15, 20, 15, 3, -10);
      road(30, 80, 30, 0, 18);
      road(25, 50, 25, -4, -8);
      road(25, 60, 25, 3, 0);
      road(30, 40, 30, 0, -last() / SEG);
      return true;
    }
    return false;
  };
  /* roadside scenery per track (after the original scenery is placed) */
  K.post = (segs, r) => {
    const id = K.cur.id;
    if (id === 'sunny') return;
    for (const s of segs) {
      if (s.tun) continue;
      if (id === 'beach') s.sp = s.sp.map(p => (/^tree/.test(p.k) && r() < 0.75 ? { ...p, k: 'palm' } : p));
      if (id === 'city') {
        s.sp = s.sp
          .filter(p => !/^(flw|tree|palm)/.test(p.k) || r() < 0.35)
          .map(p =>
            /^(tree|palm)/.test(p.k)
              ? {
                  ...p,
                  k: 'bld' + Math.floor(r() * 3),
                  x: Math.sign(p.x) * (2.2 + Math.abs(p.x) * 0.6),
                  w: 1.25 + r() * 0.5,
                  solid: true,
                }
              : p,
          );
        if (s.i % 12 === 0 && !s.beach)
          for (const sd of [-1, 1]) s.sp.push({ k: 'lamp', x: sd * 1.5, w: 0.3, solid: true });
      }
      if (id === 'snow') {
        s.sp = s.sp
          .map(p =>
            /^(tree|palm)/.test(p.k)
              ? { ...p, k: 'pine' + (r() < 0.5 ? 0 : 1), w: p.w * 1.05 }
              : p.k === 'flw'
                ? r() < 0.25
                  ? { ...p, k: 'snowman', w: 0.4, x: Math.sign(p.x) * 1.9 }
                  : null
                : p,
          )
          .filter(Boolean);
      }
    }
  };
  /* sky: the original panorama, recoloured for the track's time of day */
  K.sky = (cv, HY) => {
    const t = K.cur;
    if (!t.sky) return cv;
    const W = cv.width,
      H = cv.height,
      c = cv.getContext('2d');
    if (t.id === 'snow' || t.id === 'beach') {
      /* recolour the painted panorama: snowy hills, or a sunset sky */
      const im = c.getImageData(0, 0, W, H),
        p = im.data;
      const g0 = [
        [255, 138, 91],
        [255, 179, 107],
        [255, 226, 168],
      ];
      for (let i = 0; i < p.length; i += 4) {
        const r = p[i],
          g = p[i + 1],
          b = p[i + 2],
          y = Math.floor(i / 4 / W),
          k = y / H;
        if (t.id === 'snow' && g > r + 12 && g >= b - 10) {
          const L = 0.3 * r + 0.59 * g + 0.11 * b;
          p[i] = Math.min(255, 170 + L * 0.35);
          p[i + 1] = Math.min(255, 185 + L * 0.3);
          p[i + 2] = Math.min(255, 205 + L * 0.25);
        } else if (t.id === 'beach' && b > r + 30 && b >= g) {
          const q = k < 0.6 ? k / 0.6 : 1,
            c0 = q < 1 ? g0[0] : g0[1],
            c1 = q < 1 ? g0[1] : g0[2],
            u = k < 0.6 ? q : Math.min(1, (k - 0.6) / 0.4),
            L = (r + g + b) / 765;
          for (let j = 0; j < 3; j++) {
            const tgt = c0[j] + (c1[j] - c0[j]) * u;
            p[i + j] = Math.round(tgt * 0.8 + p[i + j] * 0.2 * L + (L > 0.85 ? 40 : 0));
          }
        }
      }
      c.putImageData(im, 0, 0);
    }
    c.save();
    c.globalCompositeOperation = t.night ? 'multiply' : 'soft-light';
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, t.sky[0]);
    g.addColorStop(0.6, t.sky[1]);
    g.addColorStop(1, t.sky[2]);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.restore();
    if (t.night) {
      c.save();
      c.globalAlpha = 0.55;
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.restore();
      let s = 9;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      c.fillStyle = '#FFF7D6';
      for (let i = 0; i < 140; i++) {
        const x = r() * W,
          y = r() * HY * 0.7,
          z = r() * 1.6 + 0.4;
        c.globalAlpha = 0.4 + r() * 0.6;
        c.fillRect(x, y, z, z);
      }
      c.globalAlpha = 1;
      c.fillStyle = '#FFF3C4';
      c.beginPath();
      c.arc(W * 0.78, HY * 0.22, 26, 0, 7);
      c.fill();
      c.fillStyle = t.sky[0];
      c.beginPath();
      c.arc(W * 0.78 + 11, HY * 0.22 - 6, 24, 0, 7);
      c.fill();
      /* skyline with lit windows */
      let x = -20;
      while (x < W + 20) {
        const w = 40 + r() * 70,
          h = 40 + r() * 120;
        c.fillStyle = r() < 0.5 ? '#1A1838' : '#211E44';
        c.fillRect(x, HY + 8 - h, w, h + 40);
        c.fillStyle = 'rgba(255,214,107,.85)';
        for (let yy = HY + 8 - h + 8; yy < HY; yy += 12)
          for (let xx = x + 6; xx < x + w - 6; xx += 10) if (r() < 0.38) c.fillRect(xx, yy, 4, 6);
        x += w + 4;
      }
    } else if (t.id === 'beach') {
      const sg = c.createRadialGradient(W * 0.5, HY * 0.95, 10, W * 0.5, HY * 0.95, HY * 0.6);
      sg.addColorStop(0, 'rgba(255,240,190,.95)');
      sg.addColorStop(0.25, 'rgba(255,190,120,.55)');
      sg.addColorStop(1, 'rgba(255,170,120,0)');
      c.fillStyle = sg;
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#FFE9A8';
      c.beginPath();
      c.arc(W * 0.5, HY * 0.98, 34, Math.PI, 0);
      c.fill();
    } else if (t.id === 'snow') {
      let s = 3;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      c.fillStyle = 'rgba(255,255,255,.8)';
      for (let i = 0; i < 90; i++) {
        c.beginPath();
        c.arc(r() * W, r() * HY, 1 + r() * 2, 0, 7);
        c.fill();
      }
    }
    return cv;
  };
  /* extra sprites, drawn once */
  const mk = (w, h, f) => {
    const c0 = document.createElement('canvas');
    c0.width = w;
    c0.height = h;
    f(c0.getContext('2d'));
    return c0;
  };
  K.sprites = () => {
    const S = E.SPR;
    if (S.bld0) return;
    const OL = '#1C1B3A';
    for (let k = 0; k < 3; k++)
      S['bld' + k] = mk(220, [360, 300, 420][k], c => {
        const W = 220,
          H = c.canvas.height,
          col = ['#3B3F78', '#4B3A72', '#2F4A6E'][k];
        c.fillStyle = col;
        c.strokeStyle = OL;
        c.lineWidth = 6;
        c.beginPath();
        c.roundRect(14, 10, W - 28, H - 16, 10);
        c.fill();
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,.08)';
        c.fillRect(20, 16, 30, H - 28);
        let s = k * 7 + 3;
        const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let y = 34; y < H - 40; y += 34)
          for (let x = 36; x < W - 40; x += 34) {
            c.fillStyle = r() < 0.6 ? '#FFD66B' : '#2A2B55';
            c.beginPath();
            c.roundRect(x, y, 20, 22, 4);
            c.fill();
          }
        c.fillStyle = ['#FF3DA8', '#3DE0FF', '#FFE36B'][k];
        c.beginPath();
        c.roundRect(40, H - 34, W - 80, 16, 8);
        c.fill();
      });
    S.lamp = mk(80, 320, c => {
      c.fillStyle = '#2A2D44';
      c.fillRect(34, 40, 12, 272);
      c.fillRect(22, 304, 36, 12);
      c.fillStyle = '#3A3E5C';
      c.fillRect(34, 34, 40, 10);
      const g = c.createRadialGradient(64, 52, 2, 64, 52, 34);
      g.addColorStop(0, 'rgba(255,240,170,1)');
      g.addColorStop(1, 'rgba(255,220,120,0)');
      c.fillStyle = g;
      c.fillRect(30, 18, 50, 70);
      c.fillStyle = '#FFF3B0';
      c.beginPath();
      c.ellipse(64, 48, 12, 7, 0, 0, 7);
      c.fill();
    });
    for (let k = 0; k < 2; k++)
      S['pine' + k] = mk(200, 320, c => {
        c.fillStyle = 'rgba(60,80,120,.2)';
        c.beginPath();
        c.ellipse(100, 312, 60, 9, 0, 0, 7);
        c.fill();
        c.fillStyle = '#6B4426';
        c.fillRect(90, 250, 20, 64);
        const lv = [
          [100, 40, 40, 90],
          [100, 110, 62, 90],
          [100, 180, 84, 90],
        ];
        lv.forEach(([x, y, w, h], i) => {
          c.fillStyle = k ? '#2E7D5A' : '#2F8F4E';
          c.strokeStyle = '#1C3A2E';
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(x, y - 20);
          c.lineTo(x + w, y + h);
          c.lineTo(x - w, y + h);
          c.closePath();
          c.fill();
          c.stroke();
          c.fillStyle = '#FFFFFF';
          c.beginPath();
          c.moveTo(x, y - 18);
          c.lineTo(x + w * 0.55, y + h * 0.5);
          c.quadraticCurveTo(x + w * 0.2, y + h * 0.4, x, y + h * 0.55);
          c.quadraticCurveTo(x - w * 0.2, y + h * 0.4, x - w * 0.55, y + h * 0.5);
          c.closePath();
          c.fill();
        });
      });
    S.snowman = mk(160, 220, c => {
      c.strokeStyle = OL;
      c.lineWidth = 5;
      for (const [y, r] of [
        [160, 52],
        [92, 38],
        [42, 28],
      ]) {
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.arc(80, y, r, 0, 7);
        c.fill();
        c.stroke();
      }
      c.fillStyle = OL;
      c.beginPath();
      c.arc(70, 38, 4, 0, 7);
      c.arc(90, 38, 4, 0, 7);
      c.fill();
      c.fillStyle = '#FF8A3D';
      c.beginPath();
      c.moveTo(80, 46);
      c.lineTo(104, 50);
      c.lineTo(80, 52);
      c.fill();
      c.fillStyle = '#E8394B';
      c.fillRect(54, 62, 52, 10);
      c.fillRect(88, 62, 10, 30);
      c.fillStyle = OL;
      for (const y of [84, 100, 116]) (c.beginPath(), c.arc(80, y, 4, 0, 7), c.fill());
    });
  };
  K.bpm = () => K.cur.bpm || 138;
  K.tuft = alt => {
    const id = K.cur.id;
    return id === 'city'
      ? alt
        ? 'rgba(90,100,160,.45)'
        : 'rgba(255,255,255,.08)'
      : id === 'snow'
        ? alt
          ? 'rgba(150,175,210,.55)'
          : 'rgba(255,255,255,.4)'
        : alt
          ? 'rgba(40,120,40,.55)'
          : 'rgba(255,255,255,.22)';
  };
  /* TRACK chip under the KART chip during the countdown */
  K.rect = () => {
    const u = window.__kk && __kk.ui;
    const g = u && (u.kart || u.gas);
    if (!g) return null;
    const h = g[3];
    return [g[0], g[1] + h + (u.kart ? h * 0.15 : h * 1.3), g[2], h];
  };
  K.draw = (c, S, VW, FONT) => {
    const G = S.G;
    if (!G) return;
    const cv = c.canvas,
      Z = cv.width / VW,
      VH = cv.height / Z;
    c.save();
    c.setTransform(Z, 0, 0, Z, 0, 0);
    try {
      if (G.cd > 0) {
        if (!(window.__kvq && __kvq())) {
          /* track name banner (the 3D start arch shows the name) */ const a = Math.min(1, (3.2 - G.cd) * 3);
          c.globalAlpha = Math.max(0, a);
          c.fillStyle = 'rgba(28,27,58,.78)';
          c.beginPath();
          c.roundRect(VW * 0.2, VH * 0.62, VW * 0.6, 46, 23);
          c.fill();
          c.fillStyle = '#fff';
          c.font = `900 24px ${FONT}`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(K.cur.n.toUpperCase(), VW / 2, VH * 0.62 + 24);
          c.globalAlpha = 1;
        }
        const r = K.rect();
        if (r && K.canPick(S)) {
          c.globalAlpha = 0.92;
          c.beginPath();
          c.roundRect(r[0], r[1], r[2], r[3], r[3] / 2);
          c.fillStyle = '#3DD68C';
          c.fill();
          c.lineWidth = 2.5;
          c.strokeStyle = 'rgba(255,255,255,.85)';
          c.stroke();
          c.globalAlpha = 1;
          c.fillStyle = '#14102E';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          const k = r[3] / 40;
          c.font = `800 ${Math.round(13 * k)}px ${FONT}`;
          c.fillText('TRACK', r[0] + r[2] / 2, r[1] + 12 * k);
          c.font = `900 ${Math.round(15 * k)}px ${FONT}`;
          c.fillText(
            K.saved() === 'random' ? 'RANDOM' : K.cur.n.split(' ')[0].toUpperCase(),
            r[0] + r[2] / 2,
            r[1] + 28 * k,
          );
        }
      }
    } finally {
      c.restore();
    }
  };
  K.hit = (S, px, py) => {
    const G = S.G;
    if (!G || !(G.cd > 0) || !K.canPick(S)) return false;
    const r = K.rect();
    if (!r || px < r[0] || px > r[0] + r[2] || py < r[1] || py > r[1] + r[3]) return false;
    const ids = T.map(t => t.id).concat('random'),
      sv = K.saved(),
      i = (ids.indexOf(sv) + 1) % ids.length,
      nx = ids[i];
    K.save(nx);
    S.trkId = nx === 'random' ? T[Math.floor(Math.random() * T.length)].id : nx;
    try {
      window.__arc.kart.init(S);
    } catch (e) {
      console.warn(e);
    }
    try {
      E.KA.sfx('tap');
    } catch (e) {
      report(e);
    }
    return true;
  };
})();
