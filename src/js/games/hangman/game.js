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
document.addEventListener('submit', e => {
  if (e.target.closest && e.target.closest('.wgform')) e.preventDefault();
});
if (window.visualViewport) {
  visualViewport.addEventListener('resize', wgFitModal);
  visualViewport.addEventListener('scroll', wgFitModal);
}
document.addEventListener('focusin', e => {
  if (e.target.closest && e.target.closest('.wgform')) setTimeout(wgFitModal, 60);
});
/* one step to set a word: the sheet opens with the field focused (inside the tap, so iOS shows its keyboard) */
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-act="new"][data-k="hang"],[data-act="hang-again"]');
  if (!t || !me) return;
  const g = cur();
  if (
    t.dataset.act === 'hang-again' &&
    g &&
    (wgRematchOf(g) || (g.rematchId && games.some(x => x.id === g.rematchId && x.status !== 'done' && !x.archived)))
  )
    return;
  if (t.dataset.act === 'new') ui.rematchFrom = null;
  else if (g) ui.wgFrom = g.id;
  openModal('new-hang');
  const el = document.getElementById('hang-word');
  if (el) {
    el.focus({ preventScroll: true });
  }
});
/* first-time hint capsule: shown once per phone, never again */
let HGHINT = null;
const hintIsOn = () => {
  if (HGHINT == null) {
    HGHINT = Saved.get('gn-hint-hang') !== '1';
  }
  return HGHINT;
};
const hintSeen = () => {
  if (HGHINT === false) return;
  HGHINT = false;
  Saved.set('gn-hint-hang', '1');
};
const HG_IN = 'autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send"';
const HANG_MAX = 40;
const hangClean = s =>
  String(s || '')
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
function hangPrev(raw) {
  const c = hangCheck(raw);
  return `<span class="hgcount${c.bad ? ' bad' : ''}">${c.w.length}/${HANG_MAX}</span><span class="hgprev">${c.w ? `${window.BotGames && BotGames.pend && BotGames.pend.k === 'hang' ? 'The computer' : nm(other(me || 'p1'))} will guess: <b>${esc(c.w)}</b>` : 'Letters, spaces, hyphens and apostrophes.'}</span>${c.msg ? `<span class="hgwarn${c.bad ? ' bad' : ''}">${esc(c.msg)}</span>` : ''}`;
}
document.addEventListener('input', e => {
  if (e.target.id === 'hang-word') {
    const el = document.getElementById('hang-meta');
    if (el) el.innerHTML = hangPrev(e.target.value);
  }
});
const hangMiss = g => [...(g.guesses || '')].filter(L => !g.word.includes(L));
const hangSolved = g => [...new Set(g.word.replace(/[^A-Z]/g, ''))].every(L => (g.guesses || '').includes(L));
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
const HGD_CSS = `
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
  const e = document.createElement('style');
  e.textContent =
    HGD_CSS +
    `
      html:not(#z1):not(#z2) .wgw.hang {
        background:
          radial-gradient(66% 7% at 30% 20%, rgba(255, 255, 255, 0.1), transparent 72%),
          radial-gradient(54% 6% at 72% 37%, rgba(255, 255, 255, 0.08), transparent 72%),
          radial-gradient(60% 7% at 26% 56%, rgba(255, 255, 255, 0.07), transparent 72%),
          repeating-linear-gradient(98deg, rgba(255, 255, 255, 0.014) 0 3px, transparent 3px 9px, rgba(0, 20, 12, 0.03) 9px 13px),
          radial-gradient(ellipse 90% 62% at 44% 36%, #3d7665, #2f5f50 60%, #244a3c) !important;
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
      html:not(#z1):not(#z2) .wgw.hang .key.miss {
        color: rgba(255, 255, 255, 0.72) !important;
        text-decoration: line-through;
        text-decoration-thickness: 2px;
      }
      html:not(#z1):not(#z2) .wgw.hang .key.hit {
        color: #fff !important;
      }
    `;
  document.head.appendChild(e);
}
const scoreFace = (p, sub) =>
  `<div class="wgav ${p}${p === me ? ' me' : ''}"><span class="ring"><i>${ava(p)}</i></span><em>${p === me ? 'You' : nm(p)}</em>${sub ? `<small>${sub}</small>` : ''}</div>`;
/* fit by measurement: the scene takes the real height under the header; the keyboard keeps keys >= 40px tall
   and the chalkboard gets whatever is left (min 64px); long phrases shrink their tiles last */
function hangFit(...args) {
  return throughSteps(hangFit, plainHangFit, args);
}
function plainHangFit() {
  const w = document.querySelector('.wgw.hang');
  if (!w) return;
  const vv = window.visualViewport,
    vh = vv ? vv.height : innerHeight,
    top = w.getBoundingClientRect().top,
    pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  w.style.height = Math.max(240, Math.floor(vh - top - pb)) + 'px';
  const sl = w.querySelector('.hgslots'),
    bd = w.querySelector('.hgboard'),
    kb = w.querySelector('.kb');
  w.style.removeProperty('--kh');
  if (sl) sl.style.removeProperty('--fs');
  if (bd) bd.style.minHeight = '';
  const over = () => w.scrollHeight - w.clientHeight;
  if (over() <= 0) return;
  if (bd) bd.style.minHeight = '64px';
  if (over() <= 0) return;
  if (kb) {
    let kh = 52;
    while (over() > 0 && kh > 40) {
      kh -= 2;
      w.style.setProperty('--kh', kh + 'px');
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
  const c = document.querySelector('.wgw.hang .wgmid .wgcap');
  if (!c) return;
  const old = c.className,
    oh = c.innerHTML;
  c.className = 'wgcap say ' + (cls || '');
  c.textContent = txt;
  clearTimeout(ui.g.sayTimer);
  ui.g.sayTimer = setTimeout(() => {
    const c2 = document.querySelector('.wgw.hang .wgmid .wgcap');
    if (c2 && c2.classList.contains('say')) {
      c2.className = old;
      c2.innerHTML = oh;
    }
  }, 1100);
}
G.hang = {
  title: 'Hangman',
  blurb: 'Pick a word for them. Six wrong guesses and you win.',
  modal() {
    const o = ui.opt.hang;
    const solo =
      window.BotGames && BotGames.pend && BotGames.pend.k === 'hang'
        ? `<button type="button" class="wsmode on hgsolo" data-act="hang-solo"><b>Guess the computer’s word</b><span>The computer hides a random word or phrase. You guess it.</span></button><p class="sub" style="margin:0">Or pick a word for the computer to guess:</p>`
        : practice
          ? `<button type="button" class="wsmode on hgsolo" data-act="hang-solo"><b>Guess a mystery phrase</b><span>The phone hides a random phrase for you.</span></button><p class="sub" style="margin:0">Or pick one for the other side:</p>`
          : '';
    return `<h2>New Hangman</h2>${solo}<form class="wgform hgform" autocomplete="off">
    <label class="f"><span>Word or phrase for ${nm(other(me || 'p1'))}</span><input type="text" id="hang-word" data-opt="hang.word" maxlength="60" ${HG_IN} value="${esc(o.word)}" placeholder="pumpkin spice"></label>
    <div class="hgmeta" id="hang-meta" aria-live="polite">${hangPrev(o.word)}</div>
    <label class="f"><span>Hint (optional)</span><input type="text" id="hang-hint" data-opt="hang.hint" maxlength="30" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" value="${esc(o.hint)}" placeholder="Fall"></label>
    <button type="button" class="link" data-act="hang-rand" style="align-self:flex-start">Give me a random one</button><div class="row wsstart"><button class="btn" data-act="hang-start">${window.BotGames && BotGames.pend && BotGames.pend.k === 'hang' ? 'Start game' : 'Send to ' + nm(other(me || 'p1'))}</button><button type="button" class="btn ghost" data-act="close">Cancel</button></div></form>`;
  },
  async start() {
    const o = ui.opt.hang;
    const c = hangCheck(o.word);
    if (!c.ok) {
      toast(c.msg || 'Type a word with at least 2 letters.');
      const el = document.getElementById('hang-word');
      if (el) {
        el.classList.remove('shake');
        void el.offsetWidth;
        el.classList.add('shake');
      }
      return;
    }
    const chm = 0;
    ui.opt.hang = { word: '', hint: '' };
    await create(base('hang', { setter: me, word: c.w, hint: o.hint.trim().slice(0, 30), guesses: '', chm }));
    await wgLinkFrom();
  },
  myMove: g => g.status === 'active' && g.setter !== me,
  sub: g => `${nameOf(g.setter)} picked a word · ${hangMiss(g).length}/6 misses`,
  view(g) {
    const miss = hangMiss(g),
      guesser = other(g.setter),
      done = g.status === 'done',
      iSet = g.setter === me,
      op = other(me);
    const state = done ? (g.winner === guesser ? 'won' : 'lost') : '';
    let cap;
    if (done) {
      const w = g.winner;
      cap = `<span class="wgcap res ${w === me ? 'win' : 'lose'}">${w === me ? 'You won!' : nm(w) + ' won!'}</span>`;
    } else
      cap = iSet
        ? `<span class="wgcap">${(g.guesses || '').length ? nm(guesser) + ' is guessing...' : 'Waiting for ' + nm(guesser) + '...'}</span>`
        : `<span class="wgcap go">Your turn</span>`;
    const hud = `<div class="wghud">${scoreFace(me, me === g.setter ? '<u>WORD</u>' : '')}<div class="wgmid">${cap}<span class="hgmeter" aria-label="Misses ${miss.length} of 6">${Array.from({ length: 6 }, (_, i) => `<i class="${i < miss.length ? 'on' : ''}"></i>`).join('')}</span></div>${scoreFace(op, op === g.setter ? '<u>WORD</u>' : '')}</div>`;
    const prevMiss = ui.g.hm;
    ui.g.hm = miss.length;
    const maxL = Math.max(...g.word.split(' ').map(w => w.length));
    let rvI = 0;
    const slots = g.word
      .split(' ')
      .map(
        w =>
          `<span class="w">${[...w]
            .map(L => {
              if (!/[A-Z]/.test(L)) return `<span class="slot sym">${esc(L)}</span>`;
              const shown = (g.guesses || '').includes(L);
              return `<span class="slot${shown ? ' on' : ''}${!shown && (iSet || done) ? ' peek' : ''}${!shown && done ? ' rv' : ''}"${!shown && done ? ` style="--i:${rvI++}"` : ''}>${shown || iSet || done ? L : ''}</span>`;
            })
            .join('')}</span>`,
      )
      .join('');
    const hint =
      !iSet && !done && hintIsOn()
        ? `<span class="hghelp">Tap a letter. Six misses and ${nm(g.setter)} wins.</span>`
        : '';
    const board = `<div class="hgboard"><div class="hgslate">${hangSvg(miss.length, prevMiss, state)}
      ${g.hint ? `<span class="hghint">Hint: <b>${esc(g.hint)}</b></span>` : ''}${hint}
      <span class="hgmiss"><small>MISSES ${miss.length}/6</small>${miss.map(L => `<s>${L}</s>`).join('') || '&nbsp;'}</span></div>
      <i class="hgtray" aria-hidden="true"><b class="ch1"></b><b class="ch2"></b><b class="er"></b></i></div>`;
    const kb = kbd('hang-key', L => {
      const used = (g.guesses || '').includes(L);
      return { cls: used ? (g.word.includes(L) ? 'hit' : 'miss') : '', off: used || done || iSet };
    });
    /* setter opening the game later: what the guesser tried since this phone last looked, in one line */
    let since = '';
    if (iSet && !done && !g.solo) {
      let sn = +(Saved.get('gn2-hang-seen-' + g.id) || 0);
      const nw = [...(g.guesses || '')].slice(sn);
      if (nw.length && sn < (g.guesses || '').length)
        since = `<p class="hgnote hgsince">${nm(guesser)} guessed ${nw.map(L => `<b class="${g.word.includes(L) ? 'y' : 'n'}">${L}</b>`).join(' ')}</p>`;
    }
    const again = g.solo
      ? `<button class="btn" data-act="hang-solo">New mystery phrase</button>`
      : wgAgain(
          g,
          `<button class="btn" data-act="hang-again">${iSet ? 'Pick another word' : 'Your turn to pick a word'}</button>`,
        );
    /* setter: the guesser's keyboard, read-only and live (green = in the word, dark = miss, yellow ring = newest guess) */
    const lastL = (g.guesses || '').slice(-1);
    const kbRO =
      iSet && !done
        ? kbd('hang-watch', L => {
            const used = (g.guesses || '').includes(L);
            return {
              cls: (used ? (g.word.includes(L) ? 'hit' : 'miss') : '') + (L === lastL ? ' last' : ''),
              off: true,
            };
          }).replace('<div class="kb">', '<div class="kb ro" aria-label="Letters guessed so far">')
        : '';
    const foot = done
      ? `<div class="row wgrow">${again}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
      : iSet
        ? (since ||
            `<p class="hgnote">${(g.guesses || '').length ? `${nm(guesser)}’s guesses show here as they tap.` : `${nm(guesser)} guesses on their phone. You’ll see each letter here.`}</p>`) +
          kbRO
        : kb;
    return `${head('Hangman')}<div class="wgw hang${iSet && !done ? ' setter' : ''}">${hud}${board}<div class="slots hgslots" style="--L:${maxL}">${slots}</div>${foot}</div>`;
  },
  after(g) {
    hangFit();
    wgRmToast(g);
    if (g.setter === me) {
      const n = (g.guesses || '').length;
      clearTimeout(ui.g.seenTimer);
      ui.g.seenTimer = setTimeout(() => {
        Saved.set('gn2-hang-seen-' + g.id, String(n));
      }, 1500);
    }
    const gs = g.guesses || '',
      k = g.id;
    if (ui.g.shownWord === k && gs.length > ui.g.shownGuesses) {
      const L = gs[gs.length - 1];
      hintSeen();
      if (g.word.includes(L)) {
        const c = [...g.word].filter(x => x === L).length;
        let j = 0;
        document.querySelectorAll('.hgslots .slot.on').forEach(el => {
          if (el.textContent === L) {
            el.style.setProperty('--j', j++);
            el.classList.add('fresh');
          }
        });
        if (!(g.status === 'done')) laviSays(c > 1 ? `${c} × ${L}!` : `${L} · NICE`, 'hit');
      } else if (g.status !== 'done') laviSays(`${L} · MISS`, 'bad');
    }
    ui.g.shownWord = k;
    ui.g.shownGuesses = gs.length;
  },
  async act(a, t, g) {
    if (a === 'hang-start') return this.start();
    if (a === 'hang-rand') {
      const [w, h] = HANG_BANK[rnd(HANG_BANK.length)];
      ui.opt.hang = { word: w, hint: h, chm: ui.opt.hang.chm };
      renderModal();
      return;
    }
    if (a === 'hang-style') {
      ui.opt.hang.chm = +t.dataset.v;
      renderModal();
      return;
    }
    if (a === 'hang-again') {
      if (g) {
        const r = wgRematchOf(g);
        if (r) {
          go(r.id);
          return;
        }
        ui.wgFrom = g.id;
      }
      if (ui.modal !== 'new-hang') openModal('new-hang');
      return;
    }
    if (a === 'hang-solo') {
      const [w, h] = HANG_BANK[rnd(HANG_BANK.length)];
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
    if (a === 'hang-key' && g && g.status === 'active' && g.setter !== me) {
      const L = t.dataset.l;
      if ((g.guesses || '').includes(L)) return;
      const ng = { ...g, guesses: (g.guesses || '') + L };
      const patch = { guesses: ng.guesses };
      if (hangSolved(ng)) {
        patch.status = 'done';
        patch.winner = me;
      } else if (hangMiss(ng).length >= 6) {
        patch.status = 'done';
        patch.winner = g.setter;
      }
      await upd(g, patch);
    }
  },
};
