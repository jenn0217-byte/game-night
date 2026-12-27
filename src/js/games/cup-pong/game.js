/* CUP PONG */
/*
 * World: X across, Y up, Z away from the thrower. Screen W=100 units; Residuals are under 0.2 units
 * (0.2% of the screen width). Camera: 93.5 units above the table, 47.7 behind its near end, pitched
 * down 51 degrees. Table green 54.4 wide, 76.3 long, white border ~1 unit. Cups: rim radius 3.44,
 * base radius 2.26, height 9.51, 7.35 apart (rims just short of touching), back row centre 66.5. Ball
 * radius 1.33. Light from the right and front: a point at height h casts its shadow (-0.58h, 0,
 * +0.55h). a phone shorter than 178 units moves the whole scene up by the difference.
 */
const CP = {
  F: 213.6296,
  Dc: 47.6644,
  Hc: 93.5198,
  th: 0.8942,
  ct: Math.cos(0.8942),
  st: Math.sin(0.8942),
  cy: 101.46,
  cy0: 101.4597,
  H: 185,
  SH: 0,
  R: 3.4369,
  S: 7.3534,
  ZB: 66.5428,
  rb: 2.05,
  CH: 9.513,
  br: 1.5,
  TW: 27.2,
  TWo: 28.154,
  TL: 76.3406,
  TLo: 77.397,
  ZN: -70,
  g: 450,
  Z0: -10.27,
  FL: -76,
  flip: false,
  kN: 2.2176,
  P0: 0.52,
  GAIN: 150,
  ZC: 58,
  AX: -0.5811,
  AZ: 0.5495,
};
/* Both live in your own world: the rack you throw at is at +Z, your own rack is its mirror at -Z (cpM). */
CP.cams = {
  std: { Zc: -47.6644, Hc: 93.5198, th: 0.8942, F: 213.6296, cy0: 101.4597 },
  rep: { Zc: -116.02, Hc: 95.635, th: 0.886, F: 206.56, cy0: 86.251 },
};
CP.MZ = CP.ZN + CP.TL;
CP.kcap = 1.12;
const cpM = (x, z) => [-x, CP.MZ - z];
function cpCam(c) {
  CP.Dc = -c.Zc;
  CP.Hc = c.Hc;
  CP.th = c.th;
  CP.ct = Math.cos(c.th);
  CP.st = Math.sin(c.th);
  CP.F = c.F;
  CP.cy = c.cy0 - CP.SH;
  CP.kcap = c === CP.cams.std ? 1.12 : 9;
}
function cpCamMix(a, b, u) {
  const m = k => a[k] + (b[k] - a[k]) * u;
  return { Zc: m('Zc'), Hc: m('Hc'), th: m('th'), F: m('F'), cy0: m('cy0') };
}
function cpSetH(H) {
  CP.H = H;
  CP.SH = Math.max(0, 178 - H);
  cpCam(CP.cams.std);
  CP.kN = cpProj(0, 0, CP.Z0)[2];
  const P = cpPos(10);
  CP.ZC = P.reduce((t, q) => t + q[1], 0) / P.length;
}
function cpView() {
  cpCam(CP.cams.std);
}
/* each player picks a cup colour; it is stored in the game so both phones agree. */
const CPCOLS = {
  b: ['Blue', '#1C3BA7'],
  r: ['Red', '#CC0B09'],
  k: ['Black', '#3A3A3A'],
  p: ['Pink', '#E8559A'],
  v: ['Purple', '#7A3BD6'],
  g: ['Green', '#1E9E4A'],
  o: ['Orange', '#F07A1A'],
  y: ['Yellow', '#F2C21A'],
};
function cpCol(p, g) {
  g = g || cur();
  const k = g && g.col && g.col[p];
  if (CPCOLS[k]) return k;
  let kr = p === 'p2';
  try {
    if (typeof wantsPink === 'function') {
      const a = wantsPink('p1'),
        b = wantsPink('p2');
      if (a || b) kr = wantsPink(p);
    }
  } catch (e) {
    report(e);
  }
  return kr ? 'p' : 'b';
}
function cpProj(X, Y, Z) {
  const dz = Z + CP.Dc,
    dy = Y - CP.Hc,
    dep = dz * CP.ct - dy * CP.st,
    up = dy * CP.ct + dz * CP.st,
    k = CP.F / dep;
  return [50 + X * k, CP.cy - up * k, k];
}
const cpK = (Z, Y) => CP.F / ((Z + CP.Dc) * CP.ct - ((Y || 0) - CP.Hc) * CP.st);
/* rack layouts, rims touching (2R apart, rows 2R*sin60 apart), back row near the far edge */
const CPPOS = {};
function cpPos(n) {
  if (CPPOS[n]) return CPPOS[n].map(q => q.slice());
  const out = [],
    S = CP.S,
    RZ = S * 0.866,
    ZB = CP.ZB,
    tri = rows => {
      let z = ZB;
      rows.forEach(k => {
        for (let i = 0; i < k; i++) out.push([(i - (k - 1) / 2) * S, z]);
        z -= RZ;
      });
    };
  if (n === 10) tri([4, 3, 2, 1]);
  else if (n === 6) {
    tri([3, 2, 1]);
    out.forEach(q => (q[1] -= 3.0));
  } else if (n === 4) tri([1, 2, 1]);
  else if (n === 3) {
    tri([2, 1]);
    out.forEach(q => (q[1] -= 4.7));
  } else if (n === 2) {
    out.push([0, ZB], [0, ZB - S]);
  } else for (let i = 0; i < n; i++) out.push([0, ZB - 2 - i * S]);
  CPPOS[n] = out;
  return out.map(q => q.slice());
}
const cpLeft = a => (a || []).filter(Boolean).length;
const cpRack = () => [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
/* otherwise cups stay where they are */
function cpRerack(a) {
  const left = cpLeft(a),
    n = a.length;
  for (const k of [6, 3]) if (left === k && n > k) return Array(k).fill(1);
  return a;
}
const cpSeen = new Set();
function cpSeenLoad(id) {
  try {
    const s = JSON.parse(localStorage.getItem('gn-cup-seen-' + id) || '[]');
    s.forEach(x => cpSeen.add(x));
  } catch (e) {
    report(e);
  }
}
function cpSeenAdd(id, sid) {
  cpSeen.add(sid);
  try {
    const k = 'gn-cup-seen-' + id,
      s = JSON.parse(localStorage.getItem(k) || '[]');
    s.push(sid);
    localStorage.setItem(k, JSON.stringify(s.slice(-16)));
  } catch (e) {
    report(e);
  }
}
/* the throw: a = X where it comes down at depth d. Deterministic fixed substeps, so both phones see the same arc.
   v>=4: high arc, 0.8-0.9s flight, one bounce and a quick roll-out. Older shots keep their flatter arc. */
function cpSim(cups, a, d, v) {
  const P = cpPos(cups.length),
    nv = (v || 0) >= 4,
    n7 = (v || 0) >= 8,
    n9 = (v || 0) >= 9,
    CH = n7 ? CP.CH : (v || 0) >= 6 ? 12 : (v || 0) >= 5 ? 16 : 13,
    grav = n9 ? 530 : n7 ? CP.g : nv ? 400 : 330,
    T = n9
      ? 0.617 + Math.max(0, d - CP.Z0) / 420
      : n7
        ? 0.74 + Math.max(0, d - CP.Z0) / 420
        : nv
          ? 0.72 + Math.max(0, d - CP.Z0) / 1400
          : 0.5 + Math.max(0, d - CP.Z0) / 900,
    Y0 = CP.br,
    b = { x: 0, y: Y0, z: CP.Z0, vx: a / T, vy: (CH - Y0 + 0.5 * grav * T * T) / T, vz: (d - CP.Z0) / T };
  return {
    b,
    P,
    cups: cups.slice(),
    t: 0,
    done: false,
    made: -1,
    inT: 0,
    in0: null,
    rims: 0,
    bounces: 0,
    T,
    nv,
    CH,
    land: -1,
    alpha: 1,
    step(dt) {
      const h = 1 / 240;
      let n = Math.round(dt / h);
      while (n-- > 0 && !this.done) this.sub(h);
    },
    sub(h) {
      const b = this.b,
        P = this.P,
        CH = this.CH;
      if (this.made >= 0) {
        this.inT += h;
        const k = Math.min(1, this.inT / 0.15),
          [cx, cz] = P[this.made];
        b.x = this.in0.x + (cx - this.in0.x) * k;
        b.z = this.in0.z + (cz - this.in0.z) * k;
        b.y = CH - (CH - 3.4) * k * k;
        if (k >= 1) this.done = true;
        return;
      }
      const py = b.y;
      this.t += h;
      b.vy -= grav * h;
      b.x += b.vx * h;
      b.y += b.vy * h;
      b.z += b.vz * h;
      if (!this.cross && py >= CH && b.y < CH && b.vy < 0) this.cross = { x: b.x, z: b.z };
      for (let i = 0; i < P.length; i++) {
        if (!this.cups[i]) continue;
        const [cx, cz] = P[i],
          dx = b.x - cx,
          dz = b.z - cz,
          dist = Math.hypot(dx, dz);
        if (py >= CH && b.y < CH && b.vy < 0 && dist < CP.R + CP.br) {
          if (dist < CP.R) {
            this.made = i;
            this.in0 = { x: b.x, z: b.z };
            b.y = CH;
            return;
          }
          const nx = dist ? dx / dist : 1,
            nz = dist ? dz / dist : 0;
          const vn = b.vx * nx + b.vz * nz;
          if (vn < 0) {
            b.vx -= 1.5 * vn * nx;
            b.vz -= 1.5 * vn * nz;
          }
          b.vx += nx * 30;
          b.vz += nz * 30;
          b.vx *= 0.75;
          b.vz *= 0.6;
          b.vy = Math.abs(b.vy) * (n9 ? 0.65 : 0.45);
          b.y = CH;
          this.rims++;
          continue;
        }
        if (b.y < CH && b.y > -1) {
          const rr = CP.rb + ((CP.R - CP.rb) * Math.max(0, b.y)) / CH + CP.br;
          if (dist < rr && dist > CP.R - 1) {
            const nx = dx / dist,
              nz = dz / dist;
            b.x = cx + nx * rr;
            b.z = cz + nz * rr;
            const vn = b.vx * nx + b.vz * nz;
            if (vn < 0) {
              b.vx -= 1.5 * vn * nx;
              b.vz -= 1.5 * vn * nz;
            }
          }
        }
      }
      const onT = Math.abs(b.x) <= CP.TW && b.z >= CP.ZN && b.z <= CP.TL;
      if (onT && b.y < CP.br && py >= CP.br - 0.01) {
        b.y = CP.br;
        if (this.land < 0) this.land = this.t;
        if (b.vy < -35) {
          b.vy = -b.vy * (this.nv ? 0.42 : 0.5);
          this.bounces++;
        } else b.vy = 0;
        b.vx *= 0.92;
        b.vz *= 0.92;
      }
      if (onT && b.y <= CP.br + 0.01 && b.vy === 0) {
        b.y = CP.br;
        const f = this.nv ? 0.9 : 1.6;
        b.vx *= 1 - f * h;
        b.vz *= 1 - f * h;
        if (!this.nv && Math.hypot(b.vx, b.vz) < 12) this.done = true;
      }
      if (this.nv && this.land >= 0) {
        const a = this.t - this.land,
          a0 = v >= 5 ? 0.42 : 0.55,
          a1 = v >= 5 ? 0.18 : 0.25;
        if (a > a0) {
          this.alpha = Math.max(0, 1 - (a - a0) / a1);
          if (this.alpha <= 0) this.done = true;
        }
      }
      if (b.y < -40 || this.t > 3.2) this.done = true;
    },
  };
}
/*
 * the swipe: direction aims (the ball comes down on the screen ray the finger drew), length plus
 * release speed set the distance
 */
function cpAim(path) {
  if (!path || path.length < 2) return null;
  const a = path[0],
    z = path[path.length - 1],
    H = CP.H,
    dy = a.y - z.y;
  let dx = z.x - a.x;
  if (dy <= 0.05 * H) return null;
  {
    const q6 = path.find(p => a.y - p.y >= 0.6 * dy);
    if (q6 && a.y - q6.y > 0) dx = (dx + ((q6.x - a.x) / (a.y - q6.y)) * dy) / 2;
  }
  /* release speed over the last ~90ms of movement (a finger that pauses before lifting keeps the speed it had) */
  let e = path.length - 1;
  while (e > 0 && Math.hypot(path[e].x - z.x, path[e].y - z.y) < 0.6) e--;
  const ze = path[Math.min(path.length - 1, e + 1)];
  let i = e;
  while (i > 0 && ze.t - path[i - 1].t < 90) i--;
  const q = path[i],
    dt = Math.max(16, ze.t - q.t),
    sp = ((Math.hypot(ze.x - q.x, ze.y - q.y) / dt) * 1000) / H;
  const P = (Math.hypot(dx, dy) / H) * (0.9 + 0.1 * Math.min(1, sp / 0.5)) + 0.08 * Math.min(sp, 4),
    Z = Math.max(CP.Z0 + 12, Math.min(CP.TL + 16, CP.ZC + (P - CP.P0) * CP.GAIN));
  const b = cpProj(0, CP.br, CP.Z0),
    sy = cpProj(0, CP.CH, Z)[1],
    k = cpK(Z, CP.CH),
    sx = b[0] + (dx / dy) * (b[1] - sy);
  return { X: Math.max(-60, Math.min(60, (sx - 50) / k)), Z, P, sp };
}
/*
 * a few px of finger error is a whole row in perspective: depth eases toward the live cups, the
 * landing is drawn a little toward the nearest cup
 */
function cpAssist(cups, X, Z) {
  const P = cpPos(cups.length),
    live = P.filter((_, i) => cups[i]);
  if (!live.length) return { X, Z };
  const zc = live.reduce((t, q) => t + q[1], 0) / live.length,
    e = Z - zc,
    E = 12,
    kc = 0.88;
  Z = zc + (Math.abs(e) < E ? e * kc : Math.sign(e) * (E * kc + Math.abs(e) - E));
  let best = null,
    bd = 1e9;
  for (const q of live) {
    const d = Math.hypot(q[0] - X, (q[1] - Z) * 0.8);
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  if (best && bd < 9) {
    const m = 0.12 * (1 - bd / 9) + 0.015;
    X += (best[0] - X) * m;
    Z += (best[1] - Z) * m;
  }
  return { X, Z };
}
let CPHINT = null;
const cpHintOn = () => {
  if (CPHINT == null) {
    try {
      CPHINT = localStorage.getItem('gn-hint-cup') !== '1';
    } catch (_) {
      CPHINT = true;
    }
  }
  return CPHINT;
};
const cpHintDone = () => {
  if (CPHINT === false) return;
  CPHINT = false;
  try {
    localStorage.setItem('gn-hint-cup', '1');
  } catch (e) {
    report(e);
  }
};
/* offscreen layers: everything static is painted once per size, per frame only moving things are drawn */
const CPL = { m: new Map(), key: '' };
function cpLayer(key, w, h, paint) {
  const ck = CPL.key + '|' + key;
  let L = CPL.m.get(key);
  if (L && L.ck === ck) return L;
  const s = CPL.s,
    cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil(w * s));
  cv.height = Math.max(1, Math.ceil(h * s));
  const c = cv.getContext('2d');
  if (c) {
    c.scale(s, s);
    paint(c);
  }
  L = { cv, w, h, ck };
  CPL.m.set(key, L);
  if (CPL.m.size > 40) {
    const first = CPL.m.keys().next().value;
    CPL.m.delete(first);
  }
  return L;
}
function cpScale(cv) {
  const s = cv.s * cv.dpr,
    key = `${CP.H}|${s.toFixed(3)}`;
  if (CPL.key !== key) {
    CPL.key = key;
    CPL.s = s;
    CPL.m.clear();
  }
}
if (document.fonts && document.fonts.ready)
  document.fonts.ready.then(() => {
    CPL.m.clear();
  });
/*
 * panel: column through a panel from gy 34.6 (chair rail, top bevel, field, bottom bevel, base rail,
 * baseboard, floor edge); bl/br: horizontal profile across the middle panel's left and right bevels
 * at gy 43; floorAO: the floor from the black baseboard line down.
 */
const CPGP = {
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
function cpRows(rl, y0) {
  const u = CPGP.u,
    out = [];
  let y = y0;
  for (const [h, n] of rl) {
    out.push([y, n * u, '#' + h]);
    y += n * u;
  }
  return out;
}
/* vertical edges lean toward the vanishing point 273 units down */
function cpBg(wp, hp) {
  const cv = document.createElement('canvas');
  cv.width = wp;
  cv.height = hp;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const s = wp / 100;
  c.scale(s, s);
  const H = CP.H,
    SH = CP.SH,
    u = CPGP.u;
  const poly = pts => {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
  };
  const Y = gy => gy - SH,
    lean = (x, gyRef, gy) => 50 + ((x - 50) * (273 - gy)) / (273 - gyRef);
  /* floor: flat laminate in screen space: planks 7.2 tall, staggered, light grain */
  c.fillStyle = '#F1D4A0';
  c.fillRect(0, 0, 100, H);
  {
    let sd = 11;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      PT = ['#F2D6A4', '#F0D19C', '#F3D8A8', '#EFCF99', '#F1D3A0', '#F4DAAC'];
    for (let r = 0, gy = 56; gy < H + SH + 8; gy += 7.2, r++) {
      const off = (r % 2 ? 5.5 : 0) + rn() * 3;
      for (let x = -14 + off; x < 104;) {
        const L = 18 + rn() * 20;
        c.fillStyle = PT[Math.floor(rn() * PT.length)];
        c.fillRect(x, Y(gy), L, 7.2);
        for (let k = 0; k < 4; k++) {
          c.fillStyle = `rgba(190,140,80,${(0.05 + rn() * 0.09).toFixed(3)})`;
          c.fillRect(x + 1 + rn() * (L - 2), Y(gy) + rn() * 6.8, 2 + rn() * 8, 0.12 + rn() * 0.2);
        }
        c.fillStyle = 'rgba(150,104,52,.28)';
        c.fillRect(x + L - 0.12, Y(gy), 0.14, 7.2);
        x += L;
      }
      c.fillStyle = 'rgba(150,104,52,.22)';
      c.fillRect(0, Y(gy) - 0.07, 100, 0.14);
    }
  }
  /* the floor's dark edge under the baseboard */
  for (const [y, h, col] of cpRows(CPGP.floorAO, CPGP.floorY0)) {
    c.fillStyle = col;
    c.fillRect(-1, Y(y), 102, h + 0.02);
  }
  /* the table's shadow on the floor: soft-topped block on the left, from gy 73 down to the table's edge (none on the right) */
  {
    const P0 = (X, Z) => {
        const p = cpProj(X, 0, Z);
        return [p[0], p[1]];
      },
      e0 = P0(-CP.TWo, CP.TLo),
      e1 = P0(-CP.TWo, CP.ZN);
    const g = c.createLinearGradient(0, Y(72), 0, Y(74.2));
    g.addColorStop(0, 'rgba(60,40,10,0)');
    g.addColorStop(1, 'rgba(60,40,10,.34)');
    c.save();
    poly([
      [e0[0] + 0.4, e0[1]],
      [e1[0] + 0.4, e1[1]],
      [-1, e1[1]],
      [-1, e0[1]],
    ]);
    c.clip();
    c.fillStyle = g;
    c.fillRect(-1, Y(72), 102, 2.2);
    c.fillStyle = 'rgba(60,40,10,.34)';
    c.fillRect(-1, Y(74.2), 102, H);
    c.restore();
  }
  /* striped wallpaper (8.2-unit stripes at gy 15; edges lean) with its shade under the chair rail */
  c.fillStyle = CPGP.stripeDark;
  c.fillRect(-1, -1, 102, Y(31.45) + 1);
  for (let x = 11.5 - 16.42 * 4; x < 120; x += 16.42) {
    poly([
      [lean(x, 15, -SH - 2), Y(-SH - 2)],
      [lean(x + 8.21, 15, -SH - 2), Y(-SH - 2)],
      [lean(x + 8.21, 15, 31.45), Y(31.45)],
      [lean(x, 15, 31.45), Y(31.45)],
    ]);
    c.fillStyle = CPGP.stripeLight;
    c.fill();
  }
  {
    const g = c.createLinearGradient(0, Y(29.7), 0, Y(31.45));
    g.addColorStop(0, 'rgba(40,20,0,0)');
    g.addColorStop(1, 'rgba(40,20,0,.26)');
    c.fillStyle = g;
    c.fillRect(-1, Y(29.7), 102, 1.75);
  }
  /*
   * wall rows between the panels (the sampled gap column, then the field, then the base rail +
   * baseboard rows of the panel column)
   */
  for (const [y, h, col] of cpRows(CPGP.gap, CPGP.gapY0)) {
    if (y < 31.4) continue;
    c.fillStyle = col;
    c.fillRect(-1, Y(y), 102, h + 0.02);
  }
  c.fillStyle = '#5A3B0F';
  c.fillRect(-1, Y(46.1), 102, 7.3);
  for (const [y, h, col] of cpRows(CPGP.panel, CPGP.panelY0)) {
    if (y < 53.3) continue;
    c.fillStyle = col;
    c.fillRect(-1, Y(y), 102, h + 0.02);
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
    for (const [y, h, col] of cpRows(CPGP.panel, CPGP.panelY0)) {
      if (y < 35.5 || y > 53.45) continue;
      const a = lean(x0 + bw - 0.3, 43, y),
        b = lean(x1 - bwr + 0.3, 43, y);
      c.fillStyle = col;
      c.fillRect(a, Y(y), b - a, h + 0.02);
    }
    const strip = (rl, xs, wd, side) => {
      c.save();
      const gyA = 35.5,
        gyB = 53.45,
        kx = (side < 0 ? xl(gyB) - xl(gyA) : xr(gyB) - xr(gyA)) / (gyB - gyA),
        x00 = side < 0 ? xl(gyA) : xr(gyA);
      c.transform(1, 0, kx, 1, x00 - kx * Y(gyA), 0);
      let x = side < 0 ? 0 : -wd;
      for (const [h, n] of rl) {
        c.fillStyle = '#' + h;
        c.fillRect(x - 0.01, Y(gyA), n * u + 0.02, gyB - gyA);
        x += n * u;
      }
      c.restore();
    };
    strip(CPGP.bl, x0, bw, -1);
    strip(CPGP.br, x1, bwr, 1);
  };
  panel(-14.8, 16.75);
  panel(21.4, 80.0);
  panel(83.1, 116);
  const P = (X, Z) => {
      const p = cpProj(X, 0, Z);
      return [p[0], p[1]];
    },
    quad = (x0, x1, z0, z1) => poly([P(x0, z0), P(x1, z0), P(x1, z1), P(x0, z1)]);
  quad(-CP.TWo, CP.TWo, CP.ZN, CP.TLo);
  c.fillStyle = '#FFFFFF';
  c.fill();
  c.save();
  quad(-CP.TW, CP.TW, CP.ZN, CP.TL);
  c.clip();
  c.fillStyle = '#009D69';
  c.fillRect(-1, -1, 102, H + 2);
  {
    const g = c.createLinearGradient(0, 0, 100, 0);
    CPGP.vigX.forEach((f, i) => {
      g.addColorStop((i * 2) / 100, `rgba(0,0,0,${(1 - f).toFixed(3)})`);
    });
    g.addColorStop(0.5, 'rgba(0,0,0,0)');
    CPGP.vigX.forEach((f, i) => {
      g.addColorStop(1 - (i * 2) / 100, `rgba(0,0,0,${(1 - f).toFixed(3)})`);
    });
    c.fillStyle = g;
    c.fillRect(-1, -1, 102, H + 2);
  }
  {
    const far = P(0, CP.TL)[1],
      g = c.createLinearGradient(0, far, 0, far + 18);
    [47.2, 49, 51, 53, 55, 57, 59, 61, 63, 65].forEach((gy, i) =>
      g.addColorStop(Math.min(1, (gy - 47.1) / 18), `rgba(0,0,0,${(1 - CPGP.vigTop[i]).toFixed(3)})`),
    );
    c.fillStyle = g;
    c.fillRect(-1, far, 102, 18);
  }
  {
    const g = c.createLinearGradient(0, Y(186), 0, Y(203));
    [186, 190, 194, 198, 202].forEach((gy, i) =>
      g.addColorStop((gy - 186) / 17, `rgba(0,0,0,${(1 - CPGP.vigBot[i]).toFixed(3)})`),
    );
    c.fillStyle = g;
    c.fillRect(-1, Y(186), 102, H);
  }
  c.restore();
  quad(-0.4, 0.4, CP.ZN, CP.TL);
  c.fillStyle = '#FFFFFF';
  c.fill();
  return cv;
}
/*
 * the same room as real 3D geometry, for the replay camera and the camera glide (cpBg stays the exact
 * screen-space version for the throwing view). The wall sits at Z 96.9; each wall band and panel is
 * the cpBg one moved onto that plane, so the glide ends on the same picture.
 */
const CPW = { Zw: 96.892, Yf: -27.79, tk: 2.573, LX: 19.65, LW: 3.06, YC: -15.21 };
function cpProjC(c, X, Y, Z) {
  const ct = Math.cos(c.th),
    st = Math.sin(c.th),
    dz = Z - c.Zc,
    dy = Y - c.Hc,
    dep = dz * ct - dy * st,
    up = dy * ct + dz * st,
    k = c.F / dep;
  return [50 + X * k, c.cy0 - up * k, k, dep];
}
let CPWY = null;
function cpWallY(gy) {
  const c = CP.cams.std;
  let lo = -60,
    hi = c.Hc + ((CPW.Zw - c.Zc) * Math.cos(c.th)) / Math.sin(c.th) - 1;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (cpProjC(c, 0, m, CPW.Zw)[1] > gy) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}
function cpWallK(gy) {
  return cpProjC(CP.cams.std, 0, cpWallY(gy), CPW.Zw)[2];
}
function cpWallList() {
  if (CPWY) return CPWY;
  const L = [],
    Y = cpWallY,
    X = (x, gy) => (x - 50) / cpWallK(gy),
    q = (x0, x1, y0, y1, col) => L.push({ x0, x1, y0, y1, col });
  const band = (g0, g1, col) => q(-400, 400, Y(g1), Y(g0), col);
  q(-400, 400, Y(31.45), 160, '#634425');
  for (let x = 44.61 - 15.42 * 14; x < 50 + 15.42 * 14; x += 15.42)
    q(X(x, 30), X(x + 7.71, 30), Y(31.45), 160, '#9B7B5C');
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
    const p = (a, b, g0, g1, col) => q(X(a, 40), X(b, 40), Y(g1), Y(g0), col);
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
  return (CPWY = L);
}
/* paint the room for the active camera (CP.*) into c, in screen units */
function cpRoom3(c) {
  const H = CP.H,
    P = (X, Y, Z) => {
      const p = cpProj(X, Y, Z);
      return [p[0], p[1]];
    },
    poly = pts => {
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.closePath();
    };
  const Zw = CPW.Zw,
    Yf = CPW.Yf,
    zn = CP.MZ - CP.TLo,
    zf = CP.TLo,
    zcam = -CP.Dc;
  c.fillStyle = '#F3D39F';
  c.fillRect(-1, -1, 102, H + 2);
  /* wall: only the part above the horizon line of the floor matters; quads on the plane Z=Zw */
  for (const w of cpWallList()) {
    poly([P(w.x0, w.y1, Zw), P(w.x1, w.y1, Zw), P(w.x1, w.y0, Zw), P(w.x0, w.y0, Zw)]);
    c.fillStyle = w.col;
    c.fill();
  }
  /* floor: light planks running along the table */
  const z0 = zcam + 8;
  poly([P(-400, Yf, z0), P(400, Yf, z0), P(400, Yf, Zw), P(-400, Yf, Zw)]);
  c.fillStyle = '#F3D39F';
  c.fill();
  {
    let sd = 7;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      PT = ['#F2D6A4', '#F0D19C', '#F3D8A8', '#EFCF99', '#F1D3A0', '#F4DAAC', '#F3D7A6'];
    for (let x = -77, col = 0; x < 77; x += 7, col++) {
      let z = z0 - rn() * 40;
      while (z < Zw) {
        const L = 26 + rn() * 30,
          z1 = Math.min(Zw, z + L);
        poly([P(x, Yf, z), P(x + 7, Yf, z), P(x + 7, Yf, z1), P(x, Yf, z1)]);
        c.fillStyle = PT[Math.floor(rn() * PT.length)];
        c.fill();
        for (let k = 0; k < 3; k++) {
          const gx = x + 0.8 + rn() * 5.4,
            w = 0.05 + rn() * 0.12;
          poly([
            P(gx, Yf, z),
            P(gx + w, Yf, z),
            P(gx + w + (rn() - 0.5) * 0.6, Yf, z1),
            P(gx + (rn() - 0.5) * 0.6, Yf, z1),
          ]);
          c.fillStyle = `rgba(190,140,80,${0.05 + rn() * 0.09})`;
          c.fill();
        }
        poly([P(x, Yf, z1 - 0.15), P(x + 7, Yf, z1 - 0.15), P(x + 7, Yf, z1), P(x, Yf, z1)]);
        c.fillStyle = 'rgba(150,104,52,.26)';
        c.fill();
        z = z1;
      }
      poly([P(x - 0.1, Yf, z0), P(x + 0.1, Yf, z0), P(x + 0.1, Yf, Zw), P(x - 0.1, Yf, Zw)]);
      c.fillStyle = 'rgba(150,104,52,.26)';
      c.fill();
    }
  }
  /* the floor under the table is in its shade */
  poly([P(-CP.TWo - 1, Yf, zn - 1), P(CP.TWo + 1, Yf, zn - 1), P(CP.TWo + 1, Yf, zf), P(-CP.TWo - 1, Yf, zf)]);
  c.fillStyle = 'rgba(110,72,30,.18)';
  c.fill();
  /* the table's shadow on the floor to the left (light from the right) */
  poly([P(-CP.TWo - 9, Yf, zn - 1), P(-CP.TWo - 1, Yf, zn - 1), P(-CP.TWo - 1, Yf, zf), P(-CP.TWo - 9, Yf, zf)]);
  c.fillStyle = 'rgba(60,40,10,.3)';
  c.fill();
  {
    const ao = [P(-400, Yf, Zw - 2.5), P(400, Yf, Zw - 2.5), P(400, Yf, Zw), P(-400, Yf, Zw)];
    poly(ao);
    c.fillStyle = 'rgba(63,56,40,.35)';
    c.fill();
  }
  /* table shadow on the floor, light from the right and front */
  {
    const sx = CP.AX * -Yf,
      sz = CP.AZ * -Yf;
    poly([
      P(-CP.TWo + sx, Yf, zn + sz),
      P(CP.TWo + sx, Yf, zn + sz),
      P(CP.TWo + sx, Yf, zf + sz),
      P(-CP.TWo + sx, Yf, zf + sz),
    ]);
    c.fillStyle = 'rgba(63,44,21,.36)';
    c.fill();
  }
  /* legs and crossbars (front faces), far end first */
  for (const ze of [zf - 1 - CPW.LW, zn + 1]) {
    for (const sx of [-1, 1]) {
      const x0 = sx * CPW.LX - CPW.LW / 2;
      poly([P(x0, -CPW.tk, ze), P(x0 + CPW.LW, -CPW.tk, ze), P(x0 + CPW.LW, Yf, ze), P(x0, Yf, ze)]);
      c.fillStyle = '#161616';
      c.fill();
      poly([
        P(x0 + CPW.LW * 0.8, -CPW.tk, ze),
        P(x0 + CPW.LW, -CPW.tk, ze),
        P(x0 + CPW.LW, Yf, ze),
        P(x0 + CPW.LW * 0.8, Yf, ze),
      ]);
      c.fillStyle = 'rgba(255,255,255,.06)';
      c.fill();
    }
    poly([
      P(-CPW.LX, CPW.YC + 1, ze + 0.6),
      P(CPW.LX, CPW.YC + 1, ze + 0.6),
      P(CPW.LX, CPW.YC - 1, ze + 0.6),
      P(-CPW.LX, CPW.YC - 1, ze + 0.6),
    ]);
    c.fillStyle = '#141414';
    c.fill();
  }
  /* the end face toward you shows when the camera is past the end */
  if (zcam < zn) {
    poly([P(-CP.TWo, 0, zn), P(CP.TWo, 0, zn), P(CP.TWo, -CPW.tk, zn), P(-CP.TWo, -CPW.tk, zn)]);
    c.fillStyle = '#0E3020';
    c.fill();
  }
  /* table top: border, felt (edges darker), centre line */
  const quad = (x0, x1, a, b) => poly([P(x0, 0, a), P(x1, 0, a), P(x1, 0, b), P(x0, 0, b)]);
  quad(-CP.TWo, CP.TWo, zn, zf);
  c.fillStyle = '#F8F8F8';
  c.fill();
  quad(-CP.TW, CP.TW, zn + (CP.TLo - CP.TL), CP.TL);
  const fg = c.createLinearGradient(0, 0, 100, 0);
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
    fg.addColorStop(u, col);
  c.fillStyle = fg;
  c.fill();
  quad(-0.28, 0.28, zn + (CP.TLo - CP.TL), CP.TL);
  c.fillStyle = '#F4F4F4';
  c.fill();
}
/* convex hull (screen points) for shadows */
function cpHull(pts) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [],
    up = [];
  for (const p of pts) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  up.pop();
  lo.pop();
  return lo.concat(up);
}
const CPN = 28,
  CPC = [...Array(CPN)].map((_, i) => [Math.cos((i / CPN) * Math.PI * 2), Math.sin((i / CPN) * Math.PI * 2)]);
const cpRing = (X, Y, Z, r, up) =>
  CPC.map(([a, b]) => {
    const p = cpProj(X + a * r, Y, Z + b * r);
    return [p[0], p[1] - (up || 0)];
  });
/* the cup's shadow on the table: hull of its base and its rim pushed along the light */
function cpCupShadow(X, Z) {
  return cpHull(cpRing(X, 0, Z, CP.rb).concat(cpRing(X + CP.AX * CP.CH, 0, Z + CP.AZ * CP.CH, CP.R)));
}
/* body gradients: red and blue are the sampled ones; the others take the red cup's light-to-dark shape and tint it */
const CPCOL = { r: CPGP.red.map(([u, h]) => [u, '#' + h]), b: CPGP.blue.map(([u, h]) => [u, '#' + h]) };
{
  const lum = CPGP.red.map(([u, h]) => [u, parseInt(h.slice(0, 2), 16) / 204]);
  for (const k in CPCOLS) {
    if (CPCOL[k]) continue;
    const c = CPCOLS[k][1],
      R = parseInt(c.slice(1, 3), 16),
      G = parseInt(c.slice(3, 5), 16),
      B = parseInt(c.slice(5, 7), 16);
    CPCOL[k] = lum.map(([u, l]) => {
      const f = k === 'k' ? 0.45 + 0.55 * l : 0.4 + 0.6 * l;
      return [u, `rgb(${Math.round(R * f)},${Math.round(G * f)},${Math.round(B * f)})`];
    });
  }
}
const cpPath = (c, pts) => {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
};
function cpCup(c, X, Z, up, alpha, shadow, col) {
  up = up || 0;
  if (alpha != null) c.globalAlpha = alpha;
  const rim = cpRing(X, CP.CH, Z, CP.R, up),
    base = cpRing(X, 0, Z, CP.rb, up);
  let rl = 0,
    rr = 0,
    bl = 0,
    br = 0;
  rim.forEach((p, i) => {
    if (p[0] < rim[rl][0]) rl = i;
    if (p[0] > rim[rr][0]) rr = i;
  });
  base.forEach((p, i) => {
    if (p[0] < base[bl][0]) bl = i;
    if (p[0] > base[br][0]) br = i;
  });
  /* contact shadow around the base (measured: 1.7 units of darkening below the base) */
  if (shadow) {
    let bx = 0,
      by = 0,
      bw = 0;
    for (const p of base) {
      bx += p[0];
      by += p[1];
    }
    bx /= CPN;
    by /= CPN;
    bw = base[br][0] - base[bl][0];
    const r = bw * 0.75,
      g = c.createRadialGradient(bx, by + bw * 0.12, bw * 0.2, bx, by + bw * 0.12, r);
    g.addColorStop(0, 'rgba(0,20,10,.42)');
    g.addColorStop(1, 'rgba(0,20,10,0)');
    c.save();
    c.translate(bx, by + bw * 0.12);
    c.scale(1, 0.55);
    c.translate(-bx, -(by + bw * 0.12));
    c.fillStyle = g;
    c.beginPath();
    c.arc(bx, by + bw * 0.12, r, 0, 7);
    c.fill();
    c.restore();
  }
  /* body: rim left -> base left -> near side of the base -> base right -> rim right -> far side of the rim */
  const pts = [rim[rl]];
  let i = bl;
  for (let n = 0; n < CPN; n++) {
    pts.push(base[i]);
    if (i === br) break;
    i = (i + CPN - 1) % CPN;
  }
  const near = pts.slice(1);
  if (near.length > 2 && near[Math.floor(near.length / 2)][1] < base[bl][1]) {
    pts.length = 1;
    i = bl;
    for (let n = 0; n < CPN; n++) {
      pts.push(base[i]);
      if (i === br) break;
      i = (i + 1) % CPN;
    }
  }
  pts.push(rim[rr]);
  let j = rr;
  for (let n = 0; n < CPN; n++) {
    j = (j + 1) % CPN;
    if (j === rl) break;
    pts.push(rim[j]);
  }
  const x0 = rim[rl][0],
    x1 = rim[rr][0],
    g = c.createLinearGradient(x0, 0, x1, 0);
  for (const [u, cc] of CPCOL[col] || CPCOL.r) g.addColorStop(u, cc);
  cpPath(c, pts);
  c.fillStyle = g;
  c.fill();
  /* lip and inside */
  let it = 1e9,
    ib = -1e9;
  for (const p of rim) {
    it = Math.min(it, p[1]);
    ib = Math.max(ib, p[1]);
  }
  const tx = (x0 + x1) / 2,
    rx = (x1 - x0) / 2,
    ry = (ib - it) / 2,
    irx = Math.max(0.2, rx - 0.3),
    iry = Math.max(0.12, ry - 0.5);
  let ty = (it + ib) / 2;
  c.beginPath();
  c.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = '#FFFFFF';
  c.fill();
  ty += 0.1;
  const ig = c.createLinearGradient(tx - irx, 0, tx + irx, 0);
  for (const [u, cc] of [
    [0, '#FFFFFF'],
    [0.22, '#FFFFFF'],
    [0.35, '#F8F8F8'],
    [0.5, '#E7E7E7'],
    [0.62, '#CBCBCB'],
    [0.72, '#B8B8B8'],
    [0.78, '#B2B2B2'],
    [1, '#A4A4A4'],
  ])
    ig.addColorStop(u, cc);
  c.beginPath();
  c.ellipse(tx, ty, irx, iry, 0, 0, Math.PI * 2);
  c.fillStyle = ig;
  c.fill();
  c.save();
  c.beginPath();
  c.ellipse(tx, ty, irx, iry, 0, 0, Math.PI * 2);
  c.clip();
  c.beginPath();
  c.ellipse(tx - irx * 0.26, ty - iry * 0.06, irx * 1.02, iry * 1.0, 0, 0, Math.PI * 2);
  c.rect(tx - irx - 2, ty - iry - 2, irx * 2 + 4, iry * 2 + 4);
  c.fillStyle = '#929292';
  c.fill('evenodd');
  c.restore();
  if (alpha != null) c.globalAlpha = 1;
  return { tx, ty, rx: irx, ry: iry };
}
function cpBallSprite() {
  return cpLayer('ball3', 16, 16, c => {
    const gr = c.createRadialGradient(6.2, 5.6, 0.5, 7.4, 7.4, 9.4);
    gr.addColorStop(0, '#FFFFFF');
    gr.addColorStop(0.55, '#FEFEFE');
    gr.addColorStop(0.8, '#EDEDED');
    gr.addColorStop(1, '#C9C9C9');
    c.fillStyle = gr;
    c.beginPath();
    c.arc(8, 8, 8, 0, Math.PI * 2);
    c.fill();
  });
}
function cpGraySprite() {
  return cpLayer('ball-g', 16, 16, c => {
    const gr = c.createRadialGradient(10, 7, 0.5, 9, 8, 9);
    gr.addColorStop(0, '#AAACAA');
    gr.addColorStop(0.65, '#A4A6A4');
    gr.addColorStop(1, '#6F7A71');
    c.fillStyle = gr;
    c.beginPath();
    c.arc(8, 8, 8, 0, Math.PI * 2);
    c.fill();
  });
}
const cpBallR = k => CP.br * Math.min(k, CP.kN * CP.kcap);
function cpBall(c, X, Y, Z, alpha, gray) {
  const p = cpProj(X, Y, Z),
    r = cpBallR(p[2]),
    S = gray ? cpGraySprite() : cpBallSprite();
  if (alpha != null) c.globalAlpha = alpha;
  c.drawImage(S.cv, p[0] - r, p[1] - r, 2 * r, 2 * r);
  if (alpha != null) c.globalAlpha = 1;
  return r;
}
/* hard shadow of the ball on the table, pushed along the light by its height */
function cpBallShadow(c, X, Y, Z, a) {
  const p = cpProj(X + CP.AX * Y, 0, Z + CP.AZ * Y),
    r = cpBallR(p[2]);
  const cx = p[0] - r * 0.45,
    cy = p[1] + r * 0.35,
    g = c.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.5);
  g.addColorStop(0, `rgba(0,0,0,${(a * 1.05).toFixed(3)})`);
  g.addColorStop(0.6, `rgba(0,0,0,${(a * 0.9).toFixed(3)})`);
  g.addColorStop(0.8, `rgba(0,0,0,${(a * 0.25).toFixed(3)})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save();
  c.translate(cx, cy);
  c.scale(1, 0.8);
  c.translate(-cx, -cy);
  c.fillStyle = g;
  c.beginPath();
  c.arc(cx, cy, r * 1.5, 0, 7);
  c.fill();
  c.restore();
}
/*
 * The shadow stays on the table until the fling. Screen units, scaled by the cup's width on screen,
 * so it reads the same near or far.
 */
const CPK = { a: 0.4, b: 0.57, c: 0.7, d: 0.83, e: 1.03, f: 1.1, end: 1.25 };
/*
 * w = the cup's rim width on screen): 0.40s still after the ball drops in; up 1.4w in 0.17s (the cup
 * grows ~8%, it comes nearer the camera); settles to 1.0w in 0.13s; hovers 0.13s; drifts left 0.68w
 * in 0.2s leaning 4 degrees left; holds 0.07s; then flung right at ~1w per frame, leaning 11 degrees
 * right, rising slightly, gone in 0.13s. The shadow stays on the table until the fling.
 */
function cpSinkPose(t, w) {
  const eo = u => 1 - Math.pow(1 - u, 3),
    io = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    K = CPK;
  if (t < K.a) return { up: 0, dx: 0, sh: 1, sc: t < 0.16 ? 1 - 0.07 * Math.sin((Math.PI * t) / 0.16) : 1, lean: 0 };
  if (t < K.b) {
    const u = eo((t - K.a) / (K.b - K.a));
    return { up: 1.4 * w * u, dx: 0, sh: 1, sc: 1 + 0.08 * u, lean: 0 };
  }
  if (t < K.c) {
    const u = io((t - K.b) / (K.c - K.b));
    return { up: w * (1.4 - 0.4 * u), dx: 0, sh: 1, sc: 1.08 - 0.03 * u, lean: 0 };
  }
  if (t < K.d) return { up: w, dx: 0, sh: 1, sc: 1.05, lean: 0 };
  if (t < K.e) {
    const u = io((t - K.d) / (K.e - K.d));
    return { up: w, dx: -0.68 * w * u, sh: 1, sc: 1.05, lean: -4 * Math.sin(u * Math.PI) };
  }
  if (t < K.f) return { up: w, dx: -0.68 * w, sh: 1, sc: 1.05, lean: 0 };
  const u = t - K.f;
  return {
    up: w * (1 + 0.07 * Math.min(1, u / 0.13)),
    dx: w * (-0.68 + 26 * u + 60 * u * u),
    sh: 0,
    sc: 1.05,
    lean: 11 * Math.min(1, u / 0.07),
  };
}
function cpSinkDraw(c, X, Z, t, col) {
  const a = cpProj(X - CP.R, CP.CH, Z),
    b = cpProj(X + CP.R, CP.CH, Z),
    w = Math.abs(b[0] - a[0]),
    p = cpSinkPose(t, w);
  if (p.sh) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.32)';
    c.shadowBlur = 0.7 * (c.getTransform ? c.getTransform().a : 3);
    c.shadowOffsetX = 4000 * (c.getTransform ? c.getTransform().a : 3);
    c.translate(-4000, 0);
    cpPath(c, cpCupShadow(X, Z));
    c.fillStyle = 'rgba(0,0,0,0.001)';
    c.fill();
    c.restore();
  }
  /* scale and lean about the cup's base point on screen */
  const bp = cpProj(X, 0, Z),
    cx = bp[0] + p.dx,
    cy = bp[1] - p.up;
  c.save();
  c.translate(cx, cy);
  c.scale(p.sc, p.sc);
  c.rotate((p.lean * Math.PI) / 180);
  c.translate(-bp[0], -bp[1]);
  const r = cpCup(c, X, Z, 0, 1, false, col);
  c.restore();
  return r;
}
/* Widths in screen units: Balls Back 33, REDEMPTION 52.8 */
const CPBW = { 'Balls Back': 33, REDEMPTION: 52.8, OVERTIME: 45 };
function cpBan(txt) {
  const W = CPBW[txt] || 40;
  return cpLayer('ban|' + txt, W + 4, 13, c => {
    let f = 8;
    c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    const m = c.measureText(txt).width;
    if (m > 0) {
      f *= W / m;
      c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    }
    /* letters a little taller than the font */
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.translate((W + 4) / 2, 6.7);
    c.scale(1, 1.14);
    c.lineWidth = f * 0.34;
    c.strokeStyle = 'rgba(233,245,237,.95)';
    c.strokeText(txt, 0, 0);
    c.lineWidth = f * 0.2;
    c.strokeStyle = 'rgba(19,32,25,.95)';
    c.strokeText(txt, 0, 0);
    c.fillStyle = '#FFFFFF';
    c.fillText(txt, 0, 0);
  });
}
function cpSentBox() {
  return cpLayer('sentbox', 25, 7, c => {
    rrect(c, 0, 0, 25, 7, 1.2);
    c.fillStyle = 'rgba(0,0,0,.92)';
    c.fill();
    c.font = '900 2.9px Nunito,"Arial Black",sans-serif';
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText('Sent', 14.2, 3.65);
  });
}
function cpResBox(txt, col) {
  return cpLayer('res|' + txt, 43.4, 10.4, c => {
    rrect(c, 0, 0, 43.4, 10.4, 1.3);
    c.fillStyle = '#010101';
    c.fill();
    let f = 3.6;
    c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    const m = c.measureText('You lost!').width;
    if (m > 0) {
      f *= 20.3 / m;
      c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    }
    {
      const tw = c.measureText(txt).width;
      if (tw > 38) {
        f *= 38 / tw;
        c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
      }
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = col;
    c.fillText(txt, 21.7, 5.4);
  });
}
/* fill every cache this size will need (both cameras, every row, the words) so no frame mid-animation pays for it */
function cpWarm(cv, g) {
  if (g) {
    const opp = other(me);
    for (const t of [me, opp])
      cpHud({ ...g, turn: t, status: 'active' }, `hud|${nameOf(me)}|${nameOf(opp)}|${t}|active|${PCOL[me]}`, me, opp);
  }
  cpBallSprite();
  cpGraySprite();
  for (const t of Object.keys(CPBW)) cpBan(t);
  cpCap('Swipe up to throw', 'rgba(0,0,0,.5)', '#fff');
  cpSentBox();
  cpResBox('You lost!', '#F23654');
  cpResBox('You won!', '#FFD60A');
  cpBox('Waiting for opponent...');
}
function cpBox(txt) {
  return cpLayer('box2|' + txt, 66, 11, c => {
    rrect(c, 0.1, 0, 64.2, 10.6, 1);
    c.fillStyle = 'rgba(0,0,0,.62)';
    c.fill();
    let f = 4.6;
    c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    const w = c.measureText(txt).width;
    if (w > 0) {
      f *= 52.5 / w;
      c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#FFFFFF';
    c.fillText(txt, 32.2, 5.55);
  });
}
function cpCap(txt, bg, fg, big) {
  const key = `c|${txt}|${bg}|${fg}|${big ? 1 : 0}`,
    size = big ? 5.4 : 3.3,
    hh = big ? 9.5 : 6,
    w = txt.length * size * 0.66 + (big ? 10 : 7) + 2;
  return cpLayer(key, w, hh + 2, c => {
    c.font = `900 ${size}px Nunito,"Arial Black",sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const tw = c.measureText(txt).width + (big ? 10 : 7);
    rrect(c, w / 2 - tw / 2, 1, tw, hh, hh / 2);
    c.fillStyle = bg;
    c.fill();
    c.fillStyle = fg;
    c.fillText(txt, w / 2, 1 + hh / 2 + 0.3);
  });
}
function wkAv() {
  try {
    return (
      '|' +
      [me, other(me)]
        .map(p => {
          const e = CH.img(p);
          return e.complete && e.naturalWidth ? 1 : 0;
        })
        .join('') +
      (window.C3D ? C3D.ver : 0)
    );
  } catch (_) {
    return '';
  }
}
function cpHud(g, hk, me, opp, noOpp, glow) {
  return cpLayer(hk + wkAv(), 100, 25, cx => {
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    if (glow) {
      const x = glow === me ? 7.92 : 92.6,
        y = 10.2,
        gg = cx.createRadialGradient(x, y, 5, x, y, 10);
      gg.addColorStop(0, 'rgba(255,229,0,.95)');
      gg.addColorStop(0.45, 'rgba(255,212,0,.55)');
      gg.addColorStop(1, 'rgba(255,212,0,0)');
      cx.fillStyle = gg;
      cx.beginPath();
      cx.arc(x, y, 10, 0, 7);
      cx.fill();
    }
    const av = (x, p, lbl) => {
      const y = 10.2,
        r = 5.5;
      const ag = cx.createRadialGradient(x - 2, y - 2.2, 1, x, y, r);
      ag.addColorStop(0, '#fff');
      ag.addColorStop(1, PCOL[p]);
      cx.fillStyle = ag;
      cx.beginPath();
      cx.arc(x, y, r, 0, 7);
      cx.fill();
      if (!CH.drawHead(cx, p, x, y, r)) {
        cx.save();
        cx.beginPath();
        cx.arc(x, y, r, 0, 7);
        cx.clip();
        cx.fillStyle = 'rgba(20,20,31,.82)';
        cx.beginPath();
        cx.arc(x, y - 1.2, 2.3, 0, 7);
        cx.fill();
        cx.beginPath();
        cx.ellipse(x, y + 5.4, 4.4, 3.8, 0, 0, 7);
        cx.fill();
        cx.restore();
      }
      if (lbl) {
        cx.font = '900 3.9px Nunito,"Arial Black",sans-serif';
        cx.lineJoin = 'round';
        cx.lineWidth = 0.75;
        cx.strokeStyle = 'rgba(30,52,18,.92)';
        cx.strokeText(lbl, x + 0.05, 18.9);
        cx.fillStyle = '#C2D9A6';
        cx.fillText(lbl, x + 0.05, 18.9);
      }
    };
    av(7.92, me, 'You');
    if (!noOpp) av(92.6, opp, '');
  });
}
function cpFit(g) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap'),
    spec = G.cup.cv;
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  {
    const b = document.querySelector('.cpmenu'),
      s = (host.clientWidth || 340) / 100;
    if (b) {
      const _sz = Math.max(44, Math.round(7.54 * s));
      b.style.width = b.style.height = _sz + 'px';
      b.style.left = Math.round(21.35 * s - _sz / 2) + 'px';
      b.style.top = Math.round(10.0 * s - _sz / 2) + 'px';
    }
  }
  const st = CV.cur && CV.cur.st;
  if (st && st.path) {
    st.refit = true;
    return;
  }
  const w = host.clientWidth || 340,
    vh = Math.min(window.innerHeight, window.visualViewport ? window.visualViewport.height : 1e9),
    stage = host.closest('.cpstage');
  let avail;
  /* Play again floats over it when the game is over */
  if (stage) {
    const pad =
      (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
      (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
    stage.style.marginBottom = -pad + 'px';
    avail = vh - host.getBoundingClientRect().top;
  } else {
    if (stage) stage.style.marginBottom = '';
    const oth = wrap.offsetHeight - host.offsetHeight;
    avail = vh - oth - 1;
  }
  const H = Math.max(105, Math.min(212, Math.floor((avail / w) * 100 * 100) / 100));
  const vk = innerWidth + 'x' + Math.round(vh);
  if (Math.abs(H - spec.H) <= 0.2) {
    spec._pH = null;
    spec._vk = vk;
  }
  if (Math.abs(H - spec.H) > 0.2) {
    const fresh = !(CV.cur && CV.cur.st && CV.cur.st.bgN) || spec._vk !== vk,
      now = performance.now();
    if (!fresh && !(spec._pH === H && now - spec._pT >= 350)) {
      if (spec._pH !== H) {
        spec._pH = H;
        spec._pT = now;
      }
      clearTimeout(spec._pTm);
      spec._pTm = setTimeout(() => {
        const g2 = cur();
        if (g2 && g2.type === 'cup') cpFit(g2);
      }, 380);
      return;
    }
    spec._vk = vk;
    spec._pH = null;
    spec.H = H;
    cpSetH(H);
    host.style.aspectRatio = `100 / ${H}`;
    if (CV.cur) {
      CV.cur.st.bg = null;
      cvMount(g, spec);
    }
  }
}
G.cup = {
  resQuiet: g => !practice,
  _rq: (() => {
    try {
      window.__gnRQ = Object.assign(window.__gnRQ || {}, { cup: g => !practice });
    } catch (e) {
      report(e);
    }
    return 1;
  })(),
  holdDing: nc => route.screen === 'game' && route.id === nc.id,
  _cro: (() => {
    try {
      const nv = navigator,
        v0 = nv.vibrate && nv.vibrate.bind(nv);
      if (v0 && !nv.__gnv) {
        let lt = 0;
        nv.vibrate = x => {
          const t = performance.now();
          if (Array.isArray(x) && t - lt < 80) return true;
          if (Array.isArray(x)) lt = t;
          return v0(x);
        };
        nv.__gnv = 1;
      }
    } catch (e) {
      report(e);
    }
    try {
      const B = document.body,
        f = () => B.classList.toggle('chres-on', !!B.querySelector(':scope>.chres'));
      new MutationObserver(f).observe(B, { childList: true });
      f();
    } catch (e) {
      report(e);
    }
    return 1;
  })(),
  ownSent: true,
  fastRes: true,
  resBeat: 60,
  title: 'Cup Pong',
  blurb: 'Two throws a turn. Sink all their cups first.',
  /* The tile tap starts the game; the sheet only shows a line while the table is set up. */
  modal() {
    if (!this._auto) {
      this._auto = true;
      setTimeout(async () => {
        try {
          closeModal();
          await this.start();
        } finally {
          this._auto = false;
        }
      }, 0);
    }
    return `<h2>Cup Pong</h2><p class="sub">Setting up the table…</p>`;
  },
  async start() {
    await create(
      base('cup', {
        cups: { p1: cpRack(), p2: cpRack() },
        turn: me,
        throws: 2,
        made: 0,
        tn: 1,
        redeem: null,
        replay: null,
        msg: '',
      }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  /* practice hand-off waits for the throw, the cup lift, the replay and the SENT capsule */
  busy() {
    const cv = CV.cur,
      st = cv && cv.st;
    return !!(
      st &&
      (st.sim ||
        st.busy ||
        st.sink ||
        st.slide ||
        st.play ||
        st.pendingSim ||
        (st.queue && st.queue.length) ||
        st.sent != null ||
        st.ban ||
        st.trans)
    );
  },
  sub(g) {
    const c = g.cups || {},
      m =
        g.status === 'active' && g.turn === me && g.msg && g.msg.indexOf(nameOf(other(me))) === 0 ? ' · ' + g.msg : '';
    return g.redeem === me && g.turn === me
      ? 'Redemption! Clear their cups'
      : `You ${cpLeft(c[me])} cups · ${nameOf(other(me))} ${cpLeft(c[other(me)])}${m}`;
  },
  /* a finished game keeps the full table; Play again fades in at the bottom once the result box is up */
  view(g) {
    return `<div class="cpstage"><div class="cvwrap cupwrap" id="cv-host"></div><button class="cpmenu" data-act="cup-menu" aria-label="Menu"><i></i></button>${g.status === 'done' ? `<div class="cpdone"><div class="row"><button class="btn" data-act="cup-again">Play again</button></div></div>` : ''}</div>`;
  },
  after(g) {
    cpFit(g);
    requestAnimationFrame(() => {
      const g2 = cur();
      if (g2 && g2.type === 'cup') cpFit(g2);
    });
    setTimeout(() => {
      const g2 = cur();
      if (g2 && g2.type === 'cup') cpFit(g2);
    }, 120);
    setTimeout(() => {
      const g2 = cur();
      if (g2 && g2.type === 'cup') cpFit(g2);
    }, 450);
  },
  async resolve(g, shot, sim) {
    const opp = other(me),
      before = (g.cups || {})[opp] || cpRack();
    let after = before.slice();
    if (sim.made >= 0) after[sim.made] = 0;
    const made = (g.made || 0) + (sim.made >= 0 ? 1 : 0),
      th = (g.throws == null ? 2 : g.throws) - 1,
      tn = g.tn || 1,
      red = g.redeem || null;
    const prev = (g.replay && g.replay.by === me && g.replay.tn === tn ? g.replay.shots || [] : []).filter(
      x => x.id !== shot.id,
    );
    const left = cpLeft(after);
    if (sim.made >= 0 && left) after = cpRerack(after);
    const patch = { cups: { [opp]: after }, replay: { by: me, tn, shots: [...prev, shot].slice(-8) } };
    let ev = null;
    if (!left) {
      if (red === me) {
        patch.cups = { p1: [1, 1, 1], p2: [1, 1, 1] };
        patch.redeem = null;
        patch.turn = opp;
        patch.throws = 2;
        patch.made = 0;
        patch.tn = tn + 1;
        patch.msg = 'Redemption! Overtime, 3 cups each';
        ev = 'ot';
      } else {
        patch.redeem = opp;
        patch.turn = opp;
        patch.throws = 2;
        patch.made = 0;
        patch.tn = tn + 1;
        patch.msg = `${nameOf(opp)} gets a redemption turn`;
        ev = 'sent';
      }
    } else if (red === me && sim.made < 0) {
      patch.status = 'done';
      patch.winner = opp;
      patch.redeem = null;
      patch.msg = `${nameOf(me)} missed the redemption`;
      ev = 'done';
    } else if (th <= 0) {
      if (made >= 2) {
        patch.throws = 2;
        patch.made = 0;
        patch.msg = 'Balls back';
        ev = 'bb';
      } else if (red === me) {
        patch.status = 'done';
        patch.winner = opp;
        patch.redeem = null;
        patch.msg = `${nameOf(me)} missed the redemption`;
        ev = 'done';
      } else {
        patch.throws = 2;
        patch.made = 0;
        patch.turn = opp;
        patch.tn = tn + 1;
        patch.msg = made ? `${nameOf(me)} sank ${made === 1 ? 'a cup' : made + ' cups'}` : `${nameOf(me)} missed`;
        ev = 'sent';
      }
    } else {
      patch.throws = th;
      patch.made = made;
    }
    await cpSave(g, patch);
    return { ev, rerack: after.length !== before.length };
  },
  cv: {
    W: 100,
    H: 175,
    init(cv, g) {
      cv.stMe = me;
      cpSetH(this.H);
      cpSeenLoad(g.id);
      cv.st = {
        react: null,
        overFx: 0,
        sim: null,
        queue: [],
        play: null,
        cups: null,
        sink: null,
        ban: null,
        path: null,
        rest: 0,
        busy: false,
        gid: g.id,
        tnSeen: null,
        clock: 0,
        slide: null,
        ripple: null,
        why: '',
        trans: null,
        near: null,
        nslide: null,
        over: g.status === 'done' ? 9 : 0,
        ballT: 9,
      };
      {
        const o = this.__old || {};
        for (const k of ['bgN', 'bgW', 'bgH', 'bgR', 'bgRW', 'bgRH', 'warm', 'rC', 'rk', 'shL', 'shK'])
          if (o[k] != null) cv.st[k] = o[k];
      }
      this.__old = cv.st;
      if (!cv.cpL) {
        cv.cpL = true;
        const canvas = cv.canvas,
          self = this;
        canvas.addEventListener('pointerdown', e => {
          const st = cv.st;
          if (!st || !st.path) return;
          st.pid = e.pointerId;
          st.rect = canvas.getBoundingClientRect();
        });
        const pt = (st, e) => {
          const r = st.rect;
          return { x: (e.clientX - r.left) / cv.s, y: (e.clientY - r.top) / cv.s, t: performance.now() };
        };
        const mv = e => {
          const st = cv.st;
          if (!cv.alive || !st || !st.path || e.pointerId !== st.pid) return;
          st.path.push(pt(st, e));
        };
        const end = cancel => e => {
          const st = cv.st;
          if (!cv.alive) {
            if (!cv.alive) {
              window.removeEventListener('pointermove', mv);
              window.removeEventListener('pointerup', upH);
              window.removeEventListener('pointercancel', ccH);
            }
            return;
          }
          if (!st || !st.path || e.pointerId !== st.pid) return;
          const path = st.path;
          st.path = null;
          if (!cancel) {
            const p = pt(st, e),
              q = path[path.length - 1];
            if (Math.hypot(p.x - q.x, p.y - q.y) < 20) path.push(p);
          }
          self.finish(cv, path, cur());
          if (st.refit) {
            st.refit = false;
            const g = cur();
            if (g && g.type === 'cup') cpFit(g);
          }
        };
        const upH = end(false),
          ccH = end(true);
        window.addEventListener('pointermove', mv, { passive: true });
        window.addEventListener('pointerup', upH);
        window.addEventListener('pointercancel', ccH);
      }
    },
    target(g) {
      const c = g.cups || {};
      return (g.turn === me ? c[other(me)] : c[me]) || cpRack();
    },
    banner(cv, txt, col, ink, dur) {
      cv.st.ban = { txt, t: 0, col: col || '#FFFFFF', ink: ink || 'rgba(17,17,20,.9)', dur: dur || 1.25 };
      try {
        if (txt === 'Balls Back') gnFx('note', { pitch: 1.25, vol: 0.6 });
        else if (txt === 'OVERTIME') gnFx('boing');
        else if (txt === 'REDEMPTION') gnFx('swish', { vol: 0.55 });
      } catch (e) {
        report(e);
      }
    },
    sync(cv, g) {
      if (cv.stMe !== me && !cv.st.sim && !cv.st.busy) this.init(cv, g);
      const st = cv.st,
        rp = g.replay;
      cpSetH(this.H);
      if (rp && rp.by !== me && rp.shots)
        for (const s of rp.shots)
          if ((s.v || 0) < 8) cpSeen.add(s.id);
          else if (!cpSeen.has(s.id) && !st.queue.some(q => q.id === s.id) && !(st.play && st.play.id === s.id))
            st.queue.push({ ...s, by: rp.by });
      if (!st.sim && !st.busy && !st.pendingSim && !st.play && !(st.trans && !st.queue.length)) this.next(cv, g);
    },
    /* cups changed shape (re-rack): remaining cups slide into the new formation. */
    mkSlide(old, arr) {
      if (old && arr && old.length > arr.length && cpLeft(old) === arr.length && arr.length > 0) {
        const P0 = cpPos(old.length),
          P1 = cpPos(arr.length),
          from = [];
        let j = 0;
        for (let i = 0; i < old.length; i++)
          if (old[i]) {
            from[j++] = P0[i];
          }
        return { from, to: P1, t: -0.15 };
      }
      return null;
    },
    setCups(st, arr) {
      const old = st.cups;
      arr = arr.slice();
      const sl = this.mkSlide(old, arr);
      if (sl) st.slide = sl;
      else if (old && old.length !== arr.length) st.slide = null;
      st.cups = arr;
    },
    next(cv, g) {
      const st = cv.st;
      if (st.queue.length) {
        const s = st.queue.shift();
        st.play = s;
        st.keep = null;
        st.trans = null;
        st.near = null;
        cpSeenAdd(g.id, s.id);
        this.setCups(st, s.from || cpRack());
        st.rest = (st.queue.length ? 0.22 : st.play && st.playN ? 0.26 : 0.42) + (st.slide ? 0.35 : 0);
        st.playN = (st.playN || 0) + 1;
        st.pendingSim = cpSim(st.cups, s.a, s.d, s.v);
        st.seenTop = false;
        return;
      }
      const was = st.play;
      if (st.play) st.why = '';
      st.play = null;
      st.playN = 0;
      if (was && g.status === 'active' && g.turn === me) {
        const mine = ((g.cups || {})[me] || cpRack()).slice();
        st.nslide = this.mkSlide(st.cups, mine);
        st.near = mine;
        st.slide = null;
        st.cups = this.target(g).slice();
        st.trans = { t: -0.77, ban: null };
      } else {
        st.trans = null;
        st.near = null;
        if (g.turn === me || g.status !== 'active') st.keep = null;
        this.setCups(st, st.keep || this.target(g));
      }
      const key = g.tn + '/' + g.turn + '/' + g.status;
      if (st.tnSeen !== key) {
        const first = st.tnSeen == null;
        st.tnSeen = key;
        let ban = null;
        if (g.status === 'active' && g.redeem && g.redeem === g.turn && (!first || was || g.turn === me))
          ban = ['REDEMPTION', 1.6];
        else if (g.status === 'active' && g.msg && /^Redemption! Overtime/.test(g.msg) && !first)
          ban = ['OVERTIME', 1.4];
        if (ban) {
          if (st.trans) st.trans.ban = ban;
          else this.banner(cv, ban[0], null, null, ban[1]);
        }
      }
    },
    step(cv, dt) {
      const st = cv.st;
      st.clock += dt;
      if (st.rest > 0) {
        st.rest -= dt;
        if (st.rest <= 0 && st.pendingSim) {
          st.sim = st.pendingSim;
          st.pendingSim = null;
          try {
            gnFx('whoosh', { vol: 0.3 });
          } catch (e) {
            report(e);
          }
        }
      }
      if (st.slide) {
        st.slide.t += dt;
        if (st.slide.t > 0.2) st.slide = null;
      }
      if (st.nslide) {
        st.nslide.t += dt;
        if (st.nslide.t > 0.2) st.nslide = null;
      }
      if (st.trans) {
        const t0 = st.trans.t;
        st.trans.t += dt;
        if (t0 < 0 && st.trans.t >= 0 && !practice) {
          try {
            gnSfx('ding');
          } catch (e) {
            report(e);
          }
        }
        if (t0 < 0 && st.trans.t >= 0 && st.trans.ban) this.banner(cv, st.trans.ban[0], null, null, st.trans.ban[1]);
        if (st.trans.t >= 0.8) {
          st.trans = null;
          st.near = null;
        }
      }
      if (st.sink) {
        const s0 = st.sink.t;
        st.sink.t += dt;
        if (s0 < CPK.f && st.sink.t >= CPK.f) {
          try {
            gnFx('swish', { vol: 0.28 });
          } catch (e) {
            report(e);
          }
        }
        if (st.sink.t > CPK.end) {
          if (st.cups && st.sink.n === st.cups.length) st.cups[st.sink.i] = 0;
          st.sink = null;
        }
      }
      if (st.ban) {
        st.ban.t += dt;
        if (st.ban.t > st.ban.dur) st.ban = null;
      }
      if (st.react) {
        st.react.t += dt;
        if (st.react.t > 1.5) st.react = null;
      }
      st.ballT = (st.ballT || 0) + dt;
      if (st.sent != null) {
        st.sent += dt;
        if (st.sent > 1.45) st.sent = null;
      }
      {
        const g = cur();
        if (g && g.type === 'cup' && g.status === 'done') {
          if (!st.sim && !st.busy && !st.play && !st.queue.length && !st.pendingSim && !st.sink) {
            const o0 = st.over || 0;
            st.over = o0 + dt;
            if (o0 < 0.35 && st.over >= 0.35 && !st.overFx) {
              st.overFx = 1;
              GNR.winBeat(g);
              if (!practice && window.__gnRQok && g.winner && g.winner !== 'tie') {
                const w = g.winner === me;
                setTimeout(() => {
                  try {
                    gnSfx(w ? 'win' : 'lose');
                    if (w) gnConfetti(70);
                  } catch (e) {
                    report(e);
                  }
                }, 120);
              }
            }
          }
        } else {
          st.over = 0;
          st.overFx = 0;
        }
      }
      const sim = st.sim;
      if (!sim) return;
      const r0 = sim.rims || 0,
        bb0 = sim.bounces || 0;
      {
        sim._a = (sim._a || 0) + dt * 1.08;
        const n = Math.floor(sim._a * 240 + 1e-6);
        sim._a -= n / 240;
        if (n) sim.step(n / 240);
      }
      if ((sim.rims || 0) > r0) {
        try {
          gnFx('tick', { pitch: 1.3 });
          gnFx('plip', { vol: 0.5 });
        } catch (e) {
          report(e);
        }
      }
      if ((sim.bounces || 0) > bb0) {
        try {
          gnFx('tok', { pitch: 0.72, vol: 0.45 });
        } catch (e) {
          report(e);
        }
      }
      if (sim.done) {
        st.sim = null;
        const ok = sim.made >= 0;
        if (!ok) {
          try {
            gnFx('tok', { pitch: 0.55, vol: 0.3 });
          } catch (e) {
            report(e);
          }
          st.react = { p: st.play && st.play.by ? st.play.by : me, t: 0, miss: 1 };
        }
        if (ok) {
          try {
            if (!GN_RM && cv.canvas.animate)
              cv.canvas.animate(
                [
                  { transform: 'translate(0,0)' },
                  { transform: 'translate(-2px,1.5px) scale(1.015)' },
                  { transform: 'translate(2px,-1px) scale(1.015)' },
                  { transform: 'translate(-1px,.5px) scale(1.01)' },
                  { transform: 'translate(0,0)' },
                ],
                { duration: 180, easing: 'ease-out' },
              );
            setTimeout(() => {
              try {
                gnFx('coin', { pitch: 1.25, vol: 0.28 });
              } catch (e) {
                report(e);
              }
            }, 60);
          } catch (e) {
            report(e);
          }
          st.react = { p: st.play && st.play.by ? st.play.by : me, t: 0 };
          st.sink = { i: sim.made, t: 0, n: sim.cups.length };
          try {
            if (!st.play) navigator.vibrate && navigator.vibrate(24);
            gnFx('splash');
          } catch (e) {
            report(e);
          }
        }
        /* a make: the cup is picked up and thrown off in ~1.2s, then the turn moves on */
        const wait = ok
          ? 1230
          : (() => {
              const gx = cur();
              return gx && !st.play && ((gx.throws == null ? 2 : gx.throws) <= 1 || gx.redeem === me) ? 500 : 120;
            })();
         if (ok && !st.play) {
          const gx = cur();
          if (gx && gx.id === st.gid) {
            const th = (gx.throws == null ? 2 : gx.throws) - 1,
              cs = ((gx.cups || {})[other(me)] || cpRack()).map((v, i) => (i === sim.made ? 0 : v));
            if (gx.redeem !== me && ((th <= 0 && !(gx.made || 0)) || cpLeft(cs) === 0)) {
              st.sentE = 1;
              setTimeout(() => {
                if (CV.cur === cv && st.sent == null && st.sentE) {
                  st.sent = 0;
                  try {
                    gnFx('pop', { pitch: 1.15, vol: 0.35 });
                    navigator.vibrate && navigator.vibrate(10);
                  } catch (e) {
                    report(e);
                  }
                }
              }, 500);
            }
          }
        }
        if (st.play) {
          st.busy = true;
          let bbR = false;
          try {
            const gx = cur(),
              sh = (gx && gx.replay && gx.replay.shots) || [],
              k = sh.findIndex(x => x.id === st.play.id);
            if (ok && k > 0 && sh[k].n === 1 && sh[k].mk && sh[k - 1].mk && sh[k - 1].n === 2)
              bbR = cpLeft(st.cups.map((v, i) => (i === sim.made ? 0 : v))) > 0;
          } catch (e) {
            report(e);
          }
          setTimeout(
            () => {
              st.busy = false;
              const gg = cur();
              if (gg && gg.id === st.gid && CV.cur === cv) {
                if (st.sink) {
                  st.cups[st.sink.i] = 0;
                  st.sink = null;
                }
                this.next(cv, gg);
                if (bbR) {
                  this.banner(cv, 'Balls Back', null, null, 1.27);
                }
              }
            },
            st.queue.length ? Math.max(120, wait - 350) : wait,
          );
          return;
        }
        const g = cur();
        if (!g || g.id !== st.gid) return;
        st.busy = true;
        const shot = st.myShot;
        st.myShot = null;
        setTimeout(async () => {
          const gg = cur();
          let r = null;
          if (gg && gg.id === st.gid) r = await G.cup.resolve(gg, shot, sim);
          st.busy = false;
          if (st.sink) {
            st.cups[st.sink.i] = 0;
            st.sink = null;
          }
          st.ballT = 0;
          if (r) {
            if (r.ev === 'bb') this.banner(cv, 'Balls Back', null, null, 1.27);
            else if (r.ev === 'ot') this.banner(cv, 'OVERTIME', null, null, 1.4);
            else if (r.ev === 'sent') {
              if (st.sentE && st.sent != null) st.sentE = 0;
              else {
                st.sentE = 0;
                st.sent = 0;
                try {
                  gnFx('pop', { pitch: 1.15, vol: 0.35 });
                  navigator.vibrate && navigator.vibrate(10);
                } catch (e) {
                  report(e);
                }
              }
              const g3 = cur();
              st.keep = g3 && g3.cups ? g3.cups[other(me)] || null : null;
              if (!practice && g3 && g3.status === 'active' && g3.redeem && g3.redeem !== me) {
                const id = g3.id;
                setTimeout(() => {
                  const g4 = cur();
                  if (
                    g4 &&
                    g4.id === id &&
                    g4.status === 'active' &&
                    g4.redeem &&
                    g4.redeem !== me &&
                    CV.cur === cv &&
                    !st.play &&
                    !st.queue.length
                  )
                    this.banner(cv, 'REDEMPTION', null, null, 1.6);
                }, 1450);
              }
            }
          }
          const g2 = cur();
          if (g2 && g2.id === st.gid && CV.cur === cv) {
            st.tnSeen = g2.tn + '/' + g2.turn + '/' + g2.status;
            this.next(cv, g2);
          }
        }, wait);
      }
    },
    canThrow(cv, g) {
      const st = cv.st;
      return (
        g &&
        g.type === 'cup' &&
        g.status === 'active' &&
        g.turn === me &&
        !st.sim &&
        !st.busy &&
        !st.play &&
        !st.queue.length &&
        !st.pendingSim &&
        !st.sink &&
        !st.slide &&
        !st.trans &&
        st.ballT >= 0.3 &&
        !(st.ban && st.ban.txt === 'REDEMPTION' && st.ban.t < st.ban.dur - 0.15)
      );
    },
    /* the gesture lives on window listeners (see init) so a re-render or a lost capture never drops it */
    down(cv, p, g) {
      if (!this.canThrow(cv, g)) return;
      if (p.y > 0.5 * CP.H) cv.st.path = [p];
    },
    move() {},
    up() {},
    finish(cv, path, g) {
      const st = cv.st;
      if (!path || path.length < 2 || !this.canThrow(cv, g)) return;
      const r = cpAim(path);
      if (!r) return;
      const as = cpAssist(st.cups || this.target(g), r.X, r.Z);
      st.lastIn = { raw: r, as };
      cpHintDone();
      this.throwAt(cv, as.X, Math.max(CP.Z0 + 12, Math.min(CP.TL + 16, as.Z)));
    },
    throwAt(cv, X, d) {
      const st = cv.st;
      st.lastX = +X.toFixed(1);
      X = +Math.max(-60, Math.min(60, X)).toFixed(2);
      d = +d.toFixed(1);
      st.myShot = { id: shotId(), a: X, d, v: 9, from: st.cups.slice() };
      try {
        const s2 = cpSim(st.cups, X, d, 9);
        let n = 0;
        while (!s2.done && n++ < 4000) s2.sub(1 / 240);
        st.preSk = s2.made >= 0 ? s2.made : null;
        st.myShot.mk = st.preSk != null ? 1 : 0;
        const gq = cur();
        st.myShot.n = gq && gq.throws != null ? gq.throws : 2;
      } catch (_) {
        st.preSk = null;
      }
      st.rPdone = 0;
      cpSeenAdd(st.gid, st.myShot.id);
      if (!practice && store.db) {
        const gq = cur();
        if (gq && gq.id === st.gid) {
          const tn = gq.tn || 1,
            pv = gq.replay && gq.replay.by === me && gq.replay.tn === tn ? gq.replay.shots || [] : [];
          try {
            const pr = store.update(gq.id, {
              replay: { by: me, tn, shots: [...pv.filter(x => x.id !== st.myShot.id), st.myShot].slice(-8) },
            });
            pr && pr.catch && pr.catch(() => {});
          } catch (e) {
            report(e);
          }
        }
      }
      try {
        gnFx('whoosh', { vol: 0.3 });
        navigator.vibrate && navigator.vibrate(6);
      } catch (e) {
        report(e);
      }
      st.sim = cpSim(st.cups, X, d, 9);
    },
    /* rack positions with a re-rack slide applied (slide.t below 0 is the wait before it starts) */
    slid(n, sl) {
      return cpPos(n).map((q, i) => {
        if (sl && sl.from[i]) {
          const u = Math.max(0, Math.min(1, sl.t / 0.2)),
            e = 1 - Math.pow(1 - u, 3),
            f = sl.from[i];
          return [f[0] + (q[0] - f[0]) * e, f[1] + (q[1] - f[1]) * e];
        }
        return q;
      });
    },
    /* shadows of many cups as one layer, so overlaps do not double up */
    shadows(cv, c, list) {
      if (cv.st && cv.st.trans && cv.st.trans.t >= 0) {
        c.save();
        c.globalAlpha = 0.3;
        c.fillStyle = '#000';
        c.beginPath();
        for (const [X, Z] of list) {
          const pts = cpCupShadow(X, Z);
          c.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
          c.closePath();
        }
        c.fill('nonzero');
        c.restore();
        return;
      }
      const st = cv.st,
        L = st.shL || (st.shL = document.createElement('canvas'));
      if (L.width !== cv.canvas.width || L.height !== cv.canvas.height) {
        L.width = cv.canvas.width;
        L.height = cv.canvas.height;
        st.shK = null;
      }
      /*
       * the blurred layer is only repainted when the cups move (a rack slide or a lifted cup);
       * otherwise the cached layer is composited
       */
      const key =
        list.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(';') + '|' + CP.Dc.toFixed(2) + '|' + CP.H;
      if (st.shK !== key && st.shP !== key) {
        st.shP = key;
        c.save();
        c.globalAlpha = 0.3;
        c.fillStyle = '#000';
        c.beginPath();
        for (const [X, Z] of list) {
          const pts = cpCupShadow(X, Z);
          c.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
          c.closePath();
        }
        c.fill('nonzero');
        c.restore();
        return;
      }
      if (st.shK !== key) {
        const x = L.getContext('2d');
        if (!x) return;
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.clearRect(0, 0, L.width, L.height);
        x.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
        x.fillStyle = '#000';
        x.shadowColor = '#000';
        x.shadowBlur = 0.7 * cv.dpr * cv.s;
        x.shadowOffsetX = 4000 * cv.dpr * cv.s;
        x.translate(-4000, 0);
        x.beginPath();
        for (const [X, Z] of list) {
          const pts = cpCupShadow(X, Z);
          x.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
          x.closePath();
        }
        x.fill('nonzero');
        x.translate(4000, 0);
        x.shadowColor = 'rgba(0,0,0,0)';
        x.shadowBlur = 0;
        x.shadowOffsetX = 0;
        st.shK = key;
      }
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 0.32;
      c.drawImage(L, 0, 0);
      c.restore();
      c.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
    },
    /* the replay view and the glide into the throwing view: one 3D scene in your own world, both racks */
    draw3(cv, c, g, rep) {
      const st = cv.st,
        opp = other(me),
        cc = g.cups || {},
        H = this.H,
        bw = Math.round(100 * cv.s * cv.dpr);
      const io = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
        cam = rep ? CP.cams.rep : cpCamMix(CP.cams.rep, CP.cams.std, io(Math.min(1, st.trans.t / 0.8)));
      cpCam(cam);
      if (rep) {
        if (!st.bgR || st.bgRW !== bw || st.bgRH !== H) {
          const R = document.createElement('canvas');
          R.width = bw;
          R.height = Math.round(H * cv.s * cv.dpr);
          const x = R.getContext('2d');
          if (x) {
            x.scale(bw / 100, bw / 100);
            cpRoom3(x);
          }
          st.bgR = R;
          st.bgRW = bw;
          st.bgRH = H;
        }
        c.drawImage(st.bgR, 0, 0, 100, H);
      } else cpRoom3(c);
      const thrower = st.play ? st.play.by : opp,
        farArr = rep ? cc[thrower] || cpRack() : st.cups || this.target(g),
        farCol = cpCol(rep ? thrower : opp);
      const playing = rep && (st.play || st.pendingSim),
        nearArr = playing ? st.cups || cpRack() : st.near || cc[me] || cpRack(),
        nearSl = playing ? st.slide : st.nslide,
        nearCol = cpCol(me);
      const fz = 13.6 * (rep ? 1 : 1 - io(Math.min(1, st.trans.t / 0.8))),
        FP = cpPos(farArr.length).map(q => [q[0], q[1] + fz]),
        NP = this.slid(nearArr.length, nearSl).map(q => cpM(q[0], q[1]));
      const vis = (X, Z) => {
        const p = cpProj(X, CP.CH, Z);
        return p[1] < H + 12 && p[1] > -30 && p[0] > -20 && p[0] < 120;
      };
      const sink = playing && st.sink && st.sink.n === nearArr.length ? st.sink : null,
        sim = playing ? st.sim : null,
        b = sim ? sim.b : null,
        inCup = b && sim.made >= 0;
      const items = [],
        sh = [];
      farArr.forEach((v, i) => {
        if (v && vis(FP[i][0], FP[i][1])) {
          items.push({ z: FP[i][1], X: FP[i][0], col: farCol });
          sh.push(FP[i]);
        }
      });
      nearArr.forEach((v, i) => {
        if (!v || !vis(NP[i][0], NP[i][1])) return;
        const sk = sink && sink.i === i;
        items.push({ z: NP[i][1], X: NP[i][0], col: nearCol, sink: sk ? sink.t : null, made: inCup && sim.made === i });
        if (!sk) sh.push(NP[i]);
      });
      this.shadows(cv, c, sh);
      /* the thrower's ball, mirrored into your world. */
      let bx = 0,
        by = 0,
        bz = 0,
        showB = false;
      if (b) {
        const m = cpM(b.x, b.z);
        bx = m[0];
        by = b.y;
        bz = m[1];
        const p = cpProj(bx, by, bz);
        if (p[1] < -1) st.seenTop = true;
        showB = !inCup && (st.seenTop || sim.t > 0.45);
        if (showB && Math.abs(bx) <= CP.TW && bz >= CP.MZ - CP.TL && bz <= CP.TL && b.y > -1)
          cpBallShadow(c, bx, Math.max(0, by), bz, 0.5 * sim.alpha);
        if (showB) items.push({ z: bz + CP.R * 0.2, ball: 1 });
      }
      if (!rep) {
        /* your next ball waits at its spot during the glide */ cpBallShadow(c, 0, CP.br, CP.Z0, 0.5);
        items.push({ z: CP.Z0, idle: 1 });
      }
      items.sort((p, q) => q.z - p.z);
      for (const it of items) {
        if (it.ball) {
          cpBall(c, bx, by, bz, sim.alpha);
          continue;
        }
        if (it.idle) {
          cpBall(c, 0, CP.br, CP.Z0);
          continue;
        }
        if (it.sink != null) {
          cpSinkDraw(c, it.X, it.z, it.sink, it.col);
          continue;
        }
        const rim = cpCup(c, it.X, it.z, 0, null, true, it.col);
        if (it.made) {
          const m = cpM(b.x, b.z);
          c.save();
          c.beginPath();
          c.ellipse(rim.tx, rim.ty, rim.rx, rim.ry * 1.05, 0, 0, Math.PI * 2);
          c.clip();
          cpBall(c, m[0], b.y, m[1]);
          c.restore();
        }
      }
      cpCam(CP.cams.std);
    },
    draw(cv, c) {
      const st = cv.st,
        g = cur(),
        H = this.H;
      if (!g || g.type !== 'cup') return;
      if (CP.H !== H) cpSetH(H);
      cpScale(cv);
      const bw = Math.round(100 * cv.s * cv.dpr);
      if (st.warm !== CPL.key) {
        st.warm = CPL.key;
        cpWarm(cv, g);
      }
      cpCam(CP.cams.std);
      /* both room pictures are painted up front, so neither the replay nor the end of the glide pays for it mid-animation */
      if (!st.bgN || st.bgW !== bw || st.bgH !== H) {
        const hp = Math.round(H * cv.s * cv.dpr);
        st.bgN = cpBg(bw, hp);
        st.bgW = bw;
        st.bgH = H;
      }
      if (!st.bgR || st.bgRW !== bw || st.bgRH !== H) {
        cpCam(CP.cams.rep);
        const R = document.createElement('canvas');
        R.width = bw;
        R.height = Math.round(H * cv.s * cv.dpr);
        const x = R.getContext('2d');
        if (x) {
          x.scale(bw / 100, bw / 100);
          cpRoom3(x);
        }
        st.bgR = R;
        st.bgRW = bw;
        st.bgRH = H;
        cpCam(CP.cams.std);
      }
      const opp = other(me),
        tr = st.trans,
        rep = !!(st.play || st.pendingSim || st.queue.length) || !!(tr && tr.t < 0),
        glide = !rep && !!tr;
      const watching = g.status === 'active' && g.turn !== me;
      let sim = st.sim,
        myTurn = false,
        idle = false;
      if (rep || glide) this.draw3(cv, c, g, rep);
      else {
        if (!st.bgN || st.bgW !== bw || st.bgH !== H) {
          const hp = Math.round(H * cv.s * cv.dpr);
          st.bgN = cpBg(bw, hp);
          st.bgW = bw;
          st.bgH = H;
        }
        c.drawImage(st.bgN, 0, 0, 100, H);
        /* cup colours stay with each player: the rack on the table is theirs on your turn, yours while you wait */
        const owner = g.turn === me || st.keep ? opp : me,
          col = cpCol(owner);
        const cups = st.cups || this.target(g),
          b = sim ? sim.b : null,
          P = this.slid(cups.length, st.slide);
        const inCup = b && sim.made >= 0;
        /*
         * the rack is cached as one image while it is still (cheap frames); the ball is drawn on top
         * while it is in front of every cup.
         *     Live drawing is used while cups slide, while the ball is among the cups, and for the cup
         *     being picked up.
         */
        const drawRack = (ctx, skip) => {
          this.shadows(cv, ctx, cups.map((v, i) => (v && i !== skip ? P[i] : null)).filter(Boolean));
          cups
            .map((v, i) => i)
            .filter(i => cups[i] && i !== skip)
            .sort((p, q) => P[q][1] - P[p][1])
            .forEach(i => cpCup(ctx, P[i][0], P[i][1], 0, null, true, col));
        };
        const live = cups.map((v, i) => (v ? P[i][1] : 1e9)),
          minZ = Math.min(...live),
          sk = st.sink && st.sink.n === cups.length ? st.sink.i : -1;
        const fast = !st.slide && (!b || (!inCup && b.z < minZ - CP.R - CP.br - 0.5));
        if (fast) {
          const key = [
            cups.map((v, i) => (v && i !== sk ? 1 : 0)).join(''),
            col,
            cv.canvas.width,
            cv.canvas.height,
            CP.H,
          ].join('|');
          if (st.rk !== key && st.rP && st.rPk === key) {
            const t0 = st.rC;
            st.rC = st.rP;
            st.rP = t0;
            st.rPk = null;
            st.rk = key;
          }
          let liveR = false;
          if (st.rk !== key && st.rkP !== key) {
            st.rkP = key;
            liveR = true;
            drawRack(c, sk);
          } else if (st.rk !== key) {
            const R2 = st.rC || (st.rC = document.createElement('canvas'));
            R2.width = cv.canvas.width;
            R2.height = cv.canvas.height;
            const rx = R2.getContext('2d');
            if (rx) {
              rx.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
              drawRack(rx, sk);
            }
            st.rk = key;
          }
          if (!liveR) {
            c.save();
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.drawImage(st.rC, 0, 0);
            c.restore();
          }
          c.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
          if (sk < 0 && sim && st.preSk != null && st.rPdone < 99 && sim.t > 0.05 && cups[st.preSk]) {
            /* a little per frame: shadows first, then two cups a frame, far to near */ const ps = st.preSk;
            if (!st.rPdone) {
              st.rPdone = 1;
              st.rPk = null;
              const R3 = st.rP || (st.rP = document.createElement('canvas'));
              R3.width = cv.canvas.width;
              R3.height = cv.canvas.height;
              st.rJob = {
                k2: [
                  cups.map((v, i) => (v && i !== ps ? 1 : 0)).join(''),
                  col,
                  cv.canvas.width,
                  cv.canvas.height,
                  CP.H,
                ].join('|'),
                ord: cups
                  .map((v, i) => i)
                  .filter(i => cups[i] && i !== ps)
                  .sort((p, q) => P[q][1] - P[p][1]),
                i: 0,
              };
            }
            const J = st.rJob,
              rx = st.rP.getContext('2d');
            if (J && rx) {
              rx.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
              if (st.rPdone === 1) {
                this.shadows(cv, rx, cups.map((v, i) => (v && i !== ps ? P[i] : null)).filter(Boolean));
                st.rPdone = 2;
              } else {
                for (let n = 0; n < 2 && J.i < J.ord.length; n++, J.i++) {
                  const i = J.ord[J.i];
                  cpCup(rx, P[i][0], P[i][1], 0, null, true, col);
                }
                if (J.i >= J.ord.length) {
                  st.rPk = J.k2;
                  st.rPdone = 99;
                  st.rJob = null;
                }
              }
            }
          }
          if (sk >= 0) {
            cpSinkDraw(c, P[sk][0], P[sk][1], st.sink.t, col);
            /* 14. while the made cup sits and starts to rise it is behind the cups nearer the camera */ if (
              st.sink.t < CPK.b
            )
              cups
                .map((v, i) => i)
                .filter(i => cups[i] && i !== sk && P[i][1] < P[sk][1] - 0.01)
                .sort((p, q) => P[q][1] - P[p][1])
                .forEach(i => cpCup(c, P[i][0], P[i][1], 0, null, true, col));
          }
          if (b && !inCup) {
            if (Math.abs(b.x) <= CP.TW && b.z >= CP.ZN && b.z <= CP.TL && b.y > -1)
              cpBallShadow(c, b.x, Math.max(0, b.y), b.z, 0.5 * sim.alpha);
            if (!(b.z > CP.TL && b.y < 0)) cpBall(c, b.x, b.y, b.z, sim.alpha);
          }
        } else {
          this.shadows(cv, c, cups.map((v, i) => (v && i !== sk ? P[i] : null)).filter(Boolean));
          const items = [];
          cups.forEach((v, i) => {
            if (v) items.push({ z: P[i][1], cup: i });
          });
          if (b && !inCup) items.push({ z: b.z - CP.R * 0.2, ball: 1 });
          items.sort((p, q) => q.z - p.z);
          if (b && !inCup && Math.abs(b.x) <= CP.TW && b.z >= CP.ZN && b.z <= CP.TL && b.y > -1)
            cpBallShadow(c, b.x, Math.max(0, b.y), b.z, 0.5 * sim.alpha);
          for (const it of items) {
            if (it.ball) {
              if (!(b.z > CP.TL && b.y < 0)) cpBall(c, b.x, b.y, b.z, sim.alpha);
              continue;
            }
            const i = it.cup;
            if (i === sk) {
              cpSinkDraw(c, P[i][0], P[i][1], st.sink.t, col);
              continue;
            }
            const rim = cpCup(c, P[i][0], P[i][1], 0, null, true, col);
            if (inCup && sim.made === i) {
              c.save();
              c.beginPath();
              c.ellipse(rim.tx, rim.ty, rim.rx, rim.ry * 1.05, 0, 0, Math.PI * 2);
              c.clip();
              cpBall(c, b.x, b.y, b.z);
              c.restore();
            }
          }
        }
        myTurn = g.status === 'active' && g.turn === me;
        const th = g.throws == null ? 2 : g.throws;
        idle = myTurn && !sim && !st.busy && !st.sink && !st.slide;
        if (idle && st.ballT >= 0.3) {
          const k0 = Math.min(1, (st.ballT - 0.3) / 0.07),
            p = cpProj(0, CP.br, CP.Z0);
          let k = k0,
            ox = 0,
            oy = 0;
          {
            const d = st.path && st.path.length ? st.path : null,
              tg = d ? 1 : 0;
            st.grab =
              (st.grab || 0) + (tg - (st.grab || 0)) * Math.min(1, (st.clock - (st.grabT || st.clock)) * 25 + 0.35);
            st.grabT = st.clock;
            const q = st.grab;
            if (d) {
              const a = d[0],
                b = d[d.length - 1],
                dx = b.x - a.x,
                dy = b.y - a.y,
                L = Math.hypot(dx, dy) || 1,
                m = Math.min(7, L * 0.16);
              st.gox = (dx / L) * m;
              st.goy = (dy / L) * m;
            }
            ox = (st.gox || 0) * q;
            oy = (st.goy || 0) * q;
            k = k0 * (1 + 0.12 * q);
          }
          cpBallShadow(c, 0, CP.br, CP.Z0, 0.5 * k0);
          c.save();
          c.translate(p[0] + ox, p[1] + oy);
          c.scale(k, k);
          c.translate(-p[0], -p[1]);
          cpBall(c, 0, CP.br, CP.Z0);
          c.restore();
        }
        if (myTurn && th === 2 && !(sim && !st.busy)) {
          /* the spare ball waits on the table at the left edge, grey (measured: centre 4.15,171.3) */ cpBallShadow(
            c,
            -20.1,
            CP.br,
            -12.9,
            0.5,
          );
          cpBall(c, -20.1, CP.br, -12.9, null, true);
        }
      }
      const waitBox =
        watching && !rep && !glide && !sim && !st.busy && !st.ban && !(st.rest > 0) && !st.sink && st.sent == null;
      /*
       * game over: 0.35s after the last ball, the screen darkens to half over 0.5s, the result box
       * pops, the winner's picture glows
       */
      const over = g.status === 'done' && !rep && st.over > 0.35,
        ov = over ? Math.min(1, (st.over - 0.35) / 0.5) : 0;
      if (over) {
        c.fillStyle = `rgba(0,0,0,${0.5 * ov})`;
        c.fillRect(0, 0, 100, H);
      }
      /* HUD: avatars, counts, capsules (all cached layers) */
      const glow = over && g.winner && g.winner !== 'tie' ? g.winner : null,
        hk = `hud|${nameOf(me)}|${nameOf(opp)}|${g.turn}|${g.status}|${PCOL[me]}|${glow || ''}`;
      const hud = cpHud(g, hk + (waitBox ? '|w' : ''), me, opp, waitBox, glow);
      c.drawImage(hud.cv, 0, 0, hud.w, hud.h);
      cpFaces(c, st, g, me, opp, over, waitBox, cv.s * cv.dpr);
      if (!st.sim && !st.sink && !st.slide) {
        GNR.warm(6.2, cv.s * cv.dpr);
        GNR.warm(6.2, cv.s * cv.dpr, ['pout']);
        if (st.bw !== cv.s) {
          st.bw = cv.s;
          try {
            ['Balls Back', 'REDEMPTION', 'OVERTIME'].forEach(cpBan);
          } catch (e) {
            report(e);
          }
        }
      }
      const cap = (txt, y, bg, fg, big) => {
        const L = cpCap(txt, bg, fg, big);
        c.drawImage(L.cv, 50 - L.w / 2, y - L.h / 2, L.w, L.h);
      };
      const yW = 101.8 - CP.SH;
      if (over) {
        const w = g.winner,
          L =
            w === 'tie'
              ? cpCap('Tie game', '#010101', '#fff', 1)
              : practice
                ? cpResBox(nameOf(w) + ' won!', '#FFD60A')
                : cpResBox(w === me ? 'You won!' : 'You lost!', w === me ? '#FFD60A' : '#F23654'),
          k = Math.min(1, (st.over - 0.35) / 0.15),
          sc = 0.5 + 0.5 * (1 - Math.pow(1 - k, 3));
        c.save();
        c.translate(50, 0.52 * H);
        c.scale(sc, sc);
        c.globalAlpha = Math.min(1, k * 1.5);
        c.drawImage(L.cv, -L.w / 2, -L.h / 2, L.w, L.h);
        c.restore();
      } else if (false && idle && st.ballT >= 0.54 && cpHintOn())
        cap('Swipe up to throw', cpProj(0, CP.br, CP.Z0)[1] - 11, 'rgba(0,0,0,.5)', '#fff');
      else if (st.sent != null) {
        const t = st.sent;
        c.fillStyle = `rgba(0,0,0,${0.15 * Math.min(1, t / 0.1)})`;
        c.fillRect(0, 0, 100, H);
        if (t < 1.3) {
          const L = cpSentBox(),
            k = Math.min(1, t / 0.15),
            sc = 0.55 + 0.45 * (1 - Math.pow(1 - k, 3));
          c.save();
          c.translate(50, yW);
          c.scale(sc, sc);
          c.drawImage(L.cv, -12.5, -3.5, 25, 7);
          const cp = Math.max(0, Math.min(1, (t - 0.15) / 0.2));
          if (cp > 0) {
            c.beginPath();
            c.moveTo(4.7, 0.1);
            const p1 = [5.6, 1.05],
              p2 = [7.5, -1.15],
              l1 = Math.hypot(p1[0] - 4.7, p1[1] - 0.1),
              l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]),
              d = cp * (l1 + l2);
            if (d <= l1) c.lineTo(4.7 + ((p1[0] - 4.7) * d) / l1, 0.1 + ((p1[1] - 0.1) * d) / l1);
            else {
              c.lineTo(p1[0], p1[1]);
              const e = (d - l1) / l2;
              c.lineTo(p1[0] + (p2[0] - p1[0]) * e, p1[1] + (p2[1] - p1[1]) * e);
            }
            c.strokeStyle = '#fff';
            c.lineWidth = 0.55;
            c.lineCap = 'round';
            c.lineJoin = 'round';
            c.stroke();
          }
          c.restore();
        } else {
          const u = Math.min(1, (t - 1.3) / 0.15),
            e = 1 - Math.pow(1 - u, 3),
            w = 25 + (64.2 - 25) * e,
            h = 7 + (10.6 - 7) * e;
          rrect(c, 50 - w / 2, yW - h / 2, w, h, 1.2 - 0.2 * e);
          c.fillStyle = `rgba(0,0,0,${0.92 - 0.3 * e})`;
          c.fill();
        }
      } else if (waitBox) {
        {
          const Q = cpLayer('qpill', 14, 11, x => {
            rrect(x, 0.2, 0.2, 13.1, 9.8, 4.9);
            x.fillStyle = '#D9D9D9';
            x.fill();
            x.font = '900 7.2px Nunito,"Arial Black",sans-serif';
            x.textAlign = 'center';
            x.textBaseline = 'middle';
            x.fillStyle = '#8E8E8E';
            x.fillText('?', 6.75, 5.6);
          });
          c.drawImage(Q.cv, 85.1, 4.9, Q.w, Q.h);
        }
        c.fillStyle = 'rgba(0,0,0,.15)';
        c.fillRect(0, 0, 100, H);
        const L = cpBox(practice ? nameOf(g.turn) + "'s turn" : 'Waiting for opponent...');
        c.drawImage(L.cv, 50 - L.w / 2, 101.8 - CP.SH - 5.3, L.w, L.h);
      }
      /* Balls Back / REDEMPTION / OVERTIME: pop up from 30% in 0.25s, hold, then shrink away in 0.08s */
      if (st.ban) {
        const t = st.ban.t,
          d = st.ban.dur,
          ein = Math.min(1, t / 0.25),
          eout = Math.max(0, Math.min(1, (d - t) / 0.08)),
          sc = (0.3 + 0.7 * (1 - Math.pow(1 - ein, 3))) * (0.6 + 0.4 * eout),
          L = cpBan(st.ban.txt);
        c.save();
        c.globalAlpha = Math.min(1, t / 0.06) * eout;
        c.translate(50, 0.525 * H);
        c.scale(sc, sc);
        c.drawImage(L.cv, -L.w / 2, -L.h / 2, L.w, L.h);
        c.restore();
      }
    },
  },
  dbg() {
    const cv = CV.cur,
      g = cur();
    if (!cv || !g || g.type !== 'cup') return null;
    const st = cv.st,
      cups = st.cups || this.cv.target(g),
      P = cpPos(cups.length),
      b = cpProj(0, CP.br, CP.Z0);
    return {
      s: cv.s,
      H: CP.H,
      trans: st.trans ? st.trans.t : null,
      rep: !!(st.play || st.pendingSim),
      ball: b,
      can: this.cv.canThrow(cv, g),
      cups: P.map((q, i) => (cups[i] ? cpProj(q[0], CP.CH, q[1]) : null)),
      last: st.lastIn || null,
      why: st.why || null,
    };
  },
  test(a, d) {
    const cv = CV.cur,
      g = cur();
    if (cv && g && g.type === 'cup' && this.cv.canThrow(cv, g)) this.cv.throwAt(cv, a, d);
  },
  _cv() {
    return CV.cur;
  },
  _cp: { CP, cpProj, cpPos, cpAim, cpAssist, cpView },
  async act(a, t, g) {
    if (a === 'cup-start' || a === 'cup-again') return this.start();
    if (a === 'cup-menux') {
      document.querySelectorAll('.cpdim,.cpsheet').forEach(e => e.remove());
      return;
    }
    if (a === 'cup-menu') {
      const v = $('#view');
      if (!v || v.querySelector('.cpsheet')) return;
      const o = other(me);
      v.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="cup-menux"></div><div class="gp-sheet cpsheet"><h3>Cup Pong</h3>

        <div class="cpcols"><span class="cpcl">Your cups<small>what ${esc(nameOf(o))} aims at</small></span>${Object.keys(
          CPCOLS,
        )
          .map(
            k =>
              `<button class="cpcol${cpCol(me, g) === k ? ' on' : ''}" data-act="cup-col" data-col="${k}" style="background:${CPCOLS[k][1]}" aria-label="${CPCOLS[k][0]}"></button>`,
          )
          .join('')}</div>
        <button class="btn ghost" data-act="rules" onclick="setTimeout(()=>document.querySelectorAll('.cpdim,.cpsheet').forEach(e=>e.remove()),0)">How to play</button><button class="btn ghost" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(o))}</button>` : ''}<button class="btn" data-act="cup-menux">Close</button></div>`,
      );
      return;
    }
    if (a === 'cup-col') {
      const k = t && t.dataset && t.dataset.col;
      if (!CPCOLS[k] || !g) return;
      await upd(g, { col: { [me]: k } });
      const cv = CV.cur;
      if (cv && cv.st) cv.st.rk = null;
      /* the view re-renders on the update, so put the sheet back */ setTimeout(() => {
        if (!document.querySelector('.cpsheet')) {
          const g2 = cur();
          if (g2 && g2.type === 'cup') this.act('cup-menu', t, g2);
        }
      }, 0);
      return;
    }
  },
};

