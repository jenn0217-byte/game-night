/*
 * Diner Rush: everything that goes from a place into a hand and from a hand to a place. Only the picture: what somebody
 * carries is compared with the frame before, so both phones of a game together see the same.
 */
/* what a server carries, each on a hand, more of them on top */
const thingsInHand = new WeakMap();
const serverThings = server => [
  ...server.hand.map(dish => ({ name: 'food', food: dish.f, table: dish.i + 1 })),
  ...(server.hc ? [{ name: 'highchair' }] : []),
  ...(server.dish ? [{ name: 'dirty' + Math.min(3, server.dish + 1), kind: 'dirty' }] : []),
  ...(server.drink ? [{ name: server.drink === 2 ? 'shake' : 'cup', kind: 'drink' }] : []),
  ...(server.order && server.order.length ? [{ name: 'clip' }] : []),
];
const kindOf = thing => thing.kind || thing.name;
/* where a server is right now and how: the hands of that pose, in units of the room */
const serverStands = new WeakMap();
const handSpot = (server, hand) => {
  const { x, y, side, name } = serverStands.get(server) || { x: server.x, y: server.y * server.high, side: 1 },
    spots = SERVER_HANDS[name] || SERVER_HANDS['one-stand'];
  return [x + side * spots[hand * 2] * UNITS, y - spots[hand * 2 + 1] * UNITS];
};
/* the server whose hands are at this table */
const serverAt = (state, x, y) =>
  state.fl.find(
    server =>
      server.does &&
      server.does.act === 'lower' &&
      state.t - server.does.t < 1.2 &&
      Math.hypot(server.x - x, server.y * state.H - y) < 24,
  );
