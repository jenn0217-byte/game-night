/* Mini Golf: the colours of every course */
/* themes: same holes and physics, different look. g.th = classic | halloween | space | jungle | circus */
const mgShade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16),
    r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255,
    m = v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
};
const mgPolyPath = (x, P) => {
  x.beginPath();
  x.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) x.lineTo(P[i][0], P[i][1]);
  x.closePath();
};
const mgBB = P => {
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  P.forEach(p => {
    x0 = Math.min(x0, p[0]);
    y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]);
    y1 = Math.max(y1, p[1]);
  });
  return [x0, y0, x1, y1];
};
const mgCen = P => [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
/* small seeded random so every phone draws the same decorations */
const mgRand = seed => {
  let s = seed * 9301 + 49297;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
};
const MGTH = {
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
    turfTex(c, Q, R) {
      for (let i = 0; i < Q.cols * Q.rows * 5; i++) {
        c.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(140,200,90,.10)';
        c.beginPath();
        c.ellipse(R() * Q.cols, R() * Q.rows, 0.05 + R() * 0.1, 0.03 + R() * 0.05, R() * 3, 0, 7);
        c.fill();
      }
    },
    poly(c, o) {
      const P = o.P;
      if (P.length === 3) {
        // candy corn: yellow base, orange middle, white tip
        const [x0, y0, x1, y1] = mgBB(P),
          h = y1 - y0;
        c.save();
        mgPolyPath(c, P);
        c.clip();
        c.fillStyle = '#FFD23F';
        c.fillRect(x0, y0, x1 - x0, h);
        c.fillStyle = '#F28C1A';
        c.fillRect(x0, y0, x1 - x0, h * 0.66);
        c.fillStyle = '#FFF8E6';
        c.fillRect(x0, y0, x1 - x0, h * 0.3);
        c.restore();
      } else {
        // dark wood crate with an X
        c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#5A3A22';
        c.fill();
        c.clip();
        c.strokeStyle = '#7B5233';
        c.lineWidth = 0.05;
        c.beginPath();
        c.moveTo(P[0][0], P[0][1]);
        c.lineTo(P[2][0], P[2][1]);
        c.moveTo(P[1][0], P[1][1]);
        c.lineTo(P[3][0], P[3][1]);
        c.stroke();
        c.strokeStyle = '#2E1C10';
        c.lineWidth = 0.06;
        mgPolyPath(c, P);
        c.stroke();
        c.restore();
      }
    },
    stick(c, a, b) {
      // a bone
      c.lineCap = 'round';
      c.strokeStyle = '#F1ECDD';
      c.lineWidth = MG.STK * 2;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        L = Math.hypot(dx, dy) || 1,
        nx = (-dy / L) * MG.STK * 0.9,
        ny = (dx / L) * MG.STK * 0.9;
      for (const p of [a, b])
        for (const sg of [-1, 1]) circ(c, p[0] + nx * sg, p[1] + ny * sg, MG.STK * 1.15, '#F1ECDD');
    },
    circ(c, o) {
      // pumpkin, carved
      const g = c.createRadialGradient(o.x - o.r * 0.3, o.y - o.r * 0.35, o.r * 0.1, o.x, o.y, o.r);
      g.addColorStop(0, '#FFA23A');
      g.addColorStop(1, '#D9620F');
      circ(c, o.x, o.y, o.r, null);
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = 'rgba(120,45,0,.45)';
      c.lineWidth = o.r * 0.05;
      for (const k of [-0.55, 0, 0.55]) {
        c.beginPath();
        c.ellipse(o.x + k * o.r * 0.55, o.y, o.r * (0.45 - Math.abs(k) * 0.2), o.r * 0.96, 0, 0, 7);
        c.stroke();
      }
      c.fillStyle = '#3A1A05';
      const e = o.r * 0.22;
      [
        [-1, 1],
        [1, 1],
      ].forEach(([s]) => {
        c.beginPath();
        c.moveTo(o.x + s * o.r * 0.35, o.y - o.r * 0.32);
        c.lineTo(o.x + s * o.r * 0.35 - e, o.y - o.r * 0.08);
        c.lineTo(o.x + s * o.r * 0.35 + e, o.y - o.r * 0.08);
        c.closePath();
        c.fill();
      });
      c.beginPath();
      c.moveTo(o.x - o.r * 0.5, o.y + o.r * 0.18);
      for (let i = 0; i <= 6; i++) c.lineTo(o.x - o.r * 0.5 + (i * o.r) / 6, o.y + o.r * (0.18 + (i % 2 ? 0.16 : 0.3)));
      c.quadraticCurveTo(o.x, o.y + o.r * 0.72, o.x - o.r * 0.5, o.y + o.r * 0.18);
      c.fill();
      c.fillStyle = '#3E7A22';
      c.fillRect(o.x - o.r * 0.08, o.y - o.r * 1.02, o.r * 0.16, o.r * 0.22);
    },
    bump(c, o) {
      // jack-o-lantern, lit
      const gl = c.createRadialGradient(o.x, o.y, o.r * 0.6, o.x, o.y, o.r * 1.6);
      gl.addColorStop(0, 'rgba(255,170,40,.45)');
      gl.addColorStop(1, 'rgba(255,170,40,0)');
      c.fillStyle = gl;
      c.beginPath();
      c.arc(o.x, o.y, o.r * 1.6, 0, 7);
      c.fill();
      const g = c.createRadialGradient(o.x - 0.06, o.y - 0.07, 0.02, o.x, o.y, o.r);
      g.addColorStop(0, '#FFB347');
      g.addColorStop(1, '#E06A10');
      circ(c, o.x, o.y, o.r, null);
      c.fillStyle = g;
      c.fill();
      c.fillStyle = '#FFE36B';
      [[-0.4], [0.4]].forEach(([s]) => {
        c.beginPath();
        c.moveTo(o.x + s * o.r, o.y - o.r * 0.35);
        c.lineTo(o.x + s * o.r - 0.05, o.y - o.r * 0.05);
        c.lineTo(o.x + s * o.r + 0.05, o.y - o.r * 0.05);
        c.closePath();
        c.fill();
      });
      c.beginPath();
      c.ellipse(o.x, o.y + o.r * 0.32, o.r * 0.45, o.r * 0.16, 0, 0, Math.PI);
      c.fill();
    },
    tile(c, R) {
      // night sky: stars, a bat, a gravestone; tile is 4 x 4 world tiles
      for (let i = 0; i < 26; i++) {
        c.fillStyle = `rgba(255,240,200,${0.3 + R() * 0.5})`;
        c.beginPath();
        c.arc(R() * 4, R() * 4, 0.012 + R() * 0.02, 0, 7);
        c.fill();
      }
      const bx = 0.6 + R() * 2.6,
        by = 0.6 + R() * 2.6;
      c.fillStyle = 'rgba(10,5,18,.85)';
      c.beginPath();
      c.moveTo(bx, by);
      c.quadraticCurveTo(bx - 0.12, by - 0.1, bx - 0.24, by - 0.02);
      c.quadraticCurveTo(bx - 0.16, by + 0.02, bx - 0.13, by + 0.07);
      c.quadraticCurveTo(bx - 0.06, by + 0.02, bx, by + 0.05);
      c.quadraticCurveTo(bx + 0.06, by + 0.02, bx + 0.13, by + 0.07);
      c.quadraticCurveTo(bx + 0.16, by + 0.02, bx + 0.24, by - 0.02);
      c.quadraticCurveTo(bx + 0.12, by - 0.1, bx, by);
      c.fill();
      const gx = 0.5 + R() * 3,
        gy = 0.6 + R() * 3;
      c.fillStyle = 'rgba(90,80,110,.55)';
      c.beginPath();
      c.moveTo(gx - 0.14, gy + 0.2);
      c.lineTo(gx - 0.14, gy - 0.05);
      c.arc(gx, gy - 0.05, 0.14, Math.PI, 0);
      c.lineTo(gx + 0.14, gy + 0.2);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(40,30,55,.6)';
      c.fillRect(gx - 0.02, gy - 0.12, 0.04, 0.16);
      c.fillRect(gx - 0.07, gy - 0.07, 0.14, 0.035);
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
    poly(c, o) {
      const P = o.P;
      if (P.length === 3) {
        // asteroid shard
        c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#8C909C';
        c.fill();
        c.clip();
        const [cx, cy] = mgCen(P);
        const R = mgRand(Math.round(cx * 97 + cy * 31));
        for (let i = 0; i < 4; i++) {
          c.fillStyle = 'rgba(60,62,72,.55)';
          c.beginPath();
          c.arc(cx + (R() - 0.5) * 0.3, cy + (R() - 0.5) * 0.3, 0.03 + R() * 0.04, 0, 7);
          c.fill();
        }
        c.restore();
      } else {
        // steel crate with rivets
        c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#9AA6B8';
        c.fill();
        c.clip();
        const [cx, cy] = mgCen(P);
        c.strokeStyle = '#6E7A8E';
        c.lineWidth = 0.04;
        c.beginPath();
        P.forEach((p, i) => {
          const q = [cx + (p[0] - cx) * 0.72, cy + (p[1] - cy) * 0.72];
          i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]);
        });
        c.closePath();
        c.stroke();
        P.forEach(p => circ(c, cx + (p[0] - cx) * 0.86, cy + (p[1] - cy) * 0.86, 0.025, '#5A6578'));
        c.restore();
      }
    },
    stick(c, a, b) {
      // red laser
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,60,90,.35)';
      c.lineWidth = MG.STK * 4.2;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
      c.strokeStyle = '#FF4D6D';
      c.lineWidth = MG.STK * 2;
      c.stroke();
      c.strokeStyle = '#FFD6DE';
      c.lineWidth = MG.STK * 0.7;
      c.stroke();
    },
    circ(c, o) {
      // ringed planet
      const r = o.r * 0.8,
        g = c.createRadialGradient(o.x - r * 0.35, o.y - r * 0.4, r * 0.1, o.x, o.y, r);
      g.addColorStop(0, '#FFC28A');
      g.addColorStop(0.6, '#E8735A');
      g.addColorStop(1, '#9B3D4E');
      c.save();
      c.translate(o.x, o.y);
      c.rotate(-0.35);
      c.strokeStyle = 'rgba(250,220,170,.85)';
      c.lineWidth = o.r * 0.09;
      c.beginPath();
      c.ellipse(0, 0, o.r * 0.98, o.r * 0.3, 0, Math.PI, 2 * Math.PI);
      c.stroke();
      c.restore();
      circ(c, o.x, o.y, r, null);
      c.fillStyle = g;
      c.fill();
      c.save();
      c.translate(o.x, o.y);
      c.rotate(-0.35);
      c.strokeStyle = 'rgba(250,220,170,.9)';
      c.lineWidth = o.r * 0.09;
      c.beginPath();
      c.ellipse(0, 0, o.r * 0.98, o.r * 0.3, 0, 0, Math.PI);
      c.stroke();
      c.restore();
    },
    bump(c, o) {
      // glowing orb
      const gl = c.createRadialGradient(o.x, o.y, o.r * 0.4, o.x, o.y, o.r * 1.7);
      gl.addColorStop(0, 'rgba(70,220,255,.5)');
      gl.addColorStop(1, 'rgba(70,220,255,0)');
      c.fillStyle = gl;
      c.beginPath();
      c.arc(o.x, o.y, o.r * 1.7, 0, 7);
      c.fill();
      const g = c.createRadialGradient(o.x - 0.05, o.y - 0.06, 0.01, o.x, o.y, o.r);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.35, '#9EF0FF');
      g.addColorStop(1, '#1A9CD8');
      circ(c, o.x, o.y, o.r, null);
      c.fillStyle = g;
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          rr = i % 2 ? o.r * 0.12 : o.r * 0.55;
        c.lineTo(o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr);
      }
      c.closePath();
      c.fill();
    },
    tile(c, R) {
      for (let i = 0; i < 46; i++) {
        const r = 0.008 + R() * R() * 0.035;
        c.fillStyle = `rgba(255,255,255,${0.35 + R() * 0.6})`;
        c.beginPath();
        c.arc(R() * 4, R() * 4, r, 0, 7);
        c.fill();
      }
      if (R() < 0.7) {
        const x = 0.5 + R() * 3,
          y = 0.5 + R() * 3,
          r = 0.12 + R() * 0.12,
          g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
        g.addColorStop(0, '#8FA7FF');
        g.addColorStop(1, '#2B3A8C');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
      for (let i = 0; i < 3; i++) {
        const x = R() * 4,
          y = R() * 4;
        c.strokeStyle = 'rgba(255,255,255,.7)';
        c.lineWidth = 0.01;
        c.beginPath();
        c.moveTo(x - 0.05, y);
        c.lineTo(x + 0.05, y);
        c.moveTo(x, y - 0.05);
        c.lineTo(x, y + 0.05);
        c.stroke();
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
    turfTex(c, Q, R) {
      for (let i = 0; i < Q.cols * Q.rows * 7; i++) {
        const x = R() * Q.cols,
          y = R() * Q.rows,
          a = R() * 6;
        c.fillStyle = R() < 0.5 ? 'rgba(20,80,10,.22)' : 'rgba(150,210,80,.16)';
        c.beginPath();
        c.ellipse(x, y, 0.07, 0.025, a, 0, 7);
        c.fill();
      }
    },
    wallTex(c, Q) {
      // bamboo joints
      c.fillStyle = 'rgba(60,35,10,.55)';
      Q.loops.forEach(L => {
        for (let i = 0; i < L.length; i++) {
          const a = L[i],
            b = L[(i + 1) % L.length],
            d = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let t = 0.35; t < d; t += 0.45) {
            const x = a[0] + ((b[0] - a[0]) * t) / d,
              y = a[1] + ((b[1] - a[1]) * t) / d;
            c.beginPath();
            c.arc(x, y, 0.07, 0, 7);
            c.fill();
          }
        }
      });
    },
    poly(c, o) {
      const P = o.P;
      if (P.length === 3) {
        // mossy rock
        c.save();
        mgPolyPath(c, P);
        const [x0, y0, x1, y1] = mgBB(P),
          g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, '#A29C8C');
        g.addColorStop(1, '#6C675A');
        c.fillStyle = g;
        c.fill();
        c.clip();
        const [cx, cy] = mgCen(P);
        c.fillStyle = 'rgba(70,130,40,.6)';
        c.beginPath();
        c.ellipse(cx - 0.05, cy - 0.08, 0.12, 0.06, 0.4, 0, 7);
        c.fill();
        c.restore();
      } else {
        // wooden crate
        c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#B07A3E';
        c.fill();
        c.clip();
        const [cx, cy] = mgCen(P);
        c.strokeStyle = 'rgba(90,50,15,.6)';
        c.lineWidth = 0.025;
        for (const f of [-0.33, 0, 0.33]) {
          const a = P[0],
            b = P[1],
            d = P[3];
          c.beginPath();
          c.moveTo(cx + (b[0] - a[0]) * f - (d[0] - a[0]) * 0.5, cy + (b[1] - a[1]) * f - (d[1] - a[1]) * 0.5);
          c.lineTo(cx + (b[0] - a[0]) * f + (d[0] - a[0]) * 0.5, cy + (b[1] - a[1]) * f + (d[1] - a[1]) * 0.5);
          c.stroke();
        }
        c.strokeStyle = '#6A4218';
        c.lineWidth = 0.06;
        mgPolyPath(c, P);
        c.stroke();
        c.restore();
      }
    },
    stick(c, a, b) {
      /* log */ c.lineCap = 'round';
      c.strokeStyle = '#6E4421';
      c.lineWidth = MG.STK * 2.2;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
      c.strokeStyle = 'rgba(220,170,110,.6)';
      c.lineWidth = MG.STK * 0.6;
      c.stroke();
    },
    circ(c, o) {
      // tree stump
      circ(c, o.x, o.y, o.r, '#6B4423');
      circ(c, o.x, o.y, o.r * 0.84, '#D9B27A');
      c.strokeStyle = 'rgba(140,90,40,.6)';
      c.lineWidth = o.r * 0.035;
      for (const k of [0.62, 0.42, 0.22]) {
        c.beginPath();
        c.arc(o.x, o.y, o.r * k, 0, 7);
        c.stroke();
      }
    },
    bump(c, o) {
      // coconut
      const g = c.createRadialGradient(o.x - 0.06, o.y - 0.07, 0.02, o.x, o.y, o.r);
      g.addColorStop(0, '#9A6B40');
      g.addColorStop(1, '#5A3818');
      circ(c, o.x, o.y, o.r, null);
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = 'rgba(40,20,5,.5)';
      c.lineWidth = 0.012;
      for (let i = 0; i < 14; i++) {
        const a = i * 0.45,
          r1 = o.r * 0.5,
          r2 = o.r * 0.95;
        c.beginPath();
        c.moveTo(o.x + Math.cos(a) * r1, o.y + Math.sin(a) * r1);
        c.lineTo(o.x + Math.cos(a + 0.2) * r2, o.y + Math.sin(a + 0.2) * r2);
        c.stroke();
      }
      [
        [-0.25, -0.2],
        [0.25, -0.2],
        [0, 0.18],
      ].forEach(([dx, dy]) => circ(c, o.x + dx * o.r, o.y + dy * o.r, o.r * 0.12, '#2A1505'));
    },
    tile(c, R) {
      // river: ripples, lily pads, reeds
      c.strokeStyle = 'rgba(255,255,255,.18)';
      c.lineWidth = 0.02;
      for (let i = 0; i < 9; i++) {
        const x = R() * 4,
          y = R() * 4,
          w = 0.15 + R() * 0.2;
        c.beginPath();
        c.arc(x, y, w, Math.PI * 1.15, Math.PI * 1.85);
        c.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const x = 0.3 + R() * 3.4,
          y = 0.3 + R() * 3.4,
          r = 0.1 + R() * 0.08,
          a = R() * 6;
        c.fillStyle = '#3E8E3A';
        c.beginPath();
        c.moveTo(x, y);
        c.arc(x, y, r, a + 0.35, a + 2 * Math.PI - 0.05);
        c.closePath();
        c.fill();
        if (R() < 0.4) circ(c, x + r * 0.2, y - r * 0.2, r * 0.28, '#F6B5D0');
      }
      const rx = R() * 4,
        ry = R() * 4;
      c.strokeStyle = '#4E7A2A';
      c.lineWidth = 0.025;
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.moveTo(rx + k * 0.05, ry);
        c.lineTo(rx + k * 0.05 - 0.04 + R() * 0.08, ry - 0.25 - R() * 0.1);
        c.stroke();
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
    poly(c, o) {
      const P = o.P;
      if (P.length === 3) {
        // striped pennant
        c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#FFD23F';
        c.fill();
        c.clip();
        const [x0, y0, x1, y1] = mgBB(P);
        c.fillStyle = '#2F6BD8';
        for (let x = x0 - 1; x < x1; x += 0.16) c.fillRect(x, y0, 0.08, y1 - y0);
        c.restore();
        c.strokeStyle = '#B8121E';
        c.lineWidth = 0.03;
        mgPolyPath(c, P);
        c.stroke();
      } else {
        // blue podium with a star
        c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#2F6BD8';
        c.fill();
        c.strokeStyle = '#FFD23F';
        c.lineWidth = 0.05;
        c.stroke();
        const [cx, cy] = mgCen(P),
          r = Math.hypot(P[0][0] - cx, P[0][1] - cy) * 0.45;
        c.fillStyle = '#FFD23F';
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            rr = i % 2 ? r * 0.45 : r;
          c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        }
        c.closePath();
        c.fill();
        c.restore();
      }
    },
    stick(c, a, b) {
      // candy-striped pole
      c.lineCap = 'round';
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = MG.STK * 2;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
      c.lineCap = 'butt';
      c.setLineDash([0.06, 0.08]);
      c.strokeStyle = '#E8141B';
      c.stroke();
      c.setLineDash([]);
    },
    circ(c, o) {
      // circus ball
      const cols = ['#E8141B', '#FFD23F', '#2F6BD8', '#FFFFFF'];
      for (let i = 0; i < 8; i++) {
        c.fillStyle = cols[i % 4];
        c.beginPath();
        c.moveTo(o.x, o.y);
        c.arc(o.x, o.y, o.r, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
        c.closePath();
        c.fill();
      }
      const g = c.createRadialGradient(o.x - o.r * 0.35, o.y - o.r * 0.4, o.r * 0.05, o.x, o.y, o.r);
      g.addColorStop(0, 'rgba(255,255,255,.55)');
      g.addColorStop(0.4, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(0,0,0,.25)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(o.x, o.y, o.r, 0, 7);
      c.fill();
      circ(c, o.x, o.y, o.r * 0.16, '#FFD23F');
    },
    bump(c, o) {
      // clown nose
      const g = c.createRadialGradient(o.x - 0.07, o.y - 0.08, 0.01, o.x, o.y, o.r);
      g.addColorStop(0, '#FF8A8A');
      g.addColorStop(0.3, '#F0202A');
      g.addColorStop(1, '#A80C14');
      circ(c, o.x, o.y, o.r, null);
      c.fillStyle = g;
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)';
      c.beginPath();
      c.ellipse(o.x - o.r * 0.35, o.y - o.r * 0.4, o.r * 0.22, o.r * 0.12, -0.6, 0, 7);
      c.fill();
    },
    tile(c, R) {
      // big top: red and cream stripes, gold stars
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? '#F6E7C8' : '#C8202F';
        c.fillRect(i * 0.5, 0, 0.5, 4);
      }
      for (let i = 0; i < 3; i++) {
        const x = R() * 4,
          y = R() * 4,
          r = 0.07;
        c.fillStyle = 'rgba(255,210,63,.9)';
        c.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = -Math.PI / 2 + (k * Math.PI) / 5,
            rr = k % 2 ? r * 0.45 : r;
          c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        c.closePath();
        c.fill();
      }
    },
  },
};
/* the Classic course in the house look */
// sunny and shady places on grass; `repeats` lets them run on over the edges of a tile
function softPlaces(c, R, wide, high, count, repeats) {
  const edge = repeats ? [-1, 0, 1] : [0];
  for (let i = 0; i < count; i++) {
    const x = R() * wide,
      y = R() * high,
      r = 0.5 + R() * 0.9,
      light = i % 2 ? '235,255,150' : '0,60,40';
    for (const across of edge)
      for (const down of edge) {
        const cx = x + across * wide,
          cy = y + down * high,
          g = c.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(${light},${repeats ? 0.08 : 0.13})`);
        g.addColorStop(1, `rgba(${light},0)`);
        c.fillStyle = g;
        c.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
  }
}
Object.assign(MGTH.classic, {
  turf: '#3fb23c',
  seam: 'rgba(255,255,255,.045)',
  wall: '#fffdf7',
  shadow: 0.32,
  base: ['#74c35a', '#3c8a35'],
  depth: 0.13,
  side: '#b8aecb',
  cupRim: true,
  turfTex(c, Q, R) {
    // mowing stripes, then grain
    for (let x = -Q.rows; x < Q.cols + Q.rows; x += 0.5) {
      c.fillStyle = Math.round(x * 2) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,60,0,.06)';
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 0.5, 0);
      c.lineTo(x + 0.5 - Q.rows * 0.35, Q.rows);
      c.lineTo(x - Q.rows * 0.35, Q.rows);
      c.closePath();
      c.fill();
    }
    for (let i = 0; i < Q.cols * Q.rows * 26; i++) {
      c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,50,0,.08)';
      c.fillRect(R() * Q.cols, R() * Q.rows, 0.035, 0.012);
    }
    softPlaces(c, R, Q.cols, Q.rows, Math.ceil(Q.cols * Q.rows * 0.4), false);
  },
  tile(c, R) {
    // garden around the course: darker grass, tufts, flowers, pebbles
    softPlaces(c, R, 4, 4, 14, true);
    for (let i = 0; i < 70; i++) {
      c.strokeStyle = R() < 0.5 ? 'rgba(20,80,20,.35)' : 'rgba(190,240,150,.3)';
      c.lineWidth = 0.012;
      const x = R() * 4,
        y = R() * 4;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 0.03, y - 0.07);
      c.moveTo(x, y);
      c.lineTo(x + 0.01, y - 0.08);
      c.moveTo(x, y);
      c.lineTo(x + 0.04, y - 0.06);
      c.stroke();
    }
    const fl = ['#FFD447', '#E875A5', '#ffffff', '#ff8a5c'];
    for (let i = 0; i < 9; i++) {
      const x = 0.2 + R() * 3.6,
        y = 0.2 + R() * 3.6,
        col = fl[Math.floor(R() * fl.length)];
      for (let k = 0; k < 5; k++) {
        const a = k * 1.2566;
        c.fillStyle = col;
        c.beginPath();
        c.arc(x + Math.cos(a) * 0.035, y + Math.sin(a) * 0.035, 0.028, 0, 7);
        c.fill();
      }
      c.fillStyle = '#ffb02e';
      c.beginPath();
      c.arc(x, y, 0.02, 0, 7);
      c.fill();
    }
    for (let i = 0; i < 5; i++) {
      const x = R() * 4,
        y = R() * 4,
        r = 0.04 + R() * 0.05;
      c.fillStyle = 'rgba(0,0,0,.18)';
      c.beginPath();
      c.ellipse(x + 0.01, y + 0.02, r, r * 0.7, 0, 0, 7);
      c.fill();
      c.fillStyle = '#cfc8bd';
      c.beginPath();
      c.ellipse(x, y, r, r * 0.7, 0, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.beginPath();
      c.ellipse(x - r * 0.3, y - r * 0.25, r * 0.35, r * 0.2, 0, 0, 7);
      c.fill();
    }
    for (let i = 0; i < 2; i++) {
      const x = 0.4 + R() * 3.2,
        y = 0.4 + R() * 3.2;
      [
        [0, 0, 0.2],
        [0.16, 0.05, 0.15],
        [-0.15, 0.06, 0.14],
      ].forEach(([dx, dy, r]) => {
        c.fillStyle = 'rgba(0,0,0,.2)';
        c.beginPath();
        c.arc(x + dx + 0.02, y + dy + 0.04, r, 0, 7);
        c.fill();
      });
      [
        [0, 0, 0.2],
        [0.16, 0.05, 0.15],
        [-0.15, 0.06, 0.14],
      ].forEach(([dx, dy, r]) => {
        const g = c.createRadialGradient(x + dx - r * 0.3, y + dy - r * 0.35, r * 0.1, x + dx, y + dy, r);
        g.addColorStop(0, '#5fc24a');
        g.addColorStop(1, '#2a7a2a');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x + dx, y + dy, r, 0, 7);
        c.fill();
      });
    }
  },
});
