/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/road-pictures.js. Do not edit here. */
// Kart Dash in 3D: the road, the grass, the boxes and the signs as painted pictures
/* textures */
const TX = {};
function roadTex(theme) {
  const k = 'road|' + theme.id;
  if (TX[k]) return TX[k];
  const W = 512,
    H = 1024,
    cv = mkCanvas(W, H, c => {
      const a = colOf('#565C72'),
        b = colOf('#4B5066'),
        mid = colOf('#5E6580');
      c.fillStyle = a;
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 0.35;
      c.fillStyle = b;
      c.fillRect(0, 0, W, H / 2);
      c.globalAlpha = 1;
      const g = c.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, 'rgba(0,0,0,.14)');
      g.addColorStop(0.3, 'rgba(0,0,0,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,.04)');
      g.addColorStop(0.7, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,.14)');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      let s = 7;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 26; i++) {
        const x = r() * W,
          y = r() * H,
          rr = 30 + r() * 90,
          g2 = c.createRadialGradient(x, y, 1, x, y, rr);
        const dk = r() < 0.55;
        g2.addColorStop(0, dk ? 'rgba(20,22,34,.16)' : 'rgba(255,255,255,.06)');
        g2.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g2;
        c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      for (let i = 0; i < 14000; i++) {
        c.fillStyle = r() < 0.55 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.11)';
        const z = 1 + r() * 1.6;
        c.fillRect(r() * W, r() * H, z, z);
      }
      for (let i = 0; i < 1400; i++) {
        c.fillStyle = r() < 0.5 ? 'rgba(10,10,20,.18)' : 'rgba(230,235,255,.12)';
        const z = 2 + r() * 3;
        c.fillRect(r() * W, r() * H, z, z * (0.6 + r() * 0.6));
      }
      c.strokeStyle = 'rgba(25,25,35,.35)';
      c.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        let x = W * (0.15 + r() * 0.7),
          y = r() * H;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 6; k++) {
          x += (r() - 0.5) * 40;
          y += 20 + r() * 30;
          c.lineTo(x, y);
        }
        c.stroke();
      }
      c.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const x0 = W * (0.2 + r() * 0.6),
          y0 = r() * H * 0.8,
          bend = (r() - 0.5) * 60;
        c.strokeStyle = 'rgba(20,20,28,.14)';
        c.lineWidth = 9;
        for (const dx of [0, 34]) {
          c.beginPath();
          c.moveTo(x0 + dx, y0);
          c.quadraticCurveTo(x0 + dx + bend, y0 + 120, x0 + dx + bend * 1.6, y0 + 260);
          c.stroke();
        }
      }
      c.globalAlpha = 0.18;
      c.fillStyle = mid;
      c.fillRect(W * 0.3, 0, W * 0.4, H);
      c.globalAlpha = 1;
      // tyre polish lines
      c.fillStyle = 'rgba(30,30,40,.08)';
      for (const u of [0.24, 0.3, 0.7, 0.76]) c.fillRect(W * u, 0, W * 0.025, H);
      const ed = colOf('#3A3D4E');
      c.fillStyle = ed;
      c.fillRect(0, 0, W * 0.018, H);
      c.fillRect(W * 0.982, 0, W * 0.018, H);
      const wl = colOf('#F4F4F4');
      c.fillStyle = wl;
      c.fillRect(W * 0.03, 0, W * 0.02, H);
      c.fillRect(W * 0.95, 0, W * 0.02, H);
      roadTheme(c, W, H, theme.id || 'sunny', 0);
      if (/^(sunny|jungle)$/.test(theme.id || 'sunny')) {
        for (let i = 0; i < 7; i++) {
          const w = W * (0.12 + r() * 0.22),
            h = H * (0.04 + r() * 0.08),
            x = W * (0.08 + r() * 0.7),
            y = r() * H;
          c.fillStyle = r() < 0.5 ? 'rgba(25,27,40,.22)' : 'rgba(120,124,140,.16)';
          c.fillRect(x, y, w, h);
          c.strokeStyle = 'rgba(15,15,22,.45)';
          c.lineWidth = 2;
          c.strokeRect(x, y, w, h);
        }
        c.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
          const x0 = W * (0.15 + r() * 0.7),
            y0 = r() * H,
            len = H * (0.06 + r() * 0.12),
            bend = (r() - 0.5) * W * 0.25;
          for (const dx of [0, W * 0.085]) {
            c.strokeStyle = 'rgba(12,12,18,' + (0.22 + r() * 0.18) + ')';
            c.lineWidth = 7 + r() * 4;
            c.beginPath();
            c.moveTo(x0 + dx, y0);
            c.quadraticCurveTo(x0 + dx + bend, y0 + len / 2, x0 + dx + bend * 0.4, y0 + len);
            c.stroke();
          }
        }
        c.fillStyle = 'rgba(15,15,22,.10)';
        c.fillRect(W * 0.36, 0, W * 0.1, H);
        c.fillRect(W * 0.54, 0, W * 0.1, H);
      }
      /* no lane dashes: a race track, not a highway */
    });
  return (TX[k] = tex(cv, true));
}
// each track's own road: dust on the beach, sand drifts in the desert, ice on snow, moss in the jungle, wet neon city, glowing cracks on the volcano, glitter on Starlight
function roadTheme(c, W, H, id, glow) {
  let s = 31;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const blob = (x, y, rr, col) => {
    const g = c.createRadialGradient(x, y, 1, x, y, rr);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  };
  if (glow) {
    c.fillStyle = '#000';
    c.fillRect(0, 0, W, H);
  }
  if (id === 'beach' || id === 'desert') {
    if (!glow) {
      if (id === 'desert') {
        c.fillStyle = 'rgba(205,150,90,.14)';
        c.fillRect(0, 0, W, H);
      }
      for (let i = 0; i < 30; i++) {
        const e = r() < 0.5,
          x = e ? W * (r() * 0.2) : W * (0.8 + r() * 0.2),
          y = r() * H;
        blob(x, y, 40 + r() * 70, 'rgba(226,196,140,.55)');
      }
      for (let i = 0; i < 12; i++) blob(r() * W, r() * H, 20 + r() * 40, 'rgba(226,196,140,.3)');
    }
  } else if (id === 'snow') {
    if (!glow) {
      for (let i = 0; i < 16; i++) blob(W * (0.15 + r() * 0.7), r() * H, 40 + r() * 80, 'rgba(210,235,255,.45)');
      for (let i = 0; i < 40; i++)
        blob(r() < 0.5 ? r() * W * 0.12 : W * (0.88 + r() * 0.12), r() * H, 30 + r() * 40, 'rgba(255,255,255,.7)');
    }
  } else if (id === 'jungle') {
    if (!glow) {
      for (let i = 0; i < 22; i++)
        blob(r() * W, r() * H, 30 + r() * 60, r() < 0.5 ? 'rgba(80,130,50,.28)' : 'rgba(120,90,50,.25)');
    }
  } else if (id === 'volcano') {
    c.strokeStyle = glow ? 'rgba(255,120,40,1)' : 'rgba(20,8,8,.7)';
    c.lineWidth = glow ? 3 : 6;
    c.lineCap = 'round';
    let s2 = 77;
    const q = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 9; i++) {
      let x = W * (0.1 + q() * 0.8),
        y = q() * H;
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 7; k++) {
        x += (q() - 0.5) * 70;
        y += 25 + q() * 40;
        c.lineTo(x, y);
      }
      c.stroke();
    }
  } else if (id === 'city') {
    if (glow) {
      for (const [x, col] of [
        [0.012, '#FF4FD8'],
        [0.988, '#3FE6FF'],
      ]) {
        c.fillStyle = col;
        c.fillRect(W * x - 4, 0, 8, H);
      }
    } else {
      c.fillStyle = 'rgba(10,10,30,.18)';
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 10; i++) blob(W * (0.2 + r() * 0.6), r() * H, 50 + r() * 80, 'rgba(120,140,220,.18)');
    }
  } else if (id === 'star') {
    if (glow) {
      let s3 = 5;
      const q = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 260; i++) {
        c.fillStyle = ['#FFFFFF', '#FFE36B', '#B98CFF', '#7FD8FF'][i % 4];
        const z = 1 + q() * 2.5;
        c.fillRect(q() * W, q() * H, z, z);
      }
    } else {
      c.fillStyle = 'rgba(40,20,80,.25)';
      c.fillRect(0, 0, W, H);
    }
  }
}
function roadGlow(theme) {
  const id = theme.id || 'sunny';
  if (!/volcano|city|star/.test(id)) return null;
  const k = 'rglow|' + id;
  if (TX[k]) return TX[k];
  return (TX[k] = tex(
    mkCanvas(512, 1024, (c, w, h) => roadTheme(c, w, h, id, 1)),
    true,
  ));
}
// grass grain for the verges (multiplies the mown-band colours): blades + clumps, nearly white so colours stay
function grassTex() {
  if (TX.grass) return TX.grass;
  return (TX.grass = tex(
    mkCanvas(256, 256, (c, w, h) => {
      c.fillStyle = '#f2f2f2';
      c.fillRect(0, 0, w, h);
      let s = 11;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 18; i++) {
        const x = r() * w,
          y = r() * h,
          rr = 20 + r() * 50,
          g = c.createRadialGradient(x, y, 1, x, y, rr);
        g.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.25)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
      }
      for (let i = 0; i < 5000; i++) {
        const x = r() * w,
          y = r() * h,
          l = 2 + r() * 5;
        c.strokeStyle = r() < 0.6 ? 'rgba(0,30,0,.16)' : 'rgba(255,255,230,.35)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (r() - 0.5) * 2, y - l);
        c.stroke();
      }
    }),
    true,
  ));
}
function checkTex() {
  if (TX.chk) return TX.chk;
  return (TX.chk = tex(
    mkCanvas(256, 64, (c, w, h) => {
      const n = 16,
        s = w / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 4; j++) {
          c.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
          c.fillRect(i * s, j * s, s, s);
        }
    }),
  ));
}
function padTex() {
  if (TX.pad) return TX.pad;
  return (TX.pad = tex(
    mkCanvas(128, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#FFD24A');
      g.addColorStop(1, '#FF8A1F');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.92)';
      for (let k = 0; k < 3; k++) {
        const y = 30 + k * 80;
        c.beginPath();
        c.moveTo(16, y + 50);
        c.lineTo(w / 2, y);
        c.lineTo(w - 16, y + 50);
        c.lineTo(w - 16, y + 72);
        c.lineTo(w / 2, y + 24);
        c.lineTo(16, y + 72);
        c.closePath();
        c.fill();
      }
      c.strokeStyle = '#fff';
      c.lineWidth = 8;
      c.strokeRect(4, 4, w - 8, h - 8);
    }),
    true,
  ));
}
function rampTex() {
  if (TX.ramp) return TX.ramp;
  return (TX.ramp = tex(
    mkCanvas(256, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#7FD3FF');
      g.addColorStop(1, '#2F8FFF');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff';
      for (let k = 0; k < 4; k++) {
        const x = 32 + k * 64;
        c.beginPath();
        c.moveTo(x - 20, 90);
        c.lineTo(x, 40);
        c.lineTo(x + 20, 90);
        c.lineTo(x, 74);
        c.closePath();
        c.fill();
      }
      c.fillStyle = '#FFD24A';
      c.fillRect(0, 0, w, 10);
      c.fillRect(0, h - 10, w, 10);
    }),
  ));
}
// a worn white turn arrow (points right; mirrored for left turns)
function dashTex() {
  if (TX.dash) return TX.dash;
  return (TX.dash = tex(
    mkCanvas(32, 128, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.25, 'rgba(255,255,255,1)');
      g.addColorStop(0.6, 'rgba(255,255,255,1)');
      g.addColorStop(0.85, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }),
    true,
  ));
}
function arrowTex() {
  if (TX.arw) return TX.arw;
  return (TX.arw = tex(
    mkCanvas(128, 256, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.78)';
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(255,255,255,.78)';
      c.lineWidth = 22;
      c.beginPath();
      c.moveTo(w * 0.3, h * 0.95);
      c.lineTo(w * 0.3, h * 0.45);
      c.quadraticCurveTo(w * 0.3, h * 0.3, w * 0.55, h * 0.3);
      c.stroke();
      c.beginPath();
      c.moveTo(w * 0.5, h * 0.14);
      c.lineTo(w * 0.92, h * 0.3);
      c.lineTo(w * 0.5, h * 0.46);
      c.closePath();
      c.fill();
      c.globalCompositeOperation = 'destination-out';
      let s = 5;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 900; i++) {
        c.fillStyle = 'rgba(0,0,0,' + (0.2 + r() * 0.5) + ')';
        c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
      }
    }),
  ));
}
// see-through box: clear glassy middle, thick rainbow frame (conic so every edge has every colour)
// contact shadow: four tight dark pads where the tyres touch + a soft core (the sun shadow alone left karts floating)
function wheelShTex() {
  if (TX.wsh) return TX.wsh;
  return (TX.wsh = tex(
    mkCanvas(128, 180, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      const g0 = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.5);
      g0.addColorStop(0, 'rgba(0,0,0,.35)');
      g0.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g0;
      c.fillRect(0, 0, w, h);
      for (const [x, y] of [
        [0.2, 0.2],
        [0.8, 0.2],
        [0.2, 0.8],
        [0.8, 0.8],
      ]) {
        const g = c.createRadialGradient(x * w, y * h, 1, x * w, y * h, 22);
        g.addColorStop(0, 'rgba(0,0,0,.75)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.save();
        c.translate(x * w, y * h);
        c.scale(0.8, 1.3);
        c.translate(-x * w, -y * h);
        c.fillRect(x * w - 30, y * h - 30, 60, 60);
        c.restore();
      }
    }),
  ));
}
function boxShellTex() {
  if (TX.boxS) return TX.boxS;
  return (TX.boxS = tex(
    mkCanvas(256, 256, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      const g = c.createConicGradient ? c.createConicGradient(0, w / 2, h / 2) : c.createLinearGradient(0, 0, w, h);
      ['#FF4F8B', '#FFB13D', '#FFE45C', '#4FE07A', '#4FC3FF', '#9B6BFF', '#FF4F8B'].forEach((col, i, a) =>
        g.addColorStop(i / (a.length - 1), col),
      );
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = 'rgba(0,0,0,.82)';
      const b = 34;
      c.beginPath();
      c.roundRect ? c.roundRect(b, b, w - 2 * b, h - 2 * b, 22) : c.rect(b, b, w - 2 * b, h - 2 * b);
      c.fill();
      c.globalCompositeOperation = 'source-over';
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.lineWidth = 6;
      c.strokeRect(3, 3, w - 6, h - 6);
      c.fillStyle = 'rgba(255,255,255,.55)';
      c.beginPath();
      c.ellipse(w * 0.3, h * 0.26, 34, 12, -0.6, 0, TAU);
      c.fill();
    }),
  ));
}
function boxQTex() {
  if (TX.boxQ) return TX.boxQ;
  return (TX.boxQ = tex(
    mkCanvas(128, 128, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.font = '900 118px ' + SCREEN.font;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = 14;
      c.strokeStyle = '#E8397E';
      c.strokeText('?', w / 2, h / 2 + 8);
      c.fillStyle = '#fff';
      c.fillText('?', w / 2, h / 2 + 8);
    }),
  ));
}
function boxTex() {
  if (TX.box) return TX.box;
  return (TX.box = tex(
    mkCanvas(128, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, 'rgba(255,120,220,.95)');
      g.addColorStop(0.5, 'rgba(255,220,90,.95)');
      g.addColorStop(1, 'rgba(90,200,255,.95)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#fff';
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.font = '900 92px ' + SCREEN.font;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 12;
      c.strokeStyle = '#1C1B3A';
      c.strokeText('?', w / 2, h / 2 + 6);
      c.fillStyle = '#fff';
      c.fillText('?', w / 2, h / 2 + 6);
    }),
  ));
}
function chevTex() {
  if (TX.chev) return TX.chev;
  return (TX.chev = tex(
    mkCanvas(256, 128, (c, w, h) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#FFB703';
      c.fillRect(8, 8, w - 16, h - 16);
      c.fillStyle = '#1C1B3A';
      for (let i = 0; i < 3; i++) {
        const x = 46 + i * 64;
        c.beginPath();
        c.moveTo(x, 22);
        c.lineTo(x + 38, 64);
        c.lineTo(x, 106);
        c.lineTo(x + 20, 106);
        c.lineTo(x + 58, 64);
        c.lineTo(x + 20, 22);
        c.closePath();
        c.fill();
      }
    }),
  ));
}
function crowdTex() {
  if (TX.crowd) return TX.crowd;
  return (TX.crowd = tex(
    mkCanvas(256, 128, (c, w, h) => {
      c.fillStyle = '#3A4A6A';
      c.fillRect(0, 0, w, h);
      let s = 3;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let row = 0; row < 6; row++)
        for (let i = 0; i < 26; i++) {
          c.fillStyle = ['#FF4F7B', '#FFD24A', '#4FA3FF', '#3DD68C', '#fff', '#FF9A3D'][Math.floor(r() * 6)];
          c.beginPath();
          c.arc(6 + i * 9.6 + (row % 2) * 4, 14 + row * 19, 4.2, 0, 7);
          c.fill();
          c.fillStyle = '#F2C9A0';
          c.beginPath();
          c.arc(6 + i * 9.6 + (row % 2) * 4, 8 + row * 19, 3, 0, 7);
          c.fill();
        }
    }),
    true,
  ));
}
function winTex(seed, night) {
  const k = 'win' + seed + night;
  if (TX[k]) return TX[k];
  return (TX[k] = tex(
    mkCanvas(128, 256, (c, w, h) => {
      c.fillStyle = ['#3B3F78', '#4B3A72', '#2F4A6E'][seed % 3];
      c.fillRect(0, 0, w, h);
      let s = seed * 7 + 3;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let y = 12; y < h - 10; y += 22)
        for (let x = 10; x < w - 12; x += 20) {
          c.fillStyle = r() < (night ? 0.6 : 0.3) ? '#FFD66B' : '#22244A';
          c.fillRect(x, y, 12, 14);
        }
    }),
    true,
  ));
}
function glowTex() {
  if (TX.glow) return TX.glow;
  return (TX.glow = tex(
    mkCanvas(64, 64, (c, w, h) => {
      const g = c.createRadialGradient(32, 32, 1, 32, 32, 31);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }),
  ));
}
function blobTex() {
  if (TX.blob) return TX.blob;
  return (TX.blob = tex(
    mkCanvas(64, 64, (c, w, h) => {
      const g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
      g.addColorStop(0, 'rgba(0,0,0,.55)');
      g.addColorStop(0.6, 'rgba(0,0,0,.28)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }),
  ));
}
