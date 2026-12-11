/* gn3d-p3 (Dec 10 character switch): body v1.2 (one real skin, helper bones, correctives baked into the clips), every maker outfit
   (tops, dresses, skirts, shoes), hair styles as separate small files in /char/hair/ (placeholders until the hair thread finishes:
   new files drop in, nothing else changes). Clip names unchanged, plus hit_head/hit_body; punches carry the cartoon arm stretch.
   gn3d-p2 (Dec 7): every player's own 3D character, shared by the TV and the phone (one system).
   Body = Jen's frozen shared body v1 + the character-maker part library (eyes, noses, mouths, brows, tops, colours),
   exported from Blender by games3d-dec07/scripts/g3d_export.py to /char/body.glb (+ body.json: clips, morphs, options).
   Same API as the stand-in (gn3d-p1), so the game hooks in gn3dgames.js keep working:
     const G = await (await import('/games/gn3d.js')).init();
     const p = G.make(char); scene.add(p.root); p.play('bowl', { release, done }); each frame G.tick(dt)
     G.look(char) -> the 3D look; G.snapshot(char, o) -> canvas; G.portrait(char) -> dataURL
   Saved characters are never rewritten: look() READS the 2D fields (+ c.c3 when the 3D maker saves its own choices). */
const R0 = (typeof window !== 'undefined' && window.GN3D_ROOT) || '/'; // gn3d-p3 the phone app serves everything from ./c3d/
let V = R0 + 'vendor/', BASE = R0 + 'char/body12.glb?v=1', META = R0 + 'char/body12.json?v=1', HAIRD = R0 + 'char/hair/';
let HAIRS = [], hairGl = new Map();
let T, Loader, SK, ready, A = null, meta = null, people = new Set(), prR = null, prCache = new Map();

/* ---- the maker's options (char-maker-dec07 options.json r3); colours are hex without # ---- */
const OPT = {
  eyes: ['round', 'big', 'almond', 'sleepy', 'small', 'droopy', 'cat', 'wide'],
  noses: ['button', 'dot', 'pointed', 'upturned', 'potato', 'wide', 'long', 'hooked'],
  mouths: ['smile', 'grin', 'happy', 'small', 'straight', 'smirk', 'oh'],
  brows: ['default', 'thin', 'thick', 'straight', 'arched', 'angry', 'worried', 'short'],
  tops: ['hoodie', 'zip_hoodie', 'sweater', 'tshirt', 'tank', 'dress', 'long_dress'],
  bottoms: ['jeans', 'skirt', 'long_skirt'], shoes: ['sneakers', 'high_tops', 'boots', 'flats'], patterns: ['plain', 'stripes', 'two_tone'],
  legs: { bare: null, black_tights: '2A2A30', white_tights: 'EDEDE8', pink_tights: 'F0A0C4', gray_tights: '8C929C' },
  shoecol: { navy: '2B3A78', white: 'F2F2EE', black: '2A2A30', red: 'D94848', pink: 'E7478F', purple: '8E63D2', teal: '2FA39A', yellow: 'F2C641', brown: '7A4A2C', tan: 'C49A6C', gray: '8C929C', green: '4E9A4A' },
  pantscol: { denim: '2F3D63', light_denim: '3B6E9E', sky: '7FB8E6', black: '1E2233', gray: '6B7189', brown: '8B5A3C', khaki: 'C9B79C', pink: 'FF8FB8', green: '2DBE8C', red: 'C9302C' },
  hairstyles: [],   // filled from /char/hair/hair.json
  skins: { porcelain: 'FCE3D6', fair: 'F8D2B8', peach: 'FCB585', rosy: 'F2B39A', light_tan: 'EFB88C', beige: 'E3A574', golden: 'D69A62', olive: 'C49A6C', tan: 'BE7D4E', caramel: 'A8693F', brown: '8D5530', chestnut: '74452B', deep: '5A3521', ebony: '3F2519' },
  eyecol: { brown: '8E5530', dark: '4A2A1A', hazel: '8C7838', green: '4F8C4C', blue: '4C82BE', gray: '7E8C98' },
  haircol: { black: '2B2522', darkbrown: '4A2E1E', brown: '7A4A2A', lightbrown: 'A36B40', auburn: '8C3B22', red: 'B3362A', ginger: 'C9672F', strawberry: 'E3A27A', blonde: 'D9B46E', platinum: 'EDE0BE', gray: 'A9A9AB', white: 'F1EFEA', pink: 'E58BB2', purple: '8E63D2', blue: '4F7FD8', teal: '2B9AA0' },
  topcol: { gray: 'B9C0CA', white: 'F2F2EE', black: '3A3A44', navy: '2E3E6E', red: 'D94848', maroon: '7E2638', pink: 'E7478F', light_pink: 'F5A9C8', orange: 'F08A3A', yellow: 'F2C641', mint: '8FDCC0', green: '4FB06A', olive: '7B8446', teal: '2B9AA0', sky: '7CC3EE', blue: '4F86D8', lavender: 'B9A3E8', purple: '8E63D2', brown: '8A5A3C', tan: 'D9BE96' }
};
const PLAIN = { eyes: 'round', nose: 'button', mouth: 'smile', brows: 'default', lashes: false, skin: 'peach', eye: 'brown', hair: 'darkbrown', top: 'hoodie', topcol: 'gray', pattern: 'plain', blush: .45, hairstyle: 'pLongStraight', bottom: 'jeans', shoes: 'sneakers', shoecol: 'white', legs: 'bare' };
/* the 2D maker's hair shapes (ch.js HB_N) -> nearest 3D style; a missing style falls back to the first one in hair.json */
const HB2 = ['nimxxShort', 'toigobluntbob', 'upLayeredFlip', 'pLongStraight', 'upLongWavyBangs', 'zepBratzCurls', 'whiteBun', 'pWavyBuns', 'vHighPony', 'culturalibrehair01', 'vBobBuns', 'elvsdoublemhbraid', 'creBeatriceCurls', 'midD2', 'elvsfrenchbraidvariation', 'elvsmaxwellhair'];
const BOT2 = ['jeans', 'skirt', 'long_skirt'];
/* the 2D maker's palettes (ch.js), used only to translate an existing 2D character into the nearest 3D choice */
const SKIN2 = ['#FFEFE4','#FDE2CF','#F7D2B3','#F0C29C','#EDB98A','#DFA676','#D09060','#BC7B4F','#A06640','#8E5A39','#6A3E26','#472A19'];
const HAIR2 = ['#1F1A17','#3A2418','#4A2E1F','#7B4A2A','#9B5B32','#B5763C','#E0B46A','#F3DD9A','#C2452D','#E2683A','#A3A3A8','#F4F4F4','#EE73AC','#B04A8C','#7064E0','#36A7C9','#2DBE8C'];
const EYE2 = ['#3B2A20','#6B4A2B','#9A6A3A','#2E6DA4','#5BA6D8','#4E8F5A','#7A8A99','#8A5BB8','#C0392B'];
const CLOTH2 = ['#FF4F8B','#FF8FB8','#C9302C','#FF7A3D','#FFC93C','#2DBE8C','#0E8F6E','#7FB8E6','#3D7BFF','#2F3D63','#8B5CF6','#C3A6FF','#8B5A3C','#E8D9C0','#F4F4F4','#6B7189','#1E2233'];
const PANTS2 = ['#2F3D63','#3B6E9E','#7FB8E6','#1E2233','#6B7189','#8B5A3C','#C9B79C','#FF8FB8','#2DBE8C','#C9302C'];
const rgb = h => { h = String(h || '').replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, c => c + c) : h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255] };
const near = (hex, tab) => { const a = rgb(hex); let best = null, bd = 1e9; for (const k in tab) { const b = rgb(tab[k]), d = (a[0] - b[0]) ** 2 * .3 + (a[1] - b[1]) ** 2 * .59 + (a[2] - b[2]) ** 2 * .11; if (d < bd) { bd = d; best = k } } return best };
const idx = (arr, i) => (typeof i === 'number' && i >= 0 && i < arr.length) ? arr[i] : null;
const pickOpt = (list, v, i) => list.includes(v) ? v : (typeof i === 'number' && i >= 0 ? list[i % list.length] : null);

