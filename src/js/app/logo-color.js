/* the Lavi Games logo pill in the chosen colour */ (() => {
  const LG = {
    green: 'gi/8375f180772988.webp?v=1',
    blue: 'gi/7da6bc49a2ae4c.webp?v=1',
    red: 'gi/ee13b48c00073d.webp?v=1',
    grey: 'gi/2fc6a081d4e8f4.webp?v=1',
  };
  const H = document.documentElement;
  let st = null;
  const up = () => {
    const t = H.dataset.ltheme;
    const u = LG[t];
    if (!st) {
      st = document.createElement('style');
      st.id = 'theme-p3-logo';
      document.head.appendChild(st);
    }
    const pc = window.LaviColors && LaviColors.color ? LaviColors.color('#E0428C') : '#E0428C';
    st.textContent = (u ? 'html:root{--uni-logo:url(' + u + ')}' : '') + 'html:root{--tile-play:' + pc + '}';
  };
  new MutationObserver(up).observe(H, { attributes: true, attributeFilter: ['data-ltheme'] });
  up();
})();
