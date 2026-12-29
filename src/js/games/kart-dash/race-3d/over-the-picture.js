/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/over-the-picture.js. Do not edit here. */
// Kart Dash in 3D: streaks and names drawn over the finished picture
// streaks from the edges toward the middle while boosting
function speedStreaks(c, { G, VW, VH, t, st }) {
  // speed rush: streaks from the edges toward the middle while boosting
  if (st.fov > 0.3 && !G.fin) {
    c.save();
    const cx0 = VW / 2,
      cy0 = VH * 0.5,
      R0 = Math.hypot(VW, VH) * 0.5;
    c.lineCap = 'round';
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
        gr = c.createLinearGradient(x1, y1, x2, y2);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(1, 'rgba(255,255,255,' + (0.42 * A).toFixed(3) + ')');
      c.strokeStyle = gr;
      c.lineWidth = 1.5 + (i % 3) * 0.8;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    }
    c.restore();
  }
}

// names over other people's karts close by
function rivalNames(c, { G, VW, VH, myPos }) {
  // names over close rivals, where the flat picture had them
  if (G.cd <= 0 || 1) {
    const pv = new T.Vector3();
    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    for (const [id, R] of RIG) {
      if (id.startsWith('me:') || !R.grp.visible || !R.lastPos || !R.name || !R.named) continue;
      const dd = R.lastPos.distanceTo(myPos);
      if (dd > 18 || dd < 2.5) continue;
      pv.copy(R.lastPos);
      pv.y += 2.1;
      pv.project(cam);
      if (pv.z > 1 || pv.z < -1) continue;
      const sx = ((pv.x + 1) / 2) * VW,
        sy = ((1 - pv.y) / 2) * VH;
      if (sx < VW * 0.24 && sy > VH * 0.2 && sy < VH * 0.62) continue;
      const fs = clamp(30 - dd, 14, 22);
      c.globalAlpha = clamp((18 - dd) / 5, 0, 1);
      c.font = `900 ${fs}px ${SCREEN.font}`;
      c.lineWidth = fs * 0.22;
      c.strokeStyle = R.colr || '#1C1B3A';
      c.strokeText(R.name, sx, sy);
      c.fillStyle = '#fff';
      c.fillText(R.name, sx, sy);
    }
    c.restore();
    c.globalAlpha = 1;
  }
}
