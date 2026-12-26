(() => {
  const TV = {
    kart: 'tvkart',
    rock: 'tvrock',
    tilt: 'tvtilt',
    retrobowl: 'retrobowl',
    hoops: 'tvhoops',
    golf: 'tvgolf',
    archery: 'tvarch',
    bowl: 'tvbowl',
    skee: 'tvskee',
    cornhole: 'tvcorn',
    derby: 'tvderby',
    boxing: 'tvbox',
    flick: 'tvflick',
    qb: 'tvqb',
    soccer: 'retrosoccer',
    tvdarts: 'tvdarts',
    bb: 'tvsnow',
  };
  window.u35b = (k, n) => {
    const e = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
    return `<img class="u35b" src="gl/${TV[k] || k}.svg" alt="${e(n)}" onerror="const h=document.createElement('h3');h.textContent=this.alt;this.replaceWith(h)">`;
  };
  window.u35f = p => {
    try {
      const C = window.GNCH;
      return C && C.full ? `<b class="u35f">${C.full(p, 'happy')}</b>` : '';
    } catch (_) {
      return '';
    }
  };
})();
