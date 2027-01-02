/*
 * Diner Rush: the room itself, one set of pictures for every look. Floor, wall and carpet are pieces that fit together
 * when they are laid side by side; door, kitchen and counter are one picture each. 18.75 units of the room are a metre.
 */
window.dinerLooks = (() => {
  const look = (
    wall,
    paper,
    paper2,
    panels,
    rail,
    floor,
    floor2,
    pattern,
    carpet,
    front,
    front2,
    door,
    door2,
    tiles,
    top,
  ) => ({
    wall,
    paper,
    paper2,
    panels,
    rail,
    floor,
    floor2,
    pattern,
    carpet,
    front,
    front2,
    door,
    door2,
    tiles,
    top,
  });
  return {
    0: look(
      'stripes',
      '#FFF6E6',
      '#F8D9CF',
      '#FFFDF6',
      '#D92F38',
      '#F3DFC2',
      '#E3AF95',
      'check',
      '#C9252F',
      '#C6222C',
      '#E4434C',
      '#A81C26',
      '#D6303A',
      '#F4F6F7',
      '#FBF3E3',
    ),
    1: look(
      'bamboo',
      '#D9B36C',
      '#B98A45',
      '#A9733B',
      '#1FA89A',
      '#DDBF84',
      '#B98F4C',
      'mat',
      '#2E9E5B',
      '#8A5A2E',
      '#B07A45',
      '#8A5A2E',
      '#B8824A',
      '#DDF3EE',
      '#F3E0B8',
    ),
    2: look(
      'planks',
      '#BFE0F4',
      '#94C4E4',
      '#FFFFFF',
      '#2C6FD0',
      '#E6D3AE',
      '#BE9F6C',
      'plank',
      '#2558B4',
      '#1F4FA8',
      '#3E7BE0',
      '#1F4FA8',
      '#3E7BE0',
      '#DCEBFA',
      '#FBFDFF',
    ),
    3: look(
      'lattice',
      '#FFF6E0',
      '#DDE9BF',
      '#FFFBF0',
      '#2E8B3A',
      '#D98F5E',
      '#F1DDBB',
      'terracotta',
      '#B3261E',
      '#2E8B3A',
      '#49A657',
      '#2E6B34',
      '#3F8F47',
      '#EAF4E2',
      '#FBF3E3',
    ),
    4: look(
      'satin',
      '#3A2E70',
      '#473A85',
      '#2B2350',
      '#E7B84B',
      '#3A3070',
      '#2B2358',
      'diamond',
      '#8A2768',
      '#4B2A7A',
      '#6A45A6',
      '#3A2A66',
      '#6444AC',
      '#57489A',
      '#F1E4FF',
    ),
    mint: look(
      'stripes',
      '#F4FFF9',
      '#D3F2E5',
      '#FFFFFF',
      '#2FB58B',
      '#F2FCF7',
      '#B9E8D5',
      'check',
      '#1E8C6A',
      '#2FB58B',
      '#5CD3A8',
      '#1E8C6A',
      '#3CC49A',
      '#E6F8F1',
      '#FFFDF8',
    ),
    berry: look(
      'stripes',
      '#FFF2F8',
      '#FBD3E4',
      '#FFFFFF',
      '#E0457B',
      '#FFF0F6',
      '#F6BFD6',
      'check',
      '#B8326A',
      '#E0457B',
      '#FF7DB4',
      '#B8326A',
      '#EC5C90',
      '#FDE9F2',
      '#FFFDF8',
    ),
    sunny: look(
      'stripes',
      '#FFFBEA',
      '#FFE9A8',
      '#FFFFFF',
      '#F5A300',
      '#FBE3A6',
      '#E3BC66',
      'plank',
      '#E07A1F',
      '#F09A16',
      '#FFC23D',
      '#D9771C',
      '#F29A2E',
      '#FFF6DC',
      '#FFFDF8',
    ),
    night: look(
      'satin',
      '#22394A',
      '#2C4A60',
      '#1A2E3B',
      '#3CE0D0',
      '#33566F',
      '#284559',
      'diamond',
      '#2B6E8C',
      '#155A6B',
      '#2A8FA8',
      '#155A6B',
      '#2A8FA8',
      '#3A6378',
      '#DDFBF7',
    ),
  };
})();
window.dinerRoomPieces = (stage, name) => {
  const { T, PITCH, paint, mesh, box, rod, tube, turned, drum, ball, group, at, painted, shoot } = stage,
    { pieces } = dinerObjects(stage),
    { plant, pot, ring, disc, turn, leaf, grillCart, patty, WHITE, DARK, GOLD, WOOD, LEAF, LEAF_LIGHT } = pieces,
    look = dinerLooks[name],
    UNIT = 1 / 18.75,
    SIN = Math.sin(PITCH),
    COS = Math.cos(PITCH),
    CHROME = paint('#C9CED6', 'metal');
  const tinted = (hex, amount) => {
    const color = new T.Color(hex);
    color.lerp(new T.Color(amount > 0 ? '#ffffff' : '#20101c'), Math.abs(amount));
    return '#' + color.getHexString();
  };
  const mixed = (a, b, part) => '#' + new T.Color(a).lerp(new T.Color(b), part).getHexString();
  const floorPiece = (w, d, material) => {
    const part = mesh(new T.PlaneGeometry(w, d), material);
    part.rotation.x = -Math.PI / 2;
    return part;
  };
  /* 32 by 32 units of floor, two by two tiles or four boards */
  const floor = () => {
    const size = 32 * UNIT,
      material = painted(1536, 1536, (c, w) => {
        if (look.pattern === 'plank') {
          const boards = 4,
            high = w / boards;
          for (let b = 0; b < boards; b++) {
            c.fillStyle = tinted(look.floor, [-0.02, 0.1, -0.06, 0.05][b]);
            c.fillRect(0, b * high, w, high);
            c.save();
            c.beginPath();
            c.rect(0, b * high, w, high);
            c.clip();
            c.strokeStyle = look.floor2;
            c.globalAlpha = 0.4;
            c.lineWidth = 5;
            for (let k = 0; k < 6; k++) {
              c.beginPath();
              for (let x = 0; x <= w; x += 16)
                c.lineTo(
                  x,
                  b * high +
                    (k + 0.5) * (high / 6) +
                    Math.sin((x / w) * Math.PI * 2 * (1 + (b % 2)) + b + k * 0.5) * 12,
                );
              c.stroke();
            }
            c.globalAlpha = 1;
            const cut = ((b * 0.37) % 1) * w;
            for (const x of [cut, (cut + w / 2) % w]) {
              c.fillStyle = tinted(look.floor2, -0.18);
              c.fillRect(x, b * high, 9, high);
              c.fillStyle = 'rgba(255,255,255,.35)';
              c.fillRect(x + 9, b * high, 7, high);
            }
            c.restore();
            c.fillStyle = tinted(look.floor2, -0.18);
            c.fillRect(0, b * high, w, 11);
            c.fillStyle = 'rgba(255,255,255,.4)';
            c.fillRect(0, b * high + 11, w, 9);
          }
          return;
        }
        if (look.pattern === 'mat') {
          /* woven straw: small bundles that lie across each other, sixteen by sixteen */
          const n = 16,
            part = w / n;
          for (let y = 0; y < n; y++)
            for (let x = 0; x < n; x++) {
              const lies = (x + y) % 2;
              for (let k = 0; k < 4; k++) {
                c.fillStyle = tinted(
                  mixed(look.floor, look.floor2, 0.12 + ((x * 7 + y * 3 + k) % 4) * 0.07),
                  lies ? 0.08 : -0.03,
                );
                const [a, b] = [x * part, y * part];
                c.beginPath();
                if (lies) c.roundRect(a + 1, b + (k * part) / 4 + 1, part - 2, part / 4 - 3, 7);
                else c.roundRect(a + (k * part) / 4 + 1, b + 1, part / 4 - 3, part - 2, 7);
                c.fill();
              }
            }
          c.fillStyle = look.rail;
          c.globalAlpha = 0.32;
          for (const at of [0.25, 0.75]) c.fillRect(0, w * at - 14, w, 28);
          c.globalAlpha = 1;
          return;
        }
        if (look.pattern === 'terracotta') {
          /* warm clay tiles, every second row shifted, with small cream ones in between */
          const n = 4,
            tile = w / n;
          c.fillStyle = tinted(look.floor2, -0.12);
          c.fillRect(0, 0, w, w);
          for (let y = 0; y < n; y++)
            for (let x = -1; x < n; x++) {
              const a = (x + (y % 2) / 2) * tile,
                b = y * tile,
                shade = [0, -0.07, 0.07, -0.03, 0.04][(((x + n) % n) * 3 + y * 2) % 5];
              c.fillStyle = tinted(look.floor, shade);
              c.beginPath();
              c.roundRect(a + 7, b + 9, tile - 14, tile - 18, 30);
              c.fill();
              c.fillStyle = 'rgba(255,255,255,.2)';
              c.fillRect(a + 34, b + 15, tile - 68, 8);
              c.fillStyle = look.floor2;
              c.beginPath();
              c.moveTo(a, b - 34);
              c.lineTo(a + 34, b);
              c.lineTo(a, b + 34);
              c.lineTo(a - 34, b);
              c.fill();
            }
          return;
        }
        const n = 2,
          tile = w / n;
        c.fillStyle = tinted(look.floor2, -0.12);
        c.fillRect(0, 0, w, w);
        for (let y = 0; y < n; y++)
          for (let x = 0; x < n; x++) {
            const a = x * tile,
              b = y * tile;
            c.fillStyle = look.pattern === 'check' && (x + y) % 2 ? mixed(look.floor, look.floor2, 0.62) : look.floor;
            c.beginPath();
            c.roundRect(a + 5, b + 8, tile - 10, tile - 16, 14);
            c.fill();
            if (look.pattern === 'diamond') {
              c.fillStyle = look.floor2;
              c.beginPath();
              c.moveTo(a + tile / 2, b + 40);
              c.lineTo(a + tile - 40, b + tile / 2);
              c.lineTo(a + tile / 2, b + tile - 40);
              c.lineTo(a + 40, b + tile / 2);
              c.fill();
              c.fillStyle = look.rail;
              c.globalAlpha = 0.5;
              c.beginPath();
              c.arc(a + tile / 2, b + tile / 2, 22, 0, 7);
              c.fill();
              c.globalAlpha = 1;
            }
            const shine = c.createLinearGradient(a, b, a + tile, b + tile);
            shine.addColorStop(0, look.wall === 'satin' ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.2)');
            shine.addColorStop(0.45, 'rgba(255,255,255,0)');
            shine.addColorStop(1, 'rgba(90,40,30,.07)');
            c.fillStyle = shine;
            c.beginPath();
            c.roundRect(a + 5, b + 8, tile - 10, tile - 16, 14);
            c.fill();
            c.fillStyle = look.wall === 'satin' ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.5)';
            c.fillRect(a + 18, b + 11, tile - 36, 9);
          }
      });
    return {
      things: floorPiece(size, size, material),
      view: { left: -size / 2, right: size / 2, bottom: (-size / 2) * SIN, top: (size / 2) * SIN },
    };
  };
  /* the carpet of the waiting line, 26 units wide; the same pattern again every 32 units */
  const carpet = () => {
    const long = 32 * UNIT,
      wide = 26 * UNIT,
      material = painted(1300, 1600, (c, w, h) => {
        c.fillStyle = tinted(look.carpet, -0.14);
        c.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 10) {
          c.fillStyle = (y / 10) % 2 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.05)';
          c.fillRect(0, y, w, 10);
        }
        for (let row = 0; row < 2; row++)
          for (let k = 0; k < 3; k++) {
            const x = w * (0.26 + k * 0.24),
              y = h * (0.25 + row * 0.5) + (k % 2 ? h * 0.25 : 0);
            for (const shift of [0, -h]) {
              c.fillStyle = tinted(look.carpet, -0.34);
              c.beginPath();
              c.moveTo(x, y + shift - 150);
              c.lineTo(x + 95, y + shift);
              c.lineTo(x, y + shift + 150);
              c.lineTo(x - 95, y + shift);
              c.fill();
              c.fillStyle = tinted(look.carpet, 0.12);
              c.beginPath();
              c.ellipse(x, y + shift, 34, 54, 0, 0, 7);
              c.fill();
            }
          }
        for (const [x, wideness, color] of [
          [0, 54, '#E9BE54'],
          [w - 54, 54, '#E9BE54'],
          [84, 14, '#F5DB94'],
          [w - 98, 14, '#F5DB94'],
        ]) {
          c.fillStyle = color;
          c.fillRect(x, 0, wideness, h);
        }
        c.fillStyle = 'rgba(120,70,10,.35)';
        c.fillRect(50, 0, 6, h);
        c.fillRect(w - 56, 0, 6, h);
      });
    return {
      things: floorPiece(wide, long, material),
      view: { left: -wide / 2, right: wide / 2, bottom: (-long / 2) * SIN, top: (long / 2) * SIN },
    };
  };
  /* the wall is 24 units high on the screen and repeats every 24 units */
  const HIGH = (24 * UNIT) / COS,
    WIDE = 24 * UNIT;
  const paper = () =>
    painted(1152, 1152, (c, w, h) => {
      c.fillStyle = look.paper;
      c.fillRect(0, 0, w, h);
      const kind = look.wall;
      if (kind === 'stripes')
        for (let k = 0; k < 6; k++) {
          c.fillStyle = look.paper2;
          c.fillRect((k * w) / 6, 0, w / 12, h);
        }
      if (kind === 'bamboo')
        for (let k = 0; k < 16; k++) {
          const x = (k * w) / 16,
            shine = c.createLinearGradient(x, 0, x + w / 16, 0);
          shine.addColorStop(0, look.paper2);
          shine.addColorStop(0.4, tinted(look.paper, 0.35));
          shine.addColorStop(1, tinted(look.paper2, -0.12));
          c.fillStyle = shine;
          c.fillRect(x, 0, w / 16, h);
          c.fillStyle = 'rgba(90,55,15,.55)';
          for (let y = (k * 331) % 420; y < h; y += 420) c.fillRect(x, y, w / 16, 8);
        }
      if (kind === 'planks')
        for (let y = 0; y < h; y += h / 8) {
          c.fillStyle = look.paper2;
          c.fillRect(0, y, w, 9);
          c.fillStyle = 'rgba(160,195,220,.18)';
          c.fillRect(0, y + 9, w, 26);
        }
      if (kind === 'lattice') {
        c.strokeStyle = look.paper2;
        c.lineWidth = 15;
        for (let k = -4; k < 9; k++) {
          c.beginPath();
          c.moveTo((k * w) / 4, 0);
          c.lineTo((k * w) / 4 + h, h);
          c.moveTo((k * w) / 4 + h, 0);
          c.lineTo((k * w) / 4, h);
          c.stroke();
        }
      }
      if (kind === 'satin')
        for (let y = 0; y < 4; y++)
          for (let x = 0; x < 4; x++) {
            const a = ((x + (y % 2) * 0.5 + 0.25) * w) / 4,
              b = ((y + 0.5) * h) / 4;
            c.fillStyle = look.paper2;
            c.beginPath();
            c.ellipse(a, b, 84, 118, 0, 0, 7);
            c.fill();
            c.fillStyle = look.rail;
            c.globalAlpha = 0.75;
            c.beginPath();
            for (let k = 0; k < 10; k++) {
              const r = k % 2 ? 10 : 26;
              c.lineTo(a + Math.sin(k * 0.628) * r, b - Math.cos(k * 0.628) * r);
            }
            c.fill();
            c.globalAlpha = 1;
          }
    });
  const wallModel = patches => {
    const all = [],
      panel = paint(look.panels, 'shiny'),
      rail = paint(look.rail, 'shiny');
    for (let p = -1; p <= patches; p++) {
      const x0 = p * WIDE,
        sheet = mesh(new T.PlaneGeometry(WIDE, HIGH), wallPaper);
      sheet.position.set(x0, HIGH / 2, 0);
      all.push(sheet);
      for (let k = 0; k < 2; k++) {
        const x = x0 + (k - 0.5) * (WIDE / 2);
        all.push(box(WIDE / 2 - 0.07, 0.3, 0.02, panel, x, 0.11, 0.015, 0.01));
        all.push(
          box(
            WIDE / 2 - 0.2,
            0.18,
            0.018,
            paint(tinted(look.panels, look.wall === 'satin' ? 0.1 : -0.06), 'shiny'),
            x,
            0.17,
            0.028,
            0.009,
          ),
        );
      }
      if (look.wall === 'planks')
        for (let k = 0; k < 6; k++)
          all.push(
            ball(0.107, k % 2 ? WHITE : rail, x0 + (k - 2.5) * (WIDE / 6), HIGH - 0.17, 0.06, 1, 0.7, 0.75),
            box(WIDE / 6, 0.17, 0.16, k % 2 ? WHITE : rail, x0 + (k - 2.5) * (WIDE / 6), HIGH - 0.17, 0.06, 0.004),
          );
      else if (look.wall === 'bamboo')
        for (let k = 0; k < 26; k++)
          all.push(
            turn(
              at(
                leaf(0.24 + (k % 4) * 0.02, 0.085, paint(['#D9B566', '#C79D4B', '#E6C77F'][k % 3])),
                x0 + (k - 12.5) * (WIDE / 26),
                HIGH + 0.02,
                0.05 + (k % 2) * 0.02,
              ),
              0,
              0,
              Math.PI + ((k % 3) - 1) * 0.1,
            ),
          );
      else if (look.wall === 'lattice')
        for (let k = 0; k < 22; k++)
          all.push(
            ball(
              0.05,
              k % 3 ? LEAF : LEAF_LIGHT,
              x0 + (k - 10.5) * (WIDE / 22),
              HIGH - 0.07 + Math.sin((k / 22) * Math.PI * 4) * 0.035,
              0.03,
              1,
              0.75,
              0.5,
            ),
            k % 4 === 1
              ? ball(
                  0.021,
                  paint(k % 8 === 1 ? '#FF7FB0' : '#FFFFFF', 'shiny'),
                  x0 + (k - 10.5) * (WIDE / 22),
                  HIGH - 0.09 + Math.sin((k / 22) * Math.PI * 4) * 0.035,
                  0.07,
                )
              : null,
          );
      else if (look.wall === 'satin')
        for (let k = 0; k < 3; k++)
          all.push(
            ball(0.215, paint(look.carpet), x0 + (k - 1) * (WIDE / 3), HIGH + 0.02, 0.02, 1, 0.95, 0.3),
            ball(0.022, rail, x0 + (k - 0.5) * (WIDE / 3), HIGH - 0.05, 0.1),
          );
      else
        for (let k = 0; k < 24; k++)
          for (let y = 0; y < 2; y++)
            all.push(
              box(
                WIDE / 24,
                WIDE / 24,
                0.02,
                (k + y) % 2 ? WHITE : rail,
                x0 + (k - 11.5) * (WIDE / 24),
                HIGH - 0.04 - y * (WIDE / 24) - 0.03,
                0.012,
                0.002,
              ),
            );
    }
    const long = WIDE * (patches + 2);
    all.push(
      box(
        long,
        0.1,
        0.045,
        paint(look.rail === '#E7B84B' ? '#E7B84B' : tinted(look.rail, -0.12), 'shiny'),
        (WIDE * (patches - 1)) / 2,
        0,
        0.022,
        0.012,
      ),
      box(long, 0.055, 0.05, rail, (WIDE * (patches - 1)) / 2, 0.43, 0.025, 0.014),
    );
    return group(all.filter(Boolean));
  };
  const wallPaper = paper();
  const wall = () => ({ things: wallModel(1), view: { left: -WIDE / 2, right: WIDE / 2, bottom: 0, top: 24 * UNIT } });
  /* the door is 1.12 wide; `open` turns both leaves inwards */
  const door = open => {
    const W = 0.98,
      H = 1.17,
      frame = paint(look.door, 'shiny'),
      leafPaint = paint(look.door2, 'shiny'),
      round = name === '4' || name === 'night',
      glass = painted(
        300,
        400,
        (c, w, h) => {
          const sky = c.createLinearGradient(0, 0, w, h);
          if (round) {
            sky.addColorStop(0, '#FFF3C9');
            sky.addColorStop(1, '#FFD98A');
          } else {
            sky.addColorStop(0, '#E9FAFF');
            sky.addColorStop(0.5, '#AEE0F5');
            sky.addColorStop(1, '#8CCDEB');
          }
          c.fillStyle = sky;
          c.fillRect(0, 0, w, h);
          c.fillStyle = 'rgba(255,255,255,.55)';
          c.beginPath();
          c.moveTo(w * 0.1, h * 0.75);
          c.lineTo(w * 0.65, 0);
          c.lineTo(w * 0.9, 0);
          c.lineTo(w * 0.3, h * 0.85);
          c.fill();
        },
        'shiny',
      );
    const wing = side => {
      const all = new T.Group(),
        wide = W / 2 - 0.012;
      const face = group(
        box(wide, H, 0.05, leafPaint, 0, 0, 0, 0.014),
        name === '2'
          ? group(
              at(ring(0.14, 0.024, GOLD), 0, 0.78, 0.028),
              at(mesh(new T.CircleGeometry(0.13, 40), glass), 0, 0.78, 0.03),
            )
          : group(
              box(0.34, 0.5, 0.02, frame, 0, 0.52, 0.02, 0.01),
              at(mesh(new T.PlaneGeometry(0.28, 0.44), glass), 0, 0.77, 0.033),
              box(0.012, 0.44, 0.01, frame, 0, 0.55, 0.033, 0.003),
            ),
        box(0.34, 0.3, 0.02, frame, 0, 0.1, 0.02, 0.01),
        box(0.28, 0.24, 0.02, leafPaint, 0, 0.13, 0.026, 0.01),
        rod([-side * 0.19, 0.44, 0.06], [-side * 0.19, 0.6, 0.06], 0.014, GOLD),
      );
      face.position.x = (-side * wide) / 2;
      all.add(face);
      all.position.set(side * (W / 2), 0, 0);
      all.rotation.y = side * open;
      return all;
    };
    const outside = mesh(
      new T.PlaneGeometry(W, H),
      painted(
        500,
        600,
        (c, w, h) => {
          const sky = c.createLinearGradient(0, 0, 0, h);
          for (const [stop, color] of round
            ? [
                [0, '#20184A'],
                [0.7, '#4A3A8A'],
                [1, '#6E58B8'],
              ]
            : [
                [0, '#9FDCF7'],
                [0.55, '#DDF5FF'],
                [0.56, '#A9DB8E'],
                [1, '#7FC56C'],
              ])
            sky.addColorStop(stop, color);
          c.fillStyle = sky;
          c.fillRect(0, 0, w, h);
          if (round) {
            c.fillStyle = '#FFF3C9';
            for (let k = 0; k < 16; k++) {
              c.beginPath();
              c.arc((k * 137) % w, (k * 71) % (h * 0.5), 3 + (k % 3) * 2, 0, 7);
              c.fill();
            }
            c.fillStyle = '#2B2358';
            for (const [x, high] of [
              [0, 210],
              [110, 290],
              [230, 180],
              [330, 260],
              [430, 200],
            ]) {
              c.fillRect(x, h * 0.8 - high, 96, high);
              c.fillStyle = '#FFD765';
              for (let k = 0; k < 6; k++)
                c.fillRect(x + 18 + (k % 2) * 38, h * 0.8 - high + 24 + (k >> 1) * 52, 20, 26);
              c.fillStyle = '#2B2358';
            }
          } else {
            /* trees along the street */
            for (const [x, size] of [
              [70, 78],
              [250, 62],
              [430, 84],
            ]) {
              c.fillStyle = '#8A5A34';
              c.fillRect(x - 9, h * 0.52, 18, h * 0.24);
              for (const [dx, dy, r, color] of [
                [0, 0, 1, '#4DA856'],
                [-0.5, 0.35, 0.7, '#4DA856'],
                [0.5, 0.35, 0.7, '#4DA856'],
                [-0.2, -0.25, 0.45, '#78C96E'],
              ]) {
                c.fillStyle = color;
                c.beginPath();
                c.arc(x + dx * size, h * 0.47 + dy * size, r * size * 0.8, 0, 7);
                c.fill();
              }
            }
          }
          c.fillStyle = round ? '#5A4C96' : '#E9DFCF';
          c.fillRect(0, h * 0.8, w, h * 0.2);
          c.fillStyle = round ? '#6E5EB0' : '#F7F0E4';
          c.fillRect(0, h * 0.8, w, 10);
        },
        'glow',
        { emissiveIntensity: 0.12 },
      ),
    );
    outside.position.set(0, H / 2, -0.5);
    return {
      things: group(
        outside,
        box(W, 0.01, 0.52, paint(round ? '#6E5EB0' : '#EDE4D4', 'soft'), 0, -0.012, -0.26, 0.004),
        wing(-1),
        wing(1),
        [-1, 1].map(x => box(0.075, H + 0.02, 0.13, frame, x * (W / 2 + 0.035), 0, 0.02, 0.02)),
        box(W + 0.18, 0.085, 0.15, frame, 0, H, 0.02, 0.025),
        box(W + 0.1, 0.02, 0.2, GOLD, 0, 0, 0.05, 0.008),
      ),
      view: { left: -0.62, right: 0.62, bottom: -0.06, top: 1.2 },
    };
  };
  /* kitchen and counter: 76.4 units wide, the origin on the floor in front of the counter */
  const LONG = 76.4 * UNIT;
  const kitchen = () => {
    const back = -1.75,
      tiles = painted(
        2048,
        1024,
        (c, w, h) => {
          c.fillStyle = tinted(look.tiles, -0.14);
          c.fillRect(0, 0, w, h);
          for (let y = 0, row = 0; y < h; y += 64, row++)
            for (let x = (row % 2) * -64, n = 0; x < w; x += 128, n++) {
              c.fillStyle = (row * 3 + n * 5) % 7 ? look.tiles : tinted(look.tiles, -0.06);
              c.beginPath();
              c.roundRect(x + 4, y + 4, 120, 56, 9);
              c.fill();
              c.fillStyle = 'rgba(255,255,255,.55)';
              c.fillRect(x + 12, y + 8, 104, 6);
            }
        },
        'shiny',
      ),
      sheet = mesh(new T.PlaneGeometry(LONG, 2), tiles),
      steel = paint('#D3D9E0', 'metal', { metalness: 0.35 }),
      steelDark = paint('#8D96A3', 'metal', { metalness: 0.35 }),
      knob = (x, y, z, c = '#E0343C') => at(turn(drum(0.022, 0.02, paint(c, 'shiny')), Math.PI / 2), x, y, z),
      from = -LONG / 2;
    sheet.position.set(0, 1, back);
    const spot = part => from + LONG * part,
      front = back + 0.42;
    const stove = x =>
      group(
        box(0.58, 0.6, 0.42, steel, x, 0, back + 0.21, 0.02),
        box(0.44, 0.27, 0.02, DARK, x, 0.1, front, 0.02),
        box(0.36, 0.17, 0.012, paint('#FFB35C', 'glow'), x, 0.15, front + 0.012, 0.01),
        box(0.6, 0.03, 0.44, DARK, x, 0.6, back + 0.21, 0.01),
        [-0.2, -0.07, 0.07, 0.2].map(k => knob(x + k, 0.5, front + 0.005)),
        turned(
          [
            [0, 0.63],
            [0.1, 0.63],
            [0.115, 0.65],
            [0.115, 0.8],
            [0, 0.8],
          ],
          paint('#3E7BE0', 'shiny'),
          x - 0.14,
          0,
          back + 0.2,
        ),
        drum(0.12, 0.02, steel, x - 0.14, 0.8, back + 0.2),
        ball(0.02, DARK, x - 0.14, 0.835, back + 0.2),
        turned(
          [
            [0, 0.63],
            [0.09, 0.63],
            [0.095, 0.72],
            [0, 0.72],
          ],
          paint('#E0343C', 'shiny'),
          x + 0.14,
          0,
          back + 0.2,
        ),
        rod([x + 0.23, 0.7, back + 0.2], [x + 0.36, 0.73, back + 0.24], 0.012, DARK),
      );
    const griddle = x =>
      group(
        box(0.74, 0.56, 0.42, steel, x, 0, back + 0.21, 0.02),
        box(0.78, 0.05, 0.46, steelDark, x, 0.55, back + 0.21, 0.015),
        box(0.68, 0.015, 0.36, paint('#3A3C44', 'shiny'), x, 0.598, back + 0.22, 0.006),
        [-0.24, -0.08, 0.08, 0.24].map(k => knob(x + k, 0.46, front + 0.005, '#F5A300')),
        box(0.74, 0.16, 0.03, steel, x, 0.6, back + 0.02, 0.01),
      );
    const fryer = x =>
      group(
        box(0.5, 0.58, 0.42, steel, x, 0, back + 0.21, 0.02),
        box(0.44, 0.02, 0.34, DARK, x, 0.575, back + 0.21, 0.006),
        [-0.11, 0.11].map(k =>
          group(
            box(0.17, 0.09, 0.2, steelDark, x + k, 0.57, back + 0.2, 0.01),
            Array.from({ length: 9 }, (_, n) =>
              turn(
                box(
                  0.02,
                  0.1,
                  0.02,
                  paint('#F5C34A', 'shiny'),
                  x + k - 0.05 + (n % 3) * 0.05,
                  0.62,
                  back + 0.15 + Math.floor(n / 3) * 0.05,
                  0.005,
                ),
                (n % 3) * 0.2 - 0.2,
                0,
                (n % 4) * 0.16 - 0.24,
              ),
            ),
            rod([x + k, 0.66, back + 0.3], [x + k, 0.72, back + 0.46], 0.011, DARK),
          ),
        ),
        [-0.1, 0.1].map(k => knob(x + k, 0.46, front + 0.005)),
      );
    const fridge = x =>
      group(
        box(0.5, 1.08, 0.44, paint('#E4E9EE', 'shiny'), x, 0, back + 0.22, 0.045),
        box(0.44, 0.012, 0.02, steelDark, x, 0.7, back + 0.435, 0.004),
        rod([x - 0.18, 0.76, back + 0.47], [x - 0.18, 0.95, back + 0.47], 0.013, CHROME),
        rod([x - 0.18, 0.5, back + 0.47], [x - 0.18, 0.65, back + 0.47], 0.013, CHROME),
        box(0.09, 0.07, 0.01, paint('#FFE14A'), x + 0.06, 0.84, back + 0.44, 0.003),
      );
    const shelf = (a, b) => {
      const middle = (a + b) / 2,
        y = 0.73,
        z = back + 0.1,
        plates = x =>
          Array.from({ length: 5 }, (_, k) => drum(0.085, 0.014, WHITE, x, y + 0.035 + k * 0.016, z, 0.006)),
        jar = (x, color) =>
          group(
            drum(0.045, 0.1, paint(color, 'shiny'), x, y + 0.035, z, 0.014),
            drum(0.042, 0.025, WOOD, x, y + 0.135, z, 0.006),
          );
      return group(
        box(b - a, 0.035, 0.22, WOOD, middle, y, z, 0.01),
        [a + 0.08, b - 0.08].map(x => box(0.03, 0.12, 0.12, WOOD, x, y - 0.12, back + 0.07, 0.01)),
        plates(a + 0.16),
        jar(a + 0.36, '#E8893A'),
        jar(a + 0.47, '#7DB04A'),
        jar(a + 0.58, '#D9483B'),
        plates(a + 0.78),
        at(pot(0.05, 0.08, paint('#D9774A', 'shiny')), b - 0.14, y + 0.035, z),
        at(plant(7, 0.11, 0.035, 0.08, 0.9), b - 0.14, y + 0.035, z),
      );
    };
    const z = back + 0.2,
      pineapple = (x, y, high = 1) =>
        group(
          ball(0.055, paint('#E9A52F', 'shiny'), x, y + 0.065, z, 1, 1.25, 1),
          at(plant(9, 0.1 * high, 0.03, 0.08, 0.55), x, y + 0.12, z),
        ),
      fish = (x, y, color) =>
        group(
          ball(0.06, paint(color, 'shiny'), x, y, z + 0.06, 1.7, 0.62, 0.6),
          turn(at(ball(0.035, paint(color, 'shiny'), 0, 0, 0, 0.7, 1.2, 0.4), x - 0.12, y, z + 0.06), 0, 0, 0),
          ball(0.009, DARK, x + 0.065, y + 0.012, z + 0.095),
        ),
      pan = (x, y, r, color) =>
        group(
          at(turn(drum(r, 0.035, paint(color, 'metal')), Math.PI / 2), x, y, back + 0.05),
          rod([x, y + r, back + 0.06], [x, y + r + 0.1, back + 0.06], 0.009, paint(color, 'metal')),
        ),
      hood = (x, color) =>
        group(
          box(0.7, 0.07, 0.4, paint(color, 'shiny'), x, 0.98, back + 0.2, 0.02),
          box(0.42, 0.5, 0.26, paint(color, 'shiny'), x, 1.03, back + 0.14, 0.02),
        );
    /* what stands on the left, on the wall in the middle and on the right: every restaurant cooks its own food */
    const KITCHENS = {
      0: {
        left: () => stove(spot(0.16)),
        middle: () => shelf(spot(0.43), spot(0.71)),
        right: () => [fryer(spot(0.765)), fridge(spot(0.9))],
      },
      /* fruit, bamboo and a wood fire */
      1: {
        left: () =>
          group(
            box(0.66, 0.5, 0.42, paint('#B8824A', 'shiny'), spot(0.16), 0, back + 0.21, 0.02),
            Array.from({ length: 8 }, (_, k) =>
              drum(
                0.036,
                0.5,
                paint(k % 2 ? '#D9B36C' : '#C79D4B', 'shiny'),
                spot(0.16) - 0.29 + k * 0.083,
                0,
                front + 0.01,
                0.01,
              ),
            ),
            box(0.74, 0.04, 0.48, WOOD, spot(0.16), 0.5, back + 0.22, 0.014),
            pineapple(spot(0.16) - 0.22, 0.54),
            pineapple(spot(0.16) - 0.07, 0.54, 0.9),
            [0, 1, 2].map(k =>
              ball(0.05, paint(['#FF8A3C', '#F5C23C', '#FF8A3C'][k], 'shiny'), spot(0.16) + 0.08 + k * 0.085, 0.585, z),
            ),
            ball(0.05, paint('#FF8A3C', 'shiny'), spot(0.16) + 0.14, 0.66, z),
          ),
        middle: () =>
          at(
            group(
              box(spot(0.71) - spot(0.43), 0.035, 0.22, WOOD, spot(0.57), 0.75, back + 0.1, 0.01),
              [0.46, 0.5, 0.54].map((a, k) =>
                group(
                  ball(0.06, paint('#7A4A26'), spot(a), 0.84, back + 0.1),
                  disc(0.045, WHITE, spot(a), 0.895, back + 0.1),
                  k === 1
                    ? rod(
                        [spot(a), 0.88, back + 0.1],
                        [spot(a) + 0.05, 1, back + 0.1],
                        0.008,
                        paint('#FF5E8A', 'shiny'),
                      )
                    : null,
                ),
              ),
              at(plant(9, 0.16, 0.05, 0.1, 0.9), spot(0.6), 0.8, back + 0.1),
              [0.64, 0.675].map((a, k) =>
                group(
                  drum(0.045, 0.14, paint(['#1FA89A', '#F0467A'][k], 'shiny'), spot(a), 0.785, back + 0.1, 0.02),
                  drum(0.02, 0.05, WOOD, spot(a), 0.925, back + 0.1, 0.006),
                ),
              ),
            ),
            0,
            -0.08,
            0,
          ),
        right: () => [
          fryer(spot(0.765)),
          at(plant(13, 0.42, 0.11, 0.2, 0.75), spot(0.91), 0.55, back + 0.22),
          at(pot(0.15, 0.55, paint('#8A5A2E', 'shiny')), spot(0.91), 0, back + 0.22),
        ],
      },
      /* the catch of the day on ice, a big pot for the lobster */
      2: {
        left: () =>
          group(
            box(0.7, 0.5, 0.42, paint('#2C6FD0', 'shiny'), spot(0.16), 0, back + 0.21, 0.02),
            box(0.74, 0.05, 0.48, WHITE, spot(0.16), 0.49, back + 0.22, 0.016),
            Array.from({ length: 15 }, (_, k) =>
              ball(
                0.045,
                paint('#E4F5FF', 'shiny'),
                spot(0.16) - 0.28 + (k % 8) * 0.08,
                0.55 + (k > 7 ? 0.02 : 0),
                z + (k > 7 ? 0.08 : -0.03),
                1,
                0.7,
                1,
              ),
            ),
            fish(spot(0.16) - 0.16, 0.62, '#FF9A76'),
            fish(spot(0.16) + 0.14, 0.62, '#7FB6DE'),
          ),
        middle: () =>
          at(
            group(
              box(spot(0.71) - spot(0.43), 0.035, 0.22, WHITE, spot(0.57), 0.75, back + 0.1, 0.01),
              turned(
                [
                  [0, 0.785],
                  [0.1, 0.785],
                  [0.105, 0.94],
                  [0, 0.94],
                ],
                paint('#E5383F', 'shiny'),
                spot(0.47),
                0,
                back + 0.11,
              ),
              at(turn(ring(0.11, 0.036, paint('#E5383F', 'shiny'))), spot(0.575), 0.94, back + 0.06),
              [0, 1, 2, 3].map(k =>
                at(turn(ring(0.11, 0.0375, WHITE, 0.5), 0, 0, k * 1.5708 + 0.5), spot(0.575), 0.94, back + 0.061),
              ),
              [0.645, 0.68].map((a, k) =>
                drum(0.045, 0.13, paint(['#F5C23C', '#3E7BE0'][k], 'shiny'), spot(a), 0.785, back + 0.1, 0.018),
              ),
            ),
            0,
            -0.08,
            0,
          ),
        right: () => [fryer(spot(0.765)), fridge(spot(0.9))],
      },
      /* a brick oven with a fire, herbs and garlic over the board */
      3: {
        left: () =>
          group(
            box(0.72, 0.52, 0.42, paint('#C96B4A', 'soft'), spot(0.16), 0, back + 0.21, 0.02),
            ball(0.36, paint('#D98260', 'soft'), spot(0.16), 0.52, back + 0.16, 1, 0.95, 0.62),
            Array.from({ length: 7 }, (_, k) => {
              const a = (k / 6) * Math.PI;
              return turn(
                at(
                  box(0.07, 0.1, 0.05, paint('#F0C9A8', 'soft'), 0, -0.05, 0, 0.012),
                  spot(0.16) + Math.cos(a) * 0.19,
                  0.55 + Math.sin(a) * 0.19,
                  back + 0.4,
                ),
                0,
                0,
                a - Math.PI / 2,
              );
            }),
            at(mesh(new T.CircleGeometry(0.155, 40, 0, Math.PI), paint('#3A1A12')), spot(0.16), 0.55, back + 0.395),
            [-0.07, 0, 0.07].map((x, k) =>
              ball(
                0.045,
                paint(['#FFB53C', '#FFD765', '#FF8A3C'][k], 'glow'),
                spot(0.16) + x,
                0.6,
                back + 0.4,
                0.7,
                1.3,
                0.3,
              ),
            ),
          ),
        middle: () =>
          group(
            shelf(spot(0.43), spot(0.71)),
            [0.45, 0.52, 0.59, 0.66].map((a, k) =>
              k % 2
                ? [0, 1, 2].map(n => ball(0.028, WHITE, spot(a) + (n % 2) * 0.02, 0.66 - n * 0.035, back + 0.16))
                : [-1, 0, 1].map(n =>
                    ball(
                      0.035,
                      n ? LEAF : LEAF_LIGHT,
                      spot(a) + n * 0.03,
                      0.64 + (n ? 0 : 0.02),
                      back + 0.16,
                      1,
                      1.2,
                      0.7,
                    ),
                  ),
            ),
          ),
        right: () => [
          stove(spot(0.765)),
          box(0.5, 1.02, 0.34, WOOD, spot(0.9), 0, back + 0.17, 0.02),
          Array.from({ length: 12 }, (_, k) =>
            at(
              turn(drum(0.045, 0.05, paint(k % 3 ? '#4B6B3A' : '#8A2A3A', 'shiny')), Math.PI / 2),
              spot(0.9) - 0.15 + (k % 4) * 0.1,
              0.56 + Math.floor(k / 4) * 0.15,
              back + 0.34,
            ),
          ),
        ],
      },
      /* dark steel, copper pans and a mirror with lights */
      4: {
        left: () => group(stove(spot(0.16)), hood(spot(0.16), '#E2B24A')),
        middle: () =>
          group(
            rod([spot(0.44), 1.02, back + 0.08], [spot(0.7), 1.02, back + 0.08], 0.012, GOLD),
            [0.46, 0.51, 0.56, 0.61, 0.66].map((a, k) =>
              pan(spot(a), 0.82 - (k % 2) * 0.02, 0.09 - (k % 3) * 0.014, '#E08A4E'),
            ),
          ),
        right: () => [
          fryer(spot(0.765)),
          box(0.5, 1.05, 0.4, paint('#2B2358', 'shiny'), spot(0.9), 0, back + 0.2, 0.03),
          box(0.4, 0.5, 0.02, paint('#F2C77A', 'shiny'), spot(0.9), 0.5, back + 0.4, 0.01),
          Array.from({ length: 8 }, (_, k) =>
            drum(
              0.026,
              0.13,
              paint(['#3F8F47', '#8A2A3A'][k % 2], 'shiny'),
              spot(0.9) - 0.13 + (k % 4) * 0.086,
              0.53 + (k >> 2) * 0.24,
              back + 0.42,
              0.012,
            ),
          ),
        ],
      },
    };
    const own = KITCHENS[name] || KITCHENS[name === 'night' ? 4 : 0];
    const trim = paint(look.front, 'shiny');
    return {
      things: group(
        sheet,
        floorPiece(LONG, 2, paint('#9A8D86')).translateY(0).translateZ(0),
        own.left(),
        griddle(spot(0.33)),
        own.middle(),
        box(1.1, 0.55, 0.36, steel, spot(0.575), 0, back + 0.18, 0.02),
        box(1.14, 0.03, 0.4, WHITE, spot(0.575), 0.55, back + 0.19, 0.01),
        [0, 1, 2].map(k =>
          ball(0.045, paint(['#E0343C', '#7DBB4A', '#F5A300'][k], 'shiny'), spot(0.53) + k * 0.085, 0.625, back + 0.16),
        ),
        box(0.24, 0.02, 0.16, WOOD, spot(0.63), 0.58, back + 0.2, 0.008),
        group(...[own.right()].flat(9)),
        /* the opening in the wall of the room */
        [-1, 1].map(x => box(0.11, 1.6, 0.2, trim, x * (LONG / 2 - 0.055), 0, -0.86, 0.03)),
        box(LONG, 0.13, 0.22, trim, 0, 1.28, -0.86, 0.035),
        box(LONG - 0.2, 0.02, 0.23, GOLD, 0, 1.272, -0.86, 0.008),
      ),
      view: { left: -LONG / 2, right: LONG / 2, bottom: 13 * UNIT, top: 30 * UNIT },
    };
  };
  const counter = () => {
    const wide = LONG + 3 * UNIT,
      front = paint(look.front, 'shiny'),
      light = paint(look.front2, 'shiny'),
      slab = paint(look.top, 'shiny', { roughness: 0.22 }),
      marble = mesh(
        new T.PlaneGeometry(wide - 0.06, 0.8),
        painted(
          2400,
          480,
          (c, w, h) => {
            c.fillStyle = look.top;
            c.fillRect(0, 0, w, h);
            c.strokeStyle = tinted(look.top, -0.16);
            for (let k = 0; k < 16; k++) {
              c.globalAlpha = 0.16 + (k % 3) * 0.07;
              c.lineWidth = 3 + (k % 4) * 3;
              c.beginPath();
              for (let y = 0; y <= h; y += 40) c.lineTo(((k * 173) % w) + y * 0.7 + Math.sin(y / 70 + k) * 30, y);
              c.stroke();
            }
            c.globalAlpha = 1;
            c.fillStyle = 'rgba(255,255,255,.7)';
            c.fillRect(0, h - 26, w, 12);
          },
          'shiny',
          { roughness: 0.22 },
        ),
      ),
      n = 13;
    marble.rotation.x = -Math.PI / 2;
    marble.position.set(0, 0.5215, -0.43);
    return {
      things: group(
        marble,
        box(LONG, 0.47, 0.72, front, 0, 0, -0.42, 0.02),
        Array.from({ length: n }, (_, k) =>
          box(LONG / n - 0.07, 0.31, 0.03, light, -LONG / 2 + ((k + 0.5) * LONG) / n, 0.09, -0.06, 0.014),
        ),
        box(LONG + 0.01, 0.06, 0.74, DARK, 0, 0, -0.42, 0.012),
        box(LONG + 0.02, 0.022, 0.75, GOLD, 0, 0.44, -0.42, 0.008),
        box(wide, 0.055, 0.86, slab, 0, 0.465, -0.43, 0.026),
      ),
      view: { left: -wide / 2 - 0.2, right: wide / 2 + 0.2, bottom: -0.12, top: 15.6 * UNIT },
      floor: true,
    };
  };
  return {
    floor,
    carpet,
    wall,
    door0: () => door(0),
    door1: () => door(0.75),
    door2: () => door(1.35),
    kitchen,
    counter,
  };
};
window.dinerRoomPictures = async (name, { only, passes = 24, scale = 220 } = {}) => {
  const stage = await dinerStage(),
    pieces = dinerRoomPieces(stage, name),
    result = {};
  for (const [piece, make] of Object.entries(pieces)) {
    if (only && !only.includes(piece)) continue;
    const { things, view, floor } = make(),
      canvas = stage.shoot(things, { ...view, scale, passes: /^(floor|carpet)$/.test(piece) ? 2 : passes, floor });
    result[piece] = { url: canvas.toDataURL('image/png'), left: view.left * scale, top: -view.top * scale };
  }
  return result;
};
