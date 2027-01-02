/* Diner Rush: the tables with the guests on their chairs, and everything that is put on them */
const TABLE_TOP = 5.8, // how high the top of a table is, in units of the room
  TABLE_FOOT = 3, // the middle of a table stands this much above its place in the layout
  /* beside the table and behind it, from its middle; a table for two is shorter */
  SEATS = [
    { side: -1, x: 11.2, small: 8, y: -0.2, name: 'side' },
    { side: 1, x: 11.2, small: 8, y: -0.2, name: 'side' },
    { side: -1, x: 4.1, small: 4.1, y: -2.5, name: 'rear' },
    { side: 1, x: 4.1, small: 4.1, y: -2.5, name: 'rear' },
  ],
  /* the plate in front of each of them */
  PLATES = [
    { x: 7.2, small: 4.2, y: 0.5 },
    { x: 7.2, small: 4.2, y: 0.5 },
    { x: 3.6, small: 3.6, y: -0.9 },
    { x: 3.6, small: 3.6, y: -0.9 },
  ],
  STOOL_BACK = 3.7; // the guests at the bar sit this far behind it
const seatsOf = T => T.cap || 4;
const seatSpot = (T, k) => {
  if (T.ctr) return { x: 0, y: -STOOL_BACK, side: -1, name: 'rear' };
  const seat = SEATS[k];
  return {
    x: seat.side * (seatsOf(T) < 3 ? seat.small : seat.x),
    y: seat.y - TABLE_FOOT,
    side: seat.side,
    name: seat.name,
  };
};
const plateSpot = (T, k) => {
  if (T.ctr) return { x: 0, y: -8.2 };
  const plate = PLATES[k];
  return { x: SEATS[k].side * (seatsOf(T) < 3 ? plate.small : plate.x), y: plate.y - TABLE_TOP - TABLE_FOOT };
};
/* since when a table is the way it is, and how many people ate there: known from the frame before */
const tablesSeen = new WeakMap();
const tableSince = (state, i) => {
  const T = state.tab[i],
    now = performance.now();
  let seen = tablesSeen.get(state);
  if (!seen) tablesSeen.set(state, (seen = []));
  const table = (seen[i] ||= { st: T.st, at: 0, n: 2 });
  if (T.c) {
    table.n = T.c.n;
    table.id = T.c.id;
  }
  if (table.st !== T.st) {
    table.st = T.st;
    table.at = now;
  }
  return { ...table, age: (now - table.at) / 1000 };
};
/* what somebody at a table does right now */
const seatedPose = (T, k) => {
  const time = performance.now() / 1000;
  if (T.st === 'menu') return 'read';
  if (T.st === 'eat') return ['dip', 'eat', 'eat', 'sit'][Math.floor(time / 0.42 + k * 1.7) % 4];
  if (T.c.p < 2) return 'cross';
  /* one of them waves at the server */
  if ((T.st === 'order' || T.st === 'check' || T.st === 'baby') && k === 0 && time % 3 < 2) return 'call';
  return 'sit';
};
const paperCard = (ctx, x, y, wide, high, color = '#FFFDF6') => {
  ctx.fillStyle = 'rgba(74,36,24,.25)';
  ctx.beginPath();
  ctx.roundRect(x - wide / 2 + 0.3, y - high / 2 + 0.5, wide, high, 1);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - wide / 2, y - high / 2, wide, high, 1);
  ctx.fill();
};
/* the sign with the number of the table */
const drawNumberCard = (ctx, x, y, n) => {
  putThing(ctx, 'stand', x, y, 1.05);
  ctx.font = dnF(3, 900);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = OL;
  ctx.fillText(String(n), x, y - 3.05);
};
/* the yellow card of guests who have chosen: it hops until somebody takes the order */
const orderCard = (ctx, x, y, n, t) => {
  ctx.save();
  ctx.translate(x, y - Math.abs(Math.sin(t / 160)) * 1.5);
  ctx.rotate(-0.14);
  paperCard(ctx, 0, 0, 7.2, 8, '#FFDD3C');
  ctx.font = dnF(5.8, 900);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = OL;
  ctx.fillText(String(n), 0, 0.3);
  ctx.restore();
};
/* the meal gets smaller while they eat: 3 = all of it, 1 = the last bites */
const mealLeft = T => Math.max(1, Math.min(3, Math.ceil((3 * T.t) / tyOf(T.c).eat)));
/* a plate with what is left of the meal, eaten from the side where the guest sits; just served it comes down from above */
const drawMeal = (ctx, T, k, x, y, age) => {
  const spot = plateSpot(T, k),
    down = Math.min(1, age / 0.24),
    px = x + spot.x * (0.35 + 0.65 * down),
    py = y + spot.y - 8 * (1 - down) ** 2,
    size = T.ctr ? 1.15 : 1.1,
    wide = 4.5 * size,
    eaten = wide * [0, 0.55, 0.3, 0][mealLeft(T)];
  putThing(ctx, 'plate', px, py, size);
  ctx.save();
  ctx.beginPath();
  ctx.rect(px - wide / 2 + (k % 2 ? 0 : eaten), py - wide * 1.4, wide - eaten, wide * 2);
  ctx.clip();
  spr(ctx, 'dn_' + FOOD[T.c.f], px, py + 0.45 * size, wide);
  ctx.restore();
  if (age < 2.5) steamFrom(ctx, px, py - 3.5, performance.now() + k * 300, 0.4);
};
/* a soft light round a table that is free for the group you are about to seat */
const seatHere = (ctx, x, y, wide, high, t) => {
  const beat = 0.6 + 0.4 * Math.sin(t / 150);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, high / wide);
  const glow = ctx.createRadialGradient(0, 0, wide * 0.55, 0, 0, wide);
  glow.addColorStop(0, `rgba(255,214,60,${0.55 * beat})`);
  glow.addColorStop(0.75, `rgba(255,214,60,${0.75 * beat})`);
  glow.addColorStop(1, 'rgba(255,214,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, wide, 0, 7);
  ctx.fill();
  ctx.restore();
};
const heartsPill = (ctx, x, y, patience, size, t) => {
  heartPlate(ctx, patience, t);
  ctx.beginPath();
  ctx.roundRect(x - 8.8 * size, y - 2.2 * size, 17.6 * size, 4.4 * size, 2.2 * size);
  ctx.fill();
  if (patience < 2) ctx.stroke();
  hearts(ctx, x, y, patience, size);
};
/* how each of a group sits while a finger holds them over the table: [pose, color] for every seat */
const drawSeated = (ctx, T, guest, k, pose, x, y) => {
  const seat = seatSpot(T, k);
  drawGuest(ctx, guest, k, seat.name + '-' + pose, x + seat.x, y + seat.y, { flip: seat.side > 0, breathing: 8.5 });
};
/*
 * One table: `walking` says who of the group is still on the way (true) or just sitting down ('down').
 * `held` is the group a finger holds over this table: they try the chairs.
 */
