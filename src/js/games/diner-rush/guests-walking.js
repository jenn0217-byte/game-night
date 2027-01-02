/*
 * Diner Rush: guests come in through the door, move up the line, walk round the tables to their chairs and out again.
 * Only the picture: both phones of a game together work it out themselves.
 */
const LINE_SPEED = 64, // how far somebody walks in a second
  LONGEST_WALK = 1.9, // seconds to the last table, so nobody waits long for their feet
  SITTING_DOWN = 0.26,
  LINE_SIZE = 0.84,
  walksOf = new WeakMap();
const doorOf = layout => ({ x: doorPlace(layout), y: wallLine(layout) + 2 });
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
const lengthOf = points =>
  points.slice(1).reduce((sum, [x, y], k) => sum + Math.hypot(x - points[k][0], y - points[k][1]), 0);
/* where somebody is after `far` along these points, and which way they go */
const alongPath = (points, far) => {
  for (let k = 1; k < points.length; k++) {
    const [x0, y0] = points[k - 1],
      dx = points[k][0] - x0,
      dy = points[k][1] - y0,
      leg = Math.hypot(dx, dy);
    if (far <= leg) return { x: x0 + (dx * far) / (leg || 1), y: y0 + (dy * far) / (leg || 1), dx, dy };
    far -= leg;
  }
  const [x, y] = points[points.length - 1];
  return { x, y, dx: 0, dy: 0, done: true };
};
/* the picture of somebody who walks: from the side, towards us or away from us */
const STRIDE = 13; // two steps
const walkPose = (dx, dy, way) => {
  const step = (((way / STRIDE) % 1) + 1) % 1;
  if (Math.abs(dx) > Math.abs(dy) * 0.8) return ['walk' + Math.floor(step * 6), dx < 0];
  return [(dy < 0 ? 'back' : 'front') + Math.floor(step * 4), false];
};
const aisleBelow = (layout, T, y) => (T.ctr ? y + 4 : y > 80 ? layout.A3 + 1 : layout.A2);
/* from the aisle in front of a table round its end to one chair; the chairs at the back are reached from behind */
const wayToChair = (state, layout, i, k) => {
  const T = state.tab[i],
    [x, y] = layout.tab[i],
    size = T.ctr ? dinerChairSize(state, layout.W) : dinerTableSize(state, layout.W),
    seat = seatSpot(T, k),
    seatX = x + seat.x * size,
    seatY = y + seat.y * size,
    first = T.ctr && state.tab[i - 1] && !state.tab[i - 1].ctr,
    outside = T.ctr ? x + (first ? -9 : 9) * size : x + seat.side * (seatsOf(T) < 3 ? 13 : 16.5) * size,
    aisle = aisleBelow(layout, T, y);
  return seat.name === 'side'
    ? [
        [outside, aisle],
        [outside, seatY + 0.6],
        [seatX, seatY],
      ]
    : [
        [outside, aisle],
        [outside, seatY - 3.5 * size],
        [seatX, seatY - 3.5 * size],
      ];
};
/* the ways of a whole group from the line to their chairs, and how many seconds the longest takes */
const waysToTable = (state, layout, i, guest, from, dropped) => {
  const ways = [...Array(guest.n).keys()].map(k => {
      const start = [from.x + (k - (guest.n - 1) / 2) * 4.2, from.y - (k % 2) * 1.1],
        chair = wayToChair(state, layout, i, k);
      if (dropped) return [start, chair[chair.length - 1]];
      const aisle = chair[0][1],
        out = doorPlace(layout) + 15;
      return from.x < out ? [start, [out + k * 2, aisle], ...chair] : [start, ...chair];
    }),
    longest = Math.max(...ways.map(lengthOf)),
    speed = dropped ? Math.max(90, longest / 0.3) : Math.max(LINE_SPEED, longest / LONGEST_WALK);
  /* not in step: one after the other, as far as the longest way leaves time for it */
  const waits = ways.map((way, k) => Math.min(dropped ? 0 : k * 0.16, (longest - lengthOf(way)) / speed));
  return { ways, waits, speed, lasts: longest / speed + SITTING_DOWN };
};
/* how long a group from place `place` of the line walks to this table, in seconds */
const walkingTime = (state, layout, i, guest, place) => {
  const [x, y] = layout.line[Math.min(place, 5)];
  return waysToTable(state, layout, i, guest, { x, y }, false).lasts;
};
const startLeaving = (walks, layout, guest, ways, cross) => {
  const door = doorOf(layout),
    now = performance.now();
  ways.forEach((way, k) => {
    const last = way[way.length - 1],
      path = [...way];
    if (last[0] > layout.W * 0.25) path.push([door.x + 13 + k * 1.5, last[1]]);
    path.push([door.x + (k - (guest.n - 1) / 2) * 2, door.y]);
    walks.leaving.push({ guest, k, path, long: lengthOf(path), at: now, wait: walks.sat ? k * 0.09 : 0, cross });
  });
};
/* where every guest is in this frame: compares the line and the tables with the frame before */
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
    if (!atTable.has(id)) {
      const ways = [...Array(walk.guest.n).keys()].map(k => [[walk.x + (k - (walk.guest.n - 1) / 2) * 4.2, walk.y]]);
      return startLeaving(walks, layout, walk.guest, ways, walk.guest.p <= 0.1);
    }
    const i = state.tab.findIndex(T => T.c && T.c.id === id),
      dropped = state._drop && now - state._drop.t < 400;
    walks.seating[i] = {
      id,
      at: now,
      dropped,
      ...waysToTable(state, layout, i, state.tab[i].c, dropped ? state._drop : walk, dropped),
    };
  });
  state.L.slice(0, 6).forEach((guest, i) => {
    const [x, y] = layout.line[i],
      heartX = doorPlace(layout) + (i % 2 ? 13.8 : -14.4);
    let walk = walks.line.get(guest.id);
    if (!walk) walks.line.set(guest.id, (walk = { x: door.x, y: door.y, way: 0, heartX }));
    walk.guest = guest;
    const far = Math.hypot(x - walk.x, y - walk.y);
    walk.moving = far > 0.2 && dt > 0;
    if (walk.moving) {
      const step = Math.min(far, dt * LINE_SPEED * Math.min(1, 0.35 + far / 9));
      walk.way += step;
      walk.dx = x - walk.x;
      walk.dy = y - walk.y;
      stepTo(walk, x, y, step);
    }
    walk.heartX += (heartX - walk.heartX) * Math.min(1, dt * 11);
  });
  state.tab.forEach((T, i) => {
    const was = walks.seated[i];
    if (was && !(T.c && T.c.id === was.guest.id) && !(was.guest.thief && was.st === 'eat')) {
      const ways = [...Array(was.guest.n).keys()].map(k => {
        const way = wayToChair(state, layout, i, k).reverse();
        return way;
      });
      walks.sat = true;
      startLeaving(walks, layout, was.guest, ways, was.guest.p <= 0.1);
      walks.sat = false;
    }
    walks.seated[i] = T.c ? { guest: T.c, st: T.st } : null;
  });
  walks.leaving = walks.leaving.filter(walk => {
    const time = (now - walk.at) / 1000 - walk.wait;
    walk.way = Math.max(0, time) * LINE_SPEED * (walk.cross ? 1.2 : 1);
    Object.assign(walk, alongPath(walk.path, walk.way));
    return !walk.done;
  });
  const atDoor = walk => Math.hypot(walk.x - door.x, walk.y - door.y) < 15,
    open = walks.leaving.some(atDoor) || [...walks.line.values()].some(walk => walk.moving && atDoor(walk));
  walks.door = Math.max(0, Math.min(1, (walks.door || 0) + dt * (open ? 7 : -4)));
  return walks;
};
/* who of the group at this table is still on the way: null once all of them sit */
const guestSeating = (state, T, i) => {
  const walks = walksOf.get(state),
    seating = walks && walks.seating[i];
  if (!seating) return null;
  const time = (performance.now() - seating.at) / 1000;
  if (!T.c || T.c.id !== seating.id || time > seating.lasts) {
    walks.seating[i] = null;
    return null;
  }
  const people = seating.ways.map((way, k) => alongPath(way, Math.max(0, time - seating.waits[k]) * seating.speed)),
    walking = people.map((one, k) =>
      !one.done
        ? true
        : time - seating.waits[k] - lengthOf(seating.ways[k]) / seating.speed < SITTING_DOWN
          ? 'down'
          : false,
    );
  return { people, walking, way: time * seating.speed, dropped: seating.dropped };
};
const drawWalker = (ctx, guest, k, place, way, size) => {
  const [pose, flip] = walkPose(place.dx, place.dy, way + k * 5);
  footShadow(ctx, place.x, place.y, size);
  drawGuest(ctx, guest, k, pose, place.x, place.y, { size, flip });
};
/* somebody going home: up from the chair first, and through the door at the end */
const drawLeaving = (ctx, walk, size) => {
  const left = walk.long - walk.way;
  ctx.globalAlpha = Math.max(0, Math.min(1, left / 5));
  drawWalker(ctx, walk.guest, walk.k, walk, walk.way, size);
  if (walk.cross && !walk.k) angryMark(ctx, walk.x + 4, walk.y - 20);
  ctx.globalAlpha = 1;
};
/* somebody in the line: walking up, waiting, or arms folded because it takes too long */
const drawInLine = (ctx, walk, guest, k, x, y) => {
  if (walk.moving) return drawWalker(ctx, guest, k, { x, y, dx: walk.dx, dy: walk.dy }, walk.way, LINE_SIZE);
  footShadow(ctx, x, y, LINE_SIZE);
  drawGuest(ctx, guest, k, guest.p < 2 ? 'cross' : guest.p < 3.3 ? 'tired' : 'stand', x, y, {
    size: LINE_SIZE,
    flip: k % 2 === 1,
    breathing: 7,
  });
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
/* patience of a group in the line: five hearts on top of each other, and above them the color they all wear */
const lineHearts = (ctx, x, y, patience, shake, color) => {
  let full = 0;
  for (let k = 0; k < 5; k++) if (patience > k + 0.05) full++;
  if (shake) x += Math.sin(shake / 45) * 0.35;
  drawFromBitmap(ctx, 'line' + full + color, -4, -9.4, 8, 19.4, x, y, game => {
    softPlate(game, -2.3, -8.2, 4.6, 16.4, 2.3, full < 2 ? '#FFD3D8' : '#fff');
    for (let k = 0; k < 5; k++) heart(game, 0, 6 - k * 2.7, k < full, 0.95);
    game.fillStyle = CHEX[color];
    game.beginPath();
    game.arc(0, -7.1, 2.1, 0, 7);
    game.fill();
    colorShape(game, color, 0, -7.1, 1.15);
  });
};
