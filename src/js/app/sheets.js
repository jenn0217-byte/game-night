/* shared: a sheet that is redrawn while open keeps its place (no second slide-up) */
(() => {
  let last = null;
  around(renderModal, (next, ...args) => {
    let st = 0,
      had = null;
    {
      const modal = document.getElementById('modal'),
        sh = modal && !modal.hidden ? modal.querySelector('.sheet') : null;
      if (sh && ui.modal && ui.modal === last) {
        had = 1;
        st = sh.scrollTop;
      }
    }
    const r = next(...args);
    last = ui.modal || null;
    if (had && ui.modal) {
      const element = document.querySelector('#modal .sheet');
      if (element) {
        element.classList.add('gnstay');
        if (st) element.scrollTop = st;
      }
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
  around(applyHoliday, (next, ...args) => {
    try {
      const h = holiday(),
        want = h ? HOLIDAYS[h][2] : null,
        classList = document.documentElement.classList,
        element = document.getElementById('holfx');
      if (Object.values(HOLIDAYS).every(x => classList.contains(x[2]) === (x[2] === want))) {
        if (!h) {
          if (element) element.remove();
          return;
        }
        if (element && element.dataset.h === h) {
          const hid = !(route.screen === 'home' && (typeof homeTab === 'undefined' || homeTab === 'play') && !ui.prof);
          if (element.hidden !== hid) element.hidden = hid;
          return;
        }
      }
    } catch (error) {
      report(error);
    }
    return next(...args);
  });
})();