/* Saved character -> 3D look (read only). c.c3 holds 3D maker choices by option name; missing = translated from the 2D fields. */
export function look(c) {
  c = c || {}; const x = c.c3 || {}, L = Object.assign({}, PLAIN);
  const s2 = idx(SKIN2, c.skin); if (s2) L.skin = near(s2, OPT.skins);
  const h2 = idx(HAIR2, c.hc); if (h2) L.hair = near(h2, OPT.haircol);
  const e2 = idx(EYE2, c.ec); if (e2) L.eye = near(e2, OPT.eyecol);
  const t2 = c.tcx || idx(CLOTH2, c.tc); if (t2) L.topcol = near(t2, OPT.topcol);
  L.eyes = pickOpt(OPT.eyes, null, c.eye) || L.eyes; L.nose = pickOpt(OPT.noses, null, c.nose) || L.nose;
  L.mouth = pickOpt(OPT.mouths, null, c.mouth) || L.mouth; L.brows = pickOpt(OPT.brows, null, c.brow) || L.brows;
  if (typeof c.lash === 'number' ? c.lash > 0 : !!c.lashes) L.lashes = true;
  L.pants = idx(PANTS2, c.pc) || '#2F3D63';
  const hb = idx(HB2, c.hb); if (hb) L.hairstyle = hb;
  if (typeof c.bot === 'number') L.bottom = BOT2[c.bot % 3] || 'jeans';
  for (const k in x) if (x[k] != null) L[k] = x[k];
  return L;
}
const lookKey = L => JSON.stringify(L);
const hexOf = (tab, k, d) => '#' + (tab[k] || tab[d] || 'cccccc');

export function canWebGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch (_) { return false } }

export async function init(opt) {
  if (ready) return ready;
  ready = (async () => {
    if (opt && opt.base) BASE = opt.base; if (opt && opt.meta) META = opt.meta;
    const [three, gl, mo, sk] = await Promise.all([V + 'three.module.min.js', V + 'clue3d/GLTFLoader.js', V + 'clue3d/meshopt_decoder.module.js', V + 'char3d/SkeletonUtils.js'].map(u => import(u)));
    T = three; SK = sk; Loader = new gl.GLTFLoader(); Loader.setMeshoptDecoder(mo.MeshoptDecoder);
    const [g, m] = await Promise.all([Loader.loadAsync(BASE), fetch(META).then(r => r.json()).catch(() => ({ clips: {} }))]);
    meta = m; const hg = meta.head ? await Loader.loadAsync(BASE.replace(/[^/]*$/, '') + meta.head.file + '?v=1') : null; A = prep(g, hg);
    try { const hj = await fetch(HAIRD + 'hair.json?v=1').then(r => r.json()); HAIRS = hj.styles || []; OPT.hairstyles = HAIRS.map(s => s.name) } catch (_) { HAIRS = [] }
    return API;
  })();
  return ready;
}
function loadHair(style) { // one small GLB per style; cached, shared by every person wearing it
  let c = hairGl.get(style); if (c) return c.p;
  const s = HAIRS.find(x => x.name === style); c = { gl: null }; hairGl.set(style, c);
  c.p = s ? Loader.loadAsync(HAIRD + s.file + '?v=' + (s.v || 1)).then(gl => (c.gl = gl)).catch(() => null) : Promise.resolve(null); return c.p }
export async function preload(ch) { if (!ready) return; await ready; const L = look(ch), s = HAIRS.find(x => x.name === L.hairstyle) ? L.hairstyle : (HAIRS[0] && HAIRS[0].name); if (s) await loadHair(s) }
function prep(g, hg) {
  const root = g.scene; root.updateMatrixWorld(true);
  const headParts = []; if (hg) { hg.scene.updateMatrixWorld(true); hg.scene.traverse(o => { if (o.isMesh) headParts.push(o) }) }
  // only count the default outfit when measuring (hidden variants would widen the box)
  const box = new T.Box3(); root.traverse(o => { if (o.isMesh && /mk_body|body_(shoes|soles)|jen_head/.test(mname(o))) box.expandByObject(o) });
  for (const o of headParts) if (/jen_head/.test(o.name)) box.expandByObject(o);
  root.position.y -= box.min.y; root.updateMatrixWorld(true);
  const clips = {}; for (const a of g.animations) clips[a.name] = a;
  return { root, clips, height: box.max.y - box.min.y, headParts };
}

