/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/road-pictures.js. Do not edit here. */
// Kart Dash in 3D: the road, the grass, the boxes and the signs as painted pictures
/* textures */
const TX = {};
function roadTex(theme) {
  const k = 'road|' + theme.id;
  if (TX[k]) return TX[k];
  const width = 512,
    height = 1024,
    cv = mkCanvas(width, height, ctx => {
      const a = colOf('#565C72'),
        b = colOf('#4B5066'),
        mid = colOf('#5E6580');
      ctx.fillStyle = a;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = b;
      ctx.fillRect(0, 0, width, height / 2);
      ctx.globalAlpha = 1;
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, 'rgba(0,0,0,.14)');
      gradient.addColorStop(0.3, 'rgba(0,0,0,0)');
      gradient.addColorStop(0.5, 'rgba(255,255,255,.04)');
      gradient.addColorStop(0.7, 'rgba(0,0,0,0)');
      gradient.addColorStop(1, 'rgba(0,0,0,.14)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      const random = randomFrom(7);
      for (let i = 0; i < 26; i++) {
        const x = random() * width,
          y = random() * height,
          rr = 30 + random() * 90,
          gradient = ctx.createRadialGradient(x, y, 1, x, y, rr);
        const dk = random() < 0.55;
        gradient.addColorStop(0, dk ? 'rgba(20,22,34,.16)' : 'rgba(255,255,255,.06)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      for (let i = 0; i < 14000; i++) {
        ctx.fillStyle = random() < 0.55 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.11)';
        const z = 1 + random() * 1.6;
        ctx.fillRect(random() * width, random() * height, z, z);
      }
      for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = random() < 0.5 ? 'rgba(10,10,20,.18)' : 'rgba(230,235,255,.12)';
        const z = 2 + random() * 3;
        ctx.fillRect(random() * width, random() * height, z, z * (0.6 + random() * 0.6));
      }
      ctx.strokeStyle = 'rgba(25,25,35,.35)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        let x = width * (0.15 + random() * 0.7),
          y = random() * height;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let k = 0; k < 6; k++) {
          x += (random() - 0.5) * 40;
          y += 20 + random() * 30;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const x0 = width * (0.2 + random() * 0.6),
          y0 = random() * height * 0.8,
          bend = (random() - 0.5) * 60;
        ctx.strokeStyle = 'rgba(20,20,28,.14)';
        ctx.lineWidth = 9;
        for (const dx of [0, 34]) {
          ctx.beginPath();
          ctx.moveTo(x0 + dx, y0);
          ctx.quadraticCurveTo(x0 + dx + bend, y0 + 120, x0 + dx + bend * 1.6, y0 + 260);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = mid;
      ctx.fillRect(width * 0.3, 0, width * 0.4, height);
      ctx.globalAlpha = 1;
      // tyre polish lines
      ctx.fillStyle = 'rgba(30,30,40,.08)';
      for (const u of [0.24, 0.3, 0.7, 0.76]) ctx.fillRect(width * u, 0, width * 0.025, height);
      const ed = colOf('#3A3D4E');
      ctx.fillStyle = ed;
      ctx.fillRect(0, 0, width * 0.018, height);
      ctx.fillRect(width * 0.982, 0, width * 0.018, height);
      const wl = colOf('#F4F4F4');
      ctx.fillStyle = wl;
      ctx.fillRect(width * 0.03, 0, width * 0.02, height);
      ctx.fillRect(width * 0.95, 0, width * 0.02, height);
      roadTheme(ctx, width, height, theme.id || 'sunny', 0);
      if (/^(sunny|jungle)$/.test(theme.id || 'sunny')) {
        for (let i = 0; i < 7; i++) {
          const w = width * (0.12 + random() * 0.22),
            h = height * (0.04 + random() * 0.08),
            x = width * (0.08 + random() * 0.7),
            y = random() * height;
          ctx.fillStyle = random() < 0.5 ? 'rgba(25,27,40,.22)' : 'rgba(120,124,140,.16)';
          ctx.fillRect(x, y, w, h);
          ctx.strokeStyle = 'rgba(15,15,22,.45)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, w, h);
        }
        ctx.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
          const x0 = width * (0.15 + random() * 0.7),
            y0 = random() * height,
            len = height * (0.06 + random() * 0.12),
            bend = (random() - 0.5) * width * 0.25;
          for (const dx of [0, width * 0.085]) {
            ctx.strokeStyle = 'rgba(12,12,18,' + (0.22 + random() * 0.18) + ')';
            ctx.lineWidth = 7 + random() * 4;
            ctx.beginPath();
            ctx.moveTo(x0 + dx, y0);
            ctx.quadraticCurveTo(x0 + dx + bend, y0 + len / 2, x0 + dx + bend * 0.4, y0 + len);
            ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(15,15,22,.10)';
        ctx.fillRect(width * 0.36, 0, width * 0.1, height);
        ctx.fillRect(width * 0.54, 0, width * 0.1, height);
      }
      /* no lane dashes: a race track, not a highway */
    });
  return (TX[k] = tex(cv, true));
}
// each track's own road: dust on the beach, sand drifts in the desert, ice on snow, moss in the jungle, wet neon city, glowing cracks on the volcano, glitter on Starlight
function roadTheme(ctx, width, height, id, glow) {
  const random = randomFrom(31);
  const blob = (x, y, rr, col) => {
    const gradient = ctx.createRadialGradient(x, y, 1, x, y, rr);
    gradient.addColorStop(0, col);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  };
  if (glow) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);
  }
  if (id === 'beach' || id === 'desert') {
    if (!glow) {
      if (id === 'desert') {
        ctx.fillStyle = 'rgba(205,150,90,.14)';
        ctx.fillRect(0, 0, width, height);
      }
      for (let i = 0; i < 30; i++) {
        const e = random() < 0.5,
          x = e ? width * (random() * 0.2) : width * (0.8 + random() * 0.2),
          y = random() * height;
        blob(x, y, 40 + random() * 70, 'rgba(226,196,140,.55)');
      }
      for (let i = 0; i < 12; i++)
        blob(random() * width, random() * height, 20 + random() * 40, 'rgba(226,196,140,.3)');
    }
  } else if (id === 'snow') {
    if (!glow) {
      for (let i = 0; i < 16; i++)
        blob(width * (0.15 + random() * 0.7), random() * height, 40 + random() * 80, 'rgba(210,235,255,.45)');
      for (let i = 0; i < 40; i++)
        blob(
          random() < 0.5 ? random() * width * 0.12 : width * (0.88 + random() * 0.12),
          random() * height,
          30 + random() * 40,
          'rgba(255,255,255,.7)',
        );
    }
  } else if (id === 'jungle') {
    if (!glow) {
      for (let i = 0; i < 22; i++)
        blob(
          random() * width,
          random() * height,
          30 + random() * 60,
          random() < 0.5 ? 'rgba(80,130,50,.28)' : 'rgba(120,90,50,.25)',
        );
    }
  } else if (id === 'volcano') {
    ctx.strokeStyle = glow ? 'rgba(255,120,40,1)' : 'rgba(20,8,8,.7)';
    ctx.lineWidth = glow ? 3 : 6;
    ctx.lineCap = 'round';
    const random = randomFrom(77);
    for (let i = 0; i < 9; i++) {
      let x = width * (0.1 + random() * 0.8),
        y = random() * height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < 7; k++) {
        x += (random() - 0.5) * 70;
        y += 25 + random() * 40;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (id === 'city') {
    if (glow) {
      for (const [x, col] of [
        [0.012, '#FF4FD8'],
        [0.988, '#3FE6FF'],
      ]) {
        ctx.fillStyle = col;
        ctx.fillRect(width * x - 4, 0, 8, height);
      }
    } else {
      ctx.fillStyle = 'rgba(10,10,30,.18)';
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 10; i++)
        blob(width * (0.2 + random() * 0.6), random() * height, 50 + random() * 80, 'rgba(120,140,220,.18)');
    }
  } else if (id === 'star') {
    if (glow) {
      const random = randomFrom(5);
      for (let i = 0; i < 260; i++) {
        ctx.fillStyle = ['#FFFFFF', '#FFE36B', '#B98CFF', '#7FD8FF'][i % 4];
        const z = 1 + random() * 2.5;
        ctx.fillRect(random() * width, random() * height, z, z);
      }
    } else {
      ctx.fillStyle = 'rgba(40,20,80,.25)';
      ctx.fillRect(0, 0, width, height);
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
    mkCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f2f2f2';
      ctx.fillRect(0, 0, w, h);
      const random = randomFrom(11);
      for (let i = 0; i < 18; i++) {
        const x = random() * w,
          y = random() * h,
          rr = 20 + random() * 50,
          gradient = ctx.createRadialGradient(x, y, 1, x, y, rr);
        gradient.addColorStop(0, random() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.25)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
      }
      for (let i = 0; i < 5000; i++) {
        const x = random() * w,
          y = random() * h,
          l = 2 + random() * 5;
        ctx.strokeStyle = random() < 0.6 ? 'rgba(0,30,0,.16)' : 'rgba(255,255,230,.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (random() - 0.5) * 2, y - l);
        ctx.stroke();
      }
    }),
    true,
  ));
}
function checkTex() {
  if (TX.chk) return TX.chk;
  return (TX.chk = tex(
    mkCanvas(256, 64, (ctx, w, h) => {
      const n = 16,
        s = w / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
          ctx.fillRect(i * s, j * s, s, s);
        }
    }),
  ));
}
function padTex() {
  if (TX.pad) return TX.pad;
  return (TX.pad = tex(
    mkCanvas(128, 256, (ctx, w, h) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(0, '#FFD24A');
      gradient.addColorStop(1, '#FF8A1F');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      for (let k = 0; k < 3; k++) {
        const y = 30 + k * 80;
        ctx.beginPath();
        ctx.moveTo(16, y + 50);
        ctx.lineTo(w / 2, y);
        ctx.lineTo(w - 16, y + 50);
        ctx.lineTo(w - 16, y + 72);
        ctx.lineTo(w / 2, y + 24);
        ctx.lineTo(16, y + 72);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
    }),
    true,
  ));
}
function rampTex() {
  if (TX.ramp) return TX.ramp;
  return (TX.ramp = tex(
    mkCanvas(256, 128, (ctx, w, h) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(0, '#7FD3FF');
      gradient.addColorStop(1, '#2F8FFF');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      for (let k = 0; k < 4; k++) {
        const x = 32 + k * 64;
        ctx.beginPath();
        ctx.moveTo(x - 20, 90);
        ctx.lineTo(x, 40);
        ctx.lineTo(x + 20, 90);
        ctx.lineTo(x, 74);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#FFD24A';
      ctx.fillRect(0, 0, w, 10);
      ctx.fillRect(0, h - 10, w, 10);
    }),
  ));
}
// a worn white turn arrow (points right; mirrored for left turns)
function dashTex() {
  if (TX.dash) return TX.dash;
  return (TX.dash = tex(
    mkCanvas(32, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(0, 'rgba(255,255,255,0)');
      gradient.addColorStop(0.25, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.6, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.85, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    }),
    true,
  ));
}
function arrowTex() {
  if (TX.arw) return TX.arw;
  return (TX.arw = tex(
    mkCanvas(128, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.78)';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,.78)';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h * 0.95);
      ctx.lineTo(w * 0.3, h * 0.45);
      ctx.quadraticCurveTo(w * 0.3, h * 0.3, w * 0.55, h * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.14);
      ctx.lineTo(w * 0.92, h * 0.3);
      ctx.lineTo(w * 0.5, h * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      const random = randomFrom(5);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = 'rgba(0,0,0,' + (0.2 + random() * 0.5) + ')';
        ctx.fillRect(random() * w, random() * h, 1 + random() * 3, 1 + random() * 3);
      }
    }),
  ));
}
// see-through box: clear glassy middle, thick rainbow frame (conic so every edge has every colour)
// contact shadow: four tight dark pads where the tyres touch + a soft core (the sun shadow alone left karts floating)
function wheelShTex() {
  if (TX.wsh) return TX.wsh;
  return (TX.wsh = tex(
    mkCanvas(128, 180, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const gradient = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.5);
      gradient.addColorStop(0, 'rgba(0,0,0,.35)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
      for (const [x, y] of [
        [0.2, 0.2],
        [0.8, 0.2],
        [0.2, 0.8],
        [0.8, 0.8],
      ]) {
        const gradient = ctx.createRadialGradient(x * w, y * h, 1, x * w, y * h, 22);
        gradient.addColorStop(0, 'rgba(0,0,0,.75)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.save();
        ctx.translate(x * w, y * h);
        ctx.scale(0.8, 1.3);
        ctx.translate(-x * w, -y * h);
        ctx.fillRect(x * w - 30, y * h - 30, 60, 60);
        ctx.restore();
      }
    }),
  ));
}
function boxShellTex() {
  if (TX.boxS) return TX.boxS;
  return (TX.boxS = tex(
    mkCanvas(256, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createConicGradient
        ? ctx.createConicGradient(0, w / 2, h / 2)
        : ctx.createLinearGradient(0, 0, w, h);
      ['#FF4F8B', '#FFB13D', '#FFE45C', '#4FE07A', '#4FC3FF', '#9B6BFF', '#FF4F8B'].forEach((col, i, a) =>
        g.addColorStop(i / (a.length - 1), col),
      );
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.82)';
      const b = 34;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(b, b, w - 2 * b, h - 2 * b, 22) : ctx.rect(b, b, w - 2 * b, h - 2 * b);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(255,255,255,.9)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.ellipse(w * 0.3, h * 0.26, 34, 12, -0.6, 0, TAU);
      ctx.fill();
    }),
  ));
}
function boxQTex() {
  if (TX.boxQ) return TX.boxQ;
  return (TX.boxQ = tex(
    mkCanvas(128, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = '900 118px ' + SCREEN.font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#E8397E';
      ctx.strokeText('?', w / 2, h / 2 + 8);
      ctx.fillStyle = '#fff';
      ctx.fillText('?', w / 2, h / 2 + 8);
    }),
  ));
}
function boxTex() {
  if (TX.box) return TX.box;
  return (TX.box = tex(
    mkCanvas(128, 128, (ctx, w, h) => {
      const gradient = ctx.createLinearGradient(0, 0, w, h);
      gradient.addColorStop(0, 'rgba(255,120,220,.95)');
      gradient.addColorStop(0.5, 'rgba(255,220,90,.95)');
      gradient.addColorStop(1, 'rgba(90,200,255,.95)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.font = '900 92px ' + SCREEN.font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#1C1B3A';
      ctx.strokeText('?', w / 2, h / 2 + 6);
      ctx.fillStyle = '#fff';
      ctx.fillText('?', w / 2, h / 2 + 6);
    }),
  ));
}
function chevTex() {
  if (TX.chev) return TX.chev;
  return (TX.chev = tex(
    mkCanvas(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#FFB703';
      ctx.fillRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#1C1B3A';
      for (let i = 0; i < 3; i++) {
        const x = 46 + i * 64;
        ctx.beginPath();
        ctx.moveTo(x, 22);
        ctx.lineTo(x + 38, 64);
        ctx.lineTo(x, 106);
        ctx.lineTo(x + 20, 106);
        ctx.lineTo(x + 58, 64);
        ctx.lineTo(x + 20, 22);
        ctx.closePath();
        ctx.fill();
      }
    }),
  ));
}
function crowdTex() {
  if (TX.crowd) return TX.crowd;
  return (TX.crowd = tex(
    mkCanvas(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#3A4A6A';
      ctx.fillRect(0, 0, w, h);
      const random = randomFrom(3);
      for (let row = 0; row < 6; row++)
        for (let i = 0; i < 26; i++) {
          ctx.fillStyle = ['#FF4F7B', '#FFD24A', '#4FA3FF', '#3DD68C', '#fff', '#FF9A3D'][Math.floor(random() * 6)];
          ctx.beginPath();
          ctx.arc(6 + i * 9.6 + (row % 2) * 4, 14 + row * 19, 4.2, 0, 7);
          ctx.fill();
          ctx.fillStyle = '#F2C9A0';
          ctx.beginPath();
          ctx.arc(6 + i * 9.6 + (row % 2) * 4, 8 + row * 19, 3, 0, 7);
          ctx.fill();
        }
    }),
    true,
  ));
}
function winTex(seed, night) {
  const k = 'win' + seed + night;
  if (TX[k]) return TX[k];
  return (TX[k] = tex(
    mkCanvas(128, 256, (ctx, w, h) => {
      ctx.fillStyle = ['#3B3F78', '#4B3A72', '#2F4A6E'][seed % 3];
      ctx.fillRect(0, 0, w, h);
      const random = randomFrom(seed * 7 + 3);
      for (let y = 12; y < h - 10; y += 22)
        for (let x = 10; x < w - 12; x += 20) {
          ctx.fillStyle = random() < (night ? 0.6 : 0.3) ? '#FFD66B' : '#22244A';
          ctx.fillRect(x, y, 12, 14);
        }
    }),
    true,
  ));
}
function glowTex() {
  if (TX.glow) return TX.glow;
  return (TX.glow = tex(
    mkCanvas(64, 64, (ctx, w, h) => {
      const gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.35, 'rgba(255,255,255,.55)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    }),
  ));
}
function blobTex() {
  if (TX.blob) return TX.blob;
  return (TX.blob = tex(
    mkCanvas(64, 64, (ctx, w, h) => {
      const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
      gradient.addColorStop(0, 'rgba(0,0,0,.55)');
      gradient.addColorStop(0.6, 'rgba(0,0,0,.28)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    }),
  ));
}
