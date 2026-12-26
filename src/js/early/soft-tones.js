/* soft tones: square/sawtooth play as triangle */ (function () {
  try {
    var P = window.OscillatorNode && OscillatorNode.prototype,
      d = P && Object.getOwnPropertyDescriptor(P, 'type');
    if (d && d.set && !P.__uni)
      Object.defineProperty(P, 'type', {
        configurable: true,
        enumerable: d.enumerable,
        get: d.get,
        set: function (v) {
          d.set.call(this, v === 'square' || v === 'sawtooth' ? 'triangle' : v);
        },
      });
    P.__uni = 1;
  } catch (e) {
    report(e);
  }
})();
