/* Made by tools/one-phone-screens.js from public/mk3d.js. Do not edit here. */
/* Made by tools/build.js from src/mk3d. Change it there. */
(() => {
// Character maker: loads the 3D files, and what it remembers
/*
 * the 3D character maker for phones (TV controller /p and the phone app). Same flow as the 2D maker:
 * it edits CH.editing.d, so Join / Save send the same look object as before. The 3D choices go in
 * d.c3 (option names from gn3d OPT); the 2D fields stay as they were, so nothing old breaks. An old
 * 2D character opens translated (gn3d look: nearest hair shape, colours, outfit). Falls back to the
 * 2D maker when there is no WebGL or ?no3d.
 */
'use strict';
const TH = (window.models3dRoot || '/') + 'char/thumbs/',
  E = () => (window.makerEditor ? window.makerEditor() : CH.editing()); // the phone app keeps CH private: its view sets window.makerEditor
let openD = null,
  G = null,
  loading = null,
  R = null,
  sc = null,
  cam = null,
  P = null,
  raf = 0,
  tab = 'hair',
  yaw = 0,
  drag = null,
  pk = '',
  hist = [],
  zoom = 0,
  last = 0;
const can = (() => {
  try {
    if (/[?&]no3d/.test(location.search)) return false;
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch (_) {
    return false;
  }
})();
// the phone app clicks softly on every choice; next to the big screen the phone stays quiet
const tapSound = () => window.playSound?.('tap');
let off = false;
function load() {
  if (!can) return Promise.resolve(null);
  return (
    loading ||
    (loading = import((window.models3dRoot || '/') + 'games/gn3d.js')
      .then(m => m.init())
      .then(g => {
        G = g;
        return g;
      })
      .catch(e => {
        off = true;
        console.warn('3D maker off:', e && e.message);
        return null;
      }))
  );
}

// Character maker: clothes from the shop on your character
const nice = s =>
  String(s)
    .replace(/_/g, ' ')
    .replace(/^./, c => c.toUpperCase())
    .replace('Zip hoodie', 'Zip-up hoodie')
    .replace('Tshirt', 'T-shirt')
    .replace('High tops', 'High-tops');
const hex = (tab, k) => '#' + (tab[k] || 'cccccc');
function c3() {
  const d = E().d || (E().d = {});
  if (!d.c3) {
    const L = G.look(Object.assign({}, d, { shop: null }));
    delete L.wear;
    delete L.topHex;
    d.c3 = L;
  } else if (Array.isArray(d.c3.wear)) delete d.c3.wear;
  return d.c3;
} // shop clothes come from d.shop, never baked into c3
/* the clothes bought in the shop, worn and picked right here */
const SHW = [
  ['w-cap', 'Ball Cap', 'head', 75],
  ['w-bow', 'Hair Bow', 'hair', 50],
  ['w-glr', 'Round Glasses', 'face', 75],
  ['w-glh', 'Heart Sunglasses', 'face', 75],
  ['w-gla', 'Aviators', 'face', 100],
  ['w-hoops', 'Gold Hoops', 'ears', 50],
  ['w-stars', 'Star Earrings', 'ears', 75],
  ['w-pack', 'Backpack', 'back', 100],
  ['w-skates', 'Roller Skates', 'feet', 100],
  ['w-plat', 'Platform Sneakers', 'feet', 75],
  ['w-slides', 'Fluffy Slides', 'feet', 75],
  ['w-denim', 'Denim Jacket', 'body', 150],
  ['w-moto', 'Moto Jacket', 'body', 150],
  ['w-tee', 'Graphic Tee', 'body', 75],
  ['w-beanie', 'Pom Beanie', 'head', 75],
  ['w-bucket', 'Bucket Hat', 'head', 75],
  ['w-frk', 'Freckles', 'cheek', 50],
  ['w-gems', 'Face Gems', 'cheek', 75],
  ['w-sun', 'Sun Hat', 'head', 75],
  ['w-beret', 'Beret', 'head', 75],
  ['w-cowb', 'Cowboy Hat', 'head', 100],
  ['w-cat', 'Cat Ears', 'head', 50],
  ['w-flcr', 'Flower Crown', 'head', 75],
  ['w-bclip', 'Butterfly Clips', 'hair', 50],
  ['w-glst', 'Star Glasses', 'face', 75],
  ['w-glct', 'Cat-eye Glasses', 'face', 75],
  ['w-hearts', 'Heart Earrings', 'ears', 50],
  ['w-pearl', 'Pearl Necklace', 'neck', 75],
  ['w-locket', 'Heart Locket', 'neck', 75],
  ['w-scarf', 'Cozy Scarf', 'neck', 75],
  ['w-wings', 'Butterfly Wings', 'back', 150],
  ['w-vars', 'Varsity Jacket', 'body', 150],
  ['w-socc', 'Soccer Jersey', 'body', 100],
  ['w-strp', 'Striped Tee', 'body', 50],
  ['w-tied', 'Tie-dye Tee', 'body', 75],
  ['w-hswt', 'Heart Sweater', 'body', 100],
  ['w-fldr', 'Flower Dress', 'legs', 150],
  ['w-dotd', 'Polka Dot Dress', 'legs', 150],
  ['w-mary', 'Mary Janes', 'feet', 75],
  ['w-comb', 'Combat Boots', 'feet', 75],
  ['w-hsnk', 'Heart Sneakers', 'feet', 75],
  ['w-dress', 'Party Dress', 'legs', 150],
  ['w-pleat', 'Pleated Skirt', 'legs', 100],
  ['w-mjean', 'Jean Mini', 'legs', 75],
  ['w-mlace', 'Lace Mini', 'legs', 75],
  ['w-mten', 'Tennis Skirt', 'legs', 75],
  ['w-mlea', 'Leather Mini', 'legs', 100],
  ['w-mwrap', 'Wrap Mini', 'legs', 75],
  ['w-mcargo', 'Cargo Mini', 'legs', 75],
  ['w-mtier', 'Tiered Mini', 'legs', 75],
  ['w-mseq', 'Sequin Mini', 'legs', 100],
  ['w-mleo', 'Leopard Mini', 'legs', 100],
  ['w-baggy', 'Baggy Jeans', 'legs', 100],
  ['w-flare', 'Flare Leggings', 'legs', 75],
  ['s-hi', 'High-tops', 'feet', 50],
  ['s-rain', 'Rain Boots', 'feet', 50],
  ['s-snow', 'Snow Boots', 'feet', 50],
  ['s-elf', 'Elf Shoes', 'feet', 50],
  ['s-bunny', 'Bunny Slippers', 'feet', 75],
  ['s-cowboy', 'Cowboy Boots', 'feet', 75],
  ['s-lite', 'Light-up Sneakers', 'feet', 100],
  ['s-skate', 'Ice Skates', 'feet', 100],
  ['s-gold', 'Gold Sneakers', 'feet', 0],
  ['h-party', 'Party Hat', 'head', 50],
  ['h-bunny', 'Bunny Ears', 'head', 50],
  ['h-chef', 'Chef Hat', 'head', 50],
  ['h-deer', 'Reindeer Antlers', 'head', 75],
  ['h-phones', 'Headphones', 'head', 75],
  ['h-pirate', 'Pirate Hat', 'head', 75],
  ['h-tiara', 'Tiara', 'head', 100],
  ['h-wizard', 'Wizard Hat', 'head', 100],
  ['o-ugly', 'Holiday Sweater', 'body', 150],
  ['o-pj', 'Pajamas', 'body', 150],
  ['o-chef', 'Chef Coat', 'body', 150],
  ['o-puff', 'Puffer Jacket', 'body', 150],
  ['o-hero', 'Superhero Suit', 'body', 350],
];
const SHOT = {
  head: { frame: '', y0: 0.56, y1: 1.18 },
  hair: { frame: '', y0: 0.66, y1: 1.1, yaw: 0.6 },
  face: { frame: 'head' },
  cheek: { frame: 'head' },
  ears: { frame: 'head', yaw: 0.9 },
  back: { frame: 'back' },
  neck: { frame: '', y0: 0.42, y1: 0.82 },
  body: { frame: '', y0: 0.3, y1: 0.8 },
  legs: { frame: '', y0: 0.02, y1: 0.62 },
  feet: { frame: '', y0: -0.03, y1: 0.24, el: 0.5 },
};
const shopOf = () => {
  const d = E().d || {};
  return d.shop || null;
};
const ownW = id => {
  try {
    if (window.ownsItem) return !!window.ownsItem(id);
  } catch (error) {
    report(error);
  }
  const shop = shopOf() || {};
  return (shop.own || []).includes(id) || Object.values(shop.wear || {}).includes(id);
};
const lookCh = look => ({ c3: look, shop: shopOf() });
const wkey = () => JSON.stringify((shopOf() || {}).wear || {});
function wearSet(slot, id) {
  const d = E().d;
  hist.push(snap());
  if (hist.length > 60) hist.shift();
  const s = (d.shop = Object.assign({ own: [], wear: {} }, d.shop || {}));
  s.wear = Object.assign({}, s.wear || {});
  s.wear['w-' + slot] = s.wear['w-' + slot] === id ? '' : id || '';
  dirty();
  rebuild();
  repanel();
  tapSound();
}
const OFF = {
  top: 'body',
  topcol: 'body',
  pattern: 'body',
  topcol2: 'body',
  bottom: 'legs',
  pants: 'legs',
  shoes: 'feet',
  shoecol: 'feet',
};
function wornIn(slot) {
  const id = ((shopOf() || {}).wear || {})['w-' + slot];
  const it = id && SHW.find(x => x[0] === id);
  return it && ownW(id) ? it : null;
}
const mineIn = slot => SHW.filter(x => x[2] === slot && ownW(x[0]));
/* bought items as picture tiles inside the normal tabs: a picture of YOUR character wearing each one */
function shopTiles(slots, lbl, none) {
  const wear = (shopOf() || {}).wear || {};
  let h = '';
  for (const slot of slots) {
    const mine = mineIn(slot);
    if (!mine.length) continue;
    h +=
      `<p class="chlbl">${lbl(slot)}</p><div class="chtiles maker-tiles">` +
      (none
        ? `<button type="button" class="chtile maker-t ${wear['w-' + slot] ? '' : 'on'}" data-maker-w="${slot}" data-maker-wid=""><span class="maker-none">✕</span><span>None</span></button>`
        : '') +
      mine
        .map(
          x =>
            `<button type="button" class="chtile maker-t ${wear['w-' + slot] === x[0] ? 'on' : ''}" data-maker-w="${slot}" data-maker-wid="${x[0]}" aria-label="${x[1]}"><img data-maker-snap="${x[0]}" alt=""><span>${x[1]}</span></button>`,
        )
        .join('') +
      '</div>';
  }
  return h;
}
let snapQ = Promise.resolve();
function fillSnaps() {
  const element = document.querySelector('#chx.m3');
  if (!element || !G || !G.portrait) return;
  const look = c3(),
    base = shopOf() || {};
  for (const im of element.querySelectorAll('img[data-maker-snap]:not([src])')) {
    const makerSnap = im.dataset.makerSnap,
      it = SHW.find(y => y[0] === makerSnap);
    if (!it) continue;
    const sl = it[2];
    const wear = {};
    for (const k in base.wear || {}) if (!/^w-/.test(k)) wear[k] = base.wear[k];
    wear['w-' + sl] = makerSnap;
    const ch = { c3: look, shop: Object.assign({}, base, { wear }) };
    snapQ = snapQ
      .then(() =>
        im.isConnected
          ? G.portrait(ch, 160, SHOT[sl] || {}).then(u => {
              im.src = u;
            })
          : 0,
      )
      .catch(() => {});
  }
}

/* ready-made looks, groups, Next, tiles of your own character */
let yawT = null,
  wearN = 0;

// Character maker: ready-made looks
const RK = [
  'hairstyle',
  'hair',
  'eyes',
  'eye',
  'brows',
  'nose',
  'mouth',
  'top',
  'topcol',
  'bottom',
  'pants',
  'shoes',
  'shoecol',
  'lashes',
  'pattern',
  'topcol2',
];
const READY = [
  // name, then the values in RK order; skin, blush and game colour stay the player's own
  [
    'Cozy',
    'pLongStraight',
    'darkbrown',
    'round',
    'brown',
    'default',
    'button',
    'smile',
    'hoodie',
    'pink',
    'jeans',
    'denim',
    'sneakers',
    'white',
    true,
  ],
  [
    'Sporty',
    'elvsmaxwellhair',
    'soft_black',
    'almond',
    'brown',
    'thick',
    'button',
    'smile',
    'tshirt',
    'blue',
    'jeans',
    'black',
    'high_tops',
    'white',
    false,
  ],
  [
    'Sunny',
    'zepBratzCurlsS',
    'brown',
    'big',
    'hazel',
    'default',
    'dot',
    'grin',
    'tank',
    'yellow',
    'skirt',
    'light_denim',
    'sneakers',
    'white',
    true,
  ],
  [
    'Classic',
    'toigobluntbob',
    'gray',
    'round',
    'blue',
    'thin',
    'button',
    'smile',
    'sweater',
    'lavender',
    'jeans',
    'gray',
    'flats',
    'navy',
    true,
  ],
  [
    'Sweet',
    'pBlondeBob',
    'golden',
    'big',
    'blue',
    'arched',
    'upturned',
    'happy',
    'dress',
    'light_pink',
    'skirt',
    'pink',
    'flats',
    'pink',
    true,
  ],
  [
    'Chill',
    'elvslarahair',
    'black',
    'sleepy',
    'dark',
    'straight',
    'wide',
    'smirk',
    'zip_hoodie',
    'olive',
    'jeans',
    'khaki',
    'high_tops',
    'black',
    false,
  ],
  [
    'Bold',
    'midD2',
    'copper',
    'cat',
    'green',
    'arched',
    'pointed',
    'smirk',
    'tank',
    'black',
    'long_skirt',
    'red',
    'boots',
    'black',
    true,
  ],
  [
    'Bookish',
    'whiteBun',
    'chestnut',
    'almond',
    'hazel',
    'default',
    'button',
    'small',
    'sweater',
    'teal',
    'long_skirt',
    'brown',
    'boots',
    'brown',
    true,
  ],
  [
    'Bright',
    'creBeatriceCurls',
    'espresso',
    'big',
    'dark',
    'default',
    'wide',
    'grin',
    'tshirt',
    'orange',
    'jeans',
    'light_denim',
    'sneakers',
    'teal',
    true,
  ],
  [
    'Breezy',
    'zepWavyBangsS',
    'honey',
    'almond',
    'green',
    'default',
    'button',
    'smile',
    'long_dress',
    'mint',
    'skirt',
    'green',
    'flats',
    'tan',
    true,
  ],
  [
    'Easy',
    'nimxxShort',
    'auburn',
    'round',
    'gray',
    'thick',
    'long',
    'smile',
    'hoodie',
    'navy',
    'jeans',
    'denim',
    'sneakers',
    'red',
    false,
  ],
  [
    'Playful',
    'pWavyBuns',
    'pink',
    'wide',
    'brown',
    'default',
    'dot',
    'happy',
    'hoodie',
    'purple',
    'skirt',
    'black',
    'high_tops',
    'pink',
    true,
  ],
];
const readyLook = (i, L) => {
  const r = READY[i],
    o = { skin: L.skin, blush: L.blush == null ? 0.45 : L.blush };
  if (L.beard) o.beard = L.beard;
  RK.forEach((k, n) => {
    if (r[n + 1] !== undefined) o[k] = r[n + 1];
  });
  o.pattern = o.pattern || 'plain';
  o.pants = hex(G.OPT.pantscol, o.pants);
  return o;
};
const isReady = (i, L) => {
  const o = readyLook(i, L);
  return RK.every(
    k =>
      k === 'topcol2' ||
      String(o[k] == null ? '' : o[k]).toLowerCase() ===
        String(L[k] == null ? (k === 'pattern' ? 'plain' : '') : L[k]).toLowerCase(),
  );
};

// Character maker: undo, and taking clothes off
const snap = () => JSON.stringify({ c: c3(), w: (shopOf() || {}).wear || null });
function undo() {
  const s = hist.pop();
  if (!s) return;
  const o = JSON.parse(s),
    d = E().d;
  d.c3 = o.c;
  if (d.shop) d.shop.wear = o.w || {};
  dirty();
  rebuild();
  repanel();
}
function offWear(slots) {
  const d = E().d;
  if (!d.shop || !d.shop.wear) return;
  const w = (d.shop.wear = Object.assign({}, d.shop.wear));
  for (const slot of slots) if (w['w-' + slot]) w['w-' + slot] = '';
}
function wearReady(i) {
  hist.push(snap());
  if (hist.length > 60) hist.shift();
  const look = c3(),
    o = readyLook(i, look);
  for (const k in look) if (/^f(Eye|Brow|Nose|Mouth)/.test(k) || k === 'topcol2') delete look[k];
  Object.assign(look, o);
  offWear(['body', 'legs', 'feet', 'head', 'hair']);
  dirty();
  rebuild();
  repanel();
  hello();
  tapSound();
}

// Character maker: a random look with colors that go together
/* Random: your skin stays, hair is mostly natural, clothes come from sets that go together */
const SETS = [
  ['pink', 'denim', 'white'],
  ['navy', 'khaki', 'white'],
  ['mint', 'light_denim', 'white'],
  ['yellow', 'denim', 'white'],
  ['lavender', 'gray', 'white'],
  ['red', 'black', 'white'],
  ['teal', 'khaki', 'brown'],
  ['white', 'denim', 'red'],
  ['orange', 'light_denim', 'white'],
  ['sky', 'black', 'navy'],
  ['black', 'light_denim', 'red'],
  ['purple', 'black', 'purple'],
  ['light_pink', 'gray', 'pink'],
  ['green', 'khaki', 'white'],
  ['maroon', 'black', 'black'],
  ['tan', 'brown', 'brown'],
];
function randLook(L) {
  const choices = G.OPT,
    pick = a => a[Math.floor(Math.random() * a.length)],
    other = (a, v) => {
      const b = a.filter(x => x !== v);
      return pick(b.length ? b : a);
    };
  const nat = Object.keys(choices.haircol).filter(
      k => !/pink|lavender|purple|navy|blue|teal|mint|green|orange|white|silver|gray/.test(k),
    ),
    t = pick(SETS);
  for (const k in L) if (/^f(Eye|Brow|Nose|Mouth)/.test(k)) delete L[k];
  Object.assign(L, {
    hairstyle: other(choices.hairstyles, L.hairstyle),
    hair: Math.random() < 0.85 ? pick(nat) : pick(Object.keys(choices.haircol)),
    eyes: pick(choices.eyes),
    eye: pick(Object.keys(choices.eyecol)),
    brows: pick(choices.brows.filter(brow => !/angry|worried/.test(brow))),
    nose: pick(choices.noses),
    mouth: pick(choices.mouths.filter(mouth => !/oh|straight/.test(mouth))),
    top: pick(choices.tops),
    topcol: t[0],
    pattern: Math.random() < 0.7 ? 'plain' : pick(choices.patterns),
    topcol2: t[0] === 'white' ? 'sky' : 'white',
    bottom: pick(choices.bottoms),
    pants: hex(choices.pantscol, t[1]),
    shoes: pick(choices.shoes),
    shoecol: t[2],
    lashes: Math.random() < 0.5,
    blush: 0.45,
  });
}

// Character maker: the figure waves, and changes clothes without being built again
const hello = () => {
  attempt(() => {
    if (P && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const p = P;
      p.play('wave', {
        done: () => {
          if (P === p) p.play('idle');
        },
      });
    }
  });
};
/*
 * change the same figure instead of building a new one; new hair is put on once its file is here,
 * so nobody goes bald for a moment
 */
let topOfHat = null;
/* how high the figure reaches with its hat: hats hang on the head bone as pieces of their own */
function highest() {
  if (topOfHat === null) {
    const box = new G.T.Box3();
    P.root.updateMatrixWorld(true);
    P.bones.head.traverse(piece => piece.isMesh && piece.visible && box.expandByObject(piece));
    topOfHat = box.isEmpty() ? 0 : box.max.y;
  }
  return topOfHat;
}
function dress(ch) {
  const n = ++wearN,
    put = () => {
      if (n !== wearN || !sc) return;
      if (P) {
        P.setLook(G.look(ch));
        topOfHat = null;
        return;
      }
      P = G.make(ch);
      topOfHat = null;
      P.root.rotation.y = yaw;
      P.shadow && (P.shadow.visible = true);
      sc.add(P.root);
      P.play('idle');
    };
  if (!P) return put();
  let ok = 0;
  const element = document.querySelector('#chx.m3'),
    t = setTimeout(() => {
      if (!ok && element) element.classList.add('maker-busy');
    }, 250);
  const fin = () => {
    ok = 1;
    clearTimeout(t);
    if (n === wearN && element) element.classList.remove('maker-busy');
    put();
  };
  (G.preload ? G.preload(ch) : Promise.resolve()).then(fin, fin);
}

// Character maker: the six groups and their tabs
/* six groups, all on screen; the parts of a group are small tabs inside the card */
const GRP = [
  ['looks', 'Looks', ['looks']],
  ['face', 'Face', ['face', 'eyes', 'brows', 'nose', 'mouth', 'beard']],
  ['hair', 'Hair', ['hair']],
  ['clothes', 'Clothes', ['top', 'bottom', 'shoes']],
  ['extras', 'Extras', ['hats', 'extras']],
  ['color', 'Color', ['color']],
];
const GIC = {
  looks: '<path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
  face: '<circle cx="12" cy="12" r="8.5"/><path d="M9 10v.5M15 10v.5M8.8 14.5c1.8 1.8 4.6 1.8 6.4 0"/>',
  hair: '<path d="M4 14c0-6 3.6-10 8-10s8 4 8 10"/><path d="M4 14c0 3 1 5 2 6M20 14c0 3-1 5-2 6"/><path d="M8 7c1.5 2.5 4.5 3.5 8 3.5"/>',
  clothes: '<path d="M8 3.5 3.5 6.5l2 4.5 2-1V20.5h9V10l2 1 2-4.5L16 3.5c-.8 1.6-2.2 2.5-4 2.5s-3.2-.9-4-2.5z"/>',
  extras:
    '<path d="M4 16c0-5 3.6-9 8-9s8 4 8 9"/><path d="M2.5 16.5h19c0 1.6-1 2.5-2.5 2.5H5c-1.5 0-2.5-.9-2.5-2.5z"/>',
  color:
    '<path d="M12 3c-5 0-9 3.6-9 8.2 0 3 2.4 4.8 5 4.8h1.6c1 0 1.7.9 1.4 1.9-.4 1.4.6 3.1 2.3 3.1 4.6 0 7.7-4 7.7-8.8C21 6.8 17 3 12 3z"/><circle cx="7.5" cy="10.5" r="1.2"/><circle cx="11" cy="7" r="1.2"/><circle cx="15.5" cy="7.5" r="1.2"/>',
};
const lastIn = {},
  groups = () => GRP.filter(g => g[0] !== 'color' || window.makerPanel),
  grpOf = tab => groups().find(group => group[2].includes(tab)) || groups()[0];
const SUBN = { face: 'Skin', top: 'Tops', hats: 'Hats', extras: 'Glasses & more' };
function groupTabs() {
  const g0 = grpOf(tab);
  return groups()
    .map(
      group =>
        `<button type="button" role="tab" class="chtab ${group === g0 ? 'on' : ''}" aria-selected="${group === g0}" data-maker-g="${group[0]}" data-maker-tab="${lastIn[group[0]] || group[2][0]}"><svg class="tab-icon" viewBox="0 0 24 24" aria-hidden="true">${GIC[group[0]]}</svg><span>${group[1]}</span></button>`,
    )
    .join('');
}
function subTabs() {
  const g = grpOf(tab);
  return g[2].length < 2
    ? ''
    : `<div class="maker-sub" role="tablist">${g[2].map(t => `<button type="button" role="tab" class="maker-subt ${t === tab ? 'on' : ''}" aria-selected="${t === tab}" data-maker-tab="${t}">${SUBN[t] || TABS[t].n}</button>`).join('')}</div>`;
}
function goTab(t) {
  if (!TABS[t]) return;
  tab = t;
  lastIn[grpOf(t)[0]] = t;
  yawT = 0;
  repanel();
  backLbl();
  const element = document.querySelector('#chx.m3'),
    makerStage = element && element.querySelector('.maker-stage'),
    makerPanel = element && element.querySelector('.maker-panel'); // a long list scrolled down: bring the new choices back under the picture
  if (makerStage && makerPanel && !matchMedia('(orientation:landscape) and (max-height:620px)').matches) {
    const lim = makerStage.getBoundingClientRect().bottom,
      top = element.querySelector('.maker-tabs').getBoundingClientRect().top;
    if (top < lim) window.scrollBy(0, top - lim - 6);
  }
}
const nextG = () => {
  const a = groups(),
    i = a.indexOf(grpOf(tab));
  return a[i + 1] || null;
};
function goNext() {
  const g = nextG();
  if (g) goTab(lastIn[g[0]] || g[2][0]);
  tapSound();
}
function backLbl() {
  const element = document.querySelector('#chx.m3 .maker-back');
  if (!element) return;
  const back = Math.abs(yawT != null ? yawT : yaw) > 1.5;
  element.lastElementChild.textContent = back ? 'See front' : 'See back';
  element.setAttribute('aria-label', back ? 'See the front' : 'See the back');
}

// Character maker: skin colors and the ready-made tiles
function skinRow() {
  const look = c3(),
    skins = G.OPT.skins;
  return (
    '<p class="chlbl">1. Pick your skin</p><div class="chsws maker-skins">' +
    Object.keys(skins)
      .map(
        k =>
          `<button type="button" class="chsw ${look.skin === k ? 'on' : ''}" style="background:${hex(skins, k)}" data-maker-k="skin" data-maker-v="${k}" aria-label="Skin ${nice(k)}"></button>`,
      )
      .join('') +
    '</div>'
  );
}
function readyTiles() {
  const look = c3();
  return (
    '<p class="chlbl">2. Tap a look you like, then change anything</p><div class="chtiles maker-tiles maker-hair maker-ready">' +
    READY.map(
      (r, i) =>
        `<button type="button" class="chtile maker-t ${isReady(i, look) ? 'on' : ''}" data-maker-ready="${i}" aria-label="${r[0]} look"><img src="${liveSrc('ready', i) || TH + 'hair_' + r[1] + '.png?v=5'}" alt="" data-maker-live="ready"><span>${r[0]}</span></button>`,
    ).join('') +
    '</div>'
  );
}

// Character maker: only touches what changed, so pictures never flash
/* only touch what changed, so pictures never flash and the list keeps its place */
function morph() {
  const element = document.querySelector('#chx.m3 .maker-panel');
  if (!element) return;
  const box = document.createElement('template');
  box.innerHTML = panel();
  const q = element => [...element.querySelectorAll('button,p.chlbl,p.chnote')],
    a = q(element),
    b = q(box.content),
    id = element =>
      element.tagName + JSON.stringify(element.dataset) + (element.tagName === 'P' ? element.textContent : '');
  if (
    tab !== 'color' &&
    element.dataset.makerFor === tab &&
    a.length === b.length &&
    a.every((e, i) => id(e) === id(b[i]))
  ) {
    a.forEach((e, i) => {
      if (e.className !== b[i].className) e.className = b[i].className;
      if (e.disabled !== b[i].disabled) e.disabled = b[i].disabled;
    });
    return;
  }
  const skin = element.querySelector('.maker-skins'),
    sx = skin ? skin.scrollLeft : 0;
  element.innerHTML = '';
  element.appendChild(box.content);
  element.dataset.makerFor = tab;
  const makerSkins = element.querySelector('.maker-skins');
  if (makerSkins) makerSkins.scrollLeft = sx;
}
function afterPanel() {
  const element = document.querySelector('#chx.m3');
  if (!element) return;
  const g0 = grpOf(tab);
  element.querySelectorAll('[data-maker-g]').forEach(element => {
    const g = GRP.find(y => y[0] === element.dataset.makerG),
      on = g === g0;
    element.classList.toggle('on', on);
    element.setAttribute('aria-selected', on);
    element.dataset.makerTab = lastIn[g[0]] || g[2][0];
  });
  const box = element.querySelector('[data-maker-undo]');
  if (box) box.disabled = !hist.length;
  const n = element.querySelector('[data-maker-next]'),
    ng = nextG();
  if (n) {
    n.hidden = !ng;
    if (ng) n.textContent = 'Next: ' + ng[1];
    document.documentElement.classList.toggle('maker-nx', !!ng);
  }
  const skin = element.querySelector('.maker-skins'),
    on = skin && skin.querySelector('.on');
  if (on && !skin.dataset.homeS) {
    skin.dataset.homeS = 1;
    skin.scrollLeft = on.offsetLeft - skin.offsetLeft - skin.clientWidth / 2 + 20;
  }
  liveSoon(420);
}

// Character maker: the tiles show your own character, one picture at a time
/*
 * tiles show the player's own character. One picture at a time on the maker's own canvas, only for
 * tiles on screen; sample pictures stay until then (and for good on a slow connection)
 */
const LIVE = new Map(),
  FACE = ['hair', 'skin', 'eyes', 'eye', 'brows', 'nose', 'mouth', 'beard', 'lashes', 'blush'],
  BODY = ['skin', 'top', 'topcol', 'topcol2', 'pattern', 'bottom', 'pants', 'shoes', 'shoecol'];
const SHOTS = {
  hairstyle: { y: [0.36, 1.06], yaw: 0.4, k: [...FACE, 'hairstyle', 'top', 'topcol', 'pattern', 'topcol2'] },
  ready: { y: [0.36, 1.06], yaw: 0.3, k: ['skin', 'blush'] },
  eyes: { h: [0.12, 0.7], k: FACE },
  brows: { h: [0.2, 0.78], k: FACE },
  nose: { h: [0.02, 0.6], yaw: 0.35, k: FACE },
  mouth: { h: [-0.04, 0.44], k: FACE },
  beard: { h: [-0.1, 0.56], yaw: 0.3, k: [...FACE, 'hair'] },
  top: { y: [0.12, 0.62], yaw: 0.3, k: BODY },
  bottom: { y: [0, 0.45], yaw: 0.3, k: BODY },
  shoes: { y: [-0.01, 0.24], yaw: 0.7, k: BODY },
};
let liveT = 0,
  S = null,
  sc2 = null,
  cam2 = null,
  slowNet = false,
  headBox = null,
  emptyInARow = 0;
const liveLook = (kind, v) => {
  const L = kind === 'ready' ? readyLook(+v, c3()) : Object.assign({}, c3(), { [kind]: v });
  if (/^(eyes|brows|nose|mouth|top|bottom|shoes)$/.test(kind))
    L.hairstyle = kind.length && SHOTS[kind].h ? 'vHighPony' : L.hairstyle;
  if (kind === 'bottom' && /dress/.test(L.top)) L.top = 'tank';
  if (kind === 'shoes' && !/dress/.test(L.top)) L.bottom = 'skirt';
  return L;
};
const liveKey = (kind, v) => {
  const look = c3();
  return (
    kind +
    ':' +
    v +
    ':' +
    SHOTS[kind].k
      .filter(k => k !== kind)
      .map(k => look[k])
      .join() +
    (SHOTS[kind].h
      ? [
          'fEyeY',
          'fEyeGap',
          'fEyeSize',
          'fEyeRot',
          'fBrowY',
          'fBrowGap',
          'fBrowSize',
          'fBrowRot',
          'fNoseY',
          'fNoseSize',
          'fMouthY',
          'fMouthSize',
        ]
          .map(k => look[k] || 0)
          .join('')
      : '')
  );
};
function liveSrc(kind, v) {
  return SHOTS[kind] ? LIVE.get(liveKey(kind, v)) : null;
}
const liveStop = () => {
  clearTimeout(liveT);
  if (S) {
    attempt(() => S.dispose());
    S = null;
  }
  LIVE.clear();
};
const liveSoon = ms => {
  clearTimeout(liveT);
  liveT = setTimeout(liveNext, ms);
};
async function liveNext() {
  const element = document.querySelector('#chx.m3'),
    box = element && element.querySelector('.maker-c');
  if (!box || !R || R.domElement !== box || !P || R.firstFrame || document.hidden) return;
  if (drag || hold) return liveSoon(400);
  const top = element.querySelector('.maker-stage').getBoundingClientRect(),
    side = innerWidth > innerHeight;
  let job = null;
  for (const im of element.querySelectorAll('img[data-maker-live]')) {
    const element = im.closest('button'),
      kind = im.dataset.makerLive,
      v = kind === 'ready' ? element.dataset.makerReady : element.dataset.makerV,
      rect = element.getBoundingClientRect();
    if (rect.bottom < (side ? 0 : top.bottom - 20) || rect.top > innerHeight) continue;
    const k = liveKey(kind, v);
    if (im.dataset.makerK0 === k) continue;
    const u = LIVE.get(k);
    if (u) {
      im.src = u;
      im.dataset.makerK0 = k;
      continue;
    }
    job = { im, kind, v, k };
    break;
  }
  if (!job) return;
  if (slowNet && /^(ready|hairstyle)$/.test(job.kind)) return;
  const ch = { c3: liveLook(job.kind, job.v) },
    startTime = performance.now(),
    tk = liveT;
  try {
    if (G.preload) await G.preload(ch);
    if (performance.now() - startTime > 3500) slowNet = true;
    if (tk !== liveT || R.domElement !== box || !box.isConnected || !P) return;
    const u = shoot(ch, SHOTS[job.kind]);
    if (!u && ++emptyInARow > 6) return;
    if (u) {
      emptyInARow = 0;
      if (LIVE.size > 160) LIVE.clear();
      LIVE.set(job.k, u);
      if (job.im.isConnected) {
        job.im.src = u;
        job.im.dataset.makerK0 = job.k;
      }
    }
  } catch (error) {
    console.warn('live tile', error && error.message);
    return;
  }
  liveSoon(emptyInARow ? 400 * emptyInARow : 60);
}
/* a busy phone can hand back an empty or a solid black picture: those are not kept */
function isDrawn(picture) {
  const small = document.createElement('canvas'),
    n = 12;
  small.width = small.height = n;
  const pen = small.getContext('2d', { willReadFrequently: true });
  pen.drawImage(picture, 0, 0, n, n);
  const dots = pen.getImageData(0, 0, n, n).data;
  for (let i = 0; i < dots.length; i += 4)
    if (dots[i + 3] > 200 && dots[i] + dots[i + 1] + dots[i + 2] > 60) return true;
  return false;
}
function shoot(ch, view) {
  const THREE = G.T,
    domElement = R.domElement,
    pixelRatio = R.getPixelRatio(),
    z = Math.min(224, domElement.width, domElement.height),
    u = z / pixelRatio;
  if (z < 60) return null;
  if (!sc2) {
    sc2 = new THREE.Scene();
    G.lights(sc2);
    cam2 = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  }
  if (!S) {
    S = G.make(ch);
    S.shadow && (S.shadow.visible = false);
    G.people.delete(S);
    S.root.rotation.y = 0;
    S.update(0.001);
    S.root.updateMatrixWorld(true);
    headBox = S.head ? new THREE.Box3().setFromObject(S.head) : null;
  } else S.setLook(G.look(ch));
  sc2.add(S.root);
  S.update(0.001);
  S.root.rotation.y = view.yaw || 0;
  const height = G.height,
    tn = Math.tan((15 * Math.PI) / 180);
  let y0,
    y1,
    z0 = 0,
    k = 1.08;
  if (view.h && headBox) {
    const hh = headBox.max.y - headBox.min.y;
    y0 = headBox.min.y + view.h[0] * hh;
    y1 = headBox.min.y + view.h[1] * hh;
    z0 = headBox.max.z;
  } else {
    y0 = (view.y ? view.y[0] : 0) * height;
    y1 = (view.y ? view.y[1] : 1) * height;
  }
  const cy = (y0 + y1) / 2,
    d = ((y1 - y0) / 2 / tn) * k;
  cam2.position.set(0, cy + (view.h ? 0 : d * 0.08), z0 + d * (view.h ? 0.9 : 1));
  cam2.lookAt(0, cy, z0 ? headBox.min.z : 0);
  R.setViewport(0, 0, u, u);
  R.setScissor(0, 0, u, u);
  R.setScissorTest(true);
  R.clear();
  R.render(sc2, cam2);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = z;
  canvas.getContext('2d').drawImage(domElement, 0, domElement.height - z, z, z, 0, 0, z, z);
  R.setScissorTest(false);
  R.setViewport(0, 0, domElement.width / pixelRatio, domElement.height / pixelRatio);
  R.render(sc, cam);
  sc2.remove(S.root);
  return isDrawn(canvas) ? canvas.toDataURL('image/png') : null;
}
addEventListener(
  'scroll',
  () => {
    if (document.querySelector('#chx.m3')) liveSoon(220);
  },
  { passive: true, capture: true },
);

// Character maker: every tab and what it offers
const TABS = {
  looks: { n: 'Looks', parts: () => [{ skinrow: 1 }, { ready: 1 }] },
  color: { n: 'Color', host: 1, parts: () => [{ host: 'color' }] }, // the phone app's own game-colour picker (window.makerPanel), shown only there
  hair: {
    n: 'Hair',
    head: 1,
    parts: () => [
      { tiles: 'hairstyle', opts: G.OPT.hairstyles, img: v => 'hair_' + v, wide: 1 },
      { sw: 'hair', n: 'Color', tab: G.OPT.haircol },
    ],
  },
  face: {
    n: 'Face',
    head: 1,
    parts: () => [
      { sw: 'skin', n: 'Skin', tab: G.OPT.skins },
      {
        tog: [
          ['blush', 'Blush', 0.45, 0],
          ['lashes', 'Lashes', true, false],
        ],
      },
    ],
  },
  eyes: {
    n: 'Eyes',
    head: 1,
    parts: () => [
      { tiles: 'eyes', n: 'Style', opts: G.OPT.eyes, img: v => 'eyes_' + v },
      { sw: 'eye', n: 'Color', tab: G.OPT.eyecol },
      {
        mv: [
          ['fEyeY', 'Up / down', 'up'],
          ['fEyeGap', 'Closer / apart', 'gap'],
          ['fEyeSize', 'Size', 'size'],
          ['fEyeRot', 'Tilt', 'tilt'],
        ],
      },
    ],
  },
  brows: {
    n: 'Brows',
    head: 1,
    parts: () => [
      { tiles: 'brows', n: 'Style', opts: G.OPT.brows, img: v => 'brows_' + v },
      {
        mv: [
          ['fBrowY', 'Up / down', 'up'],
          ['fBrowGap', 'Closer / apart', 'gap'],
          ['fBrowSize', 'Size', 'size'],
          ['fBrowRot', 'Tilt', 'tilt'],
        ],
      },
    ],
  },
  nose: {
    n: 'Nose',
    head: 1,
    parts: () => [
      { tiles: 'nose', n: 'Style', opts: G.OPT.noses, img: v => 'nose_' + v },
      {
        mv: [
          ['fNoseY', 'Up / down', 'up'],
          ['fNoseSize', 'Size', 'size'],
        ],
      },
    ],
  },
  mouth: {
    n: 'Mouth',
    head: 1,
    parts: () => [
      { tiles: 'mouth', n: 'Style', opts: G.OPT.mouths, img: v => 'mouth_' + v },
      {
        mv: [
          ['fMouthY', 'Up / down', 'up'],
          ['fMouthSize', 'Size', 'size'],
        ],
      },
    ],
  },
  beard: {
    n: 'Beard',
    head: 1,
    parts: () => [
      { tiles: 'beard', n: 'Style', opts: G.OPT.beards, img: v => 'beard_' + v },
      { sw: 'hair', n: 'Hair and beard color', tab: G.OPT.haircol },
    ],
  },
  top: {
    n: 'Top',
    parts: () =>
      [{ shopt: ['body'], lbl: () => 'Yours from the shop' }].concat(
        [
          { tiles: 'top', n: 'Style', opts: G.OPT.tops, img: v => 'top_' + v },
          { sw: 'topcol', n: 'Color', tab: G.OPT.topcol },
          { chips: 'pattern', n: 'Pattern', opts: G.OPT.patterns },
        ].concat(
          c3().pattern && c3().pattern !== 'plain' ? [{ sw: 'topcol2', n: 'Second color', tab: G.OPT.topcol }] : [],
        ),
      ),
  },
  bottom: {
    n: 'Bottoms',
    parts: () =>
      [{ shopt: ['legs'], lbl: () => 'Yours from the shop' }].concat(
        /dress/.test(c3().top)
          ? [{ note: 'A dress covers the bottoms. Pick a top to choose jeans or a skirt.' }]
          : [
              { tiles: 'bottom', n: 'Style', opts: G.OPT.bottoms, img: v => 'bottom_' + v },
              { sw: 'pants', n: 'Color', tab: G.OPT.pantscol, hex: 1 },
            ],
      ),
  },
  shoes: {
    n: 'Shoes',
    parts: () =>
      [{ shopt: ['feet'], lbl: () => 'Yours from the shop' }].concat([
        { tiles: 'shoes', n: 'Style', opts: G.OPT.shoes, img: v => 'shoes_' + v },
        { sw: 'shoecol', n: 'Color', tab: G.OPT.shoecol },
      ]),
  },
  hats: {
    n: 'Hats',
    head: 1,
    parts: () => [
      {
        shopt: ['head', 'hair'],
        none: 1,
        lbl: sl => (sl === 'hair' ? 'Hair bows' : 'Hats'),
        empty: 'Hats you buy in the Shop show up here.',
      },
    ],
  },
  extras: {
    n: 'Extras',
    head: 1,
    parts: () => [
      {
        shopt: ['face', 'cheek', 'ears', 'neck', 'back'],
        none: 1,
        lbl: sl =>
          ({
            face: 'Glasses',
            cheek: 'Face',
            ears: 'Earrings',
            neck: 'Necklaces and scarves',
            back: 'Bags and wings',
          })[sl],
        empty: 'Glasses, earrings and more from the Shop show up here.',
      },
    ],
  },
};

// Character maker: the panel beside the figure
function panel() {
  const look = c3();
  let h = '';
  h += subTabs();
  for (const part of TABS[tab].parts()) {
    if (part.skinrow) h += skinRow();
    if (part.ready) h += readyTiles();
    if (part.host) {
      attempt(() => (h += window.makerPanel(part.host)));
    }
    if (part.note) h += `<p class="chnote">${part.note}</p>`;
    if (part.shopt) {
      const t = shopTiles(part.shopt, part.lbl, part.none);
      h += t || (part.empty ? `<p class="chnote">${part.empty}</p>` : '');
    }
    if (part.tiles)
      h +=
        `${part.n ? `<p class="chlbl">${part.n}</p>` : ''}<div class="chtiles maker-tiles${part.wide ? ' maker-hair' : ''}">` +
        part.opts
          .map(
            v =>
              `<button type="button" class="chtile maker-t ${(look[part.tiles] || (part.tiles === 'beard' ? 'none' : '')) === v && !(OFF[part.tiles] && wornIn(OFF[part.tiles])) ? 'on' : ''}" data-maker-k="${part.tiles}" data-maker-v="${v}" aria-label="${nice(v)}"><img src="${liveSrc(part.tiles, v) || TH + part.img(v) + '.png?v=5'}" alt="" loading="lazy" data-maker-live="${part.tiles}">${part.wide ? '' : `<span>${nice(v)}</span>`}</button>`,
          )
          .join('') +
        '</div>';
    if (part.sw)
      h +=
        `<p class="chlbl">${part.n}</p><div class="chsws">` +
        Object.keys(part.tab)
          .map(k => {
            const v = part.hex ? hex(part.tab, k) : k,
              on = part.hex ? String(look[part.sw] || '').toLowerCase() === v.toLowerCase() : look[part.sw] === k;
            return `<button type="button" class="chsw ${on ? 'on' : ''}" style="background:${hex(part.tab, k)}" data-maker-k="${part.sw}" data-maker-v="${v}" aria-label="${part.n} ${nice(k)}"></button>`;
          })
          .join('') +
        '</div>';
    if (part.chips)
      h +=
        `<p class="chlbl">${part.n}</p><div class="chtogs">` +
        part.opts
          .map(
            v =>
              `<button type="button" class="chchip ${(look[part.chips] || part.opts[0]) === v ? 'on' : ''}" data-maker-k="${part.chips}" data-maker-v="${v}">${nice(v)}</button>`,
          )
          .join('') +
        '</div>';

    if (part.tog)
      h +=
        '<div class="chtogs">' +
        part.tog
          .map(([k, n, on]) => {
            const is = !!look[k];
            return `<button type="button" class="chchip ${is ? 'on' : ''}" data-maker-tog="${k}">${n}</button>`;
          })
          .join('') +
        '</div>';
  }
  {
    const q = {
      hats: ['hat', 'hats'],
      extras: ['face', 'glasses and earrings'],
      top: ['top', 'tops'],
      bottom: ['top', 'bottoms'],
      shoes: ['shoe', 'shoes'],
    }[tab];
    if (q && window.Wallet && !window.skippedWelcome)
      h += `<button type="button" class="maker-shop" data-maker-shop="${q[0]}">See more ${q[1]} in the shop</button>`;
  }
  return h;
}

// Character maker: the pads that move and size a part of the face
const SV = p =>
  `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICO = {
  up: SV('<path d="M12 19V5M5 12l7-7 7 7"/>'),
  down: SV('<path d="M12 5v14M5 12l7 7 7-7"/>'),
  in: SV('<path d="M2 12h7M6 8l4 4-4 4M22 12h-7M18 8l-4 4 4 4"/>'),
  out: SV('<path d="M9 12H2M5 8l-4 4 4 4M15 12h7M19 8l4 4-4 4"/>'),
  big: SV('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'),
  small: SV('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'),
  rl: SV('<path d="M4 4v6h6"/><path d="M5 15a8 8 0 1 0 1.5-8.5L4 10"/>'),
  rr: SV('<path d="M20 4v6h-6"/><path d="M19 15a8 8 0 1 1-1.5-8.5L20 10"/>'),
};
const PART = { eyes: 'eyes', brows: 'brows', nose: 'nose', mouth: 'mouth' };
function moveKeys() {
  const pt = (TABS[tab].parts ? TABS[tab].parts() : []).find(x => x.mv);
  return pt ? pt.mv.map(x => x[0]) : null;
}
function pads() {
  const keys = G && moveKeys();
  if (!keys) return '';
  const look = c3(),
    button = (k, d, ic, n) => {
      const r = (G.FMR || {})[k] || 4,
        v = Math.round(+look[k] || 0),
        off = d < 0 ? v <= -r : v >= r;
      return `<button type="button" class="maker-pb" data-maker-pv="${k}" data-maker-d="${d}" ${off ? 'disabled' : ''} aria-label="${n}" title="${n}">${ICO[ic]}</button>`;
    };
  const key = keys.find(k => /Y$/.test(k)),
    kG = keys.find(k => /Gap$/.test(k)),
    kS = keys.find(k => /Size$/.test(k)),
    kR = keys.find(k => /Rot$/.test(k)),
    partName = PART[tab];
  const left = [
    key && button(key, 1, 'up', 'Move ' + partName + ' up'),
    key && button(key, -1, 'down', 'Move ' + partName + ' down'),
    kG && button(kG, -1, 'in', 'Move ' + partName + ' closer'),
    kG && button(kG, 1, 'out', 'Move ' + partName + ' apart'),
  ]
    .filter(Boolean)
    .join('');
  const right = [
    kS && button(kS, 1, 'big', 'Make ' + partName + ' bigger'),
    kS && button(kS, -1, 'small', 'Make ' + partName + ' smaller'),
    kR && button(kR, -1, 'rl', 'Tilt ' + partName + ' one way'),
    kR && button(kR, 1, 'rr', 'Tilt ' + partName + ' the other way'),
  ]
    .filter(Boolean)
    .join('');
  const moved = keys.some(k => Math.round(+look[k] || 0));
  return (
    `<div class="maker-pad m3padL">${left}</div><div class="maker-pad m3padR">${right}</div>` +
    (moved
      ? `<button type="button" class="maker-preset" data-maker-mvreset="${keys.join(',')}">Reset ${partName}</button>`
      : '')
  );
}
function hint() {
  const keys = G && moveKeys();
  return keys
    ? 'Drag the ' + PART[tab] + ' to move' + (keys.some(k => /Size$/.test(k)) ? ' · pinch to resize' : '')
    : 'Drag to turn';
}
function repads() {
  const element = document.querySelector('#chx.m3');
  if (!element) return;
  const makerPads = element.querySelector('.maker-pads');
  if (makerPads) makerPads.innerHTML = pads();
  const makerHint = element.querySelector('.maker-hint');
  if (makerHint) makerHint.textContent = hint();
  element.classList.toggle('maker-mvon', !!moveKeys());
}
function step(k, d) {
  const look = c3(),
    r = (G.FMR || {})[k] || 4,
    o = Math.round(+look[k] || 0),
    v = Math.max(-r, Math.min(r, o + d));
  if (v === o) return false;
  hist.push(snap());
  if (hist.length > 60) hist.shift();
  if (v) look[k] = v;
  else delete look[k];
  dirty();
  try {
    if (P && P.setLook) {
      P.setLook(G.look(lookCh(look)));
      pk = JSON.stringify(look) + wkey();
    } else rebuild();
  } catch (_) {
    rebuild();
  } // fast: re-shape the face in place
  repads();
  tapSound();
  return true;
}

// Character maker: hold a pad button to keep going
let hold = null;
const stopHold = () => {
  if (hold) {
    clearTimeout(hold.t);
    hold = null;
  }
};
document.addEventListener('pointerdown', event => {
  const button = event.target.closest && event.target.closest('#chx.m3 [data-maker-pv]');
  if (!button || button.disabled || !G) return;
  event.preventDefault();
  const k = button.dataset.makerPv,
    d = +button.dataset.makerD;
  stopHold();
  step(k, d);
  const go = ms => {
    hold = {
      t: setTimeout(() => {
        if (step(k, d)) go(170);
        else stopHold();
      }, ms),
    };
  };
  go(420);
});
for (const ev of ['pointerup', 'pointercancel', 'blur'])
  (ev === 'blur' ? window : document).addEventListener(ev, stopHold);

// Character maker: the figure on its stage
function html() {
  return `<div id="chx" class="m3"><div class="chstage maker-stage"><canvas class="maker-c" aria-label="Your character, drag to turn"></canvas><div class="maker-pads">${pads()}</div><button type="button" class="maker-back" data-maker-back="1" aria-label="See the back">${SV('<path d="M4 12a8 4 0 0 1 16 0"/><path d="M20 12a8 4 0 0 1-9 4"/><path d="M14 12.6L10.6 16l3.4 3.4"/>')}<span>See back</span></button><div class="chbtns"><button type="button" class="btn" data-maker-rand="1"><svg class="maker-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" opacity=".18"/><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8.5" cy="8.5" r="1.7" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/></svg>Random</button><button type="button" class="btn ghost" data-maker-undo="1" aria-label="Undo" disabled><svg class="maker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7L4.5 11.5 9 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 11.5h9.5a5 5 0 010 10H11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div><p class="maker-hint">${hint()}</p></div>
 
 <div class="chtabs maker-tabs" role="tablist">${groupTabs()}</div><div class="chpanel maker-panel">${panel()}</div><button type="button" class="maker-next" data-maker-next="1" hidden>Next</button></div>`;
}
function rebuild() {
  const look = c3(),
    k = JSON.stringify(look) + wkey();
  if (k === pk && P) return;
  pk = k;
  dress(lookCh(look));
}
const HALF_VIEW = Math.tan((15 * Math.PI) / 180); // the camera sees 30 degrees from top to bottom
function frame(dt) {
  const height = G.height,
    mv = !!moveKeys(),
    want = TABS[tab].head ? (mv ? 1.32 : 1) : 0;
  zoom += (want - zoom) * Math.min(1, dt * 6);
  if (mv && !drag) yaw += (0 - yaw) * Math.min(1, dt * 8); // moving face parts: face the player
  const fz = Math.max(0, zoom - 1) / 0.32,
    cy = height * (0.56 + 0.21 * zoom) - height * 0.085 * fz;
  let dist =
    height * (2.35 - 1.05 * zoom) * (1 - (window.shopFaceZoom ?? 0.055) * (1 - Math.min(1, zoom))); // a closer look at the face for moving its parts
  const far = 1 - Math.min(1, zoom),
    cy1 = cy + height * (window.shopFaceDrop || 0) * far,
    /* a tall hat stays in the picture: the whole figure steps back a little, its feet stay where they are */
    above = Math.max(0, highest() + 0.03 - (cy1 + dist * 0.9 * HALF_VIEW)) * far,
    cy2 = cy1 + above / 2;
  dist += above / 2 / HALF_VIEW;
  cam.position.set(0, cy2 + height * 0.04, dist);
  cam.lookAt(0, cy2, 0);
}
function loop(t) {
  raf = 0;
  const element = document.querySelector('#chx.m3 .maker-c');
  if (!element || !P) return;
  if (R.domElement !== element) return;
  const dt = Math.min(0.05, (t - (last || t)) / 1000);
  last = t;
  if (R.firstFrame) {
    R.firstFrame = 0;
    raf = -1;
    const go = () => {
      if (raf === -1) {
        raf = requestAnimationFrame(loop);
      }
    };
    try {
      const w = element.clientWidth | 0,
        h = element.clientHeight | 0;
      if (w && h) {
        R.setSize(w, h, false);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      }
      P.update(0);
      frame(0);
      setTimeout(() => {
        try {
          (R.compileAsync ? R.compileAsync(sc, cam) : Promise.resolve()).then(go, go);
        } catch (_) {
          go();
        }
      }, 0);
    } catch (_) {
      go();
    }
    return;
  }
  if (!drag) yaw += (Math.sin(t / 2600) * 0.25 - yaw) * 0; // stays where the player turned it
  if (yawT != null && !drag) {
    yaw += (yawT - yaw) * Math.min(1, dt * 7);
    if (Math.abs(yawT - yaw) < 0.01) {
      yaw = yawT;
      yawT = null;
    }
  }
  P.root.rotation.y = yaw;
  P.update(dt);
  frame(dt);
  const w = element.clientWidth | 0,
    h = element.clientHeight | 0;
  if (w && h && (element.width !== w * R.getPixelRatio() || element.height !== h * R.getPixelRatio())) {
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  R.render(sc, cam);
  raf = requestAnimationFrame(loop);
}
function stage() {
  const element = document.querySelector('#chx.m3 .maker-c');
  if (!element) return;
  const THREE = G.T;
  if (!R || R.domElement !== element) {
    if (R) attempt(() => R.dispose());
    R = new THREE.WebGLRenderer({ canvas: element, antialias: true, alpha: true });
    R.debug.checkShaderErrors = false;
    R.firstFrame = 1;
    R.outputColorSpace = THREE.SRGBColorSpace;
    R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  }
  if (!sc) {
    sc = new THREE.Scene();
    G.lights(sc);
    cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  }
  rebuild();
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(loop);
  }
  if (!element.dataset.m3) {
    element.dataset.m3 = 1;
    const pts = new Map();
    let pin = null;
    element.addEventListener('pointerdown', event => {
      pts.set(event.pointerId, [event.clientX, event.clientY]);
      element.setPointerCapture(event.pointerId);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pin = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1 };
        drag = null;
      } else ((yawT = null), (drag = { x: event.clientX, y: event.clientY, y0: yaw, ax: 0, ay: 0 }));
    });
    element.addEventListener('pointermove', event => {
      if (!pts.has(event.pointerId)) return;
      pts.set(event.pointerId, [event.clientX, event.clientY]);
      const keys = moveKeys();
      if (pin && pts.size === 2 && keys) {
        const key = keys.find(k => /Size$/.test(k));
        const [a, b] = [...pts.values()],
          distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (key) {
          if (distance > pin.d * 1.13) {
            step(key, 1);
            pin.d = distance;
          } else if (distance < pin.d / 1.13) {
            step(key, -1);
            pin.d = distance;
          }
        }
        return;
      }
      if (!drag) return;
      if (!keys) {
        yaw = drag.y0 + (event.clientX - drag.x) * 0.012;
        return;
      }
      const key = keys.find(k => /Y$/.test(k)),
        kG = keys.find(k => /Gap$/.test(k)),
        S = 16; // one step per 16 px of finger travel
      const dy = drag.y - event.clientY,
        dx = event.clientX - drag.x;
      if (key)
        while (Math.abs(dy - drag.ay) >= S) {
          const s = Math.sign(dy - drag.ay);
          drag.ay += s * S;
          step(key, s);
        }
      if (kG)
        while (Math.abs(dx - drag.ax) >= S) {
          const s = Math.sign(dx - drag.ax);
          drag.ax += s * S;
          step(kG, s * (drag.x < element.getBoundingClientRect().left + element.clientWidth / 2 ? -1 : 1));
        }
    }); // pull away from the middle = apart
    const onRelease = event => {
      pts.delete(event.pointerId);
      if (pts.size < 2) pin = null;
      if (!pts.size) drag = null;
      backLbl();
    };
    element.addEventListener('pointerup', onRelease);
    element.addEventListener('pointercancel', onRelease);
  }
}
function sticky() {
  const element = document.querySelector('#chx.m3');
  if (!element) return;
  element.classList.toggle('maker-hd', !!TABS[tab].head);
  let t = 0;
  for (const e of document.elementsFromPoint(innerWidth / 2, 3)) {
    if (element.contains(e)) continue;
    const style = getComputedStyle(e),
      rect = e.getBoundingClientRect();
    if ((style.position === 'sticky' || style.position === 'fixed') && rect.top <= 3 && rect.height < innerHeight / 3)
      t = Math.max(t, rect.bottom);
  }
  element.style.setProperty('--maker-top', Math.round(t) + 'px');
}

// Character maker: choose something, and keep it
function repanel() {
  morph();
  sticky();
  repads();
  fillSnaps();
  afterPanel();
}
function dirty() {
  E().dirty = true;
  const element = document.querySelector('[data-act=ch-save]');
  if (element) {
    element.disabled = false;
    element.textContent = 'Save';
  }
}
function set(k, v) {
  const look = c3();
  hist.push(snap());
  if (hist.length > 60) hist.shift();
  look[k] = v;
  dirty();
  if (OFF[k] && wornIn(OFF[k])) {
    const d = E().d;
    d.shop.wear = Object.assign({}, d.shop.wear, { ['w-' + OFF[k]]: '' });
  }
  rebuild();
  repanel();
  tapSound();
}
function rand() {
  hist.push(snap());
  randLook(c3());
  dirty();
  rebuild();
  repanel();
  hello();
}

// Character maker: taps
document.addEventListener('click', event => {
  const button = event.target.closest && event.target.closest('#chx.m3 button');
  if (!button || !G) return;
  const dataset = button.dataset;
  if (dataset.makerTab) {
    goTab(dataset.makerTab);
    return;
  }
  if (dataset.makerNext) {
    goNext();
    return;
  }
  if (dataset.makerBack) {
    yawT = Math.abs(yaw) > 1.5 ? 0 : Math.PI;
    backLbl();
    return;
  }
  if (dataset.makerReady) {
    wearReady(+dataset.makerReady);
    return;
  }
  if (dataset.makerK) {
    set(dataset.makerK, dataset.makerV);
    return;
  }
  if (dataset.makerW) {
    wearSet(dataset.makerW, dataset.makerWid);
    return;
  }
  if (dataset.makerTog) {
    const look = c3(),
      t = { blush: [0.45, 0], lashes: [true, false] }[dataset.makerTog];
    set(dataset.makerTog, look[dataset.makerTog] ? t[1] : t[0]);
    return;
  }
  if (dataset.makerPv) {
    if (event.detail === 0) step(dataset.makerPv, +dataset.makerD);
    return;
  }
  if (dataset.makerMv) {
    const look = c3(),
      r = (G.FMR || {})[dataset.makerMv] || 4,
      v = Math.max(-r, Math.min(r, Math.round(+look[dataset.makerMv] || 0) + +dataset.makerD));
    set(dataset.makerMv, v);
    return;
  }
  if (dataset.makerMvreset) {
    const look = c3();
    hist.push(snap());
    for (const k of dataset.makerMvreset.split(',')) delete look[k];
    dirty();
    rebuild();
    repanel();
    repads();
    return;
  }
  if (dataset.makerRand) {
    rand();
    return;
  }
  if (dataset.makerUndo) {
    undo();
  }
});

// Character maker: what other files may ask for
window.CharacterModel = {
  load,
  can: () => can && !off,
  ready: () => !!G, // 3D maker usable now (module loaded)
  open(d) {
    d = d || E().d;
    if (d && d === openD) return;
    openD = E().d = d;
    tab = d.c3 ? 'hair' : 'looks';
    hist = [];
    yaw = 0;
    yawT = null;
    pk = '';
    if (G) c3();
  }, // start editing a look (old 2D looks get their 3D translation)
  html: () => (G ? html() : ''),
  paint() {
    if (G) {
      c3();
      stage();
      sticky();
      if (TABS[tab].host) repanel();
      fillSnaps();
      afterPanel();
    }
  },
  col(c) {
    if (!G || !E().d) return;
    const look = c3(),
      O = G.OPT.topcol;
    let best = null,
      nearest = 1e9;
    const rgb = h => {
        const n = parseInt(String(h).replace('#', ''), 16) || 0;
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      },
      a = rgb(c);
    for (const k in O) {
      const q = rgb(O[k]),
        dd = (a[0] - q[0]) ** 2 + (a[1] - q[1]) ** 2 + (a[2] - q[2]) ** 2;
      if (dd < nearest) {
        nearest = dd;
        best = k;
      }
    }
    if (best) {
      look.topcol = best;
      rebuild();
      repanel();
    }
  },
  close() {
    liveStop();
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (P) {
      attempt(() => P.dispose());
      attempt(() => G.people.delete(P));
    }
    P = null;
    pk = '';
  },
};

addStyles(`
/* Character maker: the look */
#chx.m3 .maker-stage {
  position: relative;
  height: min(46vh, 380px);
  transition: height 0.25s;
  border-radius: 20px;
  background: radial-gradient(120% 90% at 50% 20%, #fff 0, #eef1f7 60%, #dce2ee 100%);
  overflow: hidden;
  touch-action: none;
}
#chx.m3.maker-hd .maker-stage {
  position: sticky;
  top: var(--maker-top, 0px);
  z-index: 3;
  height: min(32vh, 250px);
  border-radius: 0 0 20px 20px;
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.12);
} /* face tabs: face stays in view while moving parts */
html.dark #chx.m3 .maker-stage {
  background: radial-gradient(120% 90% at 50% 20%, #3a3d4a 0, #24252c 70%);
}
#chx.m3 .maker-c {
  width: 100%;
  height: 100%;
  display: block;
  cursor: grab;
}
#chx.m3 .maker-hint {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 8px;
  margin: 0;
  text-align: center;
  font: 700 12px var(--display, system-ui);
  opacity: 0.45;
  pointer-events: none;
}
#chx.m3 .maker-tabs {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 2px 0;
}
#chx.m3 .maker-tiles {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
#chx.m3 .maker-tiles.maker-hair {
  grid-template-columns: repeat(3, 1fr);
}
#chx.m3 .maker-t {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4px;
  gap: 2px;
  aspect-ratio: auto;
  height: auto;
  min-height: 0;
}
#chx.m3 .chlbl {
  margin-top: 14px;
}
#chx.m3 .maker-t img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 10px;
  background: #e9edf4;
}
#chx.m3 .maker-t .maker-none {
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 10px;
  background: #e9edf4;
  font-size: 26px;
  opacity: 0.5;
}
#chx.m3 .maker-t[data-maker-wid] img {
  background: #fff1f6;
}
#chx.m3 .maker-t img:not([src]) {
  opacity: 0;
}
#chx.m3 .maker-t span {
  font: 800 11px var(--display, system-ui);
  line-height: 1.1;
  text-align: center;
}
#chx.m3 .maker-mv {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
#chx.m3 .maker-mvr {
  display: grid;
  grid-template-columns: 1fr 52px 34px 52px;
  align-items: center;
  gap: 6px;
}
#chx.m3 .maker-mvn {
  font: 800 13px var(--display, system-ui);
}
#chx.m3 .maker-mvv {
  text-align: center;
  font: 800 13px var(--display, system-ui);
  opacity: 0.7;
}
#chx.m3 .maker-mvb {
  min-height: 40px;
  justify-content: center;
  font-size: 16px;
  padding: 0;
}
#chx.m3 .maker-mvb[disabled] {
  opacity: 0.35;
}
#chx.m3 .maker-mvreset {
  align-self: flex-start;
  margin-top: 2px;
}
#chx.m3 .maker-pads {
  display: none;
}
#chx.m3.maker-mvon .maker-pads {
  display: block;
}
#chx.m3 .maker-pad {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 2;
}
#chx.m3 .m3padL {
  left: 10px;
}
#chx.m3 .m3padR {
  right: 10px;
}
#chx.m3 .maker-pb {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 0;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.92);
  color: #1b1d29;
  box-shadow:
    0 2px 8px rgba(20, 24, 40, 0.18),
    inset 0 -2px 0 rgba(20, 24, 40, 0.08);
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  padding: 0;
}
#chx.m3 .maker-pb:active {
  transform: scale(0.92);
  background: #fff;
}
#chx.m3 .maker-pb[disabled] {
  opacity: 0.3;
}
html.dark #chx.m3 .maker-pb {
  background: rgba(58, 61, 74, 0.92);
  color: #fff;
}
#chx.m3 .maker-preset {
  position: absolute;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  border: 0;
  border-radius: 999px;
  padding: 6px 12px;
  font: 800 12px var(--display, system-ui);
  background: rgba(255, 255, 255, 0.92);
  color: #1b1d29;
  box-shadow: 0 2px 6px rgba(20, 24, 40, 0.15);
}
#chx.m3.maker-mvon.maker-hd .maker-stage {
  height: min(40vh, 300px);
}
#chx.m3.maker-mvon .maker-hint {
  opacity: 1;
  left: 50%;
  right: auto;
  transform: translateX(-50%);
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.88);
  color: #1b1d29;
  border-radius: 999px;
  padding: 4px 10px;
  bottom: 6px;
}
html.dark #chx.m3.maker-mvon .maker-hint {
  background: rgba(36, 37, 44, 0.88);
  color: #fff;
}

