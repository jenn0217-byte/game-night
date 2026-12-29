// soft tones: square/sawtooth play as triangle
(function () {
  try {
    var model = window.OscillatorNode && OscillatorNode.prototype,
      ownPropertyDescriptor = model && Object.getOwnPropertyDescriptor(model, 'type');
    if (ownPropertyDescriptor && ownPropertyDescriptor.set && !model.isUnified)
      Object.defineProperty(model, 'type', {
        configurable: true,
        enumerable: ownPropertyDescriptor.enumerable,
        get: ownPropertyDescriptor.get,
        set: function (v) {
          ownPropertyDescriptor.set.call(this, v === 'square' || v === 'sawtooth' ? 'triangle' : v);
        },
      });
    model.isUnified = 1;
  } catch (error) {
    report(error);
  }
})();
