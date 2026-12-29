/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/over-the-picture.js. Do not edit here. */
// Kart Dash in 3D: streaks and names drawn over the finished picture
// streaks from the edges toward the middle while boosting
function speedStreaks(ctx, { G, VW: viewWidth, VH, t, st }) {
  // speed rush: streaks from the edges toward the middle while boosting
  if (st.fov > 0.3 && !G.fin) {
    ctx.save();
    const cx0 = viewWidth / 2,
      cy0 = VH * 0.5,
      R0 = Math.hypot(viewWidth, VH) * 0.5;
    ctx.lineCap = 'round';
    const A = Math.min(1, (st.fov - 0.3) * 1.6);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39996 + Math.floor(t * 12) * 1.3,
        ca = Math.cos(a),
        sa = Math.sin(a);
      if (sa > 0.55 && Math.abs(ca) < 0.5) continue;
      const r1 = R0 * (0.84 + ((i * 37 + Math.floor(t * 18)) % 10) / 70),
        r2 = r1 + R0 * 0.2;
      const x1 = cx0 + ca * r1,
        y1 = cy0 + sa * r1,
        x2 = cx0 + ca * r2,
        y2 = cy0 + sa * r2,
        gradient = ctx.createLinearGradient(x1, y1, x2, y2);
      gradient.addColorStop(0, 'rgba(255,255,255,0)');
      gradient.addColorStop(1, 'rgba(255,255,255,' + (0.42 * A).toFixed(3) + ')');
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.5 + (i % 3) * 0.8;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// names over other people's karts close by
function rivalNames(ctx, { G, VW: viewWidth, VH, myPos }) {
  // names over close rivals, where the flat picture had them
  if (G.cd <= 0 || 1) {
    const pv = new T.Vector3();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const [id, R] of RIG) {
      if (id.startsWith('me:') || !R.grp.visible || !R.lastPos || !R.name || !R.rem) continue;
      const dd = R.lastPos.distanceTo(myPos);
      if (dd > 18 || dd < 2.5) continue;
      pv.copy(R.lastPos);
      pv.y += 2.1;
      pv.project(cam);
      if (pv.z > 1 || pv.z < -1) continue;
      const sx = ((pv.x + 1) / 2) * viewWidth,
        sy = ((1 - pv.y) / 2) * VH;
      if (sx < viewWidth * 0.24 && sy > VH * 0.2 && sy < VH * 0.62) continue;
      const fs = clamp(30 - dd, 14, 22);
      ctx.globalAlpha = clamp((18 - dd) / 5, 0, 1);
      ctx.font = `900 ${fs}px ${SCREEN.font}`;
      ctx.lineWidth = fs * 0.22;
      ctx.strokeStyle = R.colr || '#1C1B3A';
      ctx.strokeText(R.name, sx, sy);
      ctx.fillStyle = '#fff';
      ctx.fillText(R.name, sx, sy);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
