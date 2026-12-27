/* shared: a sheet that is redrawn while open keeps its place (no second slide-up) */
(() => {
  let last = null;
  around(renderModal, (next, ...args) => {
    let st = 0,
      had = null;
    try {
      const m = document.getElementById('modal'),
        sh = m && !m.hidden ? m.querySelector('.sheet') : null;
      if (sh && ui.modal && ui.modal === last) {
        had = 1;
        st = sh.scrollTop;
      }
    } catch (e) {
      report(e);
    }
    const r = next(...args);
    try {
      last = ui.modal || null;
      if (had && ui.modal) {
        const sh = document.querySelector('#modal .sheet');
        if (sh) {
          sh.classList.add('gnstay');
          if (st) sh.scrollTop = st;
        }
      }
    } catch (e) {
      report(e);
    }
    return r;
  });

  around(closeModal, (next, ...args) => {
    last = null;
    return next(...args);
  });
})();
/*
 * shared: the holiday theme class was taken off <html> and put back on every render (two class
 * changes on the root = the whole page restyled and repainted on every render while a holiday theme
 * is on). Now nothing is touched when it is already right
 */
(() => {
  around(holApply, (next, ...args) => {
    try {
      const h = holiday(),
        want = h ? HOL[h][2] : null,
        cl = document.documentElement.classList,
        fx = document.getElementById('holfx');
      if (Object.values(HOL).every(x => cl.contains(x[2]) === (x[2] === want))) {
        if (!h) {
          if (fx) fx.remove();
          return;
        }
        if (fx && fx.dataset.h === h) {
          const hid = !(route.screen === 'home' && (typeof homeTab === 'undefined' || homeTab === 'play') && !ui.prof);
          if (fx.hidden !== hid) fx.hidden = hid;
          return;
        }
      }
    } catch (e) {
      report(e);
    }
    return next(...args);
  });
})();
