/*
 * On a computer: the board and card games with the keyboard. The arrow keys move a ring from square to
 * square (or card to card), Enter or Space plays what the ring is on, the same way a tap does.
 */
(function () {
  'use strict';
  const WAY = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  /* what can be played in each game, and where the ring starts when it isn't the middle */
  const PLAYED = {
    ttt: '[data-act="ttt-go"]',
    uttt: '[data-act="uttt-go"]',
    c4: '[data-act="c4-drop"]',
    mancala: '[data-act="mancala-go"]',
    dots: '[data-act="dots-line"]',
    memory: '[data-act="memory-flip"]',
    bingo: '[data-act^="bingo-"]:not(input)',
    gin: '[data-act^="gin-"]:not([data-act="gin-again"])',
    fish: '[data-act="fish-ask"]',
    ice: 'polygon[data-act="ice-tap"]',
    race: '[data-act^="race-"]:not([data-act="race-list"], [data-act="race-help"])',
    trail: '[data-act^="trail-"]:not([data-act="trail-tap"], [data-act="trail-help"], [data-act="trail-helpx"])',
    slides: '[data-act="slides-spin"]',
    who: '[data-act^="who-"]:not([data-act="who-peek"], [data-act="who-help"])',
  };
  // in these a sheet or a card can lie over the board: only what is on top can be reached
  const WITH_SHEETS = ['race', 'trail', 'slides', 'who'];
  window.BoardKeys = { has: key => key in PLAYED };
  const STARTS_ON = {
    bingo: ['bingo-call'],
    gin: ['gin-stock'],
    race: ['race-draw'],
    trail: ['trail-draw'],
    who: ['who-confirm', 'who-ans', 'who-sheet'],
  };
  const AFTERWARDS = '[data-act$="-again"], [data-act="gin-next"]';
  const SIDEWAYS = 0.9; // how much a step to the side weighs: between two lines of Dots and Boxes is the one across
  let ring = null, // the drawn ring, while the keyboard is in use
    target = null,
    told = null, // the last one that heard that the ring is on it
    place = null, // the middle of what the ring was on last, kept while the others play
    leaned = 0, // which side the last step leaned to: the next one leans back, so a row stays a row
    began = '', // what this turn began with, in the games with sheets
    type = '';

  const playing = () => {
    const game = cur();
    return game && PLAYED[game.type] && !document.querySelector('#modal .sheet, .chres') ? game : null;
  };
  const middle = element => {
    const box = element.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  };
  function onTop(element) {
    const at = middle(element),
      there = document.elementFromPoint(at.x, at.y);
    return !!there && (element.contains(there) || there.contains(element));
  }
  // "Play again" waits unseen until the last move has been played
  const isShown = element => getComputedStyle(element).visibility !== 'hidden';
  function choices(game) {
    let all = [...document.querySelectorAll(`#view :is(${PLAYED[game.type]}, ${AFTERWARDS})`)].filter(
      element => !element.disabled && element.getBoundingClientRect().width > 0 && isShown(element),
    );
    if (WITH_SHEETS.includes(game.type)) all = all.filter(onTop);
    // Go Fish asks for a number: one stop for all cards with it, on the card that lies on top
    return game.type === 'fish'
      ? all.filter(
          (element, k) => !element.dataset.r || !all.slice(k + 1).some(later => later.dataset.r === element.dataset.r),
        )
      : all;
  }
  function nearest(list, from) {
    const away = element => {
      const at = middle(element);
      return Math.hypot(at.x - from.x, at.y - from.y);
    };
    return list.reduce((best, element) => (best && away(best) <= away(element) ? best : element), null);
  }
  const startOf = (game, list) =>
    (STARTS_ON[game.type] || []).map(act => list.find(element => element.dataset.act === act)).find(Boolean);
  function firstChoice(game, list) {
    const start = startOf(game, list);
    if (start && place && WITH_SHEETS.includes(game.type)) {
      // the same card drawn again keeps the ring, otherwise it goes to what the turn begins with
      const same = nearest(list, place),
        at = middle(same);
      return Math.hypot(at.x - place.x, at.y - place.y) < 6 ? same : start;
    }
    if (place || !start) return nearest(list, place || { x: innerWidth / 2, y: innerHeight / 2 });
    return start;
  }
  function step(list, [dx, dy]) {
    const from = middle(target);
    let best = null,
      least = Infinity,
      lean = 0;
    for (const element of list) {
      if (element === target) continue;
      const at = middle(element),
        ahead = (at.x - from.x) * dx + (at.y - from.y) * dy,
        side = (at.x - from.x) * dy + (at.y - from.y) * dx;
      if (ahead < 5) continue;
      const far = ahead + Math.abs(side) * SIDEWAYS + (side * leaned > 1 ? 2 : 0);
      if (far >= least) continue;
      [best, least, lean] = [element, far, Math.abs(side) > 1 ? Math.sign(side) : 0];
    }
    if (best) leaned = lean;
    return best;
  }

  function putAway() {
    ring?.remove();
    ring = target = told = null;
  }
  /* the board is drawn again after every move: the ring looks for its place again in every picture */
  function follow() {
    if (!ring) return;
    const game = playing();
    if (!game || game.type !== type) {
      putAway();
      place = null;
      return;
    }
    if (!target?.isConnected || target.disabled || !target.dataset.act) target = null;
    if (WITH_SHEETS.includes(type)) {
      if (target && !onTop(target)) target = null;
      // my turn begins: the ring goes to what it begins with, wherever it was while the other one played
      const start = startOf(game, [...document.querySelectorAll('#view [data-act]')]),
        act = start && !start.disabled && onTop(start) ? start.dataset.act : '';
      if (act && act !== began) target = start;
      began = act;
    }
    const list = target ? null : choices(game);
    if (list) target = list.length ? firstChoice(game, list) : null;
    ring.hidden = !target;
    if (target && told !== target) target.dispatchEvent(new CustomEvent('keyring', { bubbles: true }));
    told = target;
    if (target) {
      const box = target.getBoundingClientRect(),
        room = Math.min(box.width, box.height) < 24 ? 5 : 2;
      place = middle(target);
      ring.style.cssText = `left:${box.left - room}px;top:${box.top - room}px;width:${box.width + room * 2}px;height:${box.height + room * 2}px`;
    }
    requestAnimationFrame(follow);
  }
  function show(game) {
    type = game.type;
    ring = document.createElement('div');
    ring.className = 'keyring';
    document.body.append(ring);
    follow();
  }
  function play(game) {
    const act = target.dataset.act;
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    if (act !== 'gin-pick') return;
    // a card is chosen: the next Enter throws it away
    requestAnimationFrame(() => {
      const away = document.querySelector('#view [data-act="gin-throw"]');
      if (ring && game.type === 'gin' && away) target = away;
    });
  }

  addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (event.key === 'Tab') return putAway();
    const way = WAY[event.code],
      go = event.code === 'Enter' || event.code === 'Space',
      game = way || go ? playing() : null;
    if (!game || (go && (event.repeat || (!ring && event.target.closest?.('button'))))) return;
    const list = choices(game);
    if (!list.length) return;
    event.preventDefault();
    if (type !== game.type) place = null;
    if (!ring || !target) {
      if (!ring) show(game);
      // nothing to choose from (draw a card, spin): the first press plays it
      const oneThing = element =>
        element.dataset.act === target?.dataset.act && Object.keys(element.dataset).length === 1;
      if (!go || !list.every(oneThing)) return;
    }
    if (go) play(game);
    else target = step(list, way) || target;
  });
  // the mouse takes over
  addEventListener('pointerdown', () => {
    putAway();
    place = null;
  });

  /* the card at the end of any game: Enter plays again, Escape closes it */
  const TO_READ = 900; // ms: a key still being pressed from the game doesn't skip the result
  let shownAt = 0;
  new MutationObserver(changes => {
    for (const { addedNodes } of changes)
      for (const node of addedNodes) if (node.classList?.contains('chres')) shownAt = performance.now();
  }).observe(document.body, { childList: true });
  addEventListener('keydown', event => {
    const card = document.querySelector('body > .chres');
    if (!card || event.repeat || event.defaultPrevented || !['Enter', 'Escape'].includes(event.key)) return;
    if (event.key === 'Enter' && event.target.closest?.('button, input')) return;
    const buttons = [...card.querySelectorAll('.chrescard button')].filter(
      button => !button.disabled && button.offsetWidth,
    );
    const button = event.key === 'Enter' ? buttons[0] : buttons.at(-1);
    if (!button) return;
    event.preventDefault();
    if (performance.now() - shownAt > TO_READ) button.click();
  });
})();
