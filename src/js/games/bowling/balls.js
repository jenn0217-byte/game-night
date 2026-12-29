/* Bowling: the balls */
let bowlingBallSprites = {};
function bowlBallSprite(col0, refl) {
  const key = col0 + (refl ? 'r' : '');
  if (bowlingBallSprites[key]) return bowlingBallSprites[key];
  const size = 144,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const half = size / 2,
    x = half,
    y = half,
    r = half - 1;
  if (String(col0).startsWith('3d|')) {
    // itemPictures real 3D ball
    const parts = String(col0).split('|'),
      im = window.itemPicture && itemPicture(parts[1], parts[2], parts[3], itemSpin.bowl);
    if (!im) return bowlBallSprite(parts[2] + '|' + parts[1].slice(3), refl);
    const s = size * 1.1;
    ctx.drawImage(im, (size - s) / 2, (size - s) / 2, s, s);
    if (refl) {
      const cv2 = document.createElement('canvas');
      cv2.width = cv2.height = size;
      const ctx = cv2.getContext('2d');
      if (ctx) {
        ctx.globalAlpha = 0.3;
        ctx.translate(0, size);
        ctx.scale(1, -1);
        ctx.drawImage(canvas, 0, 0);
      }
      bowlingBallSprites[key] = cv2;
      return cv2;
    }
    bowlingBallSprites[key] = canvas;
    return canvas;
  }
  const [col, dz] = String(col0).split('|');
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.clip();
  ctx.fillStyle = col;
  ctx.fillRect(0, 0, size, size);
  if (dz) bowlDesign(ctx, dz, col, x, y, r, size);
  else {
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = r * 0.18;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x + r * Math.cos(i * 2.1) * 0.5, y + r * Math.sin(i * 2.1) * 0.5, r * (0.5 + i * 0.15), i, i + 1.6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = 'rgba(8,8,12,.85)';
  [
    [-0.28, -0.25],
    [0.27, -0.28],
    [0, 0.2],
  ].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, r * 0.13, 0, 7);
    ctx.fill();
  });
  const gradient = ctx.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.05, x, y, r);
  gradient.addColorStop(0, 'rgba(255,255,255,.75)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,.12)');
  gradient.addColorStop(0.75, 'rgba(0,0,0,.18)');
  gradient.addColorStop(1, 'rgba(0,0,0,.6)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();
  if (refl) {
    const cv2 = document.createElement('canvas');
    cv2.width = cv2.height = size;
    const ctx = cv2.getContext('2d');
    if (ctx) {
      ctx.globalAlpha = 0.3;
      ctx.translate(0, size);
      ctx.scale(1, -1);
      ctx.drawImage(canvas, 0, 0);
    }
    bowlingBallSprites[key] = cv2;
    return cv2;
  }
  bowlingBallSprites[key] = canvas;
  return canvas;
}
/* shop ball designs, always in the bowler's colour so you can tell whose ball it is */
function bowlDesign(ctx, dz, col, x, y, r, size) {
  let k = 7;
  const randomInt = () => {
    k = (k * 16807) % 2147483647;
    return k / 2147483647;
  };
  if (dz === 'galaxy') {
    const gradient = ctx.createRadialGradient(x + r * 0.2, y + r * 0.1, r * 0.1, x, y, r);
    gradient.addColorStop(0, col);
    gradient.addColorStop(0.55, '#2B1A6B');
    gradient.addColorStop(1, '#0E0A2A');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = col;
    ctx.lineWidth = r * 0.12;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.55, 0.4, 3.6);
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 5 ? '#fff' : '#FFE27A';
      ctx.beginPath();
      ctx.arc(randomInt() * size, randomInt() * size, 0.6 + randomInt() * 1.8, 0, 7);
      ctx.fill();
    }
  } else if (dz === 'disco') {
    const s = size / 9;
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++) {
        const v = randomInt();
        ctx.fillStyle = v < 0.25 ? '#fff' : v < 0.6 ? col : v < 0.85 ? '#C9CED8' : '#8A90A6';
        ctx.fillRect(i * s + 0.8, j * s + 0.8, s - 1.6, s - 1.6);
      }
  } else if (dz === 'candy') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, size, size);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.7);
    ctx.fillStyle = col;
    for (let i = -6; i < 6; i++) ctx.fillRect(i * r * 0.36, -size, r * 0.18, 2 * size);
    ctx.restore();
  } else if (dz === 'beach') {
    const cs = [col, '#fff', '#FFC93C', '#fff', '#3DC8FF', '#fff'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = cs[i];
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r + 2, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.16, 0, 7);
    ctx.fill();
  } else if (dz === 'snow') {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    [
      [0.35, 0.32, 0.22],
      [0.72, 0.3, 0.16],
      [0.3, 0.72, 0.16],
      [0.7, 0.7, 0.22],
      [0.52, 0.5, 0.1],
    ].forEach(([u, v, s]) => {
      const cx = u * size,
        cy = v * size,
        q = (s * size) / 2;
      for (let a = 0; a < 3; a++) {
        const t = (a * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(cx - q * Math.cos(t), cy - q * Math.sin(t));
        ctx.lineTo(cx + q * Math.cos(t), cy + q * Math.sin(t));
        ctx.stroke();
      }
    });
  } else if (dz === 'gold') {
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#FFF3B0');
    gradient.addColorStop(0.45, '#FFC93C');
    gradient.addColorStop(1, '#B07A00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = col;
    ctx.lineWidth = r * 0.16;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.8, 2.2, 4.2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
function drawBowlBall(ctx, x, y, ballRadius, col, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot || 0);
  ctx.drawImage(bowlBallSprite(col), -ballRadius, -ballRadius, 2 * ballRadius, 2 * ballRadius);
  ctx.rotate(-(rot || 0));
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  ctx.beginPath();
  ctx.ellipse(-ballRadius * 0.38, -ballRadius * 0.48, ballRadius * 0.28, ballRadius * 0.15, -0.6, 0, 7);
  ctx.fill();
  ctx.restore();
}
const bowlingViewHeight = () => {
  let height = window.innerHeight || 0;
  attempt(() => {
    if (window.visualViewport && visualViewport.height)
      height = height ? Math.min(height, visualViewport.height) : visualViewport.height;
  });
  return height || 600;
};
function bowlFit(game) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap'),
    spec = G.bowl.cv;
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  host.style.width = '';
  host.style.marginInline = '';
  const width = host.clientWidth || 340,
    stage = host.closest('.cpstage');
  const pad =
    (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
    (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
  if (stage) stage.style.marginBottom = -pad + 'px';
  const avail = bowlingViewHeight() - host.getBoundingClientRect().top,
    H = Math.max(110, Math.min(230, Math.floor((avail / width) * 100 * 4) / 4));
  const element = document.querySelector('.bwmenu'),
    s = width / 100;
  if (element) {
    const d = Math.round(11 * s);
    element.style.width = element.style.height = d + 'px';
    element.style.left = Math.round((7.1 - 5.5) * s) + 'px';
    element.style.top = 'auto';
    element.style.bottom = Math.round((9.3 - 5.5) * s + pad) + 'px';
  }
  if (Math.abs(H - spec.H) > 0.3) {
    spec.H = H;
    bowlingLane.H = H;
    host.style.aspectRatio = `100 / ${H}`;
    if (canvasGame.cur) {
      canvasGame.cur.st.bg = null;
      mountCanvas(game, spec);
    }
  }
}
/* system font */
const bowlingFont = px =>
  `800 ${px}px -apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif`;
function bowlingBoxText(ctx, txt, cx, cy, w, maxW, col) {
  let f = 3.7;
  ctx.font = bowlingFont(f);
  const width = ctx.measureText(txt).width;
  if (width > maxW) {
    f *= maxW / width;
    ctx.font = bowlingFont(f);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = col;
  ctx.fillText(txt, cx, cy + 0.15);
}
