/*
 * race basics, step 2 of the racing plan. It pops the next hit (banana, shell, red shell warning)
 * instead of you spinning out. Lasts 12 s. - Super Horn: an area attack. Every rival near you spins
 * out, shells and bananas near you are blown away, and a red shell coming for you is stopped. Odds
 * re-checked so the leader gets defence (Horn), the middle gets Bubbles, the back gets big boosts.
 * Results board shows race points (15 12 10 9 8 7 6 5), ready for Grand Prix.
 */
(function () {
  const K = {};
  window.KartItems = K;
  let PZ, SEG, pop, KA, KV, KX;
  K.env = e => {
    ({ PZ, SEG, pop, KA, KV, KX } = e);
    K.E = 1;
  };
  K.PTS = [15, 12, 10, 9, 8, 7, 6, 5];
  K.odds = p =>
    p <= 1
      ? [
          ['banana', 40],
          ['shell', 35],
          ['horn', 10],
          ['mush', 15],
        ]
      : p <= 3
        ? [
            ['red', 28],
            ['shell', 20],
            ['banana', 12],
            ['mush', 18],
            ['mush3', 10],
            ['bubble', 12],
          ]
        : p <= 5
          ? [
              ['red', 26],
              ['mush3', 22],
              ['mush', 16],
              ['star', 13],
              ['bubble', 13],
              ['horn', 10],
            ]
          : [
              ['mush3', 28],
              ['star', 22],
              ['red', 22],
              ['bolt', 16],
              ['horn', 12],
            ];
  K.LIST = ['mush', 'shell', 'banana', 'star', 'red', 'bubble', 'horn', 'bolt'];
  /* bubble pops instead of a spin-out */
  K.guard = (G, d, isMe) => {
    if (!isMe || !(d.bub > 0)) return false;
    d.bub = 0;
    G.bubPop = G.t;
    try {
      pop(G, 'BUBBLE POP!', '#9FE8FF', 50);
      KA.sfx('hit');
      KV(15);
    } catch (e) {
      report(e);
    }
    return true;
  };
  K.use = (S, G, d, it) => {
    if (it === 'bubble') {
      d.bub = 12;
      try {
        pop(G, 'BUBBLE!', '#9FE8FF', 52);
        KA.sfx('star', {});
        KV(12);
      } catch (e) {
        report(e);
      }
      return true;
    }
    if (it === 'horn') {
      const L2 = G.LEN,
        pz = (d.z + PZ) % L2,
        w = q => {
          q = ((q % L2) + L2) % L2;
          return q > L2 / 2 ? q - L2 : q;
        },
        R = SEG * 9;
      let n = 0;
      G.hornT = G.t;
      for (const C of G.cpu) {
        const q = w(C.z - pz);
        if (Math.abs(q) < R && C.spin <= 0) {
          C.spin = 1.05;
          C.v *= 0.3;
          n++;
        }
      }
      for (let i = G.shells.length - 1; i >= 0; i--) if (Math.abs(w(G.shells[i].z - pz)) < R) G.shells.splice(i, 1);
      for (let i = G.haz.length - 1; i >= 0; i--) if (Math.abs(w(G.haz[i].z - pz)) < R) G.haz.splice(i, 1);
      if (G.inc) G.inc = null;
      d.shake = 0.35;
      try {
        pop(G, n ? 'HONK! x' + n : 'HONK!', '#FFB84A', 60);
        KA.sfx('bolt');
        KV([20, 20, 40]);
        if (n) KX.react('cheer', 1);
      } catch (e) {
        report(e);
      }
      return true;
    }
    return false;
  };
  K.tick = (G, d, dt) => {
    if (d.bub > 0) d.bub -= dt;
  };
  /* drawn over the player kart */
  K.draw = (c, G, d, x, y, mw, t) => {
    if (d.bub > 0) {
      const r = mw * 0.62,
        a = d.bub < 2.5 ? (Math.sin(t * 22) > 0 ? 0.9 : 0.35) : 1;
      c.save();
      c.globalAlpha = a;
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.55, r * 0.1, x, y - r * 0.25, r);
      g.addColorStop(0, 'rgba(255,255,255,.55)');
      g.addColorStop(0.6, 'rgba(150,225,255,.18)');
      g.addColorStop(1, 'rgba(120,200,255,.42)');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, y - r * 0.25, r, r * 0.82, 0, 0, 7);
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = 'rgba(190,240,255,.85)';
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.8)';
      c.beginPath();
      c.ellipse(x - r * 0.42, y - r * 0.72, r * 0.16, r * 0.08, -0.6, 0, 7);
      c.fill();
      c.restore();
    }
    if (G.bubPop && G.t - G.bubPop < 0.45) {
      const k = (G.t - G.bubPop) / 0.45;
      c.save();
      c.globalAlpha = 1 - k;
      c.strokeStyle = '#CFF4FF';
      c.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          r0 = mw * (0.5 + k * 0.5),
          r1 = mw * (0.62 + k * 0.7);
        c.beginPath();
        c.moveTo(x + Math.cos(a) * r0, y - mw * 0.2 + Math.sin(a) * r0 * 0.8);
        c.lineTo(x + Math.cos(a) * r1, y - mw * 0.2 + Math.sin(a) * r1 * 0.8);
        c.stroke();
      }
      c.restore();
    }
    if (G.hornT && G.t - G.hornT < 0.7) {
      const k = (G.t - G.hornT) / 0.7;
      c.save();
      for (let j = 0; j < 3; j++) {
        const kk = k - j * 0.12;
        if (kk <= 0) continue;
        c.globalAlpha = Math.max(0, 1 - kk) * 0.8;
        c.strokeStyle = j % 2 ? '#FFE36B' : '#FF8A3D';
        c.lineWidth = 7 - j * 2;
        c.beginPath();
        c.ellipse(x, y - mw * 0.15, mw * (0.5 + kk * 2.6), mw * (0.22 + kk * 1.1), 0, 0, 7);
        c.stroke();
      }
      c.restore();
    }
  };
  /* item icons (return true when drawn) */
  K.icon = (c, k, x, y, r) => {
    if (k === 'bubble') {
      c.save();
      c.translate(x, y);
      const g = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r * 0.8);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.45, '#BFEFFF');
      g.addColorStop(1, '#59C2F2');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, r * 0.78, 0, 7);
      c.fill();
      c.lineWidth = r * 0.09;
      c.strokeStyle = '#2E86C8';
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath();
      c.ellipse(-r * 0.3, -r * 0.38, r * 0.2, r * 0.1, -0.6, 0, 7);
      c.fill();
      c.restore();
      return true;
    }
    if (k === 'horn') {
      c.save();
      c.translate(x, y);
      c.rotate(-0.35);
      c.lineJoin = 'round';
      c.lineWidth = r * 0.09;
      c.strokeStyle = '#7A3E00';
      c.fillStyle = '#F2B233';
      c.beginPath();
      c.moveTo(-r * 0.7, -r * 0.16);
      c.lineTo(r * 0.15, -r * 0.5);
      c.quadraticCurveTo(r * 0.62, -r * 0.72, r * 0.7, -r * 0.62);
      c.lineTo(r * 0.7, r * 0.62);
      c.quadraticCurveTo(r * 0.62, r * 0.72, r * 0.15, r * 0.5);
      c.lineTo(-r * 0.7, r * 0.16);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#FFE07A';
      c.beginPath();
      c.ellipse(r * 0.68, 0, r * 0.16, r * 0.6, 0, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#E23B4A';
      c.beginPath();
      c.arc(-r * 0.72, 0, r * 0.2, 0, 7);
      c.fill();
      c.stroke();
      c.restore();
      return true;
    }
    return false;
  };
})();
