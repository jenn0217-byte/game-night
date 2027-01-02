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
  attempt(() => Object.assign(set, JSON.parse(get('gn-kart-set') || '{}')));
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
  const kartArt = { set, brk: null, gp: null, ui: {} };
  kartArt.pick = (name, v) => {
    set[name] = v;
    save();
  };
  kartArt.camH = () => CAMS[set.cam].h;
  kartArt.camK = () => CAMS[set.cam].k * WT[set.w].s;
  kartArt.w = () => WT[set.w];
  const racing = state => state && state.G && !(state.G.cd > 0) && !state.G.fin;
  kartArt.brake = state => kartArt.brk != null && racing(state);
  // DRIFT keeps the gas on, so one thumb can go from GAS to DRIFT and back
  kartArt.gas = state => !set.gas || kartArt.gp != null || !!window.KartSteering?.held;
  kartArt.roul = (race, mine) => {
    race.rph = (race.rph || 0) + (race.ldt || 1 / 60) * (4 + 11 * Math.min(1, mine.roul / 1.1));
    return KartItems.LIST[Math.floor(race.rph) % KartItems.LIST.length];
  };
  /* pedals bottom right (above the place number) */
  const lay = (state, VH, viewWidth) => {
    const u = {};
    if (racing(state)) {
      const beside = window.kartMode && kartMode(); // they have real buttons beside the race
      if (!beside) u.brk = [viewWidth - 72, VH - 205, 42];
      if (set.gas && !beside) u.ped = [viewWidth - 72, VH - 305, 42];
    }
    return u;
  };
  kartArt.draw = (ctx, state, viewWidth, FONT) => {
    if (!state.G || state.G.fin) {
      kartArt.ui = {};
      return;
    }
    const canvas = ctx.canvas,
      zoom = canvas.width / viewWidth,
      viewHeight = canvas.height / zoom;
    kartArt.VH = viewHeight;
    kartArt.VW = viewWidth;
    const u = (kartArt.ui = lay(state, viewHeight, viewWidth));
    ctx.save();
    ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
    const ped = (p, lab, col, down) => {
      const [x, y, r] = p;
      ctx.globalAlpha = down ? 1 : 0.8;
      ctx.beginPath();
      ctx.arc(x, y + (down ? 3 : 0), r, 0, 7);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,.9)';
      ctx.stroke();
      if (!down) {
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(x, y + 5, r, 0, Math.PI);
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#000';
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff';
      ctx.font = `900 15px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lab, x, y + (down ? 3 : 0));
    };
    if (u.ped) ped(u.ped, 'GAS', '#2FB874', kartArt.gp != null);
    if (u.brk) ped(u.brk, 'BRAKE', '#E5322B', kartArt.brk != null);
    ctx.restore();
  };
  const isInCircle = (p, x, y) => p && Math.hypot(x - p[0], y - p[1]) <= p[2] + 10;
  /* pedals: their own finger, so you can hold BRAKE or GAS and steer with the other thumb */
  const at = event => {
    const target = event.target,
      A = window.arcadeState && window.arcadeState();
    if (!target || target.id !== 'arccv' || !A || A.key !== 'kart' || !A.S || !A.S.G) return null;
    if (target.turnedBy && window.kartPointer) {
      const q = kartPointer(event, target);
      return [q[0] * (kartArt.VW || 540), q[1] * (kartArt.VH || 960)];
    }
    const rect = target.getBoundingClientRect();
    return [
      ((event.clientX - rect.left) / rect.width) * (kartArt.VW || 540),
      ((event.clientY - rect.top) / rect.height) * (kartArt.VH || 960),
    ];
  };
  window.addEventListener(
    'pointerdown',
    event => {
      const q = at(event);
      if (!q) return;
      const u = kartArt.ui;
      let w = null;
      if (isInCircle(u.brk, q[0], q[1])) w = 'brk';
      else if (isInCircle(u.ped, q[0], q[1])) w = 'gp';
      if (!w) return;
      kartArt[w] = event.pointerId;
      event.stopImmediatePropagation();
      event.preventDefault();
      attempt(() => event.target.setPointerCapture(event.pointerId));
      navigator.vibrate(w === 'brk' ? 14 : 6);
    },
    true,
  );
  const onRelease = event => {
    let hit = 0;
    if (kartArt.brk === event.pointerId) {
      kartArt.brk = null;
      hit = 1;
    }
    if (kartArt.gp === event.pointerId) {
      kartArt.gp = null;
      hit = 1;
    }
    if (hit) event.stopImmediatePropagation();
  };
  window.addEventListener('pointerup', onRelease, true);
  window.addEventListener('pointercancel', onRelease, true);
  window.addEventListener(
    'pointermove',
    event => {
      if (event.pointerId === kartArt.brk || event.pointerId === kartArt.gp) event.stopImmediatePropagation();
    },
    true,
  );
  return kartArt;
})();
