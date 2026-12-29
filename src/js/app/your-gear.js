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
  function row(game, lbl) {
    const gearRow = window.GearRow;
    if (!gearRow) return '';
    const L = gearRow.list(game);
    if (!L.length) return '';
    const cur = gearRow.cur(game);
    return (
      `<div class="gear" data-gearg="${game}"><p class="gearl">${esc(lbl)}</p><div class="gearr">` +
      [{ id: '', name: 'Standard' }]
        .concat(L)
        .map(
          i =>
            `<button type="button" class="gearc${cur === i.id ? ' on' : ''}" data-gear="${game}" data-gid="${i.id}" aria-pressed="${cur === i.id}">${i.id ? `<img alt=""${PIC[i.id] ? ` src="${PIC[i.id]}"` : ''} data-gearpic="${i.id}">` : '<span class="gears">⭐</span>'}<b>${esc(i.name)}</b></button>`,
        )
        .join('') +
      '</div></div>'
    );
  }
  function fill(root) {
    for (const element of root.querySelectorAll('img[data-gearpic]:not([src])')) {
      const id = element.dataset.gearpic;
      (PIC[id] ? Promise.resolve(PIC[id]) : window.GearRow.pic(id).then(u => (PIC[id] = u)))
        .then(u => {
          element.src = u;
        })
        .catch(() => {
          element.replaceWith(Object.assign(document.createElement('span'), { className: 'gears', textContent: '🎁' }));
        });
    }
  }
  function inject() {
    try {
      const element = document.querySelector('#modal .sheet');
      if (!element || element.querySelector('.gearbox')) return;
      const k = element.dataset.gk || '';
      const key =
        k ||
        (() => {
          const box = element.querySelector('[data-act="vb-go"][data-k],[data-act="vb-human"][data-k]');
          if (box) return box.dataset.k;
          const textContent = (element.querySelector('h2') || {}).textContent || '';
          return /Kart Dash/.test(textContent)
            ? 'kart'
            : /Bowling/.test(textContent)
              ? 'bowl'
              : /Connect 4/.test(textContent)
                ? 'c4'
                : /Mini Golf/.test(textContent)
                  ? 'golf'
                  : '';
        })();
      const M = MAP[key];
      if (!M) return;
      const h = M.map(([game, l]) => row(game, l)).join('');
      if (!h) return;
      const box = document.createElement('div');
      box.className = 'gearbox';
      box.innerHTML = `<p class="gearh">Your gear</p>${h}<p class="gearn">Bought in the Shop. Colors are in the shop.</p>`;
      const heading = element.querySelector('h2');
      if (heading && heading.nextElementSibling && heading.nextElementSibling.matches('p'))
        heading.nextElementSibling.after(box);
      else if (heading) heading.after(box);
      else element.prepend(box);
      fill(box);
    } catch (error) {
      console.warn('gear', error);
    }
  }
  new MutationObserver(() => inject()).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener(
    'click',
    event => {
      const button = event.target.closest && event.target.closest('[data-gear]');
      if (!button) return;
      event.stopPropagation();
      event.preventDefault();
      const gear = button.dataset.gear,
        gid = button.dataset.gid;
      window.GearRow.set(gear, gid);
      button.parentNode.querySelectorAll('[data-gear]').forEach(element => {
        const on = element === button;
        element.classList.toggle('on', on);
        element.setAttribute('aria-pressed', on);
      });
      playSound('tap');
    },
    true,
  );
  const style = document.createElement('style');
  style.textContent = `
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
  document.head.appendChild(style);
})();
