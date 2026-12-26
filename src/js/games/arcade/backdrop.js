(() => {
  let el = null,
    bg = '',
    sz = '',
    ps = '',
    raf = 0;
  const V = () => document.getElementById('view');
  const clear = () => {
    if (el) {
      el.style.removeProperty('background-image');
      el = null;
    }
    bg = '';
    const b = document.body.style;
    b.removeProperty('background-image');
    b.removeProperty('background-size');
    b.removeProperty('background-position');
    b.removeProperty('background-repeat');
  };
  const run = () => {
    raf = 0;
    try {
      const v = V(),
        n = v && v.firstElementChild;
      const e = v && [...v.children].find(x => /(^|\s)(tsc|gp|[a-z]+-sc)(\s|$)/.test(x.className || ''));
      if (innerWidth < 600 || !e || !document.body.classList.contains('ingame')) {
        if (el || bg) clear();
        return;
      }
      if (e !== el) {
        clear();
        const c = getComputedStyle(e).backgroundImage;
        const r = e.getBoundingClientRect();
        if (!/gradient/.test(c) || /url\(/.test(c) || r.height < innerHeight * 0.6 || r.width > innerWidth - 8) return;
        el = e;
        bg = c;
        {
          const z = getComputedStyle(e);
          sz = z.backgroundSize.split(/,\s*/);
          ps = c.split(/,\s*(?=[a-z-]*gradient)/).length;
        }
      }
      const r = el.getBoundingClientRect(),
        b = document.body.style;
      b.setProperty('background-image', bg, 'important');
      const L = [],
        P = [];
      for (let i = 0; i < ps; i++) {
        const z = sz[i % sz.length];
        const f = /px/.test(z);
        L.push(f ? z : '100% ' + Math.round(r.height) + 'px');
        P.push(f ? 'repeat' : 'no-repeat');
      }
      b.setProperty('background-size', L.join(','), 'important');
      b.setProperty('background-position', '0 ' + Math.round(r.top) + 'px', 'important');
      b.setProperty('background-repeat', P.join(','), 'important');
      el.style.setProperty('background-image', 'none', 'important');
    } catch (e) {
      report(e);
    }
  };
  const q = () => {
    if (!raf) raf = requestAnimationFrame(run);
  };
  const go = () => {
    const v = V();
    if (!v) return setTimeout(go, 300);
    new MutationObserver(q).observe(v, { childList: true });
    new MutationObserver(q).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', q);
    q();
  };
  go();
})();
