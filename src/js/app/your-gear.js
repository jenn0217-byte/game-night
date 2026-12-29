/* 'Your gear' on game sheets */
(function () {
  const MAP = {
    bowl: [['bowl', 'Bowling ball']],
    c4: [['c4', 'Discs']],
    golf: [['golf', 'Golf ball']],
    kart: [['kart', 'Ride']],
  };
  const PIC = {};
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function row(g, lbl) {
    const G = window.GearRow;
    if (!G) return '';
    const L = G.list(g);
    if (!L.length) return '';
    const cur = G.cur(g);
    return (
      `<div class="gear" data-gearg="${g}"><p class="gearl">${esc(lbl)}</p><div class="gearr">` +
      [{ id: '', name: 'Standard' }]
        .concat(L)
        .map(
          i =>
            `<button type="button" class="gearc${cur === i.id ? ' on' : ''}" data-gear="${g}" data-gid="${i.id}" aria-pressed="${cur === i.id}">${i.id ? `<img alt=""${PIC[i.id] ? ` src="${PIC[i.id]}"` : ''} data-gearpic="${i.id}">` : '<span class="gears">⭐</span>'}<b>${esc(i.name)}</b></button>`,
        )
        .join('') +
      '</div></div>'
    );
  }
  function fill(root) {
    for (const im of root.querySelectorAll('img[data-gearpic]:not([src])')) {
      const id = im.dataset.gearpic;
      (PIC[id] ? Promise.resolve(PIC[id]) : window.GearRow.pic(id).then(u => (PIC[id] = u)))
        .then(u => {
          im.src = u;
        })
        .catch(() => {
          im.replaceWith(Object.assign(document.createElement('span'), { className: 'gears', textContent: '🎁' }));
        });
    }
  }
  function inject() {
    try {
      const sh = document.querySelector('#modal .sheet');
      if (!sh || sh.querySelector('.gearbox')) return;
      const k = sh.dataset.gk || '';
      const key =
        k ||
        (() => {
          const b = sh.querySelector('[data-act="vb-go"][data-k],[data-act="vb-human"][data-k]');
          if (b) return b.dataset.k;
          const t = (sh.querySelector('h2') || {}).textContent || '';
          return /Kart Dash/.test(t)
            ? 'kart'
            : /Bowling/.test(t)
              ? 'bowl'
              : /Connect 4/.test(t)
                ? 'c4'
                : /Mini Golf/.test(t)
                  ? 'golf'
                  : '';
        })();
      const M = MAP[key];
      if (!M) return;
      const h = M.map(([g, l]) => row(g, l)).join('');
      if (!h) return;
      const box = document.createElement('div');
      box.className = 'gearbox';
      box.innerHTML = `<p class="gearh">Your gear</p>${h}<p class="gearn">Bought in the Shop. Colors are in the shop.</p>`;
      const h2 = sh.querySelector('h2');
      if (h2 && h2.nextElementSibling && h2.nextElementSibling.matches('p')) h2.nextElementSibling.after(box);
      else if (h2) h2.after(box);
      else sh.prepend(box);
      fill(box);
    } catch (e) {
      console.warn('gear', e);
    }
  }
  new MutationObserver(() => inject()).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('[data-gear]');
      if (!b) return;
      e.stopPropagation();
      e.preventDefault();
      const g = b.dataset.gear,
        id = b.dataset.gid;
      window.GearRow.set(g, id);
      b.parentNode.querySelectorAll('[data-gear]').forEach(x => {
        const on = x === b;
        x.classList.toggle('on', on);
        x.setAttribute('aria-pressed', on);
      });
      playSound('tap');
    },
    true,
  );
  const st = document.createElement('style');
  st.textContent = `
    .gearbox {
      margin: 10px 0 6px;
      padding: 10px 12px;
      border-radius: 16px;
      background: #f6f3ff;
    }
    .gearh {
      margin: 0 0 4px;
      font:
        800 0.95rem Fredoka,
        var(--display, inherit);
    }
    .gearl {
      margin: 6px 0 4px;
      font: 800 0.72rem var(--display, inherit);
      letter-spacing: 0.06em;
      text-transform: uppercase;
      opacity: 0.6;
    }
    .gearr {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 2px;
    }
    .gearc {
      flex: none;
      width: 78px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      padding: 6px 4px;
      border-radius: 14px;
      border: 2px solid transparent;
      background: #fff;
      font: inherit;
      color: inherit;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }
    .gearc.on {
      border-color: #ff4f8b;
      background: #fff1f6;
    }
    .gearc img,
    .gearc .gears {
      width: 56px;
      height: 56px;
      object-fit: contain;
      display: grid;
      place-items: center;
      font-size: 28px;
    }
    .gearc b {
      font-size: 0.7rem;
      line-height: 1.1;
      text-align: center;
    }
    .gearn {
      margin: 6px 0 0;
      font-size: 0.75rem;
      opacity: 0.6;
    }
    html.dark .gearbox {
      background: #2a2b36;
    }
    html.dark .gearc {
      background: #1f2029;
    }
    html.dark .gearc.on {
      background: #3a2030;
    }
  `;
  document.head.appendChild(st);
})();
