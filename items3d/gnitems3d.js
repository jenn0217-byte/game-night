// gnitems3d.js - shop game looks as PREMIUM Blender renders (Cycles, the approved Santa-sack kit
// pkit.py), recoloured on the phone. Each colourable item ships two renders per finish: W (player-colour parts in mid grey
// #BCBCBB) and K (those parts black). Light is linear in the base colour, so in linear light
//     result = K + (W - K) * colour / grey          (exact for diffuse, clear coat and metal)
// Glitter and Glow are drawn on top of the glossy render. Gold items are one fixed render.
// const I3 = await import('./items3d/gnitems3d.js'); await I3.init({base:'./items3d/r3/'})
//   await I3.snapshot('gb-galaxy',{col:'#FF6FB5',fin:'glossy',size:144,noTee:true}) -> dataURL
// view(canvas,'gb-galaxy',{col,fin}) -> {set(col,fin), dispose} (big still picture in the picker)
// Same API as the round-2 three.js version (init / snapshot / view / ITEMS / FIXED / FINISHES); yaw/pitch are ignored
// in-game pictures use their own camera (golf from above without the tee, Connect 4 face on).
let BASE = './items3d/r3/',
  ready = null;
const imgCache = new Map(),
  snapCache = new Map();
export const FINISHES = ['glossy', 'matte', 'metallic', 'glitter', 'glow'];
export const ITEMS = {
  bowling: ['gb-snow', 'gb-candy', 'gb-galaxy', 'gb-beach', 'gb-disco', 'gb-gold'],
  golf: ['gg-star', 'gg-smile', 'gg-rainbow', 'gg-pop', 'gg-glow', 'gg-gold'],
  c4: ['gc-star', 'gc-heart', 'gc-snow', 'gc-smile', 'gc-swirl', 'gc-gold'],
  kart: [
    'gk-car',
    'gk-truck',
    'gk-moto',
    'gk-buggy',
    'gk-scooter',
    'gk-hotdog',
    'gk-stripe',
    'gk-flame',
    'gk-check',
    'gk-star',
    'gk-candy',
    'gk-gold',
  ],
};
export const FIXED = new Set(['gb-gold', 'gg-gold', 'gc-gold', 'gk-gold']);
const GREY = [0xbc, 0xbc, 0xbb];

// sRGB <-> linear tables
const S2L = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const v = i / 255;
  S2L[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
const L2S = new Uint8ClampedArray(4097);
for (let i = 0; i <= 4096; i++) {
  const v = i / 4096;
  L2S[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
}
const GL = GREY.map(v => S2L[v]);
const hex = c => {
  c = String(c || '#FF4F8B').replace('#', '');
  if (c.length === 3)
    c = c
      .split('')
      .map(x => x + x)
      .join('');
  return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) || 0);
};

export function init(opt = {}) {
  if (opt.r3) BASE = opt.r3;
  else if (opt.base) BASE = new URL('../r3/', new URL(opt.base, location.href)).href; // app passes base './items3d/items3d/'
  if (!BASE.endsWith('/')) BASE += '/';
  return ready || (ready = Promise.resolve(true));
}
function img(name) {
  if (imgCache.has(name)) return imgCache.get(name);
  const p = new Promise((ok, no) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => ok(im);
    im.onerror = () => no(new Error('items3d: missing ' + name));
    im.src = BASE + name;
  });
  imgCache.set(name, p);
  p.catch(() => imgCache.delete(name));
  return p;
}
// which camera: shop (3/4 view), golf in game (from above, no tee), Connect 4 in game (face on)
const view_ = (id, o) => ((o.noTee && id.startsWith('gg-')) || (o.pitch === 0 && id.startsWith('gc-')) ? '_top' : '');

