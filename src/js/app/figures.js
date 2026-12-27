/*
 * Figures (Nov 14): the players' own characters as moving puppets, like Miis. Head art comes from the
 * character maker (front, back of head, cheer, sad); body, arms and legs are posed live in the
 * character maker's own shapes and colours.
 * Figures.draw(c,pid,x,feetY,height,{view:'front'|'back',mood,hands:[[x,y],[x,y]] (maker units), lean,
 * jump, spread, lift:[l,r], headDy, headTilt, behind(c), front(c)}). Maker units: 200 wide, head
 * centre ~ (100,112), shoulders y 190, feet y ~306.
 */
window.Figures = (() => {
  const C = {};
  function mk(s) {
    const i = new Image();
    i.src =
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg width="344" height="388" '));
    return i;
  }
  function data(pid) {
    let ch;
    if (typeof pid === 'object') {
      ch = pid;
      pid = 'npc:' + JSON.stringify(pid);
    } else {
      try {
        ch = CH.get(pid);
      } catch (_) {
        return null;
      }
    }
    const k = JSON.stringify(ch);
    if (C[pid] && C[pid].k === k) return C[pid];
    const d = CH.pupData(ch);
    d.k = k;
    d.F = mk(d.front);
    d.B = mk(d.back);
    d.Ch = mk(d.cheer);
    d.Sd = mk(d.sad);
    d.An = mk(d.angry);
    return (C[pid] = d);
  }
  const ok = i => i && i.complete && i.naturalWidth;
  const shadeHex = (h, k) => {
    try {
      const n = parseInt(h.slice(1), 16);
      let r = n >> 16,
        g = (n >> 8) & 255,
        b = n & 255;
      const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
      return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
    } catch (_) {
      return h;
    }
  };
  function draw(c, pid, x, y, hgt, o = {}) {
    const d = data(pid);
    if (!d) return;
    const s = hgt / 312,
      b = d.b,
      h = d.h,
      T1 = 180,
      T2 = T1 + 66 * h,
      L2 = T2 + (o.mii ? 74 : 50) * h,
      sx = (o.mii ? 30 : 34) * b,
      wx = (o.mii ? 27 : 30) * b,
      back = o.view === 'back',
      HK = o.mii ? 0.64 : 1;
    c.save();
    c.translate(x, y - (o.jump || 0));
    c.scale(s, s);
    c.translate(-100, o.mii ? -(L2 + 4) : -308);
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.beginPath();
    c.ellipse(100, L2 + 10 + (o.jump || 0) / s, 50 * b, 8, 0, 0, 7);
    c.fill();
    if (o.lean) {
      c.translate(100, L2);
      c.rotate(o.lean);
      c.translate(-100, -L2);
    }
    const sp = (o.spread || 0) + (o.crouch || 0) * 14,
      lf = o.lift || [0, 0],
      dress = d.top === 6,
      bot = dress ? 2 : d.bot,
      bc = o.pants || (dress ? d.shirt : d.pants),
      cr = (o.crouch || 0) * (L2 - T2) * 0.62;
    const leg = (xx, fill, y0, y1) => {
      y0 = Math.min(y0 + cr, y1 - 14);
      c.fillStyle = fill;
      c.beginPath();
      c.roundRect(xx, y0, 19 * b, y1 - y0, 8);
      c.fill();
    };
    const side = o.view === 'side';
    if (side) {
      const lw = 17 * b;
      for (const [k, dx] of [
        [0, -(8 + sp)],
        [1, 6 + sp],
      ]) {
        const lx = 100 + dx - lw / 2,
          ly = lf[k],
          y0 = T2 - 8 - ly + cr,
          y1 = L2 + 2 - ly;
        c.fillStyle = bc;
        c.beginPath();
        c.roundRect(lx, y0, lw, y1 - y0, 7);
        c.fill();
        if (o.pin) {
          c.save();
          c.beginPath();
          c.roundRect(lx, y0, lw, y1 - y0, 7);
          c.clip();
          c.strokeStyle = o.pin;
          c.lineWidth = 2.2;
          for (let xx = lx + 3; xx < lx + lw; xx += 5) {
            c.beginPath();
            c.moveTo(xx, y0);
            c.lineTo(xx, y1);
            c.stroke();
          }
          c.restore();
        }
        c.fillStyle = o.shoe || d.shoe;
        c.beginPath();
        c.ellipse(lx + lw / 2 + 7, L2 + 3 - ly, 17 * b, 8, 0, 0, 7);
        c.fill();
        c.fillStyle = 'rgba(0,0,0,.35)';
        c.fillRect(lx + lw / 2 - 9, L2 + 8 - ly, 32 * b, 3);
      }
    } else
      for (const [k, s2] of [
        [0, -1],
        [1, 1],
      ]) {
        const lx = s2 < 0 ? 100 - 22 * b - sp : 100 + 3 * b + sp,
          ly = lf[k];
        if (bot === 0) leg(lx, bc, T2 - 6 - ly, L2 + 2 - ly);
        else {
          leg(lx, d.skin, T2 - 6 - ly, L2 + 2 - ly);
          if (bot === 1) leg(lx, bc, T2 - 6 - ly, T2 + 20 * h - ly);
        }
        if (o.socks) {
          c.fillStyle = o.socks;
          c.fillRect(lx, L2 - 20 - ly, 19 * b, 20);
          c.fillStyle = 'rgba(255,255,255,.85)';
          c.fillRect(lx, L2 - 14 - ly, 19 * b, 3);
        }
        c.fillStyle = d.shoe;
        c.beginPath();
        c.ellipse(lx + 9.5 * b, L2 + 3 - ly, 14 * b, 7, 0, 0, 7);
        c.fill();
      }
    if (bot === 2) {
      c.fillStyle = bc;
      c.beginPath();
      c.moveTo(100 - wx - sp * 0.5, T2 - 8);
      c.lineTo(100 + wx + sp * 0.5, T2 - 8);
      c.lineTo(100 + wx + 12 + sp, T2 + (dress ? 30 : 22) * h);
      c.quadraticCurveTo(100, T2 + (dress ? 36 : 28) * h, 100 - wx - 12 - sp, T2 + (dress ? 30 : 22) * h);
      c.closePath();
      c.fill();
    }
    if (cr) c.translate(0, cr);
    if (o.behind) o.behind(c);
    const tw = o.twist || 0;
    c.fillStyle = o.shirt || (d.top === 4 ? d.shirt2 : d.shirt);
    if (side) {
      c.beginPath();
      c.roundRect(100 - 22 * b + tw, T1 - 6, 44 * b, T2 - T1 + 10, 16);
      c.fill();
    } else {
      c.beginPath();
      c.moveTo(100 - sx + tw, T1 + 8);
      c.quadraticCurveTo(100 - sx + tw, T1 - 4, 100 + tw, T1 - 4);
      c.quadraticCurveTo(100 + sx + tw, T1 - 4, 100 + sx + tw, T1 + 8);
      c.lineTo(100 + wx, T2);
      c.quadraticCurveTo(100, T2 + 8, 100 - wx, T2);
      c.closePath();
      c.fill();
    }
    if (d.top === 2) {
      c.fillStyle = d.shirt2;
      for (const yy of [24, 42]) c.fillRect(100 - wx - 2, T1 + yy * h, 2 * wx + 4, 10 * h);
    }
    if (back && d.top === 1) {
      c.fillStyle = 'rgba(0,0,0,.12)';
      c.beginPath();
      c.ellipse(100 + tw, T1 + 6, 26 * b, 12, 0, 0, Math.PI);
      c.fill();
    }
    const H0 = o.hands ||
        (side
          ? [
              [118, 226],
              [124, 232],
            ]
          : null) || [
          [100 - sx - 10, T1 + 56 * h],
          [100 + sx + 10, T1 + 56 * h],
        ],
      sl = o.shirt || (d.top === 4 ? d.skin : d.top === 7 ? d.shirt2 : d.shirt);
    const arms = () => {
      for (const [k, s2] of [
        [0, -1],
        [1, 1],
      ]) {
        const [x1, y1] = H0[k];
        if (o.arms) {
          const x0 = 100 + s2 * (sx - 4) + tw,
            y0 = T1 + 10;
          c.strokeStyle = sl;
          c.lineWidth = 16 * b;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
          c.stroke();
        }
        const r = o.handR || 13,
          g = c.createRadialGradient(x1 - r * 0.35, y1 - r * 0.4, r * 0.15, x1, y1, r);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.25, (o.handShirt ? o.shirt || d.shirt : o.handCol) || d.skin);
        g.addColorStop(1, shadeHex((o.handShirt ? o.shirt || d.shirt : o.handCol) || d.skin, -0.22));
        c.fillStyle = g;
        c.beginPath();
        c.arc(x1, y1, r, 0, 7);
        c.fill();
        c.strokeStyle = 'rgba(0,0,0,.18)';
        c.lineWidth = 1.5;
        c.stroke();
        if (o.mitt && k === o.mitt[0]) {
          c.fillStyle = '#8B4F22';
          c.beginPath();
          c.ellipse(x1, y1, 22, 24, 0, 0, 7);
          c.fill();
          c.fillStyle = '#5E3214';
          c.beginPath();
          c.ellipse(x1, y1 + 2, 12, 13, 0, 0, 7);
          c.fill();
          c.strokeStyle = '#3A1E0A';
          c.lineWidth = 2;
          c.beginPath();
          c.ellipse(x1, y1, 22, 24, 0, 0, 7);
          c.stroke();
        }
      }
    };
    if (!back && !side) arms();
    if (!(o.mii && back && o.helmet)) {
      c.fillStyle = d.neck;
      c.fillRect(90 + tw * 0.5, T1 - 14, 20, 18);
    }
    c.save();
    if (HK !== 1) {
      c.translate(100 + tw * 0.6, side ? T1 + 2 : T1 + 24);
      c.scale(HK, HK * (o.egg || 1));
      c.translate(-100 - tw * 0.6, -(T1 - 6));
    }
    const im =
      back || side ? d.B : o.mood === 'cheer' ? d.Ch : o.mood === 'sad' ? d.Sd : o.mood === 'angry' ? d.An : d.F;
    const helm = back && o.helmet && o.mii;
    if (helm) {
      c.save();
      c.translate(100 + tw * 0.6, 112 + (o.headDy || 0));
      c.translate(-100, -112);
      c.fillStyle = d.skin;
      for (const ex of [34, 166]) {
        c.beginPath();
        c.arc(ex, 124, 13, 0, 7);
        c.fill();
      }
      c.beginPath();
      c.ellipse(100, 140, 34, 12, 0, 0, 7);
      c.fill();
      if (d.hb > 0) {
        c.fillStyle = shadeHex(d.hair, -0.1);
        c.beginPath();
        c.roundRect(60, 126, 80, d.hb >= 2 ? 44 : 30, 16);
        c.fill();
      }
      c.restore();
    } else {
      c.save();
      c.translate(100 + tw * 0.6, 112 + (o.headDy || 0));
      if (o.headTilt) c.rotate(o.headTilt);
      c.translate(-100, -112);
      if (ok(im)) c.drawImage(im, 14, 2, 172, 194);
      c.restore();
    }
    if (back && o.helmet) {
      const hc = o.helmet;
      c.save();
      c.translate(100 + tw * 0.6, 112 + (o.headDy || 0));
      c.translate(-100, -112);
      const g = c.createLinearGradient(40, 30, 160, 130);
      g.addColorStop(0, shadeHex(hc, 0.35));
      g.addColorStop(0.5, hc);
      g.addColorStop(1, shadeHex(hc, -0.3));
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(30, 130);
      c.quadraticCurveTo(26, 26, 100, 24);
      c.quadraticCurveTo(174, 26, 170, 130);
      c.quadraticCurveTo(100, 146, 30, 130);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(148, 96);
      c.quadraticCurveTo(178, 104, 172, 146);
      c.quadraticCurveTo(156, 150, 146, 128);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.beginPath();
      c.ellipse(78, 56, 22, 10, -0.4, 0, 7);
      c.fill();
      c.strokeStyle = shadeHex(hc, -0.4);
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(32, 124);
      c.quadraticCurveTo(100, 138, 168, 124);
      c.stroke();
      c.restore();
    }
    c.restore();
    if (back || side) arms();
    if (o.front) o.front(c);
    c.restore();
  }
  return { draw, data };
})();
