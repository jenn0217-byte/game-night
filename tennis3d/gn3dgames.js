/* gn3dg-p1 + gn3dg-p2 (Dec 7): the players' own 3D characters inside the TV games. p2 = Jen's frozen shared body v1 + maker parts (gn3d-p2).
   Games keep working exactly as before: until the 3D files are loaded (or if a TV can't do 3D, or ?no3d), every call here
   returns null and the game draws its usual 2D character picture. Loaded after swingkit.js (LAVI_FILES).
   GN3DG.fig(W, seat, mood, opt)  -> a three.js Group standing at its position (feet at y=0), or null. opt: { h, ghost, yaw, lite }
   GN3DG.arm(W, seat, deg)        -> world position of the right hand after posing the throwing arm (deg > 0 back, < 0 forward), or null
   GN3DG.act(W, seat, name, o)    -> plays 'bowl' | 'toss' | 'dart' | 'cheer' | 'sad' ... ; o.release(p) fires when the hand lets go
   GN3DG.kart(seat)               -> { back: canvas, face(mood): canvas } pictures of the driver for the 2D Kart engine, or null
   GN3DG.sled(seat)               -> { pose: [straight, left, right] } pictures of the rider on a sled (each null until made), or null (sled-p1) */
(function () {
  if (window.GN3DG) return;
  const off = /[?&]no3d\b/.test(location.search) || (() => { try { return localStorage.getItem('gn-no3d') === '1' } catch (_) { return false } })();
  let G = null, loading = null;
  const live = new Set();
  function load() {
    if (off || loading) return loading;
    loading = import('../c3d/games/gn3d.js').then(m => m.canWebGL() ? m.init() : null).then(g => { G = g; if (g) tick(); return g }).catch(e => { console.warn('3D characters off:', e && e.message); return null });
    return loading;
  }
  if (/[?&]tv\b/.test(location.search) || document.documentElement.classList.contains('tv')) load(); // the TV gets them ready early
  function tick() {
    let last = performance.now();
    const f = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      for (const r of live) {
        if (!r.wrap.parent || (r.W.alive && !r.W.alive())) { live.delete(r); continue }
        if (!r.wrap.visible) continue; { const R2 = r.W.R || r.W.renderer, d = R2 && R2.domElement; if (d && d.__wasOn && !(d.isConnected && d.getClientRects().length > 0)) continue } /* fix12-fig */
        r.p.update(dt);
        const cam = r.W.cam || r.W.camera;
        if (r.yaw != null) r.wrap.rotation.y = r.yaw;
        else if (cam) { const p = r.wrap.position; r.wrap.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) }
      }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  const charOf = s => { try { return window.CH && window.CH.get ? window.CH.get(s) : {} } catch (_) { return {} } };
  const MOOD = { happy: 'idle', cheer: 'cheer', win: 'celebrate', proud: 'cheer', smug: 'cheer', sad: 'sulk', pout: 'sulk', cry: 'sulk', angry: 'sulk', clap: 'cheer', wave: 'wave', walk: 'walk', sit: 'sit', ride: 'ride', sitcheer: 'sitcheer', drive: 'drive', hold: 'bowlhold', shocked: 'sulk', guard: 'guard', batready: 'batready', darthold: 'darthold', idle: 'idle' };
  function rec(W, s, opt) {
    if (!G || !W || !W.scene) return null;
    const m = W.__g3 || (W.__g3 = {}); let r = m[s];
    const key = JSON.stringify(G.look(charOf(s)));
    if (r && r.key !== key) { r.p.setLook(G.look(charOf(s))); r.key = key }
    if (!r) {
      const p = G.make(charOf(s), { lite: !!(opt && opt.lite) }), wrap = new G.T.Group(); wrap.add(p.root); W.scene.add(wrap);
      r = m[s] = { p, wrap, W, yaw: null, key, act: null }; live.add(r);
    }
    return r;
  }
  function fig(W, s, mood, opt) {
    const r = rec(W, s, opt); if (!r) return null;
    const h = (opt && opt.h) || 1.25; r.wrap.scale.setScalar(h / (G.height || 1.62)); // games size their figures by h
    r.yaw = opt && opt.yaw != null ? opt.yaw : null;
    r.p.ghost(opt && opt.ghost);
    if (opt && 'prop' in opt) r.p.prop(opt.prop);
    if (opt && 'gloves' in opt) r.p.gloves(opt.gloves);
    if (!r.act) r.p.play(MOOD[mood] || 'idle');
    r.wrap.visible = true;
    return r.wrap;
  }
  function arm(W, s, deg) {
    const r = W && W.__g3 && W.__g3[s]; if (!r || !r.wrap.visible) return null;
    const d = Math.max(-150, Math.min(110, deg)), b = Math.max(0, d) / 90, ov = { upper_armR: [['x', d]], forearmR: [['x', d < 0 ? -10 : -4]] };
    if (b > 0 && !r.act) { ov.spine = [['x', 11 * b]]; ov.chest = [['x', 8 * b]]; ov.head = [['x', -14 * b]]; /* gnlean-p1 */ ov.upper_armL = [['x', -38 * b]]; ov.forearmL = [['x', -20 * b]] } // the body leans in and the other arm reaches out for balance, so the backswing reads from behind
    r.p.over = ov; if (!r.act) r.p.play(r.p.anim && r.p.anim.startsWith('bowl') ? r.p.anim : 'idle');
    r.yaw = Math.PI; r.wrap.rotation.y = Math.PI; // the thrower faces down the lane / toward the board (turn now, so the hand position is right this frame)
    r.p.update(0); r.wrap.updateMatrixWorld(true);
    const hp = r.p.handPos('R'); if (hp) hp.y -= .06 * r.wrap.scale.y * 1.62; return hp;
  }
  function hand(W, s, side) { const r = W && W.__g3 && W.__g3[s]; if (!r || !r.wrap.visible) return null; r.wrap.updateMatrixWorld(true); return r.p.handPos(side || 'R') }
  function stop(W, s) { const r = W && W.__g3 && W.__g3[s]; if (r) r.act = null }
  function freeArm(W, s) { const r = W && W.__g3 && W.__g3[s]; if (r && r.p.over) { r.p.over = null; r.yaw = null } }
  function act(W, s, name, o) {
    const r = W && W.__g3 && W.__g3[s]; if (!r) return false;
    r.p.over = null; r.act = name; r.yaw = o && o.yaw != null ? o.yaw : r.yaw;
    r.p.play(name, { from: o && o.from, release: o && o.release, done: p => { r.act = null; if (o && o.then === 'stay') return; p.play(o && o.then || 'idle') } });
    return true;
  }
  function hideAll(W, keep) { const m = W && W.__g3; if (!m) return; for (const s in m) if (!keep || !keep.includes(s)) m[s].wrap.visible = false }
  /* Kart: the 2D race engine draws pictures, so it gets pictures of the 3D driver (made once per look) */
  const KC = new Map(), img = cv => { const i = new Image(); i.src = cv.toDataURL('image/png'); return i }; // the engine waits for .complete like its SVG pictures
  function kart(seat) {
    if (!G) return null; const c = charOf(seat), k = JSON.stringify(G.look(c)); if (KC.has(k)) return KC.get(k);
    const v = { back: img(G.snapshot(c, { w: 172, h: 194, anim: 'drive', yaw: Math.PI, el: .35, frame: 'back', bot: .06 })), faces: {}, face(m) { return this.faces[m] || (this.faces[m] = img(G.snapshot(c, { w: 132, h: 132, frame: 'head', anim: /cheer|celebrate/.test(MOOD[m]) ? 'cheer' : MOOD[m] === 'sulk' ? 'sulk' : 'idle', t: .3 }))) } };
    KC.set(k, v); return v;
  }
  /* sled-p1: Sled Race draws pictures too, so it gets the rider's own 3D character on a sled, seen from behind (3 lean poses, made once per look) */
  function sledPic(G, c, lean, o) {
  o = o || {}; const T = G.T, w = o.w || 240, h = o.h || 240;
  const R = sledPic.R || (sledPic.R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })); R.outputColorSpace = T.SRGBColorSpace; R.setSize(w, h, false); R.setClearColor(0, 0);
  const sc = new T.Scene(); G.lights(sc);
  const p = G.make(c); G.people.delete(p); p.shadow && (p.shadow.visible = false);
  p.play(o.anim||'drive',{fade:0}); p.update(.001); p.mixer.update(o.t != null ? o.t : .2); if (p.over) p.applyOver();
  const bh = o.col ? beanie(G, p, o.col) : null; /* sled-p2 knit hat in the player's colour */
  const H = G.height, rig = new T.Group(); rig.add(p.root); sc.add(rig);
  // where she sits: lowest point of the hips/legs
  p.root.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(p.root);
  const seatY = (o.seat != null ? o.seat : .02) * H;
  const L0 = .62 * H, hp = (p.bones.hips || p.root).getWorldPosition(new T.Vector3());
  p.root.position.set(-hp.x, seatY + (o.hipUp != null ? o.hipUp : .085) * H - hp.y, -L0 * (o.back != null ? o.back : .1) - hp.z);
  // the sled
  const wood = new T.MeshStandardMaterial({ color: 0xc98a4a, roughness: .7 }), dark = new T.MeshStandardMaterial({ color: 0x8a5a2b, roughness: .8 }), red = new T.MeshStandardMaterial({ color: 0xd8333f, roughness: .45, metalness: .1 });
  const L = .62 * H, W2 = .36 * H, sled = new T.Group(); rig.add(sled);
  for (let i = -2; i <= 2; i++) { const s = new T.Mesh(new T.BoxGeometry(W2 * .19, .022 * H, L), wood); s.position.set(i * W2 * .205, seatY, 0); sled.add(s) }
  for (const z of [-L * .38, 0, L * .38]) { const s = new T.Mesh(new T.BoxGeometry(W2 * .9, .02 * H, .05 * H), dark); s.position.set(0, seatY - .02 * H, z); sled.add(s) }
  for (const sx of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; const z = -L * .52 + t * L * 1.0; pts.push(new T.Vector3(sx * W2 * .5, seatY - .07 * H, z)) }
    const cu = new T.CatmullRomCurve3([new T.Vector3(sx * W2 * .5, seatY - .07 * H, -L * .5), new T.Vector3(sx * W2 * .5, seatY - .07 * H, L * .4), new T.Vector3(sx * W2 * .5, seatY - .02 * H, L * .62), new T.Vector3(sx * W2 * .5, seatY + .08 * H, L * .66), new T.Vector3(sx * W2 * .5, seatY + .1 * H, L * .54)]);
    sled.add(new T.Mesh(new T.TubeGeometry(cu, 40, .018 * H, 10, false), red));
    for (const z of [-L * .3, L * .3]) { const s = new T.Mesh(new T.CylinderGeometry(.012 * H, .012 * H, .06 * H, 8), red); s.position.set(sx * W2 * .5, seatY - .045 * H, z); sled.add(s) }
  }
  for (const sx of [-1, 1]) { const r = new T.Mesh(new T.BoxGeometry(.03 * H, .05 * H, L * .92), dark); r.position.set(sx * W2 * .53, seatY + .03 * H, -L * .02); sled.add(r) }
  const rope = new T.CatmullRomCurve3([new T.Vector3(-W2 * .5, seatY + .09 * H, L * .55), new T.Vector3(-W2 * .25, seatY + .2 * H, L * .3), new T.Vector3(W2 * .25, seatY + .2 * H, L * .3), new T.Vector3(W2 * .5, seatY + .09 * H, L * .55)]);
  sled.add(new T.Mesh(new T.TubeGeometry(rope, 24, .008 * H, 6, false), new T.MeshStandardMaterial({ color: 0xf2e6c8, roughness: .9 })));
  rig.rotation.z = (lean || 0) * .22; rig.rotation.y = (lean || 0) * .12;
  rig.updateMatrixWorld(true); const box = new T.Box3().setFromObject(rig);
  const cam = new T.PerspectiveCamera(30, w / h, .05, 50), cy = (box.min.y + box.max.y) / 2, tn = Math.tan(15 * Math.PI / 180), hh = (box.max.y - box.min.y) / 2 * .9, d = hh / tn * Math.max(1, h / w), el = o.el != null ? o.el : .62;
  cam.position.set(0, cy + d * el, box.min.z - d); cam.lookAt(0, cy, 0);
  if (bh) tuck(G, p, bh, R); /* sled-p3 hair tucked under the hat */
  R.render(sc, cam); const out = document.createElement('canvas'); out.width = w; out.height = h; out.getContext('2d').drawImage(R.domElement, 0, 0);
  p.dispose(); return out;
}

  function beanie(G, p, col) {
    const T = G.T; if (!p.head || !p.bones.head) return;
    try {
      p.root.updateMatrixWorld(true); const b = new T.Box3().setFromObject(p.head), hb = new T.Box3();
      for (const m of (p.hairM || [])) { if (m && m.visible !== false) hb.expandByObject(m) }
      const hw = b.max.x - b.min.x, hh = b.max.y - b.min.y, top = Math.max(b.max.y, hb.isEmpty() ? -1e9 : hb.max.y);
      const r = hw * .63, g = new T.Group(), c = new T.Color(col), cuff = c.clone().lerp(new T.Color('#ffffff'), .25), dark = c.clone().multiplyScalar(.8);
      const knit = new T.MeshStandardMaterial({ color: c, roughness: .95 }), km = new T.MeshStandardMaterial({ color: cuff, roughness: .95 }), wh = new T.MeshStandardMaterial({ color: '#fbf8f2', roughness: 1 });
      const dome = new T.Mesh(new T.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI * .55), knit); dome.scale.set(1, 1.08, 1.05); g.add(dome);
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rib = new T.Mesh(new T.TorusGeometry(r * 1.005, r * .018, 4, 24, Math.PI * .5), new T.MeshStandardMaterial({ color: dark, roughness: 1 })); rib.rotation.set(0, a, Math.PI * .02); rib.scale.set(1, 1.08, 1.05); g.add(rib) }
      const cf = new T.Mesh(new T.CylinderGeometry(r * 1.07, r * 1.08, r * .44, 36, 1, true), km); cf.position.y = -r * .02; cf.material.side = T.DoubleSide; g.add(cf);
      const lip = new T.Mesh(new T.TorusGeometry(r * 1.08, r * .075, 8, 36), km); lip.rotation.x = Math.PI / 2; lip.position.y = -r * .23; g.add(lip);
      const lip2 = lip.clone(); lip2.position.y = r * .19; g.add(lip2);
      const pom = new T.Mesh(new T.IcosahedronGeometry(r * .3, 2), wh); pom.position.y = r * 1.12; g.add(pom);
      g.position.set((b.min.x + b.max.x) / 2, Math.min(top - r * .78, b.max.y - hh * .18), (b.min.z + b.max.z) / 2 - hw * .03); g.rotation.x = -.12;
      p.root.add(g); p.root.updateMatrixWorld(true); p.bones.head.attach(g); return { g, r };
    } catch (e) { console.warn('beanie', e && e.message) }
  }
  /* cut away the hair above the hat's cuff, so ponytails and buns tuck under the hat (this picture only: materials are copied) */
  function tuck(G, p, bh, R) {
    const T = G.T; R.localClippingEnabled = true; bh.g.updateMatrixWorld(true);
    const up = new T.Vector3(0, 1, 0).applyQuaternion(bh.g.getWorldQuaternion(new T.Quaternion())).normalize(), pt = bh.g.localToWorld(new T.Vector3(0, -bh.r * .27, 0));
    const pl = new T.Plane().setFromNormalAndCoplanarPoint(up.clone().negate(), pt);
    for (const m of (p.hairM || [])) m && m.traverse(o => { if (!o.material) return; const cp = x => { const y = x.clone(); y.clippingPlanes = [pl]; return y }; o.material = Array.isArray(o.material) ? o.material.map(cp) : cp(o.material) });
  }
  function crop(cv) { const x = cv.getContext('2d'), w = cv.width, h = cv.height, d = x.getImageData(0, 0, w, h).data; let a = w, b = h, e = 0, f = 0;
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 8) { if (i < a) a = i; if (i > e) e = i; if (y < b) b = y; if (y > f) f = y }
    if (e <= a) return null; const o = document.createElement('canvas'); o.width = e - a + 1; o.height = f - b + 1; o.getContext('2d').drawImage(cv, -a, -b); return o }
  const SC = new Map();
  function sled(seat, col) {
    if (!G) return null; const c = charOf(seat), k = JSON.stringify(G.look(c)) + (col || ''); let v = SC.get(k); if (v) return v;
    v = { pose: [null, null, null] }; SC.set(k, v);
    G.preload(c).then(() => { let i = 0; const one = () => { try { const cv = crop(sledPic(G, c, [0, -1, 1][i], { w: 320, h: 320, col })); if (cv) { v.pose[i] = cv; if (window.createImageBitmap) createImageBitmap(cv).then(b => v.pose[i0] = b).catch(() => { }) } var i0 = i } catch (e) { console.warn('sled 3D', e && e.message) } if (++i < 3) setTimeout(one, 30) }; one() });
    return v;
  }
  /* darts, skee-ball and archery use SWK.figs: same calls, 3D when ready */
  function wrapSWK() {
    const K = window.SWK; if (!K || K.__g3) return; K.__g3 = 1; const f2 = K.figs;
    K.figs = W => {
      const F = f2(W);
      const set2 = F.setFig;
      F.setFig = (s, mood, opt) => { const g = fig(W, s, mood, opt); if (g) { const sp = F.spr[s]; if (sp) sp.visible = false; return g } return set2(s, mood, opt) };
      const h2 = F.hideAll; F.hideAll = keep => { h2(keep); hideAll(W, keep) };
      return F;
    };
  }
  wrapSWK(); if (!window.SWK) document.addEventListener('DOMContentLoaded', wrapSWK);
  window.GN3DG = { load, fig, arm, freeArm, act, hideAll, kart, sled, hand, stop, rec: (W, s) => W && W.__g3 && W.__g3[s], get G() { return G }, dbg: () => [...live].map(r => { const c = r.W.cam || r.W.camera, w = r.wrap.getWorldPosition(new G.T.Vector3()); return { vis: r.wrap.visible, p: [w.x, w.y, w.z].map(v => +v.toFixed(2)), cam: c && [c.position.x, c.position.y, c.position.z].map(v => +v.toFixed(2)), anim: r.p.anim, act: r.act, sc: +r.wrap.scale.x.toFixed(3), mode: r.W.mode, scr: (() => { try { if (!c) return null; const b = new G.T.Box3().setFromObject(r.wrap), ys = [], xs = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const v = new G.T.Vector3(x, y, z).project(c); ys.push(v.y); xs.push(v.x) } return [+((Math.max(...ys) - Math.min(...ys)) / 2).toFixed(2), +((Math.min(...xs) + 1) / 2).toFixed(2), +((1 - Math.max(...ys)) / 2).toFixed(2)] } catch (_) { return null } })() } }), get ready() { return !!G }, get on() { return !off } };
})();
