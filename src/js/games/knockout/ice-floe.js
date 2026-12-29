/* Made by tools/one-phone-screens.js from public/ui/ice-floe.js. Do not edit here. */
// The ice floe that Knockout is played on, its sea and the splashes. The big screen, the players' phones and the phone app's own
// Knockout all draw it from here (tools/one-phone-screens.js copies this file into the phone app).
// The pictures (art/knock) are Blender renders seen from above at an angle, so a circle on the ice is TILT times as high as wide.
(function () {
  const TILT = 0.8;
  const reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  /* the ice, rendered in Blender: the round floe and one loose piece for each of the three arenas */
  const ICE = {};
  const ice = name => {
    if (!ICE[name]) (ICE[name] = new Image()).src = `tv3d/art/knock/${name}.webp`;
    return ICE[name].complete && ICE[name].naturalWidth ? ICE[name] : null;
  };
  const SPAN = 2.24; // width of the picture in floe radiuses
  function iceChunk(ctx, arena, x, y, r) {
    const im = ice('piece' + arena);
    ctx.fillStyle = 'rgba(8,48,95,.2)';
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.5, r * 1.02, r * 0.72, 0, 0, 7);
    ctx.fill();
    if (im) ctx.drawImage(im, x - (r * SPAN) / 2, y - (r * SPAN) / 2, r * SPAN, r * SPAN);
  }
  function floe(ctx, arena, x, y, r, water, t) {
    const bob = reduced ? 0 : Math.sin(t / 1500) * r * 0.004,
      line = y + r * 0.27, // where the sea meets the ice
      edge = (dy, k, a0, a1, back) => ctx.ellipse(x, dy, r * k, r * k * TILT, 0, a0, a1, back);
    ctx.fillStyle = 'rgba(6,40,86,.26)';
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.42, r * 1.05, r * 0.86, 0, 0, 7);
    ctx.fill();
    const im = ice('floe' + arena);
    if (im) ctx.drawImage(im, x - (r * SPAN) / 2, y - (r * SPAN) / 2 + bob, r * SPAN, r * SPAN);
    else {
      ctx.fillStyle = '#EAF6FF';
      ctx.beginPath();
      edge(y, 1, 0, 7);
      ctx.fill();
    }
    /* the foot of the ice shows through the water */
    ctx.save();
    ctx.beginPath();
    edge(line, 0.95, Math.PI, 0, true);
    ctx.lineTo(x + r * 1.1, line);
    ctx.lineTo(x + r * 1.1, y + r * 1.4);
    ctx.lineTo(x - r * 1.1, y + r * 1.4);
    ctx.lineTo(x - r * 1.1, line);
    ctx.closePath();
    ctx.clip();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = water;
    ctx.beginPath();
    edge(y + r * 0.4, 0.99, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.lineCap = 'round';
    for (const [k, w, a] of [
      [0.95, 0.016, 0.8],
      [1.0 + 0.012 * Math.sin(t / 700), 0.008, 0.35],
    ]) {
      ctx.strokeStyle = `rgba(255,255,255,${a})`;
      ctx.lineWidth = r * w;
      ctx.beginPath();
      edge(line + (k > 1 ? r * 0.03 : 0), k, Math.PI * 0.05, Math.PI * 0.95);
      ctx.stroke();
    }
  }
  /* light on the water: one small tile, drawn twice at different speeds */
  let RIPPLE = null;
  function ripples(ctx, width, height, t, size) {
    if (!RIPPLE) {
      const n = 160,
        pts = Array.from({ length: 15 }, (_, i) => [((i * 73.7) % n) + (i % 3) * 9, (i * 121.3) % n]);
      RIPPLE = document.createElement('canvas');
      RIPPLE.width = RIPPLE.height = n;
      const ctx = RIPPLE.getContext('2d'),
        imageData = ctx.createImageData(n, n);
      for (let v = 0, o = 0; v < n; v++)
        for (let u = 0; u < n; u++, o += 4) {
          let a = 1e9,
            b = 1e9;
          for (const [px, py] of pts) {
            const dx = Math.abs(u - px) % n,
              dy = Math.abs(v - py) % n,
              distance = Math.hypot(Math.min(dx, n - dx), Math.min(dy, n - dy) * 1.5);
            if (distance < a) {
              b = a;
              a = distance;
            } else if (distance < b) b = distance;
          }
          imageData.data[o] = imageData.data[o + 1] = imageData.data[o + 2] = 255;
          imageData.data[o + 3] = 255 * Math.pow(Math.max(0, 1 - (b - a) / 11), 2.4);
        }
      ctx.putImageData(imageData, 0, 0);
    }
    const pat = ctx.createPattern(RIPPLE, 'repeat'),
      go = reduced ? 0 : t / 1000;
    for (const [k, vx, vy, a] of [
      [2.3, 9, 5, 0.17],
      [1.5, -7, 8, 0.1],
    ]) {
      const z = k * size;
      pat.setTransform(new DOMMatrix([z, 0, 0, z, (go * vx) % (160 * z), (go * vy) % (160 * z)]));
      ctx.globalAlpha = a;
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.globalAlpha = 1;
  }
  /* a penguin hits the water: a crown of drops and rings; k runs 0..1 */
  function splash(ctx, x, y, r, k) {
    if (k >= 1) return;
    ctx.save();
    ctx.translate(x, y);
    for (const d of [0, 0.18]) {
      const w = (k - d) / (1 - d);
      if (w <= 0) continue;
      ctx.globalAlpha = (1 - w) * 0.9;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = r * 0.22 * (1 - w * 0.7);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * (0.7 + w * 2.1), r * (0.45 + w * 1.3), 0, 0, 7);
      ctx.stroke();
    }
    const up = Math.sin(Math.min(1, k * 1.25) * Math.PI);
    ctx.globalAlpha = Math.max(0, 1 - k * 1.15);
    const gradient = ctx.createLinearGradient(0, -r * 2.6 * up, 0, r * 0.3);
    gradient.addColorStop(0, '#fff');
    gradient.addColorStop(1, 'rgba(190,232,255,.55)');
    ctx.fillStyle = gradient;
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2,
        h = r * (1.2 + 1.5 * (1 - a * a)) * up,
        bx = a * r * 1.1,
        tx = a * r * (1.5 + k);
      ctx.beginPath();
      ctx.moveTo(bx - r * 0.24, r * 0.1);
      ctx.quadraticCurveTo(bx, -h * 0.5, tx, -h);
      ctx.quadraticCurveTo(bx + r * 0.3, -h * 0.4, bx + r * 0.24, r * 0.1);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 14; i++) {
      const a = i * 0.9,
        d = k * r * (1.5 + (i % 4) * 0.6);
      ctx.beginPath();
      ctx.arc(
        Math.cos(a) * d,
        Math.sin(a) * d * 0.45 - Math.sin(k * Math.PI) * r * (1.6 + (i % 5) * 0.55),
        r * 0.17 * (1 - k * 0.6),
        0,
        7,
      );
      ctx.fill();
    }
    ctx.restore();
  }
  /* a rubber ring round a swimming penguin */
  function rubberRing(ctx, x, y, r, col, lean) {
    const ring = (a0, a1, colour, w) => {
      ctx.strokeStyle = colour;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.25, r * 0.5, lean, a0, a1);
      ctx.stroke();
    };
    ctx.lineCap = 'butt';
    ring(-0.1, Math.PI + 0.1, 'rgba(11,42,79,.55)', r * 0.78);
    ring(-0.06, Math.PI + 0.06, col, r * 0.64);
    for (let j = 0; j < 3; j++) ring(0.42 + j * 0.95, 0.8 + j * 0.95, '#fff', r * 0.64);
    ctx.strokeStyle = 'rgba(255,255,255,.6)';
    ctx.lineWidth = r * 0.1;
    ctx.beginPath();
    ctx.ellipse(x, y - r * 0.17, r * 1.25, r * 0.5, 0, 0.4, 2.7);
    ctx.stroke();
  }
  /* a fat, shaded arrow; the picture is moved to the penguin and turned before */
  function arrow(ctx, x, y, ang, len, u, col, from) {
    const w = u * 1.15,
      hw = u * 2.7,
      hl = u * 3.6,
      body = () => {
        ctx.beginPath();
        ctx.moveTo(from, -w * 0.6);
        ctx.lineTo(len, -w);
        ctx.lineTo(len, -hw);
        ctx.lineTo(len + hl, 0);
        ctx.lineTo(len, hw);
        ctx.lineTo(len, w);
        ctx.lineTo(from, w * 0.6);
        ctx.closePath();
      };
    for (const shadow of [1, 0]) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.translate(x, y + (shadow ? u * 0.9 : 0));
      ctx.rotate(ang);
      body();
      if (!shadow) {
        ctx.lineWidth = u * 1.1;
        ctx.strokeStyle = '#fff';
        ctx.stroke();
      }
      ctx.fillStyle = shadow ? 'rgba(10,42,85,.25)' : col;
      ctx.fill();
      ctx.restore();
    }
  }
  /* after a round the rim cracks and drifts away in pieces: from = { t, R0, R1 } (start, old and new size); false when it is over */
  function breakOff(ctx, arena, x, y, score, from, t) {
    const k = (t - from.t) / 1700;
    if (k >= 1) return false;
    const n = 13,
      out = 1 - Math.pow(1 - k, 2.2);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + 0.2,
        d = (from.R0 - 0.6 + out * 13) * score,
        r = (from.R0 - from.R1) * score * (1.25 + 0.35 * Math.sin(i * 2.7));
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.2);
      ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * TILT + r * 0.2 + k * k * r * 0.8);
      ctx.rotate(Math.sin(i * 1.9) * 0.3 * out);
      ctx.scale(i % 2 ? 1 : -1, 1);
      iceChunk(ctx, arena, 0, 0, r);
      ctx.restore();
    }
    return true;
  }
  window.IceFloe = { TILT, floe, piece: iceChunk, ripples, splash, breakOff, rubberRing, arrow, reduced };
})();
