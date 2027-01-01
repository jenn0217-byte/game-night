/*
 * Turn wait: when the other player moves, keep showing THEIR turn on my phone until their move has
 * finished playing (ball flying, token walking, cards flipping back, pins falling). Only then does my
 * phone say it's my turn, ding and take my taps. Hooks a game can give: G.x.holdTurn(g) (game shows
 * the hold itself; shared code only holds the ding), G.x.busy(g) (move animation running). Shared
 * checks: Table Canvas games (TCV), bowling/archery replays, Sea Battle replay, finite CSS animations
 * inside #view.
 */
const TurnWait = {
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
    slides: game => {
      const A = LADDER_MOTION[game.id];
      return !!(A && !A.done);
    },
    pool: game => {
      const st = TurnWait.cvSt(game);
      return !!(st && st.sim);
    },
    memory: game => !!(ui.g && ui.g.mmMiss && Date.now() < ui.g.mmMiss.until),
  },
  cvSt(game) {
    try {
      const current = canvasGame.cur;
      return current && current.id === game.id ? current.st : null;
    } catch (_) {
      return null;
    }
  },
  busy(game) {
    if (!game) return false;
    const T = G[game.type];
    if (!T) return false;
    const now = performance.now();
    try {
      if (T.holdTurn && T.holdTurn(game)) return true;
    } catch (error) {
      report(error);
    }
    try {
      if (T.busy && !this.NOBUSY.has(game.type) && T.busy(game)) return true;
    } catch (error) {
      report(error);
    }
    try {
      const state = turnCanvas.S;
      if (
        state &&
        turnCanvas.id === game.id &&
        (!!state.play || (state.landT && now - state.landT < 600) || (state.boomT && now - state.boomT < 1500))
      )
        return true;
    } catch (error) {
      report(error);
    }
    try {
      const state = this.cvSt(game);
      if (state) {
        if (game.type === 'bowl' && (state.play || state.rest)) return true;
        if (game.type === 'archery' && (state.rp || state.fly || state.land)) return true;
      }
    } catch (error) {
      report(error);
    }
    if (game.type === 'battle' && ui.g && ui.g.rp) return true;
    try {
      const f = this.extra[game.type];
      if (f && f(game)) return true;
    } catch (error) {
      report(error);
    }
    try {
      const view = document.getElementById('view');
      if (view && document.getAnimations) {
        for (const animation of document.getAnimations()) {
          if (animation.playState !== 'running') continue;
          const effect = animation.effect,
            target = effect && effect.target;
          if (!target || !view.contains(target)) continue;
          if (animation.animationName === 'rise' || (target.closest && target.closest('.bar'))) continue;
          const computedTiming = effect.getComputedTiming();
          if (!isFinite(computedTiming.endTime) || computedTiming.endTime > 12000) continue;
          if (computedTiming.endTime - (computedTiming.localTime || 0) > 60) return true;
        }
      }
    } catch (error) {
      report(error);
    }
    return false;
  },
  /* a move from the other player just made it my turn in the game on screen */
  begin(game, prev) {
    const T = G[game.type];
    this.stop();
    this.id = game.id;
    this.prev = prev || other(me);
    this.t0 = performance.now();
    this.free = 0;
    this.mask = !this.NOMASK.has(game.type) && !T.holdTurn;
    this.ding = !(() => {
      try {
        return !!(T.holdDing && T.holdDing(game));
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
    attempt(() => {
      const T = G[g.type];
      if (T.holdDing && T.holdDing(g)) this.ding = false;
    });
    document.body.classList.add('gntw');
    this.iv = setInterval(() => this.poll(), 100);
  },
  poll() {
    const game = cur();
    if (!game || game.id !== this.id) {
      this.stop();
      return;
    }
    if (performance.now() - this.t0 > this.CAP || game.status !== 'active' || game.turn !== me) {
      this.end(false);
      return;
    }
    if (this.busy(game)) {
      this.free = 0;
      return;
    }
    if (++this.free >= 3) this.end(false);
  },
  end(quick) {
    // quick: unused
    const game = cur(),
      was = this.id,
      mask = this.mask,
      ding = this.ding;
    this.stop();
    if (!game || game.id !== was) return;
    if (mask) render();
    if (ding && game.status === 'active' && game.turn === me)
      setTimeout(
        () => {
          const game = cur();
          if (game && game.id === was && game.turn === me && game.status === 'active') playSound('ding');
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
  on(game) {
    return !!(game && this.id && game.id === this.id);
  },
  view(game) {
    if (!game || !this.mask || game.id !== this.id || game.turn !== me || game.status !== 'active') return game;
    if (performance.now() - this.t0 > this.CAP + 500 || (!this.iv && performance.now() - this.t0 > 400)) {
      const id = this.id;
      this.stop();
      setTimeout(() => {
        const game = cur();
        if (game && game.id === id && game.turn === me && game.status === 'active') playSound('ding');
      }, 0);
      return game;
    }
    return { ...game, turn: this.prev };
  },
};
/* while the other player's move is still playing, taps on a canvas board do nothing */
['pointerdown', 'touchstart', 'mousedown', 'click'].forEach(ev =>
  document.addEventListener(
    ev,
    event => {
      if (!TurnWait.id) return;
      const view = document.getElementById('view'),
        target = event.target;
      if (!view || !target || !target.closest || !view.contains(target)) return;
      /*
       * buttons still work (the held view only shows what the other player's turn allows); canvas
       * boards read the live game, so hold them
       */
      if (!(target.tagName === 'CANVAS' || target.tagName === 'canvas' || target.closest('#cv-host,#tcvhost,.tcvhost')))
        return;
      const g = cur();
      if (!TurnWait.on(g) || !TurnWait.mask) return;
      event.stopPropagation();
      if (event.cancelable && ev !== 'touchstart') event.preventDefault();
    },
    { capture: true, passive: false },
  ),
);
/* a hold can never outlive its timer */
document.addEventListener(
  'pointerdown',
  event => {
    if (!TurnWait.id || !TurnWait.mask) return;
    const view = document.getElementById('view'),
      target = event.target;
    if (!view || !target || !view.contains(target)) return;
    if (performance.now() - TurnWait.t0 > 1200)
      setTimeout(() => {
        if (TurnWait.id) TurnWait.end(false);
      }, 0);
  },
  true,
);
window.TurnWait = TurnWait;

const RunningAnimations = {
  q: '.tcap,.fpill,.fhelp,.dab,.fcard,.dcap,.fcap,.icap,.gp-sheet,.mtpiece.new,.fmsg small,.lp-pill',
  k(element) {
    const p = element.parentElement;
    return (
      element.className +
      '|' +
      (p && p.parentElement ? Array.prototype.indexOf.call(p.parentElement.children, p) : 0) +
      '|' +
      (element.matches('.fcard')
        ? JSON.stringify(element.dataset)
        : element.textContent + (p ? Array.prototype.indexOf.call(p.children, element) : 0))
    );
  },
  a: element => {
    try {
      return element.getAnimations().filter(animation => animation.effect.getTiming().iterations !== Infinity);
    } catch (_) {
      return [];
    }
  },
  snap(element) {
    if (!element || route.screen !== 'game') return null;
    const elements = element.querySelectorAll(this.q);
    if (!elements.length) return null;
    const m = new Map(),
      was = new Set(elements);
    for (const element of elements) {
      const A = this.a(element),
        t = A.length ? Math.min(...A.map(a => +a.currentTime || 0)) : 1e6;
      m.set(this.k(element), t);
    }
    return { m, was, g: element.waitGame };
  },
  keep(element, options) {
    if (!options || route.screen !== 'game' || element.waitGame !== options.g) return;
    for (const e of element.querySelectorAll(this.q)) {
      if (options.was.has(e)) continue;
      const t = options.m.get(this.k(e));
      if (t == null) continue;
      for (const a of this.a(e))
        attempt(() => {
          const endTime = a.effect.getComputedTiming().endTime;
          if (t >= endTime) a.finish();
          else a.currentTime = t;
        });
    }
  },
};
function render(...args) {
  if (store.drawnLater || MenuRests.holds()) return;
  return throughSteps(render, plainRender, args);
}
function plainRender() {
  applyGameColor();
  attempt(() => pushWatch());
  if (drag || ui.penDown) {
    ui.needRender = true;
    return;
  }
  ui.vpKey = viewportKey();
  renderChips();
  if (ui.navDir) ui.enter = false;
  if (ui.coveredChange) ui.navDir = 0;
  const navSnapEl = ui.navDir ? snapshotPage() : null;
  const element = $('#view'),
    focused = document.activeElement,
    fid = focused && focused.id && element.contains(focused) ? focused.id : null,
    pos = fid ? focused.selectionStart : null;
  const game = TurnWait.view(cur());
  let stl = null;
  attempt(() => (stl = RunningAnimations.snap(element)));
  if (route.screen === 'settings' && me) {
    document.body.classList.remove('ingame');
    document.documentElement.classList.remove('ingame');
    closeCanvas();
    element.waitGame = null;
    element.innerHTML = viewSettings();
  } else if (route.screen === 'chars' && me) {
    document.body.classList.remove('ingame');
    document.documentElement.classList.remove('ingame');
    closeCanvas();
    if (!document.getElementById('chx')) {
      element.innerHTML = CH.view();
      CH.paint();
    }
  } else if (route.screen === 'game' && game && G[game.type] && me) {
    document.body.classList.add('ingame');
    document.documentElement.classList.add('ingame');
    window.tableLooks(game);
    {
      const T = G[game.type],
        morph = T.morph && window.morphInto && window.morphInto.begin ? window.morphInto : null;
      if (!morph) {
        const page = T.view(game);
        // news during an arcade game leaves its picture and buttons alone: a thumb may be holding one of them
        if (!(arcadeGoesOn(game) && element.runPage === page)) element.innerHTML = page;
        element.runPage = ARS ? page : null;
      } else {
        const can = element.waitGame === game.id,
          pp = t => {
            layoutGame(game, t);
            if (T.mprep) T.mprep(t, element);
          };
        let h,
          ok = false;
        morph.begin(can);
        try {
          h = T.view(game);
        } catch (error) {
          morph.end(false);
          throw error;
        }
        if (can) {
          attempt(() => {
            morph(element, h, pp);
            ok = true;
          });
          if (!ok) {
            morph.begin(false);
            h = T.view(game);
            attempt(() => {
              morph(element, h, pp);
              ok = true;
            });
          }
        }
        if (!ok) element.innerHTML = h;
        morph.end(true);
      }
      element.waitGame = game.id;
    }
    layoutGame(game);
    rulesAuto(game);
    if (G[game.type].cv && document.getElementById('cv-host')) mountCanvas(game, G[game.type].cv);
    else closeCanvas();
    if (G[game.type].after) G[game.type].after(game);
    shellGame(game);
    attempt(() => boardZoom(game));
    if (!(game.status === 'done' && game.type === 'life')) CH.resultMoment(game);
  } else {
    document.body.classList.remove('ingame');
    document.documentElement.classList.remove('ingame');
    closeCanvas();
    if (route.screen !== 'game' || game) route = { screen: 'home', id: null };
    element.waitGame = null;
    namePage();
    if (homeTab === 'play') HomeRedraw.draw(element, viewHome());
    else element.innerHTML = viewHome();
  }
  if (fid) {
    const el = document.getElementById(fid);
    if (el) {
      el.focus();
      attempt(() => el.setSelectionRange(pos, pos));
    }
  }
  if (stl) attempt(() => RunningAnimations.keep(element, stl));
  if (route.screen === 'game') practiceHandoff();
  shellNotify();
  attempt(() => hereBeat());
  {
    let element = document.getElementById('profov');
    if (ui.prof && me) {
      if (!element) {
        element = document.createElement('div');
        element.id = 'profov';
        document.body.appendChild(element);
      }
      element.innerHTML = profSheet(ui.prof);
    } else if (element) element.remove();
  }
  attempt(() => {
    achCheck();
    applyHoliday();
    netBar();
    updateBadge();
  });
  /* into a game and out of it the pink panel sweeps across: the old page stands still until the panel covers it */
  const covered = navSnapEl && window.pinkPanel?.covers();
  if (navSnapEl) {
    navSnapEl.classList.add(covered ? 'still' : ui.navDir > 0 ? 'fwd' : 'back');
    document.body.appendChild(navSnapEl);
  }
  if (covered) {
    window.pinkPanel.whenCovered(() => navSnapEl.remove());
    ui.navDir = 0;
    ui.zoomFrom = null;
  } else if (navSnapEl) {
    if (ui.navDir > 0) element.classList.add('navtop');
    setTimeout(() => {
      navSnapEl.remove();
      element.classList.remove('navtop');
    }, 460);
  }
  if (ui.navDir) {
    slidePage(ui.navDir);
    ui.navDir = 0;
  }
  attempt(() => tintTopBar());
  attempt(() => {
    if (ui.tour) {
      const element = document.getElementById('tourwrap');
      if (element) element.hidden = route.screen === 'chars';
      else tourPaint();
    }
  });
  if (ui.enter) {
    ui.enter = false;
    const gE = route.screen === 'game' ? cur() : null,
      TE = gE && G[gE.type];
    if (TE && TE.morph && me) {
      clearTimeout(ui.enterT);
      if (element.classList.contains('enter')) element.classList.remove('enter');
      const ks = [...element.children].filter(child => child.nodeType === 1 && !child.classList.contains('gnkeep'));
      ks.forEach(element => {
        element.style.animation = 'none';
      });
      void element.offsetWidth;
      ks.forEach(element => {
        let i = 1,
          p = element;
        while ((p = p.previousElementSibling)) i++;
        element.style.animation = 'rise .32s var(--ease) both';
        element.style.animationDelay = (i >= 5 ? 0.12 : i === 4 ? 0.09 : i === 3 ? 0.06 : i === 2 ? 0.03 : 0) + 's';
      });
      ui.enterT = setTimeout(() => {
        for (const child of element.children)
          if (child.style && child.style.animationName === 'rise') {
            child.style.animation = '';
            child.style.animationDelay = '';
          }
      }, 520);
    } else {
      if (element.classList.contains('enter')) {
        element.classList.remove('enter');
        void element.offsetWidth;
      }
      element.classList.add('enter');
      clearTimeout(ui.enterT);
      ui.enterT = setTimeout(() => element.classList.remove('enter'), 520);
    }
  }
}

document.addEventListener('change', event => {
  if (event.target.id === 'pool-power') {
    const v = +event.target.value / 100;
    event.target.value = 0;
    G.pool.fire(v);
  }
});
document.addEventListener('input', event => {
  if (event.target.id === 'pool-power' && canvasGame.cur) canvasGame.cur.st.power = +event.target.value / 100;
  const options = event.target.dataset && event.target.dataset.opt,
    gin = event.target.dataset && event.target.dataset.gin;
  if (options) {
    const [k, f] = options.split('.');
    ui.opt[k][f] = event.target.value;
  }
  if (gin) ui.g[gin] = event.target.value;
});
document.addEventListener('keydown', event => {
  if (ui.modal || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.target.matches && event.target.matches('input,textarea,select')) return;
  const g = cur();
  if (!g || !me) return;
  const L = event.key.length === 1 ? event.key.toUpperCase() : event.key;
  if (g.type === 'wordle') {
    if (/^[A-Z]$/.test(L)) G.wordle.act('wordle-k', { dataset: { l: L } }, g);
    else if (L === 'Backspace') G.wordle.act('wordle-del', null, g);
    else if (L === 'Enter') {
      event.preventDefault();
      G.wordle.act('wordle-enter', null, g);
    }
  } else if (g.type === 'hang' && /^[A-Z]$/.test(L)) G.hang.act('hang-key', { dataset: { l: L } }, g);
});
// what every button outside the games does
const TAPS = {
  chars() {
    ui.prof = null;
    CH.open(me);
    route = { screen: 'chars', id: null };
    $('#view').innerHTML = '';
    render();
    scrollTo(0, 0);
  },
  'ch-back'() {
    const editor = CH.editing();
    if (editor.dirty && !window.skippedWelcome && !window.leaveWithoutAsking) {
      askToKeepLook();
      return;
    }
    window.leaveWithoutAsking = 0;
    if (editor.dirty) {
      const d = CH.save();
      store.setChar(me, d);
      if (window.skippedWelcome) {
        window.skippedWelcome = 0;
        showSaved();
        return;
      }
      toast('Saved your character');
    }
    route = { screen: 'home', id: null };
    render();
    scrollTo(0, 0);
  },
  async 'ch-save'() {
    const d = CH.save();
    await withinTime(store.setChar(me, d));
    if (window.skippedWelcome) {
      window.skippedWelcome = 0;
      showSaved();
      return;
    }
    toast('Saved your character');
    const element = document.querySelector('[data-act=ch-save]');
    if (element) {
      element.disabled = true;
      element.textContent = 'Saved ✓';
    }
  },
  dark() {
    const on = !document.documentElement.classList.contains('dark');
    Saved.set('gn-dark', on ? 'on' : 'off');
    isDark();
    render();
  },
  settings() {
    route = { screen: 'settings', id: null };
    ui.navDir = 1;
    render();
    scrollTo(0, 0);
  },
  'set-back'() {
    route = { screen: 'home', id: null };
    ui.navDir = -1;
    render();
    scrollTo(0, 0);
  },
  async 'wp-on'() {
    await turnAlertsOn();
  },
  'wp-x'() {
    Saved.set('gn-wp-x', '1');
    render();
  },
  async 'wp-test'() {
    const ok = await sendAlert(me, 'Lavi Games', 'Alerts work! 🎲', 'gn-test');
    toast(
      ok
        ? 'Test sent. Check your lock screen.'
        : 'Couldn’t send it right now. The game box may be asleep, so try again in a minute.',
    );
  },
  async 'push-setup'() {
    await pushSetup();
  },
  async 'push-copy'() {
    const c = pushMyTopic();
    try {
      await navigator.clipboard.writeText(c);
      toast('Code copied');
    } catch (_) {
      toast(c);
    }
  },
  async 'push-test'() {
    const ok = await pushSend(me, 'Lavi Games', 'Notifications work! 🎲', { test: true });
    toast(ok ? 'Test sent. Check your lock screen.' : 'Could not reach ntfy. Check your connection.');
  },
  'set-hc'(element) {
    const on = element.dataset.v === 'on';
    Saved.set('gn-hc', on ? '1' : '0');
    document.documentElement.classList.toggle('hc', on);
    render();
  },
  'set-big'(element) {
    const on = element.dataset.v === 'on';
    document.documentElement.classList.toggle('gnbig', on);
    Saved.set('gn-bigtext', on ? '1' : '0');
    render();
  },
  'set-fast'(element) {
    Saved.set('gn-fast', element.dataset.v === 'on' ? '1' : '0');
    render();
  },
  'set-buzz'(element) {
    setBuzz(element.dataset.v === 'on');
    if (element.dataset.v === 'on') {
      navigator.vibrate(30);
    }
    render();
  },
  'set-snd'(element) {
    setMuted(element.dataset.v === 'off');
    render();
  },
  'set-mus'(element) {
    attempt(() => MenuMusic.set(element.dataset.v));
    render();
  },
  'set-dark'(element) {
    Saved.set('gn-dark', element.dataset.v);
    isDark();
    render();
  },
  'set-hol'(element) {
    Saved.set('gn-hol', element.dataset.v);
    render();
  },
  'set-editlist'() {
    route = { screen: 'home', id: null };
    setTab('new');
    ui.q = '';
    ui.homeEdit = true;
    render();
    scrollTo(0, 0);
  },
  prof(element) {
    ui.prof = element.dataset.p;
    render();
  },
  'prof-x'() {
    ui.prof = null;
    render();
  },
  mute() {
    setMuted(!SoundState.muted);
    if (!SoundState.muted) playSound('ding');
    toast(SoundState.muted ? 'Sound is off' : 'Sound is on');
    renderChips();
  },
  'home-edit'() {
    ui.homeEdit = !ui.homeEdit;
    render();
  },
  fav(element) {
    const f = homeChoices(),
      k = element.dataset.k;
    f.fav = f.fav.includes(k) ? f.fav.filter(x => x !== k) : [...f.fav, k];
    setHomeChoices(f);
    render();
  },
  hide(element) {
    const f = homeChoices(),
      k = element.dataset.k;
    f.hide = f.hide.includes(k) ? f.hide.filter(x => x !== k) : [...f.hide, k];
    if (f.hide.includes(k)) f.fav = f.fav.filter(x => x !== k);
    setHomeChoices(f);
    render();
  },
  tab(element) {
    setTab(element.dataset.t);
    if (element.dataset.g) ui.m5 = element.dataset.g;
    ui.q = '';
    ui.homeEdit = false;
    ui.tstOn = 0;
    render();
    scrollTo(0, 0);
    if (element.dataset.hcto) showPart(element.dataset.hcto);
  },
  pface(element) {
    const k = element.dataset.k || null;
    if (!k || k === window.FAMILY_ROOM) {
      ui.roomF = k;
      Visit.set('gn-roomf', k || '');
      render();
      return;
    }
    Visit.set('gn-roomf', k);
    roomSwitch(k, { tab: 'play' });
  },
  invite() {
    openModal('invite');
  },
  async pmylink() {
    try {
      const pk = await myPeopleRecord();
      const link = appLink('p=' + pk);
      const text = 'My Lavi Games sign-in. Opens Lavi Games as me. Do not share.';
      if (navigator.share) {
        try {
          await navigator.share({ title: 'My Lavi Games sign-in', text, url: link });
          return;
        } catch (error) {
          if (error && error.name === 'AbortError') return;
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
  },
  async 'link-share'() {
    await linkShare();
  },
  async 'link-copy'() {
    await linkCopy();
  },
  async preset(element) {
    const r = await resetPersonLink(element.dataset.k).catch(error => toast(error.message));
    if (r) {
      toast('New link made. The old one no longer works.');
      await sharePersonLink(r.link, r.name);
    }
  },
  async pcode() {
    await personCode().catch(error => toast(error.message));
  },
  async 'code-go'() {
    const wrong = await usePersonCode((document.getElementById('codein') || {}).value);
    if (wrong) toast(wrong);
  },
  testers() {
    ui.tstOn = 1;
    ui.tst = null;
    render();
    viewTestersLoad();
  },
  'tst-back'() {
    ui.tstOn = 0;
    render();
  },
  'tour-next'() {
    ui.tour.step = (ui.tour.step || 0) + 1;
    if (ui.tour.step === 1 && ui.tour.known) ui.tour.step = 2;
    tourPaint();
  },
  'tour-chars'() {
    ui.tour.step = 2;
    ui.tourBack = 1;
    tourPaint();
    document.getElementById('tourwrap').hidden = true;
    route = { screen: 'chars', id: null };
    render();
  },
  'tour-done'() {
    attempt(() => Saved.set('gn-tour-' + ui.tour.pk, '1'));
    ui.tour = null;
    tourPaint();
  },
  async 'tour-game'(element) {
    attempt(() => Saved.set('gn-tour-' + ui.tour.pk, '1'));
    ui.tour = null;
    tourPaint();
    const k = element.dataset.k;
    if (NO_SHEET_GAMES.has(k) && G[k]) {
      await G[k].start();
      return;
    }
    openModal('new-' + k);
  },
  async 'with-pick'(element) {
    const pendingNew = ui.pendingNew,
      r = element.dataset.k;
    closeModal();
    if (!pendingNew) return;
    if (r === window.FAMILY_ROOM) {
      if (NO_SHEET_GAMES.has(pendingNew) && G[pendingNew]) {
        await G[pendingNew].start();
        return;
      }
      openModal('new-' + pendingNew);
      return;
    }
    roomSwitch(r, { newk: pendingNew });
  },
  'menu-cat'(element) {
    const on = homeTab === 'new';
    setGroup(element.dataset.g);
    ui.q = '';
    ui.homeEdit = false;
    if (!on) setTab('new');
    render();
    if (!on || scrollY > 300) scrollTo(0, 0);
  },
  cat2(element) {
    ui.cat2 = element.dataset.c;
    render();
  },
  async surprise() {
    const k = surpriseKey();
    if (!k) return;
    const button = document.createElement('button');
    button.dataset.act = 'new';
    button.dataset.k = k;
    button.hidden = true;
    document.body.appendChild(button);
    button.click();
    button.remove();
  },
  cat(element) {
    catSel = element.dataset.c;
    Saved.set('gn2-cat', catSel);
    render();
  },
  'res-all'() {
    ui.resAll = !ui.resAll;
    render();
  },
  'seen-all'() {
    notices().forEach(notice => markSeen(notice.g));
    render();
  },
  async rematch(element) {
    const game = games.find(game => game.id === element.dataset.id);
    if (!game || !G[game.type]) return;
    const r = game.rematchId && games.find(x => x.id === game.rematchId && x.status !== 'done' && !x.archived);
    if (r) {
      go(r.id);
      return;
    }
    ui.rematchFrom = game.id;
    const prev = route;
    route = { screen: 'game', id: game.id };
    try {
      await G[game.type].act(game.type + '-again', element, game);
    } catch (err) {
      console.error(err);
    }
    if (route.screen === 'game' && route.id === game.id) {
      route = prev;
      if (!ui.modal) ui.rematchFrom = null;
      render();
    }
  },
  home() {
    const leave = () => {
      route = { screen: 'home', id: null };
      ui.g = {};
      ui.enter = true;
      ui.navDir = -1;
      render();
      scrollTo(0, ui.homeY || 0);
    };
    if (route.screen === 'game' && window.pinkPanel) window.pinkPanel.goBehind(leave);
    else leave();
  },
  open(element) {
    if (element.dataset.room && element.dataset.room !== window.FAMILY_ROOM) {
      roomSwitch(element.dataset.room, { open: element.dataset.id });
      return;
    }
    const rect = element.getBoundingClientRect();
    ui.zoomFrom = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    const { id } = element.dataset,
      game = games.find(game => game.id === id);
    /* a game that opens in stages has its own cover */
    if (route.screen === 'home' && window.pinkPanel && game && !G[game.type]?.stage)
      window.pinkPanel.goBehind(() => go(id));
    else go(id);
  },
  async new(element) {
    ui.rematchFrom = null;
    if (multi() && !ui.roomF && peopleList().length > 1 && route.screen === 'home' && homeTab !== 'stats') {
      ui.pendingNew = element.dataset.k;
      openModal('with');
      return;
    }
    if (NO_SHEET_GAMES.has(element.dataset.k) && G[element.dataset.k]) {
      await G[element.dataset.k].start();
      return;
    }
    openModal('new-' + element.dataset.k);
  },
  rules() {
    const g = cur();
    if (g) openModal('rules-' + g.type);
  },
  resign(element) {
    element.dataset.act = 'resign2';
    element.textContent = 'Tap again to give ' + nameOf(other(me)) + ' the win';
  },
  async resign2() {
    const game = cur();
    closeModal();
    if (game && game.status === 'active') {
      const p = { status: 'done', winner: other(me), resigned: me, updatedAt: now(), finishedAt: now() };
      attempt(() => {
        clearTimeout((store.pend[game.id] || {}).t);
        delete store.pend[game.id];
        undoBar();
      });
      await store.run(
        db => db.doc('games/' + game.id).update(p),
        () => {
          if (store.local.games[game.id]) deepMerge(store.local.games[game.id], p);
        },
      );
      toast('You resigned. ' + nameOf(other(me)) + ' wins this one.');
    }
  },
  async gcol(element) {
    await setGameColor(element.dataset.v);
  },
  close() {
    ui.rematchFrom = null;
    closeModal();
  },
  opt(element) {
    const { k, f, v } = element.dataset;
    ui.opt[k][f] = element.dataset.num ? +v : v;
    renderModal();
  },
  async archive(element) {
    await store.update(element.dataset.id, { archived: true });
    if (route.id === element.dataset.id) {
      route = { screen: 'home', id: null };
      render();
    }
  },
  switch() {
    if (practice) {
      clearTimeout(practiceTimer);
      me = other(me);
      ui.g = {};
      closeCanvas();
      render();
      {
        const game = cur();
        if (!(route.screen === 'game' && game && G[game.type] && G[game.type].cv))
          toast('Now playing as ' + nameOf(me));
      }
      return;
    }
    // a phone never switches to the other player
    if (!me) openModal('who');
  },
  'practice-on'() {},
  'practice-off'() {
    store.setPractice(false);
  },
  nudge() {
    nudgeSend();
  },
  who(element) {
    if (me && element.dataset.p !== me) {
      closeModal();
      toast('This phone always plays as ' + nameHtml(me) + '.');
      return;
    }
    me = element.dataset.p;
    attempt(() => {
      Saved.set('gn2-me', me);
      const room = peopleStore.rooms.find(room => room.k === window.FAMILY_ROOM);
      if (room) {
        room.seat = me;
        savePeople();
      }
    });
    closeModal();
    ui.g = {};
    closeCanvas();
    if (route.screen === 'settings') route = { screen: 'home', id: null };
    render();
  },
  names() {
    if (nameFixed()) return toast('You log in with your name, so it stays the same.');
    openModal('names');
  },
  async 'myname-save'() {
    if (!me) return;
    const v = (($('#nme') || {}).value || '').trim().slice(0, 16) || nameHtml(me);
    names = { ...names, [me]: v };
    await store.setNames(names);
    closeModal();
    render();
  },
  'back-who'() {
    openModal('who');
  },
  async 'names-save'() {
    const n1 = $('#n1').value.trim() || 'Player 1',
      n2 = $('#n2').value.trim() || 'Player 2';
    names = { p1: n1.slice(0, 16), p2: n2.slice(0, 16) };
    await store.setNames(names);
    if (me) closeModal();
    else openModal('who');
    render();
  },
};
document.addEventListener('click', async event => {
  const target = event.target.closest('[data-act]');
  if (!target || target.disabled) return;
  const act = target.dataset.act;
  if (!me && !['who', 'names', 'names-save', 'back-who', 'code-go'].includes(act)) {
    openModal('who');
    return;
  }
  const game = cur();
  if (/-again$/.test(act) && game && game.status === 'done' && game.rematchId) {
    const r = games.find(x => x.id === game.rematchId && x.status !== 'done' && !x.archived);
    if (r) {
      go(r.id);
      return;
    }
  }
  if (TAPS[act]) return TAPS[act](target, game, event);
  const k = act.split('-')[0];
  if (G[k]) await G[k].act(act, target, game && game.type === k ? game : null);
});
