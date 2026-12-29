/* Sorry!: the touch itself answers (pawn lifts, spot / chip lights) before the click is handled */
(function () {
  let on = [];
  const clr = () => {
    on.forEach(element => {
      attempt(() => element.classList.remove('rhpr'));
    });
    on = [];
  };
  const mark = element => {
    if (element && element.classList && !element.classList.contains('rhpr')) {
      element.classList.add('rhpr');
      on.push(element);
    }
  };
  document.addEventListener(
    'pointerdown',
    event => {
      const target = event.target;
      if (!target || !target.closest) return;
      const element = target.closest('#view .rhscene');
      if (!element || element.classList.contains('rhbusy')) return;
      clr();
      if (target.classList && target.classList.contains('rhhit')) {
        let best = target,
          nearest = 1e9;
        element.querySelectorAll('.rhhit').forEach(element => {
          const box = element.getBoundingClientRect(),
            distance = Math.hypot(box.left + box.width / 2 - event.clientX, box.top + box.height / 2 - event.clientY);
          if (distance < nearest - 0.5) {
            nearest = distance;
            best = element;
          }
        });
        mark(best);
        if (best.dataset.i != null) {
          const pw = element.querySelector('.rpw.mv[id$="-' + best.dataset.i + '"]');
          mark(pw);
        }
        return;
      }
      const button = target.closest('[data-act]');
      if (!button || button.disabled) return;
      if (button.id === 'rhgo' && button.dataset.act === 'race-move') element.querySelectorAll('.rpw.pk').forEach(mark);
      if (button.closest('.rhdock,.rhcenter') && button.dataset.act !== 'race-split') mark(button);
      if (button.dataset.act === 'race-split') {
        element.querySelectorAll('.rhsplit [data-act=race-split]').forEach(element => {
          const v = element === button ? 'true' : 'false';
          if (element.getAttribute('aria-pressed') !== v) element.setAttribute('aria-pressed', v);
        });
      }
    },
    true,
  );
  const up = () => {
    if (on.length) setTimeout(clr, 220);
  };
  document.addEventListener('pointerup', up, true);
  document.addEventListener('pointercancel', up, true);
})();
