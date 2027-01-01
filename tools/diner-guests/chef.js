/*
 * Takes the pictures of the cook of Diner Rush: node tools/diner-guests/chef.js
 * Writes chef.png, three poses at work side by side, 300 by 330 each, to the folder in OUT. pack.py turns it into gi/diner/chef.webp.
 */
const fs = require('fs'),
  path = require('path'),
  { start } = require('../../tests/helpers/app');
const takePictures = async () => {
  const kit = await Models3d(),
    T = kit.T,
    CELL = [300, 330],
    /* both arms busy over the stove */
    poses = [
      { upper_armR: [['x', -48]], forearmR: [['x', -40]], upper_armL: [['x', -30]], forearmL: [['x', -75]] },
      { upper_armR: [['x', -40]], forearmR: [['x', -60]], upper_armL: [['x', -40]], forearmL: [['x', -60]] },
      { upper_armR: [['x', -30]], forearmR: [['x', -80]], upper_armL: [['x', -50]], forearmL: [['x', -35]] },
    ],
    cook = GNCH.npc(877, { hat: 0, gl: 0, hacc: 0, fh: 1, skin: 5, hb: 0, hc: 1 }),
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }),
    sheet = document.createElement('canvas'),
    ctx = sheet.getContext('2d');
  cook.tcx = '#F7F5F0';
  cook.c3 = { top: 'sweater', wear: [{ id: 'chef_coat' }, { id: 'chef_hat' }] };
  await kit.preload(cook);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.setSize(900, 990, false);
  sheet.width = CELL[0] * poses.length;
  sheet.height = CELL[1];
  ctx.imageSmoothingQuality = 'high';
  const figure = kit.make(cook),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(20, CELL[0] / CELL[1], 0.05, 50);
  kit.people.delete(figure);
  kit.lights(scene);
  scene.add(figure.root);
  if (figure.shadow) figure.shadow.visible = false;
  figure.play('idle');
  // the shading of the hair is worked out a moment later
  while (figure.busy) await new Promise(done => setTimeout(done, 30));
  figure.update(0.001);
  figure.mixer.update(0.4);
  figure.root.rotation.y = 0.25;
  camera.position.set(0, kit.height * 0.75, kit.height * 2.6);
  camera.lookAt(0, kit.height * 0.75, 0);
  poses.forEach((pose, k) => {
    figure.over = pose;
    figure.applyOver();
    renderer.render(scene, camera);
    ctx.drawImage(renderer.domElement, k * CELL[0], 0, ...CELL);
  });
  figure.dispose();
  renderer.dispose();
  return sheet.toDataURL('image/png');
};
(async () => {
  const app = await start(),
    page = await app.open({ paint: true }),
    url = await page.evaluate(takePictures),
    out = process.env.OUT || require('os').tmpdir();
  fs.writeFileSync(path.join(out, 'chef.png'), Buffer.from(url.split(',')[1], 'base64'));
  await app.close();
  process.exit();
})();
