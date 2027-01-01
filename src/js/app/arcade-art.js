/* shared art for arcade games */

const HAS_KEYS = matchMedia('(hover: hover) and (pointer: fine)').matches;
/* what a hint in the picture says: for a finger, or for a mouse and a keyboard */
const handWords = (finger, keys) => (HAS_KEYS ? keys : finger);

/* somebody whose picture is still being drawn: a small figure in their color, never an empty spot */
const arcadeStandIn = (ctx, x, y, tall, col) => {
  const shape = (fill, build) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    build();
    ctx.fill();
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(tall / 10, tall / 10);
  shape('#3E4A6B', () => ctx.roundRect(-1.5, -2.6, 3, 2.8, 0.7));
  shape(col, () => ctx.roundRect(-2, -5.6, 4, 3.7, 1.3));
  shape('#F1C9A5', () => ctx.arc(0, -7.3, 2.3, 0, 7));
  shape(col, () => {
    ctx.arc(0, -7.6, 2.45, Math.PI, 0);
    ctx.closePath();
  });
  ctx.restore();
};
/* the same at a large size: a soft figure of light, standing on (0, 0) */
const softFigure = (ctx, tall) => {
  const figure = new Path2D(
    'M100 140c34 0 46 26 46 62 0 14-18 14-20 2v98c0 14-23 14-24 0v-52h-4v52c-1 14-24 14-24 0v-98c-2 12-20 12-20-2 0-36 12-62 46-62z',
  );
  figure.arc(100, 99, 46, 0, 7);
  ctx.save();
  ctx.globalAlpha *= 0.3;
  ctx.scale(tall / 251, tall / 251);
  ctx.translate(-100, -304);
  ctx.fillStyle = '#fff';
  ctx.fill(figure);
  ctx.restore();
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
