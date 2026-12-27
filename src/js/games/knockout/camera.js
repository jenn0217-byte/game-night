/* Knockout: a closer camera and a jolt when they crash, SPLASH, and the ones that fell in float in rubber rings */
(() => {
  const D = TCVD.knock;
  if (!D) return;
  const RM = () => {
      try {
        return matchMedia('(prefers-reduced-motion:reduce)').matches;
      } catch (_) {
        return false;
      }
    },
    now = () => performance.now();
  const d0 = D.draw;
  D.draw = function (c, S, t) {
    const P = S.play,
      H = S.H,
      n = now();
    if (P && !RM()) {
      const F = P.r.frames,
        ff = (n - P.t0) / 1000 / (KO.DT * 2),
        end = F.length + 40,
        e = Math.max(0, Math.min(1, ff / 22, (end - ff) / 16)),
        k = e * e * (3 - 2 * e),
        z = 1 + 0.16 * k,
        f = F[Math.min(F.length - 1, Math.floor(ff))];
      let sx = 0,
        sy = 0,
        m = 0;
      f.forEach(q => {
        if (!q[2]) {
          const [X, Y] = this.m(S, q[0], q[1]);
          sx += X;
          sy += Y;
          m++;
        }
      });
      const tx = m ? sx / m : 50,
        ty = m ? sy / m : H / 2,
        C = S.kc && S.kc.p === P ? S.kc : (S.kc = { p: P, x: 50, y: H / 2 });
      C.x += (tx - C.x) * 0.05;
      C.y += (ty - C.y) * 0.05;
      const cx = Math.max(38, Math.min(62, C.x)),
        cy = Math.max(H * 0.4, Math.min(H * 0.6, C.y));
      S.ka = cy - cy / z;
      S.kb = cy + (H - cy) / z;
      const K = S.kk && n - S.kk.t < 260 ? S.kk : null,
        a = K ? K.p * (1 - (n - K.t) / 260) : 0;
      c.save();
      c.translate(cx + Math.sin(n * 0.09) * a, cy + Math.cos(n * 0.11) * a);
      c.scale(z, z);
      c.translate(-cx, -cy);
      c.fillStyle = '#08305F';
      c.fillRect(-12, -12, 124, H + 24);
      try {
        d0.call(this, c, S, t);
      } finally {
        c.restore();
      }
      return;
    }
    S.ka = 0;
    S.kb = H;
    return d0.call(this, c, S, t);
  };
  const koPink = p => {
    let kr = p === 'p1';
    try {
      const c = q => parseInt(PCOL[q].slice(1, 3), 16),
        a = c('p1'),
        b = c('p2');
      if (a !== b) kr = (p === 'p1') === a > b;
    } catch (e) {
      report(e);
    }
    return kr;
  };
  /*
   * who is in the water: standing in a ring, bobbing. Mine in front, theirs behind. The ones falling
   * right now wait for their splash
   */
  window.__wkKoWater = (c, S, t, puck) => {
    const g = S.g,
      H = S.H,
      P = S.play,
      fl = P ? (now() - P.t0) / 1000 / (KO.DT * 2) : 0,
      busy = P
        ? new Set(P.r.order.filter((o, k) => !(P.sp && P.sp[k] && fl > P.sp[k].o + 34)).map(o => o[0] + o[1]))
        : null,
      ks = P ? P.r.order.map(o => o[0] + o[1]) : [];
    for (const p of ['p1', 'p2'])
      (g.pk[p] || []).forEach((q, i) => {
        if (q || (busy && busy.has(p + i))) return;
        const mine = p === me,
          x = H < 128 ? [10, 27, 90][i] || 50 : 50 + (i - 1) * 24,
          k = t / 700 + i * 1.9 + (mine ? 0 : 2),
          y = (mine ? S.kb - 15 : S.ka + 13) + (RM() ? 0 : Math.sin(k) * 0.9),
          r = RM() ? 0 : Math.sin(k * 0.7) * 0.07,
          col = koPink(p) ? '#FF2D87' : '#1F6BFF',
          w = D.w(S, { x, y }),
          ki = ks.indexOf(p + i),
          al = ki < 0 ? 1 : Math.min(1, (fl - P.sp[ki].o - 34) / 14);
        c.save();
        c.globalAlpha = al;
        c.strokeStyle = 'rgba(200,235,255,.4)';
        c.lineWidth = 0.5;
        c.beginPath();
        c.ellipse(x, y + 4.6, 9.5 + Math.sin(k * 1.3) * 0.6, 3.2, 0, 0, 7);
        c.stroke();
        c.save();
        c.beginPath();
        c.rect(x - 14, y - 22, 28, 24.4);
        c.clip();
        puck(w.x, w.y, p, al, 0.92, { r, k: 0, hop: 0 });
        c.restore();
        c.globalAlpha = al;
        c.save();
        c.translate(x, y + 2.6);
        c.rotate(r);
        const seg = (a, b) => {
          c.beginPath();
          c.ellipse(0, 0, 6.6, 2.7, 0, a, b);
          c.stroke();
        };
        c.lineCap = 'butt';
        c.strokeStyle = '#14233F';
        c.lineWidth = 4.2;
        seg(-0.12, Math.PI + 0.12);
        c.strokeStyle = col;
        c.lineWidth = 3.2;
        seg(-0.1, Math.PI + 0.1);
        c.strokeStyle = '#fff';
        for (let j = 0; j < 3; j++) seg(0.42 + j * 0.95, 0.42 + j * 0.95 + 0.38);
        c.strokeStyle = 'rgba(255,255,255,.55)';
        c.lineWidth = 0.5;
        c.beginPath();
        c.ellipse(0, -0.8, 6.6, 2.7, 0, 0.5, 2.6);
        c.stroke();
        c.restore();
        c.fillStyle = 'rgba(120,195,245,.35)';
        c.beginPath();
        c.ellipse(x, y + 5.4, 7.6, 1.3, 0, 0, 7);
        c.fill();
        c.restore();
      });
  };
  /* a crash: rays and a ring where they met, and a jolt of the camera */
  window.__wkKoHit = (S, P, f, fp) => {
    let b = null,
      bd = 99;
    for (let i = 0; i < f.length; i++)
      for (let j = i + 1; j < f.length; j++) {
        if (f[i][2] || f[j][2]) continue;
        const d = Math.hypot(f[i][0] - f[j][0], f[i][1] - f[j][1]);
        if (d < bd) {
          bd = d;
          b = [i, j];
        }
      }
    if (!b || bd > KO.PR * 3) return;
    const v = k => (fp ? Math.hypot(f[k][0] - fp[k][0], f[k][1] - fp[k][1]) : 0),
      pw = Math.min(1, Math.max(v(b[0]), v(b[1])) / 1.7);
    if (pw < 0.12) return;
    const w = D.m(S, (f[b[0]][0] + f[b[1]][0]) / 2, (f[b[0]][1] + f[b[1]][1]) / 2);
    (P.hx = P.hx || []).push({ t: now(), x: w[0], y: w[1] - 3, p: pw });
    S.kk = { t: now(), p: 0.35 + pw * 1.5 };
    if (pw > 0.45)
      try {
        navigator.vibrate && navigator.vibrate(14 + pw * 22);
      } catch (e) {
        report(e);
      }
  };
  window.__wkKoTop = (c, S, P, ff) => {
    for (const h of P.hx || []) {
      const k = (now() - h.t) / 330;
      if (k >= 1) continue;
      const R = (4 + h.p * 7) * (0.35 + 0.65 * Math.sqrt(k));
      c.save();
      c.translate(h.x, h.y);
      c.globalAlpha = 1 - k * k;
      c.strokeStyle = '#14233F';
      c.lineCap = 'round';
      for (let q = 0; q < 2; q++) {
        c.strokeStyle = q ? '#fff' : 'rgba(20,35,63,.55)';
        c.lineWidth = (q ? 1 : 1.9) * (1 - k * 0.6);
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + 0.3;
          c.beginPath();
          c.moveTo(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62);
          c.lineTo(Math.cos(a) * R, Math.sin(a) * R);
          c.stroke();
        }
      }
      if (h.p > 0.5)
        for (let i = 0; i < 4; i++) {
          const a = i * 1.57 + 0.8,
            r = R * 1.12;
          c.fillStyle = '#FFD25E';
          c.strokeStyle = '#8A4B00';
          c.lineWidth = 0.35;
          c.beginPath();
          for (let j = 0; j < 10; j++) {
            const z = (j * Math.PI) / 5 + k * 3,
              q = (j % 2 ? 0.75 : 1.7) * (1 - k * 0.4);
            c.lineTo(Math.cos(a) * r + Math.cos(z) * q, Math.sin(a) * r + Math.sin(z) * q);
          }
          c.closePath();
          c.fill();
          c.stroke();
        }
      c.restore();
    }
    P.sp.forEach((z, k) => {
      if (!z || z.said || ff < z.o + 8) return;
      z.said = 1;
      const [X, Y] = D.m(S, z.x + z.vx * 6.4, z.y + z.vy * 6.4);
      tcvPop(
        S,
        'SPLASH!',
        Math.max(16, Math.min(84, X)),
        Math.max(12, Y - 7),
        P.r.order[k][0] === me ? '#FF9CC8' : '#BDEBFF',
        true,
      );
      S.kk = { t: now(), p: 0.7 };
      try {
        gnFx('splash', { vol: 0.6 });
      } catch (e) {
        report(e);
      }
    });
  };
  /* nothing gives the ending away while it still plays: the sign says CRASH! and the end buttons wait */
  {
    const st = document.createElement('style');
    st.textContent =
      '#view .tsc.wkwait .tcap.tcap{font-size:0!important;background:rgba(20,20,28,.72)!important;color:#fff!important}#view .tsc.wkwait .tcap.tcap::after{content:"CRASH!";font-size:.8rem}#view .tsc.wkwait.wkpb .tcap.tcap::after{content:"SPLAT!"}#view .tsc.wkwait .tcvfoot{opacity:0;pointer-events:none}.tcvfoot{transition:opacity .25s}';
    document.head.appendChild(st);
    for (const [k, cl] of [
      ['knock', ''],
      ['paint', 'wkpb'],
    ]) {
      const T = TCVD[k];
      if (!T) continue;
      const f = S => {
          try {
            if (S.play) S.wkL = now();
            const el = document.querySelector('#view .tcvsc');
            if (el && TCV.S === S) {
              const on = !!(S.g && S.g.status === 'done' && (S.play || (S.wkL && now() - S.wkL < 450)));
              if (cl) el.classList.toggle(cl, true);
              if (el.classList.contains('wkwait') !== on) el.classList.toggle('wkwait', on);
            }
          } catch (e) {
            report(e);
          }
        },
        s0 = T.sync,
        q0 = T.draw;
      T.sync = function (S, g) {
        const r = s0.call(this, S, g);
        f(S);
        return r;
      };
      T.draw = function (c, S, t) {
        f(S);
        return q0.call(this, c, S, t);
      };
    }
  }
  /* the winner card waits until the last slide (or the last paint shots) has played out */
  for (const k of ['knock', 'paint'])
    try {
      let id = null,
        t0 = 0,
        busy = 0;
      GNR.hold(k, g => {
        const S = TCV.S;
        if (route.screen !== 'game' || route.id !== g.id || !S || TCV.id !== g.id) return false;
        const n = now();
        if (id !== g.id) {
          id = g.id;
          t0 = n;
          busy = 0;
        }
        if (n - t0 > 14000) return false;
        if (S.play || (g.last && g.last.k !== S.seenK)) {
          busy = n;
          return true;
        }
        return !!busy && n - busy < 900;
      });
    } catch (e) {
      report(e);
    }
})();
