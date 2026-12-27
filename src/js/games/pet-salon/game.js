/* Pet Salon */
const PS_T = [
  ['wash', '🧽', 'Scrub'],
  ['dry', '💨', 'Dry'],
  ['brush', '🪮', 'Brush'],
  ['bow', '🎀', 'Bow'],
];
arcDefine('salon', {
  title: 'Pet Salon',
  blurb: 'Scrub, dry, brush and bow. Pamper as many pets as you can.',
  c1: '#F783AC',
  c2: '#A61E4D',
  how: 'Pick a tool at the bottom, then rub it over the pet. Do the steps in order. Finished pets pay out; faster is better. 75 seconds.',
  rules: [
    'Most money wins',
    'Each pet needs the steps shown on its card, in order.',
    'Tap a tool, then rub over the pet until the bar fills.',
    'Wrong tool does nothing. Finish fast for a bigger tip.',
  ],
  icon: arcIco(
    '#F783AC',
    '<ellipse cx="19" cy="22" rx="10" ry="8" fill="#fff"/><circle cx="19" cy="13" r="6" fill="#fff"/><path d="M13 9l-2-4 4 2M25 9l2-4-4 2" fill="#fff"/><circle cx="17" cy="12" r="1" fill="#333"/><circle cx="21" cy="12" r="1" fill="#333"/><circle cx="27" cy="27" r="3" fill="#BDE0FE"/><circle cx="11" cy="28" r="2" fill="#BDE0FE"/>',
  ),
  init(S) {
    S.T = 75;
    S.tool = 0;
    this.newPet(S);
    S.done = 0;
  },
  newPet(S) {
    const r = S.rnd,
      k = r() < 0.5 ? 'dog' : 'cat',
      steps = [0, 1, 2, 3].filter(i => i === 0 || r() < 0.75);
    S.pet = {
      k,
      col: ['#F4D9B0', '#C8A27C', '#E8E8E8', '#2F2F2F', '#F5A65B'][Math.floor(r() * 5)],
      steps,
      i: 0,
      prog: 0,
      t0: S.t,
      bowC: ['#FF2D87', '#3D7BFF', '#FFD60A'][Math.floor(r() * 3)],
      spots: [...Array(7)].map(() => [r() * 24 - 12, r() * 18 - 8]),
    };
  },
  move(S, p) {
    if (!S.rub) return;
    const d = Math.hypot(p.x - S.rub.x, p.y - S.rub.y);
    S.rub = p;
    const P = S.pet,
      need = P.steps[P.i],
      cx = 50,
      cy = S.H * 0.48;
    if (Math.hypot(p.x - cx, p.y - cy) > 30) return;
    if (S.tool !== need) {
      if (!S.warnT || S.t - S.warnT > 1.2) {
        S.warnT = S.t;
        arcPop(S, `USE ${PS_T[need][2].toUpperCase()}`, 50, S.H * 0.2, '#fff');
      }
      return;
    }
    P.prog += d / (need === 3 ? 8 : need === 0 ? 140 : 110);
    if (Math.random() < 0.3)
      try {
        gnFx('plip', { pitch: 1 + P.prog, vol: 0.25 });
      } catch (e) {
        report(e);
      }
    if (P.prog >= 1) {
      P.prog = 0;
      P.i++;
      try {
        gnFx('pop');
      } catch (e) {
        report(e);
      }
      if (P.i >= P.steps.length) {
        const tm = S.t - P.t0,
          tip = Math.round(20 + P.steps.length * 8 + Math.max(0, 30 - tm * 2.5));
        S.score += tip;
        S.done++;
        arcPop(S, '+$' + tip, 50, S.H * 0.3, '#FFD60A', true);
        try {
          gnImpact('light');
        } catch (e) {
          report(e);
        }
        S.leaving = { k: P, t: S.t };
        this.newPet(S);
      }
    }
  },
  up(S) {
    S.rub = null;
  },
  step(S, dt) {
    if (S.t >= S.T) S.over = true;
  },
});

