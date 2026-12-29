/* shared art for arcade games */

const arcMe = (ctx, x, y, w, mood) => {
  const im = snowballKidPicture(me, mood || 'happy');
  if (im) {
    const h = (w * im._h) / 200;
    ctx.drawImage(im, x - w / 2, y - h, w, h);
  } else {
    ctx.fillStyle = PLAYER_COLORS[me];
    ctx.beginPath();
    ctx.arc(x, y - w * 0.6, w * 0.4, 0, 7);
    ctx.fill();
  }
};
const arcadeText = (ctx, t, x, y, f, col, al) => {
  ctx.font = golfFont(f, 900);
  ctx.textAlign = al || 'center';
  ctx.textBaseline = 'middle';
  const lineJoin = ctx.lineJoin,
    dk =
      /^#[0-9a-f]{6}$/i.test(col || '') &&
      parseInt(col.slice(1, 3), 16) * 0.3 + parseInt(col.slice(3, 5), 16) * 0.6 + parseInt(col.slice(5), 16) * 0.1 <
        120;
  ctx.lineJoin = 'round';
  ctx.lineWidth = f * 0.2;
  ctx.strokeStyle = dk ? 'rgba(255,255,255,.8)' : 'rgba(42,45,58,.75)';
  ctx.strokeText(t, x, y);
  ctx.lineJoin = lineJoin;
  ctx.fillStyle = col || '#fff';
  ctx.fillText(t, x, y);
};
const arcadeIcon = (bg, inner) =>
  `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="${bg}"/>${inner}</svg>`;
