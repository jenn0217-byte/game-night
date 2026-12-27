/* Clue: work done while nobody is waiting for it */
/* the warm-up copy of the Suggest rows has every chip selected (the first scaled raster of each picture is paid at idle) */
{
  around(kqWarmJobs, (next, ...args) => {
    const W = next(...args);
    try {
      if (W.length === 11) {
        const on = f => g2 => String(f(g2) || '').replace(/class="cpk2 /g, 'class="cpk2 on ');
        W[1] = on(W[1]);
        W[2] = on(W[2]);
      }
    } catch (e) {
      report(e);
    }
    return W;
  });
}
/*
 * a rematch from a Clue game into the new Clue game is patched in place: same table, no screen slide,
 * so the board picture (9 room paintings) is kept as it is instead of being parsed, decoded and laid
 * out again under a slide
 */
/* pictures in Clue's sheets decode off the frame (a sheet of 6 portraits held a frame for their decode) */
{
  const v0 = G.clue.view;
  G.clue.view = function (g) {
    const h = v0.apply(this, arguments);
    return typeof h === 'string' ? h.replace(/<img (?!decoding)/g, '<img decoding="async" ') : h;
  };
}
let KQ_SWAP = null,
  KQ_SWAPID = '';
{
  around(create, (next, ...args) => {
    const [doc] = args;
    try {
      const c = cur();
      KQ_SWAP =
        doc &&
        doc.type === 'clue' &&
        c &&
        c.type === 'clue' &&
        route.screen === 'game' &&
        (doc.theme || 'manor') === (c.theme || 'manor')
          ? { from: c.id, t: performance.now() }
          : null;
    } catch (_) {
      KQ_SWAP = null;
    }
    return next(...args);
  });
}
{
  const swap = (id, v) => {
    KQ_SWAPID = id;
    route = { screen: 'game', id };
    ui.g = {};
    ui.enter = false;
    ui.navDir = 0;
    ui.zoomFrom = null;
    closeModal();
    v.__mg = id;
    document.querySelectorAll('body>.chres').forEach(e => e.remove());
    render();
    scrollTo(0, 0);
    setTimeout(() => {
      relayout();
    }, 350);
  };
  const goQ = instead(go, function (id) {
    try {
      const c = cur(),
        v = document.getElementById('view'),
        S = KQ_SWAP;
      KQ_SWAP = null;
      if (
        c &&
        S &&
        S.from === c.id &&
        performance.now() - S.t < 4000 &&
        c.id !== id &&
        route.screen === 'game' &&
        v &&
        v.__mg === c.id &&
        v.querySelector(':scope>.gp-clue') &&
        !(window.StagedOpen && (StagedOpen.run || StagedOpen.pre || StagedOpen.wait))
      ) {
        const t0 = performance.now(),
          self = this,
          args = arguments;
        /* the new game may reach the local list a frame after create calls go: wait for it (a render before would draw Home) */
        const wait = () => {
          const n = games.find(x => x.id === id);
          if (n) {
            if (n.type === 'clue' && route.screen === 'game' && route.id === c.id) swap(id, v);
            else if (route.id !== id) goQ.apply(self, args);
            return;
          }
          if (performance.now() - t0 < 2500 && route.screen === 'game' && route.id === c.id) {
            requestAnimationFrame(wait);
            return;
          }
          goQ.apply(self, args);
        };
        wait();
        return;
      }
    } catch (e) {
      report(e);
    }
    return goQ.apply(this, arguments);
  });
}

(() => {
  /* a rematch offer arrives with a ding and a pulse */
  const ANN9 = new Set();

  around(shellGame, (next, ...args) => {
    const [g] = args;
    const r0 = next(...args);
    try {
      if (g && g.status === 'done' && g.rematchId && g.type !== 'ws' && me) {
        const r = games.find(x => x.id === g.rematchId && x.status !== 'done' && !x.archived);
        if (r && r.by && r.by !== me && !ANN9.has(r.id)) {
          ANN9.add(r.id);
          let seen = Visit.get('gn-rmo-' + r.id) === '1';
          Visit.set('gn-rmo-' + r.id, '1');
          if (!seen) {
            gnSfx('ding');
            requestAnimationFrame(() => {
              document
                .querySelectorAll(`#view [data-act="${g.type}-again"],body>.chres [data-act=rematch]`)
                .forEach(b => {
                  b.classList.remove('gnrmpulse');
                  void b.offsetWidth;
                  b.classList.add('gnrmpulse');
                });
            });
          }
        }
      }
    } catch (e) {
      report(e);
    }
    return r0;
  });
})();

/* Clue: */
/* frame clock: when the last rAF ran, and when the last render / kqLite ended */
let KQ9_RAF = 0,
  KQ9_REND = 0;
{
  let on = false;
  const want = () => {
    try {
      const c = route.screen === 'game' && cur();
      return !!(c && c.type === 'clue') && !document.hidden;
    } catch (_) {
      return false;
    }
  };
  const f = t => {
    KQ9_RAF = performance.now();
    if (want()) requestAnimationFrame(f);
    else on = false;
  };
  window.clueWake = () => {
    if (!on && want()) {
      on = true;
      requestAnimationFrame(f);
    }
  };
  document.addEventListener('visibilitychange', () => window.clueWake());
}
{
  around(render, (next, ...args) => {
    try {
      return next(...args);
    } finally {
      KQ9_REND = performance.now();
      try {
        clueWake();
      } catch (e) {
        report(e);
      }
    }
  });
}
{
  around(kqLite, (next, ...args) => {
    try {
      return next(...args);
    } finally {
      KQ9_REND = performance.now();
    }
  });
}
/* staged steps skip a frame (at most 2) when the frame they would run in is already heavy */
function kqStage(k, max) {
  if (k.slice(-3) === '|-7') return max;
  let S = KQ_STG.get(k);
  if (!S) {
    if (KQ_STG.size > 24) KQ_STG.clear();
    S = { n: 0, p: 0 };
    KQ_STG.set(k, S);
  }
  if (S.n < max && !S.p) {
    S.p = 1;
    let done = false,
      tries = 0;
    const go = () => {
      if (done) return;
      const tn = performance.now();
      if (tries < 2 && !document.hidden && (tn - KQ9_RAF > 8 || tn - KQ9_REND < 4)) {
        tries++;
        requestAnimationFrame(() => setTimeout(go, 0));
        return;
      }
      done = true;
      S.p = 0;
      if (KQ_STG.get(k) !== S) return;
      S.n++;
      const c = cur();
      if (c && c.type === 'clue' && route.screen === 'game' && !drag) kqLite();
    };
    requestAnimationFrame(() => setTimeout(go, 0));
    setTimeout(() => {
      tries = 9;
      go();
    }, 150);
  }
  return S.n;
}
/* warm-up: build the hidden copy in one idle task, insert it in another */
let KQ9_WTOK = 0;
const kq9Idle = (tok, min, f) => {
  if (!window.requestIdleCallback) {
    KQ_WT = setTimeout(() => {
      if (tok === KQ9_WTOK) f();
    }, 40);
    return;
  }
  let n = 0;
  const w = d => {
    if (tok !== KQ9_WTOK) return;
    if (d.timeRemaining() < min && n++ < 12) {
      requestIdleCallback(w, { timeout: 600 });
      return;
    }
    f();
  };
  requestIdleCallback(w, { timeout: 600 });
};
function kqWarmStep() {
  clearTimeout(KQ_WT);
  const tok = ++KQ9_WTOK;
  const g = cur(),
    v = document.getElementById('view');
  let b = document.getElementById('kqwarm');
  if (!KQ_WQ.length || !g || g.type !== 'clue' || route.screen !== 'game' || !v || KQ_WFOR !== g.id) {
    KQ_WQ = [];
    if (b) b.remove();
    return;
  }
  const tn = performance.now();
  if (
    tn < KQ_BUSY + 250 ||
    tn - KQ_TAPAT < 700 ||
    document.hidden ||
    drag ||
    (navigator.scheduling && navigator.scheduling.isInputPending && navigator.scheduling.isInputPending())
  ) {
    KQ_WT = setTimeout(kqWarmStep, 300);
    return;
  }
  kq9Idle(tok, 12, () => {
    const g2 = cur();
    if (!g2 || g2.id !== g.id || route.screen !== 'game' || KQ_WFOR !== g.id || !KQ_WQ.length) {
      kqWarmStep();
      return;
    }
    const t2 = performance.now();
    if (t2 < KQ_BUSY + 250 || t2 - KQ_TAPAT < 700 || drag) {
      KQ_WT = setTimeout(kqWarmStep, 300);
      return;
    }
    let h = '';
    try {
      h = KQ_WQ.shift()(g2) || '';
    } catch (e) {
      report(e);
    }
    h = String(h).replace(/ (?:data-act|data-at|id)="[^"]*"/g, '');
    if (!h) {
      KQ_WT = setTimeout(kqWarmStep, 0);
      return;
    }
    const tb = performance.now();
    kq9Idle(tok, 8, () => {
      if (KQ_TAPAT >= tb) return;
      /* a tap since the build cancelled the warm-up */ const v2 = document.getElementById('view');
      let x = document.getElementById('kqwarm');
      const g3 = cur();
      if (!v2 || !g3 || g3.id !== g.id || route.screen !== 'game') {
        kqWarmStep();
        return;
      }
      if (!x || x.parentNode !== v2) {
        if (x) x.remove();
        x = document.createElement('div');
        x.id = 'kqwarm';
        x.className = 'gnkeep';
        x.setAttribute('aria-hidden', 'true');
        x.style.cssText =
          'position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;contain:strict;opacity:.01;pointer-events:none;z-index:2147483000';
        v2.appendChild(x);
      }
      x.innerHTML = h;
      let dn = false;
      const next = () => {
        if (dn || tok !== KQ9_WTOK) return;
        dn = true;
        clearTimeout(KQ_WT);
        KQ_WT = setTimeout(() => {
          if (tok !== KQ9_WTOK) return;
          const y = document.getElementById('kqwarm');
          if (y) y.innerHTML = '';
          kqWarmStep();
        }, 0);
      };
      KQ_WT = setTimeout(next, 400);
      requestAnimationFrame(next);
    });
  });
}
/* rematch in place: the bar colour cached for the old game id is the colour of the same table */
{
  const t9 = instead(gbarTint, function () {
    try {
      const m = gbarTint.__m || t9.__m;
      if (m && route.screen === 'game' && m.id !== route.id && KQ_SWAPID && route.id === KQ_SWAPID) {
        m.id = route.id;
        gbarTint.__m = m;
      }
    } catch (e) {
      report(e);
    }
    return t9.apply(this, arguments);
  });
}
