/* Made by tools/one-phone-screens.js from public/games/tvhockey.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvhockey. Change it there. */
(() => {
// Air Hockey: colours, names and the table
/*
 * Air Hockey on the TV, 2-5 players. The TV runs the table: puck physics (same feel as the phone Air
 * Hockey: puck 4.4, mallet 7.2, 0.92 rail bounce, same hit math), goals and lives; each phone is a
 * pad you drag your mallet on. 2 players: the long table, first to 7. 3-5 players: one side of the
 * table each, a goal in every side, lose a life per goal, last one standing wins. A seat that leaves
 * the TV is played by the computer.
 */
const { esc } = L;
const paint = (el, h) => {
  if (el.__hk === h && el.firstChild) return false;
  el.__hk = h;
  return L.paint(el, h);
};
const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
const nm = (S, s) => esc((S.names || {})[s] || s);
const MR = 7.2,
  PR = 4.4,
  FR = 0.9935,
  VMAX = 205,
  START_MS = 3000,
  GOAL_MS = 1800;
/* table geometry */
// sides in drawing order; each: a, b (ends), len, u (unit along), n (unit inward), mid, owner seat or null, goal half-width, zone depth
function table(P) {
  const K = P.length,
    sides = [];
  const mk = (a, b, owner, gw, depth, tanHalf) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy),
      u = [dx / len, dy / len];
    return { a, b, len, u, n: null, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], owner, gw, depth, tanHalf };
  };
  let V, cx, cy;
  if (K === 2) {
    const W = 170,
      H = 100;
    cx = W / 2;
    cy = H / 2;
    V = [
      [0, 0],
      [W, 0],
      [W, H],
      [0, H],
    ];
    sides.push(
      mk([0, H], [0, 0], P[0], 17, W / 2 - 2 * MR, Infinity),
      mk([0, 0], [W, 0], null),
      mk([W, 0], [W, H], P[1], 17, W / 2 - 2 * MR, Infinity),
      mk([W, H], [0, H], null),
    );
  } else {
    const len = 112,
      Rp = len / (2 * Math.sin(Math.PI / K)),
      ap = Rp * Math.cos(Math.PI / K),
      alpha = ((K - 2) * Math.PI) / K;
    cx = 0;
    cy = 0;
    V = Array.from({ length: K }, (_, j) => {
      const t = Math.PI / 2 - Math.PI / K + (2 * Math.PI * j) / K;
      return [Rp * Math.cos(t), Rp * Math.sin(t)];
    });
    for (let j = 0; j < K; j++)
      sides.push(mk(V[j], V[(j + 1) % K], P[j], len * 0.19, ap * 0.6 - MR, Math.tan(alpha / 2)));
  }
  sides.forEach(sd => {
    sd.gw0 = sd.gw;
    let n = [-sd.u[1], sd.u[0]];
    if ((cx - sd.mid[0]) * n[0] + (cy - sd.mid[1]) * n[1] < 0) n = [-n[0], -n[1]];
    sd.n = n;
  });
  const xs = V.map(v => v[0]),
    ys = V.map(v => v[1]);
  return {
    K,
    sides,
    V,
    c: [cx, cy],
    box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    side: s => sides.find(x => x.owner === s),
  };
}
// a phone's pad position (u across the goal, v out from it) to a spot on the table
function zonePt(sd, u, v) {
  const dist = MR + 1 + v * sd.depth,
    hw = Math.max(3, sd.len / 2 - MR - 2 - (Number.isFinite(sd.tanHalf) ? dist / sd.tanHalf : 0));
  return [sd.mid[0] + sd.u[0] * u * hw + sd.n[0] * dist, sd.mid[1] + sd.u[1] * u * hw + sd.n[1] * dist];
}

// Air Hockey: a new round, and the sounds
/* simulation (TV only) */
let W = null; // the live table
function fresh(S) {
  const p = S.pub,
    T = table(p.P),
    M = {};
  p.P.forEach(s => {
    const sd = T.side(s),
      h = zonePt(sd, 0, 0.12);
    M[s] = { x: h[0], y: h[1], vx: 0, vy: 0, tx: h[0], ty: h[1], u: 0, v: 0.12, at: 0, bot: false };
  });
  W = {
    gid: p.gid,
    T,
    M,
    akey: p.P.join(','),
    pk: { x: T.c[0], y: T.c[1], vx: 0, vy: 0, live: false },
    last: null,
    lastHit: 0,
    goalAt: 0,
    goalOn: null,
    dropAt: p.t0 + START_MS,
    fx: [],
    stats: { fast: 0, fastBy: null, saves: {} },
    still: 0,
    sent: {},
    lastSfx: 0,
  };
  return W;
}
function sfx(k, seat) {
  const n = performance.now();
  if (n - W.lastSfx < 70 && k !== 'goal') return;
  W.lastSfx = n;
  if (k === 'hit')
    try {
      window.PP && PP.hit('puck');
    } catch (error) {
      report(error);
    }
  /* hit */ L.sfx(k === 'hit' ? 'hit' : k === 'wall' ? 'tok' : k === 'goal' ? 'score' : k, { seat });
} // kit sounds; the mallet's player feels the hit

// Air Hockey: mallets, puck and goals
function hit(P, m) {
  const dx = P.x - m.x,
    dy = P.y - m.y,
    d = Math.hypot(dx, dy),
    R = MR + PR;
  if (d >= R || d < 1e-6) return false;
  const nx = dx / d,
    ny = dy / d;
  P.x = m.x + nx * R;
  P.y = m.y + ny * R;
  const rvx = P.vx - m.vx,
    rvy = P.vy - m.vy,
    vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    P.vx -= 1.9 * vn * nx;
    P.vy -= 1.9 * vn * ny;
  }
  P.vx += m.vx * 0.35;
  P.vy += m.vy * 0.35;
  const sp = Math.hypot(P.vx, P.vy);
  if (sp > VMAX) {
    P.vx *= VMAX / sp;
    P.vy *= VMAX / sp;
  }
  return true;
}
function step(S, dt, now) {
  const p = S.pub,
    alive = s => (p.left[s] || 0) > 0,
    on = s => {
      const x = S.seats && S.seats[s];
      return !x || (x.on !== false && !x.bot);
    }; // on one phone the computer's seat is 'on' too
  // when someone is knocked out the table closes in around the players still in (between points, while the puck is off)
  const inP = p.P.filter(alive),
    key = inP.join(',');
  if (key !== W.akey && !W.pk.live && inP.length >= 2) {
    W.akey = key;
    W.T = table(inP);
    inP.forEach(s => {
      const h = zonePt(W.T.side(s), 0, 0.12);
      Object.assign(W.M[s], { x: h[0], y: h[1], vx: 0, vy: 0, u: 0, v: 0.12 });
    });
    W.pk.x = W.T.c[0];
    W.pk.y = W.T.c[1];
  }
  const T = W.T;
  // a long point: after 20 s with no goal, every goal mouth slowly widens (up to 1.7x at 50 s), back to normal after the next goal
  W.grow = W.pk.live && W.ptAt ? Math.max(0, Math.min(1, (now - W.ptAt - 20000) / 30000)) : 0;
  for (const sd of T.sides) if (sd.gw0) sd.gw = Math.min(sd.gw0 * (1 + 0.7 * W.grow), sd.len / 2 - PR * 1.5);
  // mallets chase their phone's finger (or the computer, for a seat that left)
  for (const s of p.P) {
    const m = W.M[s],
      sd = T.side(s);
    if (!alive(s)) continue;
    m.bot = !on(s);
    if (m.bot) bot(m, sd, dt);
    const t = zonePt(sd, m.u, m.v);
    m.tx = t[0];
    m.ty = t[1];
    const px = m.x,
      py = m.y,
      k = Math.min(1, dt * (m.bot ? 9 : m.drag ? 34 : 24));
    m.x += (m.tx - m.x) * k;
    m.y += (m.ty - m.y) * k;
    m.vx = (m.x - px) / Math.max(dt, 1e-3);
    m.vy = (m.y - py) / Math.max(dt, 1e-3);
  }
  const P = W.pk;
  if (!P.live) {
    if (now >= W.dropAt && p.phase === 'play') {
      P.live = true;
      P.x = T.c[0];
      P.y = T.c[1];
      // the puck starts drifting toward whoever just let a goal in (or someone at random at the start)
      const toward =
          W.goalOn && alive(W.goalOn)
            ? W.goalOn
            : p.P.filter(alive)[Math.floor(Math.random() * p.P.filter(alive).length)],
        sd = T.side(toward);
      const sp = 34;
      P.vx = -sd.n[0] * sp + (Math.random() - 0.5) * 8;
      P.vy = -sd.n[1] * sp + (Math.random() - 0.5) * 8;
      W.goalOn = null;
      W.ptAt = now;
      sfx('pop');
    }
    return;
  }
  const n = Math.ceil(dt / 0.004),
    h = dt / n;
  for (let i = 0; i < n; i++) {
    P.x += P.vx * h;
    P.y += P.vy * h;
    for (const sd of T.sides) {
      const rx = P.x - sd.a[0],
        ry = P.y - sd.a[1],
        along = rx * sd.u[0] + ry * sd.u[1],
        dist = rx * sd.n[0] + ry * sd.n[1];
      const open = sd.owner && alive(sd.owner) && Math.abs(along - sd.len / 2) < sd.gw - PR * 0.3;
      if (open) {
        if (dist < -PR * 1.2) {
          goal(S, sd.owner, now);
          return;
        }
        continue;
      }
      // goal posts: the ends of an open mouth
      if (dist < PR && along > -PR && along < sd.len + PR) {
        const vn = P.vx * sd.n[0] + P.vy * sd.n[1];
        P.x += sd.n[0] * (PR - dist);
        P.y += sd.n[1] * (PR - dist);
        if (vn < 0) {
          P.vx -= 1.92 * vn * sd.n[0];
          P.vy -= 1.92 * vn * sd.n[1];
          if (vn < -8) sfx('wall');
        }
      }
    }
    for (const sd of T.sides)
      if (sd.owner && alive(sd.owner))
        for (const e of [-1, 1]) {
          const t = sd.len / 2 + e * sd.gw,
            qx = sd.a[0] + sd.u[0] * t,
            qy = sd.a[1] + sd.u[1] * t,
            dx = P.x - qx,
            dy = P.y - qy,
            d = Math.hypot(dx, dy);
          if (d < PR && d > 1e-6) {
            const nx = dx / d,
              ny = dy / d,
              vn = P.vx * nx + P.vy * ny;
            P.x = qx + nx * PR;
            P.y = qy + ny * PR;
            if (vn < 0) {
              P.vx -= 1.9 * vn * nx;
              P.vy -= 1.9 * vn * ny;
              sfx('wall');
            }
          }
        }
    for (const s of p.P) {
      if (!alive(s)) continue;
      const m = W.M[s];
      if (hit(P, m)) {
        if (now - W.lastHit > 90 || W.last !== s) {
          sfx('hit', s);
          const sd = T.side(s),
            toward = -(P.vx * sd.n[0] + P.vy * sd.n[1]);
          // a save: stopping a puck that was flying at your own goal
          if (W.inbound === s) {
            W.stats.saves[s] = (W.stats.saves[s] || 0) + 1;
            W.inbound = null;
          }
          if (toward < 0) {
            /* shot away */
          }
        }
        W.lastHit = now;
        if (W.last !== s) W.prev = W.last;
        W.last = s;
        const sp = Math.hypot(P.vx, P.vy) * 0.3;
        if (sp > W.stats.fast) {
          W.stats.fast = Math.round(sp);
          W.stats.fastBy = s;
        }
      }
    }
  }
  P.vx *= Math.pow(FR, dt * 60);
  P.vy *= Math.pow(FR, dt * 60);
  // who is the puck flying at (for saves)
  W.inbound = null;
  for (const sd of T.sides) {
    if (!sd.owner || !alive(sd.owner)) continue;
    const rx = P.x - sd.mid[0],
      ry = P.y - sd.mid[1],
      dist = rx * sd.n[0] + ry * sd.n[1],
      vn = P.vx * sd.n[0] + P.vy * sd.n[1];
    if (vn < -40 && dist / -vn < 0.45 && Math.abs(rx * sd.u[0] + ry * sd.u[1]) < sd.gw + 4) W.inbound = sd.owner;
  }
  // a puck that came to rest gets a nudge; one that slipped off the table comes back to the middle
  // a puck that stops, or drifts slowly where no mallet can reach it (the middle, an out player's corner), is sent off toward someone still in
  const sp = Math.hypot(P.vx, P.vy),
    near = p.P.some(s => {
      if (!alive(s)) return false;
      const sd = T.side(s),
        rx = P.x - sd.mid[0],
        ry = P.y - sd.mid[1];
      return rx * sd.n[0] + ry * sd.n[1] < sd.depth + MR + PR + 2 && Math.abs(rx * sd.u[0] + ry * sd.u[1]) < sd.len / 2;
    });
  W.still = sp < 4 || (sp < 28 && !near) ? W.still + dt : 0;
  if (W.still > (sp < 4 ? 2.5 : 2)) {
    W.still = 0;
    const live = p.P.filter(alive),
      sd = T.side(live[Math.floor(Math.random() * live.length)]),
      tx = sd.mid[0] + sd.n[0] * (sd.depth * 0.5) - P.x,
      ty = sd.mid[1] + sd.n[1] * (sd.depth * 0.5) - P.y,
      d = Math.hypot(tx, ty) || 1;
    P.vx = (tx / d) * 48;
    P.vy = (ty / d) * 48;
    W.nudges = (W.nudges || 0) + 1;
  }
  if (!inside(T, P.x, P.y)) {
    P.x = T.c[0];
    P.y = T.c[1];
    P.vx = P.vy = 0;
  }
}
function inside(T, x, y) {
  return T.sides.every(sd => (x - sd.a[0]) * sd.n[0] + (y - sd.a[1]) * sd.n[1] > -PR * 3);
}
/*
 * the computer plays like a person: it guards with a little delay and the odd misread (more when a
 * rally drags on), lines up behind the puck and shoots at a goal
 */
