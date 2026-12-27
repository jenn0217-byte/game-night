/* Made by tools/one-phone-screens.js from public/games/tvbowl.js. Do not edit here. */
/* Bowling on the TV, Wii Sports style: a themed Lavi Lanes alley, and swings read like a Wii remote.
   TV: a 3D alley (three.js, MIT) with real pin physics (cannon-es, MIT), loaded only when this game starts.
   Phones: move and turn, then hold the big button and swing the phone like a bowling ball (twist to curve). No motion
   sensor (plain http link, or permission off)? Hold and swipe up instead. The server keeps the score; the TV reports pins. */
(function () {
  const { esc } = L;
  const paint = (el, h) => {
    const hk = h.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_');
    if (el.__hk === hk && el.firstChild) return false;
    el.__hk = hk;
    return L.paint(el, h);
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const BW_GRIP =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g stroke="#2a1a33" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"><path d="M22 20C6 52 8 86 34 106" fill="none" stroke="#ffd84a" stroke-width="7"/><path d="M22 20C6 52 8 86 34 106" fill="none" stroke="#2a1a33" stroke-width="2" stroke-dasharray="0 9"/><path d="M26 96l9 11-14 2" fill="#ffd84a"/><rect x="46" y="8" width="38" height="74" rx="10" fill="#1c2540"/><rect x="51" y="16" width="28" height="52" rx="5" fill="#4fa3ff" stroke-width="2"/><path d="M53 20h12" stroke="#bfe0ff" stroke-width="4"/><path d="M80 52c14 2 18 12 16 26-2 16-14 26-30 26-14 0-22-8-24-18-1-8 2-14 8-16" fill="#f3c9a8"/><path d="M84 62c6 1 8 4 8 8M84 74c6 1 8 4 7 8M82 86c5 1 6 4 5 7" fill="none" stroke-width="3"/><path d="M48 70c-4-12 0-22 10-22 8 0 10 8 8 14l-3 10" fill="#f3c9a8"/><circle cx="62" cy="52" r="3" fill="#fff" stroke="none" opacity=".7"/></g></svg>'; // how to hold the phone: like a remote, thumb on the button
  const PIN = [];
  for (let r = 0; r < 4; r++)
    for (let k = 0; k <= r; k++) PIN.push({ x: (k - r / 2) * 0.3048, z: -18.29 - r * 0.2635 }); // pin 1..10
  const LANE_W = 1.054,
    HALF = LANE_W / 2,
    GUT = 0.235,
    FAR = -19.35,
    BALL_R = 0.108;
  const xAt = x => x * 0.4,
    yawOf = a => a * 0.055,
    speedOf = s => 5.9 + s * 3.5; // shared by TV and phone preview
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (s === 'p2' ? '#FF2D87' : '#1F6BFF');

  /* the score sheet */
  function marks(f, last) {
    if (!f || !f.length) return [];
    if (!last) {
      if (f[0] === 10) return ['', 'X'];
      const m = [f[0] ? String(f[0]) : '-'];
      if (f.length > 1) m.push(f[0] + f[1] === 10 ? '/' : f[1] ? String(f[1]) : '-');
      return m;
    }
    const m = [];
    let fresh = true,
      left = 10;
    for (const v of f) {
      if (fresh && v === 10) {
        m.push('X');
        left = 10;
        fresh = true;
      } else if (!fresh && v === left) {
        m.push('/');
        left = 10;
        fresh = true;
      } else {
        m.push(v ? String(v) : '-');
        left -= v;
        fresh = false;
      }
    }
    return m;
  }
  function cardRow(S, s, small) {
    const p = S.pub,
      N = p.N,
      c = (p.cards && p.cards[s]) || [],
      fr = (p.fr && p.fr[s]) || [],
      cur = p.P[p.cur] === s;
    let h = `<div class="bwrow ${cur ? 'cur' : ''}" style="--pc:${colOf(S, s)}"><div class="bwwho">${L.av(s)}<b>${nm(S, s)}</b></div>`;
    for (let i = 0; i < N; i++) {
      const last = i === N - 1,
        m = marks(fr[i], last),
        boxes = last ? 3 : 2,
        live = cur && i === p.f && p.phase !== 'end';
      h += `<div class="bwf ${last ? 'l' : ''} ${live ? 'live' : ''}"><i>${i + 1}</i><div class="bwb">${Array.from({ length: boxes }, (_, k) => `<span class="${m[k] === 'X' ? 'x' : m[k] === '/' ? 'sp' : ''}">${m[k] || ''}</span>`).join('')}</div><em>${c[i] != null ? c[i] : ''}</em></div>`;
    }
    return h + `<div class="bwtot"><em>${(p.scores && p.scores[s]) || 0}</em></div></div>`;
  }
  /* the phone's own score sheet: every bowler, every frame */
  function phoneSheet(S, only) {
    const p = S.pub;
    return `<div class="bwsheet ${p.N > 5 ? 'long' : ''}">${(only ? [only] : p.P)
      .map(s => {
        const c = (p.cards && p.cards[s]) || [],
          fr = (p.fr && p.fr[s]) || [];
        return `<div class="bwsh ${p.P[p.cur] === s ? 'cur' : ''}" style="--pc:${colOf(S, s)}"><p>${L.av(s)}<b>${s === L.seat ? 'You' : nm(S, s)}</b><strong>${(p.scores && p.scores[s]) || 0}</strong></p><div>${Array.from(
          { length: p.N },
          (_, i) => {
            const m = marks(fr[i], i === p.N - 1);
            return `<span class="${p.P[p.cur] === s && i === p.f ? 'live' : ''}"><small>${m.map(x => `<i class="${x === 'X' ? 'x' : x === '/' ? 'sp' : ''}">${x}</i>`).join('') || '&nbsp;'}</small><em>${c[i] != null ? c[i] : '&nbsp;'}</em></span>`;
          },
        ).join('')}</div></div>`;
      })
      .join('')}</div>`;
  }
  /* beside the lane while aiming: my last frames */
  function mySheet(S, me) {
    const p = S.pub,
      c = (p.cards && p.cards[me]) || [],
      fr = (p.fr && p.fr[me]) || [],
      lo = Math.max(0, Math.min(p.f - 3, p.N - 5));
    let h = '';
    for (let i = lo; i < Math.min(p.N, lo + 5); i++)
      h += `<li class="${i === p.f ? 'live' : ''}"><i>${i + 1}</i><b>${marks(fr[i], i === p.N - 1).filter(Boolean).join(' ')}</b><em>${c[i] != null ? c[i] : ''}</em></li>`;
    return `<div class="bwmine"><small>Your frames</small><ol>${h}</ol><p>Total <b>${(p.scores && p.scores[me]) || 0}</b></p></div>`;
  }
  const pinDia = stand =>
    `<div class="bwpins">${[6, 7, 8, 9, 3, 4, 5, 1, 2, 0].map((i, k) => `${k === 4 || k === 7 || k === 9 ? '<br>' : ''}<i class="${stand && stand[i] ? 'up' : ''}"></i>`).join('')}</div>`;
  const MARK = {
    strike: 'STRIKE!',
    double: 'DOUBLE!',
    turkey: 'TURKEY!',
    spare: 'SPARE!',
    gutter: 'Gutter ball',
    split: 'Split!',
    miss: 'Miss',
  };

  if (!document.getElementById('bw-css')) {
    const st = document.createElement('style');
    st.id = 'bw-css';
    st.textContent = `
.bwtv{position:absolute;inset:0;background:#0b1630;overflow:hidden;font-family:inherit}
.bwtv canvas.bwcv{position:absolute;inset:0;width:100%;height:100%;display:block}
.bwhud{position:absolute;inset:0;pointer-events:none}
.bwload{position:absolute;inset:0;display:grid;place-items:center;font-size:44px;font-weight:900;color:#fff}
.bwban{position:absolute;left:0;top:48px;display:flex;align-items:center;gap:18px;padding:12px 70px 12px 40px;background:linear-gradient(#2c3550,#161c2e);color:#fff;clip-path:polygon(0 0,100% 0,calc(100% - 40px) 100%,0 100%);box-shadow:0 6px 0 rgba(0,0,0,.25);animation:bwin .45s cubic-bezier(.3,1.4,.5,1) both}
.bwban .av{width:72px;height:72px}.bwban b{font-size:46px;font-weight:900}.bwban span{font-size:26px;font-weight:700;opacity:.85;display:block}
.bwban.sm{top:24px;padding:8px 56px 8px 24px}.bwban.sm .av{width:52px;height:52px}.bwban.sm b{font-size:32px}.bwban.sm span{font-size:20px}
.bwpinbox{position:absolute;left:28px;top:122px;background:rgba(18,24,40,.72);border-radius:18px;padding:12px 16px}
.bwpins{line-height:0;text-align:center}.bwpins i{display:inline-block;width:22px;height:22px;margin:3px 5px;border-radius:50%;background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.35)}
.bwpins i.up{background:#fff;border-color:#fff;box-shadow:0 0 8px rgba(255,255,255,.6)}
.bwmini{position:absolute;right:28px;top:24px;display:flex;gap:6px;background:rgba(255,255,255,.94);border-radius:16px;padding:8px 10px;color:#1c2540;box-shadow:0 6px 18px rgba(0,0,0,.25)}
.bwspd{position:absolute;left:28px;top:330px;padding:10px 22px;border-radius:18px;background:rgba(18,24,40,.8);color:#fff;font-size:44px;font-weight:900;animation:bwin .3s both}.bwspd small{display:block;font-size:24px;opacity:.85}
.bwmini .bwf{width:76px}.bwmini .bwwho{width:60px;margin-right:8px}.bwmini .bwwho .av{width:60px!important;height:60px!important;border-radius:50%;background:#fff;box-shadow:0 0 0 4px var(--pc,#F2559A)}
.waitbox:has(.bwsheet) .player-rows{display:none!important}.bwmini .bwtot em{font-size:34px}
.bwprompt{position:absolute;left:50%;top:150px;transform:translateX(-50%);display:flex;align-items:center;gap:20px;padding:14px 36px 14px 18px;border-radius:999px;background:rgba(255,255,255,.95);color:#1c2540;font-size:28px;font-weight:900;box-shadow:0 8px 0 rgba(0,0,0,.18),0 12px 30px rgba(0,0,0,.3);white-space:nowrap;animation:bwup .4s both}
.bwprompt .ph{width:56px;height:84px;border-radius:12px;background:#1c2540;position:relative;flex:none}.bwprompt .ph:after{content:"";position:absolute;inset:8px 6px 16px;border-radius:5px;background:var(--acc,#4fa3ff)}
.bwprompt.go{background:#FFC1DA}.bwprompt.go .ph{animation:bwswing .7s ease-in-out infinite;transform-origin:50% 0}
.bwcard{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);background:rgba(255,255,255,.96);border-radius:22px;padding:12px 16px;display:flex;flex-direction:column;gap:6px;color:#1c2540;box-shadow:0 10px 30px rgba(0,0,0,.35);animation:bwup .45s both;max-width:1820px}
.bwrow{display:flex;align-items:stretch;gap:4px;border-radius:12px;padding:2px 4px}.bwrow.cur{background:color-mix(in srgb,var(--pc) 22%,transparent)}
.bwwho{display:flex;align-items:center;gap:10px;width:230px;flex:none}.bwwho .av,.bwban .av{flex:none;overflow:hidden;display:grid}.bwwho .av{width:50px!important;height:50px!important}.bwwho .av>*,.bwban .av>*{width:100%!important;height:100%!important}.bwwho b{font-size:28px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bwf{flex:1;min-width:74px;max-width:132px;border:2px solid #c9d3e6;border-radius:8px;background:#fff;display:flex;flex-direction:column;position:relative}
.bwf i{position:absolute;top:-2px;left:6px;font-style:normal;font-size:13px;font-weight:800;color:#8a97b3}
.bwf .bwb{display:flex;justify-content:flex-end}.bwf .bwb span{width:30px;height:30px;border-left:2px solid #c9d3e6;border-bottom:2px solid #c9d3e6;display:grid;place-items:center;font-size:22px;font-weight:900}
.bwf .bwb span.x{color:#1f6bff}.bwf .bwb span.sp{color:#e5484d}
.bwf em{font-style:normal;font-size:28px;font-weight:900;text-align:center;line-height:1.25}.bwf.live{border-color:var(--pc);box-shadow:0 0 0 3px color-mix(in srgb,var(--pc) 45%,transparent)}
.bwtot{width:110px;flex:none;display:grid;place-items:center;border-radius:10px;background:#1c2540;color:#fff}.bwtot em{font-style:normal;font-size:40px;font-weight:900}
.bwcard.many{gap:3px;padding:8px 12px}.bwcard.many .bwrow{padding:0 4px}.bwcard.many .bwwho .av{width:34px!important;height:34px!important}.bwcard.many .bwwho b{font-size:22px}.bwcard.many .bwf .bwb span{width:24px;height:22px;font-size:17px}.bwcard.many .bwf em{font-size:20px}.bwcard.many .bwtot em{font-size:28px}.bwcard.many .bwf i{display:none}
.bwmark{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-size:190px;font-weight:900;letter-spacing:2px;color:#2f7df6;-webkit-text-stroke:10px #fff;paint-order:stroke fill;text-shadow:0 12px 0 rgba(10,30,80,.35);white-space:nowrap;animation:bwmark .7s cubic-bezier(.3,1.7,.5,1) both}
.bwmark.spare{color:#ff4f7b}.bwmark.gutter,.bwmark.miss{color:#6b778f;font-size:130px}.bwmark.split{color:#ff9f1c;font-size:150px}.bwmark.n{font-size:150px;color:#fff;-webkit-text-stroke:8px #1c2540}
.bwmark.low{top:16%;font-size:110px}.bwmark.n.good{color:#ffc83a;-webkit-text-stroke:10px #3a1d00;font-size:170px}.bwmark.n.few{color:#c9d3e6;font-size:120px}.bwmark.n.good.low{font-size:110px}.bwmark.n.few.low{font-size:84px}.bwmark.n{top:18%}.bwmark.n.low{font-size:96px}
.bwsetup{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:14px;padding:36px 70px;border-radius:40px;background:rgba(255,255,255,.93);color:#1c2540;box-shadow:0 18px 60px rgba(0,0,0,.4);animation:bwup .5s both}
.bwsetup h1{font-size:96px;margin:0;font-weight:900;color:#1f6bff;-webkit-text-stroke:3px #fff}.bwsetup p{font-size:30px;font-weight:700;margin:0;text-align:center}
.bwsetup .bwppl{display:flex;gap:16px;margin-top:6px}.bwsetup .bwppl{gap:70px!important;margin:44px 0 6px}.bwsetup .bwppl .fig{width:150px;height:205px}.bwsetup .bwppl:has(>div:nth-child(5)) .fig{width:130px;height:180px}.bwsetup .bwppl>div.bwppl-one{text-align:center;font-weight:900;font-size:34px!important}
.bwsetup .pill{font-size:28px}
@keyframes bwin{from{transform:translateX(-110%)}}@keyframes bwup{from{transform:translate(-50%,60px);opacity:0}}
.bwsetup{animation-name:bwup2}@keyframes bwup2{from{transform:translate(-50%,-40%);opacity:0}}
@keyframes bwmark{from{transform:translate(-50%,-50%) scale(.3);opacity:0}}@keyframes bwswing{0%,100%{transform:rotate(-35deg)}50%{transform:rotate(35deg)}}

.bwc{flex:1;display:flex;flex-direction:column;gap:10px;min-height:0;user-select:none;-webkit-user-select:none}
.bwhd{display:flex;justify-content:space-between;align-items:baseline}.bwhd b{font-size:24px;font-weight:900}.bwhd span{font-size:15px;font-weight:800;opacity:.7}
.bwmid{display:flex;gap:10px;flex:1;min-height:120px}
.bwlane{flex:1;position:relative;border-radius:18px;overflow:hidden;background:#1c2540;touch-action:none}.bwlane canvas{position:absolute;inset:0;width:100%;height:100%}
.bwctl{display:flex;flex-direction:column;gap:8px;width:42%}.bwctl small{font-size:13px;font-weight:800;opacity:.7;text-align:center}
.bwctl .two{display:flex;gap:8px}.bwctl button{flex:1;height:58px;border:0;border-radius:16px;font:900 28px system-ui;background:rgba(127,127,127,.18);color:inherit;touch-action:none}
.bwctl button:active{transform:translateY(2px)}
.bwpad{position:relative;height:224px;flex-direction:row!important;gap:10px;padding:0 12px;text-align:left;border-radius:26px;background:linear-gradient(#2f7df6,#1b56c4);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none;box-shadow:0 7px 0 #133f91}
.bwpad b{display:block;font-size:34px;font-weight:900;letter-spacing:1px}.bwpad span{display:block;font-size:14.5px;font-weight:800;opacity:.92;padding:4px 0 0;line-height:1.3}
.bwgrip{flex:none;width:92px;height:92px;display:block}.bwgrip svg{width:100%;height:100%}.bwpad.dn .bwgrip{animation:bwswing .9s ease-in-out infinite;transform-origin:70% 20%}
.bwprompt .bwgrip{width:84px;height:84px}.bwprompt.go .bwgrip{animation:bwswing .9s ease-in-out infinite;transform-origin:70% 20%}
.bwpad.dn{background:linear-gradient(#ffd84a,#f5b800);color:#3a2a00;box-shadow:0 3px 0 #a87d00;transform:translateY(4px)}
.bwpad.off{opacity:.45}
.bwmo{font-size:14px;font-weight:800;text-align:center;opacity:.8}.bwmo.on{opacity:1;color:#fff;background:#2bb673;border-radius:12px;padding:6px 10px}.bwmo button{margin-top:4px}
.bwwait .bwpins i{width:18px;height:18px;border-color:rgba(127,127,127,.5);background:rgba(127,127,127,.15)}.bwwait .bwpins i.up{background:var(--phink,#111);border-color:var(--phink,#111);box-shadow:none}
.bwwait .bwpins i{width:26px;height:26px;margin:3px 6px;background:#fff;border:2px solid #F3C6DA}.bwwait .bwpins i.up{background:#F2559A;border-color:#C2337A}
.bwsheet{width:100%;display:flex;flex-direction:column;gap:10px;margin-top:10px}.bwsh{background:#fff;border-radius:18px;padding:10px;box-shadow:0 3px 0 #F3C6DA;color:#2A2D3A}.bwsh.cur{box-shadow:0 0 0 3px #F2559A}
.bwsh p{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:18px}.bwsh p b{flex:1;text-align:left;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bwsh p strong{min-width:44px;padding:2px 10px;border-radius:999px;background:#F2559A;color:#fff;text-align:center;font-size:20px}.bwsh .av{width:32px;height:32px;border-radius:50%;overflow:hidden;display:grid;background:#fff;box-shadow:0 0 0 2px var(--pc)}.bwsh .av>*{width:100%!important;height:100%!important}
.bwsh>div{display:flex;gap:4px}.bwsh>div span{flex:1;min-width:0;border-radius:9px;background:#FFF1F7;text-align:center;display:block;font-size:17px;color:#2A2D3A;opacity:1;padding:3px 0}.bwsh span.live{box-shadow:inset 0 0 0 2px #F2559A}.bwsh span small{display:flex;justify-content:center;gap:4px;font-size:15px;font-weight:600;color:#5A5D6B;opacity:1}.bwsh span small i{font-style:normal}.bwsh span small .x{color:#1F6BFF}.bwsh span small .sp{color:#C2337A}.bwsh span em{font-style:normal;font-weight:700;display:block;line-height:1.2}
.bwsheet.long .bwsh>div{gap:2px}.bwsheet.long .bwsh>div span{font-size:14px;border-radius:6px}.bwsheet.long .bwsh span small{font-size:12px;gap:2px}
.bwmine{flex:1;min-height:0;overflow:hidden;margin-top:4px;display:flex;flex-direction:column;gap:6px;background:#fff;border-radius:18px;padding:8px 10px;color:#2A2D3A;box-shadow:0 3px 0 #F3C6DA}.bwctl .bwmine small{opacity:1;color:#5A5D6B}.bwmine ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;flex:1;min-height:0;overflow:hidden}
.bwmine li{display:flex;align-items:center;gap:6px;height:26px;padding:0 8px;border-radius:9px;background:#FFF1F7;font-size:15px}.bwmine li.live{box-shadow:inset 0 0 0 2px #F2559A}.bwmine li i{font-style:normal;color:#5A5D6B;width:16px}.bwmine li b{flex:1}.bwmine li em{font-style:normal;font-weight:700}.bwmine p{display:flex;justify-content:space-between;align-items:center;margin:0;font-size:16px;font-weight:600}.bwmine p b{font-size:20px;color:#C2337A}
.bwfr{display:flex;gap:8px;flex-wrap:wrap}.bwfr .btn{flex:1;min-width:28%}
`;
    document.head.appendChild(st);
  }

  /* the TV alley */
  let LIBS = null,
    W = null;
  const libs = () =>
    LIBS ||
    (LIBS = Promise.all([import('../c3d/vendor/three.module.min.js'), import('./vendor/cannon-es.js')]).then(([T, C]) => ({
      T,
      C,
    })));
  window.__bw = () => W;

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
  function laneTex(T, len) {
    return canvasTex(T, 256, 4096, (c, w, h) => {
      const cy = z => ((z - FAR) / len) * h; // canvas top = far end (pins)
      for (let b = 0; b < 39; b++) {
        const x0 = (b * w) / 39,
          x1 = ((b + 1) * w) / 39;
        const l = 72 + ((b * 37) % 7) * 1.6 + (b % 2 ? 2 : 0);
        c.fillStyle = `hsl(32,62%,${l}%)`;
        c.fillRect(x0, 0, x1 - x0 + 1, h);
        c.fillStyle = 'rgba(120,70,20,.08)';
        for (let k = 0; k < 40; k++) {
          const y = (b * 977 + k * 331) % h;
          c.fillRect(x0 + 1, y, x1 - x0 - 2, 2 + (k % 5) * 9);
        }
      }
      c.fillStyle = 'rgba(80,40,10,.25)';
      for (let b = 1; b < 39; b++) c.fillRect((b * w) / 39, 0, 1, h);
      const deck = cy(-17.4);
      c.fillStyle = 'rgba(255,240,215,.35)';
      c.fillRect(0, 0, w, deck);
      c.fillStyle = '#20253a';
      c.fillRect(0, cy(0) - 3, w, 6); // foul line
      const bx = b => ((b - 0.5) * w) / 39;
      c.fillStyle = '#4a2a14';
      for (const b of [3, 5, 8, 11, 14, 26, 29, 32, 35, 37]) {
        c.beginPath();
        c.arc(bx(b), cy(-2.13), 3.2, 0, 7);
        c.fill();
      }
      for (const [b, ft] of [
        [5, 13],
        [10, 14],
        [15, 15],
        [20, 16],
        [25, 15],
        [30, 14],
        [35, 13],
      ]) {
        const y = cy(-ft * 0.3048);
        c.beginPath();
        c.moveTo(bx(b), y - 40);
        c.lineTo(bx(b) - 6, y + 14);
        c.lineTo(bx(b) + 6, y + 14);
        c.closePath();
        c.fill();
      }
      c.fillStyle = 'rgba(60,30,10,.35)';
      for (const p of PIN) {
        c.beginPath();
        c.arc(w / 2 + (p.x / LANE_W) * w, cy(p.z), 4, 0, 7);
        c.fill();
      }
    });
  }
  function headerTex(T) {
    // the glowing marquee over the pins
    return canvasTex(T, 1024, 384, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#3a1f6e');
      g.addColorStop(0.6, '#5b2a86');
      g.addColorStop(1, '#2a1650');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) {
        const x = 24 + (i * (w - 48)) / 29;
        for (const y of [16, h - 16]) {
          c.fillStyle = ['#ffd84a', '#ff6bb5', '#5be0ff'][i % 3];
          c.shadowColor = c.fillStyle;
          c.shadowBlur = 14;
          c.beginPath();
          c.arc(x, y, 7, 0, 7);
          c.fill();
        }
      }
      c.shadowBlur = 0;
      const pin = (x, y, s2, tilt) => {
        c.save();
        c.translate(x, y);
        c.rotate(tilt);
        c.scale(s2, s2);
        c.lineWidth = 7;
        c.strokeStyle = '#2a1a33';
        c.fillStyle = '#fff';
        c.beginPath();
        c.moveTo(0, -60);
        c.bezierCurveTo(18, -60, 18, -34, 10, -24);
        c.bezierCurveTo(30, -4, 32, 40, 16, 60);
        c.lineTo(-16, 60);
        c.bezierCurveTo(-32, 40, -30, -4, -10, -24);
        c.bezierCurveTo(-18, -34, -18, -60, 0, -60);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = '#ff3b6b';
        c.fillRect(-12, -20, 24, 6);
        c.fillRect(-14, -10, 28, 6);
        c.fillStyle = 'rgba(255,255,255,.9)';
        c.beginPath();
        c.ellipse(-8, 14, 4, 14, 0, 0, 7);
        c.fill();
        c.restore();
      };
      const ball = (x, y, r) => {
        c.lineWidth = 7;
        c.strokeStyle = '#2a1a33';
        const bg = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        bg.addColorStop(0, '#9fd0ff');
        bg.addColorStop(0.5, '#2f7df6');
        bg.addColorStop(1, '#173c9a');
        c.fillStyle = bg;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = '#2a1a33';
        for (const [dx, dy, rr] of [
          [-12, -14, 7],
          [10, -16, 7],
          [0, 4, 8],
        ]) {
          c.beginPath();
          c.arc(x + dx, y + dy, rr, 0, 7);
          c.fill();
        }
        c.fillStyle = 'rgba(255,255,255,.85)';
        c.beginPath();
        c.ellipse(x - r * 0.45, y - r * 0.45, r * 0.16, r * 0.09, -0.7, 0, 7);
        c.fill();
      };
      pin(110, h / 2 + 6, 1.15, -0.18);
      pin(165, h / 2 + 16, 0.95, 0.14);
      ball(w - 130, h / 2 + 8, 58);
      c.font = '900 118px "Lavi Display", "Lilita One", ui-rounded, system-ui';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = 22;
      c.strokeStyle = '#2a1a33';
      c.strokeText('LAVI LANES', w / 2 + 10, h / 2 + 12);
      c.lineWidth = 10;
      c.strokeStyle = '#ffd84a';
      c.strokeText('LAVI LANES', w / 2 + 10, h / 2 + 6);
      const tg = c.createLinearGradient(0, h / 2 - 60, 0, h / 2 + 60);
      tg.addColorStop(0, '#ffffff');
      tg.addColorStop(1, '#ffd0ea');
      c.fillStyle = tg;
      c.fillText('LAVI LANES', w / 2 + 10, h / 2 + 6);
    });
  }
  function ballTex(T, col) {
    return canvasTex(T, 512, 256, (c, w, h) => {
      c.fillStyle = col;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        c.strokeStyle = `rgba(255,255,255,${0.06 + (i % 5) * 0.03})`;
        c.lineWidth = 4 + (i % 7) * 3;
        c.beginPath();
        const y = (i * 53) % h;
        c.moveTo(0, y);
        for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x / 60 + i) * 26);
        c.stroke();
      }
      c.fillStyle = 'rgba(0,0,0,.25)';
      for (let i = 0; i < 40; i++) {
        c.beginPath();
        c.arc((i * 131) % w, (i * 71) % h, 10 + (i % 4) * 6, 0, 7);
        c.fill();
      }
      c.fillStyle = '#111';
      for (const [x, y, r] of [
        [w * 0.25 - 16, h * 0.38, 13],
        [w * 0.25 + 16, h * 0.38, 13],
        [w * 0.25, h * 0.58, 16],
      ]) {
        c.beginPath();
        c.ellipse(x, y, r, r * 1.4, 0, 0, 7);
        c.fill();
      }
    });
  }
  function pinGeo(T) {
    const prof = [
      [0, 0],
      [0.026, 0],
      [0.034, 0.012],
      [0.047, 0.04],
      [0.057, 0.08],
      [0.0605, 0.114],
      [0.058, 0.15],
      [0.05, 0.19],
      [0.037, 0.225],
      [0.026, 0.252],
      [0.0228, 0.267],
      [0.026, 0.29],
      [0.031, 0.315],
      [0.0324, 0.333],
      [0.029, 0.355],
      [0.02, 0.372],
      [0.0001, 0.381],
    ];
    const g = new T.LatheGeometry(
      prof.map(([r, y]) => new T.Vector2(r, y)),
      20,
    );
    g.translate(0, -0.145, 0);
    const pos = g.attributes.position,
      col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) + 0.145,
        red = (y > 0.262 && y < 0.274) || (y > 0.284 && y < 0.296);
      col.set(red ? [0.86, 0.08, 0.1] : [1, 1, 1], i * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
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

  function build(el, T, C) {
    const cv = el.querySelector('canvas.bwcv');
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.05;
    const scene = Object.assign(new T.Scene(), { __aw: 1 });
    scene.background = new T.Color('#16224a');
    scene.fog = new T.Fog('#16224a', 26, 60);
    const cam = new T.PerspectiveCamera(42, 16 / 9, 0.05, 120);
    scene.add(new T.HemisphereLight('#fff4e0', '#5a4a3a', 1.6));
    const sun = new T.DirectionalLight('#ffffff', 2.2);
    sun.position.set(1.2, 6, -15.5);
    sun.target.position.set(0, 0, -18.6);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 2.6, bottom: -2.6, near: 1, far: 14 });
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.0005;
    scene.add(sun, sun.target);
    if (!L.onePhone) {
      try {
        window.GFIN && GFIN(T, R, scene, { ds: 1.2, env: 0, hm: 1, night: 1, inten: 0.75, fin: 0, bb: 1.1 });
      } catch (e) {
        console.warn('gfin', e);
      }
    }
    for (const z of [-2, -8, -14]) {
      const pl = new T.PointLight('#fff0dc', 18, 14, 2);
      pl.position.set(0, 3.2, z);
      scene.add(pl);
    }
    const LEN = 0.5 - FAR,
      lanes = [-2, -1, 0, 1, 2];
    const mLane = new T.MeshPhysicalMaterial({
      map: laneTex(T, LEN),
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    mLane.map.anisotropy = R.capabilities.getMaxAnisotropy();
    const mGut = new T.MeshStandardMaterial({ color: '#d8b34a', metalness: 0.55, roughness: 0.35, side: T.DoubleSide }),
      mCap = new T.MeshStandardMaterial({ color: '#2fb3b0', roughness: 0.5 });
    const mDark = new T.MeshStandardMaterial({ color: '#0d1024', roughness: 0.9 }),
      mKick = new T.MeshStandardMaterial({ color: '#232a4a', roughness: 0.7 }),
      mHead = new T.MeshStandardMaterial({ map: headerTex(T), roughness: 0.6 });
    const mApp = new T.MeshStandardMaterial({ color: '#efcf9c', roughness: 0.45 }),
      mCarpet = new T.MeshStandardMaterial({
        map: canvasTex(
          T,
          256,
          256,
          (c, w, h) => {
            c.fillStyle = '#2a1650';
            c.fillRect(0, 0, w, h);
            const cols = ['#ffd84a', '#ff6bb5', '#5be0ff', '#9b7bff'];
            c.lineWidth = 4;
            for (let i = 0; i < 26; i++) {
              const x = (i * 71) % w,
                y = (i * 43) % h;
              c.strokeStyle = c.fillStyle = cols[i % 4];
              if (i % 3 === 0) {
                c.beginPath();
                c.arc(x, y, 9, 0, 7);
                c.stroke();
                c.beginPath();
                c.ellipse(x, y, 16, 4, -0.4, 0, 7);
                c.stroke();
              } else if (i % 3 === 1) {
                c.beginPath();
                c.moveTo(x - 12, y);
                c.quadraticCurveTo(x - 6, y - 10, x, y);
                c.quadraticCurveTo(x + 6, y + 10, x + 12, y);
                c.stroke();
              } else {
                c.beginPath();
                for (let k = 0; k < 10; k++) {
                  const a = (k * Math.PI) / 5,
                    r = k % 2 ? 3 : 8;
                  c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
                }
                c.fill();
              }
            }
          },
          true,
        ),
        roughness: 0.95,
      }); // cosmic bowling carpet
    mCarpet.map.repeat.set(10, 4);
    const pinG = pinGeo(T),
      mPin = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0 });
    const SP = 1.78;
    const mDeck = new T.MeshBasicMaterial({
      toneMapped: false,
      map: canvasTex(T, 512, 512, (c, w, h) => {
        // a glowing stage behind the pins: rays from the pin deck, stars, three neon lines
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#3a1a78');
        g.addColorStop(0.5, '#7a2a9c');
        g.addColorStop(0.78, '#F2559A');
        g.addColorStop(1, '#5a1f86');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(255,190,225,.13)';
        for (let i = 0; i < 9; i++) {
          const a = Math.PI + ((i + 0.25) * Math.PI) / 9;
          c.beginPath();
          c.moveTo(w / 2, h * 0.74);
          c.lineTo(w / 2 + Math.cos(a) * w, h * 0.74 + Math.sin(a) * w);
          c.lineTo(w / 2 + Math.cos(a + Math.PI / 18) * w, h * 0.74 + Math.sin(a + Math.PI / 18) * w);
          c.fill();
        }
        for (const [i, col] of ['#5BE0FF', '#FFFFFF', '#FFD0E3'].entries()) {
          c.fillStyle = col;
          c.fillRect(0, h * (0.66 + i * 0.05), w, h * 0.014);
        }
        for (const [x, y, r] of [[60, 210, 13], [150, 270, 8], [352, 262, 8], [450, 205, 13], [110, 330, 6], [404, 332, 6]]) {
          c.fillStyle = 'rgba(255,255,255,.85)';
          c.beginPath();
          for (let k = 0; k < 10; k++) {
            const q = k % 2 ? r * 0.45 : r,
              an = (k * Math.PI) / 5 - Math.PI / 2;
            c.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q);
          }
          c.fill();
        }
      }),
    });
    mKick.color.set('#4a2f86'); /* lighter kickbacks so the pin shot is not a black void */
    const PIN1 = true;
    const mKickT = new T.MeshStandardMaterial({
      roughness: 0.55,
      map: canvasTex(T, 512, 128, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#5a2a8c');
        g.addColorStop(1, '#2f1760');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        const cols = ['#F2559A', '#5be0ff', '#ffd84a'];
        cols.forEach((cl, i) => {
          c.fillStyle = cl;
          c.fillRect(0, h * (0.18 + i * 0.13), w, h * 0.06);
        });
        c.fillStyle = 'rgba(255,255,255,.9)';
        for (let i = 0; i < 6; i++) {
          const x = 40 + i * 84,
            y = h * 0.78;
          c.save();
          c.translate(x, y);
          c.beginPath();
          for (let k = 0; k < 10; k++) {
            const r = k % 2 ? 6 : 14,
              an = (k * Math.PI) / 5 - Math.PI / 2;
            c.lineTo(Math.cos(an) * r, Math.sin(an) * r);
          }
          c.closePath();
          c.fill();
          c.restore();
        }
        c.fillStyle = '#F2559A';
        c.fillRect(0, 0, w, h * 0.07);
      }),
    });
    const mMask = new T.MeshStandardMaterial({
      roughness: 0.45,
      map: canvasTex(T, 512, 160, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#FF6FAE');
        g.addColorStop(1, '#D93C82');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fff';
        c.lineWidth = 8;
        c.strokeRect(10, 10, w - 20, h - 20);
        c.fillStyle = '#fff';
        c.font = '900 72px Fredoka, "Arial Rounded MT Bold", sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('LAVI LANES', w / 2, h / 2 + 4);
        c.fillStyle = '#FFE4F0';
        for (const x of [44, w - 44]) {
          c.beginPath();
          c.arc(x, h / 2, 12, 0, 7);
          c.fill();
        }
      }),
    });
    const signs = (scene.userData.signs = []);
    const mStrip = new T.MeshBasicMaterial({ color: '#FFF1D6', toneMapped: false });
    for (const k of lanes) {
      const x0 = k * SP,
        g = new T.Group();
      g.position.x = x0;
      scene.add(g);
      const lane = new T.Mesh(new T.PlaneGeometry(LANE_W, LEN), mLane);
      lane.rotation.x = -Math.PI / 2;
      lane.position.set(0, 0, (0.5 + FAR) / 2);
      lane.receiveShadow = true;
      g.add(lane);
      for (const s of [-1, 1]) {
        const gt = new T.Mesh(new T.CylinderGeometry(GUT / 2, GUT / 2, LEN, 16, 1, true, -Math.PI / 2, Math.PI), mGut);
        gt.rotation.x = Math.PI / 2;
        gt.position.set(s * (HALF + GUT / 2), 0, (0.5 + FAR) / 2);
        gt.receiveShadow = true;
        g.add(gt);
        const cap = new T.Mesh(new T.BoxGeometry(SP - LANE_W - 2 * GUT, 0.09, 17.5), mCap);
        cap.position.set((s * SP) / 2, 0.03, -8.75 + 0.5);
        g.add(cap);
      }
      const deckBack = new T.Mesh(new T.BoxGeometry(SP, 1.6, 0.1), mDeck);
      /* lit masking unit */ deckBack.position.set(0, 0.4, FAR - 0.9);
      g.add(deckBack);
      const pit = new T.Mesh(new T.PlaneGeometry(SP, 1.2), mDark);
      pit.rotation.x = -Math.PI / 2;
      pit.position.set(0, -0.35, FAR - 0.45);
      g.add(pit);
      for (const s of [-1, 1]) {
        const kb = new T.Mesh(new T.BoxGeometry(0.08, 0.62, 2.6), PIN1 ? mKickT : mKick);
        kb.position.set(s * (HALF + GUT + 0.06), 0.26, FAR + 0.4);
        g.add(kb);
      }
      if (PIN1) {
        const mk = new T.Mesh(new T.BoxGeometry(SP - 0.06, 0.42, 0.06), mMask);
        mk.position.set(0, 0.99, FAR - 0.83);
        g.add(mk);
        signs.push(mk); // only for the close picture: from the bowler's end the header hides half of it
        const ls = new T.Mesh(new T.BoxGeometry(SP - 0.2, 0.035, 0.06), mStrip);
        ls.position.set(0, 0.755, FAR - 0.8);
        g.add(ls);
      }
      const head = new T.Mesh(new T.BoxGeometry(SP - 0.05, 0.8, 0.5), [mDark, mDark, mDark, mDark, mHead, mDark]);
      head.position.set(0, 1.45, -18.2);
      g.add(head);
      const app = new T.Mesh(new T.PlaneGeometry(SP, 4.5), mApp);
      app.rotation.x = -Math.PI / 2;
      app.position.set(0, -0.001, 2.75);
      app.receiveShadow = true;
      g.add(app);
      if (k !== 0)
        for (const p of PIN) {
          const m = new T.Mesh(pinG, mPin);
          m.position.set(p.x, 0.145, p.z);
          g.add(m);
        }
    }
    const carpet = new T.Mesh(new T.PlaneGeometry(14, 6), mCarpet);
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, -0.002, 7.5);
    scene.add(carpet);
    const back = new T.Mesh(
      new T.PlaneGeometry(14, 5),
      new T.MeshStandardMaterial({
        map: canvasTex(T, 1024, 384, (c, w, h) => {
          const g = c.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#2fb3b0');
          g.addColorStop(1, '#1d7f9a');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          c.fillStyle = 'rgba(255,255,255,.18)';
          for (let i = 0; i < 18; i++) {
            c.beginPath();
            c.arc(i * 60 + 20, h * 0.8, 22, 0, 7);
            c.fill();
          }
          c.fillStyle = '#ffd84a';
          c.fillRect(0, h * 0.6, w, 10);
        }),
        roughness: 0.8,
      }),
    );
    back.position.set(0, 2.5, 10.4);
    back.rotation.y = Math.PI;
    scene.add(back);
    const mWall = new T.MeshStandardMaterial({
      roughness: 0.85,
      map: canvasTex(
        T,
        512,
        256,
        (c, w, h) => {
          const g = c.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#24124a');
          g.addColorStop(1, '#3b1c6a');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          const cols = ['#ffd84a', '#ff6bb5', '#5be0ff'];
          for (let i = 0; i < 9; i++) {
            const x = 30 + i * 58,
              y = 50 + ((i * 67) % 150),
              r = 10 + (i % 3) * 7;
            c.fillStyle = cols[i % 3];
            c.globalAlpha = 0.55;
            c.beginPath();
            c.arc(x, y, r, 0, 7);
            c.fill();
            c.globalAlpha = 0.4;
            c.lineWidth = 3;
            c.strokeStyle = '#fff';
            c.beginPath();
            c.ellipse(x, y, r * 1.9, r * 0.45, -0.35, 0, 7);
            c.stroke();
          }
          c.globalAlpha = 0.7;
          c.fillStyle = '#fff';
          for (let i = 0; i < 70; i++) {
            c.beginPath();
            c.arc((i * 89) % w, (i * 53) % h, 1 + (i % 3), 0, 7);
            c.fill();
          }
          c.globalAlpha = 1;
          c.fillStyle = '#ff6bb5';
          c.fillRect(0, h - 26, w, 10);
          c.fillStyle = '#ffd84a';
          c.fillRect(0, h - 12, w, 6);
        },
        true,
      ),
    });
    mWall.map.repeat.set(6, 1);
    for (const s of [-1, 1]) {
      const wall = new T.Mesh(new T.PlaneGeometry(36, 6), mWall);
      wall.position.set(s * 5.4, 3, -8);
      wall.rotation.y = (-s * Math.PI) / 2;
      scene.add(wall);
    }
    const ceil = new T.Mesh(
      new T.PlaneGeometry(14, 36),
      new T.MeshStandardMaterial({ color: '#141c3e', roughness: 1 }),
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, 4.2, -8);
    scene.add(ceil);
    for (let z = 2; z > -20; z -= 4) {
      const st = new T.Mesh(new T.BoxGeometry(9, 0.04, 0.18), new T.MeshBasicMaterial({ color: '#fff3d6' }));
      st.position.set(0, 4.15, z);
      scene.add(st);
    }
    {
      // the themed alley: soft cel shading with a lavender shadow, dark outlines, glossy balls, neon
      const gc = document.createElement('canvas');
      gc.width = 3;
      gc.height = 1;
      const gx = gc.getContext('2d');
      ['#8f84b8', '#d9d2ee', '#ffffff'].forEach((col, i) => {
        gx.fillStyle = col;
        gx.fillRect(i, 0, 1, 1);
      });
      const grad = new T.CanvasTexture(gc);
      grad.minFilter = grad.magFilter = T.NearestFilter;
      grad.generateMipmaps = false;
      const toon = col => new T.MeshToonMaterial({ color: col, gradientMap: grad }),
        ink = new T.MeshBasicMaterial({ color: '#2a1a33', side: T.BackSide });
      const outl = (m, k) => {
        const o = new T.Mesh(m.geometry, ink);
        o.scale.setScalar(k || 1.05);
        m.add(o);
        return m;
      };
      const glow = col => new T.MeshBasicMaterial({ color: col, toneMapped: false });
      const NEON = ['#ff6bb5', '#5be0ff', '#ffd84a'];
      for (const k of lanes) {
        // neon arches over each lane, neon trim on the gutter caps
        for (const [i, z] of [
          [0, -3.5],
          [1, -9.5],
        ]) {
          const arch = new T.Mesh(new T.TorusGeometry(0.95, 0.028, 8, 48, Math.PI), glow(NEON[(i + k + 3) % 3]));
          arch.position.set(k * SP, 1.7, z);
          scene.add(arch);
        }
        for (const sx of [-1, 1]) {
          const tr = new T.Mesh(new T.BoxGeometry(0.02, 0.02, 17.4), glow(NEON[(k + 4) % 3]));
          tr.position.set(k * SP + sx * (HALF + GUT + 0.02), 0.085, -8.25);
          scene.add(tr);
        }
        const mon = outl(new T.Mesh(new T.BoxGeometry(0.9, 0.5, 0.08), toon('#3a2a5a')), 1.04);
        mon.position.set(k * SP, 3.0, 0.2);
        mon.rotation.x = 0.25;
        scene.add(mon);
        const scr = new T.Mesh(
          new T.PlaneGeometry(0.8, 0.4),
          new T.MeshBasicMaterial({
            map: canvasTex(T, 256, 128, (c, w, h) => {
              const g = c.createLinearGradient(0, 0, 0, h);
              g.addColorStop(0, '#5be0ff');
              g.addColorStop(1, '#2f7df6');
              c.fillStyle = g;
              c.fillRect(0, 0, w, h);
              c.fillStyle = '#fff';
              c.font = '900 56px system-ui';
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              c.fillText(String(k + 3), w / 2, h / 2);
            }),
            toneMapped: false,
          }),
        );
        scr.position.set(0, 0, 0.041);
        mon.add(scr);
      }
      for (const x of [-SP / 2, SP / 2, -SP * 1.5, SP * 1.5]) {
        // rounded ball returns between the lanes, a few glossy balls waiting
        const hood = outl(new T.Mesh(new T.CapsuleGeometry(0.2, 0.7, 8, 16), toon('#ff8fc8')), 1.06);
        hood.rotation.x = Math.PI / 2;
        hood.position.set(x, 0.2, 2.9);
        hood.scale.set(1, 1, 0.75);
        scene.add(hood);
        const rail = outl(new T.Mesh(new T.TorusGeometry(0.17, 0.025, 8, 24), toon('#ffd84a')), 1.15);
        rail.rotation.x = Math.PI / 2;
        rail.position.set(x, 0.42, 2.55);
        scene.add(rail);
        ['#7b5cff', '#2fd0c8', '#ff5a7a'].forEach((col, i) => {
          const b = new T.Mesh(
            new T.SphereGeometry(0.105, 24, 16),
            new T.MeshPhysicalMaterial({ color: col, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
          );
          b.position.set(x + (i - 1) * 0.08, 0.5 + (i % 2) * 0.02, 2.55 + (i - 1) * 0.2);
          outl(b, 1.07);
          scene.add(b);
        });
      }
      ['#ff6bb5', '#ffd84a', '#5be0ff'].forEach((col, i) => {
        // round outlined sofas for whoever is waiting
        const seat = outl(new T.Mesh(new T.CapsuleGeometry(0.24, 1.9, 8, 16), toon(col)), 1.05);
        seat.rotation.z = Math.PI / 2;
        seat.position.set((i - 1) * 3.2, 0.26, 6.6);
        seat.scale.set(1, 1, 1.25);
        scene.add(seat);
        const backr = outl(new T.Mesh(new T.CapsuleGeometry(0.2, 1.9, 8, 16), toon(col)), 1.05);
        backr.rotation.z = Math.PI / 2;
        backr.position.set((i - 1) * 3.2, 0.58, 6.95);
        scene.add(backr);
      });
      const pk = new T.PointLight('#ff6bb5', 10, 9, 2);
      pk.position.set(-2.2, 2.4, -5);
      const cy = new T.PointLight('#5be0ff', 10, 9, 2);
      cy.position.set(2.2, 2.4, -11);
      scene.add(pk, cy);
    }

    /* physics */
    const world = new C.World({ gravity: new C.Vec3(0, -9.82, 0) });
    world.broadphase = new C.NaiveBroadphase();
    world.allowSleep = true;
    world.solver.iterations = 14;
    const M = {
      ball: new C.Material('ball'),
      pin: new C.Material('pin'),
      lane: new C.Material('lane'),
      wall: new C.Material('wall'),
    };
    const cm = (a, b, f, r) => world.addContactMaterial(new C.ContactMaterial(a, b, { friction: f, restitution: r }));
    cm(M.ball, M.lane, 0.04, 0.05);
    cm(M.ball, M.pin, 0.05, 0.6);
    cm(M.pin, M.pin, 0.1, 0.7);
    cm(M.pin, M.lane, 0.12, 0.2); // livelier pins cm(M.pin, M.wall,.2,.45); cm(M.ball, M.wall,.1,.2)
    const box = (hx, hy, hz, x, y, z, mat) => {
      const b = new C.Body({ mass: 0, material: mat, shape: new C.Box(new C.Vec3(hx, hy, hz)) });
      b.position.set(x, y, z);
      world.addBody(b);
      return b;
    };
    box(HALF, 0.05, (0.5 - FAR) / 2 + 0.2, 0, -0.05, (0.5 + FAR) / 2 + 0.2, M.lane); // lane + pin deck
    for (const s of [-1, 1]) {
      box(GUT / 2, 0.05, (0.5 - FAR) / 2, s * (HALF + GUT / 2), -0.162, (0.5 + FAR) / 2, M.lane);
      box(0.05, 0.25, 12, s * (HALF + GUT + 0.05), 0.1, -8, M.wall);
      box(0.05, 0.6, 1.6, s * (HALF + GUT + 0.05), 0.4, FAR + 0.2, M.wall);
    }
    box(1.2, 0.05, 0.8, 0, -0.4, FAR - 0.75, M.lane);
    box(1.2, 0.8, 0.05, 0, 0.3, FAR - 1.0, M.wall);
    const pins = PIN.map((p, i) => {
      const b = new C.Body({
        mass: 1.53,
        material: M.pin,
        linearDamping: 0.01,
        angularDamping: 0.03,
        allowSleep: true,
        sleepSpeedLimit: 0.06,
        sleepTimeLimit: 0.4,
      });
      b.addShape(new C.Cylinder(0.058, 0.036, 0.19, 10), new C.Vec3(0, -0.05, 0));
      b.addShape(new C.Cylinder(0.026, 0.052, 0.1, 10), new C.Vec3(0, 0.095, 0));
      b.addShape(new C.Sphere(0.031), new C.Vec3(0, 0.19, 0));
      const m = new T.Mesh(pinG, mPin);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
      b.addEventListener('collide', e => {
        if (!pp.kk) {
          pp.kk = { ball: e.body === W.ball };
          if (e.body === W.ball)
            try {
              window.PP && PP.hit('bowl');
            } catch (error) {
              report(error);
            }
        }
      }); /* hit */ // kick on the first hit
      b.addEventListener('collide', e => {
        try {
          const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
          if (v > 0.4) clack(v, e.body === W.ball);
        } catch (error) {
          report(error);
        }
      });
      const pp = { b, m, i, on: false };
      return pp;
    });
    world.addEventListener('postStep', () => {
      for (const p of pins) {
        const k = p.kk;
        if (!k || k.done) continue;
        k.done = true;
        const v = p.b.velocity,
          f = k.ball ? 1.25 : 1.18;
        v.x *= f;
        v.z *= f;
        v.y += k.ball ? 0.42 : 0.21;
        p.b.angularVelocity.x += (Math.random() - 0.5) * 6;
        p.b.angularVelocity.z += (Math.random() - 0.5) * 6;
      }
    });
    const ballB = new C.Body({
      mass: 6.5,
      material: M.ball,
      shape: new C.Sphere(BALL_R),
      linearDamping: 0.01,
      angularDamping: 0.02,
      allowSleep: false,
    });
    world.addEventListener('postStep', () => {
      if (ballB.type !== C.Body.DYNAMIC || ballB.position.z > FAR - 0.1) return;
      const v = ballB.velocity;
      if (v.z > -0.6) v.z = ballB.position.z > FAR - 0.5 ? -0.6 : Math.min(v.z, 0);
      if (v.y > 0) v.y = 0;
      v.x *= 0.96;
      ballB.angularVelocity.scale(0.95, ballB.angularVelocity);
    }); /* past the pins the ball falls into the pit, it never comes back up the lane */
    const ballM = new T.Mesh(
      new T.SphereGeometry(BALL_R, 40, 24),
      new T.MeshPhysicalMaterial({
        map: ballTex(T, '#1F6BFF'),
        roughness: 0.15,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
    );
    ballM.castShadow = true;
    scene.add(ballM);
    const blob = new T.Mesh(
      new T.CircleGeometry(BALL_R * 1.1, 24),
      new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }),
    );
    blob.rotation.x = -Math.PI / 2;
    scene.add(blob);
    const guide = new T.Mesh(
      new T.PlaneGeometry(0.05, 6),
      new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false }),
    );
    guide.rotation.x = -Math.PI / 2;
    scene.add(guide);
    const sweep = new T.Mesh(
      new T.BoxGeometry(LANE_W + 0.3, 0.12, 0.05),
      new T.MeshStandardMaterial({ color: '#c9ced9', metalness: 0.7, roughness: 0.3 }),
    );
    sweep.visible = false;
    scene.add(sweep);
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
    scene.add(armG); // the bowler's arm: it carries the ball and copies the swing
    W = {
      T,
      C,
      R,
      scene,
      cam,
      world,
      pins,
      ball: ballB,
      ballM,
      blob,
      guide,
      sweep,
      armG,
      sleeve,
      armA: -55,
      armT: 0,
      live: false,
      holdT0: 0,
      curS: null,
      el,
      cv,
      spr: {},
      tex: new Map(),
      mode: 'setup',
      camP: new T.Vector3(0, 2, 6),
      camL: new T.Vector3(0, 0.3, -18),
      x: 0,
      ang: 0,
      hold: false,
      roll: null,
      k: -1,
      rackKey: '',
      last: performance.now(),
      acc: 0,
      ballCol: '',
    };
    ballB.position.set(0.75, 0.1, 1.2);
    rack(Array(10).fill(true), true);
    W.raf = requestAnimationFrame(loop);
    return W;
  }

  /* sound: pins clacking and the ball rumbling, made on the fly */
  let lastClack = 0;
  function clack(v, byBall) {
    const a = L.ac && L.ac();
    if (!a || L.muted) return;
    const now = a.currentTime;
    if (now - lastClack < 0.018) return;
    lastClack = now;
    const vol = clamp(v / 4, 0.04, 0.5) * (byBall ? 1 : 0.7),
      d = 0.09 + Math.random() * 0.05;
    const b = a.createBuffer(1, Math.floor(a.sampleRate * d), a.sampleRate),
      ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 3);
    const s = a.createBufferSource();
    s.buffer = b;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1400 + Math.random() * 1800;
    f.Q.value = 2.5;
    const g = a.createGain();
    g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination);
    s.start(now);
    const o = a.createOscillator(),
      og = a.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(900 + Math.random() * 700, now);
    og.gain.setValueAtTime(vol * 0.5, now);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    o.connect(og).connect(a.destination);
    o.start(now);
    o.stop(now + 0.1);
  }
  function rumble(on, level) {
    const a = L.ac && L.ac();
    if (!a || L.muted) return;
    if (on && !W.rum) {
      const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate),
        ch = b.getChannelData(0);
      let last = 0;
      for (let i = 0; i < ch.length; i++) {
        last = last * 0.97 + (Math.random() * 2 - 1) * 0.03;
        ch[i] = last * 6;
      }
      const s = a.createBufferSource();
      s.buffer = b;
      s.loop = true;
      const f = a.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 260;
      const g = a.createGain();
      g.gain.value = 0;
      s.connect(f).connect(g).connect(a.destination);
      s.start();
      W.rum = { s, g };
    }
    if (W.rum) {
      W.rum.g.gain.setTargetAtTime(on ? clamp(level, 0, 1) * 0.5 : 0, a.currentTime, 0.08);
      if (!on) {
        const r = W.rum;
        W.rum = null;
        setTimeout(() => {
          try {
            r.s.stop();
          } catch (error) {
            report(error);
          }
        }, 400);
      }
    }
  }

  /* pins: rack, sweep, read which fell */
  function placePin(p) {
    p.kk = null;
    const { b } = p,
      s = PIN[p.i];
    b.velocity.setZero();
    b.angularVelocity.setZero();
    b.position.set(s.x, 0.145 + 0.001, s.z);
    b.quaternion.set(0, 0, 0, 1);
    b.aabbNeedsUpdate = true;
    if (!p.on) {
      W.world.addBody(b);
      p.on = true;
    }
    p.m.visible = true;
    b.wakeUp();
    b.sleep();
  }
  function dropPin(p) {
    if (p.on) {
      W.world.removeBody(p.b);
      p.on = false;
    }
    p.m.visible = false;
  }
  function rack(stand, instant) {
    const go = () => W.pins.forEach(p => (stand[p.i] ? placePin(p) : dropPin(p)));
    if (instant) return go();
    W.sweepT = { t0: performance.now(), stand, go, done: false };
  }
  function isDown(p) {
    if (!p.on) return true;
    const b = p.b,
      up = b.quaternion.vmult(new W.C.Vec3(0, 1, 0));
    return up.y < 0.86 || b.position.y < 0.1 || b.position.z < FAR - 0.02 || Math.abs(b.position.x) > HALF + 0.02;
  }

  /* the bowler and everyone watching, drawn as the players' own characters */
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
    sp.material.opacity = ghost ? 0.72 : 1;
    sp.material.depthTest = !ghost;
    return sp;
  }
  function crowd(S, mode) {
    // the others: behind the bowler in the intro, off to the right while aiming
    const p = S.pub,
      cur = p.P[p.cur],
      rest = p.P.filter(s => s !== cur);
    Object.keys(W.spr).forEach(s => {
      if (!p.P.includes(s)) W.spr[s].visible = false;
    });
    if (mode !== 'intro') {
      rest.forEach(s => {
        const sp = sprite(s);
        sp.userData.want = 'off';
        sp.visible = false;
      });
      return;
    } // nobody stands beside you while you bowl
    rest.forEach((s, i) => {
      const sp = setFig(S, s, 'happy', { h: 1.05 });
      if (mode === 'intro') sp.position.set((i - (rest.length - 1) / 2) * 0.62, 0, 2.9 + (i % 2) * 0.35);
      else sp.position.set(1.35 + (i % 4) * 0.42, 0, 0.7 + Math.floor(i / 4) * 0.5 - (i % 2) * 0.15);
    });
  }

  function setArm(x, z, deg, ball) {
    // shoulder at the bowler's right side; deg > 0 is the backswing, < 0 forward and up
    if (window.GN3DG) {
      const s3 = W.roll && !W.roll.done ? W.roll.cur : W.curS,
        hp = GN3DG.arm(W, s3, deg);
      W.arm3 = !!hp;
      if (hp) {
        if (ball) W.ball.position.set(hp.x, Math.max(BALL_R + 0.01, hp.y), hp.z);
        return;
      }
    } // the 3D bowler's own arm
    const th = (-deg * Math.PI) / 180,
      sx = x + 0.13,
      sy = 0.7,
      sz = z - 0.03;
    W.armG.position.set(sx, sy, sz);
    W.armG.rotation.set(th, 0, 0);
    if (ball) {
      const L2 = 0.45;
      W.ball.position.set(sx, Math.max(BALL_R + 0.01, sy - Math.cos(th) * L2), sz - Math.sin(th) * L2);
    }
  }
  /* the throw */
  function startRoll(S, t) {
    const p = S.pub,
      cur = p.P[p.cur],
      sp = sprite(cur);
    W.roll = {
      k: t.k,
      t0: performance.now(),
      x0: xAt(t.x),
      yaw: yawOf(t.ang),
      v: speedOf(t.speed),
      spin: t.spin,
      rel: false,
      hitT: 0,
      gutter: false,
      done: false,
      sp,
      cur,
      live: W.live && t.how === 'swing' && !t.auto,
    };
    W.ball.type = W.C.Body.KINEMATIC;
    if (!W.world.bodies.includes(W.ball)) W.world.addBody(W.ball);
    W.guide.visible = false;
    W.mode = 'roll';
    try {
      L.sfx('whoosh');
    } catch (error) {
      report(error);
    }
    if (W.roll.live) release(); // the bowler already walked up and swung with the phone: let go right now, from the hand
  }
  function release() {
    const r = W.roll,
      b = W.ball;
    stepOn(r.cur, false);
    r.rel = true;
    r.relT = performance.now();
    b.type = W.C.Body.DYNAMIC;
    b.mass = 6.5;
    b.updateMassProperties();
    const z0 = r.live ? clamp(W.ball.position.z - 0.05, -0.35, 0.6) : -0.35;
    b.position.set(r.x0 + Math.sin(r.yaw) * 0.1, BALL_R + 0.002, z0);
    b.velocity.set(Math.sin(r.yaw) * r.v, 0, -Math.cos(r.yaw) * r.v);
    b.angularVelocity.set((-r.v / BALL_R) * Math.cos(r.yaw), r.spin * 8, (-r.v / BALL_R) * Math.sin(r.yaw) * 0);
    b.wakeUp();
    try {
      L.buzz && L.buzz(10);
    } catch (error) {
      report(error);
    }
    rumble(true, 0.6);
  }
  function stepOn(s, on) {
    const g = window.GN3DG && GN3DG.rec && GN3DG.rec(W, s);
    if (g) g.step = !!on;
  } // real steps while the bowler moves up
  function stepRoll(dt) {
    const r = W.roll,
      b = W.ball,
      now = performance.now(),
      t = (now - r.t0) / 1000;
    if (!r.rel) {
      // the run up: four quick steps to the line, the ball swings back and through
      const k = clamp(t / 0.95, 0, 1);
      if (r.z0 == null) {
        r.z0 = clamp(r.sp.position.z, 0.2, 1);
        r.a0 = clamp(W.armA, -60, 90);
      }
      /* on from the walk-up */ stepOn(r.cur, k < 0.8);
      r.sp.position.set(r.x0 + 0.2, Math.abs(Math.sin(k * Math.PI * 4)) * 0.03, r.z0 + (0.05 - r.z0) * k);
      W.armA = k < 0.15 ? r.a0 * (1 - k / 0.15) : 75 * Math.sin(((k - 0.15) / 0.85) * Math.PI * 1.5);
      setArm(r.sp.position.x, r.sp.position.z, W.armA, true);
      if (k >= 1) release();
      return;
    }
    const n = Math.min(24, Math.round(dt / (1 / 240)));
    for (let i = 0; i < n; i++) {
      const z = b.position.z,
        onLane = Math.abs(b.position.x) < HALF + 0.01 && b.position.y > BALL_R - 0.03;
      if (onLane && z < -8 && z > -18.2) {
        const ramp = clamp((-8 - z) / 4, 0, 1);
        b.applyForce(new W.C.Vec3(-r.spin * 0.75 * 6.5 * ramp, 0, 0), b.position);
      }
      if (!r.gutter && Math.abs(b.position.x) > HALF + 0.03 && b.position.y < BALL_R - 0.02 && z > -18.3) {
        r.gutter = true;
        try {
          L.sfx('wrong');
        } catch (error) {
          report(error);
        }
      }
      W.world.step(1 / 240);
      r.sim = (r.sim || 0) + 1 / 240;
    }
    const sp = b.velocity.length();
    rumble(sp > 0.5 && b.position.z > -18.5 && b.position.y > -0.1, sp / 9);
    if (!r.hitT && (b.position.z < -18.0 || b.position.y < -0.2)) r.hitT = r.sim; // physics time, so a slow screen still waits for the pins
    const pinsCalm = W.pins.every(
      p =>
        !p.on ||
        p.b.sleepState === W.C.Body.SLEEPING ||
        (p.b.velocity.length() < 0.05 && p.b.angularVelocity.length() < 0.5),
    );
    const since = r.hitT ? r.sim - r.hitT : 0,
      all = r.sim;
    let up9 = 0,
      calm9 = true;
    if (r.hitT && since > 1.6 && !pinsCalm)
      for (const p of W.pins) {
        if (!p.on || isDown(p)) continue;
        up9++;
        if (
          p.b.sleepState !== W.C.Body.SLEEPING &&
          (p.b.velocity.length() >= 0.05 || p.b.angularVelocity.length() >= 0.5)
        )
          calm9 = false;
      } /* a fallen pin that still rolls no longer holds up the call (it took up to 4 s after a strike) */
    if (!r.done && ((r.hitT && since > 1.6 && (pinsCalm || (calm9 && (!up9 || since > 2.2)))) || since > 5 || all > 10))
      finishRoll();
  }
  function finishRoll() {
    const r = W.roll;
    r.done = true;
    rumble(false);
    const down = W.pins.filter(p => W.stand0[p.i] && isDown(p)).map(p => p.i);
    W.lastDown = down;
    try {
      L.g('res', { k: r.k, down, gutter: r.gutter ? 1 : 0 });
    } catch (error) {
      report(error);
    }
  }

  /* cameras */
  const CLF = 18,
    CLA = [0.95, 1.95, 7.4, 0.2, -1.75];
  function camTo(px, py, pz, lx, ly, lz, snap) {
    W.camT = [px, py, pz, lx, ly, lz];
    if (snap) {
      W.camP.set(px, py, pz);
      W.camL.set(lx, ly, lz);
    }
  }
  const CLOSE = () =>
    !L.onePhone &&
    true &&
    W.cam.aspect >= 1; /* longer lens on a wide screen: the pins look bigger, the bowler keeps their size */
  function camUpdate(dt) {
    let fov = 42;
    const S = L.state,
      b = W.ball.position,
      r = W.roll,
      now = performance.now();
    if (W.camM !== W.mode) {
      if (W.mode === 'aim' && (W.camM === 'intro' || W.camM === 'react')) W.cut = true;
      W.camM = W.mode;
    } /* from the front view to behind the bowler: a cut, not a glide through them */
    if (W.mode === 'setup') {
      const t = now / 9000;
      camTo(Math.sin(t) * 1.6, 1.7, 5.5, 0, 0.3, -18.4);
    } else if (W.mode === 'react' && W.cam.aspect >= 1) camTo(W.bx * 0.5, 1.12, W.bz - 3.55, W.bx, 0.5, W.bz + 1);
    else if (W.mode === 'intro' || W.mode === 'react')
      if (L.onePhone) camTo(W.bx * 0.5, 1.3, W.bz - 2.6 / clamp(W.cam.aspect, 0.5, 0.8), W.bx, 0.62, W.bz + 1);
      else camTo(W.bx * 0.5, 0.95, W.bz - 2.9, W.bx, 0.25, W.bz + 1);
    else if (W.mode === 'aim' && window.GN3DG && GN3DG.ready && W.spr[W.curS] && !W.spr[W.curS].isSprite) {
      const up = W.cam.aspect < 1;
      /* upright phone: the whole bowler in the picture, not half */ const BC = up
        ? [2, 3.3, -3.6]
        : [1.72, 2.45, -3.4];
      const BX = up ? 0.6 : 0.8;
      if (CLOSE()) {
        fov = CLF;
        const q = CLA;
        camTo(W.bx * 0.5 + q[0], q[1], q[2], W.bx * 0.5 + q[3] + Math.sin(yawOf(W.ang)) * 5, q[4], -18);
      } else
        camTo(
          W.bx * 0.5 + BX,
          BC[0],
          (W.bz || 1) + BC[1],
          W.bx * 0.5 + BX * 0.3 + Math.sin(yawOf(W.ang)) * 6,
          BC[2],
          -18,
        );
    } else if (W.mode === 'aim')
      camTo(W.bx * 0.5 + 0.1, 1.85, 4.3, W.bx * 0.25 + Math.sin(yawOf(W.ang)) * 6, -0.9, -18.3);
    else if (W.mode === 'roll' && r) {
      if (CLOSE() && window.GN3DG && GN3DG.ready && (!r.rel || now - r.relT < 750)) {
        fov = CLF;
        const q = CLA;
        camTo(W.bx * 0.5 + q[0], q[1], q[2], W.bx * 0.5 + q[3] + Math.sin(yawOf(W.ang)) * 5, q[4], -18);
      } else if (CLOSE() && r.rel && b.z > -13.5) {
        fov = 30;
        camTo(b.x * 0.7, 1.15, Math.min(4.6, b.z + 3.9), b.x * 0.85, 0.2, b.z - 7);
      } else if (r.rel && now - r.relT < 750)
        camTo(W.bx * 0.5 + 0.1, 1.85, 4.3, W.bx * 0.25 + Math.sin(yawOf(W.ang)) * 6, -0.9, -18.3);
      else if (!r.rel || b.z > -13.5) camTo(b.x * 0.7, 0.95, Math.min(3.6, b.z + 2.8), b.x * 0.85, 0.15, b.z - 7);
      else camTo(-0.12, 0.38, -16.35, 0.02, 0.2, -18.75);
    } else if (W.mode === 'pins') camTo(-0.12, 0.38, -16.35, 0.02, 0.2, -18.75);
    if (CLOSE() && (W.mode === 'pins' || (W.mode === 'roll' && r && r.rel && b.z <= -13.5))) {
      fov = 31;
      W.camT[4] = 0.4;
    } /* pins below the words */
    const T = W.camT;
    if (!T) return;
    const k = 1 - Math.pow(0.0009, dt);
    {
      const cut = W.cut || (W.mode === 'roll' && r && r.rel && b.z <= -13.5 && !r.cut),
        f = cut ? fov : W.cam.fov + (fov - W.cam.fov) * k;
      if (Math.abs(f - W.cam.fov) > 0.01) {
        W.cam.fov = f;
        W.cam.updateProjectionMatrix();
      }
    }
    {
      const hid = fov === CLF || W.cam.fov < 27;
      if (hid !== !!W.rkHid) {
        W.rkHid = hid;
        (W.rk =
          W.rk ||
          W.scene.children.filter(
            o =>
              o.isMesh &&
              o !== W.ballM &&
              o.position.z > 2.2 &&
              o.position.z < 3.2 &&
              Math.abs(Math.abs(o.position.x) - 1.78) < 1.2,
          )).forEach(o => {
          o.visible = !hid;
        });
      }
    } /* the spare balls behind the bowler stay out of the long lens */
    for (const m of W.scene.userData.signs) m.visible = W.cam.position.z < -10;
    const snapCut = W.mode === 'roll' && r && r.rel && b.z <= -13.5 && !r.cut;
    if (snapCut) r.cut = true;
    if (snapCut || W.cut) {
      W.camP.set(T[0], T[1], T[2]);
      W.camL.set(T[3], T[4], T[5]);
      W.cut = false;
    } else {
      W.camP.lerp(new W.T.Vector3(T[0], T[1], T[2]), k);
      W.camL.lerp(new W.T.Vector3(T[3], T[4], T[5]), k);
    }
    W.cam.position.copy(W.camP);
    W.cam.lookAt(W.camL);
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
    if (W.sweepT) {
      // the sweep bar comes down, pushes the fallen pins into the pit, the standing ones get set again
      const s = W.sweepT,
        k = (now - s.t0) / 1100;
      W.sweep.visible = k < 1;
      W.sweep.position.set(
        0,
        k < 0.3 ? 0.9 - (k / 0.3) * 0.8 : 0.1,
        k < 0.3 ? -17.75 : -17.75 - ((k - 0.3) / 0.7) * 1.5,
      );
      if (k > 0.55 && !s.done) {
        s.done = true;
        s.go();
      }
      if (k >= 1) W.sweepT = null;
    }
    if (W.roll && !W.roll.done) stepRoll(dt);
    else if (W.roll && W.roll.done) {
      const n = Math.min(8, Math.round(dt / (1 / 240)));
      for (let i = 0; i < n; i++) W.world.step(1 / 240);
    }
    if (!W.roll || W.roll.done || !W.roll.rel) {
      if (W.mode === 'intro') {
        const h3 = window.GN3DG && GN3DG.hand(W, W.curS);
        if (h3) W.ball.position.set(h3.x, Math.max(BALL_R + 0.01, h3.y - 0.05), h3.z + 0.04);
        else W.ball.position.set(xAt(W.x) + 0.17, 0.55, (W.bz || 1) - 0.05);
      } /* ball in the 3D hand */
    }
    if (W.mode === 'aim' && (!W.roll || W.roll.done)) {
      const sp = W.curS && W.spr[W.curS],
        p = W.hold && W.holdT0 ? clamp((now - W.holdT0) / 1000, 0, 1) : 0,
        st = p * 4,
        sf = Math.floor(st),
        sk = st - sf,
        ez = (sf + (sk < 0.5 ? 2 * sk * sk : 1 - Math.pow(-2 * sk + 2, 2) / 2)) / 4,
        x = xAt(W.x) + 0.2,
        z = 1.0 - ez * 0.75; // four steps
      stepOn(W.curS, p > 0 && p < 1);
      if (sp) {
        sp.position.set(x, p < 1 ? Math.sin(sk * Math.PI) * 0.03 : 0, z);
        if (sp.isSprite && sp.userData.sy0 == null && sp.scale.y) sp.userData.sy0 = sp.scale.y;
        if (sp.isSprite && sp.userData.sy0)
          sp.scale.y = sp.userData.sy0 * (p >= 1 ? 0.95 : 1 - 0.02 * Math.sin(sk * Math.PI));
      }
      const tgt = W.hold ? (W.live ? clamp(W.armT, -150, 120) : 0) : -55;
      W.armA += (tgt - W.armA) * (1 - Math.pow(0.0004, dt));
      setArm(x, z, W.armA, true);
    }
    const rr = W.roll;
    if (rr && rr.rel && !rr.g3 && window.GN3DG && GN3DG.ready && GN3DG.rec(W, rr.cur)) {
      rr.g3 = 1;
      GN3DG.freeArm(W, rr.cur);
      GN3DG.act(W, rr.cur, 'bowl', { from: 0.66, then: 'stay', yaw: Math.PI });
    } /* the whole body follows through */
    if (rr && rr.rel && now - rr.relT < 1600) {
      W.armA += (-125 - W.armA) * (1 - Math.pow(0.003, dt));
      const sp = W.spr[rr.cur];
      if (sp) {
        const k = clamp((now - rr.relT) / 380, 0, 1),
          e = 1 - Math.pow(1 - k, 3);
        if (rr.sz0 == null) {
          rr.sz0 = sp.position.z;
          rr.sy0 = sp.scale.y;
        }
        sp.position.z = rr.sz0 - e * 0.22;
        if (sp.isSprite) sp.scale.y = rr.sy0 * (1 - 0.07 * Math.sin(Math.min(1, (now - rr.relT) / 900) * Math.PI));
        setArm(sp.position.x, sp.position.z, W.armA, false);
      }
    }
    {
      const h = document.documentElement.classList.contains('celwin');
      if (h) {
        W.celHid = W.celHid || Object.values(W.spr).filter(o => o.visible);
        W.celHid.forEach(o => {
          o.visible = false;
        });
      } else if (W.celHid && W.mode !== 'react') {
        W.celHid.forEach(o => {
          o.visible = true;
        });
        W.celHid = null;
      }
    } /* the winner jumps up alone: the last bowler stood right behind them, face over face */
    W.armG.visible = W.mode === 'aim' || (W.mode === 'roll' && !!rr && (!rr.rel || now - rr.relT < 1600));
    if (W.arm3) {
      if (!W.armG.visible && window.GN3DG) {
        GN3DG.freeArm(W, W.curS);
        if (rr) GN3DG.freeArm(W, rr.cur);
        W.arm3 = false;
      }
      W.armG.visible = false;
    }
    if (window.GN3DG && GN3DG.ready)
      W.armG.visible = false; /* the old blue stand-in arm never shows with 3D bowlers ( after the check above, or the 3D arm never swings) */
    W.pins.forEach(p => {
      if (p.on) {
        p.m.position.copy(p.b.position);
        p.m.quaternion.copy(p.b.quaternion);
      }
    });
    W.ballM.position.copy(W.ball.position);
    W.ballM.quaternion.copy(W.ball.quaternion);
    W.gaze = W.roll && !W.roll.done && W.roll.rel ? W.ball.position : null;
    {
      /* out of the hand and down onto the lane */ const q = W.roll,
        m = W.ballM.position;
      if (q && q.rel) {
        if (q.o3 === undefined) {
          q.o3 = W.hP ? W.hP.clone().sub(m) : null;
          q.ot = now - dt * 1000;
          if (q.o3 && (q.o3.length() > 1.6 || q.o3.y < 0)) q.o3 = null;
          W.hP = null;
        }
        const k = 1 - (now - q.ot) / 260;
        if (q.o3 && k > 0) {
          m.x += q.o3.x * k * k;
          m.y += q.o3.y * (1 - (1 - k) * (1 - k)) * k;
          m.z += q.o3.z * k * k;
        }
      } else if (W.mode === 'aim' || W.mode === 'roll') (W.hP = W.hP || new W.T.Vector3()).copy(m);
    }
    W.blob.position.set(W.ball.position.x, 0.003, W.ball.position.z);
    W.blob.visible = W.ball.position.y < 0.4 && W.ball.position.y > 0.05;
    if (W.mode === 'aim') {
      const yaw = yawOf(W.ang),
        x = xAt(W.x);
      W.guide.visible = true;
      W.guide.position.set(x + Math.sin(yaw) * 3.6, 0.004, -0.6 - Math.cos(yaw) * 3);
      W.guide.rotation.z = yaw;
      W.guide.material.opacity = W.hold ? 0.6 : 0.32;
    } else W.guide.visible = false;
    camUpdate(dt);
    if (W.mode === 'roll' && W.roll && window.GN3DG) {
      const g = GN3DG.rec(W, W.roll.cur);
      if (g)
        g.wrap.visible =
          !W.roll.rel || performance.now() - W.roll.relT < 760 || W.cam.position.distanceTo(g.wrap.position) > 3.2;
    } /* the chase camera never flies through the bowler */
    W.R.render(W.scene, W.cam);
    W.raf = requestAnimationFrame(loop);
  }
  function dispose() {
    try {
      cancelAnimationFrame(W.raf);
      rumble(false);
      W.R.dispose();
      W.R.forceContextLoss && W.R.forceContextLoss();
    } catch (error) {
      report(error);
    }
    W = null;
  }

  /* follow the server */
  function sync(S) {
    const p = S.pub,
      cur = p.P[p.cur];
    if (p.phase === 'setup') {
      W.mode = 'setup';
      Object.values(W.spr).forEach(s => {
        s.visible = false;
      });
      return;
    }
    const col = colOf(S, cur),
      bst = window.GNBALL ? GNBALL.style(cur, 'bowl') : '';
    if (W.ballCol !== col + '|' + bst) {
      W.ballCol = col + '|' + bst;
      const lk = bst && GNBALL.bowl(W.T, bst, col);
      if (lk) GNBALL.apply(W.T, W.ballM, lk);
      else {
        if (window.GNBALL) GNBALL.apply(W.T, W.ballM, null);
        W.ballM.material.map = ballTex(W.T, col);
        W.ballM.material.needsUpdate = true;
      }
      W.sleeve.material.color.set(col);
    }
    W.curS = cur;
    W.bx = xAt(W.x);
    W.bz = 1.0;
    const rk = p.k + ':' + p.cur + ':' + p.f + ':' + p.ball;
    if (p.phase === 'turn' || p.phase === 'aim') {
      if (W.rackKey !== rk) {
        // a new ball: send the ball back, set the pins
        W.rackKey = rk;
        W.roll = null;
        W.react = null;
        W.hold = false;
        W.liveAim = false;
        W.live = false;
        W.holdT0 = 0;
        W.armA = -55;
        W.ball.type = W.C.Body.KINEMATIC;
        W.ball.velocity.setZero();
        W.ball.angularVelocity.setZero();
        if (W.aimK !== p.cur + ':' + p.f) {
          W.aimK = p.cur + ':' + p.f;
          if (p.aim) {
            W.x = p.aim.x;
            W.ang = p.aim.ang;
          }
        }
        W.stand0 = p.stand.slice();
        rack(p.stand.slice(), !W.rackedOnce);
        W.rackedOnce = true;
      }
      if (p.aim && p.phase === 'aim' && !W.liveAim) {
        W.x = p.aim.x;
        W.ang = p.aim.ang;
      }
      W.bx = xAt(W.x);
      if (p.phase === 'turn') {
        if (W.mode !== 'intro') {
          W.mode = 'intro';
          W.cut = true;
        }
        setFig(S, cur, window.GN3DG && GN3DG.ready ? 'hold' : 'happy', { h: 1.25 }).position.set(W.bx + 0.02, 0, W.bz);
        crowd(S, 'intro');
      } else {
        if (W.mode !== 'aim') {
          W.mode = 'aim';
          W.cut = true; /* a cut, the camera used to fly through the bowler */
        }
        const sp = setFig(
          S,
          cur,
          'happy',
          window.GN3DG && GN3DG.ready ? { h: 1.25, yaw: Math.PI, ghost: false } : { ghost: true, h: 1.25 },
        );
        /* solid bowler from behind */ if (!W.hold) sp.position.set(W.bx + 0.2, 0, W.bz);
        crowd(S, 'aim');
      }
      return;
    }
    if (p.phase === 'roll' && p.throw) {
      if (!W.roll || W.roll.k !== p.throw.k) {
        W.x = p.throw.x;
        W.ang = p.throw.ang;
        W.stand0 = p.stand.slice();
        startRoll(S, p.throw);
      }
      return;
    }
    if (p.phase === 'show' && p.res) {
      if (W.roll && W.roll.k === p.res.k) {
        W.roll.done = true;
        rumble(false);
      }
      if (!W.react || W.react.k !== p.res.k) {
        W.react = { k: p.res.k, s: cur, t0: performance.now() };
        W.mode = W.roll ? 'pins' : 'pins';
        const m = p.res.mark,
          mood = ['strike', 'double', 'turkey'].includes(m)
            ? 'win'
            : m === 'spare'
              ? 'cheer'
              : m === 'split'
                ? 'shocked'
                : m === 'gutter'
                  ? 'cry'
                  : p.res.n <= 3
                    ? 'pout'
                    : p.res.n >= 7
                      ? 'cheer'
                      : 'happy';
        clearTimeout(W.reactT);
        W.reactT = setTimeout(() => {
          if (!W || !W.react || W.react.k !== p.res.k) return;
          W.mode = 'react';
          W.cut = true;
          {
            const q = document.querySelector('.bwhud .bwmark');
            if (q) q.remove();
          }
          /* said once, with the pins */ W.bz = 0.25;
          W.bx = xAt(W.x) * 0.9;
          setFig(L.state, cur, mood, { h: 1.25 }).position.set(W.bx, 0, W.bz);
          crowd(L.state, 'intro');
          Object.values(W.spr).forEach(sp => {
            if (sp !== W.spr[cur]) sp.position.z = 2.2 + Math.random() * 0.2;
          });
        }, 1500);
        if (['strike', 'double', 'turkey'].includes(m)) {
          try {
            L.sfx('right');
            setTimeout(() => L.confetti && L.confetti(120), 300);
          } catch (error) {
            report(error);
          }
        } else if (m === 'spare') {
          try {
            L.sfx('ding');
          } catch (error) {
            report(error);
          }
        } else if (m === 'gutter') {
          try {
            L.sfx('lose');
          } catch (error) {
            report(error);
          }
        } else if (!m && p.res.n >= 7) {
          try {
            L.sfx('ding');
            setTimeout(() => {
              const e = document.querySelector('.bwmark');
              if (e && window.IMP) {
                const q = e.getBoundingClientRect();
                IMP.hit(q.left + q.width / 2, q.top + q.height / 2, 1, e);
              }
            }, 120);
          } catch (error) {
            report(error);
          }
        }
      }
      return;
    }
    if (p.phase === 'end') {
      W.mode = 'react';
    }
  }
  function miniCard(S, s) {
    // the bowler's last few frames, top right
    const p = S.pub,
      N = p.N,
      lo = Math.max(0, Math.min(p.f - 3, N - 5)),
      c = (p.cards && p.cards[s]) || [],
      fr = (p.fr && p.fr[s]) || [];
    let h = '';
    for (let i = lo; i < Math.min(N, lo + 5); i++) {
      const last = i === N - 1,
        m = marks(fr[i], last),
        live = i === p.f;
      h += `<div class="bwf ${live ? 'live' : ''}" style="--pc:${colOf(S, s)}"><i>${i + 1}</i><div class="bwb">${Array.from({ length: last ? 3 : 2 }, (_, k) => `<span class="${m[k] === 'X' ? 'x' : m[k] === '/' ? 'sp' : ''}">${m[k] || ''}</span>`).join('')}</div><em>${c[i] != null ? c[i] : ''}</em></div>`;
    }
    return `<div class="bwmini" style="--pc:${colOf(S, s)}"><div class="bwwho">${L.av(s)}</div>${h}<div class="bwtot"><em>${(p.scores && p.scores[s]) || 0}</em></div></div>`;
  }
  function hud(S) {
    const p = S.pub,
      cur = p.P[p.cur],
      N = p.N,
      many = p.P.length > 4;
    if (p.phase === 'setup') {
      const first = esc((S.names || {})[p.P[0]] || 'Player 1');
      return `<div class="bwsetup"><h1>Bowling</h1><p>${p.P.length === 1 ? 'Bowl a game on your own.' : p.P.length + ' bowlers. Each of you bowls a whole frame, then the next one.'}</p>
        <div class="bwppl">${p.P.map(s => `<div class="bwppl-one">${L.fig(s, 'happy')}${nm(S, s)}</div>`).join('')}</div>
        <p class="pill y">${N} frames · ${first} presses Start</p></div>`;
    }
    const f = p.f + 1,
      ball = p.ball + 1,
      ban = sm =>
        `<div class="bwban ${sm ? 'sm' : ''}" style="--pc:${colOf(S, cur)}">${L.av(cur)}<div><b>${nm(S, cur)}</b><span>Frame ${f} of ${N}${sm ? ` · Ball ${ball}` : ''}</span></div></div>`;
    const SB = window.ScorePanel
      ? ScorePanel.turn(S, {
          title: 'Bowling',
          goal: `Frame ${f} of ${N}`,
          col: colOf,
          score: s => (p.scores && p.scores[s]) || 0,
          sub: (s, on) => (on ? `Ball ${ball}` : ''),
          tag: 'Up now',
        })
      : ''; /* shared score panel */
    const card = () => `<div class="bwcard ${many ? 'many' : ''}">${p.P.map(s => cardRow(S, s)).join('')}</div>`;
    if (p.phase === 'turn') return (SB || ban(false)) + card();
    if (p.phase === 'end') return card();
    const mini = miniCard(S, cur);
    if (p.phase === 'aim') {
      const hold = W && W.hold;
      return (
        (SB || ban(true)) +
        `<div class="bwpinbox">${pinDia(p.stand)}</div>` +
        mini +
        `<div class="bwprompt ${S.seats[cur] && S.seats[cur].bot ? 'rvbt ' : ''}${hold ? 'go' : ''}"><span class="bwgrip">${BW_GRIP}</span>${hold ? 'Bowl it!' : S.seats[cur] && S.seats[cur].bot ? `${nm(S, cur)} is lining up` : 'Line up on your phone, then hold the big button and bowl'}</div>`
      );
    }
    if (p.phase === 'roll') {
      const t = p.throw;
      return (
        (SB || ban(true)) +
        `<div class="bwpinbox">${pinDia(p.stand)}</div>` +
        mini +
        (t && !(t.auto && L.onePhone)
          ? `<div class="bwspd">${t.auto && !(S.seats[cur] && S.seats[cur].bot) ? 'Auto throw' : `${Math.round((5.9 + t.speed * 3.5) * 2.237)} mph`}${t.auto ? '' : Math.abs(t.spin) > 0.15 ? `<small>${t.spin > 0 ? '↶ curve' : 'curve ↷'}</small>` : ''}</div>`
          : '')
      );
    }
    if (p.phase === 'show' && p.res) {
      const r = p.res,
        low = W && W.mode === 'react',
        txt = MARK[r.mark] || (r.n === 1 ? '1 pin' : r.n + ' pins' + (r.n >= 7 ? '!' : '')),
        cls = MARK[r.mark] ? r.mark : r.n >= 7 ? 'n good' : r.n <= 3 ? 'n few' : 'n';
      return (
        (SB || ban(true)) +
        `<div class="bwpinbox">${pinDia(r.left)}</div>` +
        (low ? card() : mini + `<div class="bwmark ${cls}">${txt}</div>`)
      );
    }
    return '';
  }

  L.game('tvbowl', {
    title: 'Bowling',
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      if (!el.querySelector('.bwtv')) {
        el.innerHTML = `<div class="bwtv"><canvas class="bwcv"></canvas><div class="bwhud"></div></div>`;
        el.__hk = null;
        if (W) dispose();
      }
      const h = el.querySelector('.bwhud');
      if (!W) {
        if (!el.__bwLoading) {
          el.__bwLoading = 1;
          paint(h, '<div class="bwload">Setting up the lane…</div>');
          libs()
            .then(({ T, C }) => {
              el.__bwLoading = 0;
              if (!el.isConnected) return;
              build(el.querySelector('.bwtv'), T, C);
              const S2 = L.state;
              if (S2 && S2.key === 'tvbowl') {
                sync(S2);
                h.__hk = null;
                paint(h, hud(S2));
              }
            })
            .catch(e => {
              el.__bwLoading = 0;
              console.error(e);
              paint(h, '<div class="bwload">The 3D lane could not start on this screen.</div>');
            });
        }
        return;
      }
      sync(S);
      paint(h, hud(S));
      clearTimeout(el.__bwT);
      if (S.pub.phase === 'show')
        el.__bwT = setTimeout(() => {
          if (L.state && L.state.key === 'tvbowl' && W) paint(h, hud(L.state));
        }, 1550);
    },
    tvMsg(m, S) {
      if (m.t !== 'bwin' || !W || !S || !S.pub || S.pub.phase !== 'aim') return;
      if (m.a === 'aim') {
        W.x = clamp(+m.x || 0, -1, 1);
        W.ang = clamp(+m.ang || 0, -1, 1);
        W.liveAim = true;
        W.bx = xAt(W.x);
        const sp = W.spr[S.pub.P[S.pub.cur]];
        if (sp) sp.position.x = W.bx + 0.2;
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
          const h = document.querySelector('.bwhud');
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
        el.dataset.bw = '';
        return paint(
          el,
          `<div class="waitbox"><b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? 'A tie!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      }
      if (!p.P.includes(me)) {
        el.dataset.bw = '';
        return paint(el, `<div class="waitbox"><b>Watch the TV</b><span>Bowling is on</span></div>`);
      }
      const moRow = () => motionRow();
      if (p.phase === 'setup') {
        el.dataset.bw = '';
        if (me !== p.P[0])
          return paint(
            el,
            `<div class="waitbox">${L.fig(me, 'happy')}<b>Bowling</b><span>${nm(S, p.P[0])} picks how many frames.</span>${moRow()}</div>`,
          );
        return paint(
          el,
          `<h1 class="h">Bowling</h1><p class="hs">How many frames?</p><div class="bwfr">${[3, 5, 10].map(n => `<button class="btn ${p.N === n ? '' : 'ghost'}" data-a="bw-fr" data-v="${n}">${n === 10 ? 'Full 10' : n}</button>`).join('')}</div>
          <p class="hs" style="margin-top:12px">Hold your phone like a remote, thumb on the big button. Swing your arm back, then forward like a bowling ball, and let go at the bottom. Twist your wrist as you let go to curve it.</p>${moRow()}<button class="btn pink" data-a="bw-go" style="margin-top:auto">Start</button>`,
        );
      }
      if (mine && p.phase === 'aim') return controller(el, S);
      el.dataset.bw = '';
      const r = p.res,
        resT = r ? MARK[r.mark] || (r.n === 1 ? '1 pin' : r.n + ' pins') : '';
      if (mine && p.phase === 'turn')
        return paint(
          el,
          `<div class="waitbox bwwait">${L.fig(me, 'happy')}<b>You're up!</b><span>Frame ${p.f + 1} of ${p.N}</span><button class="btn pink" data-a="bw-skip">Ready</button>${moRow()}</div>`,
        );
      if (mine && p.phase === 'roll')
        return paint(
          el,
          `<div class="waitbox bwwait"><b>Rolling…</b><span>${esc(p.throw && p.throw.auto ? 'Time ran out, so it threw for you' : feel(LAST.bw) || 'Watch the TV')}</span>${phoneSheet(S)}</div>`,
        );
      if (mine && p.phase === 'show') {
        if (el.__bwk !== r.k) {
          el.__bwk = r.k;
          if (['strike', 'double', 'turkey'].includes(r.mark)) L.buzz && L.buzz([40, 50, 40, 50, 120]);
          else if (r.mark === 'spare') L.buzz && L.buzz([40, 60, 80]);
        }
        return paint(
          el,
          `<div class="waitbox bwwait"><b>${esc(resT)}</b>${pinDia(r.left)}<span>Your total: ${p.scores[me] || 0}</span>${phoneSheet(S)}</div>`,
        );
      }
      return paint(
        el,
        `<div class="waitbox bwwait"><b>${nm(S, cur)} is bowling</b>${pinDia(p.phase === 'show' && r ? r.left : p.stand)}<span>${p.phase === 'show' && r ? esc(resT) : `Frame ${p.f + 1} of ${p.N}`}</span>${phoneSheet(S)}</div>`,
      );
    },
    act(a, b) {
      if (a === 'bw-fr') L.g('frames', { v: +b.dataset.v });
      if (a === 'bw-go') {
        askMotion();
        L.g('go');
      }
      if (a === 'bw-skip') {
        askMotion();
        L.g('skip');
      }
      if (a === 'bw-mo') askMotion(true);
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
      if (S && S.key === 'tvbowl') {
        const gm = document.getElementById('gm');
        if (gm) {
          gm.__hk = null;
          GV.tvbowl.ph(gm, S);
        } /* keeps the controller (and a hold in progress) as it is */
      }
    } catch (error) {
      report(error);
    }
  }
  /*
   * Gravity at the start of the hold tells which way is up in the phone's own frame (phones disagree
   * on its sign, so the side the screen faces is taken as up). Turning about "up" is the arm going
   * left or right (the line). Turning about the level axis the arm first moves on is the backswing
   * and the forward swing (the arm angle the TV bowler copies, and the speed). Turning about the
   * phone's long axis near the release is the wrist twist (the curve). Letting go far from the bottom
   * of the swing costs speed, like letting go of a real ball too early or too late.
   */
  const LAST = {};
  /*
   * The arm is a pendulum, so it turns about one level axis whatever way the phone sits in the hand:
   * that axis is found from the swing itself (no guessing from the phone's own axes). The swing comes
   * in runs: the backswing, then the forward swing. Speed = how fast the forward swing turns at its
   * fastest (fingers come off a button a little before the arm reaches the bottom, so the samples
   * just after the let-go count too). letting go late, with the arm already rising, gives less. The
   * line is the player's own aim: the swing never pushes the ball sideways by itself. A tap with no
   * swing never throws.
   */
  const BW_POST = 170,
    BW_LO = 110,
    BW_HI = 650;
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
  function readSwing(win, now, H) {
    const ws = win.filter(x => x.t >= H.t0 - 120);
    if (ws.length < 6) return null;
    const ax = bwAxis(ws, bwGrip(ws)),
      sig = bwSig(ws, ax),
      big = bwLobes(sig).filter(l => l.pk >= BW_LO && l.t0 <= now + 60);
    if (!big.length) return null; // no real swing: nothing is thrown
    const fw = big[big.length - 1];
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
    const d0 = gs ? (BW_IOS ? gs : gs.map(v => -v)) : [0, 1, 0],
      dd = d0[0] * ax[0] + d0[1] * ax[1] + d0[2] * ax[2];
    const down = [0, Math.abs(d0[1]) > 0.35 ? Math.sign(d0[1]) : 1, 0];
    void dd; // the forearm = the phone's long side, top end towards the fingers (flipped if the phone is held the other way up), pointing to the hand: at the bottom of the swing the phone feels gravity plus the swing along it (iPhones report it the other way round)
    let tw = 0;
    for (let i = 1; i < ws.length; i++) {
      const x = ws[i];
      if (x.t < now - 260 || x.t > now + BW_POST) continue;
      tw += (x.b * down[0] + x.g * down[1] + x.a * down[2]) * clamp((x.t - ws[i - 1].t) / 1000, 0, 0.1);
    }
    const twv = Math.abs(tw) < 14 ? 0 : clamp((Math.abs(tw) - 14) / 60, 0, 1) * Math.sign(tw) * (late ? 0.55 : 1); // = turned to the right
    return {
      speed: clamp((pk - BW_LO) / (BW_HI - BW_LO), 0, 1) * (late ? 0.88 : 1),
      spin: -twv,
      late,
      raw: Math.round(pk),
      tw: Math.round(tw),
      how: 'swing',
    };
  }
  function armNow(H) {
    // the live arm angle for the TV bowler: + = back, - = forward and up. The first big run is the backswing.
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
    const first = lb.find(l => l.area >= 25) || lb.find(l => l.area >= 4) /* the arm never starts the wrong way */,
      sg = first ? first.sg : 1; // a small wiggle before the swing is not the backswing
    let a = 0;
    for (let i = 1; i < sig.length; i++) a += sig[i].s * sg * clamp((sig[i].t - sig[i - 1].t) / 1000, 0, 0.1);
    return Math.round(a);
  }
  window.__bwSwing = { MO, readSwing, armNow, bwAxis, bwLobes }; // for the self-test
  const mph = sp => Math.round((5.9 + sp * 3.5) * 2.237);
  const feel = t =>
    !t
      ? ''
      : `${mph(t.speed)} mph${Math.abs(t.spin) > 0.12 ? ` · curves ${t.spin > 0 ? 'left' : 'right'}` : ' · straight'}${t.late ? ' · let go a bit late' : ''}`;
  function motionRow() {
    if (!window.isSecureContext)
      return `<p class="bwmo">Swipe up on the button to bowl. (Swinging the phone needs the https link.)</p>`;
    if (MO.ok) return `<p class="bwmo on">✓ Swing is ON: your arm speed, line, timing and twist all count</p>`;
    if (needPerm() && !MO.denied)
      return `<div class="bwmo"><button class="btn ghost" data-a="bw-mo">Turn on swing</button></div>`;
    if (MO.denied) return `<p class="bwmo">Motion is off for this site, so swipe up instead.</p>`;
    return '';
  }
  function controller(el, S) {
    const p = S.pub,
      me = L.seat,
      key = p.k + ':' + p.cur + ':' + p.f + ':' + p.ball;
    if (el.dataset.bw !== key || !el.querySelector('.bwc')) {
      el.dataset.bw = key;
      el.__hk = null;
      el.innerHTML = `<div class="bwc"><div class="bwhd"><b>Your turn</b><span>Frame ${p.f + 1} of ${p.N} · Ball ${p.ball + 1}</span></div>
        <div class="bwmid"><div class="bwlane"><canvas></canvas></div><div class="bwctl"><small>Move</small><div class="two"><button data-mv="-1" aria-label="move left">◀</button><button data-mv="1" aria-label="move right">▶</button></div>
        <small>Turn</small><div class="two"><button data-tn="-1" aria-label="turn left">↖</button><button data-tn="1" aria-label="turn right">↗</button></div>${mySheet(S, me)}</div></div>
        <div class="bwpad"><i class="bwgrip">${BW_GRIP}</i><div><b></b><span></span></div></div><div class="bwmoh"></div></div>`;
      bind(el, S, me);
    }
    const lb = el.querySelector('.bwpad b'),
      lt = MO.ok ? 'Hold & swing' : 'Hold & swipe up';
    if (lb.textContent !== lt) lb.textContent = lt;
    const tip = el.querySelector('.bwpad span'),
      t = MO.ok
        ? 'Hold the phone like a remote, thumb here. Swing back, then forward, and let go at the bottom. Twist your wrist as you let go to curve.'
        : 'Hold and swipe up to throw. Bend the end of your swipe to curve.';
    if (tip.textContent !== t) tip.textContent = t;
    const mh = el.querySelector('.bwmoh'),
      mr = motionRow();
    if (mh.__h !== mr) {
      mh.__h = mr;
      mh.innerHTML = mr;
    }
  }
  function bind(el, S, me) {
    const K = 'bw-aim-' + me;
    let A = null;
    try {
      A = JSON.parse(localStorage.getItem(K) || 'null');
    } catch (error) {
      report(error);
    }
    const aim = { x: A && Number.isFinite(A.x) ? A.x : 0, ang: A && Number.isFinite(A.ang) ? A.ang : 0 };
    const cv = el.querySelector('.bwlane canvas'),
      pad = el.querySelector('.bwpad'),
      stand = S.pub.stand.slice();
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
      L.g('aim', { x: aim.x, ang: aim.ang });
      try {
        localStorage.setItem(K, JSON.stringify(aim));
      } catch (error) {
        report(error);
      }
    };
    const draw = () => {
      // the lane from above: where the ball starts and where a straight ball ends up
      const r = cv.getBoundingClientRect(),
        dpr = Math.min(2, devicePixelRatio || 1);
      if (!r.width) return;
      cv.width = r.width * dpr;
      cv.height = r.height * dpr;
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width,
        h = r.height,
        lw = w * 0.62,
        lx = (w - lw) / 2,
        gx = (lw * GUT) / LANE_W;
      const X = m => w / 2 + ((m / HALF) * lw) / 2,
        Y = z =>
          -z < 17.6
            ? h - 16 - (-z / 17.6) * (h - 16) * 0.72
            : h - 16 - (h - 16) * 0.72 - ((-z - 17.6) / 1.6) * (h - 16) * 0.24; // the pin deck is drawn bigger so the triangle shows
      // the same alley as the TV: purple sides, round gutters, light boards
      const side = c.createLinearGradient(0, 0, 0, h);
      side.addColorStop(0, '#7A2A9C');
      side.addColorStop(1, '#3A1A78');
      c.fillStyle = side;
      c.fillRect(0, 0, w, h);
      for (const x of [lx - gx, lx + lw]) {
        const gut = c.createLinearGradient(x, 0, x + gx, 0);
        gut.addColorStop(0, '#B9AECB');
        gut.addColorStop(0.5, '#6E6188');
        gut.addColorStop(1, '#B9AECB');
        c.fillStyle = gut;
        c.fillRect(x, 0, gx, h);
      }
      const wood = c.createLinearGradient(0, 0, 0, h);
      wood.addColorStop(0, '#F9E2BD');
      wood.addColorStop(1, '#EFC58C');
      c.fillStyle = wood;
      c.fillRect(lx, 0, lw, h);
      c.fillStyle = 'rgba(150,95,40,.14)';
      for (let i = 1; i < 13; i++) c.fillRect(lx + (lw * i) / 13, 0, 1, h);
      c.fillStyle = '#F2559A';
      c.fillRect(lx, h - 34, lw, 3);
      c.fillStyle = 'rgba(120,70,20,.35)';
      for (const [b, ft] of [
        [5, 13],
        [10, 14],
        [15, 15],
        [20, 16],
        [25, 15],
        [30, 14],
        [35, 13],
      ]) {
        const x = lx + ((b - 0.5) / 39) * lw,
          y = Y(-ft * 0.3048);
        c.beginPath();
        c.moveTo(x, y - 8);
        c.lineTo(x - 3, y + 3);
        c.lineTo(x + 3, y + 3);
        c.fill();
      }
      const pr = clamp(lw * 0.05, 4.5, 8);
      for (const [i, p] of PIN.entries()) {
        const x = X(p.x),
          y = Y(p.z);
        c.beginPath();
        c.arc(x, y, pr, 0, 7);
        if (!stand[i]) {
          c.fillStyle = 'rgba(90,50,20,.16)';
          c.fill();
          continue;
        }
        c.fillStyle = '#fff';
        c.shadowColor = 'rgba(80,40,10,.5)';
        c.shadowBlur = 4;
        c.shadowOffsetY = 2;
        c.fill();
        c.shadowColor = 'transparent';
        c.strokeStyle = '#E0315A';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x, y, pr * 0.55, 0, 7);
        c.stroke();
      }
      const x0 = xAt(aim.x),
        yaw = yawOf(aim.ang),
        x1 = x0 + Math.tan(yaw) * 18.3;
      c.strokeStyle = '#F2559A';
      c.setLineDash([6, 6]);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(X(x0), Y(-0.3));
      c.lineTo(X(clamp(x1, -HALF - GUT, HALF + GUT)), Y(-18.3));
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = colOf(S, me);
      c.beginPath();
      c.arc(X(x0), Y(-0.3), 13, 0, 7);
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 2.5;
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.75)';
      c.beginPath();
      c.arc(X(x0) - 4, Y(-0.3) - 5, 3, 0, 7);
      c.fill();
    };
    const step = (k, d) => {
      const v = clamp(Math.round((aim[k] + d) * 100) / 100, -1, 1);
      if (v !== aim[k]) {
        aim[k] = v;
        L.buzz && L.buzz(5);
        draw();
        send();
      }
    };
    el.querySelectorAll('[data-mv],[data-tn]').forEach(b => {
      const k = b.dataset.mv ? 'x' : 'ang',
        d = +(b.dataset.mv || b.dataset.tn) * (k === 'x' ? 0.05 : 0.04);
      let t = null,
        iv = null;
      const stop = () => {
        clearTimeout(t);
        clearInterval(iv);
      };
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        step(k, d);
        stop();
        t = setTimeout(() => {
          iv = setInterval(() => step(k, d), 70);
        }, 350);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, stop));
    });
    cv.parentElement.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(),
        lw = r.width * 0.62;
      aim.x = clamp(Math.round(((e.clientX - r.left - r.width / 2) / (lw / 2) / 0.4) * HALF * 20) / 20, -1, 1);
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
        if (hold !== H0) return clearInterval(H0.iv);
        const a = armNow(H0);
        if (a != null) L.g('hold', { on: 1, arm: a });
      }, 70);
    });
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
      const finish = () => {
        // the arm keeps swinging for a moment after the thumb lifts, so that counts too
        clearInterval(H.iv);
        const win = MO.s.filter(x => x.t >= H.t0 - 150 && x.t <= now + BW_POST + 25);
        let t = MO.ok && win.length > 4 ? readSwing(win, now, H) : null;
        if (!t) {
          const P = window.SWK && SWK.fromRest ? SWK.fromRest(H.pts) : H.pts,
            a = P[0],
            z = P[P.length - 1],
            dy = a.y - z.y,
            dt = Math.max(30, z.t - a.t);
          if (dy > 60) {
            const m = P[Math.floor(P.length * 0.55)],
              s0 = (m.x - a.x) / Math.max(20, a.y - m.y),
              s1 = (z.x - m.x) / Math.max(20, m.y - z.y);
            t = { speed: clamp((dy / dt - 0.35) / 1.9, 0, 1), spin: clamp(-(s1 - s0) * 1.4, -1, 1), how: 'swipe' };
          }
        }
        if (!t) {
          thrown = false;
          pad.classList.remove('off');
          L.g('hold', { on: 0 });
          L.toast &&
            L.toast(
              MO.ok ? 'Swing your arm back, then forward, and let go at the bottom' : 'Hold and swipe up to throw',
              2600,
            );
          return;
        }
        LAST.bw = t;
        try {
          if (t.how === 'swing')
            (d => setTimeout(() => L.g('dbg', d), 600))(
              /* throw first, swing log after */ {
                r: t,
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
                rel: Math.round(now - H.t0),
                ua: navigator.userAgent.slice(0, 80),
              },
            );
        } catch (error) {
          report(error);
        } // the raw swing (with the let-go time), to tune against real phones
        thrown = true;
        pad.classList.add('off');
        L.buzz && L.buzz([20, 30, 60]);
        try {
          L.sfx('pop');
        } catch (error) {
          report(error);
        }
        L.g('throw', {
          speed: Math.round(t.speed * 100) / 100,
          spin: Math.round(t.spin * 100) / 100,
          how: t.how,
          x: aim.x,
          ang: aim.ang,
        });
      };
      if (MO.ok) {
        thrown = true;
        pad.classList.add('off');
        setTimeout(finish, BW_POST);
      } else finish();
    };
    pad.addEventListener('pointerup', e => end(e));
    pad.addEventListener('pointercancel', e => end(e, true));
    requestAnimationFrame(draw);
    setTimeout(draw, 150);
    send();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(cv.parentElement);
  }
})();
