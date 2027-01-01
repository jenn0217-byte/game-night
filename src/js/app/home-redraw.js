/*
 * Home is drawn again whenever anything changes: a friend's turn, a new coin, a picture that is ready. Only the
 * parts that are really different are exchanged. Everything else stays as it is on the screen, so that pictures
 * don't blink, a row that is being swiped isn't stopped, and a button under a finger isn't taken away. It is also
 * kept while another page is open, and put back as it was.
 */
const HomeRedraw = (() => {
  /* `source` is the page as it was written; `live` finds the element on the screen for each of its parts */
  let source = null,
    live = new WeakMap();

  const partsOf = html => {
    const box = document.createElement('template');
    box.innerHTML = html;
    return box.content;
  };
  function pair(written, shown) {
    live.set(written, shown);
    for (let a = written.firstChild, b = shown.firstChild; a; a = a.nextSibling, b = b.nextSibling) pair(a, b);
  }
  function copyOf(written) {
    const shown = document.importNode(written, true);
    pair(written, shown);
    return shown;
  }
  function keep(before, after) {
    live.set(after, live.get(before));
    for (let a = before.firstChild, b = after.firstChild; a; a = a.nextSibling, b = b.nextSibling) keep(a, b);
  }
  function sameAttributes(before, after, shown) {
    for (const { name } of before.attributes) if (!after.hasAttribute(name)) shown.removeAttribute(name);
    for (const { name, value } of after.attributes)
      if (before.getAttribute(name) !== value) shown.setAttribute(name, value);
  }
  /* brings what is on the screen from `before` to `after` */
  function change(before, after) {
    if (before.isEqualNode(after)) return keep(before, after);
    const shown = live.get(before);
    if (before.nodeType !== after.nodeType || before.nodeName !== after.nodeName) {
      shown.replaceWith(copyOf(after));
      return undefined;
    }
    live.set(after, shown);
    if (after.nodeType !== Node.ELEMENT_NODE) {
      shown.data = after.data;
      return undefined;
    }
    sameAttributes(before, after, shown);
    const old = [...before.childNodes],
      now = [...after.childNodes],
      inPlace = old.length === now.length && old.every(child => live.get(child)?.parentNode === shown);
    if (inPlace) old.forEach((child, i) => change(child, now[i]));
    else shown.replaceChildren(...now.map(copyOf));
    return undefined;
  }

  /* swiping the row picks another game on the screen only (console-home.js): what was written now counts again */
  function samePick(shown, written) {
    for (const tile of shown.querySelectorAll('.hc-big[data-hk]'))
      tile.classList.toggle('on', tile.dataset.hk === consoleHome.key);
    const bar = shown.querySelector('.hc-bar'),
      now = written.querySelector('.hc-bar');
    if (bar && now && bar.innerHTML !== now.innerHTML) bar.replaceChildren(...[...now.childNodes].map(copyOf));
  }

  return {
    draw(view, html) {
      const next = partsOf(html),
        [page, ...others] = next.childNodes,
        before = source?.firstChild,
        shown = before && live.get(before);
      if (page?.nodeType === Node.ELEMENT_NODE && shown) {
        change(before, page);
        /* the bar of pages comes with every drawing: page-slides.js takes it to its own place */
        const stays = live.get(page);
        if (stays.parentNode !== view) {
          /* back from another page: Home itself was kept, with its pictures ready; only its rows forget their place */
          view.prepend(stays);
          stays.querySelector('.hc-row')?.scrollTo(consoleHome.x || 0, 0);
          stays.querySelector('.hc-chips')?.scrollTo(consoleHome.cx || 0, 0);
        }
        samePick(stays, page);
        for (const part of [...view.childNodes]) if (part !== stays) part.remove();
        view.append(...others.map(copyOf));
        addCrowns();
      } else {
        live = new WeakMap();
        view.replaceChildren(...[...next.childNodes].map(copyOf));
      }
      source = next;
    },
  };
})();
