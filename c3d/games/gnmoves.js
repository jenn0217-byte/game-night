// gnmoves.js: body moves written as key poses and turned into animation clips, on top of the idle pose.
//
// A move is { sec, loop, k: [[seconds, pose], ...], hops: [[from, to, height], ...] }.
// A pose lists only what differs from standing still:
//   a bone      [x, y, z]  turn in degrees about the body's own axes (x sideways, y up, z forward)
//   hip         [x, y, z]  the hips move this far (body units, the figure is about 0.93 tall)
//   yaw         [degrees]  the whole figure turns, feet too
//   ftL, ftR    [x, y, z, heel, turn]  the foot moves this far, lifts its heel and points outward
// The knees follow from the hips and the feet, so a standing foot never slides or sinks.
// Hands and head arrive a moment after the arm and the chest, the way loose joints do.
const DEG = Math.PI / 180;
const FPS = 30;
const LATE = { forearmL: 0.03, forearmR: 0.03, handL: 0.06, handR: 0.06, head: 0.04, neck: 0.02 };
const BALL = 0.06; // the ball of the foot sits this far in front of the ankle

// small helpers that every bone of the arm or leg follows by a share
const SHARE = {};
for (const side of ['L', 'R'])
  for (const [helper, bone] of [
    ['forearm_helper', 'forearm'],
    ['upper_arm_helper', 'upper_arm'],
    ['thigh_helper', 'thigh'],
  ]) {
    SHARE[helper + '1' + side] = [bone + side, 0.3333];
    SHARE[helper + '2' + side] = [bone + side, 0.6667];
  }

// shapes that keep shoulders, hips and knees full when they bend (measured from the posed body)
const SHAPES = ['armout', 'armfwd', 'armup'].flatMap(n => ['CS_' + n + '.L', 'CS_' + n + '.R']);
SHAPES.push('CS_hip.L', 'CS_hip.R', 'CS_knee.L', 'CS_knee.R');

const clamp01 = x => Math.max(0, Math.min(1, x));
const mirrored = { L: 'R', R: 'L' };

// the same pose for the other side of the body
export function mirror(pose) {
  const out = {};
  for (const name in pose) {
    const v = pose[name],
      end = name.slice(-1),
      paired = /^(shoulder|upper_arm|forearm|hand|thigh|shin|foot|ft|index\d|middle\d|ring\d|little\d|thumb\d)[LR]$/;
    const other = paired.test(name) ? name.slice(0, -1) + mirrored[end] : name;
    if (name === 'hip') out[other] = [-v[0], v[1], v[2]];
    else if (name === 'yaw') out[other] = [-v[0]];
    else if (name.startsWith('ft')) out[other] = [-v[0], v[1], v[2], v[3], v[4]];
    else out[other] = [v[0], -v[1], -v[2]];
  }
  return out;
}

// one number of a pose over time: a smooth curve that never overshoots its key poses
function curve(times, values, loop, length) {
  const n = times.length,
    slope = i => (values[i + 1] - values[i]) / (times[i + 1] - times[i]),
    tangent = [];
  for (let i = 0; i < n; i++) {
    let before = i > 0 ? slope(i - 1) : 0,
      after = i < n - 1 ? slope(i) : 0;
    if (loop && i === 0) before = slope(n - 2);
    if (loop && i === n - 1) after = slope(0);
    tangent.push(before * after <= 0 ? 0 : (2 * before * after) / (before + after));
  }
  return t => {
    if (loop) t = ((t % length) + length) % length;
    if (t <= times[0]) return values[0];
    if (t >= times[n - 1]) return values[n - 1];
    let i = 0;
    while (times[i + 1] < t) i++;
    const d = times[i + 1] - times[i],
      u = (t - times[i]) / d,
      u2 = u * u,
      u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * values[i] +
      (u3 - 2 * u2 + u) * d * tangent[i] +
      (-2 * u3 + 3 * u2) * values[i + 1] +
      (u3 - u2) * d * tangent[i + 1]
    );
  };
}

