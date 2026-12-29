/*
 * 5 shop: each word pack gets a drawn cover (a little word-search card in its own colour, the pack's
 * word marked) instead of emoji
 */
(function () {
  if (window.shopCoversReady) return;
  window.shopCoversReady = 1;
  const PAL = [
    ['#F2559A', '#FF9CC6'],
    ['#8B6CF0', '#C7B6FF'],
    ['#2FB487', '#8DE3C2'],
    ['#3D8BF2', '#9CC8FF'],
    ['#F08A3C', '#FFC08F'],
    ['#D94FC0', '#F7A6E8'],
  ];
  const FILL = 'AEILNORSTU';
  function cover(name) {
    let h = 0;
    for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const p = PAL[h % PAL.length];
    const w = (
      name
        .replace(/word\s*pack/i, '')
        .trim()
        .split(/\s+/)[0] || 'WORD'
    )
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 4)
      .padEnd(4, 'S');
    const row = 1 + ((h >>> 3) % 3);
    let g = '';
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        const on = r === row;
        g += `<i class="${on ? 'h' : ''}">${on ? w[c] : FILL[((h >>> (r * 4 + c)) + r * 7 + c * 3) % FILL.length]}</i>`;
      }
    return `<span class="shop-cover" style="--c1:${p[0]};--c2:${p[1]}"><span class="shop-cover-glow">${g}</span></span>`;
  }
  function scan() {
    for (const element of document.querySelectorAll('.gnw-bp:not(.shop-cover-price)')) {
      const it = element.closest('.gnw-it');
      const box = it && it.querySelector('b');
      const textContent = (box && box.textContent) || element.title || 'Word';
      element.classList.add('shop-cover-price');
      element.setAttribute('aria-hidden', 'true');
      element.innerHTML = cover(textContent);
    }
  }
  setInterval(scan, 400);
  document.addEventListener('click', () => setTimeout(scan, 60), true);
})();
/* 6 maker held sideways: a touch further back and a little more room above the hair */
(function () {
  const element = matchMedia('(orientation:landscape) and (max-height:520px)');
  const set = () => {
    window.shopFaceDrop = element.matches ? 0.06 : 0;
    if (element.matches) window.shopFaceZoom = 0.2;
  };
  set();
  attempt(() => element.addEventListener('change', set));
  setInterval(set, 1500);
})();
