/*
 * The word games on a computer: what the buttons on the page do, the keyboard does too.
 *   Crossword: letters, Backspace, arrows, Space turns from across to down, Enter goes to the next clue
 *   Doodle Duo: letters put a tile in place, Backspace takes the last one back
 *   Word Search and Knockout: Enter is the large button; Rock Paper Scissors: R, P, S
 * Hangman and Word Duel have theirs in app/turn-wait.js.
 */
(function () {
  const find = where => document.querySelector(`#view ${where}`),
    press = button => {
      if (!button || button.disabled) return false;
      button.click();
      return true;
    };
  const ARROWS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };

  /* the next white square that way; an arrow across the chosen word first turns the word, like on paper */
  function moveInCrossword(key) {
    const grid = find('.xwgrid'),
      cells = [...grid.children],
      cols = +getComputedStyle(grid).getPropertyValue('--c'),
      at = cells.findIndex(cell => cell.classList.contains('at')),
      [down, right] = ARROWS[key];
    if (at < 0) return;
    const line = step => {
      let row = Math.floor(at / cols) + step * down,
        col = (at % cols) + step * right;
      while (row >= 0 && col >= 0 && col < cols && cells[row * cols + col]) {
        const cell = cells[row * cols + col];
        if (cell.matches('.xwc')) return cell;
        row += step * down;
        col += step * right;
      }
      return null;
    };
    const near = step => cells[at + step * (down * cols + right)],
      along = [1, -1].some(step => line(step) === near(step) && near(step)?.classList.contains('on')),
      crosses = [1, -1].some(step => near(step)?.matches('.xwc') && line(step) === near(step));
    press(!along && crosses ? cells[at] : line(1));
  }

  const PLAY = {
    xword(key, event) {
      if (/^[A-Z]$/.test(key)) return press(find(`[data-act="xword-k"][data-l="${key}"]`));
      if (key === 'Backspace' || key === 'Delete') return press(find('[data-act="xword-del"]'));
      if (key === 'Enter') return press(find(`[data-act="xword-step"][data-by="${event.shiftKey ? -1 : 1}"]`));
      if (key === ' ') return press(find('.xwc.at'));
      if (!(key in ARROWS) || !find('.xwc.at')) return false;
      moveInCrossword(key);
      return true;
    },
    dg(key) {
      if (/^[A-Z]$/.test(key)) {
        const tile = [...document.querySelectorAll('#view .dgt:not(.used)')].find(tile => tile.textContent === key);
        return press(tile);
      }
      return key === 'Backspace' && press([...document.querySelectorAll('#view .dgbl.on')].pop());
    },
    ws: key => key === 'Enter' && press(find('[data-act="ws-ready"]')),
    knock: key => key === 'Enter' && press(find('[data-act="knock-go"]')),
    rps: key => /^[RPS]$/.test(key) && press(find(`[data-act="rps-pick"][data-k="${key.toLowerCase()}"]`)),
  };

  document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const game = cur(),
      play = game && me && PLAY[game.type];
    if (!play || document.querySelector('#modal .sheet, .chres')) return;
    const key = event.key.length === 1 ? event.key.toUpperCase() : event.key;
    // a button reached with Tab keeps its own Enter and Space
    if ((key === 'Enter' || key === ' ') && event.target.matches?.('button:focus-visible, a:focus-visible, summary')) return;
    if (event.repeat && !(key in ARROWS) && key !== 'Backspace') return;
    if (play(key, event)) event.preventDefault();
  });

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    RULES['xword']?.push('Keyboard: type the letters, arrows move, Space turns, Enter goes to the next clue.');
    RULES['dg']?.push('Keyboard: type the letters of your guess.');
    RULES['rps']?.push('Keyboard: R, P or S.');
  }
})();