/* Pet Salon */ (() => {
  const D = ARC.salon;
  if (!D) return;
  const INK = '#2A2D3A',
    PK = '#E0317D',
    N = ['Scrub', 'Dry', 'Brush', 'Bow'],
    TAU = Math.PI * 2;
  const rr = (c, x, y, w, h, r) => {
    c.beginPath();
    c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
  };
  const tx = (c, t, x, y, f, col, al) => {
    c.font = '600 ' + f + 'px Fredoka,"SW Display",system-ui,sans-serif';
    c.textAlign = al || 'center';
    c.textBaseline = 'middle';
    c.fillStyle = col;
    c.fillText(t, x, y);
  };
  /* tools, drawn about 10 units tall round 0,0 */
  const tool = (c, i, x, y, s, col) => {
    if (D.wkTool && D.wkTool(c, i, x, y, s, col)) return;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = 0.7;
    c.strokeStyle = INK;
    const fs = f => {
      c.fillStyle = f;
      c.fill();
      c.stroke();
    };
    if (i === 0) {
      c.rotate(-0.18);
      rr(c, -4.6, -2.6, 9.2, 6, 1.8);
      fs('#FFD84D');
      rr(c, -4.6, -2.6, 9.2, 2.2, 1.1);
      fs('#59C98B');
      c.fillStyle = '#E9B51E';
      [
        [-2.4, 1.6],
        [0.6, 2.2],
        [2.8, 1.2],
      ].forEach(p => {
        c.beginPath();
        c.arc(p[0], p[1], 0.55, 0, TAU);
        c.fill();
      });
      [
        [-3.4, -4.4, 1.3],
        [-0.4, -5.2, 1.7],
        [2.8, -4.2, 1.1],
      ].forEach(p => {
        c.beginPath();
        c.arc(p[0], p[1], p[2], 0, TAU);
        fs('#DDF3FF');
      });
    } else if (i === 1) {
      rr(c, -1.2, 0, 2.8, 5.6, 1.2);
      fs('#B9327B');
      c.beginPath();
      c.moveTo(-5, -3.6);
      c.lineTo(-1.6, -4.2);
      c.arc(1.2, -1.4, 3.4, -1.9, 1.9);
      c.lineTo(-1.6, 1);
      c.lineTo(-5, 0.6);
      c.closePath();
      fs('#FF7DB0');
      c.beginPath();
      c.arc(1.4, -1.4, 1.4, 0, TAU);
      fs('#fff');
    } else if (i === 2) {
      c.rotate(0.5);
      rr(c, -1, 0.6, 2.2, 5.6, 1.1);
      fs('#8D5BD6');
      c.beginPath();
      c.ellipse(0, -2.4, 3.3, 4, 0, 0, TAU);
      fs('#B58BF2');
      c.beginPath();
      c.ellipse(0, -2.4, 2.1, 2.8, 0, 0, TAU);
      fs('#F3EAFF');
      c.fillStyle = INK;
      for (let a = -1; a < 2; a++)
        for (let b = -1; b < 2; b++) {
          c.beginPath();
          c.arc(a * 1.05, -2.4 + b * 1.35, 0.3, 0, TAU);
          c.fill();
        }
    } else {
      const b = col || PK;
      [-1, 1].forEach(d => {
        c.beginPath();
        c.moveTo(0, 0.4);
        c.lineTo(d * 2.6, 4.6);
        c.lineTo(d * 3.8, 3.2);
        c.closePath();
        fs(b);
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(d * 2, -4.4, d * 5.4, -4, d * 5, 0);
        c.bezierCurveTo(d * 5.2, 3, d * 2, 2.6, 0, 0);
        fs(b);
      });
      rr(c, -1.3, -1.4, 2.6, 2.8, 1);
      fs('#fff');
    }
    c.restore();
  };
  const BW = 22.4,
    bx = i => 12.5 + i * 25,
    TOP = H => H - 25,
    CY = H => H * 0.47;
  const tipOf = (S, P) => Math.round(20 + P.steps.length * 8 + Math.max(0, 30 - (S.t - P.t0) * 2.5));
  D.hud = S => Math.max(0, Math.ceil(S.T - S.t)) + 's';
  D.down = function (S, p) {
    const H = S.H;
    if (p.y > TOP(H) - 2) {
      const i = Math.max(0, Math.min(3, Math.floor(p.x / 25)));
      if (S.tool !== i) S.tpop = S.t;
      S.tool = i;
      try {
        gnFx('tick');
      } catch (e) {
        report(e);
      }
      return;
    }
    S.rub = p;
  };
  D.draw = function (c, S, t) {
    const H = S.H,
      P = S.pet,
      need = P.steps[P.i],
      cy = CY(H),
      fl = cy + 13;
    /* room */ c.fillStyle = '#FFE4EF';
    c.fillRect(0, 0, 100, fl);
    c.fillStyle = '#FFD8E7';
    for (let i = 0; i < 7; i++) c.fillRect(i * 16 - 2, 0, 8, fl);
    c.fillStyle = '#fff';
    c.fillRect(0, fl - 5, 100, 5);
    c.fillStyle = '#F6B8D1';
    c.fillRect(0, fl - 5.6, 100, 0.8);
    c.fillStyle = '#BDE9E2';
    c.fillRect(0, fl, 100, H - fl);
    c.fillStyle = '#A9DDD5';
    for (let r = 0; fl + r * 9 < H; r++)
      for (let k = 0; k < 6; k++) if ((r + k) % 2) c.fillRect(k * 18 - 4, fl + r * 9, 18, 9);
    {
      const g = c.createLinearGradient(0, 0, 0, fl);
      g.addColorStop(0, 'rgba(196,70,130,.16)');
      g.addColorStop(0.35, 'rgba(255,255,255,0)');
      g.addColorStop(0.7, 'rgba(255,255,255,.22)');
      c.fillStyle = g;
      c.fillRect(0, 0, 100, fl - 5.6);
      const q = c.createLinearGradient(0, fl, 0, H);
      q.addColorStop(0, 'rgba(20,90,90,.16)');
      q.addColorStop(0.3, 'rgba(255,255,255,.10)');
      q.addColorStop(1, 'rgba(20,90,90,.10)');
      c.fillStyle = q;
      c.fillRect(0, fl, 100, H - fl);
    }
    {
      const wy = Math.max(31, cy - 51);
      if (!(D.wkWall && D.wkWall(c, wy))) {
        /* window */ rr(c, 8, wy, 30, 25, 3);
        c.fillStyle = '#fff';
        c.fill();
        rr(c, 10, wy + 2, 26, 21, 2);
        c.fillStyle = '#BFE6FF';
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(18, wy + 13, 3, 0, TAU);
        c.arc(22, wy + 11.5, 4, 0, TAU);
        c.arc(26.5, wy + 13, 3, 0, TAU);
        c.fill();
        c.fillRect(22.4, wy + 2, 1.2, 21);
        c.fillStyle = '#F48FB6';
        c.beginPath();
        c.moveTo(7, wy - 1);
        c.lineTo(39, wy - 1);
        c.lineTo(39, wy + 4);
        for (let i = 4; i > 0; i--) c.quadraticCurveTo(7 + i * 8 - 4, wy + 9, 7 + i * 8 - 8, wy + 4);
        c.closePath();
        c.fill();
        /* shelf */ c.fillStyle = '#C98A5B';
        rr(c, 60, wy + 20, 32, 2.4, 1);
        c.fill();
        [
          ['#7CC8F2', 64, 8],
          ['#FFD84D', 71, 6],
          ['#B58BF2', 78, 9],
          ['#59C98B', 86, 7],
        ].forEach(b => {
          rr(c, b[1] - 2.4, wy + 20 - b[2], 4.8, b[2], 1.2);
          c.fillStyle = b[0];
          c.fill();
          c.fillStyle = '#fff';
          c.fillRect(b[1] - 2.4, wy + 20 - b[2] * 0.6, 4.8, b[2] * 0.28);
          c.fillStyle = INK;
          c.fillRect(b[1] - 1, wy + 18.6 - b[2], 2, 1.6);
        });
      }
    }
    if (D.wkRug) D.wkRug(c, S, t);
    /* table */ const ty = cy + 22;
    if (!(D.wkTable && D.wkTable(c, cy))) {
      c.fillStyle = 'rgba(42,45,58,.12)';
      c.beginPath();
      c.ellipse(50, ty + 17, 34, 3.4, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#C2437F';
      rr(c, 46, ty + 4, 8, 11, 1);
      c.fill();
      rr(c, 36, ty + 14, 28, 3.4, 1.7);
      c.fill();
      c.fillStyle = '#F06FA3';
      rr(c, 12, ty + 2, 76, 4.6, 2.3);
      c.fill();
      c.fillStyle = '#fff';
      rr(c, 12, ty - 3.4, 76, 7.6, 3.6);
      c.fill();
    }
    const Lv = S.leaving && S.t - S.leaving.t < 0.8 ? S.leaving : null,
      e = Lv ? (S.t - Lv.t) / 0.8 : 1,
      py = q => cy - Math.abs(Math.sin(q * 9)) * 4;
    const spark = (x, n, k) => {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + k,
          q = 1 + Math.sin(t / 160 + i * 2) * 0.4,
          X = x + Math.cos(a) * 21,
          Y = cy + Math.sin(i * 1.9 + k) * 18;
        c.fillStyle = '#fff';
        c.strokeStyle = 'rgba(224,49,125,.55)';
        c.lineWidth = 0.3;
        c.beginPath();
        for (let j = 0; j < 8; j++) {
          const r = j % 2 ? 0.6 : 2 * q,
            g = (j * Math.PI) / 4;
          c.lineTo(X + Math.cos(g) * r, Y + Math.sin(g) * r);
        }
        c.closePath();
        c.fill();
        c.stroke();
      }
    };
    if (Lv) {
      const x = 50 + e * 80;
      this.drawPet(c, Lv.k, x, py(e), 1.25, 3);
      if (Lv.k.steps.includes(3)) this.bow(c, Lv.k, x, py(e));
      spark(x, 6, 0);
    }
    const ease = Lv ? 1 - Math.pow(1 - e, 2) : 1,
      px = Lv ? -32 + ease * 82 : 50,
      wig = S.rub && S.tool === need ? Math.sin(t / 55) * 0.6 : 0,
      st = P.i === 0 ? 0 : P.steps[P.i - 1] === 0 && need === 1 ? 1 : 2;
    this.drawPet(c, P, px + wig, Lv ? py(e) : cy, 1.25, st);
    if (need === 2 && P.prog > 0) spark(px, Math.floor(P.prog * 7), 1);
    if (need === 3 && P.prog > 0.3) this.bow(c, P, px, cy);
    if (need === 0 && P.prog > 0)
      for (let i = 0; i < Math.floor(P.prog * 18); i++) {
        const X = px + Math.sin(i * 2.1) * 18,
          Y = cy + 3 + Math.cos(i * 1.7) * 15,
          r = 2 + (i % 3) * 0.9;
        c.fillStyle = 'rgba(255,255,255,.92)';
        c.strokeStyle = 'rgba(120,180,230,.6)';
        c.lineWidth = 0.35;
        c.beginPath();
        c.arc(X, Y, r, 0, TAU);
        c.fill();
        c.stroke();
      }
    if (need === 1 && S.rub && S.tool === 1) {
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.lineWidth = 0.9;
      c.lineCap = 'round';
      for (let i = -1; i < 2; i++) {
        const o = (t / 60 + i * 3) % 8;
        c.beginPath();
        c.moveTo(S.rub.x - 9 - o, S.rub.y - 6 + i * 3);
        c.lineTo(S.rub.x - 13 - o, S.rub.y - 6 + i * 3);
        c.stroke();
      }
    }
    /* tip that runs down + pets done */ const tip = tipOf(S, P);
    rr(c, 4, 17.5, 33, 8, 4);
    c.fillStyle = '#fff';
    c.fill();
    c.beginPath();
    c.arc(8.5, 21.5, 2.7, 0, TAU);
    c.fillStyle = '#FFC93C';
    c.fill();
    c.lineWidth = 0.5;
    c.strokeStyle = '#C98A00';
    c.stroke();
    tx(c, '$', 8.5, 21.7, 3.2, '#7A5200');
    tx(c, 'Tip $' + tip, 13, 21.7, 3.7, INK, 'left');
    rr(c, 66, 17.5, 30, 8, 4);
    c.fillStyle = '#fff';
    c.fill();
    tx(c, S.done + (S.done === 1 ? ' pet' : ' pets') + ' done', 81, 21.7, 3.3, INK);
    /* progress */ const by = TOP(H) - 12;
    c.fillStyle = 'rgba(255,255,255,.72)';
    rr(c, 14, by - 8.4, 72, 16, 6);
    c.fill();
    tx(c, N[need] + ' the ' + (P.k === 'cat' ? 'kitty' : 'puppy'), 50, by - 4.5, 4.4, INK);
    rr(c, 18, by, 64, 5, 2.5);
    c.fillStyle = '#F3D3E1';
    c.fill();
    if (P.prog > 0.01) {
      rr(c, 19, by + 1, Math.max(3, 62 * Math.min(1, P.prog)), 3, 1.5);
      c.fillStyle = PK;
      c.fill();
    }
    /* one tool bar: done = check, next = bobbing, not needed = faded */ c.fillStyle = 'rgba(255,255,255,.55)';
    rr(c, -4, TOP(H) - 2.5, 108, 40, 6);
    c.fill();
    for (let i = 0; i < 4; i++) {
      const x = bx(i),
        k = P.steps.indexOf(i),
        done = k >= 0 && k < P.i,
        on = S.tool === i,
        nx = i === need,
        pop = on && S.tpop != null && S.t - S.tpop < 0.25 ? 1 + Math.sin(((S.t - S.tpop) / 0.25) * Math.PI) * 0.12 : 1,
        y0 = TOP(H) + (nx && !on ? -Math.abs(Math.sin(t / 260)) * 1.4 : 0);
      c.save();
      c.globalAlpha = k < 0 ? 0.38 : 1;
      c.translate(x, y0 + 10.5);
      c.scale(pop, pop);
      c.translate(-x, -(y0 + 10.5));
      rr(c, x - BW / 2, y0 + 1.2, BW, 20.5, 5);
      c.fillStyle = on ? '#A81E5C' : '#E3C3D3';
      c.fill();
      rr(c, x - BW / 2, y0, BW, 20.5, 5);
      c.fillStyle = on ? PK : '#fff';
      c.fill();
      if (nx && !on) {
        c.lineWidth = 0.9;
        c.strokeStyle = PK;
        c.stroke();
      }
      if (on && D.wkTool) {
        c.fillStyle = '#FFF1F7';
        rr(c, x - 9.4, y0 + 1.7, 18.8, 12.9, 4);
        c.fill();
      }
      tool(c, i, x, y0 + 8.6, 1.12, P.bowC);
      tx(c, N[i], x, y0 + 17.3, 3.3, on ? '#fff' : INK);
      if (done) {
        c.beginPath();
        c.arc(x + BW / 2 - 3, y0 + 2.5, 2.9, 0, TAU);
        c.fillStyle = '#1F9D61';
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 0.8;
        c.lineCap = c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(x + BW / 2 - 4.3, y0 + 2.5);
        c.lineTo(x + BW / 2 - 3.3, y0 + 3.5);
        c.lineTo(x + BW / 2 - 1.7, y0 + 1.5);
        c.stroke();
      }
      c.restore();
    }
    if (S.rub) tool(c, S.tool, S.rub.x, S.rub.y - 4, 1.5, P.bowC);
  };
})();

