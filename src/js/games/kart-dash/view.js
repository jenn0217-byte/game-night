/*
 * Kart Dash settings: the view (Near / Normal / Far), Gas: Auto or Hold (hold the GAS pedal), Light / Medium /
 * Heavy karts, all picked on the start page (setup.js). A BRAKE pedal (let go and it drives on), gentler catch-up so
 * the pack neither runs away nor whips past, and a slower, readable item roulette. Settings are saved on the phone in
 * gn-kart-set.
 */
window.KartArt = (() => {
  const get = k => {
      return Saved.get(k);
    },
    put = (k, v) => {
      Saved.set(k, v);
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
  K.pick = (name, v) => {
    set[name] = v;
    save();
  };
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
  /* pedals bottom right (above the place number) */
  const lay = (S, VH, VW) => {
    const u = {};
    if (racing(S)) {
      if (!(window.kartMode && kartMode())) u.brk = [VW - 72, VH - 205, 42];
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
  const inC = (p, x, y) => p && Math.hypot(x - p[0], y - p[1]) <= p[2] + 10;
  /* pedals: their own finger, so you can hold BRAKE or GAS and steer with the other thumb */
  const at = e => {
    const cv = e.target,
      A = window.arcadeState && window.arcadeState();
    if (!cv || cv.id !== 'arccv' || !A || A.key !== 'kart' || !A.S || !A.S.G) return null;
    if (cv.__rot && window.kartPointer) {
      const q = kartPointer(e, cv);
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
      navigator.vibrate(w === 'brk' ? 14 : 6);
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
