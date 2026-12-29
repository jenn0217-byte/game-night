/* Start game and Rematch answer with a sound */
document.addEventListener(
  'click',
  e => {
    const b =
      e.target &&
      e.target.closest &&
      e.target.closest('[data-act=rematch],#modal .sheet>.row:last-child>.btn:not(.ghost)');
    if (b && !b.disabled) playEffect('pop', { vol: 0.7 });
  },
  true,
);
