/* Rhythm Rock: your own character plays guitar on the stage */
window.StageGuitarist = (() => {
  const N = 8,
    by = new Map();
  let kit = null,
    emo = null,
    dead = false,
    chain = Promise.resolve();
  /* guitar, held between the two hands of the pose */
  const guitarAnimation = (col, noStrum) => (p, sc, THREE) => {
    const w = n => p.bones[n].getWorldPosition(new THREE.Vector3()),
      L = w('handL'),
      R0 = w('handR'),
      hip = w('hips'),
      ch = w('chest'),
      H = ch.y - hip.y;
    // the strings pass under the picking hand; if that arm is up, the guitar hangs where it was
    const R = noStrum ? new THREE.Vector3(hip.x - (L.x - hip.x) * 0.42, hip.y + H * 0.42, ch.z + H * 0.62) : R0;
    const axisX = L.clone().sub(R).normalize(),
      forward = new THREE.Vector3(0, 0, 1);
    forward.sub(axisX.clone().multiplyScalar(forward.dot(axisX))).normalize();
    const Y = forward.clone().cross(axisX);
    const group = new THREE.Group(),
      u = L.distanceTo(R);
    const makeMaterial = (c, o) =>
        new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.32, metalness: 0.05 }, o || {})),
      add = (ge, m, x, y, z) => {
        const mesh = new THREE.Mesh(ge, m);
        mesh.position.set(x || 0, y || 0, z || 0);
        group.add(mesh);
        return mesh;
      };
    const shape = new THREE.Shape();
    shape.moveTo(0.34, 0.1);
    shape.bezierCurveTo(0.44, 0.34, 0.62, 0.4, 0.6, 0.3);
    shape.bezierCurveTo(0.52, 0.46, 0.18, 0.36, 0.02, 0.27);
    shape.bezierCurveTo(-0.2, 0.24, -0.32, 0.44, -0.52, 0.36);
    shape.bezierCurveTo(-0.76, 0.24, -0.76, -0.24, -0.52, -0.36);
    shape.bezierCurveTo(-0.32, -0.44, -0.18, -0.24, 0.02, -0.27);
    shape.bezierCurveTo(0.16, -0.34, 0.4, -0.44, 0.5, -0.3);
    shape.bezierCurveTo(0.5, -0.2, 0.38, -0.2, 0.34, -0.1);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 4,
      curveSegments: 14,
    });
    add(geometry, makeMaterial(col), 0, 0, -0.1);
    const pg = new THREE.Shape();
    pg.absellipse(-0.12, -0.1, 0.34, 0.17, 0, 6.3, false, -0.25);
    add(
      new THREE.ExtrudeGeometry(pg, { depth: 0.012, bevelEnabled: false, curveSegments: 18 }),
      makeMaterial('#FF5CA0'),
      0,
      0,
      0.026,
    );
    add(new THREE.BoxGeometry(1.35, 0.095, 0.06), makeMaterial('#7A4A2B', { roughness: 0.5 }), 0.95, 0, 0.03);
    add(new THREE.BoxGeometry(1.3, 0.085, 0.012), makeMaterial('#3A2430', { roughness: 0.6 }), 0.95, 0, 0.066);
    for (let i = 0; i < 9; i++)
      add(
        new THREE.BoxGeometry(0.012, 0.085, 0.006),
        makeMaterial('#E9E4DA', { metalness: 0.6 }),
        0.42 + i * 0.13,
        0,
        0.075,
      );
    const ctx = new THREE.Shape();
    ctx.moveTo(0, -0.05);
    ctx.lineTo(0.06, -0.09);
    ctx.lineTo(0.36, -0.05);
    ctx.quadraticCurveTo(0.42, 0.06, 0.32, 0.12);
    ctx.lineTo(0.04, 0.1);
    ctx.lineTo(0, 0.05);
    add(
      new THREE.ExtrudeGeometry(ctx, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      }),
      makeMaterial(col),
      1.6,
      0,
      0,
    );
    for (let i = 0; i < 4; i++)
      add(
        new THREE.SphereGeometry(0.03, 10, 8),
        makeMaterial('#F2F2F7', { metalness: 0.5 }),
        1.68 + i * 0.075,
        0.15 - i * 0.006,
        0.03,
      );
    for (const x of [-0.3, 0.02]) add(new THREE.BoxGeometry(0.08, 0.2, 0.03), makeMaterial('#2A2D3A'), x, 0, 0.045);
    add(new THREE.BoxGeometry(0.05, 0.22, 0.04), makeMaterial('#D9DCE6', { metalness: 0.7 }), -0.47, 0, 0.045);
    for (const [x, y] of [
      [-0.42, -0.25],
      [-0.28, -0.28],
    ])
      add(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 14), makeMaterial('#FFD25E'), x, y, 0.05).rotation.x =
        Math.PI / 2;
    for (let i = 0; i < 4; i++)
      add(
        new THREE.BoxGeometry(2.05, 0.005, 0.005),
        makeMaterial('#fff', { metalness: 0.8 }),
        0.57,
        -0.03 + i * 0.02,
        0.083,
      );
    const k = u / 0.98;
    group.scale.setScalar(k);
    group.matrixAutoUpdate = true;
    const basis = new THREE.Matrix4().makeBasis(axisX, Y, forward);
    group.quaternion.setFromRotationMatrix(basis);
    group.position
      .copy(R)
      .addScaledVector(axisX, k * 0.12)
      .addScaledVector(forward, -k * 0.05);
    sc.add(group);
  };
  async function clip(ch) {
    if (kit.clip('rock_set')) return true;
    emo = emo || import((window.models3dRoot || '/') + 'games/gnemote.js?v=3');
    const m = await emo,
      P = kit.make(ch);
    try {
      m.install(kit, P);
    } finally {
      attempt(() => kit.people.delete(P));
      attempt(() => P.dispose());
    }
    return !!kit.clip('rock_set');
  }
  async function make(ch, options) {
    const kk = 'rock68' + JSON.stringify(ch);
    for (let i = 1; i <= N; i++) {
      const c = await KeptPictures.get(kk, 'r' + i);
      if (!c) break;
      options.im[i] = c;
    }
    if (options.im[N]) {
      options.ok = 1;
      return;
    }
    kit = kit || (window.Models3d ? await window.Models3d() : null);
    if (!kit) {
      dead = true;
      return;
    }
    const L = kit.look(ch);
    await kit.preload({ c3: L });
    if (!(await clip(ch))) {
      dead = true;
      return;
    }
    for (let i = 1; i <= N; i++) {
      if (options.im[i]) continue;
      options.im[i] = await kit.snapshotSoon(
        { c3: L },
        {
          w: 456,
          h: 460,
          anim: 'rock_set',
          t: Math.min(1.599, i * 0.2),
          yaw: -0.12,
          y0: -0.06,
          y1: 1.2,
          prep: guitarAnimation('#FFFFFF', i === 8),
        },
      );
      KeptPictures.put(kk, 'r' + i, options.im[i]);
      await new Promise(r => setTimeout(r, 28));
    }
    options.ok = 1;
  }
  return ch => {
    if (dead || !ch) return null;
    let k;
    k = JSON.stringify(ch);
    let o = by.get(k);
    if (!o) {
      if (by.size > 2) by.delete(by.keys().next().value);
      by.set(k, (o = { im: [] }));
      const c = JSON.parse(k);
      chain = chain
        .then(() => make(c, o))
        .catch(e => {
          console.warn('rock frames', e && e.message);
          dead = true;
        });
    }
    return o.ok ? o.im : null;
  };
})();
/* the stage: amp towers, riser, spot, guitarist. One drawing of the still parts, kept. */
(() => {
  let set = null,
    sk = '';
  const reducedMotion = () => {
    return LESS_MOTION;
  };
  const amp = (game, x, y, w, h) => {
    game.fillStyle = '#120A24';
    game.strokeStyle = '#120A24';
    game.lineWidth = 0.7;
    game.lineJoin = 'round';
    game.beginPath();
    game.roundRect(x, y, w, h, 1.2);
    game.fill();
    game.stroke();
    const gradient = game.createLinearGradient(x, 0, x + w, 0);
    gradient.addColorStop(0, '#4A3A78');
    gradient.addColorStop(1, '#2C2050');
    game.fillStyle = gradient;
    game.beginPath();
    game.roundRect(x + 0.4, y + 0.4, w - 0.8, h - 0.8, 1);
    game.fill();
    game.fillStyle = '#FF5CA0';
    game.beginPath();
    game.roundRect(x + 1.1, y + 1.1, w - 2.2, 1.8, 0.5);
    game.fill();
    for (let i = 0; i < 4; i++) {
      game.fillStyle = '#fff';
      game.beginPath();
      game.arc(x + 2.2 + (i * (w - 4.4)) / 3, y + 2, 0.42, 0, 7);
      game.fill();
    }
    const r = (w - 3.2) / 4.3;
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        const X = x + w / 2 + (i ? 1 : -1) * r * 1.06,
          Y = y + 3.6 + r + j * r * 2.12;
        if (Y + r > y + h - 0.4) continue;
        game.fillStyle = '#120A24';
        game.beginPath();
        game.arc(X, Y, r, 0, 7);
        game.fill();
        const gradient = game.createRadialGradient(X - r * 0.3, Y - r * 0.35, 0, X, Y, r);
        gradient.addColorStop(0, '#7C6CB4');
        gradient.addColorStop(0.45, '#3B2C66');
        gradient.addColorStop(1, '#1E1438');
        game.fillStyle = gradient;
        game.beginPath();
        game.arc(X, Y, r * 0.86, 0, 7);
        game.fill();
        game.fillStyle = '#A99BDD';
        game.beginPath();
        game.arc(X, Y, r * 0.26, 0, 7);
        game.fill();
      }
  };
  window.rockStagePicture = function (ctx, state, t) {
    const height = state.H,
      y0 = height * 0.36,
      F = window.StageGuitarist && StageGuitarist(CH.get(me)),
      pixelScale = ARS.k * ARS.dpr,
      id = height.toFixed(1) + '|' + pixelScale.toFixed(2),
      top = 17,
      hgt = Math.min(46, (y0 - top) * 1.04),
      fy = y0 - 1.5;
    if (sk !== id) {
      sk = id;
      set = document.createElement('canvas');
      set.width = Math.ceil(100 * pixelScale);
      set.height = Math.ceil((y0 + 8) * pixelScale);
      const ctx = set.getContext('2d');
      ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
      const ampHeight = Math.min(24, (y0 - top) * 0.56),
        ampWidth = ampHeight * 0.72;
      for (const sx of [-1, 1]) {
        amp(ctx, 50 + sx * (27 + ampWidth / 2) - ampWidth / 2, fy - 3.4 - ampHeight, ampWidth, ampHeight);
        amp(
          ctx,
          50 + sx * (27 + ampWidth * 1.42) - ampWidth * 0.36,
          fy - 2.6 - ampHeight * 0.72,
          ampWidth * 0.72,
          ampHeight * 0.72,
        );
      }
      ctx.fillStyle = '#1A0C36';
      ctx.beginPath();
      ctx.ellipse(50, fy + 1.6, 31, 5.6, 0, 0, 7);
      ctx.fill();
      ctx.fillRect(19, fy - 1.5, 62, 3.2);
      const gradient = ctx.createLinearGradient(19, 0, 81, 0);
      gradient.addColorStop(0, '#7B3FC9');
      gradient.addColorStop(0.5, '#C08BFF');
      gradient.addColorStop(1, '#7B3FC9');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(50, fy - 1.4, 31, 5.2, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#8E52DC';
      ctx.beginPath();
      ctx.ellipse(50, fy - 1.2, 28.6, 4.4, 0, 0, 7);
      ctx.fill();
    }
    ctx.drawImage(set, 0, 0, 100, set.height / pixelScale);
    const spb = 60 / (state.bpm || 120),
      b = (state.t || 0) / spb,
      beatIndex = Math.floor(b),
      fr = b - beatIndex,
      hot = Math.min(1, (state.combo || 0) / 30),
      reducedMotionNow = reducedMotion(),
      fx = 50;
    // lamps on the riser
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.12 + (0.76 * i) / 8),
        X = 50 - Math.cos(a) * 30,
        Y = fy + 0.6 + Math.sin(a) * 4.6,
        on = reducedMotionNow || ((beatIndex + i) & 1) === 0;
      ctx.fillStyle = on ? '#fff' : '#5B3A92';
      ctx.beginPath();
      ctx.arc(X, Y, 0.75, 0, 7);
      ctx.fill();
      if (on && !reducedMotionNow) {
        ctx.globalAlpha = 0.35 * (1 - fr);
        ctx.fillStyle = '#FF9CC8';
        ctx.beginPath();
        ctx.arc(X, Y, 1.9, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gradient = ctx.createRadialGradient(fx, fy - hgt * 0.45, 2, fx, fy - hgt * 0.45, hgt * 0.72);
    gradient.addColorStop(0, `rgba(255,190,235,${0.32 + 0.25 * hot})`);
    gradient.addColorStop(1, 'rgba(255,120,210,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, top - 6, 100, y0 - top + 12);
    ctx.restore();
    if (!F) return;
    /* which pose: a hit strums, a streak leans back, every tenth note jumps, a wrong note winces */
    const now = state.t || 0,
      hit = state.flash ? now - state.flash[1] : 9,
      bad = state.bad != null && state.bad > -90 ? now - state.bad : 9;
    let pulse,
      y = 0,
      sq = 1;
    if ((state.combo || 0) >= 10 && state.combo % 10 === 0 && state._jc !== state.combo) {
      state._jc = state.combo;
      state._jt = now;
    }
    if (!state.combo) state._jc = 0;
    const j = state._jt != null ? now - state._jt : 9;
    if (state.over || now > state.len - 0.1) pulse = state.failed ? 7 : 8;
    else if (j >= 0 && j < 0.55 && !reducedMotionNow) {
      pulse = 6;
      y = -Math.sin((j / 0.55) * Math.PI) * 5 * Math.min(1, (y0 - top) / 52);
    } else if (bad >= 0 && bad < 0.4) pulse = 7;
    else if (hit >= 0 && hit < 0.13) pulse = 2;
    else if ((state.combo || 0) >= 20 && (beatIndex & 7) < 4) pulse = 5;
    else if ((beatIndex & 3) === 1) pulse = 3;
    else if ((beatIndex & 3) === 3) pulse = 4;
    else pulse = 1;
    if (!reducedMotionNow) {
      sq = 1 - 0.022 * Math.max(0, 1 - fr * 2.6);
      if (pulse === 7) y += 0.3;
    }
    const im = F[pulse] || F[1],
      h = hgt * 1.2,
      w = (h * im.width) / im.height;
    ctx.fillStyle = 'rgba(30,8,60,.45)';
    ctx.beginPath();
    ctx.ellipse(fx, fy - 1, w * 0.2 * (1 + y * 0.04), 1.7 * (1 + y * 0.05), 0, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.translate(fx + w * 0.0, fy + h * 0.045 + y);
    ctx.scale(2 - sq, sq);
    ctx.drawImage(im, -w / 2, -h, w, h);
    ctx.restore();
    /* notes float off the guitar on every hit */
    const popups = state._nn || (state._nn = []);
    if (state.flash && state.flash !== state._nf) {
      state._nf = state.flash;
      if (!reducedMotionNow)
        popups.push({ t: now, x: fx + (popups.length % 2 ? 1 : -1) * (9 + Math.random() * 7), l: state.flash[0] });
    }
    while (popups.length && now - popups[0].t > 0.9) popups.shift();
    for (const q of popups) {
      const u = (now - q.t) / 0.9,
        X = q.x + Math.sin(u * 6 + q.l) * 1.6,
        Y = fy - h * 0.42 - u * 13;
      ctx.globalAlpha = 1 - u * u;
      ctx.fillStyle = ['#2BD96B', '#FF5A5A', '#FFD25E', '#4DA8FF', '#FF9A3D'][q.l] || '#fff';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.ellipse(X, Y, 1.5, 1.1, -0.35, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(X + 1.25, Y - 0.3);
      ctx.lineTo(X + 1.25, Y - 4);
      ctx.quadraticCurveTo(X + 2.8, Y - 3.6, X + 2.7, Y - 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
})();
