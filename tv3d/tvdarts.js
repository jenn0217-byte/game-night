/* Made by tools/one-phone-screens.js from public/games/tvdarts.js. Do not edit here. */
if (
  typeof document !== 'undefined' &&
  document.documentElement.classList.contains('tv') &&
  !window.GNB &&
  !window.__gnbL
) {
  window.__gnbL = 1;
  const s = document.createElement('script');
  s.src = './gnbatch.js?v=1';
  document.head.appendChild(s);
}
/*
 * detailed pub cabinet. TV: a pub wall with a real-size board (three.js), seen from the oche; your
 * character stands at the side, the reticle shows where you are aiming, the dart flies from your hand
 * and sticks. Phones: drag on the little board to aim, then hold the button and flick the phone
 * forward like a dart (swipe up if there is no motion). Not too hard, not too soft: a weak flick
 * drops low, a hard one flies high. Uses the swing kit. The server decides the score.
 */
(function () {
  const { esc } = L,
    K = window.SWK;
  if (!K) return;
  const { paint, clamp, colOf } = K;
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const BR = { bull: 6.35, obull: 15.9, t0: 99, t1: 107, d0: 162, d1: 170, num: 196, edge: 225 },
    MM = 0.001,
    BY = 1.73,
    OCHE = 2.37;
  const RING = {
    bull: 'BULLSEYE!',
    obull: 'Outer bull',
    treble: 'TREBLE',
    double: 'DOUBLE',
    single: '',
    out: 'Missed the board',
  };
  const say = d =>
    !d
      ? ''
      : d.bust
        ? 'BUST!'
        : d.ring === 'bull'
          ? 'BULLSEYE!'
          : d.ring === 'obull'
            ? 'BULL 25'
            : d.ring === 'out'
              ? 'Off the board'
              : d.ring === 'treble'
                ? `TREBLE ${d.n}`
                : d.ring === 'double'
                  ? `DOUBLE ${d.n}`
                  : String(d.v);

  if (!document.getElementById('dt-css')) {
    const st = document.createElement('style');
    st.id = 'dt-css';
    st.textContent = `
.dttv{position:absolute;inset:0;background:#10231b;overflow:hidden;font-family:inherit}
.dttv canvas.dtcv{position:absolute;inset:0;width:100%;height:100%;display:block}
.dthud{position:absolute;inset:0;pointer-events:none}
.dtload{position:absolute;inset:0;display:grid;place-items:center;font-size:44px;font-weight:900;color:#fff}
.dtban{position:absolute;left:0;top:40px;display:flex;align-items:center;gap:18px;padding:12px 70px 12px 36px;background:linear-gradient(#24563f,#123222);color:#fff;clip-path:polygon(0 0,100% 0,calc(100% - 40px) 100%,0 100%);box-shadow:0 6px 0 rgba(0,0,0,.25);animation:dtin .35s both}
.dtban .av{width:70px;height:70px;flex:none;overflow:hidden;display:grid}.dtban .av>*{width:100%!important;height:100%!important}.dtban b{font-size:44px;font-weight:900}.dtban span{font-size:24px;font-weight:700;opacity:.88;display:block}
.dtdarts{display:flex;gap:10px;margin-left:10px}.dtdarts i{width:16px;height:58px;border-radius:8px;background:linear-gradient(var(--pc),#fff 70%,#888);opacity:1}.dtdarts i.used{opacity:.18}
.dtboard{position:absolute;right:28px;top:30px;min-width:330px;background:rgba(255,250,238,.95);border-radius:22px;padding:12px 16px;color:#1d2a22;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.dtboard h3{margin:0 0 6px;font-size:20px;letter-spacing:.12em;text-transform:uppercase;color:#2d6b4c}
.dtboard div{display:flex;align-items:center;gap:10px;padding:5px 8px;border-radius:12px;font-size:26px;font-weight:900}.dtboard div.cur{background:color-mix(in srgb,var(--pc) 25%,transparent)}
.dtboard .av{width:42px!important;height:42px!important;flex:none;overflow:hidden;display:grid}.dtboard .av>*{width:100%!important;height:100%!important}.dtboard div b{margin-left:auto;font-size:32px}
.dtfig{position:absolute;left:30px;bottom:0;width:330px;height:470px;display:flex;align-items:flex-end;justify-content:center;filter:drop-shadow(0 14px 14px rgba(0,0,0,.4))}.dtfig .fig{width:100%;height:100%}
.dtprompt{position:absolute;left:50%;bottom:40px;transform:translateX(-50%);display:flex;align-items:center;gap:18px;padding:14px 36px 14px 18px;border-radius:999px;background:rgba(255,255,255,.95);color:#1d2a22;font-size:30px;font-weight:900;box-shadow:0 8px 0 rgba(0,0,0,.25);white-space:nowrap}
.dtprompt .ph{width:50px;height:76px;border-radius:12px;background:#1d2a22;position:relative;flex:none}.dtprompt .ph:after{content:"";position:absolute;inset:8px 6px 16px;border-radius:5px;background:#5fd38d}
.dtprompt.go{background:#FFC1DA}.dtprompt.go .ph{animation:dtflick .6s ease-in-out infinite;transform-origin:50% 100%}
.dtpop{position:absolute;left:50%;top:84%;transform:translate(-50%,-50%);font-size:150px;font-weight:900;color:#FFC1DA;-webkit-text-stroke:9px #1d2a22;paint-order:stroke fill;text-shadow:0 10px 0 rgba(0,0,0,.35);white-space:nowrap;animation:dtpop .5s cubic-bezier(.2,1.6,.4,1) both}
.dtpop.small{font-size:110px;color:#fff}.dtpop.bull{color:#ff4f5e}.dtpop.bust{color:#9aa7b8}
.dttally{position:absolute;left:50%;bottom:36px;transform:translateX(-50%);display:flex;gap:14px;align-items:stretch;background:rgba(255,250,238,.96);border-radius:24px;padding:14px 18px;color:#1d2a22;box-shadow:0 12px 30px rgba(0,0,0,.4);animation:dtup .4s both}
.dttally span{min-width:130px;text-align:center;border-radius:14px;background:#e9e2cf;padding:8px 10px;font-size:34px;font-weight:900}.dttally span small{display:block;font-size:16px;opacity:.7}
.dttally b{min-width:150px;display:grid;place-items:center;border-radius:14px;background:#1d2a22;color:#fff;font-size:46px;font-weight:900}
.dtsetup{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:14px;padding:36px 70px;border-radius:40px;background:rgba(255,250,238,.95);color:#1d2a22;box-shadow:0 18px 60px rgba(0,0,0,.45);animation:dtup2 .45s both}
.dtsetup h1{font-size:96px;margin:0;font-weight:900;color:#d2343f;-webkit-text-stroke:3px #fff}.dtsetup p{font-size:30px;font-weight:700;margin:0;text-align:center}
.dtsetup .ppl{display:flex;gap:16px}.dtsetup .ppl .fig{width:110px;height:150px}.dtsetup .ppl div{text-align:center;font-weight:900;font-size:22px}
@keyframes dtin{from{transform:translateX(-110%)}}@keyframes dtup{from{transform:translate(-50%,60px);opacity:0}}@keyframes dtup2{from{transform:translate(-50%,-40%);opacity:0}}
@keyframes dtpop{from{transform:translate(-50%,-50%) scale(.3);opacity:0}}@keyframes dtflick{0%,100%{transform:rotate(25deg)}50%{transform:rotate(-30deg)}}

.dtc{flex:1;display:flex;flex-direction:column;gap:10px;min-height:0;user-select:none;-webkit-user-select:none}
.dthd{display:flex;justify-content:space-between;align-items:baseline}.dthd b{font-size:24px;font-weight:900}.dthd span{font-size:15px;font-weight:800;opacity:.7}
.dtaim{position:relative;flex:1;min-height:170px;border-radius:20px;overflow:hidden;background:#123222;touch-action:none}.dtaim canvas{position:absolute;inset:0;width:100%;height:100%}
.dtaim small{position:absolute;left:12px;bottom:10px;width:56px;line-height:1.2;text-align:left;color:#fff;font-size:13px;font-weight:800;opacity:.8;pointer-events:none}
.dtc .skpad{--sk1:#2bb673;--sk2:#17824e;--sk3:#0d5a35}
.dtres{width:150px;margin:0 auto 6px}.dtmodes{display:flex;flex-direction:column;gap:8px}.dtmodes .btn{display:block;text-align:left;font-size:20px;height:auto!important;border-radius:24px!important;padding:12px 22px!important}.dtmodes .btn small{display:block;font-size:14px!important;line-height:1.25;opacity:.9;font-weight:700;margin-top:3px}:root:root:root .dtmodes .btn:not(.ghost) small{color:#fff!important;-webkit-text-fill-color:#fff!important}
.dtchips{display:flex;gap:10px;justify-content:center;margin:6px 0}.dtchips i{min-width:58px;height:40px;padding:0 10px;box-sizing:border-box;display:grid;place-items:center;border-radius:14px;border:2px dashed #f3a6c8;font-style:normal;font-weight:900;font-size:22px;color:#1d2230}.dtchips i.on{background:#fff;border:2px solid #ef4f98}
.dtlist{display:flex;flex-direction:column;gap:6px;width:100%;max-width:340px;margin-top:8px}.dtlist div{display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px}.dtlist div b{margin-left:auto}.dtlist .av{width:30px;height:30px}
`;
    document.head.appendChild(st);
  }

  /* the board, drawn once */
  function boardCanvas(n) {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d'),
      k = n / 2 / BR.edge,
      C = n / 2;
    x.translate(C, C);
    x.fillStyle = '#141414';
    x.beginPath();
    x.arc(0, 0, BR.edge * k, 0, 7);
    x.fill();
    const seg = (r0, r1, i, col) => {
      const a0 = ((-90 - 9 + i * 18) * Math.PI) / 180,
        a1 = a0 + (18 * Math.PI) / 180;
      x.fillStyle = col;
      x.beginPath();
      x.arc(0, 0, r1 * k, a0, a1);
      x.arc(0, 0, r0 * k, a1, a0, true);
      x.closePath();
      x.fill();
    };
    for (let i = 0; i < 20; i++) {
      const dark = i % 2 === 0,
        single = dark ? '#1b1b1b' : '#efe3c4',
        ring = dark ? '#d2343f' : '#1f8a4c';
      seg(BR.obull, BR.t0, i, single);
      seg(BR.t0, BR.t1, i, ring);
      seg(BR.t1, BR.d0, i, single);
      seg(BR.d0, BR.d1, i, ring);
    }
    x.fillStyle = '#1f8a4c';
    x.beginPath();
    x.arc(0, 0, BR.obull * k, 0, 7);
    x.fill();
    x.fillStyle = '#d2343f';
    x.beginPath();
    x.arc(0, 0, BR.bull * k, 0, 7);
    x.fill();
    x.strokeStyle = 'rgba(210,210,215,.85)';
    x.lineWidth = Math.max(1, n / 700);
    for (const r of [BR.bull, BR.obull, BR.t0, BR.t1, BR.d0, BR.d1]) {
      x.beginPath();
      x.arc(0, 0, r * k, 0, 7);
      x.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const a = ((-90 - 9 + i * 18) * Math.PI) / 180;
      x.beginPath();
      x.moveTo(Math.cos(a) * BR.obull * k, Math.sin(a) * BR.obull * k);
      x.lineTo(Math.cos(a) * BR.d1 * k, Math.sin(a) * BR.d1 * k);
      x.stroke();
    }
    x.fillStyle = '#f4f1ea';
    x.font = `900 ${Math.round(n * 0.055)}px Fredoka, ui-rounded, system-ui, sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    ORDER.forEach((v, i) => {
      const a = ((-90 + i * 18) * Math.PI) / 180;
      x.fillText(String(v), Math.cos(a) * BR.num * k, Math.sin(a) * BR.num * k); /* upright, like a real board */
    });
    x.strokeStyle = '#8c8c92';
    x.lineWidth = n / 120;
    x.beginPath();
    x.arc(0, 0, (BR.edge - 3) * k, 0, 7);
    x.stroke();
    return c;
  }

  /* what a spot on the board is worth, the same sums as the server */
  function spotAt(x, y) {
    const r = Math.hypot(x, y);
    if (r <= BR.bull) return { ring: 'bull', n: 25, v: 50 };
    if (r <= BR.obull) return { ring: 'obull', n: 25, v: 25 };
    if (r > BR.d1) return { ring: 'out', n: 0, v: 0 };
    const n = ORDER[wedgeAt(x, y)];
    if (r >= BR.d0) return { ring: 'double', n, v: n * 2 };
    if (r >= BR.t0 && r <= BR.t1) return { ring: 'treble', n, v: n * 3 };
    return { ring: 'single', n, v: n };
  }
  const wedgeAt = (x, y) => Math.round((Math.atan2(x, y) * 10) / Math.PI + 20) % 20;
  const spotName = d =>
    d.ring === 'bull'
      ? 'Bullseye'
      : d.ring === 'obull'
        ? 'Outer bull'
        : d.ring === 'treble'
          ? `Treble ${d.n}`
          : d.ring === 'double'
            ? `Double ${d.n}`
            : d.ring === 'out'
              ? 'Off the board'
              : String(d.n);
  const throwChips = darts =>
    `<div class="dtchips">${[0, 1, 2]
      .map(i => {
        const d = darts[i];
        return d ? `<i class="on">${d.bust ? 'Bust' : d.v}</i>` : '<i></i>';
      })
      .join('')}</div>`;
  const turnTotal = darts => darts.reduce((sum, d) => sum + (d.bust ? 0 : d.v), 0);

  /* the two chalkboards on the cabinet doors */
  const CHALK = 'rgba(245,245,235,.92)',
    FAINT = 'rgba(245,245,235,.5)';
  function wipe(x, w, h) {
    x.fillStyle = '#273430';
    x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 0; i < 40; i++) x.fillRect((i * 67) % w, (i * 113) % h, 40, 3);
    x.strokeStyle = '#6b4a2a';
    x.lineWidth = 14;
    x.strokeRect(0, 0, w, h);
  }
  function chalkText(x, text, y, size, color = CHALK) {
    x.fillStyle = color;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = `900 ${size}px "Fredoka", ui-rounded, system-ui`;
    x.fillText(text, 128, y, 216);
  }
  function chalkLine(x, y) {
    x.strokeStyle = CHALK;
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(26, y);
    x.lineTo(230, y);
    x.stroke();
  }
  function drawTurn(x, p, aimed) {
    chalkText(x, 'This turn', 92, 40);
    chalkLine(x, 122);
    for (let i = 0; i < 3; i++) {
      const d = p.darts[i],
        y = 172 + i * 78;
      if (d) {
        chalkText(x, d.bust ? 'Bust' : d.ring === 'out' ? 'Miss' : String(d.v), y, 58);
        if (d.ring === 'treble' || d.ring === 'double') chalkText(x, spotName(d), y + 36, 22, FAINT);
      } else if (i === p.darts.length && aimed) chalkText(x, aimed, y, 32, FAINT);
      else chalkText(x, '·', y, 58, FAINT);
    }
    chalkLine(x, 398);
    chalkText(x, p.bust ? 'Bust' : String(turnTotal(p.darts)), 446, 72);
  }
  function drawMatch(x, p, S) {
    const me = p.P[p.cur],
      name = s => (S.names || {})[s] || s;
    chalkText(x, 'Round', 92, 40);
    chalkText(x, `${Math.min(p.round + 1, p.rounds)} of ${p.rounds}`, 140, 44);
    chalkLine(x, 176);
    if (p.mode === '301') {
      const left = p.left[me],
        finish = left > 0 && left <= 60 ? finishWith(left) : '';
      chalkText(x, 'To go', 222, 36, FAINT);
      chalkText(x, String(left), 290, 96);
      if (finish) {
        chalkText(x, 'Win with', 372, 34, FAINT);
        chalkText(x, finish, 416, 42);
      }
      return;
    }
    const others = p.P.filter(s => s !== me);
    const rival = others.sort((a, b) => p.scores[b] - p.scores[a])[0];
    if (!rival) return;
    const gap = p.scores[me] - p.scores[rival];
    if (!gap) {
      chalkText(x, 'All square', 270, 44);
      return;
    }
    chalkText(x, gap > 0 ? 'Ahead by' : 'Behind by', 222, 36, FAINT);
    chalkText(x, String(Math.abs(gap)), 290, 96);
    chalkText(x, name(rival), 372, 42);
    chalkText(x, gap > 0 ? 'is next' : 'leads', 416, 34, FAINT);
  }
  /* one dart that ends a game of 301 */
  const finishWith = left =>
    left <= 20
      ? String(left)
      : left === 25
        ? 'Outer bull'
        : left === 50
          ? 'Bullseye'
          : left <= 40 && left % 2 === 0
            ? `Double ${left / 2}`
            : left % 3 === 0
              ? `Treble ${left / 3}`
              : '';
  function chalkUp(S) {
    if (!W || !W.chalk.turn) return;
    if (W.fly && !W.fly.hit) return; // nobody writes a score before the dart lands
    const p = S.pub,
      aimed = p.phase === 'aim' ? spotName(spotAt(W.aim.x * 200, W.aim.y * 200)) : '',
      key = [p.k, p.cur, p.round, p.mode, p.bust, p.darts.length, aimed].join();
    if (W.chalkKey === key) return;
    W.chalkKey = key;
    for (const [side, draw] of [
      ['turn', x => drawTurn(x, p, aimed)],
      ['match', x => drawMatch(x, p, S)],
    ]) {
      const c = W.chalk[side].image,
        x = c.getContext('2d');
      wipe(x, c.width, c.height);
      if (p.phase !== 'setup') draw(x);
      W.chalk[side].needsUpdate = true;
    }
  }
  /* the part of the board that was hit lights up for a moment */
  function lightUp(d) {
    const T = W.T,
      r = Math.hypot(d.x, d.y);
    if (W.lit) {
      W.scene.remove(W.lit);
      W.lit.geometry.dispose();
      W.lit.material.dispose();
      W.lit = null;
    }
    if (d.ring === 'out' || d.bust) return;
    const [r0, r1] =
      d.ring === 'bull'
        ? [0, BR.bull]
        : d.ring === 'obull'
          ? [BR.bull, BR.obull]
          : d.ring === 'treble'
            ? [BR.t0, BR.t1]
            : d.ring === 'double'
              ? [BR.d0, BR.d1]
              : r < BR.t0
                ? [BR.obull, BR.t0]
                : [BR.t1, BR.d0];
    const whole = d.ring === 'bull' || d.ring === 'obull',
      middle = Math.PI / 2 - (wedgeAt(d.x, d.y) * Math.PI) / 10;
    W.lit = new T.Mesh(
      new T.RingGeometry(
        r0 * MM,
        r1 * MM,
        whole ? 40 : 12,
        1,
        middle - Math.PI / 20,
        whole ? Math.PI * 2 : Math.PI / 10,
      ),
      new T.MeshBasicMaterial({
        color: d.ring === 'single' ? '#ff8cc0' : '#ff3d95',
        transparent: true,
        toneMapped: false,
      }),
    );
    W.lit.position.set(0, BY, 0.0725);
    W.lit.userData.at = performance.now();
    W.scene.add(W.lit);
  }

  /* the TV */
  let W = null;
  const AIMC = [0.05, BY + 0.03, 1.05]; // closer: bigger board // where the thrower's eyes are while aiming
  window.__dt = () => W;
  if (!window.GNCR && !document.getElementById('gncrjs')) {
    const q = document.createElement('script');
    q.id = 'gncrjs';
    q.src =
      ((document.currentScript && document.currentScript.src) || './').replace(/[^/]*$/, '') + 'gncrowd.js?v=1';
    document.head.appendChild(q);
  }
  function build(el, T) {
    const cv = el.querySelector('canvas.dtcv');
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.1;
    const scene = Object.assign(new T.Scene(), { __aw: 1 });
    scene.background = new T.Color('#10231b');
    scene.fog = new T.Fog('#10231b', 7, 16);
    const cam = new T.PerspectiveCamera(38, 16 / 9, 0.02, 40);
    scene.add(new T.HemisphereLight('#fff1dc', '#3a2a1a', 1.3));
    const spot = new T.SpotLight('#fff3dc', 24, 6, 0.55, 0.45, 1.2);
    spot.position.set(0, 2.9, 1.1);
    spot.target.position.set(0, BY, 0);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    scene.add(spot, spot.target);
    scene.userData.spot = spot;
    if (!L.onePhone) {
      try {
        window.GFIN && GFIN(T, R, scene, { ds: 0.3, ao: 0.35, env: 0.16, hm: 1, night: 1, inten: 0.75 });
      } catch (e) {
        console.warn('gfin', e);
      }
    }
    const C = K.canvasTex,
      doorChalk = {};
    const wall = new T.Mesh(
      new T.PlaneGeometry(9, 4.2),
      new T.MeshStandardMaterial({
        map: C(
          T,
          256,
          256,
          (x, w, h) => {
            // green damask
            x.fillStyle = '#1f5a40';
            x.fillRect(0, 0, w, h);
            x.fillStyle = 'rgba(0,0,0,.10)';
            for (let i = 0; i < w; i += 64) x.fillRect(i + 60, 0, 4, h);
            const dm = (X, Y) => {
              x.save();
              x.translate(X, Y);
              x.fillStyle = 'rgba(255,214,120,.16)';
              x.beginPath();
              x.moveTo(0, -40);
              x.bezierCurveTo(26, -26, 22, -2, 8, 6);
              x.bezierCurveTo(24, 14, 22, 34, 0, 44);
              x.bezierCurveTo(-22, 34, -24, 14, -8, 6);
              x.bezierCurveTo(-22, -2, -26, -26, 0, -40);
              x.fill();
              x.fillStyle = 'rgba(255,214,120,.22)';
              x.beginPath();
              x.arc(0, 4, 7, 0, 7);
              x.fill();
              x.restore();
            };
            dm(64, 64);
            dm(192, 64);
            dm(0, 192);
            dm(128, 192);
            dm(256, 192);
          },
          true,
        ),
        roughness: 0.85,
      }),
    );
    wall.material.map.repeat.set(4, 2);
    wall.position.set(0, 2.1, -0.02);
    wall.receiveShadow = true;
    scene.add(wall);
    const wood = C(
      T,
      256,
      256,
      (x, w, h) => {
        x.fillStyle = '#6b3f22';
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < 26; i++) {
          x.strokeStyle = `rgba(40,20,8,${0.15 + Math.random() * 0.2})`;
          x.lineWidth = 1 + Math.random() * 2;
          x.beginPath();
          const y = Math.random() * h;
          x.moveTo(0, y);
          x.bezierCurveTo(w / 3, y + 6, (w * 2) / 3, y - 6, w, y);
          x.stroke();
        }
      },
      true,
    );
    const panel = new T.Mesh(new T.PlaneGeometry(9, 1.05), new T.MeshStandardMaterial({ map: wood, roughness: 0.7 }));
    wood.repeat.set(8, 1);
    panel.position.set(0, 0.52, -0.01);
    scene.add(panel);
    const floor = new T.Mesh(
      new T.PlaneGeometry(9, 6),
      new T.MeshStandardMaterial({
        map: C(
          T,
          256,
          256,
          (x, w, h) => {
            x.fillStyle = '#5a3418';
            x.fillRect(0, 0, w, h);
            for (let i = 0; i < 8; i++) {
              x.fillStyle = i % 2 ? 'rgba(0,0,0,.12)' : 'rgba(255,220,180,.05)';
              x.fillRect(0, i * 32, w, 30);
            }
          },
          true,
        ),
        roughness: 0.8,
      }),
    );
    floor.material.map.repeat.set(6, 6);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 2.9);
    floor.receiveShadow = true;
    scene.add(floor);
    const oche = new T.Mesh(
      new T.BoxGeometry(1.2, 0.02, 0.05),
      new T.MeshStandardMaterial({ color: '#d9b24a', metalness: 0.6, roughness: 0.3 }),
    );
    oche.position.set(0, 0.01, OCHE);
    scene.add(oche);
    // the cabinet doors and the board
    {
      // a real pub cabinet, outlined, soft cel shading with a lavender shadow
      const gc = document.createElement('canvas');
      gc.width = 3;
      gc.height = 1;
      const gx = gc.getContext('2d');
      ['#8f84b8', '#d9d2ee', '#ffffff'].forEach((c, i) => {
        gx.fillStyle = c;
        gx.fillRect(i, 0, 1, 1);
      });
      const grad = new T.CanvasTexture(gc);
      grad.minFilter = grad.magFilter = T.NearestFilter;
      grad.generateMipmaps = false;
      const toon = (col, map) => new T.MeshToonMaterial({ color: col, gradientMap: grad, map: map || null }),
        ink = new T.MeshBasicMaterial({ color: '#2a1a33', side: T.BackSide });
      const outl = (m, k) => {
        const o = new T.Mesh(m.geometry, ink);
        o.scale.set(...(Array.isArray(k) ? k : [k || 1.05, k || 1.05, k || 1.05]));
        m.add(o);
        return m;
      };
      const maho = C(
        T,
        256,
        256,
        (x, w, h) => {
          x.fillStyle = '#7a3a22';
          x.fillRect(0, 0, w, h);
          for (let i = 0; i < 34; i++) {
            x.strokeStyle = `rgba(50,14,6,${0.12 + (i % 5) * 0.04})`;
            x.lineWidth = 1 + (i % 3);
            x.beginPath();
            const y = (i * 53) % h;
            x.moveTo(0, y);
            x.bezierCurveTo(w / 3, y + 8, (w * 2) / 3, y - 8, w, y + 2);
            x.stroke();
          }
          x.fillStyle = 'rgba(255,200,150,.06)';
          x.fillRect(0, 0, w, h / 2);
        },
        true,
      );
      const lac = new T.MeshPhysicalMaterial({
        map: maho,
        color: '#9a6a58',
        roughness: 0.5,
        clearcoat: 0.6,
        clearcoatRoughness: 0.25,
      });
      const gold = toon('#d99a2b');
      // cabinet box with a raised gold-trimmed frame
      const box = new T.Mesh(new T.BoxGeometry(0.66, 0.68, 0.1), lac);
      box.position.set(0, BY, -0.02);
      box.castShadow = true;
      scene.add(box);
      for (const [w, h, x, y] of [
        [0.7, 0.035, 0, 0.345],
        [0.7, 0.035, 0, -0.345],
        [0.035, 0.7, -0.335, 0],
        [0.035, 0.7, 0.335, 0],
      ]) {
        const t = outl(new T.Mesh(new T.BoxGeometry(w, h, 0.03), gold), [1.02, 1.25, 1.2]);
        t.position.set(x, BY + y, 0.045);
        scene.add(t);
      }
      const crown = outl(new T.Mesh(new T.BoxGeometry(0.78, 0.06, 0.14), lac), 1.04);
      crown.position.set(0, BY + 0.39, 0.0);
      scene.add(crown);
      // cork backer and the black catch ring round the board
      const cork = C(
        T,
        256,
        256,
        (x, w, h) => {
          x.fillStyle = '#c48a52';
          x.fillRect(0, 0, w, h);
          for (let i = 0; i < 900; i++) {
            x.fillStyle = ['rgba(120,70,30,.35)', 'rgba(240,190,130,.35)', 'rgba(90,50,20,.3)'][i % 3];
            x.fillRect((i * 97) % w, (i * 61) % h, 2 + (i % 3), 2);
          }
          for (let i = 0; i < 26; i++) {
            x.fillStyle = '#3a2210';
            x.beginPath();
            x.arc((i * 131) % w, (i * 89) % h, 1.8, 0, 7);
            x.fill();
          }
        },
        true,
      );
      const back = new T.Mesh(
        new T.PlaneGeometry(0.6, 0.62),
        new T.MeshStandardMaterial({ map: cork, color: '#a8805e', roughness: 0.95 }),
      );
      back.position.set(0, BY, 0.032);
      back.receiveShadow = true;
      scene.add(back);
      const sur = new T.Mesh(
        new T.RingGeometry(BR.edge * MM * 1.0, 0.285, 96),
        new T.MeshStandardMaterial({ color: '#1c1a1f', roughness: 0.95 }),
      );
      sur.position.set(0, BY, 0.036);
      scene.add(sur);
      const surRim = new T.Mesh(new T.TorusGeometry(0.285, 0.008, 8, 96), toon('#2a1a33'));
      surRim.position.set(0, BY, 0.038);
      scene.add(surRim);
      // doors swung open with chalkboards (this turn on the left, the match on the right) and chalk trays
      for (const sx of [-1, 1]) {
        const dg = new T.Group();
        dg.position.set(sx * 0.33, BY, 0.03);
        dg.rotation.y = -sx * 0.32;
        scene.add(dg); // hinge at the cabinet edge
        const dr = outl(new T.Mesh(new T.BoxGeometry(0.33, 0.68, 0.03), lac), [1.03, 1.02, 1.3]);
        dr.position.set(sx * 0.165, 0, 0);
        dg.add(dr);
        const slate = C(T, 256, 512, wipe);
        doorChalk[sx < 0 ? 'turn' : 'match'] = slate;
        const cb = new T.Mesh(
          new T.PlaneGeometry(0.27, 0.56),
          new T.MeshStandardMaterial({ map: slate, roughness: 0.95 }),
        );
        cb.position.set(sx * 0.165, 0.02, 0.016);
        dg.add(cb);
        const tray = outl(new T.Mesh(new T.BoxGeometry(0.28, 0.022, 0.04), gold), 1.08);
        tray.position.set(sx * 0.165, -0.275, 0.03);
        dg.add(tray);
        for (let i = 0; i < 2; i++) {
          const ch = new T.Mesh(new T.CylinderGeometry(0.005, 0.005, 0.05, 8), toon(i ? '#ffd0ea' : '#ffffff'));
          ch.rotation.z = Math.PI / 2;
          ch.position.set(sx * (0.1 + i * 0.07), -0.258, 0.035);
          dg.add(ch);
        }
        for (const y of [-0.25, 0.25]) {
          const hg = outl(new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.05, 10), gold), 1.2);
          hg.position.set(0, y, 0.012);
          dg.add(hg);
        }
      }
      // a hooded lamp over the board
      const hood = outl(new T.Mesh(new T.CylinderGeometry(0.05, 0.12, 0.09, 24, 1, true), toon('#2f7d5a')), 1.06);
      hood.material.side = T.DoubleSide;
      hood.position.set(0, BY + 0.56, 0.32);
      scene.add(hood);
      const arm = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.34, 8), gold);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(0, BY + 0.6, 0.16);
      scene.add(arm);
      const bulb = new T.Mesh(
        new T.SphereGeometry(0.03, 12, 8),
        new T.MeshBasicMaterial({ color: '#fff1c8', toneMapped: false }),
      );
      bulb.position.set(0, BY + 0.52, 0.32);
      scene.add(bulb);
      // picture rail, neon BULLSEYE, pennants and a trophy shelf on the pub wall
      const rail = outl(new T.Mesh(new T.BoxGeometry(9, 0.05, 0.04), lac), [1, 1.3, 1.3]);
      rail.position.set(0, BY + 0.78, 0.0);
      scene.add(rail);
      const neon = C(T, 512, 160, (x, w, h) => {
        x.clearRect(0, 0, w, h);
        x.lineCap = x.lineJoin = 'round';
        x.font = '900 86px "Lavi Display", "Lilita One", ui-rounded, system-ui';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.shadowColor = '#ff6bb5';
        for (const [lw, st, bl, al] of [
          [18, '#ff6bb5', 30, 0.45],
          [7, '#ff6bb5', 12, 1],
          [2.5, '#fff', 0, 1],
        ]) {
          x.globalAlpha = al;
          x.shadowBlur = bl;
          x.lineWidth = lw;
          x.strokeStyle = st;
          x.strokeText('BULLSEYE', w / 2 + 40, h / 2);
        }
        x.shadowColor = '#5be0ff';
        for (const [lw, st, bl, al] of [
          [16, '#5be0ff', 26, 0.45],
          [6, '#5be0ff', 10, 1],
          [2, '#fff', 0, 1],
        ]) {
          x.globalAlpha = al;
          x.shadowBlur = bl;
          x.lineWidth = lw;
          x.strokeStyle = st;
          x.beginPath();
          x.arc(50, h / 2, 38, 0, 7);
          x.moveTo(70, h / 2);
          x.arc(50, h / 2, 20, 0, 7);
          x.stroke();
        }
        x.globalAlpha = 1;
        x.shadowBlur = 0;
      });
      const ns = new T.Mesh(
        new T.PlaneGeometry(0.95, 0.3),
        new T.MeshBasicMaterial({ map: neon, transparent: true, depthWrite: false, toneMapped: false }),
      );
      ns.position.set(1.3, BY + 0.5, 0.02);
      scene.add(ns);
      const pcols = ['#ff6bb5', '#ffd84a', '#5be0ff', '#7bd34d', '#9b7bff'];
      for (let i = 0; i < 14; i++) {
        const X = -1.75 + i * 0.25,
          Y = BY + 0.72 - Math.sin((i / 13) * Math.PI) * 0.1;
        const f = outl(new T.Mesh(new T.ConeGeometry(0.05, 0.12, 3), toon(pcols[i % 5])), 1.1);
        f.rotation.set(Math.PI, 0, 0);
        f.position.set(X, Y - 0.05, 0.05);
        f.scale.z = 0.2;
        scene.add(f);
      }
      const shelf = outl(new T.Mesh(new T.BoxGeometry(0.6, 0.03, 0.14), lac), 1.06);
      shelf.position.set(-0.85, BY + 0.22, 0.07);
      /* shelf clear of the DARTS chalkboard */ scene.add(shelf);
      [
        [-1.03, 0.16, '#e8b84a'],
        [-0.85, 0.22, '#d9d2ee'],
        [-0.67, 0.13, '#e8a05a'],
      ].forEach(([X, H, col]) => {
        const tm = toon(col);
        const cup = outl(new T.Mesh(new T.CylinderGeometry(0.045, 0.022, H * 0.5, 18), tm), 1.08);
        cup.position.set(X, BY + 0.235 + H * 0.55, 0.07);
        scene.add(cup);
        const st = outl(new T.Mesh(new T.CylinderGeometry(0.01, 0.01, H * 0.3, 8), tm), 1.2);
        st.position.set(X, BY + 0.235 + H * 0.2, 0.07);
        scene.add(st);
        const bs = outl(new T.Mesh(new T.BoxGeometry(0.06, 0.03, 0.05), toon('#3a2a5a')), 1.08);
        bs.position.set(X, BY + 0.25, 0.07);
        scene.add(bs);
        for (const sx of [-1, 1]) {
          const hd = outl(new T.Mesh(new T.TorusGeometry(0.02, 0.006, 6, 12, Math.PI), tm), 1.2);
          hd.position.set(X + sx * 0.05, BY + 0.235 + H * 0.62, 0.07);
          hd.rotation.z = (sx * Math.PI) / 2;
          scene.add(hd);
        }
      });
    }
    const btex = new T.CanvasTexture(boardCanvas(1536));
    btex.colorSpace = T.SRGBColorSpace;
    btex.anisotropy = R.capabilities.getMaxAnisotropy();
    const board = new T.Mesh(
      new T.CylinderGeometry(BR.edge * MM * 1.02, BR.edge * MM * 1.02, 0.04, 96),
      new T.MeshStandardMaterial({ color: '#111', roughness: 0.9 }),
    );
    board.rotation.x = Math.PI / 2;
    board.position.set(0, BY, 0.05);
    board.receiveShadow = true;
    scene.add(board);
    const face = new T.Mesh(
      new T.CircleGeometry(BR.edge * MM, 128),
      new T.MeshStandardMaterial({ map: btex, roughness: 0.8, toneMapped: false }),
    );
    face.position.set(0, BY, 0.0705);
    face.receiveShadow = true;
    scene.add(face);
    {
      // the metal wire spider: ring wires and the 20 radial wires, slightly raised
      const wire = new T.MeshStandardMaterial({ color: '#d8dce4', metalness: 0.9, roughness: 0.3 });
      for (const r of [BR.bull, BR.obull, BR.t0, BR.t1, BR.d0, BR.d1]) {
        const t = new T.Mesh(new T.TorusGeometry(r * MM, 0.0009, 6, 120), wire);
        t.position.set(0, BY, 0.0715);
        scene.add(t);
      }
      for (let i = 0; i < 20; i++) {
        const a = ((i + 0.5) * Math.PI) / 10 + Math.PI / 2,
          r0 = BR.obull * MM,
          r1 = BR.d1 * MM,
          L2 = r1 - r0;
        const w2 = new T.Mesh(new T.CylinderGeometry(0.0008, 0.0008, L2, 5), wire);
        w2.position.set(Math.cos(a) * (r0 + L2 / 2), BY + Math.sin(a) * (r0 + L2 / 2), 0.0715);
        w2.rotation.z = a - Math.PI / 2;
        scene.add(w2);
      }
    } // a flat face keeps 20 at the top
    // a scoreboard chalkboard and lamps for the pub look
    const chalk = new T.Mesh(
      new T.PlaneGeometry(0.7, 0.9),
      new T.MeshStandardMaterial({
        map: C(T, 256, 320, (x, w, h) => {
          x.fillStyle = '#26302c';
          x.fillRect(0, 0, w, h);
          x.strokeStyle = '#7b5a35';
          x.lineWidth = 16;
          x.strokeRect(0, 0, w, h);
          x.fillStyle = 'rgba(255,255,255,.75)';
          x.font = '900 40px system-ui';
          x.textAlign = 'center';
          x.fillText('DARTS', w / 2, 60);
          x.font = '700 24px system-ui';
          ['BULL 50', 'TREBLE x3', 'DOUBLE x2'].forEach((t, i) => x.fillText(t, w / 2, 130 + i * 52));
        }),
        roughness: 1,
      }),
    );
    chalk.position.set(-1.64, 1.62, 0.01);
    scene.add(chalk);
    for (const s of [-1, 1]) {
      const lamp = new T.Mesh(new T.SphereGeometry(0.07, 16, 10), new T.MeshBasicMaterial({ color: '#ffe3a8' }));
      lamp.position.set(s * 1.9, 2.4, 0.12);
      scene.add(lamp);
      const pl = new T.PointLight('#ffcf8a', 3, 3.5, 2);
      pl.position.copy(lamp.position);
      pl.position.z = 0.4;
      scene.add(pl);
    }
    // reticle, and a dart model
    const ret = new T.Mesh(
      new T.RingGeometry(0.018, 0.026, 40),
      new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthTest: false }),
    );
    ret.renderOrder = 5;
    ret.position.set(0, BY, 0.08);
    scene.add(ret);
    const retDot = new T.Mesh(
      new T.CircleGeometry(0.005, 16),
      new T.MeshBasicMaterial({ color: '#ffffff', depthTest: false }),
    );
    retDot.renderOrder = 5;
    ret.add(retDot);
    W = {
      T,
      R,
      scene,
      cam,
      el,
      cv,
      board,
      ret,
      darts: [],
      fly: null,
      seenK: 0,
      aim: { x: 0, y: 0.25 },
      aimV: { x: 0, y: 0.25 },
      hold: false,
      arm: 0,
      camP: new T.Vector3(0.15, 1.62, 2.9),
      camL: new T.Vector3(0, BY - 0.05, 0),
      camT: null,
      hand: null,
      chalk: doorChalk,
    };
    W.F = K.figs(W);
    W.hand = dartMesh(T, '#ffffff');
    W.hand.visible = false;
    scene.add(W.hand);
    W.raf = requestAnimationFrame(loop);
    return W;
  }
  function dartGi(T, S, s) {
    const own = colOf(S, s),
      g = window.GNGI ? GNGI.forSeat(S, s, 'dart', own, colOf) : { st: '', col: own },
      m = dartMesh(T, g.col);
    if (g.st) GNGI.dartFlights(T, m, g.col, g.st);
    return m;
  }
  function dartMesh(T, col) {
    const g = new T.Group(),
      m1 = new T.MeshStandardMaterial({ color: '#c9ccd4', metalness: 0.9, roughness: 0.25 }),
      m2 = new T.MeshStandardMaterial({ color: col, roughness: 0.5, side: T.DoubleSide });
    const tip = new T.Mesh(new T.ConeGeometry(0.0022, 0.035, 8), m1);
    tip.rotation.x = -Math.PI / 2;
    tip.position.z = -0.0175;
    g.add(tip);
    const barrel = new T.Mesh(new T.CylinderGeometry(0.0045, 0.0035, 0.05, 12), m1);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = 0.022;
    g.add(barrel);
    const shaft = new T.Mesh(
      new T.CylinderGeometry(0.0022, 0.0022, 0.04, 8),
      new T.MeshStandardMaterial({ color: '#222', roughness: 0.6 }),
    );
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = 0.066;
    g.add(shaft);
    for (let i = 0; i < 4; i++) {
      const f = new T.Mesh(new T.PlaneGeometry(0.032, 0.02), m2);
      f.rotation.set(0, Math.PI / 2, 0);
      f.position.set(0, 0.01, 0.096);
      const w = new T.Group();
      w.rotation.z = (i * Math.PI) / 2 + Math.PI / 4;
      w.add(f);
      g.add(w);
    } // four flights in a cross
    g.userData.m2 = m2;
    return g;
  }
  const bx = mm => mm * MM; // board mm -> world x/y offset
  function loop(now) {
    if (!W) return;
    if (W.cv.isConnected) W.offAt = 0;
    else {
      const t0 = performance.now();
      if (!W.offAt) W.offAt = t0;
      if (t0 - W.offAt > 1500) {
        dispose();
        return;
      }
    }
    W.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - (W.last || now)) / 1000);
    W.last = now;
    const T = W.T;
    {
      const sp = W.scene.userData.spot;
      if (sp) {
        if (W.spI == null) W.spI = sp.intensity;
        const g = W.spDim ? W.spI * 0.22 : W.spI;
        sp.intensity += (g - sp.intensity) * Math.min(1, dt * 6);
      }
    }
    const r = W.cv.getBoundingClientRect();
    if (
      r.width &&
      (W.cv.width !== Math.round(r.width * W.R.getPixelRatio()) ||
        W.cv.height !== Math.round(r.height * W.R.getPixelRatio()))
    ) {
      W.R.setSize(r.width, r.height, false);
      W.cam.aspect = r.width / r.height;
      /* upright picture: the board keeps its width, the wall fills the rest */ if (!W.fv0) W.fv0 = W.cam.fov;
      W.cam.fov =
        W.cam.aspect < 1.17
          ? (2 * Math.atan((Math.tan((W.fv0 * Math.PI) / 360) * 1.17) / W.cam.aspect) * 180) / Math.PI
          : W.fv0;
      W.cam.updateProjectionMatrix();
    }
    W.aimV.x += (W.aim.x - W.aimV.x) * Math.min(1, dt * 12);
    W.aimV.y += (W.aim.y - W.aimV.y) * Math.min(1, dt * 12);
    const wob = W.mode === 'aim' ? 0.004 : 0,
      t = now / 1000;
    W.ret.position.set(W.aimV.x * 0.2 + Math.sin(t * 2.3) * wob, BY + W.aimV.y * 0.2 + Math.cos(t * 1.9) * wob, 0.08);
    W.ret.visible = W.mode === 'aim';
    // the dart in your hand (bottom right), pulled back while you hold, following the arm
    if (W.hand.visible) {
      const pull = W.hold ? clamp((W.arm || 0) / 90, -0.6, 1) : 0;
      W.hand.position.set(AIMC[0] + 0.085, AIMC[1] - 0.075 - pull * 0.012, AIMC[2] - 0.5 + pull * 0.05);
      W.hand.lookAt(W.ret.position.x, W.ret.position.y + 0.05, -2);
    }
    // a dart in flight
    const f = W.fly;
    if (f) {
      const k = clamp((now - f.t0) / f.dur, 0, 1),
        e = k;
      const p = f.a.clone().lerp(f.b, e);
      p.y += Math.sin(e * Math.PI) * f.arc;
      f.m.position.copy(p);
      const p2 = f.a.clone().lerp(f.b, Math.min(1, e + 0.02));
      p2.y += Math.sin(Math.min(1, e + 0.02) * Math.PI) * f.arc;
      if (k < 1) f.m.lookAt(p.clone().multiplyScalar(2).sub(p2));
      if (k >= 1 && !f.hit) {
        f.hit = true;
        f.m.position.copy(f.b);
        f.wob = now;
        thunk(f.d);
        lightUp(f.d);
        if (L.state && L.state.key === 'tvdarts') chalkUp(L.state);
        /* close-up on the dart */ if (window.GNCR && GNCR.on() && L.state && L.state.pub.phase === 'fly') {
          const far = Math.hypot(f.b.x, f.b.y - BY) > 0.24,
            S9 = L.state.pub;
          camTo(
            f.b.x * 0.92 + 0.07,
            BY + (f.b.y - BY) * 0.92 + 0.035,
            far ? 0.74 : 0.47,
            f.b.x * 0.92,
            BY + (f.b.y - BY) * 0.92,
            0.04,
          );
          W.camQ = 1;
          GNCR.cue(
            W,
            f.d.bust || f.d.ring === 'out'
              ? 'sad'
              : f.d.ring === 'bull' || f.d.ring === 'treble' || f.d.v >= 40
                ? 'win'
                : 'clap',
            S9.P[S9.cur],
            S9.P,
            1500,
          );
        }
      }
      if (f.wob) {
        const w = (now - f.wob) / 1000;
        if (f.q0 == null) f.q0 = f.m.rotation.x;
        f.m.rotation.x = f.q0 + Math.sin(w * 75) * 0.1 * Math.exp(-w * 7);
      }
      if (f.hit && now - f.wob > 600) W.fly = null;
    }
    if (W.lit) {
      const age = (now - W.lit.userData.at) / 1000;
      W.lit.material.opacity = Math.min(1, (2 - age) * 1.2) * (0.72 + 0.2 * Math.cos(age * 12));
      W.lit.visible = age < 2;
    }
    // camera
    if (W.camT) {
      W.camP.lerp(W.camT[0], Math.min(1, dt * (W.camQ ? 7 : 3.2)));
      W.camL.lerp(W.camT[1], Math.min(1, dt * (W.camQ ? 7 : 3.2)));
    }
    W.cam.position.copy(W.camP);
    W.cam.lookAt(W.camL);
    if (window.GNB) window.GNB(W.T, W.scene);
    W.R.render(W.scene, W.cam);
    if (window.GNCR) GNCR.frame(W, performance.now());
  }
  function camTo(px, py, pz, lx, ly, lz, snap) {
    const T = W.T;
    W.camT = [new T.Vector3(px, py, pz), new T.Vector3(lx, ly, lz)];
    if (snap) {
      W.camP.copy(W.camT[0]);
      W.camL.copy(W.camT[1]);
    }
  }
  function thunk(d) {
    try {
      const a = L.ac && L.ac();
      if (a && !L.muted) {
        const now = a.currentTime,
          b = a.createBuffer(1, Math.floor(a.sampleRate * 0.08), a.sampleRate),
          ch = b.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 4);
        const s = a.createBufferSource();
        s.buffer = b;
        const fl = a.createBiquadFilter();
        fl.type = 'lowpass';
        fl.frequency.value = 900;
        const g = a.createGain();
        g.gain.value = 0.6;
        s.connect(fl).connect(g).connect(a.destination);
        s.start(now);
      }
    } catch (error) {
      report(error);
    }
    try {
      window.PP && PP.hit('dart');
    } catch (error) {
      report(error);
    }
    /* hit */ try {
      if (d && (d.ring === 'bull' || d.ring === 'treble')) L.sfx('win');
      else if (d && d.ring === 'double') L.sfx('ding');
      else if (d && (d.ring === 'out' || d.bust)) L.sfx('wrong');
    } catch (error) {
      report(error);
    }
  }
  function clearDarts() {
    for (const d of W.darts) W.scene.remove(d);
    W.darts = [];
  }
  function throwDart(S, d) {
    const T = W.T,
      s = S.pub.P[S.pub.cur],
      m = dartGi(T, S, s);
    W.scene.add(m);
    W.darts.push(m);
    const a = new T.Vector3(AIMC[0] + 0.085, AIMC[1] - 0.075, AIMC[2] - 0.5),
      b = new T.Vector3(bx(d.x), BY + bx(d.y), 0.12 + (d.ring === 'out' && Math.hypot(d.x, d.y) > BR.edge ? -0.02 : 0));
    W.fly = {
      m,
      a,
      b,
      t0: performance.now(),
      dur: 380 + (1 - clamp((d.th && d.th.speed) || 0.5, 0, 1)) * 160,
      arc: 0.06,
      d,
    };
    W.hand.visible = false;
    try {
      L.sfx('whoosh');
    } catch (error) {
      report(error);
    }
  }
  function sync(S) {
    window.GNWAIT = () =>
      !!(
        L.state &&
        L.state.key === 'tvdarts' &&
        W &&
        W.fly &&
        (!W.fly.hit || performance.now() - (W.fly.wob || 0) < 420)
      );
    const p = S.pub,
      cur = p.P[p.cur],
      ph = p.phase;
    if (W.turnKey !== p.round + ':' + p.cur) {
      W.turnKey = p.round + ':' + p.cur;
      clearDarts();
      W.seenK = p.k - p.darts.length;
    }
    // darts already thrown this turn (after a reload) appear stuck
    if (W.seenK < p.k) {
      const fresh = p.darts.filter(d => d.k > W.seenK);
      fresh.forEach((d, i) => {
        if (i === fresh.length - 1 && ph === 'fly') throwDart(S, d);
        else {
          const m = dartGi(W.T, S, cur);
          m.position.set(bx(d.x), BY + bx(d.y), 0.12);
          W.scene.add(m);
          W.darts.push(m);
        }
      });
      W.seenK = p.k;
    }
    W.mode = ph === 'aim' ? 'aim' : ph;
    if (ph !== 'fly') {
      W.camQ = 0;
      window.GNCR && GNCR.stop(W);
    }
    if (p.aim && !W.liveAim) {
      W.aim = { x: p.aim.x, y: p.aim.y };
    }
    W.hand.visible = ph === 'aim';
    if (ph === 'aim') {
      W.hand.userData.m2.color.set(colOf(S, cur));
    }
    if (ph !== 'aim') {
      W.liveAim = false;
      W.hold = false;
    }
    chalkUp(S);
    if (ph === 'setup') camTo(1.1, 1.7, 3.6, 0, 1.6, 0, !W.camT);
    else if (ph === 'tally' && cur && window.GN3DG && GN3DG.ready) {
      const ph = W.cam.aspect < 1.2;
      camTo(ph ? 0.27 : 0.2, BY + 0.02, ph ? 1.36 : 1.12, ph ? 0.27 : 0.2, BY - (ph ? 0.06 : 0.035), 0);
    } /* the thrower steps in beside the board */
    else if (ph === 'tally' || ph === 'end') camTo(0, BY, 0.8, 0, BY, 0);
    else if (ph === 'fly' && W.camQ) {
    } else if (ph === 'fly') camTo(0.04, BY + 0.02, 0.92, 0, BY, 0);
    else {
      const many = Object.keys((L.state && L.state.pub && L.state.pub.scores) || {}).length > 4;
      camTo(AIMC[0], AIMC[1], AIMC[2] * (many ? 1.14 : 1), 0, BY + (many ? 0.0 : -0.02), 0);
    } /* with 5 players the score cards hid the 20 */
    W.F.hideAll();
    W.spDim = !!(window.GN3DG && GN3DG.ready && ph === 'tally' && cur);
    if (window.GN3DG && GN3DG.ready && ph === 'tally' && cur) {
      const tt = p.darts.reduce((a, d) => a + (d.bust ? 0 : d.v), 0),
        g = GN3DG.fig(W, cur, p.bust || tt < 15 ? 'sad' : tt >= 60 ? 'win' : 'cheer', { h: 0.58, yaw: -0.25 });
      if (g) {
        const D = [0.53, 0.12, 1.25];
        g.position.set(D[0], D[2], D[1]);
      }
    }
    if (window.GN3DG && ph === 'setup' && cur) {
      const g = GN3DG.fig(W, cur, 'wave', { h: 1.7 });
      if (g) {
        const D = [-1.6, 0.3];
        g.position.set(D[0], 0, D[1]);
      }
    }
    if (window.GN3DG && GN3DG.ready && cur && ph === 'aim' && p.darts.length === 0) {
      const bk = p.round + ':' + p.cur,
        now = performance.now();
      if (W.g3beat !== bk) {
        W.g3beat = bk;
        W.g3T = now;
      }
      if (now - W.g3T < 1500 && W.cam.aspect >= 1.2 /* upright on a phone only the hair showed */) {
        const g = GN3DG.fig(W, cur, 'darthold', { h: 1.55, yaw: Math.PI, prop: 'dart', ghost: true });
        if (g) {
          g.position.set(-0.38, 0, OCHE + 0.08);
          camTo(0.12, 1.45, OCHE + 1.3, -0.08, BY - 0.1, 0, now - W.g3T < 60);
          W.hand.visible = false;
          clearTimeout(W.g3to);
          W.g3to = setTimeout(
            () => {
              if (W && L.state && L.state.key === 'tvdarts') sync(L.state);
            },
            1520 - (now - W.g3T),
          );
        }
      }
    } /* step up to the oche */
  }
  function dispose() {
    try {
      cancelAnimationFrame(W.raf);
      W.R.dispose();
      W.R.forceContextLoss && W.R.forceContextLoss();
    } catch (error) {
      report(error);
    }
    W = null;
  }
  const valOf = (p, s) => (p.mode === '301' ? p.left[s] : p.scores[s]);
  function hud(S) {
    const p = S.pub,
      cur = p.P[p.cur];
    if (p.phase === 'setup')
      return `<div class="dtsetup"><h1>Darts</h1><p>${p.label === '301' ? 'Race from 301 down to exactly zero. Go under and your turn is a bust.' : `Count-Up: ${p.rounds} rounds of 3 darts. Highest total wins.`}</p>
      <div class="ppl">${p.P.map(s => `<div>${L.fig(s, 'happy')}${nm(S, s)}</div>`).join('')}</div><p class="pill y">${nm(S, p.P[0])} presses Start</p></div>`;
    const board = `<div class="dtboard"><h3>${esc(p.label)} · Round ${Math.min(p.round + 1, p.rounds)} of ${p.rounds}</h3>${[...p.P].map(s => `<div class="${s === cur ? 'cur' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nm(S, s)}</span><b>${valOf(p, s)}</b></div>`).join('')}</div>`;
    const darts = `<span class="dtdarts">${[0, 1, 2].map(i => `<i class="${i < p.darts.length ? 'used' : ''}"></i>`).join('')}</span>`;
    const ban = `<div class="dtban" style="--pc:${colOf(S, cur)}">${L.av(cur)}<div><b>${nm(S, cur)}</b><span>${p.mode === '301' ? `${p.left[cur]} to go` : `${p.scores[cur]} point${p.scores[cur] === 1 ? '' : 's'}`}</span></div>${darts}</div>`;
    const SB = window.ScorePanel
      ? ScorePanel.turn(S, {
          title: 'Darts',
          goal: `${p.label} · Round ${Math.min(p.round + 1, p.rounds)} of ${p.rounds}`,
          score: s => valOf(p, s),
          sub: (s, on) =>
            on
              ? p.darts.length < 3
                ? `${3 - p.darts.length} ${3 - p.darts.length === 1 ? 'dart' : 'darts'} left`
                : 'Turn done'
              : p.mode === '301'
                ? 'to go'
                : 'points',
          tag: 'Throwing',
        })
      : ''; /* shared score panel */
    const last = p.last && p.darts.length ? p.darts[p.darts.length - 1] : null,
      mood = !last
        ? 'happy'
        : last.bust || last.ring === 'out'
          ? 'sad'
          : last.ring === 'bull' || last.ring === 'treble' || last.v >= 40
            ? 'cheer'
            : 'happy';
    const fig = ''; // the player is the character: nobody stands beside the lane
    if (p.phase === 'turn') return (SB || ban + board) + fig;
    if (p.phase === 'aim')
      return (
        (SB || ban + board) +
        fig +
        `<div class="dtprompt ${S.seats[cur] && S.seats[cur].bot ? 'rvbt ' : ''}${W && W.hold ? 'go' : ''}"><span class="ph"></span>${W && W.hold ? 'Throw!' : S.seats[cur] && S.seats[cur].bot ? `${nm(S, cur)} is lining up` : 'Aim on your phone, then hold the big button and throw'}</div>`
      );
    if (p.phase === 'fly' && last)
      return (
        (SB || ban + board) +
        fig +
        ((W && W.fly && !W.fly.hit) ||
        (L.onePhone && last.ring === 'single') /* the strip below says it */ ||
        (window.TurnBanner && p.mode !== '301' && !last.bust && last.ring === 'single')
          ? ''
          : `<div class="dtpop ${last.ring === 'bull' ? 'bull' : last.bust ? 'bust' : last.ring === 'single' || last.ring === 'out' ? 'small' : ''}">${esc(say(last))}</div>`)
      );
    if (p.phase === 'tally') {
      const tot = p.darts.reduce((a, d) => a + (d.bust ? 0 : d.v), 0);
      return (
        (SB || ban + board) +
        fig +
        `<div class="dttally">${p.darts.map(d => `<span><small>${esc(d.ring === 'single' ? 'single' : d.ring === 'out' ? 'miss' : d.ring === 'obull' ? 'bull' : d.ring)}</small>${d.bust ? '✗' : d.v}</span>`).join('')}<b>${p.bust ? 'BUST' : tot}</b></div>`
      );
    }
    return board;
  }

  L.game('tvdarts', {
    title: 'Darts',
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      if (!el.querySelector('.dttv')) {
        el.innerHTML = `<div class="dttv"><canvas class="dtcv"></canvas><div class="dthud"></div></div>`;
        el.__hk = null;
        if (W) dispose();
      }
      const h = el.querySelector('.dthud');
      if (!W) {
        if (!el.__dtLoading) {
          el.__dtLoading = 1;
          paint(h, '<div class="dtload">Setting up the board…</div>');
          K.libs()
            .then(({ T }) => {
              el.__dtLoading = 0;
              if (!el.isConnected) return;
              build(el.querySelector('.dttv'), T);
              const S2 = L.state;
              if (S2 && S2.key === 'tvdarts') {
                sync(S2);
                h.__hk = null;
                paint(h, hud(S2));
              }
            })
            .catch(e => {
              el.__dtLoading = 0;
              console.error(e);
              paint(h, '<div class="dtload">This TV could not draw 3D</div>');
            });
        }
        return;
      }
      sync(S);
      paint(h, hud(S));
      clearTimeout(el.__dtT);
      if (S.pub.phase === 'fly')
        el.__dtT = setTimeout(() => {
          if (L.state && L.state.key === 'tvdarts' && W) paint(h, hud(L.state));
        }, 600);
    },
    tvMsg(m, S) {
      if (m.t !== 'dtin' || !W || !S || !S.pub || S.pub.phase !== 'aim') return;
      if (m.a === 'aim') {
        W.aim = { x: clamp(+m.x || 0, -1.1, 1.1), y: clamp(+m.y || 0, -1.1, 1.1) };
        W.liveAim = true;
        chalkUp(S);
      }
      if (m.a === 'hold') {
        const was = W.hold;
        W.hold = !!m.on;
        if (m.arm != null) W.arm = +m.arm || 0;
        if (!W.hold) W.arm = 0;
        if (was !== W.hold) {
          const h = document.querySelector('.dthud');
          if (h) paint(h, hud(S));
        }
      }
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat,
        cur = p.P[p.cur],
        mine = me === cur;
      if (p.over) {
        el.dataset.dt = '';
        return paint(
          el,
          `<div class="waitbox"><b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? 'A tie!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      }
      if (!p.P.includes(me)) {
        el.dataset.dt = '';
        return paint(el, `<div class="waitbox"><b>Watch the TV</b><span>Darts is on</span></div>`);
      }
      if (p.phase === 'setup') {
        el.dataset.dt = '';
        if (me !== p.P[0])
          return paint(
            el,
            `<div class="waitbox">${L.fig(me, 'happy')}<b>Darts</b><span>${nm(S, p.P[0])} picks the game.</span>${K.motionRow('throw')}</div>`,
          );
        return paint(
          el,
          `<h1 class="h">Darts</h1><p class="hs">Which game?</p><div class="dtmodes">
          <button class="btn ${p.mode === 'count' ? '' : 'ghost'}" data-a="dt-mode" data-v="count">Count-Up<small>${p.mode === 'count' ? p.rounds : p.P.length > 3 ? 5 : 8} rounds of 3 darts. Highest total wins.</small></button>
          <button class="btn ${p.mode === '301' ? '' : 'ghost'}" data-a="dt-mode" data-v="301">301<small>Race to exactly zero. Under zero is a bust.</small></button></div>
          <p class="hs" style="margin-top:12px">Drag on the little board to aim. Hold the big button and flick your phone forward like a dart, then let go. Too soft drops low, too hard flies high.</p>${K.motionRow('throw')}<button class="btn pink" data-a="dt-go" style="margin-top:auto">Start</button>`,
        );
      }
      if (mine && p.phase === 'aim') return controller(el, S);
      el.dataset.dt = '';
      const last = p.darts.length ? p.darts[p.darts.length - 1] : null;
      const rank = [...p.P]
        .sort((a, b) => (p.mode === '301' ? p.left[a] - p.left[b] : p.scores[b] - p.scores[a]))
        .map(s => `<div>${L.av(s)}<span>${nm(S, s)}</span><b>${valOf(p, s)}</b></div>`)
        .join('');
      if (mine && p.phase === 'turn')
        return paint(
          el,
          `<div class="waitbox">${L.fig(me, 'happy')}<b>You're up!</b><span>3 darts</span><button class="btn pink" data-a="dt-skip">Ready</button>${K.motionRow('throw')}</div>`,
        );
      if (p.phase === 'fly' && last && el.lastShown !== last.k) {
        el.lastShown = last.k;
        el.callShownAt = Date.now();
        clearTimeout(el.hideTimer);
        el.hideTimer = setTimeout(() => {
          if (L.state && L.state.key === 'tvdarts' && el.isConnected) this.ph(el, L.state);
        }, 620);
      }
      if (p.phase === 'fly' && last && Date.now() - el.callShownAt < 620 - 15)
        return paint(el, `<div class="waitbox"><b>Dart away…</b><span>Watch the TV</span></div>`);
      if (mine && (p.phase === 'fly' || p.phase === 'tally')) {
        if (last && el.__dtk !== last.k) {
          el.__dtk = last.k;
          if (last.ring === 'bull' || last.ring === 'treble') L.buzz && L.buzz([40, 50, 40, 50, 120]);
        }
        const good =
          last && (last.ring === 'bull' || last.ring === 'treble' || last.ring === 'double' || last.ring === 'obull');
        return paint(
          el,
          `<div class="waitbox"><div class="dtres">${L.fig(me, good ? 'cheer' : last && (last.ring === 'out' || last.bust) ? 'sad' : 'happy')}</div><b>${esc(last ? (last.ring === 'single' ? 'Single ' + last.v : say(last)) : '')}</b><span>${esc(last && last.th && last.th.auto ? 'Time ran out, so it threw for you' : feel(last))}</span>${throwChips(p.darts)}<span>${p.mode === '301' ? `${p.left[me]} to go` : `${p.scores[me]} point${p.scores[me] === 1 ? '' : 's'}`}</span></div>`,
        );
      }
      return paint(
        el,
        `<div class="waitbox"><b>${nm(S, cur)} is throwing</b><span>${p.phase === 'fly' && last ? esc(say(last)) : `Round ${Math.min(p.round + 1, p.rounds)} of ${p.rounds}`}</span>${throwChips(p.darts)}<div class="dtlist">${rank}</div></div>`,
      );
    },
    act(a, b) {
      if (a === 'dt-mode') L.g('mode', { v: b.dataset.v });
      if (a === 'dt-go') {
        K.askMotion();
        L.g('go');
      }
      if (a === 'dt-skip') {
        K.askMotion();
        L.g('skip');
      }
    },
  });
  const feel = d => {
    if (!d || !d.th || d.th.auto) return '';
    const t = d.th,
      p = t.speed;
    return `${p < 0.3 ? 'Too soft, it dropped' : p > 0.8 ? 'Too hard, it flew high' : 'Good power'}${Math.abs(t.line) > 0.2 ? (t.line > 0 ? ' · pulled right' : ' · pulled left') : ''}`;
  };
  K.on(() => {
    try {
      const S = L.state;
      if (S && S.key === 'tvdarts') {
        const gm = document.getElementById('gm');
        if (gm) {
          gm.__hk = null;
          GV.tvdarts.ph(gm, S);
        }
      }
    } catch (error) {
      report(error);
    }
  });

  /* the phone: aim on a little board, then flick */
  function controller(el, S) {
    const p = S.pub,
      me = L.seat,
      key = p.round + ':' + p.cur + ':' + p.dart;
    if (el.dataset.dt !== key || !el.querySelector('.dtc')) {
      el.dataset.dt = key;
      el.__hk = null;
      el.innerHTML = `<div class="dtc"><div class="dthd"><b>Dart ${p.dart + 1} of 3</b><span>${p.mode === '301' ? `${p.left[me]} to go` : `${p.scores[me]} point${p.scores[me] === 1 ? '' : 's'}`}</span></div>
        <div class="dtaim"><canvas></canvas><small></small></div><div class="skpad g2"><i class="skgrip">${K.GRIP ? K.GRIP.dart : ''}</i><div><b></b><span></span></div></div><div class="skfeel"></div><div class="dtmoh"></div></div>`;
      bind(el, S, me);
    }
    const lb = el.querySelector('.skpad b'),
      lt = K.MO.ok ? 'Hold & flick' : 'Hold & swipe up';
    if (lb.textContent !== lt) lb.textContent = lt;
    const tip = el.querySelector('.skpad span'),
      t = K.MO.ok
        ? 'Pinch the phone like a dart, thumb here. Lift it up, pull back, flick forward and let go. A normal flick hits where you aim.'
        : 'Hold and swipe up. A medium swipe hits where you aim.';
    if (tip.textContent !== t) tip.textContent = t;
    const mh = el.querySelector('.dtmoh'),
      mr = K.motionRow('throw');
    if (mh.__h !== mr) {
      mh.__h = mr;
      mh.innerHTML = mr;
    }
  }
  const AIMK = 'dt-aim';
  function bind(el, S, me) {
    let A = null;
    try {
      A = JSON.parse(localStorage.getItem(AIMK) || 'null');
    } catch (error) {
      report(error);
    }
    const p = S.pub,
      aim = p.aim ? { x: p.aim.x, y: p.aim.y } : A && Number.isFinite(A.x) ? A : { x: 0, y: 0.25 };
    const box = el.querySelector('.dtaim'),
      cv = box.querySelector('canvas'),
      hint = box.querySelector('small');
    let img = null,
      sentAt = 0,
      pend = 0;
    const send = () => {
      const t = performance.now();
      if (t - sentAt < 70) {
        if (!pend)
          pend = setTimeout(() => {
            pend = 0;
            send();
          }, 75);
        return;
      }
      sentAt = t;
      L.g('aim', { x: Math.round(aim.x * 1000) / 1000, y: Math.round(aim.y * 1000) / 1000 });
      try {
        localStorage.setItem(AIMK, JSON.stringify(aim));
      } catch (error) {
        report(error);
      }
    };
    const draw = () => {
      const r = cv.getBoundingClientRect(),
        dpr = Math.min(2, devicePixelRatio || 1);
      if (!r.width) return;
      cv.width = r.width * dpr;
      cv.height = r.height * dpr;
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width,
        h = r.height,
        D = Math.min(w, h) * 0.96;
      if (!img) img = boardCanvas(512);
      c.drawImage(img, (w - D) / 2, (h - D) / 2, D, D);
      const k = D / 2 / BR.edge,
        X = w / 2 + aim.x * 200 * k,
        Y = h / 2 - aim.y * 200 * k,
        col = colOf(S, me);
      c.strokeStyle = '#fff';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(X, Y, 14, 0, 7);
      c.stroke();
      c.strokeStyle = col;
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(X, Y, 14, 0, 7);
      c.stroke();
      c.beginPath();
      c.moveTo(X - 22, Y);
      c.lineTo(X - 8, Y);
      c.moveTo(X + 8, Y);
      c.lineTo(X + 22, Y);
      c.moveTo(X, Y - 22);
      c.lineTo(X, Y - 8);
      c.moveTo(X, Y + 8);
      c.lineTo(X, Y + 22);
      c.strokeStyle = '#fff';
      c.lineWidth = 3;
      c.stroke();
      const spot = spotAt(aim.x * 200, aim.y * 200),
        side = (w - D) / 2;
      hint.textContent = side < 84 ? `Aiming at ${spotName(spot)}` : 'Drag to aim';
      if (side < 84) return;
      // room beside the board: this turn on the left, what you aim at on the right
      const { darts } = L.state.pub,
        write = (text, x, y, size, faint) => {
          c.fillStyle = faint ? FAINT : CHALK;
          c.font = `900 ${size}px "Fredoka", ui-rounded, system-ui`;
          c.fillText(text, x, y, side - 12);
        };
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      write('This turn', side / 2, h * 0.17, 14, true);
      write(String(turnTotal(darts)), side / 2, h * 0.38, 34);
      write(darts.map(d => (d.bust ? 'bust' : d.v)).join(' + ') || '3 darts', side / 2, h * 0.58, 14, true);
      write('Aiming at', w - side / 2, h * 0.17, 14, true);
      write(spotName(spot), w - side / 2, h * 0.38, spot.ring === 'single' ? 34 : 19);
      write(`${spot.v} points`, w - side / 2, h * 0.58, 14, true);
    };
    let drag = null;
    const at = e => {
      const r = cv.getBoundingClientRect(),
        D = Math.min(r.width, r.height) * 0.96,
        k = D / 2 / BR.edge;
      return { x: (e.clientX - r.left - r.width / 2) / k / 200, y: -(e.clientY - r.top - r.height / 2) / k / 200 };
    };
    box.addEventListener('pointerdown', e => {
      e.preventDefault();
      try {
        box.setPointerCapture(e.pointerId);
      } catch (error) {
        report(error);
      }
      const q = at(e);
      drag = { id: e.pointerId, sx: q.x, sy: q.y, ax: aim.x, ay: aim.y };
    });
    box.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const q = at(e);
      aim.x = clamp(drag.ax + (q.x - drag.sx) * 0.6, -1.1, 1.1);
      aim.y = clamp(drag.ay + (q.y - drag.sy) * 0.6, -1.1, 1.1);
      draw();
      send();
    }); // relative drag, a little slower than your finger, for fine aim
    const up = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const q = at(e);
      if (Math.hypot(q.x - drag.sx, q.y - drag.sy) < 0.02) {
        aim.x = clamp(q.x, -1.1, 1.1);
        aim.y = clamp(q.y, -1.1, 1.1);
        draw();
        send();
      }
      drag = null;
    };
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', () => {
      drag = null;
    });
    const fb = el.querySelector('.skfeel');
    K.pad(el.querySelector('.skpad'), {
      game: 'darts',
      v2: !!K.readSwing2,
      lo: 120,
      hi: 1200 /* real flicks are 770-880 */,
      hint: 'Pinch the phone, lift it up, pull back, flick forward and let go',
      onHold: on => L.g('hold', { on: on ? 1 : 0 }),
      onArm: a => L.g('hold', { on: 1, arm: a }),
      onThrow: t => {
        fb.textContent =
          t.how === 'swing'
            ? `Flick read: power ${Math.round(t.speed * 100)}%`
            : `Swipe power ${Math.round(t.speed * 100)}%`;
        L.g('throw', {
          speed: Math.round(t.speed * 100) / 100,
          line: Math.round((t.line || 0) * 100) / 100,
          rel: t.rel || 0,
          how: t.how,
        });
      },
    });
    requestAnimationFrame(draw);
    setTimeout(draw, 150);
    send();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }
})();
