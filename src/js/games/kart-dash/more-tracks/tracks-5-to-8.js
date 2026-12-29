/* Kart Dash: tracks 5 to 8, surfaces and the start of a race */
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

  K.env = e => {
    E = e;
  };
  const get = k => {
      return Saved.get(k);
    },
    put = (k, v) => {
      Saved.set(k, v);
    };
  /* wheels */
  const WH = [
    { id: 'std', n: 'STANDARD', lv: 1, m: 1, o: 1, s: 1 },
    { id: 'slick', n: 'SLICK', lv: 3, m: 1.012, o: 0.9, s: 0.9 },
    { id: 'off', n: 'OFF-ROAD', lv: 6, m: 0.992, o: 1.18, s: 1.2 },
  ];
  K.level = () => {
    try {
      return (window.PlayerStats && PlayerStats.level().L) || 1;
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
    const cap = MAX * KartArt.w().m * Math.min(1, f);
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
      // waterfall
      for (const fx of [W * 0.2, W * 0.55, W * 0.88]) {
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
    navigator.vibrate(8);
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
        // letterbox
        const bh = Math.min(1, p * 6, G.intro * 4) * 90;
        c.fillStyle = '#FFEAF3';
        c.fillRect(0, 0, VW, bh);
        c.fillRect(0, VH - bh, VW, bh);
        const tn = (window.KartTracks && KartTracks.cur && KartTracks.cur.n) || '';
        c.globalAlpha = Math.min(1, p * 5);
        c.fillStyle = '#C2337A';
        c.font = `700 30px ${FONT}`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(tn, VW / 2, VH - bh * 0.62);
        const cup = S.gp ? (((window.KartModes && KartModes.MODES) || []).find(m => m.id === S.gp.cup) || {}).n : '';
        if (cup) {
          c.font = `800 15px ${FONT}`;
          c.fillStyle = '#2A2D3A';
          c.fillText(cup + ' · RACE ' + (S.gp.r + 1) + '/3', VW / 2, VH - bh * 0.62 - 28);
        }
        // racers
        const L = [{ n: E.myName ? E.myName() : 'YOU', col: E.myCol ? E.myCol() : '#FF2D87', me: 1 }].concat(
          G.cpu.filter(C => !C.hide).map(C => ({ n: C.name, col: C.col })),
        );
        c.textAlign = 'left';
        L.forEach((o, i) => {
          const a = Math.max(0, Math.min(1, (p - 0.08 - i * 0.05) * 6)),
            kw2 = VH * 0.12 + L.length * 42 > VH - 96,
            x = -180 + a * 196 + (kw2 ? (i % 2) * 180 * a : 0),
            y = VH * 0.12 + (kw2 ? i >> 1 : i) * 42;
          c.globalAlpha = a * 0.95;
          c.fillStyle = 'rgba(255,255,255,.94)';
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
          c.fillStyle = o.me ? '#C2337A' : '#2A2D3A';
          c.font = `700 17px ${FONT}`;
          c.fillText((o.n || '').slice(0, 12), x + 36, y + 18);
        });
        c.globalAlpha = 0.6 + 0.4 * Math.sin(p * 18);
        c.textAlign = 'center';
        c.fillStyle = '#2A2D3A';
        c.font = `700 16px ${FONT}`;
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
