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
  const W = () => window.Wallet,
    S = () => W().S,
    $ = (r, q) => r.querySelector(q),
    esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ic = (k, c) => `<img src="${A[k] || A['i-q']}" alt=""${c ? ` class="${c}"` : ''}>`,
    n0 = v => Number(v).toLocaleString('en-US');
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  const RM = () => {
    return GN_RM;
  };
  const sfx = k => {
      gnSfx(k);
    },
    fx = (k, o) => {
      gnFx(k, o);
    },
    conf = n => {
      gnConfetti(n);
    };
  const ls = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(Saved.get(k) || 'null');
      Saved.set(k, JSON.stringify(v));
    } catch (_) {
      return null;
    }
  };
  const me = () => {
    try {
      return S().meId();
    } catch (_) {
      return '';
    }
  };
  const CK =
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
  const SL = {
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
      ? SL[i.look.s] || 'more'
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
                  : (S().GAMEN[i.look.g] || '') + ', in your color.';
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
  const N24 =
    Date.now() < Date.UTC(2027, 0, 12)
      ? new Set(
          'w-sun w-beret w-cowb w-cat w-flcr w-bclip w-glst w-glct w-hearts w-pearl w-locket w-scarf w-wings w-vars w-socc w-strp w-tied w-hswt w-fldr w-dotd w-mary w-comb w-hsnk w-crown w-frog w-straw w-uni w-glbig w-bowt w-band w-cape w-drag w-guit gm-disco gm-robot gm-floss gm-guitar gm-flex gm-sprinkler gm-stars gm-run gi-heart gi-daisy gi-lovefly gi-butterfly gi-bunny gi-robot gi-berry gi-dondice gi-flower gi-donut'.split(
            ' ',
          ),
        )
      : new Set();
  const BIG24 = {
    neck: { frame: '', y0: 0.3, y1: 1.08, yaw: 0.3, el: 0.05 },
    body: { frame: '', y0: 0.16, y1: 1.1, yaw: 0.35, el: 0.06 },
    legs: { frame: '', y0: -0.06, y1: 1.1, yaw: 0.35, el: 0.05 },
  };
  const AGE = new Map([...N24].map((id, n) => [id, n < 23 ? 1 : 2]));
  const nFirst = l => [...l].sort((a, b) => (AGE.get(b.id) || 0) - (AGE.get(a.id) || 0));
  let st = null; // {ov,root,tab,sel,ask,live,v3,fin,grip}
  const on = i => {
    const s = S().load();
    return S().has(i, s) && i.kind !== 'bonus' && s.wear[S().slotOf(i)] === i.id;
  };
  const goal = () => {
    const g = ls('gn-goal-' + me()),
      i = g && S().BY[g];
    return i && i.price && !S().has(i, S().load()) ? i : null;
  };
  const PW = {
      adv: 'QUEST',
      marvel: 'HERO',
      nature: 'WILD',
      usf: 'PARK',
      ioa: 'ISLE',
      cartoon: 'TOONS',
      tvnight: 'TV',
      world: 'WORLD',
    },
    PK = ['#D63384', '#2F7FD1', '#1F8A5B', '#8A4FD0', '#C2571A'];
  function pack(i) {
    const k = i.id.slice(3),
      w = (PW[k] || k).toUpperCase().slice(0, 5),
      L = 'LAVIGMESORTPCNEHUBDK';
    let h = 0;
    for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const c = PK[h % PK.length],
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
  function thumb(i) {
    if (i.kind === 'wear' || (i.kind === 'game' && i.look.g !== 'win'))
      return `<span class="p" data-tp="${i.id}"><i class="gnw-wsp"></i></span>`;
    if (i.kind === 'game')
      return `<span class="p"><img src="items3d/moves/${i.look.d}.gif" alt="" loading="lazy"></span>`;
    return `<span class="p">${flat(i)}</span>`;
  }
  function flat(i) {
    if (i.kind === 'bonus') return pack(i);
    if (i.kind === 'title') return `<span class="trs-ti">${esc(i.name)}</span>`;
    if (i.kind === 'cel') return `<span class="trs-cel">${esc(i.look)}</span>`;
    if (i.kind === 'frame') return `<span class="trs-fz">${S().prev(i)}</span>`;
    return '';
  }
  const wearOne = i => {
    const c = S().myLook() || {},
      k = ((S().load().gcol || {})[i.id] || {}).c;
    return { ...c, shop: { wear: { [S().slotOf(i)]: i.id }, gcol: k ? { [i.id]: { c: k } } : {} } };
  };
  async function pic(i, sz) {
    if (i.kind === 'wear') {
      const G = await Models3d();
      return G ? G.portrait(wearOne(i), sz || 168, (sz === 300 && BIG24[i.look.s]) || S().wpOpt(i)) : null;
    }
    const k = S().gi3Pick(i.id);
    const m = await itemPictures();
    return m.snapshot(i.id, { col: k.c, fin: k.f, col2: k.h, size: sz || 168 });
  }
  let pq = [],
    pb = false;
  async function pump() {
    if (pb) return;
    pb = true;
    while (pq.length) {
      const el = pq.shift();
      if (!el.isConnected || el.dataset.dn) continue;
      const i = S().BY[el.dataset.tp];
      try {
        const u = await pic(i);
        if (u && el.isConnected) {
          el.dataset.dn = 1;
          el.innerHTML = `<img src="${u}" alt="">`;
        }
      } catch (e) {
        el.innerHTML = ic('i-gift');
        console.warn('trs pic', i && i.id, e);
      }
      await new Promise(r => setTimeout(r, 0));
    }
    pb = false;
  }
  let io = null;
  function watch(root) {
    if (io) io.disconnect();
    io = new IntersectionObserver(
      es => {
        es.forEach(e => {
          if (e.isIntersecting) {
            io.unobserve(e.target);
            pq.push(e.target);
          }
        });
        pump();
      },
      { root: null, rootMargin: '160px' },
    );
    root.querySelectorAll('[data-tp]').forEach(e => io.observe(e));
  }
  function card(i) {
    const s = S().load(),
      own = S().has(i, s),
      r = S().req(i),
      lk = !own && r && !r.ok,
      lf = S().left();
    const q = own
      ? i.kind === 'bonus' || !on(i)
        ? '<span class="q yes">Yours</span>'
        : `<span class="q yes">${i.kind === 'wear' ? 'Wearing' : 'Using'}</span>`
      : lk
        ? `<span class="q lk">${ic('i-lock')}${esc(
            r.txt
              .replace(/^Reach l/, 'L')
              .replace(/^Earn “(.*)”$/, 'Achievement')
              .replace('Find a secret achievement', 'Secret'),
          )}</span>`
        : `<span class="q${lf < i.price ? ' poor' : ''}">${W().COINSVG}${i.price}</span>`;
    return `<button class="trs-c${st.sel === i.id ? ' on' : ''}${lk ? ' lock' : ''}" data-ti="${i.id}" aria-pressed="${st.sel === i.id}" aria-label="${esc(i.name)}, ${own ? 'yours' : lk ? esc(r.txt) : i.price + ' coins'}">${st.fresh.includes(i.id) || (N24.has(i.id) && !own) ? '<em class="trs-new">New</em>' : ''}${thumb(i)}<b>${esc(i.name)}</b>${q}</button>`;
  }
  const grid = l => `<div class="trs-g">${l.map(card).join('')}</div>`;
  function body() {
    const IT = S().IT.filter(i => !S().isCh(i)),
      s = S().load(),
      t = st.tab;
    let h = '';
    if (!S().hasChar() && t === 'you')
      h +=
        '<div class="trs-note trs-first"><span>Make your own character first. Then everything here goes on you.</span><button class="btn" data-tmake>Make it</button></div>';
    if (t === 'you') {
      const g = goal(),
        lf = S().left();
      if (g)
        h += `<h4>Saving for</h4><button class="trs-goal" data-ti="${g.id}">${thumb(g)}<span><b>${esc(g.name)}</b><small>${lf >= g.price ? 'You have enough!' : n0(g.price - lf) + ' more coins'}</small><span class="trs-pb"><i style="width:${Math.min(100, (lf / g.price) * 100)}%"></i></span></span></button>`;
      const nw = IT.filter(i => N24.has(i.id) && !S().has(i, s)),
        dy = Math.floor(Date.now() / 864e5);
      const n6 =
        nw.length > 6 ? [0, 1, 2, 3, 4, 5].map(k => nw[(dy * 5 + Math.floor((k * nw.length) / 6)) % nw.length]) : nw;
      if (n6.length) h += '<h4>New in the shop</h4>' + grid(n6);
      h += '<h4>This week’s picks</h4>' + grid(S().featured());
      const fr = IT.filter(i => st.fresh.includes(i.id));
      if (fr.length) h += '<h4>You just unlocked</h4>' + grid(fr);
      const used = new Set(
        S()
          .featured()
          .concat(fr, n6)
          .map(i => i.id),
      );
      const near = IT.filter(i => {
        const r = S().req(i);
        return r && !r.ok && !r.secret && r.cur > 0;
      })
        .sort((a, b) => {
          const p = i => {
            const r = S().req(i);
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
        can = IT.filter(
          i => i.price && i.price <= lf && !S().has(i, s) && !used.has(i.id) && !(S().req(i) && !S().req(i).ok),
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
    } else if (t === 'mine') {
      const l = IT.filter(i => S().has(i, s));
      h += l.length
        ? `<h4>Your things <small>${l.length} of ${IT.length}</small></h4>` + grid(l.sort((a, b) => on(b) - on(a)))
        : '<p class="trs-note">Nothing here yet. Pick something you like and it will show up here.</p>';
    } else {
      const l = IT.filter(i => cat(i) === t);
      if (t === 'game') {
        const rows = Object.keys(S().GAMEN).map(g => [g, nFirst(l.filter(i => i.look.g === g))]),
          fresh = ([, q]) => (q[0] && AGE.get(q[0].id)) || 0;
        for (const [g, q] of rows.sort((a, b) => fresh(b) - fresh(a))) {
          if (q.length) h += `<h4>${S().GAMEN[g]}</h4>` + grid(q);
        }
      } else if (SUB[t])
        for (const [n, f] of SUB[t]) {
          const q = nFirst(l.filter(f));
          if (q.length) h += `<h4>${n}</h4>` + grid(q);
        }
      else h += grid(nFirst(l));
    }
    return h;
  }
  function info() {
    const i = S().BY[st.sel],
      lf = S().left();
    if (!i) {
      const have = S().load(),
        worn = [...new Set(Object.values(have.wear || {}))].map(id => S().BY[id]).filter(x => x && S().has(x, have)),
        fill = S()
          .IT.filter(x => x.kind === 'wear' && !S().isCh(x) && !S().has(x, have) && N24.has(x.id))
          .slice(Math.floor(Date.now() / 864e5) % 6),
        six = (worn.length ? worn : fill).slice(0, 6);
      return `<h3>${worn.length ? 'You’re wearing' : 'Try these on'}</h3><div class="trs-worn">${six
        .map(x => `<button data-ti="${x.id}" aria-label="${esc(x.name)}">${thumb(x)}</button>`)
        .join('')}</div><span class="sp"></span><p>Tap things to try them on. Drag to turn around.</p>`;
    }
    const s = S().load(),
      own = S().has(i, s),
      r = S().req(i),
      lk = !own && r && !r.ok;
    let b = '';
    if (own)
      b =
        i.kind === 'bonus'
          ? '<div class="trs-act"><span class="trs-need">Yours. Find it in Word Search.</span></div>'
          : `<div class="trs-act"><button class="trs-b${on(i) ? ' wh' : ''}" data-tw>${on(i) ? (i.kind === 'wear' ? 'Take off' : 'Stop using') : i.kind === 'wear' ? 'Wear it' : 'Use it'}</button></div>`;
    else if (lk)
      b = `<p class="trs-need">${esc(r.txt)}${r.max > 1 && !r.secret ? `<br>${n0(r.cur)} of ${n0(r.max)}<span class="trs-pb"><i style="width:${(r.cur / r.max) * 100}%"></i></span>` : ''}</p>`;
    else if (lf < i.price)
      b = `<p class="trs-need">${n0(i.price - lf)} more coins<span class="trs-pb"><i style="width:${(lf / i.price) * 100}%"></i></span></p><div class="trs-act"><button class="trs-b wh" data-tg>${(goal() || {}).id === i.id ? 'Saving for it' : 'Save for it'}</button></div>`;
    else
      b = `<div class="trs-act"><button class="trs-b${st.ask === i.id ? ' sure' : ''}" data-tb>${st.ask === i.id ? 'Tap to buy' : 'Buy ' + W().COINSVG + i.price}</button></div>`;
    return `<h3>${esc(i.name)}</h3><p>${esc(i.kind === 'bonus' ? i.look.txt.replace(/^5 new Word Search themes: /, '5 themes: ') : what(i))}</p><span class="sp"></span>${b}`;
  }
  function swatches() {
    const el = $(st.root, '.trs-sw'),
      i = S().BY[st.sel];
    let h = '';
    if (i && i.kind === 'wear') {
      const k = ((S().load().gcol || {})[i.id] || {}).c || '';
      h =
        `<button class="f${k ? '' : ' on'}" data-tc="">Original</button>` +
        S()
          .WPAL.map(
            c =>
              `<button class="s${c.toLowerCase() === k.toLowerCase() ? ' on' : ''}" data-tc="${c}" style="--c:${c}" aria-label="Color ${c}"><i></i></button>`,
          )
          .join('');
    } else if (i && i.kind === 'game' && i.look.g !== 'win') {
      const k = S().gi3Pick(i.id),
        gi = window.GameItems && GameItems.IDS && GameItems.IDS[i.id],
        putt = i.look.g === 'putt',
        mine = S().pcol() || '#FF4F8B';
      if (!gi) h += `<button class="f" data-tf>${(S().GI3FIN.find(f => f[0] === k.f) || ['', 'Glossy'])[1]}</button>`;
      if (putt) h += `<button class="f" data-tq>${st.grip ? 'Grip' : 'Head'}</button>`;
      if (!S().GI3FX.has(i.id)) {
        const cur = st.grip && putt ? k.h : k.c;
        h += [...new Set([mine, ...S().GI3PAL].map(c => c.toUpperCase()))]
          .map(
            (c, n) =>
              `<button class="s${c.toLowerCase() === cur.toLowerCase() ? ' on' : ''}" data-tc="${c}" style="--c:${c}" aria-label="${n ? 'Color ' + c : 'Your color'}"><i></i></button>`,
          )
          .join('');
      }
    }
    const y = el.scrollLeft;
    el.innerHTML = h;
    const w0 = el.classList.contains('on');
    el.classList.toggle('on', !!h);
    if (w0 !== !!h) {
      const b = $(st.root, '.trs-body'),
        k = el.offsetHeight || 50;
      b.scrollTop += h ? k : -k;
    }
    el.scrollLeft = st.swf === st.sel ? y : 0;
    st.swf = st.sel;
  }
  /* your own 3D character on the stage */
  function look() {
    const s = S().load(),
      c = S().myLook() || {},
      w = {};
    for (const k in s.wear) {
      const i = S().BY[s.wear[k]];
      if (i && S().has(i, s)) w[k] = i.id;
    }
    const i = S().BY[st.sel];
    if (i && i.kind === 'wear') w[S().slotOf(i)] = i.id;
    return { ...c, shop: { wear: w, gcol: s.gcol || {} } };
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
  async function live(cv) {
    const me0 = st;
    try {
      const G = await Models3d();
      if (!G || !cv.isConnected) {
        if (cv.isConnected) noGL();
        return;
      }
      await G.preload(look());
      if (!cv.isConnected || st !== me0) return;
      const T = G.T,
        R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
      R.outputColorSpace = T.SRGBColorSpace;
      const sc = new T.Scene();
      G.lights(sc);
      const P = G.make(look());
      sc.add(P.root);
      P.shadow.visible = false;
      const cam = new T.PerspectiveCamera(30, 1, 0.05, 50),
        tn = Math.tan((15 * Math.PI) / 180);
      const L = (st.live = {
        yaw: 0,
        ty: 0,
        drag: 0,
        b: [-0.05, 1.16],
        tb: [-0.05, 1.16],
        P,
        G,
        ver: 0,
        dress() {
          const v = ++L.ver,
            c = look();
          G.preload(c)
            .then(() => {
              if (v === L.ver && !L.dead) P.setLook(G.look(c));
            })
            .catch(e => console.warn('trs', e));
        },
        async play(n) {
          try {
            if (!G.clip(n)) {
              const m = await import((window.models3dRoot || '/') + 'games/gnemote.js?v=3');
              m.install(G, P);
              if (!G.clip(n)) m.install(G, P, n);
            }
            if (!L.dead) P.play(n, { done: () => P.play('idle') });
          } catch (e) {
            console.warn('trs move', e);
          }
        },
      });
      $(st.root, '.trs-view>.gnw-wsp').hidden = true;
      let t0 = performance.now(),
        w0 = 0,
        h0 = 0,
        acc = 0;
      const end = () => {
        L.dead = 1;
        try {
          P.dispose();
        } catch (e) {
          report(e);
        }
        try {
          R.dispose();
          R.forceContextLoss();
        } catch (e) {
          report(e);
        }
      };
      (function f(t) {
        if (!cv.isConnected) {
          end();
          return;
        }
        requestAnimationFrame(f);
        if (document.hidden || st.root.querySelector('.trs-gift,.trs-cs') || st.v3) {
          t0 = t;
          return;
        }
        acc = t - t0;
        if (acc < 30) return;
        t0 = t;
        const dt = Math.min(0.05, acc / 1000);
        const w = cv.clientWidth,
          h = cv.clientHeight;
        if (!w) return;
        if (w !== w0 || h !== h0) {
          w0 = w;
          h0 = h;
          R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
          R.setSize(w, h, false);
          cam.aspect = w / h;
          cam.updateProjectionMatrix();
        }
        const k = 1 - Math.pow(0.002, dt);
        L.yaw += (L.ty + L.drag - L.yaw) * k;
        L.b[0] += (L.tb[0] - L.b[0]) * k;
        L.b[1] += (L.tb[1] - L.b[1]) * k;
        P.update(dt);
        P.root.rotation.y = L.yaw;
        const H = G.height,
          cy = ((L.b[0] + L.b[1]) / 2) * H,
          d = (((L.b[1] - L.b[0]) / 2) * H) / tn;
        cam.position.set(0, cy + d * 0.06, d);
        cam.lookAt(0, cy, 0);
        R.render(sc, cam);
      })(t0);
      if (st.sel) stage();
    } catch (e) {
      console.warn('trs live', e);
      noGL();
    }
  }
  function noGL() {
    const v = st && $(st.root, '.trs-view');
    if (!v) return;
    const s = $(v, '.gnw-wsp');
    if (s) s.hidden = true;
    try {
      const d = document.createElement('div');
      d.className = 'trs-vw';
      d.innerHTML = window.GNCH ? GNCH.full(me(), 'happy') : '';
      v.appendChild(d);
    } catch (e) {
      report(e);
    }
  }
  function stage(moved) {
    const v = $(st.root, '.trs-view'),
      i = S().BY[st.sel],
      item =
        i &&
        (i.kind === 'bonus' ||
          i.kind === 'title' ||
          i.kind === 'frame' ||
          i.kind === 'cel' ||
          (i.kind === 'game' && i.look.g !== 'win'));
    if (st.v3) {
      try {
        st.v3.dispose && st.v3.dispose();
      } catch (e) {
        report(e);
      }
      st.v3 = null;
    }
    v.querySelectorAll('.trs-vw').forEach(e => e.remove());
    v.classList.toggle('trs-itm', !!item);
    if (item) {
      const d = document.createElement('div');
      d.className = 'trs-vw trs-flo';
      v.appendChild(d);
      if (i.kind === 'game') {
        st.v3 = {};
        const cv = document.createElement('canvas');
        d.appendChild(cv);
        const k = S().gi3Pick(i.id);
        itemPictures()
          .then(m => {
            if (!cv.isConnected) return;
            st.v3 = m.view(cv, i.id, { col: k.c, fin: k.f, col2: k.h });
          })
          .catch(e => {
            console.warn('trs', e);
            d.innerHTML = ic('i-gift');
          });
      } else {
        st.v3 = {};
        d.innerHTML = flat(i);
      }
      return;
    }
    const L = st.live;
    if (!L) return;
    L.dress();
    L.drag = 0;
    const s = i && i.kind === 'wear' ? i.look.s : '';
    L.tb = (BAND[s] || [-0.05, 1.16]).slice();
    L.ty = YAW[s] || 0;
    if (i && i.look && i.look.g === 'win') L.play(i.look.d);
  }
  function paint(p) {
    const r = st.root;
    $(r, '.trs-inf').innerHTML = info();
    if (!st.sel) {
      pq.unshift(...$(r, '.trs-inf').querySelectorAll('[data-tp]'));
      pump();
    }
    swatches();
    $(r, '.trs-coin b').textContent = n0(S().left());
    if (p) {
      const b = $(r, '.trs-body'),
        y = b.scrollTop;
      b.innerHTML = body();
      b.scrollTop = p === 'keep' ? y : 0;
      watch(b);
    } else
      r.querySelectorAll('[data-ti].trs-c').forEach(e => {
        const o = e.dataset.ti === st.sel;
        e.classList.toggle('on', o);
        e.setAttribute('aria-pressed', o);
      });
    slim();
    r.querySelectorAll('.trs-tab').forEach(t => {
      const o = t.dataset.tt === st.tab;
      t.classList.toggle('on', o);
      t.setAttribute('aria-selected', o);
    });
  }
  /* looking down the list makes the character's stage lower, so more things fit; picking one brings it back */
  function slim() {
    const r = st.root,
      b = $(r, '.trs-body'),
      on = r.classList.contains('slim');
    r.classList.toggle(
      'slim',
      !st.sel && (on ? b.scrollTop > 4 : b.scrollTop > 60 && b.scrollHeight - b.clientHeight > 320),
    );
  }
  function shop(ov) {
    if (st && st.ov === ov && st.root.isConnected) {
      paint('keep');
      return;
    }
    st = { ov, tab: 'you', sel: '', ask: '', fresh: S().freshIds() };
    ov.innerHTML = `<div class="gnw-sh trs" role="dialog" aria-modal="true" aria-label="Shop"><div class="trs-hd"><h2>Shop</h2><button class="trs-coin" data-tk aria-label="Your coins, how to earn more">${W().COINSVG}<b></b></button><button class="gnw-x trs-x" data-gnshx="1" aria-label="Close">${X}</button></div>
   <div class="trs-stage"><i class="trs-pod"></i><div class="trs-view"><canvas class="tl" role="img" aria-label="Your character"></canvas><i class="gnw-wsp"></i></div><div class="trs-inf" aria-live="polite"></div></div><div class="trs-sw"></div>
   <div class="trs-tabs" role="tablist">${TABS.map(([k, n]) => `<button class="trs-tab" role="tab" data-tt="${k}">${ic('i-c_' + k)}${n}${k === 'you' && st.fresh.length ? '<i class="dot"></i>' : ''}</button>`).join('')}</div><div class="trs-body"></div></div>`;
    st.root = ov.firstElementChild;
    paint(1);
    $(st.root, '.trs-body').addEventListener('scroll', slim, { passive: true });
    live($(st.root, 'canvas.tl'));
    const v = $(st.root, '.trs-view');
    let x0 = null,
      d0 = 0;
    v.addEventListener('pointerdown', e => {
      if (!st.live) return;
      x0 = e.clientX;
      d0 = st.live.drag;
      v.setPointerCapture(e.pointerId);
    });
    v.addEventListener('pointermove', e => {
      if (x0 != null && st.live) st.live.drag = d0 + (e.clientX - x0) * 0.016;
    });
    const u = () => {
      x0 = null;
    };
    v.addEventListener('pointerup', u);
    v.addEventListener('pointercancel', u);
  }
  function pick(id, deep) {
    st.ask = '';
    st.grip = 0;
    st.sel = st.sel === id && !deep ? '' : id;
    sfx('tap');
    paint();
    stage();
  }
  function wear() {
    const i = S().BY[st.sel],
      s = S().load();
    if (!i || !S().has(i, s)) return;
    const sl = S().slotOf(i),
      was = s.wear[sl] === i.id;
    s.wear[sl] = was ? '' : i.id;
    S().save(s);
    sfx('tap');
    if (was) st.sel = '';
    paint('keep');
    stage();
    if (!was && i.kind === 'wear' && st.live) {
      st.live.tb = [-0.05, 1.24];
      st.live.ty = 0;
      st.live.play('happy_jump');
    }
  }
  function buy() {
    const i = S().BY[st.sel],
      s = S().load();
    if (!i || !i.price || S().has(i, s)) return;
    const r = S().req(i);
    if (r && !r.ok) return;
    const b0 = S().left();
    if (b0 < i.price) return;
    if (st.ask !== i.id) {
      st.ask = i.id;
      sfx('tap');
      paint();
      return;
    }
    st.ask = '';
    s.own.push(i.id);
    if (i.kind !== 'bonus') s.wear[S().slotOf(i)] = i.id;
    S().save(s);
    if (ls('gn-goal-' + me()) === i.id) ls('gn-goal-' + me(), '');
    paint('keep');
    const b1 = S().left();
    const g = document.createElement('div');
    g.className = 'trs-gift';
    g.setAttribute('role', 'alertdialog');
    g.setAttribute('aria-label', i.name + ' is yours');
    g.innerHTML = `${ic('i-gift', 'bx')}<span class="pz${i.kind === 'wear' ? ' w' : ''}">${i.kind === 'wear' || (i.kind === 'game' && i.look.g !== 'win') ? '<i class="gnw-wsp"></i>' : i.kind === 'game' ? `<img src="items3d/moves/${i.look.d}.gif" alt="" style="border-radius:28px">` : flat(i)}</span><span class="tx"><b>${esc(i.name)}</b><span>${i.kind === 'bonus' ? 'It’s yours! Find it in Word Search.' : i.kind === 'wear' ? 'It’s yours, and you’re wearing it.' : 'It’s yours, and it’s on.'}</span></span><button class="trs-b" data-tz>${i.kind === 'wear' ? 'Show me' : 'Nice'}</button>`;
    st.root.appendChild(g);
    if (i.kind === 'wear' || (i.kind === 'game' && i.look.g !== 'win'))
      pic(i, 300)
        .then(u => {
          const z = $(g, '.pz');
          if (u && z) z.innerHTML = `<img src="${u}" alt="">`;
        })
        .catch(() => {
          const z = $(g, '.pz');
          if (z) z.innerHTML = ic('i-gift');
        });
    fx('pop');
    setTimeout(
      () => {
        if (!g.isConnected) return;
        sfx('win');
        conf(70);
        if (i.kind === 'cel') {
          W().rain(i.id);
        }
      },
      RM() ? 0 : 800,
    );
    g.__i = i;
    setTimeout(() => {
      const z = $(g, '[data-tz]');
      if (z) z.focus({ preventScroll: true });
    }, 1300);
    count($(st.root, '.trs-coin b'), b0, b1);
  }
  function count(el, a, b) {
    if (!el || RM()) {
      if (el) el.textContent = n0(b);
      return;
    }
    const t0 = performance.now();
    (function f(t) {
      const k = Math.min(1, (t - t0) / 900);
      el.textContent = n0(Math.round(a + (b - a) * k));
      if (k < 1 && el.isConnected) requestAnimationFrame(f);
    })(t0);
  }
  function colour(c) {
    const i = S().BY[st.sel];
    if (!i) return;
    const s = S().load();
    s.gcol = s.gcol || {};
    if (i.kind === 'wear') {
      if (c) s.gcol[i.id] = { c };
      else delete s.gcol[i.id];
      S().save(s);
      if (st.live) st.live.dress();
    } else {
      const k = S().gi3Pick(i.id),
        n = { c: k.c, f: k.f, ...(s.gcol[i.id] || {}) };
      if (st.grip) n.h = c;
      else n.c = c;
      s.gcol[i.id] = n;
      S().save(s);
      if (st.v3 && st.v3.set) st.v3.set(n.c, n.f, n.h);
    }
    sfx('tap');
    swatches();
    st.root.querySelectorAll(`[data-tp="${i.id}"]`).forEach(e => {
      delete e.dataset.dn;
      pq.push(e);
    });
    pump();
  }
  function finish() {
    const i = S().BY[st.sel],
      k = S().gi3Pick(i.id),
      F = S().GI3FIN,
      n = F[(F.findIndex(f => f[0] === k.f) + 1) % F.length][0],
      s = S().load();
    s.gcol = s.gcol || {};
    s.gcol[i.id] = { ...(s.gcol[i.id] || {}), c: k.c, f: n };
    S().save(s);
    if (st.v3 && st.v3.set) st.v3.set(k.c, n, k.h);
    sfx('tap');
    swatches();
    st.root.querySelectorAll(`[data-tp="${i.id}"]`).forEach(e => {
      delete e.dataset.dn;
      pq.push(e);
    });
    pump();
  }
  /* COINS */
  function coins(root) {
    const w = W(),
      C = w.COIN,
      l = S().left(),
      e = w.earned.call(w),
      t = w.today(),
      em = n => `<em>${w.COINSVG}+${n}</em>`,
      paid = k => w.COIN_RATES.map(r => r[k]),
      range = k => Math.min(...paid(k)) + ' to ' + Math.max(...paid(k)),
      d = document.createElement('div');
    d.className = 'trs-cs';
    d.innerHTML = `<div class="trs-hd"><h2>Your coins</h2><button class="trs-x" data-tkx aria-label="Close">${X}</button></div><div class="trs-body"><div class="trs-bal">${w.COINSVG}<span><b>${n0(l)}</b><small>to spend</small><small>${n0(e)} earned, ${n0(Math.max(0, e - l))} spent so far</small></span></div>
   <h4>Today’s challenges</h4><ul class="trs-l">${t.list.map(q => `<li class="${q.ok ? 'ok' : ''}">${q.ok ? CK : w.dayPic(q)}<span>${esc(q.txt)}<small>${q.ok ? 'Done' : q.cur + ' of ' + q.need}</small></span>${em(q.coins)}</li>`).join('')}</ul>
   <h4>How to earn coins</h4><ul class="trs-l">${[
     ['i-start10', 'Finish any game', 'Win or lose. Longer games pay more', range('done')],
     ['i-victory', 'Win it', 'On top of that', range('win')],
     ['i-record', 'Beat your own best score', 'In games with a score', C.rec],
     ['i-gnight', 'Finish a Game Night', '5 games in one evening', C.night],
   ]
     .map(a => `<li>${ic(a[0])}<span>${a[1]}<small>${a[2]}</small></span>${em(a[3])}</li>`)
     .join('')}<li>${ic('i-tro10')}<span>Earn an achievement<small>10 to 350 coins each</small></span></li></ul></div>`;
    root.appendChild(d);
    sfx('tap');
  }
  /* TROPHY ROOM */
  const TN = ['Bronze', 'Silver', 'Gold', 'Diamond'],
    TI = ['t-b', 't-s', 't-g', 't-d'],
    NEED = [1, 10, 25],
    AR = { cup: 't-night', lv10: 't-l10', lv25: 't-l25', lv50: 't-l50' },
    CT = { A: 'First steps', B: 'Winning', C: 'Playing together', E: 'Big milestones', D: 'Secret and silly' };
  const keys = () => {
    const a = W().achCalc(),
      t = W().trophies(),
      o = [];
    ((a && a.list) || []).forEach(q => q.ok && o.push('a:' + q.id));
    if (t) {
      t.games.forEach(g => g.got.forEach((x, i) => x && o.push('t:' + g.type + ':' + i)));
      t.arc.forEach(x => x.n && o.push('r:' + x.id + ':' + x.n));
    }
    return o;
  };
  const fresh = () => {
    const s = ls('gn-trseen-' + me());
    return s ? keys().filter(k => !s.includes(k)) : [];
  };
  let rm = null;
  const sum = t => TN.map((_, i) => t.games.filter(g => g.got[i]).length);
  function medal(q, nw, big) {
    const hide = q.secret && !q.ok,
      p = q.ok ? 100 : hide ? 0 : Math.round((q.cur / Math.max(1, q.max)) * 100);
    return `<button class="trs-m${q.ok ? ' ok' : ''}${hide ? ' sec' : ''}" data-ta="${q.id}" aria-label="${hide ? 'Secret achievement' : esc(q.t)}${q.ok ? ', earned' : ''}">${nw ? '<em class="trs-new">New</em>' : ''}<span class="trs-md" style="--p:${p}%">${ic(hide ? 'i-q' : 'i-' + q.id)}</span>${big ? '' : `<b>${hide ? 'Secret' : esc(q.t)}</b><small>${q.ok || hide || q.max <= 1 ? W().COINSVG + q.coins : n0(q.cur) + ' of ' + n0(q.max)}</small>`}</button>`;
  }
  function nextOf(g) {
    for (let i = 0; i < 3; i++)
      if (!g.got[i])
        return {
          i,
          cur: Math.min(g.w, NEED[i]),
          max: NEED[i],
          txt: `${NEED[i] - g.w} more ${NEED[i] - g.w === 1 ? 'win' : 'wins'}`,
        };
    if (!g.got[3]) return { i: 3, cur: 0, max: 0, txt: 'Reach Pro skill' };
    return null;
  }
  function troBody() {
    const t = W().trophies();
    if (!t) return '';
    const s = sum(t);
    let h = `<div class="trs-cab"><div class="trs-shelf">${TI.map((k, i) => `<span>${ic(k, s[i] ? '' : 'no')}</span>`).join('')}</div><div class="trs-plank"></div><div class="trs-tag">${TN.map((n, i) => `<span><b>${s[i]}</b><small>${n}</small></span>`).join('')}</div>
   <div class="trs-shelf">${t.arc.map(a => `<span>${ic(AR[a.id], a.n ? '' : 'no')}</span>`).join('')}</div><div class="trs-plank"></div><div class="trs-tag">${[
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
    const nx = t.games
      .map(g => ({ g, n: nextOf(g) }))
      .filter(x => x.n && x.n.max && x.g.w > 0)
      .sort((a, b) => a.n.max - a.n.cur - (b.n.max - b.n.cur) || b.n.i - a.n.i)
      .slice(0, 6);
    if (nx.length)
      h += `<h4>Next cups</h4><div class="trs-row">${nx.map(x => `<div class="trs-nx">${ic(TI[x.n.i])}<span class="t"><b>${esc(x.g.title)}</b><small>${x.n.txt} for ${TN[x.n.i]}</small><span class="trs-pb"><i style="width:${(x.n.cur / x.n.max) * 100}%"></i></span></span></div>`).join('')}</div>`;
    const L = rm.all || t.games.length <= 10 ? t.games : t.games.slice(0, 8);
    h +=
      `<h4>Every game <small>1, 10 and 25 wins, then Pro skill</small></h4>` +
      L.map(g => {
        const n = nextOf(g);
        return `<div class="trs-tg"><div class="r"><span class="trs-gi">${g.icon}</span><b>${esc(g.title)}${rm.fr.some(k => k.startsWith('t:' + g.type + ':')) ? ' <em class="trs-new" style="position:static">New</em>' : ''}</b>${TI.map((k, i) => ic(k, g.got[i] ? '' : 'no')).join('')}</div><small><span>${g.w} ${g.w === 1 ? 'win' : 'wins'}</span><span>${n ? (n.i === 3 ? 'Pro skill for Diamond' : n.txt + ' for ' + TN[n.i]) : 'All four cups!'}</span></small><span class="trs-pb"><i style="width:${n ? (n.max ? (n.cur / n.max) * 100 : Math.min(100, (skill(g.type) || 0) / 10)) : 100}%"></i></span></div>`;
      }).join('');
    if (!rm.all && t.games.length > 10)
      h += `<button class="trs-more" data-tall>Show all ${t.games.length} games</button>`;
    return h;
  }
  const skill = k => {
    try {
      return PlayerStats.skillOf(k);
    } catch (_) {
      return 0;
    }
  };
  function achBody() {
    const a = W().achCalc();
    if (!a || !a.list) return '';
    let h = '';
    const nw = q => rm.fr.includes('a:' + q.id),
      nr = a.list
        .filter(q => !q.ok && !q.secret && q.max > 1 && q.cur > 0)
        .sort((x, y) => y.cur / y.max - x.cur / x.max)
        .slice(0, 5);
    if (nr.length)
      h += `<h4>Almost there</h4><div class="trs-row">${nr.map(q => `<button class="trs-nx" data-ta="${q.id}">${ic('i-' + q.id)}<span class="t"><b>${esc(q.t)}</b><small>${n0(q.cur)} of ${n0(q.max)}</small><span class="trs-pb"><i style="width:${(q.cur / q.max) * 100}%"></i></span></span></button>`).join('')}</div>`;
    for (const c in CT) {
      const l = a.list.filter(q => q.cat === c);
      h += `<h4>${CT[c]} <small>${l.filter(q => q.ok).length} of ${l.length}</small></h4><div class="trs-g">${l
        .slice()
        .sort((x, y) => nw(y) - nw(x) || y.ok - x.ok)
        .map(q => medal(q, nw(q)))
        .join('')}</div>`;
    }
    return h;
  }
  function roomPaint() {
    const r = rm.root;
    $(r, '.trs-det') && $(r, '.trs-det').remove();
    r.querySelectorAll('[data-tr]').forEach(b => {
      const o = b.dataset.tr === rm.tab;
      b.classList.toggle('on', o);
      b.setAttribute('aria-selected', o);
    });
    const b = $(r, '.trs-body');
    b.innerHTML = rm.tab === 'tro' ? troBody() : achBody();
    b.scrollTop = 0;
  }
  function detail(id) {
    const q = W()
      .achCalc()
      .list.find(x => x.id === id);
    if (!q) return;
    const o = $(rm.root, '.trs-det');
    if (o) o.remove();
    const hide = q.secret && !q.ok,
      d = document.createElement('div');
    d.className = 'trs-det';
    d.innerHTML = `${medal(q, 0, 1)}<span class="t"><b class="h">${hide ? 'Secret' : esc(q.t)}</b><p>${hide ? 'Keep playing to find out what this one is.' : esc(q.d)}</p><em>${W().COINSVG}${q.ok ? 'You got ' + q.coins : q.coins + ' coins'}${!q.ok && !hide && q.max > 1 ? ` · ${n0(q.cur)} of ${n0(q.max)}` : ''}</em></span><button class="trs-x" data-tdx aria-label="Close">${X}</button>`;
    rm.root.appendChild(d);
    sfx('tap');
  }
  function reveal() {
    const l = rm.fr
      .map(k => {
        const p = k.split(':');
        if (p[0] === 'a') {
          const q = W()
            .achCalc()
            .list.find(x => x.id === p[1]);
          return q && { im: 'i-' + q.id, t: q.t, s: `Achievement, ${q.coins} coins` };
        }
        if (p[0] === 't') {
          const g = W()
            .trophies()
            .games.find(x => x.type === p[1]);
          return g && { im: TI[+p[2]], t: g.title, s: TN[+p[2]] + ' cup' };
        }
        const x = W()
          .trophies()
          .arc.find(a => a.id === p[1]);
        return x && { im: AR[x.id], t: x.t, s: 'For your shelf' };
      })
      .filter(Boolean);
    if (!l.length) return;
    let n = 0;
    const show = () => {
      const x = l[n],
        g = document.createElement('div');
      g.className = 'trs-gift';
      const more = Math.min(l.length, 5) - n - 1;
      g.setAttribute('role', 'alertdialog');
      g.setAttribute('aria-label', 'New: ' + x.t);
      g.innerHTML = `${ic('i-gift', 'bx')}<span class="pz${x.im[0] === 'i' ? ' i' : ''}">${ic(x.im)}</span><span class="tx"><b>${esc(x.t)}</b><span>${esc(x.s)}</span></span><button class="trs-b" data-tz>${more > 0 ? 'Next' : 'Put it on the shelf'}</button>`;
      g.__nx = () => {
        n++;
        if (n < Math.min(l.length, 5)) show();
      };
      rm.root.appendChild(g);
      fx('pop');
      setTimeout(
        () => {
          if (g.isConnected) {
            sfx('win');
            conf(60);
          }
        },
        RM() ? 0 : 800,
      );
    };
    show();
  }
  function room(tab) {
    if (rm) return;
    const t = W().trophies(),
      a = W().achCalc();
    if (!t || !a) return;
    const d = document.createElement('div');
    d.className = 'trs-room';
    d.innerHTML = `<div class="trs" role="dialog" aria-modal="true" aria-label="Trophy Room"><div class="trs-hd"><h2>Trophy Room</h2><button class="trs-coin" data-tk aria-label="Your coins, how to earn more">${W().COINSVG}<b>${n0(S().left())}</b></button><button class="trs-x" data-trx aria-label="Close">${X}</button></div><div class="trs-seg" role="tablist"><button role="tab" data-tr="tro">Trophies ${t.n}</button><button role="tab" data-tr="ach">Achievements ${a.list.filter(q => q.ok).length}/${a.list.length}</button></div><div class="trs-body"></div></div>`;
    document.body.appendChild(d);
    const fr = fresh();
    rm = {
      ov: d,
      root: d.firstElementChild,
      tab: tab || (fr.length && fr.every(k => k[0] === 'a') ? 'ach' : 'tro'),
      fr,
      all: 0,
      f: document.activeElement,
    };
    roomPaint();
    ls('gn-trseen-' + me(), keys());
    sfx('tap');
    reveal();
    rm.root.tabIndex = -1;
    rm.root.focus({ preventScroll: true });
  }
  function roomClose() {
    if (!rm) return;
    const f = rm.f;
    rm.ov.remove();
    rm = null;
    document.querySelectorAll('.trs-card .nw').forEach(e => e.remove());
    f && f.focus && f.focus({ preventScroll: true });
  }
  /* Stats card (the "Trophies" shelf) */
  function cardIn(d, fig) {
    const t = W().trophies(),
      a = W().achCalc();
    if (!t || !a) return false;
    if (!ls('gn-trseen-' + me())) ls('gn-trseen-' + me(), keys());
    const s = sum(t),
      n = fresh().length;
    d.classList.add('trs-card');
    d.setAttribute('tabindex', '0');
    d.setAttribute('aria-label', 'Open the Trophy Room');
    d.innerHTML = `<div class="home-me">${fig}</div><div class="home-sh"><h3>Trophy Room${n ? ` <span class="nw">${n} new</span>` : ''}</h3><div class="trs-c4">${TI.map((k, i) => `<span>${ic(k, s[i] ? '' : 'no')}${s[i]}</span>`).join('')}</div><div class="go">See all · ${a.list.filter(q => q.ok).length} of ${a.list.length}</div></div>`;
    try {
      C3D.fill && C3D.fill(d);
    } catch (e) {
      report(e);
    }
    d.addEventListener('click', () => room());
    d.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        room();
      }
    });
    return true;
  }
  /* window comes before the older shop handler on document, so taps in here never reach it (except the X) */
  addEventListener(
    'click',
    ev => {
      const T = ev.target;
      if (!T.closest) return;
      const root = T.closest('.trs');
      if (!root) return;
      const inShop = st && st.root === root,
        inRoom = rm && rm.root === root;
      if (!inShop && !inRoom) return;
      const h = q => T.closest(q);
      let b;
      if (h('[data-gnshx]')) return;
      ev.stopPropagation();
      if ((b = h('.trs-gift'))) {
        const nx = b.__nx,
          i = b.__i;
        b.remove();
        sfx('tap');
        if (nx) nx();
        else if (i && inShop) {
          stage();
          if (st.live && (i.kind === 'wear' || (i.look && i.look.g === 'win'))) {
            st.live.tb = [-0.05, 1.24];
            st.live.ty = 0;
            st.live.play(i.kind === 'wear' ? 'celebrate' : i.look.d);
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
        if ((b = h('[data-tr]'))) {
          rm.tab = b.dataset.tr;
          sfx('tap');
          roomPaint();
          return;
        }
        if (h('[data-tall]')) {
          rm.all = 1;
          const y = $(root, '.trs-body').scrollTop;
          roomPaint();
          $(root, '.trs-body').scrollTop = y;
          return;
        }
        if ((b = h('[data-ta]'))) {
          detail(b.dataset.ta);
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
        const g = ls('gn-goal-' + me()) === st.sel ? '' : st.sel;
        ls('gn-goal-' + me(), g);
        sfx('tap');
        paint(st.tab === 'you' ? 'keep' : 0);
        return;
      }
      if ((b = h('[data-tc]'))) {
        colour(b.dataset.tc);
        return;
      }
      if (h('[data-tf]')) {
        finish();
        return;
      }
      if (h('[data-tq]')) {
        st.grip = st.grip ? 0 : 1;
        sfx('tap');
        swatches();
        return;
      }
      if ((b = h('[data-tt]'))) {
        st.tab = b.dataset.tt;
        st.ask = '';
        sfx('tap');
        paint(1);
        try {
          b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: RM() ? 'auto' : 'smooth' });
        } catch (e) {
          report(e);
        }
        return;
      }
      if ((b = h('[data-ti]'))) {
        pick(b.dataset.ti);
        return;
      }
      if (h('.trs-view')) {
        const i = S().BY[st.sel];
        if (i && i.kind === 'cel')
          try {
            W().rain(i.id);
          } catch (e) {
            report(e);
          }
        else if (st.live && i && i.look && i.look.g === 'win') st.live.play(i.look.d);
        return;
      }
      if (st.ask) {
        st.ask = '';
        paint();
      }
    },
    true,
  );
  addEventListener(
    'keydown',
    e => {
      if (e.key !== 'Escape') return;
      const r = rm ? rm.root : st && st.root && st.root.isConnected ? st.root : null;
      if (!r) return;
      const g = $(r, '.trs-gift,.trs-cs,.trs-det');
      if (g) {
        g.remove();
        e.stopPropagation();
        return;
      }
      if (rm) {
        roomClose();
        e.stopPropagation();
      }
    },
    true,
  );
  window.TrophyRoom = {
    shop,
    room,
    cardIn,
    em: e => (e === '✅' ? CK : EM[e] ? ic(EM[e], 'trs-e') : e),
  };
})();
