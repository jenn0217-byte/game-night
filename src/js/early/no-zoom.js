/*
 * no accidental zoom on phones. Double-tap and pinch no longer zoom the page; fast taps on buttons
 * still count. Runs in the page and in its same-origin frames (Mini Golf 3D, Lavi Island, Arcade
 * Party).
 */
(function () {
  function vp(doc) {
    try {
      var m = doc.querySelector('meta[name=viewport]');
      if (!m) {
        m = doc.createElement('meta');
        m.name = 'viewport';
        m.content = 'width=device-width,initial-scale=1';
        (doc.head || doc.documentElement).appendChild(m);
      }
      var c = m.getAttribute('content') || '';
      if (!/maximum-scale/.test(c)) c += ',maximum-scale=1';
      if (!/user-scalable/.test(c)) c += ',user-scalable=no';
      m.setAttribute('content', c);
    } catch (e) {
      report(e);
    }
  }
  function guard(w) {
    var doc;
    try {
      doc = w.document;
    } catch (_) {
      return;
    }
    if (!doc || doc.__nozoom) return;
    doc.__nozoom = 1;
    try {
      w.__nozoom = 1;
    } catch (e) {
      report(e);
    }
    vp(doc);
    try {
      var st = doc.createElement('style');
      st.textContent = 'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}*{touch-action:pan-x pan-y}';
      (doc.head || doc.documentElement).appendChild(st);
    } catch (e) {
      report(e);
    }
    var last = 0,
      lx = 0,
      ly = 0;
    doc.addEventListener(
      'touchend',
      function (e) {
        try {
          if (e.touches && e.touches.length) return;
          var t = e.changedTouches && e.changedTouches[0];
          if (!t) return;
          var now = Date.now(),
            el = e.target;
          var quick = now - last < 380 && Math.abs(t.clientX - lx) < 45 && Math.abs(t.clientY - ly) < 45;
          last = now;
          lx = t.clientX;
          ly = t.clientY;
          if (!quick || !e.cancelable || !el || !el.closest) return;
          if (el.closest('input,textarea,select,[contenteditable],canvas,iframe')) return; // games and typing keep their own touches
          if (w.getComputedStyle(el).touchAction === 'none') return;
          e.preventDefault();
          last = 0; // stops the zoom; give the tap its click back
          el.dispatchEvent(
            new w.MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: w,
              clientX: t.clientX,
              clientY: t.clientY,
              screenX: t.screenX,
              screenY: t.screenY,
            }),
          );
        } catch (e) {
          report(e);
        }
      },
      { passive: false, capture: true },
    );
    ['gesturestart', 'gesturechange'].forEach(function (n) {
      doc.addEventListener(
        n,
        function (e) {
          try {
            if (w.visualViewport && w.visualViewport.scale > 1.02) return;
            e.preventDefault();
          } catch (e) {
            report(e);
          }
        },
        { passive: false },
      );
    });
    // a page that got zoomed by accident goes back to its normal size
    (function () {
      var vv = w.visualViewport,
        wait = 0;
      if (vv)
        vv.addEventListener('resize', function () {
          if (vv.scale <= 1.02) return;
          clearTimeout(wait);
          wait = setTimeout(function () {
            var typing = doc.activeElement,
              meta = doc.querySelector('meta[name=viewport]');
            if (!(vv.scale > 1.02) || !meta || (typing && /^(INPUT|TEXTAREA)$/.test(typing.tagName))) return;
            var content = meta.getAttribute('content');
            meta.setAttribute(
              'content',
              content.replace(/,?\s*(minimum|maximum)-scale=[\d.]+/g, '') + ',minimum-scale=1,maximum-scale=1.001',
            );
            setTimeout(function () {
              meta.setAttribute('content', content);
            }, 60);
          }, 700);
        });
    })();
    doc.addEventListener(
      'dblclick',
      function (e) {
        try {
          if (!(e.target && e.target.closest && e.target.closest('input,textarea,[contenteditable]')))
            e.preventDefault();
        } catch (e) {
          report(e);
        }
      },
      { passive: false },
    );
    // frames: guard each same-origin frame once it loads
    function frames() {
      try {
        var fs = doc.querySelectorAll('iframe');
        for (var i = 0; i < fs.length; i++) {
          var f = fs[i];
          if (f.__nzf) continue;
          f.__nzf = 1;
          f.addEventListener('load', function () {
            try {
              guard(this.contentWindow);
            } catch (e) {
              report(e);
            }
          });
          try {
            if (f.contentDocument && f.contentDocument.readyState !== 'uninitialized') guard(f.contentWindow);
          } catch (e) {
            report(e);
          }
        }
      } catch (e) {
        report(e);
      }
    }
    try {
      new w.MutationObserver(frames).observe(doc.documentElement, { childList: true, subtree: true });
    } catch (e) {
      report(e);
    }
    frames();
  }
  guard(window);
})();
