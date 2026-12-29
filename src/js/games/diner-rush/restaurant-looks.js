/* Diner Rush: every restaurant has its own look */
/* Diner Dash each restaurant gets its own look; chair color streak flags; closed sign */
const LOOK = [
  { tt: '#D99148', tf: '#B9722F' },
  { tt: '#DDB06A', tf: '#6FA35A', door: '#8A5A2E', door2: '#B07A45' },
  { tt: '#F4F8FB', tf: '#3E7BE0', door: '#1F4FA8', door2: '#3E7BE0' },
  { tt: '#FBF3E2', tf: '#D7262E', gingham: 1, door: '#2E6B34', door2: '#3F8F47' },
  { tt: '#EFE7FF', tf: '#2B2350', gold: 1, door: '#3A2A66', door2: '#5A3F99' },
];
window.dinerLook = S => LOOK[(S.cfg && S.cfg.r) || 0];
window.dinerCloth = (c, S, x, y) => {
  const K = dinerLook(S);
  if (K.gingham) {
    c.save();
    c.beginPath();
    c.roundRect(x - 12.5, y - 5.6, 25, 5, [0, 0, 1.6, 1.6]);
    c.clip();
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 2; j++) if ((i + j) % 2) c.fillRect(x - 12.5 + i * 2.5, y - 5.6 + j * 2.5, 2.5, 2.5);
    c.restore();
  }
  if (K.gold) {
    c.strokeStyle = '#E7B84B';
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(x - 12, y - 1.4);
    c.lineTo(x + 12, y - 1.4);
    c.stroke();
  }
  if ((S.cfg && S.cfg.r) === 1) {
    c.strokeStyle = 'rgba(40,80,30,.5)';
    c.lineWidth = 0.35;
    for (let i = -11; i <= 11; i += 1.6) {
      c.beginPath();
      c.moveTo(x + i, y - 5.4);
      c.lineTo(x + i + 0.4, y - 0.9);
      c.stroke();
    }
  }
};
window.dinerDecor = (c, S, L, W, K, t) => {
  const r = (S.cfg && S.cfg.r) || 0,
    LK = LOOK[r],
    dx = W * 0.135,
    px = S.cfg && S.cfg.ctr ? -99 : W * 0.255,
    OLc = '#2A2035';
  if (LK.door && window.dinerDoorDrawing !== 'live') {
    c.fillStyle = LK.door;
    c.strokeStyle = OLc;
    c.lineWidth = 0.4;
    c.beginPath();
    c.roundRect(dx - 10, 1.5, 20, K - 13.5, [r === 4 ? 10 : 4, r === 4 ? 10 : 4, 0, 0]);
    c.fill();
    c.stroke();
    c.fillStyle = LK.door2;
    c.fillRect(dx - 8.5, r === 4 ? 5 : 3, 8, K - (r === 4 ? 17 : 15));
    c.fillRect(dx + 0.5, r === 4 ? 5 : 3, 8, K - (r === 4 ? 17 : 15));
    c.fillStyle = r === 4 ? '#FFE9A8' : '#BFE6F5';
    if (r === 2) {
      c.beginPath();
      c.arc(dx - 4.5, 7.6, 2.9, 0, 7);
      c.arc(dx + 4.5, 7.6, 2.9, 0, 7);
      c.fill();
      c.strokeStyle = '#F4F8FB';
      c.lineWidth = 0.6;
      c.beginPath();
      c.arc(dx - 4.5, 7.6, 2.9, 0, 7);
      c.stroke();
      c.beginPath();
      c.arc(dx + 4.5, 7.6, 2.9, 0, 7);
      c.stroke();
    } else {
      c.beginPath();
      c.roundRect(dx - 7.3, 4.6, 5.6, 6, r === 3 ? [2.8, 2.8, 0, 0] : 1);
      c.fill();
      c.beginPath();
      c.roundRect(dx + 1.7, 4.6, 5.6, 6, r === 3 ? [2.8, 2.8, 0, 0] : 1);
      c.fill();
    }
    c.fillStyle = '#F2C94C';
    c.fillRect(dx - 1.6, 11, 0.8, 2.4);
    c.fillRect(dx + 0.8, 11, 0.8, 2.4);
  }
  if (window.dinerDoorDrawing === 'st') c.globalAlpha = 0;
  const band = draw => {
    if (window.dinerDoorDrawing === 'live') return;
    const ga = c.globalAlpha;
    c.globalAlpha = 1;
    for (let x = 0; x < W; x += 6) draw(x);
    c.globalAlpha = ga;
  };
  if (r === 1) {
    c.fillStyle = '#C9A55A';
    band(x => {
      c.beginPath();
      c.moveTo(x, K - 15.5);
      c.lineTo(x + 3, K - 18.6);
      c.lineTo(x + 6, K - 15.5);
      c.fill();
    });
    c.fillStyle = '#6B4A2A';
    c.fillRect(px - 0.7, 36, 1.4, 16);
    c.fillStyle = '#8A5A2E';
    c.beginPath();
    c.roundRect(px - 2.2, 33.4, 4.4, 3.4, 1);
    c.fill();
    const f = 1 + 0.18 * Math.sin(t / 110);
    c.fillStyle = '#FF8A1F';
    c.beginPath();
    c.ellipse(px, 31.6, 1.9 * f, 3.2 * f, 0, 0, 7);
    c.fill();
    c.fillStyle = '#FFE14A';
    c.beginPath();
    c.ellipse(px, 32.2, 1 * f, 1.8 * f, 0, 0, 7);
    c.fill();
    c.fillStyle = '#2E9E5B';
    [
      [-1, 0],
      [1, 0],
    ].forEach(([sx]) => {
      c.beginPath();
      c.ellipse(px + sx * 4.2, 50.5, 4.4, 1.5, sx * 0.5, 0, 7);
      c.fill();
    });
  } else if (r === 2) {
    c.fillStyle = '#2E6FD0';
    band(x => {
      c.beginPath();
      c.arc(x + 3, K - 15.6, 3, 0, Math.PI);
      c.fill();
    });
    c.fillStyle = '#fff';
    band(x => {
      if ((x / 6) % 2 < 1) {
        c.beginPath();
        c.arc(x + 3, K - 15.6, 3, 0, Math.PI);
        c.fill();
      }
    });
    c.fillStyle = '#8A5A2E';
    c.fillRect(px - 0.8, 40, 1.6, 12);
    c.strokeStyle = '#E5322B';
    c.lineWidth = 2.2;
    c.beginPath();
    c.arc(px, 36.5, 4, 0, 7);
    c.stroke();
    c.strokeStyle = '#fff';
    c.lineWidth = 2.3;
    [0, 1, 2, 3].forEach(k => {
      c.beginPath();
      c.arc(px, 36.5, 4, (k * Math.PI) / 2 + 0.25, (k * Math.PI) / 2 + 0.75);
      c.stroke();
    });
    c.strokeStyle = OLc;
    c.lineWidth = 0.35;
    c.beginPath();
    c.arc(px, 36.5, 5.2, 0, 7);
    c.stroke();
    c.beginPath();
    c.arc(px, 36.5, 2.8, 0, 7);
    c.stroke();
  } else if (r === 3) {
    c.strokeStyle = '#2E8B3A';
    c.lineWidth = 0.7;
    c.beginPath();
    for (let x = 0; x <= W; x += 2) c.lineTo(x, K - 17 + Math.sin(x * 0.5) * 1.2);
    c.stroke();
    c.fillStyle = '#3FA34D';
    band(x => {
      c.beginPath();
      c.ellipse(x + 1.5, K - 17.6 + Math.sin((x + 1.5) * 0.5) * 1.2, 1.5, 0.8, 0.6, 0, 7);
      c.fill();
      c.beginPath();
      c.ellipse(x + 4.5, K - 16.2 + Math.sin((x + 4.5) * 0.5) * 1.2, 1.5, 0.8, -0.6, 0, 7);
      c.fill();
    });
    c.fillStyle = '#B5562B';
    c.strokeStyle = OLc;
    c.lineWidth = 0.35;
    c.beginPath();
    c.moveTo(px - 3.6, 46);
    c.lineTo(px + 3.6, 46);
    c.lineTo(px + 2.6, 52);
    c.lineTo(px - 2.6, 52);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#6B4A2A';
    c.fillRect(px - 0.5, 39, 1, 7);
    c.fillStyle = '#2E8B3A';
    [
      [0, 35.5, 4.2],
      [-2.6, 38, 3],
      [2.6, 38, 3],
    ].forEach(([ox, oy, rr]) => {
      c.beginPath();
      c.arc(px + ox, oy, rr, 0, 7);
      c.fill();
    });
    c.fillStyle = '#E5322B';
    [
      [-1.5, 35],
      [1.8, 37],
      [-2.6, 38.6],
    ].forEach(([ox, oy]) => {
      c.beginPath();
      c.arc(px + ox, oy, 0.7, 0, 7);
      c.fill();
    });
  } else if (r === 4) {
    c.fillStyle = '#7A1F5C';
    band(x => {
      c.beginPath();
      c.moveTo(x, K - 15.5);
      c.quadraticCurveTo(x + 3, K - 20.5, x + 6, K - 15.5);
      c.fill();
    });
    c.fillStyle = '#E7B84B';
    band(x => {
      c.beginPath();
      c.arc(x, K - 15.6, 0.7, 0, 7);
      c.fill();
    });
    const g = c.createRadialGradient(px, 34, 0, px, 34, 11);
    g.addColorStop(0, 'rgba(255,225,150,' + (0.5 + 0.08 * Math.sin(t / 400)) + ')');
    g.addColorStop(1, 'rgba(255,225,150,0)');
    c.fillStyle = g;
    c.fillRect(px - 11, 23, 22, 22);
    c.fillStyle = '#E7B84B';
    c.strokeStyle = OLc;
    c.lineWidth = 0.35;
    c.fillRect(px - 0.5, 36, 1, 15);
    c.beginPath();
    c.ellipse(px, 51.5, 3, 1, 0, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = '#FFF3CF';
    c.beginPath();
    c.arc(px, 34, 2.8, 0, 7);
    c.fill();
    c.stroke();
  }
  /* closing time: sign on the door */
  if (S.t >= S.T && S.phase === 'play') {
    c.save();
    c.translate(dx, 8.5);
    c.rotate(-0.05);
    c.fillStyle = '#fff';
    c.strokeStyle = OLc;
    c.lineWidth = 0.4;
    c.beginPath();
    c.roundRect(-7, -2.6, 14, 5.2, 1);
    c.fill();
    c.stroke();
    c.font = dnF(2.6, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#E5322B';
    c.fillText('CLOSED', 0, 0.1);
    c.restore();
  }
};
/* chairs remember a color streak: x2, x3, x4 flags like the real game */
window.dinerColorStreakFlags = (c, S, L) => {
  const SP = [
    [-18.8, -9.5],
    [18.8, -9.5],
    [-17.4, -18.5],
    [17.4, -18.5],
  ];
  S.tab.forEach((T, i) => {
    if (!T.cm) return;
    const [x, y] = L.tab[i];
    T.cm.forEach((m, k) => {
      if (!(m > 1) || !T.sc[k]) return;
      const fx = x + SP[k][0] * (S._ts || 1),
        fy = y + SP[k][1] * (S._ts || 1);
      c.strokeStyle = '#2A2035';
      c.lineWidth = 0.35;
      c.beginPath();
      c.moveTo(fx, fy + 3.4);
      c.lineTo(fx, fy - 2);
      c.stroke();
      c.fillStyle = CHEX[T.sc[k]];
      c.beginPath();
      c.roundRect(fx - (k % 2 ? 0 : 4.4), fy - 2.2, 4.4, 3.3, 0.5);
      c.fill();
      c.stroke();
      c.font = dnF(2.7, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.lineWidth = 0.5;
      c.strokeText('x' + m, fx + (k % 2 ? 2.2 : -2.2), fy - 0.5);
      c.fillText('x' + m, fx + (k % 2 ? 2.2 : -2.2), fy - 0.5);
    });
  });
};

const ROOMK = ['dn_room0', 'dn_room1', 'dn_room2', 'dn_room3', 'dn_room4'],
  WALLF = 0.352;
const roomImg = S => {
  const k = ROOMK[(S.cfg && S.cfg.r) || 0];
  if (!(window.GameArt || {})[k]) return null;
  const i = im(k);
  return i.complete && i.naturalWidth ? i : null;
};
window.dinerHasRoomPicture = S => !!(window.GameArt || {})[ROOMK[(S.cfg && S.cfg.r) || 0]];
/* the painted room: wall strip mapped onto 0..K, floor onto K..100, so the door, window and carpet line up with the game */
window.dinerRoom = (c, S, L, W, K, t) => {
  const I = roomImg(S);
  if (!I) return false;
  const iw = I.naturalWidth,
    ih = I.naturalHeight,
    sy = Math.round(ih * WALLF),
    ox = L.ox || 0;
  if (ox > 0) {
    c.drawImage(I, 0, 0, 6, sy, -ox - 0.5, 0, ox + 1, K);
    c.drawImage(I, 0, sy, 6, ih - sy, -ox - 0.5, K, ox + 1, 100 - K);
    c.drawImage(I, iw - 6, 0, 6, sy, W - 0.5, 0, ox + 1, K);
    c.drawImage(I, iw - 6, sy, 6, ih - sy, W - 0.5, K, ox + 1, 100 - K);
  }
  c.drawImage(I, 0, 0, iw, sy, 0, 0, W, K + 0.15);
  c.drawImage(I, 0, sy, iw, ih - sy, 0, K, W, 100 - K);
  /* chef works behind the pass-through */
  {
    const cx = L.chef[0] + Math.sin(t / 1100) * 9,
      ci = im(DNP.chef2(t) || DNP.chef());
    if (ci.complete && ci.naturalWidth) {
      const w = 17,
        h = (w * ci.naturalHeight) / ci.naturalWidth,
        bot = K * 0.72,
        top = K * 0.325;
      c.save();
      c.beginPath();
      c.rect(L.x0 + 2, top, L.x1 - L.x0 - 4, bot - top);
      c.clip();
      c.drawImage(ci, cx - w / 2, bot - h * (DNP.chef2(t) ? 0.76 : 0.62) + Math.sin(t / 300) * 0.25, w, h);
      c.restore();
    }
  }
  if (S.t >= S.T && S.phase === 'play') {
    const dx = W * 0.165;
    c.save();
    c.translate(dx, K * 0.5);
    c.rotate(-0.05);
    c.fillStyle = '#fff';
    c.strokeStyle = '#2A2035';
    c.lineWidth = 0.4;
    c.beginPath();
    c.roundRect(-7, -2.6, 14, 5.2, 1);
    c.fill();
    c.stroke();
    c.font = dnF(2.6, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#E5322B';
    c.fillText('CLOSED', 0, 0.1);
    c.restore();
  }
  return true;
};
const hostAt = (c, k, x, y, w, flip) => spr(c, 'dn_host_' + k, x, y, w, 0, flip);
/* level card with the host */
{
  const oc = dnCard;
  window.dinerPlainCard = (c, S, W, t, hint) => {
    oc(c, S, W, t, hint);
    const cf = S.cfg || {},
      cw = Math.min(W - 20, 132),
      ch = NEWS[cf.lv] ? 80 : cf.kind ? 66 : 58,
      x0 = W / 2 - cw / 2,
      y0 = (100 - ch) / 2;
    if ((window.GameArt || {}).dn_host_wave) hostAt(c, 'wave', x0 - 1, y0 + ch + 6, 25);
  };
}
/* end of shift: the guest check */
window.dinerGuestCheck = (c, S, W, t) => {
  const cf = S.cfg,
    st = starsOf(cf, S.score),
    G = window.GameArt || {};
  c.fillStyle = 'rgba(20,14,26,.62)';
  c.fillRect(-60, 0, W + 120, 100);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (!G.dn_pad) {
    return dnEnd(c, S, W, t);
  }
  const px = W / 2 + 8;
  spr(c, 'dn_pad', px, 97, 62);
  c.save();
  c.translate(px + 2.2, 55);
  c.rotate(-0.15);
  const ttl =
    st === 3
      ? S.left
        ? 'THREE STARS!'
        : 'PERFECT SHIFT!'
      : st
        ? 'LEVEL COMPLETE!'
        : S.score >= ((S.cfg && S.cfg.goal) || 0) * 0.75
          ? 'SO CLOSE!'
          : 'SHIFT OVER';
  c.font = dnF(2.4, 900);
  c.fillStyle = '#7A7688';
  c.fillText('THANK YOU', 0, -24.5);
  let fs = 4.6;
  c.font = dnF(fs, 900);
  const tw = c.measureText(ttl).width;
  if (tw > 31) {
    fs *= 31 / tw;
    c.font = dnF(fs, 900);
  }
  c.fillStyle = st ? '#1F8A3B' : HUDT.red;
  c.fillText(ttl, 0, -18.5);
  for (let k = 0; k < 3; k++) star5(c, (k - 1) * 9.5, -9.5, 4, k < st ? HUDT.gold : '#E6E0D0', HUDT.ink, 0.45);
  c.font = dnF(6.4, 900);
  c.fillStyle = HUDT.ink;
  c.fillText(S.score.toLocaleString(), 0, 1.5);
  c.font = dnF(2.5, 900);
  c.fillStyle = '#4A4658';
  c.textAlign = 'left';
  c.fillText('Served', -14.5, 10.5);
  c.fillText('Walked out', -14.5, 16.5);
  c.textAlign = 'right';
  c.fillText(String(S.served || 0), 14.5, 10.5);
  c.fillStyle = S.left ? HUDT.red : '#1F8A3B';
  c.fillText(String(S.left || 0), 14.5, 16.5);
  c.textAlign = 'center';
  c.font = dnF(2.1, 900);
  c.fillStyle = '#7A7688';
  c.fillText('Tap to continue', 0, 24);
  c.restore();
  if (st === 3) spr(c, 'dn_ribbon', px + 25, 30, 15);
  hostAt(c, st ? 'cash' : 'worry', px - 44, 98, st ? 34 : 27);
};
/* result screen and home card get her too */
{
  const r0 = dinerMenu.result;
  dinerMenu.result = () => {
    const R = DNUI.res,
      G = window.GameArt || {},
      k = R.st === 3 ? 'dn_host_cash' : R.st ? 'dn_host_thumb' : 'dn_host_worry';
    let h = r0();
    if (G[k])
      h = h.replace('<h3 ', `<img src="${G[k]}" alt="" style="height:96px;display:block;margin:2px auto -2px"><h3 `);
    if (R.st === 3 && G.dn_ribbon)
      h = h.replace(
        '<h3 ',
        `<img src="${G.dn_ribbon}" alt="" style="position:absolute;right:14px;top:58px;height:64px;transform:rotate(10deg)"><h3 `,
      );
    return `<div style="position:relative;width:100%;display:flex;flex-direction:column;align-items:center">${h}</div>`;
  };
  const h0 = dinerMenu.homeCard;
  dinerMenu.homeCard = () => {
    const G = window.GameArt || {};
    return (
      (G.dn_host_wave
        ? `<img src="${G.dn_host_wave}" alt="" style="height:110px;display:block;margin:-6px auto 0">`
        : '') + h0()
    );
  };
}