function bot(m, sd, dt) {
  const P = W.pk,
    lv = { easy: [5, 0.42, 0.5], hard: [9, 0.16, 0.95] }[((L.state || {}).settings || {}).level] || [7, 0.28, 0.75],
    A = m.ai || (m.ai = { e: 0, inb: false, tg: null });
  const rx = P.x - sd.mid[0],
    ry = P.y - sd.mid[1],
    along = rx * sd.u[0] + ry * sd.u[1],
    dist = rx * sd.n[0] + ry * sd.n[1],
    vn = P.vx * sd.n[0] + P.vy * sd.n[1],
    va = P.vx * sd.u[0] + P.vy * sd.u[1];
  const mx = m.x - sd.mid[0],
    my = m.y - sd.mid[1],
    ma = mx * sd.u[0] + my * sd.u[1],
    md = mx * sd.n[0] + my * sd.n[1],
    reach = sd.depth + MR,
    R = MR + PR;
  const inb = P.live && vn < -12;
  if (inb && !A.inb)
    A.e =
      Math.random() < lv[1] + 0.35 * (W.grow || 0)
        ? (Math.random() < 0.5 ? -1 : 1) * (R + Math.random() * 8)
        : (Math.random() - 0.5) * 7;
  if (inb !== A.inb) {
    A.inb = inb;
    A.tg = null;
  }
  let a = Math.max(-sd.gw, Math.min(sd.gw, along * 0.55)),
    d = MR + 4,
    k = lv[0];
  if (inb && dist > md) {
    const t = Math.min(0.8, (dist - md) / Math.max(20, -vn));
    a = Math.max(-sd.gw - 4, Math.min(sd.gw + 4, along + va * t * lv[2])) + A.e;
  }
  if (P.live && dist < reach + PR && vn > -70 && !(inb && Math.abs(A.e) > R)) {
    // the puck is on our side and not too fast: go behind it and hit it at a goal
    if (!A.tg) {
      const o = W.T.sides.filter(x => x.owner && x !== sd && ((L.state.pub.left || {})[x.owner] || 0) > 0),
        g = o[Math.floor(Math.random() * o.length)];
      const j = (Math.random() - 0.5) * (g ? g.gw * 2.2 : 0);
      A.tg = g ? [g.mid[0] + g.u[0] * j, g.mid[1] + g.u[1] * j] : [W.T.c[0], W.T.c[1]];
      A.go = false;
    }
    const tx = A.tg[0] - P.x,
      ty = A.tg[1] - P.y,
      tl = Math.hypot(tx, ty) || 1,
      da = (tx * sd.u[0] + ty * sd.u[1]) / tl,
      dn = (tx * sd.n[0] + ty * sd.n[1]) / tl,
      ba = along - da * (R + 5),
      bd = Math.max(MR + 1, dist - dn * (R + 5));
    if (md > dist - 2) {
      a = along + (ma > along ? 1 : -1) * (R + 2);
      d = MR + 1;
      k = 10;
    } // it got behind the mallet: come back round it
    else if (A.go || Math.hypot(ma - ba, md - bd) < 4) {
      A.go = true;
      a = along + da * 6;
      d = dist + dn * 6;
      k = 13;
    } else {
      a = ba;
      d = bd;
      k = 10;
    }
  }
  const dd = Math.max(MR + 1, Math.min(MR + 1 + sd.depth, d)),
    hw = Math.max(3, sd.len / 2 - MR - 2 - (Number.isFinite(sd.tanHalf) ? dd / sd.tanHalf : 0)),
    u = Math.max(-1, Math.min(1, a / hw)),
    v = (dd - MR - 1) / sd.depth,
    q = Math.min(1, dt * k);
  m.u += (u - m.u) * q;
  m.v += (v - m.v) * q;
}
function goal(S, on, now) {
  const p = S.pub,
    P = W.pk,
    ok = x => x && x !== on && (p.left[x] || 0) > 0;
  // credit: the last other player to touch it (a deflection off your own mallet still counts for the shooter); 2 players: always the other one
  const inP = p.P.filter(x => (p.left[x] || 0) > 0),
    by =
      inP.length === 2 && inP.includes(on) ? inP.find(x => x !== on) : ok(W.last) ? W.last : ok(W.prev) ? W.prev : null;
  P.live = false;
  P.vx = P.vy = 0;
  W.goalOn = on;
  W.dropAt = now + GOAL_MS;
  W.fx.push({ k: 'goal', on, by, t: now });
  W.last = W.prev = null;
  L.sfx('ding');
  setTimeout(() => {
    L.sfx('pop');
  }, 180);
  L.g('stats', { v: W.stats });
  L.g('goal', { on, by });
}

