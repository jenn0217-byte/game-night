/*
 * no accidental zoom on phones. Double-tap and pinch do not zoom the page; fast taps on buttons
 * still count. Runs in the page and in its same-origin frames (Mini Golf 3D, Lavi Island, Arcade
 * Party).
 */
(function () {
  function vp(doc) {
    try {
      var element = doc.querySelector('meta[name=viewport]');
      if (!element) {
        element = doc.createElement('meta');
        element.name = 'viewport';
        element.content = 'width=device-width,initial-scale=1';
        (doc.head || doc.documentElement).appendChild(element);
      }
      var attribute = element.getAttribute('content') || '';
      if (!/maximum-scale/.test(attribute)) attribute += ',maximum-scale=1';
      if (!/user-scalable/.test(attribute)) attribute += ',user-scalable=no';
      element.setAttribute('content', attribute);
    } catch (error) {
      report(error);
    }
  }
  function guard(w) {
    var doc;
    try {
      doc = w.document;
    } catch (_) {
      return;
    }
    if (!doc || doc.zoomIsOff) return;
    doc.zoomIsOff = 1;
    attempt(() => (w.zoomIsOff = 1));
    vp(doc);
    try {
      var style = doc.createElement('style');
      style.textContent = 'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}*{touch-action:pan-x pan-y}';
      (doc.head || doc.documentElement).appendChild(style);
    } catch (error) {
      report(error);
    }
    var last = 0,
      lx = 0,
      ly = 0;
    doc.addEventListener(
      'touchend',
      function (event) {
        if (event.touches && event.touches.length) return;
        var changedTouch = event.changedTouches && event.changedTouches[0];
        if (!changedTouch) return;
        var now = Date.now(),
          target = event.target;
        var quick =
          now - last < 380 && Math.abs(changedTouch.clientX - lx) < 45 && Math.abs(changedTouch.clientY - ly) < 45;
        last = now;
        lx = changedTouch.clientX;
        ly = changedTouch.clientY;
        if (!quick || !event.cancelable || !target || !target.closest) return;
        if (target.closest('input,textarea,select,[contenteditable],canvas,iframe')) return; // games and typing keep their own touches
        if (w.getComputedStyle(target).touchAction === 'none') return;
        event.preventDefault();
        last = 0; // stops the zoom; give the tap its click back
        target.dispatchEvent(
          new w.MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: w,
            clientX: changedTouch.clientX,
            clientY: changedTouch.clientY,
            screenX: changedTouch.screenX,
            screenY: changedTouch.screenY,
          }),
        );
      },
      { passive: false, capture: true },
    );
    ['gesturestart', 'gesturechange'].forEach(function (n) {
      doc.addEventListener(
        n,
        function (event) {
          if (w.visualViewport && w.visualViewport.scale > 1.02) return;
          event.preventDefault();
        },
        { passive: false },
      );
    });
    // a page that got zoomed by accident goes back to its normal size
    (function () {
      var viewport = w.visualViewport,
        wait = 0;
      if (viewport)
        viewport.addEventListener('resize', function () {
          if (viewport.scale <= 1.02) return;
          clearTimeout(wait);
          wait = setTimeout(function () {
            var typing = doc.activeElement,
              meta = doc.querySelector('meta[name=viewport]');
            if (!(viewport.scale > 1.02) || !meta || (typing && /^(INPUT|TEXTAREA)$/.test(typing.tagName))) return;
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
      function (event) {
        if (!(event.target && event.target.closest && event.target.closest('input,textarea,[contenteditable]')))
          event.preventDefault();
      },
      { passive: false },
    );
    // frames: guard each same-origin frame once it loads
    function frames() {
      try {
        var elements = doc.querySelectorAll('iframe');
        for (var i = 0; i < elements.length; i++) {
          var element = elements[i];
          if (element.zoomIsOff) continue;
          element.zoomIsOff = 1;
          element.addEventListener('load', function () {
            guard(this.contentWindow);
          });
          attempt(() => {
            if (element.contentDocument && element.contentDocument.readyState !== 'uninitialized')
              guard(element.contentWindow);
          });
        }
      } catch (error) {
        report(error);
      }
    }
    attempt(() => new w.MutationObserver(frames).observe(doc.documentElement, { childList: true, subtree: true }));
    frames();
  }
  guard(window);
})();
