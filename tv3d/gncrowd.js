/* Made by tools/one-phone-screens.js from public/games/gncrowd.js. Do not edit here. */
/*
 * crowd reaction after a throw (Darts, Archery, Cornhole): a small framed picture, bottom left, with
 * the thrower and the other players' own 3D characters in front of a stand of fans who jump, clap or
 * slump. CrowdReactions.cue(W, 'win'|'clap'|'sad', thrower, players, ms) starts it; CrowdReactions.frame(W, now) draws it
 * after the game's own picture.
 */
(() => {
  if (window.CrowdReactions) return;
  const L = () => window.L;
  const css = document.createElement('style');
  css.textContent = `
      .gncr {
        position: absolute;
        left: 2.2%;
        bottom: 4%;
        width: 27%;
        height: 34%;
        border: 5px solid #fff;
        border-radius: 16px;
        box-sizing: border-box;
        box-shadow: 0 6px 18px rgba(60, 20, 50, 0.28);
        pointer-events: none;
        z-index: 4;
        display: none;
      }
      html.gncr-on #rxpop {
        transform: translateX(-300vw) !important;
      }
      html.gncr-on .chreact {
        transform: translateX(-300vw) !important;
        animation: none !important;
      }
      @media (orientation: landscape) {
        html.gncr-on .dtpop,
        html.gncr-on .arpop {
          left: 63% !important;
        }
      }
      @media (orientation: portrait) {
        html.gncr-on .dtpop,
        html.gncr-on .arpop {
          top: 68% !important;
        }
      }
    `;
  document.head.appendChild(css);
  let offT = 0;
  const LOOK = { win: ['celebrate', 'win', 'cheer'], clap: ['cheer', 'cheer', 'clap'], sad: ['sad', 'sad', 'sad'] };
  function make(W) {
    const T = W.T,
      s = new T.Scene(),
      c = document.createElement('canvas');
    c.width = 4;
    c.height = 128;
    const x = c.getContext('2d'),
      g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#ff9fd0');
    g.addColorStop(1, '#ffe3f1');
    x.fillStyle = g;
    x.fillRect(0, 0, 4, 128);
    const bg = new T.CanvasTexture(c);
    bg.colorSpace = T.SRGBColorSpace;
    s.background = bg;
    s.add(new T.HemisphereLight('#ffffff', '#c98aa8', 1.9));
    const d = new T.DirectionalLight('#fff4e2', 1.7);
    d.position.set(1.5, 4, 5);
    s.add(d);
    const step = new T.MeshLambertMaterial({ color: '#d9669f' });
    for (let r = 0; r < 4; r++) {
      const m = new T.Mesh(new T.BoxGeometry(9, 0.42, 0.7), step);
      m.position.set(0, 0.12 + r * 0.42, -1.0 - r * 0.66);
      s.add(m);
    }
    const floor = new T.Mesh(new T.PlaneGeometry(12, 5), new T.MeshLambertMaterial({ color: '#f7b6d5' }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = 1.6;
    s.add(floor);
    const spots = [];
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 9; i++)
        spots.push([
          (i - 4) * 0.62 + (r % 2 ? 0.31 : 0) + Math.sin(i * 7 + r * 3) * 0.06,
          0.66 + r * 0.42,
          -1.0 - r * 0.66,
          Math.abs(Math.sin(i * 12.9 + r * 78.2)),
        ]);
    const fans =
        window.SceneryPainter && SceneryPainter.fans ? SceneryPainter.fans(T, s, spots.length, { seed: 41 }) : null,
      cam = new T.PerspectiveCamera(30, 1.4, 0.1, 30);
    cam.position.set(0, 1.35, 5.1);
    cam.lookAt(0, 0.98, 0);
    const el = document.createElement('div');
    el.className = 'gncr';
    (W.cv.parentElement || document.body).appendChild(el);
    return (W.crowd = {
      T,
      R: W.R,
      scene: s,
      cam,
      alive: () => !!W.cv.isConnected,
      spots,
      fans,
      el,
      M: new T.Matrix4(),
      E: new T.Euler(),
      Q: new T.Quaternion(),
      P: new T.Vector3(),
      S: new T.Vector3(),
    });
  }
  /* a soft crowd: filtered noise that swells and fades, no clip and no voices */
  function hush(mood) {
    try {
      const l = L(),
        a = l && l.ac && l.ac();
      if (!a || l.muted) return;
      const t = a.currentTime,
        n = Math.floor(a.sampleRate * 1.3),
        b = a.createBuffer(1, n, a.sampleRate),
        ch = b.getChannelData(0);
      for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(),
        f = a.createBiquadFilter(),
        lp = a.createBiquadFilter(),
        g = a.createGain(),
        v = mood === 'win' ? 0.075 : mood === 'clap' ? 0.045 : 0.035;
      s.buffer = b;
      f.type = 'bandpass';
      f.Q.value = 0.8;
      lp.type = 'lowpass';
      lp.frequency.value = 1300;
      const f0 = mood === 'sad' ? 520 : 560,
        f1 = mood === 'sad' ? 300 : 900;
      f.frequency.setValueAtTime(f0, t);
      f.frequency.linearRampToValueAtTime(f1, t + 0.6);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.22);
      g.gain.setTargetAtTime(0, t + 0.55, 0.22);
      s.connect(f).connect(lp).connect(g).connect(a.destination);
      s.start(t);
    } catch (error) {
      report(error);
    }
  }
  function cue(W, mood, who, all, ms) {
    if (!W || !W.R || !W.cv) return;
    const C = W.crowd || make(W);
    if (!C.ready) return; // an empty frame is worse than none, the next throw has the crowd
    C.mood = LOOK[mood] ? mood : 'clap';
    C.t0 = performance.now() + 160;
    C.t1 = C.t0 + (ms || 1500);
    C.said = false;
    C.who = who;
    const line = [who, ...(all || []).filter(s => s !== who)].filter(Boolean).slice(0, 5),
      n9 = line.length,
      X = n9 === 2 ? [-0.48, 0.48] : n9 === 4 ? [-0.42, 0.46, -1.3, 1.3] : [0, -0.92, 0.92, -1.62, 1.62];
    C.front = line.length;
    if (window.GamePlayers3d && GamePlayers3d.ready !== false) {
      GamePlayers3d.hideAll(C);
      line.forEach((s, i) => {
        attempt(() => {
          const m = LOOK[C.mood],
            g = GamePlayers3d.fig(C, s, i ? m[2] : m[1], { h: i ? 1.42 : 1.55, yaw: -X[i] * 0.16, lite: true });
          if (g) g.position.set(X[i], 0, i ? (i > 2 ? 0.1 : 0.35) : 0.75);
        });
      });
    }
    clearTimeout(offT);
    document.documentElement.classList.add('gncr-on');
  }
  function stop(W) {
    const C = W && W.crowd;
    if (!C || !C.t1) return;
    C.t1 = 0;
    C.el.style.display = 'none';
    if (window.GamePlayers3d) GamePlayers3d.hideAll(C);
    clearTimeout(offT);
    offT = setTimeout(() => document.documentElement.classList.remove('gncr-on'), 2600); // the old single pop-up stays away until it has finished
  }
  /* get the stand and the players' figures ready between throws, one at a time, so nothing stops when a throw lands */
  function warm(W, now) {
    const p = L() && L().state && L().state.pub;
    if (!p || !p.P || p.phase === 'fly' || p.phase === 'show' || p.phase === 'end') return;
    if (now < (W.crWt || 0)) return;
    W.crWt = now + 220;
    const C = W.crowd || make(W),
      G = window.GamePlayers3d,
      all = p.P.slice(0, 5);
    if (G && G.ready) {
      const s = all.find(q => !(C.figures3D && C.figures3D[q]));
      if (s) {
        try {
          const g = G.fig(C, s, 'cheer', { h: 1.42, lite: true });
          if (g) g.visible = false;
        } catch (e) {
          W.crW = 1;
        }
        return;
      }
    } else if (G && (W.crN = (W.crN || 0) + 1) < 60) return;
    const m = C.figures3D || {};
    if (Object.values(m).some(r => r.p.busy)) return; // hair and clothes are still loading
    W.crW = 1;
    for (const s in m) m[s].wrap.visible = true;
    const characters = G && G.G,
      done = () => (C.ready = true);
    if (characters && characters.madeReady) characters.madeReady(W.R, C.scene, C.cam).then(done, done);
    else {
      attempt(() => W.R.compile(C.scene, C.cam));
      done();
    }
    for (const s in m) m[s].wrap.visible = false;
  }
  function frame(W, now) {
    if (W && !W.crW && !(W.crowd && W.crowd.t1)) warm(W, now);
    const C = W && W.crowd;
    if (!C || !C.t1) return;
    if (now > C.t1) return stop(W);
    if (now < C.t0) return;
    if (!C.said) {
      C.said = true;
      C.el.style.display = 'block';
      hush(C.mood);
    }
    const ease = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3),
      k = Math.min(ease((now - C.t0) / 260), ease((C.t1 - now) / 200));
    const W0 = W.cv.offsetWidth || 1,
      H0 = W.cv.offsetHeight || 1,
      r = W.cv.getBoundingClientRect(),
      z = r.width / W0,
      tall = H0 > W0,
      w = W0 * (tall ? 0.46 : 0.27),
      h = tall ? w * 0.8 : H0 * 0.34,
      x = tall ? W0 * 0.978 - w : W0 * 0.022,
      y = H0 * 0.04 - (1 - k) * (h + H0 * 0.06);
    Object.assign(C.el.style, { width: w + 'px', height: h + 'px', left: x + 'px', bottom: y + 'px' });
    const t = (now - C.t0) / 1000,
      F = C.fans;
    if (F) {
      C.spots.forEach(([X, Y, Z, p], i) => {
        const j =
            C.mood === 'win'
              ? Math.abs(Math.sin(t * 7 + p * 6)) * 0.2
              : C.mood === 'clap'
                ? Math.abs(Math.sin(t * 6 + p * 6)) * 0.07
                : -Math.min(1, t * 2.4) * 0.09,
          tl = C.mood === 'sad' ? Math.min(1, t * 2.4) * 0.3 : 0,
          sw = Math.sin(t * 5 + p * 6) * (C.mood === 'sad' ? 0.02 : 0.09);
        C.E.set(tl, 0, sw);
        C.Q.setFromEuler(C.E);
        C.P.set(X, Y + j, Z);
        C.S.setScalar(0.38 + p * 0.05);
        C.M.compose(C.P, C.Q, C.S);
        F.body.setMatrixAt(i, C.M);
      });
      F.body.instanceMatrix.needsUpdate = true;
    }
    const R = W.R,
      b = 3,
      px = (x + b) * z,
      py = (y + b) * z,
      pw = (w - 2 * b) * z,
      ph = (h - 2 * b) * z;
    if (py + ph < 2) return;
    const asp = pw / ph;
    if (Math.abs(C.cam.aspect - asp) > 0.01) {
      C.cam.aspect = asp;
      C.cam.updateProjectionMatrix();
    }
    const fw = r.width,
      fh = r.height,
      au = R.shadowMap.autoUpdate,
      ac = R.autoClear;
    R.shadowMap.autoUpdate = false;
    R.autoClear = true;
    R.setScissorTest(true);
    R.setScissor(px, py, pw, ph);
    R.setViewport(px, py, pw, ph);
    try {
      R.render(C.scene, C.cam);
    } finally {
      R.setScissorTest(false);
      R.setViewport(0, 0, fw, fh);
      R.autoClear = ac;
      R.shadowMap.autoUpdate = au;
    }
  }
  window.CrowdReactions = { cue, frame, stop };
})();
