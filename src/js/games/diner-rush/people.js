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
  const rest = () => new Promise(r => setTimeout(r, 12));
  const flCh = who => {
    try {
      return JSON.parse(JSON.stringify(CH.get(who)));
    } catch (_) {
      return null;
    }
  };
  const JOY_STEPS = 8,
    JOY_TIME = 1.2;
  /* the winner's card: the same frame every time */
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
  /* a white apron with a pink hem round the waist: you know the server at once, also in a crowd */
  const tieApron = (T, figure) => {
    const all = new T.Group(),
      piece = (points, from, arc, color) => {
        const part = new T.Mesh(
          new T.LatheGeometry(
            points.map(([r, y]) => new T.Vector2(r, y)),
            28,
            from,
            arc,
          ),
          new T.MeshStandardMaterial({ color, roughness: 0.8, side: T.DoubleSide }),
        );
        part.scale.z = 0.86;
        all.add(part);
        return part;
      },
      low = 0.262,
      high = 0.405;
    piece(
      [
        [0.128, low],
        [0.118, (low + high) / 2],
        [0.105, high],
      ],
      -1.25,
      2.5,
      '#FFFFFF',
    );
    piece(
      [
        [0.1305, low - 0.004],
        [0.129, low + 0.016],
      ],
      -1.25,
      2.5,
      '#F0609F',
    );
    piece(
      [
        [0.107, high - 0.012],
        [0.107, high + 0.012],
      ],
      0,
      Math.PI * 2,
      '#F0609F',
    );
    for (const side of [-1, 1]) {
      const loop = new T.Mesh(new T.SphereGeometry(0.026, 16, 12), new T.MeshStandardMaterial({ color: '#F0609F' }));
      loop.scale.set(1.2, 0.7, 0.45);
      loop.position.set(side * 0.028, high, -0.1);
      loop.rotation.z = side * 0.4;
      all.add(loop);
    }
    figure.root.add(all);
    figure.root.updateMatrixWorld(true);
    figure.bones.hips.attach(all);
  };
  /* every pose of a server on one sheet, seen from the same height as the furniture and the guests */
  const serverSheet = async ch => {
    const { T } = kit,
      { left, right, bottom, top, scale } = SERVER_CELL,
      wide = Math.round((right - left) * scale),
      high = Math.round((top - bottom) * scale),
      sheet = document.createElement('canvas'),
      ctx = sheet.getContext('2d'),
      scene = new T.Scene(),
      camera = new T.OrthographicCamera(left, right, top, bottom, 0.1, 30),
      figure = kit.make(ch),
      turned = new T.Group(),
      leaning = new T.Group();
    attempt(() => kit.people.delete(figure));
    sheet.width = wide * SERVER_COLUMNS;
    sheet.height = high * Math.ceil(SERVER_POSES.length / SERVER_COLUMNS);
    ctx.imageSmoothingQuality = 'high';
    kit.lights(scene);
    if (figure.shadow) figure.shadow.visible = false;
    turned.add(figure.root);
    leaning.add(turned);
    leaning.rotation.x = -0.1;
    scene.add(leaning);
    camera.position.set(0, Math.sin(SEEN_FROM) * 10, Math.cos(SEEN_FROM) * 10);
    camera.lookAt(0, 0, 0);
    if (!kit.meshRenderer) {
      kit.meshRenderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      kit.meshRenderer.outputColorSpace = T.SRGBColorSpace;
    }
    figure.play('idle');
    figure.update(0.001);
    await rest();
    tieApron(T, figure);
    for (const [k, [, { anim, t, yaw, over }]] of SERVER_POSES.entries()) {
      figure.over = null;
      figure.play(anim);
      figure.update(0.001);
      figure.mixer.update(1.5);
      for (const action of Object.values(figure.acts)) if (action.time !== undefined) action.time = t;
      figure.mixer.update(0);
      figure.over = over;
      figure.applyOver();
      turned.rotation.y = yaw;
      kit.meshRenderer.setSize(wide * 2, high * 2, false);
      kit.meshRenderer.render(scene, camera);
      ctx.drawImage(
        kit.meshRenderer.domElement,
        (k % SERVER_COLUMNS) * wide,
        Math.floor(k / SERVER_COLUMNS) * high,
        wide,
        high,
      );
      await rest();
    }
    attempt(() => figure.dispose());
    /* nothing came out, the phone took the 3D away: the plain server stays */
    if (!ctx.getImageData(0, 0, wide, high).data.some(value => value > 8)) return null;
    const blob = await new Promise(done => sheet.toBlob(done, 'image/webp', 0.92));
    return new Promise((done, failed) => {
      const reader = new FileReader();
      reader.onload = () => done(reader.result);
      reader.onerror = failed;
      reader.readAsDataURL(blob);
    });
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
      const who = match[3],
        ch = flCh(who);
      if (!ch) return;
      try {
        await kit.preload(ch);
      } catch (error) {
        report(error);
      }
      const picture = await serverSheet(ch);
      if (!picture) return;
      GameArt[k] = picture;
      ver[k] = (ver[k] || 0) + 1;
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
  const PEOPLE_PICTURES = 14;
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
    /* the sheet with every pose of a server, once it is there */
    serverSheet(who) {
      if (!who) return null;
      const k = 'dn_fw_' + who + '_0';
      /* one quick picture of them first, for the seconds until the sheet is done */
      if (!ok(k)) this.want('dn_fl_' + who);
      this.want(k);
      return ok(k) ? im(k) : null;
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
      if (!who) return null;
      this.want(k);
      if (!GameArt[k]) return null;
      const i = im(k);
      return i.complete && i.naturalWidth ? k : null;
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
      ['things', 'chef'].forEach(pictureSheet);
      setTimeout(pump, 700);
      if (this.asked) return;
      this.asked = true;
      later.push('dn_fl_' + me, 'dn_fl_' + other(me));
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
  }
  return i;
};
/* how many levels of an upgrade this restaurant has */
const bought = (state, upgrade) => (state.up && state.up[upgrade]) || 0;
/* who looks like what before their picture has arrived: a plain drawing for each kind */
const PLAIN_GUESTS = { lady: 11, teen: 10, senior: 12, biz: 13, book: 12, phone: 13, big: 10, vip: 11, critic: 12 };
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
/* who else comes along: the third and the fourth of a group are of another age, if their pictures are here tonight */
const COMPANY = {
  lady: ['teen', 'teen-2'],
  senior: ['lady-2', 'teen'],
  biz: ['lady', 'lady-2'],
  teen: ['lady-2', 'lady'],
};
const guestLooks = (guest, k) => {
  const kind = guestKind(guest),
    colour = guest.cols[k] || 'p',
    before = guest.cols.slice(0, k).filter(other => other === colour).length % 4,
    company = (COMPANY[kind] || COMPANY.biz)[before - 2];
  if (kind === 'critic') return kind;
  if (before < 2) return kind + (before ? '-2' : '');
  return kindsTonight.includes(company.replace('-2', '')) ? company : kind + (before === 2 ? '-2' : '');
};
const guestSheet = (guest, k) => 'guests-' + guestLooks(guest, k) + '-' + (guest.cols[k] || 'p');
/* the hat that says why somebody is special tonight */
const hatOf = (guest, k) =>
  guest.party
    ? 'party'
    : guest.shake && !guest.shook
      ? 'soda'
      : guest.gen && !k
        ? 'top'
        : guest.exec && !k
          ? 'bowler'
          : null;
