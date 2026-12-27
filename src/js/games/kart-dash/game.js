/*
 * Kart Dash v3: built on the TV Sled Race engine (proper camera, layered scenery, fog, sprite art,
 * big kart from behind, drift tiers, item boxes, place graphic, minimap), reskinned as a sunny kart
 * circuit for one phone against 7 computer racers. Rules unchanged: furthest distance in 60 seconds
 * wins. v2 kept in tools/68_kart_v2.js.bak
 */
(() => {
  /* KART11 */
  const VW = 540,
    SEG = 200,
    RW = 2000,
    CAMH = 1000,
    camD = 1 / Math.tan((50 * Math.PI) / 180),
    PZ = CAMH * camD * 1.25,
    MAX = SEG * 60,
    ACC = MAX / 4.2,
    LINE = 22;
  let DRAW = 104;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp = (a, b, p) => a + (b - a) * p;
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16,
      g = (n >> 8) & 255,
      b = n & 255;
    const m = f < 0 ? 0 : 255,
      a = Math.abs(f);
    return `rgb(${Math.round(r + (m - r) * a)},${Math.round(g + (m - g) * a)},${Math.round(b + (m - b) * a)})`;
  };
  const FONT = 'ui-rounded,"SF Pro Rounded",Nunito,system-ui,sans-serif';
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
  }
  function txt(c, t, x, y, sz, col, al, st) {
    c.font = `900 ${sz}px ${FONT}`;
    c.textAlign = al || 'center';
    c.textBaseline = 'middle';
    if (st) {
      c.lineJoin = 'round';
      c.lineWidth = sz * 0.18;
      c.strokeStyle = st;
      c.strokeText(t, x, y);
    }
    c.fillStyle = col || '#fff';
    c.fillText(t, x, y);
  }
  function mk(w, h, f) {
    const cv = document.createElement('canvas');
    cv.width = w * 2;
    cv.height = h * 2;
    const c = cv.getContext('2d');
    c.scale(2, 2);
    f(c, w, h);
    return cv;
  }
  /* sprite art */
  function tree(seed) {
    let s = seed;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    return mk(200, 300, c => {
      c.fillStyle = 'rgba(30,80,30,.25)';
      c.beginPath();
      c.ellipse(100, 292, 64, 9, 0, 0, 7);
      c.fill();
      c.fillStyle = '#7A4A26';
      c.fillRect(90, 190, 20, 104);
      c.fillStyle = '#5E3519';
      c.fillRect(100, 190, 10, 104);
      const B = [
        [100, 120, 74],
        [60, 160, 48],
        [140, 160, 48],
        [100, 70, 54],
      ];
      for (const [x, y, R] of B) {
        const g = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R);
        g.addColorStop(0, '#7FD45A');
        g.addColorStop(0.6, '#3FA43A');
        g.addColorStop(1, '#26782A');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, R, 0, 7);
        c.fill();
      }
      c.fillStyle = 'rgba(255,255,255,.18)';
      for (let i = 0; i < 9; i++) {
        c.beginPath();
        c.arc(60 + r() * 80, 60 + r() * 110, 6 + r() * 8, 0, 7);
        c.fill();
      }
    });
  }
  function palm() {
    return mk(200, 320, c => {
      c.fillStyle = 'rgba(30,80,30,.22)';
      c.beginPath();
      c.ellipse(100, 314, 50, 7, 0, 0, 7);
      c.fill();
      c.strokeStyle = '#A06A35';
      c.lineWidth = 16;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(100, 312);
      c.quadraticCurveTo(80, 200, 110, 80);
      c.stroke();
      c.strokeStyle = '#7A4A22';
      c.lineWidth = 3;
      for (let i = 0; i < 10; i++) {
        const y = 300 - i * 22;
        c.beginPath();
        c.moveTo(92 + i * 0.6, y);
        c.lineTo(108 + i * 0.6, y - 4);
        c.stroke();
      }
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI / 2 + (k - 3) * 0.55;
        c.fillStyle = k % 2 ? '#2E9A3E' : '#3DB24C';
        c.beginPath();
        c.moveTo(110, 80);
        c.quadraticCurveTo(
          110 + Math.cos(a) * 60,
          80 + Math.sin(a) * 40 - 20,
          110 + Math.cos(a) * 92,
          80 + Math.sin(a) * 60 + 30,
        );
        c.quadraticCurveTo(110 + Math.cos(a) * 50, 80 + Math.sin(a) * 30, 110, 86);
        c.fill();
      }
      c.fillStyle = '#6B3E1A';
      for (const [x, y] of [
        [104, 90],
        [116, 92],
        [110, 98],
      ]) {
        c.beginPath();
        c.arc(x, y, 7, 0, 7);
        c.fill();
      }
    });
  }
  function pipe() {
    return mk(120, 170, c => {
      c.fillStyle = 'rgba(30,80,30,.25)';
      c.beginPath();
      c.ellipse(60, 166, 50, 6, 0, 0, 7);
      c.fill();
      const g = c.createLinearGradient(14, 0, 106, 0);
      g.addColorStop(0, '#1F8A3A');
      g.addColorStop(0.3, '#5FD86A');
      g.addColorStop(0.6, '#2EAE48');
      g.addColorStop(1, '#146A2B');
      c.fillStyle = g;
      c.fillRect(20, 50, 80, 118);
      c.fillStyle = g;
      rr(c, 8, 18, 104, 40, 6);
      c.fill();
      c.strokeStyle = '#0D4A1C';
      c.lineWidth = 4;
      rr(c, 8, 18, 104, 40, 6);
      c.stroke();
      c.strokeRect(20, 58, 80, 110);
      c.fillStyle = '#0A3315';
      c.beginPath();
      c.ellipse(60, 20, 46, 7, 0, 0, 7);
      c.fill();
    });
  }
  function cone() {
    return mk(60, 80, c => {
      c.fillStyle = 'rgba(0,0,0,.2)';
      c.beginPath();
      c.ellipse(30, 76, 24, 4, 0, 0, 7);
      c.fill();
      c.fillStyle = '#FF7A1A';
      c.beginPath();
      c.moveTo(30, 6);
      c.lineTo(48, 70);
      c.lineTo(12, 70);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.moveTo(22, 40);
      c.lineTo(38, 40);
      c.lineTo(42, 54);
      c.lineTo(18, 54);
      c.fill();
      c.fillStyle = '#E05E10';
      rr(c, 4, 68, 52, 8, 3);
      c.fill();
    });
  }
  function stand() {
    return mk(420, 220, c => {
      c.fillStyle = '#3A4A6A';
      c.fillRect(10, 60, 400, 150);
      for (let row = 0; row < 6; row++)
        for (let i = 0; i < 48; i++) {
          const col = ['#FF4F7B', '#FFD24A', '#4FA3FF', '#3DD68C', '#fff', '#FF9A3D'][(i * 7 + row * 3) % 6];
          c.fillStyle = col;
          c.beginPath();
          c.arc(18 + i * 8.3 + (row % 2) * 4, 74 + row * 22, 3.6, 0, 7);
          c.fill();
        }
      c.fillStyle = '#E23B4A';
      c.fillRect(0, 40, 420, 24);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = i % 2 ? '#fff' : '#E23B4A';
        c.beginPath();
        c.moveTo(i * 30, 40);
        c.lineTo(i * 30 + 30, 40);
        c.lineTo(i * 30 + 15, 58);
        c.fill();
      }
      c.fillStyle = '#2A3550';
      c.fillRect(0, 196, 420, 24);
    });
  }
  function billboard(a, b) {
    return mk(420, 260, c => {
      c.fillStyle = '#4A3322';
      c.fillRect(70, 150, 16, 110);
      c.fillRect(334, 150, 16, 110);
      c.fillStyle = '#1B2A55';
      rr(c, 10, 10, 400, 160, 22);
      c.fill();
      c.lineWidth = 8;
      c.strokeStyle = '#FFD24A';
      c.stroke();
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `900 60px ${FONT}`;
      {
        const w = c.measureText(a).width;
        if (w > 360) c.font = `900 ${Math.floor((60 * 360) / w)}px ${FONT}`;
      }
      c.fillText(a, 210, 66);
      c.font = `800 40px ${FONT}`;
      {
        const w = c.measureText(b).width;
        if (w > 360) c.font = `800 ${Math.floor((40 * 360) / w)}px ${FONT}`;
      }
      c.fillStyle = '#FFD24A';
      c.fillText(b, 210, 128);
    });
  }
  function chev(dir) {
    return mk(200, 150, c => {
      c.fillStyle = '#4A3322';
      c.fillRect(40, 100, 10, 50);
      c.fillRect(150, 100, 10, 50);
      c.fillStyle = '#fff';
      rr(c, 4, 6, 192, 100, 14);
      c.fill();
      c.fillStyle = '#FFB703';
      rr(c, 10, 12, 180, 88, 10);
      c.fill();
      c.fillStyle = '#1C1B3A';
      for (let i = 0; i < 3; i++) {
        const x = 40 + i * 55;
        c.beginPath();
        if (dir > 0) {
          c.moveTo(x, 24);
          c.lineTo(x + 30, 56);
          c.lineTo(x, 88);
          c.lineTo(x + 16, 88);
          c.lineTo(x + 46, 56);
          c.lineTo(x + 16, 24);
        } else {
          c.moveTo(x + 46, 24);
          c.lineTo(x + 16, 56);
          c.lineTo(x + 46, 88);
          c.lineTo(x + 30, 88);
          c.lineTo(x, 56);
          c.lineTo(x + 30, 24);
        }
        c.fill();
      }
    });
  }
  function fence(k) {
    return mk(240, 70, c => {
      c.fillStyle = 'rgba(0,0,0,.18)';
      c.fillRect(0, 62, 240, 8);
      c.fillStyle = '#8A93A8';
      c.fillRect(0, 8, 240, 6);
      for (let i = 0; i < 6; i++) {
        const x = i * 40;
        c.fillStyle = (i + k) % 2 ? '#2E6BFF' : '#FFFFFF';
        c.fillRect(x, 14, 40, 48);
        c.strokeStyle = '#1C1B3A';
        c.lineWidth = 3;
        c.strokeRect(x + 1.5, 15.5, 37, 45);
      }
      c.fillStyle = '#FFD24A';
      c.fillRect(0, 34, 240, 6);
    });
  }
  function flowers() {
    return mk(200, 60, c => {
      c.fillStyle = '#2F8F3A';
      c.beginPath();
      c.ellipse(100, 48, 96, 14, 0, 0, 7);
      c.fill();
      for (let i = 0; i < 22; i++) {
        const x = 12 + i * 8.4,
          y = 38 + (i % 3) * 4;
        c.fillStyle = ['#FF4F7B', '#FFD24A', '#fff', '#B07CFF'][i % 4];
        c.beginPath();
        c.arc(x, y, 4.5, 0, 7);
        c.fill();
        c.fillStyle = '#FFD24A';
        c.beginPath();
        c.arc(x, y, 1.6, 0, 7);
        c.fill();
      }
    });
  }
  const SPR = {};
  let SPR_OK = 0;
  function treeProps() {
    const J = window.GNSP;
    if (SPR.trees || !J || !J.props0.ok || !J.props1.ok || !J.props2.ok || !J.props3.ok) return;
    SPR.trees = 1;
    SPR.tree1 = SPR.tree2 = SPR.tree3 = J.props0.img;
    SPR.palm = J.props1.img;
    SPR.cone = J.props2.img;
    SPR.pipe = J.props3.img;
  }
  function sprites() {
    if (SPR_OK) return treeProps();
    SPR_OK = 1;
    Object.assign(SPR, {
      umb0: KX.umb(0),
      umb1: KX.umb(1),
      umb2: KX.umb(2),
      tree1: tree(11),
      tree2: tree(77),
      tree3: tree(313),
      palm: palm(),
      pipe: pipe(),
      cone: cone(),
      stand: stand(),
      chevR: chev(1),
      chevL: chev(-1),
      flw: flowers(),
      fenceA: fence(0),
      fenceB: fence(1),
      bb1: billboard('LAVI GRAND PRIX', 'Lavi Games Circuit'),
      bb2: billboard('GO GO GO!', 'Lavi Games'),
    });
    treeProps();
  }
  /* kart from behind. unit: kart is 100 wide, origin on the road */
  /* kart paint jobs */
  const KPAINT = new WeakMap();
  function kartPaint(T, dz, key) {
    let m = KPAINT.get(T);
    if (!m) {
      m = {};
      KPAINT.set(T, m);
    }
    if (m[dz]) return m[dz];
    const out = document.createElement('canvas');
    out.width = T.width;
    out.height = T.height;
    const o2 = out.getContext('2d');
    if (!o2) return T;
    o2.drawImage(T, 0, 0);
    /* paint only the body: the pixels that change colour when the kart is tinted (not tyres, driver or seat) */
    let M = T;
    try {
      const T2 = key && window.gnTint && gnTint(key, '#00E0A0');
      if (T2 && T2 !== T) {
        const a = o2.getImageData(0, 0, T.width, T.height),
          q = document.createElement('canvas');
        q.width = T.width;
        q.height = T.height;
        const qc = q.getContext('2d');
        qc.drawImage(T2, 0, 0, T.width, T.height);
        const b = qc.getImageData(0, 0, T.width, T.height),
          d = b.data,
          e = a.data;
        for (let i = 0; i < d.length; i += 4) {
          const df = Math.abs(d[i] - e[i]) + Math.abs(d[i + 1] - e[i + 1]) + Math.abs(d[i + 2] - e[i + 2]);
          d[i + 3] = df > 60 && e[i + 3] > 0 ? 255 : 0;
        }
        qc.putImageData(b, 0, 0);
        M = q;
      }
    } catch (e) {
      report(e);
    }
    const cv = document.createElement('canvas');
    cv.width = T.width;
    cv.height = T.height;
    const c = cv.getContext('2d');
    const W = cv.width,
      H = cv.height;
    if (dz === 'flame') {
      for (let i = 0; i < 7; i++) {
        const x0 = W * (0.08 + i * 0.13),
          f = ['#FFD60A', '#FF9F1C', '#FF4D2E'];
        f.forEach((q, j) => {
          c.fillStyle = q;
          c.beginPath();
          c.moveTo(x0 - W * 0.07 + j * W * 0.02, H);
          c.quadraticCurveTo(x0 - W * 0.05, H * (0.62 - j * 0.0), x0 + W * 0.01, H * (0.42 + j * 0.08));
          c.quadraticCurveTo(x0 + W * 0.01, H * 0.7, x0 + W * 0.07 - j * W * 0.02, H);
          c.fill();
        });
      }
    } else if (dz === 'stripe') {
      c.fillStyle = 'rgba(255,255,255,.92)';
      c.fillRect(W * 0.41, 0, W * 0.06, H);
      c.fillRect(W * 0.53, 0, W * 0.06, H);
    } else if (dz === 'check') {
      const s = W / 14;
      for (let i = 0; i < 14; i++)
        for (let j = 0; j < Math.ceil(H / s); j++)
          if ((i + j) % 2) {
            c.fillStyle = 'rgba(20,20,28,.55)';
            c.fillRect(i * s, j * s, s, s);
          } else {
            c.fillStyle = 'rgba(255,255,255,.4)';
            c.fillRect(i * s, j * s, s, s);
          }
    } else if (dz === 'star') {
      c.fillStyle = '#FFE27A';
      let k = 3;
      const rnd = () => {
        k = (k * 16807) % 2147483647;
        return k / 2147483647;
      };
      for (let n = 0; n < 16; n++) {
        const x = rnd() * W,
          y = rnd() * H,
          q = W * (0.02 + rnd() * 0.025);
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            rr = i % 2 ? q * 0.45 : q;
          c.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
        }
        c.closePath();
        c.fill();
      }
    } else if (dz === 'candy') {
      c.save();
      c.translate(W / 2, H / 2);
      c.rotate(-0.6);
      c.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = -12; i < 12; i++) c.fillRect(i * W * 0.09, -H * 2, W * 0.045, H * 4);
      c.restore();
    } else if (dz === 'gold') {
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, 'rgba(255,243,176,.9)');
      g.addColorStop(0.5, 'rgba(255,201,60,.85)');
      g.addColorStop(1, 'rgba(176,122,0,.85)');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(M, 0, 0);
    o2.drawImage(cv, 0, 0);
    o2.globalCompositeOperation = 'multiply';
    o2.globalAlpha = 0.22;
    o2.drawImage(T, 0, 0);
    o2.globalAlpha = 1;
    o2.globalCompositeOperation = 'source-over';
    m[dz] = out;
    return out;
  }
  try {
    window.__gnKartPaint = kartPaint;
  } catch (e) {
    report(e);
  }
  function kart(c, x, y, w, o) {
    const k = w / 100,
      col = o.col;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    if (window.KartPictures && o.me && window.GNGL) o.veh = GNGL(me, 'kart') || '';
    if (!(window.KartPictures && KartPictures.shadow(c, o))) {
      c.fillStyle = 'rgba(20,30,40,.35)';
      c.beginPath();
      c.ellipse(0, 2, 64, 12, 0, 0, 7);
      c.fill();
    }
    c.translate(0, -(o.hop || 0) * 34);
    if (o.sq) c.scale(1 + o.sq * 0.2, 1 - o.sq * 0.26);
    if (o.spin) {
      const cs = Math.cos(o.spin);
      c.scale(Math.abs(cs) < 0.15 ? 0.15 * Math.sign(cs || 1) : cs, 1);
      c.rotate(Math.sin(o.spin) * 0.25);
    }
    c.rotate((o.lean || 0) * 0.08);
    if (o.inv) {
      c.save();
      c.globalAlpha = 0.5 + 0.3 * Math.sin(o.t * 30);
      c.fillStyle = `hsl(${(o.t * 600) % 360},100%,65%)`;
      c.beginPath();
      c.ellipse(0, -78, 96, 104, 0, 0, 7);
      c.fill();
      c.globalAlpha = 0.9;
      c.lineWidth = 7;
      for (let j = 0; j < 3; j++) {
        c.strokeStyle = `hsl(${(o.t * 600 + j * 120) % 360},100%,60%)`;
        c.beginPath();
        c.ellipse(0, -78, 100 + j * 9, 108 + j * 9, 0, j * 2.1 + o.t * 6, j * 2.1 + o.t * 6 + 2.4);
        c.stroke();
      }
      c.restore();
      const g = c.createRadialGradient(0, -60, 10, 0, -60, 120);
      g.addColorStop(0, `hsla(${(o.t * 400) % 360},100%,70%,.75)`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(-130, -190, 260, 220);
    }
    if (window.KartPictures && KartPictures.draw(c, o, col)) {
      if (!KX.rider3(c, o)) {
        if (o.me) KX.driver(c, o.lean || 0, o);
        else if (o.npc != null) KX.npcDriver(c, o.lean || 0, o.npc);
      }
      c.restore();
      return;
    }
    {
      const L = o.lean || 0,
        T =
          window.gnTint &&
          gnTint(L < -0.35 ? 'kart1' : L > 0.35 ? 'kart2' : 'kart0', o.inv ? `hsl(${(o.t * 400) % 360},90%,62%)` : col);
      if (T) {
        const w = 132,
          h = (w * T.height) / T.width;
        c.drawImage(
          o.me && window.GNGL && GNGL(me, 'kart')
            ? kartPaint(T, GNGL(me, 'kart').slice(1), L < -0.35 ? 'kart1' : L > 0.35 ? 'kart2' : 'kart0')
            : T,
          -w / 2,
          -h + 6,
          w,
          h,
        );
        const O = GNSP[L < -0.35 ? 'kart1' : L > 0.35 ? 'kart2' : 'kart0'];
        if (O && O.ok) {
          c.globalCompositeOperation = 'multiply';
          c.drawImage(O.img, -w / 2, -h + 6, w, h);
          c.globalCompositeOperation = 'source-over';
        }
        if (o.me) KX.driver(c, L, o);
        else if (o.npc != null) KX.npcDriver(c, L, o.npc);
        c.restore();
        return;
      }
    }
    const tyre = tx => {
      c.fillStyle = '#1A1A20';
      rr(c, tx - 15, -30, 30, 32, 7);
      c.fill();
      c.fillStyle = '#34343C';
      for (let i = 0; i < 4; i++) c.fillRect(tx - 15, -26 + i * 8, 30, 3);
      c.fillStyle = '#55555F';
      rr(c, tx - 9, -22, 18, 16, 4);
      c.fill();
    };
    tyre(-46);
    tyre(46);
    const lx = (o.lean || 0) * 6,
      g = c.createLinearGradient(-44, 0, 44, 0);
    g.addColorStop(0, shade(col, 0.25));
    g.addColorStop(0.55, col);
    g.addColorStop(1, shade(col, -0.35));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-38, -14);
    c.lineTo(-42, -44);
    c.quadraticCurveTo(0, -56, 42, -44);
    c.lineTo(38, -14);
    c.quadraticCurveTo(0, -6, -38, -14);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.beginPath();
    c.moveTo(-36, -42);
    c.quadraticCurveTo(0, -52, 36, -42);
    c.lineTo(34, -38);
    c.quadraticCurveTo(0, -46, -34, -38);
    c.fill();
    c.fillStyle = '#2A2A33';
    rr(c, -30, -24, 60, 10, 4);
    c.fill();
    c.fillStyle = '#FFD24A';
    c.beginPath();
    c.arc(-22, -19, 3.4, 0, 7);
    c.arc(22, -19, 3.4, 0, 7);
    c.fill();
    c.fillStyle = '#9AA2B0';
    for (const sx of [-14, 14]) {
      rr(c, sx - 5, -14, 10, 8, 3);
      c.fill();
    }
    c.fillStyle = '#2A2A33';
    for (const sx of [-14, 14]) {
      c.beginPath();
      c.arc(sx, -9, 3, 0, 7);
      c.fill();
    }
    c.fillStyle = shade(col, -0.2);
    c.beginPath();
    c.moveTo(-26 + lx, -46);
    c.quadraticCurveTo(-30, -74, -14 + lx, -82);
    c.lineTo(14 + lx, -82);
    c.quadraticCurveTo(30, -74, 26 + lx, -46);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-24 + lx, -60);
    c.quadraticCurveTo(lx, -56, 24 + lx, -60);
    c.stroke();
    c.strokeStyle = shade(col, -0.3);
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-22 + lx, -72);
    c.quadraticCurveTo(-34, -64, -24, -56);
    c.moveTo(22 + lx, -72);
    c.quadraticCurveTo(34, -64, 24, -56);
    c.stroke();
    const hx = lx * 1.3;
    if (o.hair) {
      c.fillStyle = o.hair;
      c.beginPath();
      c.ellipse(hx, -84, 16, 7, 0, 0, 7);
      c.fill();
      if (o.pony) {
        c.beginPath();
        c.moveTo(hx + 6, -88);
        c.quadraticCurveTo(hx + 24 + Math.sin(o.t * 9) * 4, -80, hx + 16, -62);
        c.quadraticCurveTo(hx + 10, -74, hx - 2, -84);
        c.fill();
      }
    }
    const hg = c.createRadialGradient(hx - 8, -110, 4, hx, -100, 24);
    hg.addColorStop(0, '#fff');
    hg.addColorStop(0.3, col);
    hg.addColorStop(1, shade(col, -0.35));
    c.fillStyle = hg;
    c.beginPath();
    c.arc(hx, -100, 21, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    rr(c, hx - 21, -98, 42, 6, 3);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.beginPath();
    c.ellipse(hx - 8, -112, 6, 4, -0.5, 0, 7);
    c.fill();
    c.restore();
  }
  function sparks(c, x, y, w, d, t) {
    const tt = d.drift.t,
      col =
        tt >= 2.4
          ? ['#FF5FB8', '#FFD1F0']
          : tt >= 1.5
            ? ['#FFAE3D', '#FFE3A0']
            : tt >= 0.8
              ? ['#4FB8FF', '#D2F0FF']
              : null;
    const k = w / 100;
    for (const sx of [-46, 46]) {
      const bx = x + sx * k,
        by = y - 2 * k;
      if (col) {
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI / 2 - d.drift.dir * 0.8 + (Math.random() - 0.5) * 1.6,
            l = (14 + Math.random() * 34) * k;
          c.strokeStyle = col[i % 2];
          c.lineWidth = 3.5 * k;
          c.beginPath();
          c.moveTo(bx, by);
          c.lineTo(bx + Math.cos(a) * l, by + Math.sin(a) * l * 0.7);
          c.stroke();
        }
      } else {
        c.fillStyle = 'rgba(200,200,210,.6)';
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.arc(bx + (Math.random() - 0.5) * 14 * k, by - Math.random() * 10 * k, (4 + Math.random() * 5) * k, 0, 7);
          c.fill();
        }
      }
    }
  }
  function flames(c, x, y, w, t) {
    const k = w / 100;
    for (const sx of [-14, 14]) {
      const fx = x + sx * k,
        fy = y - 9 * k,
        l = (34 + Math.sin(t * 50 + sx) * 10) * k;
      for (const [col, s2] of [
        ['rgba(255,95,60,.85)', 1],
        ['rgba(255,190,61,.95)', 0.7],
        ['rgba(255,255,255,.95)', 0.38],
      ]) {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(fx - 9 * k * s2, fy);
        c.quadraticCurveTo(fx, fy + l * s2 * 1.2, fx + 9 * k * s2, fy);
        c.fill();
      }
    }
  }
  function box(c, x, y, r, ph, clip) {
    if (r < 2) return;
    const bob = Math.sin(ph * 3) * r * 0.15,
      cy = y - r * 1.4 - bob;
    if (cy - r > clip) return;
    c.save();
    c.beginPath();
    c.rect(0, 0, VW, clip);
    c.clip();
    const QB = window.GNSP && GNSP.props4;
    if (QB && QB.ok) {
      c.fillStyle = 'rgba(20,40,20,.25)';
      c.beginPath();
      c.ellipse(x, y, r * 0.8, r * 0.2, 0, 0, 7);
      c.fill();
      c.translate(x, cy);
      c.rotate(Math.sin(ph * 2) * 0.2);
      c.drawImage(QB.img, -r * 1.05, -r * 1.05, r * 2.1, (r * 2.1 * QB.h) / QB.w);
      c.restore();
      return;
    }
    c.fillStyle = 'rgba(20,40,20,.25)';
    c.beginPath();
    c.ellipse(x, y, r * 0.8, r * 0.2, 0, 0, 7);
    c.fill();
    c.translate(x, cy);
    c.rotate(Math.sin(ph * 2) * 0.25);
    const g = c.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, `hsla(${(ph * 90) % 360},90%,70%,.9)`);
    g.addColorStop(1, `hsla(${(ph * 90 + 140) % 360},90%,62%,.9)`);
    c.fillStyle = g;
    rr(c, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, r * 0.3);
    c.fill();
    c.lineWidth = r * 0.12;
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.stroke();
    txt(c, '?', 0, r * 0.05, r * 1.1, '#fff', 'center', '#1C1B3A');
    c.restore();
  }
  function coin(c, x, y, r, t, clip) {
    if (r < 1.5 || y - r * 2 > clip) return;
    const w = Math.abs(Math.cos(t * 4 + x * 0.05)) * r + r * 0.15;
    const CO = window.GNSP && GNSP.props5;
    if (CO && CO.ok) {
      c.drawImage(CO.img, x - w, y - r * 2.7, w * 2, r * 2.2);
      return;
    }
    c.fillStyle = '#E89A00';
    c.beginPath();
    c.ellipse(x, y - r * 1.6, w, r, 0, 0, 7);
    c.fill();
    c.fillStyle = '#FFD24A';
    c.beginPath();
    c.ellipse(x, y - r * 1.6, w * 0.72, r * 0.78, 0, 0, 7);
    c.fill();
  }
  window.__kItSrc = {
    arch: 'gi/dca5edfe577b83.webp?v=1',
    trophy: 'gi/34e553145dc6cb.webp?v=1',
    shell: 'gi/12d8dd6830d57c.webp?v=1',
    red: 'gi/0b5b6538ea12aa.webp?v=1',
    star: 'gi/041d8b051a4f43.webp?v=1',
  };
  window.__kIt = {};
  for (const k in __kItSrc) {
    const i = new Image();
    i.src = __kItSrc[k];
    __kIt[k] = i;
  }
  function icon(c, k, x, y, r) {
    if (window.KartItems && KartItems.icon(c, k, x, y, r)) return;
    if (k === 'bolt') {
      c.save();
      c.translate(x, y);
      c.fillStyle = '#FFE94A';
      c.strokeStyle = '#B26A00';
      c.lineWidth = r * 0.1;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(r * 0.15, -r * 0.95);
      c.lineTo(-r * 0.55, r * 0.1);
      c.lineTo(-r * 0.05, r * 0.1);
      c.lineTo(-r * 0.25, r * 0.95);
      c.lineTo(r * 0.6, -r * 0.2);
      c.lineTo(r * 0.08, -r * 0.2);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
      return;
    }
    {
      const K2 = window.__kIt && __kIt[k];
      if (K2 && K2.complete && K2.naturalWidth) {
        const w = r * 1.9,
          h = (w * K2.naturalHeight) / K2.naturalWidth;
        c.drawImage(K2, x - w / 2, y - h / 2, w, h);
        return;
      }
    }
    const IM = window.GNSP && (k === 'mush' ? GNSP.props6 : k === 'banana' ? GNSP.props7 : null);
    if (IM && IM.ok) {
      const w = r * 1.7,
        h = (w * IM.h) / IM.w;
      c.drawImage(IM.img, x - w / 2, y - h / 2, w, h);
      return;
    }
    c.save();
    c.translate(x, y);
    if (k === 'mush') {
      c.fillStyle = '#F5E6C8';
      rr(c, -r * 0.38, -r * 0.05, r * 0.76, r * 0.7, r * 0.2);
      c.fill();
      c.fillStyle = '#222';
      c.fillRect(-r * 0.16, r * 0.12, r * 0.08, r * 0.2);
      c.fillRect(r * 0.08, r * 0.12, r * 0.08, r * 0.2);
      c.fillStyle = '#E23B4A';
      c.beginPath();
      c.arc(0, 0, r * 0.72, Math.PI, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(0, -r * 0.42, r * 0.18, 0, 7);
      c.arc(-r * 0.46, -r * 0.12, r * 0.14, 0, 7);
      c.arc(r * 0.46, -r * 0.12, r * 0.14, 0, 7);
      c.fill();
    } else if (k === 'star') {
      c.fillStyle = '#FFD24A';
      c.strokeStyle = '#E89A00';
      c.lineWidth = r * 0.1;
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          R = i % 2 ? r * 0.38 : r * 0.82;
        c.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      }
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#1C1B3A';
      c.fillRect(-r * 0.2, -r * 0.2, r * 0.1, r * 0.25);
      c.fillRect(r * 0.1, -r * 0.2, r * 0.1, r * 0.25);
    } else if (k === 'shell') {
      c.fillStyle = '#fff';
      c.beginPath();
      c.ellipse(0, r * 0.25, r * 0.75, r * 0.3, 0, 0, 7);
      c.fill();
      const g = c.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.1, 0, 0, r * 0.8);
      g.addColorStop(0, '#8CF29A');
      g.addColorStop(1, '#1F9A3E');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, r * 0.66, Math.PI, 0);
      c.closePath();
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = r * 0.08;
      c.beginPath();
      c.moveTo(-r * 0.3, -r * 0.5);
      c.lineTo(0, -r * 0.2);
      c.lineTo(r * 0.3, -r * 0.5);
      c.moveTo(0, -r * 0.2);
      c.lineTo(0, 0);
      c.stroke();
    } else if (k === 'banana') {
      c.fillStyle = '#FFD24A';
      c.strokeStyle = '#B88A00';
      c.lineWidth = r * 0.08;
      c.beginPath();
      c.moveTo(-r * 0.6, -r * 0.4);
      c.quadraticCurveTo(-r * 0.3, r * 0.6, r * 0.6, r * 0.2);
      c.quadraticCurveTo(-r * 0.05, r * 0.25, -r * 0.38, -r * 0.5);
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.restore();
  }
  /* the track */
  function build(r) {
    const segs = [],
      last = () => (segs.length ? segs[segs.length - 1].p2.w.y : 0);
    const add = (cu, y) => {
      const n = segs.length;
      segs.push({
        i: n,
        p1: { w: { y: last(), z: n * SEG }, s: {} },
        p2: { w: { y, z: (n + 1) * SEG }, s: {} },
        curve: cu,
        sp: [],
      });
    };
    const eIn = (a, b, p) => a + (b - a) * p * p,
      eIO = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);
    const road = (en, ho, le, cu, hi) => {
      const y0 = last(),
        y1 = y0 + hi * SEG,
        T = en + ho + le;
      for (let i = 0; i < en; i++) add(eIn(0, cu, i / en), eIO(y0, y1, i / T));
      for (let i = 0; i < ho; i++) add(cu, eIO(y0, y1, (en + i) / T));
      for (let i = 0; i < le; i++) add(eIn(cu, 0, i / le), eIO(y0, y1, (en + ho + i) / T));
    };
    if (!(window.KartTracks && KartTracks.layout(road, last, SEG))) {
      road(0, 40, 0, 0, 0);
      road(25, 50, 25, 3, -10);
      road(20, 30, 20, 0, 8);
      road(25, 40, 25, 5, -14);
      road(15, 15, 15, 4, 0);
      road(15, 15, 15, -4, 0);
      road(30, 80, 30, 0, -20);
      road(25, 60, 25, 6, 16);
      road(20, 40, 20, -2, -10);
      for (let i = 0; i < 4; i++) road(10, 10, 10, 0, i % 2 ? -7 : 7);
      road(25, 70, 25, 4, 8);
      road(20, 30, 20, 2.5, 0);
      road(30, 40, 30, 0, -last() / SEG);
    }
    const N = segs.length,
      put = (n, k, x, w, solid) => segs[n % N].sp.push({ k, x, w, solid: !!solid });
    for (let n = 0; n < N; n++) {
      const s = segs[n],
        cu = s.curve;
      if (n % 3 === 0)
        for (const side of [-1, 1])
          if (r() < 0.7)
            put(
              n,
              ['tree1', 'tree2', 'tree3', 'palm'][Math.floor(r() * 4)],
              side * (1.85 + r() * 2.3),
              0.48 + r() * 0.3,
              1,
            );
      if (n % 2 === 1 && r() < 0.3)
        put(n, 'tree' + (1 + Math.floor(r() * 3)), (r() < 0.5 ? -1 : 1) * (4.2 + r() * 3), 0.65, 0);
      if (n % 2 === 0 && Math.abs(cu) >= 1.5) put(n, n % 4 ? 'fenceA' : 'fenceB', -Math.sign(cu) * 1.62, 0.5, 1);
      if (n % 5 === 0) for (const side of [-1, 1]) if (r() < 0.5) put(n, 'flw', side * (1.5 + r() * 0.4), 0.3, 0);
      if (Math.abs(cu) >= 2.5 && n % 6 === 0) put(n, 'cone', -Math.sign(cu) * 1.16, 0.07, 1);
      if (Math.abs(cu) >= 3.5 && n % 9 === 3) put(n, cu > 0 ? 'chevR' : 'chevL', -Math.sign(cu) * 1.32, 0.42, 1);
      if (n % 60 === 30) put(n, 'pipe', (n % 120 < 60 ? -1 : 1) * (1.45 + r() * 0.4), 0.22, 1);
      if (n % 140 === 70) put(n, 'stand', (n % 280 < 140 ? -1 : 1) * 2.3, 1.6, 1);
    }
    for (const [n, x, k] of [
      [30, -1.75, 'bb1'],
      [300, 1.8, 'bb2'],
      [620, -1.8, 'bb1'],
      [900, 1.8, 'bb2'],
    ])
      segs[n % N].sp.push({ k, x, w: 1.05, solid: true });
    for (let n = 0; n < N; n++)
      for (const p of segs[n].sp)
        if (/^(stand|bb|pipe|fence)/.test(p.k))
          for (let m = n - 3; m <= n + 3; m++) {
            const q = segs[(m + N) % N];
            q.sp = q.sp.filter(
              t =>
                !/^(tree|palm)/.test(t.k) ||
                Math.sign(t.x) !== Math.sign(p.x) ||
                Math.abs(t.x - p.x) > (t.w + p.w) / 2 + 0.15,
            );
          }
    for (let n = 80; n < N - 20; n += 110) segs[n].boxes = [-0.66, -0.22, 0.22, 0.66].map(x => ({ x, gone: 0 }));
    for (let n = 60; n < N - 30; n += 70) {
      const x = [-0.55, 0, 0.55][Math.floor(r() * 3)],
        dx = (r() - 0.5) * 0.08;
      for (let k = 0; k < 6; k++) segs[n + k * 2].coins = [{ x: x + dx * k, id: n * 10 + k }];
    }
    for (let n = 170; n < N; n += 230) if (n < 380 || n > 530) segs[n].arch = 1;
    for (let n = KX.T0; n <= KX.T1; n++) {
      segs[n].tun = 1;
      segs[n].sp = [];
    }
    for (let n = KX.B0; n <= KX.B1; n++) {
      const s = segs[n];
      s.beach = 1;
      s.sp = s.sp
        .filter(p => p.x > 0 || (p.x > -1.3 && p.k.startsWith('fence')))
        .map(p => (p.k.startsWith('tree') ? { ...p, k: 'palm' } : p));
      if (n % 7 === 0 && r() < 0.8) s.sp.push({ k: 'umb' + (n % 3), x: 1.7 + r() * 1.6, w: 0.55, solid: false });
    }
    for (let n = KX.T0 - 3; n < KX.T0; n++) segs[n].sp = segs[n].sp.filter(p => Math.abs(p.x) > 2.6);
    for (const [n, x] of [
      [95, 0],
      [255, 0.45],
      [420, -0.45],
      [560, 0],
      [700, 0.4],
      [880, -0.4],
      [1060, 0],
    ])
      for (let k = 0; k < 4; k++) if (segs[n + k]) segs[n + k].pad = x;
    for (const n of [200, 760, 1000, 1090])
      for (let k = 0; k < 3; k++) if (segs[n + k] && segs[n + k].pad === undefined) segs[n + k].ramp = 1;
    try {
      KartTracks.post(segs, r);
    } catch (e) {
      console.warn('k16', e);
    }
    segs[LINE].line = 1;
    return segs;
  }
  /* background */
  const ART = {};
  function pano(HY) {
    const c0 = pano0(HY);
    try {
      if (window.KartPictures) KartPictures.pano(c0, HY);
    } catch (e) {
      report(e);
    }
    return c0;
  }
  function pano0(HY) {
    const c0 = document.createElement('canvas');
    c0.width = 1600;
    c0.height = Math.round(HY + 50);
    const c = c0.getContext('2d');
    let g = c.createLinearGradient(0, 0, 0, HY + 40);
    g.addColorStop(0, '#2E8BFF');
    g.addColorStop(0.6, '#7FC8FF');
    g.addColorStop(1, '#D8F1FF');
    c.fillStyle = g;
    c.fillRect(0, 0, 1600, HY + 50);
    let s = 5;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    {
      const sg = c.createRadialGradient(1250, HY * 0.28, 10, 1250, HY * 0.28, HY * 0.55);
      sg.addColorStop(0, 'rgba(255,250,215,.95)');
      sg.addColorStop(0.18, 'rgba(255,244,190,.55)');
      sg.addColorStop(1, 'rgba(255,244,190,0)');
      c.fillStyle = sg;
      c.fillRect(0, 0, 1600, HY + 50);
    }
    c.fillStyle = '#BFD3F2';
    c.beginPath();
    c.moveTo(-50, HY + 10);
    for (let x = -50; x <= 1650; x += 8) c.lineTo(x, HY - 70 - 38 * Math.sin(x / 97) - 22 * Math.sin(x / 41 + 1.3));
    c.lineTo(1650, HY + 10);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)';
    for (let i = 0; i < 9; i++) {
      const x = r() * 1600,
        y = 30 + r() * HY * 0.4,
        k = 0.7 + r() * 0.8;
      c.beginPath();
      c.arc(x, y, 26 * k, 0, 7);
      c.arc(x + 30 * k, y - 12 * k, 34 * k, 0, 7);
      c.arc(x + 64 * k, y, 24 * k, 0, 7);
      c.rect(x, y, 64 * k, 24 * k);
      c.fill();
    }
    {
      const pk = [];
      for (let x = -100; x <= 1700; x += 150 + r() * 90) pk.push([x, HY - 110 - r() * 120]);
      c.fillStyle = '#9DB9E6';
      c.beginPath();
      c.moveTo(-100, HY + 10);
      for (let i = 0; i < pk.length; i++) {
        const [x, y] = pk[i],
          nx = pk[i + 1] ? pk[i + 1][0] : 1800;
        c.lineTo(x, y);
        c.lineTo((x + nx) / 2, HY - 40 - r() * 30);
      }
      c.lineTo(1800, HY + 10);
      c.fill();
      c.fillStyle = '#86A3D6';
      for (let i = 0; i < pk.length; i++) {
        const [x, y] = pk[i];
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (HY + 10 - y) * 0.55, HY + 10);
        c.lineTo(x + (HY + 10 - y) * 0.12, HY + 10);
        c.closePath();
        c.fill();
      }
      c.fillStyle = '#fff';
      for (const [x, y] of pk) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - 28, y + 34);
        c.lineTo(x - 12, y + 28);
        c.lineTo(x, y + 38);
        c.lineTo(x + 14, y + 27);
        c.lineTo(x + 30, y + 34);
        c.closePath();
        c.fill();
      }
    }
    {
      const cx = 1100,
        cy = HY - 34;
      c.fillStyle = '#E9E4F4';
      c.fillRect(cx - 60, cy - 40, 120, 40);
      for (const [x, h] of [
        [-60, 70],
        [-20, 92],
        [20, 92],
        [60, 70],
      ]) {
        c.fillStyle = '#E9E4F4';
        c.fillRect(cx + x - 12, cy - h, 24, h);
        c.fillStyle = '#E23B4A';
        c.beginPath();
        c.moveTo(cx + x - 16, cy - h);
        c.lineTo(cx + x, cy - h - 30);
        c.lineTo(cx + x + 16, cy - h);
        c.fill();
      }
      c.fillStyle = '#FFD24A';
      c.beginPath();
      c.arc(cx, cy - 60, 9, 0, 7);
      c.fill();
      c.fillStyle = '#6B5B95';
      c.fillRect(cx - 10, cy - 24, 20, 24);
    }
    for (const [x, y, col] of [
      [300, HY * 0.35, '#FF4F7B'],
      [760, HY * 0.25, '#FFD24A'],
      [1400, HY * 0.4, '#3DD68C'],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, 22, 26, 0, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.fillRect(x - 4, y - 26, 8, 52);
      c.strokeStyle = '#6B4A2A';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(x - 12, y + 20);
      c.lineTo(x - 6, y + 38);
      c.moveTo(x + 12, y + 20);
      c.lineTo(x + 6, y + 38);
      c.stroke();
      c.fillStyle = '#8B5A2B';
      c.fillRect(x - 7, y + 36, 14, 10);
    }
    for (const [col, top, a, b, o, ph] of [
      ['#86D16F', '#A6E08A', 60, 140, HY - 40, 0],
      ['#55B550', '#79CC66', 40, 90, HY - 6, 2.1],
    ]) {
      const hy = x =>
        o -
        a * 0.6 * (0.5 + 0.5 * Math.sin(x / b + ph)) -
        a * 0.25 * (0.5 + 0.5 * Math.sin(x / (b * 0.43) + ph * 2)) -
        Math.sin(x / 53) * 4;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, HY + 50);
      for (let x = 0; x <= 1600; x += 8) c.lineTo(x, hy(x));
      c.lineTo(1600, HY + 50);
      c.fill();
      c.strokeStyle = top;
      c.lineWidth = 5;
      c.lineJoin = 'round';
      c.beginPath();
      for (let x = 0; x <= 1600; x += 8) x ? c.lineTo(x, hy(x) + 2.5) : c.moveTo(x, hy(x) + 2.5);
      c.stroke();
    }
    for (let i = 0; i < 60; i++) {
      const x = r() * 1600,
        y = HY - 4 + r() * 10,
        k = 0.5 + r() * 0.6;
      c.fillStyle = '#5E3519';
      c.fillRect(x - 1.5 * k, y - 2 * k, 3 * k, 6 * k);
      c.fillStyle = '#2F8A3A';
      c.beginPath();
      c.arc(x, y - 12 * k, 12 * k, 0, 7);
      c.fill();
      c.fillStyle = '#4CAF4A';
      c.beginPath();
      c.arc(x - 3.5 * k, y - 15.5 * k, 6.5 * k, 0, 7);
      c.fill();
    }
    return c0;
  }
  const FOG = [205, 232, 250],
    FC = {};
  const fc = (hex, f) => {
    if (window.KartTracks) hex = KartTracks.col(hex);
    const q = Math.round(f * 24),
      k = hex + q;
    let v = FC[k];
    if (!v) {
      const n = parseInt(hex.slice(1), 16),
        m = q / 24;
      v = FC[k] =
        `rgb(${Math.round(lerp(n >> 16, FOG[0], m))},${Math.round(lerp((n >> 8) & 255, FOG[1], m))},${Math.round(lerp(n & 255, FOG[2], m))})`;
    }
    return v;
  };
  function poly(c, x1, y1, w1, x2, y2, w2, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x1 - w1, y1);
    c.lineTo(x2 - w2, y2);
    c.lineTo(x2 + w2, y2);
    c.lineTo(x1 + w1, y1);
    c.closePath();
    c.fill();
  }
  function drawClip(c, img, X, Y, w, h, clip) {
    if (w < 1) return;
    img = KX.mip(img, w * (KX.Z || 1));
    if (clip && Y + h > clip) {
      const vis = clip - Y;
      if (vis <= 0) return;
      c.drawImage(img, 0, 0, img.width, (img.height * vis) / h, X, Y, w, vis);
    } else c.drawImage(img, X, Y, w, h);
  }
  const RIVALS = [
    ['#3A86FF', '#3A2418'],
    ['#2EC4B6', '#E9C47E'],
    ['#FFD60A', '#1F1A17'],
    ['#8338EC', '#C2452D'],
    ['#FB8500', '#3A2418'],
    ['#06D6A0', '#F3DD9A'],
    ['#E63946', '#1F1A17'],
  ];
  const PLI = {};
  function placeImg(pl) {
    const __pk = pl + (window.__kvq && __kvq() ? 'q' : '');
    if (PLI[__pk]) return PLI[__pk];
    const cv = document.createElement('canvas'),
      c = cv.getContext('2d');
    c.font = `900 128px ${FONT}`;
    const w1 = c.measureText(String(pl)).width;
    c.font = `900 54px ${FONT}`;
    const suf = ['st', 'nd', 'rd'][pl - 1] || 'th',
      w2 = c.measureText(suf).width;
    const w = Math.ceil(w1 + w2 + 50),
      h = 150;
    cv.width = w * 2;
    cv.height = h * 2;
    c.scale(2, 2);
    c.translate(14, 128);
    c.transform(1, 0, -0.16, 1, 0, 0);
    c.textBaseline = 'alphabetic';
    c.textAlign = 'left';
    const g = c.createLinearGradient(0, -110, 0, 0);
    if (pl === 1) {
      g.addColorStop(0, '#FFF3A0');
      g.addColorStop(0.5, '#FFD24A');
      g.addColorStop(1, '#F59B1D');
    } else if (pl <= 3) {
      g.addColorStop(0, '#E8F4FF');
      g.addColorStop(1, '#5FB0FF');
    } else if (window.__kvq && __kvq()) {
      const P5 = {
        4: ['#E6FFF8', '#5FD6BC'],
        5: ['#E8F4FF', '#5FA8F0'],
        6: ['#F2ECFF', '#9C80F0'],
        7: ['#FFEAF4', '#F07AB4'],
        8: ['#FFE8E8', '#EE6262'],
      }[pl] || ['#FFFFFF', '#B8C2D6'];
      g.addColorStop(0, P5[0]);
      g.addColorStop(1, P5[1]);
    } else {
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(1, '#B8C2D6');
    }
    c.lineWidth = 14;
    c.strokeStyle = '#1C1B3A';
    c.lineJoin = 'round';
    c.font = `900 128px ${FONT}`;
    c.strokeText(String(pl), 0, 0);
    c.fillStyle = g;
    c.fillText(String(pl), 0, 0);
    c.font = `900 54px ${FONT}`;
    c.strokeText(suf, w1 + 2, 0);
    c.fillText(suf, w1 + 2, 0);
    return (PLI[__pk] = { cv, w, h });
  }

  const KV = p => {
    try {
      if (window.GN_BUZZ !== false && navigator.vibrate) navigator.vibrate(p);
    } catch (e) {
      report(e);
    }
  };
  const KA = {
    eng: null,
    last: 0,
    mus: { on: 0, nt: 0, st: 0, bpm: 138 },
    nz: null,
    A() {
      try {
        if (typeof GN_SND !== 'undefined' && GN_SND.muted) return null;
        const A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
        if (A.state === 'suspended') A.resume();
        return A;
      } catch (_) {
        return null;
      }
    },
    noiseBuf(A) {
      if (!this.nz || this.nz.sampleRate !== A.sampleRate) {
        const n = A.sampleRate,
          b = A.createBuffer(1, n, n),
          ch = b.getChannelData(0);
        for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
        this.nz = b;
      }
      return this.nz;
    },
    tone(A, f, f2, d, type, vol, at, out) {
      const t = A.currentTime + (at || 0),
        os = A.createOscillator(),
        g = A.createGain();
      os.type = type || 'sine';
      os.frequency.setValueAtTime(f, t);
      if (f2) os.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol || 0.1, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0006, t + d);
      os.connect(g).connect(out || A.destination);
      os.start(t);
      os.stop(t + d + 0.03);
    },
    noise(A, d, f, q, vol, at, type, f2) {
      const t = A.currentTime + (at || 0),
        s = A.createBufferSource();
      s.buffer = this.noiseBuf(A);
      const fl = A.createBiquadFilter();
      fl.type = type || 'bandpass';
      fl.frequency.setValueAtTime(f, t);
      if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
      fl.Q.value = q || 1;
      const g = A.createGain();
      g.gain.setValueAtTime(vol || 0.1, t);
      g.gain.exponentialRampToValueAtTime(0.0006, t + d);
      s.connect(fl).connect(g).connect(A.destination);
      s.start(t, Math.random() * 0.5, d + 0.05);
    },
    seq(A, notes, step, type, vol, len) {
      notes.forEach((m, i) => {
        if (m != null)
          this.tone(
            A,
            440 * Math.pow(2, (m - 69) / 12),
            0,
            len || step * 1.4,
            type || 'triangle',
            vol || 0.06,
            i * step,
          );
      });
    },
    sfx(k, o) {
      const A = this.A();
      if (!A) return;
      o = o || {};
      const T = (...a) => this.tone(A, ...a),
        N = (...a) => this.noise(A, ...a);
      switch (k) {
        case 'beep':
          T(660, 0, 0.16, 'square', 0.045);
          T(1320, 0, 0.12, 'sine', 0.03);
          break;
        case 'go':
          T(1320, 0, 0.5, 'square', 0.05);
          T(660, 0, 0.5, 'triangle', 0.07);
          N(0.3, 3000, 0.8, 0.03);
          break;
        case 'coin':
          T(988, 0, 0.07, 'square', 0.03);
          T(1319, 0, 0.22, 'square', 0.03, 0.065);
          break;
        case 'box':
          this.seq(A, [79, 83, 86, 91], 0.035, 'triangle', 0.06, 0.09);
          N(0.25, 6000, 2, 0.03, 0, 'highpass');
          T(300, 900, 0.1, 'sine', 0.05);
          break;
        case 'roul':
          T(1700 + Math.random() * 300, 0, 0.025, 'triangle', 0.022);
          break;
        case 'item':
          T(880, 1760, 0.12, 'triangle', 0.07);
          T(1320, 0, 0.14, 'sine', 0.04, 0.09);
          break;
        case 'boost': {
          const tr = o.tier || 1;
          N(0.5 + tr * 0.08, 700, 0.7, 0.12, 0, 'bandpass', 2400);
          T(150 + tr * 30, 480 + tr * 90, 0.38, 'sawtooth', 0.03);
          T(300, 900 + tr * 150, 0.3, 'triangle', 0.04, 0.04);
          break;
        }
        case 'tier':
          T(900 + (o.tier || 1) * 280, 0, 0.08, 'triangle', 0.06);
          T(1800 + (o.tier || 1) * 400, 0, 0.05, 'sine', 0.025, 0.03);
          break;
        case 'jump':
          T(220, 700, 0.2, 'triangle', 0.07);
          N(0.25, 1500, 0.8, 0.05);
          break;
        case 'land':
          T(110, 50, 0.16, 'sine', 0.2);
          N(0.09, 900, 1, 0.08);
          break;
        case 'spin':
          T(760, 150, 0.75, 'triangle', 0.07);
          T(380, 90, 0.7, 'sawtooth', 0.02);
          N(0.55, 2600, 4, 0.06, 0, 'bandpass', 1400);
          break;
        case 'bonk':
          T(130, 55, 0.2, 'sine', 0.22);
          N(0.1, 900, 1.2, 0.16);
          T(420, 300, 0.08, 'square', 0.03);
          break;
        case 'bump':
          N(0.06, 1800, 2, 0.12);
          T(200, 140, 0.07, 'triangle', 0.06);
          break;
        case 'shell':
          N(0.14, 4200, 2, 0.08);
          T(380, 980, 0.12, 'triangle', 0.06);
          break;
        case 'hit':
          T(320, 110, 0.18, 'triangle', 0.08);
          N(0.12, 1200, 1, 0.1);
          this.seq(A, [84, 88], 0.06, 'square', 0.02, 0.08);
          break;
        case 'banana':
          T(520, 260, 0.12, 'triangle', 0.05);
          break;
        case 'starb': {
          const sc = [72, 76, 79, 84, 79, 76];
          T(440 * Math.pow(2, (sc[(o.i || 0) % 6] + 12 - 69) / 12), 0, 0.1, 'square', 0.018);
          break;
        }
        case 'star':
          this.seq(A, [72, 76, 79, 84, 88, 91, 96], 0.045, 'square', 0.025, 0.08);
          break;
        case 'bolt':
          N(0.6, 600, 0.5, 0.25, 0, 'lowpass', 120);
          T(90, 40, 0.6, 'sawtooth', 0.06);
          break;
        case 'lap':
          T(784, 0, 0.12, 'triangle', 0.07);
          T(1046, 0, 0.28, 'triangle', 0.07, 0.11);
          break;
        case 'final':
          try {
            window.GNMUSIC && GNMUSIC.rate(1.07);
          } catch (e) {
            report(e);
          }
          this.seq(A, [72, 76, 79, 84, null, 84], 0.09, 'square', 0.035, 0.12);
          this.seq(A, [60, 64, 67, 72, null, 72], 0.09, 'triangle', 0.06, 0.12);
          break;
        case 'whistle':
          T(2400, 2300, 0.18, 'sine', 0.06);
          T(2400, 2600, 0.3, 'sine', 0.06, 0.2);
          break;
        case 'up':
          T(1046, 0, 0.06, 'triangle', 0.035);
          T(1397, 0, 0.09, 'triangle', 0.035, 0.055);
          break;
        case 'down':
          T(523, 392, 0.14, 'triangle', 0.03);
          break;
        case 'hop':
          T(260, 560, 0.1, 'triangle', 0.08);
          N(0.12, 2200, 1.5, 0.05);
          break;
        case 'tap':
          T(1500, 0, 0.03, 'triangle', 0.02);
          break;
        case 'count':
          T(1200 + (o.i || 0) * 30, 0, 0.03, 'square', 0.015);
          break;
        case 'fin': {
          const pl = o.place || 8;
          if (pl === 1) {
            this.seq(A, [60, 64, 67, 72, 67, 72, 76, 79], 0.1, 'square', 0.03, 0.14);
            this.seq(A, [48, 52, 55, 60, 55, 60, 64, 67], 0.1, 'triangle', 0.08, 0.14);
            this.seq(A, [null, null, null, null, null, null, null, null, 84], 0.1, 'triangle', 0.06, 0.7);
          } else if (pl <= 3) {
            this.seq(A, [67, 72, 76, 79, 76, 79], 0.11, 'square', 0.028, 0.15);
            this.seq(A, [55, 60, 64, 67, 64, 67], 0.11, 'triangle', 0.07, 0.15);
          } else {
            this.seq(A, [67, 65, 64, 60], 0.16, 'triangle', 0.07, 0.22);
            this.seq(A, [55, 53, 52, 48], 0.16, 'triangle', 0.05, 0.22);
          }
          break;
        }
      }
    },
    /* engine: buzzy saw through a lowpass, pitch follows speed; tyre squeal while drifting */
    engStart() {
      const A = this.A();
      if (!A || this.eng) return;
      const E = {},
        t = A.currentTime;
      E.out = A.createGain();
      E.out.gain.setValueAtTime(0, t);
      E.out.gain.linearRampToValueAtTime(0.05, t + 0.25);
      E.out.connect(A.destination);
      E.lp = A.createBiquadFilter();
      E.lp.type = 'lowpass';
      E.lp.frequency.value = 500;
      E.lp.Q.value = 3;
      E.lp.connect(E.out);
      E.o1 = A.createOscillator();
      E.o1.type = 'sawtooth';
      E.o1.frequency.value = 48;
      E.o2 = A.createOscillator();
      E.o2.type = 'square';
      E.o2.frequency.value = 24;
      const g2 = A.createGain();
      g2.gain.value = 0.45;
      E.o1.connect(E.lp);
      E.o2.connect(g2).connect(E.lp);
      E.lfo = A.createOscillator();
      E.lfo.frequency.value = 9;
      const lg = A.createGain();
      lg.gain.value = 0.012;
      E.lfo.connect(lg).connect(E.out.gain);
      E.sq = A.createBufferSource();
      E.sq.buffer = this.noiseBuf(A);
      E.sq.loop = true;
      E.bp = A.createBiquadFilter();
      E.bp.type = 'bandpass';
      E.bp.frequency.value = 2600;
      E.bp.Q.value = 5;
      E.sg = A.createGain();
      E.sg.gain.value = 0;
      E.sq.connect(E.bp).connect(E.sg).connect(A.destination);
      for (const o of [E.o1, E.o2, E.lfo, E.sq]) o.start(t);
      E.A = A;
      this.eng = E;
      if (!this.wd) {
        this.wd = setInterval(() => {
          if ((this.eng || this.mus.on) && performance.now() - this.last > 350) {
            this.engStop();
            this.mus.on = 0;
          }
        }, 250);
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) {
            this.engStop();
            this.mus.on = 0;
          }
        });
      }
    },
    engSet(f, lp, sq, sf) {
      const E = this.eng;
      if (!E) return;
      const t = E.A.currentTime;
      E.o1.frequency.setTargetAtTime(f, t, 0.07);
      E.o2.frequency.setTargetAtTime(f * 0.5, t, 0.07);
      E.lfo.frequency.setTargetAtTime(f * 0.18, t, 0.1);
      E.lp.frequency.setTargetAtTime(lp, t, 0.08);
      E.sg.gain.setTargetAtTime(sq, t, 0.05);
      E.bp.frequency.setTargetAtTime(sf, t, 0.1);
    },
    engStop() {
      const E = this.eng;
      if (!E) return;
      this.eng = null;
      try {
        const t = E.A.currentTime;
        E.out.gain.cancelScheduledValues(t);
        E.out.gain.setTargetAtTime(0, t, 0.06);
        E.sg.gain.setTargetAtTime(0, t, 0.04);
        for (const o of [E.o1, E.o2, E.lfo, E.sq]) o.stop(t + 0.4);
      } catch (e) {
        report(e);
      }
    },
    /* music: a light original loop (C Am F G), faster on the final lap */
    music(on) {
      const A = this.A();
      const M = this.mus;
      /* the recorded song plays instead of this one */ if (window.GNMUSIC && GNMUSIC.has('kart')) {
        M.on = 0;
        try {
          GNMUSIC.rate(1);
        } catch (e) {
          report(e);
        }
        return;
      }
      if (!on) {
        M.on = 0;
        return;
      }
      if (!A) return;
      M.on = 1;
      M.nt = A.currentTime + 0.08;
      M.st = 0;
      M.bpm = 138;
    },
    musTick() {
      const M = this.mus;
      if (!M.on) return;
      const A = this.A();
      if (!A) {
        M.on = 0;
        return;
      }
      const e = 60 / M.bpm / 2;
      if (M.nt < A.currentTime - 0.3) M.nt = A.currentTime + 0.05;
      const CH = [
          [48, 52, 55],
          [45, 48, 52],
          [41, 45, 48],
          [43, 47, 50],
        ],
        LA = [
          [0, null, 2, 1, 0, null, 2, 3],
          [3, null, 2, null, 1, 0, 1, 2],
          [0, 1, 2, null, 3, 2, 1, null],
          [2, null, 1, null, 0, null, null, null],
        ];
      while (M.nt < A.currentTime + 0.18) {
        const s = M.st,
          bar = (s >> 3) % 8,
          b = s & 7,
          ch = CH[bar % 4],
          t0 = M.nt - A.currentTime;
        const f = m => 440 * Math.pow(2, (m - 69) / 12);
        this.tone(A, f(ch[0] + (b % 2 ? 12 : 0) - 12), 0, e * 0.9, 'triangle', 0.07, t0);
        const li = LA[(bar % 4) + (bar >= 4 ? 0 : 0)][b],
          arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24];
        if (li != null) this.tone(A, f(arp[li] + (bar >= 4 && b === 0 ? 2 : 0)), 0, e * 1.6, 'square', 0.016, t0);
        if (b % 2 === 0) this.noise(A, 0.03, 8000, 1, 0.012, t0, 'highpass');
        if (b === 2 || b === 6) this.noise(A, 0.09, 1800, 0.7, 0.03, t0);
        M.nt += e;
        M.st++;
      }
    },
  };
  const KX = {
    ease: {
      back: u => {
        const c1 = 1.70158,
          c3 = c1 + 1;
        return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
      },
      out: u => 1 - Math.pow(1 - u, 3),
      el: u => (u <= 0 ? 0 : u >= 1 ? 1 : Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * 2.094) + 1),
    },
    tops(r) {
      const a = [1.22, 1.2, 1.185, 1.17, 1.155, 1.14, 1.125];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    /* rubber band: rivals behind you push harder, rivals far ahead ease off, so the pack stays close */
    rub(gap, G) {
      if (window.__kvq && __kvq() && window.Kart3D && Kart3D.K.pack4) {
        const a = Math.abs(gap);
        if (a < 0.015) return 0;
        return gap > 0 ? Math.min(0.08, (gap - 0.015) * 1.6) : Math.max(-0.05, gap + 0.015);
      }
      if (window.__kvq && __kvq() && window.Kart3D && Kart3D.K.pack3)
        return gap > 0 ? Math.min(0.24, 0.03 + gap * 7) : Math.max(-0.12, gap * 3);
      if (window.__kvq && __kvq() && window.Kart3D && Kart3D.K.pack)
        return gap > 0 ? Math.min(0.09, gap * 2.2) : Math.max(-0.06, gap * 1.6);
      return gap > 0 ? Math.min(0.055, gap * 1.2) : Math.max(-0.022, gap * 0.55);
    },
    react(m, dur) {
      const G = this.G;
      if (!G) return;
      G.mood = { m, t0: G.t, until: G.t + (dur || 1) };
    },
    mood(G) {
      const M = G.mood;
      return M && G.t < M.until ? M : null;
    },
    frame(S, G, d, dt) {
      this.G = G;
      KA.last = performance.now();
      const run = !S.over && !(G.fin && G.fin.t > 2.5);
      if (run && !KA.eng) KA.engStart();
      if (!run && KA.eng) KA.engStop();
      if (KA.eng) {
        const pct = d.v / MAX,
          off = Math.abs(d.x) > 1.02;
        let f, lp;
        if (G.cd > 0) {
          const rev = S.dr ? 1 : 0;
          f = rev ? 118 + Math.sin(G.t * 30) * 10 : 40 + Math.sin(G.t * 6) * 2;
          lp = rev ? 1500 : 480;
        } else {
          f = 46 + pct * 112 + (d.boost > 0 ? 26 : 0) + (off ? -10 : 0) + (d.spin > 0 ? -20 : 0);
          lp = 520 + pct * 1300 + (d.boost > 0 ? 500 : 0);
        }
        if (window.Kart3D && Kart3D.on && Kart3D.ok && G.cd <= 0) {
          try {
            const r = Kart3D.eng(G, d, pct, off, dt);
            f = r[0];
            lp = r[1];
          } catch (e) {
            report(e);
          }
        }
        const tt = d.drift ? d.drift.t : 0;
        KA.engSet(
          f,
          lp,
          d.drift && !off ? 0.028 : off && pct > 0.3 ? 0.012 : 0,
          tt >= 2.4 ? 3600 : tt >= 1.5 ? 3100 : 2600,
        );
      }
      KA.musTick();
      if (d.inv > 0 && !G.fin) {
        if (Math.random() < dt * 30)
          this.burst(
            G,
            VW / 2 + (Math.random() - 0.5) * 140,
            (G.myY || 600) - 40 - Math.random() * 90,
            1,
            ['#FFE36B', '#fff', '#FF9AE0', '#9BE8FF'],
            160,
            0.5,
            -60,
          );
        if (Math.floor(G.t * 6.6) !== Math.floor((G.t - dt) * 6.6)) KA.sfx('starb', { i: Math.floor(G.t * 6.6) });
      }
      if (d.sq > 0) d.sq = Math.max(0, d.sq - dt * 2.2);
      if (G.parts && G.parts.length) {
        for (const q of G.parts) {
          q.t += dt;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.vy += q.g * dt;
        }
        G.parts = G.parts.filter(q => q.t < q.life);
      }
    },
    burst(G, x, y, n, cols, sp, life, g) {
      G.parts = G.parts || [];
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283,
          v = sp * (0.4 + Math.random() * 0.6);
        G.parts.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - sp * 0.4,
          t: 0,
          life: life * (0.7 + Math.random() * 0.5),
          g: g == null ? 900 : g,
          col: cols[i % cols.length],
          r: 4 + Math.random() * 5,
          rot: Math.random() * 6,
        });
      }
    },
    drawParts(c, G) {
      if (!G.parts) return;
      for (const q of G.parts) {
        const u = q.t / q.life;
        c.globalAlpha = Math.max(0, 1 - u * u);
        c.fillStyle = q.col;
        const fw = q.r * (0.25 + 0.75 * Math.abs(Math.cos(q.rot + q.t * 8)));
        c.fillRect(q.x - fw / 2, q.y - q.r * 0.35, fw, q.r * 0.7);
      }
      c.globalAlpha = 1;
    },
    hopH(d) {
      return d.hop > 0 && d.hop0 ? Math.sin(Math.PI * (1 - d.hop / d.hop0)) * (d.hop0 > 0.3 ? 0.9 : 0.6) : 0;
    },
    placeChg(G, a, b) {
      if (a == null || G.cd > 0 || G.fin || G.t - (G.pcT || 0) < 0.35) return;
      G.pcT = G.t;
      if (b < a) {
        KA.sfx('up');
        if (!this.mood(G)) this.react('cheer', 0.9);
      } else {
        KA.sfx('down');
        if (!this.mood(G)) this.react('pout', 0.9);
      }
    },
    face(c, mood, x, y, r, t, Z) {
      try {
        if (window.GNR && GNR.face(c, me, mood || '', x, y, r, t, Z)) return true;
        if (typeof GNR !== 'undefined' && GNR.face(c, me, mood || '', x, y, r, t, Z)) return true;
      } catch (e) {
        report(e);
      }
      c.fillStyle = PCOL[me] || '#FF2D87';
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      return false;
    },
    list(c, G, d, t, Z, PZ0) {
      const L2 = G.LEN,
        list = G.cpu.map(C => ({ id: C.name, nid: C.nid, col: C.col, v: C.wraps * L2 + C.z, me: 0 }));
      list.push({ id: '_me', col: PCOL[me] || '#FF2D87', v: d.tot + PZ0, me: 1 });
      list.sort((a, b) => b.v - a.v);
      G.ly = G.ly || {};
      const y0 = 212,
        rh = 39,
        dt = Math.min(0.05, G.ldt || 0.016);
      list.forEach((o, i) => {
        const ty = y0 + i * rh;
        let y = G.ly[o.id];
        y = y == null ? ty : y + (ty - y) * Math.min(1, dt * 12);
        G.ly[o.id] = y;
        o.y = y;
        o.i = i;
        o.ox = y > ty + 1 ? Math.min(22, (y - ty) * 0.7) : 0;
      });
      list.sort((a, b) => a.me - b.me);
      for (const o of list) {
        const y = o.y;
        c.save();
        c.translate(o.ox, 0);
        if (o.me) {
          const M = this.mood(G);
          c.fillStyle = 'rgba(28,27,84,.72)';
          rr(c, 6, y - 21, 96, 42, 21);
          c.fill();
          c.lineWidth = 2.5;
          c.strokeStyle = '#FFD24A';
          rr(c, 6, y - 21, 96, 42, 21);
          c.stroke();
          txt(c, String(o.i + 1), 28, y + 1, 24, '#FFD24A', 'center', '#1C1B3A');
          c.fillStyle = '#fff';
          c.beginPath();
          c.arc(70, y, 20, 0, 7);
          c.fill();
          this.face(c, M ? M.m : '', 70, y, 17.5, M ? G.t - M.t0 : -1, Z);
        } else {
          c.fillStyle = 'rgba(28,27,84,.5)';
          rr(c, 10, y - 16, 66, 32, 16);
          c.fill();
          txt(c, String(o.i + 1), 26, y + 1, 17, '#fff', 'center');
          this.npcFace(c, o.nid, '', 54, y, 13, o.col);
        }
        c.restore();
      }
    },
    fin(c, S, G, VW, VH, t, dt, Z) {
      const F = G.fin;
      if (!F.order) {
        const L3 = G.LEN,
          arr = G.cpu
            .map(C => ({ n: C.name, nid: C.nid, col: C.col, tot: C.wraps * L3 + C.z }))
            .sort((p, q) => q.tot - p.tot);
        arr.splice(F.place - 1, 0, { n: 'YOU', me: 1, col: PCOL[me] });
        F.order = arr;
        F.sc0 = S.score;
      }
      if (F.t > 0.35 && !F.bs) {
        F.bs = 1;
        KA.sfx('fin', { place: F.place });
        KV(F.place <= 3 ? [20, 40, 20, 40, 60] : 30);
        if (F.place <= 3) {
          const cols = ['#FFD24A', '#FF5FB8', '#4FB8FF', '#3DD68C', '#fff', '#FF8A3D'];
          for (let i = 0; i < 95; i++) {
            const x = Math.random() * VW;
            (G.parts = G.parts || []).push({
              x,
              y: -20 - Math.random() * VH * 0.5,
              vx: (Math.random() - 0.5) * 80,
              vy: 120 + Math.random() * 160,
              t: 0,
              life: 4 + Math.random() * 1.5,
              g: 40,
              col: cols[i % cols.length],
              r: 7 + Math.random() * 7,
              rot: Math.random() * 6,
            });
          }
        }
      }
      const u = Math.min(1, Math.max(0, (F.t - 0.25) / 0.45)),
        k = u <= 0 ? 0 : this.ease.back(u),
        px = VW * 0.1,
        pw = VW * 0.8,
        py = VH * 0.14,
        rh = 38,
        ph = 176 + rh * 8 + 104;
      if (u <= 0) return;
      G.pops.length = 0;
      c.fillStyle = `rgba(12,10,40,${0.38 * Math.min(1, u * 2)})`;
      c.fillRect(0, 0, VW, VH);
      c.save();
      c.translate(VW / 2, py + ph / 2);
      c.scale(0.55 + 0.45 * k, 0.55 + 0.45 * k);
      c.translate(-VW / 2, -(py + ph / 2));
      const BODY = c => {
        c.fillStyle = '#1E1B52';
        rr(c, px, py, pw, ph, 26);
        c.fill();
        c.lineWidth = 5;
        c.strokeStyle = F.place === 1 ? '#FFD24A' : F.place <= 3 ? '#9FD3FF' : 'rgba(255,255,255,.6)';
        rr(c, px, py, pw, ph, 26);
        c.stroke();
        let lz = 'pout';
        try {
          lz = CH.get(me).lose || 'pout';
        } catch (e) {
          report(e);
        }
        const M = F.place <= 3 ? 'cheer' : F.place <= 6 ? '' : lz,
          ft = F.t - 0.7;
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(VW / 2, py + 62, 47, 0, 7);
        c.fill();
        c.lineWidth = 5;
        c.strokeStyle = F.place === 1 ? '#FFD24A' : '#fff';
        c.stroke();
        this.face(c, M, VW / 2, py + 62, 43, ft > 0 && ft < 1 ? ft : -1, Z);
        const PI = placeImg(F.place),
          ps = 0.62;
        c.save();
        c.translate(px + pw - 80, py + 78);
        c.rotate(-0.08);
        c.scale(ps, ps);
        c.drawImage(PI.cv, -PI.w / 2, -PI.h + 70, PI.w, PI.h);
        c.restore();
        const TR = window.__kIt && __kIt.trophy;
        if (F.place <= 3 && TR && TR.complete && TR.naturalWidth) {
          const th = 78,
            tw = (th * TR.naturalWidth) / TR.naturalHeight;
          c.drawImage(TR, px + 24, py + 22, tw, th);
        }
        txt(
          c,
          F.place === 1 ? 'YOU WIN!' : F.place <= 3 ? 'PODIUM!' : 'Finished',
          VW / 2,
          py + 136,
          40,
          F.place === 1 ? '#FFD24A' : '#fff',
          'center',
          '#1C1B3A',
        );
        c.save();
        rr(c, px + 4, py, pw - 8, ph, 22);
        c.clip();
        F.order.forEach((o, i) => {
          const a = F.t - 0.75 - i * 0.09;
          if (a <= 0) return;
          const e = this.ease.out(Math.min(1, a / 0.3)),
            y = py + 180 + i * rh,
            dx = (1 - e) * 60;
          c.globalAlpha = e;
          if (o.me) {
            c.fillStyle = '#FFD24A';
            rr(c, px + 12 + dx, y - rh / 2 + 3, pw - 24, rh - 6, 12);
            c.fill();
          }
          txt(c, String(i + 1), px + 40 + dx, y + 1, 24, o.me ? '#1C1B3A' : '#fff', 'center');
          if (o.me) {
            c.fillStyle = '#fff';
            c.beginPath();
            c.arc(px + 80 + dx, y, 14, 0, 7);
            c.fill();
            this.face(c, M, px + 80 + dx, y, 12.5, -1, Z);
          } else this.npcFace(c, o.nid, i === 0 ? 'cheer' : '', px + 80 + dx, y, 12, o.col);
          txt(c, o.n, px + 104 + dx, y + 1, 22, o.me ? '#1C1B3A' : '#fff', 'left');
          txt(
            c,
            '+' + (KartItems.PTS[i] || 0),
            px + pw - (o.me ? 122 : 28) + dx,
            y + 1,
            20,
            o.me ? '#B2560A' : '#FFD24A',
            'right',
          );
          if (o.me) {
            const tm = F.time,
              mm = Math.floor(tm / 60),
              ss = (tm % 60).toFixed(2).padStart(5, '0');
            txt(c, `${mm}:${ss}`, px + pw - 28 + dx, y + 1, 20, '#1C1B3A', 'right');
          }
          c.globalAlpha = 1;
        });
        c.restore();
      };
      /* once everything has landed the board is a still picture: paint it once */
      if (F.t > 1.85 && k >= 1) {
        if (!F.cv) {
          F.cv = document.createElement('canvas');
          F.cv.width = Math.round(VW * Z);
          F.cv.height = Math.round(VH * Z);
          const q = F.cv.getContext('2d');
          q.setTransform(Z, 0, 0, Z, 0, 0);
          BODY(q);
        }
        c.drawImage(F.cv, 0, 0, VW, VH);
      } else BODY(c);
      const ca = F.t - 1.75;
      if (ca > 0) {
        const e = Math.min(1, ca / 0.8),
          v = Math.round(F.sc0 * this.ease.out(e));
        if (e < 1 && Math.floor(ca * 30) !== Math.floor((ca - dt) * 30)) KA.sfx('count', { i: Math.floor(e * 20) });
        if (e >= 1 && !F.cd1) {
          F.cd1 = 1;
          KA.sfx('coin');
        }
        const sc = e >= 1 ? 1 + 0.18 * Math.max(0, 1 - (ca - 0.8) / 0.25) : 1;
        c.save();
        c.translate(VW / 2, py + ph - 80);
        c.scale(sc, sc);
        txt(c, v.toLocaleString() + ' points', 0, 0, 30, '#fff', 'center', '#1C1B3A');
        c.restore();
      }
      if (F.t > 2.8) {
        const pu = 1 + 0.04 * Math.sin(F.t * 5);
        c.save();
        c.translate(VW / 2, py + ph - 32);
        c.scale(pu, pu);
        c.fillStyle = '#FFD24A';
        rr(c, -110, -20, 220, 40, 20);
        c.fill();
        txt(c, 'Tap to continue', 0, 1, 21, '#1C1B3A', 'center');
        c.restore();
      }
      c.restore();
      c.globalAlpha = 1;
      if (G.parts && G.parts.length && F.place <= 3) {
        c.save();
        c.beginPath();
        c.rect(0, 0, VW, VH);
        rr(c, px, py, pw, 170, 26);
        c.clip('evenodd');
        this.drawParts(c, G);
        c.restore();
      }
    },
    /* touch ring: answers every press on the same frame */
    touch(c, S, VW, VH) {
      const D = S.dr;
      if (!D) return;
      const x0 = (D.x0 * VW) / 100,
        y0 = (D.y0 / S.H) * VH,
        x1 = (D.lx * VW) / 100;
      c.globalAlpha = 0.22;
      c.lineWidth = 4;
      c.strokeStyle = '#fff';
      c.beginPath();
      c.arc(x0, y0, 76, 0, 7);
      c.stroke();
      c.globalAlpha = 0.32;
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(x0 + clamp(x1 - x0, -76, 76), y0, 16, 0, 7);
      c.fill();
      c.globalAlpha = 1;
    },
  };
  /*
   * sprite mipmaps: big 2x sprite canvases scaled down every frame cost a lot without a GPU; keep
   * halves down to the size drawn
   */
  KX.mip = function (img, px) {
    if (!img || !img.width) return img;
    let m = img.__mips;
    if (!m) {
      if (
        img.complete === false ||
        (img.naturalWidth === 0 && img.complete !== undefined && !(img instanceof HTMLCanvasElement))
      )
        return img;
      m = img.__mips = [img];
      let cur = img,
        w = img.width,
        h = img.height;
      while (w > 48) {
        w = Math.ceil(w / 2);
        h = Math.ceil(h / 2);
        const cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const x = cv.getContext('2d');
        x.imageSmoothingQuality = 'high';
        x.drawImage(cur, 0, 0, w, h);
        m.push(cv);
        cur = cv;
      }
    }
    let i = 0;
    while (i < m.length - 1 && m[i + 1].width >= px * 1.15) i++;
    return m[i];
  };
  KX.rme = {};
  KX.rider3 = function (c, o) {
    if (!window.KartPictures || !KartPictures.rider) return false;
    let ch = null;
    try {
      if (o.me) {
        let R = this.rme[me];
        if (!R || ++R.n > 90) R = this.rme[me] = { c: CH.get(me), n: 0 };
        ch = R.c;
      } else if (o.npc != null) ch = (this.npcD(o.npc) || {}).ch;
    } catch (e) {
      report(e);
    }
    return !!(ch && KartPictures.rider(c, o, ch));
  };
  KX.drv = null;
  KX.driver = function (c, L, o) {
    let D = this.drv;
    let key = D && D.k;
    if (!D || (this.dk = (this.dk || 0) + 1) % 90 === 0) {
      try {
        key = JSON.stringify(CH.get(me));
      } catch (_) {
        return;
      }
    }
    if (!D || D.k !== key) {
      let pd;
      try {
        pd = CH.pupData(CH.get(me));
      } catch (_) {
        return;
      }
      const mkI = s => {
        const i = new Image();
        i.src =
          'data:image/svg+xml;charset=utf-8,' +
          encodeURIComponent(s.replace('<svg ', '<svg width="172" height="194" '));
        return i;
      };
      D = this.drv = { k: key, B: mkI(pd.back), sh: pd.shirt || '#FF2D87' };
    }
    const B = D.B;
    if (!B.complete || !B.naturalWidth) return;
    const hx = (L || 0) * 7,
      hy = -90;
    c.fillStyle = D.sh;
    c.beginPath();
    c.ellipse(hx * 0.7, hy + 24, 25, 12, 0, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.beginPath();
    c.ellipse(hx * 0.7, hy + 30, 22, 6, 0, 0, 7);
    c.fill();
    const w = 60,
      h = (w * 194) / 172,
      sk = Math.abs(c.getTransform().a) / (this.Z || 1) || 1;
    c.drawImage(this.ras(B, w * sk, h * sk), hx - w / 2, hy - h * 0.53, w, h);
  };
  KX.T0 = 408;
  KX.T1 = 518;
  KX.ring = function (c, G, sg, VW, VH, n) {
    const a = sg.p1.s;
    if (!a.sc || n < 1) return;
    const HC = 2500,
      ww = a.w * 1.5,
      yG = a.y,
      yC = a.y - (a.sc * HC * VH) / 2,
      xc = a.x,
      H = yG - yC;
    if (H < 1) return;
    const ent = !G.segs[(sg.i - 1 + G.N) % G.N].tun,
      fog = (1 - Math.exp(-((n / DRAW) ** 2) * 3.2)) * 0.55,
      r = Math.min(ww * 0.55, H * 0.5);
    const hole = () => {
      c.moveTo(xc - ww, yG);
      c.lineTo(xc - ww, yC + r);
      c.quadraticCurveTo(xc - ww, yC, xc - ww + r, yC);
      c.lineTo(xc + ww - r, yC);
      c.quadraticCurveTo(xc + ww, yC, xc + ww, yC + r);
      c.lineTo(xc + ww, yG);
      c.closePath();
    };
    if (ent) {
      /* hillside over the entrance, full width so nothing past the entrance shows beside it */
      const top = yC - H * 1.15;
      c.beginPath();
      c.moveTo(0, yG);
      for (let i = 0; i <= 12; i++) {
        const x = (i / 12) * VW,
          u = (x - xc) / (VW * 0.9);
        c.lineTo(x, Math.min(yG, top + H * 0.9 * u * u + Math.sin(i * 1.7) * H * 0.06));
      }
      c.lineTo(VW, yG);
      c.closePath();
      hole();
      const g = c.createLinearGradient(0, top, 0, yG);
      g.addColorStop(0, fc('#6CCB5A', fog));
      g.addColorStop(0.45, fc('#3E9A44', fog));
      g.addColorStop(1, fc('#2F7A38', fog));
      c.fillStyle = g;
      c.fill('evenodd');
      /* stone portal */ const rw = ww * 0.16;
      c.beginPath();
      c.moveTo(xc - ww - rw, yG);
      c.lineTo(xc - ww - rw, yC + r);
      c.quadraticCurveTo(xc - ww - rw, yC - rw, xc - ww + r, yC - rw);
      c.lineTo(xc + ww - r, yC - rw);
      c.quadraticCurveTo(xc + ww + rw, yC - rw, xc + ww + rw, yC + r);
      c.lineTo(xc + ww + rw, yG);
      c.closePath();
      hole();
      c.fillStyle = fc('#B9A88E', fog);
      c.fill('evenodd');
      c.strokeStyle = fc('#7D6B55', fog);
      c.lineWidth = Math.max(1, rw * 0.18);
      for (let i = 1; i < 8; i++) {
        const u = i / 8,
          x = xc - ww - rw + (2 * ww + 2 * rw) * u;
        c.beginPath();
        c.moveTo(x, yC - rw);
        c.lineTo(x, yC + rw * 0.2);
        c.stroke();
      }
      if (H > 18) {
        txt(c, '', 0, 0, 1, '#fff');
      }
      return;
    }
    if (!G.segs[(sg.i + 1) % G.N].tun) {
      c.beginPath();
      hole();
      const lg = c.createLinearGradient(0, yC, 0, yG);
      lg.addColorStop(0, window.KartExtras ? KartExtras.exitCol(0) : 'rgba(190,230,255,.95)');
      lg.addColorStop(0.6, window.KartExtras ? KartExtras.exitCol(1) : 'rgba(255,255,240,.7)');
      lg.addColorStop(1, 'rgba(255,255,255,.15)');
      c.fillStyle = lg;
      c.fill();
      c.save();
      c.globalAlpha = window.KartExtras ? KartExtras.exitCol(2) : 0.25;
      c.fillStyle = '#fff';
      c.beginPath();
      c.ellipse(xc, (yC + yG) / 2, ww * 2.2, H * 1.4, 0, 0, 7);
      c.fill();
      c.restore();
    }
    const pv = G.segs[(sg.i - 1 + G.N) % G.N];
    c.beginPath();
    if (n > 1 && pv.n === n - 1 && pv.p1.s.sc) {
      const q = pv.p1.s,
        qw = q.w * 1.5 + 2,
        qC = q.y - (q.sc * HC * VH) / 2 - 2;
      c.rect(
        Math.max(0, q.x - qw),
        Math.max(0, qC),
        Math.min(VW, q.x + qw) - Math.max(0, q.x - qw),
        Math.min(yG, q.y) - Math.max(0, qC),
      );
    } else c.rect(0, 0, VW, yG);
    hole();
    c.fillStyle = fc(sg.i % 4 < 2 ? '#5E5280' : '#54497A', fog);
    c.fill('evenodd');
    if (sg.i % 6 === 0) {
      /* lamps on the ceiling corners, warm glow */ const lr = Math.max(1.5, ww * 0.05);
      c.fillStyle = fc('#FFE08A', fog * 0.5);
      for (const s of [-1, 1]) {
        c.beginPath();
        c.ellipse(xc + s * (ww - r * 0.45), yC + r * 0.25, lr * 2.2, lr, 0, 0, 7);
        c.fill();
      }
    }
    if (sg.i % 2 === 0) {
      c.fillStyle = fc('#7A6EA0', fog);
      const sw = Math.max(1, ww * 0.025);
      c.fillRect(xc - ww - sw, yC + H * 0.45, sw, H * 0.08);
      c.fillRect(xc + ww, yC + H * 0.45, sw, H * 0.08);
    }
  };
  KX.B0 = 640;
  KX.B1 = 845;
  /* beach umbrella + beach ball sprites for the seaside stretch */
  KX.umb = function (seed) {
    return mk(220, 260, c => {
      const cols = [
        ['#FF5F7E', '#fff'],
        ['#3DB7FF', '#fff'],
        ['#FFC93C', '#FF7A3D'],
      ][seed % 3];
      c.fillStyle = 'rgba(120,90,40,.25)';
      c.beginPath();
      c.ellipse(110, 252, 70, 9, 0, 0, 7);
      c.fill();
      c.strokeStyle = '#8C6A45';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(112, 250);
      c.lineTo(104, 70);
      c.stroke();
      for (let i = 0; i < 8; i++) {
        const a0 = Math.PI + (i * Math.PI) / 8,
          a1 = a0 + Math.PI / 8;
        c.fillStyle = cols[i % 2];
        c.beginPath();
        c.moveTo(104, 64);
        c.arc(104, 96, 100, a0, a1);
        c.closePath();
        c.fill();
      }
      c.strokeStyle = 'rgba(0,0,0,.18)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(104, 96, 100, Math.PI, 0);
      c.stroke();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(104, 62, 7, 0, 7);
      c.fill();
      c.fillStyle = '#FFF2D6';
      rr(c, 130, 226, 70, 18, 8);
      c.fill();
      c.fillStyle = cols[0];
      rr(c, 130, 226, 70, 6, 3);
      c.fill();
    });
  };
  KX.sea = function (c, sg, x1, y1, w1, b, fog) {
    const e = 1.72,
      f = 0.16,
      col = sg.i % 4 < 2 ? '#36A3F0' : '#3DACF7';
    c.fillStyle = fc(col, fog);
    c.beginPath();
    c.moveTo(-2, y1);
    c.lineTo(-2, b.y);
    c.lineTo(b.x - b.w * e, b.y);
    c.lineTo(x1 - w1 * e, y1);
    c.fill();
    c.fillStyle = fc(sg.i % 3 ? '#E9F8FF' : '#FFFFFF', fog);
    c.beginPath();
    c.moveTo(x1 - w1 * e, y1);
    c.lineTo(b.x - b.w * e, b.y);
    c.lineTo(b.x - b.w * (e - f), b.y);
    c.lineTo(x1 - w1 * (e - f), y1);
    c.fill();
  };
  KX.NS = [11, 29, 47, 83, 131, 197, 263];
  KX.npcC = {};
  KX.npcD = function (i) {
    let D = this.npcC[i];
    if (D) return D;
    let ch;
    try {
      ch = CH.npc(this.NS[i]);
    } catch (_) {
      return null;
    }
    const mk2 = (s, w, h) => {
      const im = new Image();
      im.src =
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(s.replace('<svg ', `<svg width="${w}" height="${h}" `));
      return im;
    };
    D = { ch, face: {} };
    try {
      D.B = mk2(CH.pupData(ch).back, 172, 194);
    } catch (e) {
      report(e);
    }
    D.img = m => {
      if (!D.face[m]) {
        try {
          D.face[m] = mk2(CH.svgBust(ch, m), 132, 132);
        } catch (_) {
          D.face[m] = null;
        }
      }
      return D.face[m];
    };
    return (this.npcC[i] = D);
  };
  KX.npcFace = function (c, i, mood, x, y, r, col) {
    const D = this.npcD(i),
      im = D && D.img(mood || '');
    if (!(im && im.complete && im.naturalWidth)) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      return;
    }
    const Z = this.Z || 1,
      R2 = r + 3,
      px = Math.max(8, Math.round(2 * R2 * Z)),
      k = i + '|' + (mood || '') + '|' + px;
    D.bk = D.bk || {};
    let cv = D.bk[k];
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = cv.height = px;
      const q = cv.getContext('2d'),
        s = px / (2 * R2);
      q.scale(s, s);
      q.translate(R2, R2);
      q.fillStyle = '#fff';
      q.beginPath();
      q.arc(0, 0, r + 2, 0, 7);
      q.fill();
      q.save();
      q.beginPath();
      q.arc(0, 0, r, 0, 7);
      q.clip();
      q.drawImage(im, -r, -r, 2 * r, 2 * r);
      q.restore();
      q.lineWidth = 2.5;
      q.strokeStyle = col;
      q.beginPath();
      q.arc(0, 0, r + 1.5, 0, 7);
      q.stroke();
      D.bk[k] = cv;
    }
    c.drawImage(cv, x - R2, y - R2, 2 * R2, 2 * R2);
  };
  KX.npcDriver = function (c, L, i) {
    const D = this.npcD(i);
    if (!D || !D.B || !D.B.complete || !D.B.naturalWidth) return;
    const hx = (L || 0) * 7,
      hy = -90,
      w = 60,
      h = (w * 194) / 172,
      sk = Math.abs(c.getTransform().a) / (this.Z || 1) || 1;
    c.drawImage(this.ras(D.B, w * sk, h * sk), hx - w / 2, hy - h * 0.53, w, h);
  };

  KX.rc = new Map();
  KX.ras = function (img, w, h) {
    const Z = this.Z || 1,
      q = v => Math.max(4, Math.round(Math.pow(1.12, Math.ceil(Math.log(Math.max(4, v)) / Math.log(1.12))))),
      W = q(w * Z),
      H = Math.round((W * h) / w);
    let m = img.__kr;
    if (!m) m = img.__kr = new Map();
    let cv = m.get(W * 10000 + H);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      cv.getContext('2d').drawImage(img, 0, 0, W, H);
      if (m.size > 12) m.clear();
      m.set(W * 10000 + H, cv);
    }
    return cv;
  };

  const findSeg = (G, z) => G.segs[Math.floor((((z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N];
  function project(p, cx, cy, cz, VH, HY) {
    const z = p.w.z - cz;
    p.s.sc = camD / z;
    p.s.x = VW / 2 + (p.s.sc * -cx * VW) / 2;
    p.s.y = HY - (p.s.sc * (p.w.y - cy) * VH) / 2;
    p.s.w = (p.s.sc * RW * VW) / 2;
    p.cz = z;
  }
  const __kvCK = {};
  function __kvKey(o) {
    const k = o || 'me' + me,
      e = __kvCK[k];
    const n = performance.now();
    if (e && n - e.t < 2500) return e.v;
    let v = '';
    try {
      v = JSON.stringify(o ? (KX.npcD(o) || {}).ch || '' : CH.get(me));
    } catch (_) {
      v = '';
    }
    __kvCK[k] = { t: n, v };
    return v;
  }
  function __kvX(S, G, d, VW, VH, Z, t, dt, FZ, FH) {
    return {
      G,
      VW,
      VH,
      Z,
      t,
      dt,
      FZ,
      FH,
      SEG,
      RW,
      PZ,
      MAX,
      LINE,
      ART,
      SPR,
      tvHud: !!S.tvHud,
      tvk: !!S.tvk,
      camH: () => __kk.camH(),
      camK: () => __kk.camK(),
      hopH: q => KX.hopH(q),
      trail: it => KM.trail(it),
      myCol: PCOL[me] || '#FF2D87',
      meId: me,
      charOf: C => {
        try {
          if (!C) {
            let R = KX.rme[me];
            if (!R || ++R.n > 90) R = KX.rme[me] = { c: CH.get(me), n: 0 };
            return R.c;
          }
          return (KX.npcD(C.nid) || {}).ch || null;
        } catch (_) {
          return null;
        }
      },
      charKey: C => (C ? 'n' + C.nid : 'me' + me) + '|' + __kvKey(C ? C.nid : null),
      paintOf: () => {
        /* shop kart paint for your kart in 3D */ try {
          const v = String((window.GNGL && GNGL(me, 'kart')) || '').replace(/^\|/, '');
          return /^(flame|stripe|check|star|gold)$/.test(v) ? v : '';
        } catch (_) {
          return '';
        }
      },
      vcol: () => {
        /* the colour + finish picked in the shop for your ride */ try {
          let id = '',
            k = null;
          if (window.GNGL3 && !window.CH) {
            const g = GNGL3(me, 'kart');
            if (!g) return null;
            id = g.id;
            k = { c: g.c, f: g.f };
          } else {
            const s = ((window.CH && CH.get(me)) || {}).shop || {};
            id = (s.wear || {})['g-kart'] || '';
            if (!id || !window.GNGL || !GNGL(me, 'kart')) return null;
            k = (s.gcol || {})[id] || {};
          }
          if (!k || id === 'gk-gold') return null;
          const c = /^#[0-9A-Fa-f]{6}$/.test(k.c || '') ? k.c : '';
          return c || k.f ? { c, f: k.f || 'glossy' } : null;
        } catch (_) {
          return null;
        }
      },
      vehOf: C => {
        let v = '';
        try {
          if (!C) {
            v = window.KartPictures && window.GNGL ? GNGL(me, 'kart') || '' : '';
          } else v = window.KartPictures && KartPictures.npcVeh ? KartPictures.npcVeh(C.nid) : '';
        } catch (e) {
          report(e);
        }
        v = String(v || '').replace(/^\|/, '');
        return /^(car|truck|moto|buggy|hotdog|scooter)$/.test(v) ? v : 'kart';
      },
    };
  }
  function __kvPost(c, S, G, d, VW, VH, t, dt) {
    const myY = G.myY || VH * 0.7,
      mx = G.myX || VW / 2;
    try {
      KartItems.draw(c, G, d, mx, myY, ((((0.36 * RW * VW) / 2) * camD) / PZ) * __kk.camK(), t);
    } catch (e) {
      report(e);
    }
  }
  function pop(G, txt0, col, size) {
    if (window.__kvq && __kvq()) return;
    G.pops.length = 0;
    G.pops.push({ s: txt0, t: 0, col: col || '#FFD24A', size: size || 56 });
  }
  function spinOut(G, d, why, isMe) {
    if (d.inv > 0 || d.spin > 0) return false;
    if (KartItems.E && KartItems.guard(G, d, isMe)) return false;
    d.spin = 0.95;
    d.v *= 0.35;
    d.drift = null;
    d.boost = 0;
    if (isMe) {
      d.shake = 0.5;
      const lost = Math.min(3, d.coins);
      d.coins -= lost;
      G.cs = [...Array(lost)].map((_, i) => ({ a: -Math.PI / 2 + (i - (lost - 1) / 2) * 0.7, t: 0 }));
      pop(G, why, '#FF6B8A', 60);
      KA.sfx('spin');
      KV([30, 30, 50]);
      G.hs = 0.08;
      KX.react('shocked', 1.4);
    }
    return true;
  }
  /*
   * Items behave like the real ones: banana (drop behind, swipe up to throw ahead in an arc), green
   * shell (straight in the world, bounces off walls up to 5 times, can hit you), red shell (locks on
   * the kart ahead), mushroom / triple mushroom (boost that ignores grass), star (7.5 s invincible),
   * lightning (spins and shrinks every rival for 4.5 s, drive over them to squish). A banana or shell
   * you are holding trails behind your kart and blocks one shell from behind.
   */
  const KM = {
    R: 14,
    CF: 0.11,
    stick(S) {
      const D = S.dr;
      if (!D) return 0;
      const v = (D.lx - D.x0) / this.R;
      const a = Math.abs(v);
      return a < 0.08 ? 0 : Math.sign(v) * Math.min(1, (a - 0.08) / 0.92);
    },
    wrap(q, L2) {
      if (q > L2 / 2) q -= L2;
      if (q < -L2 / 2) q += L2;
      return q;
    },
    throwShell(G, d, k, dir) {
      const fw = dir !== -1,
        L2 = G.LEN,
        z0 = d.z + PZ;
      G.shells.push({
        k,
        z: (((z0 + (fw ? SEG * 1.3 : -SEG * 1.3)) % L2) + L2) % L2,
        x: d.x,
        u: fw ? d.steer * 0.01 : 0,
        v: fw ? Math.max(d.v, MAX * 0.6) + MAX * 1.1 : -MAX * 1.1,
        ttl: fw && k === 'red' ? 9 : 7,
        bn: 0,
        age: 0,
        red: fw && k === 'red',
        tg: null,
      });
    },
    throwBanana(G, d, dir) {
      const L2 = G.LEN,
        z0 = d.z + PZ;
      if (dir === 1) {
        const z1 = z0 + d.v * 0.6 + SEG * 30;
        G.haz.push({ z: z0 % L2, x: d.x, t0: G.t, fly: 0.6, fly0: 0.6, za: z0, zb: z1 });
      } else G.haz.push({ z: (((z0 - SEG * 2) % L2) + L2) % L2, x: d.x, t0: G.t - 1 });
    },
    tick(S, G, d, dt) {
      const L2 = G.LEN,
        pz = (d.z + PZ) % L2;
      for (const h of G.haz)
        if (h.fly > 0) {
          h.fly -= dt;
          const k = 1 - Math.max(0, h.fly) / h.fly0;
          h.z = (h.za + (h.zb - h.za) * k) % L2;
          if (h.fly <= 0) {
            h.fly = 0;
            h.t0 = G.t - 1;
          }
        }
      for (const C of G.cpu)
        if (C.shr > 0) {
          C.shr -= dt;
          if (C.shr <= 0) C.shr = 0;
        }
      for (let i = G.shells.length - 1; i >= 0; i--) {
        const p = G.shells[i];
        p.ttl -= dt;
        p.age += dt;
        const dz = p.v * dt;
        p.z = (((p.z + dz) % L2) + L2) % L2;
        const sg = findSeg(G, p.z),
          ds = Math.abs(dz) / SEG;
        if (p.red) {
          if (!p.tg || (p.tg.spin > 0 && p.age > 0.3)) {
            let best = L2 / 2;
            p.tg = null;
            for (const C of G.cpu) {
              const q = this.wrap(C.z - p.z, L2);
              if (q > -SEG * 0.5 && q < best && C.spin <= 0) {
                best = q;
                p.tg = C;
              }
            }
          }
          if (p.tg) {
            const q = this.wrap(p.tg.z - p.z, L2);
            p.x += clamp(p.tg.x - p.x, -1, 1) * dt * (q < SEG * 10 ? 6 : 2.2);
          } else p.x += -p.x * dt * 0.8;
        } else {
          p.u -= sg.curve * 0.0035 * ds;
          p.x += p.u * ds;
          if (Math.abs(p.x) > 1.08) {
            p.x = Math.sign(p.x) * 1.08;
            p.u = -p.u * 0.85 - Math.sign(p.x) * 0.004;
            p.bn++;
            const q = this.wrap(p.z - pz, L2);
            if (q > 0 && q < SEG * 40)
              try {
                gnFx('clack', { vol: 0.35, pitch: 1.3 });
              } catch (e) {
                report(e);
              }
            if (p.bn > 5) p.ttl = 0;
          }
        }
        for (let j = G.haz.length - 1; j >= 0 && p.ttl > 0; j--) {
          const h = G.haz[j];
          if (h.fly > 0) continue;
          if (Math.abs(this.wrap(h.z - p.z, L2)) < SEG * 0.7 && Math.abs(h.x - p.x) < 0.26) {
            G.haz.splice(j, 1);
            p.ttl = 0;
            const q = this.wrap(p.z - pz, L2);
            if (q > 0 && q < SEG * 40) {
              KA.sfx('hit');
              pop(G, 'CLACK!', '#fff', 40);
            }
          }
        }
        if (p.ttl > 0)
          for (const C of G.cpu) {
            const q = this.wrap(C.z - p.z, L2);
            if (!C.gh && Math.abs(q) < SEG * 0.9 && Math.abs(C.x - p.x) < 0.32 && C.spin <= 0) {
              C.spin = 1.15;
              C.v *= 0.22;
              p.ttl = 0;
              pop(G, 'HIT!', '#3DD68C', 52);
              KA.sfx('hit');
              KX.react('cheer', 1);
              break;
            }
          }
        if (p.ttl > 0 && !p.red && p.age > 0.8 && d.spin <= 0) {
          const q = this.wrap(pz - p.z, L2);
          if (Math.abs(q) < SEG * 0.8 && Math.abs(d.x - p.x) < 0.3) {
            p.ttl = 0;
            if (d.inv > 0) {
              pop(G, 'SMASH!', '#FFB070', 48);
              KA.sfx('hit');
            } else spinOut(G, d, 'SHELL!', 1);
          }
        }
        if (p.ttl <= 0) G.shells.splice(i, 1);
      }
    },
    trail(it) {
      return it === 'banana' || it === 'shell' || it === 'red';
    },
  };

  /*
   * Kart Dash steering wheel. Replaces the tilt pill code. Works with rotation lock on or off: -
   * phone held sideways + screen turned (landscape): the race fills the middle, BRAKE + wheel on the
   * left, ITEM + Center on the right - phone held sideways but the screen stays upright (rotation
   * lock): the same layout is drawn turned to match the hold How the turn is read (pattern used by
   * tilt racers: gravity, not Euler angles): - the "up" direction is taken from deviceorientation
   * (fused, smooth) and turned into a gravity vector, so holding the phone upright (beta near 90,
   * where gamma jumps around) is no problem; devicemotion gravity is the fallback (iOS sign flipped)
   * - the wheel angle is how far the phone's long side leans, which does not change when you tip the
   * phone toward or away from you - straight ahead follows how you hold it during the countdown;
   * Center re-zeroes it any time - 3 deg dead zone, full lock at 30 deg, gentle curve near the
   * middle, ~60 ms smoothing - hard turn starts a drift, straightening lets it go (mini-turbo), same
   * as the TV wheel Upright phone: the Tilt pill still turns upright tilt on or off. iPhone motion
   * permission is asked on the Play tap.
   */
  const KT = (function () {
    const D2R = Math.PI / 180,
      DZ = 3,
      FULL = 30;
    const T = {
      on: false,
      perm: 'na',
      u: null,
      src: '',
      last: 0,
      ev: 0,
      lastO: 0,
      hold: '',
      hc: '',
      hcT: 0,
      th: 0,
      th0: null,
      calH: '',
      cal: 0,
      sx: 0,
      msg: '',
      msgT: 0,
      pill: null,
      lv: null,
      mode: 0,
      rot: 0,
      drift: false,
      sig: '',
    };
    const touch = () => {
      try {
        return matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
      } catch (_) {
        return false;
      }
    };
    const hasDO = () => typeof window.DeviceOrientationEvent !== 'undefined',
      hasDM = () => typeof window.DeviceMotionEvent !== 'undefined';
    T.show = () => touch() && (hasDO() || hasDM());
    const ios =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    const live = () => T.ev > 0 && performance.now() - T.last < 1500;
    const askFn = () =>
      hasDO() && typeof DeviceOrientationEvent.requestPermission === 'function'
        ? () => DeviceOrientationEvent.requestPermission()
        : hasDM() && typeof DeviceMotionEvent.requestPermission === 'function'
          ? () => DeviceMotionEvent.requestPermission()
          : null;
    const needAsk = () => !live() && !!askFn() && T.perm !== 'granted';
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    /* which way is the phone held: P upright, D upside down, L sideways with its top to the left, R top to the right */
    const AX = { P: [0, 1], D: [0, -1], L: [1, 0], R: [-1, 0] };
    function scrHold() {
      let a = 0;
      try {
        a =
          screen.orientation && typeof screen.orientation.angle === 'number'
            ? screen.orientation.angle
            : window.orientation || 0;
      } catch (e) {
        report(e);
      }
      a = ((a % 360) + 360) % 360;
      return a === 90 ? 'L' : a === 270 ? 'R' : a === 180 ? 'D' : 'P';
    }
    function holdOf(u) {
      const x = u[0],
        y = u[1];
      if (Math.hypot(x, y) < 0.35) return '';
      if (Math.abs(x) > Math.abs(y) * 1.15) return x > 0 ? 'L' : 'R';
      if (Math.abs(y) > Math.abs(x) * 1.15) return y > 0 ? 'P' : 'D';
      return '';
    }
    function feed(v, k) {
      const n = Math.hypot(v[0], v[1], v[2]);
      if (!(n > 0.2)) return;
      v = [v[0] / n, v[1] / n, v[2] / n];
      const t = performance.now(),
        dt = T.last ? Math.min(0.2, (t - T.last) / 1000) : 0.016;
      T.ev++;
      T.last = t;
      if (!T.u) T.u = v;
      else {
        const a = Math.min(1, dt / k);
        T.u = T.u.map((x, i) => x + (v[i] - x) * a);
      }
      const c = holdOf(T.u);
      if (c && c !== T.hold) {
        if (c !== T.hc) {
          T.hc = c;
          T.hcT = t;
        } else if (t - T.hcT > 450 || !T.hold) T.hold = c;
      } else T.hc = '';
      const h = T.hold || scrHold(),
        a = AX[h],
        r = [a[1], -a[0]];
      T.th = Math.asin(clamp(-(T.u[0] * r[0] + T.u[1] * r[1]), -1, 1)) / D2R;
      if (T.cal || T.th0 == null || T.calH !== h) {
        T.th0 = T.th;
        T.cal = 0;
        T.calH = h;
      }
    }
    function onOri(e) {
      if (e.beta == null || e.gamma == null) return;
      T.lastO = performance.now();
      T.src = 'o';
      const b = e.beta * D2R,
        g = e.gamma * D2R;
      feed([-Math.cos(b) * Math.sin(g), Math.sin(b), Math.cos(b) * Math.cos(g)], 0.045);
    }
    function onMot(e) {
      if (performance.now() - T.lastO < 600) return;
      const a = e.accelerationIncludingGravity;
      if (!a || a.x == null) return;
      const n = Math.hypot(a.x, a.y, a.z || 0);
      if (n < 6 || n > 14) return;
      const s = ios ? -1 : 1;
      T.src = 'm';
      feed([a.x * s, a.y * s, (a.z || 0) * s], 0.09);
    }
    function listen() {
      try {
        window.removeEventListener('deviceorientation', onOri);
        window.addEventListener('deviceorientation', onOri);
        window.removeEventListener('devicemotion', onMot);
        window.addEventListener('devicemotion', onMot);
      } catch (e) {
        report(e);
      }
    }
    listen();
    try {
      T.on = localStorage.getItem('gn-kart-tilt') === '1';
    } catch (e) {
      report(e);
    }
    const save = () => {
      try {
        localStorage.setItem('gn-kart-tilt', T.on ? '1' : '0');
      } catch (e) {
        report(e);
      }
    };
    const say = m => {
      T.msg = m;
      T.msgT = performance.now();
    };
    T.level = () => {
      T.cal = 1;
      T.sx = 0;
      if (T.u) T.th0 = T.th;
    };
    /* must run inside a real click so iOS shows its Allow box */
    T.ask = function (then) {
      const f = askFn();
      if (!f || live()) {
        T.perm = live() ? 'granted' : T.perm;
        then && then(true);
        return;
      }
      T.perm = 'pending';
      let p;
      try {
        p = f();
      } catch (_) {
        T.perm = 'denied';
        then && then(false);
        return;
      }
      Promise.resolve(p)
        .then(r => {
          T.perm = r === 'granted' ? 'granted' : 'denied';
          if (r === 'granted') listen();
          then && then(r === 'granted');
        })
        .catch(() => {
          T.perm = 'denied';
          then && then(false);
        });
    };
    T.turnOn = function () {
      T.on = true;
      save();
      T.level();
      if (needAsk())
        T.ask(ok => {
          if (ok) {
            T.level();
            say('Turn to steer');
          } else {
            T.on = false;
            save();
            say('Motion not allowed');
          }
        });
      else {
        say('Turn to steer');
        setTimeout(() => {
          if (T.on && !live()) {
            T.on = false;
            save();
            say('No motion sensor on this device');
          }
        }, 1600);
      }
    };
    T.turnOff = function () {
      T.on = false;
      T.sx = 0;
      save();
      say('Thumb steering');
    };
    T.active = () => (T.on || T.mode > 0) && live();
    T.raw = () => {
      const d = T.th - (T.th0 == null ? T.th : T.th0),
        m = Math.max(0, Math.abs(d) - DZ),
        n = Math.min(1, m / (FULL - DZ));
      return Math.sign(d) * n * (0.6 + 0.4 * n);
    };
    /* combined steering value -1..1 for the kart (wheel + thumb stick) */
    T.steer = function (S, stk, dt) {
      if (!T.active()) {
        T.sx = 0;
        T.drift = false;
        return stk;
      }
      const G = S.G;
      if (G && (G.cd > 0 || G.intro > 0)) T.level();
      T.sx += (T.raw() - T.sx) * Math.min(1, (dt || 0.016) / 0.06);
      const s = T.sx + stk;
      return s > 1 ? 1 : s < -1 ? -1 : s;
    };
    /* hard turn = drift, straighten = let go (only while the wheel steers) */
    T.dr = () => {
      if (!T.active()) return false;
      const a = Math.abs(T.sx);
      T.drift = T.drift ? a > 0.35 : a > 0.85;
      return T.drift;
    };
    /* On the TV the phone's DRIFT state comes in through window.__kwDM / __kwDB (set per racer by tvkart.js). */
    T.held = false;
    T.dm = () => !!window.__kwDM || (T.mode > 0 && T.active());
    T.db = () => (window.__kwDM ? !!window.__kwDB : T.held);
    T.hit = function (S, px, py) {
      if (T.mode) return '';
      const r = T.pill,
        l = T.lv;
      if (r && px >= r[0] && px <= r[0] + r[2] && py >= r[1] && py <= r[1] + r[3]) return 'pill';
      if (l && T.active() && px >= l[0] && px <= l[0] + l[2] && py >= l[1] && py <= l[1] + l[3]) return 'level';
      return '';
    };
    const rr = (c, X, Y, W, H, R) => {
      c.beginPath();
      c.moveTo(X + R, Y);
      c.arcTo(X + W, Y, X + W, Y + H, R);
      c.arcTo(X + W, Y + H, X, Y + H, R);
      c.arcTo(X, Y + H, X, Y, R);
      c.arcTo(X, Y, X + W, Y, R);
      c.closePath();
    };
    T.draw = function (c, S) {
      try {
        T.tick();
      } catch (e) {
        report(e);
      }
      if (!T.show() || !S.G || S.G.fin) {
        T.pill = T.lv = null;
        return;
      }
      const cv = c.canvas,
        Z = cv.width / VW,
        VH = cv.height / Z;
      c.save();
      c.setTransform(Z, 0, 0, Z, 0, 0);
      const e = performance.now() - T.msgT;
      if (!T.mode) {
        const on = T.on,
          ok = T.active(),
          w = 138,
          h = 44,
          x = 164,
          y = VH - h - 22;
        T.pill = [x - 6, y - 8, w + 12, h + 16];
        const lab = !on ? 'Tilt: OFF' : ok ? 'Tilt: ON' : T.perm === 'pending' ? 'Allow…' : 'Tap for tilt';
        c.globalAlpha = 0.92;
        rr(c, x, y, w, h, h / 2);
        c.fillStyle = ok ? '#3DD68C' : 'rgba(28,27,58,.72)';
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = 'rgba(255,255,255,.85)';
        c.stroke();
        c.globalAlpha = 1;
        c.save();
        c.translate(x + 26, y + h / 2);
        c.rotate(ok ? T.sx * 0.5 : 0);
        rr(c, -8, -13, 16, 26, 4);
        c.fillStyle = '#fff';
        c.fill();
        c.fillStyle = ok ? '#3DD68C' : '#1C1B3A';
        c.fillRect(-5, -9, 10, 16);
        c.restore();
        txt(c, lab, x + w / 2 + 14, y + h / 2 + 1, 19, '#fff', 'center', '#1C1B3A');
        if (ok) {
          const lw = 82,
            lx = x + w + 10;
          T.lv = [lx - 4, y - 8, lw + 8, h + 16];
          rr(c, lx, y, lw, h, h / 2);
          c.fillStyle = 'rgba(28,27,58,.72)';
          c.fill();
          c.lineWidth = 3;
          c.strokeStyle = 'rgba(255,255,255,.85)';
          c.stroke();
          txt(c, '⟲ LEVEL', lx + lw / 2, y + h / 2 + 1, 17, '#fff', 'center', '#1C1B3A');
        } else T.lv = null;
        if (S.G.cd > 0 && !(S.G.intro > 0))
          txt(
            c,
            '🎮 Turn your phone sideways to use it like a wheel',
            VW / 2,
            VH - 110,
            19,
            '#fff',
            'center',
            '#1C1B3A',
          );
      } else {
        T.pill = T.lv = null;
      }
      if (T.msg && e < 1800) {
        c.globalAlpha = Math.min(1, (1800 - e) / 400);
        txt(c, T.msg, VW / 2, VH - 150, 26, '#fff', 'center', '#1C1B3A');
        c.globalAlpha = 1;
      }
      c.restore();
    };
    /* the sideways wheel layout */
    const EM = {
      mush: '🍄',
      mush2: '🍄',
      mush3: '🍄',
      banana: '🍌',
      shell: '🟢',
      red: '🔴',
      star: '⭐',
      bolt: '⚡',
      horn: '📯',
      bubble: '🫧',
    };
    const CSS = `#kwL,#kwR{position:absolute;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:10px 12px;box-sizing:border-box;font-family:Fredoka,system-ui,sans-serif;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none;z-index:4}
#kwL{left:0}#kwR{right:0}
.kwb{width:100%;max-width:200px;flex:1 1 0;max-height:130px;min-height:56px;border:0;border-radius:24px;color:#fff;font:800 20px Fredoka,system-ui;box-shadow:0 6px 0 rgba(0,0,0,.35);touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px}
.kwb.dn{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.35)}
.kwb.brk{background:linear-gradient(#FF6B6B,#C9241E)}
.kwb.it{background:linear-gradient(#8E86C8,#5B53A0)}.kwb.it.has{background:linear-gradient(#FFE16B,#FFB800);color:#2A2035}
.kwb.it b{font-size:30px;line-height:1}.kwb small{font:600 11px Fredoka,system-ui;opacity:.85}
.kws{border:2px solid rgba(255,255,255,.35)!important;border-radius:14px;padding:8px 10px;background:#3A3470!important;color:#fff!important;font:700 14px Fredoka,system-ui;width:100%;max-width:200px}
.kws.go{background:linear-gradient(#FF7AB8,#E8458F);font-size:16px;padding:12px 10px;animation:kwp 1s ease-in-out infinite}@keyframes kwp{50%{filter:brightness(1.18)}}
#kwW{width:100%;max-width:210px;aspect-ratio:1;flex:0 1 auto;min-height:0}#kwW svg{width:100%;height:100%;display:block;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45))}
#kwW .wg{transition:transform .05s linear}#kwW.on svg{filter:drop-shadow(0 0 12px rgba(255,212,71,.6)) drop-shadow(0 6px 10px rgba(0,0,0,.45))}
.kwt{font:600 12px Fredoka,system-ui;opacity:.75;text-align:center}
.kwb.it{flex:2 1 0;max-height:none}.kwb.it b{font-size:44px}.kwb.it span{font:800 26px Fredoka,system-ui;letter-spacing:.04em}
.kwb.brk{flex:0 0 auto;height:64px;max-height:64px;font-size:17px}
.kwb.drf{flex:2 1 0;max-height:none;background:linear-gradient(#5FE0A8,#1E9E6A)}.kwb.drf b{font:800 30px Fredoka,system-ui;letter-spacing:.04em}
.kwb.drf.dn{background:linear-gradient(#FFB13D,#FF6A2B);box-shadow:0 0 22px rgba(255,160,60,.8),0 2px 0 rgba(0,0,0,.35)}
#kwW{max-width:110px!important;cursor:pointer}
/* slimmer panels */#kwL,#kwR{padding:8px 7px;gap:8px}.kwb{border-radius:20px}.kwb.it b{font-size:36px}.kwb.it span{font-size:20px}.kwb.drf b{font-size:24px}.kwb.brk{height:52px;max-height:52px;font-size:15px}.kws.go{font-size:14px;padding:9px 6px;border-radius:16px}.kwb small{font-size:10px}#kwW{max-width:90px!important}.kwt:empty{display:none}`;
    const WHEEL = `<svg viewBox="-100 -100 200 200"><g class="wg"><circle r="86" fill="none" stroke="#2A2540" stroke-width="22"/><circle r="86" fill="none" stroke="#6A63A8" stroke-width="15"/><path d="M-78 -18 A80 80 0 0 1 78 -18" fill="none" stroke="#F2559A" stroke-width="7" stroke-linecap="round"/><rect x="-5" y="-96" width="10" height="18" rx="4" fill="#FF4D5E"/><path d="M-76 8 L-26 14 L-18 46 L18 46 L26 14 L76 8" fill="none" stroke="#3B355C" stroke-width="20" stroke-linejoin="round"/><circle r="28" fill="#3B355C"/><circle r="20" fill="#F2559A"/></g></svg>`;
    let geo = null,
      brkId = null;
    function racing() {
      try {
        return (
          typeof ARS !== 'undefined' &&
          ARS &&
          ARS.key === 'kart' &&
          ARS.S &&
          ARS.S.G &&
          !ARS.S.over &&
          !!document.getElementById('arccv')
        );
      } catch (_) {
        return false;
      }
    }
    function panels(stage, g) {
      let L = document.getElementById('kwL'),
        R = document.getElementById('kwR');
      if (!L || L.parentElement !== stage) {
        if (L) L.remove();
        if (R) R.remove();
        L = document.createElement('div');
        L.id = 'kwL';
        L.innerHTML = `<div id="kwW">${WHEEL}</div><div class="kwt"></div><button class="kwb it"><b></b><span>ITEM</span><small>swipe down: throw back</small></button>`;
        R = document.createElement('div');
        R.id = 'kwR';
        R.innerHTML = `<button class="kws go" hidden><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.6"/><path d="M2.8 11h6.6M14.6 11h6.6M12 14.6v6.6"/></svg>Start the wheel</button><button class="kwb brk">BRAKE</button><button class="kwb drf"><b>DRIFT</b><small>hold</small></button>`;
        stage.appendChild(L);
        stage.appendChild(R);
        const bb = R.querySelector('.brk');
        bb.addEventListener('pointerdown', e => {
          e.preventDefault();
          e.stopPropagation();
          brkId = e.pointerId;
          try {
            bb.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          bb.classList.add('dn');
          try {
            __kk.brk = 'kw';
          } catch (e) {
            report(e);
          }
          try {
            navigator.vibrate && navigator.vibrate(12);
          } catch (e) {
            report(e);
          }
        });
        const bu = e => {
          if (e.pointerId !== brkId) return;
          brkId = null;
          bb.classList.remove('dn');
          try {
            if (__kk.brk === 'kw') __kk.brk = null;
          } catch (e) {
            report(e);
          }
        };
        bb.addEventListener('pointerup', bu);
        bb.addEventListener('pointercancel', bu);
        const ib = L.querySelector('.it');
        let iy = 0;
        const db = R.querySelector('.drf');
        let did = null;
        db.addEventListener('pointerdown', e => {
          e.preventDefault();
          e.stopPropagation();
          did = e.pointerId;
          try {
            db.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          db.classList.add('dn');
          T.held = true;
          try {
            navigator.vibrate && navigator.vibrate(12);
          } catch (e) {
            report(e);
          }
        });
        const du = e => {
          if (e.pointerId !== did) return;
          did = null;
          db.classList.remove('dn');
          T.held = false;
        };
        db.addEventListener('pointerup', du);
        db.addEventListener('pointercancel', du);
        ib.addEventListener('pointerdown', e => {
          e.preventDefault();
          e.stopPropagation();
          iy = T.rot ? e.clientX * (T.rot > 0 ? -1 : 1) : e.clientY;
          ib.classList.add('dn');
        });
        ib.addEventListener('pointerup', e => {
          if (!ib.classList.contains('dn')) return;
          ib.classList.remove('dn');
          const y = T.rot ? e.clientX * (T.rot > 0 ? -1 : 1) : e.clientY,
            dy = y - iy;
          try {
            if (racing()) ARC.kart.use(ARS.S, dy > 40 ? -1 : undefined);
          } catch (e) {
            report(e);
          }
          try {
            navigator.vibrate && navigator.vibrate(10);
          } catch (e) {
            report(e);
          }
        });
        ib.addEventListener('pointercancel', () => ib.classList.remove('dn'));
        L.querySelector('#kwW').addEventListener('pointerdown', e => {
          e.preventDefault();
          e.stopPropagation();
          T.level();
          say('Straight ahead set');
          try {
            KA.sfx('tap');
          } catch (e) {
            report(e);
          }
        });
        R.querySelector('.go').addEventListener('click', () => {
          T.ask(ok => {
            if (ok) {
              T.level();
              say('Turn to steer');
            } else say('Motion is off. Thumb steering.');
          });
        });
      }
      return [L, R];
    }
    function setStyle(g) {
      let st = document.getElementById('kwsty');
      if (!g) {
        if (st) st.remove();
        const L = document.getElementById('kwL'),
          R = document.getElementById('kwR');
        if (L) L.remove();
        if (R) R.remove();
        return;
      }
      if (!st) {
        st = document.createElement('style');
        st.id = 'kwsty';
        document.head.appendChild(st);
      }
      const p = (g.W - g.cw) / 2;
      st.textContent =
        CSS +
        `html,body{overflow:hidden!important;overscroll-behavior:none}
.cpstage.arcstage{position:fixed!important;left:${g.L}px!important;top:${g.T}px!important;width:${g.W}px!important;height:${g.H}px!important;margin:0!important;z-index:80;background:radial-gradient(120% 90% at 50% 0%,#2B2660 0%,#171722 70%);transform:${g.rot ? `rotate(${g.rot}deg)` : 'none'};transform-origin:50% 50%}
.cpstage.arcstage #archost{position:absolute!important;left:${p}px!important;top:0!important;width:${g.cw}px!important;height:${g.H}px!important;margin:0!important;border-radius:0!important}
.cpstage.arcstage #archud{display:none!important}
.cpstage.arcstage .cpmenu{left:8px!important;top:8px!important;bottom:auto!important;right:auto!important}
#kwL,#kwR{width:${p}px}`;
    }
    /* called by arcMount: the canvas size to use while the wheel layout is up */
    T.fit = () => (geo ? { w: geo.cw, h: geo.H } : null);
    T.tick = function () {
      if (!touch()) return;
      const run = racing();
      let mode = 0,
        rot = 0;
      if (run) {
        const land = innerWidth > innerHeight,
          side = (T.hold === 'L' || T.hold === 'R') && live();
        if (land) mode = 1;
        else if (side) {
          mode = 2;
          rot = T.hold === 'L' ? 90 : -90;
        } else if (window.Kart3D && Kart3D.on && Kart3D.K && Kart3D.K.land) {
          mode = 2;
          rot = T.hold === 'R' ? -90 : 90;
        }
      }
      const vw = innerWidth,
        vh = innerHeight,
        sig = mode + '|' + rot + '|' + vw + '|' + vh;
      if (sig !== T.sig) {
        T.sig = sig;
        const was = T.mode;
        T.mode = mode;
        T.rot = rot;
        if (!mode) geo = null;
        else {
          const W = mode === 2 ? vh : vw,
            H = mode === 2 ? vw : vh,
            cw = Math.round(
              window.Kart3D && Kart3D.on && Kart3D.K && Kart3D.K.land
                ? W - 2 * Math.min(100, W * 0.105)
                : Math.max(Math.min(H * 1.02, W - 2 * 118), Math.min(W, H * 0.8)),
            );
          geo = { W, H, cw, rot, L: mode === 2 ? (vw - vh) / 2 : 0, T: mode === 2 ? (vh - vw) / 2 : 0 };
        }
        setStyle(geo);
        try {
          const c = document.getElementById('arccv');
          if (c) c.__rot = rot;
        } catch (e) {
          report(e);
        }
        if (mode && !was) {
          T.level();
          say('Wheel on: turn to steer');
        }
        try {
          window.__arcRemount && window.__arcRemount();
        } catch (e) {
          report(e);
        }
      }
      if (!mode) return;
      const stage = document.querySelector('.cpstage.arcstage');
      if (!stage) return;
      const [L, R] = panels(stage, geo);
      const w = L.querySelector('.wg'),
        ok = T.active();
      if (w) w.setAttribute('transform', `rotate(${(ok ? T.sx : 0) * 90})`);
      L.querySelector('#kwW').classList.toggle('on', ok && Math.abs(T.sx) > 0.08);
      const go = R.querySelector('.go'),
        need = !live() && !!askFn();
      if (go.hidden !== !need) go.hidden = !need;
      const d = ARS.S.G.me,
        it = d && d.roul > 0 ? '?' : (d && d.item) || '',
        ib = L.querySelector('.it');
      ib.classList.toggle('has', !!it && it !== '?');
      const em = it === '?' ? '🎲' : EM[it] || '';
      const b = ib.querySelector('b');
      if (b.textContent !== em) b.textContent = em;
      const tip = ok ? 'tap the wheel to straighten' : need ? '' : 'No motion: drag on the race to steer',
        tt = L.querySelector('.kwt');
      if (tt.textContent !== tip) tt.textContent = tip;
    };
    window.addEventListener('resize', () => {
      T.sig = '';
    });
    /* pointer position on the game canvas, in fractions, also when the layout is turned */
    window.__kwPt = (e, cv) => {
      const r = cv.getBoundingClientRect(),
        rot = cv.__rot || 0;
      if (rot > 0) return [(e.clientY - r.top) / r.height, (r.right - e.clientX) / r.width];
      if (rot < 0) return [(r.bottom - e.clientY) / r.height, (e.clientX - r.left) / r.width];
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    };
    /* real click on the game canvas (pointerdown can't ask on iOS) */
    document.addEventListener(
      'click',
      e => {
        try {
          if (!ARS || ARS.key !== 'kart' || !ARS.S || !ARS.S.G || e.target.id !== 'arccv') return;
          const S = ARS.S,
            cv = e.target,
            Z = cv.width / VW,
            VH = cv.height / Z,
            q = __kwPt(e, cv);
          const h = T.hit(S, q[0] * VW, q[1] * VH);
          if (h === 'pill') {
            if (T.on && (T.active() || T.perm === 'pending')) T.turnOff();
            else T.turnOn();
            try {
              KA.sfx('tap');
            } catch (e) {
              report(e);
            }
          } else if (h === 'level') {
            T.level();
            say('Straight ahead set');
            try {
              KA.sfx('tap');
            } catch (e) {
              report(e);
            }
          }
        } catch (e) {
          report(e);
        }
      },
      true,
    );
    /* ask for motion on the Play tap (a real click), so the wheel is ready when you turn the phone */
    document.addEventListener(
      'click',
      e => {
        try {
          const b = e.target && e.target.closest && e.target.closest('[data-act="kart-play"]');
          if (!b || !T.show() || !needAsk() || T.perm === 'pending') return;
          T.ask();
        } catch (e) {
          report(e);
        }
      },
      true,
    );
    window.__ktMode = () => T.mode;
    window.__ktFit = () => T.fit();
    window.__ktp = () => ({
      pill: T.pill,
      lv: T.lv,
      on: T.on,
      active: T.active(),
      perm: T.perm,
      mode: T.mode,
      rot: T.rot,
      hold: T.hold,
      th: +T.th.toFixed(1),
      th0: T.th0 == null ? null : +T.th0.toFixed(1),
      sx: +T.sx.toFixed(3),
      src: T.src,
    });
    return T;
  })();

  arcDefine('kart', {
    title: 'Kart Dash',
    blurb: 'Three laps against 7 karts. Boxes, coins, drift boosts.',
    c1: '#F77F00',
    c2: '#D62828',
    how: 'Tilt your phone to steer (tap Tilt at the bottom), or touch and slide your thumb left or right (a little stick shows where you are). Steer hard into a turn to hop and drift, hold it, then let go for a boost. Drive through ? boxes and tap to use the item. Swipe up to throw forward, down to throw back.',
    rules: [
      'Finish 3 laps as high up the field as you can',
      'Rocket start: press and hold when the countdown shows 2, then let go on GO (or keep holding).',
      'Steer: tilt the phone (tap Tilt at the bottom, LEVEL sets straight ahead), or touch anywhere and slide left or right. Drift with tilt: hold a finger on the screen while you tilt hard. The further you slide, the harder you turn. Turns push you to the outside, so steer into them.',
      'Drift: steer hard into a turn to hop. Keep holding into the turn: blue, then orange, then pink sparks. Let go for a mini-turbo. Steering tight into the turn charges faster.',
      "Items: Banana (drops behind, swipe up throws it ahead), Green Shell (goes straight and bounces off walls), Red Shell (chases the kart ahead), Mushroom and Triple Mushroom (boosts that ignore grass), Star (can't be hurt, knocks karts away), Lightning (spins and shrinks every rival). Tap to use; swipe up to throw forward, down to throw back.",
      'A banana or shell you are holding trails behind your kart and blocks a shell. Coins add top speed (up to 10); getting hit drops 3.',
    ],
    icon: arcIco(
      '#F77F00',
      '<path d="M2 34L15 8h8l13 26z" fill="#555"/><path d="M19 10v24" stroke="#fff" stroke-width="1" stroke-dasharray="2 2"/><rect x="13" y="22" width="12" height="9" rx="3" fill="#FF2D87"/><circle cx="19" cy="20" r="3" fill="#FFD60A"/>',
    ),
    init(S) {
      const r = S.rnd;
      S.T = 300;
      sprites();
      try {
        KartExtras.env({
          KX,
          SPR,
          KA,
          SEG,
          VW,
          myName: () => {
            try {
              return nameOf(me);
            } catch (_) {
              return 'YOU';
            }
          },
          myCol: () => PCOL[me] || '#FF2D87',
        });
        KartExtras.install();
        try {
          __ktrk.install(SPR);
        } catch (e) {
          console.warn('ktrk', e);
        }
        KartExtras.pre(S);
      } catch (e) {
        console.warn('k18', e);
      }
      try {
        KartTeams.env({
          store,
          me,
          pop,
          ars: () => ARS,
          myName: () => {
            try {
              return nameOf(me);
            } catch (_) {
              return '';
            }
          },
        });
      } catch (e) {
        console.warn('k19', e);
      }
      try {
        KartModes.env({ PZ, SEG, KA, pop, ars: () => ARS });
        KartModes.pre(S);
      } catch (e) {
        console.warn('k17', e);
      }
      try {
        KartTracks.env({ KX, SPR, ART, FOG, FC, KA, ars: () => ARS });
        KartTracks.pre(S);
      } catch (e) {
        console.warn('k16', e);
      }
      const segs = build(r),
        N = segs.length;
      const tc = segs.reduce((a, s) => a + s.curve, 0) || 1,
        hk = (2 * Math.PI) / tc;
      let hd = 0,
        mx = 0,
        my = 0;
      const map = [];
      for (const s of segs) {
        hd += s.curve * hk;
        mx += Math.sin(hd);
        my -= Math.cos(hd);
        map.push([mx, my]);
      }
      let x0 = 1e9,
        x1 = -1e9,
        y0 = 1e9,
        y1 = -1e9;
      for (const [a, b] of map) {
        x0 = Math.min(x0, a);
        x1 = Math.max(x1, a);
        y0 = Math.min(y0, b);
        y1 = Math.max(y1, b);
      }
      const G = (S.G = { segs, N, LEN: N * SEG, map, mb: [x0, x1, y0, y1], t: 0, pops: [], haz: [], shells: [] });
      G.me = {
        z: 0,
        x: 0,
        v: 0,
        steer: 0,
        hold: 0,
        drift: null,
        boost: 0,
        spin: 0,
        spinA: 0,
        inv: 0,
        item: null,
        roul: 0,
        coins: 0,
        got: new Set(),
        crashCD: 0,
        lean: 0,
        hop: 0,
        shake: 0,
        bg: 0,
        wraps: 0,
        tot: 0,
      };
      const TOPS = KX.tops(r);
      G.cpu = RIVALS.map(([col, hair], i) => ({
        nid: i,
        name: ['Pip', 'Zee', 'Bo', 'Kit', 'Rue', 'Mo', 'Vi'][i],
        col,
        hair,
        z:
          PZ +
          SEG *
            (window.Kart3D && Kart3D.K.pack
              ? window.Kart3D.K.pack2
                ? 0.6 + (6 - i) * 0.5
                : 1.2 + (6 - i) * 1.15
              : 3 + (6 - i) * 2),
        x: [-0.5, 0.5][i % 2] * (1 - 0.1 * (i % 3)),
        v: 0,
        top: window.Kart3D && Kart3D.K.pack ? 1 + (TOPS[i] - 1) * (Kart3D.K.pack4 ? 0.85 : 0.6) : TOPS[i],
        rk: TOPS[i] >= 1.12 && r() < 0.7,
        spin: 0,
        spinA: 0,
        wob: r() * 6,
        wraps: 0,
        lean: 0,
      }));
      G.place = 8;
      G.cd = 3;
      G.goT = 0;
      G.laps = 3;
      G.lap = -1;
      G.rt = 0;
      G.flash = 0;
      try {
        KartLive.env({ KM, spinOut, PZ, SEG, MAX, pop, KA, PCOL, store, me, other, nameOf, ars: () => ARS });
        KartLive.init(S, G);
      } catch (e) {
        console.warn('k15', e);
      }
      try {
        KartModes.init(S, G);
      } catch (e) {
        console.warn('k17', e);
      }
      try {
        KartExtras.init(S, G);
      } catch (e) {
        console.warn('k18', e);
      }
      try {
        KartTeams.init(S, G);
        KartTeams.tt(S, G);
      } catch (e) {
        console.warn('k19', e);
      }
      try {
        const h = document.getElementById('archud');
        if (h) h.style.visibility = 'hidden';
      } catch (e) {
        report(e);
      }
    },
    hud: S => `${Math.max(0, Math.ceil(S.T - S.t))}s`,
    down(S, p) {
      const G = S.G;
      if (!G) return;
      if (G.fin) {
        if (G.fin.t > 1.2) {
          if (window.KartModes && S.gp && KartModes.next(S)) return;
          G.fin.t = Math.max(G.fin.t, 5.9);
          S.over = true;
          KA.sfx('tap');
        }
        return;
      }
      const px = (p.x * VW) / 100,
        py = (p.y / S.H) * (S.VH || 960);
      if (
        (window.KartExtras && KartExtras.skip(S)) ||
        KT.hit(S, px, py) ||
        __kk.hit(S, px, py) ||
        (window.KartTracks && KartTracks.hit(S, px, py)) ||
        (window.KartModes && KartModes.hit(S, px, py)) ||
        (window.KartExtras && KartExtras.hit(S, px, py))
      )
        return;
      if (Math.hypot(px - 62, py - 128) < 58) {
        this.use(S);
        return;
      }
      S.dr = { x0: p.x, lx: p.x, y0: p.y, ly: p.y, tx: G.me.x, t0: performance.now(), mv: 0 };
    },
    move(S, p) {
      const D = S.dr;
      if (!D) return;
      D.mv = Math.max(D.mv, Math.abs(p.x - D.x0));
      D.tx = clamp(D.tx + (p.x - D.lx) / 20, -0.95, 0.95);
      D.lx = p.x;
      D.ly = p.y;
    },
    up(S) {
      const D = S.dr;
      S.dr = null;
      if (!D || !S.G) return;
      if (S.G.cd > 0) {
        if (S.G.cd < 0.3 && S.G.h0 != null && S.G.h0 <= 2.1 && S.G.h0 >= 1.05) S.G.rk = 1;
        return;
      }
      const dy = D.ly - D.y0,
        q = performance.now() - D.t0;
      if (Math.abs(dy) > S.H * 0.06 && D.mv < 9 && q < 450) this.use(S, dy < 0 ? 1 : -1);
      else if (D.mv < 3 && q < 300) this.use(S);
    },
    use(S, dir) {
      const G = S.G,
        d = G.me;
      if (window.__ktrk && __ktrk.stop(G, d)) return;
      if (!d.item || d.roul > 0) return;
      let it = d.item;
      if (it === 'mush3' || it === 'mush2') {
        d.item = it === 'mush3' ? 'mush2' : 'mush';
        it = 'mush';
      } else {
        d.item = null;
        if (d.q2) {
          d.q2 = 0;
          d.roul = 1.1;
        }
      }
      if (it === 'mush') {
        d.boost = Math.max(d.boost, 1.15);
        d.mush = 1.15;
        KA.sfx('boost', { tier: 2 });
        KV(15);
        G.itT = G.t;
      }
      if (it === 'star') {
        d.inv = 7.5;
        pop(G, 'STAR POWER!', '#FFD24A');
        KA.sfx('star');
        KX.react('cheer', 1.2);
      }
      if (it === 'banana') {
        KM.throwBanana(G, d, dir === 1 ? 1 : -1);
        KA.sfx('banana');
      }
      if (it === 'shell' || it === 'red') {
        KM.throwShell(G, d, it, dir === -1 ? -1 : 1);
        KA.sfx('shell');
      }
      if (!KartItems.E) KartItems.env({ PZ, SEG, pop, KA, KV, KX });
      if (G.kl) KartLive.used(S, G, d, it, dir);
      if (KartItems.use(S, G, d, it)) return;
      if (it === 'bolt') {
        for (const C of G.cpu) {
          C.spin = Math.max(C.spin, 0.6 + S.rnd() * 0.3);
          C.v *= 0.6;
          C.shr = 4.5;
        }
        d.shake = 0.4;
        G.flash = 0.45;
        pop(G, 'LIGHTNING!', '#FFE94A');
        KA.sfx('bolt');
        KV(50);
      }
    },
    step(S, dt) {
      const G = S.G;
      if (!G) return;
      if (G.kl) KartLive.step(S, G, dt);
      if (window.KartExtras) KartExtras.step(S, G, dt);
      if (G.tt) KartModes.step(S, G, dt);
      if (window.KartTeams) KartTeams.step(S, G, dt);
      if (typeof ARS !== 'undefined' && ARS && ARS.quitAsk) return;
      if (S.t >= S.T) {
        S.over = true;
        return;
      }
      G.t += dt;
      const d = G.me,
        L2 = G.LEN;
      if (G.intro > 0) {
        G.intro = Math.max(0, G.intro - dt);
        return;
      }
      if (G.cd > 0) {
        const c0 = G.cd;
        G.cd -= dt;
        if (S.dr) {
          if (G.h0 == null) G.h0 = c0;
        } else if (!G.rk) G.h0 = null;
        if (!G.b3 && c0 < 2.95) {
          G.b3 = 1;
          KA.sfx('beep');
        }
        if (Math.ceil(c0) !== Math.ceil(G.cd) && G.cd > 0) KA.sfx('beep');
        if (G.cd <= 0) {
          G.goT = 0.9;
          KA.sfx('go');
          KA.music(1);
          try {
            KA.mus.bpm = KartTracks.bpm();
          } catch (e) {
            report(e);
          }
          if (G.rk || (S.dr && G.h0 != null && G.h0 <= 2.1 && G.h0 >= 1.05)) {
            d.boost = 1.6;
            d.v = MAX * 0.5;
            pop(G, 'ROCKET START!', '#FFAE3D', 60);
            KA.sfx('boost', { tier: 3 });
            KV(30);
            KX.react('cheer', 1.2);
          } else if (S.dr && G.h0 != null && G.h0 > 2.1) {
            d.spin = 0.7;
            pop(G, 'TOO EARLY!', '#FF6B8A', 56);
            KA.sfx('spin');
            KX.react('shocked', 1);
          }
        }
        return;
      }
      G.goT = Math.max(0, G.goT - dt);
      if (G.hs > 0) {
        G.hs -= dt;
        return;
      }
      if (G.fin) {
        G.fin.t += dt;
        d.v = Math.max(0, d.v - MAX * 0.5 * dt);
        d.z += d.v * dt;
        if (d.z >= L2) d.z -= L2;
        d.steer *= 0.9;
        if (G.fin.t > 6) {
          if (!(window.KartModes && KartModes.next(S))) S.over = true;
        }
        return;
      }
      G.rt += dt;
      const seg = findSeg(G, d.z + PZ),
        pct = d.v / MAX,
        dx = dt * 2 * pct;
      const stk = KT.steer(S, KM.stick(S), dt),
        asst = 0,
        edge = 0;
      /* no hidden steering for the player */ d.stk = stk;
      {
        const want = clamp(stk + asst + edge, -1.25, 1.25);
        d.steer += (want - d.steer) * Math.min(1, dt * (window.KartExtras ? KartExtras.grip(G, d, seg) : 11));
      }
      let st = d.steer;
      if (d.spin > 0) {
        d.spin -= dt;
        d.spinA += dt * 14;
        st = 0;
        if (d.spin <= 0) d.spinA = 0;
      }
      const off = Math.abs(d.x) > 1.02;
      if (!d.drift) {
        if (
          (KT.dm() ? KT.db() : S.dr || KT.dr()) &&
          Math.abs(stk) > (KT.dm() ? 0.25 : 0.7) &&
          pct > 0.5 &&
          d.spin <= 0 &&
          !off
        ) {
          d.hold += dt;
          if (d.hold > 0.12) {
            d.drift = { dir: Math.sign(stk), t: 0 };
            d.hop = d.hop0 = 0.24;
            KA.sfx('hop');
            KV(8);
          }
        } else d.hold = 0;
      } else {
        const ot = d.drift.t,
          inw = stk * d.drift.dir;
        d.drift.t += dt * (inw > 0.45 ? 1.6 : 0.65) * __kk.w().dr;
        for (const th of [0.8, 1.5, 2.4])
          if (ot < th && d.drift.t >= th) {
            KA.sfx('tier', { tier: [0.8, 1.5, 2.4].indexOf(th) + 1 });
            KV(8);
          }
        st = d.drift.dir * (0.5 + 0.62 * clamp(inw, -1, 1)) + asst * 0.6;
        const end = !(KT.dm() ? KT.db() : S.dr || KT.dr()) || off || pct < 0.35 || d.spin > 0;
        if (end) {
          const t = d.drift.t,
            tier = t >= 2.4 ? 3 : t >= 1.5 ? 2 : t >= 0.8 ? 1 : 0;
          if (tier && !off && d.spin <= 0) {
            d.boost = Math.max(d.boost, [0, 0.6, 1.05, 1.55][tier]);
            if (tier >= 3) pop(G, 'ULTRA BOOST!', '#FF5FB8', 46);
            KA.sfx('boost', { tier });
            KV(15);
            if (tier >= 2) KX.react('cheer', 0.9);
          }
          d.drift = null;
          d.hold = 0;
        }
      }
      if (d.hop > 0) {
        d.hop = Math.max(0, d.hop - dt);
        if (d.hop <= 0 && d.hopBig) {
          d.hopBig = 0;
          d.sq = 0.32;
          KA.sfx('land');
          KV(18);
        }
      }
      d.x += st * dx * 1.05;
      d.x -= dx * pct * seg.curve * KM.CF;
      d.lean = lerp(d.lean, d.drift ? d.drift.dir * 1.25 + st * 0.2 : st, Math.min(1, dt * 8));
      let top =
        MAX *
        __kk.w().m *
        (window.KartExtras ? KartExtras.wm() : 1) *
        (1 + d.coins * 0.01 + (d.inv > 0 ? 0.14 : 0) + (G.place >= 5 ? 0.012 * (G.place - 4) : 0));
      if (off && d.inv <= 0 && !(d.mush > 0))
        top = MAX * (d.boost > 0 ? 0.8 : 0.62 * __kk.w().off * (window.KartExtras ? KartExtras.wo() : 1));
      if (window.KartExtras) top = KartExtras.top(G, d, seg, top, off, MAX);
      if (d.boost > 0) {
        d.boost -= dt;
        top = Math.max(top, MAX * 1.32);
        d.v = Math.min(top, d.v + MAX * 1.6 * dt);
      }
      if (d.inv > 0) d.inv -= dt;
      if (d.mush > 0) d.mush -= dt;
      if (__kk.brake(S)) d.v = Math.max(0, d.v - MAX * 1.1 * dt);
      else if (d.v < top)
        d.v = __kk.gas(S)
          ? Math.min(top, d.v + ACC * __kk.w().a * dt * (1 - pct * 0.35))
          : Math.max(0, d.v - MAX * 0.22 * dt);
      else d.v = Math.max(top, d.v - (off ? MAX * 1.2 : MAX * 0.5) * dt);
      const zOld = d.z;
      d.z += d.v * dt;
      if (d.z >= L2) {
        d.z -= L2;
        d.wraps++;
      }
      d.x = clamp(d.x, -1.3, 1.3);
      d.tot = d.wraps * L2 + d.z;
      S.score = Math.min(900, Math.round((d.tot / SEG) * 0.25));
      {
        const kz = (d.z + PZ) % L2,
          k0 = (zOld + PZ) % L2;
        if (k0 < LINE * SEG && kz >= LINE * SEG) {
          G.lap++;
          if (G.lap >= G.laps) {
            G.fin = { t: 0, place: G.place, time: G.rt };
            S.score = (9 - G.place) * 1000 + Math.max(0, Math.round((100 - G.rt) * 10));
            pop(G, 'FINISH!', '#FFD24A', 72);
            KA.sfx('whistle');
            KA.music(0);
            KV([20, 40, 60]);
            G.inc = null;
            d.drift = null;
          } else if (G.lap === G.laps - 1) {
            pop(G, 'FINAL LAP!', '#FF5FB8', 64);
            KA.sfx('final');
            KA.mus.bpm = (window.KartTracks ? KartTracks.bpm() : 138) + 18;
          } else if (G.lap > 0) {
            pop(G, 'LAP ' + (G.lap + 1), '#fff', 60);
            KA.sfx('lap');
          }
        }
      }
      const ps = findSeg(G, d.z + PZ);
      if (d.crashCD > 0) d.crashCD -= dt;
      for (const sp of ps.sp)
        if (sp.solid && d.crashCD <= 0 && Math.abs(sp.x - d.x) < sp.w * 0.3 + 0.1 && Math.abs(d.x) > 1) {
          d.crashCD = 0.7;
          d.shake = 0.45;
          if (d.inv > 0) {
            pop(G, 'SMASH!', '#FFB070', 48);
            KA.sfx('hit');
          } else {
            d.v = MAX * 0.16;
            d.drift = null;
            d.x += sp.x > d.x ? -0.15 : 0.15;
            KA.sfx('bonk');
            KV(40);
            G.hs = 0.07;
            KX.react('shocked', 1);
            pop(G, 'BONK!', '#FF6B8A', 52);
          }
        }
      if (ps.pad !== undefined && Math.abs(ps.pad - d.x) < 0.22 && d.spin <= 0 && G.t - (d.padT || 0) > 0.4) {
        d.padT = G.t;
        if (d.boost < 0.8) {
          d.boost = 0.8;
          KA.sfx('boost', { tier: 1 });
          KV(12);
        }
      }
      if (ps.ramp && d.spin <= 0 && G.t - (d.rampT || 0) > 1.2 && pct > 0.4) {
        d.rampT = G.t;
        d.hop = d.hop0 = 0.55;
        d.hopBig = 1;
        d.boost = Math.max(d.boost, 0.9);
        KA.sfx('jump');
        KV(15);
      }
      if (ps.boxes)
        for (const b of ps.boxes)
          if (G.t > b.gone && Math.abs(b.x - d.x) < 0.2) {
            b.gone = G.t + 2.2;
            KX.burst(
              G,
              VW / 2 + (b.x - d.x) * 120,
              (G.myY || 600) - 70,
              14,
              ['#FF5FB8', '#FFD24A', '#4FB8FF', '#3DD68C', '#fff'],
              420,
              0.6,
            );
            KA.sfx('box');
            KV(12);
            if (!d.item && d.roul <= 0) {
              d.roul = 1.1;
            } else if (d.item && !d.q2) {
              d.q2 = 1;
            }
          }
      if (ps.coins)
        for (const cn of ps.coins)
          if (!d.got.has(cn.id) && Math.abs(cn.x - d.x) < 0.2) {
            d.got.add(cn.id);
            if (d.coins < 10) d.coins++;
            G.cbT = G.t;
            KA.sfx('coin');
            KX.burst(G, VW / 2, (G.myY || 600) - 60, 6, ['#FFE36B', '#FFF7C2'], 260, 0.45, 300);
          }
      if (d.z < zOld) d.got.clear();
      if (d.roul > 0) {
        const r0 = d.roul;
        d.roul -= dt;
        if (d.roul > 0 && Math.floor(r0 * 13) !== Math.floor(d.roul * 13)) KA.sfx('roul');
        if (d.roul <= 0) {
          const IW = KartItems.odds(G.place);
          let q = S.rnd() * 100;
          d.item = 'mush';
          for (const [k, w] of IW) {
            q -= w;
            if (q <= 0) {
              d.item = k;
              break;
            }
          }
          KA.sfx('item');
          KV(12);
          G.itT = G.t;
        }
      }
      KartItems.tick(G, d, dt);
      d.shake = Math.max(0, d.shake - dt);
      d.bg += seg.curve * pct * dt * 16;
      let ahead = 0;
      G.slipN = 0;
      for (const C of G.cpu) {
        if (C.gh) continue;
        const cs = findSeg(G, C.z);
        if (C.spin > 0) {
          C.spin -= dt;
          C.spinA += dt * 14;
          C.v *= 0.96;
        } else C.spinA = 0;
        const gap = (d.tot + PZ - (C.wraps * L2 + C.z)) / L2,
          rub = KX.rub(gap, G);
        if (C.bt == null) {
          C.bt = 4 + S.rnd() * 8;
          C.bo = C.rk ? 1.3 : 0;
        }
        C.bt -= dt;
        if (C.bo > 0) C.bo -= dt;
        if (C.bt <= 0) {
          C.bt = 6 + S.rnd() * 7;
          C.bo = 1;
        }
        C.v +=
          (MAX *
            (C.shr > 0 ? 0.72 : 1) *
            (window.KartExtras ? KartExtras.cpuF(cs, C) : 1) *
            (C.top + rub + (C.bo > 0 ? 0.2 : 0)) *
            (0.96 + 0.04 * Math.sin(G.t * 0.7 + C.wob)) -
            C.v) *
          Math.min(1, dt * (C.v < MAX * 0.7 ? 1.1 : 0.8));
        if (window.Kart3D && Kart3D.K.pack2 && window.__kvq && __kvq() && G.me && G.t < (Kart3D.K.pack4 ? 4 : 9))
          C.v = Math.min(C.v, G.me.v * 1.04 + MAX * 0.03);
        C.z += C.v * dt;
        if (C.z >= L2) {
          C.z -= L2;
          C.wraps++;
        }
        let want = clamp(-cs.curve * 0.08, -0.6, 0.6) + Math.sin(G.t * 0.4 + C.wob) * 0.35;
        for (const h of G.haz) {
          let q2 = h.z - C.z;
          if (q2 < -L2 / 2) q2 += L2;
          if (q2 > 0 && q2 < SEG * 9 && Math.abs(h.x - C.x) < 0.38) {
            want = clamp(h.x + (C.x < h.x ? -0.55 : 0.55), -0.9, 0.9);
            break;
          }
        }
        C.x += (want - C.x) * dt * 1.6;
        C.lean = lerp(C.lean, clamp((want - C.x) * 3, -1, 1), dt * 4);
        const ct = C.wraps * L2 + C.z,
          q = ct - (d.tot + PZ);
        if (q > SEG && q < SEG * 7 && Math.abs(C.x - d.x) < 0.2) G.slipN = 1;
        if (C.it == null) C.it = 6 + S.rnd() * 10;
        if (!C.rem) C.it -= dt;
        if (C.it <= 0) {
          C.it = 9 + S.rnd() * 9;
          if (q > SEG * 4 && q < SEG * 40 && C.spin <= 0 && G.haz.length < 5)
            G.haz.push({ z: C.z - SEG, x: C.x, t0: G.t - 2 });
        }
        if (!C.gh && Math.abs(q) < SEG * 0.7 && Math.abs(C.x - d.x) < 0.3) {
          if (d.inv > 0 || C.shr > 0) {
            if (C.spin <= 0) {
              C.spin = 0.95;
              C.v *= 0.3;
              pop(G, d.inv > 0 ? 'POW!' : 'SQUISH!', '#FFD24A', 48);
              KA.sfx('hit');
            }
          } else {
            const push = d.x < C.x ? -1 : 1;
            d.x += push * 0.04 * __kk.w().p;
            C.x -= (push * 0.04) / __kk.w().p;
            if (q > 0) d.v = Math.min(d.v, C.v * 0.92);
            if (G.t - (G.bumpT || 0) > 0.5) {
              G.bumpT = G.t;
              KA.sfx('bump');
              KV(10);
              d.shake = Math.max(d.shake, 0.12);
            }
          }
        }
        for (let i = G.haz.length - 1; i >= 0; i--) {
          const h = G.haz[i];
          if (!(h.fly > 0) && Math.abs(C.z - h.z) < SEG * 0.6 && Math.abs(C.x - h.x) < 0.24) {
            C.spin = 0.95;
            C.v *= 0.35;
            G.haz.splice(i, 1);
          }
        }
        if (ct > d.tot + PZ) ahead++;
      }
      G.place = ahead + 1;
      if (window.__kvq && __kvq() && window.Kart3D && Kart3D.K.bump2) {
        const KB = Kart3D.K,
          cs2 = G.cpu.filter(C => !C.gh && !C.hide),
          TH = KB.bumpW || 0.3,
          ZQ = SEG * (KB.bumpZ || 0.8),
          cl2 = v => Math.max(-1.05, Math.min(1.05, v));
        for (let i = 0; i < cs2.length; i++) {
          const A = cs2[i],
            ta = A.wraps * L2 + A.z;
          for (let j = i + 1; j < cs2.length; j++) {
            const B = cs2[j],
              dz = ta - (B.wraps * L2 + B.z);
            if (Math.abs(dz) > ZQ) continue;
            const dx = A.x - B.x;
            if (Math.abs(dx) >= TH) continue;
            const o = TH - Math.abs(dx),
              sg = dx >= 0 ? 1 : -1,
              fa = A.rem ? 0 : B.rem ? 1 : 0.5;
            A.x = cl2(A.x + sg * o * fa);
            B.x = cl2(B.x - sg * o * (1 - fa));
            if (dz > 0) {
              if (!B.rem) B.v = Math.min(B.v, A.v * 0.985);
            } else if (!A.rem) A.v = Math.min(A.v, B.v * 0.985);
            A.bumpT = B.bumpT = G.t;
          }
        }
        for (const C of cs2) {
          const q = C.wraps * L2 + C.z - (d.tot + PZ);
          if (Math.abs(q) > ZQ) continue;
          const dx = d.x - C.x;
          if (Math.abs(dx) >= TH) continue;
          const o = TH - Math.abs(dx),
            sg = dx >= 0 ? 1 : -1,
            fm = C.rem ? 1 : 0.4;
          d.x += sg * o * fm;
          if (!C.rem) C.x = cl2(C.x - sg * o * (1 - fm));
          C.bumpT = d.bumpT = G.t;
        }
      }
      G.shT = (G.shT == null ? 16 : G.shT) - dt;
      if (G.shT <= 0 && !G.inc) {
        G.shT = 17 + S.rnd() * 10;
        if (G.place <= 2 && d.spin <= 0 && !G.fin) G.inc = { t: 1.9 };
      }
      if (G.inc) {
        const i0 = G.inc.t;
        G.inc.t -= dt;
        if (Math.floor(i0 * 5) !== Math.floor(G.inc.t * 5))
          try {
            gnFx('tick', { vol: 0.3, pitch: 1.6 });
          } catch (e) {
            report(e);
          }
        if (G.inc.t <= 0) {
          G.inc = null;
          if (d.inv > 0) {
            pop(G, 'NO EFFECT!', '#FFD24A', 46);
          } else if (d.item && d.roul <= 0 && KM.trail(d.item)) {
            d.item = null;
            if (d.q2) {
              d.q2 = 0;
              d.roul = 1.1;
            }
            pop(G, 'BLOCKED!', '#7CFF8A', 52);
            try {
              gnFx('clack');
            } catch (e) {
              report(e);
            }
          } else spinOut(G, d, 'RED SHELL!', 1);
        }
      }
      d.slip = G.slipN && d.boost <= 0 && d.spin <= 0 ? (d.slip || 0) + dt : 0;
      if (d.slip > 1.2) {
        d.slip = 0;
        d.boost = Math.max(d.boost, 0.75);
        KA.sfx('boost', { tier: 1 });
      }
      for (let i = G.haz.length - 1; i >= 0; i--) {
        const h = G.haz[i],
          q = d.z + PZ - h.z;
        if (Math.abs(q) < SEG * 0.6 && Math.abs(d.x - h.x) < 0.24 && !(h.fly > 0) && G.t - h.t0 > 0.5) {
          spinOut(G, d, 'BANANA!', 1);
          G.haz.splice(i, 1);
        }
      }
      KM.tick(S, G, d, dt);
    },
    draw(c, S, t) {
      treeProps();
      const G = S.G;
      if (!G) return;
      try {
        this.__d(c, S, t);
      } finally {
        if (G.intro > 0 && window.Kart3D && Kart3D.on) {
          try {
            KT.tick();
          } catch (e) {
            report(e);
          }
        }
        if (!(G.intro > 0)) {
          try {
            KT.draw(c, S);
          } catch (e) {
            report(e);
          }
          try {
            __kk.draw(c, S, VW, FONT);
          } catch (e) {
            report(e);
          }
          try {
            KartLive.draw(c, S, VW, FONT);
          } catch (e) {
            report(e);
          }
          try {
            KartTracks.draw(c, S, VW, FONT);
          } catch (e) {
            report(e);
          }
          try {
            KartModes.draw(c, S, VW, FONT);
          } catch (e) {
            report(e);
          }
          try {
            KartTeams.draw(c, S, VW, FONT);
          } catch (e) {
            report(e);
          }
        }
        try {
          KartExtras.draw(c, S, VW, FONT);
        } catch (e) {
          report(e);
        }
      }
    },
    __d(c, S, t) {
      const G = S.G;
      {
        const hd = document.getElementById('archud');
        if (hd && hd.style.visibility !== 'hidden') hd.style.visibility = 'hidden';
      }
      const cv = c.canvas,
        Z = cv.width / VW,
        VH = cv.height / Z,
        HY = Math.round(VH * 0.4);
      S.VH = VH;
      t = t / 1000;
      const dt = Math.min(0.05, Math.max(0, t - (G.lt || t)));
      G.lt = t;
      c.setTransform(Z, 0, 0, Z, 0, 0);
      const d = G.me,
        segs = G.segs,
        N = G.N;
      G.ldt = dt;
      KX.frame(S, G, d, dt);
      if (!ART.sky || ART.h !== HY || (window.KartPictures && ART.sky.k3d !== KartPictures.cur())) {
        const P_ = pano(HY);
        ART.sky = window.KartTracks && !P_.k3d ? KartTracks.sky(P_, HY) : P_;
        ART.h = HY;
      }
      const FZ = window.KartExtras ? KartExtras.fz(G) : 0,
        FH = window.KartExtras ? KartExtras.fh(G) : 0,
        CZ = (((d.z + FZ) % G.LEN) + G.LEN) % G.LEN,
        base = findSeg(G, CZ),
        bp = (CZ % SEG) / SEG,
        ps = findSeg(G, d.z + PZ),
        pp = ((d.z + PZ) % SEG) / SEG,
        py = lerp(ps.p1.w.y, ps.p2.w.y, pp);
      if (!(window.Kart3D && Kart3D.on && Kart3D.draw(c, S, __kvX(S, G, d, VW, VH, Z, t, dt, FZ, FH)))) {
        c.save();
        if (d.shake > 0) c.translate(Math.sin(t * 70) * d.shake * 10, Math.cos(t * 57) * d.shake * 6);
        {
          const ox = Math.floor((((d.bg * 1.6) % 1600) + 1600) % 1600),
            w1 = Math.min(VW, 1600 - ox);
          c.drawImage(ART.sky, ox, 0, w1, ART.sky.height, 0, 0, w1, ART.sky.height);
          if (w1 < VW) c.drawImage(ART.sky, 0, 0, VW - w1, ART.sky.height, w1, 0, VW - w1, ART.sky.height);
        }
        c.fillStyle = window.KartTracks && KartTracks.cur && KartTracks.cur.map ? fc('#4FB847', 0) : '#57C24E';
        c.fillRect(0, HY + 30, VW, VH);
        let x = 0,
          dx = -(base.curve * bp),
          maxy = VH,
          PEND = null;
        KX.Z = Z;
        for (let n = 0; n < DRAW; n++) {
          const sg = segs[(base.i + n) % N],
            loop = sg.i < base.i,
            cz = CZ - (loop ? G.LEN : 0);
          project(sg.p1, d.x * RW - x, py + __kk.camH() + FH, cz, VH, HY);
          project(sg.p2, d.x * RW - x - dx, py + __kk.camH() + FH, cz, VH, HY);
          x += dx;
          dx += sg.curve;
          sg.clip = maxy;
          sg.n = n;
          const a = sg.p1.s,
            b = sg.p2.s;
          if (sg.p1.cz <= camD || b.y >= a.y || b.y >= maxy) {
            sg.vis = 0;
            PEND = null;
            continue;
          }
          sg.vis = 1;
          let x1 = a.x,
            y1 = a.y,
            w1 = a.w;
          if (y1 > maxy) {
            const f = (y1 - maxy) / (y1 - b.y);
            x1 = lerp(a.x, b.x, f);
            w1 = lerp(a.w, b.w, f);
            y1 = maxy;
          }
          if (PEND) {
            x1 = PEND[0];
            y1 = PEND[1];
            w1 = PEND[2];
          }
          if (n > 16 && (y1 - b.y) * Z < 1.4 && !sg.line && !sg.ramp && sg.pad === undefined && n < DRAW - 1) {
            if (!PEND) PEND = [x1, y1, w1];
            continue;
          }
          PEND = null;
          const alt = Math.floor(sg.i / 3) % 2,
            ri = Math.floor(sg.i / 2) % 2,
            fog = (1 - Math.exp(-((n / DRAW) ** 2) * 3.2)) * 0.55;
          c.fillStyle = sg.tun
            ? fc(alt ? '#3E3552' : '#463C5C', fog)
            : sg.beach
              ? fc(alt ? '#F1D597' : '#F6DEA6', fog)
              : fc(alt ? '#4FB847' : '#6CD25C', fog);
          c.fillRect(0, b.y, VW, y1 - b.y);
          if (!sg.tun && !sg.beach)
            poly(c, x1, y1, w1 * 1.62, b.x, b.y, b.w * 1.62, fc(alt ? '#46A940' : '#5EC352', fog));
          if (sg.beach) KX.sea(c, sg, x1, y1, w1, b, fog);
          poly(
            c,
            x1,
            y1,
            w1 * 1.42,
            b.x,
            b.y,
            b.w * 1.42,
            sg.tun ? fc(alt ? '#6E6A80' : '#77738A', fog) : fc(alt ? '#E9D49A' : '#F0DDA8', fog),
          );
          poly(c, x1, y1, w1 * 1.2, b.x, b.y, b.w * 1.2, fc(ri ? '#E8394B' : '#FFFFFF', fog));
          poly(c, x1, y1, w1 * 1.03, b.x, b.y, b.w * 1.03, fc('#3A3D4E', fog));
          poly(
            c,
            x1,
            y1 + 1,
            w1,
            b.x,
            b.y,
            b.w,
            sg.tun ? fc(alt ? '#45485A' : '#4C4F62', fog) : fc(alt ? '#565C74' : '#626982', fog),
          );
          if (!sg.tun) poly(c, x1, y1 + 1, w1 * 0.62, b.x, b.y, b.w * 0.62, fc(alt ? '#5C6279' : '#686F88', fog));
          if (n < 46 && y1 - b.y > 0.6) {
            const q = sg.i;
            for (let k = 0; k < 9; k++) {
              const u = (((q * 37 + k * 53) % 97) / 97) * 1.84 - 0.92,
                v = ((q * 11 + k * 29) % 13) / 13,
                X = x1 + (b.x - x1) * v,
                W = w1 + (b.w - w1) * v,
                Y = y1 + (b.y - y1) * v,
                z = Math.max(0.6, W * 0.011);
              c.fillStyle = k % 3 ? 'rgba(40,44,60,.28)' : 'rgba(255,255,255,.16)';
              c.fillRect(X + W * u - z, Y - z * 0.35, z * 2, z * 0.7);
            }
            if (!sg.beach)
              for (let k = 0; k < 6; k++) {
                const sd = k % 2 ? 1 : -1,
                  u = sd * (1.5 + (((q * 41 + k * 17) % 23) / 23) * 2.6),
                  v = ((q * 7 + k * 31) % 11) / 11,
                  X = x1 + (b.x - x1) * v,
                  W = w1 + (b.w - w1) * v,
                  Y = y1 + (b.y - y1) * v,
                  z = Math.max(0.8, W * 0.016);
                c.strokeStyle = window.KartTracks ? KartTracks.tuft(alt) : alt ? 'rgba(40,120,40,.55)' : 'rgba(255,255,255,.22)';
                c.lineWidth = Math.max(0.6, z * 0.35);
                c.beginPath();
                c.moveTo(X + W * u - z, Y);
                c.lineTo(X + W * u - z * 0.3, Y - z * 1.4);
                c.moveTo(X + W * u, Y);
                c.lineTo(X + W * u + z * 0.2, Y - z * 1.8);
                c.moveTo(X + W * u + z, Y);
                c.lineTo(X + W * u + z * 0.6, Y - z * 1.3);
                c.stroke();
              }
          }
          if (sg.line) {
            const k = 8;
            for (let r2 = 0; r2 < 2; r2++)
              for (let i = 0; i < k; i++) {
                const u0 = -1 + (i * 2) / k,
                  u1 = u0 + 2 / k,
                  ya = lerp(y1, b.y, r2 / 2),
                  yb = lerp(y1, b.y, (r2 + 1) / 2),
                  xa = lerp(x1, b.x, r2 / 2),
                  wa = lerp(w1, b.w, r2 / 2),
                  xb = lerp(x1, b.x, (r2 + 1) / 2),
                  wb = lerp(w1, b.w, (r2 + 1) / 2);
                c.fillStyle = (i + r2) % 2 ? '#fff' : '#1C1B3A';
                c.beginPath();
                c.moveTo(xa + wa * u0, ya);
                c.lineTo(xb + wb * u0, yb);
                c.lineTo(xb + wb * u1, yb);
                c.lineTo(xa + wa * u1, ya);
                c.fill();
              }
          } else if (alt && n < 160) {
            for (const u of [-0.34, 0.34])
              poly(
                c,
                x1 + w1 * u,
                y1,
                w1 * 0.016,
                b.x + b.w * u,
                b.y,
                b.w * 0.016,
                'rgba(255,255,255,' + (0.85 * (1 - fog)).toFixed(2) + ')',
              );
          }
          for (const u of [-0.955, 0.955])
            poly(c, x1 + w1 * u, y1 + 1, w1 * 0.022, b.x + b.w * u, b.y, b.w * 0.022, fc('#F4F4F4', fog));
          if (sg.surf && window.KartExtras) KartExtras.drawSurf(c, sg, x1, y1, w1, b, fog, poly, fc);
          if (sg.ramp) {
            c.fillStyle = sg.i % 2 ? '#3FA7FF' : '#7FD3FF';
            c.beginPath();
            c.moveTo(x1 - w1 * 0.9, y1);
            c.lineTo(b.x - b.w * 0.9, b.y);
            c.lineTo(b.x + b.w * 0.9, b.y);
            c.lineTo(x1 + w1 * 0.9, y1);
            c.fill();
            c.fillStyle = 'rgba(255,255,255,.9)';
            for (const u of [-0.6, -0.2, 0.2, 0.6]) {
              const ym = (y1 + b.y) / 2,
                xm = (x1 + b.x) / 2 + ((w1 + b.w) / 2) * u,
                ww = ((w1 + b.w) / 2) * 0.11;
              c.beginPath();
              c.moveTo(xm - ww, ym + ww * 0.28);
              c.lineTo(xm, ym - ww * 0.45);
              c.lineTo(xm + ww, ym + ww * 0.28);
              c.lineTo(xm, ym + ww * 0.05);
              c.fill();
            }
          }
          if (sg.pad !== undefined) {
            const u0 = sg.pad - 0.17,
              u1 = sg.pad + 0.17;
            c.fillStyle = sg.i % 2 ? '#FF9A3D' : '#FFD24A';
            c.beginPath();
            c.moveTo(x1 + w1 * u0, y1);
            c.lineTo(b.x + b.w * u0, b.y);
            c.lineTo(b.x + b.w * u1, b.y);
            c.lineTo(x1 + w1 * u1, y1);
            c.fill();
            c.fillStyle = 'rgba(255,255,255,.85)';
            const ym = (y1 + b.y) / 2,
              xm = (x1 + b.x) / 2 + ((w1 + b.w) / 2) * sg.pad,
              ww = ((w1 + b.w) / 2) * 0.08;
            c.beginPath();
            c.moveTo(xm - ww, ym + ww * 0.3);
            c.lineTo(xm, ym - ww * 0.5);
            c.lineTo(xm + ww, ym + ww * 0.3);
            c.lineTo(xm, ym);
            c.fill();
          }
          if (n < 18) {
            let q = sg.i * 9301 + 49297;
            c.fillStyle = 'rgba(40,40,50,.18)';
            for (let k = 0; k < 4; k++) {
              q = (q * 233280 + 12345) % 1e6;
              const u = q / 5e5 - 1,
                v = (q % 997) / 997,
                yy = lerp(y1, b.y, v),
                xx = lerp(x1, b.x, v) + lerp(w1, b.w, v) * u * 0.95,
                r2 = lerp(w1, b.w, v) * 0.01;
              if (r2 > 0.4) c.fillRect(xx - r2 * 2.2, yy - r2 * 0.6, r2 * 4.4, r2 * 1.2);
            }
          }
          maxy = b.y;
        }
        const bucket = {},
          putB = (z, o) => {
            const sg = findSeg(G, z),
              n = (sg.i - base.i + N) % N;
            if (n >= DRAW) return;
            o.pp = (((z % SEG) + SEG) % SEG) / SEG;
            (bucket[n] = bucket[n] || []).push(o);
          };
        for (const C of G.cpu) putB(C.z, { k: 'cpu', C });
        if (G.intro > 0) putB(d.z + PZ, { k: 'me' });
        for (const h of G.haz)
          putB(h.z, { k: 'banana', x: h.x, fy: h.fly > 0 ? Math.sin(Math.PI * (1 - h.fly / h.fly0)) : 0 });
        for (const p of G.shells) putB(p.z, { k: p.k || 'shell', x: p.x });
        for (let n = DRAW - 1; n >= 1; n--) {
          const sg = segs[(base.i + n) % N];
          if (!sg.p1.s.sc || sg.p1.cz <= camD) continue;
          const sc = sg.p1.s.sc,
            clip = sg.clip;
          c.globalAlpha = n > DRAW * 0.7 ? Math.max(0, 1 - (n - DRAW * 0.7) / (DRAW * 0.3)) : 1;
          for (const sp of sg.sp) {
            const img = SPR[sp.k];
            const w = (sp.w * RW * sc * VW) / 2,
              h = (w * img.height) / img.width,
              X = sg.p1.s.x + (sc * sp.x * RW * VW) / 2 - w / 2,
              Y = sg.p1.s.y - h;
            if (n < 4 || h < 5 || (n > 70 && Math.abs(sp.x) > 3)) continue;
            const big = n < 7 && h > VH * 0.4;
            if (big) c.globalAlpha = 0.35;
            drawClip(c, img, X, Y, w, h, clip);
            if (big) c.globalAlpha = 1;
          }
          if (
            sg.line &&
            n > 2 &&
            (() => {
              const A = window.__kIt && __kIt.arch;
              if (!A || !A.complete || !A.naturalWidth) return false;
              const a = sg.p1.s,
                w = a.w * ((window.GNK3D && GNK3D.archK) || 2.7),
                h = (w * A.naturalHeight) / A.naturalWidth;
              if (a.y - h < clip) {
                c.save();
                c.beginPath();
                c.rect(0, 0, VW, clip);
                c.clip();
                c.drawImage(A, a.x - w / 2, a.y - h, w, h);
                c.restore();
              }
              return true;
            })()
          ) {
          } else if ((sg.arch && n > 7) || (sg.line && n > 2)) {
            const a = sg.p1.s,
              w = a.w * 1.2,
              hh = a.w * (sg.line ? 0.95 : 0.8),
              top = a.y - hh;
            if (top < clip) {
              c.save();
              c.beginPath();
              c.rect(0, 0, VW, clip);
              c.clip();
              const pw = Math.max(2, a.w * 0.035);
              c.fillStyle = sg.line ? '#1C1B3A' : '#E23B4A';
              c.fillRect(a.x - w - pw / 2, top, pw, hh);
              c.fillRect(a.x + w - pw / 2, top, pw, hh);
              if (sg.line) {
                c.fillRect(a.x - w, top, w * 2, hh * 0.2);
                const cw = (w * 2) / 16;
                for (let i = 0; i < 16; i++)
                  for (let j = 0; j < 2; j++)
                    if ((i + j) % 2) {
                      c.fillStyle = '#fff';
                      c.fillRect(a.x - w + i * cw, top + j * hh * 0.1, cw, hh * 0.1);
                    }
              } else {
                const L = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'];
                for (let i = 0; i <= 14; i++) {
                  const u = i / 14,
                    xx = lerp(a.x - w, a.x + w, u),
                    yy = top - Math.sin(u * Math.PI) * hh * 0.125;
                  c.fillStyle = L[i % 4];
                  c.beginPath();
                  c.arc(xx, yy, Math.max(1.5, a.w * 0.05), 0, 7);
                  c.fill();
                }
              }
              c.restore();
            }
          }
          if (sg.boxes)
            for (const bx of sg.boxes)
              if (G.t > bx.gone)
                box(
                  c,
                  sg.p1.s.x + (sc * bx.x * RW * VW) / 2,
                  sg.p1.s.y,
                  Math.min(44, ((sc * RW * VW) / 2) * 0.2),
                  t + bx.x,
                  clip,
                );
          if (sg.coins)
            for (const cn of sg.coins)
              if (!d.got.has(cn.id))
                coin(c, sg.p1.s.x + (sc * cn.x * RW * VW) / 2, sg.p1.s.y, ((sc * RW * VW) / 2) * 0.055, t, clip);
          if (bucket[n])
            for (const it of bucket[n]) {
              const a = sg.p1.s,
                b = sg.p2.s,
                sx0 = lerp(a.x, b.x, it.pp),
                sy0 = lerp(a.y, b.y, it.pp),
                k = (lerp(a.sc, b.sc, it.pp) * RW * VW) / 2;
              if (it.k === 'me') {
                kart(c, sx0 + d.x * k, sy0, k * 0.34, {
                  col: PCOL[me] || '#FF2D87',
                  hair: '#5A3A22',
                  me: 1,
                  lean: 0,
                  t,
                });
                continue;
              }
              if (it.k === 'cpu') {
                const C = it.C,
                  cd = n * SEG + it.pp * SEG - bp * SEG;
                if (cd < PZ * 0.9 || C.hide) continue;
                if (C.team != null && window.KartTeams) KartTeams.mark(c, sx0 + C.x * k, sy0, k, C);
                c.globalAlpha = C.gh ? 0.45 : 1;
                kart(c, sx0 + C.x * k, sy0, k * 0.34 * (C.shr > 0 ? 0.55 : 1), {
                  npc: C.nid,
                  col: C.col,
                  hair: C.hair,
                  lean: C.lean + (Math.abs(sg.curve) >= 3 ? Math.sign(sg.curve) * 0.9 : 0),
                  t,
                  spin: C.spinA,
                });
                c.globalAlpha = 1;
                if (n < 34 && Math.abs(sg.curve) >= 3 && !C.spinA)
                  sparks(c, sx0 + C.x * k, sy0, k * 0.34, { drift: { t: C.wob > 3 ? 1.7 : 1 } }, t);
                if (n < 24 && k * 0.34 > 24 && G.cd <= 0) {
                  const fs = Math.max(17, Math.min(21, k * 0.05));
                  txt(c, C.name, sx0 + C.x * k, sy0 - k * 0.34 * 1.3, fs, '#fff', 'center', C.col);
                }
                c.globalAlpha = 1;
              } else if (n >= 2) {
                const ir = Math.max(7, k * (it.k === 'banana' ? 0.09 : 0.12));
                if (it.k !== 'banana') {
                  c.globalAlpha = 0.35;
                  c.fillStyle = it.k === 'red' ? '#FF6B6B' : '#7CFF8A';
                  for (let j = 1; j < 4; j++) {
                    c.beginPath();
                    c.arc(sx0 + it.x * k, sy0 - ir * 0.6 + j * ir * 0.35, ir * (1 - j * 0.2), 0, 7);
                    c.fill();
                  }
                  c.globalAlpha = 1;
                }
                icon(c, it.k, sx0 + it.x * k, sy0 - ir * 0.6 - (it.fy || 0) * k * 0.4, ir);
              }
            }
          c.globalAlpha = 1;
          if (sg.tun) KX.ring(c, G, sg, VW, VH, n);
        }
        const myY = Math.min(HY + ((VH / 2) * __kk.camH() * camD) / PZ + 6, VH * 0.83),
          mw = ((((0.36 * RW * VW) / 2) * camD) / PZ) * __kk.camK();
        if (d.boost > 0 || d.inv > 0 || d.v > MAX * 0.97) {
          const fa = d.boost > 0 || d.inv > 0 ? 1 : 0.45;
          c.strokeStyle = d.inv > 0 ? '#FFE38A' : '#fff';
          c.lineWidth = 3;
          for (let i = 0; i < (fa < 1 ? 8 : 14); i++) {
            const a = (i % 2 ? 0.15 : Math.PI - 0.15) + ((i * 0.61) % 1) * (i % 2 ? 0.9 : -0.9),
              r0 = 180 + ((i * 97 + t * 1400) % 160),
              r1 = r0 + 60;
            c.globalAlpha = 0.45 * fa;
            c.beginPath();
            c.moveTo(VW / 2 + Math.cos(a) * r0, HY + 60 + Math.sin(a) * r0 * 0.8);
            c.lineTo(VW / 2 + Math.cos(a) * r1, HY + 60 + Math.sin(a) * r1 * 0.8);
            c.stroke();
          }
          c.globalAlpha = 1;
        }
        {
          const pct = d.v / MAX,
            off = Math.abs(d.x) > 1.02;
          G.puffs = G.puffs || [];
          if (pct > 0.1 && Math.random() < dt * (off ? 40 : 14))
            for (const sx of [-1, 1])
              G.puffs.push({
                x: VW / 2 + d.lean * 8 + sx * mw * 0.22,
                y: myY - mw * 0.12,
                vx: sx * (20 + Math.random() * 30),
                vy: 40 + Math.random() * 30,
                t: 0,
                dust: off,
              });
          for (let i = G.puffs.length - 1; i >= 0; i--) {
            const q = G.puffs[i];
            q.t += dt;
            q.x += q.vx * dt;
            q.y += q.vy * dt;
            if (q.t > 0.6) {
              G.puffs.splice(i, 1);
              continue;
            }
            c.globalAlpha = (1 - q.t / 0.6) * (q.dust ? 0.55 : 0.35);
            c.fillStyle = q.dust ? '#B98A55' : '#E8ECF4';
            c.beginPath();
            c.arc(q.x, q.y, 8 + q.t * 40, 0, 7);
            c.fill();
          }
          c.globalAlpha = 1;
        }
        G.myY = myY;
        if (!(G.intro > 0))
          kart(c, VW / 2 + d.lean * 8, myY + Math.sin(t * 38) * 1.4 * (d.v / MAX), mw, {
            col: PCOL[me] || '#FF2D87',
            hair: '#5A3A22',
            me: 1,
            lean: d.lean,
            t,
            spin: d.spinA,
            hop: KX.hopH(d),
            sq: d.sq,
            inv: d.inv > 0,
            v: d.v / MAX,
          });
        try {
          KartItems.draw(c, G, d, VW / 2 + d.lean * 8, myY, mw, t);
        } catch (e) {
          report(e);
        }
        if (d.item && d.roul <= 0 && KM.trail(d.item) && !G.fin) {
          const ty = myY + mw * 0.1 + Math.sin(t * 9) * 2;
          c.fillStyle = 'rgba(0,0,0,.25)';
          c.beginPath();
          c.ellipse(VW / 2 + d.lean * 14, ty + mw * 0.06, mw * 0.1, mw * 0.03, 0, 0, 7);
          c.fill();
          icon(c, d.item, VW / 2 + d.lean * 14, ty, mw * 0.12);
        }
        if (d.drift) sparks(c, VW / 2 + d.lean * 8, myY, mw, d, t);
        if (d.boost > 0) flames(c, VW / 2 + d.lean * 8, myY, mw, t);
        KX.drawParts(c, G);
        c.restore();
      } else {
        try {
          __kvPost(c, S, G, d, VW, VH, t, dt);
        } catch (e) {
          console.warn('kv3 post', e);
        }
      }
      KX.touch(c, S, VW, VH);
      const __hk = window.Kart3D && Kart3D.on && Kart3D.hudK ? Kart3D.hudK(VW, VH, S) : 1,
        __hW = VW / __hk,
        __hH = VH / __hk;
      c.save();
      c.scale(__hk, __hk);
      if (!(G.intro > 0)) {
        const bs = 88,
          bx = 18,
          by = 84,
          __ie = !d.item && !(d.roul > 0) && !!(window.__ktMode && __ktMode());
        if (__ie) {
          /* empty: the ITEM button shows it */
        } else if (window.__kvq && __kvq()) {
          const cx = bx + bs / 2,
            cy = by + bs / 2,
            ig = c.createRadialGradient(cx, cy - bs * 0.2, 4, cx, cy, bs / 2);
          ig.addColorStop(0, 'rgba(255,255,255,.97)');
          ig.addColorStop(0.62, 'rgba(214,224,244,.94)');
          ig.addColorStop(1, 'rgba(150,162,196,.96)');
          c.fillStyle = ig;
          c.beginPath();
          c.arc(cx, cy, bs / 2, 0, 7);
          c.fill();
          c.lineWidth = 11;
          c.strokeStyle = '#1C1B3A';
          c.beginPath();
          c.arc(cx, cy, bs / 2 + 5, 0, 7);
          c.stroke();
          c.lineWidth = 6;
          c.strokeStyle = d.item ? '#FFD24A' : '#fff';
          c.beginPath();
          c.arc(cx, cy, bs / 2 + 1, 0, 7);
          c.stroke();
        } else {
          const ig = c.createLinearGradient(0, by, 0, by + bs);
          ig.addColorStop(0, 'rgba(80,140,255,.75)');
          ig.addColorStop(1, 'rgba(28,27,84,.8)');
          c.fillStyle = ig;
          rr(c, bx, by, bs, bs, 22);
          c.fill();
          c.lineWidth = 7;
          c.strokeStyle = '#1C1B3A';
          rr(c, bx, by, bs, bs, 22);
          c.stroke();
          c.lineWidth = 4;
          c.strokeStyle = d.item ? '#FFD24A' : '#fff';
          rr(c, bx, by, bs, bs, 22);
          c.stroke();
          c.fillStyle = 'rgba(255,255,255,.25)';
          rr(c, bx + 8, by + 6, bs - 16, bs * 0.32, 14);
          c.fill();
        }
        const ik = d.roul > 0 ? __kk.roul(G, d) : d.item;
        if (ik) {
          const ia = G.t - (G.itT || -9),
            is = ia < 0.35 && !d.roul ? 1 + 0.35 * Math.sin((ia / 0.35) * Math.PI) : 1;
          c.save();
          c.translate(bx + bs / 2, by + bs / 2 + 3);
          c.scale(is, is);
          icon(c, /^mush/.test(ik) ? 'mush' : ik, 0, 0, 34);
          if (/^mush[23]$/.test(ik) && !d.roul) txt(c, '×' + ik[4], 24, 26, 24, '#fff', 'center', '#1C1B3A');
          c.restore();
        }
        if (d.item && !d.roul) {
          c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 6);
          c.lineWidth = 5;
          c.strokeStyle = '#FFE36B';
          rr(c, bx - 4, by - 4, bs + 8, bs + 8, 26);
          c.stroke();
          c.globalAlpha = 1;
        }
        if (d.q2) {
          c.fillStyle = '#FFD24A';
          c.strokeStyle = '#1C1B3A';
          c.lineWidth = 3;
          c.beginPath();
          c.arc(bx + bs + 6, by + 12, 15, 0, 7);
          c.fill();
          c.stroke();
          txt(c, '+1', bx + bs + 6, by + 13, 16, '#1C1B3A');
        }
        if (!(window.__kvq && __kvq())) {
          c.fillStyle = 'rgba(28,27,84,.55)';
          rr(c, __hW / 2 - 56, 22, 112, 48, 24);
          c.fill();
          txt(
            c,
            `LAP ${Math.min(G.laps, Math.max(1, G.lap + 1))}/${G.laps}`,
            __hW / 2,
            47,
            25,
            G.lap >= G.laps - 1 ? '#FF9AD0' : '#fff',
          );
        }
        {
          const R = 58,
            cx = __hW - 80,
            cy = 92,
            [x0, x1, y0, y1] = G.mb,
            sk = (R * 1.7) / Math.max(x1 - x0, y1 - y0),
            mx = (x0 + x1) / 2,
            my = (y0 + y1) / 2,
            P = ([a, b]) => [cx + (a - mx) * sk, cy + (b - my) * sk];
          c.lineJoin = 'round';
          c.beginPath();
          for (let i = 0; i < N; i += 6) {
            const [a, b] = P(G.map[i]);
            i ? c.lineTo(a, b) : c.moveTo(a, b);
          }
          c.closePath();
          c.lineWidth = 11;
          c.strokeStyle = 'rgba(28,27,84,.55)';
          c.stroke();
          c.lineWidth = 6;
          c.strokeStyle = 'rgba(255,255,255,.92)';
          c.stroke();
          for (const C of G.cpu) {
            if (C.hide) continue;
            const [a, b] = P(G.map[Math.floor(C.z / SEG) % N]);
            c.fillStyle = C.col;
            c.beginPath();
            c.arc(a, b, 5, 0, 7);
            c.fill();
          }
          const [a, b] = P(G.map[Math.floor((d.z + PZ) / SEG) % N]);
          c.fillStyle = '#fff';
          c.beginPath();
          c.arc(a, b, 10, 0, 7);
          c.fill();
          c.fillStyle = PCOL[me] || '#FF2D87';
          c.beginPath();
          c.arc(a, b, 7, 0, 7);
          c.fill();
        }
        KX.list(c, G, d, t, Z, PZ);
        c.fillStyle = 'rgba(28,27,84,.55)';
        rr(c, 20, __hH - 66, window.__kvq && __kvq() ? 262 : 130, 46, 14);
        c.fill();
        if (window.__kvq && __kvq())
          txt(
            c,
            `LAP ${Math.min(G.laps, Math.max(1, G.lap + 1))}/${G.laps}`,
            152,
            __hH - 43,
            26,
            G.lap >= G.laps - 1 ? '#FF9AD0' : '#fff',
            'left',
          );
        coin(c, 46, __hH - 26, 11, t, 1e9);
        {
          const ca = G.t - (G.cbT || -9),
            cs = ca < 0.3 ? 1 + 0.3 * Math.sin((ca / 0.3) * Math.PI) : 1;
          c.save();
          c.translate(62, __hH - 43);
          c.scale(cs, cs);
          txt(c, `× ${d.coins}`, 0, 0, 28, d.coins >= 10 ? '#FFD24A' : '#fff', 'left');
          c.restore();
        }
        if (G.lastPl !== G.place) {
          KX.placeChg(G, G.lastPl, G.place);
          G.lastPl = G.place;
          G.plT = G.t;
        }
        const bz = G.t - (G.plT || -9) < 0.5 ? 1 + Math.sin(((G.t - G.plT) / 0.5) * Math.PI) * 0.35 : 1;
        const PI2 = placeImg(G.place);
        c.save();
        c.translate(__hW - 10 - PI2.w * 0.36, __hH - 58);
        c.scale(bz * 0.72, bz * 0.72);
        c.drawImage(PI2.cv, -PI2.w / 2, -PI2.h + 70, PI2.w, PI2.h);
        c.restore();
      }
      for (let i = G.pops.length - 1; i >= 0; i--) {
        const p = G.pops[i];
        p.t += dt;
        if (p.t > 1.3) {
          G.pops.splice(i, 1);
          continue;
        }
        const k = p.t < 0.32 ? KX.ease.el(p.t / 0.32) : 1;
        c.globalAlpha = Math.max(0, Math.min(1, (1.3 - p.t) / 0.14, p.t / 0.05));
        c.save();
        c.translate(__hW / 2, __hH * 0.3 - Math.max(0, p.t - 0.5) * 30);
        c.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k);
        c.rotate(-0.05);
        txt(c, p.s, 0, 0, p.size, p.col, 'center', '#1C1B3A');
        c.restore();
        c.globalAlpha = 1;
      }
      if (!(G.intro > 0) && (G.cd > 0 || G.goT > 0)) {
        const n = Math.ceil(G.cd),
          go = G.cd <= 0,
          fr = go ? 0 : 1 - (G.cd - (n - 1));
        c.save();
        c.translate(__hW / 2, HY - 10);
        const sc0 = go ? 1.15 : 1.5 - fr * 0.45;
        c.scale(sc0, sc0);
        c.globalAlpha = go ? Math.max(0, Math.min(1, G.goT / 0.5)) : 1;
        txt(c, go ? 'GO!' : String(n), 0, 0, 130, go ? '#3DD68C' : n === 1 ? '#FFD24A' : '#fff', 'center', '#1C1B3A');
        c.restore();
        c.globalAlpha = 1;
        if (!go && n === 3) txt(c, 'Get ready', __hW / 2, HY + 78, 24, '#fff', 'center', '#1C1B3A');
      }
      if (G.cs && G.cs.length) {
        for (const q of G.cs) {
          q.t += dt;
          coin(
            c,
            __hW / 2 + Math.cos(q.a) * q.t * 300,
            __hH - 170 + Math.sin(q.a) * q.t * 300 + q.t * q.t * 520,
            12,
            t,
            1e9,
          );
        }
        G.cs = G.cs.filter(q => q.t < 0.9);
      }
      if (G.inc && !G.fin) {
        const bl = Math.floor(t * 8) % 2;
        c.save();
        c.translate(74, __hH - 150);
        c.fillStyle = bl ? '#FF3B30' : '#FFD24A';
        c.strokeStyle = '#1C1B3A';
        c.lineWidth = 4;
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(0, -34);
        c.lineTo(36, 26);
        c.lineTo(-36, 26);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
        icon(c, 'red', 74, __hH - 140, 17);
        txt(c, 'SHELL!', 74, __hH - 104, 17, '#fff', 'center', '#1C1B3A');
      }
      if (G.flash > 0) {
        c.fillStyle = 'rgba(255,255,225,' + Math.min(0.85, G.flash * 2.2) + ')';
        c.fillRect(0, 0, __hW, __hH);
        G.flash -= dt;
      }
      if (G.fin) {
        KX.fin(c, S, G, __hW, __hH, t, dt, Z);
      }
      if (false) {
        const go = S.t > 0.8;
        c.globalAlpha = Math.min(1, (1.4 - S.t) * 3);
        txt(c, go ? 'GO!' : 'READY', __hW / 2, HY - 20, go ? 96 : 64, go ? '#3DD68C' : '#fff', 'center', '#1C1B3A');
        c.globalAlpha = 1;
      }

      c.restore();
      const k0 = cv.width / 100;
      c.setTransform(k0, 0, 0, k0, 0, 0);
    },
  });
})();
