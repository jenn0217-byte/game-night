/*
 * shop game items. Styles drawn in each game's own look, always in the player's colour so you can
 * still tell whose bag / dart / pawn / mallet it is. window.GameItems.style(seatChar, game) -> style id or
 * ''. G.STYLES lists the styles of each game: corn = Cornhole bags, dart = dart flights, pawn = Sorry!
 * pawns, dice = Lavi Party dice, mallet = Air Hockey mallets. Karts live in the kart sprite sets
 * (buggy, scooter, hotdog).
 */
(function () {
  const element = (window.GameItems = {});
  element.STYLES = {
    corn: ['paw', 'check', 'heart', 'daisy'],
    dart: ['flame', 'star', 'heart', 'butterfly'],
    pawn: ['crown', 'cat', 'bunny', 'robot'],
    dice: ['galaxy', 'berry', 'donut'],
    mallet: ['neon', 'swirl', 'flower', 'donut'],
    kart: ['buggy', 'scooter', 'hotdog'],
  };
  element.COLS = [
    '#E4507E',
    '#FF5A4E',
    '#FF9F1C',
    '#FFD23F',
    '#7CE06A',
    '#2DBE7E',
    '#2EC4B6',
    '#3DA9FC',
    '#3A4BC8',
    '#9B6BFF',
    '#2B2733',
    '#F4F1F8',
  ];

  element.style0 = (ch, game) => {
    try {
      const g = ch && (ch.c3 || ch).gi;
      const v = g && g[game];
      return v && element.STYLES[game] && element.STYLES[game].includes(v) ? v : '';
    } catch (_) {
      return '';
    }
  };
  const shade = (hex, k) => {
    const n = parseInt(String(hex).replace('#', ''), 16);
    let r = (n >> 16) & 255,
      g = (n >> 8) & 255,
      b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  };
  element.shade = shade;
  const starPath = (ctx, x, y, r, k) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        rr = i % 2 ? r * (k || 0.45) : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  };
  const paw = (ctx, x, y, s, rot) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    ctx.ellipse(0, s * 0.25, s * 0.5, s * 0.42, 0, 0, 7);
    ctx.fill();
    for (const [dx, dy, r] of [
      [-0.52, -0.32, 0.2],
      [-0.2, -0.62, 0.22],
      [0.2, -0.62, 0.22],
      [0.52, -0.32, 0.2],
    ]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, r * s, r * s * 1.2, dx * 0.4, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  };

  const heart = (ctx, x, y, s, rot) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.62);
    ctx.bezierCurveTo(-s * 0.95, -s * 0.02, -s * 0.6, -s * 0.72, 0, -s * 0.24);
    ctx.bezierCurveTo(s * 0.6, -s * 0.72, s * 0.95, -s * 0.02, 0, s * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  const daisy = (ctx, x, y, r, rot, petals, middle) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.fillStyle = petals;
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.62, r * 0.23, r * 0.4, 0, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = middle;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, 7);
    ctx.fill();
    ctx.restore();
  };
  /* what is printed on a cloth: white, or pink on a cloth that is almost white itself */
  const print = (hex, alpha) => {
    const n = parseInt(String(hex).replace('#', ''), 16),
      light = Math.min((n >> 16) & 255, (n >> 8) & 255, n & 255) > 200;
    return light ? `rgba(255,122,176,${alpha})` : `rgba(255,255,255,${alpha})`;
  };
  const SPRINKLES = ['#FFFFFF', '#FFD23F', '#4FC3FF', '#7CE06A', '#FF7AB0'];
  element.art = { starPath, paw, heart, daisy, print };

  /* Cornhole bag cloth (256x256 canvas) */
  element.bagPaint = function (ctx, w, h, col, style) {
    ctx.fillStyle = col;
    ctx.fillRect(0, 0, w, h);
    if (style === 'check') {
      const n = 8,
        s = w / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          if ((i + j) % 2) {
            ctx.fillStyle = 'rgba(255,255,255,.88)';
            ctx.fillRect(i * s, j * s, s, s);
          }
    }
    for (let i = 0; i < w; i += 4) {
      ctx.fillStyle = i % 8 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)';
      ctx.fillRect(i, 0, 2, h);
      ctx.fillRect(0, i, w, 2);
    } // canvas weave
    if (style === 'paw') {
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      paw(ctx, w * 0.5, h * 0.52, 46, 0);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (const [x, y, r] of [
        [0.2, 0.2, -0.5],
        [0.8, 0.22, 0.5],
        [0.22, 0.8, 0.4],
        [0.8, 0.8, -0.4],
      ])
        paw(ctx, w * x, h * y, 20, r);
    }
    if (style === 'heart') {
      ctx.fillStyle = print(col, 0.92);
      heart(ctx, w * 0.5, h * 0.48, 100, 0);
      ctx.fillStyle = col;
      heart(ctx, w * 0.5, h * 0.475, 68, 0);
      ctx.fillStyle = print(col, 0.75);
      for (const [x, y, a] of [
        [0.2, 0.2, -0.35],
        [0.8, 0.2, 0.35],
        [0.2, 0.8, -0.2],
        [0.8, 0.8, 0.2],
      ])
        heart(ctx, w * x, h * y, 34, a);
    }
    if (style === 'daisy')
      for (const [x, y, r, a] of [
        [0.5, 0.5, 64, 0.2],
        [0.2, 0.21, 34, 0],
        [0.8, 0.2, 32, 0.3],
        [0.2, 0.8, 32, 0.4],
        [0.8, 0.8, 34, 0.1],
      ])
        daisy(ctx, w * x, h * y, r, a, print(col, 0.95), '#FFC93C');
    ctx.strokeStyle = style === 'check' ? shade(col, -0.35) : 'rgba(255,255,255,.75)';
    ctx.lineWidth = style === 'check' ? 10 : 5;
    ctx.setLineDash(style === 'check' ? [] : [12, 9]);
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.setLineDash([]);
    if (style === 'check') {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 44, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      starPath(ctx, w / 2, h / 2, 28);
      ctx.fill();
    }
  };

  /* bag materials: printed top + bottom, plain stitched sides in the bag colour (box groups: +x,-x,+y,-y,+z,-z) */
  element.bagMats = function (THREE, col, style, canvasTex) {
    const top = new THREE.MeshStandardMaterial({
      map: canvasTex(THREE, 256, 256, (c, w, h) => element.bagPaint(c, w, h, col, style)),
      roughness: 0.95,
    });
    const side = new THREE.MeshStandardMaterial({
      map: canvasTex(THREE, 256, 32, (ctx, w, h) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < w; i += 4) {
          ctx.fillStyle = i % 8 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)';
          ctx.fillRect(i, 0, 2, h);
        }
        ctx.fillStyle = shade(col, -0.3);
        ctx.fillRect(0, h * 0.42, w, h * 0.16);
        ctx.strokeStyle = 'rgba(255,255,255,.7)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(0, h * 0.5);
        ctx.lineTo(w, h * 0.5);
        ctx.stroke();
      }),
      roughness: 0.95,
    });
    return [side, side, top, top, side, side];
  };

  /* Dart flights: replace the 4 flat flights of a dart group */
  element.dartFlights = function (THREE, element, col, style) {
    if (!style) return;
    for (const child of [...element.children])
      if (
        child.isGroup &&
        child.children[0] &&
        child.children[0].geometry &&
        child.children[0].geometry.type === 'PlaneGeometry'
      )
        element.remove(child);
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    let shape;
    if (style === 'flame') {
      const gradient = ctx.createLinearGradient(0, 128, 0, 0);
      gradient.addColorStop(0, '#FFE14A');
      gradient.addColorStop(0.45, '#FF8A1F');
      gradient.addColorStop(1, col);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 128, 128);
      shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.bezierCurveTo(0.012, 0.004, 0.02, 0.01, 0.03, 0.022);
      shape.bezierCurveTo(0.026, 0.018, 0.022, 0.017, 0.021, 0.02);
      shape.bezierCurveTo(0.024, 0.026, 0.028, 0.03, 0.036, 0.036);
      shape.bezierCurveTo(0.02, 0.032, 0.01, 0.026, 0.006, 0.02);
      shape.lineTo(0, 0.02);
      shape.lineTo(0, 0);
    } else if (style === 'heart' || style === 'butterfly') {
      // a heart on each flight; a pair of wings on each two flights across from each other
      const OUTLINE = {
        heart: [
          [0, 0, 0, 0, 0.005, 0.001],
          [-0.003, 0.01, -0.017, 0.018, -0.015, 0.028],
          [-0.013, 0.039, 0.001, 0.041, 0.005, 0.031],
          [0.009, 0.041, 0.023, 0.039, 0.025, 0.028],
          [0.027, 0.018, 0.013, 0.01, 0.005, 0.001],
        ],
        butterfly: [
          [0.002, 0, 0.002, 0, 0.002, 0],
          [-0.01, 0.018, -0.006, 0.042, 0.012, 0.038],
          [0.022, 0.035, 0.022, 0.024, 0.019, 0.018],
          [0.03, 0.027, 0.044, 0.02, 0.04, 0.01],
          [0.037, 0.003, 0.03, 0.001, 0.024, 0],
        ],
      }[style];
      const draw = ctx => {
        ctx.moveTo(OUTLINE[0][4], OUTLINE[0][5]);
        for (const b of OUTLINE.slice(1)) ctx.bezierCurveTo(...b);
      };
      shape = new THREE.Shape();
      draw(shape);
      const pts = shape.getPoints(12),
        x0 = Math.min(...pts.map(q => q.x)),
        x1 = Math.max(...pts.map(q => q.x)),
        y1 = Math.max(...pts.map(q => q.y));
      ctx.fillStyle = col;
      ctx.fillRect(0, 0, 128, 128);
      ctx.save();
      ctx.setTransform(128 / (x1 - x0), 0, 0, -128 / y1, (-128 * x0) / (x1 - x0), 128);
      if (style === 'butterfly') {
        ctx.fillStyle = 'rgba(255,255,255,.88)';
        for (const [x, y, rx, ry, a] of [
          [0.006, 0.022, 0.0055, 0.0095, 0.25],
          [0.03, 0.0115, 0.0052, 0.0052, 0],
        ]) {
          ctx.beginPath();
          ctx.ellipse(x, y, rx, ry, a, 0, 7);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath();
        ctx.ellipse(-0.0065, 0.0285, 0.0032, 0.0048, -0.5, 0, 7);
        ctx.fill();
      }
      ctx.beginPath();
      draw(ctx);
      ctx.strokeStyle = style === 'butterfly' ? shade(col, -0.3) : '#ffffff';
      ctx.lineWidth = 0.0045;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = col;
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#fff';
      starPath(ctx, 64, 64, 30);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, 118, 118);
      shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(0.012, 0);
      shape.quadraticCurveTo(0.03, 0.008, 0.034, 0.022);
      shape.lineTo(0, 0.024);
      shape.lineTo(0, 0);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.ShapeGeometry(shape, 12);
    geo.scale(1.25, 1.25, 1);
    const position = geo.attributes.position,
      uv = geo.attributes.uv,
      bounds = (geo.computeBoundingBox(), geo.boundingBox);
    for (let i = 0; i < position.count; i++)
      uv.setXY(
        i,
        (position.getX(i) - bounds.min.x) / (bounds.max.x - bounds.min.x || 1),
        (position.getY(i) - bounds.min.y) / (bounds.max.y - bounds.min.y || 1),
      );
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.45,
      side: THREE.DoubleSide,
      emissive: '#ffffff',
      emissiveMap: texture,
      emissiveIntensity: 0.35,
    });
    for (let i = 0; i < 4; i++) {
      const mesh = new THREE.Mesh(geo, material);
      mesh.rotation.set(0, -Math.PI / 2, 0);
      mesh.position.set(0, 0, 0.082);
      const group = new THREE.Group();
      group.rotation.z = (i * Math.PI) / 2 + Math.PI / 4;
      group.add(mesh);
      element.add(group);
    }
    element.userData.m2 = material;
  };

  /*
   * Sorry! pawns (pawn units: body lathe x1.45, head centre y = 1.566, r =.39; number disc on top at
   * y 1.966). Each style is a whole sculpted piece in the toon + outline look of the board, not
   * stuck-on bits.
   */
  element.pawnDeco = function (THREE, pawn, col, style, toon, outl) {
    if (!style) return;
    const headY = 1.45 * 1.08,
      headRadius = 0.27 * 1.45,
      ink = '#2a1a33';
    const head = pawn.children.find(
      child =>
        child.isMesh &&
        child.geometry &&
        child.geometry.type === 'SphereGeometry' &&
        Math.abs(child.position.y - headY) < 0.01,
    );
    const child = pawn.children.find(
      options => options.isMesh && options.geometry && options.geometry.type === 'CircleGeometry',
    );
    if (style === 'crown') {
      // a royal pawn: a solid gold crown sits snugly on the head, velvet cap in your colour, number on the cap
      const gold = toon('#FFC93C'),
        group = new THREE.Group();
      const prof = [
        [headRadius * 0.74, 0],
        [headRadius * 0.9, 0.02],
        [headRadius * 0.93, 0.2],
        [headRadius * 0.82, 0.22],
        [headRadius * 0.7, 0.04],
      ].map(([x, y]) => new THREE.Vector2(x, y));
      const band = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), gold);
      outl(band, 1.05);
      group.add(band);
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const shape = new THREE.Shape();
        shape.moveTo(-0.11, 0);
        shape.quadraticCurveTo(-0.05, 0.1, 0, 0.2);
        shape.quadraticCurveTo(0.05, 0.1, 0.11, 0);
        shape.lineTo(-0.11, 0);
        const mesh = new THREE.Mesh(
          new THREE.ExtrudeGeometry(shape, {
            depth: 0.045,
            bevelEnabled: true,
            bevelThickness: 0.015,
            bevelSize: 0.015,
            bevelSegments: 2,
          }),
          gold,
        );
        mesh.position.set(Math.cos(angle) * headRadius * 0.86, 0.2, Math.sin(angle) * headRadius * 0.86);
        mesh.rotation.y = -angle + Math.PI / 2;
        mesh.geometry.translate(0, 0, -0.022);
        outl(mesh, 1.08);
        group.add(mesh);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), gold);
        ball.position.set(Math.cos(angle) * headRadius * 0.86, 0.42, Math.sin(angle) * headRadius * 0.86);
        outl(ball, 1.15);
        group.add(ball);
        const gem = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 12, 10),
          toon(['#FF5FA2', '#4FC3FF', '#7CE06A'][i % 3]),
        );
        gem.scale.set(1, 1, 0.6);
        gem.position.set(
          Math.cos(angle + Math.PI / 6) * headRadius * 0.935,
          0.11,
          Math.sin(angle + Math.PI / 6) * headRadius * 0.935,
        );
        gem.lookAt(gem.position.clone().multiplyScalar(2).setY(0.11));
        group.add(gem);
      }
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(headRadius * 0.78, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        toon(shade(col, -0.15)),
      );
      cap.scale.y = 0.55;
      cap.position.y = 0.16;
      group.add(cap);
      group.position.y = headY + headRadius * 0.45;
      pawn.add(group);
      if (child) child.position.y = headY + headRadius * 0.45 + 0.16 + headRadius * 0.78 * 0.55 + 0.012;
    }
    if (style === 'cat') {
      // a kitty pawn: round cat head with ears, face, and a tail curled around the base
      const m = toon(col),
        pink = toon('#FF9CC2'),
        dark = toon(ink);
      if (head) head.scale.set(1.45 * 1.08, 1.45 * 0.96, 1.45);
      for (const sx of [-1, 1]) {
        const geometry = new THREE.ConeGeometry(0.18, 0.34, 16);
        geometry.scale(1, 1, 0.55);
        const mesh = new THREE.Mesh(geometry, m);
        mesh.position.set(sx * headRadius * 0.62, headY + headRadius * 0.78, -0.02);
        mesh.rotation.z = -sx * 0.38;
        outl(mesh, 1.1);
        pawn.add(mesh);
        const ei = new THREE.Mesh(geometry, pink);
        ei.scale.setScalar(0.62);
        ei.position.set(sx * headRadius * 0.6, headY + headRadius * 0.74, 0.045);
        ei.rotation.z = -sx * 0.38;
        pawn.add(ei);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), dark);
        eye.scale.set(0.8, 1.15, 0.45);
        eye.position.set(sx * 0.15, headY + 0.04, headRadius * 0.93);
        pawn.add(eye);
        const sh = new THREE.Mesh(
          new THREE.SphereGeometry(0.024, 8, 8),
          new THREE.MeshBasicMaterial({ color: '#ffffff' }),
        );
        sh.position.set(sx * 0.15 - 0.02, headY + 0.08, headRadius * 0.97 + 0.012);
        pawn.add(sh);
        const ck = new THREE.Mesh(
          new THREE.SphereGeometry(0.06, 12, 10),
          toon('#FF9CC2', { transparent: true, opacity: 0.7 }),
        );
        ck.scale.set(1, 0.6, 0.3);
        ck.position.set(sx * 0.25, headY - 0.07, headRadius * 0.86);
        pawn.add(ck);
      }
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), pink);
      nose.scale.set(1.2, 0.8, 0.7);
      nose.position.set(0, headY - 0.04, headRadius * 1.0);
      pawn.add(nose);
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 16, Math.PI), dark);
      mesh.rotation.z = Math.PI;
      for (const sx of [-1, 1]) {
        const q = mesh.clone();
        q.position.set(sx * 0.035, headY - 0.08, headRadius * 0.985);
        pawn.add(q);
      }
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16,
          a = -Math.PI * 0.15 + t * Math.PI * 1.25;
        pts.push(new THREE.Vector3(Math.cos(a) * 0.66, 0.08 + t * t * 0.55, Math.sin(a) * 0.66));
      }
      const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.07, 12), m);
      outl(tail, 1.08);
      pawn.add(tail);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), toon('#ffffff'));
      tip.position.copy(pts[16]);
      outl(tip, 1.1);
      pawn.add(tip);
      if (child) child.position.y = headY + headRadius * 0.96 + 0.012;
    }
    const piece = (geometry, material, x, y, z, edge) => {
      const part = new THREE.Mesh(geometry, material);
      part.position.set(x, y, z);
      if (edge) outl(part, edge);
      pawn.add(part);
      return part;
    };
    if (style === 'bunny') {
      // a bunny pawn: tall ears (one folded over), a soft face, a white tummy and a round tail
      const m = toon(col),
        pink = toon('#FF9CC2'),
        dark = toon(ink),
        white = toon('#ffffff');
      if (head) head.scale.set(1.45 * 1.06, 1.45 * 0.95, 1.45);
      const ball = (r, mat, x, y, z, sx, sy, sz, edge) => {
        const b = piece(new THREE.SphereGeometry(r, 20, 16), mat, x, y, z, edge);
        b.scale.set(sx, sy, sz);
        return b;
      };
      const ear = (sx, fold) => {
        const path = fold
          ? [
              [0, 0],
              [0.03, 0.2],
              [0.1, 0.38],
              [0.24, 0.4],
              [0.33, 0.27],
            ]
          : [
              [0, 0],
              [0.03, 0.2],
              [0.06, 0.4],
              [0.07, 0.56],
              [0.07, 0.68],
            ];
        const curve = new THREE.CatmullRomCurve3(path.map(([x, y]) => new THREE.Vector3(sx * x, y, 0)));
        const tube = (w, d, z) => {
          const geo = new THREE.TubeGeometry(curve, 28, 1, 14),
            position = geo.attributes.position,
            c0 = new THREE.Vector3(),
            vector = new THREE.Vector3();
          for (let i = 0; i < position.count; i++) {
            const t = Math.floor(i / 15) / 28,
              r = Math.max(0.02, Math.sin(Math.PI * (0.16 + 0.84 * t)) ** 0.6);
            curve.getPointAt(t, c0);
            vector.fromBufferAttribute(position, i).sub(c0);
            position.setXYZ(i, c0.x + vector.x * w * r, c0.y + vector.y * w * r, vector.z * d * r + z);
          }
          geo.computeVertexNormals();
          return geo;
        };
        const x = sx * headRadius * 0.5,
          y = headY + headRadius * 0.66;
        piece(tube(0.115, 0.06, 0), m, x, y, -0.17, 1.07);
        piece(tube(0.062, 0.03, 0.045), pink, x, y, -0.17);
      };
      ear(-1, false);
      ear(1, true);
      for (const sx of [-1, 1]) {
        ball(0.07, dark, sx * 0.15, headY + 0.05, headRadius * 0.93, 0.8, 1.2, 0.45);
        ball(
          0.024,
          new THREE.MeshBasicMaterial({ color: '#ffffff' }),
          sx * 0.15 - 0.02,
          headY + 0.095,
          headRadius * 0.97 + 0.012,
          1,
          1,
          1,
        );
        ball(
          0.06,
          toon('#FF9CC2', { transparent: true, opacity: 0.7 }),
          sx * 0.26,
          headY - 0.07,
          headRadius * 0.86,
          1,
          0.6,
          0.3,
        );
        ball(0.062, white, sx * 0.048, headY - 0.085, headRadius * 0.95, 1, 0.8, 0.55);
      }
      ball(0.04, pink, 0, headY - 0.035, headRadius * 1.03, 1.2, 0.8, 0.7);
      const teeth = piece(new THREE.BoxGeometry(0.06, 0.06, 0.02), white, 0, headY - 0.15, headRadius * 0.95);
      teeth.rotation.x = 0.15;
      ball(0.17, white, 0, 0.3, -0.66, 1, 1, 0.9, 1.1);
      if (child) {
        // between the ears and the eyes, leaning to the front so the ears never cover it
        child.rotation.x = 0.42 - Math.PI / 2;
        child.position.set(0, headY + headRadius * 0.95 * Math.cos(0.42) + 0.012, headRadius * Math.sin(0.42) + 0.006);
      }
    }
    if (style === 'robot') {
      // a robot pawn: a square head with a lit screen face, side aerials, and buttons on the chest
      const m = toon(col),
        metal = toon('#DCE3F0'),
        dark = toon('#1B2238'),
        glow = new THREE.MeshBasicMaterial({ color: '#6CF3FF' });
      if (head) head.visible = false;
      const shine = pawn.children.find(
        child =>
          child.isMesh &&
          child.geometry &&
          child.geometry.type === 'SphereGeometry' &&
          child.position.y > headY + 0.15 &&
          child.position.x < 0,
      );
      if (shine) shine.visible = false;
      const slab = (w, h, d, r) => {
        const shape = new THREE.Shape(),
          a = w / 2,
          b = h / 2;
        shape.moveTo(-a + r, -b);
        shape.lineTo(a - r, -b);
        shape.quadraticCurveTo(a, -b, a, -b + r);
        shape.lineTo(a, b - r);
        shape.quadraticCurveTo(a, b, a - r, b);
        shape.lineTo(-a + r, b);
        shape.quadraticCurveTo(-a, b, -a, b - r);
        shape.lineTo(-a, -b + r);
        shape.quadraticCurveTo(-a, -b, -a + r, -b);
        const e = Math.min(0.05, d * 0.3),
          geo = new THREE.ExtrudeGeometry(shape, {
            depth: d - 2 * e,
            bevelEnabled: true,
            bevelThickness: e,
            bevelSize: e,
            bevelOffset: -e,
            bevelSegments: 4,
            curveSegments: 8,
          });
        geo.translate(0, 0, -(d - 2 * e) / 2);
        return geo;
      };
      piece(slab(0.86, 0.7, 0.72, 0.16), m, 0, headY, 0, 1.06);
      piece(slab(0.68, 0.48, 0.08, 0.12), dark, 0, headY - 0.01, 0.35);
      for (const sx of [-1, 1]) {
        piece(slab(0.1, 0.17, 0.03, 0.045), glow, sx * 0.15, headY + 0.045, 0.4);
        const knob = piece(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 24), metal, sx * 0.465, headY, 0, 1.08);
        knob.rotation.z = Math.PI / 2;
        const rod = piece(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 10), metal, sx * 0.53, headY + 0.25, 0);
        rod.rotation.z = -sx * 0.16;
        piece(new THREE.SphereGeometry(0.066, 16, 12), toon('#FF5F8F'), sx * 0.56, headY + 0.46, 0, 1.12);
      }
      const smile = piece(new THREE.TorusGeometry(0.075, 0.016, 8, 20, Math.PI), glow, 0, headY - 0.09, 0.402);
      smile.rotation.z = Math.PI;
      for (const [x, c0] of [
        [-0.1, '#FFD23F'],
        [0.1, '#FF5F8F'],
      ]) {
        const b = piece(new THREE.SphereGeometry(0.066, 14, 10), toon(c0), x, 0.72, 0.33, 1.12);
        b.scale.z = 0.6;
      }
      if (child) child.position.y = headY + 0.35 + 0.012;
    }
  };

  /* Lavi Party dice face (256x256 canvas) */
  element.diceFace = function (ctx, v, style, col) {
    const digit = edge => {
      ctx.font = '170px Lilita, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 20;
      ctx.strokeStyle = edge;
      ctx.strokeText(v, 128, 140);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(v, 128, 140);
    };
    if (style === 'berry') {
      col = col || '#F0425A';
      const gradient = ctx.createRadialGradient(86, 70, 10, 128, 128, 190);
      gradient.addColorStop(0, shade(col, 0.28));
      gradient.addColorStop(0.5, col);
      gradient.addColorStop(1, shade(col, -0.3));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 256, 256);
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 5; i++) {
          const x = 30 + i * 49 + (j % 2 ? 24 : 0),
            y = 66 + j * 42;
          ctx.fillStyle = shade(col, -0.35);
          ctx.beginPath();
          ctx.ellipse(x, y + 2, 7.5, 10.5, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = '#FFE08A';
          ctx.beginPath();
          ctx.ellipse(x, y, 5, 8, 0, 0, 7);
          ctx.fill();
        }
      // leaves hang down from the top edge
      for (const [fill, k] of [
        ['#2E8B47', 1],
        ['#5CC96B', 0.78],
      ]) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (let i = 0; i < 6; i++) {
          const x = (i * 256) / 6;
          ctx.quadraticCurveTo(x + 4, 34 * k, x + 21, (i % 2 ? 58 : 46) * k);
          ctx.quadraticCurveTo(x + 39, 34 * k, x + 43, 12 * k);
        }
        ctx.lineTo(256, 0);
        ctx.fill();
      }
      digit(shade(col, -0.62));
      return true;
    }
    if (style === 'donut') {
      col = col || '#FF7AB0';
      ctx.fillStyle = '#E2A866';
      ctx.fillRect(0, 0, 256, 256);
      const wavy = (off, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const a = (i / 120) * Math.PI * 2,
            k = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))),
            r = (108 / Math.pow(k, 0.72)) * 0.98 + Math.sin(a * 11) * 5;
          ctx.lineTo(128 + Math.cos(a) * r, 128 + off + Math.sin(a) * r);
        }
        ctx.fill();
      };
      wavy(5, 'rgba(120,64,20,.45)');
      const gradient = ctx.createRadialGradient(86, 70, 10, 128, 128, 170);
      gradient.addColorStop(0, shade(col, 0.4));
      gradient.addColorStop(0.6, col);
      gradient.addColorStop(1, shade(col, -0.16));
      wavy(0, gradient);
      let s = 11;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const spots = [];
      for (let t = 0; t < 900 && spots.length < 30; t++) {
        const x = 28 + rnd() * 200,
          y = 28 + rnd() * 200;
        if (
          Math.hypot((x - 128) / 1.05, (y - 132) / 1.25) < 62 ||
          spots.some(spot => Math.hypot(spot[0] - x, spot[1] - y) < 25)
        )
          continue;
        spots.push([x, y]);
      }
      ctx.lineCap = 'round';
      spots.forEach(([x, y], i) => {
        const a = rnd() * 3.14,
          dx = Math.cos(a) * 7,
          dy = Math.sin(a) * 7;
        for (const [o, w, st] of [
          [2, 9, 'rgba(60,20,50,.28)'],
          [0, 8, SPRINKLES[i % 5]],
        ]) {
          ctx.strokeStyle = st;
          ctx.lineWidth = w;
          ctx.beginPath();
          ctx.moveTo(x - dx, y - dy + o);
          ctx.lineTo(x + dx, y + dy + o);
          ctx.stroke();
        }
      });
      digit(shade(col, -0.55));
      return true;
    }
    if (style === 'galaxy') {
      col = col || '#5B3FD9';
      const gradient = ctx.createRadialGradient(90, 80, 10, 128, 128, 190);
      gradient.addColorStop(0, shade(col, 0.05));
      gradient.addColorStop(0.55, shade(col, -0.55));
      gradient.addColorStop(1, shade(col, -0.82));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 256, 256);
      for (const [x, y, r, cc] of [
        [60, 190, 70, 'rgba(255,95,162,.35)'],
        [200, 60, 60, 'rgba(79,195,255,.3)'],
      ]) {
        const gradient = ctx.createRadialGradient(x, y, 2, x, y, r);
        gradient.addColorStop(0, cc);
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 256, 256);
      }
      let s = 7;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 60; i++) {
        ctx.globalAlpha = 0.4 + rnd() * 0.6;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, rnd() * 2.2 + 0.4, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFE680';
      starPath(ctx, 38, 40, 14);
      ctx.fill();
      starPath(ctx, 220, 214, 10);
      ctx.fill();
      ctx.font = '170px Lilita, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 18;
      ctx.strokeStyle = '#120B33';
      ctx.strokeText(v, 128, 140);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(v, 128, 140);
      return true;
    }
    return false;
  };

  /* Air Hockey mallet (top-down 2D table units; the player's face sits on top as HTML) */
  element.mallet = function (ctx, x, y, radius, col, style) {
    if (!style) return false;
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.beginPath();
    ctx.ellipse(x + 0.8, y + 1.4, radius, radius * 0.9, 0, 0, 7);
    ctx.fill();
    if (style === 'neon') {
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = radius * 1.4;
      ctx.fillStyle = '#141826';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 7);
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = radius * 0.2;
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.86, 0, 7);
      ctx.stroke();
      ctx.lineWidth = radius * 0.07;
      ctx.strokeStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.86, 0, 7);
      ctx.stroke();
      ctx.lineWidth = radius * 0.06;
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.58, 0, 7);
      ctx.stroke();
      ctx.globalAlpha = 1;
      return true;
    }
    if (style === 'swirl') {
      const gradient = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.35, radius * 0.1, x, y, radius);
      gradient.addColorStop(0, shade(col, 0.35));
      gradient.addColorStop(1, shade(col, -0.2));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 7);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.97, 0, 7);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      for (let k = 0; k < 6; k++) {
        const a0 = (k * Math.PI) / 3;
        ctx.beginPath();
        for (let i = 0; i <= 20; i++) {
          const t = i / 20,
            a = a0 + t * 1.6,
            r = radius * t;
          ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        for (let i = 20; i >= 0; i--) {
          const t = i / 20,
            a = a0 + 0.45 + t * 1.6,
            r = radius * t;
          ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.lineWidth = radius * 0.08;
      ctx.strokeStyle = shade(col, -0.35);
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.97, 0, 7);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath();
      ctx.ellipse(x - radius * 0.35, y - radius * 0.42, radius * 0.3, radius * 0.16, -0.6, 0, 7);
      ctx.fill();
      return true;
    }
    const disc = (r, fill, dy) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y + (dy || 0), r, 0, 7);
      ctx.fill();
    };
    if (style === 'flower') {
      const petals = (r, k, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (let i = 0; i <= 160; i++) {
          const a = (i / 160) * Math.PI * 2,
            q = r * (1 - k + k * Math.pow(Math.abs(Math.cos(a * 4)), 0.55));
          ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
        }
        ctx.fill();
      };
      petals(radius, 0.24, shade(col, -0.38));
      const gradient = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.35, radius * 0.1, x, y, radius);
      gradient.addColorStop(0, shade(col, 0.45));
      gradient.addColorStop(1, col);
      petals(radius * 0.91, 0.24, gradient);
      ctx.strokeStyle = shade(col, -0.22);
      ctx.lineWidth = radius * 0.05;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * radius * 0.5, y + Math.sin(a) * radius * 0.5);
        ctx.lineTo(x + Math.cos(a) * radius * 0.74, y + Math.sin(a) * radius * 0.74);
        ctx.stroke();
      }
      disc(radius * 0.5, '#D98A12');
      disc(radius * 0.45, '#FFC93C');
      return true;
    }
    if (style === 'donut') {
      disc(radius, '#A9692F');
      disc(radius * 0.95, '#E2A866');
      const gradient = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.35, radius * 0.1, x, y, radius);
      gradient.addColorStop(0, shade(col, 0.42));
      gradient.addColorStop(1, col);
      for (const [k, fill, dy] of [
        [0.86, 'rgba(120,64,20,.4)', radius * 0.04],
        [0.85, gradient, 0],
      ]) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const a = (i / 120) * Math.PI * 2,
            q = radius * (k + 0.035 * Math.sin(a * 9));
          ctx.lineTo(x + Math.cos(a) * q, y + dy + Math.sin(a) * q);
        }
        ctx.fill();
      }
      ctx.lineCap = 'round';
      ctx.lineWidth = radius * 0.085;
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4,
          q = radius * (i % 2 ? 0.7 : 0.52),
          b = i * 1.9,
          px = x + Math.cos(a) * q,
          py = y + Math.sin(a) * q;
        ctx.strokeStyle = SPRINKLES[i % 5];
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(b) * radius * 0.055, py - Math.sin(b) * radius * 0.055);
        ctx.lineTo(px + Math.cos(b) * radius * 0.055, py + Math.sin(b) * radius * 0.055);
        ctx.stroke();
      }
      disc(radius * 0.3, shade(col, -0.35));
      disc(radius * 0.26, '#8A5426');
      return true;
    }
    return false;
  };
  /*
   * items bought in the shop. The pick lives in the saved character's shop record, the same one the
   * 3D clothes use: shop.wear['g-'+game] = item id, shop.gcol[id] = {c: colour, h: grip colour
   * (putter)}.
   */
  element.IDS = {
    'gi-paw': ['corn', 'paw'],
    'gi-check': ['corn', 'check'],
    'gi-heart': ['corn', 'heart'],
    'gi-daisy': ['corn', 'daisy'],
    'gi-flame': ['dart', 'flame'],
    'gi-star': ['dart', 'star'],
    'gi-lovefly': ['dart', 'heart'],
    'gi-butterfly': ['dart', 'butterfly'],
    'gi-crown': ['pawn', 'crown'],
    'gi-cat': ['pawn', 'cat'],
    'gi-bunny': ['pawn', 'bunny'],
    'gi-robot': ['pawn', 'robot'],
    'gi-galaxy': ['dice', 'galaxy'],
    'gi-berry': ['dice', 'berry'],
    'gi-dondice': ['dice', 'donut'],
    'gi-neon': ['mallet', 'neon'],
    'gi-swirl': ['mallet', 'swirl'],
    'gi-flower': ['mallet', 'flower'],
    'gi-donut': ['mallet', 'donut'],
    'gi-putt': ['putt', 'blade'],
  };
  element.MOVES = {
    'gm-dance': 'victory_dance',
    'gm-jump': 'happy_jump',
    'gm-spin': 'spin',
    'gm-bow': 'bow',
    'gm-moon': 'moonwalk',
    'gm-flop': 'funny_flop',
    'gm-shrug': 'shrug',
    'gm-disco': 'disco',
    'gm-robot': 'robot',
    'gm-floss': 'floss',
    'gm-guitar': 'air_guitar',
    'gm-flex': 'flex',
    'gm-sprinkler': 'sprinkler',
    'gm-stars': 'star_jumps',
    'gm-run': 'running_man',
  };
  const hexOk = height => /^#[0-9A-Fa-f]{6}$/.test(height || '');
  element.pick = (ch, game) => {
    try {
      const c = ch && (ch.c3 && ch.c3.shop ? ch.c3 : ch),
        shop = (c && c.shop) || {},
        id = (shop.wear || {})['g-' + game],
        m = element.IDS[id];
      if (!m || m[0] !== game) return null;
      const k = (shop.gcol || {})[id] || {};
      return { id, st: m[1], c: hexOk(k.c) ? k.c : '', h: hexOk(k.h) ? k.h : '' };
    } catch (_) {
      return null;
    }
  };
  element.style = (ch, game) => {
    const p = element.pick(ch, game);
    return p ? p.st : element.style0(ch, game);
  };

  element.move = ch => {
    try {
      const c = ch && (ch.c3 && ch.c3.shop ? ch.c3 : ch),
        id = (((c && c.shop) || {}).wear || {})['g-win'];
      return element.MOVES[id] || '';
    } catch (_) {
      return '';
    }
  };

  /* one player's item in a TV game: style + colour. The picked colour is used unless another player in the game already
     shows that colour (then the player's own colour stays, so everyone can still tell whose is whose); keep = always own */
  element.forSeat = (state, s, game, own, colOf, keep) => {
    try {
      const ch = window.CH && CH.get && CH.get(s),
        p = ch && element.pick(ch, game);
      if (!p) return { st: '', col: own, c2: '' };
      let col = p.c || own;
      const P = (state && state.pub && (state.pub.P || state.pub.order)) || [];
      if (
        keep ||
        (Array.isArray(P) &&
          colOf &&
          P.some(o => o !== s && String(colOf(state, o) || '').toLowerCase() === col.toLowerCase()))
      )
        col = own;
      return { st: p.st, col, c2: p.h || '' };
    } catch (_) {
      return { st: '', col: own, c2: '' };
    }
  };

  /* Connect 4 discs from the shop: a class for the disc, its picture goes on top of the player's own colour */
  const DISCS = { 'gc-star': 'star', 'gc-heart': 'heart', 'gc-smile': 'smile', 'gc-swirl': 'swirl', 'gc-gold': 'gold' };
  const onDisc = {
    star: `<path d='M12 2l3 6.6 7.1.7-5.4 4.8 1.6 7L12 17.4 5.7 21.1l1.6-7L1.9 9.3 9 8.6z' fill='white'/>`,
    heart: `<path d='M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z' fill='white'/>`,
    smile: `<g fill='white'><circle cx='8.5' cy='9.5' r='1.8'/><circle cx='15.5' cy='9.5' r='1.8'/></g><path d='M7 14.5q5 5 10 0' stroke='white' stroke-width='2.2' fill='none' stroke-linecap='round'/>`,
    swirl: `<path d='M12.0 11.1L12.2 11.0L12.5 10.9L12.9 11.0L13.2 11.1L13.5 11.4L13.7 11.7L13.9 12.1L13.9 12.6L13.9 13.1L13.6 13.6L13.3 14.1L12.8 14.5L12.2 14.8L11.5 14.9L10.8 14.8L10.1 14.6L9.5 14.2L8.9 13.6L8.5 12.8L8.2 12.0L8.2 11.1L8.4 10.2L8.8 9.3L9.4 8.5L10.3 7.9L11.3 7.4L12.4 7.2L13.5 7.3L14.6 7.7L15.7 8.3L16.6 9.2L17.2 10.3L17.6 11.6L17.7 12.9L17.5 14.3L16.9 15.6L16.0 16.7L14.9 17.7L13.5 18.3L12.0 18.6L10.4 18.6L8.9 18.2L7.4 17.4L6.2 16.2L5.2 14.8L4.6 13.2L4.4 11.4L4.6 9.6L5.2 7.9L6.3 6.3L7.7 5.0L9.4 4.1L11.3 3.5L13.4 3.5L15.4 3.9L17.2 4.8L18.9 6.1L20.2 7.8L21.1 9.8L21.5 12.0' stroke='white' stroke-width='2.3' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`,
    gold: `<path d='M12 2l3 6.6 7.1.7-5.4 4.8 1.6 7L12 17.4 5.7 21.1l1.6-7L1.9 9.3 9 8.6z' fill='#FFF3B0' stroke='#9A6A00' stroke-width='.9' stroke-linejoin='round'/>`,
  };
  const discStyle = () => {
    const css = ['[class*="disc-"]::before{content:"";position:absolute;inset:0;border-radius:50%}'];
    for (const [look, art] of Object.entries(onDisc)) {
      const picture = encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' opacity='.92'>${art}</svg>`,
      );
      const ground = look === 'gold' ? ',radial-gradient(circle at 35% 30%,#fff3b0,#ffc93c 45%,#b07a00)' : '';
      css.push(
        `.disc-${look}::before{background:url("data:image/svg+xml,${picture}") center/62% no-repeat${ground}${ground && ';inset:9%'}}`,
      );
    }
    const style = document.createElement('style');
    style.id = 'shop-discs';
    style.textContent = css.join('\n');
    document.head.appendChild(style);
  };
  element.disc = seat => {
    try {
      const look = DISCS[(((window.CH.get(seat) || {}).shop || {}).wear || {})['g-c4']];
      if (!look) return '';
      if (!document.getElementById('shop-discs')) discStyle();
      return 'disc-' + look;
    } catch (_) {
      return '';
    }
  };

  /* shop pictures: 2D items drawn live, 3D items recoloured from two renders (W: colour parts grey, K: black), like items3d */
  const from = document.currentScript && document.currentScript.src;
  element.BASE = !/^http/.test(from || '')
    ? './items3d/r3/' // inside the phone app's own page
    : new URL(/\/games\/[^/]*$/.test(from) ? '../app2/items3d/r3/' : '../items3d/r3/', from).href; // big screen : a game on one phone
  const shopImages = new Map();
  const img = n => {
    if (!shopImages.has(n))
      shopImages.set(
        n,
        new Promise((ok, no) => {
          const image = new Image();
          image.onload = () => ok(image);
          image.onerror = () => {
            shopImages.delete(n);
            no(new Error('gngi: missing ' + n));
          };
          image.src = element.BASE + n;
        }),
      );
    return shopImages.get(n);
  };
  const toLinear = v => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    },
    fromLinear = v => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  const LINEAR_TABLE = new Float32Array(256);
  for (let i = 0; i < 256; i++) LINEAR_TABLE[i] = toLinear(i);
  const GL = [0xbc, 0xbc, 0xbb].map(toLinear);
  const rgb = c => {
    const n = parseInt(String(c).replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  element.tint = (id, col) => wk(id, [['W', col]]);
  async function wk(id, cols) {
    // cols: [[layer, colour],...]; layer image = id_<layer>.webp, base = id_K.webp
    const K = await img(id + '_K.webp'),
      Ls = await Promise.all(cols.map(([l]) => img(id + '_' + l + '.webp')));
    const imageWidth = K.naturalWidth,
      imageHeight = K.naturalHeight,
      canvas = document.createElement('canvas');
    canvas.width = imageWidth;
    canvas.height = imageHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(K, 0, 0);
    const imageData = ctx.getImageData(0, 0, imageWidth, imageHeight);
    const lds = Ls.map(L => {
      ctx.clearRect(0, 0, imageWidth, imageHeight);
      ctx.drawImage(L, 0, 0);
      return ctx.getImageData(0, 0, imageWidth, imageHeight).data;
    });
    const cs = cols.map(([, c]) => rgb(c).map((v, j) => LINEAR_TABLE[v] / GL[j])),
      pixelCount = imageData.data;
    for (let i = 0; i < pixelCount.length; i += 4) {
      if (!pixelCount[i + 3] && lds.every(L => !L[i + 3])) continue;
      let a = pixelCount[i + 3];
      for (const L of lds) a = Math.max(a, L[i + 3]);
      for (let j = 0; j < 3; j++) {
        const k = LINEAR_TABLE[pixelCount[i + j]];
        let r = k;
        lds.forEach((L, n) => {
          r += (LINEAR_TABLE[L[i + j]] - k) * cs[n][j];
        });
        pixelCount[i + j] = fromLinear(Math.max(0, Math.min(1, r)));
      }
      pixelCount[i + 3] = a;
    }
    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }
  element.card = async function (id, col, col2) {
    const m = element.IDS[id];
    if (!m) throw new Error('gngi: not an item ' + id);
    const [game, st] = m;
    if (element.CARDS && element.CARDS[game]) return element.CARDS[game](st, col, id);
    if (game === 'dart' || game === 'pawn') return wk(id, [['W', col]]);
    if (game === 'putt')
      return wk(id, [
        ['Wh', col],
        ['Wg', col2 || '#202228'],
      ]);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 288;
    const ctx = canvas.getContext('2d');
    if (game === 'corn') {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      element.bagPaint(canvas.getContext('2d'), 256, 256, col, st);
      ctx.save();
      ctx.translate(144, 150);
      ctx.rotate(-0.18);
      ctx.fillStyle = 'rgba(40,30,60,.25)';
      ctx.beginPath();
      ctx.roundRect(-96, -88, 196, 196, 46);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-100, -100, 200, 200, 44);
      ctx.clip();
      ctx.drawImage(canvas, -100, -100, 200, 200);
      const gradient = ctx.createRadialGradient(-30, -40, 20, 0, 0, 150);
      gradient.addColorStop(0, 'rgba(255,255,255,.22)');
      gradient.addColorStop(0.6, 'rgba(255,255,255,0)');
      gradient.addColorStop(1, 'rgba(0,0,0,.28)');
      ctx.fillStyle = gradient;
      ctx.fillRect(-100, -100, 200, 200);
      ctx.restore();
    }
    if (game === 'dice') {
      ctx.save();
      ctx.translate(144, 144);
      ctx.rotate(-0.12);
      ctx.beginPath();
      ctx.roundRect(-104, -104, 208, 208, 40);
      ctx.clip();
      ctx.drawImage(
        (() => {
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 256;
          element.diceFace(canvas.getContext('2d'), '6', st, col);
          return canvas;
        })(),
        -104,
        -104,
        208,
        208,
      );
      ctx.restore();
    }
    if (game === 'mallet') {
      ctx.save();
      ctx.scale(288 / 30, 288 / 30);
      element.mallet(ctx, 15, 14.6, 12, col, st);
      ctx.restore();
    }
    return canvas;
  };
  /* the shop's 3D picker uses items3d; route the new items here (same view/snapshot calls) */
  element.wrapI3 = function (model) {
    if (!model || model.hasRoomLight) return model;
    const itemCard = (id, options) =>
      element.card(id, options.col, options.col2 || (element.col2Of && element.col2Of(id)));
    const base = {};
    for (const k of Object.keys(model)) base[k] = model[k]; // a module namespace can't be extended: copy it
    return Object.assign(base, {
      hasRoomLight: 1,
      snapshot(id, o) {
        if (!element.IDS[id]) return model.snapshot ? model.snapshot(id, o) : Promise.reject(new Error('items3d off'));
        return itemCard(id, o).then(cv => {
          const size = o.size || 144,
            canvas = document.createElement('canvas');
          canvas.width = canvas.height = size;
          canvas.getContext('2d').drawImage(cv, 0, 0, size, size);
          return canvas.toDataURL('image/png');
        });
      },
      view(canvas, id, o) {
        if (!element.IDS[id]) {
          if (model.view) return model.view(canvas, id, o);
          throw new Error('items3d off');
        }
        let dead = 0,
          cur = Object.assign({}, o);
        const draw = () =>
          itemCard(id, cur)
            .then(src => {
              if (dead) return;
              const rect = canvas.getBoundingClientRect(),
                s = Math.round((rect.width || 240) * (window.devicePixelRatio || 1));
              canvas.width = canvas.height = s;
              canvas.getContext('2d').drawImage(src, 0, 0, s, s);
            })
            .catch(e => console.warn('gngi', e));
        draw();
        return {
          set(c, f, c2) {
            cur.col = c || cur.col;
            if (c2) cur.col2 = c2;
            draw();
          },
          dispose() {
            dead = 1;
          },
        };
      },
    });
  };
})();