/*
 * save a throw without waiting for the server round trip: go on as soon as this phone's copy
 * has it (Firestore shows its own write at once)
 */
function cpSave(g, patch) {
  const pr = store.update(g.id, patch);
  if (practice || !store.db) return pr;
  const ts = patch.updatedAt || 0;
  return Promise.race([
    pr,
    new Promise(r => {
      const t0 = performance.now();
      const f = () => {
        const x = games.find(y => y.id === g.id);
        if ((x && (x.updatedAt || 0) >= ts) || performance.now() - t0 > 4000) r();
        else setTimeout(f, 16);
      };
      f();
    }),
  ]);
}
/* A make: the thrower cheers, the other is shocked. Game over: winner cheers, loser pouts. */
function cpFaces(c, st, g, me, opp, over, noOpp, ppu) {
  const done = over && g.winner && g.winner !== 'tie',
    R = st.react;
  if (!done && !R) return;
  for (const [p, x] of [
    [me, 7.92],
    [opp, 92.6],
  ]) {
    if (p === opp && noOpp) continue;
    let cc = {};
    try {
      cc = CH.get(p) || {};
    } catch (e) {
      report(e);
    }
    const mood = done
      ? g.winner === p
        ? cc.win || 'cheer'
        : cc.lose || 'cry'
      : R.miss
        ? R.p === p
          ? 'pout'
          : null
        : R.p === p
          ? 'cheer'
          : 'shocked';
    if (!mood) continue;
    GNR.face(c, p, mood, x, 10.2, 6.2, done ? st.over - 0.35 : R.t, ppu);
  }
}
/*
 * hold the character card until the last ball, the cup pickup and the result box have played
 * (the card takes ~0.5s to build, so it lands ~1.5s after the box) (the other phone watches the
 * replay first)
 */
GNR.hold('cup', g => {
  const cv = CV.cur,
    st = cv && cv.st;
  if (!st || st.gid !== g.id || route.screen !== 'game' || route.id !== g.id) return false;
  return (
    !!(st.sim || st.busy || st.play || st.pendingSim || st.sink || (st.queue && st.queue.length)) ||
    (st.over || 0) < 1.25
  );
});
