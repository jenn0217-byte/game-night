/*
 * keeps the round X off the game's own HUD. It looks under each spot (inside same-page frames too)
 * and moves the X to the first corner where nothing (a name, a face, a score) sits under it.
 */
window.GNXD =
  window.GNXD ||
  function (X, spotsFn) {
    const SP0 = [
      { l: 10, t: 10 },
      { l: 10, t: 64 },
      { r: 10, t: 10 },
      { l: 10, b: 72 },
      { r: 10, b: 72 },
    ];
    const TXT =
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
            } catch (e) {
              report(e);
            }
          return false;
        }
        if (/^(CANVAS|HTML|BODY|VIDEO)$/.test(el.tagName)) return false;
        if (TXT.test(el.tagName)) return true;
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
    let SP = SP0;
    const key = sp => JSON.stringify(sp);
    function spots() {
      try {
        const a = spotsFn && spotsFn();
        if (a && a.length) return a;
      } catch (e) {
        report(e);
      }
      return SP0;
    }
    function put(sp) {
      X.style.left = sp.l != null ? `calc(${sp.l}px + env(safe-area-inset-left,0px))` : 'auto';
      X.style.right = sp.r != null ? `calc(${sp.r}px + env(safe-area-inset-right,0px))` : 'auto';
      X.style.top = sp.t != null ? `calc(${sp.t}px + env(safe-area-inset-top,0px))` : 'auto';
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
      } catch (e) {
        report(e);
      }
      X.style.pointerEvents = pe;
      X.style.visibility = vis;
    }
    put(cur);
    setInterval(check, 600);
    return { check, spots: SP };
  };
(function () {
  const X = document.getElementById('gnx');
  if (X && window.GNXD)
    GNXD(X, () => {
      /* canvas games draw "You" and faces at the top, out of reach of a page check: sit just above the round menu button, bottom-left */ /* a TV game on one phone: the names sit at the top of its picture, so use its bottom corners */ for (const f of document.querySelectorAll(
        'iframe',
      )) {
        try {
          const w = f.contentDocument && f.contentDocument.getElementById('tvwrap');
          if (!w) continue;
          const a = f.getBoundingClientRect(),
            r = w.getBoundingClientRect(),
            y = a.top + r.bottom;
          if (a.height < 200 || r.height < 60 || f.contentDocument.body.dataset.ph === 'setup' || y > innerHeight - 80)
            continue;
          const t = Math.round(y - 54),
            D = f.contentDocument;
          /* a board with a corner kept free for it */ if (D.querySelector('html.foc :is(.hgtv,.setv)'))
            return [{ l: 8, t: Math.round(a.top + 8) }];
          if (D.querySelector('html.foc .pzpl')) return [{ r: 8, t: Math.round(a.top + 8) }];
          return [
            { l: 10, t },
            { r: 10, t },
            { l: 10, t: 64 },
            { l: 10, t: 10 },
          ];
        } catch (e) {
          report(e);
        }
      }
      if (!document.querySelector('.cpstage canvas,#g3d')) return;
      /* Diner Rush fills all three other corners: level card and menu, clock and score, last table */
      const run = window.arcadeState && arcadeState();
      if (run && run.S && run.S.fl && run.S.tab && innerWidth > innerHeight)
        return [
          { l: 10, b: 10 },
          { l: 10, b: 64 },
        ];
      let b = 0;
      for (const e of document.querySelectorAll('.cpstage button,#g3d button')) {
        const r = e.getBoundingClientRect();
        if (r.width > 20 && r.left < 80 && r.bottom > innerHeight - 120)
          b = Math.max(b, Math.round(innerHeight - r.top + 10));
      }
      if (!b) return;
      return [
        { l: 10, b },
        { r: 10, b },
        { l: 10, t: 10 },
      ];
    });
})();
