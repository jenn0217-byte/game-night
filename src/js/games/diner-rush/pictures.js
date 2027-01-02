/* Diner Rush: everything in the room is a picture from a sheet; picture-places.js says where it is in its sheet */
const UNITS = 18.75, // of the room are a metre
  PICTURE_VERSION = 10,
  pictureSheets = {};
const pictureAddress = name =>
  `gi/diner/${Math.min(screen.width, screen.height) <= 500 ? 'phone/' : ''}${name}.webp?v=${PICTURE_VERSION}`;
const pictureSheet = name => {
  let sheet = pictureSheets[name];
  if (!sheet) {
    sheet = pictureSheets[name] = new Image();
    sheet.decoding = 'async';
    sheet.onload = () =>
      (sheet.decode ? sheet.decode() : Promise.resolve()).catch(() => {}).then(() => (sheet.ready = true));
    /* no internet for a moment: asked for again */
    sheet.onerror = () => setTimeout(() => delete pictureSheets[name], 4000);
    sheet.src = pictureAddress(name);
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
/* a soft shadow under somebody's feet, painted once */
let roundShadow = null;
const softShadow = (ctx, x, y, wide, high, dark = 0.34) => {
  if (!roundShadow) {
    roundShadow = document.createElement('canvas');
    roundShadow.width = roundShadow.height = 96;
    const paint = roundShadow.getContext('2d'),
      fade = paint.createRadialGradient(48, 48, 4, 48, 48, 48);
    fade.addColorStop(0, 'rgba(58,38,72,1)');
    fade.addColorStop(0.45, 'rgba(58,38,72,.72)');
    fade.addColorStop(1, 'rgba(58,38,72,0)');
    paint.fillStyle = fade;
    paint.fillRect(0, 0, 96, 96);
  }
  const before = ctx.globalAlpha;
  ctx.globalAlpha = before * dark;
  ctx.drawImage(roundShadow, x - wide, y - high, 2 * wide, 2 * high);
  ctx.globalAlpha = before;
};
const footShadow = (ctx, x, y, size = 1) => softShadow(ctx, x, y - 0.1, 5 * size, 1.9 * size);
/* a thing that is ready for you: a tight bright rim that follows its shape and breathes */
const putReady = (ctx, sheet, name, x, y, size, t) => {
  const { a, b } = ctx.getTransform(),
    beat = STILL_PEOPLE.matches ? 1 : 0.72 + 0.28 * Math.sin(t / 210);
  ctx.save();
  ctx.shadowColor = `rgba(255,205,48,${beat})`;
  ctx.shadowBlur = 1.5 * Math.hypot(a, b);
  put(ctx, sheet, name, x, y, size);
  ctx.shadowColor = `rgba(255,246,200,${beat})`;
  ctx.shadowBlur = 0.6 * Math.hypot(a, b);
  put(ctx, sheet, name, x, y, size);
  ctx.restore();
};
/* a rounded sign or card with a soft shadow below it instead of a line around it */
const softPlate = (ctx, x, y, wide, high, round, fill, shade = 0.16) => {
  ctx.fillStyle = `rgba(42,26,62,${shade})`;
  for (const [out, down] of [
    [0.55, 0.9],
    [0.15, 0.6],
  ]) {
    ctx.beginPath();
    ctx.roundRect(x - out, y - out + down, wide + 2 * out, high + 2 * out, round + out);
    ctx.fill();
  }
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, wide, high, round);
  ctx.fill();
};
/* every color also has a shape of its own, for eyes that see two of the colors alike */
const colorShape = (ctx, color, x, y, r, fill = '#fff') => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  if (color === 'p') {
    ctx.moveTo(x, y + r);
    ctx.bezierCurveTo(x - 1.7 * r, y - 0.1 * r, x - 1.1 * r, y - 1.4 * r, x, y - 0.45 * r);
    ctx.bezierCurveTo(x + 1.1 * r, y - 1.4 * r, x + 1.7 * r, y - 0.1 * r, x, y + r);
  } else if (color === 'g') {
    ctx.moveTo(x - 0.85 * r, y + 0.85 * r);
    ctx.quadraticCurveTo(x - 1.1 * r, y - 0.9 * r, x + 0.95 * r, y - 0.95 * r);
    ctx.quadraticCurveTo(x + 0.95 * r, y + 0.95 * r, x - 0.85 * r, y + 0.85 * r);
  } else if (color === 'y') {
    for (let k = 0; k < 10; k++) {
      const far = (k % 2 ? 0.48 : 1.12) * r,
        a = (k * Math.PI) / 5 - Math.PI / 2;
      ctx.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
    }
  } else {
    ctx.moveTo(x, y - 1.15 * r);
    ctx.bezierCurveTo(x + 1.25 * r, y + 0.2 * r, x + 0.7 * r, y + 0.95 * r, x, y + 0.95 * r);
    ctx.bezierCurveTo(x - 0.7 * r, y + 0.95 * r, x - 1.25 * r, y + 0.2 * r, x, y - 1.15 * r);
  }
  ctx.closePath();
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
let fetchedAt = 0,
  kindsTonight = [];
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
  kindsTonight = usual;
  ['things', 'chef', roomSheet(state), placeSheet(state)].forEach(pictureSheet);
  fetchKinds(usual);
  if (special.length) setTimeout(fetchKinds, 1500, special);
};
