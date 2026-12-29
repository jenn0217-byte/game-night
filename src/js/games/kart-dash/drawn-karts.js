/* KART11 */
const VW = 540,
  SEG = 200,
  RW = 2000,
  CAMERA_HEIGHT = 1000,
  CAMERA_DEPTH = 1 / Math.tan((50 * Math.PI) / 180),
  PZ = CAMERA_HEIGHT * CAMERA_DEPTH * 1.25,
  MAX = SEG * 60,
  ACCELERATION = MAX / 4.2,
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
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
}
function txt(ctx, t, x, y, sz, col, al, st) {
  ctx.font = `900 ${sz}px ${FONT}`;
  ctx.textAlign = al || 'center';
  ctx.textBaseline = 'middle';
  if (st) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = sz * 0.18;
    ctx.strokeStyle = st;
    ctx.strokeText(t, x, y);
  }
  ctx.fillStyle = col || '#fff';
  ctx.fillText(t, x, y);
}
function mk(w, h, f) {
  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  f(ctx, w, h);
  return canvas;
}
/* sprite art */
function tree(seed) {
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return mk(200, 300, ctx => {
    ctx.fillStyle = 'rgba(30,80,30,.25)';
    ctx.beginPath();
    ctx.ellipse(100, 292, 64, 9, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#7A4A26';
    ctx.fillRect(90, 190, 20, 104);
    ctx.fillStyle = '#5E3519';
    ctx.fillRect(100, 190, 10, 104);
    const B = [
      [100, 120, 74],
      [60, 160, 48],
      [140, 160, 48],
      [100, 70, 54],
    ];
    for (const [x, y, R] of B) {
      const gradient = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R);
      gradient.addColorStop(0, '#7FD45A');
      gradient.addColorStop(0.6, '#3FA43A');
      gradient.addColorStop(1, '#26782A');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, R, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(60 + random() * 80, 60 + random() * 110, 6 + random() * 8, 0, 7);
      ctx.fill();
    }
  });
}
function palm() {
  return mk(200, 320, ctx => {
    ctx.fillStyle = 'rgba(30,80,30,.22)';
    ctx.beginPath();
    ctx.ellipse(100, 314, 50, 7, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#A06A35';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(100, 312);
    ctx.quadraticCurveTo(80, 200, 110, 80);
    ctx.stroke();
    ctx.strokeStyle = '#7A4A22';
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const y = 300 - i * 22;
      ctx.beginPath();
      ctx.moveTo(92 + i * 0.6, y);
      ctx.lineTo(108 + i * 0.6, y - 4);
      ctx.stroke();
    }
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.55;
      ctx.fillStyle = k % 2 ? '#2E9A3E' : '#3DB24C';
      ctx.beginPath();
      ctx.moveTo(110, 80);
      ctx.quadraticCurveTo(
        110 + Math.cos(a) * 60,
        80 + Math.sin(a) * 40 - 20,
        110 + Math.cos(a) * 92,
        80 + Math.sin(a) * 60 + 30,
      );
      ctx.quadraticCurveTo(110 + Math.cos(a) * 50, 80 + Math.sin(a) * 30, 110, 86);
      ctx.fill();
    }
    ctx.fillStyle = '#6B3E1A';
    for (const [x, y] of [
      [104, 90],
      [116, 92],
      [110, 98],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, 7);
      ctx.fill();
    }
  });
}
function pipe() {
  return mk(120, 170, ctx => {
    ctx.fillStyle = 'rgba(30,80,30,.25)';
    ctx.beginPath();
    ctx.ellipse(60, 166, 50, 6, 0, 0, 7);
    ctx.fill();
    const gradient = ctx.createLinearGradient(14, 0, 106, 0);
    gradient.addColorStop(0, '#1F8A3A');
    gradient.addColorStop(0.3, '#5FD86A');
    gradient.addColorStop(0.6, '#2EAE48');
    gradient.addColorStop(1, '#146A2B');
    ctx.fillStyle = gradient;
    ctx.fillRect(20, 50, 80, 118);
    ctx.fillStyle = gradient;
    rr(ctx, 8, 18, 104, 40, 6);
    ctx.fill();
    ctx.strokeStyle = '#0D4A1C';
    ctx.lineWidth = 4;
    rr(ctx, 8, 18, 104, 40, 6);
    ctx.stroke();
    ctx.strokeRect(20, 58, 80, 110);
    ctx.fillStyle = '#0A3315';
    ctx.beginPath();
    ctx.ellipse(60, 20, 46, 7, 0, 0, 7);
    ctx.fill();
  });
}
function cone() {
  return mk(60, 80, ctx => {
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.beginPath();
    ctx.ellipse(30, 76, 24, 4, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#FF7A1A';
    ctx.beginPath();
    ctx.moveTo(30, 6);
    ctx.lineTo(48, 70);
    ctx.lineTo(12, 70);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(22, 40);
    ctx.lineTo(38, 40);
    ctx.lineTo(42, 54);
    ctx.lineTo(18, 54);
    ctx.fill();
    ctx.fillStyle = '#E05E10';
    rr(ctx, 4, 68, 52, 8, 3);
    ctx.fill();
  });
}
function stand() {
  return mk(420, 220, ctx => {
    ctx.fillStyle = '#3A4A6A';
    ctx.fillRect(10, 60, 400, 150);
    for (let row = 0; row < 6; row++)
      for (let i = 0; i < 48; i++) {
        const col = ['#FF4F7B', '#FFD24A', '#4FA3FF', '#3DD68C', '#fff', '#FF9A3D'][(i * 7 + row * 3) % 6];
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(18 + i * 8.3 + (row % 2) * 4, 74 + row * 22, 3.6, 0, 7);
        ctx.fill();
      }
    ctx.fillStyle = '#E23B4A';
    ctx.fillRect(0, 40, 420, 24);
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 ? '#fff' : '#E23B4A';
      ctx.beginPath();
      ctx.moveTo(i * 30, 40);
      ctx.lineTo(i * 30 + 30, 40);
      ctx.lineTo(i * 30 + 15, 58);
      ctx.fill();
    }
    ctx.fillStyle = '#2A3550';
    ctx.fillRect(0, 196, 420, 24);
  });
}
function billboard(a, b) {
  return mk(420, 260, ctx => {
    ctx.fillStyle = '#4A3322';
    ctx.fillRect(70, 150, 16, 110);
    ctx.fillRect(334, 150, 16, 110);
    ctx.fillStyle = '#1B2A55';
    rr(ctx, 10, 10, 400, 160, 22);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#FFD24A';
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 60px ${FONT}`;
    {
      const textWidth = ctx.measureText(a).width;
      if (textWidth > 360) ctx.font = `900 ${Math.floor((60 * 360) / textWidth)}px ${FONT}`;
    }
    ctx.fillText(a, 210, 66);
    ctx.font = `800 40px ${FONT}`;
    {
      const textWidth = ctx.measureText(b).width;
      if (textWidth > 360) ctx.font = `800 ${Math.floor((40 * 360) / textWidth)}px ${FONT}`;
    }
    ctx.fillStyle = '#FFD24A';
    ctx.fillText(b, 210, 128);
  });
}
function chev(dir) {
  return mk(200, 150, ctx => {
    ctx.fillStyle = '#4A3322';
    ctx.fillRect(40, 100, 10, 50);
    ctx.fillRect(150, 100, 10, 50);
    ctx.fillStyle = '#fff';
    rr(ctx, 4, 6, 192, 100, 14);
    ctx.fill();
    ctx.fillStyle = '#FFB703';
    rr(ctx, 10, 12, 180, 88, 10);
    ctx.fill();
    ctx.fillStyle = '#1C1B3A';
    for (let i = 0; i < 3; i++) {
      const x = 40 + i * 55;
      ctx.beginPath();
      if (dir > 0) {
        ctx.moveTo(x, 24);
        ctx.lineTo(x + 30, 56);
        ctx.lineTo(x, 88);
        ctx.lineTo(x + 16, 88);
        ctx.lineTo(x + 46, 56);
        ctx.lineTo(x + 16, 24);
      } else {
        ctx.moveTo(x + 46, 24);
        ctx.lineTo(x + 16, 56);
        ctx.lineTo(x + 46, 88);
        ctx.lineTo(x + 30, 88);
        ctx.lineTo(x, 56);
        ctx.lineTo(x + 30, 24);
      }
      ctx.fill();
    }
  });
}
function fence(k) {
  return mk(240, 70, ctx => {
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.fillRect(0, 62, 240, 8);
    ctx.fillStyle = '#8A93A8';
    ctx.fillRect(0, 8, 240, 6);
    for (let i = 0; i < 6; i++) {
      const x = i * 40;
      ctx.fillStyle = (i + k) % 2 ? '#2E6BFF' : '#FFFFFF';
      ctx.fillRect(x, 14, 40, 48);
      ctx.strokeStyle = '#1C1B3A';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1.5, 15.5, 37, 45);
    }
    ctx.fillStyle = '#FFD24A';
    ctx.fillRect(0, 34, 240, 6);
  });
}
function flowers() {
  return mk(200, 60, ctx => {
    ctx.fillStyle = '#2F8F3A';
    ctx.beginPath();
    ctx.ellipse(100, 48, 96, 14, 0, 0, 7);
    ctx.fill();
    for (let i = 0; i < 22; i++) {
      const x = 12 + i * 8.4,
        y = 38 + (i % 3) * 4;
      ctx.fillStyle = ['#FF4F7B', '#FFD24A', '#fff', '#B07CFF'][i % 4];
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#FFD24A';
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, 7);
      ctx.fill();
    }
  });
}
const SPR = {};
let isKartSpriteReady = 0;
function treeProps() {
  const sportScenery = window.SportScenery;
  if (
    SPR.trees ||
    !sportScenery ||
    !sportScenery.props0.ok ||
    !sportScenery.props1.ok ||
    !sportScenery.props2.ok ||
    !sportScenery.props3.ok
  )
    return;
  SPR.trees = 1;
  SPR.tree1 = SPR.tree2 = SPR.tree3 = sportScenery.props0.img;
  SPR.palm = sportScenery.props1.img;
  SPR.cone = sportScenery.props2.img;
  SPR.pipe = sportScenery.props3.img;
}
function sprites() {
  if (isKartSpriteReady) return treeProps();
  isKartSpriteReady = 1;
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
const kartPaints = new WeakMap();
function kartPaint(T, dz, key) {
  let paints = kartPaints.get(T);
  if (!paints) {
    paints = {};
    kartPaints.set(T, paints);
  }
  if (paints[dz]) return paints[dz];
  const out = document.createElement('canvas');
  out.width = T.width;
  out.height = T.height;
  const ctx = out.getContext('2d');
  if (!ctx) return T;
  ctx.drawImage(T, 0, 0);
  /* paint only the body: the pixels that change colour when the kart is tinted (not tyres, driver or seat) */
  let M = T;
  attempt(() => {
    const T2 = key && window.tintedSprite && tintedSprite(key, '#00E0A0');
    if (T2 && T2 !== T) {
      const imageData = ctx.getImageData(0, 0, T.width, T.height),
        canvas = document.createElement('canvas');
      canvas.width = T.width;
      canvas.height = T.height;
      const qc = canvas.getContext('2d');
      qc.drawImage(T2, 0, 0, T.width, T.height);
      const b = qc.getImageData(0, 0, T.width, T.height),
        d = b.data,
        e = imageData.data;
      for (let i = 0; i < d.length; i += 4) {
        const df = Math.abs(d[i] - e[i]) + Math.abs(d[i + 1] - e[i + 1]) + Math.abs(d[i + 2] - e[i + 2]);
        d[i + 3] = df > 60 && e[i + 3] > 0 ? 255 : 0;
      }
      qc.putImageData(b, 0, 0);
      M = canvas;
    }
  });
  const canvas = document.createElement('canvas');
  canvas.width = T.width;
  canvas.height = T.height;
  const context = canvas.getContext('2d');
  const width = canvas.width,
    height = canvas.height;
  if (dz === 'flame') {
    for (let i = 0; i < 7; i++) {
      const x0 = width * (0.08 + i * 0.13),
        f = ['#FFD60A', '#FF9F1C', '#FF4D2E'];
      f.forEach((q, j) => {
        context.fillStyle = q;
        context.beginPath();
        context.moveTo(x0 - width * 0.07 + j * width * 0.02, height);
        context.quadraticCurveTo(
          x0 - width * 0.05,
          height * (0.62 - j * 0.0),
          x0 + width * 0.01,
          height * (0.42 + j * 0.08),
        );
        context.quadraticCurveTo(x0 + width * 0.01, height * 0.7, x0 + width * 0.07 - j * width * 0.02, height);
        context.fill();
      });
    }
  } else if (dz === 'stripe') {
    context.fillStyle = 'rgba(255,255,255,.92)';
    context.fillRect(width * 0.41, 0, width * 0.06, height);
    context.fillRect(width * 0.53, 0, width * 0.06, height);
  } else if (dz === 'check') {
    const s = width / 14;
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < Math.ceil(height / s); j++)
        if ((i + j) % 2) {
          context.fillStyle = 'rgba(20,20,28,.55)';
          context.fillRect(i * s, j * s, s, s);
        } else {
          context.fillStyle = 'rgba(255,255,255,.4)';
          context.fillRect(i * s, j * s, s, s);
        }
  } else if (dz === 'star') {
    context.fillStyle = '#FFE27A';
    let k = 3;
    const rnd = () => {
      k = (k * 16807) % 2147483647;
      return k / 2147483647;
    };
    for (let n = 0; n < 16; n++) {
      const x = rnd() * width,
        y = rnd() * height,
        q = width * (0.02 + rnd() * 0.025);
      context.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          rr = i % 2 ? q * 0.45 : q;
        context.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
      }
      context.closePath();
      context.fill();
    }
  } else if (dz === 'candy') {
    context.save();
    context.translate(width / 2, height / 2);
    context.rotate(-0.6);
    context.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = -12; i < 12; i++) context.fillRect(i * width * 0.09, -height * 2, width * 0.045, height * 4);
    context.restore();
  } else if (dz === 'gold') {
    const gradient = context.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, 'rgba(255,243,176,.9)');
    gradient.addColorStop(0.5, 'rgba(255,201,60,.85)');
    gradient.addColorStop(1, 'rgba(176,122,0,.85)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  }
  context.globalCompositeOperation = 'destination-in';
  context.drawImage(M, 0, 0);
  ctx.drawImage(canvas, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.22;
  ctx.drawImage(T, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  paints[dz] = out;
  return out;
}
window.paintKartInto = kartPaint;
function kart(ctx, x, y, w, options) {
  const k = w / 100,
    col = options.col;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  if (window.KartPictures && options.me && window.wornGlove) options.veh = wornGlove(me, 'kart') || '';
  if (!(window.KartPictures && KartPictures.shadow(ctx, options))) {
    ctx.fillStyle = 'rgba(20,30,40,.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 64, 12, 0, 0, 7);
    ctx.fill();
  }
  ctx.translate(0, -(options.hop || 0) * 34);
  if (options.sq) ctx.scale(1 + options.sq * 0.2, 1 - options.sq * 0.26);
  if (options.spin) {
    const cs = Math.cos(options.spin);
    ctx.scale(Math.abs(cs) < 0.15 ? 0.15 * Math.sign(cs || 1) : cs, 1);
    ctx.rotate(Math.sin(options.spin) * 0.25);
  }
  ctx.rotate((options.lean || 0) * 0.08);
  if (options.inv) {
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(options.t * 30);
    ctx.fillStyle = `hsl(${(options.t * 600) % 360},100%,65%)`;
    ctx.beginPath();
    ctx.ellipse(0, -78, 96, 104, 0, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 7;
    for (let j = 0; j < 3; j++) {
      ctx.strokeStyle = `hsl(${(options.t * 600 + j * 120) % 360},100%,60%)`;
      ctx.beginPath();
      ctx.ellipse(0, -78, 100 + j * 9, 108 + j * 9, 0, j * 2.1 + options.t * 6, j * 2.1 + options.t * 6 + 2.4);
      ctx.stroke();
    }
    ctx.restore();
    const gradient = ctx.createRadialGradient(0, -60, 10, 0, -60, 120);
    gradient.addColorStop(0, `hsla(${(options.t * 400) % 360},100%,70%,.75)`);
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-130, -190, 260, 220);
  }
  if (window.KartPictures && KartPictures.draw(ctx, options, col)) {
    if (!KX.rider3(ctx, options)) {
      if (options.me) KX.driver(ctx, options.lean || 0, options);
      else if (options.npc != null) KX.npcDriver(ctx, options.lean || 0, options.npc);
    }
    ctx.restore();
    return;
  }
  {
    const lean = options.lean || 0,
      T =
        window.tintedSprite &&
        tintedSprite(
          lean < -0.35 ? 'kart1' : lean > 0.35 ? 'kart2' : 'kart0',
          options.inv ? `hsl(${(options.t * 400) % 360},90%,62%)` : col,
        );
    if (T) {
      const w = 132,
        h = (w * T.height) / T.width;
      ctx.drawImage(
        options.me && window.wornGlove && wornGlove(me, 'kart')
          ? kartPaint(T, wornGlove(me, 'kart').slice(1), lean < -0.35 ? 'kart1' : lean > 0.35 ? 'kart2' : 'kart0')
          : T,
        -w / 2,
        -h + 6,
        w,
        h,
      );
      const O = SportScenery[lean < -0.35 ? 'kart1' : lean > 0.35 ? 'kart2' : 'kart0'];
      if (O && O.ok) {
        ctx.globalCompositeOperation = 'multiply';
        ctx.drawImage(O.img, -w / 2, -h + 6, w, h);
        ctx.globalCompositeOperation = 'source-over';
      }
      if (options.me) KX.driver(ctx, lean, options);
      else if (options.npc != null) KX.npcDriver(ctx, lean, options.npc);
      ctx.restore();
      return;
    }
  }
  const tyre = tx => {
    ctx.fillStyle = '#1A1A20';
    rr(ctx, tx - 15, -30, 30, 32, 7);
    ctx.fill();
    ctx.fillStyle = '#34343C';
    for (let i = 0; i < 4; i++) ctx.fillRect(tx - 15, -26 + i * 8, 30, 3);
    ctx.fillStyle = '#55555F';
    rr(ctx, tx - 9, -22, 18, 16, 4);
    ctx.fill();
  };
  tyre(-46);
  tyre(46);
  const lx = (options.lean || 0) * 6,
    gradient = ctx.createLinearGradient(-44, 0, 44, 0);
  gradient.addColorStop(0, shade(col, 0.25));
  gradient.addColorStop(0.55, col);
  gradient.addColorStop(1, shade(col, -0.35));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(-38, -14);
  ctx.lineTo(-42, -44);
  ctx.quadraticCurveTo(0, -56, 42, -44);
  ctx.lineTo(38, -14);
  ctx.quadraticCurveTo(0, -6, -38, -14);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath();
  ctx.moveTo(-36, -42);
  ctx.quadraticCurveTo(0, -52, 36, -42);
  ctx.lineTo(34, -38);
  ctx.quadraticCurveTo(0, -46, -34, -38);
  ctx.fill();
  ctx.fillStyle = '#2A2A33';
  rr(ctx, -30, -24, 60, 10, 4);
  ctx.fill();
  ctx.fillStyle = '#FFD24A';
  ctx.beginPath();
  ctx.arc(-22, -19, 3.4, 0, 7);
  ctx.arc(22, -19, 3.4, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#9AA2B0';
  for (const sx of [-14, 14]) {
    rr(ctx, sx - 5, -14, 10, 8, 3);
    ctx.fill();
  }
  ctx.fillStyle = '#2A2A33';
  for (const sx of [-14, 14]) {
    ctx.beginPath();
    ctx.arc(sx, -9, 3, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = shade(col, -0.2);
  ctx.beginPath();
  ctx.moveTo(-26 + lx, -46);
  ctx.quadraticCurveTo(-30, -74, -14 + lx, -82);
  ctx.lineTo(14 + lx, -82);
  ctx.quadraticCurveTo(30, -74, 26 + lx, -46);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-24 + lx, -60);
  ctx.quadraticCurveTo(lx, -56, 24 + lx, -60);
  ctx.stroke();
  ctx.strokeStyle = shade(col, -0.3);
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22 + lx, -72);
  ctx.quadraticCurveTo(-34, -64, -24, -56);
  ctx.moveTo(22 + lx, -72);
  ctx.quadraticCurveTo(34, -64, 24, -56);
  ctx.stroke();
  const hx = lx * 1.3;
  if (options.hair) {
    ctx.fillStyle = options.hair;
    ctx.beginPath();
    ctx.ellipse(hx, -84, 16, 7, 0, 0, 7);
    ctx.fill();
    if (options.pony) {
      ctx.beginPath();
      ctx.moveTo(hx + 6, -88);
      ctx.quadraticCurveTo(hx + 24 + Math.sin(options.t * 9) * 4, -80, hx + 16, -62);
      ctx.quadraticCurveTo(hx + 10, -74, hx - 2, -84);
      ctx.fill();
    }
  }
  const hg = ctx.createRadialGradient(hx - 8, -110, 4, hx, -100, 24);
  hg.addColorStop(0, '#fff');
  hg.addColorStop(0.3, col);
  hg.addColorStop(1, shade(col, -0.35));
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(hx, -100, 21, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#fff';
  rr(ctx, hx - 21, -98, 42, 6, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath();
  ctx.ellipse(hx - 8, -112, 6, 4, -0.5, 0, 7);
  ctx.fill();
  ctx.restore();
}
function sparks(ctx, x, y, w, d, t) {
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
        ctx.strokeStyle = col[i % 2];
        ctx.lineWidth = 3.5 * k;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a) * l, by + Math.sin(a) * l * 0.7);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = 'rgba(200,200,210,.6)';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(bx + (Math.random() - 0.5) * 14 * k, by - Math.random() * 10 * k, (4 + Math.random() * 5) * k, 0, 7);
        ctx.fill();
      }
    }
  }
}
function flames(ctx, x, myY, myWidth, t) {
  const k = myWidth / 100;
  for (const sx of [-14, 14]) {
    const fx = x + sx * k,
      fy = myY - 9 * k,
      l = (34 + Math.sin(t * 50 + sx) * 10) * k;
    for (const [col, s2] of [
      ['rgba(255,95,60,.85)', 1],
      ['rgba(255,190,61,.95)', 0.7],
      ['rgba(255,255,255,.95)', 0.38],
    ]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(fx - 9 * k * s2, fy);
      ctx.quadraticCurveTo(fx, fy + l * s2 * 1.2, fx + 9 * k * s2, fy);
      ctx.fill();
    }
  }
}
function box(ctx, x, y, r, ph, clip) {
  if (r < 2) return;
  const bob = Math.sin(ph * 3) * r * 0.15,
    cy = y - r * 1.4 - bob;
  if (cy - r > clip) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VW, clip);
  ctx.clip();
  const boxPicture = window.SportScenery && SportScenery.props4;
  if (boxPicture && boxPicture.ok) {
    ctx.fillStyle = 'rgba(20,40,20,.25)';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.8, r * 0.2, 0, 0, 7);
    ctx.fill();
    ctx.translate(x, cy);
    ctx.rotate(Math.sin(ph * 2) * 0.2);
    ctx.drawImage(boxPicture.img, -r * 1.05, -r * 1.05, r * 2.1, (r * 2.1 * boxPicture.h) / boxPicture.w);
    ctx.restore();
    return;
  }
  ctx.fillStyle = 'rgba(20,40,20,.25)';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.8, r * 0.2, 0, 0, 7);
  ctx.fill();
  ctx.translate(x, cy);
  ctx.rotate(Math.sin(ph * 2) * 0.25);
  const gradient = ctx.createLinearGradient(-r, -r, r, r);
  gradient.addColorStop(0, `hsla(${(ph * 90) % 360},90%,70%,.9)`);
  gradient.addColorStop(1, `hsla(${(ph * 90 + 140) % 360},90%,62%,.9)`);
  ctx.fillStyle = gradient;
  rr(ctx, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, r * 0.3);
  ctx.fill();
  ctx.lineWidth = r * 0.12;
  ctx.strokeStyle = 'rgba(255,255,255,.9)';
  ctx.stroke();
  txt(ctx, '?', 0, r * 0.05, r * 1.1, '#fff', 'center', '#1C1B3A');
  ctx.restore();
}
function coin(ctx, x, y, r, t, clip) {
  if (r < 1.5 || y - r * 2 > clip) return;
  const w = Math.abs(Math.cos(t * 4 + x * 0.05)) * r + r * 0.15;
  const CO = window.SportScenery && SportScenery.props5;
  if (CO && CO.ok) {
    ctx.drawImage(CO.img, x - w, y - r * 2.7, w * 2, r * 2.2);
    return;
  }
  ctx.fillStyle = '#E89A00';
  ctx.beginPath();
  ctx.ellipse(x, y - r * 1.6, w, r, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#FFD24A';
  ctx.beginPath();
  ctx.ellipse(x, y - r * 1.6, w * 0.72, r * 0.78, 0, 0, 7);
  ctx.fill();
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
  const image = new Image();
  image.src = kartItemSources[k];
  kartItems[k] = image;
}
function icon(ctx, k, x, y, r) {
  if (window.KartItems && KartItems.icon(ctx, k, x, y, r)) return;
  if (k === 'bolt') {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#FFE94A';
    ctx.strokeStyle = '#B26A00';
    ctx.lineWidth = r * 0.1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.15, -r * 0.95);
    ctx.lineTo(-r * 0.55, r * 0.1);
    ctx.lineTo(-r * 0.05, r * 0.1);
    ctx.lineTo(-r * 0.25, r * 0.95);
    ctx.lineTo(r * 0.6, -r * 0.2);
    ctx.lineTo(r * 0.08, -r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }
  {
    const kartItem = window.kartItems && kartItems[k];
    if (kartItem && kartItem.complete && kartItem.naturalWidth) {
      const w = r * 1.9,
        h = (w * kartItem.naturalHeight) / kartItem.naturalWidth;
      ctx.drawImage(kartItem, x - w / 2, y - h / 2, w, h);
      return;
    }
  }
  const itemPicture =
    window.SportScenery && (k === 'mush' ? SportScenery.props6 : k === 'banana' ? SportScenery.props7 : null);
  if (itemPicture && itemPicture.ok) {
    const w = r * 1.7,
      h = (w * itemPicture.h) / itemPicture.w;
    ctx.drawImage(itemPicture.img, x - w / 2, y - h / 2, w, h);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  if (k === 'mush') {
    ctx.fillStyle = '#F5E6C8';
    rr(ctx, -r * 0.38, -r * 0.05, r * 0.76, r * 0.7, r * 0.2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.fillRect(-r * 0.16, r * 0.12, r * 0.08, r * 0.2);
    ctx.fillRect(r * 0.08, r * 0.12, r * 0.08, r * 0.2);
    ctx.fillStyle = '#E23B4A';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, -r * 0.42, r * 0.18, 0, 7);
    ctx.arc(-r * 0.46, -r * 0.12, r * 0.14, 0, 7);
    ctx.arc(r * 0.46, -r * 0.12, r * 0.14, 0, 7);
    ctx.fill();
  } else if (k === 'star') {
    ctx.fillStyle = '#FFD24A';
    ctx.strokeStyle = '#E89A00';
    ctx.lineWidth = r * 0.1;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        R = i % 2 ? r * 0.38 : r * 0.82;
      ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1C1B3A';
    ctx.fillRect(-r * 0.2, -r * 0.2, r * 0.1, r * 0.25);
    ctx.fillRect(r * 0.1, -r * 0.2, r * 0.1, r * 0.25);
  } else if (k === 'shell') {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.25, r * 0.75, r * 0.3, 0, 0, 7);
    ctx.fill();
    const gradient = ctx.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.1, 0, 0, r * 0.8);
    gradient.addColorStop(0, '#8CF29A');
    gradient.addColorStop(1, '#1F9A3E');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.66, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = r * 0.08;
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, -r * 0.5);
    ctx.lineTo(0, -r * 0.2);
    ctx.lineTo(r * 0.3, -r * 0.5);
    ctx.moveTo(0, -r * 0.2);
    ctx.lineTo(0, 0);
    ctx.stroke();
  } else if (k === 'banana') {
    ctx.fillStyle = '#FFD24A';
    ctx.strokeStyle = '#B88A00';
    ctx.lineWidth = r * 0.08;
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r * 0.4);
    ctx.quadraticCurveTo(-r * 0.3, r * 0.6, r * 0.6, r * 0.2);
    ctx.quadraticCurveTo(-r * 0.05, r * 0.25, -r * 0.38, -r * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