// what every move needs to know about the standing figure
const rigs = new WeakMap();
export function rigOf(G, P) {
  if (rigs.has(G)) return rigs.get(G);
  const T = G.T,
    idle = G.clip('idle'),
    base = {},
    hips0 = new T.Vector3();
  for (const track of idle.tracks) {
    const [name, prop] = track.name.split('.');
    if (prop === 'quaternion') base[name] = new T.Quaternion().fromArray(track.values, 0);
    if (name === 'hips' && prop === 'position') hips0.fromArray(track.values, 0);
  }
  const rig = { base, hips0, turned: {}, armOut: {}, foot: {} };
  posed(P, base, hips0, at => {
    const unturn = P.body.getWorldQuaternion(new T.Quaternion()).invert();
    for (const n in P.bones) rig.turned[n] = unturn.clone().multiply(P.bones[n].getWorldQuaternion(new T.Quaternion()));
    for (const [s, sign] of [
      ['L', 1],
      ['R', -1],
    ]) {
      rig.armOut[s] =
        at('forearm' + s)
          .sub(at('upper_arm' + s))
          .normalize().x * sign;
      const thigh = at('thigh' + s),
        shin = at('shin' + s),
        foot = at('foot' + s);
      rig.foot[s] = { at: foot, high: ankleHeight(P, s), thigh: shin.distanceTo(thigh), shin: foot.distanceTo(shin) };
      rig.foot[s].thighDir = shin.clone().sub(thigh).normalize();
      rig.foot[s].shinDir = foot.clone().sub(shin).normalize();
    }
    // hips are stored in the unit of the bone they hang on
    rig.unit = P.bones.hips.parent.getWorldScale(new T.Vector3()).y / P.body.parent.getWorldScale(new T.Vector3()).y;
  });
  rigs.set(G, rig);
  return rig;
}

// how far the ankle is above the floor
function ankleHeight(P, s) {
  const V = P.bones.hips.position.constructor;
  return P.root.worldToLocal(P.bones['foot' + s].getWorldPosition(new V())).y;
}

// puts the figure in the idle pose, runs work(at), and puts it back as it was
function posed(P, base, hips0, work) {
  const bones = P.bones,
    keep = {},
    hip = bones.hips.position.clone();
  for (const n in bones) {
    keep[n] = bones[n].quaternion.clone();
    if (base[n]) bones[n].quaternion.copy(base[n]);
  }
  bones.hips.position.copy(hips0);
  P.root.updateWorldMatrix(true, false);
  P.body.updateMatrixWorld(true);
  const inverse = P.body.matrixWorld.clone().invert(),
    V = bones.hips.position.constructor;
  work(n => bones[n].getWorldPosition(new V()).applyMatrix4(inverse), inverse);
  for (const n in keep) bones[n].quaternion.copy(keep[n]);
  bones.hips.position.copy(hip);
  P.body.updateMatrixWorld(true);
}

// how strongly each correcting shape shows in the pose the figure stands in now
function measureShapes(at, armOut, out) {
  for (const [s, sign] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const arm = at('forearm' + s)
        .sub(at('upper_arm' + s))
        .normalize(),
      rest = armOut[s] || 0.3,
      thigh = at('thigh' + s),
      shin = at('shin' + s),
      foot = at('foot' + s);
    foot.sub(shin).normalize();
    shin.sub(thigh).normalize();
    out['CS_armout.' + s].push(clamp01((arm.x * sign - rest) / (0.985 - rest)));
    out['CS_armup.' + s].push(0);
    out['CS_armfwd.' + s].push(clamp01((arm.z - 0.15) / 0.8) * clamp01(1 - Math.max(0, arm.y)));
    out['CS_knee.' + s].push(clamp01(Math.acos(Math.max(-1, Math.min(1, shin.dot(foot)))) / (85 * DEG)));
    out['CS_hip.' + s].push(
      clamp01(Math.acos(Math.max(-1, Math.min(1, -shin.y))) / (85 * DEG)) * (shin.z > 0 ? 1 : 0.3),
    );
  }
}

