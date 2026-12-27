/* Diner Dash landscape */
const dnF = (px, w) => `${w || 800} ${px}px Nunito,"Arial Rounded MT Bold",Arial,sans-serif`;
(() => {
  const D = ARC.diner;
  if (!D || !(window.GNART || {}).dn_flo0) return;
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
        GNART[k] = pad(c, H, ar || c.w / c.h, top, fh).toDataURL('image/png');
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
            cvs.push(
              snapO(ch, { w: 300, h: 420, anim: 'walk', t: j / 4, yaw: 1.2, over: kd === 'c' ? OV.carry : null }),
            );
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
          GNART['dn_chf_' + j] = o.toDataURL('image/png');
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
        const chair = await ld(GNART['df_chair_' + col] || GNART.df_chair_n),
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
        GNART[k] = o.toDataURL('image/png');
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
        GNART[k] = pad(c, 320, 150 / 193).toDataURL('image/png');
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
        GNART[k] = o.toDataURL('image/png');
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
        const chair = await ld(GNART['df_chair_' + col] || GNART.df_chair_n);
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
        GNART[k] = o.toDataURL('image/png');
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
        GNART[k] = o.toDataURL('image/png');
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
            GNART[j] = o.p[j];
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
          if (!G) G = window.GN3DM ? await window.GN3DM() : null;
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
                p[j] = GNART[j];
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
      if (!GNART[k]) return false;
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
        if (!GNART[k]) return 'dn_flo0';
        const i = im(k);
        return i.complete && i.naturalWidth ? k : 'dn_flo0';
      },
      chef() {
        this.want('dn_chef3');
        if (!GNART.dn_chef3) return 'dn_chef';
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
  window.__dnp = DNP;
  const im = k => {
    DNP.want(k);
    let i = IC[k];
    const v = DNP.ver(k);
    if (!i) {
      i = IC[k] = new Image();
      i._v = v;
      i.src = GNART[k] || '';
      return i;
    }
    if (i._v !== v) {
      if (!i._n || i._n._v !== v) {
        i._n = new Image();
        i._n._v = v;
        i._n.src = GNART[k] || '';
      }
      if (i._n.complete && i._n.naturalWidth) {
        IC[k] = i._n;
        return i._n;
      }
      window.__dnMiss = 1;
    }
    return i;
  };
  const spr = (c, k, x, y, w, a, flip) => {
    const i = im(k);
    if (!i.complete || !i.naturalWidth) {
      window.__dnMiss = 1;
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
      window.__dnMiss = 1;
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
          ? '  ' +
            { seat: 'SEAT', order: 'ORDER', serve: 'FOOD', check: 'CHECK', clear: 'DISHES' }[kind] +
            ' x' +
            S.ch.n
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
        W = Math.min(Wf, window.__dnHasBg && window.__dnHasBg(S) ? 192 : Wf);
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

  /* how many tables, where, how big, and which are 2-seaters */
  window.__dnR = n => (n >= 50 ? (n - 50) >> 1 : Math.floor(n / 10));
  window.__dnKk = n => (n >= 50 ? 10 + ((n - 50) & 1) : n % 10);
  window.__dnN = (r, k) => (k < 10 ? r * 10 + k : 50 + r * 2 + (k - 10));
  const dnTabN = n => {
    n = n >= 50 ? __dnR(n) * 10 + 9 : n;
    const r = Math.floor(n / 10),
      k = n % 10;
    if (r === 0) return k < 2 ? 4 : k < 4 ? 5 : k < 6 ? 6 : k < 8 ? 7 : 8;
    return k < 3 ? 6 : k < 6 ? 7 : 8;
  };
  const dnTS = (S, W) => {
    const n = (S.cfg && S.cfg.tables) || 6;
    if (n <= 6) return 1;
    const sp = (W - 17 - W * (S.cfg && S.cfg.ctr ? 0.42 : 0.375)) / 3;
    return Math.min(0.82, sp / 46);
  };
  const dnCap = (n, i) =>
    n === 5 ? (i === 4 ? 2 : 4) : n === 6 ? [4, 2, 4, 4, 2, 4][i] : n >= 7 ? [4, 2, 4, 2, 2, 4, 2, 4][i] : 4;
  const dnTabs = (S, W, cx, c4, ry) => {
    const n = (S.cfg && S.cfg.tables) || 6;
    if (n === 4)
      return [
        [c4[0], ry[0]],
        [c4[1], ry[0]],
        [c4[0], ry[1]],
        [c4[1], ry[1]],
      ];
    if (n <= 6)
      return [
        [cx[0], ry[0]],
        [cx[1], ry[0]],
        [cx[2], ry[0]],
        [cx[0], ry[1]],
        [cx[1], ry[1]],
        [cx[2], ry[1]],
      ].slice(0, n);
    const a = W * (S.cfg && S.cfg.ctr ? 0.42 : 0.375),
      b = W - 17,
      sp = (b - a) / 3,
      c = [a, a + sp, a + 2 * sp, b],
      o = [
        [c[0], ry[0]],
        [c[1], ry[0]],
        [c[2], ry[0]],
        [c[3], ry[0]],
        [c[0], ry[1]],
        [c[1], ry[1]],
        [c[2], ry[1]],
        [c[3], ry[1]],
      ].slice(0, n);
    if (S.cfg && S.cfg.ctr) dnCtrX(S, W).forEach(x => o.push([x, 50.5]));
    return o;
  };
  window.__dnBig = S => S.tab.filter(T => !T.ctr && (T.cap || 4) >= 3).length;
  window.__dnBigFull = S => {
    const n4 = __dnBig(S);
    return S.L.filter(g => g.n > 2).length >= Math.max(2, n4);
  };
  window.__dnSize = (S, cf) => {
    const r = S.rnd,
      tb = S.tab.filter(T => !T.ctr),
      n4 = __dnBig(S),
      n2 = tb.length - n4,
      hi = cf.maxN,
      lo = cf.minN;
    let pb = hi <= 2 ? 0 : Math.min(0.5, n2 ? (n4 / (n4 + n2)) * 0.85 : 0.5);
    if (__dnBigFull(S)) pb = 0;
    if (r() < pb) return 3 + Math.floor(r() * (hi - 2));
    return lo <= 1 && r() < 0.35 ? 1 : 2;
  };
  const dnFits = (S, T) => {
    const g = S.L[S.sel];
    return !g || g.n <= (T.cap || 4);
  };
  const dnTooBig = (S, T, i, x, y) => {
    T.no = performance.now();
    try {
      gnFx('thunk', { vol: 0.34, pitch: 0.75 });
      setTimeout(() => {
        try {
          gnFx('thunk', { vol: 0.3, pitch: 0.6 });
        } catch (e) {
          report(e);
        }
      }, 110);
    } catch (e) {
      report(e);
    }
    dnPop(S, T.ctr ? 'SINGLES ONLY' : (T.cap || 4) + ' SEATS', x, T.ctr ? y + 6 : y - 26 * (S._ts || 1), '#FF8A80');
  };
  const dnTabDraw = (c, S, T, i, x, y, t) => {
    const s = T.ctr ? S._cs || 1 : S._ts || 1;
    if (s === 1) return tableAt(c, S, T, i, x, y, t);
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.translate(-x, -y);
    tableAt(c, S, T, i, x, y, t);
    c.restore();
  };

  /* the counter. Two stools, one diner each, between the line and the tables. Only the last levels have it. */
  const dnCS = (S, W) => {
    const ts = dnTS(S, W),
      r = W * 0.42 - 17 * ts - 0.5;
    return Math.max(0.4, Math.min(1, (r - W * 0.2) / 29));
  };
  const dnCtrX = (S, W) => {
    const ts = dnTS(S, W),
      cs = dnCS(S, W),
      r = W * 0.42 - 17 * ts - 0.5,
      s2 = r - 7 * cs;
    return [s2 - 13 * cs, s2];
  };
  const dnStool = (c, S, T, i, x, y, t) => {
    const cu = T.c,
      n = cu ? cu.n : 0,
      ty = cu ? tyOf(cu) : null,
      mad = cu && cu.p < 2 && T.st !== 'eat';
    if (mad) x += Math.sin(t / 45) * 0.35;
    const first = S.tab[i - 1] && !S.tab[i - 1].ctr;
    if (T.st === 'free' && S.sel >= 0 && dnFits(S, T)) {
      c.strokeStyle = 'rgba(255,210,31,' + (0.65 + 0.35 * Math.sin(t / 150)) + ')';
      c.lineWidth = 1.1;
      c.setLineDash([3, 1.8]);
      c.beginPath();
      c.ellipse(x, y - 9, 8.5, 13, 0, 0, 7);
      c.stroke();
      c.setLineDash([]);
    }
    if (first) {
      /* the bar itself, drawn once under both stools */ const L = x - 7,
        R = x + 20;
      c.fillStyle = 'rgba(60,30,10,.22)';
      c.beginPath();
      c.ellipse(x + 6.5, y - 0.5, 15.5, 2.8, 0, 0, 7);
      c.fill();
      c.strokeStyle = OL;
      c.lineWidth = 0.35;
      c.fillStyle = '#F3E7D3';
      c.beginPath();
      c.roundRect(L, y - 19.4, R - L, 9, 2);
      c.fill();
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.fillRect(L + 1.5, y - 18.6, R - L - 3, 0.7);
      c.fillStyle = '#7A3E1F';
      c.beginPath();
      c.roundRect(L, y - 10.4, R - L, 7.6, [0, 0, 1.6, 1.6]);
      c.fill();
      c.stroke();
      c.fillStyle = '#E7B84B';
      c.fillRect(L + 0.3, y - 10.2, R - L - 0.6, 0.9);
      c.fillStyle = 'rgba(30,10,0,.25)';
      for (let k = L + 3.5; k < R - 1; k += 3.5) c.fillRect(k - 0.2, y - 8.6, 0.4, 5.2);
    }
    const sx = x - 2.6;
    if (n) sprE(c, 'dn_s' + ty.seat[(cu.sd || 0) % ty.seat.length] + (cu.cols[0] || 'p'), sx, y, 20, false);
    else {
      c.fillStyle = '#5A4A60';
      c.fillRect(sx - 0.4, y - 6.4, 0.8, 6);
      c.fillStyle = '#3A2E40';
      c.beginPath();
      c.ellipse(sx, y - 0.4, 2.6, 0.8, 0, 0, 7);
      c.fill();
      spr(c, 'df_chair_' + (T.sc[0] || 'n'), sx, y - 2.4, 7.8, 0, false);
    }
    const my = y - 14.6,
      px = x + 3.6;
    if (T.st === 'dirty') spr(c, 'dn_dirty', px, my + 1.6, 6);
    if (T.st === 'menu' && n) {
      c.save();
      c.translate(px, my);
      c.rotate(0.15);
      c.fillStyle = '#8A4B2A';
      c.strokeStyle = OL;
      c.lineWidth = 0.35;
      c.beginPath();
      c.roundRect(-2, -2.8, 4, 5.4, 0.6);
      c.fill();
      c.stroke();
      c.fillStyle = '#F4E3C1';
      c.fillRect(-1.2, -1.6, 2.4, 0.5);
      c.fillRect(-1.2, -0.4, 2.4, 0.45);
      c.restore();
    }
    if (T.st === 'check') {
      c.save();
      c.translate(px, my);
      c.rotate(-0.2);
      c.fillStyle = '#57B55C';
      c.strokeStyle = '#1F6B2B';
      c.lineWidth = 0.3;
      c.fillRect(-2.4, -1.1, 4.8, 2.2);
      c.strokeRect(-2.4, -1.1, 4.8, 2.2);
      c.fillStyle = '#BFE8C0';
      c.beginPath();
      c.arc(0, 0, 0.65, 0, 7);
      c.fill();
      c.restore();
    }
    if (T.st !== 'order' && T.st !== 'dirty' && T.st !== 'check' && !(T.st === 'menu' && n))
      numCard(c, px, my + 0.6, i + 1);
    if (mad) {
      const ax = x + 7,
        ay = y - 24;
      c.strokeStyle = '#E5322B';
      c.lineWidth = 0.9;
      c.lineCap = 'round';
      [
        [-1.6, -1.6],
        [1.6, -1.6],
        [-1.6, 1.6],
        [1.6, 1.6],
      ].forEach(([dx, dy]) => {
        c.beginPath();
        c.moveTo(ax + dx * 0.45, ay + dy * 0.45);
        c.quadraticCurveTo(ax + dx * 0.2, ay + dy * 1.1, ax + dx * 1.25, ay + dy * 1.1);
        c.stroke();
      });
    }
    if (cu) {
      c.fillStyle = 'rgba(255,255,255,.92)';
      c.strokeStyle = 'rgba(42,32,53,.5)';
      c.lineWidth = 0.25;
      c.beginPath();
      c.roundRect(x - 6.6, y - 3.2, 13.2, 3.5, 1.75);
      c.fill();
      c.stroke();
      hearts(c, x, y - 1.45, cu.p, 0.72);
      if (T.st === 'order') {
        c.save();
        c.translate(px, my + 1 - Math.abs(Math.sin(t / 160)) * 1.2);
        c.rotate(-0.18);
        c.fillStyle = '#FFE14A';
        c.strokeStyle = OL;
        c.lineWidth = 0.45;
        c.beginPath();
        c.roundRect(-4, -5, 8, 9, 0.8);
        c.fill();
        c.stroke();
        c.font = dnF(6, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = OL;
        c.fillText(String(i + 1), 0, -0.3);
        c.restore();
      } else if (T.st === 'kitchen0' || T.st === 'kitchen' || T.st === 'wait') {
        const tyy = my - 7.4;
        c.fillStyle = '#fff';
        c.strokeStyle = OL;
        c.lineWidth = 0.35;
        c.beginPath();
        c.roundRect(px - 3, tyy - 2.9, 6, 5.8, 0.8);
        c.fill();
        c.stroke();
        spr(c, 'dn_' + FOOD[cu.f], px, tyy, 4.8, 'c');
      }
    }
  };

  /* when each end-card star lands: the moment the counting score passes it */
  const dnStarAt = (S, k) => {
    const cf = S.cfg || {},
      th = [cf.goal, cf.g2, cf.expert][k],
      sc = S.score || 1;
    if (!th || sc <= 0) return 340 + k * 220;
    const f = Math.min(1, th / sc);
    return 250 + 650 * (1 - Math.cbrt(1 - f));
  };
  D.lay = function (S) {
    const G0 = geo(S),
      W = G0.W,
      BG = __dnHasBg(S),
      K0 = BG ? 33 : 30,
      d = K0 - 30,
      x0 = W * (BG ? 0.325 : 0.31),
      x1 = W * (BG ? 0.695 : 0.7),
      cx = [W * 0.405, W * 0.638, W * 0.871],
      ry = BG ? [66, 97] : [64, 96],
      lx = y => (BG ? W * (0.168 - (0.072 * (y - 33)) / 67) : W * 0.135);
    const c4 = [W * 0.47, W * 0.8];
    return {
      W,
      ox: G0.ox,
      BG,
      x0,
      x1,
      K: K0,
      A1: 41 + d,
      A2: BG ? 71 : 69.5,
      tab: dnTabs(S, W, cx, c4, ry),
      line: (BG ? [97, 44.5] : [96.5, 39]).reduce((a, b) =>
        Array.from({ length: 6 }, (_, k) => {
          const y = a + ((b - a) * k) / 5;
          return [lx(y) + (k % 2 ? 1 : -1) * (W > 180 ? 3.2 : 1.4), y];
        }),
      ),
      clip: [x0 + 7, 21 + d],
      tub: [W * 0.905, 39 + d],
      pass: [
        [x0 + (x1 - x0) * 0.36, 21 + d],
        [x0 + (x1 - x0) * 0.55, 21 + d],
        [x0 + (x1 - x0) * 0.74, 21 + d],
      ],
      home: [x0 + (S.cfg && S.cfg.ctr ? 26 : -5), 41 + d],
      chef: [(x0 + x1) / 2, 13],
      pod: [W * 0.255, 98],
    };
  };
  const near = (p, x, y, w, h) => Math.abs(p.x - x) < w && Math.abs(p.y - y) < h;
  const rotOf = (p, tx, ty, n) =>
      Math.floor(((Math.atan2(p.y - (ty - 12), p.x - tx) + Math.PI) / (2 * Math.PI)) * n) % n,
    rotCols = (cols, r) => cols.map((_, k) => cols[(k + r) % cols.length]);
  /*
   * walk like the real game (straight for the target) but go round tables: try the short ways first,
   * through the aisles and the gaps between tables
   */
  /* she works from behind a table, so the order, the food and the hearts on it stay in view */
  const behind = y => (y < 80 ? 15 : 12);
  const planPath = (S, L, F, tgt) => {
    const fx = F.x,
      fy = F.y * S.H,
      tx = tgt[0],
      R = L.tab
        .map(([x, y], k) =>
          S.tab[k] && S.tab[k].ctr
            ? [x - 8, y - 20, x + 8, y + 1]
            : [x - 19, Math.abs(tgt[0] - x) < 6 && tgt[1] === y - behind(y) ? y - behind(y) + 2 : y - 21, x + 19, y + 1],
        )
        .filter(r => !(fx > r[0] && fx < r[2] && fy > r[1] && fy < r[3]));
    const hit = (ax, ay, bx, by) => {
      const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 1.5);
      for (let k = 1; k < n; k++) {
        const px = ax + ((bx - ax) * k) / n,
          py = ay + ((by - ay) * k) / n;
        for (const r of R) if (px > r[0] && px < r[2] && py > r[1] && py < r[3]) return true;
      }
      return false;
    };
    const ok = P => {
        let x = fx,
          y = fy;
        for (const q of P) {
          if (hit(x, y, q[0], q[1])) return false;
          x = q[0];
          y = q[1];
        }
        return true;
      },
      len = P => {
        let x = fx,
          y = fy,
          d = 0;
        for (const q of P) {
          d += Math.hypot(q[0] - x, q[1] - y);
          x = q[0];
          y = q[1];
        }
        return d;
      };
    const A = [L.A1, L.A2, 98.5],
      cx = [...new Set(L.tab.filter((q, k) => !(S.tab[k] && S.tab[k].ctr)).map(q => q[0]))],
      G = [cx[0] - 25].concat(cx.slice(1).map((v, k) => (v + cx[k]) / 2)),
      C = [[tgt]];
    A.forEach(a => {
      C.push([[tx, a], tgt]);
      C.push([[fx, a], [tx, a], tgt]);
    });
    G.forEach(g =>
      A.forEach(ya =>
        A.forEach(yb => {
          if (ya === yb) return;
          C.push([[g, ya], [g, yb], [tx, yb], tgt]);
          C.push([[fx, ya], [g, ya], [g, yb], [tx, yb], tgt]);
        }),
      ),
    );
    const V = C.filter(ok).sort((a, b) => len(a) - len(b));
    return (V[0] || C[0]).map(q => q.slice());
  };
  const seatAt = (S, i, x, y, pick) => {
    {
      const Lw = D.lay(S),
        dg =
          S._drop && performance.now() - S._drop.t < 400
            ? [S._drop.x, S._drop.y]
            : Lw.line[Math.max(0, Math.min(S.sel, 5))] || [x, y];
      S.tab[i].wi = { x: dg[0], y: dg[1], t: performance.now() };
    }
    const T = S.tab[i],
      c = S.L.splice(S.sel, 1)[0],
      ty = tyOf(c);
    S.sel = -1;
    S.drag = null;
    T.c = c;
    T.st = 'menu';
    T.t = ty.menu + S.rnd() * 1.2;
    love(S, c, 0.6 + (window.__dnHost ? __dnHost(S) : 0), x, y - 22);
    act(S, 'seat', 10, x, y - 30);
    const [arr, m] = pick
      ? [pick, pick.reduce((q, cl, k) => q + (T.sc[k] === cl ? 1 : 0), 0)]
      : bestSeats(c.cols, T.sc);
    c.cols = arr;
    T.cm = T.cm || [1, 1, 1, 1];
    let cs = 0;
    for (let k = 0; k < 4; k++) {
      if (k < arr.length && T.sc[k] === arr[k]) {
        T.cm[k] = Math.min(4, (T.cm[k] || 1) + 1);
        cs += T.cm[k] - 1;
      } else T.cm[k] = 1;
    }
    if (m > 0) {
      const b = Math.round(25 * cs * (m === c.n ? 2 : 1) * ((S.cfg && S.cfg.pay) || 1));
      S.score += b;
      dnPop(S, 'COLOR MATCH +' + b, x, y - 38, '#7CFF8A', m === c.n);
      love(S, c, 0.4 * m, x + 4, y - 24);
    }
    arr.forEach((cl, k) => (T.sc[k] = cl));
    try {
      gnFx('pop');
    } catch (e) {
      report(e);
    }
  };
  const heart = (c, hx, hy, on, s) => {
    c.fillStyle = on ? '#F0303C' : '#fff';
    c.strokeStyle = OL;
    c.lineWidth = 0.3;
    c.beginPath();
    c.moveTo(hx, hy + 1.2 * s);
    c.bezierCurveTo(hx - 1.9 * s, hy - 0.1 * s, hx - 1.5 * s, hy - 1.5 * s, hx, hy - 0.55 * s);
    c.bezierCurveTo(hx + 1.5 * s, hy - 1.5 * s, hx + 1.9 * s, hy - 0.1 * s, hx, hy + 1.2 * s);
    c.fill();
    c.stroke();
  };

  /* tiny bitmap cache for things drawn many times a frame that look the same each time (hearts rows, table numbers) */
  const __bmC = new Map();
  try {
    document.fonts &&
      document.fonts.addEventListener &&
      document.fonts.addEventListener('loadingdone', () => __bmC.clear());
  } catch (e) {
    report(e);
  }
  const bmDraw = (c, key, ox, oy, w, h, x, y, draw) => {
    const m = c.getTransform(),
      q = Math.max(1, Math.round(Math.hypot(m.a, m.b) * 2) / 2),
      k = key + '@' + q;
    let e = __bmC.get(k);
    if (!e) {
      e = document.createElement('canvas');
      e.width = Math.ceil(w * q) + 2;
      e.height = Math.ceil(h * q) + 2;
      const g = e.getContext('2d');
      g.setTransform(q, 0, 0, q, 1, 1);
      g.translate(-ox, -oy);
      draw(g);
      if (__bmC.size > 90) __bmC.delete(__bmC.keys().next().value);
      __bmC.set(k, e);
    }
    c.drawImage(e, x + ox - 1 / q, y + oy - 1 / q, e.width / q, e.height / q);
  };
  const hearts = (c, x, y, p, s) => {
    s = s || 1;
    let n = 0;
    for (let k = 0; k < 5; k++) if (p > k + 0.05) n++;
    bmDraw(c, 'h' + n + '_' + s, -7.8 * s - 0.4, -1.8 * s - 0.4, 15.6 * s + 0.8, 3.3 * s + 0.8, x, y, g => {
      for (let k = 0; k < 5; k++) heart(g, (k - 2) * 2.7 * s, 0, k < n, s);
    });
  };
  const numCard = (c, x, y, n) =>
    bmDraw(c, 'n' + n, -4.2, -13, 8.4, 14.5, x, y, g => {
      g.scale(1.55, 1.55);
      numCard0(g, 0, 0, n);
    });
  const numCard0 = (c, x, y, n) => {
    c.strokeStyle = '#8E99A3';
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y - 3.4);
    c.stroke();
    c.fillStyle = '#C9D2D9';
    c.strokeStyle = OL;
    c.lineWidth = 0.3;
    c.beginPath();
    c.ellipse(x, y, 1.7, 0.6, 0, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = '#fff';
    c.beginPath();
    c.roundRect(x - 2, y - 7.6, 4, 4.4, 0.5);
    c.fill();
    c.stroke();
    c.font = dnF(3.1, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = OL;
    c.fillText(String(n), x, y - 5.3);
  };
  const room = (c, S, L, t) => {
    const W = L.W,
      K = L.K,
      x0 = L.x0,
      x1 = L.x1;
    const TH = __dnTH(S),
      BG = __dnBg(c, S, L, W, K, t);
    if (!BG) {
      {
        const paint = c => {
          c.fillStyle = TH.floor || '#EBCB8E';
          c.fillRect(0, 0, W, 100);
          c.strokeStyle = TH.plank || 'rgba(150,100,40,.28)';
          c.lineWidth = 0.3;
          if (TH.pat) __dnPat(c, TH, W, K);
          else
            for (let y = K - 12, r = 0; y < 100; y += 5.2, r++) {
              c.beginPath();
              c.moveTo(0, y);
              c.lineTo(W, y);
              c.stroke();
              for (let x = (r % 3) * 11 - 8; x < W; x += 33) {
                c.beginPath();
                c.moveTo(x, y);
                c.lineTo(x, y + 5.2);
                c.stroke();
              }
            }
          /* back wall */
          c.fillStyle = TH.wall || '#F6EEDC';
          c.fillRect(0, 0, W, K - 12);
          c.fillStyle = TH.stripe || '#D7262E';
          c.fillRect(0, K - 15.5, W, 2.2);
          c.fillStyle = '#8E1219';
          c.fillRect(0, K - 13.3, W, 1.3);
          c.fillStyle = TH.tint || 'rgba(215,38,46,.10)';
          for (let x = 0; x < W; x += 6) c.fillRect(x, 0, 3, K - 15.5);
          /* door */
          {
            const dx = W * 0.135;
            c.fillStyle = '#7A1218';
            c.strokeStyle = OL;
            c.lineWidth = 0.4;
            c.beginPath();
            c.roundRect(dx - 10, 1.5, 20, K - 13.5, [4, 4, 0, 0]);
            c.fill();
            c.stroke();
            c.fillStyle = '#C8202B';
            c.fillRect(dx - 8.5, 3, 8, K - 15);
            c.fillRect(dx + 0.5, 3, 8, K - 15);
            c.fillStyle = '#BFE6F5';
            c.beginPath();
            c.roundRect(dx - 7.3, 4.2, 5.6, 6.5, 1);
            c.fill();
            c.beginPath();
            c.roundRect(dx + 1.7, 4.2, 5.6, 6.5, 1);
            c.fill();
            c.fillStyle = '#F2C94C';
            c.fillRect(dx - 1.6, 10.5, 0.8, 2.4);
            c.fillRect(dx + 0.8, 10.5, 0.8, 2.4);
          }
          /* floor light */
          {
            let g = c.createLinearGradient(0, K - 12, 0, K + 4);
            g.addColorStop(0, 'rgba(60,25,20,.26)');
            g.addColorStop(1, 'rgba(60,25,20,0)');
            c.fillStyle = g;
            c.fillRect(0, K - 12, W, 16);
            g = c.createRadialGradient(W / 2, (K + 100) / 2, 8, W / 2, (K + 100) / 2, W * 0.55);
            g.addColorStop(0, 'rgba(255,255,255,.26)');
            g.addColorStop(0.6, 'rgba(255,255,255,0)');
            g.addColorStop(1, 'rgba(60,25,20,.13)');
            c.fillStyle = g;
            c.fillRect(0, K - 12, W, 112 - K);
          }
          /* red carpet */
          {
            const dx = W * 0.135;
            c.fillStyle = '#E2B84E';
            c.fillRect(dx - 13, K - 12, 26, 100);
            c.fillStyle = TH.carpet || '#C61F2A';
            c.fillRect(dx - 12, K - 12, 24, 100);
            c.fillStyle = 'rgba(0,0,0,.10)';
            for (let y = K - 12; y < 100; y += 8) c.fillRect(dx - 12, y, 24, 4);
          }
          c.save();
          window.__dcM = 'st';
          try {
            __dnDecor(c, S, L, W, K, 0);
          } finally {
            window.__dcM = 0;
            c.restore();
          }
        };
        const tr = c.getTransform(),
          sc = Math.min(24, Math.hypot(tr.a, tr.b)),
          cw = c.canvas.width,
          chh = c.canvas.height,
          key = [
            W,
            K,
            (S.cfg && S.cfg.r) || 0,
            S.sty || '',
            sc.toFixed(3),
            cw,
            chh,
            tr.e.toFixed(1),
            tr.f.toFixed(1),
          ].join();
        const SM = window.__dnSM || (window.__dnSM = new Map());
        window.__dnSt = SM.get(key);
        if (!window.__dnSt) {
          let vh = 100;
          try {
            const iv = tr.inverse();
            vh = 0;
            for (const [px, py] of [
              [0, 0],
              [cw, 0],
              [0, chh],
              [cw, chh],
            ]) {
              const q = iv.transformPoint({ x: px, y: py });
              vh = Math.max(vh, q.y);
            }
            vh = Math.max(10, Math.min(100, Math.ceil(vh + 1)));
          } catch (_) {
            vh = 100;
          }
          const o = document.createElement('canvas');
          o.width = Math.ceil(W * sc);
          o.height = Math.ceil(vh * sc);
          const oc = o.getContext('2d');
          oc.scale(o.width / W, o.height / vh);
          paint(oc);
          window.__dnSt = { key, o, vh };
          if (SM.size >= 4) SM.delete(SM.keys().next().value);
          SM.set(key, __dnSt);
        }
        c.drawImage(__dnSt.o, 0, 0, W, __dnSt.vh);
      }
      window.__dcM = 'live';
      try {
        __dnDecor(c, S, L, W, K, t);
      } finally {
        window.__dcM = 0;
      }
      spr(c, 'df_jukebox', W * 0.265, K - 9, 11);
      /* kitchen pass-through window */
      c.fillStyle = '#6B7680';
      c.strokeStyle = OL;
      c.lineWidth = 0.4;
      c.beginPath();
      c.roundRect(x0 + 2, 1.5, x1 - x0 - 4, K - 14, 1.5);
      c.fill();
      c.stroke();
      c.fillStyle = '#B8C2CA';
      c.fillRect(x0 + 3, 2.5, x1 - x0 - 6, K - 16);
      spr(c, 'df_oven', x0 + 12, K - 12.2, 9);
      spr(c, 'df_griddle', x0 + 25, K - 12.4, 11);
      spr(c, 'df_fryer', x1 - 24, K - 12.2, 8);
      spr(c, 'df_fridge', x1 - 10, K - 12.2, 8);
      {
        const cx = L.chef[0] + Math.sin(t / 1100) * 8,
          ci = im(DNP.chef2(t) || DNP.chef());
        if (ci.complete && ci.naturalWidth) {
          const w = 19,
            h = (w * ci.naturalHeight) / ci.naturalWidth,
            vh = h * 0.6;
          c.save();
          c.beginPath();
          c.rect(cx - w / 2, K - 12.5 - vh, w, vh);
          c.clip();
          c.drawImage(ci, cx - w / 2, K - 12.5 - vh * (DNP.chef2(t) ? 1.22 : 1) + Math.sin(t / 300) * 0.25, w, h);
          c.restore();
        }
      }
      /* counter */
      c.fillStyle = 'rgba(60,30,0,.22)';
      c.fillRect(x0 - 1, K + 0.3, x1 - x0 + 3, 2);
      c.fillStyle = TH.cf || '#B51C24';
      c.strokeStyle = OL;
      c.lineWidth = 0.45;
      c.beginPath();
      c.roundRect(x0, K - 8.5, x1 - x0, 8.7, [0, 0, 1.5, 1.5]);
      c.fill();
      c.stroke();
      c.fillStyle = TH.cs || '#E0343C';
      for (let x = x0 + 1.6; x < x1 - 2; x += 4.2) c.fillRect(x, K - 7.4, 2.6, 6.6);
      c.fillStyle = '#FBF4E4';
      c.beginPath();
      c.roundRect(x0 - 1.5, K - 14.5, x1 - x0 + 3, 6.4, 1.4);
      c.fill();
      c.stroke();
      c.fillStyle = '#DCCFB2';
      c.fillRect(x0 - 1, K - 9.5, x1 - x0 + 2, 1);
    }
    if (!(S.drinkCd > 0) && !S.flo.drink) {
      c.fillStyle = 'rgba(255,210,31,' + (0.45 + 0.3 * Math.sin(t / 200)) + ')';
      c.beginPath();
      c.ellipse(x1 - 6, K - 15, 5.6, 6.4, 0, 0, 7);
      c.fill();
    }
    spr(c, 'df_coffee', x1 - 6.5, K - 10.6, 8.4);
    /* ticket wheel */
    {
      const wx = L.clip[0],
        wy = L.clip[1] - 6,
        n = (S.flo.order || []).length;
      c.strokeStyle = '#8E99A3';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(wx, wy + 6);
      c.lineTo(wx, wy - 4);
      c.stroke();
      c.fillStyle = '#C9D2D9';
      c.strokeStyle = OL;
      c.lineWidth = 0.3;
      c.beginPath();
      c.ellipse(wx, wy + 6, 2.6, 0.8, 0, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#3FB86A';
      c.beginPath();
      c.ellipse(wx, wy - 4, 6, 2.3, 0, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#2A8C4C';
      c.beginPath();
      c.ellipse(wx, wy - 4, 3, 1.1, 0, 0, 7);
      c.fill();
      const tk = S.kit.length;
      for (let k = 0; k < Math.min(4, tk); k++) {
        const a = k * 1.4 + 0.5,
          tx = wx + Math.cos(a) * 5,
          ty = wy - 3.4 + Math.sin(a) * 1.7;
        c.fillStyle = '#fff';
        c.strokeStyle = OL;
        c.lineWidth = 0.25;
        c.fillRect(tx - 1, ty, 2, 3.2);
        c.strokeRect(tx - 1, ty, 2, 3.2);
      }
      if (n) {
        c.fillStyle = '#FFD21F';
        c.beginPath();
        c.arc(wx + 6, wy - 8, 2, 0, 7);
        c.fill();
        c.stroke();
        c.font = dnF(2.6, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = OL;
        c.fillText(String(n), wx + 6, wy - 7.9);
      }
    }
    /* domes with table flags */
    S.pass.forEach((o, j) => {
      if (!o) return;
      const [x, y] = L.pass[j];
      spr(c, 'dn_dome', x, y, 8.4);
      c.strokeStyle = '#8E99A3';
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(x, y - 6);
      c.lineTo(x, y - 11);
      c.stroke();
      c.fillStyle = '#fff';
      c.strokeStyle = OL;
      c.lineWidth = 0.3;
      c.beginPath();
      c.roundRect(x - 0.2, y - 14.6, 4.6, 4.2, 0.4);
      c.fill();
      c.stroke();
      c.font = dnF(3.2, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = OL;
      c.fillText(String(o.i + 1), x + 2.1, y - 12.4);
    });
    /* bus cart */
    {
      const [bx, by] = L.tub;
      c.strokeStyle = OL;
      c.lineWidth = 0.4;
      c.fillStyle = '#55606A';
      c.fillRect(bx - 6.6, by - 5, 1, 5);
      c.fillRect(bx + 5.6, by - 5, 1, 5);
      c.fillStyle = '#2B2F36';
      c.beginPath();
      c.arc(bx - 6, by + 0.4, 1.3, 0, 7);
      c.arc(bx + 6, by + 0.4, 1.3, 0, 7);
      c.fill();
      c.fillStyle = '#8FA89A';
      c.beginPath();
      c.moveTo(bx - 9, by - 13);
      c.lineTo(bx + 9, by - 13);
      c.lineTo(bx + 7.4, by - 4.6);
      c.lineTo(bx - 7.4, by - 4.6);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#A9C0B3';
      c.beginPath();
      c.roundRect(bx - 9.6, by - 14.4, 19.2, 2.4, 1);
      c.fill();
      c.stroke();
      c.fillStyle = 'rgba(0,0,0,.18)';
      c.fillRect(bx - 3, by - 10.4, 6, 1.4);
    }
    /* podium */
    if (!(S.podCd > 0) && S.L.length) {
      c.fillStyle = 'rgba(255,210,31,' + (0.45 + 0.3 * Math.sin(t / 200)) + ')';
      c.beginPath();
      c.ellipse(L.pod[0], L.pod[1] - 6, 7.5, 8, 0, 0, 7);
      c.fill();
    }
    spr(
      c,
      (window.GNART || {}).dn_pod2 ? 'dn_pod2' : 'dn_podium',
      L.pod[0],
      L.pod[1],
      (window.GNART || {}).dn_pod2 ? 11 : 10,
    );
  };
  const SEAT = [
    [-1, 0],
    [1, 0],
    [-1, -10],
    [1, -10],
  ];
  const tableAt = (c, S, T, i, x, y, t) => {
    const cu = T.c;
    /* walk in to the table */ if (cu && !T.ctr) {
      if (T._wid !== cu.id) {
        T._wid = cu.id;
        T._wt = S.t > 1 && T.st === 'menu' ? performance.now() : 0;
      }
      const wu = T._wt ? (performance.now() - T._wt) / 700 : 1;
      if (wu < 1) {
        const ty = tyOf(cu),
          fr = Math.floor(performance.now() / 110) % 4,
          ks = [];
        for (let k = 0; k < cu.n; k++) {
          const kk = DNP.mv('dn_w' + ty.stand + (cu.cols[k] || 'p') + fr);
          if (!kk) {
            ks.length = 0;
            break;
          }
          ks.push(kk);
        }
        if (ks.length) {
          tableAt0(c, S, Object.assign({}, T, { c: null, st: 'free' }), i, x, y, t);
          ks.forEach((kk, k) => {
            const sx = SEAT[k][0],
              tx = x + sx * (k > 1 ? 2.4 : 2.8) + (sx > 0 ? 6 : -6),
              ty2 = k > 1 ? y - 9 : y,
              fx = x - 34 - k * 4.4,
              e = wu * wu * (3 - 2 * wu);
            spr(c, kk, fx + (tx - fx) * e, ty2 - Math.abs(Math.sin(wu * Math.PI * 3)) * 0.6, 6.6, 0, false);
          });
          return;
        }
      }
    }
    if (
      !T.ctr &&
      S.t > 3 &&
      !(cu && cu.p < 2 && T.st !== 'eat') &&
      T.st !== 'order' &&
      !(T.st === 'free' && S.sel >= 0)
    ) {
      let hn = 0;
      if (cu) for (let k = 0; k < 5; k++) if (cu.p > k + 0.05) hn++;
      const key =
        'T' +
        i +
        T.st +
        (T.cap || 4) +
        T.sc.join(',') +
        (cu ? '|' + cu.id + '.' + hn + '.' + (cu.f || 0) + '.' + cu.n : '') +
        '|' +
        ((S.cfg && S.cfg.r) || 0) +
        '|' +
        DNP.tot +
        (T.st === 'eat' ? '|e' + (Math.floor(performance.now() / 420) % 2) : '');
      let bad = 0;
      bmDraw(c, key, -27, -37, 54, 46, x, y, g => {
        window.__dnMiss = 0;
        tableAt0(g, S, T, i, 0, 0, t);
        bad = window.__dnMiss;
      });
      if (bad) for (const k of [...__bmC.keys()]) if (k.startsWith(key + '@')) __bmC.delete(k);
      return;
    }
    return tableAt0(c, S, T, i, x, y, t);
  };
  const tableAt0 = (c, S, T, i, x, y, t) => {
    if (T.ctr) return dnStool(c, S, T, i, x, y, t);
    const cu = T.c,
      n = cu ? cu.n : 0,
      ty = cu ? tyOf(cu) : null,
      ids = cu
        ? [0, 1, 2, 3].map(k => {
            const b = ty.seat[(k + (cu.sd || 0)) % ty.seat.length] + (cu.cols[k] || 'p'),
              pk = T.st === 'menu' ? 'r' : T.st === 'eat' && Math.floor(performance.now() / 420 + k) % 2 ? 'e' : null;
            return pk && DNP.mv('dn_' + pk + b) ? pk + b : 's' + b;
          })
        : [],
      mad = cu && cu.p < 2 && T.st !== 'eat';
    if (mad) x += Math.sin(t / 45) * 0.35;
    c.fillStyle = 'rgba(90,50,10,.20)';
    c.beginPath();
    c.ellipse(x, y - 0.5, 20, 3.2, 0, 0, 7);
    c.fill();
    if (T.st === 'free' && S.sel >= 0 && dnFits(S, T)) {
      c.strokeStyle = 'rgba(255,210,31,' + (0.65 + 0.35 * Math.sin(t / 150)) + ')';
      c.lineWidth = 1.1;
      c.setLineDash([3, 1.8]);
      c.beginPath();
      c.ellipse(x, y - 9, 21, 14, 0, 0, 7);
      c.stroke();
      c.setLineDash([]);
    }
    /* one solid shared table, like the real game: legs go under it, plates and cups sit on it */
    const seat = (k, part) => {
      if (k >= (T.cap || 4)) return;
      const sx = SEAT[k][0],
        rear = k > 1;
      if (k < n) sprE(c, 'dn_' + ids[k], x + sx * (rear ? 2.4 : 2.8), rear ? y - 9 : y, rear ? 18.5 : 20, sx > 0, part);
      else if (part !== 'up')
        spr(
          c,
          'df_chair_' + (T.sc[k] || 'n'),
          x + sx * (rear ? 15.2 : 16.4),
          rear ? y - 9.4 : y + 0.4,
          rear ? 9.4 : 10.4,
          0,
          sx > 0,
        );
    };
    seat(2, 'lo');
    seat(3, 'lo');
    c.strokeStyle = OL;
    c.lineWidth = 0.35;
    c.fillStyle = __dnLook(S).tt;
    c.beginPath();
    c.roundRect(x - 12.5, y - 19.4, 25, 14.6, 2);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.2)';
    c.fillRect(x - 11, y - 18.5, 22, 0.7);
    c.fillStyle = 'rgba(120,70,20,.18)';
    c.fillRect(x - 11.5, y - 12.9, 23, 0.4);
    seat(2, 'up');
    seat(3, 'up');
    seat(0);
    seat(1);
    c.fillStyle = __dnLook(S).tf;
    c.beginPath();
    c.roundRect(x - 12.5, y - 5.6, 25, 5, [0, 0, 1.6, 1.6]);
    c.fill();
    c.stroke();
    c.fillStyle = '#A8652B';
    c.fillRect(x - 12.3, y - 5.4, 24.6, 1);
    c.fillStyle = 'rgba(60,30,5,.16)';
    for (let k = -2; k <= 2; k++) c.fillRect(x + k * 4.6 - 0.2, y - 4.2, 0.4, 3.2);
    __dnCloth(c, S, x, y);
    const my = y - 12.4;
    if (T.st === 'dirty') {
      spr(c, 'dn_dirty', x - 5.4, my + 2.4, 6.6);
      spr(c, 'dn_dirty', x + 5.4, my + 2.4, 6.6);
    }
    if (T.st === 'menu' && n) {
      const up = ids[0] && ids[0][0] === 'r';
      [-5.6, 5.6].slice(0, Math.min(2, n)).forEach((dx, k) => {
        c.save();
        c.translate(x + dx * (up ? 0.95 : 1), my - 0.2 - (up ? 6.2 : 0));
        c.rotate(up ? (k ? 0.08 : -0.08) : k ? 0.2 : -0.2);
        if (up) c.scale(1.25, 1.25);
        c.fillStyle = '#8A4B2A';
        c.strokeStyle = OL;
        c.lineWidth = 0.35;
        c.beginPath();
        c.roundRect(-2, -2.8, 4, 5.4, 0.6);
        c.fill();
        c.stroke();
        c.fillStyle = '#F4E3C1';
        c.fillRect(-1.2, -1.6, 2.4, 0.5);
        c.fillRect(-1.2, -0.4, 2.4, 0.45);
        c.restore();
      });
    }
    if (T.st === 'check') {
      [
        [-5.4, 0.2],
        [5, -0.2],
        [-4.2, -1.2],
      ].forEach(([dx, dy], k) => {
        c.save();
        c.translate(x + dx, my + dy);
        c.rotate(-0.25 + k * 0.3);
        c.fillStyle = '#57B55C';
        c.strokeStyle = '#1F6B2B';
        c.lineWidth = 0.3;
        c.fillRect(-2.4, -1.1, 4.8, 2.2);
        c.strokeRect(-2.4, -1.1, 4.8, 2.2);
        c.fillStyle = '#BFE8C0';
        c.beginPath();
        c.arc(0, 0, 0.65, 0, 7);
        c.fill();
        c.restore();
      });
    }
    if (T.st !== 'order') numCard(c, x, my + 1.2, i + 1);
    if (mad) {
      const ax = x + 13,
        ay = y - 24 - (n > 2 ? 7 : 0);
      c.strokeStyle = '#E5322B';
      c.lineWidth = 0.9;
      c.lineCap = 'round';
      [
        [-1.6, -1.6],
        [1.6, -1.6],
        [-1.6, 1.6],
        [1.6, 1.6],
      ].forEach(([dx, dy]) => {
        c.beginPath();
        c.moveTo(ax + dx * 0.45, ay + dy * 0.45);
        c.quadraticCurveTo(ax + dx * 0.2, ay + dy * 1.1, ax + dx * 1.25, ay + dy * 1.1);
        c.stroke();
      });
    }
    if (cu) {
      c.fillStyle = 'rgba(255,255,255,.92)';
      c.strokeStyle = 'rgba(42,32,53,.5)';
      c.lineWidth = 0.25;
      c.beginPath();
      c.roundRect(x - 7.4, y - 4.5, 14.8, 3.7, 1.85);
      c.fill();
      c.stroke();
      hearts(c, x, y - 2.6, cu.p, 0.84);
      if (T.st === 'order') {
        c.save();
        c.translate(x, my - 2 - Math.abs(Math.sin(t / 160)) * 1.6);
        c.rotate(-0.18);
        c.fillStyle = '#FFE14A';
        c.strokeStyle = OL;
        c.lineWidth = 0.45;
        c.beginPath();
        c.roundRect(-4, -5, 8, 9, 0.8);
        c.fill();
        c.stroke();
        c.font = dnF(6, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = OL;
        c.fillText(String(i + 1), 0, -0.3);
        c.restore();
      } else if (T.st === 'kitchen0' || T.st === 'kitchen' || T.st === 'wait') {
        /* what they ordered: a little ticket beside the number stand, on the table */ const tx = x + 4.6,
          tyy = my - 1.6;
        c.fillStyle = '#fff';
        c.strokeStyle = OL;
        c.lineWidth = 0.35;
        c.beginPath();
        c.roundRect(tx - 3, tyy - 2.9, 6, 5.8, 0.8);
        c.fill();
        c.stroke();
        spr(c, 'dn_' + FOOD[cu.f], tx, tyy, 4.8, 'c');
      }
    }
  };
  D.draw = function (c, S, t) {
    const G = geo(S),
      L = this.lay(S),
      W = L.W,
      F = S.flo;
    S._ts = dnTS(S, W);
    S._cs = dnCS(S, W);
    c.save();
    __dnFit(c, G);
    if (G.k && G.k < 1) c.scale(G.k, G.k);
    if (G.rot) {
      c.translate(100, 0);
      c.rotate(Math.PI / 2);
    } else if (G.ox) {
      c.fillStyle = '#1B1420';
      c.fillRect(0, 0, G.W + 2 * G.ox, 100);
      c.translate(G.ox, 0);
    }
    if (G.k && G.k < 1) {
      const ex = 100 / G.k - 100;
      c.save();
      c.beginPath();
      c.rect(-5, 100, W + 10, ex + 1);
      c.clip();
      c.translate(0, ex);
      room(c, S, Object.assign({}, L, { pod: [-99, 0] }), t);
      c.restore();
      S.exH = ex;
    } else S.exH = 0;
    room(c, S, L, t);
    __dnFloor(c, S, L, t);
    __dnGlow(c, S, L, t);
    const items = [];
    items.push([0, () => __dnSigns(c, S, L, t)]);
    S.tab.forEach((T, i) => {
      const [x, y] = L.tab[i];
      items.push([
        y,
        () =>
          window.__dnWalk
            ? __dnWalk(c, S, T, i, x, y, t, T2 => dnTabDraw(c, S, T2, i, x, y, t))
            : dnTabDraw(c, S, T, i, x, y, t),
      ]);
    });
    S.L.slice(0, 6).forEach((cu, i) => {
      let [x, y] = L.line[i];
      {
        const bk = S._back;
        if (bk && bk.id === cu.id) {
          const e = Math.min(1, (performance.now() - bk.t) / 240),
            q = 1 - Math.pow(1 - e, 3);
          x = bk.x + (x - bk.x) * q;
          y = bk.y + (y - bk.y) * q;
          if (e >= 1) S._back = null;
        }
      }
      const ty = tyOf(cu),
        mad = cu.p < 2,
        jx = mad ? Math.sin(t / 45 + i) * 0.35 : 0;
      items.push([
        y,
        () => {
          c.fillStyle = 'rgba(60,10,15,.28)';
          c.beginPath();
          c.ellipse(x, y - 0.4, 10.5, 2.3, 0, 0, 7);
          c.fill();
          if (S.sel === i) {
            c.strokeStyle = '#FFD21F';
            c.lineWidth = 1.2;
            c.beginPath();
            c.ellipse(x, y - 0.4, 12, 3, 0, 0, 7);
            c.stroke();
          }
          const dg = S.drag && S.drag.moved && S.drag.i === i;
          if (dg) c.globalAlpha = 0.3;
          for (let k = cu.n - 1; k >= 0; k--)
            spr(
              c,
              'dn_t' + ty.stand + cu.cols[k],
              x + jx + (k - (cu.n - 1) / 2) * 4.4,
              y - (k % 2) * 1.1,
              6.6,
              0,
              k % 2 === 1,
            );
          c.fillStyle = 'rgba(255,255,255,.9)';
          c.strokeStyle = 'rgba(42,32,53,.55)';
          c.lineWidth = 0.25;
          c.beginPath();
          c.roundRect(x - 7.6, y - 24.6, 15.2, 4.3, 2.15);
          c.fill();
          c.stroke();
          hearts(c, x, y - 22.45, cu.p, 0.88);
          c.globalAlpha = 1;
        },
      ]);
      if (S.drag && S.drag.moved && S.drag.i === i)
        items.push([
          999,
          () => {
            const dx = S.drag.px,
              dy = S.drag.py + 6;
            let over = false;
            L.tab.forEach(([tx, tyy], k) => {
              const ts = S._ts || 1;
              {
                const T0 = S.tab[k],
                  kk = T0.ctr ? S._cs || 1 : ts;
                if (
                  T0.st === 'free' &&
                  cu.n > (T0.cap || 4) &&
                  near({ x: dx, y: dy - 6 }, tx, tyy - 12 * kk, (T0.ctr ? 7 : 21) * kk, 19 * kk)
                ) {
                  c.strokeStyle = '#FF5A5A';
                  c.lineWidth = 1.2;
                  c.setLineDash([2, 1.5]);
                  c.beginPath();
                  c.roundRect(tx - (T0.ctr ? 8 : 21) * kk, tyy - 30 * kk, (T0.ctr ? 16 : 42) * kk, 32 * kk, 5);
                  c.stroke();
                  c.setLineDash([]);
                  const s0 = T0.ctr ? 'SINGLES ONLY' : (T0.cap || 4) + ' SEATS';
                  c.font = dnF(3.2, 900);
                  c.textAlign = 'center';
                  c.textBaseline = 'middle';
                  const w0 = c.measureText(s0).width + 4,
                    y0 = T0.ctr ? tyy + 3 : tyy - 30 * kk - 6.5;
                  c.fillStyle = '#E5322B';
                  c.beginPath();
                  c.roundRect(tx - w0 / 2, y0, w0, 5.2, 2.6);
                  c.fill();
                  c.fillStyle = '#fff';
                  c.fillText(s0, tx, y0 + 2.7);
                }
              }
              if (
                S.tab[k].st === 'free' &&
                cu.n <= (S.tab[k].cap || 4) &&
                (S.tab[k].ctr
                  ? near({ x: dx, y: dy - 6 }, tx, tyy - 12 * (S._cs || 1), 7 * (S._cs || 1), 19 * (S._cs || 1))
                  : near({ x: dx, y: dy - 6 }, tx, tyy - 12 * ts, 21 * ts, 19 * ts))
              ) {
                over = true;
                c.strokeStyle = '#FFD21F';
                c.lineWidth = 1.4;
                c.beginPath();
                S.tab[k].ctr
                  ? c.roundRect(tx - 8 * (S._cs || 1), tyy - 30 * (S._cs || 1), 16 * (S._cs || 1), 32 * (S._cs || 1), 5)
                  : c.roundRect(tx - 21 * ts, tyy - 30 * ts, 42 * ts, 32 * ts, 5);
                c.stroke();
                const arr = rotCols(cu.cols, rotOf({ x: dx, y: dy - 6 }, tx, tyy, cu.n)),
                  SP = [
                    [-15.6, -13],
                    [15.6, -13],
                    [-14.4, -21],
                    [14.4, -21],
                  ];
                arr.forEach((cl, j) => {
                  const px = tx + (S.tab[k].ctr ? -2.6 * (S._cs || 1) : SP[j][0] * ts),
                    py = tyy + SP[j][1] * (S.tab[k].ctr ? S._cs || 1 : ts),
                    hitc = S.tab[k].sc[j] === cl;
                  c.fillStyle = CHEX[cl];
                  c.strokeStyle = hitc ? '#fff' : OL;
                  c.lineWidth = hitc ? 1.1 : 0.45;
                  c.beginPath();
                  c.arc(px, py, hitc ? 4 : 3.2, 0, 7);
                  c.fill();
                  c.stroke();
                  if (hitc) {
                    c.strokeStyle = '#fff';
                    c.lineWidth = 0.9;
                    c.lineCap = 'round';
                    c.beginPath();
                    c.moveTo(px - 1.6, py);
                    c.lineTo(px - 0.4, py + 1.3);
                    c.lineTo(px + 1.8, py - 1.3);
                    c.stroke();
                  }
                });
                if (((S.cfg && S.cfg.lv) || 0) < 5) {
                  c.font = dnF(3.1, 900);
                  c.textAlign = 'center';
                  c.textBaseline = 'middle';
                  c.fillStyle = 'rgba(30,22,40,.92)';
                  c.beginPath();
                  const hy = tyy < 80 ? tyy + 7.5 : tyy - 35.3;
                  c.roundRect(tx - 24, hy - 3.3, 48, 6.4, 3.2);
                  c.fill();
                  c.fillStyle = '#FFD21F';
                  c.fillText('Slide around to turn them', tx, hy);
                }
              }
            });
            if (over) c.globalAlpha = 0.55;
            for (let k = cu.n - 1; k >= 0; k--)
              spr(
                c,
                'dn_t' + ty.stand + cu.cols[k],
                dx + (k - (cu.n - 1) / 2) * 4.4,
                dy - (k % 2) * 1.1,
                7.4,
                0,
                k % 2 === 1,
              );
            c.globalAlpha = 1;
          },
        ]);
    });
    S.fl.forEach((F, fk) =>
      items.push([
        F.y * S.H,
        () => {
          const fx = F.x,
            fy = F.y * S.H,
            bob = F.walk ? Math.abs(Math.sin(F.ph || t / 90)) * 1.1 : 0;
          c.fillStyle = 'rgba(90,50,10,.25)';
          c.beginPath();
          c.ellipse(fx, fy, 6, 1.6, 0, 0, 7);
          c.fill();
          {
            const k2 = DNP.flo2(F, t),
              wa = k2 ? 0 : F.walk ? (F.face || 1) * 0.07 + Math.sin(F.ph || t / 90) * 0.035 : 0,
              dp = F.busy > 0 ? Math.sin(Math.min(1, F.busy / 0.18) * Math.PI) * 0.06 : 0;
            c.save();
            c.translate(fx, fy - (k2 ? bob * 0.5 : bob));
            c.rotate(wa);
            c.scale(1 + dp, 1 - dp);
            spr(c, k2 || DNP.flo(F.who), 0, 0, 15, 0, F.face < 0);
            c.restore();
          }
          {
            /* Diner Dash: Flo walks empty-handed */ const mv2 = !!DNP.flo2(F, t),
              tx = fx + (F.face < 0 ? -4.3 : 4.3) * (mv2 ? 1.15 : 1),
              ty = fy - bob - (mv2 ? 7.2 : 10),
              dr = F.face < 0 ? 1 : -1;
            let k = 0;
            const tg = [];
            F.hand.forEach(h => {
              const hx = tx - dr * k * 1.4,
                hy = ty - k * 3.6;
              spr(c, 'dn_' + FOOD[h.f], hx, hy, 5.2);
              tg.push([hx + dr * (k ? -3.4 : 3.4), hy - 3, h.i]);
              k++;
            });
            if (F.dish) spr(c, 'dn_dirty', tx - dr * k * 1.4, ty - k * 3.6 + 0.6, 5.6);
            tg.forEach(([x, y, i]) => {
              c.fillStyle = OL;
              c.beginPath();
              c.arc(x, y, 1.6, 0, 7);
              c.fill();
              c.font = dnF(2.3, 900);
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              c.fillStyle = '#fff';
              c.fillText(String(i + 1), x, y + 0.1);
            });
          }
          if (F.drink) spr(c, 'dn_cup', fx + (F.face < 0 ? 4.6 : -4.6), fy - 10.5 - bob, 5.4, 'c');
          if (F.order && F.order.length) spr(c, 'dn_clip', fx + 6, fy - 11, 5, 'c');
          __dnTag(c, S, F, fk, fx, fy);
        },
      ]),
    );
    items.sort((a, b) => a[0] - b[0]).forEach(it => it[1]());
    __dnFlags(c, S, L);
    __dnTop(c, S, L, t);
    __dnClaims(c, S, L);
    /* HUD: tip jar + score plaque, timer */
    __dnHud(c, S, L, W, t);
    __dnQueue(c, S, L);
    (S.dp || []).forEach(f => {
      const e = (performance.now() - f.t) / 1100;
      if (e > 1) return;
      c.globalAlpha = e < 0.7 ? 1 : Math.max(0, (1 - e) / 0.3);
      c.font = dnF(f.big ? 4.8 : 4.1, 900);
      const tw = c.measureText(f.s).width + 5.4,
        hh = f.big ? 7.4 : 6.6,
        fx = Math.max(tw / 2 + 2, Math.min(W - tw / 2 - 2, f.x)),
        /* below the clock and score on the right; and a second-row table's points stay off the table above it */
        top = fx + tw / 2 > W * 0.76 ? 32 : 22,
        fy = Math.max(top, f.y - (1 - Math.pow(1 - e, 3)) * (f.y > 60 ? 3 : 10)),
        ps = e < 0.1 ? 0.55 + (e / 0.1) * 0.6 : e < 0.18 ? 1.15 - ((e - 0.1) / 0.08) * 0.15 : 1;
      c.save();
      c.translate(fx, fy);
      c.scale(ps, ps);
      c.translate(-fx, -fy);
      c.fillStyle = 'rgba(30,22,40,.9)';
      c.beginPath();
      c.roundRect(fx - tw / 2, fy - hh / 2, tw, hh, hh / 2);
      c.fill();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = f.col || '#FFD21F';
      c.fillText(f.s, fx, fy + 0.2);
      c.restore();
      c.globalAlpha = 1;
    });
    (S.hp || []).forEach(h => {
      const e = (performance.now() - h.t) / 800;
      if (e > 1) return;
      c.globalAlpha = 1 - e;
      heart(c, h.x, h.y - e * 9, true, 1.6 + e);
      c.globalAlpha = 1;
    });
    if (S.hp) S.hp = S.hp.filter(h => performance.now() - h.t < 800);
    if (S.dp) S.dp = S.dp.filter(f => performance.now() - f.t < 1100);
    if (S.t < 5 && S.phase === 'play' && S.cfg.goal == null) {
      c.fillStyle = 'rgba(30,20,30,.78)';
      c.beginPath();
      c.roundRect(W / 2 - 34, 31, 68, 7.4, 3.7);
      c.fill();
      c.font = dnF(4, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.fillText(G.rot ? 'Turn your phone sideways' : 'Drag a group onto a table', W / 2, 34.9);
    }
    __dnOver(c, S, W, t);
    c.restore();
    const hud = document.getElementById('archud');
    if (hud) hud.style.display = 'none';
  };

  /* Diner Dash levels + play together */
  const DNUI = (window.__dnui = { pick: null, last: null, res: null });
  const REST = [
    { name: "Lavi's Diner", pat: 'check', floor: '#FBEBD3', floor2: '#F3D3BD' },
    {
      name: 'Tiki Hut',
      floor: '#E9D9A6',
      plank: 'rgba(120,100,50,.22)',
      wall: '#BFE9E1',
      stripe: '#1FA89A',
      tint: 'rgba(31,168,154,.12)',
      carpet: '#2E9E5B',
      cf: '#8A5A2E',
      cs: '#B07A45',
    },
    {
      name: 'Seaside Grill',
      pat: 'check',
      floor: '#DCEEF7',
      floor2: '#D1E7F3',
      wall: '#FFFFFF',
      stripe: '#2E6FD0',
      tint: 'rgba(46,111,208,.10)',
      carpet: '#1F4FA8',
      cf: '#1F4FA8',
      cs: '#3E7BE0',
    },
    {
      name: 'Pizza Garden',
      pat: 'check',
      floor: '#F6E7C8',
      floor2: '#EEDCC0',
      wall: '#FFF6E0',
      stripe: '#2E8B3A',
      tint: 'rgba(46,139,58,.12)',
      carpet: '#B3261E',
      cf: '#2E8B3A',
      cs: '#49A657',
    },
    {
      name: 'Starlight Lounge',
      pat: 'diamond',
      floor: '#3A3166',
      floor2: '#3F366E',
      wall: '#2B2350',
      stripe: '#E7B84B',
      tint: 'rgba(231,184,75,.10)',
      carpet: '#7A1F5C',
      cf: '#4B2A7A',
      cs: '#6A45A6',
    },
  ];
  const NLV = 60;
  window.__dnTH = S => REST[(S.cfg && S.cfg.r) || 0];
  /* sideways phone: stretch the canvas over the whole screen; upright phone: put it back the way the app made it */
  window.__dnFit = (c, G) => {
    const cv = c.canvas,
      dpr = (ARS && ARS.dpr) || 1,
      btn = document.querySelector('.cpmenu');
    if (G.full) {
      const w = Math.round(innerWidth * dpr),
        h = Math.round(innerHeight * dpr);
      if (cv.width !== w || cv.height !== h || cv.style.position !== 'fixed') {
        cv.width = w;
        cv.height = h;
        cv.style.position = 'fixed';
        cv.style.left = '0';
        cv.style.top = '0';
        cv.style.width = '100vw';
        cv.style.height = '100vh';
        cv.style.zIndex = '50';
        if (btn) {
          btn.style.position = 'fixed';
          btn.style.zIndex = '60';
          btn.style.left = '8px';
          btn.style.top = 'auto';
          btn.style.bottom = '8px';
          btn.style.transform = '';
          btn.dataset.dn = '';
        }
      }
      c.setTransform((dpr * innerHeight) / 100, 0, 0, (dpr * innerHeight) / 100, 0, 0);
    } else if (cv.style.position === 'fixed') {
      cv.style.position = '';
      cv.style.left = '';
      cv.style.top = '';
      cv.style.zIndex = '';
      const w = cv.parentElement.clientWidth || 360,
        k = w / 100,
        h = Math.round(ARS.H * ARS.k);
      ARS.k = k;
      cv.style.width = w + 'px';
      cv.style.height = Math.round(ARS.H * k) + 'px';
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(ARS.H * k * dpr);
      if (btn) {
        btn.style.position = '';
        btn.style.zIndex = '';
        btn.style.left = '';
        btn.style.top = '';
        btn.style.bottom = '';
        btn.dataset.dn = '';
      }
      c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
    }
  };
  window.__dnPat = (c, TH, W, K) => {
    const s = TH.pat === 'diamond' ? 9 : 8;
    c.fillStyle = TH.floor2;
    if (TH.pat === 'check') {
      for (let y = K - 12, r = 0; y < 100; y += s, r++)
        for (let x = (r % 2) * s; x < W; x += 2 * s) c.fillRect(x, y, s, s);
      c.strokeStyle = 'rgba(0,0,0,.06)';
      c.lineWidth = 0.25;
      for (let y = K - 12; y < 100; y += s) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y);
        c.stroke();
      }
    } else {
      for (let y = K - 12, r = 0; y < 104; y += s, r++)
        for (let x = (r % 2) * s - s; x < W + s; x += 2 * s) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + s * 0.5, y + s * 0.5);
          c.lineTo(x, y + s);
          c.lineTo(x - s * 0.5, y + s * 0.5);
          c.closePath();
          c.fill();
        }
      c.fillStyle = 'rgba(255,230,150,.5)';
      for (let i = 0; i < 26; i++) {
        const x = (i * 47.3) % W,
          y = K - 8 + ((i * 29.7) % (108 - K));
        c.beginPath();
        c.arc(x, y, 0.35, 0, 7);
        c.fill();
      }
    }
  };
  /* goal for 1 star and for 3 stars per level, set from thousands of simulated rounds (see tools/dnsim.js) */
  const GOALS = /*GOALS*/ [
    [1100, 3300],
    [1150, 3300],
    [1350, 3900],
    [1500, 3900],
    [1700, 3600],
    [1950, 3900],
    [2100, 4300],
    [2300, 4450],
    [2300, 4800],
    [2400, 5850],
    [2700, 7000],
    [3400, 7300],
    [3400, 7900],
    [3400, 8150],
    [3750, 8350],
    [4200, 10100],
    [4950, 11850],
    [5200, 11850],
    [5900, 13750],
    [6450, 13750],
    [5900, 13750],
    [7050, 14350],
    [7050, 15950],
    [8250, 16450],
    [8000, 13850],
    [8250, 18000],
    [9550, 19650],
    [10450, 19650],
    [10450, 19650],
    [10450, 19750],
    [11200, 24050],
    [11900, 25400],
    [13600, 25400],
    [14450, 25900],
    [12750, 25100],
    [14500, 32100],
    [14500, 32800],
    [15700, 32800],
    [15700, 32800],
    [18750, 36150],
    [17450, 33800],
    [18300, 33800],
    [18300, 36700],
    [20400, 39100],
    [20200, 33650],
    [24550, 49550],
    [26550, 49550],
    [26550, 52350],
    [26550, 54050],
    [27250, 54050],
  ];
  const r50 = v => Math.round(v / 50) * 50;
  const NEWS = {
    0: 'Drag customers to a table, then tap what lights up.',
    2: 'Teens hate waiting in line. Seniors are patient but slow.',
    3: 'Dessert! Happy tables order a sweet for a bigger tip.',
    4: 'A third color! Seat each group on chairs their color used last time for a streak bonus.',
    6: 'Big eaters order twice.',
    10: 'Thieves! If someone runs for the door, tap them. Some diners come alone now.',
    13: 'Phone talkers annoy the tables next to them. Bookworms hate it most.',
    16: 'A food critic may visit. Serve them fast to clear a strike.',
    20: 'Families need a high chair: tap it, then their table.',
    24: 'Spills slow you down. Tap a puddle to mop it.',
    30: 'VIPs tip triple but hate waiting.',
    40: 'Birthday parties always order cake.',
    45: 'A counter! Single diners can sit on the stools. More customers tonight.',
  };
  const dnCfg = dn => {
    if (!dn)
      return {
        tables: 6,
        rate: 1,
        kinds: null,
        minN: 2,
        maxN: 4,
        colors: 4,
        mix: true,
        mixAt: 30,
        T: 120,
        goal: null,
        r: 0,
        k: 0,
        cook: 1,
        calm: 0.75,
      };
    const n0 = dn.lv,
      n = n0 >= 50 ? __dnR(n0) * 10 + 9 : n0,
      r = __dnR(n0),
      k = __dnKk(n0),
      co = dn.mode === 'co',
      rush = k === 4 || k === 10,
      gala = k === 9 || k === 11,
      G = GOALS[n0] || [900 + n * 40, 2000 + n * 90],
      goal = r50(G[0] * (co ? 1.9 : 1)),
      expert = Math.max(goal + 100, r50(G[1] * (co ? 2 : 1)));
    return {
      lv: n0,
      r,
      k,
      co,
      kind: k === 11 ? 'fin' : rush ? 'rush' : gala ? 'gala' : '',
      tables: dnTabN(n),
      ctr: n >= 45 ? 2 : 0,
      rate: (0.7 + k * 0.02 + r * 0.04) * (n >= 45 ? 1.12 : 1) * (rush ? 1.25 : gala ? 1.1 : 1) * (co ? 1.7 : 1),
      kinds: n === 0 ? [0] : n === 1 ? [0, 2] : n === 2 ? [0, 1, 2] : [0, 1, 2, 3],
      minN: n >= 10 ? 1 : 2,
      maxN: n === 0 ? 2 : n === 1 ? 3 : 4,
      colors: n === 0 ? 1 : n < 4 ? 2 : n < 8 ? 3 : 4,
      mix: n >= 4,
      mixAt: 12,
      T: Math.min(130, 95 + k * 3 + r * 4) + (rush ? -15 : gala ? 15 : 0),
      goal,
      g2: r50((goal + expert) / 2),
      expert,
      dessert: n >= 3,
      big: n >= 6,
      thief: n >= 10,
      noise: n >= 13,
      critic: n >= 16,
      baby: n >= 20,
      spill: n >= 24,
      vip: n >= 30,
      party: n >= 40,
      pay: (1 + n * 0.05) * (1 + r * 0.75),
      calm: (0.78 + r * 0.055) * Math.min(1, 6 / dnTabN(n)),
      cook: (co ? 0.7 : 1) * (1 - r * 0.08),
    };
  };
  const starsOf = (cf, sc) => (sc >= cf.expert ? 3 : sc >= cf.g2 ? 2 : sc >= cf.goal ? 1 : 0);
  const dnProg = () => {
    try {
      return JSON.parse(localStorage.getItem('gn-diner-prog')) || {};
    } catch (_) {
      return {};
    }
  };
  window.__dnLoad = F =>
    (F.order ? F.order.length : 0) + (F.hand ? F.hand.length : 0) + (F.dish || 0) + (F.drink ? 1 : 0) + (F.hc ? 1 : 0);
  window.__dnCap = (S, F) => 2 + (((F && F.up) || S.up || {}).tray || 0);
  window.__dnFull = (S, F) => {
    try {
      if (!S.hfT || S.t - S.hfT > 0.8) {
        S.hfT = S.t;
        dnPop(S, 'HANDS FULL', F.x, F.y * S.H - 24, '#FFD60A');
      }
    } catch (e) {
      report(e);
    }
  };
  const mkF = (k, who) => ({
    x: 100 + k * 16,
    y: 0.2,
    hand: [],
    busy: 0,
    dish: 0,
    drink: 0,
    order: [],
    q: [],
    who,
    face: 1,
  });
  const FCOL = ['#FF4F9A', '#3E8BFF'];
  D.init = function (S, seed, dn0) {
    const dn = dn0 || (ARS && ARS.dn) || null,
      cf = dnCfg(dn),
      co = !!(dn && dn.mode === 'co'),
      guest = co && dn.role === 'guest';
    S.cfg = cf;
    S.T = cf.T;
    S.L = [];
    S.gid = 0;
    S.tab = Array.from({ length: cf.tables + (cf.ctr || 0) }, (_, i) =>
      i >= cf.tables
        ? { c: null, st: 'free', sc: [null, null, null, null], cap: 1, ctr: 1 }
        : { c: null, st: 'free', sc: [null, null, null, null], cap: dnCap(cf.tables, i) },
    );
    S.stars = 3;
    S.lvl = dn ? cf.k + 1 : 1;
    S.fl = [mkF(0, co ? (guest ? other(me) : me) : me)];
    if (co) S.fl.push(mkF(1, guest ? me : other(me)));
    S.flo = S.fl[0];
    try {
      const L0 = D.lay(S),
        H0 = S.H || 140;
      S.fl.forEach((F, k) => {
        F.x = L0.home[0] + k * 9;
        F.y = L0.home[1] / H0;
      });
    } catch (e) {
      report(e);
    }
    S.meI = guest ? 1 : 0;
    S.q = S.fl[S.meI].q;
    S.pass = [];
    S.kit = [];
    S.nextC = 0.4;
    S.served = 0;
    S.left = 0;
    S.sel = -1;
    S.drag = null;
    S.ch = null;
    S.chs = [null, null];
    S.tips = [0, 0];
    S.podCd = 0;
    S.drinkCd = 0;
    S.run = [];
    S.spill = [];
    S.spT = 18;
    S.crit = 0;
    S.up = dn ? dnProg().up || {} : {};
    S.fl[0].up = Object.assign({}, S.up);
    S.phase = dn && !co && !dn0 ? 'intro' : 'play';
    S.goalHit = 0;
    if (co && !dn0) netStart(S, dn.role);
  };
  const canTab = T => T.st === 'order' || T.st === 'wait' || T.st === 'check' || T.st === 'dirty';
  /* the one place a tap changes the game. pi = which waitress did it */
  const doAct = (S, a, pi) => {
    const L = D.lay(S),
      F = S.fl[pi];
    if (!F || S.over) return;
    if (a.a === 'seat') {
      const li = S.L.findIndex(c => c.id === a.g),
        T = S.tab[a.i];
      if (li < 0 || !T || T.st !== 'free' || S.L[li].n > (T.cap || 4)) return;
      const mine = pi === S.meI,
        keep = !mine && S.sel >= 0 && S.L[S.sel] ? S.L[S.sel].id : null,
        kd = S.drag;
      S.sel = li;
      S.ch = S.chs[pi];
      seatAt(S, a.i, L.tab[a.i][0], L.tab[a.i][1], a.pick && a.pick.length === S.L[li].n ? a.pick : undefined);
      S.chs[pi] = S.ch;
      if (T.c && T.c.baby && !T.hc) T.st = 'baby';
      if (keep != null) {
        S.sel = S.L.findIndex(c => c.id === keep);
        S.drag = S.sel >= 0 ? kd : null;
        if (S.drag) S.drag.i = S.sel;
      }
      return;
    }
    if (a.a === 'catch') {
      const k = S.run.findIndex(r => r.id === a.g);
      if (k < 0) return;
      const r = S.run.splice(k, 1)[0],
        pts = Math.round(r.tip * 2 * (S.cfg.pay || 1));
      S.score += pts;
      S.tips[pi] += pts;
      dnPop(S, 'CAUGHT! +' + pts, r.x, r.y - 24, '#7CFF8A', true);
      try {
        gnFx('coin');
      } catch (e) {
        report(e);
      }
      return;
    }
    if (a.a === 'clr') {
      F.q.length = 0;
      F.walk = false;
      return;
    }
    if (a.a === 'q') {
      const o = a.o;
      if (window.__dnDbl && __dnDbl(S, F, o, pi)) return;
      if (F.q.length >= 8) return;
      if (F.q.some(q => q.k === o.k && q.i === o.i && q.j === o.j)) return;
      const taken = f => S.fl.some(G => G !== F && G.q.some(f));
      if (o.k === 'tab') {
        const T = S.tab[o.i];
        if (!T) return;
        if (taken(q => q.k === 'tab' && q.i === o.i)) {
          if (pi === S.meI) dnPop(S, 'TAKEN', L.tab[o.i][0], L.tab[o.i][1] - 30, '#fff');
          return;
        }
      }
      if (o.k === 'pass') {
        if (!S.pass[o.j] || taken(q => q.k === 'pass' && q.j === o.j)) return;
      }
      F.q.push({ k: o.k, i: o.i, j: o.j });
    }
  };
  const sendAct = (S, a) => {
    if (S.net && S.net.role === 'guest') {
      S.net.out.push(Object.assign({ n: ++S.net.seq }, a));
      if (S.net.out.length > 14) S.net.out.shift();
      netSend(S, true);
    } else doAct(S, a, S.meI);
  };
  D.down = function (S, p0) {
    if (S.phase === 'intro') {
      S.phase = 'play';
      S.t = 0;
      try {
        gnFx('pop');
      } catch (e) {
        report(e);
      }
      return;
    }
    if (S.phase !== 'play') return;
    const p = toL(S, p0),
      L = this.lay(S),
      F = S.fl[S.meI],
      q = o => {
        sendAct(S, { a: 'q', o });
        try {
          gnFx('tick', { vol: 0.4 });
        } catch (e) {
          report(e);
        }
      };
    for (let i = 0; i < S.L.length && i < 6; i++) {
      const [x, y] = L.line[i];
      if (near(p, x, y - 8.5, 12, i < 5 ? 5.8 : 10)) {
        S.drag = { i, x: p.x, y: p.y, was: S.sel === i, moved: false };
        S.sel = i;
        try {
          gnFx('tick');
        } catch (e) {
          report(e);
        }
        return;
      }
    }
    for (const r of S.run)
      if (near(p, r.x, r.y - 8, 10, 11)) {
        sendAct(S, { a: 'catch', g: r.id });
        return;
      }
    for (const sp of S.spill)
      if (near(p, sp.x, sp.y, 8, 5)) {
        q({ k: 'mop', i: sp.id });
        return;
      }
    if (S.cfg.baby && near(p, L.W * 0.255, 61, 6, 8)) {
      q({ k: 'hc' });
      return;
    }
    for (let i = 0; i < S.tab.length; i++) {
      const [x, y] = L.tab[i],
        T = S.tab[i],
        ts = S._ts || 1;
      if (
        !(T.ctr
          ? near(p, x, y - 11 * (S._cs || 1), 7 * (S._cs || 1), 14 * (S._cs || 1))
          : near(p, x, y - 11 * ts, 18 * ts, 14 * ts))
      )
        continue;
      if (S.sel >= 0 && S.L[S.sel] && T.st === 'free' && !dnFits(S, T)) {
        dnTooBig(S, T, i, x, y);
        return;
      }
      if (S.sel >= 0 && S.L[S.sel] && T.st === 'free') {
        sendAct(S, { a: 'seat', g: S.L[S.sel].id, i });
        S.sel = -1;
        S.drag = null;
        return;
      }
      if (
        canTab(T) ||
        ((T.st === 'kitchen' || T.st === 'kitchen0') &&
          (F.hand.some(h => h.i === i) || F.q.some(q => q.k === 'pass' && S.pass[q.j] && S.pass[q.j].i === i))) ||
        (T.st === 'baby' && (F.hc || F.q.some(q => q.k === 'hc'))) ||
        (T.c && T.st !== 'baby' && (F.drink || F.q.some(q => q.k === 'drink')))
      )
        q({ k: 'tab', i });
      else q({ k: 'tab', i });
      return;
    }
    if (near(p, L.pod[0], L.pod[1] - 6, 8, 9)) {
      q({ k: 'pod' });
      return;
    }
    if (near(p, L.x1 - 6, L.K - 15, 6, 8)) {
      q({ k: 'drink' });
      return;
    }
    if (near(p, L.clip[0], L.clip[1] - 3, 8, 10)) {
      q({ k: 'clip' });
      return;
    }
    if (near(p, L.tub[0], L.tub[1] - 6, 10, 10)) {
      q({ k: 'tub' });
      return;
    }
    for (let j = 0; j < 3; j++) {
      const [x, y] = L.pass[j];
      if (S.pass[j] && near(p, x, y - 3, 7, 9)) {
        q({ k: 'pass', j });
        return;
      }
    }
    try {
      gnFx('tok', { vol: 0.22, pitch: 0.7 });
    } catch (e) {
      report(e);
    }
    S.sel = -1;
  };
  D.move = function (S, p0) {
    const d = S.drag;
    if (!d) return;
    const p = toL(S, p0);
    if (Math.hypot(p.x - d.x, p.y - d.y) > 3) d.moved = true;
    d.px = p.x;
    d.py = p.y;
  };
  D.up = function (S, p0) {
    const d = S.drag;
    if (!d) return;
    S.drag = null;
    if (!d.moved) {
      if (d.was) S.sel = -1;
      return;
    }
    const p = toL(S, p0),
      L = this.lay(S),
      c = S.L[S.sel];
    S._drop = { x: p.x, y: p.y + 6, t: performance.now() };
    if (!c) {
      S.sel = -1;
      return;
    }
    for (let i = 0; i < S.tab.length; i++) {
      const [x, y] = L.tab[i],
        ts = S._ts || 1;
      if (
        S.tab[i].st === 'free' &&
        (S.tab[i].ctr
          ? near(p, x, y - 12 * (S._cs || 1), 7 * (S._cs || 1), 19 * (S._cs || 1))
          : near(p, x, y - 12 * ts, 21 * ts, 19 * ts))
      ) {
        if (c.n > (S.tab[i].cap || 4)) {
          dnTooBig(S, S.tab[i], i, x, y);
          S._sd = 2;
          break;
        }
        sendAct(S, { a: 'seat', g: c.id, i, pick: rotCols(c.cols, rotOf(p, x, y, c.n)) });
        S._sd = 1;
        break;
      }
    }
    if (S._sd !== 1) {
      S._back = { id: c.id, x: p.x, y: p.y + 6, t: performance.now() };
      if (!S._sd) {
        try {
          gnFx('thunk', { vol: 0.3, pitch: 1.4 });
        } catch (e) {
          report(e);
        }
      }
    }
    S._sd = 0;
    S.sel = -1;
  };
  const waitStep = (S, L, F, pi, dt) => {
    if (F.busy > 0) {
      F.busy -= dt;
      return;
    }
    const task = F.q[0];
    if (!task) {
      F.walk = false;
      return;
    }
    const tgt =
      task.k === 'hc'
        ? [L.W * 0.255 + 9, 66]
        : task.k === 'mop'
          ? dnSpot(S, task.i, F)
          : task.k === 'tab'
            ? [L.tab[task.i][0] + (S.fl.length > 1 ? (pi ? 5 : -5) : 0), L.tab[task.i][1] - (S.tab[task.i].ctr ? -2.5 : behind(L.tab[task.i][1]))]
            : task.k === 'clip'
              ? [L.clip[0] + 2, L.clip[1] + 17]
              : task.k === 'tub'
                ? [L.tub[0] - 13, L.tub[1] + 3]
                : task.k === 'pod'
                  ? [L.pod[0] + 11, L.pod[1] - 1]
                  : task.k === 'drink'
                    ? [L.x1 - 8, L.K + 8]
                    : [L.pass[task.j][0], L.pass[task.j][1] + 17];
    const dT = Math.hypot(tgt[0] - F.x, tgt[1] - F.y * S.H);
    F.vs = Math.min(1, (F.vs || 0.6) + dt * 9);
    const v =
        dt *
        100 *
        F.vs *
        Math.max(0.55, Math.min(1, dT / 2.2)) *
        (1 + 0.08 * ((F.up || S.up).shoes || 0)) *
        (F.hand && F.hand.length ? 1 + 0.1 * ((F.up || S.up).skill || 0) : 1) *
        (S.spill.some(sp => Math.hypot(sp.x - F.x, sp.y - F.y * S.H) < 8) ? 0.4 : 1),
      cy = F.y * S.H;
    F.walk = true;
    if (!task.path) task.path = planPath(S, L, F, tgt);
    F.ph = (F.ph || 0) + (v / 4.6) * Math.PI;
    if (task.path.length > 1 && Math.hypot(task.path[0][0] - F.x, task.path[0][1] - cy) < 3.6) task.path.shift();
    const wp = task.path[0],
      dx = wp[0] - F.x,
      dy = wp[1] - cy,
      d = Math.hypot(dx, dy);
    if (Math.abs(dx) > 1.2) F.face = dx < 0 ? -1 : 1;
    if (d > v) {
      const hx = F.hx == null ? dx / d : F.hx,
        hy = F.hy == null ? dy / d : F.hy,
        k = d < 5 ? 1 : Math.min(1, dt * 16);
      let ux = hx + (dx / d - hx) * k,
        uy = hy + (dy / d - hy) * k;
      const n = Math.hypot(ux, uy) || 1;
      ux /= n;
      uy /= n;
      F.hx = ux;
      F.hy = uy;
      F.x += ux * v;
      F.y += (uy * v) / S.H;
      return;
    }
    if (task.path.length > 1) {
      F.x = wp[0];
      F.y = wp[1] / S.H;
      task.path.shift();
      return;
    }
    F.hx = F.hy = null;
    F.x = tgt[0];
    F.y = tgt[1] / S.H;
    F.walk = false;
    F.q.shift();
    F.busy = 0.18;
    F.vs = F.q.length ? 1 : 0.6;
    if (task.k === 'tab') {
      const T = S.tab[task.i],
        x = L.tab[task.i][0],
        y = L.tab[task.i][1];
      if (T.st === 'baby') {
        if (F.hc) {
          F.hc = 0;
          T.hc = 1;
          T.st = 'menu';
          T.t = tyOf(T.c).menu + S.rnd() * 1.2;
          love(S, T.c, 1, x, y - 22);
          dnPop(S, 'THANK YOU!', x, y - 30, '#7CFF8A');
          try {
            gnFx('pop');
          } catch (e) {
            report(e);
          }
        }
      } else if (T.st === 'order' && window.__dnLoad(F) >= window.__dnCap(S, F)) {
        window.__dnFull(S, F);
      } else if (T.st === 'order') {
        F.order.push({ i: task.i, f: T.c.f });
        T.st = 'kitchen0';
        love(S, T.c, 0.5, x, y - 22);
        act(S, 'order', 20, x, y - 30);
        try {
          gnFx('tick');
        } catch (e) {
          report(e);
        }
      } else if ((T.st === 'wait' || T.st === 'kitchen0' || T.st === 'kitchen') && F.hand.some(h => h.i === task.i)) {
        F.hand.splice(
          F.hand.findIndex(h => h.i === task.i),
          1,
        );
        T.st = 'eat';
        T.t = tyOf(T.c).eat + S.rnd() * 1.5;
        love(S, T.c, 0.8 + __dnHt(S, T), x, y - 22);
        act(S, 'serve', 30, x, y - 30);
        try {
          gnFx('clunk');
          dnImpact('light');
        } catch (e) {
          report(e);
        }
      } else if (T.st === 'check') {
        const ty = tyOf(T.c),
          tip = Math.round(
            Math.max(1, T.c.p) *
              7 *
              T.c.n *
              ty.tip *
              (T.c.des ? 1.4 : 1) *
              (T.c.b2 ? 1.6 : 1) *
              (T.c.vip ? 3 : 1) *
              (T.c.party ? 1.3 : 1) *
              (1 + 0.05 * ((S.up && S.up.menu) || 0)) *
              __dnK(S, 'tip', T.c),
          );
        S.served += T.c.n;
        S.tips[pi] += act(S, 'check', tip, x, y - 30, '#7CFF8A');
        dnReview(S, T.c, x, y);
        T.st = 'dirty';
        T.c = null;
        T.hc = 0;
        try {
          gnFx('coin');
        } catch (_) {
          try {
            gnFx('pop');
          } catch (e) {
            report(e);
          }
        }
      } else if (T.st === 'dirty' && window.__dnLoad(F) >= window.__dnCap(S, F)) {
        window.__dnFull(S, F);
      } else if (T.st === 'dirty') {
        if (F.dish < __dnDM(S, F)) {
          F.dish++;
          T.st = 'free';
          act(S, 'clear', 20, x, y - 24);
          try {
            gnFx('clank', { vol: 0.35 });
          } catch (e) {
            report(e);
          }
        }
      }
      if (T.c && F.drink && T.st !== 'baby') {
        __dnCoffee(S, F, T, x, y);
      }
      if (task.clr) __dnClr(S, F, T, task.i, x, y);
    } else if (task.k === 'clip') {
      window.__dnClip && __dnClip(S, F);
      if (F.order.length) {
        F.order.forEach(o => {
          const T = S.tab[o.i];
          if (T.c && T.st === 'kitchen0') {
            S.kit.push({
              i: o.i,
              f: o.f,
              t: (tyOf(T.c).k === 'biz' ? 3.2 : 4.5) * S.cfg.cook * (1 - 0.09 * (S.up.oven || 0)),
            });
            T.st = 'kitchen';
          }
        });
        F.order = [];
        try {
          gnFx('note', { pitch: 1.4 });
        } catch (e) {
          report(e);
        }
      }
    } else if (task.k === 'tub') {
      if (F.dish) {
        F.dish = 0;
        try {
          gnFx('clank', { vol: 0.4 });
        } catch (e) {
          report(e);
        }
      }
    } else if (task.k === 'pod') {
      window.__dnPod2 && __dnPod2(S, F);
      if (!(S.podCd > 0) && S.L.length) {
        S.podCd = 10 * __dnK(S, 'pod');
        S.L.forEach((c, i) => love(S, c, 1.5, L.line[Math.min(i, 5)][0], L.line[Math.min(i, 5)][1] - 20));
        dnPop(S, 'WELCOME!', L.pod[0], L.pod[1] - 16, '#FF8FB8');
        try {
          gnFx('pop');
        } catch (e) {
          report(e);
        }
      }
    } else if (task.k === 'hc') {
      if (!F.hc && window.__dnLoad(F) >= window.__dnCap(S, F)) {
        window.__dnFull(S, F);
      } else if (!F.hc) {
        F.hc = 1;
        try {
          gnFx('pop');
        } catch (e) {
          report(e);
        }
      }
    } else if (task.k === 'mop') {
      const k = S.spill.findIndex(sp => sp.id === task.i);
      if (k >= 0) {
        S.spill.splice(k, 1);
        F.busy = 1;
        const b = Math.round(15 * (S.cfg.pay || 1));
        S.score += b;
        dnPop(S, 'MOPPED +' + b, F.x, F.y * S.H - 22, '#9BD8FF');
        try {
          gnFx('pop');
        } catch (e) {
          report(e);
        }
      }
    } else if (task.k === 'drink') {
      if (!(S.drinkCd > 0) && !F.drink && window.__dnLoad(F) >= window.__dnCap(S, F)) {
        window.__dnFull(S, F);
      } else if (!(S.drinkCd > 0) && !F.drink) {
        F.drink = 1;
        try {
          gnFx('pop');
        } catch (e) {
          report(e);
        }
      }
    } else if (task.k === 'pass') {
      const o = S.pass[task.j];
      if (o && window.__dnLoad(F) >= window.__dnCap(S, F)) {
        window.__dnFull(S, F);
      } else if (o) {
        F.hand.push(o);
        S.pass[task.j] = null;
        const T = S.tab[o.i];
        if (T.c && T.st === 'kitchen') T.st = 'wait';
        try {
          gnFx('pop');
        } catch (e) {
          report(e);
        }
      }
    }
  };
  const sim = (S, dt) => {
    const cf = S.cfg,
      L = D.lay(S);
    if (S.stars <= 0 && S.t < S.T) {
      S.T = S.t;
      dnPop(S, '3 STRIKES. DOORS SHUT!', L.W / 2, 50, '#FF5A5A', true);
    }
    const closed = S.t >= S.T;
    if (closed) {
      if (S.stars <= 0 && S.t >= S.T + 40 && S.L.length) {
        S.L = [];
        S.sel = -1;
        S.drag = null;
        S._home = S.t;
        try {
          dnPop(S, 'THE LINE WENT HOME', D.lay(S).W / 2, 50, '#fff', true);
        } catch (e) {
          report(e);
        }
      }
      if (
        (!S.tab.some(T => T.c) &&
          !S.L.length &&
          !(S.run || []).length &&
          !(S._home && S.t >= S._home && S.t < S._home + 1.8)) ||
        S.t >= S.T + (S.stars <= 0 ? 42 : 240)
      ) {
        S.over = true;
        return;
      }
    }
    const sp = (1 + S.t / 150) * cf.rate * (1 + 0.06 * ((S.up && S.up.sign) || 0));
    if (cf.goal == null)
      while (S.score >= GOAL + 750 * (S.lvl - 1)) {
        S.lvl++;
        dnPop(S, 'LEVEL ' + S.lvl + '!', L.W / 2, 52, '#FFE14A', true);
        try {
          gnFx('coin');
        } catch (e) {
          report(e);
        }
      }
    S.podCd -= dt;
    S.drinkCd -= dt;
    S.nextC -= dt * sp * (S.L.length >= 2 && !S.tab.some(T => T.st === 'free') ? 0.35 : 1);
    if (S.nextC <= 0 && !closed) {
      if (S.L.length < 6) {
        const r = S.rnd(),
          late = S.t > 35,
          ty = cf.kinds
            ? cf.kinds[Math.floor(r * cf.kinds.length)]
            : r < (late ? 0.3 : 0.45)
              ? 0
              : r < (late ? 0.55 : 0.75)
                ? 1
                : r < (late ? 0.75 : 0.92)
                  ? 2
                  : 3;
        const n = cf.ctr && S.rnd() < 0.22 ? 1 : __dnSize(S, cf),
          pal = COLS.slice(0, cf.colors),
          c1 = pal[Math.floor(S.rnd() * pal.length)],
          mix = false && pal.length > 1 && S.t > cf.mixAt && S.rnd() < 0.6,
          c2 = mix ? pal[(pal.indexOf(c1) + 1 + Math.floor(S.rnd() * (pal.length - 1))) % pal.length] : c1,
          cols = [];
        for (let k = 0; k < n; k++) cols.push(mix && k >= Math.ceil(n / 2) ? c2 : c1);
        S.L.push(
          dnFlags(S, { id: ++S.gid, p: 5, n, cols, ty, sd: Math.floor(S.rnd() * 2), f: Math.floor(S.rnd() * 6) }),
        );
      }
      S.nextC = (S.t < 8 ? 2.5 : 6.5) + S.rnd() * 3;
    }
    S.L.forEach(
      c =>
        (c.p -=
          dt *
          tyOf(c).line *
          (cf.calm || 1) *
          (1 - 0.08 * (S.up.bench || 0)) *
          (window.__dnPat2 ? __dnPat2(S) : 1) *
          __dnK(S, 'line', c)),
    );
    for (let i = S.L.length - 1; i >= 0; i--)
      if (S.L[i].p <= 0) {
        const gh = S.t >= S.T;
        S.L.splice(i, 1);
        if (!gh) {
          S.left++;
          S.stars = Math.max(0, S.stars - 1);
          S.score = Math.max(0, S.score - 50);
        }
        if (S.sel === i) {
          S.sel = -1;
          S.drag = null;
        } else if (S.sel > i) {
          S.sel--;
          if (S.drag) S.drag.i = S.sel;
        }
        dnPop(
          S,
          gh ? 'WENT HOME' : 'WALKED OUT  -50',
          L.line[0][0] + 24,
          L.line[Math.min(i, 5)][1] - (Math.abs(L.line[Math.min(i, 5)][1] - 12 - 68.6) < 6 ? 20 : 12),
          gh ? '#fff' : '#FF5A5A',
        );
        try {
          gnFx('thunk', { pitch: 0.7 });
        } catch (e) {
          report(e);
        }
      }
    S.tab.forEach((T, i) => {
      if (!T.c) return;
      const c = T.c,
        ty = tyOf(c);
      if (T.st === 'menu') {
        T.t -= dt * __dnK(S, 'menu');
        if (T.t <= 0) T.st = 'order';
      } else if (T.st === 'eat') {
        T.t -= dt * __dnK(S, 'eat');
        if (T.t <= 0) {
          dnAte(S, T, i, L);
          if (!T.c) return;
        }
      }
      if (
        T.st === 'order' ||
        T.st === 'wait' ||
        T.st === 'check' ||
        T.st === 'kitchen' ||
        T.st === 'kitchen0' ||
        T.st === 'baby'
      )
        c.p -=
          dt *
          ty.tab *
          (S.cfg.calm || 1) *
          (T.st === 'kitchen' || T.st === 'kitchen0' ? 0.55 : 1) *
          (c.critic ? 1.6 : 1) *
          (c.vip ? 1.7 : 1) *
          (1 - 0.07 * (S.up.snack || 0)) *
          __dnK(S, 'pat', T) *
          (window.__dnPat2 ? __dnPat2(S) : 1);
      c.p -= dt * dnNoise(S, i);
      if (c.p <= 0) {
        S.left++;
        S.stars = Math.max(0, S.stars - 1);
        S.score = Math.max(0, S.score - 50);
        dnPop(S, 'WALKED OUT  -50', L.tab[i][0], L.tab[i][1] - 30, '#FF5A5A');
        S.kit = S.kit.filter(k => k.i !== i);
        S.pass = S.pass.map(x => (x && x.i === i ? null : x));
        S.fl.forEach(F => {
          F.hand = F.hand.filter(h => h.i !== i);
          F.order = F.order.filter(o => o.i !== i);
        });
        T.c = null;
        T.st = 'free';
        T.hc = 0;
        S.chs = [null, null];
        try {
          gnFx('thunk', { pitch: 0.7 });
        } catch (e) {
          report(e);
        }
      }
    });
    dnWorld(S, L, dt, closed);
    window.__dnTick && __dnTick(S, L, dt);
    S.kit.forEach(k => (k.t -= dt * __dnK(S, 'kit', k)));
    for (let n = S.kit.length - 1; n >= 0; n--) {
      const k = S.kit[n];
      if (k.t <= 0) {
        const j = [0, 1, 2].find(j => !S.pass[j]);
        if (j !== undefined) {
          S.pass[j] = { i: k.i, f: k.f };
          window.__dnPassed && __dnPassed(S, k);
          S.kit.splice(n, 1);
          try {
            gnFx('beep', { vol: 0.4 });
          } catch (e) {
            report(e);
          }
        }
      }
    }
    S.fl.forEach((F, pi) => {
      S.ch = S.chs[pi];
      waitStep(S, L, F, pi, dt);
      S.chs[pi] = S.ch;
    });
  };
  D.step = function (S, dt) {
    if (S.phase === 'intro') {
      S.t = 0;
      return;
    }
    if (S.net && !netStep(S, dt)) return;
    sim(S, dt);
    dnAfter(S);
    if (S.over && S.net) netSend(S, true);
  };
  /* live link */
  const netStart = (S, role) => {
    S.net = { role, seq: 0, out: [], seen: 0, ot: 0, popn: 0, pn: 0, pl: [], last: 0, goAt: 0 };
    S.phase = 'lobby';
    const db = store.db,
      gid = ARS.gid;
    if (!db) return;
    try {
      S.net.my = db.doc('live/' + gid + '_' + me);
      S.net.unsub = db.doc('live/' + gid + '_' + other(me)).onSnapshot(
        s => {
          const d = s.exists ? s.data() : null;
          if (d && d.dn && ARS && ARS.S === S) netIn(S, d);
        },
        () => {},
      );
    } catch (e) {
      report(e);
    }
    netSend(S, true);
  };
  const snapOf = S =>
    JSON.stringify({
      W: D.lay(S).W,
      t: +S.t.toFixed(2),
      T: S.T,
      sc: S.score,
      st: S.stars,
      lv: S.lvl,
      lf: S.left,
      sv: S.served,
      L: S.L,
      tab: S.tab,
      pass: [0, 1, 2].map(j => S.pass[j] || null),
      kit: S.kit.length,
      pc: S.podCd > 0 ? 1 : 0,
      dc: S.drinkCd > 0 ? 1 : 0,
      tips: S.tips,
      run: S.run,
      sp: S.spill,
      ph: S.phase,
      go: S.net.goAt ? Math.max(0, S.net.goAt - performance.now()) : 0,
      over: S.over ? 1 : 0,
      cfg: S.cfg,
      pops: S.net.pl,
      fl: S.fl.map(F => ({
        x: +F.x.toFixed(1),
        y: +(F.y * S.H).toFixed(1),
        hand: F.hand,
        dish: F.dish,
        drink: F.drink,
        hc: F.hc ? 1 : 0,
        order: F.order,
        face: F.face || 1,
        walk: F.walk ? 1 : 0,
        who: F.who,
        q: F.q.map(q => ({ k: q.k, i: q.i == null ? -1 : q.i, j: q.j == null ? -1 : q.j, clr: q.clr ? 1 : 0 })),
      })),
    });
  const netSend = (S, force) => {
    const N = S.net;
    if (!N || !N.my) return;
    const n = performance.now(),
      host = N.role === 'host';
    if (!force && n - N.last < (host ? 150 : 900)) return;
    N.last = n;
    try {
      N.my
        .set(
          host
            ? { dn: 1, host: 1, lv: S.cfg.lv, at: Date.now(), s: snapOf(S) }
            : {
                dn: 1,
                host: 0,
                at: Date.now(),
                acts: JSON.stringify(N.out),
                up: JSON.stringify(window.__dnUpOut ? __dnUpOut() : dnProg().up || {}),
              },
        )
        .catch(() => {});
    } catch (e) {
      report(e);
    }
  };
  const netIn = (S, d) => {
    const N = S.net,
      fresh = !d.bye && Math.abs(Date.now() - d.at) < 8000;
    if (N.role === 'host') {
      if (d.host) {
        /* we both started one: p2 gives way and joins p1 */ if (fresh && S.phase === 'lobby' && me === 'p2') {
          N.role = 'guest';
          if (ARS.dn) ARS.dn.role = 'guest';
          S.meI = 1;
          S.fl[0].who = other(me);
          S.fl[1].who = me;
          S.q = S.fl[1].q;
          netSend(S, true);
        }
        return;
      }
      if (!fresh) return;
      N.ot = performance.now();
      if (d.up && !N.gup) {
        N.gup = 1;
        try {
          const u = JSON.parse(d.up);
          S.fl[1].up = u;
          (window.__dnRestUp || ['oven', 'snack', 'coffee', 'sign', 'menu']).forEach(
            k => (S.up[k] = Math.max(S.up[k] || 0, u[k] || 0)),
          );
          window.__dnEqMerge && __dnEqMerge(S, u);
        } catch (e) {
          report(e);
        }
      }
      if (S.phase !== 'play') return;
      let acts = [];
      try {
        acts = JSON.parse(d.acts || '[]');
      } catch (e) {
        report(e);
      }
      acts.forEach(a => {
        if (a.n > N.seen) {
          N.seen = a.n;
          doAct(S, a, 1);
        }
      });
      return;
    }
    if (!d.host || !d.s) return;
    if (d.bye) {
      N.gone = 1;
      return;
    }
    N.ot = performance.now();
    let z;
    try {
      z = JSON.parse(d.s);
    } catch (_) {
      return;
    }
    const selId = S.sel >= 0 && S.L[S.sel] ? S.L[S.sel].id : null;
    if (!S.cfg || S.cfg.lv !== z.cfg.lv || S.tab.length !== z.tab.length) S.cfg = z.cfg;
    const sx = D.lay(S).W / z.W;
    S.t = z.t;
    S.T = z.T;
    S.score = z.sc;
    S.stars = z.st;
    S.lvl = z.lv;
    S.left = z.lf;
    S.served = z.sv;
    S.L = z.L;
    S.tab = z.tab;
    S.pass = z.pass;
    S.kit = Array(z.kit).fill(0);
    S.podCd = z.pc;
    S.drinkCd = z.dc;
    S.tips = z.tips;
    S.run = (z.run || []).map(r => Object.assign(r, { x: r.x * sx }));
    S.spill = (z.sp || []).map(r => Object.assign(r, { x: r.x * sx }));
    S.phase = z.ph;
    N.go = z.go;
    z.fl.forEach((f, k) => {
      let F = S.fl[k];
      if (!F) {
        F = S.fl[k] = mkF(k, f.who);
        F.x = f.x * sx;
        F.y = f.y / S.H;
      }
      F.tx = f.x * sx;
      F.ty = f.y / S.H;
      if (Math.abs(F.tx - F.x) > 40) {
        F.x = F.tx;
        F.y = F.ty;
      }
      F.hand = f.hand;
      F.dish = f.dish;
      F.drink = f.drink;
      F.hc = f.hc;
      F.order = f.order;
      F.face = f.face;
      F.walk = f.walk;
      F.who = f.who;
      F.q = f.q;
    });
    S.flo = S.fl[0];
    S.q = S.fl[1] ? S.fl[1].q : [];
    S.sel = selId != null ? S.L.findIndex(c => c.id === selId) : -1;
    if (S.drag) {
      if (S.sel < 0) S.drag = null;
      else S.drag.i = S.sel;
    }
    (z.pops || []).forEach(p => {
      if (p.n > N.popn) {
        N.popn = p.n;
        (S.dp = S.dp || []).push({ s: p.s, x: p.x * sx, y: p.y, col: p.col, big: p.big, t: performance.now() });
      }
    });
    if (z.over) S.over = true;
  };
  /* returns true when this phone should run the game itself */
  const netStep = (S, dt) => {
    const N = S.net,
      n = performance.now();
    if (N.role === 'guest') {
      if (S.phase !== 'play') S.t = 0;
      S.fl.forEach(F => {
        if (F.tx == null) return;
        const k = Math.min(1, dt * 12);
        F.x += (F.tx - F.x) * k;
        F.y += (F.ty - F.y) * k;
      });
      netSend(S);
      return false;
    }
    if (S.phase === 'lobby') {
      S.t = 0;
      if (N.ot && n - N.ot < 4000) {
        S.phase = 'count';
        N.goAt = n + 3000;
      }
      netSend(S);
      return false;
    }
    if (S.phase === 'count') {
      S.t = 0;
      if (n >= N.goAt) {
        S.phase = 'play';
        N.goAt = 0;
      }
      netSend(S);
      return false;
    }
    netSend(S);
    return true;
  };
  const netStop = S => {
    const N = S && S.net;
    if (!N) return;
    try {
      N.unsub && N.unsub();
    } catch (e) {
      report(e);
    }
    try {
      N.my && N.my.set({ dn: 1, host: N.role === 'host' ? 1 : 0, at: 0, bye: 1 }).catch(() => {});
    } catch (e) {
      report(e);
    }
    S.net = null;
  };
  {
    const dp0 = window.dnPop;
    window.dnPop = (S, s, x, y, col, big) => {
      dp0(S, s, x, y, col, big);
      const N = S.net;
      if (N && N.role === 'host') {
        N.pl.push({ n: ++N.pn, s, x, y, col: col || null, big: big ? 1 : 0 });
        if (N.pl.length > 10) N.pl.shift();
      }
    };
  }

  /* Diner Dash extras */
  const UPS = [
    ['shoes', 'Fast shoes', 'Walk faster', 3],
    ['oven', 'Better oven', 'Food cooks faster', 3],
    ['tray', 'Big tray', 'Carry one more plate', 1],
    ['snack', 'Snack bowls', 'Tables stay patient longer', 3],
    ['bench', 'Comfy bench', 'The line stays patient longer', 3],
  ];
  const dnFlags = (S, g) => {
    const cf = S.cfg,
      r = S.rnd;
    if (cf.critic && !S.crit && S.t > S.T * 0.35) {
      S.crit = 1;
      g.critic = 1;
      g.n = 1;
      g.cols = [g.cols[0]];
      g.ty = 2;
      g.sd = 0;
      return g;
    }
    if (cf.baby && g.ty === 0 && g.n > 1 && g.n < 4 && r() < 0.35) g.baby = 1;
    else if (cf.noise && g.ty === 3 && r() < 0.45) g.loud = 1;
    else if (cf.noise && g.ty === 2 && r() < 0.5) g.book = 1;
    else if (cf.big && g.ty === 1 && r() < 0.35) g.big = 1;
    if (cf.vip && !g.baby && !g.loud && !g.book && !g.big && r() < 0.12) g.vip = 1;
    if (cf.party && g.n === 4 && !g.vip && !g.baby && r() < 0.3) g.party = 1;
    if (cf.thief && !g.baby && !g.vip && r() < 0.13) g.thief = 1;
    return window.__dnFlags2 ? window.__dnFlags2(S, g) : g;
  };
  const dnNoise = (S, i) => {
    const T = S.tab[i],
      cols = S.tab.length <= 4 ? 2 : S.tab.length <= 6 ? 3 : 4;
    let n = 0;
    S.tab.forEach((U, j) => {
      if (j === i || !U.c || U.ctr || T.ctr) return;
      const adj = (Math.abs(i - j) === 1 && Math.floor(i / cols) === Math.floor(j / cols)) || Math.abs(i - j) === cols;
      if (adj && (U.c.loud || (U.c.baby && U.c.p < 2.5))) n++;
    });
    return n && T.c.p > 1 ? n * 0.035 * (T.c.book ? 3 : 1) : 0;
  };
  const dnAte = (S, T, i, L) => {
    const c = T.c,
      [x, y] = L.tab[i];
    if (c.big && !c.b2) {
      c.b2 = 1;
      T.st = 'order';
      dnPop(S, 'SECONDS, PLEASE!', x, y - 30, '#FFD21F');
      return;
    }
    if (S.cfg.dessert && !c.des && !c.thief && !c.critic && (c.p >= 4 || c.party)) {
      c.des = 1;
      c.f = S.rnd() < 0.5 ? 2 : 6;
      T.st = 'order';
      dnPop(S, 'DESSERT!', x, y - 30, '#FF9BD0');
      return;
    }
    if (c.thief) {
      S.run.push({
        id: ++S.gid,
        x,
        y: y + 3,
        n: c.n,
        cols: c.cols,
        ty: c.ty,
        tip: Math.round(Math.max(1, c.p) * 7 * c.n * tyOf(c).tip),
      });
      T.c = null;
      T.st = 'dirty';
      T.hc = 0;
      dnPop(S, 'THIEF! TAP THEM!', x, y - 30, '#FF5A5A', true);
      try {
        gnFx('thunk', { pitch: 1.3 });
      } catch (e) {
        report(e);
      }
      return;
    }
    T.st = 'check';
  };
  const dnReview = (S, c, x, y) => {
    if (!c.critic) return;
    const pay = S.cfg.pay || 1;
    if (c.p >= 3.5) {
      if (S.stars < 3) {
        S.stars++;
        dnPop(S, 'GREAT REVIEW! STRIKE CLEARED', x, y - 40, '#FFE14A', true);
      } else {
        const b = Math.round(150 * pay);
        S.score += b;
        dnPop(S, 'GREAT REVIEW! +' + b, x, y - 40, '#FFE14A', true);
      }
    } else if (c.p < 2) {
      S.stars = Math.max(0, S.stars - 1);
      dnPop(S, 'BAD REVIEW. THAT IS A STRIKE', x, y - 40, '#FF5A5A', true);
    }
  };
  const dnSpot = (S, id, F) => {
    const s = S.spill.find(s => s.id === id);
    return s ? [s.x - 6, s.y] : [F.x, F.y * S.H];
  };
  const dnWorld = (S, L, dt, closed) => {
    const cf = S.cfg;
    for (let k = S.run.length - 1; k >= 0; k--) {
      const r = S.run[k];
      if (r.ph == null) {
        r.ph = 0;
        r.ay = [L.A1, L.A2, 98.5].reduce((a, b) => (Math.abs(b - r.y) < Math.abs(a - r.y) ? b : a));
      }
      const ex = L.line[3][0] + 9,
        tx = r.ph === 0 ? r.x : r.ph === 1 ? ex : L.W * 0.135,
        ty = r.ph === 2 ? 30 : r.ay;
      if (r.ph < 2 && Math.hypot(tx - r.x, ty - r.y) < 1.2) r.ph++;
      const dx = (r.ph === 0 ? r.x : r.ph === 1 ? ex : L.W * 0.135) - r.x,
        dy = (r.ph === 2 ? 30 : r.ay) - r.y,
        d = Math.hypot(dx, dy) || 0.001,
        v = dt * 15;
      if (r.ph === 2 && d <= v + 1) {
        S.run.splice(k, 1);
        dnPop(S, 'GOT AWAY!', L.W * 0.135 + 8, 34, '#FF5A5A');
        S.chs = [null, null];
      } else {
        r.x += (dx / d) * v;
        r.y += (dy / d) * v;
      }
    }
    if (cf.spill && !closed) {
      S.spT -= dt;
      if (S.spT <= 0) {
        S.spT = 22 + S.rnd() * 16;
        if (S.spill.length < 2) {
          const s = { id: ++S.gid, x: L.x0 + S.rnd() * (L.W * 0.9 - L.x0), y: S.rnd() < 0.5 ? L.A1 : L.A2 };
          S.spill.push(s);
          dnPop(S, 'SPILL!', s.x, s.y - 6, '#9BD8FF');
        }
      }
    }
  };
  const pill = (c, s, x, y, bg, fg) => {
    c.font = dnF(2.1, 900);
    const w = c.measureText(s).width + 3;
    c.fillStyle = bg;
    c.strokeStyle = OL;
    c.lineWidth = 0.3;
    c.beginPath();
    c.roundRect(x - w / 2, y - 2, w, 4, 2);
    c.fill();
    c.stroke();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = fg || '#fff';
    c.fillText(s, x, y + 0.1);
  };
  const tagOf = (g, st) =>
    g.shake && !g.shook
      ? ['MILKSHAKE', '#E0457B']
      : g.exec
        ? ['EXECUTIVE', '#1F4FA8']
        : g.gen
          ? ['BIG TIPPER', '#1F8A3B']
          : g.spec
            ? ['SPECIAL ORDER', '#D97F08']
            : g.fam && !g.baby
              ? ['FAMILY', '#2E9E5B']
              : g.critic
                ? ['CRITIC', '#2A2035']
                : g.loud
                  ? ['PHONE', '#7A3FC4']
                  : g.book
                    ? ['BOOKWORM', '#8A5A2E']
                    : g.baby
                      ? [st === 'baby' ? 'NEEDS HIGH CHAIR' : 'BABY', st === 'baby' ? '#E5322B' : '#2E9E5B']
                      : g.big
                        ? ['BIG EATER', '#D97F08']
                        : g.vip
                          ? ['VIP', '#B8860B']
                          : g.party
                            ? ['BIRTHDAY', '#E0457B']
                            : null;
  window.__dnFloor = (c, S, L, t) => {
    (S.spill || []).forEach(s => {
      c.fillStyle = 'rgba(110,190,240,.85)';
      c.strokeStyle = 'rgba(40,110,170,.7)';
      c.lineWidth = 0.4;
      c.beginPath();
      c.ellipse(s.x, s.y, 6.5, 2.6, 0, 0, 7);
      c.fill();
      c.stroke();
      c.beginPath();
      c.ellipse(s.x + 5, s.y + 1.6, 2.2, 1, 0, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)';
      c.beginPath();
      c.ellipse(s.x - 2, s.y - 0.8, 2, 0.6, -0.3, 0, 7);
      c.fill();
    });
    if (S.cfg && S.cfg.baby) {
      const hx = L.W * 0.255,
        ready = S.tab.some(T => T.st === 'baby') && !S.fl.some(F => F.hc);
      if (ready) {
        c.fillStyle = 'rgba(255,210,31,' + (0.45 + 0.3 * Math.sin(t / 200)) + ')';
        c.beginPath();
        c.ellipse(hx, 60, 6, 7.5, 0, 0, 7);
        c.fill();
      }
      spr(c, 'df_highchair', hx, 66, 7);
    }
  };
  window.__dnTop = (c, S, L, t) => {
    S.tab.forEach((T, i) => {
      const [x, y] = L.tab[i];
      if (T.hc) spr(c, 'df_highchair', x - 22.5, y - 9, 5.6);
      if (T.c) {
        const tg = tagOf(T.c, T.st),
          M = (S._tg = S._tg || {}),
          kk = 'T' + T.c.id;
        if (M[kk] == null) M[kk] = S.t;
        const ag = S.t - M[kk];
        if (tg && (T.st === 'baby' || ag < 4)) {
          c.globalAlpha = T.st === 'baby' ? 1 : Math.max(0, Math.min(1, (4 - ag) / 0.5));
          pill(c, tg[0], x, Math.min(y + 2.4, 95.4), tg[1]);
          c.globalAlpha = 1;
        }
      }
    });
    S.L.slice(0, 6).forEach((g, i) => {
      const tg = tagOf(g, ''),
        M = (S._tg = S._tg || {}),
        kk = 'L' + g.id;
      if (M[kk] == null) M[kk] = S.t;
      const ag = S.t - M[kk];
      if (false) {
        c.globalAlpha = Math.max(0, Math.min(1, (3.5 - ag) / 0.5));
        pill(c, tg[0], L.line[i][0], Math.min(L.line[i][1] - 1.2, 95.4), tg[1]);
        c.globalAlpha = 1;
      }
    });
    (S.run || []).forEach(r => {
      const bob = Math.abs(Math.sin(t / 70)) * 1.2;
      for (let k = r.n - 1; k >= 0; k--)
        spr(c, 'dn_t' + TY[r.ty].stand + r.cols[k], r.x + (k - (r.n - 1) / 2) * 4, r.y - bob, 6.6, 0, true);
      pill(c, 'THIEF! TAP!', r.x, r.y - 19 - bob, '#E5322B');
    });
    S.fl.forEach(F => {
      if (F.hc) spr(c, 'df_highchair', F.x + 7, F.y * S.H - 3, 5.4);
    });
  };
  /* drawing extras */
  window.__dnTag = (c, S, F, fk, fx, fy) => {
    if (S.fl.length < 2) return;
    c.strokeStyle = FCOL[fk];
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(fx, fy, 7, 2, 0, 0, 7);
    c.stroke();
    const nm = fk === S.meI ? 'YOU' : String(nameOf(F.who)).toUpperCase();
    c.font = dnF(2.2, 900);
    const w = c.measureText(nm).width + 3;
    c.fillStyle = FCOL[fk];
    c.beginPath();
    c.roundRect(fx - w / 2, fy - 27.6, w, 3.8, 1.9);
    c.fill();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText(nm, fx, fy - 25.6);
  };
  window.__dnClaims = (c, S, L) => {
    if (S.fl.length < 2) return;
    S.fl.forEach((F, fk) =>
      F.q.forEach(q => {
        if (q.k === 'tab' && L.tab[q.i]) {
          const [x, y] = L.tab[q.i];
          c.strokeStyle = FCOL[fk];
          c.lineWidth = 1.1;
          c.setLineDash([2.4, 1.6]);
          c.beginPath();
          c.roundRect(x - 20, y - 29, 40, 31, 5);
          c.stroke();
          c.setLineDash([]);
        } else if (q.k === 'pass' && L.pass[q.j]) {
          const [x, y] = L.pass[q.j];
          c.strokeStyle = FCOL[fk];
          c.lineWidth = 1;
          c.beginPath();
          c.arc(x, y - 3, 5.4, 0, 7);
          c.stroke();
        }
      }),
    );
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.strokeStyle = OL;
    c.lineWidth = 0.3;
    c.beginPath();
    c.roundRect(1.2, 14.8, W_(S, L), 9.4, 2);
    c.fill();
    c.stroke();
    S.fl.forEach((F, fk) => {
      c.fillStyle = FCOL[fk];
      c.beginPath();
      c.arc(3.4, 17.4 + fk * 4, 1.1, 0, 7);
      c.fill();
      c.font = dnF(2, 900);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillStyle = OL;
      c.fillText(String(S.tips[fk] || 0), 5.2, 17.5 + fk * 4);
    });
  };
  const W_ = (S, L) => 10.6;
  window.__dnGoal = S =>
    S.cfg && S.cfg.goal != null
      ? S.score >= S.cfg.goal
        ? 'EXPERT: ' + S.cfg.expert
        : 'GOAL: ' + S.cfg.goal
      : 'GOAL: ' + (GOAL + 750 * ((S.lvl || 1) - 1));
  const dnAfter = S => {
    const cf = S.cfg;
    if (!cf || cf.goal == null) return;
    const st = starsOf(cf, S.score);
    if (st > (S.goalHit || 0)) {
      S.goalHit = st;
      const W = D.lay(S).W;
      dnPop(S, st === 1 ? 'GOAL REACHED!' : st === 2 ? '2 STARS!' : '3 STARS!', W / 2, 46, '#FFE14A', true);
      S.flash = performance.now();
      try {
        gnFx('coin');
      } catch (e) {
        report(e);
      }
    }
  };
  /* first two levels: tell a new player what to tap next */
  const dnTut = (c, S, L, W, t) => {
    const F = S.fl[S.meI];
    let m = null,
      at = null;
    const T = st => S.tab.findIndex((x, i) => x.st === st && !(F.q || []).some(q => q.k === 'tab' && q.i === i));
    if (S.drag && S.drag.moved) {
      m = 'Drop them on a table';
      const i = T('free');
      if (i >= 0) at = [L.tab[i][0], L.tab[i][1] - 22];
    } else if (F.hand.length) {
      const i = F.hand[0].i;
      m = 'Tap table ' + (i + 1) + ' to serve';
      at = [L.tab[i][0], L.tab[i][1] - 24];
    } else if (F.order.length && T('order') < 0) {
      m = 'Tap the green ticket wheel';
      at = [L.clip[0], L.clip[1] - 16];
    } else if (T('order') >= 0) {
      const i = T('order');
      m = 'Tap the yellow card to take the order';
      at = [L.tab[i][0], L.tab[i][1] - 26];
    } else if (S.pass.some(x => x)) {
      const j = S.pass.findIndex(x => x);
      m = 'Food is up! Tap the dome';
      at = [L.pass[j][0], L.pass[j][1] - 14];
    } else if (T('check') >= 0) {
      const i = T('check');
      m = 'Tap the table to collect the tip';
      at = [L.tab[i][0], L.tab[i][1] - 24];
    } else if (F.dish >= 2 || (F.dish && T('dirty') < 0)) {
      m = 'Drop the dishes in the cart';
      at = [L.tub[0], L.tub[1] - 18];
    } else if (T('dirty') >= 0) {
      const i = T('dirty');
      m = 'Tap the dirty table to clear it';
      at = [L.tab[i][0], L.tab[i][1] - 24];
    } else if (S.L.length && T('free') >= 0) {
      m = 'Drag the customers to a table';
      at = [L.line[0][0], L.line[0][1] - 22];
    }
    if (!m || F.q.length) return;
    c.font = dnF(3.5, 900);
    const w = c.measureText(m).width + 7;
    const xr = Math.min(W - 2, L.tub[0] - 13);
    let bx = Math.max(L.x0 + w / 2, Math.min(xr - w / 2, W * 0.6));
    if (at && at[1] < 47 && Math.abs(at[0] - bx) < w / 2 + 6)
      bx = at[0] + 6.5 + w <= xr ? at[0] + 6.5 + w / 2 : at[0] - 6.5 - w / 2;
    bx = Math.max(w / 2 + 1, Math.min(W - w / 2 - 1, bx));
    c.fillStyle = 'rgba(30,22,40,.92)';
    c.beginPath();
    c.roundRect(bx - w / 2, 32.4, w, 7.4, 3.7);
    c.fill();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#FFE14A';
    c.fillText(m, bx, 36.1);
    if (at) {
      const b = Math.abs(Math.sin(t / 220)) * 2.4,
        x = at[0],
        y = at[1] - b;
      c.fillStyle = '#FFD21F';
      c.strokeStyle = '#2A2035';
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(x - 3, y - 5);
      c.lineTo(x + 3, y - 5);
      c.lineTo(x + 3, y - 1.5);
      c.lineTo(x + 5.2, y - 1.5);
      c.lineTo(x, y + 4);
      c.lineTo(x - 5.2, y - 1.5);
      c.lineTo(x - 3, y - 1.5);
      c.closePath();
      c.fill();
      c.stroke();
    }
  };
  D.rules = [
    'Most points wins. Each level is a short shift.',
    'Drag a group from the line onto a free table.',
    'When they wave, tap their table to take the order, then tap the ticket wheel.',
    'When their dome is up on the counter, tap it, then tap their table.',
    'When they finish, tap the table for the tip, then tap again to clear the dishes. Double-tap to do both in one trip.',
    'Hearts are patience. Tap the podium or the coffee maker to cheer people up. Out of hearts and they walk out. Three walk-outs shut the doors.',
    'Bonus: do the same job table after table, and seat people on chairs that match their clothes.',
    'Stars on the chalkboard light up as you pass each goal. One star opens the next level. New kinds of customers show up in later levels.',
    'Together: you both serve the same diner at the same time for one shared score.',
  ];
  window.__dnRate = S => (S.cfg && S.cfg.goal != null ? starsOf(S.cfg, S.score) : S.stars == null ? 3 : S.stars);
  window.__dnOver = (c, S, W, t) => {
    const cf = S.cfg || {},
      N = S.net,
      o = S.fl[1] ? nameOf(S.fl[S.meI ? 0 : 1].who) : '';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const dim = a => {
      c.fillStyle = 'rgba(20,14,26,' + a + ')';
      c.fillRect(0, 0, W, 100);
    };
    const card = h => __dnCard(c, S, W, t, h);
    if (S.phase === 'intro') card(innerWidth > innerHeight ? 'Tap to start' : 'Turn your phone sideways, then tap');
    else if (N && S.phase === 'lobby') {
      if (!store.db) {
        dim(0.74);
        c.font = dnF(7, 900);
        c.fillStyle = '#FFD21F';
        c.fillText('NO CONNECTION', W / 2, 46);
      } else card('WAITING FOR ' + String(o).toUpperCase() + ' TO TAP TOGETHER');
    } else if (N && S.phase === 'count')
      card(
        'STARTING IN ' + Math.max(1, Math.ceil((N.role === 'host' ? N.goAt - performance.now() : N.go || 0) / 1000)),
      );
    else if (S.over && cf.goal != null) __dnEnd(c, S, W, t);
    else {
      if (S.flash && performance.now() - S.flash < 500) {
        c.fillStyle = 'rgba(255,225,74,' + 0.28 * (1 - (performance.now() - S.flash) / 500) + ')';
        c.fillRect(0, 0, W, 100);
      }
      if (cf.goal != null && !N && cf.lv < 1 && S.phase === 'play') dnTut(c, S, D.lay(S), W, t);
      if (N && S.phase === 'play' && (N.gone || (N.ot && performance.now() - N.ot > 8000))) {
        c.fillStyle = 'rgba(30,22,40,.9)';
        c.beginPath();
        c.roundRect(W / 2 - 34, 2, 68, 6, 3);
        c.fill();
        c.font = dnF(2.6, 900);
        c.fillStyle = '#FF8A8A';
        c.fillText(String(o).toUpperCase() + ' LOST CONNECTION', W / 2, 5.1);
      }
    }
  };
  /* menus, start and finish */
  const startRun = dn => {
    const g = dn.g;
    delete dn.g;
    DNUI.pick = null;
    DNUI.res = null;
    ARS = { gid: g.id, key: 'diner', on: true, counts: false, seed: Math.floor(Math.random() * 1e9) + 1, dn };
    render();
  };
  const coGo = (g, lv) => {
    if (!store.db) {
      toast('Playing together needs you both online');
      return;
    }
    let done = false,
      un = null;
    try {
      un = store.db.doc('live/' + g.id + '_' + other(me)).onSnapshot(
        s => {
          if (done) return;
          done = true;
          setTimeout(() => {
            try {
              un && un();
            } catch (e) {
              report(e);
            }
          }, 0);
          const d = s.exists ? s.data() : null;
          if (d && d.dn && d.host && !d.bye && Math.abs(Date.now() - d.at) < 6000)
            startRun({ mode: 'co', role: 'guest', lv: d.lv || 0, g });
          else if (lv == null) {
            DNUI.pick = 'co';
            DNUI.res = null;
            render();
          } else startRun({ mode: 'co', role: 'host', lv, g });
        },
        () => toast('Could not connect'),
      );
    } catch (_) {
      toast('Could not connect');
    }
  };
  window.dnDone = (g, dn, S) => {
    const cf = S.cfg,
      st = starsOf(cf, S.score),
      P = dnProg(),
      M = (P[dn.mode] = P[dn.mode] || { u: 0, b: {} });
    M.s = M.s || {};
    const was = M.b[cf.lv] || 0,
      ws = M.s[cf.lv] || 0,
      perfect = st > 0 && !S.left;
    P.streak = perfect ? (P.streak || 0) + 1 : 0;
    const sk = Math.min(5, P.streak),
      done10 = st > 0 && cf.k === 9 && !was,
      bonus = done10 ? 500 * (cf.r + 1) : 0,
      coins = Math.round((S.score / 10 / (1 + cf.r * 0.75)) * (1 + sk * 0.05)) + bonus;
    M.b[cf.lv] = Math.max(was, S.score);
    M.s[cf.lv] = Math.max(ws, st);
    P.coins = (P.coins || 0) + coins;
    if (st && cf.lv < 50) M.u = Math.max(M.u || 0, Math.min(49, cf.lv + 1));
    try {
      localStorage.setItem('gn-diner-prog', JSON.stringify(P));
    } catch (e) {
      report(e);
    }
    DNUI.res = {
      lv: cf.lv,
      score: S.score,
      goal: cf.goal,
      g2: cf.g2,
      expert: cf.expert,
      st,
      ws,
      best: was,
      coins,
      perfect,
      streak: P.streak,
      bonus,
      left: S.left,
      served: S.served,
      mode: dn.mode,
      tips: S.tips,
      names: S.fl.map(F => F.who),
    };
    DNUI.pick = dn.mode;
    netStop(S);
    try {
      gnSfx(st ? 'win' : 'lose');
    } catch (e) {
      report(e);
    }
  };
  const stars3 = (n, sz) =>
    `<span style="letter-spacing:1px;font-size:${sz || '1em'}">${[0, 1, 2].map(k => `<span style="color:${k < n ? '#F5B800' : '#D8D5DF'}">★</span>`).join('')}</span>`;
  const upCost = (lv, k) =>
    (window.DINER_UPGRADES && window.DINER_UPGRADES[k]
      ? window.DINER_UPGRADES[k]
      : k === 'tray'
        ? [600, 1500]
        : [150, 400, 900, 1600, 2500])[lv] || 9999;
  {
    const GD = G.diner,
      ov = GD.view,
      oa = GD.act;
    GD.view = function (g) {
      const playing = ARS && ARS.gid === g.id && ARS.on,
        html = ov.call(this, g);
      if (playing) return html;
      const i = html.indexOf('<div class="arccard">');
      if (i < 0) return html;
      const hd = m =>
        html
          .slice(0, i)
          .replace(/(<span class="tcap[^"]*">)[^<]*/, '$1' + (m === 'co' ? 'TOGETHER' : 'ON MY OWN'))
          .replace(
            /(<small class="tnote">)[^<]*/,
            '$1' + (m === 'co' ? 'One diner, two waitresses, one score' : '60 levels. 3 stars each.'),
          );
      if (DNUI.res) return hd(DNUI.res.mode) + '<div class="arccard">' + __dnMenu.result() + '</div></div>';
      if (DNUI.pick) return hd(DNUI.pick) + '<div class="arccard">' + __dnMenu.picker(DNUI.pick) + '</div></div>';
      return html
        .replace(/(<span class="tcap[^"]*">)[^<]*/, '$1DINER RUSH')
        .replace(/(<small class="tnote">)[^<]*/, '$1Pick how you want to play')
        .replace(/(<div class="arccard">[\s\S]*?)<p>[\s\S]*?<\/p>/, (m, a) => a + __dnMenu.homeCard());
    };
    GD.act = async function (a, t, g) {
      if (a === 'diner-solo' && g) {
        DNUI.pick = 'solo';
        DNUI.res = null;
        DNUI.open = null;
        render();
        return;
      }
      if (a === 'diner-back') {
        DNUI.pick = null;
        DNUI.res = null;
        render();
        return;
      }
      if (a === 'diner-levels') {
        DNUI.res = null;
        DNUI.open = null;
        render();
        return;
      }
      if (a === 'diner-rest') {
        const r = +t.dataset.r || 0;
        DNUI.open = DNUI.open === r ? -1 : r;
        render();
        return;
      }
      if (a === 'diner-buy') {
        const P = dnProg(),
          up = (P.up = P.up || {}),
          u = UPS.find(x => x[0] === t.dataset.u);
        if (!u) return;
        const lv = up[u[0]] || 0,
          cost = upCost(lv, u[0]);
        if (lv < u[3] && (P.coins || 0) >= cost) {
          P.coins -= cost;
          up[u[0]] = lv + 1;
          try {
            localStorage.setItem('gn-diner-prog', JSON.stringify(P));
          } catch (e) {
            report(e);
          }
          try {
            gnSfx('ding');
          } catch (e) {
            report(e);
          }
        }
        render();
        return;
      }
      if (a === 'diner-co' && g) {
        coGo(g, null);
        return;
      }
      if ((a === 'diner-go' || a === 'diner-lvl') && g && DNUI.pick) {
        const lv = Math.max(0, Math.min(NLV - 1, +t.dataset.l || 0));
        if (DNUI.pick === 'co') coGo(g, lv);
        else startRun({ mode: 'solo', role: 'host', lv, g });
        return;
      }
      if (a === 'diner-quit' && ARS && ARS.dn) {
        const S = ARS.S,
          m = ARS.dn.mode;
        if (S && S.net) netStop(S);
        ARS = null;
        DNUI.res = null;
        DNUI.pick = m;
        render();
        return;
      }
      return oa.call(this, a, t, g);
    };
  }
  /* Diner Dash design and interface passes */
  const HUDT = {
    ink: '#2A2035',
    gold: '#FFD21F',
    chalk: '#2F3B36',
    chalkTx: '#EAF6EE',
    mint: '#8FE3F0',
    red: '#E5322B',
    green: '#3DB65A',
  };
  const fmtT = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const star5 = (c, x, y, r, fill, stroke, lw) => {
    c.beginPath();
    for (let j = 0; j < 10; j++) {
      const q = j % 2 ? r * 0.45 : r,
        a = -Math.PI / 2 + (j * Math.PI) / 5;
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw || 0.35;
      c.stroke();
    }
  };
  /* where a queued job points, so the player sees her plan on the room itself */
  const qSpot = (S, L, q) =>
    q.k === 'tab'
      ? [L.tab[q.i][0] - 9.5, L.tab[q.i][1] - 21]
      : q.k === 'clip'
        ? [L.clip[0] + 6, L.clip[1] - 13]
        : q.k === 'tub'
          ? [L.tub[0] + 8, L.tub[1] - 17]
          : q.k === 'pod'
            ? [L.pod[0] + 5, L.pod[1] - 13]
            : q.k === 'drink'
              ? [L.x1 - 1.5, L.K - 20]
              : q.k === 'pass'
                ? [L.pass[q.j][0] - 5, L.pass[q.j][1] - 6]
                : q.k === 'hc'
                  ? [L.W * 0.255 + 5, 57]
                  : q.k === 'mop'
                    ? (() => {
                        const s = S.spill.find(s => s.id === q.i);
                        return s ? [s.x, s.y - 4] : null;
                      })()
                    : null;
  window.__dnQueue = (c, S, L) => {
    try {
      S.fl.forEach(F => {
        if (F.walk) return;
        const fy = F.y * S.H;
        L.tab.forEach(([tx, ty], i) => {
          if (Math.abs(F.x - tx) < 8 && Math.abs(fy - (ty + 2.5)) < 4) {
            const bx = F.x + 8.5,
              by = fy - 21;
            c.save();
            c.translate(bx, by);
            c.rotate(0.12);
            c.fillStyle = 'rgba(0,0,0,.25)';
            c.beginPath();
            c.roundRect(-2.9, -3.1, 6.4, 7, 0.8);
            c.fill();
            c.fillStyle = '#FFE14A';
            c.strokeStyle = '#2A2035';
            c.lineWidth = 0.45;
            c.beginPath();
            c.roundRect(-3.2, -3.5, 6.4, 7, 0.8);
            c.fill();
            c.stroke();
            c.font = dnF(4.8, 900);
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = '#2A2035';
            c.fillText(String(i + 1), 0, 0.1);
            c.restore();
          }
        });
      });
    } catch (e) {
      report(e);
    }
    const F = S.fl[S.meI];
    if (!F) return;
    F.q.forEach((q, k) => {
      const p = qSpot(S, L, q);
      if (!p) return;
      const r = k ? 2.1 : 2.5;
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.beginPath();
      c.arc(p[0] + 0.3, p[1] + 0.5, r, 0, 7);
      c.fill();
      c.fillStyle = k ? '#fff' : HUDT.gold;
      c.strokeStyle = HUDT.ink;
      c.lineWidth = 0.45;
      c.beginPath();
      c.arc(p[0], p[1], r, 0, 7);
      c.fill();
      c.stroke();
      c.font = dnF(k ? 2.5 : 3, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = HUDT.ink;
      c.fillText(String(k + 1), p[0], p[1] + 0.15);
    });
  };
  /* a soft pulsing ring on the thing your hands are full for */
  window.__dnGlow = (c, S, L, t) => {
    const F = S.fl[S.meI];
    if (!F || S.phase !== 'play') return;
    const a = 0.55 + 0.35 * Math.sin(t / 180),
      ring = (x, y, rx, ry) => {
        c.strokeStyle = 'rgba(255,210,31,' + a + ')';
        c.lineWidth = 1.1;
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, 7);
        c.stroke();
      };
    if (F.order.length && !F.q.some(q => q.k === 'clip')) ring(L.clip[0], L.clip[1] - 6, 8, 9);
    if (F.dish && !F.q.some(q => q.k === 'tub')) ring(L.tub[0], L.tub[1] - 8, 12, 10);
  };
  window.__dnNs =
    window.__dnNs ||
    (() => {
      const m = new Map();
      return n => {
        let v = m.get(n);
        if (v === undefined) {
          if (m.size > 400) m.clear();
          v = n.toLocaleString();
          m.set(n, v);
        }
        return v;
      };
    })();
  window.__dnHud = (c, S, L, W, t) => {
    const cf = S.cfg || {},
      lv = cf.goal != null,
      px = W - 45,
      sc = S.score;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    /* tip jar + chalkboard */
    spr(c, 'dn_jar', px - 5.5, 15, 9.5);
    c.fillStyle = '#5A4634';
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.5;
    c.beginPath();
    c.roundRect(px, 1.5, 29, 15, 1.8);
    c.fill();
    c.stroke();
    c.fillStyle = HUDT.chalk;
    c.beginPath();
    c.roundRect(px + 1.3, 2.8, 26.4, 12.4, 1.1);
    c.fill();
    if (lv) {
      const st = starsOf(cf, sc),
        nx = st === 0 ? cf.goal : st === 1 ? cf.g2 : st === 2 ? cf.expert : null,
        bx = px + 3.2,
        bw = 22.6,
        by = 11.2,
        fr = Math.min(1, sc / cf.expert);
      c.font = dnF(5.4, 900);
      c.fillStyle = '#FFE14A';
      c.fillText(__dnNs(sc), px + 14.5, 6.4);
      c.fillStyle = 'rgba(255,255,255,.16)';
      c.beginPath();
      c.roundRect(bx, by - 0.9, bw, 1.8, 0.9);
      c.fill();
      if (fr > 0) {
        c.fillStyle = st >= 3 ? '#7CFF8A' : '#FFD21F';
        c.beginPath();
        c.roundRect(bx, by - 0.9, Math.max(1.8, bw * fr), 1.8, 0.9);
        c.fill();
      }
      [cf.goal, cf.g2, cf.expert].forEach((g, k) => {
        const x = bx + (bw * g) / cf.expert,
          on = sc >= g,
          pop = on && S.flash && S.goalHit === k + 1 ? Math.max(0, 1 - (performance.now() - S.flash) / 500) : 0;
        star5(c, x, by, 1.9 + pop * 1.6, on ? HUDT.gold : '#56645C', on ? HUDT.ink : 'rgba(255,255,255,.35)', 0.3);
      });
      c.font = dnF(2.45, 900);
      c.fillStyle = HUDT.mint;
      c.fillText(nx ? 'NEXT STAR ' + __dnNs(nx) : 'ALL 3 STARS!', px + 14.5, 14);
    } else {
      c.font = dnF(2.5, 900);
      c.fillStyle = HUDT.mint;
      c.fillText(__dnGoal(S), px + 14.5, 5.8);
      c.font = dnF(5, 900);
      c.fillStyle = '#FFE14A';
      c.fillText(String(sc), px + 14.5, 10.8);
    }
    /* strikes (walk-outs) under the board; in the match game these are the three lives */
    {
      const n = S.stars == null ? 3 : S.stars;
      c.fillStyle = 'rgba(255,255,255,.92)';
      c.strokeStyle = HUDT.ink;
      c.lineWidth = 0.3;
      c.beginPath();
      c.roundRect(px - 0.6, 17, 29.4, 5.2, 2.6);
      c.fill();
      c.stroke();
      c.font = dnF(2.3, 900);
      c.textAlign = 'left';
      c.fillStyle = HUDT.ink;
      c.fillText('WALK-OUTS', px + 1.2, 19.7);
      c.textAlign = 'center';
      for (let k = 0; k < 3; k++) {
        const x = px + 18.8 + k * 4.1,
          y = 19.6,
          lost = k < 3 - n;
        c.fillStyle = lost ? HUDT.red : '#fff';
        c.strokeStyle = HUDT.ink;
        c.lineWidth = 0.4;
        c.beginPath();
        c.arc(x, y, 1.9, 0, 7);
        c.fill();
        c.stroke();
        if (lost) {
          c.strokeStyle = '#fff';
          c.lineWidth = 0.6;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(x - 0.85, y - 0.85);
          c.lineTo(x + 0.85, y + 0.85);
          c.moveTo(x + 0.85, y - 0.85);
          c.lineTo(x - 0.85, y + 0.85);
          c.stroke();
        }
      }
    }
    /* level note */
    c.save();
    c.translate(8, 7.6);
    c.rotate(-0.06);
    c.fillStyle = '#FFF2A8';
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.4;
    c.beginPath();
    c.roundRect(-5.6, -5.6, 11.2, 11.4, 0.8);
    c.fill();
    c.stroke();
    c.fillStyle = HUDT.red;
    c.beginPath();
    c.arc(0, -5.2, 0.9, 0, 7);
    c.fill();
    c.fillStyle = HUDT.ink;
    c.font = dnF(2.35, 900);
    c.fillText('LEVEL', 0, -2.5);
    c.font = dnF(5, 900);
    c.fillText(String(S.lvl || 1), 0, 2.2);
    c.restore();
    /* round clock: fills orange as the shift runs out, time under it */
    {
      if (!S._ofT) {
        S._ofT = t - 700;
        S._of = S._of || 0;
      } else if (t - S._ofT > 1000) {
        S._ofT = t;
        try {
          const cv = c.canvas,
            r = cv.getBoundingClientRect();
          S._of = geo(S).rot ? Math.max(0, (r.bottom - innerHeight) / (cv.clientWidth / 100)) : 0;
        } catch (_) {
          S._of = 0;
        }
      }
      const fr = Math.min(1, S.t / S.T),
        cx = W - 8.6 - (S._of || 0),
        cy = 8.4,
        r = 6.6,
        left = Math.max(0, Math.ceil(S.T - S.t)),
        hot = left <= 15 && left > 0,
        s = hot ? 1 + 0.06 * Math.sin(t / 90) : 1;
      c.save();
      c.translate(cx, cy);
      c.scale(s, s);
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.beginPath();
      c.arc(0.4, 0.8, r + 0.6, 0, 7);
      c.fill();
      c.fillStyle = '#F7F3EA';
      c.strokeStyle = HUDT.ink;
      c.lineWidth = 0.6;
      c.beginPath();
      c.arc(0, 0, r + 0.6, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = hot ? HUDT.red : '#F3A93B';
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, r - 0.5, -Math.PI / 2, -Math.PI / 2 + fr * Math.PI * 2);
      c.closePath();
      c.fill();
      c.strokeStyle = HUDT.ink;
      c.lineWidth = 0.35;
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        c.beginPath();
        c.moveTo(Math.cos(a) * (r - 0.2), Math.sin(a) * (r - 0.2));
        c.lineTo(Math.cos(a) * (r - 1.2), Math.sin(a) * (r - 1.2));
        c.stroke();
      }
      c.strokeStyle = HUDT.ink;
      c.lineWidth = 0.7;
      c.lineCap = 'round';
      const ha = -Math.PI / 2 + fr * Math.PI * 2;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(Math.cos(ha) * (r - 1.6), Math.sin(ha) * (r - 1.6));
      c.stroke();
      c.fillStyle = HUDT.ink;
      c.beginPath();
      c.arc(0, 0, 0.8, 0, 7);
      c.fill();
      c.restore();
      c.fillStyle = '#fff';
      c.strokeStyle = HUDT.ink;
      c.lineWidth = 0.4;
      c.beginPath();
      c.roundRect(cx - 6.4, cy + 8.2, 12.8, 5.4, 2.7);
      c.fill();
      c.stroke();
      c.font = dnF(3, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = hot ? HUDT.red : HUDT.ink;
      c.fillText(left > 0 ? fmtT(left) : ((c.font = dnF(2.5, 900)), 'CLOSED'), cx, cy + 11);
    }
    /* the stop button lives in the bottom-left corner in both phone positions */
    {
      const b = document.querySelector('.cpmenu');
      if (b && b.style.position !== 'fixed' && b.dataset.dn !== '1') {
        b.dataset.dn = '1';
        b.style.left = '6px';
        b.style.top = '6px';
        b.style.transform = 'rotate(90deg)';
      }
    }
  };
  /* signs on the things you tap, a ripple where you tapped */
  {
    const od = D.down;
    D.down = function (S, p0) {
      try {
        const p = toL(S, p0);
        (S.rip = S.rip || []).push({ x: p.x, y: p.y, t: performance.now() });
        if (S.rip.length > 6) S.rip.shift();
      } catch (e) {
        report(e);
      }
      return od.call(this, S, p0);
    };
  }
  const __plW = new Map();
  const plaque = (c, s, x, y) => {
    c.font = dnF(2.75, 900);
    let w = __plW.get(s);
    if (w === undefined) {
      w = c.measureText(s).width + 3;
      __plW.set(s, w);
    }
    c.fillStyle = 'rgba(255,255,255,.96)';
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.35;
    c.beginPath();
    c.roundRect(x - w / 2, y - 2.45, w, 4.9, 1.3);
    c.fill();
    c.stroke();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = HUDT.ink;
    c.fillText(s, x, y + 0.1);
  };
  window.__dnSigns = (c, S, L, t) => {
    const K = L.K;
    plaque(c, 'ORDERS', L.clip[0], K - 4.1);
    plaque(c, 'PICK UP', (L.pass[0][0] + L.pass[2][0]) / 2, K - 4.1);
    plaque(c, 'COFFEE', L.x1 - 6, K - 4.1);
    plaque(c, 'DISHES', L.tub[0], L.tub[1] - 8.7);
    if (S.cfg && S.cfg.baby) plaque(c, 'HIGH CHAIRS', L.W * 0.255, 68.6);
    (S.rip || []).forEach(r => {
      const e = (performance.now() - r.t) / 380;
      if (e > 1) return;
      c.strokeStyle = 'rgba(255,190,40,' + 0.95 * (1 - e) + ')';
      c.lineWidth = 1.2 * (1 - e) + 0.3;
      c.beginPath();
      c.arc(r.x, r.y, 2 + e * 6, 0, 7);
      c.stroke();
      c.strokeStyle = 'rgba(42,32,53,' + 0.35 * (1 - e) + ')';
      c.lineWidth = 0.3;
      c.beginPath();
      c.arc(r.x, r.y, 2.6 + e * 6, 0, 7);
      c.stroke();
    });
  };
  /* the level card and the end card are real panels now */
  const panel = (c, x, y, w, h, r, fill) => {
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.beginPath();
    c.roundRect(x + 0.9, y + 1.6, w, h, r);
    c.fill();
    c.fillStyle = fill || '#FFF9EC';
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.7;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
    c.stroke();
  };
  const dnCard = (c, S, W, t, hint) => {
    const cf = S.cfg || {},
      R = REST[cf.r || 0],
      nw = NEWS[cf.lv],
      cw = Math.min(W - 20, 132),
      ch = nw ? 80 : cf.kind ? 66 : 58,
      cx = W / 2,
      x0 = cx - cw / 2,
      y0 = (100 - ch) / 2,
      band = R.stripe || '#D7262E';
    c.fillStyle = 'rgba(20,14,26,.6)';
    c.fillRect(-60, 0, W + 120, 100);
    panel(c, x0, y0, cw, ch, 5);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.save();
    c.beginPath();
    c.roundRect(x0, y0, cw, ch, 5);
    c.clip();
    c.fillStyle = band;
    c.fillRect(x0, y0, cw, 12.5);
    c.fillStyle = 'rgba(255,255,255,.14)';
    for (let x = x0; x < x0 + cw; x += 6) c.fillRect(x, y0, 3, 12.5);
    c.restore();
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(x0, y0 + 12.5);
    c.lineTo(x0 + cw, y0 + 12.5);
    c.stroke();
    c.font = dnF(3.6, 900);
    c.fillStyle = '#fff';
    c.lineWidth = 0.9;
    c.strokeStyle = 'rgba(0,0,0,.35)';
    const nm = R.name.toUpperCase() + (cf.co ? '  ·  TOGETHER' : '');
    c.strokeText(nm, cx, y0 + 6.5);
    c.fillText(nm, cx, y0 + 6.5);
    c.font = dnF(9.5, 900);
    c.fillStyle = HUDT.ink;
    c.fillText('LEVEL ' + ((cf.k || 0) + 1), cx, y0 + 22.5);
    if (cf.kind) {
      const s =
        cf.kind === 'fin'
          ? 'FINALE  ·  THE BIGGEST SHIFT'
          : cf.kind === 'rush'
            ? 'RUSH HOUR  ·  SHORT AND BUSY'
            : 'GRAND NIGHT  ·  A LONG, BIG SHIFT';
      c.font = dnF(2.5, 900);
      const w = c.measureText(s).width + 5;
      c.fillStyle = cf.kind === 'rush' ? '#E5322B' : '#7A3FC4';
      c.beginPath();
      c.roundRect(cx - w / 2, y0 + 28.2, w, 4.6, 2.3);
      c.fill();
      c.fillStyle = '#fff';
      c.fillText(s, cx, y0 + 30.6);
    }
    const gy = y0 + (cf.kind ? 35 : 31.5);
    [cf.goal, cf.g2, cf.expert].forEach((g, k) => {
      const x = cx + (k - 1) * 36;
      c.fillStyle = '#fff';
      c.strokeStyle = '#D9CDB0';
      c.lineWidth = 0.5;
      c.beginPath();
      c.roundRect(x - 16, gy, 32, 13, 3);
      c.fill();
      c.stroke();
      for (let j = 0; j < 3; j++)
        star5(c, x + (j - 1) * 5, gy + 4.2, 2.1, j <= k ? HUDT.gold : '#E6E0D0', j <= k ? HUDT.ink : null, 0.3);
      c.font = dnF(4.2, 900);
      c.fillStyle = HUDT.ink;
      c.fillText(g.toLocaleString(), x, gy + 9.6);
    });
    if (nw) {
      const ny = gy + 16;
      c.fillStyle = '#FFF1B8';
      c.strokeStyle = '#E7B84B';
      c.lineWidth = 0.5;
      c.beginPath();
      c.roundRect(x0 + 6, ny, cw - 12, 12.5, 3);
      c.fill();
      c.stroke();
      c.fillStyle = HUDT.red;
      c.beginPath();
      c.roundRect(x0 + 9, ny - 1.8, 11, 4, 2);
      c.fill();
      c.font = dnF(2.3, 900);
      c.fillStyle = '#fff';
      c.fillText('NEW', x0 + 14.5, ny + 0.3);
      c.font = dnF(2.9, 900);
      c.fillStyle = HUDT.ink;
      const lines = [];
      {
        const ws = nw.split(' ');
        let ln = '';
        ws.forEach(w => {
          const q = ln ? ln + ' ' + w : w;
          if (c.measureText(q).width > cw - 22 && ln) {
            lines.push(ln);
            ln = w;
          } else ln = q;
        });
        if (ln) lines.push(ln);
      }
      lines
        .slice(0, 2)
        .forEach((ln, i) => c.fillText(ln, cx, ny + 6.6 + (i - (Math.min(2, lines.length) - 1) / 2) * 3.9));
    }
    const bw = Math.min(cw - 14, c.measureText('').width + (hint.length > 16 ? 104 : 64)),
      by = y0 + ch - 11.5,
      p = 1 + 0.025 * Math.sin(t / 240);
    c.save();
    c.translate(cx, by + 4);
    c.scale(p, p);
    /* dnstart: Lavi Ink, no yellow buttons */ c.fillStyle = '#15171F';
    c.beginPath();
    c.roundRect(-bw / 2, -3.3, bw, 8.4, 4.2);
    c.fill();
    c.fillStyle = '#2A2D3A';
    c.beginPath();
    c.roundRect(-bw / 2, -4.2, bw, 8.4, 4.2);
    c.fill();
    c.font = dnF(hint.length > 26 ? 2.7 : 3.4, 900);
    c.fillStyle = '#fff';
    c.fillText(hint, 0, 0.1);
    c.restore();
  };
  const dnEnd = (c, S, W, t) => {
    const cf = S.cfg,
      st = starsOf(cf, S.score),
      cw = 110,
      ch = 46,
      x0 = W / 2 - cw / 2,
      y0 = 27;
    c.fillStyle = 'rgba(20,14,26,.6)';
    c.fillRect(-60, 0, W + 120, 100);
    panel(c, x0, y0, cw, ch, 5);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = dnF(6.4, 900);
    c.fillStyle = st ? '#1F8A3B' : HUDT.red;
    c.fillText(
      st === 3
        ? S.left
          ? 'THREE STARS!'
          : 'PERFECT SHIFT!'
        : st
          ? 'LEVEL COMPLETE!'
          : S.score >= ((S.cfg && S.cfg.goal) || 0) * 0.75
            ? 'SO CLOSE!'
            : 'SHIFT OVER',
      W / 2,
      y0 + 11,
    );
    for (let k = 0; k < 3; k++)
      star5(c, W / 2 + (k - 1) * 15, y0 + 25, 6, k < st ? HUDT.gold : '#E6E0D0', HUDT.ink, 0.5);
    c.font = dnF(4, 900);
    c.fillStyle = HUDT.ink;
    c.fillText(S.score.toLocaleString(), W / 2, y0 + 38.5);
  };
  /* menus */
  const UPICO = {
    shoes:
      '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true"><path d="M3 15c3 0 5-2 6-5l3 1c1 2 3 3 6 3 2 0 3 1 3 3v1H3z" fill="#4C8DF0" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 18h18" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    oven: '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true"><path d="M12 3c3 4 6 6 6 11a6 6 0 01-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-2 0-5 0-7z" fill="#FF8A1F" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    tray: '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true"><ellipse cx="12" cy="16" rx="9" ry="3" fill="#C9D2D9" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 15a7 7 0 0114 0z" fill="#E8EDF1" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="7.5" r="1.3" fill="#2A2035"/></svg>',
    snack:
      '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true"><path d="M3 11h18l-2 8H5z" fill="#F5B800" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8" cy="9" r="2.4" fill="#C8752B" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="13" cy="8" r="2.4" fill="#C8752B" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="17" cy="9.5" r="2" fill="#C8752B" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    bench:
      '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true"><rect x="3" y="8" width="18" height="6" rx="2" fill="#E0457B" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><rect x="3" y="13" width="18" height="4" rx="1.5" fill="#FF6FB0" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 17v3M19 17v3" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  };
  const tile = (act, ico, ttl, sub, extra) =>
    `<button data-act="${act}" style="display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:2px solid #2A2035;border-radius:18px;background:#fff;padding:12px 14px;margin:0 0 8px;font:inherit;color:#2A2035;box-shadow:0 3px 0 #2A2035;cursor:pointer"><span style="font-size:1.7rem;line-height:1">${ico}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:1.05rem">${ttl}</b><small style="display:block;color:#6C6A78;font-weight:700">${sub}</small></span>${extra || ''}<span style="font-weight:900;font-size:1.2rem">›</span></button>`;
  const wkF5 = n => {
    if (typeof ava !== 'function') return n > 1 ? '👯' : '🍽️';
    const o = me === 'p2' ? 'p1' : 'p2';
    return `<span class="wk5f"><i>${ava(me)}</i>${n > 1 ? `<i>${ava(o)}</i>` : ''}</span>`;
  };
  const homeCard = () => {
    const P = dnProg(),
      tot = m => Object.values((P[m] || {}).s || {}).reduce((a, b) => a + b, 0),
      pill = n =>
        `<span style="background:#FFF5CC;border-radius:99px;padding:3px 9px;font-weight:900;font-size:.8rem;white-space:nowrap">★ ${n}</span>`;
    return `<div style="width:100%;margin:6px 0 4px">${tile('diner-solo', wkF5(1), 'On my own', '60 levels in 5 restaurants', pill(tot('solo') + ' / 180'))}${tile('diner-co', wkF5(2), 'Together', 'One diner, two waitresses, live', pill(tot('co') + ' / 180'))}</div><div style="font-weight:900;font-size:.72rem;letter-spacing:.08em;color:#7A7688;text-transform:uppercase;margin:8px 0 6px">Or a quick match</div><p style="margin:0 0 8px">You each play the same 2 minute shift. Higher score wins.</p>`;
  };
  const picker2 = mode => {
    const P = dnProg(),
      M = P[mode] || { u: 0, b: {} },
      S_ = M.s || {},
      u = Math.min(NLV - 1, M.u || 0),
      up = P.up || {},
      coins = P.coins || 0,
      tot = Object.values(S_).reduce((a, b) => a + b, 0),
      cr = Math.floor(u / 10),
      openR = DNUI.open == null ? cr : DNUI.open;
    let h = `<h3 style="margin-bottom:2px">${mode === 'co' ? 'Play together' : 'Play on my own'}</h3><p style="margin:0 0 10px">${stars3(3)} <b>${tot}</b> of ${NLV * 3}${(P.streak || 0) > 1 ? ` &nbsp;·&nbsp; 🔥 ${P.streak} perfect in a row` : ''}</p>
  <button class="btn arcplay" style="width:100%" data-act="diner-go" data-l="${u}"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>${u ? 'Continue' : 'Start'} &nbsp;·&nbsp; ${esc(REST[cr].name)} ${(u % 10) + 1}</button>${mode === 'co' ? '<p style="margin:8px 0 0"><small>The level starts when you are both in.</small></p>' : ''}`;
    REST.forEach((R, r) => {
      const unl = u >= r * 10,
        rs = __dnRS(S_, r),
        isOpen = unl && r === openR,
        col = R.pat === 'diamond' ? R.cf : R.stripe || '#D7262E';
      h += `<div style="width:100%;border:2px solid ${unl ? '#2A2035' : '#D8D5DF'};border-radius:16px;margin-top:10px;overflow:hidden;background:#fff"><button ${unl ? '' : 'disabled'} data-act="diner-rest" data-r="${r}" style="display:flex;align-items:center;gap:10px;width:100%;border:0;background:${unl ? col : '#F1EFF5'};color:${unl ? '#fff' : '#9A96A8'};padding:10px 12px;font:inherit;font-weight:900;text-align:left;cursor:${unl ? 'pointer' : 'default'}"><span style="flex:1">${r + 1}. ${esc(R.name)}</span><span style="background:rgba(255,255,255,${unl ? 0.92 : 0.6});color:#2A2035;border-radius:99px;padding:2px 9px;font-size:.8rem">${unl ? (rs === 36 ? '🏆 ' : '★ ') + rs + ' / 36' : '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><rect x="3" y="7" width="10" height="8" rx="2" fill="currentColor"/><path d="M5 7V5a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg> Finish ' + esc(REST[r - 1].name)}</span>${unl ? `<span>${isOpen ? '▾' : '▸'}</span>` : ''}</button>`;
      if (isOpen) {
        h += `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:7px;padding:10px">`;
        for (let k = 0; k < 12; k++) {
          const n = __dnN(r, k),
            open = __dnOpenS(S_, u, n),
            st = S_[n] || 0,
            cur = n === u && !st,
            sp =
              k === 11
                ? '<span aria-hidden="true">👑</span>'
                : k === 4 || k === 10
                  ? '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><path d="M9 1L3 9h4l-1 6 6-8H8z" fill="#F5A300" stroke="#2A2035" stroke-width="1" stroke-linejoin="round"/></svg>'
                  : k === 9
                    ? '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><path d="M11 2a6 6 0 104 9A5 5 0 0111 2z" fill="#7A3FC4" stroke="#2A2035" stroke-width="1"/></svg>'
                    : '';
          h += `<button ${open ? '' : 'disabled'} data-act="diner-go" data-l="${n}" aria-label="Level ${k + 1}${st ? ', ' + st + ' stars' : open ? '' : ', locked'}" style="position:relative;aspect-ratio:1;border-radius:14px;border:2px solid ${open ? '#2A2035' : '#E4E1EA'};background:${cur ? '#FFD400' : st === 3 ? '#FFF1B8' : open ? '#fff' : '#F6F5F9'};color:${open ? '#2A2035' : '#B5B1C2'};font-weight:900;font-size:1.1rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:${open ? 'pointer' : 'default'};padding:0;${cur ? 'box-shadow:0 3px 0 #2A2035;' : ''}"><span>${open ? k + 1 : '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><rect x="3" y="7" width="10" height="8" rx="2" fill="currentColor"/><path d="M5 7V5a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>'}</span>${open ? `<small style="font-size:.62rem;line-height:1">${stars3(st)}</small>` : ''}${sp && open ? `<span style="position:absolute;top:-7px;right:-5px;font-size:.8rem">${sp}</span>` : ''}</button>`;
        }
        h += `</div><p style="margin:-2px 10px 10px;text-align:left"><small style="color:#7A7688"><svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><path d="M9 1L3 9h4l-1 6 6-8H8z" fill="#F5A300" stroke="#2A2035" stroke-width="1" stroke-linejoin="round"/></svg> rush hour &nbsp; <svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><path d="M11 2a6 6 0 104 9A5 5 0 0111 2z" fill="#7A3FC4" stroke="#2A2035" stroke-width="1"/></svg> grand night &nbsp; 👑 finale</small></p>`;
      }
      h += '</div>';
    });
    h += `<div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 8px;font-weight:900;width:100%"><span>Upgrades</span><span style="background:#FFF5CC;border-radius:99px;padding:3px 10px"><svg viewBox="0 0 24 24" width="1em" height="1em" style="vertical-align:-.15em" aria-hidden="true"><path d="M7 5h10v3l2 3v8a2 2 0 01-2 2H7a2 2 0 01-2-2v-8l2-3z" fill="#BFE6F5" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="10" cy="15" r="2" fill="#F5B800"/><circle cx="14" cy="13" r="2" fill="#F5B800"/></svg> ${coins.toLocaleString()} tips</span></div><div style="width:100%;border:2px solid #2A2035;border-radius:16px;overflow:hidden">`;
    UPS.forEach(([k, nm, ds, mx], i) => {
      const lv = up[k] || 0,
        cost = upCost(lv, k),
        full = lv >= mx,
        can = !full && coins >= cost;
      h += `<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;${i ? 'border-top:1px solid #E4E1EA;' : ''}text-align:left;background:#fff"><span style="font-size:1.3rem">${UPICO[k] || '⭐'}</span><span style="flex:1;min-width:0"><b>${nm}</b> <span style="letter-spacing:1px;color:#2A2035">${'●'.repeat(lv)}<span style="color:#D8D5DF">${'●'.repeat(mx - lv)}</span></span><small style="display:block;color:#6C6A78;font-weight:700">${ds}</small></span>${full ? '<span style="font-weight:900;color:#1F8A3B">Max</span>' : `<button ${can ? '' : 'disabled'} data-act="diner-buy" data-u="${k}" aria-label="Buy ${nm} for ${cost} tips" style="border:2px solid ${can ? '#2A2035' : '#D8D5DF'};border-radius:99px;background:${can ? '#FFD400' : '#F6F5F9'};color:${can ? '#2A2035' : '#9A96A8'};font:inherit;font-weight:900;padding:6px 12px;min-width:74px;cursor:${can ? 'pointer' : 'default'}">${cost.toLocaleString()}</button>`}</div>`;
    });
    return h + `</div><button class="link" data-act="diner-back" style="margin-top:16px">Back</button>`;
  };
  window.__dnMenu = { homeCard, picker: picker2 };

  /* result screen in the same style, with a bar to the next star */
  const resultCard2 = () => {
    const R = DNUI.res,
      nx = __dnNext(R.lv),
      open = nx != null && __dnOpen(R.mode, nx),
      need = R.st === 0 ? R.goal : R.st === 1 ? R.g2 : R.st === 2 ? R.expert : null,
      fr = Math.min(1, R.score / R.expert),
      col = REST[__dnR(R.lv)],
      band = col.pat === 'diamond' ? col.cf : col.stripe || '#D7262E';
    const mark = (g, k) =>
      `<span style="position:absolute;left:${((g / R.expert) * 100).toFixed(1)}%;top:50%;transform:translate(-50%,-50%);font-size:1.7rem;line-height:1;color:${R.score >= g ? '#F5B800' : '#BDB8CC'};-webkit-text-stroke:1.5px #fff;paint-order:stroke fill">★</span>`;
    let h = `<div style="margin:-6px -6px 10px;background:${band};color:#fff;border-radius:14px;padding:8px 10px;font-weight:900;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;width:calc(100% + 12px)">${esc(col.name)} · Level ${__dnKk(R.lv) + 1}</div>
  <h3 style="margin:4px 0 0">${R.st === 3 ? (R.left ? 'Three stars!' : 'Perfect shift!') : R.st ? 'Level complete!' : 'So close!'}</h3><div style="margin:0 0 2px">${stars3(R.st, '3.2rem')}</div>
  <div style="font-weight:900;font-size:2.6rem;line-height:1.05">${R.score.toLocaleString()}</div>${R.score > R.best && R.best ? '<div style="display:inline-block;background:#E6F8EA;color:#1F8A3B;border-radius:99px;padding:2px 10px;font-weight:900;font-size:.8rem;margin-top:4px">New best</div>' : ''}
  <div style="position:relative;height:12px;border-radius:99px;background:#EFEDF4;margin:18px 6px 8px;width:calc(100% - 12px)"><div style="height:100%;width:${(fr * 100).toFixed(1)}%;border-radius:99px;background:${R.st === 3 ? '#3DB65A' : '#FFD400'}"></div>${[R.goal, R.g2, R.expert].map(mark).join('')}</div>
  <p style="margin:0 0 12px">${need ? `<b>${(need - R.score).toLocaleString()}</b> more for ${R.st ? 'the next star' : 'the first star'}` : 'All three stars. Nothing left to prove here.'}</p>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:0 0 10px;width:100%">
    <div style="background:#F1EFF5;border-radius:12px;padding:8px 4px"><small>Served</small><br><b>${R.served}</b></div>
    <div style="background:${R.left ? '#FDECEC' : '#E6F8EA'};border-radius:12px;padding:8px 4px"><small>Walked out</small><br><b>${R.left}</b></div>
    <div style="background:#FFF5CC;border-radius:12px;padding:8px 4px"><small>Tip jar</small><br><b>+${R.coins.toLocaleString()}</b></div></div>
  ${R.perfect ? `<p style="margin:0 0 8px;font-weight:800;color:#1F8A3B">🔥 Nobody walked out${R.streak > 1 ? ' ' + R.streak + ' shifts in a row' : ''}: tips +${Math.min(5, R.streak) * 5}%</p>` : ''}${R.bonus ? `<p style="margin:0 0 8px;font-weight:800;color:#B8860B">🏆 ${esc(col.name)} finished! +${R.bonus.toLocaleString()} tips</p>` : ''}
  ${R.mode === 'co' ? `<p style="margin:0 0 8px"><small>${R.names.map((w, k) => esc(w === me ? 'You' : nameOf(w)) + ' ' + (R.tips[k] || 0).toLocaleString()).join(' · ')} in tips</small></p>` : ''}`;
    if (open)
      h += `<button class="btn arcplay" style="width:100%" data-act="diner-go" data-l="${nx}"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>Next level</button>`;
    else if (R.st && nx == null) h += `<p style="font-weight:900">🏆 That was the last level. You run the town.</p>`;
    return (
      h +
      `<div style="display:flex;gap:8px;margin-top:10px;width:100%"><button class="btn ghost" style="flex:1" data-act="diner-go" data-l="${R.lv}">${R.st === 3 ? 'Play again' : R.st ? 'More stars' : 'Try again'}</button><button class="btn ghost" style="flex:1" data-act="diner-levels">Levels</button></div>`
    );
  };
  window.__dnMenu.result = resultCard2;

  /* Diner Dash each restaurant gets its own look; chair color streak flags; closed sign */
  const LOOK = [
    { tt: '#D99148', tf: '#B9722F' },
    { tt: '#DDB06A', tf: '#6FA35A', door: '#8A5A2E', door2: '#B07A45' },
    { tt: '#F4F8FB', tf: '#3E7BE0', door: '#1F4FA8', door2: '#3E7BE0' },
    { tt: '#FBF3E2', tf: '#D7262E', gingham: 1, door: '#2E6B34', door2: '#3F8F47' },
    { tt: '#EFE7FF', tf: '#2B2350', gold: 1, door: '#3A2A66', door2: '#5A3F99' },
  ];
  window.__dnLook = S => LOOK[(S.cfg && S.cfg.r) || 0];
  window.__dnCloth = (c, S, x, y) => {
    const K = __dnLook(S);
    if (K.gingham) {
      c.save();
      c.beginPath();
      c.roundRect(x - 12.5, y - 5.6, 25, 5, [0, 0, 1.6, 1.6]);
      c.clip();
      c.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 2; j++) if ((i + j) % 2) c.fillRect(x - 12.5 + i * 2.5, y - 5.6 + j * 2.5, 2.5, 2.5);
      c.restore();
    }
    if (K.gold) {
      c.strokeStyle = '#E7B84B';
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(x - 12, y - 1.4);
      c.lineTo(x + 12, y - 1.4);
      c.stroke();
    }
    if ((S.cfg && S.cfg.r) === 1) {
      c.strokeStyle = 'rgba(40,80,30,.5)';
      c.lineWidth = 0.35;
      for (let i = -11; i <= 11; i += 1.6) {
        c.beginPath();
        c.moveTo(x + i, y - 5.4);
        c.lineTo(x + i + 0.4, y - 0.9);
        c.stroke();
      }
    }
  };
  window.__dnDecor = (c, S, L, W, K, t) => {
    const r = (S.cfg && S.cfg.r) || 0,
      LK = LOOK[r],
      dx = W * 0.135,
      px = S.cfg && S.cfg.ctr ? -99 : W * 0.255,
      OLc = '#2A2035';
    if (LK.door && window.__dcM !== 'live') {
      c.fillStyle = LK.door;
      c.strokeStyle = OLc;
      c.lineWidth = 0.4;
      c.beginPath();
      c.roundRect(dx - 10, 1.5, 20, K - 13.5, [r === 4 ? 10 : 4, r === 4 ? 10 : 4, 0, 0]);
      c.fill();
      c.stroke();
      c.fillStyle = LK.door2;
      c.fillRect(dx - 8.5, r === 4 ? 5 : 3, 8, K - (r === 4 ? 17 : 15));
      c.fillRect(dx + 0.5, r === 4 ? 5 : 3, 8, K - (r === 4 ? 17 : 15));
      c.fillStyle = r === 4 ? '#FFE9A8' : '#BFE6F5';
      if (r === 2) {
        c.beginPath();
        c.arc(dx - 4.5, 7.6, 2.9, 0, 7);
        c.arc(dx + 4.5, 7.6, 2.9, 0, 7);
        c.fill();
        c.strokeStyle = '#F4F8FB';
        c.lineWidth = 0.6;
        c.beginPath();
        c.arc(dx - 4.5, 7.6, 2.9, 0, 7);
        c.stroke();
        c.beginPath();
        c.arc(dx + 4.5, 7.6, 2.9, 0, 7);
        c.stroke();
      } else {
        c.beginPath();
        c.roundRect(dx - 7.3, 4.6, 5.6, 6, r === 3 ? [2.8, 2.8, 0, 0] : 1);
        c.fill();
        c.beginPath();
        c.roundRect(dx + 1.7, 4.6, 5.6, 6, r === 3 ? [2.8, 2.8, 0, 0] : 1);
        c.fill();
      }
      c.fillStyle = '#F2C94C';
      c.fillRect(dx - 1.6, 11, 0.8, 2.4);
      c.fillRect(dx + 0.8, 11, 0.8, 2.4);
    }
    if (window.__dcM === 'st') c.globalAlpha = 0;
    const band = draw => {
      if (window.__dcM === 'live') return;
      const ga = c.globalAlpha;
      c.globalAlpha = 1;
      for (let x = 0; x < W; x += 6) draw(x);
      c.globalAlpha = ga;
    };
    if (r === 1) {
      c.fillStyle = '#C9A55A';
      band(x => {
        c.beginPath();
        c.moveTo(x, K - 15.5);
        c.lineTo(x + 3, K - 18.6);
        c.lineTo(x + 6, K - 15.5);
        c.fill();
      });
      c.fillStyle = '#6B4A2A';
      c.fillRect(px - 0.7, 36, 1.4, 16);
      c.fillStyle = '#8A5A2E';
      c.beginPath();
      c.roundRect(px - 2.2, 33.4, 4.4, 3.4, 1);
      c.fill();
      const f = 1 + 0.18 * Math.sin(t / 110);
      c.fillStyle = '#FF8A1F';
      c.beginPath();
      c.ellipse(px, 31.6, 1.9 * f, 3.2 * f, 0, 0, 7);
      c.fill();
      c.fillStyle = '#FFE14A';
      c.beginPath();
      c.ellipse(px, 32.2, 1 * f, 1.8 * f, 0, 0, 7);
      c.fill();
      c.fillStyle = '#2E9E5B';
      [
        [-1, 0],
        [1, 0],
      ].forEach(([sx]) => {
        c.beginPath();
        c.ellipse(px + sx * 4.2, 50.5, 4.4, 1.5, sx * 0.5, 0, 7);
        c.fill();
      });
    } else if (r === 2) {
      c.fillStyle = '#2E6FD0';
      band(x => {
        c.beginPath();
        c.arc(x + 3, K - 15.6, 3, 0, Math.PI);
        c.fill();
      });
      c.fillStyle = '#fff';
      band(x => {
        if ((x / 6) % 2 < 1) {
          c.beginPath();
          c.arc(x + 3, K - 15.6, 3, 0, Math.PI);
          c.fill();
        }
      });
      c.fillStyle = '#8A5A2E';
      c.fillRect(px - 0.8, 40, 1.6, 12);
      c.strokeStyle = '#E5322B';
      c.lineWidth = 2.2;
      c.beginPath();
      c.arc(px, 36.5, 4, 0, 7);
      c.stroke();
      c.strokeStyle = '#fff';
      c.lineWidth = 2.3;
      [0, 1, 2, 3].forEach(k => {
        c.beginPath();
        c.arc(px, 36.5, 4, (k * Math.PI) / 2 + 0.25, (k * Math.PI) / 2 + 0.75);
        c.stroke();
      });
      c.strokeStyle = OLc;
      c.lineWidth = 0.35;
      c.beginPath();
      c.arc(px, 36.5, 5.2, 0, 7);
      c.stroke();
      c.beginPath();
      c.arc(px, 36.5, 2.8, 0, 7);
      c.stroke();
    } else if (r === 3) {
      c.strokeStyle = '#2E8B3A';
      c.lineWidth = 0.7;
      c.beginPath();
      for (let x = 0; x <= W; x += 2) c.lineTo(x, K - 17 + Math.sin(x * 0.5) * 1.2);
      c.stroke();
      c.fillStyle = '#3FA34D';
      band(x => {
        c.beginPath();
        c.ellipse(x + 1.5, K - 17.6 + Math.sin((x + 1.5) * 0.5) * 1.2, 1.5, 0.8, 0.6, 0, 7);
        c.fill();
        c.beginPath();
        c.ellipse(x + 4.5, K - 16.2 + Math.sin((x + 4.5) * 0.5) * 1.2, 1.5, 0.8, -0.6, 0, 7);
        c.fill();
      });
      c.fillStyle = '#B5562B';
      c.strokeStyle = OLc;
      c.lineWidth = 0.35;
      c.beginPath();
      c.moveTo(px - 3.6, 46);
      c.lineTo(px + 3.6, 46);
      c.lineTo(px + 2.6, 52);
      c.lineTo(px - 2.6, 52);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#6B4A2A';
      c.fillRect(px - 0.5, 39, 1, 7);
      c.fillStyle = '#2E8B3A';
      [
        [0, 35.5, 4.2],
        [-2.6, 38, 3],
        [2.6, 38, 3],
      ].forEach(([ox, oy, rr]) => {
        c.beginPath();
        c.arc(px + ox, oy, rr, 0, 7);
        c.fill();
      });
      c.fillStyle = '#E5322B';
      [
        [-1.5, 35],
        [1.8, 37],
        [-2.6, 38.6],
      ].forEach(([ox, oy]) => {
        c.beginPath();
        c.arc(px + ox, oy, 0.7, 0, 7);
        c.fill();
      });
    } else if (r === 4) {
      c.fillStyle = '#7A1F5C';
      band(x => {
        c.beginPath();
        c.moveTo(x, K - 15.5);
        c.quadraticCurveTo(x + 3, K - 20.5, x + 6, K - 15.5);
        c.fill();
      });
      c.fillStyle = '#E7B84B';
      band(x => {
        c.beginPath();
        c.arc(x, K - 15.6, 0.7, 0, 7);
        c.fill();
      });
      const g = c.createRadialGradient(px, 34, 0, px, 34, 11);
      g.addColorStop(0, 'rgba(255,225,150,' + (0.5 + 0.08 * Math.sin(t / 400)) + ')');
      g.addColorStop(1, 'rgba(255,225,150,0)');
      c.fillStyle = g;
      c.fillRect(px - 11, 23, 22, 22);
      c.fillStyle = '#E7B84B';
      c.strokeStyle = OLc;
      c.lineWidth = 0.35;
      c.fillRect(px - 0.5, 36, 1, 15);
      c.beginPath();
      c.ellipse(px, 51.5, 3, 1, 0, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#FFF3CF';
      c.beginPath();
      c.arc(px, 34, 2.8, 0, 7);
      c.fill();
      c.stroke();
    }
    /* closing time: sign on the door */
    if (S.t >= S.T && S.phase === 'play') {
      c.save();
      c.translate(dx, 8.5);
      c.rotate(-0.05);
      c.fillStyle = '#fff';
      c.strokeStyle = OLc;
      c.lineWidth = 0.4;
      c.beginPath();
      c.roundRect(-7, -2.6, 14, 5.2, 1);
      c.fill();
      c.stroke();
      c.font = dnF(2.6, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#E5322B';
      c.fillText('CLOSED', 0, 0.1);
      c.restore();
    }
  };
  /* chairs remember a color streak: x2, x3, x4 flags like the real game */
  window.__dnFlags = (c, S, L) => {
    const SP = [
      [-18.8, -9.5],
      [18.8, -9.5],
      [-17.4, -18.5],
      [17.4, -18.5],
    ];
    S.tab.forEach((T, i) => {
      if (!T.cm) return;
      const [x, y] = L.tab[i];
      T.cm.forEach((m, k) => {
        if (!(m > 1) || !T.sc[k]) return;
        const fx = x + SP[k][0] * (S._ts || 1),
          fy = y + SP[k][1] * (S._ts || 1);
        c.strokeStyle = '#2A2035';
        c.lineWidth = 0.35;
        c.beginPath();
        c.moveTo(fx, fy + 3.4);
        c.lineTo(fx, fy - 2);
        c.stroke();
        c.fillStyle = CHEX[T.sc[k]];
        c.beginPath();
        c.roundRect(fx - (k % 2 ? 0 : 4.4), fy - 2.2, 4.4, 3.3, 0.5);
        c.fill();
        c.stroke();
        c.font = dnF(2.7, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#fff';
        c.lineWidth = 0.5;
        c.strokeText('x' + m, fx + (k % 2 ? 2.2 : -2.2), fy - 0.5);
        c.fillText('x' + m, fx + (k % 2 ? 2.2 : -2.2), fy - 0.5);
      });
    });
  };

  const ROOMK = ['dn_room0', 'dn_room1', 'dn_room2', 'dn_room3', 'dn_room4'],
    WALLF = 0.352;
  const roomImg = S => {
    const k = ROOMK[(S.cfg && S.cfg.r) || 0];
    if (!(window.GNART || {})[k]) return null;
    const i = im(k);
    return i.complete && i.naturalWidth ? i : null;
  };
  window.__dnHasBg = S => !!(window.GNART || {})[ROOMK[(S.cfg && S.cfg.r) || 0]];
  /* the painted room: wall strip mapped onto 0..K, floor onto K..100, so the door, window and carpet line up with the game */
  window.__dnBg = (c, S, L, W, K, t) => {
    const I = roomImg(S);
    if (!I) return false;
    const iw = I.naturalWidth,
      ih = I.naturalHeight,
      sy = Math.round(ih * WALLF),
      ox = L.ox || 0;
    if (ox > 0) {
      c.drawImage(I, 0, 0, 6, sy, -ox - 0.5, 0, ox + 1, K);
      c.drawImage(I, 0, sy, 6, ih - sy, -ox - 0.5, K, ox + 1, 100 - K);
      c.drawImage(I, iw - 6, 0, 6, sy, W - 0.5, 0, ox + 1, K);
      c.drawImage(I, iw - 6, sy, 6, ih - sy, W - 0.5, K, ox + 1, 100 - K);
    }
    c.drawImage(I, 0, 0, iw, sy, 0, 0, W, K + 0.15);
    c.drawImage(I, 0, sy, iw, ih - sy, 0, K, W, 100 - K);
    /* chef works behind the pass-through */
    {
      const cx = L.chef[0] + Math.sin(t / 1100) * 9,
        ci = im(DNP.chef2(t) || DNP.chef());
      if (ci.complete && ci.naturalWidth) {
        const w = 17,
          h = (w * ci.naturalHeight) / ci.naturalWidth,
          bot = K * 0.72,
          top = K * 0.325;
        c.save();
        c.beginPath();
        c.rect(L.x0 + 2, top, L.x1 - L.x0 - 4, bot - top);
        c.clip();
        c.drawImage(ci, cx - w / 2, bot - h * (DNP.chef2(t) ? 0.76 : 0.62) + Math.sin(t / 300) * 0.25, w, h);
        c.restore();
      }
    }
    if (S.t >= S.T && S.phase === 'play') {
      const dx = W * 0.165;
      c.save();
      c.translate(dx, K * 0.5);
      c.rotate(-0.05);
      c.fillStyle = '#fff';
      c.strokeStyle = '#2A2035';
      c.lineWidth = 0.4;
      c.beginPath();
      c.roundRect(-7, -2.6, 14, 5.2, 1);
      c.fill();
      c.stroke();
      c.font = dnF(2.6, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#E5322B';
      c.fillText('CLOSED', 0, 0.1);
      c.restore();
    }
    return true;
  };
  const hostAt = (c, k, x, y, w, flip) => spr(c, 'dn_host_' + k, x, y, w, 0, flip);
  /* level card with the host */
  {
    const oc = dnCard;
    window.__dnCard = (c, S, W, t, hint) => {
      oc(c, S, W, t, hint);
      const cf = S.cfg || {},
        cw = Math.min(W - 20, 132),
        ch = NEWS[cf.lv] ? 80 : cf.kind ? 66 : 58,
        x0 = W / 2 - cw / 2,
        y0 = (100 - ch) / 2;
      if ((window.GNART || {}).dn_host_wave) hostAt(c, 'wave', x0 - 1, y0 + ch + 6, 25);
    };
  }
  /* end of shift: the guest check */
  window.__dnEnd = (c, S, W, t) => {
    const cf = S.cfg,
      st = starsOf(cf, S.score),
      G = window.GNART || {};
    c.fillStyle = 'rgba(20,14,26,.62)';
    c.fillRect(-60, 0, W + 120, 100);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (!G.dn_pad) {
      return dnEnd(c, S, W, t);
    }
    const px = W / 2 + 8;
    spr(c, 'dn_pad', px, 97, 62);
    c.save();
    c.translate(px + 2.2, 55);
    c.rotate(-0.15);
    const ttl =
      st === 3
        ? S.left
          ? 'THREE STARS!'
          : 'PERFECT SHIFT!'
        : st
          ? 'LEVEL COMPLETE!'
          : S.score >= ((S.cfg && S.cfg.goal) || 0) * 0.75
            ? 'SO CLOSE!'
            : 'SHIFT OVER';
    c.font = dnF(2.4, 900);
    c.fillStyle = '#7A7688';
    c.fillText('THANK YOU', 0, -24.5);
    let fs = 4.6;
    c.font = dnF(fs, 900);
    const tw = c.measureText(ttl).width;
    if (tw > 31) {
      fs *= 31 / tw;
      c.font = dnF(fs, 900);
    }
    c.fillStyle = st ? '#1F8A3B' : HUDT.red;
    c.fillText(ttl, 0, -18.5);
    for (let k = 0; k < 3; k++) star5(c, (k - 1) * 9.5, -9.5, 4, k < st ? HUDT.gold : '#E6E0D0', HUDT.ink, 0.45);
    c.font = dnF(6.4, 900);
    c.fillStyle = HUDT.ink;
    c.fillText(S.score.toLocaleString(), 0, 1.5);
    c.font = dnF(2.5, 900);
    c.fillStyle = '#4A4658';
    c.textAlign = 'left';
    c.fillText('Served', -14.5, 10.5);
    c.fillText('Walked out', -14.5, 16.5);
    c.textAlign = 'right';
    c.fillText(String(S.served || 0), 14.5, 10.5);
    c.fillStyle = S.left ? HUDT.red : '#1F8A3B';
    c.fillText(String(S.left || 0), 14.5, 16.5);
    c.textAlign = 'center';
    c.font = dnF(2.1, 900);
    c.fillStyle = '#7A7688';
    c.fillText('Tap to continue', 0, 24);
    c.restore();
    if (st === 3) spr(c, 'dn_ribbon', px + 25, 30, 15);
    hostAt(c, st ? 'cash' : 'worry', px - 44, 98, st ? 34 : 27);
  };
  /* result screen and home card get her too */
  {
    const r0 = __dnMenu.result;
    __dnMenu.result = () => {
      const R = DNUI.res,
        G = window.GNART || {},
        k = R.st === 3 ? 'dn_host_cash' : R.st ? 'dn_host_thumb' : 'dn_host_worry';
      let h = r0();
      if (G[k])
        h = h.replace('<h3 ', `<img src="${G[k]}" alt="" style="height:96px;display:block;margin:2px auto -2px"><h3 `);
      if (R.st === 3 && G.dn_ribbon)
        h = h.replace(
          '<h3 ',
          `<img src="${G.dn_ribbon}" alt="" style="position:absolute;right:14px;top:58px;height:64px;transform:rotate(10deg)"><h3 `,
        );
      return `<div style="position:relative;width:100%;display:flex;flex-direction:column;align-items:center">${h}</div>`;
    };
    const h0 = __dnMenu.homeCard;
    __dnMenu.homeCard = () => {
      const G = window.GNART || {};
      return (
        (G.dn_host_wave
          ? `<img src="${G.dn_host_wave}" alt="" style="height:110px;display:block;margin:-6px auto 0">`
          : '') + h0()
      );
    };
  }

  /* Diner Dash: chalkboard level card, thieves use the aisles, calmer pop-ups, stop button by the level tag */
  {
    const c0 = window.__dnCard;
    window.__dnCard = (c, S, W, t, hint) => {
      const G = window.GNART || {};
      if (!G.dn_board) return c0(c, S, W, t, hint);
      const cf = S.cfg || {},
        R = REST[cf.r || 0],
        nw = NEWS[cf.lv],
        cx = W / 2 + 7,
        bw = 80,
        bh = (bw * 507) / 432,
        top = 99 - bh;
      c.fillStyle = 'rgba(20,14,26,.62)';
      c.fillRect(-60, 0, W + 120, 100);
      spr(c, 'dn_board', cx, 99, bw);
      c.save();
      c.translate(cx - 2.2, top + bh * 0.455);
      c.transform(1, 0.05, -0.1, 1, 0, 0);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = dnF(2.5, 900);
      c.fillStyle = '#F6D98A';
      c.fillText(R.name.toUpperCase() + (cf.co ? ' · TOGETHER' : ''), 0, -25.5);
      c.font = dnF(7.4, 900);
      c.fillStyle = '#fff';
      c.fillText('LEVEL ' + ((cf.k || 0) + 1), 0, -18);
      c.strokeStyle = 'rgba(255,255,255,.45)';
      c.lineWidth = 0.35;
      c.setLineDash([1.4, 1]);
      c.beginPath();
      c.moveTo(-17, -12.6);
      c.lineTo(17, -12.6);
      c.stroke();
      c.setLineDash([]);
      let y = -8.4;
      if (cf.kind) {
        c.font = dnF(2.3, 900);
        c.fillStyle = cf.kind === 'rush' ? '#FF8A7A' : '#C9A6FF';
        c.fillText(
          cf.kind === 'fin'
            ? 'FINALE · THE BIGGEST SHIFT'
            : cf.kind === 'rush'
              ? 'RUSH HOUR · SHORT AND BUSY'
              : 'GRAND NIGHT · A LONG SHIFT',
          0,
          y,
        );
        y += 4.6;
      }
      [cf.goal, cf.g2, cf.expert].forEach((g, k) => {
        for (let j = 0; j < 3; j++)
          star5(c, -13 + (j - 1) * 4.4, y, 1.9, j <= k ? HUDT.gold : 'rgba(255,255,255,.16)', null, 0);
        c.font = dnF(4, 900);
        c.fillStyle = '#fff';
        c.textAlign = 'right';
        c.fillText(g.toLocaleString(), 17, y + 0.2);
        c.textAlign = 'center';
        y += 6.3;
      });
      if (nw) {
        y += 0.6;
        c.font = dnF(2, 900);
        c.fillStyle = '#FFD21F';
        c.fillText('NEW', 0, y);
        y += 3.6;
        c.font = dnF(2.5, 900);
        c.fillStyle = '#FFF1B8';
        const ws = nw.split(' '),
          lines = [];
        let ln = '';
        ws.forEach(w => {
          const q = ln ? ln + ' ' + w : w;
          if (c.measureText(q).width > 35 && ln) {
            lines.push(ln);
            ln = w;
          } else ln = q;
        });
        if (ln) lines.push(ln);
        lines.slice(0, 4).forEach((l, i) => c.fillText(l, 0, y + i * 3.4));
      }
      c.restore();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = dnF(hint.length > 26 ? 2.7 : 3.4, 900);
      const w = Math.min(W - 30, c.measureText(hint).width + 12),
        p = 1 + 0.025 * Math.sin(t / 240);
      c.save();
      c.translate(cx - 3, 91.5);
      c.scale(p, p);
      c.fillStyle = '#C99A00';
      c.beginPath();
      c.roundRect(-w / 2, -3.3, w, 8.4, 4.2);
      c.fill();
      c.fillStyle = '#FFD400';
      c.strokeStyle = HUDT.ink;
      c.lineWidth = 0.6;
      c.beginPath();
      c.roundRect(-w / 2, -4.2, w, 8.4, 4.2);
      c.fill();
      c.stroke();
      c.fillStyle = HUDT.ink;
      c.fillText(hint, 0, 0.1);
      c.restore();
      hostAt(c, 'wave', cx - bw / 2 - 9, 99, 30);
    };
  }
  /* pop-ups: ones that would land on top of each other stack upward */
  {
    const p0 = window.dnPop;
    window.dnPop = (S, s, x, y, col, big) => {
      const n = performance.now();
      (S.dp || []).forEach(f => {
        if (n - f.t < 700 && Math.abs(f.x - x) < 30 && Math.abs(f.y - y) < 6) y = Math.min(y, f.y - 7);
      });
      p0(S, s, x, y, col, big);
    };
  }
  /* stop button sits under the level tag, clear of the line */
  {
    const h0 = window.__dnHud;
    window.__dnHud = (c, S, L, W, t) => {
      h0(c, S, L, W, t);
      const b = document.querySelector('.cpmenu');
      if (!b) return;
      const G = geo(S),
        cv = c.canvas;
      if (G.full) {
        const u = innerHeight / 100,
          k = 'f' + Math.round(u * 10) + '_' + Math.round(G.ox);
        if (b.dataset.dish !== k) {
          b.dataset.dish = k;
          b.style.position = 'fixed';
          b.style.zIndex = '60';
          b.style.transform = 'none';
          b.style.right = 'auto';
          b.style.left = ((G.ox || 0) + 2.4) * u + 'px';
          b.style.top = 15 * u + 'px';
        }
      } else {
        const u = cv.clientWidth / 100,
          k = 'r' + Math.round(u * 10);
        if (b.dataset.dish !== k) {
          b.dataset.dish = k;
          b.style.transform = 'rotate(90deg)';
          b.style.left = 'auto';
          b.style.right = 15 * u + 'px';
          b.style.top = 2.6 * u + 'px';
        }
      }
    };
  }

  /* Diner Dash: an end-of-shift card you act on, eased pop-ups, a walking waitress */
  {
    const st0 = D.step,
      dn0 = D.down,
      ov0 = window.__dnOver,
      AEND = 1100;
    const easeB = e => {
        e = Math.max(0, Math.min(1, e));
        const k = 1.70158;
        return 1 + (k + 1) * Math.pow(e - 1, 3) + k * Math.pow(e - 1, 2);
      },
      easeO = e => 1 - Math.pow(1 - Math.max(0, Math.min(1, e)), 3);
    /* a solo level that just finished: save it now, then show the card with real buttons instead of jumping to a menu */
    D.step = function (S, dt) {
      if (S.phase === 'end' || S.phase === 'pause') {
        S.t -= dt;
        return;
      }
      st0.call(this, S, dt);
      if (
        S.over &&
        !S.net &&
        S.cfg &&
        S.cfg.goal != null &&
        ARS &&
        ARS.dn &&
        ARS.S === S &&
        !ARS.done &&
        ARS.dn.mode !== 'co'
      ) {
        const dn = ARS.dn,
          g = cur();
        if (!g) return;
        S.endBest = ((dnProg()[dn.mode] || {}).b || {})[S.cfg.lv] || 0;
        S.dp = [];
        S.over = false;
        S.finQ = 1;
        S.phase = 'end';
        S.endAt = performance.now();
        S.endFx = {};
        S.endSt = starsOf(S.cfg, S.score);
        S.endG = g;
        try {
          dnDone(g, dn, S);
        } catch (e) {
          console.warn(e);
        }
        S.endRes = DNUI.res;
      }
    };
    const upx = S => {
        try {
          const G = geo(S),
            cv = document.getElementById('arccv');
          return G.rot ? (cv ? cv.clientWidth / 100 : 4) : (innerHeight / 100) * (G.k || 1);
        } catch (_) {
          return 4;
        }
      },
      bh = S => Math.max(11.5, 48 / upx(S)),
      fz = (S, f) => Math.max(f, 10 / upx(S));
    /* the main button follows the Colours setting */
    const mainColor = hex => (window.LTHEME ? LTHEME.color(hex) : hex);
    const btns = (S, W) => {
      const R = S.endRes,
        cw = Math.min(W - 16, 128),
        cx = W / 2,
        h = bh(S),
        y = 6 + 79 + (h - 11.5) / 2;
      if (!R) return [];
      const nx = __dnNext(R.lv) != null && __dnOpen(R.mode, __dnNext(R.lv));
      return nx
        ? [
            { k: 'retry', s: 'RETRY', x: cx - cw / 2 + 16, y, w: 26, h },
            { k: 'next', s: R.rw ? 'GET REWARD' : 'NEXT LEVEL', x: cx, y, w: cw - 72, h, big: 1 },
            { k: 'levels', s: 'LEVELS', x: cx + cw / 2 - 16, y, w: 26, h },
          ]
        : [
            { k: 'retry', s: R.st ? 'PLAY AGAIN' : 'TRY AGAIN', x: cx - 14, y, w: cw - 44, h, big: 1 },
            { k: 'levels', s: 'LEVELS', x: cx + cw / 2 - 17, y, w: 28, h },
          ];
    };
    const go = (S, k, R0, g0) => {
      const R = R0 || S.endRes,
        g = g0 || S.endG;
      if (!R || !g || !ARS || ARS.S !== S) return;
      try {
        gnFx('pop', { pitch: k === 'next' ? 1.15 : 1 });
      } catch (e) {
        report(e);
      }
      ARS.done = 1;
      S.over = true;
      ARS = null;
      const cv = document.getElementById('arccv');
      if (cv) cv.id = 'arccv_old';
      /* let the old frame loop see the canvas is gone before the next level mounts */
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          DNUI.res = null;
          DNUI.pick = R.mode;
          if (k === 'levels') {
            render();
            return;
          }
          k === 'next' && window.__dnShopWant && __dnShopWant()
            ? ((DNUI.shop = { lv: __dnNext(R.lv), mode: R.mode, from: R.lv, at: performance.now() }), render())
            : startRun({ mode: R.mode, role: 'host', lv: k === 'next' ? __dnNext(R.lv) : R.lv, g });
        }),
      );
    };
    D.down = function (S, p0) {
      if (S.phase === 'pause') {
        const p = toL(S, p0),
          W = D.lay(S).W,
          b = pbtns(S, W).find(b => Math.abs(p.x - b.x) < b.w / 2 + 1.5 && Math.abs(p.y - b.y) < b.h / 2 + 1.5);
        if (!b) return;
        S.endHit = { k: b.k, t: performance.now() };
        if (b.k === 'resume') {
          S.phase = 'play';
          try {
            gnFx('pop');
          } catch (e) {
            report(e);
          }
          return;
        }
        const g = cur(),
          dn = ARS && ARS.dn;
        if (!g || !dn) return;
        if (b.k === 'restart') {
          go(S, 'retry', { lv: dn.lv, mode: dn.mode }, g);
          return;
        }
        try {
          gnFx('pop', { pitch: 0.8 });
        } catch (e) {
          report(e);
        }
        S.phase = 'play';
        const t = document.createElement('button');
        t.dataset.force = '1';
        G.diner.act('diner-quit', t, g);
        return;
      }
      if (S.phase !== 'end') return dn0.call(this, S, p0);
      const e = performance.now() - S.endAt;
      if (e < AEND) {
        S.endAt = performance.now() - AEND;
        return;
      }
      const p = toL(S, p0),
        W = D.lay(S).W,
        b = btns(S, W).find(b => Math.abs(p.x - b.x) < b.w / 2 + 1.5 && Math.abs(p.y - b.y) < b.h / 2 + 1.5);
      if (b) {
        S.endHit = { k: b.k, t: performance.now() };
        go(S, b.k);
      }
    };
    const card = (c, S, W, t) => {
      const R = S.endRes || {},
        cf = S.cfg,
        st = S.endSt,
        now = performance.now(),
        e = now - S.endAt,
        cw = Math.min(W - 16, 128),
        ch = 88 + (bh(S) - 11.5),
        cx = W / 2,
        x0 = cx - cw / 2,
        y0 = 6 - (bh(S) - 11.5) / 2,
        TH = REST[cf.r || 0],
        band = TH.pat === 'diamond' ? TH.cf : TH.stripe || '#D7262E',
        FX = S.endFx;
      c.fillStyle = 'rgba(20,14,26,' + 0.62 * easeO(e / 250) + ')';
      c.fillRect(-60, 0, W + 120, 100);
      const ce = easeB(e / 380);
      c.save();
      c.translate(cx, y0 + ch / 2);
      c.scale(0.86 + 0.14 * ce, 0.86 + 0.14 * ce);
      c.globalAlpha = Math.min(1, e / 160);
      c.translate(-cx, -(y0 + ch / 2));
      if (st === 3) {
        const ce0 = e - (340 + 2 * 220 + 120);
        if (ce0 > 0) {
          if (!S.cf) {
            let sd = 7;
            const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
            S.cf = Array.from({ length: 90 }, () => ({
              x: r() * (W + 40) - 20,
              v: 14 + r() * 22,
              d: r() * 1.2,
              w: 1.4 + r() * 1.4,
              a: r() * 6,
              s: (r() - 0.5) * 8,
              col: ['#FF2D87', '#1F6BFF', '#FFD60A', '#2BB673', '#FF9F1C', '#9B5CFF'][Math.floor(r() * 6)],
            }));
          }
          const T = ce0 / 1000;
          S.cf.forEach(p => {
            const tt = T - p.d;
            if (tt < 0) return;
            const y = -6 + p.v * tt + 4 * tt * tt;
            if (y > 106) return;
            c.save();
            c.translate(p.x + Math.sin(tt * 3 + p.a) * 3, y);
            c.rotate(p.a + p.s * tt);
            c.scale(1, Math.cos(tt * 6 + p.a));
            c.fillStyle = p.col;
            c.fillRect(-p.w / 2, -p.w * 0.35, p.w, p.w * 0.7);
            c.restore();
          });
          if (!FX.conf) {
            FX.conf = 1;
            try {
              gnFx('win');
            } catch (e) {
              report(e);
            }
          }
        }
      }
      panel(c, x0, y0, cw, ch, 5);
      c.save();
      c.beginPath();
      c.roundRect(x0, y0, cw, ch, 5);
      c.clip();
      c.fillStyle = band;
      c.fillRect(x0, y0, cw, 10.5);
      c.fillStyle = 'rgba(255,255,255,.14)';
      for (let x = x0; x < x0 + cw; x += 6) c.fillRect(x, y0, 3, 10.5);
      c.restore();
      c.strokeStyle = HUDT.ink;
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(x0, y0 + 10.5);
      c.lineTo(x0 + cw, y0 + 10.5);
      c.stroke();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = dnF(3.2, 900);
      c.fillStyle = '#fff';
      c.fillText(TH.name.toUpperCase() + '  ·  LEVEL ' + ((cf.k || 0) + 1), cx, y0 + 5.5);
      const ttl =
          st === 3
            ? S.left
              ? 'THREE STARS!'
              : 'PERFECT SHIFT!'
            : st
              ? 'LEVEL COMPLETE!'
              : S.score >= ((S.cfg && S.cfg.goal) || 0) * 0.75
                ? 'SO CLOSE!'
                : 'SHIFT OVER',
        te = easeB((e - (st ? dnStarAt(S, st - 1) + 240 : 420)) / 360);
      c.save();
      c.translate(cx, y0 + 18.5);
      c.scale(Math.max(0.01, te), Math.max(0.01, te));
      c.font = dnF(7, 900);
      c.fillStyle = st ? '#1F8A3B' : HUDT.red;
      c.fillText(ttl, 0, 0);
      c.restore();
      for (let k = 0; k < 3; k++) {
        const sx = cx + (k - 1) * 17,
          sy = y0 + 31,
          at = dnStarAt(S, k),
          on = k < st && e >= at,
          se = on ? easeB((e - at) / 320) : 0;
        star5(c, sx, sy, 6.3, '#E6E0D0', HUDT.ink, 0.45);
        if (on) {
          if (!FX['s' + k]) {
            FX['s' + k] = 1;
            try {
              gnFx('ding', { pitch: 1 + k * 0.14 });
            } catch (e) {
              report(e);
            }
            try {
              navigator.vibrate(18);
            } catch (e) {
              report(e);
            }
          }
          c.save();
          c.translate(sx, sy);
          c.scale(se * 1.0, se * 1.0);
          star5(c, 0, 0, 6.3, HUDT.gold, HUDT.ink, 0.5);
          c.restore();
          const pe = (e - at) / 520;
          if (pe < 1) {
            c.strokeStyle = 'rgba(255,210,31,' + (1 - pe) + ')';
            c.lineWidth = 0.8;
            for (let j = 0; j < 8; j++) {
              const a = (j * Math.PI) / 4,
                r0 = 7 + pe * 6,
                r1 = 8.5 + pe * 8;
              c.beginPath();
              c.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0);
              c.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1);
              c.stroke();
            }
          }
        }
      }

      const ce2 = easeO((e - 250) / 650),
        shown = Math.round(S.score * ce2);
      if (e > 250 && e < 900 && (!FX.tk || now - FX.tk > 90)) {
        FX.tk = now;
        try {
          gnFx('tick', { vol: 0.25, pitch: 1.2 + ce2 * 0.5 });
        } catch (e) {
          report(e);
        }
      }
      c.font = dnF(8, 900);
      c.fillStyle = HUDT.ink;
      c.fillText(shown.toLocaleString(), cx, y0 + 45.5);
      if (R.best && S.score > R.best && e > 1100) {
        const s = 'NEW BEST';
        c.font = dnF(2.4, 900);
        const w = c.measureText(s).width + 4;
        c.fillStyle = '#E6F8EA';
        c.beginPath();
        c.roundRect(cx + 20, y0 + 42.6, w, 5, 2.5);
        c.fill();
        c.fillStyle = '#1F8A3B';
        c.fillText(s, cx + 20 + w / 2, y0 + 45.2);
      }
      c.font = dnF(fz(S, 2.9), 900);
      c.fillStyle = '#4A4658';
      const tips = ((S.tips || [0])[0] + ((S.tips || [0, 0])[1] || 0)).toLocaleString();
      c.fillText(
        'Served ' + (S.served || 0) + '   ·   Walked out ' + (S.left || 0) + '   ·   Tips ' + tips,
        cx,
        y0 + 53,
      );
      const need = st === 0 ? cf.goal : st === 1 ? cf.g2 : st === 2 ? cf.expert : null;
      c.font = dnF(fz(S, 2.6), 800);
      c.fillStyle = '#7A7688';
      if (e > (st ? dnStarAt(S, st - 1) + 260 : 900))
        c.fillText(
          need
            ? (need - S.score).toLocaleString() + ' more for ' + (st ? 'the next star' : 'the first star')
            : 'All three stars!',
          cx,
          y0 + 58.6,
        );
      if (e > 700 && (R.coins || R.perfect)) {
        const pe = easeB((e - 700) / 300),
          s = (R.perfect ? 'NO WALK-OUTS!   ' : '') + '+' + (R.coins || 0).toLocaleString() + ' TO YOUR TIP JAR';
        c.save();
        c.translate(cx, y0 + 65);
        c.scale(pe, pe);
        c.font = dnF(fz(S, 2.8), 900);
        const w = c.measureText(s).width + 6,
          hh = fz(S, 2.8) + 2.4;
        c.fillStyle = R.perfect ? '#E6F8EA' : '#FFF5CC';
        c.beginPath();
        c.roundRect(-w / 2, -hh / 2, w, hh, hh / 2);
        c.fill();
        c.fillStyle = R.perfect ? '#1F8A3B' : '#8A6400';
        c.fillText(s, 0, 0.2);
        c.restore();
      }
      const be = easeB((e - AEND + 250) / 300);
      if (be > 0) {
        btns(S, W).forEach(b => {
          const hit = S.endHit && S.endHit.k === b.k && now - S.endHit.t < 200,
            sq = hit ? 0.94 : 1,
            yy = b.y + (1 - Math.min(1, be)) * 6;
          c.save();
          c.translate(b.x, yy);
          c.scale(sq, sq * Math.min(1.05, be));
          c.fillStyle = b.big ? mainColor('#A82862') : '#CFC8B8';
          c.beginPath();
          c.roundRect(-b.w / 2, -b.h / 2 + 1, b.w, b.h, b.h / 2);
          c.fill();
          c.fillStyle = b.big ? mainColor('#D93A80') : '#fff';
          c.strokeStyle = HUDT.ink;
          c.lineWidth = 0.6;
          c.beginPath();
          c.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, b.h / 2);
          c.fill();
          c.stroke();
          c.font = dnF(b.big ? 3.8 : 2.9, 900);
          c.fillStyle = b.big ? '#fff' : HUDT.ink;
          c.fillText(b.s + (b.k === 'next' ? '  ▶' : ''), 0, 0.2);
          c.restore();
        });
      }
      c.restore();
      if (window.GNART && GNART.dn_host_wave && W - cw > 60)
        hostAt(c, st ? 'cash' : 'worry', x0 - 14, 98, st ? 30 : 24);
    };
    const pbtns = (S, W) => {
      const cx = W / 2,
        h = bh(S),
        g = h - 11.5;
      return [
        { k: 'resume', s: 'RESUME', x: cx, y: 43, w: 60, h, big: 1 },
        { k: 'restart', s: 'RESTART', x: cx - 17, y: 59 + g, w: 30, h },
        { k: 'quit', s: 'QUIT', x: cx + 17, y: 59 + g, w: 30, h },
      ];
    };
    const pcard = (c, S, W, t) => {
      const e = performance.now() - S.pauseAt,
        now = performance.now();
      c.fillStyle = 'rgba(20,14,26,' + 0.6 * easeO(e / 200) + ')';
      c.fillRect(-60, 0, W + 120, 100);
      const ce = easeB(e / 300);
      c.save();
      c.translate(W / 2, 48);
      c.scale(0.85 + 0.15 * ce, 0.85 + 0.15 * ce);
      c.translate(-W / 2, -48);
      panel(c, W / 2 - 40, 18, 80, 52 + (bh(S) - 11.5) * 1.6, 5);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = dnF(6, 900);
      c.fillStyle = HUDT.ink;
      c.fillText('PAUSED', W / 2, 28);
      pbtns(S, W).forEach(b => {
        const hit = S.endHit && S.endHit.k === b.k && now - S.endHit.t < 200,
          sq = hit ? 0.94 : 1;
        c.save();
        c.translate(b.x, b.y);
        c.scale(sq, sq);
        c.fillStyle = b.big ? mainColor('#A82862') : '#CFC8B8';
        c.beginPath();
        c.roundRect(-b.w / 2, -b.h / 2 + 1, b.w, b.h, b.h / 2);
        c.fill();
        c.fillStyle = b.big ? mainColor('#D93A80') : '#fff';
        c.strokeStyle = HUDT.ink;
        c.lineWidth = 0.6;
        c.beginPath();
        c.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, b.h / 2);
        c.fill();
        c.stroke();
        c.font = dnF(b.big ? 3.8 : 3, 900);
        c.fillStyle = b.big ? '#fff' : HUDT.ink;
        c.fillText(b.s, 0, 0.2);
        c.restore();
      });
      c.restore();
    };
    window.__dnOver = (c, S, W, t) => {
      if (S.exH && (S.phase !== 'play' || S.over)) {
        c.fillStyle = 'rgba(20,14,26,.6)';
        c.fillRect(-60, 100, W + 120, S.exH + 1);
      }
      const mb = document.querySelector('.cpmenu');
      if (mb) {
        const hide = S.phase === 'end' || S.phase === 'pause' || S.phase === 'intro';
        if (mb.style.visibility !== (hide ? 'hidden' : '')) mb.style.visibility = hide ? 'hidden' : '';
      }
      if (S.phase === 'end') return card(c, S, W, t);
      if (S.phase === 'pause') return pcard(c, S, W, t);
      if (S.phase === 'intro') {
        S.cardAt = S.cardAt || performance.now();
        const e = performance.now() - S.cardAt;
        if (e < 420) {
          const k = 0.9 + 0.1 * easeB(e / 380);
          c.save();
          c.globalAlpha = Math.min(1, 0.3 + e / 150);
          c.translate(W / 2, 50);
          c.scale(k, k);
          c.translate(-W / 2, -50);
          ov0(c, S, W, t);
          c.restore();
          return;
        }
      }
      return ov0(c, S, W, t);
    };
    /* the menu button pauses the shift instead of throwing it away */
    {
      const GD = G.diner,
        a0 = GD.act;
      GD.act = async function (a, t, g) {
        const S = ARS && ARS.dn && ARS.S;
        if (/^diner-(go|lvl|rest|levels|back|solo|co|buy)$/.test(a)) {
          try {
            gnFx('tick', { pitch: a === 'diner-go' ? 1.2 : 1 });
          } catch (e) {
            report(e);
          }
        }
        if ((a === 'diner-solo' || a === 'diner-co') && !window.__dnWarm) {
          window.__dnWarm = 1;
          const wf = () => {
            try {
              if (ARS && ARS.S) return;
              const w = innerWidth,
                h = innerHeight,
                k = w / 100,
                cv = document.createElement('canvas');
              cv.width = w;
              cv.height = h;
              const c = cv.getContext('2d'),
                S0 = { W: 100, H: h / k, rnd: () => 0.5, score: 0, t: 0, over: false, fx: [] };
              D.init(S0, 1, { mode: 'solo', role: 'host', lv: 0 });
              S0.t0 = performance.now();
              for (let i = 0; i < 2; i++) {
                c.setTransform(k, 0, 0, k, 0, 0);
                D.draw(c, S0, performance.now());
              }
            } catch (e) {
              report(e);
            }
          };
          (window.requestIdleCallback || (f => setTimeout(f, 300)))(wf, { timeout: 900 });
        }
        if (
          a === 'diner-quit' &&
          S &&
          S.phase === 'play' &&
          !S.over &&
          !S.net &&
          !(t && t.dataset && t.dataset.force)
        ) {
          S.phase = 'pause';
          S.pauseAt = performance.now();
          S.drag = null;
          try {
            gnFx('tick');
          } catch (e) {
            report(e);
          }
          return;
        }
        return a0.call(this, a, t, g);
      };
    }
    /* a bigger menu button (44 px) */
    {
      const h0 = window.__dnHud;
      window.__dnHud = (c, S, L, W, t) => {
        h0(c, S, L, W, t);
        const b = document.querySelector('.cpmenu');
        if (b && b.style.width !== '44px') {
          b.style.width = '44px';
          b.style.height = '44px';
        }
      };
    }
    /* groups walk from the line to their table instead of popping into the chairs */
    window.__dnWalk = (c, S, T, i, x, y, t, draw0) => {
      const ne = T.no ? (performance.now() - T.no) / 260 : 2,
        draw =
          ne < 1
            ? T2 => {
                c.save();
                c.translate(Math.sin(ne * Math.PI * 5) * 1.3 * (1 - ne), 0);
                draw0(T2);
                c.restore();
              }
            : draw0;
      const w = T.wi,
        e = w ? (performance.now() - w.t) / 420 : 2;
      if (e >= 1 || !T.c) {
        if (w && e >= 1) T.wi = null;
        return draw(T);
      }
      draw(Object.assign({}, T, { c: null, st: 'free' }));
      const cu = T.c,
        ty = tyOf(cu),
        k = easeO(e),
        px = w.x + (x - w.x) * k,
        py = w.y + (y + 3.5 - w.y) * k,
        bob = Math.abs(Math.sin(e * Math.PI * 3)) * 1.2;
      for (let j = cu.n - 1; j >= 0; j--)
        spr(
          c,
          'dn_t' + ty.stand + cu.cols[j],
          px + (j - (cu.n - 1) / 2) * 4.4 * (1 - k * 0.4),
          py - bob - (j % 2) * 1.1,
          6.6,
          0,
          j % 2 === 1,
        );
    };
  }
  /* screen shake: shake the game itself when it fills the screen, so the picture never jumps to the side */
  const dnImpact = k => {
    try {
      const cv = document.getElementById('arccv');
      gnImpact(k, cv && cv.style.position === 'fixed' ? cv : undefined);
    } catch (e) {
      report(e);
    }
  };
  /* level select: every control at least 44 px tall */
  (() => {
    if (document.getElementById('dn44')) return;
    const st = document.createElement('style');
    st.id = 'dn44';
    st.textContent =
      '#view [data-act="diner-back"],#view [data-act="diner-buy"],#view [data-act="diner-rest"],#view [data-act="diner-levels"]{min-height:44px;min-width:44px}@keyframes dnNo{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}#view .dnno{animation:dnNo .18s ease-out 2}';
    (document.head || document.documentElement).appendChild(st);
    document.addEventListener(
      'pointerdown',
      e => {
        const b = e.target && e.target.closest && e.target.closest('#view button[disabled][data-act^="diner-"]');
        if (!b) return;
        try {
          gnFx('tok', { vol: 0.3, pitch: 0.6 });
        } catch (e) {
          report(e);
        }
        b.classList.remove('dnno');
        void b.offsetWidth;
        b.classList.add('dnno');
        setTimeout(() => b.classList.remove('dnno'), 400);
      },
      true,
    );
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      const S = ARS && ARS.dn && ARS.S;
      if (S && S.phase === 'play' && !S.over && !S.net) {
        S.phase = 'pause';
        S.pauseAt = performance.now();
        S.drag = null;
      }
    });
  })();

  /*
   * Diner Dash: double-tap a table to take the tip and clear it, a coffee maker instead of
   * milkshakes, upgrades and styles between levels
   */
  {
    /* our own little sprites, drawn once: a coffee cup to carry, fries and a cake slice for the menu */
    const mk = (w, h, f) => {
      const o = document.createElement('canvas');
      o.width = w;
      o.height = h;
      const c = o.getContext('2d');
      c.lineJoin = 'round';
      c.lineCap = 'round';
      f(c);
      return o.toDataURL();
    };
    const A = window.GNART || {};
    A.dn_cup = mk(96, 96, c => {
      c.lineWidth = 5;
      c.strokeStyle = OL;
      c.fillStyle = '#E9E4DA';
      c.beginPath();
      c.ellipse(46, 84, 38, 9, 0, 0, 7);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(74, 52, 13, -1.3, 1.3);
      c.lineWidth = 9;
      c.stroke();
      c.lineWidth = 4;
      c.strokeStyle = '#fff';
      c.beginPath();
      c.arc(74, 52, 13, -1.2, 1.2);
      c.stroke();
      c.strokeStyle = OL;
      c.lineWidth = 5;
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.moveTo(16, 30);
      c.lineTo(76, 30);
      c.lineTo(70, 74);
      c.quadraticCurveTo(46, 84, 22, 74);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#E0457B';
      c.fillRect(19, 46, 55, 9);
      c.strokeRect(19, 46, 55, 9);
      c.fillStyle = '#6B3A1E';
      c.beginPath();
      c.ellipse(46, 30, 30, 7, 0, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#A0623A';
      c.beginPath();
      c.ellipse(40, 29, 11, 2.6, 0, 0, 7);
      c.fill();
    });
    A.dn_fries = mk(96, 96, c => {
      c.lineWidth = 5;
      c.strokeStyle = OL;
      [
        [30, 8, -0.18],
        [42, 2, -0.06],
        [54, 5, 0.05],
        [66, 10, 0.2],
        [36, 14, -0.1],
        [60, 15, 0.12],
        [48, 10, 0],
      ].forEach(([x, y, r]) => {
        c.save();
        c.translate(x, y + 40);
        c.rotate(r);
        c.fillStyle = '#FFD34D';
        c.beginPath();
        c.roundRect(-5, -34, 10, 44, 3);
        c.fill();
        c.stroke();
        c.fillStyle = '#F5A300';
        c.fillRect(-1, -30, 3, 36);
        c.restore();
      });
      c.fillStyle = '#E5322B';
      c.beginPath();
      c.moveTo(14, 42);
      c.lineTo(82, 42);
      c.lineTo(74, 92);
      c.lineTo(22, 92);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(48, 66, 10, 0, 7);
      c.fill();
      c.fillStyle = '#E5322B';
      c.font = '900 15px Arial';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('★', 48, 67);
    });
    A.dn_cake = mk(96, 96, c => {
      c.lineWidth = 5;
      c.strokeStyle = OL;
      c.fillStyle = '#F6EFE6';
      c.beginPath();
      c.ellipse(48, 84, 42, 9, 0, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#F7D9A8';
      c.beginPath();
      c.moveTo(12, 50);
      c.lineTo(84, 34);
      c.lineTo(84, 74);
      c.lineTo(12, 84);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#FF8FB8';
      c.beginPath();
      c.moveTo(12, 50);
      c.lineTo(84, 34);
      c.lineTo(84, 46);
      c.lineTo(12, 62);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#E5322B';
      c.beginPath();
      c.arc(50, 30, 9, 0, 7);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(50, 22);
      c.quadraticCurveTo(54, 12, 62, 10);
      c.stroke();
    });
    window.GNART = A;
    /* the teen's seated picture had a milkshake: take it out and give him a hot cocoa mug instead */
    ['p', 'g', 'y', 'b'].forEach(cl => {
      const k = 'dn_s8' + cl;
      if (!A[k]) return;
      const I = new Image();
      I.onload = () => {
        try {
          const o = document.createElement('canvas');
          o.width = I.naturalWidth;
          o.height = I.naturalHeight;
          const c = o.getContext('2d');
          c.drawImage(I, 0, 0);
          const sx = o.width / 150,
            sy = o.height / 201;
          c.clearRect(95 * sx, 84 * sy, 30 * sx, 45 * sy);
          const d = c.getImageData(90 * sx, 70 * sy, 32 * sx, 16 * sy),
            px = d.data;
          for (let q = 0; q < px.length; q += 4) {
            const r = px[q],
              g = px[q + 1],
              b = px[q + 2];
            if (r > 190 && b > 150 && g < 200 && r - g > 25) px[q + 3] = 0;
          }
          c.putImageData(d, 90 * sx, 70 * sy);
          {
            const e = c.getImageData(86 * sx, 76 * sy, 10 * sx, 14 * sy),
              q = e.data;
            for (let n = 0; n < q.length; n += 4) {
              if (q[n] > 150 && q[n + 1] < 90 && q[n + 2] < 90) q[n + 3] = 0;
            }
            c.putImageData(e, 86 * sx, 76 * sy);
          }
          c.save();
          c.scale(sx, sy);
          c.lineJoin = 'round';
          c.lineCap = 'round';
          c.strokeStyle = OL;
          /* iced coffee to go: clear cup, coffee with a milk swirl, dome lid, and the straw he is already sipping */
          c.lineWidth = 2;
          c.fillStyle = 'rgba(225,240,250,.95)';
          c.beginPath();
          c.moveTo(98, 92);
          c.lineTo(121, 92);
          c.lineTo(118, 126);
          c.lineTo(101, 126);
          c.closePath();
          c.fill();
          c.stroke();
          c.fillStyle = '#8A5230';
          c.beginPath();
          c.moveTo(99.3, 98);
          c.lineTo(119.7, 98);
          c.lineTo(117.6, 124.6);
          c.lineTo(101.4, 124.6);
          c.closePath();
          c.fill();
          c.strokeStyle = '#E9C9A8';
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(101, 104);
          c.quadraticCurveTo(110, 99, 118, 105);
          c.stroke();
          c.beginPath();
          c.moveTo(102, 111);
          c.quadraticCurveTo(110, 107, 117, 112);
          c.stroke();
          c.fillStyle = '#4C8DF0';
          c.fillRect(100.5, 114, 18, 4.2);
          c.strokeStyle = OL;
          c.lineWidth = 2;
          c.strokeRect(100.5, 114, 18, 4.2);
          c.fillStyle = 'rgba(255,255,255,.9)';
          c.beginPath();
          c.moveTo(96.5, 92);
          c.lineTo(122.5, 92);
          c.quadraticCurveTo(122, 85, 109.5, 84);
          c.quadraticCurveTo(97, 85, 96.5, 92);
          c.closePath();
          c.fill();
          c.stroke();
          c.strokeStyle = OL;
          c.lineWidth = 3.4;
          c.beginPath();
          c.moveTo(97, 83);
          c.lineTo(104, 90);
          c.stroke();
          c.strokeStyle = '#F3B6C4';
          c.lineWidth = 1.8;
          c.beginPath();
          c.moveTo(97, 83);
          c.lineTo(104, 90);
          c.stroke();
          c.restore();
          const u = o.toDataURL();
          A[k] = u;
          try {
            im(k).src = u;
          } catch (e) {
            report(e);
          }
        } catch (e) {
          report(e);
        }
      };
      I.src = A[k];
    });
    /* menu: fries take the milkshake's place; dessert is pie or cake */
    FOOD[5] = 'fries';
    FOOD[6] = 'cake';

    /* upgrades */
    const svg = b => `<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true">${b}</svg>`,
      sk = 'stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"';
    UPICO.oven = svg(
      `<path d="M6 11a4 4 0 012-7.5A4.5 4.5 0 0116 3.5a4 4 0 012 7.5v3H6z" fill="#fff" ${sk}/><rect x="6" y="14" width="12" height="5" rx="1" fill="#fff" ${sk}/><path d="M9 14v-3M15 14v-3" ${sk}/>`,
    );
    UPICO.menu = svg(
      `<rect x="5" y="3" width="14" height="18" rx="2" fill="#FFE14A" ${sk}/><path d="M8 8h8M8 12h8M8 16h5" ${sk}/>`,
    );
    UPICO.coffee = svg(
      `<path d="M4 9h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5z" fill="#fff" ${sk}/><path d="M16 11h2a2.5 2.5 0 010 5h-2" fill="none" ${sk}/><ellipse cx="10" cy="9" rx="6" ry="1.6" fill="#6B3A1E" ${sk}/><path d="M8 5c-1-1 1-2 0-3M12 5c-1-1 1-2 0-3" fill="none" ${sk}/>`,
    );
    UPICO.sign = svg(
      `<rect x="3" y="5" width="18" height="10" rx="2" fill="#FF6FB0" ${sk}/><path d="M7 15v5M17 15v5" ${sk}/><circle cx="8" cy="10" r="1.5" fill="#FFE14A"/><circle cx="12" cy="10" r="1.5" fill="#FFE14A"/><circle cx="16" cy="10" r="1.5" fill="#FFE14A"/>`,
    );

    const GIFT = `<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="vertical-align:-.2em" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2" fill="#FF6FB0" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><rect x="2" y="7" width="20" height="4" rx="1.5" fill="#FF8FC4" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 7v14" stroke="#FFD21F" stroke-width="3"/><path d="M12 7c-2-4-6-4-6-1 0 2 4 1 6 1zm0 0c2-4 6-4 6-1 0 2-4 1-6 1z" fill="#FFD21F" stroke="#2A2035" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
    const JAR = `<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" style="vertical-align:-.18em" aria-hidden="true"><path d="M7 5h10v3l2 3v8a2 2 0 01-2 2H7a2 2 0 01-2-2v-8l2-3z" fill="#BFE6F5" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="10" cy="15" r="2" fill="#F5B800"/><circle cx="14" cy="13" r="2" fill="#F5B800"/></svg>`;
    const HOUSE = svg(
      `<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1H4a1 1 0 01-1-1z" fill="#FFE14A" ${sk}/><rect x="9.5" y="14" width="5" height="7" fill="#E5322B" ${sk}/>`,
    );
    const UPD = {
      shoes: ['Fast shoes', 'Walk faster', 5, 'Waitress'],
      tray: ['Big tray', 'Carry one more thing', 2, 'Waitress'],
      oven: ['Better cook', 'The cook works faster', 5, 'Kitchen'],
      menu: ['Tastier menu', 'Bigger tips', 5, 'Kitchen'],
      snack: ['Snack bowls', 'Tables wait longer', 5, 'Guests'],
      bench: ['Comfy bench', 'The line waits longer', 5, 'Guests'],
      coffee: ['Better coffee', 'Brews faster, more hearts', 5, 'Guests'],
      sign: ['Bright sign', 'More guests come in', 5, 'Guests'],
    };
    UPS.length = 0;
    Object.keys(UPD).forEach(k => UPS.push([k, UPD[k][0], UPD[k][1], UPD[k][2]]));
    /* restaurant styles: a new look for every room. Each one you own also makes guests a little more patient */
    const STY = [
        [
          'mint',
          'Mint parlor',
          {
            pat: 'check',
            floor: '#E3F7EE',
            floor2: '#D2F0E2',
            plank: null,
            wall: '#F4FFF9',
            stripe: '#2FB58B',
            tint: 'rgba(47,181,139,.12)',
            carpet: '#1E8C6A',
            cf: '#2FB58B',
            cs: '#5CD3A8',
          },
        ],
        [
          'berry',
          'Berry pink',
          {
            pat: 'check',
            floor: '#FCE6F0',
            floor2: '#F7D4E4',
            wall: '#FFF2F8',
            stripe: '#E0457B',
            tint: 'rgba(224,69,123,.12)',
            carpet: '#B8326A',
            cf: '#E0457B',
            cs: '#FF7DB4',
          },
        ],
        [
          'sunny',
          'Sunny side',
          {
            pat: null,
            floor: '#FBE7B0',
            plank: 'rgba(170,120,30,.25)',
            wall: '#FFFBEA',
            stripe: '#F5A300',
            tint: 'rgba(245,163,0,.12)',
            carpet: '#E07A1F',
            cf: '#F09A16',
            cs: '#FFC23D',
          },
        ],
        [
          'night',
          'Neon night',
          {
            pat: 'diamond',
            floor: '#22394A',
            floor2: '#27425A',
            wall: '#1A2E3B',
            stripe: '#3CE0D0',
            tint: 'rgba(60,224,208,.10)',
            carpet: '#2B6E8C',
            cf: '#155A6B',
            cs: '#2A8FA8',
          },
        ],
      ],
      STYC = 1000;
    const owned = P => Object.keys((P && P.sty) || {}).filter(k => STY.some(s => s[0] === k)).length;
    {
      const th0 = window.__dnTH;
      window.__dnTH = S => {
        const b = th0(S),
          s = S && S.sty && STY.find(x => x[0] === S.sty);
        return s ? Object.assign({}, b, s[2]) : b;
      };
    }
    const lvOf = (S, k) => (S && S.up && S.up[k]) || 0;
    {
      const in0 = D.init;
      D.init = function (S, seed, dn0) {
        in0.call(this, S, seed, dn0);
        const P = dnProg(),
          dn = dn0 || (ARS && ARS.dn) || null;
        S.sty = dn && P.styOn && (P.sty || {})[P.styOn] ? P.styOn : '';
        S.decor = dn ? owned(P) : 0;
        S.drinkMax = 12;
      };
    }
    /* decor patience: a slower heart drain for every style owned (4% each) */
    window.__dnPat2 = S => 1 - 0.03 * ((S && S.decor) || 0);

    /* coffee */
    window.__dnCoffee = (S, F, T, x, y) => {
      const lv = lvOf(S, 'coffee');
      F.drink = 0;
      S.drinkMax = 12 * (1 - 0.14 * lv) * __dnK(S, 'pod');
      S.drinkCd = S.drinkMax;
      love(S, T.c, 2 + 0.4 * lv, x, y - 22);
      dnPop(S, 'COFFEE!', x, y - 20, '#FFB347');
      try {
        gnFx('pop', { pitch: 1.15 });
      } catch (e) {
        report(e);
      }
    };
    /* steam over the pot when it is ready, a filling ring while it brews */
    {
      const s0 = window.__dnSigns;
      window.__dnSigns = (c, S, L, t) => {
        s0(c, S, L, t);
        try {
          const x = L.x1 - 6,
            y = L.K - 15;
          if (S.drinkCd > 0 && !(S.fl && S.fl.some(F => F.drink))) {
            const f = S.net && S.net.role === 'guest' ? 0.5 : 1 - Math.max(0, S.drinkCd) / (S.drinkMax || 12);
            c.fillStyle = 'rgba(255,255,255,.92)';
            c.strokeStyle = OL;
            c.lineWidth = 0.3;
            c.beginPath();
            c.arc(x + 5.6, y - 3.6, 2.3, 0, 7);
            c.fill();
            c.stroke();
            c.fillStyle = '#8A4B2A';
            c.beginPath();
            c.moveTo(x + 5.6, y - 3.6);
            c.arc(x + 5.6, y - 3.6, 2.3, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2);
            c.closePath();
            c.fill();
          } else {
            c.strokeStyle = 'rgba(255,255,255,.95)';
            c.lineWidth = 0.8;
            for (let k = 0; k < 2; k++) {
              const ph = (t / 900 + k * 0.5) % 1;
              c.globalAlpha = Math.sin(ph * Math.PI) * 0.9;
              c.beginPath();
              const bx = x - 1 + k * 2,
                by = y - 3 - ph * 5;
              c.moveTo(bx, by + 2);
              c.quadraticCurveTo(bx - 1, by + 1, bx, by);
              c.quadraticCurveTo(bx + 1, by - 1, bx, by - 2);
              c.stroke();
            }
            c.globalAlpha = 1;
          }
        } catch (e) {
          report(e);
        }
      };
    }

    /* double tap: tip + dishes in one trip */
    window.__dnDbl = (S, F, o, pi) => {
      if (o.k !== 'tab') return false;
      const ex = F.q.find(q => q.k === 'tab' && q.i === o.i);
      const T = S.tab[o.i];
      if (!ex || !T || ex.clr || T.st !== 'check') return false;
      if (window.__dnLoad(F) >= window.__dnCap(S, F) || F.dish >= __dnDM(S, F)) {
        window.__dnFull(S, F);
        return true;
      }
      ex.clr = 1;
      if (pi === S.meI) {
        const L = D.lay(S);
        dnPop(S, 'TIP + CLEAR', L.tab[o.i][0], L.tab[o.i][1] - 20, '#7CFF8A');
        try {
          gnFx('tick', { pitch: 1.5 });
        } catch (e) {
          report(e);
        }
      }
      return true;
    };
    window.__dnClr = (S, F, T, i, x, y) => {
      if (T.st !== 'dirty' || T.c) return;
      if (window.__dnLoad(F) >= window.__dnCap(S, F) || F.dish >= __dnDM(S, F)) {
        window.__dnFull(S, F);
        return;
      }
      F.dish++;
      T.st = 'free';
      act(S, 'clear', 20, x, y - 24);
      setTimeout(() => {
        try {
          gnFx('clank', { vol: 0.35 });
        } catch (e) {
          report(e);
        }
      }, 140);
    };
    /* a little plate on your queue number when that stop will also clear the table */
    {
      const q0 = window.__dnQueue;
      window.__dnQueue = (c, S, L) => {
        q0(c, S, L);
        try {
          const F = S.fl[S.meI];
          if (!F) return;
          F.q.forEach((q, k) => {
            if (!q.clr) return;
            const p = qSpot(S, L, q);
            if (!p) return;
            const x = p[0] + 3.6,
              y = p[1] - 2.6;
            c.fillStyle = '#fff';
            c.strokeStyle = HUDT.ink;
            c.lineWidth = 0.45;
            c.beginPath();
            c.ellipse(x, y, 2.9, 1.9, 0, 0, 7);
            c.fill();
            c.stroke();
            c.strokeStyle = '#9AA6B0';
            c.lineWidth = 0.35;
            c.beginPath();
            c.ellipse(x, y, 1.7, 1.05, 0, 0, 7);
            c.stroke();
            c.fillStyle = '#3DB65A';
            c.beginPath();
            c.arc(x + 2.6, y - 1.5, 1.05, 0, 7);
            c.fill();
            c.strokeStyle = '#fff';
            c.lineWidth = 0.3;
            c.beginPath();
            c.moveTo(x + 2.1, y - 1.5);
            c.lineTo(x + 2.5, y - 1.1);
            c.lineTo(x + 3.1, y - 1.9);
            c.stroke();
          });
        } catch (e) {
          report(e);
        }
      };
    }

    /* the chef wears a star for every Better cook level */
    {
      const s0 = window.__dnSigns;
      window.__dnSigns = (c, S, L, t) => {
        s0(c, S, L, t);
        const n = lvOf(S, 'oven');
        if (!n) return;
        const cx = L.chef[0] + Math.sin(t / 1100) * 8,
          y = L.K - 25.5;
        for (let k = 0; k < n; k++) {
          const x = cx + (k - (n - 1) / 2) * 2.6;
          c.fillStyle = '#FFD21F';
          c.strokeStyle = OL;
          c.lineWidth = 0.25;
          c.beginPath();
          for (let j = 0; j < 10; j++) {
            const r = j % 2 ? 0.55 : 1.25,
              a = -Math.PI / 2 + (j * Math.PI) / 5;
            c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
          }
          c.closePath();
          c.fill();
          c.stroke();
        }
      };
    }

    /* rewards: first clear of levels 2, 4, 6, 8 in each restaurant gives a free pick */
    /* menus scroll inside their card (the page itself is locked while a game is open) */
    const dnFit = () => {
      document.querySelectorAll('#view .dnscr2').forEach(el => {
        if (!el.__tm) {
          el.__tm = 1;
          el.addEventListener('touchmove', e => e.stopPropagation(), { passive: true });
        }
      });
      document.querySelectorAll('#view .dnscr').forEach(el => {
        const r = el.getBoundingClientRect(),
          h = Math.max(160, Math.floor(innerHeight - Math.max(0, r.top) - 10));
        el.style.maxHeight = h + 'px';
        el.style.overflowY = 'auto';
        el.style.overscrollBehavior = 'contain';
        el.style.webkitOverflowScrolling = 'touch';
        el.style.width = '100%';
        el.style.paddingBottom = '6px';
        if (!el.__tm) {
          el.__tm = 1;
          el.addEventListener('touchmove', e => e.stopPropagation(), { passive: true });
        }
      });
    };
    const dnFitSoon = () => {
      requestAnimationFrame(() => {
        dnFit();
        setTimeout(dnFit, 120);
      });
    };
    addEventListener('resize', () => {
      if (document.querySelector('#view .dnscr')) dnFit();
    });
    document.addEventListener(
      'click',
      e => {
        const b = e.target && e.target.closest && e.target.closest('[data-act]');
        if (b && b.dataset.act === 'home') {
          DNUI.shop = null;
        }
      },
      true,
    );
    const save = P => {
      try {
        localStorage.setItem('gn-diner-prog', JSON.stringify(P));
      } catch (e) {
        report(e);
      }
    };
    {
      const d0 = window.dnDone;
      window.dnDone = (g, dn, S) => {
        const lv = S.cfg.lv,
          b = ((dnProg()[dn.mode] || {}).s || {})[lv] || 0;
        d0(g, dn, S);
        const st = starsOf(S.cfg, S.score);
        if (!b && st > 0 && lv < 50 && [1, 3, 5, 7].includes(lv % 10)) {
          const P = dnProg();
          P.rw = (P.rw || 0) + 1;
          save(P);
          if (DNUI.res) DNUI.res.rw = 1;
        }
      };
    }
    const opts = P => {
      const up = P.up || {},
        n = P.rwN || 0,
        c = UPS.filter(u => (up[u[0]] || 0) < u[3]).map(u => u[0]);
      STY.forEach(s => {
        if (!(P.sty || {})[s[0]]) c.push('sty:' + s[0]);
      });
      const h = k => {
        let x = 0;
        for (const ch of k + n) x = (x * 31 + ch.charCodeAt(0)) % 9973;
        return x;
      };
      c.sort((a, b) => h(a) - h(b));
      const o = c.slice(0, 2);
      while (o.length < 2) o.push('tips' + o.length);
      return o;
    };
    const can = P => {
      const up = P.up || {},
        co = P.coins || 0;
      return UPS.some(u => (up[u[0]] || 0) < u[3] && co >= upCost(up[u[0]] || 0, u[0]));
    };
    window.__dnShopWant = () => {
      const P = dnProg();
      return (P.rw || 0) > 0 || can(P);
    };
    const btnS = (on, y) =>
      `border:2px solid ${on ? '#2A2035' : '#D8D5DF'};border-radius:99px;background:${on ? y || '#FFD400' : '#F6F5F9'};color:${on ? '#2A2035' : '#9A96A8'};font:inherit;font-weight:900;padding:6px 12px;min-width:74px;min-height:44px;cursor:${on ? 'pointer' : 'default'}`;
    const optCard = (k, P) => {
      if (k.startsWith('tips')) return { ic: JAR, nm: '300 tips', ds: 'Straight into your tip jar' };
      if (k.startsWith('sty:')) {
        const s = STY.find(x => x[0] === k.slice(4));
        return { ic: sw(s), nm: s[1] + ' style', ds: 'A new look for your diner' };
      }
      const u = UPD[k],
        lv = (P.up || {})[k] || 0;
      return { ic: UPICO[k], nm: u[0] + (u[2] > 1 ? ' ' + (lv + 1) : ''), ds: u[1] };
    };
    const sw = s =>
      `<span style="display:inline-block;width:1.3em;height:1.3em;border-radius:50%;border:2px solid #2A2035;background:linear-gradient(135deg,${s[2].stripe} 0 50%,${s[2].floor} 50%);vertical-align:-.25em"></span>`;
    const shop = () => {
      const Z = DNUI.shop,
        P = dnProg(),
        up = P.up || {},
        coins = P.coins || 0,
        rw = P.rw || 0,
        lv = Z.lv,
        R = REST[__dnR(lv)];
      const hd = `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between;text-align:left"><div><div style="font-weight:900;font-size:1.15rem;line-height:1.2">${Z.from != null ? 'Before your next shift' : 'Upgrades and styles'}</div><small style="color:#6C6A78;font-weight:700">Next: ${esc(R.name)} ${__dnKk(lv) + 1}</small></div><span style="background:#FFF5CC;border:2px solid #2A2035;border-radius:99px;padding:4px 12px;color:#2A2035;font-weight:900;white-space:nowrap">Tip jar ${JAR} ${coins.toLocaleString()}</span></div>`;
      let h = '';
      if (rw > 0) {
        h += `<div style="width:100%;border:2px solid #2A2035;border-radius:16px;background:#FFF1B8;padding:10px;margin-bottom:10px;box-shadow:0 3px 0 #2A2035"><b>${GIFT} Reward! Pick one free${rw > 1 ? ' (' + rw + ' waiting)' : ''}</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">`;
        opts(P).forEach(k => {
          const o = optCard(k, P);
          h += `<button data-act="diner-free" data-u="${k}" style="border:2px solid #2A2035;border-radius:14px;background:#fff;padding:8px 6px;font:inherit;color:#2A2035;cursor:pointer;min-height:44px"><span style="font-size:1.4rem">${o.ic}</span><br><b>${esc(o.nm)}</b><br><small style="color:#6C6A78;font-weight:700">${esc(o.ds)}</small><br><span style="display:inline-block;margin-top:6px;background:#3DB65A;color:#fff;border-radius:99px;padding:2px 10px;font-weight:900;font-size:.8rem">FREE</span></button>`;
        });
        h += '</div></div>';
      }
      let grp = '';
      h += `<div class="dnupg" style="width:100%;border:2px solid #2A2035;border-radius:16px;overflow:hidden;display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));background:#fff">`;
      UPS.forEach(([k, nm, ds, mx]) => {
        const g = UPD[k][3],
          l = up[k] || 0,
          cost = upCost(l, k),
          full = l >= mx,
          ok = !full && coins >= cost;
        if (g !== grp) {
          grp = g;
          h += `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">${g}</div>`;
        }
        h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${UPICO[k] || '⭐'}</span><span style="flex:1;min-width:0"><b style="white-space:nowrap">${nm}</b> <span style="letter-spacing:0;font-size:.7rem;white-space:nowrap">${'●'.repeat(l)}<span style="color:#D8D5DF">${'●'.repeat(mx - l)}</span></span><small style="display:block;color:#6C6A78;font-weight:700">${ds}</small></span>${full ? '<span style="font-weight:900;color:#1F8A3B">Max</span>' : `<button ${ok ? '' : 'disabled'} data-act="diner-buy" data-u="${k}" aria-label="Buy ${nm} for ${cost} tips" style="${btnS(ok)}">${JAR} ${cost.toLocaleString()}</button>`}</div>`;
      });
      h += `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">Restaurant style <span style="text-transform:none;letter-spacing:0;font-weight:700">· each one owned: guests 3% more patient</span></div>`;
      const on = P.styOn || '',
        mine = P.sty || {};
      h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${HOUSE}</span><span style="flex:1"><b>Each restaurant's own look</b></span>${on ? `<button data-act="diner-sty" data-s="" style="${btnS(1, '#fff')}">Use</button>` : '<span style="font-weight:900;color:#1F8A3B">In use</span>'}</div>`;
      STY.forEach(s => {
        const has = mine[s[0]],
          ok = coins >= STYC;
        h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff">${sw(s)}<span style="flex:1"><b>${s[1]}</b></span>${has ? (on === s[0] ? '<span style="font-weight:900;color:#1F8A3B">In use</span>' : `<button data-act="diner-sty" data-s="${s[0]}" style="${btnS(1, '#fff')}">Use</button>`) : `<button ${ok ? '' : 'disabled'} data-act="diner-stybuy" data-s="${s[0]}" aria-label="Buy ${s[1]} for ${STYC} tips" style="${btnS(ok)}">${JAR} ${STYC.toLocaleString()}</button>`}</div>`;
      });
      h += '</div>';
      const ft = `<div style="display:flex;gap:10px;align-items:center"><button class="btn ghost" style="flex:0 0 auto;min-width:96px;margin:0" data-act="diner-levels">Levels</button><button class="btn arcplay" style="flex:1;margin:0" data-act="diner-shopgo"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>Start ${esc(R.name)} ${__dnKk(lv) + 1}</button></div>`;
      return `<div class="dnshopo" style="position:fixed;left:0;top:0;width:100vw;height:100dvh;z-index:60;background:rgba(42,32,53,.6);display:flex;align-items:stretch;justify-content:center;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box"><div style="background:#fff;border:2px solid #2A2035;border-radius:20px;width:min(100%,780px);display:flex;flex-direction:column;overflow:hidden;color:#2A2035"><div style="padding:10px 14px;border-bottom:1px solid #E4E1EA">${hd}</div><div class="dnscr2" style="flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px">${h}</div><div style="padding:8px 12px;border-top:1px solid #E4E1EA">${ft}</div></div></div>`;
    };
    /* the level list gets a way in, with a gift tag when a reward is waiting */
    {
      const pk0 = window.__dnMenu.picker;
      window.__dnMenu.picker = mode => {
        const h = pk0(mode),
          P = dnProg(),
          rw = P.rw || 0,
          i = h.indexOf(
            '<div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 8px;font-weight:900;width:100%"><span>Upgrades</span>',
          );
        const b = `<button class="btn ${rw ? 'arcplay' : 'ghost'}" style="width:100%;margin-top:14px" data-act="diner-shop">${rw ? GIFT + ' Free reward! ' : ''}Upgrades and styles</button>`;
        dnFitSoon();
        const w = x => '<div class="dnscr">' + x + '</div>';
        if (i < 0) return w(h + b);
        const j = h.indexOf('<button class="link" data-act="diner-back"', i);
        return w(h.slice(0, i) + b + (j > 0 ? h.slice(j) : ''));
      };
    }
    {
      const GD = G.diner,
        ov = GD.view,
        oa = GD.act;
      GD.view = function (g) {
        const playing = ARS && ARS.gid === g.id && ARS.on;
        if (!DNUI.shop || playing) return ov.call(this, g);
        const r = DNUI.res,
          pk = DNUI.pick;
        DNUI.res = null;
        DNUI.pick = DNUI.shop.mode;
        let html;
        try {
          html = ov.call(this, g);
        } finally {
          DNUI.res = r;
          DNUI.pick = pk;
        }
        dnFitSoon();
        return html + shop();
      };
      GD.act = async function (a, t, g) {
        if (a === 'diner-shop') {
          const P = dnProg(),
            m = DNUI.pick || 'solo',
            u = Math.min(NLV - 1, (P[m] || {}).u || 0);
          DNUI.shop = { lv: u, mode: m, at: performance.now() };
          DNUI.res = null;
          try {
            gnFx('tick');
          } catch (e) {
            report(e);
          }
          render();
          return;
        }
        if (
          a === 'diner-go' &&
          DNUI.res &&
          !DNUI.shop &&
          +t.dataset.l === __dnNext(DNUI.res.lv) &&
          window.__dnShopWant()
        ) {
          DNUI.shop = { lv: DNUI.res.lv + 1, mode: DNUI.res.mode, from: DNUI.res.lv, at: performance.now() };
          try {
            gnFx('tick', { pitch: 1.2 });
          } catch (e) {
            report(e);
          }
          render();
          return;
        }
        if (
          DNUI.shop &&
          /^diner-(free|buy|sty|stybuy|shopgo|levels)$/.test(a) &&
          performance.now() - (DNUI.shop.at || 0) < 450
        )
          return;
        if (a === 'diner-free') {
          const P = dnProg(),
            k = t.dataset.u || '';
          if (!(P.rw > 0)) return;
          P.rw--;
          P.rwN = (P.rwN || 0) + 1;
          if (k.startsWith('tips')) P.coins = (P.coins || 0) + 300;
          else if (k.startsWith('sty:')) {
            (P.sty = P.sty || {})[k.slice(4)] = 1;
            P.styOn = k.slice(4);
          } else {
            const u = UPS.find(x => x[0] === k);
            if (u) {
              P.up = P.up || {};
              P.up[k] = Math.min(u[3], (P.up[k] || 0) + 1);
            }
          }
          save(P);
          try {
            gnSfx('ding');
          } catch (e) {
            report(e);
          }
          try {
            gnFx('coin');
          } catch (e) {
            report(e);
          }
          try {
            toast(
              (k.startsWith('tips')
                ? '+300 tips added to your jar'
                : k.startsWith('sty:')
                  ? 'New style added and switched on'
                  : (UPD[k] ? UPD[k][0] : 'Upgrade') + ' upgraded') + '!',
            );
          } catch (e) {
            report(e);
          }
          render();
          return;
        }
        if (a === 'diner-stybuy') {
          const P = dnProg(),
            s = t.dataset.s;
          if (STY.some(x => x[0] === s) && !(P.sty || {})[s] && (P.coins || 0) >= STYC) {
            P.coins -= STYC;
            (P.sty = P.sty || {})[s] = 1;
            P.styOn = s;
            save(P);
            try {
              gnSfx('ding');
            } catch (e) {
              report(e);
            }
          }
          render();
          return;
        }
        if (a === 'diner-sty') {
          const P = dnProg(),
            s = t.dataset.s || '';
          if (!s || (P.sty || {})[s]) {
            P.styOn = s;
            save(P);
            try {
              gnFx('pop');
            } catch (e) {
              report(e);
            }
          }
          render();
          return;
        }
        if (a === 'diner-shopgo' && DNUI.shop) {
          const Z = DNUI.shop;
          DNUI.shop = null;
          DNUI.res = null;
          DNUI.pick = Z.mode;
          return oa.call(this, 'diner-go', { dataset: { l: String(Z.lv) } }, g);
        }
        if (a === 'diner-levels' || a === 'diner-back') {
          if (DNUI.shop) {
            DNUI.shop = null;
            DNUI.res = null;
            if (a === 'diner-levels') {
              render();
              return;
            }
          }
        }
        return oa.call(this, a, t, g);
      };
    }
    /* safe saves, more upgrades, stars, equipment, gentle help, new guests, achievements */
    {
      const K13 = 'gn-diner-prog',
        BAK = 'gn-diner-prog-bak';
      /* online copy of your progress, so a lost or wiped phone never loses it */
      let pushT = 0;
      const dnPush = P => {
        try {
          if (typeof store === 'undefined' || !store.db || !me || (typeof practice !== 'undefined' && practice)) return;
          const c = JSON.parse(JSON.stringify(P));
          clearTimeout(pushT);
          pushT = setTimeout(() => {
            try {
              store.db
                .doc('meta/diner')
                .set({ [me]: c }, { merge: true })
                .catch(() => {});
            } catch (e) {
              report(e);
            }
          }, 1500);
        } catch (e) {
          report(e);
        }
      };
      let pulled = 0;
      const dnPull = () => {
        if (pulled) return;
        try {
          if (typeof store === 'undefined' || !store.db || !me || (typeof practice !== 'undefined' && practice)) return;
          pulled = 1;
          store.db
            .doc('meta/diner')
            .get()
            .then(s => {
              const d = s && s.exists ? s.data() : null,
                R = d && d[me];
              if (!R || typeof R !== 'object') return;
              const L = dnProg();
              if (!Object.keys(L).length || (R.at || 0) > (L.at || 0) + 2000) {
                localStorage.setItem(K13, JSON.stringify(R));
                try {
                  render();
                } catch (e) {
                  report(e);
                }
              }
            })
            .catch(() => {
              pulled = 0;
            });
        } catch (e) {
          report(e);
        }
      };
      /* every save keeps the one before it, and a damaged save falls back to that copy */
      try {
        const SP = Storage.prototype;
        if (!SP.sheetsReady) {
          SP.sheetsReady = 1;
          const g0 = SP.getItem,
            s0 = SP.setItem;
          SP.setItem = function (k, v) {
            if (k === K13 && this === window.localStorage) {
              try {
                const o = g0.call(this, K13);
                if (o) {
                  JSON.parse(o);
                  s0.call(this, BAK, o);
                }
              } catch (e) {
                report(e);
              }
              try {
                const P = JSON.parse(v);
                if (P && typeof P === 'object') {
                  P.v = 2;
                  P.at = Date.now();
                  v = JSON.stringify(P);
                  dnPush(P);
                }
              } catch (e) {
                report(e);
              }
            }
            return s0.call(this, k, v);
          };
          SP.getItem = function (k) {
            const v = g0.call(this, k);
            if (k === K13 && this === window.localStorage) {
              let ok = false;
              try {
                const P = JSON.parse(v);
                ok = !!P && typeof P === 'object';
              } catch (e) {
                report(e);
              }
              if (!ok) {
                const b = g0.call(this, BAK);
                if (b) return b;
              }
            }
            return v;
          };
        }
      } catch (e) {
        report(e);
      }

      /* six more upgrades (tips), 2 levels each */
      Object.assign(UPD, {
        pad: ['Order pad', 'Guests choose 15% faster per level', 2, 'Waitress'],
        serve: ['Friendly smile', 'Waiting tables 10% calmer per level, more hearts', 2, 'Waitress'],
        clear: ['Bus tub', 'Carry one more dirty plate per level', 2, 'Waitress'],
        station: ['Second cook', 'Kitchen 15% faster per level when 2+ orders cook', 2, 'Kitchen'],
        tables: ['Comfy tables', 'Guests eat 10% faster per level', 2, 'Guests'],
        equip: ['Quick reset', 'Podium and coffee 10% quicker per level', 2, 'Guests'],
      });
      window.DINER_UPGRADES = {
        pad: [400, 1200],
        serve: [400, 1200],
        clear: [500, 1300],
        station: [500, 1300],
        tables: [400, 1200],
        equip: [400, 1200],
      };
      UPS.length = 0;
      ['Waitress', 'Kitchen', 'Guests'].forEach(gp =>
        Object.keys(UPD).forEach(k => {
          if (UPD[k][3] === gp) UPS.push([k, UPD[k][0], UPD[k][1], UPD[k][2]]);
        }),
      );
      UPICO.pad = svg(
        `<rect x="6" y="3" width="12" height="18" rx="2" fill="#fff" ${sk}/><path d="M9 8h6M9 12h6M9 16h4" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round"/>`,
      );
      UPICO.serve = svg(
        `<circle cx="12" cy="12" r="9" fill="#FFE14A" ${sk}/><circle cx="9" cy="10" r="1.2" fill="#2A2035"/><circle cx="15" cy="10" r="1.2" fill="#2A2035"/><path d="M8 14c2 3 6 3 8 0" fill="none" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round"/>`,
      );
      UPICO.clear = svg(
        `<path d="M3 9h18l-2 10H5z" fill="#9BD8FF" ${sk}/><ellipse cx="12" cy="9" rx="7" ry="2" fill="#fff" ${sk}/>`,
      );
      UPICO.station = svg(
        `<path d="M7 11a4 4 0 113-6 4 4 0 117 3 3 3 0 01-2 5H8a3 3 0 01-1-2z" fill="#fff" ${sk}/><rect x="8" y="13" width="9" height="7" rx="1" fill="#fff" ${sk}/>`,
      );
      UPICO.tables = svg(
        `<rect x="3" y="8" width="18" height="4" rx="1.5" fill="#C98A4B" ${sk}/><path d="M6 12v8M18 12v8" ${sk}/>`,
      );
      UPICO.equip = svg(
        `<circle cx="12" cy="13" r="8" fill="#fff" ${sk}/><path d="M12 8v5l3 2" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M10 3h4" ${sk}/>`,
      );

      /* restaurant equipment, bought with stars */
      const EQ = [
          [
            ['grill', 'Double burger grill', 'Food cooks 10% faster', 'cook'],
            ['soda', 'Faster soda fountain', 'Podium and coffee 10% quicker', 'equip'],
            ['dess', 'Specialty dessert menu', 'Tips 8% bigger', 'tip'],
          ],
          [
            ['blend', 'Smoothie blender bar', 'Food cooks 10% faster', 'cook'],
            ['torch', 'Tiki torches', 'Guests 8% more patient', 'pat'],
            ['fruit', 'Fruit platter menu', 'Tips 8% bigger', 'tip'],
          ],
          [
            ['grill2', 'Second grill', 'Food cooks 10% faster', 'cook'],
            ['view', 'Ocean view booths', 'Guests 8% more patient', 'pat'],
            ['catch', 'Fresh catch menu', 'Tips 8% bigger', 'tip'],
          ],
          [
            ['brick', 'Brick pizza oven', 'Food cooks 10% faster', 'cook'],
            ['bread', 'Breadstick basket', 'Guests 8% more patient', 'pat'],
            ['patio', 'Garden patio', 'Guests eat 10% faster', 'eat'],
          ],
          [
            ['cart', 'Dessert cart', 'Tips 8% bigger', 'tip'],
            ['velvet', 'Velvet booths', 'Guests 8% more patient', 'pat'],
            ['espr', 'Espresso machine', 'Podium and coffee 10% quicker', 'equip'],
          ],
        ],
        EQC = [4, 6, 8];
      const earned = (P, m) => Object.values((P[m] || {}).s || {}).reduce((a, b) => a + (+b || 0), 0);
      const allStars = P => earned(P, 'solo') + earned(P, 'co');
      const wallet = P => Math.max(0, allStars(P) + (P.sb || 0) - (P.ssp || 0));
      /* stars open the next restaurant (solo). Anything already open stays open. */
      const GATE = [0, 12, 26, 42, 60];
      const gate = P => {
        const M = P.solo;
        if (!M) return;
        const g13 = (P.g13 || {}).solo || 0,
          tot = earned(P, 'solo');
        M.wait = 0;
        for (let r = 1; r < REST.length; r++) {
          const first = r * 10;
          if (g13 >= first) continue;
          const cleared = ((M.s || {})[first - 1] || 0) > 0;
          if ((M.u || 0) >= first - 1 && cleared) {
            if (tot >= GATE[r]) {
              if (M.u < first) M.u = first;
            } else {
              M.u = first - 1;
              M.wait = r;
              break;
            }
          }
        }
      };
      const g13 = P => {
        if (!P.g13) {
          P.g13 = { solo: (P.solo || {}).u || 0, co: (P.co || {}).u || 0 };
          return true;
        }
        return false;
      };
      /* new kinds of guests, opened by your total stars (solo shifts) */
      const CT = [
        ['exec', 10, 'EXECUTIVE', '#1F4FA8', 'In a hurry, but tips double'],
        ['gen', 20, 'BIG TIPPER', '#1F8A3B', 'Keep them happy for a huge tip'],
        ['spec', 35, 'SPECIAL ORDER', '#D97F08', 'Their food takes longer, tips double'],
        ['fam', 50, 'FAMILY', '#2E9E5B', 'A group of four, tips big'],
      ];

      /* each restaurant's own twist in its later levels (levels 6-10) */
      const MECH = [
        [
          'shake',
          'Milkshakes!',
          'Pink MILKSHAKE guests want a shake. Grab a drink at the drink station and bring it over for a big tip',
        ],
        [
          'torch',
          'Tiki torches!',
          'When the torch by the door goes out the line gets grumpy. Tap the podium to light it again',
        ],
        [
          'flip',
          'Grill flip!',
          'When FLIP! shows over the kitchen, tap the kitchen to flip the food. It cooks much faster. Wait too long and it burns',
        ],
        ['hot', 'Hot pizza!', 'Serve food within 8 seconds of it reaching the counter for a HOT! bonus tip'],
        ['spot', 'Spotlight!', 'Collect the check from the table in the spotlight for almost double tips'],
      ];
      try {
        MECH.forEach((m, r) => {
          const n = r * 10 + 5;
          NEWS[n] = (NEWS[n] ? NEWS[n] + ' ' : '') + m[1] + ' ' + m[2] + '.';
        });
      } catch (e) {
        report(e);
      }
      window.__dnTick = (S, L, dt) => {
        try {
          const m = S.mech;
          if (!m || S.phase === 'intro') return;
          if (!S.mi && S.t > 0.3) {
            S.mi = 1;
            const d = MECH.find(x => x[0] === m);
            dnPop(S, 'NEW HERE: ' + d[1].toUpperCase(), L.W / 2, 34, '#FFE14A', true);
            try {
              gnFx('chime');
            } catch (e) {
              report(e);
            }
          }
          if (m === 'torch' && !S.torOut) {
            S.tor -= dt;
            if (S.tor <= 0) {
              S.torOut = 1;
              dnPop(S, 'TORCH OUT!', L.pod[0], L.pod[1] - 20, '#FF8A3D');
              try {
                gnFx('thunk', { pitch: 1.2 });
              } catch (e) {
                report(e);
              }
            }
          }
          if (m === 'flip')
            S.kit.forEach(k => {
              if (k.t0 == null) k.t0 = k.t;
              if (!k.fl && k.t < k.t0 * 0.55) {
                k.fl = 1;
                k.fw = 3.5;
              } else if (k.fl === 1) {
                k.fw -= dt;
                if (k.fw <= 0) {
                  k.fl = 2;
                  k.t += 1.5;
                  dnPop(S, 'BURNT!', L.clip[0] + 4, L.clip[1] - 22, '#9A96A8');
                }
              }
            });
          if (m === 'spot') {
            if (S.spot != null && !(S.tab[S.spot] && S.tab[S.spot].c)) S.spT = Math.min(S.spT, 0.8);
            S.spT -= dt;
            if (S.spT <= 0) {
              const occ = S.tab.map((T, i) => (T.c && T.st !== 'dirty' ? i : -1)).filter(i => i >= 0);
              S.spot = occ.length ? occ[Math.floor(S.rnd() * occ.length)] : null;
              S.spT = 12;
            }
          }
        } catch (e) {
          report(e);
        }
      };
      window.__dnClip = (S, F) => {
        if (S.mech !== 'flip') return;
        let n = 0;
        S.kit.forEach(k => {
          if (k.fl === 1) {
            k.fl = 2;
            k.t *= 0.35;
            n++;
          }
        });
        if (n) {
          try {
            const L = D.lay(S);
            dnPop(S, 'FLIPPED!', L.clip[0] + 4, L.clip[1] - 22, '#FFB347');
            gnFx('pop', { pitch: 1.3 });
          } catch (e) {
            report(e);
          }
        }
      };
      window.__dnPod2 = (S, F) => {
        if (S.mech !== 'torch' || !S.torOut) return;
        S.torOut = 0;
        S.tor = 12 + S.rnd() * 10;
        try {
          const L = D.lay(S);
          dnPop(S, 'TORCH LIT!', L.pod[0], L.pod[1] - 20, '#FFB347');
          gnFx('pop');
        } catch (e) {
          report(e);
        }
      };
      window.__dnPassed = (S, k) => {
        if (S.mech !== 'hot') return;
        const T = S.tab[k.i];
        if (T) T.hotT = S.t;
      };
      {
        const cf0 = window.__dnCoffee;
        window.__dnCoffee = (S, F, T, x, y) => {
          const c = T && T.c,
            want = c && c.shake && !c.shook;
          cf0(S, F, T, x, y);
          if (want) {
            c.shook = 1;
            try {
              love(S, c, 1.5, x, y - 22);
            } catch (e) {
              report(e);
            }
            dnPop(S, 'MILKSHAKE!', x, y - 28, '#FF8FC4');
          }
        };
      }
      {
        const s1 = window.__dnSigns;
        window.__dnSigns = (c, S, L, t) => {
          s1(c, S, L, t);
          try {
            const m = S.mech;
            if (!m || S.phase !== 'play') return;
            const blink = Math.sin(t / 160) > 0;
            if (m === 'torch') {
              const x = L.pod[0] - 8,
                y = L.pod[1] + 2;
              c.fillStyle = '#8A5A2E';
              c.strokeStyle = OL;
              c.lineWidth = 0.3;
              c.fillRect(x - 1, y - 16, 2, 16);
              c.strokeRect(x - 1, y - 16, 2, 16);
              c.fillStyle = '#C98A4B';
              c.fillRect(x - 2, y - 18, 4, 3);
              if (!S.torOut) {
                const f = 1 + Math.sin(t / 90) * 0.15;
                c.fillStyle = '#FF8A1F';
                c.beginPath();
                c.ellipse(x, y - 21, 2.6 * f, 4 * f, 0, 0, 7);
                c.fill();
                c.fillStyle = '#FFE14A';
                c.beginPath();
                c.ellipse(x, y - 20.2, 1.3, 2.2, 0, 0, 7);
                c.fill();
              } else {
                c.fillStyle = 'rgba(120,120,130,.6)';
                for (let q = 0; q < 2; q++) {
                  const ph = (t / 500 + q * 0.5) % 1;
                  c.beginPath();
                  c.arc(x + q, y - 20 - ph * 6, 1.2 + ph, 0, 7);
                  c.fill();
                }
                if (blink) pill(c, 'Tap podium to relight', L.pod[0] + 4, L.pod[1] - 30, '#E5322B', '#fff');
              }
            }
            if (m === 'flip' && S.kit.some(k => k.fl === 1) && blink)
              pill(c, 'FLIP!', L.clip[0] + 6, L.clip[1] - 24, '#FFB347', '#2A2035');
            if (m === 'hot')
              S.pass.forEach((o, j) => {
                if (!o) return;
                const T = S.tab[o.i];
                if (T && T.hotT != null && S.t - T.hotT < 8)
                  pill(c, 'HOT ' + Math.ceil(8 - (S.t - T.hotT)), L.pass[j][0], L.pass[j][1] - 12, '#FF7A1A', '#fff');
              });
            if (m === 'spot' && S.spot != null && S.tab[S.spot] && S.tab[S.spot].c) {
              const [x, y] = L.tab[S.spot];
              c.fillStyle = 'rgba(255,236,140,.28)';
              c.beginPath();
              c.moveTo(x - 3, 0);
              c.lineTo(x + 3, 0);
              c.lineTo(x + 16, y + 6);
              c.lineTo(x - 16, y + 6);
              c.closePath();
              c.fill();
              c.fillStyle = 'rgba(255,236,140,.35)';
              c.beginPath();
              c.ellipse(x, y + 2, 16, 6, 0, 0, 7);
              c.fill();
            }
          } catch (e) {
            report(e);
          }
        };
      }

      /* what each upgrade, item, guest and the gentle help do in play */
      const has = (S, e) => !!(S && S.eqs && S.eqs.includes(e));
      window.__dnK = (S, kind, x) => {
        try {
          const u = k => lvOf(S, k);
          let f = 1;
          if (kind === 'menu') return 1 + 0.15 * u('pad');
          if (kind === 'eat') return (1 + 0.1 * u('tables')) * (has(S, 'eat') ? 1.1 : 1);
          if (kind === 'pat') {
            const T = x;
            if (T && (T.st === 'wait' || T.st === 'kitchen' || T.st === 'kitchen0')) f *= 1 - 0.1 * u('serve');
            if (has(S, 'pat')) f *= 0.92;
            if (T && T.c && T.c.exec) f *= 1.6;
            if (T && T.c && T.c.shake && !T.c.shook) f *= 1.25;
            return f;
          }
          if (kind === 'line') {
            if (has(S, 'pat')) f *= 0.92;
            if (x && x.exec) f *= 1.6;
            if (S.mech === 'torch' && S.torOut) f *= 1.4;
            return f;
          }
          if (kind === 'tip') {
            const c = x || {};
            if (has(S, 'tip')) f *= 1.08;
            if (c.exec) f *= 2.2;
            if (c.gen) f *= c.p >= 3.5 ? 1.8 : 1.2;
            if (c.spec) f *= 2;
            if (c.fam) f *= 1.8;
            if (c.hot) f *= 1.5;
            if (c.shook) f *= 1.5;
            if (S.mech === 'spot' && S.spot != null && S.tab && S.tab[S.spot] && S.tab[S.spot].c === c) {
              f *= 1.8;
              try {
                const L = D.lay(S);
                dnPop(S, 'SPOTLIGHT!', L.tab[S.spot][0], L.tab[S.spot][1] - 38, '#FFE14A');
              } catch (e) {
                report(e);
              }
            }
            return f;
          }
          if (kind === 'kit') {
            if (S.kit && S.kit.length >= 2) f *= 1 + 0.15 * u('station');
            if (has(S, 'cook')) f *= 1.1;
            const T = x && S.tab && S.tab[x.i];
            if (T && T.c && T.c.spec) f /= 1.4;
            return f;
          }
          if (kind === 'pod') return 1 / (1 + 0.1 * u('equip') + (has(S, 'equip') ? 0.1 : 0));
          return 1;
        } catch (_) {
          return 1;
        }
      };
      window.__dnHt = (S, T) => {
        let h = 0.4 * lvOf(S, 'serve');
        try {
          if (S.mech === 'hot' && T && T.c && T.hotT != null && S.t - T.hotT < 8) {
            T.c.hot = 1;
            h += 0.5;
            const L = D.lay(S),
              i = S.tab.indexOf(T);
            if (i >= 0) dnPop(S, 'HOT!', L.tab[i][0], L.tab[i][1] - 34, '#FF7A1A');
          }
        } catch (e) {
          report(e);
        }
        return h;
      };
      window.__dnDM = (S, F) => 2 + (((F && F.up) || (S && S.up) || {}).clear || 0);
      /* a bigger bus tub also means dirty plates take less room in your hands */
      {
        const ld0 = window.__dnLoad;
        window.__dnLoad = F => {
          const n = ld0(F),
            cl = window.__dnCL || 0;
          if (!cl || !F || !F.dish) return n;
          return n - F.dish + Math.ceil(F.dish / (1 + cl));
        };
      }
      window.__dnFlags2 = (S, g) => {
        try {
          if (S.mech === 'shake' && !g.critic && !g.thief && S.rnd() < 0.18) {
            g.shake = 1;
            return g;
          }
          if (!S.ct || !S.ct.length || g.critic || g.baby || g.vip || g.loud || g.book || g.big || g.party || g.thief)
            return g;
          const r = S.rnd;
          if (r() > 0.16) return g;
          const k = S.ct[Math.floor(r() * S.ct.length)];
          if (k === 'fam') {
            if (g.n < 2 || (g.n < 3 && __dnBigFull(S))) return g;
            g.n = 4;
            const c0 = g.cols[0],
              c1 = g.cols[g.cols.length - 1];
            g.cols = [c0, c0, c1, c1];
            if (S.cfg.baby) g.baby = 1;
          }
          g[k] = 1;
          if (!S.seen13) S.seen13 = {};
          if (!S.seen13[k]) {
            S.seen13[k] = 1;
            const P = dnProg();
            P.cseen = P.cseen || {};
            if (!P.cseen[k]) {
              P.cseen[k] = 1;
              save(P);
              const d = CT.find(x => x[0] === k),
                L = D.lay(S);
              dnPop(S, 'NEW GUEST: ' + d[2] + '!', L.W / 2, 36, d[3], true);
              setTimeout(() => {
                try {
                  dnPop(S, d[4], L.W / 2, 44, '#fff');
                } catch (e) {
                  report(e);
                }
              }, 900);
              try {
                gnFx('chime');
              } catch (e) {
                report(e);
              }
            }
          }
        } catch (e) {
          report(e);
        }
        return g;
      };

      {
        const in1 = D.init;
        D.init = function (S, seed, dn0) {
          in1.call(this, S, seed, dn0);
          try {
            const dn = dn0 || (ARS && ARS.dn) || null;
            S.mech = dn && S.cfg && S.cfg.k >= 5 ? (MECH[S.cfg.r] || [''])[0] : '';
            S.tor = 14;
            S.torOut = 0;
            S.spot = null;
            S.spT = 3;
            S.mi = 0;
            S.eqs = [];
            S.ct = [];
            S.ease = 0;
            S.bg = 0;
            window.__dnCL = lvOf(S, 'clear');
            if (!dn) return;
            const P = dnProg(),
              r = (S.cfg && S.cfg.r) || 0,
              own = (P.eq || {})[r] || {};
            S.eqs = (EQ[r] || []).filter(e => own[e[0]]).map(e => e[3]);
            if (dn.mode === 'solo' && !S.cfg.co) {
              const tot = allStars(P);
              S.ct = CT.filter(c => tot >= c[1]).map(c => c[0]);
              const e = ((P.ad || {})[r] || {}).e || 0;
              if (e > 0) {
                S.cfg.rate *= 1 - e;
                S.cfg.calm *= 1 - e;
                S.ease = e;
              }
              if ((P.s3 || 0) >= 3) S.bg = 1;
            }
          } catch (e) {
            report(e);
          }
        };
      }
      /* the 3-star streak bonus goal sits under the score while it is on */
      {
        const s0 = window.__dnSigns;
        window.__dnSigns = (c, S, L, t) => {
          s0(c, S, L, t);
          try {
            if (S.bg && S.phase === 'play') {
              const ok = !S.left;
              pill(
                c,
                ok ? 'BONUS: NOBODY WALKS OUT  +2 STARS' : 'BONUS MISSED',
                L.W / 2,
                L.K - 31,
                ok ? '#3DB65A' : '#9A96A8',
                '#fff',
              );
            }
          } catch (e) {
            report(e);
          }
        };
      }

      /* arcade achievements, each one gives one free pick */
      const ACH13 = [
        ['dnSpeed', '🏃', 'Speedy Server', 'Serve 40 guests in one Diner shift', P => ((P.st13 || {}).sv || 0) >= 40],
        [
          'dnKitch',
          '👩‍🍳',
          'Kitchen Commander',
          'Max out every Diner kitchen upgrade',
          P => UPS.filter(u => UPD[u[0]][3] === 'Kitchen').every(u => ((P.up || {})[u[0]] || 0) >= u[3]),
        ],
        [
          'dnFav',
          '💖',
          'Customer Favorite',
          'Finish 5 Diner shifts with nobody walking out',
          P => ((P.st13 || {}).nw || 0) >= 5,
        ],
        [
          'dnPerf',
          '✨',
          'Perfect Service',
          'Get 3 stars in a Diner shift with nobody walking out',
          P => ((P.st13 || {}).pf || 0) >= 1,
        ],
        [
          'dnMenu',
          '📋',
          'Menu Master',
          'Own all 3 pieces of equipment in one restaurant',
          P => Object.values(P.eq || {}).some(o => Object.keys(o || {}).length >= 3),
        ],
        [
          'dnStar',
          '🌟',
          'Restaurant Superstar',
          '3 stars on every level of one restaurant',
          P =>
            REST.some((_, r) =>
              [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].every(
                k => (((P.solo || {}).s || {})[r * 10 + k] || 0) >= 3 || (((P.co || {}).s || {})[r * 10 + k] || 0) >= 3,
              ),
            ),
        ],
        [
          'dnDuo',
          '🤝',
          'Dynamic Duo',
          'Get 3 stars in a Diner shift together',
          P => Object.values((P.co || {}).s || {}).some(v => v >= 3),
        ],
      ];
      const achReg = () => {
        try {
          if (typeof ACH === 'undefined' || ACH.some(a => a[0] === 'dnSpeed')) return;
          window.__dnAch13 = 1;
          ACH13.forEach(a =>
            ACH.push([
              a[0],
              a[1],
              a[2],
              a[3],
              (w, all, p) => {
                try {
                  return p === me && !!a[4](dnProg());
                } catch (_) {
                  return false;
                }
              },
            ]),
          );
        } catch (e) {
          report(e);
        }
      };
      setTimeout(achReg, 0);
      setTimeout(achReg, 3000);
      const achGive = P => {
        P.achR = P.achR || {};
        const got = [];
        ACH13.forEach(a => {
          if (!P.achR[a[0]] && a[4](P)) {
            P.achR[a[0]] = 1;
            P.rw = (P.rw || 0) + 1;
            got.push(a[2]);
          }
        });
        return got;
      };
      const achToast = got => {
        if (got.length)
          try {
            toast(got.join(', ') + '! Free upgrade pick waiting.');
            gnSfx('ding');
          } catch (e) {
            report(e);
          }
      };

      /* after each shift */
      {
        const d1 = window.dnDone;
        window.dnDone = (g, dn, S) => {
          {
            const P0 = dnProg();
            if (g13(P0)) save(P0);
          }
          d1(g, dn, S);
          try {
            achReg();
            const P = dnProg(),
              cf = S.cfg,
              st = starsOf(cf, S.score),
              solo = dn.mode === 'solo',
              R = DNUI.res || {};
            if (solo) gate(P);
            if (solo) {
              const a = ((P.ad = P.ad || {})[cf.r] = P.ad[cf.r] || { h: [], e: 0 });
              a.h = (a.h || []).concat(st > 0 ? 1 : 0).slice(-5);
              const fails = a.h.filter(x => !x).length;
              if (st === 0 && fails >= 3) a.e = Math.min(0.08, Math.round((a.e + 0.02) * 100) / 100);
              else if (st > 0) a.e = Math.max(0, Math.round((a.e - 0.02) * 100) / 100);
            }
            let bonus = 0;
            if (S.bg) {
              if (!S.left) {
                P.sb = (P.sb || 0) + 2;
                bonus = 1;
                R.bg13 = 1;
              }
              P.s3 = 0;
            } else P.s3 = solo && st === 3 ? (P.s3 || 0) + 1 : solo ? 0 : P.s3 || 0;
            const s = (P.st13 = P.st13 || {});
            s.sv = Math.max(s.sv || 0, S.served || 0);
            if (!S.left && st > 0) s.nw = (s.nw || 0) + 1;
            if (!S.left && st === 3) s.pf = (s.pf || 0) + 1;
            const got = achGive(P);
            if (got.length && DNUI.res) DNUI.res.rw = 1;
            save(P);
            if (bonus)
              try {
                toast('Bonus goal done: +2 stars to spend!');
              } catch (e) {
                report(e);
              }
            setTimeout(() => achToast(got), bonus ? 2200 : 0);
          } catch (e) {
            try {
              console.warn('dn13', e);
            } catch (e) {
              report(e);
            }
          }
        };
      }

      /* level list: stars, the next restaurant's star goal, new guests */
      const starBar = P => {
        const tot = allStars(P),
          w = wallet(P),
          M = P.solo || {},
          nx = CT.find(c => allStars(P) < c[1]);
        let h = `<div style="width:100%;border:2px solid #2A2035;border-radius:14px;background:#FFF8DC;padding:8px 10px;margin:0 0 10px;text-align:left;font-weight:800;color:#2A2035"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span><span style="color:#F5B800">★</span> ${tot} stars earned</span><span>${w} to spend in the shop</span></div>`;
        if (M.wait) {
          const need = GATE[M.wait] - earned(P, 'solo');
          h += `<div style="margin-top:6px;color:#B3261E">Earn ${need} more star${need === 1 ? '' : 's'} to open ${esc(REST[M.wait].name)}. Replay levels for more stars.</div>`;
        }
        if (nx)
          h += `<small style="display:block;margin-top:4px;color:#6C6A78;font-weight:700">New guest at ${nx[1]} stars: ${nx[2].toLowerCase()}</small>`;
        return h + '</div>';
      };
      {
        const pk1 = window.__dnMenu.picker;
        window.__dnMenu.picker = mode => {
          dnPull();
          const P = dnProg();
          if (g13(P)) {
            gate(P);
            save(P);
          } else {
            const u0 = (P.solo || {}).u,
              w0 = (P.solo || {}).wait;
            gate(P);
            if (P.solo && (P.solo.u !== u0 || P.solo.wait !== w0)) save(P);
          }
          const h = pk1(mode);
          if ((mode || 'solo') !== 'solo') return h;
          const i = h.indexOf('<div class="dnscr">');
          return i < 0 ? starBar(dnProg()) + h : h.slice(0, i + 19) + starBar(dnProg()) + h.slice(i + 19);
        };
      }

      /* shop: equipment rows */
      const MARK13 =
        '<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">Restaurant style';
      const STAR = `<span style="color:#F5B800">★</span>`;
      const eqRows = () => {
        const P = dnProg(),
          w = wallet(P),
          open = Math.floor(Math.max((P.solo || {}).u || 0, (P.co || {}).u || 0) / 10);
        let h = `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">Restaurant equipment <span style="text-transform:none;letter-spacing:0;font-weight:700">· bought with stars · you have ${STAR} ${w}</span></div>`;
        EQ.forEach((list, r) => {
          if (r > open) return;
          list.forEach((e, i) => {
            const own = ((P.eq || {})[r] || {})[e[0]],
              c = EQC[i],
              ok = !own && w >= c;
            h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="flex:1;min-width:0"><b>${esc(e[1])}</b><small style="display:block;color:#6C6A78;font-weight:700">${esc(e[2])} in ${esc(REST[r].name)}</small></span>${own ? '<span style="font-weight:900;color:#1F8A3B">Owned</span>' : `<button ${ok ? '' : 'disabled'} data-act="diner-eq" data-e="${r}:${e[0]}" aria-label="Buy ${esc(e[1])} for ${c} stars" style="${btnS(ok)}">★ ${c}</button>`}</div>`;
          });
        });
        return h;
      };
      {
        const GD = G.diner,
          v1 = GD.view,
          a1 = GD.act;
        GD.view = function (g) {
          let h = v1.call(this, g);
          try {
            if (DNUI.shop && typeof h === 'string' && h.includes('dnshopo')) {
              const i = h.lastIndexOf(MARK13);
              if (i > 0) h = h.slice(0, i) + eqRows() + h.slice(i);
            }
          } catch (e) {
            report(e);
          }
          return h;
        };
        GD.act = async function (a, t, g) {
          if (a === 'diner-eq') {
            if (DNUI.shop && performance.now() - (DNUI.shop.at || 0) < 450) return;
            const P = dnProg(),
              [r, k] = String(t.dataset.e || '').split(':'),
              list = EQ[+r] || [],
              i = list.findIndex(e => e[0] === k);
            if (i >= 0) {
              const c = EQC[i];
              P.eq = P.eq || {};
              const o = (P.eq[r] = P.eq[r] || {});
              if (!o[k] && wallet(P) >= c) {
                o[k] = 1;
                P.ssp = (P.ssp || 0) + c;
                const got = achGive(P);
                save(P);
                try {
                  gnSfx('ding');
                } catch (e) {
                  report(e);
                }
                try {
                  toast(list[i][1] + ' added to ' + REST[+r].name + '!');
                } catch (e) {
                  report(e);
                }
                setTimeout(() => achToast(got), 1600);
              }
            }
            render();
            return;
          }
          if (a === 'diner-buy' || a === 'diner-free') {
            const r = await a1.call(this, a, t, g);
            try {
              const P = dnProg(),
                got = achGive(P);
              if (got.length) {
                save(P);
                achToast(got);
                render();
              }
            } catch (e) {
              report(e);
            }
            return r;
          }
          /* a locked restaurant can't be started from the results card either */
          const lockMsg = l => {
            const P = dnProg();
            gate(P);
            const M = P.solo || {};
            if ((DNUI.pick || 'solo') === 'solo' && l > (M.u || 0) && M.wait) {
              const need = GATE[M.wait] - earned(P, 'solo');
              try {
                toast('Earn ' + need + ' more star' + (need === 1 ? '' : 's') + ' to open ' + REST[M.wait].name);
              } catch (e) {
                report(e);
              }
              DNUI.res = null;
              DNUI.shop = null;
              render();
              return true;
            }
            return false;
          };
          if (a === 'diner-go' && lockMsg(+t.dataset.l)) return;
          if (a === 'diner-shopgo' && DNUI.shop && lockMsg(DNUI.shop.lv)) return;
          return a1.call(this, a, t, g);
        };
      }
      /* levels 11-12, her upgrade catalog paid in stars, shared restaurant upgrades in Together */
      {
        /* levels 11 and 12 for every restaurant. Old level ids never move: 11 and 12 of restaurant r are ids 50+2r and 51+2r */
        const G15 = [
          [2150, 5300],
          [2500, 6150],
          [5600, 11950],
          [6800, 14450],
          [9150, 17300],
          [10750, 20350],
          [15450, 29800],
          [19650, 37850],
          [24050, 47700],
          [28050, 55650],
        ]; /*G15END*/
        if (GOALS.length === 50) G15.forEach(g => GOALS.push(g));
        window.__dnNext = n =>
          n < 50
            ? n % 10 === 9
              ? 50 + 2 * Math.floor(n / 10)
              : n + 1
            : (n - 50) % 2 === 0
              ? n + 1
              : __dnR(n) < REST.length - 1
                ? (__dnR(n) + 1) * 10
                : null;
        window.__dnOpenS = (S_, u, n) =>
          n < 50
            ? n <= u
            : (n - 50) % 2 === 0
              ? ((S_ || {})[__dnR(n) * 10 + 9] || 0) > 0
              : ((S_ || {})[n - 1] || 0) > 0;
        window.__dnOpen = (mode, n) => {
          const M = dnProg()[mode] || {};
          return __dnOpenS(M.s || {}, Math.min(49, M.u || 0), n);
        };
        window.__dnRS = (S_, r) => {
          let t = 0;
          for (let k = 0; k < 12; k++) t += (S_ || {})[__dnN(r, k)] || 0;
          return t;
        };
        NEWS[50] =
          (NEWS[50] ? NEWS[50] + ' ' : '') + 'Two harder levels to finish each restaurant. Level 12 is its finale.';

        /*
         * her catalog: restaurant upgrades (shared) and server upgrades (yours). Same keys and levels
         * as before, so nothing owned is lost
         */
        Object.assign(UPD, {
          host: ['Host stand', 'Guests sit down happier: +⅓ heart per level', 3, 'Guests'],
          skill: ['Serving skills', 'Walk 10% faster per level while carrying food', 2, 'Waitress'],
        });
        const DS = {
          shoes: 'Walk 8% faster per level',
          tray: 'Carry 1 more thing per level',
          oven: 'Kitchen cooks 9% faster per level',
          menu: 'Tips 5% bigger per level',
          snack: 'Seated guests 7% more patient per level',
          bench: 'The line waits 8% longer per level',
          coffee: 'Coffee brews 14% faster per level, more hearts',
          sign: '6% more guests per level',
          pad: 'Guests choose 15% faster per level',
          serve: 'Waiting tables 10% calmer per level',
          clear: 'Carry 1 more dirty plate per level',
          station: 'Kitchen 15% faster per level with 2+ orders',
          tables: 'Guests eat 10% faster per level',
          equip: 'Podium and coffee 10% quicker per level',
        };
        Object.keys(DS).forEach(k => {
          if (UPD[k]) UPD[k][1] = DS[k];
        });
        UPS.length = 0;
        ['Waitress', 'Kitchen', 'Guests'].forEach(gp =>
          Object.keys(UPD).forEach(k => {
            if (UPD[k][3] === gp) UPS.push([k, UPD[k][0], UPD[k][1], UPD[k][2]]);
          }),
        );
        UPICO.host = svg(
          `<rect x="7" y="9" width="10" height="11" rx="1.5" fill="#C98A4B" ${sk}/><path d="M5 9h14" ${sk}/><path d="M9 6h6v3H9z" fill="#fff" ${sk}/><circle cx="12" cy="14.5" r="2" fill="#FF6FB0" ${sk}/>`,
        );
        UPICO.skill = svg(
          `<ellipse cx="12" cy="15" rx="8" ry="2.6" fill="#E8EDF1" ${sk}/><path d="M6 14a6 6 0 0112 0z" fill="#FFB347" ${sk}/><path d="M2 9h4M1 12h4" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round"/>`,
        );
        const SRV = ['shoes', 'tray', 'pad', 'serve', 'clear', 'skill'];
        window.__dnRestUp = Object.keys(UPD).filter(k => !SRV.includes(k));
        const SC5 = [2, 3, 5, 7, 9],
          SCP = {
            tray: [4, 7],
            pad: [3, 6],
            serve: [3, 6],
            clear: [3, 6],
            skill: [4, 7],
            station: [6, 10],
            tables: [4, 7],
            equip: [4, 7],
            host: [3, 5, 8],
          },
          STYS = 8;
        window.DINER_UPGRADES = Object.fromEntries(Object.keys(UPD).map(k => [k, SCP[k] || SC5]));
        window.__dnHost = S => 0.35 * lvOf(S, 'host');

        /* one time: leftover tips become bonus stars (250 tips = 1 star, up to 60) */
        const conv = P => {
          if (P.v15) return false;
          P.v15 = 1;
          const n = Math.min(60, Math.floor(Math.max(0, P.coins || 0) / 250));
          P.sb = (P.sb || 0) + n;
          P.tconv = n;
          P.tleft = P.coins || 0;
          return true;
        };
        const convSay = P => {
          if (P.tconv > 0 && !P.tsaid) {
            P.tsaid = 1;
            save(P);
            setTimeout(() => {
              try {
                toast(
                  'Upgrades cost stars now. Your ' +
                    (P.tleft || 0).toLocaleString() +
                    ' leftover tips became ' +
                    P.tconv +
                    ' bonus stars!',
                );
              } catch (e) {
                report(e);
              }
            }, 500);
          }
        };

        /* Together: the guest sends upgrades + equipment; the host's room uses the best of both */
        window.__dnUpOut = () => {
          const P = dnProg();
          return Object.assign({}, P.up || {}, { __eq: P.eq || {} });
        };
        window.__dnEqMerge = (S, u) => {
          try {
            const r = (S.cfg && S.cfg.r) || 0,
              o = ((u && u.__eq) || {})[r] || {};
            S.eqs = S.eqs || [];
            (EQ[r] || []).forEach(e => {
              if (o[e[0]] && !S.eqs.includes(e[3])) S.eqs.push(e[3]);
            });
          } catch (e) {
            report(e);
          }
        };

        window.__dnShopWant = () => {
          const P = dnProg(),
            w = wallet(P);
          return (
            (P.rw || 0) > 0 ||
            UPS.some(u => {
              const l = (P.up || {})[u[0]] || 0;
              return l < u[3] && w >= upCost(l, u[0]);
            })
          );
        };

        /* the shop */
        const row = (k, P, w) => {
          const u = UPD[k],
            l = (P.up || {})[k] || 0,
            mx = u[2],
            cost = upCost(l, k),
            full = l >= mx,
            ok = !full && w >= cost;
          return `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${UPICO[k] || '⭐'}</span><span style="flex:1;min-width:0"><b style="white-space:nowrap">${esc(u[0])}</b> <span style="font-size:.7rem;white-space:nowrap">${'●'.repeat(l)}<span style="color:#D8D5DF">${'●'.repeat(Math.max(0, mx - l))}</span></span><small style="display:block;color:#6C6A78;font-weight:700">${esc(u[1])}</small></span>${full ? '<span style="font-weight:900;color:#1F8A3B">Max</span>' : `<button ${ok ? '' : 'disabled'} data-act="diner-buy" data-u="${k}" aria-label="Buy ${esc(u[0])} for ${cost} stars" style="${btnS(ok)}">★ ${cost}</button>`}</div>`;
        };
        const sec = (t, s) =>
          `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">${t}${s ? ` <span style="text-transform:none;letter-spacing:0;font-weight:700">· ${s}</span>` : ''}</div>`;
        const shop15 = () => {
          const Z = DNUI.shop,
            P = dnProg(),
            w = wallet(P),
            rw = P.rw || 0,
            lv = Z.lv,
            R = REST[__dnR(lv)];
          const hd = `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between;text-align:left"><div><div style="font-weight:900;font-size:1.15rem;line-height:1.2">${Z.from != null ? 'Before your next shift' : 'Upgrades'}</div><small style="color:#6C6A78;font-weight:700">Next: ${esc(R.name)} ${__dnKk(lv) + 1}</small></div><span style="background:#FFF5CC;border:2px solid #2A2035;border-radius:99px;padding:4px 12px;color:#2A2035;font-weight:900;white-space:nowrap"><span style="color:#F5B800">★</span> ${w} to spend</span></div>`;
          let h = '';
          if (rw > 0) {
            h += `<div style="width:100%;border:2px solid #2A2035;border-radius:16px;background:#FFF1B8;padding:10px;margin-bottom:10px;box-shadow:0 3px 0 #2A2035"><b>${GIFT} Reward! Pick one free${rw > 1 ? ' (' + rw + ' waiting)' : ''}</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">`;
            opts(P).forEach(k => {
              const o = k.startsWith('tips')
                ? { ic: '<span style="color:#F5B800">★</span>', nm: '2 stars', ds: 'Two more stars to spend' }
                : optCard(k, P);
              h += `<button data-act="diner-free" data-u="${k}" style="border:2px solid #2A2035;border-radius:14px;background:#fff;padding:8px 6px;font:inherit;color:#2A2035;cursor:pointer;min-height:44px"><span style="font-size:1.4rem">${o.ic}</span><br><b>${esc(o.nm)}</b><br><small style="color:#6C6A78;font-weight:700">${esc(o.ds)}</small><br><span style="display:inline-block;margin-top:6px;background:#3DB65A;color:#fff;border-radius:99px;padding:2px 10px;font-weight:900;font-size:.8rem">FREE</span></button>`;
            });
            h += '</div></div>';
          }
          h += `<p style="margin:0 0 8px;text-align:left;color:#6C6A78;font-weight:700;font-size:.85rem">Earn stars by reaching star goals. A level only pays for stars you haven't earned there yet.</p>`;
          h += `<div class="dnupg" style="width:100%;border:2px solid #2A2035;border-radius:16px;overflow:hidden;display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));background:#fff">`;
          h += sec('Restaurant upgrades', 'shared: playing together, the diner uses the best of both of yours');
          __dnRestUp.forEach(k => (h += row(k, P, w)));
          h += sec('Your server upgrades', 'just yours: they go with your waitress');
          SRV.forEach(k => (h += row(k, P, w)));
          h += eqRows();
          h += sec('Restaurant style', 'each one owned: guests 3% more patient');
          const on = P.styOn || '',
            mine = P.sty || {};
          h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${HOUSE}</span><span style="flex:1"><b>Each restaurant's own look</b></span>${on ? `<button data-act="diner-sty" data-s="" style="${btnS(1, '#fff')}">Use</button>` : '<span style="font-weight:900;color:#1F8A3B">In use</span>'}</div>`;
          STY.forEach(s => {
            const has = mine[s[0]],
              ok = w >= STYS;
            h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff">${sw(s)}<span style="flex:1"><b>${s[1]}</b></span>${has ? (on === s[0] ? '<span style="font-weight:900;color:#1F8A3B">In use</span>' : `<button data-act="diner-sty" data-s="${s[0]}" style="${btnS(1, '#fff')}">Use</button>`) : `<button ${ok ? '' : 'disabled'} data-act="diner-stybuy" data-s="${s[0]}" aria-label="Buy ${s[1]} for ${STYS} stars" style="${btnS(ok)}">★ ${STYS}</button>`}</div>`;
          });
          h += '</div>';
          const ft = `<div style="display:flex;gap:10px;align-items:center"><button class="btn ghost" style="flex:0 0 auto;min-width:96px;margin:0" data-act="diner-levels">Levels</button><button class="btn arcplay" style="flex:1;margin:0" data-act="diner-shopgo"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>Start ${esc(R.name)} ${__dnKk(lv) + 1}</button></div>`;
          return `<div class="dnshopo" style="position:fixed;left:0;top:0;width:100vw;height:100dvh;z-index:60;background:rgba(42,32,53,.6);display:flex;align-items:stretch;justify-content:center;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box"><div style="background:#fff;border:2px solid #2A2035;border-radius:20px;width:min(100%,780px);display:flex;flex-direction:column;overflow:hidden;color:#2A2035"><div style="padding:10px 14px;border-bottom:1px solid #E4E1EA">${hd}</div><div class="dnscr2" style="flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px">${h}</div><div style="padding:8px 12px;border-top:1px solid #E4E1EA">${ft}</div></div></div>`;
        };

        {
          const pk = window.__dnMenu.picker;
          window.__dnMenu.picker = mode => {
            const P = dnProg();
            if (conv(P)) save(P);
            convSay(dnProg());
            return pk(mode).replace(
              'Upgrades and styles</button>',
              'Upgrades <span style="opacity:.8">· ★ ' + wallet(dnProg()) + ' to spend</span></button>',
            );
          };
        }
        {
          const d2 = window.dnDone;
          window.dnDone = (g, dn, S) => {
            {
              const P0 = dnProg();
              if (conv(P0)) save(P0);
            }
            d2(g, dn, S);
          };
        }
        {
          const GD = G.diner,
            v2 = GD.view,
            a2 = GD.act;
          GD.view = function (g) {
            let h = v2.call(this, g);
            try {
              if (DNUI.shop && typeof h === 'string') {
                const i = h.indexOf('<div class="dnshopo"');
                if (i >= 0) h = h.slice(0, i) + shop15();
              }
            } catch (e) {
              try {
                console.warn('dn15 shop', e);
              } catch (e) {
                report(e);
              }
            }
            return h;
          };
          GD.act = async function (a, t, g) {
            if (DNUI.shop && /^diner-(buy|stybuy|free)$/.test(a) && performance.now() - (DNUI.shop.at || 0) < 450)
              return;
            if (a === 'diner-shop') {
              const P = dnProg();
              if (conv(P)) save(P);
            }
            if (a === 'diner-buy') {
              const P = dnProg();
              conv(P);
              const up = (P.up = P.up || {}),
                u = UPS.find(x => x[0] === t.dataset.u);
              if (!u) return;
              const lv = up[u[0]] || 0,
                cost = upCost(lv, u[0]);
              if (lv < u[3] && wallet(P) >= cost) {
                P.ssp = (P.ssp || 0) + cost;
                up[u[0]] = lv + 1;
                const got = achGive(P);
                save(P);
                try {
                  gnSfx('ding');
                } catch (e) {
                  report(e);
                }
                try {
                  toast(u[1] + ' is now level ' + (lv + 1) + '!');
                } catch (e) {
                  report(e);
                }
                setTimeout(() => achToast(got), 1600);
              }
              render();
              return;
            }
            if (a === 'diner-stybuy') {
              const P = dnProg();
              conv(P);
              const s = t.dataset.s;
              if (STY.some(x => x[0] === s) && !(P.sty || {})[s] && wallet(P) >= STYS) {
                P.ssp = (P.ssp || 0) + STYS;
                (P.sty = P.sty || {})[s] = 1;
                P.styOn = s;
                save(P);
                try {
                  gnSfx('ding');
                } catch (e) {
                  report(e);
                }
              }
              render();
              return;
            }
            if (a === 'diner-free' && String(t.dataset.u || '').startsWith('tips')) {
              const P = dnProg();
              if (!(P.rw > 0)) return;
              P.rw--;
              P.rwN = (P.rwN || 0) + 1;
              P.sb = (P.sb || 0) + 2;
              save(P);
              try {
                gnSfx('ding');
              } catch (e) {
                report(e);
              }
              try {
                toast('+2 stars to spend!');
              } catch (e) {
                report(e);
              }
              render();
              return;
            }
            return a2.call(this, a, t, g);
          };
        }
      }
    }
  }

  window.__dnT = { D, sim, doAct, dnCfg, GOALS, dnAfter, REST };
})();
