/*
 * Takes the pictures of the cook of Diner Rush: node tools/diner-guests/chef.js
 * Writes chef.png, all poses side by side, and chef.json, where the plate is in the poses that hold one, to the folder
 * in OUT. pack.py turns them into gi/diner/chef.webp and the table of places.
 */
const fs = require('fs'),
  path = require('path'),
  { start } = require('../../tests/helpers/app');
const takePictures = async () => {
  const stage = await dinerStage(),
    { kit, T } = stage,
    { pan } = dinerObjects(stage).common,
    person = GNCH.npc(877, { hat: 0, gl: 0, hacc: 0, fh: 1, skin: 5, hb: 0, hc: 1 }),
    cell = { left: -0.5, right: 0.5, bottom: 0.3, top: 1.36, scale: 220 };
  person.tcx = '#F7F5F0';
  person.c3 = { top: 'sweater', wear: [{ id: 'chef_coat' }, { id: 'chef_hat' }] };
  await kit.preload(person);
  const { POSES } = dinerGuests,
    arms = (upperR, lowerR, upperL, lowerL, rest = {}) => ({
      upper_armR: [['x', upperR]],
      forearmR: [['x', lowerR]],
      upper_armL: [['x', upperL]],
      forearmL: [['x', lowerL]],
      ...rest,
    }),
    both = (upper, lower, inwards, rest = {}) => ({
      upper_armR: [['x', upper]],
      forearmR: [
        ['z', inwards],
        ['x', lower],
      ],
      upper_armL: [['x', upper]],
      forearmL: [
        ['z', -inwards],
        ['x', lower],
      ],
      ...rest,
    });
  Object.assign(POSES, {
    wait: both(-38, -74, 34),
    look: both(-38, -74, 34, { head: [['y', 24]] }),
    cook0: arms(-66, -42, -20, -80, { head: [['x', 12]] }),
    cook1: arms(-74, -40, -24, -84, { head: [['x', 9]] }),
    cook2: arms(-90, -42, -28, -86, { head: [['x', -4]] }),
    cook3: arms(-78, -42, -24, -82, { head: [['x', 6]] }),
    plate: both(-56, -62, 20),
    put: both(-78, -34, 14, { spine: [['x', 14]], head: [['x', 10]] }),
  });
  const shots = [
      ['wait0', { anim: 'idle', t: 0.4, poses: ['wait'] }, 0],
      ['wait1', { anim: 'idle', t: 1.1, poses: ['look'] }, 0],
      ...[0, 1, 2, 3].map(k => ['cook' + k, { anim: 'idle', t: 0.4, poses: ['cook' + k] }, 1.05, true]),
      ...[0, 1, 2, 3].map(k => ['walk' + k, { anim: 'walk', t: k / 4 + 0.08, poses: ['plate'] }, 1.05]),
      ['hold', { anim: 'idle', t: 0.4, poses: ['plate'] }, 0.1],
      ['put', { anim: 'idle', t: 0.4, poses: ['put'] }, 0.1],
    ],
    wide = (cell.right - cell.left) * cell.scale,
    sheet = document.createElement('canvas'),
    ctx = sheet.getContext('2d'),
    hands = {},
    cook = await dinerGuests.actor(kit, { person });
  sheet.width = wide * shots.length;
  sheet.height = Math.round((cell.top - cell.bottom) * cell.scale);
  for (const [k, [name, pose, yaw, withPan]] of shots.entries()) {
    const set = new T.Group();
    set.add(cook.put(pose));
    set.rotation.y = yaw;
    const leaning = stage.leaning(set);
    leaning.updateMatrixWorld(true);
    const middle = new T.Vector3(),
      other = new T.Vector3();
    cook.figure.bones.middle1R.getWorldPosition(middle);
    if (!withPan) middle.lerp(cook.figure.bones.middle1L.getWorldPosition(other), 0.5);
    else {
      const thing = pan();
      thing.rotation.y = Math.PI / 2;
      thing.rotation.order = 'YXZ';
      thing.rotation.x = 0;
      const holder = new T.Group();
      holder.add(thing);
      thing.position.set(0, -0.03, 0.2);
      const place = set.worldToLocal(middle.clone());
      holder.position.copy(place);
      holder.rotation.x = name === 'cook2' ? -0.35 : 0;
      set.add(holder);
    }
    hands[name] = [middle.x, middle.y * Math.cos(stage.PITCH) - middle.z * Math.sin(stage.PITCH)];
    ctx.drawImage(stage.shoot(leaning, { ...cell, passes: 8 }), k * wide, 0);
    cook.figure.root.removeFromParent();
  }
  return { url: sheet.toDataURL('image/png'), info: { cell, names: shots.map(shot => shot[0]), hands } };
};
(async () => {
  const app = await start(),
    page = await app.open({ paint: true });
  page.setDefaultTimeout(0);
  for (const file of ['dressed.js', '../diner-art/stage.js', '../diner-art/furniture.js', '../diner-art/objects.js'])
    await page.evaluate(fs.readFileSync(path.join(__dirname, file), 'utf8'));
  const { url, info } = await page.evaluate(takePictures),
    out = process.env.OUT || require('os').tmpdir();
  fs.writeFileSync(path.join(out, 'chef.png'), Buffer.from(url.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(out, 'chef.json'), JSON.stringify(info));
  await app.close();
  process.exit();
})();
