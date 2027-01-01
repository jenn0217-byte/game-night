/*
 * Diner Rush: guests come in through the door, move up the line and walk out again.
 * Only the picture: the shift never waits for anybody's feet, and both phones of a game together work it out themselves.
 */
const LINE_SPEED = 64, // how far a group in the line walks in a second
  LEAVE_SPEED = 56,
  walksOf = new WeakMap();
const doorOf = layout => ({ x: layout.W * (layout.BG ? 0.165 : 0.135), y: layout.K - 1 });
/* moves something towards a place, and says how far it still has to go */
const stepTo = (thing, x, y, far) => {
  const dx = x - thing.x,
    dy = y - thing.y,
    distance = Math.hypot(dx, dy),
    part = distance > far ? far / distance : 1;
  thing.x += dx * part;
  thing.y += dy * part;
  return distance * (1 - part);
};
/* from: where each of them stands at first, measured from the middle of the group */
const startLeaving = (walks, layout, guest, x, y, cross, from) => {
  const door = doorOf(layout),
    path = [];
  if (x > layout.W * 0.25) {
    const aisle = y > 80 ? 99 : layout.A2;
    path.push([x, aisle], [door.x + 13, aisle]);
  }
  path.push([door.x, door.y]);
  walks.leaving.push({ guest, x, y, cross, path, from, way: 0, alpha: 1 });
};
/* the way of a group to its table: along the aisle in front of it, or straight there from where a finger let go */
const SIT_DOWN = 20; // the last steps, from in front of the table to the chairs
const wayToTable = (state, layout, i, from, dropped) => {
  const [x, y] = layout.tab[i],
    points = [[from.x, from.y]];
  if (!dropped) {
    const aisle = state.tab[i].ctr ? y + 3 : y > 80 ? 99 : layout.A2,
      first = Math.min(...layout.tab.map(at => at[0])) - 20;
    if (!state.tab[i].ctr && from.x < first) points.push([first, aisle]);
    points.push([x, aisle]);
  }
  const length = points
      .slice(1)
      .reduce((sum, at, k) => sum + Math.hypot(at[0] - points[k][0], at[1] - points[k][1]), 0),
    last = points[points.length - 1],
    sit = Math.max(SIT_DOWN, Math.hypot(last[0] - x, last[1] - y));
  return { points, length, sit, lasts: Math.max(260, Math.min(1100, (length + sit) * 7.5)) };
};
/* somebody in the line: walking up, waiting, or arms folded because it takes too long */
const linePose = (walk, guest, k) =>
  guestPicture(
    guest,
    k,
    walk.moving ? 'walk' + (Math.floor(walk.way / 2.8 + k * 2) % GUEST_STEPS) : guest.p < 2 ? 'cross' : 'stand',
  );
