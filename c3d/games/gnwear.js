/*
 * gnwear.js shop wearables on the gn3d 3D characters. Items are GLBs made in our 3D style, modelled
 * on the live character (body v1.2 + approved hair) in body space. This file fits them to each
 * player's own hair: - hats grow/shrink with the hair under them (hair radius map), or move as one
 * piece (bows, party hat) - hair under a crowned hat is hidden (cap, chef hat), hair is tucked behind
 * the ears for earrings, and long hair drapes over a backpack - colour choice: materials named *_main
 * take the player's chosen colour, *_shade a darker version of it gn3d.js loads this itself: a look's
 * wear list ([{ id:'cap', color:'#e4507e' },...]) comes from c3.wear or the saved shop (c.shop.wear
 * w-* slots).
 */
let T = null,
  LD = null,
  BASE = '',
  REF = null;
const cache = new Map(),
  READY = new Map();
export const CFG = {
  cap: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0.17, 1], p: [0, -0.18, 0.932] } },
  beanie: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0.16, 1], p: [0, -0.18, 0.924] } },
  bucket_hat: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0.14, 1], p: [0, -0.18, 0.93] } },
  freckles: { bone: 'head' },
  face_gems: { bone: 'head' },
  chef_hat: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0, 1], p: [0, 0, 0.99] } },
  party_hat: { bone: 'head', anchor: [0, 74] },
  bow: { bone: 'head', anchor: [34, 50] },
  bunny_ears: { bone: 'head', deform: [-0.03, 0.08] },
  headphones: {
    bone: 'head',
    deform: [-0.03, 0.1],
    rules: { hp_cup: 'side', hp_disc: 'side', hp_pad: 'side', hp_yoke: 'side', hp_slider: 'side' },
  },
  glasses_round: { bone: 'head' },
  glasses_heart: { bone: 'head' },
  glasses_aviator: { bone: 'head' },
  hoops: { bone: 'head', ear: 1 },
  star_earrings: { bone: 'head', ear: 1 },
  wizard_hat: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0.1, 1], p: [0, -0.18, 0.925] } },
  pirate_hat: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0.1, 1], p: [0, -0.18, 0.93] } },
  tiara: { bone: 'head', ol: 0.0009, deform: [-0.03, 0.08] },
  crown: { bone: 'head', deform: [-0.03, 0.08], clip: { n: [0, 0.1, 1], p: [0, 0, 0.986] } },
  antlers: { bone: 'head', deform: [-0.03, 0.08] },
  platform_sneakers: { feet: 1 },
  light_sneakers: { feet: 1, lite: 1 },
  high_tops: { feet: 1, tuck: 0.112 },
  rain_boots: { feet: 1, tuck: 0.175 },
  snow_boots: { feet: 1, tuck: 0.088 },
  cowboy_boots: { feet: 1, tuck: 0.15 },
  roller_skates: { feet: 1 },
  elf_shoes: { feet: 1 },
  holiday_sweater: { body: 1, pat: 'knit', none: 1 },
  pajamas: { body: 1, pat: 'plaid', legs: 1 },
  chef_coat: { body: 1 },
  puffer: { body: 1, pat: 'quilt', push: 0.009 },
  superhero: { body: 1, pat: 'web', legs: 1, legpat: 0, cuffs: 1 },
  denim_jacket: { body: 1, pat: 'denim' },
  moto_jacket: { body: 1, pat: 'leather' },
  graphic_tee: { body: 1 },
  bunny_slippers: { feet: 1 },
  ice_skates: { feet: 1 },
  gold_sneakers: { feet: 1 },
  fluffy_slides: { feet: 1 },
  party_dress: { body: 1, undies: 1, pat: 'sparkle', skirtpat: 1, skirt: 0.022 },
  pleated_skirt: { leg: 1, none: 1, undies: 1, skpat: 'pleat', skirt: 0.008, pleats: 0.0045 },
  // mini skirts
  mini_jean: { leg: 1, none: 1, undies: 1, skpat: 'mjean', skirt: 0.003, short: 0.8, hem: 'fray' },
  mini_lace: { leg: 1, none: 1, undies: 1, skpat: 'mlace', skirt: 0.012, short: 0.8, hem: 'scallop' },
  mini_tennis: { leg: 1, none: 1, undies: 1, skpat: 'mten', skirt: 0.012, pleats: 0.0045, short: 0.8 },
  mini_leather: { leg: 1, none: 1, undies: 1, skpat: 'mlea', skirt: 0.002, short: 0.78 },
  mini_wrap: { leg: 1, none: 1, undies: 1, skpat: 'mwrap', skirt: 0.008, short: 0.8, hem: 'wrap' },
  mini_cargo: { leg: 1, none: 1, undies: 1, skpat: 'mcargo', skirt: 0.004, short: 0.8 },
  mini_tier: { leg: 1, none: 1, undies: 1, skpat: 'mtier', skirt: 0.016, short: 0.8, tiers: 0.005 },
  mini_sequin: { leg: 1, none: 1, undies: 1, skpat: 'sparkle', skirt: 0.004, short: 0.78 },
  mini_leopard: { leg: 1, none: 1, undies: 1, skpat: 'mleo', skirt: 0.008, short: 0.8 },
  baggy_jeans: { leg: 1, none: 1, baggy: 1, jpat: 'denim' },
  flare_leggings: { leg: 1, none: 1, flare: 1, jpat: 'legging', hide: 1 },
  sun_hat: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0.12, 1], p: [0, -0.18, 0.934] } },
  beret: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0.1, 1], p: [0, -0.18, 0.957] } },
  cowboy_hat: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0.06, 1], p: [0, -0.18, 0.953] } },
  flower_crown: { bone: 'head', deform: [-0.03, 0.08] },
  cat_ears: { bone: 'head', deform: [-0.03, 0.08] },
  butterfly_clips: { bone: 'head', deform: [-0.03, 0.08] },
  glasses_star: { bone: 'head' },
  glasses_cateye: { bone: 'head' },
  heart_earrings: { bone: 'head', ear: 1 },
  pearl_necklace: { bone: 'chest' },
  heart_locket: { bone: 'chest' },
  cozy_scarf: { bone: 'chest' },
  butterfly_wings: { bone: 'chest', onBack: 1 },
  varsity_jacket: { body: 1, pat: 'varsity' },
  soccer_jersey: { body: 1, pat: 'soccer' },
  striped_tee: { body: 1, pat: 'stripes', none: 1 },
  tiedye_tee: { body: 1, pat: 'tiedye', none: 1 },
  heart_sweater: { body: 1, pat: 'hearts', none: 1 },
  flower_dress: { body: 1, none: 1, undies: 1, pat: 'flowers', skirtpat: 1, skirt: 0.016 },
  dotty_dress: { body: 1, none: 1, undies: 1, pat: 'dots', skirtpat: 1, skirt: 0.022 },
  mary_janes: { feet: 1 },
  combat_boots: { feet: 1, tuck: 0.15 },
  heart_sneakers: { feet: 1 },
  frog_hat: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0.17, 1], p: [0, -0.18, 0.948] } },
  strawberry_hat: { bone: 'head', deform: [-0.02, 0.07], clip: { n: [0, 0.17, 1], p: [0, -0.18, 0.948] } },
  unicorn_band: { bone: 'head', deform: [-0.03, 0.08] },
  glasses_big: { bone: 'head' },
  bow_tie: { bone: 'chest' },
  bandana: { bone: 'chest' },
  hero_cape: { bone: 'chest', onBack: 1 },
  dragon_wings: { bone: 'chest', onBack: 1 },
  guitar_back: { bone: 'chest', onBack: 1 },
  backpack: { bone: 'chest', onBack: 1 },
};
const HC = [0, 0.86, -0.005]; // head centre, body (root) space, three axes
const AZ = 72,
  EL0 = -40,
  DE = 5,
  NE = 27;
