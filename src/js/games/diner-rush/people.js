/* Diner Rush: the server, the guests and how a group is seated */
const D = ARC.diner;
if (!D || !(window.GameArt || {}).dn_flo0) return;
const dnF = (px, w) => `${w || 800} ${px}px Nunito,"Arial Rounded MT Bold",Arial,sans-serif`;
/* customers = our own characters */ const IC = {};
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
    PPL = {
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
    q = [],
    ver = {};
  let tot = 0,
    G = null,
    busy = false,
    fail = false;
  const tsAt = k =>
    /^dn_(?:([stre])(\d+)([pgyb])|fl_(\w+)|(chef3)|(w)(\d+)([pgyb])(\d)|f([wch])_(\w+?)_(\d)|chf_(\d))$/.exec(k);
  const snapO = (ch, o) => {
    const T = G.T,
      w = o.w,
      h = o.h;
    if (!G.__mR) {
      G.__mR = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      G.__mR.outputColorSpace = T.SRGBColorSpace;
    }
    const R = G.__mR;
    R.setSize(w, h, false);
    const sc = new T.Scene();
    G.lights(sc);
    const p = G.make(ch);
    try {
      G.people.delete(p);
    } catch (e) {
      report(e);
    }
    sc.add(p.root);
    if (p.shadow) p.shadow.visible = false;
    if (o.anim) p.play(o.anim);
    p.update(0.001);
    p.mixer.update(o.t || 0);
    if (o.over) {
      p.over = o.over;
      p.applyOver();
    }
    p.root.rotation.y = o.yaw || 0;
    p.root.updateMatrixWorld(true);
    const H = G.height || 1.6,
      cam = new T.PerspectiveCamera(30, w / h, 0.05, 50);
    cam.position.set(0, H * 0.55, H * 2.9);
    cam.lookAt(0, H * 0.5, 0);
    R.render(sc, cam);
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    cv.getContext('2d').drawImage(R.domElement, 0, 0);
    try {
      p.dispose();
    } catch (e) {
      report(e);
    }
    return cv;
  };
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
  const OV = {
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
      try {
        im(k);
      } catch (e) {
        report(e);
      }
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
    const P = PPL[ty][v ? ALT[col] : col];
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
  const crop = cv => {
    const x = cv.getContext('2d'),
      w = cv.width,
      h = cv.height,
      d = x.getImageData(0, 0, w, h).data;
    let x0 = w,
      y0 = h,
      x1 = -1,
      y1 = -1;
    for (let y = 0; y < h; y++)
      for (let i = 0; i < w; i++)
        if (d[(y * w + i) * 4 + 3] > 8) {
          if (i < x0) x0 = i;
          if (i > x1) x1 = i;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    if (x1 < 0) return null;
    return { cv, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  };
  const ld = src =>
    new Promise(r => {
      const i = new Image();
      i.onload = () => r(i);
      i.onerror = () => r(null);
      i.src = src || '';
    });
  const pad = (c, H, ar, top, fh) => {
    const W = Math.round(H * ar),
      o = document.createElement('canvas');
    o.width = W;
    o.height = H;
    const h = H * (fh || 1),
      w = (h * c.w) / c.h;
    o.getContext('2d').drawImage(c.cv, c.x, c.y, c.w, c.h, (W - w) / 2, H * (top || 0) + (fh ? 0 : H - h), w, h);
    return o;
  };
  async function make(k) {
    const m = tsAt(k);
    if (!m) return;
    if (m[6]) {
      /* walk-in frames of a standing customer */ const n = +m[7],
        col = m[8],
        ty = TYK[n];
      if (!ty) return;
      const ch = chOf(ty, col, 0);
      if (!ch) return;
      try {
        await G.preload(ch);
      } catch (e) {
        report(e);
      }
      const cvs = [0, 1, 2, 3].map(j => snapO(ch, { w: 300, h: 420, anim: 'walk', t: j / 4, yaw: 1.25 }));
      setOut(
        [0, 1, 2, 3].map(j => 'dn_w' + n + col + j),
        cvs,
        320,
      );
      return;
    }
    if (m[10]) {
      /* the waitress: walk, walk carrying, standing carrying */ const who = m[11],
        ch = flCh(who);
      if (!ch) return;
      try {
        await G.preload(ch);
      } catch (e) {
        report(e);
      }
      const cvs = [],
        ks = [];
      for (const kd of ['w', 'c'])
        for (let j = 0; j < 4; j++) {
          ks.push('dn_f' + kd + '_' + who + '_' + j);
          cvs.push(snapO(ch, { w: 300, h: 420, anim: 'walk', t: j / 4, yaw: 1.2, over: kd === 'c' ? OV.carry : null }));
        }
      ks.push('dn_fh_' + who + '_0');
      cvs.push(snapO(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.9, over: OV.carry }));
      ks.push('dn_fi_' + who);
      cvs.push(snapO(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.45 }));
      setOut(ks, cvs, 320, 150 / 193);
      return;
    }
    if (m[13] != null) {
      /* chef at work */ let ch = null;
      try {
        ch = CH.npc(877, { hat: 0, gl: 0, hacc: 0, fh: 1, skin: 5, hb: 0, hc: 1 });
      } catch (e) {
        report(e);
      }
      if (!ch) return;
      ch.tcx = '#F7F5F0';
      ch.c3 = { top: 'sweater', wear: [{ id: 'chef_coat' }, { id: 'chef_hat' }] };
      try {
        await G.preload(ch);
      } catch (e) {
        report(e);
      }
      for (let j = 0; j < 3; j++) {
        const c = crop(snapO(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.25, over: OV['ck' + j] }));
        if (!c) continue;
        const o = document.createElement('canvas');
        o.width = 170;
        o.height = 187;
        const h = 187 * 1.3,
          w = (h * c.w) / c.h;
        o.getContext('2d').drawImage(c.cv, c.x, c.y, c.w, c.h, (170 - w) / 2, -187 * 0.08, w, h);
        GameArt['dn_chf_' + j] = o.toDataURL('image/png');
        ver['dn_chf_' + j] = (ver['dn_chf_' + j] || 0) + 1;
        try {
          im('dn_chf_' + j);
        } catch (e) {
          report(e);
        }
      }
      tot++;
      return;
    }
    if (m[1] === 'r' || m[1] === 'e') {
      /* seated reading / eating, cropped like the plain seated picture */ const n = +m[2],
        col = m[3],
        ty = TYK[n];
      if (!ty) return;
      const ch = chOf(ty, col, SEC[n] ? 1 : 0);
      if (!ch) return;
      try {
        await G.preload(ch);
      } catch (e) {
        report(e);
      }
      const base = G.snapshot(ch, { w: 420, h: 420, anim: 'sit', t: 0.6, yaw: 0.75 }),
        c0 = crop(base),
        sn = snapO(ch, { w: 420, h: 420, anim: 'sit', t: 0.6, yaw: 0.75, over: m[1] === 'r' ? OV.read : OV.eat }),
        c1 = crop(sn);
      if (!c0 || !c1) return;
      const r = uni([c0, c1]),
        c = { cv: sn, x: r.x0, y: r.y0, w: r.x1 - r.x0, h: r.y1 - r.y0 };
      const chair = await ld(GameArt['df_chair_' + col] || GameArt.df_chair_n),
        W = 200,
        H = 225,
        o = document.createElement('canvas');
      o.width = W;
      o.height = H;
      const x = o.getContext('2d');
      const fh = H * 0.95 * (c.h / c0.h),
        fw = Math.min(W * 0.9 * (c.w / c0.w), (fh * c.w) / c.h);
      if (chair) {
        const cw = W * 0.58,
          chh = (cw * chair.naturalHeight) / chair.naturalWidth;
        x.drawImage(chair, W * 0.03, H - chh, cw, chh);
      }
      x.drawImage(c.cv, c.x, c.y, c.w, c.h, W * 0.1 - ((c0.x - c.x) * fw) / c.w, H - fh, fw, fh);
      GameArt[k] = o.toDataURL('image/png');
      ver[k] = (ver[k] || 0) + 1;
      try {
        im(k);
      } catch (e) {
        report(e);
      }
      tot++;
      return;
    }
    if (m[4]) {
      let ch = null;
      try {
        ch = JSON.parse(JSON.stringify(CH.get(m[4])));
      } catch (e) {
        report(e);
      }
      if (!ch) return;
      try {
        await G.preload(ch);
      } catch (e) {
        report(e);
      }
      const c = crop(G.snapshot(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.45 }));
      if (!c) return;
      GameArt[k] = pad(c, 320, 150 / 193).toDataURL('image/png');
      ver[k] = (ver[k] || 0) + 1;
      tot++;
      return;
    }
    if (m[5]) {
      let ch = null;
      try {
        ch = CH.npc(877, { hat: 0, gl: 0, hacc: 0, fh: 1, skin: 5, hb: 0, hc: 1 });
      } catch (e) {
        report(e);
      }
      if (!ch) return;
      ch.tcx = '#F7F5F0';
      ch.c3 = { top: 'sweater', wear: [{ id: 'chef_coat' }, { id: 'chef_hat' }] };
      try {
        await G.preload(ch);
      } catch (e) {
        report(e);
      }
      const c = crop(G.snapshot(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.25 }));
      if (!c) return;
      const o = document.createElement('canvas');
      o.width = 170;
      o.height = 187;
      const h = 187 * 1.3,
        w = (h * c.w) / c.h;
      o.getContext('2d').drawImage(c.cv, c.x, c.y, c.w, c.h, (170 - w) / 2, -187 * 0.08, w, h);
      GameArt[k] = o.toDataURL('image/png');
      ver[k] = (ver[k] || 0) + 1;
      tot++;
      return;
    }
    const seat = m[1] === 's',
      n = +m[2],
      col = m[3],
      ty = TYK[n];
    if (!ty) return;
    const ch = chOf(ty, col, seat && SEC[n] ? 1 : 0);
    if (!ch) return;
    try {
      await G.preload(ch);
    } catch (e) {
      report(e);
    }
    if (seat) {
      const sn = G.snapshot(ch, { w: 420, h: 420, anim: 'sit', t: 0.6, yaw: 0.75 }),
        c = crop(sn);
      if (!c) return;
      const chair = await ld(GameArt['df_chair_' + col] || GameArt.df_chair_n);
      const W = 200,
        H = 225,
        o = document.createElement('canvas');
      o.width = W;
      o.height = H;
      const x = o.getContext('2d');
      const fh = H * 0.95,
        fw = Math.min(W * 0.9, (fh * c.w) / c.h);
      if (chair) {
        const cw = W * 0.58,
          chh = (cw * chair.naturalHeight) / chair.naturalWidth;
        x.drawImage(chair, W * 0.03, H - chh, cw, chh);
      }
      x.drawImage(c.cv, c.x, c.y, c.w, c.h, W * 0.1, H - fh, fw, fh);
      GameArt[k] = o.toDataURL('image/png');
    } else {
      const sn = G.snapshot(ch, { w: 300, h: 420, anim: 'idle', t: 0.4, yaw: 0.35 }),
        c = crop(sn);
      if (!c) return;
      const H = 320,
        W = Math.round((H * c.w) / c.h) + 4,
        o = document.createElement('canvas');
      o.width = W;
      o.height = H;
      o.getContext('2d').drawImage(c.cv, c.x, c.y, c.w, c.h, 2, 0, W - 4, H);
      GameArt[k] = o.toDataURL('image/png');
    }
    ver[k] = (ver[k] || 0) + 1;
    tot++;
  }
  /* finished pictures stay on the phone for this app version, three days at most */
  const KC = () => (!window.caches ? Promise.reject(0) : caches.open('gn-dnpics')),
    KU = k => {
      const m = tsAt(k),
        who = m && (m[4] || m[11]);
      let h = 0;
      const t = who ? JSON.stringify(flCh(who)) : '';
      for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
      return new URL(
        'dnpic/' + (typeof GN_VER !== 'undefined' ? GN_VER : 0) + '/' + k + '-' + (h >>> 0),
        document.baseURI,
      ).href;
    },
    kGet = async k => {
      try {
        const r = await (await KC()).match(KU(k));
        if (!r) return false;
        const o = await r.json();
        if (!o || Date.now() - o.t > 2592e5) return false;
        for (const j in o.p) {
          GameArt[j] = o.p[j];
          ver[j] = (ver[j] || 0) + 1;
          try {
            im(j);
          } catch (e) {
            report(e);
          }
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
          if (!x.url.includes('/dnpic/' + (typeof GN_VER !== 'undefined' ? GN_VER : 0) + '/')) await c.delete(x);
        await c.put(
          u,
          new Response(JSON.stringify({ t: Date.now(), p }), { headers: { 'content-type': 'application/json' } }),
        );
      } catch (e) {
        report(e);
      }
    };
  async function pump() {
    if (busy || fail || !q.length) return;
    busy = true;
    try {
      while (q.length) {
        const k = q.shift();
        if (await kGet(k)) {
          await new Promise(r => setTimeout(r, 0));
          continue;
        }
        if (!G) G = window.Models3d ? await window.Models3d() : null;
        if (!G) {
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
        } catch (e) {
          console.warn('dnppl', k, e && e.message);
        }
        await new Promise(r => setTimeout(r, 60));
      }
    } catch (e) {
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
    flo2(F, t) {
      if (!F.who) return null;
      const who = F.who;
      this.want('dn_fw_' + who + '_0');
      const c = F.hand && F.hand.length,
        j = Math.floor(F.ph != null ? F.ph / (Math.PI / 2) : t / 125) % 4;
      const k = F.walk
        ? 'dn_f' + (c ? 'c' : 'w') + '_' + who + '_' + (((j % 4) + 4) % 4)
        : c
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
      q.push(k);
      setTimeout(pump, 0);
    },
    ver: k => ver[k] || 0,
    all() {
      for (const n of [4, 5, 6, 7, 8, 9]) for (const c of 'pgyb') this.want('dn_s' + n + c);
      for (const n of [10, 11, 12, 13]) for (const c of 'pgyb') this.want('dn_t' + n + c);
    },
    get busy() {
      return busy || q.length > 0;
    },
    get tot() {
      return tot;
    },
  };
})();

