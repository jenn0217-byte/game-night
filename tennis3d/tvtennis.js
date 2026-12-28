/*
 * TV: the court from behind your side (split screen when two people play against each other). Every
 * player is their own 3D character with a racket in the hand; they run to the ball on their own and
 * swing when the phone says so. Lavi (the real 3D Lavi, rendered to pictures from her rig) sits by
 * the umpire chair, trots out for stray balls, picks them up in her mouth, carries them to the basket
 * and sits back down. Phones: the racket. Hold the big button and swing as the ball reaches you (no
 * motion: tap, swipe up for topspin, down for a lob). Serve: press to toss the ball up, swing as it
 * drops. The server judges the timing on its own clock.
 */
(function () {
  const { esc } = L,
    K = window.SwingKit,
    TM = window.TimingKit;
  if (!K || !TM) return;
  const { paint, clamp, colOf } = K;
  const CW = 10.97,
    CL = 23.77,
    SW = 8.23,
    GW = 24,
    GL = 42,
    ZB = 11.2,
    XW = 4.0,
    HIT = 1.05,
    FH = 2.35,
    ZN = 4.6;
  const SL = ['A0', 'A1', 'B0', 'B1'],
    tOf = sl => sl[0],
    sgn = t => (t === 'A' ? 1 : -1),
    mateOf = sl => sl[0] + (sl[1] === '0' ? '1' : '0');
  const CPU = {
    cpu1: { c3: { hairstyle: 'nimxxShort', hair: 'brown', topcol: 'orange', top: 'tshirt', skin: 'tan' } },
    cpu2: { c3: { hairstyle: 'toigobluntbob', hair: 'black', topcol: 'teal', top: 'hoodie', skin: 'deep' } },
    cpu3: { c3: { hairstyle: 'vHighPony', hair: 'auburn', topcol: 'yellow', top: 'sweater', skin: 'light' } },
  };
  const FANS = {
    fan1: { c3: { hairstyle: 'vHighPony', hair: 'blonde', topcol: 'green', top: 'zip_hoodie', skin: 'fair' } },
    fan2: { c3: { hairstyle: 'nimxxShort', hair: 'black', topcol: 'blue', top: 'tshirt', skin: 'golden' } },
    fan3: { c3: { hairstyle: 'toigobluntbob', hair: 'auburn', topcol: 'red', top: 'sweater', skin: 'light_tan' } },
  };
  const CPUCOL = { cpu1: '#f39c33', cpu2: '#33b5c9', cpu3: '#c9a233' };
  try {
    if (window.CH && CH.get && !CH.__tnw) {
      const og = CH.get;
      CH.get = function (s) {
        return CPU[s] || FANS[s] || og.apply(this, arguments);
      };
      CH.__tnw = 1;
    }
  } catch (error) {
    report(error);
  }
  const isCpu = s => /^cpu/.test(s || '');
  const nmS = (S, p, s) =>
    isCpu(s)
      ? esc((Object.values(p.slots || {}).find(x => x.s === s) || {}).nm || 'Bot')
      : esc((S.names || {})[s] || s);
  const colS = (S, s) => (isCpu(s) ? CPUCOL[s] : colOf(S, s));
  const CIMG = {};
  let cimgGo = 0;
  function cpuPics() {
    if (cimgGo || !window.GamePlayers3d || !GamePlayers3d.G) return;
    cimgGo = 1;
    for (const s in CPU)
      Promise.resolve(GamePlayers3d.G.preload && GamePlayers3d.G.preload(CPU[s]))
        .then(() => GamePlayers3d.G.portrait(CPU[s], 200))
        .then(u => {
          CIMG[s] = u;
        })
        .catch(() => {});
  }
  const avS = (S, s) =>
    isCpu(s)
      ? (cpuPics(),
        CIMG[s]
          ? `<span class="av tncpu" style="--pc:${CPUCOL[s]}"><img src="${CIMG[s]}" alt=""></span>`
          : `<span class="av tncpu" style="--pc:${CPUCOL[s]}"><i>B</i></span>`)
      : L.av(s);
  const figS = (s, mood) =>
    isCpu(s)
      ? (cpuPics(),
        `<div class="tncpuf" style="--pc:${CPUCOL[s]}">${CIMG[s] ? `<img src="${CIMG[s]}" alt="">` : '🤖'}</div>`)
      : L.fig(s, mood);
  let W = null;

  if (!document.getElementById('tn-css')) {
    const st = document.createElement('style');
    st.id = 'tn-css';
    st.textContent = `
.tntv{position:absolute;inset:0;background:#7cc4f0;overflow:hidden;font-family:"Lavi Text",ui-rounded,system-ui,sans-serif;color:#fff}
.tntv canvas.tncv{position:absolute;inset:0;width:100%;height:100%;display:block}
.tnhud{position:absolute;inset:0;pointer-events:none}
.tnload{position:absolute;inset:0;display:grid;place-items:center;font:400 48px "Lavi Display",ui-rounded,sans-serif;color:#1f1b33}
.tnbar{position:absolute;top:22px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;background:linear-gradient(#2e2a48,#1f1b33);border:4px solid #F2559A;border-radius:999px;padding:6px 10px;box-shadow:0 8px 0 rgba(0,0,0,.3)}
.tnbar .av{width:60px!important;height:60px!important;overflow:hidden;display:grid;border-radius:50%;box-shadow:0 0 0 4px var(--pc,#fff);background:#fff;flex:none}.tnbar .av>*{width:100%!important;height:100%!important}
.tnbar .av.on{box-shadow:0 0 0 4px #fff,0 0 0 9px var(--pc,#fff)}
.tnbar .sc{font:400 52px "Lavi Display",ui-rounded,sans-serif;color:#fff;min-width:200px;text-align:center;letter-spacing:.02em;line-height:1}
.tnbar .sc small{display:block;font:700 16px "Lavi Text",ui-rounded,sans-serif;color:#FFC1DA;margin-top:4px;letter-spacing:.08em}
.tnbar .sv{width:14px;height:14px;border-radius:50%;background:#dcf542;box-shadow:0 0 8px #dcf542;flex:none}
.tndots{position:absolute;top:36px;display:flex;gap:8px;background:rgba(31,27,51,.8);border-radius:999px;padding:8px 12px;border:3px solid rgba(255,255,255,.5)}
.tndots i{width:26px;height:26px;border-radius:50%;border:3px solid #fff}.tndots i.on{background:radial-gradient(circle at 35% 35%,#f6ff9a,#c6e93b 60%,#8fb51b)}
.tndots.l{left:40px}.tndots.r{right:40px}
.tncpu{display:grid!important;place-items:center;background:var(--pc)!important}.tncpu i{font:400 30px "Lavi Display",ui-rounded,sans-serif;font-style:normal;color:#fff}
.tncpuf{width:150px;height:200px;display:grid;place-items:center;font-size:110px;border-radius:30px;background:var(--pc);overflow:hidden}.tncpuf img{width:150px;height:150px;border-radius:50%;background:#fff;box-shadow:0 0 0 5px #fff}.tncpu img{width:100%;height:100%;object-fit:cover}
.tnpill{position:absolute;left:40px;bottom:40px;display:flex;align-items:center;gap:14px;padding:10px 30px 10px 12px;border-radius:999px;background:#fff;color:#2a2040;border:4px solid #F2559A;box-shadow:0 8px 0 #C2337A,0 14px 30px rgba(0,0,0,.35);font-size:32px;font-weight:700;white-space:nowrap}
.tnsplit~.tnpill{left:50%;transform:translateX(-50%)}.tnpill .av{width:56px;height:56px;overflow:hidden;display:grid;border-radius:50%;box-shadow:0 0 0 3px var(--pc,#fff)}.tnpill .av>*{width:100%!important;height:100%!important}.tnpill.go{background:#FFC1DA;border-color:#fff}
.tnpop{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);text-align:center;white-space:nowrap;animation:tnpop .5s cubic-bezier(.2,1.6,.4,1) both}
.tnpop b{display:block;font:400 130px "Lavi Display",ui-rounded,sans-serif;color:#fff;-webkit-text-stroke:9px #1f1b33;paint-order:stroke fill;text-shadow:0 10px 0 rgba(0,0,0,.35);line-height:1}
.tnpop span{display:inline-block;margin-top:10px;font:400 50px "Lavi Display",ui-rounded,sans-serif;color:#fff;-webkit-text-stroke:6px #1f1b33;paint-order:stroke fill}
.tnpop.big b{color:#FFC1DA;font-size:160px}
.tntag{position:absolute;left:0;bottom:60px;background:linear-gradient(90deg,#1f1b33,rgba(31,27,51,.93) 80%,transparent);color:#fff;font:400 40px "Lavi Display",ui-rounded,sans-serif;padding:10px 120px 10px 40px;letter-spacing:.06em}.tntag b{color:#FFC1DA;font-weight:400}
.tnwin{position:absolute;left:0;right:0;top:330px;height:230px;background:linear-gradient(transparent,rgba(255,255,255,.6) 30%,rgba(255,255,255,.8) 50%,rgba(255,255,255,.6) 70%,transparent);display:grid;place-items:center;animation:tnpop .6s both}
.tnwin b{font:400 200px "Lavi Display",ui-rounded,sans-serif;background:linear-gradient(#fff,#FFC1DA 45%,#F2559A 55%,#FFC1DA);-webkit-background-clip:background-clip;-webkit-background-clip:text;color:transparent;-webkit-text-stroke:6px #7a1848;filter:drop-shadow(0 10px 0 rgba(0,0,0,.25));letter-spacing:.04em}
.tnsplit{position:absolute;left:calc(50% - 2px);top:0;bottom:0;width:4px;background:#1f1b33}
.tnwho{position:absolute;bottom:34px;display:flex;align-items:center;gap:12px;background:rgba(31,27,51,.87);border:4px solid var(--pc);border-radius:999px;padding:6px 22px 6px 6px;font:400 34px "Lavi Display",ui-rounded,sans-serif;color:#fff}
.tnwho .av{width:56px;height:56px;overflow:hidden;display:grid;border-radius:50%;background:#fff}.tnwho .av>*{width:100%!important;height:100%!important}
.tnrot{position:absolute;right:26px;top:110px;background:rgba(31,27,51,.88);border:3px solid #F2559A;border-radius:22px;padding:10px 14px;font-weight:700;font-size:20px}
.tnrot h3{margin:0 0 6px;font:400 18px "Lavi Display",ui-rounded,sans-serif;letter-spacing:.14em;color:#FFC1DA;text-align:center}.tnrot div{display:flex;align-items:center;gap:8px;margin:4px 0}.tnrot div b{margin-left:auto;font:400 26px "Lavi Display",ui-rounded,sans-serif;color:#FFC1DA}
.tnrot .av{width:36px;height:36px;overflow:hidden;display:grid;border-radius:50%;box-shadow:0 0 0 2px var(--pc,#fff)}.tnrot .av>*{width:100%!important;height:100%!important}.tnrot div.off{opacity:.55}
.tncard{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:14px;padding:30px 60px;border-radius:40px;background:linear-gradient(#2e2a48,#1f1b33);border:6px solid #F2559A;box-shadow:0 18px 60px rgba(0,0,0,.5);animation:tnup .45s both}
.tncard h1{font:400 96px "Lavi Display",ui-rounded,sans-serif;margin:0;color:#FFC1DA;text-shadow:0 6px 0 rgba(0,0,0,.45)}.tncard p{font-size:30px;font-weight:600;margin:0;text-align:center;max-width:1100px}
.tncard .vs{display:flex;align-items:center;gap:34px}.tncard .tm{display:flex;gap:10px}.tncard .tm div{display:flex;flex-direction:column;align-items:center;gap:4px;font:400 34px "Lavi Display",ui-rounded,sans-serif}.tncard .fig{width:150px;height:200px}.tncard em{font:400 80px "Lavi Display",ui-rounded,sans-serif;color:#FFC1DA;font-style:normal}
.tncard .pill{padding:8px 24px;border-radius:999px;background:#FFC1DA;color:#1f1b33;font-weight:700;font-size:26px}
@keyframes tnpop{from{transform:translate(-50%,-50%) scale(.3);opacity:0}}@keyframes tnup{from{transform:translate(-50%,-40%);opacity:0}}
.tnc{flex:1;display:flex;flex-direction:column;gap:10px;min-height:0;user-select:none;-webkit-user-select:none}
.tnhd{display:flex;justify-content:space-between;align-items:baseline}.tnhd b{font-size:22px;font-weight:900}.tnhd span{font-size:15px;font-weight:800;opacity:.7}
.tnpad{flex:1;min-height:240px;border-radius:34px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:linear-gradient(#5b6378,#3a4152);color:#fff;box-shadow:inset 0 -10px 0 rgba(0,0,0,.25);touch-action:none;text-align:center;padding:16px}
.tnpad b{font-size:46px;font-weight:900;letter-spacing:.02em}.tnpad span{font-size:17px;font-weight:700;opacity:.92;max-width:320px}
.tnpad{position:relative;overflow:hidden;justify-content:flex-start;box-shadow:0 8px 20px rgba(60,20,50,.2)!important}.tnpad canvas{position:absolute;inset:0;width:100%;height:100%}html:root:root .tnpad>b,html:root:root .tnpad>span{position:relative;pointer-events:none;background:#fff;color:#2A2D3A!important}
.tnpad>b{font-size:30px;line-height:1.1;padding:7px 22px;border-radius:999px;box-shadow:0 4px 12px rgba(20,50,20,.25)}.tnpad>span{margin-top:auto;font-size:16px;line-height:1.25;padding:8px 14px;border-radius:14px;opacity:1}
html:root:root .tnpad:is(.mine,.srv)>b{background:#E0357F;color:#fff!important}.tnpad.held{outline:6px solid #fff;outline-offset:-6px}
.tnhd{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tnhd>div{display:flex;align-items:center;gap:7px;min-width:0;padding:6px 10px 6px 6px;border-radius:16px;background:#fff;border:3px solid transparent;color:#2A2D3A;box-shadow:0 3px 10px rgba(194,58,120,.12)}.tnhd>div.sv{border-color:var(--pc)}
:root .tnhd .av{flex:none;width:38px!important;height:38px!important;border-radius:50%;overflow:hidden;box-shadow:0 0 0 3px var(--pc)}.tnhd .av>*{width:100%;height:100%}.tnhd p{flex:1;min-width:0;margin:0;display:block}.tnhd p b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14px;line-height:1.1;font-weight:600}.tnhd small{font-size:12px;color:#5B4A58}.tnhd em{font:600 28px/1 "Lavi Display",Fredoka,sans-serif;color:var(--pc)}
html.tn3d .tnhd{display:none}html.tn3d .tnpad{padding:14px 26% 14px 16px;align-items:flex-start;text-align:left}
.tnpad.mine{background:linear-gradient(#dcf542,#8fc21b);color:#16260a}.tnpad.held{box-shadow:inset 0 0 0 8px #fff,inset 0 -10px 0 rgba(0,0,0,.2)}.tnpad.srv{background:linear-gradient(#FFD447,#e0a800);color:#2a1d00}
.tnres{font-size:20px;font-weight:900;text-align:center;min-height:28px}
.tnopt{display:flex;gap:8px;justify-content:center;margin:10px 0}.tnopt button{flex:1;max-width:140px;padding:12px 0;border-radius:14px;border:0;font-size:16px;font-weight:900;background:#e9eef7;color:#1b2a4a}.tnopt button.on{background:#FFC1DA;color:#171722;box-shadow:0 0 0 3px #171722}
.tnlist{display:flex;flex-direction:column;gap:6px;width:100%;max-width:340px;margin-top:8px}.tnlist div{display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px}.tnlist div b{margin-left:auto}.tnlist .av{width:30px;height:30px}
`;
    document.head.appendChild(st);
  }

  /* poses (degrees about the body's own axes, as gn3d's Person.over) */

  function mix(a, b, k) {
    // blend two poses bone by bone, axis by axis
    const o = {},
      bones = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const n of bones) {
      const A = a[n] || [],
        B = b[n] || [],
        ax = [...A.map(x => x[0]), ...B.map(x => x[0]).filter(x => !A.some(y => y[0] === x))];
      o[n] = ax.map(x => {
        const va = (A.find(y => y[0] === x) || [0, 0])[1],
          vb = (B.find(y => y[0] === x) || [0, 0])[1];
        return [x, va + (vb - va) * k];
      });
    }
    return o;
  }
  const ease = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  function track(keys, t) {
    // keys: [[time, pose],...] sorted
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++)
      if (t <= keys[i][0]) {
        const [t0, a] = keys[i - 1],
          [t1, b] = keys[i];
        return mix(a, b, ease((t - t0) / (t1 - t0)));
      }
    return keys[keys.length - 1][1];
  }
  /*
   * full-body swings: shoulders and hips turn, weight shifts back then forward, the free arm
   * balances, the wrist lags and snaps, follow-through over the shoulder, then back to the bouncy
   * ready stance. Keys in seconds, 0 = racket meets ball.
   */
  // readability

  const SW2 = {
    ready: {
      hips: [['y', 0]],
      spine: [
        ['x', 16],
        ['y', 0],
      ],
      chest: [['y', 0]],
      upper_armR: [
        ['z', -12],
        ['x', -38],
      ],
      forearmR: [['x', -62]],
      handR: [['x', -55]],
      upper_armL: [
        ['z', 14],
        ['x', -34],
      ],
      forearmL: [
        ['x', -70],
        ['z', -35],
      ],
      handL: [['x', 0]],
      thighL: [['x', -28]],
      shinL: [['x', 34]],
      thighR: [['x', -28]],
      shinR: [['x', 34]],
    },
    fhPrep: {
      hips: [['y', -45]],
      spine: [
        ['x', 12],
        ['y', -25],
      ],
      chest: [['y', -15]],
      upper_armR: [
        ['z', -40],
        ['x', 30],
      ],
      forearmR: [['x', -110]],
      handR: [['x', -40]],
      upper_armL: [
        ['x', -80],
        ['y', -35],
      ],
      forearmL: [['x', -30]],
      handL: [['x', 0]],
      thighL: [['x', -18]],
      shinL: [['x', 24]],
      thighR: [['x', -38]],
      shinR: [['x', 50]],
    },
    fhLoad: {
      hips: [['y', -38]],
      spine: [
        ['x', 12],
        ['y', -20],
      ],
      chest: [['y', -12]],
      upper_armR: [
        ['z', -45],
        ['x', 35],
      ],
      forearmR: [['x', -90]],
      handR: [['x', -20]],
      upper_armL: [
        ['x', -75],
        ['y', -25],
      ],
      forearmL: [['x', -30]],
      handL: [['x', 0]],
      thighL: [['x', -24]],
      shinL: [['x', 30]],
      thighR: [['x', -42]],
      shinR: [['x', 54]],
    },
    fhHit: {
      hips: [['y', 0]],
      spine: [
        ['x', 10],
        ['y', 0],
      ],
      chest: [['y', 0]],
      upper_armR: [
        ['z', -45],
        ['x', -45],
      ],
      forearmR: [['x', -20]],
      handR: [
        ['x', -60],
        ['y', -90],
      ],
      upper_armL: [
        ['z', 25],
        ['x', -30],
      ],
      forearmL: [['x', -80]],
      handL: [['x', 0]],
      thighL: [['x', -38]],
      shinL: [['x', 40]],
      thighR: [['x', -10]],
      shinR: [['x', 24]],
    },
    fhFin: {
      hips: [['y', 30]],
      spine: [
        ['x', 8],
        ['y', 25],
      ],
      chest: [['y', 15]],
      upper_armR: [
        ['x', -100],
        ['y', 50],
      ],
      forearmR: [['x', -60]],
      handR: [['x', -20]],
      upper_armL: [
        ['z', 20],
        ['x', -30],
      ],
      forearmL: [['x', -80]],
      handL: [['x', 0]],
      thighL: [['x', -26]],
      shinL: [['x', 26]],
      thighR: [['x', 10]],
      shinR: [['x', 40]],
    },
    svTroph: {
      hips: [['y', -15]],
      spine: [
        ['x', -10],
        ['y', -15],
      ],
      chest: [['y', 0]],
      upper_armR: [
        ['z', -95],
        ['x', 20],
      ],
      forearmR: [['z', -100]],
      handR: [['x', -20]],
      upper_armL: [
        ['z', 30],
        ['x', -155],
      ],
      forearmL: [['x', 0]],
      handL: [['x', 0]],
      thighL: [['x', -35]],
      shinL: [['x', 60]],
      thighR: [['x', -30]],
      shinR: [['x', 55]],
    },
    svDrop: {
      hips: [['y', -10]],
      spine: [
        ['x', -14],
        ['y', -10],
      ],
      chest: [['y', 0]],
      upper_armR: [
        ['z', -120],
        ['x', 30],
      ],
      forearmR: [['x', 150]],
      handR: [['x', 30]],
      upper_armL: [
        ['z', 40],
        ['x', -110],
      ],
      forearmL: [['x', -20]],
      handL: [['x', 0]],
      thighL: [['x', -42]],
      shinL: [['x', 70]],
      thighR: [['x', -38]],
      shinR: [['x', 64]],
    },
    svHit: {
      hips: [['y', 0]],
      spine: [
        ['x', 4],
        ['y', 0],
      ],
      chest: [['y', 0]],
      upper_armR: [
        ['x', -160],
        ['z', -20],
      ],
      forearmR: [['x', 0]],
      handR: [['x', -10]],
      upper_armL: [
        ['z', 20],
        ['x', -60],
      ],
      forearmL: [['x', -90]],
      handL: [['x', 0]],
      thighL: [['x', -2]],
      shinL: [['x', 4]],
      thighR: [['x', 0]],
      shinR: [['x', 2]],
    },
    svFin: {
      hips: [['y', 30]],
      spine: [
        ['x', 25],
        ['y', 25],
      ],
      chest: [['y', 10]],
      upper_armR: [
        ['x', -40],
        ['y', 70],
      ],
      forearmR: [['x', -30]],
      handR: [['x', 10]],
      upper_armL: [
        ['z', 20],
        ['x', -20],
      ],
      forearmL: [['x', -60]],
      handL: [['x', 0]],
      thighL: [['x', -30]],
      shinL: [['x', 30]],
      thighR: [['x', -10]],
      shinR: [['x', 40]],
    },
    bhPrep: {
      hips: [['y', 45]],
      spine: [
        ['x', 12],
        ['y', 30],
      ],
      chest: [['y', 20]],
      upper_armR: [
        ['x', -40],
        ['y', 80],
      ],
      forearmR: [['x', -40]],
      handR: [['x', -40]],
      upper_armL: [
        ['x', -60],
        ['y', 40],
      ],
      forearmL: [['x', -60]],
      handL: [['x', 0]],
      thighL: [['x', -36]],
      shinL: [['x', 46]],
      thighR: [['x', -20]],
      shinR: [['x', 26]],
    },
    bhHit: {
      hips: [['y', 15]],
      spine: [
        ['x', 10],
        ['y', 5],
      ],
      chest: [['y', 0]],
      upper_armR: [
        ['x', -70],
        ['y', 45],
        ['z', -10],
      ],
      forearmR: [['x', -10]],
      handR: [['x', -45]],
      upper_armL: [
        ['x', 40],
        ['z', 20],
      ],
      forearmL: [['x', -20]],
      handL: [['x', 0]],
      thighL: [['x', -10]],
      shinL: [['x', 24]],
      thighR: [['x', -38]],
      shinR: [['x', 40]],
    },
    bhFin: {
      hips: [['y', -10]],
      spine: [
        ['x', 8],
        ['y', -15],
      ],
      chest: [['y', -10]],
      upper_armR: [
        ['z', -90],
        ['x', -40],
      ],
      forearmR: [['x', -10]],
      handR: [['x', -60]],
      upper_armL: [
        ['x', 45],
        ['z', 35],
      ],
      forearmL: [['x', -20]],
      handL: [['x', 0]],
      thighL: [['x', 10]],
      shinL: [['x', 40]],
      thighR: [['x', -26]],
      shinR: [['x', 26]],
    },
    volPrep: {
      hips: [['y', -10]],
      spine: [
        ['x', 20],
        ['y', -15],
      ],
      chest: [['y', -5]],
      upper_armR: [
        ['z', -45],
        ['y', -10],
        ['x', -20],
      ],
      forearmR: [['x', -70]],
      handR: [['x', -60]],
      upper_armL: [
        ['z', 15],
        ['x', -45],
      ],
      forearmL: [['x', -60]],
      handL: [['x', 0]],
      thighL: [['x', -45]],
      shinL: [['x', 56]],
      thighR: [['x', -40]],
      shinR: [['x', 50]],
    },
    volHit: {
      hips: [['y', 0]],
      spine: [
        ['x', 22],
        ['y', 0],
      ],
      chest: [['y', 0]],
      upper_armR: [
        ['z', -50],
        ['y', 30],
        ['x', -30],
      ],
      forearmR: [['x', -40]],
      handR: [['x', -50]],
      upper_armL: [
        ['z', 20],
        ['x', -40],
      ],
      forearmL: [['x', -60]],
      handL: [['x', 0]],
      thighL: [['x', -55]],
      shinL: [['x', 60]],
      thighR: [['x', -25]],
      shinR: [['x', 40]],
    },
  };
  const RDY = SW2.ready; // relaxed ready, both hands at the racket
  const SWINGS = {
    // time 0 = the ball leaves the racket
    fh: [
      [-0.75, RDY],
      [-0.42, SW2.fhPrep],
      [-0.12, SW2.fhLoad],
      [0, SW2.fhHit],
      [0.24, SW2.fhFin],
      [0.5, SW2.fhFin],
      [0.95, RDY],
    ],
    bh: [
      [-0.75, RDY],
      [-0.42, SW2.bhPrep],
      [-0.1, mix(SW2.bhPrep, SW2.bhHit, 0.4)],
      [0, SW2.bhHit],
      [0.24, SW2.bhFin],
      [0.5, SW2.bhFin],
      [0.95, RDY],
    ],
    vol: [
      [-0.5, RDY],
      [-0.2, SW2.volPrep],
      [0, SW2.volHit],
      [0.18, mix(SW2.volHit, SW2.volPrep, 0.4)],
      [0.6, RDY],
    ],
    sv: [
      [-0.9, RDY],
      [-0.55, SW2.svTroph],
      [-0.14, SW2.svDrop],
      [0, SW2.svHit],
      [0.26, SW2.svFin],
      [0.55, SW2.svFin],
      [1.0, RDY],
    ],
  };

  /* the court */
  const GA = { gfxDs: 2.4, gfxLvl: document.documentElement.classList.contains('tn3d') && !window.__gfxTV ? 1 : 2 };
  /*
   * a screen finish on top of the same 3D scene, nothing in the course changes. Soft contact shading
   * in corners and under things (screen-space ambient occlusion), a gentle glow on the brightest
   * spots, smoother edges (4x multisample), and a richer colour grade (filmic tone, a touch more
   * colour, soft vignette). Knob window.sceneLook: 0 = off (old look), 1 = light (no shading pass), 2 =
   * full. Default: 2 on the TV, 1 on the phone.
   */
  GA.gfx = function (R, T, scene) {
    if (!R.capabilities.isWebGL2) return;
    const lvl = () => {
      const v = window.sceneLook;
      return v != null
        ? +v
        : GA.gfxLvl != null
          ? GA.gfxLvl
          : document.documentElement.classList.contains('g3d') && !window.__gfxTV
            ? 1
            : 2;
    };
    const HF = T.HalfFloatType,
      sz = new T.Vector2();
    const mk = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ type: HF, depthBuffer: false }, o || {}));
    let main = null,
      aoT = null,
      b1 = null,
      b2 = null,
      b3 = null,
      c1 = null,
      c2 = null,
      W0 = 0,
      H0 = 0;
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2)),
      qs = new T.Scene(),
      qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    quad.frustumCulled = false;
    qs.add(quad);
    const V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    const sh = (u, f) =>
      new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false });
    // ambient occlusion from the depth buffer (normals rebuilt from depth), half size
    const aoM = sh(
      {
        tD: { value: null },
        uPI: { value: new T.Matrix4() },
        uP: { value: new T.Matrix4() },
        uTx: { value: new T.Vector2() },
        uR: { value: 0.14 },
        uK: { value: 2.2 },
      },
      `
      precision highp float; varying vec2 vUv; uniform sampler2D tD; uniform mat4 uPI, uP; uniform vec2 uTx; uniform float uR, uK;
      vec3 vp(vec2 uv){ ivec2 ip = ivec2(floor(uv / uTx + .25)); float d = texelFetch(tD, ip, 0).x; uv = (vec2(ip) + .5) * uTx; vec4 c = vec4(uv * 2. - 1., d * 2. - 1., 1.); vec4 v = uPI * c; return v.xyz / v.w; }
      float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        float d = texture2D(tD, vUv).x; if (d >= .9999) { gl_FragColor = vec4(1.); return; }
        vec3 P = vp(vUv); vec3 px = vp(vUv + vec2(uTx.x, 0.)) - P, py = vp(vUv + vec2(0., uTx.y)) - P;
        vec3 px2 = P - vp(vUv - vec2(uTx.x, 0.)), py2 = P - vp(vUv - vec2(0., uTx.y));
        if (dot(px2, px2) < dot(px, px)) px = px2; if (dot(py2, py2) < dot(py, py)) py = py2;
        vec3 N = normalize(cross(px, py));
        float rs = uR * uP[1][1] / max(.05, -P.z) * .5; rs = clamp(rs, 3. * uTx.y, .12);
        float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831, occ = 0.;
        for (int i = 0; i < 12; i++) { float fi = (float(i) + .5) / 12.; float a = a0 + fi * 6.2831 * 2.75; vec2 o = vec2(cos(a), sin(a)) * rs * fi;
          vec3 Q = vp(vUv + o * vec2(uTx.y / uTx.x, 1.)) - P; float q2 = dot(Q, Q);
          occ += max(0., dot(N, Q) - .012 * -P.z - .004) / (q2 + .002) * max(0., 1. - q2 / (uR * uR * 4.)); }
        occ = clamp(1. - occ * uK * 1.2 / 12., 0., 1.); occ = mix(1., occ, smoothstep(30., 12., -P.z)); gl_FragColor = vec4(occ, occ, occ, 1.); }`,
    );
    const brM = sh(
      { t: { value: null }, uTh: { value: 0.72 } },
      `varying vec2 vUv; uniform sampler2D t; uniform float uTh;
      void main(){ vec3 c = texture2D(t, vUv).rgb; float l = dot(c, vec3(.2126, .7152, .0722)); gl_FragColor = vec4(c * smoothstep(uTh, 1., l), 1.); }`,
    );
    const cpM = sh(
      { t: { value: null } },
      `varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.); }`,
    );
    const blM = sh(
      { t: { value: null }, uD: { value: new T.Vector2() } },
      `varying vec2 vUv; uniform sampler2D t; uniform vec2 uD;
      void main(){ vec3 c = texture2D(t, vUv).rgb * .2270270;
        c += (texture2D(t, vUv + uD * 1.3846153).rgb + texture2D(t, vUv - uD * 1.3846153).rgb) * .3162162;
        c += (texture2D(t, vUv + uD * 3.2307692).rgb + texture2D(t, vUv - uD * 3.2307692).rgb) * .0702703; gl_FragColor = vec4(c, 1.); }`,
    );
    const coM = sh(
      {
        uDs: { value: 1 },
        t: { value: null },
        tA: { value: null },
        tB: { value: null },
        uAO: { value: 1 },
        uBl: { value: 0.35 },
        uEx: { value: 1.05 },
        uSat: { value: 1.12 },
        uTx: { value: new T.Vector2() },
        uDim: { value: 1 },
        uDbg: { value: 0 },
        uSh: { value: 0.3 },
        tC: { value: null },
        tD: { value: null },
        uPI: { value: new T.Matrix4() },
        uHz: { value: new T.Color('#eaf4ff') },
        uHa: { value: 0.3 },
        uDof: { value: 0.8 },
        uTint: { value: new T.Color('#7d88b8') },
      },
      `
      precision highp float; varying vec2 vUv; uniform sampler2D t, tA, tB, tC, tD; uniform mat4 uPI; uniform vec3 uHz, uTint; uniform float uHa, uDof, uDs; uniform float uAO, uBl, uEx, uSat; uniform vec2 uTx; uniform float uDim, uDbg, uSh;
      vec3 aces(vec3 c){ const mat3 I = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777);
        const mat3 O = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602);
        c = I * c; vec3 a = c * (c + .0245786) - .000090537; vec3 b = c * (.983729 * c + .4329510) + .238081; return clamp(O * (a / b), 0., 1.); }
      vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(t, vUv).rgb;
        { vec2 px = uTx * .5; vec3 n4 = texture2D(t, vUv + vec2(px.x, 0.)).rgb + texture2D(t, vUv - vec2(px.x, 0.)).rgb + texture2D(t, vUv + vec2(0., px.y)).rgb + texture2D(t, vUv - vec2(0., px.y)).rgb; c = max(c + (c * 4. - n4) * uSh * .25, 0.); } // crisp edges (round 4)
        if (uAO > 0.) { float a = 0., wt = 0.; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float w = 1. / (1. + float(i * i + j * j)); a += texture2D(tA, vUv + vec2(float(i), float(j)) * uTx * .75).r * w; wt += w; } a /= wt; c *= mix(vec3(1.), mix(uTint, vec3(1.), a), uAO); if (uDbg > 0.) { gl_FragColor = vec4(vec3(a), 1.); return; } }
        float dz = texture2D(tD, vUv).x;
        if (dz < .9999) { vec4 vv = uPI * vec4(vUv * 2. - 1., dz * 2. - 1., 1.); float dist = length(vv.xyz / vv.w);
          c = mix(c, texture2D(tC, vUv).rgb, uDof * smoothstep(9. * uDs, 26. * uDs, dist));      // soft background, like a camera lens
          c = mix(c, uHz, uHa * smoothstep(8. * uDs, 45. * uDs, dist)); }                          // airy haze into the distance

        c += texture2D(tB, vUv).rgb * uBl;
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSat);
        c = max(c, 0.); c = c + (c - .5) * .06; // crisp, no brightening
        c *= vec3(1.015, 1.0, .985);                            // a touch warm
        vec2 q = vUv - .5; c *= mix(1., smoothstep(.95, .25, length(q * vec2(1.1, 1.))), .22 * uDim); // soft vignette
        c += (h12(gl_FragCoord.xy) - .5) / 255.;               // no banding in the sky
        gl_FragColor = vec4(c, 1.); }`,
    );
    const pass = (m, tgt) => {
      quad.material = m;
      R.setRenderTarget(tgt);
      R.render(qs, qc);
    };
    const size = () => {
      R.getDrawingBufferSize(sz);
      const w = sz.x | 0,
        h = sz.y | 0;
      if (w === W0 && h === H0 && main) return;
      W0 = w;
      H0 = h;
      [main, aoT, b1, b2, b3, c1, c2].forEach(x => x && x.dispose());
      main = new T.WebGLRenderTarget(w, h, { type: HF, samples: 4, depthBuffer: true });
      main.depthTexture = new T.DepthTexture(w, h);
      main.depthTexture.type = T.FloatType;
      main.isXRRenderTarget = true;
      main.texture.colorSpace =
        T.SRGBColorSpace; /* three then draws exactly as on screen (same tone + colour, glows blend the same), just into our picture */
      aoT = mk(w >> 1, h >> 1, { type: T.UnsignedByteType });
      b1 = mk(w >> 2, h >> 2);
      b2 = mk(w >> 2, h >> 2);
      b3 = mk(w >> 3, h >> 3);
      c1 = mk(w >> 2, h >> 2);
      c2 = mk(w >> 2, h >> 2);
    };
    // a soft rim of light around characters, and optional no-outline look (window.outlineAmount = 0)
    const RIM = '#include <opaque_fragment>';
    const rimify = m => {
      if (
        m.userData.gfRim ||
        /hair|brow|lash/i.test(m.name || '') ||
        m.side === T.BackSide ||
        m.transparent ||
        m.alphaTest > 0 ||
        m.alphaMap ||
        !(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)
      )
        return;
      m.userData.gfRim = 1;
      const ob = m.onBeforeCompile;
      m.onBeforeCompile = function (p, r) {
        if (ob) ob.call(this, p, r);
        if (p.fragmentShader.indexOf(RIM) < 0) return;
        p.fragmentShader = p.fragmentShader.replace(
          RIM,
          'outgoingLight += vec3(1., .96, .9) * pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.2) * .3;\n' +
            RIM,
        );
      };
      const ck = m.customProgramCacheKey;
      m.customProgramCacheKey = function () {
        return (ck ? ck.call(this) : '') + 'gfrim1';
      };
      m.needsUpdate = true;
    };
    GA.gfxLook = scn => {
      const night = !!(scn.fog && scn.fog.color && scn.fog.color.getHSL({}).l < 0.3),
        ink = night ? 1 : window.outlineAmount != null ? +window.outlineAmount : 0;
      scn.traverse(o => {
        if (!o.isMesh) return;
        let f = o;
        while (f && !f.userData.fig) f = f.parent;
        if (
          f &&
          window.__gfxRim !== 0 &&
          !/hair|brow|lash|liner|eye/i.test((o.name || '') + ' ' + ((o.parent && o.parent.name) || ''))
        )
          [].concat(o.material).forEach(m => m && rimify(m));
        const isInk =
          o.userData.ink ||
          (o.material &&
            !Array.isArray(o.material) &&
            o.material.side === T.BackSide &&
            o.material.color &&
            o.material.color.getHSL({}).l < 0.3);
        if (isInk) {
          if (!ink && o.visible) {
            o.visible = false;
            o.userData.gfInkHid = 1;
          } else if (ink && o.userData.gfInkHid) {
            o.visible = true;
            o.userData.gfInkHid = 0;
          }
        }
      });
    };
    const r0 = R.render.bind(R);
    R.render = function (sc, cam) {
      const L = lvl();
      if (sc !== scene || R.getRenderTarget() !== null || !L || (R.getScissorTest && R.getScissorTest()))
        return r0(sc, cam); /* split screens keep the plain look */
      try {
        if (!GA._g3 && GA.gfx3 && window.currentWorld) {
          GA._g3 = 1;
          try {
            GA.gfx3(R, T, sc, window.currentWorld());
          } catch (e) {
            console.warn('gfx3', e);
          }
        }
        if (!GA._g4 && GA.gfx4 && window.currentWorld) {
          GA._g4 = 1;
          try {
            GA.gfx4(R, T, sc, window.currentWorld());
          } catch (e) {
            console.warn('gfx4', e);
          }
        }
        if (GA.gfx4Frame)
          try {
            GA.gfx4Frame(sc, cam);
          } catch (e) {
            if (!GA.g4Err) {
              GA.g4Err = 1;
              console.warn('gfx4f', e);
            }
          }
        if (GA.gfx3Frame)
          try {
            GA.gfx3Frame(sc, cam);
          } catch (e) {
            if (!GA.g3Err) {
              GA.g3Err = 1;
              console.warn('gfx3f', e);
            }
          }
        if (!GA._gfxLit && window.__gfxLite === 1 && GA.gfxLite !== 0) {
          GA._gfxLit = 1;
          GA.gfxLit();
        }
        {
          const nw = performance.now();
          if (!(nw - (GA._gfxLT || 0) < 1500)) {
            GA._gfxLT = nw;
            GA.gfxLook(sc);
          }
        }
        size();
        R.setRenderTarget(main);
        r0(sc, cam);
        if (L >= 2) {
          aoM.uniforms.tD.value = main.depthTexture;
          aoM.uniforms.uPI.value.copy(cam.projectionMatrixInverse);
          aoM.uniforms.uP.value.copy(cam.projectionMatrix);
          aoM.uniforms.uTx.value.set(1 / W0, 1 / H0);
          pass(aoM, aoT);
        }
        brM.uniforms.t.value = main.texture;
        pass(brM, b1);
        blM.uniforms.t.value = b1.texture;
        blM.uniforms.uD.value.set(4 / W0, 0);
        pass(blM, b2);
        blM.uniforms.t.value = b2.texture;
        blM.uniforms.uD.value.set(0, 4 / H0);
        pass(blM, b1);
        blM.uniforms.t.value = b1.texture;
        blM.uniforms.uD.value.set(8 / W0, 0);
        pass(blM, b3);
        blM.uniforms.t.value = b3.texture;
        blM.uniforms.uD.value.set(0, 8 / H0);
        pass(blM, b2);
        cpM.uniforms.t.value = main.texture;
        pass(cpM, c1);
        blM.uniforms.t.value = c1.texture;
        blM.uniforms.uD.value.set(3 / W0, 0);
        pass(blM, c2);
        blM.uniforms.t.value = c2.texture;
        blM.uniforms.uD.value.set(0, 3 / H0);
        pass(blM, c1);
        const u = coM.uniforms;
        u.tC.value = c1.texture;
        u.tD.value = main.depthTexture;
        u.uPI.value.copy(cam.projectionMatrixInverse);
        const day = !(sc.fog && sc.fog.color && sc.fog.color.getHSL({}).l < 0.3);
        u.uHa.value = window.hazeAmount != null ? +window.hazeAmount : GA.gfxHz != null ? GA.gfxHz : 0;
        if (sc.fog && sc.fog.color)
          u.uHz.value.copy(sc.fog.color).lerp(new T.Color(day ? '#ffffff' : '#000000'), day ? 0.35 : 0);
        u.uSh.value =
          window.shadowLevel != null ? +window.shadowLevel : GA.gfxSh != null ? GA.gfxSh : L >= 2 ? 0.45 : 0.25;
        u.uDs.value = window.sceneDetail != null ? +window.sceneDetail : GA.gfxDs || 1;
        u.uDof.value = window.depthBlur != null ? +window.depthBlur : GA.gfxDof != null ? GA.gfxDof : 0;
        if (!day && window.bloomAmount == null && GA.gfxBl == null) u.uBl.value = 0.18;
        u.uTint.value.set(day ? '#7d88b8' : '#5a4f8a');
        u.t.value = main.texture;
        u.tA.value = aoT.texture;
        u.tB.value = b2.texture;
        u.uAO.value = L >= 2 ? (window.cornerShade != null ? +window.cornerShade : 0.55) : 0;
        u.uBl.value = window.bloomAmount != null ? +window.bloomAmount : GA.gfxBl != null ? GA.gfxBl : 0.15;
        u.uEx.value = R.toneMappingExposure;
        u.uSat.value = window.colorStrength != null ? +window.colorStrength : 1.08;
        u.uTx.value.set(2 / W0, 2 / H0);
        u.uDbg.value = window.__gfxDbg ? 1 : 0;
        pass(coM, null);
      } catch (e) {
        if (!GA.gfxErr) {
          GA.gfxErr = 1;
          console.warn('gfx', e);
        }
        window.sceneLook = 0;
        R.setRenderTarget(null);
        r0(sc, cam);
      }
    };
    // light to match: cooler sky fill, warmer sun, so shapes read rounder (once, on the first finished frame)
    GA.gfxLit = () =>
      scene.traverse(o => {
        if (o.isHemisphereLight) {
          o.color.set('#eef6ff');
          o.groundColor.set('#8fae6a');
          o.intensity = 1.45;
        }
        if (o.isDirectionalLight && o.castShadow) {
          o.color.set('#fff0d8');
          o.intensity = 2.45;
          o.shadow.intensity = 0.62;
        }
      });
  };

  function build(el, T) {
    const cv = el.querySelector('canvas.tncv'),
      C = (w, h, f) => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        f(c.getContext('2d'), w, h);
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 8;
        return t;
      };
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(1.25, devicePixelRatio || 1));
    R.outputColorSpace = T.SRGBColorSpace;
    R.toneMapping = T.NeutralToneMapping || T.ACESFilmicToneMapping;
    R.toneMappingExposure = 0.95;
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    const sc = new T.Scene();
    try {
      GA.gfx(R, T, sc);
    } catch (e) {
      console.warn('gfx', e);
    }
    sc.add(new T.HemisphereLight(0xffffff, 0x6a8a4a, 1.25));
    const sun = new T.DirectionalLight(0xfff4e0, 2.4);
    sun.position.set(-10, 22, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const shc = sun.shadow.camera;
    shc.left = -16;
    shc.right = 16;
    shc.top = 20;
    shc.bottom = -20;
    shc.near = 1;
    shc.far = 60;
    sun.shadow.bias = -0.0004;
    sc.add(sun);
    const SCN1 = window.SceneryPainter ? SceneryPainter : null;
    if (SCN1) SCN1.sky(T, sc, { r: 170, seed: 21, clouds: 10, hills: 1 });
    const sky = new T.Mesh(
      new T.SphereGeometry(120, 32, 16),
      new T.MeshBasicMaterial({
        side: T.BackSide,
        fog: false,
        map: C(8, 512, (g, w, h) => {
          const gr = g.createLinearGradient(0, 0, 0, h);
          gr.addColorStop(0, '#3d8fe0');
          gr.addColorStop(0.45, '#8fcaf5');
          gr.addColorStop(0.52, '#e6f6ff');
          gr.addColorStop(1, '#e6f6ff');
          g.fillStyle = gr;
          g.fillRect(0, 0, w, h);
        }),
      }),
    );
    if (!SCN1) sc.add(sky);
    const cloud = C(512, 256, g => {
      g.fillStyle = '#fff';
      for (const [x, y, r] of [
        [130, 160, 70],
        [220, 120, 90],
        [320, 150, 75],
        [400, 170, 55],
        [260, 180, 80],
      ]) {
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      }
    });
    for (const [x, y, z, s] of SCN1
      ? []
      : [
          [-40, 26, -90, 40],
          [30, 32, -95, 50],
          [70, 22, -80, 34],
          [-80, 30, -60, 40],
          [40, 28, 90, 44],
          [-50, 24, 85, 38],
        ]) {
      const m = new T.Mesh(
        new T.PlaneGeometry(s, s / 2),
        new T.MeshBasicMaterial({ map: cloud, transparent: true, opacity: 0.92, depthWrite: false, fog: false }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, y, 0);
      sc.add(m);
    }
    const px = 50,
      grass = C(GW * px, GL * px, (g, w, h) => {
        const n = 16;
        for (let i = 0; i < n; i++) {
          g.fillStyle = i % 2 ? '#5cb84a' : '#6cc656';
          g.fillRect(0, (i * h) / n, w, h / n);
        }
        for (let i = 0; i < 40000; i++) {
          g.fillStyle = `rgba(${Math.random() < 0.5 ? '40,110,30' : '190,240,150'},.08)`;
          g.fillRect(Math.random() * w, Math.random() * h, 2, 5);
        }
        const X = x => (x + GW / 2) * px,
          Z = z => (z + GL / 2) * px;
        for (const z of [-CL / 2 + 0.3, CL / 2 - 0.3]) {
          const gr = g.createRadialGradient(X(0), Z(z), 10, X(0), Z(z), px * 3.2);
          gr.addColorStop(0, 'rgba(196,170,110,.55)');
          gr.addColorStop(1, 'rgba(196,170,110,0)');
          g.fillStyle = gr;
          g.beginPath();
          g.ellipse(X(0), Z(z), px * 3.4, px * 1.6, 0, 0, 7);
          g.fill();
        }
        g.strokeStyle = '#fff';
        const Ln = (a, b, c, d) => {
          g.beginPath();
          g.moveTo(X(a), Z(b));
          g.lineTo(X(c), Z(d));
          g.stroke();
        };
        g.lineWidth = px * 0.08;
        g.strokeRect(X(-CW / 2), Z(-CL / 2), CW * px, CL * px);
        g.lineWidth = px * 0.06;
        Ln(-SW / 2, -CL / 2, -SW / 2, CL / 2);
        Ln(SW / 2, -CL / 2, SW / 2, CL / 2);
        Ln(-SW / 2, -6.4, SW / 2, -6.4);
        Ln(-SW / 2, 6.4, SW / 2, 6.4);
        Ln(0, -6.4, 0, 6.4);
        Ln(0, -CL / 2, 0, -CL / 2 + 0.25);
        Ln(0, CL / 2, 0, CL / 2 - 0.25);
      });
    const ground = new T.Mesh(new T.PlaneGeometry(GW, GL), new T.MeshStandardMaterial({ map: grass, roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    sc.add(ground);
    const outer = new T.Mesh(
      new T.PlaneGeometry(200, 200),
      new T.MeshStandardMaterial({ color: 0x4f9f3e, roughness: 1 }),
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = -0.02;
    outer.receiveShadow = true;
    sc.add(outer);
    const netTex = C(512, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = 'rgba(30,30,30,.85)';
      g.lineWidth = 1.4;
      for (let x = 0; x < w; x += 6) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.stroke();
      }
      for (let y = 0; y < h; y += 6) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(w, y);
        g.stroke();
      }
    });
    netTex.wrapS = T.RepeatWrapping;
    netTex.repeat.set(4, 1);
    const NW = CW + 1.8,
      net = new T.Mesh(
        new T.PlaneGeometry(NW, 0.95),
        new T.MeshStandardMaterial({ map: netTex, transparent: true, side: T.DoubleSide, alphaTest: 0.05 }),
      );
    net.position.set(0, 0.47, 0);
    sc.add(net);
    const tape = new T.Mesh(new T.BoxGeometry(NW, 0.07, 0.04), new T.MeshStandardMaterial({ color: 0xffffff }));
    tape.position.set(0, 0.96, 0);
    sc.add(tape);
    const postM = new T.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.4, metalness: 0.2 });
    for (const s of [-1, 1]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1.07, 16), postM);
      p.position.set((s * NW) / 2, 0.53, 0);
      p.castShadow = true;
      sc.add(p);
    }
    const wallTex = C(2048, 128, (g, w, h) => {
      g.fillStyle = '#2f7a3e';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#3d8f4c';
      g.fillRect(0, 0, w, 14);
      g.font = '72px "Lavi Display", ui-rounded, sans-serif';
      g.textBaseline = 'middle';
      g.fillStyle = 'rgba(255,255,255,.85)';
      for (let x = 60; x < w; x += 680) g.fillText('Lavi Games', x, h / 2 + 6);
    });
    const wall = (len, x, z, ry) => {
      const m = new T.Mesh(
        new T.BoxGeometry(len, 1.1, 0.25),
        [0, 0, 0, 0, 1, 1].map(i =>
          i
            ? new T.MeshStandardMaterial({ map: wallTex, roughness: 0.6 })
            : new T.MeshStandardMaterial({ color: 0x2f7a3e, roughness: 0.6 }),
        ),
      );
      m.position.set(x, 0.55, z);
      m.rotation.y = ry || 0;
      m.receiveShadow = true;
      sc.add(m);
    };
    wall(GW, 0, -GL / 2);
    wall(GW, 0, GL / 2);
    wall(GL, -GW / 2, 0, Math.PI / 2);
    wall(GL, GW / 2, 0, Math.PI / 2);
    const leaf = [0x3e9a3a, 0x4aa845, 0x358a33, 0x55b04a].map(
        c => new T.MeshStandardMaterial({ color: c, roughness: 0.8 }),
      ),
      trunk = new T.MeshStandardMaterial({ color: 0x7a5236 });
    let rs = 7;
    const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    const tree = (x, z, s) => {
      const g = new T.Group();
      const t = new T.Mesh(new T.CylinderGeometry(0.25 * s, 0.35 * s, 2.2 * s, 8), trunk);
      t.position.y = 1.1 * s;
      g.add(t);
      for (const [dx, dy, dz, r] of [
        [0, 3.2, 0, 1.6],
        [0.9, 2.6, 0.3, 1.1],
        [-0.9, 2.7, -0.2, 1.2],
        [0, 4.2, 0, 1.1],
      ]) {
        const b = new T.Mesh(new T.IcosahedronGeometry(r * s, 2), leaf[(rnd() * 4) | 0]);
        b.position.set(dx * s, dy * s, dz * s);
        g.add(b);
      }
      g.position.set(x, 0, z);
      sc.add(g);
    };
    if (SCN1) {
      /* two rows of full trees, clipped hedges behind the walls, a crowd on the bench */
      const Q = SCN1.rng(19),
        tr = [],
        bs = [],
        K = i => (i % 5 === 2 ? 2 : i % 7 === 4 ? 1 : 0);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 17; i++)
          tr.push({ x: -36 + i * 4.5 + Q() * 1.6, z: s * (GL / 2 + 4.2 + Q() * 2.4), h: 6.4 + Q() * 2.2, k: K(i) });
        for (let i = 0; i < 15; i++)
          tr.push({ x: -38 + i * 5.4 + Q() * 2, z: s * (GL / 2 + 10 + Q() * 4), h: 8.6 + Q() * 2.6, k: K(i + 3) });
        for (let i = 0; i < 20; i++)
          bs.push([-GW / 2 - 6 + (i * (GW + 12)) / 19 + Q() * 0.4, s * (GL / 2 + 1.1 + Q() * 0.3), 0.85 + Q() * 0.3]);
      }
      for (const s of [-1, 1])
        for (let i = 0; i < 12; i++)
          tr.push({
            x: s * (GW / 2 + (s > 0 ? 4.6 : 9) + Q() * 3),
            z: -24 + i * 4.4 + Q() * 1.6,
            h: 6.6 + Q() * 2.6,
            k: K(i + 1),
          });
      for (let i = 0; i < 14; i++) bs.push([GW / 2 + 1.1 + Q() * 0.3, -GL / 2 + (i * GL) / 13, 0.8 + Q() * 0.3]);
      SCN1.trees(T, sc, tr, { near: 1 }).forEach(m => {
        m.castShadow = false;
      });
      SCN1.bushes(T, sc, bs);
      const n = 48,
        F = SCN1.fans(T, sc, n),
        v = new T.Vector3(),
        q = new T.Quaternion(),
        S = new T.Vector3(0.36, 0.36, 0.36),
        M = new T.Matrix4();
      for (let i = 0; i < n; i++) {
        const r = i % 3;
        q.setFromAxisAngle(v.set(0, 1, 0), Math.PI / 2 + (Q() - 0.5) * 0.5);
        F.body.setMatrixAt(
          i,
          M.compose(
            v.set(
              -GW / 2 - 0.62 - r * 1.1,
              0.5 + r * 0.55 + 0.34 + Q() * 0.04,
              -8.4 + ((i / 3) | 0) * 0.85 + r * 0.2 + Q() * 0.2,
            ),
            q,
            S,
          ),
        );
      }
      F.body.instanceMatrix.needsUpdate = true;
      for (const m of [F.body, F.face, F.hair]) {
        m.frustumCulled = false;
        m.castShadow = false;
      }
    }
    if (!SCN1)
      for (let x = -34; x <= 34; x += 4.2) tree(x + (rnd() - 0.5), -GL / 2 - 3.5 - rnd() * 3, 1.3 + rnd() * 0.5);
    if (!SCN1)
      for (let x = -34; x <= 34; x += 4.2) tree(x + (rnd() - 0.5), GL / 2 + 3.5 + rnd() * 3, 1.3 + rnd() * 0.5);
    if (!SCN1) for (let z = -22; z <= 24; z += 4.5) tree(GW / 2 + 4 + rnd() * 2, z, 1.2 + rnd() * 0.4);
    const standM = new T.MeshStandardMaterial({ color: 0x2f7a3e, roughness: 0.6 }),
      seatM = new T.MeshStandardMaterial({ color: 0xf3f0e6, roughness: 0.5 });
    for (let i = 0; i < 3; i++) {
      const b = new T.Mesh(new T.BoxGeometry(1.1, 0.5 + i * 0.55, 14), standM);
      b.position.set(-GW / 2 - 0.7 - i * 1.1, (0.5 + i * 0.55) / 2, -2);
      b.receiveShadow = true;
      sc.add(b);
      const s = new T.Mesh(new T.BoxGeometry(0.5, 0.12, 14), seatM);
      s.position.set(-GW / 2 - 0.7 - i * 1.1, 0.5 + i * 0.55 + 0.06, -2);
      sc.add(s);
    }
    const roof = new T.Mesh(new T.BoxGeometry(4.2, 0.15, 15), new T.MeshStandardMaterial({ color: 0xffffff }));
    roof.position.set(-GW / 2 - 1.8, 3.6, -2);
    roof.castShadow = true;
    sc.add(roof);
    for (const z of [-9, 5]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 3.6), postM);
      p.position.set(-GW / 2 - 0.2, 1.8, z);
      sc.add(p);
      const p2 = p.clone();
      p2.position.x = -GW / 2 - 3.6;
      sc.add(p2);
    }
    const chM = new T.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.4 }),
      ch = new T.Group();
    for (const [x, z] of [
      [-0.35, -0.35],
      [0.35, -0.35],
      [-0.35, 0.35],
      [0.35, 0.35],
    ]) {
      const l = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.9), chM);
      l.position.set(x, 0.95, z);
      ch.add(l);
    }
    const seat = new T.Mesh(new T.BoxGeometry(0.9, 0.1, 0.9), chM);
    seat.position.y = 1.9;
    ch.add(seat);
    const bk = new T.Mesh(new T.BoxGeometry(0.9, 0.7, 0.08), chM);
    bk.position.set(0.45, 2.25, 0);
    bk.rotation.y = Math.PI / 2;
    ch.add(bk);
    const um = new T.Mesh(new T.BoxGeometry(0.9, 0.12, 0.9), new T.MeshStandardMaterial({ color: 0xffd447 }));
    um.position.y = 2.75;
    ch.add(um);
    ch.position.set(CW / 2 + 1.6, 0, 0);
    ch.traverse(o => {
      if (o.isMesh) o.castShadow = true;
    });
    sc.add(ch);
    const ballM = new T.MeshStandardMaterial({ color: 0xdcf542, roughness: 0.6, emissive: 0x2a3300 });
    const basket = new T.Mesh(
      new T.CylinderGeometry(0.28, 0.22, 0.4, 16, 1, true),
      new T.MeshStandardMaterial({
        color: 0x8a8a8a,
        metalness: 0.6,
        roughness: 0.3,
        side: T.DoubleSide,
        wireframe: true,
      }),
    );
    basket.position.set(CW / 2 + 2.4, 0.2, 4.6);
    sc.add(basket);
    const pile = [];
    for (let i = 0; i < 12; i++) {
      const b = new T.Mesh(new T.SphereGeometry(0.07, 14, 10), ballM);
      b.position.set(
        CW / 2 + 2.4 + (rnd() - 0.5) * 0.3,
        0.3 + (i > 6 ? 0.1 : 0) + rnd() * 0.06,
        4.6 + (rnd() - 0.5) * 0.3,
      );
      b.visible = i < 6;
      sc.add(b);
      pile.push(b);
    }
    const racket = col => {
      const g = new T.Group(),
        fr = new T.MeshStandardMaterial({ color: new T.Color(col), roughness: 0.3, metalness: 0.25 }),
        hm = new T.MeshStandardMaterial({ color: 0x2a2a3a, roughness: 0.55 }); /* chunkier tennis racket */
      const h = new T.Mesh(new T.CylinderGeometry(0.026, 0.03, 0.22, 8), hm);
      h.position.y = 0.1;
      g.add(h);
      const cap = new T.Mesh(new T.CylinderGeometry(0.034, 0.034, 0.025, 8), fr);
      cap.position.y = -0.005;
      g.add(cap);
      for (const sx of [-1, 1]) {
        const th = new T.Mesh(new T.CylinderGeometry(0.016, 0.018, 0.17, 8), fr);
        th.position.set(sx * 0.045, 0.28, 0);
        th.rotation.z = -sx * 0.42;
        g.add(th);
      }
      const ring = new T.Mesh(new T.TorusGeometry(0.15, 0.026, 10, 36), fr);
      ring.scale.set(1, 1.3, 1);
      ring.position.y = 0.5;
      g.add(ring);
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      const c2 = cv.getContext('2d');
      c2.strokeStyle = 'rgba(255,255,255,.9)';
      c2.lineWidth = 1.6;
      for (let k = 4; k < 64; k += 7) {
        c2.beginPath();
        c2.moveTo(k, 0);
        c2.lineTo(k, 64);
        c2.moveTo(0, k);
        c2.lineTo(64, k);
        c2.stroke();
      }
      const tex = new T.CanvasTexture(cv);
      const str = new T.Mesh(
        new T.CircleGeometry(0.15, 28),
        new T.MeshStandardMaterial({
          map: tex,
          color: 0xffffff,
          transparent: true,
          opacity: 0.85,
          side: T.DoubleSide,
          depthWrite: false,
        }),
      );
      str.scale.set(1, 1.3, 1);
      str.position.y = 0.5;
      g.add(str);
      g.traverse(o => {
        if (o.isMesh && o !== str) o.castShadow = true;
      });
      return g;
    };
    const ball = new T.Mesh(new T.SphereGeometry(0.1, 18, 12), ballM);
    ball.castShadow = true;
    ball.visible = false;
    sc.add(ball);
    const bsh = new T.Mesh(
      new T.CircleGeometry(0.11, 16),
      new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25, depthWrite: false }),
    );
    bsh.rotation.x = -Math.PI / 2;
    bsh.visible = false;
    sc.add(bsh);
    /* a soft streak behind the ball, and a ring on the grass where it will come down */
    const streak = K.ribbon ? K.ribbon(T, sc, { width: 0.075, points: 18, color: '#e9ff6a' }) : null;
    const mark = new T.Mesh(
      new T.RingGeometry(0.34, 0.46, 40),
      new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false }),
    );
    mark.rotation.x = -Math.PI / 2;
    mark.position.y = 0.035;
    mark.visible = false;
    sc.add(mark);
    const stray = new T.Mesh(new T.SphereGeometry(0.1, 16, 10), ballM);
    stray.castShadow = true;
    stray.visible = false;
    sc.add(stray);
    const cam = new T.PerspectiveCamera(46, 16 / 9, 0.1, 400),
      cam2 = new T.PerspectiveCamera(50, 1, 0.1, 400);
    W = {
      T,
      R,
      scene: sc,
      sc,
      cam,
      cam2,
      el,
      cv,
      ball,
      bsh,
      streak,
      mark,
      stray,
      pile,
      pileN: 6,
      racket,
      pos: {},
      sw: {},
      rk: {},
      seenK: 0,
      rec: [],
      camP: new T.Vector3(0, 7.8, 21.6),
      camL: new T.Vector3(0, 0.3, 0.4),
      alive: () => !!W,
    };
    W.cam.position.copy(W.camP);
    W.cam.lookAt(W.camL);
    lavi(T);
    W.raf = requestAnimationFrame(loop);
    return W;
  }

  /* Lavi, the ball girl: pictures of the 3D Lavi from her rig (art/tennis/lavi.json), never speaks */
  function lavi(T) {
    const LV = (W.lv = {
      ok: false,
      x: CW / 2 + 0.95,
      z: 5.25,
      post: [CW / 2 + 0.95, 5.25],
      bin: [CW / 2 + 2.4, 5.1],
      q: [],
      mode: 'sit',
      hd: -Math.PI / 2 /* faces the court */,
      t: 0,
      fr: 'sl100',
    });
    fetch('./art/tennis/lavi.json?v=1')
      .then(r => r.json())
      .then(j => {
        LV.j = j;
        new T.TextureLoader().load('./art/tennis/lavi.webp?v=1', tx => {
          tx.colorSpace = T.SRGBColorSpace;
          tx.repeat.set(1 / j.cols, 1 / j.rows);
          tx.magFilter = T.LinearFilter;
          const m = new T.SpriteMaterial({ map: tx, transparent: true, alphaTest: 0.3 }),
            sp = new T.Sprite(m),
            hh = j.h * j.upp,
            ww = j.w * j.upp;
          sp.center.set(0.5, j.foot / j.h);
          sp.scale.set(ww, hh, 1);
          W.sc.add(sp);
          LV.sp = sp;
          LV.tx = tx;
          const sh = new T.Group(),
            sg = new T.PlaneGeometry(ww, hh);
          sg.translate(0, hh / 2 - j.foot * j.upp, 0);
          const sm = new T.Mesh(
            sg,
            new T.MeshBasicMaterial({
              map: tx,
              color: 0x000000,
              transparent: true,
              opacity: 0.34,
              alphaTest: 0.3,
              depthWrite: false,
            }),
          );
          const sd = new T.Vector3(-10, 22, 12).normalize();
          sm.rotation.x = -Math.PI / 2;
          sm.scale.y = Math.hypot(sd.x, sd.z) / sd.y;
          sm.position.y = 0.014;
          sh.add(sm);
          sh.rotation.y = Math.atan2(sd.x, sd.z); // her shadow falls the same way as everyone's
          const cs = new T.Mesh(
            new T.CircleGeometry(0.3, 24),
            new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.16, depthWrite: false }),
          );
          cs.rotation.x = -Math.PI / 2;
          cs.scale.set(1, 0.6, 1);
          cs.position.y = 0.012;
          sh.add(cs);
          W.sc.add(sh);
          LV.sh = sh;
          LV.ok = true;
        });
      })
      .catch(() => {});
  }
  const AZ = {
    tr: [-130, -180, -50, 0, 120, 60],
    cr: [-130, -180, -50, 0, 120, 60],
    pk: [0, -180, -50, -130],
    dp: [-50, -130],
    sl: [-90, -50, -130],
    st: [-90, -50, -130],
  };
  function laviFrame(c) {
    // pick the picture for Lavi's move, facing and this camera
    const LV = W.lv;
    if (!LV.ok) return;
    const vx = c.position.x - LV.x,
      vz = c.position.z - LV.z,
      fx = Math.cos(LV.hd),
      fz = Math.sin(LV.hd),
      lx = fz,
      lz = -fx; // her forward and her left (y up)
    const az = (Math.atan2(-(vx * fx + vz * fz), vx * lx + vz * lz) * 180) / Math.PI;
    const set = AZ[LV.fr.slice(0, 2)] || AZ.sl,
      best = set.reduce((a, b) =>
        Math.abs(((az - b + 540) % 360) - 180) < Math.abs(((az - a + 540) % 360) - 180) ? b : a,
      );
    const i = LV.j.names[LV.fr + '_' + best];
    if (i == null) return;
    LV.tx.offset.set((i % LV.j.cols) / LV.j.cols, 1 - (Math.floor(i / LV.j.cols) + 1) / LV.j.rows);
  }
  const PKF = [10, 22, 34, 45, 62, 85],
    DPF = [30, 45, 60, 80];
  function laviStep(dt, now) {
    const LV = W.lv;
    if (!LV.ok) return;
    LV.t += dt;
    const go = (tx, tz, carry) => {
      const dx = tx - LV.x,
        dz = tz - LV.z,
        d = Math.hypot(dx, dz),
        v = 3.4 * dt;
      if (d < 0.05) return true;
      LV.hd = Math.atan2(dz, dx);
      const k = Math.min(1, v / d);
      LV.x += dx * k;
      LV.z += dz * k;
      LV.fr = (carry ? 'cr' : 'tr') + (Math.floor(now / 85) % 8);
      return d <= v;
    };
    if (LV.mode === 'sit') {
      LV.fr = 'sl100';
      LV.hd = -Math.PI / 2 - 0.5;
      if (LV.q.length) {
        LV.cur = LV.q.shift();
        LV.mode = 'go';
        LV.t = 0;
      }
    } else if (LV.mode === 'go') {
      const b = LV.cur,
        a = Math.atan2(b[1] - LV.z, b[0] - LV.x),
        st = [b[0] - Math.cos(a) * 0.42, b[1] - Math.sin(a) * 0.42];
      if (LV.t > 0.5 && go(st[0], st[1], false)) {
        LV.mode = 'pick';
        LV.t = 0;
        LV.hd = a;
      } else if (LV.t <= 0.5) {
        LV.fr = 'st';
        LV.hd = Math.atan2(b[1] - LV.z, b[0] - LV.x);
      }
    } else if (LV.mode === 'pick') {
      const k = Math.min(5, Math.floor(LV.t / 0.2));
      LV.fr = 'pk' + PKF[k];
      if (k >= 1) W.stray.visible = false;
      if (LV.t > 1.25) {
        LV.mode = 'carry';
        LV.t = 0;
      }
    } else if (LV.mode === 'carry') {
      const t = [LV.bin[0] - 0.85, LV.bin[1] - 0.5];
      if (go(t[0], t[1], true)) {
        LV.mode = 'drop';
        LV.t = 0;
        LV.hd = 0; /* faces the basket */
      }
    } else if (LV.mode === 'drop') {
      const k = Math.min(3, Math.floor(LV.t / 0.22));
      LV.fr = 'dp' + DPF[k];
      if (LV.t > 0.95) {
        LV.mode = 'back';
        LV.t = 0;
        if (W.pileN < W.pile.length) W.pile[W.pileN++].visible = true;
      }
    } else if (LV.mode === 'back') {
      if (go(LV.post[0], LV.post[1], false)) {
        LV.mode = 'sit';
        LV.t = 0;
      }
    }
    LV.sp.position.set(LV.x, 0, LV.z);
    LV.sh.position.set(LV.x, 0, LV.z);
  }
  function stray(p, l) {
    // where a dead ball ends up, so Lavi can fetch it
    const b = l.ball;
    if (!b) return null;
    const to = b.to ? tOf(b.to) : 'B',
      fr = b.from ? tOf(b.from) : 'A';
    let x = b.x1 * XW,
      z;
    if (l.how === 'net' || l.how === 'double') {
      x = (((b.x0 || 0) + (b.x1 || 0)) / 2) * XW;
      z = sgn(fr) * 0.5;
    } else if (l.how === 'wide') {
      x = Math.sign(b.x1 || 1) * (CW / 2 + 1.4);
      z = sgn(to) * ZB * 0.65;
    } else z = sgn(to) * (ZB + 2.6 + Math.random() * 1.5);
    return [clamp(x, -GW / 2 + 0.7, GW / 2 - 0.7), clamp(z, -GL / 2 + 0.7, GL / 2 - 0.7)];
  }

  /* play */
  const zOf = (p, sl, d) => sgn(tOf(sl)) * (d == null ? 1 : d) * ZB;
  function at(p, b, t) {
    // ball position at server time t: out of the racket, a bounce in the other half, up to hitting height
    const z0 = zOf(p, b.from, b.d0),
      z1 = zOf(p, b.to, b.d1),
      x0 = b.x0 * XW,
      x1 = b.x1 * XW;
    const k = (t - b.t0) / (b.at - b.t0),
      fb = b.kind === 'lob' ? 0.8 : b.kind === 'serve' ? 0.72 : b.kind === 'volley' ? 0.66 : 0.7;
    const h0 = b.kind === 'serve' || b.kind === 'smash' ? 3.0 : HIT,
      apex = b.kind === 'lob' ? 7 : b.kind === 'top' ? 1.8 : b.kind === 'serve' || b.kind === 'smash' ? 0 : 2.2;
    const x = x0 + (x1 - x0) * k,
      z = z0 + (z1 - z0) * k;
    let y;
    if (k < fb) {
      const u = k / fb;
      y = h0 * (1 - u) + (apex > 0 ? 4 * (apex - h0 / 2) * u * (1 - u) : 0);
    } else {
      const u = (k - fb) / (1 - fb);
      y = HIT * u + 4 * ((b.kind === 'lob' ? 2.8 : 1.4) - HIT / 2) * u * (1 - u);
    }
    return [x, Math.max(0.1, y), z, k];
  }
  function home(p, sl) {
    // where each player stands when the ball isn't theirs
    const t = tOf(sl),
      s = sgn(t),
      role = (p.role || {})[sl] || (sl[1] === '0' ? 'back' : 'net');
    if (p.phase === 'serve' || p.phase === 'fault' || p.phase === 'intro' || p.phase === 'point') {
      const sv = p.server,
        near = tOf(sv) === 'A',
        sx = (near ? 1 : -1) * (p.serveSide || 1) * 0.45 * XW;
      if (sl === sv) return [sx, s * (ZB + 0.5)];
      if (sl === mateOf(sv)) return [-sx * 0.8, s * ZN];
      if (sl === p.rcv) return [-sx * 0.9, s * (ZB - 0.2)];
      return [sx * 0.8, s * ZN];
    }
    const mp = W.pos[mateOf(sl)],
      mx = mp ? mp[0] : 0;
    return role === 'net' ? [clamp(-mx * 0.7, -3.2, 3.2), s * ZN] : [clamp(-mx * 0.6, -3.4, 3.4), s * (ZB + 0.3)];
  }
  function fig(p, sl) {
    const s = p.slots[sl] && p.slots[sl].s;
    if (!s || !window.GamePlayers3d) return null;
    const yaw = tOf(sl) === 'A' ? Math.PI : 0,
      g = GamePlayers3d.fig(W, s, 'happy', { h: FH, yaw });
    if (!g) return null;
    const r = GamePlayers3d.rec(W, s);
    if (!r) return null;
    if (!r.__tn) {
      r.__tn = 1;
      g.traverse(o => {
        if (o.isMesh) o.castShadow = true;
      });
    }
    if (!W.rk[s] || !W.rk[s].parent) {
      const hb = r.p.bones && (r.p.bones.handR || r.p.bones['hand.R']);
      if (hb) {
        const rk = W.racket(colS(L.state || {}, s));
        hb.add(rk);
        rk.position.set(0, 0.06, 0.02);
        rk.scale.setScalar(1.15 / (g.scale.x || 1));
        W.rk[s] = rk;
      }
    }
    return r;
  }
  /* the ball is drawn larger the farther it is, so everyone can follow it from the sofa */
  function showBall(p, t, now, rp) {
    const v = W.ball.position,
      s = clamp(W.cam.position.distanceTo(v) * 0.1, 1.35, 3.2),
      b = p.phase === 'rally' && p.ball && t >= p.ball.t0 && t < p.ball.at ? p.ball : null;
    W.ball.scale.setScalar(s);
    W.bsh.scale.setScalar(s);
    if (W.streak) {
      if (b && W.ball.visible && !rp) {
        if (W.streakK !== b.k) {
          W.streakK = b.k;
          W.streak.clear();
        }
        W.streak.push(v.x, v.y, v.z, W.cam, s);
      } else W.streak.clear();
    }
    W.mark.visible = false;
    if (!b || rp) return;
    if (!W.land || W.land.k !== b.k) {
      W.land = { k: b.k, y: 9 };
      for (let i = 2; i < 60; i++) {
        const when = b.t0 + ((b.at - b.t0) * i) / 60,
          q = at(p, b, when);
        if (q[1] < W.land.y) Object.assign(W.land, { x: q[0], y: q[1], z: q[2], when });
      }
    }
    if (W.land.y < 0.4 && t < W.land.when) {
      const left = clamp((W.land.when - t) / Math.max(1, W.land.when - b.t0), 0, 1),
        k = clamp(W.cam.position.distanceTo(W.mark.position) * 0.07, 1, 2);
      W.mark.visible = true;
      W.mark.position.set(W.land.x, 0.035, W.land.z);
      W.mark.scale.setScalar((0.8 + left * 1.3) * k);
      W.mark.material.opacity = 0.35 + 0.55 * (1 - left);
    }
  }
  function loop(now) {
    if (!W) return;
    W.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - (W.last || now)) / 1000);
    W.last = now;
    const r = W.cv.getBoundingClientRect(),
      pr = W.R.getPixelRatio();
    if (r.width && (W.cv.width !== Math.round(r.width * pr) || W.cv.height !== Math.round(r.height * pr)))
      W.R.setSize(r.width, r.height, false);
    const S = L.state,
      p = S && S.key === 'tvtennis' && S.pub;
    let t = L.now();
    const live = p && p.slots && p.phase !== 'setup' && p.phase !== 'end';
    const rp = W.replay;
    if (live) {
      let b = p.ball && t >= p.ball.t0 ? p.ball : p.prev;
      if (p.phase === 'serve' || p.phase === 'intro' || p.phase === 'fault') b = null;
      if (p.phase === 'point' && p.last && p.last.ball && W.ptK === p.last.k) b = p.last.ball;
      let tx = null;
      if (b) {
        const q = at(p, b, t),
          lim = p.phase === 'point' ? 1.45 : 1.25;
        W.ball.visible = q[3] > -0.02 && q[3] < lim;
        W.ball.position.set(q[0], q[1], q[2]);
        if (b.to && p.phase === 'rally') tx = [b.to, b.x1 * XW + (tOf(b.to) === 'A' ? 0.65 : -0.65)];
      } else W.ball.visible = false;
      // serve: the server bounces the ball, then tosses it (a toss from the phone, or the auto toss just before the hit)
      const sv = p.server,
        svb = p.ball && p.ball.kind === 'serve' && t < p.ball.t0;
      if ((p.phase === 'serve' || svb) && W.pos[sv]) {
        const sp = W.pos[sv],
          s = sgn(tOf(sv)),
          ts = p.toss ? (t - p.toss) / (p.tossPeak * 2) : svb ? clamp(1 - (p.ball.t0 - t) / 650, 0, 1) * 0.5 + 0.1 : 0;
        W.ball.visible = true;
        W.ball.position.set(
          sp[0] + s * 0.35,
          ts > 0 ? 1.2 + Math.sin(clamp(ts, 0, 1) * Math.PI) * 2.6 : 0.15 + Math.abs(Math.sin(now / 260)) * 0.9,
          sp[1] - s * 0.3,
        );
      }
      for (const sl of SL) {
        const hm = home(p, sl);
        if (!W.pos[sl]) W.pos[sl] = hm.slice();
        const ps = W.pos[sl],
          tgt = tx && tx[0] === sl ? [tx[1], hm[1]] : hm,
          ch = !!(tx && tx[0] === sl); /* speed up, run, slow down */
        const dX = tgt[0] - ps[0],
          dZ = tgt[1] - ps[1],
          far = Math.hypot(dX, dZ),
          wS = Math.min(ch ? 9.5 : 5.6, far * 7) / Math.max(far, 0.001),
          aK = Math.min(1, dt * (ch ? 14 : 7));
        ps.vx = (ps.vx || 0) + (dX * wS - (ps.vx || 0)) * aK;
        ps.vz = (ps.vz || 0) + (dZ * wS - (ps.vz || 0)) * aK;
        ps[0] += ps.vx * dt;
        ps[1] += ps.vz * dt;
        ps.mv = Math.hypot(ps.vx, ps.vz);
        ps.run = (ps.run || 0) + (clamp((ps.mv - 0.3) / 1.6, 0, 1) - (ps.run || 0)) * Math.min(1, dt * 14);
      }
      for (const t of ['A', 'B']) {
        const [a, b2] = SL.filter(x => tOf(x) === t),
          pa = W.pos[a],
          pb = W.pos[b2];
        if (!pa || !pb) continue; // teammates keep a gap
        const ddx = pb[0] - pa[0],
          ddz = pb[1] - pa[1],
          d = Math.hypot(ddx, ddz),
          MIN = 1.3;
        if (d < MIN) {
          const mv = tx && tx[0] === a ? pb : tx && tx[0] === b2 ? pa : pb,
            sg = mv === pb ? 1 : -1,
            ux = d > 0.01 ? ddx / d : 1;
          mv[0] += sg * ux * (MIN - d);
          if (d < 0.01) mv[0] += sg * MIN;
        }
      }
      for (const sl of SL) {
        const rr = fig(p, sl);
        if (!rr) continue;
        const ps = W.pos[sl];
        rr.wrap.position.set(ps[0], 0, ps[1]);
        if (rr.act) continue; // celebrating
        const sw = W.sw[sl],
          st = sw ? (now - sw.t) / 1000 : 99;
        // ready: a little bounce on the toes while waiting (split step), like a real player
        const bz = Math.sin(now / 190 + sl.charCodeAt(1)) * 0.5 + 0.5,
          rdy = Object.assign({}, RDY, {
            thighL: [['x', -22 - 8 * bz]],
            thighR: [['x', -22 - 8 * bz]],
            shinL: [['x', 26 + 14 * bz]],
            shinR: [['x', 26 + 14 * bz]],
          });
        let pose = rdy;
        const inc = p.phase === 'rally' && p.ball && p.ball.to === sl && !(sw && st < 1) ? p.ball : null;
        if (sw && st < 1) pose = track(SWINGS[sw.k], st - sw.lead);
        else if (inc) {
          // the ball is coming to me: turn and take the racket back as it arrives
          const k =
            (p.role || {})[sl] === 'net' && inc.kind !== 'lob'
              ? 'vol'
              : sgn(tOf(sl)) * -1 * (inc.x1 * XW - ps[0]) <= 0.1 || Math.abs(inc.x1 * XW - ps[0]) < 0.3
                ? 'fh'
                : 'bh';
          W.prep = W.prep || {};
          W.prep[sl] = k;
          pose = track(SWINGS[k], clamp((t - inc.at) / 1000, -1, -0.02));
        } else if (p.phase === 'serve' && sl === p.server)
          pose = p.toss ? track(SWINGS.sv, -0.75 + clamp((t - p.toss) / 1000, 0, 0.6)) : mix(rdy, SW2.svTroph, 0.35);
        if (pose === rdy && W.rel && W.rel[sl]) {
          const k = (now - W.rel[sl].t) / 400;
          if (k < 1) pose = mix(W.rel[sl].p, rdy, ease(k));
        } // ease back instead of snapping
        W.last2 = W.last2 || {};
        if (pose !== rdy) {
          W.rel = W.rel || {};
          W.rel[sl] = { t: now, p: pose };
        }
        const moving = ps.run > 0.03,
          want = 'idle'; /* legs are driven below (run / side step) */
        if (rr.p.anim !== want) rr.p.play(want);
        if (moving) {
          const up = {};
          for (const n in pose) if (!/^(thigh|shin|foot)/.test(n)) up[n] = pose[n];
          up.spine = [...(up.spine || []).filter(x => x[0] !== 'x'), ['x', 16]];
          const side = Math.abs(ps.vx || 0) > Math.abs(ps.vz || 0) * 1.4,
            ph = (ps.ph =
              (ps.ph == null ? sl.charCodeAt(1) || 0 : ps.ph) + dt * (side ? 5 + ps.mv * 2 : 4 + ps.mv * 1.7)),
            sn = Math.sin(ph),
            kn = Math.max(0, Math.cos(ph));
          if (side) {
            const d = Math.sign(ps.vx || 1) * (tOf(sl) === 'A' ? 1 : -1);
            Object.assign(up, {
              thighL: [
                ['x', -34 + 10 * sn],
                ['z', 6 + 12 * d * sn],
              ],
              shinL: [['x', 44 + 14 * kn]],
              thighR: [
                ['x', -34 - 10 * sn],
                ['z', -6 + 12 * d * sn],
              ],
              shinR: [['x', 44 + 14 * (1 - kn)]],
            });
            up.spine = [...up.spine.filter(x => x[0] !== 'x'), ['x', 22]];
          } // shuffle sideways, low
          else
            Object.assign(up, {
              thighL: [['x', -30 + 48 * sn]],
              shinL: [['x', 20 + 70 * Math.max(0, -sn)]],
              thighR: [['x', -30 - 48 * sn]],
              shinR: [['x', 20 + 70 * Math.max(0, sn)]],
            }); // run: knees up
          rr.p.over = mix(pose, up, ps.run);
        } // running: legs from the run, body leans in, racket ready
        else rr.p.over = pose;
      }
      // the stand: whoever sits out this game cheers from the benches, with a few fans
      const bench = [...(p.sitting || []), ...Object.keys(FANS)].slice(0, 4),
        BZ = [-6, -3.5, -1, 1.5];
      bench.forEach((s, i) => {
        const k = i % 3,
          g = GamePlayers3d.fig(W, s, i % 2 ? 'sit' : 'sitcheer', { h: FH * 0.95, yaw: Math.PI / 2, lite: !!FANS[s] });
        if (g) g.position.set(-GW / 2 - 0.7 - k * 1.1, 0.5 + k * 0.55 + 0.12, BZ[i]);
      });
      GamePlayers3d.hideAll(
        W,
        SL.map(sl => p.slots[sl] && p.slots[sl].s)
          .filter(Boolean)
          .concat(bench),
      );
      showBall(p, t, now, rp);
      W.bsh.visible = W.ball.visible;
      W.bsh.position.set(W.ball.position.x, 0.03, W.ball.position.z);
      // record for the replay (positions, ball, swings) — the last ~2.5 s
      if (!rp) {
        W.rec.push({
          t: now,
          ball: W.ball.visible ? W.ball.position.toArray() : null,
          pos: Object.fromEntries(SL.map(sl => [sl, W.pos[sl] && W.pos[sl].slice(0, 2)])),
          sw: Object.assign({}, W.sw),
        });
        while (W.rec.length && W.rec[0].t < now - 2600) W.rec.shift();
      }
    } else if (window.GamePlayers3d) {
      GamePlayers3d.hideAll(W);
      W.ball.visible = false;
      W.bsh.visible = false;
      W.mark.visible = false;
      if (W.streak) W.streak.clear();
    }
    if (rp) {
      // replay: overwrite with the recorded frame at half speed
      const rt = rp.t0 + (now - rp.s0) * 0.5,
        f = W.rec.find(x => x.t >= rt) || W.rec[W.rec.length - 1];
      if (!f || rt > rp.t1) W.replay = null;
      else {
        if (f.ball) {
          W.ball.visible = true;
          W.ball.position.fromArray(f.ball);
        }
        for (const sl of SL) {
          const s = p && p.slots[sl] && p.slots[sl].s,
            rr = s && GamePlayers3d.rec(W, s);
          if (rr && f.pos[sl]) {
            rr.wrap.position.set(f.pos[sl][0], 0, f.pos[sl][1]);
            const sw = f.sw[sl],
              st = sw ? (rt - sw.t) / 1000 : 99;
            rr.p.over = sw && st < 1 ? track(SWINGS[sw.k], st - sw.lead) : RDY;
          }
        }
      }
    }
    laviStep(dt, now);
    // cameras
    const split = live && p.split && !W.replay,
      vw = W.cv.width,
      vh = W.cv.height;
    if (W.replay) {
      const h = W.replay.hp;
      W.cam.position.lerp(
        new W.T.Vector3(h[0] - 2.2 * sgn(W.replay.ht), 1.5, h[1] - 3.6 * sgn(W.replay.ht)),
        Math.min(1, dt * 3),
      );
      W.cam.fov = 38;
      W.cam.lookAt(h[0], 1.05, h[1]);
    } else {
      W.cam.position.lerp(W.camP, Math.min(1, dt * 2));
      W.cam.fov = split ? 46 : 44;
      const look = W.camL.clone();
      if (W.ball.visible && live) look.x += W.ball.position.x * 0.22;
      W.cam.lookAt(look);
      if (window.TN3D_CAM) TN3D_CAM(W, look);
    }
    W.R.setScissorTest(!!split);
    if (split) {
      const hw = Math.floor(vw / 2) - 2;
      W.cam.aspect = hw / vh;
      W.cam.updateProjectionMatrix();
      W.cam2.position.set(W.fx.B * 0.7, W.cam.position.y, -W.cam.position.z);
      W.cam2.fov = 45;
      W.cam2.aspect = hw / vh;
      W.cam2.lookAt(W.fx.B * 0.62 + (W.ball.visible ? W.ball.position.x * 0.22 : 0), 0, 0);
      W.cam2.updateProjectionMatrix();
      laviFrame(W.cam);
      W.R.setViewport(0, 0, hw / pr, vh / pr);
      W.R.setScissor(0, 0, hw / pr, vh / pr);
      W.R.render(W.sc, W.cam);
      laviFrame(W.cam2);
      W.R.setViewport((vw - hw) / pr, 0, hw / pr, vh / pr);
      W.R.setScissor((vw - hw) / pr, 0, hw / pr, vh / pr);
      W.R.render(W.sc, W.cam2);
    } else {
      W.cam.aspect = vw / vh;
      W.cam.updateProjectionMatrix();
      W.R.setViewport(0, 0, vw / pr, vh / pr);
      laviFrame(W.cam);
      W.R.render(W.sc, W.cam);
    }
  }
  function pock(v) {
    const a = L.ac && L.ac();
    if (!a || L.muted) return;
    const n = a.currentTime,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(520, n);
    o.frequency.exponentialRampToValueAtTime(240, n + 0.05);
    g.gain.setValueAtTime(0.35 * v, n);
    g.gain.exponentialRampToValueAtTime(0.001, n + 0.09);
    o.connect(g).connect(a.destination);
    o.start(n);
    o.stop(n + 0.1);
  }
  function sync(S) {
    const p = S.pub,
      out = p.phase === 'setup' || p.phase === 'end';
    W.camP.set(0, out ? 12 : 7.8, out ? 26 : 21.6);
    if (!p.slots) return;
    if (p.gid !== W.gid) {
      W.gid = p.gid;
      W.seenK = p.ball ? p.ball.k : 0;
      W.sw = {};
      W.pos = {};
    }
    // a new shot: the hitter swings (forehand or backhand from where the ball is, a volley at the net, up and over on a serve), pock as it leaves the racket
    if (p.ball && p.ball.k > W.seenK) {
      W.seenK = p.ball.k;
      const b = p.ball,
        sl = b.from,
        ps = W.pos[sl] || [0, 0],
        wait = Math.max(0, b.t0 - L.now());
      if (b.kind === 'serve') W.sw[sl] = { k: 'sv', t: performance.now() + wait, lead: 0 };
      else {
        const fh = sgn(tOf(sl)) * -1 * (b.x0 * XW - ps[0]) <= 0.1,
          pk = W.prep && W.prep[sl];
        W.sw[sl] = {
          k: pk || ((p.role || {})[sl] === 'net' && b.kind === 'volley' ? 'vol' : fh ? 'fh' : 'bh'),
          t: performance.now() + wait,
          lead: 0,
        };
        if (W.prep) delete W.prep[sl];
      }
      setTimeout(() => {
        if (W) pock(b.kind === 'smash' || b.kind === 'top' || b.how === 'ace' ? 1.3 : 1);
      }, wait);
    }
    if (p.phase === 'point' && p.last && W.ptK !== p.last.k) {
      W.ptK = p.last.k;
      const l = p.last;
      L.sfx(l.game ? 'win' : l.how === 'miss' && l.why === 'none' ? 'ding' : 'score');
      if (l.how === 'miss' && l.why && l.why !== 'none' && l.ball)
        W.sw[l.ball.to] = { k: 'fh', t: performance.now(), lead: l.why === 'early' ? -0.2 : 0.2 };
      const st = stray(p, l);
      if (st && W.lv)
        setTimeout(() => {
          if (!W) return;
          W.stray.position.set(st[0], 0.1, st[1]);
          W.stray.visible = true;
          if (W.lv.q.length < 2) W.lv.q.push(st);
        }, 900);
      if (l.how === 'miss' && l.why === 'none' && l.shots >= 3 && l.ball && !p.split) {
        // a clean winner: slow replay close to the hitter
        const hs = l.ball.from,
          f = W.rec.length && W.rec[W.rec.length - 1],
          hp = f && f.pos[hs];
        if (hp) W.replay = { s0: performance.now() + 700, t0: f.t - 1500, t1: f.t, hp, ht: tOf(hs), who: hs };
      }
      // the winners cheer a game point
      if (l.game)
        for (const sl of SL) {
          const s = p.slots[sl] && p.slots[sl].s;
          if (s) TM.act3(W, s, tOf(sl) === l.w ? 'cheer' : 'sulk', { yaw: tOf(sl) === 'A' ? 0 : Math.PI });
        }
    }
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
  const PTS = ['0', '15', '30', '40'];
  function callOf(p) {
    const x = p.pts.A,
      y = p.pts.B;
    if (x >= 3 && y >= 3) return x === y ? 'Deuce' : 'Advantage';
    return PTS[Math.min(3, x)] + ' - ' + PTS[Math.min(3, y)];
  }
  const tName = (S, p, t) => [p.slots[t + '0'].s, p.slots[t + '1'].s].map(s => nmS(S, p, s)).join(' and ');
  function popOf(S, p) {
    const l = p.last;
    if (!l) return null;
    const w = tName(S, p, l.w);
    if (l.game) return ['big', 'Game!', `${w} · ${p.games.A} - ${p.games.B}`];
    const sub = callOf(p);
    if (l.how === 'double') return ['', 'Double fault', `Point ${w}. ${sub}`];
    if (l.how === 'net') return ['', 'Into the net', `Point ${w}. ${sub}`];
    if (l.how === 'long') return ['', 'Out!', `Point ${w}. ${sub}`];
    if (l.how === 'wide') return ['', 'Wide!', `Point ${w}. ${sub}`];
    if (l.why === 'none') return [l.shots === 1 ? 'big' : '', l.shots === 1 ? 'ACE!' : 'Winner!', `Point ${w}. ${sub}`];
    return ['', l.why === 'early' ? 'Too early!' : 'Too late!', `Point ${w}. ${sub}`];
  }
  function bar(S, p) {
    const n = Math.ceil(p.bestOf / 2),
      on = p.ball && p.phase === 'rally' ? p.ball.to : null;
    const face = sl => {
      const s = p.slots[sl].s;
      return `${p.server === sl && (p.phase === 'serve' || p.phase === 'rally') ? '' : ''}<span style="--pc:${colS(S, s)};display:contents">${avS(S, s).replace('class="av', `class="av${on === sl ? ' on' : ''}`)}</span>`;
    };
    const dots = (t, c) =>
      p.rot
        ? ''
        : `<div class="tndots ${c}">${Array.from({ length: n }, (_, k) => `<i class="${k < p.games[t] ? 'on' : ''}"></i>`).join('')}</div>`;
    const lab =
      p.phase === 'fault'
        ? (p.call || 'Fault').toUpperCase()
        : p.rot
          ? `GAME ${Math.min(p.gameN + 1, p.rotGames)} OF ${p.rotGames}`
          : `GAME ${p.games.A + p.games.B + 1} · ${p.bestOf === 1 ? 'ONE GAME' : 'BEST OF ' + p.bestOf}`;
    return (
      dots('A', 'l') +
      dots('B', 'r') +
      `<div class="tnbar">${face('A0')}${face('A1')}<div class="sc">${callOf(p)}<small>${lab}</small></div>${face('B0')}${face('B1')}</div>`
    );
  }
  function rot(S, p) {
    if (!p.rot) return '';
    const sc = p.scores || {},
      on = SL.map(sl => p.slots[sl].s);
    return `<div class="tnrot"><h3>Games won</h3>${[...p.P]
      .sort((a, b) => (sc[b] || 0) - (sc[a] || 0))
      .map(
        s =>
          `<div class="${on.includes(s) ? '' : 'off'}" style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nmS(S, p, s)}${on.includes(s) ? '' : ' (sits)'}</span><b>${sc[s] || 0}</b></div>`,
      )
      .join('')}</div>`;
  }
  function hud(S) {
    const p = S.pub,
      ph = p.phase;
    if (ph === 'setup') {
      const n = p.P.length;
      const how =
        n === 1
          ? 'You and a computer partner against two computer players.'
          : n === 2
            ? p.pair === 'team'
              ? 'You two on the same side against two computer players.'
              : 'Against each other, each with a computer partner. Split screen.'
            : n === 3
              ? 'Two against one plus a computer partner.'
              : n === 4
                ? 'Two against two.'
                : `Two against two, and everyone rotates in each game. ${n === 5 ? 5 : 6} games, most games won wins.`;
      return `<div class="tncard"><h1>Tennis</h1><p>Doubles on a sunny grass court. ${how}${p.rot ? '' : ` ${p.bestOf === 1 ? 'One game.' : `Best of ${p.bestOf} games.`}`}</p>
        <div class="vs"><div class="tm">${['A0', 'A1'].map(sl => `<div>${figS(p.slots[sl].s, 'happy')}<b>${nmS(S, p, p.slots[sl].s)}</b></div>`).join('')}</div><em>VS</em><div class="tm">${['B0', 'B1'].map(sl => `<div>${figS(p.slots[sl].s, 'happy')}<b>${nmS(S, p, p.slots[sl].s)}</b></div>`).join('')}</div></div>
        <p>Hold the button on your phone and swing it like a racket as the ball reaches you.</p><p class="pill">${nmS(S, p, p.P[0])} presses Start</p></div>`;
    }
    if (!p.slots || ph === 'end') return '';
    const sb =
      bar(S, p) +
      rot(S, p) +
      (p.split
        ? `<div class="tnsplit"></div>${['A', 'B']
            .map((t, i) => {
              const s = p.slots[t + '0'].s;
              return `<div class="tnwho" style="${i ? 'right' : 'left'}:30px;--pc:${colS(S, s)}">${avS(S, s)}${nmS(S, p, s)}</div>`;
            })
            .join('')}`
        : '');
    if (W && W.replay)
      return sb + `<div class="tntag">▶▶ <b>Replay</b> &nbsp;${nmS(S, p, p.slots[W.replay.who].s)}'s winner</div>`;
    if (ph === 'intro')
      return (
        sb +
        `<div class="tncard"><div class="vs"><div class="tm">${['A0', 'A1'].map(sl => `<div>${figS(p.slots[sl].s, 'happy')}<b>${nmS(S, p, p.slots[sl].s)}</b></div>`).join('')}</div><em>VS</em><div class="tm">${['B0', 'B1'].map(sl => `<div>${figS(p.slots[sl].s, 'happy')}<b>${nmS(S, p, p.slots[sl].s)}</b></div>`).join('')}</div></div>${p.sitting && p.sitting.length ? `<p>${p.sitting.map(s => nmS(S, p, s)).join(' and ')} sit${p.sitting.length > 1 ? '' : 's'} out this game</p>` : ''}</div>`
      );
    const who = sl => {
      const c = p.ctrl && p.ctrl[sl];
      return c || p.slots[sl].s;
    };
    if (ph === 'serve') {
      const c = who(p.server);
      return (
        sb +
        (isCpu(c) || !c
          ? ''
          : `<div class="tnpill go" style="--pc:${colS(S, c)}">${avS(S, c)}${nmS(S, p, c)}: ${p.toss ? 'swipe up!' : 'toss the ball up'}${p.fault ? ' (second serve)' : ''}</div>`)
      );
    }
    if (ph === 'fault')
      return sb + `<div class="tnpop"><b>${esc(p.call || 'Fault')}</b><span>Second serve</span></div>`;
    if (ph === 'rally' && p.ball) {
      const c = p.ctrl && p.ctrl[p.ball.to];
      return (
        sb + (c ? `<div class="tnpill" style="--pc:${colS(S, c)}">${avS(S, c)}${nmS(S, p, c)}: swipe up!</div>` : '')
      );
    }
    if (ph === 'point') {
      const x = popOf(S, p);
      return sb + (x ? `<div class="tnpop ${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></div>` : '');
    }
    return sb;
  }
  L.game('tvtennis', {
    title: 'Tennis',
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      if (!el.querySelector('.tntv')) {
        el.innerHTML = `<div class="tntv"><canvas class="tncv"></canvas><div class="tnhud"></div></div>`;
        el.__hk = null;
        if (W) dispose();
      }
      const h = el.querySelector('.tnhud');
      if (!W) {
        if (!el.__tnLoading) {
          el.__tnLoading = 1;
          paint(h, '<div class="tnload">Rolling out the court…</div>');
          K.libs(false)
            .then(({ T }) => {
              el.__tnLoading = 0;
              if (!el.isConnected) return;
              build(el.querySelector('.tntv'), T);
              const S2 = L.state;
              if (S2 && S2.key === 'tvtennis') {
                sync(S2);
                h.__hk = null;
                paint(h, hud(S2));
              }
            })
            .catch(e => {
              el.__tnLoading = 0;
              console.error(e);
              paint(h, '<div class="tnload">This TV could not draw 3D</div>');
            });
        }
        return;
      }
      sync(S);
      paint(h, hud(S));
      if (!el.__tnHud)
        el.__tnHud = setInterval(() => {
          const S2 = L.state;
          if (!W || !el.isConnected || !S2 || S2.key !== 'tvtennis') {
            clearInterval(el.__tnHud);
            el.__tnHud = 0;
            return;
          }
          paint(h, hud(S2));
        }, 250); // the replay tag comes and goes between server updates
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat;
      if (p.over) {
        el.dataset.tn = '';
        const won =
          p.over.winner === me ||
          (p.slots && SL.some(sl => p.slots[sl].s === me && p.slots[mateOf(sl)].s === p.over.winner));
        return paint(
          el,
          `<div class="waitbox"><b>${won ? 'You won!' : p.over.winner === 'tie' ? 'A tie!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      }
      if (!p.P.includes(me)) {
        el.dataset.tn = '';
        return paint(el, `<div class="waitbox"><b>Watch the TV</b><span>Tennis is on</span></div>`);
      }
      if (p.phase === 'setup') {
        el.dataset.tn = '';
        if (me !== p.P[0])
          return paint(
            el,
            `<div class="waitbox">${L.fig(me, 'happy')}<b>Tennis</b><span>${nmS(S, p, p.P[0])} starts the game.</span>${K.motionRow('swing', 'Swipe up when the ball reaches you.')}</div>`,
          );
        const opts = [
          [1, '1 game'],
          [3, 'Best of 3'],
          [5, 'Best of 5'],
        ];
        return paint(
          el,
          `<h1 class="h">Tennis</h1><p class="hs">Doubles: two on each side. Computer players fill the empty spots.</p>
          ${p.P.length === 2 ? `<div class="tnopt"><button data-a="tn-pair" data-v="vs" class="${p.pair !== 'team' ? 'on' : ''}">Against each other</button><button data-a="tn-pair" data-v="team" class="${p.pair === 'team' ? 'on' : ''}">Same team</button></div>` : ''}
          ${p.rot ? `<p class="hs">Everyone rotates in: ${p.P.length === 5 ? 5 : 6} games, most games won wins.</p>` : `<div class="tnopt">${opts.map(([v, t]) => `<button data-a="tn-len" data-v="${v}" class="${p.bestOf === v ? 'on' : ''}">${t}</button>`).join('')}</div>`}
          <p class="hs">Your player runs to the ball for you. Hold the big button and swing your phone like a racket as the ball reaches you. Early hits cross court, late hits down the line. To serve, press to toss the ball up, then swing as it drops.</p>${K.motionRow('swing', 'Swipe up when the ball reaches you.')}<button class="btn pink" data-a="tn-go" style="margin-top:auto">Start</button>`,
        );
      }
      const mineAny = p.slots && SL.some(sl => p.slots[sl].s === me || (p.ctrl && p.ctrl[sl] === me));
      if (mineAny && ['intro', 'serve', 'fault', 'rally', 'point'].includes(p.phase)) return racket(el, S);
      el.dataset.tn = '';
      const sc = p.scores || {},
        rank = [...p.P]
          .sort((a, b) => (sc[b] || 0) - (sc[a] || 0))
          .map(s => `<div>${L.av(s)}<span>${nmS(S, p, s)}</span><b>${sc[s] || 0}</b></div>`)
          .join('');
      return paint(
        el,
        `<div class="waitbox">${L.fig(me, 'happy')}<b>${p.rot ? 'You sit out this game' : 'Watch the TV'}</b><span>You play again next game</span><div class="tnlist">${rank}</div></div>`,
      );
    },
    act(a, b) {
      if (a === 'tn-go') {
        K.askMotion();
        L.g('go');
      }
      if (a === 'tn-len') L.g('len', { v: +b.dataset.v });
      if (a === 'tn-pair') L.g('pair', { v: b.dataset.v });
    },
  });
  K.on(() => {
    try {
      const S = L.state;
      if (S && S.key === 'tvtennis') {
        const gm = document.getElementById('gm');
        if (gm) {
          gm.__hk = null;
          gm.dataset.tn = '';
          GameViews.tvtennis.ph(gm, S);
        }
      }
    } catch (error) {
      report(error);
    }
  });

  /* the phone is the racket: hold the button and swing (no motion: swipe, ) */
  let WT = null;
  /*
   * the pad shows the court from your own end: the ball flies towards you and a ring closes round
   * the spot where you hit it. Swing when the ring meets the ball.
   */
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    BALL_ARC = { lob: 0.62, serve: 0.16, smash: 0.12 };
  function drawPad(pad) {
    const cv = pad.querySelector('canvas'),
      c = cv.getContext('2d');
    let W = 0,
      H = 0;
    const small = document.documentElement.classList.contains('tn3d'), // one phone: the court is already above the pad
      far = 0.4;
    /* u: 0 = their baseline, 1 = yours; x: -1..1 across; up: height above the grass */
    const at = (x, u, up = 0) => {
      const s = 1 / (1 + (1 - u) * (1 / far - 1)),
        top = H * 0.24,
        y = top + ((H * 0.86 - top) * (s - far)) / (1 - far);
      return [W / 2 + x * W * 0.42 * s, y - up * H * 0.5 * s, s];
    };
    const line = (...pts) => {
      c.beginPath();
      pts.forEach(([x, u], i) => c[i ? 'lineTo' : 'moveTo'](...at(x, u)));
      c.stroke();
    };
    const court = () => {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#8FD3F5');
      g.addColorStop(0.2, '#DDF3FB');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      const hedge = H * 0.2;
      for (const [col, r, dy] of [
        ['#6DBB5B', 0.085, -0.035],
        ['#4E9F45', 0.07, 0],
      ]) {
        c.fillStyle = col;
        c.beginPath();
        for (let i = -1; i < 12; i++) c.arc((i + (dy ? 0.5 : 0)) * W * 0.1, hedge + dy * H, W * r, 0, 7);
        c.fill();
      }
      c.fillStyle = '#2F7D3B';
      c.fillRect(0, hedge, W, H * 0.045);
      const y0 = H * (small ? 0 : 0.243);
      for (let i = 0; i < 9; i++) {
        c.fillStyle = i % 2 ? '#5CBB4C' : '#4FAE41';
        const a = small ? (i / 9) * H : at(0, i / 8)[1],
          b = small ? ((i + 1) / 9) * H : i < 8 ? at(0, (i + 1) / 8)[1] : H;
        c.fillRect(0, i ? a : y0, W, b - (i ? a : y0) + 1);
      }
      if (small) return;
      c.strokeStyle = '#fff';
      c.lineWidth = Math.max(2, W * 0.008);
      c.lineJoin = 'round';
      line([-1, 0], [1, 0], [1, 1], [-1, 1], [-1, 0]);
      line([-0.76, 0], [-0.76, 1]);
      line([0.76, 0], [0.76, 1]);
      line([-0.76, 0.23], [0.76, 0.23]);
      line([-0.76, 0.77], [0.76, 0.77]);
      line([0, 0.23], [0, 0.77]);
    };
    const net = () => {
      if (small) return;
      const [x0, y] = at(-1.12, 0.5),
        [x1] = at(1.12, 0.5),
        h = H * 0.05;
      c.fillStyle = 'rgba(30,40,60,.28)';
      c.fillRect(x0, y - h, x1 - x0, h);
      c.strokeStyle = 'rgba(255,255,255,.4)';
      c.lineWidth = 1;
      c.beginPath();
      for (let x = x0; x < x1; x += W * 0.022) {
        c.moveTo(x, y - h);
        c.lineTo(x, y);
      }
      c.stroke();
      c.fillStyle = '#fff';
      c.fillRect(x0, y - h - 3, x1 - x0, 5);
    };
    const ball = (x, y, r, floor) => {
      if (floor != null) {
        c.fillStyle = 'rgba(20,60,20,.3)';
        c.beginPath();
        c.ellipse(x, floor, r, r * 0.36, 0, 0, 7);
        c.fill();
      }
      c.fillStyle = '#D8F03C';
      c.strokeStyle = '#7FA212';
      c.lineWidth = Math.max(1.5, r * 0.13);
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.stroke();
      c.save();
      c.clip();
      c.strokeStyle = '#fff';
      c.lineWidth = Math.max(1, r * 0.16);
      for (const d of [-1, 1]) {
        c.beginPath();
        c.arc(x + d * r * 1.3, y, r, 0, 7);
        c.stroke();
      }
      c.restore();
    };
    /* left: ms until the perfect moment */
    const ring = (x, y, r, left) => {
      const now = Math.abs(left) < 130,
        k = Math.max(0, Math.min(1, left / 900));
      c.strokeStyle = 'rgba(255,255,255,.95)';
      c.lineWidth = Math.max(3, r * 0.14);
      c.beginPath();
      c.arc(x, y, r * 1.25, 0, 7);
      c.stroke();
      c.strokeStyle = now ? '#fff' : '#E0357F';
      c.lineWidth = Math.max(5, r * (now ? 0.36 : 0.22));
      c.beginPath();
      c.arc(x, y, r * (1.25 + k * 2.4), 0, 7);
      c.stroke();
    };
    const paint = () => {
      const S = L.state,
        p = S && S.key === 'tvtennis' && S.pub;
      if (!p || !p.slots) return;
      const w = pad.clientWidth,
        h = pad.clientHeight,
        d = Math.min(2, devicePixelRatio || 1);
      if (!w || !h) return;
      if (w !== W || h !== H) {
        W = w;
        H = h;
        cv.width = w * d;
        cv.height = h * d;
      }
      c.setTransform(d, 0, 0, d, 0, 0);
      court();
      const me = L.seat,
        now = L.now(),
        slot = SL.find(sl => p.slots[sl].s === me) || SL.find(sl => p.ctrl && p.ctrl[sl] === me) || 'A0',
        mine = tOf(slot),
        flip = mine === 'A' ? 1 : -1,
        R = small ? H * 0.14 : W * 0.075,
        b = p.ball;
      if (p.phase === 'serve' && p.ctrl && p.ctrl[p.server] === me) {
        net();
        const [bx, by] = small ? [W * 0.87, H * 0.9] : at(p.serveSide * 0.45, 0.9),
          hit = by - H * (small ? 0.4 : 0.2);
        if (!p.toss) return ball(bx, by - R, R, by);
        const t = now - p.toss,
          k = t / p.tossPeak;
        ring(bx, hit, R, p.tossPeak - t);
        const y =
          k < 1
            ? hit + (by - R - hit) * (1 - k) - Math.sin(k * Math.PI) * H * 0.2
            : hit + (k - 1) * H * 0.5; // missed: it drops back down
        return ball(bx, Math.min(by - R, y), R, by);
      }
      if (p.phase !== 'rally' || !b) return net();
      if (small) {
        if (p.ctrl[b.to] !== me) return;
        const left = b.at + p.lat - now;
        if (pad.parentNode.parentNode.__k !== b.k) ring(W * 0.87, H * 0.5, R, left);
        return ball(W * 0.87, H * 0.5 - (left / (b.at - b.t0)) * (H * 0.5 + R), R);
      }
      const k = Math.max(0, Math.min(1.12, (now - b.t0 - p.lat) / (b.at - b.t0))),
        toMe = tOf(b.to) === mine,
        end = 0.5 + b.d1 * 0.4,
        from = 0.5 - b.d0 * 0.5,
        u = toMe ? from + (end - from) * k : 1 - from + (1 - end - (1 - from)) * k,
        x = (b.x0 + (b.x1 - b.x0) * k) * flip * 0.76,
        up = Math.sin(Math.min(1, k) * Math.PI) * (BALL_ARC[b.kind] || 0.24) + 0.1,
        over = toMe ? u < 0.5 : u > 0.5;
      const flying = () => {
        const [gx, gy, s] = at(x, u),
          [, y] = at(x, u, up);
        ball(gx, y, Math.max(6, R * s), gy);
      };
      if (!toMe || p.ctrl[b.to] !== me) {
        if (over !== toMe) net();
        flying();
        if (over === toMe) net();
        return;
      }
      if (over) flying();
      net();
      const [hx, hy] = at(b.x1 * flip * 0.76, end, 0.1);
      if (pad.parentNode.parentNode.__k !== b.k) ring(hx, hy, R, b.at + p.lat - now);
      if (!over) flying();
    };
    const step = () => {
      if (!pad.isConnected) return;
      paint();
      if (calm) setTimeout(step, 60);
      else requestAnimationFrame(step);
    };
    step();
  }
  /* one side's points the way they are called: 0, 15, 30, 40, Ad */
  const ptsOf = (p, t) => {
    const a = p.pts[t],
      b = p.pts[t === 'A' ? 'B' : 'A'];
    return a >= 3 && b >= 3 ? (a > b ? 'Ad' : 40) : PTS[Math.min(3, a)];
  };
  function racket(el, S) {
    const p = S.pub,
      me = L.seat,
      myBall = q => q.ball && q.ctrl && q.ctrl[q.ball.to] === me,
      mySrv = q => q.ctrl && q.ctrl[q.server] === me;
    if (el.dataset.tn !== 'rk' || !el.querySelector('.tnc')) {
      el.dataset.tn = 'rk';
      el.__hk = null;
      el.innerHTML = `<div class="tnc"><div class="tnhd"></div><div class="tnpad"><canvas></canvas><b></b><span></span></div><div class="tnres"></div><div class="tnmo"></div></div>`;
      const pad = el.querySelector('.tnpad'),
        res = el.querySelector('.tnres');
      drawPad(pad);
      const can = () => {
        const s = L.state;
        if (!s || s.key !== 'tvtennis') return false;
        const q = s.pub;
        if (q.phase === 'serve') return mySrv(q) && !!q.toss && el.__sv !== q.toss;
        return q.phase === 'rally' && myBall(q) && el.__k !== q.ball.k && L.now() > q.ball.t0 + 200;
      };
      const go = sw => {
        const q = L.state.pub;
        if (q.phase === 'serve') el.__sv = q.toss;
        else el.__k = q.ball.k;
        L.g('swing', { at: sw.at, pow: sw.pow, how: sw.how, aim: sw.aim });
        L.buzz && L.buzz([25, 20, 50]);
        res.textContent =
          sw.how === 'top'
            ? 'Topspin!'
            : sw.how === 'lob'
              ? 'Lob!'
              : sw.how === 'tap'
                ? 'Swing!'
                : sw.aim != null && Math.abs(sw.aim) > 0.25
                  ? `Swing ${sw.aim < 0 ? 'left' : 'right'}! ${Math.round(sw.pow * 100)}% power`
                  : `Swing! ${Math.round(sw.pow * 100)}% power`;
      };
      let dn = null; /* swipe to swing */
      const SWD = 26,
        cl = (v, a, b) => Math.max(a, Math.min(b, v));
      const streak = (dx, dy) => {
        try {
          const r = pad.getBoundingClientRect(),
            k = document.createElement('i');
          k.className = 'tnstreak';
          const ln = Math.min(160, Math.hypot(dx, dy) * 2.2 + 40);
          k.style.cssText = `left:${dn.x - r.left}px;top:${dn.y - r.top}px;width:${ln}px;transform:rotate(${Math.atan2(dy, dx)}rad)`;
          pad.appendChild(k);
          setTimeout(() => k.remove(), 420);
        } catch (error) {
          report(error);
        }
      };
      const toss = () => {
        L.g('toss', { at: L.now() });
        L.buzz && L.buzz(15);
        res.textContent = 'Ball up! Swipe up as it drops';
      };
      const fire = e => {
        // the swipe crossed the line: that moment is the hit
        const d = dn;
        if (!d || d.done) return;
        d.done = 1;
        const dx = e.clientX - d.x,
          dy = e.clientY - d.y,
          ms = Math.max(16, performance.now() - (d.t0 || d.t)),
          v =
            Math.hypot(e.clientX - (d.t0 ? d.x0 : d.x), e.clientY - (d.t0 ? d.y0 : d.y)) /
            ms /* a waiting thumb does not weaken the hit */,
          q = L.state && L.state.pub;
        if (q && q.phase === 'serve' && mySrv(q) && !q.toss) {
          d.toss = 1;
          streak(dx, dy);
          return toss();
        }
        if (d.toss || !can()) return;
        streak(dx, dy);
        const lob = dy > 0 && dy >= Math.abs(dx) * 0.8,
          pow = cl(0.3 + v * 0.45, 0.3, 1),
          aim = !lob && Math.abs(dx) > 16 ? cl(dx / Math.max(28, -dy), -1, 1) : null;
        go({ at: L.now(), pow, how: lob ? 'lob' : 'swing', aim });
      };
      pad.addEventListener('pointerdown', e => {
        e.preventDefault();
        const q = L.state && L.state.pub;
        if (!q) return;
        if (K.needPerm() && !K.MO.ok && !K.MO.asked) K.askMotion();
        try {
          pad.setPointerCapture(e.pointerId);
        } catch (error) {
          report(error);
        }
        dn = { x: e.clientX, y: e.clientY, at: L.now(), t: performance.now() };
        pad.classList.add('held');
        el.__hold = true;
        L.g('grip', { on: true });
        if (K.MO.ok && q.phase === 'serve' && mySrv(q) && !q.toss) {
          toss();
          dn.toss = 1;
        }
      });
      pad.addEventListener('pointermove', e => {
        if (!dn || dn.done || K.MO.ok) return;
        {
          const n9 = performance.now();
          if (n9 - (dn.lt || dn.t) > 60) {
            dn.x0 = dn.lx == null ? dn.x : dn.lx;
            dn.y0 = dn.ly == null ? dn.y : dn.ly;
            dn.t0 = n9 - 16;
          }
          dn.lt = n9;
          dn.lx = e.clientX;
          dn.ly = e.clientY;
        }
        if (Math.hypot(e.clientX - dn.x, e.clientY - dn.y) >= SWD) fire(e);
      });
      const up = e => {
        if (!dn) return;
        const d = dn;
        pad.classList.remove('held');
        el.__hold = false;
        el.__relT = performance.now();
        L.g('grip', { on: false });
        if (K.MO.ok || d.toss || d.done) {
          dn = null;
          return;
        } // with motion the swing itself is the hit
        if (e && e.clientX != null && Math.hypot(e.clientX - d.x, e.clientY - d.y) >= SWD * 0.6) {
          fire(e);
          dn = null;
          return;
        } // a short quick swipe
        dn = null;
        const q = L.state && L.state.pub;
        if (q && q.phase === 'serve' && mySrv(q) && !q.toss) return toss(); // a tap still tosses the serve
        res.textContent = 'Swipe up to swing!';
      };
      pad.addEventListener('pointerup', up);
      pad.addEventListener('pointercancel', () => {
        if (!dn) return;
        dn = null;
        pad.classList.remove('held');
        el.__hold = false;
        L.g('grip', { on: false });
      });
      if (WT) WT.stop();
      WT = TM.watch({
        can: () => can() && (el.__hold || performance.now() - (el.__relT || 0) < 700),
        onSwing: go,
        lo: 250,
        hi: 1000,
        thr: 280,
      });
    }
    const pad = el.querySelector('.tnpad'),
      b = pad.querySelector('b'),
      sp = pad.querySelector('span'),
      serve = p.phase === 'serve' && mySrv(p),
      mine = serve || (p.phase === 'rally' && myBall(p));
    const partner =
      p.phase === 'rally' && p.ball && !mine && SL.some(sl => p.slots[sl].s === me && tOf(sl) === tOf(p.ball.to));
    const tb = serve
      ? p.toss
        ? K.MO.ok
          ? 'Swing!'
          : 'Swipe up!'
        : 'Your serve'
      : mine
        ? K.MO.ok
          ? 'Swing!'
          : 'Swipe up!'
        : partner
          ? "Partner's ball"
          : 'Get ready';
    const ts = serve
      ? p.toss
        ? K.MO.ok
          ? 'Swing as the ball drops.'
          : 'Swipe up as the ball drops. Faster swipe = harder serve.'
        : K.MO.ok
          ? 'Press the button to toss the ball up.'
          : 'Swipe up (or tap) to toss the ball up.'
      : mine
        ? K.MO.ok
          ? 'Hold the button and swing! Early = cross court, late = down the line.'
          : 'Swipe where you want it to go. Fast is topspin, down is a lob.'
        : K.MO.ok
          ? 'Swing when the ring meets the ball.'
          : 'Swipe up when the ring meets the ball.';
    if (b.textContent !== tb) b.textContent = tb;
    if (sp.textContent !== ts) sp.textContent = ts;
    pad.classList.toggle('mine', !!mine && !serve);
    pad.classList.toggle('srv', !!serve);
    // buzz when the ball is coming to you, and again just before it arrives
    if (mine && !serve && p.ball && el.__bz !== p.ball.k) {
      el.__bz = p.ball.k;
      L.buzz && L.buzz(15);
      const w = p.ball.at - L.now() - 220;
      if (w > 0)
        setTimeout(() => {
          const q = L.state && L.state.pub;
          if (q && q.ball && q.ball.k === el.__bz) L.buzz && L.buzz(35);
        }, w);
    }
    {
      const rs = el.querySelector('.tnres');
      if (rs && p.phase !== 'serve' && /^Ball up/.test(rs.textContent)) rs.textContent = '';
    }
    const hd = el.querySelector('.tnhd'),
      mt = SL.find(sl => p.slots[sl].s === me),
      myT = mt ? tOf(mt) : 'A',
      oT = myT === 'A' ? 'B' : 'A';
    const half = (t, us) => {
      const lead = us && !isCpu(p.slots[t + '0'].s) && p.slots[t + '0'].s === me ? t + '0' : us ? mt || t + '0' : t + '0',
        mate = p.slots[mateOf(lead)].s,
        names = us ? `You & ${nmS(S, p, mate)}` : tName(S, p, t).replace(' and ', ' & '),
        sub = p.rot ? `${(p.scores || {})[p.slots[lead].s] || 0} games won` : `Games ${p.games[t]}`;
      return `<div class="${p.server && tOf(p.server) === t ? 'sv' : ''}" style="--pc:${colS(S, p.slots[lead].s)}">${avS(S, p.slots[lead].s)}<p><b>${names}</b><small>${sub}</small></p><em>${ptsOf(p, t)}</em></div>`;
    };
    const hh = half(myT, true) + half(oT, false);
    if (hd.__h !== hh) hd.innerHTML = hd.__h = hh;
    if (p.phase === 'fault' && p.lastFault && el.__fk !== p.lastFault.k && mySrv(p)) {
      el.__fk = p.lastFault.k;
      el.querySelector('.tnres').textContent =
        p.lastFault.why === 'early' ? 'Fault: too early. Second serve!' : 'Fault: too late. Second serve!';
    }
    if (p.phase === 'point' && p.last && el.__pk !== p.last.k) {
      el.__pk = p.last.k;
      const won = p.last.w === myT;
      el.querySelector('.tnres').textContent = won
        ? 'Your side won the point!'
        : p.last.how === 'net'
          ? 'Into the net'
          : p.last.how === 'long'
            ? 'Out'
            : p.last.how === 'wide'
              ? 'Wide'
              : p.last.how === 'double'
                ? 'Double fault'
                : p.last.why === 'early'
                  ? 'Too early'
                  : p.last.why === 'late'
                    ? 'Too late'
                    : 'Missed it';
      if (won) L.buzz && L.buzz([40, 40, 80]);
    }
    const mh = el.querySelector('.tnmo'),
      mr = K.motionRow('swing', 'Swipe up when the ball reaches you.');
    if (mh.__h !== mr) {
      mh.__h = mr;
      mh.innerHTML = mr;
    }
  }
})();
