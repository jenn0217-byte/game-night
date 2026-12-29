/* Made by tools/build.js from src/games/gn3d. Change it there. */
// The 3D characters: where the models are
/*
 * The body (one real skin, helper bones, correctives baked into the clips), every maker outfit
 *    (tops, dresses, skirts, shoes), hair styles as separate small files in /char/hair/ (placeholders
 *    until the hair thread finishes:
 *    new files drop in, nothing else changes). Clip names unchanged, plus hit_head/hit_body; punches
 *    carry the cartoon arm stretch.
 *    every player's own 3D character, shared by the TV and the phone (one system).
 *    Body = one shared body + the character-maker part library (eyes, noses, mouths, brows, tops,
 *    colours),
 *    exported from Blender to /char/body.glb (+ body.json: clips, morphs, options).
 *    Same API as the stand-in , so the game hooks in gn3dgames.js keep working:
 *     const G = await (await import('/games/gn3d.js')).init();
 *     const p = G.make(char); scene.add(p.root); p.play('bowl', { release, done }); each frame
 *     G.tick(dt)
 *     G.look(char) -> the 3D look; G.snapshot(char, o) -> canvas; G.portrait(char) -> dataURL
 *    Saved characters are never rewritten: look() READS the 2D fields (+ c.c3 when the 3D maker saves
 *    its own choices).
 */
import { BEARDS, setBeard } from './gnbeard.js';
import { SHARED as MOVES, isWaiting, ready as readyMove, readyWhenIdle } from './gnmoves.js';
const R0 = (typeof window !== 'undefined' && window.models3dRoot) || '/'; // the phone app serves everything from./c3d/
let V = R0 + 'vendor/',
  BASE = R0 + 'char/body12.glb?v=1',
  META = R0 + 'char/body12.json?v=1',
  HAIRD = R0 + 'char/hair/';
let HAIRS = [],
  hairGl = new Map();
let T,
  Loader,
  SK,
  ready,
  A = null,
  meta = null,
  people = new Set(),
  prR = null,
  prCache = new Map();

// The 3D characters: what the character maker can choose, in the names of the 3D parts
/* the maker's options; colours are hex without # */
const OPT = {
  eyes: ['round', 'big', 'almond', 'sleepy', 'small', 'droopy', 'cat', 'wide'],
  noses: ['button', 'dot', 'pointed', 'upturned', 'potato', 'wide', 'long', 'hooked'],
  mouths: ['smile', 'grin', 'happy', 'small', 'straight', 'smirk', 'oh'],
  beards: BEARDS,
  brows: ['default', 'thin', 'thick', 'straight', 'arched', 'angry', 'worried', 'short'],
  tops: ['hoodie', 'zip_hoodie', 'sweater', 'tshirt', 'tank', 'dress', 'long_dress'],
  bottoms: ['jeans', 'skirt', 'long_skirt'],
  shoes: ['sneakers', 'high_tops', 'boots', 'flats'],
  patterns: ['plain', 'stripes', 'two_tone'],
  legs: { bare: null, black_tights: '2A2A30', white_tights: 'EDEDE8', pink_tights: 'F0A0C4', gray_tights: '8C929C' },
  shoecol: {
    navy: '2B3A78',
    white: 'F2F2EE',
    black: '2A2A30',
    red: 'D94848',
    pink: 'E7478F',
    purple: '8E63D2',
    teal: '2FA39A',
    yellow: 'F2C641',
    brown: '7A4A2C',
    tan: 'C49A6C',
    gray: '8C929C',
    green: '4E9A4A',
  },
  pantscol: {
    denim: '2F3D63',
    light_denim: '3B6E9E',
    sky: '7FB8E6',
    black: '1E2233',
    gray: '6B7189',
    brown: '8B5A3C',
    khaki: 'C9B79C',
    pink: 'FF8FB8',
    green: '2DBE8C',
    red: 'C9302C',
  },
  hairstyles: [], // filled from /char/hair/hair.json
  skins: {
    porcelain: 'FCE3D6',
    ivory: 'F9E2C8',
    fair: 'F8D2B8',
    rosy_fair: 'F6C6B4',
    peach: 'FCB585',
    rosy: 'F2B39A',
    light_tan: 'EFB88C',
    sand: 'E8BE95',
    beige: 'E3A574',
    warm_beige: 'DDA07A',
    golden: 'D69A62',
    honey: 'CF9157',
    olive: 'C49A6C',
    cool_olive: 'B89A72',
    tan: 'BE7D4E',
    amber: 'B5733F',
    caramel: 'A8693F',
    bronze: '9A5E38',
    brown: '8D5530',
    mocha: '80502F',
    chestnut: '74452B',
    cocoa: '66402A',
    deep: '5A3521',
    espresso: '4B2C1E',
    ebony: '3F2519',
    deep_ebony: '33201A',
  },
  eyecol: { brown: '8E5530', dark: '4A2A1A', hazel: '8C7838', green: '4F8C4C', blue: '4C82BE', gray: '7E8C98' },
  haircol: {
    jet: '161214',
    black: '2B2522',
    soft_black: '3A302B',
    espresso: '3A2418',
    darkbrown: '4A2E1E',
    chestnut: '6B3E26',
    brown: '7A4A2A',
    ash_brown: '7D6A58',
    lightbrown: 'A36B40',
    caramel: 'B07A45',
    honey: 'C99A5B',
    auburn: '8C3B22',
    copper: 'B5532A',
    red: 'B3362A',
    burgundy: '6E1F2E',
    ginger: 'C9672F',
    strawberry: 'E3A27A',
    golden: 'E0B860',
    blonde: 'D9B46E',
    ash_blonde: 'C9BA97',
    platinum: 'EDE0BE',
    silver: 'C8CACC',
    gray: 'A9A9AB',
    white: 'F1EFEA',
    pink: 'E58BB2',
    hot_pink: 'E8478F',
    lavender: 'B59ADB',
    purple: '8E63D2',
    navy: '2E3E7E',
    blue: '4F7FD8',
    teal: '2B9AA0',
    mint: '7FCFB0',
    green: '3E9A54',
    orange: 'E07B2A',
  },
  topcol: {
    gray: 'B9C0CA',
    white: 'F2F2EE',
    black: '3A3A44',
    navy: '2E3E6E',
    red: 'D94848',
    maroon: '7E2638',
    pink: 'E7478F',
    light_pink: 'F5A9C8',
    orange: 'F08A3A',
    yellow: 'F2C641',
    mint: '8FDCC0',
    green: '4FB06A',
    olive: '7B8446',
    teal: '2B9AA0',
    sky: '7CC3EE',
    blue: '4F86D8',
    lavender: 'B9A3E8',
    purple: '8E63D2',
    brown: '8A5A3C',
    tan: 'D9BE96',
  },
};
const FMR = {
  fEyeY: 4,
  fEyeGap: 4,
  fEyeSize: 2,
  fEyeRot: 2,
  fBrowY: 6,
  fBrowGap: 4,
  fBrowSize: 4,
  fBrowRot: 4,
  fNoseY: 5,
  fNoseSize: 4,
  fMouthY: 5,
  fMouthSize: 4,
};
const PLAIN = {
  eyes: 'round',
  nose: 'button',
  mouth: 'smile',
  brows: 'default',
  lashes: false,
  skin: 'peach',
  eye: 'brown',
  hair: 'darkbrown',
  top: 'hoodie',
  topcol: 'gray',
  pattern: 'plain',
  blush: 0.45,
  hairstyle: 'pLongStraight',
  bottom: 'jeans',
  shoes: 'sneakers',
  shoecol: 'white',
  legs: 'bare',
};
/* the 2D maker's hair shapes (ch.js HB_N) -> nearest 3D style; a missing style falls back to the first one in hair.json */
const HB2 = [
  'nimxxShort',
  'toigobluntbob',
  'upLayeredFlip',
  'pLongStraight',
  'upLongWavyBangs',
  'zepBratzCurls',
  'whiteBun',
  'pWavyBuns',
  'vHighPony',
  'culturalibrehair01',
  'vBobBuns',
  'elvsdoublemhbraid',
  'creBeatriceCurls',
  'midD2',
  'elvsfrenchbraidvariation',
  'elvsmaxwellhair',
];
const TOP2 = [
  'tshirt',
  'hoodie',
  'tshirt',
  'sweater',
  'tshirt',
  'tshirt',
  'dress',
  'zip_hoodie',
  'sweater',
  'sweater',
  'sweater',
  'sweater',
  'hoodie',
  'sweater',
  'long_dress',
  'sweater',
]; // the first maker's tops, in its order
const BOT2 = ['jeans', 'skirt', 'long_skirt'];
/* the 2D maker's palettes (ch.js), used only to translate an existing 2D character into the nearest 3D choice */
const SKIN2 = [
  '#FFEFE4',
  '#FDE2CF',
  '#F7D2B3',
  '#F0C29C',
  '#EDB98A',
  '#DFA676',
  '#D09060',
  '#BC7B4F',
  '#A06640',
  '#8E5A39',
  '#6A3E26',
  '#472A19',
];
const HAIR2 = [
  '#1F1A17',
  '#3A2418',
  '#4A2E1F',
  '#7B4A2A',
  '#9B5B32',
  '#B5763C',
  '#E0B46A',
  '#F3DD9A',
  '#C2452D',
  '#E2683A',
  '#A3A3A8',
  '#F4F4F4',
  '#EE73AC',
  '#B04A8C',
  '#7064E0',
  '#36A7C9',
  '#2DBE8C',
];
const EYE2 = ['#3B2A20', '#6B4A2B', '#9A6A3A', '#2E6DA4', '#5BA6D8', '#4E8F5A', '#7A8A99', '#8A5BB8', '#C0392B'];
const CLOTH2 = [
  '#FF4F8B',
  '#FF8FB8',
  '#C9302C',
  '#FF7A3D',
  '#FFC93C',
  '#2DBE8C',
  '#0E8F6E',
  '#7FB8E6',
  '#3D7BFF',
  '#2F3D63',
  '#8B5CF6',
  '#C3A6FF',
  '#8B5A3C',
  '#E8D9C0',
  '#F4F4F4',
  '#6B7189',
  '#1E2233',
];
const PANTS2 = [
  '#2F3D63',
  '#3B6E9E',
  '#7FB8E6',
  '#1E2233',
  '#6B7189',
  '#8B5A3C',
  '#C9B79C',
  '#FF8FB8',
  '#2DBE8C',
  '#C9302C',
];
const rgb = h => {
  h = String(h || '').replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, c => c + c) : h, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const near = (hex, tab) => {
  const a = rgb(hex);
  let best = null,
    bd = 1e9;
  for (const k in tab) {
    const b = rgb(tab[k]),
      d = (a[0] - b[0]) ** 2 * 0.3 + (a[1] - b[1]) ** 2 * 0.59 + (a[2] - b[2]) ** 2 * 0.11;
    if (d < bd) {
      bd = d;
      best = k;
    }
  }
  return best;
};
const idx = (arr, i) => (typeof i === 'number' && i >= 0 && i < arr.length ? arr[i] : null);
const pickOpt = (list, v, i) => (list.includes(v) ? v : typeof i === 'number' && i >= 0 ? list[i % list.length] : null);

// The 3D characters: turns what a player chose into parts and colors
/*
 * Saved character -> 3D look (read only). c.c3 holds 3D maker choices by option name; missing =
 * translated from the 2D fields.
 */
export function look(c) {
  c = c || {};
  const x = c.c3 || {},
    L = Object.assign({}, PLAIN);
  const s2 = idx(SKIN2, c.skin);
  if (s2) L.skin = near(s2, OPT.skins);
  const h2 = idx(HAIR2, c.hc);
  if (h2) L.hair = near(h2, OPT.haircol);
  const e2 = idx(EYE2, c.ec);
  if (e2) L.eye = near(e2, OPT.eyecol);
  const t2 = c.tcx || idx(CLOTH2, c.tc);
  if (t2) L.topcol = near(t2, OPT.topcol);
  L.eyes = pickOpt(OPT.eyes, null, c.eye) || L.eyes;
  L.nose = pickOpt(OPT.noses, null, c.nose) || L.nose;
  L.mouth = pickOpt(OPT.mouths, null, c.mouth) || L.mouth;
  L.brows = pickOpt(OPT.brows, null, c.brow) || L.brows;
  if (typeof c.lash === 'number' ? c.lash > 0 : !!c.lashes) L.lashes = true;
  L.pants = idx(PANTS2, c.pc) || '#2F3D63';
  const hb = idx(HB2, c.hb);
  if (hb) L.hairstyle = hb;
  if (typeof c.top === 'number' && TOP2[c.top]) L.top = TOP2[c.top]; // a shirt stays a shirt
  if (typeof c.bot === 'number') L.bottom = BOT2[c.bot % 3] || 'jeans';
  for (const k in x) if (x[k] != null) L[k] = x[k];
  if (!Array.isArray(L.wear)) {
    const w = wearOf(c);
    if (w.length) L.wear = w;
    else delete L.wear;
  }
  for (const of of (L.wear || [])
    .filter(w => OUTFIT[w.id])
    .sort((a, b) => (OUTFIT[a.id].top ? 0 : 1) - (OUTFIT[b.id].top ? 0 : 1))) {
    const O = OUTFIT[of.id];
    Object.assign(L, O);
    if (of.color) {
      if (O.top) {
        L.topHex = of.color;
        if (O.pants) L.pants = of.color;
      } else L.pants = of.color;
    }
  }
  return L;
}

// The 3D characters: which model each piece of clothes is
/* shop item id -> 3D wearable (games/gnwear.js + /wear/*.glb) */
const WMAP = {
  'w-cap': 'cap',
  'w-bow': 'bow',
  'w-glr': 'glasses_round',
  'w-glh': 'glasses_heart',
  'w-gla': 'glasses_aviator',
  'w-hoops': 'hoops',
  'w-stars': 'star_earrings',
  'w-pack': 'backpack',
  'h-party': 'party_hat',
  'h-bunny': 'bunny_ears',
  'h-chef': 'chef_hat',
  'h-phones': 'headphones',
};
Object.assign(WMAP, {
  'h-deer': 'antlers',
  'h-pirate': 'pirate_hat',
  'h-tiara': 'tiara',
  'w-crown': 'crown',
  'h-wizard': 'wizard_hat',
  's-hi': 'high_tops',
  's-rain': 'rain_boots',
  's-snow': 'snow_boots',
  's-cowboy': 'cowboy_boots',
  's-lite': 'light_sneakers',
  'w-skates': 'roller_skates',
  'w-plat': 'platform_sneakers',
  'w-slides': 'fluffy_slides',
}); // set 2
Object.assign(WMAP, {
  's-elf': 'elf_shoes',
  's-bunny': 'bunny_slippers',
  's-skate': 'ice_skates',
  's-gold': 'gold_sneakers',
  'o-ugly': 'holiday_sweater',
  'o-pj': 'pajamas',
  'o-chef': 'chef_coat',
  'o-puff': 'puffer',
  'o-hero': 'superhero',
  'w-denim': 'denim_jacket',
  'w-moto': 'moto_jacket',
  'w-tee': 'graphic_tee',
}); // set 3
const OUTFIT = {
  holiday_sweater: { top: 'sweater', topHex: '#D8343F' },
  pajamas: { top: 'sweater', topHex: '#F5A9C8', bottom: 'jeans', pants: '#F5A9C8' },
  chef_coat: { top: 'sweater', topHex: '#F7F5F0' },
  puffer: { top: 'hoodie', topHex: '#8E63D2' },
  superhero: { top: 'sweater', topHex: '#D32F2F', bottom: 'jeans', pants: '#2347A8' },
  denim_jacket: { top: 'sweater', topHex: '#4F7FB8' },
  moto_jacket: { top: 'sweater', topHex: '#2B2A30' },
  graphic_tee: { top: 'tshirt', topHex: '#1E1E24' },
  party_dress: { top: 'dress', topHex: '#E7478F' },
  pleated_skirt: { bottom: 'skirt', pants: '#2E3E6E' },
  mini_jean: { bottom: 'skirt', pants: '#4F7DB8' },
  mini_lace: { bottom: 'skirt', pants: '#F7F2EC' },
  mini_tennis: { bottom: 'skirt', pants: '#F6F6F8' },
  mini_leather: { bottom: 'skirt', pants: '#26262B' },
  mini_wrap: { bottom: 'skirt', pants: '#C94F6D' },
  mini_cargo: { bottom: 'skirt', pants: '#A89466' },
  mini_tier: { bottom: 'skirt', pants: '#F29BB8' },
  mini_sequin: { bottom: 'skirt', pants: '#C9A0F0' },
  mini_leopard: { bottom: 'skirt', pants: '#D9A35B' },
  baggy_jeans: { bottom: 'jeans', pants: '#7FA3CC' },
  flare_leggings: { bottom: 'jeans', pants: '#26262C' },
}; // an outfit replaces the top while worn
Object.assign(WMAP, {
  'w-sun': 'sun_hat',
  'w-beret': 'beret',
  'w-flcr': 'flower_crown',
  'w-cat': 'cat_ears',
  'w-cowb': 'cowboy_hat',
  'w-bclip': 'butterfly_clips',
  'w-glst': 'glasses_star',
  'w-glct': 'glasses_cateye',
  'w-hearts': 'heart_earrings',
  'w-wings': 'butterfly_wings',
  'w-pearl': 'pearl_necklace',
  'w-locket': 'heart_locket',
  'w-scarf': 'cozy_scarf',
  'w-vars': 'varsity_jacket',
  'w-socc': 'soccer_jersey',
  'w-strp': 'striped_tee',
  'w-tied': 'tiedye_tee',
  'w-hswt': 'heart_sweater',
  'w-fldr': 'flower_dress',
  'w-dotd': 'dotty_dress',
  'w-mary': 'mary_janes',
  'w-comb': 'combat_boots',
  'w-hsnk': 'heart_sneakers',
});
Object.assign(OUTFIT, {
  varsity_jacket: { top: 'sweater', topHex: '#2F4FA8', nc: 1, fab: 1, rib: 1 },
  soccer_jersey: { top: 'tshirt', topHex: '#E4344A' },
  striped_tee: { top: 'tshirt', topHex: '#2F66B8' },
  tiedye_tee: { top: 'tshirt', topHex: '#FF8CC6' },
  heart_sweater: { top: 'sweater', topHex: '#EE86B0' },
  flower_dress: { top: 'dress', topHex: '#6FB7E0' },
  dotty_dress: { top: 'dress', topHex: '#D9364A' },
});
// nc: the knitted roll neck is left off (the jacket brings its own collar); fab: which cloth
Object.assign(OUTFIT.chef_coat, { nc: 1, fab: 6 });
Object.assign(OUTFIT.denim_jacket, { nc: 1, fab: 4 });
Object.assign(OUTFIT.moto_jacket, { nc: 1, fab: 0 });
export const WEAR_SLOTS = [
  'w-head',
  'w-hair',
  'w-face',
  'w-cheek',
  'w-ears',
  'w-neck',
  'w-back',
  'w-body',
  'w-legs',
  'w-feet',
];
Object.assign(WMAP, {
  'w-beanie': 'beanie',
  'w-bucket': 'bucket_hat',
  'w-frk': 'freckles',
  'w-gems': 'face_gems',
}); // set 8
Object.assign(WMAP, {
  'w-dress': 'party_dress',
  'w-pleat': 'pleated_skirt',
  'w-mjean': 'mini_jean',
  'w-mlace': 'mini_lace',
  'w-mten': 'mini_tennis',
  'w-mlea': 'mini_leather',
  'w-mwrap': 'mini_wrap',
  'w-mcargo': 'mini_cargo',
  'w-mtier': 'mini_tier',
  'w-mseq': 'mini_sequin',
  'w-mleo': 'mini_leopard',
  'w-baggy': 'baggy_jeans',
  'w-flare': 'flare_leggings',
});
Object.assign(WMAP, {
  'w-frog': 'frog_hat',
  'w-straw': 'strawberry_hat',
  'w-uni': 'unicorn_band',
  'w-glbig': 'glasses_big',
  'w-bowt': 'bow_tie',
  'w-band': 'bandana',
  'w-cape': 'hero_cape',
  'w-drag': 'dragon_wings',
  'w-guit': 'guitar_back',
});
function wearOf(c) {
  const s = c && c.shop,
    w = s && s.wear;
  if (!w) return [];
  const out = [];
  for (const sl of WEAR_SLOTS) {
    const id = w[sl],
      g = id && WMAP[id];
    if (!g) continue;
    const col = s.gcol && s.gcol[id] && s.gcol[id].c;
    out.push(col ? { id: g, color: col } : { id: g });
  }
  return out;
}

// The 3D characters: loads the body, the hair and the clothes
const lookKey = L => JSON.stringify(L);
const hexOf = (tab, k, d) => '#' + (tab[k] || tab[d] || 'cccccc');

export function canWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (_) {
    return false;
  }
}

const hairList = () => fetch(HAIRD + 'hair.json?v=4').then(r => r.json());
async function loadHairList(asked) {
  try {
    HAIRS = (await (asked || hairList())).styles || [];
    OPT.hairstyles = HAIRS.map(s => s.name);
  } catch (_) {
    HAIRS = [];
  }
}
export async function init(opt) {
  if (ready) return ready;
  ready = (async () => {
    if (opt && opt.base) BASE = opt.base;
    if (opt && opt.meta) META = opt.meta;
    /* everything the character needs is asked for at once */
    const hush = q => {
        q.catch(() => {});
        return q;
      },
      buf = u =>
        hush(fetch(u, { credentials: 'same-origin' }).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))),
      dir = BASE.replace(/[^/]*$/, ''),
      open = (u, q) => q.then(b => Loader.parseAsync(b, dir)).catch(() => Loader.loadAsync(u)),
      bodyQ = buf(BASE),
      metaQ = fetch(META)
        .then(r => r.json())
        .catch(() => ({ clips: {} })),
      headU = m => dir + m.head.file + '?v=1',
      headQ = hush(metaQ.then(m => (m.head ? buf(headU(m)) : null))),
      keptQ = keptPrep(),
      hairQ = hush(hairList()),
      wearQ = hush(import(new URL('./gnwear.js', import.meta.url).href));
    const [three, gl, mo, sk] = await Promise.all(
      [
        V + 'three.module.min.js',
        V + 'clue3d/GLTFLoader.js',
        V + 'clue3d/meshopt_decoder.module.js',
        V + 'char3d/SkeletonUtils.js',
      ].map(u => import(u)),
    );
    T = three;
    putAway(T);
    SK = sk;
    Loader = new gl.GLTFLoader();
    Loader.setMeshoptDecoder(mo.MeshoptDecoder);
    const [g, m] = await Promise.all([open(BASE, bodyQ), metaQ]);
    meta = m;
    const hg = meta.head ? await open(headU(meta), headQ) : null;
    A = await prep(g, hg, await keptQ, (await bodyQ.catch(() => null))?.byteLength || 0);
    await loadHairList(hairQ);
    try {
      const W = await wearQ;
      await W.initWear(API);
      WEAR = W;
    } catch (e) {
      WEAR = null;
    }
    return API;
  })();
  return ready;
}
/* on weak internet a file often comes the second time */
const onceMore = get => get().catch(() => new Promise(done => setTimeout(done, 1200)).then(get));
function loadHair(style) {
  // one small GLB per style; cached, shared by every person wearing it
  let c = hairGl.get(style);
  if (c) return c.p;
  const s = HAIRS.find(x => x.name === style);
  c = { gl: null };
  hairGl.set(style, c);
  const tx = h3tex(s);
  const file = s && HAIRD + s.file + '?v=' + (s.v || 1);
  c.p = s
    ? Promise.all([onceMore(() => Loader.loadAsync(file)), tx && tx.userData.p])
        .then(([gl]) => {
          attempt(() => {
            hr4tuft(gl, style);
            hr4soft(gl, style);
            earGap(gl, style);
          });
          return (c.gl = gl);
        })
        .catch(() => {
          hairGl.delete(style); // the next one to ask tries again
          return null;
        })
    : Promise.resolve(null);
  return c.p;
}
/* loads what this character wears; true when all of it is there, so a picture of it may be kept */
export async function preload(ch) {
  if (!ready) return false;
  await ready;
  if (!HAIRS.length) await loadHairList();
  const L = look(ch),
    s = HAIRS.find(x => x.name === L.hairstyle) ? L.hairstyle : HAIRS[0] && HAIRS[0].name;
  const hair = s ? await loadHair(s) : null,
    clothes = !L.wear || !L.wear.length || (WEAR && (await WEAR.preload(L.wear)));
  return !!(hair && clothes);
}

// The 3D characters: no gap at the shoulder when an arm goes up
let WEAR = null;

const A2K = { up: 0.0078, el: 0.0078, fo: 0.0078, wr: 0.0046, hand: 1.1 };
function armUp(root) {
  const seen = new Set(),
    v = new T.Vector3(),
    q = new T.Vector3(),
    d = new T.Vector3(),
    m4 = new T.Matrix4();
  const lerp = (a, b, t) => {
    t = Math.max(0, Math.min(1, t));
    t = t * t * (3 - 2 * t);
    return a + (b - a) * t;
  };
  root.traverse(o => {
    if (!o.isSkinnedMesh || seen.has(o.geometry)) return;
    const g = o.geometry;
    seen.add(g);
    const P = g.attributes.position,
      J = g.attributes.skinIndex,
      W = g.attributes.skinWeight;
    if (!P || !J || !W) return;
    const B = o.skeleton.bones,
      at = n => {
        const i = B.findIndex(b => b.name === n);
        return i < 0 ? null : new T.Vector3().setFromMatrixPosition(m4.copy(o.skeleton.boneInverses[i]).invert());
      };
    const side = B.map(b =>
        !/^(upper_arm|forearm|hand|palm|thumb|index|middle|ring|little)/.test(b.name) ? 0 : /L$/.test(b.name) ? 1 : 2,
      ),
      hand = B.map(b => /^(hand|palm|thumb|index|middle|ring|little)/.test(b.name));
    const S = ['L', 'R'].map(s => {
      const a = at('upper_arm' + s),
        b = at('forearm' + s),
        c = at('hand' + s);
      return a && b && c ? { a, b, c } : null;
    });
    if (!S[0] || !S[1]) return;
    const i0 = B.findIndex(b => b.name === 'chest'),
      k = i0 < 0 ? 1 : 1 / new T.Vector3().setFromMatrixScale(o.skeleton.boneInverses[i0]).x;
    // mesh units in one metre
    let hit = 0;
    for (let i = 0; i < P.count; i++) {
      let w1 = 0,
        w2 = 0,
        h = 0,
        all = 0;
      for (let c = 0; c < 4; c++) {
        const j = J.getComponent(i, c),
          w = W.getComponent(i, c);
        all += w;
        if (side[j] === 1) w1 += w;
        else if (side[j] === 2) w2 += w;
        if (hand[j]) h += w;
      }
      const w = Math.max(w1, w2) / (all || 1);
      if (w < 0.004) continue;
      h /= all || 1;
      const s = S[w1 >= w2 ? 0 : 1];
      v.fromBufferAttribute(P, i);
      if (h > 0) {
        v.sub(s.c)
          .multiplyScalar(1 + (A2K.hand - 1) * h)
          .add(s.c);
      }
      q.copy(s.b).sub(s.a);
      const L1 = q.length(),
        t1 = d.copy(v).sub(s.a).dot(q) / (L1 * L1);
      d.copy(s.c).sub(s.b);
      const L2 = d.length(),
        t2 = q.copy(v).sub(s.b).dot(d) / (L2 * L2);
      let k2, ax;
      if ((t2 <= 0 && t1 < 1) || t1 < 0.97) {
        const t = Math.max(-0.2, Math.min(1, t1));
        ax = q.copy(s.b).sub(s.a).multiplyScalar(t).add(s.a);
        k2 = t < 0.5 ? lerp(A2K.up * 0.8, A2K.up, t / 0.35) : lerp(A2K.up, A2K.el, (t - 0.5) / 0.5);
      } else {
        const t = Math.max(0, Math.min(1.05, t2));
        ax = q.copy(d).multiplyScalar(t).add(s.b);
        k2 = t < 0.4 ? lerp(A2K.el, A2K.fo, t / 0.4) : lerp(A2K.fo, A2K.wr, (t - 0.4) / 0.6);
      }
      d.copy(v).sub(ax);
      const r = d.length();
      if (r > 1e-9) v.addScaledVector(d, (k2 * k * w * (1 - h) * Math.min(1, r / (0.012 * k))) / r);
      P.setXYZ(i, v.x, v.y, v.z);
      hit++;
    }
    if (hit) {
      P.needsUpdate = true;
      if (P.data) P.data.needsUpdate = true;
      g.boundingSphere = null;
      g.boundingBox = null;
    }
  });
}

// The 3D characters: no skin through a sleeve when an arm bends
/* the hidden arm inside long sleeves is slim round the elbow. */
function elbowIn(root) {
  root.traverse(o => {
    if (!o.isSkinnedMesh || !/mk_body$/.test(mname(o)) || !o.morphTargetDictionary) return;
    const g = o.geometry,
      M = g.morphAttributes.position;
    if (!M || g.userData.elbow) return;
    g.userData.elbow = 1;
    const P = g.attributes.position,
      J = g.attributes.skinIndex,
      W = g.attributes.skinWeight,
      B = o.skeleton.bones,
      m4 = new T.Matrix4(),
      at = n => {
        const i = B.findIndex(b => b.name === n);
        return new T.Vector3().setFromMatrixPosition(m4.copy(o.skeleton.boneInverses[i]).invert());
      };
    const S = ['L', 'R'].map(s => ({ a: at('upper_arm' + s), b: at('forearm' + s), c: at('hand' + s) })),
      side = B.map(b => (!/^(upper_arm|forearm|hand)/.test(b.name) ? 0 : /L$/.test(b.name) ? 1 : 2)),
      hand = B.map(b => /^(hand|palm|thumb|index|middle|ring|little)/.test(b.name)),
      rel = g.morphTargetsRelative,
      v = new T.Vector3(),
      p = new T.Vector3(),
      q = new T.Vector3(),
      d = new T.Vector3(),
      sm = (a, b, x) => {
        const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
      };
    const lo = at('hips'),
      ax = at('neck').sub(lo);
    for (const key of ['FIT_hoodie', 'FIT_sweater']) {
      const A = M[o.morphTargetDictionary[key]];
      if (!A) continue;
      for (let i = 0; i < P.count; i++) {
        let w1 = 0,
          w2 = 0;
        for (let c = 0; c < 4; c++) {
          const e = side[J.getComponent(i, c)],
            w = W.getComponent(i, c);
          if (e === 1) w1 += w;
          else if (e === 2) w2 += w;
        }
        const s = S[w1 >= w2 ? 0 : 1];
        v.fromBufferAttribute(P, i);
        p.fromBufferAttribute(A, i);
        if (rel) p.add(v);
        q.copy(s.b).sub(s.a);
        const t1 = d.copy(v).sub(s.a).dot(q) / q.lengthSq();
        let f = 1,
          x;
        let hd = 0;
        for (let c = 0; c < 4; c++) if (hand[J.getComponent(i, c)]) hd += W.getComponent(i, c);
        if (hd > 0.01) continue;
        if (t1 < 1) x = q.multiplyScalar(Math.max(0, t1)).add(s.a);
        else {
          q.copy(s.c).sub(s.b);
          const t2 = Math.max(0, d.copy(v).sub(s.b).dot(q) / q.lengthSq());
          f = 1 - sm(0.5, 0.8, t2);
          x = q.multiplyScalar(Math.min(1, t2)).add(s.b);
        }
        // the trunk goes to the spine, the arm to its own bone, the armpit between the two
        const wm = Math.min(1, Math.max(w1, w2)),
          h = d.copy(v).sub(lo).dot(ax) / ax.lengthSq(),
          bd = sm(0, 0.25, h) * (1 - sm(0.8, 0.95, h)),
          k = 0.7 * (bd * (1 - wm) + f * wm);
        if (k <= 0) continue;
        p.lerp(d.copy(ax).multiplyScalar(h).add(lo).lerp(x, wm), k);
        if (rel) p.sub(v);
        A.setXYZ(i, p.x, p.y, p.z);
      }
      A.needsUpdate = true;
      if (A.data) A.data.needsUpdate = true;
    }
  });
}

// The 3D characters: sleeves go along with a raised arm
/*
 * neckline and armholes of the tank and dress in smooth lines, waists that no longer poke through
 * each other, shading of the plain tops without faint rings.
 */
