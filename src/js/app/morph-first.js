/* morphInto(root, html) makes root's children match html, touching only what differs */
(function () {
  const keep = element => element.nodeType === 1 && element.classList && element.classList.contains('bzbtns');
  const same = (a, b) =>
    a.nodeType === b.nodeType &&
    (a.nodeType !== 1 ||
      (a.tagName === b.tagName &&
        a.namespaceURI === b.namespaceURI &&
        (a.id || '') === (b.id || '') &&
        a.getAttribute('data-act') === b.getAttribute('data-act')));
  const copyAttributes = (element, b) => {
    const attributes = b.attributes;
    for (let i = 0; i < attributes.length; i++) {
      const n = attributes[i].name,
        v = attributes[i].value;
      if (element.getAttribute(n) !== v) element.setAttribute(n, v);
    }
    const aa = element.attributes;
    for (let i = aa.length - 1; i >= 0; i--) {
      const n = aa[i].name;
      if (!b.hasAttribute(n) && n !== 'style') element.removeAttribute(n);
    }
  }; // a style attribute the view did not write was set at runtime by the game's own fit code (fitGameHeight height, board size, token transforms): leave it, the fit code sets it again, and an unchanged value means no relayout
  function kids(element, pb) {
    let firstChild = element.firstChild,
      node = pb.firstChild;
    while (node) {
      if (firstChild && keep(firstChild)) {
        firstChild = firstChild.nextSibling;
        continue;
      }
      const next = node.nextSibling;
      if (!firstChild) element.appendChild(node);
      else if (firstChild.isEqualNode(node)) firstChild = firstChild.nextSibling;
      else if (same(firstChild, node)) {
        if (firstChild.nodeType === 1) {
          copyAttributes(firstChild, node);
          kids(firstChild, node);
        } else if (firstChild.data !== node.data) firstChild.data = node.data;
        firstChild = firstChild.nextSibling;
      } else {
        const next = firstChild.nextSibling;
        element.replaceChild(node, firstChild);
        firstChild = next;
      }
      node = next;
    }
    while (firstChild) {
      const next = firstChild.nextSibling;
      if (!keep(firstChild)) element.removeChild(firstChild);
      firstChild = next;
    }
  }
  window.morphInto = function (root, html) {
    const element = document.createElement('template');
    element.innerHTML = html;
    kids(root, element.content);
  };
})();
