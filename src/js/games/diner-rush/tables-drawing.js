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
  STOOL_BACK = 1.1; // the guests at the bar sit this far behind it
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
  const table = (seen[i] ||= { st: T.st, at: 0, n: 2, before: '', chairs: [...T.sc] });
  if (T.c) {
    table.n = T.c.n;
    table.id = T.c.id;
  }
  if (table.st !== T.st) {
    table.before = table.st;
    table.st = T.st;
    table.at = now;
  }
  return { ...table, age: (now - table.at) / 1000 };
};
/* what somebody at a table does right now */
const seatedPose = (T, k) => {
  const time = performance.now() / 1000,
    weary = T.c.p < 3.3;
  if (T.st === 'menu') return 'read';
  if (T.st === 'eat') return ['dip', 'eat', 'eat', 'sit'][Math.floor(time / 0.42 + k * 1.7) % 4];
  if (T.c.p < 2) return 'cross';
  /* one of them waves at the server */
  if ((T.st === 'order' || T.st === 'check' || T.st === 'baby') && k === 0 && time % 3 < (weary ? 1.1 : 2))
    return 'call';
  return weary ? 'tired' : 'sit';
};
const paperCard = (ctx, x, y, wide, high, color = '#FFFDF6') =>
  softPlate(ctx, x - wide / 2, y - high / 2, wide, high, 1.5, color, 0.2);