function clothUp(root) {
  const v = new T.Vector3(),
    M = new T.Matrix4(),
    Mi = new T.Matrix4(),
    sm = (a, b, x) => {
      const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
  root.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const n = mname(o).replace(/^GEO-/, ''),
      sk = /^mk_(dress_skirt|dress_long_skirt|skirt|long_skirt)$/.test(n),
      tank = n === 'mk_tank',
      top = tank || n === 'mk_tee_body' || n === 'mk_tee_sleeves';
    if (!sk && !top) return;
    const g = o.geometry,
      P = g.attributes.position,
      N = g.attributes.normal,
      c = P.count,
      I = g.index && g.index.array;
    if (!I) return;
    M.copy(o.matrixWorld);
    Mi.copy(M).invert();
    const W = new Float32Array(c * 3);
    for (let i = 0; i < c; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      W[3 * i] = v.x;
      W[3 * i + 1] = v.y;
      W[3 * i + 2] = v.z;
    }
    const put = i => {
      v.set(W[3 * i], W[3 * i + 1], W[3 * i + 2]).applyMatrix4(Mi);
      P.setXYZ(i, v.x, v.y, v.z);
    };
    if (sk) {
      const dr = /dress/.test(n);
      for (let i = 0; i < c; i++) {
        const w = sm(dr ? 0.3 : 0.35, dr ? 0.375 : 0.368, W[3 * i + 1]);
        if (!w) continue;
        const dx = W[3 * i] + 0.003,
          dz = W[3 * i + 2] - 0.02,
          L = Math.hypot(dx, dz) || 1,
          d = dr ? 0.0052 : -0.0045 - 0.003 * sm(0, 0.8, -dz / L);
        W[3 * i] += (dx / L) * d * w;
        W[3 * i + 2] += (dz / L) * d * w;
        put(i);
      }
      P.needsUpdate = true;
      if (P.data) P.data.needsUpdate = true;
      return;
    }
    const key = new Map(),
      id = new Int32Array(c);
    let m = 0;
    for (let i = 0; i < c; i++) {
      const k =
        Math.round(W[3 * i] * 2e4) + ',' + Math.round(W[3 * i + 1] * 2e4) + ',' + Math.round(W[3 * i + 2] * 2e4);
      let j = key.get(k);
      if (j === undefined) key.set(k, (j = m++));
      id[i] = j;
    }
    const ed = new Set();
    for (let t = 0; t < I.length; t += 3)
      for (let s = 0; s < 3; s++) {
        const a = id[I[t + s]],
          b = id[I[t + ((s + 1) % 3)]];
        if (a !== b) ed.add(a < b ? a * 65536 + b : b * 65536 + a);
      }
    const E = [...ed];
    if (tank) {
      let Q = new Float64Array(m * 3);
      for (let i = 0; i < c; i++) for (let k = 0; k < 3; k++) Q[3 * id[i] + k] = W[3 * i + k];
      const Q0 = Q.slice();
      for (let it = 0; it < 40; it++) {
        const l = it & 1 ? -0.53 : 0.5,
          S = new Float64Array(m * 3),
          K = new Float64Array(m);
        for (const e of E) {
          const a = Math.floor(e / 65536),
            b = e % 65536;
          K[a]++;
          K[b]++;
          for (let k = 0; k < 3; k++) {
            S[3 * a + k] += Q[3 * b + k];
            S[3 * b + k] += Q[3 * a + k];
          }
        }
        for (let j = 0; j < m; j++)
          if (K[j] && Q0[3 * j + 1] > 0.43)
            for (let k = 0; k < 3; k++) Q[3 * j + k] += l * (S[3 * j + k] / K[j] - Q[3 * j + k]);
      }
      for (let i = 0; i < c; i++) {
        const j = id[i],
          w = sm(0.43, 0.47, Q0[3 * j + 1]);

        for (let k = 0; k < 3; k++) W[3 * i + k] = Q0[3 * j + k] + (Q[3 * j + k] - Q0[3 * j + k]) * w;
        put(i);
      }
      P.needsUpdate = true;
      if (P.data) P.data.needsUpdate = true;
    }
    if (tank) {
      const F = x => 0.5655 + 0.0165 * Math.min(1, Math.abs((x + 0.003) / 0.036)) ** 2.4,
        B0 = 0.5845,
        rim = (z0, z1) => {
          const r = new Float32Array(20).fill(-1);
          for (let i = 0; i < c; i++) {
            const x = W[3 * i] + 0.003,
              z = W[3 * i + 2];
            if (Math.abs(x) > 0.036 || z < z0 || z > z1) continue;
            const b = Math.min(19, Math.floor((x + 0.04) / 0.004));
            if (W[3 * i + 1] > r[b]) r[b] = W[3 * i + 1];
          }
          return x => {
            const f = Math.max(0, Math.min(18.99, (x + 0.043) / 0.004 - 0.5)),
              j = Math.floor(f),
              u = f - j,
              p = r[j] < 0 ? r[j + 1] : r[j],
              q = r[j + 1] < 0 ? p : r[j + 1];
            return p * (1 - u) + q * u;
          };
        };
      const f1 = rim(0.075, 1),
        b1 = rim(-1, -0.017);
      for (let i = 0; i < c; i++) {
        const x = W[3 * i],
          y = W[3 * i + 1],
          z = W[3 * i + 2],
          wx = 1 - sm(0.03, 0.04, Math.abs(x + 0.003));
        if (!wx) continue;
        const fr = z > 0.07;
        if (!fr && z > -0.012) continue;
        const r = fr ? f1(x) : b1(x);
        if (r < 0) continue;
        W[3 * i + 1] = y + ((fr ? F(x) : B0) - r) * wx * sm(r - 0.03, r - 0.004, y);
        put(i);
      }
    }
    if (n === 'mk_tee_body') {
      for (let i = 0; i < c; i++) {
        const w =
          sm(0.578, 0.596, W[3 * i + 1]) *
          sm(0.012, -0.004, W[3 * i + 2]) *
          (1 - sm(0.045, 0.06, Math.abs(W[3 * i] + 0.003)));
        if (w && v.fromBufferAttribute(N, i).z < -0.15) {
          W[3 * i + 2] -= 0.0055 * w;
          put(i);
        }
      }
      P.needsUpdate = true;
      if (P.data) P.data.needsUpdate = true;
    }
    /* shading: real normals of the shape, averaged with their neighbours where the cloth is flat */
    let A = new Float32Array(m * 3);
    const nrm = A => {
      for (let j = 0; j < A.length; j += 3) {
        const l = Math.hypot(A[j], A[j + 1], A[j + 2]) || 1;
        A[j] /= l;
        A[j + 1] /= l;
        A[j + 2] /= l;
      }
    };
    for (let t = 0; t < I.length; t += 3) {
      const a = 3 * I[t],
        b = 3 * I[t + 1],
        d = 3 * I[t + 2],
        ux = W[b] - W[a],
        uy = W[b + 1] - W[a + 1],
        uz = W[b + 2] - W[a + 2],
        x = W[d] - W[a],
        y = W[d + 1] - W[a + 1],
        z = W[d + 2] - W[a + 2],
        nx = uy * z - uz * y,
        ny = uz * x - ux * z,
        nz = ux * y - uy * x;
      for (const q of [a, b, d]) {
        const j = 3 * id[q / 3];
        A[j] += nx;
        A[j + 1] += ny;
        A[j + 2] += nz;
      }
    }
    nrm(A);
    for (let it = 0; it < 10; it++) {
      const B = A.slice();
      for (const e of E) {
        const a = 3 * Math.floor(e / 65536),
          b = 3 * (e % 65536);
        if (A[a] * A[b] + A[a + 1] * A[b + 1] + A[a + 2] * A[b + 2] < 0.72) continue;
        for (let k = 0; k < 3; k++) {
          B[a + k] += A[b + k];
          B[b + k] += A[a + k];
        }
      }
      nrm(B);
      A = B;
    }
    const R = new Float32Array(c * 3),
      q = new T.Matrix3().getNormalMatrix(Mi);
    for (let i = 0; i < c; i++) {
      const j = 3 * id[i];
      v.set(A[j], A[j + 1], A[j + 2])
        .applyMatrix3(q)
        .normalize();
      R[3 * i] = v.x;
      R[3 * i + 1] = v.y;
      R[3 * i + 2] = v.z;
    }
    g.setAttribute('normal', new T.BufferAttribute(R, 3));
  });
}

// The 3D characters: smooth edges at the neck and the arms
/* the cut edge of the tank and dress was ragged: neck and armholes follow a smooth line now and get a thin rounded binding */
function tankBind(root) {
  root.traverse(o => {
    if (!o.isSkinnedMesh || !/mk_tank$/.test(mname(o)) || o.geometry.userData.bind) return;
    const g = o.geometry,
      A = g.attributes,
      P = A.position,
      n = P.count,
      X = Array.from(g.index.array),
      M = o.matrixWorld,
      Mi = new T.Matrix4().copy(M).invert(),
      v = new T.Vector3(),
      q = [],
      key = new Map(),
      id = [],
      at = [];
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      q.push([v.x, v.y, v.z]);
      const k = q[i].map(a => Math.round(a * 2e4)).join();
      let j = key.get(k);
      if (j === undefined) {
        key.set(k, (j = at.length));
        at.push([]);
      }
      id[i] = j;
      at[j].push(i);
    }
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      un = a => {
        const l = Math.hypot(...a) || 1;
        return a.map(b => b / l);
      };
    const ref = p => {
      const u = Math.max(0, p[1] - BND.y);
      return [(p[0] + 0.003) * (u ? 0.35 : 1), u * 1.3, p[2] - 0.03];
    };
    // faces that look outward, and the line where they end
    const out = new Set(),
      own = new Map();
    for (let t = 0; t < X.length; t += 3) {
      const a = q[X[t]],
        b = q[X[t + 1]],
        c = q[X[t + 2]],
        m = [0, 1, 2].map(k => (a[k] + b[k] + c[k]) / 3),
        N = un(cr(sub(b, a), sub(c, a)));
      if (dot(N, un(ref(m))) < BND.d) continue;
      for (let s = 0; s < 3; s++) out.add(id[X[t + s]]);
      for (let s = 0; s < 3; s++) {
        const e = id[X[t + s]],
          f = id[X[t + ((s + 1) % 3)]];
        own.set(e + '_' + f, [e, f]);
      }
    }
    const nx = new Map();
    for (const [e, f] of own.values())
      if (!own.has(f + '_' + e)) {
        if (!nx.has(e)) nx.set(e, []);
        nx.get(e).push(f);
      }
    const loops = [];
    while (nx.size) {
      const s = nx.keys().next().value,
        L = [];
      let c = s;
      while (nx.has(c)) {
        L.push(c);
        const k = nx.get(c),
          d = k.pop();
        if (!k.length) nx.delete(c);
        c = d;
      }
      if (L.length > 24) loops.push(L);
    }
    const nv = [],
      nn = [],
      src = [],
      ix = [],
      R = BND.r,
      S = 8;

    for (let j = 0; j < at.length; j++) {
      const p = q[at[j][0]],
        h = out.has(j) ? 0 : BND.i * Math.max(0, Math.min(1, (p[1] - 0.5) / 0.03));
      if (!h) continue;
      const f = un(ref(p)),
        z = p.map((x, k) => x - f[k] * h);
      for (const i of at[j]) {
        v.set(...z).applyMatrix4(Mi);
        P.setXYZ(i, v.x, v.y, v.z);
      }
    } // the inner layer stays behind the outer one
    for (const L of loops) {
      const C = L.map(j => q[at[j][0]]);
      if (Math.max(...C.map(p => p[1])) < 0.5) continue; // the hem stays
      let len = 0;
      const D = [0];
      for (let i = 0; i < C.length; i++) {
        len += Math.hypot(...sub(C[(i + 1) % C.length], C[i]));
        D.push(len);
      }
      const K = BND.k;
      let Q = [];
      for (let i = 0, j = 0; i < K; i++) {
        const d = (i / K) * len;
        while (D[j + 1] < d) j++;
        const f = (d - D[j]) / (D[j + 1] - D[j] || 1),
          a = C[j],
          b = C[(j + 1) % C.length];
        Q.push(a.map((x, k) => x + (b[k] - x) * f));
      }
      for (let it = 0; it < BND.it; it++) {
        const l = it & 1 && it < BND.it - BND.s ? -0.515 : 0.5;
        Q = Q.map((p, i) => p.map((x, k) => x + l * ((Q[(i + 1) % K][k] + Q[(i + K - 1) % K][k]) / 2 - x)));
      }
      const near = p => {
        let b = 0,
          d = 1e9;
        for (let i = 0; i < K; i++) {
          const c = Q[i],
            x = c[0] - p[0],
            y = c[1] - p[1],
            z = c[2] - p[2],
            e = x * x + y * y + z * z;
          if (e < d) {
            d = e;
            b = i;
          }
        }
        if (d > 2.5e-4) return [p, 1];
        let r = null,
          m = 1e9;
        for (const i of [b, (b + K - 1) % K]) {
          const a = Q[i],
            w = sub(Q[(i + 1) % K], a),
            t = Math.max(0, Math.min(1, dot(sub(p, a), w) / dot(w, w))),
            y = a.map((x, k) => x + w[k] * t),
            e = Math.hypot(...sub(y, p));
          if (e < m) {
            m = e;
            r = y;
          }
        }
        return [r, m];
      };
      // the cloth's own edge goes onto the smooth line
      for (let j = 0; j < at.length; j++) {
        const p = q[at[j][0]];
        if (p[1] < 0.5) continue;
        const [y, e] = near(p);
        if (e > BND.p) continue;
        const w = e < BND.p * 0.5 ? 1 : 2 - e / (BND.p * 0.5),
          h = out.has(j) ? 0 : BND.i,
          f = un(ref(p)),
          z = p.map((x, k) => x + (y[k] - x) * w - f[k] * h);
        // the inner layer stays behind the outer one
        for (const i of at[j]) {
          v.set(...z).applyMatrix4(Mi);
          P.setXYZ(i, v.x, v.y, v.z);
        }
      }
      const o0 = nv.length;
      for (let i = 0; i < K; i++) {
        const p = Q[i],
          t = un(sub(Q[(i + 1) % K], Q[(i + K - 1) % K]));
        let u = un(ref(p));
        const e = dot(u, t);
        u = un(u.map((x, k) => x - t[k] * e));
        const w = cr(t, u);
        let b = 0,
          d = 1e9;
        for (const j of L) {
          const h = at[j][0],
            c = q[h],
            x = c[0] - p[0],
            y = c[1] - p[1],
            z = c[2] - p[2],
            f = x * x + y * y + z * z;
          if (f < d) {
            d = f;
            b = h;
          }
        }
        for (let s = 0; s < S; s++) {
          const a = (s / S) * 2 * Math.PI,
            y = u.map((x, k) => x * Math.cos(a) + w[k] * Math.sin(a));
          nv.push(p.map((x, k) => x + u[k] * BND.o + y[k] * R));
          nn.push(y);
          src.push(b);
        }
      }
      for (let i = 0; i < K; i++)
        for (let s = 0; s < S; s++) {
          const a = o0 + i * S + s,
            b = o0 + i * S + ((s + 1) % S),
            c = o0 + ((i + 1) % K) * S + s,
            d = o0 + ((i + 1) % K) * S + ((s + 1) % S);
          ix.push(a + n, b + n, c + n, b + n, d + n, c + n);
        }
    }
    if (!nv.length) return;
    const nm = new T.Matrix3().getNormalMatrix(Mi),
      m = nv.length;
    for (const k of Object.keys(A)) {
      const a = A[k],
        z = a.itemSize,
        c = new T.BufferAttribute(new a.array.constructor((n + m) * z), z, a.normalized);
      for (let i = 0; i < n + m; i++)
        for (let e = 0; e < z; e++) c.setComponent(i, e, a.getComponent(i < n ? i : src[i - n], e));
      if (k === 'position' || k === 'normal')
        for (let i = 0; i < m; i++) {
          if (k === 'normal')
            v.set(...nn[i])
              .applyMatrix3(nm)
              .normalize();
          else v.set(...nv[i]).applyMatrix4(Mi);
          c.setXYZ(n + i, v.x, v.y, v.z);
        }
      g.setAttribute(k, c);
    }
    g.setIndex(X.concat(ix));
    g.boundingSphere = null;
    g.boundingBox = null;
    g.userData.bind = 1;
  });
}
const BND = { y: 0.5, d: 0, r: 0.0036, o: 0.0004, k: 80, it: 156, s: 16, p: 0.008, i: 0.004 };

// The 3D characters: skirts lie over the legs of somebody who sits
/* helper joints for skirts and dresses */
const skSm = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function sitSkirt(root) {
  const by = {},
    seen = new Set(),
    v = new T.Vector3();
  root.traverse(o => {
    if (o.isBone) by[o.name] = o;
  });
  if (!by.thighL || !by.thighR || !by.shinL || !by.shinR || by.skFTL) return;
  for (const s of ['L', 'R'])
    for (const f of ['F', 'B']) {
      let up = by['thigh' + s].parent;
      for (const [n, src] of [
        ['sk' + f + 'T', 'thigh'],
        ['sk' + f + 'S', 'shin'],
      ]) {
        const q = by[src + s],
          b = new T.Bone();
        b.name = n + s;
        b.position.copy(q.position);
        b.quaternion.copy(q.quaternion);
        b.scale.copy(q.scale);
        up.add(b);
        by[b.name] = b;
        up = b;
      }
    }
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const S = o.skeleton;
    if (!seen.has(S)) {
      seen.add(S);
      const at = n => S.bones.findIndex(b => b.name === n),
        ok = ['thighL', 'thighR', 'shinL', 'shinR'].map(at);
      if (ok.some(i => i < 0)) return;
      ['skFTL', 'skFTR', 'skFSL', 'skFSR', 'skBTL', 'skBTR', 'skBSL', 'skBSR'].forEach((n, k) => {
        S.bones.push(by[n]);
        S.boneInverses.push(S.boneInverses[ok[k % 4]].clone());
      });
      S.init();
    }
  });
  root.traverse(o => {
    if (
      !o.isSkinnedMesh ||
      !/mk_(dress_skirt|dress_long_skirt|skirt|long_skirt)$/.test(mname(o)) ||
      o.geometry.userData.sitsk
    )
      return;
    const g = o.geometry,
      P = g.attributes.position,
      B = o.skeleton.bones,
      ix = n => B.findIndex(b => b.name === n),
      I = ['hips', 'skFTL', 'skFTR', 'skFSL', 'skFSR', 'skBTL', 'skBTR', 'skBSL', 'skBSR'].map(ix);
    if (I.some(i => i < 0)) return;
    g.userData.sitsk = 1;
    const J = new Uint16Array(P.count * 4),
      W = new Float32Array(P.count * 4),
      M = o.matrixWorld;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      const bk = skSm(0.02, -0.03, v.z),
        t = skSm(0.368 - 0.05 * bk, 0.315 - 0.075 * bk, v.y),
        k = skSm(0.235, 0.165, v.y),
        l = skSm(-0.038, 0.032, v.x),
        u = skSm(0.075, -0.07, v.z),
        w = [1 - t];
      for (const e of [1 - u, u])
        w.push(t * e * (1 - k) * l, t * e * (1 - k) * (1 - l), t * e * k * l, t * e * k * (1 - l));
      const q = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort((a, b) => w[b] - w[a]).slice(0, 4),
        sum = q.reduce((a, j) => a + w[j], 0);
      q.forEach((j, c) => {
        J[4 * i + c] = I[j];
        W[4 * i + c] = w[j] / sum;
      });
    }
    g.setAttribute('skinIndex', new T.BufferAttribute(J, 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(W, 4));
    // only the outer layer of the cloth, seen from both sides: the ink line of the inner layer came through it
    const X = g.index,
      N = g.attributes.normal,
      keep = [],
      a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3();
    if (X && N) {
      for (let t = 0; t < X.count; t += 3) {
        const q = [X.getX(t), X.getX(t + 1), X.getX(t + 2)];
        a.fromBufferAttribute(P, q[0]).applyMatrix4(M);
        b.fromBufferAttribute(P, q[1]).applyMatrix4(M);
        c.fromBufferAttribute(P, q[2]).applyMatrix4(M);
        const mx = (a.x + b.x + c.x) / 3 + 0.003,
          mz = (a.z + b.z + c.z) / 3 - 0.012;
        b.sub(a);
        c.sub(a);
        b.cross(c);
        if (b.x * mx + b.z * mz > 0) keep.push(...q);
      }
      if (keep.length > X.count * 0.3) g.setIndex(keep);
    }
  });
}
const SKF = { long: { F: 0.67, B: 0.8 }, plain: { F: 0.57, B: 1.0 }, flare: { F: 0.47, B: 1.0 } }; // how far the front (lies on the thighs) and the back (tucks under) go along when seated
function sitHook(B, Q) {
  const vis = n => Q[n] && Q[n].visible,
    kf = f =>
      SKF[
        vis('mk_long_skirt') || vis('mk_dress_long_skirt')
          ? 'long'
          : Q.mk_skirt && vis('mk_skirt') && (Q.mk_skirt.userData.flAmt || '0/0') === '0/0'
            ? 'plain'
            : 'flare'
      ][f];
  if (!B.skFTL || !B.skBTR) return;
  const up = T.Object3D.prototype.updateMatrix,
    R = {};
  for (const n of ['L', 'R']) {
    R['T' + n] = B['skFT' + n].quaternion.clone();
    R['S' + n] = B['skFS' + n].quaternion.clone();
  }
  const bend = n => 2 * Math.acos(Math.min(1, Math.abs(B['thigh' + n].quaternion.dot(R['T' + n])))),
    sit = () => skSm(0.75, 1.2, Math.min(bend('L'), bend('R')));
  for (const n of ['L', 'R'])
    for (const f of ['F', 'B']) {
      const a = B['sk' + f + 'T' + n],
        b = B['sk' + f + 'S' + n];
      a.updateMatrix = function () {
        const k = sit();
        this.quaternion.copy(R['T' + n]).slerp(B['thigh' + n].quaternion, 0.48 + (kf(f) - 0.48) * k);
        up.call(this);
      };
      b.updateMatrix = function () {
        this.quaternion.copy(R['S' + n]).slerp(B['shin' + n].quaternion, sit() * kf(f));
        up.call(this);
      };
    }
}

// The 3D characters: pants without a gap
function seatPatch(root) {
  const m4 = new T.Matrix4(),
    h = new T.Vector3(),
    l = new T.Vector3(),
    r = new T.Vector3();
  root.traverse(o => {
    if (!o.isSkinnedMesh || !/body_jeans$/.test(mname(o)) || o.geometry.userData.gus) return;
    const g = o.geometry,
      A = g.attributes,
      B = o.skeleton.bones;
    if (!g.index || !A.skinIndex || A.position.count < 2000) return;
    const at = (n, v) => {
      const i = B.findIndex(q => q.name === n);
      if (i < 0) throw n;
      v.setFromMatrixPosition(m4.copy(o.skeleton.boneInverses[i]).invert());
      return i;
    };
    const ih = at('hips', h),
      il = at('thigh_helper1L', l),
      ir = at('thigh_helper1R', r);
    const u = Math.abs(l.x - r.x),
      P = A.position,
      z0 = [1e9, -1e9];
    for (let i = 0; i < P.count; i++)
      if (Math.abs(P.getX(i) - h.x) < u * 0.1 && Math.abs(P.getY(i) - (h.y - u * GUS[0])) < u * 0.06) {
        const z = P.getZ(i);
        z0[0] = Math.min(z0[0], z);
        z0[1] = Math.max(z0[1], z);
      }
    if (z0[1] < z0[0]) return;
    const n = P.count,
      V = [],
      N = [],
      X = [],
      U = 16,
      W = 10,
      cz = (z0[0] + z0[1]) / 2,
      rz = (z0[1] - z0[0]) / 2 - u * GUS[1],
      rx = u * GUS[2],
      ry = u * GUS[3],
      pw = (x, e) => Math.sign(x) * Math.abs(x) ** e;
    for (let j = 0; j <= W; j++)
      for (let i = 0; i <= U; i++) {
        const a = (i / U) * 2 * Math.PI,
          b = (j / W) * Math.PI,
          d = [Math.cos(a) * Math.sin(b), Math.sin(a) * Math.sin(b), Math.cos(b)];
        V.push(h.x + rx * pw(d[0], 0.8), h.y - u * GUS[4] + ry * pw(d[1], 0.8), cz + rz * pw(d[2], 0.4));
        N.push(d[0] * 0.6, -0.6, d[2] * 0.5);
      }
    for (let j = 0; j < W; j++)
      for (let i = 0; i < U; i++) {
        const a = n + j * (U + 1) + i,
          b = a + U + 1;
        X.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const m = V.length / 3,
      grow = (q, fn) => {
        const z = q.itemSize,
          c = new T.BufferAttribute(new q.array.constructor((n + m) * z), z, q.normalized);
        for (let i = 0; i < n; i++) for (let k = 0; k < z; k++) c.setComponent(i, k, q.getComponent(i, k));
        for (let i = 0; i < m; i++) for (let k = 0; k < z; k++) c.setComponent(n + i, k, fn(i, k));
        return c;
      };
    const f = {
      position: (i, k) => V[i * 3 + k],
      normal: (i, k) => N[i * 3 + k],
      skinIndex: (i, k) => [ih, il, ir, 0][k],
      skinWeight: (i, k) => [0.34, 0.33, 0.33, 0][k],
    };
    const NA = {};
    for (const k of Object.keys(A)) NA[k] = grow(A[k], f[k] || (() => 0));
    const MA = {};
    for (const k of Object.keys(g.morphAttributes))
      MA[k] = g.morphAttributes[k].map(q => grow(q, g.morphTargetsRelative ? () => 0 : f[k] || (() => 0)));
    const ix = Array.from(g.index.array);
    for (const k in NA) g.setAttribute(k, NA[k]);
    for (const k in MA) g.morphAttributes[k] = MA[k];
    g.setIndex(ix.concat(X));
    g.boundingSphere = null;
    g.boundingBox = null;
    g.userData.gus = 1;
  });
}
/*
 * a folded sliver on the wrist made a dark speck: pull the points of turned-over triangles on the
 * arms level with their neighbours
 */
function skinSmooth(root) {
  root.traverse(o => {
    if (!o.isSkinnedMesh || !/mk_body$/.test(mname(o)) || o.geometry.userData.sms) return;
    const g = o.geometry,
      A = g.attributes,
      I = g.index,
      P = A.position,
      N = A.normal,
      B = o.skeleton.bones;
    if (!I || !N || !A.skinIndex) return;
    const arm = B.map(b => /^(forearm|upper_arm)/.test(b.name)),
      isA = i => {
        let s = 0;
        for (let c = 0; c < 4; c++) if (arm[A.skinIndex.getComponent(i, c)]) s += A.skinWeight.getComponent(i, c);
        return s > 0.5;
      };
    const K = new Map(),
      w = new Int32Array(P.count),
      mem = new Map();
    for (let i = 0; i < P.count; i++) {
      if (!isA(i)) {
        w[i] = -1;
        continue;
      }
      const k = P.getX(i) + ',' + P.getY(i) + ',' + P.getZ(i);
      if (!K.has(k)) K.set(k, i);
      w[i] = K.get(k);
      if (!mem.has(w[i])) mem.set(w[i], []);
      mem.get(w[i]).push(i);
    }
    const nb = new Map(),
      tr = [],
      v = [0, 1, 2].map(() => new T.Vector3()),
      n = new T.Vector3(),
      m = new T.Vector3();
    for (let t = 0; t < I.count; t += 3) {
      const q = [w[I.getX(t)], w[I.getX(t + 1)], w[I.getX(t + 2)]];
      if (q[0] < 0 || q[1] < 0 || q[2] < 0) continue;
      tr.push(q);
      q.forEach((a, c) => {
        if (!nb.has(a)) nb.set(a, new Set());
        nb.get(a).add(q[(c + 1) % 3]);
        nb.get(a).add(q[(c + 2) % 3]);
      });
    }
    let bad = 0;
    for (let pass = 0; pass < 6; pass++) {
      const S = new Set();
      for (const q of tr) {
        q.forEach((a, c) => v[c].fromBufferAttribute(P, a));
        n.copy(v[1]).sub(v[0]).cross(m.copy(v[2]).sub(v[0])).normalize();
        let av = new T.Vector3();
        for (const a of q) for (const b of nb.get(a)) av.add(m.fromBufferAttribute(N, b));
        av.normalize();
        if (n.dot(av) < 0.3) q.forEach(a => S.add(a));
      }
      if (!S.size || S.size > 200) break;
      bad += S.size;
      const up = [];
      for (const a of S) {
        const L = [...nb.get(a)],
          p = new T.Vector3(),
          q = new T.Vector3();
        for (const b of L) {
          p.add(m.fromBufferAttribute(P, b));
          q.add(m.fromBufferAttribute(N, b));
        }
        up.push([a, p.multiplyScalar(1 / L.length), q.normalize()]);
      }
      for (const [a, p, q] of up)
        for (const i of mem.get(a)) {
          P.setXYZ(i, p.x, p.y, p.z);
          N.setXYZ(i, q.x, q.y, q.z);
        }
    }
    g.userData.sms = bad;

    P.needsUpdate = N.needsUpdate = true;
  });
}

// The 3D characters: both shoes the same
const GUS = [0.38, 0.045, 0.12, 0.13, 0.335];
/* the left shoe = the right one mirrored */
function shoeTwin(root) {
  const m4 = new T.Matrix4(),
    a = new T.Vector3(),
    b = new T.Vector3();
  root.traverse(o => {
    if (
      !o.isSkinnedMesh ||
      !/(body_(shoes|soles|outsoles|laces|shoe_seams)|mk_flats)$/.test(mname(o)) ||
      o.geometry.userData.twin
    )
      return;
    const g = o.geometry,
      A = g.attributes,
      I = g.index,
      B = o.skeleton.bones;
    if (!I || !A.skinIndex) return;
    const fi = n => B.findIndex(q => q.name === n),
      at = (n, v) => {
        const i = fi(n);
        return i < 0 ? null : v.setFromMatrixPosition(m4.copy(o.skeleton.boneInverses[i]).invert());
      };
    if (!at('footL', a) || !at('footR', b)) return;
    if (Math.abs(a.x - b.x) < 4 * Math.max(Math.abs(a.y - b.y), Math.abs(a.z - b.z))) return;
    const mid = (a.x + b.x) / 2;
    const sw = B.map((q, i) => {
      const n = q.name,
        t = /L$/.test(n) ? n.replace(/L$/, 'R') : /R$/.test(n) ? n.replace(/R$/, 'L') : n,
        j = fi(t);
      return j < 0 ? i : j;
    });
    const own = i => {
      let s = 0;
      for (let c = 0; c < 4; c++) {
        const n = B[A.skinIndex.getComponent(i, c)].name,
          w = A.skinWeight.getComponent(i, c);
        s += /R$/.test(n) ? w : /L$/.test(n) ? -w : 0;
      }
      return s;
    };
    const map = new Map(),
      src = [],
      tri = [];
    for (let t = 0; t < I.count; t += 3) {
      const v = [I.getX(t), I.getX(t + 1), I.getX(t + 2)];
      if (v.reduce((s, i) => s + own(i), 0) <= 0) continue;
      for (const i of v) {
        if (!map.has(i)) {
          map.set(i, src.length);
          src.push(i);
        }
        tri.push(map.get(i));
      }
    }
    const n = src.length;
    if (!n) return;
    const ix = tri.slice();
    for (let t = 0; t < tri.length; t += 3) ix.push(tri[t] + n, tri[t + 2] + n, tri[t + 1] + n);
    for (const k of Object.keys(A)) {
      const q = A[k],
        z = q.itemSize,
        F = new (k === 'skinIndex' ? Uint16Array : Float32Array)(2 * n * z);
      src.forEach((i, e) => {
        for (let c = 0; c < z; c++) {
          const x = q.getComponent(i, c);
          F[e * z + c] = x;
          F[(n + e) * z + c] =
            k === 'skinIndex' ? sw[x] : c === 0 && k === 'position' ? 2 * mid - x : c === 0 && k === 'normal' ? -x : x;
        }
      });
      g.setAttribute(k, new T.BufferAttribute(F, z));
    }
    g.setIndex(ix);
    g.boundingSphere = null;
    g.boundingBox = null;
    g.userData.twin = 1;
  });
}

// The 3D characters: gets a loaded model ready
const breathe = () => new Promise(r => setTimeout(r, 0));
const KEPT = 'body-ready.bin',
  keptOn = () => typeof window !== 'undefined' && !!window.caches && !/[?&]kept=0\b/.test(location.search),
  keptUrl = () => new URL(R0 + 'char/' + KEPT, document.baseURI).href,
  ARRAYS = { Float32Array, Uint32Array, Uint16Array, Int16Array, Uint8Array, Int8Array };
function keptPrep() {
  if (!keptOn()) return Promise.resolve(null);
  return caches
    .open('gn-nrm')
    .then(c => c.match(keptUrl()))
    .then(r => (r ? r.arrayBuffer() : null))
    .catch(() => null);
}
function codeKey() {
  const code = [armUp, elbowIn, clothUp, tankBind, sitSkirt, seatPatch, skinSmooth, shoeTwin, skSm].join('');
  let h = 5381;
  for (let i = 0; i < code.length; i++) h = (Math.imul(h, 33) ^ code.charCodeAt(i)) | 0;
  return [h, BASE, JSON.stringify([A2K, BND, GUS])].join('|');
}
const keptKey = bytes => codeKey() + '|' + bytes + '|' + T.REVISION;
/* are the finished shapes of this version on the phone? */
export async function kept() {
  if (!keptOn()) return true;
  const b = await keptPrep();
  if (!b || b.byteLength < 8) return false;
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, new Uint32Array(b, 0, 1)[0])));
  return head.key.startsWith(codeKey() + '|');
}
/* every shape of the body file once, always in the same order */
function shapesOf(root) {
  const list = new Set();
  root.traverse(o => {
    if (o.isSkinnedMesh) list.add(o.geometry);
  });
  return [...list];
}
/* the number lists of a shape: [name, attribute] */
function listsOf(g) {
  const out = Object.keys(g.attributes).map(k => ['a:' + k, g.attributes[k]]);
  if (g.index) out.push(['index', g.index]);
  for (const k of Object.keys(g.morphAttributes))
    g.morphAttributes[k].forEach((a, i) => out.push(['m:' + k + ':' + i, a]));
  return out;
}
/* the plain numbers of an attribute, also when it shares its list with others */
function numbersOf(a) {
  if (!a.isInterleavedBufferAttribute) return a.array;
  const { array, stride } = a.data,
    out = new array.constructor(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++)
    for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = array[i * stride + a.offset + k];
  return out;
}
const FLAGS = ['twin', 'gus', 'sms', 'bind', 'sitsk', 'elbow'];
/* puts the kept shapes in place; false when they do not belong to this version */
function useKept(root, kept, key) {
  if (!kept || kept.byteLength < 8) return null;
  const hl = new Uint32Array(kept, 0, 1)[0],
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(kept, 4, hl))),
    shapes = shapesOf(root);
  if (head.key !== key || head.shapes.length !== shapes.length) return null;
  const start = (4 + hl + 3) & ~3;
  head.shapes.forEach((s, i) => {
    const g = shapes[i];
    for (const [name, type, size, normalized, at, length] of s.lists) {
      const a = new T.BufferAttribute(new ARRAYS[type](kept, start + at, length), size, normalized),
        [kind, k, n] = name.split(':');
      if (kind === 'a') g.setAttribute(k, a);
      else if (kind === 'm') g.morphAttributes[k][n] = a;
      else g.setIndex(a);
    }
    Object.assign(g.userData, s.flags);
    g.boundingBox = null;
    g.boundingSphere = new T.Sphere(new T.Vector3(...s.ball), s.ball[3]);
  });
  return head.box;
}
function keepPrep(root, before, key, box) {
  const shapes = [],
    parts = [];
  let at = 0;
  for (const g of shapesOf(root)) {
    const old = before.get(g),
      lists = [],
      flags = {};
    for (const [name, a] of listsOf(g)) {
      const was = old.get(name),
        now = numbersOf(a);
      if (was && was.length === now.length && was.every((x, i) => x === now[i])) continue;
      lists.push([name, now.constructor.name, a.itemSize, a.normalized, at, now.length]);
      parts.push(now.slice());
      at += now.byteLength;
      if (at & 3) {
        parts.push(new Uint8Array(4 - (at & 3)));
        at = (at + 3) & ~3;
      }
    }
    for (const f of FLAGS) if (g.userData[f] !== undefined) flags[f] = g.userData[f];
    if (!g.boundingSphere) g.computeBoundingSphere();
    const { center, radius } = g.boundingSphere;
    shapes.push({ lists, flags, ball: [center.x, center.y, center.z, radius] });
  }
  const head = new TextEncoder().encode(JSON.stringify({ key, box, shapes })),
    pad = new Uint8Array((4 - (head.length & 3)) & 3),
    file = new Blob([new Uint32Array([head.length]), head, pad, ...parts]);
  caches
    .open('gn-nrm')
    .then(c => c.put(keptUrl(), new Response(file)))
    .catch(() => {});
}
async function prep(g, hg, kept, bytes) {
  const root = g.scene,
    headParts = [];
  root.updateMatrixWorld(true);
  if (hg) {
    hg.scene.updateMatrixWorld(true);
    hg.scene.traverse(o => {
      if (o.isMesh) headParts.push(o);
    });
  }
  const key = keptOn() && bytes ? keptKey(bytes) : '';
  let box = null;
  if (key) attempt(() => (box = useKept(root, kept, key)));
  if (box) {
    root.position.y -= box[0];
    root.updateMatrixWorld(true);
    sitSkirt(root); /* the shapes are done; this adds the helper joints */
  } else {
    const before = new Map();
    if (key)
      for (const s of shapesOf(root)) before.set(s, new Map(listsOf(s).map(([n, a]) => [n, numbersOf(a).slice()])));
    box = await tidy(root, headParts);
    if (key)
      setTimeout(() => {
        attempt(() => keepPrep(root, before, key, box));
      }, 0);
  }
  const clips = {};
  for (const a of g.animations) clips[a.name] = a;
  return { root, clips, height: box[1] - box[0], headParts };
}
/* the tidying, one step at a time so that taps and drawing fit in between; returns the lowest and highest point of the default outfit */
async function tidy(root, headParts) {
  const step = async f => {
    attempt(() => f(root));
    await breathe();
  };
  for (const f of [armUp, shoeTwin, seatPatch, skinSmooth]) await step(f);
  // only count the default outfit when measuring (hidden variants would widen the box)
  const box = new T.Box3();
  root.traverse(o => {
    if (o.isMesh && /mk_body|body_(shoes|soles)|jen_head/.test(mname(o))) box.expandByObject(o);
  });
  for (const o of headParts) if (/jen_head/.test(o.name)) box.expandByObject(o);
  root.position.y -= box.min.y;
  root.updateMatrixWorld(true);
  await breathe();
  for (const f of [clothUp, tankBind, sitSkirt, elbowIn]) await step(f);
  return [box.min.y, box.max.y];
}

