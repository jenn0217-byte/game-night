/* 'Your gear' on game sheets */
(function () {
  /* [the sheet's game keys, its title, what you can choose there, the words above the choices] */
  const GAMES = [
    [['cornhole'], /Cornhole/, 'corn', 'Bags'],
    [['tvdarts'], /Darts/, 'dart', 'Flights'],
    [['race'], /Sorry/, 'pawn', 'Pawns'],
    [['hockey'], /Air Hockey/, 'mallet', 'Mallet'],
    [['bowl'], /Bowling/, 'bowl', 'Bowling ball'],
    [['c4'], /Connect 4/, 'c4', 'Discs'],
    [['golf'], /Mini Golf/, 'golf', 'Golf ball'],
    [['golf'], /Mini Golf/, 'putt', 'Putter'],
    [['kart'], /Kart Dash/, 'kart', 'Ride'],
    [['life'], /Game of Life|^Life/, 'life', 'Car'],
    [['ws'], /Word Search/, 'mark', 'Marker'],
    [['fish', 'gin', 'memory'], /Go Fish|Gin Rummy|Memory Match/, 'card', 'Card backs'],
    [['trail', 'slides'], /Candy Land|Chutes/, 'board', 'Pawn'],
    [['tennis', 'pong'], /Tennis|Ping Pong/, 'racket', 'Racket'],
    [['bingo'], /Bingo/, 'stamp', 'Bingo stamp'],
    [['hoops'], /Hoops/, 'hoop', 'Basketball'],
    [['cup'], /Cup Pong/, 'cup', 'Cups'],
    [['ttt', 'uttt'], /Tic Tac Toe/, 'xo', 'X and O'],
  ];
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
  /* most games open #modal .sheet; the ones that ask phone or TV first (Darts) have a page of their own */
  const inject = () => document.querySelectorAll('#modal .sheet, .bothsh .bsin[data-gk]').forEach(addGear);
  function addGear(element) {
    try {
      if (element.querySelector('.gearbox')) return;
      const k = element.dataset.gk || '';
      const play = element.querySelector('[data-act="vb-go"][data-k],[data-act="vb-human"][data-k]'),
        key = k || (play ? play.dataset.k : ''),
        title = (element.querySelector('h2, .bsin > h3') || {}).textContent || '',
        found = GAMES.filter(([keys, name]) => (key ? keys.includes(key) : name.test(title)));
      const h = found.map(([, , gear, words]) => row(gear, words)).join('');
      if (!h) return;
      const box = document.createElement('div');
      box.className = 'gearbox';
      box.innerHTML = `<p class="gearh">Your gear</p>${h}<p class="gearn">Bought in the Shop. Colors are in the shop.</p>`;
      const heading = element.querySelector('h2, .bsin > h3');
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
