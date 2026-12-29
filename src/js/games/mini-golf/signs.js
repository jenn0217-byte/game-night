/* Mini Golf: the score, the buttons and the sign before a hole */
function golfUi(key, w, h, paint) {
  const k = golfDrawCache.uiKey + '|' + key;
  let L = golfDrawCache.ui.get(k);
  if (L) return L;
  const s = golfDrawCache.s || 8,
    canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(w * s));
  canvas.height = Math.max(1, Math.ceil(h * s));
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(s, s);
    paint(ctx);
  }
  L = { cv: canvas, w, h };
  golfDrawCache.ui.set(k, L);
  if (golfDrawCache.ui.size > 40) golfDrawCache.ui.delete(golfDrawCache.ui.keys().next().value);
  return L;
}
const golfFont = (px, w) =>
  `${Math.min(700, w || 700)} ${px}px ${'Fredoka,'}-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Helvetica Neue",Arial,sans-serif`;
function golfHud(ctx, game, state, glow) {
  const pl = [me, other(me)];
  if (glow) {
    const x = glow === me ? 7.92 : 92.6,
      y = 10.2,
      gradient = ctx.createRadialGradient(x, y, 5, x, y, 10.5);
    gradient.addColorStop(0, 'rgba(255,229,0,.95)');
    gradient.addColorStop(0.45, 'rgba(255,212,0,.55)');
    gradient.addColorStop(1, 'rgba(255,212,0,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, 10.5, 0, 7);
    ctx.fill();
  }
  pl.forEach((seat, i) => {
    const x = i ? 92.6 : 7.92,
      y = 10.2,
      r = 5.5,
      L = golfUi(
        'av|' +
          seat +
          '|' +
          (i ? '' : 'You') +
          '|' +
          (CH.img(seat).complete ? 1 : 0) +
          JSON.stringify(CH.get(seat)).length,
        16,
        22,
        ctx => {
          const centerX = 8,
            centerY = 7;
          const gradient = ctx.createRadialGradient(centerX - 2, centerY - 2.2, 1, centerX, centerY, r);
          gradient.addColorStop(0, '#fff');
          gradient.addColorStop(1, PLAYER_COLORS[seat]);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(centerX, centerY, r, 0, 7);
          ctx.fill();
          if (!CH.drawHead(ctx, seat, centerX, centerY, r)) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(centerX, centerY, r, 0, 7);
            ctx.clip();
            ctx.fillStyle = 'rgba(20,20,31,.82)';
            ctx.beginPath();
            ctx.arc(centerX, centerY - 1.2, 2.3, 0, 7);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(centerX, centerY + 5.4, 4.4, 3.8, 0, 0, 7);
            ctx.fill();
            ctx.restore();
          }
          if (!i) {
            ctx.font = golfFont(3.9);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 0.75;
            ctx.strokeStyle = 'rgba(30,52,18,.92)';
            ctx.strokeText('You', centerX + 0.05, 15);
            ctx.fillStyle = '#C2D9A6';
            ctx.fillText('You', centerX + 0.05, 15);
          }
        },
      );
    ctx.drawImage(L.cv, x - 8, y - 7, 16, 22);
    const n = state.dispTot ? state.dispTot[seat] : golfTotal(game, seat),
      bx = i ? 78.5 : 21.5,
      B = golfUi('bd|' + i + '|' + n, 11, 11, ctx => {
        const centerX = 5.5,
          centerY = 5.5,
          R = 4.5;
        ctx.fillStyle = 'rgba(0,0,0,.28)';
        ctx.beginPath();
        ctx.arc(centerX + 0.15, centerY + 0.45, R, 0, 7);
        ctx.fill();
        const gradient = ctx.createRadialGradient(centerX - 1.4, centerY - 1.6, 0.4, centerX, centerY, R);
        if (i) {
          gradient.addColorStop(0, '#6A6A6E');
          gradient.addColorStop(1, '#2C2C30');
        } else {
          gradient.addColorStop(0, '#FFFFFF');
          gradient.addColorStop(0.75, '#F1F1F3');
          gradient.addColorStop(1, '#C9CACF');
        }
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, R, 0, 7);
        ctx.fill();
        const ink = i ? '#FFFFFF' : '#111114';
        ctx.strokeStyle = ink;
        ctx.fillStyle = ink;
        ctx.lineCap = 'round';
        ctx.lineWidth = 0.62;
        ctx.beginPath();
        ctx.moveTo(centerX - 2.5, centerY - 2.6);
        ctx.lineTo(centerX - 0.5, centerY + 1.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(centerX - 0.9, centerY + 1.25);
        ctx.quadraticCurveTo(centerX + 0.2, centerY + 2.5, centerX + 1.0, centerY + 1.7);
        ctx.lineTo(centerX + 0.6, centerY + 1.15);
        ctx.closePath();
        ctx.fill();
        circ(ctx, centerX - 1.8, centerY + 2.35, 0.62, i ? '#FFFFFF' : '#FFFFFF');
        ctx.lineWidth = 0.22;
        ctx.strokeStyle = ink;
        ctx.beginPath();
        ctx.arc(centerX - 1.8, centerY + 2.35, 0.62, 0, 7);
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.font = golfFont(String(n).length > 1 ? 2.7 : 3.1);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(n), centerX + 1.55, centerY - 1.05);
      });
    ctx.drawImage(B.cv, bx - 5.5, y - 5.5, 11, 11);
  });
}
function golfButton(ctx, x, y, kind) {
  const L = golfUi('btn|' + kind, 11, 11, ctx => {
    const centerX = 5.5,
      centerY = 5.5;
    ctx.fillStyle = 'rgba(72,76,78,.86)';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4.75, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = '#fff';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (kind === 'exp') {
      ctx.lineWidth = 0.42;
      roundedRect(ctx, centerX - 1.75, centerY - 1.3, 3.5, 2.6, 0.35);
      ctx.stroke();
      ctx.lineWidth = 0.55;
      const q = 2.75;
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(centerX + sx * q, centerY + sy * (q - 1.1));
        ctx.lineTo(centerX + sx * q, centerY + sy * q);
        ctx.lineTo(centerX + sx * (q - 1.1), centerY + sy * q);
        ctx.stroke();
      });
    } else {
      ctx.lineWidth = 0.6;
      [-1.3, 0, 1.3].forEach(d => {
        ctx.beginPath();
        ctx.moveTo(centerX - 2.1, centerY + d);
        ctx.lineTo(centerX + 2.1, centerY + d);
        ctx.stroke();
      });
    }
  });
  ctx.drawImage(L.cv, x - 5.5, y - 5.5, 11, 11);
}
function golfBox(txt) {
  return golfUi('box|' + txt, 68.6, 10.4, ctx => {
    roundedRect(ctx, 0, 0, 68.6, 10.4, 1.3);
    ctx.fillStyle = 'rgba(0,0,0,.66)';
    ctx.fill();
    let f = 3.7;
    ctx.font = golfFont(f);
    const textWidth = ctx.measureText(txt).width;
    if (textWidth > 0) {
      f *= 50.8 / textWidth;
      ctx.font = golfFont(f);
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(txt, 34.3, 5.3);
  });
}
function golfSentBox() {
  return golfUi('sent', 27.4, 10.3, ctx => {
    roundedRect(ctx, 0, 0, 27.4, 10.3, 1.3);
    ctx.fillStyle = 'rgba(0,0,0,.95)';
    ctx.fill();
    let f = 3.7;
    ctx.font = golfFont(f);
    const textWidth = ctx.measureText('Sent').width;
    if (textWidth > 0) {
      f *= 9.6 / textWidth;
      ctx.font = golfFont(f);
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText('Sent', 6.4, 5.25);
  });
}
function golfResultBox(txt, bg, fg) {
  return golfUi('res|' + txt, 43.4, 10.4, ctx => {
    roundedRect(ctx, 0, 0, 43.4, 10.4, 1.3);
    ctx.fillStyle = bg;
    ctx.fill();
    let f = 3.6;
    ctx.font = golfFont(f);
    const width = ctx.measureText('You lost!').width;
    if (width > 0) {
      f *= 20.3 / width;
      ctx.font = golfFont(f);
    }
    const wide = ctx.measureText(txt).width;
    if (wide > 38) ctx.font = golfFont((f * 38) / wide);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = fg;
    ctx.fillText(txt, 21.7, 5.4);
  });
}
function golfPrompt() {
  return golfUi('prompt', 44, 6, ctx => {
    ctx.font = golfFont(3.45);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 0.62;
    ctx.strokeStyle = 'rgba(55,58,60,.78)';
    ctx.strokeText('Pull back and release.', 22, 3.2);
    ctx.fillStyle = '#fff';
    ctx.fillText('Pull back and release.', 22, 3.2);
  });
}
function golfIntroArt(i, n) {
  return golfUi('intro|' + i + '/' + n, 40, 16, ctx => {
    const centerX = 6.2,
      centerY = 11.6;
    ctx.fillStyle = '#6CA82E';
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, 5.8, 2.05, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#4E8C1E';
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + 0.35, 5.8, 1.7, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.ellipse(centerX, centerY - 0.15, 1.1, 0.5, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - 0.2);
    ctx.lineTo(centerX, centerY - 10.1);
    ctx.stroke();
    ctx.fillStyle = '#E8141B';
    ctx.beginPath();
    ctx.moveTo(centerX + 0.2, centerY - 10.1);
    ctx.lineTo(centerX + 4.6, centerY - 8.8);
    ctx.lineTo(centerX + 0.2, centerY - 7.5);
    ctx.closePath();
    ctx.fill();
    let f = 5;
    ctx.font = golfFont(f);
    const textWidth = ctx.measureText(`Hole ${i}/${n}`).width;
    if (textWidth > 0) {
      f *= 20.7 / textWidth;
      ctx.font = golfFont(f);
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111114';
    ctx.fillText(`Hole ${i}/${n}`, 14.5, 7.9);
  });
}
function golfSkipButton() {
  return golfUi('skip', 13, 13, ctx => {
    const X = 6.5,
      Y = 6.5;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(X, Y, 6, 0, 7);
    ctx.fill();
    const icon = ctx => {
      ctx.beginPath();
      ctx.moveTo(X - 2.1, Y - 2.26);
      ctx.lineTo(X + 0.15, Y);
      ctx.lineTo(X - 2.1, Y + 2.26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      roundedRect(ctx, X + 0.8, Y - 2.26, 1.24, 4.52, 0.25);
      ctx.fill();
    };
    ctx.lineJoin = 'round';
    ctx.lineWidth = 0.35;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = ctx.strokeStyle = '#000';
    icon(ctx);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = ctx.strokeStyle = '#fff';
    icon(ctx);
  });
}
