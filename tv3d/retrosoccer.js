/* Made by tools/one-phone-screens.js from public/games/retrosoccer.js. Do not edit here. */
/*
 * Retro Soccer on the TV. The TV runs the match with the same engine as the phone app (rsengine.js,
 * generated);
 *    phones are the retro pocket controllers (same look as Retro Bowl).
 *    Attacking: drag on the left toward where you want the ball and let go (longer = harder); A =
 *    quick shot, B = dribble.
 *    Defending: stick moves your player, A = slide tackle, B = switch. Penalties: shooter aims on the
 *    left, keeper picks X / A / B.
 */
(function () {
  const { esc, paint } = L;
  let G = null;

  const X = () => window.RetroSoccerEngine;
  const names = st => (st && st.names) || L.names || { p1: 'Player 1', p2: 'Player 2' };
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  addStyles(`
      .rstv {
        position: absolute;
        inset: 0;
        background: #2e8f1e;
      }
      .rstv canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        image-rendering: pixelated;
      }
      .rstv .rbroles {
        position: absolute;
        left: 50%;
        bottom: 1.2vh;
        transform: translateX(-50%);
        display: flex;
        gap: 1.2vw;
        font: 800 1.6vh system-ui;
        color: #fff;
      }
      .rstv .rbroles span {
        background: rgba(0, 0, 0, 0.6);
        padding: 0.5vh 1.2vw;
        border-radius: 99px;
      }
      .rsprev {
        width: min(70vw, 900px);
        aspect-ratio: 16/7;
        border-radius: 18px;
        image-rendering: pixelated;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
      }
      .rsteams {
        display: flex;
        gap: 12px;
        justify-content: center;
        margin: 0.6rem 0;
        flex-wrap: wrap;
      }
      .rsteam {
        flex: 1;
        min-width: 120px;
        max-width: 340px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 10px;
        border-radius: 16px;
        border: 4px solid var(--tc);
        background: rgba(255, 255, 255, 0.08);
      }
      .rsteam b {
        font-weight: 900;
      }
      .rsteam span {
        font-weight: 800;
        font-size: 1.3em;
      }
      .rsteam .btn {
        padding: 6px 10px;
      }
      .rskits {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: center;
      }
      .rskits button {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 3px solid #fff;
        box-shadow: 0 0 0 1px #ccd;
      }
      .rskits button.on {
        box-shadow: 0 0 0 3px #1e2233;
      }
      .rskits button:disabled {
        opacity: 0.25;
      }
    `);
  if (!window.RetroSoccer3d && !document.getElementById('rs3d-js')) {
    const sj = document.createElement('script');
    sj.id = 'rs3d-js';
    sj.src = './rs3d.js?v=1';
    document.head.appendChild(sj);
  }
  /* which team a seat plays for, and what it does right now */
  // 2-5 players. Teams come from the server (p.side); each team's chances go to the next teammate in turn.
  const Ps = p => (p && p.P) || ['p1', 'p2'];
  function teamOf(p, seat) {
    return p.mode === 'vs'
      ? p.side && (p.side[seat] === 0 || p.side[seat] === 1)
        ? p.side[seat]
        : seat === 'p1'
          ? 0
          : 1
      : 0;
  }
  const mem = (p, t) => Ps(p).filter(s => teamOf(p, s) === t);
  const big = p => Ps(p).length > 2; // 3+ players: turns rotate
  // who is up right now: att = the attacking side's player, def = the defending side's player (coop: the computer is side 1)
  function upNow(S, p) {
    const a = S && S.ch ? S.ch.t : 0,
      c = (G && G.turn) || { a: [0, 0], d: [0, 0] };
    if (p.mode === 'coop') {
      const P = Ps(p);
      return a === 0 ? { att: P[c.a[0] % P.length], def: null } : { att: null, def: P[(c.d[0] + 1) % P.length] };
    }
    const ma = mem(p, a),
      md = mem(p, 1 - a);
    return { att: ma[c.a[a] % ma.length], def: md[c.d[1 - a] % md.length] };
  }
  // who holds the pad of each team right now: [first team, second team]
  function playing(S, p) {
    const u = upNow(S, p),
      a = S && S.ch ? S.ch.t : 0;
    if (Ps(p).length > 2) return a === 0 ? [u.att, u.def] : [u.def, u.att];
    if (p.mode === 'vs') return [mem(p, 0)[0], mem(p, 1)[0]];
    return [a === 0 ? p.att : Ps(p).find(s => s !== p.att), null];
  }
  function role(S, p, seat) {
    if (!S || !S.ch) return 'watch';
    if (big(p)) {
      // one player per side at a time
      if (S.pens && S.ph !== 'pen') return 'watch'; // between shootout kicks
      const u = upNow(S, p),
        a = S.ch.t;
      if (S.ph === 'pen' && S.pen && S.pens && G) {
        // shootout: each side's kickers and keepers take turns
        const kt = S.pen.t,
          at = (arr, i) => (arr.length ? arr[Math.max(0, i) % arr.length] : null);
        if (p.mode === 'coop') {
          const P = Ps(p);
          return kt === 0
            ? seat === at(P, G.so[0])
              ? 'kick'
              : 'watch'
            : seat === at(P, G.sk[0] + 1)
              ? 'keep'
              : 'watch';
        }
        return seat === at(mem(p, kt), G.so[kt])
          ? 'kick'
          : seat === at(mem(p, 1 - kt), G.sk[1 - kt])
            ? 'keep'
            : 'watch';
      }
      if (S.ph === 'pen' && S.pen) {
        const kt = S.pen.t,
          shoot = kt === a ? u.att : u.def,
          save = kt === a ? u.def : u.att;
        if (p.mode === 'coop') return seat === (kt === 0 ? shoot : save) ? (kt === 0 ? 'kick' : 'keep') : 'watch';
        return seat === shoot ? 'kick' : seat === save ? 'keep' : 'watch';
      }
      return seat === u.att ? 'att' : seat === u.def ? 'def' : 'watch';
    }
    const t = teamOf(p, seat),
      att = S.ch.t === t;
    if (S.ph === 'pen' && S.pen) {
      const kt = S.pen.t;
      if (p.mode === 'coop') return kt === 0 ? (seat === p.att ? 'kick' : 'watch') : seat === p.att ? 'watch' : 'keep';
      return kt === t ? 'kick' : 'keep';
    }
    if (p.mode === 'coop') {
      if (att) return seat === p.att ? 'att' : 'watch';
      return seat === p.att ? 'watch' : 'def';
    }
    return att ? 'att' : 'def';
  }
  const away = s => {
    const q = s && L.state && L.state.seats && L.state.seats[s],
      A = G.offAt || (G.offAt = {});
    if (!q || (q.on !== false && q.on !== 0)) {
      if (s) A[s] = 0;
      return false;
    }
    if (!A[s]) A[s] = performance.now();
    return performance.now() - A[s] > 9000;
  }; // this phone has been gone for 9 s
  function humans(S, p) {
    const h = p.mode === 'vs' ? [1, 1] : [1, 0],
      rs = Ps(p).map(s => [s, role(S, p, s)]);
    for (const t of [0, 1])
      if (h[t]) {
        const u = rs.find(([s, r]) => r !== 'watch' && (p.mode === 'coop' || teamOf(p, s) === t));
        if (u && away(u[0])) h[t] = 0;
      }
    for (const t of [0, 1])
      if (!h[t] && S.hum[t] && S.in && S.in[t]) {
        S.in[t].d = 0;
        S.in[t].pd = 0;
        S.stk[t] = null;
      }
    S.hum = h;
  }
  const place = window.KeepPlace('retrosoccer', { inside: ['S'] });
  function newGame(st, cv) {
    const p = st.pub,
      R = X(),
      Z = R.Z,
      n = names(st),
      vs = p.mode === 'vs';
    const S = { W: 100, H: 56.25, rnd: rng(p.seed || 1), score: 0, t: 0, over: false, fx: [] };
    const lvl = (p.opp && p.opp.lvl) || 2;
    const cfg = vs
      ? {
          mode: 'vs',
          tv: 1,
          wx: p.wxNow || 'clear',
          my: { name: tname(p, n, 0), kit: p.kit.p1, str: 3 },
          op: { name: tname(p, n, 1), kit: p.kit.p2, str: { easy: 1, hard: 5 }[p.cpu] || 3 },
        }
      : {
          mode: 'coop',
          tv: 1,
          wx: p.wxNow || 'clear',
          my: { name: tname(p, n, 0), kit: p.team, str: 3 },
          op: { name: p.opp.name, kit: p.opp.kit, str: Math.min(5, 1 + lvl) },
        };
    R.setARS({ k: Math.max(1, cv.getBoundingClientRect().width) / 100, rsm: cfg });
    Z.init(S);
    S.wx = cfg.wx;
    S.stk = [null, null];
    if (vs) S.hum = [1, 1];
    else S.hum = [1, 0];
    return {
      gid: p.gid,
      S,
      last: performance.now(),
      stickAt: [0, 0],
      sig: '',
      res: null,
      ended: false,
      st: Object.fromEntries(Ps(p).map(s => [s, { gl: 0, far: 0, tk: 0 }])),
      hl: [],
      sayAt: 0,
      tkSeen: null,
      turn: { a: [0, 0], d: [0, 0] },
      ch: null,
      so: [-1, -1],
      sk: [-1, -1],
    };
  }
  function lavi(text, mood, gap) {
    const t = performance.now();
    if (t - (G.sayAt || 0) < (gap || 6000)) return;
    G.sayAt = t;
    L.g('say', { text, mood: mood || 'happy' });
  }
  function tname(p, n, t) {
    const m = mem(p, t).map(s => n[s] || s);
    return m.length < 2 ? m[0] || '' : m.length === 2 && m.join(' & ').length < 19 ? m.join(' & ') : m[0] + "'s team"; // fits the score bar
  }
  // a new chance: the next teammate on each side is up (3+ players)
  function turnOn(S) {
    // a shootout runs inside one chance: every kick moves both sides on to the next teammate
    if (S.pens && S.pen && S.pen !== G.pen) {
      G.pen = S.pen;
      const kt = S.pen.t;
      G.so[kt]++;
      G.sk[1 - kt]++;
    }
    if (!S.ch || S.ch === G.ch) return;
    const first = !G.ch;
    G.ch = S.ch;
    if (first) return;
    const a = S.ch.t;
    G.turn.a[a]++;
    G.turn.d[1 - a]++;
  }
  function watch(S, p, n) {
    // Lavi + stats, once per result
    if (S.tk && S.tk !== G.tkSeen) {
      G.tkSeen = S.tk;
      const t = S.tk.txt || '';
      if (/RED CARD/.test(S.tk.sub || '') || /PENALTY/.test(t))
        lavi(/PENALTY/.test(t) ? 'Penalty! Big moment.' : 'Red card! Down to ten.', 'shock', 2000);
    }
    if (!S.res || S.res === G.res) return;
    G.res = S.res;
    const t = String(S.res.txt || '');
    const att = S.ch ? S.ch.t : 0,
      u = upNow(S, p),
      two = !big(p),
      P = Ps(p);
    const seat = two ? (p.mode === 'vs' ? mem(p, att)[0] : p.att) : u.att || u.def,
      dseat = two ? (p.mode === 'vs' ? mem(p, 1 - att)[0] : P.find(s => s !== p.att)) : u.def || u.att;
    if (S.res.goal && (p.mode === 'vs' || att === 0)) {
      const x = G.st[seat];
      x.gl++;
      const sc = S.P[S.ball.kp];
      const far = S.lastFar || 0;
      if (far > x.far) x.far = far;
      G.hl.push({ s: seat, t: `Goal: ${sc ? sc.nm : ''}`, v: `${S.min}'` });
      lavi(Math.random() < 0.5 ? `Goal! ${n[seat]} scores!` : `What a finish, ${n[seat]}!`, 'cheer', 1500);
    } else if (S.res.goal && p.mode === 'coop') lavi(`${S.M.op.name} score. Shake it off.`, 'sad', 3000);
    else if (/WELL DEFENDED/.test(t) && (p.mode === 'vs' || att === 1)) {
      G.st[dseat].tk++;
      if (Math.random() < 0.4) lavi(`Great tackle, ${n[dseat]}.`, 'happy');
    } else if (/SAVED/.test(t)) {
      if (Math.random() < 0.5) lavi('Saved by the keeper!', 'shock');
    } else if (/OVER THE BAR|WIDE/.test(t) && Math.random() < 0.3) lavi('So close!', 'shock');
  }
  // a name that fits the small screen of the controller
  const short = t => {
    const s = String(t || '').toUpperCase();
    return s.length > 10 ? s.slice(0, 9).trim() + '.' : s;
  };
  function sendPlay(S, p) {
    const R = X(),
      K = R.KITS,
      M = S.M,
      sel = i => (S.P[i] ? S.P[i].nm : '');
    const v = {
      ph: S.ph,
      at: S.ch ? S.ch.t : 0,
      min: S.min || 0,
      sc: M.sc,
      res: S.res ? S.res.txt : '',
      pz: S.paused ? 1 : 0,
      pen: S.pen ? { t: S.pen.t, dv: S.pen.dv, kick: S.pen.kick ? 1 : 0 } : null,
      sel: [sel(S.sel[0]), sel(S.sel[1])],
      car: S.ball && S.ball.o >= 0 ? S.ball.o : -1,
      cn: S.ball && S.ball.o >= 0 && S.P[S.ball.o] ? S.P[S.ball.o].nm : '',
      a: [short(M.my.name), M.sc[0], K[M.my.kit][0]],
      b: [short(M.op.name), M.sc[1], K[M.op.kit][0]],
      k0: K[M.my.kit],
      k1: K[M.op.kit],
      wx: S.wx,
      rl: Object.fromEntries(Ps(p).map(s => [s, role(S, p, s)])),
    };
    const sig = JSON.stringify(v);
    if (sig !== G.sig && performance.now() - (G.sigAt || 0) > 120) {
      G.sig = sig;
      G.sigAt = performance.now();
      L.g('st', { v });
    }
    const ss = M.sc.join('-');
    if (ss !== G.scSig) {
      G.scSig = ss;
      if (p.mode === 'vs') L.g('score', { sc: [M.sc[0], M.sc[1]], line: `${S.min}'` });
    }
  }
  function finish(S, p, n) {
    const a = S.M.sc[0],
      b = S.M.sc[1],
      pens = S.pens ? ` (pens ${S.pens.k[0]}-${S.pens.k[1]})` : '',
      w = S.liveRes ? S.liveRes.w : a > b ? 0 : b > a ? 1 : -1;
    const summary =
      p.mode === 'vs'
        ? `${tname(p, n, 0)} ${a} - ${b} ${tname(p, n, 1)}${pens}`
        : `${tname(p, n, 0)} ${a} - ${b} ${S.M.op.name}${pens}`;
    const stats = G.st;
    // teams (3+ players): the end screen crowns one player, so the whole winning team leads the highlights, and a draw
    // settled on penalties ranks by the shootout so the winning team stands together on the podium
    const sc = S.pens && a === b ? [S.pens.k[0], S.pens.k[1]] : [a, b];
    let hl = G.hl;
    if (big(p) && w >= 0) {
      const res = S.pens && a === b ? `pens ${S.pens.k[w]}-${S.pens.k[1 - w]}` : `${Math.max(a, b)}-${Math.min(a, b)}`;
      hl = mem(p, w)
        .map(s => ({ s, t: 'Winning team', v: res }))
        .concat(G.hl);
    }
    if (p.mode === 'vs')
      L.g('end', {
        wt: w === 0 ? 0 : w === 1 ? 1 : -1,
        winner: w === 0 ? mem(p, 0)[0] : w === 1 ? mem(p, 1)[0] : 'tie',
        sc,
        summary,
        stats,
        hl,
      });
    else L.g('end', { win: w === 0, summary, stats, hl: G.hl });
  }
  function rolesStrip(el, S, p, n) {
    const box = el.querySelector('.rbroles');
    if (!box) return;
    box.classList.toggle('off', !!S.rp || !/^(play|pen|pre)$/.test(S.ph)); // not over goals, replays and the final whistle
    const rs = Ps(p).map(s => [s, role(S, p, s)]),
      sig = rs.map(x => x.join(':')).join() + (S.ch ? S.ch.t : '');
    if (box._s === sig) return;
    box._s = sig;
    const lab = { att: ['Ball', ''], def: ['Defense', 'd'], kick: ['Penalty', ''], keep: ['In goal', 'd'] },
      sp = (r, nm) => (lab[r] ? `<span><i class="${lab[r][1]}">${lab[r][0]}</i>${esc(nm)}</span>` : '');
    let h = rs.map(([s, r]) => sp(r, n[s] || s)).join('');
    if (p.mode === 'coop' && S.ch && S.ch.t === 1 && S.ph !== 'pen')
      h = `<span><i>Ball</i>${esc(S.M.op.name)}</span>` + h;
    box.innerHTML = h;
  }
  function preview(cv, k1, k2) {
    // a still of the pitch for the setup screen
    try {
      const R = X();
      if (!R) return;

      cv.width = 420;
      cv.height = 184;
      const c = cv.getContext('2d');
      c.imageSmoothingEnabled = false;
      for (let i = 0; i < 9; i++) {
        c.fillStyle = i % 2 ? '#3FAE29' : '#48BC30';
        c.beginPath();
        c.ellipse(210, 92, 260 - i * 28, (260 - i * 28) * 0.45, 0, 0, 7);
        c.fill();
      }
      c.strokeStyle = '#F2F7EE';
      c.lineWidth = 2;
      c.strokeRect(14, 14, 392, 156);
      c.beginPath();
      c.moveTo(210, 14);
      c.lineTo(210, 170);
      c.stroke();
      c.beginPath();
      c.ellipse(210, 92, 34, 20, 0, 0, 7);
      c.stroke();
      const K = R.KITS;
      [
        [k1, 150],
        [k2, 270],
      ].forEach(([k, x], j) => {
        for (let i = 0; i < 4; i++) {
          const px = x + (i % 2) * 18 - 9,
            py = 50 + i * 26;
          c.fillStyle = K[k][0];
          c.fillRect(px, py, 8, 8);
          c.fillStyle = K[k][1];
          c.fillRect(px, py + 8, 8, 4);
          c.fillStyle = '#F1C7A5';
          c.fillRect(px + 2, py - 5, 4, 5);
        }
      });
      c.fillStyle = '#fff';
      c.fillRect(206, 88, 6, 6);
      const GI = R.img && R.img('goal');
      if (GI) {
        c.drawImage(GI, -18, 46, 72, 56);
        c.save();
        c.translate(438, 46);
        c.scale(-1, 1);
        c.drawImage(GI, 0, 0, 72, 56);
        c.restore();
      } else setTimeout(() => preview(cv, k1, k2), 300);
    } catch (error) {
      report(error);
    }
  }
  function teamsHTML(p, n, tap) {
    const K = (X() && X().KITS) || [],
      col = t => (K[t === 0 ? p.kit.p1 : p.kit.p2] || ['#888'])[0];
    return `<div class="rsteams">${[0, 1]
      .map(
        t =>
          `<div class="rsteam" style="--tc:${col(t)}"><b>${t === 0 ? 'Home' : 'Away'}</b>${mem(p, t)
            .map(s =>
              tap
                ? `<button class="btn ghost" data-a="rs-side" data-v="${s}">${esc(n[s] || s)} ⇄</button>`
                : `<span>${esc(n[s] || s)}</span>`,
            )
            .join('')}</div>`,
      )
      .join('')}</div>${tap ? '<p class="note">Tap a name to move them to the other team.</p>' : ''}`;
  }
  function recHTML(p, n) {
    const r = p.rec || {},
      h = r.h2h || {},
      b = r.best || {},
      line = [];
    if ((h.p1 || h.p2) && Ps(p).length === 2)
      line.push(`Head to head: ${esc(n.p1)} ${h.p1 || 0} · ${esc(n.p2)} ${h.p2 || 0}`);
    if (b.far) line.push(`Longest goal: ${b.far.v} m (${esc(n[b.far.s] || '')})`);
    if (b.gl) line.push(`Most goals in a match: ${b.gl.v} (${esc(n[b.gl.s] || '')})`);
    if (r.coopW) line.push(`Team-up wins: ${r.coopW}`);
    return line.length ? `<p class="note" style="text-align:center">${line.join('<br>')}</p>` : '';
  }
  /* never show the old flat picture while the 3D stadium loads: start it early, cover the wait (9 s at most) */
  let covAt = 0,
    warmT = 0;
  const warmUp = () => {
    if (warmT) return;
    let k = 0;
    warmT = setInterval(() => {
      const R = window.RetroSoccer3d;
      if ((R && R.warm && R.warm()) || ++k > 60) {
        clearInterval(warmT);
        warmT = 0;
      }
    }, 400);
  };
  const covered = (c, H) => {
    const R = window.RetroSoccer3d;
    if (R && (R.ready || R.failed || !R.on)) return false;
    const t = performance.now();
    if (!covAt || t - covAt > 60000) covAt = t;
    if (t - covAt > 9000) return false;
    c.save();
    c.fillStyle = '#FFF0F6';
    c.fillRect(0, 0, 100, H);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#E0357F';
    c.font = '700 5px Fredoka, sans-serif';
    c.fillText('Getting the field ready', 50, H * 0.46);
    for (let i = 0; i < 3; i++) {
      c.globalAlpha = 0.3 + 0.7 * Math.max(0, Math.sin(t / 220 - i * 0.9));
      c.beginPath();
      c.arc(46.5 + i * 3.5, H * 0.58, 0.8, 0, 7);
      c.fill();
    }
    c.restore();
    return true;
  };
  /* the people playing, standing on their uniform's colours, instead of a tiny pixel picture */
  const versusLine = (n, vs, c1, c2) =>
    `<div class="rvvs">${[
      ['p1', c1],
      ['p2', c2],
    ]
      .map(
        ([s, c], i) =>
          `${i ? `<b>${vs ? 'VS' : '+'}</b>` : ''}<div class="rvp" style="--a:${c[0]};--b:${c[1]}">${L.fig(s, 'happy')}<i></i><span>${esc(n[s])}</span></div>`,
      )
      .join('')}</div>`;
  const teamPanel = (p, n, vs) => {
    const T = vs ? [mem(p, 0), mem(p, 1)] : [Ps(p)];
    return `<div class="rvvs rvtm">${T.map((m, i) => {
      const k = (L.pcol && L.pcol[m[0]]) || (i ? '#2F6BFF' : '#F2559A');
      return `${i ? '<b>VS</b>' : ''}${m.map(s => `<div class="rvp" style="--a:${k};--b:${k}">${L.fig(s, 'happy')}<i></i><span>${esc(n[s] || s)}</span></div>`).join('')}`;
    }).join('')}</div>`;
  };
  L.game('retrosoccer', {
    title: 'Retro Soccer',
    hideHost: false,
    tv(el, S) {
      const p = S.pub,
        n = names(S);
      if (p.phase === 'setup' || p.phase === 'ready') {
        warmUp();
        G = null;
        const vs = p.mode === 'vs';
        paint(
          el,
          `<div class="tsetup"><canvas class="rsprev"></canvas>${
            L.onePhone
              ? ''
              : big(p)
                ? teamPanel(p, n, vs)
                : (() => {
                    const Q = (X() && X().KITS) || [],
                      g = (i, s) => {
                        const k = L.pcol && L.pcol[s];
                        if (k) return [k, k];
                        const c = Q[i] || ['#F2559A', '#fff'];
                        return [c[0], c[1]];
                      };
                    return versusLine(
                      n,
                      vs,
                      g(vs ? p.kit.p1 : p.team, 'p1'),
                      g(vs ? p.kit.p2 : p.team, vs ? 'p2' : 'p1'),
                    );
                  })()
          }<h1 class="h1">Retro Soccer</h1><p class="sub">${big(p) ? (vs ? `${esc(tname(p, n, 0))} vs ${esc(tname(p, n, 1))}. Teammates take turns: each chance goes to the next one.` : `${esc(tname(p, n, 0))} vs ${p.opp ? esc(p.opp.name) : 'the computer'}. Everyone takes turns attacking and defending.`) : vs ? `${esc(n.p1)} vs ${esc(n.p2)}. Whoever has the ball attacks, the other defends.${'' /* rsball */}` : `${esc(n.p1)} and ${esc(n.p2)} vs ${p.opp ? esc(p.opp.name) : 'the computer'}. ${esc(n[p.att])} attacks, ${esc(n[p.att === 'p1' ? 'p2' : 'p1'])} defends.`}</p><p class="pill y" style="margin-top:1.4rem">${p.phase === 'ready' ? 'Kick off...' : 'Pick your kit and weather on your phones'}</p>${recHTML(p, n)}</div>`,
        );
        preview(el.querySelector('.rsprev'), vs ? p.kit.p1 : p.team, vs ? p.kit.p2 : p.opp ? p.opp.kit : 1);
        return;
      }
      if (!el.querySelector('#arccv')) {
        el.innerHTML = `<div class="rbtv"><canvas id="arccv"></canvas><div class="rbroles"></div></div>`;
        el.drawnHtml = null;
      }
      const cv = el.querySelector('#arccv');
      if (!G || G.gid !== p.gid) {
        G = newGame(S, cv);
        const kept = place.back(G.gid, G);
        if (kept) {
          Object.assign(G, { last: performance.now(), stickAt: [0, 0], offAt: {}, sig: '', sigAt: 0, sayAt: 0 });
          G.S.stk = [null, null];
          if (G.S.overT) G.S.overT += kept.clock;
        }
        const loop = now => {
          const st = L.state;
          if (!G || !st || !st.pub || st.pub.gid !== G.gid || !cv.isConnected) return;
          const S0 = G.S,
            pb = st.pub,
            dt = Math.min(0.033, (now - G.last) / 1000);
          G.last = now;
          const r = cv.getBoundingClientRect(),
            dpr = Math.min(2, devicePixelRatio || 1),
            A = X().getARS();
          A.k = Math.max(1, r.width) / 100;
          S0.H = r.height / A.k;
          if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) {
            cv.width = Math.round(r.width * dpr);
            cv.height = Math.round(r.height * dpr);
          }
          if (pb.phase === 'play' && !pb.over && !S0.over) {
            [0, 1].forEach(t => {
              if (S0.stk[t] && performance.now() - G.stickAt[t] > 900) S0.stk[t] = null;
            });
            if (S0.ph === 'intro') X().Z.nextChance(S0);
            turnOn(S0);
            humans(S0, pb);
            S0.t += dt;
            X().Z.step(S0, dt);
            turnOn(S0);
            if (S0.final && !S0.overT) S0.overT = performance.now();
            if (S0.overT && performance.now() - S0.overT > 5500) S0.over = true;
          }
          const c = cv.getContext('2d');
          c.setTransform(A.k * dpr, 0, 0, A.k * dpr, 0, 0);
          if (
            window.RetroSoccer3d &&
            window.RetroSoccer3d.frame(el, S0, now, {
              Z: X().Z,
              KITS: X().KITS,
              seats: pb.mode === 'coop' ? [Ps(pb), []] : [mem(pb, 0), mem(pb, 1)],
              up: playing(S0, pb),
            })
          )
            X().Z.view(S0);
          else if (!covered(c, S0.H)) X().Z.draw(c, S0, now);
          if (pb.phase === 'play') {
            watch(S0, pb, names(st));
            sendPlay(S0, pb);
            rolesStrip(el, S0, pb, names(st));
            if (!S0.over && !pb.over) place.keep(G.gid, G);
            if (S0.over && !G.ended) {
              G.ended = true;
              place.done();
              finish(S0, pb, names(st));
            }
          }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
    },
    tvMsg(m) {
      if (m.t !== 'rsin' || !G) return;
      const S = G.S,
        p = L.state && L.state.pub;
      if (!p || S.over) return;
      const Z = X().Z,
        rl = role(S, p, m.s),
        t = teamOf(p, m.s);
      if (m.a === 'pause') {
        S.paused = S.paused ? 0 : 1;
        S.stk = [null, null];
        return;
      }
      if (S.paused) return;
      const PADS = (S.FBW || 400) * 0.5,
        b = { bx: (+m.x || 0) * PADS, by: (+m.y || 0) * PADS },
        now = performance.now() / 1000;
      if (rl === 'att' || rl === 'kick') {
        if (m.a === 'pad' && (m.k === 'd' || m.k === 'm' || m.k === 'u')) Z.hIn(S, t, m.k, b, now);
        if (m.a === 'shoot' && rl === 'att' && Z.hasBall(S, t) && S.ph === 'play') Z.quickShot(S, t);
        if (m.a === 'drib' && rl === 'att' && S.ph === 'play') Z.tvDrib(S, t);
        if (m.a === 'stick') {
          G.stickAt[t] = performance.now();
          const x = +m.x || 0,
            y = +m.y || 0,
            l = Math.hypot(x, y);
          S.stk[t] = l > 0.15 ? { x: x / Math.max(1, l), y: y / Math.max(1, l) } : null;
        }
      }
      if (rl === 'def') {
        if (m.a === 'stick') {
          G.stickAt[t] = performance.now();
          const x = +m.x || 0,
            y = +m.y || 0,
            l = Math.hypot(x, y);
          S.stk[t] = l > 0.15 ? { x: x / Math.max(1, l), y: y / Math.max(1, l) } : null;
        }
        if (m.a === 'slide' && S.ph === 'play') Z.tvSlide(S, t);
        if (m.a === 'switch' && S.ph === 'play') Z.tvSwitch(S, t);
      }
      if (rl === 'keep' && m.a === 'dive' && S.pen && !S.pen.kick && S.pen.dv == null) {
        const v = +m.v;
        S.pen.dv = v < 0 ? -1 : v > 0 ? 1 : 0;
        L.sfx('tick');
      }
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat,
        n = names(S),
        myk = teamOf(p, me) === 0 ? 'p1' : 'p2',
        o = myk === 'p1' ? 'p2' : 'p1',
        R = X(),
        K = R ? R.KITS : [];
      if (!Ps(p).includes(me)) {
        el.dataset.rsm = '';
        return paint(
          el,
          `<div class="waitbox"><b>Watch the TV</b><span>Retro Soccer is on. Join in after this match.</span></div>`,
        );
      }
      const won =
        p.over &&
        p.mode === 'vs' &&
        p.over.winner !== 'tie' &&
        Ps(p).includes(p.over.winner) &&
        teamOf(p, p.over.winner) === teamOf(p, me);
      if (p.over) {
        el.dataset.rsm = '';
        return paint(
          el,
          `<div class="waitbox"><b>${won || p.over.winner === me || p.over.winner === 'coop-win' ? 'Champions!' : p.over.winner === 'coop-lose' ? 'Next time.' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game.'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      }
      if (p.phase === 'setup' && !R) {
        clearTimeout(this.keyTimer);
        this.keyTimer = setTimeout(() => {
          const S2 = L.state;
          if (el.isConnected && S2 && S2.key === 'retrosoccer' && S2.pub && S2.pub.phase === 'setup') this.ph(el, S2);
        }, 250);
      }
      if (p.phase === 'setup') {
        el.dataset.rsm = '';
        const vs = p.mode === 'vs';
        const sw = (cur, block) =>
          `<div class="rskits">${K.map((k, i) => `<button class="${cur === i ? 'on' : ''}" ${block === i ? 'disabled' : ''} style="background:linear-gradient(90deg,${k[0]} 60%,${k[1]} 60%)" data-a="rs-kit" data-v="${i}" aria-label="Kit ${i + 1}"></button>`).join('')}</div>`;
        return paint(
          el,
          `<h1 class="h">Retro Soccer</h1><p class="hs">The match is on the TV. Your phone is the controller.</p>
          <div class="row"><button class="btn ${vs ? '' : 'ghost'}" data-a="rs-mode" data-v="vs">${big(p) ? 'Two teams' : `${esc(n.p1)} vs ${esc(n.p2)}`}</button><button class="btn ${vs ? 'ghost' : ''}" data-a="rs-mode" data-v="coop">Team up vs computer</button></div>
          ${vs && big(p) ? teamsHTML(p, n, me === Ps(p)[0]) : ''}
          <p class="hs">${vs ? (big(p) ? 'Your team kit' : 'Your kit') : 'Team kit'}</p>${vs ? sw(p.kit[myk], p.kit[o]) : sw(p.team, -1)}
          ${vs ? '' : big(p) ? '<p class="note">Everyone takes turns attacking and defending. Your phone wakes up when it is your turn.</p>' : `<p class="hs">Who attacks?</p><div class="row">${['p1', 'p2'].map(s => `<button class="btn ${p.att === s ? '' : 'ghost'}" data-a="rs-att" data-v="${s}">${esc(n[s])}</button>`).join('')}</div><p class="note">The other one defends.</p>`}
          <p class="hs">Weather</p><div class="row" style="flex-wrap:wrap">${['random', 'clear', 'rain', 'snow', 'night'].map(w => `<button class="btn ${p.wx === w ? '' : 'ghost'}" style="flex:1;min-width:0;padding:8px 2px" data-a="rs-wx" data-v="${w}"><i class="wxi ${w}"></i>${w[0].toUpperCase() + w.slice(1)}</button>`).join('')}</div>
          ${recHTML(p, n)}${me === Ps(p)[0] ? '<button class="btn pink" data-a="rs-go" style="margin-top:auto">Start</button>' : `<p class="note" style="margin-top:auto">${esc(n[Ps(p)[0]] || '')} starts the match.</p>`}`,
        );
      }
      if (p.phase === 'ready') {
        el.dataset.rsm = '';
        return paint(
          el,
          `<div class="waitbox turnbox"><svg class="turnph" viewBox="0 0 200 200" aria-hidden="true"><path d="M150 34a78 78 0 0 1 22 82" fill="none" stroke="#F2559A" stroke-width="9" stroke-linecap="round"/><path d="M156 104l15 18 17-16" fill="none" stroke="#F2559A" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 166a78 78 0 0 1-22-82" fill="none" stroke="#F2559A" stroke-width="9" stroke-linecap="round"/><path d="M44 96L29 78 12 94" fill="none" stroke="#F2559A" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><g class="tph"><rect x="66" y="42" width="68" height="116" rx="14" fill="#2A2D3A"/><rect x="73" y="52" width="54" height="94" rx="6" fill="#58B948"/><path d="M73 99h54M100 88a11 11 0 1 1 0 22 11 11 0 0 1 0-22M86 52v10h28V52M86 146v-10h28v10" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="100" cy="152" r="2.4" fill="#fff"/></g></svg><b>Best with your phone sideways</b><span>${big(p) ? 'Teammates take turns. Your phone wakes up when it is your turn: attack with the pad on the left, defend with the stick.' : p.mode === 'vs' ? 'Whoever has the ball attacks: drag on the left to pass or shoot. The other defends with the stick.' : `${esc(n[p.att])} attacks. ${esc(n[p.att === 'p1' ? 'p2' : 'p1'])} defends.`}</span></div>`,
        );
      }
      const lv = p.live || {},
        t = teamOf(p, me);
      const rl = !lv.ph
        ? 'watch'
        : lv.rl
          ? lv.rl[me] || 'watch'
          : (() => {
              const at = lv.at;
              if (lv.ph === 'pen' && lv.pen) {
                const kt = lv.pen.t;
                if (p.mode === 'coop')
                  return kt === 0 ? (me === p.att ? 'kick' : 'watch') : me === p.att ? 'watch' : 'keep';
                return kt === t ? 'kick' : 'keep';
              }
              if (p.mode === 'coop') {
                if (at === 0) return me === p.att ? 'att' : 'watch';
                return me === p.att ? 'watch' : 'def';
              }
              return at === t ? 'att' : 'def';
            })();
      const live = lv.ph === 'play' || lv.ph === 'pen' || lv.ph === 'pre',
        mode = live ? rl : 'watch';
      el.classList.toggle('rbblu', t === 0);
      if (!el.querySelector('.nes')) {
        el.drawnHtml = null;
        el.innerHTML = `<div class="nes"><div class="nesbar"><span class="rbt"><i class="rbdot a"></i><b class="rbna"></b><em class="rbpa"></em></span><span class="rbt"><i class="rbdot b"></i><b class="rbnb"></b><em class="rbpb"></em></span><span class="rbq"></span><span class="rbdd"></span></div>
          <div class="sn ii"><div class="iib"><i class="tabs"><b></b><b></b><b></b><b></b></i>
            <div class="snL"><canvas></canvas><div class="stk"><i class="ring"></i><i class="knob"></i></div><small class="dlab"></small></div>
            <i class="tri"></i>
            <div class="nesM"><div class="pm"><i>−</i><i>+</i></div><div class="lcd"><div class="nesrole"><b class="rbrole"></b><span class="rbwho"></span></div><div class="brand">RETRO SOCCER<small>LAVI GAMES</small></div><div class="neshint"></div><span class="rbres"></span></div>
              <div class="snss"><span data-s="sel"><i></i>▸ SELECT</span><span data-s="start"><i></i>▸ START</span></div><div class="rbhelp"></div></div>
            <div class="snR"><div class="sndisc">
              <div class="sb x"><button class="nx" data-k="x"><i>X</i><small class="lx"></small></button></div>
              <div class="sb y"><button class="ny" data-k="y"><i>Y</i><small class="ly"></small></button></div>
              <div class="sb a"><button class="na" data-k="a"><i>A</i><small class="la"></small></button></div>
              <div class="sb b"><button class="nb" data-k="b"><i>B</i><small class="lb"></small></button></div>
            </div><i class="grill"><b></b><b></b><b></b><b></b><b></b></i></div>
          </div></div></div>`;
        bind(el);
      }
      el.dataset.rsm = mode;
      const set = (sel, v, prop) => {
        const e = el.querySelector(sel);
        if (e && e[prop || 'textContent'] !== v) e[prop || 'textContent'] = v;
      };
      if (lv.a) {
        set('.rbna', lv.a[0]);
        set('.rbpa', String(lv.a[1]));
        set('.rbnb', lv.b[0]);
        set('.rbpb', String(lv.b[1]));
        const da = el.querySelector('.rbdot.a'),
          db = el.querySelector('.rbdot.b');
        if (da) da.style.background = lv.a[2];
        if (db) db.style.background = lv.b[2];
      }
      set('.rbq', lv.min != null ? `${lv.min}'` : '');
      set('.rbdd', lv.wx && lv.wx !== 'clear' ? lv.wx.toUpperCase() : '');
      const kit = (p.mode === 'vs' && t === 1 ? lv.k1 : lv.k0) || ['#1D4ED8', '#fff', '#1D4ED8'],
        lum = h => {
          const v = parseInt(String(h).slice(1), 16);
          return (((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255;
        };
      const tm = lum(kit[0]) > 0.16 ? kit[0] : '#2A62E8',
        c = el.querySelector('.nes');
      if (c) {
        c.style.setProperty('--tm', tm);
        c.style.setProperty('--tm2', kit[1]);
        c.style.setProperty('--tmt', lum(tm) > 0.55 ? '#1b1b1b' : '#fff');
      }
      set(
        '.rbrole',
        { att: 'YOUR BALL', def: 'DEFENSE', kick: 'PENALTY', keep: 'IN GOAL', watch: 'WATCH THE TV' }[mode],
      );
      set('.rbwho', mode === 'att' ? lv.cn || '' : mode === 'def' ? (lv.sel ? lv.sel[t] || '' : '') : '');
      set('.rbres', lv.pz ? 'PAUSED: START to play' : lv.res || '');
      const J = {
        att: [
          'SHOOT',
          'DRIBBLE',
          'Drag on the left toward a teammate or the goal and let go. Longer = harder.',
          'AIM',
          '',
          '',
        ],
        def: ['SLIDE', 'SWITCH', 'Stick moves your player. A slides at the ball. Not from behind!', 'MOVE', '', ''],
        kick: ['', '', 'Drag on the left toward the goal and let go. Too hard goes over.', 'AIM', '', ''],
        keep: ['MIDDLE', 'DOWN', 'Pick where to dive before the kick.', '', 'UP', ''],
        watch: [
          '',
          '',
          lv.ph === 'after' || lv.ph === 'half'
            ? 'Watch the TV'
            : 'Watch the TV. Your phone wakes up when it is your turn.',
          '',
          '',
          '',
        ],
      };
      const k = J[mode] || J.watch;
      set('.la', k[0]);
      set('.lb', k[1]);
      set('.neshint', k[2]);
      set('.dlab', k[3]);
      set('.lx', k[4]);
      set('.ly', k[5]);
      const Xb = el.querySelector('.nx'),
        Yb = el.querySelector('.ny'),
        A = el.querySelector('.na'),
        B = el.querySelector('.nb');
      if (Xb) Xb.disabled = !k[4];
      if (Yb) Yb.disabled = !k[5];
      if (A) A.disabled = !k[0];
      if (B) B.disabled = !k[1];
      if (mode === 'keep' && lv.pen && lv.pen.dv != null)
        ['nx', 'na', 'nb'].forEach((cl, i) => {
          const b = el.querySelector('.' + cl);
          if (b) b.classList.toggle('sel', lv.pen.dv === [-1, 0, 1][i]);
        });
      else
        ['nx', 'na', 'nb'].forEach(cl => {
          const b = el.querySelector('.' + cl);
          if (b) b.classList.remove('sel');
        });
      const sl = el.querySelector('.snL');
      sl.classList.toggle('off', !k[3]);
      sl.dataset.k = mode === 'def' ? 'stick' : mode === 'att' || mode === 'kick' ? 'aim' : '';
      if (lv.res && lv.res !== el._res) {
        const big = /GOAL|RED|PENALT/.test(lv.res);
        hap(big ? 'big' : 'mid');
        if (big) {
          const nn = el.querySelector('.nes');
          nn.classList.remove('flash');
          void nn.offsetWidth;
          nn.classList.add('flash');
        }
      }
      el._res = lv.res;
      el.querySelector('.nes').classList.toggle('kick', mode === 'kick' || mode === 'keep');
    },
    act(a, b, S) {
      if (a === 'rs-mode') L.g('mode', { v: b.dataset.v });
      if (a === 'rs-kit') L.g('kit', { v: +b.dataset.v });
      if (a === 'rs-att') L.g('att', { v: b.dataset.v });
      if (a === 'rs-go') L.g('go');
      if (a === 'rs-side') L.g('side', { v: b.dataset.v });
      if (a === 'rs-wx') L.g('wx', { v: b.dataset.v });
    },
  });
  let hsw = null,
    wake = null;
  function hap(kind) {
    if (window.PhoneBuzz) {
      PhoneBuzz.play({ tick: 'light', tap: 'light', mid: 'medium', big: 'burst' }[kind] || 'light');
      return;
    }
    const pat = { tick: 6, tap: 10, mid: 22, big: [35, 50, 35, 50, 60] }[kind] || 10;
    if (navigator.vibrate) {
      navigator.vibrate(pat);
      return;
    }
    attempt(() => {
      if (!hsw) {
        hsw = document.createElement('label');
        hsw.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';
        const i = document.createElement('input');
        i.type = 'checkbox';
        i.setAttribute('switch', '');
        hsw.appendChild(i);
        document.body.appendChild(hsw);
      }
      const n = kind === 'big' ? 3 : kind === 'mid' ? 2 : 1;
      for (let j = 0; j < n; j++) setTimeout(() => hsw.click(), j * 70);
    });
  }
  const keepAwake = () => {
    attempt(() => {
      if (navigator.wakeLock && !wake && document.visibilityState === 'visible')
        navigator.wakeLock
          .request('screen')
          .then(w => {
            wake = w;
            w.addEventListener('release', () => {
              wake = null;
            });
          })
          .catch(() => {});
    });
  };
  document.addEventListener('visibilitychange', () => {
    if (document.querySelector('.nes')) keepAwake();
  });
  const rotd = () => {
    return matchMedia('(orientation: portrait)').matches;
  };
  function helpHTML(m) {
    const rows =
      m === 'def'
        ? [
            ['Stick', 'move your player'],
            ['A', 'slide tackle at the ball (from the side or front; from behind is a foul)'],
            ['B', 'switch to another player'],
          ]
        : m === 'att'
          ? [
              ['Drag on the left', 'toward a teammate or the goal, then let go. Longer = harder'],
              ['A', 'quick shot'],
              ['B', 'dribble forward past a man'],
            ]
          : m === 'kick'
            ? [['Drag on the left', 'toward the goal and let go']]
            : m === 'keep'
              ? [['X / A / B', 'dive up, stay in the middle, or dive down']]
              : [['', 'Watch the TV. Your phone wakes up when it is your turn.']];
    return `<b>CONTROLS</b>${rows.map(([a, b]) => `<div>${a ? `<em>${esc(a)}</em>` : ''}<span>${esc(b)}</span></div>`).join('')}<div><em>START</em><span>pause the game for everyone</span></div><small>tap to close</small>`;
  }
  function bind(el) {
    keepAwake();
    const mode = () => el.dataset.rsm || '';
    const fire = k => {
      const m = mode();
      hap('tap');
      L.sfx('tick');
      if (m === 'att') {
        if (k === 'a') L.g('shoot');
        if (k === 'b') L.g('drib');
      }
      if (m === 'def') {
        if (k === 'a') L.g('slide');
        if (k === 'b') L.g('switch');
      }
      if (m === 'keep') {
        if (k === 'x') L.g('dive', { v: -1 });
        if (k === 'a') L.g('dive', { v: 0 });
        if (k === 'b') L.g('dive', { v: 1 });
      }
    };
    el.querySelectorAll('.snss span').forEach(b =>
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        hap('tap');
        if (b.dataset.s === 'start') L.g('pause');
        else {
          const h = el.querySelector('.rbhelp');
          h.innerHTML = helpHTML(mode());
          el.querySelector('.nes').classList.toggle('help');
        }
      }),
    );
    el.querySelector('.rbhelp').addEventListener('pointerdown', e => {
      e.preventDefault();
      el.querySelector('.nes').classList.remove('help');
    });
    el.querySelectorAll('.sb button').forEach(b =>
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (b.disabled) return;
        b.classList.add('dn');
        fire(b.dataset.k);
      }),
    );
    el.querySelectorAll('.sb button').forEach(b =>
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t =>
        b.addEventListener(t, () => b.classList.remove('dn')),
      ),
    );
    const z = el.querySelector('.snL'),
      cv = z.querySelector('canvas'),
      stk = z.querySelector('.stk'),
      knob = z.querySelector('.knob');
    let id = null,
      o = null,
      p0 = null,
      last = 0,
      kind = '';
    const loc = e => {
      const r = z.getBoundingClientRect(),
        w = z.offsetWidth,
        h = z.offsetHeight;
      return rotd()
        ? { px: e.clientY - r.top, py: r.right - e.clientX, w, h }
        : { px: e.clientX - r.left, py: e.clientY - r.top, w, h };
    };
    const nrm = q => ({ x: +(q.px / q.w).toFixed(4), y: +(q.py / q.w).toFixed(4) });
    const placeStick = (x, y) => {
      stk.style.left = x + 'px';
      stk.style.top = y + 'px';
    };
    const draw = q => {
      const r = { width: z.offsetWidth, height: z.offsetHeight },
        dpr = devicePixelRatio || 1;
      if (cv.width !== Math.round(r.width * dpr)) {
        cv.width = Math.round(r.width * dpr);
        cv.height = Math.round(r.height * dpr);
      }
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, r.width, r.height);
      if (!q || !p0) return;
      const ax = p0.px,
        ay = p0.py,
        dx = q.px - ax,
        dy = q.py - ay,
        l = Math.hypot(dx, dy);
      if (l < 5) return;
      const k = Math.min(1, l / (r.width * 0.5)),
        tx = ax + (dx / l) * (30 + 70 * k),
        ty = ay + (dy / l) * (30 + 70 * k);
      c.strokeStyle = '#1E8E3E';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(ax, ay);
      c.lineTo(tx, ty);
      c.stroke();
      const an = Math.atan2(ty - ay, tx - ax);
      c.fillStyle = '#1E8E3E';
      c.beginPath();
      c.moveTo(tx + Math.cos(an) * 11, ty + Math.sin(an) * 11);
      c.lineTo(tx + Math.cos(an + 2.4) * 12, ty + Math.sin(an + 2.4) * 12);
      c.lineTo(tx + Math.cos(an - 2.4) * 12, ty + Math.sin(an - 2.4) * 12);
      c.fill();
      const bw = r.width * 0.5,
        bx = r.width / 2 - bw / 2,
        by = r.height * 0.86;
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.fillRect(bx, by, bw, 7);
      c.fillStyle = k > 0.86 ? '#D3202E' : '#FF6FAE';
      c.fillRect(bx, by, bw * k, 7);
    };
    z.addEventListener('pointerdown', e => {
      kind = z.dataset.k || '';
      if (!kind) return;
      e.preventDefault();
      id = e.pointerId;
      L.holdPointer(z, id);
      const q = loc(e);
      hap('tap');
      if (kind === 'stick') {
        o = q;
        placeStick(q.px, q.py);
        z.classList.add('on');
        knob.style.transform = '';
        z._sv = { x: 0, y: 0 };
        L.g('stick', z._sv);
        clearInterval(z._hb);
        z._hb = setInterval(() => {
          if (id != null && z._sv) L.g('stick', z._sv);
        }, 250);
      } else {
        p0 = q;
        z.classList.add('on');
        L.g('pad', Object.assign({ k: 'd' }, nrm(q)));
      }
    });
    z.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      const q = loc(e),
        t = performance.now();
      if (kind === 'stick') {
        const R = Math.min(q.w, q.h) * 0.26;
        let x = (q.px - o.px) / R,
          y = (q.py - o.py) / R;
        const l = Math.hypot(x, y);
        if (l > 1) {
          x /= l;
          y /= l;
        }
        knob.style.transform = `translate(${x * R * 0.62}px,${y * R * 0.62}px)`;
        const edge = Math.hypot(x, y) > 0.95;
        if (edge && !z._edge) hap('tick');
        z._edge = edge;
        z._sv = { x: +x.toFixed(2), y: +y.toFixed(2) };
        if (t - last < 60) return;
        last = t;
        L.g('stick', z._sv);
      } else {
        draw(q);
        if (t - last < 33) return;
        last = t;
        L.g('pad', Object.assign({ k: 'm' }, nrm(q)));
      }
    });
    const up = e => {
      if (e.pointerId !== id) return;
      id = null;
      const q = loc(e);
      z.classList.remove('on');
      if (kind === 'stick') {
        clearInterval(z._hb);
        z._sv = null;
        knob.style.transform = '';
        stk.style.left = '';
        stk.style.top = '';
        L.g('stick', { x: 0, y: 0 });
      } else {
        L.g('pad', Object.assign({ k: 'm' }, nrm(q)));
        L.g('pad', Object.assign({ k: 'u' }, nrm(q)));
        if (p0 && Math.hypot(q.px - p0.px, q.py - p0.py) > 14) hap('mid');
        p0 = null;
        draw(null);
      }
    };
    z.addEventListener('pointerup', up);
    z.addEventListener('pointercancel', up);
  }
})();
