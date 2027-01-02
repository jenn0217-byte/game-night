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
  const link = {};
  window.KartExtras = link;
  let app = null;

  link.env = e => {
    app = e;
  };
  const get = k => {
      return Saved.get(k);
    },
    put = (k, v) => {
      Saved.set(k, v);
    };
  /* wheels */
  const WHEEL_KINDS = [
    { id: 'std', n: 'STANDARD', lv: 1, m: 1, o: 1, s: 1 },
    { id: 'slick', n: 'SLICK', lv: 3, m: 1.012, o: 0.9, s: 0.9 },
    { id: 'off', n: 'OFF-ROAD', lv: 6, m: 0.992, o: 1.18, s: 1.2 },
  ];
  link.level = () => {
    try {
      return (window.PlayerStats && PlayerStats.level().L) || 1;
    } catch (_) {
      return 1;
    }
  };
  link.wheel = () => {
    const v = get('gn-kart-wh');
    const w = WHEEL_KINDS.find(x => x.id === v) || WHEEL_KINDS[0];
    return w.lv <= link.level() ? w : WHEEL_KINDS[0];
  };
  link.wheels = () => WHEEL_KINDS.map(w => ({ ...w, locked: w.lv > link.level() }));
  link.pickWheel = id => put('gn-kart-wh', id);
  link.wm = () => link.wheel().m;
  link.wo = () => link.wheel().o;
  /* surfaces */
  link.top = (G, d, seg, top, off, MAX) => {
    const surf = seg && seg.surf;
    if (!surf || off || surf === 'ice' || d.inv > 0 || d.mush > 0 || d.boost > 0) return top;
    if (Math.abs(d.x) > 0.95) return top;
    const f = (surf === 'mud' ? 0.8 : 0.85) * link.wheel().s;
    const cap = MAX * KartArt.w().m * Math.min(1, f);
    if (top > cap) {
      if (G.t - (d.dustT || 0) > 0.09) {
        d.dustT = G.t;
        (G.puffs = G.puffs || []).push({
          x: (app.VW || 540) / 2 + (Math.random() - 0.5) * 70,
          y: (G.myY || 800) + 10,
          t: 0,
          dust: 1,
        });
      }
      return cap;
    }
    return top;
  };
  link.cpuF = (cs, rival) => {
    const surf = cs && cs.surf;
    if (!surf || surf === 'ice' || rival.bo > 0 || Math.abs(rival.x) > 0.95) return 1;
    return surf === 'mud' ? 0.84 : 0.88;
  };
  link.grip = (race, mine, seg) => (seg && seg.surf === 'ice' && !(mine.inv > 0) && Math.abs(mine.x) < 1 ? 2.4 : 11);
  const SURF = {
    sand: ['#E0BC76', '#DCB670'],
    mud: ['#6E4E30', '#694A2D'],
    ice: ['rgba(198,236,255,.9)', 'rgba(214,242,255,.9)'],
  };
  link.drawSurf = (ctx, sg, x1, y1, width, far, fog, poly, fc) => {
    const p = SURF[sg.surf];
    if (!p) return;
    const col = p[sg.i % 2];
    poly(ctx, x1, y1, width * 0.98, far.x, far.y, far.w * 0.98, col.startsWith('#') ? fc(col, fog) : col);
    if (sg.surf === 'ice') {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      const ym = (y1 + far.y) / 2,
        xm = (x1 + far.x) / 2,
        ww = (width + far.w) / 2;
      for (const u of [-0.5, 0.1, 0.6]) ctx.fillRect(xm + ww * u, ym, ww * 0.18, Math.max(1, (y1 - far.y) * 0.25));
    } else if (sg.i % 2 === 0) {
      const ym = (y1 + far.y) / 2,
        xm = (x1 + far.x) / 2,
        ww = (width + far.w) / 2,
        hh = Math.max(0.6, Math.min((y1 - far.y) * 0.7, ww * 0.03));
      for (const u of [-0.55, 0.05, 0.5]) {
        const ox = xm + ww * (u + ((sg.i * 37 + u * 10) % 7) / 30);
        ctx.fillStyle = sg.surf === 'mud' ? 'rgba(52,34,20,.45)' : 'rgba(176,128,64,.35)';
        ctx.beginPath();
        ctx.ellipse(ox, ym, ww * 0.11, hh, 0, 0, 7);
        ctx.fill();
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
  link.CUPS = CUPS;
  link.TRACKS = NEW;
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
  link.exitCol = i => {
    const id = window.KartTracks && KartTracks.cur && KartTracks.cur.id,
      e = EXIT[id];
    return e ? e[i] : ['rgba(190,230,255,.95)', 'rgba(255,255,240,.7)', 0.25][i];
  };
  let wrapped = 0;
  link.install = () => {
    const K16 = window.KartTracks;
    if (!K16 || wrapped) return;
    wrapped = 1;
    for (const t of NEW) if (!K16.TRACKS.find(x => x.id === t.id)) K16.TRACKS.push(t);
    for (const t of K16.TRACKS) if (TUN[t.id]) t.map = Object.assign({}, t.map || {}, TUN[t.id]);
    const plainLayout = K16.layout,
      plainPost = K16.post,
      plainSky = K16.sky,
      plainTuft = K16.tuft,
      plainSprites = K16.sprites;
    K16.layout = (road, last, SEG) => {
      const f = LAY[K16.cur.id];
      if (f) {
        f(road);
        road(30, 40, 30, 0, -last() / SEG);
        return true;
      }
      return plainLayout(road, last, SEG);
    };
    K16.post = (segs, r) => {
      plainPost(segs, r);
      const id = K16.cur.id,
        count = segs.length;
      if (LAY[id])
        for (const segment of segs) {
          if (segment.tun) continue;
          segment.sp = segment.sp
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
        for (let n = a; n <= b && n < count; n++) {
          const segment = segs[n];
          if (segment && !segment.tun && !segment.ramp && segment.pad === undefined && !segment.boxes) segment.surf = k;
        }
    };
    K16.tuft = alt => {
      const id = K16.cur.id;
      if (id === 'desert') return alt ? 'rgba(170,110,60,.45)' : 'rgba(255,240,210,.3)';
      if (id === 'jungle') return alt ? 'rgba(20,70,30,.55)' : 'rgba(180,255,170,.2)';
      if (id === 'volcano') return alt ? 'rgba(255,90,30,.35)' : 'rgba(255,180,120,.12)';
      if (id === 'star') return alt ? 'rgba(255,255,255,.6)' : 'rgba(160,140,255,.35)';
      return plainTuft(alt);
    };
    K16.sky = (cv, horizonY) => {
      const current = K16.cur;
      if (!LAY[current.id]) return plainSky(cv, horizonY);
      return sky(cv, horizonY, current);
    };
    K16.sprites = () => {
      plainSprites();
      sprites();
    };
    /* new cups in the MODE chip */
    attempt(() => {
      const modes = window.KartModes && KartModes.MODES;
      if (modes) for (const c of CUPS) if (!modes.find(mode => mode.id === c.id)) modes.push(c);
    });
  };
  function sky(canvas, horizonY, t) {
    const width = canvas.width,
      height = canvas.height,
      ctx = canvas.getContext('2d');
    let s = 11;
    const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const gradient = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
    gradient.addColorStop(0, t.sky[0]);
    gradient.addColorStop(0.6, t.sky[1]);
    gradient.addColorStop(1, t.sky[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    if (t.id === 'desert') {
      const gradient = ctx.createRadialGradient(
        width * 0.25,
        horizonY * 0.3,
        8,
        width * 0.25,
        horizonY * 0.3,
        horizonY * 0.5,
      );
      gradient.addColorStop(0, 'rgba(255,250,220,.95)');
      gradient.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#E8A86E';
      let x = -40;
      while (x < width + 40) {
        const w = 90 + random() * 160,
          h = 40 + random() * 90;
        ctx.beginPath();
        ctx.moveTo(x, horizonY + 10);
        ctx.lineTo(x + w * 0.12, horizonY + 10 - h);
        ctx.lineTo(x + w * 0.88, horizonY + 10 - h);
        ctx.lineTo(x + w, horizonY + 10);
        ctx.fill();
        ctx.fillStyle = '#D48E58';
        ctx.fillRect(x + w * 0.12, horizonY + 10 - h, w * 0.76, 8);
        ctx.fillStyle = '#E8A86E';
        x += w + 30 + random() * 120;
      }
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 5; i++) {
        const x = random() * width,
          y = 20 + random() * horizonY * 0.35;
        ctx.beginPath();
        ctx.ellipse(x, y, 50 + random() * 40, 12, 0, 0, 7);
        ctx.fill();
      }
    }
    if (t.id === 'jungle') {
      ctx.fillStyle = '#4E9C6A';
      for (let x = -30; x < width + 60; x += 70 + random() * 50) {
        ctx.beginPath();
        ctx.arc(x, horizonY + 12, 60 + random() * 40, Math.PI, 0);
        ctx.fill();
      }
      ctx.fillStyle = '#2F7A48';
      for (let x = -30; x < width + 60; x += 60 + random() * 40) {
        ctx.beginPath();
        ctx.arc(x, horizonY + 20, 40 + random() * 30, Math.PI, 0);
        ctx.fill();
      }
      // waterfall
      for (const fx of [width * 0.2, width * 0.55, width * 0.88]) {
        ctx.fillStyle = '#5F7468';
        ctx.beginPath();
        ctx.moveTo(fx - 90, horizonY + 12);
        ctx.lineTo(fx - 70, horizonY - 110);
        ctx.quadraticCurveTo(fx, horizonY - 140, fx + 70, horizonY - 110);
        ctx.lineTo(fx + 90, horizonY + 12);
        ctx.fill();
        ctx.fillStyle = '#3F9A52';
        ctx.beginPath();
        ctx.ellipse(fx, horizonY - 120, 78, 16, 0, 0, 7);
        ctx.fill();
        const gradient = ctx.createLinearGradient(0, horizonY - 120, 0, horizonY + 10);
        gradient.addColorStop(0, '#BDEBFF');
        gradient.addColorStop(1, '#E8F8FF');
        ctx.fillStyle = gradient;
        ctx.fillRect(fx - 26, horizonY - 116, 52, 126);
        ctx.strokeStyle = 'rgba(120,190,230,.6)';
        ctx.lineWidth = 3;
        for (const q of [-14, 0, 14]) {
          ctx.beginPath();
          ctx.moveTo(fx + q, horizonY - 110);
          ctx.lineTo(fx + q, horizonY + 6);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.arc(fx - 30 + i * 12, horizonY + 8, 10, 0, 7);
          ctx.fill();
        }
      }
    }
    if (t.id === 'volcano') {
      ctx.fillStyle = 'rgba(255,230,180,.9)';
      ctx.beginPath();
      ctx.arc(width * 0.15, horizonY * 0.75, 26, 0, 7);
      ctx.fill();
      for (const vx of [width * 0.17, width * 0.5, width * 0.83]) {
        ctx.fillStyle = '#3A2228';
        ctx.beginPath();
        ctx.moveTo(vx - 320, horizonY + 12);
        ctx.lineTo(vx - 60, horizonY - 150);
        ctx.lineTo(vx + 60, horizonY - 150);
        ctx.lineTo(vx + 320, horizonY + 12);
        ctx.fill();
        const gradient = ctx.createRadialGradient(vx, horizonY - 160, 4, vx, horizonY - 160, 90);
        gradient.addColorStop(0, 'rgba(255,220,90,1)');
        gradient.addColorStop(0.4, 'rgba(255,110,30,.7)');
        gradient.addColorStop(1, 'rgba(255,60,20,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(vx - 100, horizonY - 260, 200, 200);
        ctx.strokeStyle = '#FF7A1A';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(vx - 20, horizonY - 150);
        ctx.quadraticCurveTo(vx - 60, horizonY - 80, vx - 110, horizonY);
        ctx.moveTo(vx + 25, horizonY - 150);
        ctx.quadraticCurveTo(vx + 50, horizonY - 70, vx + 90, horizonY);
        ctx.stroke();
        ctx.fillStyle = 'rgba(60,40,50,.55)';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.arc(vx - 20 + i * 14, horizonY - 200 - i * 16, 22 + i * 4, 0, 7);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#2A1C22';
      for (let x = -30; x < width + 60; x += 80 + random() * 60) {
        ctx.beginPath();
        ctx.moveTo(x - 60, horizonY + 12);
        ctx.lineTo(x, horizonY - 30 - random() * 30);
        ctx.lineTo(x + 60, horizonY + 12);
        ctx.fill();
      }
    }
    if (t.id === 'star') {
      for (let i = 0; i < 220; i++) {
        const z = random() * 1.8 + 0.4;
        ctx.globalAlpha = 0.4 + random() * 0.6;
        ctx.fillStyle = ['#FFFFFF', '#FFF3A8', '#A8E8FF', '#FFB8F0'][i % 4];
        ctx.fillRect(random() * width, random() * (horizonY + 30), z, z);
      }
      ctx.globalAlpha = 1;
      const neb = ctx.createRadialGradient(
        width * 0.3,
        horizonY * 0.35,
        10,
        width * 0.3,
        horizonY * 0.35,
        horizonY * 0.6,
      );
      neb.addColorStop(0, 'rgba(255,95,210,.35)');
      neb.addColorStop(1, 'rgba(255,95,210,0)');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, width, height);
      const pl = (x, y, R, a, b) => {
        const gradient = ctx.createLinearGradient(x - R, y - R, x + R, y + R);
        gradient.addColorStop(0, a);
        gradient.addColorStop(1, b);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, R, 0, 7);
        ctx.fill();
      };
      for (const k of [0, 1, 2]) {
        const px = width * (0.1 + k * 0.33);
        pl(px + 120, horizonY * 0.3, 38, '#FFD07A', '#E0603A');
        ctx.strokeStyle = 'rgba(255,230,170,.8)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(px + 120, horizonY * 0.3, 62, 14, -0.3, 0, 7);
        ctx.stroke();
        pl(px + 330, horizonY * 0.55, 18, '#8AE0FF', '#4A6AFF');
        const gradient = ctx.createRadialGradient(px, horizonY * 0.4, 10, px, horizonY * 0.4, 180);
        gradient.addColorStop(0, 'rgba(255,95,210,.3)');
        gradient.addColorStop(1, 'rgba(255,95,210,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(px - 180, 0, 360, horizonY + 40);
      }
    }
    return canvas;
  }
  const makePicture = (w, h, f) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    f(canvas.getContext('2d'));
    return canvas;
  };
  function sprites() {
    const state = app && app.SPR;
    if (!state || state.cactus) return;
    const shadow = (ctx, x, y, w) => {
      ctx.fillStyle = 'rgba(40,30,20,.22)';
      ctx.beginPath();
      ctx.ellipse(x, y, w, 9, 0, 0, 7);
      ctx.fill();
    };
    state.cactus = makePicture(160, 260, ctx => {
      shadow(ctx, 80, 252, 48);
      ctx.fillStyle = '#3FA05A';
      ctx.strokeStyle = '#1E4A2C';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      const arm = (x, y, dir) => {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dir * 34, y);
        ctx.quadraticCurveTo(x + dir * 44, y, x + dir * 44, y - 12);
        ctx.lineTo(x + dir * 44, y - 60);
        ctx.arc(x + dir * 33, y - 60, 11, 0, Math.PI, true);
        ctx.lineTo(x + dir * 22, y - 20);
        ctx.lineTo(x, y - 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      arm(66, 150, -1);
      arm(94, 120, 1);
      ctx.beginPath();
      ctx.roundRect(58, 30, 44, 224, 22);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.35)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(70, 50);
      ctx.lineTo(70, 240);
      ctx.stroke();
      ctx.fillStyle = '#FF6FA8';
      ctx.beginPath();
      ctx.arc(80, 30, 9, 0, 7);
      ctx.fill();
    });
    for (let k = 0; k < 2; k++)
      state['mesa' + k] = makePicture(260, 200, ctx => {
        shadow(ctx, 130, 192, 110);
        ctx.fillStyle = k ? '#C9744A' : '#D9865A';
        ctx.strokeStyle = '#6A3A24';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(20, 194);
        ctx.lineTo(48, 40 + k * 20);
        ctx.lineTo(212, 40 + k * 20);
        ctx.lineTo(240, 194);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.18)';
        ctx.fillRect(50, 44 + k * 20, 160, 14);
        ctx.fillStyle = 'rgba(0,0,0,.12)';
        ctx.fillRect(60, 100, 140, 10);
        ctx.fillRect(56, 150, 150, 10);
      });
    state.jtree = makePicture(240, 340, ctx => {
      shadow(ctx, 120, 332, 70);
      ctx.fillStyle = '#6B4A2A';
      ctx.strokeStyle = '#2E2014';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(108, 330);
      ctx.quadraticCurveTo(100, 200, 116, 120);
      ctx.lineTo(132, 120);
      ctx.quadraticCurveTo(140, 220, 134, 330);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const lf = (x, y, a, col) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.fillStyle = col;
        ctx.strokeStyle = '#123A1E';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(52, 0, 58, 20, 0, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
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
      ctx.fillStyle = '#6B3A1A';
      ctx.beginPath();
      ctx.arc(118, 128, 9, 0, 7);
      ctx.arc(132, 130, 9, 0, 7);
      ctx.fill();
    });
    state.ruin = makePicture(160, 280, ctx => {
      shadow(ctx, 80, 272, 60);
      ctx.fillStyle = '#9AA08A';
      ctx.strokeStyle = '#3E4236';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(30, 240, 100, 34, 6);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(46, 60, 68, 184, 6);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(24, 30, 112, 36, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4FA65A';
      ctx.beginPath();
      ctx.ellipse(60, 40, 30, 12, 0.2, 0, 7);
      ctx.ellipse(96, 150, 18, 30, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.18)';
      ctx.lineWidth = 3;
      for (const y of [110, 160, 200]) {
        ctx.beginPath();
        ctx.moveTo(48, y);
        ctx.lineTo(112, y);
        ctx.stroke();
      }
    });
    state.bush = makePicture(160, 110, ctx => {
      shadow(ctx, 80, 104, 60);
      ctx.fillStyle = '#2F9046';
      ctx.strokeStyle = '#123A1E';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(50, 70, 32, Math.PI, 0);
      ctx.arc(84, 58, 38, Math.PI, 0);
      ctx.arc(116, 72, 30, Math.PI, 0);
      ctx.lineTo(146, 104);
      ctx.lineTo(18, 104);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD24A';
      ctx.beginPath();
      ctx.arc(64, 62, 6, 0, 7);
      ctx.arc(104, 58, 6, 0, 7);
      ctx.fill();
    });
    state.lrock = makePicture(220, 200, ctx => {
      shadow(ctx, 110, 192, 90);
      ctx.fillStyle = '#4A3A40';
      ctx.strokeStyle = '#1A1216';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(20, 192);
      ctx.lineTo(40, 90);
      ctx.lineTo(96, 40);
      ctx.lineTo(160, 60);
      ctx.lineTo(200, 192);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FF7A1A';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(96, 48);
      ctx.lineTo(110, 100);
      ctx.lineTo(92, 140);
      ctx.lineTo(104, 188);
      ctx.moveTo(150, 70);
      ctx.lineTo(140, 120);
      ctx.stroke();
    });
    state.vent = makePicture(160, 200, ctx => {
      shadow(ctx, 80, 192, 60);
      const gradient = ctx.createRadialGradient(80, 60, 4, 80, 60, 70);
      gradient.addColorStop(0, 'rgba(255,220,90,.95)');
      gradient.addColorStop(1, 'rgba(255,90,20,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 160, 140);
      ctx.fillStyle = '#3A2A30';
      ctx.strokeStyle = '#1A1216';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(20, 192);
      ctx.lineTo(56, 96);
      ctx.lineTo(104, 96);
      ctx.lineTo(140, 192);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FF8A2A';
      ctx.beginPath();
      ctx.ellipse(80, 98, 24, 8, 0, 0, 7);
      ctx.fill();
    });
    for (let k = 0; k < 2; k++)
      state['crys' + k] = makePicture(160, 260, ctx => {
        const gradient = ctx.createRadialGradient(80, 140, 8, 80, 140, 110);
        gradient.addColorStop(0, k ? 'rgba(95,240,255,.45)' : 'rgba(255,95,210,.45)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 160, 260);
        const cr = (x, h, w, col) => {
          ctx.fillStyle = col;
          ctx.strokeStyle = '#1A1040';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(x, 250 - h);
          ctx.lineTo(x + w, 250 - h * 0.75);
          ctx.lineTo(x + w, 250);
          ctx.lineTo(x - w, 250);
          ctx.lineTo(x - w, 250 - h * 0.75);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.5)';
          ctx.beginPath();
          ctx.moveTo(x, 250 - h + 8);
          ctx.lineTo(x - w * 0.5, 250 - h * 0.72);
          ctx.lineTo(x - w * 0.5, 240);
          ctx.lineTo(x - w * 0.1, 240);
          ctx.closePath();
          ctx.fill();
        };
        cr(52, 150, 22, k ? '#5FE0FF' : '#FF6FD8');
        cr(104, 210, 26, k ? '#7A8CFF' : '#B07CFF');
        cr(80, 110, 18, k ? '#9AF7FF' : '#FFA0EA');
      });
    state.starp = makePicture(120, 120, ctx => {
      ctx.fillStyle = '#FFE36B';
      ctx.strokeStyle = '#7A5A10';
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          R = i % 2 ? 22 : 50;
        ctx.lineTo(60 + Math.cos(a) * R, 62 + Math.sin(a) * R);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1C1B3A';
      ctx.beginPath();
      ctx.arc(50, 58, 4, 0, 7);
      ctx.arc(70, 58, 4, 0, 7);
      ctx.fill();
    });
  }
  /* intro */
  const INTRO = 2.8;
  link.pre = state => {
    state.k18re = !!(state.G && state.G.cd > 0 && !state.G.fin && !(state.G.intro > 0));
  };
  link.init = (state, G) => {
    G.intro = 0;
    {
      const id = window.KartTracks && KartTracks.cur && KartTracks.cur.id,
        f = { star: 1.035 }[id];
      if (f && !G.tt) for (const rival of G.cpu) if (rival.top) rival.top *= f;
    }
    if (state.k18re || G.kl || G.tt || state.k18skipAll) return;
    G.intro = INTRO;
  };
  link.intro = state => !!(state && state.G && state.G.intro > 0);
  const ease = p => (p < 0 ? 0 : p > 1 ? 1 : 1 - Math.pow(1 - p, 3));
  link.fz = G => {
    if (!(G.intro > 0)) return 0;
    const e = ease(1 - G.intro / INTRO);
    return -app.SEG * 26 * (1 - e);
  };
  link.fh = race => {
    if (!(race.intro > 0)) return 0;
    const e = ease(1 - race.intro / INTRO);
    return 2400 * Math.pow(1 - e, 1.2);
  };
  link.skip = state => {
    const race = state.G;
    if (!race || !(race.intro > 0)) return false;
    race.intro = 0;
    attempt(() => app.KA.sfx('tap'));
    return true;
  };
  link.step = (state, race, dt) => {
    if (race.fin && !race.k18fin) {
      race.k18fin = 1;
      attempt(() => {
        if (race.fin.place <= 3) app.KX.react('cheer', 2.2);
      });
    }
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
      if (race.intro > 0) {
        const p = 1 - race.intro / INTRO;
        // letterbox
        // held sideways the lower bar is one line, so more of the track shows
        const sideways = viewWidth > viewHeight,
          open = Math.min(1, p * 6, race.intro * 4),
          barHeight = open * 90,
          footHeight = open * (sideways ? 50 : 90);
        ctx.fillStyle = '#FFEAF3';
        ctx.fillRect(0, 0, viewWidth, barHeight);
        ctx.fillRect(0, viewHeight - footHeight, viewWidth, footHeight);
        const tn = (window.KartTracks && KartTracks.cur && KartTracks.cur.n) || '';
        ctx.globalAlpha = Math.min(1, p * 5, race.intro * 4);
        ctx.fillStyle = '#C2337A';
        ctx.font = `700 ${sideways ? 26 : 30}px ${FONT}`;
        ctx.textAlign = sideways ? 'left' : 'center';
        ctx.textBaseline = 'middle';
        const titleY = viewHeight - footHeight * (sideways ? 0.5 : 0.62);
        ctx.fillText(tn, sideways ? 20 : viewWidth / 2, titleY);
        const titleWidth = ctx.measureText(tn).width;
        const cup = state.gp
          ? (((window.KartModes && KartModes.MODES) || []).find(kartMode => kartMode.id === state.gp.cup) || {}).n
          : '';
        if (cup) {
          ctx.font = `800 15px ${FONT}`;
          ctx.fillStyle = '#2A2D3A';
          const words = cup + ' · RACE ' + (state.gp.r + 1) + '/3';
          if (sideways) ctx.fillText(words, 20 + titleWidth + 14, titleY + 2);
          else ctx.fillText(words, viewWidth / 2, titleY - 28);
        }
        // racers
        const L = [{ n: app.myName ? app.myName() : 'YOU', col: app.myCol ? app.myCol() : '#FF2D87', me: 1 }].concat(
          race.cpu.filter(C => !C.hide).map(C => ({ n: C.name, col: C.col })),
        );
        ctx.textAlign = 'left';
        // held sideways the names stand in the bar above, off the karts and the track
        const inBar = sideways,
          perRow = inBar ? 4 : 1,
          plate = inBar ? Math.min(170, (viewWidth - 62) / perRow) : 170,
          left = inBar ? (viewWidth - perRow * plate - (perRow - 1) * 10) / 2 : 16;
        L.forEach((o, i) => {
          const progress = Math.max(0, Math.min(1, (p - 0.08 - i * 0.05) * 6)),
            x = left + (i % perRow) * (plate + 10) - (inBar ? 0 : (1 - progress) * 196),
            y = inBar ? 8 + Math.floor(i / perRow) * 40 + (1 - progress) * 10 : viewHeight * 0.12 + i * 42;
          ctx.globalAlpha = Math.min(progress * 0.95, race.intro * 4);
          ctx.fillStyle = 'rgba(255,255,255,.94)';
          ctx.beginPath();
          ctx.roundRect(x, y, plate, 34, 17);
          ctx.fill();
          ctx.fillStyle = o.col;
          ctx.beginPath();
          ctx.arc(x + 18, y + 17, 10, 0, 7);
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#fff';
          ctx.stroke();
          ctx.fillStyle = o.me ? '#C2337A' : '#2A2D3A';
          ctx.font = `700 17px ${FONT}`;
          ctx.fillText((o.n || '').slice(0, 12), x + 36, y + 18);
        });
        ctx.globalAlpha = Math.min(0.8 + 0.2 * Math.sin(p * 18), race.intro * 4);
        ctx.textAlign = sideways ? 'right' : 'center';
        ctx.fillStyle = '#2A2D3A';
        ctx.font = `700 16px ${FONT}`;
        ctx.fillText(
          `${matchMedia('(hover: hover) and (pointer: fine)').matches ? 'Click' : 'Tap'} to skip`,
          sideways ? viewWidth - 20 : viewWidth / 2,
          viewHeight - footHeight * (sideways ? 0.46 : 0.2),
        );
        ctx.globalAlpha = 1;
      }
    } finally {
      ctx.restore();
    }
  };
})();