/* the yellow card of guests who have chosen: it hops until somebody takes the order */
const orderCard = (ctx, x, y, n, t) => {
  ctx.save();
  ctx.translate(x, y - Math.abs(Math.sin(t / 160)) * 1.5);
  ctx.rotate(-0.14);
  paperCard(ctx, 0, 0, 8, 8.8, '#FFDD3C');
  ctx.font = dnF(6.8, 900);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = OL;
  ctx.fillText(String(n), 0, 0.3);
  ctx.restore();
};
/* what they ordered, on a card that points at them */
const dishCard = (ctx, food, x, y, size = 1) => {
  paperCard(ctx, x, y, 7.8 * size, 7.2 * size);
  spr(ctx, 'dn_' + FOOD[food], x, y, 6.7 * size, 'c');
};
/* the meal gets smaller while they eat: 3 = all of it, 1 = the last bites */
const mealLeft = T => Math.max(1, Math.min(3, Math.ceil((3 * T.t) / tyOf(T.c).eat)));
/* the part of a dish that is still there: the bites come from the side where the guest sits */
const biteLine = (ctx, x, y, wide, eaten, side) => {
  const edge = x + side * (wide / 2 - eaten),
    top = y - wide * 1.1,
    bite = wide * 0.19;
  ctx.beginPath();
  ctx.moveTo(x - side * wide, top);
  ctx.lineTo(edge, top);
  for (let k = 0; k < 7; k++)
    ctx.quadraticCurveTo(edge - side * bite * 1.5, top + bite * (k * 1.05 + 0.52), edge, top + bite * (k + 1) * 1.05);
  ctx.lineTo(x - side * wide, y + wide);
  ctx.closePath();
};
/* a hand of the server at this table, seen from the table itself */
const handHere = (state, spot, k) => {
  const server = spot && serverAt(state, spot.x, spot.y);
  if (!server) return null;
  const [x, y] = handSpot(server, k % 2);
  return [(x - spot.x) / spot.size, (y - spot.y) / spot.size];
};
/* a plate with what is left of the meal; the server sets the plates down one after the other */
const drawMeal = (ctx, state, T, k, x, y, age, spot) => {
  const plate = plateSpot(T, k),
    hand = age < 0.8 && handHere(state, spot, k),
    goal = [x + plate.x, y + plate.y],
    [px, py] = hand ? between(hand, goal, (age - 0.1 - k * 0.09) / 0.26, 2) : goal,
    size = T.ctr ? 1.25 : 1.2,
    wide = 4.5 * size,
    eaten = wide * [0, 0.55, 0.3, 0][mealLeft(T)];
  putThing(ctx, 'plate', px, py, size);
  ctx.save();
  if (eaten) {
    biteLine(ctx, px, py, wide, eaten, k % 2 ? 1 : -1);
    ctx.clip();
  }
  spr(ctx, 'dn_' + FOOD[T.c.f], px, py + 0.45 * size, wide);
  ctx.restore();
  if (age < 2.5) steamFrom(ctx, px, py - 3.5, performance.now() + k * 300, 0.4);
};
/* the used plates: on the table, or on their way into the hands that clear it */
const drawUsed = (ctx, state, T, k, x, y, since, spot) => {
  const plate = plateSpot(T, k),
    from = [x + plate.x, y + plate.y],
    size = T.ctr ? 1.25 : 1.2;
  if (T.st !== 'free') return putThing(ctx, 'dirty1', ...from, size, k % 2 === 1);
  const part = (since.age - 0.06 - k * 0.07) / 0.24,
    hand = part < 1 && handHere(state, spot, k);
  if (hand) putThing(ctx, 'dirty1', ...between(from, hand, part, 2), size, k % 2 === 1);
};
/* notes and coins: on the table, and then in the hand that takes them */
const drawMoney = (ctx, state, T, x, y, since, spot, size) => {
  if (T.st === 'check') return putThing(ctx, 'money', x, y, size);
  const part = (since.age - 0.05) / 0.26,
    hand = since.before === 'check' && part < 1 && handHere(state, spot, 0);
  if (hand) putThing(ctx, 'money', ...between([x, y], hand, part, 3), size);
};
/* a soft light round a table that is free for the group you are about to seat */
const seatHere = (ctx, x, y, wide, high, t) => {
  const beat = 0.7 + 0.3 * Math.sin(t / 150);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, high / wide);
  const glow = ctx.createRadialGradient(0, 0, wide * 0.7, 0, 0, wide);
  glow.addColorStop(0, `rgba(255,214,60,${0.2 * beat})`);
  glow.addColorStop(0.72, `rgba(255,226,110,${0.95 * beat})`);
  glow.addColorStop(0.86, `rgba(255,250,222,${beat})`);
  glow.addColorStop(1, 'rgba(255,250,222,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, wide, 0, 7);
  ctx.fill();
  ctx.restore();
};
/* the strip in front of a table: its number, the hearts of the guests, and for a while what is special about them */
const tableStrip = (ctx, state, T, x, y, n, t, size = 1) => {
  const customer = T.c,
    wide = customer ? 21.6 * size : 0,
    left = x - (customer ? wide / 2 : 3.1 * size),
    tag = customer && tagNow(state, T);
  if (tag) {
    const [words, color, strength] = tag;
    ctx.font = dnF(2.75 * Math.max(size, 0.8), 900);
    const half = ctx.measureText(words).width / 2 + 1.7;
    ctx.save();
    ctx.globalAlpha *= strength;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - half, y - 6.6 * size, half * 2, 6.6 * size, [1.9, 1.9, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(words, x, y - 4.55 * size);
    ctx.restore();
  }
  if (customer) {
    softPlate(ctx, left, y - 2.7 * size, wide, 5.4 * size, 2.7 * size, stripColor(customer.p, t));
    hearts(ctx, x + 2.9 * size, y, customer.p, 1.1 * size);
  }
  const badge = left + 3.1 * size;
  softPlate(ctx, badge - 3.2 * size, y - 3.2 * size, 6.4 * size, 6.4 * size, 3.2 * size, '#4A3B78', 0.12);
  ctx.font = dnF(4.7 * size, 900);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(String(n), badge, y + 0.25 * size);
};
/* how each of a group sits while a finger holds them over the table: [pose, color] for every seat */
const posesSeen = new Map(),
  POSE_CHANGE = 85;
const drawSeated = (ctx, T, guest, k, pose, x, y) => {
  const seat = seatSpot(T, k),
    /* pictures of seated people are measured from the edge of the table (side) or its middle line (rear) */
    px = x + (seat.name === 'side' ? seat.side * (seatsOf(T) < 3 ? 6.94 : 10.13) : seat.x),
    py = T.ctr ? y + seat.y : y - TABLE_FOOT,
    flip = seat.side > 0,
    now = performance.now(),
    who = guest.id * 4 + k;
  let seen = posesSeen.get(who);
  if (!seen) {
    if (posesSeen.size > 60) posesSeen.delete(posesSeen.keys().next().value);
    posesSeen.set(who, (seen = { pose, at: 0 }));
  }
  if (seen.pose !== pose) Object.assign(seen, { before: seen.pose, pose, at: now });
  drawGuest(ctx, guest, k, seat.name + '-' + pose, px, py, { flip, breathing: 8.5 });
  /* the pose before fades out over the new one */
  const fades = 1 - (now - seen.at) / POSE_CHANGE;
  if (fades > 0 && seen.before) {
    ctx.save();
    ctx.globalAlpha *= fades;
    drawGuest(ctx, guest, k, seat.name + '-' + seen.before, px, py, { flip, breathing: 8.5 });
    ctx.restore();
  }
  if (pose !== 'cross') return;
  const head = headOf(guest, k, seat.name + '-cross');
  if (head) angrySteam(ctx, px + head[0] * UNITS * (flip ? -1 : 1), py - (head[1] - 0.12) * UNITS, now + k * 300);
};
/* an empty chair; a colored one shows the shape of its color on the back */
const CHAIR_BACKS = { side: [0.1, -3.8], rear: [0, -8] };
const drawChair = (ctx, seat, color, x, y) => {
  putThing(ctx, seat.name + '-' + color, x + seat.x, y + seat.y, 1, seat.side > 0);
  if (color === 'n') return;
  const [dx, dy] = CHAIR_BACKS[seat.name];
  colorShape(ctx, color, x + seat.x + seat.side * dx, y + seat.y + dy, 1.25);
};
/*
 * One table: `walking` says who of the group is still on the way (true) or just sitting down ('down').
 * `held` is the group a finger holds over this table: they try the chairs.
 */
const drawTable = (ctx, state, T, i, x, y, t, walking, held, spot) => {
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
    drawChair(ctx, seatSpot(T, k), since.chairs[k] || 'n', x, y);
  };
  /* a chair takes the color of a guest when they sit on it */
  T.sc.forEach((color, k) => {
    if (!(k < n && stateWalking(k) === true)) since.chairs[k] = color;
  });
  for (let k = 2; k < seatsOf(T); k++) person(k);
  put(ctx, placeSheet(state), small ? 'table2' : 'table4', x, y - TABLE_FOOT);
  const runner = bought(state, 'tables'),
    snack = bought(state, 'snack');
  if (runner) putThing(ctx, 'runner' + Math.min(3, runner), x, y - TABLE_FOOT);
  /* the high chair of the baby stands at the left end */
  if (T.hc) putThing(ctx, 'highchair', x - (small ? 15.5 : 18.5), y - TABLE_FOOT + 1.5, 0.85);
  for (let k = 0; k < Math.min(2, seatsOf(T)); k++) person(k);
  const places = [...Array(seatsOf(T)).keys()].sort((a, b) => b - a),
    each = draw => places.filter(k => k < (customer ? customer.n : since.n)).forEach(draw),
    cleared = T.st === 'free' && (since.before === 'dirty' || since.before === 'check'),
    /* a cleared table is set again after the plates are gone */
    setting = cleared ? Math.max(0, Math.min(1, (since.age - 0.5) / 0.3)) : 1;
  if (setting && (T.st === 'free' || T.st === 'baby' || T.st === 'menu' || arriving)) {
    ctx.save();
    ctx.globalAlpha *= setting;
    places.forEach(k => {
      const plate = plateSpot(T, k);
      put(ctx, placeSheet(state), 'laid', x + plate.x, y + plate.y, 0.95, k % 2 === 1);
    });
    ctx.restore();
  }
  if (snack && !(T.st === 'eat' && n > 2))
    putThing(ctx, 'snack' + Math.min(3, snack), x + (small ? 0 : 0.2), top - 0.9);
  if (T.st === 'dirty' || T.st === 'check' || (cleared && since.age < 0.7))
    each(k => drawUsed(ctx, state, T, k, x, y, since, spot));
  if (T.st === 'eat' && n) each(k => drawMeal(ctx, state, T, k, x, y, since.age, spot));
  if (T.st === 'check' || T.st === 'dirty' || T.st === 'free')
    drawMoney(ctx, state, T, x, top + 1.2, since, spot, 1.75);
  const waits = T.st === 'kitchen0' || T.st === 'kitchen' || T.st === 'wait';
  if (T.st === 'order') orderCard(ctx, x, top - 2.6, i + 1, t);
  if (waits) dishCard(ctx, customer.f, x, top - 2);
  drawCup(ctx, state, T, i, spot);
  if (!customer || arriving) return tableStrip(ctx, state, { st: T.st }, x, y - 0.5, i + 1, t);
  if (mad) angryMark(ctx, x + (n > 1 ? (small ? 13 : 16.2) : small ? -13 : -16.2), y - 22.4);
  tableStrip(ctx, state, T, x, y - 0.5, i + 1, t);
};
/* a cup that was brought stands on the table for a while */
const drawCup = (ctx, state, T, i, spot) => {
  const cup = spot && T.c && cupAt(state, i);
  if (!cup) return;
  const [x, y] = cupSpot(state, { tab: { [i]: [spot.x, spot.y] } }, i);
  putThing(ctx, cup.name, (x - spot.x) / spot.size, (y - spot.y) / spot.size, 1);
};
/* the bar: two stools, one guest each. The bar itself is drawn once, with the first of them */
const drawStool = (ctx, state, T, i, x, y, t, walking, held, spot) => {
  const customer = T.c,
    guest = customer || held,
    mad = customer && customer.p < 2 && T.st !== 'eat',
    since = tableSince(state, i),
    first = state.tab[i - 1] && !state.tab[i - 1].ctr,
    way = walking && walking[0];
  if (mad) x += Math.sin(t / 45) * 0.35;
  if (T.st === 'free' && !held && state.sel >= 0 && dinerFits(state, T)) seatHere(ctx, x, y - 8, 9, 8, t);
  if (first) putThing(ctx, 'bar', x + 6.5, y);
  /* whoever or whatever is behind the bar ends at the edge of its top */
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 14, y - 44, 28, 44 - 8.7);
  ctx.clip();
  if (guest && way !== true) drawSeated(ctx, T, guest, 0, way || (customer ? seatedPose(T, 0) : 'sit'), x, y);
  else putThing(ctx, 'stool-' + (T.sc[0] || 'n'), x, y - 6.4);
  ctx.restore();
  const plate = plateSpot(T, 0),
    top = y + plate.y;
  if (T.st === 'dirty' || T.st === 'check' || (T.st === 'free' && since.before === 'dirty' && since.age < 0.5))
    drawUsed(ctx, state, T, 0, x, y, since, spot);
  if (T.st === 'eat' && customer) drawMeal(ctx, state, T, 0, x, y, since.age, spot);
  if (T.st === 'check' || T.st === 'dirty') drawMoney(ctx, state, T, x + 3.4, top + 0.8, since, spot, 1.3);
  if (T.st === 'order') orderCard(ctx, x, y - 7, i + 1, t);
  if (T.st === 'kitchen0' || T.st === 'kitchen' || T.st === 'wait') dishCard(ctx, customer.f, x, top - 1.6, 0.92);
  drawCup(ctx, state, T, i, spot);
  if (!customer || way === true) return tableStrip(ctx, state, { st: T.st }, x, y - 1.6, i + 1, t, 0.63);
  if (mad) angryMark(ctx, x + 6, y - 24);
  tableStrip(ctx, state, T, x, y - 1.6, i + 1, t, 0.63);
};
const dinerTabDraw = (ctx, state, T, i, x, y, t, walking, held) => {
  const size = T.ctr ? state._cs || 1 : state._ts || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  (T.ctr ? drawStool : drawTable)(ctx, state, T, i, 0, 0, t, walking, held, { x, y, size });
  ctx.restore();
};
