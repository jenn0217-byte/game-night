/* Mini Golf: the score, the buttons and the sign before a hole */
function mgUi(key, w, h, paint) {
  const k = MGC.uiKey + '|' + key;
  let L = MGC.ui.get(k);
  if (L) return L;
  const s = MGC.s || 8,
    cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil(w * s));
  cv.height = Math.max(1, Math.ceil(h * s));
  const c = cv.getContext('2d');
  if (c) {
    c.scale(s, s);
    paint(c);
  }
  L = { cv, w, h };
  MGC.ui.set(k, L);
  if (MGC.ui.size > 40) MGC.ui.delete(MGC.ui.keys().next().value);
  return L;
}
const mgFont = (px, w) =>
  `${Math.min(700, w || 700)} ${px}px ${'Fredoka,'}-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Helvetica Neue",Arial,sans-serif`;
function mgHud(c, g, st, glow) {
  const pl = [me, other(me)];
  if (glow) {
    const x = glow === me ? 7.92 : 92.6,
      y = 10.2,
      gg = c.createRadialGradient(x, y, 5, x, y, 10.5);
    gg.addColorStop(0, 'rgba(255,229,0,.95)');
    gg.addColorStop(0.45, 'rgba(255,212,0,.55)');
    gg.addColorStop(1, 'rgba(255,212,0,0)');
    c.fillStyle = gg;
    c.beginPath();
    c.arc(x, y, 10.5, 0, 7);
    c.fill();
  }
  pl.forEach((p, i) => {
    const x = i ? 92.6 : 7.92,
      y = 10.2,
      r = 5.5,
      L = mgUi(
        'av|' + p + '|' + (i ? '' : 'You') + '|' + (CH.img(p).complete ? 1 : 0) + JSON.stringify(CH.get(p)).length,
        16,
        22,
        cx => {
          const X = 8,
            Y = 7;
          const ag = cx.createRadialGradient(X - 2, Y - 2.2, 1, X, Y, r);
          ag.addColorStop(0, '#fff');
          ag.addColorStop(1, PCOL[p]);
          cx.fillStyle = ag;
          cx.beginPath();
          cx.arc(X, Y, r, 0, 7);
          cx.fill();
          if (!CH.drawHead(cx, p, X, Y, r)) {
            cx.save();
            cx.beginPath();
            cx.arc(X, Y, r, 0, 7);
            cx.clip();
            cx.fillStyle = 'rgba(20,20,31,.82)';
            cx.beginPath();
            cx.arc(X, Y - 1.2, 2.3, 0, 7);
            cx.fill();
            cx.beginPath();
            cx.ellipse(X, Y + 5.4, 4.4, 3.8, 0, 0, 7);
            cx.fill();
            cx.restore();
          }
          if (!i) {
            cx.font = mgFont(3.9);
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.lineJoin = 'round';
            cx.lineWidth = 0.75;
            cx.strokeStyle = 'rgba(30,52,18,.92)';
            cx.strokeText('You', X + 0.05, 15);
            cx.fillStyle = '#C2D9A6';
            cx.fillText('You', X + 0.05, 15);
          }
        },
      );
    c.drawImage(L.cv, x - 8, y - 7, 16, 22);
    const n = st.dispTot ? st.dispTot[p] : mgTot(g, p),
      bx = i ? 78.5 : 21.5,
      B = mgUi('bd|' + i + '|' + n, 11, 11, cx => {
        const X = 5.5,
          Y = 5.5,
          R = 4.5;
        cx.fillStyle = 'rgba(0,0,0,.28)';
        cx.beginPath();
        cx.arc(X + 0.15, Y + 0.45, R, 0, 7);
        cx.fill();
        const gg = cx.createRadialGradient(X - 1.4, Y - 1.6, 0.4, X, Y, R);
        if (i) {
          gg.addColorStop(0, '#6A6A6E');
          gg.addColorStop(1, '#2C2C30');
        } else {
          gg.addColorStop(0, '#FFFFFF');
          gg.addColorStop(0.75, '#F1F1F3');
          gg.addColorStop(1, '#C9CACF');
        }
        cx.fillStyle = gg;
        cx.beginPath();
        cx.arc(X, Y, R, 0, 7);
        cx.fill();
        const ink = i ? '#FFFFFF' : '#111114';
        cx.strokeStyle = ink;
        cx.fillStyle = ink;
        cx.lineCap = 'round';
        cx.lineWidth = 0.62;
        cx.beginPath();
        cx.moveTo(X - 2.5, Y - 2.6);
        cx.lineTo(X - 0.5, Y + 1.6);
        cx.stroke();
        cx.beginPath();
        cx.moveTo(X - 0.9, Y + 1.25);
        cx.quadraticCurveTo(X + 0.2, Y + 2.5, X + 1.0, Y + 1.7);
        cx.lineTo(X + 0.6, Y + 1.15);
        cx.closePath();
        cx.fill();
        circ(cx, X - 1.8, Y + 2.35, 0.62, i ? '#FFFFFF' : '#FFFFFF');
        cx.lineWidth = 0.22;
        cx.strokeStyle = ink;
        cx.beginPath();
        cx.arc(X - 1.8, Y + 2.35, 0.62, 0, 7);
        cx.stroke();
        cx.fillStyle = ink;
        cx.font = mgFont(String(n).length > 1 ? 2.7 : 3.1);
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText(String(n), X + 1.55, Y - 1.05);
      });
    c.drawImage(B.cv, bx - 5.5, y - 5.5, 11, 11);
  });
}
function mgBtn(c, x, y, kind) {
  const L = mgUi('btn|' + kind, 11, 11, cx => {
    const X = 5.5,
      Y = 5.5;
    cx.fillStyle = 'rgba(72,76,78,.86)';
    cx.beginPath();
    cx.arc(X, Y, 4.75, 0, 7);
    cx.fill();
    cx.strokeStyle = '#fff';
    cx.fillStyle = '#fff';
    cx.lineCap = 'round';
    cx.lineJoin = 'round';
    if (kind === 'exp') {
      cx.lineWidth = 0.42;
      rrect(cx, X - 1.75, Y - 1.3, 3.5, 2.6, 0.35);
      cx.stroke();
      cx.lineWidth = 0.55;
      const q = 2.75;
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].forEach(([sx, sy]) => {
        cx.beginPath();
        cx.moveTo(X + sx * q, Y + sy * (q - 1.1));
        cx.lineTo(X + sx * q, Y + sy * q);
        cx.lineTo(X + sx * (q - 1.1), Y + sy * q);
        cx.stroke();
      });
    } else {
      cx.lineWidth = 0.6;
      [-1.3, 0, 1.3].forEach(d => {
        cx.beginPath();
        cx.moveTo(X - 2.1, Y + d);
        cx.lineTo(X + 2.1, Y + d);
        cx.stroke();
      });
    }
  });
  c.drawImage(L.cv, x - 5.5, y - 5.5, 11, 11);
}
function mgBox(txt) {
  return mgUi('box|' + txt, 68.6, 10.4, c => {
    rrect(c, 0, 0, 68.6, 10.4, 1.3);
    c.fillStyle = 'rgba(0,0,0,.66)';
    c.fill();
    let f = 3.7;
    c.font = mgFont(f);
    const w = c.measureText(txt).width;
    if (w > 0) {
      f *= 50.8 / w;
      c.font = mgFont(f);
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#FFFFFF';
    c.fillText(txt, 34.3, 5.3);
  });
}
function mgSentBox() {
  return mgUi('sent', 27.4, 10.3, c => {
    rrect(c, 0, 0, 27.4, 10.3, 1.3);
    c.fillStyle = 'rgba(0,0,0,.95)';
    c.fill();
    let f = 3.7;
    c.font = mgFont(f);
    const w = c.measureText('Sent').width;
    if (w > 0) {
      f *= 9.6 / w;
      c.font = mgFont(f);
    }
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText('Sent', 6.4, 5.25);
  });
}
function mgResBox(txt, bg, fg) {
  return mgUi('res|' + txt, 43.4, 10.4, c => {
    rrect(c, 0, 0, 43.4, 10.4, 1.3);
    c.fillStyle = bg;
    c.fill();
    let f = 3.6;
    c.font = mgFont(f);
    const m = c.measureText('You lost!').width;
    if (m > 0) {
      f *= 20.3 / m;
      c.font = mgFont(f);
    }
    const wide = c.measureText(txt).width;
    if (wide > 38) c.font = mgFont((f * 38) / wide);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = fg;
    c.fillText(txt, 21.7, 5.4);
  });
}
function mgPrompt() {
  return mgUi('prompt', 44, 6, c => {
    c.font = mgFont(3.45);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineWidth = 0.62;
    c.strokeStyle = 'rgba(55,58,60,.78)';
    c.strokeText('Pull back and release.', 22, 3.2);
    c.fillStyle = '#fff';
    c.fillText('Pull back and release.', 22, 3.2);
  });
}
function mgIntroArt(i, n) {
  return mgUi('intro|' + i + '/' + n, 40, 16, c => {
    const X = 6.2,
      Y = 11.6;
    c.fillStyle = '#6CA82E';
    c.beginPath();
    c.ellipse(X, Y, 5.8, 2.05, 0, 0, 7);
    c.fill();
    c.fillStyle = '#4E8C1E';
    c.beginPath();
    c.ellipse(X, Y + 0.35, 5.8, 1.7, 0, 0, Math.PI);
    c.fill();
    c.fillStyle = '#111';
    c.beginPath();
    c.ellipse(X, Y - 0.15, 1.1, 0.5, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#111';
    c.lineWidth = 0.55;
    c.beginPath();
    c.moveTo(X, Y - 0.2);
    c.lineTo(X, Y - 10.1);
    c.stroke();
    c.fillStyle = '#E8141B';
    c.beginPath();
    c.moveTo(X + 0.2, Y - 10.1);
    c.lineTo(X + 4.6, Y - 8.8);
    c.lineTo(X + 0.2, Y - 7.5);
    c.closePath();
    c.fill();
    let f = 5;
    c.font = mgFont(f);
    const w = c.measureText(`Hole ${i}/${n}`).width;
    if (w > 0) {
      f *= 20.7 / w;
      c.font = mgFont(f);
    }
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#111114';
    c.fillText(`Hole ${i}/${n}`, 14.5, 7.9);
  });
}
function mgSkipBtn() {
  return mgUi('skip', 13, 13, c => {
    const X = 6.5,
      Y = 6.5;
    c.fillStyle = '#000';
    c.beginPath();
    c.arc(X, Y, 6, 0, 7);
    c.fill();
    const icon = x => {
      x.beginPath();
      x.moveTo(X - 2.1, Y - 2.26);
      x.lineTo(X + 0.15, Y);
      x.lineTo(X - 2.1, Y + 2.26);
      x.closePath();
      x.fill();
      x.stroke();
      rrect(x, X + 0.8, Y - 2.26, 1.24, 4.52, 0.25);
      x.fill();
    };
    c.lineJoin = 'round';
    c.lineWidth = 0.35;
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = c.strokeStyle = '#000';
    icon(c);
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = c.strokeStyle = '#fff';
    icon(c);
  });
}