/* the little drawings in front of Random and Undo */
#chx.m3 .maker-icon {
  width: 17px;
  height: 17px;
  vertical-align: -3px;
  margin-right: 5px;
}
`);
addStyles(`
/* Character maker: the stage, the tabs and the groups */
#chx.m3 .maker-stage {
  position: sticky;
  top: var(--maker-top, 0px);
  z-index: 3;
  height: min(38vh, 325px);
}
#chx.m3 {
  gap: 8px;
}
#chx.m3 .maker-panel {
  gap: 10px;
}
#chx.m3 .maker-panel .chlbl {
  margin: 4px 0 0;
}
#chx.m3 .chtabs.maker-tabs {
  display: flex !important;
  gap: 6px !important;
  overflow: visible !important;
  padding: 4px 0 10px !important;
}
#chx.m3 .chtabs.maker-tabs .chtab {
  flex: 1 1 0 !important;
  width: auto !important;
  min-width: 0 !important;
  height: 62px !important;
  border-radius: 18px !important;
  font-size: 12.5px !important;
  gap: 3px !important;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
#chx.m3 .maker-tabs svg.tab-icon {
  width: 24px;
  height: 24px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
#chx.m3 .maker-sub {
  display: flex;
  gap: 4px;
  padding: 4px;
  margin: 0 0 4px;
  border-radius: 999px;
  background: #fce6ef;
}
#chx.m3 .maker-subt {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 40px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #2a2d3a;
  font:
    600 14px Fredoka,
    ui-rounded,
    system-ui,
    sans-serif;
  padding: 0 8px;
  white-space: nowrap;
}
@media (max-width: 430px) {
  #chx.m3 .maker-sub {
    gap: 0;
  }
  #chx.m3 .maker-subt {
    flex: 1 0 auto;
    padding: 0 4px;
  }
}
@media (max-width: 374px) {
  #chx.m3 .maker-subt {
    padding: 0 3px;
    font-size: 12px;
  }
}
#chx.m3 .maker-subt.on {
  background: #fff;
  color: #c2337a;
  box-shadow: 0 1px 4px rgba(176, 74, 122, 0.25);
}
html.dark #chx.m3 .maker-sub {
  background: #33262e;
}
html.dark #chx.m3 .maker-subt {
  color: #f4eef6;
}
html.dark #chx.m3 .maker-subt.on {
  background: #f2559a;
  color: #fff;
}
#chx.m3 .maker-stage .chbtns {
  position: absolute;
  left: 10px;
  bottom: 10px;
  z-index: 2;
  display: flex;
  gap: 6px;
  margin: 0 !important;
}
#chx.m3 .maker-stage .chbtns .btn {
  flex: none !important;
  width: auto !important;
  min-width: 0;
  min-height: 40px !important;
  height: 40px !important;
  padding: 0 12px 0 10px !important;
  font:
    600 13px Fredoka,
    ui-rounded,
    system-ui,
    sans-serif !important;
  border-radius: 999px !important;
  margin: 0 !important;
  box-shadow: 0 2px 8px rgba(20, 24, 40, 0.16) !important;
}
#chx.m3 .maker-stage .chbtns [data-maker-undo] {
  width: 40px !important;
  padding: 0 !important;
  display: grid;
  place-items: center;
  font-size: 19px !important;
}
#chx.m3 .maker-stage .chbtns [data-maker-undo] svg {
  margin: 0 !important;
}
#chx.m3 .maker-next {
  align-self: stretch;
  min-height: 52px;
  border: 0;
  border-radius: 29px;
  background: #fff;
  color: #c2337a;
  box-shadow:
    inset 0 0 0 2px #f2559a,
    0 6px 16px rgba(194, 51, 122, 0.16);
  font:
    700 18px Fredoka,
    ui-rounded,
    system-ui,
    sans-serif;
  cursor: pointer;
  white-space: nowrap;
}
#chx.m3 .maker-next[hidden] {
  display: none;
}
#chx.m3 .maker-next:active {
  transform: translateY(2px);
}
html.dark #chx.m3 .maker-next {
  background: #24262e;
  color: #ff9cc6;
}
@media not all and (orientation: landscape) and (max-height: 620px) {
  html.maker-nx .maker-done {
    left: calc(50% + 5px) !important;
    right: 16px !important;
    max-width: 255px !important;
    margin: 0 !important;
  }
  body:has(.maker-done) #chx.m3 .maker-next {
    position: fixed;
    right: calc(50% + 5px);
    left: 16px;
    bottom: calc(14px + env(safe-area-inset-bottom, 0px));
    z-index: 59;
    height: 58px;
    max-width: 255px;
    margin-left: auto;
  }
}
@media (orientation: landscape) and (max-height: 620px) {
  #chx.m3 .maker-next {
    grid-column: 2;
    grid-row: 4;
    margin-top: 8px;
  }
  #chx.m3 > .chstage {
    grid-row: 1/5;
  }
  #chx.m3 .maker-panel {
    padding-bottom: 16px !important;
  }
}
#chx.m3 .maker-skins {
  display: flex !important;
  flex-wrap: nowrap !important;
  overflow-x: auto;
  gap: 8px;
  padding: 4px 2px 8px;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
