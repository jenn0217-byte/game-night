/*
 * Kart Dash View button (Near / Normal / Far), Gas: Auto or Hold (hold the GAS pedal), a BRAKE pedal
 * (let go and it drives on), Light / Medium / Heavy karts picked before GO, gentler catch-up so the
 * pack neither runs away nor whips past, and a slower, readable item roulette. Settings are saved on
 * the phone in gn-kart-set.
 */
window.__kk = (() => {
  const get = k => {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return null;
      }
    },
    put = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch (e) {
        report(e);
      }
    };
  const set = { cam: 1, gas: 0, w: 1 };
  try {
    Object.assign(set, JSON.parse(get('gn-kart-set') || '{}'));
  } catch (e) {
    report(e);
  }
  const save = () => put('gn-kart-set', JSON.stringify(set));
  const CAMS = [
    { n: 'Near', h: 780, k: 1.12 },
    { n: 'Normal', h: 1000, k: 1 },
    { n: 'Far', h: 1250, k: 0.78 },
  ];
  const WT = [
    { n: 'Light', a: 1.3, m: 0.986, p: 1.45, off: 0.94, dr: 1.12, s: 0.94 },
    { n: 'Medium', a: 1, m: 1, p: 1, off: 1, dr: 1, s: 1 },
    { n: 'Heavy', a: 0.8, m: 1.01, p: 0.6, off: 1.05, dr: 0.9, s: 1.07 },
  ];
  const K = { set, brk: null, gp: null, ui: {} };
  K.camH = () => CAMS[set.cam].h;
  K.camK = () => CAMS[set.cam].k * WT[set.w].s;
  K.w = () => WT[set.w];
  const racing = S => S && S.G && !(S.G.cd > 0) && !S.G.fin;
  K.brake = S => K.brk != null && racing(S);
  K.gas = S => !set.gas || K.gp != null;
  K.roul = (G, d) => {
    G.rph = (G.rph || 0) + (G.ldt || 1 / 60) * (4 + 11 * Math.min(1, d.roul / 1.1));
    return KartItems.LIST[Math.floor(G.rph) % KartItems.LIST.length];
  };
  /* chips top right (under the map) and pedals bottom right (above the place number) */
  const lay = (S, VH, VW) => {
    const u = {},
      q = window.__kvq && __kvq() && VW > VH * 1.2,
      cx = q ? VW - 80 : VW - 128,
      w = q ? 72 : 112,
      h = q ? 26 : 40,
      y0 = q ? 84 : 166,
      st = q ? 30 : 48;
    if (!racing(S) || !(window.Kart3D && Kart3D.on)) {
      u.cam = [cx, y0, w, h];
      u.gas = [cx, y0 + st, w, h];
    }
    if (S.G && S.G.cd > 0) u.kart = [cx, y0 + st * 2, w, h];
    if (racing(S)) {
      if (!(window.__ktMode && __ktMode())) u.brk = [VW - 72, VH - 205, 42];
      if (set.gas) u.ped = [VW - 72, VH - 305, 42];
    }
    return u;
  };
  K.draw = (c, S, VW, FONT) => {
    if (!S.G || S.G.fin) {
      K.ui = {};
      return;
    }
    const cv = c.canvas,
      Z = cv.width / VW,
      VH = cv.height / Z;
    K.VH = VH;
    K.VW = VW;
    const u = (K.ui = lay(S, VH, VW));
    c.save();
    c.setTransform(Z, 0, 0, Z, 0, 0);
    const rr = (X, Y, W, H, R) => {
      c.beginPath();
      c.moveTo(X + R, Y);
      c.arcTo(X + W, Y, X + W, Y + H, R);
      c.arcTo(X + W, Y + H, X, Y + H, R);
      c.arcTo(X, Y + H, X, Y, R);
      c.arcTo(X, Y, X + W, Y, R);
      c.closePath();
    };
    const chip = (r, a, b, hot) => {
      c.globalAlpha = 0.92;
      rr(r[0], r[1], r[2], r[3], r[3] / 2);
      c.fillStyle = hot ? '#F2559A' : 'rgba(28,27,58,.72)';
      c.fill();
      c.lineWidth = 2.5;
      c.strokeStyle = 'rgba(255,255,255,.85)';
      c.stroke();
      c.globalAlpha = 1;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      const k = r[3] / 40;
      c.font = `800 ${Math.round(13 * k)}px ${FONT}`;
      c.fillText(a, r[0] + r[2] / 2, r[1] + 12 * k);
      c.font = `900 ${Math.round(17 * k)}px ${FONT}`;
      c.fillText(b, r[0] + r[2] / 2, r[1] + 28 * k);
    };
    if (u.cam) {
      chip(u.cam, 'VIEW', CAMS[set.cam].n.toUpperCase());
      chip(u.gas, 'GAS', set.gas ? 'HOLD' : 'AUTO');
    }
    if (u.kart) chip(u.kart, 'KART', WT[set.w].n.toUpperCase(), 1);
    const ped = (p, lab, col, down) => {
      const [x, y, r] = p;
      c.globalAlpha = down ? 1 : 0.8;
      c.beginPath();
      c.arc(x, y + (down ? 3 : 0), r, 0, 7);
      c.fillStyle = col;
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.stroke();
      if (!down) {
        c.globalAlpha = 0.35;
        c.beginPath();
        c.arc(x, y + 5, r, 0, Math.PI);
        c.lineWidth = 5;
        c.strokeStyle = '#000';
        c.stroke();
      }
      c.globalAlpha = 1;
      c.fillStyle = '#fff';
      c.font = `900 15px ${FONT}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(lab, x, y + (down ? 3 : 0));
    };
    if (u.ped) ped(u.ped, 'GAS', '#2FB874', K.gp != null);
    if (u.brk) ped(u.brk, 'BRAKE', '#E5322B', K.brk != null);
    c.restore();
  };
  const inR = (r, x, y) => r && x >= r[0] - 6 && x <= r[0] + r[2] + 6 && y >= r[1] - 6 && y <= r[1] + r[3] + 6,
    inC = (p, x, y) => p && Math.hypot(x - p[0], y - p[1]) <= p[2] + 10;
  /* taps on the chips come through the game's own touch handler */
  K.hit = (S, px, py) => {
    const u = K.ui;
    let h = '';
    if (inR(u.cam, px, py)) {
      set.cam = (set.cam + 1) % 3;
      h = 1;
    } else if (inR(u.gas, px, py)) {
      set.gas = set.gas ? 0 : 1;
      h = 1;
    } else if (inR(u.kart, px, py)) {
      set.w = (set.w + 1) % 3;
      h = 1;
    }
    if (h) {
      save();
      try {
        KA.sfx('tap');
      } catch (e) {
        report(e);
      }
      try {
        navigator.vibrate && navigator.vibrate(8);
      } catch (e) {
        report(e);
      }
    }
    return !!h;
  };
  /* pedals: their own finger, so you can hold BRAKE or GAS and steer with the other thumb */
  const at = e => {
    const cv = e.target,
      A = window.__ars && window.__ars();
    if (!cv || cv.id !== 'arccv' || !A || A.key !== 'kart' || !A.S || !A.S.G) return null;
    if (cv.__rot && window.__kwPt) {
      const q = __kwPt(e, cv);
      return [q[0] * (K.VW || 540), q[1] * (K.VH || 960)];
    }
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * (K.VW || 540), ((e.clientY - r.top) / r.height) * (K.VH || 960)];
  };
  window.addEventListener(
    'pointerdown',
    e => {
      const q = at(e);
      if (!q) return;
      const u = K.ui;
      let w = null;
      if (inC(u.brk, q[0], q[1])) w = 'brk';
      else if (inC(u.ped, q[0], q[1])) w = 'gp';
      if (!w) return;
      K[w] = e.pointerId;
      e.stopImmediatePropagation();
      e.preventDefault();
      try {
        e.target.setPointerCapture(e.pointerId);
      } catch (e) {
        report(e);
      }
      try {
        navigator.vibrate && navigator.vibrate(w === 'brk' ? 14 : 6);
      } catch (e) {
        report(e);
      }
    },
    true,
  );
  const up = e => {
    let hit = 0;
    if (K.brk === e.pointerId) {
      K.brk = null;
      hit = 1;
    }
    if (K.gp === e.pointerId) {
      K.gp = null;
      hit = 1;
    }
    if (hit) e.stopImmediatePropagation();
  };
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', up, true);
  window.addEventListener(
    'pointermove',
    e => {
      if (e.pointerId === K.brk || e.pointerId === K.gp) e.stopImmediatePropagation();
    },
    true,
  );
  return K;
})();
