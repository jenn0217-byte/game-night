/*
 * race basics. It pops the next hit (banana, shell, red shell warning)
 * instead of you spinning out. Lasts 12 s. - Super Horn: an area attack. Every rival near you spins
 * out, shells and bananas near you are blown away, and a red shell coming for you is stopped. Odds
 * re-checked so the leader gets defence (Horn), the middle gets Bubbles, the back gets big boosts.
 * Results board shows race points (15 12 10 9 8 7 6 5), ready for Grand Prix.
 */
(function () {
  const link = {};
  window.KartItems = link;
  let PZ, SEG, pop, KA, KV, KX;
  link.env = e => {
    ({ PZ, SEG, pop, KA, KV, KX } = e);
    link.E = 1;
  };
  link.PTS = [15, 12, 10, 9, 8, 7, 6, 5];
  link.odds = p =>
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
  link.LIST = ['mush', 'shell', 'banana', 'star', 'red', 'bubble', 'horn', 'bolt'];
  /* bubble pops instead of a spin-out */
  link.guard = (G, d, isMe) => {
    if (!isMe || !(d.bub > 0)) return false;
    d.bub = 0;
    G.bubPop = G.t;
    attempt(() => {
      pop(G, 'BUBBLE POP!', '#9FE8FF', 50);
      KA.sfx('hit');
      KV(15);
    });
    return true;
  };
  link.use = (state, race, d, it) => {
    if (it === 'bubble') {
      d.bub = 12;
      attempt(() => {
        pop(race, 'BUBBLE!', '#9FE8FF', 52);
        KA.sfx('star', {});
        KV(12);
      });
      return true;
    }
    if (it === 'horn') {
      const trackLength = race.LEN,
        pz = (d.z + PZ) % trackLength,
        w = q => {
          q = ((q % trackLength) + trackLength) % trackLength;
          return q > trackLength / 2 ? q - trackLength : q;
        },
        R = SEG * 9;
      let n = 0;
      race.hornT = race.t;
      for (const rival of race.cpu) {
        const q = w(rival.z - pz);
        if (Math.abs(q) < R && rival.spin <= 0) {
          rival.spin = 1.05;
          rival.v *= 0.3;
          n++;
        }
      }
      for (let i = race.shells.length - 1; i >= 0; i--)
        if (Math.abs(w(race.shells[i].z - pz)) < R) race.shells.splice(i, 1);
      for (let i = race.haz.length - 1; i >= 0; i--) if (Math.abs(w(race.haz[i].z - pz)) < R) race.haz.splice(i, 1);
      if (race.inc) race.inc = null;
      d.shake = 0.35;
      attempt(() => {
        pop(race, n ? 'HONK! x' + n : 'HONK!', '#FFB84A', 60);
        KA.sfx('bolt');
        KV([20, 20, 40]);
        if (n) KX.react('cheer', 1);
      });
      return true;
    }
    return false;
  };
  link.tick = (G, d, dt) => {
    if (d.bub > 0) d.bub -= dt;
  };
  /* drawn over the player kart */
  link.draw = (ctx, race, d, x, y, kartWidth, t) => {
    if (d.bub > 0) {
      const r = kartWidth * 0.62,
        a = d.bub < 2.5 ? (Math.sin(t * 22) > 0 ? 0.9 : 0.35) : 1;
      ctx.save();
      ctx.globalAlpha = a;
      const gradient = ctx.createRadialGradient(x - r * 0.3, y - r * 0.55, r * 0.1, x, y - r * 0.25, r);
      gradient.addColorStop(0, 'rgba(255,255,255,.55)');
      gradient.addColorStop(0.6, 'rgba(150,225,255,.18)');
      gradient.addColorStop(1, 'rgba(120,200,255,.42)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(x, y - r * 0.25, r, r * 0.82, 0, 0, 7);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(190,240,255,.85)';
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.42, y - r * 0.72, r * 0.16, r * 0.08, -0.6, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    if (race.bubPop && race.t - race.bubPop < 0.45) {
      const k = (race.t - race.bubPop) / 0.45;
      ctx.save();
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = '#CFF4FF';
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          r0 = kartWidth * (0.5 + k * 0.5),
          r1 = kartWidth * (0.62 + k * 0.7);
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * r0, y - kartWidth * 0.2 + Math.sin(a) * r0 * 0.8);
        ctx.lineTo(x + Math.cos(a) * r1, y - kartWidth * 0.2 + Math.sin(a) * r1 * 0.8);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (race.hornT && race.t - race.hornT < 0.7) {
      const k = (race.t - race.hornT) / 0.7;
      ctx.save();
      for (let j = 0; j < 3; j++) {
        const kk = k - j * 0.12;
        if (kk <= 0) continue;
        ctx.globalAlpha = Math.max(0, 1 - kk) * 0.8;
        ctx.strokeStyle = j % 2 ? '#FFE36B' : '#FF8A3D';
        ctx.lineWidth = 7 - j * 2;
        ctx.beginPath();
        ctx.ellipse(x, y - kartWidth * 0.15, kartWidth * (0.5 + kk * 2.6), kartWidth * (0.22 + kk * 1.1), 0, 0, 7);
        ctx.stroke();
      }
      ctx.restore();
    }
  };
  /* item icons (return true when drawn) */
  link.icon = (ctx, k, x, y, r) => {
    if (k === 'bubble') {
      ctx.save();
      ctx.translate(x, y);
      const gradient = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r * 0.8);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(0.45, '#BFEFFF');
      gradient.addColorStop(1, '#59C2F2');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, 7);
      ctx.fill();
      ctx.lineWidth = r * 0.09;
      ctx.strokeStyle = '#2E86C8';
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.3, -r * 0.38, r * 0.2, r * 0.1, -0.6, 0, 7);
      ctx.fill();
      ctx.restore();
      return true;
    }
    if (k === 'horn') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.35);
      ctx.lineJoin = 'round';
      ctx.lineWidth = r * 0.09;
      ctx.strokeStyle = '#7A3E00';
      ctx.fillStyle = '#F2B233';
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.16);
      ctx.lineTo(r * 0.15, -r * 0.5);
      ctx.quadraticCurveTo(r * 0.62, -r * 0.72, r * 0.7, -r * 0.62);
      ctx.lineTo(r * 0.7, r * 0.62);
      ctx.quadraticCurveTo(r * 0.62, r * 0.72, r * 0.15, r * 0.5);
      ctx.lineTo(-r * 0.7, r * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFE07A';
      ctx.beginPath();
      ctx.ellipse(r * 0.68, 0, r * 0.16, r * 0.6, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E23B4A';
      ctx.beginPath();
      ctx.arc(-r * 0.72, 0, r * 0.2, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }
    return false;
  };
})();
