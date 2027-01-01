/* HANGMAN */
const HANG_BANK = [
  ['PUMPKIN SPICE', 'Fall'],
  ['HAUNTED HOUSE', 'Halloween'],
  ['GRILLED CHEESE', 'Food'],
  ['ROAD TRIP', 'Travel'],
  ['MOVIE NIGHT', 'Date night'],
  ['SUNFLOWER', 'Plants'],
  ['PAJAMA PARTY', 'Fun'],
  ['ROLLER COASTER', 'Theme parks'],
  ['HOT CHOCOLATE', 'Drinks'],
  ['FIREFLIES', 'Summer'],
  ['PEANUT BUTTER', 'Food'],
  ['SHOOTING STAR', 'Sky'],
  ['BUBBLE BATH', 'Self care'],
  ['CHEESECAKE', 'Dessert'],
  ['THUNDERSTORM', 'Weather'],
  ['FLAMINGO', 'Animals'],
  ['WATERMELON', 'Fruit'],
  ['KARAOKE', 'Fun'],
  ['TREASURE MAP', 'Adventure'],
  ['SCARECROW', 'Fall'],
  ['MERMAID', 'Fantasy'],
  ['LIGHTHOUSE', 'Places'],
  ['BREAKFAST IN BED', 'Date night'],
  ['CANDY CORN', 'Halloween'],
  ['SNOW GLOBE', 'Holidays'],
  ['PILLOW FORT', 'Fun'],
  ['CORN MAZE', 'Fall'],
  ['SEA TURTLE', 'Animals'],
  ['CANDY CANE', 'Christmas'],
  ['GINGERBREAD HOUSE', 'Christmas'],
  ['SNOWBALL FIGHT', 'Winter'],
  ['UGLY SWEATER', 'Christmas'],
  ['REINDEER GAMES', 'Christmas'],
  ['STOCKING STUFFER', 'Christmas'],
  ['CHRISTMAS LIGHTS', 'Christmas'],
  ['WRAPPING PAPER', 'Christmas'],
  ['SLEIGH RIDE', 'Winter'],
  ['SNOW ANGEL', 'Winter'],
  ['ICE SKATING', 'Winter'],
  ['MISTLETOE', 'Christmas'],
  ['NORTH POLE', 'Places'],
  ['FAMILY GAME NIGHT', 'Fun'],
  ['BOARD GAMES', 'Fun'],
  ['MOVIE MARATHON', 'Fun'],
  ['POPCORN', 'Food'],
  ['APPLE PIE', 'Dessert'],
  ['MASHED POTATOES', 'Food'],
  ['PANCAKE BREAKFAST', 'Food'],
  ['MAC AND CHEESE', 'Food'],
  ['BIRTHDAY CAKE', 'Dessert'],
  ['ICE CREAM SUNDAE', 'Dessert'],
  ['CUPCAKE', 'Dessert'],
  ['PINEAPPLE', 'Fruit'],
  ['STRAWBERRY', 'Fruit'],
  ['BUTTERFLY', 'Animals'],
  ['KANGAROO', 'Animals'],
  ['PENGUIN', 'Animals'],
  ['GIRAFFE', 'Animals'],
  ['GOLDEN RETRIEVER', 'Animals'],
  ['KITTEN', 'Animals'],
  ['HEDGEHOG', 'Animals'],
  ['POLAR BEAR', 'Animals'],
  ['RAINBOW', 'Sky'],
  ['FULL MOON', 'Sky'],
  ['SUNSET', 'Sky'],
  ['LIGHTNING', 'Weather'],
  ['BEACH VACATION', 'Travel'],
  ['CAMPFIRE', 'Adventure'],
  ['PIRATE SHIP', 'Adventure'],
  ['DRAGON', 'Fantasy'],
  ['UNICORN', 'Fantasy'],
  ['MAGIC WAND', 'Fantasy'],
  ['CASTLE', 'Fantasy'],
  ['BOWLING ALLEY', 'Places'],
  ['AMUSEMENT PARK', 'Places'],
  ['LIBRARY', 'Places'],
  ['GROCERY STORE', 'Places'],
  ['BICYCLE', 'Things'],
  ['TELESCOPE', 'Things'],
  ['UMBRELLA', 'Things'],
  ['TOOTHBRUSH', 'Things'],
  ['SUNGLASSES', 'Things'],
  ['BACKPACK', 'Things'],
  ['DANCE PARTY', 'Fun'],
  ['SLEEPOVER', 'Fun'],
  ['ROCK AND ROLL', 'Music'],
  ['GUITAR SOLO', 'Music'],
  ['MARCHING BAND', 'Music'],
  ['BASKETBALL', 'Sports'],
  ['TOUCHDOWN', 'Sports'],
  ['HOME RUN', 'Sports'],
  ['MINI GOLF', 'Sports'],
  ['SOCCER BALL', 'Sports'],
  ['ROLLER SKATES', 'Sports'],
  ['BANANA SPLIT', 'Food'],
  ['FORTUNE COOKIE', 'Food'],
  ['GARLIC BREAD', 'Food'],
  ['SCRAMBLED EGGS', 'Food'],
  ['BLUEBERRY MUFFIN', 'Food'],
  ['FRENCH TOAST', 'Food'],
  ['ONION RINGS', 'Food'],
  ['MAPLE SYRUP', 'Food'],
  ['CINNAMON ROLL', 'Food'],
  ['BREAKFAST BURRITO', 'Food'],
  ['CORN ON THE COB', 'Food'],
  ['CHIPS AND SALSA', 'Food'],
  ['SOFT PRETZEL', 'Food'],
  ['TRAIL MIX', 'Food'],
  ['CARAMEL APPLE', 'Food'],
  ['LEMONADE', 'Drinks'],
  ['ROOT BEER FLOAT', 'Drinks'],
  ['ICED COFFEE', 'Drinks'],
  ['STRAWBERRY MILKSHAKE', 'Drinks'],
  ['APPLE CIDER', 'Drinks'],
  ['SPARKLING WATER', 'Drinks'],
  ['HUMMINGBIRD', 'Animals'],
  ['ELEPHANT', 'Animals'],
  ['OCTOPUS', 'Animals'],
  ['SNOWY OWL', 'Animals'],
  ['MOUNTAIN GOAT', 'Animals'],
  ['RED PANDA', 'Animals'],
  ['BLUE WHALE', 'Animals'],
  ['GUINEA PIG', 'Animals'],
  ['PRAYING MANTIS', 'Animals'],
  ['PEACOCK', 'Animals'],
  ['BABY CHICK', 'Animals'],
  ['CHAMELEON', 'Animals'],
  ['DOLPHIN', 'Animals'],
  ['WOODPECKER', 'Animals'],
  ['GRIZZLY BEAR', 'Animals'],
  ['TREE FROG', 'Animals'],
  ['SIBERIAN HUSKY', 'Animals'],
  ['JELLYFISH', 'Animals'],
  ['PLATYPUS', 'Animals'],
  ['RACCOON', 'Animals'],
  ['WATERFALL', 'Nature'],
  ['NORTHERN LIGHTS', 'Nature'],
  ['PALM TREE', 'Nature'],
  ['GRAND CANYON', 'Nature'],
  ['SAND DUNES', 'Nature'],
  ['MOUNTAIN TOP', 'Nature'],
  ['TIDE POOL', 'Nature'],
  ['FOUR LEAF CLOVER', 'Nature'],
  ['AUTUMN LEAVES', 'Nature'],
  ['PINE CONE', 'Nature'],
  ['CORAL REEF', 'Nature'],
  ['QUICKSAND', 'Nature'],
  ['SNOWFLAKE', 'Weather'],
  ['TORNADO', 'Weather'],
  ['PARTLY CLOUDY', 'Weather'],
  ['HAILSTORM', 'Weather'],
  ['FOGGY MORNING', 'Weather'],
  ['SOLAR ECLIPSE', 'Space'],
  ['ASTRONAUT', 'Space'],
  ['MILKY WAY', 'Space'],
  ['ROCKET SHIP', 'Space'],
  ['SPACE STATION', 'Space'],
  ['RINGS OF SATURN', 'Space'],
  ['BLACK HOLE', 'Space'],
  ['FALLING STAR', 'Space'],
  ['COFFEE TABLE', 'At home'],
  ['LAUNDRY BASKET', 'At home'],
  ['ROCKING CHAIR', 'At home'],
  ['ALARM CLOCK', 'At home'],
  ['COOKIE JAR', 'At home'],
  ['CEILING FAN', 'At home'],
  ['WELCOME MAT', 'At home'],
  ['JUNK DRAWER', 'At home'],
  ['BUNK BEDS', 'At home'],
  ['DISHWASHER', 'At home'],
  ['GARAGE DOOR', 'At home'],
  ['SHOWER CURTAIN', 'At home'],
  ['REMOTE CONTROL', 'At home'],
  ['MOVIE THEATER', 'Places'],
  ['FARMERS MARKET', 'Places'],
  ['TRAIN STATION', 'Places'],
  ['SWIMMING POOL', 'Places'],
  ['WATER PARK', 'Places'],
  ['COFFEE SHOP', 'Places'],
  ['FERRIS WHEEL', 'Places'],
  ['TREEHOUSE', 'Places'],
  ['AQUARIUM', 'Places'],
  ['DESERT ISLAND', 'Places'],
  ['PLAYGROUND', 'Places'],
  ['SKI LODGE', 'Places'],
  ['TOY STORE', 'Places'],
  ['HIDE AND SEEK', 'Fun'],
  ['SCAVENGER HUNT', 'Fun'],
  ['MUSICAL CHAIRS', 'Fun'],
  ['JIGSAW PUZZLE', 'Fun'],
  ['WATER BALLOON', 'Fun'],
  ['BUBBLE WRAP', 'Fun'],
  ['TRAMPOLINE', 'Fun'],
  ['MAGIC TRICK', 'Fun'],
  ['PINATA', 'Fun'],
  ['PAPER AIRPLANE', 'Fun'],
  ['TREASURE HUNT', 'Fun'],
  ['ROCK PAPER SCISSORS', 'Fun'],
  ['TIC TAC TOE', 'Fun'],
  ['FACE PAINTING', 'Fun'],
  ['CARD TRICK', 'Fun'],
  ['SLAM DUNK', 'Sports'],
  ['HOLE IN ONE', 'Sports'],
  ['FIGURE SKATING', 'Sports'],
  ['GOLD MEDAL', 'Sports'],
  ['SKATEBOARD', 'Sports'],
  ['TABLE TENNIS', 'Sports'],
  ['GRAND SLAM', 'Sports'],
  ['VOLLEYBALL', 'Sports'],
  ['GYMNASTICS', 'Sports'],
  ['BOWLING BALL', 'Sports'],
  ['HALFTIME SHOW', 'Sports'],
  ['SNOWBOARD', 'Sports'],
  ['PIANO KEYS', 'Music'],
  ['DRUM SOLO', 'Music'],
  ['JUKEBOX', 'Music'],
  ['SAXOPHONE', 'Music'],
  ['ELECTRIC GUITAR', 'Music'],
  ['SCHOOL BAND', 'Music'],
  ['MICROPHONE', 'Music'],
  ['TAMBOURINE', 'Music'],
  ['SING ALONG', 'Music'],
  ['FAIRY GODMOTHER', 'Fantasy'],
  ['FLYING CARPET', 'Fantasy'],
  ['CRYSTAL BALL', 'Fantasy'],
  ['SEA MONSTER', 'Fantasy'],
  ['PHOENIX', 'Fantasy'],
  ['INVISIBILITY CLOAK', 'Fantasy'],
  ['GENIE IN A BOTTLE', 'Fantasy'],
  ['WIZARD', 'Fantasy'],
  ['HOT AIR BALLOON', 'Adventure'],
  ['BURIED TREASURE', 'Adventure'],
  ['SAILBOAT', 'Adventure'],
  ['SUBMARINE', 'Adventure'],
  ['COMPASS', 'Adventure'],
  ['JUNGLE SAFARI', 'Adventure'],
  ['MESSAGE IN A BOTTLE', 'Adventure'],
  ['ROPE BRIDGE', 'Adventure'],
  ['SUITCASE', 'Travel'],
  ['PASSPORT', 'Travel'],
  ['BOARDING PASS', 'Travel'],
  ['WINDOW SEAT', 'Travel'],
  ['CRUISE SHIP', 'Travel'],
  ['POSTCARD', 'Travel'],
  ['TOUR GUIDE', 'Travel'],
  ['SANDCASTLE', 'Summer'],
  ['ICE CREAM TRUCK', 'Summer'],
  ['LEMONADE STAND', 'Summer'],
  ['BEACH TOWEL', 'Summer'],
  ['FLIP FLOPS', 'Summer'],
  ['WATER SLIDE', 'Summer'],
  ['POPSICLE', 'Summer'],
  ['FIREWORKS', 'Summer'],
  ['PICNIC BASKET', 'Summer'],
  ['WITCHES BREW', 'Halloween'],
  ['TRICK OR TREAT', 'Halloween'],
  ['BLACK CAT', 'Halloween'],
  ['CARVED PUMPKIN', 'Halloween'],
  ['VAMPIRE BAT', 'Halloween'],
  ['RAINCOAT', 'Clothes'],
  ['BOW TIE', 'Clothes'],
  ['BASEBALL CAP', 'Clothes'],
  ['FUZZY SLIPPERS', 'Clothes'],
  ['MITTENS', 'Clothes'],
  ['COWBOY BOOTS', 'Clothes'],
  ['POLKA DOTS', 'Clothes'],
  ['FIREFIGHTER', 'Jobs'],
  ['PASTRY CHEF', 'Jobs'],
  ['SCIENTIST', 'Jobs'],
  ['MAGICIAN', 'Jobs'],
  ['LIFEGUARD', 'Jobs'],
  ['DETECTIVE', 'Jobs'],
  ['ZOOKEEPER', 'Jobs'],
  ['ASTRONOMER', 'Jobs'],
  ['PIECE OF CAKE', 'Sayings'],
  ['BREAK A LEG', 'Sayings'],
  ['UNDER THE WEATHER', 'Sayings'],
  ['SPILL THE BEANS', 'Sayings'],
  ['HOLD YOUR HORSES', 'Sayings'],
  ['ONCE IN A BLUE MOON', 'Sayings'],
  ['COUCH POTATO', 'Sayings'],
  ['SECOND WIND', 'Sayings'],
  ['CAT NAP', 'Sayings'],
  ['EASY AS PIE', 'Sayings'],
  ['BUSY AS A BEE', 'Sayings'],
  ['CATNIP', 'Cats'],
  ['SCRATCHING POST', 'Cats'],
  ['CARDBOARD BOX', 'Cats'],
  ['CURIOSITY', 'Cats'],
  ['BALL OF YARN', 'Cats'],
  ['NINE LIVES', 'Cats'],
  ['TUNA FISH', 'Cats'],
];
/* secret-word sheets: Return submits (the Send button is the form's default button), and the sheet
   follows the on-screen keyboard so Send is never hidden behind it */
