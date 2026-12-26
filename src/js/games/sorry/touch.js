/* Sorry!: the touch itself answers (pawn lifts, spot / chip lights) before the click is handled */
(function () {
  let on = [];
  const clr = () => {
    on.forEach(e => {
      try {
        e.classList.remove('rhpr');
      } catch (e) {
        report(e);
      }
    });
    on = [];
  };
  const mark = e => {
    if (e && e.classList && !e.classList.contains('rhpr')) {
      e.classList.add('rhpr');
      on.push(e);
    }
  };
  document.addEventListener(
    'pointerdown',
    e => {
      try {
        const t = e.target;
        if (!t || !t.closest) return;
        const sc = t.closest('#view .rhscene');
        if (!sc || sc.classList.contains('rhbusy')) return;
        clr();
        if (t.classList && t.classList.contains('rhhit')) {
          let best = t,
            bd = 1e9;
          sc.querySelectorAll('.rhhit').forEach(c => {
            const b = c.getBoundingClientRect(),
              d = Math.hypot(b.left + b.width / 2 - e.clientX, b.top + b.height / 2 - e.clientY);
            if (d < bd - 0.5) {
              bd = d;
              best = c;
            }
          });
          mark(best);
          if (best.dataset.i != null) {
            const pw = sc.querySelector('.rpw.mv[id$="-' + best.dataset.i + '"]');
            mark(pw);
          }
          return;
        }
        const b = t.closest('[data-act]');
        if (!b || b.disabled) return;
        if (b.id === 'rhgo' && b.dataset.act === 'race-move') sc.querySelectorAll('.rpw.pk').forEach(mark);
        if (b.closest('.rhdock,.rhcenter') && b.dataset.act !== 'race-split') mark(b);
        if (b.dataset.act === 'race-split') {
          sc.querySelectorAll('.rhsplit [data-act=race-split]').forEach(x => {
            const v = x === b ? 'true' : 'false';
            if (x.getAttribute('aria-pressed') !== v) x.setAttribute('aria-pressed', v);
          });
        }
      } catch (e) {
        report(e);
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
