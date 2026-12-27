/* phone home: the top is a 2x2 grid of big icon buttons (Play, Shop, Lavi Island, My character) */
(function () {
  if (window.homeGridReady) return;
  window.homeGridReady = 1;
  const PLAY =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#fff"/><path d="M19 14.5v19l15-9.5z" fill="#E0428C" stroke="#E0428C" stroke-width="3" stroke-linejoin="round"/></svg>';
  function fix() {
    const t = document.querySelector('.home-buttons:not(.home-grid)');
    if (!t) {
      const u = document.querySelector('.home-buttons.home-grid');
      if (u) face(u);
      return;
    }
    t.classList.add('home-grid');
    if (!t.querySelector('.home-new')) {
      const b = document.createElement('button');
      b.className = 'home-new';
      b.dataset.act = 'tab';
      b.dataset.t = 'new';
      b.setAttribute('aria-label', 'Start a new game');
      b.innerHTML = '<span class="home-icon">' + PLAY + '</span><span class="home-text"><b>Play a game</b></span>';
      t.insertBefore(b, t.firstChild);
    }
    t.style.setProperty('--home-count', '2');
    face(t);
  }
  function face(t) {
    const c = t.querySelector('.chpf');
    const a = document.querySelector('.gnme .chava svg');
    if (!c || !a || c.querySelector('.home-face')) return;
    const f = a.cloneNode(true);
    f.classList.add('home-face');
    c.textContent = '';
    c.appendChild(f);
  }
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
  fix();
})();
