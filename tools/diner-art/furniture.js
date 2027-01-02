/* Diner Rush: chairs and tables, in metres. Their origin is on the floor in the middle. */
window.dinerFurniture = stage => {
  const { paint, box, rod, tube, turned, drum, ball, group, at, painted } = stage,
    CHROME = paint('#C9CED6', 'metal'),
    SEATS = { p: '#F0609F', g: '#3BAE65', y: '#EDB10E', b: '#4583E6', n: '#A9ADB8' };
  /* the seat is at SEAT metres: feet of a guest just reach the floor */
  const SEAT = 0.205;
  const chair = color => {
    const cushion = paint(SEATS[color], 'shiny', { roughness: 0.5 }),
      legs = [-1, 1].flatMap(side => [
        tube(
          [
            [side * 0.105, 0.012, 0.13],
            [side * 0.1, 0.1, 0.112],
            [side * 0.098, SEAT - 0.03, 0.1],
          ],
          0.0105,
          CHROME,
        ),
        tube(
          [
            [side * 0.108, 0.012, -0.15],
            [side * 0.1, 0.12, -0.12],
            [side * 0.098, SEAT, -0.112],
            [side * 0.096, 0.34, -0.135],
            [side * 0.082, 0.46, -0.152],
          ],
          0.0105,
          CHROME,
        ),
        ball(0.016, paint('#4A4550'), side * 0.105, 0.012, 0.13),
        ball(0.016, paint('#4A4550'), side * 0.108, 0.012, -0.15),
      ]);
    return group(
      legs,
      rod([-0.1, 0.085, 0.114], [0.1, 0.085, 0.114], 0.0075, CHROME),
      box(0.235, 0.045, 0.235, cushion, 0, SEAT - 0.045, -0.005, 0.021),
      box(0.243, 0.014, 0.243, CHROME, 0, SEAT - 0.05, -0.005, 0.006),
      (() => {
        const back = box(0.215, 0.165, 0.04, cushion, 0, 0, 0, 0.02);
        back.position.set(0, 0.395, -0.135);
        back.rotation.x = -0.1;
        return back;
      })(),
    );
  };
  const TABLE = { w: 1.08, small: 0.74, d: 0.52, h: 0.335 },
    /* from the middle of the table: beside it (the other side is the mirror image) and behind it */
    SEAT_PLACES = { side: { x: -TABLE.w / 2 - 0.055, z: -0.03, yaw: 1.05 }, rear: { x: -0.215, z: -0.34, yaw: 0 } },
    /* a seated character floats as high as a tall chair: this much lower its feet stand on the floor */
    SIT_LOWER = 0.075;
  const wood = (w, h, draw) => painted(w, h, draw, 'shiny', { roughness: 0.45 });
  const grain = (ctx, w, h, base, dark, boards) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let b = 0; b < boards; b++) {
      const y = (b * h) / boards;
      ctx.globalAlpha = 0.1 + ((b * 7) % 3) * 0.05;
      ctx.fillStyle = b % 2 ? '#fff' : dark;
      ctx.fillRect(0, y, w, h / boards);
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 7; k++) {
        const line = y + ((k + 0.5) * h) / boards / 7;
        ctx.beginPath();
        ctx.moveTo(0, line);
        for (let x = 0; x <= w; x += 20) ctx.lineTo(x, line + Math.sin(x / 90 + b * 2 + k * 0.4) * 3);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = dark;
      ctx.fillRect(0, y - 1, w, 2);
    }
    ctx.globalAlpha = 1;
  };
  const table = (r, small) => {
    const { d, h } = TABLE,
      w = small ? TABLE.small : TABLE.w,
      top = (material, edge) => {
        const slab = box(w, 0.032, d, edge, 0, h - 0.032, 0, 0.015),
          sheet = new stage.T.Mesh(new stage.T.PlaneGeometry(w - 0.045, d - 0.045), material);
        sheet.rotation.x = -Math.PI / 2;
        sheet.position.y = h + 0.0012;
        sheet.receiveShadow = true;
        return group(slab, sheet);
      },
      stand = (pole, foot) =>
        (small ? [0] : [-0.27, 0.27]).map(x =>
          group(
            turned(
              [
                [0, 0],
                [0.1, 0],
                [0.105, 0.012],
                [0.06, 0.03],
                [0.026, 0.05],
                [0.024, h - 0.06],
                [0.07, h - 0.035],
                [0, h - 0.035],
              ],
              foot,
              x,
              0,
              0,
            ),
          ),
        );
    return [
      () =>
        group(
          top(
            wood(1024, 640, (c, a, b) => grain(c, a, b, '#DE9A55', '#8A4A1E', 5)),
            CHROME,
          ),
          stand(0, CHROME),
        ),
      () =>
        group(
          top(
            wood(1024, 640, (c, a, b) => {
              for (let k = 0; k < 16; k++) {
                const x = (k * a) / 16,
                  shine = c.createLinearGradient(x, 0, x + a / 16, 0);
                shine.addColorStop(0, '#B98742');
                shine.addColorStop(0.35, '#F3D28E');
                shine.addColorStop(1, '#A9762F');
                c.fillStyle = shine;
                c.fillRect(x, 0, a / 16, b);
                c.fillStyle = 'rgba(110,70,20,.6)';
                c.fillRect(x, (k * 197) % b, a / 16, 6);
              }
            }),
            paint('#9A6A34', 'shiny'),
          ),
          stand(0, paint('#8A5A2E', 'shiny')),
        ),
      () =>
        group(
          top(
            wood(1024, 640, (c, a, b) => {
              grain(c, a, b, '#F7FAFC', '#9DB4C8', 5);
              c.strokeStyle = '#3E7BE0';
              c.lineWidth = 16;
              c.strokeRect(34, 34, a - 68, b - 68);
            }),
            paint('#3E7BE0', 'shiny'),
          ),
          stand(0, paint('#F2F6FA', 'shiny')),
        ),
      () =>
        group(
          top(
            painted(1024, 640, (c, a, b) => {
              c.fillStyle = '#FFF9EC';
              c.fillRect(0, 0, a, b);
              c.fillStyle = 'rgba(214,48,54,.55)';
              for (let x = 0; x < a; x += 128) c.fillRect(x, 0, 64, b);
              for (let y = 0; y < b; y += 128) c.fillRect(0, y, a, 64);
            }),
            paint('#FFF4DE'),
          ),
          stand(0, paint('#3F7F46', 'shiny')),
        ),
      () =>
        group(
          top(
            painted(
              1024,
              640,
              (c, a, b) => {
                const sheen = c.createLinearGradient(0, 0, a, b);
                ['#5B3FA0', '#7B5CC8', '#5B3FA0', '#6C4DB8', '#4C3390'].forEach((v, k) => sheen.addColorStop(k / 4, v));
                c.fillStyle = sheen;
                c.fillRect(0, 0, a, b);
                c.strokeStyle = '#F0C75A';
                c.lineWidth = 12;
                c.strokeRect(36, 36, a - 72, b - 72);
              },
              'shiny',
            ),
            paint('#E2B24A', 'metal'),
          ),
          stand(0, paint('#E2B24A', 'metal')),
        ),
    ][r]();
  };
  return { SEAT_PLACES, SIT_LOWER, SEATS, SEAT, CHROME, chair, TABLE, table, grain, wood };
};