// turns a move into a clip and hands it to the character engine under this name
export function addMove(G, P, name, move) {
  const T = G.T,
    rig = rigOf(G, P),
    { base, hips0, turned, foot, unit } = rig,
    frames = Math.round(move.sec * FPS),
    keys = move.k,
    channels = {};
  // every number of every pose becomes its own curve
  const names = new Set(keys.flatMap(k => Object.keys(k[1])));
  for (const n of names) {
    const size = Math.max(...keys.map(k => (k[1][n] || []).length));
    channels[n] = Array.from({ length: size }, (_, i) =>
      curve(
        keys.map(k => k[0]),
        keys.map(k => (k[1][n] && k[1][n][i]) || 0),
        move.loop,
        move.sec,
      ),
    );
  }
  const read = (n, t, zero) => (channels[n] ? zero.map((z, i) => (channels[n][i] ? channels[n][i](t) : z)) : zero);
  const lift = t => {
    let y = 0;
    for (const [a, b, h] of move.hops || [])
      if (t > a && t < b) y += h * 4 * ((t - a) / (b - a)) * (1 - (t - a) / (b - a));
    return y;
  };
  const legs = ['thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'],
    moved = [...new Set([...[...names].filter(n => P.bones[n]), 'hips', ...legs])],
    helpers = Object.keys(SHARE).filter(h => P.bones[h] && base[h] && moved.includes(SHARE[h][0])),
    turns = Object.fromEntries([...moved, ...helpers].map(n => [n, []])),
    places = [],
    times = [],
    shapes = Object.fromEntries(SHAPES.map(s => [s, []]));
  const X = new T.Vector3(1, 0, 0),
    Y = new T.Vector3(0, 1, 0),
    Z = new T.Vector3(0, 0, 1),
    q = () => new T.Quaternion(),
    spun = (axis, degrees) => q().setFromAxisAngle(axis, degrees * DEG),
    byAngles = a => spun(Z, a[2]).multiply(spun(Y, a[1])).multiply(spun(X, a[0]));
  // a turn that takes bone direction `from` to `to`, keeping the knee's own axis sideways
  const frame = (dir, side) => {
    const x = side.clone().addScaledVector(dir, -side.dot(dir)).normalize();
    return new T.Matrix4().makeBasis(x, dir, new T.Vector3().crossVectors(x, dir));
  };
  const aim = (from, to, side) =>
    q()
      .setFromRotationMatrix(frame(to, side))
      .multiply(q().setFromRotationMatrix(frame(from, X)).invert());

  posed(P, base, hips0, (at, inverse) => {
    const bones = P.bones,
      unturn = q().setFromRotationMatrix(new T.Matrix4().extractRotation(inverse)),
      facing = n => unturn.clone().multiply(bones[n].getWorldQuaternion(q()));
    for (let f = 0; f <= frames; f++) {
      const t = f / FPS;
      times.push(t);
      const yaw = read('yaw', t, [0])[0],
        whole = spun(Y, yaw),
        up = lift(t),
        hip = new T.Vector3(...read('hip', t, [0, 0, 0])).applyQuaternion(whole);
      for (const n of moved) {
        if (legs.includes(n)) continue;
        // a loop wraps around, so a late joint has the end of the last round to follow
        const late = LATE[n] || 0,
          when = move.loop ? t - late : f === frames ? move.sec : Math.max(0, t - late);
        let turn = byAngles(read(n, when, [0, 0, 0]));
        if (n === 'hips') turn = whole.clone().multiply(turn);
        bones[n].quaternion.copy(base[n]).multiply(turned[n].clone().invert().multiply(turn).multiply(turned[n]));
      }
      bones.hips.position.set(hips0.x + hip.x / unit, hips0.y + (hip.y + up) / unit, hips0.z + hip.z / unit);
      bones.hips.updateMatrixWorld(true);
      for (const s of ['L', 'R']) {
        const leg = foot[s],
          [dx, dy, dz, heel, out] = read('ft' + s, t, [0, 0, 0, 0, 0]),
          point = spun(Y, yaw + out * (s === 'L' ? 1 : -1)),
          tilt = point.clone().multiply(spun(X, heel));
        // heel up: the ankle turns around the ball of the foot, which stays down
        const ball = new T.Vector3(0, -leg.high, BALL),
          ankle = new T.Vector3(leg.at.x + dx, leg.at.y + dy, leg.at.z + dz).applyQuaternion(whole);
        ankle.y += up;
        ankle.add(ball.clone().applyQuaternion(point)).sub(ball.clone().applyQuaternion(tilt));
        const from = at('thigh' + s),
          line = ankle.clone().sub(from),
          reach = Math.min(line.length(), (leg.thigh + leg.shin) * 0.9995);
        line.normalize();
        const side = X.clone().applyQuaternion(point);
        side.addScaledVector(line, -side.dot(line)).normalize();
        const along = (leg.thigh ** 2 + reach ** 2 - leg.shin ** 2) / (2 * reach),
          bend = Math.sqrt(Math.max(0, leg.thigh ** 2 - along ** 2)),
          forward = new T.Vector3().crossVectors(line, side).negate();
        if (forward.dot(Z.clone().applyQuaternion(point)) < 0) forward.negate();
        const knee = from.clone().addScaledVector(line, along).addScaledVector(forward, bend),
          end = from.clone().addScaledVector(line, reach);
        const set = (n, want) => {
          bones[n].quaternion.copy(facing(bones[n].parent.name).invert().multiply(want));
          bones[n].updateMatrixWorld(true);
        };
        set('thigh' + s, aim(leg.thighDir, knee.clone().sub(from).normalize(), side).multiply(turned['thigh' + s]));
        set('shin' + s, aim(leg.shinDir, end.clone().sub(knee).normalize(), side).multiply(turned['shin' + s]));
        set('foot' + s, tilt.multiply(turned['foot' + s]));
      }
      for (const n of moved) turns[n].push(...bones[n].quaternion.toArray());
      for (const h of helpers) {
        const [bone, share] = SHARE[h],
          part = base[bone].clone().invert().multiply(bones[bone].quaternion);
        turns[h].push(...base[h].clone().multiply(q().slerp(part, share)).toArray());
      }
      places.push(...bones.hips.position.toArray());
      measureShapes(at, rig.armOut, shapes);
    }
  });
  const tracks = [new T.VectorKeyframeTrack('hips.position', times, places)];
  for (const n in turns) {
    // the shorter way round between two frames
    const v = turns[n];
    for (let i = 4; i < v.length; i += 4)
      if (v[i] * v[i - 4] + v[i + 1] * v[i - 3] + v[i + 2] * v[i - 2] + v[i + 3] * v[i - 1] < 0)
        for (let j = 0; j < 4; j++) v[i + j] = -v[i + j];
    tracks.push(new T.QuaternionKeyframeTrack(n + '.quaternion', times, v));
  }
  // whatever this move leaves alone stays as it is when standing
  for (const track of G.clip('idle').tracks) {
    if (track.name === 'hips.position' || track.name.includes('morph') || turns[track.name.split('.')[0]]?.length)
      if (track.name.includes('morph') || !track.name.endsWith('.scale')) continue;
    const size = track.getValueSize();
    tracks.push(new track.constructor(track.name, [0], Array.from(track.values.slice(0, size))));
  }
  P.body.traverse(mesh => {
    if (!mesh.isMesh || !mesh.name || !mesh.morphTargetDictionary || mesh.userData.src) return;
    for (const s of SHAPES) {
      const i = mesh.morphTargetDictionary[s];
      if (i != null)
        tracks.push(new T.NumberKeyframeTrack(mesh.name + '.morphTargetInfluences[' + i + ']', times, shapes[s]));
    }
  });
  const kept = move.armsOn && G.clip(move.armsOn);
  G.addClip(name, new T.AnimationClip(name, move.sec, kept ? armsOnly(G.T, P, kept, tracks, times, shapes) : tracks), {
    loop: !!move.loop,
    own: kept ? 0 : 1,
  });
}

