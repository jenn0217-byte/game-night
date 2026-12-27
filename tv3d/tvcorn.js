/* Made by tools/one-phone-screens.js from public/games/tvcorn.js. Do not edit here. */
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
 * Cornhole on the TV, Wii Sports style. tossed like Wii bowling, real moving and aiming.
 *    TV: a sunny backyard with two real-size boards (three.js, MIT) and bean bag physics (cannon-es,
 *    MIT), loaded only when
 *    this game starts. Bags land, slide, knock each other on and off, sag into the hole. A bag that
 *    hits the grass first is a foul.
 *    Phones: pick a box and line up, then hold the big button and swing the phone underhand (twist to
 *    fade the bag). No motion
 *    sensor (plain http link, or permission off)? Hold and swipe up instead. The server keeps the
 *    score; the TV reports the bags.
 */
(function () {
  const { esc } = L;
  const paint = (el, h) => {
    const hk = h.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_');
    if (el.__hk === hk && el.firstChild) return false;
    el.__hk = hk;
    return L.paint(el, h);
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /*
   * real sizes, metres: board 2 ft x 4 ft, hole 6 in, centre 9 in from the top, front 3 in high, back
   * 12 in high, 27 ft front to front
   */
  const BW = 0.61,
    BL = 1.219,
    FRONT_H = 0.076,
    BACK_H = 0.305,
    SLOPE = Math.asin((BACK_H - FRONT_H) / BL),
    HOLE_R = 0.0775,
    HOLE_L = BL - 0.2286;
  const FZ = -8.23; // the far board's front edge; the near board's front edge is the foul line at z = 0
  const HX = 0,
    HZ = FZ - HOLE_L * Math.cos(SLOPE),
    HY = FRONT_H + HOLE_L * Math.sin(SLOPE);
  const BOXX = [-0.72, 0.72],
    REL_Y = 0.95,
    REL_Z = -0.12,
    THETA = (33 * Math.PI) / 180,
    G = 9.82;
  /* the throw, shared by the TV and the phone preview: aim picks the line, the swing picks how far */
  function launch(t) {
    const x0 = BOXX[t.box === 1 ? 1 : 0] + (t.x || 0) * 0.4,
      base = Math.atan2(HX - x0, -(HZ - REL_Z)),
      yaw = base + (t.ang || 0) * 0.11;
    const dh = Math.hypot(HX - x0, HZ - REL_Z),
      dl = clamp(
        dh + 0.05 + ((t.power == null ? 0.5 : t.power) - 0.5) * 3.0,
        2,
        16,
      ) /* a medium toss lands short of the hole and slides up to it */,
      yl = 0.17;
    const v = Math.sqrt((G * dl * dl) / (2 * Math.cos(THETA) ** 2 * (dl * Math.tan(THETA) + (REL_Y - yl))));
    return { x0, yaw, dl, v, lx: x0 + Math.sin(yaw) * dl, lz: REL_Z - Math.cos(yaw) * dl };
  }
  const toBoard = (x, y, z) => {
    const dy = y - FRONT_H,
      dz = z - FZ;
    return { x, y: dy * Math.cos(SLOPE) + dz * Math.sin(SLOPE), z: -dy * Math.sin(SLOPE) + dz * Math.cos(SLOPE) };
  }; // zL 0 = front edge, -BL = back
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (s === 'p2' ? '#FF2D87' : '#1F6BFF');
  const sideOf = (p, id) => (p.sides || []).find(x => x.id === id);
  const sideCol = (S, id) => {
    const x = sideOf(S.pub, id);
    return x && x.col ? x.col : colOf(S, x ? x.members[0] : id);
  };
  const sideName = (S, id) => {
    const x = sideOf(S.pub, id);
    return x ? (x.col ? esc(x.name) : nm(S, x.members[0])) : '';
  };
  const MARK = {
    cornhole: 'CORNHOLE! +3',
    airmail: 'AIRMAIL! +3',
    on: 'On the board +1',
    off: 'Off the board',
    foul: 'Foul',
  };
  const EXTRA = {
    push: 'Pushed one in!',
    knock: 'Knocked it off!',
    oops: 'Oops, pushed theirs in',
    bump: 'Bumped your own off',
  };

  if (!document.getElementById('ch-css')) {
    const st = document.createElement('style');
    st.id = 'ch-css';
    st.textContent = `
.chtv{position:absolute;inset:0;background:#8fd3ff;overflow:hidden;font-family:inherit}
.chtv canvas.chcv{position:absolute;inset:0;width:100%;height:100%;display:block}
.chhud{position:absolute;inset:0;pointer-events:none}
.chload{position:absolute;inset:0;display:grid;place-items:center;font-size:44px;font-weight:900;color:#13314f}
.chban{position:absolute;left:0;top:48px;display:flex;align-items:center;gap:18px;padding:12px 70px 12px 40px;background:linear-gradient(#2c3550,#161c2e);color:#fff;clip-path:polygon(0 0,100% 0,calc(100% - 40px) 100%,0 100%);box-shadow:0 6px 0 rgba(0,0,0,.25);border-left:14px solid var(--pc);animation:chin .45s cubic-bezier(.3,1.4,.5,1) both}
.chban .av{width:72px;height:72px}.chban b{font-size:46px;font-weight:900}.chban span{font-size:26px;font-weight:700;opacity:.85;display:block}
.chban.sm{top:24px;padding:8px 56px 8px 24px}.chban.sm .av{width:52px;height:52px}.chban.sm b{font-size:32px}.chban.sm span{font-size:20px}
.chban .av,.chrow .av{flex:none;overflow:hidden;display:grid}.chban .av>*,.chrow .av>*{width:100%!important;height:100%!important}
.chsb{position:absolute;right:28px;top:24px;display:flex;gap:10px;padding:12px;border-radius:20px;background:linear-gradient(#c98a4b,#a86a33);box-shadow:0 8px 0 #7a4a20,0 14px 30px rgba(0,0,0,.3)}
.chsb .sd{width:150px;border-radius:12px;background:#1a1f33;color:#fff;text-align:center;padding:6px 6px 10px;border-top:10px solid var(--sc)}
.chsb .sd b{display:block;font-size:20px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chsb .sd em{display:block;font-style:normal;font-size:76px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
.chsb .sd.lead em{color:#FFC1DA}
.chsb .bg{display:flex;gap:5px;justify-content:center;margin-top:6px}.chsb .bg i{width:20px;height:20px;border-radius:5px;background:var(--sc);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}.chsb .bg i.used{opacity:.18}
.chsb .tg{position:absolute;left:0;right:0;bottom:-34px;text-align:center;font-size:20px;font-weight:900;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.4)}
.chlist{position:absolute;right:28px;top:24px;display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:20px;background:rgba(26,31,51,.9);color:#fff;min-width:300px;box-shadow:0 14px 30px rgba(0,0,0,.3)}
.chlist .chrow{display:flex;align-items:center;gap:10px;font-size:26px;font-weight:900;border-radius:10px;padding:2px 8px}.chlist .chrow.cur{background:color-mix(in srgb,var(--pc) 40%,transparent)}
.chlist .chrow .av{width:40px;height:40px}.chlist .chrow em{margin-left:auto;font-style:normal;font-size:34px}.chlist small{font-size:18px;opacity:.8;text-align:center}
.chprompt{position:absolute;left:50%;bottom:40px;transform:translateX(-50%);display:flex;align-items:center;gap:20px;padding:14px 36px 14px 18px;border-radius:999px;background:rgba(255,255,255,.95);color:#1c2540;font-size:34px;font-weight:900;box-shadow:0 8px 0 rgba(0,0,0,.18),0 12px 30px rgba(0,0,0,.3);white-space:nowrap;animation:chup .4s both}
.chprompt .ph{width:56px;height:84px;border-radius:12px;background:#1c2540;position:relative;flex:none}.chprompt .ph:after{content:"";position:absolute;inset:8px 6px 16px;border-radius:5px;background:var(--acc,#ff9f1c)}
.chprompt.go{background:#FFC1DA}.chprompt.go .ph{animation:chswing .8s ease-in-out infinite;transform-origin:50% 0}
.chmark{position:absolute;left:50%;top:25%;transform:translate(-50%,-50%);font-size:170px;font-weight:900;letter-spacing:2px;color:#ff9f1c;-webkit-text-stroke:10px #fff;paint-order:stroke fill;text-shadow:0 12px 0 rgba(10,30,80,.3);white-space:nowrap;animation:chmark .7s cubic-bezier(.3,1.7,.5,1) both}
.chmark.airmail{color:#2f7df6}.chmark.on{color:#2bb673;font-size:120px}.chmark.off,.chmark.foul{color:#6b778f;font-size:110px}
.chextra{position:absolute;left:50%;top:calc(30% + 120px);transform:translateX(-50%);padding:10px 30px;border-radius:999px;background:#1c2540;color:#FFC1DA;font-size:40px;font-weight:900;white-space:nowrap;animation:chup .5s .2s both}
.chreact{position:absolute;left:30px;bottom:0;width:330px;height:460px;animation:chpop .5s both}.chreact .fig{width:100%;height:100%}
.chtally{position:absolute;left:50%;bottom:36px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;padding:18px 34px;border-radius:28px;background:rgba(255,255,255,.96);color:#1c2540;box-shadow:0 12px 34px rgba(0,0,0,.35);animation:chup .45s both}
.chtally .sd{text-align:center;min-width:180px}.chtally .sd b{display:block;font-size:26px;font-weight:900;color:var(--sc)}.chtally .sd em{display:block;font-style:normal;font-size:64px;font-weight:900;line-height:1.05}
.chtally .sd span{font-size:18px;font-weight:800;opacity:.7}.chtally .mid{font-size:34px;font-weight:900;text-align:center;max-width:520px}.chtally .mid small{display:block;font-size:22px;opacity:.75}
.chtally .four{display:block;color:#ff2d87;font-size:30px}
.chsetup{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:14px;padding:36px 70px;border-radius:40px;background:rgba(255,255,255,.94);color:#1c2540;box-shadow:0 18px 60px rgba(0,0,0,.35);animation:chup2 .5s both}
.chsetup h1{font-size:96px;margin:0;font-weight:900;color:#ff9f1c;-webkit-text-stroke:3px #fff}.chsetup p{font-size:30px;font-weight:700;margin:0;text-align:center}
.chsetup .tms{display:flex;gap:40px}.chsetup .tm{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 18px;border-radius:24px;border:5px solid var(--sc)}.chsetup .tm b{font-size:28px;font-weight:900;color:var(--sc)}
.chsetup .ppl{display:flex;gap:14px}.chsetup .ppl .fig{width:96px;height:132px}.chsetup .ppl div{text-align:center;font-weight:900;font-size:20px}
.chsetup .pill{font-size:28px}
@keyframes chin{from{transform:translateX(-110%)}}@keyframes chup{from{transform:translate(-50%,60px);opacity:0}}@keyframes chup2{from{transform:translate(-50%,-40%);opacity:0}}
@keyframes chmark{from{transform:translate(-50%,-50%) scale(.3);opacity:0}}@keyframes chswing{0%,100%{transform:rotate(30deg)}50%{transform:rotate(-40deg)}}@keyframes chpop{from{transform:translateY(80px);opacity:0}}

.chc{flex:1;display:flex;flex-direction:column;gap:10px;min-height:0;user-select:none;-webkit-user-select:none}
.chhd{display:flex;justify-content:space-between;align-items:baseline}.chhd b{font-size:24px;font-weight:900}.chhd span{font-size:15px;font-weight:800;opacity:.7}
.chmid{display:flex;gap:10px;flex:1;min-height:120px}
.chview{flex:1;position:relative;border-radius:18px;overflow:hidden;background:#5cae4a;touch-action:none}.chview canvas{position:absolute;inset:0;width:100%;height:100%}
.chctl{display:flex;flex-direction:column;gap:8px;width:42%}.chctl small{font-size:13px;font-weight:800;opacity:.7;text-align:center}
.chctl .two{display:flex;gap:8px}.chctl button{flex:1;height:54px;border:0;border-radius:16px;font:900 26px system-ui;background:rgba(127,127,127,.18);color:inherit;touch-action:none}
.chctl button:active{transform:translateY(2px)}.chctl button.box{font-size:17px;height:44px}
.chpad{position:relative;height:180px;border-radius:26px;background:linear-gradient(#ffae3a,#f08a00);color:#3a2300;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none;box-shadow:0 7px 0 #a65f00}
.chpad b{font-size:40px;font-weight:900;letter-spacing:1px}.chpad span{font-size:15px;font-weight:800;opacity:.9;text-align:center;padding:0 14px}
.chpad.dn{background:linear-gradient(#ffd84a,#f5b800);box-shadow:0 3px 0 #a87d00;transform:translateY(4px)}.chpad.off{opacity:.45}
.chbags{display:flex;gap:6px;justify-content:center}.chbags i{width:22px;height:22px;border-radius:6px;background:var(--sc)}.chbags i.used{opacity:.2}
.chmo{font-size:14px;font-weight:800;text-align:center;opacity:.8}.chmo.on{opacity:1;color:#fff;background:#2bb673;border-radius:12px;padding:6px 10px}.chmo button{margin-top:4px}
.chlist2{display:flex;flex-direction:column;gap:6px;width:100%;max-width:340px;margin-top:8px}.chlist2 div{display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px}.chlist2 div b{margin-left:auto}.chlist2 .av{width:30px;height:30px}
.chopt{display:flex;gap:8px;flex-wrap:wrap}.chopt .btn{flex:1;min-width:28%}
.chteam{display:flex;flex-direction:column;gap:6px;margin-top:8px}.chteam button{display:flex;align-items:center;gap:10px;border:0;border-radius:14px;padding:6px 10px;font:800 17px system-ui;background:rgba(127,127,127,.12);color:inherit;border-left:8px solid var(--sc)}.chteam button .av{width:30px;height:30px}.chteam button em{margin-left:auto;font-style:normal;font-size:14px;opacity:.75}
.chpad{flex-direction:row!important;gap:10px;padding:0 12px;text-align:left}.chpad b{display:block}.chpad span{display:block}
.chgrip{flex:none;width:84px;height:84px;display:block}.chgrip svg{width:100%;height:100%}.chpad.dn .chgrip{animation:chswing .9s ease-in-out infinite;transform-origin:70% 20%}@keyframes chswing{0%,100%{transform:rotate(-30deg)}50%{transform:rotate(30deg)}}
`;
    document.head.appendChild(st);
  }

  /* the TV backyard */
  let LIBS = null,
    W = null;
  const libs = () =>
    LIBS ||
    (LIBS = Promise.all([import('../c3d/vendor/three.module.min.js'), import('./vendor/cannon-es.js')]).then(([T, C]) => ({
      T,
      C,
    })));
  window.__ch = () => W;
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
  const star = (c, x, y, r, col) => {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        rr = i % 2 ? r * 0.45 : r;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
  };
  function boardTex(T, a, b) {
    // our own deck art: two-tone stripes, a ring and stars round the hole
    return canvasTex(T, 512, 1024, (c, w, h) => {
      c.fillStyle = '#e9c48b';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) {
        c.fillStyle = `rgba(150,95,40,${0.05 + (i % 4) * 0.025})`;
        c.fillRect(0, (i * 397) % h, w, 3 + (i % 3) * 3);
      }
      c.save();
      c.beginPath();
      c.rect(0, h * 0.42, w, h * 0.58);
      c.clip();
      c.fillStyle = a;
      c.fillRect(0, 0, w, h);
      c.fillStyle = b;
      for (let k = -6; k < 12; k++) {
        c.beginPath();
        c.moveTo(k * 140, h);
        c.lineTo(k * 140 + 70, h);
        c.lineTo(k * 140 + 70 + 600, h * 0.42);
        c.lineTo(k * 140 + 600, h * 0.42);
        c.fill();
      }
      c.restore();
      c.fillStyle = '#fff';
      c.fillRect(0, h * 0.42 - 8, w, 16);
      const hy = ((BL - HOLE_L) / BL) * h;
      c.strokeStyle = a;
      c.lineWidth = 22;
      c.beginPath();
      c.arc(w / 2, hy, (HOLE_R / BW) * w + 30, 0, 7);
      c.stroke();
      star(c, w * 0.16, hy, 34, b);
      star(c, w * 0.84, hy, 34, b);
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.font = '900 64px system-ui';
      c.textAlign = 'center';
      c.save();
      c.translate(w / 2, h * 0.74);
      c.rotate((-Math.PI / 2) * 0);
      c.fillText('★ ★ ★', 0, 0);
      c.restore();
    });
  }
  function grassTex(T) {
    return canvasTex(
      T,
      512,
      512,
      (c, w, h) => {
        for (let i = 0; i < 8; i++) {
          c.fillStyle = i % 2 ? '#62b84a' : '#58ad42';
          c.fillRect(0, (i * h) / 8, w, h / 8);
        }
        for (let i = 0; i < 2600; i++) {
          c.fillStyle = `rgba(${i % 3 ? 30 : 120},${120 + (i % 7) * 10},30,.25)`;
          c.fillRect((i * 137) % w, (i * 251) % h, 2, 5);
        }
      },
      true,
    );
  }
  function skyTex(T) {
    return canvasTex(T, 64, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#3e9df0');
      g.addColorStop(0.55, '#9fd8ff');
      g.addColorStop(1, '#e8f7ff');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    });
  }
  function cloudTex(T) {
    return canvasTex(T, 256, 128, (c, w, h) => {
      c.fillStyle = '#fff';
      for (const [x, y, r] of [
        [70, 80, 40],
        [120, 60, 52],
        [175, 78, 40],
        [100, 92, 34],
        [150, 95, 30],
      ]) {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
    });
  }
  function bagTex(T, col) {
    return canvasTex(T, 256, 256, (c, w, h) => {
      c.fillStyle = col;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 4) {
        c.fillStyle = i % 8 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)';
        c.fillRect(i, 0, 2, h);
        c.fillRect(0, i, w, 2);
      }
      c.strokeStyle = 'rgba(255,255,255,.75)';
      c.lineWidth = 5;
      c.setLineDash([12, 9]);
      c.strokeRect(18, 18, w - 36, h - 36);
      c.setLineDash([]);
      star(c, w / 2, h / 2, 42, 'rgba(255,255,255,.85)');
    });
  }
  function bagGeo(T) {
    // a soft pillow, puffed in the middle
    const g = new T.BoxGeometry(0.152, 0.036, 0.152, 10, 2, 10),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        nx = x / 0.076,
        nz = z / 0.076,
        m = Math.max(Math.abs(nx), Math.abs(nz));
      p.setY(i, y * (1 - 0.55 * m ** 3));
      const k = 1 - 0.07 * Math.abs(nx * nz);
      p.setX(i, x * k);
      p.setZ(i, z * k);
    }
    g.computeVertexNormals();
    return g;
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

  function boardMesh(T, mats) {
    // local frame: top surface at y 0, front edge at z 0, back at z -BL
    const g = new T.Group(),
      top = new T.Mesh(new T.BoxGeometry(BW, 0.019, BL), [
        mats.edge,
        mats.edge,
        mats.top,
        mats.edge,
        mats.edge,
        mats.edge,
      ]);
    top.position.set(0, -0.0095, -BL / 2);
    // cut the hole: a dark disc that reads as the opening, and a short tube inside
    const hole = new T.Mesh(new T.CircleGeometry(HOLE_R, 40), new T.MeshBasicMaterial({ color: '#0b0d14' }));
    hole.rotation.x = -Math.PI / 2;
    hole.position.set(0, 0.0012, -HOLE_L);
    g.add(hole);
    const tube = new T.Mesh(
      new T.CylinderGeometry(HOLE_R, HOLE_R, 0.08, 32, 1, true),
      new T.MeshStandardMaterial({ color: '#2a1d10', side: T.BackSide }),
    );
    tube.position.set(0, -0.04, -HOLE_L);
    g.add(tube);
    top.castShadow = true;
    top.receiveShadow = true;
    g.add(top);
    for (const s of [-1, 1]) {
      const r = new T.Mesh(new T.BoxGeometry(0.02, 0.065, BL), mats.frame);
      r.position.set(s * (BW / 2 - 0.01), -0.05, -BL / 2);
      r.castShadow = true;
      g.add(r);
    }
    const fr = new T.Mesh(new T.BoxGeometry(BW, 0.065, 0.02), mats.frame);
    fr.position.set(0, -0.05, -0.01);
    g.add(fr);
    const bk = new T.Mesh(new T.BoxGeometry(BW, 0.065, 0.02), mats.frame);
    bk.position.set(0, -0.05, -BL + 0.01);
    g.add(bk);
    for (const s of [-1, 1]) {
      const leg = new T.Mesh(new T.BoxGeometry(0.04, 0.3, 0.06), mats.frame);
      leg.position.set(s * (BW / 2 - 0.05), -0.17, -BL + 0.06);
      leg.rotation.x = -SLOPE;
      leg.castShadow = true;
      g.add(leg);
    }
    g.rotation.x = SLOPE;
    return g;
  }

  function build(el, T, C) {
    const cv = el.querySelector('canvas.chcv');
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.0;
    R.autoClear = false;
    const scene = Object.assign(new T.Scene(), { __aw: 1 });
    scene.fog = new T.Fog('#cdeeff', 30, 80);
    const SCN1 = window.SCN ? SCN : null;
    if (SCN1) {
      SCN1.sky(T, scene, { r: 170, seed: 12, clouds: 9 });
      scene.fog.near = 60;
      scene.fog.far = 220;
    }
    const sky = new T.Mesh(
      new T.SphereGeometry(90, 24, 12),
      new T.MeshBasicMaterial({ map: skyTex(T), side: T.BackSide, fog: false }),
    );
    if (!SCN1) scene.add(sky);
    const cam = new T.PerspectiveCamera(36, 16 / 9, 0.05, 200),
      pip = new T.PerspectiveCamera(30, 0.75, 0.05, 30);
    scene.add(new T.HemisphereLight('#ffffff', '#6a8a40', 1.5));
    const sun = new T.DirectionalLight('#fff6e0', 2.6);
    sun.position.set(4, 9, -1);
    sun.target.position.set(0, 0, -4);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 11, bottom: -11, near: 0.5, far: 34 });
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    scene.add(sun, sun.target);
    try {
      window.GFIN && GFIN(T, R, scene, { ds: 1.4, env: 0.16 });
    } catch (e) {
      console.warn('gfin', e);
    }
    const grass = new T.Mesh(
      new T.PlaneGeometry(80, 80),
      new T.MeshStandardMaterial({ map: grassTex(T), roughness: 1 }),
    );
    grass.material.map.repeat.set(20, 20);
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    scene.add(grass);
    const pitchM = new T.MeshStandardMaterial({ color: window.GFIN ? '#ffffff' : '#7cc760', roughness: 1 });
    if (window.GFIN) {
      pitchM.map = canvasTex(T, 256, 1024, (x, w, h) => {
        for (let i = 0; i < 12; i++) {
          x.fillStyle = i % 2 ? '#72ba55' : '#7cc45f';
          x.fillRect(0, (i * h) / 12, w, h / 12 + 1);
        }
        for (let i = 0; i < 2600; i++) {
          x.fillStyle = Math.random() < 0.5 ? 'rgba(40,96,34,.09)' : 'rgba(210,245,160,.1)';
          x.fillRect(Math.random() * w, Math.random() * h, 1.6, 4 + Math.random() * 5);
        }
      });
      pitchM.map.anisotropy = 8;
    }
    const lane = new T.Mesh(new T.PlaneGeometry(3.4, 12), pitchM);
    lane.rotation.x = -Math.PI / 2;
    lane.position.set(0, 0.002, -4.1);
    lane.receiveShadow = true;
    scene.add(lane);
    const mats = {
      top: null,
      edge: new T.MeshStandardMaterial({ color: '#d9b27a', roughness: 0.5 }),
      frame: new T.MeshStandardMaterial({ color: '#b78450', roughness: 0.7 }),
    };
    mats.top = new T.MeshPhysicalMaterial({
      map: boardTex(T, '#1F6BFF', '#FF2D87'),
      roughness: 0.35,
      clearcoat: 0.8,
      clearcoatRoughness: 0.15,
    });
    const far = boardMesh(T, mats);
    far.position.set(0, FRONT_H, FZ);
    scene.add(far);
    const near = boardMesh(T, mats),
      nearG = new T.Group();
    near.position.set(0, FRONT_H, 0);
    nearG.add(near);
    nearG.rotation.y = Math.PI;
    scene.add(nearG); // the thrower's own board, facing the far one
    // pitcher's boxes and foul lines, chalked on the grass
    const chalk = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 });
    for (const zz of [0, FZ])
      for (const s of [-1, 1]) {
        const l = new T.Mesh(new T.PlaneGeometry(0.04, 1.25), chalk);
        l.rotation.x = -Math.PI / 2;
        l.position.set(s * 1.22, 0.004, zz + (zz ? -0.6 : 0.6));
        scene.add(l);
      }
    for (const zz of [0, FZ]) {
      const l = new T.Mesh(new T.PlaneGeometry(2.48, 0.04), chalk);
      l.rotation.x = -Math.PI / 2;
      l.position.set(0, 0.004, zz);
      scene.add(l);
    }
    // backyard: fence, trees, string lights, pennants, clouds
    const fenceM = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
    for (let x = -12; x <= 12; x += 0.32) {
      const p = new T.Mesh(new T.BoxGeometry(0.12, 1.1, 0.04), fenceM);
      p.position.set(x, 0.55, -14);
      p.castShadow = true;
      scene.add(p);
    }
    for (const y of [0.35, 0.8]) {
      const r = new T.Mesh(new T.BoxGeometry(24, 0.08, 0.04), fenceM);
      r.position.set(0, y, -14.05);
      scene.add(r);
    }
    const trunkM = new T.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.9 }),
      leafM = [
        new T.MeshStandardMaterial({ color: '#3f9a3a', roughness: 0.9 }),
        new T.MeshStandardMaterial({ color: '#4fb245', roughness: 0.9 }),
      ];
    if (SCN1) {
      const Q = SCN1.rng(31),
        tr = [
          [-6, -16.4, 1.4],
          [-3.4, -18.4, 1.1],
          [4.5, -16.9, 1.3],
          [8.2, -14.5, 1.2],
          [-9.2, -10, 1.35],
          [9.6, -7, 1.4],
          [-9.8, -3, 1.2],
          [10, 0, 1.2],
          [1.6, -20, 1.3],
        ].map(([x, z, s], i) => ({ x, z, h: 3.5 * s, k: [0, 2, 0, 1, 0, 0, 1, 0, 2][i] }));
      for (let i = 0; i < 26; i++) {
        const a = (i / 25) * 2 - 1;
        tr.push({
          x: a * 36,
          z: -24 - Q() * 11 + Math.abs(a) * 5,
          h: 4.6 + Q() * 2.6,
          k: i % 4 === 2 ? 2 : i % 6 === 1 ? 1 : 0,
        });
      }
      SCN1.trees(T, scene, tr, { near: 22 });
      const bs = [];
      for (let i = 0; i < 15; i++) bs.push([-11.5 + i * 1.64 + Q() * 0.5, -13.45 + Q() * 0.2, 0.42 + Q() * 0.2]);
      for (const s of [-1, 1])
        for (let i = 0; i < 5; i++) bs.push([s * (6.6 + Q() * 1.6), -11.5 + i * 2.6 + Q(), 0.5 + Q() * 0.3]);
      SCN1.bushes(T, scene, bs);
      const fl = [];
      for (let i = 0; i < 520; i++) {
        const s = Q() < 0.5 ? 1 : -1;
        fl.push(
          i < 170
            ? [-11 + Q() * 22, -12.9 + Q() * 1.1, 0.9 + Q() * 0.7]
            : [s * (2.5 + Q() * Q() * 8), 1.5 - Q() * 14, 0.6 + Q() * 0.7],
        );
      }
      SCN1.flora(T, scene, fl, { flowers: 0.34 });
    }
    for (const [x, z, s] of SCN1
      ? []
      : [
          [-6, -16, 1.4],
          [-3.5, -18, 1.1],
          [4.5, -16.5, 1.3],
          [7.5, -13, 1.0],
          [-8, -9, 1.2],
          [8.5, -6, 1.3],
          [-8.5, -2, 1.0],
          [9, 1, 1.1],
          [2, -19, 1.2],
        ]) {
      const t = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.16 * s, 1.4 * s, 8), trunkM);
      t.position.set(x, 0.7 * s, z);
      t.castShadow = true;
      scene.add(t);
      for (let k = 0; k < 3; k++) {
        const b = new T.Mesh(new T.SphereGeometry((0.9 - k * 0.18) * s, 14, 10), leafM[k % 2]);
        b.position.set(x + (k - 1) * 0.3 * s, (1.7 + k * 0.55) * s, z + (k % 2) * 0.2);
        b.castShadow = true;
        scene.add(b);
      }
    }
    const poleM = new T.MeshStandardMaterial({ color: '#6b4a2c' }),
      bulbs = [];
    for (const s of [-1, 1])
      for (const z of [1.5, -9.8]) {
        const p = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 3, 8), poleM);
        p.position.set(s * 3.6, 1.5, z); /* out of the thrower's view */
        scene.add(p);
      }
    for (const s of [-1, 1])
      for (let i = 0; i <= 24; i++) {
        const k = i / 24,
          z = 1.5 + (-9.8 - 1.5) * k,
          y = 2.95 - Math.sin(k * Math.PI) * 0.5;
        const b = new T.Mesh(
          new T.SphereGeometry(0.05, 8, 6),
          new T.MeshBasicMaterial({ color: ['#ffd84a', '#ff6b9a', '#4fd1c5', '#ffffff'][i % 4] }),
        );
        b.position.set(s * 3.6, y, z);
        scene.add(b);
        bulbs.push(b);
      }
    const flagCols = ['#1F6BFF', '#FF2D87', '#FFD84A', '#2BB673', '#FF9F1C'];
    for (let i = 0; i < 18; i++) {
      const k = i / 17,
        x = -3.6 + 7.2 * k,
        y = 3.0 - Math.sin(k * Math.PI) * 0.45;
      const f = new T.Mesh(new T.ConeGeometry(0.09, 0.22, 3), new T.MeshStandardMaterial({ color: flagCols[i % 5] }));
      f.rotation.x = Math.PI;
      f.position.set(x, y - 0.12, -11.5);
      scene.add(f);
    }
    const cl = cloudTex(T);
    for (let i = 0; i < (SCN1 ? 0 : 9); i++) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: cl, fog: false, transparent: true, opacity: 0.95 }));
      s.scale.set(12, 6, 1);
      s.position.set(-40 + i * 10, 18 + (i % 3) * 4, -60 + (i % 2) * 10);
      scene.add(s);
    }
    const chairs = [
      ['#FF2D87', -3.2, 2.6],
      ['#FFD84A', 3.2, 2.4],
      ['#4FA3FF', -3.4, -3],
      ['#2BB673', 3.4, -4],
    ];
    {
      /* real folding lawn chairs that stand on the grass (they were a loose seat and back in the air) */
      const fr = new T.MeshStandardMaterial({ color: '#F4F1EE', roughness: 0.45, metalness: 0.15 }),
        tube = (g, x1, y1, z1, x2, y2, z2) => {
          const a = new T.Vector3(x1, y1, z1),
            b = new T.Vector3(x2, y2, z2),
            d = b.clone().sub(a),
            m = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, d.length(), 8), fr);
          m.position.copy(a).addScaledVector(d, 0.5);
          m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
          m.castShadow = true;
          g.add(m);
        };
      for (const [c, x, z] of chairs) {
        const g = new T.Group(),
          m = new T.MeshStandardMaterial({ color: c, roughness: 0.7 }),
          lt = new T.MeshStandardMaterial({ color: new T.Color(c).lerp(new T.Color('#fff'), 0.55), roughness: 0.7 });
        for (let k = 0; k < 5; k++) {
          const st = new T.Mesh(new T.BoxGeometry(0.1, 0.025, 0.5), k % 2 ? lt : m);
          st.position.set(-0.22 + k * 0.11, 0.4, 0);
          st.castShadow = st.receiveShadow = true;
          g.add(st);
          const bk = new T.Mesh(new T.BoxGeometry(0.1, 0.56, 0.025), k % 2 ? lt : m);
          bk.position.set(-0.22 + k * 0.11, 0.71, 0.33);
          bk.rotation.x = 0.26;
          bk.castShadow = true;
          g.add(bk);
        }
        for (const sx of [-0.29, 0.29]) {
          tube(g, sx, 0, 0.3, sx, 0.62, -0.24);
          tube(g, sx, 0, -0.28, sx, 0.4, 0.25);
          tube(g, sx, 0.4, 0.25, sx, 1.0, 0.41);
          tube(g, sx, 0.4, -0.26, sx, 0.4, 0.26);
          const arm = new T.Mesh(new T.BoxGeometry(0.07, 0.03, 0.52), fr);
          arm.position.set(sx, 0.63, 0.02);
          arm.castShadow = true;
          g.add(arm);
        }
        tube(g, -0.29, 1.0, 0.41, 0.29, 1.0, 0.41);
        tube(g, -0.29, 0.4, -0.26, 0.29, 0.4, -0.26);
        tube(g, -0.29, 0.02, 0.3, 0.29, 0.02, 0.3);
        g.position.set(x, 0, z);
        g.rotation.y = x < 0 ? -0.45 : 0.45;
        g.scale.setScalar(1.15);
        scene.add(g);
      }
    }

    /* physics */
    const world = new C.World({ gravity: new C.Vec3(0, -G, 0) });
    world.broadphase = new C.NaiveBroadphase();
    world.allowSleep = true;
    world.solver.iterations = 18;
    const M = {
      bag: new C.Material('bag'),
      board: new C.Material('board'),
      grass: new C.Material('grass'),
      slide: new C.Material('slide'),
    };
    world.addContactMaterial(new C.ContactMaterial(M.slide, M.board, { friction: 0, restitution: 0 }));
    world.addContactMaterial(new C.ContactMaterial(M.slide, M.bag, { friction: 0.55, restitution: 0 }));
    world.addContactMaterial(new C.ContactMaterial(M.slide, M.grass, { friction: 0.9, restitution: 0 })); // a sliding bag
    world.addContactMaterial(new C.ContactMaterial(M.bag, M.board, { friction: 0.3, restitution: 0 }));
    world.addContactMaterial(new C.ContactMaterial(M.bag, M.bag, { friction: 0.55, restitution: 0 }));
    world.addContactMaterial(new C.ContactMaterial(M.bag, M.grass, { friction: 0.9, restitution: 0 }));
    const ground = new C.Body({ mass: 0, material: M.grass, shape: new C.Plane() });
    ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    world.addBody(ground);
    const board = new C.Body({ mass: 0, material: M.board });
    const H = 0.03; // top boxes, thick enough that a fast bag cannot pass through
    const addB = (x0, x1, z0, z1) =>
      board.addShape(
        new C.Box(new C.Vec3((x1 - x0) / 2, H, (z1 - z0) / 2)),
        new C.Vec3((x0 + x1) / 2, -H, (z0 + z1) / 2),
      );
    const hz0 = -HOLE_L - HOLE_R,
      hz1 = -HOLE_L + HOLE_R;
    addB(-BW / 2, BW / 2, hz1, 0);
    addB(-BW / 2, BW / 2, -BL, hz0);
    const NS = 12;
    for (let i = 0; i < NS; i++) {
      const a = hz0 + ((hz1 - hz0) * i) / NS,
        b = hz0 + ((hz1 - hz0) * (i + 1)) / NS,
        m = Math.max(Math.abs(a + HOLE_L), Math.abs(b + HOLE_L)),
        w = Math.sqrt(Math.max(0, HOLE_R * HOLE_R - m * m));
      addB(-BW / 2, -w, a, b);
      addB(w, BW / 2, a, b);
    }
    board.position.set(0, FRONT_H, FZ);
    board.quaternion.setFromAxisAngle(new C.Vec3(1, 0, 0), SLOPE);
    world.addBody(board);
    const nearB = new C.Body({ mass: 0, material: M.board, shape: new C.Box(new C.Vec3(BW / 2, 0.1, BL / 2)) });
    nearB.position.set(0, 0.09, (BL / 2) * Math.cos(SLOPE));
    world.addBody(nearB);
    const bagG = bagGeo(T),
      blob = new T.Mesh(
        new T.CircleGeometry(0.09, 20),
        new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.25, depthWrite: false }),
      );
    blob.rotation.x = -Math.PI / 2;
    blob.visible = false;
    scene.add(blob);
    const ring = new T.Mesh(
      new T.RingGeometry(0.07, 0.1, 32),
      new T.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        depthTest: false,
      }),
    );
    ring.renderOrder = 5;
    ring.visible = false;
    scene.add(ring);
    const guide = new T.Mesh(
      new T.PlaneGeometry(0.05, 4),
      new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false }),
    );
    guide.rotation.x = -Math.PI / 2;
    scene.add(guide);
    const armG = new T.Group(),
      sleeve = new T.Mesh(
        new T.CapsuleGeometry(0.05, 0.27, 6, 12),
        new T.MeshStandardMaterial({ color: '#1F6BFF', roughness: 0.6 }),
      ),
      hand = new T.Mesh(
        new T.SphereGeometry(0.055, 14, 10),
        new T.MeshStandardMaterial({ color: '#f3c9a8', roughness: 0.7 }),
      );
    sleeve.position.y = -0.17;
    hand.position.y = -0.36;
    sleeve.castShadow = hand.castShadow = true;
    armG.add(sleeve, hand);
    armG.visible = false;
    armG.renderOrder = 3;
    scene.add(armG); // the thrower's arm: it holds the bag and copies the phone swing
    const handBag = new T.Mesh(bagG, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }));
    handBag.castShadow = true;
    handBag.visible = false;
    scene.add(handBag);
    W = {
      T,
      C,
      R,
      scene,
      cam,
      pip,
      world,
      M,
      ground,
      board,
      nearB,
      bagG,
      armG,
      sleeve,
      handBag,
      armA: -55,
      armT: 0,
      live: false,
      holdT0: 0,
      bags: new Map(),
      mats: new Map(),
      blob,
      ring,
      guide,
      bulbs,
      el,
      cv,
      spr: {},
      tex: new Map(),
      mode: 'setup',
      camP: new T.Vector3(0, 2, 4),
      camL: new T.Vector3(0, 0.3, -9),
      aim: { x: 0, ang: 0, box: 0 },
      hold: false,
      fly: null,
      k: -1,
      innKey: '',
      last: performance.now(),
    };
    W.raf = requestAnimationFrame(loop);
    return W;
  }

  /* bags */
  function bagMat(col, st) {
    const k = col + '|' + (st || '');
    let m = W.mats.get(k);
    if (!m) {
      m =
        st && window.GNGI
          ? GNGI.bagMats(W.T, col, st, canvasTex)
          : new W.T.MeshStandardMaterial({ map: bagTex(W.T, col), roughness: 0.95 });
      W.mats.set(k, m);
    }
    return m;
  }
  function giBag(S, seat, col) {
    const g =
      window.GNGI && seat ? GNGI.forSeat(S, seat, 'corn', col, sideColS, S && S.pub && S.pub.mode === 'teams') : null;
    return g && g.st ? g : { st: '', col };
  }
  function sideColS(S, s) {
    try {
      const p = S.pub,
        x = (p.sides || []).find(q => (q.members || []).includes(s));
      return x ? x.col : colOf(S, s);
    } catch (_) {
      return colOf(S, s);
    }
  }
  function makeBag(id, col, seat, S) {
    const gb = giBag(S, seat, col);
    col = gb.col;
    const C = W.C,
      b = new C.Body({
        mass: 0.45,
        material: W.M.bag,
        linearDamping: 0.08,
        angularDamping: 0.55,
        allowSleep: true,
        sleepSpeedLimit: 0.05,
        sleepTimeLimit: 0.35,
      });
    for (const [x, z] of [
      [0, 0],
      [0.056, 0],
      [-0.056, 0],
      [0, 0.056],
      [0, -0.056],
      [0.046, 0.046],
      [-0.046, 0.046],
      [0.046, -0.046],
      [-0.046, -0.046],
    ])
      b.addShape(new C.Sphere(0.02), new C.Vec3(x, 0, z));
    const m = new W.T.Mesh(W.bagG, bagMat(col, gb.st));
    m.castShadow = true;
    m.receiveShadow = true;
    W.scene.add(m);
    const B = { id, b, m, on: false, st: 'fly', touch: '', board: false, air: true, foul: false, settleT: 0, landT: 0 };
    b.addEventListener('collide', e => {
      const o = e.body;
      const what = o === W.board ? 'board' : o === W.ground ? 'ground' : o === W.nearB ? 'board2' : 'bag';
      if (!B.touch) {
        B.touch = what;
        B.hitNow = what;
        try {
          window.PP && PP.hit('bag');
        } catch (error) {
          report(error);
        }
        /* hit */ if (what === 'ground') B.foul = true;
      }
      if (what === 'board') B.board = true;
      if (what === 'bag' && W.fly && W.fly.id === id && !B.bagHit) {
        B.bagHit = o;
      }
      if (what !== 'ground') B.air = false;
      try {
        const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
        if (v > 0.6) thud(v, what);
      } catch (error) {
        report(error);
      }
    });
    W.bags.set(id, B);
    return B;
  }
  function addBag(B) {
    if (!B.on) {
      W.world.addBody(B.b);
      B.on = true;
    }
  }
  function dropBag(B) {
    if (B.on) {
      W.world.removeBody(B.b);
      B.on = false;
    }
  }
  function clearBags() {
    for (const B of W.bags.values()) {
      dropBag(B);
      W.scene.remove(B.m);
    }
    W.bags.clear();
  }
  function bagState(B) {
    // where a bag ended up, by the real rules
    if (B.st === 'in') return 'in';
    if (B.foul) return 'foul';
    const p = B.b.position,
      l = toBoard(p.x, p.y, p.z);
    let low = 9;
    for (let i = 0; i < B.b.shapes.length; i++) {
      const w = B.b.quaternion.vmult(B.b.shapeOffsets[i]);
      low = Math.min(low, p.y + w.y - 0.02);
    }
    if (low < 0.012) return 'off'; // touching the grass, even hanging off the board, counts nothing
    if (Math.abs(l.x) < BW / 2 + 0.05 && l.z < 0.04 && l.z > -BL - 0.04 && l.y > -0.06 && l.y < 0.12) return 'on';
    return 'off';
  }

  /* sound: soft bag thuds on wood and grass */
  let lastThud = 0;
  function thud(v, what) {
    const a = L.ac && L.ac();
    if (!a || L.muted) return;
    const now = a.currentTime;
    if (now - lastThud < 0.05) return;
    lastThud = now;
    const vol = clamp(v / 6, 0.05, 0.55) * (what === 'ground' ? 0.5 : 1),
      d = what === 'ground' ? 0.08 : 0.14;
    const b = a.createBuffer(1, Math.floor(a.sampleRate * d), a.sampleRate),
      ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 2.2);
    const s = a.createBufferSource();
    s.buffer = b;
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = what === 'board' || what === 'board2' ? 900 : what === 'bag' ? 500 : 380;
    const g = a.createGain();
    g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination);
    s.start(now);
    if (what === 'board') {
      const o = a.createOscillator(),
        og = a.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(140, now);
      o.frequency.exponentialRampToValueAtTime(70, now + 0.15);
      og.gain.setValueAtTime(vol * 0.7, now);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      o.connect(og).connect(a.destination);
      o.start(now);
      o.stop(now + 0.2);
    }
  }

  /* the thrower and everyone watching, drawn as the players' own characters */
  function figTex(S, s, mood) {
    const svg = (() => {
      try {
        return CH.full(s, mood);
      } catch (_) {
        return '';
      }
    })();
    if (!svg) return Promise.resolve(null);
    const key = svg.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_');
    let pr = W.tex.get(key);
    if (!pr) {
      pr = svgTex(W.T, svg);
      W.tex.set(key, pr);
    }
    return pr;
  }
  function sprite(s) {
    let sp = W.spr[s];
    if (sp) return sp;
    const m = new W.T.SpriteMaterial({ transparent: true, depthWrite: false });
    sp = new W.T.Sprite(m);
    sp.center.set(0.5, 0);
    sp.visible = false;
    sp.renderOrder = 2;
    W.scene.add(sp);
    W.spr[s] = sp;
    return sp;
  }
  function ghostOf(r) {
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
  }
  function setFig(S, s, mood, opt) {
    const g3 = window.GN3DG && GN3DG.fig(W, s, mood, opt);
    if (g3) {
      const o = W.spr[s];
      if (o && o !== g3) o.visible = false;
      W.spr[s] = g3;
      return g3;
    }
    const ghost = !!(opt && opt.ghost),
      sp = sprite(s),
      want = s + mood + (ghost ? 'g' : '');
    sp.userData.want = want;
    figTex(S, s, mood).then(r => {
      if (!r || sp.userData.want !== want) return;
      sp.material.map = ghost ? ghostOf(r) : r.t;
      sp.material.needsUpdate = true;
      const h = (opt && opt.h) || 1.25;
      sp.scale.set(h * r.ar, h, 1);
      sp.visible = true;
    });
    sp.material.opacity = ghost ? 0.5 : 1;
    sp.material.depthTest = !ghost;
    return sp;
  }
  function people(S) {
    // the thrower in their box, the other side in the other box, everyone else on the sideline
    const p = S.pub,
      cur = p.cur,
      P = p.P,
      other = (p.throws || []).find(t => t.seat !== cur && t.side !== p.curSide);
    Object.keys(W.spr).forEach(s => {
      if (!P.includes(s)) W.spr[s].visible = false;
    });
    const ghost = W.mode === 'aim' || W.mode === 'fly',
      box = W.aim.box || 0;
    if (cur) {
      const sp = setFig(
        S,
        cur,
        'happy',
        window.GN3DG && GN3DG.ready && W.mode === 'aim'
          ? { h: 1.25, yaw: Math.PI, ghost: false }
          : { ghost: ghost && W.mode === 'aim', h: 1.25 },
      );
      if (!W.fly || W.fly.done) sp.position.set(BOXX[box] + W.aim.x * 0.4 + (box ? 0.12 : -0.12), 0, 0.45);
    }
    let k = 0;
    P.forEach(s => {
      if (s === cur) return;
      const sp = setFig(S, s, 'happy', { h: 1.05 });
      if (other && s === other.seat) {
        sp.position.set(BOXX[1 - box] * 1.05, 0, 0.75);
        return;
      }
      const side = k % 2 ? 1 : -1,
        row = Math.floor(k / 2);
      sp.position.set(side * (1.75 + row * 0.45), 0, 1.4 - row * 0.9);
      k++;
    });
  }

  /* the arm: shoulder beside the thrower, deg > 0 = backswing, < 0 = forward and up (like TV bowling) */
  function armPos(x, z, deg) {
    const th = (-deg * Math.PI) / 180,
      L2 = 0.45,
      sy = 0.7;
    return { th, sx: x, sy, sz: z - 0.03, hx: x, hy: sy - Math.cos(th) * L2, hz: z - 0.03 - Math.sin(th) * L2 };
  }
  function setArm(x, z, deg, bag) {
    if (window.GN3DG) {
      const s3 = W.fly && !W.fly.done ? W.fly.seat : W.curS,
        hp = GN3DG.arm(W, s3, deg);
      W.arm3 = !!hp;
      if (hp) {
        W.handBag.visible = !!bag;
        if (bag) W.handBag.position.set(hp.x, Math.max(0.05, hp.y - 0.02), hp.z);
        return;
      }
    }
    const a = armPos(x, z, deg);
    W.armG.position.set(a.sx, a.sy, a.sz);
    W.armG.rotation.set(a.th, 0, 0);
    W.handBag.visible = !!bag;
    if (bag) {
      W.handBag.position.set(a.hx, Math.max(0.05, a.hy - 0.04), a.hz);
      W.handBag.rotation.set(a.th * 0.6, 0, 0);
    }
  }
  function armCol(S) {
    const c = sideCol(S, S.pub.curSide);
    if (W.armCol !== c + S.pub.cur) {
      W.armCol = c + S.pub.cur;
      W.sleeve.material.color.set(c);
      const gb = giBag(S, S.pub.cur, c);
      W.handBag.material = bagMat(gb.col, gb.st);
    }
  }
  function throwerX() {
    const b = W.aim.box || 0;
    return BOXX[b] + (W.aim.x || 0) * 0.4;
  }

  /* the toss */
  function startThrow(S, t) {
    const p = S.pub,
      B = W.bags.get(t.id) || makeBag(t.id, sideCol(S, t.side), t.seat, S);
    B.st = 'fly';
    B.touch = '';
    B.foul = false;
    B.board = false;
    B.air = true;
    B.bagHit = null;
    dropBag(B);
    B.m.visible = true;
    const Lc = launch(t);
    W.fly = {
      k: t.k,
      id: t.id,
      t0: performance.now(),
      t: t,
      L: Lc,
      rel: false,
      sim: 0,
      landSim: 0,
      done: false,
      B,
      seat: t.seat,
      live: W.live && t.how === 'swing' && !t.auto,
    };
    W.aim = { x: t.x, ang: t.ang, box: t.box };
    W.mode = 'fly';
    W.guide.visible = false;
    W.ring.visible = false;
    try {
      L.sfx('whoosh');
    } catch (error) {
      report(error);
    }
    if (W.fly.live) {
      W.armA = Math.min(W.armA, -95);
      release();
    } // the player already swung with the phone: let go right now, from the hand
  }
  function release() {
    const f = W.fly,
      B = f.B,
      b = B.b,
      Lc = f.L,
      v = Lc.v,
      ch = Math.cos(THETA) * v;
    b.velocity.set(Math.sin(Lc.yaw) * ch, Math.sin(THETA) * v, -Math.cos(Lc.yaw) * ch);
    b.position.set(Lc.x0, REL_Y, REL_Z);
    b.quaternion.setFromEuler(0, Lc.yaw, 0);
    b.angularVelocity.set(0, 5 + f.t.twist * 7, 0);
    addBag(B);
    b.wakeUp();
    f.rel = true;
    f.relT = performance.now();
    W.handBag.visible = false;
    try {
      L.buzz && L.buzz(10);
    } catch (error) {
      report(error);
    }
  }
  // the last stretch and the slide run at half speed, so everyone can watch where the bag ends up
  const landing = f => (f.rel && f.B.b.position.z < FZ + 1.4 && (!f.landSim || f.sim - f.landSim < 0.45) ? 0.5 : 1);
  function stepFly(dt) {
    const f = W.fly,
      B = f.B,
      b = B.b,
      t = (performance.now() - f.t0) / 1000;
    if (!f.rel) {
      // the wind-up: step to the line, arm swings back and through
      const k = clamp(t / 0.7, 0, 1),
        sp = W.spr[f.seat],
        x = f.L.x0 + (f.t.box ? 0.12 : -0.12);
      if (sp) sp.position.set(x, Math.abs(Math.sin(k * Math.PI * 2)) * 0.03, 0.45 - k * 0.3);
      W.armA = k < 0.2 ? -55 + (k / 0.2) * 55 + (k / 0.2) * 40 : 40 - ((k - 0.2) / 0.8) * 150;
      const z = 0.45 - k * 0.3;
      setArm(f.L.x0, z, W.armA, false);
      const a = armPos(f.L.x0, z, W.armA);
      B.m.position.set(a.hx, Math.max(0.05, a.hy - 0.04), a.hz);
      B.m.quaternion.set(0, 0, 0, 1); // the arm carries the bag back and through
      if (k >= 1) release();
      return;
    }
    const n = Math.min(30, Math.max(1, Math.round(dt / (1 / 300))));
    for (let i = 0; i < n; i++) {
      if (B.st === 'fly' && !B.touch && f.t.twist) {
        const side = new W.C.Vec3(Math.cos(f.L.yaw), 0, Math.sin(f.L.yaw));
        b.applyForce(side.scale(f.t.twist * 0.35 * 0.45), b.position);
      } // the bag fades a little the way it spins
      const pre = b.velocity.clone();
      W.world.step(1 / 300);
      f.sim += 1 / 300;
      for (const X of W.bags.values()) if (X.slide) slideStep(X);
      for (const X of W.bags.values()) {
        // a bean bag soaks up its landing instead of bouncing or skating away
        if (X.hitNow === 'board' && X === B) {
          landSlide(X, pre);
          if (!f.landSim) f.landSim = f.sim;
          X.hitNow = '';
        } // it lands flat and slides up the slick board
        if (X.hitNow) {
          const v = X.b.velocity,
            keep = X.hitNow === 'ground' ? 0.1 : X.hitNow === 'bag' ? 0.3 : 0.27;
          v.set(v.x * keep, Math.min(0, v.y) * 0.1, v.z * keep);
          X.b.angularVelocity.scale(0.3, X.b.angularVelocity);
          X.hitNow = '';
          if (X === B && !f.landSim) f.landSim = f.sim;
        }
        if (X === B && X.bagHit && X.bagHit !== 1) {
          const o = [...W.bags.values()].find(Y => Y.b === X.bagHit);
          if (o && o.st !== 'in' && o.on) {
            o.slide = true;
            o.b.material = W.M.slide;
            o.b.wakeUp();
          }
          X.bagHit = 1;
        } // the hit bag gets shoved along the board
        if (X.on && X.st !== 'in') sag(X);
      }
    }
    const allCalm = [...W.bags.values()].every(
      X =>
        !X.on ||
        X.b.sleepState === W.C.Body.SLEEPING ||
        (X.b.velocity.length() < 0.04 && X.b.angularVelocity.length() < 0.4),
    );
    const since = f.landSim ? f.sim - f.landSim : 0;
    if (!f.done && ((f.landSim && since > 0.6 && allCalm) || since > 4 || f.sim > 7 || b.position.y < -1)) finishFly();
  }
  /*
   * sliding: cannon's friction works per contact point, so a 9-ball bag stopped dead the moment it
   * touched the board. The landing bag is laid flat on the deck keeping its speed along the board (a
   * real bag keeps about a third), then slides with our own friction until it grips; a bag it runs
   * into slides the same way, so bags push each other on and in.
   */
  const MUK = 0.47;
  function landSlide(X, pre) {
    const C = W.C,
      b = X.b,
      N = new C.Vec3(0, Math.cos(SLOPE), Math.sin(SLOPE)),
      vn = pre.dot(N),
      k = 0.36;
    b.velocity.set((pre.x - vn * N.x) * k, (pre.y - vn * N.y) * k, (pre.z - vn * N.z) * k);
    b.angularVelocity.set(0, b.angularVelocity.y * 0.3, 0);
    const p = b.position,
      l = toBoard(p.x, p.y, p.z),
      ly = 0.022;
    p.y = FRONT_H + ly * Math.cos(SLOPE) - l.z * Math.sin(SLOPE);
    p.z = FZ + ly * Math.sin(SLOPE) + l.z * Math.cos(SLOPE);
    const qb = new C.Quaternion().setFromAxisAngle(new C.Vec3(1, 0, 0), SLOPE),
      qy = new C.Quaternion().setFromAxisAngle(new C.Vec3(0, 1, 0), Math.atan2(-b.velocity.x, -b.velocity.z));
    b.quaternion.copy(qb.mult(qy));
    X.slide = true;
    b.material = W.M.slide;
  }
  function slideStep(X) {
    const C = W.C,
      b = X.b,
      N = new C.Vec3(0, Math.cos(SLOPE), Math.sin(SLOPE)),
      v = b.velocity,
      vn = v.dot(N),
      tx = v.x - vn * N.x,
      ty = v.y - vn * N.y,
      tz = v.z - vn * N.z,
      sp = Math.hypot(tx, ty, tz);
    const p = b.position,
      l = toBoard(p.x, p.y, p.z),
      onB = Math.abs(l.x) < BW / 2 && l.z < 0 && l.z > -BL && l.y < 0.06;
    if (!onB || X.st === 'in' || !X.on) return endSlide(X);
    if (X.falling) return;
    const dv = (MUK * G * Math.cos(SLOPE)) / 300;
    if (sp <= dv + 0.02) {
      v.set(vn * N.x, vn * N.y, vn * N.z);
      return endSlide(X);
    }
    const k = (sp - dv) / sp;
    v.set(tx * k + vn * N.x, ty * k + vn * N.y, tz * k + vn * N.z);
    b.angularVelocity.set(0, b.angularVelocity.y * 0.995, 0);
  }
  function endSlide(X) {
    X.slide = false;
    X.b.material = W.M.bag;
  }
  function sag(X) {
    // a floppy bag mostly over the hole slumps in; one that drops through the opening is in
    const p = X.b.position,
      l = toBoard(p.x, p.y, p.z),
      d = Math.hypot(l.x, l.z + HOLE_L);
    if (d < 0.055 && l.y < 0.05 && l.y > -0.04 && X.b.velocity.length() < 1.2) {
      X.b.collisionFilterMask = 0;
      X.falling = true;
    }
    if (X.falling || (d < HOLE_R && l.y < -0.03)) {
      if (X.falling) {
        X.b.velocity.set(0, -1.2, 0);
        X.b.position.y -= 0.004;
      }
      if (l.y < -0.09) {
        X.st = 'in';
        X.falling = false;
        X.b.collisionFilterMask = -1;
        X.inP = [HX + l.x * 0.3, 0.03, HZ - 0.05];
        dropBag(X);
        X.m.visible = false;
        if (W.fly && W.fly.B === X && !X.board) X.air = true;
        else if (W.fly && W.fly.B === X) X.air = false;
        try {
          L.sfx('pop');
        } catch (error) {
          report(error);
        }
      }
    }
  }
  function finishFly() {
    const f = W.fly;
    f.done = true;
    const out = [];
    for (const B of W.bags.values()) {
      const st = bagState(B);
      if (B.st !== 'in') B.st = st;
      if (st === 'foul' && B === f.B) {
        setTimeout(() => {
          if (W && W.bags.get(B.id) === B) {
            dropBag(B);
            B.m.visible = false;
          }
        }, 900);
      } // a foul bag is taken off
      const p = B.st === 'in' ? B.inP || [HX, 0.03, HZ] : [B.b.position.x, B.b.position.y, B.b.position.z],
        q = B.b.quaternion;
      out.push({
        id: B.id,
        st: B.st,
        air: B === f.B && B.st === 'in' && !B.board ? 1 : 0,
        p: p.map(v => Math.round(v * 1000) / 1000),
        q: [q.x, q.y, q.z, q.w].map(v => Math.round(v * 1000) / 1000),
      });
    }
    try {
      L.g('res', { k: f.k, bags: out });
    } catch (error) {
      report(error);
    }
  }

  /* cameras */
  if (!window.GNCR && !document.getElementById('gncrjs')) {
    const q = document.createElement('script');
    q.id = 'gncrjs';
    q.src =
      ((document.currentScript && document.currentScript.src) || './').replace(/[^/]*$/, '') + 'gncrowd.js?v=1';
    document.head.appendChild(q);
  }
  function camTo(px, py, pz, lx, ly, lz) {
    W.camT = [px, py, pz, lx, ly, lz];
  }
  function camUpdate(dt) {
    const f = W.fly,
      now = performance.now(),
      bx = BOXX[W.aim.box || 0] + W.aim.x * 0.4;
    if (W.mode === 'setup' || W.mode === 'end') {
      const t = now / 9000;
      camTo(Math.sin(t) * 3.2, 2.2, 3.6 + Math.cos(t), 0, 0.3, -6);
    } else if (W.mode === 'cheer') {
      const sp = W.spr[W.curS],
        cx = sp ? sp.position.x : bx,
        up = W.cam.aspect < 1.1;
      camTo(cx * 0.7, up ? 1.25 : 1.1, up ? -3.4 : -2.3, cx, up ? 0.72 : 0.66, 0.5);
    } else if (W.mode === 'intro') camTo(bx * 0.6, 1.05, -1.9, bx, 0.75, 0.5);
    else if (W.mode === 'aim') {
      const Lc = launch(Object.assign({ power: 0.5 }, W.aim));
      if (window.GN3DG && GN3DG.ready && W.spr[W.curS] && W.spr[W.curS].visible) {
        const fx = W.spr[W.curS].position.x,
          fz = W.spr[W.curS].position.z;
        for (const k in W.figures3D || {}) if (k !== W.curS) W.figures3D[k].wrap.visible = false;
        {
          const C =
            W.cam.aspect < 1.1
              ? [
                  0.78 * clamp(W.cam.aspect, 0.5, 1),
                  3.0,
                  8,
                ] /* same longer lens as the TV, the far board 1.5x bigger; upright phone */
              : [1.45, 2.95, 7.2];
          /* further back with a longer lens, the far board shows 1.6x bigger; was [1.55, 2.3, 3.5] */ camTo(
            fx + C[0],
            C[1],
            fz + C[2],
            /* closer: you are the thrower */ fx +
              C[0] * (W.cam.aspect < 1.1 ? 1 : 0.6) -
              (W.cam.aspect < 1.1 && fx > 0 ? 0.55 : 0),
            -1.05,
            fz - 10,
          );
        }
      } else camTo(bx * 0.75 + (W.aim.box ? 0.3 : -0.3), 1.6, 2.9, Lc.lx * 0.5, 0.35, HZ + 0.6);
    } else if (
      W.mode === 'fly' &&
      f &&
      window.GN3DG &&
      GN3DG.ready &&
      GN3DG.rec(W, f.seat) &&
      (!f.rel || now - f.relT < 320)
    ) {
      for (const k in W.figures3D || {}) if (k !== f.seat) W.figures3D[k].wrap.visible = false;
    } /* hold the over-shoulder camera through the toss, then follow the bag */
    else if (W.mode === 'fly' && f) {
      /* one cut to right behind the bag, ride along with it, and stop where the board fills the picture */
      const p = f.B.b.position,
        u = W.cam.aspect < 1.1 ? 1.25 : 1,
        near = clamp((p.z - FZ) / 3, 0, 1); /* 1 far away, 0 at the board */
      if (!f.chase) f.chase = W.cutNow = true;
      W.riding = true;
      camTo(
        p.x * 0.6 + 0.3 * u,
        0.95 * u + Math.max(0, p.y - 0.6) * 0.75,
        Math.max(p.z + 1.7 * u, FZ + 1.25 * u),
        p.x * 0.55,
        0.2 + Math.max(0, p.y - 0.2) * 0.75 * near,
        Math.max(p.z - 1.5, HZ + 0.25),
      );
    } else if (W.mode === 'show' && window.GNCR && GNCR.on() && W.showP) {
      const q = W.showP,
        u = W.cam.aspect < 1.1 ? 1.5 : 1;
      camTo(q[0] + 0.42 * u, q[1] + 0.62 * u, q[2] + 1.15 * u, q[0], q[1], q[2]);
    } /* close-up on the bag */
    else if (W.mode === 'show') camTo(1.0, 1.05, FZ + 1.6, 0, 0.18, HZ + 0.35);
    else if (W.mode === 'tally') camTo(0, 2.0, FZ + 1.25, 0, 0.02, FZ + 0.15); // the board sits above the tally card
    const T = W.camT;
    if (!T) return;
    const k = 1 - Math.pow(W.riding ? 1e-7 : 0.002, dt);
    W.riding = false;
    const snap34 = W.cutNow || W.cut;
    if (snap34) {
      W.camP.set(T[0], T[1], T[2]);
      W.camL.set(T[3], T[4], T[5]);
      W.cutNow = false;
      W.cut = false;
    } else {
      W.camP.lerp(new W.T.Vector3(T[0], T[1], T[2]), k);
      W.camL.lerp(new W.T.Vector3(T[3], T[4], T[5]), k);
    }
    {
      const far =
          window.GN3DG &&
          GN3DG.ready &&
          (W.mode === 'aim' || (W.mode === 'fly' && f && (!f.rel || now - f.relT < 320))),
        ft = far ? (W.cam.aspect < 1.1 ? 20.5 : 18.6) : 36,
        df = ft - W.cam.fov;
      if (Math.abs(df) > 0.02) {
        W.cam.fov = snap34 || Math.abs(df) < 0.1 ? ft : W.cam.fov + df * k;
        W.cam.updateProjectionMatrix();
      }
    }
    W.cam.position.copy(W.camP);
    W.cam.lookAt(W.camL);
    W.pip.position.set(0, 2.15, FZ + 0.2);
    W.pip.lookAt(0, 0.16, FZ - 0.62);
  }
  function loop(now) {
    if (!W) return;
    if (!W.el.isConnected) {
      dispose();
      return;
    }
    const dt = clamp((now - W.last) / 1000, 0, 0.1);
    W.last = now;
    const r = W.cv.getBoundingClientRect();
    if (r.width && (!(Math.abs(W.w - r.width) < 0.6) || !(Math.abs(W.h - r.height) < 0.6))) {
      W.w = r.width;
      W.h = r.height;
      W.R.setSize(r.width, r.height, false);
      W.cam.aspect = r.width / r.height;
      W.cam.updateProjectionMatrix();
    }
    if (W.fly && !W.fly.done) stepFly(dt * landing(W.fly));
    else {
      const n = Math.min(10, Math.round(dt / (1 / 300)));
      for (let i = 0; i < n; i++) W.world.step(1 / 300);
      for (const X of W.bags.values()) if (X.on && X.st !== 'in') sag(X);
    }
    for (const B of W.bags.values()) {
      if (B.on) {
        B.m.position.copy(B.b.position);
        B.m.quaternion.copy(B.b.quaternion);
      }
    }
    {
      /* the bag leaves from the hand */ const q = W.fly,
        t = performance.now();
      if (q && q.rel && !q.done) {
        const m = q.B.m;
        if (q.o3 === undefined) {
          q.o3 = W.hP ? W.hP.clone().sub(m.position) : null;
          q.ot = t;
          if (q.o3 && q.o3.length() > 1.8) q.o3 = null;
          W.hP = null;
        }
        const k = 1 - (t - q.ot) / 380,
          e = k * k * (3 - 2 * k);
        if (k > 0) {
          if (q.o3) m.position.addScaledVector(q.o3, e);
          m.rotateX(-0.55 * e);
        }
      } else if (q && !q.rel && q.B.m.visible) (W.hP = W.hP || new W.T.Vector3()).copy(q.B.m.position);
      if (W.handBag.visible) (W.hP = W.hP || new W.T.Vector3()).copy(W.handBag.position);
    }
    const fb = W.fly && W.fly.rel && !W.fly.done ? W.fly.B : null;
    W.gaze = fb && fb.on ? fb.m.position : null;
    W.blob.visible = !!(fb && fb.on && fb.b.position.y > 0.15);
    if (fb) W.blob.position.set(fb.b.position.x, 0.006, fb.b.position.z);
    if (W.mode === 'aim') {
      const Lc = launch(Object.assign({ power: 0.5 }, W.aim));
      W.guide.visible = true;
      W.guide.position.set(Lc.x0 + Math.sin(Lc.yaw) * 2.3, 0.006, REL_Z - Math.cos(Lc.yaw) * 2.3);
      W.guide.rotation.z = -Lc.yaw;
      W.guide.material.opacity = W.hold ? 0.6 : 0.35;
      const l = toBoard(Lc.lx, 0.2, Lc.lz),
        onB = Math.abs(l.x) < BW / 2 && l.z < 0 && l.z > -BL,
        y = onB ? FRONT_H + -l.z * Math.sin(SLOPE) + 0.01 : 0.01;
      W.ring.visible = true;
      W.ring.position.set(Lc.lx, y, Lc.lz);
      W.ring.rotation.set(-Math.PI / 2 + (onB ? SLOPE : 0), 0, 0);
      W.ring.material.opacity = 0.55 + Math.sin(now / 200) * 0.25;
    } else {
      W.guide.visible = false;
      W.ring.visible = false;
    }
    if (W.mode === 'aim' && (!W.fly || W.fly.done)) {
      const sp = W.curS && W.spr[W.curS],
        p = W.hold && W.holdT0 ? clamp((now - W.holdT0) / 900, 0, 1) : 0,
        x = throwerX(),
        z = 0.45 - p * 0.3;
      if (sp) sp.position.set(x + (W.aim.box || 0 ? 0.12 : -0.12), Math.abs(Math.sin(p * Math.PI * 2)) * 0.025, z);
      const tgt = W.hold ? (W.live ? clamp(W.armT, -150, 120) : 0) : -55;
      W.armA += (tgt - W.armA) * (1 - Math.pow(0.0004, dt));
      setArm(x, z, W.armA, true);
    }
    const ff = W.fly;
    if (ff && ff.rel && !ff.g3 && window.GN3DG && GN3DG.ready && GN3DG.rec(W, ff.seat)) {
      ff.g3 = 1;
      GN3DG.freeArm(W, ff.seat);
      GN3DG.act(W, ff.seat, 'toss', { from: 0.6, then: 'stay', yaw: Math.PI });
    }
    if (ff && ff.rel && now - ff.relT < 1400 && !ff.g3) {
      W.armA += (-125 - W.armA) * (1 - Math.pow(0.003, dt));
      setArm(ff.L.x0, 0.15, W.armA, false);
    } // the follow-through
    W.armG.visible = W.mode === 'aim' || (W.mode === 'fly' && !!ff && (!ff.rel || now - ff.relT < 1400));
    if (!W.armG.visible) W.handBag.visible = false;
    if (W.arm3) {
      if (!W.armG.visible && window.GN3DG) {
        GN3DG.freeArm(W, W.curS);
        if (ff) GN3DG.freeArm(W, ff.seat);
        W.arm3 = false;
      }
      W.armG.visible = false;
    }
    W.bulbs.forEach((b, i) => {
      b.material.color.setHSL((i * 0.13 + now / 4000) % 1, 0.9, 0.62);
    });
    camUpdate(dt);
    const w = W.w || 1,
      h = W.h || 1;
    W.R.setScissorTest(false);
    W.R.setViewport(0, 0, w, h);
    W.R.clear();
    (window.GNB && window.GNB(W.T, W.scene), W.R.render(W.scene, W.cam));
    if (window.GNCR) GNCR.frame(W, performance.now());
    if (W.mode === 'aim' || W.mode === 'fly') {
      const pw = Math.round(Math.min(h * 0.3, w * 0.3)),
        ph = Math.round((pw * 4) / 3),
        x = w - pw - 28,
        y = 28;
      W.pip.aspect = pw / ph;
      W.pip.updateProjectionMatrix();
      W.R.setScissorTest(true);
      W.R.setScissor(x - 6, y - 6, pw + 12, ph + 12);
      W.R.setClearColor('#ffffff', 1);
      W.R.clear();
      W.R.setScissor(x, y, pw, ph);
      W.R.setViewport(x, y, pw, ph);
      W.R.shadowMap.autoUpdate = false;
      W.R.render(W.scene, W.pip);
      W.R.shadowMap.autoUpdate = true;
      W.R.setScissorTest(false);
      W.R.setClearColor('#000000', 0);
    }
    W.raf = requestAnimationFrame(loop);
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

  /* follow the server */
  function sync(S) {
    const p = S.pub;
    if (window.GNCR && p.phase !== 'show') GNCR.stop(W);
    if (p.phase === 'setup') {
      W.mode = 'setup';
      Object.values(W.spr).forEach(s => {
        s.visible = false;
      });
      clearBags();
      return;
    }
    const ik = p.inn + ':' + (p.turnSide || 0) + ':' + (p.rnd || 0);
    if (W.innKey !== ik) {
      W.innKey = ik;
      clearBags();
      W.fly = null;
    } // a new inning: the bags come off the board
    for (const b of p.bags || []) {
      // bags the TV doesn't have yet (it reloaded): put them back where they were
      if (W.bags.has(b.id) || b.st === 'fly' || !b.p) continue;
      const B = makeBag(b.id, sideCol(S, b.side), b.seat, S);
      B.st = b.st;
      B.touch = 'board';
      if (b.st === 'in' || b.st === 'foul') {
        B.m.visible = false;
        B.inP = b.p;
        continue;
      }
      B.b.position.set(b.p[0], b.p[1], b.p[2]);
      if (b.q) B.b.quaternion.set(b.q[0], b.q[1], b.q[2], b.q[3]);
      addBag(B);
      B.b.sleep();
    }
    if (p.phase === 'turn') {
      if (W.mode !== 'intro') {
        W.mode = 'intro';
        W.cut = true;
      }
      if (p.aim) W.aim = Object.assign({}, p.aim);
      people(S);
      return;
    }
    if (p.phase === 'aim') {
      if (W.mode !== 'aim') {
        W.mode = 'aim';
        W.cut = true;
        W.hold = false;
        W.liveAim = false;
        W.live = false;
        W.holdT0 = 0;
        W.armA = -55;
      }
      W.curS = p.cur;
      armCol(S);
      if (p.aim && !W.liveAim) W.aim = Object.assign({ box: 0 }, p.aim);
      people(S);
      return;
    }
    if (p.phase === 'fly' && p.throw) {
      if (!W.fly || W.fly.k !== p.throw.k) {
        people(S);
        startThrow(S, p.throw);
      }
      return;
    }
    if (p.phase === 'show' && p.res) {
      if (W.fly && W.fly.k === p.res.k && !W.fly.done) W.fly.done = true;
      if (W.showK !== p.res.k || (W.mode !== 'show' && W.mode !== 'cheer')) {
        W.mode = 'show';
        W.showK = p.res.k;
        const m = p.res.mark,
          e = p.res.extra;
        {
          const B9 = W.fly && W.fly.B,
            b9 = B9 && B9.b.position,
            hole = m === 'cornhole' || m === 'airmail';
          W.showP = hole
            ? [HX, HY + 0.1, HZ]
            : m !== 'foul' && m !== 'off' && b9 && Math.abs(b9.x) < 1.3 && b9.z > HZ - 1.3 && b9.z < FZ + 1.3
              ? [b9.x, b9.y + 0.06, b9.z]
              : null;
          if (window.GNCR)
            GNCR.cue(
              W,
              hole ? 'win' : m === 'foul' || m === 'off' ? 'sad' : 'clap',
              p.res.seat,
              p.P,
              hole ? 1050 : 1700,
            );
        }
        clearTimeout(W.chT);
        if ((m === 'cornhole' || m === 'airmail') && window.GN3DG && GN3DG.ready)
          W.chT = setTimeout(() => {
            const q = L.state && L.state.pub;
            if (!W || W.mode !== 'show' || !q || q.phase !== 'show' || !q.res || q.res.k !== p.res.k) return;
            const s = p.res.seat;
            W.mode = 'cheer';
            W.cut = true;
            W.curS = s;
            for (const g in W.figures3D || {}) W.figures3D[g].wrap.visible = g === s;
            setFig(L.state, s, 'win', { h: 1.25 });
            document.querySelectorAll('.chhud .chmark,.chhud .chreact,.chhud .chextra').forEach(e => e.remove());
          }, 1100); /* a bag in the hole: cut to the thrower */
        if (m === 'cornhole' || m === 'airmail') {
          try {
            L.sfx('right');
            setTimeout(() => L.confetti && L.confetti(110), 250);
          } catch (error) {
            report(error);
          }
        } else if (e === 'knock') {
          try {
            L.sfx('ding');
          } catch (error) {
            report(error);
          }
        } else if (m === 'foul' || m === 'off') {
          try {
            L.sfx('wrong');
          } catch (error) {
            report(error);
          }
        }
      }
      return;
    }
    if (p.phase === 'tally') {
      if (W.mode !== 'tally') {
        W.mode = 'tally';
        W.cut = true;
        try {
          L.sfx(p.tally && p.tally.got && p.tally.got.n ? 'ding' : 'pop');
        } catch (error) {
          report(error);
        }
      }
      return;
    }
    if (p.phase === 'end') W.mode = 'end';
  }
  const usedBags = (p, side) => (p.bags || []).filter(b => b.side === side).length;
  /* the points lying on the board right now, before the inning is counted */
  const lying = (p, id) =>
    (p.bags || []).reduce((n, b) => n + (b.side === id ? (b.st === 'in' ? 3 : b.st === 'on' ? 1 : 0) : 0), 0);
  function bagsLine(p, id) {
    const left = Math.max(0, 4 - usedBags(p, id)),
      now = p.phase === 'tally' ? 0 : lying(p, id),
      bags = `${left} ${left === 1 ? 'bag' : 'bags'} left`;
    return now ? `+${now} this inning · ${bags}` : bags;
  }
  // after a miss: what to change next time
  function tip(mark, t) {
    if (!t || !/off|foul/.test(mark)) return '';
    const move = t.how === 'swing' ? 'swing' : 'swipe';
    return t.power < 0.5
      ? `Too soft. A longer ${move} goes farther`
      : t.power > 0.68
        ? `Too hard. Ease up on the ${move}`
        : 'Good power. Check your aim';
  }
  function board(S) {
    // the scoreboard, top right: two sides like a real cornhole scoreboard, or a list for everyone
    const p = S.pub,
      two = p.mode === 'duel' || p.mode === 'teams';
    if (window.ScorePanel)
      return ScorePanel.html(
        {
          title: 'Cornhole',
          goal:
            p.mode === 'solo' ? `Inning ${p.inn + 1} of ${p.soloInn}` : `Inning ${p.inn + 1} · first to ${p.target}`,
          players: p.sides.map(x => ({
            av: L.av(x.members[0]),
            name: x.col ? x.name : (S.names || {})[x.members[0]] || x.members[0],
            col: sideCol(S, x.id),
            score: p.score[x.id] || 0,
            sub: x.col ? x.members.map(s => (S.names || {})[s] || s).join(' & ') : bagsLine(p, x.id),
            on: x.id === p.curSide && p.phase !== 'end',
            tag: 'Throwing',
          })),
        },
        1,
      ); /* shared score panel */
    if (two) {
      const [a, b] = p.sides,
        lead =
          (p.score[a.id] || 0) === (p.score[b.id] || 0)
            ? ''
            : (p.score[a.id] || 0) > (p.score[b.id] || 0)
              ? a.id
              : b.id;
      const sd = x =>
        `<div class="sd ${lead === x.id ? 'lead' : ''}" style="--sc:${sideCol(S, x.id)}"><b>${sideName(S, x.id)}</b><em>${p.score[x.id] || 0}</em><div class="bg">${[0, 1, 2, 3].map(i => `<i class="${i < usedBags(p, x.id) ? 'used' : ''}"></i>`).join('')}</div></div>`;
      return `<div class="chsb">${sd(a)}${sd(b)}<div class="tg">Inning ${p.inn + 1} · to ${p.target}</div></div>`;
    }
    const rows = [...p.sides]
      .sort((x, y) => (p.score[y.id] || 0) - (p.score[x.id] || 0))
      .map(
        x =>
          `<div class="chrow ${x.id === p.curSide ? 'cur' : ''}" style="--pc:${sideCol(S, x.id)}">${L.av(x.members[0])}<span>${nm(S, x.members[0])}</span><em>${p.score[x.id] || 0}</em></div>`,
      )
      .join('');
    return `<div class="chlist">${rows}<small>${p.mode === 'solo' ? `Inning ${p.inn + 1} of ${p.soloInn}` : `Round ${(p.rnd || 0) + 1} · to ${p.target}`}</small></div>`;
  }
  function hud(S) {
    const p = S.pub,
      cur = p.cur;
    if (p.phase === 'setup') {
      const first = esc((S.names || {})[p.P[0]] || 'Player 1');
      const how =
        p.mode === 'solo'
          ? `Practice: ${p.soloInn} innings, 4 bags each. How many can you score?`
          : p.mode === 'duel'
            ? `Head to head. 4 bags each, taking turns. In the hole is 3, on the board is 1. First to ${p.target}.`
            : p.mode === 'teams'
              ? `Two teams. Teammates take turns each inning. First team to ${p.target}.`
              : `Everyone for themselves. Each player throws 4 bags. First to ${p.target}.`;
      const ppl =
        p.mode === 'teams'
          ? `<div class="tms">${p.sides.map(x => `<div class="tm" style="--sc:${x.col}"><b>${esc(x.name)}</b><div class="ppl">${x.members.map(s => `<div>${L.fig(s, 'happy')}${nm(S, s)}</div>`).join('')}</div></div>`).join('')}</div>`
          : `<div class="ppl">${p.P.map(s => `<div>${L.fig(s, 'happy')}${nm(S, s)}</div>`).join('')}</div>`;
      return `<div class="chsetup"><h1>Cornhole</h1><p>${how}</p>${ppl}<p class="pill y">${first} presses Start</p></div>`;
    }
    if (p.phase === 'end') return board(S);
    const sideNm = p.curSide ? sideOf(p, p.curSide) : null,
      sub =
        p.mode === 'teams' && sideNm
          ? esc(sideNm.name)
          : p.mode === 'solo'
            ? `Inning ${p.inn + 1} of ${p.soloInn}`
            : `Inning ${p.inn + 1}`;
    const myBag = cur
      ? (p.bags || []).filter(b => b.seat === cur).length + (p.phase === 'aim' || p.phase === 'turn' ? 1 : 0)
      : 0;
    const ban = sm =>
      cur && !window.ScorePanel
        ? `<div class="chban ${sm ? 'sm' : ''}" style="--pc:${sideCol(S, p.curSide)}">${L.av(cur)}<div><b>${nm(S, cur)}</b><span>${sub}${sm ? ` · Bag ${Math.min(4, myBag)} of 4` : ''}</span></div></div>`
        : '';
    if (p.phase === 'turn') return ban(false) + board(S);
    if (p.phase === 'aim') {
      const hold = W && W.hold;
      return (
        ban(true) +
        board(S) +
        `<div class="chprompt ${S.seats[cur] && S.seats[cur].bot ? 'rvbt ' : ''}${hold ? 'go' : ''}"><span class="ph"></span>${hold ? 'Toss it!' : S.seats[cur] && S.seats[cur].bot ? `${nm(S, cur)} is lining up` : `${nm(S, cur)}: line up on your phone, then hold the big button and toss`}</div>`
      );
    }
    if (p.phase === 'fly') return ban(true) + board(S);
    if (p.phase === 'show' && p.res) {
      if (W && W.mode === 'cheer') return ban(true) + board(S);
      const r = p.res,
        mood =
          r.mark === 'cornhole' || r.mark === 'airmail' || r.extra === 'knock'
            ? 'cheer'
            : r.mark === 'on'
              ? 'happy'
              : r.extra === 'oops'
                ? 'shocked'
                : 'pout';
      return (
        ban(true) +
        board(S) +
        `<div class="chmark ${r.mark}${/corn|air/.test(r.mark) ? ' how-pop' : ''}">${MARK[r.mark]}</div>` +
        (r.extra ? `<div class="chextra">${EXTRA[r.extra]}</div>` : '') +
        `<div class="chreact">${L.fig(r.seat, mood)}</div>`
      );
    }
    if (p.phase === 'tally' && p.tally) {
      const t = p.tally,
        two = p.mode === 'duel' || p.mode === 'teams',
        ids = two ? p.sides.map(x => x.id) : [t.got.side];
      const cnt = id => {
        const bs = (p.bags || []).filter(b => b.side === id);
        return `${bs.filter(b => b.st === 'in').length} in · ${bs.filter(b => b.st === 'on').length} on`;
      };
      const sd = id =>
        `<div class="sd" style="--sc:${sideCol(S, id)}"><b>${sideName(S, id)}</b><em>${t.raw[id] || 0}</em><span>${cnt(id)}</span></div>`;
      const g = t.got,
        mid = two
          ? g
            ? `${sideName(S, g.side)} scores ${g.n}<small>${Math.max(t.raw[p.sides[0].id], t.raw[p.sides[1].id])} minus ${Math.min(t.raw[p.sides[0].id], t.raw[p.sides[1].id])}: only the difference counts</small>`
            : `No points<small>Same score cancels out</small>`
          : `${sideName(S, g.side)} scores ${g.n}`;
      const four = (t.four || []).map(s => `<span class="four">${nm(S, s)}: FOUR BAGGER!</span>`).join('');
      return (
        board(S) +
        `<div class="chtally">${two ? sd(ids[0]) : ''}<div class="mid">${mid}${four}</div>${two ? sd(ids[1]) : sd(ids[0])}</div>`
      );
    }
    return board(S);
  }

  L.game('tvcorn', {
    title: 'Cornhole',
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      if (!el.querySelector('.chtv')) {
        el.innerHTML = `<div class="chtv"><canvas class="chcv"></canvas><div class="chhud"></div></div>`;
        el.__hk = null;
        if (W) dispose();
      }
      const h = el.querySelector('.chhud');
      if (!W) {
        if (!el.__chLoading) {
          el.__chLoading = 1;
          paint(h, '<div class="chload">Setting up the boards…</div>');
          libs()
            .then(({ T, C }) => {
              el.__chLoading = 0;
              if (!el.isConnected) return;
              build(el.querySelector('.chtv'), T, C);
              const S2 = L.state;
              if (S2 && S2.key === 'tvcorn') {
                sync(S2);
                h.__hk = null;
                paint(h, hud(S2));
              }
            })
            .catch(e => {
              el.__chLoading = 0;
              console.error(e);
              paint(h, '<div class="chload">The 3D backyard could not start on this screen.</div>');
            });
        }
        return;
      }
      sync(S);
      paint(h, hud(S));
    },
    tvMsg(m, S) {
      if (m.t !== 'chin' || !W || !S || !S.pub || S.pub.phase !== 'aim') return;
      if (m.a === 'aim') {
        W.aim = { x: clamp(+m.x || 0, -1, 1), ang: clamp(+m.ang || 0, -1, 1), box: +m.box === 1 ? 1 : 0 };
        W.liveAim = true;
        people(S);
      }
      if (m.a === 'hold') {
        const was = W.hold;
        W.hold = !!m.on;
        if (m.arm != null) {
          W.armT = +m.arm || 0;
          W.live = true;
        }
        if (W.hold && !W.holdT0) W.holdT0 = performance.now();
        if (!W.hold) {
          W.holdT0 = 0;
          W.live = false;
        }
        if (was !== W.hold) {
          const h = document.querySelector('.chhud');
          if (h) paint(h, hud(S));
        }
      } // arm = the live swing angle
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat,
        mine = me === p.cur;
      const mySide = (p.sides || []).find(x => x.members.includes(me)),
        myScore = mySide ? p.score[mySide.id] || 0 : 0;
      if (p.over) {
        el.dataset.ch = '';
        return paint(
          el,
          `<div class="waitbox"><b>${p.over.winner === 'tie' ? 'A tie!' : mySide && mySide.members.includes(p.over.winner) ? (p.mode === 'teams' ? 'Your team won!' : 'You won!') : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      }
      if (!p.P.includes(me)) {
        el.dataset.ch = '';
        return paint(el, `<div class="waitbox"><b>Watch the TV</b><span>Cornhole is on</span></div>`);
      }
      if (p.phase === 'setup') {
        el.dataset.ch = '';
        if (me !== p.P[0])
          return paint(
            el,
            `<div class="waitbox">${L.fig(me, 'happy')}<b>Cornhole</b><span>${nm(S, p.P[0])} is setting up the game.</span>${motionRow()}</div>`,
          );
        const modes =
          p.P.length >= 3
            ? `<p class="hs">How to play</p><div class="chopt">${[
                ['teams', 'Two teams'],
                ['ffa', 'Everyone'],
              ]
                .map(
                  ([v, t]) =>
                    `<button class="btn ${p.mode === v ? '' : 'ghost'}" data-a="ch-mode" data-v="${v}">${t}</button>`,
                )
                .join('')}</div>`
            : '';
        const teams =
          p.mode === 'teams'
            ? `<div class="chteam">${p.sides.map(x => x.members.map(s => `<button data-a="ch-swap" data-seat="${esc(s)}" style="--sc:${x.col}">${L.av(s)}${nm(S, s)}<em>${esc(x.name)} · tap to switch</em></button>`).join('')).join('')}</div><button class="btn ghost" data-a="ch-shuf" style="margin-top:6px">Mix up teams</button>`
            : '';
        const tg =
          p.mode === 'solo'
            ? ''
            : `<p class="hs">Play to</p><div class="chopt">${[11, 15, 21].map(n => `<button class="btn ${p.target === n ? '' : 'ghost'}" data-a="ch-tg" data-v="${n}">${n}${n === 21 ? ' (real game)' : ''}</button>`).join('')}</div>`;
        return paint(
          el,
          `<h1 class="h">Cornhole</h1>${modes}${tg}${teams}<p class="hs" style="margin-top:10px">Hold the big button and swing your phone underhand, like tossing a bag. Let go to throw. Swing harder to throw farther.</p>${motionRow()}<button class="btn pink" data-a="ch-go" style="margin-top:auto">Start</button>`,
        );
      }
      if (mine && p.phase === 'aim') return controller(el, S);
      el.dataset.ch = '';
      const rank = [...(p.sides || [])]
        .sort((a, b) => (p.score[b.id] || 0) - (p.score[a.id] || 0))
        .map(
          x =>
            `<div style="--sc:${sideCol(S, x.id)}">${L.av(x.members[0])}<span>${sideName(S, x.id)}${p.phase !== 'tally' && lying(p, x.id) ? ` <small>+${lying(p, x.id)} this inning</small>` : ''}</span><b>${p.score[x.id] || 0}</b></div>`,
        )
        .join('');
      const r = p.res;
      if (p.phase === 'turn' && p.throws && p.throws[0] && p.throws[0].seat === me)
        return paint(
          el,
          `<div class="waitbox">${L.fig(me, 'happy')}<b>You're up!</b><span>Inning ${p.inn + 1}</span><button class="btn pink" data-a="ch-skip">Ready</button>${motionRow()}</div>`,
        );
      if (mine && p.phase === 'fly')
        return paint(
          el,
          `<div class="waitbox"><b>In the air…</b><span>${esc(p.throw && p.throw.auto ? 'Time ran out, so it tossed for you' : feel(LAST.ch) || 'Watch the TV')}</span></div>`,
        );
      if (p.phase === 'show' && r && r.seat === me) {
        if (el.__chk !== r.k) {
          el.__chk = r.k;
          if (r.mark === 'cornhole' || r.mark === 'airmail') L.buzz && L.buzz([40, 50, 40, 50, 120]);
          else if (r.mark === 'on') L.buzz && L.buzz([40]);
        }
        return paint(
          el,
          `<div class="waitbox"><b>${esc(MARK[r.mark])}</b>${r.extra ? `<span>${esc(EXTRA[r.extra])}</span>` : `<span>${tip(r.mark, LAST.ch)}</span>`}</div>`,
        );
      }
      const who = p.cur ? `${nm(S, p.cur)} is throwing` : 'Cornhole';
      return paint(
        el,
        `<div class="waitbox"><b>${p.phase === 'tally' ? 'End of the inning' : who}</b><span>${p.phase === 'show' && r ? esc(MARK[r.mark]) : `Inning ${p.inn + 1}`}</span><div class="chlist2">${rank}</div></div>`,
      );
    },
    act(a, b) {
      if (a === 'ch-tg') L.g('target', { v: +b.dataset.v });
      if (a === 'ch-mode') L.g('mode', { v: b.dataset.v });
      if (a === 'ch-shuf') L.g('shuffle');
      if (a === 'ch-swap') L.g('swap', { seat: b.dataset.seat });
      if (a === 'ch-go') {
        askMotion();
        L.g('go');
      }
      if (a === 'ch-skip') {
        askMotion();
        L.g('skip');
      }
      if (a === 'ch-mo') askMotion(true);
    },
  });

  const MO = { s: [], ok: false, live: false, asked: false, denied: false };
  const needPerm = () =>
    typeof DeviceMotionEvent !== 'undefined' &&
    typeof DeviceMotionEvent.requestPermission === 'function' &&
    !(window.PhoneMotion && PhoneMotion.ok);
  function moListen() {
    if (MO.live) return;
    MO.live = true;
    addEventListener('devicemotion', e => {
      const r = e.rotationRate;
      if (!r || (r.alpha == null && r.beta == null)) return;
      if (!MO.ok) {
        MO.ok = true;
        refresh();
      }
      const Gr = e.accelerationIncludingGravity || {};
      MO.s.push({
        t: performance.now(),
        a: r.gamma || 0,
        b: r.alpha || 0,
        g: r.beta || 0 /* alpha is about x, beta y, gamma z */,
        gx: Gr.x,
        gy: Gr.y,
        gz: Gr.z,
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
            refresh();
          })
          .catch(() => {
            MO.denied = true;
            refresh();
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
      refresh();
    });
  function refresh() {
    try {
      const S = L.state;
      if (S && S.key === 'tvcorn') {
        const gm = document.getElementById('gm');
        if (gm) {
          gm.__hk = null;
          GV.tvcorn.ph(gm, S);
        }
      }
    } catch (error) {
      report(error);
    }
  }
  /* No two tosses match. */
  const LAST = {};
  /*
   * read from gravity like TV bowling (any grip, iPhone or Android): the arm speed of the last
   * forward swing sets how far, sideways yaw during it sets the line, where the arm was at the let-go
   * costs a little distance and pulls the line, and the wrist twist at the end fades the bag. lo/hi =
   * arm speeds (deg/s) for power 0 and 1; a medium underhand toss (about 330 deg/s) lands short of
   * the hole and slides up to it.
   */
  const SW = { lo: 80, hi: 520 };
  const dot3 = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2],
    nrm3 = v => {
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
    const u = nrm3(v);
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
        yaw = dot3(w, up),
        q = [w[0] - yaw * up[0], w[1] - yaw * up[1], w[2] - yaw * up[2]],
        d = i ? clamp((x.t - win[i - 1].t) / 1000, 0, 0.1) : 0;
      if (!s0) {
        acc = acc.map((v, k) => v + q[k] * d);
        const n = Math.hypot(acc[0], acc[1], acc[2]);
        if (n > 15) {
          s0 = acc.map(v => v / n);
          arm = n;
        }
      } else arm += dot3(q, s0) * d;
      out.push({ t: x.t, w, yaw, sp: Math.hypot(q[0], q[1], q[2]), s: s0 ? dot3(q, s0) : 0, arm, d });
    }
    return out;
  }
  const CH_POST = 170; // how far comes from the forward swing, the line stays where you aimed
  function readSwing(win, now, H) {
    const K2 = window.SWK && SWK.readSwing2;
    if (K2) {
      const r = K2(win, now, H, { lo: 100, hi: 700, noLate: true });
      return (
        r && {
          power: r.speed,
          raw: r.raw,
          twist: Math.round(r.spin * 0.6 * 100) / 100,
          dAng: 0,
          late: 0,
          rel: 0,
          how: 'swing',
          tw: r.tw,
        }
      );
    }
    const up = upOf(H.t0),
      tr = track(
        win.filter(x => x.t >= H.t0 - 40),
        up,
      );
    if (tr.length < 5) return null;
    let i = tr.length - 1;
    while (i > 0 && tr[i].s > -25) i--;
    let j = i;
    while (j > 0 && tr[j - 1].s < 0) j--; // the last forward swing
    const fw = i - j >= 2 ? tr.slice(j, i + 1) : tr,
      sm = k => (fw[Math.max(0, k - 1)].sp + fw[k].sp + fw[Math.min(fw.length - 1, k + 1)].sp) / 3;
    let peak = 0;
    for (let k = 0; k < fw.length; k++) peak = Math.max(peak, sm(k));
    const yawDeg = fw.reduce((a, x) => a + x.yaw * x.d, 0),
      lx = nrm3([-up[1] * up[0], 1 - up[1] * up[1], -up[1] * up[2]]),
      twDeg = lx ? tr.filter(x => x.t > now - 300).reduce((a, x) => a + dot3(x.w, lx) * x.d, 0) : 0;
    const rel = tr[tr.length - 1].arm,
      off = clamp((Math.abs(rel) - 40) / 130, 0, 0.25),
      late = clamp(-rel / 130, -1, 1);
    return {
      power: clamp((peak - SW.lo) / (SW.hi - SW.lo), 0, 1) * (1 - off),
      raw: Math.round(peak),
      twist: clamp(-twDeg / 50, -1, 1),
      dAng: clamp((-yawDeg / 25) * 0.5 + late * 0.25, -0.7, 0.7),
      late,
      rel: Math.round(rel),
      how: 'swing',
    };
  }
  function armNow(H) {
    if (window.SWK && SWK.armNow2) return SWK.armNow2(H, MO);
    if (!MO.ok) return null;
    const tr = track(
      MO.s.filter(x => x.t >= H.t0 - 40),
      upOf(H.t0),
    );
    return tr.length ? Math.round(tr[tr.length - 1].arm) : null;
  }
  window.__chSwing = { MO, readSwing, armNow }; // for the self-test
  const feel = t =>
    !t
      ? ''
      : `Power ${Math.round(t.power * 100)}%${Math.abs(t.twist) > 0.15 ? ` · fades ${t.twist > 0 ? 'left' : 'right'}` : ''}${t.how === 'swing' && Math.abs(t.late || 0) > 0.45 ? (t.late > 0 ? ' · let go late' : ' · let go early') : ''}`;
  function motionRow() {
    if (!window.isSecureContext)
      return `<p class="chmo">Swipe up on the button to throw. (Swinging the phone needs the https link.)</p>`;
    if (MO.ok) return `<p class="chmo on">✓ Swing is ON: arm speed, line, timing and twist all count</p>`;
    if (needPerm() && !MO.denied)
      return `<div class="chmo"><button class="btn ghost" data-a="ch-mo">Turn on swing</button></div>`;
    if (MO.denied) return `<p class="chmo">Motion is off for this site, so swipe up instead.</p>`;
    return '';
  }
  function controller(el, S) {
    const p = S.pub,
      me = L.seat,
      key = p.k + ':' + p.ti + ':' + p.inn;
    if (el.dataset.ch !== key || !el.querySelector('.chc')) {
      el.dataset.ch = key;
      el.__hk = null;
      const used = (p.bags || []).filter(b => b.seat === me).length;
      el.innerHTML = `<div class="chc"><div class="chhd"><b>Your throw</b><span>Inning ${p.inn + 1} · Bag ${used + 1} of 4</span></div>
        <div class="chbags" style="--sc:${sideCol(S, p.curSide)}">${[0, 1, 2, 3].map(i => `<i class="${i < used ? 'used' : ''}"></i>`).join('')}</div>
        <div class="chmid"><div class="chview"><canvas></canvas></div><div class="chctl"><button class="box" data-bx="1">⇄ Other box</button><small>Move</small><div class="two"><button data-mv="-1" aria-label="move left">◀</button><button data-mv="1" aria-label="move right">▶</button></div>
        <small>Aim</small><div class="two"><button data-tn="-1" aria-label="aim left">↖</button><button data-tn="1" aria-label="aim right">↗</button></div></div></div>
        <div class="chpad"><i class="chgrip">${(window.SWK && SWK.GRIP && SWK.GRIP.remote) || ''}</i><div><b></b><span></span></div></div><div class="chmoh"></div></div>`;
      bind(el, S, me);
    }
    const lb = el.querySelector('.chpad b'),
      lt = MO.ok ? 'Hold & swing' : 'Hold & swipe up';
    if (lb.textContent !== lt) lb.textContent = lt;
    const tip = el.querySelector('.chpad span'),
      t = MO.ok
        ? 'Hold the phone like a remote, thumb here, phone up. Swing back, then toss forward underhand and let go. Harder goes farther. Tap the board to aim.'
        : 'Hold and swipe up to toss. A longer, faster swipe goes farther.';
    if (tip.textContent !== t) tip.textContent = t;
    const mh = el.querySelector('.chmoh'),
      mr = motionRow();
    if (mh.__h !== mr) {
      mh.__h = mr;
      mh.innerHTML = mr;
    }
  }
  function bind(el, S, me) {
    const K = 'ch-aim-' + me;
    let A = null;
    try {
      A = JSON.parse(localStorage.getItem(K) || 'null');
    } catch (error) {
      report(error);
    }
    const p = S.pub,
      aim = {
        x: A && Number.isFinite(A.x) ? A.x : 0,
        ang: A && Number.isFinite(A.ang) ? A.ang : 0,
        box: p.aim && p.aim.box != null ? p.aim.box : 0,
      };
    if (A && (A.box === 0 || A.box === 1) && A.inn === p.inn + ':' + me) aim.box = A.box;
    const cv = el.querySelector('.chview canvas'),
      pad = el.querySelector('.chpad'),
      bags = (p.bags || [])
        .filter(b => b.p && b.st !== 'in' && b.st !== 'foul')
        .map(b => ({ l: toBoard(b.p[0], b.p[1], b.p[2]), col: sideCol(S, b.side), off: b.st === 'off' }));
    let sentAt = 0,
      pend = 0,
      thrown = false;
    const send = () => {
      const t = performance.now();
      if (t - sentAt < 80) {
        if (!pend)
          pend = setTimeout(() => {
            pend = 0;
            send();
          }, 85);
        return;
      }
      sentAt = t;
      L.g('aim', { x: aim.x, ang: aim.ang, box: aim.box });
      try {
        localStorage.setItem(K, JSON.stringify(Object.assign({ inn: p.inn + ':' + me }, aim)));
      } catch (error) {
        report(error);
      }
    };
    const draw = () => {
      // the far board from above: the bags on it, and where a medium toss lands
      const r = cv.getBoundingClientRect(),
        dpr = Math.min(2, devicePixelRatio || 1);
      if (!r.width) return;
      cv.width = r.width * dpr;
      cv.height = r.height * dpr;
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width,
        h = r.height,
        sc = Math.min(w / 1.2, h / 1.62),
        cx = w / 2,
        cy = h * 0.53;
      const X = x => cx + x * sc,
        Y = zl => cy + (zl + BL / 2) * sc; // board-local, front edge at the bottom ( it was drawn the other way up)
      const RR = (x, y, a, b, q) => {
          c.beginPath();
          c.roundRect ? c.roundRect(x, y, a, b, q) : c.rect(x, y, a, b);
        },
        INK = '#2A2D3A';
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 2 ? '#8CCB62' : '#7DBE56';
        c.fillRect((i * w) / 6, 0, w / 6 + 1, h);
      }
      const bx = X(-BW / 2),
        by = Y(-BL),
        bw = BW * sc,
        bh = BL * sc,
        th = BL * 0.5 * sc;
      c.fillStyle = 'rgba(30,70,20,.28)';
      RR(bx - 5, by + 1, bw + 8, bh + 6, 6);
      c.fill();
      c.save();
      RR(bx, by, bw, bh, 5);
      c.fillStyle = '#F3D39F';
      c.fill();
      c.clip();
      c.fillStyle = '#F2559A';
      c.fillRect(bx, by + bh - th, bw, th);
      c.strokeStyle = '#5B8DEF';
      c.lineWidth = bw * 0.1;
      for (let q = -bw; q < bw * 2; q += bw * 0.24) {
        c.save();
        c.beginPath();
        c.rect(bx, by + bh - th, bw, th);
        c.clip();
        c.beginPath();
        c.moveTo(bx + q, by + bh);
        c.lineTo(bx + q + th, by + bh - th);
        c.stroke();
        c.restore();
      }
      c.fillStyle = '#fff';
      c.fillRect(bx, by + bh - th - 1.5, bw, 3);
      c.restore();
      c.strokeStyle = INK;
      c.lineWidth = 2.5;
      RR(bx, by, bw, bh, 5);
      c.stroke();
      c.fillStyle = INK;
      c.beginPath();
      c.arc(X(0), Y(-HOLE_L), HOLE_R * sc, 0, 7);
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 2;
      c.stroke();
      for (const b of bags) {
        c.save();
        c.translate(X(b.l.x), Y(b.l.z));
        c.fillStyle = b.col;
        c.globalAlpha = b.off ? 0.5 : 1;
        RR(-0.085 * sc, -0.085 * sc, 0.17 * sc, 0.17 * sc, 3);
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 1.6;
        c.stroke();
        c.restore();
      }
      const Lc = launch(Object.assign({ power: 0.5 }, aim)),
        l = toBoard(Lc.lx, 0.2, Lc.lz),
        l0 = toBoard(Lc.x0, 0, REL_Z),
        dir = { x: l.x - l0.x, z: l.z - l0.z },
        k = (-(-BL / 2) - 1.0 - 0) / 1;
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.setLineDash([6, 6]);
      c.lineWidth = 3;
      c.beginPath();
      const back = 0.9 / Math.hypot(dir.x, dir.z);
      c.moveTo(X(l.x - dir.x * back), Y(l.z - dir.z * back));
      c.lineTo(X(l.x), Y(l.z));
      c.stroke();
      c.setLineDash([]);
      void k;
      for (const [col9, lw9] of [
        [INK, 6.5],
        ['#fff', 3.5],
      ]) {
        c.strokeStyle = col9;
        c.lineWidth = lw9;
        c.beginPath();
        c.arc(X(l.x), Y(l.z), 0.1 * sc, 0, 7);
        c.stroke();
      }
      {
        const t9 = aim.box ? 'Right box' : 'Left box';
        c.font = '700 12px Fredoka,system-ui';
        c.textAlign = 'center';
        const tw = c.measureText(t9).width + 14,
          tx = aim.box ? w - tw / 2 - 6 : tw / 2 + 6;
        c.fillStyle = '#fff';
        RR(tx - tw / 2, h - 25, tw, 19, 9.5);
        c.fill();
        c.fillStyle = INK;
        c.fillText(t9, tx, h - 11);
      }
    };
    const step = (kk, d) => {
      const v = clamp(Math.round((aim[kk] + d) * 100) / 100, -1, 1);
      if (v !== aim[kk]) {
        aim[kk] = v;
        L.buzz && L.buzz(5);
        draw();
        send();
      }
    };
    el.querySelectorAll('[data-mv],[data-tn]').forEach(b => {
      const kk = b.dataset.mv ? 'x' : 'ang',
        d = +(b.dataset.mv || b.dataset.tn) * (kk === 'x' ? 0.125 : 0.06);
      let t = null,
        iv = null;
      const stop = () => {
        clearTimeout(t);
        clearInterval(iv);
      };
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        step(kk, d);
        stop();
        t = setTimeout(() => {
          iv = setInterval(() => step(kk, d), 70);
        }, 350);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, stop));
    });
    const aimAt = e => {
      // tap or drag on the board: aim the line through that spot
      const r = cv.getBoundingClientRect(),
        w = r.width,
        h = r.height,
        sc = Math.min(w / 1.2, h / 1.62),
        cx = w / 2,
        cy = h * 0.53;
      const lx = (e.clientX - r.left - cx) / sc,
        lz = (e.clientY - r.top - cy) / sc - BL / 2,
        wx = lx,
        wz = FZ + lz * Math.cos(SLOPE);
      const x0 = BOXX[aim.box ? 1 : 0] + aim.x * 0.4,
        base = Math.atan2(HX - x0, -(HZ - REL_Z)),
        yaw = Math.atan2(wx - x0, -(wz - REL_Z));
      aim.ang = clamp(Math.round(((yaw - base) / 0.11) * 100) / 100, -1, 1);
      draw();
      send();
    };
    let aimD = null;
    cv.parentElement.style.touchAction = 'none';
    cv.parentElement.addEventListener('pointerdown', e => {
      e.preventDefault();
      aimD = e.pointerId;
      try {
        cv.parentElement.setPointerCapture(e.pointerId);
      } catch (error) {
        report(error);
      }
      aimAt(e);
      L.buzz && L.buzz(5);
    });
    cv.parentElement.addEventListener('pointermove', e => {
      if (aimD === e.pointerId) aimAt(e);
    });
    ['pointerup', 'pointercancel'].forEach(n =>
      cv.parentElement.addEventListener(n, () => {
        aimD = null;
      }),
    );
    el.querySelector('[data-bx]').addEventListener('click', () => {
      aim.box = aim.box ? 0 : 1;
      aim.ang = 0;
      L.buzz && L.buzz(8);
      draw();
      send();
    });
    let hold = null;
    pad.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (thrown) return;
      try {
        pad.setPointerCapture(e.pointerId);
      } catch (error) {
        report(error);
      }
      if (needPerm() && !MO.ok && !MO.asked) askMotion();
      hold = { id: e.pointerId, t0: performance.now(), pts: [{ x: e.clientX, y: e.clientY, t: performance.now() }] };
      pad.classList.add('dn');
      L.buzz && L.buzz(15);
      L.g('hold', { on: 1 });
      const H0 = hold;
      hold.iv = setInterval(() => {
        if (hold !== H0 && !H0.post) return clearInterval(H0.iv);
        const a = armNow(H0);
        if (a != null) L.g('hold', { on: 1, arm: a });
      }, 70);
    }); // stream the arm to the TV
    pad.addEventListener('pointermove', e => {
      if (hold && e.pointerId === hold.id) hold.pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    });
    const end = (e, cancel) => {
      if (!hold || e.pointerId !== hold.id) return;
      const H = hold;
      hold = null;
      pad.classList.remove('dn');
      if (cancel) {
        clearInterval(H.iv);
        L.g('hold', { on: 0 });
        return;
      }
      const now = performance.now();
      if (MO.ok && !H.post) {
        H.post = true;
        thrown = true;
        pad.classList.add('off');
        setTimeout(() => fin(H, now), CH_POST);
        return;
      } // the arm keeps going a moment after the thumb lifts
      fin(H, now);
    };
    const fin = (H, now) => {
      clearInterval(H.iv);
      thrown = false;
      pad.classList.remove('off');
      const win = MO.s.filter(x => x.t >= H.t0 - 150 && x.t <= now + CH_POST + 25);
      let t = MO.ok && win.length > 4 ? readSwing(win, now, H) : null;
      if (t && t.power < 0.02) t = null;
      if (t)
        try {
          (d => setTimeout(() => L.g('dbg', d), 600))(
            /* throw first, swing log after */ {
              r: t,
              rel: Math.round(now - H.t0),
              s: win
                .filter(x => x.t >= H.t0 - 300)
                .slice(-120)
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
      if (!t) {
        const P = window.SWK && SWK.fromRest ? SWK.fromRest(H.pts) : H.pts,
          a = P[0],
          z = P[P.length - 1],
          dy = a.y - z.y,
          dt = Math.max(30, z.t - a.t);
        if (dy > 50) {
          const m = P[Math.floor(P.length * 0.55)],
            s0 = (m.x - a.x) / Math.max(20, a.y - m.y),
            s1 = (z.x - m.x) / Math.max(20, m.y - z.y),
            dx = (z.x - a.x) / Math.max(40, dy);
          t = {
            power: clamp(((dy / dt - 0.3) / 1.7) * 0.7 + clamp(dy / 420, 0, 1) * 0.3, 0, 1),
            twist: clamp(-(s1 - s0) * 1.2, -1, 1),
            dAng: clamp(dx * 1.4, -0.7, 0.7),
            how: 'swipe',
          };
        }
      }
      if (!t) {
        L.g('hold', { on: 0 });
        L.toast &&
          L.toast(
            MO.ok ? 'Hold with the phone up, swing back, then forward, and let go' : 'Hold and swipe up to toss',
            2600,
          );
        return;
      }
      LAST.ch = t;
      thrown = true;
      pad.classList.add('off');
      L.buzz && L.buzz([20, 30, 60]);
      try {
        L.sfx('pop');
      } catch (error) {
        report(error);
      }
      L.g('throw', {
        power: Math.round(t.power * 100) / 100,
        twist: Math.round(t.twist * 100) / 100,
        how: t.how,
        x: aim.x,
        ang: Math.round(clamp(aim.ang + (t.how === 'swipe' ? (t.dAng || 0) * 0.5 : 0), -1, 1) * 100) / 100,
        box: aim.box,
      });
    };
    pad.addEventListener('pointerup', e => end(e));
    pad.addEventListener('pointercancel', e => end(e, true));
    requestAnimationFrame(draw);
    setTimeout(draw, 150);
    send();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(cv.parentElement);
  }
})();
