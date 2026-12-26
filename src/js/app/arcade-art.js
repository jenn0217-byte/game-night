/* shared art for arcade games */
const arcBg = (c, H, a, b) => {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(0, 0, 100, H);
};
const arcMe = (c, x, y, w, mood) => {
  const im = sfImgBB(me, mood || 'happy');
  if (im) {
    const h = (w * im._h) / 200;
    c.drawImage(im, x - w / 2, y - h, w, h);
  } else {
    c.fillStyle = PCOL[me];
    c.beginPath();
    c.arc(x, y - w * 0.6, w * 0.4, 0, 7);
    c.fill();
  }
};
const arcTxt = (c, t, x, y, f, col, al) => {
  c.font = mgFont(f, 900);
  c.textAlign = al || 'center';
  c.textBaseline = 'middle';
  const j4 = c.lineJoin,
    dk =
      /^#[0-9a-f]{6}$/i.test(col || '') &&
      parseInt(col.slice(1, 3), 16) * 0.3 + parseInt(col.slice(3, 5), 16) * 0.6 + parseInt(col.slice(5), 16) * 0.1 <
        120;
  c.lineJoin = 'round';
  c.lineWidth = f * 0.2;
  c.strokeStyle = dk ? 'rgba(255,255,255,.8)' : 'rgba(42,45,58,.75)';
  c.strokeText(t, x, y);
  c.lineJoin = j4;
  c.fillStyle = col || '#fff';
  c.fillText(t, x, y);
};
const arcIco = (bg, inner) =>
  `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="${bg}"/>${inner}</svg>`;
