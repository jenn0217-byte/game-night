/* Diner Rush: how a server walks, carries, writes, reaches, mops and waves, and which of it is seen right now */
const SEEN_FROM = (23 * Math.PI) / 180, // the camera looks down this steeply, as in tools/diner-art
  SERVER_COLUMNS = 9,
  /* a pose in metres around the spot on the floor, `scale` pixels for a metre */
  SERVER_CELL = {
    left: -0.47,
    right: 0.47,
    bottom: -0.14,
    top: 1.24,
    scale: Math.min(screen.width, screen.height) <= 500 ? 176 : 220,
  };
const SERVER_POSES = (() => {
  const arms = (right, rightLower, left, leftLower, rest) => ({
    upper_armR: right,
    forearmR: rightLower,
    upper_armL: left,
    forearmL: leftLower,
    ...rest,
  });
  const x = angle => [['x', angle]],
    xz = (a, b) => [
      ['x', a],
      ['z', b],
    ],
    zx = (b, a) => [
      ['z', b],
      ['x', a],
    ];
  const CARRY = {
    empty: {},
    /* a plate flat on the hand in front, the other arm swings along */
    one: { upper_armR: x(-20), forearmR: x(-70) },
    /* a plate on each hand, the far one up at the shoulder */
    two: { upper_armR: x(-14), forearmR: x(-62), upper_armL: x(-78), forearmL: x(-30) },
  };
  const poses = [];
  for (const [load, over] of Object.entries(CARRY)) {
    const add = (name, anim, t, yaw) => poses.push([load + '-' + name, { anim, t, yaw, over }]);
    for (let k = 0; k < 6; k++) add('side' + k, 'walk', k / 6 + 0.08, 1.25);
    for (let k = 0; k < 4; k++) add('front' + k, 'walk', k / 4 + 0.08, 0.24);
    for (let k = 0; k < 4; k++) add('back' + k, 'walk', k / 4 + 0.08, Math.PI - 0.24);
    add('stand', 'idle', 0.4, 0.4);
    add('behind', 'idle', 0.4, Math.PI - 0.3);
  }
  const look = (down, turn = 0) => ({
    head: [
      ['x', down],
      ['y', turn],
    ],
  });
  const act = (name, yaw, over, t = 0.4) => poses.push([name, { anim: 'idle', t, yaw, over }]);
  /* the pad in one hand, the pen goes up and down */
  act('write0', 0.3, arms(x(-42), zx(34, -78), x(-36), zx(-30, -72), look(14)));
  act('write1', 0.3, arms(x(-48), zx(26, -70), x(-36), zx(-30, -72), look(10)));
  /* bent over the table: the plate goes down, the dishes and the money come up */
  act('lower0', 0.15, arms(x(-58), zx(10, -34), x(-58), zx(-10, -34), { ...look(8), spine: x(10) }));
  act('lower1', 0.15, arms(x(-66), zx(8, -14), x(-66), zx(-8, -14), { ...look(8), spine: x(22) }));
  /* at the counter, seen from behind */
  act('reach0', Math.PI - 0.3, arms(x(-74), x(-32), x(-40), x(-60), null));
  act('reach1', Math.PI - 0.3, arms(x(-100), x(-10), x(-92), x(-14), { spine: x(8) }));
  /* over the edge of the cart */
  act('drop0', 1.2, arms(x(-64), x(-30), x(-64), x(-30), null));
  act('drop1', 1.2, arms(x(-74), x(-4), x(-74), x(-4), { ...look(12), spine: x(16) }));
  act('mop0', 0.7, arms(x(-64), zx(20, -46), x(-30), zx(-26, -60), { ...look(12), spine: x(10) }));
  act('mop1', 0.7, arms(x(-46), zx(28, -60), x(-16), zx(-30, -74), { ...look(12), spine: x(5) }));
  act('wave0', 0.3, { upper_armR: xz(-140, 30), forearmR: x(-50) });
  act('wave1', 0.3, { upper_armR: xz(-136, 6), forearmR: x(-38) });
  return poses;
})();