/*
 * Pet Salon: the pet is alive (breathes, blinks, watches the tool, wags, enjoys it, shakes off water,
 * hops when a step is done); finished pets wait on the rug. Drawing only, scoring and steps are
 * unchanged.
 */
(() => {
  const D = ARC.salon;
  if (!D) return;
  const TAU = Math.PI * 2,
    INK = '#5B3A4A',
    cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const pose = (P, t) => P._a || { t, lx: 0, ly: 0, hap: 0, wag: 1, sh: 0, joy: 0, fl: 0 };
  D.drawPet = function (c, P, x, y, s, stage) {
    const A = pose(P, performance.now() / 1000),
      T = A.t,
      col = P.col,
      dk = col === '#2F2F2F',
      lt = dk ? '#6E6E6E' : '#FFF6EA',
      cat = P.k === 'cat',
      dirty = stage < 1,
      wet = stage === 1,
      br = Math.sin(T * 2.4),
      sx = A.sh ? Math.sin(T * 46) * A.sh : 0,
      j = A.joy ? Math.sin(Math.PI * A.joy) : 0;
    const fs = () => {
      c.fill();
      c.lineWidth = 0.9;
      c.strokeStyle = INK;
      c.stroke();
    };
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.lineJoin = c.lineCap = 'round';
    c.fillStyle = 'rgba(0,0,0,.12)';
    c.beginPath();
    c.ellipse(0, 18, 18 - j * 4, 4 - j, 0, 0, TAU);
    c.fill();
    c.translate(sx * 1.1, -j * 6);
    c.translate(0, 18);
    c.scale(1 - br * 0.008 + (j ? -0.03 : 0), 1 + br * 0.012 + (j ? 0.05 : 0));
    c.translate(0, -18);
    /* tail */ {
      const w = (cat ? Math.sin(T * 1.8) * 0.16 : Math.sin(T * (8 + A.hap * 8)) * (0.16 + A.hap * 0.26)) * A.wag;
      c.save();
      c.translate(12, 9);
      c.rotate(w);
      c.translate(-12, -9);
      c.lineWidth = 5.4;
      c.strokeStyle = INK;
      c.beginPath();
      if (cat) {
        c.moveTo(11, 11);
        c.bezierCurveTo(21, 11, 23, 2, 19 + w * 8, -5);
      } else {
        c.moveTo(12, 8);
        c.quadraticCurveTo(19, 3, 18, -3);
      }
      c.stroke();
      c.lineWidth = 3.6;
      c.strokeStyle = col;
      c.stroke();
      c.restore();
    }
    /* body, belly, paws */ c.fillStyle = col;
    c.beginPath();
    c.ellipse(0, 7, cat ? 13.5 : 15, 10.5, 0, 0, TAU);
    fs();
    c.fillStyle = lt;
    c.beginPath();
    c.ellipse(0, 10, 7.5, 6, 0, 0, TAU);
    c.fill();
    if (dirty) {
      c.fillStyle = 'rgba(110,80,40,.5)';
      P.spots.forEach(([a, b], i) => {
        if (b > 1 && i / P.spots.length >= P.prog) {
          c.beginPath();
          c.ellipse(a * 0.85, b + 3, 2.7, 2.2, a, 0, TAU);
          c.fill();
        }
      });
    }
    [-6.5, 6.5].forEach((px, i) => {
      const up = A.hap > 0.5 && !cat ? Math.max(0, Math.sin(T * 9 + i * Math.PI)) * 0.9 : 0;
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(px, 16.2 - up, 4.2, 2.6, 0, 0, TAU);
      fs();
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(px - 1.2, 15.6 - up);
      c.lineTo(px - 1.2, 17.4 - up);
      c.moveTo(px + 1.2, 15.6 - up);
      c.lineTo(px + 1.2, 17.4 - up);
      c.stroke();
    });
    /* head turns to the tool */ c.save();
    const hr = A.lx * 0.13 + (A.hap > 0.5 ? Math.sin(T * 3) * 0.07 : Math.sin(T * 0.9) * 0.025) + sx * 0.22;
    c.translate(0, 2);
    c.rotate(hr);
    c.translate(A.lx * 1.2, -2 + A.ly * 0.9 + br * 0.25);
    if (cat) {
      [-1, 1].forEach(d => {
        const tw = Math.sin(T * 0.7 + d) > 0.96 ? Math.sin(T * 40) * 0.08 : 0;
        c.save();
        c.translate(d * 6, -13);
        c.rotate(tw + d * A.hap * 0.12);
        c.translate(-d * 6, 13);
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(d * 2.6, -14);
        c.lineTo(d * 9, -21.5);
        c.lineTo(d * 9.7, -10);
        c.closePath();
        fs();
        c.fillStyle = '#FFB3C7';
        c.beginPath();
        c.moveTo(d * 4.6, -14);
        c.lineTo(d * 8.4, -18.6);
        c.lineTo(d * 8.6, -12.4);
        c.closePath();
        c.fill();
        c.restore();
      });
    }
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(0, -7, 10.4, 10, 0, 0, TAU);
    fs();
    if (A.fl > 0) {
      /* fluffy after the brush */ c.lineWidth = 0.9;
      c.strokeStyle = INK;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-3.6, -16.3);
      c.quadraticCurveTo(-3.4, -19.4 * 1, -1.2, -18.2);
      c.quadraticCurveTo(-0.2, -21, 1.4, -18.4);
      c.quadraticCurveTo(3.8, -19.4, 3.4, -16.4);
      c.fill();
      c.stroke();
    }
    if (!cat) {
      [-1, 1].forEach(d => {
        c.save();
        c.translate(d * 8.6, -12.4);
        c.rotate(-d * (j * 0.7 + A.hap * 0.1) + sx * 0.5 + Math.sin(T * 2.4 + d) * 0.03);
        c.fillStyle = dk ? '#555' : '#8D6E63';
        c.beginPath();
        c.ellipse(d * 1.4, 6.4, 3.8, 8, d * 0.3, 0, TAU);
        fs();
        c.restore();
      });
    }
    if (dirty) {
      c.fillStyle = 'rgba(110,80,40,.5)';
      P.spots.forEach(([a, b], i) => {
        if (b <= 1 && i / P.spots.length >= P.prog) {
          c.beginPath();
          c.ellipse(cl(a * 0.55, -6, 6), b * 0.5 - 11, 2, 1.6, a, 0, TAU);
          c.fill();
        }
      });
    }
    const fx = A.lx * 1.5,
      fy = A.ly * 1.1;
    c.fillStyle = lt;
    c.beginPath();
    c.ellipse(fx * 0.8, -3 + fy * 0.6, 5.6, 4.1, 0, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(255,120,160,' + (0.32 + A.hap * 0.22) + ')';
    c.beginPath();
    c.ellipse(-6.8 + fx * 0.6, -4.2 + fy, 1.9, 1.2, 0, 0, TAU);
    c.ellipse(6.8 + fx * 0.6, -4.2 + fy, 1.9, 1.2, 0, 0, TAU);
    c.fill();
    const bl = (T + (P._o || 0)) % 3.4 < 0.13,
      ec = dk ? '#fff' : '#2A2D3A';
    [-3.9, 3.9].forEach(ex => {
      const X = ex + fx,
        Y = -8.4 + fy;
      if (A.hap > 0.5 || sx || bl) {
        c.strokeStyle = ec;
        c.lineWidth = 0.95;
        c.beginPath();
        if (A.hap > 0.5 && !sx) {
          c.moveTo(X - 1.9, Y + 0.5);
          c.quadraticCurveTo(X, Y - 2.3, X + 1.9, Y + 0.5);
        } else {
          c.moveTo(X - 1.8, Y);
          c.quadraticCurveTo(X, Y + 1, X + 1.8, Y);
        }
        c.stroke();
      } else {
        c.fillStyle = ec;
        c.beginPath();
        c.ellipse(X, Y, 2.1, 2.4, 0, 0, TAU);
        c.fill();
        c.fillStyle = dk ? '#2A2D3A' : '#fff';
        c.beginPath();
        c.arc(X + 0.6 + A.lx * 0.4, Y - 0.8 + A.ly * 0.3, 0.8, 0, TAU);
        c.arc(X - 0.7 + A.lx * 0.4, Y + 0.9, 0.38, 0, TAU);
        c.fill();
      }
    });
    if (dirty && A.hap < 0.5) {
      c.strokeStyle = ec;
      c.lineWidth = 0.6;
      [-1, 1].forEach(d => {
        c.beginPath();
        c.moveTo(d * 2.6 + fx, -11.6 + fy);
        c.lineTo(d * 5.4 + fx, -10.9 + fy);
        c.stroke();
      });
    }
    const nx = fx * 1.1,
      ny = fy * 0.8;
    if (A.hap > 0.5) {
      c.fillStyle = '#A8324F';
      c.strokeStyle = INK;
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(nx - 2.6, -2.5 + ny);
      c.quadraticCurveTo(nx, -1.7 + ny, nx + 2.6, -2.5 + ny);
      c.quadraticCurveTo(nx + 2, 1.6 + ny, nx, 1.6 + ny);
      c.quadraticCurveTo(nx - 2, 1.6 + ny, nx - 2.6, -2.5 + ny);
      c.fill();
      c.stroke();
      c.fillStyle = '#FF8FA9';
      c.beginPath();
      c.ellipse(nx, 0.5 + ny, 1.4, cat ? 0.8 : 1.5 + Math.sin(T * 14) * 0.25, 0, 0, TAU);
      c.fill();
    } else {
      c.strokeStyle = INK;
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(nx, -3.4 + ny);
      c.quadraticCurveTo(nx - 1, -1.6 + ny, nx - 2.2, -2.3 + ny);
      c.moveTo(nx, -3.4 + ny);
      c.quadraticCurveTo(nx + 1, -1.6 + ny, nx + 2.2, -2.3 + ny);
      c.stroke();
    }
    c.fillStyle = cat ? '#FF6F96' : '#3A2A33';
    c.beginPath();
    c.ellipse(nx, -4.4 + ny, cat ? 1.4 : 1.9, cat ? 1 : 1.35, 0, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.beginPath();
    c.arc(nx - 0.5, -4.9 + ny, 0.4, 0, TAU);
    c.fill();
    if (cat) {
      c.strokeStyle = INK;
      c.lineWidth = 0.35;
      [-1, 1].forEach(d => {
        c.beginPath();
        c.moveTo(d * 4.6 + fx, -3.4 + fy);
        c.lineTo(d * 10.4 + fx, -4.6 + fy);
        c.moveTo(d * 4.6 + fx, -2.5 + fy);
        c.lineTo(d * 10.4 + fx, -2 + fy);
        c.stroke();
      });
    }
    if (P._bow) {
      c.save();
      c.translate(6, -15.4);
      c.rotate(0.35);
      c.scale(0.8, 0.8);
      [-1, 1].forEach(d => {
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(d * 2, -4.4, d * 5.4, -4, d * 5, 0);
        c.bezierCurveTo(d * 5.2, 3, d * 2, 2.6, 0, 0);
        c.fillStyle = P.bowC;
        fs();
      });
      c.beginPath();
      c.arc(0, 0, 1.5, 0, TAU);
      c.fillStyle = '#fff';
      fs();
      c.restore();
    }
    c.restore();
    if (wet) {
      c.fillStyle = 'rgba(120,190,255,.8)';
      for (let i = 0; i < 7; i++) {
        const q = (T * 0.7 + i * 0.37) % 1,
          X = -13 + i * 4.3,
          Y = 4 + q * 13;
        c.globalAlpha = 1 - q;
        c.beginPath();
        c.moveTo(X, Y - 1.7);
        c.quadraticCurveTo(X + 1.3, Y + 0.4, X, Y + 1);
        c.quadraticCurveTo(X - 1.3, Y + 0.4, X, Y - 1.7);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    if (A.sh)
      for (let i = 0; i < 9; i++) {
        const q = (T * 2.6 + i * 0.11) % 1,
          a = (i / 9) * TAU;
        c.globalAlpha = 1 - q;
        c.fillStyle = '#8CCBFF';
        c.beginPath();
        c.arc(Math.cos(a) * (14 + q * 13), -2 + Math.sin(a) * (13 + q * 10), 1.3 - q * 0.5, 0, TAU);
        c.fill();
      }
    c.globalAlpha = 1;
    c.restore();
  };
  D.bow = () => {};
  const heart = (c, x, y, r) => {
    c.beginPath();
    c.moveTo(x, y + r);
    c.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.7, y - r * 0.2, x, y + r);
    c.fill();
  };
  const draw0 = D.draw;
  D.draw = function (c, S, t) {
    const P = S.pet,
      H = S.H,
      cy = H * 0.47,
      need = P.steps[P.i],
      T = t / 1000,
      Lv = S.leaving;
    if (S.wkP !== P) {
      if (S.wkP) {
        S.wkP._a = null;
        (S.wkQ = S.wkQ || []).push({ p: S.wkP, t: S.t });
        if (S.wkQ.length > 4) S.wkQ.shift();
      }
      S.wkP = P;
      S.wkI = P.i;
      S.wkJ = -9;
      S.wkL = [0, 0];
      P._o = (S.done || 0) * 1.3;
    }
    if (S.wkI !== P.i) {
      S.wkI = P.i;
      S.wkJ = S.t;
    }
    const on = S.rub && S.tool === need && Math.hypot(S.rub.x - 50, S.rub.y - cy) < 30,
      L = S.wkL,
      gx = S.rub ? cl((S.rub.x - 50) / 24, -1, 1) : Math.sin(T * 0.6) * 0.5,
      gy = S.rub ? cl((S.rub.y - cy + 8) / 24, -1, 1) : 0;
    L[0] += (gx - L[0]) * 0.16;
    L[1] += (gy - L[1]) * 0.16;
    const je = S.t - S.wkJ,
      joy = je < 0.55 ? je / 0.55 : 0,
      wet = P.i > 0 && P.steps[P.i - 1] === 0 && need === 1,
      cyc = (S.t - S.wkJ - 1) % 2.6;
    P._a = {
      t: T,
      lx: L[0],
      ly: L[1],
      hap: on || joy || je < 1 ? 1 : 0,
      wag: 1,
      sh: wet && !on && S.t - S.wkJ > 1 && cyc >= 0 && cyc < 0.6 ? Math.sin((cyc / 0.6) * Math.PI) : 0,
      joy,
      fl: P.steps.includes(2) && (P.steps.indexOf(2) < P.i || (need === 2 && P.prog > 0.5)) ? 1 : 0,
    };
    P._bow = need === 3 && P.prog > 0.3;
    if (Lv && S.t - Lv.t < 0.8) {
      Lv.k._a = { t: T, lx: 0.6, ly: 0, hap: 1, wag: 1, sh: 0, joy: 0, fl: Lv.k.steps.includes(2) };
      Lv.k._bow = Lv.k.steps.includes(3);
    }
    draw0.call(this, c, S, t);
    this.wkPets(c, S, t);
    if (on && need !== 1) {
      c.fillStyle = '#FF5C95';
      for (let i = 0; i < 3; i++) {
        const q = (T * 0.8 + i / 3) % 1;
        c.globalAlpha = (1 - q) * 0.95;
        heart(c, 50 + (i - 1) * 13 + Math.sin(T * 3 + i * 2) * 2, cy - 24 - q * 13, 1.7 + q * 0.7);
      }
      c.globalAlpha = 1;
    }
  };
  /* rug + the pets that are done, called by the room drawing between floor and table */
  D.wkRug = function (c, S, t) {
    const cy = S.H * 0.47,
      y = cy + 52,
      h = S.H - 25 - 14 - y;
    if (h < 6) return;
    c.fillStyle = 'rgba(42,45,58,.08)';
    c.beginPath();
    c.ellipse(50, y + 3.6, 45, 9.5, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#F9A9C8';
    c.beginPath();
    c.ellipse(50, y + 2, 45, 9.5, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#fff';
    c.lineWidth = 0.8;
    c.setLineDash([2.4, 1.8]);
    c.beginPath();
    c.ellipse(50, y + 2, 41, 7.7, 0, 0, TAU);
    c.stroke();
    c.setLineDash([]);
  };
  D.wkPets = function (c, S, t) {
    const cy = S.H * 0.47,
      y = cy + 52;
    if (S.H - 39 - y < 6) return;
    (S.wkQ || []).forEach((o, i, a) => {
      const age = S.t - o.t - 0.55 - (i < a.length - 1 ? -9 : 0);
      if (age < 0) return;
      const q = Math.min(1, age / 0.4),
        T = t / 1000,
        X = 50 + (i - (a.length - 1) / 2) * 20;
      o.x = o.x == null ? X : o.x + (X - o.x) * 0.12;
      o.p._a = {
        t: T + i * 0.7,
        lx: Math.sin(T * 0.7 + i) * 0.7,
        ly: -0.5,
        hap: age < 1.4 || Math.sin(T * 0.5 + i * 2) > 0.7 ? 1 : 0,
        wag: 1,
        sh: 0,
        joy: 0,
        fl: o.p.steps.includes(2),
      };
      o.p._bow = o.p.steps.includes(3);
      this.drawPet(c, o.p, o.x, y - 6 - (1 - q) * 14 * (1 - q), 0.56, 3);
    });
  };
})();

/*
 * Pet Salon: 8 modelled pets (4 cats, 4 dogs) from salon/*.webp instead of the drawn one. Layers:
 * tail, body, head with faces, each clean, muddy and wet. The drawn pet stays only as a safety net if
 * a picture cannot load.
 */
(() => {
  const D = ARC.salon;
  if (!D) return;
  const TAU = Math.PI * 2,
    R = {
      p: [
        [
          [556, 518, 174, 201, 248, 270],
          [0, 777, 214, 199, 113, 276],
          [734, 518, 174, 201, 248, 270],
          [218, 777, 214, 199, 113, 276],
          [912, 518, 174, 201, 248, 270],
          [436, 777, 214, 199, 113, 276],
          [0, 0, 274, 255, 83, 61],
          [278, 0, 274, 255, 83, 61],
          [556, 0, 274, 255, 83, 61],
          [834, 0, 274, 255, 83, 61],
          [0, 259, 274, 255, 83, 61],
          [278, 259, 274, 255, 83, 61],
          [556, 259, 274, 255, 83, 61],
          [834, 259, 274, 255, 83, 61],
          [0, 518, 274, 255, 83, 61],
          [278, 518, 274, 255, 83, 61],
        ],
        [
          [556, 518, 174, 201, 248, 270],
          [0, 777, 214, 199, 113, 276],
          [734, 518, 174, 201, 248, 270],
          [218, 777, 214, 199, 113, 276],
          [912, 518, 174, 201, 248, 270],
          [436, 777, 214, 199, 113, 276],
          [0, 0, 274, 255, 83, 61],
          [278, 0, 274, 255, 83, 61],
          [556, 0, 274, 255, 83, 61],
          [834, 0, 274, 255, 83, 61],
          [0, 259, 274, 255, 83, 61],
          [278, 259, 274, 255, 83, 61],
          [556, 259, 274, 255, 83, 61],
          [834, 259, 274, 255, 83, 61],
          [0, 518, 274, 255, 83, 61],
          [278, 518, 274, 255, 83, 61],
        ],
        [
          [556, 518, 185, 213, 241, 266],
          [0, 777, 214, 199, 113, 276],
          [745, 518, 185, 213, 241, 266],
          [218, 777, 214, 199, 113, 276],
          [934, 518, 185, 213, 241, 266],
          [436, 777, 214, 199, 113, 276],
          [0, 0, 274, 255, 83, 61],
          [278, 0, 274, 255, 83, 61],
          [556, 0, 274, 255, 83, 61],
          [834, 0, 274, 255, 83, 61],
          [0, 259, 274, 255, 83, 61],
          [278, 259, 274, 255, 83, 61],
          [556, 259, 274, 255, 83, 61],
          [834, 259, 274, 255, 83, 61],
          [0, 518, 274, 255, 83, 61],
          [278, 518, 274, 255, 83, 61],
        ],
        [
          [556, 518, 174, 201, 248, 270],
          [0, 777, 214, 199, 113, 276],
          [734, 518, 174, 201, 248, 270],
          [218, 777, 214, 199, 113, 276],
          [912, 518, 174, 201, 248, 270],
          [436, 777, 214, 199, 113, 276],
          [0, 0, 274, 255, 83, 61],
          [278, 0, 274, 255, 83, 61],
          [556, 0, 274, 255, 83, 61],
          [834, 0, 274, 255, 83, 61],
          [0, 259, 274, 255, 83, 61],
          [278, 259, 274, 255, 83, 61],
          [556, 259, 274, 255, 83, 61],
          [834, 259, 274, 255, 83, 61],
          [0, 518, 274, 255, 83, 61],
          [278, 518, 274, 255, 83, 61],
        ],
        [
          [978, 717, 114, 116, 257, 330],
          [324, 717, 214, 199, 113, 276],
          [0, 956, 114, 116, 257, 330],
          [542, 717, 214, 199, 113, 276],
          [118, 956, 114, 116, 257, 330],
          [760, 717, 214, 199, 113, 276],
          [0, 0, 320, 235, 60, 81],
          [324, 0, 320, 235, 60, 81],
          [648, 0, 320, 235, 60, 81],
          [0, 239, 320, 235, 60, 81],
          [324, 239, 320, 235, 60, 81],
          [648, 239, 320, 235, 60, 81],
          [0, 478, 320, 235, 60, 81],
          [324, 478, 320, 235, 60, 81],
          [648, 478, 320, 235, 60, 81],
          [0, 717, 320, 235, 60, 81],
        ],
        [
          [218, 804, 60, 64, 280, 372],
          [556, 536, 214, 199, 113, 276],
          [282, 804, 60, 64, 280, 372],
          [774, 536, 214, 199, 113, 276],
          [346, 804, 60, 64, 280, 372],
          [0, 804, 214, 199, 113, 276],
          [0, 0, 274, 264, 83, 52],
          [278, 0, 274, 264, 83, 52],
          [556, 0, 274, 264, 83, 52],
          [834, 0, 274, 264, 83, 52],
          [0, 268, 274, 264, 83, 52],
          [278, 268, 274, 264, 83, 52],
          [556, 268, 274, 264, 83, 52],
          [834, 268, 274, 264, 83, 52],
          [0, 536, 274, 264, 83, 52],
          [278, 536, 274, 264, 83, 52],
        ],
        [
          [984, 717, 114, 116, 257, 330],
          [330, 717, 214, 199, 113, 276],
          [0, 956, 114, 116, 257, 330],
          [548, 717, 214, 199, 113, 276],
          [118, 956, 114, 116, 257, 330],
          [766, 717, 214, 199, 113, 276],
          [0, 0, 326, 235, 57, 81],
          [330, 0, 326, 235, 57, 81],
          [660, 0, 326, 235, 57, 81],
          [0, 239, 326, 235, 57, 81],
          [330, 239, 326, 235, 57, 81],
          [660, 239, 326, 235, 57, 81],
          [0, 478, 326, 235, 57, 81],
          [330, 478, 326, 235, 57, 81],
          [660, 478, 326, 235, 57, 81],
          [0, 717, 326, 235, 57, 81],
        ],
        [
          [1042, 765, 89, 85, 286, 325],
          [352, 765, 226, 207, 107, 271],
          [0, 1020, 89, 85, 286, 325],
          [582, 765, 226, 207, 107, 271],
          [93, 1020, 89, 85, 286, 325],
          [812, 765, 226, 207, 107, 271],
          [0, 0, 348, 251, 44, 74],
          [352, 0, 348, 251, 44, 74],
          [704, 0, 348, 251, 44, 74],
          [0, 255, 348, 251, 44, 74],
          [352, 255, 348, 251, 44, 74],
          [704, 255, 348, 251, 44, 74],
          [0, 510, 348, 251, 44, 74],
          [352, 510, 348, 251, 44, 74],
          [704, 510, 348, 251, 44, 74],
          [0, 765, 348, 251, 44, 74],
        ],
      ],
      b: [
        [0, 0, 290, 198, 75, 119],
        [294, 0, 290, 198, 75, 119],
        [588, 0, 290, 198, 75, 119],
      ],
      r: [
        [0, 671, 270, 211],
        [202, 379, 237, 246],
        [0, 379, 198, 288],
        [443, 379, 540, 230],
        [0, 0, 812, 375],
        [816, 0, 344, 324],
      ],
    },
    U = 12.8 / 110,
    old = D.drawPet,
    IM = {},
    cnt = { cat: Math.floor(Math.random() * 4), dog: Math.floor(Math.random() * 4) };
  const load = n => {
    let o = IM[n];
    if (!o) {
      o = IM[n] = { ok: 0, bad: 0, im: new Image() };
      o.im.onload = () => {
        o.ok = 1;
      };
      o.im.onerror = () => {
        if (o.bad) return;
        if (o.again) {
          o.bad = 1;
          return;
        }
        o.again = 1;
        setTimeout(() => {
          o.im.src = 'salon/' + n + '.webp?2';
        }, 1200);
      };
      o.im.src = 'salon/' + n + '.webp';
    }
    return o;
  };
  const all = () => {
    for (let i = 0; i < 8; i++) load('p' + i);
    load('bow');
    load('room');
  };
  const init0 = D.init;
  D.init = function (S) {
    all();
    return init0.apply(this, arguments);
  };
  const BC = ['#FF2D87', '#3D7BFF', '#9A67E6'],
    np0 = D.newPet;
  D.newPet = function (S) {
    np0.apply(this, arguments);
    if (S.pet && S.pet.bowC === '#FFD60A') S.pet.bowC = BC[2];
  };
  /* one layer: r = [x,y,w,h, place in the 440x506 frame], pivot in frame pixels */
  const lay = (c, im, r, a) => {
    if (a <= 0.01) return;
    const g = c.globalAlpha;
    c.globalAlpha = g * Math.min(1, a);
    c.drawImage(im, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]);
    c.globalAlpha = g;
  };
  D.drawPet = function (c, P, x, y, s, stage) {
    if (P._v == null) {
      const k = P.k === 'cat' ? 'cat' : 'dog';
      P._v = (k === 'cat' ? 0 : 4) + (cnt[k]++ % 4);
    }
    const o = load('p' + P._v),
      bw = load('bow');
    if (o.bad) return old.apply(this, arguments);
    const A = P._a || { t: performance.now() / 1000, lx: 0, ly: 0, hap: 0, wag: 1, sh: 0, joy: 0 },
      T = A.t,
      cat = P._v < 4,
      Q = R.p[P._v],
      dirty = stage < 1,
      wet = stage === 1,
      br = Math.sin(T * 2.4),
      sx = A.sh ? Math.sin(T * 46) * A.sh : 0,
      j = A.joy ? Math.sin(Math.PI * A.joy) : 0,
      left = 1 - Math.min(1, P.prog || 0);
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.fillStyle = 'rgba(70,30,60,.16)';
    c.beginPath();
    c.ellipse(1, 17.4, 17 - j * 3, 3.4 - j * 0.8, 0, 0, TAU);
    c.fill();
    if (!o.ok) {
      c.restore();
      return;
    }
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    const hap = A.hap > 0.5 && !sx,
      bl = !!sx || (T + (P._o || 0)) % 3.4 < 0.13,
      f = hap ? 1 : bl ? 2 : dirty ? 3 : 0,
      over = dirty ? left : wet ? left : 0,
      off = dirty ? 2 : 4;
    c.translate(sx * 1.1, 18 - j * 6);
    c.scale(1 - br * 0.007 + (j ? -0.03 : 0), 1 + br * 0.01 + (j ? 0.05 : 0));
    c.scale(U, U);
    c.translate(-220, -468);
    /* tail */ {
      const w = (cat ? Math.sin(T * 1.8) * 0.09 : Math.sin(T * (8 + A.hap * 8)) * (0.1 + A.hap * 0.16)) * A.wag,
        px = cat ? 300 : 284,
        py = cat ? 440 : 405;
      c.save();
      c.translate(px, py);
      c.rotate(w);
      c.translate(-px, -py);
      lay(c, o.im, Q[0], 1);
      lay(c, o.im, Q[off], over);
      c.restore();
    }
    lay(c, o.im, Q[1], 1);
    lay(c, o.im, Q[off + 1], over);
    /* head turns to the tool */ const hr =
      A.lx * 0.1 + (hap ? Math.sin(T * 3) * 0.06 : Math.sin(T * 0.9) * 0.02) + sx * 0.16;
    c.translate(220, 306);
    c.rotate(hr);
    c.translate(A.lx * 9 - 220, A.ly * 6 + br * 2 - 306);
    lay(c, o.im, Q[6 + f], 1);
    if (over) lay(c, o.im, Q[dirty ? (f === 1 ? 11 : f === 2 ? 12 : 10) : f === 1 ? 14 : f === 2 ? 15 : 13], over);
    if (P._bow && bw.ok) {
      const b = R.b[Math.max(0, BC.indexOf(P.bowC))],
        pop = P._bt == null ? ((P._bt = T), 0) : Math.min(1, (T - P._bt) / 0.28),
        z = 0.4 * (pop < 1 ? pop * (1 + 0.5 * Math.sin(pop * Math.PI)) : 1);
      c.save();
      c.translate(cat || P._v === 5 ? 286 : 288, cat || P._v === 5 ? 138 : 140);
      c.rotate(0.34 + Math.sin(T * 2.4) * 0.03);
      c.scale(z, z);
      c.translate(-220, -209);
      lay(c, bw.im, b, 1);
      c.restore();
    }
    c.restore();
    if (wet || A.sh) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.fillStyle = 'rgba(110,185,255,.85)';
      if (wet)
        for (let i = 0; i < 7; i++) {
          const q = (T * 0.7 + i * 0.37) % 1,
            X = -13 + i * 4.3,
            Y = 3 + q * 13;
          c.globalAlpha = (1 - q) * left;
          c.beginPath();
          c.moveTo(X, Y - 1.7);
          c.quadraticCurveTo(X + 1.3, Y + 0.4, X, Y + 1);
          c.quadraticCurveTo(X - 1.3, Y + 0.4, X, Y - 1.7);
          c.fill();
        }
      if (A.sh)
        for (let i = 0; i < 9; i++) {
          const q = (T * 2.6 + i * 0.11) % 1,
            a = (i / 9) * TAU;
          c.globalAlpha = 1 - q;
          c.beginPath();
          c.arc(Math.cos(a) * (14 + q * 13), -2 + Math.sin(a) * (13 + q * 10), 1.3 - q * 0.5, 0, TAU);
          c.fill();
        }
      c.globalAlpha = 1;
      c.restore();
    }
  };
  /* room pictures: 0 sponge 1 dryer 2 brush 3 shelf 4 table 5 window */
  const pic = (c, i, x, y, w) => {
    const o = IM.room,
      r = R.r[i];
    if (!o || !o.ok) return 0;
    const h = (w * r[3]) / r[2];
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(o.im, r[0], r[1], r[2], r[3], x - w / 2, y, w, h);
    return h;
  };
  D.wkTool = (c, i, x, y, s, col) => {
    if (i === 3) {
      const o = IM.bow;
      if (!o || !o.ok) return 0;
      const r = R.b[Math.max(0, BC.indexOf(col))],
        w = 10.6 * s,
        h = (w * r[3]) / r[2];
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(o.im, r[0], r[1], r[2], r[3], x - w / 2, y - h / 2, w, h);
      return 1;
    }
    const w = [11.4, 10.4, 7.8][i] * s,
      r = R.r[i];
    return pic(c, i, x, y - (w * r[3]) / r[2] / 2 - 0.3 * s, w);
  };
  D.wkWall = (c, wy) => {
    const o = IM.room;
    if (!o || !o.ok) return 0;
    pic(c, 5, 23, wy - 3, 33);
    const h = (31 * R.r[3][3]) / R.r[3][2];
    pic(c, 3, 78, wy + 23.5 - h, 33);
    return 1;
  };
  D.wkTable = (c, cy) => {
    const o = IM.room;
    if (!o || !o.ok) return 0;
    const w = 78,
      k = w / R.r[4][2];
    c.fillStyle = 'rgba(42,45,58,.13)';
    c.beginPath();
    c.ellipse(50, cy + 14 + R.r[4][3] * k - 1.6, 24, 3.2, 0, 0, TAU);
    c.fill();
    pic(c, 4, 50, cy + 14, w);
    return 1;
  };
  window.SlidesPictures = IM;
})();
