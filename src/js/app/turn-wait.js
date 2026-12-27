/*
 * Turn wait: when the other player moves, keep showing THEIR turn on my phone until their move has
 * finished playing (ball flying, token walking, cards flipping back, pins falling). Only then does my
 * phone say it's my turn, ding and take my taps. Hooks a game can give: G.x.holdTurn(g) (game shows
 * the hold itself; shared code only holds the ding), G.x.busy(g) (move animation running). Shared
 * checks: Table Canvas games (TCV), bowling/archery replays, Sea Battle replay, finite CSS animations
 * inside #view.
 */
const GNTW = {
  id: null,
  prev: null,
  t0: 0,
  free: 0,
  iv: null,
  ding: false,
  mask: false,
  CAP: 9000,
  NOBUSY: new Set(['bb', 'hoops']),
  NOMASK: new Set(['cup', 'golf', 'tower', 'surgeon', 'life']),
  extra: {
    slides: g => {
      const A = SL_ANIM[g.id];
      return !!(A && !A.done);
    },
    pool: g => {
      const st = GNTW.cvSt(g);
      return !!(st && st.sim);
    },
    memory: g => !!(ui.g && ui.g.mmMiss && Date.now() < ui.g.mmMiss.until),
  },
  cvSt(g) {
    try {
      const c = CV.cur;
      return c && c.id === g.id ? c.st : null;
    } catch (_) {
      return null;
    }
  },
  busy(g) {
    if (!g) return false;
    const T = G[g.type];
    if (!T) return false;
    const now = performance.now();
    try {
      if (T.holdTurn && T.holdTurn(g)) return true;
    } catch (e) {
      report(e);
    }
    try {
      if (T.busy && !this.NOBUSY.has(g.type) && T.busy(g)) return true;
    } catch (e) {
      report(e);
    }
    try {
      const S = TCV.S;
      if (S && TCV.id === g.id && (!!S.play || (S.landT && now - S.landT < 600) || (S.boomT && now - S.boomT < 1500)))
        return true;
    } catch (e) {
      report(e);
    }
    try {
      const st = this.cvSt(g);
      if (st) {
        if (g.type === 'bowl' && (st.play || st.rest)) return true;
        if (g.type === 'archery' && (st.rp || st.fly || st.land)) return true;
      }
    } catch (e) {
      report(e);
    }
    try {
      if (g.type === 'battle' && ui.g && ui.g.rp) return true;
    } catch (e) {
      report(e);
    }
    try {
      const f = this.extra[g.type];
      if (f && f(g)) return true;
    } catch (e) {
      report(e);
    }
    try {
      const v = document.getElementById('view');
      if (v && document.getAnimations) {
        for (const a of document.getAnimations()) {
          if (a.playState !== 'running') continue;
          const ef = a.effect,
            t = ef && ef.target;
          if (!t || !v.contains(t)) continue;
          if (a.animationName === 'rise' || (t.closest && t.closest('.bar'))) continue;
          const tm = ef.getComputedTiming();
          if (!isFinite(tm.endTime) || tm.endTime > 12000) continue;
          if (tm.endTime - (tm.localTime || 0) > 60) return true;
        }
      }
    } catch (e) {
      report(e);
    }
    return false;
  },
  /* a move from the other player just made it my turn in the game on screen */
  begin(g, prev) {
    const T = G[g.type];
    this.stop();
    this.id = g.id;
    this.prev = prev || other(me);
    this.t0 = performance.now();
    this.free = 0;
    this.mask = !this.NOMASK.has(g.type) && !T.holdTurn;
    this.ding = !(() => {
      try {
        return !!(T.holdDing && T.holdDing(g));
      } catch (_) {
        return false;
      }
    })();
  },
  /* called right after the render that showed the move */
  after() {
    if (!this.id) return;
    const g = cur();
    if (!g || g.id !== this.id) {
      this.stop();
      return;
    }
    try {
      const T = G[g.type];
      if (T.holdDing && T.holdDing(g)) this.ding = false;
    } catch (e) {
      report(e);
    }
    document.body.classList.add('gntw');
    this.iv = setInterval(() => this.poll(), 100);
  },
  poll() {
    const g = cur();
    if (!g || g.id !== this.id) {
      this.stop();
      return;
    }
    if (performance.now() - this.t0 > this.CAP || g.status !== 'active' || g.turn !== me) {
      this.end(false);
      return;
    }
    if (this.busy(g)) {
      this.free = 0;
      return;
    }
    if (++this.free >= 3) this.end(false);
  },
  end(quick) {
    /* quick: unused */ const g = cur(),
      was = this.id,
      mk = this.mask,
      dg = this.ding;
    this.stop();
    if (!g || g.id !== was) return;
    if (mk) render();
    if (dg && g.status === 'active' && g.turn === me)
      setTimeout(
        () => {
          try {
            const c = cur();
            if (c && c.id === was && c.turn === me && c.status === 'active') gnSfx('ding');
          } catch (e) {
            report(e);
          }
        },
        quick ? 0 : 60,
      );
  },
  stop() {
    clearInterval(this.iv);
    this.iv = null;
    this.id = null;
    document.body.classList.remove('gntw');
  },
  on(g) {
    return !!(g && this.id && g.id === this.id);
  },
  view(g) {
    if (!g || !this.mask || g.id !== this.id || g.turn !== me || g.status !== 'active') return g;
    if (performance.now() - this.t0 > this.CAP + 500 || (!this.iv && performance.now() - this.t0 > 400)) {
      const id = this.id;
      this.stop();
      setTimeout(() => {
        try {
          const c = cur();
          if (c && c.id === id && c.turn === me && c.status === 'active') gnSfx('ding');
        } catch (e) {
          report(e);
        }
      }, 0);
      return g;
    }
    return { ...g, turn: this.prev };
  },
};
/* while the other player's move is still playing, taps on a canvas board do nothing */
['pointerdown', 'touchstart', 'mousedown', 'click'].forEach(ev =>
  document.addEventListener(
    ev,
    e => {
      if (!GNTW.id) return;
      const v = document.getElementById('view'),
        t = e.target;
      if (!v || !t || !t.closest || !v.contains(t)) return;
      /*
       * buttons still work (the held view only shows what the other player's turn allows); canvas
       * boards read the live game, so hold them
       */
      if (!(t.tagName === 'CANVAS' || t.tagName === 'canvas' || t.closest('#cv-host,#tcvhost,.tcvhost'))) return;
      const g = cur();
      if (!GNTW.on(g) || !GNTW.mask) return;
      e.stopPropagation();
      if (e.cancelable && ev !== 'touchstart') e.preventDefault();
    },
    { capture: true, passive: false },
  ),
);
/* a hold can never outlive its timer */
document.addEventListener(
  'pointerdown',
  e => {
    if (!GNTW.id || !GNTW.mask) return;
    const v = document.getElementById('view'),
      t = e.target;
    if (!v || !t || !v.contains(t)) return;
    if (performance.now() - GNTW.t0 > 1200)
      setTimeout(() => {
        if (GNTW.id) GNTW.end(false);
      }, 0);
  },
  true,
);
window.GNTW = GNTW;