// Air Hockey: draws the table on the big screen
/* drawing */
function draw(el, S, now) {
  const cv = el.querySelector('canvas.hytbl'),
    c = cv.getContext('2d'),
    p = S.pub,
    T = W.T,
    alive = s => (p.left[s] || 0) > 0;
  const [x0, y0, x1, y1] = T.box,
    bw = x1 - x0,
    bh = y1 - y0,
    sc = Math.min(
      (T.K === 2 && window.GamePlayers3d && GamePlayers3d.on ? 1430 : 1680) / bw /* room for the players at the ends */,
      (T.K === 2 ? 930 : 860) / bh,
    ),
    ox = 960 - (x0 + bw / 2) * sc,
    oy = (T.K === 2 ? 560 : 580) - (y0 + bh / 2) * sc;
  W.view = { sc, ox, oy };
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, 1920, 1080);
  c.setTransform(sc, 0, 0, sc, ox, oy);
  const poly = () => {
    c.beginPath();
    T.V.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])));
    c.closePath();
  };
  // rails, then the ice
  c.save();
  c.shadowColor = 'rgba(150,40,90,.32)';
  c.shadowBlur = 40;
  c.shadowOffsetY = 16;
  poly();
  c.lineJoin = 'round';
  c.lineWidth = 15;
  c.strokeStyle = '#FFFFFF';
  c.stroke();
  c.restore(); // white rail
  for (const sd of T.sides
    .slice()
    .sort((a, b) => !!b.owner - !!a.owner) /* plain rails last, so no colour hooks round a corner */) {
    c.beginPath();
    c.moveTo(sd.a[0], sd.a[1]);
    c.lineTo(sd.b[0], sd.b[1]);
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.strokeStyle = sd.owner ? (alive(sd.owner) ? colOf(S, sd.owner) : '#B9B6C2') : '#F2A7C8';
    c.stroke();
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(255,255,255,.6)';
    c.stroke();
  } // gloss
  poly();
  const g = c.createRadialGradient(T.c[0], T.c[1], 5, T.c[0], T.c[1], bw * 0.7);
  g.addColorStop(0, '#FAFDFF');
  g.addColorStop(1, '#DCEBFA');
  c.fillStyle = g;
  c.fill();
  c.save();
  poly();
  c.clip();
  c.fillStyle = 'rgba(31,107,255,.08)';
  for (let x = x0 + 4; x < x1; x += 7)
    for (let y = y0 + 4; y < y1; y += 7) {
      c.beginPath();
      c.arc(x, y, 0.4, 0, 7);
      c.fill();
    }
  // center circle, zone lines in each player's color
  c.strokeStyle = 'rgba(229,50,43,.45)';
  c.lineWidth = 0.8;
  c.beginPath();
  c.arc(T.c[0], T.c[1], 13, 0, 7);
  c.stroke();
  c.fillStyle = 'rgba(229,50,43,.45)';
  c.beginPath();
  c.arc(T.c[0], T.c[1], 1.6, 0, 7);
  c.fill();
  if (T.K === 2) {
    c.beginPath();
    c.moveTo(T.c[0], y0);
    c.lineTo(T.c[0], y1);
    c.stroke();
  }
  for (const sd of T.sides) {
    if (!sd.owner) continue;
    const col = alive(sd.owner) ? colOf(S, sd.owner) : '#9aa3ad';
    c.globalAlpha = 0.22;
    c.strokeStyle = col;
    c.lineWidth = 1;
    c.setLineDash([2.5, 2]);
    c.beginPath();
    const A = zonePt(sd, -1, 1),
      B = zonePt(sd, 1, 1),
      A0 = zonePt(sd, -1, 0),
      B0 = zonePt(sd, 1, 0);
    c.moveTo(A0[0] - sd.n[0] * (MR + 1), A0[1] - sd.n[1] * (MR + 1));
    c.lineTo(A[0], A[1]);
    c.lineTo(B[0], B[1]);
    c.lineTo(B0[0] - sd.n[0] * (MR + 1), B0[1] - sd.n[1] * (MR + 1));
    c.stroke();
    c.setLineDash([]);
    c.globalAlpha = 1;
    // goal crease
    c.strokeStyle = col;
    c.globalAlpha = 0.45;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(
      sd.mid[0],
      sd.mid[1],
      sd.gw + 4,
      Math.atan2(sd.n[1], sd.n[0]) - Math.PI / 2,
      Math.atan2(sd.n[1], sd.n[0]) + Math.PI / 2,
    );
    c.stroke();
    c.globalAlpha = 1;
  }
  c.restore();
  // goal mouths: dark slots in the rail
  for (const sd of T.sides) {
    if (!sd.owner || !alive(sd.owner)) continue;
    const a = sd.len / 2 - sd.gw,
      b = sd.len / 2 + sd.gw;
    c.beginPath();
    c.moveTo(sd.a[0] + sd.u[0] * a, sd.a[1] + sd.u[1] * a);
    c.lineTo(sd.a[0] + sd.u[0] * b, sd.a[1] + sd.u[1] * b);
    c.lineWidth = 8.5;
    c.lineCap = 'butt';
    c.strokeStyle = colOf(S, sd.owner);
    c.stroke();
    c.strokeStyle = 'rgba(42,45,58,.4)';
    c.stroke();
    c.lineWidth = 1.6;
    c.setLineDash([0.7, 1.5]);
    c.strokeStyle = 'rgba(255,255,255,.4)';
    c.stroke();
    c.setLineDash([]);
    // goal in the player's colour + net
    for (const t of [a, b]) {
      c.beginPath();
      c.arc(sd.a[0] + sd.u[0] * t, sd.a[1] + sd.u[1] * t, 2.6, 0, 7);
      c.fillStyle = '#fff';
      c.fill();
      c.lineWidth = 1.2;
      c.strokeStyle = colOf(S, sd.owner);
      c.stroke();
    }
  }
  // each player's spot on the floor, in their colour
  if (T.K > 2 && W.feet)
    for (const [s, fx, fy] of W.feet) {
      c.globalAlpha = alive(s) ? 0.5 : 0.15;
      c.fillStyle = colOf(S, s);
      c.beginPath();
      c.ellipse((fx * 1920 - ox) / sc, (fy * 1080 - oy) / sc, 88 / sc, 26 / sc, 0, 0, 7);
      c.fill();
      c.globalAlpha = 1;
    }
  // a ring where the puck was hit
  const rings = (W.rings = (W.rings || []).filter(q => now - q.t < 380));
  if (W.lastHit && W.lastHit !== W.ringAt) {
    W.ringAt = W.lastHit;
    const m = W.M[W.last];
    if (m && Math.hypot(W.pk.vx, W.pk.vy) > 45)
      rings.push({ x: (W.pk.x + m.x) / 2, y: (W.pk.y + m.y) / 2, t: now, col: colOf(S, W.last) });
  }
  for (const q of rings) {
    const k = (now - q.t) / 380;
    c.globalAlpha = 1 - k;
    c.strokeStyle = q.col;
    c.lineWidth = 1.6 * (1 - k) + 0.3;
    c.beginPath();
    c.arc(q.x, q.y, 4 + k * 13, 0, 7);
    c.stroke();
    c.globalAlpha = 1;
  }
  // puck (a fast one leaves a streak in the colour of whoever hit it)
  const P = W.pk;
  const tail = (W.tail = P.live ? W.tail || [] : []);
  if (P.live) {
    const sp = Math.hypot(P.vx, P.vy);
    tail.push([P.x, P.y, now]);
    while (now - tail[0][2] > 220) tail.shift();
    if (sp > 60 && W.last) {
      c.lineCap = 'round';
      c.strokeStyle = colOf(S, W.last);
      for (let k = 1; k < tail.length; k++) {
        c.globalAlpha = ((0.45 * k) / tail.length) * Math.min(1, sp / 140);
        c.lineWidth = (PR * 1.9 * k) / tail.length;
        c.beginPath();
        c.moveTo(tail[k - 1][0], tail[k - 1][1]);
        c.lineTo(tail[k][0], tail[k][1]);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    c.fillStyle = 'rgba(0,0,0,.2)';
    c.beginPath();
    c.ellipse(P.x + 0.6, P.y + 1, PR, PR * 0.9, 0, 0, 7);
    c.fill();
    c.fillStyle = '#2A2D3A';
    c.beginPath();
    c.arc(P.x, P.y, PR, 0, 7);
    c.fill();
    c.strokeStyle = '#F2559A';
    c.lineWidth = 0.6;
    c.beginPath();
    c.arc(P.x, P.y, PR * 0.6, 0, 7);
    c.stroke();
  }
  // mallet bodies (faces are HTML on top)
  for (const s of p.P) {
    if (!alive(s)) continue;
    const m = W.M[s],
      col = colOf(S, s);
    {
      const gi = window.GameItems ? GameItems.forSeat(S, s, 'mallet', col, colOf) : null;
      if (gi && gi.st && GameItems.mallet(c, m.x, m.y, MR, gi.col, gi.st)) continue;
    }
    c.fillStyle = 'rgba(0,0,0,.22)';
    c.beginPath();
    c.ellipse(m.x + 0.8, m.y + 1.4, MR, MR * 0.9, 0, 0, 7);
    c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.arc(m.x, m.y, MR, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)';
    c.beginPath();
    c.arc(m.x, m.y, MR * 0.8, 0, 7);
    c.fill();
  }
  // DOM: faces on the mallets, name plates by each goal
  const X = x => ox + x * sc,
    Y = y => oy + y * sc;
  el.querySelectorAll('.hymal').forEach(d => {
    const s = d.dataset.s,
      m = W.M[s];
    d.style.transform = `translate(${X(m.x).toFixed(1)}px,${Y(m.y).toFixed(1)}px)`;
    d.style.opacity = alive(s) ? 1 : 0;
    d.classList.toggle('bot', !!m.bot);
  });
  let oi = 0;
  el.querySelectorAll('.hyplate').forEach(d => {
    const sd = T.side(d.dataset.s);
    if (!sd) {
      d.style.left = '170px';
      d.style.top = 190 + 84 * oi++ + 'px';
      return;
    }
    const off = (Math.abs(sd.n[0]) * d.offsetWidth) / 2 + (Math.abs(sd.n[1]) * d.offsetHeight) / 2 + 22;
    let x = X(sd.mid[0]) - sd.n[0] * off,
      y = Y(sd.mid[1]) - sd.n[1] * off;
    // a plate under the table would sit behind the app's bottom banner: put it beside that side's left end instead
    if (y > 900) {
      x = Math.max(X(sd.a[0]), X(sd.b[0])) + d.offsetWidth / 2 + (T.K > 2 ? 58 : 22);
      y = Y(sd.mid[1]) - (T.K > 2 ? 12 : 150); // beside your own goal, on the side where you stand
    }
    {
      const w = d.offsetWidth,
        h = d.offsetHeight;
      if (x - w / 2 < 8 || x + w / 2 > 1912) {
        const o2 = (Math.abs(sd.n[0]) * w) / 2 + (Math.abs(sd.n[1]) * h) / 2 + 40;
        x = X(sd.mid[0]) + sd.n[0] * o2;
        y = Y(sd.mid[1]) + sd.n[1] * o2 - (Math.abs(sd.n[0]) > 0.5 ? 230 : 0);
        x = Math.max(8 + w / 2, Math.min(1912 - w / 2, x));
        y = Math.max(8 + h / 2, Math.min(1072 - h / 2, y));
      }
    }
    d.style.left = x.toFixed(0) + 'px';
    d.style.top = y.toFixed(0) + 'px';
  });
}

// Air Hockey: names, and how the TV and the phones look
function plateHTML(S, s) {
  const p = S.pub,
    left = p.left[s] || 0;
  return `${L.av(s)}<div><b>${nm(S, s)}</b><span class="lv">${left ? Array.from({ length: p.lives }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('') : '<em>OUT</em>'}</span></div>`;
}
addStyles(`
      html.ingame:has(.hytv) .tvtop,
      html.ingame:has(.hytv) #host,
      html.ingame:has(.hytv) #bubble {
        display: none !important;
      }
      html.ingame:has(.hytv) #stage {
        top: 0;
        padding: 0;
      }
      .hytv {
        position: absolute;
        inset: 0;
        overflow: hidden;
        font-family: "Lavi Text", ui-rounded, system-ui, sans-serif;
        color: #fff;
        background: radial-gradient(ellipse at 50% 40%, #1d4f9c, #0d2552 60%, #06122b);
      }
      .hytv canvas {
        position: absolute;
        left: 0;
        top: 0;
        width: 1920px;
        height: 1080px;
      }
      .hymal {
        position: absolute;
        left: 0;
        top: 0;
        width: 64px;
        height: 64px;
        margin: -32px 0 0 -32px;
        z-index: 2;
        will-change: transform;
        transition: opacity 0.4s;
      }
      :root .hymal .av {
        width: 64px !important;
        height: 64px !important;
        overflow: hidden;
        display: grid;
        border-radius: 50%;
        background: #fff;
        box-shadow:
          0 0 0 4px var(--pc),
          0 4px 10px rgba(0, 0, 0, 0.35);
        border: 0 !important;
        box-sizing: border-box;
      }
      :root .hymal .av > * {
        width: 100% !important;
        height: 100% !important;
        border: 0 !important;
        box-sizing: border-box;
      }
      .hymal.bot::after {
        display: none;
        content: "";
        position: absolute;
        left: 50%;
        top: -22px;
        transform: translateX(-50%);
        font:
          900 15px "Lavi Text",
          sans-serif;
        background: #0b1b33;
        padding: 1px 8px;
        border-radius: 9px;
      }
      .hyplate {
        position: absolute;
        transform: translate(-50%, -50%);
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 18px 8px 8px;
        border-radius: 999px;
        background: rgba(6, 18, 43, 0.82);
        border: 4px solid var(--pc);
        z-index: 3;
        white-space: nowrap;
      }
      :root .hyplate .av {
        width: 52px !important;
        height: 52px !important;
        overflow: hidden;
        display: grid;
        border-radius: 50%;
        background: #fff;
        border: 0 !important;
        box-sizing: border-box;
      }
      :root .hyplate .av > * {
        width: 100% !important;
        height: 100% !important;
        border: 0 !important;
        box-sizing: border-box;
      }
      .hyplate b {
        display: block;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        font-size: 28px;
        line-height: 1;
      }
      .hyplate .lv {
        display: flex;
        gap: 5px;
        margin-top: 5px;
      }
      .hyplate .lv i {
        width: 15px;
        height: 15px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.2);
      }
      .hyplate .lv i.on {
        background: #ffc1da;
        box-shadow: 0 0 6px #f2559a;
      }
      .hyplate em {
        font-style: normal;
        font-weight: 900;
        font-size: 18px;
        color: #ff8f8f;
      }
      .hyplate.out {
        opacity: 0.55;
        border-color: #7d8796;
      }
      .hymsg {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        z-index: 5;
        text-align: center;
        pointer-events: none;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        text-shadow: 0 6px 0 rgba(0, 0, 0, 0.35);
      }
      .hymsg .big {
        font-size: 190px;
        line-height: 1;
        color: #ffc1da;
        animation: hypop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) both;
      }
      .hymsg .sub {
        display: inline-block;
        font-size: 40px;
        margin-top: 10px;
        padding: 8px 26px;
        border-radius: 22px;
        background: rgba(6, 18, 43, 0.82);
        text-shadow: none;
      }
      .hymsg .sub.grow {
        position: relative;
        top: -430px;
        font-size: 30px;
        white-space: nowrap;
        color: #ffc1da;
      }
      .hymsg .goal {
        font-size: 170px;
        line-height: 1;
        color: var(--c);
        -webkit-text-stroke: 20px #fff;
        paint-order: stroke;
        animation: hypop 0.45s cubic-bezier(0.2, 1.6, 0.4, 1) both;
      }
      @keyframes hypop {
        from {
          transform: scale(0.3);
          opacity: 0;
        }
      }
      .hyban {
        position: absolute;
        left: 40px;
        top: 30px;
        padding: 12px 24px;
        border-radius: 22px;
        background: rgba(6, 18, 43, 0.78);
        border-left: 12px solid #f2559a;
        z-index: 4;
      }
      .hyban b {
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        font-size: 40px;
        line-height: 1;
      }
      .hyban span {
        display: block;
        font-size: 20px;
        font-weight: 700;
        opacity: 0.85;
        margin-top: 3px;
      }
      .hyset {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(#173a78, #0b1f47);
        border: 6px solid #f2559a;
        border-radius: 34px;
        padding: 34px 60px;
        text-align: center;
        box-shadow: 0 18px 60px rgba(0, 0, 0, 0.5);
        min-width: 860px;
        z-index: 6;
      }
      .hyset h1 {
        margin: 0;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        font-size: 84px;
        color: #ffc1da;
        text-shadow: 0 6px 0 rgba(0, 0, 0, 0.45);
      }
      .hyset p {
        font-size: 28px;
        font-weight: 700;
        margin: 10px 0;
      }
      .hyset .ppl {
        display: flex;
        justify-content: center;
        gap: 26px;
        margin: 22px 0;
      }
      .hyset .ppl > div {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        font-size: 22px;
        font-weight: 700;
      }
      :root .hyset .ppl .av {
        width: 84px !important;
        height: 84px !important;
        overflow: hidden;
        display: grid;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 0 0 5px var(--pc);
        border: 0 !important;
        box-sizing: border-box;
      }
      :root .hyset .ppl .av > * {
        width: 100% !important;
        height: 100% !important;
        border: 0 !important;
        box-sizing: border-box;
      }
      .hyset .how {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin-top: 20px;
      }
      .hyset .how div {
        background: rgba(255, 255, 255, 0.08);
        border-radius: 20px;
        padding: 14px;
        font-size: 21px;
        font-weight: 700;
      }
      .hyset .how b {
        display: block;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        font-size: 30px;
        color: #ffc1da;
      }

      .hyp {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        width: 100%;
        text-align: center;
      }
      .hyhd {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
      .hyp .hyt {
        font-size: 22px;
        font-weight: 900;
      }
      .hyp .sub {
        font-size: 15px;
        font-weight: 700;
        opacity: 0.8;
      }
      .hypad {
        position: relative;
        width: 100%;
        height: max(260px, calc(100dvh - 210px));
        border-radius: 26px;
        background:
          radial-gradient(circle at 50% 0, transparent 74px, rgba(242, 85, 154, 0.5) 75px 78px, transparent 79px),
          linear-gradient(rgba(242, 85, 154, 0.5), rgba(242, 85, 154, 0.5)) 0 6px/100% 4px no-repeat,
          radial-gradient(rgba(70, 120, 200, 0.2) 1.4px, transparent 1.8px) 0 0/22px 22px,
          radial-gradient(circle at 50% 100%, color-mix(in srgb, var(--pc) 28%, transparent), transparent 62%),
          linear-gradient(
            115deg,
            transparent 30%,
            rgba(255, 255, 255, 0.8) 38%,
            rgba(255, 255, 255, 0.8) 44%,
            transparent 52%
          ),
          linear-gradient(#f5faff, #dcebfa);
        box-shadow:
          inset 0 0 0 6px var(--pc),
          0 8px 20px rgba(120, 20, 70, 0.18);
        touch-action: none;
        overflow: hidden;
        -webkit-user-select: none;
        user-select: none;
      }
      .hypad::before {
        content: "";
        position: absolute;
        left: 50%;
        bottom: 0;
        width: 46%;
        height: 20px;
        margin-left: -23%;
        border-radius: 12px 12px 0 0;
        background:
          repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.45) 0 2px, transparent 2px 9px),
          color-mix(in srgb, var(--pc) 70%, #000);
      }
      .hypad::after {
        content: "";
        position: absolute;
        left: 50%;
        bottom: 0;
        width: 62%;
        height: 120px;
        margin-left: -31%;
        border-radius: 50% 50% 0 0/100% 100% 0 0;
        border: 3px solid var(--pc);
        border-bottom: 0;
        opacity: 0.5;
      }
      .hypad .dot {
        position: absolute;
        width: 92px;
        height: 92px;
        margin: -46px 0 0 -46px;
        border-radius: 50%;
        background: var(--pc);
        box-shadow:
          inset 0 0 0 10px rgba(255, 255, 255, 0.35),
          0 8px 16px rgba(0, 0, 0, 0.28);
        pointer-events: none;
        left: 50%;
        top: 88%;
        display: grid;
        place-items: center;
        z-index: 1;
      }
      :root .hypad .dot .av {
        width: 58px !important;
        height: 58px !important;
        border-radius: 50%;
        overflow: hidden;
        background: #fff;
        border: 0 !important;
      }
      .hypad .hint {
        position: absolute;
        left: 0;
        right: 0;
        top: 36%;
        font-weight: 600;
        font-size: 20px;
        line-height: 1.35;
        color: #1d4f9c;
        pointer-events: none;
      }
      .hypad .hint small {
        display: block;
        font-size: 15px;
        font-weight: 600;
        opacity: 0.8;
      }
      .hypad .say {
        position: absolute;
        left: 50%;
        top: 32%;
        transform: translate(-50%, -50%) rotate(-3deg);
        padding: 10px 26px 12px;
        border-radius: 22px;
        border: 4px solid #fff;
        background: #f2559a;
        color: #fff;
        font-size: 42px;
        line-height: 1.05;
        font-weight: 600;
        white-space: nowrap;
        pointer-events: none;
        z-index: 2;
        box-shadow: 0 8px 22px rgba(42, 45, 58, 0.3);
        animation: hysay 1.7s ease both;
      }
      .hypad .say.bad {
        background: #2a2d3a;
        font-size: 30px;
      }
      @keyframes hysay {
        0% {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.4);
        }
        14%,
        78% {
          opacity: 1;
          transform: translate(-50%, -50%) rotate(-3deg);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -80%) rotate(-3deg);
        }
      }
      .hylv {
        display: flex;
        gap: 6px;
        justify-content: center;
      }
      .hylv i {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: rgba(127, 127, 127, 0.25);
      }
      .hylv i.on {
        background: var(--pink, #ff4f9a);
      }
      .hyseg {
        display: flex;
        gap: 6px;
        margin: 6px 0 12px;
      }
      .hyseg button {
        flex: 1;
        border: 0;
        border-radius: 14px;
        padding: 12px 4px;
        font: inherit;
        font-weight: 900;
        font-size: 15px;
        background: rgba(127, 127, 127, 0.15);
        color: inherit;
      }
      .hyseg button.on {
        background: #1f6bff;
        color: #fff;
      }
      .hylbl {
        font-weight: 900;
        font-size: 14px;
        opacity: 0.7;
        text-transform: uppercase;
        letter-spacing: 1px;
      }
      .hywait {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        text-align: center;
        padding-top: 8px;
      }
      .hywait b {
        font-size: 24px;
      }
      .hywait span {
        font-size: 16px;
        font-weight: 700;
        opacity: 0.85;
      }
    `);

// Air Hockey: the table seen from your side: when it shows and when it goes
function setupHTML(S) {
  const p = S.pub,
    K = p.P.length;
  return `<div class="hyset"><h1>Air Hockey</h1><p>Your phone is your mallet. Drag your finger to guard your goal and smack the puck.</p>
      <div class="ppl">${p.P.map(s => `<div style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nm(S, s)}</span></div>`).join('')}</div>
      <p>${K === 2 ? `First to ${p.lives} goals wins` : `${p.lives} lives each · every goal you let in costs a life · last one standing wins`}</p>
      <div class="how"><div><b>Drag</b>Move your finger on your phone to move your mallet</div><div><b>Guard</b>Keep the puck out of the goal on your side</div><div><b>Shoot</b>Hit the puck hard into someone else's goal</div></div>
      <p style="margin-top:20px;opacity:.85">${nm(S, p.P[0])} starts the game on their phone</p></div>`;
}
/*
 * each player's own 3D character stands behind their goal in a ready crouch, cheers when they
 * score, sulks when scored on, and celebrates at the end. 3-5 players: the characters line the left
 * and right of the screen
 */
