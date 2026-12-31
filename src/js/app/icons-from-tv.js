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
    tennis: 'tvtennis',
  };
  window.arcadeBest = (k, n) => {
    const e = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
    return `<img class="arcadeBest" src="${signPicture(TV[k] || k)}" alt="${e(n)}" onerror="const h=document.createElement('h3');h.textContent=this.alt;this.replaceWith(h)">`;
  };
  window.arcadeFirst = opponent => {
    try {
      const C = window.GNCH;
      return C && C.full ? `<b class="arcadeFirst">${C.full(opponent, 'happy')}</b>` : '';
    } catch (_) {
      return '';
    }
  };
})();