// The 3D characters: the eyes
/* materials */
const SH = new Map();
function shade(hex, k) {
  const c = new T.Color(hex);
  const h = {};
  c.getHSL(h);
  c.setHSL(h.h, Math.min(1, h.s * (k < 0 ? 1.1 : 1)), Math.max(0, Math.min(1, h.l + k)));
  return c;
}

/*
 * eyes (eyes2): the eye's UV is a sphere wrap (u = around, v = up), the eye looks out at u =
 * EYEU[side], v =.5. The iris is an ellipse in UV (u spans 360 deg, v 180), drawn with flipY off like
 * glTF textures; catchlights go in a separate emissive map so they stay bright white in any light
 * (the "sparkle").
 */
const EYEDU = 0.07 + ((typeof window !== 'undefined' && undefined) || 0),
  EYEU = { L: 0.148 + EYEDU, R: 0.352 - EYEDU },
  EYEK = { L: 1, R: -1 }; // 148/.352 = front-most point of each eye in body12_head.glb; the opening sits.07 further out
function irisTex(hex, side, glow) {
  const k = 'i' + hex + side + (glow ? 'g' : '');
  if (SH.has(k)) return SH.get(k);
  const S = 512,
    cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const x = cv.getContext('2d'),
    c = new T.Color(hex);
  const cx = EYEU[side] * S,
    cy = 0.5 * S,
    rv = 0.19 * S,
    ru = rv / 2,
    sx = EYEK[side];
  const ell = (dx, dy, r, fill) => {
    x.save();
    x.translate(cx + dx * ru, cy + dy * rv);
    x.scale(0.5, 1);
    x.fillStyle = fill;
    x.beginPath();
    x.arc(0, 0, r * rv, 0, 7);
    x.fill();
    x.restore();
  };
  if (!glow) {
    x.fillStyle = '#fbf8f4';
    x.fillRect(0, 0, S, S);
    x.save();
    x.translate(cx, cy);
    x.scale(0.5, 1);
    const g = x.createRadialGradient(0, -rv * 0.15, rv * 0.2, 0, 0, rv);
    g.addColorStop(0, '#' + c.clone().lerp(new T.Color('#fff'), 0.18).getHexString());
    g.addColorStop(0.5, hex);
    g.addColorStop(0.86, '#' + c.clone().multiplyScalar(0.7).getHexString());
    g.addColorStop(1, '#' + c.clone().multiplyScalar(0.35).getHexString());
    x.fillStyle = g;
    x.beginPath();
    x.arc(0, 0, rv, 0, 7);
    x.fill();
    const g2 = x.createLinearGradient(0, -rv, 0, 0);
    g2.addColorStop(0, 'rgba(0,0,0,.35)');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g2;
    x.beginPath();
    x.arc(0, 0, rv, 0, 7);
    x.fill(); // lid shadow on the top of the iris
    x.fillStyle = '#120b09';
    x.beginPath();
    x.arc(0, rv * 0.05, rv * 0.46, 0, 7);
    x.fill();
    x.restore();
  } else {
    x.fillStyle = '#000';
    x.fillRect(0, 0, S, S);
  }
  // catchlights: a big one up and toward screen-left, a small one down-right, a tiny dot (same screen side for both eyes)
  ell(-0.36 * sx, -0.38, 0.27, 'rgba(255,255,255,1)');
  ell(0.4 * sx, 0.36, 0.11, 'rgba(255,255,255,.95)');
  ell(-0.05 * sx, -0.62, 0.06, 'rgba(255,255,255,.9)');
  const t = new T.CanvasTexture(cv);
  t.colorSpace = T.SRGBColorSpace;
  t.flipY = false;
  t.anisotropy = 4;
  SH.set(k, t);
  return t;
}
function eyeMat(hex, side, U, skin) {
  // gnlive-hook
  const m = new T.MeshStandardMaterial({
    map: irisTex(hex, side),
    emissive: new T.Color('#ffffff'),
    emissiveMap: irisTex(hex, side, 1),
    emissiveIntensity: 0.9,
    roughness: 0.12,
  });
  if (!U) return m;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.uniforms.uSkn = { value: skin };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec2 uGz; varying float vLd;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvLd = uv.y; vMapUv += uGz; vEmissiveMapUv += uGz;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uLid; uniform vec3 uSkn; varying float vLd; float gLd;',
      )
      .replace(
        '#include <map_fragment>',
        '#include <map_fragment>\nfloat lE = mix(.2, .74, uLid); gLd = uLid > .01 ? 1. - smoothstep(lE - .006, lE + .006, vLd) : 0.; float lK = gLd * smoothstep(lE - .05, lE - .02, vLd); diffuseColor.rgb = mix(diffuseColor.rgb, mix(uSkn, uSkn * .22, lK), gLd);',
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .62, gLd);',
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1. - gLd;',
      );
  };
  m.customProgramCacheKey = () => 'gneye1';
  return m;
}

// The 3D characters: the light on the hair
/*
 * smooth hair reads as locks instead of one flat piece: soft partings that widen toward the tips,
 * fine strands, lighter ends. Paint only, same shape, no extra triangles.
 */
const LK9N =
  'culturalibrehair01 pLongStraight elvsislandprincesshair midD2 vHalfBuns pBlondeBob toigobluntbob toigobluntbobwithbangs upLayeredFlip'.split(
    ' ',
  );
function lk9(mat, first) {
  const U = { value: new T.Matrix4() },
    K = { value: 0 },
    ob = mat.onBeforeCompile,
    ck = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey() : '';
  mat.userData.lk9 = { U, K };
  mat.onBeforeCompile = (sh, r) => {
    if (ob) ob.call(mat, sh, r);
    sh.uniforms.uHd9 = U;
    sh.uniforms.uLk9 = K;
    sh.vertexShader =
      'uniform mat4 uHd9; varying vec3 vHd9;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvHd9 = (uHd9 * vec4(position, 1.)).xyz;',
      );
    sh.fragmentShader =
      'varying vec3 vHd9; uniform float uLk9;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{ float a9 = atan(vHd9.x, -vHd9.z), y9 = vHd9.y, d9 = smoothstep(.30, -.12, y9), w9 = a9 + d9 * (.09 * sin(y9 * 13. + 3. * sin(a9 * 2.)) + .06 * sin(a9 * 5.));
  float p9 = abs(sin(w9 * 10.5)), g9 = 1. - smoothstep(0., mix(.10, .42, d9), p9), s9 = sin(w9 * 74.) * .6 + sin(w9 * 131. + 1.7) * .4;
  float k9 = uLk9 * smoothstep(.36, .20, y9) * mix(.3, 1., smoothstep(.05, -.07, vHd9.z)), m9 = 1. - k9 * (.46 * g9 * mix(.3, 1., d9) - .05 * s9 - .08 * p9 * d9);
  diffuseColor.rgb = diffuseColor.rgb * pow(vec3(max(m9, .05)), vec3(.95, 1.08, 1.28)) + k9 * .012 * p9; }`,
      );
  };
  mat.customProgramCacheKey = () => 'lk9' + ck;
}
function lk9on(P, style) {
  const m = (P.hairM || []).find(o => o.isSkinnedMesh && o.material && o.material.userData && o.material.userData.lk9);
  if (!m) return;
  const q = m.material.userData.lk9,
    i = m.skeleton.bones.findIndex(b => b.name === 'head');
  if (i < 0) return;
  q.U.value.multiplyMatrices(m.skeleton.boneInverses[i], m.bindMatrix);
  q.K.value = LK9N.includes(style) ? 1 : 0;
}
/*
 * real strands. The 8 downloaded styles get their own strand pictures back (they were
 * drawn as solid paper strips), the 15 built styles get painted strands, and all hair gets a shine
 * that runs across the strands. Clothes get their cloth: fleece, knit, jersey, denim.
 */
const H3T = new Map(),
  H3N = `
uniform sampler2D uHn; vec3 h3n(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return texture2D(uHn, (i + f + .5) / vec2(192., 256.)).rgb; }
`;
const HNU = { value: null };
function h3noise() {
  if (HNU.value) return HNU;
  let z = 7;
  const rn = () => (z = (z * 16807) % 2147483647) / 2147483647,
    D = new Uint8Array(192 * 256 * 4); // ready-made speckle: much cheaper than working it out for every dot
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 192; x++) {
      const i = (y * 192 + x) * 4;
      D[i] = x < 64 ? rn() * 256 : D[i - 256];
      D[i + 1] = rn() * 256;
      D[i + 2] = rn() * 256;
      D[i + 3] = 255;
    }
  const t = new T.DataTexture(D, 192, 256, T.RGBAFormat, T.UnsignedByteType);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = t.magFilter = T.LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  HNU.value = t;
  return HNU;
}
function h3tex(s) {
  // the strand picture of a style: red = light/dark, green = how solid
  if (!s || !s.tex) return null;
  let t = H3T.get(s.name);
  if (t) return t;
  t = new T.Texture();
  t.flipY = false;
  t.colorSpace = T.NoColorSpace;
  t.anisotropy = 4;
  t.minFilter = T.LinearMipmapLinearFilter;
  H3T.set(s.name, t);
  t.userData.p = new Promise(ok => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      t.image = im;
      t.userData.ok = 1;
      t.needsUpdate = true;
      ok();
    };
    im.onerror = () => {
      t.userData.bad = 1;
      ok();
    };
    im.src = HAIRD + s.tex + '?v=' + (s.v || 1);
  });
  return t;
}
/*
 * what every hair point needs to know for its shading: x = how deep it lies inside the hair (0 = on the
 * outside, 1 = near the head), y = how far above the ends of the hair it is, z = how long those ends taper
 */
// flat locks that stop straight across at the face: how far each point is from that straight end, so it can be cut into strands
const EARS_UNDER = ['nimxxShort', 'zepWavyBangsS']; // the hair is swept over the ears, which cut through it
const HAIR_ENDS = new Map(); // worked out once per hair style
const CUT_ENDS = ['zepWavyBangsS', 'zepBratzCurls', 'zepBratzCurlsS'];
function cutEnds(m, M, o) {
  const p = m.geometry.attributes.position,
    uv = m.geometry.attributes.uv,
    ix = m.geometry.index,
    n = p.count,
    id = new Int32Array(n),
    seen = new Map(),
    up = [],
    V = [],
    v = new T.Vector3(),
    root = i => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    },
    edges = new Map();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(M);
    if (v.z < -0.04) {
      id[i] = -1; // the back of the head never shows a cut end
      continue;
    }
    const k = (Math.round(v.x * 2e4) + 3e4) * 36e8 + (Math.round(v.y * 2e4) + 3e4) * 6e4 + Math.round(v.z * 2e4) + 3e4;
    if (!seen.has(k)) {
      seen.set(k, V.length);
      up.push(V.length);
      V.push(v.clone());
    }
    id[i] = seen.get(k);
  }
  for (let t = 0; t < ix.count; t += 3) {
    if (id[ix.getX(t)] < 0 || id[ix.getX(t + 1)] < 0 || id[ix.getX(t + 2)] < 0) continue;
    for (let k = 0; k < 3; k++) {
      const a = ix.getX(t + k),
        b = ix.getX(t + ((k + 1) % 3)),
        A1 = id[a],
        B1 = id[b],
        e = A1 < B1 ? A1 * 1e6 + B1 : B1 * 1e6 + A1;
      up[root(A1)] = root(B1);
      edges.set(e, edges.has(e) ? null : [a, b]);
    }
  }
  const cuts = new Map();
  for (const e of edges.values()) {
    if (!e || Math.abs(uv.getX(e[0]) - uv.getX(e[1])) < Math.abs(uv.getY(e[0]) - uv.getY(e[1]))) continue;
    const a = V[id[e[0]]],
      b = V[id[e[1]]];
    if (a.z < 0 || a.y > 0.32) continue;
    const r = root(id[e[0]]);
    if (!cuts.has(r)) cuts.set(r, []);
    cuts.get(r).push([a, b]);
  }
  const ab = new T.Vector3();
  for (let i = 0; i < n; i++) {
    let d = 1;
    for (const [a, b] of (id[i] >= 0 && cuts.get(root(id[i]))) || []) {
      if (Math.abs(a.y - V[id[i]].y) > 0.1 || Math.abs(a.x - V[id[i]].x) > 0.1) continue;
      ab.subVectors(b, a);
      v.subVectors(V[id[i]], a);
      const t = Math.max(0, Math.min(1, v.dot(ab) / (ab.lengthSq() || 1)));
      d = Math.min(d, v.addScaledVector(ab, -t).length());
    }
    o[3 * i + 1] = d;
  }
}
function hairShade(P, style) {
  const ms = (P.hairM || []).filter(m => m.isSkinnedMesh && m.material.name === 'MAT-hair'),
    todo = ms.filter(m => !m.geometry.attributes.aHr);
  if (P.soon) for (const m of ms) joinJob(P, m.geometry);
  else if (JOBS.length)
    for (const j of JOBS.filter(q => ms.some(m => m.geometry === q.key))) {
      straight(j.steps);
      jobDone(j);
    }
  if (!todo.length || !ms[0].material.userData.lk9) return;
  const key = m => [style, ms.indexOf(m), m.geometry.attributes.position.count].join(),
    use = (m, o) => m.geometry.setAttribute('aHr', new T.BufferAttribute(o, 3));
  if (todo.every(m => HAIR_ENDS.has(key(m)))) {
    todo.forEach(m => use(m, HAIR_ENDS.get(key(m))));
    return;
  }
  const work = hairSteps(ms, todo, style, (m, o) => {
    const a = m.geometry.attributes.aHr;
    if (a) {
      a.array.set(o);
      a.needsUpdate = true;
    } else use(m, o);
    HAIR_ENDS.set(key(m), o);
  });
  if (!P.soon) return straight(work);
  // until then: hair lit as its outside, with full ends
  for (const m of todo) {
    const o = new Float32Array(m.geometry.attributes.position.count * 3);
    for (let i = 0; i < o.length; i += 3) {
      o[i + 1] = 1;
      o[i + 2] = 0.012;
    }
    use(m, o);
  }
  inSlices(P, work, todo[0].geometry);
}
function* hairSteps(ms, todo, style, use) {
  const M = ms[0].material.userData.lk9.U.value,
    loose = LK9N.includes(style) && style !== 'upLayeredFlip',
    NA = 96,
    NV = 24,
    far = new Float32Array(NA * NV),
    low = new Float32Array(NA).fill(9),
    v = new T.Vector3(),
    each = function* (f) {
      for (const m of ms) {
        const p = m.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          if (i % 1500 === 1499) yield;
          v.fromBufferAttribute(p, i).applyMatrix4(M);
          const r = Math.hypot(v.x, v.y - 0.12, v.z),
            a = ((Math.atan2(v.x, -v.z) / 6.2831853 + 1) % 1) * NA,
            e = (Math.acos(Math.max(-1, Math.min(1, (v.y - 0.12) / (r || 1)))) / Math.PI) * (NV - 1);
          f(m, i, r, a, e, v.y);
        }
      }
    },
    mixA = (g, a) => {
      const i = Math.floor(a - 0.5),
        k = a - 0.5 - i;
      return g[(i + NA) % NA] * (1 - k) + g[(i + 1) % NA] * k;
    };
  yield* each((m, i, r, a, e, y) => {
    const j = Math.floor(a) % NA,
      q = Math.round(e) * NA + j;
    if (r > far[q]) far[q] = r;
    if (y < low[j]) low[j] = y;
  });
  // the outside of the hair, smoothed: single stray locks do not count much
  for (let t = 0; t < 3; t++) {
    const o = far.slice();
    for (let e = 0; e < NV; e++)
      for (let a = 0; a < NA; a++) {
        let w = 0,
          n = 0;
        for (let de = -1; de < 2; de++)
          for (let da = -1; da < 2; da++) {
            const x = e + de < 0 || e + de >= NV ? 0 : o[(e + de) * NA + ((a + da + NA) % NA)];
            if (x) {
              w += x;
              n++;
            }
          }
        if (n) far[e * NA + a] = w / n;
      }
  }
  const out = new Map(todo.map(m => [m, new Float32Array(m.geometry.attributes.position.count * 3)]));
  yield* each((m, i, r, a, e, y) => {
    const o = out.get(m);
    if (!o) return;
    const l = mixA(low, a),
      R = far[Math.round(e) * NA + (Math.floor(a) % NA)] || r;
    o[3 * i] = Math.max(0, Math.min(1, (1 - r / R) / 0.4));
    o[3 * i + 1] = l > 8 ? 1 : y - l;
    o[3 * i + 2] = loose && l < 0.1 ? 0.042 : 0.012;
  });
  for (const [m, o] of out) {
    yield;
    if (m.geometry.attributes.uv && m.material.userData.strands) {
      if (CUT_ENDS.includes(style)) cutEnds(m, M, o);
      else for (let i = 1; i < o.length; i += 3) o[i] = 1;
    }
    use(m, o);
  }
}
const H3CUT = `{ vec2 q3 = vHuv * vec2(textureSize(uHt, 0)); float l3 = max(0., .5 * log2(max(dot(dFdx(q3), dFdx(q3)), dot(dFdy(q3), dFdy(q3))))), a3 = texture2D(uHt, vHuv).g * (1. + .22 * min(l3, 5.)); a3c = clamp((a3 - .46) / max(fwidth(a3), .02) + .5, 0., 1.); if (a3c < H3MIN) discard; }`;

// where the ends of the hair stop: the hair and its see-through twin share this
const HAIR_WAVE = 'wv = .003 * sin(vHd9.y * 17. + 6. * sin(az * 25.13))',
  HAIR_TIPS = {
    cards: `{ float cl = vHuv.x * float(textureSize(uHt, 0).x) / 5., c1 = h3n(vec2(floor(cl) + 7., 3.)).g, cf = abs(fract(cl) - .5) * 2.; a3c *= clamp((vHr.y - .03 * (.15 + .85 * c1) * (.35 + .65 * cf)) / max(fwidth(vHr.y), 1e-4) + .5, 0., 1.); if (a3c < H3MIN) discard; }
`,
    solid: `{ // the ends of the hair taper to points instead of one straight cut
    vec2 cl = vec2(az + wv * 2.) * vec2(vHr.z > .03 ? 46. : 110., 190.), cf = abs(fract(cl) - .5) * 2.; vec2 cr = vec2(h3n(vec2(floor(cl.x) + 23., 3.)).g, h3n(vec2(floor(cl.y), 9.)).b);
    float ct = vHr.z * mix(.5, 1., smoothstep(.03, .12, abs(az))) * (cf.x * sqrt(cf.x) * (.25 + .75 * cr.x) + .22 * cf.y * cr.y); a3c = clamp((vHr.y - ct) / max(fwidth(vHr.y) + fwidth(vHr.z), 1e-4) + .5, 0., 1.); if (a3c < H3MIN) discard; }
`,
  };

const H4B = {
  elvsdoublemhbraid: [0.418, 0.272, 2],
  elvsfrenchbraidvariation: [0.412, 0.258, 1],
  elvslarahair: [0.337, 0.262, 1],
};

// The 3D characters: no gap behind the ear
function earGap(gl, style) {
  if (style !== 'elvslarahair' || !A) return;
  let host = null,
    hb = null;
  A.root.traverse(o => {
    if (!host && o.isSkinnedMesh && /mk_body$/.test(mname(o))) host = o;
    if (!hb && o.isBone && BNM(o.name) === 'head') hb = o;
  });
  if (!host || !hb) return;
  let done = 0;
  gl.scene.traverse(o => {
    if (done || !o.isSkinnedMesh || !o.geometry.index || o.geometry.userData.ear) return;
    const g = o.geometry,
      P = g.attributes.position,
      n = P.count,
      bh = o.skeleton.bones.findIndex(b => BNM(b.name) === 'head');
    if (bh < 0) return;
    done = g.userData.ear = 1;
    const Mi = new T.Matrix4().compose(o.position, o.quaternion, o.scale).premultiply(host.parent.matrixWorld).invert(),
      nm = new T.Matrix3().getNormalMatrix(Mi),
      N = new T.Vector3(-0.82, -0.21, -0.53).normalize(),
      U = new T.Vector3(0, 1, 0).addScaledVector(N, -N.y).normalize(),
      W = new T.Vector3().crossVectors(U, N),
      p = new T.Vector3(),
      d = new T.Vector3(),
      V = [],
      X = [],
      K = 16,
      R = 3;
    for (let r = 0; r <= R; r++)
      for (let k = 0; k < K; k++) {
        const a = (k / K) * 2 * Math.PI,
          q = r / R;
        p.set(-0.1112, 0.1405, -0.0745)
          .addScaledVector(U, Math.sin(a) * q * EG[0])
          .addScaledVector(W, Math.cos(a) * q * EG[1])
          .addScaledVector(N, EG[2] - EG[3] * q * q);
        d.copy(N).addScaledVector(W, Math.cos(a) * q * 0.3);
        p.applyMatrix4(hb.matrixWorld).applyMatrix4(Mi);
        d.transformDirection(hb.matrixWorld).applyMatrix3(nm).normalize();
        V.push([p.toArray(), d.toArray()]);
        if (r < R) {
          const i = n + r * K + k,
            j = n + r * K + ((k + 1) % K);
          X.push(i, i + K, j, j, i + K, j + K);
        }
      }
    const m = V.length;
    for (const k of Object.keys(g.attributes)) {
      const q = g.attributes[k],
        z = q.itemSize,
        c = new T.BufferAttribute(new q.array.constructor((n + m) * z), z, q.normalized);
      for (let i = 0; i < n; i++) for (let e = 0; e < z; e++) c.setComponent(i, e, q.getComponent(i, e));
      for (let i = 0; i < m; i++)
        for (let e = 0; e < z; e++)
          c.setComponent(
            n + i,
            e,
            k === 'position'
              ? V[i][0][e]
              : k === 'normal'
                ? V[i][1][e]
                : k === 'skinIndex'
                  ? e
                    ? 0
                    : bh
                  : k === 'skinWeight'
                    ? e
                      ? 0
                      : 1
                    : 0,
          );
      g.setAttribute(k, c);
    }
    g.setIndex(Array.from(g.index.array).concat(X));
    g.boundingSphere = null;
    g.boundingBox = null;
  });
}

// The 3D characters: single strands
const EG = [0.02, 0.013, 0.005, 0.006];
function hr4tuft(gl, style) {
  const B = H4B[style];
  if (!B || !A) return;
  let host = null;
  A.root.traverse(o => {
    if (!host && o.isSkinnedMesh && /mk_body$/.test(mname(o))) host = o;
  });
  if (!host) return;
  const PM = host.parent.matrixWorld,
    v = new T.Vector3(),
    M = new T.Matrix4(),
    Mi = new T.Matrix4(),
    [y1, y0, two] = B;
  gl.scene.traverse(o => {
    if (!o.isSkinnedMesh || o.geometry.userData.h4 || !o.geometry.index) return;
    const g = o.geometry,
      P = g.attributes.position,
      N = g.attributes.normal,
      n = P.count;
    g.userData.h4 = 1;
    M.compose(o.position, o.quaternion, o.scale).premultiply(PM);
    Mi.copy(M).invert();
    const low = new Uint8Array(n),
      C = [];
    for (let s = 0; s < two; s++) C.push({ x: 0, z: 0, k: 0, i: -1 });
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      if (v.z > -0.09 || v.y > y1 + 0.012) continue;
      const c = C[two > 1 && v.x > -0.003 ? 1 : 0];
      if (v.y < y1) low[i] = 1;
      if (v.y > y1 - 0.008) {
        c.x += v.x;
        c.z += v.z;
        c.k++;
        c.i = i;
      }
    }
    if (C.some(c => !c.k)) return;
    const R = 18,
      U = 24,
      add = two * (R * U + 1),
      at = {},
      ix = [],
      I = g.index.array;
    for (const nm of ['skinIndex', 'skinWeight']) {
      const A0 = g.attributes[nm],
        F = new (nm === 'skinIndex' ? Uint16Array : Float32Array)((n + add) * 4);
      for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) F[4 * i + c] = A0.getComponent(i, c);
      at[nm] = F;
    }
    /*
     * the braid bends softly: head, upper and lower braid bone blend over a wide stretch (it sheared
     * like cut paper in a swing)
     */
    const bi = q => o.skeleton.bones.findIndex(b => BNM(b.name) === q || b.name === q),
      b0 = bi('head'),
      b1 = bi('hairB1'),
      b2 = bi('hairB2'),
      sm = (a, b, x) => {
        const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
      };
    if (b0 >= 0 && b1 >= 0 && b2 >= 0)
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(M);
        if (v.y > 0.645 || v.z > -0.085) continue;
        const d = sm(0.55, 0.4, v.y),
          h = (1 - d) * sm(0.545, 0.645, v.y);
        at.skinIndex.set([b2, b1, b0, 0], 4 * i);
        at.skinWeight.set([d, 1 - d - h, h, 0], 4 * i);
      }
    const P2 = new Float32Array((n + add) * 3),
      N2 = new Float32Array((n + add) * 3),
      nm = new T.Matrix3().getNormalMatrix(Mi);
    for (let i = 0; i < n; i++) {
      P2[3 * i] = P.getX(i);
      P2[3 * i + 1] = P.getY(i);
      P2[3 * i + 2] = P.getZ(i);
      N2[3 * i] = N.getX(i);
      N2[3 * i + 1] = N.getY(i);
      N2[3 * i + 2] = N.getZ(i);
    }
    for (let t = 0; t < I.length; t += 3)
      if (!(low[I[t]] && low[I[t + 1]] && low[I[t + 2]])) ix.push(I[t], I[t + 1], I[t + 2]);
    /* the tuft: a thin wound tie, then a full brush that narrows to a soft point, with shallow locks */
    const pf = t =>
      t < 0.13
        ? 0.0175 + 0.0035 * Math.sin((t / 0.13) * Math.PI)
        : 0.0125 +
          0.0165 *
            Math.sin((Math.min(1, (t - 0.13) / 0.3) * Math.PI) / 2) *
            Math.pow(Math.max(0, 1 - Math.max(0, (t - 0.3) / 0.7) ** 1.9), 0.72) -
          0.0125 * Math.max(0, (t - 0.3) / 0.7) ** 2;
    let w0 = n;
    C.forEach((c, s) => {
      c.x /= c.k;
      c.z /= c.k;
      const H = y1 + 0.008 - y0,
        put = (x, y, z, a, b, d) => {
          v.set(x, y, z).applyMatrix4(Mi);
          P2[3 * w0] = v.x;
          P2[3 * w0 + 1] = v.y;
          P2[3 * w0 + 2] = v.z;
          v.set(a, b, d).applyMatrix3(nm).normalize();
          N2[3 * w0] = v.x;
          N2[3 * w0 + 1] = v.y;
          N2[3 * w0 + 2] = v.z;
          for (const q of ['skinIndex', 'skinWeight'])
            for (let e = 0; e < 4; e++) at[q][4 * w0 + e] = at[q][4 * c.i + e];
          return w0++;
        };
      const at0 = w0,
        cur = t => [c.x + (two > 1 ? (s ? 1 : -1) * 0.012 * t * t : 0.01 * t * t), c.z - 0.006 * Math.sin(t * 2)];
      for (let r = 0; r < R; r++) {
        const t = r / R,
          sl = (pf(t + 0.01) - pf(Math.max(0, t - 0.01))) / (H * 0.02),
          [X, Z] = cur(t);
        for (let u = 0; u < U; u++) {
          const a = (u / U) * 2 * Math.PI,
            tw = 5 * a + t * 2.4,
            lk = t < 0.13 ? 0 : 0.1 * Math.min(1, (t - 0.13) * 6),
            rr = pf(t) * (1 + lk * Math.cos(tw));
          put(
            X + Math.cos(a) * rr,
            y1 + 0.008 - H * t,
            Z + Math.sin(a) * rr,
            Math.cos(a) + 5 * lk * Math.sin(tw) * -Math.sin(a),
            sl,
            Math.sin(a) + 5 * lk * Math.sin(tw) * Math.cos(a),
          );
        }
      }
      const [X, Z] = cur(1),
        tip = put(X, y0, Z, 0, -1, 0);
      for (let r = 0; r < R - 1; r++)
        for (let u = 0; u < U; u++) {
          const a = at0 + r * U + u,
            b = at0 + r * U + ((u + 1) % U);
          ix.push(a, b, a + U, b, b + U, a + U);
        }
      for (let u = 0; u < U; u++) ix.push(at0 + (R - 1) * U + u, at0 + (R - 1) * U + ((u + 1) % U), tip);
    });
    g.setIndex(
      n + add > 65535 ? new T.BufferAttribute(new Uint32Array(ix), 1) : new T.BufferAttribute(new Uint16Array(ix), 1),
    );
    for (const k of Object.keys(g.attributes)) if (!/^(position|normal|skin)/.test(k)) g.deleteAttribute(k);
    g.setAttribute('position', new T.BufferAttribute(P2, 3));
    g.setAttribute('normal', new T.BufferAttribute(N2, 3));
    g.setAttribute('skinIndex', new T.BufferAttribute(at.skinIndex, 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(at.skinWeight, 4));
    g.boundingSphere = null;
    g.boundingBox = null;
  });
}

// The 3D characters: soft ends of the hair
/*
 * long loose hair: head, upper and lower hair bones blend over a wide stretch and round the sides,
 * and the lengths follow the head a little more
 *    (they were tied to one bone each, so the lengths tore into flaps at the neck in a batting stance)
 */
function hr4soft(gl, style) {
  if (H4B[style] || !A) return;
  let host = null;
  A.root.traverse(o => {
    if (!host && o.isSkinnedMesh && /mk_body$/.test(mname(o))) host = o;
  });
  if (!host) return;
  const PM = host.parent.matrixWorld,
    v = new T.Vector3(),
    M = new T.Matrix4(),
    sm = (a, b, x) => {
      const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
  gl.scene.traverse(o => {
    if (!o.isSkinnedMesh || o.geometry.userData.h4) return;
    const g = o.geometry,
      P = g.attributes.position,
      S = g.attributes.skinIndex,
      W = g.attributes.skinWeight,
      n = P.count,
      bi = q => o.skeleton.bones.findIndex(b => BNM(b.name) === q || b.name === q),
      hd = bi('head');
    const CH = [
      ['B', 180],
      ['R', -112],
      ['RF', -60],
      ['LF', 60],
      ['L', 112],
    ].map(([k, a]) => ({ a, u: bi('hair' + k + '1'), d: bi('hair' + k + '2') }));
    if (hd < 0 || CH.some(c => c.u < 0 || c.d < 0)) return;
    const hb = new Map();
    CH.forEach((c, k) => {
      hb.set(c.u, k);
      hb.set(c.d, k);
    });
    const seen = new Set(),
      on = new Uint8Array(n);

    for (let i = 0; i < n; i++)
      for (let c = 0; c < 4; c++)
        if (W.getComponent(i, c) > 0.02 && hb.has(S.getComponent(i, c))) {
          seen.add(hb.get(S.getComponent(i, c)));
          on[i] = 1;
        }
    if (seen.size < 3) return;
    M.compose(o.position, o.quaternion, o.scale).premultiply(PM);
    const I2 = new Uint16Array(n * 4),
      W2 = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < 4; c++) {
        I2[4 * i + c] = S.getComponent(i, c);
        W2[4 * i + c] = W.getComponent(i, c);
      }
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      if (!on[i] && v.y > 0.7) continue;
      const az = (Math.atan2(v.x + 0.0028, v.z - 0.01) * 180) / Math.PI;

      const q = CH.map(c => {
          let d = Math.abs(az - c.a) % 360;
          return d > 180 ? 360 - d : d;
        }),
        or = [0, 1, 2, 3, 4].sort((a, b) => q[a] - q[b]),
        c0 = CH[or[0]],
        c1 = CH[or[1]],
        f = 0.5 * sm(0, 1, q[or[0]] / ((q[or[0]] + q[or[1]]) / 2 || 1));
      const all = (1 - sm(0.44, 0.74, v.y)) * H4F;
      const lo = sm(0.56, 0.4, v.y) * all,
        up = all - lo;
      const C = [
        [hd, 1 - all],
        [c0.u, up * (1 - f) + lo * (1 - f) * 0.5],
        [c1.u, (up + lo * 0.5) * f],
        [c0.d, lo * 0.5],
      ];
      let t = 0;
      C.forEach(c => (t += c[1]));
      C.forEach((c, j) => {
        I2[4 * i + j] = c[0];
        W2[4 * i + j] = c[1] / t;
      });
    }
    g.userData.h4 = 1;
    g.setAttribute('skinIndex', new T.BufferAttribute(I2, 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(W2, 4));
  });
}

// The 3D characters: the hair
const H4F = 0.62;
/*
 * hair never passes through the body: every point of a hair style that would end up inside the
 * chest, the arms or the hands is moved to their outside (worked out on the graphics card, in every
 * pose). Hair hanging behind a backpack or wings is laid flat between them and the back.
 * Sizes are in body space: the character standing still, 1 = about her height.
 */
const HB_OFF = typeof location !== 'undefined' && /[?&]hairbody=0\b/.test(location.search),
  HB_ARMS = [
    ['upper_armL', 'forearmL', 0.041],
    ['forearmL', 'handL', 0.034],
    ['handL', 'middle1L', 0.056],
    ['upper_armR', 'forearmR', 0.041],
    ['forearmR', 'handR', 0.034],
    ['handR', 'middle1R', 0.056],
  ],
  HB_GLSL = `