// the arms of a new move on the body of an older clip of the same length
const ARMS = /^(shoulder|upper_arm|forearm|hand|index|middle|ring|little|thumb)/;
const SHAPES_OF = /^(.+)\.morphTargetInfluences$/;
function armsOnly(T, P, kept, tracks, times, shapes) {
  const out = [...tracks, ...kept.tracks].filter(track => ARMS.test(track.name) === tracks.includes(track)),
    all = [];
  for (const track of out) {
    const [, name] = track.name.match(SHAPES_OF) || [],
      dictionary = name && P.body.getObjectByName(name)?.morphTargetDictionary;
    if (!dictionary) {
      all.push(track);
      continue;
    }
    // shapes of the arms follow the new move, those of the legs the older clip
    const size = track.getValueSize();
    for (const s in dictionary) {
      const i = dictionary[s],
        arm = s.startsWith('CS_arm');
      all.push(
        new T.NumberKeyframeTrack(
          track.name + '[' + i + ']',
          arm ? times : track.times,
          arm ? shapes[s] : track.values.filter((_, k) => k % size === i),
        ),
      );
    }
  }
  return all;
}

// ---- the moves every game shares ----

const armsUp = (reach, bend) => ({
  shoulderL: [0, 0, 14],
  shoulderR: [0, 0, -14],
  upper_armL: [-reach, 0, -0.27 * reach],
  upper_armR: [-reach, 0, 0.27 * reach],
  forearmL: [-bend, 0, 0],
  forearmR: [-bend, 0, 0],
});
const armsBack = {
  upper_armL: [34, 0, 14],
  upper_armR: [34, 0, -14],
  forearmL: [-46, 0, 0],
  forearmR: [-46, 0, 0],
};
const crouch = (down, lean) => ({ hip: [0, -down, 0], spine: [lean, 0, 0], head: [-lean * 0.6, 0, 0] });
const tiptoe = { ftL: [0, 0, 0, 24], ftR: [0, 0, 0, 24] };

