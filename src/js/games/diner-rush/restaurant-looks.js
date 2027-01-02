/* Diner Rush: every restaurant has its own look */
/* chairs remember a color streak: x2, x3, x4 flags like the real game */
window.dinerColorStreakFlags = (ctx, state, layout) => {
  const SP = [
    [-16.5, -12],
    [16.5, -12],
    [-8.6, -23.5],
    [8.6, -23.5],
  ];
  state.tab.forEach((T, i) => {
    if (!T.cm) return;
    const [x, y] = layout.tab[i];
    T.cm.forEach((m, k) => {
      if (!(m > 1) || !T.sc[k]) return;
      const fx = x + SP[k][0] * (state._ts || 1),
        fy = y + SP[k][1] * (state._ts || 1);
      ctx.strokeStyle = '#2A2035';
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.moveTo(fx, fy + 3.4);
      ctx.lineTo(fx, fy - 2);
      ctx.stroke();
      ctx.fillStyle = CHEX[T.sc[k]];
      ctx.beginPath();
      ctx.roundRect(fx - (k % 2 ? 0 : 4.4), fy - 2.2, 4.4, 3.3, 0.5);
      ctx.fill();
      ctx.stroke();
      ctx.font = dnF(2.7, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.lineWidth = 0.5;
      ctx.strokeText('x' + m, fx + (k % 2 ? 2.2 : -2.2), fy - 0.5);
      ctx.fillText('x' + m, fx + (k % 2 ? 2.2 : -2.2), fy - 0.5);
    });
  });
};

const hostAt = (ctx, k, x, y, w, flip) => spr(ctx, 'dn_host_' + k, x, y, w, 0, flip);
/* level card with the host */
{
  const oc = drawDinerCard;
  window.dinerPlainCard = (ctx, state, W, t, hint, waiting) => {
    oc(ctx, state, W, t, hint, waiting);
    const settings = state.cfg || {},
      cardWidth = Math.min(W - 20, 132),
      ch = dinerCardHeight(settings),
      x0 = W / 2 - cardWidth / 2,
      y0 = (100 - ch) / 2;
    if ((window.GameArt || {}).dn_host_wave) hostAt(ctx, 'wave', x0 - 1, y0 + ch + 6, 25);
  };
}
/* end of shift: the guest check */
window.dinerGuestCheck = (ctx, state, width, t) => {
  const settings = state.cfg,
    stars = starsOf(settings, state.score),
    gameArt = window.GameArt || {};
  ctx.fillStyle = 'rgba(20,14,26,.62)';
  ctx.fillRect(-60, 0, width + 120, 100);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (!gameArt.dn_pad) {
    return dinerEnd(ctx, state, width, t);
  }
  const px = width / 2 + 8;
  spr(ctx, 'dn_pad', px, 97, 62);
  ctx.save();
  ctx.translate(px + 2.2, 55);
  ctx.rotate(-0.15);
  const ttl =
    stars === 3
      ? state.left
        ? 'THREE STARS!'
        : 'PERFECT SHIFT!'
      : stars
        ? 'LEVEL COMPLETE!'
        : state.score >= ((state.cfg && state.cfg.goal) || 0) * 0.75
          ? 'SO CLOSE!'
          : 'SHIFT OVER';
  ctx.font = dnF(2.4, 900);
  ctx.fillStyle = '#7A7688';
  ctx.fillText('THANK YOU', 0, -24.5);
  let fs = 4.6;
  ctx.font = dnF(fs, 900);
  const textWidth = ctx.measureText(ttl).width;
  if (textWidth > 31) {
    fs *= 31 / textWidth;
    ctx.font = dnF(fs, 900);
  }
  ctx.fillStyle = stars ? '#1F8A3B' : HUD_THEME.red;
  ctx.fillText(ttl, 0, -18.5);
  for (let k = 0; k < 3; k++)
    star5(ctx, (k - 1) * 9.5, -9.5, 4, k < stars ? HUD_THEME.gold : '#E6E0D0', HUD_THEME.ink, 0.45);
  ctx.font = dnF(6.4, 900);
  ctx.fillStyle = HUD_THEME.ink;
  ctx.fillText(state.score.toLocaleString(), 0, 1.5);
  ctx.font = dnF(2.5, 900);
  ctx.fillStyle = '#4A4658';
  ctx.textAlign = 'left';
  ctx.fillText('Served', -14.5, 10.5);
  ctx.fillText('Walked out', -14.5, 16.5);
  ctx.textAlign = 'right';
  ctx.fillText(String(state.served || 0), 14.5, 10.5);
  ctx.fillStyle = state.left ? HUD_THEME.red : '#1F8A3B';
  ctx.fillText(String(state.left || 0), 14.5, 16.5);
  ctx.textAlign = 'center';
  ctx.font = dnF(2.1, 900);
  ctx.fillStyle = '#7A7688';
  ctx.fillText('Tap to continue', 0, 24);
  ctx.restore();
  if (stars === 3) spr(ctx, 'dn_ribbon', px + 25, 30, 15);
  hostAt(ctx, stars ? 'cash' : 'worry', px - 44, 98, stars ? 34 : 27);
};
/* result screen and home card get her too */
{
  addStep(dinerMenu, 'result', next => {
    const R = dinerUi.res,
      gameArt = window.GameArt || {},
      k = R.st === 3 ? 'dn_host_cash' : R.st ? 'dn_host_thumb' : 'dn_host_worry';
    let h = next();
    if (gameArt[k])
      h = h.replace(
        '<h3 ',
        `<img src="${gameArt[k]}" alt="" style="height:96px;display:block;margin:2px auto -2px"><h3 `,
      );
    if (R.st === 3 && gameArt.dn_ribbon)
      h = h.replace(
        '<h3 ',
        `<img src="${gameArt.dn_ribbon}" alt="" style="position:absolute;right:14px;top:58px;height:64px;transform:rotate(10deg)"><h3 `,
      );
    return `<div style="position:relative;width:100%;display:flex;flex-direction:column;align-items:center">${h}</div>`;
  });

  addStep(dinerMenu, 'homeCard', (next, scored) => {
    const gameArt = window.GameArt || {};
    return (
      (gameArt.dn_host_wave
        ? `<img src="${gameArt.dn_host_wave}" alt="" style="height:110px;display:block;margin:-6px auto 0">`
        : '') + next(scored)
    );
  });
}