const GNSTL = {
  q: '.tcap,.fpill,.fhelp,.dab,.fcard,.dcap,.fcap,.icap,.gp-sheet,.mtpiece.new,.fmsg small,.lp-pill',
  k(e) {
    const p = e.parentElement;
    return (
      e.className +
      '|' +
      (p && p.parentElement ? Array.prototype.indexOf.call(p.parentElement.children, p) : 0) +
      '|' +
      (e.matches('.fcard')
        ? JSON.stringify(e.dataset)
        : e.textContent + (p ? Array.prototype.indexOf.call(p.children, e) : 0))
    );
  },
  a: e => {
    try {
      return e.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity);
    } catch (_) {
      return [];
    }
  },
  snap(v) {
    if (!v || route.screen !== 'game') return null;
    const L = v.querySelectorAll(this.q);
    if (!L.length) return null;
    const m = new Map(),
      was = new Set(L);
    for (const e of L) {
      const A = this.a(e),
        t = A.length ? Math.min(...A.map(a => +a.currentTime || 0)) : 1e6;
      m.set(this.k(e), t);
    }
    return { m, was, g: v.__mg };
  },
  keep(v, o) {
    if (!o || route.screen !== 'game' || v.__mg !== o.g) return;
    for (const e of v.querySelectorAll(this.q)) {
      if (o.was.has(e)) continue;
      const t = o.m.get(this.k(e));
      if (t == null) continue;
      for (const a of this.a(e))
        try {
          const d = a.effect.getComputedTiming().endTime;
          if (t >= d) a.finish();
          else a.currentTime = t;
        } catch (e) {
          report(e);
        }
    }
  },
};
function render(...args) {
  return throughSteps(render, plainRender, args);
}
function plainRender() {
  gcApply();
  try {
    pushWatch();
  } catch (e) {
    report(e);
  }
  if (drag) {
    ui.needRender = true;
    return;
  }
  ui.vpKey = vpKey();
  renderChips();
  const navSnapEl = ui.navDir ? navSnap() : null;
  if (ui.navDir) ui.enter = false;
  const v = $('#view'),
    ae = document.activeElement,
    fid = ae && ae.id && v.contains(ae) ? ae.id : null,
    pos = fid ? ae.selectionStart : null;
  const g = GNTW.view(cur());
  let stl = null;
  try {
    stl = GNSTL.snap(v);
  } catch (e) {
    report(e);
  }
  if (route.screen === 'settings' && me) {
    document.body.classList.remove('ingame');
    document.documentElement.classList.remove('ingame');
    cvDestroy();
    v.__mg = null;
    v.innerHTML = viewSettings();
  } else if (route.screen === 'chars' && me) {
    document.body.classList.remove('ingame');
    document.documentElement.classList.remove('ingame');
    cvDestroy();
    if (!document.getElementById('chx')) {
      v.innerHTML = CH.view();
      CH.paint();
    }
  } else if (route.screen === 'game' && g && G[g.type] && me) {
    document.body.classList.add('ingame');
    document.documentElement.classList.add('ingame');
    {
      const T = G[g.type],
        M = T.morph && window.gnMorph && window.gnMorph.begin ? window.gnMorph : null;
      if (!M) v.innerHTML = T.view(g);
      else {
        const can = v.__mg === g.id,
          pp = t => {
            layoutGame(g, t);
            if (T.mprep) T.mprep(t, v);
          };
        let h,
          ok = false;
        M.begin(can);
        try {
          h = T.view(g);
        } catch (e) {
          M.end(false);
          throw e;
        }
        if (can) {
          try {
            M(v, h, pp);
            ok = true;
          } catch (e) {
            report(e);
          }
          if (!ok) {
            M.begin(false);
            h = T.view(g);
            try {
              M(v, h, pp);
              ok = true;
            } catch (e) {
              report(e);
            }
          }
        }
        if (!ok) v.innerHTML = h;
        M.end(true);
      }
      v.__mg = g.id;
    }
    layoutGame(g);
    rulesAuto(g);
    if (G[g.type].cv && document.getElementById('cv-host')) cvMount(g, G[g.type].cv);
    else cvDestroy();
    if (G[g.type].after) G[g.type].after(g);
    shellGame(g);
    try {
      boardZoom(g);
    } catch (e) {
      report(e);
    }
    if (!(g.status === 'done' && g.type === 'life')) CH.resultMoment(g);
  } else {
    document.body.classList.remove('ingame');
    document.documentElement.classList.remove('ingame');
    cvDestroy();
    if (route.screen !== 'game' || g) route = { screen: 'home', id: null };
    v.__mg = null;
    v.innerHTML = viewHome();
  }
  if (fid) {
    const el = document.getElementById(fid);
    if (el) {
      el.focus();
      try {
        el.setSelectionRange(pos, pos);
      } catch (e) {
        report(e);
      }
    }
  }
  if (stl)
    try {
      GNSTL.keep(v, stl);
    } catch (e) {
      report(e);
    }
  if (route.screen === 'game') practiceHandoff();
  shellNotify();
  try {
    hereBeat();
  } catch (e) {
    report(e);
  }
  {
    let ps = document.getElementById('profov');
    if (ui.prof && me) {
      if (!ps) {
        ps = document.createElement('div');
        ps.id = 'profov';
        document.body.appendChild(ps);
      }
      ps.innerHTML = profSheet(ui.prof);
    } else if (ps) ps.remove();
  }
  try {
    achCheck();
    holApply();
    netBar();
    gnBadge();
  } catch (e) {
    report(e);
  }
  if (navSnapEl) {
    navSnapEl.classList.add(ui.navDir > 0 ? 'fwd' : 'back');
    document.body.appendChild(navSnapEl);
    if (ui.navDir > 0) {
      v.classList.add('navtop');
    }
    setTimeout(() => {
      navSnapEl.remove();
      v.classList.remove('navtop');
    }, 460);
  }
  if (ui.navDir) {
    navSlide(ui.navDir);
    ui.navDir = 0;
  }
  try {
    gbarTint();
  } catch (e) {
    report(e);
  }
  try {
    if (ui.tour) {
      const tw = document.getElementById('tourwrap');
      if (tw) tw.hidden = route.screen === 'chars';
      else tourPaint();
    }
  } catch (e) {
    report(e);
  }
  if (ui.enter) {
    ui.enter = false;
    const gE = route.screen === 'game' ? cur() : null,
      TE = gE && G[gE.type];
    if (TE && TE.morph && me) {
      clearTimeout(ui.enterT);
      if (v.classList.contains('enter')) v.classList.remove('enter');
      const ks = [...v.children].filter(c => c.nodeType === 1 && !c.classList.contains('gnkeep'));
      ks.forEach(c => {
        c.style.animation = 'none';
      });
      void v.offsetWidth;
      ks.forEach(c => {
        let i = 1,
          p = c;
        while ((p = p.previousElementSibling)) i++;
        c.style.animation = 'rise .32s var(--ease) both';
        c.style.animationDelay = (i >= 5 ? 0.12 : i === 4 ? 0.09 : i === 3 ? 0.06 : i === 2 ? 0.03 : 0) + 's';
      });
      ui.enterT = setTimeout(() => {
        for (const c of v.children)
          if (c.style && c.style.animationName === 'rise') {
            c.style.animation = '';
            c.style.animationDelay = '';
          }
      }, 520);
    } else {
      if (v.classList.contains('enter')) {
        v.classList.remove('enter');
        void v.offsetWidth;
      }
      v.classList.add('enter');
      clearTimeout(ui.enterT);
      ui.enterT = setTimeout(() => v.classList.remove('enter'), 520);
    }
  }
}

