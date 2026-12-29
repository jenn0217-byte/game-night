(() => {
  let element = null,
    bg = '',
    sz = '',
    ps = '',
    raf = 0;
  const V = () => document.getElementById('view');
  const clear = () => {
    if (element) {
      element.style.removeProperty('background-image');
      element.style.removeProperty('background-color');
      element = null;
    }
    bg = '';
    const style = document.body.style;
    style.removeProperty('background-image');
    style.removeProperty('background-size');
    style.removeProperty('background-position');
    style.removeProperty('background-repeat');
  };
  const run = () => {
    raf = 0;
    try {
      const v = V();
      const child =
        v && [...v.children].find(child => /(^|\s)(tsc|gp|fsc|c4scene|[a-z]+-sc)(\s|$)/.test(child.className || ''));
      if (!child || !document.body.classList.contains('ingame') || innerWidth < 600) {
        if (element || bg) clear();
        return;
      }
      if (child !== element) {
        clear();
        const backgroundImage = getComputedStyle(child).backgroundImage;
        const rect = child.getBoundingClientRect();
        if (
          !/gradient/.test(backgroundImage) ||
          /url\(/.test(backgroundImage) ||
          rect.height < innerHeight * 0.6 ||
          rect.width > innerWidth - 8
        )
          return;
        element = child;
        bg = backgroundImage;
        {
          const style = getComputedStyle(child);
          sz = style.backgroundSize.split(/,\s*/);
          ps = backgroundImage.split(/,\s*(?=[a-z-]*gradient)/).length;
        }
      }
      const rect = element.getBoundingClientRect(),
        style = document.body.style;
      style.setProperty('background-image', bg, 'important');
      const list = [],
        P = [];
      for (let i = 0; i < ps; i++) {
        const z = sz[i % sz.length];
        const f = /px/.test(z);
        list.push(f ? z : '100% ' + Math.round(rect.height) + 'px');
        P.push(f ? 'repeat' : 'no-repeat');
      }
      style.setProperty('background-size', list.join(','), 'important');
      style.setProperty('background-position', '0 ' + Math.round(rect.top) + 'px', 'important');
      style.setProperty('background-repeat', P.join(','), 'important');
      element.style.setProperty('background-image', 'none', 'important');
      element.style.setProperty('background-color', 'transparent', 'important');
    } catch (error) {
      report(error);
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
