/* every game: on the TV or on this phone */
(function () {
  const BOTH_WAYS_GAMES = {
    clue: 'tvclue',
    hang: 'tvhang',
    wordle: 'tvword',
    dots: 'tvdots',
    golf: 'tvgolf',
    bowl: 'tvbowl',
    tower: 'tvjenga',
    fish: 'tvfish',
    trail: 'tvcandy',
    battle: 'tvsea',
    cup: 'tvcup',
    archery: 'tvarch',
    bb: 'tvsnow',
    bingo: 'tvbingo',
    dg: 'draw',
    hockey: 'tvhockey',
    flick: 'tvflick',
    skee: 'tvskee',
    tilt: 'tvtilt',
    memory: 'tvmemory',
    gin: 'tvgin',
    simon: 'tvsimon',
    tanks: 'tanks',
    knock: 'tvknock',
    cornhole: 'tvcorn',
    rock: 'tvrock',
    derby: 'tvderby',
    qb: 'tvqb',
    soccer: 'retrosoccer',
    kart: 'tvkart',
    boxing: 'tvbox',
    slides: 'tvchutes',
    ice: 'tvice',
    surgeon: 'tvop',
    race: 'tvsorry',
    mtrain: 'tvdom',
    life: 'tvlife',
    who: 'tvwho',
    c4: 'tvc4',
    ttt: 'tvttt',
    uttt: 'tvuttt',
    rps: 'tvrps',
    mancala: 'tvmanc',
    ws: 'tvws',
    xword: 'tvxw',
    hoops: 'tvhoops',
    pong: 'tvpong',
    pool: 'tvpool',
    paint: 'tvpaint',
    bubble: 'tvarcade',
    stack: 'tvarcade',
    snake: 'tvarcade',
    hopper: 'tvarcade',
    roadhop: 'tvarcade',
    piano: 'tvarcade',
    pinball: 'tvarcade',
    diner: 'tvarcade',
    salon: 'tvarcade',
    paintrush: 'tvarcade',
    dance: 'tvarcade',
  };
  const PHONE_GAME_OF = {};
  for (const [p, t] of Object.entries(BOTH_WAYS_GAMES)) if (t !== 'tvarcade' && !PHONE_GAME_OF[t]) PHONE_GAME_OF[t] = p;
  PHONE_GAME_OF.tvtennis = 'tennis';
  PHONE_GAME_OF.tvisland = 'isl';
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const TT = () => (window.TvLink && TvLink._T) || {};
  function title(k) {
    try {
      return (titlesByGame()[k] || {}).title || k;
    } catch (_) {
      return k;
    }
  }
  function titlesByGame() {
    return G;
  }
  /* 1) phone start sheet: "<Game> on the TV" */
  function addTv() {
    const modal = document.getElementById('modal');
    if (!modal || modal.hidden) return;
    const mk = (typeof ui !== 'undefined' && ui.modal) || '';
    const k = (mk.match(/^(?:vb-with-|new-)(.+)$/) || [])[1];
    if (!k || k === 'tennis' || !BOTH_WAYS_GAMES[k] || !TT().url) return;
    const sheet = modal.querySelector('.sheet');
    if (!sheet || sheet.querySelector('.bothtv')) return;
    const arc = BOTH_WAYS_GAMES[k] === 'tvarcade',
      t = esc(title(k));
    const b = `<button class="g3dbig bothtv" data-act="tv-open" data-tvk="${BOTH_WAYS_GAMES[k]}"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>${arc ? 'Arcade Party on the TV' : t + ' on the TV'}</b><small>${arc ? 'Playing together? Everyone plays at once, with every screen on the TV.' : 'Playing together? Everyone plays on the TV with their phone.'}</small></span><i>›</i></button>`;
    const element = sheet.querySelector('button.link[data-act="close"]');
    if (element) element.insertAdjacentHTML('beforebegin', b);
    else sheet.insertAdjacentHTML('beforeend', b);
  }
  around(renderModal, (next, ...args) => {
    const o = next(...args);
    attempt(() => addTv());
    return o;
  });
  /* 2) the "On the TV" row: ask where */
  function close() {
    const element = document.querySelector('.bothsh');
    if (element) element.remove();
  }
  function ask(tk, name) {
    close();
    const phoneGame = PHONE_GAME_OF[tk],
      element = document.createElement('div');
    element.className = 'bothsh';
    element.innerHTML = `<div class="bsin" role="dialog" aria-modal="true"><h3>${esc(name)}</h3>
   <button class="g3dbig" data-both="tv"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>Play on the TV</b><small>Playing together? Everyone plays on the TV with their phone.</small></span><i>›</i></button>
   <button class="g3dbig" data-both="ph"><span class="g3dic gic gic-ph"></span><span class="g3dtx"><b>Play on this phone</b><small>${tk === 'headsup' ? 'One phone passed around the room. No TV needed.' : phoneGame ? 'Play alone against the computer, or with someone else, right here.' : 'Just you on this phone, against computer players. Needs the TV on.'}</small></span><i>›</i></button>
   <button class="link" data-both="x">Cancel</button></div>`;
    element.addEventListener('click', event => {
      const button = event.target.closest('[data-both]');
      if (event.target === element) {
        close();
        return;
      }
      if (!button) return;
      const both = button.dataset.both;
      close();
      if (both === 'tv') TvLink.open(tk);
      else if (both === 'ph') PhoneOrTv.phone(tk);
    });
    document.body.appendChild(element);
    playSound('tap');
  }
  function phone(tk) {
    const phoneGame = PHONE_GAME_OF[tk];
    playSound('start');
    if (tk === 'headsup' && window.HeadsUpSheet) {
      HeadsUpSheet.open();
      return;
    }
    if (phoneGame === 'tennis' && window.TennisOnPhone) {
      TennisOnPhone.open();
      return;
    }
    if (phoneGame === 'isl' && window.IslandGame) {
      IslandGame.open();
      return;
    }
    if (phoneGame && titlesByGame()[phoneGame]) {
      const button = document.createElement('button');
      button.dataset.act = 'new';
      button.dataset.k = phoneGame;
      button.hidden = true;
      (document.querySelector('#view') || document.body).appendChild(button);
      button.click();
      button.remove();
      return;
    }
    const T = TT();
    if (!T.url) return;
    if (T.st === 'off') {
      toast('The TV is off right now. Turn it on to play this here.');
      return;
    }
    let seat = me === 'p1' || me === 'p2' ? me : null;
    const url = new URL('/solo', T.url);
    if (seat) url.searchParams.set('seat', seat);
    url.searchParams.set('game', tk);
    url.searchParams.set('app', location.origin + location.pathname);
    location.href = url.href;
  }
  window.addEventListener(
    'click',
    event => {
      const button = event.target.closest && event.target.closest('.tvg[data-act="tv-open"]');
      if (!button) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      const nm = (button.querySelector('b') || button).textContent.replace(/^📺\s*/, '');
      ask(button.dataset.tvk, nm);
    },
    true,
  );
  window.PhoneOrTv = { ask, phone, P2T: BOTH_WAYS_GAMES, T2P: PHONE_GAME_OF };
})();
