/* Bowling: strikes, spares and gutter balls */
function bowlingOverlay(ctx, viewHeight, overlay) {
  if (!overlay) return;
  const y = 0.5 * viewHeight;
  if (overlay.k === 'sent') {
    const t = overlay.t;
    ctx.fillStyle = `rgba(0,0,0,${(0.15 * Math.min(1, t / 0.1)).toFixed(3)})`;
    ctx.fillRect(0, 0, 100, viewHeight);
    if (t < 1.3) {
      const k = Math.min(1, t / 0.15),
        sc = 0.55 + 0.45 * (1 - Math.pow(1 - k, 3));
      ctx.save();
      ctx.translate(50, y);
      ctx.scale(sc, sc);
      roundedRect(ctx, -13.7, -5.15, 27.4, 10.3, 1.3);
      ctx.fillStyle = 'rgba(0,0,0,.95)';
      ctx.fill();
      ctx.font = bowlingFont(3.7);
      const width = ctx.measureText('Sent').width,
        f = (3.7 * 9.6) / (width || 9.6);
      ctx.font = bowlingFont(f);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText('Sent', -7.3, 0.15);
      const cp = Math.max(0, Math.min(1, (t - 0.15) / 0.2));
      if (cp > 0) {
        const p0 = [3.9, 0.15],
          p1 = [5.0, 1.25],
          p2 = [7.2, -1.3],
          distance = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]),
          l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]),
          d = cp * (distance + l2);
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        if (d <= distance)
          ctx.lineTo(p0[0] + ((p1[0] - p0[0]) * d) / distance, p0[1] + ((p1[1] - p0[1]) * d) / distance);
        else {
          ctx.lineTo(p1[0], p1[1]);
          const e = (d - distance) / l2;
          ctx.lineTo(p1[0] + (p2[0] - p1[0]) * e, p1[1] + (p2[1] - p1[1]) * e);
        }
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.75;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
      ctx.restore();
    } else {
      const u = Math.min(1, (t - 1.3) / 0.15),
        eased = 1 - Math.pow(1 - u, 3),
        w = 27.4 + (68.6 - 27.4) * eased,
        hh = 10.3 + 0.1 * eased;
      roundedRect(ctx, 50 - w / 2, y - hh / 2, w, hh, 1.3);
      ctx.fillStyle = `rgba(0,0,0,${0.95 - 0.29 * eased})`;
      ctx.fill();
      if (u >= 1) bowlingBoxText(ctx, 'Waiting for opponent..', 50, y, 68.6, 50.8, '#fff');
    }
  } else if (overlay.k === 'wait') {
    ctx.fillStyle = 'rgba(0,0,0,.15)';
    ctx.fillRect(0, 0, 100, viewHeight);
    roundedRect(ctx, 50 - 34.3, y - 5.2, 68.6, 10.4, 1.3);
    ctx.fillStyle = 'rgba(0,0,0,.66)';
    ctx.fill();
    bowlingBoxText(ctx, 'Waiting for opponent..', 50, y, 68.6, 50.8, '#fff');
  } else if (overlay.k === 'res') {
    const e = overlay.t,
      a = Math.min(1, e / 0.5),
      win = overlay.w === 'win';
    if (win) {
      [
        [0, 0, 36, 0],
        [100, 0, 64, 0],
        [0, 0, 0, 36],
        [0, viewHeight, 0, viewHeight - 36],
      ].forEach(([x0, y0, x1, y1]) => {
        const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
        gradient.addColorStop(0, `rgba(242,85,154,${(0.27 * a).toFixed(3)})`);
        gradient.addColorStop(0.36, `rgba(242,85,154,${(0.11 * a).toFixed(3)})`);
        gradient.addColorStop(1, 'rgba(242,85,154,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(
          Math.min(x0, x1),
          Math.min(y0, y1),
          Math.max(36, Math.abs(x1 - x0) || 100),
          Math.max(36, Math.abs(y1 - y0) || viewHeight),
        );
      });
    }
    if (e > 0.35) {
      const k = Math.min(1, (e - 0.35) / 0.25),
        sc = 0.3 + 0.7 * (1 - Math.pow(1 - k, 3));
      ctx.save();
      ctx.translate(50, y);
      ctx.scale(sc, sc);
      roundedRect(ctx, -21.7, -5.2, 43.4, 10.4, 1.3);
      ctx.fillStyle = win ? '#C93A80' : '#2A2D3A';
      ctx.fill();
      bowlingBoxText(
        ctx,
        win ? 'You won!' : overlay.w === 'tie' ? 'It’s a tie!' : nameOf(other(me)) + ' won!',
        0,
        0,
        43.4,
        20.3,
        '#FFFFFF',
      );
      ctx.restore();
    }
  }
}

