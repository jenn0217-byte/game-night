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
  stick(state) {
    const D = state.dr;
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
  throwShell(race, fake, k, dir) {
    const fw = dir !== -1,
      trackLength = race.LEN,
      z0 = fake.z + PZ;
    race.shells.push({
      k,
      z: (((z0 + (fw ? SEG * 1.3 : -SEG * 1.3)) % trackLength) + trackLength) % trackLength,
      x: fake.x,
      u: fw ? fake.steer * 0.01 : 0,
      v: fw ? Math.max(fake.v, MAX * 0.6) + MAX * 1.1 : -MAX * 1.1,
      ttl: fw && k === 'red' ? 9 : 7,
      bn: 0,
      age: 0,
      red: fw && k === 'red',
      tg: null,
    });
  },
  throwBanana(race, fake, dir) {
    const trackLength = race.LEN,
      z0 = fake.z + PZ;
    if (dir === 1) {
      const z1 = z0 + fake.v * 0.6 + SEG * 30;
      race.haz.push({ z: z0 % trackLength, x: fake.x, t0: race.t, fly: 0.6, fly0: 0.6, za: z0, zb: z1 });
    } else
      race.haz.push({ z: (((z0 - SEG * 2) % trackLength) + trackLength) % trackLength, x: fake.x, t0: race.t - 1 });
  },
  tick(state, race, d, dt) {
    const trackLength = race.LEN,
      pz = (d.z + PZ) % trackLength;
    for (const h of race.haz)
      if (h.fly > 0) {
        h.fly -= dt;
        const k = 1 - Math.max(0, h.fly) / h.fly0;
        h.z = (h.za + (h.zb - h.za) * k) % trackLength;
        if (h.fly <= 0) {
          h.fly = 0;
          h.t0 = race.t - 1;
        }
      }
    for (const rival of race.cpu)
      if (rival.shr > 0) {
        rival.shr -= dt;
        if (rival.shr <= 0) rival.shr = 0;
      }
    for (let i = race.shells.length - 1; i >= 0; i--) {
      const shell = race.shells[i];
      shell.ttl -= dt;
      shell.age += dt;
      const dz = shell.v * dt;
      shell.z = (((shell.z + dz) % trackLength) + trackLength) % trackLength;
      const sg = findSeg(race, shell.z),
        ds = Math.abs(dz) / SEG;
      if (shell.red) {
        if (!shell.tg || (shell.tg.spin > 0 && shell.age > 0.3)) {
          let best = trackLength / 2;
          shell.tg = null;
          for (const rival of race.cpu) {
            const q = this.wrap(rival.z - shell.z, trackLength);
            if (q > -SEG * 0.5 && q < best && rival.spin <= 0) {
              best = q;
              shell.tg = rival;
            }
          }
        }
        if (shell.tg) {
          const q = this.wrap(shell.tg.z - shell.z, trackLength);
          shell.x += clamp(shell.tg.x - shell.x, -1, 1) * dt * (q < SEG * 10 ? 6 : 2.2);
        } else shell.x += -shell.x * dt * 0.8;
      } else {
        shell.u -= sg.curve * 0.0035 * ds;
        shell.x += shell.u * ds;
        if (Math.abs(shell.x) > 1.08) {
          shell.x = Math.sign(shell.x) * 1.08;
          shell.u = -shell.u * 0.85 - Math.sign(shell.x) * 0.004;
          shell.bn++;
          const q = this.wrap(shell.z - pz, trackLength);
          if (q > 0 && q < SEG * 40) {
            playEffect('clack', { vol: 0.35, pitch: 1.3 });
          }
          if (shell.bn > 5) shell.ttl = 0;
        }
      }
      for (let j = race.haz.length - 1; j >= 0 && shell.ttl > 0; j--) {
        const h = race.haz[j];
        if (h.fly > 0) continue;
        if (Math.abs(this.wrap(h.z - shell.z, trackLength)) < SEG * 0.7 && Math.abs(h.x - shell.x) < 0.26) {
          race.haz.splice(j, 1);
          shell.ttl = 0;
          const q = this.wrap(shell.z - pz, trackLength);
          if (q > 0 && q < SEG * 40) {
            KA.sfx('hit');
            pop(race, 'CLACK!', '#fff', 40);
          }
        }
      }
      if (shell.ttl > 0)
        for (const rival of race.cpu) {
          const q = this.wrap(rival.z - shell.z, trackLength);
          if (!rival.gh && Math.abs(q) < SEG * 0.9 && Math.abs(rival.x - shell.x) < 0.32 && rival.spin <= 0) {
            rival.spin = 1.15;
            rival.v *= 0.22;
            shell.ttl = 0;
            pop(race, 'HIT!', '#3DD68C', 52);
            KA.sfx('hit');
            KX.react('cheer', 1);
            break;
          }
        }
      if (shell.ttl > 0 && !shell.red && shell.age > 0.8 && d.spin <= 0) {
        const q = this.wrap(pz - shell.z, trackLength);
        if (Math.abs(q) < SEG * 0.8 && Math.abs(d.x - shell.x) < 0.3) {
          shell.ttl = 0;
          if (d.inv > 0) {
            pop(race, 'SMASH!', '#FFB070', 48);
            KA.sfx('hit');
          } else spinOut(race, d, 'SHELL!', 1);
        }
      }
      if (shell.ttl <= 0) race.shells.splice(i, 1);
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
  T.steer = function (state, stk) {
    T.sx = T.active() ? wheel.value() : 0;
    return Math.max(-1, Math.min(1, T.sx + stk + T.keys));
  };
  T.keys = 0; // the arrow keys on a computer
  T.held = false;
  T.dm = () => T.mode > 0 && T.active();
  T.db = () => T.held;
  /* with a DRIFT button on the screen a thumb on the race only steers */
  const hasButton = () => T.mode > 0 && touch();
  T.drifts = state => (T.dm() ? T.db() : T.held || (!!state.dr && !hasButton()));
  /* how far to turn before a drift starts: a little with the button held, more with a thumb or the arrow keys alone */
  T.driftFrom = () => (T.dm() || (T.held && hasButton()) ? 0.16 : 0.7);
  /* resting a thumb on the race before the start is steering there, no false start */
  T.falseStart = state => !!state.dr && !hasButton();
  T.draw = function (ctx, state) {
    T.tick();
    if (!state.G || state.G.fin) return;
    const shown = performance.now() - T.msgT;
    if (!T.msg || shown > 1800) return;
    const zoom = ctx.canvas.width / VW;
    ctx.save();
    ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
    ctx.globalAlpha = Math.min(1, (1800 - shown) / 400);
    txt(ctx, T.msg, VW / 2, ctx.canvas.height / zoom - 150, 26, '#fff', 'center', '#1C1B3A');
    ctx.restore();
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
    .kwb.gas {
      flex: 2 1 0;
      max-height: none;
      background: linear-gradient(#ff7ab8, #d93a84);
      font-size: 24px;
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
    brakePointer = null;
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
  function panels(stage, game) {
    const fingers = touch();
    let element = document.getElementById('kwL'),
      box = document.getElementById('kwR');
    if (!element || element.parentElement !== stage) {
      if (element) element.remove();
      if (box) box.remove();
      // new buttons: a thumb that held an old one is not heard any more when it lets go
      T.held = false;
      brakePointer = null;
      attempt(() => {
        if (KartArt.brk === 'kw') KartArt.brk = null;
      });
      element = document.createElement('div');
      element.id = 'kwL';
      element.innerHTML = `<div id="kwW">${WHEEL}</div><div class="kwt"></div><button class="kwb it"><b></b><span>ITEM</span><small>${fingers ? '↑ ahead<br>↓ back' : KartArt.set.gas ? 'E key' : '↑ key'}</small></button>`;
      element.classList.toggle('keys', !fingers);
      box = document.createElement('div');
      box.id = 'kwR';
      box.innerHTML = `<button class="kws go" hidden><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.6"/><path d="M2.8 11h6.6M14.6 11h6.6M12 14.6v6.6"/></svg>Start the wheel</button><button class="kwb brk">BRAKE${fingers ? '' : ' ↓'}</button><button class="kwb drf"><b>DRIFT</b><small>${fingers ? 'hold' : 'hold space'}</small></button>${KartArt.set.gas ? `<button class="kwb gas">GAS${fingers ? '' : ' ↑'}</button>` : ''}`;
      stage.appendChild(element);
      stage.appendChild(box);
      // a click on a button leaves the keyboard with the race: space drifts, it does not press the button again
      for (const side of [element, box]) side.addEventListener('mousedown', event => event.preventDefault());
      const bb = box.querySelector('.brk');
      bb.addEventListener('pointerdown', event => {
        event.preventDefault();
        event.stopPropagation();
        brakePointer = event.pointerId;
        attempt(() => bb.setPointerCapture(event.pointerId));
        bb.classList.add('dn');
        attempt(() => (KartArt.brk = 'kw'));
        navigator.vibrate(12);
      });
      const bu = event => {
        if (event.pointerId !== brakePointer) return;
        brakePointer = null;
        bb.classList.remove('dn');
        attempt(() => {
          if (KartArt.brk === 'kw') KartArt.brk = null;
        });
      };
      bb.addEventListener('pointerup', bu);
      bb.addEventListener('pointercancel', bu);
      const gasButton = box.querySelector('.gas');
      if (gasButton) {
        KartArt.gp = null;
        let finger = null;
        gasButton.addEventListener('pointerdown', event => {
          event.preventDefault();
          event.stopPropagation();
          finger = event.pointerId;
          attempt(() => gasButton.setPointerCapture(finger));
          gasButton.classList.add('dn');
          KartArt.gp = 'kw';
        });
        const letGo = event => {
          if (event.pointerId !== finger) return;
          finger = null;
          gasButton.classList.remove('dn');
          if (KartArt.gp === 'kw') KartArt.gp = null;
        };
        gasButton.addEventListener('pointerup', letGo);
        gasButton.addEventListener('pointercancel', letGo);
      }
      const itemButton = element.querySelector('.it');
      let iy = 0;
      const db = box.querySelector('.drf');
      let did = null;
      db.addEventListener('pointerdown', event => {
        event.preventDefault();
        event.stopPropagation();
        did = event.pointerId;
        attempt(() => db.setPointerCapture(event.pointerId));
        db.classList.add('dn');
        T.held = true;
        navigator.vibrate(12);
      });
      const du = event => {
        if (event.pointerId !== did) return;
        did = null;
        db.classList.remove('dn');
        T.held = false;
      };
      db.addEventListener('pointerup', du);
      db.addEventListener('pointercancel', du);
      itemButton.addEventListener('pointerdown', event => {
        event.preventDefault();
        event.stopPropagation();
        iy = T.rot ? event.clientX * (T.rot > 0 ? -1 : 1) : event.clientY;
        itemButton.classList.add('dn');
      });
      itemButton.addEventListener('pointerup', event => {
        if (!itemButton.classList.contains('dn')) return;
        itemButton.classList.remove('dn');
        const y = T.rot ? event.clientX * (T.rot > 0 ? -1 : 1) : event.clientY,
          dy = y - iy;
        attempt(() => {
          if (racing()) ARC.kart.use(ARS.S, dy > 40 ? -1 : dy < -40 ? 1 : undefined);
        });
        navigator.vibrate(10);
      });
      itemButton.addEventListener('pointercancel', () => itemButton.classList.remove('dn'));
      let tapped = 0;
      element.querySelector('#kwW').addEventListener('pointerdown', event => {
        event.preventDefault();
        event.stopPropagation();
        // two quick taps: a thumb that touches the wheel in a bend must not make that angle the new straight ahead
        const now = performance.now(),
          twice = now - tapped < 400;
        tapped = twice ? 0 : now;
        if (!twice) return;
        T.level();
        say('Straight ahead set');
        KA.sfx('tap');
      });
      box.querySelector('.go').addEventListener('click', () => {
        T.ask();
      });
    }
    return [element, box];
  }
  /*
   * The camera of an iPhone cuts into one end of the picture. That end's buttons step aside; the other end keeps its
   * place. Gives the pixels lost at the left and right of the race, `rot` is how the layout itself is turned.
   */
  const cameraRoom = rot => {
    const probe = document.createElement('div');
    probe.style.cssText =
      'position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)';
    document.body.append(probe);
    const style = getComputedStyle(probe),
      px = name => Math.round((parseFloat(style[name]) || 0) * 0.85),
      above = px('paddingTop'),
      beside = Math.max(px('paddingLeft'), px('paddingRight'));
    probe.remove();
    /* under 30 pixels it is only the clock's line, no camera */
    if (rot) return above < 30 ? [0, 0] : rot > 0 ? [above, 0] : [0, above];
    const turned = gripAngle();
    return [turned === 270 ? 0 : beside, turned === 90 ? 0 : beside];
  };
  /* 90: the phone's top points left, 270: right, otherwise not known */
  const gripAngle = () => ((window.orientation ?? screen.orientation?.angle ?? 0) + 360) % 360;
  function setStyle(game) {
    let element = document.getElementById('kwsty');
    if (!game) {
      if (element) element.remove();
      const box = document.getElementById('kwL'),
        R = document.getElementById('kwR');
      if (box) box.remove();
      if (R) R.remove();
      return;
    }
    if (!element) {
      element = document.createElement('style');
      element.id = 'kwsty';
      document.head.appendChild(element);
      // left in the middle of a race nothing is drawn any more: without this the next page could not scroll
      const left = setInterval(() => {
        if (document.getElementById('arccv') && element.isConnected) return;
        clearInterval(left);
        if (!element.isConnected) return;
        T.sig = '';
        T.mode = 0;
        geo = null;
        setStyle(null);
        wheel.unlock();
      }, 250);
    }
    const [l, r] = game.camera,
      p = (game.W - game.cw - l - r) / 2;
    element.textContent =
      CSS +
      `
        html,
        body {
          overflow: hidden !important;
          overscroll-behavior: none;
        }
        .cpstage.arcstage {
          position: fixed !important;
          left: ${game.L}px !important;
          top: ${game.T}px !important;
          width: ${game.W}px !important;
          height: ${game.H}px !important;
          margin: 0 !important;
          z-index: 80;
          background: radial-gradient(120% 90% at 50% 0%, #2b2660 0%, #171722 70%);
          transform: ${game.rot ? `rotate(${game.rot}deg)` : 'none'};
          transform-origin: 50% 50%;
        }
        .cpstage.arcstage #archost {
          position: absolute !important;
          left: ${p + l}px !important;
          top: 0 !important;
          width: ${game.cw}px !important;
          height: ${game.H}px !important;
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
        #kwL {
          padding-left: ${l + 7}px;
          width: ${p + l}px;
        }
        #kwR {
          padding-right: ${r + 7}px;
          width: ${p + r}px;
        }
        ${game.rot ? '' : `body:has(#kwL) #gnx { left: ${l ? l + 16 : r ? 16 : 8}px !important; }`}
        /* turned, the round X lies at another corner of the layout: its place stays free there */
        ${game.rot > 0 ? 'body #kwL { padding-top: 8px !important; padding-bottom: 60px; }' : ''}
        ${game.rot < 0 ? 'body #kwL { padding-top: 8px !important; } body #kwR { padding-top: 60px; }' : ''}
      `;
  }
  /* called by arcMount: the canvas size to use while the wheel layout is up */
  T.fit = () => (geo ? { w: geo.cw, h: geo.H } : null);
  T.tick = function () {
    const fingers = touch();
    const run = racing();
    if (run) {
      const G = ARS.S.G;
      if (G.cd > 0 || G.intro > 0 || ARS.hold) wheel.follow(); // and while "Keep playing" counts down
      wheel.stayAwake();
    } else wheel.unlock();
    let mode = 0,
      rot = 0;
    if (run) {
      const land = innerWidth > innerHeight,
        side = (wheel.grip === 'L' || wheel.grip === 'R') && wheel.live();
      if (land) mode = 1;
      else if (!fingers) mode = 0;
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
      sig = mode + '|' + rot + '|' + vw + '|' + vh + '|' + gripAngle();
    if (sig !== T.sig) {
      T.sig = sig;
      const was = T.mode;
      T.mode = mode;
      T.rot = rot;
      if (!mode) geo = null;
      else {
        const W = mode === 2 ? vh : vw,
          H = mode === 2 ? vw : vh,
          camera = cameraRoom(rot),
          lost = camera[0] + camera[1],
          cw = Math.round(
            window.Kart3D && Kart3D.on
              ? W - lost - 2 * Math.min(100, W * 0.105)
              : Math.max(Math.min(H * 1.02, W - lost - 2 * 118), Math.min(W - lost, H * 0.8)),
          );
        geo = { W, H, cw, rot, camera, L: mode === 2 ? (vw - vh) / 2 : 0, T: mode === 2 ? (vh - vw) / 2 : 0 };
      }
      setStyle(geo);
      const canvas = document.getElementById('arccv');
      if (canvas) canvas.turnedBy = rot;
      if (mode && !was) {
        T.level();
        if (fingers) say('Wheel on: turn to steer');
      }
      attempt(() => window.remountArcade?.());
    }
    if (!mode) return;
    const stage = document.querySelector('.cpstage.arcstage');
    if (!stage) return;
    const [element, R] = panels(stage, geo);
    stage.classList.toggle('kart-over', !!ARS.S.G.fin); // nothing left to steer: the pedals and the wheel go away
    const box = element.querySelector('.wg'),
      ok = T.active();
    if (box) box.setAttribute('transform', `rotate(${(ok ? T.sx : 0) * 90})`);
    element.querySelector('#kwW').classList.toggle('on', ok && Math.abs(T.sx) > 0.08);
    const go = R.querySelector('.go'),
      need = fingers && wheel.mustAsk() && wheel.permission !== 'denied'; // an iPhone that said no is not asked twice
    if (go.hidden !== !need) go.hidden = !need;
    const me = ARS.S.G.me,
      it = me && me.roul > 0 ? '?' : (me && me.item) || '',
      itemButton = element.querySelector('.it');
    itemButton.classList.toggle('has', !!it && it !== '?');
    const em = it === '?' ? '🎲' : EM[it] || '';
    const b = itemButton.querySelector('b');
    if (b.textContent !== em) b.textContent = em;
    const tip = !fingers
        ? '← → steer'
        : ok
          ? 'tap twice to straighten'
          : need
            ? ''
            : 'No motion: drag on the race to steer',
      tt = element.querySelector('.kwt');
    if (tt.textContent !== tip) tt.textContent = tip;
  };
  window.addEventListener('resize', () => {
    T.sig = '';
  });
  /* pointer position on the game canvas, in fractions, also when the layout is turned */
  window.kartPointer = (event, element) => {
    const rect = element.getBoundingClientRect(),
      rot = element.turnedBy || 0;
    if (rot > 0) return [(event.clientY - rect.top) / rect.height, (rect.right - event.clientX) / rect.width];
    if (rot < 0) return [(rect.bottom - event.clientY) / rect.height, (event.clientX - rect.left) / rect.width];
    return [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
  };
  /* ask for motion on the Play tap (a real click), so the wheel is ready when you turn the phone */
  document.addEventListener(
    'click',
    event => {
      if (!touch() || !event.target.closest) return;
      const starts =
        event.target.closest('[data-act="kart-play"], [data-act="kart-practice"], [data-kart-race="live"]') ||
        (racing() && event.target.closest('.arcback button')); // or goes on after a refresh
      if (starts && wheel.mustAsk() && wheel.permission !== 'pending') T.ask();
      if (racing()) wheel.lockSideways();
    },
    true,
  );
  window.kartMode = () => T.mode;
  window.kartFitScreen = () => T.fit();
  return T;
})();
window.KartSteering = KT; // the keyboard steers too (app/arcade-keys.js)