export async function initWear(G, opt) {
  T = G.T;
  LD = (opt && opt.loader) || G.Loader;
  BASE = (opt && opt.base) || new URL('../wear/', import.meta.url).href;
  try {
    REF = await (await fetch(BASE + 'ref.json')).json();
  } catch (_) {
    REF = null;
  }
}
const rootM = (P, o) => new T.Matrix4().copy(P.root.matrixWorld).invert().multiply(o.matrixWorld);
// capture rest (unanimated) matrices once, right when the person is made
export function captureRest(P) {
  if (P.wearRest) return P.wearRest;
  P.root.updateMatrixWorld(true);
  const R = { bone: {} };
  for (const n of ['head', 'chest', 'hips', 'footL', 'footR', 'shinL', 'shinR'])
    if (P.bones[n]) R.bone[n] = rootM(P, P.bones[n]);
  if (P.head) R.head = rootM(P, P.head);
  return (P.wearRest = R);
}
const MISSED = new Set(); // pieces that did not load, on weak internet
function loadItem(id) {
  if (CFG[id] && CFG[id].none) {
    READY.set(id, []);
    return Promise.resolve([]);
  }
  if (!cache.has(id))
    cache.set(
      id,
      LD.loadAsync(BASE + id + (/necklace|locket|moto_j|cowboy_b/.test(id) ? '.glb?v=4' : '.glb?v=3'))
        .then(g => {
          g.scene.updateMatrixWorld(true);
          const L = [];
          g.scene.traverse(o => {
            if (o.isMesh) {
              const geo = o.geometry.clone();
              geo.applyMatrix4(o.matrixWorld);
              L.push({ name: o.name.replace(/([LR])\.?\d{3}$/, '$1'), geo, mat: o.material });
            }
          });
          READY.set(id, L);
          MISSED.delete(id);
          return L;
        })
        .catch(() => {
          READY.set(id, []);
          MISSED.add(id);
          cache.delete(id); // the next one to ask tries again
          return [];
        }),
    );
  return cache.get(id);
}
// hair radius map (max radius per az/el bin from the head centre)
function sph(x, y, z) {
  const dx = x - HC[0],
    dy = y - HC[1],
    dz = z - HC[2],
    r = Math.hypot(dx, dy, dz);
  return [r, (Math.atan2(dx, dz) * 180) / Math.PI, (Math.asin(dy / r) * 180) / Math.PI];
}
function hairPts(P, bare) {
  const out = [],
    v = new T.Vector3();
  const R = P.wearRest;
  const add = (g, M) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(M);
      out.push(v.x, v.y, v.z);
    }
  };
  for (const m of P.hairM || [])
    if (m.material && m.material.name === 'MAT-hair') add(m.userData.wearSrc || m.geometry, rootM(P, m));
  if (!bare && P.head && R.head) add(P.head.geometry, R.head);
  return out;
}
// the head alone
function headPts(P) {
  const all = hairPts(P);
  return all.slice(hairPts(P, 1).length);
}
export function radiusMap(pts, holes) {
  const M = Array.from({ length: NE }, () => new Float32Array(AZ));
  for (let i = 0; i < pts.length; i += 3) {
    const [r, az, el] = sph(pts[i], pts[i + 1], pts[i + 2]);
    const e = Math.round((el - EL0) / DE);
    if (e < 0 || e >= NE) continue;
    const a = ((Math.round(az / 5) % AZ) + AZ) % AZ;
    if (r > M[e][a]) M[e][a] = r;
  }
  for (let it = 0; it < (holes ? 0 : 6); it++)
    for (let e = 0; e < NE; e++)
      for (let a = 0; a < AZ; a++)
        if (!M[e][a]) {
          let s = 0,
            n = 0;
          for (const [de, da] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const ee = e + de;
            if (ee < 0 || ee >= NE) continue;
            const q = M[ee][(a + da + AZ) % AZ];
            if (q) {
              s += q;
              n++;
            }
          }
          if (n) M[e][a] = s / n;
        }
  return M.map(r => Array.from(r, x => +x.toFixed(4)));
}
function hR(M, az, el) {
  let fa = (((az % 360) + 360) % 360) / 5,
    fe = Math.max(0, Math.min(NE - 1.001, (el - EL0) / DE));
  const i0 = Math.floor(fe),
    j0 = Math.floor(fa) % AZ,
    j1 = (j0 + 1) % AZ,
    u = fa - Math.floor(fa),
    w = fe - i0;
  return (M[i0][j0] * (1 - u) + M[i0][j1] * u) * (1 - w) + (M[i0 + 1][j0] * (1 - u) + M[i0 + 1][j1] * u) * w;
}
// smoothed difference between this hair and the hair the item was modelled on
function deltaMap(cur) {
  let D = cur.map((r, e) => r.map((x, a) => x - REF[e][a]));
  for (let it = 0; it < 4; it++)
    D = D.map((r, e) =>
      r.map((x, a) => {
        let s = 2 * x,
          n = 2;
        for (const [de, da] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const ee = e + de;
          if (ee < 0 || ee >= NE) continue;
          s += D[ee][(a + da + AZ) % AZ];
          n++;
        }
        return s / n;
      }),
    );
  return D;
}
// for hats that hide the hair under them: only the hair where the band sits matters, one value per direction
function bandDelta(D, clip) {
  const n = new T.Vector3(...b2t(clip.n)).normalize(),
    p = b2t(clip.p);
  const col = new Float32Array(AZ);
  for (let a = 0; a < AZ; a++) {
    const az = (a * 5 * Math.PI) / 180;
    let eb = 0;
    for (let el = -30; el <= 85; el += 1) {
      const r = hR(REF, a * 5, el),
        e = (el * Math.PI) / 180;
      const x = HC[0] + Math.sin(az) * Math.cos(e) * r,
        y = HC[1] + Math.sin(e) * r,
        z = HC[2] + Math.cos(az) * Math.cos(e) * r;
      if ((x - p[0]) * n.x + (y - p[1]) * n.y + (z - p[2]) * n.z > 0) {
        eb = el;
        break;
      }
    }
    let mx = -1;
    for (let e = 0; e < NE; e++) {
      const el = EL0 + e * DE;
      if (el >= eb - 12 && el <= eb + 6) mx = Math.max(mx, D[e][a]);
    }
    col[a] = mx;
  }
  let c = Array.from(col);
  for (let it = 0; it < 10; it++) c = c.map((x, a) => (2 * x + c[(a + 1) % AZ] + c[(a - 1 + AZ) % AZ]) / 4);
  c.mean = c.reduce((s, x) => s + x, 0) / AZ;
  return c;
}
/*
 * a hat hides the hair under it, so nothing but the hat itself covers the top of the head: where the
 * head would come through, this says how much further out the hat has to sit (one value per direction)
 */
