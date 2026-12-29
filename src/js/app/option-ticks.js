/* option chips of a start sheet and the game card that opens it get a light tick */
document.addEventListener(
  'click',
  event => {
    const button = event.target && event.target.closest && event.target.closest('[data-act=opt],[data-act=new]');
    if (!button || button.disabled) return;
    const startTime = performance.now(),
      o = button.dataset.act === 'opt' ? { pitch: 1.1, vol: 0.8 } : { vol: 0.8 },
      go = () => {
        if (SoundState.lastAt >= startTime) return;
        playEffect('tick', o);
      };
    try {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => {
        channel.port1.close();
        go();
      };
      channel.port2.postMessage(0);
    } catch (_) {
      setTimeout(go, 0);
    }
  },
  true,
);
