/*
 * One picture with every pose of one kind of guest: a row for each colour, a column for each pose.
 * Runs in the page. The columns are the ones GUEST_COLUMNS in src/js/games/diner-rush/people.js counts on.
 */
window.dinerGuestSheet = async name => {
  const [kind, second] = name.split('-');
  const kit = await Models3d(),
    T = kit.T,
    CELL = [240, 256],
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.setSize(900, 960, false);
  const shoot = async (guest, options) => {
    const figure = kit.make(guest.person),
      scene = new T.Scene(),
      height = kit.height,
      camera = new T.PerspectiveCamera(24.3, 300 / 320, 0.05, 50);
    kit.people.delete(figure);
    kit.lights(scene);
    scene.add(figure.root);
    if (figure.shadow) figure.shadow.visible = false;
    // the shading of the hair is worked out a moment later
    while (figure.busy) await new Promise(done => setTimeout(done, 30));
    figure.update(0.001);
    await new Promise(done => setTimeout(done, 60));
    dinerGuests.pose(T, figure, guest, options);
    camera.position.set(0, height * 0.62, height * 2.9);
    camera.lookAt(0, height * 0.575, 0);
    renderer.render(scene, camera);
    figure.dispose();
    return renderer.domElement;
  };
  const load = src =>
    new Promise((done, failed) => {
      const picture = new Image();
      picture.onload = () => done(picture);
      picture.onerror = failed;
      picture.src = src;
    });
  const sheet = document.createElement('canvas');
  sheet.width = CELL[0] * 12;
  sheet.height = CELL[1] * 4;
  const ctx = sheet.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  for (const [row, colour] of [...'pgyb'].entries()) {
    const guest = dinerGuests.dress(kind, colour, GNCH, second),
      cross = dinerGuests.dress(kind, colour, GNCH, second),
      chair = await load(GameArt['df_chair_' + colour]),
      holding = { cane: 'cane', handbag: 'bag' }[guest.holds],
      standing = { poses: guest.stands || [holding], things: guest.carries || [guest.holds] },
      busy = guest.sits || guest.stands;
    Object.assign(cross.person.c3, { brows: 'angry', mouth: 'straight' });
    await kit.preload(guest.person);
    const cell = (column, picture, draw) => {
      ctx.save();
      ctx.translate(column * CELL[0], row * CELL[1]);
      ctx.beginPath();
      ctx.rect(0, 0, ...CELL);
      ctx.clip();
      draw(picture);
      ctx.restore();
    };
    const stands = async (column, who, options) =>
      cell(column, await shoot(who, { ...standing, ...options }), picture => ctx.drawImage(picture, 0, 0, ...CELL));
    /* on the chair: drawn as 200 by 225, the size the tables count on */
    const sits = async (column, who, options) =>
      cell(column, await shoot(who, { anim: 'sit', t: 0.6, yaw: 0.75, ...options }), picture => {
        ctx.scale(CELL[1] / 225, CELL[1] / 225);
        ctx.drawImage(
          chair,
          6,
          225 - (116 * chair.naturalHeight) / chair.naturalWidth,
          116,
          (116 * chair.naturalHeight) / chair.naturalWidth,
        );
        ctx.drawImage(picture, -70, -21.5, 257, 274);
      });
    await stands(0, guest, { t: 0.4, yaw: 0.35 });
    for (let step = 0; step < 6; step++) await stands(1 + step, guest, { anim: 'walk', t: step / 6 + 0.08, yaw: 1.2 });
    await sits(7, guest, { poses: guest.sits || ['table'], things: guest.sits && guest.carries });
    await sits(8, guest, { poses: ['read'], things: [guest.reads || 'menu'] });
    await sits(9, guest, { poses: ['eat'], things: ['fork'] });
    await stands(10, cross, { t: 0.4, yaw: 0.35, poses: guest.holds || busy ? standing.poses : ['folded'] });
    await sits(11, cross, { poses: ['folded'] });
  }
  renderer.dispose();
  return sheet.toDataURL('image/png');
};
