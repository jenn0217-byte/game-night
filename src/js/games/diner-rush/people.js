/* Diner Rush: the server, the guests and how a group is seated */
const D = ARC.diner;
if (!D || !(window.GameArt || {}).dn_flo0) return;
const dnF = (px, w) => `${w || 800} ${px}px Nunito,"Arial Rounded MT Bold",Arial,sans-serif`;
/* a sentence in as few lines as fit the width, all of about the same length, so no word stands alone */
const evenLinesOf = new Map();
const evenLines = (ctx, text, widest) => {
  const key = ctx.font + widest + text,
    known = evenLinesOf.get(key);
  if (known) return known;
  const wrap = limit => {
    const lines = [''];
    for (const word of text.split(' ')) {
      const longer = (lines.at(-1) + ' ' + word).trim();
      if (lines.at(-1) && ctx.measureText(longer).width > limit) lines.push(word);
      else lines[lines.length - 1] = longer;
    }
    return lines;
  };
  let lines = wrap(widest);
  for (let limit = widest; limit > widest * 0.4; limit -= widest * 0.04) {
    const narrower = wrap(limit);
    if (narrower.length > lines.length) break;
    lines = narrower;
  }
  evenLinesOf.set(key, lines);
  return lines;
};
// customers = our own characters
const personImages = {};
const DNP = (() => {
  const done = {},
    queue = [],
    later = [],
    ver = {};
  let tot = 0,
    kit = null,
    busy = false,
    fail = false;
  const tsAt = k => /^dn_(?:fl_(\w+)|f([we])_(\w+?)_\d)$/.exec(k);
  const snapO = (ch, options) => {
    const THREE = kit.T,
      width = options.w,
      height = options.h;
    if (!kit.meshRenderer) {
      kit.meshRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      kit.meshRenderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    const meshRenderer = kit.meshRenderer;
    meshRenderer.setSize(width, height, false);
    const scene = new THREE.Scene();
    kit.lights(scene);
    const figure = kit.make(ch);
    attempt(() => kit.people.delete(figure));
    scene.add(figure.root);
    if (figure.shadow) figure.shadow.visible = false;
    if (options.anim) figure.play(options.anim);
    figure.update(0.001);
    figure.mixer.update(options.t || 0);
    if (options.over) {
      figure.over = options.over;
      figure.applyOver();
    }
    figure.root.rotation.y = options.yaw || 0;
    figure.root.updateMatrixWorld(true);
    /* `high` leaves room above the head for arms in the air */
    const H = kit.height || 1.6,
      middle = options.high ? 0.68 : options.framed ? 0.575 : 0.5,
      cam = new THREE.PerspectiveCamera(options.framed && !options.high ? 24.3 : 30, width / height, 0.05, 50);
    cam.position.set(0, H * (middle + (options.high ? 0 : options.framed ? 0.045 : 0.05)), H * 2.9);
    cam.lookAt(0, H * middle, 0);
    meshRenderer.render(scene, cam);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(meshRenderer.domElement, 0, 0);
    attempt(() => figure.dispose());
    return canvas;
  };
  /* a breath between two pictures, so the page keeps moving under the finger */
  const rest = () => new Promise(r => setTimeout(r, 20));
  const overlays = {
    /* a plate flat on the hand in front, the other arm swings along */
    one: { upper_armR: [['x', -20]], forearmR: [['x', -70]] },
    /* a plate on each hand, the far one up at the shoulder */
    two: {
      upper_armR: [['x', -14]],
      forearmR: [['x', -62]],
      upper_armL: [['x', -78]],
      forearmL: [['x', -30]],
    },
  };
  const flCh = who => {
    try {
      return JSON.parse(JSON.stringify(CH.get(who)));
    } catch (_) {
      return null;
    }
  };
  /* the server in the same frame every time, so a hand is always at the same spot of the picture */
  const SERVER_STEPS = 6,
    JOY_STEPS = 8,
    JOY_TIME = 1.2;
  const framed = (ch, options) => {
    const tall = options.high ? 400 : 320,
      big = snapO(ch, { ...options, w: 600, h: tall * 2, framed: true }),
      canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = tall;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(big, 0, 0, 300, tall);
    return crop(canvas) && canvas.toDataURL('image/png');
  };
  const crop = canvas => {
    const ctx = canvas.getContext('2d'),
      width = canvas.width,
      height = canvas.height,
      d = ctx.getImageData(0, 0, width, height).data;
    let x0 = width,
      y0 = height,
      x1 = -1,
      y1 = -1;
    for (let y = 0; y < height; y++)
      for (let i = 0; i < width; i++)
        if (d[(y * width + i) * 4 + 3] > 8) {
          if (i < x0) x0 = i;
          if (i > x1) x1 = i;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    if (x1 < 0) return null;
    return { cv: canvas, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  };
  const pad = (c, H, ar, top, fh) => {
    const W = Math.round(H * ar),
      canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const h = H * (fh || 1),
      w = (h * c.w) / c.h;
    canvas.getContext('2d').drawImage(c.cv, c.x, c.y, c.w, c.h, (W - w) / 2, H * (top || 0) + (fh ? 0 : H - h), w, h);
    return canvas;
  };
  async function make(k) {
    const match = tsAt(k);
    if (!match) return;
    if (match[2] === 'e') {
      /* the end of the shift: a jump for joy, and the face of somebody who lost */
      const who = match[3],
        ch = flCh(who);
      if (!ch) return;
      try {
        await kit.preload(ch);
      } catch (error) {
        report(error);
      }
      for (let j = 0; j <= JOY_STEPS; j++) {
        const key = 'dn_fe_' + who + '_' + (j + 1),
          sad = j === JOY_STEPS,
          picture = framed(
            { c3: { ...kit.look(ch), mouth: sad ? 'straight' : 'grin' } },
            sad
              ? { high: true, anim: 'sulk', t: 0.5, yaw: 0.3 }
              : { high: true, anim: 'cheer', t: (j / JOY_STEPS) * JOY_TIME, yaw: 0.3 },
          );
        if (!picture) return;
        GameArt[key] = picture;
        ver[key] = (ver[key] || 0) + 1;
        await rest();
      }
      tot++;
      return;
    }
    if (match[2]) {
      // the waitress: walk, walk carrying, standing carrying
      const who = match[3],
        ch = flCh(who);
      if (!ch) return;
      try {
        await kit.preload(ch);
      } catch (error) {
        report(error);
      }
      for (const [hands, over] of [
        ['w', null],
        ['c', overlays.one],
        ['d', overlays.two],
      ]) {
        const shoot = (name, options) => {
          const key = 'dn_f' + hands + '_' + who + '_' + name,
            picture = framed(ch, { over, ...options });
          /* nothing came out, the phone took the 3D away: the drawn server stays */
          if (!picture) return rest();
          GameArt[key] = picture;
          ver[key] = (ver[key] || 0) + 1;
          return rest();
        };
        for (let j = 0; j < SERVER_STEPS; j++) await shoot(j, { anim: 'walk', t: j / SERVER_STEPS + 0.08, yaw: 1.2 });
        await shoot('s', { anim: 'idle', t: 0.4, yaw: over ? 1.2 : 0.45 });
      }
      tot++;
      return;
    }
    if (match[1]) {
      let ch = null;
      attempt(() => (ch = JSON.parse(JSON.stringify(CH.get(match[1])))));
      if (!ch) return;
      try {
        await kit.preload(ch);
      } catch (error) {
        report(error);
      }
      const c = crop(await kit.snapshotSoon(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.45 }));
      if (!c) return;
      GameArt[k] = pad(c, 320, 150 / 193).toDataURL('image/png');
      ver[k] = (ver[k] || 0) + 1;
      tot++;
      return;
    }
  }
  /* finished pictures stay on the phone for three days. Another look of the server or the cook needs another number here */
  const PEOPLE_PICTURES = 6;
  const KC = () => (!window.caches ? Promise.reject(0) : caches.open('gn-dnpics')),
    KU = k => {
      const match = tsAt(k),
        who = match && (match[1] || match[3]);
      let h = 0;
      const t = who ? JSON.stringify(flCh(who)) : '';
      for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
      return new URL('dnpic/guests-' + PEOPLE_PICTURES + '/' + k + '-' + (h >>> 0), document.baseURI).href;
    },
    kGet = async k => {
      try {
        const match = await (await KC()).match(KU(k));
        if (!match) return false;
        const o = await match.json();
        if (!o || Date.now() - o.t > 2592e5) return false;
        for (const j in o.p) {
          GameArt[j] = o.p[j];
          ver[j] = (ver[j] || 0) + 1;
          attempt(() => im(j));
        }
        tot++;
        return true;
      } catch (_) {
        return false;
      }
    },
    kPut = async (k, p, u) => {
      try {
        const c = await KC();
        for (const x of await c.keys())
          if (!x.url.includes('/dnpic/guests-' + PEOPLE_PICTURES + '/')) await c.delete(x);
        await c.put(
          u,
          new Response(JSON.stringify({ t: Date.now(), p }), { headers: { 'content-type': 'application/json' } }),
        );
      } catch (error) {
        report(error);
      }
    };
  /* another game is being played: the diner's pictures would only make it stutter */
  const otherGame = () => {
    const k = window.arcadePlaying();
    return k ? k !== 'diner' : !!document.querySelector('#gisl,#g3d,#tn3d,#tv3d');
  };
  async function pump() {
    if (busy || fail || !(queue.length || later.length)) return;
    busy = true;
    try {
      while (queue.length || later.length) {
        if (!queue.length && (window.arcadePlaying() || !document.querySelector('.dnscr, [data-act="diner-solo"]')))
          return;
        if (otherGame()) {
          await new Promise(r => setTimeout(r, 1500));
          continue;
        }
        let k = queue.shift();
        if (!k) {
          k = later.shift();
          if (done[k]) continue;
          done[k] = 1;
        }
        if (await kGet(k)) {
          await new Promise(r => setTimeout(r, 0));
          continue;
        }
        if (!kit) kit = window.Models3d ? await window.Models3d() : null;
        if (!kit) {
          fail = true;
          return;
        }
        const v0 = Object.assign({}, ver),
          u = KU(k);
        try {
          await make(k);
          const p = {};
          let n = 0;
          for (const j in ver)
            if (ver[j] !== v0[j]) {
              p[j] = GameArt[j];
              n++;
            }
          if (n) kPut(k, p, u);
        } catch (error) {
          console.warn('dnppl', k, error && error.message);
        }
        await new Promise(r => setTimeout(r, 60));
      }
    } catch (error) {
      fail = true;
    } finally {
      busy = false;
    }
  }
  const ok = k => {
    if (!GameArt[k]) return false;
    const i = im(k);
    return i.complete && i.naturalWidth;
  };
  return {
    mv(k) {
      this.want(k);
      return ok(k) ? k : null;
    },
    /* the picture of the server for what is on their hands right now */
    flo2(server, t, things = 0) {
      if (!server.who) return null;
      const who = server.who;
      this.want('dn_fw_' + who + '_0');
      const step = Math.floor(((server.ph != null ? server.ph / (Math.PI * 2) : t / 500) % 1) * SERVER_STEPS),
        k = 'dn_f' + (things > 1 ? 'd' : things ? 'c' : 'w') + '_' + who + '_' + (server.walk ? step : 's');
      return ok(k) ? k : null;
    },
    /* the server on the card at the end of a shift */
    joy(who, happy, elapsed) {
      if (!who) return null;
      this.want('dn_fe_' + who + '_0');
      const beat = Math.floor((elapsed / 1000 / JOY_TIME) * JOY_STEPS),
        k =
          'dn_fe_' +
          who +
          '_' +
          /* the arms go up once, then it is jumping */
          (happy ? 1 + (beat < JOY_STEPS ? beat : 3 + ((beat - JOY_STEPS) % (JOY_STEPS - 3))) : JOY_STEPS + 1);
      return ok(k) && ok('dn_fe_' + who + '_' + (JOY_STEPS + 1)) ? k : null;
    },
    flo(who) {
      const k = 'dn_fl_' + who;
      if (!who) return 'dn_flo0';
      this.want(k);
      if (!GameArt[k]) return 'dn_flo0';
      const i = im(k);
      return i.complete && i.naturalWidth ? k : 'dn_flo0';
    },
    want(k) {
      if (fail || done[k] || !tsAt(k)) return;
      done[k] = 1;
      queue.push(k);
      setTimeout(pump, 0);
    },
    ver: k => ver[k] || 0,
    /* everybody who can come in tonight, asked for while the pages of the game are open */
    all() {
      cookSheet();
      TY.forEach(({ k }) => [k, k + '-2'].forEach(guestSheet));
      setTimeout(
        () => Object.keys(GUEST_SHEETS).forEach(k => (k === 'critic' ? [k] : [k, k + '-2']).forEach(guestSheet)),
        2500,
      );
      setTimeout(pump, 700);
      if (this.asked) return;
      this.asked = true;
      later.push('dn_fw_' + me + '_0', 'dn_fw_' + other(me) + '_0', 'dn_fe_' + me + '_0', 'dn_fe_' + other(me) + '_0');
    },
    get busy() {
      return busy || queue.length > 0;
    },
    get tot() {
      return tot;
    },
  };
})();

const im = k => {
  DNP.want(k);
  let i = personImages[k];
  const v = DNP.ver(k);
  if (!i) {
    /* furniture and dishes come from the shared pictures, which are fetched while the first page is open */
    i = personImages[k] = v || !GameArt[k] ? new Image() : gamePicture(k);
    i._v = v;
    if (v) i.src = GameArt[k] || '';
    return i;
  }
  if (i._v !== v) {
    if (!i._n || i._n._v !== v) {
      i._n = new Image();
      i._n._v = v;
      i._n.src = GameArt[k] || '';
    }
    if (i._n.complete && i._n.naturalWidth) {
      personImages[k] = i._n;
      return i._n;
    }
    window.dinerPictureMissing = 1;
  }
  return i;
};
/* the cook behind the counter: three poses side by side, made by tools/diner-guests/chef.js */
let cook = null;
const cookSheet = () => {
  if (!cook) {
    cook = new Image();
    cook.decoding = 'async';
    cook.onerror = () => setTimeout(() => (cook = null), 4000);
    cook.src = 'gi/diner/chef.webp?v=3';
  }
  return cook;
};
/* to and fro while there is nothing to do (a little, where two cooks share the kitchen), beside the grill as soon as an order is in */
const cookPlace = (state, layout, t) => {
  const busy = state.kit.length > 0,
    shared = bought(state, 'station'),
    spot = shared ? (layout.pass[0][0] + layout.pass[1][0]) / 2 : busy ? layout.x0 + 35 : layout.chef[0],
    to = spot + (busy ? Math.sin(t / 260) * 1.2 : Math.sin(t / 1100) * (shared ? 2 : 8)),
    place = (state.cookPlace = state.cookPlace || { x: to, t });
  place.x += (to - place.x) * Math.min(1, Math.max(0, t - place.t) / 260);
  place.t = t;
  return place.x;
};
const steam = (ctx, x, y, t) => {
  for (let k = 0; k < 7; k++) {
    const age = (t / 1500 + k / 7) % 1;
    ctx.fillStyle = 'rgba(255,255,255,' + 0.34 * Math.sin(age * Math.PI) + ')';
    ctx.beginPath();
    ctx.arc(x + ((k * 3) % 7) - 3 + Math.sin(t / 400 + k * 2) * 0.6, y - age * 8, 1.1 + age * 1.9, 0, 7);
    ctx.fill();
  }
};
/* seen down to the coat: `bottom` is where the counter begins, `tall` how much of the window there is */
const drawCook = (ctx, x, bottom, tall, t, busy) => {
  const sheet = cookSheet();
  if (!sheet.complete || !sheet.naturalWidth) return;
  const wide = sheet.naturalWidth / 3,
    seen = 0.92,
    step = [0, 1, 2, 1][Math.floor(t / (busy ? 170 : 420)) % 4],
    w = (tall / seen) * (wide / sheet.naturalHeight);
  ctx.drawImage(
    sheet,
    wide * step,
    0,
    wide,
    sheet.naturalHeight * seen,
    x - w / 2,
    bottom - tall + Math.sin(t / 300) * 0.15,
    w,
    tall,
  );
};
/* how many levels of an upgrade this restaurant has */
const bought = (state, upgrade) => (state.up && state.up[upgrade]) || 0;
/* everybody in the kitchen: the cook, and with the Second cook upgrade one more beside the fryer, who helps as soon as two orders are in */
const drawCooks = (ctx, state, layout, bottom, tall, t) => {
  if (bought(state, 'station')) {
    const helps = state.kit.length > 1,
      x = (layout.pass[1][0] + layout.pass[2][0]) / 2 + (helps ? Math.sin(t / 240 + 2) : Math.sin(t / 1300 + 2) * 2);
    ctx.save();
    ctx.translate(2 * x, 0);
    ctx.scale(-1, 1);
    drawCook(ctx, x, bottom, tall * 0.95, t + 900, helps);
    ctx.restore();
  }
  drawCook(ctx, cookPlace(state, layout, t), bottom, tall, t, state.kit.length > 0);
};
/*
 * The guests: one picture per kind, made by tools/diner-guests. A row for each colour, a column for each pose.
 * Standing guests fill a frame of 240 by 256, guests on a chair 200/225 of it.
 */
const GUEST_COLUMNS = [
    'stand',
    'walk0',
    'walk1',
    'walk2',
    'walk3',
    'walk4',
    'walk5',
    'sit',
    'read',
    'eat',
    'cross',
    'crossSit',
  ],
  GUEST_STEPS = 6,
  /* the plain drawings to show until the picture of a kind has arrived: standing, seated */
  GUEST_SHEETS = {
    lady: [11, 4],
    teen: [10, 8],
    senior: [12, 5],
    biz: [13, 6],
    book: [12, 7],
    phone: [13, 6],
    big: [10, 8],
    vip: [11, 9],
    critic: [12, 5],
  },
  guestSheets = {};
const guestSheet = kind => {
  let sheet = guestSheets[kind];
  if (!sheet) {
    sheet = guestSheets[kind] = new Image();
    sheet.decoding = 'async';
    sheet.onerror = () => setTimeout(() => delete guestSheets[kind], 4000);
    sheet.src =
      'gi/diner/' + (Math.min(screen.width, screen.height) <= 500 ? 'phone/' : '') + 'guests-' + kind + '.webp?v=4';
  }
  return sheet;
};
/* what somebody looks like: a special guest first, otherwise the kind of their group */
const guestKind = guest =>
  guest.critic
    ? 'critic'
    : guest.loud
      ? 'phone'
      : guest.book
        ? 'book'
        : guest.big
          ? 'big'
          : guest.vip
            ? 'vip'
            : guest.exec
              ? 'biz'
              : TY[guest.ty || 0].k;
/* a second guest of the same colour is another person: a couple, not twins (four of them sit crosswise) */
const guestPicture = (guest, k, pose) => {
  const kind = guestKind(guest),
    colour = guest.cols[k] || 'p',
    before = guest.cols.slice(0, k).filter(other => other === colour).length,
    second = (before % 4) % 3 && kind !== 'critic' ? '-2' : '';
  return 'guest:' + kind + second + ':' + colour + ':' + pose;
};
/* the piece of a picture that shows `k` */
const pieceOf = k => {
  if (k.startsWith('guest:')) {
    const [, kind, colour, pose] = k.split(':'),
      sheet = guestSheet(kind),
      seated = /sit|read|eat/i.test(pose);
    if (sheet.complete && sheet.naturalWidth) {
      const wide = sheet.naturalWidth / GUEST_COLUMNS.length,
        high = sheet.naturalHeight / 4;
      return {
        image: sheet,
        x: GUEST_COLUMNS.indexOf(pose) * wide,
        y: 'pgyb'.indexOf(colour) * high,
        w: seated ? wide * 0.948 : wide,
        h: high,
        frame: seated ? 0 : 2.72,
      };
    }
    const plain = GUEST_SHEETS[kind.replace('-2', '')];
    k = 'dn_' + (seated ? 's' + plain[1] : 't' + plain[0]) + colour;
  }
  const image = im(k);
  if (!image.complete || !image.naturalWidth) {
    window.dinerPictureMissing = 1;
    /* a chair stays gray until its color is there */
    return /^df_chair_[pgyb]$/.test(k) ? pieceOf('df_chair_n') : null;
  }
  return {
    image,
    x: 0,
    y: 0,
    w: image.naturalWidth,
    h: image.naturalHeight,
    frame: /^dn_f[wcd]_/.test(k) ? 1.5 : 0,
  };
};
/* somebody in a frame has air around them: `frame` is how much wider the frame is than the person */
const spr = (c, k, x, y, w, a, flip) => {
  const piece = pieceOf(k);
  if (!piece) return;
  if (piece.frame) w *= piece.frame;
  const h = (w * piece.h) / piece.w;
  if (piece.frame) y += h * 0.04;
  c.save();
  c.translate(x, y);
  if (flip) c.scale(-1, 1);
  c.drawImage(piece.image, piece.x, piece.y, piece.w, piece.h, -w / 2, a === 'c' ? -h / 2 : -h, w, h);
  c.restore();
};
/* people who wait breathe: how tall they are at this moment, each in their own time */
const STILL_PEOPLE = matchMedia('(prefers-reduced-motion: reduce)');
const breath = (who, strength = 1) =>
  STILL_PEOPLE.matches ? 1 : 1 + 0.011 * strength * Math.sin(performance.now() / 480 + who * 1.7);
/* somebody on a chair: the edge at the table is at ex; part 'up' = above the table line, 'lo' = below it */
/* how much of somebody at the back of a table shows above it: just short of the cushion they sit on */
const ABOVE_TABLE = 0.56;
const sprE = (ctx, k, ex, y, h, flip, part) => {
  const piece = pieceOf(k);
  if (!piece) return;
  const w = (h * piece.w) / piece.h,
    from = part === 'lo' ? ABOVE_TABLE : 0,
    to = part === 'up' ? ABOVE_TABLE : 1;
  ctx.save();
  ctx.translate(ex, y);
  if (flip) ctx.scale(-1, 1);
  if (part !== 'lo') {
    /* the legs stay where they are, the body rises from the edge of the table */
    const still = part === 'up' ? -h * (1 - ABOVE_TABLE) : 0;
    ctx.translate(0, still);
    ctx.scale(1, breath(ex + y));
    ctx.translate(0, -still);
  }
  ctx.drawImage(
    piece.image,
    piece.x,
    piece.y + piece.h * from,
    piece.w,
    piece.h * (to - from),
    -w,
    -h * (1 - from),
    w,
    h * (to - from),
  );
  ctx.restore();
};
const FOOD = ['burger', 'pancake', 'pie', 'pizza', 'salad', 'shake'],
  OL = '#2A2035',
  GOAL = 1500;
/* customer types, like Diner Dash: each kind waits, orders, eats and tips differently */
const TY = [
    { k: 'lady', name: 'Regulars', stand: 11, seat: [4, 9], line: 0.11, tab: 0.09, menu: 2.6, eat: 4.2, tip: 1 },
    { k: 'teen', name: 'Teens', stand: 10, seat: [8], line: 0.16, tab: 0.09, menu: 2.2, eat: 6, tip: 0.9 },
    { k: 'senior', name: 'Seniors', stand: 12, seat: [5, 7], line: 0.07, tab: 0.05, menu: 4.4, eat: 7, tip: 0.55 },
    { k: 'biz', name: 'Business', stand: 13, seat: [6], line: 0.18, tab: 0.14, menu: 1.3, eat: 2.6, tip: 1.9 },
  ],
  COLS = 'pgyb',
  CHEX = { p: '#FF6FB0', g: '#3FB86A', y: '#F5B800', b: '#4C8DF0' };
/* best way to sit the group so the most people land on a chair of their own color */
const bestSeats = (cols, score) => {
  let best = cols.slice(),
    bm = -1;
  const go = (rest, acc) => {
    if (!rest.length) {
      const m = acc.reduce((q, cl, k) => q + (score[k] === cl ? 1 : 0), 0);
      if (m > bm) {
        bm = m;
        best = acc.slice();
      }
      return;
    }
    const seen = {};
    rest.forEach((cl, i) => {
      if (seen[cl]) return;
      seen[cl] = 1;
      go(
        rest.filter((_, j) => j !== i),
        acc.concat([cl]),
      );
    });
  };
  go(cols, []);
  return [best, bm];
};
const tyOf = customer => TY[customer.ty || 0];
const act = (state, kind, base, x, y, col) => {
  if (state.ch && state.ch.k === kind) state.ch.n = Math.min(6, state.ch.n + 1);
  else state.ch = { k: kind, n: 1 };
  const pts = Math.round(base * state.ch.n * ((state.cfg && state.cfg.pay) || 1));
  state.score += pts;
  dnPop(
    state,
    '+' +
      pts +
      (state.ch.n > 1
        ? '  ' +
          { seat: 'SEAT', order: 'ORDER', serve: 'FOOD', check: 'CHECK', clear: 'DISHES' }[kind] +
          ' x' +
          state.ch.n
        : ''),
    x,
    y,
    col || '#FFD21F',
    state.ch.n > 2,
  );
  return pts;
};
const love = (state, customer, d, x, y) => {
  customer.p = Math.min(5, customer.p + d);
  (state.hp = state.hp || []).push({ x, y, t: performance.now() });
};
window.dnPopOne = (state, s, x, y, col, big) => {
  (state.dp = state.dp || []).push({ s, x, y, col, big, t: performance.now() });
};
/* pixels a phone held sideways loses to its camera on the left or right; measured once per screen size */
const cameraEdge = { size: '', px: 0 };
const cameraSide = () => {
  const size = innerWidth + 'x' + innerHeight;
  if (cameraEdge.size !== size) {
    const probe = document.createElement('div');
    probe.style.cssText =
      'position:fixed;visibility:hidden;padding:0 env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)';
    document.body.append(probe);
    const style = getComputedStyle(probe);
    cameraEdge.px = Math.max(parseFloat(style.paddingLeft) || 0, parseFloat(style.paddingRight) || 0) * 0.85;
    cameraEdge.size = size;
    probe.remove();
  }
  return cameraEdge.px;
};
/* logical landscape space: LW x 100 */
const geo = state => {
  if (innerWidth > innerHeight) {
    const Wf = (100 * innerWidth) / innerHeight,
      clear = Math.max(Math.min(176, Wf), Wf - (200 * cameraSide()) / innerHeight),
      W = Math.min(clear, window.dinerHasRoomPicture && window.dinerHasRoomPicture(state) ? 192 : clear);
    if (Wf < 176) return { rot: 0, full: 1, W: 176, ox: 0, k: Wf / 176 };
    return { rot: 0, full: 1, W, ox: (Wf - W) / 2, k: 1 };
  }
  return { rot: 1, W: state.H, ox: 0, k: 1 };
};
/* what to turn sideways: wider than any phone is a tablet */
const turnSideways = () => `Turn your ${Math.min(innerWidth, innerHeight) > 600 ? 'tablet' : 'phone'} sideways`;
const toL = (state, p) => {
  const geometry = geo(state);
  return geometry.rot
    ? { x: p.y, y: 100 - p.x }
    : { x: (p.x / 100) * (geometry.W + 2 * geometry.ox) - geometry.ox, y: ((p.y / state.H) * 100) / (geometry.k || 1) };
};
D.how =
  'Turn your phone sideways. Seat each group, take their order to ORDERS, bring the food, collect the tip and clear the table. Do the same job back to back for chain bonuses. 2 minutes.';