document.addEventListener('submit', event => {
  if (event.target.closest && event.target.closest('.wgform')) event.preventDefault();
});
if (window.visualViewport) {
  visualViewport.addEventListener('resize', fitModal);
  visualViewport.addEventListener('scroll', fitModal);
}
document.addEventListener('focusin', event => {
  if (event.target.closest && event.target.closest('.wgform')) setTimeout(fitModal, 60);
});
/* one step to set a word: the sheet opens with the field focused (inside the tap, so iOS shows its keyboard) */
document.addEventListener('click', event => {
  const target =
    event.target.closest && event.target.closest('[data-act="new"][data-k="hang"],[data-act="hang-again"]');
  if (!target || !me) return;
  const g = cur();
  if (
    target.dataset.act === 'hang-again' &&
    g &&
    (rematchGameOf(g) ||
      (g.rematchId && games.some(game => game.id === g.rematchId && game.status !== 'done' && !game.archived)))
  )
    return;
  if (target.dataset.act === 'new') ui.rematchFrom = null;
  else if (g) ui.wgFrom = g.id;
  openModal('new-hang');
  const hangWord = document.getElementById('hang-word');
  if (hangWord) {
    hangWord.focus({ preventScroll: true });
  }
});
/* first-time hint capsule: shown once per phone, never again */
let hangmanHintState = null;
const hintIsOn = () => {
  if (hangmanHintState == null) {
    hangmanHintState = Saved.get('gn-hint-hang') !== '1';
  }
  return hangmanHintState;
};
const hintSeen = () => {
  if (hangmanHintState === false) return;
  hangmanHintState = false;
  Saved.set('gn-hint-hang', '1');
};
const HANGMAN_INPUT =
  'autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send"';
