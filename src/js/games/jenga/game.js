/* TUMBLE TOWER */
const twTop = t => t.length - 1;
const twLocked = (t, lv) => lv === twTop(t) || (t[twTop(t)] !== '111' && lv === twTop(t) - 1);
const twAfter = (row, i) => row.slice(0, i) + '0' + row.slice(i + 1);
const twCan = (t, lv, i) => t[lv][i] === '1' && !twLocked(t, lv) && !['100', '001', '000'].includes(twAfter(t[lv], i));
/*
 * pull model (iPhone): ONE gesture. Drag a block and it slides out with the finger (time-based
 * follow). There is no speed test and no wobble meter: the risk of a block comes from its spot in the
 * tower (hole left behind, edge blocks beside a hole, how low it is, how gappy and tall the tower is)
 * plus a slow ramp with the number of pulls. When the block clears, one calm outcome: the tower sways
 * once (amplitude = risk) and the block goes on top, or it tumbles (900ms). Calibrated with a
 * simulated sensible player (scratch twsim.py): plain early pulls ~99% safe, blocks flagged RISKY
 * 4-13%, median 24 pulls per game (mean 21, 75% of games reach 15 pulls).
 */
function twRiskOf(t, lv, i, moves) {
  const after = twAfter(t[lv], i),
    holes = (after.match(/0/g) || []).length,
    top = twTop(t);
  let gaps = 0;
  for (let k = 0; k < top - 1; k++) if (t[k] !== '111') gaps++;
  const r =
    (holes === 2 ? 0.42 : 0) +
    (holes === 1 && i !== 1 ? 0.12 : 0) +
    0.12 * Math.min(1, (top - lv) / 16) +
    0.1 * Math.min(1, gaps / Math.max(1, top)) +
    0.14 * Math.min(1, Math.max(0, t.length - 18) / 12) +
    0.3 * Math.min(1, moves / 24);
  return Math.max(0, Math.min(1, r));
}
const twFail = r => 0.008 + 0.02 * r + 0.1 * r * r;
const twRisky = r => r >= 0.4;
const twEaseOut = k => 1 - Math.pow(1 - k, 3);
/*
 * 2.5D renderer: orthographic iso view. World x/y = floor plane (tower footprint 0..3), z = up.
 * Visible sides are +x (right) and +y (left).
 */