/* ---------- materials ---------- */
const SH = new Map();
function shade(hex, k) { const c = new T.Color(hex); const h = {}; c.getHSL(h); c.setHSL(h.h, Math.min(1, h.s * (k < 0 ? 1.1 : 1)), Math.max(0, Math.min(1, h.l + k))); return c }
let IRT = null;
/* eyes (gn3d-p3 eyes2): the eye's UV is a sphere wrap (u = around, v = up), the eye looks out at u = EYEU[side], v = .5.
   The iris is an ellipse in UV (u spans 360 deg, v 180), drawn with flipY off like glTF textures; catchlights go in a separate
   emissive map so they stay bright white in any light (the "sparkle"). */
const EYEDU = .07 + ((typeof window !== 'undefined' && window.__EYEDU) || 0), EYEU = { L: .148 + EYEDU, R: .352 - EYEDU }, EYEK = { L: 1, R: -1 }; // .148/.352 = front-most point of each eye in body12_head.glb; the opening sits .07 further out
function irisTex(hex, side, glow) {
  const k = 'i' + hex + side + (glow ? 'g' : ''); if (SH.has(k)) return SH.get(k);
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), c = new T.Color(hex);
  const cx = EYEU[side] * S, cy = .5 * S, rv = .19 * S, ru = rv / 2, sx = EYEK[side];
  const ell = (dx, dy, r, fill) => { x.save(); x.translate(cx + dx * ru, cy + dy * rv); x.scale(.5, 1); x.fillStyle = fill; x.beginPath(); x.arc(0, 0, r * rv, 0, 7); x.fill(); x.restore() };
  if (!glow) {
    x.fillStyle = '#fbf8f4'; x.fillRect(0, 0, S, S);
    x.save(); x.translate(cx, cy); x.scale(.5, 1);
    const g = x.createRadialGradient(0, -rv * .15, rv * .2, 0, 0, rv);
    g.addColorStop(0, '#' + c.clone().lerp(new T.Color('#fff'), .18).getHexString()); g.addColorStop(.5, hex); g.addColorStop(.86, '#' + c.clone().multiplyScalar(.7).getHexString()); g.addColorStop(1, '#' + c.clone().multiplyScalar(.35).getHexString());
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, rv, 0, 7); x.fill();
    const g2 = x.createLinearGradient(0, -rv, 0, 0); g2.addColorStop(0, 'rgba(0,0,0,.35)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.beginPath(); x.arc(0, 0, rv, 0, 7); x.fill(); // lid shadow on the top of the iris
    x.fillStyle = '#120b09'; x.beginPath(); x.arc(0, rv * .05, rv * .46, 0, 7); x.fill(); x.restore();
  } else { x.fillStyle = '#000'; x.fillRect(0, 0, S, S) }
  // catchlights: a big one up and toward screen-left, a small one down-right, a tiny dot (same screen side for both eyes)
  ell(-.36 * sx, -.38, .27, 'rgba(255,255,255,1)'); ell(.4 * sx, .36, .11, 'rgba(255,255,255,.95)'); ell(-.05 * sx, -.62, .06, 'rgba(255,255,255,.9)');
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; SH.set(k, t); return t;
}
function eyeMat(hex, side) { return new T.MeshStandardMaterial({ map: irisTex(hex, side), emissive: new T.Color('#ffffff'), emissiveMap: irisTex(hex, side, 1), emissiveIntensity: .9, roughness: .12 }) }
function std(hex, o) { return new T.MeshStandardMaterial(Object.assign({ color: new T.Color(hex), roughness: .62, metalness: 0 }, o || {})) }
function faceMat(L) { // skin + mouth (lips, line, open fill, teeth) + blush, from the head's own vertex attributes
  const skin = hexOf(OPT.skins, L.skin, 'peach'), m = std(skin, { roughness: .58 });
  const lip = new T.Color(skin).lerp(new T.Color('#d0606e'), .55), line = new T.Color('#5a2428'), fill = new T.Color('#5C1620'), teeth = new T.Color('#F6F1EA'), blush = new T.Color('#ff7f93');
  const sv = (() => { const h = {}; new T.Color(skin).getHSL(h); return h.l })(), bk = (L.blush ?? .45) * Math.max(.35, Math.min(1, (sv - .2) / .55));
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { cLip: { value: lip }, cLine: { value: line }, cFill: { value: fill }, cTeeth: { value: teeth }, cBlush: { value: blush }, kBlush: { value: bk * .55 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float mk_lips, mk_line, mk_fill, mk_teeth, mk_blush; varying vec4 vMk; varying float vBl;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMk = vec4(mk_lips, mk_line, mk_fill, mk_teeth); vBl = mk_blush;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cLip, cLine, cFill, cTeeth, cBlush; uniform float kBlush; varying vec4 vMk; varying float vBl;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, cBlush, clamp(vBl, 0., 1.) * kBlush);\ndiffuseColor.rgb = mix(diffuseColor.rgb, cLip, clamp(vMk.x, 0., 1.) * .8);\ndiffuseColor.rgb = mix(diffuseColor.rgb, cFill, clamp(vMk.z, 0., 1.));\ndiffuseColor.rgb = mix(diffuseColor.rgb, cTeeth, clamp(vMk.w, 0., 1.));\ndiffuseColor.rgb = mix(diffuseColor.rgb, cLine, clamp(vMk.y * 1.2, 0., 1.));');
  };
  m.customProgramCacheKey = () => 'gnface'; return m;
}
function makeMats(L) {
  const skin = hexOf(OPT.skins, L.skin, 'peach'), hair = hexOf(OPT.haircol, L.hair, 'darkbrown'), top = hexOf(OPT.topcol, L.topcol, 'gray');
  const top2 = L.pattern === 'two_tone' ? (L.topcol2 ? hexOf(OPT.topcol, L.topcol2, 'white') : '#F2F2EE') : top;
  return {
    'MAT-jen_skin': faceMat(L), 'MAT-body_skin': std(shade(skin, -.02)),
    'MAT-mk_hair': std(hair, { roughness: .45 }), 'MAT-jen_brow': std(shade(hair, -.08)),
    'MAT-jen_eye_brown': eyeMat(hexOf(OPT.eyecol, L.eye, 'brown'), 'L'), 'MAT-jen_eye_brown.R': eyeMat(hexOf(OPT.eyecol, L.eye, 'brown'), 'R'),
    'MAT-jen_liner': std('#2b1a16', { roughness: .8 }),
    'MAT-body_hoodie': std(top), 'MAT-body_hoodie2': std(top2), 'MAT-body_hoodie_line': std(shade(top, -.14)), 'MAT-mk_rib': std(shade(top, -.05)), 'MAT-mk_zip': std('#cfd3da', { metalness: .6, roughness: .3 }),
    'MAT-body_white': std('#F4F2EE'), 'MAT-body_jeans': std(L.pants || '#2F3D63', { roughness: .8 }), 'MAT-body_jeans_seam': std('#d9a441'),
    'MAT-mk_skirt': std(L.pants && L.bottom !== 'jeans' ? L.pants : top, { roughness: .7 }), 'MAT-mk_legs': std(OPT.legs[L.legs] ? '#' + OPT.legs[L.legs] : shade(skin, -.02)),
    'MAT-body_shoe': std(OPT.shoecol[L.shoecol] ? '#' + OPT.shoecol[L.shoecol] : /^[0-9a-f]{6}$/i.test(L.shoecol || '') ? '#' + L.shoecol : '#F4F4F4'), 'MAT-body_sole': std('#FFFFFF'), 'MAT-body_outsole': std('#9aa0aa'), 'MAT-body_lace': std('#FFFFFF'), 'MAT-body_shoe_seam': std('#c7ccd6')
  };
}
/* outline: a back-face copy pushed out along the normal (after skinning + morphs), like the Blender ink hull */
const OUT = new Map();
function outlineMat(col, w) {
  const k = col + w; if (OUT.has(k)) return OUT.get(k);
  const m = new T.MeshLambertMaterial({ color: 0, emissive: new T.Color(col), side: T.BackSide }); // lambert: has objectNormal in the vertex shader
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <skinning_vertex>', `#include <skinning_vertex>\ntransformed += normalize(objectNormal) * ${w.toFixed(4)};`) };
  m.customProgramCacheKey = () => 'gnout' + w; OUT.set(k, m); return m;
}
const INK = { 'MAT-jen_skin': .0035, 'MAT-body_skin': .003, 'MAT-mk_hair': .004, 'MAT-body_hoodie': .004, 'MAT-body_jeans': .004, 'MAT-body_shoe': .004, 'MAT-body_sole': .0035, 'MAT-mk_rib': .003, 'MAT-mk_skirt': .004, 'MAT-hair': .004 };

