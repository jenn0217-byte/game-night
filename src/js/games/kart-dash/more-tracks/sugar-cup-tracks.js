/* Kart Dash: Sprinkle Speedway and Coral Cove, the Sugar Cup and better item effects */
/*
 * two more tracks (Sprinkle Speedway, Coral Cove), the Sugar Cup, and better item feel. Everything
 * lives in this block; the 3D view only calls KartTrackKit.proto / FAR / deco / fx. Original art, no words
 * on screen. Item feel: tap while the item box spins to stop it at once; shells leave a coloured
 * streak; hits, throws, mushrooms, the horn and lightning get a burst you can see; a red shell coming
 * at you is a red light closing in from behind.
 */
(function () {
  const link = {};
  window.KartTrackKit = link;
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
  link.NEW = NEW;
  link.CUP = CUP;
  /* far hills + mountains (whipped-cream caps / reef walls) */
  link.FAR = {
    candy: [['#FFB3D4', '#FF9EC8', '#FFD0E4'], ['#F3A6D0', '#C99BE8'], 1],
    reef: [['#E7A0A8', '#D98FB0', '#F2BBA2'], ['#2B86A8', '#236F96'], 0],
  };
  const TREE = {
      candy: ['lolli0', 'lolli1', 'icecone', 'cupcake', 'lolli2'],
      reef: ['coral0', 'kelp', 'coral1', 'coral2', 'kelp'],
    },
    LOW = { candy: 'gumdrop', reef: 'anem' };
  let on = 0;
  link.install = SPR => {
    const K16 = window.KartTracks;
    if (!K16 || on) return;
    on = 1;
    for (const t of NEW) if (!K16.TRACKS.find(x => x.id === t.id)) K16.TRACKS.push(t);
    const layout = K16.layout,
      post = K16.post,
      sky = K16.sky,
      tuft = K16.tuft,
      plainSprites = K16.sprites;
    K16.layout = (road, last, SEG) => {
      const f = LAY[K16.cur.id];
      if (!f) return layout(road, last, SEG);
      f(road);
      road(30, 40, 30, 0, -last() / SEG);
      return true;
    };
    K16.post = (segs, r) => {
      const id = K16.cur.id;
      if (!LAY[id]) return post(segs, r);
      for (const segment of segs) {
        if (segment.tun) continue;
        segment.sp = segment.sp.map(p => {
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
          const segment = segs[n];
          if (!segment.tun && !segment.ramp && segment.pad === undefined && !segment.boxes) segment.surf = k;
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
          : tuft(alt);
    K16.sky = (canvas, horizonY) => {
      const current = K16.cur;
      if (!LAY[current.id]) return sky(canvas, horizonY);
      const ctx = canvas.getContext('2d'),
        gradient = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
      gradient.addColorStop(0, current.sky[0]);
      gradient.addColorStop(0.6, current.sky[1]);
      gradient.addColorStop(1, current.sky[2]);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      back(ctx, current.id, canvas.width, horizonY + 6, 1);
      return canvas;
    };
    K16.sprites = () => {
      plainSprites();
      sprites(SPR);
    };
    attempt(() => {
      const modes = window.KartModes && KartModes.MODES;
      if (modes && !modes.find(mode => mode.id === CUP.id)) modes.push(CUP);
    });
    link.paintings();
  };
  /* their far views are painted here, the first time somebody asks (also on the page with all tracks) */
  link.paintings = () => {
    attempt(() => {
      const P = window.KartPictureKit && (KartPictureKit.panos = KartPictureKit.panos || {});
      if (P)
        for (const t of NEW) {
          if (Object.hasOwn(P, t.id)) continue;
          let u = null;
          Object.defineProperty(P, t.id, {
            configurable: true,
            enumerable: false,
            get() {
              if (!u) {
                const canvas = document.createElement('canvas');
                canvas.width = 1600;
                canvas.height = 400;
                back(canvas.getContext('2d'), t.id, 1600, 372, 1.15);
                u = canvas.toDataURL('image/png');
              }
              return u;
            },
          });
        }
    });
  };
  /* painted backdrop strip, wraps left to right; y0 = horizon */
  function back(ctx, id, skyWidth, y0, shade) {
    let s = 7;
    const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const ridge = (col, h, a, k, ph) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, y0 + 60);
      for (let x = 0; x <= skyWidth; x += 6) {
        const u = (x / skyWidth) * Math.PI * 2;
        ctx.lineTo(x, y0 - h - a * (0.5 + 0.5 * Math.sin(u * k + ph)) - a * 0.4 * Math.sin(u * (k * 2 + 1) + ph * 2));
      }
      ctx.lineTo(skyWidth, y0 + 60);
      ctx.fill();
    };
    if (id === 'candy') {
      const puff = (x, y, k, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        for (const [a, b, R] of [
          [-34, 4, 20],
          [-12, -10, 28],
          [18, -6, 25],
          [40, 5, 17],
        ]) {
          ctx.moveTo(x + a * k + R * k, y + b * k);
          ctx.arc(x + a * k, y + b * k, R * k, 0, 7);
        }
        ctx.fill();
      };
      for (let i = 0; i < 9; i++) {
        const x = 130 + (i * (skyWidth - 260)) / 8,
          y = y0 - 150 * shade - random() * 90 * shade,
          k = 0.8 + random() * 0.6;
        puff(x, y + 5, k, '#FFC4DF');
        puff(x, y, k, '#FFFFFF');
      }
      ridge('#D9B4F2', 46 * shade, 34 * shade, 5, 0);
      ridge('#FFA9D0', 22 * shade, 26 * shade, 7, 2);
      ridge('#FFC9E0', 4 * shade, 18 * shade, 9, 4);
    } else {
      ctx.fillStyle = 'rgba(210,255,248,.16)';
      for (let i = 0; i < 9; i++) {
        const x = ((i + 0.5) * skyWidth) / 9 + random() * 40,
          w = 26 + random() * 40;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.3, 0);
        ctx.lineTo(x + w * 0.3, 0);
        ctx.lineTo(x + w * 1.5, y0 + 30);
        ctx.lineTo(x - w * 0.4, y0 + 30);
        ctx.fill();
      }
      ridge('#2C8FB2', 50 * shade, 42 * shade, 5, 1);
      ridge('#3FA6B8', 24 * shade, 30 * shade, 8, 3);
      for (let i = 0; i < 26; i++) {
        const x = 20 + random() * (skyWidth - 40),
          y = y0 + 8,
          h = (26 + random() * 46) * shade;
        ctx.strokeStyle = ['#F2798F', '#F6A35C', '#B57BE0', '#4FC79A'][i % 4];
        ctx.lineWidth = 8 * shade;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y + 30);
        ctx.lineTo(x, y - h);
        for (const [a, b] of [
          [-1, 0.35],
          [1, 0.55],
          [-1, 0.7],
        ]) {
          ctx.moveTo(x, y - h * b);
          ctx.lineTo(x + a * h * 0.32, y - h * b - h * 0.3);
        }
        ctx.stroke();
      }
    }
  }
  /* flat pictures for phones without the 3D view */
  function sprites(state) {
    if (!state || state.lolli0) return;
    const makePicture = (w, h, f) => {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.lineWidth = 6;
        ctx.lineJoin = ctx.lineCap = 'round';
        ctx.strokeStyle = '#1C1B3A';
        f(ctx);
        return canvas;
      },
      circle = (ctx, x, y, r, col, ln) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
        if (ln) ctx.stroke();
      };
    [
      ['#FF5FA2', '#fff'],
      ['#3FA9FF', '#FFF2A8'],
      ['#A66BFF', '#FFD24A'],
    ].forEach(
      (q, k) =>
        (state['lolli' + k] = makePicture(200, 320, ctx => {
          ctx.fillStyle = '#fff';
          ctx.fillRect(93, 150, 14, 164);
          ctx.strokeRect(93, 150, 14, 164);
          circle(ctx, 100, 96, 84, q[0], 1);
          for (const [R, j] of [
            [66, 1],
            [50, 0],
            [34, 1],
            [18, 0],
          ])
            circle(ctx, 100, 96, R, q[j]);
        })),
    );
    state.icecone = makePicture(180, 300, ctx => {
      ctx.fillStyle = '#E8A85C';
      ctx.beginPath();
      ctx.moveTo(36, 130);
      ctx.lineTo(144, 130);
      ctx.lineTo(90, 294);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      circle(ctx, 90, 100, 56, '#FF9EC8', 1);
      circle(ctx, 90, 48, 40, '#FFF4DF', 1);
      circle(ctx, 90, 12, 10, '#E8394B');
    });
    state.cupcake = makePicture(200, 220, ctx => {
      ctx.fillStyle = '#5CC8E8';
      ctx.beginPath();
      ctx.moveTo(34, 120);
      ctx.lineTo(166, 120);
      ctx.lineTo(146, 214);
      ctx.lineTo(54, 214);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (const [y, w] of [
        [110, 84],
        [78, 62],
        [48, 38],
      ]) {
        ctx.fillStyle = '#FFB3D4';
        ctx.beginPath();
        ctx.ellipse(100, y, w, 24, 0, 0, 7);
        ctx.fill();
        ctx.stroke();
      }
      circle(ctx, 100, 20, 13, '#E8394B', 1);
    });
    state.donut = makePicture(200, 200, c => {
      circle(c, 100, 100, 92, '#D99A5B', 1);
      circle(c, 100, 100, 80, '#FF8FC4');
      circle(c, 100, 100, 32, '#8FDDB8', 1);
    });
    state.gumdrop = makePicture(120, 90, ctx => {
      ctx.fillStyle = '#FFB84A';
      ctx.beginPath();
      ctx.moveTo(10, 84);
      ctx.quadraticCurveTo(16, 8, 60, 8);
      ctx.quadraticCurveTo(104, 8, 110, 84);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    const br = col =>
      makePicture(220, 280, ctx => {
        for (const [w, s0] of [
          [30, '#1C1B3A'],
          [20, col],
        ]) {
          ctx.strokeStyle = s0;
          ctx.lineWidth = w;
          ctx.beginPath();
          ctx.moveTo(110, 270);
          ctx.lineTo(110, 50);
          ctx.moveTo(110, 190);
          ctx.lineTo(50, 140);
          ctx.lineTo(46, 80);
          ctx.moveTo(110, 150);
          ctx.lineTo(172, 110);
          ctx.lineTo(176, 54);
          ctx.stroke();
        }
      });
    state.coral0 = br('#FF7F94');
    state.coral1 = br('#FFA85C');
    state.coral2 = makePicture(220, 170, ctx => {
      ctx.fillStyle = '#B57BE0';
      ctx.beginPath();
      ctx.arc(110, 150, 96, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#D9B0F5';
      ctx.lineWidth = 7;
      for (const R of [72, 48, 24]) {
        ctx.beginPath();
        ctx.arc(110, 150, R, Math.PI, 0);
        ctx.stroke();
      }
    });
    state.kelp = makePicture(120, 340, ctx => {
      for (const [x, col] of [
        [36, '#2F9E6E'],
        [66, '#3DB884'],
        [90, '#2F9E6E'],
      ]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.moveTo(x, 334);
        ctx.bezierCurveTo(x - 34, 240, x + 34, 150, x, 30 + x * 0.5);
        ctx.stroke();
      }
    });
    state.clam = makePicture(200, 140, ctx => {
      ctx.fillStyle = '#FFD0DC';
      ctx.beginPath();
      ctx.arc(100, 110, 84, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      circle(ctx, 100, 104, 18, '#fff', 1);
    });
    state.anem = makePicture(130, 90, ctx => {
      ctx.strokeStyle = '#FF9A7A';
      ctx.lineWidth = 11;
      for (let i = -3; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(65 + i * 8, 86);
        ctx.lineTo(65 + i * 17, 22 + Math.abs(i) * 7);
        ctx.stroke();
      }
    });
  }
  /* 3D roadside pieces, unit size. add(geometry, matrix, colour); returns the height or 0 when the key is not ours */
  link.proto = (k, add, THREE, place) => {
    const sphereGeometry = THREE.SphereGeometry,
      cylinderGeometry = THREE.CylinderGeometry,
      torusGeometry = THREE.TorusGeometry,
      coneGeometry = THREE.ConeGeometry,
      quarterTurn = Math.PI / 2;
    let m,
      s = 11;
    const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    if ((m = /^lolli(\d)$/.exec(k))) {
      const q = [
        ['#FF5FA2', '#FFFFFF'],
        ['#3FA9FF', '#FFF2A8'],
        ['#A66BFF', '#FFD24A'],
      ][m[1]];
      add(new cylinderGeometry(0.035, 0.035, 0.8, 8), place(0, 0.4, 0, 1), '#FFFFFF');
      add(new cylinderGeometry(0.36, 0.36, 0.13, 24), place(0, 1.02, 0, 1, 1, 1, 0, quarterTurn), q[0]);
      for (const z of [-0.075, 0.075])
        [
          [0.3, 1],
          [0.21, 0],
          [0.13, 1],
          [0.05, 0],
        ].forEach(([R, j], i) =>
          add(new cylinderGeometry(R, R, 0.012, 20), place(0, 1.02, z * (1 + i * 0.12), 1, 1, 1, 0, quarterTurn), q[j]),
        );
      add(new torusGeometry(0.36, 0.035, 6, 24), place(0, 1.02, 0, 1), q[1]);
      return 1.4;
    }
    if (k === 'icecone') {
      add(new coneGeometry(0.27, 0.75, 12), place(0, 0.42, 0, 1, 1, 1, 0, Math.PI), '#E8A85C');
      for (let i = 0; i < 3; i++)
        add(
          new torusGeometry(0.1 + i * 0.07, 0.012, 4, 14),
          place(0, 0.3 + i * 0.19, 0, 1, 1, 1, 0, quarterTurn),
          '#C47F38',
        );
      add(new sphereGeometry(0.3, 14, 10), place(0, 0.9, 0, 1), '#FF9EC8');
      add(new torusGeometry(0.26, 0.05, 6, 16), place(0, 0.8, 0, 1, 1, 1, 0, quarterTurn), '#FF9EC8');
      add(new sphereGeometry(0.22, 14, 10), place(0, 1.2, 0, 1), '#FFF4DF');
      add(new sphereGeometry(0.07, 8, 6), place(0, 1.44, 0, 1), '#E8394B');
      return 1.5;
    }
    if (k === 'cupcake') {
      add(new cylinderGeometry(0.38, 0.28, 0.42, 16), place(0, 0.21, 0, 1), '#5CC8E8');
      for (let i = 0; i < 16; i += 2) {
        const a = (i / 16) * Math.PI * 2;
        add(
          new THREE.BoxGeometry(0.05, 0.42, 0.03),
          place(Math.cos(a) * 0.335, 0.21, Math.sin(a) * 0.335, 1, 1, 1, quarterTurn - a),
          '#DDF5FC',
        );
      }
      [
        [0.45, 0.4, 0.13],
        [0.62, 0.3, 0.12],
        [0.77, 0.19, 0.1],
      ].forEach(([y, R, t], i) => {
        add(
          new torusGeometry(R - t * 0.4, t, 8, 18),
          place(0, y, 0, 1, 1, 1, 0, quarterTurn),
          i % 2 ? '#FFC4DE' : '#FFB3D4',
        );
        add(new cylinderGeometry(R * 0.7, R * 0.7, 0.12, 12), place(0, y, 0, 1), '#FFB3D4');
      });
      for (let i = 0; i < 14; i++) {
        const a = random() * 6.3,
          y = 0.5 + random() * 0.3,
          R = 0.44 - (y - 0.45) * 0.75;
        add(
          new THREE.BoxGeometry(0.07, 0.025, 0.025),
          place(Math.cos(a) * R, y + 0.06, Math.sin(a) * R, 1, 1, 1, random() * 6),
          ['#3FA9FF', '#FFD24A', '#FFFFFF', '#3DD68C'][i % 4],
        );
      }
      add(new sphereGeometry(0.09, 10, 8), place(0, 0.95, 0, 1), '#E8394B');
      return 1.05;
    }
    if (k === 'donut') {
      add(new torusGeometry(0.36, 0.17, 10, 24), place(0, 0.52, 0, 1), '#D99A5B');
      add(new torusGeometry(0.36, 0.168, 10, 24), place(0, 0.52, 0.035, 1), '#FF8FC4');
      add(new torusGeometry(0.36, 0.168, 10, 24), place(0, 0.52, -0.035, 1), '#FF8FC4');
      for (let i = 0; i < 22; i++) {
        const a = random() * 6.3,
          z = i % 2 ? 1 : -1,
          R = 0.36 + (random() - 0.5) * 0.16;
        add(
          new THREE.BoxGeometry(0.075, 0.026, 0.026),
          place(Math.cos(a) * R, 0.52 + Math.sin(a) * R, z * 0.2, 1, 1, 1, 0, 0, random() * 3),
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
        add(new sphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, quarterTurn), place(x, 0, x * 0.3, z, z * 1.5, z), c);
      });
      return 0.4;
    }
    if (k === 'coral0' || k === 'coral1') {
      const c = k === 'coral0' ? ['#FF7F94', '#FFB0BC'] : ['#FFA85C', '#FFD09A'],
        arm = (x, y, z, l, rx, rz, w) => {
          const q = place(x, y, z, 1, 1, 1, 0, rx, rz),
            g = new cylinderGeometry(w * 0.75, w, l, 8).translate(0, l / 2, 0);
          add(g, q, c[0]);
          add(new sphereGeometry(w * 0.95, 8, 6).translate(0, l, 0), q, c[1]);
        };
      arm(0, 0, 0, 1.05, 0, 0, 0.1);
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4;
        arm(0, 0.2 + i * 0.12, 0, 0.62 - i * 0.05, Math.sin(a) * 0.85, Math.cos(a) * 0.85, 0.07);
      }
      return 1.2;
    }
    if (k === 'coral2') {
      add(new sphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, quarterTurn), place(0, 0, 0, 1, 1.05, 1), '#B57BE0');
      for (let i = 0; i < 5; i++)
        add(new torusGeometry(0.43, 0.028, 5, 20, Math.PI), place(0, 0, 0, 1, 1.05, 1, (i * Math.PI) / 5), '#D9B0F5');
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
            new sphereGeometry(0.09, 7, 5),
            place(x + Math.sin(i * 1.1 + j) * 0.09, 0.12 + i * h, z, 0.75, 1.7, 0.3, j),
            i % 2 ? '#3DB884' : '#2F9E6E',
          );
      }
      return 1.6;
    }
    if (k === 'clam') {
      add(new sphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, quarterTurn), place(0, 0.14, 0, 1, -0.3, 0.8), '#F7B6C6');
      add(
        new sphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, quarterTurn),
        place(0, 0.3, -0.2, 1, 0.35, 0.8, 0, -0.75),
        '#FFD0DC',
      );
      for (let i = -2; i < 3; i++)
        add(
          new torusGeometry(0.41, 0.02, 4, 14, Math.PI),
          place(i * 0.12, 0.32, -0.2, 0.35, 0.42, 1, quarterTurn, -0.0),
          '#F79BB2',
        );
      add(new sphereGeometry(0.12, 12, 8), place(0, 0.26, 0.06, 1), '#FFFFFF');
      return 0.7;
    }
    if (k === 'anem') {
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          l = i ? 0.42 : 0.0;
        const q = place(Math.cos(a) * l * 0.4, 0, Math.sin(a) * l * 0.4, 1, 1, 1, 0, Math.sin(a) * l, -Math.cos(a) * l);
        add(new cylinderGeometry(0.035, 0.05, 0.42, 6).translate(0, 0.21, 0), q, '#FF9A7A');
        add(new sphereGeometry(0.055, 7, 5).translate(0, 0.44, 0), q, '#FFE0C4');
      }
      return 0.5;
    }
    return 0;
  };
  /* bigger landmarks beside and over the road, all instanced; about as many draws as the houses and rocks of the older tracks */
  link.deco = (id, D) => {
    if (!LAY[id]) return;
    const {
        T: THREE,
        root,
        TR: track,
        atI,
        M4: place,
        std,
        lam,
        mergeGeos,
        C3,
        segs,
        N: segmentCount,
        hw: halfWidth,
        LINE,
      } = D,
      pathPoint = D.o;
    let sd = 21;
    const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const room = i => track.room[Math.min(i, track.N)] || 9,
      clear = (i, w) => {
        for (let k = -w; k <= w; k++) {
          const segment = segs[(i + k + segmentCount) % segmentCount];
          if (segment.tun || segment.line || segment.arch || segment.ramp || segment.boxes) return false;
        }
        return Math.min((i - LINE + segmentCount) % segmentCount, (LINE - i + segmentCount) % segmentCount) > 14;
      };
    const vertexColored = em => lam(0xffffff, { vertexColors: true, emissive: em || 0 }),
      inst = (game, m, L, f) => {
        if (!L.length) return null;
        const mesh = new THREE.InstancedMesh(game, m, L.length);
        L.forEach((p, n) => mesh.setMatrixAt(n, f(p, n, mesh)));
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
        root.add(mesh);
        return mesh;
      };
    const geo = k => {
      const list = [];
      link.proto(k, (game, m, c) => list.push([game, m, c]), THREE, place);
      const g = mergeGeos(list);
      for (const [q] of list) q.dispose();
      return g;
    };
    /* landmarks set back from the road */
    const big = [];
    let side = 1;
    for (let i = 14; i < segmentCount; i += 15) {
      side = -side;
      const curve = segs[i].curve || 0,
        s = Math.abs(curve) >= 3 ? -Math.sign(curve) : side;
      if (room(i) > 4.6 && clear(i, 3)) big.push([i, s * (3.1 + random() * 0.6)]);
    }
    const ks = id === 'candy' ? ['cupcake', 'lolli0', 'donut', 'icecone'] : ['coral0', 'clam', 'coral2', 'coral1'],
      sz = id === 'candy' ? [1.15, 1.1, 1.1, 1.2] : [1.15, 0.95, 1.5, 1.2];
    ks.forEach((k, j) => {
      const m = inst(
        geo(k),
        vertexColored(),
        big.filter((_, n) => n % 4 === j),
        ([i, x]) => {
          atI(track, i, x, pathPoint, 0);
          const z = halfWidth * sz[j] * (0.9 + random() * 0.3);
          return place(
            pathPoint.p.x,
            pathPoint.p.y - 0.06,
            pathPoint.p.z,
            z,
            z,
            z,
            pathPoint.h + (x > 0 ? -0.5 : 0.5) + Math.PI,
          );
        },
      );
      if (m) m.castShadow = true;
    });
    /* things to drive through: two iced doughnuts / two coral arches */
    let made = 0;
    for (const f of [0.16, 0.62, 0.86]) {
      let i = Math.round(segmentCount * f),
        n = 0;
      while (n++ < 40 && (!clear(i, 4) || Math.abs(segs[i].curve || 0) >= 2.5)) i = (i + 3) % segmentCount;
      if (n >= 40 || made >= 2) continue;
      made++;
      atI(track, i, 0, pathPoint, 0);
      const archRadius = halfWidth * 1.62,
        list = [];
      if (id === 'candy') {
        list.push([new THREE.TorusGeometry(archRadius, halfWidth * 0.36, 12, 40), place(0, 0, 0, 1), '#D99A5B']);
        for (const z of [-0.1, 0.1])
          list.push([
            new THREE.TorusGeometry(archRadius, halfWidth * 0.355, 12, 40),
            place(0, 0, halfWidth * z, 1),
            '#FF8FC4',
          ]);
        for (let k = 0; k < 70; k++) {
          const a = 0.1 + random() * 2.95,
            q = archRadius + (random() - 0.5) * halfWidth * 0.34;
          list.push([
            new THREE.BoxGeometry(halfWidth * 0.13, halfWidth * 0.04, halfWidth * 0.04),
            place(Math.cos(a) * q, Math.sin(a) * q, (k % 2 ? 1 : -1) * halfWidth * 0.43, 1, 1, 1, 0, 0, random() * 3),
            ['#FFFFFF', '#FFD24A', '#3FA9FF', '#3DD68C', '#A66BFF'][k % 5],
          ]);
        }
      } else {
        for (let k = 0; k <= 22; k++) {
          const a = (Math.PI * k) / 22,
            w = halfWidth * (0.2 + 0.07 * Math.sin(k * 2.3));
          list.push([
            new THREE.SphereGeometry(w, 8, 6),
            place(Math.cos(a) * archRadius, Math.sin(a) * archRadius * 0.95, Math.sin(k) * 0.3, 1),
            k % 2 ? '#FF8FA2' : '#F27A90',
          ]);
          if (k % 2)
            list.push([
              new THREE.CylinderGeometry(w * 0.25, w * 0.45, halfWidth * 0.4, 6).translate(0, halfWidth * 0.3, 0),
              place(Math.cos(a) * archRadius, Math.sin(a) * archRadius * 0.95, 0, 1, 1, 1, 0, 0, a - Math.PI / 2),
              ['#FFB84A', '#B57BE0', '#7FE3DC'][k % 3],
            ]);
        }
      }
      const g = mergeGeos(list);
      for (const [q] of list) q.dispose();
      const mesh = new THREE.Mesh(g, vertexColored());
      mesh.position.copy(pathPoint.p);
      mesh.rotation.y = pathPoint.h;
      mesh.castShadow = true;
      root.add(mesh);
    }
    /* small bits scattered on the verge */
    const bit = [];
    for (let i = 0; i < segmentCount; i++) {
      if (segs[i].tun) continue;
      for (const side of [-1, 1]) {
        const l = Math.min(room(i), 5.5);
        if (l > 1.9 && random() < 0.8) bit.push([i, side * (1.62 + random() * (l - 1.7))]);
      }
    }
    if (id === 'candy') {
      const col = ['#FF5FA2', '#3FA9FF', '#FFD24A', '#FFFFFF', '#A66BFF', '#FF8A3D'].map(C3);
      inst(
        new THREE.CapsuleGeometry(0.075, 0.26, 3, 7).rotateZ(Math.PI / 2),
        std(0xffffff, { roughness: 0.35 }),
        bit,
        ([i, x], n, q) => {
          atI(track, i, x, pathPoint, 0);
          q.setColorAt(n, col[n % 6]);
          const z = 1 + random() * 0.7;
          return place(pathPoint.p.x, pathPoint.p.y + 0.05, pathPoint.p.z, z, z, z, random() * 6.3);
        },
      );
    } else {
      const col = ['#FF8A6A', '#FFD24A', '#F7B6C6', '#FFFFFF', '#C9A0F0'].map(C3),
        list = [];
      for (let k = 0; k < 5; k++)
        list.push([
          new THREE.ConeGeometry(0.075, 0.3, 5).rotateZ(-Math.PI / 2).translate(0.13, 0, 0),
          place(0, 0.03, 0, 1, 0.7, 1, k * Math.PI * 0.4),
          '#ffffff',
        ]);
      inst(
        mergeGeos(list),
        vertexColored(),
        bit.filter((_, n) => n % 2),
        ([i, x], n, q) => {
          atI(track, i, x, pathPoint, 0);
          q.setColorAt(n, col[n % 5]);
          const z = 1 + random() * 0.8;
          return place(pathPoint.p.x, pathPoint.p.y, pathPoint.p.z, z, z, z, random() * 6.3);
        },
      );
      /*
       * jellyfish hang over the verge, fish in small shoals between them; both move in the shader so
       * they cost nothing per frame
       */
      link.uT = link.uT || { value: 0 };
      const sway = (m, a, b) => {
        m.onBeforeCompile = sh => {
          sh.uniforms.uKt = link.uT;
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
      for (let i = 8; i < segmentCount; i += 11)
        for (const side of [-1, 1]) {
          if (segs[i].tun || room(i) < 3 || random() < 0.35) continue;
          if (random() < 0.5) jl.push([i, side * (1.9 + random() * 1.4), 2.6 + random() * 2.4]);
          else for (let k = 0; k < 5; k++) fi.push([i, side * (1.9 + random() * 1.3), 1.5 + random() * 1.9, side]);
        }
      const J = [
        [new THREE.SphereGeometry(0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), place(0, 0, 0, 1, 0.95, 1), '#ffffff'],
      ];
      for (let k = 0; k < 6; k++)
        J.push([
          new THREE.CylinderGeometry(0.025, 0.012, 0.75, 4).translate(0, -0.37, 0),
          place(Math.cos(k * 1.05) * 0.24, 0, Math.sin(k * 1.05) * 0.24, 1),
          '#FFE6F4',
        ]);
      const jc = ['#FF9AD0', '#B9A0FF', '#8FE8FF'].map(C3);
      inst(mergeGeos(J), sway(vertexColored(0x402848), '.22', '.1'), jl, ([i, x, y], n, q) => {
        atI(track, i, x, pathPoint, 0);
        q.setColorAt(n, jc[n % 3]);
        const z = 1 + random() * 0.8;
        return place(pathPoint.p.x, pathPoint.p.y + y, pathPoint.p.z, z, z, z, random() * 6);
      });
      const F = mergeGeos([
          [new THREE.SphereGeometry(0.17, 10, 7), place(0, 0, 0, 0.45, 0.8, 1.35), '#ffffff'],
          [new THREE.ConeGeometry(0.14, 0.2, 4).rotateX(Math.PI / 2), place(0, 0, -0.27, 0.3, 1.1, 1), '#FFF2C8'],
          [new THREE.SphereGeometry(0.03, 5, 4), place(0.06, 0.03, 0.13, 1), '#1C1B3A'],
          [new THREE.SphereGeometry(0.03, 5, 4), place(-0.06, 0.03, 0.13, 1), '#1C1B3A'],
        ]),
        fc = ['#FF9A3D', '#FFD84A', '#FF6F91', '#5FA8FF'].map(C3);
      inst(F, sway(vertexColored(0x202020), '.12', '.7'), fi, ([i, x, y, s], n, q) => {
        atI(track, i, x, pathPoint, 0);
        q.setColorAt(n, fc[((n / 5) | 0) % 4]);
        const z = 1.3 + random() * 0.6;
        return place(
          pathPoint.p.x + (random() - 0.5),
          pathPoint.p.y + y,
          pathPoint.p.z + (random() - 0.5) * 2,
          z,
          z,
          z,
          pathPoint.h + (s > 0 ? 0 : Math.PI) + (random() - 0.5) * 0.4,
        );
      });
    }
  };
  /* item feel */
  /* a tap while the box is spinning stops it now; the same tap never also throws the item */
  link.stop = (G, d) => {
    if (d.ktS != null && G.t - d.ktS < 0.22 && G.t >= d.ktS) return true;
    if (d.roul > 0 && d.roul < 0.85 && !d.item) {
      d.roul = 0.001;
      d.ktS = G.t;
      return true;
    }
    return false;
  };
  const RB = ['#FF5F8F', '#FFD24A', '#3DD68C', '#3FA9FF', '#A66BFF'];
  link.fx = (race, env) => {
    if (link.uT) link.uT.value = env.t;
    if (race.intro > 0) return;
    const mine = race.me,
      { emit, tv3, CC: makeColor, pos, back, right, t, dt, st: state } = env,
      kartState =
        state.kt ||
        (state.kt = {
          mush: 0,
          spin: 0,
          roul: 0,
          hornT: race.hornT,
          fl: 0,
          inv: 0,
          sh: new WeakSet(),
          hz: new WeakMap(),
        });
    const ring = (p, n, v, up, cols, size, life, kind) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.283 + Math.random() * 0.2,
            u = v * (0.8 + Math.random() * 0.4);
          emit(
            race,
            tv3(p.x, p.y, p.z),
            tv3(Math.cos(a) * u, up * (0.5 + Math.random()), Math.sin(a) * u),
            makeColor(cols[i % cols.length]),
            size * (0.8 + Math.random() * 0.5),
            life,
            kind || 'spark',
          );
        }
      },
      flash = (p, c, s, l, k) =>
        emit(
          race,
          tv3(p.x, p.y, p.z),
          tv3(0, 0, 0),
          makeColor(c)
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
        env.at(env.TR, env.SEG, z, x, env.A, h);
        return env.A.p;
      };
    const chest = up(pos, 0.7);
    /* shells: a push when they leave, then a streak behind them */
    for (const shell of race.shells) {
      const w = place(shell.z, shell.x, 0.25),
        col = shell.k === 'red' ? '#FF4A4A' : '#4CF07A';
      if (!kartState.sh.has(shell)) {
        kartState.sh.add(shell);
        if (shell.age < 0.2 && near(w)) {
          ring(up(pos, 0.5), 16, 4.5, 2.2, [col, '#FFFFFF'], 0.2, 0.32);
          flash(up(pos, 0.6), col, 1.1, 0.14);
          state.bump = Math.max(state.bump || 0, 0.3);
        }
      }
      if (near(w)) {
        emit(
          race,
          tv3(w.x, w.y, w.z),
          tv3((Math.random() - 0.5) * 0.6, 0.3, (Math.random() - 0.5) * 0.6),
          makeColor(col),
          0.42,
          0.3,
          'glow',
        );
        if (Math.random() < dt * 30)
          emit(
            race,
            tv3(w.x, w.y, w.z),
            tv3((Math.random() - 0.5) * 3, 1.5, (Math.random() - 0.5) * 3),
            makeColor('#FFFFFF'),
            0.13,
            0.3,
            'spark',
          );
      }
    }
    /* a banana that has just landed kicks up dust */
    for (const h of race.haz) {
      const f = h.fly > 0 ? 1 : 0;
      if (kartState.hz.get(h) === 1 && !f) {
        const w = place(h.z, h.x, 0.1);
        if (near(w)) {
          ring(w, 12, 2.6, 1.6, ['#FFE36B', '#FFFFFF'], 0.17, 0.35);
          for (let i = 0; i < 5; i++)
            emit(
              race,
              tv3(w.x, w.y, w.z),
              tv3((Math.random() - 0.5) * 2, 0.6, (Math.random() - 0.5) * 2),
              1,
              0.5,
              0.5,
              'dust',
            );
        }
      }
      kartState.hz.set(h, f);
    }
    /* a rival is hit: stars where it happened */
    for (const rival of race.cpu) {
      const s = rival.spin > 0 ? 1 : 0;
      if (s && !rival.ktS && !rival.hide) {
        const w = place(rival.z, rival.x, 0.7);
        if (near(w)) {
          ring(w, 26, 5, 4, ['#FFE36B', '#FFFFFF', '#FF8A3D'], 0.26, 0.55);
          flash(w, '#FFF2B0', 1.7, 0.16);
          const x = w.x - pos.x,
            z = w.z - pos.z;
          if (x * x + z * z < 200) mine.shake = Math.max(mine.shake || 0, 0.12);
        }
      }
      rival.ktS = s;
    }
    /* I am hit */
    if (mine.spin > 0 && !(kartState.spin > 0) && !(race.cd > 0)) {
      ring(chest, 30, 5.5, 4, ['#FF6B6B', '#FFE36B', '#FFFFFF'], 0.26, 0.55);
      flash(chest, '#FFD0A0', 1.9, 0.16);
      mine.shake = Math.max(mine.shake || 0, 0.3);
    }
    kartState.spin = mine.spin > 0 ? mine.spin : 0;
    /* mushroom: a kick, a ring at the back wheels, the view widens at once */
    if ((mine.mush || 0) > kartState.mush + 0.05) {
      state.fov = Math.max(state.fov || 0, 1.35);
      const b = tv3(pos.x + back.x * 0.9, pos.y + 0.35, pos.z + back.z * 0.9);
      ring(b, 24, 3.6, 2.4, ['#FF7A2A', '#FFD24A', '#FFFFFF'], 0.24, 0.4);
      flash(b, '#FF9A3D', 1.5, 0.16);
      for (let i = 0; i < 6; i++)
        emit(
          race,
          tv3(b.x, b.y, b.z),
          tv3(back.x * 3 + (Math.random() - 0.5) * 2, 0.8, back.z * 3 + (Math.random() - 0.5) * 2),
          0,
          0.7,
          0.6,
          'dust',
        );
    }
    kartState.mush = mine.mush || 0;
    /* star: a rainbow behind the kart */
    if (mine.inv > 0) {
      if (!(kartState.inv > 0)) ring(chest, 36, 5, 4, RB, 0.28, 0.6, 'glit');
      for (let i = 0; i < 5; i++)
        if (Math.random() < dt * 45) {
          const s = (i - 2) * 0.24;
          emit(
            race,
            tv3(pos.x + back.x + right.x * s, pos.y + 0.3, pos.z + back.z + right.z * s),
            tv3(back.x * 1.5, 0.2, back.z * 1.5),
            makeColor(RB[i]),
            0.34,
            0.42,
            'glow',
          );
        }
    }
    kartState.inv = mine.inv;
    /* the box has settled on an item */
    if (!(mine.roul > 0) && kartState.roul > 0 && mine.item)
      ring(up(pos, 1.5), 14, 2, 1.6, ['#FFF2B0', '#FFFFFF', '#FFD24A'], 0.17, 0.4, 'glit');
    kartState.roul = mine.roul;
    /* horn: a ring rolling out over the road; lightning: sparks on every rival in sight */
    if (race.hornT != null && race.hornT !== kartState.hornT)
      ring(up(pos, 0.35), 54, 13, 0.8, ['#FFD24A', '#FF8A3D', '#FFFFFF'], 0.34, 0.5);
    kartState.hornT = race.hornT;
    if (race.flash > 0 && !(kartState.fl > 0))
      for (const rival of race.cpu) {
        if (rival.hide) continue;
        const w = place(rival.z, rival.x, 0);
        if (near(w))
          for (let i = 0; i < 9; i++)
            emit(
              race,
              tv3(w.x + (Math.random() - 0.5) * 0.5, w.y + i * 0.55, w.z + (Math.random() - 0.5) * 0.5),
              tv3(0, -1, 0),
              makeColor(i % 2 ? '#FFF07A' : '#FFFFFF'),
              0.5,
              0.3,
              'glow',
            );
      }
    kartState.fl = race.flash;
    /* a red shell on its way: a red light closing in from behind (it can be blocked with a banana or shell) */
    if (race.inc && race.inc.t > 0 && !race.fin) {
      const k = 0.9 + race.inc.t * 1.5,
        w = Math.sin(t * 7) * 0.35,
        b = tv3(pos.x + back.x * k + right.x * w, pos.y + 0.3, pos.z + back.z * k + right.z * w);
      emit(race, b, tv3(0, 0, 0), makeColor('#FF3030'), 0.6, 0.12, 'glow');
      emit(race, tv3(b.x, b.y, b.z), tv3(back.x * 2, 0.6, back.z * 2), makeColor('#FF8A6A'), 0.2, 0.3, 'spark');
    }
  };
})();
