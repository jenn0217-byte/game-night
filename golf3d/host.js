/*
 * 3D Mini Golf on one phone: the TV mini golf (same courses, rules and 3D look) runs right here, no
 * TV needed. The TV game's own rules module (GOLF_SRV, wrapped from server/games/tvgolf.js) runs in
 * the page; the TV view draws the course; touch controls on the same screen take the place of the
 * phone remote. Solo, vs bots, or pass-and-play.
 */
(function () {
  'use strict';
  const Q = new URLSearchParams(window.G3DQ || location.search),
    PAR = (() => {
      try {
        return parent !== window && parent.document ? parent : null;
      } catch (_) {
        return null;
      }
    })();
  const ME = /^p[1-8]$/.test(Q.get('me') || '') ? Q.get('me') : 'p1';
  const PASS = (Q.get('pass') || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
      .slice(0, 3),
    BOTN = ['Mochi', 'Pickles', 'Waffles']; /* same computer players and looks as every other game */
  const BOTLOOK = {
    Mochi: {
      skin: 3,
      face: 3,
      fw: 0.95,
      blush: 1,
      blc: 0,
      freck: 0,
      mole: 0,
      dimp: 0,
      paint: 0,
      hb: 1,
      hf: 11,
      hc: 9,
      flip: 0,
      streak: 0,
      hacc: 0,
      haccc: 0,
      eye: 2,
      ec: 5,
      es: 1.02,
      ey: 0,
      eg: 23,
      et: 0,
      shadow: 0,
      brow: 4,
      bw: 1,
      by: 0,
      bc: -1,
      nose: 2,
      ns: 1,
      ny: 0,
      mouth: 5,
      lc: 3,
      ms: 1,
      my: 0,
      fh: 0,
      gl: 0,
      gc: 0,
      ear: 0,
      nring: 0,
      top: 0,
      tc: 15,
      tc2: 9,
      bot: 0,
      pc: 4,
      shoe: 14,
      h: 1,
      b: 1,
      hat: 0,
      hatc: 0,
      win: 'cheer',
      lose: 'pout',
      ew: 1,
      bs: 1,
      bg: 0,
      bt: 0,
      mw: 1,
      gs: 1,
      gy: 0,
    },
    Pickles: {
      skin: 9,
      face: 2,
      fw: 0.94,
      blush: 0,
      blc: 1,
      freck: 0,
      mole: 0,
      dimp: 0,
      paint: 0,
      hb: 1,
      hf: 3,
      hc: 2,
      flip: 0,
      streak: 0,
      hacc: 0,
      haccc: 0,
      eye: 0,
      ec: 4,
      es: 1.06,
      ey: 0,
      eg: 23,
      et: 0,
      shadow: 0,
      brow: 2,
      bw: 1,
      by: 0,
      bc: -1,
      nose: 3,
      ns: 1,
      ny: 0,
      mouth: 5,
      lc: 2,
      ms: 1,
      my: 0,
      fh: 3,
      gl: 0,
      gc: 0,
      ear: 0,
      nring: 0,
      top: 0,
      tc: 10,
      tc2: 6,
      bot: 0,
      pc: 9,
      shoe: 11,
      h: 1,
      b: 1,
      hat: 0,
      hatc: 0,
      win: 'cheer',
      lose: 'pout',
      ew: 1,
      bs: 1,
      bg: 0,
      bt: 0,
      mw: 1,
      gs: 1,
      gy: 0,
    },
    Waffles: {
      skin: 2,
      face: 5,
      fw: 0.98,
      blush: 1,
      blc: 3,
      freck: 0,
      mole: 0,
      dimp: 0,
      paint: 0,
      hb: 5,
      hf: 7,
      hc: 5,
      flip: 0,
      streak: 0,
      hacc: 0,
      haccc: 0,
      eye: 0,
      ec: 8,
      es: 1.04,
      ey: 0,
      eg: 25,
      et: 0,
      shadow: 0,
      brow: 1,
      bw: 1,
      by: 0,
      bc: -1,
      nose: 4,
      ns: 1,
      ny: 0,
      mouth: 1,
      lc: 7,
      ms: 1,
      my: 0,
      fh: 0,
      gl: 0,
      gc: 0,
      ear: 0,
      nring: 0,
      top: 0,
      tc: 1,
      tc2: 10,
      bot: 0,
      pc: 9,
      shoe: 1,
      h: 1,
      b: 1,
      hat: 0,
      hatc: 0,
      win: 'cheer',
      lose: 'pout',
      ew: 1,
      bs: 1,
      bg: 0,
      bt: 0,
      mw: 1,
      gs: 1,
      gy: 0,
    },
  };
  let NB = Math.max(
    0,
    Math.min(3, Q.get('bots') != null ? +Q.get('bots') || 0 : +(localStorage.getItem('g3d-bots') || 1)),
  );
  const names = { [ME]: Q.get('name') || (ME === 'p2' ? 'Player 2' : ME === 'p1' ? 'Player 1' : 'You') },
    humans = new Set([ME]);
  let P = [ME];
  function cast() {
    // you, anyone passing the phone, then the bots
    const free = ['p3', 'p4', 'p5', 'p6', 'p7', 'p8'].filter(s => s !== ME);
    P = [ME];
    for (const n of PASS) {
      const s = free.shift();
      P.push(s);
      names[s] = n;
      humans.add(s);
    }
    for (let i = 0; i < NB && P.length < 4; i++) {
      const s = free.shift();
      P.push(s);
      names[s] = BOTN[i];
      if (window.chars) window.chars[s] = Object.assign({}, BOTLOOK[BOTN[i]]);
    }
    ctx.players = P;
  }
  // guests and bots get the shared guest looks
  try {
    const C = PAR && (PAR.CH || PAR.GNCH);
    if (C && C.get) {
      window.chars = {};
      for (const s of ['p1', 'p2']) {
        try {
          const v = C.get(s);
          if (v) window.chars[s] = JSON.parse(JSON.stringify(v));
        } catch (error) {
          report(error);
        }
      }
    }
  } catch (error) {
    report(error);
  }
  window.chars = window.chars || {};
  for (const s of P) {
    const k = BOTN.indexOf(names[s]);
    if (k >= 0 && !humans.has(s)) window.chars[s] = Object.assign({}, BOTLOOK[BOTN[k]]);
  }
  window.realCharacters = null;
  L.names = window.seatNames = names;
  try {
    L.applyCols(window.chars);
  } catch (error) {
    report(error);
  }
  const cols = {
    p1: L.pcol.p1,
    p2: L.pcol.p2,
    p3: '#FFB020',
    p4: '#2DBE8C',
    p5: '#8B5CF6',
    p6: '#36A7C9',
    p7: '#C2452D',
    p8: '#6B7189',
  };
  try {
    const pc = Q.get('col');
    if (pc && /^#[0-9a-f]{6}$/i.test(pc)) cols[ME] = pc;
  } catch (error) {
    report(error);
  }
  if (ME === 'p1' || ME === 'p2') {
    const o = cols[ME === 'p1' ? 'p2' : 'p1'];
    if (o && String(o).toLowerCase() !== String(cols[ME]).toLowerCase()) {
      cols.p3 = L.pcol.p3 = o;
      document.documentElement.style.setProperty('--p3', o);
    }
  }
  for (const s of P) {
    L.pcol[s] = cols[s];
    document.documentElement.style.setProperty('--' + s, cols[s]);
  }

  /* the rules, running here (same code as the TV server) */
  const G = window.GOLF_SRV,
    keep = window.LaviKeep('golf'),
    KEPT = () => ({ st, over });
  let st = null,
    v = 0,
    over = null;
  const ctx = {
    saved: {
      seen: (() => {
        try {
          return JSON.parse(localStorage.getItem('g3d-seen') || '{}');
        } catch (_) {
          return {};
        }
      })(),
    },
    persist() {
      try {
        localStorage.setItem('g3d-seen', JSON.stringify(ctx.saved.seen));
      } catch (error) {
        report(error);
      }
    },
    names,
    players: P,
    isOn: s => humans.has(s),
    isBot: s => !humans.has(s),
    lavi() {},
    rng: () => 0.25 + Math.random() * 0.2 /* bots putt about par */,
    after(ms, fn, who) {
      if (who && who === ME) {
        keep.later(() => {
          if (st && typeof st.dl === 'number') st.dl = Date.now() + 9e6;
        });
        return 0;
      }
      /* nobody is waiting on one phone: your turn never plays itself */ if (ms === 6000) ms = 1700;
      /* bots putt sooner */ const gid = st && st.gid;
      return keep.after(ms, () => {
        if (!st || st.gid !== gid) return;
        try {
          fn();
        } catch (e) {
          console.error(e);
        }
        push();
      });
    },
    cancel(t) {
      keep.cancel(t);
    },
    finish(w, sum, hl) {
      if (st.over) return;
      st.over = over = { winner: w, summary: sum || '', at: Date.now(), highlights: (hl || []).slice(0, 4) };
      keep.done();
      if (!keep.replaying) keep.out(sendResult);
    },
    toTV(m) {
      keep.out(() => {
        try {
          GameViews.tvgolf.tvMsg(m, S());
        } catch (error) {
          report(error);
        }
      });
    },
    toSeat() {},
    toAll() {},
    push() {
      push();
    },
  };
  cast();
  const S = () => ({
    t: 'state',
    key: 'tvgolf',
    screen: 'game',
    now: Date.now(),
    v,
    names,
    seats: Object.fromEntries(
      P.map(s => [s, { on: true, name: names[s], col: cols[s], bot: !humans.has(s) || undefined }]),
    ),
    chars: Object.assign({ cols }, window.chars),
    me: cur(),
    pub: st ? G.pub(st) : null,
    gover: over ? { gid: st.gid, at: over.at } : null,
  });
  const cur = () => {
    if (!st) return ME;
    const p = G.pub(st);
    const c = p.P[p.cur];
    return humans.has(c) ? c : L.seat || ME;
  };
  window.Golf3D = { st: () => st, S, P, names };

  /* inputs from the TV game's phone code (L.g) go straight into the rules */
  L.send = m => {
    if (!st || !m || m.t !== 'g') return;
    const seat = m.seat || cur();
    const x = Object.assign({}, m);
    delete x.t;
    keep.do('tap', [seat, x]);
    if (x.a !== 'dir' && x.a !== 'hold') push();
  };
  L.g = (a, x) => L.send(Object.assign({ t: 'g', a }, x || {}));
  L.live = L.g;

  /* screens */
  const tvEl = document.getElementById('tvstage'),
    phEl = document.getElementById('gm');
  let pq = false;
  function push() {
    v++;
    if (pq || keep.replaying) return;
    pq = true;
    requestAnimationFrame(() => {
      pq = false;
      render();
    });
  }
  function render() {
    const s = S();
    L.state = s;
    L.seat = s.me;
    try {
      GameViews.tvgolf.tv(tvEl, s);
    } catch (e) {
      console.error('tv', e);
    }
    if (over) return showOver(s);
    try {
      renderPad(s);
    } catch (e) {
      console.error('pad', e);
    }
  }

  /* touch controls: the TV game's own phone remote (map, turn arrows, hold-and-swing / swipe pad) in a drawer at the bottom */
  function renderPad(s) {
    const p = s.pub;
    if (!p) return;
    const c = p.P[p.cur],
      mine = humans.has(c);
    document.body.dataset.ph = p.phase;
    document.body.dataset.course = p.course;
    document.body.dataset.mine = mine ? 1 : 0;
    if (p.phase === 'setup') {
      phEl.dataset.g = 'setup';
      return setupCard(s);
    }
    if (mine && humans.size > 1 && p.phase === 'aim' && L.seat !== c) L.seat = c;
    if (mine && p.phase === 'aim') return GP() ? gpPad(s, c) : aimPad(s, c);
    if (mine && p.phase === 'hole') {
      phEl.dataset.g = 'hole';
      return paintIf(
        phEl,
        `<div class="g3bar"><b>Hole ${p.hole.no}: ${L.esc(p.hole.name)}</b><span>Par ${p.hole.par}</span><button class="btn pink" data-g3="skip">Ready</button></div>`,
      );
    }
    phEl.dataset.g = 'wait';
    paintIf(
      phEl,
      `<div class="g3bar"><b>${p.phase === 'card' ? 'Scorecard' : !mine ? L.esc(names[c]) + ' is putting' : 'Rolling…'}</b><span>Hole ${p.hole.no} of ${p.n} · Par ${p.hole.par}</span></div>`,
    );
  }
  /*
   * aiming on the same screen: slide a finger left/right on the course to turn, pull the ball pad
   * down to swing back, let go to putt
   */
  let AIM = null;
  function aimPad(s, c) {
    const p = s.pub,
      key = p.hi + ':' + p.cur + ':' + p.k;
    if (phEl.dataset.g === 'aim' && phEl.__key === key) return;
    phEl.dataset.g = 'aim';
    phEl.__key = key;
    phEl.__h = null;

    phEl.innerHTML = `<div class="g3aim"><div class="g3tip">${humans.size > 1 ? `<b style="color:${cols[c]}">${L.esc(names[c])}</b> · ` : ''}Slide left or right to aim</div>
      <div class="g3pull"><div class="g3meter"><i></i></div><div class="g3knob"><span>PULL<br>DOWN</span></div><em>Pull down, let go to putt</em></div>
      <div class="g3turn"><button data-g3t="-1">◀</button><button data-g3t="1">▶</button></div></div>`;
    AIM = { dir: p.aim != null ? p.aim : 0, seat: c, sent: 0, pend: 0 };
    const pull = phEl.querySelector('.g3pull'),
      knob = pull.querySelector('.g3knob'),
      meter = pull.querySelector('.g3meter i'),
      MAXP = Math.max(120, innerHeight * 0.26);
    let pd = null;
    pull.addEventListener('pointerdown', e => {
      e.preventDefault();
      try {
        pull.setPointerCapture(e.pointerId);
      } catch (error) {
        report(error);
      }
      pd = { y: e.clientY, x: e.clientX, f: 0 };
      L.g('hold', { on: 1, arm: 0, seat: c });
      try {
        L.buzz(8);
      } catch (error) {
        report(error);
      }
    });
    pull.addEventListener('pointermove', e => {
      if (!pd) return;
      const d = Math.max(0, e.clientY - pd.y),
        f = Math.min(1, d / MAXP);
      pd.f = f;
      knob.style.transform = `translateY(${Math.min(d, MAXP) * 0.55}px)`;
      meter.style.height = (f * 100).toFixed(0) + '%';
      meter.style.background = f > 0.8 ? '#ff5e5e' : f > 0.5 ? '#FFD447' : '#3DD68C';
      const t = performance.now();
      if (t - (pd.t || 0) > 60) {
        pd.t = t;
        L.g('hold', { on: 1, arm: Math.round(f * 70), seat: c });
      }
    });
    const up = e => {
      if (!pd) return;
      const f = pd.f;
      pd = null;
      knob.style.transform = '';
      meter.style.height = '0%';
      if (f < 0.06) {
        L.g('hold', { on: 0, seat: c });
        return;
      }
      try {
        L.buzz(18);
      } catch (error) {
        report(error);
      }
      L.g('putt', { speed: Math.round(f * 100) / 100, line: 0, how: 'swipe', seat: c });
    };
    pull.addEventListener('pointerup', up);
    pull.addEventListener('pointercancel', e => {
      if (pd) pd.f = 0;
      up(e);
    });
    phEl.querySelectorAll('[data-g3t]').forEach(btn => {
      let iv = 0;
      const stop = () => clearInterval(iv);
      btn.addEventListener('pointerdown', e => {
        e.preventDefault();
        const k = +btn.dataset.g3t;
        turn(k * 0.012);
        iv = setInterval(() => turn(k * 0.02), 40);
      });
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointercancel', stop);
      btn.addEventListener('pointerleave', stop);
    });
  }
  /*
   * Pull back anywhere on the course and let go: the shot goes the other way, the longer the pull the
   * harder (dotted line + power ring show it). Off: window.__gp = 0 (old aim buttons + pull knob).
   */
  const GP = () => (window.__gp != null ? !!+window.__gp : true);
  let GPD = null;
  try {
    if (GP()) document.documentElement.classList.add('gpm');
  } catch (error) {
    report(error);
  }
  function gpPad(s, c) {
    const p = s.pub,
      key = p.hi + ':' + p.cur + ':' + p.k;
    if (phEl.dataset.g === 'gp' && phEl.__key === key) return;
    phEl.dataset.g = 'gp';
    phEl.__key = key;
    phEl.__h = null;
    const tipN = +(localStorage.gpTipN || 0);
    phEl.innerHTML = `<div class="gptip"${tipN >= 3 && humans.size < 2 ? ' style="display:none"' : ''}>${humans.size > 1 ? `<b style="color:${cols[c]}">${L.esc(names[c])}</b> · ` : ''}Pull back anywhere, let go to putt</div><div class="gpring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="bg"/><circle cx="50" cy="50" r="42" class="fg" pathLength="100"/></svg></div><div class="gpfing"></div>`;
    AIM = { dir: p.aim != null ? p.aim : 0, seat: c, sent: 0, pend: 0 };
  }
  function gpBallXY() {
    const W = window.currentWorld && window.currentWorld();
    if (!W || !W.ball) return null;
    const v = W.ball.position.clone().project(W.cam),
      r = W.cv.getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  }
  function gpGround(x, y) {
    const W = window.currentWorld && window.currentWorld();
    if (!W) return null;
    const r = W.cv.getBoundingClientRect(),
      T = W.T,
      v = new T.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1),
      rc = new T.Raycaster();
    rc.setFromCamera(v, W.cam);
    const pl = new T.Plane(new T.Vector3(0, 1, 0), -W.ball.position.y),
      o = new T.Vector3();
    return rc.ray.intersectPlane(pl, o) ? o : null;
  }
  {
    const MAXP = () => Math.max(110, Math.min(innerWidth, innerHeight) * 0.42);
    const show = (on, f, x, y) => {
      const ring = phEl.querySelector('.gpring'),
        fg = ring && ring.querySelector('.fg'),
        fi = phEl.querySelector('.gpfing');
      if (!ring) return;
      const b = gpBallXY();
      ring.style.opacity = on ? 1 : 0;
      if (b) {
        ring.style.left = b[0] + 'px';
        ring.style.top = b[1] + 'px';
      }
      if (fg) {
        fg.style.strokeDasharray = `${(f * 100).toFixed(1)} 100`;
        fg.style.stroke = f > 0.85 ? '#FF5E7E' : f > 0.55 ? '#FFD447' : '#7CF0A8';
      }
      if (fi) {
        fi.style.opacity = on ? 1 : 0;
        if (x != null) {
          fi.style.left = x + 'px';
          fi.style.top = y + 'px';
        }
      }
    };
    addEventListener(
      'pointerdown',
      e => {
        if (
          !GP() ||
          phEl.dataset.g !== 'gp' ||
          document.body.dataset.mine !== '1' ||
          e.target.closest('button,.g3set,.g3over')
        )
          return;
        e.preventDefault();
        GPD = { x: e.clientX, y: e.clientY, f: 0, id: e.pointerId };
        try {
          L.buzz(6);
        } catch (error) {
          report(error);
        }
        show(1, 0, e.clientX, e.clientY);
      },
      { passive: false },
    );
    addEventListener('pointermove', e => {
      if (!GPD || e.pointerId !== GPD.id) return;
      const dx = GPD.x - e.clientX,
        dy = GPD.y - e.clientY,
        d = Math.hypot(dx, dy),
        f = Math.min(1, d / MAXP());
      GPD.f = f;
      const W = window.currentWorld && window.currentWorld();
      if (W) W.gpPow = f;
      if (d > 8) {
        const b = gpBallXY();
        if (b) {
          const a = gpGround(b[0], b[1]),
            t2 = gpGround(b[0] + (dx / d) * 80, b[1] + (dy / d) * 80);
          if (a && t2) {
            const hx = t2.x - a.x,
              hy = -(t2.z - a.z);
            if (AIM) {
              AIM.dir = Math.atan2(hx, hy);
              if (W) {
                W.dir = AIM.dir;
                W.liveDir = true;
              }
              turn(0);
            }
          }
        }
      }
      if (f > 0.98 && !GPD.full) {
        GPD.full = 1;
        try {
          L.buzz(10);
        } catch (error) {
          report(error);
        }
      }
      show(1, f, e.clientX, e.clientY);
    });
    const up = e => {
      if (!GPD || e.pointerId !== GPD.id) return;
      const f = GPD.f;
      GPD = null;
      show(0, 0);
      const W = window.currentWorld && window.currentWorld();
      if (W) W.gpPow = 0;
      if (f < 0.07 || !AIM) return;
      try {
        L.buzz(18);
      } catch (error) {
        report(error);
      }
      try {
        localStorage.gpTipN = +(localStorage.gpTipN || 0) + 1;
      } catch (error) {
        report(error);
      }
      L.g('putt', { speed: Math.round(Math.min(1, f) * 100) / 100, line: 0, how: 'swipe', seat: AIM.seat });
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', e => {
      if (GPD && e.pointerId === GPD.id) GPD.f = 0;
      up(e);
    });
  }
  function turn(d) {
    if (!AIM) return;
    AIM.dir += d;
    const t = performance.now();
    if (t - AIM.sent < 50) {
      if (!AIM.pend)
        AIM.pend = setTimeout(() => {
          AIM.pend = 0;
          turn(0);
        }, 55);
      return;
    }
    AIM.sent = t;
    L.g('dir', { v: Math.round(AIM.dir * 1000) / 1000, seat: AIM.seat });
  }
  {
    let sw = null; // slide on the course itself to aim
    tvEl.parentNode.addEventListener('pointerdown', e => {
      if (document.body.dataset.ph !== 'aim' || document.body.dataset.mine !== '1' || phEl.dataset.g === 'gp') return;
      sw = { x: e.clientX };
    });
    addEventListener('pointermove', e => {
      if (!sw) return;
      const dx = e.clientX - sw.x;
      sw.x = e.clientX;
      turn(dx * 0.0045);
    });
    addEventListener('pointerup', () => {
      sw = null;
    });
    addEventListener('pointercancel', () => {
      sw = null;
    });
  }
  function paintIf(el, h) {
    if (el.__h === h) return;
    el.__h = h;
    el.innerHTML = h;
  }
  function setupCard(s) {
    const p = s.pub,
      c = p.course;
    paintIf(
      phEl,
      `<div class="g3set"><h1>Mini Golf</h1><p>Which course?</p><div class="g3row">${(p.courses || []).map(x => `<button class="btn ${c === x.k ? '' : 'ghost'}" data-g3="course" data-v="${x.k}">${L.esc(x.name)}</button>`).join('')}</div>
      <p>How many holes?</p><div class="g3row">${[3, 6, 9].map(n => `<button class="btn ${p.n === n ? '' : 'ghost'}" data-g3="holes" data-v="${n}">${n}</button>`).join('')}</div>
      <p>Play with</p><div class="g3row">${[0, 1, 2, 3].map(n => `<button class="btn ${NB === n ? '' : 'ghost'}" data-g3="bots" data-v="${n}">${n === 0 ? 'Just me' : n + ' computer' + (n > 1 ? 's' : '')}</button>`).join('')}</div>
      <div class="g3who">${P.map(x => `<span>${L.av(x)}<i>${L.esc(names[x])}</i></span>`).join('')}</div>
      <button class="btn pink big" data-g3="go">Play</button><button class="btn ghost" data-g3="quit">Back</button></div>`,
    );
  }
  function showOver(s) {
    const p = s.pub,
      tot = x => (p.card[x] || []).reduce((a, b) => a + (b || 0), 0),
      par = p.pars.reduce((a, b) => a + b, 0);
    const rows = [...P]
      .sort((a, b) => tot(a) - tot(b))
      .map(
        (x, i) =>
          `<div class="g3r ${x === ME ? 'me' : ''}"><em>${1 + P.filter(y => tot(y) < tot(x)).length}</em>${L.av(x)}<span>${L.esc(names[x])}</span><b>${tot(x)}</b><i>${tot(x) === par ? 'E' : tot(x) < par ? '-' + (par - tot(x)) : '+' + (tot(x) - par)}</i></div>`,
      )
      .join('');
    const w = over.winner,
      head =
        P.length === 1
          ? 'Round done!'
          : w === 'tie'
            ? 'A tie!'
            : humans.has(w)
              ? w === ME
                ? 'You win!'
                : L.esc(names[w]) + ' wins!'
              : 'Good game';
    const h0 = phEl.__h;
    paintIf(
      phEl,
      `<div class="g3over">${window.GamePlayers3d && GamePlayers3d.overlay ? `<div class="g3fig${P.length > 2 ? ' lo' : ''}"></div>` : ''}<h1>${head}</h1><p>${L.esc(over.summary)}</p><div class="g3rs">${rows}</div><div class="g3row"><button class="btn pink big" data-g3="again">Play again</button><button class="btn ghost" data-g3="quit">Done</button></div></div>`,
    );
    phEl.dataset.g = 'over';
    document.body.dataset.ph = 'over';
    /* the winner celebrates, you stand beside them */
    const box = phEl.querySelector('.g3fig');
    if (box && phEl.__h !== h0)
      try {
        const O = GamePlayers3d.overlay(box),
          k = { h: 4.3 };
        if (!O) box.remove();
        else if (P.length === 1 || w === ME) O.place(ME, 0.5, 0.98, 'win', { h: 4.6 });
        else if (w === 'tie') {
          const T = P.filter(x => tot(x) === Math.min(...P.map(tot))).slice(0, 3);
          T.forEach((x, i) => O.place(x, (i + 1) / (T.length + 1), 0.98, 'cheer', k));
        } else {
          O.place(w, 0.3, 0.98, 'win', k);
          O.place(ME, 0.7, 0.98, 'sad', k);
        }
      } catch (_) {
        box.remove();
      }
  }
  function sendResult() {
    const p = G.pub(st),
      tot = x => (p.card[x] || []).reduce((a, b) => a + (b || 0), 0);
    const msg = {
      g3d: 'over',
      me: ME,
      winner: over.winner,
      win: over.winner === ME,
      tie: over.winner === 'tie',
      strokes: tot(ME),
      par: p.pars.reduce((a, b) => a + b, 0),
      holes: p.n,
      course: p.course,
      players: P.length,
      bots: NB,
      aces: (st.aces || {})[ME] || 0,
      summary: over.summary,
    };
    try {
      PAR && PAR.postMessage(msg, '*');
    } catch (error) {
      report(error);
    }
    try {
      window.opener && window.opener.postMessage(msg, '*');
    } catch (error) {
      report(error);
    }
    try {
      L.sfx(msg.win || P.length === 1 ? 'win' : 'lose');
    } catch (error) {
      report(error);
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-g3]');
    if (!b) return;
    const a = b.dataset.g3;
    try {
      L.sfx('tap');
    } catch (error) {
      report(error);
    }
    if (a === 'course') keep.do('tap', [P[0], { a: 'course', v: b.dataset.v }]);
    if (a === 'holes') keep.do('tap', [P[0], { a: 'holes', v: +b.dataset.v }]);
    if (a === 'bots') {
      NB = +b.dataset.v;
      try {
        localStorage.setItem('g3d-bots', NB);
      } catch (error) {
        report(error);
      }
      const keep = { n: st.n, course: st.course };
      cast();
      start(keep);
      return;
    }
    if (a === 'go') {
      try {
        SwingKit.askMotion && SwingKit.askMotion();
      } catch (error) {
        report(error);
      }
      keep.do('tap', [P[0], { a: 'go' }]);
    }
    if (a === 'skip') keep.do('tap', [cur(), { a: 'skip' }]);
    if (a === 'again') {
      start({ n: st.n, course: st.course });
      return;
    }
    if (a === 'quit') {
      try {
        PAR && (keep.end(), PAR.postMessage({ g3d: 'close' }, '*'));
      } catch (error) {
        report(error);
      }
      if (!PAR) history.back();
      return;
    }
    push();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (b && GameViews.tvgolf.act) {
      GameViews.tvgolf.act(b.dataset.a, b);
      push();
    }
  });

  keep.on('tap', ([s, m]) => G.input(st, s, m, ctx));
  keep.on('start', h => {
    ctx.saved.seen = JSON.parse(h.seen);
    st = Object.assign({ gid: h.gid, key: 'tvgolf' }, G.create(ctx, h.opts));
    st.t0 = Date.now();
  });
  function start(opts) {
    over = null;
    phEl.__h = null;
    phEl.__key = null;
    keep.start(
      {
        gid: Math.random().toString(36).slice(2, 10),
        bots: NB,
        seen: JSON.stringify(ctx.saved.seen),
        opts: opts || { n: +Q.get('n') || undefined, course: Q.get('course') || undefined },
      },
      KEPT,
    );
    push();
  }
  const kept = Q.get('keep') === '1' && window.LaviKeep.last('golf');
  if (kept) {
    NB = kept.bots;
    cast();
  } /* a refresh in the middle of a round */
  window.Golf3D.kept = !!kept && keep.resume(KEPT);
  if (window.Golf3D.kept) push();
  else start();
  addEventListener('resize', fit);
  fit();
  function fit() {
    // the TV view is laid out for 1920 wide; scale it to the phone and keep the real pixel count low
    const w = innerWidth,
      h = innerHeight,
      land = w > h,
      sc = land ? w / 1920 : w / 1080;
    const W = land ? 1920 : 1080,
      H = Math.round(h / sc);
    document.documentElement.classList.toggle('land', land);
    tvEl.style.width = W + 'px';
    tvEl.style.height = H + 'px';
    tvEl.style.transform = `scale(${sc})`;
  }
})();
