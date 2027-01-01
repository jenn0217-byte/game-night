/*
 * keeps the round X off the game's own HUD. It looks under each spot (inside same-page frames too)
 * and moves the X to the first corner where nothing (a name, a face, a score) sits under it.
 */
window.GNXD =
  window.GNXD ||
  function (element, spotsFn) {
    const LEAVE_SPOTS = [
      { l: 10, t: 10 },
      { l: 10, t: 64 },
      { r: 10, t: 10 },
      { l: 10, b: 72 },
      { r: 10, b: 72 },
    ];
    const TEXT_TAGS =
      /^(IMG|SVG|svg|BUTTON|INPUT|A|LABEL|B|I|SPAN|SMALL|P|H1|H2|H3|H4|STRONG|EM|path|circle|rect|text|use|g)$/;
    function faint(element, defaultView) {
      for (let e = element; e && e.nodeType === 1; e = e.parentElement) {
        const style = defaultView.getComputedStyle(e);
        if (style.visibility === 'hidden' || +style.opacity < 0.15 || style.display === 'none') return true;
      }
      return false;
    }
    function hit(doc, x, y, d) {
      const defaultView = doc.defaultView,
        A = defaultView.innerWidth * defaultView.innerHeight;
      for (const element of doc.elementsFromPoint(x, y)) {
        if (faint(element, defaultView)) continue;
        if (element.tagName === 'IFRAME') {
          if (d < 2)
            try {
              const rect = element.getBoundingClientRect(),
                contentDocument = element.contentDocument;
              if (contentDocument) return hit(contentDocument, x - rect.left, y - rect.top, d + 1);
            } catch (error) {
              report(error);
            }
          return false;
        }
        if (/^(CANVAS|HTML|BODY|VIDEO)$/.test(element.tagName)) return false;
        if (TEXT_TAGS.test(element.tagName)) return true;
        for (const node of element.childNodes) if (node.nodeType === 3 && node.textContent.trim()) return true;
        const style = defaultView.getComputedStyle(element),
          rect = element.getBoundingClientRect();
        if (rect.width * rect.height > 0.25 * A) {
          if (style.backgroundImage !== 'none' || !/rgba\(.*, 0\)$/.test(style.backgroundColor)) return false;
          continue;
        } // a stage or a big panel: fine to sit on
        if (style.backgroundImage !== 'none') return true;
        const match = /rgba?\(([^)]+)\)/.exec(style.backgroundColor);
        if (match) {
          const a = match[1].split(',')[3];
          if (a === undefined || +a > 0.3) return true;
        }
      }
      return false;
    }
    function busy(sp) {
      const screenWidth = innerWidth,
        screenHeight = innerHeight,
        z = 44,
        x0 = sp.l != null ? sp.l : screenWidth - sp.r - z,
        y0 = sp.t != null ? sp.t : screenHeight - sp.b - z;
      for (const [fx, fy] of [
        [0.5, 0.5],
        [-0.1, -0.1],
        [1.1, -0.1],
        [-0.1, 1.1],
        [1.1, 1.1],
        [1.15, 0.5],
        [0.5, 1.15],
      ])
        if (hit(document, x0 + fx * z, y0 + fy * z, 0)) return true;
      return false;
    }
    let startPage = LEAVE_SPOTS;
    const key = sp => JSON.stringify(sp);
    function spots() {
      try {
        const a = spotsFn && spotsFn();
        if (a && a.length) return a;
      } catch (error) {
        report(error);
      }
      return LEAVE_SPOTS;
    }
    function put(sp) {
      element.dataset.nrx = key(sp);
      if (sp.exact) {
        Object.assign(element.style, { left: sp.l + 'px', top: sp.t + 'px', right: 'auto', bottom: 'auto' });
        return;
      }
      element.style.left = sp.l != null ? `calc(${sp.l}px + env(safe-area-inset-left,0px))` : 'auto';
      element.style.right = sp.r != null ? `calc(${sp.r}px + env(safe-area-inset-right,0px))` : 'auto';
      element.style.top = sp.t != null ? `calc(${sp.t}px + env(safe-area-inset-top,0px))` : 'auto';
      element.style.bottom = sp.b != null ? `calc(${sp.b}px + env(safe-area-inset-bottom,0px))` : 'auto';
    }
    startPage = spots();
    let cur = startPage[0],
      bad = 0;
    function check() {
      if (element.hidden || (element.offsetParent === null && getComputedStyle(element).position !== 'fixed')) return;
      const pointerEvents = element.style.pointerEvents;
      element.style.pointerEvents = 'none';
      const vis = element.style.visibility;
      element.style.visibility = 'hidden';
      attempt(() => {
        const S2 = spots();
        if (key(S2) !== key(startPage)) {
          startPage = S2;
          cur = startPage.find(s => !busy(s)) || startPage[0];
          put(cur);
          bad = 0;
        } else if (busy(cur)) {
          if (++bad >= 2) {
            bad = 0;
            const f = startPage.find(s => !busy(s));
            if (f && f !== cur) {
              cur = f;
              put(f);
            }
          }
        } else bad = 0;
      });
      element.style.pointerEvents = pointerEvents;
      element.style.visibility = vis;
    }
    put(cur);
    setInterval(check, 600);
    return { check, spots: startPage };
  };