const TW3 = { CX: 0.8660254, SY: 0.5, LH: 0.6, HA: 1.47, HB: 0.482, HC: 0.288, L: [-0.36, 0.52, 0.78] };
const TWV = { el: null, ctx: null, run: false, W: 0, H: 0, dpr: 1, room: null, roomKey: '', tex: null };
const twRand = seed => {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
const twHash = str => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const twEase = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const twRnd = () => Math.random();
const twVib = p => {
  try {
    navigator.vibrate && navigator.vibrate(p);
  } catch (e) {
    report(e);
  }
};
const twRerender = () =>
  setTimeout(() => {
    const g = cur();
    if (g && g.type === 'tower') render();
  }, 0);
function twNext(t, lv, i) {
  const nt = t.slice();
  nt[lv] = twAfter(nt[lv], i);
  const tp = nt.length - 1;
  let slot;
  if (nt[tp] === '111') {
    nt.push('100');
    slot = { lv: tp + 1, i: 0 };
  } else {
    slot = { lv: tp, i: nt[tp].indexOf('0') };
    nt[tp] = nt[tp].replace('0', '1');
  }
  return { nt, slot };
}
function twBlk(lv, i, seed) {
  const even = lv % 2 === 0,
    z = lv * TW3.LH + TW3.LH / 2,
    r = twRand((seed ^ Math.imul(lv + 1, 2654435761) ^ Math.imul(i + 1, 40503)) >>> 0);
  r();
  const j1 = (r() - 0.5) * 0.04,
    j2 = (r() - 0.5) * 0.12,
    t = r(),
    warm = (r() - 0.5) * 10;
  return {
    p: even ? [1.5 + j2, i + 0.5 + j1, z] : [i + 0.5 + j1, 1.5 + j2, z],
    A: even ? [1, 0, 0] : [0, 1, 0],
    B: even ? [0, 1, 0] : [1, 0, 0],
    C: [0, 0, 1],
    ha: TW3.HA,
    hb: TW3.HB,
    hc: TW3.HC,
    rgb: [238 - 36 * t + warm, 214 - 54 * t + warm * 0.6, 172 - 66 * t],
    gv: (r() * 4) | 0,
    ev: (r() * 2) | 0,
    lv,
    i,
  };
}
function twTex() {
  if (TWV.tex) return TWV.tex;
  const mk = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    if (x) f(x, w, h);
    return c;
  };
  const long = [0, 1, 2, 3].map(k =>
    mk(384, 72, (x, w, h) => {
      const r = twRand(91 + k * 977);
      for (let n = 0; n < 38; n++) {
        const y0 = r() * h,
          a = 0.6 + r() * 2.6,
          f = 0.004 + r() * 0.014,
          ph = r() * 6,
          dr = (r() - 0.5) * 12;
        x.strokeStyle = `rgba(${(96 + r() * 34) | 0},${(52 + r() * 22) | 0},18,${0.05 + r() * 0.17})`;
        x.lineWidth = 0.4 + r() * 1.7;
        x.beginPath();
        for (let px = 0; px <= w; px += 6) {
          const py = y0 + a * Math.sin(px * f + ph) + (dr * px) / w;
          px ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.stroke();
      }
      const cx0 = w * (0.2 + r() * 0.6),
        yy = h * (0.35 + r() * 0.35);
      for (let m = 0; m < 6; m++) {
        x.strokeStyle = `rgba(112,60,20,${0.07 + r() * 0.09})`;
        x.lineWidth = 0.7 + r() * 1.1;
        x.beginPath();
        for (let q = -1; q <= 1.001; q += 0.04) {
          const px = cx0 + q * (30 + m * 24) * 1.7,
            py = yy + (q * q - 0.55) * (8 + m * 5);
          q > -1 ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.stroke();
      }
      for (let n = 0; n < 320; n++) {
        x.fillStyle = `rgba(86,46,14,${r() * 0.1})`;
        x.fillRect(r() * w, r() * h, 1 + r() * 4, 0.7);
      }
      if (k === 3) {
        const kx = w * 0.7,
          ky = h * 0.5;
        for (let m = 6; m > 0; m--) {
          x.strokeStyle = `rgba(90,45,12,${0.12 + m * 0.02})`;
          x.lineWidth = 1;
          x.beginPath();
          x.ellipse(kx, ky, m * 2.6, m * 1.3, 0, 0, 7);
          x.stroke();
        }
        x.fillStyle = 'rgba(80,40,10,.35)';
        x.beginPath();
        x.ellipse(kx, ky, 2.6, 1.3, 0, 0, 7);
        x.fill();
      }
      const hl = x.createLinearGradient(0, 0, 0, h);
      hl.addColorStop(0, 'rgba(255,248,232,.10)');
      hl.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = hl;
      x.fillRect(0, 0, w, h);
    }),
  );
  const end = [0, 1].map(k =>
    mk(96, 58, (x, w, h) => {
      const r = twRand(311 + k * 131);
      x.fillStyle = 'rgba(124,72,26,.16)';
      x.fillRect(0, 0, w, h);
      const ox = k ? w + 18 + r() * 20 : -18 - r() * 20,
        oy = h + 22 + r() * 26;
      for (let rad = 6; rad < 230; rad += 3 + r() * 5) {
        x.strokeStyle = `rgba(104,56,18,${0.07 + r() * 0.15})`;
        x.lineWidth = 0.5 + r() * 1.1;
        x.beginPath();
        x.arc(ox, oy, rad, 0, Math.PI * 2);
        x.stroke();
      }
      x.strokeStyle = 'rgba(255,240,215,.10)';
      x.lineWidth = 0.6;
      for (let n = 0; n < 10; n++) {
        const y = r() * h;
        x.beginPath();
        x.moveTo(0, y);
        x.lineTo(w, y + (r() - 0.5) * 8);
        x.stroke();
      }
      for (let n = 0; n < 120; n++) {
        x.fillStyle = `rgba(80,40,12,${r() * 0.14})`;
        x.fillRect(r() * w, r() * h, 1, 1);
      }
    }),
  );
  return (TWV.tex = { long, end });
}
/* the room: wall, red sofa, plant, framed print, light hardwood. Cached per stage size; row A sits at the tower base. */
function twRoom(W, H, dpr) {
  let c;
  const RH = Math.round(H * 3),
    A = H * 2.2,
    cv = document.createElement('canvas');
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(RH * dpr);
  c = cv.getContext('2d');
  if (!c) return { cv, A, RH };
  c.scale(dpr, dpr);
  const hz = A - H * 0.36,
    r = twRand(7331);
  let gr = c.createLinearGradient(0, 0, 0, hz);
  gr.addColorStop(0, '#D9CBB8');
  gr.addColorStop(0.55, '#E9DFD1');
  gr.addColorStop(1, '#E3D6C4');
  c.fillStyle = gr;
  c.fillRect(0, 0, W, hz + 2);
  c.save();
  c.globalAlpha = 0.2;
  c.fillStyle = '#FFF7E6';
  for (let k = 0; k < 3; k++) {
    const x0 = -W * 0.35 + k * W * 0.24;
    c.beginPath();
    c.moveTo(x0, hz - H * 1.25);
    c.lineTo(x0 + W * 0.13, hz - H * 1.25);
    c.lineTo(x0 + W * 0.7, hz);
    c.lineTo(x0 + W * 0.48, hz);
    c.closePath();
    c.fill();
  }
  c.restore();
  const fx = W * 0.1,
    fy = hz - H * 0.7,
    fw = W * 0.4,
    fh = H * 0.25;
  c.fillStyle = 'rgba(60,40,20,.18)';
  c.fillRect(fx + 4, fy + 6, fw, fh);
  c.fillStyle = '#6E4C2F';
  c.fillRect(fx, fy, fw, fh);
  c.fillStyle = '#F4EDE1';
  c.fillRect(fx + 5, fy + 5, fw - 10, fh - 10);
  const ax = fx + fw * 0.18,
    ay = fy + fh * 0.18,
    aw = fw * 0.64,
    ah = fh * 0.64;
  c.fillStyle = '#EADFCB';
  c.fillRect(ax, ay, aw, ah);
  c.save();
  c.beginPath();
  c.rect(ax, ay, aw, ah);
  c.clip();
  c.fillStyle = '#9DB08F';
  c.beginPath();
  c.arc(ax + aw * 0.35, ay + ah * 0.62, ah * 0.42, 0, 7);
  c.fill();
  c.fillStyle = '#D07A4E';
  c.beginPath();
  c.arc(ax + aw * 0.72, ay + ah * 0.95, ah * 0.5, Math.PI, 0);
  c.fill();
  c.fillStyle = '#2F3F4A';
  c.fillRect(ax + aw * 0.55, ay + ah * 0.15, aw * 0.06, ah * 0.5);
  c.restore();
  const VP = [W * 0.5, hz - H * 1.3];
  gr = c.createLinearGradient(0, hz, 0, RH);
  gr.addColorStop(0, '#D9BB90');
  gr.addColorStop(0.35, '#E6CCA2');
  gr.addColorStop(1, '#D8B887');
  c.fillStyle = gr;
  c.fillRect(0, hz, W, RH - hz);
  const xAt = (xb, y) => VP[0] + ((xb - VP[0]) * (y - VP[1])) / (A - VP[1]),
    pw = W / 4.6;
  for (let xb = -W * 1.2; xb < W * 2.2; xb += pw) {
    const tone = r();
    c.fillStyle = `rgba(${tone < 0.5 ? 150 : 255},${tone < 0.5 ? 100 : 236},${tone < 0.5 ? 50 : 205},${0.05 + r() * 0.09})`;
    c.beginPath();
    c.moveTo(xAt(xb, hz), hz);
    c.lineTo(xAt(xb + pw, hz), hz);
    c.lineTo(xAt(xb + pw, RH), RH);
    c.lineTo(xAt(xb, RH), RH);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(120,78,36,.30)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(xAt(xb, hz), hz);
    c.lineTo(xAt(xb, RH), RH);
    c.stroke();
    c.strokeStyle = 'rgba(130,86,40,.07)';
    c.lineWidth = 0.7;
    for (let g2 = 1; g2 < 5; g2++) {
      const xg = xb + (pw * g2) / 5 + (r() - 0.5) * 6;
      c.beginPath();
      c.moveTo(xAt(xg, hz), hz);
      c.lineTo(xAt(xg, RH), RH);
      c.stroke();
    }
    for (let y = hz + r() * H * 0.2; y < RH; y += H * (0.22 + r() * 0.3) * ((y - VP[1]) / (A - VP[1]))) {
      c.strokeStyle = 'rgba(110,70,30,.28)';
      c.beginPath();
      c.moveTo(xAt(xb, y), y);
      c.lineTo(xAt(xb + pw, y), y);
      c.stroke();
    }
  }
  c.fillStyle = '#F3EEE6';
  c.fillRect(0, hz - H * 0.03, W, H * 0.03);
  c.fillStyle = 'rgba(90,60,30,.18)';
  c.fillRect(0, hz, W, 2);
  const main = c,
    ly0 = hz - H * 0.75,
    ly1 = hz + H * 0.2,
    lk = 0.62 * Math.max(1, dpr / 2),
    lay = document.createElement('canvas');
  lay.width = Math.ceil(W * lk);
  lay.height = Math.ceil((ly1 - ly0) * lk);
  c = lay.getContext('2d') || main;
  c.scale(lk, lk);
  c.translate(0, -ly0);
  const sb = hz + H * 0.055,
    sx0 = -W * 0.08,
    sx1 = W * 0.7,
    arm = W * 0.1,
    sh = H;
  c.fillStyle = 'rgba(60,30,15,.28)';
  c.beginPath();
  c.ellipse((sx0 + sx1) / 2, sb + 2, (sx1 - sx0) * 0.55, H * 0.025, 0, 0, 7);
  c.fill();
  c.fillStyle = '#3A2418';
  [sx0 + arm * 0.6, sx1 - arm * 0.6, (sx0 + sx1) / 2].forEach(x => c.fillRect(x - 3, sb - H * 0.03, 6, H * 0.03));
  const red = (y0, y1) => {
    const g2 = c.createLinearGradient(0, y0, 0, y1);
    g2.addColorStop(0, '#C8433A');
    g2.addColorStop(0.5, '#AE2E28');
    g2.addColorStop(1, '#83201D');
    return g2;
  };
  c.fillStyle = red(sb - sh * 0.31, sb - sh * 0.12);
  rrect(c, sx0 + arm * 0.7, sb - sh * 0.31, sx1 - sx0 - arm * 1.4, sh * 0.21, sh * 0.03);
  c.fill();
  c.strokeStyle = 'rgba(80,15,12,.45)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo((sx0 + sx1) / 2, sb - sh * 0.29);
  c.lineTo((sx0 + sx1) / 2, sb - sh * 0.14);
  c.stroke();
  c.fillStyle = '#E4A93C';
  c.save();
  c.translate(sx0 + arm + W * 0.08, sb - sh * 0.17);
  c.rotate(-0.18);
  rrect(c, -W * 0.07, -sh * 0.07, W * 0.14, sh * 0.11, 8);
  c.fill();
  c.restore();
  c.fillStyle = '#F1E6D2';
  c.save();
  c.translate(sx1 - arm - W * 0.07, sb - sh * 0.165);
  c.rotate(0.14);
  rrect(c, -W * 0.06, -sh * 0.06, W * 0.12, sh * 0.1, 8);
  c.fill();
  c.restore();
  c.fillStyle = red(sb - sh * 0.15, sb - sh * 0.02);
  rrect(c, sx0 + arm * 0.6, sb - sh * 0.15, sx1 - sx0 - arm * 1.2, sh * 0.13, sh * 0.025);
  c.fill();
  c.fillStyle = 'rgba(255,170,150,.18)';
  rrect(c, sx0 + arm * 0.7, sb - sh * 0.148, sx1 - sx0 - arm * 1.4, sh * 0.022, 6);
  c.fill();
  c.strokeStyle = 'rgba(80,15,12,.4)';
  c.beginPath();
  c.moveTo((sx0 + sx1) / 2, sb - sh * 0.15);
  c.lineTo((sx0 + sx1) / 2, sb - sh * 0.03);
  c.stroke();
  [sx0, sx1 - arm].forEach(x => {
    c.fillStyle = red(sb - sh * 0.21, sb - sh * 0.02);
    rrect(c, x, sb - sh * 0.21, arm, sh * 0.19, arm * 0.45);
    c.fill();
    c.fillStyle = 'rgba(255,180,160,.16)';
    rrect(c, x + arm * 0.15, sb - sh * 0.205, arm * 0.7, sh * 0.03, arm * 0.3);
    c.fill();
  });
  const px = W * 0.9,
    pb = hz + H * 0.085,
    ph = H * 0.12,
    pt = W * 0.1,
    pbw = W * 0.075;
  const lc = ['#2F6B3B', '#3E7D46', '#4F9A55', '#2A5E35', '#5AA35E'];
  for (let k = 0; k < 15; k++) {
    const a = -Math.PI * (0.16 + 0.68 * (k / 14)) + (r() - 0.5) * 0.25,
      len = H * (0.16 + r() * 0.17),
      bx = px + (r() - 0.5) * W * 0.04,
      by2 = pb - ph,
      tx = bx + Math.cos(a) * len,
      ty = by2 + Math.sin(a) * len;
    c.strokeStyle = '#3C6B34';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(bx, by2);
    c.quadraticCurveTo(bx + Math.cos(a) * len * 0.4, by2 + Math.sin(a) * len * 0.7, tx, ty);
    c.stroke();
    c.save();
    c.translate(tx, ty);
    c.rotate(a + (Math.PI / 2) * (r() < 0.5 ? 0.15 : -0.15));
    c.fillStyle = lc[k % lc.length];
    const lw = H * (0.045 + r() * 0.025),
      ll = H * (0.07 + r() * 0.04);
    c.beginPath();
    c.moveTo(0, ll * 0.2);
    c.bezierCurveTo(lw, ll * 0.1, lw * 0.9, -ll * 0.8, 0, -ll);
    c.bezierCurveTo(-lw * 0.9, -ll * 0.8, -lw, ll * 0.1, 0, ll * 0.2);
    c.fill();
    c.strokeStyle = 'rgba(220,240,200,.35)';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(0, ll * 0.15);
    c.lineTo(0, -ll * 0.9);
    c.stroke();
    c.restore();
  }
  c.fillStyle = 'rgba(60,30,15,.25)';
  c.beginPath();
  c.ellipse(px, pb + 2, pt * 0.9, H * 0.015, 0, 0, 7);
  c.fill();
  gr = c.createLinearGradient(px - pt, 0, px + pt, 0);
  gr.addColorStop(0, '#A9532F');
  gr.addColorStop(0.4, '#D47A4C');
  gr.addColorStop(1, '#8E4325');
  c.fillStyle = gr;
  c.beginPath();
  c.moveTo(px - pt, pb - ph);
  c.lineTo(px + pt, pb - ph);
  c.lineTo(px + pbw, pb);
  c.lineTo(px - pbw, pb);
  c.closePath();
  c.fill();
  c.fillStyle = '#C9714A';
  c.fillRect(px - pt * 1.04, pb - ph, pt * 2.08, ph * 0.14);
  c = main;
  c.imageSmoothingEnabled = true;
  c.drawImage(lay, 0, ly0, W, ly1 - ly0);
  gr = c.createRadialGradient(W * 0.5, A, 0, W * 0.5, A, W * 0.85);
  gr.addColorStop(0, 'rgba(255,250,236,.34)');
  gr.addColorStop(1, 'rgba(255,250,236,0)');
  c.fillStyle = gr;
  c.fillRect(0, hz, W, RH - hz);
  gr = c.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, 'rgba(40,24,10,.16)');
  gr.addColorStop(0.18, 'rgba(40,24,10,0)');
  gr.addColorStop(0.82, 'rgba(40,24,10,0)');
  gr.addColorStop(1, 'rgba(40,24,10,.16)');
  c.fillStyle = gr;
  c.fillRect(0, 0, W, RH);
  return { cv, A, RH };
}
/*
 * one wooden block (any orientation). Faces are parallelograms in an orthographic view, so the grain
 * maps on with an affine transform.
 */
function twBox(c, dpr, prj, s, b, o) {
  o = o || {};
  const { CX, SY, L } = TW3,
    p = b.p,
    pv = v => [(v[0] - v[1]) * CX * s, ((v[0] + v[1]) * SY - v[2]) * s],
    tex = twTex(),
    polys = o.polys || o.only ? [] : null;
  const F = [
    [b.A, b.ha, b.B, b.hb, b.C, b.hc, 0],
    [b.B, b.hb, b.A, b.ha, b.C, b.hc, 1],
    [b.C, b.hc, b.A, b.ha, b.B, b.hb, 2],
  ];
  c.globalAlpha = o.alpha == null ? 1 : o.alpha;
  for (const [n0, hn, u0, hu, v0, hv, kind] of F)
    for (const sg of [1, -1]) {
      const n = [n0[0] * sg, n0[1] * sg, n0[2] * sg];
      if (n[0] + n[1] + 2 * SY * n[2] <= 0.002) continue;
      if (!polys && ((kind === 1 && o.skipSide) || (kind === 2 && o.skipTop))) continue;
      const U = [u0[0] * 2 * hu, u0[1] * 2 * hu, u0[2] * 2 * hu],
        V = [v0[0] * 2 * hv, v0[1] * 2 * hv, v0[2] * 2 * hv];
      const O = prj([
          p[0] + n[0] * hn - U[0] / 2 - V[0] / 2,
          p[1] + n[1] * hn - U[1] / 2 - V[1] / 2,
          p[2] + n[2] * hn - U[2] / 2 - V[2] / 2,
        ]),
        Us = pv(U),
        Vs = pv(V);
      const path = () => {
        c.beginPath();
        c.moveTo(O[0], O[1]);
        c.lineTo(O[0] + Us[0], O[1] + Us[1]);
        c.lineTo(O[0] + Us[0] + Vs[0], O[1] + Us[1] + Vs[1]);
        c.lineTo(O[0] + Vs[0], O[1] + Vs[1]);
        c.closePath();
      };
      if (polys) {
        const q = [
          O,
          [O[0] + Us[0], O[1] + Us[1]],
          [O[0] + Us[0] + Vs[0], O[1] + Us[1] + Vs[1]],
          [O[0] + Vs[0], O[1] + Vs[1]],
        ];
        q.k = kind;
        polys.push(q);
      }
      if (o.only) continue;
      path();
      if (o.ghost) {
        c.fillStyle = `rgba(255,255,255,${o.ghost})`;
        c.fill();
        c.setLineDash([4, 3]);
        c.strokeStyle = 'rgba(255,255,255,.95)';
        c.lineWidth = 1.4;
        c.stroke();
        c.setLineDash([]);
        continue;
      }
      let br = 0.64 + 0.4 * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      if (kind === 0) br *= 0.93;
      if (kind === 2 && sg > 0 && o.dimTop) br *= o.dimTop;
      if (kind === 1 && sg > 0 && o.dimSide) br *= o.dimSide;
      if (o.dim) br *= o.dim;
      c.fillStyle = `rgb(${Math.min(255, b.rgb[0] * br) | 0},${Math.min(255, b.rgb[1] * br) | 0},${Math.min(255, b.rgb[2] * br) | 0})`;
      c.fill();
      const t = kind === 0 ? tex.end[b.ev] : tex.long[b.gv];
      if (t.width && !o.flat) {
        c.save();
        c.setTransform(
          (dpr * Us[0]) / t.width,
          (dpr * Us[1]) / t.width,
          (dpr * Vs[0]) / t.height,
          (dpr * Vs[1]) / t.height,
          dpr * O[0],
          dpr * O[1],
        );
        c.globalAlpha *= kind === 0 ? 0.95 : 0.9;
        c.drawImage(t, 0, 0);
        c.restore();
      }
      if (kind !== 2 && !o.flat) {
        c.fillStyle = 'rgba(48,26,8,.17)';
        c.beginPath();
        c.moveTo(O[0], O[1]);
        c.lineTo(O[0] + Us[0], O[1] + Us[1]);
        c.lineTo(O[0] + Us[0] + Vs[0] * 0.24, O[1] + Us[1] + Vs[1] * 0.24);
        c.lineTo(O[0] + Vs[0] * 0.24, O[1] + Vs[1] * 0.24);
        c.closePath();
        c.fill();
        c.strokeStyle = 'rgba(255,246,226,.55)';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(O[0] + Vs[0], O[1] + Vs[1]);
        c.lineTo(O[0] + Us[0] + Vs[0], O[1] + Us[1] + Vs[1]);
        c.stroke();
      }
      path();
      c.strokeStyle = 'rgba(78,46,16,.34)';
      c.lineWidth = 0.75;
      c.stroke();
      if (o.line) {
        c.strokeStyle = o.line;
        c.lineWidth = 2.2;
        c.stroke();
      }
    }
  c.globalAlpha = 1;
  return polys;
}
function twCollapseInit(st, pulled) {
  const T = st.tower,
    n = T.length,
    topZ = Math.max(1, n * TW3.LH),
    r = twRand(st.seed ^ 0x9e3779b9);
  const a = (r() < 0.5 ? -Math.PI / 4 : (Math.PI * 3) / 4) + (r() - 0.5) * 0.9,
    dir = [Math.cos(a), Math.sin(a)];
  const fixN = pulled ? Math.min(3, twFixN(n, pulled.lv)) : Math.max(n - 8, Math.min(Math.floor(n * 0.45), 3)),
    zFix = fixN * TW3.LH;
  st.stub = zFix;
  const bodies = [];
  for (let lv = 0; lv < n; lv++)
    for (let i = 0; i < 3; i++) {
      if (T[lv][i] !== '1') continue;
      const b = twBlk(lv, i, st.seed);
      if (pulled && pulled.lv === lv && pulled.i === i) {
        const d = (pulled.e || 0.6) * 3.05;
        b.p = [b.p[0] + b.A[0] * d, b.p[1] + b.A[1] * d, b.p[2]];
      }
      if (lv < fixN) {
        b.fixed = true;
        bodies.push(b);
        continue;
      }
      const hz = Math.pow((b.p[2] - zFix) / Math.max(0.6, topZ - zFix), 1.15),
        sp = 1.2 + 4.2 * hz;
      b.v = [dir[0] * sp + (r() - 0.5) * 1.1 * hz, dir[1] * sp + (r() - 0.5) * 1.1 * hz, r() * 0.9 * hz];
      const w = [-dir[1] + (r() - 0.5) * 0.7, dir[0] + (r() - 0.5) * 0.7, (r() - 0.5) * 0.9],
        wl = Math.hypot(w[0], w[1], w[2]) || 1;
      b.w = [w[0] / wl, w[1] / wl, w[2] / wl];
      b.om = (1 + 3.2 * hz) * (0.6 + 0.8 * r());
      b.delay = (1 - hz) * 0.22 + r() * 0.05;
      bodies.push(b);
    }
  st.bodies = bodies;
  st.simT = 0;
  st.hm = new Float32Array(TWHM.N * TWHM.N);
  for (const b of bodies) if (b.fixed) twHmPut(st, b);
}
const TWHM = { N: 84, O: -9, C: 0.25 };
function twExt(b) {
  return [
    Math.abs(b.A[0]) * b.ha + Math.abs(b.B[0]) * b.hb + Math.abs(b.C[0]) * b.hc,
    Math.abs(b.A[1]) * b.ha + Math.abs(b.B[1]) * b.hb + Math.abs(b.C[1]) * b.hc,
    Math.abs(b.A[2]) * b.ha + Math.abs(b.B[2]) * b.hb + Math.abs(b.C[2]) * b.hc,
  ];
}
function twCells(b, e, f) {
  const { N, O, C } = TWHM,
    x0 = Math.max(0, Math.floor((b.p[0] - e[0] * 0.85 - O) / C)),
    x1 = Math.min(N - 1, Math.floor((b.p[0] + e[0] * 0.85 - O) / C)),
    y0 = Math.max(0, Math.floor((b.p[1] - e[1] * 0.85 - O) / C)),
    y1 = Math.min(N - 1, Math.floor((b.p[1] + e[1] * 0.85 - O) / C));
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) f(x * N + y);
}
function twHmPut(st, b) {
  const e = twExt(b),
    top = b.p[2] + e[2];
  twCells(b, e, k => {
    if (st.hm[k] < top) st.hm[k] = top;
  });
}
function twRot(v, k, th) {
  const c = Math.cos(th),
    s = Math.sin(th),
    d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2],
    x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return [
    v[0] * c + x[0] * s + k[0] * d * (1 - c),
    v[1] * c + x[1] * s + k[1] * d * (1 - c),
    v[2] * c + x[2] * s + k[2] * d * (1 - c),
  ];
}
function twSim(st, dt) {
  let n = Math.ceil(dt * 60);
  const h = dt / Math.max(1, n);
  while (n-- > 0) {
    st.simT += h;
    for (const b of st.bodies) {
      if (b.fixed || st.simT < b.delay) continue;
      if (b.rest) continue;
      b.v[2] -= 26 * h;
      b.p[0] += b.v[0] * h;
      b.p[1] += b.v[1] * h;
      b.p[2] += b.v[2] * h;
      if (b.om > 0.01) {
        const th = b.om * h;
        b.A = twRot(b.A, b.w, th);
        b.B = twRot(b.B, b.w, th);
        b.C = twRot(b.C, b.w, th);
      }
      const E = twExt(b),
        ext = E[2];
      let fz = 0;
      twCells(b, E, k => {
        if (st.hm[k] > fz) fz = st.hm[k];
      });
      fz = Math.min(fz, st.stub + 1.1);
      const mz = b.p[2] - ext;
      if (mz < fz) {
        b.hits = (b.hits || 0) + 1;
        if (Math.hypot(b.v[0], b.v[1], b.v[2]) < 1.3 || b.hits > 90) {
          b.rest = true;
          b.p[2] = fz + ext;
          twHmPut(st, b);
          continue;
        }
        b.p[2] += fz - mz;
        if (b.v[2] < 0) b.v[2] *= -0.22;
        const f = Math.max(0, 1 - 9 * h);
        b.v[0] *= f;
        b.v[1] *= f;
        b.om *= Math.max(0, 1 - 8 * h);
        let ax = b.C,
          m = Math.abs(b.C[2]);
        if (Math.abs(b.B[2]) > m) {
          ax = b.B;
          m = Math.abs(b.B[2]);
        }
        if (Math.abs(b.A[2]) > m) ax = b.A;
        const tz = ax[2] >= 0 ? 1 : -1,
          k = [ax[1] * tz, -ax[0] * tz, 0],
          kl = Math.hypot(k[0], k[1]);
        if (kl > 1e-3) {
          const th = Math.asin(Math.min(1, kl)) * Math.min(1, h * 9),
            kk = [k[0] / kl, k[1] / kl, 0];
          b.A = twRot(b.A, kk, th);
          b.B = twRot(b.B, kk, th);
          b.C = twRot(b.C, kk, th);
        }
      }
    }
  }
}
const twLS = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
  } catch (e) {
    report(e);
  }
  return null;
};
const twDragged = () => twLS('gn2-tw-drag') === '1';
function twSeen(id) {
  try {
    return JSON.parse(twLS('gn2-tw-seen') || '{}')[id] || '';
  } catch (_) {
    return '';
  }
}
function twSeenSet(id, v) {
  try {
    const m = JSON.parse(twLS('gn2-tw-seen') || '{}');
    m[id] = v;
    const ks = Object.keys(m);
    if (ks.length > 30) delete m[ks[0]];
    twLS('gn2-tw-seen', JSON.stringify(m));
  } catch (e) {
    report(e);
  }
}
const twSeenKey = g => g.moves + ':' + g.status;
/* the tower as it was before the last move (undo the pull and the block placed on top) */
function twPrev(g) {
  const L = g.last;
  if (!L || L.lv == null) return null;
  const t = g.tower.slice(),
    tp = t.length - 1;
  if (t[tp] === '100') t.pop();
  else {
    const j = t[tp].lastIndexOf('1');
    if (j < 0) return null;
    t[tp] = t[tp].slice(0, j) + '0' + t[tp].slice(j + 1);
  }
  if (!t[L.lv] || t[L.lv][L.i] !== '0') return null;
  t[L.lv] = t[L.lv].slice(0, L.i) + '1' + t[L.lv].slice(L.i + 1);
  return twNext(t, L.lv, L.i).nt.join() === g.tower.join() ? t : null;
}
function twState(g) {
  let st = ui.g.tw;
  if (st && st.id === g.id) return st;
  const L = g.last,
    unseen = L && L.by && L.by !== me && L.lv != null && twSeen(g.id) !== twSeenKey(g);
  if (unseen && g.status === 'active' && g.moves > 0) {
    const pv = twPrev(g);
    if (pv) {
      st = ui.g.tw = {
        id: g.id,
        seed: twHash(g.id),
        tower: pv,
        moves: g.moves - 1,
        status: 'active',
        phase: 'idle',
        sel: null,
        e: 0,
        cam: { mode: 'def' },
        pan: null,
        panel: false,
        bodies: null,
        dirty: 3,
        remote: false,
        et: 0,
        sway: null,
      };
      return st;
    }
  }
  if (unseen && g.status === 'done' && g.tower[L.lv] && g.tower[L.lv][L.i] === '1') {
    st = ui.g.tw = {
      id: g.id,
      seed: twHash(g.id),
      tower: g.tower.slice(),
      moves: g.moves,
      status: 'active',
      phase: 'idle',
      sel: null,
      e: 0,
      cam: { mode: 'def' },
      pan: null,
      panel: false,
      bodies: null,
      dirty: 3,
      remote: false,
      et: 0,
      sway: null,
    };
    return st;
  }
  st = ui.g.tw = {
    id: g.id,
    seed: twHash(g.id),
    tower: g.tower.slice(),
    moves: g.moves,
    status: g.status,
    phase: 'idle',
    sel: null,
    e: 0,
    cam: { mode: 'def' },
    pan: null,
    panel: g.status === 'done',
    bodies: null,
    dirty: 3,
    remote: false,
    et: 0,
    sway: null,
  };
  if (g.status === 'done') {
    const L = g.last;
    twCollapseInit(st, L && L.lv != null ? { lv: L.lv, i: L.i, e: 0.6 } : null);
    twSim(st, 3);
    st.fx = null;
    st.phase = 'fallen';
    st.cam = { mode: 'fall' };
  }
  return st;
}
/* camera: big blocks (a layer is >= 40px tall on a 402-wide phone), the tower spans the stage and pans vertically */
function twS0(st) {
  const W = TWV.W,
    H = TWV.H,
    { CX, LH } = TW3,
    base = st.tower.length * LH,
    fit = Math.max(22, Math.min(46, (W * 0.58) / (6 * CX), (H * 0.84) / (3 + base)));
  return { fit, s0: Math.max(46, Math.min(70, (W * 0.94) / (6 * CX))) };
}
/* the whole tower always fits on screen (no panning); blocks shrink a little as it grows */
function twFitAll(st) {
  const W = TWV.W,
    H = TWV.H,
    { CX, LH } = TW3,
    base = (st.next ? st.next.nt.length : st.tower.length) * LH,
    S = twS0(st);
  return Math.min(S.s0, Math.max(18, Math.min((W * 0.8) / (6 * CX), (H * 0.8 - 40) / (3.2 + base))));
}
function twSpan(st) {
  return 0;
}
/* pan so level lv sits a little above the middle of the stage */
function twPanTo(st, lv) {
  const { s0 } = twS0(st),
    H = TWV.H;
  st.pan = Math.max(0, Math.min(twSpan(st), H * 0.5 + (lv + 0.5) * TW3.LH * s0 - H * 0.93 + 1.5 * s0));
}
function twCamTarget(st, mode) {
  const H = TWV.H,
    { LH } = TW3,
    S = twS0(st),
    s0 = S.s0;
  if (mode === 'top') {
    const n = st.next ? st.next.nt.length : st.tower.length;
    return { s: s0, by: H * 0.47 + n * LH * s0 };
  }
  if (mode === 'fall') {
    const s = S.fit * 0.62;
    return { s, by: H * (st.panel ? 0.4 : 0.66) };
  }
  st.panMax = 0;
  st.pan = 0;
  const sf = twFitAll(st);
  return { s: sf, by: H * 0.885 - 1.2 * sf };
}
function twCam(st, tn) {
  const c = st.cam,
    tg = twCamTarget(st, c.mode);
  if (!c.from) return tg;
  const k = Math.min(1, (tn - c.t0) / c.dur);
  if (k >= 1) {
    c.from = null;
    return tg;
  }
  const e = twEase(k);
  return { s: c.from.s + (tg.s - c.from.s) * e, by: c.from.by + (tg.by - c.from.by) * e };
}
function twCamTo(st, mode, dur) {
  const tn = performance.now(),
    from = TWV.W ? twCam(st, tn) : null;
  st.cam = { mode, from, t0: tn, dur };
}
/* one calm sway of the whole tower: 400ms, amplitude from risk, ease-out. Direction = the way the block was pulled. */
function twSwayStart(st, r) {
  const dir = st.selU ? Math.sign(st.selU[0] || 1) : 1;
  st.sway = { t0: performance.now(), amp: (st.selS || 46) * (0.05 + 0.3 * r) * dir };
}
function twSwayAt(st, tn) {
  const s = st.sway;
  if (!s) return 0;
  const k = (tn - s.t0) / 400;
  if (k >= 1) {
    st.sway = null;
    return 0;
  }
  return s.amp * Math.sin(Math.PI * k) * Math.pow(1 - k, 0.6);
}
function twOut(st) {
  const s = st.sel;
  st.selDone = { lv: s.lv, i: s.i };
  st.next = twNext(st.tower, s.lv, s.i);
  st.phase = 'out';
  st.pt0 = performance.now();
  twSwayStart(st, s.r || 0);
  twCamTo(st, 'top', 500);
  twRerender();
}
function twFall(st, pulled) {
  st.status = 'done';
  twCollapseInit(st, pulled);
  st.phase = 'collapse';
  st.ct0 = performance.now();
  st.sel = null;
  st.sway = null;
  twCamTo(st, 'fall', 700);
  twRerender();
}
function twSnap(st) {
  st.phase = 'snap';
  st.pt0 = performance.now();
  twVib(8);
  twRerender();
}
function twResolve(st, ok) {
  const g = cur();
  if (!g || g.id !== st.id || !st.sel) return;
  const s = st.sel;
  if (st.ptr) st.ptr.mode = null;
  if (ok) {
    twVib(10);
    twOut(st);
  } else {
    twVib([40, 30, 80]);
    twFall(st, { lv: s.lv, i: s.i, e: st.e });
    upd(g, { status: 'done', winner: other(me), last: { by: me, lv: s.lv, i: s.i } });
  }
}
function twCommit(st) {
  const g = cur(),
    nx = st.next,
    sd = st.selDone,
    was = st.remote;
  st.tower = nx.nt.slice();
  st.moves++;
  st.phase = 'idle';
  st.sel = null;
  st.next = null;
  st.selDone = null;
  st.remote = false;
  st.e = 0;
  st.et = 0;
  st.pan = null;
  twCamTo(st, 'def', 600);
  st.dirty = 3;
  if (!was && g && g.id === st.id && g.status === 'active' && g.turn === me) {
    st.sentT = performance.now();
    upd(g, { tower: nx.nt, moves: g.moves + 1, turn: other(me), last: { by: me, lv: sd.lv, i: sd.i } });
  } else twRerender();
}
function twReplay(st, L, fail) {
  const tn = performance.now(),
    g0 = cur();
  if (g0 && g0.id === st.id) twSeenSet(st.id, twSeenKey(g0));
  st.recap = `${nameOf(L.by)} pulled from layer ${L.lv + 1}`;
  st.remote = true;
  st.rFail = fail;
  st.e = 0;
  st.et = 0;
  st.at0 = tn;
  st.phase = 'rpull';
  st.sel = { lv: L.lv, i: L.i, t0: tn, r: twRiskOf(st.tower, L.lv, L.i, st.moves) };
  if (TWV.H) twPanTo(st, L.lv);
  twCamTo(st, 'def', 400);
  const S0 = twS0(st),
    S = S0.s0;
  if (!fail) {
    const nx = twNext(st.tower, L.lv, L.i);
    twPrebuild(st, nx.nt, S, TWV.dpr, false, nx.slot);
    twPrebuild(st, nx.nt, S, TWV.dpr, false, null);
  } else twPrebuild(st, st.tower, S0.fit * 0.75, TWV.dpr, false, null, twFixN(st.tower.length, L.lv));
  twRerender();
}
function twSync(st, g) {
  if (['auto', 'out', 'place', 'snap', 'check', 'collapse', 'rpull'].includes(st.phase)) return;
  const L = g.last,
    has = L && L.lv != null && st.tower[L.lv] && st.tower[L.lv][L.i] === '1';
  if (g.status === 'done') {
    if (st.status !== 'done') {
      st.status = 'done';
      if (has && L.by !== me) twReplay(st, L, true);
      else twFall(st, L && L.lv != null ? { lv: L.lv, i: L.i, e: 0.6 } : null);
    }
    return;
  }
  st.status = g.status;
  if (g.moves > st.moves) {
    if (g.moves === st.moves + 1 && has && L.by !== me) twReplay(st, L, false);
    else {
      st.tower = g.tower.slice();
      st.moves = g.moves;
      st.sel = null;
      st.phase = 'idle';
    }
    return;
  }
  if (g.moves < st.moves || g.tower.join() !== st.tower.join()) {
    st.tower = g.tower.slice();
    st.moves = g.moves;
  }
  if (st.sel && !(g.turn === me && g.status === 'active')) {
    st.sel = null;
    st.phase = 'idle';
    st.e = 0;
    st.et = 0;
  }
}
/* finish a released pull on its own: out to 1 (the pull is judged there) or back to 0 (still selected, try again) */
function twAuto(st, to) {
  st.autoE0 = st.e;
  st.autoE1 = to;
  st.at0 = performance.now();
  st.autoDur = to >= 1 ? 200 + 300 * Math.max(0, 1 - st.e) : 250;
  st.phase = 'auto';
  st.et = to;
}
function twStep(st, tn) {
  const dt = Math.min(0.05, Math.max(0, (tn - (st.lt || tn)) / 1000)),
    ph = st.phase;
  st.lt = tn;
  if (ph === 'sel') {
    /* the block follows the finger, time-based (about 40ms behind), so it feels like it has weight */
    const k = 1 - Math.exp(-dt * 26);
    st.e += (st.et - st.e) * k;
    {
      const ck = Math.floor(st.e * 7);
      if (st.ck != null && ck > st.ck && st.sel) {
        const rk = twRisky(st.sel.r || 0);
        try {
          gnFx('tok', { pitch: rk ? 0.42 : 0.6, vol: 0.8 });
          if (rk) navigator.vibrate(22);
        } catch (e) {
          report(e);
        }
      }
      st.ck = ck;
    }
    if (Math.abs(st.et - st.e) < 0.003) st.e = st.et;
    if (st.e >= 0.999) {
      st.e = 1;
      twResolve(st, !twRoll(st.sel.r));
    }
  } else if (ph === 'auto') {
    const k = Math.min(1, (tn - st.at0) / st.autoDur);
    st.e = st.autoE0 + (st.autoE1 - st.autoE0) * twEaseOut(k);
    if (k >= 1) {
      st.e = st.autoE1;
      if (st.autoE1 >= 1) twResolve(st, !twRoll(st.sel.r));
      else {
        st.phase = 'sel';
        st.et = 0;
      }
    }
  } else if (ph === 'rpull') {
    const k = Math.min(1, (tn - st.at0) / 900);
    st.e = (st.rFail ? 0.72 : 1) * twEase(k);
    if (k >= 1) {
      if (st.rFail) twFall(st, { lv: st.sel.lv, i: st.sel.i, e: st.e });
      else twOut(st);
    }
  } else if (ph === 'out') {
    if (tn - st.pt0 >= 500) {
      st.phase = 'place';
      st.pt0 = tn;
      if (!st.remote) twRerender();
    }
  } else if (ph === 'place') {
    if (tn - st.pt0 >= 260) twSnap(st);
  } else if (ph === 'snap') {
    if (tn - st.pt0 >= 350) {
      st.phase = 'check';
      st.pt0 = tn;
    }
  } else if (ph === 'check') {
    if (tn - st.pt0 >= (st.remote ? 400 : 500)) twCommit(st);
  } else if (ph === 'collapse') {
    twSim(st, dt);
    const el = tn - st.ct0;
    if (el >= 2200 && !st.panel) {
      st.panel = true;
      twRerender();
    }
    if (el >= 2400 || (el >= 1000 && st.bodies.every(b => b.fixed || b.rest))) {
      st.phase = 'fallen';
      twRerender();
    }
  }
}
/* the whole tower pre-rendered into an offscreen canvas (54 textured blocks), then ONE drawImage per frame.
   It is rebuilt only when the tower changes, and the next states are pre-built a few blocks per frame while you drag, so the
   change never stalls a frame. Never rebuilt while a finger is down. */
