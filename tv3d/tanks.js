/* Tanks on the TV. The TV runs the battlefield with the same engine as the phone app (tkengine.js, generated);
   phones are the cannons: aim dial, power slider with − / +, FIRE!. 3 hits wins, 20 second shot clock, wind. */
(function () {
  const { esc, paint } = L;
  const X = () => window.TKX, VH = 96; // the TV shows 96 game units of height; extra width becomes more sky and ground
  const kSeat = () => /krystal/i.test((L.names && L.names.p1) || '') ? 'p1' : 'p2', PINK = ['#FF4F9A', '#B0235F'], BLUE = ['#2B74C4', '#18477F'];
  const COL = { get p1() { return kSeat() === 'p1' ? PINK : BLUE }, get p2() { return kSeat() === 'p2' ? PINK : BLUE } }; // Krystal is always pink
  const names = S => (S && S.names) || L.names || { p1: 'P1', p2: 'P2' };
  const sNow = () => Date.now() + (L.off || 0);
  let G = null;
  window.__tkG = () => G;
  try { const st = document.createElement('style'); st.textContent = `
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
`; document.head.appendChild(st) } catch (_) { }

  /* draw one frame of the battlefield into a canvas, filling its whole width */
  function frame(cv, S, now) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (!r.width || !r.height) return null;
    if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr) }
    const k = r.height / VH; S.H = VH; S.ext = Math.max(0, (r.width / k - 100) / 2);
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(k * dpr, 0, 0, k * dpr, S.ext * k * dpr, 0);
    X().D.draw(c, S, now); return { k, ext: S.ext, w: r.width, h: r.height };
  }
  function previewG(p) {
    const T = X(), map = p.phase === 'ready' ? p.mapR : (p.map === 'random' ? 'tower' : p.map), tod = p.phase === 'ready' ? p.todR : (p.tod === 'random' ? 'day' : p.tod);
    return { id: 'prev', seed: p.seed || 424242, map, tod, hp: { p1: 3, p2: 3 }, n: 0, turn: p.first || 'p1', status: 'active', shot: null, br: [], gh: {}, tT: Date.now() };
  }
  function preview(cv, p) {
    if (!cv || !X()) return; const g = previewG(p), sig = g.map + g.tod + g.seed;
    if (!cv.__S || cv.__sig !== sig) { cv.__sig = sig; cv.__S = { g, tv: 1 }; X().D.init(cv.__S, g) }
    if (cv.__raf) return;
    const loop = now => { if (!cv.isConnected) { cv.__raf = 0; return } X().D.step(cv.__S, 1 / 60); frame(cv, cv.__S, now); cv.__raf = requestAnimationFrame(loop) };
    cv.__raf = requestAnimationFrame(loop);
  }
  const say = (text, mood) => { try { L.g('say', { text, mood: mood || 'happy' }) } catch (_) { } };
  function report(fly) {
    if (!G) return; const g = G.g;
    L.g('g', { g, fly: fly ? 1 : 0, dl: fly || g.status !== 'active' ? 0 : sNow() + (X().TK.CLOCK * 1000 - (Date.now() - (g.tT || Date.now()))) });
  }
  function newGame(S) {
    const p = S.pub, T = X();
    let g = p.g && p.g.id === p.gid ? JSON.parse(JSON.stringify(p.g)) : null;
    if (!g) { g = T.tkNewGame(p.first || 'p1'); Object.assign(g, { id: p.gid, seed: p.seed || g.seed, map: p.mapR || g.map, tod: p.todR || 'day', status: 'active', tT: Date.now() }) }
    else g.tT = Date.now(); // a reloaded TV gives the shooter a fresh clock
    const St = { g, tv: 1, tvAim: p.aim && p.aim.s === g.turn ? { ang: p.aim.ang, pow: p.aim.pow } : null };
    T.D.init(St, g); try { if (L.ac) window.__gnAC = L.ac() } catch (_) { }
    G = { gid: p.gid, g, S: St, last: {}, st: { p1: { n: 0, hit: 0 }, p2: { n: 0, hit: 0 } }, wait: null, ended: false, last0: performance.now() };
    report(0);
    return G;
  }
  function fire(by, ang, pow) {
    const T = X(), g = G.g, S = G.S; if (!g || g.status !== 'active' || g.turn !== by || S.play || G.wait) return;
    const pre = { ...g }, { r, patch } = T.tkApply(g, by, ang, pow), ng = { ...g, ...patch };
    G.last[by] = { ang, pow }; G.st[by].n++; const o = by === 'p1' ? 'p2' : 'p1'; if (r.dmg[o]) G.st[by].hit++;
    S.play = { k: patch.shot.k, by, shots: r.shots, dmg: r.dmg, imps: r.imps, hitObs: r.hitObs, t0: performance.now(), pre }; S.seenK = patch.shot.k;
    G.g = S.g = ng; S.tvAim = null; G.wait = { k: patch.shot.k, r, by };
    report(1);
  }
  /* after the shell lands: the next turn starts (or the game ends) */
  function landed() {
    const w = G.wait, g = G.g, n = names(L.state); G.wait = null; const o = w.by === 'p1' ? 'p2' : 'p1', T = X();
    if (g.status === 'active') {
      g.tT = Date.now(); report(0);
      if (w.r.dmg[o]) say(T.tkHp(g, o) === 1 ? `Direct hit! ${n[o]} has one hit left.` : `Direct hit on ${n[o]}!`, 'cheer');
      return;
    }
    if (G.ended) return; G.ended = true; report(0);
    const win = g.winner, sc = `${T.tkHp(g, 'p1')}–${T.tkHp(g, 'p2')}`;
    say(win === 'tie' ? 'Both tanks down. A tie!' : `${n[win]} wins! Boom.`, 'cheer');
    setTimeout(() => {
      const hl = ['p1', 'p2'].map(s => ({ s, t: 'Hits', v: `${G.st[s].hit} of ${G.st[s].n} shots` }));
      L.g('end', { winner: win, summary: (win === 'tie' ? `A tie, ${G.st.p1.hit} hits each` : `${n[win]} wins ${G.st[win].hit} hits to ${G.st[win === 'p1' ? 'p2' : 'p1'].hit}`) + ` on ${T.TK_MAPN[g.map] || 'the battlefield'}.`, hl }) /* tg-p30 sum */;
    }, 3200);
  }
  function overlay(el, S, F) {
    const g = G.g, n = names(S), T = X(), P = G.S.play;
    const nm = el.querySelector('.tknm.a'), nb = el.querySelector('.tknm.b'), tb = el.querySelector('.tkturn'), mp = el.querySelector('.tkmapn');
    if (F) { const k = F.k; nm.style.left = (3.5 * k) + 'px'; nm.style.top = (6.4 * k) + 'px'; nb.style.right = (4.5 * k) + 'px'; nb.style.top = (6.4 * k) + 'px'; nm.style.fontSize = nb.style.fontSize = Math.round(2.9 * k) + 'px' }
    if (nm.textContent !== n.p1) nm.textContent = n.p1; if (nb.textContent !== n.p2) nb.textContent = n.p2;
    const mn = T.TK_MAPN[g.map] || ''; if (mp.textContent !== mn) mp.textContent = mn;
    const show = g.status === 'active' && !P && !G.wait;
    tb.style.opacity = show ? 1 : 0;
    if (show) {
      const left = Math.max(0, Math.ceil(T.D.clockLeft(G.S, g))), who = n[g.turn], h = `<span>${esc(String(who).toUpperCase())}'S SHOT</span><i class="${left <= 5 ? 'low' : ''}">${left}s</i>`;
      if (tb.__h !== h) { tb.__h = h; tb.innerHTML = h; tb.style.background = COL[g.turn][0] + 'E6' }
    }
  }
  /* bn22-tkbot the computer aims for real: tries angles and powers with the real shell flight (a few per frame), then a bit of hand wobble that shrinks as it finds the range */
  function botAim(g) {
    const B = G.bot || (G.bot = { n: {} }), T = X(), me = g.turn, o = me === 'p1' ? 'p2' : 'p1', key = g.n + ':' + me;
    if (B.key !== key) { const M = T.tkMap(g), tx = M.X[o], face = tx > M.X[me], L0 = []; for (let a = face ? 8 : 92; a <= (face ? 88 : 172); a += 2) for (let p = 6; p <= 100; p += 3) L0.push([a, p]); Object.assign(B, { key, L: L0, i: 0, best: null, bv: 1e9, t0: Date.now(), wait: 1900 + Math.random() * 1500, tx, face, M, go: null }) }
    for (let k = 0; k < 45 && B.i < B.L.length; k++, B.i++) { const [a, p] = B.L[B.i]; let r; try { r = T.tkFire(g, me, a, p) } catch (_) { continue } if (r.dmg[me]) continue; const im = r.imps[0], v = r.dmg[o] ? -1 : im ? Math.abs(im[0] - B.tx) + Math.max(0, im[1] - B.M.ground(B.tx)) * .5 : 1e3; if (v < B.bv) { B.bv = v; B.best = [a, p] } }
    if (B.i < B.L.length) return;
    if (!B.go) { const lv = (L.state.pub || {}).lv, k = { easy: [10, 13, .17], hard: [4, 6, .4] }[lv] || [7, 10, .25], n = B.n[me] = (B.n[me] || 0) + 1, sh = Math.max(.15, 1 - k[2] * (n - 1)), gs = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(6.2832 * Math.random()), b = B.best || [B.face ? 45 : 135, 55]; const w = G.last[me] || { ang: B.face ? 55 : 125, pow: 50 };
      B.from = w; B.go = { ang: Math.round(Math.max(0, Math.min(180, b[0] + gs() * k[0] * sh))), pow: Math.round(Math.max(0, Math.min(100, b[1] + gs() * k[1] * sh))) } }
    const u = Math.min(1, (Date.now() - B.t0) / B.wait), e = u * u * (3 - 2 * u);
    G.S.tvAim = { ang: B.from.ang + (B.go.ang - B.from.ang) * e, pow: B.from.pow + (B.go.pow - B.from.pow) * e };
    if (Date.now() - B.t0 > B.wait + 350) fire(me, B.go.ang, B.go.pow);
  }
  function tick(el, cv, now) {
    const st = L.state; if (!G || !st || !st.pub || st.pub.gid !== G.gid || !cv.isConnected) { G && (G.raf = 0); return }
    const S = G.S, dt = Math.min(.05, (now - G.last0) / 1000); G.last0 = now;
    X().D.step(S, dt);
    if (G.wait && !S.play) landed();
    const g = G.g;
    if (g.status === 'active' && !S.play && !G.wait) { // shot clock: out of time fires the last aim
      const sb = (st.seats || {})[g.turn]; if (sb && sb.bot) botAim(g);
      const left = G.wait ? null : X().D.clockLeft(S, g);
      if (left != null && left <= 0) { const a = S.tvAim || G.last[g.turn] || { ang: g.turn === 'p1' ? 55 : 125, pow: 50 }; fire(g.turn, a.ang, a.pow) }
    }
    const F = frame(cv, S, now); overlay(el, st, F);
    G.raf = requestAnimationFrame(t => tick(el, cv, t));
  }

  L.game('tanks', {
    title: 'Tanks', hideHost: false,
    tv(el, S) {
      const p = S.pub, n = names(S);
      if (p.phase === 'setup' || p.phase === 'ready' || !X()) {
        G = null; const MN = X() ? X().TK_MAPN : {};
        const mapT = p.phase === 'ready' ? MN[p.mapR] : p.map === 'random' ? 'Random map' : MN[p.map];
        paint(el, `<div class="tsetup"><canvas class="tkprev"></canvas><h1 class="h1">Tanks</h1><p class="sub">${esc(n.p1)} vs ${esc(n.p2)}. Aim with your phone, mind the wind. 3 hits wins.</p><p class="pill y" style="margin-top:1.4rem">${p.phase === 'ready' ? `${esc(mapT)} · ${esc(n[p.first])} shoots first · <span data-dl="${p.rdl}"></span>` : `${esc(mapT || '')} · pick a map on your phone, then Start`}</p></div>`);
        preview(el.querySelector('.tkprev'), p); return;
      }
      if (!el.querySelector('.tktv')) { el.innerHTML = `<div class="tktv"><canvas></canvas><b class="tknm a"></b><b class="tknm b"></b><div class="tkturn"></div><div class="tkmapn"></div></div>`; el.__h = null }
      const cv = el.querySelector('.tktv canvas');
      if (!G || G.gid !== p.gid) { newGame(S); G.raf = requestAnimationFrame(t => tick(el, cv, t)) }
      else if (!G.raf) G.raf = requestAnimationFrame(t => tick(el, cv, t));
    },
    tvMsg(m) {
      if (m.t !== 'tkin' || !G) return; const g = G.g; if (!g || g.status !== 'active' || m.s !== g.turn || G.S.play || G.wait) return;
      const ang = Math.max(0, Math.min(180, +m.ang || 0)), pow = Math.max(0, Math.min(100, +m.pow || 0));
      if (m.a === 'aim') G.S.tvAim = { ang, pow };
      if (m.a === 'fire') fire(m.s, ang, pow);
    },
    ph(el, S) {
      const p = S.pub, me = L.seat, o = me === 'p1' ? 'p2' : 'p1', n = names(S), T = X();
      if (p.over) { el.dataset.tkm = ''; return paint(el, `<div class="waitbox"><b>${p.over.winner === me ? 'Boom. You won!' : p.over.winner === 'tie' ? 'A tie!' : 'Good game.'}</b><span>${esc(p.over.summary)}</span></div>`) }
      if (p.phase === 'setup') {
        el.dataset.tkm = ''; const MN = T ? T.TK_MAPN : {};
        const b = (a, v, cur, lab) => `<button class="btn ${cur === v ? '' : 'ghost'}" data-a="${a}" data-v="${v}">${lab}</button>`;
        return paint(el, `<h1 class="h">Tanks</h1><p class="hs">The battlefield is on the TV. Your phone is the cannon.</p>
          <p class="hs">Map</p><div class="tkpick">${b('tk-map', 'random', p.map, 'Random')}${['tower', 'wall', 'twin', 'mill', 'valley'].map(m => b('tk-map', m, p.map, esc(MN[m] || m))).join('')}</div>
          <p class="hs">Time of day</p><div class="tkpick k4">${[['random', '🎲'], ['day', '☀️'], ['sunset', '🌅'], ['night', '🌙']].map(([v, i]) => b('tk-tod', v, p.tod, '<i class="wxi ' + v + '"></i>' + v[0].toUpperCase() + v.slice(1))).join('')}</div>
          <p class="hs">Who shoots first?</p><div class="tkpick">${['p1', 'p2'].map(s => b('tk-first', s, p.first, esc(n[s]))).join('')}</div>
          <button class="btn pink" data-a="tk-go" style="margin-top:auto">Start</button>`);
      }
      if (p.phase === 'ready' || !p.g) { el.dataset.tkm = ''; return paint(el, `<div class="waitbox"><b>Look at the TV</b><span>${esc(n[p.first])} shoots first.</span></div>`) }
      const g = p.g, mine = g.status === 'active' && g.turn === me && !p.fly;
      const pips = s => '●'.repeat(T.tkHp(g, s)) + '○'.repeat(3 - T.tkHp(g, s));
      const sh = g.shot, res = sh && !p.fly ? (sh.by === me ? (sh.dmg && sh.dmg[o] ? 'Your shot hit!' : 'Your last shot missed.') /* tg-p30 res */ : (sh.dmg && sh.dmg[me] ? `${n[o]} hit you!` : `${n[o]} missed.`)) : '';
      if (sh && !p.fly && el.__k !== sh.k) { el.__k = sh.k; if (sh.by !== me && sh.dmg && sh.dmg[me]) hap([60, 40, 120]); else if (sh.by === me && sh.dmg && sh.dmg[o]) hap([25, 30, 25]) }
      const hpRow = `<div class="tkhps"><span style="color:${COL[me][0]}">${esc(n[me])} ${pips(me)}</span><span style="color:${COL[o][0]}">${esc(n[o])} ${pips(o)}</span></div>`;
      if (!mine) {
        el.dataset.tkm = 'wait';
        const head = g.status !== 'active' ? (g.winner === me ? 'You won!' : g.winner === 'tie' ? 'A tie!' : `${n[g.winner]} wins`) : p.fly ? (sh && sh.by === me ? 'Shot away!' : 'Incoming!') : `${n[g.turn]} is aiming`;
        return paint(el, `<div class="waitbox tkwait">${L.fig(g.status !== 'active' ? me : p.fly && sh ? sh.by : g.turn, g.status !== 'active' ? (g.winner === me ? 'cheer' : 'happy') : 'happy')}${'' /* tg-p22 dot */}<b>${esc(head)}</b>${res && !p.fly ? `<em class="tkres">${esc(res)}</em>` : ''}<span>Watch the TV.</span>${hpRow}</div>`);
      }
      if (el.dataset.tkm !== 'aim' || !el.querySelector('.tkc')) {
        el.dataset.tkm = 'aim'; el.__h = null;
        el.innerHTML = `<div class="tkc" style="--tkc:${COL[me][0]};--tkd:${COL[me][1]}"><div class="tkhead"><b>YOUR SHOT</b><span class="tkwind"></span><span class="tkclk" data-dl="${p.dl}" data-tick="1"></span></div>
          <div class="tkinfo"><span class="tkhpa"></span><em class="tkres"></em><span class="tkhpb"></span></div>
          <div class="tkdial"><canvas></canvas></div><div class="tkpw"></div>
          <div class="tkpow"><button class="tkm" aria-label="less power">−</button><input type="range" min="0" max="100" step="1" aria-label="power"><button class="tkp" aria-label="more power">+</button></div>
          <button class="tkfire">FIRE!</button></div>`;
        bind(el, me, p.todR);
      }
      const ck = el.querySelector('.tkclk'); if (ck && ck.dataset.dl !== String(p.dl)) ck.dataset.dl = p.dl;
      const w = T.tkWind(g), ws = el.querySelector('.tkwind'), wt = w ? `wind ${w < 0 ? '←' : ''} ${Math.abs(w)} ${w > 0 ? '→' : ''}` : 'no wind'; if (ws.textContent !== wt) ws.textContent = wt;
      el.querySelector('.tkhpa').textContent = `${n[me]} ${pips(me)}`; el.querySelector('.tkhpb').textContent = `${n[o]} ${pips(o)}`;
      const rr = el.querySelector('.tkinfo .tkres'); if (rr.textContent !== res) rr.textContent = res;
      el.querySelector('.tkhpa').style.color = COL[me][0]; el.querySelector('.tkhpb').style.color = COL[o][0];
      const fb = el.querySelector('.tkfire'); fb.disabled = false;
    },
    act(a, b) {
      if (a === 'tk-map') L.g('map', { v: b.dataset.v }); if (a === 'tk-tod') L.g('tod', { v: b.dataset.v }); if (a === 'tk-first') L.g('first', { v: b.dataset.v }); if (a === 'tk-go') L.g('go');
    },
  });
  const hap = ms => { try { navigator.vibrate && navigator.vibrate(ms) } catch (_) { } };
  /* the phone cannon: drag the dial to aim (points the same way as on the TV), power slider with − / +, FIRE! */
  function bind(el, me, tod) {
    const K = 'tk-aim-' + me; let A = null; try { A = JSON.parse(localStorage.getItem(K) || 'null') } catch (_) { }
    const aim = { ang: A && A.ang >= 0 ? A.ang : me === 'p1' ? 55 : 125, pow: A && A.pow >= 0 ? A.pow : 50 };
    const dial = el.querySelector('.tkdial'), cv = dial.querySelector('canvas'), rng = el.querySelector('input[type=range]'), pw = el.querySelector('.tkpw'), fb = el.querySelector('.tkfire');
    let sentAt = 0, pend = 0;
    const send = () => { const t = performance.now(); if (t - sentAt < 70) { if (!pend) pend = setTimeout(() => { pend = 0; send() }, 75); return } sentAt = t; L.g('aim', { ang: aim.ang, pow: aim.pow }); try { localStorage.setItem(K, JSON.stringify(aim)) } catch (_) { } };
    const draw = () => {
      const r = dial.getBoundingClientRect(), dpr = devicePixelRatio || 1; if (!r.width) return;
      if (cv.width !== Math.round(r.width * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr) }
      const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, r.width, r.height);
      const cx = r.width / 2, cy = r.height * .85, R = Math.min(r.width * .44, r.height * .75), a = aim.ang * Math.PI / 180;
      /* wk-p30 the pad shows the match's own sky, hills and tank */
      const W = r.width, H = r.height, gy = cy + 14, nt = tod === 'night', ss = tod === 'sunset', TAU = Math.PI * 2;
      const sky = c.createLinearGradient(0, 0, 0, gy); (nt ? ['#0C1440', '#27367E', '#5B62B0'] : ss ? ['#5B3F97', '#E8698F', '#FFC58A'] : ['#3D9BE8', '#8CCBF5', '#DDF2FD']).forEach((k, n) => sky.addColorStop(n / 2, k)); c.fillStyle = sky; c.fillRect(0, 0, W, H);
      if (nt) { c.fillStyle = '#fff'; for (let n = 0; n < 34; n++) { const h1 = Math.sin(n * 127.1 + 3) * 43758.5, h2 = Math.sin(n * 311.7 + 5) * 24634.6, x = (h1 - Math.floor(h1)) * W, y = (h2 - Math.floor(h2)) * gy * .74; c.globalAlpha = .35 + (n % 4) * .18; c.beginPath(); c.arc(x, y, n % 5 ? .9 : 1.6, 0, TAU); c.fill() } c.globalAlpha = 1 }
      { const mx = me === 'p1' ? W * .16 : W * .84, my = H * .16, g0 = c.createRadialGradient(mx, my, 4, mx, my, 62); g0.addColorStop(0, nt ? 'rgba(255,246,214,.55)' : 'rgba(255,240,170,.75)'); g0.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g0; c.fillRect(mx - 62, my - 62, 124, 124);
        c.fillStyle = nt ? '#FFF4D2' : ss ? '#FFE08A' : '#FFE46B'; c.beginPath(); c.arc(mx, my, 17, 0, TAU); c.fill(); if (nt) { c.fillStyle = '#E9D9A9'; for (const q of [[-5, -4, 3.4], [5, 4, 2.6], [3, -7, 1.8]]) { c.beginPath(); c.arc(mx + q[0], my + q[1], q[2], 0, TAU); c.fill() } } }
      if (!nt) { c.fillStyle = ss ? 'rgba(255,226,214,.55)' : 'rgba(255,255,255,.85)'; for (const q of [[.62, .13, 1], [.36, .3, .7], [.86, .36, .8]]) { const x = W * (me === 'p1' ? q[0] : 1 - q[0]), y = H * q[1], k = q[2] * 13; for (const b of [[-1.5, .25, .75], [-.5, -.2, 1.05], [.7, 0, .9], [1.6, .35, .6]]) { c.beginPath(); c.arc(x + b[0] * k, y + b[1] * k, b[2] * k, 0, TAU); c.fill() } } }
      const hill = (col, h, f, o) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, gy); for (let x = 0; x <= W; x += 6) c.lineTo(x, gy - h * (.62 + .38 * Math.sin(x * f + o))); c.lineTo(W, gy); c.fill() };
      hill(nt ? '#2B3A78' : ss ? '#B4588F' : '#8FC7A6', H * .17, .017, 1); hill(nt ? '#1F3560' : ss ? '#8A4278' : '#62AE74', H * .09, .024, 3.4);
      { const g1 = c.createLinearGradient(0, gy, 0, H); g1.addColorStop(0, nt ? '#5A4028' : '#8A5A32'); g1.addColorStop(1, nt ? '#2C1D12' : '#5C381D'); c.fillStyle = g1; c.fillRect(0, gy, W, H - gy); c.fillStyle = 'rgba(0,0,0,.16)'; for (let n = 0; n < 16; n++) { c.beginPath(); c.ellipse((n * 61.3 + 14) % W, gy + 16 + (n * 13.7) % Math.max(8, H - gy - 18), 4 + n % 3, 2.4, 0, 0, TAU); c.fill() }
        c.fillStyle = nt ? '#2F7A45' : '#58B948'; c.beginPath(); c.moveTo(0, gy - 4); c.lineTo(W, gy - 4); for (let x = W; x >= -8; x -= 12) c.quadraticCurveTo(x - 6 + 6, gy + 12, x - 12, gy + 5); c.closePath(); c.fill(); c.fillStyle = nt ? '#46A05E' : '#8BDB6C'; c.fillRect(0, gy - 5, W, 3.5) }
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.lineCap = 'round';
      for (let d = 0; d <= 180; d += 5) { const q = d * Math.PI / 180, k = d % 45 === 0 ? .9 : d % 15 === 0 ? .94 : .975; c.globalAlpha = d % 15 ? .5 : 1; c.beginPath(); c.moveTo(cx + Math.cos(q) * R * k, cy - Math.sin(q) * R * k); c.lineTo(cx + Math.cos(q) * R, cy - Math.sin(q) * R); c.stroke() } c.globalAlpha = 1;
      { const n = Math.round(3 + aim.pow / 100 * 9), r0 = 52, step = (R - 18 - r0) / 12; c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 4; for (let q = 0; q < n; q++) { const d = r0 + q * step; c.globalAlpha = 1 - q / n * .45; c.beginPath(); c.arc(cx + Math.cos(a) * d, cy - 14 - Math.sin(a) * d, 4.6 - q * .2, 0, TAU); c.fill() } c.globalAlpha = 1;
        const ex = cx + Math.cos(a) * R, ey = cy - Math.sin(a) * R; c.beginPath(); c.arc(ex, ey, 14, 0, TAU); c.fill(); c.shadowBlur = 0; c.fillStyle = COL[me][0]; c.beginPath(); c.arc(ex, ey, 9, 0, TAU); c.fill() }
      { const A0 = COL[me][0], A1 = COL[me][1], bx = cx, by = cy - 14, rr = (x, y, w, h, q) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, q) : c.rect(x, y, w, h) };
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(cx, gy - 1, 46, 5, 0, 0, TAU); c.fill();
        c.save(); c.translate(bx, by); c.rotate(-a); c.fillStyle = '#1E1E24'; rr(4, -7.5, 42, 15, 5); c.fill(); const gb = c.createLinearGradient(0, -6, 0, 6); gb.addColorStop(0, A0); gb.addColorStop(1, A1); c.fillStyle = gb; rr(4, -5.5, 36, 11, 4); c.fill(); c.fillStyle = '#1E1E24'; rr(37, -8.5, 9, 17, 3.5); c.fill(); c.restore();
        c.fillStyle = '#1E1E24'; c.beginPath(); c.arc(bx, by + 2, 21, Math.PI, 0); c.fill(); const gd = c.createRadialGradient(bx - 7, by - 9, 2, bx, by, 21); gd.addColorStop(0, '#fff'); gd.addColorStop(.28, A0); gd.addColorStop(1, A1); c.fillStyle = gd; c.beginPath(); c.arc(bx, by + 2, 18.4, Math.PI, 0); c.fill();
        c.fillStyle = '#1E1E24'; rr(cx - 38, by, 76, 13, 6); c.fill(); const gh = c.createLinearGradient(0, by, 0, by + 12); gh.addColorStop(0, A0); gh.addColorStop(1, A1); c.fillStyle = gh; rr(cx - 35.6, by + 2.2, 71.2, 9, 4.4); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; rr(cx - 30, by + 3.6, 34, 2.4, 1.2); c.fill();
        c.fillStyle = '#26262E'; rr(cx - 43, by + 11, 86, 17, 8.5); c.fill(); for (let q = -2; q <= 2; q++) { c.fillStyle = '#8B8D9A'; c.beginPath(); c.arc(cx + q * 16, by + 19.5, 5.6, 0, TAU); c.fill(); c.fillStyle = '#3A3B46'; c.beginPath(); c.arc(cx + q * 16, by + 19.5, 2.3, 0, TAU); c.fill() } }
      const al = aim.ang > 90 ? 180 - aim.ang : aim.ang; c.fillStyle = '#fff'; c.font = '900 26px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 6;
      const sd = aim.ang <= 90 ? 1 : -1; c.fillText(Math.round(al) + '°', cx + Math.cos(a) * R * .6 + sd * Math.sin(a) * 34, cy - Math.sin(a) * R * .6 + sd * Math.cos(a) * 34); c.shadowBlur = 0;
    };
    const showPow = () => { rng.value = aim.pow; rng.style.setProperty('--v', aim.pow + '%'); pw.textContent = 'Power ' + aim.pow; draw() };
    let id = null;
    const at = e => { const r = dial.getBoundingClientRect(), cx = r.width / 2, cy = r.height * .85, dx = e.clientX - r.left - cx; let dy = cy - (e.clientY - r.top); if (dy < 0) dy = 0; if (Math.hypot(dx, dy) < 8) return; const d = Math.round(Math.max(0, Math.min(180, Math.atan2(dy, dx) * 180 / Math.PI))); if (d !== aim.ang) { aim.ang = d; if (d % 5 === 0) hap(4); draw(); send() } };
    dial.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { dial.setPointerCapture(id) } catch (_) { } at(e) });
    dial.addEventListener('pointermove', e => { if (e.pointerId === id) at(e) });
    const up = e => { if (e.pointerId === id) id = null }; dial.addEventListener('pointerup', up); dial.addEventListener('pointercancel', up);
    rng.addEventListener('input', () => { aim.pow = +rng.value; showPow(); send() });
    [['.tkm', -1], ['.tkp', 1]].forEach(([s, d]) => { const b = el.querySelector(s); let t = null, iv = null;
      const step = () => { const v = Math.max(0, Math.min(100, aim.pow + d)); if (v !== aim.pow) { aim.pow = v; showPow(); send(); hap(6) } };
      const stop = () => { clearTimeout(t); clearInterval(iv); t = iv = null };
      b.addEventListener('pointerdown', e => { e.preventDefault(); step(); stop(); t = setTimeout(() => { iv = setInterval(step, 70) }, 380) });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, stop)) });
    fb.addEventListener('pointerdown', e => { e.preventDefault(); fb.classList.add('dn') });
    ['pointercancel', 'pointerleave'].forEach(k => fb.addEventListener(k, () => fb.classList.remove('dn')));
    fb.addEventListener('pointerup', e => { e.preventDefault(); if (!fb.classList.contains('dn')) return; fb.classList.remove('dn'); if (fb.disabled) return; fb.disabled = true; hap([30, 40, 60]); try { L.sfx('tick') } catch (_) { } try { localStorage.setItem(K, JSON.stringify(aim)) } catch (_) { } L.g('fire', { ang: aim.ang, pow: aim.pow }) });
    showPow(); requestAnimationFrame(draw); setTimeout(draw, 120); send();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(dial);
  }
})();
