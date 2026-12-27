/*
 * racing plan steps 3, 5 and 6 (tracks 5-8, surfaces, intro, wheels, Kart achievements). - Four more
 * tracks (8 in all, the first four unchanged in layout): Dusty Canyon, Jungle Falls, Volcano Rush
 * (sunset, dark rock, lava glow), Starlight Ribbon (night sky road, crystals). - Road surfaces: sand
 * and mud slow you down (mushroom, star and Off-road wheels help), ice makes steering slide. Tap to
 * skip. Not shown in live races, Time Trial, or when a chip restarts the countdown. - Finish cheer
 * for a podium place. - WHEELS chip during the countdown: Standard, Slick (a little more top speed,
 * worse on grass and sand), Off-road (better on grass, sand and mud, a little less top speed). Slick
 * unlocks at arcade level 3, Off-road at level 6 (the shared level). Saved on the phone. No battle
 * mode.
 */
(function () {
  const K = {};
  window.KartExtras = K;
  let E = null;
  const OL = '#1C1B3A';
  K.env = e => {
    E = e;
  };
  const get = k => {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return null;
      }
    },
    put = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch (e) {
        report(e);
      }
    };
  /* wheels */
  const WH = [
    { id: 'std', n: 'STANDARD', lv: 1, m: 1, o: 1, s: 1 },
    { id: 'slick', n: 'SLICK', lv: 3, m: 1.012, o: 0.9, s: 0.9 },
    { id: 'off', n: 'OFF-ROAD', lv: 6, m: 0.992, o: 1.18, s: 1.2 },
  ];
  K.level = () => {
    try {
      return (window.GNSTATS && GNSTATS.level().L) || 1;
    } catch (_) {
      return 1;
    }
  };
  K.wheel = () => {
    const v = get('gn-kart-wh');
    const w = WH.find(x => x.id === v) || WH[0];
    return w.lv <= K.level() ? w : WH[0];
  };
  K.wm = () => K.wheel().m;
  K.wo = () => K.wheel().o;
  /* surfaces */
  K.top = (G, d, seg, top, off, MAX) => {
    const s = seg && seg.surf;
    if (!s || off || s === 'ice' || d.inv > 0 || d.mush > 0 || d.boost > 0) return top;
    if (Math.abs(d.x) > 0.95) return top;
    const f = (s === 'mud' ? 0.8 : 0.85) * K.wheel().s;
    const cap = MAX * __kk.w().m * Math.min(1, f);
    if (top > cap) {
      if (G.t - (d.dustT || 0) > 0.09) {
        d.dustT = G.t;
        (G.puffs = G.puffs || []).push({
          x: (E.VW || 540) / 2 + (Math.random() - 0.5) * 70,
          y: (G.myY || 800) + 10,
          t: 0,
          dust: 1,
        });
      }
      return cap;
    }
    return top;
  };
  K.cpuF = (cs, C) => {
    const s = cs && cs.surf;
    if (!s || s === 'ice' || C.bo > 0 || Math.abs(C.x) > 0.95) return 1;
    return s === 'mud' ? 0.84 : 0.88;
  };
  K.grip = (G, d, seg) => (seg && seg.surf === 'ice' && !(d.inv > 0) && Math.abs(d.x) < 1 ? 2.4 : 11);
  const SURF = {
    sand: ['#E0BC76', '#DCB670'],
    mud: ['#6E4E30', '#694A2D'],
    ice: ['rgba(198,236,255,.9)', 'rgba(214,242,255,.9)'],
  };
  K.drawSurf = (c, sg, x1, y1, w1, b, fog, poly, fc) => {
    const p = SURF[sg.surf];
    if (!p) return;
    const col = p[sg.i % 2];
    poly(c, x1, y1, w1 * 0.98, b.x, b.y, b.w * 0.98, col.startsWith('#') ? fc(col, fog) : col);
    if (sg.surf === 'ice') {
      c.fillStyle = 'rgba(255,255,255,.55)';
      const ym = (y1 + b.y) / 2,
        xm = (x1 + b.x) / 2,
        ww = (w1 + b.w) / 2;
      for (const u of [-0.5, 0.1, 0.6]) c.fillRect(xm + ww * u, ym, ww * 0.18, Math.max(1, (y1 - b.y) * 0.25));
    } else if (sg.i % 2 === 0) {
      const ym = (y1 + b.y) / 2,
        xm = (x1 + b.x) / 2,
        ww = (w1 + b.w) / 2,
        hh = Math.max(0.6, Math.min((y1 - b.y) * 0.7, ww * 0.03));
      for (const u of [-0.55, 0.05, 0.5]) {
        const ox = xm + ww * (u + ((sg.i * 37 + u * 10) % 7) / 30);
        c.fillStyle = sg.surf === 'mud' ? 'rgba(52,34,20,.45)' : 'rgba(176,128,64,.35)';
        c.beginPath();
        c.ellipse(ox, ym, ww * 0.11, hh, 0, 0, 7);
        c.fill();
      }
    }
  };
  /* tracks 5-8 */
  const NEW = [
    {
      id: 'desert',
      n: 'Dusty Canyon',
      bpm: 142,
      T: [560, 640],
      B: [1, 0],
      fog: [250, 226, 190],
      map: {
        '#4FB847': '#E3B77A',
        '#6CD25C': '#EBC48A',
        '#46A940': '#D6A267',
        '#5EC352': '#DDAE72',
        '#E9D49A': '#C98B55',
        '#F0DDA8': '#D49A62',
        '#3E3552': '#7A4A33',
        '#463C5C': '#85533A',
        '#6E6A80': '#A0644A',
        '#77738A': '#AA6E52',
      },
      sky: ['#7EC3F2', '#BFE3F7', '#FFE6C2'],
      surf: [
        [260, 300, 'sand'],
        [700, 745, 'sand'],
        [960, 990, 'sand'],
      ],
    },
    {
      id: 'jungle',
      n: 'Jungle Falls',
      bpm: 136,
      T: [430, 500],
      B: [1, 0],
      fog: [150, 200, 150],
      map: {
        '#4FB847': '#2F8A3E',
        '#6CD25C': '#3A9A48',
        '#46A940': '#277A35',
        '#5EC352': '#318B40',
        '#E9D49A': '#8A6A42',
        '#F0DDA8': '#94744A',
        '#E8394B': '#F2A23A',
        '#3E3552': '#4C5A3A',
        '#463C5C': '#556442',
        '#6E6A80': '#7D8A62',
        '#77738A': '#87946A',
      },
      sky: ['#5CB6E0', '#A6DCEB', '#DFF3E4'],
      surf: [
        [220, 262, 'mud'],
        [640, 680, 'mud'],
        [880, 915, 'mud'],
      ],
    },
    {
      id: 'volcano',
      n: 'Volcano Rush',
      bpm: 154,
      T: [700, 780],
      B: [1, 0],
      fog: [120, 60, 60],
      night: 1,
      map: {
        '#4FB847': '#3B2E33',
        '#6CD25C': '#45363B',
        '#46A940': '#33282C',
        '#5EC352': '#3E3035',
        '#E9D49A': '#C2431F',
        '#F0DDA8': '#E0581F',
        '#E8394B': '#FF7A1A',
        '#FFFFFF': '#FFD24A',
        '#565C74': '#4A4652',
        '#626982': '#534E5C',
        '#5C6279': '#4F4A57',
        '#686F88': '#58535F',
        '#3E3552': '#2A1E22',
        '#463C5C': '#33252A',
        '#6E6A80': '#5A3A36',
        '#77738A': '#64423D',
      },
      sky: ['#2A1030', '#8A2A3A', '#FF8A4A'],
    },
    {
      id: 'star',
      n: 'Starlight Ribbon',
      bpm: 160,
      T: [620, 690],
      B: [1, 0],
      fog: [30, 20, 70],
      night: 1,
      map: {
        '#4FB847': '#140F36',
        '#6CD25C': '#1A1442',
        '#46A940': '#211A52',
        '#5EC352': '#261E5C',
        '#E9D49A': '#3A2D86',
        '#F0DDA8': '#4A3AA0',
        '#E8394B': '#FF5FD2',
        '#FFFFFF': '#5FF0FF',
        '#3A3D4E': '#0A0820',
        '#565C74': '#5A4FB8',
        '#626982': '#6A5FC8',
        '#5C6279': '#6357C0',
        '#686F88': '#7366D0',
        '#F4F4F4': '#FFF07A',
      },
      sky: ['#05031A', '#1A1050', '#3A2080'],
    },
  ];
  const ADD = {
    snow: [
      [420, 470, 'ice'],
      [905, 945, 'ice'],
    ],
    beach: [[520, 550, 'sand']],
  };
  const LAY = {
    desert: road => {
      road(0, 40, 0, 0, 0);
      road(25, 50, 25, -4, 10);
      road(20, 40, 20, 3, -6);
      road(30, 70, 30, 0, 0);
      road(20, 30, 20, 5, 12);
      road(20, 30, 20, -5, -12);
      road(25, 60, 25, 2, 0);
      road(15, 25, 15, -6, 0);
      road(25, 90, 25, 0, 8);
      road(20, 40, 20, 4, -8);
      road(20, 50, 20, -3, 6);
      road(30, 60, 30, 0, 0);
    },
    jungle: road => {
      road(0, 40, 0, 0, 0);
      road(15, 30, 15, 5, 4);
      road(15, 30, 15, -5, -4);
      road(20, 40, 20, 3, 10);
      road(20, 40, 20, -4, -6);
      road(30, 60, 30, 0, -10);
      road(15, 30, 15, 6, 0);
      road(15, 25, 15, -6, 6);
      road(20, 70, 20, 2, 0);
      road(15, 40, 15, -5, -6);
      road(25, 60, 25, 4, 8);
      road(25, 40, 25, -2, 0);
    },
    volcano: road => {
      road(0, 40, 0, 0, 0);
      road(25, 40, 25, 3, 18);
      road(20, 40, 20, -5, 12);
      road(20, 30, 20, 6, -8);
      road(30, 60, 30, 0, -20);
      road(15, 30, 15, -6, 0);
      road(20, 40, 20, 5, 14);
      road(15, 30, 15, -4, -6);
      road(30, 80, 30, 0, 0);
      road(20, 40, 20, 6, -10);
      road(25, 60, 25, -3, 4);
    },
    star: road => {
      road(0, 40, 0, 0, 0);
      road(20, 40, 20, 4, 14);
      road(20, 40, 20, -4, -14);
      road(20, 40, 20, 6, 0);
      road(20, 60, 20, 0, 20);
      road(20, 40, 20, -6, -10);
      road(15, 30, 15, 5, -10);
      road(15, 30, 15, -5, 8);
      road(25, 70, 25, 3, 0);
      road(20, 40, 20, -6, -8);
      road(20, 50, 20, 4, 6);
      road(25, 40, 25, 0, 0);
    },
  };
  const CUPS = [
    { id: 'cup3', n: 'STAR CUP', cup: ['desert', 'jungle', 'city'] },
    { id: 'cup4', n: 'COMET CUP', cup: ['volcano', 'snow', 'star'] },
  ];
  K.CUPS = CUPS;
  /* tunnel portal + walls per track (the portal hillside was always green grass) */
  const TUN = {
    city: {
      '#6CCB5A': '#2A2656',
      '#3E9A44': '#24204A',
      '#2F7A38': '#1E1B3A',
      '#B9A88E': '#4A4E6E',
      '#7D6B55': '#2E3150',
    },
    star: {
      '#6CCB5A': '#2A1E66',
      '#3E9A44': '#221857',
      '#2F7A38': '#1A1248',
      '#B9A88E': '#7A5FE0',
      '#7D6B55': '#3DE0FF',
      '#5E5280': '#2A2260',
      '#54497A': '#241D55',
      '#7A6EA0': '#5FF0FF',
    },
    desert: {
      '#6CCB5A': '#E0A060',
      '#3E9A44': '#C98450',
      '#2F7A38': '#B06E40',
      '#B9A88E': '#C98B55',
      '#7D6B55': '#7A4A30',
      '#5E5280': '#8A5A3E',
      '#54497A': '#7E5038',
      '#7A6EA0': '#B07A55',
    },
    jungle: {
      '#B9A88E': '#8E9A7A',
      '#7D6B55': '#556048',
      '#5E5280': '#4C5A3A',
      '#54497A': '#455234',
      '#7A6EA0': '#6E7D58',
    },
    volcano: {
      '#6CCB5A': '#4A3036',
      '#3E9A44': '#3A262B',
      '#2F7A38': '#2E1E22',
      '#B9A88E': '#5A3A36',
      '#7D6B55': '#FF7A1A',
      '#5E5280': '#3A2A30',
      '#54497A': '#33252A',
      '#7A6EA0': '#FF7A1A',
    },
    snow: {
      '#6CCB5A': '#F4F8FD',
      '#3E9A44': '#DDE8F6',
      '#2F7A38': '#C8D8EC',
      '#B9A88E': '#9DB0C8',
      '#7D6B55': '#6A7C98',
      '#5E5280': '#7A5A40',
      '#54497A': '#6E5038',
      '#7A6EA0': '#9A7656',
    },
  };
  const EXIT = {
    city: ['rgba(90,80,200,.9)', 'rgba(255,120,220,.55)', 0.1],
    star: ['rgba(120,90,255,.9)', 'rgba(95,240,255,.5)', 0.1],
    volcano: ['rgba(255,140,60,.9)', 'rgba(255,200,120,.6)', 0.12],
  };
  K.exitCol = i => {
    const id = window.KartTracks && KartTracks.cur && KartTracks.cur.id,
      e = EXIT[id];
    return e ? e[i] : ['rgba(190,230,255,.95)', 'rgba(255,255,240,.7)', 0.25][i];
  };
  let wrapped = 0;
  K.install = () => {
    const K16 = window.KartTracks;
    if (!K16 || wrapped) return;
    wrapped = 1;
    for (const t of NEW) if (!K16.TRACKS.find(x => x.id === t.id)) K16.TRACKS.push(t);
    for (const t of K16.TRACKS) if (TUN[t.id]) t.map = Object.assign({}, t.map || {}, TUN[t.id]);
    const oLay = K16.layout,
      oPost = K16.post,
      oSky = K16.sky,
      oTuft = K16.tuft,
      oSpr = K16.sprites;
    K16.layout = (road, last, SEG) => {
      const f = LAY[K16.cur.id];
      if (f) {
        f(road);
        road(30, 40, 30, 0, -last() / SEG);
        return true;
      }
      return oLay(road, last, SEG);
    };
    K16.post = (segs, r) => {
      oPost(segs, r);
      const id = K16.cur.id,
        N = segs.length;
      if (LAY[id])
        for (const s of segs) {
          if (s.tun) continue;
          s.sp = s.sp
            .map(p => {
              if (/^(tree|palm)/.test(p.k)) {
                if (id === 'desert')
                  return r() < 0.55
                    ? { ...p, k: 'cactus', w: p.w * 0.8 }
                    : { ...p, k: 'mesa' + (r() < 0.5 ? 0 : 1), w: p.w * 1.3 };
                if (id === 'jungle')
                  return r() < 0.7 ? { ...p, k: 'jtree', w: p.w * 1.15 } : { ...p, k: 'ruin', w: p.w * 0.85 };
                if (id === 'volcano')
                  return r() < 0.6 ? { ...p, k: 'lrock', w: p.w * 0.95 } : { ...p, k: 'vent', w: p.w * 0.7 };
                if (id === 'star') return r() < 0.6 ? { ...p, k: 'crys' + (r() < 0.5 ? 0 : 1), w: p.w * 0.8 } : null;
              }
              if (p.k === 'flw') {
                if (id === 'desert') return r() < 0.3 ? { ...p, k: 'cactus', w: 0.28 } : null;
                if (id === 'jungle') return { ...p, k: 'bush', w: 0.36 };
                if (id === 'volcano') return r() < 0.4 ? { ...p, k: 'vent', w: 0.3 } : null;
                if (id === 'star') return { ...p, k: 'starp', w: 0.26 };
              }
              if (id === 'star' && /^(stand|pipe)/.test(p.k)) return null;
              return p;
            })
            .filter(Boolean);
        }
      const surf = (LAY[id] ? NEW.find(t => t.id === id).surf || [] : []).concat(ADD[id] || []);
      for (const [a, b, k] of surf)
        for (let n = a; n <= b && n < N; n++) {
          const s = segs[n];
          if (s && !s.tun && !s.ramp && s.pad === undefined && !s.boxes) s.surf = k;
        }
    };
    K16.tuft = alt => {
      const id = K16.cur.id;
      if (id === 'desert') return alt ? 'rgba(170,110,60,.45)' : 'rgba(255,240,210,.3)';
      if (id === 'jungle') return alt ? 'rgba(20,70,30,.55)' : 'rgba(180,255,170,.2)';
      if (id === 'volcano') return alt ? 'rgba(255,90,30,.35)' : 'rgba(255,180,120,.12)';
      if (id === 'star') return alt ? 'rgba(255,255,255,.6)' : 'rgba(160,140,255,.35)';
      return oTuft(alt);
    };
    K16.sky = (cv, HY) => {
      const t = K16.cur;
      if (!LAY[t.id]) return oSky(cv, HY);
      return sky(cv, HY, t);
    };
    K16.sprites = () => {
      oSpr();
      sprites();
    };
    /* new cups in the MODE chip */
    try {
      const M = window.KartModes && KartModes.MODES;
      if (M) for (const c of CUPS) if (!M.find(m => m.id === c.id)) M.push(c);
    } catch (e) {
      report(e);
    }
  };
  function sky(cv, HY, t) {
    const W = cv.width,
      H = cv.height,
      c = cv.getContext('2d');
    let s = 11;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const g = c.createLinearGradient(0, 0, 0, HY + 40);
    g.addColorStop(0, t.sky[0]);
    g.addColorStop(0.6, t.sky[1]);
    g.addColorStop(1, t.sky[2]);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    if (t.id === 'desert') {
      const sg = c.createRadialGradient(W * 0.25, HY * 0.3, 8, W * 0.25, HY * 0.3, HY * 0.5);
      sg.addColorStop(0, 'rgba(255,250,220,.95)');
      sg.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = sg;
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#E8A86E';
      let x = -40;
      while (x < W + 40) {
        const w = 90 + r() * 160,
          h = 40 + r() * 90;
        c.beginPath();
        c.moveTo(x, HY + 10);
        c.lineTo(x + w * 0.12, HY + 10 - h);
        c.lineTo(x + w * 0.88, HY + 10 - h);
        c.lineTo(x + w, HY + 10);
        c.fill();
        c.fillStyle = '#D48E58';
        c.fillRect(x + w * 0.12, HY + 10 - h, w * 0.76, 8);
        c.fillStyle = '#E8A86E';
        x += w + 30 + r() * 120;
      }
      c.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 5; i++) {
        const x = r() * W,
          y = 20 + r() * HY * 0.35;
        c.beginPath();
        c.ellipse(x, y, 50 + r() * 40, 12, 0, 0, 7);
        c.fill();
      }
    }
    if (t.id === 'jungle') {
      c.fillStyle = '#4E9C6A';
      for (let x = -30; x < W + 60; x += 70 + r() * 50) {
        c.beginPath();
        c.arc(x, HY + 12, 60 + r() * 40, Math.PI, 0);
        c.fill();
      }
      c.fillStyle = '#2F7A48';
      for (let x = -30; x < W + 60; x += 60 + r() * 40) {
        c.beginPath();
        c.arc(x, HY + 20, 40 + r() * 30, Math.PI, 0);
        c.fill();
      }
      /* waterfall */ for (const fx of [W * 0.2, W * 0.55, W * 0.88]) {
        c.fillStyle = '#5F7468';
        c.beginPath();
        c.moveTo(fx - 90, HY + 12);
        c.lineTo(fx - 70, HY - 110);
        c.quadraticCurveTo(fx, HY - 140, fx + 70, HY - 110);
        c.lineTo(fx + 90, HY + 12);
        c.fill();
        c.fillStyle = '#3F9A52';
        c.beginPath();
        c.ellipse(fx, HY - 120, 78, 16, 0, 0, 7);
        c.fill();
        const wg = c.createLinearGradient(0, HY - 120, 0, HY + 10);
        wg.addColorStop(0, '#BDEBFF');
        wg.addColorStop(1, '#E8F8FF');
        c.fillStyle = wg;
        c.fillRect(fx - 26, HY - 116, 52, 126);
        c.strokeStyle = 'rgba(120,190,230,.6)';
        c.lineWidth = 3;
        for (const q of [-14, 0, 14]) {
          c.beginPath();
          c.moveTo(fx + q, HY - 110);
          c.lineTo(fx + q, HY + 6);
          c.stroke();
        }
        c.fillStyle = 'rgba(255,255,255,.9)';
        c.fillStyle = 'rgba(255,255,255,.9)';
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          c.arc(fx - 30 + i * 12, HY + 8, 10, 0, 7);
          c.fill();
        }
      }
    }
    if (t.id === 'volcano') {
      c.fillStyle = 'rgba(255,230,180,.9)';
      c.beginPath();
      c.arc(W * 0.15, HY * 0.75, 26, 0, 7);
      c.fill();
      for (const vx of [W * 0.17, W * 0.5, W * 0.83]) {
        c.fillStyle = '#3A2228';
        c.beginPath();
        c.moveTo(vx - 320, HY + 12);
        c.lineTo(vx - 60, HY - 150);
        c.lineTo(vx + 60, HY - 150);
        c.lineTo(vx + 320, HY + 12);
        c.fill();
        const lg = c.createRadialGradient(vx, HY - 160, 4, vx, HY - 160, 90);
        lg.addColorStop(0, 'rgba(255,220,90,1)');
        lg.addColorStop(0.4, 'rgba(255,110,30,.7)');
        lg.addColorStop(1, 'rgba(255,60,20,0)');
        c.fillStyle = lg;
        c.fillRect(vx - 100, HY - 260, 200, 200);
        c.strokeStyle = '#FF7A1A';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(vx - 20, HY - 150);
        c.quadraticCurveTo(vx - 60, HY - 80, vx - 110, HY);
        c.moveTo(vx + 25, HY - 150);
        c.quadraticCurveTo(vx + 50, HY - 70, vx + 90, HY);
        c.stroke();
        c.fillStyle = 'rgba(60,40,50,.55)';
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          c.arc(vx - 20 + i * 14, HY - 200 - i * 16, 22 + i * 4, 0, 7);
          c.fill();
        }
      }
      c.fillStyle = '#2A1C22';
      for (let x = -30; x < W + 60; x += 80 + r() * 60) {
        c.beginPath();
        c.moveTo(x - 60, HY + 12);
        c.lineTo(x, HY - 30 - r() * 30);
        c.lineTo(x + 60, HY + 12);
        c.fill();
      }
    }
    if (t.id === 'star') {
      for (let i = 0; i < 220; i++) {
        const z = r() * 1.8 + 0.4;
        c.globalAlpha = 0.4 + r() * 0.6;
        c.fillStyle = ['#FFFFFF', '#FFF3A8', '#A8E8FF', '#FFB8F0'][i % 4];
        c.fillRect(r() * W, r() * (HY + 30), z, z);
      }
      c.globalAlpha = 1;
      const neb = c.createRadialGradient(W * 0.3, HY * 0.35, 10, W * 0.3, HY * 0.35, HY * 0.6);
      neb.addColorStop(0, 'rgba(255,95,210,.35)');
      neb.addColorStop(1, 'rgba(255,95,210,0)');
      c.fillStyle = neb;
      c.fillRect(0, 0, W, H);
      const pl = (x, y, R, a, b) => {
        const pg = c.createLinearGradient(x - R, y - R, x + R, y + R);
        pg.addColorStop(0, a);
        pg.addColorStop(1, b);
        c.fillStyle = pg;
        c.beginPath();
        c.arc(x, y, R, 0, 7);
        c.fill();
      };
      for (const k of [0, 1, 2]) {
        const px = W * (0.1 + k * 0.33);
        pl(px + 120, HY * 0.3, 38, '#FFD07A', '#E0603A');
        c.strokeStyle = 'rgba(255,230,170,.8)';
        c.lineWidth = 4;
        c.beginPath();
        c.ellipse(px + 120, HY * 0.3, 62, 14, -0.3, 0, 7);
        c.stroke();
        pl(px + 330, HY * 0.55, 18, '#8AE0FF', '#4A6AFF');
        const nb = c.createRadialGradient(px, HY * 0.4, 10, px, HY * 0.4, 180);
        nb.addColorStop(0, 'rgba(255,95,210,.3)');
        nb.addColorStop(1, 'rgba(255,95,210,0)');
        c.fillStyle = nb;
        c.fillRect(px - 180, 0, 360, HY + 40);
      }
    }
    return cv;
  }
  const mk = (w, h, f) => {
    const c0 = document.createElement('canvas');
    c0.width = w;
    c0.height = h;
    f(c0.getContext('2d'));
    return c0;
  };
  function sprites() {
    const S = E && E.SPR;
    if (!S || S.cactus) return;
    const sh = (c, x, y, w) => {
      c.fillStyle = 'rgba(40,30,20,.22)';
      c.beginPath();
      c.ellipse(x, y, w, 9, 0, 0, 7);
      c.fill();
    };
    S.cactus = mk(160, 260, c => {
      sh(c, 80, 252, 48);
      c.fillStyle = '#3FA05A';
      c.strokeStyle = '#1E4A2C';
      c.lineWidth = 6;
      c.lineJoin = 'round';
      const arm = (x, y, dir) => {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + dir * 34, y);
        c.quadraticCurveTo(x + dir * 44, y, x + dir * 44, y - 12);
        c.lineTo(x + dir * 44, y - 60);
        c.arc(x + dir * 33, y - 60, 11, 0, Math.PI, true);
        c.lineTo(x + dir * 22, y - 20);
        c.lineTo(x, y - 20);
        c.closePath();
        c.fill();
        c.stroke();
      };
      arm(66, 150, -1);
      arm(94, 120, 1);
      c.beginPath();
      c.roundRect(58, 30, 44, 224, 22);
      c.fill();
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(70, 50);
      c.lineTo(70, 240);
      c.stroke();
      c.fillStyle = '#FF6FA8';
      c.beginPath();
      c.arc(80, 30, 9, 0, 7);
      c.fill();
    });
    for (let k = 0; k < 2; k++)
      S['mesa' + k] = mk(260, 200, c => {
        sh(c, 130, 192, 110);
        c.fillStyle = k ? '#C9744A' : '#D9865A';
        c.strokeStyle = '#6A3A24';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(20, 194);
        c.lineTo(48, 40 + k * 20);
        c.lineTo(212, 40 + k * 20);
        c.lineTo(240, 194);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,.18)';
        c.fillRect(50, 44 + k * 20, 160, 14);
        c.fillStyle = 'rgba(0,0,0,.12)';
        c.fillRect(60, 100, 140, 10);
        c.fillRect(56, 150, 150, 10);
      });
    S.jtree = mk(240, 340, c => {
      sh(c, 120, 332, 70);
      c.fillStyle = '#6B4A2A';
      c.strokeStyle = '#2E2014';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(108, 330);
      c.quadraticCurveTo(100, 200, 116, 120);
      c.lineTo(132, 120);
      c.quadraticCurveTo(140, 220, 134, 330);
      c.closePath();
      c.fill();
      c.stroke();
      const lf = (x, y, a, col) => {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.fillStyle = col;
        c.strokeStyle = '#123A1E';
        c.lineWidth = 5;
        c.beginPath();
        c.ellipse(52, 0, 58, 20, 0, 0, 7);
        c.fill();
        c.stroke();
        c.restore();
      };
      for (const [a, col] of [
        [-2.6, '#2E9A4A'],
        [-2.1, '#38AD55'],
        [-1.6, '#2E9A4A'],
        [-1.1, '#38AD55'],
        [-0.55, '#2E9A4A'],
        [0, '#44B860'],
      ])
        lf(124, 120, a, col);
      c.fillStyle = '#6B3A1A';
      c.beginPath();
      c.arc(118, 128, 9, 0, 7);
      c.arc(132, 130, 9, 0, 7);
      c.fill();
    });
    S.ruin = mk(160, 280, c => {
      sh(c, 80, 272, 60);
      c.fillStyle = '#9AA08A';
      c.strokeStyle = '#3E4236';
      c.lineWidth = 6;
      c.beginPath();
      c.roundRect(30, 240, 100, 34, 6);
      c.fill();
      c.stroke();
      c.beginPath();
      c.roundRect(46, 60, 68, 184, 6);
      c.fill();
      c.stroke();
      c.beginPath();
      c.roundRect(24, 30, 112, 36, 6);
      c.fill();
      c.stroke();
      c.fillStyle = '#4FA65A';
      c.beginPath();
      c.ellipse(60, 40, 30, 12, 0.2, 0, 7);
      c.ellipse(96, 150, 18, 30, 0, 0, 7);
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,.18)';
      c.lineWidth = 3;
      for (const y of [110, 160, 200]) {
        c.beginPath();
        c.moveTo(48, y);
        c.lineTo(112, y);
        c.stroke();
      }
    });
    S.bush = mk(160, 110, c => {
      sh(c, 80, 104, 60);
      c.fillStyle = '#2F9046';
      c.strokeStyle = '#123A1E';
      c.lineWidth = 5;
      c.beginPath();
      c.arc(50, 70, 32, Math.PI, 0);
      c.arc(84, 58, 38, Math.PI, 0);
      c.arc(116, 72, 30, Math.PI, 0);
      c.lineTo(146, 104);
      c.lineTo(18, 104);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#FFD24A';
      c.beginPath();
      c.arc(64, 62, 6, 0, 7);
      c.arc(104, 58, 6, 0, 7);
      c.fill();
    });
    S.lrock = mk(220, 200, c => {
      sh(c, 110, 192, 90);
      c.fillStyle = '#4A3A40';
      c.strokeStyle = '#1A1216';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(20, 192);
      c.lineTo(40, 90);
      c.lineTo(96, 40);
      c.lineTo(160, 60);
      c.lineTo(200, 192);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = '#FF7A1A';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(96, 48);
      c.lineTo(110, 100);
      c.lineTo(92, 140);
      c.lineTo(104, 188);
      c.moveTo(150, 70);
      c.lineTo(140, 120);
      c.stroke();
    });
    S.vent = mk(160, 200, c => {
      sh(c, 80, 192, 60);
      const g = c.createRadialGradient(80, 60, 4, 80, 60, 70);
      g.addColorStop(0, 'rgba(255,220,90,.95)');
      g.addColorStop(1, 'rgba(255,90,20,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 160, 140);
      c.fillStyle = '#3A2A30';
      c.strokeStyle = '#1A1216';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(20, 192);
      c.lineTo(56, 96);
      c.lineTo(104, 96);
      c.lineTo(140, 192);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#FF8A2A';
      c.beginPath();
      c.ellipse(80, 98, 24, 8, 0, 0, 7);
      c.fill();
    });
    for (let k = 0; k < 2; k++)
      S['crys' + k] = mk(160, 260, c => {
        const g = c.createRadialGradient(80, 140, 8, 80, 140, 110);
        g.addColorStop(0, k ? 'rgba(95,240,255,.45)' : 'rgba(255,95,210,.45)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, 160, 260);
        const cr = (x, h, w, col) => {
          c.fillStyle = col;
          c.strokeStyle = '#1A1040';
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(x, 250 - h);
          c.lineTo(x + w, 250 - h * 0.75);
          c.lineTo(x + w, 250);
          c.lineTo(x - w, 250);
          c.lineTo(x - w, 250 - h * 0.75);
          c.closePath();
          c.fill();
          c.stroke();
          c.fillStyle = 'rgba(255,255,255,.5)';
          c.beginPath();
          c.moveTo(x, 250 - h + 8);
          c.lineTo(x - w * 0.5, 250 - h * 0.72);
          c.lineTo(x - w * 0.5, 240);
          c.lineTo(x - w * 0.1, 240);
          c.closePath();
          c.fill();
        };
        cr(52, 150, 22, k ? '#5FE0FF' : '#FF6FD8');
        cr(104, 210, 26, k ? '#7A8CFF' : '#B07CFF');
        cr(80, 110, 18, k ? '#9AF7FF' : '#FFA0EA');
      });
    S.starp = mk(120, 120, c => {
      c.fillStyle = '#FFE36B';
      c.strokeStyle = '#7A5A10';
      c.lineWidth = 5;
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          R = i % 2 ? 22 : 50;
        c.lineTo(60 + Math.cos(a) * R, 62 + Math.sin(a) * R);
      }
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#1C1B3A';
      c.beginPath();
      c.arc(50, 58, 4, 0, 7);
      c.arc(70, 58, 4, 0, 7);
      c.fill();
    });
  }
  /* intro */
  const INTRO = 2.8;
  K.pre = S => {
    S.k18re = !!(S.G && S.G.cd > 0 && !S.G.fin && !(S.G.intro > 0));
  };
  K.init = (S, G) => {
    G.intro = 0;
    {
      const id = window.KartTracks && KartTracks.cur && KartTracks.cur.id,
        f = { star: 1.035 }[id];
      if (f && !G.tt) for (const C of G.cpu) if (C.top) C.top *= f;
    }
    if (S.k18re || G.kl || G.tt || S.k18skipAll) return;
    G.intro = INTRO;
  };
  K.intro = S => !!(S && S.G && S.G.intro > 0);
  const ease = p => (p < 0 ? 0 : p > 1 ? 1 : 1 - Math.pow(1 - p, 3));
  K.fz = G => {
    if (!(G.intro > 0)) return 0;
    const e = ease(1 - G.intro / INTRO);
    return -E.SEG * 26 * (1 - e);
  };
  K.fh = G => {
    if (!(G.intro > 0)) return 0;
    const e = ease(1 - G.intro / INTRO);
    return 2400 * Math.pow(1 - e, 1.2);
  };
  K.skip = S => {
    const G = S.G;
    if (!G || !(G.intro > 0)) return false;
    G.intro = 0;
    try {
      E.KA.sfx('tap');
    } catch (e) {
      report(e);
    }
    return true;
  };
  K.step = (S, G, dt) => {
    if (G.fin && !G.k18fin) {
      G.k18fin = 1;
      try {
        if (G.fin.place <= 3) E.KX.react('cheer', 2.2);
      } catch (e) {
        report(e);
      }
    }
  };
  K.hit = (S, px, py) => {
    if (K.skip(S)) return true;
    const G = S.G;
    if (!G || !(G.cd > 0)) return false;
    const r = K.rect();
    if (!r || !K.canPick(S)) return false;
    if (px < r[0] || px > r[0] + r[2] || py < r[1] || py > r[1] + r[3]) return false;
    const lv = K.level(),
      ok = WH.filter(w => w.lv <= lv),
      cur = K.wheel(),
      i = ok.indexOf(cur);
    put('gn-kart-wh', ok[(i + 1) % ok.length].id);
    try {
      E.KA.sfx('tap');
    } catch (e) {
      report(e);
    }
    try {
      navigator.vibrate && navigator.vibrate(8);
    } catch (e) {
      report(e);
    }
    return true;
  };
  K.canPick = S => !(S.G && S.G.kl);
  K.rect = () => {
    const r = window.KartModes && KartModes.rect && KartModes.rect();
    return r ? [r[0], r[1] + r[3] * 1.15, r[2], r[3]] : null;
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
      if (G.intro > 0) {
        const p = 1 - G.intro / INTRO;
        /* letterbox */ const bh = Math.min(1, p * 6, G.intro * 4) * 90;
        c.fillStyle = '#0E0C22';
        c.fillRect(0, 0, VW, bh);
        c.fillRect(0, VH - bh, VW, bh);
        const tn = (window.KartTracks && KartTracks.cur && KartTracks.cur.n) || '';
        c.globalAlpha = Math.min(1, p * 5);
        c.fillStyle = '#fff';
        c.font = `900 28px ${FONT}`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(tn.toUpperCase(), VW / 2, VH - bh * 0.62);
        const cup = S.gp ? (((window.KartModes && KartModes.MODES) || []).find(m => m.id === S.gp.cup) || {}).n : '';
        if (cup) {
          c.font = `800 15px ${FONT}`;
          c.fillStyle = '#FFD24A';
          c.fillText(cup + ' · RACE ' + (S.gp.r + 1) + '/3', VW / 2, VH - bh * 0.62 - 28);
        }
        /* racers */ const L = [
          { n: E.myName ? E.myName() : 'YOU', col: E.myCol ? E.myCol() : '#FF2D87', me: 1 },
        ].concat(G.cpu.filter(C => !C.hide).map(C => ({ n: C.name, col: C.col })));
        c.textAlign = 'left';
        L.forEach((o, i) => {
          const a = Math.max(0, Math.min(1, (p - 0.08 - i * 0.05) * 6)),
            kw2 = VH * 0.12 + L.length * 42 > VH - 96,
            x = -180 + a * 196 + (kw2 ? (i % 2) * 180 * a : 0),
            y = VH * 0.12 + (kw2 ? i >> 1 : i) * 42;
          c.globalAlpha = a * 0.95;
          c.fillStyle = 'rgba(28,27,58,.78)';
          c.beginPath();
          c.roundRect(x, y, 170, 34, 17);
          c.fill();
          c.fillStyle = o.col;
          c.beginPath();
          c.arc(x + 18, y + 17, 10, 0, 7);
          c.fill();
          c.lineWidth = 2;
          c.strokeStyle = '#fff';
          c.stroke();
          c.fillStyle = o.me ? '#FF9CC6' : '#fff';
          c.font = `900 16px ${FONT}`;
          c.fillText((o.n || '').slice(0, 12).toUpperCase(), x + 36, y + 18);
        });
        c.globalAlpha = 0.6 + 0.4 * Math.sin(p * 18);
        c.textAlign = 'center';
        c.fillStyle = '#fff';
        c.font = `800 15px ${FONT}`;
        c.fillText('Tap to skip', VW / 2, VH - bh * 0.2);
        c.globalAlpha = 1;
      } else if (G.cd > 0) {
        const r = K.rect();
        if (r && K.canPick(S)) {
          const w = K.wheel(),
            lv = K.level(),
            nx = WH.find(x => x.lv > lv);
          c.globalAlpha = 0.92;
          c.beginPath();
          c.roundRect(r[0], r[1], r[2], r[3], r[3] / 2);
          c.fillStyle = '#7FD3FF';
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
          c.fillText('WHEELS', r[0] + r[2] / 2, r[1] + 12 * k);
          c.font = `900 ${Math.round(15 * k)}px ${FONT}`;
          c.fillText(w.n, r[0] + r[2] / 2, r[1] + 28 * k);
          if (nx && r[3] >= 40) {
            c.font = `800 11px ${FONT}`;
            c.fillStyle = '#fff';
            c.strokeStyle = 'rgba(28,27,58,.8)';
            c.lineWidth = 3;
            const tx = '🔒 ' + nx.n.toLowerCase() + ' at level ' + nx.lv;
            c.strokeText(tx, r[0] + r[2] / 2, r[1] + r[3] + 10);
            c.fillText(tx, r[0] + r[2] / 2, r[1] + r[3] + 10);
          }
        }
      }
    } finally {
      c.restore();
    }
  };
})();
/*
 * two more tracks (Sprinkle Speedway, Coral Cove), the Sugar Cup, and better item feel. Everything
 * lives in this block; the 3D view only calls __ktrk.proto / FAR / deco / fx. Original art, no words
 * on screen. Item feel: tap while the item box spins to stop it at once; shells leave a coloured
 * streak; hits, throws, mushrooms, the horn and lightning get a burst you can see; a red shell coming
 * at you is a red light closing in from behind. Off: window.__ktrkFx=0
 */