function nrHockey(el, S) {
  if (!window.GamePlayers3d || !GamePlayers3d.overlay || !W || !W.view) return;
  const host = el.querySelector('.hytv.play');
  if (!host) return;
  const O = W.nrO || (W.nrO = GamePlayers3d.overlay(host));
  if (!O || !O.on) return;
  const p = S.pub,
    T = W.T,
    alive = s => (p.left[s] || 0) > 0,
    win = p.over && p.over.winner;
  for (const f of W.fx)
    if (!f.nr) {
      f.nr = 1;
      if (p.over) continue;
      if (f.by) O.act(f.by, 'cheer');
      if (f.on && f.on !== f.by) O.act(f.on, 'sulk');
    }
  const key = p.P.map(s => s + alive(s)).join() + '|' + (p.over ? 'e' + win : '');
  if (W.nrK === key) return;
  W.nrK = key;
  const { sc, ox } = W.view,
    lt = [],
    rt = [];
  for (const s of p.P) {
    const sd = T.side(s);
    (ox + sd.mid[0] * sc < 960 ? lt : rt).push(s);
  }
  for (const q of [lt, rt]) q.sort((a, b) => T.side(a).mid[1] - T.side(b).mid[1]); // each player stands level with their own goal, never inside a neighbour
  const md = s => (p.over ? (win === s ? 'win' : 'sad') : alive(s) ? 'guard' : 'sad');
  if (p.over) p.P.forEach(s => O.stop(s));
  W.feet = [];
  const put = (arr, fx, yaw) =>
    arr.forEach((s, i) => {
      const n = arr.length,
        fy = n === 1 ? 0.965 : n > 2 ? 0.38 + (0.585 * i) / (n - 1) : 0.52 + (0.44 * i) / (n - 1);
      W.feet.push([s, fx, fy]);
      O.place(s, fx, fy, md(s), {
        h: n === 1 ? 1.75 : n > 2 ? 1.32 : 1.62,
        yaw: p.over ? null : yaw,
        prop: p.over ? null : 'mallet',
      });
    });
  if (T.K === 2) {
    const lx = (ox + T.box[0] * sc) / 1920;
    put(lt, lx * 0.5, 1.25);
    put(rt, 1 - lx * 0.5, -1.25);
  } else {
    put(lt, 0.09, 1.1);
    put(rt, 0.91, -1.1);
  }
}
/*
 * one phone held upright: the table fills the screen, your goal at the bottom, and you drag the
 * mallet itself. Same table, same physics; only the picture and the touch are different.
 */