/* where the open hands are, in metres beside the feet and above them, for the way a server is turned */
const SERVER_HANDS = {
  one: { side: [[0.15, 0.41]], front: [[-0.12, 0.41]], back: [[0.18, 0.47]], stand: [[-0.08, 0.41]] },
  two: {
    side: [
      [0.13, 0.39],
      [0.28, 0.57],
    ],
    front: [
      [-0.12, 0.39],
      [0.2, 0.51],
    ],
    back: [
      [0.18, 0.46],
      [-0.1, 0.6],
    ],
    stand: [
      [-0.1, 0.39],
      [0.22, 0.51],
    ],
  },
};
const handsOf = (pose, count) => {
  const turned = pose.name.split('-')[1] || '';
  return (
    SERVER_HANDS[count > 1 ? 'two' : 'one'][turned.replace(/\d/, '')] || SERVER_HANDS[count > 1 ? 'two' : 'one'].stand
  );
};
/* what a server is busy with after a stop: [the poses one after the other, how long in seconds, seen from behind] */
const SERVER_ACTS = {
  write: [['write0', 'write1', 'write0', 'write1'], 0.55],
  lower: [['lower0', 'lower1', 'lower0'], 0.42],
  reach: [['reach0', 'reach1', 'reach0'], 0.42, true],
  drop: [['drop0', 'drop1', 'drop1', 'drop0'], 0.5],
  mop: [['mop0', 'mop1', 'mop0', 'mop1', 'mop0', 'mop1'], 1],
  wave: [['wave0', 'wave1', 'wave0', 'wave1'], 0.8],
};
const serverDoes = (state, server, act) => (server.does = { act, t: state.t });
/* which way a server goes and how far they have come: from the frame before, so both phones see the same walk */
const serverWays = new WeakMap();
const serverWay = server => {
  const now = performance.now();
  let way = serverWays.get(server);
  if (!way) serverWays.set(server, (way = { x: server.x, y: server.y * 100, far: 0, dx: 1, dy: 0, at: now }));
  if (way.at === now) return way;
  const dx = server.x - way.x,
    dy = server.y * server.high - way.y,
    far = Math.hypot(dx, dy);
  way.x = server.x;
  way.y = server.y * server.high;
  way.at = now;
  if (far > 0.02 && far < 30) {
    way.far += far;
    way.dx += (dx / far - way.dx) * 0.35;
    way.dy += (dy / far - way.dy) * 0.35;
  }
  return way;
};
/* the pose of this moment: { name, flip, back } */
const serverPose = (state, server, load) => {
  const carry = load > 1 ? 'two-' : load ? 'one-' : 'empty-',
    way = serverWay(server);
  if (server.walk) {
    const [pose, flip] = walkPose(way.dx, way.dy, way.far * 0.82);
    return { name: carry + pose.replace('walk', 'side'), flip, back: pose.startsWith('back') };
  }
  const does = server.does,
    [poses, lasts, back] = (does && SERVER_ACTS[does.act]) || [[], 0];
  if (does && state.t - does.t < lasts) {
    const k = Math.max(0, Math.min(poses.length - 1, Math.floor(((state.t - does.t) / lasts) * poses.length)));
    return { name: poses[k], flip: server.face < 0, back, act: does.act, step: k };
  }
  return { name: carry + 'stand', flip: server.face < 0 };
};
/* false while the pictures of this player are still being made */
const drawServerPose = (ctx, who, name, x, y, flip) => {
  const sheet = DNP.serverSheet(who);
  if (!sheet) return false;
  const k = SERVER_POSES.findIndex(pose => pose[0] === name),
    { left, right, bottom, top } = SERVER_CELL,
    wide = sheet.naturalWidth / SERVER_COLUMNS,
    high = sheet.naturalHeight / Math.ceil(SERVER_POSES.length / SERVER_COLUMNS);
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(
    sheet,
    (k % SERVER_COLUMNS) * wide,
    Math.floor(k / SERVER_COLUMNS) * high,
    wide,
    high,
    left * UNITS,
    -top * UNITS,
    (right - left) * UNITS,
    (top - bottom) * UNITS,
  );
  ctx.restore();
  return true;
};
