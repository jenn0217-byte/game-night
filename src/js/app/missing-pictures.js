/* A picture that did not load leaves an empty place instead of a broken icon, and is asked for again when the internet is back. */
document.addEventListener(
  'error',
  ({ target }) => {
    if (target.tagName !== 'IMG' || target.onerror || target.dataset.missing || !target.getAttribute('src')) return;
    target.dataset.missing = 1;
    target.style.visibility = 'hidden';
  },
  true,
);
document.addEventListener(
  'load',
  ({ target }) => {
    if (target.tagName !== 'IMG' || !target.dataset.missing) return;
    delete target.dataset.missing;
    target.style.visibility = '';
  },
  true,
);
addEventListener('online', () =>
  setTimeout(() => {
    for (const picture of document.querySelectorAll('img[data-missing]')) {
      const address = picture.getAttribute('src');
      picture.removeAttribute('src'); // Safari doesn't ask again for an address the picture has already
      picture.src = address;
    }
  }, 1000),
);