const drawTable = (ctx, state, T, i, x, y, t, walking, held) => {
  const customer = T.c,
    group = customer || held,
    n = group ? group.n : 0,
    since = tableSince(state, i),
    mad = customer && customer.p < 2 && T.st !== 'eat',
    small = seatsOf(T) < 3,
    stateWalking = k => walking && walking[k],
    arriving = walking && walking.some(one => one === true),
    top = y - TABLE_TOP - TABLE_FOOT;
  if (mad) x += Math.sin(t / 45) * 0.35;
  if (T.st === 'free' && !held && state.sel >= 0 && dinerFits(state, T))
    seatHere(ctx, x, y - TABLE_FOOT - 1.5, small ? 17 : 21, 9, t);
  const person = k => {
    if (k < n && stateWalking(k) !== true) {
      const pose = stateWalking(k) || (customer ? seatedPose(T, k) : 'sit');
      return drawSeated(ctx, T, group, k, pose, x, y);
    }
    const seat = seatSpot(T, k);
    putThing(ctx, seat.name + '-' + (T.sc[k] || 'n'), x + seat.x, y + seat.y, 1, seat.side > 0);
  };
  for (let k = 2; k < seatsOf(T); k++) person(k);
  put(ctx, placeSheet(state), small ? 'table2' : 'table4', x, y - TABLE_FOOT);
  const runner = bought(state, 'tables'),
    snack = bought(state, 'snack');
  if (runner) putThing(ctx, 'runner' + Math.min(3, runner), x, y - TABLE_FOOT);
  /* the high chair of the baby stands at the left end */
  if (T.hc) putThing(ctx, 'highchair', x - (small ? 15.5 : 18.5), y - TABLE_FOOT + 1.5, 0.85);
  for (let k = 0; k < Math.min(2, seatsOf(T)); k++) person(k);
  const places = [...Array(seatsOf(T)).keys()].sort((a, b) => b - a),
    each = draw => places.filter(k => k < (customer ? customer.n : since.n)).forEach(draw);
  if (T.st === 'free' || T.st === 'baby' || T.st === 'menu' || arriving)
    places.forEach(k => {
      const spot = plateSpot(T, k);
      put(ctx, placeSheet(state), 'laid', x + spot.x, y + spot.y, 0.95, k % 2 === 1);
    });
  if (snack && !(T.st === 'eat' && n > 2))
    putThing(ctx, 'snack' + Math.min(3, snack), x + (small ? 0 : 0.2), top - 0.9);
  if (T.st === 'dirty')
    each(k => {
      const spot = plateSpot(T, k);
      putThing(ctx, 'dirty1', x + spot.x, y + spot.y, 1.05);
    });
  if (T.st === 'eat' && n) each(k => drawMeal(ctx, T, k, x, y, since.age));
  if (T.st === 'check') {
    each(k => {
      const spot = plateSpot(T, k);
      putThing(ctx, 'dirty1', x + spot.x, y + spot.y, 1.05);
    });
    putThing(ctx, 'money', x + 2.1, top + 1, 1.35);
  }
  const waits = T.st === 'kitchen0' || T.st === 'kitchen' || T.st === 'wait';
  if (T.st === 'order') orderCard(ctx, x, top - 2.4, i + 1, t);
  else if (T.st !== 'eat' || n < 3) drawNumberCard(ctx, x - (waits || T.st === 'check' ? 2.4 : 0), top + 1.4, i + 1);
  if (waits) {
    // what they ordered
    paperCard(ctx, x + 2.7, top - 1.6, 5.4, 5.4);
    spr(ctx, 'dn_' + FOOD[customer.f], x + 2.7, top - 1.6, 4.5, 'c');
  }
  if (!customer || arriving) return;
  if (mad) angryMark(ctx, x + (n > 1 ? (small ? 13 : 16.2) : small ? -13 : -16.2), y - 20.4);
  heartsPill(ctx, x, y - 1.6, customer.p, 0.84, t);
};
/* the bar: two stools, one guest each. The bar itself is drawn once, with the first of them */
const drawStool = (ctx, state, T, i, x, y, t, walking, held) => {
  const customer = T.c,
    guest = customer || held,
    mad = customer && customer.p < 2 && T.st !== 'eat',
    since = tableSince(state, i),
    first = state.tab[i - 1] && !state.tab[i - 1].ctr,
    way = walking && walking[0];
  if (mad) x += Math.sin(t / 45) * 0.35;
  if (T.st === 'free' && !held && state.sel >= 0 && dinerFits(state, T)) seatHere(ctx, x, y - 8, 9, 8, t);
  if (first) putThing(ctx, 'bar', x + 6.5, y);
  if (guest && way !== true) drawSeated(ctx, T, guest, 0, way || (customer ? seatedPose(T, 0) : 'sit'), x, y);
  else {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 9, y - 30, 18, 30 - 8.9);
    ctx.clip();
    putThing(ctx, 'stool-' + (T.sc[0] || 'n'), x, y - 6.4);
    ctx.restore();
  }
  const spot = plateSpot(T, 0);
  if (T.st === 'dirty') putThing(ctx, 'dirty1', x, y + spot.y, 1.1);
  if (T.st === 'eat' && customer) drawMeal(ctx, T, 0, x, y, since.age);
  if (T.st === 'check') putThing(ctx, 'money', x + 2, y + spot.y + 0.6, 1.3);
  if (T.st === 'order') orderCard(ctx, x, y - 6.4, i + 1, t);
  else if (T.st !== 'eat') drawNumberCard(ctx, x - (T.st === 'free' ? 0 : 3.4), y + spot.y + 1, i + 1);
  if (T.st === 'kitchen0' || T.st === 'kitchen' || T.st === 'wait') {
    paperCard(ctx, x + 2.4, y + spot.y - 1.8, 5.2, 5.2);
    spr(ctx, 'dn_' + FOOD[customer.f], x + 2.4, y + spot.y - 1.8, 4.3, 'c');
  }
  if (!customer || way === true) return;
  if (mad) angryMark(ctx, x + 5.4, y - 25);
  heartsPill(ctx, x, y - 2.2, customer.p, 0.66, t);
};
const dinerTabDraw = (ctx, state, T, i, x, y, t, walking, held) => {
  const size = T.ctr ? state._cs || 1 : state._ts || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  (T.ctr ? drawStool : drawTable)(ctx, state, T, i, 0, 0, t, walking, held);
  ctx.restore();
};
