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
  const J = window.SportScenery;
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
    const T2 = key && window.tintedSprite && tintedSprite(key, '#00E0A0');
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
window.paintKartInto = kartPaint;
function kart(c, x, y, w, o) {
  const k = w / 100,
    col = o.col;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  if (window.KartPictures && o.me && window.wornGlove) o.veh = wornGlove(me, 'kart') || '';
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
        window.tintedSprite &&
        tintedSprite(
          L < -0.35 ? 'kart1' : L > 0.35 ? 'kart2' : 'kart0',
          o.inv ? `hsl(${(o.t * 400) % 360},90%,62%)` : col,
        );
    if (T) {
      const w = 132,
        h = (w * T.height) / T.width;
      c.drawImage(
        o.me && window.wornGlove && wornGlove(me, 'kart')
          ? kartPaint(T, wornGlove(me, 'kart').slice(1), L < -0.35 ? 'kart1' : L > 0.35 ? 'kart2' : 'kart0')
          : T,
        -w / 2,
        -h + 6,
        w,
        h,
      );
      const O = SportScenery[L < -0.35 ? 'kart1' : L > 0.35 ? 'kart2' : 'kart0'];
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
  const QB = window.SportScenery && SportScenery.props4;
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
  const CO = window.SportScenery && SportScenery.props5;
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
window.kartItemSources = {
  arch: 'gi/dca5edfe577b83.webp?v=1',
  trophy: 'gi/34e553145dc6cb.webp?v=1',
  shell: 'gi/12d8dd6830d57c.webp?v=1',
  red: 'gi/0b5b6538ea12aa.webp?v=1',
  star: 'gi/041d8b051a4f43.webp?v=1',
};
window.kartItems = {};
for (const k in kartItemSources) {
  const i = new Image();
  i.src = kartItemSources[k];
  kartItems[k] = i;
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
    const K2 = window.kartItems && kartItems[k];
    if (K2 && K2.complete && K2.naturalWidth) {
      const w = r * 1.9,
        h = (w * K2.naturalHeight) / K2.naturalWidth;
      c.drawImage(K2, x - w / 2, y - h / 2, w, h);
      return;
    }
  }
  const IM = window.SportScenery && (k === 'mush' ? SportScenery.props6 : k === 'banana' ? SportScenery.props7 : null);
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