const HANG_MAX = 40;
const hangClean = raw =>
  String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z '\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
function hangCheck(raw) {
  const w = hangClean(raw),
    long = w.split(' ').find(x => x.replace(/[^A-Z]/g, '').length > 14);
  if (!w) return { w, msg: '', ok: false };
  if (w.length > HANG_MAX)
    return {
      w,
      msg: `Too long by ${w.length - HANG_MAX}. Shorten it to ${HANG_MAX} characters.`,
      ok: false,
      bad: true,
    };
  if (long) return { w, msg: `“${long}” is too long. Keep each word to 14 letters.`, ok: false, bad: true };
  if (w.replace(/[^A-Z]/g, '').length < 2) return { w, msg: 'At least 2 letters.', ok: false };
  return { w, msg: '', ok: true };
}
function hangPrevious(raw) {
  const c = hangCheck(raw);
  return `<span class="hgcount${c.bad ? ' bad' : ''}">${c.w.length}/${HANG_MAX}</span><span class="hgprev">${c.w ? `${window.BotGames && BotGames.pend && BotGames.pend.k === 'hang' ? 'The computer' : nameHtml(other(me || 'p1'))} will guess: <b>${esc(c.w)}</b>` : 'Letters, spaces, hyphens and apostrophes.'}</span>${c.msg ? `<span class="hgwarn${c.bad ? ' bad' : ''}">${esc(c.msg)}</span>` : ''}`;
}
document.addEventListener('input', event => {
  if (event.target.id === 'hang-word') {
    const hangMeta = document.getElementById('hang-meta');
    if (hangMeta) hangMeta.innerHTML = hangPrevious(event.target.value);
  }
});
const hangMiss = game => [...(game.guesses || '')].filter(guess => !game.word.includes(guess));
const hangSolved = game => [...new Set(game.word.replace(/[^A-Z]/g, ''))].every(L => (game.guesses || '').includes(L));
/* chalkboard scene: gallows + figure drawn in chalk; the newest part draws itself in (400ms) */
/*
 * Hangman: the real drawing. Chalk gallows and a stick figure, one part for each wrong guess: head,
 * body, arms, legs. m wrong guesses, prev how many were drawn before, state '' | 'lost' | 'won',
 * tight = a shorter picture for small spaces
 */
