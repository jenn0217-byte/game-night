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
    one: { upper_armR: x(-32), forearmR: x(-80) },
    /* a plate on each hand, the far one up at the shoulder */
    two: { upper_armR: x(-26), forearmR: x(-74), upper_armL: x(-78), forearmL: x(-30) },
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

/* where the hands are in every pose: the right one x, y, the left one x, y, in metres of the screen from the feet */
const SERVER_HANDS = {
  'empty-side0': [0.122, 0.341, -0.021, 0.39],
  'empty-side1': [0.025, 0.28, 0.065, 0.365],
  'empty-side2': [-0.067, 0.273, 0.171, 0.384],
  'empty-side3': [-0.128, 0.295, 0.225, 0.433],
  'empty-side4': [-0.037, 0.274, 0.127, 0.371],
  'empty-side5': [0.068, 0.291, 0.038, 0.366],
  'empty-front0': [-0.118, 0.34, 0.144, 0.37],
  'empty-front1': [-0.146, 0.297, 0.165, 0.32],
  'empty-front2': [-0.186, 0.346, 0.2, 0.363],
  'empty-front3': [-0.15, 0.297, 0.167, 0.319],
  'empty-back0': [0.205, 0.446, -0.18, 0.326],
  'empty-back1': [0.173, 0.329, -0.144, 0.345],
  'empty-back2': [0.149, 0.302, -0.112, 0.469],
  'empty-back3': [0.17, 0.323, -0.141, 0.352],
  'empty-stand': [-0.151, 0.3, 0.151, 0.338],
  'empty-behind': [0.161, 0.308, -0.151, 0.337],
  'one-side0': [0.131, 0.454, -0.021, 0.39],
  'one-side1': [0.137, 0.463, 0.065, 0.365],
  'one-side2': [0.141, 0.456, 0.171, 0.384],
  'one-side3': [0.143, 0.456, 0.225, 0.433],
  'one-side4': [0.138, 0.463, 0.127, 0.371],
  'one-side5': [0.134, 0.455, 0.038, 0.366],
  'one-front0': [-0.104, 0.449, 0.144, 0.37],
  'one-front1': [-0.097, 0.453, 0.165, 0.32],
  'one-front2': [-0.092, 0.447, 0.2, 0.363],
  'one-front3': [-0.098, 0.453, 0.167, 0.319],
  'one-back0': [0.193, 0.559, -0.18, 0.326],
  'one-back1': [0.189, 0.565, -0.144, 0.345],
  'one-back2': [0.186, 0.562, -0.112, 0.469],
  'one-back3': [0.19, 0.565, -0.141, 0.352],
  'one-stand': [-0.06, 0.45, 0.151, 0.338],
  'one-behind': [0.199, 0.563, -0.151, 0.337],
  'two-side0': [0.132, 0.421, 0.271, 0.569],
  'two-side1': [0.138, 0.43, 0.269, 0.579],
  'two-side2': [0.142, 0.423, 0.267, 0.574],
  'two-side3': [0.144, 0.423, 0.266, 0.574],
  'two-side4': [0.139, 0.43, 0.269, 0.58],
  'two-side5': [0.135, 0.422, 0.27, 0.571],
  'two-front0': [-0.103, 0.416, 0.189, 0.494],
  'two-front1': [-0.097, 0.42, 0.195, 0.501],
  'two-front2': [-0.091, 0.414, 0.199, 0.498],
  'two-front3': [-0.098, 0.42, 0.194, 0.5],
  'two-back0': [0.194, 0.526, -0.075, 0.633],
  'two-back1': [0.19, 0.533, -0.083, 0.637],
  'two-back2': [0.186, 0.529, -0.089, 0.631],
  'two-back3': [0.19, 0.532, -0.081, 0.637],
  'two-stand': [-0.06, 0.417, 0.223, 0.511],
  'two-behind': [0.199, 0.53, -0.066, 0.639],
  write0: [0.004, 0.485, 0.118, 0.462],
  write1: [-0.012, 0.483, 0.118, 0.462],
  lower0: [-0.081, 0.372, 0.152, 0.382],
  lower1: [-0.086, 0.294, 0.159, 0.305],
  reach0: [0.211, 0.603, -0.073, 0.57],
  reach1: [0.221, 0.622, -0.056, 0.627],
  drop0: [0.166, 0.44, 0.272, 0.521],
  drop1: [0.19, 0.341, 0.295, 0.421],
  mop0: [0.098, 0.428, 0.197, 0.392],
  mop1: [0.094, 0.433, 0.17, 0.41],
  wave0: [-0.218, 0.639, 0.114, 0.379],
  wave1: [-0.135, 0.684, 0.114, 0.379],
};
/* what a server is busy with after a stop: [the poses one after the other, how long in seconds, seen from behind] */
const SERVER_ACTS = {
  write: [['write0', 'write1', 'write0', 'write1'], 0.55],
  lower: [['lower0', 'lower1', 'lower1', 'lower0'], 0.6],
  reach: [['reach1', 'reach1', 'reach0'], 0.42, true],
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
  /* a few steps aside, so the sign on the counter behind stays readable */
  if (Math.abs(server.steps || 0) > 0.06) {
    const step = Math.floor(Math.abs(server.aside) / 2.2) % 6;
    return { name: carry + 'side' + step, flip: server.steps < 0 };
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
