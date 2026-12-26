/* a tap on the dimmed area outside the standard help sheet closes it */
document.addEventListener('click', e => {
  try {
    if (e.target && e.target.id === 'modal' && ui.modal && ui.modal.startsWith('rules-')) {
      closeModal();
      gnFx('tick', { pitch: 0.7 });
    }
  } catch (e) {
    report(e);
  }
});
/* classes on <html> that stand in for the old body-level:has rules */
const gnHsSync = (() => {
  const R = document.documentElement,
    IDS = [
      ['tw-stage', 'hs-tw'],
      ['sea-main', 'hs-sea'],
      ['ice-st', 'hs-ice'],
      ['sg-stage', 'hs-sg'],
    ],
    CLS = [
      ['dots-sc', 'hs-dots'],
      ['cpstage', 'hs-cp'],
      ['fsc', 'hs-fsc'],
      ['mtwrap', 'hs-mt'],
    ];
  let was = '';
  return () => {
    try {
      let k = '';
      for (const [id, c] of IDS) if (document.getElementById(id)) k += c + ' ';
      if (document.querySelector('.dots-sc,.cpstage,.fsc,.mtwrap'))
        for (const [cl, c] of CLS) if (document.querySelector('.' + cl)) k += c + ' ';
      const t = document.getElementById('toast');
      if (t && !t.hidden) k += 'hs-toast ';
      if (document.querySelector('body>.chres')) k += 'hs-chres ';
      if (k === was) return;
      const a = new Set(k.split(' ')),
        b = new Set(was.split(' '));
      was = k;
      for (const c of b) if (c && !a.has(c)) R.classList.remove(c);
      for (const c of a) if (c && !b.has(c)) R.classList.add(c);
    } catch (e) {
      report(e);
    }
  };
})();
{
  around(render, (next, ...args) => {
    const x = next(...args);
    gnHsSync();
    return x;
  });

  around(layoutGame, (next, ...args) => {
    gnHsSync();
    return next(...args);
  });
  try {
    new MutationObserver(gnHsSync).observe(document.body, { childList: true });
    const t = document.getElementById('toast');
    if (t) new MutationObserver(gnHsSync).observe(t, { attributes: true, attributeFilter: ['hidden'] });
    const v = document.getElementById('view');
    if (v) new MutationObserver(gnHsSync).observe(v, { childList: true });
  } catch (e) {
    report(e);
  }
}
/* a reload inside a game that opts in (resume:true) comes back to that game */
{
  let want = null,
    last = null,
    t0 = Date.now();
  try {
    want = sessionStorage.getItem('gn-resume') || null;
  } catch (e) {
    report(e);
  }

  around(render, (next, ...args) => {
    const x = next(...args);
    try {
      if (want) {
        const g = games.find(y => y.id === want && !y.archived);
        if (Date.now() - t0 > 8000 || route.screen !== 'home' || ui.modal) want = null;
        else if (g) {
          const id = want;
          want = null;
          if (me && G[g.type] && G[g.type].resume) {
            route = { screen: 'game', id };
            ui.g = {};
            ui.enter = false;
            ui.navDir = 0;
            [350, 1100].forEach(ms =>
              setTimeout(() => {
                try {
                  if (route.screen === 'game' && route.id === id && !drag) {
                    ui.vpKey = '';
                    relayout();
                  }
                } catch (e) {
                  report(e);
                }
              }, ms),
            );
            return render();
          }
        }
      }
      if (!want) {
        const now = route.screen === 'game' && route.id ? route.id : '';
        if (now !== last) {
          last = now;
          sessionStorage.setItem('gn-resume', now);
        }
      }
    } catch (e) {
      report(e);
    }
    return x;
  });
  addEventListener(
    'pointerdown',
    () => {
      want = null;
    },
    { capture: true, once: true },
  );
}
/* shell controls that made no sound get a light one, unless the control already played its own */
document.addEventListener(
  'click',
  e => {
    try {
      const t = e.target;
      if (!t || !t.closest) return;
      const b = t.closest('[data-act]'),
        a = b && !b.disabled ? b.dataset.act : '';
      let sn = null;
      if (t.closest('.bzbtns button')) sn = ['tick', { pitch: 1.15, vol: 0.8 }];
      else if (t.closest('body>.chres')) sn = ['tick', { pitch: 0.8 }];
      else if (a === 'rules') sn = ['tick', {}];
      else if (a === 'gcol') sn = ['plip', { vol: 0.8 }];
      else if (a === 'close' && t.closest('#modal')) sn = ['tick', { pitch: 0.8 }];
      else if (a === 'home') sn = ['tick', { pitch: 0.7 }];
      else if (/-again$/.test(a)) sn = ['pop', { vol: 0.7 }];
      else if (/-helpx?$/.test(a)) sn = ['tick', { pitch: a.slice(-1) === 'x' ? 0.8 : 1 }];
      if (!sn) return;
      const t0 = performance.now(),
        go = () => {
          if ((window.__gnSndT || 0) >= t0) return;
          try {
            gnFx(sn[0], sn[1]);
          } catch (e) {
            report(e);
          }
        };
      try {
        const c = new MessageChannel();
        c.port1.onmessage = () => {
          c.port1.close();
          go();
        };
        c.port2.postMessage(0);
      } catch (_) {
        setTimeout(go, 0);
      }
    } catch (e) {
      report(e);
    }
  },
  true,
);