// two hops with both arms thrown up, a pull down between them, then an easy way back to standing
const CHEER = {
  sec: 1.8,
  hops: [
    [0.34, 0.64, 0.085],
    [0.84, 1.12, 0.065],
  ],
  k: [
    [0, {}],
    [0.2, { ...crouch(0.045, 13), ...armsBack }],
    [0.34, { ...tiptoe, hip: [0, 0.012, 0], ...armsUp(118, 22), head: [-6, 0, 0] }],
    [
      0.48,
      {
        ...armsUp(162, 6),
        spine: [-5, 0, 0],
        head: [-10, 0, 5],
        ftL: [0.01, 0, -0.02, 26],
        ftR: [-0.01, 0, -0.02, 26],
      },
    ],
    [0.64, { ...tiptoe, hip: [0, 0.006, 0], ...armsUp(156, 16), head: [-8, 0, 3] }],
    [0.74, { ...crouch(0.036, 7), ...armsUp(126, 68), head: [-6, 0, 0] }],
    [0.84, { ...tiptoe, hip: [0, 0.01, 0], ...armsUp(146, 30), head: [-7, 0, -3] }],
    [
      0.98,
      {
        ...armsUp(164, 4),
        spine: [-5, 0, 0],
        head: [-10, 0, -6],
        ftL: [0.01, 0, -0.02, 26],
        ftR: [-0.01, 0, -0.02, 26],
      },
    ],
    [1.12, { ...tiptoe, hip: [0, 0.006, 0], ...armsUp(158, 12), head: [-8, 0, -4] }],
    [1.24, { ...crouch(0.03, 6), ...armsUp(140, 34), head: [-5, 0, 0] }],
    [1.4, { hip: [0, -0.006, 0], ...armsUp(118, 48), head: [-3, 0, 0] }],
    [1.8, {}],
  ],
};

// the same joy while sitting: a kart, a sled, a seat beside the court. Hands beside the head, never in it
const SEATED_CHEER = {
  sec: 1,
  loop: true,
  armsOn: 'sitcheer',
  k: [
    [0, {}],
    [0.26, armsUp(128, 40)],
    [0.42, armsUp(158, 10)],
    [0.54, armsUp(142, 34)],
    [0.68, armsUp(158, 10)],
    [1, {}],
  ],
};

// hello: the weight moves onto one leg, the other shoulder drops and the hand swings from the elbow
const WAVE = (() => {
  const lean = {
    hip: [0.022, -0.006, 0],
    hips: [0, 0, -3],
    spine: [0, 0, 6],
    ftL: [0.012, 0, 0],
    ftR: [0, 0, 0.004, 14],
  };
  const hand = (swing, tilt) => ({
    ...lean,
    shoulderR: [0, 0, -12],
    upper_armR: [-72, -44, 0],
    forearmR: [-84, swing - 14, 0],
    handR: [0, swing * 0.5, 0],
    upper_armL: [4, 0, 6],
    forearmL: [-12, 0, 0],
    head: [-3, 4, tilt],
    chest: [0, 0, swing * 0.05],
  });
  return {
    sec: 2,
    k: [
      [0, {}],
      [0.14, { hip: [0.008, -0.012, 0], upper_armR: [8, 0, -8], forearmR: [-20, 0, 0], spine: [3, 0, 0] }],
      [0.42, hand(-22, 6)],
      [0.62, hand(26, 9)],
      [0.82, hand(-26, 6)],
      [1.02, hand(26, 9)],
      [1.22, hand(-24, 6)],
      [1.42, hand(18, 8)],
      [1.6, { ...hand(-6, 4), upper_armR: [-66, -40, 0], forearmR: [-50, -6, 0] }],
      [2, {}],
    ],
  };
})();