document.addEventListener('change', e => {
  if (e.target.id === 'pool-power') {
    const v = +e.target.value / 100;
    e.target.value = 0;
    G.pool.fire(v);
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'pool-power' && CV.cur) CV.cur.st.power = +e.target.value / 100;
  const o = e.target.dataset && e.target.dataset.opt,
    gi = e.target.dataset && e.target.dataset.gin;
  if (o) {
    const [k, f] = o.split('.');
    ui.opt[k][f] = e.target.value;
  }
  if (gi) ui.g[gi] = e.target.value;
});
document.addEventListener('keydown', e => {
  if (ui.modal || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.matches && e.target.matches('input,textarea,select')) return;
  const g = cur();
  if (!g || !me) return;
  const L = e.key.length === 1 ? e.key.toUpperCase() : e.key;
  if (g.type === 'wordle') {
    if (/^[A-Z]$/.test(L)) G.wordle.act('wordle-k', { dataset: { l: L } }, g);
    else if (L === 'Backspace') G.wordle.act('wordle-del', null, g);
    else if (L === 'Enter') {
      e.preventDefault();
      G.wordle.act('wordle-enter', null, g);
    }
  } else if (g.type === 'hang' && /^[A-Z]$/.test(L)) G.hang.act('hang-key', { dataset: { l: L } }, g);
});
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-act]');
  if (!t || t.disabled) return;
  const a = t.dataset.act;
  if (!me && !['who', 'names', 'names-save', 'back-who', 'code-go'].includes(a)) {
    openModal('who');
    return;
  }
  const g = cur();
  if (/-again$/.test(a) && g && g.status === 'done' && g.rematchId) {
    const r = games.find(x => x.id === g.rematchId && x.status !== 'done' && !x.archived);
    if (r) {
      go(r.id);
      return;
    }
  }
  switch (a) {
    case 'chars':
      ui.prof = null;
      CH.open(me);
      route = { screen: 'chars', id: null };
      $('#view').innerHTML = '';
      render();
      scrollTo(0, 0);
      return;
    case 'ch-back': {
      const E = CH.editing();
      if (E.dirty && !window.__gnW && !window.__chKeep) {
        gnKeepAsk();
        return;
      }
      window.__chKeep = 0;
      if (E.dirty) {
        const d = CH.save();
        store.setChar(me, d);
        if (window.__gnW) {
          window.__gnW = 0;
          gnSaved();
          return;
        }
        toast('Saved your character');
      }
      route = { screen: 'home', id: null };
      render();
      scrollTo(0, 0);
      return;
    }
    case 'ch-save': {
      const d = CH.save();
      await gnSoon(store.setChar(me, d));
      if (window.__gnW) {
        window.__gnW = 0;
        gnSaved();
        return;
      }
      toast('Saved your character');
      const sv = document.querySelector('[data-act=ch-save]');
      if (sv) {
        sv.disabled = true;
        sv.textContent = 'Saved ✓';
      }
      return;
    }
    case 'dark': {
      const on = !document.documentElement.classList.contains('dark');
      try {
        localStorage.setItem('gn-dark', on ? 'on' : 'off');
      } catch (e) {
        report(e);
      }
      gnDark();
      render();
      return;
    }
    case 'settings':
      route = { screen: 'settings', id: null };
      ui.navDir = 1;
      render();
      scrollTo(0, 0);
      return;
    case 'set-back':
      route = { screen: 'home', id: null };
      ui.navDir = -1;
      render();
      scrollTo(0, 0);
      return;
    case 'wp-on':
      await wpTurnOn();
      return;
    case 'wp-x':
      try {
        localStorage.setItem('gn-wp-x', '1');
      } catch (e) {
        report(e);
      }
      render();
      return;
    case 'wp-test': {
      const ok = await wpSend(me, 'Lavi Games', 'Alerts work! 🎲', 'gn-test');
      toast(
        ok
          ? 'Test sent. Check your lock screen.'
          : 'Couldn’t send it right now. The game box may be asleep, so try again in a minute.',
      );
      return;
    }
    case 'push-setup':
      await pushSetup();
      return;
    case 'push-copy': {
      const c = pushMyTopic();
      try {
        await navigator.clipboard.writeText(c);
        toast('Code copied');
      } catch (_) {
        toast(c);
      }
      return;
    }
    case 'push-test': {
      const ok = await pushSend(me, 'Lavi Games', 'Notifications work! 🎲', true);
      toast(ok ? 'Test sent. Check your lock screen.' : 'Could not reach ntfy. Check your connection.');
      return;
    }
    case 'set-hc': {
      const on = t.dataset.v === 'on';
      try {
        localStorage.setItem('gn-hc', on ? '1' : '0');
      } catch (e) {
        report(e);
      }
      document.documentElement.classList.toggle('hc', on);
      render();
      return;
    }
    case 'set-fast':
      try {
        localStorage.setItem('gn-fast', t.dataset.v === 'on' ? '1' : '0');
      } catch (e) {
        report(e);
      }
      render();
      return;
    case 'set-buzz':
      gnBuzz(t.dataset.v === 'on');
      if (t.dataset.v === 'on')
        try {
          navigator.vibrate(30);
        } catch (e) {
          report(e);
        }
      render();
      return;
    case 'set-snd':
      gnMute(t.dataset.v === 'off');
      render();
      return;
    case 'set-mus':
      try {
        GNMUS.set(t.dataset.v);
      } catch (e) {
        report(e);
      }
      render();
      return;
    case 'set-dark':
      try {
        localStorage.setItem('gn-dark', t.dataset.v);
      } catch (e) {
        report(e);
      }
      gnDark();
      render();
      return;
    case 'set-hol':
      try {
        localStorage.setItem('gn-hol', t.dataset.v);
      } catch (e) {
        report(e);
      }
      render();
      return;
    case 'set-editlist':
      route = { screen: 'home', id: null };
      ui.homeEdit = true;
      render();
      setTimeout(() => {
        const e = document.querySelector('[data-act=home-edit]');
        if (e) e.scrollIntoView({ block: 'start' });
      }, 50);
      return;
    case 'prof':
      ui.prof = t.dataset.p;
      render();
      return;
    case 'prof-x':
      ui.prof = null;
      render();
      return;
    case 'mute':
      gnMute(!GN_SND.muted);
      if (!GN_SND.muted) gnSfx('ding');
      toast(GN_SND.muted ? 'Sound and vibration off' : 'Sound and vibration on');
      renderChips();
      return;
    case 'home-edit':
      ui.homeEdit = !ui.homeEdit;
      render();
      return;
    case 'fav': {
      const f = homePrefs(),
        k = t.dataset.k;
      f.fav = f.fav.includes(k) ? f.fav.filter(x => x !== k) : [...f.fav, k];
      homePrefsSet(f);
      render();
      return;
    }
    case 'hide': {
      const f = homePrefs(),
        k = t.dataset.k;
      f.hide = f.hide.includes(k) ? f.hide.filter(x => x !== k) : [...f.hide, k];
      if (f.hide.includes(k)) f.fav = f.fav.filter(x => x !== k);
      homePrefsSet(f);
      render();
      return;
    }
    case 'tab':
      setTab(t.dataset.t);
      ui.q = '';
      ui.homeEdit = false;
      ui.tstOn = 0;
      render();
      scrollTo(0, 0);
      return;
    case 'pface': {
      const k = t.dataset.k || null;
      if (!k || k === window.GN_ROOM) {
        ui.roomF = k;
        try {
          sessionStorage.setItem('gn-roomf', k || '');
        } catch (e) {
          report(e);
        }
        render();
        return;
      }
      try {
        sessionStorage.setItem('gn-roomf', k);
      } catch (e) {
        report(e);
      }
      roomSwitch(k, { tab: 'play' });
      return;
    }
    case 'invite':
      invReset();
      ui.invRes = null;
      openModal('invite');
      setTimeout(() => {
        const i = document.getElementById('inv-name');
        i && i.focus();
      }, 80);
      return;
    case 'pmylink': {
      try {
        const pk = await pplMine();
        const link = appLink('p=' + pk);
        const text = 'My Lavi Games sign-in. Opens Lavi Games as me. Do not share.';
        if (navigator.share) {
          try {
            await navigator.share({ title: 'My Lavi Games sign-in', text, url: link });
            return;
          } catch (e) {
            if (e && e.name === 'AbortError') return;
          }
        }
        try {
          await navigator.clipboard.writeText(link);
          toast('Link copied. Paste it in Notes to keep it.');
        } catch (_) {
          ui.showLink = link;
          render();
        }
      } catch (_) {
        toast('Couldn’t make the link. Try again.');
      }
      return;
    }
    case 'inv-share2':
      await invShare();
      return;
    case 'inv-copy':
      await invCopy();
      return;
    case 'inv-go': {
      const nmv = (document.getElementById('inv-name') || {}).value;
      t.disabled = true;
      const r = await pplInvite(nmv);
      t.disabled = false;
      if (r) {
        ui.invRes = r;
        renderModal();
      }
      return;
    }
    case 'inv-share':
      if (ui.invRes) {
        const r = await pplShare(ui.invRes.link, ui.invRes.name);
        if (r !== 'cancel') {
          closeModal();
          setTab('people');
          render();
        }
      }
      return;
    case 'plink': {
      const r = await pplLinkFor(t.dataset.k);
      if (r) await pplShare(r.link, r.name);
      return;
    }
    case 'preset': {
      const r = await pplResetLink(t.dataset.k);
      if (r) {
        toast('New link made. The old one no longer works.');
        await pplShare(r.link, r.name);
      }
      return;
    }
    case 'pcode':
      await pplCode();
      return;
    case 'code-go':
      await pplUseCode((document.getElementById('codein') || {}).value);
      return;
    case 'testers':
      ui.tstOn = 1;
      ui.tst = null;
      render();
      viewTestersLoad();
      return;
    case 'tst-back':
      ui.tstOn = 0;
      render();
      return;
    case 'tour-next':
      ui.tour.step = (ui.tour.step || 0) + 1;
      if (ui.tour.step === 1 && ui.tour.known) ui.tour.step = 2;
      tourPaint();
      return;
    case 'tour-chars':
      ui.tour.step = 2;
      ui.tourBack = 1;
      tourPaint();
      document.getElementById('tourwrap').hidden = true;
      route = { screen: 'chars', id: null };
      render();
      return;
    case 'tour-done':
      try {
        localStorage.setItem('gn-tour-' + ui.tour.pk, '1');
      } catch (e) {
        report(e);
      }
      ui.tour = null;
      tourPaint();
      return;
    case 'tour-game': {
      try {
        localStorage.setItem('gn-tour-' + ui.tour.pk, '1');
      } catch (e) {
        report(e);
      }
      ui.tour = null;
      tourPaint();
      const k = t.dataset.k;
      if (NOSHEET.has(k) && G[k]) {
        await G[k].start();
        return;
      }
      openModal('new-' + k);
      return;
    }
    case 'with-pick': {
      const k = ui.pendingNew,
        r = t.dataset.k;
      closeModal();
      if (!k) return;
      if (r === window.GN_ROOM) {
        if (NOSHEET.has(k) && G[k]) {
          await G[k].start();
          return;
        }
        openModal('new-' + k);
        return;
      }
      roomSwitch(r, { newk: k });
      return;
    }

    case 'menu-cat': {
      const on = homeTab === 'new';
      m5Set(t.dataset.g);
      ui.q = '';
      ui.homeEdit = false;
      if (!on) setTab('new');
      render();
      if (!on || scrollY > 300) scrollTo(0, 0);
      return;
    }
    case 'cat2':
      ui.cat2 = t.dataset.c;
      render();
      return;
    case 'away-x':
      ui.awayX = 1;
      awaySave();
      render();
      return;
    case 'surprise': {
      const k = surpriseKey();
      if (!k) return;
      toast('🎲 ' + titleOf(k) + '!');
      ui.rematchFrom = null;
      if (multi() && !ui.roomF && pplPeople().length > 1) {
        ui.pendingNew = k;
        openModal('with');
        return;
      }
      if (NOSHEET.has(k) && G[k]) {
        await G[k].start();
        return;
      }
      openModal('new-' + k);
      return;
    }
    case 'cat':
      catSel = t.dataset.c;
      try {
        localStorage.setItem('gn2-cat', catSel);
      } catch (e) {
        report(e);
      }
      render();
      return;
    case 'res-all':
      ui.resAll = !ui.resAll;
      render();
      return;
    case 'seen-all':
      notices().forEach(n => markSeen(n.g));
      render();
      return;
    case 'rematch': {
      const og = games.find(x => x.id === t.dataset.id);
      if (!og || !G[og.type]) return;
      const r = og.rematchId && games.find(x => x.id === og.rematchId && x.status !== 'done' && !x.archived);
      if (r) {
        go(r.id);
        return;
      }
      ui.rematchFrom = og.id;
      const prev = route;
      route = { screen: 'game', id: og.id };
      try {
        await G[og.type].act(og.type + '-again', t, og);
      } catch (err) {
        console.error(err);
      }
      if (route.screen === 'game' && route.id === og.id) {
        route = prev;
        if (!ui.modal) ui.rematchFrom = null;
        render();
      }
      return;
    }
    case 'home':
      route = { screen: 'home', id: null };
      ui.g = {};
      ui.enter = true;
      ui.navDir = -1;
      render();
      scrollTo(0, ui.homeY || 0);
      return;
    case 'open': {
      if (t.dataset.room && t.dataset.room !== window.GN_ROOM) {
        roomSwitch(t.dataset.room, { open: t.dataset.id });
        return;
      }
      const r = t.getBoundingClientRect();
      ui.zoomFrom = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      go(t.dataset.id);
      return;
    }
    case 'new':
      ui.rematchFrom = null;
      if (multi() && !ui.roomF && pplPeople().length > 1 && route.screen === 'home' && homeTab !== 'stats') {
        ui.pendingNew = t.dataset.k;
        openModal('with');
        return;
      }
      if (NOSHEET.has(t.dataset.k) && G[t.dataset.k]) {
        await G[t.dataset.k].start();
        return;
      }
      openModal('new-' + t.dataset.k);
      return;
    case 'rules': {
      const g = cur();
      if (g) openModal('rules-' + g.type);
      return;
    }
    case 'resign': {
      t.dataset.act = 'resign2';
      t.textContent = 'Tap again to give ' + nameOf(other(me)) + ' the win';
      return;
    }
    case 'resign2': {
      const g = cur();
      closeModal();
      if (g && g.status === 'active') {
        const p = { status: 'done', winner: other(me), resigned: me, updatedAt: now(), finishedAt: now() };
        try {
          clearTimeout((store.pend[g.id] || {}).t);
          delete store.pend[g.id];
          undoBar();
        } catch (e) {
          report(e);
        }
        await store.run(
          db => db.doc('games/' + g.id).update(p),
          () => {
            if (store.local.games[g.id]) deepMerge(store.local.games[g.id], p);
          },
        );
        toast('You resigned. ' + nameOf(other(me)) + ' wins this one.');
      }
      return;
    }
    case 'gcol':
      await gcSet(t.dataset.v);
      return;
    case 'close':
      ui.rematchFrom = null;
      closeModal();
      return;
    case 'opt': {
      const { k, f, v } = t.dataset;
      ui.opt[k][f] = t.dataset.num ? +v : v;
      renderModal();
      return;
    }
    case 'archive':
      await store.update(t.dataset.id, { archived: true });
      if (route.id === t.dataset.id) {
        route = { screen: 'home', id: null };
        render();
      }
      return;
    case 'switch':
      if (practice) {
        clearTimeout(pracT);
        me = other(me);
        ui.g = {};
        cvDestroy();
        render();
        {
          const g0 = cur();
          if (!(route.screen === 'game' && g0 && G[g0.type] && G[g0.type].cv)) toast('Now playing as ' + nameOf(me));
        }
        return;
      }
      /* a phone never switches to the other player */ if (!me) openModal('who');
      return;
    case 'practice-on':
      return;
    case 'practice-off':
      store.setPractice(false);
      return;
    case 'nudge':
      nudgeSend();
      return;
    case 'who':
      if (me && t.dataset.p !== me) {
        closeModal();
        toast('This phone always plays as ' + nm(me) + '.');
        return;
      }
      me = t.dataset.p;
      try {
        localStorage.setItem('gn2-me', me);
        const rr = PPL.rooms.find(x => x.k === window.GN_ROOM);
        if (rr) {
          rr.seat = me;
          pplSave();
        }
      } catch (e) {
        report(e);
      }
      closeModal();
      ui.g = {};
      cvDestroy();
      if (route.screen === 'settings') route = { screen: 'home', id: null };
      render();
      return;
    case 'names':
      openModal('names');
      return;
    case 'myname-save': {
      if (!me) return;
      const v = (($('#nme') || {}).value || '').trim().slice(0, 16) || nm(me);
      names = { ...names, [me]: v };
      await store.setNames(names);
      closeModal();
      render();
      return;
    }
    case 'back-who':
      openModal('who');
      return;
    case 'names-save': {
      const n1 = $('#n1').value.trim() || 'Player 1',
        n2 = $('#n2').value.trim() || 'Player 2';
      names = { p1: n1.slice(0, 16), p2: n2.slice(0, 16) };
      await store.setNames(names);
      if (me) closeModal();
      else openModal('who');
      render();
      return;
    }
  }
  const k = a.split('-')[0];
  if (G[k]) await G[k].act(a, t, g && g.type === k ? g : null);
});
