/* Mini Golf: the colours of every course */
/* themes: same holes and physics, different look. g.th = classic | halloween | space | jungle | circus */
const golfShade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16),
    r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255,
    m = v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
};
const golfPolyPath = (ctx, players) => {
  ctx.beginPath();
  ctx.moveTo(players[0][0], players[0][1]);
  for (let i = 1; i < players.length; i++) ctx.lineTo(players[i][0], players[i][1]);
  ctx.closePath();
};
const golfBounds = players => {
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  players.forEach(player => {
    x0 = Math.min(x0, player[0]);
    y0 = Math.min(y0, player[1]);
    x1 = Math.max(x1, player[0]);
    y1 = Math.max(y1, player[1]);
  });
  return [x0, y0, x1, y1];
};
const golfCenter = players => [
  players.reduce((a, p) => a + p[0], 0) / players.length,
  players.reduce((a, p) => a + p[1], 0) / players.length,
];
/* small seeded random so every phone draws the same decorations */
const golfRandom = seed => {
  let s = seed * 9301 + 49297;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
};
const GOLF_THEMES = {
  classic: { name: 'Classic', flag: '#E8141B' },
  halloween: {
    name: 'Halloween',
    turf: '#2F7A2B',
    seam: 'rgba(0,0,0,.10)',
    wall: '#E9E3D0',
    shadow: 0.4,
    flag: '#FF7A1A',
    base: ['#2E1D45', '#130A1F'],
    mill: { arm: '#3A3148', hub: '#5B3C7A', mid: '#FF7A1A' },
    turfTex(ctx, Q, R) {
      for (let i = 0; i < Q.cols * Q.rows * 5; i++) {
        ctx.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(140,200,90,.10)';
        ctx.beginPath();
        ctx.ellipse(R() * Q.cols, R() * Q.rows, 0.05 + R() * 0.1, 0.03 + R() * 0.05, R() * 3, 0, 7);
        ctx.fill();
      }
    },
    poly(ctx, o) {
      const players = o.P;
      if (players.length === 3) {
        // candy corn: yellow base, orange middle, white tip
        const [x0, y0, x1, y1] = golfBounds(players),
          h = y1 - y0;
        ctx.save();
        golfPolyPath(ctx, players);
        ctx.clip();
        ctx.fillStyle = '#FFD23F';
        ctx.fillRect(x0, y0, x1 - x0, h);
        ctx.fillStyle = '#F28C1A';
        ctx.fillRect(x0, y0, x1 - x0, h * 0.66);
        ctx.fillStyle = '#FFF8E6';
        ctx.fillRect(x0, y0, x1 - x0, h * 0.3);
        ctx.restore();
      } else {
        // dark wood crate with an X
        ctx.save();
        golfPolyPath(ctx, players);
        ctx.fillStyle = '#5A3A22';
        ctx.fill();
        ctx.clip();
        ctx.strokeStyle = '#7B5233';
        ctx.lineWidth = 0.05;
        ctx.beginPath();
        ctx.moveTo(players[0][0], players[0][1]);
        ctx.lineTo(players[2][0], players[2][1]);
        ctx.moveTo(players[1][0], players[1][1]);
        ctx.lineTo(players[3][0], players[3][1]);
        ctx.stroke();
        ctx.strokeStyle = '#2E1C10';
        ctx.lineWidth = 0.06;
        golfPolyPath(ctx, players);
        ctx.stroke();
        ctx.restore();
      }
    },
    stick(ctx, a, b) {
      // a bone
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#F1ECDD';
      ctx.lineWidth = GOLF_PHYSICS.STK * 2;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        distance = Math.hypot(dx, dy) || 1,
        nx = (-dy / distance) * GOLF_PHYSICS.STK * 0.9,
        ny = (dx / distance) * GOLF_PHYSICS.STK * 0.9;
      for (const p of [a, b])
        for (const sg of [-1, 1]) circ(ctx, p[0] + nx * sg, p[1] + ny * sg, GOLF_PHYSICS.STK * 1.15, '#F1ECDD');
    },
    circ(ctx, circle) {
      // pumpkin, carved
      const gradient = ctx.createRadialGradient(
        circle.x - circle.r * 0.3,
        circle.y - circle.r * 0.35,
        circle.r * 0.1,
        circle.x,
        circle.y,
        circle.r,
      );
      gradient.addColorStop(0, '#FFA23A');
      gradient.addColorStop(1, '#D9620F');
      circ(ctx, circle.x, circle.y, circle.r, null);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,45,0,.45)';
      ctx.lineWidth = circle.r * 0.05;
      for (const k of [-0.55, 0, 0.55]) {
        ctx.beginPath();
        ctx.ellipse(
          circle.x + k * circle.r * 0.55,
          circle.y,
          circle.r * (0.45 - Math.abs(k) * 0.2),
          circle.r * 0.96,
          0,
          0,
          7,
        );
        ctx.stroke();
      }
      ctx.fillStyle = '#3A1A05';
      const e = circle.r * 0.22;
      [
        [-1, 1],
        [1, 1],
      ].forEach(([s]) => {
        ctx.beginPath();
        ctx.moveTo(circle.x + s * circle.r * 0.35, circle.y - circle.r * 0.32);
        ctx.lineTo(circle.x + s * circle.r * 0.35 - e, circle.y - circle.r * 0.08);
        ctx.lineTo(circle.x + s * circle.r * 0.35 + e, circle.y - circle.r * 0.08);
        ctx.closePath();
        ctx.fill();
      });
      ctx.beginPath();
      ctx.moveTo(circle.x - circle.r * 0.5, circle.y + circle.r * 0.18);
      for (let i = 0; i <= 6; i++)
        ctx.lineTo(circle.x - circle.r * 0.5 + (i * circle.r) / 6, circle.y + circle.r * (0.18 + (i % 2 ? 0.16 : 0.3)));
      ctx.quadraticCurveTo(circle.x, circle.y + circle.r * 0.72, circle.x - circle.r * 0.5, circle.y + circle.r * 0.18);
      ctx.fill();
      ctx.fillStyle = '#3E7A22';
      ctx.fillRect(circle.x - circle.r * 0.08, circle.y - circle.r * 1.02, circle.r * 0.16, circle.r * 0.22);
    },
    bump(ctx, o) {
      // jack-o-lantern, lit
      const gradient = ctx.createRadialGradient(o.x, o.y, o.r * 0.6, o.x, o.y, o.r * 1.6);
      gradient.addColorStop(0, 'rgba(255,170,40,.45)');
      gradient.addColorStop(1, 'rgba(255,170,40,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r * 1.6, 0, 7);
      ctx.fill();
      const g = ctx.createRadialGradient(o.x - 0.06, o.y - 0.07, 0.02, o.x, o.y, o.r);
      g.addColorStop(0, '#FFB347');
      g.addColorStop(1, '#E06A10');
      circ(ctx, o.x, o.y, o.r, null);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.fillStyle = '#FFE36B';
      [[-0.4], [0.4]].forEach(([s]) => {
        ctx.beginPath();
        ctx.moveTo(o.x + s * o.r, o.y - o.r * 0.35);
        ctx.lineTo(o.x + s * o.r - 0.05, o.y - o.r * 0.05);
        ctx.lineTo(o.x + s * o.r + 0.05, o.y - o.r * 0.05);
        ctx.closePath();
        ctx.fill();
      });
      ctx.beginPath();
      ctx.ellipse(o.x, o.y + o.r * 0.32, o.r * 0.45, o.r * 0.16, 0, 0, Math.PI);
      ctx.fill();
    },
    tile(ctx, random) {
      // night sky: stars, a bat, a gravestone; tile is 4 x 4 world tiles
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = `rgba(255,240,200,${0.3 + random() * 0.5})`;
        ctx.beginPath();
        ctx.arc(random() * 4, random() * 4, 0.012 + random() * 0.02, 0, 7);
        ctx.fill();
      }
      const bx = 0.6 + random() * 2.6,
        by = 0.6 + random() * 2.6;
      ctx.fillStyle = 'rgba(10,5,18,.85)';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - 0.12, by - 0.1, bx - 0.24, by - 0.02);
      ctx.quadraticCurveTo(bx - 0.16, by + 0.02, bx - 0.13, by + 0.07);
      ctx.quadraticCurveTo(bx - 0.06, by + 0.02, bx, by + 0.05);
      ctx.quadraticCurveTo(bx + 0.06, by + 0.02, bx + 0.13, by + 0.07);
      ctx.quadraticCurveTo(bx + 0.16, by + 0.02, bx + 0.24, by - 0.02);
      ctx.quadraticCurveTo(bx + 0.12, by - 0.1, bx, by);
      ctx.fill();
      const gx = 0.5 + random() * 3,
        gy = 0.6 + random() * 3;
      ctx.fillStyle = 'rgba(90,80,110,.55)';
      ctx.beginPath();
      ctx.moveTo(gx - 0.14, gy + 0.2);
      ctx.lineTo(gx - 0.14, gy - 0.05);
      ctx.arc(gx, gy - 0.05, 0.14, Math.PI, 0);
      ctx.lineTo(gx + 0.14, gy + 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(40,30,55,.6)';
      ctx.fillRect(gx - 0.02, gy - 0.12, 0.04, 0.16);
      ctx.fillRect(gx - 0.07, gy - 0.07, 0.14, 0.035);
    },
  },
  space: {
    name: 'Space',
    turf: '#4537A0',
    seam: 'rgba(130,220,255,.28)',
    wall: '#C9D4E6',
    shadow: 0.45,
    flag: '#29D3FF',
    base: ['#151A3A', '#04050E'],
    mill: { arm: '#E2B33C', hub: '#C9D4E6', mid: '#29D3FF' },
    poly(ctx, o) {
      const players = o.P;
      if (players.length === 3) {
        // asteroid shard
        ctx.save();
        golfPolyPath(ctx, players);
        ctx.fillStyle = '#8C909C';
        ctx.fill();
        ctx.clip();
        const [cx, cy] = golfCenter(players);
        const R = golfRandom(Math.round(cx * 97 + cy * 31));
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = 'rgba(60,62,72,.55)';
          ctx.beginPath();
          ctx.arc(cx + (R() - 0.5) * 0.3, cy + (R() - 0.5) * 0.3, 0.03 + R() * 0.04, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      } else {
        // steel crate with rivets
        ctx.save();
        golfPolyPath(ctx, players);
        ctx.fillStyle = '#9AA6B8';
        ctx.fill();
        ctx.clip();
        const [cx, cy] = golfCenter(players);
        ctx.strokeStyle = '#6E7A8E';
        ctx.lineWidth = 0.04;
        ctx.beginPath();
        players.forEach((player, i) => {
          const q = [cx + (player[0] - cx) * 0.72, cy + (player[1] - cy) * 0.72];
          i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
        });
        ctx.closePath();
        ctx.stroke();
        players.forEach(player =>
          circ(ctx, cx + (player[0] - cx) * 0.86, cy + (player[1] - cy) * 0.86, 0.025, '#5A6578'),
        );
        ctx.restore();
      }
    },
    stick(ctx, a, b) {
      // red laser
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,60,90,.35)';
      ctx.lineWidth = GOLF_PHYSICS.STK * 4.2;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      ctx.strokeStyle = '#FF4D6D';
      ctx.lineWidth = GOLF_PHYSICS.STK * 2;
      ctx.stroke();
      ctx.strokeStyle = '#FFD6DE';
      ctx.lineWidth = GOLF_PHYSICS.STK * 0.7;
      ctx.stroke();
    },
    circ(ctx, circle) {
      // ringed planet
      const r = circle.r * 0.8,
        gradient = ctx.createRadialGradient(circle.x - r * 0.35, circle.y - r * 0.4, r * 0.1, circle.x, circle.y, r);
      gradient.addColorStop(0, '#FFC28A');
      gradient.addColorStop(0.6, '#E8735A');
      gradient.addColorStop(1, '#9B3D4E');
      ctx.save();
      ctx.translate(circle.x, circle.y);
      ctx.rotate(-0.35);
      ctx.strokeStyle = 'rgba(250,220,170,.85)';
      ctx.lineWidth = circle.r * 0.09;
      ctx.beginPath();
      ctx.ellipse(0, 0, circle.r * 0.98, circle.r * 0.3, 0, Math.PI, 2 * Math.PI);
      ctx.stroke();
      ctx.restore();
      circ(ctx, circle.x, circle.y, r, null);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.save();
      ctx.translate(circle.x, circle.y);
      ctx.rotate(-0.35);
      ctx.strokeStyle = 'rgba(250,220,170,.9)';
      ctx.lineWidth = circle.r * 0.09;
      ctx.beginPath();
      ctx.ellipse(0, 0, circle.r * 0.98, circle.r * 0.3, 0, 0, Math.PI);
      ctx.stroke();
      ctx.restore();
    },
    bump(ctx, o) {
      // glowing orb
      const gradient = ctx.createRadialGradient(o.x, o.y, o.r * 0.4, o.x, o.y, o.r * 1.7);
      gradient.addColorStop(0, 'rgba(70,220,255,.5)');
      gradient.addColorStop(1, 'rgba(70,220,255,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r * 1.7, 0, 7);
      ctx.fill();
      const g = ctx.createRadialGradient(o.x - 0.05, o.y - 0.06, 0.01, o.x, o.y, o.r);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.35, '#9EF0FF');
      g.addColorStop(1, '#1A9CD8');
      circ(ctx, o.x, o.y, o.r, null);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          rr = i % 2 ? o.r * 0.12 : o.r * 0.55;
        ctx.lineTo(o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
    },
    tile(ctx, random) {
      for (let i = 0; i < 46; i++) {
        const r = 0.008 + random() * random() * 0.035;
        ctx.fillStyle = `rgba(255,255,255,${0.35 + random() * 0.6})`;
        ctx.beginPath();
        ctx.arc(random() * 4, random() * 4, r, 0, 7);
        ctx.fill();
      }
      if (random() < 0.7) {
        const x = 0.5 + random() * 3,
          y = 0.5 + random() * 3,
          r = 0.12 + random() * 0.12,
          gradient = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
        gradient.addColorStop(0, '#8FA7FF');
        gradient.addColorStop(1, '#2B3A8C');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
      }
      for (let i = 0; i < 3; i++) {
        const x = random() * 4,
          y = random() * 4;
        ctx.strokeStyle = 'rgba(255,255,255,.7)';
        ctx.lineWidth = 0.01;
        ctx.beginPath();
        ctx.moveTo(x - 0.05, y);
        ctx.lineTo(x + 0.05, y);
        ctx.moveTo(x, y - 0.05);
        ctx.lineTo(x, y + 0.05);
        ctx.stroke();
      }
    },
  },
  jungle: {
    name: 'Congo River',
    turf: '#3A8F2A',
    seam: 'rgba(0,0,0,.07)',
    wall: '#9B6B35',
    shadow: 0.35,
    flag: '#FFD23F',
    base: ['#2A8E9C', '#155A68'],
    mill: { arm: '#8B5A2B', hub: '#5C3A1A', mid: '#C9934F' },
    turfTex(ctx, Q, R) {
      for (let i = 0; i < Q.cols * Q.rows * 7; i++) {
        const x = R() * Q.cols,
          y = R() * Q.rows,
          a = R() * 6;
        ctx.fillStyle = R() < 0.5 ? 'rgba(20,80,10,.22)' : 'rgba(150,210,80,.16)';
        ctx.beginPath();
        ctx.ellipse(x, y, 0.07, 0.025, a, 0, 7);
        ctx.fill();
      }
    },
    wallTex(ctx, grid) {
      // bamboo joints
      ctx.fillStyle = 'rgba(60,35,10,.55)';
      grid.loops.forEach(loop => {
        for (let i = 0; i < loop.length; i++) {
          const a = loop[i],
            b = loop[(i + 1) % loop.length],
            distance = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let t = 0.35; t < distance; t += 0.45) {
            const x = a[0] + ((b[0] - a[0]) * t) / distance,
              y = a[1] + ((b[1] - a[1]) * t) / distance;
            ctx.beginPath();
            ctx.arc(x, y, 0.07, 0, 7);
            ctx.fill();
          }
        }
      });
    },
    poly(ctx, o) {
      const players = o.P;
      if (players.length === 3) {
        // mossy rock
        ctx.save();
        golfPolyPath(ctx, players);
        const [x0, y0, x1, y1] = golfBounds(players),
          gradient = ctx.createLinearGradient(x0, y0, x1, y1);
        gradient.addColorStop(0, '#A29C8C');
        gradient.addColorStop(1, '#6C675A');
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.clip();
        const [cx, cy] = golfCenter(players);
        ctx.fillStyle = 'rgba(70,130,40,.6)';
        ctx.beginPath();
        ctx.ellipse(cx - 0.05, cy - 0.08, 0.12, 0.06, 0.4, 0, 7);
        ctx.fill();
        ctx.restore();
      } else {
        // wooden crate
        ctx.save();
        golfPolyPath(ctx, players);
        ctx.fillStyle = '#B07A3E';
        ctx.fill();
        ctx.clip();
        const [cx, cy] = golfCenter(players);
        ctx.strokeStyle = 'rgba(90,50,15,.6)';
        ctx.lineWidth = 0.025;
        for (const f of [-0.33, 0, 0.33]) {
          const player = players[0],
            b = players[1],
            d = players[3];
          ctx.beginPath();
          ctx.moveTo(
            cx + (b[0] - player[0]) * f - (d[0] - player[0]) * 0.5,
            cy + (b[1] - player[1]) * f - (d[1] - player[1]) * 0.5,
          );
          ctx.lineTo(
            cx + (b[0] - player[0]) * f + (d[0] - player[0]) * 0.5,
            cy + (b[1] - player[1]) * f + (d[1] - player[1]) * 0.5,
          );
          ctx.stroke();
        }
        ctx.strokeStyle = '#6A4218';
        ctx.lineWidth = 0.06;
        golfPolyPath(ctx, players);
        ctx.stroke();
        ctx.restore();
      }
    },
    stick(ctx, a, b) {
      /* log */ ctx.lineCap = 'round';
      ctx.strokeStyle = '#6E4421';
      ctx.lineWidth = GOLF_PHYSICS.STK * 2.2;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(220,170,110,.6)';
      ctx.lineWidth = GOLF_PHYSICS.STK * 0.6;
      ctx.stroke();
    },
    circ(ctx, circle) {
      // tree stump
      circ(ctx, circle.x, circle.y, circle.r, '#6B4423');
      circ(ctx, circle.x, circle.y, circle.r * 0.84, '#D9B27A');
      ctx.strokeStyle = 'rgba(140,90,40,.6)';
      ctx.lineWidth = circle.r * 0.035;
      for (const k of [0.62, 0.42, 0.22]) {
        ctx.beginPath();
        ctx.arc(circle.x, circle.y, circle.r * k, 0, 7);
        ctx.stroke();
      }
    },
    bump(ctx, o) {
      // coconut
      const gradient = ctx.createRadialGradient(o.x - 0.06, o.y - 0.07, 0.02, o.x, o.y, o.r);
      gradient.addColorStop(0, '#9A6B40');
      gradient.addColorStop(1, '#5A3818');
      circ(ctx, o.x, o.y, o.r, null);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,20,5,.5)';
      ctx.lineWidth = 0.012;
      for (let i = 0; i < 14; i++) {
        const a = i * 0.45,
          r1 = o.r * 0.5,
          r2 = o.r * 0.95;
        ctx.beginPath();
        ctx.moveTo(o.x + Math.cos(a) * r1, o.y + Math.sin(a) * r1);
        ctx.lineTo(o.x + Math.cos(a + 0.2) * r2, o.y + Math.sin(a + 0.2) * r2);
        ctx.stroke();
      }
      [
        [-0.25, -0.2],
        [0.25, -0.2],
        [0, 0.18],
      ].forEach(([dx, dy]) => circ(ctx, o.x + dx * o.r, o.y + dy * o.r, o.r * 0.12, '#2A1505'));
    },
    tile(ctx, random) {
      // river: ripples, lily pads, reeds
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.lineWidth = 0.02;
      for (let i = 0; i < 9; i++) {
        const x = random() * 4,
          y = random() * 4,
          w = 0.15 + random() * 0.2;
        ctx.beginPath();
        ctx.arc(x, y, w, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const x = 0.3 + random() * 3.4,
          y = 0.3 + random() * 3.4,
          r = 0.1 + random() * 0.08,
          a = random() * 6;
        ctx.fillStyle = '#3E8E3A';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.arc(x, y, r, a + 0.35, a + 2 * Math.PI - 0.05);
        ctx.closePath();
        ctx.fill();
        if (random() < 0.4) circ(ctx, x + r * 0.2, y - r * 0.2, r * 0.28, '#F6B5D0');
      }
      const rx = random() * 4,
        ry = random() * 4;
      ctx.strokeStyle = '#4E7A2A';
      ctx.lineWidth = 0.025;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(rx + k * 0.05, ry);
        ctx.lineTo(rx + k * 0.05 - 0.04 + random() * 0.08, ry - 0.25 - random() * 0.1);
        ctx.stroke();
      }
    },
  },
  circus: {
    name: 'Circus',
    turf: '#1F9A4B',
    seam: 'rgba(255,255,255,.08)',
    wall: '#FFFFFF',
    shadow: 0.3,
    flag: '#FFD23F',
    base: ['#C8202F', '#7E0F1B'],
    mill: { arm: null, hub: '#FFD23F', mid: '#E8141B' },
    wallStripes: ['#E8141B', '#FFFFFF'],
    poly(ctx, o) {
      const players = o.P;
      if (players.length === 3) {
        // striped pennant
        ctx.save();
        golfPolyPath(ctx, players);
        ctx.fillStyle = '#FFD23F';
        ctx.fill();
        ctx.clip();
        const [x0, y0, x1, y1] = golfBounds(players);
        ctx.fillStyle = '#2F6BD8';
        for (let x = x0 - 1; x < x1; x += 0.16) ctx.fillRect(x, y0, 0.08, y1 - y0);
        ctx.restore();
        ctx.strokeStyle = '#B8121E';
        ctx.lineWidth = 0.03;
        golfPolyPath(ctx, players);
        ctx.stroke();
      } else {
        // blue podium with a star
        ctx.save();
        golfPolyPath(ctx, players);
        ctx.fillStyle = '#2F6BD8';
        ctx.fill();
        ctx.strokeStyle = '#FFD23F';
        ctx.lineWidth = 0.05;
        ctx.stroke();
        const [cx, cy] = golfCenter(players),
          r = Math.hypot(players[0][0] - cx, players[0][1] - cy) * 0.45;
        ctx.fillStyle = '#FFD23F';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            rr = i % 2 ? r * 0.45 : r;
          ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    },
    stick(ctx, a, b) {
      // candy-striped pole
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = GOLF_PHYSICS.STK * 2;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.setLineDash([0.06, 0.08]);
      ctx.strokeStyle = '#E8141B';
      ctx.stroke();
      ctx.setLineDash([]);
    },
    circ(ctx, circle) {
      // circus ball
      const cols = ['#E8141B', '#FFD23F', '#2F6BD8', '#FFFFFF'];
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = cols[i % 4];
        ctx.beginPath();
        ctx.moveTo(circle.x, circle.y);
        ctx.arc(circle.x, circle.y, circle.r, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
        ctx.closePath();
        ctx.fill();
      }
      const gradient = ctx.createRadialGradient(
        circle.x - circle.r * 0.35,
        circle.y - circle.r * 0.4,
        circle.r * 0.05,
        circle.x,
        circle.y,
        circle.r,
      );
      gradient.addColorStop(0, 'rgba(255,255,255,.55)');
      gradient.addColorStop(0.4, 'rgba(255,255,255,0)');
      gradient.addColorStop(1, 'rgba(0,0,0,.25)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(circle.x, circle.y, circle.r, 0, 7);
      ctx.fill();
      circ(ctx, circle.x, circle.y, circle.r * 0.16, '#FFD23F');
    },
    bump(ctx, o) {
      // clown nose
      const gradient = ctx.createRadialGradient(o.x - 0.07, o.y - 0.08, 0.01, o.x, o.y, o.r);
      gradient.addColorStop(0, '#FF8A8A');
      gradient.addColorStop(0.3, '#F0202A');
      gradient.addColorStop(1, '#A80C14');
      circ(ctx, o.x, o.y, o.r, null);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath();
      ctx.ellipse(o.x - o.r * 0.35, o.y - o.r * 0.4, o.r * 0.22, o.r * 0.12, -0.6, 0, 7);
      ctx.fill();
    },
    tile(ctx, random) {
      // big top: red and cream stripes, gold stars
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 ? '#F6E7C8' : '#C8202F';
        ctx.fillRect(i * 0.5, 0, 0.5, 4);
      }
      for (let i = 0; i < 3; i++) {
        const x = random() * 4,
          y = random() * 4,
          r = 0.07;
        ctx.fillStyle = 'rgba(255,210,63,.9)';
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = -Math.PI / 2 + (k * Math.PI) / 5,
            rr = k % 2 ? r * 0.45 : r;
          ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill();
      }
    },
  },
};
/* the Classic course in the house look */
// sunny and shady places on grass; `repeats` lets them run on over the edges of a tile
function softPlaces(ctx, random, wide, high, count, repeats) {
  const edge = repeats ? [-1, 0, 1] : [0];
  for (let i = 0; i < count; i++) {
    const x = random() * wide,
      y = random() * high,
      r = 0.5 + random() * 0.9,
      light = i % 2 ? '235,255,150' : '0,60,40';
    for (const across of edge)
      for (const down of edge) {
        const cx = x + across * wide,
          cy = y + down * high,
          gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        gradient.addColorStop(0, `rgba(${light},${repeats ? 0.08 : 0.13})`);
        gradient.addColorStop(1, `rgba(${light},0)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
  }
}
Object.assign(GOLF_THEMES.classic, {
  turf: '#3fb23c',
  seam: 'rgba(255,255,255,.045)',
  wall: '#fffdf7',
  shadow: 0.32,
  base: ['#74c35a', '#3c8a35'],
  depth: 0.13,
  side: '#b8aecb',
  cupRim: true,
  turfTex(ctx, Q, R) {
    // mowing stripes, then grain
    for (let x = -Q.rows; x < Q.cols + Q.rows; x += 0.5) {
      ctx.fillStyle = Math.round(x * 2) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,60,0,.06)';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5 - Q.rows * 0.35, Q.rows);
      ctx.lineTo(x - Q.rows * 0.35, Q.rows);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < Q.cols * Q.rows * 26; i++) {
      ctx.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,50,0,.08)';
      ctx.fillRect(R() * Q.cols, R() * Q.rows, 0.035, 0.012);
    }
    softPlaces(ctx, R, Q.cols, Q.rows, Math.ceil(Q.cols * Q.rows * 0.4), false);
  },
  tile(ctx, random) {
    // garden around the course: darker grass, tufts, flowers, pebbles
    softPlaces(ctx, random, 4, 4, 14, true);
    for (let i = 0; i < 70; i++) {
      ctx.strokeStyle = random() < 0.5 ? 'rgba(20,80,20,.35)' : 'rgba(190,240,150,.3)';
      ctx.lineWidth = 0.012;
      const x = random() * 4,
        y = random() * 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 0.03, y - 0.07);
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.01, y - 0.08);
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.04, y - 0.06);
      ctx.stroke();
    }
    const fl = ['#FFD447', '#E875A5', '#ffffff', '#ff8a5c'];
    for (let i = 0; i < 9; i++) {
      const x = 0.2 + random() * 3.6,
        y = 0.2 + random() * 3.6,
        col = fl[Math.floor(random() * fl.length)];
      for (let k = 0; k < 5; k++) {
        const a = k * 1.2566;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * 0.035, y + Math.sin(a) * 0.035, 0.028, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#ffb02e';
      ctx.beginPath();
      ctx.arc(x, y, 0.02, 0, 7);
      ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      const x = random() * 4,
        y = random() * 4,
        r = 0.04 + random() * 0.05;
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.beginPath();
      ctx.ellipse(x + 0.01, y + 0.02, r, r * 0.7, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#cfc8bd';
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.7, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.3, y - r * 0.25, r * 0.35, r * 0.2, 0, 0, 7);
      ctx.fill();
    }
    for (let i = 0; i < 2; i++) {
      const x = 0.4 + random() * 3.2,
        y = 0.4 + random() * 3.2;
      [
        [0, 0, 0.2],
        [0.16, 0.05, 0.15],
        [-0.15, 0.06, 0.14],
      ].forEach(([dx, dy, r]) => {
        ctx.fillStyle = 'rgba(0,0,0,.2)';
        ctx.beginPath();
        ctx.arc(x + dx + 0.02, y + dy + 0.04, r, 0, 7);
        ctx.fill();
      });
      [
        [0, 0, 0.2],
        [0.16, 0.05, 0.15],
        [-0.15, 0.06, 0.14],
      ].forEach(([dx, dy, r]) => {
        const gradient = ctx.createRadialGradient(x + dx - r * 0.3, y + dy - r * 0.35, r * 0.1, x + dx, y + dy, r);
        gradient.addColorStop(0, '#5fc24a');
        gradient.addColorStop(1, '#2a7a2a');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, r, 0, 7);
        ctx.fill();
      });
    }
  },
});
