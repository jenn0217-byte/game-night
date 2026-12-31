/* Diner Rush: the server, the guests and how a group is seated */
const D = ARC.diner;
if (!D || !(window.GameArt || {}).dn_flo0) return;
const dnF = (px, w) => `${w || 800} ${px}px Nunito,"Arial Rounded MT Bold",Arial,sans-serif`;
// customers = our own characters
const personImages = {};
const DNP = (() => {
  const TYK = {
      11: 'lady',
      4: 'lady',
      9: 'lady',
      10: 'teen',
      8: 'teen',
      12: 'senior',
      5: 'senior',
      7: 'senior',
      13: 'biz',
      6: 'biz',
    },
    HX = { p: '#FF6FB0', g: '#3FB86A', y: '#F5B800', b: '#4C8DF0' },
    CLOTHES_COLORS = {
      lady: { p: [2, 1, 3], g: [7, 8, 1], y: [4, 6, 8], b: [9, 10, 0] },
      teen: { p: [3, 2, 6], g: [9, 0, 0], y: [1, 8, 7], b: [6, 15, 2] },
      senior: { p: [1, 6, 11, 1], g: [8, 0, 10, 1], y: [4, 13, 10], b: [9, 1, 11, 1] },
      biz: { p: [5, 13, 1], g: [2, 0, 4], y: [8, 15, 0], b: [3, 1, 2] },
    },
    SEED = { lady: 401, teen: 517, senior: 633, biz: 749 },
    C3 = {
      lady: { top: 'tshirt' },
      teen: { top: 'hoodie', pants: '#3B4A6B' },
      senior: { top: 'sweater', pants: '#6B5A4A' },
      biz: { top: 'sweater', pants: '#2B2F3A' },
    },
    done = {},
    queue = [],
    later = [],
    ver = {};
  let tot = 0,
    kit = null,
    busy = false,
    fail = false;
  const tsAt = k =>
    /^dn_(?:([stre])(\d+)([pgyb])|fl_(\w+)|(chef3)|(w)(\d+)([pgyb])(\d)|f([wch])_(\w+?)_(\d)|chf_(\d))$/.exec(k);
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
    const H = kit.height || 1.6,
      cam = new THREE.PerspectiveCamera(30, width / height, 0.05, 50);
    cam.position.set(0, H * 0.55, H * 2.9);
    cam.lookAt(0, H * 0.5, 0);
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
  const uni = cs => {
    let r = null;
    for (const c of cs) {
      if (!c) continue;
      if (!r) r = { x0: c.x, y0: c.y, x1: c.x + c.w, y1: c.y + c.h };
      else {
        r.x0 = Math.min(r.x0, c.x);
        r.y0 = Math.min(r.y0, c.y);
        r.x1 = Math.max(r.x1, c.x + c.w);
        r.y1 = Math.max(r.y1, c.y + c.h);
      }
    }
    return r;
  };
  const overlays = {
    carry: { upper_armR: [['x', -38]], forearmR: [['x', -78]] },
    read: { upper_armR: [['x', -42]], forearmR: [['x', -92]], upper_armL: [['x', -42]], forearmL: [['x', -92]] },
    eat: { upper_armR: [['x', -30]], forearmR: [['x', -128]] },
    ck0: { upper_armR: [['x', -48]], forearmR: [['x', -40]], upper_armL: [['x', -30]], forearmL: [['x', -75]] },
    ck1: { upper_armR: [['x', -30]], forearmR: [['x', -80]], upper_armL: [['x', -50]], forearmL: [['x', -35]] },
    ck2: { upper_armR: [['x', -40]], forearmR: [['x', -60]], upper_armL: [['x', -40]], forearmL: [['x', -60]] },
  };
  const setOut = (ks, cvs, H, ar, top, fh) => {
    const r = uni(cvs.map(crop));
    if (!r) return;
    ks.forEach((k, j) => {
      const c = { cv: cvs[j], x: r.x0, y: r.y0, w: r.x1 - r.x0, h: r.y1 - r.y0 };
      GameArt[k] = pad(c, H, ar || c.w / c.h, top, fh).toDataURL('image/png');
      ver[k] = (ver[k] || 0) + 1;
      attempt(() => im(k));
    });
    tot++;
  };
  const flCh = who => {
    try {
      return JSON.parse(JSON.stringify(CH.get(who)));
    } catch (_) {
      return null;
    }
  };
  const SEC = { 9: 1, 7: 1 },
    ALT = { p: 'y', y: 'b', b: 'g', g: 'p' };
  const chOf = (ty, col, v) => {
    const P = CLOTHES_COLORS[ty][v ? ALT[col] : col];
    let ch = null;
    try {
      ch = CH.npc(SEED[ty] + 'pgyb'.indexOf(col) * 101 + (v ? 57 : 0), {
        hat: 0,
        gl: P[3] ? 1 : 0,
        gc: 0,
        hacc: 0,
        fh: 0,
        skin: P[0],
        hb: P[1],
        hc: P[2],
      });
    } catch (_) {
      return null;
    }
    ch.tcx = HX[col];
    ch.c3 = Object.assign({}, C3[ty]);
    ch.wear = [];
    return ch;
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
  const ld = src =>
    new Promise(r => {
      const image = new Image();
      image.onload = () => r(image);
      image.onerror = () => r(null);
      image.src = src || '';
    });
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
    if (match[6]) {
      // walk-in frames of a standing customer
      const n = +match[7],
        col = match[8],
        ty = TYK[n];
      if (!ty) return;
      const ch = chOf(ty, col, 0);
      if (!ch) return;
      try {
        await kit.preload(ch);
      } catch (error) {
        report(error);
      }
      const cvs = [];
      for (let j = 0; j < 4; j++) {
        cvs.push(snapO(ch, { w: 300, h: 420, anim: 'walk', t: j / 4, yaw: 1.25 }));
        await rest();
      }
      setOut(
        [0, 1, 2, 3].map(j => 'dn_w' + n + col + j),
        cvs,
        320,
      );
      return;
    }
    if (match[10]) {
      // the waitress: walk, walk carrying, standing carrying
      const who = match[11],
        ch = flCh(who);
      if (!ch) return;
      try {
        await kit.preload(ch);
      } catch (error) {
        report(error);
      }
      const cvs = [],
        ks = [];
      for (const kd of ['w', 'c'])
        for (let j = 0; j < 4; j++) {
          ks.push('dn_f' + kd + '_' + who + '_' + j);
          cvs.push(
            snapO(ch, { w: 300, h: 420, anim: 'walk', t: j / 4, yaw: 1.2, over: kd === 'c' ? overlays.carry : null }),
          );
          await rest();
        }
      ks.push('dn_fh_' + who + '_0');
      cvs.push(snapO(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.9, over: overlays.carry }));
      ks.push('dn_fi_' + who);
      cvs.push(snapO(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.45 }));
      setOut(ks, cvs, 320, 150 / 193);
      return;
    }
    if (match[13] != null) {
      // chef at work
      let ch = null;
      attempt(() => (ch = CH.npc(877, { hat: 0, gl: 0, hacc: 0, fh: 1, skin: 5, hb: 0, hc: 1 })));
      if (!ch) return;
      ch.tcx = '#F7F5F0';
      ch.c3 = { top: 'sweater', wear: [{ id: 'chef_coat' }, { id: 'chef_hat' }] };
      try {
        await kit.preload(ch);
      } catch (error) {
        report(error);
      }
      for (let j = 0; j < 3; j++) {
        await rest();
        const c = crop(snapO(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.25, over: overlays['ck' + j] }));
        if (!c) continue;
        const canvas = document.createElement('canvas');
        canvas.width = 170;
        canvas.height = 187;
        const h = 187 * 1.3,
          w = (h * c.w) / c.h;
        canvas.getContext('2d').drawImage(c.cv, c.x, c.y, c.w, c.h, (170 - w) / 2, -187 * 0.08, w, h);
        GameArt['dn_chf_' + j] = canvas.toDataURL('image/png');
        ver['dn_chf_' + j] = (ver['dn_chf_' + j] || 0) + 1;
        attempt(() => im('dn_chf_' + j));
      }
      tot++;
      return;
    }
    if (match[1] === 'r' || match[1] === 'e') {
      // seated reading / eating, cropped like the plain seated picture
      const n = +match[2],
        col = match[3],
        ty = TYK[n];
      if (!ty) return;
      const ch = chOf(ty, col, SEC[n] ? 1 : 0);
      if (!ch) return;
      try {
        await kit.preload(ch);
      } catch (error) {
        report(error);
      }
      const base = await kit.snapshotSoon(ch, { w: 420, h: 420, anim: 'sit', t: 0.6, yaw: 0.75 }),
        baseCrop = crop(base),
        sn = snapO(ch, {
          w: 420,
          h: 420,
          anim: 'sit',
          t: 0.6,
          yaw: 0.75,
          over: match[1] === 'r' ? overlays.read : overlays.eat,
        }),
        c1 = crop(sn);
      if (!baseCrop || !c1) return;
      const r = uni([baseCrop, c1]),
        cutout = { cv: sn, x: r.x0, y: r.y0, w: r.x1 - r.x0, h: r.y1 - r.y0 };
      const chair = await ld(GameArt['df_chair_' + col] || GameArt.df_chair_n),
        width = 200,
        H = 225,
        canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      const fh = H * 0.95 * (cutout.h / baseCrop.h),
        fw = Math.min(width * 0.9 * (cutout.w / baseCrop.w), (fh * cutout.w) / cutout.h);
      if (chair) {
        const cw = width * 0.58,
          chh = (cw * chair.naturalHeight) / chair.naturalWidth;
        ctx.drawImage(chair, width * 0.03, H - chh, cw, chh);
      }
      ctx.drawImage(
        cutout.cv,
        cutout.x,
        cutout.y,
        cutout.w,
        cutout.h,
        width * 0.1 - ((baseCrop.x - cutout.x) * fw) / cutout.w,
        H - fh,
        fw,
        fh,
      );
      GameArt[k] = canvas.toDataURL('image/png');
      ver[k] = (ver[k] || 0) + 1;
      attempt(() => im(k));
      tot++;
      return;
    }
    if (match[4]) {
      let ch = null;
      attempt(() => (ch = JSON.parse(JSON.stringify(CH.get(match[4])))));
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
    if (match[5]) {
      let ch = null;
      attempt(() => (ch = CH.npc(877, { hat: 0, gl: 0, hacc: 0, fh: 1, skin: 5, hb: 0, hc: 1 })));
      if (!ch) return;
      ch.tcx = '#F7F5F0';
      ch.c3 = { top: 'sweater', wear: [{ id: 'chef_coat' }, { id: 'chef_hat' }] };
      try {
        await kit.preload(ch);
      } catch (error) {
        report(error);
      }
      const c = crop(await kit.snapshotSoon(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.25 }));
      if (!c) return;
      const canvas = document.createElement('canvas');
      canvas.width = 170;
      canvas.height = 187;
      const h = 187 * 1.3,
        w = (h * c.w) / c.h;
      canvas.getContext('2d').drawImage(c.cv, c.x, c.y, c.w, c.h, (170 - w) / 2, -187 * 0.08, w, h);
      GameArt[k] = canvas.toDataURL('image/png');
      ver[k] = (ver[k] || 0) + 1;
      tot++;
      return;
    }
    const seat = match[1] === 's',
      n = +match[2],
      col = match[3],
      ty = TYK[n];
    if (!ty) return;
    const ch = chOf(ty, col, seat && SEC[n] ? 1 : 0);
    if (!ch) return;
    try {
      await kit.preload(ch);
    } catch (error) {
      report(error);
    }
    if (seat) {
      const sn = await kit.snapshotSoon(ch, { w: 420, h: 420, anim: 'sit', t: 0.6, yaw: 0.75 }),
        c = crop(sn);
      if (!c) return;
      const chair = await ld(GameArt['df_chair_' + col] || GameArt.df_chair_n);
      const width = 200,
        H = 225,
        canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      const fh = H * 0.95,
        fw = Math.min(width * 0.9, (fh * c.w) / c.h);
      if (chair) {
        const cw = width * 0.58,
          chh = (cw * chair.naturalHeight) / chair.naturalWidth;
        ctx.drawImage(chair, width * 0.03, H - chh, cw, chh);
      }
      ctx.drawImage(c.cv, c.x, c.y, c.w, c.h, width * 0.1, H - fh, fw, fh);
      GameArt[k] = canvas.toDataURL('image/png');
    } else {
      const sn = await kit.snapshotSoon(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.35 }),
        c = crop(sn);
      if (!c) return;
      const H = 320,
        W = Math.round((H * c.w) / c.h) + 4,
        canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      canvas.getContext('2d').drawImage(c.cv, c.x, c.y, c.w, c.h, 2, 0, W - 4, H);
      GameArt[k] = canvas.toDataURL('image/png');
    }
    ver[k] = (ver[k] || 0) + 1;
    tot++;
  }
  /* finished pictures stay on the phone for three days. Another look of the guests needs another number here */
  const GUEST_PICTURES = 1;
  const KC = () => (!window.caches ? Promise.reject(0) : caches.open('gn-dnpics')),
    KU = k => {
      const match = tsAt(k),
        who = match && (match[4] || match[11]);
      let h = 0;
      const t = who ? JSON.stringify(flCh(who)) : '';
      for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
      return new URL('dnpic/guests-' + GUEST_PICTURES + '/' + k + '-' + (h >>> 0), document.baseURI).href;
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
        for (const x of await c.keys()) if (!x.url.includes('/dnpic/guests-' + GUEST_PICTURES + '/')) await c.delete(x);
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
        if (!queue.length && (window.arcadePlaying() || !document.querySelector('.dnscr'))) return;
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
    flo2(server, t) {
      if (!server.who) return null;
      const who = server.who;
      this.want('dn_fw_' + who + '_0');
      const count = server.hand && server.hand.length,
        j = Math.floor(server.ph != null ? server.ph / (Math.PI / 2) : t / 125) % 4;
      const k = server.walk
        ? 'dn_f' + (count ? 'c' : 'w') + '_' + who + '_' + (((j % 4) + 4) % 4)
        : count
          ? 'dn_fh_' + who + '_0'
          : 'dn_fi_' + who;
      return ok(k) ? k : null;
    },
    chef2(t) {
      this.want('dn_chf_0');
      const k = 'dn_chf_' + [0, 2, 1, 2][Math.floor(t / 230) % 4];
      return ok(k) ? k : null;
    },
    flo(who) {
      const k = 'dn_fl_' + who;
      if (!who) return 'dn_flo0';
      this.want(k);
      if (!GameArt[k]) return 'dn_flo0';
      const i = im(k);
      return i.complete && i.naturalWidth ? k : 'dn_flo0';
    },
    chef() {
      this.want('dn_chef3');
      if (!GameArt.dn_chef3) return 'dn_chef';
      const i = im('dn_chef3');
      return i.complete && i.naturalWidth ? 'dn_chef3' : 'dn_chef';
    },
    want(k) {
      if (fail || done[k] || !tsAt(k)) return;
      done[k] = 1;
      queue.push(k);
      setTimeout(pump, 0);
    },
    ver: k => ver[k] || 0,
    /* every guest standing, walking, sitting, reading and eating: made one by one while the list of levels is open */
    all() {
      setTimeout(pump, 700);
      if (this.asked) return;
      this.asked = true;
      later.push('dn_fw_' + me + '_0', 'dn_chf_0');
      for (const [stand, ...seats] of [
        [11, 4, 9],
        [10, 8],
        [12, 5, 7],
        [13, 6],
      ])
        for (const c of 'pgyb') {
          later.push('dn_t' + stand + c, 'dn_w' + stand + c + '0');
          for (const seat of seats) later.push('dn_s' + seat + c, 'dn_r' + seat + c, 'dn_e' + seat + c);
        }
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
    i = personImages[k] = new Image();
    i._v = v;
    i.src = GameArt[k] || '';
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
const spr = (c, k, x, y, w, a, flip) => {
  const i = im(k);
  if (!i.complete || !i.naturalWidth) {
    window.dinerPictureMissing = 1;
    return;
  }
  const h = (w * i.naturalHeight) / i.naturalWidth;
  if (!flip) {
    c.drawImage(i, x - w / 2, a === 'c' ? y - h / 2 : y - h, w, h);
    return;
  }
  c.save();
  c.translate(x, y);
  c.scale(-1, 1);
  c.drawImage(i, -w / 2, a === 'c' ? -h / 2 : -h, w, h);
  c.restore();
};
const sprE = (ctx, k, ex, y, h, flip, part) => {
  // inner edge at ex; part 'up' = above the table line, 'lo' = below it
  const i = im(k);
  if (!i.complete || !i.naturalWidth) {
    window.dinerPictureMissing = 1;
    return;
  }
  const w = (h * i.naturalWidth) / i.naturalHeight;
  const imageWidth = i.naturalWidth,
    imageHeight = i.naturalHeight;
  ctx.save();
  ctx.translate(ex, y);
  if (flip) ctx.scale(-1, 1);
  if (part === 'up') ctx.drawImage(i, 0, 0, imageWidth, imageHeight * 0.63, -w, -h, w, h * 0.63);
  else if (part) ctx.drawImage(i, 0, imageHeight * 0.63, imageWidth, imageHeight * 0.37, -w, -h * 0.37, w, h * 0.37);
  else ctx.drawImage(i, -w, -h, w, h);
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
/* logical landscape space: LW x 100 */
const geo = state => {
  if (innerWidth > innerHeight) {
    const Wf = (100 * innerWidth) / innerHeight,
      W = Math.min(Wf, window.dinerHasRoomPicture && window.dinerHasRoomPicture(state) ? 192 : Wf);
    if (Wf < 176) return { rot: 0, full: 1, W: 176, ox: 0, k: Wf / 176 };
    return { rot: 0, full: 1, W, ox: (Wf - W) / 2, k: 1 };
  }
  return { rot: 1, W: state.H, ox: 0, k: 1 };
};
const toL = (state, p) => {
  const geometry = geo(state);
  return geometry.rot
    ? { x: p.y, y: 100 - p.x }
    : { x: (p.x / 100) * (geometry.W + 2 * geometry.ox) - geometry.ox, y: ((p.y / state.H) * 100) / (geometry.k || 1) };
};
D.how =
  'Turn your phone sideways. Seat each group, take their order to the ticket wheel, bring the food, collect the tip and clear the table. Do the same job back to back for chain bonuses. 2 minutes.';