function twCompKey(T, top, s, dpr, dim, excl) {
  let leg = '';
  if (dim)
    for (let lv = 0; lv < top; lv++)
      for (let i = 0; i < 3; i++) leg += T[lv][i] === '1' && !twCan(T, lv, i) ? 'd' : '-';
  return { key: `${T.join()}|${top}|${s.toFixed(2)}|${dpr}|${leg}|${excl ? excl.lv + ',' + excl.i : ''}`, leg };
}
function twCompJob(st, T, s, dpr, dim, excl, maxLv) {
  const n = T.length,
    top = maxLv == null ? n : Math.min(n, maxLv),
    { key, leg } = twCompKey(T, top, s, dpr, dim, excl),
    C = TWV.comps || (TWV.comps = {});
  if (C[key]) {
    C[key].at = performance.now();
    return C[key];
  }
  const { CX, SY, LH } = TW3,
    x0 = -3 * CX * s - 6,
    y0 = -1.5 * s - top * LH * s - 6,
    w = Math.ceil(6 * CX * s + 12),
    h = Math.ceil((3 + top * LH) * s + 12);
  const ks = Object.keys(C);
  if (ks.length >= 6) {
    ks.sort((p, q) => C[p].at - C[q].at);
    delete C[ks[0]];
  }
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const prj = p => [(p[0] - p[1]) * CX * s - x0, ((p[0] + p[1] - 3) * SY - p[2]) * s - y0],
    list = [];
  for (let lv = 0; lv < top; lv++) {
    const row = T[lv],
      dimTop = lv === n - 1 ? 1 : lv === n - 2 && T[n - 1] !== '111' ? 0.9 : 0.7;
    for (let i = 0; i < 3; i++) {
      if (row[i] !== '1' || (excl && excl.lv === lv && excl.i === i)) continue;
      const o = { dimTop, dimSide: i < 2 ? 0.68 : 1 };
      if (leg[lv * 3 + i] === 'd') o.dim = 0.55;
      list.push([lv, i, o]);
    }
  }
  const e = (C[key] = { key, cv, c, prj, s, dpr, x0, y0, w, h, top, list, k: 0, done: false, at: performance.now() });
  TWV.cr = (TWV.cr || 0) + 1;
  return e;
}
function twCompRun(st, e, ms) {
  const t0 = performance.now();
  while (e.k < e.list.length) {
    const [lv, i, o] = e.list[e.k++];
    twBox(e.c, e.dpr, e.prj, e.s, twBlk(lv, i, st.seed), o);
    if (ms != null && performance.now() - t0 > ms) break;
  }
  if (e.k >= e.list.length) {
    e.done = true;
    e.list = null;
  }
  return e.done;
}
function twComposite(st, T, s, dpr, dim, excl, maxLv) {
  const e = twCompJob(st, T, s, dpr, dim, excl, maxLv);
  if (!e.done) twCompRun(st, e, null);
  return e;
}
/* the layers above the pull tumble (at most 8 layers = 24 blocks, so the fall stays cheap to draw); the rest stands */
const twFixN = (n, lv) => Math.max(n - 8, Math.min(Math.floor(n * 0.45), Math.max(0, lv - 1)));
function twPrebuild(st, T, s, dpr, dim, excl, maxLv) {
  if (!TWV.W) return;
  const e = twCompJob(st, T, s, dpr, dim, excl, maxLv == null ? null : maxLv);
  if (!e.done) {
    (TWV.jobs || (TWV.jobs = [])).push(e);
  }
}
function twJobs(st, spare) {
  const J = TWV.jobs;
  if (!J || !J.length) return false;
  const e = J[0];
  if (e.done || !TWV.comps[e.key] || twCompRun(st, e, spare)) J.shift();
  return true;
}
/* draw the composite; during the one sway it is drawn in horizontal strips, each shifted by its height (a shear) */
function twDrawComp(c, C, cx, by, f, sway, dpr) {
  const x = cx + C.x0 * f,
    y = by + C.y0 * f;
  if (!sway) {
    c.drawImage(C.cv, x, y, C.w * f, C.h * f);
    return;
  }
  const topZ = Math.max(TW3.LH, C.top * TW3.LH),
    bh = Math.max(14, TW3.LH * C.s * 0.5),
    n = Math.ceil(C.h / bh);
  for (let k = 0; k < n; k++) {
    const sy = k * bh,
      hh = Math.min(bh, C.h - sy),
      ym = sy + hh / 2,
      z = -(C.y0 + ym) / C.s,
      zf = Math.max(0, Math.min(1, z / topZ));
    c.drawImage(
      C.cv,
      0,
      Math.round(sy * dpr),
      C.cv.width,
      Math.round(hh * dpr),
      x + sway * zf,
      y + sy * f,
      C.w * f,
      hh * f,
    );
  }
}
const TWQ = { flatFall: true, fail: null };
const twRoll = r => (TWQ.fail != null ? !!TWQ.fail : twRnd() < twFail(r));
window.__tw = { TWV, TWQ };
function twFrame(st, g) {
  const V = TWV,
    c = V.ctx,
    W = V.W,
    H = V.H,
    dpr = V.dpr,
    tn = performance.now();
  if (!c || !W) return;
  const dt = Math.min(0.05, Math.max(0, (tn - (st.lt || tn)) / 1000));
  twStep(st, tn);
  const { CX, SY, LH } = TW3,
    cam = twCam(st, tn),
    s = cam.s;
  let by = cam.by,
    cx = W / 2;
  if (st.bodies) {
    let mx = 0,
      my = 0,
      k = 0;
    for (const b of st.bodies)
      if (!b.fixed) {
        mx += b.p[0];
        my += b.p[1];
        k++;
      }
    if (k) {
      const tx = -((mx - my) / k) * CX * s * 0.8,
        ty = -((mx + my) / k - 3) * SY * s * 0.8,
        f = 1 - Math.exp(-dt * 5);
      st.fx = st.fx == null ? tx : st.fx + (tx - st.fx) * f;
      st.fy = st.fy == null ? ty : st.fy + (ty - st.fy) * f;
      cx += st.fx;
      by += st.fy;
    }
  }
  const ph = st.phase,
    sel = st.sel,
    mine = !st.remote && g.status === 'active' && g.turn === me && st.status !== 'done';
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.globalAlpha = 1;
  c.fillStyle = '#E3D6C4';
  c.fillRect(0, 0, W, H);
  const rk = W + 'x' + H + 'x' + dpr;
  if (V.roomKey !== rk) {
    V.room = twRoom(W, H, Math.min(2, dpr));
    V.roomKey = rk;
  }
  c.drawImage(V.room.cv, 0, by - V.room.A, W, V.room.RH);
  const prj = sx => p => [cx + (p[0] - p[1]) * CX * s + sx, by + ((p[0] + p[1] - 3) * SY - p[2]) * s],
    f0 = prj(0);
  const sway = twSwayAt(st, tn),
    risk = sel ? sel.r || 0 : 0,
    sR = twCamTarget(st, st.cam.mode).s,
    f = s / sR;
  st.hits = [];
  st.selPolys = null;
  if (st.bodies) {
    const sh = f0([1.5, 1.5, 0]);
    c.fillStyle = 'rgba(60,36,14,.22)';
    c.beginPath();
    c.ellipse(sh[0], sh[1], s * 2.6, s * 1.4, 0, 0, 7);
    c.fill();
    let fixN = 0;
    for (const b of st.bodies) if (b.fixed) fixN = Math.max(fixN, b.lv + 1);
    if (fixN) twDrawComp(c, twComposite(st, st.tower, sR, dpr, false, null, fixN), cx, by, f, 0, dpr);
    const ord = st.bodies
      .filter(b => !b.fixed)
      .sort((a, b) => a.p[0] + a.p[1] + a.p[2] * 0.9 - (b.p[0] + b.p[1] + b.p[2] * 0.9));
    for (const b of ord) twBox(c, dpr, f0, s, b, { flat: TWQ.flatFall });
  } else {
    const post = ['out', 'place', 'snap', 'check'].includes(ph) && st.next,
      T = post ? st.next.nt : st.tower,
      slot = post ? st.next.slot : null,
      n = T.length,
      topZ = Math.max(LH, n * LH);
    {
      const sc = f0([1.9, 1.2, 0]);
      c.setTransform(dpr, 0, 0, dpr * 0.56, dpr * (sc[0] + s * 0.4), dpr * sc[1]);
      const rg = c.createRadialGradient(0, 0, 0, 0, 0, s * 3.9);
      rg.addColorStop(0, 'rgba(66,40,16,.40)');
      rg.addColorStop(0.5, 'rgba(66,40,16,.17)');
      rg.addColorStop(1, 'rgba(66,40,16,0)');
      c.fillStyle = rg;
      c.beginPath();
      c.arc(0, 0, s * 3.9, 0, 7);
      c.fill();
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    c.fillStyle = 'rgba(50,28,10,.5)';
    c.beginPath();
    [
      [-0.1, -0.1],
      [3.12, -0.1],
      [3.12, 3.12],
      [-0.1, 3.12],
    ].forEach((q, k) => {
      const P = f0([q[0], q[1], 0]);
      k ? c.lineTo(P[0], P[1]) : c.moveTo(P[0], P[1]);
    });
    c.closePath();
    c.fill();
    const hitOn = !st.remote && (ph === 'idle' || ph === 'sel'),
      my = hitOn && mine;
    let legalN = 0,
      legalVis = 0,
      legalTop = -1,
      allN = 0;
    const dots = [];
    const excl = slot && ph !== 'check' ? slot : null;
    twDrawComp(c, twComposite(st, T, sR, dpr, false, excl, null), cx, by, f, sway, dpr);
    /* the block being pulled: the tower image still holds it in place; only the part outside the tower is drawn on top */
    if (sel && !post) {
      const lv = sel.lv,
        i = sel.i,
        b = twBlk(lv, i, st.seed),
        pj = prj(sway * (b.p[2] / topZ)),
        d = st.e * 3.05;
      b.p = [b.p[0] + b.A[0] * d, b.p[1] + b.A[1] * d, b.p[2]];
      const o = {
        dimTop: 1,
        dimSide: 1,
        line: st.remote ? PCOL[other(me)] : twRisky(risk) ? '#FF3B30' : st.e > 0.05 ? '#34C759' : null,
      };
      const polys = twBox(c, dpr, pj, s, b, { only: true });
      st.selPolys = [polys[0]];
      st.selEnd = pj([b.p[0] + b.A[0] * b.ha, b.p[1] + b.A[1] * b.ha, b.p[2]]);
      st.selU = [(b.A[0] - b.A[1]) * CX, (b.A[0] + b.A[1]) * SY];
      st.selS = s;
      const out0 = Math.max(-b.ha, 3.02 - (b.p[0] * b.A[0] + b.p[1] * b.A[1]));
      if (out0 < b.ha) {
        const ob = Object.assign({}, b, { ha: (b.ha - out0) / 2 }),
          mid = (b.ha + out0) / 2;
        ob.p = [b.p[0] + b.A[0] * mid, b.p[1] + b.A[1] * mid, b.p[2]];
        const hull = twBox(c, dpr, pj, s, ob, { only: true });
        c.save();
        c.beginPath();
        hull.forEach(q => {
          c.moveTo(q[0][0], q[0][1]);
          q.slice(1).forEach(P => c.lineTo(P[0], P[1]));
          c.closePath();
        });
        c.clip();
        twBox(c, dpr, pj, s, b, o);
        c.restore();
      } else if (o.line) {
        c.strokeStyle = o.line;
        c.lineWidth = 2.2;
        c.beginPath();
        polys[0].forEach((P, k) => (k ? c.lineTo(P[0], P[1]) : c.moveTo(P[0], P[1])));
        c.closePath();
        c.stroke();
      }
    }
    if (slot) {
      const b = twBlk(slot.lv, slot.i, st.seed),
        pj = prj(0),
        o = { dimTop: 1, dimSide: slot.i < 2 ? 0.68 : 1 };
      if (ph === 'place') {
        twBox(c, dpr, pj, s, b, { ghost: 0.3 });
        const hv = Object.assign({}, b, { p: [b.p[0], b.p[1], b.p[2] + 1.15] });
        twBox(c, dpr, pj, s, hv, o);
      } else if (ph === 'snap') {
        const k = Math.min(1, (tn - st.pt0) / 350);
        b.p = [b.p[0], b.p[1], b.p[2] + (1 - twEaseOut(k)) * 1.15];
        twBox(c, dpr, pj, s, b, o);
      }
    }
    if (ph === 'out' && st.selDone) {
      const k = Math.min(1, (tn - st.pt0) / 420);
      if (k < 1) {
        const b = twBlk(st.selDone.lv, st.selDone.i, st.seed),
          d = 3.05 + k * 1.2;
        b.p = [b.p[0] + b.A[0] * d, b.p[1] + b.A[1] * d, b.p[2] + k * 0.6];
        twBox(c, dpr, prj(0), s, b, { alpha: 1 - k, dimTop: 1, dimSide: 1 });
      }
    }
    if (hitOn)
      for (let lv = 0; lv < n; lv++) {
        const row = T[lv];
        for (let i = 0; i < 3; i++) {
          if (row[i] !== '1') continue;
          const b = twBlk(lv, i, st.seed),
            pj = prj(sway * (b.p[2] / topZ)),
            isSel = sel && sel.lv === lv && sel.i === i;
          if (my) {
            allN++;
            if (twCan(T, lv, i)) {
              legalN++;
              legalTop = Math.max(legalTop, lv);
              const yy = pj(b.p)[1];
              if (yy > 72 && yy < H - 58) legalVis++;
              if (!isSel) dots.push([b, pj]);
            }
          }
          if (isSel) continue;
          const polys = twBox(c, dpr, pj, s, b, { only: true }),
            hp = polys.filter(q => q.k !== 2 || lv === n - 1),
            e0 = polys[0],
            ce = [(e0[0][0] + e0[2][0]) / 2, (e0[0][1] + e0[2][1]) / 2];
          if (hp.length) st.hits.push({ lv, i, polys: hp, c: ce });
          /*
           * on my turn, blocks I can't pull are shaded (drawn over the tower image, so the image
           * itself never changes with the turn)
           */
          if (my && !twCan(T, lv, i)) {
            const above = lv + 1 < n ? T[lv + 1] : '000';
            c.fillStyle = 'rgba(40,24,10,.42)';
            for (const q of polys) {
              if (q.k === 1 && i < 2 && row[i + 1] === '1') continue;
              if (q.k === 2 && above === '111') continue;
              c.beginPath();
              q.forEach((P, k) => (k ? c.lineTo(P[0], P[1]) : c.moveTo(P[0], P[1])));
              c.closePath();
              c.fill();
            }
          }
        }
      }
    /* once the tower is gappy, mark every block you may pull with a pink dot on its visible end */
    if (legalN && legalN <= allN * 0.6)
      for (const [b, pj] of dots) {
        const P = pj([b.p[0] + Math.abs(b.A[0]) * b.ha, b.p[1] + Math.abs(b.A[1]) * b.ha, b.p[2]]);
        c.fillStyle = '#FF7DB6';
        c.strokeStyle = 'rgba(40,22,6,.85)';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(P[0], P[1], 4.5, 0, 7);
        c.fill();
        c.stroke();
      }
    st.legalOff = my && legalN > 0 && !legalVis;
    /* nothing pullable on screen at the start of my turn: glide to the nearest legal layer */
    if (my && ph === 'idle' && st.legalOff && st.autoPan !== st.moves && !st.ptr && !st.cam.from) {
      st.autoPan = st.moves;
      twPanTo(st, legalTop);
      twCamTo(st, 'def', 550);
      st.dirty = 3;
    }
  }
  /* bracket + arrows on the selected block (static while you aim: nothing moves under the finger) */
  if (sel && st.selPolys && ['sel', 'auto', 'rpull'].includes(ph)) {
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    st.selPolys.forEach(q =>
      q.forEach(P => {
        x0 = Math.min(x0, P[0]);
        y0 = Math.min(y0, P[1]);
        x1 = Math.max(x1, P[0]);
        y1 = Math.max(y1, P[1]);
      }),
    );
    x0 -= 6;
    y0 -= 6;
    x1 += 6;
    y1 += 6;
    st.selC = [(x0 + x1) / 2, (y0 + y1) / 2];
    const red = twRisky(risk) && !st.remote,
      col = st.remote ? PCOL[other(me)] : '#FFFFFF',
      L = Math.min(12, (x1 - x0) / 3, (y1 - y0) / 2);
    c.save();
    c.strokeStyle = col;
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    [
      [x0, y0, 1, 1],
      [x1, y0, -1, 1],
      [x0, y1, 1, -1],
      [x1, y1, -1, -1],
    ].forEach(([x, y, a, b2]) => {
      c.moveTo(x + a * L, y);
      c.lineTo(x, y);
      c.lineTo(x, y + b2 * L);
    });
    c.stroke();
    if (ph === 'sel' && !st.remote && st.e < 0.6) {
      const u = [st.selU[0], st.selU[1]],
        ul = Math.hypot(u[0], u[1]),
        ux = u[0] / ul,
        uy = u[1] / ul,
        nx = -uy,
        ny = ux,
        E = st.selEnd;
      c.lineJoin = 'round';
      for (let k = 0; k < 3; k++) {
        const d = 20 + k * 19,
          qx = E[0] + ux * d,
          qy = E[1] + uy * d;
        c.globalAlpha = 1 - k * 0.22;
        const pth = () => {
          c.beginPath();
          c.moveTo(qx - ux * 8 + nx * 12, qy - uy * 8 + ny * 12);
          c.lineTo(qx + ux * 6, qy + uy * 6);
          c.lineTo(qx - ux * 8 - nx * 12, qy - uy * 8 - ny * 12);
        };
        pth();
        c.strokeStyle = 'rgba(40,22,6,.9)';
        c.lineWidth = 9;
        c.stroke();
        pth();
        c.strokeStyle = red ? '#FF3B30' : '#FF7DB6';
        c.lineWidth = 5;
        c.stroke();
      }
      c.globalAlpha = 1;
      /* first-time hint: a finger shows the drag until this phone has pulled once */
      if (!twDragged() && st.e < 0.05) {
        const k = (tn / 1300) % 1,
          fx = E[0] + ux * (4 + k * 62),
          fy = E[1] + uy * (4 + k * 62) + 14;
        c.globalAlpha = k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1;
        c.fillStyle = 'rgba(255,255,255,.95)';
        c.strokeStyle = 'rgba(40,22,6,.85)';
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(fx, fy, 13, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = 'rgba(40,22,6,.85)';
        c.beginPath();
        c.arc(fx, fy, 5, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      }
    }
    c.restore();
    if (red) {
      const tx = x1 + 2,
        ty = y0 - 4;
      c.fillStyle = '#FF3B30';
      c.strokeStyle = '#fff';
      c.lineWidth = 2;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(tx, ty - 11);
      c.lineTo(tx + 11, ty + 8);
      c.lineTo(tx - 11, ty + 8);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#fff';
      c.font = '900 12px Nunito,system-ui,sans-serif';
      c.textAlign = 'center';
      c.fillText('!', tx, ty + 6);
      c.textAlign = 'left';
    }
  }
  /* HUD (fades out while blocks fly so it never covers the fall) */
  const hudA = ph === 'collapse' ? Math.max(0, 1 - (tn - st.ct0) / 250) : 1;
  if (hudA <= 0) return;
  c.globalAlpha = hudA;
  const lvN = (st.next && ['snap', 'check'].includes(ph) ? st.next.nt : st.tower).length,
    font = (w, z) => `${w} ${z}px Nunito,system-ui,sans-serif`;

  if ((st.panMax || 0) > 4 && st.cam.mode === 'def' && !st.bodies) {
    const th = H - 150,
      ty0 = 78,
      vis = Math.max(28, (th * H) / (H + st.panMax)),
      y = ty0 + (th - vis) * (1 - st.pan / st.panMax);
    c.fillStyle = 'rgba(30,20,12,.18)';
    rrect(c, W - 9, ty0, 4, th, 2);
    c.fill();
    c.fillStyle = 'rgba(30,20,12,.55)';
    rrect(c, W - 9, y, 4, vis, 2);
    c.fill();
  }
  const wkY = 112; /* one centre chip: what is happening now */
  const chip = (txt, bg, fg, y) => {
    c.font = font(900, 13);
    const w2 = Math.min(W - 24, c.measureText(txt).width + 30),
      x2 = (W - w2) / 2;
    c.fillStyle = bg;
    rrect(c, x2, y, w2, 28, 14);
    c.fill();
    c.fillStyle = fg;
    c.textAlign = 'center';
    c.fillText(txt, W / 2, y + 18.5, W - 48);
    c.textAlign = 'left';
  };

  if (sel && ['sel', 'auto'].includes(ph) && !st.remote && (twRisky(risk) || st.e > 0.05))
    chip(
      twRisky(risk)
        ? 'Risky block' + (st.e > 0.05 ? ` · ${Math.round(st.e * 100)}% out` : '')
        : `${Math.round(st.e * 100)}% out`,
      twRisky(risk) ? 'rgba(255,59,48,.9)' : 'rgba(30,20,12,.7)',
      '#fff',
      wkY,
    );
  else if (ph === 'check') {
    const k = Math.min(1, (tn - st.pt0) / (st.remote ? 400 : 500)),
      w2 = 150,
      x2 = (W - w2) / 2,
      y2 = wkY;
    c.fillStyle = 'rgba(30,20,12,.7)';
    rrect(c, x2, y2, w2, 34, 12);
    c.fill();
    c.fillStyle = '#fff';
    c.font = font(900, 13);
    c.textAlign = 'center';
    c.fillText('Holding steady…', W / 2, y2 + 16);
    c.textAlign = 'left';
    c.fillStyle = 'rgba(255,255,255,.2)';
    rrect(c, x2 + 14, y2 + 23, w2 - 28, 4, 2);
    c.fill();
    c.fillStyle = '#34C759';
    rrect(c, x2 + 14, y2 + 23, (w2 - 28) * k, 4, 2);
    c.fill();
  } else if (st.recap && !st.remote && ph === 'idle' && g.status === 'active') {
    c.font = font(900, 13);
    const rw = Math.min(W - 24, c.measureText(st.recap).width + 30),
      rx = (W - rw) / 2,
      ry = wkY;
    c.fillStyle = 'rgba(30,20,12,.74)';
    rrect(c, rx, ry, rw, 28, 14);
    c.fill();
    c.fillStyle = PCOL[other(me)] || '#fff';
    c.beginPath();
    c.arc(rx + 13, ry + 14, 4, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.fillText(st.recap, W / 2 + 5, ry + 18.5, W - 48);
    c.textAlign = 'left';
  }
  const hintT = ph === 'idle' && st.legalOff ? 'Swipe up to see the blocks you can pull ↑' : TWV.hint;
  if (hintT && !['collapse', 'check', 'snap', 'place', 'out'].includes(ph)) {
    c.font = font(900, 14);
    const tw3 = Math.min(W - 24, c.measureText(hintT).width + 28);
    c.fillStyle = 'rgba(255,255,255,.94)';
    rrect(c, (W - tw3) / 2, H - 46, tw3, 32, 16);
    c.fill();
    c.fillStyle = '#2A1A0C';
    c.textAlign = 'center';
    c.fillText(hintT, W / 2, H - 25.5, W - 40);
    c.textAlign = 'left';
  }
  c.globalAlpha = 1;
}
function twPt(e) {
  const r = TWV.rect || TWV.el.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
function twIn(q, p) {
  let ins = false;
  for (let a = 0, b = q.length - 1; a < q.length; b = a++) {
    const xi = q[a][0],
      yi = q[a][1],
      xj = q[b][0],
      yj = q[b][1];
    if (yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function twEdge(q, p) {
  let d = 1e9;
  for (let a = 0, b = q.length - 1; a < q.length; b = a++) {
    const ax = q[b][0],
      ay = q[b][1],
      ex = q[a][0] - ax,
      ey = q[a][1] - ay,
      l = ex * ex + ey * ey || 1,
      t = Math.max(0, Math.min(1, ((p.x - ax) * ex + (p.y - ay) * ey) / l));
    d = Math.min(d, Math.hypot(ax + ex * t - p.x, ay + ey * t - p.y));
  }
  return d;
}
const twCen = q => [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4];
function twHit(st, p) {
  const hs = st.hits || [];
  let inn = null,
    iq = null;
  for (let k = hs.length - 1; k >= 0 && !inn; k--)
    for (const q of hs[k].polys)
      if (twIn(q, p)) {
        inn = hs[k];
        iq = q;
        break;
      }
  if (inn && twEdge(iq, p) >= 6) return inn;
  let best = inn,
    bd = inn ? Math.hypot(twCen(iq)[0] - p.x, twCen(iq)[1] - p.y) : 1e9;
  for (const h of hs)
    for (const q of h.polys) {
      if (!twIn(q, p) && twEdge(q, p) > 6) continue;
      const c = twCen(q),
        d = Math.hypot(c[0] - p.x, c[1] - p.y);
      if (d < bd) {
        bd = d;
        best = h;
      }
    }
  if (best) return best;
  bd = 26;
  for (const h of hs) {
    const d = Math.hypot(h.c[0] - p.x, h.c[1] - p.y);
    if (d < bd) {
      bd = d;
      best = h;
    }
  }
  return best;
}
/*
 * a finger lands: pick the block under it right away (the bracket answers the touch), so the same
 * gesture can carry on into the pull
 */
function twDown(st, g, p) {
  if (!(g.status === 'active' && g.turn === me) || !(st.phase === 'idle' || st.phase === 'sel') || st.remote)
    return false;
  const h = twHit(st, p);
  if (!h) return false;
  if (st.sel && st.sel.lv === h.lv && st.sel.i === h.i) return true;
  if (!twCan(st.tower, h.lv, h.i)) {
    st.ptr.bad = twLocked(st.tower, h.lv) ? 'The top layers are locked' : 'That would tip the layer. Pick another';
    return false;
  }
  st.recap = null;
  st.sel = { lv: h.lv, i: h.i, t0: performance.now(), r: twRiskOf(st.tower, h.lv, h.i, st.moves) };
  st.e = 0;
  st.et = 0;
  st.phase = 'sel';
  st.selPolys = null;
  twVib(8);
  const nx = twNext(st.tower, h.lv, h.i),
    S0 = twS0(st),
    S = S0.s0;
  twPrebuild(st, nx.nt, S, TWV.dpr, false, nx.slot);
  twPrebuild(st, nx.nt, S, TWV.dpr, false, null);
  twPrebuild(st, st.tower, S0.fit * 0.75, TWV.dpr, false, null, twFixN(st.tower.length, h.lv));
  return true;
}
function twBind(cv) {
  cv.addEventListener('pointerdown', e => {
    const st = ui.g.tw,
      g = cur();
    if (!st || !g || g.id !== st.id || st.ptr) return;
    e.preventDefault();
    TWV.rect = cv.getBoundingClientRect();
    const p = twPt(e);
    st.ptr = {
      id: e.pointerId,
      x0: p.x,
      y0: p.y,
      lx: p.x,
      ly: p.y,
      moved: false,
      mode: null,
      pan0: st.pan || 0,
      e0: st.e,
      lastT: e.timeStamp || performance.now(),
    };
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (e) {
      report(e);
    }
    drag = { tw: 1 };
    const had = st.sel ? st.sel.lv + ',' + st.sel.i : '',
      picked = twDown(st, g, p);
    if (st.phase === 'sel' && st.sel) st.ptr.cand = true;
    st.ptr.picked = picked;
    st.ptr.newPick = picked && had !== st.sel.lv + ',' + st.sel.i;
    st.dirty = 2;
  });
  cv.addEventListener('pointermove', e => {
    const st = ui.g.tw,
      g = cur(),
      P = st && st.ptr;
    if (!P || !g || (P.id != null && e.pointerId !== P.id)) return;
    e.preventDefault();
    const p = twPt(e),
      dx = p.x - P.x0,
      dy = p.y - P.y0;
    P.lx = p.x;
    P.ly = p.y;
    if (!P.moved && Math.hypot(dx, dy) > 6) {
      P.moved = true;
      /*
       * forgiving pull: once a block is picked, any drag roughly along its arrows (within ~45
       * degrees, from anywhere on screen) slides it
       */
      if (P.cand && st.selU) {
        const u = st.selU,
          ul = Math.hypot(u[0], u[1]),
          cs = (dx * u[0] + dy * u[1]) / ul / Math.hypot(dx, dy);
        P.mode = cs > 0.7 ? 'pull' : 'pan';
      }
      if (!P.mode) P.mode = 'pan';
      if (P.mode === 'pan' && P.newPick && st.phase === 'sel') {
        st.sel = null;
        st.phase = 'idle';
        st.e = 0;
        st.et = 0;
      }
    }
    if (!P.moved) return;
    if (P.mode === 'pull' && st.phase === 'sel' && st.selU) {
      const u = st.selU,
        ul = Math.hypot(u[0], u[1]),
        L = 2.2 * (st.selS || 46),
        ne = Math.max(0, Math.min(1, P.e0 + (dx * u[0] + dy * u[1]) / ul / L));
      if (Math.floor(ne * 8) !== Math.floor(st.et * 8)) twVib(4);
      st.et = ne;
      if (ne > 0.35 && !twDragged()) twLS('gn2-tw-drag', '1');
      st.dirty = 2;
    } else if (
      P.mode === 'pan' &&
      st.cam.mode === 'def' &&
      (st.phase === 'idle' || st.phase === 'sel' || st.phase === 'fallen')
    ) {
      st.pan = Math.max(0, Math.min(st.panMax || 0, P.pan0 + dy));
      st.dirty = 2;
    }
  });
  /*
   * release or cancel: the pull finishes from the last point (out past halfway, else back in); a
   * plain tap on empty space clears the pick
   */
  const up = e => {
    const st = ui.g.tw,
      g = cur(),
      P = st && st.ptr;
    if (!P || (P.id != null && e.pointerId !== P.id)) return;
    st.ptr = null;
    if (drag && drag.tw) drag = null;
    st.dirty = 2;
    if (!g || g.id !== st.id) return;
    if (P.mode === 'pull' && st.phase === 'sel' && st.sel && g.turn === me && g.status === 'active') {
      twAuto(st, st.et >= 0.5 ? 1 : 0);
      return;
    }
    if (P.moved || e.type !== 'pointerup') return;
    if (st.phase === 'place' && !st.remote) {
      twSnap(st);
      return;
    }
    if (P.bad) {
      twVib(20);
      toast(P.bad);
      return;
    }
    if (!P.picked && st.sel && st.phase === 'sel' && !st.remote) {
      st.sel = null;
      st.phase = 'idle';
      st.e = 0;
      st.et = 0;
    }
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('lostpointercapture', e => {
    const st = ui.g.tw;
    if (st && st.ptr && st.ptr.id === e.pointerId) up(e);
  });
}
function twLoop() {
  const V = TWV,
    g = cur(),
    st = ui.g.tw;
  if (!V.el || !V.el.isConnected || !g || g.type !== 'tower' || !st || st.id !== g.id) {
    V.run = false;
    return;
  }
  const tn = performance.now(),
    busy =
      (st.phase !== 'idle' && st.phase !== 'fallen') ||
      st.dirty > 0 ||
      st.cam.from ||
      st.ptr ||
      st.sway ||
      (st.sentT && tn - st.sentT < 900);
  if (busy) {
    if (st.dirty > 0) st.dirty--;
    const t0 = performance.now();
    try {
      twFrame(st, g);
    } catch (err) {
      console.error(err);
    }
    const ft = performance.now() - t0;
    (V.ft || (V.ft = [])).push(ft);
    if (V.ft.length > 900) V.ft.shift();
    V.lastFt = ft;
  } else {
    st.lt = tn;
    V.lastFt = 0;
  }
  try {
    twJobs(st, Math.max(1.5, 7 - (V.lastFt || 0)));
  } catch (err) {
    console.error(err);
  }
  requestAnimationFrame(twLoop);
}
function twMount(g) {
  const host = document.getElementById('tw-stage');
  if (!host) return;
  const st = twState(g),
    V = TWV;
  const wrap = host.closest('.wrap'),
    h0 = host.getBoundingClientRect().height,
    bot = wrap ? wrap.getBoundingClientRect().bottom + scrollY : document.documentElement.scrollHeight;
  const h = Math.max(200, Math.floor(h0 + (innerHeight - bot) - 1));
  host.style.height = h + 'px';
  if (!V.el) {
    V.el = document.createElement('canvas');
    V.el.className = 'twcv';
    V.el.setAttribute('aria-label', 'Block tower');
    V.ctx = V.el.getContext('2d');
    twBind(V.el);
  }
  if (V.el.parentNode !== host) host.insertBefore(V.el, host.firstChild);
  V.rect = null;
  const W = host.clientWidth,
    dpr = Math.min(2, window.devicePixelRatio || 1);
  if (V.W !== W || V.H !== h || V.dpr !== dpr) {
    V.W = W;
    V.H = h;
    V.dpr = dpr;
    V.el.width = Math.round(W * dpr);
    V.el.height = Math.round(h * dpr);
    V.comps = null;
    V.jobs = null;
  }
  twSync(st, g);
  st.dirty = 3;
  if (!V.run) {
    V.run = true;
    requestAnimationFrame(twLoop);
  }
}
/* Jenga: both players on screen, how wobbly the tower is, and a word when a block comes out. */
const wk89N = p => (p === me ? 'You' : String(nameOf(p)).replace(/^Bot (?=\S)/, ''));
function wk89W(st) {
  const t = st.tower,
    top = Math.max(1, twTop(t));
  let gaps = 0;
  for (let k = 0; k < top; k++) if (t[k] !== '111') gaps++;
  return Math.max(
    0,
    Math.min(
      1,
      (0.45 * gaps) / top + 0.2 * Math.min(1, Math.max(0, t.length - 18) / 10) + 0.35 * Math.min(1, st.moves / 22),
    ),
  );
}
function wk89Hud(g, st) {
  st = st || { tower: g.tower, moves: g.moves, phase: 'idle' };
  const done = g.status === 'done' || st.status === 'done',
    turn = st.remote ? other(me) : g.turn,
    w = wk89W(st),
    n = (st.next ? st.next.nt : st.tower).length;
  const plate = p => {
    const on = !done && turn === p;
    return `<div class="jenga-p ${p}${on ? ' on' : ''}" style="--pc:${PCOL[p]}"><span class="jenga-f">${ava(p)}</span><span class="jenga-n"><b>${esc(wk89N(p))}</b><i>${done ? (g.winner === p ? 'Winner' : g.winner ? 'Next time' : '') : on ? (p === me ? 'Your turn' : 'Pulling') : 'Waiting'}</i></span></div>`;
  };
  return `<div class="jenga-turn${st.phase === 'collapse' ? ' fall' : ''}"><div class="jenga-r">${plate(me)}<div class="jenga-c"><b>${n}</b><i>layers</i></div>${plate(other(me))}</div><div class="jenga-w"${done ? ' hidden' : ''} role="img" aria-label="Tower: ${w < 0.34 ? 'steady' : w < 0.67 ? 'wobbly' : 'very wobbly'}"><span>${w < 0.34 ? 'Steady' : w < 0.67 ? 'Wobbly' : 'Very wobbly'}</span><u><s style="transform:scaleX(${(0.06 + 0.94 * w).toFixed(3)});background:${w < 0.34 ? '#2FBF71' : w < 0.67 ? '#FF9F43' : '#F0436A'}"></s></u></div></div>`;
}
function wk89Pop(t, k) {
  try {
    document.querySelectorAll('.jenga-pop').forEach(e => e.remove());
    const h = document.getElementById('tw-stage');
    if (!h) return;
    const r = h.getBoundingClientRect(),
      e = document.createElement('div');
    e.className = 'jenga-pop ' + (k || '');
    e.setAttribute('aria-hidden', 'true');
    e.textContent = t;
    e.style.top = Math.round(r.top + (k === 'fall' ? r.height * 0.14 : Math.min(r.height * 0.3, 230))) + 'px';
    document.body.appendChild(e);
    setTimeout(() => e.remove(), 1500);
  } catch (e) {
    report(e);
  }
}
{
  const c0 = twCommit;
  twCommit = function (st) {
    const was = st.remote,
      r = st.r89 || 0;
    c0.apply(this, arguments);
    if (!was) {
      wk89Pop(r >= 0.4 ? 'Phew!' : ['Smooth!', 'Nice pull!', 'Steady hands!'][st.moves % 3], r >= 0.4 ? 'risk' : 'ok');
      try {
        gnFx('pop', { vol: 0.55 });
      } catch (e) {
        report(e);
      }
    }
  };
  const o0 = twOut;
  twOut = function (st) {
    st.r89 = (st.sel && st.sel.r) || 0;
    o0.apply(this, arguments);
  };
  const s0 = twSnap;
  twSnap = function (st) {
    s0.apply(this, arguments);

    let rm = false;
    try {
      rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    } catch (e) {
      report(e);
    }
    if (!rm) twSwayStart(st, Math.min(1, wk89W(st) * 1.1));
  };
  const f0 = twFall;
  twFall = function (st) {
    f0.apply(this, arguments);

    window.tiltSpinGame = st && st.id;
    try {
      document.querySelectorAll('.jenga-turn').forEach(e => e.classList.add('fall'));
      gnFx('clunk', { vol: 0.9 });
      setTimeout(() => gnFx('clunk', { vol: 0.7, pitch: 0.8 }), 260);
      setTimeout(() => gnFx('clunk', { vol: 0.5, pitch: 1.2 }), 520);
    } catch (e) {
      report(e);
    }
    wk89Pop('Timber!', 'fall');
  };
}
/* the winner card waits until the blocks have landed */
setTimeout(() => {
  try {
    GNR.hold('tower', g => {
      const st = ui.g.tw;
      if (!st || st.id !== g.id || route.screen !== 'game' || route.id !== g.id) return false;
      if (st.phase === 'fallen') return !!st.ct0 && performance.now() - st.ct0 < 2300;
      return st.phase === 'collapse'
        ? performance.now() - st.ct0 < 3200
        : ['sel', 'auto', 'rpull', 'out', 'place', 'snap', 'check'].includes(st.phase);
    });
  } catch (e) {
    console.error('wk89', e);
  }
}, 0);
G.tower = {
  title: 'Jenga',
  blurb: 'Pull a block without toppling the tower.',
  modal() {
    return `<h2>New Jenga</h2><p class="sub">Drag blocks out. Topple the tower and you lose. You go first.</p>${startRow('tower')}`;
  },
  async start() {
    await create(base('tower', { tower: Array(18).fill('111'), moves: 0, turn: me, last: null }));
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `${g.tower.length} levels · ${g.moves} pulls`,
  view(g) {
    const st = ui.g.tw && ui.g.tw.id === g.id ? ui.g.tw : null,
      ph = st ? st.phase : 'idle',
      fallen = g.status === 'done',
      remote = !!(st && st.remote && ph !== 'idle'),
      my = g.status === 'active' && g.turn === me && !remote;
    let hint = '';
    if (fallen || window.tiltSpinGame === g.id) hint = '';
    else if (remote) hint = `${nameOf(other(me))} is pulling a block`;
    else if (my)
      hint =
        ph === 'sel' || ph === 'auto'
          ? 'Slide it out along the arrows'
          : ph === 'idle'
            ? 'Your turn: drag a block out'
            : '';
    else hint = `Waiting for ${nameOf(g.turn)} to pull`;
    TWV.hint = hint;
    const showPanel = fallen && (!st || st.panel);
    const panel = showPanel
      ? `<div class="panel twend"><div class="twcap ${g.winner === me ? 'win' : 'lose'}">${g.winner === me ? 'You won!' : nm(g.winner) + ' won'}</div><span class="lbl">The tower fell at</span><div class="twh"><b>${g.tower.length}</b><span>levels</span><em>${g.moves} clean pull${g.moves === 1 ? '' : 's'}</em></div><p class="sub">${g.last && g.last.by ? `${nm(g.last.by)} pulled the last block. ` : ''}${nm(g.winner)} wins.</p>${doneRow(g)}</div>`
      : '';
    return `${head('Jenga')}<div class="twstage" id="tw-stage">${wk89Hud(g, st)}${panel}</div>`;
  },
  after(g) {
    twMount(g);
  },
  async act(a, t, g) {
    if (a === 'tower-start') return this.start();
    if (!g) return;
    if (a === 'tower-again') return this.start();
  },
};