/* which meshes each top / bottom / shoe shows: from body12.json 'outfits' (mirrors set_top/set_bottom/set_shoes in maker_g11.py) */
const OUTF = () => (meta && meta.outfits) || { tops: {}, bottoms: {}, shoes: {}, fit: {}, dress_tops: [] };
const strip = n => n.replace(/^GEO-/, '');
/* gltfpack moves each mesh under its named node and calls the mesh 'mesh_N': use the node's name */
const mname = o => (/^mesh_\d+/.test(o.name) && o.parent && o.parent.name && !o.parent.isBone) ? o.parent.name : o.name;
const ALWAYS_OFF = /jen_lashes/; // lashes follow L.lashes

/* ---------- clip names the games ask for -> the clip in body.glb ---------- */
const ALIAS = { sad: 'sulk', lose: 'sulk', win: 'celebrate', clap: 'cheer', fight: 'guard', racket: 'guard', forehand: 'bat', backhand: 'bat', serve: 'throw', dodge_B: 'dodge_L', drivepose: 'drive' };
const clipName = n => (A && A.clips[n]) ? n : (A && A.clips[ALIAS[n]]) ? ALIAS[n] : 'idle';
const ANIMS = new Proxy({}, { get: (o, k) => (A && (A.clips[k] || A.clips[ALIAS[k]])) ? info(k) : undefined, has: (o, k) => !!(A && (A.clips[k] || A.clips[ALIAS[k]])) });
function info(n) { const c = clipName(n), m = (meta.clips || {})[c] || {}; const len = A.clips[c].duration; return { loop: !!m.loop, len, at: m.rel != null ? m.rel * len : len * .5, prop: m.prop } }

