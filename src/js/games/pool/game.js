/* POOL */
const PL = { W: 100, H: 190, L: 6, R: 94, T: 6, B: 184, r: 2.6 };
const POCKETS = [
  [6, 6, 5],
  [94, 6, 5],
  [4.8, 95, 4.4],
  [95.2, 95, 4.4],
  [6, 184, 5],
  [94, 184, 5],
];
const BCOL = {
  1: '#F2C200',
  2: '#1F4FD8',
  3: '#E02A2A',
  4: '#6A2BC4',
  5: '#FF7A00',
  6: '#0E9F4E',
  7: '#8A1C1C',
  8: '#111114',
};
const bcol = n => BCOL[n > 8 ? n - 8 : n];
const ptype = n => (n < 8 ? 'solid' : 'stripe');
let PTX = 14,
  PTY = 7;
const PKITCH = 145;
/*
 * The 128x204 design (table + side gutters) is centered in a world sized to the real free space, so
 * the scene fills the screen edge to edge.
 */
const poolDim = { W: 128, H: 204, dx: 0, dy: 0 };
function poolSize(aw, ah) {
  poolDim.big = false;
  poolDim.sx = 121;
  poolDim.sy = 104;
  poolDim.sr = 5.6;
  if ((ah * 118) / aw >= 234) {
    const k = aw / 118;
    poolDim.big = true;
    poolDim.W = 118;
    poolDim.H = +(ah / k).toFixed(3);
    poolDim.dx = 0;
    poolDim.pl = true;
    poolDim.dy = 22 + Math.min(10, (poolDim.H - 234) * 0.4);
    poolDim.sx = 105;
    poolDim.sy = 207;
    poolDim.sr = 7;
    return;
  }
  const k = Math.min(aw / 128, ah / 204);
  poolDim.W = +(aw / k).toFixed(3);
  poolDim.H = +(ah / k).toFixed(3);
  poolDim.dx = (poolDim.W - 128) / 2;
  const sl = poolDim.H - 204;
  poolDim.pl = sl >= 32;
  poolDim.dy = poolDim.pl ? Math.max(24, sl * 0.62) : sl / 2;
}
function poolFreeH(host) {
  const wrap = host.closest('.wrap'),
    v = host.parentNode;
  let after = 0,
    gap = parseFloat(getComputedStyle(v).rowGap) || 0;
  for (let n = host.nextElementSibling; n; n = n.nextElementSibling) {
    if (getComputedStyle(n).position === 'fixed') continue;
    after += n.offsetHeight + gap;
  }
  const pb =
    (wrap ? parseFloat(getComputedStyle(wrap).paddingBottom) || 0 : 0) +
    (parseFloat(getComputedStyle(host).marginBottom) || 0);
  const vh = Math.min(
    window.innerHeight,
    (window.visualViewport && window.visualViewport.height) || window.innerHeight,
  );
  return Math.floor(vh - host.getBoundingClientRect().top - after - pb - 1);
}
function poolRack() {
  const r = PL.r,
    slots = [];
  for (let k = 0; k < 5; k++) for (let i = 0; i <= k; i++) slots.push([50 + (i - k / 2) * 2.04 * r, 55 - k * 1.78 * r]);
  const sol = shuffle([1, 2, 3, 4, 5, 6, 7]),
    str = shuffle([9, 10, 11, 12, 13, 14, 15]),
    ord = Array(15);
  ord[4] = 8;
  ord[10] = sol.pop();
  ord[14] = str.pop();
  const rest = shuffle([...sol, ...str]);
  for (let i = 0; i < 15; i++) if (ord[i] == null) ord[i] = rest.pop();
  return [
    { n: 0, x: 50, y: 145, in: 0 },
    ...ord.map((n, i) => ({ n, x: +slots[i][0].toFixed(2), y: +slots[i][1].toFixed(2), in: 0 })),
  ];
}
/*
 * physics: fixed 120 steps/s (4 micro steps each), accumulated from elapsed time, interpolated
 * drawing. Deterministic: no Math.random, no hypot, same step order everywhere, so a replay follows
 * the same path.
 */
