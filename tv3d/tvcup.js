/* Made by tools/one-phone-screens.js from public/games/tvcup.js. Do not edit here. */
/* kit: the phone's Cup Pong table, cups, ball flight and room, copied by build/build_cup.py. Do not edit by hand. */
(function () {
  const cur = () => null;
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
      if (typeof gcKry === 'function') {
        const a = gcKry('p1'),
          b = gcKry('p2');
        if (a || b) kr = gcKry(p);
      }
    } catch (error) {
      report(error);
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
    } catch (error) {
      report(error);
    }
  }
  function cpSeenAdd(id, sid) {
    cpSeen.add(sid);
    try {
      const k = 'gn-cup-seen-' + id,
        s = JSON.parse(localStorage.getItem(k) || '[]');
      s.push(sid);
      localStorage.setItem(k, JSON.stringify(s.slice(-16)));
    } catch (error) {
      report(error);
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
  function cpWhy(sim) {
    const c = sim.cross || { x: sim.b.x, z: sim.b.z },
      P = sim.P;
    let best = null,
      bd = 1e9;
    P.forEach((q, i) => {
      if (!sim.cups[i]) return;
      const d = Math.hypot(q[0] - c.x, q[1] - c.z);
      if (d < bd) {
        bd = d;
        best = q;
      }
    });
    if (!best) return 'MISS';
    const dx = c.x - best[0],
      dz = c.z - best[1];
    return Math.abs(dz) * 0.8 > Math.abs(dx) ? (dz > 0 ? 'LONG' : 'SHORT') : dx > 0 ? 'RIGHT' : 'LEFT';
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
    } catch (error) {
      report(error);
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
   * panel: column through a panel from gy 34.6 (chair rail, top bevel, field, bottom bevel, base
   * rail, baseboard, floor edge); bl/br: horizontal profile across the middle panel's left and right
   * bevels at gy 43; floorAO: the floor from the black baseboard line down.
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
   * the same room as real 3D geometry, for the replay camera and the camera glide (cpBg stays the
   * exact screen-space version for the throwing view). The wall sits at Z 96.9; each wall band and
   * panel is the cpBg one moved onto that plane, so the glide ends on the same picture.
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
  const cpBallR = k => CP.br * (CP.ballBig || 1) * Math.min(k, CP.kN * CP.kcap);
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
    a *= 1 - 0.45 * Math.min(1, Y / 60);
    Y = Y / (1 + Y / 12);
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
   * w = the cup's rim width on screen): 0.40s still after the ball drops in; up 1.4w in 0.17s (the
   * cup grows ~8%, it comes nearer the camera); settles to 1.0w in 0.13s; hovers 0.13s; drifts left
   * 0.68w in 0.2s leaning 4 degrees left; holds 0.07s; then flung right at ~1w per frame, leaning 11
   * degrees right, rising slightly, gone in 0.13s. The shadow stays on the table until the fling.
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
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  window.CPKIT = {
    CP,
    CPCOLS,
    CPGP,
    CPW,
    CPK,
    CPC,
    CPL,
    cpCam,
    cpCamMix,
    cpSetH,
    cpProj,
    cpProjC,
    cpK,
    cpPos,
    cpLeft,
    cpRack,
    cpRerack,
    cpSim,
    cpAim,
    cpAssist,
    cpLayer,
    cpScale,
    cpBg,
    cpRoom3,
    cpCup,
    cpCupShadow,
    cpBall,
    cpBallShadow,
    cpSinkPose,
    cpSinkDraw,
    cpM,
    cpWallList,
  };
})();
/*
 * Cup Pong on the TV. every ball flies with the phone's own physics from the server's numbers.
 * Phones: on your turn the phone shows the same table up close and you flick the ball up the screen
 * (direction aims, length and speed set the distance), exactly like the phone game.
 */
