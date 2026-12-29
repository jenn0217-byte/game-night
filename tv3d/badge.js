/* un34: one-phone 3D games: a title that spells the game's name is the game's badge logo, like on the start sheet (gl/<key>.svg) */
(() => {
  const q = new URLSearchParams(window.TV3DQ || location.search.slice(1)),
    key = q.get('g');
  if (!key) return;
  const norm = t =>
      String(t || '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, ''),
    im = new Image();
  let name = '',
    w = 0;
  const st = document.createElement('style');
  st.textContent = `
      body[data-ph="setup"] {
        --u34h: 44;
      }
      html #gm h1.h.u34b.u34b {
        color: transparent !important;
        -webkit-text-fill-color: transparent !important;
        text-shadow: none !important;
        background: var(--u34) left center/contain no-repeat !important;
        width: calc(var(--u34w) * var(--u34h, 36)) !important;
        max-width: 100% !important;
        height: calc(var(--u34h, 36) * 1px) !important;
        min-height: calc(var(--u34h, 36) * 1px) !important;
        flex: none !important;
        padding: 0 !important;
        overflow: hidden;
        white-space: nowrap;
      }
      html #gm h1.h.u34b > * {
        visibility: hidden;
      }
      html #gm h1.h.u34b ~ h1.h.u34b {
        display: none;
      }
    `;
  document.head.appendChild(st);
  let th = '';
  try {
    th = localStorage.getItem('lavi-theme') || '';
  } catch (error) {
    report(error);
  }
  const src = new URL('../gl/' + (/^(green|blue|red|grey)$/.test(th) ? th + '/' : '') + key + '.svg', document.baseURI)
    .href;
  function look() {
    if (!w) return;
    for (const h of document.querySelectorAll('#gm h1.h')) {
      const on = norm(h.textContent) === name;
      if (on !== h.classList.contains('u34b')) {
        h.classList.toggle('u34b', on);
        if (on) {
          h.style.setProperty('--u34', 'url(' + src + ')');
          h.style.setProperty('--u34w', w.toFixed(3) + 'px');
        }
      }
    }
  }
  fetch(src)
    .then(r => (r.ok ? r.text() : ''))
    .then(t => {
      const m = /<title>([^<]+)<\/title>/.exec(t),
        v = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(t);
      if (!m || !v) return;
      name = norm(m[1].replace(/&[a-z#0-9]+;/g, ''));
      im.onload = () => {
        w = v[1] / v[2];
        look();
      };
      im.src = src;
    })
    .catch(() => {});
  let p = 0;
  new MutationObserver(() => {
    if (!p) {
      p = 1;
      requestAnimationFrame(() => {
        p = 0;
        look();
      });
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
