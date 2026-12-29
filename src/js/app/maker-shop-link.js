/* leave the maker (saves), open the shop on that tab */
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-maker-shop]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    const t = b.dataset.makerShop,
      go = a => {
        const x = document.createElement('button');
        x.hidden = true;
        for (const k in a) x.dataset[k] = a[k];
        document.body.appendChild(x);
        x.click();
        x.remove();
      };
    window.leaveWithoutAsking = 1; // the new look is saved, the question would stand in front of the shop
    go({ act: 'ch-back' });
    let n = 0;
    (function f() {
      if (document.querySelector('#chx') && n++ < 30) return setTimeout(f, 50);
      go({ gnshop: '1' });
      const y = document.querySelector('.trs-tab[data-tt="' + t + '"]');
      if (y) {
        y.click();
        attempt(() => y.scrollIntoView({ inline: 'center', block: 'nearest' }));
      }
    })();
  },
  true,
);