(function () {
  const { esc } = L,
    K = window.CPKIT,
    CP = K.CP;
  const COL = { A: 'r', B: 'b' },
    HEX = { A: '#D42A22', B: '#2050C8' },
    TNAME = { A: 'Red team', B: 'Blue team' };
  const colOf = (S, s) =>
    s === 'cpu' ? '#8C8C9E' : (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => (s === 'cpu' ? 'Computer' : esc((S.names || {})[s] || s));
  const av = (S, s) => (s === 'cpu' ? '<div class="cpu">🤖</div>' : L.av(s));
  const isBot = (S, s) => s === 'cpu' || !!(S.seats && S.seats[s] && S.seats[s].bot);
  const other = t => (t === 'A' ? 'B' : 'A');
  const teamOf = (p, s) => (p.T.A.includes(s) ? 'A' : 'B');
  // the TV camera: further back, higher and wider than the phone's, so the target rack, the table and your own rack all fit
  const TVCAM = { Zc: -150, Hc: 120, th: 0.75, F: 140, cy0: 54 },
    PHCAM = Object.assign({}, CP.cams.std);
  const CSS = `
html.ingame:has(.pgtv) #stage{top:0;padding:0}
html.ingame:has(.pgtv) .tvtop,html.ingame:has(.pgtv) #host,html.ingame:has(.pgtv) #bubble{display:none!important}
.pgtv{position:absolute;inset:0;overflow:hidden;font-family:"Lavi Text",ui-rounded,system-ui,sans-serif;color:#fff;background:#3A2410}
.pgtv .pgworld{position:absolute;inset:0;transform-origin:35.4% 30%;transition:transform .9s cubic-bezier(.3,0,.2,1)}html.tv:not(.tv3d) .pgworld.near{transform:scale(1.3)}
.pgtv .pgstage{position:absolute;left:0;top:0;width:1360px;height:1080px}
.pgtv .pgstage canvas{position:absolute;inset:0;width:100%;height:100%}
.pgtv .pgcap{position:absolute;left:36px;top:36px;width:360px;z-index:2;pointer-events:none}
.pgtv .pgcap b{display:block;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:54px;line-height:1.05;color:#fff;-webkit-text-stroke:3px #3A2410;paint-order:stroke;text-shadow:0 5px 0 #3A2410}
.pgtv .pgcap span{display:block;margin-top:10px;font-size:26px;font-weight:900;color:#3A2410;background:rgba(255,248,236,.9);border-radius:16px;padding:8px 14px}
.pgtv .pgballs{display:flex;gap:10px;margin-top:12px}
.pgtv .pgballs i{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 38% 35%,#fff 0,#fff 45%,#d9d9d9 80%,#b5b5b5 100%);box-shadow:0 3px 0 rgba(0,0,0,.35)}
.pgtv .pgballs i.u{opacity:.25}
.pgtv .pgpop{position:absolute;left:680px;top:600px;transform:translate(-50%,-50%);font-family:"Lavi Display",ui-rounded,sans-serif;font-size:130px;color:#FFC1DA;-webkit-text-stroke:6px #3A2410;paint-order:stroke;text-shadow:0 10px 0 #3A2410;z-index:3;animation:pgpop 1.9s ease-out both;pointer-events:none;white-space:nowrap}
@keyframes pgpop{0%{opacity:0;transform:translate(-50%,-40%) scale(.6)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-58%)}}
.pgtv .pgside{position:absolute;left:1380px;right:40px;top:40px;bottom:40px;display:flex;flex-direction:column;gap:14px;z-index:2}
.pgtv .pgban{background:linear-gradient(180deg,#7A4A22,#4A2A10);border-radius:26px;padding:16px 24px;border-bottom:6px solid #F2D2A6;display:flex;align-items:center;gap:12px}
.pgtv .pgban div{flex:1}
.pgtv .pgban b{display:block;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:44px;line-height:1.05}
.pgtv .pgban span{display:block;font-size:23px;font-weight:800;color:#F7E3C8;margin-top:6px}
.pgtv .pgban .pgclock{display:block;margin:0;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:44px;background:#fff;color:#2A2035;border-radius:999px;padding:4px 20px;border-bottom:5px solid #F2559A;min-width:66px;text-align:center}
.pgtv .pgteam{border-radius:24px;padding:12px 16px;background:rgba(58,36,16,.9);border:4px solid transparent}
.pgtv .pgteam.on{border-color:var(--tc)}
.pgtv .pgteam h3{display:flex;align-items:center;gap:10px;margin:0 0 8px;font-size:27px;font-weight:900}
.pgtv .pgteam h3 i{width:22px;height:28px;border-radius:3px 3px 8px 8px;background:var(--tc);box-shadow:inset 0 5px 0 #fff}
.pgtv .pgteam h3 em{margin-left:auto;font-style:normal;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:36px}
.pgtv .pgteam h3 em small{font-family:"Lavi Text",ui-rounded,sans-serif;font-size:17px;font-weight:800;color:#F7E3C8;margin-left:6px}
.pgtv .pgrow{display:flex;align-items:center;gap:12px;padding:5px 8px;border-radius:18px}
.pgtv .pgrow.turn{background:rgba(255,255,255,.14)}
:root .pgtv .pgrow .av,.pgtv .pgrow .cpu{width:50px!important;height:50px!important;flex:none;border-radius:50%;background:#fff;border:0!important;box-shadow:0 0 0 4px var(--pc);overflow:hidden;box-sizing:border-box;display:grid;place-items:center;font-size:28px}
.pgtv .pgrow .n{flex:1;min-width:0;font-size:24px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pgtv .pgrow .n small{display:block;font-size:16px;font-weight:800;color:#F7E3C8}
.pgrack{display:flex;gap:7px;margin:2px 0 8px}.pgrack i{width:24px;height:30px;border-radius:3px 3px 9px 9px;background:linear-gradient(#fff 0 7px,var(--tc) 7px);box-shadow:0 2px 3px rgba(60,20,50,.3)}.pgrack i.u{opacity:.18;box-shadow:none}
html.tv3d .pgtv :is(.pgrack,.pgstar){display:none}
.pgtv .pgstar{flex:1;min-height:0;display:grid;place-items:end center;filter:drop-shadow(0 10px 8px rgba(60,30,10,.35))}.pgtv .pgstar>*{height:100%!important;width:auto!important;max-width:100%;transform:scale(1.5);transform-origin:50% 100%}.pgtv .pgstar.small>*{transform:none}
.pgtv .pghint{margin-top:auto;background:#fff;color:#3A2410;border-radius:26px;padding:16px 22px;font-size:25px;font-weight:900;border-bottom:6px solid #7A4A22}
.pgleft{display:grid;gap:10px;margin-top:14px;padding:14px 18px;border-radius:20px;background:#fff;box-shadow:0 6px 18px rgba(194,58,120,.16);text-align:left}.pgleft b{font-size:16px}.pgleft .pgrack{gap:5px;margin:4px 0 0}.pgleft .pgrack i{width:19px;height:24px}
.pgph{display:flex;flex-direction:column;gap:8px}
.pgph .pgpst{position:relative;height:min(64vh,560px);border-radius:18px;overflow:hidden;touch-action:none;background:#5A3A1A}
.pgph .pgpst canvas{position:absolute;inset:0;width:100%;height:100%;user-select:none;-webkit-user-select:none;touch-action:none}
.pgph .pginfo{display:flex;gap:10px;align-items:center;font-weight:900}
.pgph .pgb{display:flex;gap:6px}
.pgph .pgb i{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 38% 35%,#fff 0,#fff 45%,#d9d9d9 80%,#b5b5b5 100%);box-shadow:0 2px 0 rgba(0,0,0,.3)}
.pgph .pgb i.u{opacity:.25}
`;
  if (!document.getElementById('pgcss')) {
    const st = document.createElement('style');
    st.id = 'pgcss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const paint = (el, h) => {
    if (el.__hk === h && el.firstChild) return false;
    el.__hk = h;
    return L.paint(el, h);
  };
  // one page is either the TV or a phone, so the kit's camera is set once for whichever this is
  let MODE = null;
  function camFor(phone, Hu) {
    const want = (phone ? 'ph' : 'tv') + Hu.toFixed(2);
    if (MODE === want) return;
    MODE = want;
    CP.ballBig = phone ? 1 : 1.35; /* drawn bigger on the big screen, the throw itself stays the same */
    if (phone) {
      Object.assign(CP.cams.std, PHCAM);
      K.cpSetH(Hu);
    } else {
      Object.assign(CP.cams.std, TVCAM);
      CP.H = Hu;
      CP.SH = 0;
      K.cpCam(CP.cams.std);
      CP.kN = K.cpProj(0, 0, CP.Z0)[2];
    }
  }
  /* a short pad used to crop the cups away; this camera fits them all (back row near the top, ball near the bottom) */
  function padCam(Hu) {
    const L9 = 86.6,
      f9 = Math.min(1, Hu / 70),
      kf = 1.12 * f9,
      kn = 1.8 * f9,
      sp = Hu * 0.64,
      th = Math.min(1.2, Math.max(0.35, Math.asin(Math.min(0.95, sp / (L9 * 1.36 * f9))) + 0.06)),
      ct = Math.cos(th),
      st = Math.sin(th);
    const D = (L9 * ct * kf) / (kn - kf),
      u = (L9 * st * kf - sp) / (kn - kf),
      dz = D * ct + u * st,
      h = D * st - u * ct;
    return { Zc: CP.Z0 - dz, Hc: CP.br + h, th, F: kn * D, cy0: Hu * 0.86 + u * kn + CP.SH };
  }
  const padOn = V => L.onePhone && V.phone && CP.H < 130;
  const stdCam = () => {
    K.cpCam(CP.cams.std);
    CP.kN = K.cpProj(0, 0, CP.Z0)[2];
  };
  const padSet = () => {
    const c = padCam(CP.H);
    K.cpCam(c);
    CP.kcap = 1.12;
    CP.kN = K.cpProj(0, 0, CP.Z0)[2];
  };
  /* sideways reach per swipe angle at depth Z, for the camera that is set now */
  const reach = Z => {
    const b = K.cpProj(0, CP.br, CP.Z0),
      q = K.cpProj(0, CP.CH, Z);
    return (b[1] - q[1]) / q[2];
  };
  function mk(host, phone) {
    let V = host.__cp;
    if (V && V.cv.isConnected) return V;
    const cv = document.createElement('canvas');
    host.appendChild(cv);
    V = host.__cp = { cv, phone, seen: null, anim: null, dirty: 1, lt: 0 };
    const loop = t => {
      if (!cv.isConnected) return;
      try {
        frame(V, t || performance.now());
      } catch (e) {
        console.warn('cup', e);
      }
      if (V.pc) {
        V.pc = 0;
        stdCam();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    if (phone) {
      let path = null;
      const pt = e => {
        const r = cv.getBoundingClientRect(),
          s = r.width / 100;
        return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s, t: performance.now() };
      };
      cv.addEventListener('pointerdown', e => {
        if (!V.can || V.anim) return;
        V.pid = e.pointerId;
        path = [pt(e)];
        try {
          cv.setPointerCapture(e.pointerId);
        } catch (error) {
          report(error);
        }
        e.preventDefault();
      });
      cv.addEventListener('pointermove', e => {
        if (!path || e.pointerId !== V.pid) return;
        path.push(pt(e));
        V.drag = path;
        V.dirty = 1;
      });
      const up = e => {
        if (!path || e.pointerId !== V.pid) return;
        path.push(pt(e));
        const P = path;
        path = null;
        V.drag = null;
        V.dirty = 1;
        if (!V.can || V.anim) return;
        const a = K.cpAim(P);
        if (!a) {
          L.toast && L.toast('Flick the ball up toward the cups');
          return;
        }
        if (padOn(V)) {
          const r0 = reach(a.Z);
          a.Z = Math.max(CP.Z0 + 12, Math.min(CP.TL + 16, CP.ZC + (a.P - CP.P0 - 0.17) * 130));
          /* the cups are on the pad now, so a swipe that reaches them reaches them */ padSet();
          const r1 = reach(a.Z);
          stdCam();
          if (r0 > 0 && r1 > 0) a.X = Math.max(-60, Math.min(60, (a.X * r1) / r0));
        }
        const z = K.cpAssist(V.p.cups[other(V.p.team)], a.X, a.Z);
        V.can = false;
        L.send({ t: 'g', a: 'throw', X: +z.X.toFixed(2), d: +z.Z.toFixed(1) });
        L.buzz && L.buzz(12);
        L.sfx && L.sfx('tap');
      };
      cv.addEventListener('pointerup', up);
      cv.addEventListener('pointercancel', () => {
        path = null;
        V.drag = null;
      });
    }
    return V;
  }
  /*
   * the players' own 3D characters at the table: the other team stands at the far corners behind
   * their cups (the camera is the thrower's own eyes, so the thrower has no body here). Sunk = cheer
   * / sulk. The end: the winners celebrate
   */
  function nrCup(V, p, Hu) {
    if (V.phone || !window.GN3DG || !GN3DG.overlay) return;
    const O = V.nrO || (V.nrO = GN3DG.overlay(V.cv.parentNode));
    if (!O || !O.on) return;
    const done = p.phase === 'done',
      team = !done && V.anim ? V.anim.L.team : p.team /* the players change sides together with the cups */,
      tg = other(team),
      lA = p.cups.A.filter(Boolean).length,
      lB = p.cups.B.filter(Boolean).length,
      win = !done ? null : lB < lA ? 'A' : lA < lB ? 'B' : 'tie';
    const Lb = p.last;
    if (Lb && Lb.k !== V.nrL) {
      const first = V.nrL == null;
      V.nrL = Lb.k;
      if (!first && !done) {
        if (Lb.made >= 0)
          setTimeout(() => {
            (p.T[Lb.team || team] || []).forEach(s => O.act(s, 'cheer'));
            (p.T[other(Lb.team || team)] || []).forEach(s => O.act(s, 'sulk'));
          }, 1300);
      }
    }
    const key = [team, p.shooter, p.T.A.join(), p.T.B.join(), done ? 'e' + win : '', Hu.toFixed(1)].join('|');
    if (V.nrK === key) return;
    V.nrK = key;
    if (done) [...p.T.A, ...p.T.B].forEach(s => O.stop(s));
    const at = (X, Z, s, near, mood, prop) => {
      const f = K.cpProj(X, CP.FL, Z),
        hd = K.cpProj(X, CP.FL + 146, Z);
      return O.place(s, f[0] / 100, f[1] / Hu, mood, {
        h: Math.max(0.4, ((f[1] - hd[1]) / Hu) * 5.44 * 0.42),
        yaw: null,
      });
    };
    const md = t => (done ? (win === 'tie' ? 'cheer' : win === t ? 'win' : 'sad') : 'idle');
    const row = (t, sd) => {
      (p.T[t] || []).forEach((s, i) => {
        const k = sd ? i : Math.floor(i / 2),
          sx = sd || (i % 2 ? -1 : 1);
        at(sx * (CP.TW + 26 + 20 * k), CP.TL + 24 + 12 * k, s, false, md(t));
      });
    };
    if (done) {
      O.hide();
      row('A', -1);
      row('B', 1);
      return;
    }
    O.hide(p.T[tg]);
    row(tg, 0); /* the throwing team is us: no body in front of the camera */
  }
  /* the rendered room, drawn with this same camera (the old painting stays for any other shape of screen) */
  /*
   * any other phone shape: the same room from flat pictures of its floor, wall and table, laid down
   * strip by strip for the camera that is set
   */
  function scnPad(V, x) {
    const im = SCN.plate('cup-pad', () => {
      V.bg = null;
      V.dirty = 1;
    });
    if (!im) return false;
    const FL = -76,
      P = K.cpProj;
    const strip = (sx, sy, sw, sh, X, a, b, at, n) => {
      for (let i = 0; i < n; i++) {
        const u = a + ((b - a) * i) / n,
          w = a + ((b - a) * (i + 1)) / n,
          p = at(u),
          q = at(w),
          k = (p[2] + q[2]) / 2;
        if (!(p[2] > 0 && q[2] > 0) || q[1] < -2 || p[1] > CP.H + 2) continue;
        const y0 = p[1],
          h = q[1] - p[1] + 0.12,
          W = 2 * X * k,
          s0 = sy + (sh * i) / n;
        x.drawImage(im, sx, s0, sw, sh / n, 50 - X * k, y0, W, h);
        if (X > 90 && X * k < 50)
          for (const d of [-1, 1])
            x.drawImage(
              im,
              sx + (d < 0 ? 0 : sw - 88),
              s0,
              88,
              sh / n,
              d < 0 ? 50 - X * k - 22 * k : 50 + X * k,
              y0,
              22 * k,
              h,
            );
      }
    };
    x.fillStyle = '#9C6638';
    x.fillRect(0, 0, 100, CP.H);
    const zn = Math.max(-90, -CP.Dc + 8);
    strip(800, 0, 800, 588, 100, FL + 150, FL + 3, y => P(0, y, 213), 60);
    strip(0, 0, 800, (1224 * (213 - zn)) / 306, 100, 213, zn, z => P(0, FL, z), 300);
    strip(800, 606, 412, (612 * (77.397 - zn)) / 167.397, 28.154, 77.397, zn, z => P(0, 0, z), 520);
    return true;
  }
  function scnRoom(V, x, Hu) {
    if (!window.SCN) return false;
    if (V.phone && (Hu > 199 || Math.abs(CP.F - 213.6296) > 0.01)) return scnPad(V, x);
    if (!V.phone && (Hu > 79.7 || CP.F !== 140)) return false;
    const im = SCN.plate(V.phone ? 'cup-ph' : 'cup-tv', () => {
      V.bg = null;
      V.dirty = 1;
    });
    if (!im) return false;
    if (V.phone) x.drawImage(im, 0, -CP.SH, 100, 200);
    else {
      x.drawImage(im, 0, 0, 141.176, 79.412);
      const h = V.cv.closest('.pgworld');
      if (h) h.style.background = `#6b4a2c url(${im.src}) 0 0/1920px 1080px no-repeat`;
    }
    return true;
  }
  function frame(V, tn) {
    const p = V.p;
    if (!p || !p.cups) return;
    const cv = V.cv,
      W9 =
        cv.closest('#tvstage') && cv.clientWidth
          ? Math.max(0.25, Math.min(1, Math.ceil((cv.getBoundingClientRect().width / cv.clientWidth) * 16) / 16))
          : 1 /* the size that is seen */,
      dpr = Math.min(W9 < 1 ? 2.5 : 2, window.devicePixelRatio || 1) * W9,
      W = cv.clientWidth || 100,
      H = cv.clientHeight || 100;
    const dt = Math.min(0.05, Math.max(0, (tn - (V.lt || tn)) / 1000));
    V.lt = tn;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      V.dirty = 1;
      V.bg = null;
    }
    const s = W / 100,
      Hu = H / s;
    camFor(V.phone, Hu);
    if (padOn(V)) {
      V.pc = 1;
      padSet();
    }
    try {
      nrCup(V, p, Hu);
    } catch (e) {
      console.warn('nrfig', e);
    }
    const ls = s * dpr;
    if (K.CPL.s !== ls) {
      K.CPL.s = ls;
      const k9 = (K.CPL.key = 'k' + ls.toFixed(3)),
        B9 = K.CPL.by || (K.CPL.by = new Map());
      if (!B9.has(k9)) {
        if (B9.size > 3) B9.clear();
        B9.set(k9, new Map());
      }
      K.CPL.m = B9.get(k9);
    }
    // a new ball: fly it from the server's numbers (same cups, same throw, same physics on every screen)
    const Lb = p.last;
    if (Lb && Lb.k !== V.seen) {
      const first = V.seen === null;
      V.seen = Lb.k;
      if (!(first && p.phase !== 'fly')) V.anim = { L: Lb, sim: K.cpSim(Lb.from, Lb.X, Lb.d, 9), sink: -1 };
    }
    const A = V.anim;
    if (!A && !V.dirty) return;
    V.dirty = 0;
    if (!V.bg) {
      const b = document.createElement('canvas');
      b.width = cv.width;
      b.height = cv.height;
      const x = b.getContext('2d');
      if (x) {
        x.scale(ls, ls);
        x.fillStyle = '#3A2410';
        x.fillRect(0, 0, 100, Hu);
        if (!scnRoom(V, x, Hu)) K.cpRoom3(x);
      }
      V.bg = b;
    }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(V.bg, 0, 0);
    c.setTransform(ls, 0, 0, ls, 0, 0);
    const team = A ? A.L.team : p.team,
      tg = other(team),
      cupsT = A ? A.L.from : p.cups[tg],
      P = K.cpPos(cupsT.length);
    let b = null,
      inCup = false;
    if (A) {
      const S = A.sim;
      if (!S.done) S.step(dt);
      b = S.b;
      if (S.done) {
        if (S.made >= 0) {
          if (A.sink < 0) A.sink = 0;
          A.sink += dt;
          inCup = A.sink > 0;
          if (A.sink > K.CPK.end + 0.1) {
            V.anim = null;
            V.dirty = 1;
          }
        } else {
          A.out = (A.out || 0) + dt;
          if (A.out > 0.35) {
            V.anim = null;
            V.dirty = 1;
          }
        }
      }
    }
    {
      const O = V.nrO;
      if (O && O.look) {
        if (b && !inCup && p.phase !== 'done') {
          const f = K.cpProj(b.x, Math.max(0, b.y), b.z);
          O.look(f[0] / 100, f[1] / Hu);
        } else O.look(null);
      }
    } /* eyes on the ball */
    const items = [];
    cupsT.forEach((v, i) => {
      if (v)
        items.push({
          z: P[i][1],
          X: P[i][0],
          col: COL[tg],
          sink: A && A.sink >= 0 && A.sim.made === i ? A.sink : null,
          made: A && A.sim.made === i && A.sink < 0,
        });
    });
    if (!V.phone) {
      const own = p.cups[team],
        Q = K.cpPos(own.length);
      own.forEach((v, i) => {
        if (v) {
          const m = K.cpM(Q[i][0], Q[i][1]);
          items.push({ z: m[1], X: m[0], col: COL[team] });
        }
      });
    }
    if (b && !inCup) {
      if (Math.abs(b.x) <= CP.TW && b.z >= CP.MZ - CP.TL && b.z <= CP.TL && b.y > -1)
        K.cpBallShadow(c, b.x, Math.max(0, b.y), b.z, 0.5 * A.sim.alpha);
      items.push({ z: b.z + CP.R * 0.2, ball: 1 });
    } else if (!A && p.phase === 'aim') {
      K.cpBallShadow(c, 0, CP.br, CP.Z0, 0.5);
      items.push({ z: CP.Z0, idle: 1 });
    }
    items.sort((u, v) => v.z - u.z);
    for (const it of items) {
      if (it.ball) {
        if (!(b.z > CP.TL && b.y < 0)) K.cpBall(c, b.x, b.y, b.z, A.sim.alpha);
        continue;
      }
      if (it.idle) {
        K.cpBall(c, 0, CP.br, CP.Z0);
        continue;
      }
      if (it.sink != null) {
        K.cpSinkDraw(c, it.X, it.z, Math.min(it.sink, K.CPK.end), it.col);
        continue;
      }
      const rim = K.cpCup(c, it.X, it.z, 0, null, true, it.col);
      if (it.made && b) {
        c.save();
        c.beginPath();
        c.ellipse(rim.tx, rim.ty, rim.rx, rim.ry * 1.05, 0, 0, Math.PI * 2);
        c.clip();
        K.cpBall(c, b.x, b.y, b.z);
        c.restore();
      }
    }
    // the finger's flick, drawn on the phone while it moves; an arrow over the ball says where to start
    if (V.phone && V.drag && V.drag.length > 1) {
      const d = V.drag;
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.lineWidth = 1.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(d[0].x, d[0].y);
      for (const q of d) c.lineTo(q.x, q.y);
      c.stroke();
    }
    if (V.phone && V.can && !A && !V.drag) {
      const q = K.cpProj(0, CP.br, CP.Z0),
        y = q[1] - (L.onePhone ? 5 : 9) - 2 * Math.sin(tn / 260);
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath();
      c.moveTo(q[0], y - 6);
      c.lineTo(q[0] - 4, y);
      c.lineTo(q[0] + 4, y);
      c.closePath();
      c.fill();
      V.dirty = 1;
    }
  }
  const balls = (n, big) =>
    `<div class="${big ? 'pgballs' : 'pgb'}">${[0, 1].map(i => `<i class="${i < n ? '' : 'u'}"></i>`).join('')}</div>`;
  /* one little cup for each cup in the rack, the sunk ones faded */
  const rack = (cups, t) =>
    `<span class="pgrack" style="--tc:${HEX[t]}">${Array.from({ length: 10 }, (_, i) => `<i${i < cups ? '' : ' class="u"'}></i>`).join('')}</span>`;
  function side(S, p, V) {
    const left = t => p.cups[t].filter(Boolean).length;
    const team = t =>
      `<div class="pgteam ${p.team === t && p.phase !== 'done' ? 'on' : ''}" style="--tc:${HEX[t]}"><h3><i></i>${TNAME[t]}<em>${left(t)}<small>${left(t) === 1 ? 'cup' : 'cups'} left</small></em></h3>${rack(left(t), t)}${p.T[
        t
      ]
        .map(s => {
          const on = p.shooter === s && p.team === t && p.phase !== 'done';
          return `<div class="pgrow ${on ? 'turn' : ''}" style="--pc:${colOf(S, s)}">${av(S, s)}<div class="n">${nm(S, s)}<small>${on ? 'throwing' : 'sunk ' + (p.by[s] || 0)}</small></div></div>`;
        })
        .join('')}</div>`;
    const mood =
        p.phase !== 'fly'
          ? 'happy'
          : V.anim && !(V.anim.sink >= 0)
            ? 'happy'
            : p.last && p.last.made >= 0
              ? 'cheer'
              : 'pout',
      star = p.phase === 'done' ? null : p.shooter;
    const hint =
      p.phase === 'intro'
        ? 'Setting up the cups...'
        : p.phase === 'fly'
          ? 'Watch the ball...'
          : p.phase === 'done'
            ? 'Good game!'
            : isBot(S, p.shooter)
              ? `${nm(S, p.shooter)} is lining up a throw...`
              : `${nm(S, p.shooter)}, flick the ball on your phone`;
    return `<div class="pgside"><div class="pgban"><div><b>Cup Pong</b><span>Round ${Math.max(1, Math.max(p.rd.A, p.rd.B))} of ${p.max}</span></div>${p.phase === 'aim' && p.dl ? `<span class="pgclock" data-dl="${p.dl}" data-tick="1"></span>` : ''}</div>${team('A')}${team('B')}${star && star !== 'cpu' ? `<div class="pgstar${p.P.length > 4 ? ' small' : ''}" style="--pc:${colOf(S, star)}">${L.fig(star, mood)}</div>` : ''}<div class="pghint">${hint}</div></div>`;
  }
  function tv(el, S) {
    const p = S.pub;
    if (!p || !p.T) return;
    const key = 'cp:' + p.gid;
    if (el.__ck !== key || !el.querySelector('.pgtv')) {
      el.__ck = key;
      L.paint(
        el,
        `<div class="pgtv"><div class="pgworld"><div class="pgstage"></div></div><div class="pgcap"></div><div class="pgpopw"></div><div class="pgsw"></div></div>`,
      );
    }
    const set = (sel, h) => {
      const n = el.querySelector(sel);
      if (n && n.__h !== h) {
        n.__h = h;
        n.innerHTML = h;
      }
    };
    const Lb = p.last,
      sh = p.shooter,
      w9 = () => {
        const q = L.state && L.state.pub,
          v = V9(),
          l = q && q.last;
        return !!(
          L.state &&
          L.state.key === 'tvcup' &&
          q &&
          q.phase === 'fly' &&
          l &&
          l.made >= 0 &&
          v &&
          (v.seen !== l.k || (v.anim && v.anim.sink < 0))
        );
      },
      V9 = () => el.gameView;
    window.GNWAIT = w9; /* the news waits until the ball drops in */
    const cap =
      p.phase === 'done'
        ? `<b>Game over</b>`
        : `<b>${nm(S, sh)}'s throw</b><span>${TNAME[p.team]} · ${p.balls ? p.balls + ' ball' + (p.balls === 1 ? '' : 's') + ' left' : 'last ball'}</span>${balls(p.balls, 1)}`;
    set('.pgcap', cap);
    const wait = w9(),
      flying = p.phase === 'fly' && (wait || !el.gameView || !!el.gameView.anim);
    set(
      '.pgsw',
      side(
        S,
        wait
          ? Object.assign({}, p, {
              cups: Object.assign({}, p.cups, { [other(Lb.team)]: Lb.from }),
              by: Object.assign({}, p.by, { [sh]: Math.max(0, (p.by[sh] || 0) - 1) }),
            })
          : p,
        el.gameView || {},
      ),
    );
    /* lean in toward the cups while the ball is in the air */
    el.querySelector('.pgworld').classList.toggle('near', p.phase === 'fly');
    if (wait || flying) {
      clearTimeout(el.lastText);
      el.lastText = setTimeout(() => {
        if (L.state && L.state.key === 'tvcup' && el.isConnected) tv(el, L.state);
      }, 60);
    }
    let pop = '';
    if (p.rerack && p.phase === 'aim') pop = `<div class="pgpop" data-k="r${p.rerack.k}">RE-RACK!</div>`;
    if (Lb && p.phase === 'fly' && Lb.made >= 0 && !wait)
      pop = `<div class="pgpop" data-k="${Lb.k}" >${Lb.from.filter(Boolean).length === 1 ? 'LAST CUP!' : 'SUNK!'}</div>`;
    if (p.phase === 'aim' && p.bb && Lb) pop = `<div class="pgpop" data-k="bb${Lb.k}">BALLS BACK!</div>`;
    set('.pgpopw', pop);
    const V = mk(el.querySelector('.pgstage'), false);
    V.p = p;
    V.S = S;
    V.dirty = 1;
    el.gameView = V;
  }
  function ph(el, S) {
    const p = S.pub,
      me = L.seat;
    if (!p || !p.T) return;
    if (p.over) {
      const w = p.over.winner,
        won = w === me || (w && w !== 'tie' && p.P.includes(w) && teamOf(p, w) === teamOf(p, me));
      return paint(
        el,
        `<div class="cxwait">${L.fig(me, won ? 'cheer' : 'happy')}<b>${w === 'tie' ? 'A tie!' : won ? 'Your team wins!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    }
    if (!p.P.includes(me)) return paint(el, `<div class="cxwait"><b>Watch the TV</b><span>Cup Pong is on</span></div>`);
    const myT = teamOf(p, me),
      mine = p.shooter === me && p.team === myT && (p.phase === 'aim' || p.phase === 'fly');
    if (!mine) {
      el.__ck = null;
      const left = (
          (p.phase === 'fly' && p.last && p.last.team !== myT && p.last.from) ||
          p.cups[myT]
        ) /* the count waits for the ball */
          .filter(Boolean).length,
        mates = p.T[myT].filter(s => s !== me);
      return paint(
        el,
        `<div class="cxwait">${L.fig(me, 'happy')}<b>${p.phase === 'intro' ? 'Setting up the cups' : `${nm(S, p.shooter)}'s throw`}</b><span>You're on the ${TNAME[myT]}${mates.length ? ' with ' + mates.map(s => nm(S, s)).join(' and ') : ''}. Watch the TV.</span><div class="pgleft">${['A', 'B'].map(t => `<div><b>${TNAME[t]}</b>${rack(t === myT ? left : p.cups[t].filter(Boolean).length, t)}</div>`).join('')}</div></div>`,
      );
    }
    const key = 'cpp:' + p.gid + ':' + p.team + p.rd[p.team];
    if (el.__ck !== key || !el.querySelector('.pgph')) {
      el.__ck = key;
      el.__hk = null;
      L.paint(
        el,
        `<div class="pgph"><h1 class="h">Your throw</h1><div class="pgpst"></div>${L.onePhone ? '<div class="pgpopw pgpp"></div>' : ''}<div class="pginfo"></div><p class="hs">Flick the ball toward a cup. A longer, faster flick goes further.</p></div>`,
      );
    }
    const V = mk(el.querySelector('.pgpst'), true);
    V.p = p;
    V.S = S;
    V.can = p.phase === 'aim';
    V.dirty = 1;
    const inf = el.querySelector('.pginfo'),
      ih = `${balls(p.balls)}<span>${p.balls ? p.balls + ' ball' + (p.balls === 1 ? '' : 's') + ' left' : 'Last ball'} · ${p.cups[other(myT)].filter(Boolean).length} cup${p.cups[other(myT)].filter(Boolean).length === 1 ? '' : 's'} to go</span>`;
    if (inf && inf.__h !== ih) {
      inf.__h = ih;
      inf.innerHTML = ih;
    }
    {
      /* the pad fills the phone on your throw, so it says the big words itself */ const Lb = p.last,
        w = el.querySelector('.pgpp'),
        fl = Lb && p.phase === 'fly' && Lb.made >= 0;
      clearTimeout(el.startTimer);
      const say = h => {
        if (w && w.isConnected && w.__h !== h) {
          w.__h = h;
          w.innerHTML = h;
        }
      };
      if (fl) {
        const go = () => {
          if (V.seen === Lb.k && !(V.anim && V.anim.sink < 0))
            say(`<div class="pgpop">${Lb.from.filter(Boolean).length === 1 ? 'LAST CUP!' : 'SUNK!'}</div>`);
          else el.startTimer = setTimeout(go, 60);
        };
        go();
      } else
        say(
          p.phase === 'aim' && p.bb && Lb
            ? '<div class="pgpop">BALLS BACK!</div>'
            : p.phase === 'aim' && p.rerack
              ? '<div class="pgpop">RE-RACK!</div>'
              : '',
        );
    }
  }
  L.game('tvcup', { title: 'Cup Pong', hideHost: true, noBubble: true, noLeadBan: true, tv, ph });
})();
