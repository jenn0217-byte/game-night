(function () {
  try {
    var model = HTMLImageElement.prototype,
      ownPropertyDescriptor = Object.getOwnPropertyDescriptor(model, 'src');
    if (!ownPropertyDescriptor || !ownPropertyDescriptor.set) return;
    var Q = [],
      G = [],
      on = false,
      ld = false,
      re = /^(\.\/)?gi\//;
    var loadNow = function (picture) {
      var address = picture.waitingAddress;
      picture.waitingAddress = null;
      ownPropertyDescriptor.set.call(picture, address);
    };
    Object.defineProperty(model, 'src', {
      configurable: true,
      enumerable: ownPropertyDescriptor.enumerable,
      get: function () {
        return this.waitingAddress != null ? this.waitingAddress : ownPropertyDescriptor.get.call(this);
      },
      set: function (v) {
        if (!on && typeof v === 'string' && re.test(v) && !this.isConnected) {
          if (this.waitingAddress == null) Q.push(this);
          this.waitingAddress = v;
          return;
        }
        this.waitingAddress = null;
        ownPropertyDescriptor.set.call(this, v);
      },
    });
    /* who asks whether a waiting picture is there wants to draw it now, so it goes first */
    ['complete', 'naturalWidth'].forEach(function (name) {
      var known = Object.getOwnPropertyDescriptor(model, name);
      Object.defineProperty(model, name, {
        configurable: true,
        enumerable: known.enumerable,
        get: function () {
          if (this.waitingAddress != null) loadNow(this);
          return known.get.call(this);
        },
      });
    });
    var fetch = window.fetch;
    if (fetch)
      window.fetch = function (u, o) {
        var s = typeof u === 'string' ? u : (u && u.url) || '';
        if (!ld && /\.glb(\?|#|$)/.test(s)) {
          return new Promise(function (r, j) {
            G.push(function () {
              fetch.call(window, u, o).then(r, j);
            });
          });
        }
        return fetch.apply(this, arguments);
      };
    var gl = function () {
      if (ld) return;
      ld = true;
      var g = G;
      G = [];
      g.forEach(function (f) {
        f();
      });
    };
    var go = function () {
      gl();
      if (on) return;
      on = true;
      var i = 0;
      (function pump() {
        for (var n = 0; !window.holdLazyPictures && i < Q.length && n < 3; n++) {
          var im = Q[i++];
          if (im.waitingAddress != null) loadNow(im);
        }
        if (i < Q.length) setTimeout(pump, window.holdLazyPictures ? 500 : 160);
      })();
    };
    addEventListener('load', function () {
      gl();
      setTimeout(go, 5000);
    });
    addEventListener('pointerdown', go, { once: true, capture: true });
    setTimeout(go, 20000);
  } catch (error) {
    report(error);
  }
})();
