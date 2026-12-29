/* Kart Dash: Sprinkle Speedway and Coral Cove, the Sugar Cup and better item effects */
/*
 * two more tracks (Sprinkle Speedway, Coral Cove), the Sugar Cup, and better item feel. Everything
 * lives in this block; the 3D view only calls KartTrackKit.proto / FAR / deco / fx. Original art, no words
 * on screen. Item feel: tap while the item box spins to stop it at once; shells leave a coloured
 * streak; hits, throws, mushrooms, the horn and lightning get a burst you can see; a red shell coming
 * at you is a red light closing in from behind.
 */
(function () {
  const K = {};
  window.KartTrackKit = K;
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
      const P = window.KartPictureKit && (KartPictureKit.panos = KartPictureKit.panos || {});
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
    if (G.intro > 0) return;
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
