/* Diner Rush: everything in the room is a picture from a sheet; picture-places.js says where it is in its sheet */
const UNITS = 18.75, // of the room are a metre
  PICTURE_VERSION = 8,
  pictureSheets = {};
const pictureSheet = name => {
  let sheet = pictureSheets[name];
  if (!sheet) {
    sheet = pictureSheets[name] = new Image();
    sheet.decoding = 'async';
    sheet.onload = () =>
      (sheet.decode ? sheet.decode() : Promise.resolve()).catch(() => {}).then(() => (sheet.ready = true));
    /* no internet for a moment: asked for again */
    sheet.onerror = () => setTimeout(() => delete pictureSheets[name], 4000);
    const small = Math.min(screen.width, screen.height) <= 500 ? 'phone/' : '';
    sheet.src = `gi/diner/${small}${name}.webp?v=${PICTURE_VERSION}`;
    /* asking whether it is there puts it before the pictures of other games (early/lazy-pictures.js) */
    void sheet.complete;
  }
  return sheet;
};
const placesOf = sheet => PICTURE_PLACES[sheet.startsWith('guests-') ? 'guest' : sheet];
/* one picture with its spot on the floor at x, y. false as long as its sheet is still on the way */
const put = (ctx, sheet, name, x, y, size = 1, flip = false, stretch = 1) => {
  const image = pictureSheet(sheet),
    { wide, scale, places } = placesOf(sheet),
    place = places[name];
  if (!image.ready || !place) return false;
  const [px, py, w, h, left, top] = place,
    unit = (UNITS / scale) * size,
    part = image.naturalWidth / wide;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((flip ? -unit : unit) * stretch, unit);
  ctx.drawImage(image, px * part, py * part, w * part, h * part, left, top, w, h);
  ctx.restore();
  return true;
};
/* the part of a picture above `line` units over the floor grows a little: somebody breathes, their feet and chair stay */
const putBreathing = (ctx, sheet, name, x, y, size, flip, line, grow) => {
  const image = pictureSheet(sheet),
    { wide, scale, places } = placesOf(sheet),
    place = places[name];
  if (!image.ready || !place) return false;
  const [px, py, w, h, left, top] = place,
    unit = (UNITS / scale) * size,
    part = image.naturalWidth / wide,
    cut = Math.max(1, Math.min(h - 1, -line / (UNITS / scale) - top));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -unit : unit, unit);
  ctx.drawImage(image, px * part, (py + cut) * part, w * part, (h - cut) * part, left, top + cut, w, h - cut);
  ctx.drawImage(image, px * part, py * part, w * part, cut * part, left, top + cut - cut * grow, w, cut * grow);
  ctx.restore();
  return true;
};
const putThing = (ctx, name, x, y, size, flip) => put(ctx, 'things', name, x, y, size, flip);
/* the look of the room: a style you bought, otherwise the one of the restaurant */
const roomNumber = state => (state.cfg && state.cfg.r) || 0;
const roomSheet = state => 'room-' + (state.sty || roomNumber(state));
const placeSheet = state => 'place-' + roomNumber(state);
/* a soft shadow under somebody's feet */
const footShadow = (ctx, x, y, size = 1) => {
  ctx.fillStyle = 'rgba(74,36,24,.2)';
  ctx.beginPath();
  ctx.ellipse(x, y - 0.1, 3.6 * size, 1.25 * size, 0, 0, 7);
  ctx.fill();
};
/* food and plates lie on hands and tables with their middle low */
const putFood = (ctx, food, x, y, size = 1) => {
  putThing(ctx, 'plate', x, y, size);
  spr(ctx, 'dn_' + FOOD[food], x, y + 0.45 * size, 4.5 * size);
};
/*
 * What one shift shows is asked for while its first card is up: the room, and only the kinds of guests and the colors
 * that can come in tonight. The special guests follow a moment later.
 */
let fetchedAt = 0;
/* simple pictures step in for people whose own ones haven't come after a few seconds, for example without internet */
const standInsNow = () => performance.now() - fetchedAt > 6000;
const fetchShift = state => {
  fetchedAt = performance.now();
  const settings = state.cfg || {},
    colors = COLS.slice(0, settings.colors || 4),
    usual = (settings.kinds || [0, 1, 2, 3]).map(kind => TY[kind].k),
    special = Object.entries({ noise: ['phone', 'book'], big: ['big'], vip: ['vip'], critic: ['critic'] }).flatMap(
      ([rule, kinds]) => (settings[rule] ? kinds : []),
    ),
    fetchKinds = kinds =>
      kinds.forEach(kind =>
        ['', '-2'].forEach(
          second =>
            (kind !== 'critic' || !second) &&
            [...colors].forEach(color => pictureSheet('guests-' + kind + second + '-' + color)),
        ),
      );
  ['things', 'chef', roomSheet(state), placeSheet(state)].forEach(pictureSheet);
  fetchKinds(usual);
  if (special.length) setTimeout(fetchKinds, 1500, special);
};