// the winner's dance: side steps on the beat, first with punches to the sky, then rolling the arms at the chest
const GROOVE = (() => {
  const beat = 0.48,
    k = [],
    wide = 0.05,
    punch = side => ({
      ['upper_arm' + side]: [-164, 0, side === 'L' ? -40 : 40],
      ['forearm' + side]: [-6, 0, 0],
      ['shoulder' + side]: [0, 0, side === 'L' ? 16 : -16],
    }),
    ready = side => ({
      ['upper_arm' + side]: [-40, 0, side === 'L' ? 30 : -30],
      ['forearm' + side]: [-104, 0, 0],
    }),
    roll = up => ({
      upper_armL: [-58 - 16 * up, 0, 22],
      forearmL: [-74 - 18 * up, 26, 0],
      upper_armR: [-58 + 16 * up, 0, -22],
      forearmR: [-74 + 18 * up, -26, 0],
    });
  // step to the left on the beat, the right foot closes in on the next one; then the other way
  const at = (b, pose) => k.push([+(b * beat).toFixed(3), pose]);
  const step = (b, arms) => {
    const away = b % 4 < 2 ? 1 : -1, // which way this step goes
      stand = away > 0 ? 'ftL' : 'ftR',
      close = away > 0 ? 'ftR' : 'ftL',
      x = wide * away;
    // the step lands: weight sinks onto the new leg
    at(b, {
      hip: [x * 0.72, -0.026, 0],
      hips: [0, 6 * away, -4 * away],
      spine: [4, -4 * away, 5 * away],
      head: [0, 4 * away, -6 * away],
      [stand]: [x, 0, 0, 0, 8],
      [close]: [-x * 0.9, 0, 0, 16, 8],
      ...arms[0],
    });
    at(b + 0.5, {
      hip: [x * 1.05, 0.004, 0],
      hips: [0, 2 * away, 3 * away],
      spine: [0, 0, -3 * away],
      head: [-5, 0, 3 * away],
      [stand]: [x, 0, 0, 0, 8],
      [close]: [x * 0.1, 0.032, 0, 24, 8],
      ...arms[1],
    });
    at(b + 1, {
      hip: [x * 1.1, -0.024, 0],
      hips: [0, -4 * away, 4 * away],
      spine: [4, 3 * away, -5 * away],
      head: [0, -3 * away, 6 * away],
      [stand]: [x, 0, 0, 0, 8],
      [close]: [x * 0.86, 0, 0.012, 22, 8],
      ...arms[2],
    });
    at(b + 1.5, {
      hip: [x * 0.4, 0.004, 0],
      hips: [0, 0, 0],
      head: [-5, 0, 0],
      [stand]: [x, 0, 0, 6, 8],
      [close]: [-x * 0.2, 0.034, 0, 20, 8],
      ...arms[3],
    });
  };
  const L = { ...punch('L'), ...ready('R') },
    R = { ...punch('R'), ...ready('L') },
    both = { ...ready('L'), ...ready('R') };
  step(0, [L, both, L, both]);
  step(2, [R, both, R, both]);
  step(4, [roll(1), roll(0), roll(-1), roll(0)]);
  step(6, [roll(1), roll(0), roll(-1), both]);
  at(8, k[0][1]);
  return { sec: 8 * beat, loop: true, k };
})();