(function () {
  const K = {};
  window.__ktrk = K;
  const NEW = [
    {
      id: 'candy',
      n: 'Sprinkle Speedway',
      bpm: 148,
      T: [668, 745],
      B: [1, 0],
      fog: [255, 222, 238],
      map: {
        '#4FB847': '#8FDDB8',
        '#6CD25C': '#B4F0D2',
        '#46A940': '#82D3AD',
        '#5EC352': '#A6E8C8',
        '#E9D49A': '#FFE9C9',
        '#F0DDA8': '#FFF4DF',
        '#E8394B': '#FF5FA2',
        '#565C72': '#80566B',
        '#4B5066': '#6E4659',
        '#5E6580': '#93687D',
        '#565C74': '#7D5468',
        '#626982': '#8A5F74',
        '#5C6279': '#845A6E',
        '#686F88': '#91667B',
        '#3A3D4E': '#5B3A4B',
        '#3E3552': '#8A4F78',
        '#463C5C': '#965A84',
        '#6E6A80': '#C987AE',
        '#77738A': '#D494BA',
        '#3F6FD8': '#FF8FC4',
        '#6CCB5A': '#FFB3D4',
        '#3E9A44': '#FF9EC8',
        '#2F7A38': '#F285B4',
        '#B9A88E': '#FFE3B8',
        '#7D6B55': '#D99A5B',
        '#5E5280': '#B0659A',
        '#54497A': '#A65B90',
        '#7A6EA0': '#FFC4E2',
      },
      sky: ['#3FA4FF', '#8CCBFF', '#FFE0F0'],
      surf: [
        [290, 320, 'mud'],
        [560, 590, 'mud'],
        [930, 960, 'mud'],
      ],
    },
    {
      id: 'reef',
      n: 'Coral Cove',
      bpm: 134,
      T: [480, 560],
      B: [1, 0],
      fog: [84, 186, 204],
      map: {
        '#4FB847': '#E4D29C',
        '#6CD25C': '#F0E0AE',
        '#46A940': '#D8C48C',
        '#5EC352': '#E8D6A2',
        '#E9D49A': '#F6C9A0',
        '#F0DDA8': '#FBD8B4',
        '#E8394B': '#FF7A5C',
        '#565C72': '#50698A',
        '#4B5066': '#435A78',
        '#5E6580': '#6480A0',
        '#565C74': '#4F6A86',
        '#626982': '#597694',
        '#5C6279': '#54708D',
        '#686F88': '#617F9C',
        '#3A3D4E': '#2B4258',
        '#3E3552': '#1F5F7E',
        '#463C5C': '#266B8C',
        '#6E6A80': '#3E8FA8',
        '#77738A': '#479AB2',
        '#3F6FD8': '#1FB5B0',
        '#6CCB5A': '#F2A6B4',
        '#3E9A44': '#E88A9C',
        '#2F7A38': '#D8788C',
        '#B9A88E': '#F7D9B0',
        '#7D6B55': '#F08A6A',
        '#5E5280': '#2A7C98',
        '#54497A': '#246F8A',
        '#7A6EA0': '#7FE3DC',
      },
      sky: ['#0E6FA6', '#2FAFCB', '#A6F0E4'],
      surf: [
        [240, 275, 'sand'],
        [690, 725, 'sand'],
        [905, 935, 'sand'],
      ],
    },
  ];
  const LAY = {
    candy: r => {
      r(0, 40, 0, 0, 0);
      r(20, 65, 20, 2, -4);
      r(20, 46, 20, -3, 8);
      r(20, 69, 20, 2, -2);
      r(10, 10, 10, 0, 8);
      r(10, 10, 10, 0, -8);
      r(10, 10, 10, 0, 8);
      r(10, 10, 10, 0, -8);
      r(15, 38, 15, -6, 11);
      r(15, 28, 15, 5, 9);
      r(15, 26, 15, -5, -9);
      r(25, 80, 25, 0, 3);
      r(15, 28, 15, 5, -1);
      r(20, 42, 20, -2, -7);
      r(15, 45, 15, 5, 6);
      r(20, 47, 20, 2, -9);
    },
    reef: r => {
      r(0, 40, 0, 0, 0);
      r(15, 42, 15, 5, 3);
      r(20, 52, 20, -2, 0);
      r(20, 58, 20, -2, 11);
      r(20, 51, 20, -3, -3);
      r(15, 32, 15, 5, -4);
      r(25, 80, 25, 0, -1);
      r(20, 35, 20, 2, -5);
      r(15, 45, 15, -5, 0);
      r(20, 49, 20, 3, -2);
      r(15, 37, 15, -5, -6);
      r(20, 39, 20, -2, 4);
      r(20, 38, 20, -3, -2);
    },
  };
  const CUP = { id: 'cup5', n: 'SUGAR CUP', cup: ['candy', 'reef', 'beach'] };
  K.NEW = NEW;
  K.CUP = CUP;
  /* far hills + mountains (whipped-cream caps / reef walls) */
  K.FAR = {
    candy: [['#FFB3D4', '#FF9EC8', '#FFD0E4'], ['#F3A6D0', '#C99BE8'], 1],
    reef: [['#E7A0A8', '#D98FB0', '#F2BBA2'], ['#2B86A8', '#236F96'], 0],
  };
  const TREE = {
      candy: ['lolli0', 'lolli1', 'icecone', 'cupcake', 'lolli2'],
      reef: ['coral0', 'kelp', 'coral1', 'coral2', 'kelp'],
    },
    LOW = { candy: 'gumdrop', reef: 'anem' };
  let on = 0;
  K.install = SPR => {
    const K16 = window.KartTracks;
    if (!K16 || on) return;
    on = 1;
    for (const t of NEW) if (!K16.TRACKS.find(x => x.id === t.id)) K16.TRACKS.push(t);
    const L0 = K16.layout,
      P0 = K16.post,
      S0 = K16.sky,
      T0 = K16.tuft,
      R0 = K16.sprites;
    K16.layout = (road, last, SEG) => {
      const f = LAY[K16.cur.id];
      if (!f) return L0(road, last, SEG);
      f(road);
      road(30, 40, 30, 0, -last() / SEG);
      return true;
    };
    K16.post = (segs, r) => {
      const id = K16.cur.id;
      if (!LAY[id]) return P0(segs, r);
      for (const s of segs) {
        if (s.tun) continue;
        s.sp = s.sp.map(p => {
          if (/^(tree|palm)/.test(p.k)) {
            const L = TREE[id];
            return { ...p, k: L[Math.floor(r() * L.length)], w: p.w * (id === 'reef' ? 1.05 : 0.95) };
          }
          if (p.k === 'flw') return { ...p, k: LOW[id], w: 0.24 };
          if (p.k === 'pipe') return { ...p, k: id === 'candy' ? 'donut' : 'clam', w: 0.34 };
          return p;
        });
      }
      const t = NEW.find(q => q.id === id);
      for (const [a, b, k] of t.surf)
        for (let n = a; n <= b && n < segs.length; n++) {
          const s = segs[n];
          if (!s.tun && !s.ramp && s.pad === undefined && !s.boxes) s.surf = k;
        }
    };
    K16.tuft = alt =>
      K16.cur.id === 'candy'
        ? alt
          ? 'rgba(255,120,180,.4)'
          : 'rgba(255,255,255,.4)'
        : K16.cur.id === 'reef'
          ? alt
            ? 'rgba(200,150,110,.35)'
            : 'rgba(255,255,255,.25)'
          : T0(alt);
    K16.sky = (cv, HY) => {
      const t = K16.cur;
      if (!LAY[t.id]) return S0(cv, HY);
      const c = cv.getContext('2d'),
        g = c.createLinearGradient(0, 0, 0, HY + 40);
      g.addColorStop(0, t.sky[0]);
      g.addColorStop(0.6, t.sky[1]);
      g.addColorStop(1, t.sky[2]);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = g;
      c.fillRect(0, 0, cv.width, cv.height);
      back(c, t.id, cv.width, HY + 6, 1);
      return cv;
    };
    K16.sprites = () => {
      R0();
      sprites(SPR);
    };
    try {
      const M = window.KartModes && KartModes.MODES;
      if (M && !M.find(m => m.id === CUP.id)) M.push(CUP);
    } catch (e) {
      report(e);
    }
    try {
      const P = window.GNK3D && (GNK3D.panos = GNK3D.panos || {});
      if (P)
        for (const t of NEW) {
          let u = null;
          Object.defineProperty(P, t.id, {
            configurable: true,
            enumerable: false,
            get() {
              if (!u) {
                const cv = document.createElement('canvas');
                cv.width = 1600;
                cv.height = 400;
                back(cv.getContext('2d'), t.id, 1600, 372, 1.15);
                u = cv.toDataURL('image/png');
              }
              return u;
            },
          });
        }
    } catch (e) {
      report(e);
    }
  };
  /* painted backdrop strip, wraps left to right; y0 = horizon */
  function back(c, id, W, y0, q) {
    let s = 7;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const ridge = (col, h, a, k, ph) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, y0 + 60);
      for (let x = 0; x <= W; x += 6) {
        const u = (x / W) * Math.PI * 2;
        c.lineTo(x, y0 - h - a * (0.5 + 0.5 * Math.sin(u * k + ph)) - a * 0.4 * Math.sin(u * (k * 2 + 1) + ph * 2));
      }
      c.lineTo(W, y0 + 60);
      c.fill();
    };
    if (id === 'candy') {
      const puff = (x, y, k, col) => {
        c.fillStyle = col;
        c.beginPath();
        for (const [a, b, R] of [
          [-34, 4, 20],
          [-12, -10, 28],
          [18, -6, 25],
          [40, 5, 17],
        ]) {
          c.moveTo(x + a * k + R * k, y + b * k);
          c.arc(x + a * k, y + b * k, R * k, 0, 7);
        }
        c.fill();
      };
      for (let i = 0; i < 9; i++) {
        const x = 130 + (i * (W - 260)) / 8,
          y = y0 - 150 * q - r() * 90 * q,
          k = 0.8 + r() * 0.6;
        puff(x, y + 5, k, '#FFC4DF');
        puff(x, y, k, '#FFFFFF');
      }
      ridge('#D9B4F2', 46 * q, 34 * q, 5, 0);
      ridge('#FFA9D0', 22 * q, 26 * q, 7, 2);
      ridge('#FFC9E0', 4 * q, 18 * q, 9, 4);
    } else {
      c.fillStyle = 'rgba(210,255,248,.16)';
      for (let i = 0; i < 9; i++) {
        const x = ((i + 0.5) * W) / 9 + r() * 40,
          w = 26 + r() * 40;
        c.beginPath();
        c.moveTo(x - w * 0.3, 0);
        c.lineTo(x + w * 0.3, 0);
        c.lineTo(x + w * 1.5, y0 + 30);
        c.lineTo(x - w * 0.4, y0 + 30);
        c.fill();
      }
      ridge('#2C8FB2', 50 * q, 42 * q, 5, 1);
      ridge('#3FA6B8', 24 * q, 30 * q, 8, 3);
      for (let i = 0; i < 26; i++) {
        const x = 20 + r() * (W - 40),
          y = y0 + 8,
          h = (26 + r() * 46) * q;
        c.strokeStyle = ['#F2798F', '#F6A35C', '#B57BE0', '#4FC79A'][i % 4];
        c.lineWidth = 8 * q;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x, y + 30);
        c.lineTo(x, y - h);
        for (const [a, b] of [
          [-1, 0.35],
          [1, 0.55],
          [-1, 0.7],
        ]) {
          c.moveTo(x, y - h * b);
          c.lineTo(x + a * h * 0.32, y - h * b - h * 0.3);
        }
        c.stroke();
      }
    }
  }
  /* flat pictures for phones without the 3D view */
  function sprites(S) {
    if (!S || S.lolli0) return;
    const mk = (w, h, f) => {
        const v = document.createElement('canvas');
        v.width = w;
        v.height = h;
        const c = v.getContext('2d');
        c.lineWidth = 6;
        c.lineJoin = c.lineCap = 'round';
        c.strokeStyle = '#1C1B3A';
        f(c);
        return v;
      },
      ci = (c, x, y, r, col, ln) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
        if (ln) c.stroke();
      };
    [
      ['#FF5FA2', '#fff'],
      ['#3FA9FF', '#FFF2A8'],
      ['#A66BFF', '#FFD24A'],
    ].forEach(
      (q, k) =>
        (S['lolli' + k] = mk(200, 320, c => {
          c.fillStyle = '#fff';
          c.fillRect(93, 150, 14, 164);
          c.strokeRect(93, 150, 14, 164);
          ci(c, 100, 96, 84, q[0], 1);
          for (const [R, j] of [
            [66, 1],
            [50, 0],
            [34, 1],
            [18, 0],
          ])
            ci(c, 100, 96, R, q[j]);
        })),
    );
    S.icecone = mk(180, 300, c => {
      c.fillStyle = '#E8A85C';
      c.beginPath();
      c.moveTo(36, 130);
      c.lineTo(144, 130);
      c.lineTo(90, 294);
      c.closePath();
      c.fill();
      c.stroke();
      ci(c, 90, 100, 56, '#FF9EC8', 1);
      ci(c, 90, 48, 40, '#FFF4DF', 1);
      ci(c, 90, 12, 10, '#E8394B');
    });
    S.cupcake = mk(200, 220, c => {
      c.fillStyle = '#5CC8E8';
      c.beginPath();
      c.moveTo(34, 120);
      c.lineTo(166, 120);
      c.lineTo(146, 214);
      c.lineTo(54, 214);
      c.closePath();
      c.fill();
      c.stroke();
      for (const [y, w] of [
        [110, 84],
        [78, 62],
        [48, 38],
      ]) {
        c.fillStyle = '#FFB3D4';
        c.beginPath();
        c.ellipse(100, y, w, 24, 0, 0, 7);
        c.fill();
        c.stroke();
      }
      ci(c, 100, 20, 13, '#E8394B', 1);
    });
    S.donut = mk(200, 200, c => {
      ci(c, 100, 100, 92, '#D99A5B', 1);
      ci(c, 100, 100, 80, '#FF8FC4');
      ci(c, 100, 100, 32, '#8FDDB8', 1);
    });
    S.gumdrop = mk(120, 90, c => {
      c.fillStyle = '#FFB84A';
      c.beginPath();
      c.moveTo(10, 84);
      c.quadraticCurveTo(16, 8, 60, 8);
      c.quadraticCurveTo(104, 8, 110, 84);
      c.closePath();
      c.fill();
      c.stroke();
    });
    const br = col =>
      mk(220, 280, c => {
        for (const [w, s0] of [
          [30, '#1C1B3A'],
          [20, col],
        ]) {
          c.strokeStyle = s0;
          c.lineWidth = w;
          c.beginPath();
          c.moveTo(110, 270);
          c.lineTo(110, 50);
          c.moveTo(110, 190);
          c.lineTo(50, 140);
          c.lineTo(46, 80);
          c.moveTo(110, 150);
          c.lineTo(172, 110);
          c.lineTo(176, 54);
          c.stroke();
        }
      });
    S.coral0 = br('#FF7F94');
    S.coral1 = br('#FFA85C');
    S.coral2 = mk(220, 170, c => {
      c.fillStyle = '#B57BE0';
      c.beginPath();
      c.arc(110, 150, 96, Math.PI, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = '#D9B0F5';
      c.lineWidth = 7;
      for (const R of [72, 48, 24]) {
        c.beginPath();
        c.arc(110, 150, R, Math.PI, 0);
        c.stroke();
      }
    });
    S.kelp = mk(120, 340, c => {
      for (const [x, col] of [
        [36, '#2F9E6E'],
        [66, '#3DB884'],
        [90, '#2F9E6E'],
      ]) {
        c.strokeStyle = col;
        c.lineWidth = 16;
        c.beginPath();
        c.moveTo(x, 334);
        c.bezierCurveTo(x - 34, 240, x + 34, 150, x, 30 + x * 0.5);
        c.stroke();
      }
    });
    S.clam = mk(200, 140, c => {
      c.fillStyle = '#FFD0DC';
      c.beginPath();
      c.arc(100, 110, 84, Math.PI, 0);
      c.closePath();
      c.fill();
      c.stroke();
      ci(c, 100, 104, 18, '#fff', 1);
    });
    S.anem = mk(130, 90, c => {
      c.strokeStyle = '#FF9A7A';
      c.lineWidth = 11;
      for (let i = -3; i < 4; i++) {
        c.beginPath();
        c.moveTo(65 + i * 8, 86);
        c.lineTo(65 + i * 17, 22 + Math.abs(i) * 7);
        c.stroke();
      }
    });
  }
  /* 3D roadside pieces, unit size. add(geometry, matrix, colour); returns the height or 0 when the key is not ours */
  K.proto = (k, add, T, M4) => {
    const S = T.SphereGeometry,
      Cy = T.CylinderGeometry,
      To = T.TorusGeometry,
      Co = T.ConeGeometry,
      H = Math.PI / 2;
    let m,
      s = 11;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    if ((m = /^lolli(\d)$/.exec(k))) {
      const q = [
        ['#FF5FA2', '#FFFFFF'],
        ['#3FA9FF', '#FFF2A8'],
        ['#A66BFF', '#FFD24A'],
      ][m[1]];
      add(new Cy(0.035, 0.035, 0.8, 8), M4(0, 0.4, 0, 1), '#FFFFFF');
      add(new Cy(0.36, 0.36, 0.13, 24), M4(0, 1.02, 0, 1, 1, 1, 0, H), q[0]);
      for (const z of [-0.075, 0.075])
        [
          [0.3, 1],
          [0.21, 0],
          [0.13, 1],
          [0.05, 0],
        ].forEach(([R, j], i) => add(new Cy(R, R, 0.012, 20), M4(0, 1.02, z * (1 + i * 0.12), 1, 1, 1, 0, H), q[j]));
      add(new To(0.36, 0.035, 6, 24), M4(0, 1.02, 0, 1), q[1]);
      return 1.4;
    }
    if (k === 'icecone') {
      add(new Co(0.27, 0.75, 12), M4(0, 0.42, 0, 1, 1, 1, 0, Math.PI), '#E8A85C');
      for (let i = 0; i < 3; i++)
        add(new To(0.1 + i * 0.07, 0.012, 4, 14), M4(0, 0.3 + i * 0.19, 0, 1, 1, 1, 0, H), '#C47F38');
      add(new S(0.3, 14, 10), M4(0, 0.9, 0, 1), '#FF9EC8');
      add(new To(0.26, 0.05, 6, 16), M4(0, 0.8, 0, 1, 1, 1, 0, H), '#FF9EC8');
      add(new S(0.22, 14, 10), M4(0, 1.2, 0, 1), '#FFF4DF');
      add(new S(0.07, 8, 6), M4(0, 1.44, 0, 1), '#E8394B');
      return 1.5;
    }
    if (k === 'cupcake') {
      add(new Cy(0.38, 0.28, 0.42, 16), M4(0, 0.21, 0, 1), '#5CC8E8');
      for (let i = 0; i < 16; i += 2) {
        const a = (i / 16) * Math.PI * 2;
        add(
          new T.BoxGeometry(0.05, 0.42, 0.03),
          M4(Math.cos(a) * 0.335, 0.21, Math.sin(a) * 0.335, 1, 1, 1, H - a),
          '#DDF5FC',
        );
      }
      [
        [0.45, 0.4, 0.13],
        [0.62, 0.3, 0.12],
        [0.77, 0.19, 0.1],
      ].forEach(([y, R, t], i) => {
        add(new To(R - t * 0.4, t, 8, 18), M4(0, y, 0, 1, 1, 1, 0, H), i % 2 ? '#FFC4DE' : '#FFB3D4');
        add(new Cy(R * 0.7, R * 0.7, 0.12, 12), M4(0, y, 0, 1), '#FFB3D4');
      });
      for (let i = 0; i < 14; i++) {
        const a = r() * 6.3,
          y = 0.5 + r() * 0.3,
          R = 0.44 - (y - 0.45) * 0.75;
        add(
          new T.BoxGeometry(0.07, 0.025, 0.025),
          M4(Math.cos(a) * R, y + 0.06, Math.sin(a) * R, 1, 1, 1, r() * 6),
          ['#3FA9FF', '#FFD24A', '#FFFFFF', '#3DD68C'][i % 4],
        );
      }
      add(new S(0.09, 10, 8), M4(0, 0.95, 0, 1), '#E8394B');
      return 1.05;
    }
    if (k === 'donut') {
      add(new To(0.36, 0.17, 10, 24), M4(0, 0.52, 0, 1), '#D99A5B');
      add(new To(0.36, 0.168, 10, 24), M4(0, 0.52, 0.035, 1), '#FF8FC4');
      add(new To(0.36, 0.168, 10, 24), M4(0, 0.52, -0.035, 1), '#FF8FC4');
      for (let i = 0; i < 22; i++) {
        const a = r() * 6.3,
          z = i % 2 ? 1 : -1,
          R = 0.36 + (r() - 0.5) * 0.16;
        add(
          new T.BoxGeometry(0.075, 0.026, 0.026),
          M4(Math.cos(a) * R, 0.52 + Math.sin(a) * R, z * 0.2, 1, 1, 1, 0, 0, r() * 3),
          ['#FFFFFF', '#FFD24A', '#3FA9FF', '#3DD68C'][i % 4],
        );
      }
      return 1.05;
    }
    if (k === 'gumdrop') {
      [
        [-0.28, '#FF6FA8', 0.9],
        [0.02, '#FFB84A', 1.15],
        [0.31, '#7ED957', 0.85],
      ].forEach(([x, c, z]) => {
        add(new S(0.17, 12, 8, 0, Math.PI * 2, 0, H), M4(x, 0, x * 0.3, z, z * 1.5, z), c);
      });
      return 0.4;
    }
    if (k === 'coral0' || k === 'coral1') {
      const c = k === 'coral0' ? ['#FF7F94', '#FFB0BC'] : ['#FFA85C', '#FFD09A'],
        arm = (x, y, z, l, rx, rz, w) => {
          const q = M4(x, y, z, 1, 1, 1, 0, rx, rz),
            g = new Cy(w * 0.75, w, l, 8).translate(0, l / 2, 0);
          add(g, q, c[0]);
          add(new S(w * 0.95, 8, 6).translate(0, l, 0), q, c[1]);
        };
      arm(0, 0, 0, 1.05, 0, 0, 0.1);
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4;
        arm(0, 0.2 + i * 0.12, 0, 0.62 - i * 0.05, Math.sin(a) * 0.85, Math.cos(a) * 0.85, 0.07);
      }
      return 1.2;
    }
    if (k === 'coral2') {
      add(new S(0.42, 16, 10, 0, Math.PI * 2, 0, H), M4(0, 0, 0, 1, 1.05, 1), '#B57BE0');
      for (let i = 0; i < 5; i++)
        add(new To(0.43, 0.028, 5, 20, Math.PI), M4(0, 0, 0, 1, 1.05, 1, (i * Math.PI) / 5), '#D9B0F5');
      return 0.5;
    }
    if (k === 'kelp') {
      for (let j = 0; j < 4; j++) {
        const x = (j - 1.5) * 0.16,
          z = (j % 2) * 0.14 - 0.07,
          n = 6,
          h = 0.24 + (j % 3) * 0.04;
        for (let i = 0; i < n; i++)
          add(
            new S(0.09, 7, 5),
            M4(x + Math.sin(i * 1.1 + j) * 0.09, 0.12 + i * h, z, 0.75, 1.7, 0.3, j),
            i % 2 ? '#3DB884' : '#2F9E6E',
          );
      }
      return 1.6;
    }
    if (k === 'clam') {
      add(new S(0.42, 16, 8, 0, Math.PI * 2, 0, H), M4(0, 0.14, 0, 1, -0.3, 0.8), '#F7B6C6');
      add(new S(0.42, 16, 8, 0, Math.PI * 2, 0, H), M4(0, 0.3, -0.2, 1, 0.35, 0.8, 0, -0.75), '#FFD0DC');
      for (let i = -2; i < 3; i++)
        add(new To(0.41, 0.02, 4, 14, Math.PI), M4(i * 0.12, 0.32, -0.2, 0.35, 0.42, 1, H, -0.0), '#F79BB2');
      add(new S(0.12, 12, 8), M4(0, 0.26, 0.06, 1), '#FFFFFF');
      return 0.7;
    }
    if (k === 'anem') {
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          l = i ? 0.42 : 0.0;
        const q = M4(Math.cos(a) * l * 0.4, 0, Math.sin(a) * l * 0.4, 1, 1, 1, 0, Math.sin(a) * l, -Math.cos(a) * l);
        add(new Cy(0.035, 0.05, 0.42, 6).translate(0, 0.21, 0), q, '#FF9A7A');
        add(new S(0.055, 7, 5).translate(0, 0.44, 0), q, '#FFE0C4');
      }
      return 0.5;
    }
    return 0;
  };
  /* bigger landmarks beside and over the road, all instanced; about as many draws as the houses and rocks of the older tracks */
  K.deco = (id, D) => {
    if (!LAY[id]) return;
    const { T, root, TR, atI, M4, std, lam, mergeGeos, C3, segs, N, hw, LINE } = D,
      o = D.o;
    let sd = 21;
    const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const room = i => TR.room[Math.min(i, TR.N)] || 9,
      clear = (i, w) => {
        for (let k = -w; k <= w; k++) {
          const q = segs[(i + k + N) % N];
          if (q.tun || q.line || q.arch || q.ramp || q.boxes) return false;
        }
        return Math.min((i - LINE + N) % N, (LINE - i + N) % N) > 14;
      };
    const vc = em => lam(0xffffff, { vertexColors: true, emissive: em || 0 }),
      inst = (g, m, L, f) => {
        if (!L.length) return null;
        const q = new T.InstancedMesh(g, m, L.length);
        L.forEach((p, n) => q.setMatrixAt(n, f(p, n, q)));
        q.instanceMatrix.needsUpdate = true;
        if (q.instanceColor) q.instanceColor.needsUpdate = true;
        q.computeBoundingSphere();
        root.add(q);
        return q;
      };
    const geo = k => {
      const L = [];
      K.proto(k, (g, m, c) => L.push([g, m, c]), T, M4);
      const g = mergeGeos(L);
      for (const [q] of L) q.dispose();
      return g;
    };
    /* landmarks set back from the road */
    const big = [];
    let side = 1;
    for (let i = 14; i < N; i += 15) {
      side = -side;
      const c = segs[i].curve || 0,
        s = Math.abs(c) >= 3 ? -Math.sign(c) : side;
      if (room(i) > 4.6 && clear(i, 3)) big.push([i, s * (3.1 + r() * 0.6)]);
    }
    const ks = id === 'candy' ? ['cupcake', 'lolli0', 'donut', 'icecone'] : ['coral0', 'clam', 'coral2', 'coral1'],
      sz = id === 'candy' ? [1.15, 1.1, 1.1, 1.2] : [1.15, 0.95, 1.5, 1.2];
    ks.forEach((k, j) => {
      const m = inst(
        geo(k),
        vc(),
        big.filter((_, n) => n % 4 === j),
        ([i, x]) => {
          atI(TR, i, x, o, 0);
          const z = hw * sz[j] * (0.9 + r() * 0.3);
          return M4(o.p.x, o.p.y - 0.06, o.p.z, z, z, z, o.h + (x > 0 ? -0.5 : 0.5) + Math.PI);
        },
      );
      if (m) m.castShadow = true;
    });
    /* things to drive through: two iced doughnuts / two coral arches */
    let made = 0;
    for (const f of [0.16, 0.62, 0.86]) {
      let i = Math.round(N * f),
        n = 0;
      while (n++ < 40 && (!clear(i, 4) || Math.abs(segs[i].curve || 0) >= 2.5)) i = (i + 3) % N;
      if (n >= 40 || made >= 2) continue;
      made++;
      atI(TR, i, 0, o, 0);
      const R = hw * 1.62,
        L = [];
      if (id === 'candy') {
        L.push([new T.TorusGeometry(R, hw * 0.36, 12, 40), M4(0, 0, 0, 1), '#D99A5B']);
        for (const z of [-0.1, 0.1])
          L.push([new T.TorusGeometry(R, hw * 0.355, 12, 40), M4(0, 0, hw * z, 1), '#FF8FC4']);
        for (let k = 0; k < 70; k++) {
          const a = 0.1 + r() * 2.95,
            q = R + (r() - 0.5) * hw * 0.34;
          L.push([
            new T.BoxGeometry(hw * 0.13, hw * 0.04, hw * 0.04),
            M4(Math.cos(a) * q, Math.sin(a) * q, (k % 2 ? 1 : -1) * hw * 0.43, 1, 1, 1, 0, 0, r() * 3),
            ['#FFFFFF', '#FFD24A', '#3FA9FF', '#3DD68C', '#A66BFF'][k % 5],
          ]);
        }
      } else {
        for (let k = 0; k <= 22; k++) {
          const a = (Math.PI * k) / 22,
            w = hw * (0.2 + 0.07 * Math.sin(k * 2.3));
          L.push([
            new T.SphereGeometry(w, 8, 6),
            M4(Math.cos(a) * R, Math.sin(a) * R * 0.95, Math.sin(k) * 0.3, 1),
            k % 2 ? '#FF8FA2' : '#F27A90',
          ]);
          if (k % 2)
            L.push([
              new T.CylinderGeometry(w * 0.25, w * 0.45, hw * 0.4, 6).translate(0, hw * 0.3, 0),
              M4(Math.cos(a) * R, Math.sin(a) * R * 0.95, 0, 1, 1, 1, 0, 0, a - Math.PI / 2),
              ['#FFB84A', '#B57BE0', '#7FE3DC'][k % 3],
            ]);
        }
      }
      const g = mergeGeos(L);
      for (const [q] of L) q.dispose();
      const m = new T.Mesh(g, vc());
      m.position.copy(o.p);
      m.rotation.y = o.h;
      m.castShadow = true;
      root.add(m);
    }
    /* small bits scattered on the verge */
    const bit = [];
    for (let i = 0; i < N; i++) {
      if (segs[i].tun) continue;
      for (const s of [-1, 1]) {
        const l = Math.min(room(i), 5.5);
        if (l > 1.9 && r() < 0.8) bit.push([i, s * (1.62 + r() * (l - 1.7))]);
      }
    }
    if (id === 'candy') {
      const col = ['#FF5FA2', '#3FA9FF', '#FFD24A', '#FFFFFF', '#A66BFF', '#FF8A3D'].map(C3);
      inst(
        new T.CapsuleGeometry(0.075, 0.26, 3, 7).rotateZ(Math.PI / 2),
        std(0xffffff, { roughness: 0.35 }),
        bit,
        ([i, x], n, q) => {
          atI(TR, i, x, o, 0);
          q.setColorAt(n, col[n % 6]);
          const z = 1 + r() * 0.7;
          return M4(o.p.x, o.p.y + 0.05, o.p.z, z, z, z, r() * 6.3);
        },
      );
    } else {
      const col = ['#FF8A6A', '#FFD24A', '#F7B6C6', '#FFFFFF', '#C9A0F0'].map(C3),
        L = [];
      for (let k = 0; k < 5; k++)
        L.push([
          new T.ConeGeometry(0.075, 0.3, 5).rotateZ(-Math.PI / 2).translate(0.13, 0, 0),
          M4(0, 0.03, 0, 1, 0.7, 1, k * Math.PI * 0.4),
          '#ffffff',
        ]);
      inst(
        mergeGeos(L),
        vc(),
        bit.filter((_, n) => n % 2),
        ([i, x], n, q) => {
          atI(TR, i, x, o, 0);
          q.setColorAt(n, col[n % 5]);
          const z = 1 + r() * 0.8;
          return M4(o.p.x, o.p.y, o.p.z, z, z, z, r() * 6.3);
        },
      );
      /*
       * jellyfish hang over the verge, fish in small shoals between them; both move in the shader so
       * they cost nothing per frame
       */
      K.uT = K.uT || { value: 0 };
      const sway = (m, a, b) => {
        m.onBeforeCompile = sh => {
          sh.uniforms.uKt = K.uT;
          sh.vertexShader =
            'uniform float uKt;\n' +
            sh.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat kp=float(gl_InstanceID)*1.37;transformed.y+=sin(uKt*1.4+kp)*' +
                a +
                ';transformed.z+=sin(uKt*.6+kp)*' +
                b +
                ';\n#endif',
            );
        };
        return m;
      };
      const jl = [],
        fi = [];
      for (let i = 8; i < N; i += 11)
        for (const s of [-1, 1]) {
          if (segs[i].tun || room(i) < 3 || r() < 0.35) continue;
          if (r() < 0.5) jl.push([i, s * (1.9 + r() * 1.4), 2.6 + r() * 2.4]);
          else for (let k = 0; k < 5; k++) fi.push([i, s * (1.9 + r() * 1.3), 1.5 + r() * 1.9, s]);
        }
      const J = [
        [new T.SphereGeometry(0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M4(0, 0, 0, 1, 0.95, 1), '#ffffff'],
      ];
      for (let k = 0; k < 6; k++)
        J.push([
          new T.CylinderGeometry(0.025, 0.012, 0.75, 4).translate(0, -0.37, 0),
          M4(Math.cos(k * 1.05) * 0.24, 0, Math.sin(k * 1.05) * 0.24, 1),
          '#FFE6F4',
        ]);
      const jc = ['#FF9AD0', '#B9A0FF', '#8FE8FF'].map(C3);
      inst(mergeGeos(J), sway(vc(0x402848), '.22', '.1'), jl, ([i, x, y], n, q) => {
        atI(TR, i, x, o, 0);
        q.setColorAt(n, jc[n % 3]);
        const z = 1 + r() * 0.8;
        return M4(o.p.x, o.p.y + y, o.p.z, z, z, z, r() * 6);
      });
      const F = mergeGeos([
          [new T.SphereGeometry(0.17, 10, 7), M4(0, 0, 0, 0.45, 0.8, 1.35), '#ffffff'],
          [new T.ConeGeometry(0.14, 0.2, 4).rotateX(Math.PI / 2), M4(0, 0, -0.27, 0.3, 1.1, 1), '#FFF2C8'],
          [new T.SphereGeometry(0.03, 5, 4), M4(0.06, 0.03, 0.13, 1), '#1C1B3A'],
          [new T.SphereGeometry(0.03, 5, 4), M4(-0.06, 0.03, 0.13, 1), '#1C1B3A'],
        ]),
        fc = ['#FF9A3D', '#FFD84A', '#FF6F91', '#5FA8FF'].map(C3);
      inst(F, sway(vc(0x202020), '.12', '.7'), fi, ([i, x, y, s], n, q) => {
        atI(TR, i, x, o, 0);
        q.setColorAt(n, fc[((n / 5) | 0) % 4]);
        const z = 1.3 + r() * 0.6;
        return M4(
          o.p.x + (r() - 0.5),
          o.p.y + y,
          o.p.z + (r() - 0.5) * 2,
          z,
          z,
          z,
          o.h + (s > 0 ? 0 : Math.PI) + (r() - 0.5) * 0.4,
        );
      });
    }
  };
  /* item feel */
  /* a tap while the box is spinning stops it now; the same tap never also throws the item */
  K.stop = (G, d) => {
    if (window.__ktrkFx === 0) return false;
    if (d.ktS != null && G.t - d.ktS < 0.22 && G.t >= d.ktS) return true;
    if (d.roul > 0 && d.roul < 0.85 && !d.item) {
      d.roul = 0.001;
      d.ktS = G.t;
      return true;
    }
    return false;
  };
  const RB = ['#FF5F8F', '#FFD24A', '#3DD68C', '#3FA9FF', '#A66BFF'];
  K.fx = (G, E) => {
    if (K.uT) K.uT.value = E.t;
    if (window.__ktrkFx === 0 || G.intro > 0) return;
    const d = G.me,
      { emit, tv3, CC, pos, back, right, t, dt, st } = E,
      q =
        st.kt ||
        (st.kt = { mush: 0, spin: 0, roul: 0, hornT: G.hornT, fl: 0, inv: 0, sh: new WeakSet(), hz: new WeakMap() });
    const ring = (p, n, v, up, cols, size, life, kind) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.283 + Math.random() * 0.2,
            u = v * (0.8 + Math.random() * 0.4);
          emit(
            G,
            tv3(p.x, p.y, p.z),
            tv3(Math.cos(a) * u, up * (0.5 + Math.random()), Math.sin(a) * u),
            CC(cols[i % cols.length]),
            size * (0.8 + Math.random() * 0.5),
            life,
            kind || 'spark',
          );
        }
      },
      flash = (p, c, s, l, k) =>
        emit(
          G,
          tv3(p.x, p.y, p.z),
          tv3(0, 0, 0),
          CC(c)
            .clone()
            .multiplyScalar(k || 0.55),
          s,
          l,
          'glow',
        ),
      near = p => {
        const x = p.x - pos.x,
          z = p.z - pos.z;
        return x * x + z * z < 3600;
      },
      up = (p, h) => ({ x: p.x, y: p.y + h, z: p.z }),
      place = (z, x, h) => {
        E.at(E.TR, E.SEG, z, x, E.A, h);
        return E.A.p;
      };
    const chest = up(pos, 0.7);
    /* shells: a push when they leave, then a streak behind them */
    for (const p of G.shells) {
      const w = place(p.z, p.x, 0.25),
        col = p.k === 'red' ? '#FF4A4A' : '#4CF07A';
      if (!q.sh.has(p)) {
        q.sh.add(p);
        if (p.age < 0.2 && near(w)) {
          ring(up(pos, 0.5), 16, 4.5, 2.2, [col, '#FFFFFF'], 0.2, 0.32);
          flash(up(pos, 0.6), col, 1.1, 0.14);
          st.bump = Math.max(st.bump || 0, 0.3);
        }
      }
      if (near(w)) {
        emit(
          G,
          tv3(w.x, w.y, w.z),
          tv3((Math.random() - 0.5) * 0.6, 0.3, (Math.random() - 0.5) * 0.6),
          CC(col),
          0.42,
          0.3,
          'glow',
        );
        if (Math.random() < dt * 30)
          emit(
            G,
            tv3(w.x, w.y, w.z),
            tv3((Math.random() - 0.5) * 3, 1.5, (Math.random() - 0.5) * 3),
            CC('#FFFFFF'),
            0.13,
            0.3,
            'spark',
          );
      }
    }
    /* a banana that has just landed kicks up dust */
    for (const h of G.haz) {
      const f = h.fly > 0 ? 1 : 0;
      if (q.hz.get(h) === 1 && !f) {
        const w = place(h.z, h.x, 0.1);
        if (near(w)) {
          ring(w, 12, 2.6, 1.6, ['#FFE36B', '#FFFFFF'], 0.17, 0.35);
          for (let i = 0; i < 5; i++)
            emit(
              G,
              tv3(w.x, w.y, w.z),
              tv3((Math.random() - 0.5) * 2, 0.6, (Math.random() - 0.5) * 2),
              1,
              0.5,
              0.5,
              'dust',
            );
        }
      }
      q.hz.set(h, f);
    }
    /* a rival is hit: stars where it happened */
    for (const C of G.cpu) {
      const s = C.spin > 0 ? 1 : 0;
      if (s && !C.ktS && !C.hide) {
        const w = place(C.z, C.x, 0.7);
        if (near(w)) {
          ring(w, 26, 5, 4, ['#FFE36B', '#FFFFFF', '#FF8A3D'], 0.26, 0.55);
          flash(w, '#FFF2B0', 1.7, 0.16);
          const x = w.x - pos.x,
            z = w.z - pos.z;
          if (x * x + z * z < 200) d.shake = Math.max(d.shake || 0, 0.12);
        }
      }
      C.ktS = s;
    }
    /* I am hit */
    if (d.spin > 0 && !(q.spin > 0) && !(G.cd > 0)) {
      ring(chest, 30, 5.5, 4, ['#FF6B6B', '#FFE36B', '#FFFFFF'], 0.26, 0.55);
      flash(chest, '#FFD0A0', 1.9, 0.16);
      d.shake = Math.max(d.shake || 0, 0.3);
    }
    q.spin = d.spin > 0 ? d.spin : 0;
    /* mushroom: a kick, a ring at the back wheels, the view widens at once */
    if ((d.mush || 0) > q.mush + 0.05) {
      st.fov = Math.max(st.fov || 0, 1.35);
      const b = tv3(pos.x + back.x * 0.9, pos.y + 0.35, pos.z + back.z * 0.9);
      ring(b, 24, 3.6, 2.4, ['#FF7A2A', '#FFD24A', '#FFFFFF'], 0.24, 0.4);
      flash(b, '#FF9A3D', 1.5, 0.16);
      for (let i = 0; i < 6; i++)
        emit(
          G,
          tv3(b.x, b.y, b.z),
          tv3(back.x * 3 + (Math.random() - 0.5) * 2, 0.8, back.z * 3 + (Math.random() - 0.5) * 2),
          0,
          0.7,
          0.6,
          'dust',
        );
    }
    q.mush = d.mush || 0;
    /* star: a rainbow behind the kart */
    if (d.inv > 0) {
      if (!(q.inv > 0)) ring(chest, 36, 5, 4, RB, 0.28, 0.6, 'glit');
      for (let i = 0; i < 5; i++)
        if (Math.random() < dt * 45) {
          const s = (i - 2) * 0.24;
          emit(
            G,
            tv3(pos.x + back.x + right.x * s, pos.y + 0.3, pos.z + back.z + right.z * s),
            tv3(back.x * 1.5, 0.2, back.z * 1.5),
            CC(RB[i]),
            0.34,
            0.42,
            'glow',
          );
        }
    }
    q.inv = d.inv;
    /* the box has settled on an item */
    if (!(d.roul > 0) && q.roul > 0 && d.item)
      ring(up(pos, 1.5), 14, 2, 1.6, ['#FFF2B0', '#FFFFFF', '#FFD24A'], 0.17, 0.4, 'glit');
    q.roul = d.roul;
    /* horn: a ring rolling out over the road; lightning: sparks on every rival in sight */
    if (G.hornT != null && G.hornT !== q.hornT)
      ring(up(pos, 0.35), 54, 13, 0.8, ['#FFD24A', '#FF8A3D', '#FFFFFF'], 0.34, 0.5);
    q.hornT = G.hornT;
    if (G.flash > 0 && !(q.fl > 0))
      for (const C of G.cpu) {
        if (C.hide) continue;
        const w = place(C.z, C.x, 0);
        if (near(w))
          for (let i = 0; i < 9; i++)
            emit(
              G,
              tv3(w.x + (Math.random() - 0.5) * 0.5, w.y + i * 0.55, w.z + (Math.random() - 0.5) * 0.5),
              tv3(0, -1, 0),
              CC(i % 2 ? '#FFF07A' : '#FFFFFF'),
              0.5,
              0.3,
              'glow',
            );
      }
    q.fl = G.flash;
    /* a red shell on its way: a red light closing in from behind (it can be blocked with a banana or shell) */
    if (G.inc && G.inc.t > 0 && !G.fin) {
      const k = 0.9 + G.inc.t * 1.5,
        w = Math.sin(t * 7) * 0.35,
        b = tv3(pos.x + back.x * k + right.x * w, pos.y + 0.3, pos.z + back.z * k + right.z * w);
      emit(G, b, tv3(0, 0, 0), CC('#FF3030'), 0.6, 0.12, 'glow');
      emit(G, tv3(b.x, b.y, b.z), tv3(back.x * 2, 0.6, back.z * 2), CC('#FF8A6A'), 0.2, 0.3, 'spark');
    }
  };
})();
