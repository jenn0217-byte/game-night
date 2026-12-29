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
  const link = {};
  window.KartTracks = link;
  let app = null;
  const TRACK_KEY = 'gn-kart-trk';
  const T = (link.TRACKS = [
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
  link.env = e => {
    app = e;
  };
  link.cur = T[0];
  link.saved = () => {
    try {
      const v = Saved.get(TRACK_KEY);
      return v === 'random' || T.find(t => t.id === v) ? v : 'sunny';
    } catch (_) {
      return 'sunny';
    }
  };
  link.save = id => {
    Saved.set(TRACK_KEY, id);
  };
  /* which track this race uses */
  link.pick = state => {
    const A = app.ars && app.ars();
    if (A && A.kl && A.kl.trk && A.kl.trk !== 'random') return A.kl.trk;
    if (A && A.kl && A.kl.trk === 'random') return T[(A.seed >>> 3) % T.length].id;
    if (A && A.counts) return T[(A.seed >>> 3) % T.length].id;
    const v = link.saved();
    return v === 'random' ? T[Math.floor(Math.random() * T.length)].id : v;
  };
  link.canPick = state => {
    const A = app.ars && app.ars();
    return !(A && (A.counts || A.kl)) && !(state && state.gp);
  };
  /* before the track is built */
  link.pre = state => {
    const id = state.trkId || link.pick(state);
    state.trkId = id;
    const t = (link.cur = T.find(x => x.id === id) || T[0]);
    const KX = app.KX;
    if (!link.d0) link.d0 = { T0: KX.T0, T1: KX.T1, B0: KX.B0, B1: KX.B1, fog: app.FOG.slice() };
    KX.T0 = t.T ? t.T[0] : link.d0.T0;
    KX.T1 = t.T ? t.T[1] : link.d0.T1;
    KX.B0 = t.B ? t.B[0] : link.d0.B0;
    KX.B1 = t.B ? t.B[1] : link.d0.B1;
    const fog = t.fog || link.d0.fog;
    app.FOG[0] = fog[0];
    app.FOG[1] = fog[1];
    app.FOG[2] = fog[2];
    for (const k in app.FC) delete app.FC[k];
    app.ART.sky = null;
    link.sprites();
  };
  link.col = h => {
    const m = link.cur.map;
    return (m && m[h]) || h;
  };
  /* road shapes: road(enter, hold, leave, curve, hill) */
  link.layout = (road, last, SEG) => {
    const id = link.cur.id;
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
  link.post = (segs, r) => {
    const id = link.cur.id;
    if (id === 'sunny') return;
    for (const segment of segs) {
      if (segment.tun) continue;
      if (id === 'beach') segment.sp = segment.sp.map(p => (/^tree/.test(p.k) && r() < 0.75 ? { ...p, k: 'palm' } : p));
      if (id === 'city') {
        segment.sp = segment.sp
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
        if (segment.i % 12 === 0 && !segment.beach)
          for (const side of [-1, 1]) segment.sp.push({ k: 'lamp', x: side * 1.5, w: 0.3, solid: true });
      }
      if (id === 'snow') {
        segment.sp = segment.sp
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
  link.sky = (canvas, horizonY) => {
    const current = link.cur;
    if (!current.sky) return canvas;
    const width = canvas.width,
      height = canvas.height,
      ctx = canvas.getContext('2d');
    if (current.id === 'snow' || current.id === 'beach') {
      /* recolour the painted panorama: snowy hills, or a sunset sky */
      const imageData = ctx.getImageData(0, 0, width, height),
        byteCount = imageData.data;
      const g0 = [
        [255, 138, 91],
        [255, 179, 107],
        [255, 226, 168],
      ];
      for (let i = 0; i < byteCount.length; i += 4) {
        const r = byteCount[i],
          g = byteCount[i + 1],
          b = byteCount[i + 2],
          y = Math.floor(i / 4 / width),
          k = y / height;
        if (current.id === 'snow' && g > r + 12 && g >= b - 10) {
          const L = 0.3 * r + 0.59 * g + 0.11 * b;
          byteCount[i] = Math.min(255, 170 + L * 0.35);
          byteCount[i + 1] = Math.min(255, 185 + L * 0.3);
          byteCount[i + 2] = Math.min(255, 205 + L * 0.25);
        } else if (current.id === 'beach' && b > r + 30 && b >= g) {
          const q = k < 0.6 ? k / 0.6 : 1,
            c0 = q < 1 ? g0[0] : g0[1],
            c1 = q < 1 ? g0[1] : g0[2],
            u = k < 0.6 ? q : Math.min(1, (k - 0.6) / 0.4),
            L = (r + g + b) / 765;
          for (let j = 0; j < 3; j++) {
            const tgt = c0[j] + (c1[j] - c0[j]) * u;
            byteCount[i + j] = Math.round(tgt * 0.8 + byteCount[i + j] * 0.2 * L + (L > 0.85 ? 40 : 0));
          }
        }
      }
      ctx.putImageData(imageData, 0, 0);
    }
    ctx.save();
    ctx.globalCompositeOperation = current.night ? 'multiply' : 'soft-light';
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, current.sky[0]);
    gradient.addColorStop(0.6, current.sky[1]);
    gradient.addColorStop(1, current.sky[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
    if (current.night) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      let s = 9;
      const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
      ctx.fillStyle = '#FFF7D6';
      for (let i = 0; i < 140; i++) {
        const x = random() * width,
          y = random() * horizonY * 0.7,
          z = random() * 1.6 + 0.4;
        ctx.globalAlpha = 0.4 + random() * 0.6;
        ctx.fillRect(x, y, z, z);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFF3C4';
      ctx.beginPath();
      ctx.arc(width * 0.78, horizonY * 0.22, 26, 0, 7);
      ctx.fill();
      ctx.fillStyle = current.sky[0];
      ctx.beginPath();
      ctx.arc(width * 0.78 + 11, horizonY * 0.22 - 6, 24, 0, 7);
      ctx.fill();
      /* skyline with lit windows */
      let x = -20;
      while (x < width + 20) {
        const w = 40 + random() * 70,
          h = 40 + random() * 120;
        ctx.fillStyle = random() < 0.5 ? '#1A1838' : '#211E44';
        ctx.fillRect(x, horizonY + 8 - h, w, h + 40);
        ctx.fillStyle = 'rgba(255,214,107,.85)';
        for (let yy = horizonY + 8 - h + 8; yy < horizonY; yy += 12)
          for (let xx = x + 6; xx < x + w - 6; xx += 10) if (random() < 0.38) ctx.fillRect(xx, yy, 4, 6);
        x += w + 4;
      }
    } else if (current.id === 'beach') {
      const gradient = ctx.createRadialGradient(
        width * 0.5,
        horizonY * 0.95,
        10,
        width * 0.5,
        horizonY * 0.95,
        horizonY * 0.6,
      );
      gradient.addColorStop(0, 'rgba(255,240,190,.95)');
      gradient.addColorStop(0.25, 'rgba(255,190,120,.55)');
      gradient.addColorStop(1, 'rgba(255,170,120,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#FFE9A8';
      ctx.beginPath();
      ctx.arc(width * 0.5, horizonY * 0.98, 34, Math.PI, 0);
      ctx.fill();
    } else if (current.id === 'snow') {
      let s = 3;
      const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      for (let i = 0; i < 90; i++) {
        ctx.beginPath();
        ctx.arc(random() * width, random() * horizonY, 1 + random() * 2, 0, 7);
        ctx.fill();
      }
    }
    return canvas;
  };
  /* extra sprites, drawn once */
  const makePicture = (w, h, f) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    f(canvas.getContext('2d'));
    return canvas;
  };
  link.sprites = () => {
    const state = app.SPR;
    if (state.bld0) return;
    const OL = '#1C1B3A';
    for (let k = 0; k < 3; k++)
      state['bld' + k] = makePicture(220, [360, 300, 420][k], ctx => {
        const W = 220,
          height = ctx.canvas.height,
          col = ['#3B3F78', '#4B3A72', '#2F4A6E'][k];
        ctx.fillStyle = col;
        ctx.strokeStyle = OL;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(14, 10, W - 28, height - 16, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.08)';
        ctx.fillRect(20, 16, 30, height - 28);
        let s = k * 7 + 3;
        const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let y = 34; y < height - 40; y += 34)
          for (let x = 36; x < W - 40; x += 34) {
            ctx.fillStyle = random() < 0.6 ? '#FFD66B' : '#2A2B55';
            ctx.beginPath();
            ctx.roundRect(x, y, 20, 22, 4);
            ctx.fill();
          }
        ctx.fillStyle = ['#FF3DA8', '#3DE0FF', '#FFE36B'][k];
        ctx.beginPath();
        ctx.roundRect(40, height - 34, W - 80, 16, 8);
        ctx.fill();
      });
    state.lamp = makePicture(80, 320, ctx => {
      ctx.fillStyle = '#2A2D44';
      ctx.fillRect(34, 40, 12, 272);
      ctx.fillRect(22, 304, 36, 12);
      ctx.fillStyle = '#3A3E5C';
      ctx.fillRect(34, 34, 40, 10);
      const gradient = ctx.createRadialGradient(64, 52, 2, 64, 52, 34);
      gradient.addColorStop(0, 'rgba(255,240,170,1)');
      gradient.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(30, 18, 50, 70);
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.ellipse(64, 48, 12, 7, 0, 0, 7);
      ctx.fill();
    });
    for (let k = 0; k < 2; k++)
      state['pine' + k] = makePicture(200, 320, ctx => {
        ctx.fillStyle = 'rgba(60,80,120,.2)';
        ctx.beginPath();
        ctx.ellipse(100, 312, 60, 9, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#6B4426';
        ctx.fillRect(90, 250, 20, 64);
        const lv = [
          [100, 40, 40, 90],
          [100, 110, 62, 90],
          [100, 180, 84, 90],
        ];
        lv.forEach(([x, y, w, h], i) => {
          ctx.fillStyle = k ? '#2E7D5A' : '#2F8F4E';
          ctx.strokeStyle = '#1C3A2E';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(x, y - 20);
          ctx.lineTo(x + w, y + h);
          ctx.lineTo(x - w, y + h);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(x, y - 18);
          ctx.lineTo(x + w * 0.55, y + h * 0.5);
          ctx.quadraticCurveTo(x + w * 0.2, y + h * 0.4, x, y + h * 0.55);
          ctx.quadraticCurveTo(x - w * 0.2, y + h * 0.4, x - w * 0.55, y + h * 0.5);
          ctx.closePath();
          ctx.fill();
        });
      });
    state.snowman = makePicture(160, 220, ctx => {
      ctx.strokeStyle = OL;
      ctx.lineWidth = 5;
      for (const [y, r] of [
        [160, 52],
        [92, 38],
        [42, 28],
      ]) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(80, y, r, 0, 7);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = OL;
      ctx.beginPath();
      ctx.arc(70, 38, 4, 0, 7);
      ctx.arc(90, 38, 4, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#FF8A3D';
      ctx.beginPath();
      ctx.moveTo(80, 46);
      ctx.lineTo(104, 50);
      ctx.lineTo(80, 52);
      ctx.fill();
      ctx.fillStyle = '#E8394B';
      ctx.fillRect(54, 62, 52, 10);
      ctx.fillRect(88, 62, 10, 30);
      ctx.fillStyle = OL;
      for (const y of [84, 100, 116]) (ctx.beginPath(), ctx.arc(80, y, 4, 0, 7), ctx.fill());
    });
  };
  link.bpm = () => link.cur.bpm || 138;
  link.tuft = alt => {
    const id = link.cur.id;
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
  link.draw = (ctx, state, viewWidth, FONT) => {
    const race = state.G;
    if (!race) return;
    const canvas = ctx.canvas,
      zoom = canvas.width / viewWidth,
      viewHeight = canvas.height / zoom;
    ctx.save();
    ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
    try {
      if (race.cd > 0) {
        if (!(window.kartWordsHidden && kartWordsHidden())) {
          // track name banner (the 3D start arch shows the name)
          const a = Math.min(1, (3.2 - race.cd) * 3);
          ctx.globalAlpha = Math.max(0, a);
          ctx.fillStyle = 'rgba(28,27,58,.78)';
          ctx.beginPath();
          ctx.roundRect(viewWidth * 0.2, viewHeight * 0.62, viewWidth * 0.6, 46, 23);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = `900 24px ${FONT}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(link.cur.n.toUpperCase(), viewWidth / 2, viewHeight * 0.62 + 24);
          ctx.globalAlpha = 1;
        }
      }
    } finally {
      ctx.restore();
    }
  };
})();
