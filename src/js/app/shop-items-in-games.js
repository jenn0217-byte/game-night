/*
 * shop game items. Styles drawn in each game's own look, always in the player's colour so you can
 * still tell whose bag / dart / pawn / mallet it is. window.GameItems.style(seatChar, game) -> style id or
 * ''. G.STYLES lists the styles of each game: corn = Cornhole bags, dart = dart flights, pawn = Sorry!
 * pawns, dice = Lavi Party dice, mallet = Air Hockey mallets. Karts live in the kart sprite sets
 * (buggy, scooter, hotdog).
 */
(function () {
  const G = (window.GameItems = {});
  G.STYLES = {
    corn: ['paw', 'check', 'heart', 'daisy'],
    dart: ['flame', 'star', 'heart', 'butterfly'],
    pawn: ['crown', 'cat', 'bunny', 'robot'],
    dice: ['galaxy', 'berry', 'donut'],
    mallet: ['neon', 'swirl', 'flower', 'donut'],
    kart: ['buggy', 'scooter', 'hotdog'],
  };
  G.COLS = [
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

  G.style0 = (ch, game) => {
    try {
      const g = ch && (ch.c3 || ch).gi;
      const v = g && g[game];
      return v && G.STYLES[game] && G.STYLES[game].includes(v) ? v : '';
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
  G.shade = shade;
  const starP = (c, x, y, r, k) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        rr = i % 2 ? r * (k || 0.45) : r;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
  };
  const paw = (c, x, y, s, rot) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    c.beginPath();
    c.ellipse(0, s * 0.25, s * 0.5, s * 0.42, 0, 0, 7);
    c.fill();
    for (const [dx, dy, r] of [
      [-0.52, -0.32, 0.2],
      [-0.2, -0.62, 0.22],
      [0.2, -0.62, 0.22],
      [0.52, -0.32, 0.2],
    ]) {
      c.beginPath();
      c.ellipse(dx * s, dy * s, r * s, r * s * 1.2, dx * 0.4, 0, 7);
      c.fill();
    }
    c.restore();
  };

  const heart = (c, x, y, s, rot) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    c.beginPath();
    c.moveTo(0, s * 0.62);
    c.bezierCurveTo(-s * 0.95, -s * 0.02, -s * 0.6, -s * 0.72, 0, -s * 0.24);
    c.bezierCurveTo(s * 0.6, -s * 0.72, s * 0.95, -s * 0.02, 0, s * 0.62);
    c.closePath();
    c.fill();
    c.restore();
  };
  const daisy = (c, x, y, r, rot, petals, middle) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    c.fillStyle = petals;
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      c.beginPath();
      c.ellipse(0, -r * 0.62, r * 0.23, r * 0.4, 0, 0, 7);
      c.fill();
    }
    c.fillStyle = middle;
    c.beginPath();
    c.arc(0, 0, r * 0.3, 0, 7);
    c.fill();
    c.restore();
  };
  /* what is printed on a cloth: white, or pink on a cloth that is almost white itself */
  const print = (hex, alpha) => {
    const n = parseInt(String(hex).replace('#', ''), 16),
      light = Math.min((n >> 16) & 255, (n >> 8) & 255, n & 255) > 200;
    return light ? `rgba(255,122,176,${alpha})` : `rgba(255,255,255,${alpha})`;
  };
  const SPRINKLES = ['#FFFFFF', '#FFD23F', '#4FC3FF', '#7CE06A', '#FF7AB0'];

  /* Cornhole bag cloth (256x256 canvas) */
  G.bagPaint = function (c, w, h, col, style) {
    c.fillStyle = col;
    c.fillRect(0, 0, w, h);
    if (style === 'check') {
      const n = 8,
        s = w / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          if ((i + j) % 2) {
            c.fillStyle = 'rgba(255,255,255,.88)';
            c.fillRect(i * s, j * s, s, s);
          }
    }
    for (let i = 0; i < w; i += 4) {
      c.fillStyle = i % 8 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)';
      c.fillRect(i, 0, 2, h);
      c.fillRect(0, i, w, 2);
    } // canvas weave
    if (style === 'paw') {
      c.fillStyle = 'rgba(255,255,255,.9)';
      paw(c, w * 0.5, h * 0.52, 46, 0);
      c.fillStyle = 'rgba(255,255,255,.55)';
      for (const [x, y, r] of [
        [0.2, 0.2, -0.5],
        [0.8, 0.22, 0.5],
        [0.22, 0.8, 0.4],
        [0.8, 0.8, -0.4],
      ])
        paw(c, w * x, h * y, 20, r);
    }
    if (style === 'heart') {
      c.fillStyle = print(col, 0.92);
      heart(c, w * 0.5, h * 0.48, 100, 0);
      c.fillStyle = col;
      heart(c, w * 0.5, h * 0.475, 68, 0);
      c.fillStyle = print(col, 0.75);
      for (const [x, y, a] of [
        [0.2, 0.2, -0.35],
        [0.8, 0.2, 0.35],
        [0.2, 0.8, -0.2],
        [0.8, 0.8, 0.2],
      ])
        heart(c, w * x, h * y, 34, a);
    }
    if (style === 'daisy')
      for (const [x, y, r, a] of [
        [0.5, 0.5, 64, 0.2],
        [0.2, 0.21, 34, 0],
        [0.8, 0.2, 32, 0.3],
        [0.2, 0.8, 32, 0.4],
        [0.8, 0.8, 34, 0.1],
      ])
        daisy(c, w * x, h * y, r, a, print(col, 0.95), '#FFC93C');
    c.strokeStyle = style === 'check' ? shade(col, -0.35) : 'rgba(255,255,255,.75)';
    c.lineWidth = style === 'check' ? 10 : 5;
    c.setLineDash(style === 'check' ? [] : [12, 9]);
    c.strokeRect(14, 14, w - 28, h - 28);
    c.setLineDash([]);
    if (style === 'check') {
      c.fillStyle = col;
      c.beginPath();
      c.arc(w / 2, h / 2, 44, 0, 7);
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 6;
      c.stroke();
      c.fillStyle = '#fff';
      starP(c, w / 2, h / 2, 28);
      c.fill();
    }
  };

  /* bag materials: printed top + bottom, plain stitched sides in the bag colour (box groups: +x,-x,+y,-y,+z,-z) */
  G.bagMats = function (T, col, style, canvasTex) {
    const top = new T.MeshStandardMaterial({
      map: canvasTex(T, 256, 256, (c, w, h) => G.bagPaint(c, w, h, col, style)),
      roughness: 0.95,
    });
    const side = new T.MeshStandardMaterial({
      map: canvasTex(T, 256, 32, (c, w, h) => {
        c.fillStyle = col;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < w; i += 4) {
          c.fillStyle = i % 8 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)';
          c.fillRect(i, 0, 2, h);
        }
        c.fillStyle = shade(col, -0.3);
        c.fillRect(0, h * 0.42, w, h * 0.16);
        c.strokeStyle = 'rgba(255,255,255,.7)';
        c.lineWidth = 2;
        c.setLineDash([6, 5]);
        c.beginPath();
        c.moveTo(0, h * 0.5);
        c.lineTo(w, h * 0.5);
        c.stroke();
      }),
      roughness: 0.95,
    });
    return [side, side, top, top, side, side];
  };

  /* Dart flights: replace the 4 flat flights of a dart group */
  G.dartFlights = function (T, g, col, style) {
    if (!style) return;
    for (const ch of [...g.children])
      if (ch.isGroup && ch.children[0] && ch.children[0].geometry && ch.children[0].geometry.type === 'PlaneGeometry')
        g.remove(ch);
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    const c = cv.getContext('2d');
    let sh;
    if (style === 'flame') {
      const gr = c.createLinearGradient(0, 128, 0, 0);
      gr.addColorStop(0, '#FFE14A');
      gr.addColorStop(0.45, '#FF8A1F');
      gr.addColorStop(1, col);
      c.fillStyle = gr;
      c.fillRect(0, 0, 128, 128);
      sh = new T.Shape();
      sh.moveTo(0, 0);
      sh.bezierCurveTo(0.012, 0.004, 0.02, 0.01, 0.03, 0.022);
      sh.bezierCurveTo(0.026, 0.018, 0.022, 0.017, 0.021, 0.02);
      sh.bezierCurveTo(0.024, 0.026, 0.028, 0.03, 0.036, 0.036);
      sh.bezierCurveTo(0.02, 0.032, 0.01, 0.026, 0.006, 0.02);
      sh.lineTo(0, 0.02);
      sh.lineTo(0, 0);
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
      const draw = q => {
        q.moveTo(OUTLINE[0][4], OUTLINE[0][5]);
        for (const b of OUTLINE.slice(1)) q.bezierCurveTo(...b);
      };
      sh = new T.Shape();
      draw(sh);
      const pts = sh.getPoints(12),
        x0 = Math.min(...pts.map(q => q.x)),
        x1 = Math.max(...pts.map(q => q.x)),
        y1 = Math.max(...pts.map(q => q.y));
      c.fillStyle = col;
      c.fillRect(0, 0, 128, 128);
      c.save();
      c.setTransform(128 / (x1 - x0), 0, 0, -128 / y1, (-128 * x0) / (x1 - x0), 128);
      if (style === 'butterfly') {
        c.fillStyle = 'rgba(255,255,255,.88)';
        for (const [x, y, rx, ry, a] of [
          [0.006, 0.022, 0.0055, 0.0095, 0.25],
          [0.03, 0.0115, 0.0052, 0.0052, 0],
        ]) {
          c.beginPath();
          c.ellipse(x, y, rx, ry, a, 0, 7);
          c.fill();
        }
      } else {
        c.fillStyle = 'rgba(255,255,255,.75)';
        c.beginPath();
        c.ellipse(-0.0065, 0.0285, 0.0032, 0.0048, -0.5, 0, 7);
        c.fill();
      }
      c.beginPath();
      draw(c);
      c.strokeStyle = style === 'butterfly' ? '#2a1a33' : '#ffffff';
      c.lineWidth = 0.0045;
      c.lineJoin = 'round';
      c.stroke();
      c.restore();
    } else {
      c.fillStyle = col;
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = '#fff';
      starP(c, 64, 64, 30);
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 10;
      c.strokeRect(5, 5, 118, 118);
      sh = new T.Shape();
      sh.moveTo(0, 0);
      sh.lineTo(0.012, 0);
      sh.quadraticCurveTo(0.03, 0.008, 0.034, 0.022);
      sh.lineTo(0, 0.024);
      sh.lineTo(0, 0);
    }
    const tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    const geo = new T.ShapeGeometry(sh, 12);
    geo.scale(1.25, 1.25, 1);
    const p = geo.attributes.position,
      uv = geo.attributes.uv,
      bb = (geo.computeBoundingBox(), geo.boundingBox);
    for (let i = 0; i < p.count; i++)
      uv.setXY(
        i,
        (p.getX(i) - bb.min.x) / (bb.max.x - bb.min.x || 1),
        (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y || 1),
      );
    const m = new T.MeshStandardMaterial({
      map: tx,
      roughness: 0.45,
      side: T.DoubleSide,
      emissive: '#ffffff',
      emissiveMap: tx,
      emissiveIntensity: 0.35,
    });
    for (let i = 0; i < 4; i++) {
      const f = new T.Mesh(geo, m);
      f.rotation.set(0, -Math.PI / 2, 0);
      f.position.set(0, 0, 0.082);
      const w = new T.Group();
      w.rotation.z = (i * Math.PI) / 2 + Math.PI / 4;
      w.add(f);
      g.add(w);
    }
    g.userData.m2 = m;
  };

  /*
   * Sorry! pawns (pawn units: body lathe x1.45, head centre y = 1.566, r =.39; number disc on top at
   * y 1.966). Each style is a whole sculpted piece in the toon + outline look of the board, not
   * stuck-on bits.
   */
  G.pawnDeco = function (T, g, col, style, toon, outl) {
    if (!style) return;
    const HY = 1.45 * 1.08,
      HR = 0.27 * 1.45,
      ink = '#2a1a33';
    const head = g.children.find(
      o => o.isMesh && o.geometry && o.geometry.type === 'SphereGeometry' && Math.abs(o.position.y - HY) < 0.01,
    );
    const nd = g.children.find(o => o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry');
    if (style === 'crown') {
      // a royal pawn: a solid gold crown sits snugly on the head, velvet cap in your colour, number on the cap
      const gold = toon('#FFC93C'),
        cr = new T.Group();
      const prof = [
        [HR * 0.74, 0],
        [HR * 0.9, 0.02],
        [HR * 0.93, 0.2],
        [HR * 0.82, 0.22],
        [HR * 0.7, 0.04],
      ].map(([x, y]) => new T.Vector2(x, y));
      const band = new T.Mesh(new T.LatheGeometry(prof, 40), gold);
      outl(band, 1.05);
      cr.add(band);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const sh = new T.Shape();
        sh.moveTo(-0.11, 0);
        sh.quadraticCurveTo(-0.05, 0.1, 0, 0.2);
        sh.quadraticCurveTo(0.05, 0.1, 0.11, 0);
        sh.lineTo(-0.11, 0);
        const pt = new T.Mesh(
          new T.ExtrudeGeometry(sh, {
            depth: 0.045,
            bevelEnabled: true,
            bevelThickness: 0.015,
            bevelSize: 0.015,
            bevelSegments: 2,
          }),
          gold,
        );
        pt.position.set(Math.cos(a) * HR * 0.86, 0.2, Math.sin(a) * HR * 0.86);
        pt.rotation.y = -a + Math.PI / 2;
        pt.geometry.translate(0, 0, -0.022);
        outl(pt, 1.08);
        cr.add(pt);
        const ball = new T.Mesh(new T.SphereGeometry(0.04, 12, 10), gold);
        ball.position.set(Math.cos(a) * HR * 0.86, 0.42, Math.sin(a) * HR * 0.86);
        outl(ball, 1.15);
        cr.add(ball);
        const gem = new T.Mesh(new T.SphereGeometry(0.045, 12, 10), toon(['#FF5FA2', '#4FC3FF', '#7CE06A'][i % 3]));
        gem.scale.set(1, 1, 0.6);
        gem.position.set(Math.cos(a + Math.PI / 6) * HR * 0.935, 0.11, Math.sin(a + Math.PI / 6) * HR * 0.935);
        gem.lookAt(gem.position.clone().multiplyScalar(2).setY(0.11));
        cr.add(gem);
      }
      const cap = new T.Mesh(
        new T.SphereGeometry(HR * 0.78, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        toon(shade(col, -0.15)),
      );
      cap.scale.y = 0.55;
      cap.position.y = 0.16;
      cr.add(cap);
      cr.position.y = HY + HR * 0.45;
      g.add(cr);
      if (nd) nd.position.y = HY + HR * 0.45 + 0.16 + HR * 0.78 * 0.55 + 0.012;
    }
    if (style === 'cat') {
      // a kitty pawn: round cat head with ears, face, and a tail curled around the base
      const m = toon(col),
        pink = toon('#FF9CC2'),
        dark = toon(ink);
      if (head) head.scale.set(1.45 * 1.08, 1.45 * 0.96, 1.45);
      for (const sx of [-1, 1]) {
        const eg = new T.ConeGeometry(0.18, 0.34, 16);
        eg.scale(1, 1, 0.55);
        const e = new T.Mesh(eg, m);
        e.position.set(sx * HR * 0.62, HY + HR * 0.78, -0.02);
        e.rotation.z = -sx * 0.38;
        outl(e, 1.1);
        g.add(e);
        const ei = new T.Mesh(eg, pink);
        ei.scale.setScalar(0.62);
        ei.position.set(sx * HR * 0.6, HY + HR * 0.74, 0.045);
        ei.rotation.z = -sx * 0.38;
        g.add(ei);
        const eye = new T.Mesh(new T.SphereGeometry(0.07, 14, 12), dark);
        eye.scale.set(0.8, 1.15, 0.45);
        eye.position.set(sx * 0.15, HY + 0.04, HR * 0.93);
        g.add(eye);
        const sh = new T.Mesh(new T.SphereGeometry(0.024, 8, 8), new T.MeshBasicMaterial({ color: '#ffffff' }));
        sh.position.set(sx * 0.15 - 0.02, HY + 0.08, HR * 0.97 + 0.012);
        g.add(sh);
        const ck = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), toon('#FF9CC2', { transparent: true, opacity: 0.7 }));
        ck.scale.set(1, 0.6, 0.3);
        ck.position.set(sx * 0.25, HY - 0.07, HR * 0.86);
        g.add(ck);
      }
      const nose = new T.Mesh(new T.SphereGeometry(0.04, 12, 10), pink);
      nose.scale.set(1.2, 0.8, 0.7);
      nose.position.set(0, HY - 0.04, HR * 1.0);
      g.add(nose);
      const mo = new T.Mesh(new T.TorusGeometry(0.035, 0.009, 6, 16, Math.PI), dark);
      mo.rotation.z = Math.PI;
      for (const sx of [-1, 1]) {
        const q = mo.clone();
        q.position.set(sx * 0.035, HY - 0.08, HR * 0.985);
        g.add(q);
      }
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16,
          a = -Math.PI * 0.15 + t * Math.PI * 1.25;
        pts.push(new T.Vector3(Math.cos(a) * 0.66, 0.08 + t * t * 0.55, Math.sin(a) * 0.66));
      }
      const tail = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.07, 12), m);
      outl(tail, 1.08);
      g.add(tail);
      const tip = new T.Mesh(new T.SphereGeometry(0.075, 14, 12), toon('#ffffff'));
      tip.position.copy(pts[16]);
      outl(tip, 1.1);
      g.add(tip);
      if (nd) nd.position.y = HY + HR * 0.96 + 0.012;
    }
    const piece = (geometry, material, x, y, z, edge) => {
      const part = new T.Mesh(geometry, material);
      part.position.set(x, y, z);
      if (edge) outl(part, edge);
      g.add(part);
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
        const b = piece(new T.SphereGeometry(r, 20, 16), mat, x, y, z, edge);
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
        const curve = new T.CatmullRomCurve3(path.map(([x, y]) => new T.Vector3(sx * x, y, 0)));
        const tube = (w, d, z) => {
          const geo = new T.TubeGeometry(curve, 28, 1, 14),
            p = geo.attributes.position,
            c0 = new T.Vector3(),
            v = new T.Vector3();
          for (let i = 0; i < p.count; i++) {
            const t = Math.floor(i / 15) / 28,
              r = Math.max(0.02, Math.sin(Math.PI * (0.16 + 0.84 * t)) ** 0.6);
            curve.getPointAt(t, c0);
            v.fromBufferAttribute(p, i).sub(c0);
            p.setXYZ(i, c0.x + v.x * w * r, c0.y + v.y * w * r, v.z * d * r + z);
          }
          geo.computeVertexNormals();
          return geo;
        };
        const x = sx * HR * 0.5,
          y = HY + HR * 0.66;
        piece(tube(0.115, 0.06, 0), m, x, y, -0.17, 1.07);
        piece(tube(0.062, 0.03, 0.045), pink, x, y, -0.17);
      };
      ear(-1, false);
      ear(1, true);
      for (const sx of [-1, 1]) {
        ball(0.07, dark, sx * 0.15, HY + 0.05, HR * 0.93, 0.8, 1.2, 0.45);
        ball(
          0.024,
          new T.MeshBasicMaterial({ color: '#ffffff' }),
          sx * 0.15 - 0.02,
          HY + 0.095,
          HR * 0.97 + 0.012,
          1,
          1,
          1,
        );
        ball(0.06, toon('#FF9CC2', { transparent: true, opacity: 0.7 }), sx * 0.26, HY - 0.07, HR * 0.86, 1, 0.6, 0.3);
        ball(0.062, white, sx * 0.048, HY - 0.085, HR * 0.95, 1, 0.8, 0.55);
      }
      ball(0.04, pink, 0, HY - 0.035, HR * 1.03, 1.2, 0.8, 0.7);
      const teeth = piece(new T.BoxGeometry(0.06, 0.06, 0.02), white, 0, HY - 0.15, HR * 0.95);
      teeth.rotation.x = 0.15;
      ball(0.17, white, 0, 0.3, -0.66, 1, 1, 0.9, 1.1);
      if (nd) {
        // between the ears and the eyes, leaning to the front so the ears never cover it
        nd.rotation.x = 0.42 - Math.PI / 2;
        nd.position.set(0, HY + HR * 0.95 * Math.cos(0.42) + 0.012, HR * Math.sin(0.42) + 0.006);
      }
    }
    if (style === 'robot') {
      // a robot pawn: a square head with a lit screen face, side aerials, and buttons on the chest
      const m = toon(col),
        metal = toon('#DCE3F0'),
        dark = toon('#1B2238'),
        glow = new T.MeshBasicMaterial({ color: '#6CF3FF' });
      if (head) head.visible = false;
      const shine = g.children.find(
        o =>
          o.isMesh &&
          o.geometry &&
          o.geometry.type === 'SphereGeometry' &&
          o.position.y > HY + 0.15 &&
          o.position.x < 0,
      );
      if (shine) shine.visible = false;
      const slab = (w, h, d, r) => {
        const q = new T.Shape(),
          a = w / 2,
          b = h / 2;
        q.moveTo(-a + r, -b);
        q.lineTo(a - r, -b);
        q.quadraticCurveTo(a, -b, a, -b + r);
        q.lineTo(a, b - r);
        q.quadraticCurveTo(a, b, a - r, b);
        q.lineTo(-a + r, b);
        q.quadraticCurveTo(-a, b, -a, b - r);
        q.lineTo(-a, -b + r);
        q.quadraticCurveTo(-a, -b, -a + r, -b);
        const e = Math.min(0.05, d * 0.3),
          geo = new T.ExtrudeGeometry(q, {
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
      piece(slab(0.86, 0.7, 0.72, 0.16), m, 0, HY, 0, 1.06);
      piece(slab(0.68, 0.48, 0.08, 0.12), dark, 0, HY - 0.01, 0.35);
      for (const sx of [-1, 1]) {
        piece(slab(0.1, 0.17, 0.03, 0.045), glow, sx * 0.15, HY + 0.045, 0.4);
        const knob = piece(new T.CylinderGeometry(0.13, 0.13, 0.09, 24), metal, sx * 0.465, HY, 0, 1.08);
        knob.rotation.z = Math.PI / 2;
        const rod = piece(new T.CylinderGeometry(0.02, 0.02, 0.36, 10), metal, sx * 0.53, HY + 0.25, 0);
        rod.rotation.z = -sx * 0.16;
        piece(new T.SphereGeometry(0.066, 16, 12), toon('#FF5F8F'), sx * 0.56, HY + 0.46, 0, 1.12);
      }
      const smile = piece(new T.TorusGeometry(0.075, 0.016, 8, 20, Math.PI), glow, 0, HY - 0.09, 0.402);
      smile.rotation.z = Math.PI;
      for (const [x, c0] of [
        [-0.1, '#FFD23F'],
        [0.1, '#FF5F8F'],
      ]) {
        const b = piece(new T.SphereGeometry(0.066, 14, 10), toon(c0), x, 0.72, 0.33, 1.12);
        b.scale.z = 0.6;
      }
      if (nd) nd.position.y = HY + 0.35 + 0.012;
    }
  };

  /* Lavi Party dice face (256x256 canvas) */
  G.diceFace = function (c, v, style, col) {
    const digit = edge => {
      c.font = '170px Lilita, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = 20;
      c.strokeStyle = edge;
      c.strokeText(v, 128, 140);
      c.fillStyle = '#ffffff';
      c.fillText(v, 128, 140);
    };
    if (style === 'berry') {
      col = col || '#F0425A';
      const gr = c.createRadialGradient(86, 70, 10, 128, 128, 190);
      gr.addColorStop(0, shade(col, 0.28));
      gr.addColorStop(0.5, col);
      gr.addColorStop(1, shade(col, -0.3));
      c.fillStyle = gr;
      c.fillRect(0, 0, 256, 256);
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 5; i++) {
          const x = 30 + i * 49 + (j % 2 ? 24 : 0),
            y = 66 + j * 42;
          c.fillStyle = shade(col, -0.35);
          c.beginPath();
          c.ellipse(x, y + 2, 7.5, 10.5, 0, 0, 7);
          c.fill();
          c.fillStyle = '#FFE08A';
          c.beginPath();
          c.ellipse(x, y, 5, 8, 0, 0, 7);
          c.fill();
        }
      // leaves hang down from the top edge
      for (const [fill, k] of [
        ['#2E8B47', 1],
        ['#5CC96B', 0.78],
      ]) {
        c.fillStyle = fill;
        c.beginPath();
        c.moveTo(0, 0);
        for (let i = 0; i < 6; i++) {
          const x = (i * 256) / 6;
          c.quadraticCurveTo(x + 4, 34 * k, x + 21, (i % 2 ? 58 : 46) * k);
          c.quadraticCurveTo(x + 39, 34 * k, x + 43, 12 * k);
        }
        c.lineTo(256, 0);
        c.fill();
      }
      digit(shade(col, -0.62));
      return true;
    }
    if (style === 'donut') {
      col = col || '#FF7AB0';
      c.fillStyle = '#E2A866';
      c.fillRect(0, 0, 256, 256);
      const wavy = (off, fill) => {
        c.fillStyle = fill;
        c.beginPath();
        for (let i = 0; i <= 120; i++) {
          const a = (i / 120) * Math.PI * 2,
            k = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))),
            r = (108 / Math.pow(k, 0.72)) * 0.98 + Math.sin(a * 11) * 5;
          c.lineTo(128 + Math.cos(a) * r, 128 + off + Math.sin(a) * r);
        }
        c.fill();
      };
      wavy(5, 'rgba(120,64,20,.45)');
      const gr = c.createRadialGradient(86, 70, 10, 128, 128, 170);
      gr.addColorStop(0, shade(col, 0.4));
      gr.addColorStop(0.6, col);
      gr.addColorStop(1, shade(col, -0.16));
      wavy(0, gr);
      let s = 11;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const spots = [];
      for (let t = 0; t < 900 && spots.length < 30; t++) {
        const x = 28 + rnd() * 200,
          y = 28 + rnd() * 200;
        if (Math.hypot((x - 128) / 1.05, (y - 132) / 1.25) < 62 || spots.some(q => Math.hypot(q[0] - x, q[1] - y) < 25))
          continue;
        spots.push([x, y]);
      }
      c.lineCap = 'round';
      spots.forEach(([x, y], i) => {
        const a = rnd() * 3.14,
          dx = Math.cos(a) * 7,
          dy = Math.sin(a) * 7;
        for (const [o, w, st] of [
          [2, 9, 'rgba(60,20,50,.28)'],
          [0, 8, SPRINKLES[i % 5]],
        ]) {
          c.strokeStyle = st;
          c.lineWidth = w;
          c.beginPath();
          c.moveTo(x - dx, y - dy + o);
          c.lineTo(x + dx, y + dy + o);
          c.stroke();
        }
      });
      digit(shade(col, -0.55));
      return true;
    }
    if (style === 'galaxy') {
      col = col || '#5B3FD9';
      const gr = c.createRadialGradient(90, 80, 10, 128, 128, 190);
      gr.addColorStop(0, shade(col, 0.05));
      gr.addColorStop(0.55, shade(col, -0.55));
      gr.addColorStop(1, shade(col, -0.82));
      c.fillStyle = gr;
      c.fillRect(0, 0, 256, 256);
      for (const [x, y, r, cc] of [
        [60, 190, 70, 'rgba(255,95,162,.35)'],
        [200, 60, 60, 'rgba(79,195,255,.3)'],
      ]) {
        const n = c.createRadialGradient(x, y, 2, x, y, r);
        n.addColorStop(0, cc);
        n.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = n;
        c.fillRect(0, 0, 256, 256);
      }
      let s = 7;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      c.fillStyle = '#fff';
      for (let i = 0; i < 60; i++) {
        c.globalAlpha = 0.4 + rnd() * 0.6;
        c.beginPath();
        c.arc(rnd() * 256, rnd() * 256, rnd() * 2.2 + 0.4, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      c.fillStyle = '#FFE680';
      starP(c, 38, 40, 14);
      c.fill();
      starP(c, 220, 214, 10);
      c.fill();
      c.font = '170px Lilita, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 18;
      c.strokeStyle = '#120B33';
      c.strokeText(v, 128, 140);
      c.fillStyle = '#ffffff';
      c.fillText(v, 128, 140);
      return true;
    }
    return false;
  };

  /* Air Hockey mallet (top-down 2D table units; the player's face sits on top as HTML) */
  G.mallet = function (c, x, y, R, col, style) {
    if (!style) return false;
    c.fillStyle = 'rgba(0,0,0,.22)';
    c.beginPath();
    c.ellipse(x + 0.8, y + 1.4, R, R * 0.9, 0, 0, 7);
    c.fill();
    if (style === 'neon') {
      c.save();
      c.shadowColor = col;
      c.shadowBlur = R * 1.4;
      c.fillStyle = '#141826';
      c.beginPath();
      c.arc(x, y, R, 0, 7);
      c.fill();
      c.restore();
      c.lineWidth = R * 0.2;
      c.strokeStyle = col;
      c.beginPath();
      c.arc(x, y, R * 0.86, 0, 7);
      c.stroke();
      c.lineWidth = R * 0.07;
      c.strokeStyle = 'rgba(255,255,255,.85)';
      c.beginPath();
      c.arc(x, y, R * 0.86, 0, 7);
      c.stroke();
      c.lineWidth = R * 0.06;
      c.strokeStyle = col;
      c.globalAlpha = 0.7;
      c.beginPath();
      c.arc(x, y, R * 0.58, 0, 7);
      c.stroke();
      c.globalAlpha = 1;
      return true;
    }
    if (style === 'swirl') {
      const g = c.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R);
      g.addColorStop(0, shade(col, 0.35));
      g.addColorStop(1, shade(col, -0.2));
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, R, 0, 7);
      c.fill();
      c.save();
      c.beginPath();
      c.arc(x, y, R * 0.97, 0, 7);
      c.clip();
      c.fillStyle = 'rgba(255,255,255,.92)';
      for (let k = 0; k < 6; k++) {
        const a0 = (k * Math.PI) / 3;
        c.beginPath();
        for (let i = 0; i <= 20; i++) {
          const t = i / 20,
            a = a0 + t * 1.6,
            r = R * t;
          c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        for (let i = 20; i >= 0; i--) {
          const t = i / 20,
            a = a0 + 0.45 + t * 1.6,
            r = R * t;
          c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        c.closePath();
        c.fill();
      }
      c.restore();
      c.lineWidth = R * 0.08;
      c.strokeStyle = shade(col, -0.35);
      c.beginPath();
      c.arc(x, y, R * 0.97, 0, 7);
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.beginPath();
      c.ellipse(x - R * 0.35, y - R * 0.42, R * 0.3, R * 0.16, -0.6, 0, 7);
      c.fill();
      return true;
    }
    const disc = (r, fill, dy) => {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y + (dy || 0), r, 0, 7);
      c.fill();
    };
    if (style === 'flower') {
      const petals = (r, k, fill) => {
        c.fillStyle = fill;
        c.beginPath();
        for (let i = 0; i <= 160; i++) {
          const a = (i / 160) * Math.PI * 2,
            q = r * (1 - k + k * Math.pow(Math.abs(Math.cos(a * 4)), 0.55));
          c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
        }
        c.fill();
      };
      petals(R, 0.24, shade(col, -0.38));
      const gr = c.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R);
      gr.addColorStop(0, shade(col, 0.45));
      gr.addColorStop(1, col);
      petals(R * 0.91, 0.24, gr);
      c.strokeStyle = shade(col, -0.22);
      c.lineWidth = R * 0.05;
      c.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5);
        c.lineTo(x + Math.cos(a) * R * 0.74, y + Math.sin(a) * R * 0.74);
        c.stroke();
      }
      disc(R * 0.5, '#D98A12');
      disc(R * 0.45, '#FFC93C');
      return true;
    }
    if (style === 'donut') {
      disc(R, '#A9692F');
      disc(R * 0.95, '#E2A866');
      const gr = c.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R);
      gr.addColorStop(0, shade(col, 0.42));
      gr.addColorStop(1, col);
      for (const [k, fill, dy] of [
        [0.86, 'rgba(120,64,20,.4)', R * 0.04],
        [0.85, gr, 0],
      ]) {
        c.fillStyle = fill;
        c.beginPath();
        for (let i = 0; i <= 120; i++) {
          const a = (i / 120) * Math.PI * 2,
            q = R * (k + 0.035 * Math.sin(a * 9));
          c.lineTo(x + Math.cos(a) * q, y + dy + Math.sin(a) * q);
        }
        c.fill();
      }
      c.lineCap = 'round';
      c.lineWidth = R * 0.085;
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4,
          q = R * (i % 2 ? 0.7 : 0.52),
          b = i * 1.9,
          px = x + Math.cos(a) * q,
          py = y + Math.sin(a) * q;
        c.strokeStyle = SPRINKLES[i % 5];
        c.beginPath();
        c.moveTo(px - Math.cos(b) * R * 0.055, py - Math.sin(b) * R * 0.055);
        c.lineTo(px + Math.cos(b) * R * 0.055, py + Math.sin(b) * R * 0.055);
        c.stroke();
      }
      disc(R * 0.3, shade(col, -0.35));
      disc(R * 0.26, '#8A5426');
      return true;
    }
    return false;
  };
  /*
   * items bought in the shop. The pick lives in the saved character's shop record, the same one the
   * 3D clothes use: shop.wear['g-'+game] = item id, shop.gcol[id] = {c: colour, h: grip colour
   * (putter)}.
   */
  G.IDS = {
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
  G.MOVES = {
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
  const hexOk = c => /^#[0-9A-Fa-f]{6}$/.test(c || '');
  G.pick = (ch, game) => {
    try {
      const c = ch && (ch.c3 && ch.c3.shop ? ch.c3 : ch),
        s = (c && c.shop) || {},
        id = (s.wear || {})['g-' + game],
        m = G.IDS[id];
      if (!m || m[0] !== game) return null;
      const k = (s.gcol || {})[id] || {};
      return { id, st: m[1], c: hexOk(k.c) ? k.c : '', h: hexOk(k.h) ? k.h : '' };
    } catch (_) {
      return null;
    }
  };
  G.style = (ch, game) => {
    const p = G.pick(ch, game);
    return p ? p.st : G.style0(ch, game);
  };

  G.move = ch => {
    try {
      const c = ch && (ch.c3 && ch.c3.shop ? ch.c3 : ch),
        id = (((c && c.shop) || {}).wear || {})['g-win'];
      return G.MOVES[id] || '';
    } catch (_) {
      return '';
    }
  };

  /* one player's item in a TV game: style + colour. The picked colour is used unless another player in the game already
     shows that colour (then the player's own colour stays, so everyone can still tell whose is whose); keep = always own */
  G.forSeat = (S, s, game, own, colOf, keep) => {
    try {
      const ch = window.CH && CH.get && CH.get(s),
        p = ch && G.pick(ch, game);
      if (!p) return { st: '', col: own, c2: '' };
      let col = p.c || own;
      const P = (S && S.pub && (S.pub.P || S.pub.order)) || [];
      if (
        keep ||
        (Array.isArray(P) &&
          colOf &&
          P.some(o => o !== s && String(colOf(S, o) || '').toLowerCase() === col.toLowerCase()))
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
  };
  const discStyle = () => {
    const css = [
      '[class*="disc-"]::before{content:"";position:absolute;inset:0;border-radius:50%}',
      '.disc-swirl::before{background:repeating-conic-gradient(rgba(255,255,255,.5) 0 30deg,transparent 30deg 60deg);-webkit-mask:radial-gradient(#000 60%,transparent 62%);mask:radial-gradient(#000 60%,transparent 62%)}',
      '.disc-gold::before{inset:13%;background:radial-gradient(circle at 35% 30%,#fff3b0,#ffc93c 45%,#b07a00)}',
    ];
    for (const [look, art] of Object.entries(onDisc)) {
      const picture = encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' opacity='.92'>${art}</svg>`,
      );
      css.push(`.disc-${look}::before{background:url("data:image/svg+xml,${picture}") center/62% no-repeat}`);
    }
    const style = document.createElement('style');
    style.id = 'shop-discs';
    style.textContent = css.join('\n');
    document.head.appendChild(style);
  };
  G.disc = seat => {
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
  G.BASE = './items3d/r3/';
  const IMG = new Map();
  const img = n => {
    if (!IMG.has(n))
      IMG.set(
        n,
        new Promise((ok, no) => {
          const im = new Image();
          im.onload = () => ok(im);
          im.onerror = () => {
            IMG.delete(n);
            no(new Error('gngi: missing ' + n));
          };
          im.src = G.BASE + n;
        }),
      );
    return IMG.get(n);
  };
  const S2L = v => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    },
    L2S = v => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  const LUT = new Float32Array(256);
  for (let i = 0; i < 256; i++) LUT[i] = S2L(i);
  const GL = [0xbc, 0xbc, 0xbb].map(S2L);
  const rgb = c => {
    const n = parseInt(String(c).replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  async function wk(id, cols) {
    // cols: [[layer, colour],...]; layer image = id_<layer>.webp, base = id_K.webp
    const K = await img(id + '_K.webp'),
      Ls = await Promise.all(cols.map(([l]) => img(id + '_' + l + '.webp')));
    const w = K.naturalWidth,
      h = K.naturalHeight,
      cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const x = cv.getContext('2d', { willReadFrequently: true });
    x.drawImage(K, 0, 0);
    const kd = x.getImageData(0, 0, w, h);
    const lds = Ls.map(L => {
      x.clearRect(0, 0, w, h);
      x.drawImage(L, 0, 0);
      return x.getImageData(0, 0, w, h).data;
    });
    const cs = cols.map(([, c]) => rgb(c).map((v, j) => LUT[v] / GL[j])),
      D = kd.data;
    for (let i = 0; i < D.length; i += 4) {
      if (!D[i + 3] && lds.every(L => !L[i + 3])) continue;
      let a = D[i + 3];
      for (const L of lds) a = Math.max(a, L[i + 3]);
      for (let j = 0; j < 3; j++) {
        const k = LUT[D[i + j]];
        let r = k;
        lds.forEach((L, n) => {
          r += (LUT[L[i + j]] - k) * cs[n][j];
        });
        D[i + j] = L2S(Math.max(0, Math.min(1, r)));
      }
      D[i + 3] = a;
    }
    x.putImageData(kd, 0, 0);
    return cv;
  }
  G.card = async function (id, col, col2) {
    const m = G.IDS[id];
    if (!m) throw new Error('gngi: not an item ' + id);
    const [game, st] = m;
    if (game === 'dart' || game === 'pawn') return wk(id, [['W', col]]);
    if (game === 'putt')
      return wk(id, [
        ['Wh', col],
        ['Wg', col2 || '#202228'],
      ]);
    const cv = document.createElement('canvas');
    cv.width = cv.height = 288;
    const c = cv.getContext('2d');
    if (game === 'corn') {
      const b = document.createElement('canvas');
      b.width = b.height = 256;
      G.bagPaint(b.getContext('2d'), 256, 256, col, st);
      c.save();
      c.translate(144, 150);
      c.rotate(-0.18);
      c.fillStyle = 'rgba(40,30,60,.25)';
      c.beginPath();
      c.roundRect(-96, -88, 196, 196, 46);
      c.fill();
      c.beginPath();
      c.roundRect(-100, -100, 200, 200, 44);
      c.clip();
      c.drawImage(b, -100, -100, 200, 200);
      const g = c.createRadialGradient(-30, -40, 20, 0, 0, 150);
      g.addColorStop(0, 'rgba(255,255,255,.22)');
      g.addColorStop(0.6, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(0,0,0,.28)');
      c.fillStyle = g;
      c.fillRect(-100, -100, 200, 200);
      c.restore();
    }
    if (game === 'dice') {
      c.save();
      c.translate(144, 144);
      c.rotate(-0.12);
      c.beginPath();
      c.roundRect(-104, -104, 208, 208, 40);
      c.clip();
      c.drawImage(
        (() => {
          const d = document.createElement('canvas');
          d.width = d.height = 256;
          G.diceFace(d.getContext('2d'), '6', st, col);
          return d;
        })(),
        -104,
        -104,
        208,
        208,
      );
      c.restore();
    }
    if (game === 'mallet') {
      c.save();
      c.scale(288 / 30, 288 / 30);
      G.mallet(c, 15, 14.6, 12, col, st);
      c.restore();
    }
    return cv;
  };
  /* the shop's 3D picker uses items3d; route the new items here (same view/snapshot calls) */
  G.wrapI3 = function (m) {
    if (!m || m.hasRoomLight) return m;
    const card2 = (id, o) => G.card(id, o.col, o.col2 || (G.col2Of && G.col2Of(id)));
    const base = {};
    for (const k of Object.keys(m)) base[k] = m[k]; // a module namespace can't be extended: copy it
    return Object.assign(base, {
      hasRoomLight: 1,
      snapshot(id, o) {
        if (!G.IDS[id]) return m.snapshot ? m.snapshot(id, o) : Promise.reject(new Error('items3d off'));
        return card2(id, o).then(cv => {
          const s = o.size || 144,
            q = document.createElement('canvas');
          q.width = q.height = s;
          q.getContext('2d').drawImage(cv, 0, 0, s, s);
          return q.toDataURL('image/png');
        });
      },
      view(cv, id, o) {
        if (!G.IDS[id]) {
          if (m.view) return m.view(cv, id, o);
          throw new Error('items3d off');
        }
        let dead = 0,
          cur = Object.assign({}, o);
        const draw = () =>
          card2(id, cur)
            .then(src => {
              if (dead) return;
              const r = cv.getBoundingClientRect(),
                s = Math.round((r.width || 240) * (window.devicePixelRatio || 1));
              cv.width = cv.height = s;
              cv.getContext('2d').drawImage(src, 0, 0, s, s);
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
