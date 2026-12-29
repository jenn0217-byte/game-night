/* phone #4: an icon on every maker tab */
(function () {
  if (window.makerIconsReady) return;
  window.makerIconsReady = 1;
  const P = {
    color:
      '<path d="M12 3c-5 0-9 3.6-9 8.2 0 3 2.4 4.8 5 4.8h1.6c1 0 1.7.9 1.4 1.9-.4 1.4.6 3.1 2.3 3.1 4.6 0 7.7-4 7.7-8.8C21 6.8 17 3 12 3z"/><circle cx="7.5" cy="10.5" r="1.2"/><circle cx="11" cy="7" r="1.2"/><circle cx="15.5" cy="7.5" r="1.2"/>',
    hair: '<path d="M4 14c0-6 3.6-10 8-10s8 4 8 10"/><path d="M4 14c0 3 1 5 2 6M20 14c0 3-1 5-2 6"/><path d="M8 7c1.5 2.5 4.5 3.5 8 3.5"/>',
    face: '<circle cx="12" cy="12" r="8.5"/><path d="M9 10v.5M15 10v.5M8.8 14.5c1.8 1.8 4.6 1.8 6.4 0"/>',
    eyes: '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.8"/>',
    brows: '<path d="M3.5 11c2-2.6 5-3 7.5-1.5M13 9.5c2.5-1.5 5.5-1.1 7.5 1.5"/><path d="M6 15.5h3M15 15.5h3"/>',
    nose: '<path d="M12 4v9.5c0 1.5-1.4 2.5-3 2.6M12 13.5c0 1.5 1.4 2.5 3 2.6"/><path d="M9 18.5c1.8 1 4.2 1 6 0"/>',
    mouth: '<path d="M5 10.5c3.8 5.4 10.2 5.4 14 0"/><path d="M5 10.5h14"/>',
    top: '<path d="M8 3.5 3.5 6.5l2 4.5 2-1V20.5h9V10l2 1 2-4.5L16 3.5c-.8 1.6-2.2 2.5-4 2.5s-3.2-.9-4-2.5z"/>',
    bottom: '<path d="M6.5 3.5h11l1.5 17h-4.5L12 9.5 9.5 20.5H5z"/>',
    shoes:
      '<path d="M3 16.5V8.5h5c.6 2.4 2.4 3.5 5 3.8l5.6.8c1.4.2 2.4 1.4 2.4 2.8v.6z"/><path d="M3 16.5h18v2.5H3z"/>',
    hats: '<path d="M4 16c0-5 3.6-9 8-9s8 4 8 9"/><path d="M2.5 16.5h19c0 1.6-1 2.5-2.5 2.5H5c-1.5 0-2.5-.9-2.5-2.5z"/>',
    extras: '<path d="M12 3.5l2.3 5.2 5.2 2.3-5.2 2.3L12 18.5l-2.3-5.2-5.2-2.3 5.2-2.3z"/><path d="M19 17v4M17 19h4"/>',
  };
  function go() {
    for (const element of document.querySelectorAll('.chtabs.maker-tabs .chtab')) {
      if (element.querySelector('svg.tab-icon')) continue;
      const makerTab = element.dataset.makerTab;
      if (!P[makerTab]) continue;
      element.insertAdjacentHTML(
        'afterbegin',
        '<svg class="tab-icon" viewBox="0 0 24 24" aria-hidden="true">' + P[makerTab] + '</svg>',
      );
    }
  }
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true });
  go();
})();
