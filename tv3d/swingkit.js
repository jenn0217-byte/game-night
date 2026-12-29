/* Made by tools/one-phone-screens.js from public/games/swingkit.js. Do not edit here. */
/*
 * swk-look + Swing kit for the TV motion games (darts, skee-ball, archery, mini golf). Built from TV
 * bowling and the motion lessons in shared-lessons.md: read the swing from gravity (any grip),
 * hold-the-button-and-swing, swipe when there is no motion sensor, tell the player what was read,
 * stream the arm to the TV, save real swings for tuning. Also the 3D bits every TV game shares:
 * three.js loader, canvas/SVG textures, the players' own characters as sprites.
 */
(function () {
  if (window.SwingKit) return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  addStyles(`
      .skpad {
        position: relative;
        height: 170px;
        border-radius: 26px;
        background: linear-gradient(var(--sk1, #2f7df6), var(--sk2, #1b56c4));
        color: #fff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        touch-action: none;
        box-shadow: 0 7px 0 var(--sk3, #133f91);
        user-select: none;
        -webkit-user-select: none;
      }
      .skpad b {
        font-size: 36px;
        font-weight: 900;
        letter-spacing: 1px;
      }
      .skpad span {
        font-size: 15px;
        font-weight: 800;
        opacity: 0.92;
        text-align: center;
        padding: 0 14px;
      }
      .skpad.dn {
        background: linear-gradient(#ffd84a, #f5b800);
        color: #3a2a00;
        box-shadow: 0 3px 0 #a87d00;
        transform: translateY(4px);
      }
      .skpad.off {
        opacity: 0.45;
      }
      .skpad.g2 {
        flex-direction: row;
        gap: 10px;
        padding: 0 12px;
        text-align: left;
      }
      .skpad.g2 b {
        display: block;
      }
      .skpad.g2 span {
        display: block;
        text-align: left;
        padding: 4px 0 0;
      }
      .skgrip {
        flex: none;
        width: 84px;
        height: 84px;
        display: block;
      }
      .skgrip svg {
        width: 100%;
        height: 100%;
      }
      .skpad.dn .skgrip {
        animation: skgsw 0.9s ease-in-out infinite;
        transform-origin: 70% 20%;
      }
      @keyframes skgsw {
        0%,
        100% {
          transform: rotate(-28deg);
        }
        50% {
          transform: rotate(28deg);
        }
      }
      .skmo {
        font-size: 14px;
        font-weight: 800;
        text-align: center;
        opacity: 0.8;
      }
      .skmo.on {
        opacity: 1;
        color: #fff;
        background: #2bb673;
        border-radius: 12px;
        padding: 6px 10px;
      }
      .skmo button {
        margin-top: 4px;
      }
      .skfeel {
        font-size: 15px;
        font-weight: 800;
        text-align: center;
        min-height: 20px;
        opacity: 0.85;
      }

      /* Each game keeps its own scene. */
      html.ingame:has(.bwtv, .chtv, .dttv, .sbtv, .artv, .gftv) .tvtop,
      html.ingame:has(.bwtv, .chtv, .dttv, .sbtv, .artv, .gftv) #host,
      html.ingame:has(.bwtv, .chtv, .dttv, .sbtv, .artv, .gftv) #bubble {
        display: none !important;
      }
      html.ingame:has(.bwtv, .chtv, .dttv, .sbtv, .artv, .gftv) #stage {
        top: 0;
        padding: 0;
      }
      :is(.bwtv, .chtv, .dttv, .sbtv, .artv, .gftv) {
        font-family: "Lavi Text", ui-rounded, system-ui, sans-serif;
      }
      :is(.bwban, .chban, .dtban, .sbban, .arban, .gfban) {
        background: linear-gradient(#2b2a4a, #171722) !important;
        border-left: 14px solid var(--pc, #f2559a);
        box-shadow:
          inset 0 -5px 0 #f2559a,
          0 8px 18px rgba(0, 0, 0, 0.35) !important;
      }
      :is(.bwban, .chban, .dtban, .sbban, .arban, .gfban) b {
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400 !important;
        letter-spacing: 0.5px;
      }
      :is(.bwban, .chban, .dtban, .sbban, .arban, .gfban) .av,
      :is(.dtboard, .sbboard, .arboard, .gfboard, .chlist) .av {
        border-radius: 50%;
        box-shadow:
          0 0 0 5px var(--pc, #fff),
          0 4px 10px rgba(0, 0, 0, 0.4);
        background: #fff;
      }
      :is(.dtboard, .sbboard, .arboard, .gfboard, .chlist) {
        background: linear-gradient(#2b2a4a, #1b1a2c) !important;
        color: #fff !important;
        border: 4px solid #f2559a;
        border-radius: 26px !important;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45) !important;
        padding: 14px 16px !important;
      }
      :is(.dtboard, .sbboard, .arboard, .gfboard) h3 {
        color: #ffc1da !important;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        letter-spacing: 0.14em !important;
        font-size: 22px !important;
        text-align: center;
      }
      :is(.dtboard, .sbboard, .arboard, .gfboard, .chlist) div {
        color: #fff;
        border-radius: 999px !important;
        margin: 4px 0;
      }
      :is(.dtboard, .sbboard, .arboard, .gfboard, .chlist) div.cur {
        background: var(--pc) !important;
        box-shadow:
          0 0 0 3px #fff,
          0 0 22px var(--pc);
      }
      :is(.dtboard, .sbboard, .arboard, .gfboard, .chlist) div b {
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        color: #ffc1da;
        text-shadow: 0 2px 0 rgba(0, 0, 0, 0.4);
      }
      :is(.dtboard, .sbboard, .arboard, .gfboard, .chlist) div.cur b {
        color: #fff;
      }
      :is(.bwprompt, .chprompt, .dtprompt, .sbprompt, .arprompt, .gfprompt) {
        background: #fff !important;
        color: #171722 !important;
        border: 4px solid #f2559a;
        box-shadow:
          0 8px 0 #c2337a,
          0 14px 30px rgba(0, 0, 0, 0.35) !important;
        font-family: "Lavi Text", ui-rounded, sans-serif;
        font-weight: 700 !important;
      }
      :is(.bwprompt, .chprompt, .dtprompt, .sbprompt, .arprompt, .gfprompt).go {
        background: #ffc1da !important;
        border-color: #fff;
      }
      :is(.dtpop, .sbpop, .arpop, .gfpop, .bwmark, .chmark) {
        font-family: "Lavi Display", ui-rounded, sans-serif !important;
        font-weight: 400 !important;
        -webkit-text-stroke-color: #171722;
      }
      :is(.dttally, .sbtally, .artally, .chtally) {
        background: linear-gradient(#2b2a4a, #1b1a2c) !important;
        color: #fff !important;
        border: 4px solid #f2559a;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45) !important;
      }
      :is(.dttally, .sbtally, .artally) span {
        background: rgba(255, 255, 255, 0.1) !important;
        color: #fff;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400 !important;
      }
      :is(.dttally, .sbtally, .artally) b {
        background: #ffc1da !important;
        color: #171722 !important;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400 !important;
      }
      :is(.bwsetup, .chsetup, .dtsetup, .sbsetup, .arsetup, .gfsetup) {
        background: linear-gradient(#2b2a4a, #171722) !important;
        color: #fff !important;
        border: 6px solid #f2559a;
        box-shadow: 0 18px 60px rgba(0, 0, 0, 0.5) !important;
      }
      :is(.bwsetup, .chsetup, .dtsetup, .sbsetup, .arsetup, .gfsetup) h1 {
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400 !important;
        color: #ffc1da !important;
        -webkit-text-stroke: 0 !important;
        text-shadow: 0 6px 0 rgba(0, 0, 0, 0.45);
        letter-spacing: 1px;
      }
      .bwcard,
      .gfcard {
        background: linear-gradient(#2b2a4a, #1b1a2c) !important;
        color: #fff !important;
        border: 4px solid #f2559a;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45) !important;
      }
      .bwcard .bwf {
        background: #fff;
        color: #171722;
      }
      .bwcard .bwtot {
        background: #ffc1da !important;
        color: #171722 !important;
        font-family: "Lavi Display", ui-rounded, sans-serif;
      }
      .bwcard .bwwho {
        color: #fff;
      }
      .gfcard h2 {
        color: #ffc1da !important;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
      }
      .chsb {
        background: linear-gradient(#2b2a4a, #1b1a2c) !important;
        border: 4px solid #f2559a;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45) !important;
      }
      .chsb .sd b {
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
      }
    `);

  /* motion */
  const MO = { s: [], ok: false, live: false, asked: false, denied: false },
    subs = new Set();
  const needPerm = () =>
    typeof DeviceMotionEvent !== 'undefined' &&
    typeof DeviceMotionEvent.requestPermission === 'function' &&
    !(window.PhoneMotion && PhoneMotion.ok);
  const changed = () =>
    subs.forEach(f => {
      try {
        f();
      } catch (error) {
        report(error);
      }
    });
  let lastAt = 0;
  function moListen() {
    if (MO.live) return;
    MO.live = true;
    // a phone that stops sending its motion goes back to finger play until it sends again
    setInterval(() => {
      if (!MO.ok || document.hidden || performance.now() - lastAt < 2000) return;
      MO.ok = false;
      changed();
    }, 1000);
    addEventListener('devicemotion', e => {
      const r = e.rotationRate;
      if (!r || (r.alpha == null && r.beta == null)) return;
      lastAt = performance.now();
      if (!MO.ok) {
        MO.ok = true;
        changed();
      }
      const G = e.accelerationIncludingGravity || {};
      MO.s.push({
        t: performance.now(),
        a: r.gamma || 0,
        b: r.alpha || 0,
        g: r.beta || 0 /* alpha is about x, beta y, gamma z */,
        gx: G.x,
        gy: G.y,
        gz: G.z,
      });
      if (MO.s.length > 600) MO.s.splice(0, 150);
    });
  }
  function askMotion(force) {
    if (!window.isSecureContext) return;
    if (needPerm()) {
      if (MO.asked && !force) return;
      MO.asked = true;
      try {
        DeviceMotionEvent.requestPermission()
          .then(r => {
            if (r === 'granted') moListen();
            else MO.denied = true;
            changed();
          })
          .catch(() => {
            MO.denied = true;
            changed();
          });
      } catch (error) {
        report(error);
      }
    } else moListen();
  }
  if (document.documentElement.classList.contains('ph') && !needPerm() && window.isSecureContext) moListen();
  window.PhoneMotion &&
    PhoneMotion.on(() => {
      MO.denied = false;
      moListen();
      changed();
    });
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2],
    nrm = v => {
      const n = Math.hypot(v[0], v[1], v[2]);
      return n > 1e-6 ? v.map(x => x / n) : null;
    };
  function upOf(t0) {
    const s = MO.s.filter(x => x.t >= t0 - 300 && x.t <= t0 + 80 && x.gx != null);
    if (s.length < 2) return [0, 0, 1];
    const v = [0, 0, 0];
    s.forEach(x => {
      v[0] += x.gx;
      v[1] += x.gy;
      v[2] += x.gz;
    });
    const u = nrm(v);
    if (!u) return [0, 0, 1];
    return u[1] + u[2] >= 0 ? u : u.map(x => -x);
  }
  function track(win, up) {
    let s0 = null,
      acc = [0, 0, 0],
      arm = 0;
    const out = [];
    for (let i = 0; i < win.length; i++) {
      const x = win[i],
        w = [x.b, x.g, x.a],
        yaw = dot(w, up),
        p = [w[0] - yaw * up[0], w[1] - yaw * up[1], w[2] - yaw * up[2]],
        d = i ? clamp((x.t - win[i - 1].t) / 1000, 0, 0.1) : 0;
      if (!s0) {
        acc = acc.map((v, k) => v + p[k] * d);
        const n = Math.hypot(acc[0], acc[1], acc[2]);
        if (n > 15) {
          s0 = acc.map(v => v / n);
          arm = n;
        }
      } else arm += dot(p, s0) * d;
      out.push({ t: x.t, w, yaw, sp: Math.hypot(p[0], p[1], p[2]), s: s0 ? dot(p, s0) : 0, arm, d });
    }
    return out;
  }
  function armNow(H) {
    if (!MO.ok) return null;
    const tr = track(
      MO.s.filter(x => x.t >= H.t0 - 40),
      upOf(H.t0),
    );
    return tr.length ? Math.round(tr[tr.length - 1].arm) : null;
  }
  /*
   * the last forward swing before letting go: arm speed (0-1), sideways line (-1 left.. 1 right),
   * wrist twist (spin), and where the arm was at the let-go (rel, degrees; 0 = the bottom/middle of
   * the swing). lo/hi = the arm speeds (deg/s) that map to 0 and 1, so a dart flick and a bowling
   * swing can use their own ranges.
   */
  function readSwing(win, now, H, o) {
    o = o || {};
    const lo = o.lo || 120,
      hi = o.hi || 520;
    const up = upOf(H.t0),
      tr = track(
        win.filter(x => x.t >= H.t0 - 40),
        up,
      );
    if (tr.length < 5) return null;
    let i = tr.length - 1;
    while (i > 0 && tr[i].s > -25) i--;
    let j = i;
    while (j > 0 && tr[j - 1].s < 0) j--;
    const fw = i - j >= 2 ? tr.slice(j, i + 1) : tr,
      sm = k => (fw[Math.max(0, k - 1)].sp + fw[k].sp + fw[Math.min(fw.length - 1, k + 1)].sp) / 3;
    let peak = 0;
    for (let k = 0; k < fw.length; k++) peak = Math.max(peak, sm(k));
    const yawDeg = fw.reduce((a, x) => a + x.yaw * x.d, 0);
    const lx = nrm([-up[1] * up[0], 1 - up[1] * up[1], -up[1] * up[2]]),
      twDeg = lx ? tr.filter(x => x.t > now - 300).reduce((a, x) => a + dot(x.w, lx) * x.d, 0) : 0;
    const rel = tr[tr.length - 1].arm,
      off = o.noRel ? 0 : clamp((Math.abs(rel) - 40) / 130, 0, 0.3);
    return {
      speed: clamp((peak - lo) / (hi - lo), 0, 1) * (1 - off),
      raw: Math.round(peak),
      spin: clamp(-twDeg / 50, -1, 1),
      line: clamp(-yawDeg / 25, -1, 1),
      rel: Math.round(rel),
      how: 'swing',
    };
  }
  /* the swipe starts where the finger starts to move up, not where it was put down (the pads say "hold and swipe up") */
  function fromRest(P, e) {
    if (!P || P.length < 3) return P;
    e = e || 4;
    let hi = -1e9;
    for (const p of P) if (p.y > hi) hi = p.y;
    let i = P.length - 1;
    while (i > 0 && P[i].y < hi - e) i--;
    const Q = P.slice(i);
    if (Q.length < 2) return P;
    Q[0] = Object.assign({}, Q[0], { t: Q[1].t - Q[0].t > 50 ? Q[1].t - 16 : Q[0].t });
    return Q;
  }
  /* a swipe up on the pad, for phones with no motion sensor */
  function readSwipe(P, o) {
    o = o || {};
    P = fromRest(P);
    if (!P || P.length < 2) return null;
    const a = P[0],
      z = P[P.length - 1],
      dy = a.y - z.y,
      dt = Math.max(30, z.t - a.t);
    if (dy < (o.min || 50)) return null;
    const m = P[Math.floor(P.length * 0.55)],
      s0 = (m.x - a.x) / Math.max(20, a.y - m.y),
      s1 = (z.x - m.x) / Math.max(20, m.y - z.y),
      dx = (z.x - a.x) / Math.max(40, dy);
    return {
      speed: clamp((dy / dt - 0.35) / 1.9, 0, 1),
      spin: clamp(-(s1 - s0) * 1.4, -1, 1),
      line: clamp(dx * 2.4, -1, 1),
      rel: 0,
      how: 'swipe',
    };
  }
  function motionRow(verb, alt) {
    verb = verb || 'throw';
    if (!window.isSecureContext)
      return `<p class="skmo">${alt || `Swipe up on the button to ${verb}.`} (Moving the phone needs the https link.)</p>`;
    if (MO.ok) return `<p class="skmo on">✓ Swing is ON: your arm speed, line and timing all count</p>`;
    if (needPerm() && !MO.denied)
      return `<div class="skmo"><button class="btn " data-skmo="1">Turn on swing</button></div>`;
    if (MO.denied)
      return `<p class="skmo">${alt ? 'Motion is off on this phone. ' + alt : 'Motion is off on this phone, so swipe up instead.'}${window.PhoneMotion ? '<br>' + PhoneMotion.help : ''}</p>`;
    return '';
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-skmo]')) askMotion(true);
  });
  /* hold the pad, swing, let go. o: { game, onHold(H), onArm(deg), onThrow(t, H), onFail, lo, hi, noRel, swipeMin } */
  /*
   * The arm is a pendulum, so it turns about one level axis whatever way the phone sits in the hand:
   * that axis is found from the swing itself (no guessing from the phone's own axes). The swing comes
   * in runs: the backswing, then the forward swing. Speed = how fast the forward swing turns at its
   * fastest (fingers come off a button a little before the arm reaches the bottom, so the samples
   * just after the let-go count too). letting go late, with the arm already rising, gives less. The
   * line is the player's own aim: the swing never pushes the ball sideways by itself. A tap with no
   * swing never throws.
   */
  const BW_POST = 170;
  const BW_IOS = (() => {
    try {
      return (
        /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      );
    } catch (_) {
      return false;
    }
  })();
  function bwAxis(win, noLong) {
    // noLong: leave out turning about the phone's long side (that is the wrist twist when held like a remote)
    const M = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const x of win) {
      const w = [x.b, noLong ? 0 : x.g, x.a];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i * 3 + j] += w[i] * w[j];
    }
    let v = [0.3, 0.2, 1];
    for (let k = 0; k < 40; k++)
      v = bwN([
        M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
        M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
        M[6] * v[0] + M[7] * v[1] + M[8] * v[2],
      ]) || [0, 0, 1];
    return v;
  }
  function bwN(v) {
    const n = Math.hypot(v[0], v[1], v[2]);
    return n > 1e-6 ? v.map(x => x / n) : null;
  }
  function bwGrip(ws) {
    // held like a remote: at the fastest part of the swing the pull runs along the phone's long side
    let best = null;
    for (const x of ws)
      if (x.gx != null) {
        const n = Math.hypot(x.gx, x.gy, x.gz);
        if (!best || n > best.n) best = { n, y: Math.abs(x.gy) / (n || 1) };
      }
    return !best || best.n < 12 || best.y > 0.7;
  }
  function bwSig(ws, ax) {
    const f = y => y.b * ax[0] + y.g * ax[1] + y.a * ax[2];
    return ws.map((x, i) => ({
      t: x.t,
      s: (f(ws[Math.max(0, i - 1)]) + f(x) + f(ws[Math.min(ws.length - 1, i + 1)])) / 3,
    }));
  }
  function bwLobes(sig) {
    // runs of the swing turning one way (back or forward)
    const out = [];
    let cur = null;
    for (const p of sig) {
      const sg = Math.abs(p.s) < 45 ? 0 : Math.sign(p.s);
      if (!sg) continue;
      if (cur && cur.sg === sg && p.t - cur.t1 < 110) {
        cur.t1 = p.t;
        if (Math.abs(p.s) > cur.pk) {
          cur.pk = Math.abs(p.s);
          cur.tp = p.t;
        }
      } else {
        cur = { sg, t0: p.t, t1: p.t, pk: Math.abs(p.s), tp: p.t };
        out.push(cur);
      }
    }
    return out;
  }
  /*
   * Which run was the throw: the last real one. An arm bounces back a little after a throw, and that small
   * bounce used to be read as the throw itself (a full swing on Christmas Day bowled at 2%).
   */
  function theThrow(runs, now, least) {
    const all = runs.filter(l => l.t0 <= now + 150);
    while (all.length && all[all.length - 1].pk < least) all.pop();
    const [before, big, last] = [all[all.length - 3], all[all.length - 2], all[all.length - 1]];
    const bounce = big && big.pk > last.pk * 1.6 && big.t1 > now - 700 && (before || last.t1 - last.t0 < 150);
    return bounce ? big : last;
  }
  function readSwing2(win, now, H, o) {
    o = o || {};
    const BW_LO = o.lo || 110,
      BW_HI = o.hi || 650;
    const ws = win.filter(x => x.t >= H.t0 - 120);
    if (ws.length < 6) return null;
    const ax = bwAxis(ws, bwGrip(ws)),
      sig = bwSig(ws, ax),
      fw = theThrow(bwLobes(sig), now, BW_LO);
    if (!fw) return null;
    let pk = 0,
      tp = fw.tp;
    for (const p of sig)
      if (p.t >= fw.t0 && p.t <= Math.min(fw.t1, now + BW_POST) && Math.abs(p.s) > pk) {
        pk = Math.abs(p.s);
        tp = p.t;
      }
    const at = sig.reduce((a, p) => (Math.abs(p.t - now) < Math.abs(a.t - now) ? p : a), sig[0]);
    const late = now > tp + 140 && Math.abs(at.s) < pk * 0.55; // let go after the bottom, with the arm already coming up
    const g = ws.filter(x => Math.abs(x.t - tp) < 70 && x.gx != null),
      gs = g.length
        ? bwN([g.reduce((a, x) => a + x.gx, 0), g.reduce((a, x) => a + x.gy, 0), g.reduce((a, x) => a + x.gz, 0)])
        : null;
    const d0 = gs ? (BW_IOS ? gs : gs.map(v => -v)) : [0, 1, 0];
    const down = [0, Math.abs(d0[1]) > 0.35 ? Math.sign(d0[1]) : 1, 0];
    let tw = 0;
    for (let i = 1; i < ws.length; i++) {
      const x = ws[i];
      if (x.t < now - 260 || x.t > now + BW_POST) continue;
      tw += (x.b * down[0] + x.g * down[1] + x.a * down[2]) * clamp((x.t - ws[i - 1].t) / 1000, 0, 0.1);
    }
    const twv = Math.abs(tw) < 14 ? 0 : clamp((Math.abs(tw) - 14) / 60, 0, 1) * Math.sign(tw) * (late ? 0.55 : 1); // = turned to the right
    return {
      speed: clamp((pk - BW_LO) / (BW_HI - BW_LO), 0, 1) * (late && !o.noLate ? 0.88 : 1),
      spin: -twv,
      line: 0,
      rel: 0,
      late,
      raw: Math.round(pk),
      tw: Math.round(tw),
      how: 'swing',
    };
  }
  function armNow2(H, min) {
    // the live arm angle for the TV thrower: + = back, - = forward and up. The first big run is the backswing.
    if (!MO.ok) return null;
    const ws = MO.s.filter(x => x.t >= H.t0 - 40);
    if (ws.length < 3) return 0;
    const ax = bwAxis(ws, true),
      sig = bwSig(ws, ax),
      lb = bwLobes(sig);
    lb.forEach(l => {
      l.area = 0;
      for (let i = 1; i < sig.length; i++)
        if (sig[i].t >= l.t0 && sig[i].t <= l.t1)
          l.area += Math.abs(sig[i].s) * clamp((sig[i].t - sig[i - 1].t) / 1000, 0, 0.1);
    });
    const first = lb.find(l => l.area >= (min || 25)) || lb.find(l => l.area >= 4),
      sg = first ? first.sg : 1; // a small wiggle before the swing is not the backswing
    let a = 0;
    for (let i = 1; i < sig.length; i++) a += sig[i].s * sg * clamp((sig[i].t - sig[i - 1].t) / 1000, 0, 0.1);
    return Math.round(a);
  }
  const GRIP = {
    remote:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g stroke="#2a1a33" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"><path d="M22 20C6 52 8 86 34 106" fill="none" stroke="#ffd84a" stroke-width="7"/><path d="M22 20C6 52 8 86 34 106" fill="none" stroke="#2a1a33" stroke-width="2" stroke-dasharray="0 9"/><path d="M26 96l9 11-14 2" fill="#ffd84a"/><rect x="46" y="8" width="38" height="74" rx="10" fill="#1c2540"/><rect x="51" y="16" width="28" height="52" rx="5" fill="#4fa3ff" stroke-width="2"/><path d="M53 20h12" stroke="#bfe0ff" stroke-width="4"/><path d="M80 52c14 2 18 12 16 26-2 16-14 26-30 26-14 0-22-8-24-18-1-8 2-14 8-16" fill="#f3c9a8"/><path d="M84 62c6 1 8 4 8 8M84 74c6 1 8 4 7 8M82 86c5 1 6 4 5 7" fill="none" stroke-width="3"/><path d="M48 70c-4-12 0-22 10-22 8 0 10 8 8 14l-3 10" fill="#f3c9a8"/><circle cx="62" cy="52" r="3" fill="#fff" stroke="none" opacity=".7"/></g></svg>',
    dart: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g stroke="#2a1a33" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"><path d="M30 30C46 14 74 14 92 26" fill="none" stroke="#ffd84a" stroke-width="7"/><path d="M30 30C46 14 74 14 92 26" fill="none" stroke="#2a1a33" stroke-width="2" stroke-dasharray="0 9"/><path d="M84 18l12 9-14 5" fill="#ffd84a"/><g transform="rotate(-18 60 70)"><rect x="18" y="56" width="80" height="34" rx="9" fill="#1c2540"/><rect x="26" y="61" width="62" height="24" rx="5" fill="#4fa3ff" stroke-width="2"/><path d="M30 66h12" stroke="#bfe0ff" stroke-width="4"/></g><path d="M34 98c-6-8-4-20 6-24 8-3 14 2 14 10l-2 12c-2 8-12 10-18 2z" fill="#f3c9a8"/><path d="M40 52c4-8 14-10 20-4 4 4 2 10-4 12l-12 4c-6 2-8-6-4-12z" fill="#f3c9a8"/><circle cx="74" cy="62" r="3" fill="#fff" stroke="none" opacity=".7"/></g></svg>',
  }; // how to hold the phone
  function pad(el, o) {
    let hold = null,
      used = false;
    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (used || (o.can && !o.can())) return;
      L.holdPointer(el, e.pointerId);
      if (needPerm() && !MO.ok && !MO.asked) askMotion();
      hold = { id: e.pointerId, t0: performance.now(), pts: [{ x: e.clientX, y: e.clientY, t: performance.now() }] };
      el.classList.add('dn');
      L.buzz && L.buzz(15);
      o.onHold && o.onHold(true);
      const H0 = hold;
      hold.iv = setInterval(() => {
        if (hold !== H0 && !H0.post) return clearInterval(H0.iv);
        const a = o.v2 ? armNow2(H0, o.armMin) : armNow(H0);
        if (a != null && o.onArm) o.onArm(a);
      }, 70);
    });
    el.addEventListener('pointermove', e => {
      if (hold && e.pointerId === hold.id) hold.pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    });
    const end = (e, cancel) => {
      if (!hold || e.pointerId !== hold.id) return;
      const H = hold;
      hold = null;
      el.classList.remove('dn');
      if (cancel) {
        clearInterval(H.iv);
        o.onHold && o.onHold(false);
        return;
      }
      const now = performance.now();
      if (o.v2 && MO.ok && !H.post) {
        H.post = true;
        used = true;
        el.classList.add('off');
        setTimeout(() => {
          H.post = false;
          finish(H, now);
        }, BW_POST);
        return;
      } // the arm keeps going a moment after the thumb lifts
      finish(H, now);
    };
    const finish = (H, now) => {
      clearInterval(H.iv);
      const win = MO.s.filter(x => x.t >= H.t0 - 150 && x.t <= now + (o.v2 ? BW_POST + 25 : 40));
      let t = MO.ok && win.length > 4 ? (o.v2 ? readSwing2(win, now, H, o) : readSwing(win, now, H, o)) : null;
      if (!t || (t.speed < 0.02 && t.how === 'swing'))
        t = readSwipe(H.pts, { min: o.swipeMin }) || (t && t.speed >= 0.02 ? t : null);
      if (!t) {
        used = false;
        el.classList.remove('off');
        o.onHold && o.onHold(false);
        L.toast &&
          L.toast(
            MO.ok
              ? o.v2
                ? o.hint || 'Hold with the phone up, swing back, then forward, and let go'
                : 'Swing your arm forward while you hold, then let go'
              : 'Hold and swipe up',
            2600,
          );
        return;
      }
      try {
        if (t.how === 'swing')
          (d => setTimeout(() => L.g('dbg', d), 600))(
            // throw first, swing log after
            {
              g: o.game,
              r: t,
              rel: Math.round(now - H.t0),
              s: win
                .filter(x => x.t >= H.t0 - 300)
                .slice(o.v2 ? -120 : -90)
                .map(x => [
                  Math.round(x.t - H.t0),
                  Math.round(x.a),
                  Math.round(x.b),
                  Math.round(x.g),
                  x.gx == null ? null : Math.round(x.gx * 10) / 10,
                  x.gx == null ? null : Math.round(x.gy * 10) / 10,
                  x.gx == null ? null : Math.round(x.gz * 10) / 10,
                ]),
              ua: navigator.userAgent.slice(0, 80),
            },
          );
      } catch (error) {
        report(error);
      }
      if (o.once !== false) {
        used = true;
        el.classList.add('off');
      }
      L.buzz && L.buzz([20, 30, 60]);
      o.onThrow(t, H);
    };
    el.addEventListener('pointerup', e => end(e));
    el.addEventListener('pointercancel', e => end(e, true));
    return {
      reset() {
        used = false;
        el.classList.remove('off');
      },
    };
  }

  /* 3D: three.js, textures, the players' characters */
  /* three.js, and cannon-es for the games that need things to fall and roll */
  const libs = async physics => {
    const [T, C] = await Promise.all([
      import('../c3d/vendor/three.module.min.js'),
      physics === false ? null : import('./vendor/cannon-es.js'),
    ]);
    return { T, C };
  };
  /* long building work: call the answer between pieces, and the page gets a turn every 12 ms */
  function inTurns() {
    let from = performance.now();
    return async () => {
      if (performance.now() - from < 12) return;
      await new Promise(go => setTimeout(go, 0));
      from = performance.now();
    };
  }
  function canvasTex(T, w, h, draw, rep) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    if (rep) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
    }
    return t;
  }
  function svgTex(T, svg) {
    return new Promise(res => {
      try {
        const vb = ((svg.match(/viewBox="([^"]+)"/) || [])[1] || '0 0 200 300').split(/[\s,]+/).map(Number),
          w = vb[2],
          h = vb[3],
          sc = 640 / h;
        const s2 = svg.replace('<svg ', `<svg width="${Math.round(w * sc)}" height="640" `),
          img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = Math.round(w * sc);
          c.height = 640;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          const t = new T.CanvasTexture(c);
          t.colorSpace = T.SRGBColorSpace;
          res({ t, ar: w / h, c });
        };
        img.onerror = () => res(null);
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s2);
      } catch (_) {
        res(null);
      }
    });
  }
  /* figs(W): W needs { T, scene }. Returns setFig(s, mood, {h, ghost}) -> sprite (feet at its position), hideAll(except) */
  function figs(W) {
    const tex = new Map(),
      spr = {};
    const figTex = (s, mood) => {
      const svg = (() => {
        try {
          return CH.full(s, mood);
        } catch (_) {
          return '';
        }
      })();
      if (!svg) return Promise.resolve(null);
      const key = svg.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_');
      let pr = tex.get(key);
      if (!pr) {
        pr = svgTex(W.T, svg);
        tex.set(key, pr);
      }
      return pr;
    };
    const sprite = s => {
      let sp = spr[s];
      if (sp) return sp;
      const m = new W.T.SpriteMaterial({ transparent: true, depthWrite: false });
      sp = new W.T.Sprite(m);
      sp.center.set(0.5, 0);
      sp.visible = false;
      sp.renderOrder = 2;
      W.scene.add(sp);
      spr[s] = sp;
      return sp;
    };
    const ghostOf = r => {
      if (r.g) return r.g;
      const c = document.createElement('canvas');
      c.width = r.c.width;
      c.height = r.c.height;
      const x = c.getContext('2d');
      x.drawImage(r.c, 0, 0);
      x.globalCompositeOperation = 'source-in';
      const gr = x.createLinearGradient(0, 0, 0, c.height);
      gr.addColorStop(0, '#5b6a96');
      gr.addColorStop(1, '#2c355a');
      x.fillStyle = gr;
      x.fillRect(0, 0, c.width, c.height);
      const t = new W.T.CanvasTexture(c);
      t.colorSpace = W.T.SRGBColorSpace;
      r.g = t;
      return t;
    };
    function setFig(s, mood, opt) {
      const ghost = !!(opt && opt.ghost),
        sp = sprite(s),
        want = s + mood + (ghost ? 'g' : '');
      sp.userData.want = want;
      figTex(s, mood).then(r => {
        if (!r || sp.userData.want !== want) return;
        sp.material.map = ghost ? ghostOf(r) : r.t;
        sp.material.needsUpdate = true;
        const h = (opt && opt.h) || 1.25;
        sp.scale.set(h * r.ar, h, 1);
        sp.visible = true;
      });
      sp.material.opacity = ghost ? 0.72 : 1;
      sp.material.depthTest = !ghost;
      return sp;
    }
    return {
      setFig,
      sprite,
      spr,
      hideAll(keep) {
        Object.keys(spr).forEach(s => {
          if (!keep || !keep.includes(s)) spr[s].visible = false;
        });
      },
    };
  }
  const paint = (el, h) => {
    const hk = h.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_');
    if (el.__hk === hk && el.firstChild) return false;
    el.__hk = hk;
    return L.paint(el, h);
  };
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';

  /*
   * how the phone turned between two samples, however it is held: yaw = left (+) or right (-) about
   * gravity, pitch = the top up (+) or down (-). deg/s
   */
  function turner() {
    let u = null;
    return x => {
      if (x.gx != null) {
        const v = nrm(BW_IOS ? [-x.gx, -x.gy, -x.gz] : [x.gx, x.gy, x.gz]);
        if (v) u = u ? nrm(u.map((q, i) => q + (v[i] - q) * 0.15)) || v : v;
      }
      const q = u || [0, 0, 1],
        w = [x.b, x.g, x.a],
        r = nrm([1 - q[0] * q[0], -q[0] * q[1], -q[0] * q[2]]) || [1, 0, 0];
      return { yaw: dot(w, q), pitch: dot(w, r) };
    };
  }
  /*
   * Shared effects for the 3D sports. ribbon(T, scene, o) is a tapering streak behind a ball: call
   * push(x, y, z, cam) every frame while it flies and clear() when it stops. ref: nearer to the
   * camera than this it gets thinner. fireworks(T, scene) sends
   * up bursts: go(list of {x, y, z, at, col, size}), then tick(dt) every frame.
   */
  function ribbon(T, scene, o) {
    const n = (o && o.points) || 26,
      width = (o && o.width) || 0.12,
      ref = o && o.ref,
      pos = new Float32Array(n * 6),
      col = new Float32Array(n * 8),
      idx = [],
      hist = [],
      c = new T.Color((o && o.color) || '#ffffff');
    for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('color', new T.BufferAttribute(col, 4));
    g.setIndex(idx);
    const m = new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        toneMapped: false,
      }),
    );
    m.frustumCulled = false;
    m.visible = false;
    m.renderOrder = 3;
    scene.add(m);
    const dir = new T.Vector3(),
      eye = new T.Vector3(),
      side = new T.Vector3();
    return {
      mesh: m,
      color: v => c.set(v),
      push(x, y, z, cam, scale) {
        hist.unshift([x, y, z]);
        if (hist.length > n) hist.length = n;
        m.visible = hist.length > 2;
        for (let i = 0; i < n; i++) {
          const a = hist[Math.min(i, hist.length - 1)],
            b = hist[Math.min(i + 1, hist.length - 1)],
            k = 1 - i / (n - 1);
          if (a !== b) dir.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
          eye.set(cam.position.x - a[0], cam.position.y - a[1], cam.position.z - a[2]);
          side.crossVectors(dir, eye);
          const l = side.length() || 1,
            far = ref
              ? Math.min(1, eye.length() / ref)
              : 1 /* seen from behind it would open up like a road: keep it slim */,
            w = (width * (scale || 1) * k * far * far) / l;
          for (let s = 0; s < 2; s++) {
            const q = (i * 2 + s) * 3,
              e = s ? -w : w;
            pos[q] = a[0] + side.x * e;
            pos[q + 1] = a[1] + side.y * e;
            pos[q + 2] = a[2] + side.z * e;
            const h = (i * 2 + s) * 4,
              white = Math.max(0, k * 2 - 1);
            col[h] = c.r + (1 - c.r) * white;
            col[h + 1] = c.g + (1 - c.g) * white;
            col[h + 2] = c.b + (1 - c.b) * white;
            col[h + 3] = 0.85 * k;
          }
        }
        g.attributes.position.needsUpdate = true;
        g.attributes.color.needsUpdate = true;
      },
      clear() {
        hist.length = 0;
        m.visible = false;
      },
    };
  }
  const FIREWORK_COLORS = ['#ff5fa2', '#ffd447', '#5ad1ff', '#8be86b', '#c08bff', '#ffffff'];
  function fireworks(T, scene) {
    const live = [],
      N = 110;
    let dot = null;
    return {
      go(list) {
        if (!dot)
          dot = canvasTex(T, 64, 64, x => {
            const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
            g.addColorStop(0, 'rgba(255,255,255,1)');
            g.addColorStop(0.35, 'rgba(255,255,255,.95)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = g;
            x.fillRect(0, 0, 64, 64);
          });
        list.forEach((b, i) =>
          live.push({ ...b, col: b.col || FIREWORK_COLORS[i % FIREWORK_COLORS.length], t: -(b.at || 0) }),
        );
      },
      tick(dt) {
        for (let i = live.length - 1; i >= 0; i--) {
          const b = live[i];
          b.t += dt;
          if (b.t < 0) continue;
          if (!b.m) {
            const p = new Float32Array(N * 3);
            b.v = [];
            for (let j = 0; j < N; j++) {
              const u = Math.random() * 2 - 1,
                a = Math.random() * Math.PI * 2,
                r = Math.sqrt(1 - u * u),
                s = 0.75 + Math.random() * 0.25;
              b.v.push([r * Math.cos(a) * s, u * s, r * Math.sin(a) * s]);
            }
            const g = new T.BufferGeometry();
            g.setAttribute('position', new T.BufferAttribute(p, 3));
            b.m = new T.Points(
              g,
              new T.PointsMaterial({
                map: dot,
                color: b.col,
                size: (b.size || 6) * 0.16,
                transparent: true,
                depthWrite: false,
                toneMapped: false,
                fog: false,
              }),
            );
            b.m.frustumCulled = false;
            b.m.position.set(b.x, b.y, b.z);
            scene.add(b.m);
          }
          const k = b.t / 1.5;
          if (k >= 1) {
            scene.remove(b.m);
            b.m.geometry.dispose();
            b.m.material.dispose();
            live.splice(i, 1);
            continue;
          }
          const R = (b.size || 6) * (1 - Math.pow(1 - k, 3)),
            fall = (b.size || 6) * 0.35 * k * k,
            p = b.m.geometry.attributes.position;
          for (let j = 0; j < N; j++) p.setXYZ(j, b.v[j][0] * R, b.v[j][1] * R - fall, b.v[j][2] * R);
          p.needsUpdate = true;
          b.m.material.opacity = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
        }
      },
    };
  }
  window.SwingKit = {
    ribbon,
    fireworks,
    turner,
    fromRest,
    MO,
    needPerm,
    askMotion,
    readSwing,
    readSwipe,
    armNow,
    readSwing2,
    AFTER: BW_POST,
    armNow2,
    GRIP,
    motionRow,
    pad,
    on: f => subs.add(f),
    off: f => subs.delete(f),
    libs,
    canvasTex,
    inTurns,
    svgTex,
    figs,
    paint,
    colOf,
    clamp,
  };
})();
