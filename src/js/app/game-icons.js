/*
 * The picture of every game, one family: the same rounded tile, one glossy object drawn in Blender.
 * A new game needs game-pictures/<key>.webp and its key in this list. After changing a picture raise
 * PICTURES_VERSION, so that no phone keeps the old one.
 */
const PICTURES_VERSION = 2;
const GAMES_WITH_PICTURES = `
  archery battle bb bingo bluff bowl boxing bubble c4 cats chimney clue codenames cornhole cup dance
  derby dg diner dots fish flick gin golf hang headsup hockey hoops hopper ice jigsaw judges kart knock
  life madlibs mancala memory mtrain mystery ornament paint paintrush piano pinball pong pool qb race
  retrobowl roadhop rock rps simon skee sled slides snake snowman soccer spooky stack surgeon tanks
  tennis tilt trail trivia ttt tvadv tvdance tvdarts tvlaser tvparty uttt who witty wordle ws xword
`
  .trim()
  .split(/\s+/);
const tileOfGame = key =>
  `<img class="ico game-picture" src="game-pictures/${key}.webp?v=${PICTURES_VERSION}" alt="" loading="lazy" decoding="async" draggable="false">`;
const ICON = {
  snow: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#3D7BFF"/><path d="M1 27Q19 21 37 27V28a9 9 0 0 1-9 9H10a9 9 0 0 1-9-9z" fill="#fff"/><rect x="6" y="20" width="5" height="9" rx="2" fill="#fff"/><rect x="11.5" y="17" width="5" height="12" rx="2" fill="#fff"/><circle cx="27" cy="12" r="5" fill="#fff"/><circle cx="25.5" cy="10.6" r="1.4" fill="#DCEBFF"/><path d="M20 15l-3 2M21 18l-3 0" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>',
  salon:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dsac"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dsab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB3CF"/><stop offset="1" stop-color="#F06595"/></linearGradient><linearGradient id="dsagl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dsags" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dsac)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dsab)"/><image href="gi/e07ba4e151cf19.webp?v=1" x="2" y="3" width="34" height="34"/><circle cx="6" cy="20" r="2.2" fill="rgba(255,255,255,.85)" stroke="#BDE0FE" stroke-width=".5"/><circle cx="31" cy="22" r="2.6" fill="rgba(255,255,255,.85)" stroke="#BDE0FE" stroke-width=".5"/><circle cx="29" cy="30" r="1.6" fill="rgba(255,255,255,.85)" stroke="#BDE0FE" stroke-width=".5"/><circle cx="5" cy="28" r="1.4" fill="rgba(255,255,255,.85)" stroke="#BDE0FE" stroke-width=".5"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsagl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsags)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
};
for (const key of Object.keys(ARC)) if (ARC[key].icon) ICON[key] = ARC[key].icon;
for (const key of GAMES_WITH_PICTURES) ICON[key] = tileOfGame(key);
/*
 * The menus' pictures are fetched once the menu stands, a few at a time: a page then opens with them in place.
 * fetchAhead(addresses) adds more, in front of the others.
 */
const fetchedPictures = [];
window.fetchAhead = (() => {
  const left = [];
  let underWay = 0,
    waiting = false;
  const next = () => {
    while (underWay < 3 && left.length) {
      underWay++;
      const image = new Image();
      image.fetchPriority = 'low';
      image.onload = image.onerror = () => {
        underWay--;
        next();
      };
      image.src = left.shift();
      fetchedPictures.push(image);
    }
  };
  const start = () => {
    waiting = false;
    next();
  };
  return addresses => {
    if (navigator.connection?.saveData) return;
    left.unshift(...addresses);
    if (waiting) return;
    waiting = true;
    /* not while the app opens */
    if (document.readyState === 'complete') setTimeout(start, 1500);
    else window.addEventListener('load', () => setTimeout(start, 1500));
  };
})();
window.fetchAhead(GAMES_WITH_PICTURES.map(key => `game-pictures/${key}.webp?v=${PICTURES_VERSION}`));

const CATS = [
  ['Classic board games', ['clue', 'race', 'life', 'trail', 'slides', 'battle', 'who', 'mtrain']],
  [
    'Party & skill',
    [
      'tanks',
      'knock',
      'paint',
      'paintrush',
      'simon',
      'dg',
      'bb',
      'pong',
      'hockey',
      'rps',
      'bubble',
      'ice',
      'surgeon',
      'bingo',
    ],
  ],
  [
    'Arcade',
    ['pinball', 'diner', 'dance', 'rock', 'stack', 'snake', 'hopper', 'roadhop', 'piano', 'flick', 'skee', 'tilt'],
  ],
  ['Cards', ['gin', 'memory', 'fish']],
  [
    'Sports',
    [
      'derby',
      'qb',
      'soccer',
      'kart',
      'tennis',
      'boxing',
      'cornhole',
      'pool',
      'golf',
      'bowl',
      'hoops',
      'cup',
      'archery',
    ],
  ],
  ['Words', ['ws', 'xword', 'hang', 'wordle']],
  ['Quick strategy', ['mancala', 'ttt', 'uttt', 'dots', 'c4']],
];
const ORDER = CATS.flatMap(c => c[1]);
const titleOf = k => esc(G[k].title);
