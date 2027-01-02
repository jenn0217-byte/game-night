/*
 * One picture with every pose of one kind of guest: a row for each colour, a column for each pose, all cells alike.
 * Runs in the page. pack.py cuts the cells out and puts them close together for the app.
 */
window.dinerGuestPoses = [
  'stand',
  'cross',
  'tired',
  ...[0, 1, 2, 3, 4, 5].map(k => 'walk' + k),
  ...[0, 1, 2, 3].map(k => 'front' + k),
  ...[0, 1, 2, 3].map(k => 'back' + k),
  ...['sit', 'read', 'eat', 'dip', 'cross', 'call', 'down', 'tired'].flatMap(pose => ['side-' + pose, 'rear-' + pose]),
];
/* a cell in metres around its spot on the floor, and how many pixels a metre has */
window.dinerGuestCell = { left: -0.56, right: 0.5, bottom: -0.2, top: 1.25, scale: 240 };
/* where the top of the head is in every pose, in metres from the spot, and how far it is tilted: for hats */
window.dinerGuestHeads = {};
window.dinerGuestSheet = async (name, { rows = 'pgyb', poses = dinerGuestPoses, passes = 6 } = {}) => {
  const [kind, second] = name.split('-'),
    stage = await dinerStage(),
    furniture = dinerFurniture(stage),
    { kit, T, at, unseen } = stage,
    { TABLE, SEAT_PLACES } = furniture,
    cell = dinerGuestCell,
    wide = Math.round((cell.right - cell.left) * cell.scale),
    high = Math.round((cell.top - cell.bottom) * cell.scale),
    sheet = document.createElement('canvas'),
    ctx = sheet.getContext('2d');
  sheet.width = wide * poses.length;
  sheet.height = high * rows.length;
  for (const [row, colour] of [...rows].entries()) {
    const guest = dinerGuests.dress(kind, colour, GNCH, second),
      upset = dinerGuests.dress(kind, colour, GNCH, second),
      weary = dinerGuests.dress(kind, colour, GNCH, second),
      holding = { cane: 'cane', handbag: 'bag' }[guest.holds],
      standing = { poses: guest.stands || [holding], things: guest.carries || [guest.holds] },
      busy = guest.sits || guest.stands;
    const { glad, tired: sad, angry: cross } = dinerGuests.MOODS;
    Object.assign(guest.person.c3, glad, kind === 'phone' && { mouth: 'oh', fMouthSize: 0 });
    if (kind !== 'phone') guest.smile = [0.034, 0.03];
    Object.assign(weary.person.c3, sad);
    Object.assign(upset.person.c3, cross);
    weary.frown = [0.022, 0.011];
    upset.frown = [0.032, 0.018];
    await kit.preload(guest.person);
    const calm = await dinerGuests.actor(kit, guest),
      angry = await dinerGuests.actor(kit, upset),
      tired = await dinerGuests.actor(kit, weary);
    const SEATED = {
      sit: { poses: guest.sits || ['table'], things: guest.sits ? guest.carries : [] },
      read: { poses: ['read'], things: [guest.reads || 'menu'] },
      eat: { poses: ['eat'], things: ['fork'] },
      cross: { poses: ['folded'] },
      call: { poses: ['call'] },
      tired: { poses: ['chin'] },
      dip: { poses: ['dip'], things: ['fork'] },
      down: { half: 'idle', poses: [] },
    };
    const walks = { walk: [6, 1.25], front: [4, 0.22], back: [4, Math.PI - 0.22] };
    for (const [column, pose] of poses.entries()) {
      const [place, doing] = pose.split('-'),
        step = /^(walk|front|back)(\d)$/.exec(pose),
        who = { cross: angry, tired }[doing || pose] || calm,
        set = new T.Group();
      let things = [set];
      if (doing) {
        const { x, z, yaw } = SEAT_PLACES[place],
          table = unseen(furniture.table(0));
        set.add(
          at(furniture.chair(colour), 0, 0, 0),
          who.put({ anim: 'sit', t: 0.6, turn: place === 'side' ? -14 : 0, ...SEATED[doing] }),
        );
        who.figure.root.position.y = doing === 'down' ? -0.02 : -furniture.SIT_LOWER;
        if (doing === 'down') who.figure.root.position.z = 0.05;
        at(set, place === 'side' ? x + TABLE.w / 2 : 0, 0, z, yaw);
        /* the table stands still, the spot of the cell is its edge (side) or its middle line (rear) */
        table.position.x = place === 'side' ? TABLE.w / 2 : -x;
        things.push(table);
      } else if (step) {
        const [steps, yaw] = walks[step[1]];
        set.add(who.put({ ...standing, anim: 'walk', t: step[2] / steps + 0.08 }));
        set.rotation.y = yaw;
      } else {
        const poses =
          pose === 'cross' && !guest.holds && !busy ? ['folded'] : [...standing.poses, pose === 'tired' && 'sag'];
        set.add(who.put({ ...standing, poses, anim: 'idle', t: 0.4 }));
        set.rotation.y = 0.35;
      }
      things = [stage.leaning(things[0]), ...things.slice(1)];
      if (!row) {
        things[0].updateMatrixWorld(true);
        const [low, top] = [0.1, 0.36].map(y => {
          const spot = who.figure.bones.head.localToWorld(new T.Vector3(0, y, 0));
          return [spot.x, spot.y * Math.cos(stage.PITCH) - spot.z * Math.sin(stage.PITCH)];
        });
        dinerGuestHeads[pose] = [...top, Math.atan2(top[0] - low[0], top[1] - low[1])].map(n => +n.toFixed(3));
      }
      ctx.drawImage(stage.shoot(things, { ...cell, passes }), column * wide, row * high);
      who.figure.root.removeFromParent();
    }
    calm.figure.dispose();
    angry.figure.dispose();
    tired.figure.dispose();
  }
  return sheet.toDataURL('image/png');
};
