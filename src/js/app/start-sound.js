/* Start game and Rematch answer with a sound */
document.addEventListener(
  'click',
  event => {
    const button =
      event.target &&
      event.target.closest &&
      event.target.closest('[data-act=rematch],#modal .sheet>.row:last-child>.btn:not(.ghost)');
    if (button && !button.disabled) playEffect('pop', { vol: 0.7 });
  },
  true,
);
