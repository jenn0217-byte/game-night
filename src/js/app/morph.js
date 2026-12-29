/* morphInto v2 + markPiece keyed ranges */
(function () {
  const keep = element =>
    element.nodeType === 1 &&
    element.classList &&
    (element.classList.contains('bzbtns') || element.classList.contains('gnkeep')); // runtime-added nodes the view does not know about
  const same = (a, b) =>
    a.nodeType === b.nodeType &&
    (a.nodeType !== 1 ||
      (a.tagName === b.tagName &&
        a.namespaceURI === b.namespaceURI &&
        (a.id || '') === (b.id || '') &&
        (!!a.id || a.getAttribute('data-act') === b.getAttribute('data-act'))));
  const sig = n => n.tagName + '#' + (n.id || '') + '.' + (n.getAttribute('class') || '');
  /* style: written only when the view's value changed since the last render, so what the game's own fit code added at
     runtime (fitGameHeight height, board size, pawn transforms) stays and an unchanged value costs no restyle */
  const copyAttributes = (element, b) => {
    const attributes = b.attributes;
    let hs = false;
    for (let i = 0; i < attributes.length; i++) {
      const n = attributes[i].name,
        v = attributes[i].value;
      if (n === 'style') {
        hs = true;
        if (element.styleSet === v) continue;
        element.styleSet = v;
        if (element.getAttribute(n) !== v) element.setAttribute(n, v);
        continue;
      }
      if (element.getAttribute(n) !== v) element.setAttribute(n, v);
    }
    const aa = element.attributes;
    for (let i = aa.length - 1; i >= 0; i--) {
      const n = aa[i].name;
      if (n === 'style') {
        if (!hs && element.styleSet != null) {
          element.styleSet = null;
          element.removeAttribute(n);
        }
      } else if (!b.hasAttribute(n)) element.removeAttribute(n);
    }
  };
  const nextReal = firstChild => {
    firstChild = firstChild.nextSibling;
    while (firstChild && keep(firstChild)) firstChild = firstChild.nextSibling;
    return firstChild;
  };
  /* a template node that is about to enter the page whole must not carry a stub: a stub is only valid where its live range is */
  const ins = b => {
    if (b.keepsNode) throw new Error('gnmk');
  };
  function kids(element, pb) {
    let firstChild = element.firstChild,
      node = pb.firstChild;
    while (node) {
      if (firstChild && keep(firstChild)) {
        firstChild = firstChild.nextSibling;
        continue;
      }
      const next = node.nextSibling;
      if (node.nodeType === 8) {
        const text = node.data;
        if (text === 'mk=') throw new Error('gnmk');
        if (
          next &&
          next.nodeType === 8 &&
          next.data === 'mk=' &&
          text.charCodeAt(0) === 109 &&
          text.charCodeAt(1) === 107 &&
          text.charCodeAt(2) === 58
        ) {
          /* stub: this keyed range is unchanged. Skip the live nodes between its two comments. */
          let x = firstChild;
          while (x && !(x.nodeType === 8 && x.data === text)) x = x.nextSibling;
          if (!x) throw new Error('gnmk');
          while (firstChild !== x) {
            const next = firstChild.nextSibling;
            if (!keep(firstChild)) element.removeChild(firstChild);
            firstChild = next;
          }
          const cl = '/' + text;
          firstChild = firstChild.nextSibling;
          while (firstChild && !(firstChild.nodeType === 8 && firstChild.data === cl))
            firstChild = firstChild.nextSibling;
          if (!firstChild) throw new Error('gnmk');
          firstChild = firstChild.nextSibling;
          node = next.nextSibling;
          if (!node || node.nodeType !== 8 || node.data !== cl) throw new Error('gnmk');
          node = node.nextSibling;
          continue;
        }
        if (!firstChild) element.appendChild(node);
        else if (firstChild.nodeType === 8) {
          if (firstChild.data !== text) firstChild.data = text;
          firstChild = firstChild.nextSibling;
        } else element.insertBefore(node, firstChild);
        node = next;
        continue;
      }
      if (!firstChild) {
        ins(node);
        element.appendChild(node);
      } else if (firstChild.nodeType === 8) {
        /* a live comment: if the new view still has it further on, b is new content in front of it */
        let y = next,
          n = 0,
          f = false;
        for (; y && n < 8; y = y.nextSibling, n++)
          if (y.nodeType === 8 && y.data === firstChild.data) {
            f = true;
            break;
          }
        if (f) {
          ins(node);
          element.insertBefore(node, firstChild);
          node = next;
          continue;
        }
        const na = firstChild.nextSibling;
        element.removeChild(firstChild);
        firstChild = na;
        continue;
      } else if (!node.keepsNode && firstChild.isEqualNode(node)) firstChild = firstChild.nextSibling;
      else {
        if (firstChild.nodeType === 1 && node.nodeType === 1) {
          const sa = sig(firstChild),
            sb = sig(node);
          if (sa !== sb) {
            /*
             * line the siblings up again when nodes were removed (a later live sibling is b) or added
             * (a later new sibling is a)
             */
            let x = nextReal(firstChild),
              dx = 1,
              fa = null;
            for (; x && dx <= 6; x = nextReal(x), dx++)
              if (x.nodeType === 1 && sig(x) === sb && same(x, node)) {
                fa = x;
                break;
              }
            let y = next,
              dy = 1,
              fb = null;
            for (; y && dy <= 6; y = y.nextSibling, dy++)
              if (y.nodeType === 1 && sig(y) === sa && same(firstChild, y)) {
                fb = y;
                break;
              }
            if (fa && (!fb || dx < dy)) {
              while (firstChild !== fa) {
                const next = firstChild.nextSibling;
                if (!keep(firstChild)) element.removeChild(firstChild);
                firstChild = next;
              }
              continue;
            }
            if (fb) {
              ins(node);
              element.insertBefore(node, firstChild);
              node = next;
              continue;
            }
          }
        }
        if (same(firstChild, node)) {
          if (firstChild.nodeType === 1) {
            copyAttributes(firstChild, node);
            kids(firstChild, node);
          } else if (firstChild.data !== node.data) firstChild.data = node.data;
          firstChild = firstChild.nextSibling;
        } else {
          const next = firstChild.nextSibling;
          ins(node);
          element.replaceChild(node, firstChild);
          firstChild = next;
        }
      }
      node = next;
    }
    while (firstChild) {
      const next = firstChild.nextSibling;
      if (!keep(firstChild)) element.removeChild(firstChild);
      firstChild = next;
    }
  }
  let LIVE = new Map(),
    NEXT = null,
    STUB = false;
  window.morphInto = function (root, html, prep) {
    const element = document.createElement('template');
    element.innerHTML = html;
    if (prep) prep(element.content);
    if (html.indexOf('<!--mk=-->') >= 0) {
      const walker = document.createTreeWalker(element.content, 128);
      let cover;
      while ((cover = walker.nextNode())) {
        if (cover.data === 'mk=')
          for (let p = cover.parentNode; p && p.nodeType === 1 && !p.keepsNode; p = p.parentNode) p.keepsNode = 1;
      }
    }
    kids(root, element.content);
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
      count = html.length;
    if (inner) {
      i = html.indexOf('>') + 1;
      count = html.lastIndexOf('</');
      if (i <= 0 || count < i) return html;
    }
    const old = LIVE.get(key),
      st = STUB && (old === html || (!!lazy && old !== undefined));
    NEXT.set(key, st ? old : html);
    return html.slice(0, i) + o + (st ? '<!--mk=-->' : html.slice(i, count)) + c + html.slice(count);
  };
})();
