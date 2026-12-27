/*
 * Beards and mustaches for the 3D characters. A beard is a thin second skin: the part of the head
 * that would grow hair is copied, pushed out along its own normals and given the hair color.
 * Everything is measured in the head's own space (meters, chin at 0, mouth at.052).
 */
const MOUTH_Y = 0.052,
  LIP_HALF_WIDTH = 0.04;

const smooth = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// 1 inside, 0 outside, soft in between. All take a point on the face; mouthY moves with the mouth.
const aroundLips = (x, y, mouthY, half) => smooth(1, 1.5, Math.hypot(x / half, (y - mouthY) / 0.013));
const mustache = (x, y, mouthY) => {
  // thick in the middle, thin and lower at the ends
  const ax = Math.abs(x),
    mid = mouthY + 0.0165 - ax * ax * 6,
    tall = 0.0085 - ax * 0.08;
  return (1 - smooth(0.044, 0.056, ax)) * (1 - smooth(tall * 0.6, tall + 0.003, Math.abs(y - mid)));
};
const ring = (x, y, z, mouthY) =>
  z < 0.04 ? 0 : 1 - smooth(0.86, 1.08, Math.hypot(x / 0.049, (y - mouthY + 0.013) / 0.04)); // round the mouth and over the chin
const jaw = (x, y, z, mouthY) => {
  // from the sideburns down to under the chin
  const ax = Math.abs(x),
    top = ax < 0.05 ? mouthY + 0.004 : mouthY + 0.004 + (ax - 0.05) * 0.85;
  return smooth(-0.012, 0.012, z) * (1 - smooth(top - 0.006, top + 0.006, y));
};

const STYLES = {
  stubble: { thick: 0.0008, see: 0.42, at: (x, y, z, m) => Math.max(jaw(x, y, z, m), mustache(x, y, m)) },
  mustache: { thick: 0.0085, at: (x, y, z, m) => mustache(x, y, m) },
  goatee: { thick: 0.009, at: (x, y, z, m) => Math.max(ring(x, y, z, m), mustache(x, y, m)) },
  short: { thick: 0.006, at: (x, y, z, m) => Math.max(jaw(x, y, z, m), mustache(x, y, m)) },
  full: { thick: 0.012, long: 0.02, at: (x, y, z, m) => Math.max(jaw(x, y, z, m), mustache(x, y, m)) },
};
export const BEARDS = ['none', ...Object.keys(STYLES)];

// the head as it looks right now: moved face parts and the chosen eyes, nose and mouth baked in
function shapedHead(head) {
  const g = head.geometry,
    P = g.attributes.position.array.slice(),
    N = g.attributes.normal.array.slice(),
    w = head.morphTargetInfluences || [];
  for (const [into, kind] of [
    [P, 'position'],
    [N, 'normal'],
  ])
    (g.morphAttributes[kind] || []).forEach((m, k) => {
      if (w[k]) for (let i = 0; i < into.length; i++) into[i] += m.array[i] * w[k];
    });
  return { P, N, I: g.index ? g.index.array : null };
}

export function setBeard(T, person, L, hairHex) {
  const head = person.head,
    old = person.beard;
  if (old) {
    old.removeFromParent();
    old.geometry.dispose();
    old.material.dispose();
    person.beard = null;
  }
  const style = STYLES[L.beard];
  if (!head || !style) return;

  const { P, N, I } = shapedHead(head),
    n = P.length / 3,
    mouthY = MOUTH_Y + (+L.fMouthY || 0) * 0.003,
    half = LIP_HALF_WIDTH * (1 + (+L.fMouthSize || 0) * 0.07);
  const grow = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = P[3 * i],
      y = P[3 * i + 1],
      z = P[3 * i + 2];
    if (y > 0.16 || z < -0.03) continue;
    grow[i] = style.at(x, y, z, mouthY) * (z > 0.06 ? aroundLips(x, y, mouthY, half) : 1);
  }

  const at = new Map(),
    pos = [],
    nor = [],
    col = [],
    idx = [],
    c = new T.Color(hairHex);
  const point = i => {
    if (at.has(i)) return at.get(i);
    const x = P[3 * i],
      y = P[3 * i + 1],
      g = grow[i];
    const strands = 1 + 0.09 * Math.sin(x * 800 + y * 90); // fine combed ridges
    const lift =
      g > 0 ? (style.thick + (style.long || 0) * (1 - smooth(0, 0.05, y))) * Math.sqrt(g) * strands : -0.0015; // the edge tucks under the skin
    const len = Math.hypot(N[3 * i], N[3 * i + 1], N[3 * i + 2]) || 1;
    for (let k = 0; k < 3; k++) {
      pos.push(P[3 * i + k] + (N[3 * i + k] / len) * lift);
      nor.push(N[3 * i + k] / len);
    }
    col.push(c.r, c.g, c.b, style.see ? style.see * g : 1);
    at.set(i, at.size);
    return at.size - 1;
  };
  for (let t = 0, tn = I ? I.length : n; t < tn; t += 3) {
    const tri = I ? [I[t], I[t + 1], I[t + 2]] : [t, t + 1, t + 2];
    if (tri.some(i => grow[i] > 0.02)) idx.push(...tri.map(point));
  }
  if (!idx.length) return;

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 4));
  geo.setIndex(idx);
  if (!style.see) geo.computeVertexNormals();
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.72,
      metalness: 0,
      transparent: !!style.see,
      depthWrite: !style.see,
    }),
  );
  mesh.name = 'beard';
  mesh.position.copy(head.position);
  mesh.quaternion.copy(head.quaternion);
  mesh.scale.copy(head.scale);
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  head.parent.add(mesh);
  person.beard = mesh;
}
