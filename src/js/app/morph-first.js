/* morphInto(root, html) makes root's children match html, touching only what differs */
(function () {
  const keep = n => n.nodeType === 1 && n.classList && n.classList.contains('bzbtns');
  const same = (a, b) =>
    a.nodeType === b.nodeType &&
    (a.nodeType !== 1 ||
      (a.tagName === b.tagName &&
        a.namespaceURI === b.namespaceURI &&
        (a.id || '') === (b.id || '') &&
        a.getAttribute('data-act') === b.getAttribute('data-act')));
  const attrs = (a, b) => {
    const ba = b.attributes;
    for (let i = 0; i < ba.length; i++) {
      const n = ba[i].name,
        v = ba[i].value;
      if (a.getAttribute(n) !== v) a.setAttribute(n, v);
    }
    const aa = a.attributes;
    for (let i = aa.length - 1; i >= 0; i--) {
      const n = aa[i].name;
      if (!b.hasAttribute(n) && n !== 'style') a.removeAttribute(n);
    }
  }; /* a style attribute the view did not write was set at runtime by the game's own fit code (gpFit height, board size, token transforms): leave it, the fit code sets it again, and an unchanged value means no relayout */
  function kids(pa, pb) {
    let a = pa.firstChild,
      b = pb.firstChild;
    while (b) {
      if (a && keep(a)) {
        a = a.nextSibling;
        continue;
      }
      const nb = b.nextSibling;
      if (!a) pa.appendChild(b);
      else if (a.isEqualNode(b)) a = a.nextSibling;
      else if (same(a, b)) {
        if (a.nodeType === 1) {
          attrs(a, b);
          kids(a, b);
        } else if (a.data !== b.data) a.data = b.data;
        a = a.nextSibling;
      } else {
        const na = a.nextSibling;
        pa.replaceChild(b, a);
        a = na;
      }
      b = nb;
    }
    while (a) {
      const na = a.nextSibling;
      if (!keep(a)) pa.removeChild(a);
      a = na;
    }
  }
  window.morphInto = function (root, html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    kids(root, t.content);
  };
})();
