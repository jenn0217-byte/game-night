/*
 * Items behave like the real ones: banana (drop behind, swipe up to throw ahead in an arc), green
 * shell (straight in the world, bounces off walls up to 5 times, can hit you), red shell (locks on
 * the kart ahead), mushroom / triple mushroom (boost that ignores grass), star (7.5 s invincible),
 * lightning (spins and shrinks every rival for 4.5 s, drive over them to squish). A banana or shell
 * you are holding trails behind your kart and blocks one shell from behind.
 */
const KM = {
  R: 14,
  CF: 0.11,
  stick(S) {
    const D = S.dr;
    if (!D) return 0;
    const v = (D.lx - D.x0) / this.R;
    const a = Math.abs(v);
    return a < 0.08 ? 0 : Math.sign(v) * Math.min(1, (a - 0.08) / 0.92);
  },
  wrap(q, L2) {
    if (q > L2 / 2) q -= L2;
    if (q < -L2 / 2) q += L2;
    return q;
  },
  throwShell(G, d, k, dir) {
    const fw = dir !== -1,
      L2 = G.LEN,
      z0 = d.z + PZ;
    G.shells.push({
      k,
      z: (((z0 + (fw ? SEG * 1.3 : -SEG * 1.3)) % L2) + L2) % L2,
      x: d.x,
      u: fw ? d.steer * 0.01 : 0,
      v: fw ? Math.max(d.v, MAX * 0.6) + MAX * 1.1 : -MAX * 1.1,
      ttl: fw && k === 'red' ? 9 : 7,
      bn: 0,
      age: 0,
      red: fw && k === 'red',
      tg: null,
    });
  },
  throwBanana(G, d, dir) {
    const L2 = G.LEN,
      z0 = d.z + PZ;
    if (dir === 1) {
      const z1 = z0 + d.v * 0.6 + SEG * 30;
      G.haz.push({ z: z0 % L2, x: d.x, t0: G.t, fly: 0.6, fly0: 0.6, za: z0, zb: z1 });
    } else G.haz.push({ z: (((z0 - SEG * 2) % L2) + L2) % L2, x: d.x, t0: G.t - 1 });
  },
  tick(S, G, d, dt) {
    const L2 = G.LEN,
      pz = (d.z + PZ) % L2;
    for (const h of G.haz)
      if (h.fly > 0) {
        h.fly -= dt;
        const k = 1 - Math.max(0, h.fly) / h.fly0;
        h.z = (h.za + (h.zb - h.za) * k) % L2;
        if (h.fly <= 0) {
          h.fly = 0;
          h.t0 = G.t - 1;
        }
      }
    for (const C of G.cpu)
      if (C.shr > 0) {
        C.shr -= dt;
        if (C.shr <= 0) C.shr = 0;
      }
    for (let i = G.shells.length - 1; i >= 0; i--) {
      const p = G.shells[i];
      p.ttl -= dt;
      p.age += dt;
      const dz = p.v * dt;
      p.z = (((p.z + dz) % L2) + L2) % L2;
      const sg = findSeg(G, p.z),
        ds = Math.abs(dz) / SEG;
      if (p.red) {
        if (!p.tg || (p.tg.spin > 0 && p.age > 0.3)) {
          let best = L2 / 2;
          p.tg = null;
          for (const C of G.cpu) {
            const q = this.wrap(C.z - p.z, L2);
            if (q > -SEG * 0.5 && q < best && C.spin <= 0) {
              best = q;
              p.tg = C;
            }
          }
        }
        if (p.tg) {
          const q = this.wrap(p.tg.z - p.z, L2);
          p.x += clamp(p.tg.x - p.x, -1, 1) * dt * (q < SEG * 10 ? 6 : 2.2);
        } else p.x += -p.x * dt * 0.8;
      } else {
        p.u -= sg.curve * 0.0035 * ds;
        p.x += p.u * ds;
        if (Math.abs(p.x) > 1.08) {
          p.x = Math.sign(p.x) * 1.08;
          p.u = -p.u * 0.85 - Math.sign(p.x) * 0.004;
          p.bn++;
          const q = this.wrap(p.z - pz, L2);
          if (q > 0 && q < SEG * 40) {
            gnFx('clack', { vol: 0.35, pitch: 1.3 });
          }
          if (p.bn > 5) p.ttl = 0;
        }
      }
      for (let j = G.haz.length - 1; j >= 0 && p.ttl > 0; j--) {
        const h = G.haz[j];
        if (h.fly > 0) continue;
        if (Math.abs(this.wrap(h.z - p.z, L2)) < SEG * 0.7 && Math.abs(h.x - p.x) < 0.26) {
          G.haz.splice(j, 1);
          p.ttl = 0;
          const q = this.wrap(p.z - pz, L2);
          if (q > 0 && q < SEG * 40) {
            KA.sfx('hit');
            pop(G, 'CLACK!', '#fff', 40);
          }
        }
      }
      if (p.ttl > 0)
        for (const C of G.cpu) {
          const q = this.wrap(C.z - p.z, L2);
          if (!C.gh && Math.abs(q) < SEG * 0.9 && Math.abs(C.x - p.x) < 0.32 && C.spin <= 0) {
            C.spin = 1.15;
            C.v *= 0.22;
            p.ttl = 0;
            pop(G, 'HIT!', '#3DD68C', 52);
            KA.sfx('hit');
            KX.react('cheer', 1);
            break;
          }
        }
      if (p.ttl > 0 && !p.red && p.age > 0.8 && d.spin <= 0) {
        const q = this.wrap(pz - p.z, L2);
        if (Math.abs(q) < SEG * 0.8 && Math.abs(d.x - p.x) < 0.3) {
          p.ttl = 0;
          if (d.inv > 0) {
            pop(G, 'SMASH!', '#FFB070', 48);
            KA.sfx('hit');
          } else spinOut(G, d, 'SHELL!', 1);
        }
      }
      if (p.ttl <= 0) G.shells.splice(i, 1);
    }
  },
  trail(it) {
    return it === 'banana' || it === 'shell' || it === 'red';
  },
};