uniform mat4 uHbW, uHbM; uniform mat3 uHbC; uniform vec4 uHbA[6]; uniform vec3 uHbB[6]; uniform float uHbT; uniform vec4 uHbK, uHbL;
float hbS(float a, float b, float x) { return smoothstep(a, b, x); }
vec3 hbOut(vec3 c, float loose, float hy) { // hy: how high on the head the point grows
  vec3 c0 = c;
  // chest and neck: an oval that narrows at the shoulders
  float up = hbS(.575, .645, c.y); vec2 e = mix(vec2(.080, .078), vec2(.034, .034), up) + uHbT, m = vec2(-.003, mix(.028, .012, up)), q = (c.xz - m) / e; float l = length(q);
  if (l < 1.18 && l > .001) c.xz = m + q / l * (1.02 + l * .1356) * e;
  // locks in front rest on the chest instead of standing out in the air
  float zf = m.y + e.y * sqrt(max(0., 1. - min(1., q.x * q.x * .6))) + .03, df = c.z - zf;
  if (df > 0.) c.z = mix(c.z, zf + .045 * (1. - exp(-df / .045)), 1. - hbS(.58, .68, c.y));
  // behind a backpack (uHbK.w = 1) or wings (2): laid flat; a thin braid lies over the backpack (3)
  if (uHbK.w > .5) {
    float in3 = uHbK.w > 2.5 ? 1. : 0., side = 1. - hbS(uHbL.x, uHbL.x + .04, abs(c.x + .003)), top = 1. - hbS(uHbL.y, uHbL.z, c.y), w = side * top * (1. - hbS(.03, .085, hy)); // never into the back of the head
    float zb = m.y - e.y * sqrt(max(0., 1. - min(1., q.x * q.x))), pl = uHbK.x - max(0., c.y - uHbK.y) * uHbK.z - uHbL.w * hbS(.085, .17, abs(c.x)), room = max(.012, zb - pl), d = zb - c.z;
    if (in3 > .5) { float a = -.03, far = pl - .05; if (c.z < a) c.z = mix(c.z, c.z < far ? c.z : pl + (c.z - a) / (far - a) * (far - pl), w); }
    else if (d > room * .4) { float r = room * .6; c.z = mix(c.z, zb - room * .4 - r * (1. - exp(-(d - room * .4) / r)), w); }
  }
  // arms and hands: hair hanging across an arm goes round it, always to one side
  for (int i = 0; i < 6; i++) {
    vec3 a = uHbA[i].xyz, ba = uHbB[i] - a, r = c - a; float R = uHbA[i].w, L2 = dot(ba, ba), h = clamp(dot(r, ba) / L2, 0., 1.); r -= ba * h;
    if (dot(r, r) > R * R * 4.5) continue;
    vec3 ax = ba / sqrt(L2), dn = vec3(0., -1., 0.) + ax * ax.y; float v = dot(r, dn); vec3 s = r - dn * v, o = vec3(c.x + .003, 0., c.z - .02); o -= ax * dot(o, ax); s += normalize(o + 1e-5) * R * .7;
    float t = v * length(dn) / (R * 2.), f = 1. - t * t; if (f <= 0.) continue; f = f * f * R; float n = length(s), H = R * 1.5;
    if (n < H) c += s / max(n, 1e-4) * (f + n * (1. - f / H) - n);
  }
  return mix(c0, c, loose);
}
`;
function hairBody(mat, P, uM) {
  // uM: hair mesh -> head space, the same one the strands use
  const rest = P.wearRest || (WEAR && WEAR.captureRest(P));
  if (HB_OFF || !rest || !rest.bone.chest) return;
  const W = new T.Matrix4(),
    I = new T.Matrix4(),
    C = new T.Matrix3(),
    R = rest.bone.chest,
    v = new T.Vector3(),
    A = HB_ARMS.map(() => new T.Vector4()),
    B = HB_ARMS.map(() => new T.Vector3()),
    at = (n, o) => o.copy(v.setFromMatrixPosition(P.bones[n].matrixWorld).applyMatrix4(W)),
    U =
      P.hairB ||
      (P.hairB = { thick: { value: 0 }, back: { value: new T.Vector4() }, area: { value: new T.Vector4() } });
  const place = () => {
    W.copy(P.bones.chest.matrixWorld).invert().premultiply(R);
    I.copy(W).invert();
    C.setFromMatrix4(I);
    HB_ARMS.forEach(([a, b, r], i) => {
      at(a, B[i]);
      A[i].set(B[i].x, B[i].y, B[i].z, r + U.thick.value * 0.8);
      at(b, B[i]);
      if (i % 3 === 2) B[i].lerpVectors(v.set(A[i].x, A[i].y, A[i].z), B[i], 1.5); // a closed hand reaches past its knuckles
    });
  };
  // the graphics card asks for these four right before the hair is drawn (the bones are in place by then): one look at the bones per picture
  let read = 15;
  const now = (bit, value) => ({
    get value() {
      if (read & bit) {
        place();
        read = 0;
      }
      read |= bit;
      return value;
    },
  });
  const ob = mat.onBeforeCompile,
    ck = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey() : '';
  mat.onBeforeCompile = (sh, r) => {
    if (ob) ob.call(mat, sh, r);
    Object.assign(sh.uniforms, {
      uHbW: now(1, W),
      uHbM: uM,
      uHbC: now(2, C),
      uHbA: now(4, A),
      uHbB: now(8, B),
      uHbT: U.thick,
      uHbK: U.back,
      uHbL: U.area,
    });
    sh.vertexShader =
      HB_GLSL +
      sh.vertexShader.replace(
        '#include <skinning_vertex>',
        `#include <skinning_vertex>
{ float yb = (uHbM * vec4(position, 1.)).y, lo = 1. - smoothstep(.20, .38, yb); if (lo > 0.) { mat3 mm = mat3(modelMatrix); float sc = length(mm[0]);
  vec3 cb = (uHbW * modelMatrix * vec4(transformed, 1.)).xyz; vec3 dw = uHbC * (hbOut(cb, lo, yb) - cb); transformed += (dw * mm) / (sc * sc); } }`,
      );
  };
  mat.customProgramCacheKey = () => 'hb2' + ck;
}
function hr3(mat, tex) {
  const ob = mat.onBeforeCompile,
    ck = mat.customProgramCacheKey(),
    C0 = mat.clone,
    kd = tex ? 't' : 'p';
  mat.alphaToCoverage = true;
  mat.userData.strands = !!tex;
  mat.onBeforeCompile = (sh, r) => {
    if (ob) ob.call(mat, sh, r);
    sh.uniforms.uHn = h3noise();
    if (tex) sh.uniforms.uHt = { value: tex };
    const solid = !r || !r.getContextAttributes || r.getContextAttributes()?.alpha; // a see-through page: hard edges only, or the page would show through the hair
    sh.vertexShader =
      'attribute vec3 aHr; varying vec3 vFl3, vBn3, vHr; varying vec2 vHuv;\n' +
      sh.vertexShader.replace(
        '#include <skinnormal_vertex>',
        `#include <skinnormal_vertex>
{ mat3 h3 = mat3(uHd9); vec3 hp = (uHd9 * vec4(position, 1.)).xyz, hn = normalize(h3 * normal); float cr = smoothstep(.10, .34, hp.y);
  vec3 fd = normalize(vec3(0., -1., 0.) * (1. - cr * .9) + vec3(hp.x, 0., hp.z) * cr * 4.); fd -= hn * dot(hn, fd); fd = fd * h3; vec3 sn = normalize(vec3(hp.x, max(hp.y - .12, -.12) , hp.z)) * h3;
  #ifdef USE_SKINNING
  fd = mat3(skinMatrix) * fd; sn = mat3(skinMatrix) * sn;
  #endif
  vFl3 = normalMatrix * fd; vBn3 = normalMatrix * sn; vHuv = uv; vHr = aHr; }`,
      );
    let f = sh.fragmentShader;
    f =
      'varying vec3 vFl3, vBn3, vHr; varying vec2 vHuv; float h3s = .5, a3c = 1.;\n#define H3MIN ' +
      (solid ? '.5' : '.03') +
      '\n' +
      (tex ? 'uniform sampler2D uHt;\n' : '') +
      H3N +
      f;
    f = f.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\n' +
        (tex
          ? H3CUT +
            `
{ vec4 t3 = texture2D(uHt, vHuv); h3s = t3.r; float g3 = clamp((t3.r - .5) * 1.7 + .5, .12, .84); diffuseColor.rgb *= g3 * 2. * mix(.5, 1.1, smoothstep(.15, .92, dot(normalize(vNormal) * (gl_FrontFacing ? 1. : -1.), normalize(vBn3)))); }`
          : '') +
        `
{ float az = atan(vHd9.x, -vHd9.z) / 6.2831853, dz = min(fwidth(az), fwidth(fract(az + .5))), y3 = vHd9.y, ${HAIR_WAVE} , k3 = ` +
        (tex ? 'step(1. - 32. / float(textureSize(uHt, 0).y), vHuv.y)' : '1.') +
        `;
  ` +
        (tex ? HAIR_TIPS.cards : HAIR_TIPS.solid) +
        `  float s1 = h3n(vec2((az + wv) * 64., y3 * 5.)).r, s2 = h3n(vec2((az + wv) * 192., y3 * 9.)).g, s3 = h3n(vec2((az + wv) * 384., y3 * 14.)).b;
  float w1 = 1. - smoothstep(.25, .8, dz * 64.), w2 = 1. - smoothstep(.25, .8, dz * 192.), w3 = 1. - smoothstep(.25, .8, dz * 384.), v3 = (s1 - .5) * .24 * w1 + (s2 - .5) * .9 * w2 + (s3 - .5) * .75 * w3;
  h3s = mix(h3s, clamp(.5 + v3 * .8, 0., 1.), k3); diffuseColor.rgb *= 1. + v3 * .7 * k3; diffuseColor.rgb *= pow(vec3(1. - .5 * smoothstep(0., 1., vHr.x)), vec3(.9, 1.05, 1.15));` +
        (!tex ? ' diffuseColor.rgb *= mix(1.13, .93, smoothstep(-.18, .30, y3)); }' : ' }'),
    );
    f = f
      .replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\n' +
          (tex
            ? 'normal = normalize(mix(normal, normalize(vBn3), .42));'
            : 'normal = normalize(mix(normal, normalize(vBn3), .45));'),
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = max(roughnessFactor, .78);',
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
{ vec3 c5 = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse; float r5 = max(c5.r, max(c5.g, c5.b)) / max(.004, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))), k5 = r5 > .85 ? (.85 + .3 * (1. - exp((.85 - r5) / .3))) / r5 : 1.; reflectedLight.directDiffuse *= k5; reflectedLight.indirectDiffuse *= k5; } // a strong lamp right above (Boxing) must not bleach the crown
#if NUM_DIR_LIGHTS > 0
{ vec3 L3 = directionalLights[0].direction, V3 = normalize(vViewPosition), H3 = normalize(L3 + V3), F3 = normalize(vFl3 + 1e-4), c3 = diffuseColor.rgb; float nl = smoothstep(-.05, .55, dot(normal, L3)), j3 = (h3s - .5) * .34;
  float a = dot(normalize(F3 + normal * (.06 + j3)), H3), b = dot(normalize(F3 + normal * (-.16 + j3)), H3), p1 = pow(max(0., 1. - a * a), 40.), p2 = pow(max(0., 1. - b * b), 16.);
  reflectedLight.directSpecular += min(c3 * .5 + .02, directionalLights[0].color * nl * ((c3 * .75 + .018) * p1 * smoothstep(.1, .95, h3s) * 1.3 + c3 * .3 * p2 * (.3 + h3s)) * ` +
          (tex ? '.5' : '.42') +
          `); ` +
          (!tex
            ? `float hb = dot(normalize(vBn3), normalize(mix(L3, V3, .45) + vec3(0., .25, 0.))), q4 = smoothstep(.62, .80, hb + j3 * .55) * (1. - smoothstep(.84, .97, hb + j3 * .55)); reflectedLight.directSpecular += (c3 * .55 + .022) * q4 * nl * (.15 + 1.7 * h3s) * 1.25; `
            : '') +
          `}
#endif`,
      );

    f = f.replace(
      '#include <opaque_fragment>',
      '#include <opaque_fragment>\n' + (solid ? '' : 'gl_FragColor.a *= a3c;'),
    );
    sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'hr6' + kd + ck;
  mat.clone = function () {
    const y = C0.call(this);
    y.onBeforeCompile = this.onBeforeCompile;
    y.customProgramCacheKey = this.customProgramCacheKey;
    y.clone = this.clone;
    return y;
  };
}

// The 3D characters: wool, denim and cotton
/*
 * cloth: a pattern in the figure's own rest shape, so it stays put on the body. kinds: 1 fleece, 2
 * knit, 3 jersey, 4 denim, 5 rib, 6 canvas
 */
const FBU = { value: null };
let FabM = null;
const FBV = '\nuniform vec4 uFb; varying vec3 vFp3, vFn3;\n',
  FBVB = '#include <begin_vertex>\nvFp3 = position * uFb.w + uFb.xyz; vFn3 = normal;',
  FBF =
    `varying vec3 vFp3, vFn3; uniform vec4 uFb;` +
    H3N +
    `
vec3 fab3(vec3 c, float k) { if (k < .5) return c; vec3 a = abs(vFn3); vec2 u = a.y > .85 * length(vFn3) ? vFp3.xz : a.z >= a.x ? vFp3.xy : vFp3.zy; float px = length(fwidth(vFp3)); u += 7.;
  float cl = h3n(u * 34.).g * .6 + h3n(u * 90.).b * .4 - .5;
  #define FD(f) (1. - smoothstep(.22, .6, px * f))
  if (k < 1.5) { return c * (1. + cl * .13 + (h3n(u * 420.).g - .5) * .26 * FD(420.)); }
  if (k < 2.5) { float w = 72., x = fract(u.x * w) - .5, y = fract(u.y * w * 1.15 + abs(x) * 1.1) - .5, g = smoothstep(.5, .28, abs(x)), v = smoothstep(.5, .18, abs(y)); return c * (1. + cl * .06 + (mix(.66, 1.1, g * mix(.62, 1., v)) - .93) * FD(w)); }
  if (k < 3.5) { return c * (1. + cl * .09 + sin(u.x * 1700.) * .05 * FD(270.) + (h3n(u * vec2(300., 90.)).g - .5) * .09 * FD(300.)); }
  if (k < 4.5) { float t = sin((u.x + u.y) * 1080.) * FD(172.), s = (h3n(u * vec2(420., 45.)).b - .5) * FD(420.), fd = smoothstep(.2, 1., vFn3.z / length(vFn3)) * smoothstep(-.62, -.42, vFp3.y) * smoothstep(-.05, -.28, vFp3.y); c = mix(c, c * 1.45 + .02, fd * .5 * (.75 + cl)); return c * (1. + t * .12 + s * .4 + cl * .14); }
  if (k < 5.5) { float x = abs(fract(u.x * 84.) - .5) * 2.; return c * (1. + (smoothstep(1., .45, x) * .3 - .22) * FD(84.)); }
  float t = sin(u.x * 1500.) * sin(u.y * 1500.); return c * (1. + t * .07 * FD(240.) + cl * .05); }
`,
  FBC = k => '#include <color_fragment>\ndiffuseColor.rgb = fab3(diffuseColor.rgb, ' + k + ');',
  FBR = k =>
    `#include <opaque_fragment>\n{ float k4 = ${k}; if (k4 > .5 && k4 < 5.5) { float r4 = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 2.6); gl_FragColor.rgb += gl_FragColor.rgb * r4 * (k4 < 2.5 ? .42 : .16); } }`;
function fabU() {
  if (FBU.value) return FBU;
  let s = null;
  A.root.traverse(o => {
    if (!s && o.isSkinnedMesh && /body_|mk_/.test(mname(o))) {
      const m = new T.Matrix4();
      for (let q = o; q && q !== A.root; q = q.parent) {
        q.updateMatrix();
        m.premultiply(q.matrix);
      }
      s = m.elements;
    }
  });
  FBU.value = s ? new T.Vector4(s[12], s[13], s[14], s[0]) : new T.Vector4(0, 0, 0, 1);
  return FBU;
}
function fabStd(hex, o, k) {
  if (!k) return std(hex, o);
  if (!FabM)
    FabM = class extends T.MeshStandardMaterial {
      onBeforeCompile(s) {
        const k = (+this.userData.fab || 0).toFixed(1);
        s.uniforms.uFb = fabU();
        s.uniforms.uHn = h3noise();
        s.vertexShader = FBV + s.vertexShader.replace('#include <begin_vertex>', FBVB);
        s.fragmentShader =
          FBF +
          s.fragmentShader.replace('#include <color_fragment>', FBC(k)).replace('#include <opaque_fragment>', FBR(k));
      }
      customProgramCacheKey() {
        return 'fab' + (this.userData.fab || 0);
      }
    };
  const m = new FabM(Object.assign({ color: new T.Color(hex), roughness: 0.62, metalness: 0 }, o || {}));
  m.userData.fab = k;
  return m;
}
function std(hex, o) {
  return new T.MeshStandardMaterial(Object.assign({ color: new T.Color(hex), roughness: 0.62, metalness: 0 }, o || {}));
}

// The 3D characters: the face, and all colors of one player
function faceMat(L) {
  // skin + mouth (lips, line, open fill, teeth) + blush, from the head's own vertex attributes
  const skin = hexOf(OPT.skins, L.skin, 'peach'),
    m = std(skin, { roughness: 0.58 });
  const lip = new T.Color(skin).lerp(new T.Color('#d0606e'), 0.55),
    line = new T.Color('#5a2428'),
    fill = new T.Color('#5C1620'),
    teeth = new T.Color('#F6F1EA'),
    blush = new T.Color('#ff7f93');
  const sv = (() => {
      const h = {};
      new T.Color(skin).getHSL(h);
      return h.l;
    })(),
    bk = (L.blush ?? 0.45) * Math.max(0.35, Math.min(1, (sv - 0.2) / 0.55));
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, {
      cLip: { value: lip },
      cLine: { value: line },
      cFill: { value: fill },
      cTeeth: { value: teeth },
      cBlush: { value: blush },
      kBlush: { value: bk * 0.55 },
    });
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float mk_lips, mk_line, mk_fill, mk_teeth, mk_blush; varying vec4 vMk; varying float vBl;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvMk = vec4(mk_lips, mk_line, mk_fill, mk_teeth); vBl = mk_blush;',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec3 cLip, cLine, cFill, cTeeth, cBlush; uniform float kBlush; varying vec4 vMk; varying float vBl;',
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, cBlush, clamp(vBl, 0., 1.) * kBlush);\ndiffuseColor.rgb = mix(diffuseColor.rgb, cLip, clamp(vMk.x, 0., 1.) * .8);\ndiffuseColor.rgb = mix(diffuseColor.rgb, cFill, clamp(vMk.z, 0., 1.));\ndiffuseColor.rgb = mix(diffuseColor.rgb, cTeeth, clamp(vMk.w, 0., 1.));\ndiffuseColor.rgb = mix(diffuseColor.rgb, cLine, clamp(vMk.y * 1.2, 0., 1.));',
      );
  };
  m.customProgramCacheKey = () => 'gnface';
  return m;
}
function makeMats(L) {
  const skin = hexOf(OPT.skins, L.skin, 'peach'),
    hair = hexOf(OPT.haircol, L.hair, 'darkbrown'),
    top = L.topHex || hexOf(OPT.topcol, L.topcol, 'gray');
  const top2 = L.pattern === 'two_tone' ? (L.topcol2 ? hexOf(OPT.topcol, L.topcol2, 'white') : '#F2F2EE') : top;
  const tk = L.fab ?? ({ hoodie: 1, zip_hoodie: 1, sweater: 2 }[L.top] || 3);
  const in2 = /tshirt|sweater/.test(L.top || '') ? { side: T.DoubleSide, shadowSide: T.BackSide } : null;
  const eU = { uLid: { value: 0 }, uGz: { value: new T.Vector2() } },
    eS = new T.Color(skin);
  return {
    'MAT-jen_skin': faceMat(L),
    'MAT-body_skin': std(
      skin,
      /tank|dress/.test(L.top || '')
        ? { roughness: 0.58, side: T.DoubleSide, shadowSide: T.BackSide }
        : { roughness: 0.58 },
    ),
    'MAT-mk_hair': std(hair, { roughness: 0.45 }),
    'MAT-jen_brow': std(shade(hair, -0.05)),
    'MAT-jen_eye_brown': eyeMat(hexOf(OPT.eyecol, L.eye, 'brown'), 'L', eU, eS),
    'MAT-jen_eye_brown.R': eyeMat(hexOf(OPT.eyecol, L.eye, 'brown'), 'R', eU, eS),
    'MAT-jen_liner': std('#2b1a16', { roughness: 0.8 }),
    'MAT-body_hoodie': fabStd(top, in2, tk),
    'MAT-body_hoodie2': fabStd(top2, in2, tk),
    'MAT-body_hoodie_line': std(shade(top, -0.14)),
    'MAT-mk_rib': fabStd(shade(top, -0.05), null, L.fab == null || L.rib ? 5 : L.fab),
    'MAT-mk_zip': std('#cfd3da', { metalness: 0.6, roughness: 0.3 }),
    'MAT-body_white': std('#F4F2EE'),
    'MAT-body_jeans': fabStd(L.pants || '#2F3D63', { roughness: 0.8 }, 4),
    'MAT-body_jeans_seam': std('#d9a441'),
    'MAT-mk_skirt': fabStd(
      L.pants && L.bottom !== 'jeans' ? L.pants : top,
      { roughness: 0.7, side: T.DoubleSide },
      /dress/.test(L.top) ? 3 : 4,
    ),
    'MAT-mk_legs': std(OPT.legs[L.legs] ? '#' + OPT.legs[L.legs] : skin),
    'MAT-body_shoe': std(
      OPT.shoecol[L.shoecol]
        ? '#' + OPT.shoecol[L.shoecol]
        : /^[0-9a-f]{6}$/i.test(L.shoecol || '')
          ? '#' + L.shoecol
          : '#F4F4F4',
    ),
    'MAT-body_sole': std('#FFFFFF'),
    'MAT-body_outsole': std('#9aa0aa'),
    'MAT-body_lace': std('#FFFFFF'),
    'MAT-body_shoe_seam': std('#c7ccd6'),
    eyeU: eU,
  };
}

// The 3D characters: longer work, bit by bit, between pictures
/*
 * a new face or hair style takes a phone a tenth of a second or more to work out. In a game that is done in slices of a few
 * milliseconds; the player already stands there with the plain shading. A still picture waits for it (settled), and
 * settleNow finishes it on the spot.
 */
const JOBS = [];
let jobTimer = 0;
const straight = steps => {
  while (!steps.next().done);
};
function inSlices(P, steps, key) {
  JOBS.push({ steps, key, owners: [P] });
  P.busy = (P.busy || 0) + 1;
  if (!jobTimer) jobTimer = setTimeout(jobSlice, 0);
}
/* the same work is already going on for someone else: wait for it too */
function joinJob(P, key) {
  const j = JOBS.find(q => q.key === key);
  if (!j || j.owners.includes(P)) return;
  j.owners.push(P);
  P.busy = (P.busy || 0) + 1;
}
function jobDone(j) {
  JOBS.splice(JOBS.indexOf(j), 1);
  for (const P of j.owners) {
    P.busy--;
    if (P.busy || !P.pj) continue;
    pjDrop(P); // drawn as one with the plain shading: once more
    P.pjW = 2;
  }
}
function jobSlice() {
  const until = performance.now() + 7;
  while (JOBS.length && performance.now() < until) {
    const j = JOBS[0];
    try {
      if (j.steps.next().done) jobDone(j);
    } catch (error) {
      jobDone(j);
      report(error);
    }
  }
  jobTimer = JOBS.length ? setTimeout(jobSlice, 0) : 0;
}
function settleNow(P) {
  for (const j of JOBS.filter(q => q.owners.includes(P))) {
    straight(j.steps);
    jobDone(j);
  }
}

// The 3D characters: the shading of a figure, kept for the next time
/*
 * the head's shape keys (nose, eyes, mouth) have no normals in the game file, so a nose was drawn
 * with the flat face's shading and vanished from the front. Re-shade the head from its current shape:
 * smooth normals over welded positions.
 */
/* the same face with the same shape keys always gets the same shading, so it is worked out once */
const RSH = new Map();

function rshKey(P, inf) {
  const a = new Uint32Array(P.array.buffer, P.array.byteOffset, P.array.byteLength >> 2);
  let h = 2166136261,
    g = 5381;
  for (let i = 0; i < a.length; i++) {
    h = Math.imul(h ^ a[i], 16777619);
    g = (Math.imul(g, 33) + a[i]) | 0;
  }
  return a.length + '|' + h + '|' + g + '|' + Array.from(inf, x => +x.toFixed(5)).join();
}
/* shadings worked out earlier are read from the phone's Cache (one file, newest 44 faces) */
const NRM = new Map(),
  NRU = 'gn-nrm-1.bin';
let nrT = 0;
const nrOn = () => typeof window !== 'undefined' && window.caches && true;
const nrUrl = () => new URL(R0 + 'char/' + NRU, document.baseURI).href;
async function nrRead() {
  const b = await caches
    .open('gn-nrm')
    .then(c => c.match(nrUrl()))
    .then(r => r && r.arrayBuffer());
  if (!b || b.byteLength < 8) return;
  const hl = new Uint32Array(b, 0, 1)[0],
    H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl)));
  let o = 4 + hl;
  o += o & 1;
  const known = [];
  for (const [k, n] of H) {
    if (!NRM.has(k)) known.push([k, new Int16Array(b, o, n)]);
    o += n * 2;
  }
  /* what this page has used itself counts as newest */
  const own = [...NRM];
  NRM.clear();
  for (const [k, v] of known.concat(own)) NRM.set(k, v);
}
if (nrOn()) nrRead().catch(() => {});
function nrSave() {
  nrT = 0;
  const go = async () => {
    try {
      await nrRead().catch(() => {}); /* another screen may have added faces meanwhile */
      const E = [...NRM].slice(-44),
        h = new TextEncoder().encode(JSON.stringify(E.map(([k, v]) => [k, v.length]))),
        P = [new Uint32Array([h.length]), h];
      if (h.length & 1) P.push(new Uint8Array(1));
      for (const [, v] of E) P.push(v);
      const c = await caches.open('gn-nrm');
      await c.put(nrUrl(), new Response(new Blob(P)));
    } catch (error) {
      report(error);
    }
  };
  window.requestIdleCallback ? requestIdleCallback(go, { timeout: 4000 }) : go();
}
function nrGet(k, A) {
  const v = nrOn() && NRM.get(k);
  if (!v || v.length !== A.length) return false;
  for (let i = 0; i < v.length; i++) A[i] = v[i] / 32767;
  NRM.delete(k);
  NRM.set(k, v);

  return true;
}
function nrPut(k, A) {
  if (!nrOn()) return;
  const v = new Int16Array(A.length);
  for (let i = 0; i < v.length; i++) v[i] = Math.round(A[i] * 32767);
  NRM.delete(k);
  NRM.set(k, v);
  if (NRM.size > 60) NRM.delete(NRM.keys().next().value);
  if (!nrT) nrT = setTimeout(nrSave, 6000);
}
function reshade(m, P0) {
  const g = m.geometry,
    N = g.attributes.normal,
    P = g.attributes.position;
  if (P0) for (const j of JOBS.filter(q => q.key === m)) jobDone(j); // the face changed again
  if (!N || !(P.array instanceof Float32Array) || !(N.array instanceof Float32Array)) return reshade0(m);
  const k = rshKey(P, m.morphTargetInfluences || []),
    c = RSH.get(k);
  if (c && c.length === N.array.length) {
    N.array.set(c);
    N.needsUpdate = true;
    return;
  }
  const keep = () => {
    if (RSH.size > 47) RSH.delete(RSH.keys().next().value);
    RSH.set(k, N.array.slice());
  };
  if (nrGet(k, N.array)) {
    N.needsUpdate = true;
    return keep();
  }
  const work = (function* () {
    yield* reshadeSteps(m);
    nrPut(k, N.array);
    keep();
  })();
  if (P0 && P0.soon) inSlices(P0, work, m);
  else straight(work);
}
const reshade0 = m => straight(reshadeSteps(m));
function* reshadeSteps(m) {
  const g = m.geometry,
    P = g.attributes.position,
    n = P.count,
    ma = g.morphAttributes.position || [],
    inf = m.morphTargetInfluences || [],
    rel = g.morphTargetsRelative;
  if (!g.attributes.normal) return;
  const p = new Float32Array(P.array);
  for (let k = 0; k < ma.length; k++) {
    const w = inf[k];
    if (!w) continue;
    const d = ma[k].array;
    if (rel) for (let i = 0; i < p.length; i++) p[i] += w * d[i];
    else for (let i = 0; i < p.length; i++) p[i] += w * (d[i] - P.array[i]);
  }
  let key = g.userData.weld;
  if (!key) {
    const a = P.array,
      map = { size: 0 };
    key = new Int32Array(n);
    let sz = 16;
    while (sz < n * 2) sz *= 2;
    const M = sz - 1,
      H = new Int32Array(sz).fill(-1),
      Q = new Int32Array(3 * n);
    for (let i = 0; i < n; i++) {
      const x = (Q[3 * i] = Math.round(a[3 * i] * 1e5)),
        y = (Q[3 * i + 1] = Math.round(a[3 * i + 1] * 1e5)),
        z = (Q[3 * i + 2] = Math.round(a[3 * i + 2] * 1e5));
      let h = Math.imul(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791), 2654435761);
      h = (h ^ (h >>> 15)) & M;
      for (;;) {
        const j = H[h];
        if (j < 0) {
          H[h] = i;
          key[i] = map.size++;
          break;
        }
        if (Q[3 * j] === x && Q[3 * j + 1] === y && Q[3 * j + 2] === z) {
          key[i] = key[j];
          break;
        }
        h = (h + 1) & M;
      }
    }
    g.userData.weld = key;
    g.userData.nw = map.size;
    yield;
  }
  const acc = new Float32Array(g.userData.nw * 3),
    idx = g.index ? g.index.array : null,
    tn = idx ? idx.length : n;
  for (let t = 0; t < tn; t += 3) {
    const a = idx ? idx[t] : t,
      b = idx ? idx[t + 1] : t + 1,
      c = idx ? idx[t + 2] : t + 2;
    const ux = p[3 * b] - p[3 * a],
      uy = p[3 * b + 1] - p[3 * a + 1],
      uz = p[3 * b + 2] - p[3 * a + 2],
      vx = p[3 * c] - p[3 * a],
      vy = p[3 * c + 1] - p[3 * a + 1],
      vz = p[3 * c + 2] - p[3 * a + 2];
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    for (const v of [a, b, c]) {
      const k3 = 3 * key[v];
      acc[k3] += nx;
      acc[k3 + 1] += ny;
      acc[k3 + 2] += nz;
    }
  }
  yield;
  // smooth the normal field a little: the sculpted head has faint terraces (horizontal lines on the forehead)
  let E = g.userData.edges;
  if (!E) {
    let sz = 16;
    while (sz < tn * 2) sz *= 2;
    const M = sz - 1,
      H = new Int32Array(sz).fill(-1),
      ea = new Int32Array(2 * tn);
    let en = 0;
    for (let t = 0; t < tn; t += 3) {
      const v0 = key[idx ? idx[t] : t],
        v1 = key[idx ? idx[t + 1] : t + 1],
        v2 = key[idx ? idx[t + 2] : t + 2];
      for (let s = 0; s < 3; s++) {
        const x = s === 0 ? v0 : s === 1 ? v1 : v2,
          y = s === 0 ? v1 : s === 1 ? v2 : v0;
        if (x === y) continue;
        const lo = x < y ? x : y,
          hi = x < y ? y : x;
        let h = Math.imul(Math.imul(lo, 73856093) ^ Math.imul(hi, 19349663), 2654435761);
        h = (h ^ (h >>> 15)) & M;
        for (;;) {
          const j = H[h];
          if (j < 0) {
            H[h] = en;
            ea[2 * en] = lo;
            ea[2 * en + 1] = hi;
            en++;
            break;
          }
          if (ea[2 * j] === lo && ea[2 * j + 1] === hi) break;
          h = (h + 1) & M;
        }
      }
    }
    E = g.userData.edges = ea.slice(0, 2 * en);
    yield;
  }
  for (let i = 0; i < acc.length; i += 3) {
    const l = Math.sqrt(acc[i] * acc[i] + acc[i + 1] * acc[i + 1] + acc[i + 2] * acc[i + 2]) || 1;
    acc[i] /= l;
    acc[i + 1] /= l;
    acc[i + 2] /= l;
  }
  const IT = 20;
  for (let it = 0; it < IT; it++) {
    yield;
    const nx = acc.slice();
    for (let e = 0; e < E.length; e += 2) {
      const a3 = 3 * E[e],
        b3 = 3 * E[e + 1];
      nx[a3] += acc[b3];
      nx[a3 + 1] += acc[b3 + 1];
      nx[a3 + 2] += acc[b3 + 2];
      nx[b3] += acc[a3];
      nx[b3 + 1] += acc[a3 + 1];
      nx[b3 + 2] += acc[a3 + 2];
    }
    for (let i = 0; i < acc.length; i += 3) {
      const l = Math.sqrt(nx[i] * nx[i] + nx[i + 1] * nx[i + 1] + nx[i + 2] * nx[i + 2]) || 1;
      acc[i] = nx[i] / l;
      acc[i + 1] = nx[i + 1] / l;
      acc[i + 2] = nx[i + 2] / l;
    }
  }
  const N = g.attributes.normal.array;
  for (let i = 0; i < n; i++) {
    const k3 = 3 * key[i],
      x = acc[k3],
      y = acc[k3 + 1],
      z = acc[k3 + 2],
      l = Math.sqrt(x * x + y * y + z * z) || 1;
    N[3 * i] = x / l;
    N[3 * i + 1] = y / l;
    N[3 * i + 2] = z / l;
  }
  g.attributes.normal.needsUpdate = true;
}

