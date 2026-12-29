/* Flick Kick */

/*
 * Flick Kick: Flick Kick Football look. Behind-the-ball camera, floodlit stadium with crowd and ad
 * boards, goal in perspective with a real net, keeper who dives, a wall from kick 4, wind, top-bin
 * and target bonuses.
 */
(() => {
  const flickKick = { n: 10 };

  function fkG(height) {
    const gT = height * 0.17,
      gB = height * 0.5;
    return { gT, gB, gL: 5, gR: 95, hor: height * 0.38, bY: height * 0.83 };
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function kickStillPicture(ctx, height, rnd) {
    const goal = fkG(height);
    let gradient = ctx.createLinearGradient(0, 0, 0, height * 0.3);
    gradient.addColorStop(0, '#0B1630');
    gradient.addColorStop(1, '#1D3768');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 100, height);
    /* floodlights */
    for (const x of [10, 90]) {
      ctx.fillStyle = '#2A3448';
      ctx.fillRect(x - 0.6, height * 0.02, 1.2, height * 0.14);
      ctx.fillStyle = '#E9F1FF';
      rr(ctx, x - 6, height * 0.015, 12, 3.4, 0.8);
      ctx.fill();
      const gradient = ctx.createRadialGradient(x, height * 0.03, 1, x, height * 0.03, 28);
      gradient.addColorStop(0, 'rgba(255,255,240,.45)');
      gradient.addColorStop(1, 'rgba(255,255,240,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, height * 0.4);
    }
    /* stands: three tiers of crowd */
    const standTop = height * 0.075,
      standBottom = height * 0.33;
    gradient = ctx.createLinearGradient(0, standTop, 0, standBottom);
    gradient.addColorStop(0, '#1E2A44');
    gradient.addColorStop(1, '#2C3B5E');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, standTop, 100, standBottom - standTop);
    const CR = ['#E63946', '#F1FAEE', '#FFD60A', '#3A86FF', '#FF7AB6', '#2EC4B6', '#FB8500', '#FFFFFF', '#8338EC'];
    for (let y = standTop + 1; y < standBottom - 1; y += 1.35) {
      for (let x = 0.6; x < 100; x += 1.35) {
        ctx.fillStyle = CR[Math.floor(rnd() * CR.length)];
        ctx.globalAlpha = 0.55 + rnd() * 0.35;
        ctx.beginPath();
        ctx.arc(x + (rnd() - 0.5) * 0.4, y, 0.45, 0, 7);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    for (const y of [standTop + (standBottom - standTop) * 0.33, standTop + (standBottom - standTop) * 0.66])
      ctx.fillRect(0, y, 100, 0.5);
    /* ad boards */
    const boardY = height * 0.33,
      boardHeight = height * 0.03;
    {
      const INK = '#2A2035',
        boardWidth = 12.5;
      const bunny = (cx, cy, r) => {
        ctx.lineWidth = r * 0.16;
        ctx.strokeStyle = INK;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(cx + side * r * 0.42, cy - r * 1.05);
          ctx.rotate(side * 0.22);
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 0.3, r * 0.85, 0, 0, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFB3CF';
          ctx.beginPath();
          ctx.ellipse(0, r * 0.08, r * 0.13, r * 0.55, 0, 0, 7);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 1.02, r * 0.9, 0, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFB3CF';
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(cx + side * r * 0.6, cy + r * 0.25, r * 0.2, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = INK;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(cx + side * r * 0.36, cy - r * 0.08, r * 0.13, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = '#FF6FA5';
        ctx.beginPath();
        ctx.ellipse(cx, cy + r * 0.2, r * 0.13, r * 0.09, 0, 0, 7);
        ctx.fill();
      };
      const carrot = (cx, cy, r) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.5);
        ctx.lineWidth = r * 0.16;
        ctx.strokeStyle = INK;
        ctx.fillStyle = '#3FB950';
        for (const a of [-0.45, 0, 0.45]) {
          ctx.beginPath();
          ctx.ellipse(Math.sin(a) * r * 0.5, -r * 1.05, r * 0.2, r * 0.5, a, 0, 7);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#FF8A1F';
        ctx.beginPath();
        ctx.moveTo(-r * 0.55, -r * 0.65);
        ctx.quadraticCurveTo(0, -r * 0.95, r * 0.55, -r * 0.65);
        ctx.lineTo(0, r * 1.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      const heart = (cx, cy, r) => {
        ctx.lineWidth = r * 0.16;
        ctx.strokeStyle = INK;
        ctx.fillStyle = '#FF5C8A';
        ctx.beginPath();
        ctx.moveTo(cx, cy + r * 0.95);
        ctx.bezierCurveTo(cx - r * 1.7, cy - r * 0.2, cx - r * 0.7, cy - r * 1.3, cx, cy - r * 0.45);
        ctx.bezierCurveTo(cx + r * 0.7, cy - r * 1.3, cx + r * 1.7, cy - r * 0.2, cx, cy + r * 0.95);
        ctx.fill();
        ctx.stroke();
      };
      const B = [
        ['#FFD60A', 't'],
        ['#FFD1E3', 'b'],
        ['#C9F2D0', 'c'],
        ['#CFE8FF', 'b'],
        ['#FFF1C9', 'h'],
        ['#E3D5FF', 'b'],
        ['#FFE0C2', 'c'],
        ['#FFD60A', 't'],
      ];
      for (let i = 0; i < 8; i++) {
        const [bg, k] = B[i],
          x = i * boardWidth,
          cx = x + boardWidth / 2,
          cy = boardY + boardHeight / 2;
        ctx.fillStyle = bg;
        ctx.fillRect(x, boardY, boardWidth, boardHeight);
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.fillRect(x, boardY, boardWidth, boardHeight * 0.14);
        ctx.fillStyle = 'rgba(0,0,0,.18)';
        ctx.fillRect(x + boardWidth - 0.25, boardY, 0.25, boardHeight);
        if (k === 't') {
          ctx.fillStyle = INK;
          ctx.font = golfFont(boardHeight * 0.58, 900);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('LAVI', cx, cy + 0.2);
        } else if (k === 'b') bunny(cx, cy + boardHeight * 0.16, boardHeight * 0.3);
        else if (k === 'c') carrot(cx, cy + boardHeight * 0.05, boardHeight * 0.3);
        else heart(cx, cy, boardHeight * 0.3);
      }
    }
    /* pitch: mowed stripes in perspective */
    const top = boardY + boardHeight;
    for (let i = 0; i < 14; i++) {
      const f0 = Math.pow(i / 14, 1.7),
        f1 = Math.pow((i + 1) / 14, 1.7),
        y0 = top + (height - top) * f0,
        y1 = top + (height - top) * f1;
      ctx.fillStyle = i % 2 ? '#3E9E4A' : '#47AD52';
      ctx.fillRect(0, y0, 100, y1 - y0 + 0.2);
    }
    gradient = ctx.createLinearGradient(0, top, 0, height);
    gradient.addColorStop(0, 'rgba(0,30,0,.25)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, top, 100, height - top);
    /* lines: goal line, six-yard box, 18-yard box, penalty arc */
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 0.45;
    const P = (x, d) => {
      const y = goal.gB + (height * 1.05 - goal.gB) * Math.pow(d, 1.25),
        k = 1 + d * 1.6;
      return [50 + (x - 50) * k, y];
    };
    const ln = pts => {
      ctx.beginPath();
      pts.forEach(([x, d], i) => {
        const [X, Y] = P(x, d);
        i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
      });
      ctx.stroke();
    };
    ln([
      [-40, 0],
      [140, 0],
    ]);
    ln([
      [36, 0],
      [36, 0.08],
      [64, 0.08],
      [64, 0],
    ]);
    ln([
      [20, 0],
      [20, 0.26],
      [80, 0.26],
      [80, 0],
    ]);
    ctx.beginPath();
    for (let a = 0.25; a <= Math.PI - 0.25; a += 0.05) {
      const [X, Y] = P(50 + Math.cos(a) * 11, 0.26 + Math.sin(a) * 0.08);
      a === 0.25 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y);
    }
    ctx.stroke();
    /* goal: net back, side nets, posts and bar */
    const netDrop = 3,
      netTop = goal.gT + 2.4,
      netLeft = goal.gL + 4.5,
      netRight = goal.gR - 4.5;
    ctx.fillStyle = 'rgba(225,232,245,.42)';
    ctx.beginPath();
    ctx.moveTo(goal.gL, goal.gT);
    ctx.lineTo(goal.gR, goal.gT);
    ctx.lineTo(netRight, netTop);
    ctx.lineTo(netRight, goal.gB - netDrop);
    ctx.lineTo(netLeft, goal.gB - netDrop);
    ctx.lineTo(netLeft, netTop);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    ctx.lineWidth = 0.18;
    for (let x = netLeft; x <= netRight; x += 1.2) {
      ctx.beginPath();
      ctx.moveTo(x, netTop);
      ctx.lineTo(x, goal.gB - netDrop);
      ctx.stroke();
    }
    for (let y = netTop; y <= goal.gB - netDrop; y += 1.2) {
      ctx.beginPath();
      ctx.moveTo(netLeft, y);
      ctx.lineTo(netRight, y);
      ctx.stroke();
    }
    for (let k = 0; k <= 1; k += 0.2) {
      ctx.beginPath();
      ctx.moveTo(goal.gL + (netLeft - goal.gL) * k, goal.gT + (netTop - goal.gT) * k);
      ctx.lineTo(goal.gL + (netLeft - goal.gL) * k, goal.gB - netDrop * k);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(goal.gR + (netRight - goal.gR) * k, goal.gT + (netTop - goal.gT) * k);
      ctx.lineTo(goal.gR + (netRight - goal.gR) * k, goal.gB - netDrop * k);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.fillRect(goal.gL, goal.gB - 0.2, goal.gR - goal.gL, 0.8);
    const post = (x0, y0, x1, y1) => {
      ctx.strokeStyle = '#C9CED8';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(x0 - 0.2, y0);
      ctx.lineTo(x1 - 0.2, y1);
      ctx.stroke();
    };
    post(goal.gL, goal.gB, goal.gL, goal.gT);
    post(goal.gR, goal.gB, goal.gR, goal.gT);
    post(goal.gL, goal.gT, goal.gR, goal.gT);
    return goal;
  }
  const goalPicture = new Image();
  goalPicture.src = 'gi/7d1b188ee1fbbd.webp?v=1';
  function kickWallPicture(ctx, x, y) {
    if (goalPicture.complete && goalPicture.naturalWidth) {
      const h = 25,
        w = (h * goalPicture.naturalWidth) / goalPicture.naturalHeight;
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.beginPath();
      ctx.ellipse(x, y, 5.6, 1.4, 0, 0, 7);
      ctx.fill();
      const imageSmoothingEnabled = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(goalPicture, x - w / 2, y - h + 0.4, w, h);
      ctx.imageSmoothingEnabled = imageSmoothingEnabled;
    } else kickPlayer(ctx, x, y, 1, '#E63946', 'wall');
  }
  function kickPlayer(ctx, x, y, s, shirt, pose, skin) {
    /* little footballer, feet at (x,y), height ~14*s */
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.6, 0.9, 0, 0, 7);
    ctx.fill();
    const arm = pose === 'dive' ? -1 : 0;
    ctx.fillStyle = '#1B1F2B';
    ctx.fillRect(-1.9, -5, 1.5, 5);
    ctx.fillRect(0.4, -5, 1.5, 5);
    ctx.fillStyle = '#fff';
    ctx.fillRect(-2.1, -5.6, 4.2, 1.3);
    ctx.fillStyle = shirt;
    rr(ctx, -2.6, -11, 5.2, 6.2, 1.2);
    ctx.fill();
    ctx.fillRect(-4.3, -10.6 + arm * 3, 1.8, 4.6);
    ctx.fillRect(2.5, -10.6 + arm * 3, 1.8, 4.6);
    ctx.fillStyle = skin || '#E9B48A';
    ctx.beginPath();
    ctx.arc(0, -12.8, 1.9, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#3A2418';
    ctx.beginPath();
    ctx.arc(0, -13.4, 1.9, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }
  function kickBall(ctx, x, y, r, rot) {
    const sp = window.SportScenery && SportScenery.keeper3;
    if (sp && sp.ok) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot || 0);
      ctx.drawImage(sp.img, -r * 1.06, -r * 1.06, r * 2.12, r * 2.12);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    const gradient = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    gradient.addColorStop(0, '#fff');
    gradient.addColorStop(1, '#C7CCD6');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#1E2233';
    const pent = (px, py, pr) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * 1.2566;
        ctx.lineTo(px + Math.cos(a) * pr, py + Math.sin(a) * pr);
      }
      ctx.fill();
    };
    pent(0, 0, r * 0.34);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 1.2566;
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, 7);
      ctx.clip();
      pent(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, r * 0.26);
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = r * 0.07;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.stroke();
    ctx.restore();
  }
  arcDefine('flick', {
    title: 'Flick Kick',
    blurb: 'Bend it past the keeper.',
    c1: '#2BB673',
    c2: '#166534',
    how: 'Swipe up from the ball to shoot. Curve your swipe to bend it. Top corners and the target score more.',
    rules: [
      'Most points wins',
      'Swipe up from the ball toward the goal. A faster swipe goes higher.',
      'Curve your swipe to bend the ball.',
      'Goal 10, top corner 30, through the gold target 50. The keeper gets quicker each kick.',
    ],
    icon: arcadeIcon(
      '#2BB673',
      '<rect x="6" y="7" width="26" height="13" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M6 7l26 13M32 7L6 20" stroke="rgba(255,255,255,.3)" stroke-width=".6"/><circle cx="19" cy="29" r="4.2" fill="#fff"/><path d="M19 25l2 2.4-2 2.4-2-2.4z" fill="#1E2233"/>',
    ),
    /*
     * FlickKick3d+FK4: animated jointed keeper (FK4); no replay, soft sounds, kick fires mid-swipe with a
     * contact moment, keeper in front of the net and dives to the ball, target hits burst
     */
    init(state) {
      state.kick = 0;
      state.ball = null;
      state.res = [];
      this.setup(state);
    },
    setup(state) {
      const random = state.rnd;
      state.bx = 50 + (random() - 0.5) * 24;
      state.wind = 0;
      state.wall = 0;
      state.gk = { x: 50, dir: random() < 0.5 ? -1 : 1, dive: 0, dx: 0, dv: null };
      state.tg = state.kick >= 1 && random() < 0.7 ? { x: 26 + random() * 48, y: 0.3 + random() * 0.45 } : null;
    },
    hud: state => `kick ${Math.min(10, state.kick + 1)} of 10`,
    down(state, p) {
      /* the score pill sits over the canvas: a tap there explains scoring */
      if (p.y < 11 && p.x > 18 && p.x < 82) {
        toast('Goal 10 · top corner 30 · gold target 50');
        playKickSound('touch');
        return;
      }
      if (!state.ball && !state.wait) {
        state.sw = [{ ...p, t: performance.now() }];
        playKickSound('touch');
      }
    },
    move(state, p) {
      if (!state.sw) return;
      state.sw.push({ ...p, t: performance.now() });
      /* a long swipe kicks right away, no need to lift the finger */
      const a = state.sw[0];
      if (a.y - p.y >= 34 && state.sw.length >= 3) {
        const w = state.sw;
        state.sw = null;
        this.shoot(state, w);
      }
    },
    up(state, p) {
      const w = state.sw;
      state.sw = null;
      if (!w || state.ball || w.length < 2) return;
      this.shoot(state, w);
    },
    shoot(state, w) {
      if (state.ball || state.wait) return;
      /* time the swipe from when the finger really starts moving, so a slow start doesn't weaken the kick */
      const s0 = w[0];
      let firstIndex = 0;
      while (firstIndex < w.length - 2 && Math.hypot(w[firstIndex + 1].x - s0.x, w[firstIndex + 1].y - s0.y) < 1.5)
        firstIndex++;
      const oldest = w[0],
        newest = w[w.length - 1];
      if (oldest.y - newest.y < 6) return;
      const goal = fkG(state.H);
      const mid = w[Math.floor(w.length / 2)],
        curve = (mid.x - (oldest.x + newest.x) / 2) * -1.1,
        len = oldest.y - newest.y,
        dt = Math.max(30, newest.t - w[firstIndex].t),
        sp = (len / dt) * 16;
      const h = Math.max(-0.05, Math.min(1.35, (sp - 2) / 6 + (len - 15) / 110));
      const tx =
        state.bx +
        ((newest.x - oldest.x) / Math.max(6, oldest.y - newest.y)) * (goal.bY - goal.gB) * 0.9 +
        state.wind * 2.2 -
        curve * 0.4;
      state.ball = {
        t: 0,
        hold: 0.05,
        dur: Math.max(0.46, 0.92 - sp / 15),
        x0: state.bx,
        y0: goal.bY,
        tx,
        ty: goal.gB - h * (goal.gB - goal.gT),
        h,
        curve: curve + state.wind * 1.4,
        pw: Math.min(1, sp / 9),
      };
      state.kfx = { t: performance.now(), x: state.bx, y: goal.bY, pw: state.ball.pw };
      playKickSound('kick', state.ball.pw);
      navigator.vibrate(14);
    },
    /* keeper: decides once, dives so his glove meets the ball (save) or stretches and just misses */
    plan(state, B) {
      const goal = fkG(state.H),
        keeper = state.gk,
        gx = B.tx,
        gy = B.ty,
        inG = gx > goal.gL + 0.8 && gx < goal.gR - 0.8 && gy > goal.gT + 0.6 && gy < goal.gB,
        dist = gx - keeper.x,
        reach = 19 + state.kick * 0.7;
      const save = inG && Math.abs(dist) < reach && gy > goal.gT + 4.5;
      const side = dist < 0 ? -1 : 1,
        startTime = B.t;
      if (!inG && Math.abs(dist) > reach + 14) {
        keeper.dv = { idle: 1 };
        return;
      }
      let tx = gx,
        ty = gy;
      if (!save) {
        const sh = Math.abs(dist) >= reach ? Math.min(Math.abs(dist) - reach * 0.75, 7) + 5 : 6;
        tx = gx - side * sh;
        if (gy < goal.gT + 4.5) ty = gy + 6;
      }
      const stand = Math.abs(tx - keeper.x) < 5;
      keeper.dv = {
        side,
        save,
        stand,
        t0: startTime,
        sx: keeper.x + side * (stand ? 2.5 : 5),
        sy: goal.gB - 12,
        tx: Math.max(goal.gL - 2, Math.min(goal.gR + 2, tx)),
        ty: Math.min(goal.gB - 2, ty),
      };
    },
    glove(state) {
      const keeper = state.gk,
        dive = keeper.dv,
        ball = state.ball;
      if (!dive || dive.idle || !ball) return null;
      const progress = Math.max(0, Math.min(1, (ball.t - dive.t0) / Math.max(0.05, 1 - dive.t0))),
        eased = 1 - Math.pow(1 - progress, 2.2);
      let x = dive.sx + (dive.tx - dive.sx) * eased,
        y = dive.sy + (dive.ty - dive.sy) * eased - Math.sin(eased * Math.PI) * 2.5;
      /* after the moment: a save holds on, then he drops to the grass */
      if (ball.res && ball.t > ball.tr) {
        const progress = Math.min(1, Math.max(0, (ball.t - ball.tr - 0.35) / 0.55));
        y += (fkG(state.H).gB - 3 - y) * progress * progress;
      }
      return { x, y, u: progress };
    },
    step(state, dt) {
      const goal = fkG(state.H),
        keeper = state.gk,
        spd = 14 + state.kick * 3.2;
      keeper.set =
        (keeper.set || 0) +
        ((state.sw || (state.ball && !keeper.dv) ? 1 : 0) - (keeper.set || 0)) * Math.min(1, dt * 10);
      if (!keeper.dv) {
        keeper.x += keeper.dir * spd * dt;
        if (keeper.x > goal.gR - 12) keeper.dir = -1;
        if (keeper.x < goal.gL + 12) keeper.dir = 1;
      }
      const ball = state.ball;
      if (!ball) return;
      if (ball.hold > 0) {
        ball.hold -= dt;
        return;
      }
      ball.t += dt / ball.dur;
      if (!keeper.dv && ball.t > 0.5) this.plan(state, ball);
      if (state.wall && !ball.wallChk && ball.t >= 0.55) {
        ball.wallChk = 1;
        const wx = this.wallX(state),
          wl = wx - state.wall * 4.2,
          wr = wx + state.wall * 4.2,
          x = this.bx(ball, 0.55);
        if (x > wl && x < wr && ball.h < 0.62) {
          ball.done = 1;
          this.fin(state, 0, 'BLOCKED!', x);
        }
      }
      if (ball.t >= 1 && !ball.done) {
        ball.done = 1;
        if (!keeper.dv) this.plan(state, ball);
        const gx = ball.tx,
          gy = ball.ty,
          inG = gx > goal.gL + 0.8 && gx < goal.gR - 0.8 && gy > goal.gT + 0.6 && gy < goal.gB;
        const saved = !!(keeper.dv && keeper.dv.save);
        let pts = 0,
          txt = 'MISS';
        if (saved) {
          txt = 'SAVED!';
          playKickSound('save');
        } else if (inG) {
          const corner =
            Math.hypot(gx - (goal.gL + 9), gy - (goal.gT + 7)) < 10 ||
            Math.hypot(gx - (goal.gR - 9), gy - (goal.gT + 7)) < 10;
          const ty = state.tg && goal.gB - state.tg.y * (goal.gB - goal.gT),
            tg = state.tg && Math.hypot(gx - state.tg.x, gy - ty) < 9;
          pts = tg ? 50 : corner ? 30 : 10;
          txt = tg ? 'BULLSEYE!' : corner ? 'TOP BINS!' : 'GOAL!';
          if (tg) state.burst = { t: performance.now(), x: state.tg.x, y: ty, c: ['#FFD60A', '#E63946'], n: '50' };
          else if (corner) {
            const cx = gx < 50 ? goal.gL + 9 : goal.gR - 9;
            state.burst = { t: performance.now(), x: cx, y: goal.gT + 7, c: ['#F2559A', '#FFFFFF'], n: 'x3' };
          }
          playKickSound(tg ? 'bull' : corner ? 'bins' : 'goal');
          hitFeel(pts >= 30 ? 'win' : 'light');
        } else if (gx > goal.gL - 1 && gx < goal.gR + 1 && gy > goal.gT - 1.5 && gy < goal.gT + 1) {
          txt = 'CROSSBAR!';
          playKickSound('bar');
        } else playKickSound('miss');
        this.fin(state, pts, txt, gx);
      }
    },
    bx(B, t) {
      const eased = 1 - Math.pow(1 - t, 2);
      return B.x0 + (B.tx - B.x0) * eased + Math.sin(t * Math.PI) * B.curve;
    },
    wallX(state) {
      return state.bx + (50 - state.bx) * 0.45;
    },
    fin(state, pts, txt, x) {
      if (state.ball) {
        const ball = state.ball;
        ball.res = pts
          ? 'goal'
          : /SAVED/.test(txt)
            ? 'save'
            : /BLOCK/.test(txt)
              ? 'block'
              : /CROSSBAR/.test(txt)
                ? 'bar'
                : 'miss';
        ball.tr = ball.t;
        ball.kx = state.gk.x;
      }
      state.score += pts;
      state.res.push(pts > 0);
      state.flash = { txt, pts, t: performance.now() };
      state.wait = 1;
      setTimeout(
        () => {
          state.ball = null;
          state.kick++;
          state.wait = 0;
          state.flash = null;
          state.burst = null;
          if (state.kick >= flickKick.n) state.over = true;
          else this.setup(state);
        },
        pts ? 2100 : 1500,
      );
    },
    draw(ctx, state) {
      const height = state.H,
        transform = ctx.getTransform(),
        key = transform.a + '|' + height,
        now = performance.now();
      if (!flickKick.bg || flickKick.key !== key) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(100 * transform.a);
        canvas.height = Math.round(height * transform.d);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(transform.a, 0, 0, transform.d, 0, 0);
        flickKick.G = kickStillPicture(ctx, height, arcRng(7));
        flickKick.bg = canvas;
        flickKick.key = key;
      }
      const goal = flickKick.G;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(flickKick.bg, 0, 0);
      ctx.restore();
      /* bullseyes: top corners x3, gold target 50 */
      const eye = (x, y, R0, cA, cB, lab, sc) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sc || 1, sc || 1);
        for (let k = 3; k >= 1; k--) {
          ctx.fillStyle = k % 2 ? cA : cB;
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.arc(0, 0, (R0 * k) / 3, 0, 7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.arc(0, 0, R0, 0, 7);
        ctx.stroke();
        ctx.font = golfFont(R0 * 0.55, 900);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = '#1E2233';
        ctx.strokeText(lab, 0, 0.2);
        ctx.fillStyle = '#fff';
        ctx.fillText(lab, 0, 0.2);
        ctx.restore();
      };
      const ball = state.ball;
      if (!(ball && ball.res)) {
        const pl = 1 + Math.sin(now / 300) * 0.04;
        eye(goal.gL + 9, goal.gT + 7, 7.5, '#F2559A', '#FFFFFF', 'x3');
        eye(goal.gR - 9, goal.gT + 7, 7.5, '#F2559A', '#FFFFFF', 'x3');
        if (state.tg) {
          const x = state.tg.x,
            y = goal.gB - state.tg.y * (goal.gB - goal.gT);
          eye(x, y, 6.5, '#FFD60A', '#E63946', '50', pl);
        }
      }
      /* ball position */
      const ballAt = t => {
        const eased = 1 - Math.pow(1 - t, 2),
          x = this.bx(ball, t),
          gy = ball.y0 + (ball.ty - ball.y0) * eased,
          lift = Math.sin(Math.min(1, t) * Math.PI) * 6 * (0.4 + ball.h);
        return [x, gy - lift * (1 - eased * 0.3), 7 - 3.4 * eased, ball.y0 + (goal.gB - ball.y0) * eased];
      };
      const gl = this.glove(state),
        keeperPose = keeperPoseNow(state, goal, ball, gl, now),
        KH = keeperHands(keeperPose.P),
        hand = [keeperPose.hx + KH[0], keeperPose.hy + KH[1]];
      let bp = null,
        net = null,
        inNet = false;
      if (ball) {
        let t = Math.min(1, ball.t),
          [x, y, r, gy] = ballAt(ball.res ? Math.min(t, ball.tr) : t),
          al = 1;
        if (ball.res && ball.t > ball.tr) {
          const settle = Math.min(1, (ball.t - ball.tr) / 1.1),
            eased = 1 - Math.pow(1 - settle, 2);
          if (ball.res === 'goal') {
            inNet = true;
            const dep = Math.min(1, settle * 3);
            y =
              y -
              1.5 * dep +
              (settle > 0.33
                ? (goal.gB - 1 - y) * Math.min(1, (settle - 0.33) * 2.2) * Math.min(1, (settle - 0.33) * 2.2)
                : 0);
            r = r * (1 - 0.25 * dep);
            net = { x, y, a: Math.sin(Math.min(1, settle * 3) * Math.PI) * (1 - settle) };
          } else if (ball.res === 'save' && state.gk.dv && state.gk.dv.stand) {
            x = hand[0];
            y = hand[1] + 0.6;
            gy = goal.gB;
          } else if (ball.res === 'save' || ball.res === 'bar' || ball.res === 'block') {
            const d = state.gk.dv,
              dir = ball.res === 'save' && d && !d.idle ? d.side : x < 50 ? -1 : 1;
            x += dir * eased * 14;
            y += eased * (ball.res === 'block' ? 20 : 28) - Math.sin(settle * Math.PI) * 8;
            r = r * (1 + eased * 0.8);
            gy = y + r * 0.6;
          } else {
            const dx2 = ((ball.tx - ball.x0) / Math.max(1, Math.abs(ball.tx - ball.x0))) * eased * 16;
            x += dx2;
            y -= eased * 5;
            r *= 1 - eased * 0.4;
            al = 1 - settle;
          }
        }
        if (!ball.res || ball.t <= ball.tr + 0.15) {
          (ball.trail = ball.trail || []).push([x, y, r]);
          if (ball.trail.length > 9) ball.trail.shift();
        }
        bp = { x, y, r, gy, al };
      }
      const drawBall = () => {
        if (!bp) return;
        const { x, y, r, gy, al } = bp;
        /* the trail fades out once the shot is decided (no ghost ball left in the net) */
        const tf2 = ball.res ? Math.max(0, 1 - (ball.t - ball.tr) * 4) : 1;
        if (tf2 > 0 && ball.trail)
          ball.trail.forEach(([tx, ty, tr], i) => {
            ctx.fillStyle = `rgba(255,255,255,${(0.06 + i * 0.035) * tf2})`;
            ctx.beginPath();
            ctx.arc(tx, ty, tr * (0.4 + i * 0.06), 0, 7);
            ctx.fill();
          });
        ctx.globalAlpha = al;
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        ctx.beginPath();
        ctx.ellipse(x, gy + r * 0.5, r * 0.9, r * 0.3, 0, 0, 7);
        ctx.fill();
        /* contact: squash on the boot, stretch as it leaves */
        const kt = (now - (state.kfx ? state.kfx.t : -1e9)) / 1000;
        let sx = 1,
          sy = 1;
        if (kt < 0.05) {
          sx = 1.22;
          sy = 0.8;
        } else if (kt < 0.16) {
          const q = (kt - 0.05) / 0.11;
          sx = 0.88 + 0.12 * q;
          sy = 1.14 - 0.14 * q;
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sx, sy);
        kickBall(ctx, 0, 0, r, (ball.res ? Math.min(ball.t, ball.tr + 1) : Math.min(1, ball.t)) * 14);
        ctx.restore();
        ctx.globalAlpha = 1;
      };
      /* net ripple and the ball in the net sit BEHIND the keeper */
      if (net) {
        const sh = Math.sin(now / 40) * net.a * 1.2;
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,.8)';
        ctx.lineWidth = 0.3;
        for (let x = goal.gL + 5; x < goal.gR - 4; x += 2.4) {
          ctx.beginPath();
          ctx.moveTo(x, goal.gT + 2.4);
          ctx.lineTo(x + sh * Math.sin(x), goal.gB - 3);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (net && net.a > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,.75)';
        ctx.lineWidth = 0.35;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.ellipse(net.x, net.y, 2.2 + Math.abs(i) * 0.9, 1.6 + Math.abs(i) * 0.7, 0, 0, 7);
          ctx.globalAlpha = net.a * (1 - Math.abs(i) / 4);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (inNet) drawBall();
      /* keeper (FK4: jointed, animated) */
      {
        const air = Math.max(0, goal.gB - 2 - keeperPose.hy - 8);
        ctx.fillStyle = 'rgba(0,0,0,.24)';
        ctx.beginPath();
        ctx.ellipse(
          keeperPose.hx,
          goal.gB,
          Math.max(3, 6 - air * 0.25) + (state.gk.dv && !state.gk.dv.stand && !state.gk.dv.idle ? 4 : 0),
          1.1,
          0,
          0,
          7,
        );
        ctx.fill();
        drawKeeper(ctx, keeperPose.P, keeperPose.hx, keeperPose.hy, keeperPose.mood, keeperPose.look, now);
      }
      /* wall */
      const wy = goal.bY - (goal.bY - goal.gB) * 0.55;
      const drawWall = () => {
        if (!state.wall) return;
        const wx = this.wallX(state);
        ctx.save();
        ctx.globalAlpha = 0.5;
        for (let i = 0; i < state.wall; i++) kickWallPicture(ctx, wx + (i - (state.wall - 1) / 2) * 8, wy);
        ctx.restore();
      };
      const behind = ball && ball.t > 0.55;
      if (behind) drawWall();
      if (!inNet) drawBall();
      if (!behind) drawWall();
      /* kick contact: a quick white ring and a few grass flecks at the boot */
      if (state.kfx) {
        const k = (now - state.kfx.t) / 260;
        if (k < 1) {
          const eased = 1 - Math.pow(1 - k, 3),
            K = state.kfx;
          ctx.save();
          ctx.globalAlpha = (1 - k) * 0.9;
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.4 * (1 - k) + 0.3;
          ctx.beginPath();
          ctx.ellipse(K.x, K.y + 2, 4 + eased * (9 + K.pw * 5), 2 + eased * (3.5 + K.pw * 2), 0, 0, 7);
          ctx.stroke();
          ctx.fillStyle = '#7BD389';
          for (let i = 0; i < 6; i++) {
            const a = Math.PI * (0.15 + i * 0.14),
              dd = eased * (6 + (i % 3) * 2);
            ctx.beginPath();
            ctx.arc(K.x + Math.cos(a) * dd * (i % 2 ? 1 : -1), K.y + 5 - Math.sin(a) * dd * 0.8 + k * k * 4, 0.7, 0, 7);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      /* target / top-corner hit: it pops and bursts */
      if (state.burst) {
        const burstNow = (now - state.burst.t) / 900,
          burst = state.burst;
        if (burstNow < 1) {
          const eased = 1 - Math.pow(1 - burstNow, 3);
          ctx.save();
          if (burstNow < 0.35) {
            const s = 1 + Math.sin((burstNow / 0.35) * Math.PI) * 0.45;
            eye(burst.x, burst.y, 6.5, burst.c[0], burst.c[1], burst.n, s);
          }
          ctx.globalAlpha = 1 - burstNow;
          for (let k = 0; k < 3; k++) {
            ctx.strokeStyle = burst.c[k % 2];
            ctx.lineWidth = 1.2 - k * 0.3;
            ctx.beginPath();
            ctx.arc(burst.x, burst.y, 4 + eased * (10 + k * 6), 0, 7);
            ctx.stroke();
          }
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2 + 0.3,
              dd = 4 + eased * 16;
            ctx.fillStyle = i % 2 ? burst.c[0] : '#fff';
            ctx.save();
            ctx.translate(burst.x + Math.cos(a) * dd, burst.y + Math.sin(a) * dd);
            ctx.rotate(a + burstNow * 4);
            ctx.fillRect(-0.8, -0.8, 1.6, 1.6);
            ctx.restore();
          }
          ctx.restore();
        }
      }
      if (state.flash) {
        const flash = state.flash,
          a = (now - flash.t) / 1000,
          big = flash.txt.length < 9 ? 11 : 9,
          end = flash.pts ? 1.7 : 1.1,
          pop = a < 0.18 ? 0.7 + (a / 0.18) * 0.4 : a < 0.3 ? 1.1 - ((a - 0.18) / 0.12) * 0.1 : 1;
        ctx.save();
        ctx.globalAlpha = Math.min(1, a * 6) * (a > end ? Math.max(0, 1 - (a - end) * 4) : 1);
        ctx.translate(50, height * 0.6);
        ctx.scale(pop, pop);
        sportsFigures.bigText(
          ctx,
          flash.txt,
          0,
          0,
          big,
          flash.pts ? '#FFD60A' : '#FFFFFF',
          flash.pts ? '#F08A12' : '#9BB4D6',
        );
        if (flash.pts) sportsFigures.bigText(ctx, '+' + flash.pts, 0, 10, 6, '#FFFFFF', '#9BB4D6');
        ctx.restore();
      }
      if (!ball && !state.over && !state.wait) {
        const on = !!state.sw,
          r0 = on ? 7.7 : 7;
        ctx.fillStyle = 'rgba(0,0,0,.3)';
        ctx.beginPath();
        ctx.ellipse(state.bx + 0.8, goal.bY + 6, 6.2, 1.8, 0, 0, 7);
        ctx.fill();
        if (on) {
          ctx.save();
          ctx.globalAlpha = 0.35 + 0.15 * Math.sin(now / 90);
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(state.bx, goal.bY, r0 + 2, 0, 7);
          ctx.stroke();
          ctx.restore();
        }
        kickBall(ctx, state.bx, goal.bY, r0, 0);
        if (!state.kick)
          sportsFigures.bigText(ctx, 'Swipe up from the ball', 50, height * 0.66, 5, '#FFFFFF', '#9BB4D6');
      }
      /* kick pips */
      state.res.forEach((ok, i) => {
        ctx.fillStyle = ok ? '#FFD60A' : 'rgba(255,255,255,.35)';
        ctx.beginPath();
        ctx.arc(8 + i * 4.2, height - 4, 1.4, 0, 7);
        ctx.fill();
      });
      for (let count = state.res.length; count < flickKick.n; count++) {
        ctx.strokeStyle = 'rgba(255,255,255,.45)';
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        ctx.arc(8 + count * 4.2, height - 4, 1.4, 0, 7);
        ctx.stroke();
      }
      if (state.sw && state.sw.length > 1) {
        ctx.strokeStyle = 'rgba(255,255,255,.65)';
        ctx.lineWidth = 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        state.sw.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
        ctx.stroke();
      }
    },
  });
  /*
   * FK4: a jointed keeper drawn in our flat sticker style. Body frame: hip at (0,0), up is -y. Limb
   * angle a points along (sin a, cos a): 0 = down, PI = up, + = toward +x.
   */
  const colors = {
    ink: '#2A2035',
    shirt: '#FF7A00',
    shirtL: '#FFA040',
    shorts: '#1E2233',
    sock: '#FF7A00',
    boot: '#1B1F2B',
    glove: '#FFD60A',
    gloveL: '#FFF1A0',
    skin: '#F2C29B',
    cheek: '#F59AA0',
    hair: '#6B3A1E',
  };
  const limbs = { T: 7, UA: 3.8, FA: 3.5, TH: 4.5, SH: 4.4, SHW: 2.6, HW: 1.35, HR: 3.2 };
  const kD = a => [Math.sin(a), Math.cos(a)];
  const poses = {
    ready: { rot: 0, aL: [-0.95, -0.35], aR: [0.95, 0.35], lL: [-0.42, -0.05], lR: [0.42, 0.05] },
    set: { rot: 0, aL: [-1.2, -0.62], aR: [1.2, 0.62], lL: [-0.62, 0.08], lR: [0.62, -0.08] },
    dive: { rot: 0, aL: [3.02, 3.06], aR: [3.26, 3.22], lL: [-0.08, -0.02], lR: [0.55, -0.45] },
    lie: { rot: 0, aL: [2.75, 2.9], aR: [3.3, 3.2], lL: [-0.05, 0], lR: [0.4, -0.3] },
    celeb: { rot: 0, aL: [-2.55, -2.75], aR: [2.55, 2.75], lL: [-0.22, 0], lR: [0.3, 0.05] },
    hold: { rot: 0, aL: [-2.85, -2.95], aR: [2.85, 2.95], lL: [-0.2, 0], lR: [0.2, 0] },
    slump: { rot: 0, aL: [-0.12, -0.02], aR: [0.12, 0.02], lL: [-0.18, 0.05], lR: [0.18, -0.05] },
    phew: { rot: 0, aL: [-1.4, -2.6], aR: [1.4, 2.6], lL: [-0.25, 0], lR: [0.25, 0] },
  };
  const mirrorPose = P => ({
    rot: -P.rot,
    aL: [-P.aR[0], -P.aR[1]],
    aR: [-P.aL[0], -P.aL[1]],
    lL: [-P.lR[0], -P.lR[1]],
    lR: [-P.lL[0], -P.lL[1]],
  });
  const blendPose = (A, B, e) => {
    const l = (a, b) => a + (b - a) * e,
      v = (a, b) => [l(a[0], b[0]), l(a[1], b[1])];
    return { rot: l(A.rot, B.rot), aL: v(A.aL, B.aL), aR: v(A.aR, B.aR), lL: v(A.lL, B.lL), lR: v(A.lR, B.lR) };
  };
  const keeperScale = 1.22; // keeper size
  function keeperRig(P) {
    const rig = keeperRigBase(P),
      m = q => [q[0] * keeperScale, q[1] * keeperScale];
    for (const k in rig) rig[k] = rig[k].map(m);
    return rig;
  }
  function keeperRigBase(P) {
    const THREE = limbs.T,
      J = {};
    const limb = (o, a1, a2, l1, l2) => {
      const d1 = kD(a1),
        m = [o[0] + d1[0] * l1, o[1] + d1[1] * l1],
        d2 = kD(a2);
      return [o, m, [m[0] + d2[0] * l2, m[1] + d2[1] * l2]];
    };
    J.armL = limb([-limbs.SHW, -THREE + 1], P.aL[0], P.aL[1], limbs.UA, limbs.FA);
    J.armR = limb([limbs.SHW, -THREE + 1], P.aR[0], P.aR[1], limbs.UA, limbs.FA);
    J.legL = limb([-limbs.HW, 0], P.lL[0], P.lL[1], limbs.TH, limbs.SH);
    J.legR = limb([limbs.HW, 0], P.lR[0], P.lR[1], limbs.TH, limbs.SH);
    return J;
  }
  const keeperPoint = (P, p) => {
    const c = Math.cos(P.rot),
      s = Math.sin(P.rot);
    return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
  };
  /* hip y that puts the lower boot on the grass */
  function standingHip(P, gy) {
    const J = keeperRig(P);
    const f = Math.max(keeperPoint(P, J.legL[2])[1], keeperPoint(P, J.legR[2])[1]);
    return gy - f - 1;
  }
  function keeperHands(P) {
    const J = keeperRig(P),
      a = keeperPoint(P, J.armL[2]),
      b = keeperPoint(P, J.armR[2]);
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  }
  /* draw: two passes (ink outline, then fills) so the whole figure reads as one sticker */
  function drawKeeper(ctx, P, hx, hy, mood, look, t) {
    const rig = keeperRigBase(P),
      THREE = limbs.T;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(P.rot);
    ctx.scale(keeperScale, keeperScale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const seg = (L, w1, w2, col, o) => {
      ctx.strokeStyle = o ? colors.ink : col;
      ctx.lineWidth = (o ? 0.9 : 0) + w1;
      ctx.beginPath();
      ctx.moveTo(L[0][0], L[0][1]);
      ctx.lineTo(L[1][0], L[1][1]);
      ctx.stroke();
      ctx.lineWidth = (o ? 0.9 : 0) + w2;
      ctx.beginPath();
      ctx.moveTo(L[1][0], L[1][1]);
      ctx.lineTo(L[2][0], L[2][1]);
      ctx.stroke();
    };
    const boot = (L, o) => {
      const e = L[2],
        d = [L[2][0] - L[1][0], L[2][1] - L[1][1]],
        angle = Math.atan2(d[1], d[0]);
      ctx.save();
      ctx.translate(e[0], e[1]);
      ctx.rotate(angle - Math.PI / 2);
      ctx.fillStyle = o ? colors.ink : colors.boot;
      ctx.beginPath();
      ctx.ellipse((L === rig.legL ? -1 : 1) * 0.35, 0.3, (o ? 0.45 : 0) + 1.5, (o ? 0.45 : 0) + 1.05, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    };
    const glove = (L, o) => {
      const e = L[2];
      ctx.fillStyle = o ? colors.ink : colors.glove;
      ctx.beginPath();
      ctx.arc(e[0], e[1], (o ? 0.45 : 0) + 1.55, 0, 7);
      ctx.fill();
      if (!o) {
        ctx.fillStyle = colors.gloveL;
        ctx.beginPath();
        ctx.arc(e[0] - 0.4, e[1] - 0.45, 0.55, 0, 7);
        ctx.fill();
      }
    };
    const torso = o => {
      const g = o ? 0.45 : 0;
      ctx.fillStyle = o ? colors.ink : colors.shirt;
      keeperRoundRect(ctx, -3.1 - g, -THREE - 0.6 - g, 6.2 + 2 * g, THREE + 1.6 + 2 * g, 1.8 + g);
      ctx.fill();
      if (!o) {
        ctx.fillStyle = colors.shirtL;
        keeperRoundRect(ctx, -2.4, -THREE + 0.4, 1.4, THREE - 1.6, 0.7);
        ctx.fill();
        ctx.fillStyle = 'rgba(42,32,53,.25)';
        ctx.fillRect(-3.1, -THREE * 0.45, 6.2, 0.55);
        ctx.fillStyle = '#fff';
        ctx.font = golfFont(2.6, 900);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('1', 0.4, -THREE * 0.62);
      }
    };
    const shorts = o => {
      const g = o ? 0.45 : 0;
      ctx.fillStyle = o ? colors.ink : colors.shorts;
      keeperRoundRect(ctx, -3 - g, -0.9 - g, 6 + 2 * g, 2.9 + 2 * g, 1 + g);
      ctx.fill();
    };
    const head = o => {
      const hy2 = -THREE - limbs.HR * 0.92;
      if (o) {
        ctx.fillStyle = colors.ink;
        ctx.beginPath();
        ctx.arc(0, hy2, limbs.HR + 0.45, 0, 7);
        ctx.fill();
        return;
      }
      ctx.fillStyle = colors.skin;
      ctx.beginPath();
      ctx.arc(0, hy2, limbs.HR, 0, 7);
      ctx.fill();
      ctx.fillStyle = colors.hair;
      ctx.beginPath();
      ctx.arc(0, hy2 - 0.2, limbs.HR + 0.05, Math.PI * 1.02, Math.PI * 1.98);
      ctx.lineTo(limbs.HR * 0.75, hy2 - 0.9);
      ctx.quadraticCurveTo(0.6, hy2 - 1.6, -0.2, hy2 - 1.05);
      ctx.quadraticCurveTo(-1.4, hy2 - 1.6, -limbs.HR * 0.85, hy2 - 0.6);
      ctx.closePath();
      ctx.fill();
      const lx = Math.max(-1, Math.min(1, look || 0)) * 0.55,
        ey = hy2 + 0.35;
      ctx.fillStyle = colors.cheek;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(-1.9, ey + 1, 0.6, 0, 7);
      ctx.arc(1.9, ey + 1, 0.6, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colors.ink;
      ctx.fillStyle = colors.ink;
      ctx.lineWidth = 0.42;
      if (mood === 'happy') {
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(side * 1.1, ey + 0.25, 0.55, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        }
      } else if (mood === 'strain') {
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(side * 0.6, ey - 0.4);
          ctx.lineTo(side * 1.6, ey);
          ctx.lineTo(side * 0.6, ey + 0.35);
          ctx.stroke();
        }
      } else {
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(side * 1.1 + lx, ey + (mood === 'sad' ? 0.25 : 0), 0.48, 0, 7);
          ctx.fill();
        }
        ctx.lineWidth = 0.38;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          if (mood === 'sad') {
            ctx.moveTo(side * 0.5, ey - 0.75);
            ctx.lineTo(side * 1.7, ey - 1.05);
          } else if (mood === 'focus') {
            ctx.moveTo(side * 0.5, ey - 0.95);
            ctx.lineTo(side * 1.7, ey - 0.75);
          } else {
            ctx.moveTo(side * 0.5, ey - 1);
            ctx.lineTo(side * 1.7, ey - 1.05);
          }
          ctx.stroke();
        }
      }
      const my = hy2 + 1.75;
      ctx.lineWidth = 0.42;
      ctx.beginPath();
      if (mood === 'happy') {
        ctx.fillStyle = '#8A2A3A';
        ctx.arc(0, my - 0.2, 1, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (mood === 'strain') {
        ctx.fillStyle = '#8A2A3A';
        ctx.ellipse(0, my, 0.75, 0.6 + 0.15 * Math.sin(t / 40), 0, 0, 7);
        ctx.fill();
        ctx.stroke();
      } else if (mood === 'sad') {
        ctx.arc(0, my + 0.7, 0.8, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else if (mood === 'phew') {
        ctx.ellipse(0, my, 0.45, 0.35, 0, 0, 7);
        ctx.stroke();
      } else {
        ctx.moveTo(-0.6, my);
        ctx.lineTo(0.6, my);
        ctx.stroke();
      }
    };
    for (const o of [1, 0]) {
      seg(rig.legL, 2.3, 2.1, colors.sock, o);
      seg(rig.legR, 2.3, 2.1, colors.sock, o);
      boot(rig.legL, o);
      boot(rig.legR, o);
      if (!o) {
        ctx.strokeStyle = colors.skin;
        ctx.lineWidth = 2.1;
        for (const L of [rig.legL, rig.legR]) {
          ctx.beginPath();
          ctx.moveTo(L[0][0], L[0][1]);
          ctx.lineTo(L[1][0], L[1][1]);
          ctx.stroke();
        }
      }
      shorts(o);
      torso(o);
      seg(rig.armL, 2.1, 2, colors.shirt, o);
      seg(rig.armR, 2.1, 2, colors.shirt, o);
      glove(rig.armL, o);
      glove(rig.armR, o);
      head(o);
    }
    ctx.restore();
  }
  function keeperRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  /* the keeper's pose this frame: shuffle, set, dive/catch to the planned glove point, land, react */
  function keeperPoseNow(state, goal, ball, glide, now) {
    const keeper = state.gk,
      dive = keeper.dv,
      gy = goal.gB,
      ee = x => 1 - Math.pow(1 - x, 2.2);
    const ph = keeper.x * 0.6,
      sL = Math.max(0, Math.sin(ph)),
      sR = Math.max(0, -Math.sin(ph)),
      moving = !dive,
      set = keeper.set || 0;
    let base = blendPose(poses.ready, poses.set, set);
    if (moving) {
      base = {
        ...base,
        lL: [base.lL[0] - 0.35 * sL, base.lL[1] + 0.55 * sL],
        lR: [base.lR[0] + 0.35 * sR, base.lR[1] - 0.55 * sR],
      };
    }
    const bxw = ball ? ball.x0 + (ball.tx - ball.x0) * Math.min(1, ball.t || 0) : state.bx,
      look = (bxw - keeper.x) / 18;
    if (!dive || dive.idle) {
      let P = base,
        mood = set > 0.5 || ball ? 'focus' : 'normal',
        x = keeper.x;
      if (dive && dive.idle) {
        x = keeper.x + (ball ? Math.max(-2, Math.min(2, (ball.tx - keeper.x) * 0.08)) : 0);
        if (ball && ball.res && ball.t > ball.tr + 0.25) {
          P = blendPose(base, poses.phew, Math.min(1, (ball.t - ball.tr - 0.25) * 3));
          mood = 'phew';
        }
      }
      return { P, hx: x, hy: standingHip(P, gy), mood, look };
    }
    const side = dive.side,
      glideTime = glide ? glide.u : 0,
      res = ball && ball.res,
      after = res && ball.t > ball.tr ? ball.t - ball.tr : 0;
    if (dive.stand) {
      /* catch / block without diving: step in, aim both hands at the ball, hop if it's high */
      const e = ee(Math.min(1, glideTime * 1.15)),
        hx = keeper.x + (glide.x - keeper.x) * e * 0.8;
      let hy = standingHip(base, gy);
      const shy = hy - (limbs.T - 1) * keeperScale,
        hop = Math.min(7, Math.max(0, shy - glide.y - 5.5)) * Math.sin(Math.min(1, glideTime) * Math.PI * 0.5);
      hy -= hop;
      const angle = Math.atan2(glide.x - (hx - limbs.SHW * keeperScale), glide.y - (hy - (limbs.T - 1) * keeperScale)),
        aR = Math.atan2(glide.x - (hx + limbs.SHW * keeperScale), glide.y - (hy - (limbs.T - 1) * keeperScale));
      const reachP = blendPose(
        base,
        { rot: 0, aL: [angle, angle], aR: [aR, aR], lL: [-0.3, 0.05], lR: [0.3, -0.05] },
        e,
      );
      let P = reachP,
        mood = glideTime > 0.1 ? 'strain' : 'focus';
      if (after) {
        const back = Math.min(1, after * 2.5);
        hy += (standingHip(base, gy) - hy) * back;
        if (dive.save) {
          P = blendPose(reachP, poses.hold, Math.min(1, Math.max(0, (after - 0.2) * 3)));
          mood = 'happy';
          hy = standingHip(P, gy);
          if (after > 0.6) hy -= Math.abs(Math.sin((after - 0.6) * 9)) * 1.6;
        } else {
          P = blendPose(reachP, poses.slump, Math.min(1, after * 2));
          hy = standingHip(P, gy);
          mood = 'sad';
        }
      }
      return { P, hx, hy, mood, look: look * 0.5, stand: 1 };
    }
    /* dive: tilt so the arms point at the glove spot, launch after a quick crouch */
    const sx = keeper.x,
      sy = standingHip(poses.set, gy) - limbs.T * keeperScale;
    const th = Math.max(0.4, Math.min(1.5, Math.atan2(Math.abs(dive.tx - sx), sy - dive.ty)));
    const D0 = side > 0 ? poses.dive : mirrorPose(poses.dive),
      Dv = { ...D0, rot: side * th },
      hd = keeperHands(Dv);
    const tgt = [glide.x - hd[0], Math.min(gy - 2.2, glide.y - hd[1])];
    const pre = Math.min(1, glideTime / 0.16),
      go = Math.max(0, (glideTime - 0.16) / 0.84),
      e = ee(go);
    const crouch = { ...blendPose(base, poses.set, pre), rot: side * 0.18 * pre },
      stand = [keeper.x + side * 0.6 * pre, standingHip(poses.set, gy) + 0.8 * pre];
    let pose = blendPose(crouch, Dv, e),
      hx = stand[0] + (tgt[0] - stand[0]) * e,
      hy = stand[1] + (tgt[1] - stand[1]) * e - Math.sin(e * Math.PI) * 1.5,
      mood = go > 0 ? 'strain' : 'focus';
    if (after) {
      /* land on the grass, then react */
      const progress = Math.min(1, Math.max(0, (after - 0.3) / 0.45)),
        fe = progress * progress;
      const L0 = side > 0 ? poses.lie : mirrorPose(poses.lie),
        L = { ...L0, rot: side * 1.52 };
      pose = blendPose(pose, L, fe);
      hy += (gy - 2.3 - hy) * fe;
      if (progress >= 1) {
        const k = after - 0.75;
        if (dive.save) {
          mood = 'happy';
          const pump = Math.abs(Math.sin(k * 10)) * Math.min(1, k * 3); // top arm punches the air
          if (side > 0) pose = { ...pose, aL: [pose.aL[0] - pump * 1.1, pose.aL[1] - pump * 1.6] };
          else pose = { ...pose, aR: [pose.aR[0] + pump * 1.1, pose.aR[1] + pump * 1.6] };
        } else if (res === 'goal') {
          mood = 'sad';
          const th2 = Math.max(0, Math.sin(k * 11)) * Math.min(1, k * 3) * (k < 0.9 ? 1 : 0); // thumps the grass
          if (side > 0) pose = { ...pose, aR: [pose.aR[0] - th2 * 0.7, pose.aR[1] - th2 * 1.2] };
          else pose = { ...pose, aL: [pose.aL[0] + th2 * 0.7, pose.aL[1] + th2 * 1.2] };
        } else mood = 'phew';
      } else mood = dive.save ? 'strain' : 'sad';
    }
    return { P: pose, hx, hy, mood, look: side };
  }
  /* FlickKick3d sounds: the soft bubble / wood / chime family (voices), no samples */
  function playKickSound(moment, power = 0.5) {
    if (SoundState.muted) return;
    const say = SoftVoices.sound;
    const thump = () => say('wood', 0.3, 0.62, true);
    if (moment === 'touch') say('bubble', 0.12, 1.05);
    else if (moment === 'kick') {
      say('wood', 0.42 + power * 0.12, 0.72 - power * 0.08, true);
      say('bubble', 0.1, 0.8 + power * 0.15, false, 0.012);
    } else if (moment === 'goal') {
      thump();
      say('glass', 0.32, 1, true, 0.05);
    } else if (moment === 'bins') {
      thump();
      say('glass', 0.34, 1, true, 0.04);
      say('glass', 0.3, 1.19, true, 0.16);
    } else if (moment === 'bull') {
      thump();
      say('glass', 0.34, 1, true, 0.03);
      say('glass', 0.32, 1.19, true, 0.13);
      say('glass', 0.3, 1.26, true, 0.24);
    } else if (moment === 'save') say('wood', 0.4, 0.92, true);
    else if (moment === 'bar') {
      say('glass', 0.3, 0.8);
      say('wood', 0.25, 1.1);
    } else if (moment === 'miss') say('bubble', 0.2, 0.78, true);
  }
})();