/*
 * Kart Dash steering. phone-wheel.js reads how far the phone is turned; this is the screen around it.
 * Held sideways the race fills the middle, with the wheel and ITEM on the left, BRAKE and DRIFT on the right. When
 * the screen itself stays upright (rotation lock) the same layout is drawn turned to match the grip.
 */
const KT = (function () {
  const wheel = window.PhoneWheel;
  const T = { sx: 0, msg: '', msgT: 0, mode: 0, rot: 0, sig: '' };
  const touch = () => {
    try {
      return matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
    } catch (_) {
      return false;
    }
  };
  const say = m => {
    T.msg = m;
    T.msgT = performance.now();
  };
  T.level = () => wheel.center();
  /* must run inside a real tap so an iPhone shows its Allow box */
  T.ask = () =>
    wheel.ask().then(ok => {
      if (!ok) say('Motion is off. Thumb steering.');
      else if (T.mode) say('Turn to steer');
    });
  T.active = () => T.mode > 0 && wheel.live();
  /* combined steering value -1..1 for the kart (wheel + thumb stick) */
  T.steer = function (S, stk) {
    T.sx = T.active() ? wheel.value() : 0;
    return Math.max(-1, Math.min(1, T.sx + stk));
  };
  T.held = false;
  T.dm = () => T.mode > 0 && T.active();
  T.db = () => T.held;
  T.draw = function (c, S) {
    T.tick();
    if (!S.G || S.G.fin) return;
    const shown = performance.now() - T.msgT;
    if (!T.msg || shown > 1800) return;
    const Z = c.canvas.width / VW;
    c.save();
    c.setTransform(Z, 0, 0, Z, 0, 0);
    c.globalAlpha = Math.min(1, (1800 - shown) / 400);
    txt(c, T.msg, VW / 2, c.canvas.height / Z - 150, 26, '#fff', 'center', '#1C1B3A');
    c.restore();
  };
  /* the sideways wheel layout */
  const EM = {
    mush: '🍄',
    mush2: '🍄',
    mush3: '🍄',
    banana: '🍌',
    shell: '🟢',
    red: '🔴',
    star: '⭐',
    bolt: '⚡',
    horn: '📯',
    bubble: '🫧',
  };
  const CSS = `
    #kwL,
    #kwR {
      position: absolute;
      top: 0;
      bottom: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 10px 12px;
      box-sizing: border-box;
      font-family: Fredoka, system-ui, sans-serif;
      color: #fff;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      z-index: 4;
    }
    #kwL {
      left: 0;
    }
    #kwR {
      right: 0;
    }
    .kwb {
      width: 100%;
      max-width: 200px;
      flex: 1 1 0;
      max-height: 130px;
      min-height: 56px;
      border: 0;
      border-radius: 24px;
      color: #fff;
      font:
        800 20px Fredoka,
        system-ui;
      box-shadow: 0 6px 0 rgba(0, 0, 0, 0.35);
      touch-action: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      padding: 4px;
    }
    .kwb.dn {
      transform: translateY(4px);
      box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35);
    }
    .kwb.brk {
      background: linear-gradient(#ff6b6b, #c9241e);
    }
    .kwb.it {
      background: linear-gradient(#8e86c8, #5b53a0);
    }
    .kwb.it.has {
      background: linear-gradient(#ffe16b, #ffb800);
      color: #2a2035;
    }
    .kwb.it b {
      font-size: 30px;
      line-height: 1;
    }
    .kwb small {
      font:
        600 11px Fredoka,
        system-ui;
      opacity: 0.85;
    }
    .kws {
      border: 2px solid rgba(255, 255, 255, 0.35) !important;
      border-radius: 14px;
      padding: 8px 10px;
      background: #3a3470 !important;
      color: #fff !important;
      font:
        700 14px Fredoka,
        system-ui;
      width: 100%;
      max-width: 200px;
    }
    .kws.go {
      background: linear-gradient(#ff7ab8, #e8458f);
      font-size: 16px;
      padding: 12px 10px;
      animation: kwp 1s ease-in-out infinite;
    }
    @keyframes kwp {
      50% {
        filter: brightness(1.18);
      }
    }
    #kwW {
      width: 100%;
      max-width: 210px;
      aspect-ratio: 1;
      flex: 0 1 auto;
      min-height: 0;
    }
    #kwW svg {
      width: 100%;
      height: 100%;
      display: block;
      filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.45));
    }
    #kwW .wg {
      transition: transform 0.05s linear;
    }
    #kwW.on svg {
      filter: drop-shadow(0 0 12px rgba(255, 212, 71, 0.6)) drop-shadow(0 6px 10px rgba(0, 0, 0, 0.45));
    }
    .kwt {
      font:
        600 12px Fredoka,
        system-ui;
      opacity: 0.75;
      text-align: center;
    }
    .kwb.it {
      flex: 2 1 0;
      max-height: none;
    }
    .kwb.it b {
      font-size: 44px;
    }
    .kwb.it span {
      font:
        800 26px Fredoka,
        system-ui;
      letter-spacing: 0.04em;
    }
    .kwb.brk {
      flex: 0 0 auto;
      height: 64px;
      max-height: 64px;
      font-size: 17px;
    }
    .kwb.drf {
      flex: 2 1 0;
      max-height: none;
      background: linear-gradient(#5fe0a8, #1e9e6a);
    }
    .kwb.drf b {
      font:
        800 30px Fredoka,
        system-ui;
      letter-spacing: 0.04em;
    }
    .kwb.drf.dn {
      background: linear-gradient(#ffb13d, #ff6a2b);
      box-shadow:
        0 0 22px rgba(255, 160, 60, 0.8),
        0 2px 0 rgba(0, 0, 0, 0.35);
    }
    #kwW {
      max-width: 110px !important;
      cursor: pointer;
    }
    /* slimmer panels */
    #kwL,
    #kwR {
      padding: 8px 7px;
      gap: 8px;
    }
    .kwb {
      border-radius: 20px;
    }
    .kwb.it b {
      font-size: 36px;
    }
    .kwb.it span {
      font-size: 20px;
    }
    .kwb.drf b {
      font-size: 24px;
    }
    .kwb.brk {
      height: 52px;
      max-height: 52px;
      font-size: 15px;
    }
    .kws.go {
      font-size: 14px;
      padding: 9px 6px;
      border-radius: 16px;
    }
    .kwb small {
      font-size: 10px;
    }
    #kwW {
      max-width: 90px !important;
    }
    .kwt:empty {
      display: none;
    }
  `;
  const WHEEL = `<svg viewBox="-100 -100 200 200"><g class="wg"><circle r="86" fill="none" stroke="#2A2540" stroke-width="22"/><circle r="86" fill="none" stroke="#6A63A8" stroke-width="15"/><path d="M-78 -18 A80 80 0 0 1 78 -18" fill="none" stroke="#F2559A" stroke-width="7" stroke-linecap="round"/><rect x="-5" y="-96" width="10" height="18" rx="4" fill="#FF4D5E"/><path d="M-76 8 L-26 14 L-18 46 L18 46 L26 14 L76 8" fill="none" stroke="#3B355C" stroke-width="20" stroke-linejoin="round"/><circle r="28" fill="#3B355C"/><circle r="20" fill="#F2559A"/></g></svg>`;
  let geo = null,
    brkId = null;
  function racing() {
    return (
      typeof ARS !== 'undefined' &&
      ARS &&
      ARS.key === 'kart' &&
      ARS.S &&
      ARS.S.G &&
      !ARS.S.over &&
      !!document.getElementById('arccv')
    );
  }
  function panels(stage, g) {
    let L = document.getElementById('kwL'),
      R = document.getElementById('kwR');
    if (!L || L.parentElement !== stage) {
      if (L) L.remove();
      if (R) R.remove();
      L = document.createElement('div');
      L.id = 'kwL';
      L.innerHTML = `<div id="kwW">${WHEEL}</div><div class="kwt"></div><button class="kwb it"><b></b><span>ITEM</span><small>swipe down: throw back</small></button>`;
      R = document.createElement('div');
      R.id = 'kwR';
      R.innerHTML = `<button class="kws go" hidden><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.6"/><path d="M2.8 11h6.6M14.6 11h6.6M12 14.6v6.6"/></svg>Start the wheel</button><button class="kwb brk">BRAKE</button><button class="kwb drf"><b>DRIFT</b><small>hold</small></button>`;
      stage.appendChild(L);
      stage.appendChild(R);
      const bb = R.querySelector('.brk');
      bb.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        brkId = e.pointerId;
        try {
          bb.setPointerCapture(e.pointerId);
        } catch (e) {
          report(e);
        }
        bb.classList.add('dn');
        try {
          KartArt.brk = 'kw';
        } catch (e) {
          report(e);
        }
        navigator.vibrate(12);
      });
      const bu = e => {
        if (e.pointerId !== brkId) return;
        brkId = null;
        bb.classList.remove('dn');
        try {
          if (KartArt.brk === 'kw') KartArt.brk = null;
        } catch (e) {
          report(e);
        }
      };
      bb.addEventListener('pointerup', bu);
      bb.addEventListener('pointercancel', bu);
      const ib = L.querySelector('.it');
      let iy = 0;
      const db = R.querySelector('.drf');
      let did = null;
      db.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        did = e.pointerId;
        try {
          db.setPointerCapture(e.pointerId);
        } catch (e) {
          report(e);
        }
        db.classList.add('dn');
        T.held = true;
        navigator.vibrate(12);
      });
      const du = e => {
        if (e.pointerId !== did) return;
        did = null;
        db.classList.remove('dn');
        T.held = false;
      };
      db.addEventListener('pointerup', du);
      db.addEventListener('pointercancel', du);
      ib.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        iy = T.rot ? e.clientX * (T.rot > 0 ? -1 : 1) : e.clientY;
        ib.classList.add('dn');
      });
      ib.addEventListener('pointerup', e => {
        if (!ib.classList.contains('dn')) return;
        ib.classList.remove('dn');
        const y = T.rot ? e.clientX * (T.rot > 0 ? -1 : 1) : e.clientY,
          dy = y - iy;
        try {
          if (racing()) ARC.kart.use(ARS.S, dy > 40 ? -1 : undefined);
        } catch (e) {
          report(e);
        }
        navigator.vibrate(10);
      });
      ib.addEventListener('pointercancel', () => ib.classList.remove('dn'));
      L.querySelector('#kwW').addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        T.level();
        say('Straight ahead set');
        KA.sfx('tap');
      });
      R.querySelector('.go').addEventListener('click', () => {
        T.ask();
      });
    }
    return [L, R];
  }
  function setStyle(g) {
    let st = document.getElementById('kwsty');
    if (!g) {
      if (st) st.remove();
      const L = document.getElementById('kwL'),
        R = document.getElementById('kwR');
      if (L) L.remove();
      if (R) R.remove();
      return;
    }
    if (!st) {
      st = document.createElement('style');
      st.id = 'kwsty';
      document.head.appendChild(st);
    }
    const p = (g.W - g.cw) / 2;
    st.textContent =
      CSS +
      `
        html,
        body {
          overflow: hidden !important;
          overscroll-behavior: none;
        }
        .cpstage.arcstage {
          position: fixed !important;
          left: ${g.L}px !important;
          top: ${g.T}px !important;
          width: ${g.W}px !important;
          height: ${g.H}px !important;
          margin: 0 !important;
          z-index: 80;
          background: radial-gradient(120% 90% at 50% 0%, #2b2660 0%, #171722 70%);
          transform: ${g.rot ? `rotate(${g.rot}deg)` : 'none'};
          transform-origin: 50% 50%;
        }
        .cpstage.arcstage #archost {
          position: absolute !important;
          left: ${p}px !important;
          top: 0 !important;
          width: ${g.cw}px !important;
          height: ${g.H}px !important;
          margin: 0 !important;
          border-radius: 0 !important;
        }
        .cpstage.arcstage #archud {
          display: none !important;
        }
        .cpstage.arcstage .cpmenu {
          left: 8px !important;
          top: 8px !important;
          bottom: auto !important;
          right: auto !important;
        }
        #kwL,
        #kwR {
          width: ${p}px;
        }
      `;
  }
  /* called by arcMount: the canvas size to use while the wheel layout is up */
  T.fit = () => (geo ? { w: geo.cw, h: geo.H } : null);
  T.tick = function () {
    if (!touch()) return;
    const run = racing();
    if (run) {
      const G = ARS.S.G;
      if (G.cd > 0 || G.intro > 0) wheel.follow();
      wheel.stayAwake();
    } else wheel.unlock();
    let mode = 0,
      rot = 0;
    if (run) {
      const land = innerWidth > innerHeight,
        side = (wheel.grip === 'L' || wheel.grip === 'R') && wheel.live();
      if (land) mode = 1;
      else if (side) {
        mode = 2;
        rot = wheel.grip === 'L' ? 90 : -90;
      } else if (window.Kart3D && Kart3D.on) {
        mode = 2;
        rot = wheel.grip === 'R' ? -90 : 90;
      }
    }
    const vw = innerWidth,
      vh = innerHeight,
      sig = mode + '|' + rot + '|' + vw + '|' + vh;
    if (sig !== T.sig) {
      T.sig = sig;
      const was = T.mode;
      T.mode = mode;
      T.rot = rot;
      if (!mode) geo = null;
      else {
        const W = mode === 2 ? vh : vw,
          H = mode === 2 ? vw : vh,
          cw = Math.round(
            window.Kart3D && Kart3D.on
              ? W - 2 * Math.min(100, W * 0.105)
              : Math.max(Math.min(H * 1.02, W - 2 * 118), Math.min(W, H * 0.8)),
          );
        geo = { W, H, cw, rot, L: mode === 2 ? (vw - vh) / 2 : 0, T: mode === 2 ? (vh - vw) / 2 : 0 };
      }
      setStyle(geo);
      const c = document.getElementById('arccv');
      if (c) c.__rot = rot;
      if (mode && !was) {
        T.level();
        say('Wheel on: turn to steer');
      }
      try {
        window.remountArcade && window.remountArcade();
      } catch (e) {
        report(e);
      }
    }
    if (!mode) return;
    const stage = document.querySelector('.cpstage.arcstage');
    if (!stage) return;
    const [L, R] = panels(stage, geo);
    stage.classList.toggle('kart-over', !!ARS.S.G.fin); // nothing left to steer: the pedals and the wheel go away
    const w = L.querySelector('.wg'),
      ok = T.active();
    if (w) w.setAttribute('transform', `rotate(${(ok ? T.sx : 0) * 90})`);
    L.querySelector('#kwW').classList.toggle('on', ok && Math.abs(T.sx) > 0.08);
    const go = R.querySelector('.go'),
      need = wheel.mustAsk() && wheel.permission !== 'denied'; // an iPhone that said no is not asked twice
    if (go.hidden !== !need) go.hidden = !need;
    const d = ARS.S.G.me,
      it = d && d.roul > 0 ? '?' : (d && d.item) || '',
      ib = L.querySelector('.it');
    ib.classList.toggle('has', !!it && it !== '?');
    const em = it === '?' ? '🎲' : EM[it] || '';
    const b = ib.querySelector('b');
    if (b.textContent !== em) b.textContent = em;
    const tip = ok ? 'tap the wheel to straighten' : need ? '' : 'No motion: drag on the race to steer',
      tt = L.querySelector('.kwt');
    if (tt.textContent !== tip) tt.textContent = tip;
  };
  window.addEventListener('resize', () => {
    T.sig = '';
  });
  /* pointer position on the game canvas, in fractions, also when the layout is turned */
  window.kartPointer = (e, cv) => {
    const r = cv.getBoundingClientRect(),
      rot = cv.__rot || 0;
    if (rot > 0) return [(e.clientY - r.top) / r.height, (r.right - e.clientX) / r.width];
    if (rot < 0) return [(r.bottom - e.clientY) / r.height, (e.clientX - r.left) / r.width];
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  /* ask for motion on the Play tap (a real click), so the wheel is ready when you turn the phone */
  document.addEventListener(
    'click',
    e => {
      if (!touch() || !e.target.closest) return;
      const starts = e.target.closest('[data-act="kart-play"]') || (racing() && e.target.closest('.arcback button')); // or goes on after a refresh
      if (starts && wheel.mustAsk() && wheel.permission !== 'pending') T.ask();
      if (racing()) wheel.lockSideways();
    },
    true,
  );
  window.kartMode = () => T.mode;
  window.kartFitScreen = () => T.fit();
  return T;
})();