// The 3D characters: the dark line around a figure
/* outline: a back-face copy pushed out along the normal (after skinning + morphs), like the Blender ink hull */
const OUT = new Map();
const DPM = {},
  gnkind = o =>
    (o.isSkinnedMesh ? 's' : 'm') +
    ((o.geometry.morphAttributes.position || []).length || '') +
    (o.geometry.morphAttributes.normal ? 'n' : '') +
    (o.geometry.attributes.color ? 'c' : '');
function gnbs(o) {
  if (o.isSkinnedMesh && !o.boundingSphere) {
    const g = o.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    o.boundingSphere = g.boundingSphere.clone();
  }
  return o;
} // three.js would walk every point of every piece through the bones once per new character, only for sorting
function gndep(o) {
  gnbs(o);
  const k = gnkind(o);
  if (!o.customDepthMaterial)
    o.customDepthMaterial = DPM[k] || (DPM[k] = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }));
  return o;
}
function gnosh(o) {
  gnbs(o);
  Object.defineProperty(o, 'castShadow', { configurable: true, enumerable: true, get: () => false, set() {} });
  return o;
}
function outlineMat(col, w, kd) {
  const k = col + w + (kd || '');
  if (OUT.has(k)) return OUT.get(k);
  const m = new T.MeshLambertMaterial({ color: 0, emissive: new T.Color(col), side: T.BackSide }); // lambert: has objectNormal in the vertex shader
  m.onBeforeCompile = s => {
    s.uniforms.gnOw = { value: +w.toFixed(4) };
    s.vertexShader =
      'uniform float gnOw;\n' +
      s.vertexShader
        .replace(
          '#include <skinning_vertex>',
          '#include <skinning_vertex>\ntransformed += normalize(objectNormal) * gnOw;',
        )
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nif (gnOw > .00415) { vec4 b4 = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - gnOw * 5. * length(modelViewMatrix[0].xyz), 1.); gl_Position.z = b4.z / b4.w * gl_Position.w; }',
        );
  };
  m.customProgramCacheKey = () => 'gnout';
  m.userData.gnInk = w;
  OUT.set(k, m);
  return m;
}
const INK = {
  'MAT-jen_skin': 0.0035,
  'MAT-body_skin': 0.003,
  'MAT-mk_hair': 0.004,
  'MAT-body_hoodie': 0.004,
  'MAT-body_jeans': 0.004,
  'MAT-body_shoe': 0.004,
  'MAT-body_sole': 0.0035,
  'MAT-mk_rib': 0.003,
  'MAT-mk_skirt': 0.004,
  'MAT-hair': 0.0042,
};

/*
 * which meshes each top / bottom / shoe shows: from body12.json 'outfits' (mirrors
 * set_top/set_bottom/set_shoes in maker_g11.py)
 */
const OUTF = () => (meta && meta.outfits) || { tops: {}, bottoms: {}, shoes: {}, fit: {}, dress_tops: [] };

/* gltfpack moves each mesh under its named node and calls the mesh 'mesh_N': use the node's name */
const mname = o => (/^mesh_\d+/.test(o.name) && o.parent && o.parent.name && !o.parent.isBone ? o.parent.name : o.name);

// The 3D characters: the names of the moves
// lashes follow L.lashes

/* clip names the games ask for -> the clip in body.glb */
const ALIAS = {
  sad: 'sulk',
  lose: 'sulk',
  win: 'celebrate',
  clap: 'cheer',
  fight: 'guard',
  racket: 'guard',
  forehand: 'bat',
  backhand: 'bat',
  serve: 'throw',
  dodge_B: 'dodge_L',
  drivepose: 'drive',
  groove: 'celebrate',
  pump: 'celebrate',
  applaud: 'cheer',
  hips: 'idle',
  lift: 'cheer',
  hop: 'cheer',
  leap: 'walk',
};
const clipName = n => (A && (A.clips[n] || isWaiting(n)) ? n : A && A.clips[ALIAS[n]] ? ALIAS[n] : 'idle');
const ANIMS = new Proxy(
  {},
  {
    get: (o, k) => (A && (A.clips[k] || A.clips[ALIAS[k]]) ? info(k) : undefined),
    has: (o, k) => !!(A && (A.clips[k] || A.clips[ALIAS[k]])),
  },
);
function info(n) {
  const c = clipName(n),
    m = (isWaiting(c) ? MOVES[c] : (meta.clips || {})[c]) || {};
  const len = isWaiting(c) ? MOVES[c].sec : A.clips[c].duration;
  return { loop: !!m.loop, len, at: m.rel != null ? m.rel * len : len * 0.5, prop: m.prop };
}

const BNM = n =>
  String(n)
    .replace(/\s/g, '_')
    .replace(/[\[\]\.:\/]/g, ''); // three.js node-name sanitising (hand.R -> handR)

// The 3D characters: one figure is many meshes; these are drawn as one: which ones
/*
 * one character = a few draws instead of ~39. The pieces stay in the figure, undrawn (layers 0), and
 * are compared with the joined copy every time the figure is placed (just before each render): the
 * moment a piece hides, moves, or changes look, the pieces draw themselves again.
 */
const PJ_OFF = () => typeof window !== 'undefined' && false,
  PJI = new WeakMap(),
  PJG = new Map(),
  PJM = new Map();
let pjn = 0;
const pjid = o => {
    let v = PJI.get(o);
    if (!v) PJI.set(o, (v = ++pjn));
    return v;
  },
  pjown = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const PJSK = new Set([
  'uuid',
  'id',
  'name',
  'version',
  'userData',
  'color',
  '_listeners',
  'type',
  'roughness',
  'metalness',
  'envMapIntensity',
  'emissive',
  'emissiveIntensity',
]);
function pjLook(m) {
  let s = m.type;
  for (const k of Object.keys(m)) {
    if (PJSK.has(k)) continue;
    const v = m[k];
    if (v == null || typeof v === 'function') continue;
    if (v.isTexture && k !== 'envMap') return null;
    s +=
      '|' +
      k +
      ':' +
      (typeof v !== 'object'
        ? v
        : Array.isArray(v)
          ? v.join()
          : v.isColor
            ? v.getHex()
            : v.isVector2 || v.isVector3 || v.isEuler
              ? v.toArray().join()
              : k === 'defines'
                ? JSON.stringify(v)
                : 'o' + pjid(v));
  }
  return s;
}
const pjTR = (o, a) => {
  const p = o.position,
    q = o.quaternion,
    s = o.scale;
  if (!a) return [p.x, p.y, p.z, q.x, q.y, q.z, q.w, s.x, s.y, s.z];
  return (
    p.x === a[0] &&
    p.y === a[1] &&
    p.z === a[2] &&
    q.x === a[3] &&
    q.y === a[4] &&
    q.z === a[5] &&
    q.w === a[6] &&
    s.x === a[7] &&
    s.y === a[8] &&
    s.z === a[9]
  );
};
const pjLV = (m, a) => {
  const c = m.color,
    e = m.emissive,
    b = e || c;
  if (!a)
    return [
      c.r,
      c.g,
      c.b,
      b.r,
      b.g,
      b.b,
      m.emissiveIntensity,
      m.roughness,
      m.metalness,
      m.envMapIntensity,
      m.opacity,
      m.transparent,
      m.version,
      m.map,
      m.envMap,
      m.onBeforeCompile,
      m.side,
      m.visible,
      m.depthWrite,
      m.colorWrite,
    ];
  return (
    c.r === a[0] &&
    c.g === a[1] &&
    c.b === a[2] &&
    b.r === a[3] &&
    b.g === a[4] &&
    b.b === a[5] &&
    m.emissiveIntensity === a[6] &&
    m.roughness === a[7] &&
    m.metalness === a[8] &&
    m.envMapIntensity === a[9] &&
    m.opacity === a[10] &&
    m.transparent === a[11] &&
    m.version === a[12] &&
    m.map === a[13] &&
    m.envMap === a[14] &&
    m.onBeforeCompile === a[15] &&
    m.side === a[16] &&
    m.visible === a[17] &&
    m.depthWrite === a[18] &&
    m.colorWrite === a[19]
  );
};

// The 3D characters: drawn as one: what goes together
const PJA = new Set(['position', 'normal', 'uv', 'skinIndex', 'skinWeight']);
function pjList(P) {
  const groups = new Map(),
    hair = new Set(P.hairM || []);
  const walk = (o, up) => {
    if (o.visible === false) return;
    const kids = o.children;
    if (
      o.isMesh &&
      !o.userData.pj &&
      o.layers.mask &&
      !kids.length &&
      !(o.userData.pjC > 1) &&
      o.material &&
      !Array.isArray(o.material)
    )
      one(o, up);
    const u = o === P.body ? [] : up.concat(o);
    for (const c of kids) walk(c, u);
  };
  const one = (o, up) => {
    const m = o.material,
      g = o.geometry,
      a = g.attributes,
      sk = !!o.isSkinnedMesh,
      ink = m.userData.gnInk;
    let bone = null,
      ch = null;
    if (!sk) {
      for (let i = up.length - 1; i >= 0; i--)
        if (up[i].isBone) {
          bone = up[i];
          ch = up.slice(i + 1).concat(o);
          break;
        }
      if (!bone || ch.some(q => q.userData.pjC > 1)) return;
    }
    if (
      o.isInstancedMesh ||
      !a.position ||
      !a.normal ||
      a.color ||
      m.transparent ||
      m.opacity !== 1 ||
      m.vertexColors ||
      m.visible === false ||
      m.colorWrite === false ||
      !m.color ||
      pjown(o, 'onBeforeRender')
    )
      return;
    if (g.drawRange.start || g.drawRange.count !== Infinity || (sk && (o.bindMode !== 'attached' || !a.skinIndex)))
      return;
    let k;
    const extra = Object.keys(a).some(n => !PJA.has(n) && !/^_|^mk_|^a(Sw|Hr)$/.test(n));
    if (extra) return;
    if (ink) k = 'ink' + m.emissive.getHex();
    else if (!m.isMeshStandardMaterial) return;
    else if ((pjown(m, 'onBeforeCompile') && !m.userData.gfRimF) || m.map) {
      if (m.map || Object.keys(a).some(n => /^mk_/.test(n))) return;
      k = 'same' + pjid(m);
    } else if (hair.has(o)) k = 'same' + pjid(m);
    else {
      const L = pjLook(m);
      if (!L) return;
      k = 'std' + L + (m.userData.gfRimF ? 'rim' : '');
    }
    const mo = g.morphAttributes.position;
    let fam = '-';
    if (sk) {
      if (mo) {
        if (!g.morphTargetsRelative || !o.morphTargetDictionary) return;
        const n = Object.keys(o.morphTargetDictionary);
        fam = n.every(x => /^CS_arm/.test(x)) ? 'arm' : n.every(x => /^CS_(hip|knee)/.test(x)) ? 'leg' : null;
        if (!fam) return;
      }
      const M = new T.Matrix4();
      for (const q of up.concat(o)) {
        q.updateMatrix();
        M.multiply(q.matrix);
      }
      k +=
        '|' +
        pjid(o.skeleton) +
        '|' +
        o.bindMatrix.elements.map(x => x.toFixed(6)).join() +
        '|' +
        M.elements.map(x => x.toFixed(6)).join();
      o.userData.pjM = M;
    } else if (mo && !g.morphTargetsRelative) return;
    if (k.startsWith('same') && a.aSw) k += 'sw';
    else if (a.aSw) return; // hair that sways: its ink line stays apart
    if (!sk) {
      k += '|' + pjid(bone);
      const M = new T.Matrix4();
      for (const q of ch) {
        if (q.matrixAutoUpdate) q.updateMatrix();
        M.multiply(q.matrix);
      }
      o.userData.pjM = M;
    }
    k +=
      '|' +
      (sk ? 's' : 'r') +
      fam +
      (hair.has(o) ? 'h' : '') +
      '|' +
      !!o.castShadow +
      !!o.receiveShadow +
      o.renderOrder +
      ',' +
      o.layers.mask;
    let L = groups.get(k);
    if (!L)
      groups.set(
        k,
        (L = Object.assign([], {
          sk,
          ink: !!ink,
          same: k.startsWith('same'),
          sw: k.startsWith('same') && !!a.aSw,
          fam,
        })),
      );
    L.push({ o, bone, ch, up: up.filter(q => !q.isBone) });
  };
  walk(P.body, []);
  return [...groups.values()].filter(L => L.length > 1 || (L.sk && L[0].o.material.userData.fab));
}
const pjArr = (at, n, C) => {
  if (
    !at.isInterleavedBufferAttribute &&
    !at.normalized &&
    at.itemSize === n &&
    at.array instanceof C &&
    at.array.length === at.count * n
  )
    return at.array;
  const c = at.count,
    r = new C(c * n);
  for (let i = 0; i < c; i++) {
    r[i * n] = at.getX(i);
    if (n > 1) r[i * n + 1] = at.getY(i);
    if (n > 2) r[i * n + 2] = at.getZ(i);
    if (n > 3) r[i * n + 3] = at.getW(i);
  }
  return r;
};

// The 3D characters: drawn as one: the colors in one picture
function pjBase(L) {
  // the joined points, shared by everyone who wears the same pieces
  const key = !L.sk
    ? 'r' +
      L.map(
        r =>
          pjid(r.o.geometry) +
          'v' +
          r.o.geometry.attributes.position.version +
          (L.ink ? ':' + r.o.material.userData.gnInk : '') +
          '/' +
          r.o.userData.pjM.elements.map(x => Math.round(x * 1e5)).join(' ') +
          '/' +
          (r.o.geometry.morphAttributes.position && r.o.morphTargetInfluences
            ? r.o.morphTargetInfluences.map(x => +x.toFixed(4)).join(' ')
            : ''),
      ).join() +
      L.ink +
      L.same +
      L.sw
    : L.sk
      ? L.map(
          r =>
            pjid(r.o.geometry) +
            'v' +
            r.o.geometry.attributes.position.version +
            (L.ink ? ':' + r.o.material.userData.gnInk : ''),
        ).join() +
        L.ink +
        L.sw
      : null;
  if (key && PJG.has(key)) return PJG.get(key);
  let nv = 0,
    ni = 0;
  for (const { o } of L) {
    const g = o.geometry;
    nv += g.attributes.position.count;
    ni += g.index ? g.index.count : g.attributes.position.count;
  }
  const F = n => new Float32Array(nv * n),
    P = F(3),
    N = F(3),
    SI = L.sk ? new Uint16Array(nv * 4) : null,
    SW = L.sk ? F(4) : null,
    W = L.ink ? F(1) : null,
    uv = L.same && L.every(r => r.o.geometry.attributes.uv),
    U = uv ? F(2) : null,
    S = L.sw ? F(3) : null,
    HR = L.same && L.every(r => r.o.geometry.attributes.aHr) ? F(3) : null,
    I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni),
    names = [];
  let v0 = 0,
    i0 = 0;
  const nm = new T.Matrix3();
  for (const { o } of L) {
    const g = o.geometry,
      a = g.attributes,
      c = a.position.count;
    let p = pjArr(a.position, 3, Float32Array),
      n = pjArr(a.normal, 3, Float32Array),
      k = 1,
      fl = false;
    if (!L.sk) {
      const MM = o.userData.pjM,
        e = MM.elements;
      nm.getNormalMatrix(MM);
      const q = nm.elements,
        mo = g.morphAttributes.position,
        d = MM.determinant();
      fl = d < 0;
      k = Math.cbrt(Math.abs(d));
      p = p.slice();
      if (mo)
        for (let t = 0; t < mo.length; t++) {
          const w = o.morphTargetInfluences[t];
          if (!w) continue;
          const x = pjArr(mo[t], 3, Float32Array);
          for (let i = 0; i < p.length; i++) p[i] += w * x[i];
        }
      const n2 = new Float32Array(n.length);
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i],
          y = p[i + 1],
          z = p[i + 2],
          u = n[i],
          v = n[i + 1],
          w = n[i + 2];
        p[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
        p[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
        p[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const a1 = q[0] * u + q[3] * v + q[6] * w,
          b1 = q[1] * u + q[4] * v + q[7] * w,
          c1 = q[2] * u + q[5] * v + q[8] * w,
          l = Math.hypot(a1, b1, c1) || 1;
        n2[i] = a1 / l;
        n2[i + 1] = b1 / l;
        n2[i + 2] = c1 / l;
      }
      n = n2;
    }
    P.set(p, v0 * 3);
    N.set(n, v0 * 3);
    if (SI) {
      SI.set(pjArr(a.skinIndex, 4, Uint16Array), v0 * 4);
      SW.set(pjArr(a.skinWeight, 4, Float32Array), v0 * 4);
    }
    if (W) W.fill(o.material.userData.gnInk * k, v0, v0 + c);
    if (U) U.set(pjArr(a.uv, 2, Float32Array), v0 * 2);
    if (S) S.set(pjArr(a.aSw, 3, Float32Array), v0 * 3);
    if (HR) HR.set(pjArr(a.aHr, 3, Float32Array), v0 * 3);
    const ix = g.index && g.index.array,
      m = ix ? ix.length : c;
    for (let i = 0; i < m; i += 3) {
      I[i0 + i] = v0 + (ix ? ix[i] : i);
      I[i0 + i + (fl ? 2 : 1)] = v0 + (ix ? ix[i + 1] : i + 1);
      I[i0 + i + (fl ? 1 : 2)] = v0 + (ix ? ix[i + 2] : i + 2);
    }
    i0 += m;
    v0 += c;
    if (L.sk && g.morphAttributes.position)
      for (const x in o.morphTargetDictionary) if (!names.includes(x)) names.push(x);
  }
  const B = {
    nv,
    at: { position: new T.BufferAttribute(P, 3), normal: new T.BufferAttribute(N, 3) },
    index: new T.BufferAttribute(I, 1),
    names,
    mp: null,
    mn: null,
    key,
  };
  if (SI) {
    B.at.skinIndex = new T.BufferAttribute(SI, 4);
    B.at.skinWeight = new T.BufferAttribute(SW, 4);
  }
  if (W) B.at.pjW = new T.BufferAttribute(W, 1);
  if (U) B.at.uv = new T.BufferAttribute(U, 2);
  if (S) B.at.aSw = new T.BufferAttribute(S, 3);
  if (HR) B.at.aHr = new T.BufferAttribute(HR, 3);
  if (names.length) {
    const hn = L.some(r => r.o.geometry.morphAttributes.normal),
      mp = names.map(() => F(3)),
      mn = hn ? names.map(() => F(3)) : null;
    let b = 0;
    for (const { o } of L) {
      const g = o.geometry,
        ma = g.morphAttributes;
      if (ma.position)
        for (const [x, i] of Object.entries(o.morphTargetDictionary)) {
          const t = names.indexOf(x);
          mp[t].set(pjArr(ma.position[i], 3, Float32Array), b * 3);
          if (mn && ma.normal) mn[t].set(pjArr(ma.normal[i], 3, Float32Array), b * 3);
        }
      b += g.attributes.position.count;
    }
    B.mp = mp.map(x => new T.BufferAttribute(x, 3));
    B.mn = mn && mn.map(x => new T.BufferAttribute(x, 3));
  }
  if (key) {
    if (PJG.size > 90) for (const k of [...PJG.keys()].slice(0, 45)) PJG.delete(k);
    PJG.set(key, B);
  }
  return B;
}

// The 3D characters: drawn as one: the material
/*
 * ink is made before any skin, cloth or hair, so it is drawn first and never wins where it touches
 * them (three.js draws in the order materials were made)
 */
const PJP = [];
function pjPool() {
  if (!PJP.length) for (let i = 0; i < 12; i++) PJP.push(new T.MeshLambertMaterial({ color: 0, side: T.BackSide }));
}
function pjInk(L, B) {
  const k = 'ink' + L[0].o.material.emissive.getHex() + (L.sk ? 's' : 'r') + B.names.length + !!B.mn;
  let m = PJM.get(k);
  if (m) return m;
  m = PJP.length > PJM.size ? PJP[PJM.size] : L[0].o.material.clone();
  m.emissive.copy(L[0].o.material.emissive);
  m.userData = {};
  m.neverSkip = true;
  m.onBeforeCompile = s => {
    s.vertexShader =
      'attribute float pjW;\n' +
      s.vertexShader
        .replace(
          '#include <skinning_vertex>',
          '#include <skinning_vertex>\ntransformed += normalize(objectNormal) * pjW;',
        )
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nif (pjW > .00415) { vec4 b4 = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - pjW * 5. * length(modelViewMatrix[0].xyz), 1.); gl_Position.z = b4.z / b4.w * gl_Position.w; }',
        );
  };
  m.customProgramCacheKey = () => 'gnoutj';
  PJM.set(k, m);
  return m;
}
function pjStd(m0) {
  const m = m0.clone(),
    env = !!m0.envMap;
  m.userData = {};
  m.name = 'pjoin';
  m.color.setRGB(1, 1, 1);
  m.emissive.setRGB(1, 1, 1);
  m.emissiveIntensity = m.roughness = m.metalness = m.envMapIntensity = 1;
  m.vertexColors = true;
  const rimF = m0.userData.gfRimF;
  m.onBeforeCompile = s => {
    s.vertexShader =
      'attribute vec3 pjA; attribute vec3 pjE; varying vec3 pjVA; varying vec3 pjVE;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npjVA = pjA; pjVE = pjE;');

    s.uniforms.uFb = fabU();
    s.uniforms.uHn = h3noise();
    s.vertexShader = FBV + s.vertexShader.replace('#include <begin_vertex>', FBVB);

    let f = s.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mod(pjVA.x, 2.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = pjVA.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = pjVE;');
    if (env)
      f = f.replace(
        '#include <envmap_physical_pars_fragment>',
        T.ShaderChunk.envmap_physical_pars_fragment.replace(/envMapIntensity/g, 'pjVA.z'),
      );
    f =
      FBF +
      f
        .replace('#include <color_fragment>', FBC('floor(pjVA.x * .5 + .001)'))
        .replace('#include <opaque_fragment>', FBR('floor(pjVA.x * .5 + .001)'));
    s.fragmentShader = 'varying vec3 pjVA; varying vec3 pjVE;\n' + f;
  };
  m.customProgramCacheKey = () => 'pjoinf' + (env ? 'e' : '');
  if (rimF) rimF(m);
  return m;
}

// The 3D characters: drawn as one: builds it
function pjBuild(P) {
  const J = [],
    began = performance.now();
  for (const L of pjList(P)) {
    if (J.length && performance.now() - began > 3) {
      // the rest of this figure in the next pictures
      P.pjRe = 1;
      P.pjW = 1;
      break;
    }
    const B = pjBase(L),
      G = new T.BufferGeometry(),
      o0 = L[0].o;
    for (const n in B.at) G.setAttribute(n, B.at[n]);
    G.setIndex(B.index);
    if (!L.sk) {
      if (!B.bs) {
        G.computeBoundingSphere();
        B.bs = G.boundingSphere;
      }
      G.boundingSphere = B.bs;
    }
    if (B.mp) {
      G.morphTargetsRelative = true;
      G.morphAttributes.position = B.mp;
      if (B.mn) G.morphAttributes.normal = B.mn;
    }
    let mt,
      my = null;
    if (L.ink) mt = pjInk(L, B);
    else if (L.same) mt = o0.material;
    else {
      mt = my = pjStd(o0.material);
      const C = new Float32Array(B.nv * 3),
        A2 = new Float32Array(B.nv * 3),
        E = new Float32Array(B.nv * 3);
      let v = 0;
      for (const { o } of L) {
        const m = o.material,
          c = m.color,
          e = m.emissive,
          i = m.emissiveIntensity,
          n = o.geometry.attributes.position.count;
        for (let j = v * 3, z = (v + n) * 3; j < z; j += 3) {
          C[j] = c.r;
          C[j + 1] = c.g;
          C[j + 2] = c.b;
          A2[j] = m.roughness + 2 * (m.userData.fab || 0);
          A2[j + 1] = m.metalness;
          A2[j + 2] = m.envMapIntensity;
          E[j] = e.r * i;
          E[j + 1] = e.g * i;
          E[j + 2] = e.b * i;
        }
        v += n;
      }
      G.setAttribute('color', new T.BufferAttribute(C, 3));
      G.setAttribute('pjA', new T.BufferAttribute(A2, 3));
      G.setAttribute('pjE', new T.BufferAttribute(E, 3));
    }
    const X = L.sk ? new T.SkinnedMesh(G, mt) : new T.Mesh(G, mt);
    X.name = 'pjoin';
    X.userData.pj = 1;
    X.userData.pjB = B;
    B.rc = (B.rc || 0) + 1;
    X.userData.pjI = !!L.ink;
    X.userData.gnbNo = 1;
    X.frustumCulled = false;
    X.castShadow = o0.castShadow;
    X.receiveShadow = o0.receiveShadow;
    X.renderOrder = o0.renderOrder;
    X.layers.mask = o0.layers.mask;
    X.raycast = () => {};
    if (L.sk) {
      o0.userData.pjM.decompose(X.position, X.quaternion, X.scale);
      P.body.add(X);
      X.bind(o0.skeleton, o0.bindMatrix);
      if (B.names.length) {
        const src = B.names.map(n => {
            const r = L.find(r => r.o.morphTargetDictionary && n in r.o.morphTargetDictionary);
            return [r.o, r.o.morphTargetDictionary[n]];
          }),
          out = B.names.map(() => 0);
        Object.defineProperty(X, 'morphTargetInfluences', {
          configurable: true,
          get() {
            for (let i = 0; i < out.length; i++) out[i] = src[i][0].morphTargetInfluences[src[i][1]];
            return out;
          },
          set() {},
        });
      }
    } else L[0].bone.add(X);
    if (L.ink) gnosh(X);
    else gndep(X);
    J.push({
      X,
      my,
      R: L.map(({ o, up, ch }) => {
        const g = o.geometry,
          r = {
            o,
            up,
            pa: o.parent,
            g,
            mt: o.material,
            lv: pjLV(o.material),
            tr: (ch || [o]).map(q => [
              q,
              q.parent,
              q.matrixAutoUpdate ? pjTR(q) : null,
              q.matrixAutoUpdate ? null : q.matrix.elements.slice(),
            ]),
            cs: o.castShadow,
            rs: o.receiveShadow,
            ro: o.renderOrder,
            ly: o.layers.mask,
            pv: g.attributes.position.version,
            inf: !L.sk && o.morphTargetInfluences ? o.morphTargetInfluences.slice() : null,
          };
        return r;
      }),
    });
    for (const { o } of L) {
      o.layers.mask = 0;
      if (!pjown(o, 'updateMatrixWorld')) o.updateMatrixWorld = pjNop;
    }
  }
  P.pj = J.length || P.pj ? (P.pj || []).concat(J) : null;
  if (J.length) pjCull(P);
}

// The 3D characters: drawn as one: what can't be seen is left out
/*
 * pjcull: a player outside the picture is skipped (they were always drawn, also behind the camera).
 * One roomy ball round the whole figure, in each piece's own space
 */
function pjCull(P) {
  P.body.updateMatrix();
  const M = new T.Matrix4(),
    I = new T.Matrix4(),
    c = new T.Vector3();
  P.body.traverse(o => {
    if (!o.isMesh || !o.layers.mask || o.frustumCulled || o.isInstancedMesh) return;
    if (!o.isSkinnedMesh) {
      if (o.userData.pj) o.frustumCulled = true;
      return;
    }
    M.identity();
    for (let q = o; q && q !== P.root; q = q.parent) {
      if (q.isBone) return;
      q.updateMatrix();
      M.premultiply(q.matrix);
    }
    I.copy(M).invert();
    c.set(0, 0.8, 0).applyMatrix4(I);
    o.boundingSphere = new T.Sphere(c.clone(), 2 / (M.getMaxScaleOnAxis() || 1));
    o.frustumCulled = true;
  });
  /* the whole player outside the picture: src/three/fewer-switches.js passes over head, hair and joints at once */
  I.copy(P.body.matrix).invert();
  c.set(0, 0.8, 0).applyMatrix4(I);
  P.body.wholeBall = new T.Sphere(c.clone(), 2.2 / (P.body.matrix.getMaxScaleOnAxis() || 1));
}
/*
 * pjhid: a hidden character needs no bone work in the scene's own pass (a direct updateMatrixWorld on
 * it still does all of it)
 */
let pjPass = 0;
function pjHid(r) {
  let v = r.visible,
    t = r;
  while (t.parent) {
    t = t.parent;
    if (!t.visible) v = false;
  }
  if (t.isScene && !t.userData.pjS) {
    t.userData.pjS = 1;
    const U = t.updateMatrixWorld;
    t.updateMatrixWorld = function (f) {
      pjPass++;
      try {
        if (f || window.placeAll === 1 || this.matrixWorldAutoUpdate === false) U.call(this, f);
        else placeMoved(this, U);
      } finally {
        pjPass--;
      }
    };
    const ob = t.onBeforeRender;
    t.onBeforeRender = function (r) {
      if (r && r.info && r.info.render) r.info.render.frame++;
      if (r && r.shadowMap) easyShadows(t, r.shadowMap);
      return ob.apply(this, arguments);
    }; // bones fresh in every picture, also right after a picture without shadows
  }
  return !v && pjPass > 0 && true;
}
/*
 * Shadows are a second picture of the whole scene. On a phone that can't keep up they are drawn again
 * every other time: a runner's shadow is then one picture late, and everything else is smoother.
 */
function easyShadows(scene, map) {
  const u = scene.userData,
    now = performance.now(),
    gap = now - (u.drawnAt || now);
  if (gap < 3 && u.drawnAt) return; /* a second view of the same moment */
  u.drawnAt = now;
  if (map.autoUpdate === false && !u.easyMap) return; /* the game looks after its shadows itself */
  if (gap < 400) u.pace = (u.pace || 16) * 0.95 + gap * 0.05;
  const slow = u.pace > (u.easyMap ? 22 : 28) && window.allShadows !== 1;
  if (slow !== !!u.easyMap) {
    u.easyMap = slow ? map : null;
    map.autoUpdate = !slow;
  }
  if (slow) {
    u.skipped = !u.skipped;
    if (!u.skipped) map.needsUpdate = true;
  }
}
function pjNop() {} // a piece that is not drawn needs no place in the world
/*
 * outlines thinner than a third of a pixel are not drawn on a small far-away character (gn3dgames.js
 * sets farWant from its size on screen)
 */
const standing = new WeakMap(),
  FEW = 6;
function placeMoved(scene, plain) {
  const P = T.Object3D.prototype.updateMatrixWorld,
    before = scene.matrixWorld.elements.slice();
  if (scene.matrixAutoUpdate) scene.updateMatrix();
  const kids = scene.children;
  if (scene.matrixWorldNeedsUpdate) {
    scene.matrixWorld.copy(scene.matrix);
    scene.matrixWorldNeedsUpdate = false;
    if (before.some((v, i) => v !== scene.matrixWorld.elements[i])) {
      scene.matrixWorldNeedsUpdate = true;
      for (const k of kids) standing.delete(k);
      return plain.call(scene, true);
    }
  }
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i];
    if (k.updateMatrixWorld !== P || !k.children.length) {
      k.updateMatrixWorld(false);
      continue;
    }
    let s = standing.get(k);
    if (!s) standing.set(k, (s = { list: null, pose: null, wait: 2, again: 0 }));
    if (s.list && stand(s, P)) {
      if (s.again > 0) s.again -= 0.02;
      continue;
    }
    if (s.list) {
      s.list = s.pose = null;
      s.wait = ++s.again > 8 ? 300 : 0; /* its things come and go: leave it a while */
      if (s.again > 8) s.again = 4;
      k.updateMatrixWorld(true);
    } else k.updateMatrixWorld(false);
    if (s.wait-- > 0) continue;
    note(s, k, P);
  }
}
/*
 * How one thing stands, in ten numbers, and five of its place in the world (a game may have tried
 * another pose for a moment, measured it and gone back)
 */
