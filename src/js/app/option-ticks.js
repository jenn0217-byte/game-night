/* option chips of a start sheet and the game card that opens it get a light tick */
document.addEventListener(
  'click',
  e => {
    try {
      const b = e.target && e.target.closest && e.target.closest('[data-act=opt],[data-act=new]');
      if (!b || b.disabled) return;
      const t0 = performance.now(),
        o = b.dataset.act === 'opt' ? { pitch: 1.1, vol: 0.8 } : { vol: 0.8 },
        go = () => {
          if ((window.__gnSndT || 0) >= t0) return;
          try {
            gnFx('tick', o);
          } catch (e) {
            report(e);
          }
        };
      try {
        const c = new MessageChannel();
        c.port1.onmessage = () => {
          c.port1.close();
          go();
        };
        c.port2.postMessage(0);
      } catch (_) {
        setTimeout(go, 0);
      }
    } catch (e) {
      report(e);
    }
  },
  true,
);
