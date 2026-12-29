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
function cupCamera(material) {
  CP.Dc = -material.Zc;
  CP.Hc = material.Hc;
  CP.th = material.th;
  CP.ct = Math.cos(material.th);
  CP.st = Math.sin(material.th);
  CP.F = material.F;
  CP.cy = material.cy0 - CP.SH;
  CP.kcap = material === CP.cams.std ? 1.12 : 9;
}
function cupCameraMix(rep, material, u) {
  const m = k => rep[k] + (material[k] - rep[k]) * u;
  return { Zc: m('Zc'), Hc: m('Hc'), th: m('th'), F: m('F'), cy0: m('cy0') };
}
function cupSetHeight(height) {
  CP.H = height;
  CP.SH = Math.max(0, 178 - height);
  cupCamera(CP.cams.std);
  CP.kN = cupProject(0, 0, CP.Z0)[2];
  const P = cupRackPositions(10);
  CP.ZC = P.reduce((t, q) => t + q[1], 0) / P.length;
}
function cupGameView() {
  cupCamera(CP.cams.std);
}
/* each player picks a cup colour; it is stored in the game so both phones agree. */
const CUP_COLORS = {
  b: ['Blue', '#1C3BA7'],
  r: ['Red', '#CC0B09'],
  k: ['Black', '#3A3A3A'],
  p: ['Pink', '#E8559A'],
  v: ['Purple', '#7A3BD6'],
  g: ['Green', '#1E9E4A'],
  o: ['Orange', '#F07A1A'],
  y: ['Yellow', '#F2C21A'],
};
function cupColor(p, game) {
  game = game || cur();
  const k = game && game.col && game.col[p];
  if (CUP_COLORS[k]) return k;
  let kr = p === 'p2';
  attempt(() => {
    if (typeof wantsPink === 'function') {
      const a = wantsPink('p1'),
        b = wantsPink('p2');
      if (a || b) kr = wantsPink(p);
    }
  });
  return kr ? 'p' : 'b';
}
function cupProject(X, Y, Z) {
  const dz = Z + CP.Dc,
    dy = Y - CP.Hc,
    dep = dz * CP.ct - dy * CP.st,
    up = dy * CP.ct + dz * CP.st,
    k = CP.F / dep;
  return [50 + X * k, CP.cy - up * k, k];
}
const cupScaleAt = (Z, Y) => CP.F / ((Z + CP.Dc) * CP.ct - ((Y || 0) - CP.Hc) * CP.st);
/* rack layouts, rims touching (2R apart, rows 2R*sin60 apart), back row near the far edge */
const cupPositions = {};
function cupRackPositions(n) {
  if (cupPositions[n]) return cupPositions[n].map(q => q.slice());
  const out = [],
    S = CP.S,
    RZ = S * 0.866,
    ZB = CP.ZB,
    tri = rows => {
      let z = ZB;
      rows.forEach(row => {
        for (let i = 0; i < row; i++) out.push([(i - (row - 1) / 2) * S, z]);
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
  cupPositions[n] = out;
  return out.map(q => q.slice());
}
const cupLeft = a => (a || []).filter(Boolean).length;
const cupRack = () => [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
/* otherwise cups stay where they are */
function cupRerack(after) {
  const left = cupLeft(after),
    count = after.length;
  for (const k of [6, 3]) if (left === k && count > k) return Array(k).fill(1);
  return after;
}
const cupSeen = new Set();
function cupSeenLoad(id) {
  attempt(() => {
    const s = JSON.parse(Saved.get('gn-cup-seen-' + id) || '[]');
    s.forEach(x => cupSeen.add(x));
  });
}
function cupSeenAdd(gid, sid) {
  cupSeen.add(sid);
  attempt(() => {
    const k = 'gn-cup-seen-' + gid,
      s = JSON.parse(Saved.get(k) || '[]');
    s.push(sid);
    Saved.set(k, JSON.stringify(s.slice(-16)));
  });
}
/* the throw: a = X where it comes down at depth d. Deterministic fixed substeps, so both phones see the same arc.
   v>=4: high arc, 0.8-0.9s flight, one bounce and a quick roll-out. Older shots keep their flatter arc. */
function simulateCupThrow(cups, throwX, d, toolLevel) {
  const P = cupRackPositions(cups.length),
    nv = (toolLevel || 0) >= 4,
    n7 = (toolLevel || 0) >= 8,
    n9 = (toolLevel || 0) >= 9,
    CH = n7 ? CP.CH : (toolLevel || 0) >= 6 ? 12 : (toolLevel || 0) >= 5 ? 16 : 13,
    grav = n9 ? 530 : n7 ? CP.g : nv ? 400 : 330,
    T = n9
      ? 0.617 + Math.max(0, d - CP.Z0) / 420
      : n7
        ? 0.74 + Math.max(0, d - CP.Z0) / 420
        : nv
          ? 0.72 + Math.max(0, d - CP.Z0) / 1400
          : 0.5 + Math.max(0, d - CP.Z0) / 900,
    Y0 = CP.br,
    b = { x: 0, y: Y0, z: CP.Z0, vx: throwX / T, vy: (CH - Y0 + 0.5 * grav * T * T) / T, vz: (d - CP.Z0) / T };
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
      const ball = this.b,
        players = this.P,
        cupHeight = this.CH;
      if (this.made >= 0) {
        this.inT += h;
        const k = Math.min(1, this.inT / 0.15),
          [cx, cz] = players[this.made];
        ball.x = this.in0.x + (cx - this.in0.x) * k;
        ball.z = this.in0.z + (cz - this.in0.z) * k;
        ball.y = cupHeight - (cupHeight - 3.4) * k * k;
        if (k >= 1) this.done = true;
        return;
      }
      const py = ball.y;
      this.t += h;
      ball.vy -= grav * h;
      ball.x += ball.vx * h;
      ball.y += ball.vy * h;
      ball.z += ball.vz * h;
      if (!this.cross && py >= cupHeight && ball.y < cupHeight && ball.vy < 0) this.cross = { x: ball.x, z: ball.z };
      for (let i = 0; i < players.length; i++) {
        if (!this.cups[i]) continue;
        const [cx, cz] = players[i],
          dx = ball.x - cx,
          dz = ball.z - cz,
          dist = Math.hypot(dx, dz);
        if (py >= cupHeight && ball.y < cupHeight && ball.vy < 0 && dist < CP.R + CP.br) {
          if (dist < CP.R) {
            this.made = i;
            this.in0 = { x: ball.x, z: ball.z };
            ball.y = cupHeight;
            return;
          }
          const nx = dist ? dx / dist : 1,
            nz = dist ? dz / dist : 0;
          const vn = ball.vx * nx + ball.vz * nz;
          if (vn < 0) {
            ball.vx -= 1.5 * vn * nx;
            ball.vz -= 1.5 * vn * nz;
          }
          ball.vx += nx * 30;
          ball.vz += nz * 30;
          ball.vx *= 0.75;
          ball.vz *= 0.6;
          ball.vy = Math.abs(ball.vy) * (n9 ? 0.65 : 0.45);
          ball.y = cupHeight;
          this.rims++;
          continue;
        }
        if (ball.y < cupHeight && ball.y > -1) {
          const rr = CP.rb + ((CP.R - CP.rb) * Math.max(0, ball.y)) / cupHeight + CP.br;
          if (dist < rr && dist > CP.R - 1) {
            const nx = dx / dist,
              nz = dz / dist;
            ball.x = cx + nx * rr;
            ball.z = cz + nz * rr;
            const vn = ball.vx * nx + ball.vz * nz;
            if (vn < 0) {
              ball.vx -= 1.5 * vn * nx;
              ball.vz -= 1.5 * vn * nz;
            }
          }
        }
      }
      const onT = Math.abs(ball.x) <= CP.TW && ball.z >= CP.ZN && ball.z <= CP.TL;
      if (onT && ball.y < CP.br && py >= CP.br - 0.01) {
        ball.y = CP.br;
        if (this.land < 0) this.land = this.t;
        if (ball.vy < -35) {
          ball.vy = -ball.vy * (this.nv ? 0.42 : 0.5);
          this.bounces++;
        } else ball.vy = 0;
        ball.vx *= 0.92;
        ball.vz *= 0.92;
      }
      if (onT && ball.y <= CP.br + 0.01 && ball.vy === 0) {
        ball.y = CP.br;
        const f = this.nv ? 0.9 : 1.6;
        ball.vx *= 1 - f * h;
        ball.vz *= 1 - f * h;
        if (!this.nv && Math.hypot(ball.vx, ball.vz) < 12) this.done = true;
      }
      if (this.nv && this.land >= 0) {
        const a = this.t - this.land,
          a0 = toolLevel >= 5 ? 0.42 : 0.55,
          a1 = toolLevel >= 5 ? 0.18 : 0.25;
        if (a > a0) {
          this.alpha = Math.max(0, 1 - (a - a0) / a1);
          if (this.alpha <= 0) this.done = true;
        }
      }
      if (ball.y < -40 || this.t > 3.2) this.done = true;
    },
  };
}
/*
 * the swipe: direction aims (the ball comes down on the screen ray the finger drew), length plus
 * release speed set the distance
 */
function cupAim(path) {
  if (!path || path.length < 2) return null;
  const a = path[0],
    z = path[path.length - 1],
    height = CP.H,
    dy = a.y - z.y;
  let dx = z.x - a.x;
  if (dy <= 0.05 * height) return null;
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
    speed = ((Math.hypot(ze.x - q.x, ze.y - q.y) / dt) * 1000) / height;
  const P = (Math.hypot(dx, dy) / height) * (0.9 + 0.1 * Math.min(1, speed / 0.5)) + 0.08 * Math.min(speed, 4),
    Z = Math.max(CP.Z0 + 12, Math.min(CP.TL + 16, CP.ZC + (P - CP.P0) * CP.GAIN));
  const b = cupProject(0, CP.br, CP.Z0),
    sy = cupProject(0, CP.CH, Z)[1],
    k = cupScaleAt(Z, CP.CH),
    sx = b[0] + (dx / dy) * (b[1] - sy);
  return { X: Math.max(-60, Math.min(60, (sx - 50) / k)), Z, P, sp: speed };
}
/*
 * a few px of finger error is a whole row in perspective: depth eases toward the live cups, the
 * landing is drawn a little toward the nearest cup
 */
function assistCupThrow(cups, X, Z) {
  const P = cupRackPositions(cups.length),
    live = P.filter((_, i) => cups[i]);
  if (!live.length) return { X, Z };
  const zc = live.reduce((t, q) => t + q[1], 0) / live.length,
    e = Z - zc,
    E = 12,
    kc = 0.88;
  Z = zc + (Math.abs(e) < E ? e * kc : Math.sign(e) * (E * kc + Math.abs(e) - E));
  let best = null,
    nearest = 1e9;
  for (const q of live) {
    const distance = Math.hypot(q[0] - X, (q[1] - Z) * 0.8);
    if (distance < nearest) {
      nearest = distance;
      best = q;
    }
  }
  if (best && nearest < 9) {
    const m = 0.12 * (1 - nearest / 9) + 0.015;
    X += (best[0] - X) * m;
    Z += (best[1] - Z) * m;
  }
  return { X, Z };
}
let cupHintState = null;
const cupHintOn = () => {
  if (cupHintState == null) {
    cupHintState = Saved.get('gn-hint-cup') !== '1';
  }
  return cupHintState;
};
const cupHintDone = () => {
  if (cupHintState === false) return;
  cupHintState = false;
  Saved.set('gn-hint-cup', '1');
};