const POSE = 15;
function poseOf(o, a, i) {
  const p = o.position,
    q = o.quaternion,
    z = o.scale,
    w = o.matrixWorld.elements;
  a[i] = p.x;
  a[i + 1] = p.y;
  a[i + 2] = p.z;
  a[i + 3] = q._x;
  a[i + 4] = q._y;
  a[i + 5] = q._z;
  a[i + 6] = q._w;
  a[i + 7] = z.x;
  a[i + 8] = z.y;
  a[i + 9] = z.z;
  a[i + 10] = w[0];
  a[i + 11] = w[5];
  a[i + 12] = w[12];
  a[i + 13] = w[13];
  a[i + 14] = w[14];
}
function note(s, top, P) {
  const list = [];
  (function walk(o, parent) {
    const e = { o, parent, kids: o.children.length, own: o.updateMatrixWorld !== P, end: 0, away: false };
    list.push(e);
    if (!e.own) for (const c of o.children) walk(c, o);
    e.end = list.length;
  })(top, top.parent);
  if (list.length < FEW) {
    s.wait = 600; /* too small to gain anything */
    return;
  }
  s.pose = new Float64Array(list.length * POSE);
  list.forEach((e, i) => poseOf(e.o, s.pose, i * POSE));
  s.list = list;
}
/* false: things were added or taken away, the list no longer fits */
function stand(s, P) {
  const { list, pose: a } = s,
    n = list.length;
  for (let i = 0; i < n;) {
    const e = list[i],
      o = e.o;
    if (o.parent !== e.parent) return false;
    if (e.own) {
      if (o.updateMatrixWorld === P) return false;
      o.updateMatrixWorld(false);
      i++;
      continue;
    }
    if (o.children.length !== e.kids || o.updateMatrixWorld !== P) return false;
    if (!o.visible && !e.kids) {
      e.away = true; /* put away: it gets its place when it is shown again */
      i++;
      continue;
    }
    if (e.away) {
      e.away = false;
      o.matrixWorldNeedsUpdate = true;
    }
    const p = o.position,
      q = o.quaternion,
      z = o.scale,
      w = o.matrixWorld.elements,
      j = i * POSE;
    if (
      !o.matrixWorldNeedsUpdate &&
      w[0] === a[j + 10] &&
      w[5] === a[j + 11] &&
      w[12] === a[j + 12] &&
      w[13] === a[j + 13] &&
      w[14] === a[j + 14] &&
      (!o.matrixAutoUpdate ||
        (p.x === a[j] &&
          p.y === a[j + 1] &&
          p.z === a[j + 2] &&
          q._x === a[j + 3] &&
          q._y === a[j + 4] &&
          q._z === a[j + 5] &&
          q._w === a[j + 6] &&
          z.x === a[j + 7] &&
          z.y === a[j + 8] &&
          z.z === a[j + 9]))
    ) {
      i++;
      continue;
    }
    o.updateMatrixWorld(true); /* it moved: with everything on it */
    for (const end = e.end; i < end; i++) {
      const m = list[i];
      if (m.o.parent !== m.parent || (!m.own && m.o.children.length !== m.kids)) return false;
      poseOf(m.o, a, i * POSE);
    }
  }
  return true;
}
/*
 * Every character carries all the clothes and shoes there are, over a hundred pieces, and wears a few.
 * The ones put away are left alone while a picture is drawn (they were given a place in the world too,
 * most of the work of a moving crowd); they get their place in the picture they come back in.
 */
function putAway(T) {
  const P = T.SkinnedMesh.prototype,
    place = P.updateMatrixWorld;
  if (P.waits) return;
  P.waits = true;
  P.updateMatrixWorld = function (f) {
    if (!this.visible && pjPass > 0 && !this.children.length && window.placeAll !== 1) return;
    place.call(this, f);
  };
}
/*
 * outlines thinner than a third of a pixel are not drawn on a small far-away character (gn3dgames.js
 * sets farWant from its size on screen)
 */
function pjFar(P, on) {
  P.farOn = on;
  for (const j of P.pj || []) if (j.X.userData.pjI) j.X.visible = !on;
  for (const o of [...P.outl, ...(P.hairM || [])]) {
    if (on ? o.material && o.material.side === T.BackSide && o.layers.mask && !o.userData.farL : o.userData.farL) {
      if (on) {
        o.userData.farL = o.layers.mask;
        o.layers.mask = 0;
      } else {
        o.layers.mask = o.userData.farL;
        o.userData.farL = 0;
      }
    }
  }
}
/*
 * Boxing makes each boxer see-through for one half of the screen and solid for the other, every
 * picture. The joined pieces step aside while see-through and come straight back
 */
function pjGh(P, on) {
  P.ghS = on ? 1 : 0;
  for (const j of P.pj) {
    j.X.visible = !on && !(P.farOn && j.X.userData.pjI);
    for (const r of j.R) {
      if (on) {
        if (r.o.layers.mask === 0) r.o.layers.mask = r.ly;
        if (r.o.updateMatrixWorld === pjNop) {
          delete r.o.updateMatrixWorld;
          r.nop = 1;
        }
      } else {
        r.o.layers.mask = 0;
        if (r.nop) r.o.updateMatrixWorld = pjNop;
        if (r.lv) r.lv[12] = r.mt.version;
      }
    }
  }
}

// The 3D characters: drawn as one: two of the same person share it
const GWM = new WeakMap();
/*
 * joined pieces are shared by figures with the same look; only the last user frees them on the
 * graphics card (else the others lose their eyebrows)
 */
function pjFree(X) {
  const B = X.userData.pjB,
    g = X.geometry;
  X.userData.pjB = null;
  if (B && --B.rc > 0) {
    for (const n in B.at) g.deleteAttribute(n);
    g.setIndex(null);
  }
  g.dispose();
}
function pjDrop(P) {
  P.ghS = 0;
  P.pjRe = 0;
  if (P.farOn) pjFar(P, false);
  if (P.pj)
    for (const j of P.pj) {
      j.X.removeFromParent();
      pjFree(j.X);
      if (j.my) j.my.dispose();
      for (const r of j.R) {
        if (r.o.layers.mask === 0) r.o.layers.mask = r.ly;
        if (r.o.updateMatrixWorld === pjNop) delete r.o.updateMatrixWorld;
      }
    }
  P.pj = null;
}
/* one changed piece takes only its own group apart; the rest of the character stays joined */
function pjPart(P, bad) {
  const j = P.pj.find(j => j.R.includes(bad));
  if (!j) return false;
  if (P.farOn) pjFar(P, false);
  j.X.removeFromParent();
  pjFree(j.X);
  if (j.my) j.my.dispose();
  for (const r of j.R) {
    if (r.o.layers.mask === 0) r.o.layers.mask = r.ly;
    if (r.o.updateMatrixWorld === pjNop) delete r.o.updateMatrixWorld;
  }
  P.pj.splice(P.pj.indexOf(j), 1);
  if (!P.pj.length) P.pj = null;
  P.pjRe = 1;
  P.pjW = 40;
  P.pjN = (P.pjN || 0) + 0.15;
  return true;
}
function pjSame(P) {
  const lk = !(P.pjC = ((P.pjC || 0) + 1) & 3);
  for (const j of P.pj)
    for (const r of j.R) {
      const o = r.o;
      if (
        !o.visible ||
        o.parent !== r.pa ||
        o.geometry !== r.g ||
        o.material !== r.mt ||
        o.layers.mask !== 0 ||
        o.castShadow !== r.cs ||
        o.receiveShadow !== r.rs ||
        o.renderOrder !== r.ro ||
        r.g.attributes.position.version !== r.pv ||
        (lk && !pjLV(r.mt, r.lv))
      )
        return r;
      for (const [q, pa, t, me] of r.tr)
        if (q.parent !== pa || (t ? !pjTR(q, t) : me.some((v, i) => v !== q.matrix.elements[i]))) {
          q.userData.pjC = (q.userData.pjC || 0) + 1;
          return r;
        }
      for (const q of r.up) if (!q.visible) return r;
      if (r.inf) {
        const f = o.morphTargetInfluences;
        for (let i = 0; i < f.length; i++) if (f[i] !== r.inf[i]) return r;
      }
    }
  return null;
}
let pjLast = -99;
function pjCheck(P) {
  if (P.ghS) return;
  if (P.pj) {
    let bad = pjSame(P);
    if (bad && !P.gh) {
      for (let i = 0; bad && i < 40; i++) {
        bad.o.userData.pjC = (bad.o.userData.pjC || 0) + 0.34;
        if (!pjPart(P, bad)) break;
        bad = P.pj ? pjSame(P) : null;
      }
      if (!bad) return;
    }
    if (bad) {
      bad.o.userData.pjC = (bad.o.userData.pjC || 0) + 0.34;
      pjDrop(P);
      P.pjW = 40;
      P.pjN = (P.pjN || 0) + (P.gh ? 7 : 1);
    } else if (PJ_OFF()) pjDrop(P);
    else if (!!P.farOn !== !!P.farWant) pjFar(P, !!P.farWant);
    if (!P.pjRe || !P.pj) return;
  }
  if (P.busy || P.pjX || !P.hairOn || P.gh || P.pjN > 20 || PJ_OFF()) return;
  const n = performance.now();
  if (n - (P.pjT || 0) < 10) return;
  const el = Math.min(250, n - (P.pjT || n));
  P.pjT = n;
  if (P.pjW == null) P.pjW = 1;
  if (P.pjW > 0) {
    P.pjW -= Math.max(1, el / 16);
    return;
  }
  if (n - pjLast < 14) return;
  pjLast = n; // by the clock, one character per picture
  P.pjW = 60;
  P.pjRe = 0;
  try {
    if (P.farOn) pjFar(P, false);
    pjBuild(P);
  } catch (e) {
    P.pjX = 1;
    if (typeof window !== 'undefined') {
    }
    console.warn('pjoin', e);
    pjDrop(P);
  }
}

// The 3D characters: one skeleton for the body and the clothes
function shareSk(root) {
  const M = new Map();
  root.traverse(o => {
    if (!o.isSkinnedMesh || !o.skeleton) return;
    const s = o.skeleton,
      k = s.bones.map(b => b.id).join(),
      L = M.get(k) || M.set(k, []).get(k);
    const f = L.find(t =>
      t.boneInverses.every((m, i) => {
        const a = m.elements,
          b = s.boneInverses[i].elements;
        for (let j = 0; j < 16; j++) if (Math.abs(a[j] - b[j]) > 1e-6) return false;
        return true;
      }),
    );
    if (f) {
      if (f !== s) o.skeleton = f;
    } else L.push(s);
  });
}

// The 3D characters: breathes, blinks and looks around
/* gnlive-begin */
/*
 * one shared "alive" layer on top of the baked clips, for every game on the TV and the phone.
 * breathing + weight shift + glances + blinking, hair that swings and settles, walk speed matched to
 * the ground (no sliding feet), leaning into starts and turns, no pops when a game lets go of the
 * arm, players no longer move in step.
 */
const LV_IDLE = { idle: 1, guard: 0.5, darthold: 0.45, bowlhold: 0.5, batready: 0.3, sit: 0.7, ride: 0.4 },
  LV_FEEL = { cheer: 1, celebrate: 1, sulk: 1, wave: 1 },
  LV_STRIDE = 0.48;
let lvN = 0,
  LVT = null;
const lvTmp = () =>
  LVT ||
  (LVT = {
    q: new T.Quaternion(),
    q1: new T.Quaternion(),
    q2: new T.Quaternion(),
    qi: new T.Quaternion(),
    H: new T.Quaternion(),
    Hi: new T.Quaternion(),
    a: new T.Vector3(),
    b: new T.Vector3(),
    c: new T.Vector3(),
    d: new T.Vector3(),
    e: new T.Vector3(),
    X: new T.Vector3(1, 0, 0),
    Y: new T.Vector3(0, 1, 0),
    Z: new T.Vector3(0, 0, 1),
  });
const lvSm = x => {
    x = x < 0 ? 0 : x > 1 ? 1 : x;
    return x * x * (3 - 2 * x);
  },
  lvCl = (x, m) => (x < -m ? -m : x > m ? m : x);
class Live {
  constructor(p) {
    this.p = p;
    this.age = 0;
    const s = ++lvN * 7.31;
    this.s = s;
    this.rate = 0.94 + 0.12 * ((s * 0.618) % 1);
    this.B = Object.values(p.bones);
    this.ix = {};
    this.B.forEach((b, i) => {
      this.ix[b.name] = i;
    });
    const n = this.B.length;
    this.base = this.B.map(b => b.quaternion.clone());
    this.last = this.B.map(b => b.quaternion.clone());
    this.from = this.B.map(b => b.quaternion.clone());
    this.tch = new Uint8Array(n);
    this.ax = {};
    for (const k in p.rest) {
      const W = p.rest[k].W;
      this.ax[k] = [W.clone().invert(), W];
    }
    this.hipY = null;
    this.bl = 0;
    this.blD = 0;
    this.bt = 1 + (s % 2.3);
    this.bk = -1;
    this.gx = this.gy = this.tx = this.ty = 0;
    this.gt = 0.5 + (s % 1.7);
    this.v = new T.Vector3();
    this.pw = null;
    this.lean = 0;
    this.roll = 0;
    this.yaw = null;
    this.hair = [];
    const hd = p.bones.head;
    if (hd)
      for (const k of ['B', 'L', 'R', 'LF', 'RF']) {
        const b1 = p.bones['hair' + k + '1'],
          b2 = p.bones['hair' + k + '2'];
        if (!b1 || !b2 || b1.parent !== hd) continue;
        const r1 = p.rest[b1.name].q,
          r2 = p.rest[b2.name].q,
          tl = new T.Vector3(0, 0.19, 0).applyQuaternion(r2).add(b2.position).applyQuaternion(r1).add(b1.position);
        this.hair.push({
          b1,
          b2,
          i1: this.ix[b1.name],
          i2: this.ix[b2.name],
          a: b1.position.clone(),
          tl,
          S: null,
          V: new T.Vector3(),
          P: new T.Vector3(),
          n: new T.Vector3(-b1.position.x, 0, -b1.position.z).normalize(),
        });
      }
  }
  restore() {
    const B = this.B,
      t = this.tch;
    for (let i = 0; i < B.length; i++)
      if (t[i]) {
        B[i].quaternion.copy(this.base[i]);
        t[i] = 0;
      }
    const h = this.p.bones.hips;
    if (h && this.hp) {
      h.position.copy(this.hp);
      this.hp = null;
    }
    if (this.by != null) {
      this.p.body.position.y -= this.by;
      this.by = null;
    }
    if (this.sy) {
      this.p.body.position.y -= this.sy;
      this.sy = 0;
    }
  }
  blend(d) {
    for (let i = 0; i < this.B.length; i++) this.from[i].copy(this.last[i]);
    this.bl = d;
    this.blD = d;
  }
  save() {
    for (let i = 0; i < this.B.length; i++) this.base[i].copy(this.B[i].quaternion);
  }
  rot(n, x, y, z) {
    // extra degrees about the body's own axes (x+ = lean forward for the trunk)
    const i = this.ix[n];
    if (i == null || (this.p.over && this.p.over[n])) return;
    const Q = LVT,
      A = this.ax[n],
      K = Math.PI / 180;
    Q.q.identity();
    if (x) Q.q.multiply(Q.q1.setFromAxisAngle(Q.X, x * K));
    if (y) Q.q.multiply(Q.q1.setFromAxisAngle(Q.Y, y * K));
    if (z) Q.q.multiply(Q.q1.setFromAxisAngle(Q.Z, z * K));
    this.B[i].quaternion.multiply(Q.q2.copy(A[0]).multiply(Q.q).multiply(A[1]));
    this.tch[i] = 1;
  }
  pre(dt) {
    // before the clip moves on: the walk keeps pace with the ground
    const p = this.p,
      a = p.anim === 'walk' && p.acts.walk;
    if (!a || dt <= 0) return;
    const sp = this.sp || 0;
    if (sp > 0.12 && sp < 9) {
      const f0 = sp / LV_STRIDE,
        w = Math.max(0.7, f0 < 1.3 ? f0 : Math.min(2.8, 1.3 * Math.sqrt(f0 / 1.3)));
      this.str = lvCl(f0 / w, 2.2);
      this.wk = this.wk ? this.wk + (w - this.wk) * Math.min(1, dt * 8) : w;
      const bk = (this.fs || 0) < -0.45 * sp;
      a.timeScale = ((bk ? -1 : 1) * this.wk) / ((p.mixer && p.mixer.timeScale) || 1);
    } else {
      this.wk = 0;
      this.str = 1;
    }
  }
  post(dt) {
    const p = this.p,
      Q = lvTmp(),
      an = p.anim || 'idle';
    this.age += dt;
    const t = this.age * this.rate + this.s,
      on = lvSm(this.age / 0.6);
    this.idw = (this.idw || 0) + ((LV_IDLE[an] || 0) - (this.idw || 0)) * Math.min(1, dt * 5);
    const w = this.idw * on;
    if (w > 0.01) {
      // standing still: breathe, shift the weight from foot to foot, look about
      const br = Math.sin(t * 1.75),
        sh = Math.sin(t * 0.62) + 0.45 * Math.sin(t * 0.37 + 1.3),
        H = p.bones.hips,
        dx = 0.013 * sh * w,
        st = an === 'idle' || an === 'guard';
      this.rot('chest', -1.1 * br * w, 0, 0);
      this.rot('shoulderL', 0, 0, 1.6 * br * w);
      this.rot('shoulderR', 0, 0, -1.6 * br * w);
      this.rot('spine', 0, 1.6 * Math.sin(t * 0.41) * w, -1.7 * sh * w);
      this.rot('neck', 0.5 * br * w, 0, 1.1 * sh * w);
      this.rot('upper_armL', 1.6 * Math.sin(t * 0.9 + 0.6) * w, 0, 1.1 * br * w);
      this.rot('upper_armR', 1.6 * Math.sin(t * 0.83 + 2.1) * w, 0, -1.1 * br * w);
      if (st && H) {
        this.hp = this.hp || H.position.clone();
        H.position.x += dx;
        const g = ((-dx / 0.33) * 180) / Math.PI;
        for (const s of ['L', 'R']) {
          this.rot('thigh' + s, 0, 0, g);
          this.rot('foot' + s, 0, 0, -g);
        }
      }
    }
    this.gt -= dt;
    if (this.gt < 0) {
      this.gt = 1.4 + 3.2 * Math.random();
      const f = Math.random() < 0.45 ? 0 : 1;
      this.tx = f * (Math.random() * 2 - 1);
      this.ty = f * (Math.random() * 1.4 - 0.6);
    }
    const ge = 1 - Math.exp(-dt * 7);
    this.gx += (this.tx - this.gx) * ge;
    this.gy += (this.ty - this.gy) * ge;
    {
      // look at what matters
      const g = p.gazeAt ? p.gazeAt : null,
        M = p.root.matrixWorld.elements,
        sc = Math.hypot(M[0], M[1], M[2]) || 1;
      let ty = 0,
        tx = 0,
        tw = 0;
      if (g) {
        const dx = g.x - M[12],
          dz = g.z - M[14],
          dy = (g.y || 0) - (M[13] + 0.82 * sc),
          r = Math.hypot(dx, dz);
        let y = Math.atan2(dx, dz) - Math.atan2(M[8], M[10]);
        y -= Math.round(y / (Math.PI * 2)) * Math.PI * 2;
        y *= 180 / Math.PI;
        if (r > 0.15 * sc && Math.abs(y) < 125) {
          tw = 1;
          ty = lvCl(y, 68);
          tx = lvCl((-Math.atan2(dy, r) * 180) / Math.PI, 28);
        }
      }
      const z = this.gz || (this.gz = { y: 0, x: 0, w: 0 }),
        e = 1 - Math.exp(-dt * 7),
        e2 = 1 - Math.exp(-dt * 4);
      z.w += (tw - z.w) * e2;
      if (tw) {
        z.y += (ty - z.y) * e;
        z.x += (tx - z.x) * e;
      }
      if (z.w > 0.01) {
        const k = z.w * on;
        this.rot('chest', 0, z.y * 0.2 * k, 0);
        this.rot('neck', z.x * 0.25 * k, z.y * 0.25 * k, 0);
        this.rot('head', z.x * 0.6 * k, z.y * 0.5 * k, 0);
      }
    }
    if (w > 0.01 && !p.lookOff)
      this.rot(
        'head',
        4 * this.gy * w * (1 - 0.7 * (this.gz ? this.gz.w : 0)),
        9 * this.gx * w * (1 - 0.7 * (this.gz ? this.gz.w : 0)),
        0,
      );
    // walking: hips and shoulders turn against each other, the head stays level
    this.wkw = (this.wkw || 0) + ((an === 'walk' ? 1 : 0) - (this.wkw || 0)) * Math.min(1, dt * 8);
    if (this.wkw > 0.02 && p.acts.walk) {
      const a = p.acts.walk,
        ph = (a.time / a.getClip().duration) * Math.PI * 2,
        k = this.wkw * on,
        f = Math.max(0.7, Math.min(1.5, (this.sp || 0.8) / LV_STRIDE));
      const c = Math.cos(ph + -0.2);
      this.rot('chest', 0, 6 * c * k * f, 0);
      this.rot('head', 0.8 * Math.sin(ph * 2) * k, -5 * c * k * f, 0);
      this.rot('spine', 0, 0, 1.8 * Math.sin(ph + -0.2) * k);
      this.rot('upper_armL', 7 * c * k * f, 0, 0);
      this.rot('upper_armR', -7 * c * k * f, 0, 0);
      this.sm = (this.sm || 1) + ((this.str || 1) - (this.sm || 1)) * Math.min(1, dt * 7);
      const r = Math.max(0, this.sm - 1) * k;
      if (r > 0.02) {
        const A = 22 * r,
          sn = Math.sin(ph + -0.2),
          kn = 38 * r; // running: longer steps, knees drive up, elbows bend
        this.rot('thighL', -A * c - 6 * r, 0, 0);
        this.rot('thighR', A * c - 6 * r, 0, 0);
        this.rot('shinL', kn * Math.max(0, -sn) + 5 * r, 0, 0);
        this.rot('shinR', kn * Math.max(0, sn) + 5 * r, 0, 0);
        this.rot('upper_armL', 24 * c * r, 0, 0);
        this.rot('upper_armR', -24 * c * r, 0, 0);
        const bd = 55 * Math.min(1, r);
        this.rot('forearmL', -bd, 0, 0);
        this.rot('forearmR', -bd, 0, 0);
      }
      this.grip(ph, k);
    }
    if (Math.abs(this.lean) > 0.05 || Math.abs(this.roll) > 0.05) {
      const k = this.wkw * on,
        l = this.lean * k,
        r = this.roll * k;
      if (k > 0.02) {
        this.rot('spine', l * 0.6, 0, r * 0.6);
        this.rot('chest', l * 0.4, 0, r * 0.4);
        this.rot('head', -l * 0.5, 0, -r * 0.45);
      }
    }
    {
      // steps under a pose that has none
      const sp = this.sp || 0,
        go =
          { idle: 1, guard: 1, cheer: 1, celebrate: 1, sulk: 1, wave: 1 }[an] &&
          !p.noStep &&
          true &&
          !(p.over && (p.over.thighL || p.over.thighR));
      this.lw = (this.lw || 0) + ((go ? lvSm((sp - 0.22) / 0.4) : 0) - (this.lw || 0)) * Math.min(1, dt * 9);
      if (this.lw > 0.03 && go) {
        const f0 = sp / LV_STRIDE,
          w = Math.max(0.9, f0 < 1.3 ? f0 : Math.min(2.8, 1.3 * Math.sqrt(f0 / 1.3))),
          al = Math.abs(this.fs || 0) / Math.max(0.01, sp),
          dir = (this.fs || 0) < -0.45 * sp ? -1 : 1,
          k = this.lw;
        this.lpw = this.lpw ? this.lpw + (w - this.lpw) * Math.min(1, dt * 8) : w;
        this.lp = ((this.lp == null ? 0.2 : this.lp) + dir * this.lpw * dt * Math.PI * 2) % (Math.PI * 2);
        const r = Math.max(0, lvCl(f0 / w, 2.2) - 1),
          A = (18 + 20 * r) * Math.max(0.3, al) * k,
          kn = (30 + 34 * r) * k,
          c = Math.cos(this.lp - 0.2),
          sn = Math.sin(this.lp - 0.2);
        const kL = kn * Math.max(0, -sn) + 5 * k,
          kR = kn * Math.max(0, sn) + 5 * k;
        this.rot('thighL', -A * c - kL * 0.45, 0, 0);
        this.rot('thighR', A * c - kR * 0.45, 0, 0);
        this.rot('shinL', kL, 0, 0);
        this.rot('shinR', kR, 0, 0);
        this.rot('footL', -kL * 0.3, 0, 0);
        this.rot('footR', -kR * 0.3, 0, 0);
        const wk = this.wk;
        this.wk = this.lpw;
        this.grip(this.lp, k);
        this.wk = wk;
        if (an === 'cheer' || an === 'celebrate') {
          p.body.position.y -= this.sy || 0;
          this.sy = 0;
        }
      } else if (this.lw <= 0.03) this.lpw = 0;
    }
    // happy and sad moments read from across the room
    const fw = (this.fw || 0) + ((an === 'cheer' || an === 'celebrate' ? 1 : 0) - (this.fw || 0)) * Math.min(1, dt * 9);
    this.fw = fw;
    if (fw > 0.02) this.party(an, fw * on);
    if (p.over !== this.ov0) {
      if (!p.over !== !this.ov0 && this.age > 0.3) this.blend(p.over ? 0.12 : 0.16);
      this.ov0 = p.over;
    }
    if (p.over) for (const n in p.over) if (this.ix[n] != null) this.tch[this.ix[n]] = 1;
    if (this.bl > 0) {
      this.bl -= dt;
      const e = lvSm(1 - this.bl / this.blD);
      if (this.bl > 0)
        for (let i = 0; i < this.B.length; i++) {
          const b = this.B[i].quaternion;
          Q.q.copy(b);
          b.copy(this.from[i]).slerp(Q.q, e);
          this.tch[i] = 1;
        }
    }
    this.move(dt, on);
    this.eyes(dt);
    for (let i = 0; i < this.B.length; i++) this.last[i].copy(this.B[i].quaternion);
  }
  grip(ph, k) {
    /* the standing foot grips */
    const p = this.p,
      cad = this.wk || 0,
      sp = this.sp || 0,
      B = p.bones;
    if (!cad || !B.thighL || !B.footL || (p.over && (p.over.thighL || p.over.thighR))) return;
    const fs = Math.abs(this.fs || 0),
      al = lvSm((fs / Math.max(0.01, sp) - 0.5) / 0.35) * lvSm((sp - 0.12) / 0.25) * lvSm((k - 0.3) / 0.6);
    if (al < 0.02) return;
    const D = 180 / Math.PI,
      M = p.root.matrixWorld.elements,
      s2 = M[0] * M[0] + M[1] * M[1] + M[2] * M[2] || 1,
      V = this.gv || (this.gv = [new T.Vector3(), new T.Vector3()]);
    let dy = 0,
      lo = 9;
    p.root.updateWorldMatrix(true, false);
    for (const [n, o] of [
      ['L', 0],
      ['R', Math.PI],
    ]) {
      let u = ((ph - 0.2 - o) / (Math.PI * 2)) % 1;
      if (u < 0) u += 1;
      u *= 2;
      if (u >= 1) continue; // 0 = lands in front, 1 = leaves behind
      const zt = (fs / cad) * 0.5 * (0.5 - u),
        w = al * lvSm(u / 0.16) * lvSm((1 - u) / 0.16) * lvSm((0.27 - Math.abs(zt)) / 0.05);
      if (w < 0.01) continue;
      const th = B['thigh' + n],
        ft = B['foot' + n];
      ft.updateWorldMatrix(true, false);
      const a = V[0].setFromMatrixPosition(th.matrixWorld),
        b = V[1].setFromMatrixPosition(ft.matrixWorld),
        dx = b.x - a.x,
        dv = b.y - a.y,
        dz = b.z - a.z;
      const f = (dx * M[8] + dv * M[9] + dz * M[10]) / s2,
        h = -(dx * M[4] + dv * M[5] + dz * M[6]) / s2,
        r = Math.hypot(f, h) || 0.3,
        hz = ((a.x - M[12]) * M[8] + (a.y - M[13]) * M[9] + (a.z - M[14]) * M[10]) / s2;
      const t0 = Math.atan2(f, h),
        t1 = Math.asin(lvCl((zt - hz) / r, 0.8)),
        d = lvCl((t1 - t0) * D, 40) * w;
      this.rot('thigh' + n, -d, 0, 0);
      this.rot('foot' + n, d * 0.8, 0, 0);
      ft.updateWorldMatrix(true, false);
      const c = V[1].setFromMatrixPosition(ft.matrixWorld),
        ay = ((c.x - M[12]) * M[4] + (c.y - M[13]) * M[5] + (c.z - M[14]) * M[6]) / s2;
      dy += Math.max(-0.07, Math.min(0.05, 0.064 - ay)) * w;
    }
    for (const n of ['L', 'R']) {
      const ft = B['foot' + n];
      ft.updateWorldMatrix(true, false);
      const c = V[1].setFromMatrixPosition(ft.matrixWorld);
      lo = Math.min(lo, ((c.x - M[12]) * M[4] + (c.y - M[13]) * M[5] + (c.z - M[14]) * M[6]) / s2);
    }
    this.sy = Math.max(dy, Math.min(0, 0.056 - lo));
    p.body.position.y += this.sy;
  } // no foot goes into the ground
  party(an, k) {
    const p0 = this.p;
    const a = p0.acts[an];
    if (!a || ((meta.clips || {})[an] || {}).own) return;
    const T1 = a.getClip().duration,
      t = a.time,
      H = p0.bones.hips,
      up = Math.max(0, H.position.y + 0.335),
      e = lvSm((t - 0.22) / 0.26) * lvSm((T1 - t) / 0.32) * k;
    this.by = up * (an === 'cheer' ? 1.9 : 0.9) * k;
    p0.body.position.y += this.by; // a real hop
    this.rot('chest', -5 * e, 0, 0);
    this.rot('head', -4 * e, 0, 0);
  }
  move(dt, on) {
    const p = this.p,
      Q = LVT,
      hd = p.bones.head;
    if (!hd) return;
    hd.updateWorldMatrix(true, false);
    const M = p.root.matrixWorld.elements,
      s = Math.hypot(M[0], M[1], M[2]) || 1;
    if (dt > 0) {
      const x = M[12],
        z = M[14],
        yw = Math.atan2(M[8], M[10]);
      if (this.pw) {
        const k = 1 / (dt * s),
          vx = (x - this.pw[0]) * k,
          vz = (z - this.pw[1]) * k,
          sp = Math.hypot(vx, vz);
        let dy = yw - this.yaw;
        dy -= Math.round(dy / (Math.PI * 2)) * Math.PI * 2;
        if (sp < 14) {
          const e = 1 - Math.exp(-dt * 9),
            ox = this.v.x,
            oz = this.v.z;
          this.v.x += (vx - ox) * e;
          this.v.z += (vz - oz) * e;
          const sn = Math.sin(yw),
            cs = Math.cos(yw),
            f = this.v.x * sn + this.v.z * cs,
            af = ((this.v.x - ox) * sn + (this.v.z - oz) * cs) / dt;
          this.sp = Math.hypot(this.v.x, this.v.z);
          this.fs = f;
          const e2 = 1 - Math.exp(-dt * 6);
          this.lean += (lvCl(f * 4.5 + lvCl(af, 6) * 1.2, 15) - this.lean) * e2;
          this.roll += (lvCl((-dy / dt) * Math.min(1.5, this.sp) * 2.6, 9) - this.roll) * e2;
        } else {
          this.v.set(0, 0, 0);
          this.sp = 0;
        }
      }
      this.pw = this.pw || [0, 0];
      this.pw[0] = x;
      this.pw[1] = z;
      this.yaw = yw;
    }
    // hair: each lock's tip is a small weight on a spring, half following the head and half hanging down
    hd.matrixWorld.decompose(Q.c, Q.H, Q.d);
    const hs = Q.d.x;
    Q.Hi.copy(Q.H).invert();
    p.root.matrixWorld.decompose(Q.d, Q.qi, Q.e);
    Q.qi.slerp(Q.H, 0.68);
    for (const h of this.hair) {
      Q.a.copy(h.a).multiplyScalar(hs).applyQuaternion(Q.H).add(Q.c); // root of the lock
      Q.b.copy(h.tl).sub(h.a);
      Q.b.multiplyScalar(hs).applyQuaternion(Q.qi).add(Q.a); // where the tip wants to rest
      if (!h.S || Q.b.distanceTo(h.P) > 0.45 * s) {
        h.S = (h.S || new T.Vector3()).copy(Q.b);
        h.V.set(0, 0, 0);
        h.P.copy(Q.b);
      }
      if (dt > 0) {
        Q.d
          .copy(Q.b)
          .sub(h.P)
          .multiplyScalar(1 / dt);
        const wm = Q.d.length() / s,
          wd = wm > 1.8 ? 1.8 / wm : 1,
          N = dt > 0.02 ? 3 : 2,
          q = dt / N;
        for (let i = 1; i <= N; i++) {
          Q.e.copy(h.P).lerp(Q.b, i / N);
          h.V.x += ((Q.e.x - h.S.x) * 130 - (h.V.x - Q.d.x) * 9 - Q.d.x * wd * 6) * q;
          h.V.y += ((Q.e.y - h.S.y) * 130 - (h.V.y - Q.d.y) * 9 - Q.d.y * wd * 6) * q;
          h.V.z += ((Q.e.z - h.S.z) * 130 - (h.V.z - Q.d.z) * 9 - Q.d.z * wd * 6) * q;
          h.S.addScaledVector(h.V, q);
        }
      }
      h.P.copy(Q.b);
      Q.d.copy(h.tl).sub(h.a).normalize();
      Q.e.copy(h.S).sub(Q.a).applyQuaternion(Q.Hi).normalize();
      const inw = (Q.e.x - Q.d.x) * h.n.x + (Q.e.z - Q.d.z) * h.n.z;
      if (inw > 0.05) {
        Q.e.addScaledVector(h.n, 0.05 - inw).normalize();
      } // never swing into the neck
      Q.q.setFromUnitVectors(Q.d, Q.e);
      const an = 2 * Math.acos(Math.min(1, Math.abs(Q.q.w))),
        mx = 0.6;
      Q.q1.identity().slerp(Q.q, (an > mx ? mx / an : 1) * on);
      this.tch[h.i1] = this.tch[h.i2] = 1;
      Q.q2.identity().slerp(Q.q1, 0.55);
      h.b1.quaternion.premultiply(Q.q2);
      Q.q.copy(h.b1.quaternion).invert().multiply(Q.q2.identity().slerp(Q.q1, 0.65)).multiply(h.b1.quaternion);
      h.b2.quaternion.premultiply(Q.q);
    }
    this.sway(dt, on, s, hs);
  }
  sway(dt, on, s, hs) {
    // most of a hair style is fixed to the head: its loose ends drift behind on a softer spring (done on the graphics card)
    const Q = LVT,
      U = this.swU || (this.swU = { uSw: { value: new T.Vector3() } }),
      hm = this.p.hairM || [];
    for (const m of hm) this.hook(m, U);
    const h = this.tl || (this.tl = { S: new T.Vector3(), V: new T.Vector3(), P: null }); // where a lock hanging behind the head would be
    Q.a.set(0, 0.02, -0.2).applyQuaternion(Q.qi).multiplyScalar(hs).add(Q.c);
    if (!h.P || Q.a.distanceTo(h.P) > 0.45 * s) {
      h.P = (h.P || new T.Vector3()).copy(Q.a);
      h.S.copy(Q.a);
      h.V.set(0, 0, 0);
    }
    if (dt > 0) {
      Q.d
        .copy(Q.a)
        .sub(h.P)
        .multiplyScalar(1 / dt);
      const wm = Q.d.length() / s,
        wd = wm > 1.6 ? 1.6 / wm : 1,
        N = dt > 0.02 ? 3 : 2,
        q = dt / N;
      for (let i = 1; i <= N; i++) {
        Q.e.copy(h.P).lerp(Q.a, i / N);
        for (const k of ['x', 'y', 'z'])
          h.V[k] += ((Q.e[k] - h.S[k]) * 95 - (h.V[k] - Q.d[k]) * 6 - Q.d[k] * wd * 5) * q;
        h.S.addScaledVector(h.V, q);
      }
      h.P.copy(Q.a);
    }
    Q.b.set(0, 0.02, -0.2).applyQuaternion(Q.H).multiplyScalar(hs).add(Q.c);
    Q.e
      .copy(h.S)
      .sub(Q.b)
      .applyQuaternion(Q.Hi)
      .multiplyScalar(on / hs);
    const L = Q.e.length(),
      mx = 0.11;
    if (L > mx) Q.e.multiplyScalar(mx / L);
    if (Q.e.z > 0.02) Q.e.z = 0.02;
    U.uSw.value.copy(Q.e);
  }
  hook(m, U) {
    const g = m.geometry;
    if (!g.attributes.aSw) {
      // how loose each point is: 0 on the skull, 1 at the far ends (worked out once per style)
      const bi = m.skeleton && m.skeleton.bones.findIndex(b => b.name === 'head'),
        P = g.attributes.position;
      if (bi == null || bi < 0) return;
      const M = new T.Matrix4().multiplyMatrices(m.skeleton.boneInverses[bi], m.bindMatrix),
        v = new T.Vector3(),
        I = new T.Matrix3().setFromMatrix4(M).invert(),
        A = new Float32Array(P.count * 3);
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(M);
        const r = Math.hypot(v.x * 0.45, v.y - 0.15, v.z * 0.45),
          w = Math.max(Math.pow(lvSm((r - 0.16) / 0.34), 1.2), lvSm((-v.z - 0.23) / 0.16));
        A[3 * i] = w;
        const k = lvSm((v.y - 0.1) / 0.12),
          q = Math.hypot(v.x, v.y - 0.1, v.z) || 1;
        A[3 * i + 1] = (k * (v.y - 0.1)) / q;
        A[3 * i + 2] = (k * v.z) / q;
      }
      g.setAttribute('aSw', new T.BufferAttribute(A, 3));
      g.userData.swI = I;
    }
    if (m.userData.swU === U && m.userData.swM === m.material) return;
    const src = m.material,
      own = src.name === 'MAT-hair',
      mt = own ? src : src.clone(),
      ob = src.onBeforeCompile,
      ck = src.customProgramCacheKey ? src.customProgramCacheKey() : '',
      I = { value: g.userData.swI };
    if (src.userData.swOn !== U) {
      mt.userData.swOn = U;
      mt.neverSkip = true;
      mt.onBeforeCompile = (sh, r) => {
        if (ob) ob.call(src, sh, r);
        sh.uniforms.uSw = U.uSw;
        sh.uniforms.uSwI = I;
        if (sh.vertexShader.indexOf('attribute vec3 aSw;') >= 0) return;
        // a copied hair already has it
        sh.vertexShader =
          'attribute vec3 aSw; uniform vec3 uSw; uniform mat3 uSwI;\n' +
          sh.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nvec3 s0 = uSw * aSw.x, o0 = vec3(0., aSw.yz); s0 -= o0 * min(0., dot(s0, o0)); transformed += uSwI * s0;',
          );
      };
      mt.customProgramCacheKey = () => 'gnsw' + ck;
      mt.needsUpdate = true;
      m.material = mt;
    }
    m.userData.swU = U;
    m.userData.swM = m.material;
  }
  eyes(dt) {
    const U = this.p.eyeU;
    if (!U) return;
    this.bt -= dt;
    if (this.bt <= 0 && this.age > 1.2) {
      this.bk = 0;
      this.bt = Math.random() < 0.16 ? 0.26 : 2 + 3.6 * Math.random();
    }
    let l = 0;
    if (this.bk >= 0) {
      this.bk += dt;
      l = this.bk < 0.07 ? this.bk / 0.07 : this.bk < 0.1 ? 1 : 1 - (this.bk - 0.1) / 0.11;
      if (this.bk > 0.21) {
        this.bk = -1;
        l = 0;
      }
    }
    U.uLid.value = Math.max(0, l);
    const on = Math.min(1, this.age);
    const z = this.gz || { w: 0, y: 0, x: 0 },
      q = 1 - 0.8 * z.w;
    U.uGz.value.set(
      (-this.gx * 0.022 * q - lvCl(z.y / 60, 1) * 0.02 * z.w) * on,
      (-this.gy * 0.018 * q + lvCl(z.x / 30, 1) * 0.014 * z.w) * on,
    );
  }
}

