/*
 * Diner Rush: everything that stands, lies or is carried in the room, in metres, its origin on the floor (or on the
 * table) in the middle. dinerObjects(stage).common is the same in every restaurant, .restaurant(r) belongs to one.
 */
window.dinerObjects = stage => {
  const { T, paint, mesh, box, rod, tube, turned, drum, ball, group, at, painted, shadowOnly } = stage,
    furniture = dinerFurniture(stage),
    { chair, table, TABLE, SEAT_PLACES, CHROME, grain, wood } = furniture,
    WHITE = paint('#FFFDF8', 'shiny'),
    DARK = paint('#3C3844', 'shiny'),
    GOLD = paint('#EDBE4E', 'metal'),
    COIN = paint('#FFCB32', 'shiny'),
    WOOD = paint('#A8662F', 'shiny', { roughness: 0.5 }),
    DARK_WOOD = paint('#7A4422', 'shiny', { roughness: 0.5 }),
    LEAF = paint('#3E9E4B'),
    LEAF_LIGHT = paint('#63BE5B');
  const turn = (thing, x = 0, y = 0, z = 0) => {
    thing.rotation.set(x, y, z);
    return thing;
  };
  const ring = (r, thick, material, arc = Math.PI * 2) => mesh(new T.TorusGeometry(r, thick, 16, 48, arc), material);
  const disc = (r, material, x, y, z) => {
    const part = mesh(new T.CircleGeometry(r, 48), material);
    part.rotation.x = -Math.PI / 2;
    part.position.set(x, y, z);
    return part;
  };
  /* a flat picture standing up, facing the camera */
  const panel = (w, h, draw, x, y, z, kind = 'shiny') => {
    const part = mesh(new T.PlaneGeometry(w, h), painted(Math.round(w * 900), Math.round(h * 900), draw, kind));
    part.position.set(x, y, z);
    return part;
  };
  const leaf = (long, wide, material) => {
    const shape = new T.SphereGeometry(1, 18, 12);
    shape.scale(wide / 2, long / 2, 0.008);
    shape.translate(0, long / 2, 0);
    const spots = shape.attributes.position;
    for (let n = 0; n < spots.count; n++) {
      const y = spots.getY(n) / long;
      spots.setZ(n, spots.getZ(n) + y * y * long * 0.35);
    }
    shape.computeVertexNormals();
    return mesh(shape, material);
  };
  const plant = (leaves, long, wide, high, spread = 0.85) =>
    group(
      Array.from({ length: leaves }, (_, k) => {
        const one = leaf(long * (0.8 + 0.3 * ((k * 7) % 5) * 0.2), wide, k % 3 ? LEAF : LEAF_LIGHT);
        one.rotation.order = 'YXZ';
        one.rotation.set(spread * (0.35 + ((k * 3) % 5) * 0.17), k * 2.4, 0);
        one.position.y = high;
        return one;
      }),
    );
  const pot = (r, h, material) =>
    group(
      turned(
        [
          [0, 0],
          [r * 0.68, 0],
          [r * 0.72, 0.01],
          [r * 0.95, h - 0.03],
          [0, h - 0.03],
        ],
        material,
      ),
      turned(
        [
          [r * 0.9, h - 0.045],
          [r * 1.06, h - 0.045],
          [r * 1.08, h - 0.005],
          [r * 0.9, h],
          [r * 0.85, h - 0.02],
        ],
        material,
      ),
      disc(r * 0.88, paint('#5A3A26'), 0, h - 0.022, 0),
    );
  const plate = (r = 0.095, rim = '#FFFDF8') =>
    group(
      turned(
        [
          [0, 0],
          [r * 0.6, 0],
          [r * 0.72, 0.006],
          [r, 0.016],
          [r * 0.99, 0.02],
          [r * 0.7, 0.012],
          [0, 0.01],
        ],
        WHITE,
      ),
      rim === '#FFFDF8' ? null : at(turn(ring(r * 0.93, 0.0035, paint(rim, 'shiny')), Math.PI / 2), 0, 0.0175, 0),
    );
  const fork = () =>
    group(
      box(0.008, 0.004, 0.08, CHROME, 0, 0, 0.02, 0.002),
      box(0.02, 0.004, 0.02, CHROME, 0, 0, -0.03, 0.002),
      [-0.007, 0, 0.007].map(x => box(0.0035, 0.004, 0.03, CHROME, x, 0, -0.05, 0.0015)),
    );
  const laid = napkin =>
    group(
      plate(0.092, napkin),
      (() => {
        const cloth = turned(
          [
            [0.03, 0],
            [0.02, 0.03],
            [0.004, 0.075],
            [0, 0.078],
          ],
          paint(napkin),
        );
        cloth.scale.z = 0.7;
        cloth.position.y = 0.012;
        return cloth;
      })(),
      at(fork(), -0.115, 0, 0.005),
    );
  /* eaten: sauce and bones on the plate, the fork thrown on it, and for one plate a crumpled napkin and crumbs beside it */
  const dirty = count => {
    const top = count * 0.017;
    return group(
      Array.from({ length: count }, (_, k) => at(plate(0.088 - (k % 2) * 0.004), (k % 2) * 0.008, k * 0.017, 0)),
      disc(0.05, paint('#C8452E', 'shiny'), -0.012, top - 0.004, 0.004),
      disc(0.022, paint('#C8452E', 'shiny'), 0.042, top - 0.0035, -0.024),
      [
        [-0.035, 0.012, '#B8742B', 0.019],
        [0.012, -0.032, '#5FA845', 0.016],
        [0.036, 0.03, '#E0A83C', 0.014],
        [-0.006, 0.04, '#7A4A22', 0.011],
      ].map(([x, z, c, r]) => ball(r, paint(c, 'shiny'), x, top + 0.004, z, 1.3, 0.7, 1)),
      at(turn(fork(), 0.18, 0.7, 0), 0.04, top + 0.008, 0.02),
      count > 1
        ? null
        : group(
            [
              [0.118, 0.022, 0.026],
              [0.137, 0.018, 0.02],
              [0.124, 0.034, 0.018],
            ].map(([x, y, r], k) =>
              ball(r, paint(k % 2 ? '#FFE3EC' : '#FFFFFF'), x, y, 0.02 - k * 0.014, 1.15, 0.8, 1),
            ),
            [
              [-0.11, 0.03],
              [-0.123, -0.01],
              [0.06, 0.1],
              [-0.06, 0.098],
              [0.0, 0.108],
            ].map(([x, z], k) => ball(0.006 + (k % 2) * 0.003, paint('#B8742B'), x, 0.004, z)),
          ),
    );
  };
  const cup = (x = 0, z = 0) =>
    group(
      turned(
        [
          [0, 0],
          [0.045, 0],
          [0.075, 0.012],
          [0.074, 0.016],
          [0.04, 0.008],
          [0, 0.008],
        ],
        WHITE,
        x,
        0,
        z,
      ),
      turned(
        [
          [0, 0.01],
          [0.028, 0.01],
          [0.042, 0.03],
          [0.047, 0.085],
          [0.043, 0.085],
          [0.038, 0.035],
          [0, 0.03],
        ],
        WHITE,
        x,
        0,
        z,
      ),
      disc(0.043, paint('#6B3A1E', 'shiny'), x, 0.076, z),
      at(ring(0.02, 0.0065, WHITE), x + 0.055, 0.05, z),
    );
  const shake = () =>
    group(
      turned(
        [
          [0, 0],
          [0.04, 0],
          [0.042, 0.008],
          [0.014, 0.02],
          [0.014, 0.035],
          [0.034, 0.06],
          [0.048, 0.17],
          [0, 0.17],
        ],
        paint('#FFB3CC', 'shiny'),
      ),
      ball(0.048, WHITE, 0, 0.178, 0, 1, 0.55, 1),
      ball(0.034, WHITE, 0.004, 0.205, 0, 1, 0.7, 1),
      ball(0.014, paint('#E0343C', 'shiny'), 0, 0.235, 0),
      rod([0.022, 0.16, 0], [0.05, 0.27, 0], 0.006, paint('#E0343C', 'shiny')),
    );
  const clipboard = () =>
    turn(
      group(
        box(0.13, 0.18, 0.012, WOOD, 0, 0, 0, 0.006),
        panel(
          0.108,
          0.145,
          (c, w, h) => {
            c.fillStyle = '#FFFEF8';
            c.fillRect(0, 0, w, h);
            c.fillStyle = '#9AA4B5';
            for (let k = 0; k < 4; k++) c.fillRect(w * 0.14, h * (0.24 + k * 0.17), w * (k % 2 ? 0.5 : 0.72), h * 0.05);
          },
          0,
          0.082,
          0.0125,
          'soft',
        ),
        box(0.05, 0.022, 0.016, CHROME, 0, 0.162, 0.004, 0.006),
      ),
      -0.25,
    );
  /* notes and coins on a little tray with a gold rim: the tip, easy to see from across the room */
  const money = () =>
    group(
      drum(0.125, 0.012, paint('#F3C24B', 'shiny'), 0, 0, 0, 0.006),
      drum(0.11, 0.006, WHITE, 0, 0.01, 0, 0.003),
      [
        [-0.035, 0.5, 0],
        [0.012, 0.08, 1],
        [0.045, -0.35, 2],
      ].map(([x, a, k]) => {
        const note = new T.Mesh(
          new T.BoxGeometry(0.15, 0.005, 0.078),
          painted(480, 248, (c, w, h) => {
            c.fillStyle = k % 2 ? '#5FD07A' : '#3DBB60';
            c.fillRect(0, 0, w, h);
            c.strokeStyle = '#E4FBE2';
            c.lineWidth = 20;
            c.strokeRect(24, 24, w - 48, h - 48);
            c.fillStyle = '#E4FBE2';
            c.beginPath();
            c.arc(w / 2, h / 2, 66, 0, 7);
            c.fill();
          }),
        );
        note.position.set(x, 0.026 + k * 0.01, -0.02);
        note.rotation.set(0.28, a, 0);
        return note;
      }),
      [0, 1, 2, 3].map(k => drum(0.031, 0.013, COIN, 0.05 + (k % 2) * 0.004, 0.03 + k * 0.013, 0.052, 0.004)),
      [0, 1].map(k => drum(0.031, 0.013, COIN, -0.022, 0.03 + k * 0.013, 0.068, 0.004)),
    );
  const numberStand = () =>
    group(
      turned(
        [
          [0, 0],
          [0.05, 0],
          [0.052, 0.006],
          [0.02, 0.014],
          [0.007, 0.022],
          [0.007, 0.12],
          [0, 0.12],
        ],
        CHROME,
      ),
      box(0.14, 0.14, 0.014, WHITE, 0, 0.11, 0, 0.007),
      box(0.15, 0.022, 0.018, paint('#E0343C', 'shiny'), 0, 0.243, 0, 0.007),
    );
  const podium = () =>
    group(
      box(0.44, 0.05, 0.32, DARK_WOOD, 0, 0, 0, 0.015),
      box(0.36, 0.5, 0.25, WOOD, 0, 0.045, 0, 0.02),
      box(0.27, 0.34, 0.02, paint('#C88442', 'shiny'), 0, 0.12, 0.122, 0.01),
      at(turn(box(0.48, 0.05, 0.36, DARK_WOOD, 0, 0, 0, 0.018), 0.3), 0, 0.57, 0),
      at(turn(box(0.3, 0.02, 0.22, paint('#E0343C', 'shiny'), 0, 0, 0, 0.007), 0.3), 0, 0.605, 0.005),
      at(turn(box(0.27, 0.012, 0.19, WHITE, 0, 0, 0, 0.005), 0.3), 0, 0.62, 0.01),
      (() => {
        const shape = new T.Shape();
        shape.moveTo(0, -0.07);
        shape.bezierCurveTo(-0.11, 0.0, -0.085, 0.085, 0, 0.038);
        shape.bezierCurveTo(0.085, 0.085, 0.11, 0.0, 0, -0.07);
        const heart = mesh(
          new T.ExtrudeGeometry(shape, {
            depth: 0.012,
            bevelSize: 0.01,
            bevelThickness: 0.01,
            bevelSegments: 5,
            curveSegments: 20,
          }),
          paint('#F0405F', 'shiny'),
        );
        heart.position.set(0, 0.29, 0.135);
        return heart;
      })(),
    );
  /* a small trolley with a tub for the dishes; a few plates always stand in it */
  const TUB = paint('#F4F7FA', 'shiny'),
    TUB_SIDE = paint('#7CC4E8', 'shiny');
  const cart = () =>
    group(
      [-1, 1].flatMap(x =>
        [-1, 1].map(z => rod([x * 0.21, 0.05, z * 0.11], [x * 0.21, 0.36, z * 0.11], 0.012, CHROME)),
      ),
      [-1, 1].flatMap(x => [-1, 1].map(z => ball(0.034, DARK, x * 0.21, 0.034, z * 0.11, 0.6, 1, 1))),
      box(0.47, 0.02, 0.27, CHROME, 0, 0.12, 0, 0.009),
      box(0.5, 0.16, 0.03, TUB_SIDE, 0, 0.33, 0.135, 0.014),
      box(0.5, 0.16, 0.03, TUB_SIDE, 0, 0.33, -0.135, 0.014),
      box(0.03, 0.16, 0.29, TUB_SIDE, -0.235, 0.33, 0, 0.014),
      box(0.03, 0.16, 0.29, TUB_SIDE, 0.235, 0.33, 0, 0.014),
      box(0.47, 0.03, 0.27, TUB_SIDE, 0, 0.33, 0, 0.01),
      box(0.53, 0.025, 0.045, TUB, 0, 0.475, 0.14, 0.012),
      box(0.53, 0.025, 0.045, TUB, 0, 0.475, -0.14, 0.012),
      box(0.045, 0.025, 0.3, TUB, -0.242, 0.475, 0, 0.012),
      box(0.045, 0.025, 0.3, TUB, 0.242, 0.475, 0, 0.012),
      [0, 1, 2].map(k => at(plate(0.085), -0.11, 0.37 + k * 0.018, 0.0)),
      rod([0.24, 0.44, -0.1], [0.31, 0.56, -0.1], 0.011, CHROME),
      rod([0.24, 0.44, 0.1], [0.31, 0.56, 0.1], 0.011, CHROME),
      rod([0.31, 0.56, -0.12], [0.31, 0.56, 0.12], 0.014, TUB_SIDE),
    );
  const highChair = () => {
    const red = paint('#E5383F', 'shiny');
    return group(
      [-1, 1].flatMap(x => [-1, 1].map(z => rod([x * 0.13, 0.015, z * 0.13], [x * 0.085, 0.3, z * 0.08], 0.014, WOOD))),
      rod([-0.118, 0.11, 0.11], [0.118, 0.11, 0.11], 0.01, WOOD),
      box(0.23, 0.035, 0.22, red, 0, 0.29, 0, 0.015),
      turn(box(0.22, 0.22, 0.035, red, 0, 0.32, -0.105, 0.017), -0.08),
      [-1, 1].map(x => box(0.03, 0.1, 0.2, red, x * 0.11, 0.3, 0, 0.014)),
      box(0.28, 0.024, 0.15, WHITE, 0, 0.4, 0.11, 0.012),
    );
  };
  const coffeeMachine = (color = '#DE2F38') => {
    const red = paint(color, 'shiny');
    return group(
      box(0.34, 0.05, 0.26, DARK, 0, 0, 0, 0.018),
      box(0.33, 0.42, 0.1, red, 0, 0.04, -0.08, 0.02),
      box(0.36, 0.13, 0.26, red, 0, 0.36, 0, 0.03),
      box(0.3, 0.025, 0.2, CHROME, 0, 0.485, 0, 0.01),
      box(0.25, 0.05, 0.01, paint('#FFE7B0', 'glow'), 0, 0.4, 0.128, 0.004),
      turned(
        [
          [0.05, 0.3],
          [0.07, 0.36],
          [0, 0.36],
        ],
        DARK,
        0,
        0,
        0.02,
      ),
      turned(
        [
          [0, 0.05],
          [0.08, 0.05],
          [0.098, 0.1],
          [0.085, 0.17],
          [0.05, 0.215],
          [0.052, 0.235],
          [0, 0.235],
        ],
        paint('#4A2412', 'shiny', { roughness: 0.12 }),
        0,
        0,
        0.03,
      ),
      turned(
        [
          [0.05, 0.215],
          [0.056, 0.22],
          [0.056, 0.245],
          [0, 0.25],
        ],
        DARK,
        0,
        0,
        0.03,
      ),
      at(ring(0.05, 0.012, DARK), 0.115, 0.15, 0.03),
    );
  };
  /* the rail for the orders: a bar on two posts, the slips hang from its clips */
  const ticketRail = color => {
    const bar = paint(color, 'shiny');
    return group(
      [-1, 1].map(x =>
        turned(
          [
            [0, 0],
            [0.05, 0],
            [0.052, 0.01],
            [0.018, 0.022],
            [0.012, 0.035],
            [0.012, 0.47],
            [0, 0.47],
          ],
          CHROME,
          x * 0.31,
          0,
          0,
        ),
      ),
      box(0.72, 0.075, 0.035, bar, 0, 0.44, 0, 0.016),
      box(0.66, 0.012, 0.042, CHROME, 0, 0.436, 0, 0.005),
      [-1, 1].map(x => ball(0.022, GOLD, x * 0.36, 0.478, 0)),
    );
  };
  /* hats that tell who somebody is; the origin is the top of the head */
  const hats = {
    /* a birthday */
    party: () =>
      group(
        turned(
          [
            [0.078, -0.012],
            [0.08, -0.006],
            [0.004, 0.17],
            [0, 0.17],
          ],
          painted(512, 256, (c, w, h) => {
            c.fillStyle = '#FF5FA2';
            c.fillRect(0, 0, w, h);
            c.fillStyle = '#FFE14A';
            for (let k = 0; k < 8; k++)
              for (let r = 0; r < 4; r++) {
                c.beginPath();
                c.arc(((k + (r % 2) / 2) * w) / 8, (r + 0.5) * (h / 4), 15, 0, 7);
                c.fill();
              }
          }),
        ),
        ball(0.026, paint('#FFFFFF'), 0, 0.175, 0),
        at(turn(ring(0.078, 0.01, paint('#FFFFFF')), Math.PI / 2), 0, -0.008, 0),
      ),
    /* somebody rich */
    top: () =>
      group(
        drum(0.125, 0.014, paint('#2E2A55', 'shiny', { roughness: 0.5 }), 0, -0.016, 0, 0.006),
        turned(
          [
            [0.075, -0.01],
            [0.073, 0.06],
            [0.082, 0.135],
            [0.076, 0.142],
            [0, 0.142],
          ],
          paint('#2E2A55', 'shiny', { roughness: 0.5 }),
        ),
        turned(
          [
            [0.0765, 0.0],
            [0.0755, 0.032],
          ],
          paint('#F3C24B', 'shiny'),
        ),
      ),
    /* in a hurry, and important */
    bowler: () =>
      group(
        drum(0.13, 0.014, paint('#4B5570', 'shiny', { roughness: 0.55 }), 0, -0.018, 0, 0.006),
        ball(0.086, paint('#4B5570', 'shiny', { roughness: 0.55 }), 0, 0.005, 0, 1, 0.95, 1),
        turned(
          [
            [0.0885, -0.006],
            [0.0875, 0.02],
          ],
          paint('#FFFFFF', 'shiny'),
        ),
      ),
    /* thirsty: a paper cap with pink stripes and a cherry */
    soda: () =>
      group(
        box(0.2, 0.06, 0.1, WHITE, 0, -0.015, 0, 0.02),
        [-0.07, -0.023, 0.023, 0.07].map(x => box(0.02, 0.062, 0.104, paint('#FF7DB4', 'shiny'), x, -0.016, 0, 0.008)),
        ball(0.03, paint('#E0243C', 'shiny'), 0, 0.066, 0),
      ),
  };
  const jukebox = (color = '#D32B36') => {
    const red = paint(color, 'shiny'),
      glow = (color, r) => at(ring(r, 0.022, paint(color, 'glow'), Math.PI), 0, 0.5, 0.13),
      face = new T.Shape();
    face.moveTo(-0.24, 0);
    face.lineTo(0.24, 0);
    face.lineTo(0.24, 0.5);
    face.absarc(0, 0.5, 0.24, 0, Math.PI);
    const shell = mesh(
      new T.ExtrudeGeometry(face, {
        depth: 0.2,
        bevelSize: 0.02,
        bevelThickness: 0.02,
        bevelSegments: 6,
        curveSegments: 30,
      }),
      red,
    );
    shell.position.z = -0.1;
    return group(
      shell,
      box(0.52, 0.05, 0.3, DARK_WOOD, 0, 0, 0, 0.02),
      glow('#FFB52E', 0.212),
      glow('#FF5E8A', 0.168),
      glow('#45CFE0', 0.126),
      [-1, 1].flatMap(x =>
        [
          [0.212, '#FFB52E'],
          [0.168, '#FF5E8A'],
          [0.126, '#45CFE0'],
        ].map(([r, c]) => rod([x * r, 0.3, 0.13], [x * r, 0.5, 0.13], 0.022, paint(c, 'glow'))),
      ),
      box(0.19, 0.2, 0.02, paint('#FFF2C9', 'glow', { emissiveIntensity: 0.35 }), 0, 0.37, 0.118, 0.01),
      box(0.34, 0.15, 0.03, paint('#4A3A3A', 'shiny'), 0, 0.1, 0.115, 0.012),
      [-0.1, -0.05, 0, 0.05, 0.1].map(x => box(0.018, 0.12, 0.03, GOLD, x, 0.115, 0.125, 0.006)),
      [-0.05, 0, 0.05].map(x => ball(0.013, WHITE, x, 0.33, 0.135)),
    );
  };
  const puddle = () => {
    const water = paint('#8CCBF2', 'shiny', { roughness: 0.05, transparent: true, opacity: 0.86 });
    return group(
      [
        [0, 0, 0.25, 0.2],
        [0.2, 0.08, 0.16, 0.14],
        [-0.2, 0.05, 0.14, 0.12],
        [0.06, -0.12, 0.16, 0.12],
        [0.37, 0.14, 0.05, 0.05],
        [-0.33, -0.06, 0.045, 0.04],
      ].map(([x, z, a, b]) => ball(1, water, x, 0, z, a, 0.012, b)),
    );
  };
  const mop = () =>
    group(
      rod([0, 0.12, 0], [0, 0.95, 0], 0.014, WOOD),
      box(0.17, 0.035, 0.05, paint('#3E7BE0', 'shiny'), 0, 0.1, 0, 0.014),
      Array.from({ length: 15 }, (_, k) => {
        const x = -0.075 + (k % 5) * 0.0375,
          z = (Math.floor(k / 5) - 1) * 0.025;
        return rod([x, 0.1, z], [x * 1.5, 0.015, z * 2.2], 0.017, WHITE);
      }),
    );
  const bucket = () =>
    group(
      turned(
        [
          [0, 0],
          [0.1, 0],
          [0.13, 0.2],
          [0.137, 0.205],
          [0.125, 0.205],
          [0.1, 0.02],
          [0, 0.02],
        ],
        paint('#F2B632', 'shiny'),
      ),
      disc(0.122, paint('#9AD4F5', 'shiny'), 0, 0.17, 0),
      turn(at(ring(0.13, 0.006, CHROME, Math.PI), 0, 0.2, 0), 0.9),
    );
  const bench = () =>
    group(
      [-1, 1].map(x => box(0.045, 0.16, 0.24, WOOD, x * 0.19, 0, 0, 0.014)),
      box(0.49, 0.04, 0.28, WOOD, 0, 0.15, 0, 0.014),
      box(0.45, 0.065, 0.25, paint('#E0343C', 'shiny', { roughness: 0.5 }), 0, 0.185, 0, 0.03),
      box(0.49, 0.2, 0.04, WOOD, 0, 0.19, -0.13, 0.014),
      box(0.43, 0.13, 0.045, paint('#E0343C', 'shiny', { roughness: 0.5 }), 0, 0.235, -0.11, 0.022),
    );
  const snacks = level =>
    group(
      turned(
        [
          [0, 0],
          [0.035, 0],
          [0.04, 0.008],
          [0.075, 0.045],
          [0.07, 0.047],
          [0.03, 0.014],
          [0, 0.014],
        ],
        paint('#E0343C', 'shiny'),
      ),
      Array.from({ length: 6 + level * 4 }, (_, k) => {
        const a = k * 2.4,
          r = 0.052 * Math.sqrt((k % 9) / 9);
        return ball(
          0.015,
          paint(k % 2 ? '#F2B84B' : '#FFE09A'),
          Math.cos(a) * r,
          0.045 + Math.floor(k / 9) * 0.017,
          Math.sin(a) * r,
          1,
          0.8,
          1,
        );
      }),
    );
  const runner = level => {
    const cloth = paint('#FFFDF8'),
      wide = 0.34,
      { d, h } = TABLE,
      edge = z => Array.from({ length: 6 }, (_, k) => ball(0.03, cloth, -0.142 + k * 0.057, h - 0.1, z, 1, 0.9, 0.18));
    return group(
      box(wide, 0.006, d + 0.012, cloth, 0, h, 0, 0.002),
      box(wide, 0.1, 0.008, cloth, 0, h - 0.097, d / 2 + 0.006, 0.003),
      edge(d / 2 + 0.006),
      level > 1
        ? [-1, 1].map(x => box(0.022, 0.0085, d + 0.02, paint('#F2649C', 'shiny'), x * 0.145, h, 0, 0.002))
        : null,
      level > 1
        ? [-1, 1].map(x =>
            box(0.022, 0.1, 0.0085, paint('#F2649C', 'shiny'), x * 0.145, h - 0.097, d / 2 + 0.0085, 0.002),
          )
        : null,
      level > 2 ? [-1, 1].map(x => box(0.008, 0.0085, d + 0.02, GOLD, x * 0.112, h, 0, 0.002)) : null,
    );
  };
  const potted = () => group(pot(0.13, 0.2, paint('#D9774A', 'shiny')), plant(15, 0.36, 0.1, 0.19));
  const cakeStand = () =>
    group(
      box(0.9, 0.05, 0.34, WHITE, 0, 0, 0, 0.02),
      [-0.28, 0, 0.28].map((x, k) =>
        group(
          turned(
            [
              [0, 0.05],
              [0.06, 0.05],
              [0.014, 0.07],
              [0.014, 0.12],
              [0.125, 0.14],
              [0.125, 0.15],
              [0, 0.15],
            ],
            WHITE,
            x,
            0,
            0,
          ),
          drum(0.1, 0.09, paint(['#F7A8C4', '#7A4527', '#FFE3A3'][k], 'shiny'), x, 0.15, 0, 0.02),
          Array.from({ length: 7 }, (_, n) =>
            ball(0.02, WHITE, x + Math.cos(n * 0.9) * 0.075, 0.245, Math.sin(n * 0.9) * 0.075),
          ),
          ball(0.02, paint('#E0343C', 'shiny'), x, 0.255, 0),
        ),
      ),
    );
  const stool = color =>
    group(
      turned(
        [
          [0, 0],
          [0.1, 0],
          [0.105, 0.012],
          [0.03, 0.03],
          [0.018, 0.05],
          [0.018, 0.2],
          [0, 0.2],
        ],
        CHROME,
      ),
      turned(
        [
          [0, 0.19],
          [0.11, 0.19],
          [0.125, 0.205],
          [0.125, 0.225],
          [0.1, 0.245],
          [0, 0.25],
        ],
        paint(furniture.SEATS[color], 'shiny', { roughness: 0.5 }),
      ),
    );
  const bar = () =>
    group(
      box(1.42, 0.4, 0.2, paint('#8A4A22', 'shiny'), 0, 0, 0, 0.02),
      Array.from({ length: 9 }, (_, k) => box(0.012, 0.32, 0.012, paint('#5E3016'), -0.6 + k * 0.15, 0.03, 0.1, 0.004)),
      box(1.44, 0.03, 0.22, GOLD, 0, 0.385, 0, 0.01),
      box(1.52, 0.045, 0.34, paint('#FBF1E0', 'shiny'), 0, 0.41, 0.03, 0.02),
    );
  const patty = () =>
    group(
      drum(0.05, 0.022, paint('#7A3F20', 'shiny'), 0, 0, 0, 0.008),
      [
        [-0.02, 0.01],
        [0.02, -0.01],
        [0.005, 0.025],
      ].map(([x, z]) => box(0.04, 0.003, 0.006, paint('#4E2410'), x, 0.021, z, 0.001)),
    );
  const pan = () =>
    group(
      turned(
        [
          [0, 0],
          [0.085, 0],
          [0.11, 0.035],
          [0.104, 0.037],
          [0.08, 0.008],
          [0, 0.008],
        ],
        DARK,
      ),
      rod([0.1, 0.03, 0], [0.24, 0.055, 0], 0.011, DARK),
      ball(0.05, paint('#F2C14E', 'shiny'), -0.02, 0.014, 0.01, 1.1, 0.3, 0.9),
      ball(0.03, paint('#7FBF57', 'shiny'), 0.035, 0.018, -0.02, 1, 0.5, 1),
      ball(0.026, paint('#D8553A', 'shiny'), 0.025, 0.018, 0.035, 1, 0.5, 1),
    );

  /* what gives each restaurant its own equipment; kind: on the counter, or standing on the floor */
  const grillCart = () =>
    group(
      box(0.52, 0.3, 0.3, CHROME, 0, 0.06, 0, 0.02),
      [-1, 1].flatMap(x => [-1, 1].map(z => ball(0.035, DARK, x * 0.2, 0.035, z * 0.1))),
      box(0.56, 0.05, 0.34, DARK, 0, 0.35, 0, 0.015),
      Array.from({ length: 9 }, (_, k) =>
        rod([-0.22 + k * 0.055, 0.405, -0.13], [-0.22 + k * 0.055, 0.405, 0.13], 0.007, paint('#70707C', 'metal')),
      ),
      [-0.13, 0.03, 0.17].map((x, k) => at(patty(), x, 0.41, k % 2 ? 0.06 : -0.03)),
      [-0.15, -0.05, 0.05, 0.15].map(x =>
        at(turn(drum(0.022, 0.02, paint('#E0343C', 'shiny')), Math.PI / 2), x, 0.27, 0.15),
      ),
      box(0.3, 0.1, 0.01, paint('#A9AFB9', 'metal'), 0, 0.11, 0.15, 0.004),
    );
  const glassDisplay = (base, goods) =>
    group(
      box(0.66, 0.26, 0.3, base, 0, 0, 0, 0.02),
      box(0.7, 0.03, 0.33, WHITE, 0, 0.255, 0, 0.012),
      goods,
      box(0.66, 0.02, 0.28, WHITE, 0, 0.53, 0, 0.008),
      [-1, 1].flatMap(x => [-1, 1].map(z => rod([x * 0.32, 0.28, z * 0.13], [x * 0.32, 0.53, z * 0.13], 0.007, GOLD))),
      (() => {
        const glass = box(0.63, 0.24, 0.005, paint('#DFF4FF', 'glass', { opacity: 0.16 }), 0, 0.285, 0.14, 0.002);
        glass.userData.noShadow = true;
        return glass;
      })(),
    );
  const littleCake = (x, y, color, z = 0) =>
    group(
      drum(0.065, 0.065, paint(color, 'shiny'), x, y, z, 0.015),
      Array.from({ length: 5 }, (_, n) =>
        ball(0.014, WHITE, x + Math.cos(n * 1.257) * 0.045, y + 0.068, z + Math.sin(n * 1.257) * 0.045),
      ),
      ball(0.015, paint('#E0343C', 'shiny'), x, y + 0.075, z),
    );
  const fruit = (r, color, x, y, z, sy = 1) =>
    group(ball(r, paint(color, 'shiny'), x, y, z, 1, sy, 1), ball(r * 0.16, DARK_WOOD, x, y + r * sy, z));
  const booth = (cloth, button, back) =>
    group(
      box(0.72, 0.14, 0.32, back, 0, 0, 0, 0.02),
      box(0.7, 0.1, 0.32, cloth, 0, 0.13, 0.01, 0.045),
      box(0.72, 0.4, 0.09, back, 0, 0.14, -0.16, 0.04),
      [-0.235, 0, 0.235].map(x => box(0.235, 0.34, 0.1, cloth, x, 0.18, -0.13, 0.05)),
      [-0.235, 0, 0.235].map(x => ball(0.014, button, x, 0.37, -0.076)),
    );
  const torch = lit =>
    group(
      rod([0, 0.03, 0], [0, 0.86, 0], 0.028, paint('#9A6A36', 'shiny')),
      [0.2, 0.42, 0.64].map(y => at(turn(ring(0.03, 0.007, paint('#6B431D')), Math.PI / 2), 0, y, 0)),
      turned(
        [
          [0, 0.8],
          [0.04, 0.82],
          [0.075, 0.93],
          [0.08, 0.95],
          [0.06, 0.95],
          [0, 0.93],
        ],
        paint('#B97F42', 'shiny'),
      ),
      at(turn(ring(0.07, 0.008, paint('#6B431D')), Math.PI / 2), 0, 0.91, 0),
      plant(10, 0.24, 0.075, 0.01, 1.2),
      lit ? flame(0, 0.96, 0) : null,
    );
  const flame = (x, y, z) =>
    group(
      turned(
        [
          [0, 0],
          [0.045, 0.02],
          [0.055, 0.06],
          [0.03, 0.13],
          [0.006, 0.2],
          [0, 0.205],
        ],
        paint('#FF8A1F', 'glow', { emissiveIntensity: 1 }),
        x,
        y,
        z,
      ),
      turned(
        [
          [0, 0],
          [0.028, 0.015],
          [0.032, 0.045],
          [0.012, 0.1],
          [0, 0.12],
        ],
        paint('#FFE14A', 'glow', { emissiveIntensity: 1.2 }),
        x,
        y + 0.004,
        z + 0.035,
      ),
    );
  const EQUIPMENT = {
    grill: ['floor', grillCart],
    grill2: ['floor', grillCart],
    soda: [
      'counter',
      () =>
        group(
          box(0.3, 0.04, 0.2, CHROME, 0, 0, 0, 0.012),
          box(0.3, 0.34, 0.1, paint('#E0343C', 'shiny'), 0, 0.03, -0.05, 0.02),
          box(0.32, 0.12, 0.2, WHITE, 0, 0.31, 0, 0.025),
          ['#E0343C', '#F5A300', '#4583E6'].map((c, k) =>
            group(
              drum(0.03, 0.016, paint(c, 'shiny'), -0.09 + k * 0.09, 0.43, 0),
              rod([-0.09 + k * 0.09, 0.3, 0.05], [-0.09 + k * 0.09, 0.25, 0.05], 0.011, DARK),
            ),
          ),
          turned(
            [
              [0, 0.04],
              [0.028, 0.04],
              [0.038, 0.13],
              [0, 0.13],
            ],
            paint('#B8432A', 'shiny'),
            0,
            0,
            0.06,
          ),
        ),
    ],
    dess: [
      'floor',
      () =>
        glassDisplay(
          paint('#F48FB4', 'shiny'),
          group(littleCake(-0.2, 0.29, '#F7A8C4'), littleCake(0, 0.29, '#7A4527'), littleCake(0.2, 0.29, '#FFE3A3')),
        ),
    ],
    blend: [
      'counter',
      () =>
        group(
          turned(
            [
              [0, 0],
              [0.075, 0],
              [0.08, 0.02],
              [0.065, 0.1],
              [0, 0.1],
            ],
            paint('#22A99B', 'shiny'),
          ),
          turned(
            [
              [0, 0.1],
              [0.045, 0.1],
              [0.07, 0.3],
              [0, 0.3],
            ],
            paint('#FF9AA8', 'shiny', { roughness: 0.1 }),
          ),
          turned(
            [
              [0, 0.3],
              [0.074, 0.3],
              [0.074, 0.325],
              [0.02, 0.335],
              [0, 0.36],
            ],
            DARK,
          ),
          at(ring(0.045, 0.01, paint('#FFD0D6', 'shiny'), Math.PI), 0.06, 0.2, 0).rotateZ(-Math.PI / 2),
          fruit(0.04, '#F5A300', 0.15, 0.04, 0.03),
          fruit(0.032, '#E0343C', 0.2, 0.032, -0.02),
        ),
    ],
    torch: ['floor', () => torch(true)],
    fruit: [
      'floor',
      () =>
        group(
          box(0.56, 0.3, 0.3, paint('#A9733B', 'shiny'), 0, 0, 0, 0.02),
          Array.from({ length: 7 }, (_, k) => box(0.006, 0.26, 0.006, DARK_WOOD, -0.24 + k * 0.08, 0.02, 0.15, 0.002)),
          box(0.62, 0.035, 0.36, paint('#D6A15C', 'shiny'), 0, 0.3, 0, 0.014),
          fruit(0.085, '#E9A02C', -0.19, 0.42, -0.03, 1.3),
          at(plant(9, 0.16, 0.05, 0, 0.6), -0.19, 0.5, -0.03),
          fruit(0.055, '#F28A1E', -0.05, 0.39, 0.05),
          fruit(0.05, '#E0343C', 0.06, 0.385, 0.06),
          fruit(0.055, '#7DBB4A', 0.0, 0.39, -0.07),
          [0, 1, 2].map(k =>
            tube(
              [
                [0.12 + k * 0.035, 0.35, 0.05],
                [0.19 + k * 0.03, 0.37, 0.06],
                [0.25 + k * 0.012, 0.45, 0.02],
              ],
              0.019,
              paint('#FFD93B', 'shiny'),
            ),
          ),
          ball(0.085, paint('#2E8B45', 'shiny'), 0.18, 0.42, -0.07, 1.25, 0.95, 1),
        ),
    ],
    view: [
      'floor',
      () =>
        group(
          booth(paint('#3E7BE0', 'shiny', { roughness: 0.5 }), WHITE, paint('#F4F8FB', 'shiny')),
          at(ring(0.095, 0.03, WHITE), 0, 0.72, -0.16),
          [0, 1, 2, 3].map(k =>
            turn(at(ring(0.095, 0.032, paint('#E5322B', 'shiny'), 0.7), 0, 0.72, -0.16), 0, 0, k * 1.571 + 0.4),
          ),
          rod([0, 0.5, -0.17], [0, 0.63, -0.17], 0.012, WOOD),
        ),
    ],
    catch: [
      'counter',
      () =>
        group(
          box(0.38, 0.03, 0.2, WHITE, 0, 0, 0, 0.012),
          Array.from({ length: 22 }, (_, k) =>
            turn(
              box(
                0.03,
                0.022,
                0.03,
                paint('#E4F6FF', 'shiny'),
                -0.16 + (k % 8) * 0.045,
                0.026,
                -0.06 + Math.floor(k / 8) * 0.055,
                0.007,
              ),
              0.3 * k,
              k,
              0,
            ),
          ),
          ball(0.1, paint('#5AA9DE', 'shiny'), -0.02, 0.085, 0, 1.25, 0.5, 0.4),
          ball(0.08, paint('#D8F0FB', 'shiny'), -0.02, 0.07, 0.02, 1.3, 0.35, 0.35),
          turn(ball(0.055, paint('#3E8FCB', 'shiny'), 0.14, 0.1, 0, 0.5, 1, 0.2), 0, 0, -0.5),
          turn(ball(0.055, paint('#3E8FCB', 'shiny'), 0.14, 0.07, 0, 0.5, 1, 0.2), 0, 0, 0.6 + Math.PI),
          ball(0.016, WHITE, -0.1, 0.1, 0.035),
          ball(0.009, DARK, -0.103, 0.101, 0.048),
          [
            [0.06, 0.07],
            [0.1, 0.06],
          ].map(([x, z]) => turn(at(drum(0.03, 0.01, paint('#FFE14A', 'shiny')), x, 0.045, z), 0.9)),
        ),
    ],
    brick: [
      'floor',
      () => {
        const bricks = painted(900, 600, (c, w, h) => {
          c.fillStyle = '#E9D2BE';
          c.fillRect(0, 0, w, h);
          for (let y = 0, row = 0; y < h; y += 75, row++)
            for (let x = (row % 2) * -75; x < w; x += 150) {
              c.fillStyle = ['#C4573A', '#B64A30', '#D06A48'][(row * 3 + Math.round(x / 75)) % 3];
              c.beginPath();
              c.roundRect(x + 5, y + 5, 140, 65, 12);
              c.fill();
            }
        });
        const dome = mesh(new T.SphereGeometry(0.27, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), bricks);
        dome.position.y = 0.3;
        dome.scale.set(1, 1, 0.75);
        const body = mesh(new T.BoxGeometry(0.56, 0.3, 0.4), bricks);
        body.position.y = 0.15;
        const mouth = new T.Shape();
        mouth.moveTo(-0.12, 0);
        mouth.lineTo(0.12, 0);
        mouth.lineTo(0.12, 0.06);
        mouth.absarc(0, 0.06, 0.12, 0, Math.PI);
        const hole = mesh(new T.ShapeGeometry(mouth, 24), paint('#3A1A10'));
        hole.position.set(0, 0.315, 0.205);
        return group(
          body,
          dome,
          box(0.6, 0.03, 0.46, paint('#E6D6C2', 'shiny'), 0, 0.295, 0, 0.012),
          hole,
          at(ring(0.135, 0.02, paint('#E6D6C2', 'shiny'), Math.PI), 0, 0.375, 0.2),
          group([-0.05, 0, 0.05].map((x, k) => group(flame(x, 0, 0))))
            .translateY(0.325)
            .translateZ(0.21),
          drum(0.05, 0.16, paint('#8A4030', 'shiny'), 0.1, 0.5, -0.05, 0.012),
        );
      },
    ],
    bread: [
      'counter',
      () =>
        group(
          turned(
            [
              [0, 0],
              [0.085, 0],
              [0.11, 0.09],
              [0.116, 0.1],
              [0.1, 0.1],
              [0, 0.03],
            ],
            paint('#C98F4A'),
          ),
          [0.02, 0.05, 0.08].map((y, k) =>
            at(turn(ring(0.092 + k * 0.009, 0.009, paint(k % 2 ? '#A66F30' : '#DDA860')), Math.PI / 2), 0, y, 0),
          ),
          Array.from({ length: 7 }, (_, k) =>
            rod(
              [-0.06 + k * 0.02, 0.05, (k % 2) * 0.03 - 0.01],
              [-0.12 + k * 0.04, 0.24 + (k % 3) * 0.02, (k % 2) * 0.04 - 0.02],
              0.019,
              paint(k % 2 ? '#E5A856' : '#F0BE72', 'shiny'),
            ),
          ),
          box(0.13, 0.05, 0.012, paint('#E0343C'), 0, 0.04, 0.108, 0.006),
        ),
    ],
    patio: [
      'floor',
      () =>
        group(
          [-1, 1].map(x =>
            group(
              at(pot(0.1, 0.17, paint('#D9774A', 'shiny')), x * 0.3, 0, 0),
              ...Array.from({ length: 9 }, (_, k) =>
                ball(
                  0.06,
                  k % 3 ? LEAF : LEAF_LIGHT,
                  x * 0.3 + Math.cos(k * 2.4) * 0.06,
                  0.24 + (k % 3) * 0.05,
                  Math.sin(k * 2.4) * 0.05,
                ),
              ),
              ...Array.from({ length: 6 }, (_, k) =>
                ball(
                  0.022,
                  paint(['#FF6FA8', '#FFD93B', '#fff'][k % 3], 'shiny'),
                  x * 0.3 + Math.cos(k * 1.9) * 0.08,
                  0.27 + (k % 3) * 0.05,
                  0.05 + Math.sin(k * 1.9) * 0.03,
                ),
              ),
            ),
          ),
          [0, 1, 2, 3, 4, 5].map(k => box(0.035, 0.5, 0.02, WHITE, -0.3 + k * 0.12, 0, -0.12, 0.008)),
          [0.16, 0.4].map(y => box(0.72, 0.035, 0.024, WHITE, 0, y, -0.11, 0.01)),
          Array.from({ length: 13 }, (_, k) =>
            ball(
              0.035,
              k % 2 ? LEAF : LEAF_LIGHT,
              -0.34 + k * 0.057,
              0.48 + Math.sin(k * 1.3) * 0.025,
              -0.1,
              1,
              0.8,
              0.6,
            ),
          ),
        ),
    ],
    cart: [
      'floor',
      () =>
        group(
          [-1, 1].map(x =>
            group(
              at(ring(0.1, 0.014, GOLD), x * 0.22, 0.11, 0.15),
              [0, 1, 2, 3].map(k =>
                rod(
                  [x * 0.22 - Math.cos(k * 0.785) * 0.095, 0.11 - Math.sin(k * 0.785) * 0.095, 0.15],
                  [x * 0.22 + Math.cos(k * 0.785) * 0.095, 0.11 + Math.sin(k * 0.785) * 0.095, 0.15],
                  0.005,
                  GOLD,
                ),
              ),
            ),
          ),
          glassDisplay(
            paint('#5B3FA0', 'shiny'),
            group(littleCake(-0.2, 0.29, '#C9A7F0'), littleCake(0, 0.29, '#7A4527'), littleCake(0.2, 0.29, '#FFE3A3')),
          ),
          rod([0.35, 0.3, 0], [0.46, 0.42, 0], 0.014, GOLD),
        ),
    ],
    velvet: ['floor', () => booth(paint('#8E2A6B', 'soft'), GOLD, paint('#5A1F48', 'shiny'))],
    espr: [
      'counter',
      () =>
        group(
          box(0.44, 0.06, 0.24, CHROME, 0, 0, 0, 0.018),
          box(0.42, 0.3, 0.1, CHROME, 0, 0.05, -0.06, 0.02),
          box(0.46, 0.12, 0.24, paint('#7A3FC4', 'shiny'), 0, 0.26, 0, 0.03),
          box(0.46, 0.02, 0.25, GOLD, 0, 0.25, 0, 0.008),
          [-0.1, 0.1].map(x =>
            group(
              drum(0.035, 0.03, DARK, x, 0.22, 0.05),
              rod([x, 0.225, 0.08], [x, 0.215, 0.16], 0.012, DARK_WOOD),
              turned(
                [
                  [0, 0.06],
                  [0.025, 0.06],
                  [0.034, 0.11],
                  [0, 0.11],
                ],
                WHITE,
                x,
                0,
                0.06,
              ),
            ),
          ),
          [-0.12, 0, 0.12].map(x =>
            turned(
              [
                [0, 0.38],
                [0.026, 0.38],
                [0.034, 0.42],
                [0, 0.42],
              ],
              WHITE,
              x,
              0,
              0,
            ),
          ),
          ball(0.03, GOLD, 0, 0.45, 0),
        ),
    ],
  };
  const ASIDE = [
    () => potted(),
    () => torch(false),
    () =>
      group(
        turned(
          [
            [0, 0],
            [0.13, 0],
            [0.13, 0.02],
            [0.05, 0.05],
            [0, 0.05],
          ],
          paint('#E8D3A0', 'shiny'),
        ),
        rod([0, 0.03, 0], [0, 0.55, 0], 0.03, WOOD),
        at(ring(0.17, 0.05, WHITE), 0, 0.72, 0.01),
        [0, 1, 2, 3].map(k =>
          turn(at(ring(0.17, 0.052, paint('#E5322B', 'shiny'), 0.75), 0, 0.72, 0.01), 0, 0, k * 1.571 + 0.41),
        ),
      ),
    () =>
      group(
        pot(0.14, 0.2, paint('#D9774A', 'shiny')),
        rod([0, 0.18, 0], [0, 0.45, 0], 0.024, WOOD),
        [
          [0, 0.72, 0, 0.17],
          [-0.12, 0.6, 0.02, 0.13],
          [0.12, 0.6, 0.02, 0.13],
          [0, 0.58, 0.07, 0.13],
          [0.07, 0.76, -0.02, 0.12],
          [-0.07, 0.75, 0.02, 0.12],
        ].map(([x, y, z, r], k) => ball(r, k % 2 ? LEAF_LIGHT : LEAF, x, y, z, 1, 0.92, 0.9)),
        [
          [-0.08, 0.72, 0.16],
          [0.09, 0.66, 0.17],
          [-0.17, 0.57, 0.12],
          [0.02, 0.56, 0.19],
          [0.19, 0.56, 0.11],
          [0.03, 0.83, 0.12],
        ].map(([x, y, z]) => ball(0.036, paint('#F58A1C', 'shiny'), x, y, z)),
      ),
    () =>
      group(
        turned(
          [
            [0, 0],
            [0.13, 0],
            [0.135, 0.015],
            [0.04, 0.04],
            [0.015, 0.06],
            [0.015, 0.72],
            [0.05, 0.74],
            [0, 0.75],
          ],
          GOLD,
        ),
        ball(0.13, paint('#FFE9B4', 'glow', { emissiveIntensity: 0.55 }), 0, 0.84, 0),
        at(turn(ring(0.07, 0.012, GOLD), Math.PI / 2), 0, 0.745, 0),
      ),
  ];
  const TRIMS = ['#E0343C', '#1FA89A', '#3E7BE0', '#3F8F47', '#C9982F'];
  const tableSet = (r, small) => {
    const places = [];
    const half = (small ? TABLE.small : TABLE.w) / 2,
      side = -SEAT_PLACES.side.x - TABLE.w / 2;
    for (const x of [-1, 1]) places.push([x * (half + side), SEAT_PLACES.side.z, -x * SEAT_PLACES.side.yaw]);
    if (!small) for (const x of [-1, 1]) places.push([x * -SEAT_PLACES.rear.x, SEAT_PLACES.rear.z, 0]);
    return group(
      table(r, small),
      places.map(([x, z, yaw]) => shadowOnly(at(chair('n'), x, 0, z, yaw))),
    );
  };
  /* the colors of the things every restaurant has: jukebox, coffee machine, rail for the orders */
  const OWN_COLORS = [
    ['#D32B36', '#DE2F38', '#D92F38'],
    ['#1FA89A', '#B8824A', '#1FA89A'],
    ['#3E7BE0', '#3E7BE0', '#1F4FA8'],
    ['#3F8F47', '#F3E4C4', '#2E8B3A'],
    ['#7A4BC0', '#E2B24A', '#E2B24A'],
  ];
  /* the jar for the tips, full of coins */
  const withoutShadow = thing => {
    thing.userData.noShadow = true;
    return thing;
  };
  const jar = () =>
    group(
      turned(
        [
          [0, 0.01],
          [0.125, 0.01],
          [0.14, 0.03],
          [0.14, 0.2],
          [0.13, 0.22],
          [0, 0.22],
        ],
        paint('#F3B92F', 'shiny'),
      ),
      Array.from({ length: 16 }, (_, k) => {
        const a = k * 2.4,
          r = 0.1 * Math.sqrt(((k * 7) % 16) / 16);
        return at(
          turn(drum(0.036, 0.01, COIN, 0, 0, 0, 0.003), 0.25 * (k % 4), a, 0),
          Math.cos(a) * r,
          0.222 + (k % 3) * 0.01,
          Math.sin(a) * r,
        );
      }),
      withoutShadow(
        turned(
          [
            [0.155, 0],
            [0.165, 0.02],
            [0.165, 0.28],
            [0.145, 0.32],
            [0.145, 0.34],
          ],
          paint('#DFF4FF', 'shiny', { transparent: true, opacity: 0.26, side: T.DoubleSide }),
        ),
      ),
      at(turn(ring(0.146, 0.013, WHITE), Math.PI / 2), 0, 0.345, 0),
      box(0.18, 0.1, 0.012, paint('#F0467A', 'shiny'), 0, 0.07, 0.17, 0.005),
      box(0.15, 0.07, 0.006, WHITE, 0, 0.085, 0.177, 0.002),
      [-0.038, 0, 0.038].map(x => ball(0.013, paint('#F0467A', 'shiny'), x, 0.12, 0.182, 1, 1, 0.4)),
    );
  const common = {
    jar,
    ...Object.fromEntries(Object.entries(hats).map(([name, make]) => ['hat-' + name, make])),
    podium,
    cart,
    mop,
    bucket,
    bench,
    bar,
    cake: cakeStand,
    plant: potted,
    highchair: highChair,
    stand: numberStand,
    money,
    clip: clipboard,
    cup,
    shake,
    plate: () => plate(),
    dirty1: () => dirty(1),
    dirty2: () => dirty(2),
    dirty3: () => dirty(4),
    spill: puddle,
    patty,
    pan,
    snack1: () => snacks(1),
    snack2: () => snacks(2),
    snack3: () => snacks(3),
    runner1: () => runner(1),
    runner2: () => runner(2),
    runner3: () => runner(3),
    ...Object.fromEntries(
      Object.keys(furniture.SEATS).flatMap(c => [
        /* they lean back as much as the guests on them */
        ['side-' + c, () => stage.leaning(at(chair(c), 0, 0, 0, SEAT_PLACES.side.yaw))],
        ['rear-' + c, () => stage.leaning(chair(c))],
        ['stool-' + c, () => stool(c)],
      ]),
    ),
  };
  const FLAT =
    /^(hat|jar|side|rear|plate|dirty|laid|money|stand|cup|shake|snack|patty|pan|clip|mop|runner|coffee|wheel)/;
  const owned = [
    ['grill', 'soda', 'dess'],
    ['blend', 'torch', 'fruit'],
    ['grill2', 'view', 'catch'],
    ['brick', 'bread', 'patio'],
    ['cart', 'velvet', 'espr'],
  ];
  const restaurant = r => ({
    table4: () => tableSet(r, false),
    table2: () => tableSet(r, true),
    laid: () => laid(TRIMS[r]),
    aside: ASIDE[r],
    jukebox: () => jukebox(OWN_COLORS[r][0]),
    coffee: () => coffeeMachine(OWN_COLORS[r][1]),
    wheel: () => ticketRail(OWN_COLORS[r][2]),
    ...Object.fromEntries(owned[r].map(name => [name, EQUIPMENT[name][1]])),
  });
  /* `floor`: things that stand on the floor throw a shadow on it, things on a table or in a hand do not */
  const standsOnFloor = name => !FLAT.test(name) && !(EQUIPMENT[name] && EQUIPMENT[name][0] === 'counter');
  return {
    common,
    restaurant,
    standsOnFloor,
    flame,
    EQUIPMENT,
    pieces: {
      chair,
      table,
      plant,
      pot,
      ring,
      disc,
      panel,
      turn,
      leaf,
      grillCart,
      patty,
      WHITE,
      DARK,
      GOLD,
      WOOD,
      DARK_WOOD,
      LEAF,
      LEAF_LIGHT,
    },
  };
};
/* every picture of a set of things: { name: { url, left, top } }, left and top in pixels from the origin of the thing */
window.dinerPictures = async (which, { only, passes = 24, scale = 220 } = {}) => {
  const stage = await dinerStage(),
    objects = dinerObjects(stage),
    set = which === 'common' ? objects.common : objects.restaurant(+which),
    result = {};
  for (const [name, make] of Object.entries(set)) {
    if (only && !only.includes(name)) continue;
    const thing = make(),
      floor = objects.standsOnFloor(name),
      frame = stage.frameOf(thing, floor ? 0.24 : 0.03),
      canvas = stage.shoot(thing, { ...frame, scale, passes, floor });
    result[name] = { url: canvas.toDataURL('image/png'), left: frame.left * scale, top: -frame.top * scale };
  }
  return result;
};
