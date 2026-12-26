/* Start game and Rematch answer with a sound */
document.addEventListener(
  'click',
  e => {
    try {
      const b =
        e.target &&
        e.target.closest &&
        e.target.closest('[data-act=rematch],#modal .sheet>.row:last-child>.btn:not(.ghost)');
      if (b && !b.disabled) gnFx('pop', { vol: 0.7 });
    } catch (e) {
      report(e);
    }
  },
  true,
);
