/* Trophy Room + shop you try things on in. */
(function () {
  const A = {
    'i-admirer': 'gi/ec233d2a616c6c.webp?v=1',
    'i-almost': 'gi/927b3e69bba23b.webp?v=1',
    'i-c_face': 'gi/8ba26d7beb77b0.webp?v=1',
    'i-c_game': 'gi/a75cd0add3c2b1.webp?v=1',
    'i-c_hat': 'gi/650ffced8abb58.webp?v=1',
    'i-c_kart': 'gi/4248cd42796fb5.webp?v=1',
    'i-c_mine': 'gi/5125b34e307d27.webp?v=1',
    'i-c_more': 'gi/4630d028d9c4b5.webp?v=1',
    'i-c_shoe': 'gi/dac288a55eb4b4.webp?v=1',
    'i-c_top': 'gi/fdf007dcef2aee.webp?v=1',
    'i-c_win': 'gi/5480cc6582b8d0.webp?v=1',
    'i-c_word': 'gi/0f126681efe0db.webp?v=1',
    'i-c_you': 'gi/e92f73b9b113cb.webp?v=1',
    'i-century': 'gi/9381d1962b8ef5.webp?v=1',
    'i-champ25': 'gi/1974f404f86ffb.webp?v=1',
    'i-col10': 'gi/b6a775f50f966f.webp?v=1',
    'i-comeback': 'gi/7b0e4a7a84cbd8.webp?v=1',
    'i-comp': 'gi/32d477e93bd28d.webp?v=1',
    'i-day': 'gi/656a91b3ba4f0a.webp?v=1',
    'i-dedic': 'gi/2af2d085a95111.webp?v=1',
    'i-embar': 'gi/7f6ec8d13588c9.webp?v=1',
    'i-exp25': 'gi/e994fb7124bc24.webp?v=1',
    'i-gift': 'gi/6c4bef8b6703dc.webp?v=1',
    'i-gnight': 'gi/e3035e15c325ea.webp?v=1',
    'i-gnwin': 'gi/9eda5e5ccf1743.webp?v=1',
    'i-gnwin2': 'gi/bfb8a9fdebfdaa.webp?v=1',
    'i-heart': 'gi/86a0f9d27793f3.webp?v=1',
    'i-humble': 'gi/7974559e376327.webp?v=1',
    'i-kart1': 'gi/7f5c2f85cf414c.webp?v=1',
    'i-kart20': 'gi/15ac6511086416.webp?v=1',
    'i-kart5': 'gi/295fd922d8379c.webp?v=1',
    'i-legend': 'gi/31dc30cd7c9dd9.webp?v=1',
    'i-lock': 'gi/829c42f2a8f69c.webp?v=1',
    'i-loser5': 'gi/2464b8067d361d.webp?v=1',
    'i-onemore': 'gi/39c14f13e83f7f.webp?v=1',
    'i-partic': 'gi/be4095d8fc710d.webp?v=1',
    'i-party10': 'gi/a1f51358cc0166.webp?v=1',
    'i-q': 'gi/9038f1aeb9f108.webp?v=1',
    'i-record': 'gi/f74b7a27722083.webp?v=1',
    'i-reg50': 'gi/e762a32c196ef7.webp?v=1',
    'i-rival10': 'gi/0919049544b59e.webp?v=1',
    'i-roll3': 'gi/f31515c862dcf1.webp?v=1',
    'i-roll5': 'gi/441878e730eb6f.webp?v=1',
    'i-round': 'gi/ac03fb5f4fea9c.webp?v=1',
    'i-star100': 'gi/64ff87e8bf0c90.webp?v=1',
    'i-start10': 'gi/3798067b7cde32.webp?v=1',
    'i-steps': 'gi/864978375322c5.webp?v=1',
    'i-stop10': 'gi/6f0c615a90d28b.webp?v=1',
    'i-tro10': 'gi/6580e27baf88be.webp?v=1',
    'i-tro30': 'gi/2ca7baad5cb4d1.webp?v=1',
    'i-unlucky': 'gi/fdefe2a5a9e3c3.webp?v=1',
    'i-vet100': 'gi/6e5b97bce6fa0a.webp?v=1',
    'i-victory': 'gi/891e12cbe8b0a6.webp?v=1',
    'i-whole': 'gi/df3daedffa3a47.webp?v=1',
    't-b': 'gi/46a549f8460831.webp?v=1',
    't-d': 'gi/70b7d662fb3fd6.webp?v=1',
    't-g': 'gi/fe6c223cd4f2c2.webp?v=1',
    't-l10': 'gi/de556f4ed06d71.webp?v=1',
    't-l25': 'gi/ce961066a3ba77.webp?v=1',
    't-l50': 'gi/84424a29ed70f1.webp?v=1',
    't-night': 'gi/dc7e08f27ae6c1.webp?v=1',
    't-s': 'gi/bb531f68bdfdd6.webp?v=1',
  };
  /* the cups first, they are on the Stats page */
  window.addEventListener('load', () => window.fetchAhead(Object.values(A).reverse()));
  const wallet = () => window.Wallet,
    shopNow = () => wallet().S,
    $ = (element, q) => element.querySelector(q),
    esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const iconHtml = (k, c) => `<img decoding="sync" src="${A[k] || A['i-q']}" alt=""${c ? ` class="${c}"` : ''}>`,
    withCommas = v => window.withCommas(v);
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  const reducedMotion = () => {
    return LESS_MOTION;
  };
  const sfx = k => {
      playSound(k);
    },
    fx = (k, o) => {
      playEffect(k, o);
    },
    conf = n => {
      throwConfetti(n);
    };
  const remember = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(Saved.get(k) || 'null');
      Saved.set(k, JSON.stringify(v));
    } catch (_) {
      return null;
    }
  };
  const myId = () => {
    try {
      return shopNow().meId();
    } catch (_) {
      return '';
    }
  };
  const CHECK_ICON =
    '<svg class="trs-e" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#2BA56A"/><path d="M7 12.5l3.4 3.4L17 9" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const EM = {
    '🎯': 'i-c_game',
    '🎲': 'i-col10',
    '🎮': 'i-start10',
    '🏆': 'i-victory',
    '🥇': 'i-champ25',
    '📈': 'i-record',
    '🌈': 'i-whole',
    '🔥': 'i-roll3',
  };
  /* SHOP */
  const TABS = [
    ['you', 'For you'],
    ['hat', 'Hats'],
    ['face', 'Face'],
    ['top', 'Clothes'],
    ['shoe', 'Shoes'],
    ['game', 'Games'],
    ['kart', 'Karts'],
    ['win', 'Win moves'],
    ['word', 'Words'],
    ['more', 'Extras'],
    ['mine', 'Mine'],
  ];
  const SLOT_GROUPS = {
    head: 'hat',
    hair: 'hat',
    face: 'face',
    cheek: 'face',
    ears: 'face',
    body: 'top',
    legs: 'top',
    back: 'top',
    neck: 'top',
    feet: 'shoe',
  };
  const cat = i =>
    i.kind === 'wear'
      ? SLOT_GROUPS[i.look.s] || 'more'
      : i.kind === 'game'
        ? i.look.g === 'win'
          ? 'win'
          : i.look.g === 'kart'
            ? 'kart'
            : 'game'
        : i.kind === 'cel'
          ? 'win'
          : i.kind === 'bonus'
            ? 'word'
            : 'more';
  const WHAT = {
    hat: 'Shows on your character in every game.',
    face: 'Shows on your character in every game.',
    top: 'Shows on your character in every game.',
    shoe: 'Shows on your character in every game.',
    kart: 'Your ride in Kart Dash.',
  };
  const what = i =>
    i.kind === 'wear'
      ? WHAT[cat(i)] || WHAT.hat
      : i.kind === 'bonus'
        ? i.look.txt
        : i.kind === 'cel'
          ? 'Falls over the screen when you win.'
          : i.kind === 'frame'
            ? 'Goes around your picture.'
            : i.kind === 'title'
              ? 'Shows under your name.'
              : i.look.g === 'win'
                ? 'Your character does this when you win.'
                : i.look.g === 'kart'
                  ? WHAT.kart
                  : (shopNow().GAMEN[i.look.g] || '') + ', in your color.';
  /* the one heading of a page without rows, and the short names of the games in "Go to a game" */
  const ALONE = { shoe: 'Shoes', kart: 'Kart Dash rides and paint', word: 'Word packs for Word Search' };
  const SHORT_GAMES = {
    bowl: 'Bowling',
    golf: 'Golf balls',
    putt: 'Putter',
    c4: 'Connect 4',
    corn: 'Cornhole',
    dart: 'Darts',
    pawn: 'Sorry!',
    dice: 'Lavi Party',
    mallet: 'Air Hockey',
    life: 'Life',
    mark: 'Word Search',
    card: 'Cards',
    board: 'Candy Land',
    racket: 'Tennis',
    stamp: 'Bingo',
    hoop: 'Hoops',
    cup: 'Cup Pong',
    xo: 'Tic Tac Toe',
  };
  const SUB = {
    top: [
      ['Tops', i => i.look.s === 'body'],
      ['Bottoms', i => i.look.s === 'legs'],
      ['Necklaces and scarves', i => i.look.s === 'neck'],
      ['Bags and wings', i => i.look.s === 'back'],
    ],
    hat: [
      ['Hats', i => i.look.s === 'head'],
      ['Hair', i => i.look.s === 'hair'],
    ],
    face: [
      ['Glasses', i => i.look.s === 'face'],
      ['Face', i => i.look.s === 'cheek'],
      ['Earrings', i => i.look.s === 'ears'],
    ],
    win: [
      ['Win moves', i => i.kind === 'game'],
      ['Celebrations', i => i.kind === 'cel'],
    ],
    more: [
      ['Picture frames', i => i.kind === 'frame'],
      ['Titles', i => i.kind === 'title'],
    ],
  };
  /* the newest shop items: first in their row, with a New tag for a few weeks */
  const NEW_ITEMS =
    Date.now() < Date.UTC(2027, 0, 12)
      ? new Set(
          'w-sun w-beret w-cowb w-cat w-flcr w-bclip w-glst w-glct w-hearts w-pearl w-locket w-scarf w-wings w-vars w-socc w-strp w-tied w-hswt w-fldr w-dotd w-mary w-comb w-hsnk w-crown w-frog w-straw w-uni w-glbig w-bowt w-band w-cape w-drag w-guit gm-disco gm-robot gm-floss gm-guitar gm-flex gm-sprinkler gm-stars gm-run gi-heart gi-daisy gi-lovefly gi-butterfly gi-bunny gi-robot gi-berry gi-dondice gi-flower gi-donut gi-taxi gi-camper gi-cabrio gi-mkrainbow gi-mkglitter gi-mkheart gi-mkstar gi-cdpaw gi-cddaisy gi-cdheart gi-cdgalaxy gi-bdcat gi-bdbunny gi-bdcrown gi-bdrobot gi-rkheart gi-rkdaisy gi-rkbolt gi-stpaw gi-stheart gi-ststar gi-stflower gi-hpgalaxy gi-hpmelon gi-hprainbow gi-cuheart gi-custar gi-custripe gi-xoneon gi-xocandy gi-xodots'.split(
            ' ',
          ),
        )
      : new Set();
  const BIG24 = {
    neck: { frame: '', y0: 0.3, y1: 1.08, yaw: 0.3, el: 0.05 },
    body: { frame: '', y0: 0.16, y1: 1.1, yaw: 0.35, el: 0.06 },
    legs: { frame: '', y0: -0.06, y1: 1.1, yaw: 0.35, el: 0.05 },
  };
  const AGE = new Map([...NEW_ITEMS].map((id, n) => [id, n < 23 ? 1 : n < 51 ? 2 : 3]));
  const newestFirst = l => [...l].sort((a, b) => (AGE.get(b.id) || 0) - (AGE.get(a.id) || 0));
  let state = null; // {ov,root,tab,sel,ask,live,v3,fin,grip}
  const on = i => {
    const saved = shopNow().load();
    return shopNow().has(i, saved) && i.kind !== 'bonus' && saved.wear[shopNow().slotOf(i)] === i.id;
  };
  const goal = () => {
    const g = remember('gn-goal-' + myId()),
      i = g && shopNow().BY[g];
    return i && i.price && !shopNow().has(i, shopNow().load()) ? i : null;
  };
  const PACK_WORDS = {
      adv: 'QUEST',
      cosmic: 'SPACE',
      marvel: 'HERO',
      nature: 'WILD',
      usf: 'PARK',
      ioa: 'ISLE',
      cartoon: 'TOONS',
      tvnight: 'TV',
      world: 'WORLD',
    },
    PACK_COLORS = ['#D63384', '#2F7FD1', '#1F8A5B', '#8A4FD0', '#C2571A'];
  function pack(i) {
    const k = i.id.slice(3),
      w = (PACK_WORDS[k] || k).toUpperCase().slice(0, 5),
      L = 'LAVIGMESORTPCNEHUBDK';
    let h = 0;
    for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const c = PACK_COLORS[h % PACK_COLORS.length],
      off = Math.floor((5 - w.length) / 2);
    let o = '';
    for (let r = 0; r < 4; r++)
      for (let x = 0; x < 5; x++) {
        const q = x - off,
          hit = r === 1 && q >= 0 && q < w.length;
        h = (h * 1103515245 + 12345) >>> 0;
        o += `<i${hit ? ' class="h"' : ''}>${hit ? w[q] : L[(h >>> 8) % L.length]}</i>`;
      }
    return `<span class="trs-pack" style="--k:${c}" aria-hidden="true">${o}</span>`;
  }
  /* small picture; 3D ones are filled in when they scroll into view */
  function thumb(currentGoal) {
    if (currentGoal.kind === 'wear' || (currentGoal.kind === 'game' && currentGoal.look.g !== 'win')) {
      const ready = window.C3D && shopPictures.ready.get(shopPictures.address(currentGoal));
      return `<span class="p" data-tp="${currentGoal.id}"${ready ? ' data-dn="1"' : ''}>${ready ? `<img src="${ready}" alt="">` : '<i class="gnw-wsp"></i>'}</span>`;
    }
    if (currentGoal.kind === 'game')
      return `<span class="p"><img src="items3d/moves/${currentGoal.look.d}.webp" alt="" loading="lazy"></span>`;
    return `<span class="p">${flat(currentGoal)}</span>`;
  }
  function flat(i) {
    if (i.kind === 'bonus') return pack(i);
    if (i.kind === 'title') return `<span class="trs-ti">${esc(i.name)}</span>`;
    if (i.kind === 'cel') return `<span class="trs-cel">${esc(i.look)}</span>`;
    if (i.kind === 'frame') return `<span class="trs-fz">${shopNow().prev(i)}</span>`;
    return '';
  }
  const wearOne = i => {
    const look = shopNow().myLook() || {},
      k = ((shopNow().load().gcol || {})[i.id] || {}).c;
    /* long hair hides an earring: its picture has the short hair, you on the stage keep your own */
    const head = i.look.s === 'ears' ? { c3: { ...look.c3, hairstyle: undefined } } : {};
    return { ...look, ...head, shop: { wear: { [shopNow().slotOf(i)]: i.id }, gcol: k ? { [i.id]: { c: k } } : {} } };
  };
  /* small pictures stay on the phone for a week, by your look and by the color you picked: the shop opens with them */
  const shopPictures = {
    week: 6048e5,
    ready: new Map(), // read or drawn since the app opened
    folder: i =>
      '/shop-pictures/' +
      C3D.hash(C3D.pictureKey + 'c' + (i.kind === 'wear' ? JSON.stringify({ ...shopNow().myLook(), shop: 0 }) : '')) +
      '/',
    address(i) {
      const color = i.kind === 'wear' ? (shopNow().load().gcol || {})[i.id] : shopNow().gi3Pick(i.id);
      return new URL('.' + this.folder(i) + i.id + '-' + C3D.hash(JSON.stringify(color || 0)), document.baseURI).href;
    },
    async get(address) {
      if (!window.caches) return null;
      const found = await (await caches.open('gn-shop')).match(address);
      if (!found || Date.now() - +found.headers.get('x-t') > this.week) return null;
      const picture = await found.text();
      this.ready.set(address, picture);
      return picture;
    },
    /* every kept picture of this page at once, before the 3D character starts */
    fill(elements) {
      if (!window.C3D) return;
      for (const element of elements) {
        this.get(this.address(shopNow().BY[element.dataset.tp]))
          .then(picture => {
            if (picture && !element.dataset.dn) show(element, picture);
          })
          .catch(report);
      }
    },
    async put(address, picture) {
      this.ready.set(address, picture);
      if (!window.caches || !picture.startsWith('data:')) return;
      const kept = await caches.open('gn-shop');
      if (!this.tidy) {
        this.tidy = true; // pictures of an older look make room
        const now = ['wear', 'game'].map(kind => this.folder({ kind }));
        for (const old of await kept.keys()) if (!now.some(folder => old.url.includes(folder))) await kept.delete(old);
      }
      await kept.put(address, new Response(picture, { headers: { 'x-t': String(Date.now()) } }));
    },
  };
  async function smallPicture(i) {
    const address = window.C3D && shopPictures.address(i),
      kept = address && (shopPictures.ready.get(address) || (await shopPictures.get(address).catch(() => null)));
    if (kept) return kept;
    const picture = await pic(i);
    if (address && picture) shopPictures.put(address, picture).catch(report);
    return picture;
  }
  async function pic(i, sz) {
    if (i.kind === 'wear') {
      const models = await Models3d();
      return models
        ? models.portrait(wearOne(i), sz || 168, (sz === 300 && BIG24[i.look.s]) || shopNow().wpOpt(i))
        : null;
    }
    const k = shopNow().gi3Pick(i.id);
    const m = await itemPictures();
    return m.snapshot(i.id, { col: k.c, fin: k.f, col2: k.h, size: sz || 168 });
  }
  function show(element, picture) {
    element.dataset.dn = 1;
    element.innerHTML = `<img src="${picture}" alt="">`;
  }
  let pictureQueue = [],
    pb = false;
  const onScreen = element => {
    const box = element.getBoundingClientRect();
    return box.height > 0 && box.bottom > 0 && box.top < innerHeight;
  };
  async function pump() {
    if (pb) return;
    pb = true;
    while (pictureQueue.length) {
      const seen = pictureQueue.findIndex(onScreen), // what you look at now goes before what you scrolled past
        element = pictureQueue.splice(Math.max(seen, 0), 1)[0];
      if (!element.isConnected || element.dataset.dn) continue;
      const i = shopNow().BY[element.dataset.tp];
      try {
        const u = await smallPicture(i);
        if (u && element.isConnected) show(element, u);
      } catch (error) {
        element.innerHTML = iconHtml('i-gift');
        console.warn('trs pic', i && i.id, error);
      }
      await new Promise(r => setTimeout(r, 0));
    }
    pb = false;
  }
  let observer = null;
  function watch(root) {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(
      es => {
        es.forEach(e => {
          if (e.isIntersecting) {
            observer.unobserve(e.target);
            pictureQueue.push(e.target);
          }
        });
        pump();
      },
      { root: null, rootMargin: '160px' },
    );
    shopPictures.fill(root.querySelectorAll('[data-tp]:not([data-dn])'));
    root.querySelectorAll('[data-tp]').forEach(e => observer.observe(e));
  }
  function card(i) {
    const saved = shopNow().load(),
      own = shopNow().has(i, saved),
      r = shopNow().req(i),
      lk = !own && r && !r.ok,
      lf = shopNow().left();
    const q = own
      ? i.kind === 'bonus' || !on(i)
        ? '<span class="q yes">Yours</span>'
        : `<span class="q yes">${i.kind === 'wear' ? 'Wearing' : 'Using'}</span>`
      : lk
        ? `<span class="q lk">${iconHtml('i-lock')}${esc(
            r.txt
              .replace(/^Reach l/, 'L')
              .replace(/^Earn “(.*)”$/, 'Achievement')
              .replace('Find a secret achievement', 'Secret'),
          )}</span>`
        : `<span class="q${lf < i.price ? ' poor' : ''}">${wallet().COINSVG}${i.price}</span>`;
    return `<button class="trs-c${state.sel === i.id ? ' on' : ''}${lk ? ' lock' : ''}" data-ti="${i.id}" aria-pressed="${state.sel === i.id}" aria-label="${esc(i.name)}, ${own ? 'yours' : lk ? esc(r.txt) : i.price + ' coins'}">${state.fresh.includes(i.id) || (NEW_ITEMS.has(i.id) && !own) ? '<em class="trs-new">New</em>' : ''}${thumb(i)}<b>${esc(state.tab === 'word' ? i.name.replace(/ Word Pack$/, '') : i.name)}</b>${q}</button>`;
  }
  const grid = l => `<div class="trs-g">${l.map(card).join('')}</div>`;
  function body() {
    const shopItems = shopNow().IT.filter(i => !shopNow().isCh(i)),
      saved = shopNow().load(),
      tab = state.tab;
    let h = '';
    if (!shopNow().hasChar() && tab === 'you')
      h +=
        '<div class="trs-note trs-first"><span>Make your own character first. Then everything here goes on you.</span><button class="btn" data-tmake>Make it</button></div>';
    if (tab === 'you') {
      const currentGoal = goal(),
        lf = shopNow().left();
      if (currentGoal)
        h += `<h4>Saving for</h4><button class="trs-goal" data-ti="${currentGoal.id}">${thumb(currentGoal)}<span><b>${esc(currentGoal.name)}</b><small>${lf >= currentGoal.price ? 'You have enough!' : withCommas(currentGoal.price - lf) + ' more coins'}</small><span class="trs-pb"><i style="width:${Math.min(100, (lf / currentGoal.price) * 100)}%"></i></span></span></button>`;
      const newItems = shopItems.filter(shopItem => NEW_ITEMS.has(shopItem.id) && !shopNow().has(shopItem, saved)),
        dy = Math.floor(Date.now() / 864e5);
      const n6 =
        newItems.length > 6
          ? [0, 1, 2, 3, 4, 5].map(k => newItems[(dy * 5 + Math.floor((k * newItems.length) / 6)) % newItems.length])
          : newItems;
      if (n6.length) h += '<h4>New in the shop</h4>' + grid(n6);
      h += '<h4>This week’s picks</h4>' + grid(shopNow().featured());
      const fr = shopItems.filter(shopItem => state.fresh.includes(shopItem.id));
      if (fr.length) h += '<h4>You just unlocked</h4>' + grid(fr);
      const used = new Set(
        shopNow()
          .featured()
          .concat(fr, n6)
          .map(i => i.id),
      );
      const near = shopItems
        .filter(shopItem => {
          const r = shopNow().req(shopItem);
          return r && !r.ok && !r.secret && r.cur > 0;
        })
        .sort((a, b) => {
          const p = i => {
            const r = shopNow().req(i);
            return r.cur / r.max;
          };
          return p(b) - p(a);
        })
        .slice(0, 3);
      if (near.length) {
        h += '<h4>Almost unlocked</h4>' + grid(near);
        near.forEach(i => used.add(i.id));
      }
      const wk = Math.floor(Date.now() / 864e5),
        can = shopItems.filter(
          shopItem =>
            shopItem.price &&
            shopItem.price <= lf &&
            !shopNow().has(shopItem, saved) &&
            !used.has(shopItem.id) &&
            !(shopNow().req(shopItem) && !shopNow().req(shopItem).ok),
        );
      const by = {};
      can.forEach((i, n) => {
        const k = cat(i);
        (by[k] = by[k] || []).push(i);
      });
      const pk = Object.keys(by)
        .map((k, n) => by[k][(wk * 7 + n * 3) % by[k].length])
        .slice(0, 9);
      if (pk.length) h += '<h4>You can get these now</h4>' + grid(pk);
    } else if (tab === 'mine') {
      const l = shopItems.filter(shopItem => shopNow().has(shopItem, saved));
      h += l.length
        ? `<h4>Your things <small>${l.length} of ${shopItems.length}</small></h4>` +
          grid(l.sort((a, b) => on(b) - on(a)))
        : '<p class="trs-note" style="margin-top:12px">Nothing here yet. Pick something you like and it will show up here.</p>';
    } else {
      const l = shopItems.filter(shopItem => cat(shopItem) === tab);
      if (tab === 'game') {
        const rows = Object.keys(shopNow().GAMEN).map(game => [game, newestFirst(l.filter(i => i.look.g === game))]),
          jumps = [],
          fresh = ([, q]) => (q[0] && AGE.get(q[0].id)) || 0;
        for (const [g, q] of rows.sort((a, b) => fresh(b) - fresh(a))) {
          if (!q.length) continue;
          jumps.push(`<button data-tj="${g}">${SHORT_GAMES[g] || shopNow().GAMEN[g]}</button>`);
          h += `<h4 data-g="${g}">${shopNow().GAMEN[g]}</h4>` + grid(q);
        }
        h = `<div class="trs-jump" aria-label="Go to a game">${jumps.join('')}</div>` + h;
      } else if (SUB[tab])
        for (const [n, f] of SUB[tab]) {
          const q = newestFirst(l.filter(f));
          if (q.length) h += `<h4>${n}</h4>` + grid(q);
        }
      else h += `<h4>${ALONE[tab]}</h4>` + grid(newestFirst(l));
    }
    return h;
  }
  function info() {
    const i = shopNow().BY[state.sel],
      lf = shopNow().left();
    if (!i) {
      const have = shopNow().load(),
        everything = state.tab === 'you' || state.tab === 'mine',
        worn = [...new Set(Object.values(have.wear || {}))]
          .map(id => shopNow().BY[id])
          .filter(x => x && shopNow().has(x, have) && (everything || cat(x) === state.tab)),
        /* things of the page you are on; further down its list first, the top of it is on the screen already */
        rest = shopNow().IT.filter(
          x =>
            !shopNow().isCh(x) &&
            !shopNow().has(x, have) &&
            !['title', 'cel'].includes(x.kind) &&
            (everything ? x.kind === 'wear' && NEW_ITEMS.has(x.id) : cat(x) === state.tab),
        ),
        start = Math.floor(Date.now() / 864e5) % Math.max(1, Math.min(6, rest.length - 5)),
        six = (worn.length ? worn : rest.slice(start)).slice(0, 6),
        clothes = everything || ['hat', 'face', 'top', 'shoe'].includes(state.tab);
      if (!six.length) return '<h3>You have them all</h3><span class="sp"></span><p>Tap one to use it.</p>';
      return `<h3>${clothes ? (worn.length ? 'You’re wearing' : 'Try these on') : worn.length ? 'You’re using' : 'Take a look'}</h3><div class="trs-worn">${six
        .map(x => `<button data-ti="${x.id}" aria-label="${esc(x.name)}">${thumb(x)}</button>`)
        .join(
          '',
        )}</div><span class="sp"></span><p>${clothes ? 'Tap things to try them on. Drag to turn around.' : 'Tap one to see it up close.'}</p>`;
    }
    const saved = shopNow().load(),
      own = shopNow().has(i, saved),
      r = shopNow().req(i),
      lk = !own && r && !r.ok;
    let html = '';
    if (own)
      html =
        i.kind === 'bonus'
          ? '<div class="trs-act"><span class="trs-need">Yours. Find it in Word Search.</span></div>'
          : `<div class="trs-act"><button class="trs-b${on(i) ? ' wh' : ''}" data-tw>${on(i) ? (i.kind === 'wear' ? 'Take off' : 'Stop using') : i.kind === 'wear' ? 'Wear it' : 'Use it'}</button></div>`;
    else if (lk)
      html = `<p class="trs-need">${esc(r.txt)}${r.max > 1 && !r.secret ? `<br>${withCommas(r.cur)} of ${withCommas(r.max)}<span class="trs-pb"><i style="width:${(r.cur / r.max) * 100}%"></i></span>` : ''}</p>`;
    else if (lf < i.price)
      html = `<p class="trs-need">${withCommas(i.price - lf)} more coins<span class="trs-pb"><i style="width:${(lf / i.price) * 100}%"></i></span></p><div class="trs-act"><button class="trs-b wh" data-tg>${(goal() || {}).id === i.id ? 'Saving for it' : 'Save for it'}</button></div>`;
    else
      html = `<div class="trs-act"><button class="trs-b${state.ask === i.id ? ' sure' : ''}" data-tb>${state.ask === i.id ? 'Tap to buy' : 'Buy ' + wallet().COINSVG + i.price}</button></div>`;
    return `<h3>${esc(i.name.replace(/ Word Pack$/, ''))}</h3><p>${esc(i.kind === 'bonus' ? i.look.txt.replace(/^5 new Word Search themes: /, '5 themes: ') : what(i))}</p><span class="sp"></span>${html}`;
  }
  function swatches() {
    const element = $(state.root, '.trs-sw'),
      i = shopNow().BY[state.sel];
    let h = '';
    if (i && i.kind === 'wear') {
      const k = ((shopNow().load().gcol || {})[i.id] || {}).c || '';
      h =
        `<button class="f${k ? '' : ' on'}" data-tc="">Original</button>` +
        shopNow()
          .WPAL.map(
            c =>
              `<button class="s${c.toLowerCase() === k.toLowerCase() ? ' on' : ''}" data-tc="${c}" style="--c:${c}" aria-label="Color ${c}"><i></i></button>`,
          )
          .join('');
    } else if (i && i.kind === 'game' && i.look.g !== 'win') {
      const k = shopNow().gi3Pick(i.id),
        gi = window.GameItems && GameItems.IDS && GameItems.IDS[i.id],
        putt = i.look.g === 'putt',
        mine = shopNow().pcol() || '#FF4F8B';
      if (!gi)
        h += `<button class="f" data-tf>${(shopNow().GI3FIN.find(f => f[0] === k.f) || ['', 'Glossy'])[1]}</button>`;
      if (putt) h += `<button class="f" data-tq>${state.grip ? 'Grip' : 'Head'}</button>`;
      if (!shopNow().GI3FX.has(i.id)) {
        const cur = state.grip && putt ? k.h : k.c;
        h += [...new Set([mine, ...shopNow().GI3PAL].map(c => c.toUpperCase()))]
          .map(
            (c, n) =>
              `<button class="s${c.toLowerCase() === cur.toLowerCase() ? ' on' : ''}" data-tc="${c}" style="--c:${c}" aria-label="${n ? 'Color ' + c : 'Your color'}"><i></i></button>`,
          )
          .join('');
      }
    }
    const scrollLeft = element.scrollLeft;
    element.innerHTML = h;
    const w0 = element.classList.contains('on');
    element.classList.toggle('on', !!h);
    if (w0 !== !!h) {
      const b = $(state.root, '.trs-body'),
        height = element.offsetHeight || 50;
      b.scrollTop += h ? height : -height;
    }
    element.scrollLeft = state.swf === state.sel ? scrollLeft : 0;
    state.swf = state.sel;
  }
  /* your own 3D character on the stage */
  function look() {
    const saved = shopNow().load(),
      look = shopNow().myLook() || {},
      w = {};
    for (const k in saved.wear) {
      const i = shopNow().BY[saved.wear[k]];
      if (i && shopNow().has(i, saved)) w[k] = i.id;
    }
    const i = shopNow().BY[state.sel];
    if (i && i.kind === 'wear') w[shopNow().slotOf(i)] = i.id;
    return { ...look, shop: { wear: w, gcol: saved.gcol || {} } };
  }
  const BAND = {
      head: [0.42, 1.4],
      hair: [0.55, 1.12],
      face: [0.58, 1.08],
      cheek: [0.6, 1.06],
      ears: [0.58, 1.08],
      back: [0.2, 1.06],
      neck: [0.34, 1.0],
      body: [0.12, 1.12],
      legs: [-0.05, 1.12],
      feet: [-0.1, 0.5],
    },
    YAW = { hair: 0.6, ears: 0.75, back: 2.5, neck: 0.25, legs: 0.35, body: 0.3, feet: 0.55 };
  async function live(canvas) {
    const me0 = state;
    try {
      const models = await Models3d();
      if (!models || !canvas.isConnected) {
        if (canvas.isConnected) showWithout3d();
        return;
      }
      await models.preload(look());
      if (!canvas.isConnected || state !== me0) return;
      const THREE = models.T,
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      models.lights(scene);
      const figure = models.make(look());
      scene.add(figure.root);
      figure.shadow.visible = false;
      const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50),
        tn = Math.tan((15 * Math.PI) / 180);
      const live = (state.live = {
        yaw: 0,
        ty: 0,
        drag: 0,
        b: [-0.05, 1.16],
        tb: [-0.05, 1.16],
        P: figure,
        G: models,
        ver: 0,
        dress() {
          const v = ++live.ver,
            c = look();
          models
            .preload(c)
            .then(() => {
              if (v === live.ver && !live.dead) figure.setLook(models.look(c));
            })
            .catch(e => console.warn('trs', e));
        },
        async play(n) {
          try {
            if (!models.clip(n)) {
              const m = await import((window.models3dRoot || '/') + 'games/gnemote.js?v=3');
              m.install(models, figure);
              if (!models.clip(n)) m.install(models, figure, n);
            }
            if (!live.dead) figure.play(n, { done: () => figure.play('idle') });
          } catch (error) {
            console.warn('trs move', error);
          }
        },
      });
      await models.madeReady(renderer, scene, cam); // in small steps, so the shop scrolls meanwhile
      $(canvas.parentNode, '.gnw-wsp').hidden = true;
      let startTime = performance.now(),
        w0 = 0,
        h0 = 0,
        acc = 0;
      const end = () => {
        live.dead = 1;
        attempt(() => figure.dispose());
        attempt(() => {
          renderer.dispose();
          renderer.forceContextLoss();
        });
      };
      (function f(t) {
        if (!canvas.isConnected) {
          end();
          return;
        }
        requestAnimationFrame(f);
        if (document.hidden || state.root.querySelector('.trs-gift,.trs-cs') || state.v3) {
          startTime = t;
          return;
        }
        acc = t - startTime;
        if (acc < 30) return;
        startTime = t;
        const dt = Math.min(0.05, acc / 1000);
        const width = canvas.clientWidth,
          height = canvas.clientHeight;
        if (!width) return;
        if (width !== w0 || height !== h0) {
          w0 = width;
          h0 = height;
          renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
          renderer.setSize(width, height, false);
          cam.aspect = width / height;
          cam.updateProjectionMatrix();
        }
        const k = 1 - Math.pow(0.002, dt);
        live.yaw += (live.ty + live.drag - live.yaw) * k;
        live.b[0] += (live.tb[0] - live.b[0]) * k;
        live.b[1] += (live.tb[1] - live.b[1]) * k;
        figure.update(dt);
        figure.root.rotation.y = live.yaw;
        const H = models.height,
          cy = ((live.b[0] + live.b[1]) / 2) * H,
          d = (((live.b[1] - live.b[0]) / 2) * H) / tn;
        cam.position.set(0, cy + d * 0.06, d);
        cam.lookAt(0, cy, 0);
        renderer.render(scene, cam);
      })(startTime);
      if (state.sel) stage();
    } catch (error) {
      console.warn('trs live', error);
      showWithout3d();
    }
  }
  function showWithout3d() {
    const element = state && $(state.root, '.trs-view');
    if (!element) return;
    const s = $(element, '.gnw-wsp');
    if (s) s.hidden = true;
    attempt(() => {
      const box = document.createElement('div');
      box.className = 'trs-vw';
      box.innerHTML = window.GNCH ? GNCH.full(myId(), 'happy') : '';
      element.appendChild(box);
    });
  }
  function stage(moved) {
    const element = $(state.root, '.trs-view'),
      i = shopNow().BY[state.sel],
      item =
        i &&
        (i.kind === 'bonus' ||
          i.kind === 'title' ||
          i.kind === 'frame' ||
          i.kind === 'cel' ||
          (i.kind === 'game' && i.look.g !== 'win'));
    if (state.v3) {
      attempt(() => state.v3.dispose?.());
      state.v3 = null;
    }
    element.querySelectorAll('.trs-vw').forEach(element => element.remove());
    element.classList.toggle('trs-itm', !!item);
    if (item) {
      const box = document.createElement('div');
      box.className = 'trs-vw trs-flo';
      element.appendChild(box);
      if (i.kind === 'game') {
        state.v3 = {};
        const canvas = document.createElement('canvas');
        box.appendChild(canvas);
        const k = shopNow().gi3Pick(i.id);
        itemPictures()
          .then(m => {
            if (!canvas.isConnected) return;
            state.v3 = m.view(canvas, i.id, { col: k.c, fin: k.f, col2: k.h });
          })
          .catch(e => {
            console.warn('trs', e);
            box.innerHTML = iconHtml('i-gift');
          });
      } else {
        state.v3 = {};
        box.innerHTML = flat(i);
      }
      return;
    }
    const live = state.live;
    if (!live) return;
    live.dress();
    live.drag = 0;
    const s = i && i.kind === 'wear' ? i.look.s : '';
    live.tb = (BAND[s] || [-0.05, 1.16]).slice();
    live.ty = YAW[s] || 0;
    if (i && i.look && i.look.g === 'win') live.play(i.look.d);
  }
  function paint(p) {
    const root = state.root;
    $(root, '.trs-inf').innerHTML = info();
    if (!state.sel) {
      pictureQueue.unshift(...$(root, '.trs-inf').querySelectorAll('[data-tp]'));
      pump();
    }
    swatches();
    $(root, '.trs-coin b').textContent = withCommas(shopNow().left());
    if (p) {
      const element = $(root, '.trs-body'),
        scrollTop = element.scrollTop;
      element.innerHTML = body();
      element.scrollTop = p === 'keep' ? scrollTop : 0;
      watch(element);
    } else
      root.querySelectorAll('[data-ti].trs-c').forEach(element => {
        const o = element.dataset.ti === state.sel;
        element.classList.toggle('on', o);
        element.setAttribute('aria-pressed', o);
      });
    slim();
    root.querySelectorAll('.trs-tab').forEach(element => {
      const o = element.dataset.tt === state.tab;
      element.classList.toggle('on', o);
      element.setAttribute('aria-selected', o);
    });
  }
  /* looking down the list makes the character's stage lower, so more things fit; picking one brings it back */
  function slim() {
    const root = state.root,
      b = $(root, '.trs-body'),
      on = root.classList.contains('slim');
    root.classList.toggle(
      'slim',
      !state.sel && (on ? b.scrollTop > 4 : b.scrollTop > 60 && b.scrollHeight - b.clientHeight > 320),
    );
  }
  function shop(element) {
    if (state && state.ov === element && state.root.isConnected) {
      paint('keep');
      return;
    }
    state = { ov: element, tab: 'you', sel: '', ask: '', fresh: shopNow().freshIds() };
    element.innerHTML = `<div class="gnw-sh trs" role="dialog" aria-modal="true" aria-label="Shop"><div class="trs-hd"><h2>Shop</h2><button class="trs-coin" data-tk aria-label="Your coins, how to earn more">${wallet().COINSVG}<b></b></button><button class="gnw-x trs-x" data-gnshx="1" aria-label="Close">${X}</button></div>
   <div class="trs-stage"><i class="trs-pod"></i><div class="trs-view"><canvas class="tl" role="img" aria-label="Your character"></canvas><i class="gnw-wsp"></i></div><div class="trs-inf" aria-live="polite"></div></div><div class="trs-sw"></div>
   <div class="trs-tabs" role="tablist">${TABS.map(([k, n]) => `<button class="trs-tab" role="tab" data-tt="${k}">${iconHtml('i-c_' + k)}${n}${k === 'you' && state.fresh.length ? '<i class="dot"></i>' : ''}</button>`).join('')}</div><div class="trs-body"></div></div>`;
    state.root = element.firstElementChild;
    paint(1);
    $(state.root, '.trs-body').addEventListener('scroll', slim, { passive: true });
    live($(state.root, 'canvas.tl'));
    const viewer = $(state.root, '.trs-view');
    let x0 = null,
      d0 = 0;
    viewer.addEventListener('pointerdown', event => {
      if (!state.live) return;
      x0 = event.clientX;
      d0 = state.live.drag;
      viewer.setPointerCapture(event.pointerId);
    });
    viewer.addEventListener('pointermove', event => {
      if (x0 != null && state.live) state.live.drag = d0 + (event.clientX - x0) * 0.016;
    });
    const u = () => {
      x0 = null;
    };
    viewer.addEventListener('pointerup', u);
    viewer.addEventListener('pointercancel', u);
  }
  function pick(id, deep) {
    state.ask = '';
    state.grip = 0;
    state.sel = state.sel === id && !deep ? '' : id;
    sfx('tap');
    paint();
    stage();
    const i = shopNow().BY[state.sel];
    if (i && i.kind === 'cel') attempt(() => wallet().rain(i.id));
  }
  function wear() {
    const i = shopNow().BY[state.sel],
      saved = shopNow().load();
    if (!i || !shopNow().has(i, saved)) return;
    const slot = shopNow().slotOf(i),
      was = saved.wear[slot] === i.id;
    saved.wear[slot] = was ? '' : i.id;
    shopNow().save(saved);
    sfx('tap');
    if (was) state.sel = '';
    paint('keep');
    stage();
    if (!was && i.kind === 'wear' && state.live) {
      state.live.tb = [-0.05, 1.24];
      state.live.ty = 0;
      state.live.play('happy_jump');
    }
  }
  function buy() {
    const i = shopNow().BY[state.sel],
      saved = shopNow().load();
    if (!i || !i.price || shopNow().has(i, saved)) return;
    const r = shopNow().req(i);
    if (r && !r.ok) return;
    const b0 = shopNow().left();
    if (b0 < i.price) return;
    if (state.ask !== i.id) {
      state.ask = i.id;
      sfx('tap');
      paint();
      return;
    }
    state.ask = '';
    saved.own.push(i.id);
    if (i.kind !== 'bonus') saved.wear[shopNow().slotOf(i)] = i.id;
    shopNow().save(saved);
    if (remember('gn-goal-' + myId()) === i.id) remember('gn-goal-' + myId(), '');
    paint('keep');
    const b1 = shopNow().left();
    const element = document.createElement('div');
    element.className = 'trs-gift';
    element.setAttribute('role', 'alertdialog');
    element.setAttribute('aria-label', i.name + ' is yours');
    element.innerHTML = `${iconHtml('i-gift', 'bx')}<span class="pz${i.kind === 'wear' ? ' w' : ''}">${i.kind === 'wear' || (i.kind === 'game' && i.look.g !== 'win') ? '<i class="gnw-wsp"></i>' : i.kind === 'game' ? `<img src="items3d/moves/${i.look.d}.webp" alt="" style="border-radius:28px">` : flat(i)}</span><span class="tx"><b>${esc(i.name)}</b><span>${i.kind === 'bonus' ? 'It’s yours! Find it in Word Search.' : i.kind === 'wear' ? 'It’s yours, and you’re wearing it.' : 'It’s yours, and it’s on.'}</span></span><button class="trs-b" data-tz>${i.kind === 'wear' ? 'Show me' : 'Nice'}</button>`;
    state.root.appendChild(element);
    if (i.kind === 'wear' || (i.kind === 'game' && i.look.g !== 'win'))
      pic(i, 300)
        .then(u => {
          const z = $(element, '.pz');
          if (u && z) z.innerHTML = `<img src="${u}" alt="">`;
        })
        .catch(() => {
          const z = $(element, '.pz');
          if (z) z.innerHTML = iconHtml('i-gift');
        });
    fx('pop');
    setTimeout(
      () => {
        if (!element.isConnected) return;
        sfx('win');
        conf(70);
        if (i.kind === 'cel') {
          wallet().rain(i.id);
        }
      },
      reducedMotion() ? 0 : 800,
    );
    element.product = i;
    setTimeout(() => {
      const z = $(element, '[data-tz]');
      if (z) z.focus({ preventScroll: true });
    }, 1300);
    count($(state.root, '.trs-coin b'), b0, b1);
  }
  function count(element, a, b) {
    if (!element || reducedMotion()) {
      if (element) element.textContent = withCommas(b);
      return;
    }
    const startTime = performance.now();
    (function f(t) {
      const k = Math.min(1, (t - startTime) / 900);
      element.textContent = withCommas(Math.round(a + (b - a) * k));
      if (k < 1 && element.isConnected) requestAnimationFrame(f);
    })(startTime);
  }
  function colour(c) {
    const i = shopNow().BY[state.sel];
    if (!i) return;
    const saved = shopNow().load();
    saved.gcol = saved.gcol || {};
    if (i.kind === 'wear') {
      if (c) saved.gcol[i.id] = { c };
      else delete saved.gcol[i.id];
      shopNow().save(saved);
      if (state.live) state.live.dress();
    } else {
      const k = shopNow().gi3Pick(i.id),
        n = { c: k.c, f: k.f, ...(saved.gcol[i.id] || {}) };
      if (state.grip) n.h = c;
      else n.c = c;
      saved.gcol[i.id] = n;
      shopNow().save(saved);
      if (state.v3 && state.v3.set) state.v3.set(n.c, n.f, n.h);
    }
    sfx('tap');
    swatches();
    state.root.querySelectorAll(`[data-tp="${i.id}"]`).forEach(element => {
      delete element.dataset.dn;
      pictureQueue.push(element);
    });
    pump();
  }
  function finish() {
    const i = shopNow().BY[state.sel],
      k = shopNow().gi3Pick(i.id),
      F = shopNow().GI3FIN,
      n = F[(F.findIndex(f => f[0] === k.f) + 1) % F.length][0],
      saved = shopNow().load();
    saved.gcol = saved.gcol || {};
    saved.gcol[i.id] = { ...(saved.gcol[i.id] || {}), c: k.c, f: n };
    shopNow().save(saved);
    if (state.v3 && state.v3.set) state.v3.set(k.c, n, k.h);
    sfx('tap');
    swatches();
    state.root.querySelectorAll(`[data-tp="${i.id}"]`).forEach(element => {
      delete element.dataset.dn;
      pictureQueue.push(element);
    });
    pump();
  }
  /* COINS */
  function coins(root) {
    const w = wallet(),
      coin = w.COIN,
      l = shopNow().left(),
      e = w.earned.call(w),
      gift = w.gift(),
      t = w.today(),
      em = n => `<em>${w.COINSVG}+${n}</em>`,
      paid = k => w.COIN_RATES.map(r => r[k]),
      range = k => Math.min(...paid(k)) + ' to ' + Math.max(...paid(k)),
      element = document.createElement('div');
    element.className = 'trs-cs';
    element.innerHTML = `<div class="trs-hd"><h2>Your coins</h2><button class="trs-x" data-tkx aria-label="Close">${X}</button></div><div class="trs-body"><div class="trs-bal">${w.COINSVG}<span><b>${withCommas(l)}</b><small>to spend</small><small>${withCommas(e - gift)} earned, ${gift ? withCommas(gift) + ' as a gift, ' : ''}${withCommas(Math.max(0, e - l))} spent so far</small></span></div>
   <h4>Today’s challenges</h4><ul class="trs-l">${t.list.map(q => `<li class="${q.ok ? 'ok' : ''}">${q.ok ? CHECK_ICON : w.dayPic(q)}<span>${esc(q.txt)}<small>${q.ok ? 'Done' : q.cur + ' of ' + q.need}</small></span>${em(q.coins)}</li>`).join('')}</ul>
   <h4>How to earn coins</h4><ul class="trs-l">${[
     ['i-start10', 'Finish any game', 'Win or lose. Longer games pay more', range('done')],
     ['i-victory', 'Win it', 'On top of that', range('win')],
     ['i-record', 'Beat your own best score', 'In games with a score', coin.rec],
     ['i-gnight', 'Finish a Game Night', '5 games in one evening', coin.night],
   ]
     .map(a => `<li>${iconHtml(a[0])}<span>${a[1]}<small>${a[2]}</small></span>${em(a[3])}</li>`)
     .join(
       '',
     )}<li>${iconHtml('i-tro10')}<span>Earn an achievement<small>10 to 350 coins each</small></span></li></ul></div>`;
    root.appendChild(element);
    sfx('tap');
  }
  /* TROPHY ROOM */
  const tierNames = ['Bronze', 'Silver', 'Gold', 'Diamond'],
    tierClasses = ['t-b', 't-s', 't-g', 't-d'],
    NEED = [1, 10, 25],
    AR = { cup: 't-night', lv10: 't-l10', lv25: 't-l25', lv50: 't-l50' },
    CHAPTERS = { A: 'First steps', B: 'Winning', C: 'Playing together', E: 'Big milestones', D: 'Secret and silly' };
  const keys = () => {
    const a = wallet().countAchievements(),
      t = wallet().trophies(),
      o = [];
    ((a && a.list) || []).forEach(q => q.ok && o.push('a:' + q.id));
    if (t) {
      t.games.forEach(game => game.got.forEach((x, i) => x && o.push('t:' + game.type + ':' + i)));
      t.arc.forEach(x => x.n && o.push('r:' + x.id + ':' + x.n));
    }
    return o;
  };
  const fresh = () => {
    const s = remember('gn-trseen-' + myId());
    return s ? keys().filter(k => !s.includes(k)) : [];
  };
  let roomNow = null;
  const sum = t => tierNames.map((_, i) => t.games.filter(game => game.got[i]).length);
  function medal(q, nw, big) {
    const hide = q.secret && !q.ok,
      p = q.ok ? 100 : hide ? 0 : Math.round((q.cur / Math.max(1, q.max)) * 100);
    return `<button class="trs-m${q.ok ? ' ok' : ''}${hide ? ' sec' : ''}" data-ta="${q.id}" aria-label="${hide ? 'Secret achievement' : esc(q.t)}${q.ok ? ', earned' : ''}">${nw ? '<em class="trs-new">New</em>' : ''}<span class="trs-md" style="--p:${p}%">${iconHtml(hide ? 'i-q' : 'i-' + q.id)}</span>${big ? '' : `<b>${hide ? 'Secret' : esc(q.t)}</b><small>${q.ok || hide || q.max <= 1 ? wallet().COINSVG + q.coins : withCommas(q.cur) + ' of ' + withCommas(q.max)}</small>`}</button>`;
  }
  /* one row per game, however it was played; cups that were won twice (say on the phone and on the big screen) say so */
  function cupRows() {
    const stats = window.PlayerStats,
      played = stats.byGame(),
      rows = {};
    for (const game of wallet().trophies().games) {
      const key = stats.gameOf(game.type),
        row = (rows[key] ||= { ...played[key], icon: game.icon, w: 0, times: [0, 0, 0, 0] });
      row.w = Math.max(row.w, game.w);
      if (game.type === key) row.icon = game.icon;
      game.got.forEach((has, i) => (row.times[i] += has));
      row.got = row.times.map(Boolean);
    }
    return Object.values(rows).sort((a, b) => sumOf(b.got) - sumOf(a.got) || b.w - a.w);
  }
  const sumOf = list => list.reduce((n, x) => n + x, 0);
  const cups = row =>
    tierClasses
      .map(
        (tierClass, i) =>
          `<span class="trs-cup">${iconHtml(tierClass, row.got[i] ? '' : 'no')}${row.times[i] > 1 ? `<em>×${row.times[i]}</em>` : ''}</span>`,
      )
      .join('');
  function cupProgress(row) {
    const next = nextOf(row),
      full = !next ? 100 : next.max ? (next.cur / next.max) * 100 : Math.min(100, (row.skill || 0) / 10);
    return `<small><span>${row.w} ${row.w === 1 ? 'win' : 'wins'}</span><span>${next ? (next.i === 3 ? (row.skill > 0 && row.skill < 1000 ? `${Math.ceil(1000 - row.skill)} more skill for Diamond` : 'Pro skill for Diamond') : next.txt + ' for ' + tierNames[next.i]) : 'All four cups!'}</span></small><span class="trs-pb"><i style="width:${full}%"></i></span>`;
  }
  /* the cups on one game's page in Stats */
  function cupsOf(key) {
    const row = cupRows().find(row => row.key === key);
    return row
      ? `<div class="trs-tg gss-card"><div class="r"><b>Cups</b>${cups(row)}</div>${cupProgress(row)}</div>`
      : '';
  }
  /* a tap opens the game's page in Stats; not over a game that has just ended, there is no menu behind it */
  const opens = row =>
    document.querySelector('.tabbar') ? ` data-tgame="${esc(row.key)}" role="button" tabindex="0"` : '';
  const nextCups = rows =>
    rows
      .map(row => ({ row, next: nextOf(row) }))
      .filter(({ row, next }) => next && next.max && row.w > 0)
      .sort((a, b) => a.next.max - a.next.cur - (b.next.max - b.next.cur) || b.next.i - a.next.i);
  /* the cups won last, newest first */
  const newCups = rows =>
    rows
      .flatMap(row => row.cups.filter(cup => row.got[cup.tier]).map(cup => ({ ...cup, row })))
      .sort((a, b) => b.t - a.t);
  function nextOf(game) {
    for (let i = 0; i < 3; i++)
      if (!game.got[i])
        return {
          i,
          cur: Math.min(game.w, NEED[i]),
          max: NEED[i],
          txt: game.w ? `${NEED[i] - game.w} more ${NEED[i] - game.w === 1 ? 'win' : 'wins'}` : '1 win', // the first cup
        };
    if (!game.got[3]) return { i: 3, cur: 0, max: 0, txt: 'Reach Pro skill' };
    return null;
  }
  function trophyBody() {
    const t = wallet().trophies();
    if (!t) return '';
    const s = sum(t);
    let h = `<div class="trs-cab"><div class="trs-shelf">${tierClasses.map((tierClass, i) => `<span>${iconHtml(tierClass, s[i] ? '' : 'no')}</span>`).join('')}</div><div class="trs-plank"></div><div class="trs-tag">${tierNames.map((tierName, i) => `<span><b>${s[i]}</b><small>${tierName}</small></span>`).join('')}</div>
   <div class="trs-shelf">${t.arc.map(a => `<span>${iconHtml(AR[a.id], a.n ? '' : 'no')}</span>`).join('')}</div><div class="trs-plank"></div><div class="trs-tag">${[
     ['Game Night', 'Cup'],
     ['Level 10', 'Medal'],
     ['Level 25', 'Medal'],
     ['Level 50', 'Crown'],
   ]
     .map(
       (n, i) =>
         `<span><small>${n[0]}<br>${t.arc[i].n ? (t.arc[i].n > 1 ? 'Won ' + t.arc[i].n : 'Earned') : n[1]}</small></span>`,
     )
     .join('')}</div></div>`;
    if (!t.games.length)
      return (
        h +
        '<h4>Your games</h4><p class="trs-note">Finish a game and it gets its own row of cups here. One win puts a bronze cup on the shelf.</p>'
      );
    const rows = cupRows(),
      next = nextCups(rows).slice(0, 6),
      won = newCups(rows).slice(0, 6);
    if (next.length)
      h += `<h4>Next cups</h4><div class="trs-row">${next.map(({ row, next }) => `<div class="trs-nx"${opens(row)}>${iconHtml(tierClasses[next.i])}<span class="t"><b>${esc(row.title)}</b><small>${next.txt} for ${tierNames[next.i]}</small><span class="trs-pb"><i style="width:${(next.cur / next.max) * 100}%"></i></span></span></div>`).join('')}</div>`;
    if (won.length)
      h += `<h4>Won last</h4><div class="trs-row">${won.map(({ row, tier, t }) => `<div class="trs-nx"${opens(row)}>${iconHtml(tierClasses[tier])}<span class="t"><b>${esc(row.title)}</b><small>${tierNames[tier]} · ${window.PlayerStats.dayOf(t)}</small></span></div>`).join('')}</div>`;
    const some = roomNow.all || rows.length <= 10 ? rows : rows.slice(0, 8),
      isNew = row => row.types.some(type => roomNow.fr.some(k => k.startsWith('t:' + type + ':')));
    h +=
      `<h4>Every game <small>1, 10 and 25 wins, then Pro skill</small></h4>` +
      some
        .map(
          row =>
            `<div class="trs-tg"${opens(row)}><div class="r"><span class="trs-gi">${row.icon}</span><b>${esc(row.title)}${isNew(row) ? ' <em class="trs-new" style="position:static">New</em>' : ''}</b>${cups(row)}</div>${cupProgress(row)}</div>`,
        )
        .join('');
    if (some.length < rows.length) h += `<button class="trs-more" data-tall>Show all ${rows.length} games</button>`;
    return h;
  }
  function achBody() {
    const a = wallet().countAchievements();
    if (!a || !a.list) return '';
    let h = '';
    const nw = q => roomNow.fr.includes('a:' + q.id),
      nr = a.list
        .filter(q => !q.ok && !q.secret && q.max > 1 && q.cur >= q.max / 10)
        .sort((x, y) => y.cur / y.max - x.cur / x.max)
        .slice(0, 5);
    if (nr.length)
      h += `<h4>Almost there</h4><div class="trs-row">${nr.map(q => `<button class="trs-nx" data-ta="${q.id}">${iconHtml('i-' + q.id)}<span class="t"><b>${esc(q.t)}</b><small>${withCommas(q.cur)} of ${withCommas(q.max)}</small><span class="trs-pb"><i style="width:${(q.cur / q.max) * 100}%"></i></span></span></button>`).join('')}</div>`;
    for (const c in CHAPTERS) {
      const l = a.list.filter(q => q.cat === c);
      h += `<h4>${CHAPTERS[c]} <small>${l.filter(q => q.ok).length} of ${l.length}</small></h4><div class="trs-g">${l
        .slice()
        .sort((x, y) => nw(y) - nw(x) || y.ok - x.ok)
        .map(q => medal(q, nw(q)))
        .join('')}</div>`;
    }
    return h;
  }
  function roomPaint() {
    const root = roomNow.root;
    $(root, '.trs-det') && $(root, '.trs-det').remove();
    root.querySelectorAll('[data-tr]').forEach(element => {
      const o = element.dataset.tr === roomNow.tab;
      element.classList.toggle('on', o);
      element.setAttribute('aria-selected', o);
    });
    const element = $(root, '.trs-body');
    element.innerHTML = roomNow.tab === 'tro' ? trophyBody() : achBody();
    element.scrollTop = 0;
  }
  function detail(id) {
    const q = wallet()
      .countAchievements()
      .list.find(x => x.id === id);
    if (!q) return;
    const element = $(roomNow.root, '.trs-det');
    if (element) element.remove();
    const hide = q.secret && !q.ok,
      box = document.createElement('div');
    box.className = 'trs-det';
    box.innerHTML = `${medal(q, 0, 1)}<span class="t"><b class="h">${hide ? 'Secret' : esc(q.t)}</b><p>${hide ? 'Keep playing to find out what this one is.' : esc(q.d)}</p><em>${wallet().COINSVG}${q.ok ? 'You got ' + q.coins : q.coins + ' coins'}${!q.ok && !hide && q.max > 1 ? ` · ${withCommas(q.cur)} of ${withCommas(q.max)}` : ''}</em></span><button class="trs-x" data-tdx aria-label="Close">${X}</button>`;
    roomNow.root.appendChild(box);
    sfx('tap');
  }
  function reveal() {
    const l = roomNow.fr
      .map(k => {
        const parts = k.split(':');
        if (parts[0] === 'a') {
          const q = wallet()
            .countAchievements()
            .list.find(x => x.id === parts[1]);
          return q && { im: 'i-' + q.id, t: q.t, s: `Achievement, ${q.coins} coins` };
        }
        if (parts[0] === 't') {
          const game = wallet()
            .trophies()
            .games.find(game => game.type === parts[1]);
          return game && { im: tierClasses[+parts[2]], t: game.title, s: tierNames[+parts[2]] + ' cup' };
        }
        const x = wallet()
          .trophies()
          .arc.find(a => a.id === parts[1]);
        return x && { im: AR[x.id], t: x.t, s: 'For your shelf' };
      })
      .filter(Boolean);
    if (!l.length) return;
    let n = 0;
    const show = () => {
      const x = l[n],
        element = document.createElement('div');
      element.className = 'trs-gift';
      const more = Math.min(l.length, 5) - n - 1;
      element.setAttribute('role', 'alertdialog');
      element.setAttribute('aria-label', 'New: ' + x.t);
      element.innerHTML = `${iconHtml('i-gift', 'bx')}<span class="pz${x.im[0] === 'i' ? ' i' : ''}">${iconHtml(x.im)}</span><span class="tx"><b>${esc(x.t)}</b><span>${esc(x.s)}</span></span><button class="trs-b" data-tz>${more > 0 ? 'Next' : 'Put it on the shelf'}</button>`;
      element.nextShelf = () => {
        n++;
        if (n < Math.min(l.length, 5)) show();
      };
      roomNow.root.appendChild(element);
      fx('pop');
      setTimeout(
        () => {
          if (element.isConnected) {
            sfx('win');
            conf(60);
          }
        },
        reducedMotion() ? 0 : 800,
      );
    };
    show();
  }
  function room(tab) {
    if (roomNow) return;
    const t = wallet().trophies(),
      a = wallet().countAchievements();
    if (!t || !a) return;
    const element = document.createElement('div');
    element.className = 'trs-room';
    element.innerHTML = `<div class="trs" role="dialog" aria-modal="true" aria-label="Trophy Room"><div class="trs-hd"><h2>Trophy Room</h2><button class="trs-coin" data-tk aria-label="Your coins, how to earn more">${wallet().COINSVG}<b>${withCommas(shopNow().left())}</b></button><button class="trs-x" data-trx aria-label="Close">${X}</button></div><div class="trs-seg" role="tablist"><button role="tab" data-tr="tro">Trophies ${t.n}</button><button role="tab" data-tr="ach">Achievements ${a.list.filter(q => q.ok).length}/${a.list.length}</button></div><div class="trs-body"></div></div>`;
    document.body.appendChild(element);
    const fr = fresh();
    roomNow = {
      ov: element,
      root: element.firstElementChild,
      tab: tab || (fr.length && fr.every(k => k[0] === 'a') ? 'ach' : 'tro'),
      fr,
      all: 0,
      f: document.activeElement,
    };
    roomPaint();
    remember('gn-trseen-' + myId(), keys());
    sfx('tap');
    reveal();
    roomNow.root.tabIndex = -1;
    roomNow.root.focus({ preventScroll: true });
  }
  function roomClose() {
    if (!roomNow) return;
    const f = roomNow.f;
    roomNow.ov.remove();
    roomNow = null;
    document.querySelectorAll('.trs-card .nw').forEach(element => element.remove());
    f?.focus?.({ preventScroll: true });
  }
  /* Stats card (the "Trophies" shelf) */
  function cardIn(element, fig) {
    const t = wallet().trophies(),
      a = wallet().countAchievements();
    if (!t || !a) return false;
    if (!remember('gn-trseen-' + myId())) remember('gn-trseen-' + myId(), keys());
    const s = sum(t),
      count = fresh().length,
      [soon] = nextCups(cupRows());
    element.classList.add('trs-card');
    element.setAttribute('tabindex', '0');
    element.setAttribute('aria-label', 'Open the Trophy Room');
    element.innerHTML = `<div class="home-me">${fig}</div><div class="home-sh"><h3>Trophy Room${count ? ` <span class="nw">${count} new</span>` : ''}</h3><div class="trs-c4">${tierClasses.map((tierClass, i) => `<span>${iconHtml(tierClass, s[i] ? '' : 'no')}${s[i]}</span>`).join('')}</div>${soon ? `<p class="trs-soon"><b>${soon.next.txt}</b> for ${tierNames[soon.next.i]} in ${esc(soon.row.title)}<span class="trs-pb"><i style="width:${(soon.next.cur / soon.next.max) * 100}%"></i></span></p>` : t.n ? '' : '<p class="trs-soon"><b>Win any game</b> for your first cup</p>'}<div class="go">See all</div></div>`;
    attempt(() => C3D.fill?.(element));
    element.addEventListener('click', () => room());
    element.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        room();
      }
    });
    return true;
  }
  /* window comes before the older shop handler on document, so taps in here never reach it (except the X) */
  addEventListener(
    'click',
    event => {
      const target = event.target;
      if (!target.closest) return;
      const root = target.closest('.trs');
      if (!root) return;
      const inShop = state && state.root === root,
        inRoom = roomNow && roomNow.root === root;
      if (!inShop && !inRoom) return;
      const h = q => target.closest(q);
      let element;
      if (h('[data-gnshx]')) return;
      event.stopPropagation();
      if ((element = h('.trs-gift'))) {
        const nextShelf = element.nextShelf,
          product = element.product;
        element.remove();
        sfx('tap');
        if (nextShelf) nextShelf();
        else if (product && inShop) {
          stage();
          if (state.live && (product.kind === 'wear' || (product.look && product.look.g === 'win'))) {
            state.live.tb = [-0.05, 1.24];
            state.live.ty = 0;
            state.live.play(product.kind === 'wear' ? 'celebrate' : product.look.d);
          }
        }
        return;
      }
      if (h('[data-tkx]')) {
        h('.trs-cs').remove();
        return;
      }
      if (h('[data-tk]')) {
        coins(root);
        return;
      }
      if (inRoom) {
        if (h('[data-trx]')) {
          roomClose();
          return;
        }
        if ((element = h('[data-tr]'))) {
          roomNow.tab = element.dataset.tr;
          sfx('tap');
          roomPaint();
          return;
        }
        if ((element = h('[data-tgame]'))) {
          sfx('tap');
          roomClose();
          window.PlayerStats.openGame(element.dataset.tgame);
          return;
        }
        if (h('[data-tall]')) {
          roomNow.all = 1;
          const scrollTop = $(root, '.trs-body').scrollTop;
          roomPaint();
          $(root, '.trs-body').scrollTop = scrollTop;
          return;
        }
        if ((element = h('[data-ta]'))) {
          detail(element.dataset.ta);
          return;
        }
        const d = $(root, '.trs-det');
        if (d && (h('[data-tdx]') || !h('.trs-det'))) d.remove();
        return;
      }
      if (h('[data-tmake]')) {
        document.querySelector('.tabbar [data-act=tab][data-t=play]').click();
        document.querySelector('[data-act=chars]').click();
        return;
      }
      if (h('[data-tb]')) {
        buy();
        return;
      }
      if (h('[data-tw]')) {
        wear();
        return;
      }
      if (h('[data-tg]')) {
        const g = remember('gn-goal-' + myId()) === state.sel ? '' : state.sel;
        remember('gn-goal-' + myId(), g);
        sfx('tap');
        paint(state.tab === 'you' ? 'keep' : 0);
        return;
      }
      if ((element = h('[data-tc]'))) {
        colour(element.dataset.tc);
        return;
      }
      if (h('[data-tf]')) {
        finish();
        return;
      }
      if (h('[data-tq]')) {
        state.grip = state.grip ? 0 : 1;
        sfx('tap');
        swatches();
        return;
      }
      if ((element = h('[data-tj]'))) {
        const list = $(state.root, '.trs-body'),
          row = $(list, `h4[data-g="${element.dataset.tj}"]`);
        sfx('tap');
        list.scrollTo({
          top: list.scrollTop + row.getBoundingClientRect().top - list.getBoundingClientRect().top - 52,
          behavior: reducedMotion() ? 'auto' : 'smooth',
        });
        return;
      }
      if ((element = h('[data-tt]'))) {
        state.tab = element.dataset.tt;
        state.ask = '';
        sfx('tap');
        paint(1);
        attempt(() =>
          element.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }),
        );
        return;
      }
      if ((element = h('[data-ti]'))) {
        pick(element.dataset.ti);
        return;
      }
      if (h('.trs-view')) {
        const i = shopNow().BY[state.sel];
        if (i && i.kind === 'cel') attempt(() => wallet().rain(i.id));
        else if (state.live && i && i.look && i.look.g === 'win') state.live.play(i.look.d);
        return;
      }
      if (state.ask) {
        state.ask = '';
        paint();
      }
    },
    true,
  );
  addEventListener(
    'keydown',
    event => {
      if (roomNow && event.key === 'Enter' && event.target.matches('[data-tgame]')) event.target.click();
      if (event.key !== 'Escape') return;
      const r = roomNow ? roomNow.root : state && state.root && state.root.isConnected ? state.root : null;
      if (!r) return;
      const element = $(r, '.trs-gift,.trs-cs,.trs-det');
      if (element) {
        element.remove();
        event.stopPropagation();
        return;
      }
      if (roomNow) {
        roomClose();
        event.stopPropagation();
      }
    },
    true,
  );
  window.TrophyRoom = {
    shop,
    room,
    cardIn,
    cupsOf,
    em: e => (e === '✅' ? CHECK_ICON : EM[e] ? iconHtml(EM[e], 'trs-e') : e),
  };
})();