const BNM = n => String(n).replace(/\s/g, '_').replace(/[\[\]\.:\/]/g, '');   // three.js node-name sanitising (hand.R -> handR)
const BN = { arm: 'upper_armR', farm: 'forearmR', hand: 'handR', handL: 'handL', head: 'head', hips: 'hips', chest: 'chest' };
class Person {
  constructor(L) {
    this.root = new T.Group(); this.body = SK.clone(A.root); this.root.add(this.body);
    if (A.headParts.length) { // v1.2: face parts come from their own file (keeps the mouth colours); ride the head bone
      let hb = null; this.body.traverse(o => { if (o.isBone && o.name === 'head') hb = o }); this.body.updateMatrixWorld(true);
      for (const src of A.headParts) { const m = src.clone(); m.matrix.copy(src.matrixWorld); m.matrix.decompose(m.position, m.quaternion, m.scale); this.body.add(m); this.body.updateMatrixWorld(true); if (hb) hb.attach(m) } }
    this.bones = {}; this.meshes = {}; this.outl = [];
    this.body.traverse(o => { if (o.isBone) this.bones[o.name] = o; if (o.isMesh) { o.frustumCulled = false; this.meshes[mname(o).replace(/^GEO-/, '')] = o } });
    const head = this.meshes['jen_head']; if (head) { head.geometry = head.geometry.clone(); this.head = head }
    for (const k in this.meshes) { const m = this.meshes[k], n = (m.material && m.material.name) || ''; if (!INK[n] || !m.isSkinnedMesh && !m.parent) continue;
      const o = m.isSkinnedMesh ? new T.SkinnedMesh(m.geometry, outlineMat('#2a1d1a', INK[n])) : new T.Mesh(m.geometry, outlineMat('#2a1d1a', INK[n]));
      if (m.isSkinnedMesh) o.bind(m.skeleton, m.bindMatrix);
      if (m.morphTargetInfluences) { o.morphTargetInfluences = m.morphTargetInfluences; o.morphTargetDictionary = m.morphTargetDictionary }
      o.frustumCulled = false; o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale); m.parent.add(o); o.userData.src = m; this.outl.push(o) }
    this.mixer = new T.AnimationMixer(this.body); this.acts = {};
    const sh = new T.Mesh(new T.CircleGeometry(.3, 24), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .22, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = .003; this.root.add(sh); this.shadow = sh;
    this.body.updateMatrixWorld(true);
    const inv = this.body.getWorldQuaternion(new T.Quaternion()).invert(); this.rest = {};
    for (const [n, b] of Object.entries(this.bones)) this.rest[n] = { q: b.quaternion.clone(), W: inv.clone().multiply(b.getWorldQuaternion(new T.Quaternion())) };
    this.over = null; this.anim = null; this.steer = 0; this.props = {};
    this.setLook(L); this.play('idle');
  }
  act(n) { const c = clipName(n); if (!this.acts[c]) { const a = this.mixer.clipAction(A.clips[c]); const m = (meta.clips || {})[c] || {}; if (!m.loop) { a.setLoop(T.LoopOnce); a.clampWhenFinished = true } this.acts[c] = a } return this.acts[c] }
  setLook(L) {
    const k = lookKey(L); if (k === this.lk) return; this.lk = k; this.L = L;
    const mats = makeMats(L); this.mats = mats;
    for (const n in this.meshes) { const m = this.meshes[n], nm = (m.userData.mat0 || (m.userData.mat0 = (m.material && m.material.name) || '')); let mm = mats[nm];
      if (L.pattern === 'two_tone' && /body_(hood|sleeves|sleeve_cuffs)|mk_tee_sleeves/.test(n)) mm = mats['MAT-body_hoodie2'];
      if (n === 'jen_eyeR' && nm === 'MAT-jen_eye_brown') mm = mats['MAT-jen_eye_brown.R'];
      if (mm) m.material = mm }
    const O = OUTF(), top = O.tops[L.top] ? L.top : 'hoodie', dress = (O.dress_tops || []).includes(top);
    const show = new Set([...(O.tops[top] || []), ...(dress ? [] : (O.bottoms[L.bottom] || O.bottoms.jeans || [])), ...(O.shoes[L.shoes] || O.shoes.sneakers || [])]);
    const all = new Set(); for (const g of ['tops', 'bottoms', 'shoes']) for (const k in O[g] || {}) for (const n of O[g][k]) all.add(n);
    for (const n of all) if (this.meshes[n]) this.meshes[n].visible = show.has(n);
    // fit the skin under the clothes (FIT_ keys) - re-applied every frame because clip morph tracks write the whole weight array
    this.fix = []; const sk = this.meshes[O.skin || 'mk_body'];
    if (sk && sk.morphTargetDictionary) { const want = new Set([O.fit[top], dress ? null : O.fit[L.bottom]].filter(Boolean));
      for (const k in sk.morphTargetDictionary) if (k.startsWith('FIT_')) this.fix.push([sk, sk.morphTargetDictionary[k], want.has(k) ? 1 : 0]) }
    this.applyFix();
    this.wantHair(L.hairstyle);
    for (const s of ['L', 'R']) { const l = this.meshes['jen_lashes' + s]; if (l) l.visible = !!L.lashes }
    const cap = this.meshes['mk_hair_short']; if (cap) cap.visible = !this.hairOn;
    for (const o of this.outl) o.visible = o.userData.src.visible;
    // shape keys: one of each kind on
    const only = (m, pre, v) => { if (!m || !m.morphTargetDictionary) return; for (const key in m.morphTargetDictionary) if (key.startsWith(pre)) m.morphTargetInfluences[m.morphTargetDictionary[key]] = key === pre + v ? 1 : 0 };
    only(this.head, 'EYES_', L.eyes); only(this.head, 'NOSE_', L.nose); only(this.head, 'MOUTH_', L.mouth);
    for (const s of ['L', 'R']) { for (const p of ['jen_eye', 'jen_liner', 'jen_lashes']) only(this.meshes[p + s], 'EYE_', L.eyes); only(this.meshes['jen_brow' + s], 'BROW_', L.brows) }
    // mouth colours for this mouth type
    if (this.head) { const g = this.head.geometry, mt = L.mouth || 'smile';
      for (const [dst, src] of [['mk_lips', '_lips_' + mt], ['mk_line', '_mline_' + mt], ['mk_fill', '_mfill_' + mt], ['mk_teeth', '_teeth_' + mt], ['mk_blush', '_blush']]) {
        const a = g.attributes[src] || g.attributes[src.toLowerCase()]; g.setAttribute(dst, a ? a : new T.BufferAttribute(new Float32Array(g.attributes.position.count), 1)) } }
  }
  applyFix() { if (this.fix) for (const [m, i, v] of this.fix) m.morphTargetInfluences[i] = v }
  wantHair(style) { // load (once) and put on the style's meshes, skinned to this person's own bones
    style = HAIRS.find(s => s.name === style) ? style : (HAIRS[0] && HAIRS[0].name); if (!style || style === this.hairK) return; this.hairK = style;
    const done = gl => { if (this.hairK !== style || !gl) return; this.setHair(gl) };
    const c = hairGl.get(style); if (c && c.gl) done(c.gl); else loadHair(style).then(done) }
  setHair(gl) {
    for (const m of this.hairM || []) m.removeFromParent(); this.hairM = [];
    const host = this.meshes['mk_body'] || this.head; if (!host) return; const par = host.parent;
    const mat = std(hexOf(OPT.haircol, this.L.hair, 'darkbrown'), { roughness: .5, side: T.DoubleSide }); mat.name = 'MAT-hair'; this.mats['MAT-hair'] = mat;
    gl.scene.traverse(o => { if (!o.isSkinnedMesh) return;
      const bones = o.skeleton.bones.map(b => this.bones[BNM(b.name)]); if (bones.some(b => !b)) return;
      const m = new T.SkinnedMesh(o.geometry, this.gh ? Object.assign(mat, { transparent: true, opacity: .55 }) : mat); m.name = o.name; m.frustumCulled = false;
      m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); par.add(m); m.bind(new T.Skeleton(bones, o.skeleton.boneInverses), o.bindMatrix); this.hairM.push(m);
      const ol = new T.SkinnedMesh(o.geometry, outlineMat('#2a1d1a', INK['MAT-hair'])); ol.frustumCulled = false; ol.position.copy(m.position); ol.quaternion.copy(m.quaternion); ol.scale.copy(m.scale);
      par.add(ol); ol.bind(m.skeleton, m.bindMatrix); ol.visible = !this.gh; this.hairM.push(ol);
      /* see-through self: a depth-only twin drawn first, so the ghosted hair shows only its nearest layer (no dark stacked smear) */
      const tw = new T.SkinnedMesh(o.geometry, new T.MeshBasicMaterial({ colorWrite: false })); tw.frustumCulled = false; tw.renderOrder = 900; tw.userData.hairTw = 1;
      tw.position.copy(m.position); tw.quaternion.copy(m.quaternion); tw.scale.copy(m.scale); par.add(tw); tw.bind(m.skeleton, m.bindMatrix); tw.visible = !!this.gh; this.hairM.push(tw) });
    this.hairOn = this.hairM.length > 0; const cap = this.meshes['mk_hair_short']; if (cap) cap.visible = !this.hairOn }
  play(name, opt) {
    const c = clipName(name), m = (meta.clips || {})[c] || {};
    if (c === this.anim && m.loop && !opt) return this;
    const a = this.act(c), prev = this.anim && this.acts[this.anim];
    a.reset(); a.enabled = true; a.setEffectiveWeight(1); const t0 = opt && opt.from ? opt.from * A.clips[c].duration : 0; a.time = t0; a.play(); if (prev && prev !== a) a.crossFadeFrom(prev, opt && opt.fade != null ? opt.fade : .18, false);
    this.anim = c; this.t = t0; this.len = A.clips[c].duration; this.loop = !!m.loop; this.at = (m.rel != null ? m.rel : .5) * this.len;
    this.onDone = opt && opt.done || null; this.onRelease = opt && opt.release || null; this.released = !!(opt && opt.from); this.clipProp = m.prop || null;
    return this;
  }
  mood(md) { const map = { happy: 'idle', cheer: 'cheer', win: 'celebrate', smug: 'cheer', proud: 'cheer', sad: 'sulk', lose: 'sulk', angry: 'sulk', cry: 'sulk', pout: 'sulk' }; return this.play(map[md] || 'idle') }
  update(dt) {
    this.t += dt; this.mixer.update(dt);
    if (!this.loop && this.onRelease && !this.released && this.t >= this.at) { this.released = true; this.onRelease(this) }
    if (!this.loop && this.t >= this.len && this.onDone) { const d = this.onDone; this.onDone = null; d(this) }
    if (this.anim && this.anim.startsWith('drive')) this.steerPose();
    if (this.over) this.applyOver();
    this.applyFix(); this.batPose();
  }
  batPose() { // the bat rides the exact grip baked with the swing (two hands on the handle), when the clip carries it
    const bp = this.props.bat, mc = this.anim && (meta.clips || {})[this.anim]; if (!bp || !bp.visible || !mc || !mc.bat_in_handR || !this.batM) return;
    const F = mc.bat_in_handR, i = Math.max(0, Math.min(F.length - 1, Math.round(this.t * (meta.fps || 30)))); this.batM.matrix.fromArray(F[i]).transpose(); this.batM.matrixWorldNeedsUpdate = true }
  steerPose() { const s = Math.max(-1, Math.min(1, this.steer || 0)), l = this.act('driveL'), r = this.act('driveR'), c = this.acts[this.anim];
    for (const [a, w] of [[l, Math.max(0, -s)], [r, Math.max(0, s)]]) { if (!a.isRunning()) { a.play() } a.setEffectiveWeight(w) } if (c) c.setEffectiveWeight(1 - Math.abs(s)) }
  applyOver() { // a game drives a bone itself (the bowling arm follows the phone): degrees about the body's own axes, x+ = back
    const q = new T.Quaternion(), qa = new T.Quaternion(), AX = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) };
    for (const n in this.over) { const b = this.bones[n], r = this.rest[n]; if (!b) continue; q.identity(); for (const [ax, d] of this.over[n]) { qa.setFromAxisAngle(AX[ax], d * Math.PI / 180); q.premultiply(qa) }
      const W = r.W.clone(); b.quaternion.copy(r.q).multiply(W.clone().invert().multiply(q).multiply(W)) }
    // helper bones follow a driven bone by their share (they were baked into the clips, but not for a bone the game drives itself)
    const H = meta.helpers || {};
    for (const h in H) { const b = this.bones[BNM(H[h].of)], hb = this.bones[BNM(h)]; if (!b || !hb || !this.over[b.name]) continue;
      const ro = this.rest[b.name].q, rh = this.rest[hb.name].q, d = ro.clone().invert().multiply(b.quaternion); hb.quaternion.copy(rh).multiply(new T.Quaternion().slerp(d, H[h].k)) }
  }
  ghost(on, op) { on = !!on; if (on === this.gh && (!on || op == null || op === this.gop)) return; this.gh = on; this.gop = op; for (const k in this.mats) { const m = this.mats[k]; m.transparent = on; m.opacity = on ? (op || .55) : 1; m.depthWrite = !on; m.needsUpdate = true } for (const o of this.outl) o.visible = !on && o.userData.src.visible; for (const o of this.hairM || []) { if (o.userData.hairTw) o.visible = on; else if (o.material && o.material.side === T.BackSide) o.visible = !on } this.gdepth(on) }
  gdepth(on) { /* fix8-gh */ if (!this.gtw) { this.gtw = []; const dm = new T.MeshBasicMaterial({ colorWrite: false }); for (const k in this.meshes) { const m = this.meshes[k]; if (!m.isMesh || !m.parent || m.userData.gtw) continue; const o = m.isSkinnedMesh ? new T.SkinnedMesh(m.geometry, dm) : new T.Mesh(m.geometry, dm); if (m.isSkinnedMesh) o.bind(m.skeleton, m.bindMatrix); if (m.morphTargetInfluences) { o.morphTargetInfluences = m.morphTargetInfluences; o.morphTargetDictionary = m.morphTargetDictionary } o.frustumCulled = false; o.renderOrder = 900; o.userData.gtw = 1; o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale); m.parent.add(o); o.userData.src = m; this.gtw.push(o) } } for (const o of this.gtw) o.visible = !!on && o.userData.src.visible }
  prop(kind) { // a bat / dart / ball held in the right hand (made in the rest pose, then carried by the hand bone)
    if (this.propK === kind) return; this.propK = kind; for (const k in this.props) this.props[k].visible = false; if (!kind) return;
    if (!this.props[kind]) {
      const K = .40 / 285;
      if (kind === 'bat' && Object.values(meta.clips || {}).some(c => c.bat_in_handR)) { // v1.2: the bat sits in the baked two-hand grip
        const g = new T.CylinderGeometry(21 * K, 8 * K, 380 * K, 20) /* fix6-bat size */; g.translate(0, 175 * K, 0); g.rotateX(Math.PI / 2);
        const w = new T.Group(); w.matrixAutoUpdate = false; w.add(new T.Mesh(g, std('#c99a5b', { roughness: .45 }))); this.bones[BNM('hand.R')].add(w); this.batM = w; this.props.bat = w; w.visible = true; return }
      const g = kind === 'bat' ? new T.CylinderGeometry(21 * K, 8 * K, 380 * K, 16) : kind === 'dart' ? new T.CylinderGeometry(2.2 * K, .6 * K, 40 * K, 8) : new T.SphereGeometry(kind === 'baseball' ? 9 * K : 27 * K, 20, 12);
      const m = new T.Mesh(g, std(kind === 'bat' ? '#c99a5b' : kind === 'dart' ? '#e8e8ee' : kind === 'baseball' ? '#f7f5ef' : '#2b5bd8', { roughness: .45 }));
      if (kind === 'bat' || kind === 'dart') m.rotation.x = Math.PI / 2;
      const mx = this.mixer; mx.stopAllAction(); for (const n in this.bones) this.bones[n].quaternion.copy(this.rest[n].q); this.body.updateMatrixWorld(true);
      const h = this.bones.handR, hl = this.body.worldToLocal(h.getWorldPosition(new T.Vector3())), w = new T.Group(); this.body.add(w);
      const off = kind === 'bat' ? [0, 0, 160] : kind === 'dart' ? [0, 4, 22] : kind === 'baseball' ? [0, -6, 10] : [0, -12, 14];
      w.position.set(hl.x, hl.y + off[1] * K, hl.z + off[2] * K); w.add(m); this.body.updateMatrixWorld(true); h.attach(w); this.props[kind] = w;
      const c = this.anim && this.acts[this.anim]; if (c) c.play();
    }
    this.props[kind].visible = true;
  }
  gloves(col) { // boxing gloves on both fists, in the player's colour
    const GLOVE = window.__GLOVE || {}; /* fix15-gl3 test-only shape knobs */
    if (!this.gl) { this.gl = []; const K = .40 / 285; this.mixer.stopAllAction(); for (const n in this.bones) this.bones[n].quaternion.copy(this.rest[n].q); this.body.updateMatrixWorld(true);
      for (const sd of ['L', 'R']) { const h = this.bones['hand' + sd]; if (!h) continue; const hl = this.body.worldToLocal(h.getWorldPosition(new T.Vector3())), w = new T.Group(); this.body.add(w);
        /* fix15-glove a real boxing glove */
        const G = GLOVE, gm = std('#d33', { roughness: .3 }), wm = std('#ffffff', { roughness: .45 }), inw = sd === 'L' ? -1 : 1, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
        const sup = (a, b, c, p, f) => { const g = new T.SphereGeometry(1, 40, 30), P = g.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const r = Math.pow(Math.pow(Math.abs(x / a), p) + Math.pow(Math.abs(y / b), p) + Math.pow(Math.abs(z / c), p), -1 / p); x *= r; y *= r; z *= r; const q = f ? f(x, y, z) : [x, y, z]; P.setXYZ(i, q[0] * K, q[1] * K, q[2] * K) } g.computeVertexNormals(); return g };
        const A = G.a || 47, B = G.b || 54, C = G.c || 45, CY = G.cy != null ? G.cy : -20;
        const m = new T.Mesh(sup(A, B, C, G.p || 2.7, (x, y, z) => { // y: -B knuckle end .. +B wrist end (shifted by CY below)
          if (z > 0) { const wr = ss(-B * .2, B * .9, y); z = z * (1 - .38 * wr) } // palm side flattens toward the wrist: fingers curl into the palm
          else z = z * (1 + .06 * ss(0, -B, y)); // back of the hand padded fuller over the knuckles
          const tip = ss(-B * .55, -B, y); x = x * (1 - .1 * tip); // a rounder striking end
          return [x, y + CY, z - 4 * ss(-B, B, y)] }), gm); w.add(m);
        const th = new T.Mesh(new T.CapsuleGeometry(15 * K, 30 * K, 8, 16), gm); th.position.set(inw * (G.tx != null ? G.tx : 42) * K, (G.ty != null ? G.ty : -4) * K, (G.tz != null ? G.tz : 8) * K); th.rotation.set(G.trx != null ? G.trx : -.2, 0, inw * (G.trz != null ? G.trz : .35)); w.add(th); // thumb tucked along the palm edge
        const cuff = new T.Mesh(new T.CylinderGeometry(39 * K, 42 * K, 44 * K, 32, 1, true), gm); cuff.position.y = 42 * K; cuff.scale.set(.95, 1, 1); w.add(cuff);
        const cap = new T.Mesh(new T.CircleGeometry(39 * K, 32), std('#2a2230')); cap.rotation.x = -Math.PI / 2; cap.position.y = 64 * K; cap.scale.set(.95, 1, 1); w.add(cap); // inside of the cuff
        const strap = new T.Mesh(new T.CylinderGeometry(43.5 * K, 44 * K, 15 * K, 32), wm); strap.position.y = 40 * K; strap.scale.set(.95, 1, 1); w.add(strap);
        const rim = new T.Mesh(new T.TorusGeometry(40 * K, 3.2 * K, 8, 32), wm); rim.rotation.x = Math.PI / 2; rim.position.y = 64 * K; rim.scale.set(.95, 1, 1); w.add(rim);
        if (G.logo) { const logo = new T.Mesh(new T.SphereGeometry(1, 20, 12), wm); logo.scale.set(15 * K, 19 * K, 3 * K); logo.position.set(0, (CY - 6) * K, -(C * 1.04 + .5) * K); w.add(logo) }
        m.userData.parts = [m, th, cuff];
        w.position.set(hl.x, hl.y - 14 * K, hl.z + 4 * K); this.body.updateMatrixWorld(true); h.attach(w); this.gl.push(...m.userData.parts) } /* fix15-gl2 */
      const c = this.anim && this.acts[this.anim]; if (c) c.play() }
    for (const m of this.gl) { m.parent.visible = col !== false; if (col) m.material.color.set(col) }
  }
  handPos(side) { const b = this.bones['hand' + (side || 'R')]; if (!b) return null; this.root.updateMatrixWorld(true); return b.getWorldPosition(new T.Vector3()) }
  hold(obj, side) { const b = this.bones['hand' + (side || 'R')]; if (!b) return; b.add(obj) }  // a prop rides in the hand
  dispose() { people.delete(this); this.mixer.stopAllAction(); this.root.removeFromParent() }
}