const PH = { h: 1 / 120, n: 4, K: 1.75, C: 10, E: 0.93, W: 0.76, STOP: 0.3 };
PH.hs = PH.h / PH.n;
PH.F = Math.exp(-PH.K * PH.hs);
/* sp=[x,y] english from the spin disc (x side, y<0 follow, y>0 draw). Missing sp = no spin, same as old shots. */
function poolSim(balls, ang, pow, sp) {
  const b = balls.map(o => ({ n: o.n, x: o.x, y: o.y, px: o.x, py: o.y, vx: 0, vy: 0, in: !!o.in }));
  const cue = b.find(o => o.n === 0),
    sp0 = 35 + pow * 385;
  cue.vx = Math.cos(ang) * sp0;
  cue.vy = Math.sin(ang) * sp0;
  const sx = (sp && +sp[0]) || 0,
    sy = (sp && +sp[1]) || 0,
    dx0 = Math.cos(ang),
    dy0 = Math.sin(ang),
    D = 2 * PL.r,
    D2 = D * D;
  let eng = sx,
    cush = 0;
  const S = {
    b,
    first: null,
    pk: [],
    drops: [],
    t: 0,
    acc: 0,
    alpha: 1,
    done: false,
    steps: 0,
    step(dt) {
      if (this.done) return;
      this.acc += dt;
      let n = 0;
      while (this.acc >= PH.h && !this.done && n < 8) {
        this.acc -= PH.h;
        this.sub();
        n++;
      }
      if (this.acc > PH.h) this.acc = PH.h;
      this.alpha = this.done ? 1 : this.acc / PH.h;
    },
    sub() {
      for (const o of b) {
        o.px = o.x;
        o.py = o.y;
      }
      let moving = false;
      for (let k = 0; k < PH.n; k++) moving = this.micro();
      this.steps++;
      this.t += PH.h;
      if (!moving || this.steps > 1440) {
        this.done = true;
        this.alpha = 1;
        for (const o of b) {
          o.vx = o.vy = 0;
          o.px = o.x;
          o.py = o.y;
        }
      }
    },
    micro() {
      const hs = PH.hs;
      let moving = false;
      for (const o of b) {
        if (o.in) continue;
        o.x += o.vx * hs;
        o.y += o.vy * hs;
        let v = Math.sqrt(o.vx * o.vx + o.vy * o.vy);
        if (v > 0) {
          const nv = Math.max(0, v * PH.F - PH.C * hs);
          const k = nv / v;
          o.vx *= k;
          o.vy *= k;
          v = nv;
        }
        let got = false,
          jaw = false;
        for (const [px, py, pr] of POCKETS) {
          const ddx = o.x - px,
            ddy = o.y - py,
            q = ddx * ddx + ddy * ddy;
          if (q < pr * pr) {
            this.drops.push({ n: o.n, x: o.x, y: o.y, px, py });
            o.in = true;
            o.vx = o.vy = 0;
            this.pk.push(o.n);
            got = true;
            break;
          }
          const z = pr + 3.4;
          if (q < z * z) jaw = true;
        }
        if (got) continue;
        if (!jaw) {
          let hx = 0,
            hy = 0;
          if (o.x < PL.L + PL.r) {
            o.x = PL.L + PL.r;
            if (o.vx < 0) o.vx = -o.vx * PH.W;
            hx = 1;
          } else if (o.x > PL.R - PL.r) {
            o.x = PL.R - PL.r;
            if (o.vx > 0) o.vx = -o.vx * PH.W;
            hx = -1;
          }
          if (o.y < PL.T + PL.r) {
            o.y = PL.T + PL.r;
            if (o.vy < 0) o.vy = -o.vy * PH.W;
            hy = 1;
          } else if (o.y > PL.B - PL.r) {
            o.y = PL.B - PL.r;
            if (o.vy > 0) o.vy = -o.vy * PH.W;
            hy = -1;
          }
          if (o.n === 0 && eng && (hx || hy) && cush < 3) {
            cush++;
            const k = eng * 0.32 * v;
            if (hx) o.vy += k * hx;
            else o.vx -= k * hy;
            eng *= 0.55;
          }
        } else if (o.x < 1.5 || o.x > 98.5 || o.y < 1.5 || o.y > 188.5) {
          this.drops.push({ n: o.n, x: o.x, y: o.y, px: o.x, py: o.y });
          o.in = true;
          o.vx = o.vy = 0;
          this.pk.push(o.n);
          continue;
        }
        if (v <= PH.STOP) {
          o.vx = o.vy = 0;
        }
      }
      for (let pass = 0; pass < 2; pass++)
        for (let i = 0; i < b.length; i++) {
          const a = b[i];
          if (a.in) continue;
          for (let j = i + 1; j < b.length; j++) {
            const c = b[j];
            if (c.in) continue;
            let dx = c.x - a.x,
              dy = c.y - a.y,
              d2 = dx * dx + dy * dy;
            if (d2 >= D2) continue;
            let d = Math.sqrt(d2);
            if (d < 1e-6) {
              dx = 1;
              dy = 0;
              d = 1;
            }
            const nx = dx / d,
              ny = dy / d,
              ov = (D - d) / 2 + 0.001;
            a.x -= nx * ov;
            a.y -= ny * ov;
            c.x += nx * ov;
            c.y += ny * ov;
            const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
            if (rv < 0) {
              const isCue = a.n === 0 || c.n === 0,
                pre = isCue && this.first == null ? Math.sqrt(cue.vx * cue.vx + cue.vy * cue.vy) : 0;
              const jn = (-(1 + PH.E) * rv) / 2;
              a.vx -= jn * nx;
              a.vy -= jn * ny;
              c.vx += jn * nx;
              c.vy += jn * ny;
              if (this.first == null && isCue) {
                this.first = a.n === 0 ? c.n : a.n;
                if (sy) {
                  const k = -sy * 0.6 * pre;
                  cue.vx += dx0 * k;
                  cue.vy += dy0 * k;
                }
              }
            }
          }
        }
      for (const o of b)
        if (!o.in && (o.vx !== 0 || o.vy !== 0)) {
          moving = true;
          break;
        }
      return moving;
    },
  };
  return S;
}
function poolResolve(g, s, from) {
  const G0 = { p1: null, p2: null, ...(g.groups || {}) },
    myG = G0[me];
  const leftOf = (grp, arr) => arr.filter(o => o.n && o.n !== 8 && !o.in && ptype(o.n) === grp).length;
  const pk = s.pk,
    scratch = pk.includes(0),
    eight = pk.includes(8),
    objs = pk.filter(n => n && n !== 8);
  let foul = scratch || s.first == null;
  if (!foul && myG) {
    if (s.first === 8) {
      if (leftOf(myG, from) > 0) foul = true;
    } else if (ptype(s.first) !== myG) foul = true;
  }
  if (!foul && !myG && s.first === 8) foul = true;
  const groups = { ...G0 };
  if (!myG && objs.length && !foul) {
    groups[me] = ptype(objs[0]);
    groups[other(me)] = groups[me] === 'solid' ? 'stripe' : 'solid';
  }
  const balls = s.b.map(o => ({ n: o.n, x: +o.x.toFixed(2), y: +o.y.toFixed(2), in: o.in ? 1 : 0 }));
  if (scratch && !eight) {
    const cue = balls.find(o => o.n === 0);
    cue.in = 0;
    cue.x = 50;
    let y = 145;
    while (y < PL.B - PL.r && balls.some(o => o.n && !o.in && Math.hypot(o.x - 50, o.y - y) < 2 * PL.r + 0.3))
      y += 2 * PL.r + 0.6;
    cue.y = Math.min(y, PL.B - PL.r);
  }
  const patch = { balls, groups, hand: false };
  if (eight) {
    const ok = myG && leftOf(myG, from) === 0 && !scratch;
    patch.status = 'done';
    patch.winner = ok ? me : other(me);
    patch.msg = ok ? `${nameOf(me)} sank the 8 ball` : `${nameOf(me)} sank the 8 ball too early`;
    return patch;
  }
  const mine = groups[me] ? objs.some(n => ptype(n) === groups[me]) : objs.length > 0,
    keep = !foul && mine;
  patch.turn = keep ? me : other(me);
  patch.hand = foul;
  patch.msg = scratch
    ? `${nameOf(me)} scratched. Ball in hand`
    : foul
      ? `Foul by ${nameOf(me)}. Ball in hand`
      : keep
        ? `${nameOf(me)} sank one and shoots again`
        : objs.length
          ? `${nameOf(me)} sank the wrong ball`
          : `${nameOf(me)} missed`;
  return patch;
}
function wk88Drop(st, d, g, now) {
  if (!g) return;
  const by = g.turn,
    mine = by === me,
    grp = g.groups && g.groups[by],
    k = st.sim;
  let t = '',
    ok = false;
  if (d.n === 0) t = 'Cue ball in!';
  else if (d.n === 8) {
    const left = grp ? st.balls.filter(o => o.n && o.n !== 8 && !o.in && ptype(o.n) === grp).length : 9;
    ok = !!grp && !left;
    t = ok ? 'The 8 is in!' : 'Too early!';
  } else {
    ok = !grp || ptype(d.n) === grp;
    if (ok) {
      k.__w = (k.__w || 0) + 1;
      t = k.__w === 1 ? (mine ? 'Nice shot!' : 'It’s in!') : k.__w === 2 ? 'Two in one!' : k.__w + ' in one!';
    } else t = 'Wrong ball';
  }
  st.w88 = {
    t,
    ok,
    x: Math.max(26, Math.min(74, d.px)),
    y: Math.max(20, Math.min(168, d.py + (d.py < 95 ? 14 : -12))),
    px: d.px,
    py: d.py,
    t0: now,
    c: bcol(d.n) || '#fff',
  };
  if (ok && mine)
    try {
      gnFx('pop', { vol: 0.6, pitch: 1 + 0.12 * (k.__w || 1) });
    } catch (e) {
      report(e);
    }
}
function wk88Draw(c, st, now) {
  const w = st.w88;
  if (!w) return;
  const a = (now - w.t0) / 1000;
  if (a > 1.7) {
    st.w88 = null;
    return;
  }
  let rm = false;
  try {
    rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  } catch (e) {
    report(e);
  }
  c.save();
  if (w.ok && a < 0.75 && !rm) {
    const e = 1 - (1 - a / 0.75) * (1 - a / 0.75);
    c.globalAlpha = 1 - a / 0.75;
    c.strokeStyle = '#fff';
    c.lineWidth = 0.9;
    c.beginPath();
    c.arc(w.px, w.py, 5 + e * 7, 0, 7);
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const q = i * 0.5236 + 0.2,
        R = 5 + e * (12 + (i % 3) * 4);
      c.fillStyle = i % 3 ? (i % 3 > 1 ? '#FFB3D3' : '#fff') : w.c;
      c.beginPath();
      c.arc(w.px + Math.cos(q) * R, w.py + Math.sin(q) * R + e * e * 3, 1.25 * (1 - e * 0.6), 0, 7);
      c.fill();
    }
  }
  const p = Math.min(1, a / 0.22),
    s = rm ? 1 : p < 1 ? 0.5 + 0.5 * p + Math.sin(p * Math.PI) * 0.25 : 1;
  c.globalAlpha = Math.min(1, (1.7 - a) / 0.35);
  c.translate(w.x, w.y - (rm ? 0 : Math.min(3, a * 3)));
  c.scale(s, s);
  c.font = '700 9px Fredoka,"Baloo 2",Nunito,sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.strokeStyle = w.ok ? '#B3165F' : '#2A2D3A';
  c.lineWidth = 2.4;
  c.strokeText(w.t, 0, 0);
  c.fillStyle = '#fff';
  c.fillText(w.t, 0, 0);
  c.restore();
}
function drawPoolBall(c, x, y, n, r, shadow) {
  r = r || PL.r;
  if (shadow !== false) {
    const sh = c.createRadialGradient(x + r * 0.45, y + r * 0.6, 0, x + r * 0.45, y + r * 0.6, r * 1.25);
    sh.addColorStop(0, 'rgba(0,0,0,.42)');
    sh.addColorStop(0.7, 'rgba(0,0,0,.18)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sh;
    c.beginPath();
    c.arc(x + r * 0.45, y + r * 0.6, r * 1.25, 0, Math.PI * 2);
    c.fill();
  }
  if (n > 8) {
    circ(c, x, y, r, '#FBF7EE');
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = bcol(n);
    c.beginPath();
    c.moveTo(x - r, y - r * 0.52);
    c.quadraticCurveTo(x, y - r * 0.66, x + r, y - r * 0.52);
    c.lineTo(x + r, y + r * 0.52);
    c.quadraticCurveTo(x, y + r * 0.66, x - r, y + r * 0.52);
    c.closePath();
    c.fill();
    c.restore();
  } else circ(c, x, y, r, n === 0 ? '#FBF7EE' : bcol(n));
  if (n > 0) {
    circ(c, x, y, r * 0.48, '#FFFFFF');
    c.fillStyle = '#111';
    c.font = `900 ${(r * 0.6).toFixed(2)}px Nunito,sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(n), x, y + r * 0.04);
    c.textBaseline = 'alphabetic';
    c.textAlign = 'left';
  }
  const gl = c.createRadialGradient(x - r * 0.38, y - r * 0.42, 0, x, y, r);
  gl.addColorStop(0, 'rgba(255,255,255,.75)');
  gl.addColorStop(0.22, 'rgba(255,255,255,.12)');
  gl.addColorStop(0.6, 'rgba(0,0,0,0)');
  gl.addColorStop(1, 'rgba(0,0,0,.34)');
  c.fillStyle = gl;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  circ(c, x - r * 0.36, y - r * 0.42, r * 0.16, 'rgba(255,255,255,.9)');
}
/*
 * Ball sprites (with cast shadow) drawn once per scale; per frame each ball is one drawImage. Cell =
 * 4r x 4r around the ball center.
 */
function poolBallSprites(scale) {
  const r = PL.r,
    cell = 4 * r,
    cv = document.createElement('canvas');
  cv.width = Math.ceil(16 * cell * scale);
  cv.height = Math.ceil(cell * scale);
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  for (let n = 0; n < 16; n++) drawPoolBall(c, n * cell + cell / 2, cell / 2, n, r, true);
  return { cv, cell };
}
/* Table art (rails, felt, plates, pockets) is drawn once into an offscreen canvas. */
function poolTableArt(scale) {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(100 * scale);
  cv.height = Math.ceil(190 * scale);
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wood = c.createLinearGradient(0, 0, 100, 0);
  wood.addColorStop(0, '#4A1E10');
  wood.addColorStop(0.04, '#7B3520');
  wood.addColorStop(0.5, '#8A3F25');
  wood.addColorStop(0.96, '#7B3520');
  wood.addColorStop(1, '#4A1E10');
  c.fillStyle = wood;
  rrect(c, 0, 0, 100, 190, 5.5);
  c.fill();
  c.save();
  rrect(c, 0, 0, 100, 190, 5.5);
  c.clip();
  for (let i = 0; i < 140; i++) {
    const vert = i % 2 === 0,
      a = 0.05 + R() * 0.1;
    c.strokeStyle = R() < 0.5 ? `rgba(40,10,4,${a})` : `rgba(190,110,70,${a * 0.8})`;
    c.lineWidth = 0.12 + R() * 0.35;
    c.beginPath();
    if (vert) {
      const x = R() * 100,
        w = R() * 1.4;
      c.moveTo(x, 0);
      for (let y = 0; y <= 190; y += 10) c.lineTo(x + Math.sin(y * 0.05 + i) * w, y);
    } else {
      const y = R() * 190,
        w = R() * 1.1;
      c.moveTo(0, y);
      for (let x = 0; x <= 100; x += 10) c.lineTo(x, y + Math.sin(x * 0.08 + i) * w);
    }
    c.stroke();
  }
  const sheen = c.createLinearGradient(0, 0, 0, 190);
  sheen.addColorStop(0, 'rgba(255,255,255,.08)');
  sheen.addColorStop(0.5, 'rgba(0,0,0,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,.12)');
  c.fillStyle = sheen;
  c.fillRect(0, 0, 100, 190);
  c.restore();
  c.strokeStyle = 'rgba(0,0,0,.5)';
  c.lineWidth = 0.5;
  rrect(c, 0.25, 0.25, 99.5, 189.5, 5.4);
  c.stroke();
  /* cushions */
  c.fillStyle = '#14706F';
  c.fillRect(PL.L - 2.4, PL.T - 2.4, PL.R - PL.L + 4.8, PL.B - PL.T + 4.8);
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.fillRect(PL.L - 2.4, PL.T - 2.4, PL.R - PL.L + 4.8, 0.5);
  c.fillRect(PL.L - 2.4, PL.T - 2.4, 0.5, PL.B - PL.T + 4.8);
  const felt = c.createRadialGradient(50, 95, 8, 50, 95, 112);
  felt.addColorStop(0, '#2CA5A2');
  felt.addColorStop(0.65, '#22918F');
  felt.addColorStop(1, '#16716F');
  c.fillStyle = felt;
  c.fillRect(PL.L, PL.T, PL.R - PL.L, PL.B - PL.T);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.04)';
    c.fillRect(PL.L + R() * (PL.R - PL.L), PL.T + R() * (PL.B - PL.T), 0.35, 0.35);
  }
  c.fillStyle = 'rgba(0,0,0,.18)';
  c.fillRect(PL.L, PL.T, PL.R - PL.L, 0.9);
  c.fillRect(PL.L, PL.T, 0.9, PL.B - PL.T);
  c.fillStyle = 'rgba(255,255,255,.08)';
  c.fillRect(PL.L, PL.B - 0.6, PL.R - PL.L, 0.6);
  c.fillRect(PL.R - 0.6, PL.T, 0.6, PL.B - PL.T);
  c.strokeStyle = 'rgba(255,255,255,.16)';
  c.lineWidth = 0.3;
  c.beginPath();
  c.moveTo(PL.L, PKITCH);
  c.lineTo(PL.R, PKITCH);
  c.stroke();
  circ(c, 50, 55, 0.45, 'rgba(255,255,255,.22)');
  circ(c, 50, PKITCH, 0.45, 'rgba(255,255,255,.22)');
  /* beveled cushions between pockets, cut at the jaws like a real table */
  const cush = (pts, ax, ay, bx, by) => {
    const g2 = c.createLinearGradient(ax, ay, bx, by);
    g2.addColorStop(0, '#0F5E5C');
    g2.addColorStop(0.55, '#1F8C89');
    g2.addColorStop(1, '#2FB1AD');
    c.fillStyle = g2;
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(180,255,250,.35)';
    c.lineWidth = 0.25;
    c.beginPath();
    c.moveTo(pts[6], pts[7]);
    c.lineTo(pts[4], pts[5]);
    c.stroke();
  };
  {
    const o = 2.4,
      L = PL.L,
      Rr = PL.R,
      T = PL.T,
      B = PL.B;
    cush([10.5, T - o, 89.5, T - o, 87.5, T, 12.5, T], 0, T - o, 0, T);
    cush([10.5, B + o, 89.5, B + o, 87.5, B, 12.5, B], 0, B + o, 0, B);
    cush([L - o, 10.5, L - o, 89.5, L, 88, L, 12.5], L - o, 0, L, 0);
    cush([L - o, 100.5, L - o, 179.5, L, 177.5, L, 102], L - o, 0, L, 0);
    cush([Rr + o, 10.5, Rr + o, 89.5, Rr, 88, Rr, 12.5], Rr + o, 0, Rr, 0);
    cush([Rr + o, 100.5, Rr + o, 179.5, Rr, 177.5, Rr, 102], Rr + o, 0, Rr, 0);
    c.strokeStyle = 'rgba(255,210,170,.22)';
    c.lineWidth = 0.35;
    rrect(c, 1.2, 1.2, 97.6, 187.6, 4.6);
    c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)';
    c.lineWidth = 0.4;
    c.strokeRect(L - o - 0.2, T - o - 0.2, Rr - L + 2 * o + 0.4, B - T + 2 * o + 0.4);
    [
      [50, 48],
      [50, 142],
    ].forEach(([lx, ly]) => {
      const lg = c.createRadialGradient(lx, ly, 0, lx, ly, 40);
      lg.addColorStop(0, 'rgba(255,255,255,.06)');
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = lg;
      c.fillRect(L, T, Rr - L, B - T);
    });
  }
  /* diamond sights */
  const dia = (x, y) => {
    c.fillStyle = '#F5ECD6';
    c.beginPath();
    c.moveTo(x, y - 0.75);
    c.lineTo(x + 0.5, y);
    c.lineTo(x, y + 0.75);
    c.lineTo(x - 0.5, y);
    c.closePath();
    c.fill();
  };
  [25, 37.5, 50, 62.5, 75].forEach(x => {
    if (x === 37.5 || x === 62.5) return;
    dia(x, 2.4);
    dia(x, 187.6);
  });
  [26, 48, 70, 120, 142, 164].forEach(y => {
    dia(2.3, y);
    dia(97.7, y);
  });
  /* metal plates + pockets */
  for (const [px, py, pr] of POCKETS) {
    const side = py === 95,
      w = side ? 2 * pr + 2.4 : 2 * pr + 4,
      h = side ? 2 * pr + 4.6 : 2 * pr + 4,
      x = px - w / 2 + (side ? (px < 50 ? -1.2 : 1.2) : px < 50 ? -1 : 1),
      y = py - h / 2 + (side ? 0 : py < 95 ? -1 : 1);
    const m = c.createLinearGradient(x, y, x + w, y + h);
    m.addColorStop(0, '#FBF3DF');
    m.addColorStop(0.45, '#E3D3AE');
    m.addColorStop(0.55, '#F4E8CB');
    m.addColorStop(1, '#B9A57A');
    c.fillStyle = m;
    rrect(c, x, y, w, h, side ? 1.6 : 3);
    c.fill();
    c.strokeStyle = 'rgba(80,60,30,.45)';
    c.lineWidth = 0.3;
    c.stroke();
    [
      [x + 1, y + 1],
      [x + w - 1, y + 1],
      [x + 1, y + h - 1],
      [x + w - 1, y + h - 1],
    ].forEach(([sx, sy]) => circ(c, sx, sy, 0.32, 'rgba(90,70,40,.55)'));
    const pg = c.createRadialGradient(px - 0.6, py - 0.6, 0, px, py, pr);
    pg.addColorStop(0, '#000');
    pg.addColorStop(0.75, '#0B0B0B');
    pg.addColorStop(1, '#2A2A2A');
    c.fillStyle = pg;
    c.beginPath();
    c.arc(px, py, pr - 0.1, 0, Math.PI * 2);
    c.fill();
  }
  return cv;
}
/* Wooden cue: tip, ferrule, maple shaft, joint, inlaid forearm, wrap, butt. Drawn along +x from 0 (tip) to CUE_L (butt). */
const CUE_L = 82;
function drawPoolCueArt(c, shadow) {
  const L = CUE_L;
  const hw = t => 0.42 + 0.55 * (t / L);
  const seg = (a, b, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(a, -hw(a));
    c.lineTo(b, -hw(b));
    c.lineTo(b, hw(b));
    c.lineTo(a, hw(a));
    c.closePath();
    c.fill();
  };
  if (shadow) {
    seg(0, L, '#000');
    return;
  }
  const maple = c.createLinearGradient(0, 0, L, 0);
  maple.addColorStop(0, '#F3DDAF');
  maple.addColorStop(1, '#D9B37A');
  seg(0, 0.8, '#4C78A8');
  seg(0.8, 2.4, '#F7F2E6');
  seg(2.4, 48, maple);
  seg(48, 49.2, '#C9CDD3');
  seg(49.2, 64, '#6A2F17');
  c.fillStyle = '#EED9AE';
  for (let i = 0; i < 4; i++) {
    const a = 49.2,
      b = a + (i % 2 ? 9 : 12),
      s = i < 2 ? -1 : 1;
    c.beginPath();
    c.moveTo(a, s * hw(a) * 0.15);
    c.lineTo(b, s * 0.0);
    c.lineTo(a, s * hw(a) * 0.85);
    c.closePath();
    c.globalAlpha = 0.85;
    c.fill();
    c.globalAlpha = 1;
  }
  seg(64, 75, '#1E1E22');
  c.strokeStyle = 'rgba(255,255,255,.12)';
  c.lineWidth = 0.12;
  for (let t = 64.6; t < 75; t += 0.8) {
    c.beginPath();
    c.moveTo(t, -hw(t));
    c.lineTo(t + 0.4, hw(t));
    c.stroke();
  }
  seg(75, 80.6, '#4A200E');
  seg(80.6, L, '#111');
  const sh = c.createLinearGradient(0, -1, 0, 1);
  sh.addColorStop(0, 'rgba(0,0,0,.25)');
  sh.addColorStop(0.3, 'rgba(255,255,255,.32)');
  sh.addColorStop(0.55, 'rgba(255,255,255,0)');
  sh.addColorStop(1, 'rgba(0,0,0,.32)');
  c.fillStyle = sh;
  c.beginPath();
  c.moveTo(0, -hw(0));
  c.lineTo(L, -hw(L));
  c.lineTo(L, hw(L));
  c.lineTo(0, hw(0));
  c.closePath();
  c.fill();
}
function poolCueSprite(scale) {
  const mk = sh => {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil((CUE_L + 1) * scale);
    cv.height = Math.ceil(2.4 * scale);
    const c = cv.getContext('2d');
    c.scale(scale, scale);
    c.translate(0.5, 1.2);
    drawPoolCueArt(c, sh);
    return cv;
  };
  return { cue: mk(false), sh: mk(true) };
}
/* Draw the cue sprite with its tip at (x,y) pointing along ang, pulled back by `back`. */
function drawPoolCue(c, st, x, y, ang, back) {
  const sp = st.cueSp;
  if (!sp) return;
  c.save();
  c.translate(x, y);
  c.rotate(ang + Math.PI);
  c.globalAlpha = 0.25;
  c.drawImage(sp.sh, back - 0.5 + 1, -1.2 + 1.3, CUE_L + 1, 2.4);
  c.globalAlpha = 1;
  c.drawImage(sp.cue, back - 0.5, -1.2, CUE_L + 1, 2.4);
  c.restore();
}
const poolTW = new Map();
function poolCapsule(c, x, y, txt, gold) {
  c.font = '900 4px Nunito,sans-serif';
  let w = poolTW.get(txt);
  if (w == null) {
    w = c.measureText(txt).width + 9;
    poolTW.set(txt, w);
  }
  c.fillStyle = 'rgba(0,0,0,.25)';
  rrect(c, x - w / 2 + 0.3, y - 4.3 + 0.6, w, 8.6, 4.3);
  c.fill();
  if (gold) {
    const gg = c.createLinearGradient(0, y - 4, 0, y + 4);
    gg.addColorStop(0, '#FFE680');
    gg.addColorStop(0.5, '#F5B800');
    gg.addColorStop(1, '#C98700');
    c.fillStyle = gg;
  } else c.fillStyle = 'rgba(17,17,20,.72)';
  rrect(c, x - w / 2, y - 4.3, w, 8.6, 4.3);
  c.fill();
  if (gold) {
    c.strokeStyle = '#FFF4C2';
    c.lineWidth = 0.4;
    c.stroke();
  }
  c.fillStyle = gold ? '#5A3A00' : '#fff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(txt, x, y + 0.2);
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';
}
const poolSeenGet = id => {
  try {
    return localStorage.getItem('gn-pool-seen-' + id);
  } catch (_) {
    return null;
  }
};
const poolSeenSet = (id, sid) => {
  try {
    localStorage.setItem('gn-pool-seen-' + id, sid);
  } catch (e) {
    report(e);
  }
};
function poolAimPref() {
  try {
    return localStorage.getItem('gn2-pool-aim') || 'long';
  } catch (_) {
    return 'long';
  }
}
let PLHINT = null;
const poolHintOn = () => {
  if (PLHINT == null) {
    try {
      PLHINT = localStorage.getItem('gn-hint-pool') !== '1';
    } catch (_) {
      PLHINT = true;
    }
  }
  return PLHINT;
};
const poolHintDone = () => {
  if (PLHINT === false) return;
  PLHINT = false;
  try {
    localStorage.setItem('gn-hint-pool', '1');
  } catch (e) {
    report(e);
  }
};
/* ux: is a table point on the cue stick (behind the cue ball along the aim line)? */
function poolOnStick(cue, aim, tx, ty) {
  const dx = Math.cos(aim),
    dy = Math.sin(aim),
    rx = tx - cue.x,
    ry = ty - cue.y,
    back = -(rx * dx + ry * dy),
    side = Math.abs(rx * dy - ry * dx);
  return back > PL.r + 0.6 && back < 70 && side < 5.5;
}
function poolSheet(h) {
  ui.modal = 'pool-info';
  const m = $('#modal');
  m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${h}</div>`;
  m.hidden = false;
}
const poolWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/*
 * iOS: a store update or relayout must not rebuild the view (and detach the canvas) while a finger is
 * on the table. Deferred renders run when the gesture ends.
 */
{
  around(render, (next, ...args) => {
    const cv = CV.cur;
    if (cv && cv.st && cv.st.gest && cur() && cur().type === 'pool') {
      ui.needRender = true;
      return;
    }
    return next(...args);
  });
}
/*
 * The static scene (gray gutters, avatars, trays, meter track, gear/?, table) is rendered once per
 * state into a layer; per frame it is one drawImage.
 */
function poolSceneLayer(cv, g, sc) {
  const W = poolDim.W,
    H = poolDim.H,
    pw = Math.ceil(W * sc),
    ph = Math.ceil(H * sc);
  let lc = cv.st.scene;
  if (!lc || lc.width !== pw || lc.height !== ph) {
    lc = document.createElement('canvas');
    lc.width = pw;
    lc.height = ph;
  }
  const c = lc.getContext('2d');
  c.setTransform(sc, 0, 0, sc, 0, 0);
  /* games-room carpet, warm in the middle */ const bgG = c.createRadialGradient(
    W / 2,
    H * 0.42,
    10,
    W / 2,
    H * 0.5,
    H * 0.62,
  );
  bgG.addColorStop(0, '#D9548F');
  bgG.addColorStop(0.55, '#B23A74');
  bgG.addColorStop(1, '#7C2352');
  c.fillStyle = bgG;
  c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,.055)';
  for (let j = 0; j * 13 < H + 13; j++)
    for (let i = 0; i * 16 < W + 16; i++) {
      const px = i * 16 + (j % 2 ? 8 : 0),
        py = j * 13 + 4;
      c.save();
      c.translate(px, py);
      c.rotate(j % 2 ? 0.35 : -0.35);
      c.beginPath();
      c.ellipse(0, 1, 1.75, 1.4, 0, 0, 7);
      c.fill();
      for (const q of [
        [-2.1, -0.7],
        [-0.75, -1.8],
        [0.75, -1.8],
        [2.1, -0.7],
      ]) {
        c.beginPath();
        c.ellipse(q[0], q[1], 0.62, 0.8, 0, 0, 7);
        c.fill();
      }
      c.restore();
    }
  c.save();
  c.translate(poolDim.dx, poolDim.dy);
  const opp = other(me),
    active = g.status === 'active';
  const gut = (x0, p) => {
    const col = PCOL[p],
      x = x0 + 7,
      on = active && g.turn === p;
    if (on) {
      c.fillStyle = col;
      c.globalAlpha = 0.95;
      rrect(c, x - 6.4, -1.2, 12.8, 24, 5);
      c.fill();
      c.globalAlpha = 1;
    }
    if (p === me) {
      c.fillStyle = '#8C8C94';
      rrect(c, x - 5, 0.8, 10, 4.4, 1.2);
      c.fill();
      c.fillStyle = '#fff';
      c.font = '900 3.1px Nunito,sans-serif';
      c.textAlign = 'center';
      c.fillText('You', x, 4);
    }
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.beginPath();
    c.arc(x, 12.8, 6, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x, 12.2, 6, 0, 7);
    c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, 12.2, 5.6, 0, 7);
    c.fill();
    if (!CH.drawHead(c, p, x, 12.2, 5.3)) {
      c.fillStyle = '#fff';
      c.font = '900 5.6px Nunito,sans-serif';
      c.textAlign = 'center';
      c.fillText(nameOf(p).charAt(0).toUpperCase(), x, 14.4);
    }
    c.textAlign = 'center';
    if (on) {
      c.fillStyle = '#fff';
      c.beginPath();
      c.moveTo(x - 1.8, 19.4);
      c.lineTo(x + 1.8, 19.4);
      c.lineTo(x, 21.6);
      c.fill();
    }
    const grp = g.groups && g.groups[p],
      sunk = grp ? g.balls.filter(o => o.in && o.n && o.n !== 8 && ptype(o.n) === grp).map(o => o.n) : [];
    if (grp) {
      const t = grp === 'solid' ? 'SOLIDS' : 'STRIPES';
      c.font = '900 2.4px Nunito,sans-serif';
      const tw = c.measureText(t).width + 3;
      c.fillStyle = 'rgba(17,17,20,.8)';
      rrect(c, x - tw / 2, 22.6, tw, 4, 2);
      c.fill();
      c.fillStyle = '#fff';
      c.fillText(t, x, 25.5);
    }
    for (let i = 0; i < 7; i++) {
      const y = 31 + i * 7.6;
      if (sunk[i]) drawPoolBall(c, x, y, sunk[i], 2.7, false);
      else {
        c.setLineDash([0.7, 0.7]);
        c.strokeStyle = 'rgba(255,255,255,.7)';
        c.lineWidth = 0.35;
        c.beginPath();
        c.arc(x, y, 2.7, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
      }
    }
    c.textAlign = 'left';
  };
  const plate = (x, p, w) => {
    w = w || 60;
    const y = -poolDim.dy / 2 - 9.5 + 1.5,
      h = 19,
      col = PCOL[p],
      on = active && g.turn === p,
      grp = g.groups && g.groups[p],
      ids = grp ? (grp === 'solid' ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15]) : [],
      isIn = n => g.balls.some(o => o.n === n && o.in);
    c.fillStyle = 'rgba(50,8,32,.35)';
    rrect(c, x + 0.2, y + 1.2, w, h, 5.5);
    c.fill();
    c.fillStyle = on ? '#fff' : '#F9E9F1';
    rrect(c, x, y, w, h, 5.5);
    c.fill();
    if (on) {
      c.strokeStyle = col;
      c.lineWidth = 1.1;
      rrect(c, x + 0.55, y + 0.55, w - 1.1, h - 1.1, 5);
      c.stroke();
    }
    c.fillStyle = col;
    c.beginPath();
    c.arc(x + 9.6, y + 9.5, 7, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x + 9.6, y + 9.5, 6.3, 0, 7);
    c.fill();
    if (!CH.drawHead(c, p, x + 9.6, y + 9.5, 6)) {
      c.fillStyle = col;
      c.font = '900 6px Nunito,sans-serif';
      c.textAlign = 'center';
      c.fillText(nameOf(p).charAt(0).toUpperCase(), x + 9.6, y + 11.7);
    }
    c.textAlign = 'left';
    c.fillStyle = '#2A2D3A';
    c.font = '800 4.6px "Fredoka","Baloo 2",Nunito,sans-serif';
    let nm = p === me ? 'You' : String(nameOf(p)).replace(/^Bot (?=\S)/, '');
    const tag = grp ? (grp === 'solid' ? 'Solids' : 'Stripes') : on ? (p === me ? 'Your shot' : 'Shooting') : '';
    c.font = '800 3.2px "Fredoka","Baloo 2",Nunito,sans-serif';
    const tw = tag ? c.measureText(tag).width + 4 : 0;
    c.font = '800 4.6px "Fredoka","Baloo 2",Nunito,sans-serif';
    if (c.measureText(nm).width > w - 22 - tw - 2) nm = nm.replace(/^Bot /, '');
    while (nm.length > 2 && c.measureText(nm).width > w - 22 - tw - 2) nm = nm.slice(0, -1);
    c.fillText(nm, x + 19, y + 7.2);
    if (tag) {
      c.fillStyle = on ? col : '#EBD3DF';
      rrect(c, x + w - 3 - tw, y + 3, tw, 5.4, 2.7);
      c.fill();
      c.fillStyle = on ? '#fff' : '#5B4552';
      c.font = '800 3.2px "Fredoka","Baloo 2",Nunito,sans-serif';
      c.textAlign = 'center';
      c.fillText(tag, x + w - 3 - tw / 2, y + 6.8);
      c.textAlign = 'left';
    }
    for (let i = 0; i < 7; i++) {
      const bx = x + 21.4 + i * (w < 60 ? 5.1 : 5.7),
        by = y + 13.6;
      if (grp) {
        c.globalAlpha = isIn(ids[i]) ? 1 : 0.34;
        drawPoolBall(c, bx, by, ids[i], 2.35, false);
        c.globalAlpha = 1;
      } else {
        c.fillStyle = '#EBD3DF';
        c.beginPath();
        c.arc(bx, by, 2.2, 0, 7);
        c.fill();
      }
    }
  };
  if (poolDim.big) {
    plate(2, me, 56);
    plate(60, opp, 56);
  } else if (poolDim.pl) {
    plate(2.5, me);
    plate(65.5, opp);
  } else {
    c.save();
    c.translate(-poolDim.dx / 2, 0);
    gut(0, me);
    c.restore();
    c.save();
    c.translate(poolDim.dx / 2, 0);
    gut(114, opp);
    c.restore();
  }
  c.fillStyle = 'rgba(0,0,0,.28)';
  rrect(c, PTX + 0.6, PTY + 1, 100, 190, 5.5);
  c.fill();
  c.drawImage(cv.st.art, PTX, PTY, 100, 190);
  /* left: power meter track */
  const mine = active && g.turn === me;
  c.save();
  c.translate(-poolDim.dx / 2, 0);
  c.globalAlpha = mine ? 1 : 0.4;
  c.fillStyle = 'rgba(0,0,0,.12)';
  rrect(c, 3.3, 88.6, 8, 94, 4);
  c.fill();
  c.fillStyle = '#C9C9D1';
  rrect(c, 3, 88, 8, 94, 4);
  c.fill();
  c.fillStyle = '#9D9DA6';
  rrect(c, 4, 89, 6, 92, 3);
  c.fill();
  c.globalAlpha = 1;
  c.restore();
  /* right: spin label */
  c.save();
  c.translate(poolDim.dx / 2, 0);
  c.globalAlpha = mine ? 1 : 0.4;
  c.fillStyle = '#fff';
  c.font = '900 2.7px Nunito,sans-serif';
  c.textAlign = 'center';
  if (poolDim.big) {
    c.font = '800 3.6px Fredoka,"Baloo 2",Nunito,sans-serif';
    c.textAlign = 'right';
    c.fillText('Spin', poolDim.sx - 9, poolDim.sy + 1.3);
  } else c.fillText('SPIN', 121, 113.2);
  c.textAlign = 'left';
  c.globalAlpha = 1;
  c.restore();
  /* gear + help */
  const rb = (x, y) => {
    circ(c, x + 0.2, y + 0.5, 5.2, 'rgba(0,0,0,.15)');
    circ(c, x, y, 5.2, '#FFFFFF');
  };
  c.save();
  c.translate(-poolDim.dx / 2, 0);
  rb(7, 194);
  c.fillStyle = '#9A9AA2';
  c.save();
  c.translate(7, 194);
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    c.fillRect(-0.55, -3.2, 1.1, 1.4);
  }
  circ(c, 0, 0, 2.3, '#9A9AA2');
  circ(c, 0, 0, 1, '#fff');
  c.restore();
  c.restore();
  if (!poolDim.big) {
    c.save();
    c.translate(poolDim.dx / 2, 0);
    rb(121, 194);
    c.fillStyle = '#9A9AA2';
    c.font = '900 6px Nunito,sans-serif';
    c.textAlign = 'center';
    c.fillText('?', 121, 196.2);
    c.textAlign = 'left';
    c.restore();
  }
  c.restore();
  return lc;
}
G.pool = {
  title: '8 Ball',
  blurb: 'Classic pool. Sink your group, then the 8.',
  /* ease of play: no setup sheet. The shell opens a 'new-pool' modal; we close it before paint and start the game. */
  modal() {
    Promise.resolve().then(() => {
      closeModal();
      this.start();
    });
    return '';
  },
  async start() {
    await create(
      base('pool', {
        balls: poolRack(),
        groups: { p1: null, p2: null },
        turn: me,
        lastShot: null,
        msg: '',
        hand: false,
      }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub(g) {
    const gr = g.groups && g.groups[me],
      m = g.status === 'active' && g.turn === me && g.msg && g.lastShot && g.lastShot.by !== me ? ' · ' + g.msg : '';
    return (gr ? `You have ${gr}s` : 'Open table') + m;
  },
  canPlace(g) {
    return g.status === 'active' && g.turn === me && (!!g.hand || !g.lastShot);
  },
  view(g) {
    const can = g.status === 'active' && g.turn === me;
    const top = g.status === 'done' ? winBanner(g) : '';
    const sr =
      g.status === 'done'
        ? ''
        : can
          ? this.canPlace(g) && g.lastShot
            ? 'Ball in hand: drag the cue ball'
            : 'Your shot'
          : `${nm(g.turn)} is shooting`;
    return `${head('8 Ball')}${top}<p class="sr-only" role="status">${sr}${g.msg ? '. ' + esc(g.msg) : ''}</p><div class="cvwrap felt poolwrap bleed" id="cv-host"></div>${g.status === 'done' ? doneRow(g) : ''}`;
  },
  /* size the world to the free space after mount: table + gutters fill the screen. Measured every render, never cached. */
  after(g) {
    const host = document.getElementById('cv-host');
    if (!host || !CV.cur) return;
    host.style.maxWidth = '';
    host.style.width = '';
    host.style.marginInline = '';
    const w = host.clientWidth,
      h = poolFreeH(host);
    if (w < 100 || h < 150) return;
    poolSize(w, h);
    const sp = this.cv;
    if (Math.abs(sp.W - poolDim.W) > 0.01 || Math.abs(sp.H - poolDim.H) > 0.01) {
      sp.W = poolDim.W;
      sp.H = poolDim.H;
    }
    host.style.aspectRatio = `${sp.W} / ${sp.H}`;
    cvMount(g, sp);
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if (over > 0) {
      poolSize(w, h - over);
      sp.W = poolDim.W;
      sp.H = poolDim.H;
      host.style.aspectRatio = `${sp.W} / ${sp.H}`;
      cvMount(g, sp);
    }
    if (CV.cur && CV.cur.st) CV.cur.st.sceneKey = null;
  },
  fire(pow) {
    const cv = CV.cur,
      g = cur();
    if (
      !cv ||
      !g ||
      g.type !== 'pool' ||
      cv.st.sim ||
      cv.st.pending ||
      g.turn !== me ||
      g.status !== 'active' ||
      pow < 0.04
    )
      return;
    const st = cv.st;
    poolHintDone();
    const id = shotId(),
      from = clone(st.balls),
      ang = +st.aim.toFixed(4),
      sp = [+st.spin.x.toFixed(3), +st.spin.y.toFixed(3)],
      spin = sp[0] || sp[1];
    pow = +pow.toFixed(3);
    st.seen = id;
    poolSeenSet(g.id, id);
    st.power = 0;
    st.place = null;
    st.aimV = st.aim;
    st.sim = poolSim(from, ang, pow, spin ? sp : null);
    st.onDone = s => {
      const patch = poolResolve(g, s, from);
      st.balls = patch.balls;
      patch.lastShot = { id, by: me, from, a: ang, p: pow };
      if (spin) patch.lastShot.sp = sp;
      st.pending = true;
      setTimeout(() => {
        st.pending = false;
        st.spin = { x: 0, y: 0 };
        upd(g, patch);
      }, 800);
    };
  },
  __sim: poolSim,
  __st() {
    return CV.cur ? CV.cur.st : null;
  },
  ballsNow() {
    return CV.cur && CV.cur.st ? CV.cur.st.balls : null;
  },
  dbg() {
    const cv = CV.cur,
      g = cur();
    if (!cv || !g || g.type !== 'pool') return null;
    const st = cv.st,
      cue = st.balls.find(o => o.n === 0);
    return {
      s: cv.s,
      cue: cue && [cue.x + PTX + poolDim.dx, cue.y + PTY + poolDim.dy],
      aim: st.aim,
      power: st.power,
      mode: st.mode,
      sim: !!st.sim,
      strike: !!st.strike,
      pending: !!st.pending,
      ls: g.lastShot && g.lastShot.id,
      turn: g.turn,
      hand: g.hand,
      gest: !!st.gest,
      simT: st.sim ? st.sim.t : null,
    };
  },
  cv: {
    W: 128,
    H: 204,
    init(cv, g) {
      cv.stMe = me;
      const sn = poolSeenGet(g.id),
        ls = g.lastShot,
        seen = ls && (ls.by === me || sn === ls.id || (sn == null && g.status !== 'active')) ? ls.id : sn;
      cv.st = {
        balls: clone(g.balls),
        aim: -Math.PI / 2,
        aimV: -Math.PI / 2,
        power: 0,
        seen,
        sim: null,
        mode: null,
        spin: { x: 0, y: 0 },
        drops: [],
        strike: null,
        pending: false,
        place: null,
        art: null,
        artS: 0,
        sprites: null,
        cueSp: null,
        scene: null,
        sceneKey: null,
        gest: false,
        ptr: null,
        last: null,
        rect: null,
      };
      if (!cv.poolPtr) {
        cv.poolPtr = true;
        this.bind(cv);
      }
    },
    /*
     * Pointer handling owned by the game: capture on the canvas, cached rect (no layout reads in
     * pointermove), pointercancel finishes the gesture with the last point.
     */
    bind(cv) {
      const el = cv.canvas;
      el.style.touchAction = 'none';
      const toW = e => {
        const r = cv.st.rect;
        return { x: (e.clientX - r.l) / r.s, y: (e.clientY - r.t) / r.s };
      };
      el.addEventListener(
        'pointerdown',
        e => {
          const st = cv.st;
          if (!st || st.ptr != null) return;
          e.preventDefault();
          const r = el.getBoundingClientRect();
          st.rect = { l: r.left, t: r.top, s: cv.s };
          st.ptr = e.pointerId;
          st.last = toW(e);
          st.gest = true;
          try {
            el.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          G.pool.cv.down(cv, st.last, cur());
        },
        { passive: false },
      );
      el.addEventListener(
        'pointermove',
        e => {
          const st = cv.st;
          if (!st || st.ptr !== e.pointerId) return;
          e.preventDefault();
          st.last = toW(e);
          if (st.mode) G.pool.cv.move(cv, st.last, cur());
        },
        { passive: false },
      );
      const end = e => {
        const st = cv.st;
        if (!st || st.ptr !== e.pointerId) return;
        const p = e.type === 'pointerup' ? toW(e) : st.last;
        st.ptr = null;
        G.pool.cv.up(cv, p, cur());
        st.gest = false;
        if (ui.needRender) {
          ui.needRender = false;
          render();
        }
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      el.addEventListener('lostpointercapture', end);
    },
    sync(cv, g) {
      if (cv.stMe !== me && !cv.st.sim && !cv.st.pending && !cv.st.strike) {
        const o = cv.st,
          keep = { art: o.art, artS: o.artS, sprites: o.sprites, cueSp: o.cueSp };
        this.init(cv, g);
        Object.assign(cv.st, keep);
      }
      const st = cv.st,
        ls = g.lastShot;
      st.sceneKey = null;
      if (st.sim || st.pending || st.strike) return;
      if (ls && ls.id !== st.seen) {
        st.seen = ls.id;
        poolSeenSet(g.id, ls.id);
        if (ls.by !== me) {
          st.sim = poolSim(ls.from, ls.a, ls.p, ls.sp);
          st.onDone = () => {
            const gg = cur();
            st.balls = clone(gg && gg.id === g.id ? gg.balls : g.balls);
          };
          return;
        }
      }
      st.balls = clone(g.balls);
      const key = (ls && ls.id) || 'start';
      if (st.place && st.place.k === key && G.pool.canPlace(g)) {
        const cue = st.balls.find(o => o.n === 0);
        if (cue && !cue.in) {
          cue.x = st.place.x;
          cue.y = st.place.y;
        }
      } else st.place = null;
    },
    step(cv, dt) {
      const st = cv.st,
        now = performance.now();
      if (st.strike && now - st.strike.t0 >= 100) {
        const p = st.strike.pow;
        st.strike = null;
        G.pool.fire(p);
      }
      if (st.sim) {
        st.sim.step(dt);
        while (st.sim.drops.length) {
          const d = st.sim.drops.shift();
          d.t0 = now;
          st.drops.push(d);
          wk88Drop(st, d, cur(), now);
          try {
            setTimeout(() => gnFx('clunk', { vol: 0.9 }), 150);
            navigator.vibrate(d.n === 8 ? 40 : 22);
          } catch (e) {
            report(e);
          }
        }
        if (st.sim.done) {
          const s = st.sim;
          st.sim = null;
          st.balls = s.b.map(o => ({ n: o.n, x: o.x, y: o.y, in: o.in ? 1 : 0 }));
          if (st.onDone) st.onDone(s);
        }
      }
      if (st.drops.length) st.drops = st.drops.filter(d => now - d.t0 < 360);
      /* aim view follows the aim with a 25ms time constant: removes touch sampling jitter without a visible lag */
      const d = poolWrap(st.aim - st.aimV);
      st.aimV = Math.abs(d) < 1e-4 ? st.aim : st.aimV + d * (1 - Math.exp(-dt / 0.025));
    },
    down(cv, p, g) {
      const st = cv.st;
      if (!g) return;
      p = { x: p.x - poolDim.dx, y: p.y - poolDim.dy };
      const gx = poolDim.dx / 2,
        pL = p.x + gx,
        pR = p.x - gx;
      if (p.y > 184 && pL < 16) {
        st.mode = 'gear';
        return;
      }
      if (!poolDim.big && p.y > 184 && pR > 112) {
        st.mode = 'help';
        return;
      }
      const can = g.turn === me && g.status === 'active' && !st.sim && !st.pending && !st.strike;
      if (!can) return;
      const tx = p.x - PTX,
        ty = p.y - PTY;
      if (poolDim.big ? Math.hypot(pR - poolDim.sx, p.y - poolDim.sy) < 9.5 : pR > 114.5 && Math.abs(p.y - 104) < 8) {
        st.mode = 'spin';
        this.setSpin(cv, pR, p.y);
        return;
      }
      if (pL < 18 && p.y > 78 && p.y <= 184) {
        st.mode = 'power';
        st.py = p.y;
        st.power = 0;
        return;
      }
      const cue = st.balls.find(o => o.n === 0);
      const place = cue && !cue.in && G.pool.canPlace(g),
        dc = cue ? Math.hypot(tx - cue.x, ty - cue.y) : 99;
      if (place && dc < PL.r + 1.6) {
        st.mode = 'place';
        st.pdx = cue.x - tx;
        st.pdy = cue.y - ty;
        return;
      }
      if (cue && !cue.in && (poolOnStick(cue, st.aim, tx, ty) || (!place && dc < PL.r + 2.4))) {
        st.mode = 'pull';
        st.px0 = tx;
        st.py0 = ty;
        st.power = 0;
        return;
      }
      if (place && dc < 7) {
        st.mode = 'place';
        st.pdx = cue.x - tx;
        st.pdy = cue.y - ty;
        return;
      }
      if (cue && !cue.in) {
        st.mode = 'aim';
        st.a0 = Math.atan2(ty - cue.y, tx - cue.x);
        st.aim0 = st.aim;
      }
    },
    setSpin(cv, px, py) {
      let x = (px - poolDim.sx) / poolDim.sr,
        y = (py - poolDim.sy) / poolDim.sr;
      const m = Math.hypot(x, y);
      if (m > 0.8) {
        x *= 0.8 / m;
        y *= 0.8 / m;
      }
      cv.st.spin = { x, y };
    },
    move(cv, p, g) {
      const st = cv.st;
      if (!st.mode || !g) return;
      p = { x: p.x - poolDim.dx, y: p.y - poolDim.dy };
      const tx = p.x - PTX,
        ty = p.y - PTY;
      if (st.mode === 'aim') {
        const cue = st.balls.find(o => o.n === 0);
        if (!cue) return;
        const a = Math.atan2(ty - cue.y, tx - cue.x),
          far = Math.hypot(tx - cue.x, ty - cue.y);
        /*
         * rotate by the finger's angle change about the cue ball; close to the ball the change is
         * scaled down so it never jumps
         */
        const d = poolWrap(a - st.a0) * Math.min(1, Math.max(0.12, far / 12));
        st.aim = poolWrap(st.aim + d);
        st.a0 = a;
      } else if (st.mode === 'power') st.power = Math.max(0, Math.min(1, (p.y - st.py) / 62));
      else if (st.mode === 'pull') {
        const dx = Math.cos(st.aim),
          dy = Math.sin(st.aim),
          mx = tx - st.px0,
          my = ty - st.py0,
          back = -(mx * dx + my * dy),
          side = mx * dy - my * dx;
        if (st.power < 0.03 && Math.abs(side) > 6 && back < 3) {
          const cue = st.balls.find(o => o.n === 0);
          st.mode = 'aim';
          st.a0 = Math.atan2(ty - cue.y, tx - cue.x);
          st.aim0 = st.aim;
          st.power = 0;
          return;
        }
        st.power = Math.max(0, Math.min(1, back / 40));
      } else if (st.mode === 'spin') this.setSpin(cv, p.x - poolDim.dx / 2, p.y);
      else if (st.mode === 'place') {
        const cue = st.balls.find(o => o.n === 0);
        if (!cue) return;
        const r = PL.r,
          first = !g.lastShot;
        const x = Math.max(PL.L + r, Math.min(PL.R - r, tx + st.pdx)),
          y = Math.max(first ? PKITCH : PL.T + r, Math.min(PL.B - r, ty + st.pdy));
        const pocketOk = POCKETS.every(([px, py, pr]) => Math.hypot(x - px, y - py) > pr + r);
        if (pocketOk && !st.balls.some(o => o.n && !o.in && Math.hypot(o.x - x, o.y - y) < 2 * r + 0.1)) {
          cue.x = +x.toFixed(2);
          cue.y = +y.toFixed(2);
          st.place = { k: (g.lastShot && g.lastShot.id) || 'start', x: cue.x, y: cue.y };
        }
      }
    },
    up(cv, p, g) {
      const st = cv.st,
        m = st.mode;
      st.mode = null;
      if (m === 'power' || m === 'pull') {
        const pw = st.power;
        if (pw > 0.04) {
          st.strike = { t0: performance.now(), pow: pw, from: pw };
          try {
            gnFx('clack', { pitch: 0.8 + pw * 0.4, vol: 0.5 + pw * 0.6 });
            if (pw > 0.8) setTimeout(() => gnImpact('light'), 110);
          } catch (e) {
            report(e);
          }
        } else st.power = 0;
      } else if (m === 'gear') {
        const al = poolAimPref();
        poolSheet(
          `<h2>Table settings</h2><p class="sub">Aim guide length</p><div class="opts"><button class="opt ${al === 'long' ? 'on' : ''}" data-act="pool-aim" data-v="long">Long</button><button class="opt ${al === 'short' ? 'on' : ''}" data-act="pool-aim" data-v="short">Short</button></div><div class="row"><button class="btn ghost" data-act="pool-spin0">Reset spin</button><button class="btn" data-act="close">Done</button></div>`,
        );
      } else if (m === 'help')
        poolSheet(
          `<h2>How to play 8 Ball</h2><p class="sub"><b>Aim:</b> drag anywhere on the table to turn the cue around the cue ball. Drag far from the ball for finer control.</p><p class="sub"><b>Shoot:</b> pull the cue stick back from the cue ball and let go, or pull the cue on the left edge down. Further back hits harder.</p><p class="sub"><b>Spin:</b> drag the red dot on the small cue ball at the right edge. Top follows, bottom draws back, sides bend off the rails.</p><p class="sub"><b>Rules:</b> first ball sunk sets your group. Hit your own group first. A foul gives the other player ball in hand: drag the cue ball anywhere. Clear your group, then sink the 8.</p><div class="row"><button class="btn" data-act="close">Got it</button></div>`,
        );
    },
    draw(cv, c) {
      const st = cv.st,
        g = cur();
      if (!g || g.type !== 'pool') return;
      const now = performance.now();
      const sc = cv.s * cv.dpr;
      if (!st.art || Math.abs(st.artS - sc) > 0.01) {
        st.art = poolTableArt(sc);
        st.sprites = poolBallSprites(sc);
        st.cueSp = poolCueSprite(sc);
        st.artS = sc;
        st.sceneKey = null;
      }
      const active = g.status === 'active',
        opp = other(me);
      const key = [
        sc,
        poolDim.W,
        poolDim.H,
        g.turn,
        g.status,
        me,
        nameOf(me),
        nameOf(opp),
        g.groups && g.groups.p1,
        g.groups && g.groups.p2,
        g.balls
          .filter(o => o.in)
          .map(o => o.n)
          .join('.'),
      ].join('|');
      {
        const k2 = key + wkAv();
        if (st.sceneKey !== k2) {
          st.scene = poolSceneLayer(cv, g, sc);
          st.sceneKey = k2;
        }
      }
      c.drawImage(st.scene, 0, 0, poolDim.W, poolDim.H);
      c.save();
      c.translate(poolDim.dx + PTX, poolDim.dy + PTY);
      /* pocket drops: the ball slides into the pocket and shrinks, 360ms ease-out */
      for (const d of st.drops) {
        const t = Math.min(1, (now - d.t0) / 360),
          k = 1 - (1 - t) * (1 - t);
        const x = d.x + (d.px - d.x) * k,
          y = d.y + (d.py - d.y) * k;
        c.save();
        c.beginPath();
        c.arc(d.px, d.py, 5, 0, Math.PI * 2);
        c.clip();
        c.globalAlpha = 1 - k * 0.7;
        drawPoolBall(c, x, y, d.n, PL.r * (1 - k * 0.6), false);
        c.restore();
      }
      const sim = st.sim,
        balls = sim ? sim.b : st.balls,
        al = sim ? sim.alpha : 1,
        spr = st.sprites,
        cell = spr.cell,
        cs = cell * sc;
      for (const o of balls) {
        if (o.in) continue;
        const x = al < 1 ? o.px + (o.x - o.px) * al : o.x,
          y = al < 1 ? o.py + (o.y - o.py) * al : o.y;
        c.drawImage(spr.cv, o.n * cs, 0, cs, cs, x - cell / 2, y - cell / 2, cell, cell);
      }
      const myShot = !sim && !st.pending && g.turn === me && active;
      const cue = balls.find(o => o.n === 0);
      if (myShot && cue && !cue.in) {
        const dx = Math.cos(st.aimV),
          dy = Math.sin(st.aimV),
          long = poolAimPref() !== 'short';
        if (G.pool.canPlace(g) && !st.strike) {
          const pul = 0.5 + 0.5 * Math.sin(now / 300);
          c.strokeStyle = `rgba(255,255,255,${0.4 + 0.35 * pul})`;
          c.lineWidth = 0.45;
          c.setLineDash([1.2, 1]);
          c.beginPath();
          c.arc(cue.x, cue.y, PL.r + 1.8, 0, Math.PI * 2);
          c.stroke();
          c.setLineDash([]);
          if (!g.lastShot) {
            c.fillStyle = 'rgba(255,255,255,.05)';
            c.fillRect(PL.L, PKITCH, PL.R - PL.L, PL.B - PKITCH);
          }
        }
        if (!st.strike) {
          let best = null;
          for (const o of balls) {
            if (o.in || o.n === 0) continue;
            const fx = o.x - cue.x,
              fy = o.y - cue.y,
              t = fx * dx + fy * dy;
            if (t <= 0) continue;
            const pd = Math.abs(fx * dy - fy * dx),
              R2 = 2 * PL.r;
            if (pd >= R2) continue;
            const tt = t - Math.sqrt(R2 * R2 - pd * pd);
            if (!best || tt < best.t) best = { t: tt, o };
          }
          let len = best ? best.t : 300;
          const tx = dx > 0 ? (PL.R - PL.r - cue.x) / dx : dx < 0 ? (PL.L + PL.r - cue.x) / dx : 1e9,
            ty = dy > 0 ? (PL.B - PL.r - cue.y) / dy : dy < 0 ? (PL.T + PL.r - cue.y) / dy : 1e9;
          if (Math.min(tx, ty) < len) {
            len = Math.min(tx, ty);
            best = null;
          }
          const gx = cue.x + dx * len,
            gy = cue.y + dy * len;
          c.strokeStyle = 'rgba(255,255,255,.92)';
          c.lineWidth = 0.36;
          c.beginPath();
          c.moveTo(cue.x + dx * PL.r, cue.y + dy * PL.r);
          c.lineTo(gx - dx * PL.r, gy - dy * PL.r);
          c.stroke();
          c.fillStyle = 'rgba(255,255,255,.22)';
          c.beginPath();
          c.arc(gx, gy, PL.r, 0, Math.PI * 2);
          c.fill();
          c.lineWidth = 0.4;
          c.stroke();
          if (best) {
            const nx = (best.o.x - gx) / (2 * PL.r),
              ny = (best.o.y - gy) / (2 * PL.r),
              dot = dx * nx + dy * ny,
              L1 = long ? 22 : 11;
            c.strokeStyle = 'rgba(255,255,255,.95)';
            c.lineWidth = 0.4;
            c.beginPath();
            c.moveTo(best.o.x + nx * PL.r, best.o.y + ny * PL.r);
            c.lineTo(best.o.x + nx * (PL.r + L1 * dot + 2), best.o.y + ny * (PL.r + L1 * dot + 2));
            c.stroke();
            const tx2 = dx - dot * nx,
              ty2 = dy - dot * ny,
              tl = Math.hypot(tx2, ty2);
            if (tl > 0.02) {
              c.strokeStyle = 'rgba(255,255,255,.7)';
              c.lineWidth = 0.36;
              c.beginPath();
              c.moveTo(gx, gy);
              c.lineTo(gx + tx2 * (long ? 12 : 6), gy + ty2 * (long ? 12 : 6));
              c.stroke();
            }
          }
        }
        let back = 2 + st.power * 18;
        if (st.strike) {
          const k = Math.min(1, (now - st.strike.t0) / 100);
          back = (2 + st.strike.from * 18) * (1 - k) + 0.1;
        }
        drawPoolCue(c, st, cue.x - dx * PL.r, cue.y - dy * PL.r, st.aimV, back);
      }
      if (g.status === 'done' && !sim)
        poolCapsule(c, 50, 95, g.winner === me ? 'You won!' : `${nameOf(g.winner)} won`, g.winner === me);
      else if (active && g.turn !== me && !sim)
        poolCapsule(c, 50, 28, String(nameOf(g.turn)).replace(/^Bot (?=\S)/, '') + ' is aiming', false);
      else if (st.pending && !st.w88 && !(typeof VB !== 'undefined' && VB.BOTN && VB.BOTN.includes(nameOf(opp))))
        poolCapsule(c, 50, 28, 'Sent', false);
      else if (active && g.turn === me && !sim) {
        const hand = G.pool.canPlace(g) && g.lastShot;
        if (st.msgK !== (g.lastShot && g.lastShot.id)) {
          st.msgK = g.lastShot && g.lastShot.id;
          st.msgT = now;
        }
        const age = (now - (st.msgT || now)) / 1000;
        if (hand) poolCapsule(c, 50, 118, 'Ball in hand', false);
        else if (age < 3.2) {
          c.globalAlpha = Math.min(1, (3.2 - age) / 0.4);
          poolCapsule(c, 50, 118, g.msg && g.lastShot && g.lastShot.by !== me ? g.msg : 'Your shot', false);
          c.globalAlpha = 1;
        } else if (!st.mode && poolHintOn() && age < 7.5 && Math.abs(poolWrap(st.aim + Math.PI / 2)) <= 0.004)
          poolCapsule(c, 50, 118, 'Drag on the table to aim', false);
      }
      c.restore();
      if (st.w88) {
        c.save();
        c.translate(poolDim.dx + PTX, poolDim.dy + PTY);
        wk88Draw(c, st, now);
        c.restore();
      }
      /* left: power meter fill (blue, bottom-up) + the cue inside it */
      c.save();
      c.translate(poolDim.dx / 2, poolDim.dy);
      const mine = myShot;
      c.globalAlpha = mine ? 1 : 0.4;
      const lv = st.strike ? st.strike.from * (1 - Math.min(1, (now - st.strike.t0) / 100)) : st.power;
      if (lv > 0) {
        const hh = Math.max(2, 92 * lv);
        const gr = c.createLinearGradient(0, 181 - hh, 0, 181);
        gr.addColorStop(0, '#8FD0FF');
        gr.addColorStop(1, '#2F8BEA');
        c.fillStyle = gr;
        rrect(c, 4, 181 - hh, 6, hh, 3);
        c.fill();
      }
      c.save();
      rrect(c, 4, 89, 6, 92, 3);
      c.clip();
      drawPoolCue(c, st, 7, 89 + lv * 60, -Math.PI / 2, 0);
      c.restore();
      if (mine && !lv) {
        c.fillStyle = '#fff';
        c.beginPath();
        c.moveTo(5, 84);
        c.lineTo(9, 84);
        c.lineTo(7, 86.4);
        c.fill();
      }
      if (
        mine &&
        !lv &&
        !st.strike &&
        poolHintOn() &&
        !st.mode &&
        (Math.abs(poolWrap(st.aim + Math.PI / 2)) > 0.004 || now - (st.msgT || now) > 7500)
      ) {
        const pu = 0.5 + 0.5 * Math.sin(now / 320),
          yy = 148 + pu * 4;
        c.save();
        c.globalAlpha = 0.8 + 0.2 * pu;
        c.font = '900 3.5px Nunito,sans-serif';
        const t1 = 'Pull the cue',
          t2 = 'down to shoot',
          tw = Math.max(c.measureText(t1).width, c.measureText(t2 + ' ↓').width) + 6,
          x0 = 13.5;
        c.fillStyle = 'rgba(0,0,0,.25)';
        rrect(c, x0 + 0.3, yy - 6.4, tw, 12.4, 3);
        c.fill();
        c.fillStyle = '#2A2D3A';
        rrect(c, x0, yy - 7, tw, 12.4, 3);
        c.fill();
        c.beginPath();
        c.moveTo(x0 + 0.2, yy - 3);
        c.lineTo(x0 - 2.6, yy - 0.8);
        c.lineTo(x0 + 0.2, yy + 1.4);
        c.fill();
        c.fillStyle = '#fff';
        c.textAlign = 'left';
        c.fillText(t1, x0 + 3, yy - 2.4);
        c.fillText(t2 + ' ↓', x0 + 3, yy + 2.4);
        c.restore();
        c.fillStyle = `rgba(242,85,154,${0.5 + 0.5 * pu})`;
        c.beginPath();
        c.moveTo(4.2, 96 + pu * 10);
        c.lineTo(9.8, 96 + pu * 10);
        c.lineTo(7, 100 + pu * 10);
        c.fill();
      }
      c.globalAlpha = 1;
      c.restore();
      /* right: spin disc */
      c.save();
      c.translate(poolDim.dx + poolDim.dx / 2, poolDim.dy);
      c.globalAlpha = mine ? 1 : 0.4;
      {
        const X = poolDim.sx,
          Y = poolDim.sy,
          Q = poolDim.sr;
        if (poolDim.big) circ(c, X + 0.2, Y + 0.9, Q, 'rgba(50,8,32,.35)');
        circ(c, X, Y, Q, '#fff');
        c.strokeStyle = '#A8A8B0';
        c.lineWidth = 0.4;
        c.beginPath();
        c.arc(X, Y, Q, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = 'rgba(0,0,0,.12)';
        c.lineWidth = 0.25;
        c.beginPath();
        c.moveTo(X - Q * 0.8, Y);
        c.lineTo(X + Q * 0.8, Y);
        c.moveTo(X, Y - Q * 0.8);
        c.lineTo(X, Y + Q * 0.8);
        c.stroke();
        circ(c, X + st.spin.x * Q, Y + st.spin.y * Q, Q * 0.24, '#E5262B');
        circ(c, X + st.spin.x * Q - Q * 0.06, Y + st.spin.y * Q - Q * 0.07, Q * 0.06, 'rgba(255,255,255,.6)');
      }
      c.globalAlpha = 1;
      c.restore();
    },
  },
  async act(a, t, g) {
    if (a === 'pool-start' || a === 'pool-again') return this.start();
    if (a === 'pool-aim') {
      try {
        localStorage.setItem('gn2-pool-aim', t.dataset.v);
      } catch (e) {
        report(e);
      }
      closeModal();
      return;
    }
    if (a === 'pool-spin0') {
      if (CV.cur && CV.cur.st.spin) CV.cur.st.spin = { x: 0, y: 0 };
      closeModal();
      return;
    }
  },
};