const HAT_OUT = new Map();
function headRoom(P, id, parts, col, lim) {
  if (!P.head || !P.wearRest.head) return null;
  if (!HAT_OUT.has(id))
    HAT_OUT.set(
      id,
      radiusMap(
        parts.reduce((a, q) => a.concat(Array.from(q.geo.attributes.position.array)), []),
        1,
      ),
    );
  const hat = HAT_OUT.get(id),
    head = P.wearRest.headMap || (P.wearRest.headMap = radiusMap(headPts(P)));
  let any = false;
  const need = hat.map((row, e) =>
    row.map((r, a) => {
      const el = EL0 + e * DE;
      if (!r || el < 25) return 0;
      const n = head[e][a] + 0.008 - r - fitAt(col, a * 5, el, lim);
      if (n > 0) any = true;
      return Math.max(0, n);
    }),
  );
  if (!any) return null;
  const near = (M, e, a, f) => {
    let v = M[e][a];
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) v = f(v, M[Math.max(0, Math.min(NE - 1, e + i))][(a + j + AZ) % AZ]);
    return v;
  };
  // each spot takes the most its neighbours need, then the steps are smoothed away
  let M = need.map((row, e) => row.map((x, a) => near(need, e, a, Math.max)));
  for (let it = 0; it < 2; it++) {
    const F = M;
    M = F.map((row, e) => row.map((x, a) => near(F, e, a, (sum, y) => sum + y / 9) - x));
  }
  // straight above the head all directions meet, so the very top moves as one piece
  const top = Math.max(...M.flat());
  return M.map((row, e) => {
    const w = sm(30, 65, EL0 + e * DE);
    return row.map(x => x * (1 - w) + top * w);
  });
}
// how far out a hat sits in one direction: its band follows the hair, its top moves as one piece
function fitAt(col, az, el, lim) {
  const fa = (((az % 360) + 360) % 360) / 5,
    j = Math.floor(fa) % AZ,
    u = fa - Math.floor(fa),
    w = sm(15, 60, el),
    d = (col[j] * (1 - u) + col[(j + 1) % AZ] * u) * (1 - w) + Math.max(0, col.mean) * w;
  return Math.max(lim[0], Math.min(lim[1], d));
}
// fits on item geometry (root space)
function deform(geo, D, lim, col, room) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const [r, az, el] = sph(x, y, z);
    let d;
    if (col) d = fitAt(col, az, el, lim) + (room ? hR(room, az, el) : 0);
    else d = Math.max(lim[0], Math.min(lim[1], hR(D, az, el)));
    const k = d / r;
    p.setXYZ(i, x + (x - HC[0]) * k, y + (y - HC[1]) * k, z + (z - HC[2]) * k);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
}
function anchorOff(cur, an) {
  const mxOf = M => {
    let mx = 0;
    for (let da = -15; da <= 15; da += 5)
      for (let de = -15; de <= 15; de += 5) mx = Math.max(mx, hR(M, an[0] + da, Math.min(89, an[1] + de)));
    return mx;
  };
  const d = Math.max(-0.03, mxOf(cur) - mxOf(REF)),
    a = (an[0] * Math.PI) / 180,
    e = (an[1] * Math.PI) / 180;
  return [Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d];
}
// earrings leave the hair alone: where hair covers the ear they peek out at its front edge, turned a little
function earPlan(P, parts) {
  const hair = hairPts(P, 1),
    all = hairPts(P),
    head = all.slice(hair.length),
    plan = {},
    high = (a, q) => a.sort((m, n) => m - n)[Math.floor(a.length * q)];
  for (const sd of [1, -1]) {
    const b = new T.Box3(),
      v = new T.Vector3();
    for (const { geo } of parts)
      for (let i = 0; i < geo.attributes.position.count; i++) {
        v.fromBufferAttribute(geo.attributes.position, i);
        if (v.x * sd <= 0) continue;
        v.x *= sd;
        b.expandByPoint(v);
      }
    if (b.isEmpty()) continue;
    const c = b.getCenter(new T.Vector3()),
      over = new Set(),
      front = [];
    for (let i = 0; i < hair.length; i += 3) {
      const x = hair[i] * sd,
        y = hair[i + 1],
        z = hair[i + 2];
      // is the ear itself covered? (loose strands beside it do not count)
      if (x > b.min.x && Math.abs(y - b.max.y - 0.035) < 0.045 && Math.abs(z - c.z) < 0.03)
        over.add(Math.floor((y - b.max.y + 0.01) / 0.03) * 3 + Math.floor((z - c.z + 0.03) / 0.02));
      if (x < 0.06 || y < b.min.y - 0.01 || y > b.max.y + 0.01) continue;
      front.push(z);
    }
    if (over.size < 9 || !front.length) continue;
    const r = (b.max.z - b.min.z) / 2,
      z = high(front, 0.97) + r * 0.45;
    let x = 0;
    for (let i = 0; i < head.length; i += 3)
      if (Math.abs(head[i + 2] - z) < r + 0.01 && head[i + 1] > b.min.y - 0.01 && head[i + 1] < b.max.y + 0.01)
        x = Math.max(x, head[i] * sd);
    x = (x || b.min.x) + 0.004;
    plan[sd] = { c, r, x, z };
  }
  return plan;
}
function earOut(geo, plan) {
  const p = geo.attributes.position,
    cs = Math.cos(0.6),
    sn = Math.sin(0.6);
  for (let i = 0; i < p.count; i++) {
    const sd = p.getX(i) > 0 ? 1 : -1,
      e = plan[sd];
    if (!e) continue;
    const dx = p.getX(i) * sd - e.c.x,
      dz = p.getZ(i) - e.c.z;
    p.setX(i, sd * (e.x + e.r * sn + dx * cs - dz * sn));
    p.setZ(i, e.z + dz * cs + dx * sn);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
}
const b2t = a => [a[0], a[2], -a[1]];
// fits on the hair (bind space of each hair mesh)
function hairFx(P, fx) {
  const groups = new Map();
  for (const m of P.hairM || []) {
    const src = m.userData.wearSrc || m.geometry;
    m.userData.wearSrc = src;
    if (!groups.has(src)) groups.set(src, []);
    groups.get(src).push(m);
  }
  for (const [src, ms] of groups) {
    const any = fx.clip.length;
    if (!any) {
      for (const m of ms) m.geometry = src;
      continue;
    }
    const M = rootM(P, ms[0]),
      Mi = M.clone().invert();
    const g = P.own(src.clone());
    const p = g.attributes.position,
      v = new T.Vector3(),
      n = p.count;
    const W = new Float32Array(n * 3),
      pony = /Pony/i.test(P.hairK || (P.L || {}).hairstyle || ''),
      keepP = pony && new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(M);
      let { x, y, z } = v;
      if (pony && z < -0.158)
        for (const c of fx.clip) {
          keepP[i] = 1;
          const nl = Math.hypot(...c.n),
            d = ((x - c.p[0]) * c.n[0] + (y - c.p[1]) * c.n[1] + (z - c.p[2]) * c.n[2]) / nl + 0.03;
          z += 0.058 * sm(-0.13, 0.02, d) * (1 - sm(-0.185, -0.158, z));
          if (d > 0) {
            const k = (0.028 * (1 - Math.exp(-d / 0.028)) - d) / nl;
            x += c.n[0] * k;
            y += c.n[1] * k;
            z += c.n[2] * k;
          }
        }

      v.set(x, y, z);
      W[3 * i] = x;
      W[3 * i + 1] = y;
      W[3 * i + 2] = z;
      v.applyMatrix4(Mi);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    p.needsUpdate = true;
    if (fx.clip.length) {
      if (!g.index) {
        const ix = [];
        for (let i = 0; i < n; i++) ix.push(i);
        g.setIndex(ix);
      }
      const ix = g.index.array,
        keep = [];
      const above = i => {
        if (keepP && keepP[i]) return false;
        for (const c of fx.clip) {
          if (
            (W[3 * i] - c.p[0]) * c.n[0] + (W[3 * i + 1] - c.p[1]) * c.n[1] + (W[3 * i + 2] - c.p[2]) * c.n[2] >
            0.004
          )
            return true;
        }
        return false;
      };
      for (let t = 0; t < ix.length; t += 3)
        if (!(above(ix[t]) || above(ix[t + 1]) || above(ix[t + 2]))) keep.push(ix[t], ix[t + 1], ix[t + 2]);
      g.setIndex(keep);
    }

    for (const m of ms) m.geometry = g;
  }
}
const sm = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function skinOf(P) {
  for (const n in P.meshes || {}) {
    const m = P.meshes[n];
    if (/head/i.test(n) && m && m.material && m.material.color && !/hair|eye|brow|lash/i.test(n))
      return m.material.color;
  }
  return null;
}
function outline(w) {
  const m = new T.MeshLambertMaterial({ color: 0, emissive: new T.Color('#2a1d1a'), side: T.BackSide });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>\ntransformed += normalize(objectNormal) * ${w.toFixed(4)};`,
    );
  };
  m.customProgramCacheKey = () => 'gnwo' + w;
  return m;
}
// shoes: each part rides its own foot (or shin, for boot shafts); the character's own shoes are hidden
const jeansOn = P => !!(P.meshes && P.meshes.body_jeans && P.meshes.body_jeans.visible);
const SHOE_MESHES = [
  'body_shoes',
  'body_soles',
  'body_outsoles',
  'body_laces',
  'body_shoe_seams',
  'mk_hightop_shaft',
  'mk_boot_shaft',
  'mk_flats',
];
export function hideShoes(P) {
  if (!P || !P.meshes) return;
  const off = !!P.wearFeet;
  if (off && P.wearJeans != null && P.wearJeans !== jeansOn(P)) {
    refit(P);
    return;
  } // skirt <-> jeans: other boot shaft
  const tuck = off && P.wearTuck && jeansOn(P),
    cf = P.meshes.body_jeans_cuffs;
  if (cf) {
    if (tuck) {
      if (cf.userData.wearShown == null) cf.userData.wearShown = cf.visible;
      cf.visible = false;
    } else if (cf.userData.wearShown != null) {
      cf.visible = cf.userData.wearShown;
      cf.userData.wearShown = null;
    }
  }
  for (const n of SHOE_MESHES) {
    const m = P.meshes[n];
    if (!m) continue;
    if (off) {
      if (m.userData.wearShown == null) m.userData.wearShown = m.visible;
      m.visible = false;
    } else if (m.userData.wearShown != null) {
      m.visible = m.userData.wearShown;
      m.userData.wearShown = null;
    }
  }
  for (const o of P.outl || [])
    if (o.userData.src === cf || SHOE_MESHES.some(n => P.meshes[n] === o.userData.src))
      o.visible = o.userData.src.visible;
  jeansTuck(P, tuck ? P.wearTuck : 0);
}
// tall boots: the jeans legs are pulled in tight below the boot top (jeans tucked in), so the boots can hug the leg and stay apart
const LEGE = [
  [0.06, 0.0442, 0.0022, 0.0149, 0.0146],
  [0.09, 0.0482, 0.0051, 0.0209, 0.0216],
  [0.12, 0.0454, 0.0028, 0.0234, 0.0231],
  [0.15, 0.0438, 0, 0.0255, 0.0256],
  [0.18, 0.042, -0.002, 0.0256, 0.0258],
];
function legE(y) {
  const L = LEGE;
  if (y <= L[0][0]) return L[0];
  for (let i = 1; i < L.length; i++)
    if (y <= L[i][0]) {
      const a = L[i - 1],
        b = L[i],
        t = (y - a[0]) / (b[0] - a[0]);
      return a.map((v, k) => v + (b[k] - v) * t);
    }
  return L[L.length - 1];
}
function legShape(P, m, n, src) {
  // baggy jeans / flare leggings: legs pushed out (or in) from the leg's own centre line
  const c = CFG[P.wearLeg] || {},
    kind = c.baggy ? 'b' : c.flare ? 'f' : '';
  if (!kind) return src;
  if (m.userData.legKey === kind) return m.userData.legGeo;
  const g = P.own(src.clone()),
    M = rootM(P, m),
    Mi = M.clone().invert(),
    p = g.attributes.position,
    v = new T.Vector3(),
    P2 = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(M);
    const y = v.y,
      e = legE(Math.max(0.06, Math.min(0.18, y))),
      s = v.x < -0.0028 ? -1 : 1;
    const cx = s * (e[1] + 0.0028 + (y > 0.18 ? (y - 0.18) * 0.05 : 0)) - 0.0028,
      cz = -e[2],
      dx = v.x - cx,
      dz = v.z - cz,
      L = Math.hypot(dx, dz) || 1;
    let d =
      kind === 'b'
        ? (0.005 + 0.013 * (1 - sm(0.09, 0.34, y))) * (1 - sm(0.33, 0.395, y))
        : -0.002 * sm(0.12, 0.16, y) * (1 - sm(0.2, 0.25, y)) + 0.021 * Math.pow(1 - sm(0.075, 0.2, y), 1.4);
    if (kind === 'b' && y < 0.085) d += 0.004;
    const out = s * dx < 0 ? (kind === 'b' ? 0.55 : 0.8) : 1;
    d *= out; // less toward the other leg
    v.x += (dx / L) * d;
    v.z += (dz / L) * d;
    v.applyMatrix4(Mi);
    P2[3 * i] = v.x;
    P2[3 * i + 1] = v.y;
    P2[3 * i + 2] = v.z;
  }
  g.setAttribute('position', new T.BufferAttribute(P2, 3));
  g.computeVertexNormals();
  m.userData.legKey = kind;
  m.userData.legGeo = g;
  return g;
}
function jeansTuck(P, top) {
  for (const n of ['body_jeans', 'body_jeans_seams', 'body_jeans_pockets', 'body_jeans_cuffs']) {
    const m = P.meshes[n];
    if (!m) continue;
    const src = m.userData.wearSrc || m.geometry;
    m.userData.wearSrc = src;
    const base = legShape(P, m, n, src),
      key =
        (m.userData.legKey && CFG[P.wearLeg] && (CFG[P.wearLeg].baggy || CFG[P.wearLeg].flare)
          ? m.userData.legKey
          : '') +
        '|' +
        (n === 'body_jeans' || n === 'body_jeans_seams' ? top : 0);
    if (m.userData.tuckKey === key) continue;
    m.userData.tuckKey = key;
    let g = base;
    if (top && (n === 'body_jeans' || n === 'body_jeans_seams')) {
      g = P.own(base.clone());
      const M = rootM(P, m),
        Mi = M.clone().invert(),
        p = g.attributes.position,
        slim = src.attributes.position,
        v = new T.Vector3();
      for (let i = 0; i < p.count; i++) {
        // wide legs reach past the middle: the slim cut says which leg the cloth belongs to
        const s = v.fromBufferAttribute(slim, i).applyMatrix4(M).x < -0.0028 ? -1 : 1;
        v.fromBufferAttribute(p, i).applyMatrix4(M);
        const w = 1 - sm(top - 0.012, top + 0.02, v.y);
        if (w <= 0) continue;
        const e = legE(Math.max(0.06, v.y)),
          cx = s * (e[1] + 0.0028) - 0.0028,
          cz = -e[2],
          dx = v.x - cx,
          dz = v.z - cz,
          L = Math.hypot(dx, dz);
        if (L < 1e-6) continue;
        const ux = dx / L,
          uz = dz / L,
          re = 1 / Math.sqrt((ux / e[3]) ** 2 + (uz / e[4]) ** 2) + (n === 'body_jeans' ? 0.003 : 0.0035);
        if (L > re) {
          const k = 1 - (1 - re / L) * w;
          v.x = cx + dx * k;
          v.z = cz + dz * k;
          v.applyMatrix4(Mi);
          p.setXYZ(i, v.x, v.y, v.z);
        }
      }
      p.needsUpdate = true;
      g.computeVertexNormals();
    }
    P.root.traverse(o => {
      if (o.isMesh && (o === m || o.userData.src === m)) o.geometry = g;
    });
  }
}
function feetItem(P, it, parts) {
  const R = P.wearRest,
    J = jeansOn(P);
  for (const part of parts) {
    const tg = /(shaft|rim|tab|_st[a-c])([SJK])[LR]$/.exec(part.name);
    if (tg && (tg[2] !== 'S') !== J) continue;
    const side = /R$/.test(part.name) ? 'R' : 'L',
      bn = (/shaft|_top|_rim|_st|_q\d|cuff|tab/.test(part.name) ? 'shin' : 'foot') + side;
    const bone = P.bones[bn],
      BM = R.bone[bn];
    if (!bone || !BM) continue;
    const inv = BM.clone().invert();
    let mat = part.mat;
    if (it.color && /_main$/.test(mat.name || '')) {
      mat = mat.clone();
      mat.color.set(it.color);
    } else if (it.color && /_shade$/.test(mat.name || '')) {
      mat = mat.clone();
      mat.color.set(it.color).multiplyScalar(0.55);
    }
    const lite = CFG[it.id].lite && /lite_(glow|dot)/.test(mat.name || '');
    if (lite) mat = liteMat(P, mat);
    const mm = new T.Mesh(part.geo, mat);
    mm.matrixAutoUpdate = false;
    mm.matrix.copy(inv);
    mm.frustumCulled = false;
    bone.add(mm);
    P.wearObjs.push(mm);
    if (lite && /lite_led[LR]$/.test(part.name)) mm.onBeforeRender = () => liteTick(P, bone);
    if (!(mat.emissiveIntensity > 1)) {
      const o = new T.Mesh(part.geo, outline(0.0018));
      o.matrixAutoUpdate = false;
      o.matrix.copy(inv);
      o.frustumCulled = false;
      bone.add(o);
      P.wearObjs.push(o);
    }
  }
}
// light-up sneakers: the soles change colour as the feet move (walk, run, jump) and flash brighter on each step
function liteState(P) {
  return P.wearLite || (P.wearLite = { hue: 0.53, boost: 0, mats: {}, last: new Map(), v: new T.Vector3() });
}
function liteMat(P, m) {
  const L = liteState(P),
    k = m.name;
  if (!L.mats[k]) {
    const c = m.clone();
    c.userData.base = m.emissiveIntensity || 1;
    L.mats[k] = c;
    liteSet(P);
  }
  return L.mats[k];
}
function liteSet(P) {
  const L = P.wearLite;
  if (!L) return;
  for (const k in L.mats) {
    const m = L.mats[k],
      dot = /dot/.test(k);
    m.emissive.setHSL(L.hue % 1, 1, dot ? 0.62 : 0.5);
    m.color.setHSL(L.hue % 1, 1, dot ? 0.6 : 0.45);
    m.emissiveIntensity = m.userData.base * (1 + 1.6 * L.boost);
  }
}
function liteTick(P, bone) {
  const L = liteState(P),
    v = L.v;
  bone.getWorldPosition(v);
  const o = L.last.get(bone);
  if (o) {
    const d = Math.min(0.2, v.distanceTo(o));
    L.hue += d * 1.1;
    L.boost = Math.min(1, L.boost * 0.93 + d * 30);
    o.copy(v);
  } else L.last.set(bone, v.clone());
  liteSet(P);
}
export function liteHue(P, h) {
  const L = liteState(P);
  L.hue = h;
  liteSet(P);
}
// outfits (w-body): gn3d swaps the top (sweater / hoodie / tee) and colour; here: add-on parts on the chest, cloth pattern, puffy quilting
function bodyItem(P, it, parts) {
  const R = P.wearRest;
  for (const part of parts) {
    const bn = /^hip_/.test(part.name) ? 'hips' : 'chest',
      bone = P.bones[bn],
      BM = R.bone[bn];
    if (!bone || !BM) continue;
    const inv = BM.clone().invert();
    let mat = part.mat;
    if (it.color && /_main$/.test(mat.name || '')) {
      mat = mat.clone();
      mat.color.set(it.color);
    } else if (it.color && /_shade$/.test(mat.name || '')) {
      mat = mat.clone();
      mat.color.set(it.color).multiplyScalar(0.55);
    }
    const mm = new T.Mesh(part.geo, mat);
    mm.matrixAutoUpdate = false;
    mm.matrix.copy(inv);
    mm.frustumCulled = false;
    bone.add(mm);
    P.wearObjs.push(mm);
    if (/stitch/.test(part.name || '')) continue;
    const o = new T.Mesh(part.geo, outline(0.0016));
    o.matrixAutoUpdate = false;
    o.matrix.copy(inv);
    o.frustumCulled = false;
    bone.add(o);
    P.wearObjs.push(o);
  }
}
const TOPM = /^MAT-(body_hoodie2?|body_hoodie_line|mk_rib)$/,
  LEGM = /^MAT-body_jeans$/;
const PAT = {
  knit: `float rib=.93+.07*sin(q.x*900.); c*=rib; float y=q.y; float d=abs(fract(q.x*26.)-.5)*2.; float band=step(abs(y-.53),.028)*step(abs(y-.53)/.028,1.-d);
    float ln=step(abs(y-.493),.0025)+step(abs(y-.567),.0025); vec2 g=fract(vec2(q.x*38.,(y-(y>.53?.605:.455))*38.+.5))-.5; float dots=step(length(g),.2)*(step(abs(y-.455),.012)+step(abs(y-.605),.012));
    c=mix(c,vec3(.97,.95,.92),clamp(band+ln+dots,0.,1.));`,
  plaid: `float u=q.x, v=q.y; float a=step(fract(u*28.),.3), b=step(fract(v*28.),.3); c*=1.-.16*(a+b); c=mix(c,vec3(1.),.10*a*b);
    float w=step(abs(fract(u*28.)-.65),.025)+step(abs(fract(v*28.)-.65),.025); c=mix(c,vec3(.98),clamp(w,0.,1.)*.55);`,
  denim: `float tw=.9+.1*sin((q.x+q.y)*1400.); float n=fract(sin(dot(floor(q.xy*900.),vec2(12.9898,78.233)))*43758.5453); c*=tw*(.94+.08*n);`,
  quilt: `float ch=fract(q.y*13.); float ln=1.-smoothstep(0.,.09,ch)+smoothstep(.91,1.,ch); c*=1.-.42*clamp(ln,0.,1.); c*=.9+.12*sin(3.1416*ch);`,
  web: `vec2 d=vec2(q.x+.003,q.y-.535); float r=length(d)+1e-4; float a=atan(d.y,d.x); float f=fract(a*2.2282);
    float sp=min(f,1.-f)*.4488*r; float rr=r/(1.-.16*sin(3.1416*f)); float g=fract(rr/.03); float rg=min(g,1.-g)*.03;
    float ln=(1.-step(.0013,sp))+(1.-step(.0012,rg))*step(.012,r);
    float arm=step(.104,abs(q.x)); float blue=max((1.-arm)*step(.068,abs(d.x))*step(q.y,.6), arm*step(q.z,.006));
    c=mix(c,vec3(.02,.07,.40),blue); c=mix(c,vec3(.015),clamp(ln,0.,1.)*(1.-blue)*.9);`,
  sparkle: `vec3 g=floor(q*420.); float n=fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5453); float sp=step(.93,n); float sh=fract(sin(dot(g,vec3(4.1,9.7,3.3)))*9187.13);
    c*=.92+.1*sin(q.y*180.); c=mix(c,vec3(1.,.95,.98),sp*(.55+.45*sh));`,
  pleat: `float a=atan(q.x+.003,q.z-.01); float f=fract(a*3.8197); float sh=mix(.55,1.12,smoothstep(0.,.8,f))*(1.-.45*smoothstep(.8,1.,f));
    float u=a*.06, v=q.y; float t1=step(abs(fract(u*28.)-.5),.04), t2=step(abs(fract(v*30.)-.5),.04); float t3=step(abs(fract(u*28.+.25)-.5),.012)+step(abs(fract(v*30.+.25)-.5),.012);
    c=mix(c,c*.6,.5*clamp(t1+t2,0.,1.)); c=mix(c,vec3(.75,.12,.15),clamp(t3,0.,1.)*.8); c*=sh;`,
  tights: `float L=step(q.y,.315)*step(abs(q.x+.003),.092); float sh=.75+.5*pow(abs(sin(atan(q.x,q.z)*2.)),6.); c=mix(c,vec3(.028,.028,.034)*sh,L);`,
  legging: `c*=.9+.12*pow(abs(sin(atan(q.x,q.z)*2.)),8.);`,
  leather: `float n=fract(sin(dot(floor(q.xy*620.),vec2(12.9898,78.233)))*43758.5453); c*=.95+.05*n;`,
  /* pl = soft edge: 1 inside, 0 outside */
  stripes: `float y=fract(q.y*21.+.1), w=max(fwidth(q.y*21.),.02); float s=smoothstep(.5-w,.5+w,y)-smoothstep(1.-w,1.,y); float ar=step(.104,abs(q.x)); c=mix(c,vec3(.975,.955,.92),s);`,
  tiedye: `vec2 d=vec2(q.x+.003,q.y-.50); float r=length(d)*(1.+.12*sin(atan(d.y,d.x)*5.)); float a=atan(d.y,d.x)+r*26.; float f=fract(a/6.2832*2.+.12*sin(r*140.)+.05*sin(q.x*310.)*sin(q.y*270.));
    f=clamp(f,0.,.9999); vec3 k1=c, k2=vec3(1.,.80,.36), k3=vec3(.30,.78,.80), k4=vec3(.60,.42,.92); float g=f*4.; vec3 t=g<1.?mix(k1,k2,smoothstep(.55,1.,g)):g<2.?mix(k2,k3,smoothstep(.55,1.,g-1.)):g<3.?mix(k3,k4,smoothstep(.55,1.,g-2.)):mix(k4,k1,smoothstep(.55,1.,g-3.));
    c=mix(vec3(.98,.96,.95),t,.86); c=mix(c,vec3(1.,.97,.95),.75*smoothstep(.016,.004,r));`,
  hearts: `vec2 g=vec2(atan(q.x+.003,q.z-.026)*1.9099+.5,(q.y-.02)*25.); float ro=floor(g.y); g.x+=.5*mod(ro,2.); vec2 p=fract(g)-.5; p*=2.6; p.y+=.12; float x=abs(p.x), e=p.y-.62*sqrt(max(x,0.))*.9; float d=x*x+e*e*1.25; float w=fwidth(g.y)*2.6+.02; float h=1.-smoothstep(.42-w,.42+w,d); c*=.94+.06*sin(q.x*900.); c=mix(c,vec3(.985,.955,.94),h*step(9.9,ro)*step(ro,13.1));`,
  heartsSl: `float ar=abs(q.x+.003); vec2 g=vec2(atan(ar-.09-.35*(.5-q.y),q.z-.006)*.9549,(q.y-.02-.2*(ar-.12))*25.); float ro=floor(g.y); g.x+=.5*mod(ro,2.); vec2 p=fract(g)-.5; p*=2.6; p.y+=.12; float x=abs(p.x), e=p.y-.62*sqrt(max(x,0.))*.9; float d=x*x+e*e*1.25; float w=fwidth(g.y)*2.6+.02; float h=1.-smoothstep(.42-w,.42+w,d); c*=.94+.06*sin(q.x*900.); c=mix(c,vec3(.985,.955,.94),h*step(8.9,ro)*step(ro,14.1));`,
  heartsCf: `c*=.94+.06*sin(q.x*900.);`,
  dots: `vec2 g=vec2(atan(q.x+.003,q.z-.01)*4.775,q.y*42.); if(q.y>.392) g=vec2(atan(q.x+.003,q.z-.005)*3.342,q.y*42.); float ro=floor(g.y); g.x+=.5*mod(ro,2.); vec2 p=fract(g)-.5; float d=length(p), w=fwidth(g.y)+.01; c=mix(c,vec3(.99,.97,.94),1.-smoothstep(.25-w,.25+w,d)); float b=step(abs(q.y-.394),.0075); c=mix(c,vec3(.05,.03,.04),b);`,
  flowers: `vec2 g=vec2(atan(q.x+.003,q.z-.01)*3.183,q.y*28.); if(q.y>.392) g=vec2(atan(q.x+.003,q.z-.005)*2.228,q.y*28.); vec2 cl=floor(g); vec2 rn=fract(sin(vec2(dot(cl,vec2(12.9,78.2)),dot(cl,vec2(39.3,11.1))))*43758.5); vec2 p=fract(g)-.5-(rn-.5)*.24; float r=length(p), an=atan(p.y,p.x)+rn.x*6.; float w=fwidth(r)+.01;
    float R=(.30+.09*rn.y)*(.72+.28*abs(cos(an*2.5))); float fl=1.-smoothstep(R-w,R+w,r); vec3 fc=rn.x<.45?vec3(1.,.98,.95):rn.x<.75?vec3(1.,.62,.76):vec3(1.,.86,.45); vec2 l=p-vec2(.30,-.27); float lf=1.-smoothstep(.0,.04,length(l*vec2(1.,2.1)*mat2(.8,.6,-.6,.8))-.11); c=mix(c,vec3(.30,.60,.36),lf); c=mix(c,fc,fl); c=mix(c,vec3(.98,.70,.18),1.-smoothstep(.085-w,.085+w,r));
    float b=step(abs(q.y-.394),.0065); c=mix(c,vec3(1.,.97,.94),b);`,
  varsity: `float s1=step(abs(q.y-.374),.0030)+step(abs(q.y-.362),.0018); c=mix(c,vec3(.97,.94,.87),clamp(s1,0.,1.));` /* every piece its own colour */,
  varsitySl: `float d=abs(q.x+.003)-.061-.365*(q.y-.50); float w=fwidth(d); c=mix(c,vec3(.97,.94,.87),smoothstep(-w,w,d));`,
  varsityCf: `float d=abs(q.y-.372-.2*(abs(q.x+.003)-.14)); float w=fwidth(d); c=mix(c,vec3(.97,.94,.87),1.-smoothstep(.0045-w,.0045+w,d));`,
  soccer: `float ar=abs(q.x+.003)-max(0.,q.y-.495)*.9; float w=.0008; float sd=smoothstep(.062-w,.062+w,ar); c=mix(c,c*.72,sd); float pin=fract(q.x*62.); c*=1.-.07*step(.5,pin)*(1.-sd); float hem=step(q.y,.374); float st=smoothstep(.0014,.0006,abs(ar-.0615)); c=mix(c,vec3(.99,.98,.97),clamp(hem+st,0.,1.));`,
  soccerSl: `float ar=abs(q.x+.003); c*=1.-.07*step(.5,fract(q.x*62.)); float d=q.y-.509-.33*(ar-.055); float w=fwidth(d); c=mix(c,vec3(.99,.98,.97),1.-smoothstep(.0065-w,.0065+w,d));`,
  undies: `float U=step(.258,q.y)*step(q.y,.42)*step(abs(q.x+.003),.092); c=mix(c,vec3(.11,.11,.14),U);`,
  long: `float U=step(.17,q.y)*step(q.y,.42)*step(abs(q.x+.003),.092); c=mix(c,uSkirt,U);` /* seated, a thigh comes close to the cloth of a long skirt */,
  mjean: `float a=atan(q.x+.003,q.z-.01);float tw=.9+.1*sin((q.x+q.y)*1400.); float n=fract(sin(dot(floor(q.xy*900.),vec2(12.9898,78.233)))*43758.5453); c*=tw*(.94+.08*n);
    float hy=smoothstep(.312,.302,q.y); float fr=fract(sin(dot(floor(vec2(a*90.,q.y*700.)),vec2(12.9,78.2)))*43758.5); c=mix(c,min(c*1.7+.12,vec3(1.)),hy*(.45+.55*fr));
    float wb=step(.371,q.y); c=mix(c,c*.86,wb); float st=step(abs(q.y-.3715),.0007)*step(.42,fract(a*44.));
    float fly=step(abs(a-.07),.006)*step(.33,q.y)*step(q.y,.371)*step(.42,fract(q.y*170.)); float flyc=step(abs(length(vec2((a-.0)*.06,q.y-.333))-.0042),.0006)*step(q.y,.333)*step(0.,a);
    float pk=0.; for(int s=0;s<2;s++){ float sg=s==0?1.:-1.; float aa=a*sg; float cy=.371-.026*smoothstep(.32,1.05,aa); float sc=step(abs(q.y-cy),.0008)*step(.32,aa)*step(aa,1.05)*step(.42,fract(aa*40.));
      float bk=abs(aa)-2.45; float px=bk*.07, py=q.y-.345; float bx=step(abs(px),.0125)*step(abs(py),.0135); float be=bx*(1.-step(abs(px),.011)*step(abs(py),.012))*step(.42,fract((aa+q.y*9.)*40.));
      float vb=step(abs(abs(px)*.6+py),.0007)*step(py,.0)*step(-.0135,py)*step(abs(px),.0125); pk+=sc+be+vb; }
    float rv=0.;
    c=mix(c,vec3(.93,.66,.26),clamp(st+fly+flyc+pk,0.,1.)*.9); c=mix(c,vec3(.78,.62,.32),clamp(rv,0.,1.));
    float bt=step(length(vec2(a*.07,q.y-.379)),.0024); c=mix(c,vec3(.72,.73,.76),bt);`,
  mlace: `float a=atan(q.x+.003,q.z-.01);
    vec3 lin=c*.58+vec3(.06,.03,.04); vec2 uv=vec2(a*7.,q.y*58.); vec2 cl=floor(uv); vec2 p=fract(uv)-.5; p.x+=.5*step(.5,fract(cl.y*.5))-.25;
    float r=length(p), an=atan(p.y,p.x); float flower=smoothstep(.2,.17,r*(1.+.35*cos(5.*an))); float hole=smoothstep(.07,.05,r); float mesh=step(.82,max(abs(sin(uv.x*9.42)),abs(sin(uv.y*9.42))));
    float lace=clamp(flower-hole+mesh*.6,0.,1.); float band=smoothstep(.318,.312,q.y); float eye=step(length(vec2(fract(a*13./6.2832*6.2832/6.2832*1.)-.5,(q.y-.306)*60.)),.22)*band;
    c=mix(lin,c,lace); c=mix(c,lin,eye); float wb=step(.372,q.y); c=mix(c,c*.92,wb);`,
  mten: `float a=atan(q.x+.003,q.z-.01);float pf=fract(a*3.8197); c*=mix(.62,1.1,smoothstep(0.,.8,pf))*(1.-.4*smoothstep(.8,1.,pf));float s2=step(abs(q.y-.305),.0026)+step(abs(q.y-.314),.0026); c=mix(c,vec3(.12,.18,.42),clamp(s2,0.,1.));`,
  mlea: `float a=atan(q.x+.003,q.z-.01);c*=.9+.14*pow(abs(sin(a*2.)),6.); float zp=step(abs(a),.014)*step(.33,q.y); float tth=step(.5,fract(q.y*260.)); c=mix(c,mix(vec3(.62,.48,.18),vec3(.95,.8,.4),tth),zp);
    float st=(step(abs(q.y-.312),.0007)+step(abs(q.y-.378),.0007))*step(.45,fract(a*50.)); c=mix(c,vec3(.45),st*.8); float rg=step(abs(length(vec2(a*.07,q.y-.333))-.0032),.0009); c=mix(c,vec3(.85,.72,.35),rg);`,
  mwrap: `float a=atan(q.x+.003,q.z-.01);float e=(a-.15)-(.38-q.y)*14.; float edge=smoothstep(.0,.12,e); c*=mix(1.,.8,1.-edge); float ln=step(abs(e),.045); c=mix(c,c*.45,ln);
    float rf=step(abs(e+.08),.05)*(.8+.2*sin(q.y*900.)); c=mix(c,c*1.15,rf*.6); float wb=step(.372,q.y); c=mix(c,c*.9,wb);
    vec2 bp=vec2((a-1.0)*.07,q.y-.366); float tie=step(length(bp),.004)+step(length(vec2(abs(bp.x)-.008,bp.y*1.4)),.0055); float tl=step(abs((a-1.15)*.07-(q.y-.37)*.25),.0016)*step(q.y,.37)*step(.335,q.y); c=mix(c,c*.78,clamp(tie+tl,0.,1.));`,
  mcargo: `float a=atan(q.x+.003,q.z-.01);float tw=.92+.08*sin((q.x-q.y)*1600.); c*=tw; float wb=step(.371,q.y); c=mix(c,c*.86,wb);
    float pk=0., fl=0., bt=0.; for(int s=0;s<2;s++){ float sa=s==0?1.05:-1.05; float px=(a-sa)*.07, py=q.y-.335; float box=step(abs(px),.016)*step(abs(py),.017);
      float ed=box*(1.-step(abs(px),.0145)*step(abs(py),.0155)); pk+=ed; fl+=step(abs(px),.017)*step(abs(py-.012),.0055); bt+=step(length(vec2(px,py-.009)),.0022); }
    c=mix(c,c*.72,clamp(pk,0.,1.)); c=mix(c,c*1.08,clamp(fl,0.,1.)); c=mix(c,c*.6,clamp(fl,0.,1.)*step(.0047,abs(q.y-.335-.012))); c=mix(c,vec3(.25,.22,.18),clamp(bt,0.,1.));
    float st=step(abs(q.y-.3715),.0007)*step(.42,fract(a*44.)); c=mix(c,c*.6,st);`,
  mtier: `float a=atan(q.x+.003,q.z-.01);float tr=fract((.392-q.y)/((.392-.25)*.62/3.)); c*=.62+.38*smoothstep(0.,.3,tr); c*=1.-.12*smoothstep(.9,1.,tr); c*=.97+.03*sin(a*36.); float lw=step(tr,.05)*step(.5,fract(a*45.)); c=mix(c,vec3(.98,.96,.97),lw*.7);`,
  mleo: `float a=atan(q.x+.003,q.z-.01);vec2 uv=vec2(a*3.4,q.y*36.); vec2 cl=floor(uv); vec2 o=vec2(fract(sin(dot(cl,vec2(12.9,78.2)))*43758.5),fract(sin(dot(cl,vec2(39.3,11.1)))*24634.6))*.4-.2;
    vec2 p=fract(uv)-.5-o; float pa=atan(p.y,p.x); float d=length(p*vec2(1.,1.25))*(1.+.12*sin(pa*2.+cl.x*1.7)); float gap=step(.22,fract(pa*.477+o.x*3.));
    float ring=smoothstep(.29,.26,d)*smoothstep(.14,.18,d)*gap; float core=smoothstep(.18,.14,d); c=mix(c,c*.72,core); c=mix(c,vec3(.16,.11,.08),ring);`,
};
// the arm inside a sleeve wears the sleeve's color and pattern: a bent elbow shows a little of it
const COV = `{ float ar=abs(q.x+.003); float k=step(.40+.2*max(0.,ar-.10),q.y)*step(.384,q.y)*step(q.y,.60)*(1.-step(ar,.062)*step(.545,q.y)); vec3 skin=c; c=uCov; { SLEEVE } c=mix(skin,c,k); }`;
function patMat(m, key, M) {
  const c = m.clone();
  c.userData.patSrc = m;
  const [name, skirt] = key.split('#'),
    uS = skirt && { value: new T.Color(parseInt(skirt, 16)) };
  key = name;
  const cv = /^cov_([a-z]*)_([A-Za-z]*)_([0-9a-f]{6})$/.exec(key),
    uC = cv && { value: new T.Color(parseInt(cv[3], 16)) };
  if (cv) key = 'cov_' + cv[1] + '_' + cv[2];
  const code = cv ? (PAT[cv[1]] ? '{ ' + PAT[cv[1]] + ' }' : '') + COV.replace('SLEEVE', PAT[cv[2]] || '') : PAT[key];
  const uM = { value: M || new T.Matrix4() };
  if (key === 'leather') {
    c.roughness = 0.42;
    c.metalness = 0.06;
  }
  if (key === 'plaid' || key === 'denim') {
    c.roughness = 0.92;
    c.metalness = 0;
  }
  if (code) {
    c.onBeforeCompile = sh => {
      sh.uniforms.uPatM = uM;
      if (uC) sh.uniforms.uCov = uC;
      if (uS) sh.uniforms.uSkirt = uS;
      sh.vertexShader =
        'varying vec3 vPatPos;\nuniform mat4 uPatM;\n' +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvPatPos = (uPatM * vec4(position, 1.0)).xyz;',
        );
      sh.fragmentShader =
        'varying vec3 vPatPos;\n' +
        (uC ? 'uniform vec3 uCov;\n' : '') +
        (uS ? 'uniform vec3 uSkirt;\n' : '') +
        sh.fragmentShader.replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n{ vec3 q = vPatPos; vec3 c = diffuseColor.rgb; ' +
            code +
            ' diffuseColor.rgb = c; }',
        );
    };
    c.customProgramCacheKey = () => 'gnpat_' + key;
  }
  return c;
}
const SKM = /^MAT-mk_skirt$/,
  SKN = ['mk_skirt', 'mk_long_skirt', 'mk_dress_skirt', 'mk_dress_long_skirt'];
function outfitFx(P) {
  if (!P.meshes) return;
  const it = (P.wearItems || []).find(i => CFG[i.id] && CFG[i.id].body),
    c = it ? CFG[it.id] : null;
  const it2 = (P.wearItems || []).find(i => CFG[i.id] && CFG[i.id].leg),
    c2 = it2 ? CFG[it2.id] : null;
  P.wearLeg = it2 ? it2.id : '';
  for (const n in P.meshes) {
    const m = P.meshes[n],
      mat = m.material;
    if (!mat || Array.isArray(mat)) continue;
    const src = mat.userData.patSrc || mat,
      nm = m.userData.mat0 || src.name || '';
    let want = c && c.pat && (TOPM.test(nm) || (c.legs && c.legpat !== 0 && LEGM.test(nm))) ? c.pat : null;
    if (!want && SKM.test(nm)) want = c && c.skirtpat ? c.pat : (c2 && c2.skpat) || null;
    if (!want && nm === 'MAT-body_skin' && c2 && c2.tights) want = 'tights';
    if (
      !want &&
      nm === 'MAT-body_skin' &&
      ((c2 && c2.undies) || (c && c.undies) || SKN.some(k => P.meshes[k] && P.meshes[k].visible)) &&
      !(c && c.legs)
    )
      want = 'undies'; // shorts under minis
    const long =
      want === 'undies' && ['mk_long_skirt', 'mk_dress_long_skirt'].map(k => P.meshes[k]).find(k => k && k.visible);
    if (long) want = 'long';
    if (!want && LEGM.test(nm) && c2 && c2.jpat && !(c && c.legs)) want = c2.jpat;
    if (want === 'varsity' || want === 'soccer' || want === 'hearts')
      want = /_sleeves$/.test(n)
        ? want + 'Sl'
        : want !== 'soccer' && /cuffs|rib_collar/.test(n) && (want === 'hearts' || /cuffs/.test(n))
          ? want + 'Cf'
          : want;
    if (nm === 'MAT-body_skin') {
      const b = ['mk_sweater_body', 'body_hoodie']
          .map(k => P.meshes[k])
          .find(b => b && b.visible && b.material && b.material.color),
        sl = ['mk_crew_sleeves', 'body_sleeves'].some(k => P.meshes[k] && P.meshes[k].visible);
      if (b && sl) {
        const top = (c && c.pat) || '';
        want = ['cov', want || '', PAT[top + 'Sl'] ? top + 'Sl' : top, b.material.color.getHexString()].join('_');
      }
    }
    if (long) want += '#' + long.material.color.getHexString();
    if (want) {
      if (mat.userData.patKey !== want) {
        const pm = patMat(src, want, rootM(P, m));
        pm.userData.patKey = want;
        m.material = pm;
      }
    } else if (mat.userData.patSrc) m.material = src;
  }
  for (const n of ['body_jeans_seams', 'body_jeans_pockets', 'body_jeans_cuffs']) {
    const m = P.meshes[n];
    if (!m) continue;
    const hide = !!(
      ((c && c.legs && (n !== 'body_jeans_cuffs' || c.cuffs)) || (c2 && c2.hide && !(c && c.legs))) &&
      !(n === 'body_jeans_cuffs' && P.wearTuck)
    );
    if (hide) {
      if (m.userData.wearShownO == null) m.userData.wearShownO = m.visible;
      m.visible = false;
    } else if (m.userData.wearShownO != null) {
      m.visible = m.userData.wearShownO;
      m.userData.wearShownO = null;
    }
    for (const o of P.outl || []) if (o.userData.src === m) o.visible = m.visible;
  }
  puff(P, (c && c.push) || 0);
  SKX = c && c.skirt ? null : c2 && (c2.short || c2.hem || c2.tiers) ? c2 : null;
  skirtFlare(P, (c && c.skirt) || (c2 && c2.skirt) || 0, c && c.skirt ? 0 : (c2 && c2.pleats) || 0);
  jeansTuck(P, P.wearFeet && P.wearTuck && jeansOn(P) ? P.wearTuck : 0);
}
let SKX = null;
function skirtFlare(P, amt, pl) {
  // party dress / pleated skirt: the skirt stands out more toward the hem
  for (const n of ['mk_dress_skirt', 'mk_skirt', 'mk_dress_long_skirt']) {
    const m = P.meshes[n];
    if (!m) continue;
    const src = m.userData.flSrc || m.geometry;
    m.userData.flSrc = src;
    const X = n === 'mk_skirt' ? SKX : null,
      fk = amt + '/' + (pl || 0) + (X ? '/' + [X.short, X.hem, X.tiers] : '');
    if ((m.userData.flAmt || '0/0') === fk) continue;
    m.userData.flAmt = fk;
    let g = src;
    if (amt) {
      g = P.own(src.clone());
      const M = rootM(P, m),
        Mi = M.clone().invert(),
        p = g.attributes.position,
        w = new T.Vector3(),
        P2 = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        w.fromBufferAttribute(p, i).applyMatrix4(M);
        const t = sm(0.39, 0.25, w.y),
          dx = w.x + 0.003,
          dz = w.z - 0.012,
          L = Math.hypot(dx, dz) || 1,
          an = Math.atan2(dx, dz),
          fr = (((an * 3.8197) % 1) + 1) % 1,
          k =
            amt * t * (pl ? 1 : 1 + 0.08 * Math.sin(an * 9)) +
            (pl ? pl * (0.35 + 0.65 * sm(0.385, 0.3, w.y)) * (fr < 0.8 ? fr / 0.8 : (1 - fr) / 0.2) : 0);
        let k2 = k;
        if (X) {
          const y0 = w.y,
            hT = sm(0.31, 0.25, y0);
          if (X.tiers) {
            const tr = t * 3;
            k2 += X.tiers * (Math.floor(tr) + sm(0.15, 0.85, tr % 1));
          }
          if (X.short && y0 < 0.392) w.y = 0.392 - (0.392 - y0) * X.short;
          if (X.hem === 'fray') {
            const h = Math.sin(an * 211.7) * 43758.5;
            w.y += hT * 0.0035 * (h - Math.floor(h) - 0.5);
          } else if (X.hem === 'scallop') w.y += hT * 0.005 * (1 - Math.abs(Math.sin(an * 13)));
          else if (X.hem === 'wrap') w.y -= hT * 0.026 * Math.max(0, Math.cos(an - 0.55)) ** 2;
        }
        w.x += (dx / L) * k2;
        w.z += (dz / L) * k2 * 0.9;
        w.y += k2 * 0.25;
        w.applyMatrix4(Mi);
        P2[3 * i] = w.x;
        P2[3 * i + 1] = w.y;
        P2[3 * i + 2] = w.z;
      }
      g.setAttribute('position', new T.BufferAttribute(P2, 3));
      g.computeVertexNormals();
    }
    P.root.traverse(o => {
      if (o.isMesh && (o === m || o.userData.src === m)) o.geometry = g;
    });
  }
}
function puff(P, amt) {
  // puffer: the top swells out between the quilting lines
  for (const n of ['body_hoodie', 'body_hood', 'body_sleeves', 'body_pocket', 'body_pocket_line', 'body_cords']) {
    const m = P.meshes[n];
    if (!m) continue;
    const src = m.userData.puffSrc || m.geometry;
    m.userData.puffSrc = src;
    if ((m.userData.puffAmt || 0) === amt) continue;
    m.userData.puffAmt = amt;
    let g = src;
    if (amt) {
      g = P.own(src.clone());
      if (!g.attributes.normal) g.computeVertexNormals();
      const M = rootM(P, m),
        p = g.attributes.position,
        nn = g.attributes.normal,
        w = new T.Vector3();
      const Mi = M.clone().invert(),
        NM = new T.Matrix3().getNormalMatrix(M),
        q = new T.Vector3();
      const P2 = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        w.fromBufferAttribute(p, i).applyMatrix4(M);
        q.fromBufferAttribute(nn, i).applyMatrix3(NM).normalize();
        const ch = (((w.y * 13) % 1) + 1) % 1,
          f = 0.35 + 0.65 * Math.sin(Math.PI * ch);
        const k = amt * (n === 'body_hood' ? 0.6 : 1) * f;
        w.addScaledVector(q, k).applyMatrix4(Mi);
        P2[3 * i] = w.x;
        P2[3 * i + 1] = w.y;
        P2[3 * i + 2] = w.z;
      }
      g.setAttribute('position', new T.BufferAttribute(P2, 3));
      g.computeVertexNormals();
    }
    P.root.traverse(o => {
      if (o.isMesh && (o === m || o.userData.src === m)) o.geometry = g;
    });
  }
}
// hoods and puffer coats stand further out, so hair keeps more distance (hairBody in gn3d.js)
const hoodOn = P => !!(P.meshes && P.meshes.body_hood && P.meshes.body_hood.visible);
function hairRoom(P) {
  if (P.hairB) P.hairB.thick.value = hoodOn(P) ? 0.012 : 0;
}
const thickTop = P => ['body_hoodie', 'mk_sweater_body'].some(k => P.meshes && P.meshes[k] && P.meshes[k].visible);
/* things round the neck come in shapes for a thin top (T), a knitted neck (K) and a hood (H) */
const topShape = (P, parts) => {
  const has = l => parts.some(q => q.name.startsWith('nk' + l + '_'));
  return hoodOn(P) && has('H') ? 'H' : thickTop(P) && has('K') ? 'K' : 'T';
};
const topKey = P => (thickTop(P) ? 1 : 0) + (hoodOn(P) ? 2 : 0);
export function afterLook(P) {
  hairRoom(P);
  if (P.wearLoaded && P.wearHood !== hoodOn(P) && P.wearItems.some(it => CFG[it.id].onBack)) return refit(P);
  if (P.wearLoaded && P.wearTop !== topKey(P) && P.wearItems.some(it => /necklace|locket|bow_tie|bandana/.test(it.id)))
    return refit(P);
  if (P.wearFeet) hideShoes(P);
  outfitFx(P);
}
// a puffer coat is thicker than the hoodie its neck pieces were made for: a scarf or a necklace lies on top of it
const OVER_PUFFER = { bandana: 0.016, cozy_scarf: 0.032, heart_locket: 0.013, pearl_necklace: 0.018 };
function overPuffer(geo, out) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      r = Math.hypot(x, z) || 1;
    p.setX(i, x + (x / r) * out);
    p.setZ(i, z + (z / r) * out);
  }
  p.needsUpdate = true;
}
// public: put items on a person (call right after G.make), re-fits by itself when the hair changes
/* true when every piece is there */
export function preload(items) {
  const ids = (items || []).filter(it => CFG[it.id]).map(it => it.id);
  return Promise.all(ids.map(loadItem)).then(() => !ids.some(id => MISSED.has(id)));
}
export function wear(P, items) {
  if (!REF) return Promise.resolve(P);
  captureRest(P);
  items = (items || []).filter(it => CFG[it.id]);
  P.wearItems = items;
  P.onHair = () => refit(P);
  if (items.every(it => READY.has(it.id) && !MISSED.has(it.id))) {
    P.wearLoaded = items.map(it => READY.get(it.id));
    refit(P);
    return Promise.resolve(P);
  }
  return preload(items).then(() => {
    if (P.wearItems !== items) return P;
    P.wearLoaded = items.map(it => READY.get(it.id));
    refit(P);
    return P;
  });
}
/*
 * how a style hangs behind the back, for items worn there: 'none' (short hair), 'thin' (a braid or a
 * ponytail) or 'wide' (hair over the whole back). tilt = how much wings lean back to clear the head's hair
 */
function backHair(P) {
  const pts = hairPts(P, 1),
    x = [],
    lean = [];
  for (let i = 0; i < pts.length; i += 3) {
    const y = pts[i + 1],
      z = pts[i + 2];
    if (y > 0.42 && y < 0.58 && z < -0.05) x.push(Math.abs(pts[i] + 0.003));
    if (y > 0.6 && y < 0.76 && z < -0.07 && Math.abs(pts[i]) < 0.26) lean.push([z, y - WING.y]);
  }
  x.sort((a, b) => a - b);
  const kind = x.length < 12 ? 'none' : x[Math.floor(x.length * 0.9)] > 0.085 ? 'wide' : 'thin',
    from = kind === 'wide' ? WING.z : WING.bob,
    need = lean.map(([z, up]) => (from - z) / up).sort((a, b) => a - b);
  return { kind, tilt: Math.max(0, Math.min(0.7, need.length > 40 ? need[Math.floor(need.length * 0.85)] : 0)) };
}
const WING = { z: -0.125, y: 0.5, bob: -0.052 }, // wings worn over long hair: how far back, and from which height they lean
  PACK = { z: -0.095, y: 0.57, tilt: 1.2 }; // a backpack worn over long hair
// moves an item worn on the back outside the hair, and tells the hair how much room it has (see hairBody in gn3d.js)
function wearOnBack(P, parts, id) {
  const hood = hoodOn(P),
    U = P.hairB,
    B = backHair(P),
    set = (a, b) => {
      if (!U) return;
      U.back.value.set(...a);
      U.area.value.set(...b);
    };
  if (id === 'hero_cape') {
    // all hair that reaches the cape falls over it, never through it
    if (B.kind !== 'none') set([hood ? -0.235 : -0.222, 0, -0.18, 3], [0.2, 0.6, 0.7, 0]);
    return null;
  }
  if (id === 'guitar_back') {
    // on long hair the guitar lies on top of it; a braid or a ponytail lies on the guitar
    if (B.kind === 'thin') set([-0.146, 9, 0, 3], [0.088, 0.6, 0.69, 0]);
    if (B.kind === 'wide') set([-0.092, 9, 0, 1], [0.3, 0.64, 0.74, 0.04]);
    return null;
  }
  if (/wings/.test(id)) {
    if (B.kind === 'thin' || (B.kind === 'none' && B.tilt < 0.1)) return null;
    let front = -9;
    for (const q of parts) {
      const p = q.geo.attributes.position;
      for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) > 0.03) front = Math.max(front, p.getZ(i));
    }
    const from = B.kind === 'wide' ? WING.z : WING.bob; // a bob only reaches the top of the wings: they lean back a little
    if (B.kind === 'wide') set([from, WING.y, B.tilt, 2], [0.3, 0.76, 0.84, 0]);
    return (x, y, z) => z - front + from - 0.004 - Math.max(0, y - WING.y) * B.tilt;
  }
  const pull = hood ? 0.02 : 0.042,
    snug = (x, y, z) => (z < -0.083 ? z + pull : z);
  if (B.kind === 'thin') set([-0.152 + pull, 9, 0, 3], [0.088, 0.6, 0.69, 0]);
  if (B.kind !== 'wide') return snug;
  const z0 = PACK.z - (hood ? 0.012 : 0);
  set([z0, PACK.y, PACK.tilt, 1], [0.3, 0.64, 0.74, 0.04]);
  return (x, y, z) => snug(x, y, z) + (z0 + 0.041) * sm(-0.02, -0.06, z);
}
const BNB = [0.038, 0.012],
  HPB = 0.02,
  LIFT = { whiteBun: 0.012, zepBratzCurls: 0.007, zepBratzCurlsS: 0.005 };
export function mapOf(P) {
  captureRest(P);
  return radiusMap(hairPts(P));
}
export function refit(P) {
  const R = P.wearRest;
  hairRoom(P);
  if (!P.wearLoaded) return;
  P.root.updateMatrixWorld(true);
  for (const o of P.wearObjs || []) o.removeFromParent();
  P.wearObjs = [];
  let cur_ = null,
    D_ = null;
  const curF = () => cur_ || (cur_ = radiusMap(hairPts(P))),
    DF = () => D_ || (D_ = deltaMap(curF()));
  const fx = { clip: [] };
  if (P.hairB) {
    P.hairB.back.value.set(0, 0, 0, 0);
    P.hairB.area.value.set(0, 0, 0, 0);
  }
  P.wearFeet = P.wearItems.some(it => CFG[it.id] && CFG[it.id].feet);
  P.wearJeans = jeansOn(P);
  P.wearTop = topKey(P);
  P.wearHood = hoodOn(P);
  P.wearTuck = Math.max(0, ...P.wearItems.map(it => (CFG[it.id] && CFG[it.id].tuck) || 0));
  hideShoes(P);
  outfitFx(P);
  P.wearItems.forEach((it, k) => {
    const c = CFG[it.id];
    if (!c) return;
    if (c.feet) {
      feetItem(P, it, P.wearLoaded[k]);
      return;
    }
    if (c.body) {
      bodyItem(P, it, P.wearLoaded[k]);
      return;
    }
    const bone = P.bones[c.bone],
      BM = R.bone[c.bone];
    if (!bone || !BM) return;
    if (c.clip) fx.clip.push({ n: new T.Vector3(...b2t(c.clip.n)).normalize().toArray(), p: b2t(c.clip.p) });
    const onBack = c.onBack ? wearOnBack(P, P.wearLoaded[k], it.id) : null;
    const off = c.anchor ? anchorOff(curF(), c.anchor) : null;
    const inv = BM.clone().invert();
    const col = c.clip ? bandDelta(DF(), c.clip) : null,
      room = col ? headRoom(P, it.id, P.wearLoaded[k], col, c.deform) : null,
      ears = c.ear ? earPlan(P, P.wearLoaded[k]) : null;
    for (const part of P.wearLoaded[k]) {
      const nk = /^nk([TKH])_/.exec(part.name);
      if (nk && nk[1] !== topShape(P, P.wearLoaded[k])) continue;
      const geo = P.own(part.geo.clone());
      const rule = c.rules && Object.keys(c.rules).find(r => part.name.startsWith(r)),
        how = rule && c.rules[rule];
      if (ears) earOut(geo, ears);
      if (OVER_PUFFER[it.id] && P.wearItems.some(w => w.id === 'puffer')) overPuffer(geo, OVER_PUFFER[it.id]);
      if (how === 'side') {
        const sd = /-1$/.test(part.name) ? -1 : 1,
          o2 = anchorOff(curF(), [sd * 90, -5]);
        const q = /zepBratz/.test(P.hairK) ? 0.72 : 1;
        geo.translate(o2[0] * q, o2[1] * q, o2[2] * q);
      } else if (off && how !== 'deform') geo.translate(off[0], off[1], off[2]);
      else if (c.deform || how) {
        const lf =
            c.clip || c.anchor
              ? 0
              : (LIFT[P.hairK] || 0) *
                (it.id === 'tiara' ? 2 : P.hairK === 'whiteBun' && /_ears$/.test(it.id) ? 1.8 : 1),
          lm =
            /^(headphones|cat_ears|bunny_ears)$/.test(it.id) && P.hairK === 'whiteBun'
              ? [-0.03, HPB + (it.id === 'headphones' ? 0 : BNB[1])]
              : c.deform || [-0.03, 0.08];
        deform(geo, lf ? DF().map(r => r.map(x => x + lf)) : DF(), lf ? [lm[0], lm[1] + lf] : lm, col, room);
        if (it.id === 'flower_crown' && P.hairK === 'whiteBun') {
          const p = geo.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const x = p.getX(i) - HC[0],
              z = p.getZ(i) - HC[2],
              r = Math.hypot(x, z) || 1,
              w = BNB[0] * sm(0.05, -0.09, z);
            p.setX(i, HC[0] + x * (1 + w / r));
            p.setZ(i, HC[2] + z * (1 + w / r));
          }
          p.needsUpdate = true;
          geo.computeVertexNormals();
        }
      }
      if (onBack) {
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, onBack(p.getX(i), p.getY(i), p.getZ(i)));
        p.needsUpdate = true;
      }
      let mat = part.mat;
      if (it.color && /_main$/.test(mat.name || '')) {
        mat = mat.clone();
        mat.color.set(it.color);
      } else if (it.color && /_shade$/.test(mat.name || '')) {
        mat = mat.clone();
        mat.color.set(it.color).multiplyScalar(0.55);
      }
      if (it.id === 'freckles') {
        const sk = skinOf(P);
        if (sk) {
          mat = mat.clone();
          mat.color.copy(sk).multiply(new T.Color(0.6, 0.42, 0.36));
        }
      }
      if (mat.transparent) mat.depthWrite = false;
      const mm = new T.Mesh(geo, mat);
      mm.matrixAutoUpdate = false;
      mm.matrix.copy(inv);
      mm.frustumCulled = false;
      bone.add(mm);
      P.wearObjs.push(mm);
      if (!(mat.transparent && mat.opacity < 1) && !/stitch|seam|tuft/.test(part.name || '')) {
        // no ink line on fine stitching
        const o = new T.Mesh(geo, outline(c.ol || 0.0022));
        o.matrixAutoUpdate = false;
        o.matrix.copy(inv);
        o.frustumCulled = false;
        bone.add(o);
        P.wearObjs.push(o);
      }
    }
  });
  hairFx(P, fx);
}
