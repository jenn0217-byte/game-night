/* Diner Rush: every restaurant has its own look */
/* Diner Dash each restaurant gets its own look; chair color streak flags; closed sign */
const LOOK = [
  { tt: '#D99148', tf: '#B9722F' },
  { tt: '#DDB06A', tf: '#6FA35A', door: '#8A5A2E', door2: '#B07A45' },
  { tt: '#F4F8FB', tf: '#3E7BE0', door: '#1F4FA8', door2: '#3E7BE0' },
  { tt: '#FBF3E2', tf: '#D7262E', gingham: 1, door: '#2E6B34', door2: '#3F8F47' },
  { tt: '#EFE7FF', tf: '#2B2350', gold: 1, door: '#3A2A66', door2: '#5A3F99' },
];
window.dinerLook = state => LOOK[(state.cfg && state.cfg.r) || 0];
window.dinerCloth = (ctx, state, x, y) => {
  const K = dinerLook(state);
  if (K.gingham) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x - 12.5, y - 5.6, 25, 5, [0, 0, 1.6, 1.6]);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 2; j++) if ((i + j) % 2) ctx.fillRect(x - 12.5 + i * 2.5, y - 5.6 + j * 2.5, 2.5, 2.5);
    ctx.restore();
  }
  if (K.gold) {
    ctx.strokeStyle = '#E7B84B';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 1.4);
    ctx.lineTo(x + 12, y - 1.4);
    ctx.stroke();
  }
  if ((state.cfg && state.cfg.r) === 1) {
    ctx.strokeStyle = 'rgba(40,80,30,.5)';
    ctx.lineWidth = 0.35;
    for (let i = -11; i <= 11; i += 1.6) {
      ctx.beginPath();
      ctx.moveTo(x + i, y - 5.4);
      ctx.lineTo(x + i + 0.4, y - 0.9);
      ctx.stroke();
    }
  }
};
window.dinerDecor = (ctx, state, layout, width, floorY, t) => {
  const r = (state.cfg && state.cfg.r) || 0,
    wallLook = LOOK[r],
    dx = width * 0.135,
    px = state.cfg && state.cfg.ctr ? -99 : width * 0.255,
    OUTLINE_COLOR = '#2A2035';
  if (wallLook.door && window.dinerDoorDrawing !== 'live') {
    ctx.fillStyle = wallLook.door;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.roundRect(dx - 10, 1.5, 20, floorY - 13.5, [r === 4 ? 10 : 4, r === 4 ? 10 : 4, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = wallLook.door2;
    ctx.fillRect(dx - 8.5, r === 4 ? 5 : 3, 8, floorY - (r === 4 ? 17 : 15));
    ctx.fillRect(dx + 0.5, r === 4 ? 5 : 3, 8, floorY - (r === 4 ? 17 : 15));
    ctx.fillStyle = r === 4 ? '#FFE9A8' : '#BFE6F5';
    if (r === 2) {
      ctx.beginPath();
      ctx.arc(dx - 4.5, 7.6, 2.9, 0, 7);
      ctx.arc(dx + 4.5, 7.6, 2.9, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#F4F8FB';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.arc(dx - 4.5, 7.6, 2.9, 0, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dx + 4.5, 7.6, 2.9, 0, 7);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(dx - 7.3, 4.6, 5.6, 6, r === 3 ? [2.8, 2.8, 0, 0] : 1);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(dx + 1.7, 4.6, 5.6, 6, r === 3 ? [2.8, 2.8, 0, 0] : 1);
      ctx.fill();
    }
    ctx.fillStyle = '#F2C94C';
    ctx.fillRect(dx - 1.6, 11, 0.8, 2.4);
    ctx.fillRect(dx + 0.8, 11, 0.8, 2.4);
  }
  if (window.dinerDoorDrawing === 'st') ctx.globalAlpha = 0;
  const band = draw => {
    if (window.dinerDoorDrawing === 'live') return;
    const globalAlpha = ctx.globalAlpha;
    ctx.globalAlpha = 1;
    for (let x = 0; x < width; x += 6) draw(x);
    ctx.globalAlpha = globalAlpha;
  };
  if (r === 1) {
    ctx.fillStyle = '#C9A55A';
    band(x => {
      ctx.beginPath();
      ctx.moveTo(x, floorY - 15.5);
      ctx.lineTo(x + 3, floorY - 18.6);
      ctx.lineTo(x + 6, floorY - 15.5);
      ctx.fill();
    });
    ctx.fillStyle = '#6B4A2A';
    ctx.fillRect(px - 0.7, 36, 1.4, 16);
    ctx.fillStyle = '#8A5A2E';
    ctx.beginPath();
    ctx.roundRect(px - 2.2, 33.4, 4.4, 3.4, 1);
    ctx.fill();
    const f = 1 + 0.18 * Math.sin(t / 110);
    ctx.fillStyle = '#FF8A1F';
    ctx.beginPath();
    ctx.ellipse(px, 31.6, 1.9 * f, 3.2 * f, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#FFE14A';
    ctx.beginPath();
    ctx.ellipse(px, 32.2, 1 * f, 1.8 * f, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#2E9E5B';
    [
      [-1, 0],
      [1, 0],
    ].forEach(([sx]) => {
      ctx.beginPath();
      ctx.ellipse(px + sx * 4.2, 50.5, 4.4, 1.5, sx * 0.5, 0, 7);
      ctx.fill();
    });
  } else if (r === 2) {
    ctx.fillStyle = '#2E6FD0';
    band(x => {
      ctx.beginPath();
      ctx.arc(x + 3, floorY - 15.6, 3, 0, Math.PI);
      ctx.fill();
    });
    ctx.fillStyle = '#fff';
    band(x => {
      if ((x / 6) % 2 < 1) {
        ctx.beginPath();
        ctx.arc(x + 3, floorY - 15.6, 3, 0, Math.PI);
        ctx.fill();
      }
    });
    ctx.fillStyle = '#8A5A2E';
    ctx.fillRect(px - 0.8, 40, 1.6, 12);
    ctx.strokeStyle = '#E5322B';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(px, 36.5, 4, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.3;
    [0, 1, 2, 3].forEach(k => {
      ctx.beginPath();
      ctx.arc(px, 36.5, 4, (k * Math.PI) / 2 + 0.25, (k * Math.PI) / 2 + 0.75);
      ctx.stroke();
    });
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.arc(px, 36.5, 5.2, 0, 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, 36.5, 2.8, 0, 7);
    ctx.stroke();
  } else if (r === 3) {
    ctx.strokeStyle = '#2E8B3A';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 2) ctx.lineTo(x, floorY - 17 + Math.sin(x * 0.5) * 1.2);
    ctx.stroke();
    ctx.fillStyle = '#3FA34D';
    band(x => {
      ctx.beginPath();
      ctx.ellipse(x + 1.5, floorY - 17.6 + Math.sin((x + 1.5) * 0.5) * 1.2, 1.5, 0.8, 0.6, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x + 4.5, floorY - 16.2 + Math.sin((x + 4.5) * 0.5) * 1.2, 1.5, 0.8, -0.6, 0, 7);
      ctx.fill();
    });
    ctx.fillStyle = '#B5562B';
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.moveTo(px - 3.6, 46);
    ctx.lineTo(px + 3.6, 46);
    ctx.lineTo(px + 2.6, 52);
    ctx.lineTo(px - 2.6, 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6B4A2A';
    ctx.fillRect(px - 0.5, 39, 1, 7);
    ctx.fillStyle = '#2E8B3A';
    [
      [0, 35.5, 4.2],
      [-2.6, 38, 3],
      [2.6, 38, 3],
    ].forEach(([ox, oy, rr]) => {
      ctx.beginPath();
      ctx.arc(px + ox, oy, rr, 0, 7);
      ctx.fill();
    });
    ctx.fillStyle = '#E5322B';
    [
      [-1.5, 35],
      [1.8, 37],
      [-2.6, 38.6],
    ].forEach(([ox, oy]) => {
      ctx.beginPath();
      ctx.arc(px + ox, oy, 0.7, 0, 7);
      ctx.fill();
    });
  } else if (r === 4) {
    ctx.fillStyle = '#7A1F5C';
    band(x => {
      ctx.beginPath();
      ctx.moveTo(x, floorY - 15.5);
      ctx.quadraticCurveTo(x + 3, floorY - 20.5, x + 6, floorY - 15.5);
      ctx.fill();
    });
    ctx.fillStyle = '#E7B84B';
    band(x => {
      ctx.beginPath();
      ctx.arc(x, floorY - 15.6, 0.7, 0, 7);
      ctx.fill();
    });
    const gradient = ctx.createRadialGradient(px, 34, 0, px, 34, 11);
    gradient.addColorStop(0, 'rgba(255,225,150,' + (0.5 + 0.08 * Math.sin(t / 400)) + ')');
    gradient.addColorStop(1, 'rgba(255,225,150,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(px - 11, 23, 22, 22);
    ctx.fillStyle = '#E7B84B';
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 0.35;
    ctx.fillRect(px - 0.5, 36, 1, 15);
    ctx.beginPath();
    ctx.ellipse(px, 51.5, 3, 1, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF3CF';
    ctx.beginPath();
    ctx.arc(px, 34, 2.8, 0, 7);
    ctx.fill();
    ctx.stroke();
  }
  /* closing time: sign on the door */
  if (state.t >= state.T && state.phase === 'play') {
    ctx.save();
    ctx.translate(dx, 8.5);
    ctx.rotate(-0.05);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.roundRect(-7, -2.6, 14, 5.2, 1);
    ctx.fill();
    ctx.stroke();
    ctx.font = dnF(2.6, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#E5322B';
    ctx.fillText('CLOSED', 0, 0.1);
    ctx.restore();
  }
};
/* chairs remember a color streak: x2, x3, x4 flags like the real game */
window.dinerColorStreakFlags = (ctx, state, layout) => {
  const SP = [
    [-18.8, -9.5],
    [18.8, -9.5],
    [-17.4, -18.5],
    [17.4, -18.5],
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

const ROOM_PICTURES = ['dn_room0', 'dn_room1', 'dn_room2', 'dn_room3', 'dn_room4'],
  WALL_SHARE = 0.352;
const roomPicture = state => {
  const k = ROOM_PICTURES[(state.cfg && state.cfg.r) || 0];
  if (!(window.GameArt || {})[k]) return null;
  const i = im(k);
  return i.complete && i.naturalWidth ? i : null;
};
window.dinerHasRoomPicture = state => !!(window.GameArt || {})[ROOM_PICTURES[(state.cfg && state.cfg.r) || 0]];
/* the painted room: wall strip mapped onto 0..K, floor onto K..100, so the door, window and carpet line up with the game */
window.dinerRoom = (ctx, state, layout, width, floorY, t) => {
  const picture = roomPicture(state);
  if (!picture) return false;
  const imageWidth = picture.naturalWidth,
    imageHeight = picture.naturalHeight,
    sy = Math.round(imageHeight * WALL_SHARE),
    ox = layout.ox || 0;
  if (ox > 0) {
    ctx.drawImage(picture, 0, 0, 6, sy, -ox - 0.5, 0, ox + 1, floorY);
    ctx.drawImage(picture, 0, sy, 6, imageHeight - sy, -ox - 0.5, floorY, ox + 1, 100 - floorY);
    ctx.drawImage(picture, imageWidth - 6, 0, 6, sy, width - 0.5, 0, ox + 1, floorY);
    ctx.drawImage(picture, imageWidth - 6, sy, 6, imageHeight - sy, width - 0.5, floorY, ox + 1, 100 - floorY);
  }
  ctx.drawImage(picture, 0, 0, imageWidth, sy, 0, 0, width, floorY + 0.15);
  ctx.drawImage(picture, 0, sy, imageWidth, imageHeight - sy, 0, floorY, width, 100 - floorY);
  /* chef works behind the pass-through */
  {
    const cx = layout.chef[0] + Math.sin(t / 1100) * 9,
      ci = im(DNP.chef2(t) || DNP.chef());
    if (ci.complete && ci.naturalWidth) {
      const w = 17,
        h = (w * ci.naturalHeight) / ci.naturalWidth,
        bot = floorY * 0.72,
        top = floorY * 0.325;
      ctx.save();
      ctx.beginPath();
      ctx.rect(layout.x0 + 2, top, layout.x1 - layout.x0 - 4, bot - top);
      ctx.clip();
      ctx.drawImage(ci, cx - w / 2, bot - h * (DNP.chef2(t) ? 0.76 : 0.62) + Math.sin(t / 300) * 0.25, w, h);
      ctx.restore();
    }
  }
  if (state.t >= state.T && state.phase === 'play') {
    const dx = width * 0.165;
    ctx.save();
    ctx.translate(dx, floorY * 0.5);
    ctx.rotate(-0.05);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#2A2035';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.roundRect(-7, -2.6, 14, 5.2, 1);
    ctx.fill();
    ctx.stroke();
    ctx.font = dnF(2.6, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#E5322B';
    ctx.fillText('CLOSED', 0, 0.1);
    ctx.restore();
  }
  return true;
};
const hostAt = (ctx, k, x, y, w, flip) => spr(ctx, 'dn_host_' + k, x, y, w, 0, flip);
/* level card with the host */
{
  const oc = drawDinerCard;
  window.dinerPlainCard = (ctx, state, W, t, hint) => {
    oc(ctx, state, W, t, hint);
    const settings = state.cfg || {},
      cardWidth = Math.min(W - 20, 132),
      ch = NEWS[settings.lv] ? 80 : settings.kind ? 66 : 58,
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
  const result = dinerMenu.result;
  dinerMenu.result = () => {
    const R = dinerUi.res,
      gameArt = window.GameArt || {},
      k = R.st === 3 ? 'dn_host_cash' : R.st ? 'dn_host_thumb' : 'dn_host_worry';
    let h = result();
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
  };
  const homeCard = dinerMenu.homeCard;
  dinerMenu.homeCard = () => {
    const gameArt = window.GameArt || {};
    return (
      (gameArt.dn_host_wave
        ? `<img src="${gameArt.dn_host_wave}" alt="" style="height:110px;display:block;margin:-6px auto 0">`
        : '') + homeCard()
    );
  };
}