const im = k => {
  DNP.want(k);
  let i = IC[k];
  const v = DNP.ver(k);
  if (!i) {
    i = IC[k] = new Image();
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
      IC[k] = i._n;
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
const sprE = (c, k, ex, y, h, flip, part) => {
  /* inner edge at ex; part 'up' = above the table line, 'lo' = below it */ const i = im(k);
  if (!i.complete || !i.naturalWidth) {
    window.dinerPictureMissing = 1;
    return;
  }
  const w = (h * i.naturalWidth) / i.naturalHeight;
  const nw = i.naturalWidth,
    nh = i.naturalHeight;
  c.save();
  c.translate(ex, y);
  if (flip) c.scale(-1, 1);
  if (part === 'up') c.drawImage(i, 0, 0, nw, nh * 0.63, -w, -h, w, h * 0.63);
  else if (part) c.drawImage(i, 0, nh * 0.63, nw, nh * 0.37, -w, -h * 0.37, w, h * 0.37);
  else c.drawImage(i, -w, -h, w, h);
  c.restore();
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
const bestSeats = (cols, sc) => {
  let best = cols.slice(),
    bm = -1;
  const go = (rest, acc) => {
    if (!rest.length) {
      const m = acc.reduce((q, cl, k) => q + (sc[k] === cl ? 1 : 0), 0);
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
const tyOf = c => TY[c.ty || 0];
const act = (S, kind, base, x, y, col) => {
  if (S.ch && S.ch.k === kind) S.ch.n = Math.min(6, S.ch.n + 1);
  else S.ch = { k: kind, n: 1 };
  const pts = Math.round(base * S.ch.n * ((S.cfg && S.cfg.pay) || 1));
  S.score += pts;
  dnPop(
    S,
    '+' +
      pts +
      (S.ch.n > 1
        ? '  ' + { seat: 'SEAT', order: 'ORDER', serve: 'FOOD', check: 'CHECK', clear: 'DISHES' }[kind] + ' x' + S.ch.n
        : ''),
    x,
    y,
    col || '#FFD21F',
    S.ch.n > 2,
  );
  return pts;
};
const love = (S, c, d, x, y) => {
  c.p = Math.min(5, c.p + d);
  (S.hp = S.hp || []).push({ x, y, t: performance.now() });
};
window.dnPop = (S, s, x, y, col, big) => {
  (S.dp = S.dp || []).push({ s, x, y, col, big, t: performance.now() });
};
/* logical landscape space: LW x 100 */
const geo = S => {
  if (innerWidth > innerHeight) {
    const Wf = (100 * innerWidth) / innerHeight,
      W = Math.min(Wf, window.dinerHasRoomPicture && window.dinerHasRoomPicture(S) ? 192 : Wf);
    if (Wf < 176) return { rot: 0, full: 1, W: 176, ox: 0, k: Wf / 176 };
    return { rot: 0, full: 1, W, ox: (Wf - W) / 2, k: 1 };
  }
  return { rot: 1, W: S.H, ox: 0, k: 1 };
};
const toL = (S, p) => {
  const G = geo(S);
  return G.rot
    ? { x: p.y, y: 100 - p.x }
    : { x: (p.x / 100) * (G.W + 2 * G.ox) - G.ox, y: ((p.y / S.H) * 100) / (G.k || 1) };
};
D.how =
  'Turn your phone sideways. Seat each group, take their order to the ticket wheel, bring the food, collect the tip and clear the table. Do the same job back to back for chain bonuses. 2 minutes.';
D.rules = [
  'Most points wins',
  'Turn your phone sideways.',
  'Drag a group from the line onto a free table, or tap the group and then the table.',
  'When they wave, tap their table to take the order. Then tap the ticket wheel on the counter.',
  'When their dome is up on the counter, tap it, then tap their table.',
  'When they finish, tap the table for the tip, then again to clear the dishes.',
  'Chain: do the same job at table after table (order, order, order) and each one is worth more.',
  'Color match: every person who lands on a chair the color of their clothes pays a bonus. Keep the same color on a chair and it grows a x2, x3, x4 flag that pays more each time. While you drag a group over a table, slide your finger around it to turn them. If you tap instead, they pick the best chairs themselves. Chairs keep the color of whoever sat there last, so plan who goes where.',
  'Regulars are easy going. Teens in caps hate waiting in line and take ages to eat. Seniors are very patient, slow, and tip small. The business crowd is in a hurry and tips big.',
  'A walk-out costs you 50 and is a strike. Three strikes and the doors shut early.',
  'The stars under the chalkboard are your rating for the level. They light up as your score passes each goal.',
  'Tap the podium to chat up the line and win back hearts. Tap the coffee maker, then a table, to cheer a table up.',
  'Out of hearts and they walk out. That costs you 50.',
  'At closing time the doors shut. Finish the tables you still have.',
  'On my own: 5 restaurants with 10 levels each. Earn up to 3 stars a level. One star opens the next level.',
  'New things arrive as you go: dessert and big eaters order twice. A thief runs for the door after eating: tap them to make them pay double. Keep phone talkers away from bookworms. Serve the critic fast to clear a strike. Families need a high chair first: tap the high chair, then their table. Tap a spill to mop it.',
  'Every level adds to your tip jar. Spend it on upgrades on the level screen.',
  'Together: you both tap Together and serve the same diner at the same time. One score, and your own tips on the side. A dashed box in the other player’s color means they have that table.',
];
