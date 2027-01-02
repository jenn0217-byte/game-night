// the race itself: in 3D, or drawn flat on a phone without it
function drawRace(
  ctx,
  state,
  t,
  { G: race, Z, VH: viewHeight, HY: horizonY, dt, d: mine, segs, N, FZ, FH, CZ, base, bp, py },
) {
  if (!(
    window.Kart3D &&
    Kart3D.on &&
    Kart3D.draw(ctx, state, viewOptions(state, race, mine, VW, viewHeight, Z, t, dt, FZ, FH))
  )) {
    ctx.save();
    if (mine.shake > 0) ctx.translate(Math.sin(t * 70) * mine.shake * 10, Math.cos(t * 57) * mine.shake * 6);
    {
      const ox = Math.floor((((mine.bg * 1.6) % 1600) + 1600) % 1600),
        w1 = Math.min(VW, 1600 - ox);
      ctx.drawImage(ART.sky, ox, 0, w1, ART.sky.height, 0, 0, w1, ART.sky.height);
      if (w1 < VW) ctx.drawImage(ART.sky, 0, 0, VW - w1, ART.sky.height, w1, 0, VW - w1, ART.sky.height);
    }
    ctx.fillStyle = window.KartTracks && KartTracks.cur && KartTracks.cur.map ? fc('#4FB847', 0) : '#57C24E';
    ctx.fillRect(0, horizonY + 30, VW, viewHeight);
    let x = 0,
      dx = -(base.curve * bp),
      maxy = viewHeight,
      PEND = null;
    KX.Z = Z;
    for (let n = 0; n < DRAW; n++) {
      const segment = segs[(base.i + n) % N],
        loop = segment.i < base.i,
        cz = CZ - (loop ? race.LEN : 0);
      project(segment.p1, mine.x * RW - x, py + KartArt.camH() + FH, cz, viewHeight, horizonY);
      project(segment.p2, mine.x * RW - x - dx, py + KartArt.camH() + FH, cz, viewHeight, horizonY);
      x += dx;
      dx += segment.curve;
      segment.clip = maxy;
      segment.n = n;
      const near = segment.p1.s,
        far = segment.p2.s;
      if (segment.p1.cz <= CAMERA_DEPTH || far.y >= near.y || far.y >= maxy) {
        segment.vis = 0;
        PEND = null;
        continue;
      }
      segment.vis = 1;
      let x1 = near.x,
        y1 = near.y,
        width = near.w;
      if (y1 > maxy) {
        const f = (y1 - maxy) / (y1 - far.y);
        x1 = lerp(near.x, far.x, f);
        width = lerp(near.w, far.w, f);
        y1 = maxy;
      }
      if (PEND) {
        x1 = PEND[0];
        y1 = PEND[1];
        width = PEND[2];
      }
      if (
        n > 16 &&
        (y1 - far.y) * Z < 1.4 &&
        !segment.line &&
        !segment.ramp &&
        segment.pad === undefined &&
        n < DRAW - 1
      ) {
        if (!PEND) PEND = [x1, y1, width];
        continue;
      }
      PEND = null;
      const alt = Math.floor(segment.i / 3) % 2,
        ri = Math.floor(segment.i / 2) % 2,
        fog = (1 - Math.exp(-((n / DRAW) ** 2) * 3.2)) * 0.55;
      ctx.fillStyle = segment.tun
        ? fc(alt ? '#3E3552' : '#463C5C', fog)
        : segment.beach
          ? fc(alt ? '#F1D597' : '#F6DEA6', fog)
          : fc(alt ? '#4FB847' : '#6CD25C', fog);
      ctx.fillRect(0, far.y, VW, y1 - far.y);
      if (!segment.tun && !segment.beach)
        poly(ctx, x1, y1, width * 1.62, far.x, far.y, far.w * 1.62, fc(alt ? '#46A940' : '#5EC352', fog));
      if (segment.beach) KX.sea(ctx, segment, x1, y1, width, far, fog);
      poly(
        ctx,
        x1,
        y1,
        width * 1.42,
        far.x,
        far.y,
        far.w * 1.42,
        segment.tun ? fc(alt ? '#6E6A80' : '#77738A', fog) : fc(alt ? '#E9D49A' : '#F0DDA8', fog),
      );
      poly(ctx, x1, y1, width * 1.2, far.x, far.y, far.w * 1.2, fc(ri ? '#E8394B' : '#FFFFFF', fog));
      poly(ctx, x1, y1, width * 1.03, far.x, far.y, far.w * 1.03, fc('#3A3D4E', fog));
      poly(
        ctx,
        x1,
        y1 + 1,
        width,
        far.x,
        far.y,
        far.w,
        segment.tun ? fc(alt ? '#45485A' : '#4C4F62', fog) : fc(alt ? '#565C74' : '#626982', fog),
      );
      if (!segment.tun)
        poly(ctx, x1, y1 + 1, width * 0.62, far.x, far.y, far.w * 0.62, fc(alt ? '#5C6279' : '#686F88', fog));
      if (n < 46 && y1 - far.y > 0.6) {
        const q = segment.i;
        for (let k = 0; k < 9; k++) {
          const u = (((q * 37 + k * 53) % 97) / 97) * 1.84 - 0.92,
            v = ((q * 11 + k * 29) % 13) / 13,
            X = x1 + (far.x - x1) * v,
            W = width + (far.w - width) * v,
            Y = y1 + (far.y - y1) * v,
            z = Math.max(0.6, W * 0.011);
          ctx.fillStyle = k % 3 ? 'rgba(40,44,60,.28)' : 'rgba(255,255,255,.16)';
          ctx.fillRect(X + W * u - z, Y - z * 0.35, z * 2, z * 0.7);
        }
        if (!segment.beach)
          for (let k = 0; k < 6; k++) {
            const sd = k % 2 ? 1 : -1,
              u = sd * (1.5 + (((q * 41 + k * 17) % 23) / 23) * 2.6),
              v = ((q * 7 + k * 31) % 11) / 11,
              X = x1 + (far.x - x1) * v,
              W = width + (far.w - width) * v,
              Y = y1 + (far.y - y1) * v,
              z = Math.max(0.8, W * 0.016);
            ctx.strokeStyle = window.KartTracks
              ? KartTracks.tuft(alt)
              : alt
                ? 'rgba(40,120,40,.55)'
                : 'rgba(255,255,255,.22)';
            ctx.lineWidth = Math.max(0.6, z * 0.35);
            ctx.beginPath();
            ctx.moveTo(X + W * u - z, Y);
            ctx.lineTo(X + W * u - z * 0.3, Y - z * 1.4);
            ctx.moveTo(X + W * u, Y);
            ctx.lineTo(X + W * u + z * 0.2, Y - z * 1.8);
            ctx.moveTo(X + W * u + z, Y);
            ctx.lineTo(X + W * u + z * 0.6, Y - z * 1.3);
            ctx.stroke();
          }
      }
      if (segment.line) {
        const k = 8;
        for (let r2 = 0; r2 < 2; r2++)
          for (let i = 0; i < k; i++) {
            const u0 = -1 + (i * 2) / k,
              u1 = u0 + 2 / k,
              ya = lerp(y1, far.y, r2 / 2),
              yb = lerp(y1, far.y, (r2 + 1) / 2),
              xa = lerp(x1, far.x, r2 / 2),
              wa = lerp(width, far.w, r2 / 2),
              xb = lerp(x1, far.x, (r2 + 1) / 2),
              wb = lerp(width, far.w, (r2 + 1) / 2);
            ctx.fillStyle = (i + r2) % 2 ? '#fff' : '#1C1B3A';
            ctx.beginPath();
            ctx.moveTo(xa + wa * u0, ya);
            ctx.lineTo(xb + wb * u0, yb);
            ctx.lineTo(xb + wb * u1, yb);
            ctx.lineTo(xa + wa * u1, ya);
            ctx.fill();
          }
      } else if (alt && n < 160) {
        for (const u of [-0.34, 0.34])
          poly(
            ctx,
            x1 + width * u,
            y1,
            width * 0.016,
            far.x + far.w * u,
            far.y,
            far.w * 0.016,
            'rgba(255,255,255,' + (0.85 * (1 - fog)).toFixed(2) + ')',
          );
      }
      for (const u of [-0.955, 0.955])
        poly(ctx, x1 + width * u, y1 + 1, width * 0.022, far.x + far.w * u, far.y, far.w * 0.022, fc('#F4F4F4', fog));
      if (segment.surf && window.KartExtras) KartExtras.drawSurf(ctx, segment, x1, y1, width, far, fog, poly, fc);
      if (segment.ramp) {
        ctx.fillStyle = segment.i % 2 ? '#3FA7FF' : '#7FD3FF';
        ctx.beginPath();
        ctx.moveTo(x1 - width * 0.9, y1);
        ctx.lineTo(far.x - far.w * 0.9, far.y);
        ctx.lineTo(far.x + far.w * 0.9, far.y);
        ctx.lineTo(x1 + width * 0.9, y1);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        for (const u of [-0.6, -0.2, 0.2, 0.6]) {
          const ym = (y1 + far.y) / 2,
            xm = (x1 + far.x) / 2 + ((width + far.w) / 2) * u,
            ww = ((width + far.w) / 2) * 0.11;
          ctx.beginPath();
          ctx.moveTo(xm - ww, ym + ww * 0.28);
          ctx.lineTo(xm, ym - ww * 0.45);
          ctx.lineTo(xm + ww, ym + ww * 0.28);
          ctx.lineTo(xm, ym + ww * 0.05);
          ctx.fill();
        }
      }
      if (segment.pad !== undefined) {
        const u0 = segment.pad - 0.17,
          u1 = segment.pad + 0.17;
        ctx.fillStyle = segment.i % 2 ? '#FF9A3D' : '#FFD24A';
        ctx.beginPath();
        ctx.moveTo(x1 + width * u0, y1);
        ctx.lineTo(far.x + far.w * u0, far.y);
        ctx.lineTo(far.x + far.w * u1, far.y);
        ctx.lineTo(x1 + width * u1, y1);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        const ym = (y1 + far.y) / 2,
          xm = (x1 + far.x) / 2 + ((width + far.w) / 2) * segment.pad,
          ww = ((width + far.w) / 2) * 0.08;
        ctx.beginPath();
        ctx.moveTo(xm - ww, ym + ww * 0.3);
        ctx.lineTo(xm, ym - ww * 0.5);
        ctx.lineTo(xm + ww, ym + ww * 0.3);
        ctx.lineTo(xm, ym);
        ctx.fill();
      }
      if (n < 18) {
        let q = segment.i * 9301 + 49297;
        ctx.fillStyle = 'rgba(40,40,50,.18)';
        for (let k = 0; k < 4; k++) {
          q = (q * 233280 + 12345) % 1e6;
          const u = q / 5e5 - 1,
            v = (q % 997) / 997,
            yy = lerp(y1, far.y, v),
            xx = lerp(x1, far.x, v) + lerp(width, far.w, v) * u * 0.95,
            r2 = lerp(width, far.w, v) * 0.01;
          if (r2 > 0.4) ctx.fillRect(xx - r2 * 2.2, yy - r2 * 0.6, r2 * 4.4, r2 * 1.2);
        }
      }
      maxy = far.y;
    }
    const bucket = {},
      putB = (z, o) => {
        const sg = findSeg(race, z),
          n = (sg.i - base.i + N) % N;
        if (n >= DRAW) return;
        o.pp = (((z % SEG) + SEG) % SEG) / SEG;
        (bucket[n] = bucket[n] || []).push(o);
      };
    for (const rival of race.cpu) putB(rival.z, { k: 'cpu', C: rival });
    if (race.intro > 0) putB(mine.z + PZ, { k: 'me' });
    for (const h of race.haz)
      putB(h.z, { k: 'banana', x: h.x, fy: h.fly > 0 ? Math.sin(Math.PI * (1 - h.fly / h.fly0)) : 0 });
    for (const shell of race.shells) putB(shell.z, { k: shell.k || 'shell', x: shell.x });
    for (let n = DRAW - 1; n >= 1; n--) {
      const segment = segs[(base.i + n) % N];
      if (!segment.p1.s.sc || segment.p1.cz <= CAMERA_DEPTH) continue;
      const scene = segment.p1.s.sc,
        clip = segment.clip;
      ctx.globalAlpha = n > DRAW * 0.7 ? Math.max(0, 1 - (n - DRAW * 0.7) / (DRAW * 0.3)) : 1;
      for (const sp of segment.sp) {
        const img = SPR[sp.k];
        const w = (sp.w * RW * scene * VW) / 2,
          h = (w * img.height) / img.width,
          X = segment.p1.s.x + (scene * sp.x * RW * VW) / 2 - w / 2,
          Y = segment.p1.s.y - h;
        if (n < 4 || h < 5 || (n > 70 && Math.abs(sp.x) > 3)) continue;
        const big = n < 7 && h > viewHeight * 0.4;
        if (big) ctx.globalAlpha = 0.35;
        drawClip(ctx, img, X, Y, w, h, clip);
        if (big) ctx.globalAlpha = 1;
      }
      if (
        segment.line &&
        n > 2 &&
        (() => {
          const arch = window.kartItems && kartItems.arch;
          if (!arch || !arch.complete || !arch.naturalWidth) return false;
          const near = segment.p1.s,
            w = near.w * ((window.KartPictureKit && KartPictureKit.archK) || 2.7),
            h = (w * arch.naturalHeight) / arch.naturalWidth;
          if (near.y - h < clip) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, VW, clip);
            ctx.clip();
            ctx.drawImage(arch, near.x - w / 2, near.y - h, w, h);
            ctx.restore();
          }
          return true;
        })()
      ) {
      } else if ((segment.arch && n > 7) || (segment.line && n > 2)) {
        const near = segment.p1.s,
          w = near.w * 1.2,
          signHeight = near.w * (segment.line ? 0.95 : 0.8),
          top = near.y - signHeight;
        if (top < clip) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, VW, clip);
          ctx.clip();
          const pw = Math.max(2, near.w * 0.035);
          ctx.fillStyle = segment.line ? '#1C1B3A' : '#E23B4A';
          ctx.fillRect(near.x - w - pw / 2, top, pw, signHeight);
          ctx.fillRect(near.x + w - pw / 2, top, pw, signHeight);
          if (segment.line) {
            ctx.fillRect(near.x - w, top, w * 2, signHeight * 0.2);
            const cw = (w * 2) / 16;
            for (let i = 0; i < 16; i++)
              for (let j = 0; j < 2; j++)
                if ((i + j) % 2) {
                  ctx.fillStyle = '#fff';
                  ctx.fillRect(near.x - w + i * cw, top + j * signHeight * 0.1, cw, signHeight * 0.1);
                }
          } else {
            const L = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'];
            for (let i = 0; i <= 14; i++) {
              const u = i / 14,
                xx = lerp(near.x - w, near.x + w, u),
                yy = top - Math.sin(u * Math.PI) * signHeight * 0.125;
              ctx.fillStyle = L[i % 4];
              ctx.beginPath();
              ctx.arc(xx, yy, Math.max(1.5, near.w * 0.05), 0, 7);
              ctx.fill();
            }
          }
          ctx.restore();
        }
      }
      if (segment.boxes)
        for (const bx of segment.boxes)
          if (race.t > bx.gone)
            box(
              ctx,
              segment.p1.s.x + (scene * bx.x * RW * VW) / 2,
              segment.p1.s.y,
              Math.min(44, ((scene * RW * VW) / 2) * 0.2),
              t + bx.x,
              clip,
            );
      if (segment.coins)
        for (const cn of segment.coins)
          if (!mine.got.has(cn.id))
            coin(
              ctx,
              segment.p1.s.x + (scene * cn.x * RW * VW) / 2,
              segment.p1.s.y,
              ((scene * RW * VW) / 2) * 0.055,
              t,
              clip,
            );
      if (bucket[n])
        for (const sprite of bucket[n]) {
          const near = segment.p1.s,
            far = segment.p2.s,
            sx0 = lerp(near.x, far.x, sprite.pp),
            sy0 = lerp(near.y, far.y, sprite.pp),
            k = (lerp(near.sc, far.sc, sprite.pp) * RW * VW) / 2;
          if (sprite.k === 'me') {
            kart(ctx, sx0 + mine.x * k, sy0, k * 0.34, {
              col: PLAYER_COLORS[me] || '#FF2D87',
              hair: '#5A3A22',
              me: 1,
              lean: 0,
              t,
            });
            continue;
          }
          if (sprite.k === 'cpu') {
            const C = sprite.C,
              cd = n * SEG + sprite.pp * SEG - bp * SEG;
            if (cd < PZ * 0.9 || C.hide) continue;
            if (C.team != null && window.KartTeams) KartTeams.mark(ctx, sx0 + C.x * k, sy0, k, C);
            ctx.globalAlpha = C.gh ? 0.45 : 1;
            kart(ctx, sx0 + C.x * k, sy0, k * 0.34 * (C.shr > 0 ? 0.55 : 1), {
              npc: C.nid,
              col: C.col,
              hair: C.hair,
              lean: C.lean + (Math.abs(segment.curve) >= 3 ? Math.sign(segment.curve) * 0.9 : 0),
              t,
              spin: C.spinA,
            });
            ctx.globalAlpha = 1;
            if (n < 34 && Math.abs(segment.curve) >= 3 && !C.spinA)
              sparks(ctx, sx0 + C.x * k, sy0, k * 0.34, { drift: { t: C.wob > 3 ? 1.7 : 1 } }, t);
            if (n < 24 && k * 0.34 > 24 && race.cd <= 0) {
              const fs = Math.max(17, Math.min(21, k * 0.05));
              txt(ctx, C.name, sx0 + C.x * k, sy0 - k * 0.34 * 1.3, fs, '#fff', 'center', C.col);
            }
            ctx.globalAlpha = 1;
          } else if (n >= 2) {
            const ir = Math.max(7, k * (sprite.k === 'banana' ? 0.09 : 0.12));
            if (sprite.k !== 'banana') {
              ctx.globalAlpha = 0.35;
              ctx.fillStyle = sprite.k === 'red' ? '#FF6B6B' : '#7CFF8A';
              for (let j = 1; j < 4; j++) {
                ctx.beginPath();
                ctx.arc(sx0 + sprite.x * k, sy0 - ir * 0.6 + j * ir * 0.35, ir * (1 - j * 0.2), 0, 7);
                ctx.fill();
              }
              ctx.globalAlpha = 1;
            }
            icon(ctx, sprite.k, sx0 + sprite.x * k, sy0 - ir * 0.6 - (sprite.fy || 0) * k * 0.4, ir);
          }
        }
      ctx.globalAlpha = 1;
      if (segment.tun) KX.ring(ctx, race, segment, VW, viewHeight, n);
    }
    const myY = Math.min(horizonY + ((viewHeight / 2) * KartArt.camH() * CAMERA_DEPTH) / PZ + 6, viewHeight * 0.83),
      myWidth = ((((0.36 * RW * VW) / 2) * CAMERA_DEPTH) / PZ) * KartArt.camK();
    if (mine.boost > 0 || mine.inv > 0 || mine.v > MAX * 0.97) {
      const fa = mine.boost > 0 || mine.inv > 0 ? 1 : 0.45;
      ctx.strokeStyle = mine.inv > 0 ? '#FFE38A' : '#fff';
      ctx.lineWidth = 3;
      for (let i = 0; i < (fa < 1 ? 8 : 14); i++) {
        const a = (i % 2 ? 0.15 : Math.PI - 0.15) + ((i * 0.61) % 1) * (i % 2 ? 0.9 : -0.9),
          r0 = 180 + ((i * 97 + t * 1400) % 160),
          r1 = r0 + 60;
        ctx.globalAlpha = 0.45 * fa;
        ctx.beginPath();
        ctx.moveTo(VW / 2 + Math.cos(a) * r0, horizonY + 60 + Math.sin(a) * r0 * 0.8);
        ctx.lineTo(VW / 2 + Math.cos(a) * r1, horizonY + 60 + Math.sin(a) * r1 * 0.8);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    {
      const pct = mine.v / MAX,
        off = Math.abs(mine.x) > 1.02;
      race.puffs = race.puffs || [];
      if (pct > 0.1 && Math.random() < dt * (off ? 40 : 14))
        for (const sx of [-1, 1])
          race.puffs.push({
            x: VW / 2 + mine.lean * 8 + sx * myWidth * 0.22,
            y: myY - myWidth * 0.12,
            vx: sx * (20 + Math.random() * 30),
            vy: 40 + Math.random() * 30,
            t: 0,
            dust: off,
          });
      for (let i = race.puffs.length - 1; i >= 0; i--) {
        const puff = race.puffs[i];
        puff.t += dt;
        puff.x += puff.vx * dt;
        puff.y += puff.vy * dt;
        if (puff.t > 0.6) {
          race.puffs.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = (1 - puff.t / 0.6) * (puff.dust ? 0.55 : 0.35);
        ctx.fillStyle = puff.dust ? '#B98A55' : '#E8ECF4';
        ctx.beginPath();
        ctx.arc(puff.x, puff.y, 8 + puff.t * 40, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    race.myY = myY;
    if (!(race.intro > 0))
      kart(ctx, VW / 2 + mine.lean * 8, myY + Math.sin(t * 38) * 1.4 * (mine.v / MAX), myWidth, {
        col: PLAYER_COLORS[me] || '#FF2D87',
        hair: '#5A3A22',
        me: 1,
        lean: mine.lean,
        t,
        spin: mine.spinA,
        hop: KX.hopH(mine),
        sq: mine.sq,
        inv: mine.inv > 0,
        v: mine.v / MAX,
      });
    attempt(() => KartItems.draw(ctx, race, mine, VW / 2 + mine.lean * 8, myY, myWidth, t));
    if (mine.item && mine.roul <= 0 && KM.trail(mine.item) && !race.fin) {
      const ty = myY + myWidth * 0.1 + Math.sin(t * 9) * 2;
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.beginPath();
      ctx.ellipse(VW / 2 + mine.lean * 14, ty + myWidth * 0.06, myWidth * 0.1, myWidth * 0.03, 0, 0, 7);
      ctx.fill();
      icon(ctx, mine.item, VW / 2 + mine.lean * 14, ty, myWidth * 0.12);
    }
    if (mine.drift) sparks(ctx, VW / 2 + mine.lean * 8, myY, myWidth, mine, t);
    if (mine.boost > 0) flames(ctx, VW / 2 + mine.lean * 8, myY, myWidth, t);
    KX.drawParts(ctx, race);
    ctx.restore();
  } else {
    try {
      finishPicture(ctx, state, race, mine, VW, viewHeight, t, dt);
    } catch (error) {
      console.warn('kv3 post', error);
    }
  }
}
// the score lines and buttons over the race
function raceButtons(ctx, t, { G: race, Z, d: mine, N, hudWidth, hudHeight }) {
  if (!(race.intro > 0)) {
    const buttonSize = 88,
      bx = 18,
      by = 84,
      itemsEmpty = !mine.item && !(mine.roul > 0) && !!(window.kartMode && kartMode());
    if (itemsEmpty) {
      /* empty: the ITEM button shows it */
    } else if (window.kartWordsHidden && kartWordsHidden()) {
      const cx = bx + buttonSize / 2,
        cy = by + buttonSize / 2,
        gradient = ctx.createRadialGradient(cx, cy - buttonSize * 0.2, 4, cx, cy, buttonSize / 2);
      gradient.addColorStop(0, 'rgba(255,255,255,.97)');
      gradient.addColorStop(0.62, 'rgba(214,224,244,.94)');
      gradient.addColorStop(1, 'rgba(150,162,196,.96)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, buttonSize / 2, 0, 7);
      ctx.fill();
      ctx.lineWidth = 11;
      ctx.strokeStyle = '#1C1B3A';
      ctx.beginPath();
      ctx.arc(cx, cy, buttonSize / 2 + 5, 0, 7);
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.strokeStyle = mine.item ? '#FFD24A' : '#fff';
      ctx.beginPath();
      ctx.arc(cx, cy, buttonSize / 2 + 1, 0, 7);
      ctx.stroke();
    } else {
      const gradient = ctx.createLinearGradient(0, by, 0, by + buttonSize);
      gradient.addColorStop(0, 'rgba(80,140,255,.75)');
      gradient.addColorStop(1, 'rgba(28,27,84,.8)');
      ctx.fillStyle = gradient;
      rr(ctx, bx, by, buttonSize, buttonSize, 22);
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#1C1B3A';
      rr(ctx, bx, by, buttonSize, buttonSize, 22);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.strokeStyle = mine.item ? '#FFD24A' : '#fff';
      rr(ctx, bx, by, buttonSize, buttonSize, 22);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      rr(ctx, bx + 8, by + 6, buttonSize - 16, buttonSize * 0.32, 14);
      ctx.fill();
    }
    const itemKey = mine.roul > 0 ? KartArt.roul(race, mine) : mine.item;
    if (itemKey) {
      const ia = race.t - (race.itT || -9),
        is = ia < 0.35 && !mine.roul ? 1 + 0.35 * Math.sin((ia / 0.35) * Math.PI) : 1;
      ctx.save();
      ctx.translate(bx + buttonSize / 2, by + buttonSize / 2 + 3);
      ctx.scale(is, is);
      icon(ctx, /^mush/.test(itemKey) ? 'mush' : itemKey, 0, 0, 34);
      if (/^mush[23]$/.test(itemKey) && !mine.roul) txt(ctx, '×' + itemKey[4], 24, 26, 24, '#fff', 'center', '#1C1B3A');
      ctx.restore();
    }
    if (mine.item && !mine.roul) {
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 6);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#FFE36B';
      rr(ctx, bx - 4, by - 4, buttonSize + 8, buttonSize + 8, 26);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (mine.q2) {
      ctx.fillStyle = '#FFD24A';
      ctx.strokeStyle = '#1C1B3A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bx + buttonSize + 6, by + 12, 15, 0, 7);
      ctx.fill();
      ctx.stroke();
      txt(ctx, '+1', bx + buttonSize + 6, by + 13, 16, '#1C1B3A');
    }
    if (!(window.kartWordsHidden && kartWordsHidden())) {
      ctx.fillStyle = 'rgba(28,27,84,.55)';
      rr(ctx, hudWidth / 2 - 56, 22, 112, 48, 24);
      ctx.fill();
      txt(
        ctx,
        `LAP ${Math.min(race.laps, Math.max(1, race.lap + 1))}/${race.laps}`,
        hudWidth / 2,
        47,
        25,
        race.lap >= race.laps - 1 ? '#FF9AD0' : '#fff',
      );
    }
    {
      const R = 58,
        cx = hudWidth - 80,
        cy = 92,
        [x0, x1, y0, y1] = race.mb,
        sk = (R * 1.7) / Math.max(x1 - x0, y1 - y0),
        mx = (x0 + x1) / 2,
        my = (y0 + y1) / 2,
        P = ([a, b]) => [cx + (a - mx) * sk, cy + (b - my) * sk];
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < N; i += 6) {
        const [a, b] = P(race.map[i]);
        i ? ctx.lineTo(a, b) : ctx.moveTo(a, b);
      }
      ctx.closePath();
      ctx.lineWidth = 11;
      ctx.strokeStyle = 'rgba(28,27,84,.55)';
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(255,255,255,.92)';
      ctx.stroke();
      for (const rival of race.cpu) {
        if (rival.hide) continue;
        const [a, b] = P(race.map[Math.floor(rival.z / SEG) % N]);
        ctx.fillStyle = rival.col;
        ctx.beginPath();
        ctx.arc(a, b, 5, 0, 7);
        ctx.fill();
      }
      const [a, b] = P(race.map[Math.floor((mine.z + PZ) / SEG) % N]);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(a, b, 10, 0, 7);
      ctx.fill();
      ctx.fillStyle = PLAYER_COLORS[me] || '#FF2D87';
      ctx.beginPath();
      ctx.arc(a, b, 7, 0, 7);
      ctx.fill();
    }
    KX.list(ctx, race, mine, t, Z, PZ);
    ctx.fillStyle = 'rgba(28,27,84,.55)';
    rr(ctx, 20, hudHeight - 66, window.kartWordsHidden && kartWordsHidden() ? 262 : 130, 46, 14);
    ctx.fill();
    if (window.kartWordsHidden && kartWordsHidden())
      txt(
        ctx,
        `LAP ${Math.min(race.laps, Math.max(1, race.lap + 1))}/${race.laps}`,
        152,
        hudHeight - 43,
        26,
        race.lap >= race.laps - 1 ? '#FF9AD0' : '#fff',
        'left',
      );
    coin(ctx, 46, hudHeight - 26, 11, t, 1e9);
    {
      const ca = race.t - (race.cbT || -9),
        cs = ca < 0.3 ? 1 + 0.3 * Math.sin((ca / 0.3) * Math.PI) : 1;
      ctx.save();
      ctx.translate(62, hudHeight - 43);
      ctx.scale(cs, cs);
      txt(ctx, `× ${mine.coins}`, 0, 0, 28, mine.coins >= 10 ? '#FFD24A' : '#fff', 'left');
      ctx.restore();
    }
    if (race.lastPl !== race.place) {
      KX.placeChg(race, race.lastPl, race.place);
      race.lastPl = race.place;
      race.plT = race.t;
    }
    const bz = race.t - (race.plT || -9) < 0.5 ? 1 + Math.sin(((race.t - race.plT) / 0.5) * Math.PI) * 0.35 : 1;
    const PI2 = placeBadge(race.place);
    ctx.save();
    ctx.translate(hudWidth - 10 - PI2.w * 0.36, hudHeight - 58);
    ctx.scale(bz * 0.72, bz * 0.72);
    ctx.drawImage(PI2.cv, -PI2.w / 2, -PI2.h + 70, PI2.w, PI2.h);
    ctx.restore();
  }
}
// little words that float up and fade
function popUps(ctx, { G, dt, hudWidth, hudHeight }) {
  for (let i = G.pops.length - 1; i >= 0; i--) {
    const pop = G.pops[i];
    pop.t += dt;
    if (pop.t > 1.3) {
      G.pops.splice(i, 1);
      continue;
    }
    const k = pop.t < 0.32 ? KX.ease.el(pop.t / 0.32) : 1;
    ctx.globalAlpha = Math.max(0, Math.min(1, (1.3 - pop.t) / 0.14, pop.t / 0.05));
    ctx.save();
    ctx.translate(hudWidth / 2, hudHeight * 0.3 - Math.max(0, pop.t - 0.5) * 30);
    ctx.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k);
    ctx.rotate(-0.05);
    txt(ctx, pop.s, 0, 0, pop.size, pop.col, 'center', '#1C1B3A');
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
// the countdown and GO
function startLights(ctx, race, horizonY, hudWidth) {
  const waiting = race.kl?.wait && !race.kl.goAt; // for the other phone: no 3 on its sign yet
  if (!(race.intro > 0) && !waiting && (race.cd > 0 || race.goT > 0)) {
    const n = Math.ceil(race.cd),
      go = race.cd <= 0,
      fr = go ? 0 : 1 - (race.cd - (n - 1));
    ctx.save();
    ctx.translate(hudWidth / 2, horizonY - 10);
    const sc0 = go ? 1.15 : 1.5 - fr * 0.45;
    ctx.scale(sc0, sc0);
    ctx.globalAlpha = go ? Math.max(0, Math.min(1, race.goT / 0.5)) : 1;
    txt(ctx, go ? 'GO!' : String(n), 0, 0, 130, go ? '#3DD68C' : n === 1 ? '#FFD24A' : '#fff', 'center', '#1C1B3A');
    ctx.restore();
    ctx.globalAlpha = 1;
    if (!go && n === 3) txt(ctx, 'Get ready', hudWidth / 2, horizonY + 78, 24, '#fff', 'center', '#1C1B3A');
  }
}
// who hit whom
function itemNews(ctx, t, { G, dt, hudWidth, hudHeight }) {
  if (G.cs && G.cs.length) {
    for (const q of G.cs) {
      q.t += dt;
      coin(
        ctx,
        hudWidth / 2 + Math.cos(q.a) * q.t * 300,
        hudHeight - 170 + Math.sin(q.a) * q.t * 300 + q.t * q.t * 520,
        12,
        t,
        1e9,
      );
    }
    G.cs = G.cs.filter(q => q.t < 0.9);
  }
}
// a flashing sign when something is coming from behind
function itemWarning(ctx, t, race, hudHeight) {
  if (race.inc && !race.fin) {
    const bl = Math.floor(t * 8) % 2;
    ctx.save();
    ctx.translate(74, hudHeight - 150);
    ctx.fillStyle = bl ? '#FF3B30' : '#FFD24A';
    ctx.strokeStyle = '#1C1B3A';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(36, 26);
    ctx.lineTo(-36, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    icon(ctx, 'red', 74, hudHeight - 140, 17);
    txt(ctx, 'SHELL!', 74, hudHeight - 104, 17, '#fff', 'center', '#1C1B3A');
  }
}
/* Kart Dash: the race itself */
arcDefine('kart', {
  title: 'Kart Dash',
  blurb: 'Three laps against 7 other karts.',
  c1: '#F77F00',
  c2: '#D62828',
  how: 'Hold your phone sideways and turn it like a steering wheel. Hold DRIFT in a turn, then let go for a boost. Drive through ? boxes and tap ITEM to use what you got. Swipe down on ITEM to throw back.',
  rules: [
    'Finish 3 laps as high up the field as you can',
    'Turn the phone like a wheel to steer. No motion? Touch the race and slide left or right.',
    'Hold DRIFT in a turn, then let go for a boost. The longer you slide, the bigger it is: blue, orange, pink sparks.',
    'Drive through ? boxes and tap ITEM to use what you got. Swipe up on it to throw ahead, down to throw back.',
    'Shells hit karts, a banana makes them slip, a mushroom is a boost, and a star keeps you safe.',
    'Coins make you a little faster, up to 10. A hit costs you 3.',
    'Rocket start: hold DRIFT when the countdown shows 2 and let go on GO.',
  ],
  icon: arcadeIcon(
    '#F77F00',
    '<path d="M2 34L15 8h8l13 26z" fill="#555"/><path d="M19 10v24" stroke="#fff" stroke-width="1" stroke-dasharray="2 2"/><rect x="13" y="22" width="12" height="9" rx="3" fill="#FF2D87"/><circle cx="19" cy="20" r="3" fill="#FFD60A"/>',
  ),
  init(state) {
    const random = state.rnd;
    state.T = 300;
    sprites();
    try {
      KartExtras.env({
        KX,
        SPR,
        KA,
        SEG,
        VW,
        myName: () => {
          try {
            return nameOf(me);
          } catch (_) {
            return 'YOU';
          }
        },
        myCol: () => PLAYER_COLORS[me] || '#FF2D87',
      });
      KartExtras.install();
      try {
        KartTrackKit.install(SPR);
      } catch (error) {
        console.warn('ktrk', error);
      }
      KartExtras.pre(state);
    } catch (error) {
      console.warn('k18', error);
    }
    try {
      KartTeams.env({
        store,
        me,
        pop,
        ars: () => ARS,
        myName: () => {
          try {
            return nameOf(me);
          } catch (_) {
            return '';
          }
        },
      });
    } catch (error) {
      console.warn('k19', error);
    }
    try {
      KartModes.env({ PZ, SEG, KA, pop, ars: () => ARS });
      KartModes.pre(state);
    } catch (error) {
      console.warn('k17', error);
    }
    try {
      KartTracks.env({ KX, SPR, ART, FOG, FC, KA, ars: () => ARS });
      KartTracks.pre(state);
    } catch (error) {
      console.warn('k16', error);
    }
    const segs = build(random),
      count = segs.length;
    const tc = segs.reduce((a, s) => a + s.curve, 0) || 1,
      hk = (2 * Math.PI) / tc;
    let hd = 0,
      mx = 0,
      my = 0;
    const map = [];
    for (const segment of segs) {
      hd += segment.curve * hk;
      mx += Math.sin(hd);
      my -= Math.cos(hd);
      map.push([mx, my]);
    }
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const [a, b] of map) {
      x0 = Math.min(x0, a);
      x1 = Math.max(x1, a);
      y0 = Math.min(y0, b);
      y1 = Math.max(y1, b);
    }
    const race = (state.G = {
      segs,
      N: count,
      LEN: count * SEG,
      map,
      mb: [x0, x1, y0, y1],
      t: 0,
      pops: [],
      haz: [],
      shells: [],
    });
    race.me = {
      z: 0,
      x: 0,
      v: 0,
      steer: 0,
      hold: 0,
      drift: null,
      boost: 0,
      spin: 0,
      spinA: 0,
      inv: 0,
      item: null,
      roul: 0,
      coins: 0,
      got: new Set(),
      crashCD: 0,
      lean: 0,
      hop: 0,
      shake: 0,
      bg: 0,
      wraps: 0,
      tot: 0,
    };
    const TOPS = KX.tops(random);
    race.cpu = RIVALS.map(([col, hair], i) => ({
      nid: i,
      name: ['Pip', 'Zee', 'Bo', 'Kit', 'Rue', 'Mo', 'Vi'][i],
      col,
      hair,
      z: PZ + SEG * (window.Kart3D ? 0.6 + (6 - i) * 0.5 : 3 + (6 - i) * 2),
      x: [-0.5, 0.5][i % 2] * (1 - 0.1 * (i % 3)),
      v: 0,
      top: window.Kart3D ? 1 + (TOPS[i] - 1) * 0.85 : TOPS[i],
      rk: TOPS[i] >= 1.12 && random() < 0.7,
      spin: 0,
      spinA: 0,
      wob: random() * 6,
      wraps: 0,
      lean: 0,
    }));
    race.place = 8;
    race.cd = 3;
    race.goT = 0;
    race.laps = 3;
    race.lap = -1;
    race.rt = 0;
    race.flash = 0;
    try {
      KartLive.env({
        KM,
        spinOut,
        PZ,
        SEG,
        MAX,
        pop,
        KA,
        PCOL: PLAYER_COLORS,
        store,
        me,
        other,
        nameOf,
        ars: () => ARS,
      });
      KartLive.init(state, race);
    } catch (error) {
      console.warn('k15', error);
    }
    try {
      KartModes.init(state, race);
    } catch (error) {
      console.warn('k17', error);
    }
    try {
      KartExtras.init(state, race);
      KartAgainst.init(race);
    } catch (error) {
      console.warn('k18', error);
    }
    try {
      KartTeams.init(state, race);
      KartTeams.tt(state, race);
    } catch (error) {
      console.warn('k19', error);
    }
    const hud = document.getElementById('archud');
    if (hud) hud.style.visibility = 'hidden';
  },
  hud: state => `${Math.max(0, Math.ceil(state.T - state.t))}s`,
  rival: state => KartAgainst.score(state),
  freeWords: state => KartRaces.result(state),
  freeRecord: state => KartRaces.record(state),
  down(state, p) {
    const race = state.G;
    if (!race) return;
    if (race.fin) {
      if (race.fin.t > 1.2) {
        if (window.KartModes && state.gp && KartModes.next(state)) return;
        race.fin.t = Math.max(race.fin.t, 5.9);
        state.over = true;
        KA.sfx('tap');
      }
      return;
    }
    const px = (p.x * VW) / 100,
      py = (p.y / state.H) * (state.VH || 960);
    if (window.KartExtras && KartExtras.skip(state)) return;
    if (Math.hypot(px - 62, py - 128) < 58) {
      this.use(state);
      return;
    }
    state.dr = { x0: p.x, lx: p.x, y0: p.y, ly: p.y, tx: race.me.x, t0: performance.now(), mv: 0 };
  },
  move(state, p) {
    const D = state.dr;
    if (!D) return;
    D.mv = Math.max(D.mv, Math.abs(p.x - D.x0));
    // past the sharpest turn the middle comes along, so the way back steers at once
    D.x0 = clamp(D.x0, p.x - KM.R, p.x + KM.R);
    D.tx = clamp(D.tx + (p.x - D.lx) / 20, -0.95, 0.95);
    D.lx = p.x;
    D.ly = p.y;
  },
  up(state) {
    const D = state.dr;
    state.dr = null;
    if (!D || !state.G) return;
    if (state.G.cd > 0) {
      if (state.G.cd < 0.3 && state.G.h0 != null && state.G.h0 <= 2.1 && state.G.h0 >= 1.05) state.G.rk = 1;
      return;
    }
    if (window.kartMode && kartMode()) return; // ITEM has its own button: a touch on the race only steers
    const dy = D.ly - D.y0,
      q = performance.now() - D.t0;
    if (Math.abs(dy) > state.H * 0.06 && D.mv < 9 && q < 450) this.use(state, dy < 0 ? 1 : -1);
    else if (D.mv < 3 && q < 300) this.use(state);
  },
  use(state, dir) {
    const race = state.G,
      mine = race.me;
    if (window.KartTrackKit && KartTrackKit.stop(race, mine)) return;
    if (!mine.item || mine.roul > 0) return;
    let item = mine.item;
    if (item === 'mush3' || item === 'mush2') {
      mine.item = item === 'mush3' ? 'mush2' : 'mush';
      item = 'mush';
    } else {
      mine.item = null;
      if (mine.q2) {
        mine.q2 = 0;
        mine.roul = 1.1;
      }
    }
    if (item === 'mush') {
      mine.boost = Math.max(mine.boost, 1.15);
      mine.mush = 1.15;
      KA.sfx('boost', { tier: 2 });
      KV(15);
      race.itT = race.t;
    }
    if (item === 'star') {
      mine.inv = 7.5;
      pop(race, 'STAR POWER!', '#FFD24A');
      KA.sfx('star');
      KX.react('cheer', 1.2);
    }
    if (item === 'banana') {
      KM.throwBanana(race, mine, dir === 1 ? 1 : -1);
      KA.sfx('banana');
    }
    if (item === 'shell' || item === 'red') {
      KM.throwShell(race, mine, item, dir === -1 ? -1 : 1);
      KA.sfx('shell');
    }
    if (!KartItems.E) KartItems.env({ PZ, SEG, pop, KA, KV, KX });
    if (race.kl) KartLive.used(state, race, mine, item, dir);
    if (KartItems.use(state, race, mine, item)) return;
    if (item === 'bolt') {
      for (const rival of race.cpu) {
        rival.spin = Math.max(rival.spin, 0.6 + state.rnd() * 0.3);
        rival.v *= 0.6;
        rival.shr = 4.5;
      }
      mine.shake = 0.4;
      race.flash = 0.45;
      pop(race, 'LIGHTNING!', '#FFE94A');
      KA.sfx('bolt');
      KV(50);
    }
  },
  step(state, dt) {
    const race = state.G;
    if (!race) return;
    if (race.kl) KartLive.step(state, race, dt);
    if (window.KartExtras) KartExtras.step(state, race, dt);
    if (race.tt) KartModes.step(state, race, dt);
    if (window.KartTeams) KartTeams.step(state, race, dt);
    if (typeof ARS !== 'undefined' && ARS && ARS.quitAsk) return;
    if (state.t >= state.T) {
      state.over = true;
      return;
    }
    race.t += dt;
    const mine = race.me,
      trackLength = race.LEN;
    if (race.intro > 0) {
      race.intro = Math.max(0, race.intro - dt);
      return;
    }
    if (race.cd > 0) {
      const c0 = race.cd;
      race.cd -= dt;
      if (state.dr) {
        if (race.h0 == null) race.h0 = c0;
      } else if (!race.rk) race.h0 = null;
      const inTime = from => from != null && from <= 2.1 && from >= 1.05;
      if (KT.held) race.driftFrom ??= c0;
      else {
        if (c0 < 0.3 && inTime(race.driftFrom)) race.rk = 1; // let go just before GO counts too
        race.driftFrom = null;
      }
      if (!race.b3 && c0 < 2.95) {
        race.b3 = 1;
        KA.sfx('beep');
      }
      if (Math.ceil(c0) !== Math.ceil(race.cd) && race.cd > 0) KA.sfx('beep');
      if (race.cd <= 0) {
        race.goT = 0.9;
        KA.sfx('go');
        KA.music(1);
        attempt(() => (KA.mus.bpm = KartTracks.bpm()));
        if (race.rk || inTime(race.driftFrom) || (state.dr && inTime(race.h0))) {
          mine.boost = 1.6;
          mine.v = MAX * 0.5;
          pop(race, 'ROCKET START!', '#FFAE3D', 60);
          KA.sfx('boost', { tier: 3 });
          KV(30);
          KX.react('cheer', 1.2);
        } else if (KT.falseStart(state) && race.h0 > 2.1) {
          mine.spin = 0.7;
          pop(race, 'TOO EARLY!', '#FF6B8A', 56);
          KA.sfx('spin');
          KX.react('shocked', 1);
        }
      }
      return;
    }
    race.goT = Math.max(0, race.goT - dt);
    if (race.hs > 0) {
      race.hs -= dt;
      return;
    }
    if (race.fin) {
      race.fin.t += dt;
      mine.v = Math.max(0, mine.v - MAX * 0.5 * dt);
      mine.z += mine.v * dt;
      if (mine.z >= trackLength) mine.z -= trackLength;
      mine.steer *= 0.9;
      if (race.fin.t > 6) {
        if (!(window.KartModes && KartModes.next(state))) state.over = true;
      }
      return;
    }
    race.rt += dt;
    const seg = findSeg(race, mine.z + PZ),
      pct = mine.v / MAX,
      dx = dt * 2 * pct;
    const stk = KT.steer(state, KM.stick(state)),
      steerAssist = 0,
      edge = 0;
    // no hidden steering for the player
    mine.stk = stk;
    {
      const want = clamp(stk + steerAssist + edge, -1.25, 1.25);
      mine.steer += (want - mine.steer) * Math.min(1, dt * (window.KartExtras ? KartExtras.grip(race, mine, seg) : 11));
    }
    let steer = mine.steer;
    if (mine.spin > 0) {
      mine.spin -= dt;
      mine.spinA += dt * 14;
      steer = 0;
      if (mine.spin <= 0) mine.spinA = 0;
    }
    const off = Math.abs(mine.x) > 1.02;
    if (!mine.drift) {
      if (KT.drifts(state) && Math.abs(stk) > KT.driftFrom() && pct > 0.5 && mine.spin <= 0 && !off) {
        mine.hold += dt;
        if (mine.hold > 0.12) {
          mine.drift = { dir: Math.sign(stk), t: 0, back: 0 };
          mine.hop = mine.hop0 = 0.24;
          KA.sfx('hop');
          KV(8);
        }
      } else mine.hold = 0;
    } else {
      const ot = mine.drift.t,
        inw = stk * mine.drift.dir;
      // the first boost takes 0.4 seconds, with a gentle turn too; the larger ones take a clear turn
      mine.drift.t += dt * (ot < 0.8 && inw > 0.1 ? 2 : inw > 0.45 ? 1.6 : 0.65) * KartArt.w().dr;
      // turned the other way: this drift ends and the next one goes where you steer. A drift that has just begun
      // gives in to a small turn, later it takes a clear one
      mine.drift.back = inw < (ot < 0.6 ? -0.2 : -0.5) ? mine.drift.back + dt : 0;
      for (const th of [0.8, 1.5, 2.4])
        if (ot < th && mine.drift.t >= th) {
          KA.sfx('tier', { tier: [0.8, 1.5, 2.4].indexOf(th) + 1 });
          KV(8);
        }
      steer = mine.drift.dir * (0.5 + 0.62 * clamp(inw, -1, 1)) + steerAssist * 0.6;
      const end = !KT.drifts(state) || off || pct < 0.35 || mine.spin > 0 || mine.drift.back > 0.12;
      if (end) {
        const t = mine.drift.t,
          tier = t >= 2.4 ? 3 : t >= 1.5 ? 2 : t >= 0.8 ? 1 : 0;
        if (tier && !off && mine.spin <= 0) {
          mine.boost = Math.max(mine.boost, [0, 0.6, 1.05, 1.55][tier]);
          if (tier >= 3) pop(race, 'ULTRA BOOST!', '#FF5FB8', 46);
          KA.sfx('boost', { tier });
          KV(15);
          if (tier >= 2) KX.react('cheer', 0.9);
        }
        mine.drift = null;
        mine.hold = 0;
      }
    }
    if (mine.hop > 0) {
      mine.hop = Math.max(0, mine.hop - dt);
      if (mine.hop <= 0 && mine.hopBig) {
        mine.hopBig = 0;
        mine.sq = 0.32;
        KA.sfx('land');
        KV(18);
      }
    }
    mine.x += steer * dx * 1.05;
    mine.x -= dx * pct * seg.curve * KM.CF;
    mine.lean = lerp(mine.lean, mine.drift ? mine.drift.dir * 1.25 + steer * 0.2 : steer, Math.min(1, dt * 8));
    let top =
      MAX *
      KartArt.w().m *
      (window.KartExtras ? KartExtras.wm() : 1) *
      (1 + mine.coins * 0.01 + (mine.inv > 0 ? 0.14 : 0) + (race.place >= 5 ? 0.012 * (race.place - 4) : 0));
    if (off && mine.inv <= 0 && !(mine.mush > 0))
      top = MAX * (mine.boost > 0 ? 0.8 : 0.62 * KartArt.w().off * (window.KartExtras ? KartExtras.wo() : 1));
    if (window.KartExtras) top = KartExtras.top(race, mine, seg, top, off, MAX);
    if (mine.boost > 0) {
      mine.boost -= dt;
      top = Math.max(top, MAX * 1.32);
      mine.v = Math.min(top, mine.v + MAX * 1.6 * dt);
    }
    if (mine.inv > 0) mine.inv -= dt;
    if (mine.mush > 0) mine.mush -= dt;
    if (KartArt.brake(state)) mine.v = Math.max(0, mine.v - MAX * 1.1 * dt);
    else if (mine.v < top)
      mine.v = KartArt.gas(state)
        ? Math.min(top, mine.v + ACCELERATION * KartArt.w().a * dt * (1 - pct * 0.35))
        : Math.max(0, mine.v - MAX * 0.22 * dt);
    else mine.v = Math.max(top, mine.v - (off ? MAX * 1.2 : MAX * 0.5) * dt);
    const depthBefore = mine.z;
    mine.z += mine.v * dt;
    if (mine.z >= trackLength) {
      mine.z -= trackLength;
      mine.wraps++;
    }
    mine.x = clamp(mine.x, -1.3, 1.3);
    mine.tot = mine.wraps * trackLength + mine.z;
    state.score = Math.min(900, Math.round((mine.tot / SEG) * 0.25));
    {
      const kz = (mine.z + PZ) % trackLength,
        k0 = (depthBefore + PZ) % trackLength;
      if (k0 < LINE * SEG && kz >= LINE * SEG) {
        race.lap++;
        if (race.lap >= race.laps) {
          race.fin = { t: 0, place: race.place, time: race.rt };
          state.score = (9 - race.place) * 1000 + Math.max(0, Math.round((100 - race.rt) * 10));
          pop(race, 'FINISH!', '#FFD24A', 72);
          KA.sfx('whistle');
          KA.music(0);
          KV([20, 40, 60]);
          race.inc = null;
          mine.drift = null;
        } else if (race.lap === race.laps - 1) {
          pop(race, 'FINAL LAP!', '#FF5FB8', 64);
          KA.sfx('final');
          KA.mus.bpm = (window.KartTracks ? KartTracks.bpm() : 138) + 18;
        } else if (race.lap > 0) {
          pop(race, 'LAP ' + (race.lap + 1), '#fff', 60);
          KA.sfx('lap');
        }
      }
    }
    const playerSegment = findSeg(race, mine.z + PZ);
    if (mine.crashCD > 0) mine.crashCD -= dt;
    for (const sp of playerSegment.sp)
      if (sp.solid && mine.crashCD <= 0 && Math.abs(sp.x - mine.x) < sp.w * 0.3 + 0.1 && Math.abs(mine.x) > 1) {
        mine.crashCD = 0.7;
        mine.shake = 0.45;
        if (mine.inv > 0) {
          pop(race, 'SMASH!', '#FFB070', 48);
          KA.sfx('hit');
        } else {
          mine.v = MAX * 0.16;
          mine.drift = null;
          mine.x += sp.x > mine.x ? -0.15 : 0.15;
          KA.sfx('bonk');
          KV(40);
          race.hs = 0.07;
          KX.react('shocked', 1);
          pop(race, 'BONK!', '#FF6B8A', 52);
        }
      }
    if (
      playerSegment.pad !== undefined &&
      Math.abs(playerSegment.pad - mine.x) < 0.22 &&
      mine.spin <= 0 &&
      race.t - (mine.padT || 0) > 0.4
    ) {
      mine.padT = race.t;
      if (mine.boost < 0.8) {
        mine.boost = 0.8;
        KA.sfx('boost', { tier: 1 });
        KV(12);
      }
    }
    if (playerSegment.ramp && mine.spin <= 0 && race.t - (mine.rampT || 0) > 1.2 && pct > 0.4) {
      mine.rampT = race.t;
      mine.hop = mine.hop0 = 0.55;
      mine.hopBig = 1;
      mine.boost = Math.max(mine.boost, 0.9);
      KA.sfx('jump');
      KV(15);
    }
    if (playerSegment.boxes)
      for (const box of playerSegment.boxes)
        if (race.t > box.gone && Math.abs(box.x - mine.x) < 0.2) {
          box.gone = race.t + 2.2;
          KX.burst(
            race,
            VW / 2 + (box.x - mine.x) * 120,
            (race.myY || 600) - 70,
            14,
            ['#FF5FB8', '#FFD24A', '#4FB8FF', '#3DD68C', '#fff'],
            420,
            0.6,
          );
          KA.sfx('box');
          KV(12);
          if (!mine.item && mine.roul <= 0) {
            mine.roul = 1.1;
          } else if (mine.item && !mine.q2) {
            mine.q2 = 1;
          }
        }
    if (playerSegment.coins)
      for (const coin of playerSegment.coins)
        if (!mine.got.has(coin.id) && Math.abs(coin.x - mine.x) < 0.2) {
          mine.got.add(coin.id);
          if (mine.coins < 10) mine.coins++;
          race.cbT = race.t;
          KA.sfx('coin');
          KX.burst(race, VW / 2, (race.myY || 600) - 60, 6, ['#FFE36B', '#FFF7C2'], 260, 0.45, 300);
        }
    if (mine.z < depthBefore) mine.got.clear();
    if (mine.roul > 0) {
      const roul = mine.roul;
      mine.roul -= dt;
      if (mine.roul > 0 && Math.floor(roul * 13) !== Math.floor(mine.roul * 13)) KA.sfx('roul');
      if (mine.roul <= 0) {
        const IW = KartItems.odds(race.place);
        let q = state.rnd() * 100;
        mine.item = 'mush';
        for (const [k, w] of IW) {
          q -= w;
          if (q <= 0) {
            mine.item = k;
            break;
          }
        }
        KA.sfx('item');
        KV(12);
        race.itT = race.t;
      }
    }
    KartItems.tick(race, mine, dt);
    mine.shake = Math.max(0, mine.shake - dt);
    mine.bg += seg.curve * pct * dt * 16;
    let ahead = 0;
    race.slipN = 0;
    for (const rival of race.cpu) {
      if (rival.gh) continue;
      const cs = findSeg(race, rival.z);
      if (rival.spin > 0) {
        rival.spin -= dt;
        rival.spinA += dt * 14;
        rival.v *= 0.96;
      } else rival.spinA = 0;
      const gap = (mine.tot + PZ - (rival.wraps * trackLength + rival.z)) / trackLength,
        rub = KX.rub(gap, race);
      if (rival.bt == null) {
        rival.bt = 4 + state.rnd() * 8;
        rival.bo = rival.rk ? 1.3 : 0;
      }
      rival.bt -= dt;
      if (rival.bo > 0) rival.bo -= dt;
      if (rival.bt <= 0) {
        rival.bt = 6 + state.rnd() * 7;
        rival.bo = 1;
      }
      rival.v +=
        (MAX *
          (rival.shr > 0 ? 0.72 : 1) *
          (window.KartExtras ? KartExtras.cpuF(cs, rival) : 1) *
          (rival.top + rub + (rival.bo > 0 ? 0.2 : 0)) *
          (0.96 + 0.04 * Math.sin(race.t * 0.7 + rival.wob)) -
          rival.v) *
        Math.min(1, dt * (rival.v < MAX * 0.7 ? 1.1 : 0.8));
      if (window.Kart3D && window.kartWordsHidden && kartWordsHidden() && race.me && race.t < 4)
        rival.v = Math.min(rival.v, race.me.v * 1.04 + MAX * 0.03);
      rival.z += rival.v * dt;
      if (rival.z >= trackLength) {
        rival.z -= trackLength;
        rival.wraps++;
      }
      let want = clamp(-cs.curve * 0.08, -0.6, 0.6) + Math.sin(race.t * 0.4 + rival.wob) * 0.35;
      for (const h of race.haz) {
        let q2 = h.z - rival.z;
        if (q2 < -trackLength / 2) q2 += trackLength;
        if (q2 > 0 && q2 < SEG * 9 && Math.abs(h.x - rival.x) < 0.38) {
          want = clamp(h.x + (rival.x < h.x ? -0.55 : 0.55), -0.9, 0.9);
          break;
        }
      }
      rival.x += (want - rival.x) * dt * 1.6;
      rival.lean = lerp(rival.lean, clamp((want - rival.x) * 3, -1, 1), dt * 4);
      const ct = rival.wraps * trackLength + rival.z,
        aheadNow = ct - (mine.tot + PZ);
      if (aheadNow > SEG && aheadNow < SEG * 7 && Math.abs(rival.x - mine.x) < 0.2) race.slipN = 1;
      if (rival.it == null) rival.it = 6 + state.rnd() * 10;
      if (!rival.rem) rival.it -= dt;
      if (rival.it <= 0) {
        rival.it = 9 + state.rnd() * 9;
        if (aheadNow > SEG * 4 && aheadNow < SEG * 40 && rival.spin <= 0 && race.haz.length < 5)
          race.haz.push({ z: rival.z - SEG, x: rival.x, t0: race.t - 2 });
      }
      if (!rival.gh && Math.abs(aheadNow) < SEG * 0.7 && Math.abs(rival.x - mine.x) < 0.3) {
        if (mine.inv > 0 || rival.shr > 0) {
          if (rival.spin <= 0) {
            rival.spin = 0.95;
            rival.v *= 0.3;
            pop(race, mine.inv > 0 ? 'POW!' : 'SQUISH!', '#FFD24A', 48);
            KA.sfx('hit');
          }
        } else {
          const push = mine.x < rival.x ? -1 : 1;
          mine.x += push * 0.04 * KartArt.w().p;
          rival.x -= (push * 0.04) / KartArt.w().p;
          if (aheadNow > 0) mine.v = Math.min(mine.v, rival.v * 0.92);
          if (race.t - (race.bumpT || 0) > 0.5) {
            race.bumpT = race.t;
            KA.sfx('bump');
            KV(10);
            mine.shake = Math.max(mine.shake, 0.12);
          }
        }
      }
      for (let i = race.haz.length - 1; i >= 0; i--) {
        const h = race.haz[i];
        if (!(h.fly > 0) && Math.abs(rival.z - h.z) < SEG * 0.6 && Math.abs(rival.x - h.x) < 0.24) {
          rival.spin = 0.95;
          rival.v *= 0.35;
          race.haz.splice(i, 1);
        }
      }
      if (ct > mine.tot + PZ) ahead++;
    }
    race.place = ahead + 1;
    if (window.kartWordsHidden && kartWordsHidden() && window.Kart3D) {
      const cs2 = race.cpu.filter(C => !C.gh && !C.hide),
        TH = 0.3,
        ZQ = SEG * 0.8,
        cl2 = v => Math.max(-1.05, Math.min(1.05, v));
      for (let i = 0; i < cs2.length; i++) {
        const A = cs2[i],
          ta = A.wraps * trackLength + A.z;
        for (let j = i + 1; j < cs2.length; j++) {
          const B = cs2[j],
            dz = ta - (B.wraps * trackLength + B.z);
          if (Math.abs(dz) > ZQ) continue;
          const dx = A.x - B.x;
          if (Math.abs(dx) >= TH) continue;
          const o = TH - Math.abs(dx),
            sg = dx >= 0 ? 1 : -1,
            fa = A.rem ? 0 : B.rem ? 1 : 0.5;
          A.x = cl2(A.x + sg * o * fa);
          B.x = cl2(B.x - sg * o * (1 - fa));
          if (dz > 0) {
            if (!B.rem) B.v = Math.min(B.v, A.v * 0.985);
          } else if (!A.rem) A.v = Math.min(A.v, B.v * 0.985);
          A.bumpT = B.bumpT = race.t;
        }
      }
      for (const C of cs2) {
        const q = C.wraps * trackLength + C.z - (mine.tot + PZ);
        if (Math.abs(q) > ZQ) continue;
        const dx = mine.x - C.x;
        if (Math.abs(dx) >= TH) continue;
        const o = TH - Math.abs(dx),
          sg = dx >= 0 ? 1 : -1,
          fm = C.rem ? 1 : 0.4;
        mine.x += sg * o * fm;
        if (!C.rem) C.x = cl2(C.x - sg * o * (1 - fm));
        C.bumpT = mine.bumpT = race.t;
      }
    }
    race.shT = (race.shT == null ? 16 : race.shT) - dt;
    if (race.shT <= 0 && !race.inc) {
      race.shT = 17 + state.rnd() * 10;
      if (race.place <= 2 && mine.spin <= 0 && !race.fin) race.inc = { t: 1.9 };
    }
    if (race.inc) {
      const i0 = race.inc.t;
      race.inc.t -= dt;
      if (Math.floor(i0 * 5) !== Math.floor(race.inc.t * 5)) {
        playEffect('tick', { vol: 0.3, pitch: 1.6 });
      }
      if (race.inc.t <= 0) {
        race.inc = null;
        if (mine.inv > 0) {
          pop(race, 'NO EFFECT!', '#FFD24A', 46);
        } else if (mine.item && mine.roul <= 0 && KM.trail(mine.item)) {
          mine.item = null;
          if (mine.q2) {
            mine.q2 = 0;
            mine.roul = 1.1;
          }
          pop(race, 'BLOCKED!', '#7CFF8A', 52);
          playEffect('clack');
        } else spinOut(race, mine, 'RED SHELL!', 1);
      }
    }
    mine.slip = race.slipN && mine.boost <= 0 && mine.spin <= 0 ? (mine.slip || 0) + dt : 0;
    if (mine.slip > 1.2) {
      mine.slip = 0;
      mine.boost = Math.max(mine.boost, 0.75);
      KA.sfx('boost', { tier: 1 });
    }
    for (let i = race.haz.length - 1; i >= 0; i--) {
      const h = race.haz[i],
        q = mine.z + PZ - h.z;
      if (Math.abs(q) < SEG * 0.6 && Math.abs(mine.x - h.x) < 0.24 && !(h.fly > 0) && race.t - h.t0 > 0.5) {
        spinOut(race, mine, 'BANANA!', 1);
        race.haz.splice(i, 1);
      }
    }
    KM.tick(state, race, mine, dt);
  },
  draw(c, state, t) {
    treeProps();
    const race = state.G;
    if (!race) return;
    try {
      this.drawFlat(c, state, t);
    } finally {
      if (race.intro > 0 && window.Kart3D && Kart3D.on) {
        attempt(() => KT.tick());
      }
      if (!(race.intro > 0)) {
        attempt(() => KT.draw(c, state));
        attempt(() => KartArt.draw(c, state, VW, FONT));
        attempt(() => KartLive.draw(c, state, VW, FONT));
        attempt(() => KartTracks.draw(c, state, VW, FONT));
        attempt(() => KartModes.draw(c, state, VW, FONT));
        attempt(() => KartTeams.draw(c, state, VW, FONT));
      }
      attempt(() => KartExtras.draw(c, state, VW, FONT));
    }
  },
  drawFlat(ctx, state, t) {
    const race = state.G;
    {
      const hud = document.getElementById('archud');
      if (hud && hud.style.visibility !== 'hidden') hud.style.visibility = 'hidden';
    }
    const canvas = ctx.canvas,
      zoom = canvas.width / VW,
      viewHeight = canvas.height / zoom,
      horizonY = Math.round(viewHeight * 0.4);
    state.VH = viewHeight;
    t = t / 1000;
    const dt = Math.min(0.05, Math.max(0, t - (race.lt || t)));
    race.lt = t;
    ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
    const mine = race.me,
      segs = race.segs,
      segmentCount = race.N;
    race.ldt = dt;
    KX.frame(state, race, mine, dt);
    if (!ART.sky || ART.h !== horizonY || (window.KartPictures && ART.sky.k3d !== KartPictures.cur())) {
      const P_ = pano(horizonY);
      ART.sky = window.KartTracks && !P_.k3d ? KartTracks.sky(P_, horizonY) : P_;
      ART.h = horizonY;
    }
    const FZ = window.KartExtras ? KartExtras.fz(race) : 0,
      FH = window.KartExtras ? KartExtras.fh(race) : 0,
      CZ = (((mine.z + FZ) % race.LEN) + race.LEN) % race.LEN,
      base = findSeg(race, CZ),
      bp = (CZ % SEG) / SEG,
      playerSegment = findSeg(race, mine.z + PZ),
      pp = ((mine.z + PZ) % SEG) / SEG,
      py = lerp(playerSegment.p1.w.y, playerSegment.p2.w.y, pp);
    drawRace(ctx, state, t, {
      G: race,
      Z: zoom,
      VH: viewHeight,
      HY: horizonY,
      dt,
      d: mine,
      segs,
      N: segmentCount,
      FZ,
      FH,
      CZ,
      base,
      bp,
      py,
    });
    KX.touch(ctx, state, VW, viewHeight);
    const hudScale = window.Kart3D && Kart3D.on && Kart3D.hudK ? Kart3D.hudK(VW, viewHeight, state) : 1,
      hudWidth = VW / hudScale,
      hudHeight = viewHeight / hudScale;
    ctx.save();
    ctx.scale(hudScale, hudScale);
    raceButtons(ctx, t, { G: race, Z: zoom, d: mine, N: segmentCount, hudWidth, hudHeight });
    popUps(ctx, { G: race, dt, hudWidth, hudHeight });
    startLights(ctx, race, horizonY, hudWidth);
    itemNews(ctx, t, { G: race, dt, hudWidth, hudHeight });
    itemWarning(ctx, t, race, hudHeight);
    if (race.flash > 0) {
      ctx.fillStyle = 'rgba(255,255,225,' + Math.min(0.85, race.flash * 2.2) + ')';
      ctx.fillRect(0, 0, hudWidth, hudHeight);
      race.flash -= dt;
    }
    if (race.fin) {
      KX.fin(ctx, state, race, hudWidth, hudHeight, t, dt, zoom);
    }
    if (false) {
      const go = state.t > 0.8;
      ctx.globalAlpha = Math.min(1, (1.4 - state.t) * 3);
      txt(
        ctx,
        go ? 'GO!' : 'READY',
        hudWidth / 2,
        horizonY - 20,
        go ? 96 : 64,
        go ? '#3DD68C' : '#fff',
        'center',
        '#1C1B3A',
      );
      ctx.globalAlpha = 1;
    }

    ctx.restore();
    const k0 = canvas.width / 100;
    ctx.setTransform(k0, 0, 0, k0, 0, 0);
  },
});
