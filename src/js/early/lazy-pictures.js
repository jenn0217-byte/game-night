(function () {
  try {
    var P = HTMLImageElement.prototype,
      d = Object.getOwnPropertyDescriptor(P, 'src');
    if (!d || !d.set) return;
    var Q = [],
      G = [],
      on = false,
      ld = false,
      re = /^(\.\/)?gi\//;
    Object.defineProperty(P, 'src', {
      configurable: true,
      enumerable: d.enumerable,
      get: function () {
        return this.__lz != null ? this.__lz : d.get.call(this);
      },
      set: function (v) {
        if (!on && typeof v === 'string' && re.test(v) && !this.isConnected) {
          if (this.__lz == null) Q.push(this);
          this.__lz = v;
          return;
        }
        this.__lz = null;
        d.set.call(this, v);
      },
    });
    var F = window.fetch;
    if (F)
      window.fetch = function (u, o) {
        var s = typeof u === 'string' ? u : (u && u.url) || '';
        if (!ld && /\.glb(\?|#|$)/.test(s)) {
          var t = this;
          return new Promise(function (r, j) {
            G.push(function () {
              F.call(window, u, o).then(r, j);
            });
          });
        }
        return F.apply(this, arguments);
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
        for (var n = 0; !window.__lzHold && i < Q.length && n < 3; n++) {
          var im = Q[i++];
          if (im.__lz != null) {
            var v = im.__lz;
            im.__lz = null;
            d.set.call(im, v);
          }
        }
        if (i < Q.length) setTimeout(pump, window.__lzHold ? 500 : 160);
      })();
    };
    addEventListener('load', function () {
      gl();
      setTimeout(go, 5000);
    });
    addEventListener('pointerdown', go, { once: true, capture: true });
    setTimeout(go, 20000);
  } catch (e) {
    report(e);
  }
})();