const HX = { on: false };
const hxOK = p => {
  try {
    return (
      !window.plainTables &&
      !!window.TV3D_CFG &&
      !/\/tv/.test(location.pathname) &&
      innerHeight > innerWidth * 1.15 &&
      p.P.length === 2 &&
      p.P[0] === L.seat &&
      p.phase === 'play'
    );
  } catch (_) {
    return false;
  }
};
const hxRM = matchMedia('(prefers-reduced-motion:reduce)').matches;
function hxOff() {
  if (!HX.on) return;
  HX.on = false;
  document.documentElement.classList.remove('hyxon');
  try {
    HX.el.remove();
  } catch (error) {
    report(error);
  }
  HX.el = null;
}
const hxP = (x, y) => [y, 170 - x]; // table spot to picture spot: P[0]'s goal is at the bottom
function hxFit() {
  const w = innerWidth,
    h = innerHeight,
    dpr = Math.min(3, window.devicePixelRatio || 1),
    sat = HX.top || 0,
    fig = h - sat > 640 ? Math.min(118, (h - sat) * 0.125) : 0,
    hud = 64 + sat;
  const sc = Math.min((w - 10) / 115, (h - hud - fig - 14) / 185),
    gap = h - hud - fig - 14 - 185 * sc,
    oy = hud + fig + Math.max(0, gap * 0.45) + 7.5 * sc,
    ox = w / 2 - 50 * sc;
  Object.assign(HX, { w, h, dpr, sc, ox, oy, hud, key: w + 'x' + h + 'x' + dpr });
  const cv = HX.cv;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  HX.bg = null;
  const f = HX.el.querySelector('.hxfig'),
    room = oy - 7.5 * sc - hud,
    fh = Math.min(190, room * 1.55);
  f.style.display = room > 44 ? '' : 'none';
  f.style.cssText += `;top:${oy - 7.5 * sc - fh * 0.8}px;height:${fh}px;width:${fh}px;margin-left:${-fh / 2}px`;
  const mg = HX.el.querySelector('.hxmsg');
  mg.style.top = oy + 85 * sc + 'px';
}

