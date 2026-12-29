/* offscreen layers: everything static is painted once per size, per frame only moving things are drawn */
const cupLayers = { m: new Map(), key: '' };
function cupLayer(key, w, h, paint) {
  const ck = cupLayers.key + '|' + key;
  let L = cupLayers.m.get(key);
  if (L && L.ck === ck) return L;
  const s = cupLayers.s,
    canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(w * s));
  canvas.height = Math.max(1, Math.ceil(h * s));
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(s, s);
    paint(ctx);
  }
  L = { cv: canvas, w, h, ck };
  cupLayers.m.set(key, L);
  if (cupLayers.m.size > 40) {
    const first = cupLayers.m.keys().next().value;
    cupLayers.m.delete(first);
  }
  return L;
}
function cupScale(view) {
  const s = view.s * view.dpr,
    key = `${CP.H}|${s.toFixed(3)}`;
  if (cupLayers.key !== key) {
    cupLayers.key = key;
    cupLayers.s = s;
    cupLayers.m.clear();
  }
}
if (document.fonts && document.fonts.ready)
  document.fonts.ready.then(() => {
    cupLayers.m.clear();
  });
/*
 * panel: column through a panel from gy 34.6 (chair rail, top bevel, field, bottom bevel, base rail,
 * baseboard, floor edge); bl/br: horizontal profile across the middle panel's left and right bevels
 * at gy 43; floorAO: the floor from the black baseboard line down.
 */