/* where every guest stands in this frame: compares the line and the tables with the frame before */
const guestWalks = (state, layout) => {
  const now = performance.now(),
    door = doorOf(layout);
  let walks = walksOf.get(state);
  if (!walks) walksOf.set(state, (walks = { at: now, line: new Map(), seated: [], seating: [], leaving: [] }));
  const dt = state.phase === 'play' ? Math.min(0.1, (now - walks.at) / 1000) : 0;
  walks.at = now;
  const inLine = new Set(state.L.map(guest => guest.id)),
    atTable = new Set(state.tab.map(T => T.c && T.c.id));
  walks.line.forEach((walk, id) => {
    if (inLine.has(id)) return;
    walks.line.delete(id);
    if (!atTable.has(id)) return startLeaving(walks, layout, walk.guest, walk.x, walk.y, walk.guest.p <= 0.1);
    const i = state.tab.findIndex(T => T.c && T.c.id === id),
      dropped = state._drop && now - state._drop.t < 400;
    walks.seating[i] = { id, at: now, ...wayToTable(state, layout, i, dropped ? state._drop : walk, dropped) };
  });
  state.L.slice(0, 6).forEach((guest, i) => {
    const [x, y] = layout.line[i],
      heartX = layout.W * 0.135 + (i % 2 ? 13.8 : -14.4);
    let walk = walks.line.get(guest.id);
    if (!walk) {
      walks.line.set(guest.id, (walk = { x: door.x, y: door.y, way: 0, heartX }));
    }
    walk.guest = guest;
    const far = Math.hypot(x - walk.x, y - walk.y);
    walk.moving = far > 0.2 && dt > 0;
    if (walk.moving) {
      const step = Math.min(far, dt * LINE_SPEED * Math.min(1, 0.35 + far / 9));
      walk.way += step;
      stepTo(walk, x, y, step);
    }
    walk.heartX += (heartX - walk.heartX) * Math.min(1, dt * 11);
  });
  state.tab.forEach((T, i) => {
    const was = walks.seated[i];
    if (was && !(T.c && T.c.id === was.guest.id) && !(was.guest.thief && was.st === 'eat')) {
      const [x, y] = layout.tab[i];
      const size = T.ctr ? state._cs || 1 : state._ts || 1;
      startLeaving(walks, layout, was.guest, x, y + 1, was.guest.p <= 0.1, k =>
        T.ctr ? [-2.6 * size, 0] : [(k % 2 ? 14 : -14) * size, k > 1 ? -9 * size : -1],
      );
    }
    walks.seated[i] = T.c ? { guest: T.c, st: T.st } : null;
  });
  walks.leaving = walks.leaving.filter(walk => {
    const [x, y] = walk.path[0],
      before = walk.x;
    walk.way += dt * LEAVE_SPEED;
    const left = stepTo(walk, x, y, dt * LEAVE_SPEED * (walk.cross ? 1.25 : 1));
    if (Math.abs(walk.x - before) > 0.01) walk.right = walk.x > before;
    if (walk.path.length === 1) walk.alpha = Math.min(1, left / 7);
    if (left < 0.3) walk.path.shift();
    return walk.path.length > 0;
  });
  const atDoor = walk => Math.hypot(walk.x - door.x, walk.y - door.y) < 15,
    open = walks.leaving.some(atDoor) || [...walks.line.values()].some(walk => walk.moving && atDoor(walk));
  walks.door = Math.max(0, Math.min(1, (walks.door || 0) + dt * (open ? 7 : -4)));
  return walks;
};
/* the group that is on its way to this table, or null once they sit */
const guestSeating = (state, T, i) => {
  const walks = walksOf.get(state),
    seating = walks && walks.seating[i];
  if (!seating) return null;
  seating.done = (performance.now() - seating.at) / seating.lasts;
  if (T.c && T.c.id === seating.id && seating.done < 1) return seating;
  walks.seating[i] = null;
  return null;
};
const drawSeating = (ctx, state, T, seating, x, y, drawTableEmpty) => {
  const guest = T.c,
    { done, points, length, sit } = seating,
    size = T.ctr ? state._cs || 1 : state._ts || 1,
    way = done * (2 - done) * (length + sit),
    frame = Math.floor((done * seating.lasts) / 75);
  /* how far along the points the group is, then how far each of them is on the way to a chair */
  let left = way,
    at = points[0],
    right = true;
  for (let k = 1; k < points.length; k++) {
    const leg = Math.hypot(points[k][0] - points[k - 1][0], points[k][1] - points[k - 1][1]),
      part = Math.min(1, left / (leg || 1));
    at = [0, 1].map(axis => points[k - 1][axis] + (points[k][axis] - points[k - 1][axis]) * part);
    right = points[k][0] >= points[k - 1][0];
    left -= leg;
    if (left <= 0) break;
  }
  const sitting = Math.max(0, Math.min(1, (way - length) / sit)),
    across = Math.min(1, sitting / 0.65),
    up = Math.max(0, (sitting - 0.4) / 0.6);
  const person = k => {
    const fromX = at[0] + (k - (guest.n - 1) / 2) * 4.2,
      toX = x + (T.ctr ? -2.6 * size : (k % 2 ? 13 : -13) * size),
      toY = k > 1 ? y - 9 * size : y,
      px = fromX + (toX - fromX) * across,
      py = at[1] + (toY - at[1]) * up - Math.abs(Math.sin(frame / 1.6 + k)) * 0.7;
    ctx.fillStyle = 'rgba(40,20,20,.2)';
    ctx.beginPath();
    ctx.ellipse(px, at[1] + (toY - at[1]) * up - 0.2, 3.2, 1.2, 0, 0, 7);
    ctx.fill();
    spr(
      ctx,
      guestPicture(guest, k, 'walk' + ((frame + k * 2) % GUEST_STEPS)),
      px,
      py,
      6.6,
      0,
      sitting > 0 ? toX < fromX : !right,
    );
  };
  /* who sits at the back goes behind the table only once past its end */
  const behindTable = up > 0.25;
  if (behindTable) for (let k = 2; k < guest.n; k++) person(k);
  drawTableEmpty();
  for (let k = behindTable ? Math.min(1, guest.n - 1) : guest.n - 1; k >= 0; k--) person(k);
};
const drawLeaving = (ctx, walk) => {
  const { guest, x, y } = walk,
    frame = Math.floor(walk.way / 2.8);
  ctx.globalAlpha = walk.alpha;
  /* up from the chair, past the end of the table, then side by side */
  const placeOf = k => {
    const beside = [(k - (guest.n - 1) / 2) * 4.2, -(k % 2) * 1.1];
    if (!walk.from || walk.way > 34) return [x + beside[0], y + beside[1]];
    const [fromX, fromY] = walk.from(k),
      down = Math.min(1, walk.way / 12),
      across = Math.max(0, (walk.way - 8) / 26),
      part = across * across * (3 - 2 * across);
    return [x + fromX + (beside[0] - fromX) * part, y + fromY + (beside[1] - fromY) * down];
  };
  ctx.fillStyle = 'rgba(40,20,20,.22)';
  for (let k = 0; k < guest.n; k++) {
    const [px, py] = placeOf(k);
    ctx.beginPath();
    ctx.ellipse(px, py - 0.2, 3.2, 1.2, 0, 0, 7);
    ctx.fill();
  }
  for (let k = guest.n - 1; k >= 0; k--) {
    spr(
      ctx,
      guestPicture(guest, k, 'walk' + ((frame + k * 2) % GUEST_STEPS)),
      placeOf(k)[0],
      placeOf(k)[1] - Math.abs(Math.sin(walk.way / 4.2 + k)) * 0.6,
      6.6,
      0,
      !walk.right,
    );
  }
  if (walk.cross) angryMark(ctx, x + guest.n * 2.1 + 2, y - 19);
  ctx.globalAlpha = 1;
};
/* the group of the line under a finger: the one you see there, so a head never picks the group behind it */
const guestAt = (state, layout, point) => {
  const walks = walksOf.get(state),
    line = state.L.slice(0, 6),
    seen = line.findIndex((guest, i) => {
      const at = (walks && walks.line.get(guest.id)) || { x: layout.line[i][0], y: layout.line[i][1] };
      return Math.abs(point.x - at.x) < guest.n * 2 + 4 && point.y > at.y - 18 && point.y < at.y + 2;
    });
  if (seen >= 0) return seen;
  return line.findIndex((guest, i) => near(point, layout.line[i][0], layout.line[i][1] - 8.5, 14, i < 5 ? 5.8 : 10));
};
/* patience of a group in the line, five hearts on top of each other */
const lineHearts = (ctx, x, y, patience, shake) => {
  let full = 0;
  for (let k = 0; k < 5; k++) if (patience > k + 0.05) full++;
  if (shake) x += Math.sin(shake / 45) * 0.35;
  drawFromBitmap(ctx, 'line' + full, -2.6, -8.4, 5.2, 16.8, x, y, game => {
    game.fillStyle = full < 2 ? '#FFE3E3' : 'rgba(255,255,255,.94)';
    game.strokeStyle = full < 2 ? '#E5322B' : 'rgba(42,32,53,.55)';
    game.lineWidth = full < 2 ? 0.5 : 0.25;
    game.beginPath();
    game.roundRect(-2.2, -8, 4.4, 16, 2.2);
    game.fill();
    game.stroke();
    for (let k = 0; k < 5; k++) heart(game, 0, 5.8 - k * 2.9, k < full, 0.95);
  });
};
/* the door swings open while somebody walks through it */
const drawOpenDoor = (ctx, state, layout, walks) => {
  if (!walks.door || layout.BG) return;
  const { x } = doorOf(layout),
    look = dinerLook(state),
    height = layout.K - 15,
    leaf = 8.5 * (1 - 0.74 * walks.door);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x - 8.5, 3, 17, height, look.gold ? [8, 8, 0, 0] : [2.5, 2.5, 0, 0]);
  ctx.clip();
  ctx.fillStyle = look.gold ? '#1B1638' : '#BFE3F2';
  ctx.fillRect(x - 8.5, 3, 17, height);
  ctx.fillStyle = look.gold ? '#2E2658' : '#8FC58A';
  ctx.fillRect(x - 8.5, height - 2, 17, 6);
  ctx.fillStyle = look.door2 || '#C8202B';
  ctx.fillRect(x - 8.5, 3, leaf, height);
  ctx.fillRect(x + 8.5 - leaf, 3, leaf, height);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.fillRect(x - 8.5 + leaf - 0.8, 3, 0.8, height);
  ctx.fillRect(x + 8.5 - leaf, 3, 0.8, height);
  ctx.restore();
};
