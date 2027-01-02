/*
 * More shop looks inside the games, added to window.GameItems (shop-items-in-games.js). The same file runs in the
 * two-phone games, the games on one phone and the big screen. Each look is drawn in the player's own color.
 *   life = cars, mark = Word Search markers, card = card backs, board = Candy Land and Chutes pawns,
 *   racket = Tennis and Ping Pong, stamp = Bingo, hoop = basketballs, cup = Cup Pong, xo = X and O
 */
(function () {
  const items = window.GameItems,
    { starPath, paw, heart, daisy, print } = items.art,
    shade = items.shade;
  const LOOKS = {
    life: { 'gi-taxi': 'taxi', 'gi-camper': 'camper', 'gi-cabrio': 'cabrio' },
    mark: { 'gi-mkrainbow': 'rainbow', 'gi-mkglitter': 'glitter', 'gi-mkheart': 'heart', 'gi-mkstar': 'star' },
    card: { 'gi-cdpaw': 'paw', 'gi-cddaisy': 'daisy', 'gi-cdheart': 'heart', 'gi-cdgalaxy': 'galaxy' },
    board: { 'gi-bdcat': 'cat', 'gi-bdbunny': 'bunny', 'gi-bdcrown': 'crown', 'gi-bdrobot': 'robot' },
    racket: { 'gi-rkheart': 'heart', 'gi-rkdaisy': 'daisy', 'gi-rkbolt': 'bolt' },
    stamp: { 'gi-stpaw': 'paw', 'gi-stheart': 'heart', 'gi-ststar': 'star', 'gi-stflower': 'flower' },
    hoop: { 'gi-hpgalaxy': 'galaxy', 'gi-hpmelon': 'melon', 'gi-hprainbow': 'rainbow' },
    cup: { 'gi-cuheart': 'heart', 'gi-custar': 'star', 'gi-custripe': 'stripe' },
    xo: { 'gi-xoneon': 'neon', 'gi-xocandy': 'candy', 'gi-xodots': 'dots' },
  };
  for (const [game, looks] of Object.entries(LOOKS)) {
    items.STYLES[game] = Object.values(looks);
    for (const [id, look] of Object.entries(looks)) items.IDS[id] = [game, look];
  }

  const canvasOf = (w, h, draw) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h || w;
    draw(canvas.getContext('2d'), w, h || w);
    return canvas;
  };
  const kept = new Map();
  const keep = (key, make) => {
    if (!kept.has(key)) kept.set(key, make());
    return kept.get(key);
  };
  const star = (ctx, x, y, r, rot) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    starPath(ctx, 0, 0, r, 0.5);
    ctx.fill();
    ctx.restore();
  };
  const bolt = (ctx, x, y, s) => {
    ctx.beginPath();
    for (const [a, b] of [
      [0.12, -1],
      [-0.55, 0.14],
      [-0.08, 0.14],
      [-0.2, 1],
      [0.55, -0.24],
      [0.06, -0.24],
      [0.34, -1],
    ])
      ctx.lineTo(x + a * s, y + b * s);
    ctx.closePath();
    ctx.fill();
  };
  const RAINBOW = ['#FF6B6B', '#FFA94D', '#FFE066', '#69DB7C', '#4DABF7', '#9775FA'];
  const random = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const night = (ctx, w, h, col) => {
    const gradient = ctx.createRadialGradient(w * 0.35, h * 0.3, 2, w / 2, h / 2, Math.max(w, h) * 0.8);
    gradient.addColorStop(0, shade(col, -0.1));
    gradient.addColorStop(0.5, shade(col, -0.6));
    gradient.addColorStop(1, shade(col, -0.85));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    for (const [x, y, c] of [
      [0.24, 0.76, 'rgba(255,95,162,.42)'],
      [0.8, 0.22, 'rgba(79,195,255,.38)'],
    ]) {
      const cloud = ctx.createRadialGradient(w * x, h * y, 1, w * x, h * y, w * 0.42);
      cloud.addColorStop(0, c);
      cloud.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cloud;
      ctx.fillRect(0, 0, w, h);
    }
    const next = random(7);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 70; i++) {
      ctx.globalAlpha = 0.45 + next() * 0.55;
      ctx.beginPath();
      ctx.arc(next() * w, next() * h, (next() * 0.9 + 0.25) * (w / 110), 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  /* CARD BACKS: Go Fish, Gin Rummy, Memory Match */
  const cardBack = (look, col) =>
    keep('card' + look + col, () =>
      canvasOf(200, 280, (ctx, w, h) => {
        ctx.beginPath();
        ctx.roundRect(0, 0, w, h, 22);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(11, 11, w - 22, h - 22, 14);
        ctx.clip();
        if (look === 'galaxy') {
          night(ctx, w, h, col);
          ctx.fillStyle = '#FFE680';
          for (const [x, y, r] of [
            [48, 56, 13],
            [154, 226, 15],
            [158, 62, 8],
            [44, 214, 8],
          ])
            star(ctx, x, y, r, 0.2);
          ctx.save();
          ctx.translate(w / 2, h / 2);
          ctx.rotate(-0.35);
          const planet = ctx.createRadialGradient(-12, -14, 3, 0, 0, 40);
          planet.addColorStop(0, shade(col, 0.65));
          planet.addColorStop(1, shade(col, -0.05));
          ctx.fillStyle = planet;
          ctx.beginPath();
          ctx.arc(0, 0, 34, 0, 7);
          ctx.fill();
          ctx.strokeStyle = '#FFE9A8';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.ellipse(0, 0, 57, 15, 0, -0.62, Math.PI + 0.62);
          ctx.stroke();
          ctx.restore();
          return;
        }
        ctx.fillStyle = col;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = shade(col, -0.13);
        for (let i = -h; i < w; i += 40) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + 20, 0);
          ctx.lineTo(i + 20 + h, h);
          ctx.lineTo(i + h, h);
          ctx.fill();
        }
        for (let row = 0; row < 6; row++)
          for (let k = 0; k < 4; k++) {
            const x = 26 + k * 50 + (row % 2 ? 25 : 0),
              y = 27 + row * 45.5,
              turn = ((row + k) % 2 ? 1 : -1) * 0.25;
            ctx.fillStyle = print(col, 0.94);
            if (look === 'paw') paw(ctx, x, y + 2, 16, turn);
            if (look === 'heart') heart(ctx, x, y, 21, turn);
            if (look === 'daisy') daisy(ctx, x, y, 19, turn, print(col, 0.96), '#FFC93C');
          }
        ctx.strokeStyle = 'rgba(255,255,255,.75)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(19, 19, w - 38, h - 38, 9);
        ctx.stroke();
      }),
    );
  items.cardBack = (look, col) => keep('url' + look + col, () => cardBack(look, col).toDataURL());

  /* BASKETBALLS */
  const SEAMS = half => [
    ['moveTo', -4, half * 0.78],
    ['bezierCurveTo', half * 0.6, half * 1.18, half * 1.4, half * 1.18, half * 2 + 4, half * 0.78],
    ['moveTo', half * 1.18, -4],
    ['bezierCurveTo', half * 0.82, half * 0.6, half * 0.82, half * 1.4, half * 1.18, half * 2 + 4],
    ['moveTo', -half * 0.42 + half * Math.cos(1.2), half * 1.05 - half * Math.sin(1.2)],
    ['arc', -half * 0.42, half * 1.05, half, -1.2, 1.2],
    ['moveTo', half * 2.55 + half * Math.cos(Math.PI - 1.2), half * 0.95 + half * Math.sin(Math.PI - 1.2)],
    ['arc', half * 2.55, half * 0.95, half, Math.PI - 1.2, Math.PI + 1.2],
  ];
  items.hoopBall = (look, col) =>
    keep('hoop' + look + col, () =>
      canvasOf(192, 192, (ctx, size) => {
        const half = size / 2;
        ctx.beginPath();
        ctx.arc(half, half, half, 0, 7);
        ctx.clip();
        let seam = '#2A1830';
        if (look === 'galaxy') {
          night(ctx, size, size, col);
          seam = shade(col, 0.55);
        } else if (look === 'melon') {
          ctx.fillStyle = '#7BD65A';
          ctx.fillRect(0, 0, size, size);
          ctx.strokeStyle = '#1F8A3B';
          ctx.lineWidth = 15;
          ctx.lineJoin = 'round';
          for (let k = -3; k <= 3; k++) {
            ctx.beginPath();
            for (let i = 0; i <= 16; i++) {
              const t = i / 16,
                bow = Math.sin(t * Math.PI);
              ctx.lineTo(half + k * (10 + 23 * bow) + (i % 2 ? 5 : -5), t * size);
            }
            ctx.stroke();
          }
          seam = '#0E4A22';
        } else {
          RAINBOW.forEach((c, i) => {
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.arc(half * 0.55, size * 1.02, size * (1.16 - i * 0.165), 0, 7);
            ctx.fill();
          });
        }
        ctx.strokeStyle = seam;
        ctx.lineWidth = size * 0.03;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (const [step, ...at] of SEAMS(half)) ctx[step](...at);
        ctx.stroke();
      }),
    );

  /* CUPS: printed on the front. rim and base = [left, right, y] on the screen; the cup's outline is the current path */
  items.cupPrint = (ctx, look, rim, base) => {
    const at = (turn, down) => {
      const u = (Math.sin(turn) + 1) / 2,
        top = rim[0] + (rim[1] - rim[0]) * u,
        low = base[0] + (base[1] - base[0]) * u,
        sag = Math.cos(turn) * (rim[1] - rim[0]) * 0.1;
      return [top + (low - top) * down, rim[2] + (base[2] - rim[2]) * down + sag];
    };
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    if (look === 'stripe')
      for (let k = -4; k <= 4; k++) {
        const a = k * 0.42;
        ctx.beginPath();
        for (const [turn, down] of [
          [a - 0.1, -0.2],
          [a + 0.1, -0.2],
          [a + 0.1, 1.2],
          [a - 0.1, 1.2],
        ])
          ctx.lineTo(...at(Math.max(-1.57, Math.min(1.57, turn)), down));
        ctx.fill();
      }
    else
      for (const [down, shift] of [
        [0.34, 0],
        [0.76, 0.42],
      ])
        for (let k = -2; k <= 2; k++) {
          const turn = k * 0.84 + shift;
          if (Math.abs(turn) > 1.5) continue;
          const [x, y] = at(turn, down),
            s = (rim[1] - rim[0]) * 0.13;
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(Math.max(0.2, Math.cos(turn)), 1);
          if (look === 'heart') heart(ctx, 0, 0, s * 1.25);
          else star(ctx, 0, 0, s);
          ctx.restore();
        }
    ctx.restore();
  };

  /* RACKETS: the print on the strings (middle x, y, half width, half height) and the Ping Pong paddle */
  items.racketPrint = (ctx, look, x, y, rx, ry, col) => {
    const s = Math.min(rx, ry);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 7);
    ctx.clip();
    ctx.fillStyle = look === 'bolt' ? '#232842' : '#FFFFFF';
    ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    ctx.fillStyle = col;
    if (look === 'heart') heart(ctx, x, y, s * 1.25, rx > ry ? -Math.PI / 2 : 0);
    if (look === 'daisy') {
      ctx.fillStyle = shade(col, 0.72);
      ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
      daisy(ctx, x, y, s * 1.02, 0.2, col, '#FFC93C');
    }
    if (look === 'bolt') {
      ctx.fillStyle = '#FFD93B';
      if (rx > ry) {
        ctx.translate(x, y);
        ctx.rotate(-Math.PI / 2);
        bolt(ctx, 0, 0, s * 1.05);
      } else bolt(ctx, x, y, s * 1.05);
    }
    ctx.restore();
  };
  items.paddle = (ctx, look, x, y, w, h, col) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - w / 2, y - h / 2, w, h);
    ctx.clip();
    ctx.fillStyle = col;
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    const n = Math.max(3, Math.round(w / h / 1.1));
    for (let i = 0; i < n; i++) {
      const px = x - w / 2 + (w * (i + 0.5)) / n;
      ctx.fillStyle = look === 'bolt' ? '#FFE14A' : print(col, 1);
      if (look === 'heart') heart(ctx, px, y, h * 0.56);
      if (look === 'daisy') daisy(ctx, px, y, h * 0.5, 0.2, print(col, 1), '#FFC93C');
      if (look === 'bolt') bolt(ctx, px, y, h * 0.46);
    }
    ctx.restore();
  };
  /* the strings of a 3D racket */
  items.racketStrings = (THREE, look, col) => {
    const texture = new THREE.CanvasTexture(
      canvasOf(192, 192, (ctx, size) => {
        items.racketPrint(ctx, look, size / 2, size / 2, size / 2, size / 2, col);
        ctx.strokeStyle = 'rgba(255,255,255,.55)';
        ctx.lineWidth = 2;
        for (let k = 12; k < size; k += 21) {
          ctx.beginPath();
          ctx.moveTo(k, 0);
          ctx.lineTo(k, size);
          ctx.moveTo(0, k);
          ctx.lineTo(size, k);
          ctx.stroke();
        }
      }),
    );
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };

  /* drawings for the page itself: stamps, X and O, markers */
  const svgUrl = (box, art) =>
    `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${box}'>${art}</svg>`)}")`;
  const HEART = 'M0 .62C-.95-.02-.6-.72 0-.24.6-.72.95-.02 0 .62Z';
  const STAR = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.52 : 1;
    return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}${i === 9 ? 'Z' : ''}`;
  }).join('');
  const petals = (n, far, size) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return `<circle cx='${(Math.cos(a) * far).toFixed(3)}' cy='${(Math.sin(a) * far).toFixed(3)}' r='${size}'/>`;
    }).join('');
  const STAMPS = {
    paw: `<ellipse cy='.3' rx='.64' ry='.56'/><ellipse cx='-.72' cy='-.28' rx='.22' ry='.29' transform='rotate(-24 -.72 -.28)'/><ellipse cx='-.26' cy='-.64' rx='.24' ry='.31'/><ellipse cx='.26' cy='-.64' rx='.24' ry='.31'/><ellipse cx='.72' cy='-.28' rx='.22' ry='.29' transform='rotate(24 .72 -.28)'/>`,
    heart: `<path d='${HEART}' transform='translate(0 .04) scale(1.38)'/>`,
    star: `<path d='${STAR}' transform='translate(0 .07)' stroke='#000' stroke-width='.14' stroke-linejoin='round'/>`,
    flower: `<circle r='.6'/>${petals(6, 0.58, 0.38)}`,
  };
  const pageStyle = () => {
    if (document.getElementById('shop-looks')) return;
    const top = 'html:not(#z1):not(#z2):not(#z3)',
      css = [
        '@keyframes shop-look-in{from{opacity:0}}',
        `${top} .xoa path{fill:none!important;animation:none!important;stroke-dashoffset:0!important;stroke-linecap:var(--cap,round)!important;filter:none!important}`,
        `${top} .xoa{animation:none}`,
        `${top} :is(.fresh,.new)>.xoa{animation:shop-look-in .22s ease-out .34s backwards}`,
        `${top} i.dab.stmp{border-radius:0!important;box-shadow:none!important;inset:auto;left:50%;top:50%;width:100cqmin;height:100cqmin;margin:-50cqmin 0 0 -50cqmin;transform:rotate(var(--tilt,-8deg));mix-blend-mode:normal}`,
        `${top} :not(.win)>i.dab.stmp{background:radial-gradient(circle at 38% 30%,color-mix(in srgb,var(--sc) 62%,#fff),var(--sc) 58%,color-mix(in srgb,var(--sc) 76%,#000))!important}`,
        `${top} :has(>i.dab.stmp){container-type:size}`,
        `${top} .stm{position:relative;background:none!important;box-shadow:none!important}`,
        `${top} .stm>i.dab{position:absolute;display:block;width:100cqmin;height:100cqmin}`,
        `${top} .stm>span{position:relative;color:#fff}`,
        `${top} .cxpw.lk::before,${top} .cxpw.lk::after{display:none}`,
        `${top} .cxpw.lk .lookpawn{position:absolute;left:-8px;bottom:-14px;width:88px;height:140px;max-width:none}`,
        `${top} i.dab.stmp~span{text-shadow:0 0 3px rgba(0,0,0,.75),0 1px 3px rgba(0,0,0,.6)!important}`,
      ];
    for (const [look, art] of Object.entries(STAMPS)) {
      const shape = svgUrl('-1 -1 2 2', art) + ' center/100% 100% no-repeat';
      css.push(`${top} i.dab.stmp-${look}{-webkit-mask:${shape};mask:${shape}}`);
    }
    const style = document.createElement('style');
    style.id = 'shop-looks';
    style.textContent = css.join('\n');
    document.head.appendChild(style);
  };
  /* Bingo: class and color of the stamp, put on the mark itself */
  items.stamp = look => {
    if (!look || !look.st) return { cls: '', css: '' };
    pageStyle();
    return { cls: ` stmp stmp-${look.st}`, css: `--sc:${look.col}` };
  };
  /* Tic Tac Toe: what goes over a mark. lines = its strokes, width = how thick they are, col = its color */
  const xoArt = (look, lines, width, col) => {
    const draw = (stroke, k, more = '') =>
      lines
        .map(
          d =>
            `<path d="${d}" style="stroke:${stroke}!important;stroke-width:${(width * k).toFixed(2)}px!important;stroke-dasharray:${more || 'none'}!important"/>`,
        )
        .join('');
    const px = k => (width * k).toFixed(2) + 'px';
    /* dots and stripes go round the O a whole number of times, so they never run into each other where it closes */
    const ring = lines.length === 1 && /a([\d.]+) /.exec(lines[0]);
    const step = k => {
      const around = ring && 2 * Math.PI * ring[1];
      return around ? around / Math.round(around / (width * k)) : width * k;
    };
    if (look === 'neon')
      return (
        draw(shade(col, -0.3), 1.42) +
        `<g style="filter:drop-shadow(0 0 ${px(0.3)} ${col})">${draw(col, 0.66)}</g>` +
        draw('#FFFFFF', 0.24)
      );
    if (look === 'candy')
      return `<g style="--cap:butt">${draw('#FFFFFF', 0.98, `${(step(1) / 2).toFixed(3)}px ${(step(1) / 2).toFixed(3)}px`)}</g>${draw('rgba(255,255,255,.35)', 0.22)}`;
    return draw('#FFFFFF', 0.46, `0 ${step(0.86).toFixed(3)}px`);
  };
  items.xo = (look, lines, width, col) => {
    pageStyle();
    return `<g class="xoa">${xoArt(look, lines, width, col)}</g>`;
  };
  items.ringPath = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0`;

  /* Word Search: the pattern a marker is drawn with. One letter of the board is 1 wide */
  items.marker = (look, col, id) => {
    const pattern = (size, turn, art) =>
      `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}" patternTransform="rotate(${turn})">${art}</pattern>`;
    const ground = size => `<rect width="${size}" height="${size}" fill="${shade(col, 0.62)}"/>`;
    if (look === 'rainbow')
      return pattern(
        1.5,
        22.5,
        ['#FFB3BA', '#FFD3A5', '#FFF0A0', '#BFF0B8', '#B0DCFF', '#D6C2FF']
          .map((c, i) => `<rect x="${i * 0.25}" width=".26" height="1.5" fill="${c}"/>`)
          .join(''),
      );
    if (look === 'glitter') {
      const next = random(31);
      const spots = Array.from({ length: 34 }, (_, i) => {
        const c = ['#FFFFFF', '#FFE27A', shade(col, 0.2), '#FFFFFF'][i % 4];
        return `<circle cx="${(0.06 + next() * 1.08).toFixed(2)}" cy="${(0.06 + next() * 1.08).toFixed(2)}" r="${(0.022 + next() * 0.036).toFixed(3)}" fill="${c}"/>`;
      }).join('');
      const shine = (x, y, r) =>
        `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff"/>`;
      return pattern(1.2, 0, ground(1.2) + spots + shine(0.3, 0.34, 0.2) + shine(0.88, 0.84, 0.16));
    }
    const shape = look === 'heart' ? HEART : STAR,
      k = look === 'heart' ? 0.2 : 0.14;
    const one = (x, y, turn) =>
      `<path d="${shape}" transform="translate(${x} ${y}) rotate(${turn}) scale(${k})" fill="${shade(col, 0.12)}" opacity=".62"/>`;
    return pattern(0.7, 0, ground(0.7) + one(0.18, 0.18, -12) + one(0.53, 0.53, 12));
  };

  /* LIFE CARS, seen from above: drawn over the plain car and under the people in it */
  items.lifeCar = (look, col) => {
    if (look === 'taxi') {
      const checks = y =>
        Array.from({ length: 16 }, (_, i) => {
          const x = -15 + i * 1.5;
          return `<rect x="${x}" y="${y + (i % 2 ? 1.1 : 0)}" width="1.5" height="1.1" fill="#1E1E26"/>`;
        }).join('');
      const band = y => `<rect x="-15" y="${y}" width="24" height="2.2" fill="#fff"/>${checks(y)}`;
      return `${band(-11.3)}${band(7.4)}<g transform="translate(8.6 -.4) rotate(90)"><rect x="-6.4" y="-2.3" width="12.8" height="5" rx="1.4" fill="#1E1E26" opacity=".3"/><rect x="-6.4" y="-2.8" width="12.8" height="4.9" rx="1.4" fill="#FFD23F" stroke="#1E1E26" stroke-width=".6"/><text y="1" text-anchor="middle" font-size="4" font-weight="900" fill="#1E1E26" font-family="Fredoka,Lavi Text,sans-serif">TAXI</text></g>`;
    }
    if (look === 'camper')
      return (
        `<path d="M8.2-11.5H11.5Q18.5-11.5 18.5-4.5V2.5Q18.5 9.5 11.5 9.5H8.2Z" fill="#FFF8EA"/><path d="M9.4-8.4Q14-8 15.4-3.6V3.6Q14 8 9.4 8.4Z" fill="#9FD8F5"/><path d="M10.4-7Q13-6.6 14-3.6" stroke="#fff" stroke-width="1" fill="none"/>` +
        `<path d="M-15-10.3H8M-15 8.2H8" stroke="#FFF8EA" stroke-width="1.5"/><circle cx="17" cy="-7" r="1.6" fill="#FFF3A6" stroke="#C9A24A" stroke-width=".3"/><circle cx="17" cy="5.4" r="1.6" fill="#FFF3A6" stroke="#C9A24A" stroke-width=".3"/>` +
        `<ellipse cx="-4" cy="-12.6" rx="15.5" ry="2.5" fill="#FFF8EA" stroke="${shade(col, -0.35)}" stroke-width=".5"/><path d="M-19.3-12.6H11.3" stroke="#FF8A4C" stroke-width=".9"/><path d="M-9-15V-10.2M1-15V-10.2" stroke="#3FC7C0" stroke-width="1.1"/>` +
        `<circle cx="-19.4" cy="-1" r="3" fill="#26262E"/><circle cx="-19.4" cy="-1" r="1.9" fill="#FFF8EA"/><circle cx="-19.4" cy="-1" r=".9" fill="${col}"/>`
      );
    return (
      `<rect x="-16.5" y="-9" width="24" height="17.4" rx="3.4" fill="#FFF1DC"/><path d="M-9.3-8.6V8M-2.8-8.6V8M4-8.6V8" stroke="#E3C9A2" stroke-width=".9"/>` +
      `<path d="M15.6-2.9H18.5M15.6.9H18.5" stroke="#fff" stroke-width="1.5"/><path d="M-16-9.6Q-21.6-9.6-21.6-1T-16 7.6Q-18 3-18-1T-16-9.6Z" fill="#FFF1DC" stroke="#C7A777" stroke-width=".5"/><path d="M-17.6-7.6Q-20-1-17.6 5.6" stroke="#C7A777" stroke-width=".5" fill="none"/>` +
      `<path d="M-19-11.5L-8-11.5L-20.6-13.6ZM-19 9.5L-8 9.5L-20.6 11.6Z" fill="${shade(col, 0.3)}"/><path d="M9 -11.2V9.2" stroke="#F4F4F8" stroke-width="1"/>`
    );
  };
  /* the same cars in 3D. body = the car's own group: long x (front +19), wide z (11), rim at y 11 */
  items.lifeCar3 = (THREE, body, look, col) => {
    const paint = (c, rough = 0.35) => new THREE.MeshStandardMaterial({ color: c, roughness: rough });
    const add = (geometry, material, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      body.add(mesh);
      return mesh;
    };
    const picture = (w, h, draw) => {
      const texture = new THREE.CanvasTexture(canvasOf(w, h, draw));
      texture.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.4 });
    };
    const cream = paint('#FFF8EA');
    if (look === 'taxi') {
      const checks = picture(256, 32, (ctx, w, h) => {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1E1E26';
        for (let i = 0; i < 16; i++) ctx.fillRect(i * 16, i % 2 ? 16 : 0, 16, 16);
      });
      for (const z of [-12.75, 12.75]) add(new THREE.BoxGeometry(30, 3.6, 0.5), checks, -1, 6.2, z);
      const name = picture(256, 96, (ctx, w, h) => {
        ctx.fillStyle = '#FFD23F';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1E1E26';
        ctx.font = '900 76px Fredoka, "Lavi Display", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TAXI', w / 2, h / 2 + 5);
      });
      const gold = paint('#FFD23F');
      add(new THREE.BoxGeometry(3, 5, 13), [name, name, gold, gold, gold, gold], 15.5, 15.2, 0);
      for (const z of [-4, 4]) add(new THREE.CylinderGeometry(0.5, 0.5, 2, 8), paint('#34343E'), 15.5, 12.4, z);
      return;
    }
    if (look === 'camper') {
      for (const z of [-12.6, 12.6]) add(new THREE.BoxGeometry(32, 3.2, 0.7), cream, -1, 6.6, z);
      add(new THREE.BoxGeometry(0.8, 3.2, 17), cream, 20.6, 7, 0);
      const wheel = add(new THREE.CylinderGeometry(4.3, 4.3, 2.4, 24), paint('#34343E', 0.7), -22, 8.6, 0);
      wheel.rotation.z = Math.PI / 2;
      const cap = add(new THREE.CylinderGeometry(2.9, 2.9, 2.9, 24), cream, -22, 8.6, 0);
      cap.rotation.z = Math.PI / 2;
      const surf = add(
        new THREE.SphereGeometry(1, 28, 14),
        picture(256, 128, (ctx, w, h) => {
          ctx.fillStyle = '#FFF8EA';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#3FC7C0';
          ctx.fillRect(0, h * 0.3, w, h * 0.08);
          ctx.fillStyle = '#FF8A4C';
          ctx.fillRect(0, h * 0.44, w, h * 0.12);
          ctx.fillStyle = '#3FC7C0';
          ctx.fillRect(0, h * 0.62, w, h * 0.08);
        }),
        -2,
        15.6,
        -12.2,
      );
      surf.scale.set(3.6, 19, 0.8);
      surf.rotation.z = Math.PI / 2;
      for (const x of [-9, 5]) add(new THREE.CylinderGeometry(0.45, 0.45, 5, 8), paint('#F4F4F8', 0.2), x, 11.4, -11.6);
      return;
    }
    const top = new THREE.TorusGeometry(8.2, 2.1, 12, 30, Math.PI);
    const fold = add(top, cream, -14.5, 12, 0);
    fold.rotation.set(Math.PI / 2, 0, Math.PI / 2);
    for (const z of [-2.6, 2.6]) add(new THREE.BoxGeometry(9.5, 0.4, 1.9), cream, 14.5, 12.4, z);
    for (const z of [-10.6, 10.6]) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(-13, 0);
      shape.lineTo(-15.5, 6);
      shape.quadraticCurveTo(-8, 3.4, 0, 0);
      const fin = add(
        new THREE.ExtrudeGeometry(shape, { depth: 1.2, bevelEnabled: true, bevelSize: 0.4, bevelThickness: 0.4 }),
        paint(shade(col, 0.15), 0.3),
        -7,
        10.6,
        z - 0.6,
      );
      fin.userData.fin = 1;
      add(new THREE.SphereGeometry(1.2, 12, 10), paint('#FF4A4A', 0.3), -21.6, 12.6, z);
    }
    add(
      new THREE.BoxGeometry(1.4, 1.6, 21),
      new THREE.MeshStandardMaterial({ color: '#F4F4F8', roughness: 0.2, metalness: 0.6 }),
      21,
      4.4,
      0,
    );
  };

  /* PAWNS for boards with full characters on them: a picture that always faces the camera */
  items.pawnPicture = (look, col) => {
    const key = 'pawn' + look + col,
      got = kept.get(key);
    if (got) return got.url || '';
    const entry = { url: '', canvas: null };
    kept.set(key, entry);
    entry.ready = items
      .tint('gi-' + look, col)
      .then(full => {
        const canvas = canvasOf(160, 254, ctx => ctx.drawImage(full, -64, -22)); // without the empty edge of the shop picture
        entry.canvas = canvas;
        entry.url = canvas.toDataURL();
        for (const image of document.querySelectorAll(`img[data-look="${look + col}"]`)) image.src = entry.url;
        return entry;
      })
      .catch(error => {
        entry.failed = true;
        console.warn('pawn', error);
      });
    return '';
  };
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  items.pawnImage = (look, col) =>
    `<img class="lookpawn" alt="" draggable="false" data-look="${look + col}" src="${items.pawnPicture(look, col) || BLANK}">`;
  items.pawn3 = (THREE, look, col, height) => {
    items.pawnPicture(look, col);
    const group = new THREE.Group(),
      material = new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.35 }),
      sprite = new THREE.Sprite(material);
    sprite.visible = false;
    sprite.center.set(0.5, 0.03);
    sprite.scale.set((height * 160) / 254, height, 1);
    group.add(sprite);
    group.userData = { htop: height, htT: Infinity }; // its top, for the star over whoever has the turn
    kept.get('pawn' + look + col).ready.then(entry => {
      if (!entry) return;
      material.map = new THREE.CanvasTexture(entry.canvas);
      material.map.colorSpace = THREE.SRGBColorSpace;
      material.needsUpdate = true;
      sprite.visible = true;
    });
    return group;
  };

  /* ONE PHONE AND THE BIG SCREEN: what each seat of the running game wears. Every call answers null or the plain
     picture when nobody wears anything, so a game can ask without checking first */
  const seat = (s, game) => {
    try {
      const state = window.L.state,
        own = window.L.playerColor(state, s),
        look = items.forSeat(state, s, game, own, window.L.playerColor);
      return look && look.st ? look : null;
    } catch (_) {
      return null;
    }
  };
  const first = (seats, game) => {
    for (const s of seats || []) {
      const look = seat(s, game);
      if (look) return look;
    }
    return null;
  };
  const seatsOf = state => (state && state.pub && (state.pub.P || state.pub.order)) || [];
  const look3 = make => {
    try {
      return make();
    } catch (error) {
      console.warn('look', error);
      return null;
    }
  };
  window.ShopLook = {
    seat,
    first,
    /* X and O: svg = the game's own drawing of the mark */
    xo(svg, s, mark) {
      const look = svg && seat(s, 'xo');
      if (!look) return svg;
      const lines = mark === 'X' ? ['M18 18L82 82', 'M82 18L18 82'] : [items.ringPath(50, 50, 36)];
      return svg
        .replace('<svg ', `<svg style="color:${look.col}" `)
        .replace('</svg>', items.xo(look.st, lines, 17, look.col) + '</svg>');
    },
    stamp: s => items.stamp(seat(s, 'stamp')),
    marker(s, own) {
      const look = seat(s, 'mark');
      if (!look) return own;
      let box = document.getElementById('shop-marks');
      if (!box) {
        box = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        box.id = 'shop-marks';
        box.setAttribute('style', 'position:absolute;width:0;height:0');
        document.body.appendChild(box);
      }
      const id = `mk-${s}-${look.st}-${look.col.replace(/\W/g, '')}`;
      if (!document.getElementById(id)) box.insertAdjacentHTML('beforeend', items.marker(look.st, look.col, id));
      return `url(#${id})`;
    },
    /* one deck on the table: the first player who wears a card back puts it on everybody's cards */
    backs() {
      const look = first(seatsOf(window.L.state), 'card'),
        root = document.documentElement,
        key = look ? look.st + look.col : '';
      if (root.dataset.cardback === key || (!key && !root.dataset.cardback)) return;
      root.dataset.cardback = key;
      if (!key) return;
      let style = document.getElementById('shop-backs');
      if (!style) {
        style = document.createElement('style');
        style.id = 'shop-backs';
        document.head.appendChild(style);
      }
      style.textContent = `html[data-cardback]:not([data-cardback='']) :is(.gqback,.rmback,.mmb,.mmpc:not(.up,.got),.hand-count .fan i){background:url(${items.cardBack(look.st, look.col)}) center/cover no-repeat!important}html[data-cardback]:not([data-cardback='']) :is(.gqback,.rmback,.mmb)::before,html[data-cardback]:not([data-cardback='']) :is(.gqback,.rmback,.mmb)::after{display:none!important}`;
    },
    car(s) {
      const look = seat(s, 'life');
      return look ? items.lifeCar(look.st, look.col) : '';
    },
    car3(THREE, body, s, col) {
      const look = seat(s, 'life');
      if (look) look3(() => items.lifeCar3(THREE, body, look.st, col || look.col));
    },
    pawn(s) {
      const look = seat(s, 'board');
      if (look) pageStyle();
      return look ? items.pawnImage(look.st, look.col) : '';
    },
    /* world.sc = the scene. The same pawn comes back until the look changes */
    pawn3(THREE, world, s, height) {
      let look = seat(s, 'board');
      if (look && (kept.get('pawn' + look.st + look.col) || {}).failed) look = null;
      const pawns = (world.lookPawns = world.lookPawns || {}),
        key = look ? look.st + look.col : '',
        had = pawns[s];
      if (had && had.key === key) return had.group;
      if (had && had.group) world.sc.remove(had.group);
      const group = look && look3(() => items.pawn3(THREE, look.st, look.col, height));
      if (group) world.sc.add(group);
      pawns[s] = { key, group };
      return group;
    },
    cup(ctx, look, rim, base) {
      if (look) items.cupPrint(ctx, look.st, rim, base);
    },
    ball(s) {
      const look = seat(s, 'hoop');
      return look && items.hoopBall(look.st, look.col);
    },
    strings(THREE, mesh, s) {
      const look = seat(s, 'racket');
      if (!look) return;
      look3(() => {
        mesh.material.map = items.racketStrings(THREE, look.st, look.col);
        mesh.material.opacity = 1;
        mesh.material.needsUpdate = true;
      });
    },
  };

  /* SHOP PICTURES, 288 x 288 */
  const fromSvg = (box, art) =>
    new Promise((ok, no) => {
      const image = new Image();
      image.onload = () => ok(canvasOf(288, 288, ctx => ctx.drawImage(image, 0, 0, 288, 288)));
      image.onerror = () => no(new Error('look picture'));
      image.src =
        'data:image/svg+xml,' +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="576" height="576">${art}</svg>`,
        );
    });
  const square = draw => canvasOf(288, 288, draw);
  const CROSS = ['M-26-26L26 26', 'M26-26L-26 26'];
  items.CARDS = {
    life: (look, col) => {
      const dark = shade(col, -0.28),
        wheel = (x, y) => `<rect x="${x}" y="${y}" width="8" height="4" rx="1.4" fill="#222"/>`,
        seat = (x, y, c) =>
          `<circle cx="${x}" cy="${y}" r="2.9" fill="#000" opacity=".38"/>${c ? `<circle cx="${x}" cy="${y - 0.4}" r="2.6" fill="${c}"/><circle cx="${x - 0.8}" cy="${y - 1.3}" r=".9" fill="#fff" opacity=".75"/>` : ''}`;
      return fromSvg(
        '-25 -25 50 50',
        `<g transform="rotate(-24) scale(${look === 'taxi' ? 1.06 : look === 'camper' ? 0.96 : 0.9})"><ellipse cx="2" cy="4" rx="21" ry="12" fill="#503060" opacity=".22"/>${wheel(-15, -14)}${wheel(6, -14)}${wheel(-15, 10)}${wheel(6, 10)}<rect x="-19.5" y="-11.5" width="38" height="23" rx="7" fill="${dark}"/><rect x="-19.5" y="-11.5" width="38" height="21" rx="7" fill="${col}"/><rect x="-16.5" y="-9" width="24" height="17.4" rx="3.4" fill="${dark}"/><path d="M9.4-8.4Q14-8 15.4-3.6V3.6Q14 8 9.4 8.4Z" fill="#BFE6FF"/><circle cx="17.2" cy="-7.2" r="1.5" fill="#FFF3A6"/><circle cx="17.2" cy="7.2" r="1.5" fill="#FFF3A6"/>${items.lifeCar(look, col)}${seat(0.5, -4.3, '#FF7DB8')}${seat(0.5, 4.3, '#5C9BFF')}${seat(-6, -4.3)}${seat(-6, 4.3)}${seat(-12.5, -4.3)}${seat(-12.5, 4.3)}</g>`,
      );
    },
    mark: (look, col) => {
      const letters = ['LOVE', 'AXIB', 'VMSE', 'IRTY'];
      return fromSvg(
        '-.3 -.3 4.6 4.6',
        `<defs>${items.marker(look, col, 'm')}</defs><rect x="-.2" y="-.2" width="4.4" height="4.4" rx=".5" fill="#FFF9EE"/><path d="M.5.5H3.5M.52 1.5L2.5 3.48" stroke="url(#m)" stroke-width=".86" stroke-linecap="round" fill="none"/>${letters
          .flatMap((line, y) =>
            [...line].map(
              (letter, x) =>
                `<text x="${x + 0.5}" y="${y + 0.72}" text-anchor="middle" font-size=".62" font-weight="800" font-family="Arial,sans-serif" fill="#3A2C4A">${letter}</text>`,
            ),
          )
          .join('')}`,
      );
    },
    card: (look, col) =>
      square(ctx => {
        const back = cardBack(look, col);
        for (const [turn, x] of [
          [-0.24, -34],
          [0.14, 30],
        ]) {
          ctx.save();
          ctx.translate(144 + x, 150);
          ctx.rotate(turn);
          ctx.shadowColor = 'rgba(50,25,70,.38)';
          ctx.shadowBlur = 14;
          ctx.shadowOffsetY = 6;
          ctx.drawImage(back, -78, -109, 156, 218);
          ctx.restore();
        }
      }),
    board: (look, col) => items.tint('gi-' + look, col),
    racket: (look, col) =>
      square(ctx => {
        ctx.translate(144, 144);
        ctx.rotate(0.5);
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#2A2A35';
        ctx.lineWidth = 19;
        ctx.beginPath();
        ctx.moveTo(0, 120);
        ctx.lineTo(0, 62);
        ctx.stroke();
        ctx.strokeStyle = shade(col, -0.15);
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(-5, 74);
        ctx.lineTo(-32, 30);
        ctx.moveTo(5, 74);
        ctx.lineTo(32, 30);
        ctx.stroke();
        items.racketPrint(ctx, look, 0, -38, 66, 80, col);
        ctx.strokeStyle = 'rgba(160,150,190,.4)';
        ctx.lineWidth = 2;
        for (let k = -4; k <= 4; k++) {
          const a = k * 14.5,
            tall = 80 * Math.sqrt(Math.max(0, 1 - (a / 66) ** 2)),
            wide = 66 * Math.sqrt(Math.max(0, 1 - (a / 80) ** 2));
          ctx.beginPath();
          ctx.moveTo(a, -38 - tall);
          ctx.lineTo(a, -38 + tall);
          ctx.moveTo(-wide, a - 38);
          ctx.lineTo(wide, a - 38);
          ctx.stroke();
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.ellipse(0, -38, 66, 80, 0, 0, 7);
        ctx.stroke();
      }),
    stamp: (look, col) =>
      fromSvg(
        '-1.35 -1.35 2.7 2.7',
        `<defs><radialGradient id="g" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${shade(col, 0.38)}"/><stop offset=".6" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, -0.24)}"/></radialGradient><mask id="s"><g fill="#fff">${STAMPS[look].replaceAll("'#000'", "'#fff'")}</g></mask></defs><rect x="-1.15" y="-1.15" width="2.3" height="2.3" rx=".3" fill="#fff" stroke="#E6DDF2" stroke-width=".06"/><g transform="rotate(-8)"><rect x="-1" y="-1" width="2" height="2" fill="url(#g)" mask="url(#s)"/></g><text y=".38" text-anchor="middle" font-size=".78" font-weight="800" font-family="Arial,sans-serif" fill="#fff" stroke="#000" stroke-opacity=".35" stroke-width=".07" paint-order="stroke">27</text>`,
      ),
    hoop: (look, col) =>
      square(ctx => {
        ctx.fillStyle = 'rgba(50,25,70,.2)';
        ctx.beginPath();
        ctx.ellipse(144, 262, 78, 12, 0, 0, 7);
        ctx.fill();
        ctx.drawImage(items.hoopBall(look, col), 34, 30, 220, 220);
        const light = ctx.createRadialGradient(108, 92, 4, 140, 136, 124);
        light.addColorStop(0, 'rgba(255,255,255,.55)');
        light.addColorStop(0.35, 'rgba(255,255,255,.08)');
        light.addColorStop(0.7, 'rgba(40,10,50,.08)');
        light.addColorStop(1, 'rgba(40,10,50,.5)');
        ctx.fillStyle = light;
        ctx.beginPath();
        ctx.arc(144, 140, 110, 0, 7);
        ctx.fill();
      }),
    cup: (look, col) =>
      square(ctx => {
        ctx.fillStyle = 'rgba(50,25,70,.2)';
        ctx.beginPath();
        ctx.ellipse(144, 252, 72, 13, 0, 0, 7);
        ctx.fill();
        const side = ctx.createLinearGradient(52, 0, 236, 0);
        side.addColorStop(0, shade(col, -0.12));
        side.addColorStop(0.3, shade(col, 0.16));
        side.addColorStop(1, shade(col, -0.36));
        ctx.fillStyle = side;
        ctx.beginPath();
        ctx.moveTo(52, 58);
        ctx.lineTo(82, 240);
        ctx.quadraticCurveTo(144, 268, 206, 240);
        ctx.lineTo(236, 58);
        ctx.closePath();
        ctx.fill();
        items.cupPrint(ctx, look, [52, 236, 62], [82, 206, 240]);
        for (const [rx, ry, fill] of [
          [93, 27, '#FFFFFF'],
          [83, 20, '#D9D5DF'],
        ]) {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.ellipse(144, 58, rx, ry, 0, 0, 7);
          ctx.fill();
        }
      }),
    xo: (look, col) => {
      const mark = (lines, art) =>
        `<g fill="none" stroke-linecap="round">${lines.map(d => `<path d="${d}" stroke="${shade(col, -0.38)}" stroke-width="21"/>`).join('')}${lines.map(d => `<path d="${d}" stroke="${col}" stroke-width="14.5"/>`).join('')}${art}</g>`;
      /* a picture made from a drawing knows no page styles: the ends of the strokes are said here */
      const art = lines => xoArt(look, lines, 14.5, col).replace('style="--cap:butt"', 'stroke-linecap="butt"');
      const ring = [items.ringPath(0, 0, 27)];
      return fromSvg(
        '-76 -76 152 152',
        `<g transform="translate(-31 -29) rotate(-6)">${mark(CROSS, art(CROSS))}</g><g transform="translate(31 31)">${mark(ring, art(ring))}</g>`,
      );
    },
  };
})();