const CUP_ART = {
  u: 0.08291873963515754,
  gapY0: 29.0,
  panelY0: 34.6,
  blX0: 20.7,
  brX0: 76.8,
  floorY0: 59.0,
  stripeDark: '#654526',
  stripeLight: '#9C7C5C',
  gap: [
    ['9C7D5D', 4],
    ['9B7C5C', 3],
    ['9A7C5C', 2],
    ['9A7B5B', 1],
    ['997B5B', 1],
    ['987A5B', 1],
    ['98795A', 1],
    ['977959', 1],
    ['957859', 1],
    ['947758', 1],
    ['937657', 1],
    ['917456', 1],
    ['907355', 1],
    ['8E7254', 1],
    ['8E7154', 1],
    ['8A6F52', 1],
    ['886D50', 1],
    ['866C4F', 1],
    ['846A4D', 1],
    ['81684C', 1],
    ['7F664A', 1],
    ['7D634A', 1],
    ['735C43', 1],
    ['5E482B', 1],
    ['5C351A', 1],
    ['634127', 1],
    ['5E4329', 1],
    ['55391E', 1],
    ['4C2A11', 1],
    ['341502', 1],
    ['1B0500', 1],
    ['130001', 1],
    ['1A0200', 1],
    ['230601', 1],
    ['2E1000', 1],
    ['3B1E04', 1],
    ['472A0C', 1],
    ['4F3215', 1],
    ['55381A', 1],
    ['593D1F', 1],
    ['5D4123', 1],
    ['533618', 1],
    ['280A00', 1],
    ['3D2003', 1],
    ['533719', 1],
    ['4E3114', 1],
    ['3A1E06', 1],
    ['260A00', 1],
    ['220601', 1],
    ['2E1200', 1],
    ['371B03', 1],
    ['402509', 1],
    ['46290E', 1],
    ['3F2206', 1],
    ['361A01', 1],
    ['3B1E01', 1],
    ['402300', 1],
    ['432600', 1],
    ['472A01', 1],
    ['4C2F05', 1],
    ['533509', 1],
    ['5B3C0E', 1],
    ['5D3D11', 1],
    ['5F3E12', 2],
    ['5B3B0F', 1],
    ['5C3C10', 1],
    ['5D3D10', 1],
    ['5E3D11', 3],
    ['5E3D10', 5],
    ['5D3D0F', 9],
    ['5C3D0F', 4],
    ['5C3C0F', 2],
    ['5C3C10', 2],
    ['5B3C0F', 4],
    ['5B3C10', 18],
    ['5B3B0F', 1],
    ['5A3B0F', 32],
    ['5A3B0E', 3],
    ['5A3B0F', 11],
    ['5B3B0F', 1],
    ['5B3C10', 1],
    ['5B3B10', 1],
    ['5A3B0F', 22],
    ['5A3B0E', 7],
    ['5B3C0E', 4],
    ['5C3C0E', 3],
  ],
  panel: [
    ['5A390F', 1],
    ['593910', 3],
    ['583910', 1],
    ['583810', 1],
    ['57380F', 1],
    ['56370E', 1],
    ['55360E', 1],
    ['54350D', 1],
    ['53350E', 1],
    ['553811', 1],
    ['50330D', 1],
    ['4C2F08', 1],
    ['452A04', 1],
    ['432702', 1],
    ['492E0B', 1],
    ['54371B', 1],
    ['5B4022', 1],
    ['573B1E', 1],
    ['492D12', 1],
    ['301501', 1],
    ['190100', 1],
    ['180100', 1],
    ['290B01', 1],
    ['351901', 1],
    ['482D11', 1],
    ['503317', 1],
    ['5A3E21', 1],
    ['4D3115', 1],
    ['391D04', 1],
    ['462D12', 1],
    ['4B3117', 1],
    ['2F1908', 1],
    ['210701', 1],
    ['2D1501', 1],
    ['3A2004', 1],
    ['3E2304', 1],
    ['381D02', 1],
    ['381A00', 1],
    ['3F2202', 1],
    ['452805', 1],
    ['482C07', 1],
    ['4C2E09', 1],
    ['503009', 1],
    ['52340D', 1],
    ['56380E', 1],
    ['51330C', 1],
    ['52350C', 1],
    ['54360D', 1],
    ['55360D', 1],
    ['55370E', 1],
    ['56380E', 4],
    ['55370E', 1],
    ['55370D', 5],
    ['55370E', 2],
    ['55380E', 1],
    ['56380E', 6],
    ['56380F', 10],
    ['56380E', 25],
    ['56380F', 2],
    ['57380F', 1],
    ['57390F', 2],
    ['573910', 2],
    ['583910', 3],
    ['583A11', 1],
    ['583910', 4],
    ['583A10', 1],
    ['583A11', 3],
    ['583A10', 2],
    ['583910', 2],
    ['583A10', 2],
    ['593A10', 2],
    ['593B10', 1],
    ['5A3B10', 4],
    ['593B0F', 1],
    ['593A0F', 6],
    ['583A0F', 2],
    ['58390E', 1],
    ['57390E', 12],
    ['57380E', 1],
    ['56380E', 3],
    ['55370D', 2],
    ['54360D', 4],
    ['53350D', 3],
    ['52340D', 2],
    ['52340C', 1],
    ['51340C', 1],
    ['51330C', 4],
    ['50320C', 1],
    ['50320B', 2],
    ['4F310B', 1],
    ['4F310A', 2],
    ['4E300A', 1],
    ['4E3009', 1],
    ['4E2F09', 1],
    ['4D2F08', 2],
    ['4C2F07', 1],
    ['4C2E07', 1],
    ['4B2E07', 1],
    ['4B2E06', 2],
    ['4A2E06', 2],
    ['492D06', 1],
    ['492D07', 1],
    ['482C07', 1],
    ['472B07', 1],
    ['482D08', 1],
    ['492E0B', 1],
    ['462A09', 1],
    ['432607', 1],
    ['44280A', 1],
    ['45290B', 1],
    ['3C1F04', 1],
    ['2C0E01', 1],
    ['200401', 1],
    ['3E2309', 1],
    ['4D3116', 1],
    ['381C02', 1],
    ['4F341B', 1],
    ['5B3F22', 1],
    ['53361A', 1],
    ['44280B', 1],
    ['311401', 1],
    ['200401', 1],
    ['180100', 1],
    ['2D1302', 1],
    ['482E12', 1],
    ['593D20', 1],
    ['513619', 1],
    ['361A02', 1],
    ['321700', 1],
    ['3D2203', 1],
    ['391E01', 1],
    ['3F2403', 1],
    ['412704', 1],
    ['422804', 1],
    ['3D2202', 1],
    ['3D2302', 3],
    ['3E2402', 1],
    ['3D2302', 1],
    ['3D2301', 2],
    ['3C2201', 2],
    ['3C2101', 1],
    ['3D2202', 1],
    ['3C2201', 3],
    ['3C2101', 1],
    ['391E01', 1],
    ['3A1F03', 1],
    ['4D3315', 1],
    ['54391B', 1],
    ['43280B', 1],
    ['321701', 1],
    ['220601', 1],
    ['180100', 2],
    ['1E0200', 1],
    ['220601', 1],
    ['280C01', 1],
    ['2A1001', 1],
    ['311601', 1],
    ['371C00', 1],
    ['3A1F03', 1],
    ['402408', 1],
    ['472D11', 1],
    ['4D3116', 1],
    ['52371A', 1],
    ['583D20', 1],
    ['4A2F13', 1],
    ['371C05', 1],
    ['220701', 1],
    ['150001', 1],
    ['130001', 1],
    ['140001', 1],
    ['150001', 2],
    ['170001', 1],
    ['190101', 2],
    ['190201', 1],
    ['1A0201', 1],
    ['1B0301', 1],
    ['1C0300', 1],
    ['1E0400', 1],
    ['200501', 2],
    ['210701', 1],
    ['220901', 1],
    ['230900', 1],
    ['1E0300', 1],
    ['010101', 2],
    ['423828', 1],
    ['4C412E', 1],
    ['564A36', 1],
    ['60513B', 1],
  ],
  bl: [
    ['5A3B0E', 1],
    ['5A3A0E', 1],
    ['58390D', 1],
    ['57380C', 1],
    ['55360B', 1],
    ['5B3B0D', 1],
    ['5A3A0D', 1],
    ['59390C', 1],
    ['55350C', 1],
    ['4C2F07', 1],
    ['472B04', 1],
    ['432701', 1],
    ['3E2201', 1],
    ['3B2000', 1],
    ['432609', 1],
    ['503216', 1],
    ['5C3D20', 1],
    ['5F4025', 1],
    ['543619', 1],
    ['412408', 1],
    ['240601', 1],
    ['160001', 1],
    ['1F0300', 1],
    ['2D0F00', 1],
    ['3D2004', 1],
    ['4C2E12', 1],
    ['55371A', 1],
    ['5D4022', 1],
    ['56391D', 1],
    ['3B1E02', 1],
    ['3F220A', 1],
    ['53351A', 1],
    ['3F2207', 1],
    ['1F0300', 1],
    ['270B00', 1],
    ['371C01', 1],
    ['422609', 1],
    ['3B2004', 1],
    ['361B00', 1],
    ['381D01', 1],
    ['3B2101', 1],
    ['3F2401', 1],
    ['422602', 1],
    ['472A03', 1],
    ['4A2E06', 1],
    ['503006', 1],
    ['533308', 1],
    ['54340B', 1],
    ['56360C', 1],
    ['52330A', 1],
    ['54340A', 1],
    ['55360B', 1],
    ['56360C', 1],
  ],
  br: [
    ['55350B', 1],
    ['54340B', 1],
    ['53340B', 1],
    ['51320B', 1],
    ['56360A', 1],
    ['543308', 1],
    ['503006', 1],
    ['4B2E0E', 1],
    ['4C2E0F', 1],
    ['492B0E', 1],
    ['412409', 1],
    ['341802', 1],
    ['270800', 1],
    ['2C0F00', 1],
    ['44280D', 1],
    ['4D3013', 1],
    ['3E220A', 1],
    ['3E2413', 1],
    ['5F4026', 1],
    ['5B3E23', 1],
    ['553819', 1],
    ['492B0B', 1],
    ['381A01', 1],
    ['290A00', 1],
    ['1C0300', 1],
    ['160001', 1],
    ['2F1401', 1],
    ['462C0E', 1],
    ['573C1E', 1],
    ['5B4122', 1],
    ['513718', 1],
    ['3D2203', 1],
    ['381D01', 1],
    ['3D2201', 1],
    ['432600', 1],
    ['472A02', 1],
    ['503207', 1],
    ['56360C', 1],
    ['57370D', 1],
    ['57370B', 2],
    ['523208', 1],
  ],
  floorAO: [
    ['4B412F', 1],
    ['564B35', 1],
    ['5F533C', 1],
    ['675B42', 1],
    ['6E5F46', 1],
    ['74654B', 1],
    ['7B6A4F', 1],
    ['816F52', 1],
    ['867557', 1],
    ['8B7A5E', 1],
    ['918061', 1],
    ['968465', 1],
    ['9A8868', 1],
    ['9E8B69', 1],
    ['A28F6D', 1],
    ['A79371', 1],
    ['AA9672', 1],
    ['AE9771', 1],
    ['B19A73', 1],
    ['B59D76', 1],
    ['B89E77', 1],
    ['B9A077', 1],
    ['BDA47A', 1],
    ['C0A77C', 1],
    ['C2A87C', 1],
    ['C7AD7B', 1],
    ['CCAF7E', 1],
    ['CFB180', 1],
    ['D1B483', 1],
    ['D3B585', 1],
    ['D6B988', 1],
    ['DBBF8E', 1],
    ['DFC291', 1],
    ['E1C494', 1],
    ['E3C796', 1],
    ['E7CA99', 1],
    ['E7CB9A', 1],
    ['E5C998', 1],
    ['EACE9A', 1],
    ['EECC97', 1],
    ['ECCC95', 1],
    ['ECCD93', 1],
  ],
  vigX: [
    0.841, 0.86, 0.885, 0.898, 0.911, 0.93, 0.936, 0.955, 0.962, 0.975, 0.981, 0.981, 0.987, 0.987, 0.994, 0.994, 1.0,
  ],
  vigTop: [0.879, 0.898, 0.924, 0.943, 0.955, 0.968, 0.975, 0.981, 0.987, 0.987],
  vigBot: [1.0, 0.994, 0.981, 0.968, 0.949],
  red: [
    [0.0, '7F0304'],
    [0.0455, '7F0304'],
    [0.0909, '7F0304'],
    [0.125, '7F0304'],
    [0.1705, '7F0304'],
    [0.2159, '7F0304'],
    [0.2614, '8B0404'],
    [0.3068, '940605'],
    [0.3523, '9B0506'],
    [0.3864, 'A10706'],
    [0.4318, 'A70507'],
    [0.4773, 'AB0507'],
    [0.5227, 'B20707'],
    [0.5682, 'B60708'],
    [0.6136, 'BB0709'],
    [0.6477, 'BE0807'],
    [0.6932, 'C20808'],
    [0.7386, 'C40A09'],
    [0.7841, 'C80A0B'],
    [0.8295, 'CA090A'],
    [0.875, 'CC0B09'],
    [0.9091, 'CC0B09'],
    [0.9545, 'CC0B09'],
    [1.0, 'C80A0B'],
  ],
  blue: [
    [0.0, '0C2266'],
    [0.0396, '0C2266'],
    [0.0891, '0C2266'],
    [0.1287, '0C2266'],
    [0.1782, '0C2266'],
    [0.2178, '0C2266'],
    [0.2574, '0D236C'],
    [0.3069, '102977'],
    [0.3465, '122A7C'],
    [0.396, '142C80'],
    [0.4356, '152F86'],
    [0.4752, '15318C'],
    [0.5248, '163390'],
    [0.5644, '183494'],
    [0.604, '193697'],
    [0.6535, '1A379B'],
    [0.6931, '1A389E'],
    [0.7426, '1B3AA0'],
    [0.7822, '1C3BA2'],
    [0.8218, '1C3BA4'],
    [0.8713, '1C3BA6'],
    [0.9109, '1C3BA7'],
    [0.9604, '1D3CA7'],
    [1.0, '1C3BA5'],
  ],
};
/* expand a run-length profile into [y,color] rows (y in units from y0) */
function cupRackRows(rl, y0) {
  const u = CUP_ART.u,
    out = [];
  let y = y0;
  for (const [h, n] of rl) {
    out.push([y, n * u, '#' + h]);
    y += n * u;
  }
  return out;
}
/* vertical edges lean toward the vanishing point 273 units down */
// the lamp over the table: a soft pool of light on the felt, darker towards both ends
function cupLamp(ctx, farY, nearY) {
  const long = Math.abs(nearY - farY),
    midY = farY + long * 0.42,
    pool = ctx.createRadialGradient(54, midY, 2, 50, midY, Math.max(40, long * 0.62));
  pool.addColorStop(0, 'rgba(196,255,214,.26)');
  pool.addColorStop(0.45, 'rgba(150,240,190,.10)');
  pool.addColorStop(0.75, 'rgba(0,70,48,.08)');
  pool.addColorStop(1, 'rgba(0,50,40,.30)');
  return pool;
}
function cupBackground(bufferWidth, hp) {
  const canvas = document.createElement('canvas');
  canvas.width = bufferWidth;
  canvas.height = hp;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const s = bufferWidth / 100;
  ctx.scale(s, s);
  const height = CP.H,
    shelfHeight = CP.SH,
    u = CUP_ART.u;
  const poly = pts => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  };
  const onWall = gy => gy - shelfHeight,
    lean = (x, gyRef, gy) => 50 + ((x - 50) * (273 - gy)) / (273 - gyRef);
  /* floor: flat laminate in screen space: planks 7.2 tall, staggered, light grain */
  ctx.fillStyle = '#F1D4A0';
  ctx.fillRect(0, 0, 100, height);
  {
    let sd = 11;
    const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      PT = ['#F2D6A4', '#F0D19C', '#F3D8A8', '#EFCF99', '#F1D3A0', '#F4DAAC'];
    for (let r = 0, gy = 56; gy < height + shelfHeight + 8; gy += 7.2, r++) {
      const off = (r % 2 ? 5.5 : 0) + random() * 3;
      for (let x = -14 + off; x < 104;) {
        const L = 18 + random() * 20;
        ctx.fillStyle = PT[Math.floor(random() * PT.length)];
        ctx.fillRect(x, onWall(gy), L, 7.2);
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = `rgba(190,140,80,${(0.05 + random() * 0.09).toFixed(3)})`;
          ctx.fillRect(
            x + 1 + random() * (L - 2),
            onWall(gy) + random() * 6.8,
            2 + random() * 8,
            0.12 + random() * 0.2,
          );
        }
        ctx.fillStyle = 'rgba(150,104,52,.28)';
        ctx.fillRect(x + L - 0.12, onWall(gy), 0.14, 7.2);
        x += L;
      }
      ctx.fillStyle = 'rgba(150,104,52,.22)';
      ctx.fillRect(0, onWall(gy) - 0.07, 100, 0.14);
    }
  }
  /* the floor's dark edge under the baseboard */
  for (const [y, h, col] of cupRackRows(CUP_ART.floorAO, CUP_ART.floorY0)) {
    ctx.fillStyle = col;
    ctx.fillRect(-1, onWall(y), 102, h + 0.02);
  }
  /* the table's shadow on the floor: soft-topped block on the left, from gy 73 down to the table's edge (none on the right) */
  {
    const P0 = (X, Z) => {
        const p = cupProject(X, 0, Z);
        return [p[0], p[1]];
      },
      e0 = P0(-CP.TWo, CP.TLo),
      e1 = P0(-CP.TWo, CP.ZN);
    const gradient = ctx.createLinearGradient(0, onWall(72), 0, onWall(74.2));
    gradient.addColorStop(0, 'rgba(60,40,10,0)');
    gradient.addColorStop(1, 'rgba(60,40,10,.34)');
    ctx.save();
    poly([
      [e0[0] + 0.4, e0[1]],
      [e1[0] + 0.4, e1[1]],
      [-1, e1[1]],
      [-1, e0[1]],
    ]);
    ctx.clip();
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, onWall(72), 102, 2.2);
    ctx.fillStyle = 'rgba(60,40,10,.34)';
    ctx.fillRect(-1, onWall(74.2), 102, height);
    ctx.restore();
  }
  /* striped wallpaper (8.2-unit stripes at gy 15; edges lean) with its shade under the chair rail */
  ctx.fillStyle = CUP_ART.stripeDark;
  ctx.fillRect(-1, -1, 102, onWall(31.45) + 1);
  for (let x = 11.5 - 16.42 * 4; x < 120; x += 16.42) {
    poly([
      [lean(x, 15, -shelfHeight - 2), onWall(-shelfHeight - 2)],
      [lean(x + 8.21, 15, -shelfHeight - 2), onWall(-shelfHeight - 2)],
      [lean(x + 8.21, 15, 31.45), onWall(31.45)],
      [lean(x, 15, 31.45), onWall(31.45)],
    ]);
    ctx.fillStyle = CUP_ART.stripeLight;
    ctx.fill();
  }
  {
    const gradient = ctx.createLinearGradient(0, onWall(29.7), 0, onWall(31.45));
    gradient.addColorStop(0, 'rgba(40,20,0,0)');
    gradient.addColorStop(1, 'rgba(40,20,0,.26)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, onWall(29.7), 102, 1.75);
  }
  /*
   * wall rows between the panels (the sampled gap column, then the field, then the base rail +
   * baseboard rows of the panel column)
   */
  for (const [y, h, col] of cupRackRows(CUP_ART.gap, CUP_ART.gapY0)) {
    if (y < 31.4) continue;
    ctx.fillStyle = col;
    ctx.fillRect(-1, onWall(y), 102, h + 0.02);
  }
  ctx.fillStyle = '#5A3B0F';
  ctx.fillRect(-1, onWall(46.1), 102, 7.3);
  for (const [y, h, col] of cupRackRows(CUP_ART.panel, CUP_ART.panelY0)) {
    if (y < 53.3) continue;
    ctx.fillStyle = col;
    ctx.fillRect(-1, onWall(y), 102, h + 0.02);
  }
  /*
   * raised panels: rows of the panel column between the bevels, then the side bevels as sheared
   * strips of the sampled horizontal profiles
   */
  const panel = (x0, x1) => {
    const bw = 3.6,
      bwr = 3.4,
      xl = gy => lean(x0, 43, gy),
      xr = gy => lean(x1, 43, gy);
    for (const [y, h, col] of cupRackRows(CUP_ART.panel, CUP_ART.panelY0)) {
      if (y < 35.5 || y > 53.45) continue;
      const a = lean(x0 + bw - 0.3, 43, y),
        b = lean(x1 - bwr + 0.3, 43, y);
      ctx.fillStyle = col;
      ctx.fillRect(a, onWall(y), b - a, h + 0.02);
    }
    const strip = (rl, xs, wd, side) => {
      ctx.save();
      const gyA = 35.5,
        gyB = 53.45,
        kx = (side < 0 ? xl(gyB) - xl(gyA) : xr(gyB) - xr(gyA)) / (gyB - gyA),
        x00 = side < 0 ? xl(gyA) : xr(gyA);
      ctx.transform(1, 0, kx, 1, x00 - kx * onWall(gyA), 0);
      let x = side < 0 ? 0 : -wd;
      for (const [h, n] of rl) {
        ctx.fillStyle = '#' + h;
        ctx.fillRect(x - 0.01, onWall(gyA), n * u + 0.02, gyB - gyA);
        x += n * u;
      }
      ctx.restore();
    };
    strip(CUP_ART.bl, x0, bw, -1);
    strip(CUP_ART.br, x1, bwr, 1);
  };
  panel(-14.8, 16.75);
  panel(21.4, 80.0);
  panel(83.1, 116);
  const project = (cam, Z) => {
      const p = cupProject(cam, 0, Z);
      return [p[0], p[1]];
    },
    quad = (x0, x1, z0, z1) => poly([project(x0, z0), project(x1, z0), project(x1, z1), project(x0, z1)]);
  quad(-CP.TWo, CP.TWo, CP.ZN, CP.TLo);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.save();
  quad(-CP.TW, CP.TW, CP.ZN, CP.TL);
  ctx.clip();
  ctx.fillStyle = '#009D69';
  ctx.fillRect(-1, -1, 102, height + 2);
  {
    const gradient = ctx.createLinearGradient(0, 0, 100, 0);
    CUP_ART.vigX.forEach((f, i) => {
      gradient.addColorStop((i * 2) / 100, `rgba(0,0,0,${(1 - f).toFixed(3)})`);
    });
    gradient.addColorStop(0.5, 'rgba(0,0,0,0)');
    CUP_ART.vigX.forEach((f, i) => {
      gradient.addColorStop(1 - (i * 2) / 100, `rgba(0,0,0,${(1 - f).toFixed(3)})`);
    });
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 102, height + 2);
  }
  {
    const far = project(0, CP.TL)[1],
      gradient = ctx.createLinearGradient(0, far, 0, far + 18);
    [47.2, 49, 51, 53, 55, 57, 59, 61, 63, 65].forEach((gy, i) =>
      gradient.addColorStop(Math.min(1, (gy - 47.1) / 18), `rgba(0,0,0,${(1 - CUP_ART.vigTop[i]).toFixed(3)})`),
    );
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, far, 102, 18);
  }
  {
    const gradient = ctx.createLinearGradient(0, onWall(186), 0, onWall(203));
    [186, 190, 194, 198, 202].forEach((gy, i) =>
      gradient.addColorStop((gy - 186) / 17, `rgba(0,0,0,${(1 - CUP_ART.vigBot[i]).toFixed(3)})`),
    );
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, onWall(186), 102, height);
  }
  ctx.fillStyle = cupLamp(ctx, project(0, CP.TL)[1], project(0, CP.ZN)[1]);
  ctx.fillRect(-1, -1, 102, height + 2);
  ctx.restore();
  quad(-0.4, 0.4, CP.ZN, CP.TL);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  return canvas;
}
/*
 * the same room as real 3D geometry, for the replay camera and the camera glide (cupBackground stays the exact
 * screen-space version for the throwing view). The wall sits at Z 96.9; each wall band and panel is
 * the cupBackground one moved onto that plane, so the glide ends on the same picture.
 */
