/* morphInto v2 + markPiece keyed ranges */
(function () {
  const keep = n =>
    n.nodeType === 1 && n.classList && (n.classList.contains('bzbtns') || n.classList.contains('gnkeep')); // runtime-added nodes the view does not know about
  const same = (a, b) =>
    a.nodeType === b.nodeType &&
    (a.nodeType !== 1 ||
      (a.tagName === b.tagName &&
        a.namespaceURI === b.namespaceURI &&
        (a.id || '') === (b.id || '') &&
        (!!a.id || a.getAttribute('data-act') === b.getAttribute('data-act'))));
  const sig = n => n.tagName + '#' + (n.id || '') + '.' + (n.getAttribute('class') || '');
  /* style: written only when the view's value changed since the last render, so what the game's own fit code added at
     runtime (gpFit height, board size, pawn transforms) stays and an unchanged value costs no restyle */
  const attrs = (a, b) => {
    const ba = b.attributes;
    let hs = false;
    for (let i = 0; i < ba.length; i++) {
      const n = ba[i].name,
        v = ba[i].value;
      if (n === 'style') {
        hs = true;
        if (a.styleSet === v) continue;
        a.styleSet = v;
        if (a.getAttribute(n) !== v) a.setAttribute(n, v);
        continue;
      }
      if (a.getAttribute(n) !== v) a.setAttribute(n, v);
    }
    const aa = a.attributes;
    for (let i = aa.length - 1; i >= 0; i--) {
      const n = aa[i].name;
      if (n === 'style') {
        if (!hs && a.styleSet != null) {
          a.styleSet = null;
          a.removeAttribute(n);
        }
      } else if (!b.hasAttribute(n)) a.removeAttribute(n);
    }
  };
  const nextReal = a => {
    a = a.nextSibling;
    while (a && keep(a)) a = a.nextSibling;
    return a;
  };
  /* a template node that is about to enter the page whole must not carry a stub: a stub is only valid where its live range is */
  const ins = b => {
    if (b.keepsNode) throw new Error('gnmk');
  };
  function kids(pa, pb) {
    let a = pa.firstChild,
      b = pb.firstChild;
    while (b) {
      if (a && keep(a)) {
        a = a.nextSibling;
        continue;
      }
      const nb = b.nextSibling;
      if (b.nodeType === 8) {
        const d = b.data;
        if (d === 'mk=') throw new Error('gnmk');
        if (
          nb &&
          nb.nodeType === 8 &&
          nb.data === 'mk=' &&
          d.charCodeAt(0) === 109 &&
          d.charCodeAt(1) === 107 &&
          d.charCodeAt(2) === 58
        ) {
          /* stub: this keyed range is unchanged. Skip the live nodes between its two comments. */
          let x = a;
          while (x && !(x.nodeType === 8 && x.data === d)) x = x.nextSibling;
          if (!x) throw new Error('gnmk');
          while (a !== x) {
            const na = a.nextSibling;
            if (!keep(a)) pa.removeChild(a);
            a = na;
          }
          const cl = '/' + d;
          a = a.nextSibling;
          while (a && !(a.nodeType === 8 && a.data === cl)) a = a.nextSibling;
          if (!a) throw new Error('gnmk');
          a = a.nextSibling;
          b = nb.nextSibling;
          if (!b || b.nodeType !== 8 || b.data !== cl) throw new Error('gnmk');
          b = b.nextSibling;
          continue;
        }
        if (!a) pa.appendChild(b);
        else if (a.nodeType === 8) {
          if (a.data !== d) a.data = d;
          a = a.nextSibling;
        } else pa.insertBefore(b, a);
        b = nb;
        continue;
      }
      if (!a) {
        ins(b);
        pa.appendChild(b);
      } else if (a.nodeType === 8) {
        /* a live comment: if the new view still has it further on, b is new content in front of it */
        let y = nb,
          n = 0,
          f = false;
        for (; y && n < 8; y = y.nextSibling, n++)
          if (y.nodeType === 8 && y.data === a.data) {
            f = true;
            break;
          }
        if (f) {
          ins(b);
          pa.insertBefore(b, a);
          b = nb;
          continue;
        }
        const na = a.nextSibling;
        pa.removeChild(a);
        a = na;
        continue;
      } else if (!b.keepsNode && a.isEqualNode(b)) a = a.nextSibling;
      else {
        if (a.nodeType === 1 && b.nodeType === 1) {
          const sa = sig(a),
            sb = sig(b);
          if (sa !== sb) {
            /*
             * line the siblings up again when nodes were removed (a later live sibling is b) or added
             * (a later new sibling is a)
             */
            let x = nextReal(a),
              dx = 1,
              fa = null;
            for (; x && dx <= 6; x = nextReal(x), dx++)
              if (x.nodeType === 1 && sig(x) === sb && same(x, b)) {
                fa = x;
                break;
              }
            let y = nb,
              dy = 1,
              fb = null;
            for (; y && dy <= 6; y = y.nextSibling, dy++)
              if (y.nodeType === 1 && sig(y) === sa && same(a, y)) {
                fb = y;
                break;
              }
            if (fa && (!fb || dx < dy)) {
              while (a !== fa) {
                const na = a.nextSibling;
                if (!keep(a)) pa.removeChild(a);
                a = na;
              }
              continue;
            }
            if (fb) {
              ins(b);
              pa.insertBefore(b, a);
              b = nb;
              continue;
            }
          }
        }
        if (same(a, b)) {
          if (a.nodeType === 1) {
            attrs(a, b);
            kids(a, b);
          } else if (a.data !== b.data) a.data = b.data;
          a = a.nextSibling;
        } else {
          const na = a.nextSibling;
          ins(b);
          pa.replaceChild(b, a);
          a = na;
        }
      }
      b = nb;
    }
    while (a) {
      const na = a.nextSibling;
      if (!keep(a)) pa.removeChild(a);
      a = na;
    }
  }
  let LIVE = new Map(),
    NEXT = null,
    STUB = false;
  window.morphInto = function (root, html, prep) {
    const t = document.createElement('template');
    t.innerHTML = html;
    if (prep) prep(t.content);
    if (html.indexOf('<!--mk=-->') >= 0) {
      const tw = document.createTreeWalker(t.content, 128);
      let c;
      while ((c = tw.nextNode())) {
        if (c.data === 'mk=')
          for (let p = c.parentNode; p && p.nodeType === 1 && !p.keepsNode; p = p.parentNode) p.keepsNode = 1;
      }
    }
    kids(root, t.content);
  };
  /* render calls begin(canMorph) before the view is built and end(applied) after the page was updated */
  window.morphInto.begin = function (can) {
    NEXT = new Map();
    STUB = !!can;
  };
  window.morphInto.end = function (ok) {
    LIVE = ok && NEXT ? NEXT : new Map();
    NEXT = null;
    STUB = false;
  };
  /* markPiece(key, html[, inner[, lazy]]): key must be unique in the view and made of letters, digits and "-". inner=1 puts
     the comments just inside html's outer element (for elements layoutGame moves into the drawer). lazy=1: the piece is
     not on screen right now (closed drawer), so whatever is live is kept even if html changed; it is brought up to
     date on the first render with lazy off. A key nested inside a lazy piece must be lazy too. */
  window.markPiece = function (key, html, inner, lazy) {
    if (!NEXT) return html;
    html = String(html);
    const o = '<!--mk:' + key + '-->',
      c = '<!--/mk:' + key + '-->';
    let i = 0,
      j = html.length;
    if (inner) {
      i = html.indexOf('>') + 1;
      j = html.lastIndexOf('</');
      if (i <= 0 || j < i) return html;
    }
    const old = LIVE.get(key),
      st = STUB && (old === html || (!!lazy && old !== undefined));
    NEXT.set(key, st ? old : html);
    return html.slice(0, i) + o + (st ? '<!--mk=-->' : html.slice(i, j)) + c + html.slice(j);
  };
})();