const headOf = (guest, k, pose) => {
  const { heads } = PICTURE_PLACES.guest,
    looks = guestLooks(guest, k).replace('-2', '');
  return heads && (heads[looks] || heads.lady)[pose];
};
/* guest number k of a group in one pose, their spot on the floor at x, y; `breathing` from how high up, in units */
const drawGuest = (ctx, guest, k, pose, x, y, { size = 1, flip = false, breathing = 0 } = {}) => {
  const sheet = guestSheet(guest, k),
    grow = breathing ? breath((guest.id || 0) + k * 1.3) : 1;
  if (
    breathing
      ? putBreathing(ctx, sheet, pose, x, y, size, flip, breathing, grow)
      : put(ctx, sheet, pose, x, y, size, flip)
  ) {
    const hat = hatOf(guest, k),
      head = hat && headOf(guest, k, pose);
    if (!head) return;
    const unit = UNITS * size * (flip ? -1 : 1);
    ctx.save();
    ctx.translate(x + head[0] * unit, y - head[1] * UNITS * size * grow);
    ctx.rotate((flip ? -1 : 1) * head[2]);
    putThing(ctx, 'hat-' + hat, 0, 0, size * 1.12, flip);
    ctx.restore();
    return;
  }
  if (standInsNow())
    spr(ctx, 'dn_t' + PLAIN_GUESTS[guestKind(guest)] + (guest.cols[k] || 'p'), x, y, 6.6 * size, 0, flip);
};
/* the server while their sheet of movements is not ready: their own standing picture, before that somebody from the town */
const TOWN_SERVER = { id: 2, n: 1, ty: 0, cols: ['p'], p: 5 };
const drawWaitingServer = (ctx, who, x, y, size, flip) => {
  const picture = DNP.flo(who);
  if (picture) spr(ctx, picture, x, y, 15 * size, 0, flip);
  else if (standInsNow()) drawGuest(ctx, TOWN_SERVER, 0, 'stand', x, y, { size: size, flip });
};
/* a whole picture, its bottom in the middle at x, y */
const spr = (c, k, x, y, w, a, flip) => {
  const image = im(k);
  if (!image.complete || !image.naturalWidth) return;
  const h = (w * image.naturalHeight) / image.naturalWidth;
  c.save();
  c.translate(x, y);
  if (flip) c.scale(-1, 1);
  c.drawImage(image, -w / 2, a === 'c' ? -h / 2 : -h, w, h);
  c.restore();
};
/* people who wait breathe: how tall they are at this moment, each in their own time */
const STILL_PEOPLE = matchMedia('(prefers-reduced-motion: reduce)');
const breath = (who, strength = 1) =>
  STILL_PEOPLE.matches ? 1 : 1 + 0.012 * strength * Math.sin(performance.now() / 480 + who * 1.7);
const FOOD = ['burger', 'pancake', 'pie', 'cake', 'salad', 'shake'],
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
/* the heart rises beside them, not in front of the server's face */
const love = (state, customer, d, x, y) => {
  customer.p = Math.min(5, customer.p + d);
  (state.hp = state.hp || []).push({ x: x - 12, y: y - 4, t: performance.now() });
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
      W = clear;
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
