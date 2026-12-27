/* roadside models (unit size, scaled by the engine's width) */
const PROTO = {};
function proto(k, theme) {
  const key = k + '|' + (theme.night ? 'n' : 'd');
  if (PROTO[key] !== undefined) return PROTO[key];
  const B = T.BoxGeometry,
    S = T.SphereGeometry,
    Cy = T.CylinderGeometry,
    Co = T.ConeGeometry,
    I = T.IcosahedronGeometry,
    O = T.OctahedronGeometry,
    list = [];
  const add = (g, m, c) => list.push([g, m, c]);
  let h = 1; // height in "w" units (w = the engine's width for this piece)
  if (/^tree[123]$/.test(k)) {
    const v = +k[4];
    add(new Cy(0.07, 0.1, 0.55, 7), M4(0, 0.27, 0, 1), '#7A4A26');
    const cs = [
      ['#3FA43A', '#58BE45', '#2E8F34'],
      ['#47AE3C', '#69C94E', '#2F9338'],
      ['#3A9E45', '#5CC25A', '#2B8A3E'],
    ][v - 1];
    const B5 =
      v === 1
        ? [
            [0, 0.78, 0, 0.36],
            [-0.2, 0.62, 0.06, 0.26],
            [0.21, 0.64, -0.04, 0.27],
            [0, 1.02, 0.02, 0.24],
          ]
        : v === 2
          ? [
              [0, 0.74, 0, 0.4],
              [0, 1.05, 0, 0.28],
            ]
          : [
              [0, 0.7, 0, 0.33],
              [-0.17, 0.86, 0, 0.25],
              [0.16, 0.9, 0.05, 0.24],
              [0.02, 1.06, -0.03, 0.2],
            ];
    B5.forEach(([x, y, z, r], i) => add(new I(r, 1), M4(x, y, z, 1), cs[i % 3]));
    h = 1.2;
  } else if (k === 'palm') {
    for (let i = 0; i < 6; i++)
      add(
        new Cy(0.045, 0.06, 0.2, 6),
        M4(Math.sin(i * 0.35) * 0.05 + i * 0.012, 0.1 + i * 0.19, 0, 1, 1, 1, 0, 0, -0.05 - i * 0.02),
        i % 2 ? '#A06A35' : '#8A5A2B',
      );
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      add(
        new B(0.55, 0.02, 0.12),
        M4(0.1 + Math.cos(a) * 0.26, 1.16 - 0.06, Math.sin(a) * 0.26, 1, 1, 1, -a, 0, -0.45),
        i % 2 ? '#2E9A3E' : '#3DB24C',
      );
    }
    add(new S(0.05, 6, 5), M4(0.13, 1.12, 0.04, 1), '#6B3E1A');
    add(new S(0.05, 6, 5), M4(0.06, 1.1, -0.05, 1), '#6B3E1A');
    h = 1.25;
  } else if (/^pine[01]$/.test(k)) {
    add(new Cy(0.05, 0.07, 0.3, 6), M4(0, 0.15, 0, 1), '#6B4426');
    const g = k === 'pine1' ? '#2E7D5A' : '#2F8F4E';
    [
      [0.3, 0.42, 0.38],
      [0.6, 0.34, 0.32],
      [0.86, 0.25, 0.26],
    ].forEach(([y, r, hh]) => {
      add(new Co(r, hh, 8), M4(0, y + hh / 2, 0, 1), g);
      add(new Co(r * 0.62, hh * 0.45, 8), M4(0, y + hh * 0.82, 0, 1), '#FFFFFF');
    });
    h = 1.2;
  } else if (k === 'cone') {
    add(new Co(0.22, 0.7, 10), M4(0, 0.4, 0, 1), '#FF7A1A');
    add(new Cy(0.13, 0.16, 0.1, 10), M4(0, 0.42, 0, 1), '#FFFFFF');
    add(new B(0.5, 0.06, 0.5), M4(0, 0.03, 0, 1), '#E8661A');
    h = 0.8;
  } else if (k === 'flw') {
    add(new S(0.5, 10, 6), M4(0, 0, 0, 1, 0.22, 0.4), '#2F8F3A');
    let s = 5;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 14; i++)
      add(
        new S(0.05, 6, 4),
        M4((r() - 0.5) * 0.8, 0.1 + r() * 0.03, (r() - 0.5) * 0.3, 1),
        ['#FF4F7B', '#FFD24A', '#fff', '#B07CFF'][i % 4],
      );
    h = 0.2;
  } else if (k === 'pipe') {
    add(new Cy(0.34, 0.34, 0.9, 18, 1, true), M4(0, 0.45, 0, 1), '#2FA84A');
    add(new Cy(0.42, 0.42, 0.22, 18), M4(0, 0.96, 0, 1), '#3DC25A');
    add(new Cy(0.33, 0.33, 0.02, 18), M4(0, 1.075, 0, 1), '#0A3315');
    h = 1.1;
  } else if (k === 'snowman') {
    add(new S(0.3, 12, 9), M4(0, 0.3, 0, 1), '#FFFFFF');
    add(new S(0.22, 12, 9), M4(0, 0.74, 0, 1), '#FFFFFF');
    add(new S(0.16, 12, 9), M4(0, 1.06, 0, 1), '#FFFFFF');
    add(new Co(0.035, 0.18, 6), M4(0, 1.06, -0.22, 1, 1, 1, 0, -Math.PI / 2), '#FF8A3D');
    add(new Cy(0.17, 0.17, 0.06, 10), M4(0, 0.9, 0, 1), '#E8394B');
    for (const x of [-0.06, 0.06]) add(new S(0.025, 5, 4), M4(x, 1.12, -0.14, 1), '#1C1B3A');
    h = 1.2;
  } else if (k === 'cactus') {
    add(new Cy(0.11, 0.12, 0.9, 8), M4(0, 0.45, 0, 1), '#3E9A44');
    add(new S(0.11, 8, 6), M4(0, 0.9, 0, 1), '#3E9A44');
    add(new Cy(0.07, 0.07, 0.3, 7), M4(-0.2, 0.45, 0, 1), '#47A84C');
    add(new Cy(0.07, 0.07, 0.18, 7), M4(-0.14, 0.33, 0, 1, 1, 1, 0, 0, Math.PI / 2), '#47A84C');
    add(new S(0.07, 7, 5), M4(-0.2, 0.6, 0, 1), '#47A84C');
    add(new Cy(0.07, 0.07, 0.26, 7), M4(0.2, 0.58, 0, 1), '#47A84C');
    add(new Cy(0.07, 0.07, 0.18, 7), M4(0.14, 0.45, 0, 1, 1, 1, 0, 0, Math.PI / 2), '#47A84C');
    add(new S(0.07, 7, 5), M4(0.2, 0.71, 0, 1), '#47A84C');
    add(new S(0.05, 6, 4), M4(0, 1.0, 0, 1), '#FF6FA8');
    h = 1;
  } else if (/^mesa[01]$/.test(k)) {
    const c = k === 'mesa0' ? '#C9784A' : '#B8683E';
    add(new Cy(0.42, 0.5, 0.5, 9), M4(0, 0.25, 0, 1), c);
    add(new Cy(0.36, 0.42, 0.32, 9), M4(0.06, 0.66, 0, 1), '#D98A55');
    add(new Cy(0.4, 0.4, 0.04, 9), M4(0.06, 0.84, 0, 1), '#E8A06A');
    h = 0.9;
  } else if (k === 'jtree') {
    add(new Cy(0.07, 0.11, 1.0, 7), M4(0, 0.5, 0, 1), '#5E4128');
    for (const [x, y, z, r, c] of [
      [0, 1.05, 0, 0.38, '#1F7A33'],
      [-0.25, 0.9, 0.05, 0.28, '#268A3A'],
      [0.25, 0.92, -0.05, 0.3, '#2B9440'],
      [0, 1.3, 0, 0.26, '#2F9E45'],
    ])
      add(new I(r, 1), M4(x, y, z, 1, 0.8, 1), c);
    add(new B(0.03, 0.5, 0.03), M4(0.12, 0.55, 0.05, 1), '#3F8F2E');
    h = 1.5;
  } else if (k === 'ruin') {
    add(new B(0.8, 0.22, 0.5), M4(0, 0.11, 0, 1), '#8E9A7A');
    add(new B(0.22, 0.7, 0.22), M4(-0.25, 0.55, 0, 1), '#A2AC8C');
    add(new B(0.22, 0.5, 0.22), M4(0.25, 0.45, 0, 1), '#97A282');
    add(new B(0.7, 0.14, 0.26), M4(-0.05, 0.95, 0, 1, 1, 1, 0, 0, 0.1), '#8E9A7A');
    add(new S(0.18, 6, 4), M4(0.3, 0.75, 0.1, 1, 0.5, 1), '#3A8F3A');
    h = 1;
  } else if (k === 'lrock') {
    add(new I(0.42, 0), M4(0, 0.3, 0, 1, 0.8, 1), '#3B2E33');
    add(new I(0.24, 0), M4(0.3, 0.2, 0.1, 1), '#45363B');
    add(new I(0.12, 0), M4(-0.05, 0.62, 0, 1), '#FF6A1A');
    h = 0.7;
  } else if (k === 'vent') {
    add(new Co(0.5, 0.6, 9, 1, true), M4(0, 0.3, 0, 1), '#3A2A2E');
    add(new Cy(0.18, 0.18, 0.04, 9), M4(0, 0.58, 0, 1), '#FF7A1A');
    add(new S(0.16, 7, 5), M4(0, 0.64, 0, 1, 0.6, 1), '#FFB23D');
    h = 0.7;
  } else if (/^crys[01]$/.test(k)) {
    const c = k === 'crys0' ? '#7A5FE0' : '#3DE0FF';
    add(new O(0.3, 0), M4(0, 0.55, 0, 1, 2.2, 1), c);
    add(new O(0.18, 0), M4(-0.26, 0.32, 0.05, 1, 2, 1, 0, 0, 0.35), c);
    add(new O(0.15, 0), M4(0.24, 0.26, -0.05, 1, 1.8, 1, 0, 0, -0.4), '#FF5FD2');
    h = 1.2;
  } else if (k === 'bush') {
    for (const [x, y, r] of [
      [0, 0.22, 0.3],
      [-0.24, 0.16, 0.22],
      [0.24, 0.17, 0.23],
    ])
      add(new I(r, 1), M4(x, y, 0, 1, 0.85, 1), '#2E8A3E');
    h = 0.5;
  } else if (k === 'starp') {
    add(new Cy(0.02, 0.03, 0.35, 5), M4(0, 0.17, 0, 1), '#5FF0FF');
    add(new O(0.13, 0), M4(0, 0.4, 0, 1), '#FFF07A');
    h = 0.5;
  } else if (k === 'lamp') {
    add(new Cy(0.035, 0.05, 2.2, 7), M4(0, 1.1, 0, 1), '#2A2D44');
    add(new B(0.5, 0.06, 0.08), M4(0.2, 2.2, 0, 1), '#3A3E5C');
    add(new S(0.09, 8, 6), M4(0.4, 2.13, 0, 1, 0.6, 1), '#FFF3B0');
    h = 2.3;
  } else if (/^umb\d$/.test(k)) {
    const cs = [
      ['#FF5F7E', '#fff'],
      ['#3DB7FF', '#fff'],
      ['#FFC93C', '#FF7A3D'],
    ][+k[3] % 3];
    add(new Cy(0.02, 0.02, 1.0, 6), M4(0, 0.5, 0, 1), '#8C6A45');
    for (let i = 0; i < 8; i++)
      add(new Co(0.55, 0.26, 3, 1, true, (i / 8) * TAU, TAU / 8), M4(0, 1.1, 0, 1), cs[i % 2]);
    add(new B(0.5, 0.06, 0.24), M4(0.4, 0.03, 0.1, 1), '#FFF2D6');
    h = 1.25;
  } else {
    h = window.KartTrackKit ? KartTrackKit.proto(k, add, T, M4) : 0;
    if (!h) return (PROTO[key] = null);
  }
  const g = mergeGeos(list);
  for (const [q] of list) q.dispose();
  return (PROTO[key] = { g, h, mat: 'vc' });
}