(function () {
  const element = document.getElementById('gnx');
  if (element && window.GNXD)
    GNXD(element, () => {
      /* the island lies on its side on an upright phone: always the corner before its clock */
      if (document.getElementById('gisl')) return [innerWidth > innerHeight ? { l: 10, t: 10 } : { r: 10, t: 10 }];
      /* Clue's large cards dim the whole page: over the arrow behind them, off the card */
      if (document.querySelector('#view :is(.kq-scene, .creveal, .kq-env, .kq-deal)')) return [{ l: 10, t: 10 }];
      if (document.querySelector('.school-scene')) return [{ l: 10, t: 10 }];
      /* canvas games draw "You" and faces at the top, out of reach of a page check: sit just above the round menu button, bottom-left */ /* a TV game on one phone: the names sit at the top of its picture, so use its bottom corners */ for (const element of document.querySelectorAll(
        'iframe',
      )) {
        try {
          const w = element.contentDocument && element.contentDocument.getElementById('tvwrap');
          if (!w) continue;
          const rect = element.getBoundingClientRect(),
            bounds = w.getBoundingClientRect(),
            y = rect.top + bounds.bottom;
          if (
            rect.height < 200 ||
            bounds.height < 60 ||
            element.contentDocument.body.dataset.ph === 'setup' ||
            y > innerHeight - 80
          )
            continue;
          const t = Math.round(y - 54),
            contentDocument = element.contentDocument;
          // a board with a corner kept free for it
          if (contentDocument.querySelector('html.foc :is(.hgtv,.setv)'))
            return [{ l: 8, t: Math.round(rect.top + 8) }];
          if (contentDocument.querySelector('html.foc .pzpl')) return [{ r: 8, t: Math.round(rect.top + 8) }];
          return [
            { l: 10, t },
            { r: 10, t },
            { l: 10, t: 64 },
            { l: 10, t: 10 },
          ];
        } catch (error) {
          report(error);
        }
      }
      if (!document.querySelector('.cpstage canvas,#g3d')) return;
      /* Diner Rush keeps a place free below its level card: its own pause button marks it */
      const run = window.arcadeState && arcadeState(),
        place = run && run.key === 'diner' && document.querySelector('.cpmenu');
      if (place) {
        const rect = place.getBoundingClientRect();
        return [{ l: Math.round(rect.left), t: Math.round(rect.top), exact: 1 }];
      }
      let bottom = 0;
      for (const element of document.querySelectorAll('.cpstage button,#g3d button')) {
        const rect = element.getBoundingClientRect();
        if (rect.width > 20 && rect.left < 80 && rect.bottom > innerHeight - 120)
          bottom = Math.max(bottom, Math.round(innerHeight - rect.top + 10));
      }
      if (!bottom) return;
      return [
        { l: 10, b: bottom },
        { r: 10, b: bottom },
        { l: 10, t: 10 },
      ];
    });
})();
