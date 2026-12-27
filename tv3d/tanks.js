/* Made by tools/one-phone-screens.js from public/games/tanks.js. Do not edit here. */
/* Tanks on the TV. The TV runs the battlefield with the same engine as the phone app (tkengine.js, generated);
   phones are the cannons: aim dial, power slider with − / +, FIRE!. 3 hits wins, 20 second shot clock, wind. */
(function () {
  const { esc, paint } = L;
  const X = () => window.TKX,
    VH = 96; // the TV shows 96 game units of height; extra width becomes more sky and ground
  const kSeat = () => (/krystal/i.test((L.names && L.names.p1) || '') ? 'p1' : 'p2'),
    PINK = ['#FF4F9A', '#B0235F'],
    BLUE = ['#2B74C4', '#18477F'];
  const COL = {
    get p1() {
      return kSeat() === 'p1' ? PINK : BLUE;
    },
    get p2() {
      return kSeat() === 'p2' ? PINK : BLUE;
    },
  };
  const names = S => (S && S.names) || L.names || { p1: 'P1', p2: 'P2' };
  const sNow = () => Date.now() + (L.off || 0);
  let G = null;
  window.__tkG = () => G;
  try {
    const st = document.createElement('style');
    st.textContent = `
.tktv{position:absolute;inset:0;background:#07083A;overflow:hidden}
.tktv canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.tknm{position:absolute;font:900 30px system-ui;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.6);white-space:nowrap}
.tkturn{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);display:flex;gap:18px;align-items:center;padding:12px 30px;border-radius:999px;font:900 34px system-ui;color:#fff;background:rgba(0,0,0,.55);transition:opacity .3s}
.tkturn i{font-style:normal;min-width:56px;text-align:center;padding:2px 12px;border-radius:999px;background:rgba(255,255,255,.18)}
.tkturn i.low{background:#E5352B}
.tkmapn{position:absolute;left:24px;bottom:24px;font:800 22px system-ui;color:rgba(255,255,255,.7)}
.tkprev{width:760px;height:428px;border-radius:24px;margin-bottom:1.6rem;box-shadow:0 14px 50px rgba(0,0,0,.45)}
.tkc{flex:1;display:flex;flex-direction:column;gap:12px;min-height:0;user-select:none;-webkit-user-select:none}
.tkhead{display:flex;align-items:center;justify-content:space-between;gap:8px}
.tkhead b{font:900 22px system-ui}.tkhead .tkclk{font:900 20px system-ui;min-width:46px;text-align:center;padding:4px 10px;border-radius:999px;background:rgba(127,127,127,.18)}
.tkhead .tkclk.low{background:#E5352B;color:#fff}
.tkinfo{display:flex;justify-content:space-between;align-items:center;gap:6px;font:800 14px system-ui}.tkinfo .tkres{font-style:normal;font-weight:900}
.tkwait .tkdot{width:18px;height:18px;border-radius:50%}.tkwait .tkres{font-style:normal;font:600 19px Fredoka,system-ui;padding:6px 16px;border-radius:999px;background:rgba(127,127,127,.15)}
.tkhps{display:flex;gap:18px;font:800 16px system-ui;margin-top:8px}
.tkdial{flex:1;min-height:150px;position:relative;touch-action:none;border-radius:22px;background:linear-gradient(180deg,#3A9BE6,#CFEAFB 85%,#3C7A2B 85%)}
.tkdial canvas{position:absolute;inset:0;width:100%;height:100%}
.tkpow{display:flex;align-items:center;gap:10px}
.tkpow button{width:54px;height:54px;border-radius:16px;border:0;font:900 30px system-ui;background:#fff;color:#2A2D3A;box-shadow:0 4px 0 #E3C3D2;touch-action:none}.tkpow button:active{transform:translateY(3px);box-shadow:0 1px 0 #E3C3D2}.tkdial{overflow:hidden}
.tkpow input{flex:1;min-width:0;height:44px;margin:0;-webkit-appearance:none;appearance:none;background:none}.tkpow input::-webkit-slider-runnable-track{height:16px;border-radius:9px;border:2px solid #fff;box-shadow:0 1px 4px rgba(90,10,55,.28);background:linear-gradient(90deg,#FF9CC6,#C2337A) 0/var(--v,50%) 100% no-repeat,#EBD3DF}.tkpow input::-webkit-slider-thumb{-webkit-appearance:none;width:34px;height:34px;margin-top:-11px;border-radius:50%;background:#fff;border:7px solid #F2559A;box-shadow:0 3px 7px rgba(90,10,55,.4)}
.tkpw{font:900 18px system-ui;text-align:center}
.tkfire{height:76px;border:0;border-radius:20px;font:900 34px system-ui;color:#fff;background:var(--tkc);box-shadow:0 6px 0 var(--tkd);touch-action:none}
.tkfire:active,.tkfire.dn{transform:translateY(4px);box-shadow:0 2px 0 var(--tkd)}
.tkfire:disabled{opacity:.5}
.tkpick{display:flex;flex-wrap:wrap;gap:8px}.tkpick .btn{flex:1;min-width:30%;padding:10px 6px}.tkpick.k4 .btn{min-width:20%;font-size:14px}
`;
    document.head.appendChild(st);
  } catch (error) {
    report(error);
  }

  /* draw one frame of the battlefield into a canvas, filling its whole width */
  function frame(cv, S, now) {
    const r = cv.getBoundingClientRect(),
      dpr = Math.min(2, devicePixelRatio || 1);
    if (!r.width || !r.height) return null;
    if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) {
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
    }
    const k = r.height / (L.onePhone ? VH : 78); // the names are bigger on a big screen
    S.H = VH;
    S.ext = Math.max(0, (r.width / k - 100) / 2);
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(k * dpr, 0, 0, k * dpr, S.ext * k * dpr, 0);
    X().D.draw(c, S, now);
    return { k, ext: S.ext, w: r.width, h: r.height };
  }
  function previewG(p) {
    const T = X(),
      map = p.phase === 'ready' ? p.mapR : p.map === 'random' ? 'tower' : p.map,
      tod = p.phase === 'ready' ? p.todR : p.tod === 'random' ? 'day' : p.tod;
    return {
      id: 'prev',
      seed: p.seed || 424242,
      map,
      tod,
      hp: { p1: 3, p2: 3 },
      n: 0,
      turn: p.first || 'p1',
      status: 'active',
      shot: null,
      br: [],
      gh: {},
      tT: Date.now(),
    };
  }
  function preview(cv, p) {
    if (!cv || !X()) return;
    const g = previewG(p),
      sig = g.map + g.tod + g.seed;
    if (!cv.__S || cv.__sig !== sig) {
      cv.__sig = sig;
      cv.__S = { g, tv: 1 };
      X().D.init(cv.__S, g);
    }
    if (cv.__raf) return;
    const loop = now => {
      if (!cv.isConnected) {
        cv.__raf = 0;
        return;
      }
      X().D.step(cv.__S, 1 / 60);
      frame(cv, cv.__S, now);
      cv.__raf = requestAnimationFrame(loop);
    };
    cv.__raf = requestAnimationFrame(loop);
  }
  const say = (text, mood) => {
    try {
      L.g('say', { text, mood: mood || 'happy' });
    } catch (error) {
      report(error);
    }
  };
  function sendRound(fly) {
    if (!G) return;
    const g = G.g;
    L.g('g', {
      g,
      fly: fly ? 1 : 0,
      dl: fly || g.status !== 'active' ? 0 : sNow() + (X().TK.CLOCK * 1000 - (Date.now() - (g.tT || Date.now()))),
    });
  }
  function newGame(S) {
    const p = S.pub,
      T = X();
    let g = p.g && p.g.id === p.gid ? JSON.parse(JSON.stringify(p.g)) : null;
    if (!g) {
      g = T.tkNewGame(p.first || 'p1');
      Object.assign(g, {
        id: p.gid,
        seed: p.seed || g.seed,
        map: p.mapR || g.map,
        tod: p.todR || 'day',
        status: 'active',
        tT: Date.now(),
      });
    } else g.tT = Date.now(); // a reloaded TV gives the shooter a fresh clock
    const St = { g, tv: 1, tvAim: p.aim && p.aim.s === g.turn ? { ang: p.aim.ang, pow: p.aim.pow } : null };
    T.D.init(St, g);
    try {
      if (L.ac) window.__gnAC = L.ac();
    } catch (error) {
      report(error);
    }
    G = {
      gid: p.gid,
      g,
      S: St,
      last: {},
      st: { p1: { n: 0, hit: 0 }, p2: { n: 0, hit: 0 } },
      wait: null,
      ended: false,
      last0: performance.now(),
    };
    sendRound(0);
    return G;
  }
  function fire(by, ang, pow) {
    const T = X(),
      g = G.g,
      S = G.S;
    if (!g || g.status !== 'active' || g.turn !== by || S.play || G.wait) return;
    const pre = { ...g },
      { r, patch } = T.tkApply(g, by, ang, pow),
      ng = { ...g, ...patch };
    G.last[by] = { ang, pow };
    G.st[by].n++;
    const o = by === 'p1' ? 'p2' : 'p1';
    if (r.dmg[o]) G.st[by].hit++;
    S.play = {
      k: patch.shot.k,
      by,
      shots: r.shots,
      dmg: r.dmg,
      imps: r.imps,
      hitObs: r.hitObs,
      t0: performance.now(),
      pre,
    };
    S.seenK = patch.shot.k;
    G.g = S.g = ng;
    S.tvAim = null;
    G.wait = { k: patch.shot.k, r, by };
    sendRound(1);
  }
  /* after the shell lands: the next turn starts (or the game ends) */
  function landed() {
    const w = G.wait,
      g = G.g,
      n = names(L.state);
    tpLanded(w);
    G.wait = null;
    const o = w.by === 'p1' ? 'p2' : 'p1',
      T = X();
    if (g.status === 'active') {
      g.tT = Date.now();
      sendRound(0);
      if (w.r.dmg[o])
        say(T.tkHp(g, o) === 1 ? `Direct hit! ${n[o]} has one hit left.` : `Direct hit on ${n[o]}!`, 'cheer');
      return;
    }
    if (G.ended) return;
    G.ended = true;
    sendRound(0);
    const win = g.winner,
      sc = `${T.tkHp(g, 'p1')}–${T.tkHp(g, 'p2')}`;
    say(win === 'tie' ? 'Both tanks down. A tie!' : `${n[win]} wins! Boom.`, 'cheer');
    setTimeout(() => {
      const hl = ['p1', 'p2'].map(s => ({ s, t: 'Hits', v: `${G.st[s].hit} of ${G.st[s].n} shots` }));
      L.g('end', {
        winner: win,
        summary:
          (win === 'tie'
            ? `A tie, ${G.st.p1.hit} hits each`
            : `${n[win]} wins ${G.st[win].hit} hits to ${G.st[win === 'p1' ? 'p2' : 'p1'].hit}`) +
          ` on ${T.TK_MAPN[g.map] || 'the battlefield'}.`,
        hl,
      }); /* sum */
    }, 3200);
  }
  function overlay(el, S, F) {
    const g = G.g,
      n = names(S),
      T = X(),
      P = G.S.play;
    const nm = el.querySelector('.tknm.a'),
      nb = el.querySelector('.tknm.b'),
      tb = el.querySelector('.tkturn'),
      mp = el.querySelector('.tkmapn');
    if (F) {
      const k = F.k;
      const at = L.onePhone ? { l: 3.5, r: 4.5, y: 6.4, size: 2.9 } : { l: 5.4, r: 6, y: 9, size: 4 };
      nm.style.left = at.l * k + 'px';
      nb.style.right = at.r * k + 'px';
      nm.style.top = nb.style.top = at.y * k + 'px';
      nm.style.fontSize = nb.style.fontSize = Math.round(at.size * k) + 'px';
    }
    if (nm.textContent !== n.p1) nm.textContent = n.p1;
    if (nb.textContent !== n.p2) nb.textContent = n.p2;
    const mn = T.TK_MAPN[g.map] || '';
    if (mp.textContent !== mn) mp.textContent = mn;
    const show = g.status === 'active' && !P && !G.wait;
    tb.style.opacity = show ? 1 : 0;
    if (show) {
      const left = Math.max(0, Math.ceil(T.D.clockLeft(G.S, g))),
        who = n[g.turn],
        h = `<span>${esc(String(who))}'s shot</span><i class="${left <= 5 ? 'low' : ''}">${left}s</i>`;
      if (tb.__h !== h) {
        tb.__h = h;
        tb.innerHTML = h;
        tb.style.background = COL[g.turn][0] + 'E6';
      }
    }
  }
  /*
   * the computer aims for real: tries angles and powers with the real shell flight (a few per frame),
   * then a bit of hand wobble that shrinks as it finds the range
   */
  function botAim(g) {
    const B = G.bot || (G.bot = { n: {} }),
      T = X(),
      me = g.turn,
      o = me === 'p1' ? 'p2' : 'p1',
      key = g.n + ':' + me;
    if (B.key !== key) {
      const M = T.tkMap(g),
        tx = M.X[o],
        face = tx > M.X[me],
        L0 = [];
      for (let a = face ? 8 : 92; a <= (face ? 88 : 172); a += 2) for (let p = 6; p <= 100; p += 3) L0.push([a, p]);
      Object.assign(B, {
        key,
        L: L0,
        i: 0,
        best: null,
        bv: 1e9,
        t0: Date.now(),
        wait: 1900 + Math.random() * 1500,
        tx,
        face,
        M,
        go: null,
      });
    }
    for (let k = 0; k < 45 && B.i < B.L.length; k++, B.i++) {
      const [a, p] = B.L[B.i];
      let r;
      try {
        r = T.tkFire(g, me, a, p);
      } catch (_) {
        continue;
      }
      if (r.dmg[me]) continue;
      const im = r.imps[0],
        v = r.dmg[o] ? -1 : im ? Math.abs(im[0] - B.tx) + Math.max(0, im[1] - B.M.ground(B.tx)) * 0.5 : 1e3;
      if (v < B.bv) {
        B.bv = v;
        B.best = [a, p];
      }
    }
    if (B.i < B.L.length) return;
    if (!B.go) {
      const lv = (L.state.pub || {}).lv,
        k = { easy: [10, 13, 0.17], hard: [4, 6, 0.4] }[lv] || [7, 10, 0.25],
        n = (B.n[me] = (B.n[me] || 0) + 1),
        sh = Math.max(0.15, 1 - k[2] * (n - 1)),
        gs = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(6.2832 * Math.random()),
        b = B.best || [B.face ? 45 : 135, 55];
      const w = G.last[me] || { ang: B.face ? 55 : 125, pow: 50 };
      B.from = w;
      B.go = {
        ang: Math.round(Math.max(0, Math.min(180, b[0] + gs() * k[0] * sh))),
        pow: Math.round(Math.max(0, Math.min(100, b[1] + gs() * k[1] * sh))),
      };
    }
    const u = Math.min(1, (Date.now() - B.t0) / B.wait),
      e = u * u * (3 - 2 * u);
    G.S.tvAim = { ang: B.from.ang + (B.go.ang - B.from.ang) * e, pow: B.from.pow + (B.go.pow - B.from.pow) * e };
    if (Date.now() - B.t0 > B.wait + 350) fire(me, B.go.ang, B.go.pow);
  }
  function tick(el, cv, now) {
    const st = L.state;
    if (!G || !st || !st.pub || st.pub.gid !== G.gid || !cv.isConnected) {
      G && (G.raf = 0);
      return;
    }
    const S = G.S,
      dt = Math.min(0.05, (now - G.last0) / 1000);
    G.last0 = now;
    X().D.step(S, dt);
    if (G.wait && !S.play) landed();
    const g = G.g;
    if (g.status === 'active' && !S.play && !G.wait) {
      // shot clock: out of time fires the last aim
      const sb = (st.seats || {})[g.turn];
      if (sb && sb.bot) botAim(g);
      const left = G.wait ? null : X().D.clockLeft(S, g);
      if (left != null && left <= 0) {
        const a = S.tvAim || G.last[g.turn] || { ang: g.turn === 'p1' ? 55 : 125, pow: 50 };
        fire(g.turn, a.ang, a.pow);
      }
    }
    if (!TP.el) {
      const F = frame(cv, S, now);
      overlay(el, st, F);
    }
    G.raf = requestAnimationFrame(t => tick(el, cv, t));
  }

  /*
   * one phone held upright: one tall battlefield instead of a small picture plus a second scene. Drag
   * on it to aim, both characters ride in their tanks, the camera moves in where the shell lands.
   * Rules untouched, only the picture. Off: window.__wkOff
   */
  const TP = { el: null, raf: 0, cam: { x: 50, y: 200, z: 1.12 }, aim: null, pv: null, im: {}, mood: {}, n: -1 };
  const tpOK = S => {
    try {
      const p = S.pub,
        o = L.seat === 'p1' ? 'p2' : 'p1';
      return (
        !window.__wkOff &&
        !!window.TV3D_CFG &&
        !!X() &&
        !/\/tv/.test(location.pathname) &&
        innerHeight > innerWidth * 1.15 &&
        !!((S.seats || {})[o] || {}).bot &&
        (p.phase === 'ready' ||
          p.phase === 'play' ||
          (p.phase === 'end' && !!TP.el && (!p.over || Date.now() - p.over.at < 1700)))
      );
    } catch (_) {
      return false;
    }
  };
  const tpRM = (() => {
    try {
      return matchMedia('(prefers-reduced-motion:reduce)').matches;
    } catch (_) {
      return false;
    }
  })();
  function tpOff() {
    if (!TP.el) return;
    document.documentElement.classList.remove('hyxon', 'tkpon');
    cancelAnimationFrame(TP.raf);
    TP.raf = 0;
    clearInterval(TP.iv);
    clearInterval(TP.rep);
    try {
      TP.el.remove();
    } catch (error) {
      report(error);
    }
    TP.el = null;
    if (G) {
      G.S.nohud = 0;
      G.S.drv = G.S.bg = null;
      G.S.tkS = 0;
    }
  }
  const TPCSS = `
html.tkpon #tvwrap,html.tkpon #gm,html.tkpon #bighint,html.tkpon #impfx{visibility:hidden!important}
#tkx{position:fixed;inset:0;z-index:45;overflow:hidden;overflow:clip;-webkit-user-select:none;user-select:none;touch-action:none;font-family:"Lavi Display",Fredoka,system-ui,sans-serif;color:#2A2D3A;background:#3A9BE6}
#tkx *{box-sizing:border-box}#tkx.night{background:#0C1440}#tkx.sunset{background:#3A2A6E}
#tkx>canvas{position:absolute;left:0;top:0;width:100%;display:block;touch-action:none}
.tkqhud{position:absolute;left:62px;right:10px;top:calc(9px + env(safe-area-inset-top,0px));z-index:4;display:flex;gap:6px}
.tkqc{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:7px;height:46px;padding:0 8px 0 5px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 2px #E3E6F0,0 3px 8px rgba(20,50,110,.2);transition:opacity .25s}.tkqc.t{box-shadow:inset 0 0 0 3px var(--pc),0 3px 10px rgba(20,50,110,.28)}
:root .tkqc .av{width:34px!important;height:34px!important;flex:none;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 0 0 2px var(--pc);border:0!important;display:grid}:root .tkqc .av>*{width:100%!important;height:100%!important;border:0!important}
.tkqc>div{flex:1;min-width:0}.tkqc b{display:block;font-weight:600;font-size:15px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tkqc p{display:flex;gap:4px;margin:3px 0 0}.tkqc p i{flex:0 1 18px;height:8px;border-radius:5px;background:var(--pc);transition:background .3s,transform .3s}.tkqc p i.x{background:#D7DAE6;transform:scaleY(.7)}
.tkqclk{flex:none;min-width:50px;height:46px;border-radius:16px;background:#2A2D3A;color:#fff;font-weight:600;font-size:23px;display:grid;place-items:center;font-variant-numeric:tabular-nums}.tkqclk.hot{background:#D81F5B}
.tkqw{position:absolute;left:50%;top:calc(63px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:4;display:flex;align-items:center;gap:8px;height:32px;padding:0 14px;border-radius:99px;background:rgba(255,255,255,.94);font-weight:600;font-size:16px;white-space:nowrap;box-shadow:0 3px 8px rgba(20,50,110,.2)}
.tkqw svg{width:calc(18px + var(--w)*3px);height:16px;overflow:visible}.tkqw.l svg{transform:scaleX(-1)}.tkqw svg path{animation:tkqwd calc(1.6s - var(--w)*.1s) ease-in-out infinite alternate}@keyframes tkqwd{from{transform:translateX(-2px)}to{transform:translateX(3px)}}
.tkqm{position:absolute;left:50%;top:calc(103px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:4;max-width:calc(100% - 24px);font-weight:600;font-size:17px;line-height:1.2;padding:6px 16px;border-radius:99px;background:#2A2D3A;color:#fff;text-align:center;white-space:nowrap;box-shadow:0 3px 8px rgba(20,50,110,.25)}.tkqm.me{background:#D93C84}.tkqm:empty{display:none}
.tkqpop{position:absolute;left:0;right:0;top:34%;z-index:5;text-align:center;pointer-events:none;font-weight:600;font-size:clamp(38px,12vw,84px);line-height:1;color:#fff;-webkit-text-stroke:9px #D93C84;paint-order:stroke fill;opacity:0}.tkqpop.b{-webkit-text-stroke-color:#2A2D3A}.tkqpop.s{font-size:clamp(27px,8vw,56px)}.tkqpop.go{animation:tppp 1.5s cubic-bezier(.2,1.6,.4,1) both}@keyframes tppp{0%{opacity:0;transform:scale(.3)}16%{opacity:1;transform:scale(1.08)}26%,78%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-26px)}}
.tkqd{position:absolute;left:0;right:0;bottom:0;height:var(--d);z-index:3;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;justify-content:flex-end;background:linear-gradient(rgba(52,31,17,0),#4A2D18 26px,#341F11)}
#tkx.night .tkqd{background:linear-gradient(rgba(22,15,12,0),#241811 26px,#140D0A)}
.tkqr{display:flex;align-items:center;gap:10px;max-width:640px;width:100%;margin:0 auto}
.tkqr button{width:54px;height:50px;flex:none;border:0;border-radius:16px;background:#fff;color:#2A2D3A;display:grid;place-items:center;box-shadow:0 4px 0 #D9C3B0;touch-action:none}.tkqr button:active{transform:translateY(3px);box-shadow:0 1px 0 #D9C3B0}.tkqr button svg{width:22px;height:22px}
.tkqr label{flex:1;min-width:0;position:relative;display:block;color:#fff;font-weight:600;font-size:17px;line-height:1;text-align:center}
.tkqr input{display:block;width:100%;height:36px;margin:2px 0 0;-webkit-appearance:none;appearance:none;background:none;touch-action:none}.tkqr input::-webkit-slider-runnable-track{height:18px;border-radius:9px;border:2px solid #fff;background:linear-gradient(90deg,#FFB3D3,#F2559A) 0/var(--v,50%) 100% no-repeat,rgba(255,255,255,.25)}.tkqr input::-webkit-slider-thumb{-webkit-appearance:none;width:36px;height:36px;margin-top:-11px;border-radius:50%;background:#fff;border:8px solid #F2559A;box-shadow:0 3px 7px rgba(0,0,0,.4)}
.tkqr input::-moz-range-track{height:14px;border-radius:9px;border:2px solid #fff;background:rgba(255,255,255,.25)}.tkqr input::-moz-range-progress{height:14px;border-radius:9px;background:#F2559A}.tkqr input::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:#fff;border:7px solid #F2559A}
.tkqf{max-width:640px;width:100%;margin:0 auto;height:clamp(54px,8.4vh,80px);flex:none;border:0;border-radius:99px;font:600 clamp(25px,4vh,38px)/1 "Lavi Display",Fredoka,sans-serif;color:#fff;background:linear-gradient(#F2559A,#D93C84);box-shadow:0 5px 0 #A82A66,0 9px 16px rgba(0,0,0,.35);touch-action:none}.tkqf:active{transform:translateY(4px);box-shadow:0 1px 0 #A82A66}
.tkqd.w .tkqr,.tkqd.w .tkqf{opacity:.45;pointer-events:none}.tkqd .tkqr,.tkqd .tkqf{transition:opacity .25s}
@media (min-width:600px){.tkqhud{left:74px}.tkqc{height:58px}.tkqc b{font-size:20px}.tkqc p i{flex-basis:30px;height:10px}:root .tkqc .av{width:44px!important;height:44px!important}.tkqclk{height:58px;font-size:29px;min-width:72px}.tkqw{top:80px;height:42px;font-size:21px}.tkqm{top:132px;font-size:23px;padding:8px 22px}.tkqr label{font-size:22px}.tkqr button{width:70px;height:62px}}
@media (max-width:350px){.tkqclk{min-width:42px;font-size:20px}.tkqc{gap:5px;padding-right:5px}:root .tkqc .av{width:28px!important;height:28px!important}.tkqc b{font-size:13px}.tkqm{font-size:15px}}
@media (prefers-reduced-motion:reduce){#tkx *{animation-duration:.01s!important;transition:none!important}.tkqpop.go{animation:tprm 1.5s both!important}@keyframes tprm{0%,80%{opacity:1}100%{opacity:0}}}`;
  const tpD = () =>
    Math.round(
      innerWidth >= 600 ? Math.min(230, innerHeight * 0.2) : Math.max(150, Math.min(196, innerHeight * 0.225)),
    );
  /* the characters: head and shoulders in the hatch, kept as small ready pictures */
  function tpFace(s) {
    const m = TP.mood[s] || 'happy',
      k = s + m;
    if (TP.im[k]) return TP.im[k].c || (TP.im[s] && TP.im[s].c);
    const o = (TP.im[k] = { c: null }),
      q = /src="([^"]+)"/.exec(L.fig(s, m) || '');
    if (!q) {
      delete TP.im[k];
      if (!TP.t9 || Date.now() - TP.t9 > 400) TP.t9 = Date.now();
      return TP.im[s] && TP.im[s].c;
    }
    const i = new Image();
    i.onload = () => {
      const w = i.naturalWidth,
        h = i.naturalHeight,
        c = document.createElement('canvas'),
        W = 150;
      c.width = W;
      c.height = Math.round(W * 1.2);
      const sw = w * 0.37;
      c.getContext('2d').drawImage(i, w * 0.49 - sw / 2, h * 0.045, sw, sw * 1.2, 0, 0, W, c.height);
      o.c = c;
      TP.im[s] = o;
    };
    i.src = q[1].replace(/&amp;/g, '&');
    return TP.im[s] && TP.im[s].c;
  }
  const tpDrv = (c, p, tm) => {
    const im = tpFace(p);
    if (!im) return;
    const w = 7.6,
      h = w * 1.2,
      b = tpRM ? 0 : Math.sin(tm / 420 + (p === 'p1' ? 0 : 2)) * 0.1;
    c.drawImage(im, -w / 2, -2.9 - h + b, w, h);
  };
  /* far hills and a line of trees, so the tall sky has a horizon */
  function tpBg(c, o) {
    const { N, SS, XL, XR, Y, M } = o,
      lo = 30,
      hi = Math.max(M.ground(M.X.p1), M.ground(M.X.p2)),
      sd = 7;
    const hill = (col, base, h, f, ph) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(XL - 1, Y(0));
      for (let x = XL - 1; x <= XR + 1; x += 1.5)
        c.lineTo(x, Y(base + h * (0.55 + 0.45 * Math.sin(x * f + ph)) + h * 0.16 * Math.sin(x * f * 3.1 + ph * 2)));
      c.lineTo(XR + 1, Y(0));
      c.fill();
    };
    hill(N ? '#1A2460' : SS ? '#A4527F' : '#9CD0EA', hi, 17, 0.062, 1.1 + sd);
    hill(N ? '#141C4C' : SS ? '#7E3F6C' : '#7DBFA8', hi - 3, 12, 0.09, 3.7);
    c.fillStyle = N ? '#0E1738' : SS ? '#5E3156' : '#5FA583';
    for (let i = 0; i < 27; i++) {
      const h1 = Math.abs(Math.sin(i * 91.7 + 4) * 437.5) % 1,
        x = XL + ((i + h1 * 0.8) * (XR - XL)) / 26,
        b = Y(hi - 4 + 5 * Math.sin(x * 0.09 + 3.7)),
        h = 5 + h1 * 4;
      c.beginPath();
      if (i % 3) {
        c.moveTo(x, b - h);
        c.lineTo(x + 2, b + 3);
        c.lineTo(x - 2, b + 3);
      } else {
        c.moveTo(x + 2.4, b - h * 0.55);
        c.arc(x, b - h * 0.55, 2.4, 0, 7);
        c.rect(x - 0.4, b - h * 0.5, 0.8, h);
      }
      c.fill();
    }
  }
  const tpSt = () => {
    const S = L.state,
      p = S && S.pub;
    if (!p) return null;
    if (G && G.gid === p.gid) return G.S;
    const g = previewG(p),
      sig = p.gid + g.map + g.tod;
    if (!TP.pv || TP.sig !== sig) {
      TP.sig = sig;
      TP.pv = { g, tv: 1 };
      X().D.init(TP.pv, g);
    }
    return TP.pv;
  };
  function tpPop(t, cls) {
    const e = TP.el && TP.el.querySelector('.tkqpop');
    if (!e) return;
    e.className = 'tkqpop ' + (cls || '');
    e.textContent = t;
    void e.offsetWidth;
    e.classList.add('go');
  }
  /* what the last shot did, in words that help the next one */
  function tpLanded(w) {
    if (!TP.el) return;
    const g = G.g,
      T = X(),
      o = w.by === 'p1' ? 'p2' : 'p1',
      M = T.tkMap(g),
      im = w.r.imps[0],
      mine = w.by === L.seat,
      n = names(L.state);
    if (w.r.dmg[o]) {
      TP.mood[w.by] = 'cheer';
      TP.mood[o] = 'pout';
      tpPop(mine ? 'Direct hit!' : 'Ouch!', mine ? '' : 'b');
      hap(mine ? [25, 30, 25] : [60, 40, 120]);
    } else if (w.r.dmg[w.by]) {
      TP.mood[w.by] = 'pout';
      tpPop('Oops!', 'b');
    } else if (mine) {
      const d = im ? (im[0] - M.X[o]) * Math.sign(M.X[o] - M.X[w.by]) : 99;
      tpPop(w.r.hitObs ? 'Blocked!' : Math.abs(d) < 11 ? 'So close!' : d > 0 ? 'Too far' : 'Too short', 'b s');
    } else tpPop('Missed you!', 's');
    TP.mt = G.g.status === 'active' ? performance.now() + 2600 : 0;
    TP.lt = performance.now();
  }
  function tpLoop(now) {
    const el = TP.el;
    if (!el) {
      TP.raf = 0;
      return;
    }
    TP.raf = requestAnimationFrame(tpLoop);
    const S = tpSt();
    if (!S) return;
    const cv = TP.cv,
      w = innerWidth,
      h = innerHeight - tpD() + Math.round(w * 0.336 - 44),
      D = Math.min(2, devicePixelRatio || 1),
      k = w / 100,
      dt = Math.min(0.05, (now - (TP.last || now)) / 1000);
    TP.last = now;
    if (cv.width !== Math.round(w * D) || cv.height !== Math.round(h * D)) {
      cv.width = Math.round(w * D);
      cv.height = Math.round(h * D);
      cv.style.height = h + 'px';
    }
    if (S !== G?.S) X().D.step(S, dt);
    if (TP.mt && now > TP.mt) {
      TP.mt = 0;
      TP.mood = {};
    }
    const H = h / k,
      T = X(),
      g = S.g,
      M = T.tkMap(g),
      P = S.play;
    S.H = H;
    S.ext = 3;
    S.nohud = 1;
    S.tkS = 1.75;
    S.drv = tpDrv;
    S.bg = tpBg;
    S.sky = Math.max(12, (w >= 600 ? 190 : 150) / k - 22 + 6);
    if (!S.skd) {
      S.skd = 1;
      (S.birds || []).forEach(b => (b.y += S.sky));
      S.clouds = [
        [8, 0, 1],
        [62, 14, 1.3],
        [30, 32, 0.9],
        [92, 44, 1.1],
      ].map(q => ({ x: q[0], y: S.sky + 22 + q[1] * Math.min(1, (H - 90) / 70), s: q[2] }));
    }
    /* camera: moves in where the shell comes down */
    const C = TP.cam;
    let tx = 50,
      ty = H / 2,
      tz = 1.12,
      tz0 = tz;
    ty = H;
    if (!tpRM && P && P.imps[0]) {
      const e = (now - P.t0) / 1000,
        dur = P.shots[0].length * T.TK.DT * 2,
        im = P.imps[0];
      if (e > dur - 0.4 && im[0] > -4 && im[0] < 104) {
        tz = 1.6;
        tx = im[0];
        ty = H - im[1] - 6;
      }
    } else if (!tpRM && g.status === 'done' && g.winner !== 'tie') {
      const q = M.X[g.winner];
      tz = 1.5;
      tx = q;
      ty = H - M.ground(q) - 8;
    }
    const f = 1 - Math.exp(-dt * (tz > tz0 ? 7 : 4));
    C.z += (tz - C.z) * f;
    C.x += (tx - C.x) * f;
    C.y += (ty - C.y) * f;
    const z = C.z,
      cx = Math.max(50 / z, Math.min(100 - 50 / z, C.x)),
      cy = Math.max(H / 2 / z, Math.min(H - H / 2 / z, C.y));
    const c = cv.getContext('2d'),
      q = k * D * z;
    c.setTransform(q, 0, 0, q, (50 - cx * z) * k * D, (H / 2 - cy * z) * k * D);
    TP.map = { k, H, z, cx, cy };
    T.D.draw(c, S, now);
    /* where the barrel points, and how hard */
    if (g.status === 'active' && !P && S.tvAim && S === G?.S) {
      const s = g.turn,
        a = (S.tvAim.ang * Math.PI) / 180,
        x = M.X[s],
        y = H - M.ground(x) - 4.6,
        n = Math.round(4 + (S.tvAim.pow / 100) * 11),
        me = s === L.seat;
      c.fillStyle = '#fff';
      for (let i = 0; i < n; i++) {
        const d = 10 + i * 3.3,
          r = 0.95 - i * 0.04;
        c.globalAlpha = (me ? 1 : 0.55) * (1 - (i / n) * 0.5);
        c.beginPath();
        c.arc(x + Math.cos(a) * d, y - Math.sin(a) * d, r, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      if (me) {
        const d = 10 + n * 3.3 + 1.6,
          ax = x + Math.cos(a) * d,
          ay = y - Math.sin(a) * d,
          al = S.tvAim.ang > 90 ? 180 - S.tvAim.ang : S.tvAim.ang,
          r = (w >= 600 ? 24 : 15) / k;
        c.fillStyle = COL[s][0];
        c.strokeStyle = '#fff';
        c.lineWidth = 3 / k;
        c.beginPath();
        c.arc(ax, ay, r * 1.25, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = '#fff';
        c.font = `600 ${r * 1.07}px Fredoka,system-ui`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(Math.round(al) + '°', ax + 0.4, ay + 0.2);
      }
    }
  }
  const tpPips = (S, s) => {
    const h = G ? X().tkHp(G.S.play && !G.S.play.boom ? G.S.play.pre : G.g, s) : 3;
    return [0, 1, 2].map(i => `<i${i < h ? '' : ' class="x"'}></i>`).join('');
  };
  function tpHud(S) {
    const el = TP.el,
      p = S.pub,
      me = L.seat,
      o = me === 'p1' ? 'p2' : 'p1',
      n = names(S),
      T = X(),
      live = G && G.gid === p.gid,
      g = live ? G.g : null,
      fly = live && (G.S.play || G.wait),
      my = !!g && g.status === 'active' && g.turn === me && !fly,
      tn = g ? g.turn : p.first;
    const set = (q, h) => {
      const e = el.querySelector(q);
      if (e.__q !== h) {
        e.__q = h;
        e.innerHTML = h;
      }
      return e;
    };
    const left = g && !fly && g.status === 'active' ? Math.max(0, Math.ceil(T.D.clockLeft(G.S, g))) : null,
      left1 = left == null ? '' : left;
    for (const [q, s] of [
      ['.tkqc.a', me],
      ['.tkqc.b', o],
    ]) {
      const e = el.querySelector(q);
      e.classList.toggle('t', tn === s);
      if (!e.__a) {
        e.__a = 1;
        e.style.setProperty('--pc', COL[s][0]);
        e.innerHTML = `${L.av(s)}<div><b>${esc(n[s])}</b><p></p></div>`;
      }
      const h = tpPips(S, s),
        b = e.querySelector('p');
      if (b.__q !== h) {
        b.__q = h;
        b.innerHTML = h;
      }
    }
    const ck = set('.tkqclk', String(left1));
    ck.style.visibility = left == null ? 'hidden' : '';
    ck.classList.toggle('hot', left != null && left <= 5);
    if (my && left <= 5 && TP.tk !== left) {
      TP.tk = left;
      hap(8);
    }
    const pre = live && G.S.play ? G.S.play.pre : g,
      w = pre ? T.tkWind(pre) : 0,
      wv = Math.abs(w),
      we = el.querySelector('.tkqw');
    we.style.setProperty('--w', wv);
    we.classList.toggle('l', w < 0);
    we.style.display = pre ? '' : 'none';
    set(
      '.tkqw',
      w
        ? `Wind ${wv}<svg viewBox="0 0 ${18 + wv * 3} 16"><path d="M2 8H${14 + wv * 3}M${9 + wv * 3} 2.5L${15.5 + wv * 3} 8L${9 + wv * 3} 13.5" stroke="#2B74C4" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`
        : 'No wind',
    );
    const msg = !g
      ? p.first === me
        ? 'You shoot first'
        : `${esc(n[p.first])} shoots first`
      : g.status !== 'active'
        ? ''
        : fly
          ? ''
          : my
            ? TP.used
              ? 'Your shot'
              : 'Your shot. Drag to aim'
            : `${esc(n[g.turn])} is aiming`;
    const m = set('.tkqm', msg);
    m.classList.toggle('me', my);
    el.querySelector('.tkqd').classList.toggle('w', !my);
    el.classList.toggle('night', (g || tpSt().g).tod === 'night');
    el.classList.toggle('sunset', (g || tpSt().g).tod === 'sunset');
    if (my && TP.n !== g.n) {
      TP.n = g.n;
      TP.fired = 0;
      TP.lk = 0;
      if (!TP.aim) {
        let A = null;
        try {
          A = JSON.parse(localStorage.getItem('tk-aim-' + me) || 'null');
        } catch (error) {
          report(error);
        }
        TP.aim = { ang: A && A.ang >= 0 ? A.ang : me === 'p1' ? 55 : 125, pow: A && A.pow >= 0 ? A.pow : 50 };
      }
      G.S.tvAim = { ...TP.aim };
      tpPow();
      hap(12);
    }
  }
  const tpPow = () => {
    const r = TP.el.querySelector('.tkqr input'),
      v = TP.aim ? TP.aim.pow : 50;
    r.value = v;
    r.style.setProperty('--v', v + '%');
    TP.el.querySelector('.tkqr label span').textContent = 'Power ' + v;
  };
  const tpMy = () =>
    !!(G && G.g.status === 'active' && G.g.turn === L.seat && !G.S.play && !G.wait && TP.aim && !TP.fired);
  function tpSend(force) {
    if (!tpMy()) return;
    G.S.tvAim = { ...TP.aim };
    const t = performance.now();
    if (!force && t - (TP.sa || 0) < 120) {
      if (!TP.pd)
        TP.pd = setTimeout(() => {
          TP.pd = 0;
          if (TP.el) tpSend(1);
        }, 130);
      return;
    }
    TP.sa = t;
    L.g('aim', { ang: TP.aim.ang, pow: TP.aim.pow });
    try {
      localStorage.setItem('tk-aim-' + L.seat, JSON.stringify(TP.aim));
    } catch (error) {
      report(error);
    }
  }
  function tpOn() {
    if (TP.el && TP.el.isConnected) return;
    tpOff();
    if (!document.getElementById('tp-css')) {
      const st = document.createElement('style');
      st.id = 'tp-css';
      st.textContent = TPCSS;
      document.head.appendChild(st);
    }
    const d = document.createElement('div');
    d.id = 'tkx';
    d.style.setProperty('--d', tpD() + 'px');
    d.innerHTML = `<canvas></canvas><div class="tkqhud"><div class="tkqc a"></div><div class="tkqclk"></div><div class="tkqc b"></div></div><div class="tkqw"></div><div class="tkqm"></div><div class="tkqpop"></div><div class="tkqd w"><div class="tkqr"><button class="mi" aria-label="Less power"><svg viewBox="0 0 22 22"><path d="M3 11H19" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg></button><label><span>Power 50</span><input type="range" min="0" max="100" step="1" aria-label="Power"></label><button class="pl" aria-label="More power"><svg viewBox="0 0 22 22"><path d="M3 11H19M11 3V19" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg></button></div><button class="tkqf">Fire!</button></div>`;
    document.body.appendChild(d);
    TP.el = d;
    TP.cv = d.querySelector('canvas');
    TP.n = -1;
    TP.mood = {};
    TP.im = {};
    TP.aim = null;
    TP.fired = 0;
    TP.last = 0;
    TP.cam = { x: 50, y: 200, z: 1.12 };
    try {
      TP.used = localStorage.getItem('gn-tanks-aimed') === '1';
    } catch (error) {
      report(error);
    }
    d.addEventListener('scroll', () => {
      if (d.scrollTop || d.scrollLeft) d.scrollTop = d.scrollLeft = 0;
    });
    document.documentElement.classList.add('hyxon', 'tkpon');
    let id = null;
    const at = e => {
      if (!tpMy()) return;
      const q = TP.map,
        M = X().tkMap(G.g),
        x = M.X[L.seat],
        sx = ((x - q.cx) * q.z + 50) * q.k,
        sy = ((q.H - M.ground(x) - 4.6 - q.cy) * q.z + q.H / 2) * q.k,
        dx = e.clientX - sx,
        dy = Math.max(0, sy - e.clientY);
      if (Math.hypot(dx, dy) < 14) return;
      const a = Math.round(Math.max(0, Math.min(180, (Math.atan2(dy, dx) * 180) / Math.PI)));
      if (a !== TP.aim.ang) {
        if (Math.floor(a / 5) !== Math.floor(TP.aim.ang / 5)) hap(4);
        TP.aim.ang = a;
        TP.used = true;
        tpSend();
      }
    };
    const cv = TP.cv;
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      id = e.pointerId;
      try {
        cv.setPointerCapture(id);
      } catch (error) {
        report(error);
      }
      at(e);
    });
    cv.addEventListener('pointermove', e => {
      if (e.pointerId === id) at(e);
    });
    const up = e => {
      if (e.pointerId === id) {
        id = null;
        tpSend(1);
      }
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    const r = d.querySelector('.tkqr input');
    r.addEventListener('input', () => {
      if (!TP.aim) return;
      TP.aim.pow = +r.value;
      tpPow();
      tpSend();
    });
    for (const [q, s] of [
      ['.mi', -1],
      ['.pl', 1],
    ]) {
      const b = d.querySelector(q),
        stp = () => {
          if (!tpMy()) return;
          const v = Math.max(0, Math.min(100, TP.aim.pow + s));
          if (v !== TP.aim.pow) {
            TP.aim.pow = v;
            tpPow();
            tpSend();
            hap(6);
          }
        },
        stop = () => {
          clearTimeout(TP.rt);
          clearInterval(TP.rep);
        };
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        stop();
        stp();
        TP.rt = setTimeout(() => {
          TP.rep = setInterval(stp, 70);
        }, 380);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, stop));
    }
    d.querySelector('.tkqf').addEventListener('click', e => {
      e.stopPropagation();
      if (!tpMy()) return;
      tpSend(1);
      TP.fired = 1;
      hap([30, 40, 60]);
      try {
        localStorage.setItem('gn-tanks-aimed', '1');
        L.sfx('tick');
      } catch (error) {
        report(error);
      }
      TP.used = true;
      TP.mood = {};
      L.g('fire', { ang: TP.aim.ang, pow: TP.aim.pow });
    });
    TP.iv = setInterval(() => {
      try {
        const S = L.state;
        if (!TP.el) return;
        if (!S || S.key !== 'tanks' || !tpOK(S)) tpOff();
        else {
          d.style.setProperty('--d', tpD() + 'px');
          tpHud(S);
        }
      } catch (e) {
        console.error('tkx', e);
        window.__wkOff = 1;
        tpOff();
      }
    }, 120);
    TP.raf = requestAnimationFrame(tpLoop);
  }
  L.game('tanks', {
    title: 'Tanks',
    hideHost: false,
    tv(el, S) {
      const p = S.pub,
        n = names(S);
      if (p.phase === 'setup' || p.phase === 'ready' || !X()) {
        G = null;
        const MN = X() ? X().TK_MAPN : {};
        const mapT = p.phase === 'ready' ? MN[p.mapR] : p.map === 'random' ? 'Random map' : MN[p.map];
        paint(
          el,
          `<div class="tsetup"><canvas class="tkprev"></canvas><h1 class="h1">Tanks</h1><p class="sub">${esc(n.p1)} vs ${esc(n.p2)}. Aim with your phone, mind the wind. 3 hits wins.</p><p class="pill y" style="margin-top:1.4rem">${p.phase === 'ready' ? `${esc(mapT)} · ${esc(n[p.first])} shoots first · <span data-dl="${p.rdl}"></span>` : `${esc(mapT || '')} · pick a map on your phone, then Start`}</p></div>`,
        );
        preview(el.querySelector('.tkprev'), p);
        return;
      }
      if (!el.querySelector('.tktv')) {
        el.innerHTML = `<div class="tktv"><canvas></canvas><b class="tknm a"></b><b class="tknm b"></b><div class="tkturn"></div><div class="tkmapn"></div></div>`;
        el.__h = null;
      }
      const cv = el.querySelector('.tktv canvas');
      if (!G || G.gid !== p.gid) {
        newGame(S);
        G.raf = requestAnimationFrame(t => tick(el, cv, t));
      } else if (!G.raf) G.raf = requestAnimationFrame(t => tick(el, cv, t));
    },
    tvMsg(m) {
      if (m.t !== 'tkin' || !G) return;
      const g = G.g;
      if (!g || g.status !== 'active' || m.s !== g.turn || G.S.play || G.wait) return;
      const ang = Math.max(0, Math.min(180, +m.ang || 0)),
        pow = Math.max(0, Math.min(100, +m.pow || 0));
      if (m.a === 'aim') G.S.tvAim = { ang, pow };
      if (m.a === 'fire') fire(m.s, ang, pow);
    },
    ph(el, S) {
      if (tpOK(S)) {
        tpOn();
        tpHud(S);
        return;
      }
      tpOff();
      const p = S.pub,
        me = L.seat,
        o = me === 'p1' ? 'p2' : 'p1',
        n = names(S),
        T = X();
      if (p.over) {
        el.dataset.tkm = '';
        return paint(
          el,
          `<div class="waitbox"><b>${p.over.winner === me ? 'Boom. You won!' : p.over.winner === 'tie' ? 'A tie!' : 'Good game.'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      }
      if (p.phase === 'setup') {
        el.dataset.tkm = '';
        const MN = T ? T.TK_MAPN : {};
        const b = (a, v, cur, lab) =>
          `<button class="btn ${cur === v ? '' : 'ghost'}" data-a="${a}" data-v="${v}">${lab}</button>`;
        return paint(
          el,
          `<h1 class="h">Tanks</h1><p class="hs">The battlefield is on the TV. Your phone is the cannon.</p>
          <p class="hs">Map</p><div class="tkpick">${b('tk-map', 'random', p.map, 'Random')}${['tower', 'wall', 'twin', 'mill', 'valley'].map(m => b('tk-map', m, p.map, esc(MN[m] || m))).join('')}</div>
          <p class="hs">Time of day</p><div class="tkpick k4">${[
            ['random', '🎲'],
            ['day', '☀️'],
            ['sunset', '🌅'],
            ['night', '🌙'],
          ]
            .map(([v, i]) => b('tk-tod', v, p.tod, '<i class="wxi ' + v + '"></i>' + v[0].toUpperCase() + v.slice(1)))
            .join('')}</div>
          <p class="hs">Who shoots first?</p><div class="tkpick">${['p1', 'p2'].map(s => b('tk-first', s, p.first, esc(n[s]))).join('')}</div>
          <button class="btn pink" data-a="tk-go" style="margin-top:auto">Start</button>`,
        );
      }
      if (p.phase === 'ready' || !p.g) {
        el.dataset.tkm = '';
        return paint(
          el,
          `<div class="waitbox"><b>Look at the TV</b><span>${esc(n[p.first])} shoots first.</span></div>`,
        );
      }
      const g = p.g,
        mine = g.status === 'active' && g.turn === me && !p.fly;
      const pips = s => '●'.repeat(T.tkHp(g, s)) + '○'.repeat(3 - T.tkHp(g, s));
      const sh = g.shot,
        res =
          sh && !p.fly
            ? sh.by === me
              ? sh.dmg && sh.dmg[o]
                ? 'Your shot hit!'
                : 'Your last shot missed.' /* res */
              : sh.dmg && sh.dmg[me]
                ? `${n[o]} hit you!`
                : `${n[o]} missed.`
            : '';
      if (sh && !p.fly && el.__k !== sh.k) {
        el.__k = sh.k;
        if (sh.by !== me && sh.dmg && sh.dmg[me]) hap([60, 40, 120]);
        else if (sh.by === me && sh.dmg && sh.dmg[o]) hap([25, 30, 25]);
      }
      const hpRow = `<div class="tkhps"><span style="color:${COL[me][0]}">${esc(n[me])} ${pips(me)}</span><span style="color:${COL[o][0]}">${esc(n[o])} ${pips(o)}</span></div>`;
      if (!mine) {
        el.dataset.tkm = 'wait';
        const head =
          g.status !== 'active'
            ? g.winner === me
              ? 'You won!'
              : g.winner === 'tie'
                ? 'A tie!'
                : `${n[g.winner]} wins`
            : p.fly
              ? sh && sh.by === me
                ? 'Shot away!'
                : 'Incoming!'
              : `${n[g.turn]} is aiming`;
        return paint(
          el,
          `<div class="waitbox tkwait">${L.fig(g.status !== 'active' ? me : p.fly && sh ? sh.by : g.turn, g.status !== 'active' ? (g.winner === me ? 'cheer' : 'happy') : 'happy')}${'' /* dot */}<b>${esc(head)}</b>${res && !p.fly ? `<em class="tkres">${esc(res)}</em>` : ''}<span>Watch the TV.</span>${hpRow}</div>`,
        );
      }
      if (el.dataset.tkm !== 'aim' || !el.querySelector('.tkc')) {
        el.dataset.tkm = 'aim';
        el.__h = null;
        el.innerHTML = `<div class="tkc" style="--tkc:${COL[me][0]};--tkd:${COL[me][1]}"><div class="tkhead"><b>Your shot</b><span class="tkwind"></span><span class="tkclk" data-dl="${p.dl}" data-tick="1"></span></div>
          <div class="tkinfo"><span class="tkhpa"></span><em class="tkres"></em><span class="tkhpb"></span></div>
          <div class="tkdial"><canvas></canvas></div><div class="tkpw"></div>
          <div class="tkpow"><button class="tkm" aria-label="less power">−</button><input type="range" min="0" max="100" step="1" aria-label="power"><button class="tkp" aria-label="more power">+</button></div>
          <button class="tkfire">FIRE!</button></div>`;
        bind(el, me, p.todR);
      }
      const ck = el.querySelector('.tkclk');
      if (ck && ck.dataset.dl !== String(p.dl)) ck.dataset.dl = p.dl;
      const w = T.tkWind(g),
        ws = el.querySelector('.tkwind'),
        wt = w ? `Wind ${w < 0 ? '←' : ''} ${Math.abs(w)} ${w > 0 ? '→' : ''}` : 'no wind';
      if (ws.textContent !== wt) ws.textContent = wt;
      el.querySelector('.tkhpa').textContent = `${n[me]} ${pips(me)}`;
      el.querySelector('.tkhpb').textContent = `${n[o]} ${pips(o)}`;
      const rr = el.querySelector('.tkinfo .tkres');
      if (rr.textContent !== res) rr.textContent = res;
      el.querySelector('.tkhpa').style.color = COL[me][0];
      el.querySelector('.tkhpb').style.color = COL[o][0];
      const fb = el.querySelector('.tkfire');
      fb.disabled = false;
    },
    act(a, b) {
      if (a === 'tk-map') L.g('map', { v: b.dataset.v });
      if (a === 'tk-tod') L.g('tod', { v: b.dataset.v });
      if (a === 'tk-first') L.g('first', { v: b.dataset.v });
      if (a === 'tk-go') L.g('go');
    },
  });
  const hap = ms => {
    try {
      navigator.vibrate && navigator.vibrate(ms);
    } catch (error) {
      report(error);
    }
  };
  /* the phone cannon: drag the dial to aim (points the same way as on the TV), power slider with − / +, FIRE! */
  function bind(el, me, tod) {
    const K = 'tk-aim-' + me;
    let A = null;
    try {
      A = JSON.parse(localStorage.getItem(K) || 'null');
    } catch (error) {
      report(error);
    }
    const aim = { ang: A && A.ang >= 0 ? A.ang : me === 'p1' ? 55 : 125, pow: A && A.pow >= 0 ? A.pow : 50 };
    const dial = el.querySelector('.tkdial'),
      cv = dial.querySelector('canvas'),
      rng = el.querySelector('input[type=range]'),
      pw = el.querySelector('.tkpw'),
      fb = el.querySelector('.tkfire');
    let sentAt = 0,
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
      L.g('aim', { ang: aim.ang, pow: aim.pow });
      try {
        localStorage.setItem(K, JSON.stringify(aim));
      } catch (error) {
        report(error);
      }
    };
    const draw = () => {
      const r = dial.getBoundingClientRect(),
        dpr = devicePixelRatio || 1;
      if (!r.width) return;
      if (cv.width !== Math.round(r.width * dpr)) {
        cv.width = Math.round(r.width * dpr);
        cv.height = Math.round(r.height * dpr);
      }
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, r.width, r.height);
      const cx = r.width / 2,
        cy = r.height * 0.85,
        R = Math.min(r.width * 0.44, r.height * 0.75),
        a = (aim.ang * Math.PI) / 180;
      /* the pad shows the match's own sky, hills and tank */
      const W = r.width,
        H = r.height,
        gy = cy + 14,
        nt = tod === 'night',
        ss = tod === 'sunset',
        TAU = Math.PI * 2;
      const sky = c.createLinearGradient(0, 0, 0, gy);
      (nt
        ? ['#0C1440', '#27367E', '#5B62B0']
        : ss
          ? ['#5B3F97', '#E8698F', '#FFC58A']
          : ['#3D9BE8', '#8CCBF5', '#DDF2FD']
      ).forEach((k, n) => sky.addColorStop(n / 2, k));
      c.fillStyle = sky;
      c.fillRect(0, 0, W, H);
      if (nt) {
        c.fillStyle = '#fff';
        for (let n = 0; n < 34; n++) {
          const h1 = Math.sin(n * 127.1 + 3) * 43758.5,
            h2 = Math.sin(n * 311.7 + 5) * 24634.6,
            x = (h1 - Math.floor(h1)) * W,
            y = (h2 - Math.floor(h2)) * gy * 0.74;
          c.globalAlpha = 0.35 + (n % 4) * 0.18;
          c.beginPath();
          c.arc(x, y, n % 5 ? 0.9 : 1.6, 0, TAU);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      {
        const mx = me === 'p1' ? W * 0.16 : W * 0.84,
          my = H * 0.16,
          g0 = c.createRadialGradient(mx, my, 4, mx, my, 62);
        g0.addColorStop(0, nt ? 'rgba(255,246,214,.55)' : 'rgba(255,240,170,.75)');
        g0.addColorStop(1, 'rgba(255,240,190,0)');
        c.fillStyle = g0;
        c.fillRect(mx - 62, my - 62, 124, 124);
        c.fillStyle = nt ? '#FFF4D2' : ss ? '#FFE08A' : '#FFE46B';
        c.beginPath();
        c.arc(mx, my, 17, 0, TAU);
        c.fill();
        if (nt) {
          c.fillStyle = '#E9D9A9';
          for (const q of [
            [-5, -4, 3.4],
            [5, 4, 2.6],
            [3, -7, 1.8],
          ]) {
            c.beginPath();
            c.arc(mx + q[0], my + q[1], q[2], 0, TAU);
            c.fill();
          }
        }
      }
      if (!nt) {
        c.fillStyle = ss ? 'rgba(255,226,214,.55)' : 'rgba(255,255,255,.85)';
        for (const q of [
          [0.62, 0.13, 1],
          [0.36, 0.3, 0.7],
          [0.86, 0.36, 0.8],
        ]) {
          const x = W * (me === 'p1' ? q[0] : 1 - q[0]),
            y = H * q[1],
            k = q[2] * 13;
          for (const b of [
            [-1.5, 0.25, 0.75],
            [-0.5, -0.2, 1.05],
            [0.7, 0, 0.9],
            [1.6, 0.35, 0.6],
          ]) {
            c.beginPath();
            c.arc(x + b[0] * k, y + b[1] * k, b[2] * k, 0, TAU);
            c.fill();
          }
        }
      }
      const hill = (col, h, f, o) => {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(0, gy);
        for (let x = 0; x <= W; x += 6) c.lineTo(x, gy - h * (0.62 + 0.38 * Math.sin(x * f + o)));
        c.lineTo(W, gy);
        c.fill();
      };
      hill(nt ? '#2B3A78' : ss ? '#B4588F' : '#8FC7A6', H * 0.17, 0.017, 1);
      hill(nt ? '#1F3560' : ss ? '#8A4278' : '#62AE74', H * 0.09, 0.024, 3.4);
      {
        const g1 = c.createLinearGradient(0, gy, 0, H);
        g1.addColorStop(0, nt ? '#5A4028' : '#8A5A32');
        g1.addColorStop(1, nt ? '#2C1D12' : '#5C381D');
        c.fillStyle = g1;
        c.fillRect(0, gy, W, H - gy);
        c.fillStyle = 'rgba(0,0,0,.16)';
        for (let n = 0; n < 16; n++) {
          c.beginPath();
          c.ellipse(
            (n * 61.3 + 14) % W,
            gy + 16 + ((n * 13.7) % Math.max(8, H - gy - 18)),
            4 + (n % 3),
            2.4,
            0,
            0,
            TAU,
          );
          c.fill();
        }
        c.fillStyle = nt ? '#2F7A45' : '#58B948';
        c.beginPath();
        c.moveTo(0, gy - 4);
        c.lineTo(W, gy - 4);
        for (let x = W; x >= -8; x -= 12) c.quadraticCurveTo(x - 6 + 6, gy + 12, x - 12, gy + 5);
        c.closePath();
        c.fill();
        c.fillStyle = nt ? '#46A05E' : '#8BDB6C';
        c.fillRect(0, gy - 5, W, 3.5);
      }
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.lineWidth = 2;
      c.lineCap = 'round';
      for (let d = 0; d <= 180; d += 5) {
        const q = (d * Math.PI) / 180,
          k = d % 45 === 0 ? 0.9 : d % 15 === 0 ? 0.94 : 0.975;
        c.globalAlpha = d % 15 ? 0.5 : 1;
        c.beginPath();
        c.moveTo(cx + Math.cos(q) * R * k, cy - Math.sin(q) * R * k);
        c.lineTo(cx + Math.cos(q) * R, cy - Math.sin(q) * R);
        c.stroke();
      }
      c.globalAlpha = 1;
      {
        const n = Math.round(3 + (aim.pow / 100) * 9),
          r0 = 52,
          step = (R - 18 - r0) / 12;
        c.fillStyle = '#fff';
        c.shadowColor = 'rgba(0,0,0,.35)';
        c.shadowBlur = 4;
        for (let q = 0; q < n; q++) {
          const d = r0 + q * step;
          c.globalAlpha = 1 - (q / n) * 0.45;
          c.beginPath();
          c.arc(cx + Math.cos(a) * d, cy - 14 - Math.sin(a) * d, 4.6 - q * 0.2, 0, TAU);
          c.fill();
        }
        c.globalAlpha = 1;
        const ex = cx + Math.cos(a) * R,
          ey = cy - Math.sin(a) * R;
        c.beginPath();
        c.arc(ex, ey, 14, 0, TAU);
        c.fill();
        c.shadowBlur = 0;
        c.fillStyle = COL[me][0];
        c.beginPath();
        c.arc(ex, ey, 9, 0, TAU);
        c.fill();
      }
      {
        const A0 = COL[me][0],
          A1 = COL[me][1],
          bx = cx,
          by = cy - 14,
          rr = (x, y, w, h, q) => {
            c.beginPath();
            c.roundRect ? c.roundRect(x, y, w, h, q) : c.rect(x, y, w, h);
          };
        c.fillStyle = 'rgba(0,0,0,.25)';
        c.beginPath();
        c.ellipse(cx, gy - 1, 46, 5, 0, 0, TAU);
        c.fill();
        c.save();
        c.translate(bx, by);
        c.rotate(-a);
        c.fillStyle = '#1E1E24';
        rr(4, -7.5, 42, 15, 5);
        c.fill();
        const gb = c.createLinearGradient(0, -6, 0, 6);
        gb.addColorStop(0, A0);
        gb.addColorStop(1, A1);
        c.fillStyle = gb;
        rr(4, -5.5, 36, 11, 4);
        c.fill();
        c.fillStyle = '#1E1E24';
        rr(37, -8.5, 9, 17, 3.5);
        c.fill();
        c.restore();
        c.fillStyle = '#1E1E24';
        c.beginPath();
        c.arc(bx, by + 2, 21, Math.PI, 0);
        c.fill();
        const gd = c.createRadialGradient(bx - 7, by - 9, 2, bx, by, 21);
        gd.addColorStop(0, '#fff');
        gd.addColorStop(0.28, A0);
        gd.addColorStop(1, A1);
        c.fillStyle = gd;
        c.beginPath();
        c.arc(bx, by + 2, 18.4, Math.PI, 0);
        c.fill();
        c.fillStyle = '#1E1E24';
        rr(cx - 38, by, 76, 13, 6);
        c.fill();
        const gh = c.createLinearGradient(0, by, 0, by + 12);
        gh.addColorStop(0, A0);
        gh.addColorStop(1, A1);
        c.fillStyle = gh;
        rr(cx - 35.6, by + 2.2, 71.2, 9, 4.4);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.5)';
        rr(cx - 30, by + 3.6, 34, 2.4, 1.2);
        c.fill();
        c.fillStyle = '#26262E';
        rr(cx - 43, by + 11, 86, 17, 8.5);
        c.fill();
        for (let q = -2; q <= 2; q++) {
          c.fillStyle = '#8B8D9A';
          c.beginPath();
          c.arc(cx + q * 16, by + 19.5, 5.6, 0, TAU);
          c.fill();
          c.fillStyle = '#3A3B46';
          c.beginPath();
          c.arc(cx + q * 16, by + 19.5, 2.3, 0, TAU);
          c.fill();
        }
      }
      const al = aim.ang > 90 ? 180 - aim.ang : aim.ang;
      c.fillStyle = '#fff';
      c.font = '900 26px system-ui';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.shadowColor = 'rgba(0,0,0,.4)';
      c.shadowBlur = 6;
      const sd = aim.ang <= 90 ? 1 : -1;
      c.fillText(
        Math.round(al) + '°',
        cx + Math.cos(a) * R * 0.6 + sd * Math.sin(a) * 34,
        cy - Math.sin(a) * R * 0.6 + sd * Math.cos(a) * 34,
      );
      c.shadowBlur = 0;
    };
    const showPow = () => {
      rng.value = aim.pow;
      rng.style.setProperty('--v', aim.pow + '%');
      pw.textContent = 'Power ' + aim.pow;
      draw();
    };
    let id = null;
    const at = e => {
      const r = dial.getBoundingClientRect(),
        cx = r.width / 2,
        cy = r.height * 0.85,
        dx = e.clientX - r.left - cx;
      let dy = cy - (e.clientY - r.top);
      if (dy < 0) dy = 0;
      if (Math.hypot(dx, dy) < 8) return;
      const d = Math.round(Math.max(0, Math.min(180, (Math.atan2(dy, dx) * 180) / Math.PI)));
      if (d !== aim.ang) {
        aim.ang = d;
        if (d % 5 === 0) hap(4);
        draw();
        send();
      }
    };
    dial.addEventListener('pointerdown', e => {
      e.preventDefault();
      id = e.pointerId;
      try {
        dial.setPointerCapture(id);
      } catch (error) {
        report(error);
      }
      at(e);
    });
    dial.addEventListener('pointermove', e => {
      if (e.pointerId === id) at(e);
    });
    const up = e => {
      if (e.pointerId === id) id = null;
    };
    dial.addEventListener('pointerup', up);
    dial.addEventListener('pointercancel', up);
    rng.addEventListener('input', () => {
      aim.pow = +rng.value;
      showPow();
      send();
    });
    [
      ['.tkm', -1],
      ['.tkp', 1],
    ].forEach(([s, d]) => {
      const b = el.querySelector(s);
      let t = null,
        iv = null;
      const step = () => {
        const v = Math.max(0, Math.min(100, aim.pow + d));
        if (v !== aim.pow) {
          aim.pow = v;
          showPow();
          send();
          hap(6);
        }
      };
      const stop = () => {
        clearTimeout(t);
        clearInterval(iv);
        t = iv = null;
      };
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        step();
        stop();
        t = setTimeout(() => {
          iv = setInterval(step, 70);
        }, 380);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, stop));
    });
    fb.addEventListener('pointerdown', e => {
      e.preventDefault();
      fb.classList.add('dn');
    });
    ['pointercancel', 'pointerleave'].forEach(k => fb.addEventListener(k, () => fb.classList.remove('dn')));
    fb.addEventListener('pointerup', e => {
      e.preventDefault();
      if (!fb.classList.contains('dn')) return;
      fb.classList.remove('dn');
      if (fb.disabled) return;
      fb.disabled = true;
      hap([30, 40, 60]);
      try {
        L.sfx('tick');
      } catch (error) {
        report(error);
      }
      try {
        localStorage.setItem(K, JSON.stringify(aim));
      } catch (error) {
        report(error);
      }
      L.g('fire', { ang: aim.ang, pow: aim.pow });
    });
    showPow();
    requestAnimationFrame(draw);
    setTimeout(draw, 120);
    send();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(dial);
  }
})();