export function make(c) { const p = new Person(look(c)); people.add(p); return p }
export function tick(dt) { for (const p of people) p.update(dt) }
export function lights(sc) { sc.add(new T.HemisphereLight(0xffffff, 0x8a7a6a, 1.6)); const d = new T.DirectionalLight(0xffffff, 2.2); d.position.set(1.5, 3, 4); sc.add(d) }

/* A still picture of a character on a transparent background. o: { w, h, anim, t, yaw, frame:'full'|'head'|'back' } */
export function snapshot(c, o) {
  o = o || {}; const w = o.w || 256, h = o.h || 256;
  if (!prR) { prR = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); prR.outputColorSpace = T.SRGBColorSpace }
  prR.setSize(w, h, false);
  const sc = new T.Scene(); lights(sc); const p = new Person(look(c)); sc.add(p.root); p.shadow.visible = false;
  if (o.anim) p.play(o.anim); p.update(.001); p.mixer.update(o.t || 0); if (p.over) p.applyOver();
  p.root.rotation.y = o.frame === 'back' ? 0 : (o.yaw || 0); p.root.updateMatrixWorld(true);
  const hb = p.head ? new T.Box3().setFromObject(p.head) : null, H = A.height, cam = new T.PerspectiveCamera(30, w / h, .05, 50), tn = Math.tan(15 * Math.PI / 180);
  if (hb && (o.frame === 'head' || o.frame === 'back')) { // head and shoulders, like the 2D bust / driver pictures
    const top = hb.max.y + .03 * H, bot = hb.min.y - (o.bot != null ? o.bot : o.frame === 'back' ? .3 : .16) * H, cy = (top + bot) / 2, d = (top - bot) / 2 / tn * Math.max(1, h / w) * 1.04, sz = o.frame === 'back' ? -1 : 1, el = o.frame === 'back' ? (o.el || .3) * .5 : .05;
    cam.position.set(0, cy + d * el, sz * d); cam.lookAt(0, cy, 0) }
  else if (hb && o.hy0 != null) { // a band of the head box (maker face tiles: o.hy0..o.hy1, 0 = chin, 1 = crown)
    const hh = hb.max.y - hb.min.y, y0 = hb.min.y + o.hy0 * hh, y1 = hb.min.y + o.hy1 * hh, cy = (y0 + y1) / 2, d = (y1 - y0) / 2 / tn * Math.max(1, h / w) * 1.08;
    cam.position.set(0, cy, hb.max.z + d * .9); cam.lookAt(0, cy, 0) }
  else if (o.y0 != null) { // a band of the figure (maker tiles: o.y0..o.y1 as fractions of the height)
    const y0 = o.y0 * H, y1 = o.y1 * H, cy = (y0 + y1) / 2, d = (y1 - y0) / 2 / tn * Math.max(1, h / w) * 1.08;
    cam.position.set(0, cy + d * (o.el || .08), d); cam.lookAt(0, cy, 0) }
  else { cam.position.set(0, H * .55, H * 2.9); cam.lookAt(0, H * .5, 0) }
  prR.render(sc, cam); const out = document.createElement('canvas'); out.width = w; out.height = h; out.getContext('2d').drawImage(prR.domElement, 0, 0);
  p.dispose(); return out;
}
export function portrait(c, size, o) { size = size || 256; const k = lookKey(look(c)) + '|' + size + '|' + JSON.stringify(o || {}); if (!prCache.has(k)) prCache.set(k, preload(c).then(() => snapshot(c, Object.assign({ w: size, h: size, frame: 'head' }, o || {})).toDataURL('image/png'))); return prCache.get(k) }

const API = { look, make, tick, portrait, snapshot, preload, lights, canWebGL, ANIMS, OPT, get T() { return T }, get height() { return A ? A.height : 1.6 }, people, clipName, info };
export default API;
