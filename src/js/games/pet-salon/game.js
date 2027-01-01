/* Pet Salon */
const SALON_STEPS = [
  ['wash', '🧽', 'Scrub'],
  ['dry', '💨', 'Dry'],
  ['brush', '🪮', 'Brush'],
  ['bow', '🎀', 'Bow'],
];
arcDefine('salon', {
  title: 'Pet Salon',
  endMs: 1500,
  scoreLeast: 28, // one pet with one step, without a tip for speed
  leadSignAt: 0.2,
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
  icon: arcadeIcon(
    '#F783AC',
    '<ellipse cx="19" cy="22" rx="10" ry="8" fill="#fff"/><circle cx="19" cy="13" r="6" fill="#fff"/><path d="M13 9l-2-4 4 2M25 9l2-4-4 2" fill="#fff"/><circle cx="17" cy="12" r="1" fill="#333"/><circle cx="21" cy="12" r="1" fill="#333"/><circle cx="27" cy="27" r="3" fill="#BDE0FE"/><circle cx="11" cy="28" r="2" fill="#BDE0FE"/>',
  ),
  init(state) {
    state.T = 75;
    state.tool = 0;
    this.newPet(state);
    state.done = 0;
  },
  newPet(state) {
    const random = state.rnd,
      k = random() < 0.5 ? 'dog' : 'cat',
      steps = [0, 1, 2, 3].filter(i => i === 0 || random() < 0.75);
    state.pet = {
      k,
      col: ['#F4D9B0', '#C8A27C', '#E8E8E8', '#2F2F2F', '#F5A65B'][Math.floor(random() * 5)],
      steps,
      i: 0,
      prog: 0,
      t0: state.t,
      bowC: ['#FF2D87', '#3D7BFF', '#FFD60A'][Math.floor(random() * 3)],
      spots: [...Array(7)].map(() => [random() * 24 - 12, random() * 18 - 8]),
    };
  },
  move(state, p) {
    if (!state.rub || state.rub.id !== p.id) return;
    const distance = Math.hypot(p.x - state.rub.x, p.y - state.rub.y);
    state.rub = p;
    const pet = state.pet,
      need = pet.steps[pet.i],
      cx = 50,
      cy = state.H * 0.48;
    if (Math.hypot(p.x - cx, p.y - cy) > 30) return;
    if (state.tool !== need) {
      if (!state.warnT || state.t - state.warnT > 1.2) {
        state.warnT = state.t;
        arcPop(state, `${SALON_STEPS[need][2]} comes next`, 50, state.H * 0.2, '#fff');
      }
      return;
    }
    pet.prog += distance / (need === 3 ? 8 : need === 0 ? 140 : 110);
    if (Math.random() < 0.3) {
      playEffect('plip', { pitch: 1 + pet.prog, vol: 0.25 });
    }
    if (pet.prog >= 1) {
      pet.prog = 0;
      pet.i++;
      // the finger is still rubbing: time to pick the next tool before the reminder comes
      state.warnT = state.t;
      playEffect('pop');
      if (pet.i >= pet.steps.length) {
        const tm = state.t - pet.t0,
          tip = Math.round(20 + pet.steps.length * 8 + Math.max(0, 30 - tm * 2.5));
        state.score += tip;
        state.done++;
        arcPop(state, '+$' + tip, 50, state.H * 0.3, '#FFD60A', true);
        hitFeel('light');
        state.leaving = { k: pet, t: state.t };
        this.newPet(state);
      }
    }
  },
  up(state, p) {
    if (state.rub && state.rub.id === p.id) state.rub = null;
  },
  step(state, dt) {
    if (state.t >= state.T && !state.over) {
      state.over = true;
      const pets = state.done === 1 ? '1 pet done' : state.done + ' pets done';
      arcSign(state, 'Time is up!', pets, { rank: 4, ms: 2000, y: 0.2 });
      playEffect('ding');
    }
  },
});