#chx.m3 .maker-skins::-webkit-scrollbar {
  display: none;
}
#chx.m3 .maker-skins .chsw {
  flex: none !important;
  width: 44px !important;
  height: 44px !important;
}
#chx.m3 .maker-back {
  position: absolute;
  right: 10px;
  bottom: 10px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 5px;
  min-height: 40px;
  border: 0;
  border-radius: 999px;
  padding: 0 13px 0 10px;
  background: rgba(255, 255, 255, 0.92);
  color: #2a2d3a;
  font:
    600 13px Fredoka,
    ui-rounded,
    system-ui,
    sans-serif;
  box-shadow: 0 2px 8px rgba(20, 24, 40, 0.16);
}
#chx.m3.maker-mvon .maker-back {
  display: none;
}
html.dark #chx.m3 .maker-back {
  background: rgba(58, 61, 74, 0.92);
  color: #fff;
}
#chx.m3.maker-busy .maker-c {
  opacity: 0.55;
}
#chx.m3 .maker-c {
  transition: opacity 0.15s;
}
#chx.m3.maker-mvon .maker-stage .chbtns {
  left: 50%;
  transform: translateX(-50%);
}
#chx.m3.maker-mvon .maker-stage .chbtns [data-maker-rand] {
  display: none;
}
html.dark #chx.m3 .maker-back span {
  color: #fff !important;
}
#chx.m3 .maker-stage {
  background: radial-gradient(circle at 50% 30%, #fff 0, #ffe3ee 72%);
}
html.dark #chx.m3 .maker-stage {
  background: radial-gradient(circle at 50% 30%, #34353f 0, #1f2026 72%);
}
#chx.m3 .maker-tabs .chtab:not(.on) {
  color: #2a2d3a;
}
html.dark #chx.m3 .maker-tabs .chtab:not(.on) {
  color: #f4f4f7;
}
`);
// Character maker: gets the 3D files early when there is time
window.CharacterModel.warm = load;
if (!document.documentElement.classList.contains('ph')) load();

})();