// Air Hockey: the table seen from your side
function hxBg(S) {
  // everything that never moves, drawn once
  const { w, h, dpr, sc, ox, oy } = HX,
    p = S.pub,
    b = document.createElement('canvas');
  b.width = HX.cv.width;
  b.height = HX.cv.height;
  const c = b.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  let g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#6A3FC4');
  g.addColorStop(0.4, '#B45AD0');
  g.addColorStop(1, '#F07FB2');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  g = c.createRadialGradient(w / 2, oy, 10, w / 2, oy, h * 0.55);
  g.addColorStop(0, 'rgba(255,225,245,.55)');
  g.addColorStop(1, 'rgba(255,225,245,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,.09)';
  for (let i = 0; i < 26; i++) {
    const r = 5 + ((i * 37) % 17);
    c.beginPath();
    c.arc((i * 83.7) % w, (i * 131.3) % h, r, 0, 7);
    c.fill();
  }
  c.setTransform(dpr * sc, 0, 0, dpr * sc, ox * dpr, oy * dpr);
  const rr = (x, y, W, H, r) => {
    c.beginPath();
    c.roundRect(x, y, W, H, r);
  };
  c.save();
  c.shadowColor = 'rgba(60,10,70,.5)';
  c.shadowBlur = 26 * dpr;
  c.shadowOffsetY = 12 * dpr;
  c.fillStyle = '#B9A7DA';
  rr(-7, -6.5, 114, 185, 13);
  c.fill();
  c.restore();
  g = c.createLinearGradient(-7, 0, 107, 0);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.5, '#F6EEFF');
  g.addColorStop(1, '#E7DBF7');
  c.fillStyle = g;
  rr(-7, -7, 114, 184, 13);
  c.fill();
  c.strokeStyle = '#2A2D3A';
  c.lineWidth = 0.9;
  c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.95)';
  c.lineWidth = 1.1;
  rr(-5.3, -5.3, 110.6, 180.6, 11.4);
  c.stroke();
  c.fillStyle = '#2A2D3A';
  rr(-1.5, -1.5, 103, 173, 7);
  c.fill();
  g = c.createLinearGradient(0, 0, 0, 170);
  g.addColorStop(0, '#E3F2FF');
  g.addColorStop(0.5, '#FAFDFF');
  g.addColorStop(1, '#DDEEFE');
  c.fillStyle = g;
  rr(-0.6, -0.6, 101.2, 171.2, 6.2);
  c.fill();
  c.save();
  rr(-0.6, -0.6, 101.2, 171.2, 6.2);
  c.clip();
  c.fillStyle = 'rgba(70,120,200,.17)';
  for (let x = 5; x < 100; x += 6)
    for (let y = 4; y < 170; y += 6) {
      c.beginPath();
      c.arc(x, y, 0.38, 0, 7);
      c.fill();
    }
  c.strokeStyle = 'rgba(242,85,154,.7)';
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(0, 85);
  c.lineTo(100, 85);
  c.stroke();
  c.lineWidth = 1.1;
  c.beginPath();
  c.arc(50, 85, 16, 0, 7);
  c.stroke();
  c.fillStyle = '#FFE3EF';
  c.beginPath();
  c.arc(50, 85, 15.4, 0, 7);
  c.fill();
  // a paw in the middle
  c.fillStyle = '#F78DB9';
  c.beginPath();
  c.ellipse(50, 88.4, 5.4, 4.3, 0, 0, 7);
  c.fill();
  for (const [x, y, r] of [
    [42.6, 83.6, 2.1],
    [46.9, 79.6, 2.3],
    [53.1, 79.6, 2.3],
    [57.4, 83.6, 2.1],
  ]) {
    c.beginPath();
    c.ellipse(x, y, r, r * 1.25, (x - 50) * 0.05, 0, 7);
    c.fill();
  }
  p.P.forEach((s, i) => {
    const col = colOf(S, s),
      y = i ? 0 : 170;
    const q = c.createRadialGradient(50, y, 2, 50, y, 40);
    q.addColorStop(0, col);
    q.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = 0.22;
    c.fillStyle = q;
    c.fillRect(0, i ? 0 : 128, 100, 42);
    c.globalAlpha = 0.75;
    c.strokeStyle = col;
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(50, y, 24, 0, 7);
    c.stroke();
    c.globalAlpha = 1;
  });
  g = c.createLinearGradient(0, 0, 100, 110);
  g.addColorStop(0.28, 'rgba(255,255,255,0)');
  g.addColorStop(0.34, 'rgba(255,255,255,.5)');
  g.addColorStop(0.42, 'rgba(255,255,255,.5)');
  g.addColorStop(0.48, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 100, 170);
  c.strokeStyle = 'rgba(50,80,140,.22)';
  c.lineWidth = 2;
  rr(-0.6, -0.2, 101.2, 171.2, 6.2);
  c.stroke();
  c.restore();
  HX.bg = b;
}
function hxGoals(c, S, now) {
  const T = W.T;
  S.pub.P.forEach((s, i) => {
    const sd = T.side(s),
      col = colOf(S, s),
      gw = sd.gw,
      y = i ? -7 : 170.2,
      f = W.fx.find(x => x.on === s && now - x.t < 900),
      fl = f ? 1 - (now - f.t) / 900 : 0;
    c.fillStyle = '#2A2D3A';
    c.beginPath();
    c.roundRect(50 - gw - 1.2, y - 0.4, gw * 2 + 2.4, 7.6, 2);
    c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(50 - gw, y + 0.3, gw * 2, 6.2, 1.4);
    c.fill();
    c.fillStyle = 'rgba(20,16,40,.42)';
    c.beginPath();
    c.roundRect(50 - gw, i ? y + 2.2 : y + 0.3, gw * 2, 4.3, 1.2);
    c.fill();
    if (fl > 0) {
      c.fillStyle = '#fff';
      c.globalAlpha = fl;
      c.fillRect(50 - gw, y + 0.3, gw * 2, 6.2);
      c.globalAlpha = 1;
    }
  });
}
function hxMal(c, S, s, m) {
  const [x, y] = hxP(m.x, m.y),
    col = colOf(S, s),
    sq = HX.sq && HX.sq.s === s ? Math.max(0, 1 - (performance.now() - HX.sq.t) / 160) : 0,
    R = MR * (1 + 0.09 * sq);
  c.fillStyle = 'rgba(40,30,80,.26)';
  c.beginPath();
  c.ellipse(x + 0.8, y + 2.2, R * 1.02, R * 0.98, 0, 0, 7);
  c.fill();
  const gi = window.GameItems ? GameItems.forSeat(S, s, 'mallet', col, colOf) : null;
  if (gi && gi.st && GameItems.mallet(c, x, y, R, gi.col, gi.st)) return;
  c.fillStyle = '#2A2D3A';
  c.beginPath();
  c.arc(x, y, R + 0.45, 0, 7);
  c.fill();
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, R, 0, 7);
  c.fill();
  let g = c.createRadialGradient(x - 2, y - 3, 0.5, x, y, R);
  g.addColorStop(0, 'rgba(255,255,255,.55)');
  g.addColorStop(0.5, 'rgba(255,255,255,.08)');
  g.addColorStop(1, 'rgba(0,0,40,.26)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, R, 0, 7);
  c.fill();
  c.fillStyle = 'rgba(0,0,40,.22)';
  c.beginPath();
  c.arc(x, y + 0.7, R * 0.6, 0, 7);
  c.fill();
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y - 0.5, R * 0.56, 0, 7);
  c.fill();
  g = c.createRadialGradient(x - 1.4, y - 2.2, 0.2, x, y - 0.5, R * 0.6);
  g.addColorStop(0, 'rgba(255,255,255,.95)');
  g.addColorStop(0.45, 'rgba(255,255,255,.25)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y - 0.5, R * 0.56, 0, 7);
  c.fill();
}

