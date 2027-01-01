/*
 * Tanks on a computer: ← → turn the cannon, ↑ ↓ change the power, space or Enter fires.
 * Held down, a key counts on, faster after a moment.
 */
(function () {
  const TURN = { ArrowLeft: 1, ArrowRight: -1, KeyA: 1, KeyD: -1 },
    POWER = { ArrowUp: 1, ArrowDown: -1, KeyW: 1, KeyS: -1 };
  let pressed = null;
  const myShot = () => {
    const state = turnCanvas.S,
      game = state?.g;
    if (state?.key !== 'tanks' || turnCanvas.id !== game?.id || !document.querySelector('#view canvas')) return null;
    return game.status === 'active' && game.turn === me && !state.play && !state.firing ? state : null;
  };
  function change(state, code) {
    if (code in TURN) {
      const onScreen = turnCanvasGames.tanks.scrAng(state.ang) + TURN[code];
      state.ang = turnCanvasGames.tanks.scrAng(Math.max(0, Math.min(180, onScreen)));
    } else state.pow = Math.max(0, Math.min(100, Math.round(state.pow) + POWER[code]));
  }
  function countOn() {
    const key = pressed,
      state = myShot();
    if (!key || !state) return;
    change(state, key.code);
    key.steps++;
    if (key.steps % 2) playEffect('tick', { pitch: 1.2 });
    key.timer = setTimeout(countOn, key.steps === 1 ? 300 : key.steps < 12 ? 70 : 30);
  }
  const letGo = () => {
    clearTimeout(pressed?.timer);
    pressed = null;
  };
  addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (document.querySelector('#modal .sheet, .chres')) return;
    const { code } = event,
      fires = code === 'Space' || code === 'Enter',
      state = myShot();
    if (!state || !(fires || code in TURN || code in POWER)) return;
    if (fires && event.target.closest?.('button')) return;
    event.preventDefault();
    if (event.repeat) return;
    if (fires) {
      G.tanks.act('tanks-fire', null, state.g);
      return;
    }
    letGo();
    pressed = { code, steps: 0 };
    countOn();
  });
  addEventListener('keyup', event => {
    if (event.code === pressed?.code) letGo();
  });
  addEventListener('blur', letGo);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches)
    RULES['tanks'].push('Keyboard: ← → turn, ↑ ↓ power, space fires.');
})();