// "yes!": the fist drops to the hip as the knees bend, then shoots up as the legs push; twice on each side
const PUMP = (() => {
  const beat = 0.56,
    stance = { ftL: [0.024, 0, 0, 0, 10], ftR: [-0.024, 0, 0, 0, 10] };
  const load = {
      ...stance,
      hip: [-0.012, -0.034, 0],
      spine: [9, -12, 0],
      head: [-4, 10, 0],
      upper_armR: [24, 0, -16],
      forearmR: [-104, 0, 0],
      upper_armL: [-30, 0, 24],
      forearmL: [-70, 0, 0],
    },
    punch = {
      ...stance,
      hip: [-0.022, 0.006, 0],
      hips: [0, 0, 4],
      spine: [-4, 10, -7],
      head: [-9, -6, 5],
      ftL: [0.024, 0, 0, 20, 10],
      shoulderR: [0, 0, -14],
      upper_armR: [-158, 0, 36],
      forearmR: [-14, 0, 0],
      upper_armL: [6, 0, 22],
      forearmL: [-92, 0, 0],
    };
  const round = (from, a, b) => [
    [from, a],
    [from + beat * 0.42, b],
    [from + beat * 0.62, b],
  ];
  return {
    sec: 4 * beat,
    loop: true,
    k: [
      ...round(0, load, punch),
      ...round(beat, load, punch),
      ...round(beat * 2, mirror(load), mirror(punch)),
      ...round(beat * 3, mirror(load), mirror(punch)),
      [beat * 4, load],
    ],
  };
})();

// a good loser claps for the winner, with the weight moving from leg to leg
const APPLAUD = (() => {
  const claps = 8,
    beat = 0.3,
    k = [];
  for (let i = 0; i <= claps * 2; i++) {
    const shut = i % 2 === 0,
      sway = Math.cos((i / (claps * 2)) * Math.PI * 2);
    k.push([
      +((i * beat) / 2).toFixed(3),
      {
        hip: [0.016 * sway, shut ? -0.007 : -0.002, 0],
        hips: [0, 0, -2 * sway],
        spine: [2, 0, 4 * sway],
        head: [shut ? 3 : 0, 0, -4 * sway],
        ftL: [0.012, 0, 0, 0, 6],
        ftR: [-0.012, 0, 0, 0, 6],
        upper_armL: [-40, 0, 14],
        upper_armR: [-40, 0, -14],
        forearmL: [-78, shut ? -50 : -8, 0],
        forearmR: [-78, shut ? 50 : 8, 0],
      },
    ]);
  }
  return { sec: claps * beat, loop: true, k };
})();

// hands on the hips, one foot tapping: "next time"
const HIPS = (() => {
  const pose = (sway, tap) => ({
    hip: [0.02 + 0.006 * sway, -0.006, 0],
    hips: [0, -5, -4],
    spine: [0, 5, 6 + 2 * sway],
    head: [3, 4 * sway, -5 - 3 * sway],
    ftL: [0.014, 0, 0, 0, 8],
    ftR: [-0.024, tap * 0.006, 0.02, 0, 20],
    shoulderL: [0, 0, 5],
    shoulderR: [0, 0, -5],
    upper_armL: [10, 0, 50],
    upper_armR: [10, 0, -50],
    forearmL: [-8, 0, -100],
    forearmR: [-8, 0, 100],
  });
  return {
    sec: 2.8,
    loop: true,
    k: [0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8].map((t, i) => [
      t,
      pose(Math.cos((t / 2.8) * Math.PI * 2), i % 2),
    ]),
  };
})();

// the cup held high beside the head, the other hand on the hip, bouncing at the knees
const LIFT = (() => {
  const pose = (down, sway) => ({
    hip: [-0.014 * sway, -0.004 - 0.026 * down, 0],
    hips: [0, 5 * sway, 0],
    spine: [3 * down, 0, 5],
    head: [-5 + 3 * down, -6, 4 * sway],
    ftL: [0.026, 0, 0, 0, 12],
    ftR: [-0.02, 0, 0, 0, 10],
    shoulderR: [0, 0, -14],
    upper_armR: [-146 + 10 * down, 0, 52],
    forearmR: [-10 - 26 * down, 0, 0],
    upper_armL: [10, 0, 50],
    forearmL: [-8, 0, -100],
  });
  return {
    sec: 2.4,
    loop: true,
    k: [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4].map((t, i) => [t, pose(i % 2, Math.cos((t / 2.4) * Math.PI * 2))]),
  };
})();