const CUP_WALL = { Zw: 96.892, Yf: -27.79, tk: 2.573, LX: 19.65, LW: 3.06, YC: -15.21 };
function cupProjectWith(material, X, Y, Z) {
  const ct = Math.cos(material.th),
    st = Math.sin(material.th),
    dz = Z - material.Zc,
    dy = Y - material.Hc,
    dep = dz * ct - dy * st,
    up = dy * ct + dz * st,
    k = material.F / dep;
  return [50 + X * k, material.cy0 - up * k, k, dep];
}
let cupWallCache = null;
function cupWallAt(gy) {
  const material = CP.cams.std;
  let lo = -60,
    hi = material.Hc + ((CUP_WALL.Zw - material.Zc) * Math.cos(material.th)) / Math.sin(material.th) - 1;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (cupProjectWith(material, 0, m, CUP_WALL.Zw)[1] > gy) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}
function cupWallScale(gy) {
  return cupProjectWith(CP.cams.std, 0, cupWallAt(gy), CUP_WALL.Zw)[2];
}
function cupWallList() {
  if (cupWallCache) return cupWallCache;
  const list = [],
    wallY = cupWallAt,
    X = (x, gy) => (x - 50) / cupWallScale(gy),
    q = (x0, x1, y0, y1, col) => list.push({ x0, x1, y0, y1, col });
  const band = (g0, g1, col) => q(-400, 400, wallY(g1), wallY(g0), col);
  q(-400, 400, wallY(31.45), 160, '#634425');
  for (let x = 44.61 - 15.42 * 14; x < 50 + 15.42 * 14; x += 15.42)
    q(X(x, 30), X(x + 7.71, 30), wallY(31.45), 160, '#9B7B5C');
  band(31.43, 31.84, '#5E4123');
  band(31.84, 32.01, '#51361C');
  band(32.01, 32.5, '#230602');
  band(32.5, 33.0, '#5F3918');
  band(33.0, 33.08, '#2E0900');
  band(33.08, 33.17, '#3F0B00');
  band(33.17, 33.42, '#523417');
  band(33.42, 33.6, '#2B0A00');
  band(33.6, 34.0, '#42240B');
  band(34.0, 34.66, '#4F2F0A');
  band(34.66, 49.09, '#593810');
  const panel = (x0, x1) => {
    const p = (a, b, g0, g1, col) => q(X(a, 40), X(b, 40), wallY(g1), wallY(g0), col);
    p(x0, x1, 36.4, 49.09, '#2B0E01');
    p(x0 + 0.1, x1 - 0.1, 36.5, 49, '#5B3815');
    p(x0 + 0.55, x1 - 0.55, 36.95, 48.6, '#300D00');
    p(x0 + 0.75, x1 - 0.75, 37.15, 48.4, '#523413');
    p(x0 + 1.15, x1 - 1.15, 37.5, 48.0, '#280501');
    p(x0 + 1.35, x1 - 1.35, 37.7, 47.8, '#4F2F0A');
    p(x0 + 1.6, x1 - 1.6, 38.3, 47.5, '#5A3607');
    p(x0 + 1.6, x1 - 1.6, 38.3, 40.5, 'rgba(33,11,0,.25)');
  };
  for (const [a, b] of [
    [-1.2 - 62.57 * 2, 15.67 - 62.57 * 2],
    [-1.2 - 62.57, 15.67 - 62.57],
    [-1.2, 15.67],
    [21.72, 78.28],
    [84.33, 101.2],
    [84.33 + 62.57, 101.2 + 62.57],
    [84.33 + 62.57 * 2, 101.2 + 62.57 * 2],
  ])
    panel(a, b);
  band(49.09, 49.92, '#300C00');
  band(49.92, 51.24, '#492F16');
  band(51.24, 52.65, '#4E310F');
  band(52.65, 52.9, '#41240B');
  band(52.9, 53.23, '#270401');
  band(53.23, 53.4, '#58381A');
  band(53.4, 55.56, '#472802');
  band(55.56, 55.8, '#50321C');
  band(55.8, 56.47, '#290500');
  band(56.47, 57.21, '#412301');
  band(57.21, 57.96, '#2A0600');
  band(57.96, 58.87, '#180000');
  band(58.87, 59.2, '#000000');
  return (cupWallCache = list);
}
/* paint the room for the active camera (CP.*) into c, in screen units */
function cupRoomDraw(ctx) {
  const height = CP.H,
    project = (cam, Y, Z) => {
      const p = cupProject(cam, Y, Z);
      return [p[0], p[1]];
    },
    poly = pts => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
    };
  const wallZ = CUP_WALL.Zw,
    floorTop = CUP_WALL.Yf,
    tableEnd = CP.MZ - CP.TLo,
    zf = CP.TLo,
    zcam = -CP.Dc;
  ctx.fillStyle = '#F3D39F';
  ctx.fillRect(-1, -1, 102, height + 2);
  /* wall: only the part above the horizon line of the floor matters; quads on the plane Z=Zw */
  for (const w of cupWallList()) {
    poly([
      project(w.x0, w.y1, wallZ),
      project(w.x1, w.y1, wallZ),
      project(w.x1, w.y0, wallZ),
      project(w.x0, w.y0, wallZ),
    ]);
    ctx.fillStyle = w.col;
    ctx.fill();
  }
  /* floor: light planks running along the table */
  const z0 = zcam + 8;
  poly([
    project(-400, floorTop, z0),
    project(400, floorTop, z0),
    project(400, floorTop, wallZ),
    project(-400, floorTop, wallZ),
  ]);
  ctx.fillStyle = '#F3D39F';
  ctx.fill();
  {
    let sd = 7;
    const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      PT = ['#F2D6A4', '#F0D19C', '#F3D8A8', '#EFCF99', '#F1D3A0', '#F4DAAC', '#F3D7A6'];
    for (let x = -77, col = 0; x < 77; x += 7, col++) {
      let z = z0 - random() * 40;
      while (z < wallZ) {
        const L = 26 + random() * 30,
          z1 = Math.min(wallZ, z + L);
        poly([
          project(x, floorTop, z),
          project(x + 7, floorTop, z),
          project(x + 7, floorTop, z1),
          project(x, floorTop, z1),
        ]);
        ctx.fillStyle = PT[Math.floor(random() * PT.length)];
        ctx.fill();
        for (let k = 0; k < 3; k++) {
          const gx = x + 0.8 + random() * 5.4,
            w = 0.05 + random() * 0.12;
          poly([
            project(gx, floorTop, z),
            project(gx + w, floorTop, z),
            project(gx + w + (random() - 0.5) * 0.6, floorTop, z1),
            project(gx + (random() - 0.5) * 0.6, floorTop, z1),
          ]);
          ctx.fillStyle = `rgba(190,140,80,${0.05 + random() * 0.09})`;
          ctx.fill();
        }
        poly([
          project(x, floorTop, z1 - 0.15),
          project(x + 7, floorTop, z1 - 0.15),
          project(x + 7, floorTop, z1),
          project(x, floorTop, z1),
        ]);
        ctx.fillStyle = 'rgba(150,104,52,.26)';
        ctx.fill();
        z = z1;
      }
      poly([
        project(x - 0.1, floorTop, z0),
        project(x + 0.1, floorTop, z0),
        project(x + 0.1, floorTop, wallZ),
        project(x - 0.1, floorTop, wallZ),
      ]);
      ctx.fillStyle = 'rgba(150,104,52,.26)';
      ctx.fill();
    }
  }
  /* the floor under the table is in its shade */
  poly([
    project(-CP.TWo - 1, floorTop, tableEnd - 1),
    project(CP.TWo + 1, floorTop, tableEnd - 1),
    project(CP.TWo + 1, floorTop, zf),
    project(-CP.TWo - 1, floorTop, zf),
  ]);
  ctx.fillStyle = 'rgba(110,72,30,.18)';
  ctx.fill();
  /* the table's shadow on the floor to the left (light from the right) */
  poly([
    project(-CP.TWo - 9, floorTop, tableEnd - 1),
    project(-CP.TWo - 1, floorTop, tableEnd - 1),
    project(-CP.TWo - 1, floorTop, zf),
    project(-CP.TWo - 9, floorTop, zf),
  ]);
  ctx.fillStyle = 'rgba(60,40,10,.3)';
  ctx.fill();
  {
    const ao = [
      project(-400, floorTop, wallZ - 2.5),
      project(400, floorTop, wallZ - 2.5),
      project(400, floorTop, wallZ),
      project(-400, floorTop, wallZ),
    ];
    poly(ao);
    ctx.fillStyle = 'rgba(63,56,40,.35)';
    ctx.fill();
  }
  /* table shadow on the floor, light from the right and front */
  {
    const sx = CP.AX * -floorTop,
      sz = CP.AZ * -floorTop;
    poly([
      project(-CP.TWo + sx, floorTop, tableEnd + sz),
      project(CP.TWo + sx, floorTop, tableEnd + sz),
      project(CP.TWo + sx, floorTop, zf + sz),
      project(-CP.TWo + sx, floorTop, zf + sz),
    ]);
    ctx.fillStyle = 'rgba(63,44,21,.36)';
    ctx.fill();
  }
  /* legs and crossbars (front faces), far end first */
  for (const ze of [zf - 1 - CUP_WALL.LW, tableEnd + 1]) {
    for (const sx of [-1, 1]) {
      const x0 = sx * CUP_WALL.LX - CUP_WALL.LW / 2;
      poly([
        project(x0, -CUP_WALL.tk, ze),
        project(x0 + CUP_WALL.LW, -CUP_WALL.tk, ze),
        project(x0 + CUP_WALL.LW, floorTop, ze),
        project(x0, floorTop, ze),
      ]);
      ctx.fillStyle = '#161616';
      ctx.fill();
      poly([
        project(x0 + CUP_WALL.LW * 0.8, -CUP_WALL.tk, ze),
        project(x0 + CUP_WALL.LW, -CUP_WALL.tk, ze),
        project(x0 + CUP_WALL.LW, floorTop, ze),
        project(x0 + CUP_WALL.LW * 0.8, floorTop, ze),
      ]);
      ctx.fillStyle = 'rgba(255,255,255,.06)';
      ctx.fill();
    }
    poly([
      project(-CUP_WALL.LX, CUP_WALL.YC + 1, ze + 0.6),
      project(CUP_WALL.LX, CUP_WALL.YC + 1, ze + 0.6),
      project(CUP_WALL.LX, CUP_WALL.YC - 1, ze + 0.6),
      project(-CUP_WALL.LX, CUP_WALL.YC - 1, ze + 0.6),
    ]);
    ctx.fillStyle = '#141414';
    ctx.fill();
  }
  /* the end face toward you shows when the camera is past the end */
  if (zcam < tableEnd) {
    poly([
      project(-CP.TWo, 0, tableEnd),
      project(CP.TWo, 0, tableEnd),
      project(CP.TWo, -CUP_WALL.tk, tableEnd),
      project(-CP.TWo, -CUP_WALL.tk, tableEnd),
    ]);
    ctx.fillStyle = '#0E3020';
    ctx.fill();
  }
  /* table top: border, felt (edges darker), centre line */
  const quad = (x0, x1, a, b) => poly([project(x0, 0, a), project(x1, 0, a), project(x1, 0, b), project(x0, 0, b)]);
  quad(-CP.TWo, CP.TWo, tableEnd, zf);
  ctx.fillStyle = '#F8F8F8';
  ctx.fill();
  quad(-CP.TW, CP.TW, tableEnd + (CP.TLo - CP.TL), CP.TL);
  const gradient = ctx.createLinearGradient(0, 0, 100, 0);
  for (const [u, col] of [
    [0, '#00875B'],
    [0.1, '#009261'],
    [0.25, '#009B67'],
    [0.4, '#019C68'],
    [0.6, '#019C68'],
    [0.75, '#009B67'],
    [0.9, '#009261'],
    [1, '#00875B'],
  ])
    gradient.addColorStop(u, col);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.fillStyle = cupLamp(ctx, project(0, 0, CP.TL)[1], project(0, 0, Math.max(tableEnd, 0))[1]);
  ctx.fill();
  quad(-0.28, 0.28, tableEnd + (CP.TLo - CP.TL), CP.TL);
  ctx.fillStyle = '#F4F4F4';
  ctx.fill();
}
