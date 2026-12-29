/* Bowling: strikes, spares and gutter balls */
function bwOverlay(c, H, ov) {
  if (!ov) return;
  const y = 0.5 * H;
  if (ov.k === 'sent') {
    const t = ov.t;
    c.fillStyle = `rgba(0,0,0,${(0.15 * Math.min(1, t / 0.1)).toFixed(3)})`;
    c.fillRect(0, 0, 100, H);
    if (t < 1.3) {
      const k = Math.min(1, t / 0.15),
        sc = 0.55 + 0.45 * (1 - Math.pow(1 - k, 3));
      c.save();
      c.translate(50, y);
      c.scale(sc, sc);
      rrect(c, -13.7, -5.15, 27.4, 10.3, 1.3);
      c.fillStyle = 'rgba(0,0,0,.95)';
      c.fill();
      c.font = bwFont(3.7);
      const m = c.measureText('Sent').width,
        f = (3.7 * 9.6) / (m || 9.6);
      c.font = bwFont(f);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.fillText('Sent', -7.3, 0.15);
      const cp = Math.max(0, Math.min(1, (t - 0.15) / 0.2));
      if (cp > 0) {
        const p0 = [3.9, 0.15],
          p1 = [5.0, 1.25],
          p2 = [7.2, -1.3],
          l1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]),
          l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]),
          d = cp * (l1 + l2);
        c.beginPath();
        c.moveTo(p0[0], p0[1]);
        if (d <= l1) c.lineTo(p0[0] + ((p1[0] - p0[0]) * d) / l1, p0[1] + ((p1[1] - p0[1]) * d) / l1);
        else {
          c.lineTo(p1[0], p1[1]);
          const e = (d - l1) / l2;
          c.lineTo(p1[0] + (p2[0] - p1[0]) * e, p1[1] + (p2[1] - p1[1]) * e);
        }
        c.strokeStyle = '#fff';
        c.lineWidth = 0.75;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.stroke();
      }
      c.restore();
    } else {
      const u = Math.min(1, (t - 1.3) / 0.15),
        e = 1 - Math.pow(1 - u, 3),
        w = 27.4 + (68.6 - 27.4) * e,
        hh = 10.3 + 0.1 * e;
      rrect(c, 50 - w / 2, y - hh / 2, w, hh, 1.3);
      c.fillStyle = `rgba(0,0,0,${0.95 - 0.29 * e})`;
      c.fill();
      if (u >= 1) bwBoxText(c, 'Waiting for opponent..', 50, y, 68.6, 50.8, '#fff');
    }
  } else if (ov.k === 'wait') {
    c.fillStyle = 'rgba(0,0,0,.15)';
    c.fillRect(0, 0, 100, H);
    rrect(c, 50 - 34.3, y - 5.2, 68.6, 10.4, 1.3);
    c.fillStyle = 'rgba(0,0,0,.66)';
    c.fill();
    bwBoxText(c, 'Waiting for opponent..', 50, y, 68.6, 50.8, '#fff');
  } else if (ov.k === 'res') {
    const e = ov.t,
      a = Math.min(1, e / 0.5),
      win = ov.w === 'win';
    if (win) {
      [
        [0, 0, 36, 0],
        [100, 0, 64, 0],
        [0, 0, 0, 36],
        [0, H, 0, H - 36],
      ].forEach(([x0, y0, x1, y1]) => {
        const g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, `rgba(255,214,10,${(0.27 * a).toFixed(3)})`);
        g.addColorStop(0.36, `rgba(255,214,10,${(0.11 * a).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255,214,10,0)');
        c.fillStyle = g;
        c.fillRect(
          Math.min(x0, x1),
          Math.min(y0, y1),
          Math.max(36, Math.abs(x1 - x0) || 100),
          Math.max(36, Math.abs(y1 - y0) || H),
        );
      });
    }
    if (e > 0.35) {
      const k = Math.min(1, (e - 0.35) / 0.25),
        sc = 0.3 + 0.7 * (1 - Math.pow(1 - k, 3));
      c.save();
      c.translate(50, y);
      c.scale(sc, sc);
      rrect(c, -21.7, -5.2, 43.4, 10.4, 1.3);
      c.fillStyle = win ? '#FFD60A' : '#010101';
      c.fill();
      bwBoxText(
        c,
        win ? 'You won!' : ov.w === 'tie' ? 'It’s a tie!' : nameOf(other(me)) + ' won!',
        0,
        0,
        43.4,
        20.3,
        win ? '#111114' : ov.w === 'tie' ? '#FFFFFF' : '#F23654',
      );
      c.restore();
    }
  }
}

/* bowling-alley screen celebrations: STRIKE / DOUBLE / TURKEY / SPARE / GUTTER BALL (original cartoon art, time-based) */
function bowlCelebrate(c, H, P) {
  const t = P.t,
    D = P.dur,
    k = P.kind,
    a = Math.min(1, t / 0.15) * Math.min(1, Math.max(0, (D - t) / 0.35)),
    cy = 0.42 * H;
  if (a <= 0) return;
  const ease = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
  c.save();
  c.globalAlpha = a;
  /* dark curtain + rotating burst */
  c.fillStyle = `rgba(8,4,20,${0.55})`;
  c.fillRect(0, 0, 100, H);
  const cols =
    k === 'spare'
      ? ['#2BD96B', '#0E8F43']
      : k === 'gutter'
        ? ['#FF5A4E', '#8F1E17']
        : k === 'turkey'
          ? ['#FF8A1A', '#B34700']
          : ['#FFD60A', '#FF7A00'];
  c.save();
  c.translate(50, cy);
  c.rotate(t * 0.6);
  for (let i = 0; i < 16; i++) {
    c.fillStyle = i % 2 ? cols[0] : cols[1];
    c.globalAlpha = a * (k === 'gutter' ? 0.25 : 0.5);
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 140, (i * Math.PI) / 8, ((i + 1) * Math.PI) / 8);
    c.closePath();
    c.fill();
  }
  c.restore();
  c.globalAlpha = a;
  /* flying pins (strike-type: all ten burst out; spare: four tumble) */
  const N = k === 'spare' ? 5 : k === 'gutter' ? 0 : 10;
  for (let i = 0; i < N; i++) {
    const u = Math.max(0, t - 0.1 - i * 0.02),
      ang = -Math.PI / 2 + (i - (N - 1) / 2) * 0.32,
      v = 55 + ((i * 37) % 5) * 6,
      x = 50 + Math.cos(ang) * v * u,
      y = cy + Math.sin(ang) * v * u + 55 * u * u,
      rot = u * (i % 2 ? 7 : -7);
    if (u <= 0) continue;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(0.55, 0.55);
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(-1.6, 6);
    c.bezierCurveTo(-3.4, 3, -3.4, -0.5, -1.2, -2.6);
    c.bezierCurveTo(-1.6, -4.6, -1.6, -6.6, 0, -7);
    c.bezierCurveTo(1.6, -6.6, 1.6, -4.6, 1.2, -2.6);
    c.bezierCurveTo(3.4, -0.5, 3.4, 3, 1.6, 6);
    c.closePath();
    c.fill();
    c.strokeStyle = '#222';
    c.lineWidth = 0.35;
    c.stroke();
    c.fillStyle = '#D3142A';
    c.fillRect(-1.3, -3.4, 2.6, 0.6);
    c.fillRect(-1.25, -2.4, 2.5, 0.5);
    c.restore();
  }
  /* confetti sparkles */
  if (k !== 'gutter')
    for (let i = 0; i < 26; i++) {
      const u = Math.max(0, t - 0.2),
        sx = (i * 37.7) % 100,
        sy = ((i * 53.3) % 40) + u * 30 * (1 + (i % 3) * 0.4) - 10,
        tw = Math.sin(t * 12 + i);
      c.fillStyle = ['#FFD60A', '#FF2D87', '#2BD9FF', '#fff', '#7CFF6B'][i % 5];
      c.globalAlpha = a * (0.5 + 0.5 * tw);
      c.save();
      c.translate(sx, sy % H);
      c.rotate(t * 4 + i);
      c.fillRect(-0.9, -0.35, 1.8, 0.7);
      c.restore();
    }
  c.globalAlpha = a;
  /* the mark: X, XX, slash */
  const strokeMark = (x0, y0, x1, y1, u, col) => {
    if (u <= 0) return;
    const x = x0 + (x1 - x0) * u,
      y = y0 + (y1 - y0) * u;
    c.lineCap = 'round';
    c.strokeStyle = '#14081E';
    c.lineWidth = 7.5;
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x, y);
    c.stroke();
    c.strokeStyle = col;
    c.lineWidth = 5;
    c.stroke();
  };
  if (k === 'strike' || k === 'double') {
    const n = k === 'double' ? 2 : 1;
    for (let j = 0; j < n; j++) {
      const ox = 50 + (j - (n - 1) / 2) * 24,
        s2 = 13;
      strokeMark(ox - s2, cy - s2, ox + s2, cy + s2, ease((t - 0.08 - j * 0.2) / 0.18), '#FF3B4E');
      strokeMark(ox + s2, cy - s2, ox - s2, cy + s2, ease((t - 0.2 - j * 0.2) / 0.18), '#FF3B4E');
    }
  }
  if (k === 'spare') strokeMark(36, cy + 15, 64, cy - 15, ease((t - 0.08) / 0.25), '#2BD96B');
  /* cartoon turkey (original): round body, fan of tail feathers, little head with a wattle */
  if (k === 'turkey') {
    const u = ease((t - 0.05) / 0.35),
      bob = Math.sin(t * 10) * 1.2;
    c.save();
    c.translate(50, cy + 4 + bob);
    c.scale(u, u);
    ['#E5322B', '#FF8A1A', '#FFD60A', '#2DB34A', '#8B5A2B', '#FF8A1A', '#E5322B'].forEach((col, i) => {
      c.save();
      c.rotate(-1.2 + i * 0.4);
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(0, -15, 4.5, 12, 0, 0, 7);
      c.fill();
      c.restore();
    });
    c.fillStyle = '#8B5A2B';
    c.beginPath();
    c.ellipse(0, 2, 11, 10, 0, 0, 7);
    c.fill();
    c.fillStyle = '#A0693A';
    c.beginPath();
    c.ellipse(0, -7, 6, 6.5, 0, 0, 7);
    c.fill();
    circ(c, -2.2, -8.5, 1.5, '#fff');
    circ(c, 2.2, -8.5, 1.5, '#fff');
    circ(c, -2, -8.4, 0.7, '#111');
    circ(c, 2.4, -8.4, 0.7, '#111');
    c.fillStyle = '#FFB020';
    c.beginPath();
    c.moveTo(-1.5, -6.5);
    c.lineTo(1.5, -6.5);
    c.lineTo(0, -4.5);
    c.closePath();
    c.fill();
    c.fillStyle = '#E5322B';
    c.beginPath();
    c.ellipse(0.8, -3.6, 1, 2, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#FFB020';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-3, 11);
    c.lineTo(-4, 15);
    c.moveTo(3, 11);
    c.lineTo(4, 15);
    c.stroke();
    c.restore();
  }
  /* gutter: the ball rolls off along the bottom, sad */
  if (k === 'gutter') {
    const u = Math.min(1, t / 1.2),
      x = -10 + u * 120;
    circ(c, x, cy + 18, 5, '#3A3F8F');
    circ(c, x - 1.5, cy + 16.5, 0.8, '#111');
    circ(c, x + 1.5, cy + 16.5, 0.8, '#111');
    c.strokeStyle = '#111';
    c.lineWidth = 0.5;
    c.beginPath();
    c.arc(x, cy + 20.5, 1.6, Math.PI * 1.15, Math.PI * 1.85);
    c.stroke();
  }
  /* the word: zooms in big, settles, a little wobble */
  {
    const u = Math.max(0, Math.min(1, (t - (k === 'spare' ? 0.25 : 0.35)) / 0.3));
    if (u > 0) {
      const sc = 1 + 0.8 * (1 - ease(u)) + 0.04 * Math.sin(t * 9),
        y = k === 'turkey' ? cy + 32 : k === 'gutter' ? cy - 6 : cy + 27;
      c.save();
      c.translate(50, y);
      c.rotate(-0.06);
      c.scale(sc, sc);
      let fs = 18;
      c.font = `900 ${fs}px "Arial Black",Nunito,sans-serif`;
      let w = c.measureText(P.txt).width;
      if (w > 76) {
        fs *= 76 / w;
        c.font = `900 ${fs}px "Arial Black",Nunito,sans-serif`;
      }
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = 3.2;
      c.strokeStyle = '#14081E';
      c.strokeText(P.txt, 0, 1);
      c.lineWidth = 1.6;
      c.strokeStyle = '#fff';
      c.strokeText(P.txt, 0, 0);
      const g = c.createLinearGradient(0, -fs / 2, 0, fs / 2);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.45, P.col);
      g.addColorStop(1, cols[1]);
      c.fillStyle = g;
      c.fillText(P.txt, 0, 0);
      c.restore();
    }
  }
  c.restore();
}
