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
    const image = new Image();
    image.src =
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg width="344" height="388" '));
    return image;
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
  function draw(ctx, pid, x, y, hgt, options = {}) {
    const shape = data(pid);
    if (!shape) return;
    const s = hgt / 312,
      build = shape.b,
      height = shape.h,
      shoulderY = 180,
      hipY = shoulderY + 66 * height,
      footY = hipY + (options.mii ? 74 : 50) * height,
      sx = (options.mii ? 30 : 34) * build,
      wx = (options.mii ? 27 : 30) * build,
      back = options.view === 'back',
      HK = options.mii ? 0.64 : 1;
    ctx.save();
    ctx.translate(x, y - (options.jump || 0));
    ctx.scale(s, s);
    ctx.translate(-100, options.mii ? -(footY + 4) : -308);
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath();
    ctx.ellipse(100, footY + 10 + (options.jump || 0) / s, 50 * build, 8, 0, 0, 7);
    ctx.fill();
    if (options.lean) {
      ctx.translate(100, footY);
      ctx.rotate(options.lean);
      ctx.translate(-100, -footY);
    }
    const spread = (options.spread || 0) + (options.crouch || 0) * 14,
      lift = options.lift || [0, 0],
      dress = shape.top === 6,
      bot = dress ? 2 : shape.bot,
      pants = options.pants || (dress ? shape.shirt : shape.pants),
      cr = (options.crouch || 0) * (footY - hipY) * 0.62;
    const leg = (xx, fill, y0, y1) => {
      y0 = Math.min(y0 + cr, y1 - 14);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(xx, y0, 19 * build, y1 - y0, 8);
      ctx.fill();
    };
    const side = options.view === 'side';
    if (side) {
      const legWidth = 17 * build;
      for (const [k, dx] of [
        [0, -(8 + spread)],
        [1, 6 + spread],
      ]) {
        const lx = 100 + dx - legWidth / 2,
          ly = lift[k],
          y0 = hipY - 8 - ly + cr,
          y1 = footY + 2 - ly;
        ctx.fillStyle = pants;
        ctx.beginPath();
        ctx.roundRect(lx, y0, legWidth, y1 - y0, 7);
        ctx.fill();
        if (options.pin) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(lx, y0, legWidth, y1 - y0, 7);
          ctx.clip();
          ctx.strokeStyle = options.pin;
          ctx.lineWidth = 2.2;
          for (let xx = lx + 3; xx < lx + legWidth; xx += 5) {
            ctx.beginPath();
            ctx.moveTo(xx, y0);
            ctx.lineTo(xx, y1);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.fillStyle = options.shoe || shape.shoe;
        ctx.beginPath();
        ctx.ellipse(lx + legWidth / 2 + 7, footY + 3 - ly, 17 * build, 8, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(lx + legWidth / 2 - 9, footY + 8 - ly, 32 * build, 3);
      }
    } else
      for (const [k, s2] of [
        [0, -1],
        [1, 1],
      ]) {
        const lx = s2 < 0 ? 100 - 22 * build - spread : 100 + 3 * build + spread,
          ly = lift[k];
        if (bot === 0) leg(lx, pants, hipY - 6 - ly, footY + 2 - ly);
        else {
          leg(lx, shape.skin, hipY - 6 - ly, footY + 2 - ly);
          if (bot === 1) leg(lx, pants, hipY - 6 - ly, hipY + 20 * height - ly);
        }
        if (options.socks) {
          ctx.fillStyle = options.socks;
          ctx.fillRect(lx, footY - 20 - ly, 19 * build, 20);
          ctx.fillStyle = 'rgba(255,255,255,.85)';
          ctx.fillRect(lx, footY - 14 - ly, 19 * build, 3);
        }
        ctx.fillStyle = shape.shoe;
        ctx.beginPath();
        ctx.ellipse(lx + 9.5 * build, footY + 3 - ly, 14 * build, 7, 0, 0, 7);
        ctx.fill();
      }
    if (bot === 2) {
      ctx.fillStyle = pants;
      ctx.beginPath();
      ctx.moveTo(100 - wx - spread * 0.5, hipY - 8);
      ctx.lineTo(100 + wx + spread * 0.5, hipY - 8);
      ctx.lineTo(100 + wx + 12 + spread, hipY + (dress ? 30 : 22) * height);
      ctx.quadraticCurveTo(
        100,
        hipY + (dress ? 36 : 28) * height,
        100 - wx - 12 - spread,
        hipY + (dress ? 30 : 22) * height,
      );
      ctx.closePath();
      ctx.fill();
    }
    if (cr) ctx.translate(0, cr);
    if (options.behind) options.behind(ctx);
    const twist = options.twist || 0;
    ctx.fillStyle = options.shirt || (shape.top === 4 ? shape.shirt2 : shape.shirt);
    if (side) {
      ctx.beginPath();
      ctx.roundRect(100 - 22 * build + twist, shoulderY - 6, 44 * build, hipY - shoulderY + 10, 16);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(100 - sx + twist, shoulderY + 8);
      ctx.quadraticCurveTo(100 - sx + twist, shoulderY - 4, 100 + twist, shoulderY - 4);
      ctx.quadraticCurveTo(100 + sx + twist, shoulderY - 4, 100 + sx + twist, shoulderY + 8);
      ctx.lineTo(100 + wx, hipY);
      ctx.quadraticCurveTo(100, hipY + 8, 100 - wx, hipY);
      ctx.closePath();
      ctx.fill();
    }
    if (shape.top === 2) {
      ctx.fillStyle = shape.shirt2;
      for (const yy of [24, 42]) ctx.fillRect(100 - wx - 2, shoulderY + yy * height, 2 * wx + 4, 10 * height);
    }
    if (back && shape.top === 1) {
      ctx.fillStyle = 'rgba(0,0,0,.12)';
      ctx.beginPath();
      ctx.ellipse(100 + twist, shoulderY + 6, 26 * build, 12, 0, 0, Math.PI);
      ctx.fill();
    }
    const hands = options.hands ||
        (side
          ? [
              [118, 226],
              [124, 232],
            ]
          : null) || [
          [100 - sx - 10, shoulderY + 56 * height],
          [100 + sx + 10, shoulderY + 56 * height],
        ],
      shirt = options.shirt || (shape.top === 4 ? shape.skin : shape.top === 7 ? shape.shirt2 : shape.shirt);
    const arms = () => {
      for (const [k, s2] of [
        [0, -1],
        [1, 1],
      ]) {
        const [x1, y1] = hands[k];
        if (options.arms) {
          const x0 = 100 + s2 * (sx - 4) + twist,
            y0 = shoulderY + 10;
          ctx.strokeStyle = shirt;
          ctx.lineWidth = 16 * build;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        const r = options.handR || 13,
          gradient = ctx.createRadialGradient(x1 - r * 0.35, y1 - r * 0.4, r * 0.15, x1, y1, r);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.25, (options.handShirt ? options.shirt || shape.shirt : options.handCol) || shape.skin);
        gradient.addColorStop(
          1,
          shadeHex((options.handShirt ? options.shirt || shape.shirt : options.handCol) || shape.skin, -0.22),
        );
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x1, y1, r, 0, 7);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.18)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (options.mitt && k === options.mitt[0]) {
          ctx.fillStyle = '#8B4F22';
          ctx.beginPath();
          ctx.ellipse(x1, y1, 22, 24, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = '#5E3214';
          ctx.beginPath();
          ctx.ellipse(x1, y1 + 2, 12, 13, 0, 0, 7);
          ctx.fill();
          ctx.strokeStyle = '#3A1E0A';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(x1, y1, 22, 24, 0, 0, 7);
          ctx.stroke();
        }
      }
    };
    if (!back && !side) arms();
    if (!(options.mii && back && options.helmet)) {
      ctx.fillStyle = shape.neck;
      ctx.fillRect(90 + twist * 0.5, shoulderY - 14, 20, 18);
    }
    ctx.save();
    if (HK !== 1) {
      ctx.translate(100 + twist * 0.6, side ? shoulderY + 2 : shoulderY + 24);
      ctx.scale(HK, HK * (options.egg || 1));
      ctx.translate(-100 - twist * 0.6, -(shoulderY - 6));
    }
    const im =
      back || side
        ? shape.B
        : options.mood === 'cheer'
          ? shape.Ch
          : options.mood === 'sad'
            ? shape.Sd
            : options.mood === 'angry'
              ? shape.An
              : shape.F;
    const helm = back && options.helmet && options.mii;
    if (helm) {
      ctx.save();
      ctx.translate(100 + twist * 0.6, 112 + (options.headDy || 0));
      ctx.translate(-100, -112);
      ctx.fillStyle = shape.skin;
      for (const ex of [34, 166]) {
        ctx.beginPath();
        ctx.arc(ex, 124, 13, 0, 7);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(100, 140, 34, 12, 0, 0, 7);
      ctx.fill();
      if (shape.hb > 0) {
        ctx.fillStyle = shadeHex(shape.hair, -0.1);
        ctx.beginPath();
        ctx.roundRect(60, 126, 80, shape.hb >= 2 ? 44 : 30, 16);
        ctx.fill();
      }
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(100 + twist * 0.6, 112 + (options.headDy || 0));
      if (options.headTilt) ctx.rotate(options.headTilt);
      ctx.translate(-100, -112);
      if (ok(im)) ctx.drawImage(im, 14, 2, 172, 194);
      ctx.restore();
    }
    if (back && options.helmet) {
      const helmet = options.helmet;
      ctx.save();
      ctx.translate(100 + twist * 0.6, 112 + (options.headDy || 0));
      ctx.translate(-100, -112);
      const gradient = ctx.createLinearGradient(40, 30, 160, 130);
      gradient.addColorStop(0, shadeHex(helmet, 0.35));
      gradient.addColorStop(0.5, helmet);
      gradient.addColorStop(1, shadeHex(helmet, -0.3));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(30, 130);
      ctx.quadraticCurveTo(26, 26, 100, 24);
      ctx.quadraticCurveTo(174, 26, 170, 130);
      ctx.quadraticCurveTo(100, 146, 30, 130);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(148, 96);
      ctx.quadraticCurveTo(178, 104, 172, 146);
      ctx.quadraticCurveTo(156, 150, 146, 128);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath();
      ctx.ellipse(78, 56, 22, 10, -0.4, 0, 7);
      ctx.fill();
      ctx.strokeStyle = shadeHex(helmet, -0.4);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(32, 124);
      ctx.quadraticCurveTo(100, 138, 168, 124);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    if (back || side) arms();
    if (options.front) options.front(ctx);
    ctx.restore();
  }
  return { draw, data };
})();
