/*
 * Diner Rush: the pictures of the menus, built and lit like the room itself. What can stand in a restaurant is the
 * same thing as there, the rest (shoes, a cook's hat, a present) is made here.
 */
window.dinerIcons = (stage, objects) => {
  const { T, paint, mesh, box, rod, tube, drum, turned, ball, group, at, painted } = stage,
    { ring, turn, WHITE, GOLD, WOOD } = objects.pieces,
    common = objects.common,
    PINK = paint('#F0569B', 'shiny'),
    INK = paint('#4A3B78', 'shiny'),
    YELLOW = paint('#FFC62E', 'shiny'),
    STEEL = paint('#DCE3EA', 'metal', { metalness: 0.45, roughness: 0.24 });
  const cut = (points, deep, material, round = 0.02) => {
    const flat = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y))),
      shape = new T.ExtrudeGeometry(flat, {
        depth: deep,
        bevelEnabled: true,
        bevelSize: round,
        bevelThickness: round,
        bevelSegments: 6,
      });
    shape.translate(0, 0, -deep / 2);
    return mesh(shape, material);
  };
  const cookHat = () =>
    group(
      turned(
        [
          [0, 0],
          [0.15, 0],
          [0.16, 0.01],
          [0.155, 0.16],
          [0.15, 0.17],
          [0, 0.17],
        ],
        WHITE,
      ),
      Array.from({ length: 7 }, (_, k) =>
        ball(0.095, WHITE, Math.cos(k * 0.8976) * 0.12, 0.235, Math.sin(k * 0.8976) * 0.12),
      ),
      ball(0.15, WHITE, 0, 0.27, 0, 1, 0.8, 1),
      at(turn(ring(0.16, 0.012, PINK), Math.PI / 2), 0, 0.03, 0),
    );
  const shoe = () => {
    const side = new T.Shape();
    side.moveTo(-0.17, 0);
    side.lineTo(0.17, 0);
    side.quadraticCurveTo(0.24, 0.0, 0.225, 0.045);
    side.quadraticCurveTo(0.2, 0.085, 0.11, 0.09);
    side.quadraticCurveTo(0.03, 0.1, -0.03, 0.155);
    side.quadraticCurveTo(-0.07, 0.11, -0.12, 0.115);
    side.quadraticCurveTo(-0.17, 0.12, -0.19, 0.15);
    side.quadraticCurveTo(-0.2, 0.06, -0.17, 0);
    const upper = new T.ExtrudeGeometry(side, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.035,
      bevelSegments: 8,
      curveSegments: 16,
    });
    upper.translate(0, 0.05, -0.035);
    return group(
      mesh(upper, PINK),
      box(0.44, 0.055, 0.17, WHITE, 0.015, 0, 0, 0.027),
      [0.01, 0.05, 0.09].map(x => rod([x, 0.208 - x * 0.42, -0.05], [x, 0.208 - x * 0.42, 0.05], 0.011, WHITE)),
      at(ball(0.038, INK, 0, 0, 0, 1.15, 0.35, 1), -0.115, 0.195, 0),
      tube(
        [
          [-0.1, 0.1, 0.073],
          [-0.03, 0.095, 0.076],
          [0.04, 0.135, 0.07],
        ],
        0.013,
        WHITE,
      ),
    );
  };
  const cloche = () =>
    group(
      drum(0.24, 0.018, STEEL),
      turned(
        [
          [0.2, 0.018],
          [0.205, 0.03],
          [0.195, 0.1],
          [0.15, 0.17],
          [0.08, 0.205],
          [0, 0.212],
        ],
        STEEL,
      ),
      ball(0.026, GOLD, 0, 0.235, 0),
    );
  const clock = () =>
    group(
      at(turn(drum(0.2, 0.07, PINK), Math.PI / 2), 0, 0.24, -0.03),
      at(
        turn(
          mesh(
            new T.CircleGeometry(0.165, 48),
            painted(300, 300, (ctx, w) => {
              ctx.fillStyle = '#FFFDF8';
              ctx.fillRect(0, 0, w, w);
              ctx.translate(w / 2, w / 2);
              ctx.lineCap = 'round';
              for (let k = 0; k < 12; k++) {
                ctx.rotate(Math.PI / 6);
                ctx.fillStyle = '#B9AED2';
                ctx.fillRect(-4, -130, 8, k % 3 === 2 ? 26 : 14);
              }
              ctx.strokeStyle = '#4A3B78';
              ctx.lineWidth = 17;
              ctx.beginPath();
              ctx.moveTo(0, -92);
              ctx.lineTo(0, 0);
              ctx.lineTo(54, 30);
              ctx.stroke();
            }),
          ),
        ),
        0,
        0.24,
        0.042,
      ),
      [-0.12, 0.12].map(x => ball(0.055, GOLD, x, 0.44, 0, 1, 0.8, 1)),
      [-0.1, 0.1].map(x => rod([x, 0.08, 0], [x * 1.4, 0.01, 0], 0.018, GOLD)),
    );
  const star = (r = 0.2, material = YELLOW) =>
    cut(
      Array.from({ length: 10 }, (_, k) => {
        const a = (k * Math.PI) / 5 + Math.PI / 2,
          long = k % 2 ? r * 0.56 : r;
        return [Math.cos(a) * long, Math.sin(a) * long + r];
      }),
      0.05,
      material,
      0.035,
    );
  const sign = () =>
    group(
      box(0.5, 0.26, 0.06, PINK, 0, 0.17, 0, 0.03),
      box(0.42, 0.18, 0.02, paint('#FFF3DC', 'shiny'), 0, 0.21, 0.032, 0.02),
      at(star(0.075), 0, 0.225, 0.05),
      [-0.155, 0.155].map(x => at(star(0.05, PINK), x, 0.25, 0.045)),
      [-0.17, 0.17].map(x => rod([x, 0.01, 0], [x, 0.2, 0], 0.018, GOLD)),
      Array.from({ length: 9 }, (_, k) => ball(0.016, YELLOW, -0.22 + k * 0.055, 0.44, 0.02)),
    );
  const present = () =>
    group(
      box(0.36, 0.24, 0.32, PINK, 0, 0, 0, 0.025),
      box(0.4, 0.08, 0.36, paint('#FF8FC0', 'shiny'), 0, 0.23, 0, 0.025),
      box(0.07, 0.315, 0.368, YELLOW, 0, 0, 0, 0.01),
      [-1, 1].map(k => at(turn(ring(0.065, 0.022, YELLOW), 0, 0, 0), k * 0.075, 0.36, 0)),
      ball(0.035, YELLOW, 0, 0.335, 0.01),
    );
  const house = () =>
    group(
      box(0.44, 0.27, 0.3, paint('#FFF1DA', 'shiny'), 0, 0, 0, 0.02),
      box(0.5, 0.07, 0.36, PINK, 0, 0.27, 0, 0.025),
      at(star(0.07), 0, 0.33, 0.1),
      box(0.11, 0.18, 0.02, INK, -0.1, 0, 0.15, 0.01),
      box(0.15, 0.11, 0.02, paint('#9BDCF7', 'shiny'), 0.09, 0.08, 0.15, 0.01),
      Array.from({ length: 5 }, (_, k) =>
        box(0.085, 0.045, 0.09, k % 2 ? WHITE : PINK, -0.172 + k * 0.086, 0.215, 0.18, 0.015),
      ),
    );
  const menuCard = () =>
    group(
      [-1, 1].map(k =>
        at(
          group(
            box(0.2, 0.34, 0.016, PINK, k * 0.1, 0, 0, 0.007),
            at(
              mesh(
                new T.PlaneGeometry(0.168, 0.3),
                painted(168, 300, (ctx, w, h) => {
                  ctx.fillStyle = '#FFFBF0';
                  ctx.fillRect(0, 0, w, h);
                  ctx.fillStyle = k < 0 ? '#F0569B' : '#F5A623';
                  ctx.fillRect(44, 24, 80, 20);
                  ctx.fillStyle = '#BDB2D4';
                  for (let n = 0; n < 6; n++) ctx.fillRect(24, 74 + n * 34, n % 2 ? 84 : 118, 13);
                }),
              ),
              k * 0.1,
              0.17,
              0.0095,
            ),
          ),
          0,
          0.02,
          0,
          k * -0.32,
        ),
      ),
    );
  const smile = () =>
    group(
      ball(0.2, YELLOW, 0, 0.2, 0),
      [-0.07, 0.07].map(x => ball(0.024, INK, x, 0.245, 0.185, 1, 1.4, 0.6)),
      tube(
        [
          [-0.1, 0.175, 0.175],
          [-0.05, 0.125, 0.19],
          [0, 0.108, 0.192],
          [0.05, 0.125, 0.19],
          [0.1, 0.175, 0.175],
        ],
        0.014,
        INK,
      ),
      [-0.13, 0.13].map(x => ball(0.03, paint('#FF9A76', 'shiny'), x, 0.19, 0.145, 1, 0.7, 0.4)),
    );
  const tray = () =>
    group(
      drum(0.27, 0.014, STEEL),
      at(turn(ring(0.265, 0.014, STEEL), Math.PI / 2), 0, 0.016, 0),
      at(common.cup(), -0.1, 0.018, 0.06),
      at(common.cup(), 0.1, 0.018, 0.08),
      at(common.shake(), 0.02, 0.018, -0.08),
    );
  const tub = () =>
    group(
      box(0.42, 0.17, 0.3, paint('#6CC4EE', 'shiny'), 0, 0, 0, 0.035),
      box(0.47, 0.03, 0.35, paint('#8FD6F6', 'shiny'), 0, 0.15, 0, 0.015),
      box(0.38, 0.01, 0.26, paint('#3E93BD'), 0, 0.174, 0, 0.005),
      [
        [-0.08, 0.02, 0.35],
        [0.03, -0.03, 0.15],
        [0.12, 0.03, -0.3],
      ].map(([x, z, a]) => at(turn(common.plate(), Math.PI / 2 - 0.35, a, 0), x, 0.2, z)),
    );
  const bolt = () =>
    cut(
      [
        [0.03, 0.42],
        [-0.15, 0.17],
        [-0.03, 0.17],
        [-0.07, 0],
        [0.15, 0.26],
        [0.03, 0.26],
        [0.11, 0.42],
      ],
      0.05,
      paint('#FFB31F', 'shiny'),
      0.02,
    );
  const moon = () => {
    const outside = Array.from({ length: 25 }, (_, k) => {
        const a = 0.75 + (k / 24) * 4.5;
        return [Math.cos(a) * 0.2, Math.sin(a) * 0.2 + 0.2];
      }),
      inside = Array.from({ length: 23 }, (_, k) => {
        const a = 5.05 - ((k + 1) / 24) * 3.9;
        return [Math.cos(a) * 0.155 + 0.105, Math.sin(a) * 0.155 + 0.2];
      });
    return cut([...outside, ...inside], 0.05, paint('#8D63E0', 'shiny'), 0.018);
  };
  const crown = () =>
    group(
      cut(
        [
          [-0.18, 0],
          [0.18, 0],
          [0.22, 0.22],
          [0.1, 0.12],
          [0, 0.27],
          [-0.1, 0.12],
          [-0.22, 0.22],
        ],
        0.08,
        YELLOW,
        0.025,
      ),
      [
        [-0.22, 0.25],
        [0, 0.3],
        [0.22, 0.25],
      ].map(([x, y]) => ball(0.033, PINK, x, y, 0)),
      [-0.1, 0, 0.1].map(x => ball(0.024, x ? PINK : paint('#58B7E8', 'shiny'), x, 0.05, 0.065)),
    );
  const trophy = () =>
    group(
      drum(0.12, 0.05, INK),
      drum(0.035, 0.12, YELLOW, 0, 0.04, 0),
      turned(
        [
          [0, 0.14],
          [0.06, 0.15],
          [0.13, 0.23],
          [0.15, 0.36],
          [0.14, 0.37],
          [0, 0.33],
        ],
        YELLOW,
      ),
      [-1, 1].map(k => at(ring(0.07, 0.018, YELLOW), k * 0.15, 0.28, 0)),
      at(star(0.055, WHITE), 0, 0.21, 0.135),
    );
  const burger = () => {
    const bun = paint('#E9A04B', 'shiny', { roughness: 0.45 });
    return group(
      drum(0.2, 0.07, bun, 0, 0, 0, 0.03),
      [0.07, 0.175].map(y => drum(0.212, 0.055, paint('#7A4327', 'shiny', { roughness: 0.55 }), 0, y, 0, 0.025)),
      at(box(0.33, 0.016, 0.33, paint('#FFC93C', 'shiny'), 0, 0, 0, 0.008), 0, 0.125, 0, 0.6),
      Array.from({ length: 14 }, (_, k) =>
        ball(
          0.045,
          paint('#7CC653', 'shiny'),
          Math.cos(k * 0.449) * 0.19,
          0.155,
          Math.sin(k * 0.449) * 0.19,
          1,
          0.4,
          1,
        ),
      ),
      turned(
        [
          [0, 0.24],
          [0.2, 0.24],
          ...Array.from({ length: 13 }, (_, k) => [Math.cos(k * 0.1309) * 0.212, 0.26 + Math.sin(k * 0.1309) * 0.15]),
        ],
        bun,
      ),
      [
        [0, 0.02],
        [-0.09, 0.05],
        [0.09, 0.06],
        [-0.04, 0.12],
        [0.05, 0.13],
        [0.13, -0.02],
        [-0.13, -0.02],
      ].map(([x, z]) => ball(0.014, WHITE, x, 0.262 + 0.15 * Math.sqrt(1 - (x * x + z * z) / 0.045), z, 1, 0.6, 1.5)),
    );
  };
  const from = name => () => common[name](),
    own = name => () => objects.EQUIPMENT[name][1]();
  /* [how it is made, how far it is turned] */
  return {
    shoes: [() => group(at(shoe(), 0.03, 0, 0.13), at(shoe(), -0.05, 0, -0.1)), -0.5],
    oven: [cookHat, 0],
    tray: [tray, 0],
    snack: [from('snack3'), 0],
    bench: [from('bench'), 0.3],
    menu: [menuCard, 0],
    coffee: [from('cup'), 0],
    sign: [sign, -0.2],
    pad: [from('clip'), 0],
    serve: [smile, -0.15],
    clear: [tub, 0.3],
    station: [() => group(at(cookHat(), -0.13, 0, -0.1), at(cookHat(), 0.13, 0, 0.12)), 0],
    tables: [() => objects.restaurant(0).table2(), 0],
    equip: [clock, -0.25],
    host: [from('podium'), 0.3],
    skill: [cloche, 0],
    flame: [() => objects.flame(0, 0, 0), 0],
    gift: [present, 0.4],
    jar: [from('jar'), 0],
    house: [house, -0.35],
    star: [star, -0.2],
    bolt: [bolt, -0.2],
    moon: [moon, -0.2],
    crown: [crown, -0.15],
    trophy: [trophy, -0.15],
    ...Object.fromEntries(Object.keys(objects.EQUIPMENT).map(name => [name, [own(name), 0]])),
    grill: [burger, 0],
  };
};
/* every picture in a square of `size` pixels, standing in the middle */
window.dinerIconPictures = async ({ only, size = 128, passes = 24 } = {}) => {
  const stage = await dinerStage(),
    icons = dinerIcons(stage, dinerObjects(stage)),
    result = {};
  for (const [name, [make, yaw]] of Object.entries(icons)) {
    if (only && !only.includes(name)) continue;
    const thing = stage.group(make());
    thing.rotation.y = yaw;
    const frame = stage.frameOf(thing, 0),
      side = Math.max(frame.right - frame.left, frame.top - frame.bottom) * 1.06,
      x = (frame.left + frame.right) / 2,
      y = (frame.top + frame.bottom) / 2;
    result[name] = stage
      .shoot(thing, {
        left: x - side / 2,
        right: x + side / 2,
        bottom: y - side / 2,
        top: y + side / 2,
        scale: size / side,
        passes,
      })
      .toDataURL('image/png');
  }
  return result;
};