function drawGallows(m, prev, state, cls) {
  prev = prev == null ? m : prev;
  const lost = state === 'lost',
    won = state === 'won',
    W = '#FFFFFF',
    T = '#F1D3A2';
  const ln = (d, c, w) =>
    `<path pathLength="1" d="${d}" stroke="${c}" stroke-width="${w}"/><path class="hgd-g" d="${d}" stroke="${c}" stroke-width="${w * 0.55}" stroke-dasharray="19 3 31 2 11 4" transform="translate(${w * 0.42} ${w * -0.36})" opacity=".55"/>`;
  const part = (i, s) =>
    won || m > i
      ? `<g class="hgd-p${!won && i >= prev ? ' new' : ''}" style="--d:${((i - prev) * 0.12).toFixed(2)}s">${s}</g>`
      : '';
  const eye = lost
    ? ln('M149 72l8 8M157 72l-8 8M165 72l8 8M173 72l-8 8', W, 3)
    : `<circle cx="153" cy="77" r="3" fill="${W}"/><circle cx="169" cy="77" r="3" fill="${W}"/>`;
  const mouth = won || m < 3 ? 'M152 87q9 8 18 0' : m < 5 && !lost ? 'M153 90h16' : 'M152 93q9 -9 18 0';
  const arms = won ? ['M161 118L133 92', 'M161 118L189 92'] : ['M161 118L135 146', 'M161 118L187 146'],
    legs = won ? ['M161 162L141 208h-9', 'M161 162L181 208h9'] : ['M161 162L141 206h-9', 'M161 162L181 206h9'];
  return `<svg class="${cls || ''} hgd${lost ? ' lost' : ''}${won ? ' won' : ''}" viewBox="0 0 240 256" role="img" aria-label="Hangman drawing, ${m} of 6 wrong guesses"><g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g>${ln('M16 244q50 -4 104 0t104 -1', T, 5)}${ln('M54 242V20', T, 8)}${ln('M36 20H178', T, 8)}${ln('M54 66L98 22', T, 6)}${ln('M34 243L54 214L74 243', T, 5)}</g>
    <g class="hgd-r">${won ? ln('M161 22V44', '#FFB3D3', 4) + ln('M161 44a9 11 0 1 0 .1 0', '#FFB3D3', 4) : ln('M161 22V56', '#FFB3D3', 4)}
      <g class="hgd-f"${won ? ' transform="translate(0 32)"' : ''}>
      ${part(0, ln('M161 56a24 24 0 1 0 .1 0', W, 6) + eye + ln(mouth, W, 3.5))}
      ${part(1, ln('M161 105V162', W, 6))}
      ${part(2, ln(arms[0], W, 6))}${part(3, ln(arms[1], W, 6))}
      ${part(4, ln(legs[0], W, 6))}${part(5, ln(legs[1], W, 6))}</g></g></g></svg>`;
}
const HANGMAN_STYLE = `
  .hgd {
    overflow: visible;
  }
  .hgd-r {
    transform-box: view-box;
    transform-origin: 161px 22px;
  }
  .hgd-f {
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }
  @media (prefers-reduced-motion: no-preference) {
    .hgd-p.new path:not(.hgd-g) {
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      animation: hgdln 0.45s ease-out var(--d, 0s) forwards;
    }
    .hgd-p.new .hgd-g {
      animation: hgdin 0.15s linear calc(var(--d, 0s) + 0.4s) backwards;
    }
    .hgd.lost .hgd-r {
      animation: hgdsw 2.2s ease-in-out infinite;
    }
    .hgd.won .hgd-r > .hgd-f {
      animation: hgdj 0.5s ease-in-out 5 alternate;
    }
  }
  @keyframes hgdln {
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes hgdin {
    from {
      opacity: 0;
    }
  }
  @keyframes hgdsw {
    0%,
    100% {
      transform: rotate(-3.5deg);
    }
    50% {
      transform: rotate(3.5deg);
    }
  }
  @keyframes hgdj {
    from {
      transform: translateY(32px);
    }
    to {
      transform: translateY(16px);
    }
  }
`;
const hangSvg = (m, prev, state) => drawGallows(m, prev, state, 'hang-svg hgscene');
{
  const style = document.createElement('style');
  style.textContent =
    HANGMAN_STYLE +
    `
      html {
        --slate:
          radial-gradient(66% 7% at 30% 20%, rgba(255, 255, 255, 0.1), transparent 72%),
          radial-gradient(54% 6% at 72% 37%, rgba(255, 255, 255, 0.08), transparent 72%),
          radial-gradient(60% 7% at 26% 56%, rgba(255, 255, 255, 0.07), transparent 72%),
          repeating-linear-gradient(98deg, rgba(255, 255, 255, 0.014) 0 3px, transparent 3px 9px, rgba(0, 20, 12, 0.03) 9px 13px),
          radial-gradient(ellipse 90% 62% at 44% 36%, #3d7665, #2f5f50 60%, #244a3c);
      }
      html:not(#z1):not(#z2) .wgw.hang {
        background: var(--slate) !important;
      }
      /* a tablet: the board reaches both sides */
      @media (min-width: 620px) and (min-height: 501px) {
        html:not(#z1):not(#z2).ingame.hv-wgwhang body {
          background: var(--slate) fixed !important;
        }
        html:not(#z1):not(#z2).ingame.hv-wgwhang .wgw.hang {
          background: none !important;
        }
      }
      html:not(#z1):not(#z2) .hgslate {
        background: none !important;
      }
      html:not(#z1):not(#z2) .hgboard::before,
      html:not(#z1):not(#z2) .hgboard::after {
        display: none !important;
      }
      html:not(#z1):not(#z2) .hgmiss {
        color: #fff;
        bottom: 12px;
      }
      html:not(#z1):not(#z2) .hgmiss s {
        color: #ffb3d3;
      }
      html:not(#z1):not(#z2) .hgmiss s::after {
        background: #ffb3d3;
      }
      html:not(#z1):not(#z2) .hgmeter i:not(.on) {
        background: rgba(0, 0, 0, 0.28);
      }
      html:not(#z1):not(#z2) .wgw .hgslots .slot:not(.sym) {
        box-shadow: 0 3px 0 rgba(0, 0, 0, 0.28);
      }
      .hgscene.hgd {
        animation: none;
      }
      html:not(#z1):not(#z2) .hgmiss {
        display: none;
      }
      @media (min-height: 700px) {
        .hgslate:has(.hghint) .hgd {
          margin-top: 34px;
        }
      }
      @media (max-height: 699px) {
        .hgslate:has(.hghint) .hgd {
          margin-top: 16px;
        }
      }
      html:not(#z1):not(#z2) .wgw.hang .key.miss {
        color: rgba(255, 255, 255, 0.72) !important;
        text-decoration: line-through;
        text-decoration-thickness: 2px;
      }
      html:not(#z1):not(#z2) .wgw.hang .key.hit {
        color: #fff !important;
      }
    `;
  document.head.appendChild(style);
}
const scoreFace = (opponent, sub) =>
  `<div class="wgav ${opponent}${opponent === me ? ' me' : ''}"><span class="ring"><i>${ava(opponent)}</i></span><em>${opponent === me ? 'You' : nameHtml(opponent)}</em>${sub ? `<small>${sub}</small>` : ''}</div>`;
