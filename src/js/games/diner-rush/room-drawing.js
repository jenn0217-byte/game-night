/* Diner Rush: the room, the kitchen with its cooks, the counter and everything that stands around */
const wallLine = layout => layout.K - 6, // where the wall meets the floor
  doorPlace = layout => layout.W * 0.135,
  DOOR_HALF = 11.6;
/* one piece of the room laid side by side over a part of it; the piece begins at the left and top edge */
const layPieces = (ctx, sheet, name, x, y, wide, high) => {
  const image = pictureSheet(sheet),
    { wide: sheetWide, scale, places } = PICTURE_PLACES[sheet],
    [px, py, w, h] = places[name],
    part = image.naturalWidth / sheetWide,
    piece = document.createElement('canvas');
  piece.width = Math.round(w * part);
  piece.height = Math.round(h * part);
  piece.getContext('2d').drawImage(image, px * part, py * part, w * part, h * part, 0, 0, piece.width, piece.height);
  const pattern = ctx.createPattern(piece, 'repeat'),
    unit = UNITS / scale;
  pattern.setTransform(new DOMMatrix([(unit * w) / piece.width, 0, 0, (unit * h) / piece.height, x, y]));
  ctx.fillStyle = pattern;
  ctx.fillRect(x, y, wide, high);
};
/* wall, floor, carpet and kitchen never change during a shift: painted once for every size of the screen */
const roomPaintings = new Map();
const paintRoom = (ctx, state, layout, left, wide, bottom) => {
  const sheet = roomSheet(state),
    line = wallLine(layout),
    middle = doorPlace(layout);
  layPieces(ctx, sheet, 'wall', left, 0, wide, line);
  layPieces(ctx, sheet, 'floor', left, line, wide, bottom - line);
  layPieces(ctx, sheet, 'carpet', middle - 13, line, 26, bottom - line);
  /* the wall throws a little shadow on the floor */
  const shadow = ctx.createLinearGradient(0, line, 0, line + 5);
  shadow.addColorStop(0, 'rgba(74,36,24,.2)');
  shadow.addColorStop(1, 'rgba(74,36,24,0)');
  ctx.fillStyle = shadow;
  ctx.fillRect(left, line, wide, 5);
  put(ctx, sheet, 'kitchen', (layout.x0 + layout.x1) / 2, layout.K, 1, false, kitchenStretch(layout));
};
const kitchenStretch = layout => {
  const { places, scale } = PICTURE_PLACES['room-0'];
  return (layout.x1 - layout.x0) / (places.kitchen[2] * (UNITS / scale));
};
const drawRoom = (ctx, state, layout) => {
  const left = -(layout.ox || 0),
    wide = layout.W - 2 * left,
    bottom = 100 + (state.exH || 0),
    sheet = roomSheet(state);
  if (!pictureSheet(sheet).ready) {
    const theme = dinerRestaurant(state);
    ctx.fillStyle = theme.wall || '#F6EEDC';
    ctx.fillRect(left, 0, wide, wallLine(layout));
    ctx.fillStyle = theme.floor || '#EBCB8E';
    ctx.fillRect(left, wallLine(layout), wide, bottom);
    ctx.fillStyle = theme.carpet || '#C8202B';
    ctx.fillRect(doorPlace(layout) - 13, wallLine(layout), 26, bottom);
    return;
  }
  const transform = ctx.getTransform(),
    detail = Math.min(24, Math.hypot(transform.a, transform.b)),
    key = [layout.W, left, bottom, sheet, detail.toFixed(3)].join();
  let painting = roomPaintings.get(key);
  if (!painting) {
    painting = document.createElement('canvas');
    painting.width = Math.ceil(wide * detail);
    painting.height = Math.ceil(bottom * detail);
    const paint = painting.getContext('2d');
    paint.imageSmoothingQuality = 'high';
    paint.scale(painting.width / wide, painting.height / bottom);
    paint.translate(-left, 0);
    paintRoom(paint, state, layout, left, wide, bottom);
    if (roomPaintings.size >= 2) roomPaintings.delete(roomPaintings.keys().next().value);
    roomPaintings.set(key, painting);
  }
  ctx.drawImage(painting, left, 0, wide, bottom);
};
/* the door swings open while somebody walks through it; after closing time a sign hangs on it */
const drawDoor = (ctx, state, layout, open) => {
  const x = doorPlace(layout),
    y = wallLine(layout);
  put(ctx, roomSheet(state), open > 0.7 ? 'door2' : open > 0.2 ? 'door1' : 'door0', x, y);
  signLights(ctx, bought(state, 'sign'), x, y, performance.now());
  if (state.phase !== 'play' || state.t < state.T) return;
  ctx.save();
  ctx.translate(x, 9.4);
  ctx.rotate(-0.05);
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#E5322B';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.roundRect(-7, -2.6, 14, 5.2, 1.4);
  ctx.fill();
  ctx.stroke();
  ctx.font = dnF(2.6, 900);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#E5322B';
  ctx.fillText('CLOSED', 0, 0.1);
  ctx.restore();
};
/* the Bright sign upgrade: light bulbs round the door, more with every level, glowing in turn */
const signLights = (ctx, level, x, line, t) => {
  if (!level) return;
  const bulbs = 5 + level * 2,
    top = line - 21.4;
  for (let k = 0; k < bulbs; k++) {
    const side = 3 * ((k / (bulbs - 1)) * 2 - 1),
      bx = x + DOOR_HALF * Math.max(-1, Math.min(1, side)),
      by = Math.abs(side) <= 1 ? top : top + ((Math.abs(side) - 1) / 2) * (line - 2 - top),
      bright = STILL_PEOPLE.matches ? 1 : 0.5 + 0.5 * Math.sin(t / 420 + k * Math.PI),
      glow = ctx.createRadialGradient(bx, by, 0.3, bx, by, 2.6);
    glow.addColorStop(0, `rgba(255,226,130,${0.35 + 0.45 * bright})`);
    glow.addColorStop(1, 'rgba(255,226,130,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(bx - 2.6, by - 2.6, 5.2, 5.2);
    const bulb = ctx.createRadialGradient(bx - 0.25, by - 0.3, 0.1, bx, by, 0.95);
    bulb.addColorStop(0, '#FFFFFF');
    bulb.addColorStop(1, bright > 0.5 ? '#FFD765' : '#E9AE3C');
    ctx.fillStyle = bulb;
    ctx.beginPath();
    ctx.arc(bx, by, 0.95, 0, 7);
    ctx.fill();
  }
};
/* white puffs that rise and fade: from the griddle, a hot dish or the coffee pot */
const steamFrom = (ctx, x, y, t, strength = 1) => {
  if (STILL_PEOPLE.matches) return;
  for (let k = 0; k < 3; k++) {
    const age = (t / 1500 + k / 3) % 1,
      size = (1.3 + age * 2.4) * strength,
      puffX = x + Math.sin(age * 5 + k * 2) * 0.9 + (k - 1) * 0.9,
      puffY = y - age * 7 * strength,
      puff = ctx.createRadialGradient(puffX, puffY, 0, puffX, puffY, size);
    puff.addColorStop(0, `rgba(255,255,255,${0.6 * Math.sin(age * Math.PI)})`);
    puff.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = puff;
    ctx.fillRect(puffX - size, puffY - size, 2 * size, 2 * size);
  }
};
/*
 * The cooks. Only the picture: the kitchen's clock decides when a dish is ready, the cook is just on time with it,
 * from the griddle to its place on the counter.
 */
const COOK_SIZE = 0.74,
  COOK_SPEED = 52,
  cooksOf = new WeakMap();
const grillSpot = layout => ({ x: layout.x0 + (layout.x1 - layout.x0) * 0.33, y: layout.K - 20.4 });
/* how long a dish still needs, in seconds: a phone that only follows the shift knows the part that is done */
const dishLeft = dish => dish.t ?? (1 - dishDone(dish)) * 4;
const cookAt = (state, layout) => {
  const now = performance.now(),
    grill = grillSpot(layout);
  let cook = cooksOf.get(state);
  if (!cook) cooksOf.set(state, (cook = { x: grill.x - 3, at: now, way: 0, pass: [0, 0, 0], side: 1 }));
  if (cook.seen === now) return cook;
  const dt = state.phase === 'play' ? Math.min(0.1, (now - cook.at) / 1000) : 0;
  cook.at = cook.seen = now;
  state.pass.forEach((dish, j) => {
    if (dish && !cook.pass[j]) cook.putAt = { j, t: now };
    cook.pass[j] = dish ? 1 : 0;
  });
  const free = state.pass.findIndex(dish => !dish),
    next = state.kit.reduce((soon, dish) => (!soon || dishLeft(dish) < dishLeft(soon) ? dish : soon), null),
    way = free < 0 ? 0 : Math.abs(layout.pass[free][0] - 2.4 - cook.x) / COOK_SPEED;
  let goal = grill.x - 3;
  cook.carries = null;
  if (cook.putAt && now - cook.putAt.t < 320) {
    goal = layout.pass[cook.putAt.j][0] - 2.4;
    cook.pose = 'put';
  } else if (next && dishLeft(next) < Math.max(0.35, way + 0.12)) {
    /* with the dish in both hands to the counter; all places taken: waiting there with it */
    goal = free < 0 ? layout.pass[1][0] - 2.4 : layout.pass[free][0] - 2.4;
    cook.carries = next;
    cook.pose = 'hold';
  } else cook.pose = state.kit.length ? 'cook' : 'wait';
  const far = goal - cook.x,
    step = Math.min(Math.abs(far), COOK_SPEED * dt);
  cook.walks = Math.abs(far) > 0.6;
  if (cook.walks) {
    cook.side = far < 0 ? -1 : 1;
    cook.way += step;
    cook.x += Math.sign(far) * step;
  }
  return cook;
};
const drawCook = (ctx, pose, x, y, flip, food) => {
  const { hands, scale } = PICTURE_PLACES.chef,
    unit = (UNITS / scale) * COOK_SIZE;
  footShadow(ctx, x, y, COOK_SIZE);
  put(ctx, 'chef', pose, x, y, COOK_SIZE, flip);
  if (food == null) return;
  const [handX, handY] = hands[pose];
  putFood(ctx, food, x + handX * unit * (flip ? -1 : 1), y - handY * unit, 0.95);
};
const drawKitchen = (ctx, state, layout, t) => {
  const grill = grillSpot(layout),
    feet = layout.K - 10.6,
    cook = cookAt(state, layout),
    beat = Math.floor(t / 170) % 4;
  /* what is on the griddle right now: a patty for every order, the ones at the back first */
  state.kit.slice(0, 4).forEach((dish, k) => {
    putThing(ctx, 'patty', grill.x + [-2.6, 2.2, -0.4, 4.4][k], grill.y + [0.5, 0.2, -0.5, 0.7][k], 1.15);
  });
  if (state.kit.length) steamFrom(ctx, grill.x + 1, grill.y - 1, t, 0.9);
  /* the second cook has a place of their own at the board on the right */
  if (bought(state, 'station')) {
    const x = layout.x0 + (layout.x1 - layout.x0) * 0.62;
    drawCook(ctx, state.kit.length > 1 ? 'cook' + ((beat + 2) % 4) : 'wait' + (Math.floor(t / 900) % 2), x, feet, true);
  }
  if (cook.walks) {
    const frame = Math.floor(cook.way / 3.4) % 4;
    drawCook(ctx, 'walk' + frame, cook.x, feet, cook.side < 0, cook.carries && cook.carries.f);
  } else {
    const pose =
      cook.pose === 'cook' ? 'cook' + beat : cook.pose === 'wait' ? 'wait' + (Math.floor(t / 900) % 2) : cook.pose;
    drawCook(ctx, pose, cook.x, feet, false, cook.carries && cook.carries.f);
  }
};
/* what stands on the counter: the wheel with the orders, ready dishes with the number of their table, the coffee */
const drawCounter = (ctx, state, layout, t) => {
  put(ctx, roomSheet(state), 'counter', (layout.x0 + layout.x1) / 2, layout.K, 1, false, kitchenStretch(layout));
  drawEquipment(ctx, state, layout, 'counter');
  const coffeeX = layout.x1 - 6.5,
    coffeeY = layout.K - 10.4;
  if (!firstShift(state) && coffeeWanted(state)) {
    const glow = ctx.createRadialGradient(coffeeX, coffeeY - 5, 2, coffeeX, coffeeY - 5, 9);
    glow.addColorStop(0, `rgba(255,214,60,${0.65 + 0.25 * Math.sin(t / 200)})`);
    glow.addColorStop(1, 'rgba(255,214,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(coffeeX - 9, coffeeY - 14, 18, 18);
  }
  putThing(ctx, 'coffee', coffeeX, coffeeY);
  {
    const [x, y] = layout.clip,
      waiting = state.fl.reduce((sum, server) => sum + (server.order || []).length, 0);
    putThing(ctx, 'wheel', x, y - 1);
    state.kit
      .slice(0, 4)
      .forEach((dish, k, shown) => orderTicket(ctx, dish, x + (k - (shown.length - 1) / 2) * 3.7, y - 8.6));
    if (waiting) {
      ctx.fillStyle = '#FFD21F';
      ctx.beginPath();
      ctx.arc(x + 5.6, y - 10.6, 2, 0, 7);
      ctx.fill();
      ctx.font = dnF(2.6, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = OL;
      ctx.fillText(String(waiting), x + 5.6, y - 10.5);
    }
  }
  state.pass.forEach((dish, j) => {
    if (!dish) return;
    const [x, y] = layout.pass[j];
    putThing(ctx, 'stand', x + 4.7, y - 2);
    ctx.font = dnF(2.9, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = OL;
    ctx.fillText(String(dish.i + 1), x + 4.7, y - 4.9);
    putFood(ctx, dish.f, x, y - 1.2, 1.2);
    steamFrom(ctx, x, y - 5, t + j * 400, 0.55);
  });
};
/* somebody at a table is running out of patience, or asked for a milkshake, and the machine is ready */
const coffeeWanted = state =>
  !(state.drinkCd > 0) &&
  !state.fl.some(server => server.drink) &&
  state.tab.some(T => T.c && T.st !== 'eat' && ((T.c.shake && !T.c.shook) || T.c.p < 2.6));
/* the jukebox plays: notes drift up beside it, one after the other */
const musicNotes = (ctx, x, y, t) => {
  for (let k = 0; k < 3; k++) {
    const age = (t / 3600 + k / 3) % 1,
      nx = x + [-5.8, 5.2, -4.2][k] + Math.sin(age * 7 + k * 2) * 0.8,
      ny = y + 10 - age * 11;
    ctx.globalAlpha = Math.min(1, Math.sin(age * Math.PI) * 1.4);
    ctx.fillStyle = ctx.strokeStyle = ['#F0467A', '#8A5BD6', '#1FAE9B'][k];
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.ellipse(nx, ny, 1.2, 0.9, -0.4, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(nx + 1, ny);
    ctx.lineTo(nx + 1, ny - 3.8);
    ctx.quadraticCurveTo(nx + 1.5, ny - 2.7, nx + 2.6, ny - 2.3);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
};
/* how far the kitchen is with a dish, 0 to 1 */
const dishDone = dish => dish.done ?? (dish.whole ? Math.max(0, Math.min(1, 1 - dish.t / dish.whole)) : 0);
/* an order on the wheel: the number of its table, filling up green while the dish cooks */
const orderTicket = (ctx, dish, x, y) => {
  ctx.fillStyle = 'rgba(74,36,24,.22)';
  ctx.beginPath();
  ctx.roundRect(x - 1.5, y + 0.4, 3.5, 4.7, 0.6);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x - 1.75, y, 3.5, 4.7, 0.6);
  ctx.clip();
  ctx.fillStyle = '#FFFDF6';
  ctx.fillRect(x - 1.75, y, 3.5, 4.7);
  const done = dishDone(dish) * 4.7;
  ctx.fillStyle = '#8FE3A6';
  ctx.fillRect(x - 1.75, y + 4.7 - done, 3.5, done);
  ctx.restore();
  if (dish.i == null) return;
  ctx.font = dnF(3, 900);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = OL;
  ctx.fillText(String(dish.i + 1), x, y + 2.5);
};
/* dirty dishes a server just brought: they drop into the cart one after the other and sink behind its rim */
const cartOf = new WeakMap();
const drawCart = (ctx, state, layout) => {
  const [x, y] = layout.tub,
    now = performance.now(),
    carried = state.fl.map(server => server.dish || 0),
    cart = cartOf.get(state) || { carried, plates: [] };
  cartOf.set(state, cart);
  carried.forEach((count, k) => {
    const brought = (cart.carried[k] || 0) - count;
    for (let n = 0; n < Math.min(4, brought); n++)
      cart.plates.push({ at: now + 130 + n * 110, x: (n - (brought - 1) / 2) * 2.6 });
  });
  cart.carried = carried;
  cart.plates = cart.plates.filter(plate => now < plate.at + 700);
  putThing(ctx, 'cart', x, y);
  if (!cart.plates.length) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 12, y - 40, 24, 29);
  ctx.clip();
  cart.plates.forEach(plate => {
    const age = now - plate.at;
    if (age < 0) return;
    const fall = Math.min(1, age / 240),
      sink = Math.max(0, (age - 300) / 400);
    putThing(ctx, 'dirty2', x + plate.x, y - 11 - 8 * (1 - fall * fall) + sink * 4);
  });
  ctx.restore();
};
/*
 * What a restaurant can buy, and where it stands: on the counter, beside it on the right, or on the floor between the
 * door and the counter. A lower row of things in front of the door side takes the place of the plant or lamp there.
 */
const EQUIPMENT_PLACES = {
  grill: 'side',
  soda: 'counter',
  dess: 'wall',
  blend: 'counter',
  torch: 'side',
  fruit: 'wall',
  grill2: 'side',
  view: 'wall',
  catch: 'counter',
  brick: 'side',
  bread: 'counter',
  patio: 'wall',
  cart: 'side',
  velvet: 'wall',
  espr: 'counter',
};
const equipmentSpot = (state, layout, place) =>
  place === 'counter'
    ? [layout.x0 + 18, layout.K - 10.6, 1]
    : place === 'side'
      ? [layout.W * 0.785, layout.K + 4, Math.min(1, layout.W / 205)]
      : cornerSpot(state, layout);
/* between the carpet and the counter; with stools in the room it stands further back */
const cornerSpot = (state, layout) => [
  layout.W * 0.236,
  state.cfg && state.cfg.ctr ? layout.K - 4 : layout.K + 14,
  Math.min(1, layout.W / 205),
];
const drawEquipment = (ctx, state, layout, place) => {
  const name = window.dinerEquipment(state).find(one => EQUIPMENT_PLACES[one] === place);
  if (!name) return false;
  const [x, y, size] = equipmentSpot(state, layout, place);
  return put(ctx, placeSheet(state), name, x, y, size);
};
/* everything that stands on the floor, with how far down it stands, so people walk in front of it or behind */
const standingThings = (state, layout, t) => {
  const things = [],
    add = (y, draw) => things.push([y, draw]),
    [cornerX, cornerY, size] = cornerSpot(state, layout),
    counterRoom = state.cfg && state.cfg.ctr,
    wallPiece = window.dinerEquipment(state).some(one => EQUIPMENT_PLACES[one] === 'wall');
  if (!(counterRoom && wallPiece))
    add(wallLine(layout) + 1, ctx => {
      putThing(ctx, 'jukebox', layout.W * 0.255, wallLine(layout) + 1.2, 0.95);
      if (!STILL_PEOPLE.matches) musicNotes(ctx, layout.W * 0.255, wallLine(layout) - 13, t);
    });
  if (wallPiece) add(cornerY, ctx => drawEquipment(ctx, state, layout, 'wall'));
  else if (!counterRoom && state.mech !== 'torch')
    add(cornerY, ctx => {
      put(ctx, placeSheet(state), 'aside', cornerX, cornerY, size);
      if (roomNumber(state) === 1) torchFlame(ctx, cornerX, cornerY - 17.2 * size, t, size);
    });
  add(layout.K + 4, ctx => drawEquipment(ctx, state, layout, 'side'));
  add(layout.tub[1], ctx => drawCart(ctx, state, layout));
  add(layout.pod[1], ctx => {
    const [x, y] = layout.pod;
    if (!firstShift(state) && !(state.podCd > 0) && state.L.some(guest => guest.p < 3)) {
      const glow = ctx.createRadialGradient(x, y - 6, 2, x, y - 6, 12);
      glow.addColorStop(0, `rgba(255,214,60,${0.7 + 0.25 * Math.sin(t / 200)})`);
      glow.addColorStop(1, 'rgba(255,214,60,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 12, y - 18, 24, 24);
    }
    putThing(ctx, 'podium', x, y);
    if (state.mech === 'torch') {
      put(ctx, placeSheet(state), 'aside', x + 11, y, 0.9);
      if (!state.torOut) torchFlame(ctx, x + 11, y - 15.5, t, 0.9);
      else steamFrom(ctx, x + 11, y - 15, t, 0.7);
    }
  });
  /* the comfy bench beside the line: one more seat with every level */
  const benchX = Math.max(5.2, layout.W * 0.135 - 21);
  for (let k = 0; k < bought(state, 'bench'); k++) {
    const y = layout.K + 13 + k * 14;
    add(y - 9, ctx => putThing(ctx, 'bench', benchX, y, 0.92));
  }
  if (state.cfg && state.cfg.baby)
    add(66, ctx => {
      const x = layout.W * 0.255;
      if (state.tab.some(T => T.st === 'baby') && !state.fl.some(server => server.hc)) {
        const glow = ctx.createRadialGradient(x, 60, 2, x, 60, 11);
        glow.addColorStop(0, `rgba(255,214,60,${0.75 + 0.2 * Math.sin(t / 200)})`);
        glow.addColorStop(1, 'rgba(255,214,60,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(x - 11, 49, 22, 22);
      }
      putThing(ctx, 'highchair', x, 66);
    });
  return things;
};
const torchFlame = (ctx, x, y, t, size = 1) => {
  const beat = STILL_PEOPLE.matches ? 1 : 1 + Math.sin(t / 90) * 0.1 + Math.sin(t / 37) * 0.05,
    glow = ctx.createRadialGradient(x, y - 1.5, 0.5, x, y - 1.5, 7 * size);
  glow.addColorStop(0, 'rgba(255,190,70,.5)');
  glow.addColorStop(1, 'rgba(255,190,70,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 7 * size, y - 8.5 * size, 14 * size, 14 * size);
  [
    ['#FF8A1F', 1.5, 4.6],
    ['#FFC93C', 1, 3.2],
    ['#FFF3B0', 0.5, 1.7],
  ].forEach(([color, wide, high]) => {
    const w = wide * size,
      h = high * size * beat;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.bezierCurveTo(x + w * 0.5, y - h * 0.6, x + w * 1.3, y - h * 0.35, x + w * 0.8, y - 0.1);
    ctx.quadraticCurveTo(x, y + w * 0.5, x - w * 0.8, y - 0.1);
    ctx.bezierCurveTo(x - w * 1.3, y - h * 0.35, x - w * 0.5, y - h * 0.6, x, y - h);
    ctx.fill();
  });
};
/* a tall screen shows more floor: a cake counter with plants closes the room at the front */
const frontCounter = (ctx, state, layout) => {
  if (!(state.exH > 12)) return;
  const bottom = 100 + state.exH,
    left = layout.x0 - 2,
    middle = (left + layout.W) / 2,
    { places, scale } = PICTURE_PLACES['room-0'],
    stretch = (layout.W - left) / (places.counter[2] * (UNITS / scale) * 0.9);
  [0.14, 0.86].forEach(along => putThing(ctx, 'plant', left + (layout.W - left) * along, bottom - 11));
  put(ctx, roomSheet(state), 'counter', middle, bottom + 3, 1, false, stretch);
  [0.36, 0.64].forEach(along => putThing(ctx, 'cake', left + (layout.W - left) * along, bottom - 6.6, 1.2));
};