// one small happy hop on the spot
const HOP = {
  sec: 0.8,
  hops: [[0.24, 0.48, 0.055]],
  k: [
    [0, {}],
    [
      0.15,
      {
        ...crouch(0.032, 8),
        upper_armL: [16, 0, 10],
        upper_armR: [16, 0, -10],
        forearmL: [-24, 0, 0],
        forearmR: [-24, 0, 0],
      },
    ],
    [
      0.24,
      {
        ...tiptoe,
        hip: [0, 0.01, 0],
        upper_armL: [-24, 0, 22],
        upper_armR: [-24, 0, -22],
        forearmL: [-40, 0, 0],
        forearmR: [-40, 0, 0],
      },
    ],
    [
      0.48,
      {
        ...tiptoe,
        hip: [0, 0.004, 0],
        upper_armL: [-20, 0, 34],
        upper_armR: [-20, 0, -34],
        forearmL: [-34, 0, 0],
        forearmR: [-34, 0, 0],
      },
    ],
    [
      0.57,
      {
        ...crouch(0.026, 5),
        upper_armL: [-8, 0, 16],
        upper_armR: [-8, 0, -16],
        forearmL: [-26, 0, 0],
        forearmR: [-26, 0, 0],
      },
    ],
    [0.8, {}],
  ],
};

// leaping from space to space: two leaps, one leading with each leg. The game moves the figure up and along,
// and sets the moment with Person.seek, so the feet land exactly on the space.
const LEAP = (() => {
  const land = {
    ...crouch(0.034, 11),
    upper_armL: [16, 0, 14],
    upper_armR: [16, 0, -14],
    forearmL: [-34, 0, 0],
    forearmR: [-34, 0, 0],
  };
  const leap = [
    [
      0.1,
      {
        hip: [0, 0.008, 0.01],
        spine: [4, 0, 0],
        ftL: [0, 0.03, 0.02, 10],
        ftR: [0, 0.004, -0.03, 34],
        upper_armL: [6, 0, 34],
        upper_armR: [-34, 0, -30],
        forearmL: [-36, 0, 0],
        forearmR: [-44, 0, 0],
      },
    ],
    [
      0.25,
      {
        hip: [0, 0.01, 0],
        spine: [5, 5, 0],
        head: [-4, -3, 0],
        ftL: [0, 0.095, 0.06, 0],
        ftR: [0, 0.055, -0.085, 44],
        upper_armL: [14, 0, 52],
        upper_armR: [-58, 0, -40],
        forearmL: [-34, 0, 0],
        forearmR: [-46, 0, 0],
      },
    ],
    [
      0.41,
      {
        hip: [0, 0.004, 0],
        spine: [7, 2, 0],
        head: [-3, 0, 0],
        ftL: [0, 0.02, 0.045, -8],
        ftR: [0, 0.03, -0.02, 24],
        upper_armL: [8, 0, 40],
        upper_armR: [-24, 0, -40],
        forearmL: [-32, 0, 0],
        forearmR: [-36, 0, 0],
      },
    ],
  ];
  return {
    sec: 1,
    loop: true,
    k: [[0, land], ...leap, [0.5, land], ...leap.map(([at, pose]) => [at + 0.5, mirror(pose)]), [1, land]],
  };
})();

export const SHARED = {
  cheer: CHEER,
  sitcheer: SEATED_CHEER,
  wave: WAVE,
  groove: GROOVE,
  pump: PUMP,
  applaud: APPLAUD,
  hips: HIPS,
  lift: LIFT,
  hop: HOP,
  leap: LEAP,
};

const waiting = new Set(Object.keys(SHARED));
export const isWaiting = name => waiting.has(name);
// builds a shared move the first time someone needs it
export function ready(G, P, name) {
  if (!waiting.delete(name)) return;
  try {
    addMove(G, P, name, SHARED[name]);
  } catch (error) {
    if (window.report) window.report(error); // the engine still has its older version of this move
  }
}
// builds the rest one at a time while the game has nothing else to do
export function readyWhenIdle(G, P) {
  const idle = window.requestIdleCallback || (work => setTimeout(work, 200));
  const next = () => {
    const [name] = waiting;
    if (!name || !P.root) return;
    ready(G, P, name);
    idle(next);
  };
  idle(next);
}