/* bowling-alley screen celebrations: STRIKE / DOUBLE / TURKEY / SPARE / GUTTER BALL (original cartoon art, time-based) */
function bowlCelebrate(ctx, height, pop) {
  const t = pop.t,
    D = pop.dur,
    kind = pop.kind,
    a = Math.min(1, t / 0.15) * Math.min(1, Math.max(0, (D - t) / 0.35)),
    cy = 0.42 * height;
  if (a <= 0) return;
  const ease = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
  ctx.save();
  ctx.globalAlpha = a;
  /* dark curtain + rotating burst */
  ctx.fillStyle = `rgba(8,4,20,${0.55})`;
  ctx.fillRect(0, 0, 100, height);
  const cols =
    kind === 'spare'
      ? ['#2BD96B', '#0E8F43']
      : kind === 'gutter'
        ? ['#FF5A4E', '#8F1E17']
        : kind === 'turkey'
          ? ['#FF8A1A', '#B34700']
          : ['#FFD60A', '#FF7A00'];
  ctx.save();
  ctx.translate(50, cy);
  ctx.rotate(t * 0.6);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? cols[0] : cols[1];
    ctx.globalAlpha = a * (kind === 'gutter' ? 0.25 : 0.5);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 140, (i * Math.PI) / 8, ((i + 1) * Math.PI) / 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = a;
  /* flying pins (strike-type: all ten burst out; spare: four tumble) */
  const N = kind === 'spare' ? 5 : kind === 'gutter' ? 0 : 10;
  for (let i = 0; i < N; i++) {
    const u = Math.max(0, t - 0.1 - i * 0.02),
      ang = -Math.PI / 2 + (i - (N - 1) / 2) * 0.32,
      v = 55 + ((i * 37) % 5) * 6,
      x = 50 + Math.cos(ang) * v * u,
      y = cy + Math.sin(ang) * v * u + 55 * u * u,
      rot = u * (i % 2 ? 7 : -7);
    if (u <= 0) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(0.55, 0.55);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(-1.6, 6);
    ctx.bezierCurveTo(-3.4, 3, -3.4, -0.5, -1.2, -2.6);
    ctx.bezierCurveTo(-1.6, -4.6, -1.6, -6.6, 0, -7);
    ctx.bezierCurveTo(1.6, -6.6, 1.6, -4.6, 1.2, -2.6);
    ctx.bezierCurveTo(3.4, -0.5, 3.4, 3, 1.6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 0.35;
    ctx.stroke();
    ctx.fillStyle = '#D3142A';
    ctx.fillRect(-1.3, -3.4, 2.6, 0.6);
    ctx.fillRect(-1.25, -2.4, 2.5, 0.5);
    ctx.restore();
  }
  /* confetti sparkles */
  if (kind !== 'gutter')
    for (let i = 0; i < 26; i++) {
      const u = Math.max(0, t - 0.2),
        sx = (i * 37.7) % 100,
        sy = ((i * 53.3) % 40) + u * 30 * (1 + (i % 3) * 0.4) - 10,
        tw = Math.sin(t * 12 + i);
      ctx.fillStyle = ['#FFD60A', '#FF2D87', '#2BD9FF', '#fff', '#7CFF6B'][i % 5];
      ctx.globalAlpha = a * (0.5 + 0.5 * tw);
      ctx.save();
      ctx.translate(sx, sy % height);
      ctx.rotate(t * 4 + i);
      ctx.fillRect(-0.9, -0.35, 1.8, 0.7);
      ctx.restore();
    }
  ctx.globalAlpha = a;
  /* the mark: X, XX, slash */
  const strokeMark = (x0, y0, x1, y1, u, col) => {
    if (u <= 0) return;
    const x = x0 + (x1 - x0) * u,
      y = y0 + (y1 - y0) * u;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#14081E';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = 5;
    ctx.stroke();
  };
  if (kind === 'strike' || kind === 'double') {
    const n = kind === 'double' ? 2 : 1;
    for (let j = 0; j < n; j++) {
      const ox = 50 + (j - (n - 1) / 2) * 24,
        s2 = 13;
      strokeMark(ox - s2, cy - s2, ox + s2, cy + s2, ease((t - 0.08 - j * 0.2) / 0.18), '#FF3B4E');
      strokeMark(ox + s2, cy - s2, ox - s2, cy + s2, ease((t - 0.2 - j * 0.2) / 0.18), '#FF3B4E');
    }
  }
  if (kind === 'spare') strokeMark(36, cy + 15, 64, cy - 15, ease((t - 0.08) / 0.25), '#2BD96B');
  /* cartoon turkey (original): round body, fan of tail feathers, little head with a wattle */
  if (kind === 'turkey') {
    const u = ease((t - 0.05) / 0.35),
      bob = Math.sin(t * 10) * 1.2;
    ctx.save();
    ctx.translate(50, cy + 4 + bob);
    ctx.scale(u, u);
    ['#E5322B', '#FF8A1A', '#FFD60A', '#2DB34A', '#8B5A2B', '#FF8A1A', '#E5322B'].forEach((col, i) => {
      ctx.save();
      ctx.rotate(-1.2 + i * 0.4);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(0, -15, 4.5, 12, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = '#8B5A2B';
    ctx.beginPath();
    ctx.ellipse(0, 2, 11, 10, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#A0693A';
    ctx.beginPath();
    ctx.ellipse(0, -7, 6, 6.5, 0, 0, 7);
    ctx.fill();
    circ(ctx, -2.2, -8.5, 1.5, '#fff');
    circ(ctx, 2.2, -8.5, 1.5, '#fff');
    circ(ctx, -2, -8.4, 0.7, '#111');
    circ(ctx, 2.4, -8.4, 0.7, '#111');
    ctx.fillStyle = '#FFB020';
    ctx.beginPath();
    ctx.moveTo(-1.5, -6.5);
    ctx.lineTo(1.5, -6.5);
    ctx.lineTo(0, -4.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#E5322B';
    ctx.beginPath();
    ctx.ellipse(0.8, -3.6, 1, 2, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#FFB020';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3, 11);
    ctx.lineTo(-4, 15);
    ctx.moveTo(3, 11);
    ctx.lineTo(4, 15);
    ctx.stroke();
    ctx.restore();
  }
  /* gutter: the ball rolls off along the bottom, sad */
  if (kind === 'gutter') {
    const u = Math.min(1, t / 1.2),
      x = -10 + u * 120;
    circ(ctx, x, cy + 18, 5, '#3A3F8F');
    circ(ctx, x - 1.5, cy + 16.5, 0.8, '#111');
    circ(ctx, x + 1.5, cy + 16.5, 0.8, '#111');
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.arc(x, cy + 20.5, 1.6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  /* the word: zooms in big, settles, a little wobble */
  {
    const progress = Math.max(0, Math.min(1, (t - (kind === 'spare' ? 0.25 : 0.35)) / 0.3));
    if (progress > 0) {
      const sc = 1 + 0.8 * (1 - ease(progress)) + 0.04 * Math.sin(t * 9),
        y = kind === 'turkey' ? cy + 32 : kind === 'gutter' ? cy - 6 : cy + 27;
      ctx.save();
      ctx.translate(50, y);
      ctx.rotate(-0.06);
      ctx.scale(sc, sc);
      let fontSize = 18;
      ctx.font = `900 ${fontSize}px "Arial Black",Nunito,sans-serif`;
      let textWidth = ctx.measureText(pop.txt).width;
      if (textWidth > 76) {
        fontSize *= 76 / textWidth;
        ctx.font = `900 ${fontSize}px "Arial Black",Nunito,sans-serif`;
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = '#14081E';
      ctx.strokeText(pop.txt, 0, 1);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#fff';
      ctx.strokeText(pop.txt, 0, 0);
      const gradient = ctx.createLinearGradient(0, -fontSize / 2, 0, fontSize / 2);
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(0.45, pop.col);
      gradient.addColorStop(1, cols[1]);
      ctx.fillStyle = gradient;
      ctx.fillText(pop.txt, 0, 0);
      ctx.restore();
    }
  }
  ctx.restore();
}