const easeOut = part => 1 - (1 - Math.max(0, Math.min(1, part))) ** 3;
/* somewhere between two places, on a low arc */
const between = ([x0, y0], [x1, y1], part, arc = 3) => {
  const way = easeOut(part);
  return [x0 + (x1 - x0) * way, y0 + (y1 - y0) * way - Math.sin(way * Math.PI) * arc];
};
/* things on their way out of a hand: { draw(ctx, x, y), from, to, at, lasts, arc } */
const flightsOf = new WeakMap();
const flights = state => flightsOf.get(state) || (flightsOf.set(state, []), flightsOf.get(state));
const fly = (state, flight) => flights(state).push({ at: performance.now(), lasts: 240, arc: 3, ...flight });
const drawFlights = (ctx, state) => {
  const now = performance.now();
  flightsOf.set(
    state,
    flights(state).filter(({ draw, from, to, at, lasts, arc }) => {
      if (now < at) return true;
      if (now > at + lasts) return false;
      draw(ctx, ...between(from, to, (now - at) / lasts, arc));
      return true;
    }),
  );
};
/* cups that were brought to a table stand there for a while */
const cupsOf = new WeakMap();
const cupAt = (state, i) => {
  const cup = (cupsOf.get(state) || [])[i];
  return cup && performance.now() - cup.at < 6000 && performance.now() > cup.at && cup.id === (state.tab[i].c || {}).id
    ? cup
    : null;
};
/* where a new thing stood before the hand took it, and how long the hand needs to get there */
const tookFrom = (state, layout, server, thing) => {
  if (thing.name === 'food') {
    const j = (state._passSeen || []).findIndex(dish => dish && dish.i + 1 === thing.table),
      [x, y] = layout.pass[j < 0 ? 1 : j];
    return { spot: [x, y - 1.2], wait: 130 };
  }
  if (kindOf(thing) === 'drink') return { spot: [layout.x1 - 6.5, layout.K - 11], wait: 130 };
  if (thing.name === 'highchair') return { spot: [layout.W * 0.255, 62], wait: 130 };
  /* the plates of a table come one by one (drawTable): the pile is in the hand when they are there */
  if (kindOf(thing) === 'dirty') return { hidden: 280 };
  return { hidden: 0 };
};
const gaveAway = (state, layout, server, thing, hand) => {
  const from = handSpot(server, hand),
    at = performance.now();
  if (kindOf(thing) === 'dirty') {
    const count = +thing.name.slice(5),
      [x, y] = layout.tub;
    cartPlates(state, count, at);
    for (let n = 0; n < count; n++)
      fly(state, {
        draw: (ctx, px, py) => putThing(ctx, 'dirty1', px, py, 1.1),
        from: [from[0], from[1] - n * 0.7],
        to: [x + (n - (count - 1) / 2) * 2, y - CART_RIM + 1.5],
        at: at + 90 + (count - 1 - n) * 90,
        lasts: 260,
        arc: 4,
      });
  } else if (thing.name === 'clip')
    fly(state, {
      draw: (ctx, px, py) => putThing(ctx, 'clip', px, py, 1),
      from,
      to: [layout.clip[0], layout.clip[1] - 7],
      at: at + 60,
      lasts: 220,
      arc: 1,
    });
  else if (kindOf(thing) === 'drink') {
    const i = layout.tab.findIndex(
      ([x, y], k) => state.tab[k].c && Math.hypot(server.x - x, server.y * state.H - y) < 24,
    );
    if (i < 0) return;
    const cups = cupsOf.get(state) || [];
    cups[i] = { name: thing.name, at: at + 240, id: state.tab[i].c.id };
    cupsOf.set(state, cups);
    fly(state, {
      draw: (ctx, px, py) => putThing(ctx, thing.name, px, py, 1),
      from,
      to: cupSpot(state, layout, i),
    });
  }
};
const cupSpot = (state, layout, i) => {
  const T = state.tab[i],
    [x, y] = layout.tab[i],
    size = (T.ctr ? state._cs : state._ts) || 1;
  return T.ctr ? [x - 3.4 * size, y - 7.6 * size] : [x + 4.9 * size, y - (TABLE_TOP + TABLE_FOOT - 1.7) * size];
};
const thingsNow = (state, layout, server, things, stands) => {
  const now = performance.now(),
    before = thingsInHand.get(server) || [],
    { x, y, side } = stands;
  before.forEach((old, k) => {
    if (!things.some(thing => thing.table === old.table && kindOf(thing) === kindOf(old)))
      gaveAway(state, layout, server, old, old.hand);
  });
  serverStands.set(server, stands);
  const writes = stands.name.startsWith('write'),
    held = things.map((thing, k) => {
      const hand = writes && thing.name === 'clip' ? 1 : k % 2,
        [handX, handY] = handSpot(server, hand),
        goal = { x: (handX - x) * side, y: y - handY + Math.floor(k / 2) * 3.2 },
        known = before.find(old => !old.taken && old.table === thing.table && kindOf(old) === kindOf(thing));
      if (known) {
        known.taken = true;
        const moved = known.hand !== hand;
        return {
          ...known,
          ...thing,
          taken: false,
          hand,
          goal,
          ...(moved ? { from: { x: known.x, y: known.y }, at: now, wait: 0 } : {}),
        };
      }
      const { spot, wait = 0, hidden = 0 } = tookFrom(state, layout, server, thing);
      return {
        ...thing,
        hand,
        goal,
        from: spot ? { x: (spot[0] - x) * side, y: y - spot[1] } : goal,
        at: now,
        wait,
        hidden,
      };
    });
  held.forEach(thing => {
    const way = easeOut((now - thing.at - thing.wait) / 220);
    thing.x = thing.from.x + (thing.goal.x - thing.from.x) * way;
    thing.y = thing.from.y + (thing.goal.y - thing.from.y) * way;
    thing.shown = now - thing.at >= (thing.hidden || 0);
  });
  thingsInHand.set(server, held);
  return held;
};
const carryThings = (ctx, held, x, y, side) => {
  /* the far hand first, so the near plate is in front */
  held
    .filter(thing => thing.shown)
    .sort((a, b) => b.goal.x - a.goal.x)
    .forEach(thing => {
      const thingX = x + side * thing.x,
        thingY = y - thing.y;
      if (thing.name === 'food') putFood(ctx, thing.food, thingX, thingY, 1.1);
      else
        putThing(
          ctx,
          thing.name,
          thingX,
          thingY + (thing.name === 'highchair' ? 4 : 0),
          thing.name === 'highchair' ? 0.8 : 1.15,
        );
      if (!thing.table) return;
      const badgeX = thingX + side * (thing.goal.x < 0 ? -3 : 3),
        badgeY = thingY - 2;
      tableNumber(ctx, thing.table, badgeX, badgeY, 2.3);
    });
};
