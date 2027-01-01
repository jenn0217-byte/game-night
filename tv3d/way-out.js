/* keeps the round X off the game's own HUD. It looks under each spot (inside same-page frames too) and moves the X to the first corner where nothing (a name, a face, a score) sits under it. */
window.GNXD =
  window.GNXD ||
  function (X, spotsFn) {
    const LEAVE_SPOTS = [
      { l: 10, t: 10 },
      { l: 10, t: 64 },
      { r: 10, t: 10 },
      { l: 10, b: 72 },
      { r: 10, b: 72 },
    ];
    const TEXT_TAGS =
      /^(IMG|SVG|svg|BUTTON|INPUT|A|LABEL|B|I|SPAN|SMALL|P|H1|H2|H3|H4|STRONG|EM|path|circle|rect|text|use|g)$/;
    function faint(el, w) {
      for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
        const s = w.getComputedStyle(e);
        if (s.visibility === 'hidden' || +s.opacity < 0.15 || s.display === 'none') return true;
      }
      return false;
    }
    function hit(doc, x, y, d) {
      const w = doc.defaultView,
        A = w.innerWidth * w.innerHeight;
      for (const el of doc.elementsFromPoint(x, y)) {
        if (faint(el, w)) continue;
        if (el.tagName === 'IFRAME') {
          if (d < 2)
            try {
              const r = el.getBoundingClientRect(),
                cd = el.contentDocument;
              if (cd) return hit(cd, x - r.left, y - r.top, d + 1);
            } catch (error) {
              report(error);
            }
          return false;
        }
        if (/^(CANVAS|HTML|BODY|VIDEO)$/.test(el.tagName)) return false;
        if (TEXT_TAGS.test(el.tagName)) return true;
        for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true;
        const s = w.getComputedStyle(el),
          r = el.getBoundingClientRect();
        if (r.width * r.height > 0.25 * A) {
          if (s.backgroundImage !== 'none' || !/rgba\(.*, 0\)$/.test(s.backgroundColor)) return false;
          continue;
        } // a stage or a big panel: fine to sit on
        if (s.backgroundImage !== 'none') return true;
        const m = /rgba?\(([^)]+)\)/.exec(s.backgroundColor);
        if (m) {
          const a = m[1].split(',')[3];
          if (a === undefined || +a > 0.3) return true;
        }
      }
      return false;
    }
    function busy(sp) {
      const W = innerWidth,
        H = innerHeight,
        z = 44,
        x0 = sp.l != null ? sp.l : W - sp.r - z,
        y0 = sp.t != null ? sp.t : H - sp.b - z;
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
    let SP = LEAVE_SPOTS;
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
      X.style.left = sp.l != null ? `calc(${sp.l}px + env(safe-area-inset-left,0px))` : 'auto';
      X.style.right = sp.r != null ? `calc(${sp.r}px + env(safe-area-inset-right,0px))` : 'auto';
      X.style.top = sp.t != null ? sp.t + 'px' : 'auto'; // the page around the game already begins below the camera
      X.style.bottom = sp.b != null ? `calc(${sp.b}px + env(safe-area-inset-bottom,0px))` : 'auto';
      X.dataset.nrx = key(sp);
    }
    SP = spots();
    let cur = SP[0],
      bad = 0;
    function check() {
      if (X.hidden || (X.offsetParent === null && getComputedStyle(X).position !== 'fixed')) return;
      const pe = X.style.pointerEvents;
      X.style.pointerEvents = 'none';
      const vis = X.style.visibility;
      X.style.visibility = 'hidden';
      try {
        const S2 = spots();
        if (key(S2) !== key(SP)) {
          SP = S2;
          cur = SP.find(s => !busy(s)) || SP[0];
          put(cur);
          bad = 0;
        } else if (busy(cur)) {
          if (++bad >= 2) {
            bad = 0;
            const f = SP.find(s => !busy(s));
            if (f && f !== cur) {
              cur = f;
              put(f);
            }
          }
        } else bad = 0;
      } catch (error) {
        report(error);
      }
      X.style.pointerEvents = pe;
      X.style.visibility = vis;
    }
    put(cur);
    setInterval(check, 600);
    return { check, spots: SP };
  };
