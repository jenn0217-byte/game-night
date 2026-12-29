/* Bowling: the balls */
let BWBALL = {};
function bowlBallSprite(col0, refl) {
  const key = col0 + (refl ? 'r' : '');
  if (BWBALL[key]) return BWBALL[key];
  const N = 144,
    cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const R = N / 2,
    x = R,
    y = R,
    r = R - 1;
  if (String(col0).startsWith('3d|')) {
    // itemPictures real 3D ball
    const q = String(col0).split('|'),
      im = window.itemPicture && itemPicture(q[1], q[2], q[3], itemSpin.bowl);
    if (!im) return bowlBallSprite(q[2] + '|' + q[1].slice(3), refl);
    const s = N * 1.1;
    c.drawImage(im, (N - s) / 2, (N - s) / 2, s, s);
    if (refl) {
      const cv2 = document.createElement('canvas');
      cv2.width = cv2.height = N;
      const c2 = cv2.getContext('2d');
      if (c2) {
        c2.globalAlpha = 0.3;
        c2.translate(0, N);
        c2.scale(1, -1);
        c2.drawImage(cv, 0, 0);
      }
      BWBALL[key] = cv2;
      return cv2;
    }
    BWBALL[key] = cv;
    return cv;
  }
  const [col, dz] = String(col0).split('|');
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.clip();
  c.fillStyle = col;
  c.fillRect(0, 0, N, N);
  if (dz) bowlDesign(c, dz, col, x, y, r, N);
  else {
    c.globalAlpha = 0.35;
    c.strokeStyle = '#fff';
    c.lineWidth = r * 0.18;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(x + r * Math.cos(i * 2.1) * 0.5, y + r * Math.sin(i * 2.1) * 0.5, r * (0.5 + i * 0.15), i, i + 1.6);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  c.fillStyle = 'rgba(8,8,12,.85)';
  [
    [-0.28, -0.25],
    [0.27, -0.28],
    [0, 0.2],
  ].forEach(([dx, dy]) => {
    c.beginPath();
    c.arc(x + dx * r, y + dy * r, r * 0.13, 0, 7);
    c.fill();
  });
  const sh = c.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.05, x, y, r);
  sh.addColorStop(0, 'rgba(255,255,255,.75)');
  sh.addColorStop(0.25, 'rgba(255,255,255,.12)');
  sh.addColorStop(0.75, 'rgba(0,0,0,.18)');
  sh.addColorStop(1, 'rgba(0,0,0,.6)');
  c.fillStyle = sh;
  c.fillRect(0, 0, N, N);
  c.restore();
  if (refl) {
    const cv2 = document.createElement('canvas');
    cv2.width = cv2.height = N;
    const c2 = cv2.getContext('2d');
    if (c2) {
      c2.globalAlpha = 0.3;
      c2.translate(0, N);
      c2.scale(1, -1);
      c2.drawImage(cv, 0, 0);
    }
    BWBALL[key] = cv2;
    return cv2;
  }
  BWBALL[key] = cv;
  return cv;
}
/* shop ball designs, always in the bowler's colour so you can tell whose ball it is */
function bowlDesign(c, dz, col, x, y, r, N) {
  let k = 7;
  const rnd = () => {
    k = (k * 16807) % 2147483647;
    return k / 2147483647;
  };
  if (dz === 'galaxy') {
    const g = c.createRadialGradient(x + r * 0.2, y + r * 0.1, r * 0.1, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(0.55, '#2B1A6B');
    g.addColorStop(1, '#0E0A2A');
    c.fillStyle = g;
    c.fillRect(0, 0, N, N);
    c.globalAlpha = 0.55;
    c.strokeStyle = col;
    c.lineWidth = r * 0.12;
    c.beginPath();
    c.arc(x, y, r * 0.55, 0.4, 3.6);
    c.stroke();
    c.globalAlpha = 1;
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 5 ? '#fff' : '#FFE27A';
      c.beginPath();
      c.arc(rnd() * N, rnd() * N, 0.6 + rnd() * 1.8, 0, 7);
      c.fill();
    }
  } else if (dz === 'disco') {
    const s = N / 9;
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++) {
        const v = rnd();
        c.fillStyle = v < 0.25 ? '#fff' : v < 0.6 ? col : v < 0.85 ? '#C9CED8' : '#8A90A6';
        c.fillRect(i * s + 0.8, j * s + 0.8, s - 1.6, s - 1.6);
      }
  } else if (dz === 'candy') {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, N, N);
    c.save();
    c.translate(x, y);
    c.rotate(-0.7);
    c.fillStyle = col;
    for (let i = -6; i < 6; i++) c.fillRect(i * r * 0.36, -N, r * 0.18, 2 * N);
    c.restore();
  } else if (dz === 'beach') {
    const cs = [col, '#fff', '#FFC93C', '#fff', '#3DC8FF', '#fff'];
    for (let i = 0; i < 6; i++) {
      c.fillStyle = cs[i];
      c.beginPath();
      c.moveTo(x, y);
      c.arc(x, y, r + 2, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3);
      c.fill();
    }
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x, y, r * 0.16, 0, 7);
    c.fill();
  } else if (dz === 'snow') {
    c.strokeStyle = '#fff';
    c.lineWidth = 2.4;
    c.lineCap = 'round';
    [
      [0.35, 0.32, 0.22],
      [0.72, 0.3, 0.16],
      [0.3, 0.72, 0.16],
      [0.7, 0.7, 0.22],
      [0.52, 0.5, 0.1],
    ].forEach(([u, v, s]) => {
      const cx = u * N,
        cy = v * N,
        q = (s * N) / 2;
      for (let a = 0; a < 3; a++) {
        const t = (a * Math.PI) / 3;
        c.beginPath();
        c.moveTo(cx - q * Math.cos(t), cy - q * Math.sin(t));
        c.lineTo(cx + q * Math.cos(t), cy + q * Math.sin(t));
        c.stroke();
      }
    });
  } else if (dz === 'gold') {
    const g = c.createLinearGradient(0, 0, N, N);
    g.addColorStop(0, '#FFF3B0');
    g.addColorStop(0.45, '#FFC93C');
    g.addColorStop(1, '#B07A00');
    c.fillStyle = g;
    c.fillRect(0, 0, N, N);
    c.globalAlpha = 0.8;
    c.strokeStyle = col;
    c.lineWidth = r * 0.16;
    c.beginPath();
    c.arc(x, y, r * 0.8, 2.2, 4.2);
    c.stroke();
    c.globalAlpha = 1;
  }
}
function bowlBallS(c, x, y, r, col, rot) {
  c.save();
  c.translate(x, y);
  c.rotate(rot || 0);
  c.drawImage(bowlBallSprite(col), -r, -r, 2 * r, 2 * r);
  c.rotate(-(rot || 0));
  c.fillStyle = 'rgba(255,255,255,.8)';
  c.beginPath();
  c.ellipse(-r * 0.38, -r * 0.48, r * 0.28, r * 0.15, -0.6, 0, 7);
  c.fill();
  c.restore();
}
const bwVH = () => {
  let h = window.innerHeight || 0;
  try {
    if (window.visualViewport && visualViewport.height)
      h = h ? Math.min(h, visualViewport.height) : visualViewport.height;
  } catch (e) {
    report(e);
  }
  return h || 600;
};
function bowlFit(g) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap'),
    spec = G.bowl.cv;
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  host.style.width = '';
  host.style.marginInline = '';
  const w = host.clientWidth || 340,
    stage = host.closest('.cpstage');
  const pad =
    (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
    (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
  if (stage) stage.style.marginBottom = -pad + 'px';
  const avail = bwVH() - host.getBoundingClientRect().top,
    H = Math.max(110, Math.min(230, Math.floor((avail / w) * 100 * 4) / 4));
  const b = document.querySelector('.bwmenu'),
    s = w / 100;
  if (b) {
    const d = Math.round(11 * s);
    b.style.width = b.style.height = d + 'px';
    b.style.left = Math.round((7.1 - 5.5) * s) + 'px';
    b.style.top = 'auto';
    b.style.bottom = Math.round((9.3 - 5.5) * s + pad) + 'px';
  }
  if (Math.abs(H - spec.H) > 0.3) {
    spec.H = H;
    BW.H = H;
    host.style.aspectRatio = `100 / ${H}`;
    if (CV.cur) {
      CV.cur.st.bg = null;
      cvMount(g, spec);
    }
  }
}
/* system font */
const bwFont = px => `800 ${px}px -apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif`;
function bwBoxText(c, txt, cx, cy, w, maxW, col) {
  let f = 3.7;
  c.font = bwFont(f);
  const m = c.measureText(txt).width;
  if (m > maxW) {
    f *= maxW / m;
    c.font = bwFont(f);
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = col;
  c.fillText(txt, cx, cy + 0.15);
}
