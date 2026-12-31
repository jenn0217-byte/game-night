/*
 * game logos on the phone: the game sheet heading ("Play Bowling", "Heads Up") shows the game's own
 * badge logo. Logos: gl/<key>.svg
 */
(() => {
  const T = {
    bubble: 'Bubble Shooter',
    stack: 'Stack Up',
    snake: 'Snake',
    hopper: 'Sky Hopper',
    roadhop: 'Road Hop',
    piano: 'Piano Tiles',
    pinball: 'Pinball',
    diner: 'Diner Rush',
    salon: 'Pet Salon',
    dance: 'Arrow Dance',
    paintrush: 'Paintball Rush',
    bluff: 'Bluff',
    cats: 'Cat Chaos',
    codenames: 'Codenames Duet',
    draw: 'Scribble Party',
    tvdg: 'Doodle Duo',
    headsup: 'Heads Up',
    jigsaw: 'Jigsaw Together',
    judges: 'Lavi Judges',
    madlibs: 'Mad Libs',
    mystery: 'Who Stole Christmas?',
    retrobowl: 'Retro Bowl',
    retrosoccer: 'Retro Soccer',
    spooky: 'Spooky Trivia',
    tanks: 'Tanks',
    trivia: 'Trivia',
    tvadv: "Lavi's Tiny Adventure",
    tvarcade: 'Arcade Party',
    tvarch: 'Archery',
    tvpool: '8 Ball',
    tvpaint: 'Paintball',
    tvbingo: 'Bingo',
    tvbowl: 'Bowling',
    tvbox: 'Boxing',
    tvcandy: 'Candy Land',
    tvchutes: 'Chutes and Ladders',
    tvclue: 'Clue',
    tvcorn: 'Cornhole',
    tvcup: 'Cup Pong',
    tvdance: 'Dance Party',
    tvdarts: 'Darts',
    tvderby: 'Home Run Derby',
    tvdom: 'Dominos',
    tvdots: 'Dots and Boxes',
    tvc4: 'Connect 4',
    tvttt: 'Tic Tac Toe',
    tvuttt: 'Super Tic Tac Toe',
    tvrps: 'Rock Paper Scissors',
    tvmanc: 'Mancala',
    tvfish: 'Go Fish',
    tvflick: 'Flick Kick',
    tvgin: 'Gin Rummy',
    tvgolf: 'Mini Golf',
    tvhang: 'Hangman',
    tvhockey: 'Air Hockey',
    tvice: 'Don’t Break the Ice',
    tvisland: 'Lavi Island',
    tvjenga: 'Jenga',
    tvkart: 'Kart Dash',
    tvknock: 'Knockout',
    tvlaser: 'Laser Chase',
    tvlife: 'The Game of Life',
    tvmemory: 'Memory Match',
    tvop: 'Operation',
    tvparty: 'Lavi Party',
    tvws: 'Word Search',
    tvxw: 'Crossword',
    tvqb: 'QB Toss',
    tvrock: 'Rhythm Rock',
    tvsea: 'Sea Battle',
    tvsimon: 'Simon Says',
    tvskee: 'Skee-Ball',
    tvsnow: 'Snowball Fight',
    tvsorry: 'Sorry!',
    tvhoops: 'Hoops',
    tvpong: 'Ping Pong',
    tvtennis: 'Tennis',
    tvtilt: 'Tilt Maze',
    tvwho: 'Guess Who?',
    tvword: 'Word Duel',
    witty: 'Witty Kitty',
    ornament: 'Ornament Toss',
    chimney: 'Chimney Drop',
    snowman: 'Snowman Stack',
    sled: 'Sled Race',
  };
  const norm = t =>
    String(t || '')
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9' ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const BY = {};
  for (const k in T) BY[norm(T[k])] = k;
  const AL = {
    'dots boxes': 'tvdots',
    'crossword together': 'tvxw',
    'game of life': 'tvlife',
    life: 'tvlife',
    'guess who': 'tvwho',
    '8 ball pool': 'tvpool',
    pool: 'tvpool',
    'retro ping pong': 'tvpong',
    'connect four': 'tvc4',
    dominoes: 'tvdom',
    'skee ball': 'tvskee',
    hoops: 'tvhoops',
    golf: 'tvgolf',
    '3d mini golf': 'tvgolf',
    'mini golf': 'tvgolf',
    tennis: 'tvtennis',
    '3d tennis': 'tvtennis',
    bowling: 'tvbowl',
    darts: 'tvdarts',
    'sea battle': 'tvsea',
    battleship: 'tvsea',
  };
  const style = document.createElement('style');
  style.id = 'game-logo-style';
  style.textContent = `
      h2.sign-phone,
      h3.sign-phone {
        color: transparent !important;
        -webkit-text-fill-color: transparent !important;
        background: var(--sign-picture) left center/contain no-repeat !important;
        height: 52px !important;
        margin: 2px 0 12px !important;
        overflow: hidden;
        white-space: nowrap;
      }
      h2.sign-phone > *,
      h3.sign-phone > * {
        visibility: hidden;
      }
    `;
  (document.head || document.documentElement).appendChild(style);
  function key(tx) {
    let t = norm(
      String(tx)
        .replace(/vs (Bot|computer).*$/, '')
        .replace(/&/g, 'and'),
    )
      .replace(/^play /, '')
      .replace(/^new (game of )?/, '')
      .replace(/^retro ping pong/, 'ping pong')
      .replace(/ with$/, '')
      .trim();
    return BY[t] || AL[t] || null;
  }
  /* without internet a sign that was never seen before cannot load: the name stays in words */
  const asked = new Set(),
    missing = new Set();
  function askFor(k, address) {
    if (asked.has(k)) return;
    asked.add(k);
    const picture = new Image();
    picture.onerror = () => {
      asked.delete(k);
      missing.add(k);
      for (const element of document.querySelectorAll('.sign-phone'))
        if (key(element.textContent) === k) element.classList.remove('sign-phone');
    };
    picture.src = address;
  }
  addEventListener('online', () => {
    missing.clear();
    pass();
  });
  /* a game's name sign in the color picked in Settings; raise the number when the signs change */
  window.signPicture = k => {
    const color = window.LaviColors?.cur || 'pink';
    return `gl/${color === 'pink' ? '' : color + '/'}${k}.svg?v=5`;
  };
  function pass() {
    for (const element of document.querySelectorAll(
      '.sheet h2:not(.sign-phone), #modal h2:not(.sign-phone), .bothsh h3:not(.sign-phone), .bar.gbar>h1:not(.sign-phone)',
    )) {
      const k = key(element.textContent);
      if (!k || missing.has(k)) continue;
      const address = signPicture(k);
      askFor(k, address);
      element.style.setProperty('--sign-picture', `url(${address})`);
      element.classList.add('sign-phone');
    }
  }
  let q = 0;
  /* a redraw writes the view's own classes back on a title, which takes the sign off: put it on again */
  const matters = r => r.type === 'childList' || /^H[123]$/.test(r.target.tagName);
  new MutationObserver(list => {
    if (q || !list.some(matters)) return;
    q = 1;
    queueMicrotask(() => {
      q = 0;
      pass();
    });
  }).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
})();