// Air Hockey: the score, and one frame
function hxHud(S) {
  const p = S.pub,
    [a, b] = p.P,
    sc = s => Math.max(0, p.lives - (p.left[s === a ? b : a] ?? p.lives));
  const H = HX.el.querySelector('.hxhud');
  paint(
    H,
    [a, b]
      .map(
        (s, i) =>
          `<div class="hxc${i ? ' r' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<div><b>${i ? nm(S, s) : 'You'}</b><span>First to ${p.lives}</span></div><i>${sc(s)}</i></div>`,
      )
      .join(''),
  );
}
function hxMsg(S, now) {
  const p = S.pub,
    me = p.P[0],
    opp = p.P[1];
  let m = '';
  const f = W.fx.filter(x => now - x.t < GOAL_MS)[0],
    cd = p.t0 + START_MS - now;
  if (cd > 0)
    m = `<div class="n" data-k="${Math.ceil(cd / 1000)}">${Math.ceil(cd / 1000)}</div><p>Drag your mallet</p>`;
  else if (f)
    m = `<div class="g" style="--c:${colOf(S, f.by || f.on)}">GOAL!</div><p>${f.on === opp ? 'You scored' : nm(S, opp) + ' scored'}</p>`;
  else if (W.grow > 0 && W.grow < 0.1 && W.pk.live) m = '<p class="s">Long rally! The goals are growing</p>';
  paint(HX.el.querySelector('.hxmsg'), m);
  const fg = HX.el.querySelector('.hxfig');
  paint(fg, L.fig(opp, f ? (f.on === opp ? 'pout' : 'cheer') : 'happy'));
  fg.classList.toggle('jump', !!(f && f.on === me));
}
function hxDraw(S, now) {
  const { cv, dpr } = HX,
    c = cv.getContext('2d'),
    p = S.pub,
    t = performance.now(),
    P = W.pk;
  if (HX.key !== innerWidth + 'x' + innerHeight + 'x' + Math.min(3, window.devicePixelRatio || 1)) hxFit();
  if (!HX.bg) hxBg(S);
  const f = W.fx[W.fx.length - 1],
    ga = f ? now - f.t : 9e9,
    sh = !hxRM && ga < 380 ? (1 - ga / 380) * 5 : 0;
  c.setTransform(1, 0, 0, 1, sh ? Math.sin(t * 0.09) * sh * dpr : 0, sh ? Math.cos(t * 0.11) * sh * dpr : 0);
  c.drawImage(HX.bg, 0, 0);
  c.transform(dpr * HX.sc, 0, 0, dpr * HX.sc, HX.ox * dpr, HX.oy * dpr);
  hxGoals(c, S, now);
  // sparks and rings: a hit throws a few, a goal throws many
  const Q = HX.fx,
    dt = Math.min(0.05, (t - (HX.t || t)) / 1000);
  HX.t = t;
  if (W.lastHit !== HX.lh) {
    HX.lh = W.lastHit;
    if (W.lastHit) {
      const m = W.M[W.last],
        [x, y] = hxP((P.x + m.x) / 2, (P.y + m.y) / 2),
        sp = Math.hypot(P.vx, P.vy);
      HX.sq = { s: W.last, t };
      if (!hxRM && sp > 40) {
        Q.push({ r: 1, x, y, l: 0.28, m: 0.28, c: colOf(S, W.last) });
        for (let i = 0; i < Math.min(9, sp / 18); i++) {
          const a = Math.random() * 7,
            v = 20 + Math.random() * sp * 0.35;
          Q.push({
            x,
            y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            l: 0.3,
            m: 0.3,
            z: 0.5 + Math.random() * 0.7,
            c: i % 2 ? '#fff' : colOf(S, W.last),
          });
        }
      }
    }
  }
  if (f && f !== HX.lf) {
    HX.lf = f;
    if (!hxRM && ga < 500) {
      const y0 = f.on === p.P[0] ? 168 : 2,
        d = f.on === p.P[0] ? -1 : 1,
        C = [colOf(S, f.by || f.on), '#fff', '#FFC1DA', '#FFD25E'];
      for (let i = 0; i < 46; i++) {
        const a = Math.random() * Math.PI,
          v = 30 + Math.random() * 95;
        Q.push({
          x: 50 + (Math.random() - 0.5) * 24,
          y: y0,
          vx: Math.cos(a) * v,
          vy: d * Math.sin(a) * v,
          l: 1,
          m: 1,
          z: 0.8 + Math.random() * 1.2,
          c: C[i % 4],
          g: 1,
          q: Math.random() * 7,
        });
      }
    }
  }
  // trail
  if (P.live) {
    const [x, y] = hxP(P.x, P.y),
      sp = Math.hypot(P.vx, P.vy),
      tr = HX.tr;
    tr.push([x, y]);
    if (tr.length > 9) tr.shift();
    if (sp > 55 && !hxRM) {
      c.lineCap = 'round';
      for (let i = 1; i < tr.length; i++) {
        c.globalAlpha = ((0.34 * i) / tr.length) * Math.min(1, sp / 140);
        c.strokeStyle = W.last ? colOf(S, W.last) : '#8FA6D8';
        c.lineWidth = (PR * 1.8 * i) / tr.length;
        c.beginPath();
        c.moveTo(...tr[i - 1]);
        c.lineTo(...tr[i]);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    c.fillStyle = 'rgba(40,30,80,.28)';
    c.beginPath();
    c.ellipse(x + 0.6, y + 1.6, PR, PR * 0.95, 0, 0, 7);
    c.fill();
    c.fillStyle = '#1D1F2B';
    c.beginPath();
    c.arc(x, y, PR + 0.2, 0, 7);
    c.fill();
    const g = c.createRadialGradient(x - 1.3, y - 1.6, 0.2, x, y, PR);
    g.addColorStop(0, '#6E7391');
    g.addColorStop(0.5, '#3A3E52');
    g.addColorStop(1, '#262938');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, PR - 0.5, 0, 7);
    c.fill();
    c.strokeStyle = '#fff';
    c.lineWidth = 0.7;
    c.beginPath();
    c.arc(x, y, PR * 0.56, 0, 7);
    c.stroke();
  } else HX.tr.length = 0;
  for (const s of p.P.slice().reverse()) hxMal(c, S, s, W.M[s]);
  if (!HX.tch && !p.over) {
    const m = W.M[p.P[0]],
      [x, y] = hxP(m.x, m.y),
      k = (t / 900) % 1;
    c.strokeStyle = colOf(S, p.P[0]);
    c.lineWidth = 1;
    c.globalAlpha = 1 - k;
    c.beginPath();
    c.arc(x, y, MR + 1 + k * 7, 0, 7);
    c.stroke();
    c.globalAlpha = 1;
  }
  for (let i = Q.length - 1; i >= 0; i--) {
    const q = Q[i];
    q.l -= dt;
    if (q.l <= 0) {
      Q.splice(i, 1);
      continue;
    }
    const k = q.l / q.m;
    c.globalAlpha = Math.min(1, k * 1.6);
    if (q.r) {
      c.strokeStyle = q.c;
      c.lineWidth = 1.2 * k;
      c.beginPath();
      c.arc(q.x, q.y, 3 + (1 - k) * 9, 0, 7);
      c.stroke();
      continue;
    }
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vx *= 1 - dt * 2.2;
    q.vy *= 1 - dt * 2.2;
    c.fillStyle = q.c;
    if (q.g) {
      q.q += dt * 7;
      c.save();
      c.translate(q.x, q.y);
      c.rotate(q.q);
      c.fillRect(-q.z, -q.z * 0.55, q.z * 2, q.z * 1.1);
      c.restore();
    } else {
      c.beginPath();
      c.arc(q.x, q.y, q.z, 0, 7);
      c.fill();
    }
  }
  c.globalAlpha = 1;
}

// Air Hockey: your mallet
function hxOn(S) {
  if (HX.on && HX.el && HX.el.isConnected && HX.gid === S.pub.gid) return;
  hxOff();
  addStyles(
    `
        html.hyxon #tvwrap,
        html.hyxon #gm,
        html.hyxon #bighint {
          visibility: hidden !important;
        }
        #hyx {
          position: fixed;
          inset: 0;
          z-index: 45;
          touch-action: none;
          overflow: hidden;
          -webkit-user-select: none;
          user-select: none;
          background: #8e4bc8;
          font-family: "Lavi Display", Fredoka, system-ui, sans-serif;
        }
        #hyx canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }
        .hxhud {
          position: absolute;
          left: 62px;
          right: 10px;
          top: calc(9px + env(safe-area-inset-top, 0px));
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 7px;
          z-index: 3;
          pointer-events: none;
        }
        .hxc {
          display: flex;
          align-items: center;
          gap: 6px;
          height: 46px;
          padding: 0 6px 0 5px;
          border-radius: 16px;
          background: #fff;
          box-shadow:
            inset 0 0 0 2.5px var(--pc),
            0 3px 8px rgba(50, 10, 70, 0.25);
          color: #2a2d3a;
          min-width: 0;
        }
        .hxc.r {
          flex-direction: row-reverse;
          padding: 0 5px 0 6px;
          text-align: right;
        }
        .hxc > div {
          flex: 1;
          min-width: 0;
        }
        :root .hxc .av {
          width: 34px !important;
          height: 34px !important;
          flex: none;
          border-radius: 50%;
          overflow: hidden;
          background: #fff;
          box-shadow: 0 0 0 2px var(--pc);
          border: 0 !important;
          display: grid;
        }
        :root .hxc .av > * {
          width: 100% !important;
          height: 100% !important;
          border: 0 !important;
        }
        .hxc b {
          display: block;
          font-weight: 600;
          font-size: 15px;
          line-height: 1.1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hxc span {
          display: block;
          font-size: 12px;
          color: #5e6273;
          white-space: nowrap;
        }
        .hxc i {
          font-style: normal;
          font-weight: 600;
          font-size: 22px;
          line-height: 32px;
          min-width: 32px;
          text-align: center;
          border-radius: 10px;
          background: var(--pc);
          color: #fff;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
          flex: none;
        }
        @media (max-width: 350px) {
          .hxc .av {
            display: none !important;
          }
          .hxc {
            padding-left: 9px;
          }
          .hxc.r {
            padding-right: 9px;
          }
        }
        .hxfig {
          position: absolute;
          left: 50%;
          z-index: 1;
          pointer-events: none;
          -webkit-mask-image: linear-gradient(#000 78%, transparent 80%);
          mask-image: linear-gradient(#000 78%, transparent 80%);
        }
        .hxfig .fig {
          width: 100% !important;
          height: 100% !important;
          margin: 0 !important;
          display: grid;
          place-items: center;
        }
        .hxfig .fig img,
        .hxfig .fig svg,
        .hxfig .fig canvas {
          width: 100% !important;
          height: 100% !important;
          object-fit: contain;
          max-width: none !important;
        }
        .hxfig.jump {
          animation: hxj 0.42s ease-in-out 3 alternate;
        }
        @keyframes hxj {
          to {
            transform: translateY(-9px);
          }
        }
        .hxmsg {
          position: absolute;
          left: 0;
          right: 0;
          z-index: 4;
          text-align: center;
          pointer-events: none;
          transform: translateY(-50%);
        }
        .hxmsg .n,
        .hxmsg .g {
          font-weight: 600;
          line-height: 1;
          color: #fff;
          paint-order: stroke;
          animation: hypop 0.4s cubic-bezier(0.2, 1.6, 0.4, 1) both;
          filter: drop-shadow(0 5px 0 rgba(42, 20, 70, 0.35));
        }
        .hxmsg .n {
          font-size: 112px;
          -webkit-text-stroke: 12px #f2559a;
        }
        .hxmsg .g {
          font-size: 76px;
          -webkit-text-stroke: 12px var(--c);
        }
        .hxmsg p {
          display: inline-block;
          margin: 10px 0 0;
          padding: 7px 18px;
          border-radius: 99px;
          background: #2a2d3a;
          color: #fff;
          font-size: 18px;
          font-weight: 600;
        }
        @media (prefers-reduced-motion: reduce) {
          .hxfig.jump,
          .hxmsg * {
            animation: none !important;
          }
        }
      `,
    'hx-css',
  );
  const d = document.createElement('div');
  d.id = 'hyx';
  d.innerHTML = '<div class="hxfig"></div><canvas></canvas><div class="hxhud"></div><div class="hxmsg"></div>';
  document.body.appendChild(d);
  document.documentElement.classList.add('hyxon');
  const pr = document.createElement('div');
  pr.style.cssText = 'position:fixed;top:env(safe-area-inset-top,0px)';
  d.appendChild(pr);
  HX.top = pr.offsetTop || 0;
  pr.remove();
  Object.assign(HX, {
    on: true,
    el: d,
    cv: d.querySelector('canvas'),
    gid: S.pub.gid,
    fx: [],
    tr: [],
    tch: 0,
    lh: 0,
    lf: null,
    t: 0,
    key: '',
  });
  try {
    ['pout', 'cheer'].forEach(m => L.fig(S.pub.P[1], m));
  } catch (error) {
    report(error);
  }
  let id = null;
  const mv = e => {
    if (!W) return;
    const m = W.M[L.seat],
      sd = W.T.side(L.seat);
    if (!m || !sd) return;
    const X = (e.clientX - HX.ox) / HX.sc,
      Y = (e.clientY - 20 - HX.oy) / HX.sc,
      hw = sd.len / 2 - MR - 2,
      cl = (v, a, b) => Math.max(a, Math.min(b, v));
    m.v = cl((170 - Y - MR - 1) / sd.depth, 0, 1);
    m.u = cl(-(X - 50) / hw, -1, 1);
    m.drag = 1;
    HX.tch = 1;
  };
  d.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (id !== null && e.isPrimary === false) return;
    id = e.pointerId;
    L.holdPointer(d, id);
    mv(e);
  });
  d.addEventListener('pointermove', e => {
    if (e.pointerId === id) {
      const l = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      mv(l && l.length ? l[l.length - 1] : e);
    }
  });
  const up = e => {
    if (e.pointerId === id) id = null;
  };
  d.addEventListener('pointerup', up);
  d.addEventListener('pointercancel', up);
}
function hyx(S, now) {
  if (!hxOK(S.pub)) {
    hxOff();
    return false;
  }
  hxOn(S);
  hxDraw(S, now);
  hxHud(S);
  hxMsg(S, now);
  return true;
}