// The 3D characters: one player's figure
/* the same head with shading of its own: the points and face shapes are shared (copying them cost every new player a pause) */
function ownShading(g) {
  const o = new T.BufferGeometry();
  o.name = g.name;
  for (const n in g.attributes) o.setAttribute(n, g.attributes[n]);
  if (g.attributes.normal) o.setAttribute('normal', g.attributes.normal.clone());
  o.setIndex(g.index);
  o.morphAttributes = Object.assign({}, g.morphAttributes);
  o.morphTargetsRelative = g.morphTargetsRelative;
  o.groups = g.groups.slice();
  o.boundingBox = g.boundingBox && g.boundingBox.clone();
  o.boundingSphere = g.boundingSphere && g.boundingSphere.clone();
  o.userData = g.userData;
  return o;
}
class Person {
  constructor(L, soon) {
    this.owned = new Set(); // shapes made for this figure alone; dispose() frees them
    this.soon = !!soon; // the finer shading may come a moment later
    pjPool();
    this.root = new T.Group();
    this.root.appearsWhole = true; // a figure appears with all its parts, never piece by piece
    this.body = SK.clone(A.root);
    this.root.add(this.body);
    shareSk(this.body);
    if (A.headParts.length) {
      // face parts come from their own file (keeps the mouth colours); ride the head bone
      let hb = null;
      this.body.traverse(o => {
        if (o.isBone && o.name === 'head') hb = o;
      });
      this.body.updateMatrixWorld(true);
      for (const src of A.headParts) {
        const m = src.clone();
        m.matrix.copy(src.matrixWorld);
        m.matrix.decompose(m.position, m.quaternion, m.scale);
        this.body.add(m);
        if (hb) hb.attach(m); // works out the places it needs itself
      }
    }
    this.bones = {};
    this.meshes = {};
    this.outl = [];
    this.body.traverse(o => {
      if (o.isBone) this.bones[o.name] = o;
      if (o.isMesh) {
        gndep(o);
        o.frustumCulled = false;
        this.meshes[mname(o).replace(/^GEO-/, '')] = o;
      }
    });
    attempt(() => sitHook(this.bones, this.meshes));
    const head = this.meshes['jen_head'];
    if (head) {
      this.sharedHead = head.geometry;
      head.geometry = ownShading(head.geometry);
      this.head = head;
    }
    for (const k in this.meshes) {
      const m = this.meshes[k],
        n = (m.material && m.material.name) || '';
      if (!INK[n] || n === 'MAT-mk_hair' || (!m.isSkinnedMesh && !m.parent)) continue;
      const o = m.isSkinnedMesh
        ? new T.SkinnedMesh(m.geometry, outlineMat('#2a1d1a', INK[n], gnkind(m)))
        : new T.Mesh(m.geometry, outlineMat('#2a1d1a', INK[n], gnkind(m)));
      if (m.isSkinnedMesh) o.bind(m.skeleton, m.bindMatrix);
      if (m.morphTargetInfluences) {
        o.morphTargetInfluences = m.morphTargetInfluences;
        o.morphTargetDictionary = m.morphTargetDictionary;
      }
      o.frustumCulled = false;
      o.position.copy(m.position);
      o.quaternion.copy(m.quaternion);
      o.scale.copy(m.scale);
      m.parent.add(o);
      o.userData.src = m;
      gnosh(o);
      this.outl.push(o);
    }
    this.mixer = new T.AnimationMixer(this.body);
    this.acts = {};
    const sh = new T.Mesh(
      new T.CircleGeometry(0.3, 24),
      new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.003;
    this.root.add(sh);
    this.shadow = sh;
    this.body.updateMatrixWorld(true);
    const inv = this.body.getWorldQuaternion(new T.Quaternion()).invert();
    this.rest = {};
    for (const [n, b] of Object.entries(this.bones))
      this.rest[n] = { q: b.quaternion.clone(), W: inv.clone().multiply(b.getWorldQuaternion(new T.Quaternion())) };
    this.over = null;
    this.anim = null;
    this.steer = 0;
    this.props = {};
    if (WEAR) WEAR.captureRest(this);
    this.setLook(L);
    this.play('idle');
    readyWhenIdle(API, this);
    const U = this.root.updateMatrixWorld;
    this.root.updateMatrixWorld = f => {
      this.seenT = performance.now();
      if (this.slp) {
        this.slp = 0;
        people.add(this);
      }
      if (pjHid(this.root)) return;
      pjCheck(this);
      U.call(this.root, f);
    };
  }
  /* back to the pose of a figure that was just made */
  rest0() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.body);
    this.mixer = new T.AnimationMixer(this.body);
    this.acts = {};
    this.anim = this.over = null;
    this.root.rotation.set(0, 0, 0);
    this.play('idle');
  }
  act(n) {
    readyMove(API, this, clipName(n));
    const c = clipName(n);
    if (!this.acts[c]) {
      const a = this.mixer.clipAction(A.clips[c]);
      const m = (meta.clips || {})[c] || {};
      if (!m.loop) {
        a.setLoop(T.LoopOnce);
        a.clampWhenFinished = true;
      }
      this.acts[c] = a;
    }
    return this.acts[c];
  }
  setLook(L) {
    const r = this.setLook0(L);
    if (WEAR) {
      const wk = JSON.stringify((L && L.wear) || []);
      if (wk !== this.wearK) {
        this.wearK = wk;
        WEAR.wear(this, (L && L.wear) || []);
      } else if (WEAR.afterLook) WEAR.afterLook(this);
      else if (this.wearFeet && WEAR.hideShoes) WEAR.hideShoes(this);
    }
    return r;
  }
  setLook0(L) {
    const k = lookKey(L);
    if (k === this.lk) return;
    this.lk = k;
    this.L = L;
    const mats = makeMats(L);
    this.mats = mats;
    this.eyeU = mats.eyeU;
    delete mats.eyeU;
    for (const k in mats) mats[k].userData.fades = true;
    for (const n in this.meshes) {
      const m = this.meshes[n],
        nm = m.userData.mat0 || (m.userData.mat0 = (m.material && m.material.name) || '');
      let mm = mats[nm];
      if (L.pattern === 'two_tone' && /body_(hood|sleeves|sleeve_cuffs)|mk_tee_sleeves/.test(n))
        mm = mats['MAT-body_hoodie2'];
      if (n === 'jen_eyeR' && nm === 'MAT-jen_eye_brown') mm = mats['MAT-jen_eye_brown.R'];
      if (mm) m.material = mm;
    }
    const O = OUTF(),
      top = O.tops[L.top] ? L.top : 'hoodie',
      dress = (O.dress_tops || []).includes(top);
    const show = new Set([
      ...(O.tops[top] || []),
      ...(dress ? [] : O.bottoms[L.bottom] || O.bottoms.jeans || []),
      ...(O.shoes[L.shoes] || O.shoes.sneakers || []),
    ]);
    if (L.nc) show.delete('mk_rib_collar');
    const all = new Set();
    for (const g of ['tops', 'bottoms', 'shoes']) for (const k in O[g] || {}) for (const n of O[g][k]) all.add(n);
    for (const n of all) if (this.meshes[n]) this.meshes[n].visible = show.has(n);
    // fit the skin under the clothes (FIT_ keys) - re-applied every frame because clip morph tracks write the whole weight array
    this.fix = [];
    const sk = this.meshes[O.skin || 'mk_body'];
    if (sk && sk.morphTargetDictionary) {
      const want = new Set([O.fit[top], dress ? null : O.fit[L.bottom]].filter(Boolean));
      for (const k in sk.morphTargetDictionary)
        if (k.startsWith('FIT_')) this.fix.push([sk, sk.morphTargetDictionary[k], want.has(k) ? 1 : 0]);
    }
    this.applyFix();
    const hairHex = hexOf(OPT.haircol, L.hair, 'darkbrown');
    if (this.hairHex && this.hairHex !== hairHex) this.hairK = null; // the same style in another color is put on again
    this.hairHex = hairHex;
    this.wantHair(L.hairstyle);
    for (const s of ['L', 'R']) {
      const l = this.meshes['jen_lashes' + s];
      if (l) l.visible = !!L.lashes;
    }
    const cap = this.meshes['mk_hair_short'];
    if (cap) cap.visible = !this.hairOn;
    this.tuckEars();
    for (const o of this.outl) o.visible = o.userData.src.visible;
    // shape keys: one of each kind on
    const only = (m, pre, v) => {
      if (!m || !m.morphTargetDictionary) return;
      for (const key in m.morphTargetDictionary)
        if (key.startsWith(pre)) m.morphTargetInfluences[m.morphTargetDictionary[key]] = key === pre + v ? 1 : 0;
    };
    only(this.head, 'EYES_', L.eyes);
    only(this.head, 'NOSE_', L.nose);
    only(this.head, 'MOUTH_', L.mouth);
    for (const s of ['L', 'R']) {
      for (const p of ['jen_eye', 'jen_liner', 'jen_lashes']) only(this.meshes[p + s], 'EYE_', L.eyes);
      only(this.meshes['jen_brow' + s], 'BROW_', L.brows);
    }
    if (this.head && this.head.morphTargetDictionary) {
      const i = this.head.morphTargetDictionary['NOSE_' + L.nose];
      if (i != null) this.head.morphTargetInfluences[i] = (typeof window !== 'undefined' && undefined) || 1.6;
    } // a nose you can see
    // mouth colours for this mouth type
    if (this.head) {
      const g = this.head.geometry,
        mt = L.mouth || 'smile';
      for (const [dst, src] of [
        ['mk_lips', '_lips_' + mt],
        ['mk_line', '_mline_' + mt],
        ['mk_fill', '_mfill_' + mt],
        ['mk_teeth', '_teeth_' + mt],
        ['mk_blush', '_blush'],
      ]) {
        const a = g.attributes[src] || g.attributes[src.toLowerCase()];
        g.setAttribute(dst, a ? a : new T.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
      }
    }
    this.faceMove(L);
    if (this.head) reshade(this.head, this);
    setBeard(T, this, L, hexOf(OPT.haircol, L.hair, 'darkbrown'));
  }
  faceMove(L) {
    const h = this.head;
    if (!h) return;
    const g = h.geometry,
      PA = g.attributes.position,
      n = PA.count;
    if (!g.userData.P0) g.userData.P0 = PA.array.slice();
    const P = g.userData.P0;
    PA.array.set(P);
    PA.needsUpdate = true; // always start from the original face
    const v = k => Math.max(-FMR[k], Math.min(FMR[k], Math.round(+L[k] || 0)));
    const fx = {
      eyeY: v('fEyeY') * 0.0035,
      eyeGap: v('fEyeGap') * 0.003,
      eyeS: 1 + v('fEyeSize') * 0.07,
      eyeR: (v('fEyeRot') * 3 * Math.PI) / 180,
      browY: v('fBrowY') * 0.0035,
      browGap: v('fBrowGap') * 0.003,
      browS: 1 + v('fBrowSize') * 0.06,
      browR: (v('fBrowRot') * 4 * Math.PI) / 180,
      noseY: v('fNoseY') * 0.003,
      noseS: 1 + v('fNoseSize') * 0.14,
      mouthY: v('fMouthY') * 0.003,
      mouthS: 1 + v('fMouthSize') * 0.07,
    };
    // front surface height map of the head (glb head space), to keep moved parts on the face
    if (!g.userData.zmap) {
      const zm = new Map();
      for (let i = 0; i < n; i++) {
        const z = P[3 * i + 2];
        if (z < 0.05) continue;
        const c = Math.round(P[3 * i] / 0.004) + ',' + Math.round(P[3 * i + 1] / 0.004);
        if (!(zm.get(c) > z)) zm.set(c, z);
      }
      g.userData.zmap = zm;
    }
    const zAt = (x, y) => {
      const zm = g.userData.zmap;
      let best = null;
      for (let r = 0; r < 3 && best == null; r++)
        for (let a = -r; a <= r; a++)
          for (let b = -r; b <= r; b++) {
            const z = zm.get(Math.round(x / 0.004) + a + ',' + (Math.round(y / 0.004) + b));
            if (z != null && (best == null || z > best)) best = z;
          }
      return best == null ? 0.16 : best;
    };
    // part regions: pivot (x, y), source box half-size (rx, ry), move
    const R = [];
    for (const sd of [1, -1])
      R.push({
        pre: 'EYES_',
        px: 0.066 * sd,
        py: 0.13,
        rx: 0.052,
        ry: 0.04,
        dx: 0,
        yaw: (fx.eyeGap / 0.155) * sd,
        dy: fx.eyeY,
        s: fx.eyeS,
        r: fx.eyeR * sd,
      });
    R.push({ pre: 'NOSE_', px: 0, py: 0.086, rx: 0.032, ry: 0.03, dx: 0, dy: fx.noseY, s: fx.noseS, r: 0 });
    R.push({ pre: 'MOUTH_', mouth: 1, px: 0, py: 0.052, rx: 0.05, ry: 0.02, dx: 0, dy: fx.mouthY, s: fx.mouthS, r: 0 });
    // a grid of the original values over the face (front view) to sample from
    const FG = () => {
      if (!g.userData.fgrid) {
        const gr = new Map();
        for (let i = 0; i < n; i++) {
          if (P[3 * i + 2] < 0.1) continue;
          const c = Math.round(P[3 * i] / 0.0025) + ',' + Math.round(P[3 * i + 1] / 0.0025);
          let l = gr.get(c);
          if (!l) gr.set(c, (l = []));
          l.push(i);
        }
        g.userData.fgrid = gr;
      }
      return g.userData.fgrid;
    };

    const nearW = (x, y) => {
      const gr = FG(),
        cx = Math.round(x / 0.0025),
        cy = Math.round(y / 0.0025),
        L4 = [];
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const l = gr.get(cx + a + ',' + (cy + b));
          if (l)
            for (const i of l) {
              const d = (P[3 * i] - x) ** 2 + (P[3 * i + 1] - y) ** 2;
              L4.push([i, d]);
            }
        }
      if (!L4.length) return null;
      L4.sort((a, b) => a[1] - b[1]);
      const k = L4.slice(0, 4);
      let sw = 0;
      for (const e of k) {
        e[1] = 1 / (Math.sqrt(e[1]) + 4e-4);
        sw += e[1];
      }
      for (const e of k) e[1] /= sw;
      return k;
    };
    // exact sampling: the front-most face triangle under a point (front view), weights = barycentric
    const TG = () => {
      if (!g.userData.tgrid) {
        const C = 0.004,
          tg = new Map(),
          I = g.index ? g.index.array : null,
          tn = I ? I.length : n;
        for (let t = 0; t < tn; t += 3) {
          const a = I ? I[t] : t,
            b = I ? I[t + 1] : t + 1,
            c = I ? I[t + 2] : t + 2;
          if (P[3 * a + 2] < 0.06 || P[3 * b + 2] < 0.06 || P[3 * c + 2] < 0.06) continue;
          const nz =
            (P[3 * b] - P[3 * a]) * (P[3 * c + 1] - P[3 * a + 1]) -
            (P[3 * b + 1] - P[3 * a + 1]) * (P[3 * c] - P[3 * a]);
          if (nz <= 0) continue;
          const x0 = Math.floor(Math.min(P[3 * a], P[3 * b], P[3 * c]) / C),
            x1 = Math.floor(Math.max(P[3 * a], P[3 * b], P[3 * c]) / C),
            y0 = Math.floor(Math.min(P[3 * a + 1], P[3 * b + 1], P[3 * c + 1]) / C),
            y1 = Math.floor(Math.max(P[3 * a + 1], P[3 * b + 1], P[3 * c + 1]) / C);
          for (let X = x0; X <= x1; X++)
            for (let Y = y0; Y <= y1; Y++) {
              const k = X + ',' + Y;
              let l = tg.get(k);
              if (!l) tg.set(k, (l = []));
              l.push(a, b, c);
            }
        }
        g.userData.tgrid = tg;
      }
      return g.userData.tgrid;
    };
    const nearT = (x, y) => {
      const l = TG().get(Math.floor(x / 0.004) + ',' + Math.floor(y / 0.004));
      let best = null,
        bz = -1;
      if (l)
        for (let k = 0; k < l.length; k += 3) {
          const a = l[k],
            b = l[k + 1],
            c = l[k + 2],
            ax = P[3 * a],
            ay = P[3 * a + 1],
            v0x = P[3 * b] - ax,
            v0y = P[3 * b + 1] - ay,
            v1x = P[3 * c] - ax,
            v1y = P[3 * c + 1] - ay,
            v2x = x - ax,
            v2y = y - ay;
          const d = v0x * v1y - v1x * v0y;
          if (!d) continue;
          const u = (v2x * v1y - v1x * v2y) / d,
            w = (v0x * v2y - v2x * v0y) / d;
          if (u < -1e-6 || w < -1e-6 || u + w > 1 + 1e-6) continue;
          const z = P[3 * a + 2] * (1 - u - w) + P[3 * b + 2] * u + P[3 * c + 2] * w;
          if (z > bz) {
            bz = z;
            best = [
              [a, 1 - u - w],
              [b, u],
              [c, w],
            ];
          }
        }
      return best || nearW(x, y);
    };
    const dict = h.morphTargetDictionary || {},
      MA = g.morphAttributes.position || [];
    if (!g.userData.morig) g.userData.morig = {};

    for (const q of R) {
      const moved = q.dx || q.dy || q.s !== 1 || q.r || q.yaw;
      const tgt = [];
      const yw = q.yaw || 0,
        yc = Math.cos(yw),
        ys = Math.sin(yw);
      for (const k in dict) if (k.startsWith(q.pre) && h.morphTargetInfluences[dict[k]]) tgt.push(MA[dict[k]]);
      if (q.mouth)
        for (const nm of ['mk_lips', 'mk_line', 'mk_fill', 'mk_teeth']) {
          const a = g.attributes[nm];
          if (a) {
            const c = new T.BufferAttribute(new Float32Array(a.array), 1);
            g.setAttribute(nm, c);
            tgt.push(c);
          }
        }
      const pz0 = zAt(q.px, q.py),
        pz1 = zAt(q.px + q.dx, q.py + q.dy),
        cs = Math.cos(-q.r),
        sn = Math.sin(-q.r);
      if (q.pre === 'EYES_') {
        q.tgt = tgt;
        q.dz = pz1 - pz0;
        continue;
      } // eyes: the face itself is reshaped below
      for (const A of tgt) {
        const it = A.itemSize,
          O = A === undefined ? null : (A.userData && A.userData.o) || A.array.slice();
        if (!A.userData) A.userData = {};
        A.userData.o = A.userData.o || O;
        const src = A.userData.o,
          dst = A.array;
        if (!moved) {
          dst.set(src);
          A.needsUpdate = true;
          continue;
        }
        const bx = q.rx * Math.max(1, q.s) + Math.abs(q.dx) + 0.01,
          by = q.ry * Math.max(1, q.s) + Math.abs(q.dy) + 0.01;
        for (let i = 0; i < n; i++) {
          const x0 = P[3 * i],
            y = P[3 * i + 1],
            z0 = P[3 * i + 2];
          if (z0 < 0.1 || Math.abs(x0 - q.px) > bx + Math.abs(yw) * 0.16 || Math.abs(y - q.py) > by) continue;
          const x = x0 * yc - z0 * ys; // undo the turn: where on the original face this point comes from
          let ux = (x - q.px - q.dx) / q.s,
            uy = (y - q.py - q.dy) / q.s;
          const rx = ux * cs - uy * sn,
            ry = ux * sn + uy * cs;
          ux = rx;
          uy = ry;
          if (Math.abs(ux) > q.rx || Math.abs(uy) > q.ry) {
            for (let c = 0; c < it; c++) dst[it * i + c] = 0;
            continue;
          }
          const W = nearT(q.px + ux, q.py + uy);
          if (!W) continue;
          for (let c = 0; c < it; c++) {
            let acc = 0;
            for (const [j, w] of W) acc += src[it * j + c] * w;
            dst[it * i + c] = acc * (it === 3 && c !== 2 ? q.s : 1);
          }
          if (it === 3) {
            // depth: keep the carved shape at the same absolute depth relative to the moved part (the face curves)
            let az = 0,
              mag = 0;
            for (const [j, w] of W) {
              az += (P[3 * j + 2] + src[3 * j + 2]) * w;
              mag += Math.hypot(src[3 * j], src[3 * j + 1], src[3 * j + 2]) * w;
            }
            let ax = 0;
            for (const [j, w] of W) ax += (P[3 * j] + src[3 * j]) * w;
            const azr = -ax * ys + az * yc + (pz1 - pz0),
              axr = ax * yc + az * ys;
            const vx = dst[3 * i],
              vz = dst[3 * i + 2],
              rvx = vx * yc + vz * ys,
              rvz = -vx * ys + vz * yc; // turn the sampled offset with the part
            const f = Math.min(1, mag / 0.0015);
            dst[3 * i] = yw ? f * (axr + (dst[3 * i] - ax) * 0 - x0) * 0 + rvx : rvx;
            dst[3 * i + 2] = f * (azr - z0) + (1 - f) * rvz;
          }
        }
        A.needsUpdate = true;
      }
      q.dz = pz1 - pz0;
    }
    // the face's general curve (coarse, smooth): parts keep their height above it when they move
    const ZS = () => {
      if (!g.userData.zs) {
        const C = 0.01,
          zm = new Map();
        for (let i = 0; i < n; i++) {
          const z = P[3 * i + 2];
          if (z < 0.05) continue;
          const c = Math.floor(P[3 * i] / C) + ',' + Math.floor(P[3 * i + 1] / C);
          if (!(zm.get(c) > z)) zm.set(c, z);
        }
        g.userData.zs = zm;
      }
      return g.userData.zs;
    };
    const zS = (x, y) => {
      const C = 0.01,
        zm = ZS(),
        fx0 = x / C - 0.5,
        fy0 = y / C - 0.5,
        ix = Math.floor(fx0),
        iy = Math.floor(fy0),
        ax = fx0 - ix,
        ay = fy0 - iy;
      let sum = 0,
        sw = 0;
      for (const [a, b, w] of [
        [0, 0, (1 - ax) * (1 - ay)],
        [1, 0, ax * (1 - ay)],
        [0, 1, (1 - ax) * ay],
        [1, 1, ax * ay],
      ]) {
        const z = zm.get(ix + a + ',' + (iy + b));
        if (z != null) {
          sum += z * w;
          sw += w;
        }
      }
      return sw ? sum / sw : zAt(x, y);
    };
    // eyes: move the eye socket of the face itself (it is part of the head's shape), sampled from the original face
    for (const q of R) {
      if (q.pre !== 'EYES_') continue;
      const D = (q.tgt || []).find(A => A.itemSize === 3);
      if (D) {
        if (!D.userData) D.userData = {};
        D.userData.o = D.userData.o || D.array.slice();
        D.array.set(D.userData.o);
        D.needsUpdate = true;
      }
      if (!(q.dy || q.s !== 1 || q.r || q.yaw)) continue;
      const d0 = D ? D.userData.o : null,
        dA = D ? D.array : null,
        out = PA.array,
        yw = q.yaw || 0,
        yc = Math.cos(yw),
        ys = Math.sin(yw);
      const cs = Math.cos(-q.r),
        sn = Math.sin(-q.r),
        c2 = Math.cos(q.r),
        s2 = Math.sin(q.r),
        FX = 0.098 * Math.max(1, q.s),
        FY = 0.072 * Math.max(1, q.s);
      for (let i = 0; i < n; i++) {
        const x0 = P[3 * i],
          y = P[3 * i + 1],
          z0 = P[3 * i + 2];
        if (z0 < 0.06) continue;
        const xu = x0 * yc - z0 * ys,
          lx = xu - q.px,
          ly = y - q.py - q.dy,
          e = Math.sqrt((lx / FX) ** 2 + (ly / FY) ** 2);
        if (e >= 1) continue;
        const side = Math.sign(q.px);
        if (x0 * side <= 0) continue;
        const t = Math.min(1, Math.max(0, (e - 0.8) / 0.2)),
          mid = Math.min(1, (x0 * side) / 0.012),
          w = (1 - t * t * (3 - 2 * t)) * mid;
        let ux = lx / q.s,
          uy = ly / q.s;
        const sx = ux * cs - uy * sn,
          sy = ux * sn + uy * cs;
        const W = nearT(q.px + sx, q.py + sy);
        if (!W) continue;
        let Sx = 0,
          Sy = 0,
          Sz = 0;
        for (const [j, wj] of W) {
          Sx += (P[3 * j] + (d0 ? d0[3 * j] : 0)) * wj;
          Sy += (P[3 * j + 1] + (d0 ? d0[3 * j + 1] : 0)) * wj;
          Sz += (P[3 * j + 2] + (d0 ? d0[3 * j + 2] : 0)) * wj;
        }
        let vx = (Sx - q.px) * q.s,
          vy = (Sy - q.py) * q.s;
        const rx = vx * c2 - vy * s2,
          ry = vx * s2 + vy * c2;
        const tx = q.px + rx,
          ty = q.py + ry + q.dy,
          tz = Sz - zS(Sx, Sy) + zS(tx, ty),
          X = tx * yc + tz * ys,
          Z = -tx * ys + tz * yc; // same height above the face's general curve
        const cx = x0 + (d0 ? d0[3 * i] : 0),
          cy = y + (d0 ? d0[3 * i + 1] : 0),
          cz = z0 + (d0 ? d0[3 * i + 2] : 0);
        out[3 * i] = cx + (X - cx) * w;
        out[3 * i + 1] = cy + (ty - cy) * w;
        out[3 * i + 2] = cz + (Z - cz) * w;
        if (dA) {
          dA[3 * i] = 0;
          dA[3 * i + 1] = 0;
          dA[3 * i + 2] = 0;
        }
      }
      PA.needsUpdate = true;
      if (D) D.needsUpdate = true;
    }
    // the separate eye, liner, lash and brow meshes: move them the same way (head space), riding on the face
    const M = this.fmBase || (this.fmBase = {}),
      hm = h.matrix.clone(),
      hmi = hm.clone().invert();
    const part = (m, px, py, dx, dy, s, r, dz, yw) => {
      if (!m) return;
      if (!M[m.uuid]) M[m.uuid] = m.matrix.clone();
      const pz = zAt(px, py);
      const Tm = new T.Matrix4()
        .makeRotationY(yw || 0)
        .multiply(new T.Matrix4().makeTranslation(px + dx, py + dy, pz + dz))
        .multiply(new T.Matrix4().makeRotationZ(r))
        .multiply(new T.Matrix4().makeScale(s, s, s))
        .multiply(new T.Matrix4().makeTranslation(-px, -py, -pz));
      const L2 = hm.clone().multiply(Tm).multiply(hmi).multiply(M[m.uuid]);
      L2.decompose(m.position, m.quaternion, m.scale);
      for (const o of this.outl)
        if (o.userData.src === m) {
          o.position.copy(m.position);
          o.quaternion.copy(m.quaternion);
          o.scale.copy(m.scale);
        }
    };
    for (const sd of [1, -1]) {
      const S = sd > 0 ? 'L' : 'R',
        e = R[sd > 0 ? 0 : 1];
      for (const p of ['jen_eye', 'jen_liner', 'jen_lashes'])
        part(
          this.meshes[p + S],
          e.px,
          e.py,
          e.dx,
          e.dy,
          p === 'jen_eye' && e.s > 1 ? 1 + (e.s - 1) * 0.25 : e.s,
          e.r,
          (e.dz || 0) + (p === 'jen_eye' ? -Math.max(0, e.s - 1) * 0 : Math.abs(e.r) * 0.03),
          e.yaw,
        ); // tilted liner/lashes sit a hair forward so the skin never cuts them
      const bpx = 0.08 * sd,
        bpy = 0.214,
        bz = zAt(bpx, bpy + fx.browY) - zAt(bpx, bpy);
      part(this.meshes['jen_brow' + S], bpx, bpy, 0, fx.browY, fx.browS, fx.browR * sd, bz, (fx.browGap / 0.17) * sd);
    } // brows slide round the head like the eyes
  }
  applyFix() {
    if (this.fix) for (const [m, i, v] of this.fix) m.morphTargetInfluences[i] = v;
  }
  wantHair(style) {
    // load (once) and put on the style's meshes, skinned to this person's own bones
    style = HAIRS.find(s => s.name === style) ? style : HAIRS[0] && HAIRS[0].name;
    if (!style || style === this.hairK) return;
    this.hairK = style;
    const done = gl => {
      if (this.hairK !== style || !gl) return;
      this.setHair(gl);
    };
    const c = hairGl.get(style);
    if (c && c.gl) return done(c.gl);
    /* a new player steps in with their hair on */
    if (this.soon && !this.hairM) {
      this.body.visible = false;
      setTimeout(() => (this.body.visible = true), 2500);
    }
    loadHair(style).then(gl => {
      done(gl);
      this.body.visible = true;
      if (gl || this.hairK !== style || (this.hairTries = (this.hairTries || 0) + 1) > 6) return;
      setTimeout(() => {
        if (this.hairK !== style) return;
        this.hairK = null;
        this.wantHair(style);
      }, 4000);
    });
  }
  tuckEars() {
    const ears = ['jen_earL', 'jen_earR'].map(n => this.meshes[n]).filter(Boolean);
    for (const m of ears) m.visible = !(this.hairOn && EARS_UNDER.includes(this.hairK));
    return ears;
  }
  setHair(gl) {
    for (const m of this.hairM || []) m.removeFromParent();
    this.hairM = [];
    const host = this.meshes['mk_body'] || this.head;
    if (!host) return;
    const par = host.parent;
    const mat = std(hexOf(OPT.haircol, this.L.hair, 'darkbrown'), { roughness: 0.5, side: T.DoubleSide });
    mat.name = 'MAT-hair';
    this.mats['MAT-hair'] = mat;
    mat.userData.fades = true;
    lk9(mat);
    if (mat.userData.lk9) hairBody(mat, this, mat.userData.lk9.U);
    let h3t = h3tex(HAIRS.find(q => q.name === this.hairK));
    if (h3t && !h3t.userData.ok) h3t = null;
    hr3(mat, h3t);
    if (h3t) mat.userData.h3t = 1;
    gl.scene.traverse(o => {
      if (!o.isSkinnedMesh) return;
      const bones = o.skeleton.bones.map(b => this.bones[BNM(b.name)]);
      if (bones.some(b => !b)) return;
      const m = new T.SkinnedMesh(o.geometry, this.gh ? Object.assign(mat, { transparent: true, opacity: 0.55 }) : mat);
      m.name = o.name;
      m.frustumCulled = false;
      m.position.copy(o.position);
      m.quaternion.copy(o.quaternion);
      m.scale.copy(o.scale);
      par.add(m);
      m.bind(new T.Skeleton(bones, o.skeleton.boneInverses), o.bindMatrix);
      this.hairM.push(m);
      gndep(m);
      /*
       * see-through self: a depth-only twin drawn first, so the ghosted hair shows only its nearest
       * layer (no dark stacked smear)
       */
      const tw = new T.SkinnedMesh(o.geometry, new T.MeshBasicMaterial({ colorWrite: false }));
      if (mat.userData.lk9) {
        tw.material.onBeforeCompile = sh => {
          Object.assign(sh.uniforms, { uHn: h3noise(), uHd9: mat.userData.lk9.U });
          if (h3t) sh.uniforms.uHt = { value: h3t };
          sh.vertexShader =
            'uniform mat4 uHd9; attribute vec3 aHr; varying vec3 vHr, vHd9; varying vec2 vHuv;\n' +
            sh.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\nvHuv = uv; vHr = aHr; vHd9 = (uHd9 * vec4(position, 1.)).xyz;',
            );
          sh.fragmentShader =
            'varying vec3 vHr, vHd9; varying vec2 vHuv;\n#define H3MIN .5\n' +
            (h3t ? 'uniform sampler2D uHt;\n' : '') +
            H3N +
            sh.fragmentShader.replace(
              '#include <color_fragment>',
              `#include <color_fragment>\nfloat a3c = 1., az = atan(vHd9.x, -vHd9.z) / 6.2831853, ${HAIR_WAVE};\n` +
                (h3t ? H3CUT + HAIR_TIPS.cards : HAIR_TIPS.solid),
            );
        };
        tw.material.customProgramCacheKey = () => 'hr6tw' + (h3t ? 't' : 'p');
      }
      if (mat.userData.lk9) hairBody(tw.material, this, mat.userData.lk9.U);
      tw.frustumCulled = false;
      tw.renderOrder = 900;
      tw.userData.hairTw = 1;
      tw.position.copy(m.position);
      tw.quaternion.copy(m.quaternion);
      tw.scale.copy(m.scale);
      par.add(tw);
      tw.bind(m.skeleton, m.bindMatrix);
      tw.visible = !!this.gh;
      this.hairM.push(tw);
    });
    lk9on(this, this.hairK);
    hairShade(this, this.hairK);
    this.hairOn = this.hairM.length > 0;
    const cap = this.meshes['mk_hair_short'];
    if (cap) cap.visible = !this.hairOn;
    const ears = this.tuckEars();
    for (const o of this.outl)
      if (o.userData.src === cap || ears.includes(o.userData.src)) o.visible = !this.gh && o.userData.src.visible;
    shareSk(this.body);
    if (this.onHair) this.onHair();
    else if (WEAR && WEAR.afterLook) WEAR.afterLook(this);
  }
  play(name, opt) {
    readyMove(API, this, clipName(name));
    const c = clipName(name),
      m = (meta.clips || {})[c] || {};
    if (c === this.anim && m.loop && !opt) return this;
    const lv = this.lv;
    if (lv && c === this.anim && !opt && LV_FEEL[c] && (c === 'sulk' || c === 'wave' || this.t < this.len + 0.12))
      return this; // gnlive
    if (lv && lv.age > 0.1 && c === this.anim) lv.blend(0.14);
    const a = this.act(c),
      prev = this.anim && this.acts[this.anim];
    a.reset();
    a.enabled = true;
    a.setEffectiveWeight(1);
    const t0 = opt && opt.from ? opt.from * A.clips[c].duration : 0;
    if (lv && m.loop && LV_IDLE[c] && !(opt && opt.from) && c !== 'batready') {
      a.time = Math.random() * A.clips[c].duration;
      a.timeScale = lv.rate;
    } else a.time = t0;
    a.play();
    if (prev && prev !== a)
      a.crossFadeFrom(prev, opt && opt.fade != null ? opt.fade : lv && m.loop ? 0.26 : 0.18, false);
    this.anim = c;
    this.t = t0;
    this.len = A.clips[c].duration;
    this.loop = !!m.loop;
    this.at = (m.rel != null ? m.rel : 0.5) * this.len;
    this.onDone = (opt && opt.done) || null;
    this.onRelease = (opt && opt.release) || null;
    this.released = !!(opt && opt.from);
    this.clipProp = m.prop || null;
    return this;
  }
  // holds the current move at one moment, 0 to 1 of its length (the game drives it)
  seek(part) {
    const a = this.anim && this.acts[this.anim];
    if (!a) return;
    a.timeScale = 0;
    a.time = (((part % 1) + 1) % 1) * a.getClip().duration;
  }
  mood(md) {
    const map = {
      happy: 'idle',
      cheer: 'cheer',
      win: 'celebrate',
      smug: 'cheer',
      proud: 'cheer',
      sad: 'sulk',
      lose: 'sulk',
      angry: 'sulk',
      cry: 'sulk',
      pout: 'sulk',
    };
    return this.play(map[md] || 'idle');
  }
  update(dt) {
    if (!this.lv && !this.still) this.lv = new Live(this);
    const lv = this.lv;
    if (lv) {
      lv.restore();
      lv.pre(dt);
    }
    this.t += dt;
    this.mixer.update(dt);
    if (lv) lv.save();
    if (!this.loop && this.onRelease && !this.released && this.t >= this.at) {
      this.released = true;
      this.onRelease(this);
    }
    if (!this.loop && this.t >= this.len && this.onDone) {
      const d = this.onDone;
      this.onDone = null;
      d(this);
    }
    if (this.anim && this.anim.startsWith('drive')) this.steerPose();
    if (this.over) this.applyOver();
    if (lv) lv.post(dt);
    this.applyFix();
    this.batPose();
  }
  batPose() {
    // the bat rides the exact grip baked with the swing (two hands on the handle), when the clip carries it
    const bp = this.props.bat,
      mc = this.anim && (meta.clips || {})[this.anim];
    if (!bp || !bp.visible || !mc || !mc.bat_in_handR || !this.batM) return;
    const F = mc.bat_in_handR,
      i = Math.max(
        0,
        Math.min(
          F.length - 1,
          Math.round((this.acts[this.anim] ? this.acts[this.anim].time : this.t) * (meta.fps || 30)),
        ),
      );
    this.batM.matrix.fromArray(F[i]).transpose();
    this.batM.matrixWorldNeedsUpdate = true;
  }
  steerPose() {
    const s = Math.max(-1, Math.min(1, this.steer || 0)),
      l = this.act('driveL'),
      r = this.act('driveR'),
      c = this.acts[this.anim];
    for (const [a, w] of [
      [l, Math.max(0, -s)],
      [r, Math.max(0, s)],
    ]) {
      if (!a.isRunning()) {
        a.play();
      }
      a.setEffectiveWeight(w);
    }
    if (c) c.setEffectiveWeight(1 - Math.abs(s));
  }
  applyOver() {
    // a game drives a bone itself (the bowling arm follows the phone): degrees about the body's own axes, x+ = back
    const q = new T.Quaternion(),
      qa = new T.Quaternion(),
      AX = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) };
    for (const n in this.over) {
      const b = this.bones[n],
        r = this.rest[n];
      if (!b) continue;
      q.identity();
      for (const [ax, d] of this.over[n]) {
        qa.setFromAxisAngle(AX[ax], (d * Math.PI) / 180);
        q.premultiply(qa);
      }
      const W = r.W.clone();
      b.quaternion.copy(r.q).multiply(W.clone().invert().multiply(q).multiply(W));
    }
    // helper bones follow a driven bone by their share (they were baked into the clips, but not for a bone the game drives itself)
    const H = meta.helpers || {};
    for (const h in H) {
      const b = this.bones[BNM(H[h].of)],
        hb = this.bones[BNM(h)];
      if (!b || !hb || !this.over[b.name]) continue;
      const ro = this.rest[b.name].q,
        rh = this.rest[hb.name].q,
        d = ro.clone().invert().multiply(b.quaternion);
      hb.quaternion.copy(rh).multiply(new T.Quaternion().slerp(d, H[h].k));
    }
  }
  /* shop items follow the see-through figure (hat, wings, scarf hid the other boxer) */
  ghostWear(on, op) {
    const W = this.wearObjs || [],
      k = on ? op || 0.55 : 0;
    if (W === this.gwL && k === this.gwK && W.length === this.gwN) return;
    if (!k && !this.gwK) return;
    this.gwL = W;
    this.gwK = k;
    this.gwN = W.length;
    const own = new Set(Object.values(this.mats)),
      L = W.slice();
    for (const n in this.meshes) {
      const m = this.meshes[n];
      if (m && m.isMesh && m.material && (m.userData.gwM || !own.has(m.material))) L.push(m);
    } // a jacket or dress colors the body's own pieces
    for (const o of L) {
      const u = o.userData;
      if (u.gwM && o.material !== GWM.get(u.gwM)) u.gwM = null;
      const m0 = u.gwM || o.material;
      if (!m0 || Array.isArray(m0)) continue;
      if (m0.side === T.BackSide) {
        if (k && o.visible) {
          o.visible = false;
          u.gwV = 1;
        } else if (!k && u.gwV) {
          o.visible = true;
          u.gwV = 0;
        }
        continue;
      }
      if (!k) {
        if (u.gwM) {
          o.material = u.gwM;
          u.gwM = null;
        }
        continue;
      }
      let g = GWM.get(m0);
      if (!g) {
        g = m0.clone();
        g.transparent = true;
        g.depthWrite = false;
        g.side = T.FrontSide;
        GWM.set(m0, g);
      }
      g.opacity = k * (m0.transparent ? m0.opacity : 1);
      u.gwM = m0;
      o.material = g;
    }
  }
  ghost(on, op) {
    on = !!on;
    this.ghostWear(on, op);
    if (on === this.gh && (!on || op == null || op === this.gop)) return;

    this.gh = on;
    this.gop = op;
    for (const k in this.mats) {
      const m = this.mats[k];
      m.transparent = on;
      m.opacity = on ? op || 0.55 : 1;
      m.depthWrite = !on;
      if (k === 'MAT-hair' && 'strands' in m.userData) m.alphaToCoverage = !on;

      if (m.blending === T.NormalBlending) {
        m.blendSrc = T.SrcAlphaFactor;
        m.blendDst = T.OneMinusSrcAlphaFactor;
        m.blendSrcAlpha = T.OneFactor;
        m.blendDstAlpha = T.OneMinusSrcAlphaFactor;
        m.needsUpdate = true;
      }
      m.blending = on ? T.CustomBlending : T.NoBlending;
    }
    for (const o of this.outl) o.visible = !on && o.userData.src.visible;
    for (const o of this.hairM || []) {
      if (o.userData.hairTw) o.visible = on;
      else if (o.material && o.material.side === T.BackSide) o.visible = !on;
    }
    this.gdepth(on);
    if (!on && this.pj && this.ghS) pjGh(this, false);
  }
  gdepth(on) {
    if (!this.gtw) {
      this.gtw = [];
      const DM = {};
      for (const k in this.meshes) {
        const m = this.meshes[k];
        if (!m.isMesh || !m.parent || m.userData.gtw) continue;
        const mo = m.geometry.morphAttributes,
          dk = !!m.isSkinnedMesh + '|' + (mo.position ? mo.position.length : 0) + '|' + !!mo.normal + '|' + !!mo.color,
          dm = DM[dk] || (DM[dk] = new T.MeshBasicMaterial({ colorWrite: false }));
        // one per kind, so three.js need not switch it
        const o = m.isSkinnedMesh ? new T.SkinnedMesh(m.geometry, dm) : new T.Mesh(m.geometry, dm);
        if (m.isSkinnedMesh) o.bind(m.skeleton, m.bindMatrix);
        if (m.morphTargetInfluences) {
          o.morphTargetInfluences = m.morphTargetInfluences;
          o.morphTargetDictionary = m.morphTargetDictionary;
        }
        o.frustumCulled = false;
        o.renderOrder = 900;
        o.userData.gtw = 1;
        o.position.copy(m.position);
        o.quaternion.copy(m.quaternion);
        o.scale.copy(m.scale);
        m.parent.add(o);
        o.userData.src = m;
        this.gtw.push(o);
      }
    }
    for (const o of this.gtw) o.visible = !!on && o.userData.src.visible;
  }
  prop(kind) {
    // a bat / dart / ball held in the right hand (made in the rest pose, then carried by the hand bone)
    if (this.propK === kind) return;
    this.propK = kind;
    for (const k in this.props) this.props[k].visible = false;
    if (!kind) return;
    if (!this.props[kind]) {
      const K = 0.4 / 285;
      if (kind === 'bat' && Object.values(meta.clips || {}).some(c => c.bat_in_handR)) {
        // the bat sits in the baked two-hand grip
        const g = new T.CylinderGeometry(21 * K, 8 * K, 380 * K, 20); // size
        g.translate(0, 175 * K, 0);
        g.rotateX(Math.PI / 2);
        const w = new T.Group();
        w.matrixAutoUpdate = false;
        w.add(new T.Mesh(g, std('#c99a5b', { roughness: 0.45 })));
        this.bones[BNM('hand.R')].add(w);
        this.batM = w;
        this.props.bat = w;
        w.visible = true;
        return;
      }
      if (kind === 'cue' || kind === 'mallet') {
        /* pool cue (held upright at the side, tip up) and air hockey mallet */
        const mx0 = this.mixer;
        mx0.stopAllAction();
        for (const n in this.bones) this.bones[n].quaternion.copy(this.rest[n].q);
        this.body.updateMatrixWorld(true);
        const h0 = this.bones.handR,
          hl0 = this.body.worldToLocal(h0.getWorldPosition(new T.Vector3())),
          w0 = new T.Group();
        this.body.add(w0);
        if (kind === 'cue') {
          const L0 = 1020 * K,
            sh = new T.Mesh(new T.CylinderGeometry(4.5 * K, 10 * K, L0, 16), std('#d9a865', { roughness: 0.4 })),
            bt = new T.Mesh(
              new T.CylinderGeometry(10.2 * K, 10.6 * K, 260 * K, 16),
              std('#3a2418', { roughness: 0.35 }),
            ),
            tp = new T.Mesh(new T.CylinderGeometry(4.6 * K, 4.6 * K, 14 * K, 12), std('#f4f4f0', { roughness: 0.5 }));
          sh.position.y = L0 / 2 - 300 * K;
          bt.position.y = -300 * K + 130 * K;
          tp.position.y = L0 - 300 * K + 7 * K;
          w0.add(sh, bt, tp);
          w0.userData.cue = 1;
        } else {
          const b = new T.Mesh(new T.CylinderGeometry(46 * K, 50 * K, 22 * K, 24), std('#e8414f', { roughness: 0.4 })),
            kn = new T.Mesh(new T.CylinderGeometry(15 * K, 20 * K, 46 * K, 16), std('#f4f4f0', { roughness: 0.4 }));
          b.position.y = -40 * K;
          kn.position.y = -10 * K;
          w0.add(b, kn);
        }
        w0.position.set(hl0.x, hl0.y, hl0.z + 8 * K);
        this.body.updateMatrixWorld(true);
        h0.attach(w0);
        this.props[kind] = w0;
        const c0 = this.anim && this.acts[this.anim];
        if (c0) c0.play();
        this.props[kind].visible = true;
        return;
      }
      const g =
        kind === 'bat'
          ? new T.CylinderGeometry(21 * K, 8 * K, 380 * K, 16)
          : kind === 'dart'
            ? new T.CylinderGeometry(2.2 * K, 0.6 * K, 40 * K, 8)
            : new T.SphereGeometry(kind === 'baseball' ? 9 * K : 27 * K, 20, 12);
      const m = new T.Mesh(
        g,
        std(kind === 'bat' ? '#c99a5b' : kind === 'dart' ? '#e8e8ee' : kind === 'baseball' ? '#f7f5ef' : '#2b5bd8', {
          roughness: 0.45,
        }),
      );
      if (kind === 'bat' || kind === 'dart') m.rotation.x = Math.PI / 2;
      const mx = this.mixer;
      mx.stopAllAction();
      for (const n in this.bones) this.bones[n].quaternion.copy(this.rest[n].q);
      this.body.updateMatrixWorld(true);
      const h = this.bones.handR,
        hl = this.body.worldToLocal(h.getWorldPosition(new T.Vector3())),
        w = new T.Group();
      this.body.add(w);
      const off =
        kind === 'bat' ? [0, 0, 160] : kind === 'dart' ? [0, 4, 22] : kind === 'baseball' ? [0, -6, 10] : [0, -12, 14];
      w.position.set(hl.x, hl.y + off[1] * K, hl.z + off[2] * K);
      w.add(m);
      this.body.updateMatrixWorld(true);
      h.attach(w);
      this.props[kind] = w;
      const c = this.anim && this.acts[this.anim];
      if (c) c.play();
    }
    this.props[kind].visible = true;
  }
  gloves(col) {
    // boxing gloves on both fists, in the player's colour
    const GLOVE = {}; // test-only shape knobs
    if (!this.gl) {
      this.gl = [];
      const K = 0.4 / 285;
      this.mixer.stopAllAction();
      for (const n in this.bones) this.bones[n].quaternion.copy(this.rest[n].q);
      this.body.updateMatrixWorld(true);
      for (const sd of ['L', 'R']) {
        const h = this.bones['hand' + sd];
        if (!h) continue;
        const hl = this.body.worldToLocal(h.getWorldPosition(new T.Vector3())),
          w = new T.Group();
        this.body.add(w);
        /* a real boxing glove */
        const G = GLOVE,
          gm = std('#d33', { roughness: 0.3 }),
          wm = std('#ffffff', { roughness: 0.45 }),
          inw = sd === 'L' ? -1 : 1,
          ss = (a, b, x) => {
            const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
            return t * t * (3 - 2 * t);
          };
        const sup = (a, b, c, p, f) => {
          const g = new T.SphereGeometry(1, 40, 30),
            P = g.attributes.position;
          for (let i = 0; i < P.count; i++) {
            let x = P.getX(i),
              y = P.getY(i),
              z = P.getZ(i);
            const r = Math.pow(
              Math.pow(Math.abs(x / a), p) + Math.pow(Math.abs(y / b), p) + Math.pow(Math.abs(z / c), p),
              -1 / p,
            );
            x *= r;
            y *= r;
            z *= r;
            const q = f ? f(x, y, z) : [x, y, z];
            P.setXYZ(i, q[0] * K, q[1] * K, q[2] * K);
          }
          g.computeVertexNormals();
          return g;
        };
        const A = G.a || 47,
          B = G.b || 54,
          C = G.c || 45,
          CY = G.cy != null ? G.cy : -20;
        const m = new T.Mesh(
          sup(A, B, C, G.p || 2.7, (x, y, z) => {
            // y: -B knuckle end.. +B wrist end (shifted by CY below)
            if (z > 0) {
              const wr = ss(-B * 0.2, B * 0.9, y);
              z = z * (1 - 0.38 * wr);
            } // palm side flattens toward the wrist: fingers curl into the palm
            else z = z * (1 + 0.06 * ss(0, -B, y)); // back of the hand padded fuller over the knuckles
            const tip = ss(-B * 0.55, -B, y);
            x = x * (1 - 0.1 * tip);
            return [x, y + CY, z - 4 * ss(-B, B, y)];
          }),
          gm,
        );
        w.add(m);
        const th = new T.Mesh(new T.CapsuleGeometry(15 * K, 30 * K, 8, 16), gm);
        th.position.set(
          inw * (G.tx != null ? G.tx : 42) * K,
          (G.ty != null ? G.ty : -4) * K,
          (G.tz != null ? G.tz : 8) * K,
        );
        th.rotation.set(G.trx != null ? G.trx : -0.2, 0, inw * (G.trz != null ? G.trz : 0.35));
        w.add(th); // thumb tucked along the palm edge
        const cuff = new T.Mesh(new T.CylinderGeometry(39 * K, 42 * K, 44 * K, 32, 1, true), gm);
        cuff.position.y = 42 * K;
        cuff.scale.set(0.95, 1, 1);
        w.add(cuff);
        const cap = new T.Mesh(new T.CircleGeometry(39 * K, 32), std('#2a2230'));
        cap.rotation.x = -Math.PI / 2;
        cap.position.y = 64 * K;
        cap.scale.set(0.95, 1, 1);
        w.add(cap); // inside of the cuff
        const strap = new T.Mesh(new T.CylinderGeometry(43.5 * K, 44 * K, 15 * K, 32), wm);
        strap.position.y = 40 * K;
        strap.scale.set(0.95, 1, 1);
        w.add(strap);
        const rim = new T.Mesh(new T.TorusGeometry(40 * K, 3.2 * K, 8, 32), wm);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 64 * K;
        rim.scale.set(0.95, 1, 1);
        w.add(rim);
        if (G.logo) {
          const logo = new T.Mesh(new T.SphereGeometry(1, 20, 12), wm);
          logo.scale.set(15 * K, 19 * K, 3 * K);
          logo.position.set(0, (CY - 6) * K, -(C * 1.04 + 0.5) * K);
          w.add(logo);
        }
        m.userData.parts = [m, th, cuff];
        w.position.set(hl.x, hl.y - 14 * K, hl.z + 4 * K);
        this.body.updateMatrixWorld(true);
        h.attach(w);
        this.gl.push(...m.userData.parts);
      }
      const c = this.anim && this.acts[this.anim];
      if (c) c.play();
    }
    for (const m of this.gl) {
      m.parent.visible = col !== false;
      if (col) m.material.color.set(col);
    }
  }
  handPos(side) {
    const b = this.bones['hand' + (side || 'R')];
    if (!b) return null;
    this.root.updateMatrixWorld(true);
    return b.getWorldPosition(new T.Vector3());
  }
  hold(obj, side) {
    const b = this.bones['hand' + (side || 'R')];
    if (!b) return;
    b.add(obj);
  } // a prop rides in the hand
  dispose() {
    people.delete(this);
    this.slp = 0;
    pjDrop(this);
    this.pjX = 1;
    this.mixer.stopAllAction();
    this.root.removeFromParent();
    this.freeMemory();
  }
  /* a shape that only this figure uses, such as a hat's hair or a puffer coat */
  own(shape) {
    this.owned.add(shape);
    return shape;
  }
  /*
   * Everything the graphics card holds for this figure alone. The models themselves stay for the next one,
   * and so do the lists the head borrows from them. Drawn again, it all simply comes back.
   */
  freeMemory() {
    const { head, sharedHead } = this;
    if (head) {
      const mine = head.geometry;
      for (const o of [head, ...this.outl]) if (o.geometry === mine) o.geometry = sharedHead;
      const borrowed = new Set(Object.values(sharedHead.attributes));
      for (const name in mine.attributes) if (borrowed.has(mine.attributes[name])) mine.deleteAttribute(name);
      mine.setIndex(null);
      mine.dispose();
    }
    this.root.traverse(o => o.skeleton && o.skeleton.dispose());
    this.shadow.geometry.dispose();
    if (this.beard) this.beard.geometry.dispose();
    for (const shape of this.owned) shape.dispose();
  }
}