// Pet Salon
(() => {
  const salon = ARC.salon;
  if (!salon) return;
  const INK = '#2A2D3A',
    SALON_PINK = '#E0317D',
    N = ['Scrub', 'Dry', 'Brush', 'Bow'],
    TAU = Math.PI * 2;
  const roundRectPath = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  };
  const tx = (ctx, t, x, y, f, col, al) => {
    ctx.font = '600 ' + f + 'px Fredoka,"SW Display",system-ui,sans-serif';
    ctx.textAlign = al || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = col;
    ctx.fillText(t, x, y);
  };
  /* tools, drawn about 10 units tall round 0,0 */
  const tool = (ctx, tool, x, y, s, col) => {
    if (salon.paintTool && salon.paintTool(ctx, tool, x, y, s, col)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.lineWidth = 0.7;
    ctx.strokeStyle = INK;
    const fillStroke = f => {
      ctx.fillStyle = f;
      ctx.fill();
      ctx.stroke();
    };
    if (tool === 0) {
      ctx.rotate(-0.18);
      roundRectPath(ctx, -4.6, -2.6, 9.2, 6, 1.8);
      fillStroke('#FFD84D');
      roundRectPath(ctx, -4.6, -2.6, 9.2, 2.2, 1.1);
      fillStroke('#59C98B');
      ctx.fillStyle = '#E9B51E';
      [
        [-2.4, 1.6],
        [0.6, 2.2],
        [2.8, 1.2],
      ].forEach(p => {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 0.55, 0, TAU);
        ctx.fill();
      });
      [
        [-3.4, -4.4, 1.3],
        [-0.4, -5.2, 1.7],
        [2.8, -4.2, 1.1],
      ].forEach(p => {
        ctx.beginPath();
        ctx.arc(p[0], p[1], p[2], 0, TAU);
        fillStroke('#DDF3FF');
      });
    } else if (tool === 1) {
      roundRectPath(ctx, -1.2, 0, 2.8, 5.6, 1.2);
      fillStroke('#B9327B');
      ctx.beginPath();
      ctx.moveTo(-5, -3.6);
      ctx.lineTo(-1.6, -4.2);
      ctx.arc(1.2, -1.4, 3.4, -1.9, 1.9);
      ctx.lineTo(-1.6, 1);
      ctx.lineTo(-5, 0.6);
      ctx.closePath();
      fillStroke('#FF7DB0');
      ctx.beginPath();
      ctx.arc(1.4, -1.4, 1.4, 0, TAU);
      fillStroke('#fff');
    } else if (tool === 2) {
      ctx.rotate(0.5);
      roundRectPath(ctx, -1, 0.6, 2.2, 5.6, 1.1);
      fillStroke('#8D5BD6');
      ctx.beginPath();
      ctx.ellipse(0, -2.4, 3.3, 4, 0, 0, TAU);
      fillStroke('#B58BF2');
      ctx.beginPath();
      ctx.ellipse(0, -2.4, 2.1, 2.8, 0, 0, TAU);
      fillStroke('#F3EAFF');
      ctx.fillStyle = INK;
      for (let a = -1; a < 2; a++)
        for (let b = -1; b < 2; b++) {
          ctx.beginPath();
          ctx.arc(a * 1.05, -2.4 + b * 1.35, 0.3, 0, TAU);
          ctx.fill();
        }
    } else {
      const b = col || SALON_PINK;
      [-1, 1].forEach(d => {
        ctx.beginPath();
        ctx.moveTo(0, 0.4);
        ctx.lineTo(d * 2.6, 4.6);
        ctx.lineTo(d * 3.8, 3.2);
        ctx.closePath();
        fillStroke(b);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(d * 2, -4.4, d * 5.4, -4, d * 5, 0);
        ctx.bezierCurveTo(d * 5.2, 3, d * 2, 2.6, 0, 0);
        fillStroke(b);
      });
      roundRectPath(ctx, -1.3, -1.4, 2.6, 2.8, 1);
      fillStroke('#fff');
    }
    ctx.restore();
  };
  const bannerWidth = 22.4,
    bx = i => 12.5 + i * 25,
    TOP = height => height - 25,
    CY = height => height * 0.47;
  const tipOf = (state, pet) => Math.round(20 + pet.steps.length * 8 + Math.max(0, 30 - (state.t - pet.t0) * 2.5));
  salon.hud = state => Math.max(0, Math.ceil(state.T - state.t)) + 's';
  salon.down = function (state, p) {
    const height = state.H;
    if (p.y > TOP(height) - 2) {
      const i = Math.max(0, Math.min(3, Math.floor(p.x / 25)));
      if (state.tool !== i) state.tpop = state.t;
      state.tool = i;
      playEffect('tick');
      return;
    }
    state.rub = p;
  };
  salon.drawRoom = function (ctx, state, t) {
    const height = state.H,
      pet = state.pet,
      need = pet.steps[pet.i],
      cy = CY(height),
      floorY = cy + 13;
    // room
    ctx.fillStyle = '#FFE4EF';
    ctx.fillRect(0, 0, 100, floorY);
    ctx.fillStyle = '#FFD8E7';
    for (let i = 0; i < 7; i++) ctx.fillRect(i * 16 - 2, 0, 8, floorY);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, floorY - 5, 100, 5);
    ctx.fillStyle = '#F6B8D1';
    ctx.fillRect(0, floorY - 5.6, 100, 0.8);
    ctx.fillStyle = '#BDE9E2';
    ctx.fillRect(0, floorY, 100, height - floorY);
    ctx.fillStyle = '#A9DDD5';
    for (let r = 0; floorY + r * 9 < height; r++)
      for (let k = 0; k < 6; k++) if ((r + k) % 2) ctx.fillRect(k * 18 - 4, floorY + r * 9, 18, 9);
    {
      const gradient = ctx.createLinearGradient(0, 0, 0, floorY);
      gradient.addColorStop(0, 'rgba(196,70,130,.16)');
      gradient.addColorStop(0.35, 'rgba(255,255,255,0)');
      gradient.addColorStop(0.7, 'rgba(255,255,255,.22)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, floorY - 5.6);
      const q = ctx.createLinearGradient(0, floorY, 0, height);
      q.addColorStop(0, 'rgba(20,90,90,.16)');
      q.addColorStop(0.3, 'rgba(255,255,255,.10)');
      q.addColorStop(1, 'rgba(20,90,90,.10)');
      ctx.fillStyle = q;
      ctx.fillRect(0, floorY, 100, height - floorY);
    }
    {
      const wy = Math.max(31, cy - 51);
      if (!(salon.paintWall && salon.paintWall(ctx, wy))) {
        // window
        roundRectPath(ctx, 8, wy, 30, 25, 3);
        ctx.fillStyle = '#fff';
        ctx.fill();
        roundRectPath(ctx, 10, wy + 2, 26, 21, 2);
        ctx.fillStyle = '#BFE6FF';
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(18, wy + 13, 3, 0, TAU);
        ctx.arc(22, wy + 11.5, 4, 0, TAU);
        ctx.arc(26.5, wy + 13, 3, 0, TAU);
        ctx.fill();
        ctx.fillRect(22.4, wy + 2, 1.2, 21);
        ctx.fillStyle = '#F48FB6';
        ctx.beginPath();
        ctx.moveTo(7, wy - 1);
        ctx.lineTo(39, wy - 1);
        ctx.lineTo(39, wy + 4);
        for (let i = 4; i > 0; i--) ctx.quadraticCurveTo(7 + i * 8 - 4, wy + 9, 7 + i * 8 - 8, wy + 4);
        ctx.closePath();
        ctx.fill();
        // shelf
        ctx.fillStyle = '#C98A5B';
        roundRectPath(ctx, 60, wy + 20, 32, 2.4, 1);
        ctx.fill();
        [
          ['#7CC8F2', 64, 8],
          ['#FFD84D', 71, 6],
          ['#B58BF2', 78, 9],
          ['#59C98B', 86, 7],
        ].forEach(b => {
          roundRectPath(ctx, b[1] - 2.4, wy + 20 - b[2], 4.8, b[2], 1.2);
          ctx.fillStyle = b[0];
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.fillRect(b[1] - 2.4, wy + 20 - b[2] * 0.6, 4.8, b[2] * 0.28);
          ctx.fillStyle = INK;
          ctx.fillRect(b[1] - 1, wy + 18.6 - b[2], 2, 1.6);
        });
      }
    }
    if (salon.paintRug) salon.paintRug(ctx, state, t);
    // table
    const ty = cy + 22;
    if (!(salon.paintTable && salon.paintTable(ctx, cy))) {
      ctx.fillStyle = 'rgba(42,45,58,.12)';
      ctx.beginPath();
      ctx.ellipse(50, ty + 17, 34, 3.4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#C2437F';
      roundRectPath(ctx, 46, ty + 4, 8, 11, 1);
      ctx.fill();
      roundRectPath(ctx, 36, ty + 14, 28, 3.4, 1.7);
      ctx.fill();
      ctx.fillStyle = '#F06FA3';
      roundRectPath(ctx, 12, ty + 2, 76, 4.6, 2.3);
      ctx.fill();
      ctx.fillStyle = '#fff';
      roundRectPath(ctx, 12, ty - 3.4, 76, 7.6, 3.6);
      ctx.fill();
    }
    const leaving = state.leaving && state.t - state.leaving.t < 0.8 ? state.leaving : null,
      leaveTime = leaving ? (state.t - leaving.t) / 0.8 : 1,
      py = q => cy - Math.abs(Math.sin(q * 9)) * 4;
    const spark = (x, n, k) => {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + k,
          q = 1 + Math.sin(t / 160 + i * 2) * 0.4,
          X = x + Math.cos(a) * 21,
          Y = cy + Math.sin(i * 1.9 + k) * 18;
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = 'rgba(224,49,125,.55)';
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        for (let j = 0; j < 8; j++) {
          const r = j % 2 ? 0.6 : 2 * q,
            g = (j * Math.PI) / 4;
          ctx.lineTo(X + Math.cos(g) * r, Y + Math.sin(g) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    };
    if (leaving) {
      const x = 50 + leaveTime * 80;
      this.drawPet(ctx, leaving.k, x, py(leaveTime), 1.25, 3);
      if (leaving.k.steps.includes(3)) this.bow(ctx, leaving.k, x, py(leaveTime));
      spark(x, 6, 0);
    }
    const ease = leaving ? 1 - Math.pow(1 - leaveTime, 2) : 1,
      px = leaving ? -32 + ease * 82 : 50,
      wig = state.rub && state.tool === need ? Math.sin(t / 55) * 0.6 : 0,
      st = pet.i === 0 ? 0 : pet.steps[pet.i - 1] === 0 && need === 1 ? 1 : 2;
    this.drawPet(ctx, pet, px + wig, leaving ? py(leaveTime) : cy, 1.25, st);
    if (need === 2 && pet.prog > 0) spark(px, Math.floor(pet.prog * 7), 1);
    if (need === 3 && pet.prog > 0.3) this.bow(ctx, pet, px, cy);
    if (need === 0 && pet.prog > 0)
      for (let i = 0; i < Math.floor(pet.prog * 18); i++) {
        const X = px + Math.sin(i * 2.1) * 18,
          Y = cy + 3 + Math.cos(i * 1.7) * 15,
          r = 2 + (i % 3) * 0.9;
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.strokeStyle = 'rgba(120,180,230,.6)';
        ctx.lineWidth = 0.35;
        ctx.beginPath();
        ctx.arc(X, Y, r, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    if (need === 1 && state.rub && state.tool === 1) {
      ctx.strokeStyle = 'rgba(255,255,255,.9)';
      ctx.lineWidth = 0.9;
      ctx.lineCap = 'round';
      for (let i = -1; i < 2; i++) {
        const o = (t / 60 + i * 3) % 8;
        ctx.beginPath();
        ctx.moveTo(state.rub.x - 9 - o, state.rub.y - 6 + i * 3);
        ctx.lineTo(state.rub.x - 13 - o, state.rub.y - 6 + i * 3);
        ctx.stroke();
      }
    }
    // tip that runs down + pets done
    const tip = tipOf(state, pet);
    roundRectPath(ctx, 4, 17.5, 33, 8, 4);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(8.5, 21.5, 2.7, 0, TAU);
    ctx.fillStyle = '#FFC93C';
    ctx.fill();
    ctx.lineWidth = 0.5;
    ctx.strokeStyle = '#C98A00';
    ctx.stroke();
    tx(ctx, '$', 8.5, 21.7, 3.2, '#7A5200');
    tx(ctx, 'Tip $' + tip, 13, 21.7, 3.7, INK, 'left');
    roundRectPath(ctx, 66, 17.5, 30, 8, 4);
    ctx.fillStyle = '#fff';
    ctx.fill();
    tx(ctx, state.done + (state.done === 1 ? ' pet' : ' pets') + ' done', 81, 21.7, 3.3, INK);
    // progress
    const by = TOP(height) - 12;
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    roundRectPath(ctx, 14, by - 8.4, 72, 16, 6);
    ctx.fill();
    tx(ctx, N[need] + ' the ' + (pet.k === 'cat' ? 'kitty' : 'puppy'), 50, by - 4.5, 4.4, INK);
    roundRectPath(ctx, 18, by, 64, 5, 2.5);
    ctx.fillStyle = '#F3D3E1';
    ctx.fill();
    if (pet.prog > 0.01) {
      roundRectPath(ctx, 19, by + 1, Math.max(3, 62 * Math.min(1, pet.prog)), 3, 1.5);
      ctx.fillStyle = SALON_PINK;
      ctx.fill();
    }
    // one tool bar: done = check, next = bobbing, not needed = faded
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    roundRectPath(ctx, -4, TOP(height) - 2.5, 108, 40, 6);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const x = bx(i),
        k = pet.steps.indexOf(i),
        done = k >= 0 && k < pet.i,
        on = state.tool === i,
        nx = i === need,
        pop =
          on && state.tpop != null && state.t - state.tpop < 0.25
            ? 1 + Math.sin(((state.t - state.tpop) / 0.25) * Math.PI) * 0.12
            : 1,
        y0 = TOP(height) + (nx && !on ? -Math.abs(Math.sin(t / 260)) * 1.4 : 0);
      ctx.save();
      ctx.globalAlpha = k < 0 ? 0.38 : 1;
      ctx.translate(x, y0 + 10.5);
      ctx.scale(pop, pop);
      ctx.translate(-x, -(y0 + 10.5));
      roundRectPath(ctx, x - bannerWidth / 2, y0 + 1.2, bannerWidth, 20.5, 5);
      ctx.fillStyle = on ? '#A81E5C' : '#E3C3D3';
      ctx.fill();
      roundRectPath(ctx, x - bannerWidth / 2, y0, bannerWidth, 20.5, 5);
      ctx.fillStyle = on ? SALON_PINK : '#fff';
      ctx.fill();
      if (nx && !on) {
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = SALON_PINK;
        ctx.stroke();
      }
      if (on && salon.paintTool) {
        ctx.fillStyle = '#FFF1F7';
        roundRectPath(ctx, x - 9.4, y0 + 1.7, 18.8, 12.9, 4);
        ctx.fill();
      }
      tool(ctx, i, x, y0 + 8.6, 1.12, pet.bowC);
      tx(ctx, N[i], x, y0 + 17.3, 3.3, on ? '#fff' : INK);
      if (done) {
        ctx.beginPath();
        ctx.arc(x + bannerWidth / 2 - 3, y0 + 2.5, 2.9, 0, TAU);
        ctx.fillStyle = '#1F9D61';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.8;
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x + bannerWidth / 2 - 4.3, y0 + 2.5);
        ctx.lineTo(x + bannerWidth / 2 - 3.3, y0 + 3.5);
        ctx.lineTo(x + bannerWidth / 2 - 1.7, y0 + 1.5);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (state.rub) {
      state.rubbedAt = state.t;
      tool(ctx, state.tool, state.rub.x, state.rub.y - 4, 1.5, pet.bowC);
      return;
    }
    // nobody rubs for a while: the right tool shows by itself how it goes, see-through
    const waited = state.t - Math.max(state.rubbedAt || 0, state.tpop || 0, pet.t0) - (state.done ? 4 : 1.5);
    if (state.tool === need && waited > 0 && !state.over) {
      const sway = LESS_MOTION ? 0 : Math.sin(waited * 3.4);
      ctx.save();
      ctx.globalAlpha = Math.min(1, waited * 2) * 0.72;
      tool(ctx, need, 50 + sway * 15, CY(height) + Math.cos(waited * 1.7) * (LESS_MOTION ? 0 : 5), 1.5, pet.bowC);
      ctx.restore();
    }
  };
})();

/*
 * Pet Salon: the pet is alive (breathes, blinks, watches the tool, wags, enjoys it, shakes off water,
 * hops when a step is done); finished pets wait on the rug. Drawing only, scoring and steps are
 * unchanged.
 */
(() => {
  const salon = ARC.salon;
  if (!salon) return;
  const TAU = Math.PI * 2,
    INK = '#5B3A4A',
    cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const pose = (pet, t) => pet._a || { t, lx: 0, ly: 0, hap: 0, wag: 1, sh: 0, joy: 0, fl: 0 };
  salon.drawPetByHand = function (ctx, pet, x, y, s, stage) {
    const poseNow = pose(pet, performance.now() / 1000),
      T = poseNow.t,
      col = pet.col,
      dk = col === '#2F2F2F',
      lt = dk ? '#6E6E6E' : '#FFF6EA',
      cat = pet.k === 'cat',
      dirty = stage < 1,
      wet = stage === 1,
      br = Math.sin(T * 2.4),
      sx = poseNow.sh ? Math.sin(T * 46) * poseNow.sh : 0,
      j = poseNow.joy ? Math.sin(Math.PI * poseNow.joy) : 0;
    const fillStroke = () => {
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = INK;
      ctx.stroke();
    };
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.beginPath();
    ctx.ellipse(0, 18, 18 - j * 4, 4 - j, 0, 0, TAU);
    ctx.fill();
    ctx.translate(sx * 1.1, -j * 6);
    ctx.translate(0, 18);
    ctx.scale(1 - br * 0.008 + (j ? -0.03 : 0), 1 + br * 0.012 + (j ? 0.05 : 0));
    ctx.translate(0, -18);
    // tail
    {
      const w =
        (cat ? Math.sin(T * 1.8) * 0.16 : Math.sin(T * (8 + poseNow.hap * 8)) * (0.16 + poseNow.hap * 0.26)) *
        poseNow.wag;
      ctx.save();
      ctx.translate(12, 9);
      ctx.rotate(w);
      ctx.translate(-12, -9);
      ctx.lineWidth = 5.4;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      if (cat) {
        ctx.moveTo(11, 11);
        ctx.bezierCurveTo(21, 11, 23, 2, 19 + w * 8, -5);
      } else {
        ctx.moveTo(12, 8);
        ctx.quadraticCurveTo(19, 3, 18, -3);
      }
      ctx.stroke();
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = col;
      ctx.stroke();
      ctx.restore();
    }
    // body, belly, paws
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 7, cat ? 13.5 : 15, 10.5, 0, 0, TAU);
    fillStroke();
    ctx.fillStyle = lt;
    ctx.beginPath();
    ctx.ellipse(0, 10, 7.5, 6, 0, 0, TAU);
    ctx.fill();
    if (dirty) {
      ctx.fillStyle = 'rgba(110,80,40,.5)';
      pet.spots.forEach(([a, b], i) => {
        if (b > 1 && i / pet.spots.length >= pet.prog) {
          ctx.beginPath();
          ctx.ellipse(a * 0.85, b + 3, 2.7, 2.2, a, 0, TAU);
          ctx.fill();
        }
      });
    }
    [-6.5, 6.5].forEach((px, i) => {
      const up = poseNow.hap > 0.5 && !cat ? Math.max(0, Math.sin(T * 9 + i * Math.PI)) * 0.9 : 0;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(px, 16.2 - up, 4.2, 2.6, 0, 0, TAU);
      fillStroke();
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(px - 1.2, 15.6 - up);
      ctx.lineTo(px - 1.2, 17.4 - up);
      ctx.moveTo(px + 1.2, 15.6 - up);
      ctx.lineTo(px + 1.2, 17.4 - up);
      ctx.stroke();
    });
    // head turns to the tool
    ctx.save();
    const hr = poseNow.lx * 0.13 + (poseNow.hap > 0.5 ? Math.sin(T * 3) * 0.07 : Math.sin(T * 0.9) * 0.025) + sx * 0.22;
    ctx.translate(0, 2);
    ctx.rotate(hr);
    ctx.translate(poseNow.lx * 1.2, -2 + poseNow.ly * 0.9 + br * 0.25);
    if (cat) {
      [-1, 1].forEach(d => {
        const tw = Math.sin(T * 0.7 + d) > 0.96 ? Math.sin(T * 40) * 0.08 : 0;
        ctx.save();
        ctx.translate(d * 6, -13);
        ctx.rotate(tw + d * poseNow.hap * 0.12);
        ctx.translate(-d * 6, 13);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(d * 2.6, -14);
        ctx.lineTo(d * 9, -21.5);
        ctx.lineTo(d * 9.7, -10);
        ctx.closePath();
        fillStroke();
        ctx.fillStyle = '#FFB3C7';
        ctx.beginPath();
        ctx.moveTo(d * 4.6, -14);
        ctx.lineTo(d * 8.4, -18.6);
        ctx.lineTo(d * 8.6, -12.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    }
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, -7, 10.4, 10, 0, 0, TAU);
    fillStroke();
    if (poseNow.fl > 0) {
      // fluffy after the brush
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = INK;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-3.6, -16.3);
      ctx.quadraticCurveTo(-3.4, -19.4 * 1, -1.2, -18.2);
      ctx.quadraticCurveTo(-0.2, -21, 1.4, -18.4);
      ctx.quadraticCurveTo(3.8, -19.4, 3.4, -16.4);
      ctx.fill();
      ctx.stroke();
    }
    if (!cat) {
      [-1, 1].forEach(d => {
        ctx.save();
        ctx.translate(d * 8.6, -12.4);
        ctx.rotate(-d * (j * 0.7 + poseNow.hap * 0.1) + sx * 0.5 + Math.sin(T * 2.4 + d) * 0.03);
        ctx.fillStyle = dk ? '#555' : '#8D6E63';
        ctx.beginPath();
        ctx.ellipse(d * 1.4, 6.4, 3.8, 8, d * 0.3, 0, TAU);
        fillStroke();
        ctx.restore();
      });
    }
    if (dirty) {
      ctx.fillStyle = 'rgba(110,80,40,.5)';
      pet.spots.forEach(([a, b], i) => {
        if (b <= 1 && i / pet.spots.length >= pet.prog) {
          ctx.beginPath();
          ctx.ellipse(cl(a * 0.55, -6, 6), b * 0.5 - 11, 2, 1.6, a, 0, TAU);
          ctx.fill();
        }
      });
    }
    const fx = poseNow.lx * 1.5,
      fy = poseNow.ly * 1.1;
    ctx.fillStyle = lt;
    ctx.beginPath();
    ctx.ellipse(fx * 0.8, -3 + fy * 0.6, 5.6, 4.1, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,120,160,' + (0.32 + poseNow.hap * 0.22) + ')';
    ctx.beginPath();
    ctx.ellipse(-6.8 + fx * 0.6, -4.2 + fy, 1.9, 1.2, 0, 0, TAU);
    ctx.ellipse(6.8 + fx * 0.6, -4.2 + fy, 1.9, 1.2, 0, 0, TAU);
    ctx.fill();
    const bl = (T + (pet._o || 0)) % 3.4 < 0.13,
      ec = dk ? '#fff' : '#2A2D3A';
    [-3.9, 3.9].forEach(ex => {
      const X = ex + fx,
        Y = -8.4 + fy;
      if (poseNow.hap > 0.5 || sx || bl) {
        ctx.strokeStyle = ec;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        if (poseNow.hap > 0.5 && !sx) {
          ctx.moveTo(X - 1.9, Y + 0.5);
          ctx.quadraticCurveTo(X, Y - 2.3, X + 1.9, Y + 0.5);
        } else {
          ctx.moveTo(X - 1.8, Y);
          ctx.quadraticCurveTo(X, Y + 1, X + 1.8, Y);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = ec;
        ctx.beginPath();
        ctx.ellipse(X, Y, 2.1, 2.4, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = dk ? '#2A2D3A' : '#fff';
        ctx.beginPath();
        ctx.arc(X + 0.6 + poseNow.lx * 0.4, Y - 0.8 + poseNow.ly * 0.3, 0.8, 0, TAU);
        ctx.arc(X - 0.7 + poseNow.lx * 0.4, Y + 0.9, 0.38, 0, TAU);
        ctx.fill();
      }
    });
    if (dirty && poseNow.hap < 0.5) {
      ctx.strokeStyle = ec;
      ctx.lineWidth = 0.6;
      [-1, 1].forEach(d => {
        ctx.beginPath();
        ctx.moveTo(d * 2.6 + fx, -11.6 + fy);
        ctx.lineTo(d * 5.4 + fx, -10.9 + fy);
        ctx.stroke();
      });
    }
    const nx = fx * 1.1,
      ny = fy * 0.8;
    if (poseNow.hap > 0.5) {
      ctx.fillStyle = '#A8324F';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(nx - 2.6, -2.5 + ny);
      ctx.quadraticCurveTo(nx, -1.7 + ny, nx + 2.6, -2.5 + ny);
      ctx.quadraticCurveTo(nx + 2, 1.6 + ny, nx, 1.6 + ny);
      ctx.quadraticCurveTo(nx - 2, 1.6 + ny, nx - 2.6, -2.5 + ny);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FF8FA9';
      ctx.beginPath();
      ctx.ellipse(nx, 0.5 + ny, 1.4, cat ? 0.8 : 1.5 + Math.sin(T * 14) * 0.25, 0, 0, TAU);
      ctx.fill();
    } else {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(nx, -3.4 + ny);
      ctx.quadraticCurveTo(nx - 1, -1.6 + ny, nx - 2.2, -2.3 + ny);
      ctx.moveTo(nx, -3.4 + ny);
      ctx.quadraticCurveTo(nx + 1, -1.6 + ny, nx + 2.2, -2.3 + ny);
      ctx.stroke();
    }
    ctx.fillStyle = cat ? '#FF6F96' : '#3A2A33';
    ctx.beginPath();
    ctx.ellipse(nx, -4.4 + ny, cat ? 1.4 : 1.9, cat ? 1 : 1.35, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.beginPath();
    ctx.arc(nx - 0.5, -4.9 + ny, 0.4, 0, TAU);
    ctx.fill();
    if (cat) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.35;
      [-1, 1].forEach(d => {
        ctx.beginPath();
        ctx.moveTo(d * 4.6 + fx, -3.4 + fy);
        ctx.lineTo(d * 10.4 + fx, -4.6 + fy);
        ctx.moveTo(d * 4.6 + fx, -2.5 + fy);
        ctx.lineTo(d * 10.4 + fx, -2 + fy);
        ctx.stroke();
      });
    }
    if (pet._bow) {
      ctx.save();
      ctx.translate(6, -15.4);
      ctx.rotate(0.35);
      ctx.scale(0.8, 0.8);
      [-1, 1].forEach(d => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(d * 2, -4.4, d * 5.4, -4, d * 5, 0);
        ctx.bezierCurveTo(d * 5.2, 3, d * 2, 2.6, 0, 0);
        ctx.fillStyle = pet.bowC;
        fillStroke();
      });
      ctx.beginPath();
      ctx.arc(0, 0, 1.5, 0, TAU);
      ctx.fillStyle = '#fff';
      fillStroke();
      ctx.restore();
    }
    ctx.restore();
    if (wet) {
      ctx.fillStyle = 'rgba(120,190,255,.8)';
      for (let i = 0; i < 7; i++) {
        const q = (T * 0.7 + i * 0.37) % 1,
          X = -13 + i * 4.3,
          Y = 4 + q * 13;
        ctx.globalAlpha = 1 - q;
        ctx.beginPath();
        ctx.moveTo(X, Y - 1.7);
        ctx.quadraticCurveTo(X + 1.3, Y + 0.4, X, Y + 1);
        ctx.quadraticCurveTo(X - 1.3, Y + 0.4, X, Y - 1.7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (poseNow.sh)
      for (let i = 0; i < 9; i++) {
        const q = (T * 2.6 + i * 0.11) % 1,
          angle = (i / 9) * TAU;
        ctx.globalAlpha = 1 - q;
        ctx.fillStyle = '#8CCBFF';
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * (14 + q * 13), -2 + Math.sin(angle) * (13 + q * 10), 1.3 - q * 0.5, 0, TAU);
        ctx.fill();
      }
    ctx.globalAlpha = 1;
    ctx.restore();
  };
  salon.bow = () => {};
  const heart = (ctx, x, y, r) => {
    ctx.beginPath();
    ctx.moveTo(x, y + r);
    ctx.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.7, y - r * 0.2, x, y + r);
    ctx.fill();
  };

  salon.draw = function (ctx, state, t) {
    const pet = state.pet,
      height = state.H,
      cy = height * 0.47,
      need = pet.steps[pet.i],
      T = t / 1000,
      leaving = state.leaving;
    if (state.petNow !== pet) {
      if (state.petNow) {
        state.petNow._a = null;
        (state.petsLeaving = state.petsLeaving || []).push({ p: state.petNow, t: state.t });
        if (state.petsLeaving.length > 4) state.petsLeaving.shift();
      }
      state.petNow = pet;
      state.petIndex = pet.i;
      state.petJumpAt = -9;
      state.wkL = [0, 0];
      pet._o = (state.done || 0) * 1.3;
    }
    if (state.petIndex !== pet.i) {
      state.petIndex = pet.i;
      state.petJumpAt = state.t;
    }
    const on = state.rub && state.tool === need && Math.hypot(state.rub.x - 50, state.rub.y - cy) < 30,
      L = state.wkL,
      gx = state.rub ? cl((state.rub.x - 50) / 24, -1, 1) : Math.sin(T * 0.6) * 0.5,
      gy = state.rub ? cl((state.rub.y - cy + 8) / 24, -1, 1) : 0;
    L[0] += (gx - L[0]) * 0.16;
    L[1] += (gy - L[1]) * 0.16;
    const je = state.t - state.petJumpAt,
      joy = je < 0.55 ? je / 0.55 : 0,
      wet = pet.i > 0 && pet.steps[pet.i - 1] === 0 && need === 1,
      cyc = (state.t - state.petJumpAt - 1) % 2.6;
    pet._a = {
      t: T,
      lx: L[0],
      ly: L[1],
      hap: on || joy || je < 1 ? 1 : 0,
      wag: 1,
      sh: wet && !on && state.t - state.petJumpAt > 1 && cyc >= 0 && cyc < 0.6 ? Math.sin((cyc / 0.6) * Math.PI) : 0,
      joy,
      fl: pet.steps.includes(2) && (pet.steps.indexOf(2) < pet.i || (need === 2 && pet.prog > 0.5)) ? 1 : 0,
    };
    pet._bow = need === 3 && pet.prog > 0.3;
    if (leaving && state.t - leaving.t < 0.8) {
      leaving.k._a = { t: T, lx: 0.6, ly: 0, hap: 1, wag: 1, sh: 0, joy: 0, fl: leaving.k.steps.includes(2) };
      leaving.k._bow = leaving.k.steps.includes(3);
    }
    salon.drawRoom(ctx, state, t);
    this.paintPets(ctx, state, t);
    if (on && need !== 1) {
      ctx.fillStyle = '#FF5C95';
      for (let i = 0; i < 3; i++) {
        const q = (T * 0.8 + i / 3) % 1;
        ctx.globalAlpha = (1 - q) * 0.95;
        heart(ctx, 50 + (i - 1) * 13 + Math.sin(T * 3 + i * 2) * 2, cy - 24 - q * 13, 1.7 + q * 0.7);
      }
      ctx.globalAlpha = 1;
    }
  };
  /* rug + the pets that are done, called by the room drawing between floor and table */
  salon.paintRug = function (ctx, state, t) {
    const cy = state.H * 0.47,
      y = cy + 52,
      h = state.H - 25 - 14 - y;
    if (h < 6) return;
    ctx.fillStyle = 'rgba(42,45,58,.08)';
    ctx.beginPath();
    ctx.ellipse(50, y + 3.6, 45, 9.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#F9A9C8';
    ctx.beginPath();
    ctx.ellipse(50, y + 2, 45, 9.5, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 0.8;
    ctx.setLineDash([2.4, 1.8]);
    ctx.beginPath();
    ctx.ellipse(50, y + 2, 41, 7.7, 0, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  salon.paintPets = function (ctx, state, t) {
    const cy = state.H * 0.47,
      y = cy + 52;
    if (state.H - 39 - y < 6) return;
    (state.petsLeaving || []).forEach((o, i, a) => {
      const age = state.t - o.t - 0.55 - (i < a.length - 1 ? -9 : 0);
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
      this.drawPet(ctx, o.p, o.x, y - 6 - (1 - q) * 14 * (1 - q), 0.56, 3);
    });
  };
})();

/*
 * Pet Salon: 8 modelled pets (4 cats, 4 dogs) from salon/*.webp instead of the drawn one. Layers:
 * tail, body, head with faces, each clean, muddy and wet. The drawn pet stays only as a safety net if
 * a picture cannot load.
 */
(() => {
  const salon = ARC.salon;
  if (!salon) return;
  const TAU = Math.PI * 2,
    sheets = {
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
    pictures = {},
    cnt = { cat: Math.floor(Math.random() * 4), dog: Math.floor(Math.random() * 4) };
  const load = n => {
    let picture = pictures[n];
    if (!picture) {
      picture = pictures[n] = { ok: 0, bad: 0, im: new Image() };
      picture.im.onload = () => {
        picture.ok = 1;
      };
      picture.im.onerror = () => {
        if (picture.bad) return;
        if (picture.again) {
          picture.bad = 1;
          return;
        }
        picture.again = 1;
        setTimeout(() => {
          picture.im.src = 'salon/' + n + '.webp?2';
        }, 1200);
      };
      picture.im.src = 'salon/' + n + '.webp';
    }
    return picture;
  };
  const all = () => {
    for (let i = 0; i < 8; i++) load('p' + i);
    load('bow');
    load('room');
  };

  addStep(salon, 'init', (next, ...args) => {
    all();
    return next(...args);
  });
  const BOW_COLORS = ['#FF2D87', '#3D7BFF', '#9A67E6'];
  addStep(salon, 'newPet', (next, ...args) => {
    const [state] = args;
    next(...args);
    if (state.pet && state.pet.bowC === '#FFD60A') state.pet.bowC = BOW_COLORS[2];
  });
  /* one layer: r = [x,y,w,h, place in the 440x506 frame], pivot in frame pixels */
  const lay = (ctx, im, r, a) => {
    if (a <= 0.01) return;
    const globalAlpha = ctx.globalAlpha;
    ctx.globalAlpha = globalAlpha * Math.min(1, a);
    ctx.drawImage(im, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]);
    ctx.globalAlpha = globalAlpha;
  };
  salon.drawPet = function (ctx, pet, x, y, s, stage) {
    if (pet._v == null) {
      const k = pet.k === 'cat' ? 'cat' : 'dog';
      pet._v = (k === 'cat' ? 0 : 4) + (cnt[k]++ % 4);
    }
    const sheet = load('p' + pet._v),
      bw = load('bow');
    if (sheet.bad) return salon.drawPetByHand(...arguments);
    const motion = pet._a || { t: performance.now() / 1000, lx: 0, ly: 0, hap: 0, wag: 1, sh: 0, joy: 0 },
      T = motion.t,
      cat = pet._v < 4,
      crops = sheets.p[pet._v],
      dirty = stage < 1,
      wet = stage === 1,
      br = Math.sin(T * 2.4),
      sx = motion.sh ? Math.sin(T * 46) * motion.sh : 0,
      j = motion.joy ? Math.sin(Math.PI * motion.joy) : 0,
      left = 1 - Math.min(1, pet.prog || 0);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(70,30,60,.16)';
    ctx.beginPath();
    ctx.ellipse(1, 17.4, 17 - j * 3, 3.4 - j * 0.8, 0, 0, TAU);
    ctx.fill();
    if (!sheet.ok) {
      ctx.restore();
      return;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const hap = motion.hap > 0.5 && !sx,
      bl = !!sx || (T + (pet._o || 0)) % 3.4 < 0.13,
      faceIndex = hap ? 1 : bl ? 2 : dirty ? 3 : 0,
      over = dirty ? left : wet ? left : 0,
      off = dirty ? 2 : 4;
    ctx.translate(sx * 1.1, 18 - j * 6);
    ctx.scale(1 - br * 0.007 + (j ? -0.03 : 0), 1 + br * 0.01 + (j ? 0.05 : 0));
    ctx.scale(U, U);
    ctx.translate(-220, -468);
    // tail
    {
      const w =
          (cat ? Math.sin(T * 1.8) * 0.09 : Math.sin(T * (8 + motion.hap * 8)) * (0.1 + motion.hap * 0.16)) *
          motion.wag,
        px = cat ? 300 : 284,
        py = cat ? 440 : 405;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(w);
      ctx.translate(-px, -py);
      lay(ctx, sheet.im, crops[0], 1);
      lay(ctx, sheet.im, crops[off], over);
      ctx.restore();
    }
    lay(ctx, sheet.im, crops[1], 1);
    lay(ctx, sheet.im, crops[off + 1], over);
    // head turns to the tool
    const hr = motion.lx * 0.1 + (hap ? Math.sin(T * 3) * 0.06 : Math.sin(T * 0.9) * 0.02) + sx * 0.16;
    ctx.translate(220, 306);
    ctx.rotate(hr);
    ctx.translate(motion.lx * 9 - 220, motion.ly * 6 + br * 2 - 306);
    lay(ctx, sheet.im, crops[6 + faceIndex], 1);
    if (over)
      lay(
        ctx,
        sheet.im,
        crops[
          dirty ? (faceIndex === 1 ? 11 : faceIndex === 2 ? 12 : 10) : faceIndex === 1 ? 14 : faceIndex === 2 ? 15 : 13
        ],
        over,
      );
    if (pet._bow && bw.ok) {
      const b = sheets.b[Math.max(0, BOW_COLORS.indexOf(pet.bowC))],
        pop = pet._bt == null ? ((pet._bt = T), 0) : Math.min(1, (T - pet._bt) / 0.28),
        z = 0.4 * (pop < 1 ? pop * (1 + 0.5 * Math.sin(pop * Math.PI)) : 1);
      ctx.save();
      ctx.translate(cat || pet._v === 5 ? 286 : 288, cat || pet._v === 5 ? 138 : 140);
      ctx.rotate(0.34 + Math.sin(T * 2.4) * 0.03);
      ctx.scale(z, z);
      ctx.translate(-220, -209);
      lay(ctx, bw.im, b, 1);
      ctx.restore();
    }
    ctx.restore();
    if (wet || motion.sh) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = 'rgba(110,185,255,.85)';
      if (wet)
        for (let i = 0; i < 7; i++) {
          const q = (T * 0.7 + i * 0.37) % 1,
            X = -13 + i * 4.3,
            Y = 3 + q * 13;
          ctx.globalAlpha = (1 - q) * left;
          ctx.beginPath();
          ctx.moveTo(X, Y - 1.7);
          ctx.quadraticCurveTo(X + 1.3, Y + 0.4, X, Y + 1);
          ctx.quadraticCurveTo(X - 1.3, Y + 0.4, X, Y - 1.7);
          ctx.fill();
        }
      if (motion.sh)
        for (let i = 0; i < 9; i++) {
          const q = (T * 2.6 + i * 0.11) % 1,
            angle = (i / 9) * TAU;
          ctx.globalAlpha = 1 - q;
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * (14 + q * 13), -2 + Math.sin(angle) * (13 + q * 10), 1.3 - q * 0.5, 0, TAU);
          ctx.fill();
        }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  };
  /* room pictures: 0 sponge 1 dryer 2 brush 3 shelf 4 table 5 window */
  const pic = (c, i, x, y, w) => {
    const room = pictures.room,
      r = sheets.r[i];
    if (!room || !room.ok) return 0;
    const h = (w * r[3]) / r[2];
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(room.im, r[0], r[1], r[2], r[3], x - w / 2, y, w, h);
    return h;
  };
  salon.paintTool = (ctx, tool, x, y, s, col) => {
    if (tool === 3) {
      const bow = pictures.bow;
      if (!bow || !bow.ok) return 0;
      const r = sheets.b[Math.max(0, BOW_COLORS.indexOf(col))],
        w = 10.6 * s,
        h = (w * r[3]) / r[2];
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bow.im, r[0], r[1], r[2], r[3], x - w / 2, y - h / 2, w, h);
      return 1;
    }
    const w = [11.4, 10.4, 7.8][tool] * s,
      r = sheets.r[tool];
    return pic(ctx, tool, x, y - (w * r[3]) / r[2] / 2 - 0.3 * s, w);
  };
  salon.paintWall = (ctx, wy) => {
    const room = pictures.room;
    if (!room || !room.ok) return 0;
    pic(ctx, 5, 23, wy - 3, 33);
    const h = (31 * sheets.r[3][3]) / sheets.r[3][2];
    pic(ctx, 3, 78, wy + 23.5 - h, 33);
    return 1;
  };
  salon.paintTable = (ctx, cy) => {
    const room = pictures.room;
    if (!room || !room.ok) return 0;
    const w = 78,
      k = w / sheets.r[4][2];
    ctx.fillStyle = 'rgba(42,45,58,.13)';
    ctx.beginPath();
    ctx.ellipse(50, cy + 14 + sheets.r[4][3] * k - 1.6, 24, 3.2, 0, 0, TAU);
    ctx.fill();
    pic(ctx, 4, 50, cy + 14, w);
    return 1;
  };
})();