// Air Hockey: the goal sign, and one frame
/* GOAL! stands in front of the goal it went into */
function goalSign(el, S, f) {
  const p = S.pub,
    sd = W.T.side(f.on);
  f.shown = true;
  if (!L.moment || !sd || !W.view) return;
  const plain = s => (S.names || {})[s] || s,
    table = el.querySelector('canvas.hytbl').getBoundingClientRect(),
    wrap = L.onePhone && document.getElementById('tvwrap'),
    area = wrap ? wrap.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight },
    put = (c, o) => (o + c * W.view.sc) / (o === W.view.ox ? 1920 : 1080),
    x = table.left + put(sd.mid[0] + sd.n[0] * 42, W.view.ox) * table.width,
    y = table.top + put(sd.mid[1] + sd.n[1] * 26, W.view.oy) * table.height,
    left = (p.left[f.on] || 0) - (p.last && p.last.n >= W.fx.indexOf(f) + 1 ? 0 : 1); // the server may not have counted it yet
  let note = f.by ? `${plain(f.by)} scores on ${plain(f.on)}` : `Into ${plain(f.on)}'s goal`;
  if (p.P.length > 2 && left <= 0) note = `${plain(f.on)} is out!`;
  else if (p.P.length > 2 && left === 1) note = `${plain(f.on)} has one life left`;
  else if (left === 1) note = `One more and ${plain(f.by)} wins`;
  L.moment({
    key: `${p.gid}:goal:${f.t}`,
    seat: f.by || '',
    word: 'GOAL!',
    note,
    x: ((x - area.left) / area.width) * 100,
    y: ((y - area.top) / area.height) * 100,
    ms: GOAL_MS - 300,
  });
}
function frame(el, S) {
  const p = S.pub;
  if (!p || !p.P) return;
  if (p.phase === 'setup') {
    W = null;
    hxOff();
    return paint(el, `<div class="hytv">${setupHTML(S)}</div>`);
  }
  if (!W || W.gid !== p.gid || !el.querySelector('.hytv.play')) {
    fresh(S);
    el.__hk = null;
    L.paint(
      el,
      `<div class="hytv play"><canvas class="hytbl" width="1920" height="1080"></canvas>${p.P.map(s => `<div class="hymal" data-s="${s}" style="--pc:${colOf(S, s)}">${L.av(s)}</div>`).join('')}${p.P.map(s => `<div class="hyplate" data-s="${s}" style="--pc:${colOf(S, s)}"></div>`).join('')}<div class="hyban"><b>Air Hockey</b><span></span></div><div class="hymsg"></div></div>`,
    );
  }
  const now = L.now(),
    t = performance.now(),
    dt = Math.min(0.25, (t - (W.tl || t)) / 1000);
  W.tl = t;
  if (p.phase === 'play') {
    let left = dt;
    while (left > 1e-4) {
      const h = Math.min(0.033, left);
      step(S, h, now);
      left -= h;
    }
  } // a slow TV catches up in small steps, so play keeps real speed
  if (hyx(S, now)) return;
  draw(el, S, now);
  try {
    nrHockey(el, S);
    const O = W.nrO;
    if (O && O.look && W.view) {
      if (p.phase === 'play' && !p.over && W.pk && W.pk.live)
        O.look((W.view.ox + W.pk.x * W.view.sc) / 1920, (W.view.oy + W.pk.y * W.view.sc) / 1080, 0.5);
      else O.look(null);
    } // eyes on the puck
  } catch (e) {
    console.warn('nrfig', e);
  }
  el.querySelectorAll('.hyplate').forEach(d => {
    const s = d.dataset.s;
    paint(d, plateHTML(S, s));
    d.classList.toggle('out', !(p.left[s] > 0));
  });
  paint(
    el.querySelector('.hyban span'),
    p.P.length === 2 ? `First to ${p.lives}` : `${p.P.filter(s => p.left[s] > 0).length} of ${p.P.length} still in`,
  );
  {
    const hb = el.querySelector('.hyban');
    if (hb) hb.classList.toggle('nfgrow', W.grow > 0 && !!W.pk.live);
  }
  try {
    const hv = el.querySelector('.hytv.play');
    if (window.ScorePanel && hv && p.P.length === 2) {
      hv.classList.add('has-score-panel');
      ScorePanel.room(el, 'hockey');
      const [a, b] = p.P,
        sc = s => Math.max(0, p.lives - (p.left[s === a ? b : a] ?? p.lives));
      ScorePanel.paint(
        el,
        {
          title: 'Air Hockey',
          goal: `First to ${p.lives}`,
          players: [a, b].map(s => ({
            av: L.av(s),
            name: nm(S, s),
            col: colOf(S, s),
            sub:
              sc(s) >= p.lives ? 'Won!' : sc(s) === p.lives - 1 ? 'One more to win!' : `${p.lives - sc(s)} more to win`,
            score: sc(s),
          })),
        },
        1,
      );
    } else if (window.ScorePanel && hv) {
      hv.classList.add('in-room');
      ScorePanel.room(el, 'hockey');
    }
  } catch (e) {
    console.warn('score-panel', e);
  } // shared score panel + game room
  // messages: countdown, GOAL!, who is out
  let msg = '';
  const f = W.fx.filter(x => now - x.t < GOAL_MS)[0];
  if (now < p.t0 + START_MS)
    msg = `<div class="big" data-k="${Math.ceil((p.t0 + START_MS - now) / 1000)}">${Math.ceil((p.t0 + START_MS - now) / 1000)}</div><div class="sub">Drag on your phone to move</div>`;
  else if (W.grow > 0 && W.pk.live)
    msg = L.onePhone ? `<div class="sub grow">Long rally! The goals are growing</div>` : '';
  if (f && !f.shown) goalSign(el, S, f);
  paint(el.querySelector('.hymsg'), msg);
}
/* a goal is felt on the phones of the two it is about */
function goalSaid(pad, p, me) {
  const g = p.last;
  if (!g || pad.__n === g.n) return;
  pad.__n = g.n;
  if (g.by !== me && g.on !== me) return;
  const old = pad.querySelector('.say'),
    say = document.createElement('div'),
    mine = g.by === me;
  if (old) old.remove();
  say.className = 'say' + (mine ? '' : ' bad');
  say.textContent = mine ? 'Goal!' : p.P.length > 2 ? 'You lost a life' : 'They scored';
  say.addEventListener('animationend', () => say.remove());
  pad.appendChild(say);
  L.buzz && L.buzz(mine ? [20, 40, 20, 40, 60] : 90);
}

// Air Hockey: the game itself
// for the end-to-end test
L.game('tvhockey', {
  title: 'Air Hockey',
  hideHost: true,
  noBubble: true,
  noLeadBan: true,
  tv(el, S) {
    const run = () => {
      const S2 = L.state;
      if (!S2 || S2.key !== 'tvhockey' || !el.isConnected) {
        el.__raf = 0;
        return;
      }
      el.__rt = performance.now();
      if (S2.pub) frame(el, S2);
      el.__raf = requestAnimationFrame(run);
    };
    if (el.__raf && performance.now() - el.__rt < 700) return;
    cancelAnimationFrame(el.__raf);
    run();
  },
  tvMsg(m) {
    if (m.t !== 'hyin' || !W || !W.M[m.s]) return;
    const k = W.M[m.s];
    k.u = m.u;
    k.v = m.v;
    k.at = performance.now();
  },
  ph(el, S) {
    const p = S.pub,
      me = L.seat;
    if (p.over)
      return paint(
        el,
        `<div class="hywait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'You won!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    if (!p.P.includes(me))
      return paint(el, `<div class="hywait"><b>Watch the TV</b><span>Air Hockey is on</span></div>`);
    if (p.phase === 'setup') {
      if (me !== p.P[0])
        return paint(
          el,
          `<div class="hywait">${L.fig(me, 'happy')}<b>Air Hockey</b><span>${nm(S, p.P[0])} starts the game.</span></div>`,
        );
      return paint(
        el,
        `<h1 class="h">Air Hockey</h1><p class="hs">Your phone is the mallet. ${p.P.length === 2 ? 'First to the goal count wins.' : 'Lose a life for every goal you let in. Last one standing wins.'}</p>
          <div class="hylbl">${p.P.length === 2 ? 'Goals to win' : 'Lives'}</div><div class="hyseg">${[3, 5, 7].map(v => `<button class="${p.lives === v ? 'on' : ''}" data-a="hy-lives" data-v="${v}">${v}</button>`).join('')}</div>
          <button class="btn pink" data-a="hy-go">Start</button>`,
      );
    }
    const left = p.left[me] || 0;
    if (!left)
      return paint(
        el,
        `<div class="hywait">${L.fig(me, 'pout')}<b>You're out</b><span>Watch the TV and cheer. ${p.P.filter(s => p.left[s] > 0).length} still playing.</span></div>`,
      );
    // the pad is built once and kept (a repaint mid-drag would drop the finger); only the score line above it updates
    const opp = p.P.find(x => x !== me),
      head = `<div class="hyt">${p.P.length === 2 ? `You ${p.lives - (p.left[opp] || 0)} · ${nm(S, opp)} ${p.lives - left}` : 'Guard your goal!'}</div><div class="hylv">${Array.from({ length: p.lives }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('')}</div>`;
    if (el.querySelector('.hypad') && el.querySelector('.hyhd')) {
      paint(el.querySelector('.hyhd'), head);
      goalSaid(el.querySelector('.hypad'), p, me);
      return;
    }
    paint(
      el,
      `<div class="hyp" style="--pc:${colOf(S, me)}"><div class="hyhd">${head}</div>
        <div class="hypad"><div class="hint">Drag to move your mallet<small>Your goal is at the bottom.<br>Push up to go after the puck.</small></div><div class="dot">${L.av(me)}</div></div></div>`,
    );
    el.querySelector('.hyhd').__hk = head;
    const pad = el.querySelector('.hypad');
    if (!pad || pad.__on) return;
    pad.__on = 1;
    pad.__n = p.last ? p.last.n : 0;
    let sent = 0,
      last = null,
      timer = null;
    const send = () => {
      timer = null;
      if (!last) return;
      sent = performance.now();
      L.live('m', last);
    };
    const mv = e => {
      const r = pad.getBoundingClientRect(),
        x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
        y = Math.max(0, Math.min(1, (e.clientY - r.top - 20) / r.height));
      const dot = pad.querySelector('.dot');
      dot.style.left = x * 100 + '%';
      dot.style.top = Math.max(0.08, y) * 100 + '%';
      const hint = pad.querySelector('.hint');
      if (hint) hint.remove();
      last = { u: +(x * 2 - 1).toFixed(3), v: +(1 - y).toFixed(3) };
      const n = performance.now();
      if (n - sent > 33) send();
      else if (!timer) timer = setTimeout(send, 33 - (n - sent));
    };
    pad.addEventListener('pointerdown', e => {
      e.preventDefault();
      L.holdPointer(pad, e.pointerId);
      mv(e);
    });
    pad.addEventListener('pointermove', e => {
      if (e.buttons || e.pointerType === 'touch') mv(e);
    });
  },
  act(a, b) {
    const d = (b && b.dataset) || {};
    if (a === 'hy-lives') L.g('lives', { v: +d.v });
    if (a === 'hy-go') L.g('go');
  },
});

})();