// The 3D characters: what the games may ask for
export function make(c, o) {
  const p = new Person((o && o.look) || look(c), true);
  unseen();
  p.seenT = performance.now();
  people.add(p);
  return p;
}
function unseen() {
  const n = performance.now();
  for (const p of people)
    if (n - p.seenT > 5000) {
      p.slp = 1;
      people.delete(p);
    }
}
export function tick(dt) {
  unseen();
  for (const p of people) p.update(dt);
}
export function lights(sc) {
  sc.add(new T.HemisphereLight(0xffffff, 0x8a7a6a, 1.6));
  const d = new T.DirectionalLight(0xffffff, 2.2);
  d.position.set(1.5, 3, 4);
  sc.add(d);
}

/* A still picture of a character on a transparent background. o: { w, h, anim, t, yaw, frame:'full'|'head'|'back', prep(person, scene, THREE) } */
const sit = { p: null, k: '', timer: 0 };
function sitter(L, soon) {
  const k = lookKey(L);
  if (sit.p && (sit.k !== k || sit.p.root.parent)) {
    if (!sit.p.root.parent) sit.p.dispose();
    sit.p = null;
  }
  if (sit.p) sit.p.rest0();
  else {
    sit.p = new Person(L, soon);
    sit.k = k;
  }
  clearTimeout(sit.timer);
  sit.timer = setTimeout(() => {
    if (sit.p && !sit.p.root.parent) sit.p.dispose();
    sit.p = null;
  }, 4000);
  return sit.p;
}
function pictureRenderer() {
  if (!prR) {
    prR = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    prR.outputColorSpace = T.SRGBColorSpace;
  }
  return prR;
}
/* A still picture of a character on a transparent background. o: { w, h, anim, t, yaw, frame:'full'|'head'|'back', prep(person, scene, THREE) } */
function pose(c, o) {
  const w = o.w || 256,
    h = o.h || 256;
  const sc = new T.Scene();
  lights(sc);
  const p = o.prep ? new Person(look(c)) : sitter(look(c));
  settleNow(p);
  p.still = 1; /* still picture: no blink, no sway */
  p.body.visible = true;
  p.pjX = 1;
  // still picture: no blink, no sway
  sc.add(p.root);
  p.shadow.visible = false;
  if (o.anim) p.play(o.anim);
  p.update(0.001);
  p.mixer.update(o.t || 0);
  if (p.over) p.applyOver();
  p.root.rotation.y = o.frame === 'back' ? 0 : o.yaw || 0;
  p.root.updateMatrixWorld(true);
  if (o.prep) o.prep(p, sc, T); // something to hold, such as Rhythm Rock's guitar
  const hb = p.head ? new T.Box3().setFromObject(p.head) : null,
    H = A.height,
    cam = new T.PerspectiveCamera(30, w / h, 0.05, 50),
    tn = Math.tan((15 * Math.PI) / 180);
  if (hb && (o.frame === 'head' || o.frame === 'back')) {
    // head and shoulders, like the 2D bust / driver pictures
    const top = hb.max.y + 0.03 * H,
      bot = hb.min.y - (o.bot != null ? o.bot : o.frame === 'back' ? 0.3 : 0.16) * H,
      cy = (top + bot) / 2,
      d = ((top - bot) / 2 / tn) * Math.max(1, h / w) * 1.04,
      sz = o.frame === 'back' ? -1 : 1,
      el = o.frame === 'back' ? (o.el || 0.3) * 0.5 : 0.05;
    cam.position.set(0, cy + d * el, sz * d);
    cam.lookAt(0, cy, 0);
  } else if (hb && o.hy0 != null) {
    // a band of the head box (maker face tiles: o.hy0..o.hy1, 0 = chin, 1 = crown)
    const hh = hb.max.y - hb.min.y,
      y0 = hb.min.y + o.hy0 * hh,
      y1 = hb.min.y + o.hy1 * hh,
      cy = (y0 + y1) / 2,
      d = ((y1 - y0) / 2 / tn) * Math.max(1, h / w) * 1.08;
    const cx = o.yaw ? (hb.min.x + hb.max.x) / 2 : 0,
      cz = o.yaw ? (hb.min.z + hb.max.z) / 2 : 0;
    cam.position.set(cx, cy, (o.yaw ? cz + (hb.max.z - hb.min.z) / 2 : hb.max.z) + d * 0.9);
    cam.lookAt(cx, cy, cz);
  } else if (o.y0 != null) {
    // a band of the figure (maker tiles: o.y0..o.y1 as fractions of the height)
    const y0 = o.y0 * H,
      y1 = o.y1 * H,
      cy = (y0 + y1) / 2,
      d = ((y1 - y0) / 2 / tn) * Math.max(1, h / w) * 1.08;
    cam.position.set(0, cy + d * (o.el || 0.08), d);
    cam.lookAt(0, cy, 0);
  } else {
    cam.position.set(0, H * 0.55, H * 2.9);
    cam.lookAt(0, H * 0.5, 0);
  }
  return { sc, cam, p, w, h };
}
function shoot({ sc, cam, p, w, h }) {
  prR.setSize(w, h, false);
  prR.render(sc, cam);
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  out.getContext('2d').drawImage(prR.domElement, 0, 0);
  if (p !== sit.p) p.dispose();
  else p.root.removeFromParent();
  return out;
}
export function snapshot(c, o) {
  pictureRenderer();
  return shoot(pose(c, o || {}));
}
/* everything a picture needs, piece by piece: the drawing itself is short then */
export async function madeReady(R, scene, cam) {
  if (!R.compileAsync) return;
  const all = [];
  scene.traverseVisible(o => o.isMesh && all.push(o));
  const bitByBit = async work => {
    let from = performance.now();
    for (const o of all) {
      work(o);
      if (performance.now() - from < 8) continue;
      await breathe();
      from = performance.now();
    }
  };
  await bitByBit(o => R.compile(o, cam, scene));
  await R.compileAsync(scene, cam);
  if (R.prepareOne) await bitByBit(o => R.prepareOne(o));
}
/* the same picture, made in small steps with room for taps and drawing between them */
let line = Promise.resolve();
export function snapshotSoon(c, o) {
  const run = async () => {
    const R = pictureRenderer();
    await breathe();
    if (!(o && o.prep)) for (const p = sitter(look(c), true); p.busy;) await breathe();
    const s = pose(c, o || {});
    await breathe();
    await madeReady(R, s.sc, s.cam);
    return shoot(s);
  };
  const r = line.then(run);
  line = r.catch(() => {});
  return r;
}
export function portrait(c, size, o) {
  size = size || 256;
  const k = lookKey(look(c)) + '|' + size + '|' + JSON.stringify(o || {});
  if (!prCache.has(k))
    prCache.set(
      k,
      preload(c)
        .then(() => snapshotSoon(c, Object.assign({ w: size, h: size, frame: 'head' }, o || {})))
        .then(picture => picture.toDataURL('image/png')),
    );
  return prCache.get(k);
}

const API = {
  get Loader() {
    return Loader;
  },
  FMR,
  look,
  make,
  tick,
  portrait,
  snapshot,
  snapshotSoon,
  madeReady,
  preload,
  lights,
  canWebGL,
  ANIMS,
  OPT,
  get T() {
    return T;
  },
  get height() {
    return A ? A.height : 1.6;
  },
  people,
  clipName,
  info,
  clip: n => A && A.clips[n],
  addClip(n, c, m) {
    if (!A) return;
    A.clips[n] = c;
    meta.clips = meta.clips || {};
    meta.clips[n] = m || {};
  },
}; // emotes
export default API;