async function compose(id, col, fin, o) {
  const v = view_(id, o),
    fixed = FIXED.has(id);
  const f0 = fin === 'matte' || fin === 'metallic' ? fin : 'glossy';
  let cv;
  if (fixed) {
    const a = await img(id + v + '.webp');
    cv = document.createElement('canvas');
    cv.width = a.naturalWidth;
    cv.height = a.naturalHeight;
    cv.getContext('2d').drawImage(a, 0, 0);
  } else {
    const [W, K] = await Promise.all([img(`${id}${v}_${f0}_W.webp`), img(`${id}${v}_${f0}_K.webp`)]);
    const w = W.naturalWidth,
      h = W.naturalHeight;
    cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const x = cv.getContext('2d', { willReadFrequently: true });
    x.drawImage(K, 0, 0, w, h);
    const kd = x.getImageData(0, 0, w, h);
    x.clearRect(0, 0, w, h);
    x.drawImage(W, 0, 0, w, h);
    const wd = x.getImageData(0, 0, w, h);
    const c = hex(col).map((v, i) => S2L[v] / GL[i]),
      K_ = kd.data,
      W_ = wd.data;
    for (let i = 0; i < W_.length; i += 4) {
      for (let j = 0; j < 3; j++) {
        const k = S2L[K_[i + j]],
          ww = S2L[W_[i + j]];
        let r = k + (ww - k) * c[j];
        r = r < 0 ? 0 : r > 1 ? 1 : r;
        W_[i + j] = L2S[(r * 4096) | 0];
      }
    }
    x.putImageData(wd, 0, 0);
    if (fin === 'glitter') glitter(x, w, h, K_, W_);
  }
  if (fin === 'glow') cv = glow(cv, fixed ? '#FFD86B' : col);
  return cv;
}
// glitter: tiny sparkles only on the player-colour parts (where W and K differ)
function glitter(x, w, h, K_, D) {
  let s = 1234567;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const n = Math.round((w * h) / 260);
  for (let i = 0; i < n; i++) {
    const px = (rnd() * w) | 0,
      py = (rnd() * h) | 0,
      q = (py * w + px) * 4;
    const r = ((0.6 + rnd() * 1.6) * w) / 320,
      a = 0.35 + rnd() * 0.6,
      star = rnd() < 0.12;
    if (D[q + 3] < 250 || Math.abs(D[q] - K_[q]) + Math.abs(D[q + 1] - K_[q + 1]) + Math.abs(D[q + 2] - K_[q + 2]) < 40)
      continue;
    x.fillStyle = `rgba(255,255,255,${a})`;
    x.beginPath();
    x.arc(px, py, r, 0, 7);
    x.fill();
    if (star) {
      x.fillStyle = `rgba(255,255,255,${a * 0.8})`;
      x.fillRect(px - r * 3, py - r * 0.25, r * 6, r * 0.5);
      x.fillRect(px - r * 0.25, py - r * 3, r * 0.5, r * 6);
    }
  }
}
// glow: soft halo in the item's colour around the silhouette, item drawn on top slightly brighter
function glow(src, halo) {
  const w = src.width,
    h = src.height,
    p = Math.round(w * 0.07);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const x = cv.getContext('2d');
  x.save();
  x.shadowColor = halo;
  x.shadowBlur = p * 1.3;
  x.drawImage(src, p, p, w - 2 * p, h - 2 * p);
  x.drawImage(src, p, p, w - 2 * p, h - 2 * p);
  x.restore();
  x.globalCompositeOperation = 'lighter';
  x.globalAlpha = 0.12;
  x.drawImage(src, p, p, w - 2 * p, h - 2 * p);
  return cv;
}
export async function snapshot(id, o = {}) {
  await init(o);
  const size = o.size || 192,
    key = [id, o.col, o.fin, size, view_(id, o)].join('|');
  if (snapCache.has(key)) return snapCache.get(key);
  const p = compose(id, o.col, o.fin || 'glossy', o).then(cv => {
    const out = document.createElement('canvas');
    out.width = out.height = size;
    const x = out.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(cv, 0, 0, size, size);
    return out.toDataURL('image/png');
  });
  snapCache.set(key, p);
  p.catch(() => snapCache.delete(key));
  if (snapCache.size > 200) snapCache.delete(snapCache.keys().next().value);
  return p;
}
export function view(canvas, id, o = {}) {
  let col = o.col,
    fin = o.fin || 'glossy',
    dead = false,
    n = 0;
  const draw = async () => {
    const my = ++n;
    const cv = await compose(id, col, fin, o);
    if (dead || my !== n) return;
    const r = canvas.getBoundingClientRect(),
      d = Math.min(2, window.devicePixelRatio || 1),
      S = Math.round(Math.min(r.width || 240, r.height || 240) * d);
    canvas.width = canvas.height = S;
    const x = canvas.getContext('2d');
    x.clearRect(0, 0, S, S);
    x.imageSmoothingQuality = 'high';
    x.drawImage(cv, 0, 0, S, S);
  };
  draw().catch(e => console.warn('items3d', e));
  return {
    set(c, f) {
      col = c || col;
      fin = f || fin;
      draw().catch(e => console.warn('items3d', e));
    },
    dispose() {
      dead = true;
    },
  };
}
export async function make() {
  throw new Error('items3d round 3: pictures only');
}
