/*
 * The TV game's own rules (tnsrv.js, a copy of server/games/tvtennis.js) run in the page; the TV
 * view draws the court; the TV game's own racket pad sits at the bottom (tap as the ball reaches you,
 * swipe up for topspin, down for a lob; serve = press to toss, tap as it drops). You + a computer
 * partner vs two computer players.
 */
(function () {
  'use strict';
  const Q = new URLSearchParams(window.TN3DQ || location.search),
    PAR = (() => {
      try {
        return parent !== window && parent.document ? parent : null;
      } catch (_) {
        return null;
      }
    })();
  const ME = /^p[1-8]$/.test(Q.get('me') || '') ? Q.get('me') : 'p1';
  const names = { [ME]: Q.get('name') || (ME === 'p2' ? 'Player 2' : ME === 'p1' ? 'Player 1' : 'You') };
  let LV = ['easy', 'normal', 'hard'].includes(Q.get('lv')) ? Q.get('lv') : localStorage.getItem('tn3d-lv') || 'normal';
  // characters: the phone app's own look for this player
  try {
    const C = PAR && (PAR.CH || PAR.GNCH);
    if (C && C.get) {
      window.chars = {};
      for (const s of ['p1', 'p2', ME]) {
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
  L.pcol[ME] = cols[ME];
  document.documentElement.style.setProperty('--' + ME, cols[ME]);
  // one phone is the screen AND the racket: no phone-swinging here, the pad is swipe to swing
  try {
    const K = window.SwingKit;
    K.needPerm = () => false;
    K.askMotion = () => {};
    K.motionRow = () => '';
    K.MO.ok = false;
  } catch (error) {
    report(error);
  }

  /* the rules, running here (same code as the TV server) */
  const G = window.TV3D_SRV.tvtennis,
    keep = window.LaviKeep('tvtennis'), // brings the match back after a refresh (tv3d/keep.js)
    KEPT = () => ({ st });
  let st = null,
    v = 0,
    over = null;
  const ctx = {
    names,
    players: [ME],
    level: LV,
    isOn: s => s === ME,
    isBot: s => s !== ME,
    lavi() {},
    rng: () => Math.random(),
    after(ms, fn) {
      const gid = st && st.gid;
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
      if (t) keep.cancel(t);
    },
    finish(w, sum, hl) {
      if (st.over) return;
      st.over = over = { winner: w, summary: sum || '', at: Date.now(), highlights: (hl || []).slice(0, 4) };
      keep.done();
      if (!keep.replaying) keep.out(sendResult);
    },
    toTV() {},
    toSeat() {},
    toAll() {},
    push() {
      push();
    },
  };
  const S = () => ({
    t: 'state',
    key: 'tvtennis',
    screen: 'game',
    now: Date.now(),
    v,
    names,
    seats: { [ME]: { on: true, name: names[ME], col: cols[ME] } },
    chars: Object.assign({ cols }, window.chars),
    me: ME,
    pub: st ? Object.assign(G.pub(st), { gid: st.gid, over: st.over }) : null,
    gover: over ? { gid: st.gid, at: over.at } : null,
  });
  window.Tennis3D = { st: () => st, S };
  L.seat = ME;
  L.off = 0;
  L.send = m => {
    if (!st || !m || m.t !== 'g') return;
    const x = Object.assign({}, m);
    delete x.t;
    keep.do('tap', x);
    push();
  };
  L.g = (a, x) => L.send(Object.assign({ t: 'g', a }, x || {}));
  L.live = L.g;

  /* screens */
  const tvEl = document.getElementById('tvstage'),
    phoneFrame = document.getElementById('gm');
  let pq = false;
  function push() {
    v++;
    if (pq || keep.replaying) return;
    pq = true;
    keep.out(() =>
      requestAnimationFrame(() => {
        pq = false;
        render();
      }),
    );
  }
  function render() {
    const s = S();
    L.state = s;
    L.seat = ME;
    try {
      GameViews.tvtennis.tv(tvEl, s);
    } catch (e) {
      console.error('tv', e);
    }
    document.body.dataset.ph = over ? 'over' : s.pub ? s.pub.phase : '';
    if (window.frameElement) frameElement.parentElement.dataset.ph = document.body.dataset.ph; // places the round X
    if (over) return showOver(s);
    if (s.pub && s.pub.phase === 'setup') return setupCard(s);
    try {
      phoneFrame.drawnHtml = null;
      GameViews.tvtennis.ph(phoneFrame, s);
    } catch (e) {
      console.error('pad', e);
    }
  }
  setInterval(() => {
    if (st && !over) push();
  }, 250); // keeps the pad's words in step with the ball
  function paintIf(el, h) {
    if (el.drawnHtml === h) return;
    el.drawnHtml = h;
    el.innerHTML = h;
  }
  function setupCard(s) {
    const p = s.pub;
    phoneFrame.dataset.tn = '';
    paintIf(
      phoneFrame,
      `<div class="tnset"><h1>Tennis</h1><p class="tnsub">Doubles on the grass court. You and a computer partner against two computer players.</p>
      <p class="tnlab">Match</p><div class="tnrow">${[
        [1, '1 game'],
        [3, 'Best of 3'],
        [5, 'Best of 5'],
      ]
        .map(
          ([n, t]) => `<button class="tnchip ${p.bestOf === n ? 'on' : ''}" data-t3="len" data-v="${n}">${t}</button>`,
        )
        .join('')}</div>
      <p class="tnlab">Computer players</p><div class="tnrow">${[
        ['easy', 'Easy'],
        ['normal', 'Normal'],
        ['hard', 'Hard'],
      ]
        .map(([k, t]) => `<button class="tnchip ${LV === k ? 'on' : ''}" data-t3="lv" data-v="${k}">${t}</button>`)
        .join('')}</div>
      <div class="tnhow"><b>How to play</b><span>Your player runs to the ball for you. Swipe up on the pad as the ball reaches you. Swipe up-left or up-right to aim, faster for a harder hit. A fast flick is topspin, swipe down for a lob. To serve, swipe up (or tap) to toss the ball up, then swipe up as it drops.</span></div>
      <button class="btn pink big" data-t3="go">Play</button><div class="tnrow"><button class="tnchip" data-t3="tv"><svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px;margin-right:4px" fill="none" stroke="#C2347A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="13" rx="3" fill="#FFD3E6"/><path d="M8 21h8"/></svg>Play together on the TV</button><button class="tnchip" data-t3="quit">Back</button></div></div>`,
    );
  }
  function teamOfMe(p) {
    const sl = ['A0', 'A1', 'B0', 'B1'].find(x => p.slots[x] && p.slots[x].s === ME);
    return sl ? sl[0] : 'A';
  }
  function showOver(s) {
    const p = s.pub,
      t = teamOfMe(p),
      o = t === 'A' ? 'B' : 'A',
      won = p.games[t] > p.games[o];
    const h0 = phoneFrame.drawnHtml,
      s4 = x => p.slots[x] && p.slots[x].s;
    paintIf(
      phoneFrame,
      `<div class="tnover">${window.GamePlayers3d && GamePlayers3d.overlay ? '<div class="tnfig"></div>' : ''}<h1>${won ? 'You won!' : 'Good game'}</h1><p class="tnbig">${p.games[t]} - ${p.games[o]}</p><p>${L.esc(over.summary)}</p><button class="btn pink big" data-t3="again">Play again</button><div class="tnrow"><button class="tnchip" data-t3="set">Change settings</button><button class="tnchip" data-t3="quit">Done</button></div></div>`,
    );
    phoneFrame.dataset.tn = 'over';
    /* you and your partner celebrate, or a winner beside you */
    const box = phoneFrame.querySelector('.tnfig');
    if (box && phoneFrame.drawnHtml !== h0)
      try {
        const O = GamePlayers3d.overlay(box),
          k = { h: 4.3 },
          pa = [t + 0, t + 1].map(s4).find(x => x && x !== ME),
          op = s4(o + 0) || s4(o + 1);
        if (!O) box.remove();
        else if (won) {
          O.place(ME, pa ? 0.3 : 0.5, 0.98, 'win', k);
          if (pa) O.place(pa, 0.7, 0.98, 'win', k);
        } else {
          if (op) O.place(op, 0.3, 0.98, 'win', k);
          O.place(ME, op ? 0.7 : 0.5, 0.98, 'sad', k);
        }
      } catch (_) {
        box.remove();
      }
  }
  function sendResult() {
    const p = G.pub(st),
      t = teamOfMe(p),
      o = t === 'A' ? 'B' : 'A';
    const msg = {
      tn3d: 'over',
      me: ME,
      win: p.games[t] > p.games[o],
      games: p.games[t],
      lost: p.games[o],
      bestOf: st.bestOf,
      level: LV,
      summary: over.summary,
      ms: keep.played(),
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
      L.sfx(msg.win ? 'win' : 'lose');
    } catch (error) {
      report(error);
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-t3]');
    if (!b) return;
    const a = b.dataset.t3;
    try {
      L.sfx('tap');
    } catch (error) {
      report(error);
    }
    if (a === 'len') keep.do('tap', { a: 'len', v: +b.dataset.v });
    if (a === 'lv') {
      LV = b.dataset.v;
      try {
        localStorage.setItem('tn3d-lv', LV);
      } catch (error) {
        report(error);
      }
      start({ bestOf: st.bestOf });
      return;
    }
    if (a === 'go') keep.do('tap', { a: 'go' });
    if (a === 'again' || a === 'set') {
      start({ bestOf: st.bestOf });
      if (a === 'set') return;
      keep.do('tap', { a: 'go' }); // the same match again, at once
    }
    if (a === 'tv') {
      try {
        PAR && PAR.postMessage({ tn3d: 'tv' }, '*');
      } catch (error) {
        report(error);
      }
      return;
    }
    if (a === 'quit') {
      try {
        PAR && (keep.end(), PAR.postMessage({ tn3d: 'close' }, '*'));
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
    if (b && GameViews.tvtennis.act) {
      GameViews.tvtennis.act(b.dataset.a, b);
      push();
    }
  });

  keep.on('tap', m => G.input(st, ME, m, ctx));
  keep.on('start', h => {
    ctx.level = h.level;
    st = G.create(ctx, {});
    st.gid = h.gid;
    st.key = 'tvtennis';
    st.t0 = Date.now();
    if (h.bestOf) st.bestOf = h.bestOf;
  });
  function start(opts) {
    over = null;
    phoneFrame.drawnHtml = null;
    phoneFrame.innerHTML = '';
    phoneFrame.dataset.tn = '';
    keep.start(
      {
        gid: Math.random().toString(36).slice(2, 10),
        level: LV,
        bestOf: (opts && opts.bestOf) || +Q.get('best') || 0,
      },
      KEPT,
    );
    push();
  }

  /* a phone screen is tall: pull the camera back and up so the whole court fits */
  window.oneCourtCamera = (W, look) => {
    const r = W.cam.aspect || 1;
    if (r >= 1.2 || W.replay) return;
    const want = 2 * Math.atan(Math.tan(((44 / 2) * Math.PI) / 180) * 1.78) * 0.68; // the court's width fills the phone
    W.cam.fov = Math.min(74, (2 * Math.atan(Math.tan(want / 2) / r) * 180) / Math.PI);
    const k = Math.max(0, Math.min(1, (1.2 - r) / 0.7));
    W.cam.position.y = W.camP.y + 1.6 * k;
    W.cam.position.z = W.camP.z - 1.0 * k;
    W.cam.lookAt(look.x, look.y + 0.6 * k, look.z - 1.5 * k);
  };

  addEventListener('resize', fit);
  fit();
  const kept = Q.get('keep') === '1' && window.LaviKeep.last('tvtennis'); // a refresh in the middle of a match
  if (kept) LV = kept.level;
  window.FirstPicture.whenPicked(Q, () => {
    window.Tennis3D.kept = !!kept && keep.resume(KEPT);
    if (window.Tennis3D.kept) {
      render();
      window.WaitingRoom && window.WaitingRoom.welcome();
    } else start();
    window.FirstPicture.shown();
  });
  function fit() {
    // the TV view is laid out for 1920 wide: scale it to the phone and keep the real pixel count low
    const w = innerWidth,
      h = innerHeight,
      land = w > h,
      pad = land ? 0 : Math.round(h * 0.27);
    const sc = land ? w / 1920 : w / 1080,
      W = land ? 1920 : 1080,
      H = Math.round((h - pad) / sc);
    document.documentElement.classList.toggle('land', land);
    document.documentElement.style.setProperty('--tnpad', pad + 'px');
    tvEl.style.width = W + 'px';
    tvEl.style.height = H + 'px';
    tvEl.style.transform = `scale(${sc})`;
  }
})();