/* fit by measurement: the scene takes the real height under the header; the keyboard keeps keys >= 40px tall
   and the chalkboard gets whatever is left (min 64px); long phrases shrink their tiles last */
function hangFit(...args) {
  return throughSteps(hangFit, plainHangFit, args);
}
function plainHangFit() {
  const element = document.querySelector('.wgw.hang');
  if (!element) return;
  const viewport = window.visualViewport,
    vh = viewport ? viewport.height : innerHeight,
    top = element.getBoundingClientRect().top,
    pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  element.style.height = Math.max(240, Math.floor(vh - top - pb)) + 'px';
  const sl = element.querySelector('.hgslots'),
    bd = element.querySelector('.hgboard'),
    box = element.querySelector('.kb');
  element.style.removeProperty('--kh');
  if (sl) sl.style.removeProperty('--fs');
  if (bd) bd.style.minHeight = '';
  const over = () => element.scrollHeight - element.clientHeight;
  if (over() <= 0) return;
  if (bd) bd.style.minHeight = '64px';
  if (over() <= 0) return;
  if (box) {
    let kh = 52;
    while (over() > 0 && kh > 40) {
      kh -= 2;
      element.style.setProperty('--kh', kh + 'px');
    }
  }
  if (over() <= 0 || !sl) return;
  let s = Math.min(34, Math.floor(sl.querySelector('.slot')?.getBoundingClientRect().width || 30));
  while (over() > 0 && s > 15) {
    s -= 2;
    sl.style.setProperty('--fs', s + 'px');
  }
}
/* in-scene reaction line: the turn capsule says what the last guess did for a second, then goes back */
function laviSays(txt, cls) {
  const element = document.querySelector('.wgw.hang .wgmid .wgcap');
  if (!element) return;
  const old = element.className,
    html = element.innerHTML;
  element.className = 'wgcap say ' + (cls || '');
  element.textContent = txt;
  clearTimeout(ui.g.sayTimer);
  ui.g.sayTimer = setTimeout(() => {
    const element = document.querySelector('.wgw.hang .wgmid .wgcap');
    if (element && element.classList.contains('say')) {
      element.className = old;
      element.innerHTML = html;
    }
  }, 1100);
}
G.hang = {
  title: 'Hangman',
  blurb: 'Pick a word for them. Six wrong guesses and you win.',
  modal() {
    const hang = ui.opt.hang;
    const solo =
      window.BotGames && BotGames.pend && BotGames.pend.k === 'hang'
        ? `<button type="button" class="wsmode on hgsolo" data-act="hang-solo"><b>Guess the computer’s word</b><span>The computer hides a random word or phrase. You guess it.</span></button><p class="sub" style="margin:0">Or pick a word for the computer to guess:</p>`
        : practice
          ? `<button type="button" class="wsmode on hgsolo" data-act="hang-solo"><b>Guess a mystery phrase</b><span>The phone hides a random phrase for you.</span></button><p class="sub" style="margin:0">Or pick one for the other side:</p>`
          : '';
    return `<h2>New Hangman</h2>${solo}<form class="wgform hgform" autocomplete="off">
    <label class="f"><span>Word or phrase for ${nameHtml(other(me || 'p1'))}</span><input type="text" id="hang-word" data-opt="hang.word" maxlength="60" ${HANGMAN_INPUT} value="${esc(hang.word)}" placeholder="pumpkin spice"></label>
    <div class="hgmeta" id="hang-meta" aria-live="polite">${hangPrevious(hang.word)}</div>
    <label class="f"><span>Hint (optional)</span><input type="text" id="hang-hint" data-opt="hang.hint" maxlength="30" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" value="${esc(hang.hint)}" placeholder="Fall"></label>
    <button type="button" class="link" data-act="hang-rand" style="align-self:flex-start">Give me a random one</button><div class="row wsstart"><button class="btn" data-act="hang-start">${window.BotGames && BotGames.pend && BotGames.pend.k === 'hang' ? 'Start game' : 'Send to ' + nameHtml(other(me || 'p1'))}</button><button type="button" class="btn ghost" data-act="close">Cancel</button></div></form>`;
  },
  async start() {
    const hang = ui.opt.hang;
    const c = hangCheck(hang.word);
    if (!c.ok) {
      toast(c.msg || 'Type a word with at least 2 letters.');
      const hangWord = document.getElementById('hang-word');
      if (hangWord) {
        hangWord.classList.remove('shake');
        void hangWord.offsetWidth;
        hangWord.classList.add('shake');
      }
      return;
    }
    const chm = 0;
    ui.opt.hang = { word: '', hint: '' };
    await create(base('hang', { setter: me, word: c.w, hint: hang.hint.trim().slice(0, 30), guesses: '', chm }));
    await linkRematch();
  },
  myMove: game => game.status === 'active' && game.setter !== me,
  sub: game => `${nameOf(game.setter)} picked a word · ${hangMiss(game).length}/6 misses`,
  view(game) {
    const miss = hangMiss(game),
      guesser = other(game.setter),
      done = game.status === 'done',
      iAmSetter = game.setter === me,
      opponent = other(me);
    const state = done ? (game.winner === guesser ? 'won' : 'lost') : '';
    let cap;
    if (done) {
      const winner = game.winner;
      cap = `<span class="wgcap res ${winner === me ? 'win' : 'lose'}">${winner === me ? 'You won!' : nameHtml(winner) + ' won!'}</span>`;
    } else
      cap = iAmSetter
        ? `<span class="wgcap">${(game.guesses || '').length ? nameHtml(guesser) + ' is guessing...' : 'Waiting for ' + nameHtml(guesser) + '...'}</span>`
        : `<span class="wgcap go">Your turn</span>`;
    const hud = `<div class="wghud">${scoreFace(me, me === game.setter ? '<u>WORD</u>' : '')}<div class="wgmid">${cap}<span class="hgmeter" aria-label="Misses ${miss.length} of 6">${Array.from({ length: 6 }, (_, i) => `<i class="${i < miss.length ? 'on' : ''}"></i>`).join('')}</span></div>${scoreFace(opponent, opponent === game.setter ? '<u>WORD</u>' : '')}</div>`;
    const missesBefore = ui.g.hm;
    ui.g.hm = miss.length;
    const longestWord = Math.max(...game.word.split(' ').map(w => w.length));
    let revealIndex = 0;
    const slots = game.word
      .split(' ')
      .map(
        w =>
          `<span class="w">${[...w]
            .map(L => {
              if (!/[A-Z]/.test(L)) return `<span class="slot sym">${esc(L)}</span>`;
              const shown = (game.guesses || '').includes(L);
              return `<span class="slot${shown ? ' on' : ''}${!shown && (iAmSetter || done) ? ' peek' : ''}${!shown && done ? ' rv' : ''}"${!shown && done ? ` style="--i:${revealIndex++}"` : ''}>${shown || iAmSetter || done ? L : ''}</span>`;
            })
            .join('')}</span>`,
      )
      .join('');
    const hint =
      !iAmSetter && !done && hintIsOn()
        ? `<span class="hghelp">Tap a letter. Six misses and ${nameHtml(game.setter)} wins.</span>`
        : '';
    const board = `<div class="hgboard"><div class="hgslate">${hangSvg(miss.length, missesBefore, state)}
      ${game.hint ? `<span class="hghint">Hint: <b>${esc(game.hint)}</b></span>` : ''}${hint}
      <span class="hgmiss"><small>MISSES ${miss.length}/6</small>${miss.map(L => `<s>${L}</s>`).join('') || '&nbsp;'}</span></div>
      <i class="hgtray" aria-hidden="true"><b class="ch1"></b><b class="ch2"></b><b class="er"></b></i></div>`;
    const kb = keyboardHtml('hang-key', L => {
      const used = (game.guesses || '').includes(L);
      return { cls: used ? (game.word.includes(L) ? 'hit' : 'miss') : '', off: used || done || iAmSetter };
    });
    /* setter opening the game later: what the guesser tried since this phone last looked, in one line */
    let since = '';
    if (iAmSetter && !done && !game.solo) {
      let sn = +(Saved.get('gn2-hang-seen-' + game.id) || 0);
      const nw = [...(game.guesses || '')].slice(sn);
      if (nw.length && sn < (game.guesses || '').length)
        since = `<p class="hgnote hgsince">${nameHtml(guesser)} guessed ${nw.map(L => `<b class="${game.word.includes(L) ? 'y' : 'n'}">${L}</b>`).join(' ')}</p>`;
    }
    const again = game.solo
      ? `<button class="btn" data-act="hang-solo">New mystery phrase</button>`
      : rematchButton(
          game,
          `<button class="btn" data-act="hang-again">${iAmSetter ? 'Pick another word' : 'Your turn to pick a word'}</button>`,
        );
    /* setter: the guesser's keyboard, read-only and live (green = in the word, dark = miss, yellow ring = newest guess) */
    const lastLetter = (game.guesses || '').slice(-1);
    const watchKeyboard =
      iAmSetter && !done
        ? keyboardHtml('hang-watch', L => {
            const used = (game.guesses || '').includes(L);
            return {
              cls: (used ? (game.word.includes(L) ? 'hit' : 'miss') : '') + (L === lastLetter ? ' last' : ''),
              off: true,
            };
          }).replace('<div class="kb">', '<div class="kb ro" aria-label="Letters guessed so far">')
        : '';
    const foot = done
      ? `<div class="row wgrow">${again}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
      : iAmSetter
        ? (since ||
            `<p class="hgnote">${(game.guesses || '').length ? `${nameHtml(guesser)}’s guesses show here as they tap.` : `${nameHtml(guesser)} guesses on their phone. You’ll see each letter here.`}</p>`) +
          watchKeyboard
        : kb;
    return `${head('Hangman')}<div class="wgw hang${iAmSetter && !done ? ' setter' : ''}">${hud}${board}<div class="slots hgslots" style="--L:${longestWord}">${slots}</div>${foot}</div>`;
  },
  after(game) {
    hangFit();
    showRematchToast(game);
    if (game.setter === me) {
      const count = (game.guesses || '').length;
      clearTimeout(ui.g.seenTimer);
      ui.g.seenTimer = setTimeout(() => {
        Saved.set('gn2-hang-seen-' + game.id, String(count));
      }, 1500);
    }
    const guesses = game.guesses || '',
      k = game.id;
    if (ui.g.shownWord === k && guesses.length > ui.g.shownGuesses) {
      const guess = guesses[guesses.length - 1];
      hintSeen();
      if (game.word.includes(guess)) {
        const count = [...game.word].filter(x => x === guess).length;
        let j = 0;
        document.querySelectorAll('.hgslots .slot.on').forEach(element => {
          if (element.textContent === guess) {
            element.style.setProperty('--j', j++);
            element.classList.add('fresh');
          }
        });
        if (!(game.status === 'done')) laviSays(count > 1 ? `${count} × ${guess}!` : `${guess} · NICE`, 'hit');
      } else if (game.status !== 'done') laviSays(`${guess} · MISS`, 'bad');
    }
    ui.g.shownWord = k;
    ui.g.shownGuesses = guesses.length;
  },
  async act(action, element, game) {
    if (action === 'hang-start') return this.start();
    if (action === 'hang-rand') {
      const [w, h] = HANG_BANK[randomInt(HANG_BANK.length)];
      ui.opt.hang = { word: w, hint: h, chm: ui.opt.hang.chm };
      renderModal();
      return;
    }
    if (action === 'hang-style') {
      ui.opt.hang.chm = +element.dataset.v;
      renderModal();
      return;
    }
    if (action === 'hang-again') {
      if (game) {
        const r = rematchGameOf(game);
        if (r) {
          go(r.id);
          return;
        }
        ui.wgFrom = game.id;
      }
      if (ui.modal !== 'new-hang') openModal('new-hang');
      return;
    }
    if (action === 'hang-solo') {
      const [w, h] = HANG_BANK[randomInt(HANG_BANK.length)];
      const vb = !!(window.BotGames && BotGames.pend && BotGames.pend.k === 'hang');
      await create(
        base(
          'hang',
          vb
            ? { setter: other(me), word: w, hint: h, guesses: '' }
            : { setter: other(me), word: w, hint: h, guesses: '', solo: true },
        ),
      );
      return;
    }
    if (action === 'hang-key' && game && game.status === 'active' && game.setter !== me) {
      const L = element.dataset.l;
      if ((game.guesses || '').includes(L)) return;
      const ng = { ...game, guesses: (game.guesses || '') + L };
      const patch = { guesses: ng.guesses };
      if (hangSolved(ng)) {
        patch.status = 'done';
        patch.winner = me;
      } else if (hangMiss(ng).length >= 6) {
        patch.status = 'done';
        patch.winner = game.setter;
      }
      await upd(game, patch);
    }
  },
};
