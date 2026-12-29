/* leave the maker (saves), open the shop on that tab */
document.addEventListener(
  'click',
  event => {
    const button = event.target.closest && event.target.closest('[data-maker-shop]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const makerShop = button.dataset.makerShop,
      go = a => {
        const button = document.createElement('button');
        button.hidden = true;
        for (const k in a) button.dataset[k] = a[k];
        document.body.appendChild(button);
        button.click();
        button.remove();
      };
    window.leaveWithoutAsking = 1; // the new look is saved, the question would stand in front of the shop
    go({ act: 'ch-back' });
    let n = 0;
    (function f() {
      if (document.querySelector('#chx') && n++ < 30) return setTimeout(f, 50);
      go({ gnshop: '1' });
      const y = document.querySelector('.trs-tab[data-tt="' + makerShop + '"]');
      if (y) {
        y.click();
        attempt(() => y.scrollIntoView({ inline: 'center', block: 'nearest' }));
      }
    })();
  },
  true,
);
