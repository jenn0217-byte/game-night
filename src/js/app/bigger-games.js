/*
 * 3D Mini Golf: the TV's new courses (Sunny Park, Christmas Village, Pirate Cove, Neon Nights, Dino
 * Valley) on this phone. golf3d/page.html is loaded into an iframe as srcdoc (never navigated to, so
 * sw.js can't mistake it for the app page).
 */
/*
 * Lavi Island: island/index.html in an overlay (srcdoc + base, never navigated to, so sw.js can't
 * mistake it for the app page)
 */
/* Shop card on the home screen */
/*
 * Play on the TV: one place for phone games and TV games. The TV server writes its join address to
 * gn/{room}/meta/tv. Only rooms with a TV get the card. Tap = this same window becomes the TV
 * controller (full page, so motion sensors work)
 */
(() => {
  const T = { url: null, st: null, room: null, at: 0, busy: 0, pingAt: 0 };
  /* the TV button in the home row: a green dot when the big screen is on */
  function html() {
    const st = { on: 'TV is ready', wait: 'Turn on the TV', off: 'TV is off' }[T.st] || 'TV';
    return `<button class="hc-d hc-tv ${T.st || ''}" data-act="tv-open"><span class="hc-c">${CONSOLE_ICONS.tv}<i></i></span><b>${st}</b></button>`;
  }
  function paint() {
    const old = document.querySelector('.hc-tv');
    if (!T.url) {
      if (old) old.remove();
      return;
    }
    if (old) {
      old.outerHTML = html();
      return;
    }
    const element = document.querySelector('.hc-dock');
    if (element) element.insertAdjacentHTML('afterbegin', html());
  }
  async function ping() {
    if (!T.url) return;
    T.pingAt = Date.now();
    try {
      const abortController = new AbortController(),
        timer = setTimeout(() => abortController.abort(), 5000);
      const r = await fetch(new URL('/api/health2', T.url).href + '?t=' + Date.now(), {
        cache: 'no-store',
        signal: abortController.signal,
      });
      clearTimeout(timer);
      const j = r.ok ? await r.json() : null;
      T.st = j && j.tvs > 0 ? 'on' : j ? 'wait' : 'off';
    } catch (_) {
      T.st = 'off';
    }
    paint();
  }
  async function load() {
    const room = window.FAMILY_ROOM;
    if (!room || T.busy) return;
    if (T.room === room && Date.now() - T.at < 120000) {
      if (Date.now() - T.pingAt > 30000) ping();
      return;
    }
    T.busy = 1;
    T.at = Date.now();
    if (T.room !== room) {
      T.url = null;
      T.st = null;
    }
    T.room = room;
    try {
      const firebase = window.firebase;
      if (
        firebase &&
        firebase.firestore &&
        firebase.apps &&
        firebase.apps.length &&
        window.firebaseTools &&
        !window.firebaseTools.mock
      ) {
        const d = await firebase.firestore().collection('gn').doc(room).collection('meta').doc('tv').get();
        const u = d.exists ? d.data().url : null;
        T.url = typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : null;
      }
    } catch (error) {
      report(error);
    }
    T.busy = 0;
    paint();
    if (T.url) ping();
  }
  window.TvLink = {
    card: function () {
      setTimeout(load, 0);
      return T.url ? html() : '';
    },
    open: function (k) {
      if (!T.url) return;
      if (T.st === 'off') {
        toast('The TV is off right now. Turn the TV on, then try again.');
        ping();
        return;
      }
      let seat = me === 'p1' || me === 'p2' ? me : null;
      const url = new URL(T.url);
      if (seat) url.searchParams.set('seat', seat);
      url.searchParams.set('from', 'app');
      if (k && /^[a-z0-9]{2,20}$/.test(k)) url.searchParams.set('game', k);
      url.searchParams.set('app', location.origin + location.pathname);
      playSound('start');
      const leave = () => {
        location.href = url.href;
      };
      /* the big screen gets a short-lived pass, only ever at our own address, so nobody logs in twice */
      if (
        window.LaviAcct &&
        LaviAcct.me() &&
        (url.host === 'desktop-hc3g49i.tail317e0f.ts.net' || window.firebaseTools.emuAuth)
      )
        Promise.race([LaviAcct.token(), new Promise((_, no) => setTimeout(no, 4000))])
          .then(pass => {
            if (pass) url.hash = 't=' + pass;
          })
          .catch(() => {})
          .then(leave);
      else leave();
    },
    _T: T,
    _load: load,
  };
  document.addEventListener(
    'click',
    event => {
      const button = event.target.closest && event.target.closest('[data-act="tv-open"]');
      if (!button) return;
      event.stopPropagation();
      event.preventDefault();
      TvLink.open(button.dataset.tvk);
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && T.url) ping();
  });
})();
window.IslandGame = {
  picture: `<svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M4 40c4-7 12-10 20-10s16 3 20 10z" fill="#FFD98A"/>
    <path d="M24 33c-1-7 0-12 3-17" fill="none" stroke="#A9683A" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M27 16c-5-5-11-5-15-1 5-1 10 0 15 1zM27 16c-5 0-10 4-10 10 3-4 6-7 10-10zM27 16c5-5 10-5 14-1-5-1-9 0-14 1zM27 16c5 0 9 3 10 9-3-4-6-6-10-9zM27 16c-2-5-1-8 3-11 0 4-1 7-3 11z" fill="#3FA968"/>
    <circle cx="25.5" cy="18" r="1.9" fill="#7A4A2A"/>
    <circle cx="29" cy="18.6" r="1.9" fill="#7A4A2A"/>
  </svg>`,
  open: async function () {
    try {
      if (document.getElementById('gisl')) return;
      attempt(() => closeModal());
      const element = document.createElement('div');
      element.id = 'gisl';
      element.innerHTML = '<div class="g3dload"><b>Lavi Island</b><span>Getting the island ready…</span></div>';
      document.body.appendChild(element);
      let h = await gamePage('island/index.html');
      const id = me || 'p1',
        cfg = {
          me: id,
          names: { p1: nameHtml('p1'), p2: nameHtml('p2') },
          room: window.FAMILY_ROOM || null,
          key: (window.firebaseTools || {}).apiKey || null,
        };
      attempt(() => {
        const c = CH.get(id);
        cfg.ch = c || {}; // an older or missing character looks as it does in the other games
        cfg.friend = CH.get(other(id)) || {}; // the other player, who may come to the island with their own phone
      });
      const params = new URLSearchParams();
      params.set('cfg', JSON.stringify(cfg));
      params.set('root', window.models3dRoot || new URL('c3d/', location.href).href);
      const base = new URL('island/', location.href).href;
      h = h.replace(
        '<head>',
        '<head><base href="' +
          base +
          '">' +
          (window.islandCardStyle
            ? '<style id="island-card-style">' +
              (window.LaviColors && LaviColors.color
                ? LaviColors.color(window.islandCardStyle)
                : window.islandCardStyle) +
              '<\/style>'
            : '') +
          (window.islandTipsScript ? '<script>' + window.islandTipsScript + '<\/script>' : '') +
          '<script>window.ISL_Q=' +
          JSON.stringify(params.toString()) +
          ';window.models3dRoot=' +
          JSON.stringify(params.get('root')) +
          '<\/script>',
      );
      const box = document.createElement('iframe');
      box.title = 'Lavi Island';
      box.setAttribute('allow', 'autoplay; fullscreen; vibrate');
      box.srcdoc = h;
      element.appendChild(box);
      hideLoadingPage(element, box);
      attempt(() => {
        history.pushState({ gisl: 1 }, '');
        Visit.set('gn-on-island', '1');
      });
    } catch (error) {
      console.error('isl', error);
      IslandGame.close();
      toast('Lavi Island could not load. Check your connection.');
    }
  },
  close: function () {
    attempt(() => IslandLine.close());
    const element = document.getElementById('gisl');
    if (element) element.remove();
    attempt(() => render());
  },
};
addEventListener('message', e => {
  const d = e.data;
  if (!d || !d.isl) return;
  if (d.isl === 'close') {
    if (history.state && history.state.gisl) history.back();
    else IslandGame.close();
  }
});
addEventListener('popstate', () => {
  if (document.getElementById('gisl')) IslandGame.close();
});
document.addEventListener(
  'click',
  event => {
    const button = event.target.closest && event.target.closest('[data-act="isl-open"]');
    if (!button) return;
    event.stopPropagation();
    event.preventDefault();
    playSound('start');
    IslandGame.open();
  },
  true,
);
/*
 * A finished game against the computer on one phone goes into the shared history once, for the person whose phone it
 * is. d = what the game's host.js sent, began = when the game was opened (used when it did not say how long it took).
 */
function realSeat() {
  const s = Saved.get('gn2-real-me');
  if (practice && (s === 'p1' || s === 'p2')) return s;
  return me === 'p1' || me === 'p2' ? me : s;
}
function saveOnePhoneGame(id, type, d, began) {
  const seat = realSeat(),
    end = Date.now(),
    players = d.n || 2;
  if (seat !== 'p1' && seat !== 'p2') return;
  const doc = {
    type: 'tv-vb-' + type,
    tv: true,
    vb: true,
    tv3d: true,
    title: ((G[type] || {}).title || type) + ' vs the computer',
    status: 'done',
    winner: d.tie ? 'tie' : d.win ? seat : 'other',
    pl: [seat],
    n: players,
    bots: Math.max(1, players - 1),
    lvl: String(d.level || 'normal'),
    createdAt: d.ms > 0 ? end - Math.round(d.ms) : began,
    finishedAt: end,
    updatedAt: end,
  };
  // only shown in Stats as the best score, it pays nothing
  if (typeof d.score === 'number' && d.score > 0)
    Object.assign(doc, { points: { [seat]: d.score } }, d.low && { low: true });
  const name = 't3-' + id;
  showWhatItPaid(name);
  if (!store.db || !shared) {
    attempt(() => GameOutbox.later(name, doc));
    return;
  }
  Promise.resolve()
    .then(() => store.db.collection('games').doc(name).set(doc))
    .catch(e => console.warn('one-phone result', e && e.message));
}
/* the coins and the cup, above "Play again" on the game's end page, as soon as both the page and the result are there */
let lookForEndPage = 0;
function showWhatItPaid(name) {
  const until = Date.now() + 15000,
    pill = words =>
      `<span style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:99px;background:#ffe3f0;color:#8a1c55;font:600 14px Fredoka,sans-serif">${words}</span>`;
  clearInterval(lookForEndPage); // only the newest result belongs on the end page
  const look = (lookForEndPage = setInterval(() => {
    if (Date.now() > until) return clearInterval(look);
    const frame = document.querySelector('#tv3d iframe,#g3d iframe,#tn3d iframe'),
      page = frame?.contentDocument?.querySelector('.tvover,.g3over,.tnover'),
      news = page && window.PlayerStats.newsOf(name);
    if (!news) return;
    clearInterval(look);
    page.querySelector('.paid')?.remove();
    const line = page.ownerDocument.createElement('div');
    line.className = 'paid';
    line.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:0 0 4px';
    line.innerHTML =
      pill(Wallet.COINSVG.replace('<svg ', '<svg width="17" height="17" ') + `+${news.coins} coins`) +
      news.more.map(pill).join('');
    const button = page.querySelector('.btn.big');
    (button.closest('.g3row') || button).before(line);
    // no room left on a short phone: over the picture of the players
    const figures = page.querySelector('.tvfig,.g3fig,.tnfig'),
      { top, bottom } = page.getBoundingClientRect();
    if (figures && (top < 0 || bottom > frame.clientHeight)) {
      line.style.cssText += ';position:absolute;top:8px;left:8px;right:8px;z-index:1';
      figures.style.position = 'relative';
      figures.append(line);
    }
  }, 120));
}
window.GolfOnPhone = {
  /* builds its page in an overlay called `id`; with `wait` the game starts when it is picked */
  page(id, { keep, wait } = {}) {
    const overlay = gameOverlay(id, 'Mini Golf', 'Mowing the course…');
    overlay.filled = fillGameOverlay(overlay, {
      folder: 'golf3d/',
      title: 'Mini Golf',
      settingsName: 'G3DQ',
      settings: () => ({ me: me || 'p1', name: nameHtml(me), keep: keep && '1', wait: wait && '1' }),
    });
    return overlay;
  },
  sheetIsOpen: () => ['new-golf', 'vb-with-golf'].includes(ui.modal),
  async open(opt = {}) {
    if (document.getElementById('g3d')) return;
    try {
      const ready = opt.keep ? EarlyGame.drop() : EarlyGame.take('g3d', 'g3d');
      attempt(() => closeModal());
      if (!ready) await this.page('g3d', opt).filled;
      attempt(() => history.pushState({ g3d: 1 }, ''));
    } catch (error) {
      console.error('g3d', error);
      this.close();
      toast('Mini Golf 3D could not load. Check your connection.');
    }
  },
  close: function () {
    const element = document.getElementById('g3d');
    if (element) element.remove();
    attempt(() => render());
  },
};
addEventListener('message', e => {
  const d = e.data;
  if (!d || !d.g3d) return;
  if (d.g3d === 'over')
    saveOnePhoneGame(newId(), 'golf', { ...d, n: d.players, level: d.course, score: d.strokes, low: true }, Date.now());
  if (d.g3d === 'close') {
    if (history.state && history.state.g3d) history.back();
    else GolfOnPhone.close();
  }
});
addEventListener('popstate', () => {
  if (document.getElementById('g3d')) GolfOnPhone.close();
});
document.addEventListener(
  'click',
  event => {
    const button = event.target.closest && event.target.closest('[data-act="g3d-open"]');
    if (!button) return;
    event.stopPropagation();
    event.preventDefault();
    playSound('start');
    GolfOnPhone.open();
  },
  true,
);
{
  addStep(botEngine, 'sheet', (next, ...args) => {
    const [k] = args;
    const h = next(...args);
    if (k !== 'golf') return h;
    const card = `<button class="g3dbig" data-act="g3d-open"><span class="g3dic gic gic-golf"></span><span class="g3dtx"><b>3D Mini Golf</b><small>New courses: Pirate Cove, Neon Nights, Dino Valley, Christmas Village and Sunny Park. Play alone or against the computer.</small></span><i>›</i></button><p class="g3dor">or play classic golf</p>`;
    return h.replace(/(<h2>[^]*?<\/h2>)/, '$1' + card);
  });
}

/*
 * 3D Tennis: the TV's doubles tennis (grass court, everyone's own 3D character, Lavi the ball girl)
 * on this phone. tennis3d/page.html is loaded into an iframe as srcdoc (never navigated to, so sw.js
 * can't mistake it for the app page).
 */
window.TennisOnPhone = {
  /* builds its page in an overlay called `id`; with `wait` the game starts when it is picked */
  page(id, { keep, wait } = {}) {
    const overlay = gameOverlay(id, 'Tennis', 'Rolling out the court…');
    overlay.filled = fillGameOverlay(overlay, {
      folder: 'tennis3d/',
      title: 'Tennis',
      settingsName: 'TN3DQ',
      settings: () => ({ me: me || 'p1', name: nameHtml(me), keep: keep && '1', wait: wait && '1' }),
    });
    return overlay;
  },
  sheetIsOpen: () => ['new-tennis', 'vb-with-tennis'].includes(ui.modal),
  async open(opt = {}) {
    if (document.getElementById('tn3d')) return;
    try {
      const ready = opt.keep ? EarlyGame.drop() : EarlyGame.take('tn3d', 'tn3d');
      attempt(() => closeModal());
      if (!ready) await this.page('tn3d', opt).filled;
      attempt(() => history.pushState({ tn3d: 1 }, ''));
      attempt(() => window.TvLink?._load?.());
    } catch (error) {
      console.error('tn3d', error);
      this.close();
      toast('Tennis could not load. Check your connection.');
    }
  },
  close: function () {
    const element = document.getElementById('tn3d');
    if (element) element.remove();
    attempt(() => render());
  },
};
addEventListener('message', e => {
  const d = e.data;
  if (!d || !d.tn3d) return;
  if (d.tn3d === 'over') saveOnePhoneGame(newId(), 'tennis', { ...d, n: 4 }, Date.now());
  if (d.tn3d === 'close') {
    if (history.state && history.state.tn3d) history.back();
    else TennisOnPhone.close();
  }
  if (d.tn3d === 'tv') {
    const T = window.TvLink && TvLink._T;
    if (T && T.url) {
      TennisOnPhone.close();
      TvLink.open('tvtennis');
    } else {
      toast('Tennis for everyone is on the TV. Turn the TV on, then pick Tennis on the TV card.');
    }
  }
});
addEventListener('popstate', () => {
  if (document.getElementById('tn3d')) TennisOnPhone.close();
});
document.addEventListener(
  'click',
  event => {
    const button = event.target.closest && event.target.closest('[data-act="tn3d-open"]');
    if (!button) return;
    event.stopPropagation();
    event.preventDefault();
    playSound('start');
    TennisOnPhone.open();
  },
  true,
);
{
  addStep(botEngine, 'sheet', (next, ...args) => {
    const [k] = args;
    const h = next(...args);
    if (k !== 'tennis') return h;
    const card = `<button class="g3dbig" data-act="tn3d-open"><span class="g3dic gic gic-ten"></span><span class="g3dtx"><b>3D Tennis</b><small>Doubles on the grass court with your own character. You and a computer partner against two computer players.</small></span><i>›</i></button>`; // 3D only: no classic 2D tennis
    const tv = `<button class="g3dbig tn3dtv" data-act="tv-open" data-tvk="tvtennis"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>Tennis on the TV</b><small>Playing together? Everyone plays on the TV with their phone as the racket.</small></span><i>›</i></button>`;
    const match = h.match(/^([^]*?<h2>[^]*?<\/h2>)/),
      lastIndex = h.lastIndexOf('<button class="link" data-act="close">');
    return match && lastIndex > 0
      ? match[1] + card + tv + h.slice(lastIndex)
      : h.replace(/(<h2>[^]*?<\/h2>)/, '$1' + card);
  });
}

/*
 * these games play the TV's own 3D game on this phone, with your own character, against computer
 * players. tv3d/page.html runs as an iframe srcdoc.
 */
(function () {
  const bigGameOf = {
      bowl: 'tvbowl',
      cornhole: 'tvcorn',
      skee: 'tvskee',
      archery: 'tvarch',
      derby: 'tvderby',
      boxing: 'tvbox',
      flick: 'tvflick',
      qb: 'tvqb',
      soccer: 'retrosoccer',
      bb: 'tvsnow',
      clue: 'tvclue',
      life: 'tvlife',
      trail: 'tvcandy',
      race: 'tvsorry',
      c4: 'tvc4',
      ttt: 'tvttt',
      uttt: 'tvuttt',
      rps: 'tvrps',
      mancala: 'tvmanc',
      ws: 'tvws',
      who: 'tvwho',
      bingo: 'tvbingo',
      fish: 'tvfish',
      mtrain: 'tvdom',
      hang: 'tvhang',
      battle: 'tvsea',
      tanks: 'tanks',
      hockey: 'tvhockey',
      cup: 'tvcup',
      chimney: 'chimney',
      snowman: 'snowman',
      retrobowl: 'retrobowl',
      sled: 'sled',
      tvdarts: 'tvdarts',
      ornament: 'ornament',
      mystery: 'mystery',
    },
    TILE_LEVEL_KEY = 'gn-tile-lv',
    esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  let cur = null;
  const lv = () => {
    return Saved.get(TILE_LEVEL_KEY) || 'normal';
  };
  function page(id, pk, { keep, wait, duel, live } = {}) {
    const title = (G[pk] || {}).title || pk,
      overlay = gameOverlay(id, title, 'Getting the game ready…');
    overlay.filled = fillGameOverlay(overlay, {
      folder: 'tv3d/',
      title,
      settingsName: 'TV3DQ',
      settings: () => ({
        g: bigGameOf[pk],
        lv: duel ? 'normal' : lv(),
        me: live ? me : 'p1',
        keep: keep && '1',
        wait: wait && '1',
        solo: duel && !live && '1',
        duel,
        live: live && (me === 'p1' ? 'host' : 'guest'),
        them: live && nameOf(other(me)),
        look: me || 'p1',
        name: nameOf(me) || 'You',
      }),
    });
    return overlay;
  }
  /* its sheet is open: load behind it */
  function prepare(pk, sheetIsOpen) {
    if (bigGameOf[pk]) EarlyGame.prepare(pk, { sheetIsOpen, page: (id, asked) => page(id, pk, asked) });
  }
  /* a game with the other player is on the screen: its 3D page loads behind it, so Play starts at once */
  const earlyKey = (pk, { duel, live }) => [pk, duel, live ? 'live' : ''].join(':');
  function prepareDuel(pk, asked, stillOpen) {
    EarlyGame.prepare(earlyKey(pk, asked), {
      sheetIsOpen: stillOpen,
      page: (id, opt) => page(id, pk, { ...opt, ...asked }),
    });
  }
  async function open(pk, opt = {}) {
    if (!bigGameOf[pk] || document.getElementById('tv3d')) return;
    try {
      const ready = opt.duel
        ? EarlyGame.take(earlyKey(pk, opt), 'tv3d')
        : opt.keep
          ? EarlyGame.drop()
          : EarlyGame.take(pk, 'tv3d', { level: lv() });
      attempt(() => closeModal());
      if (!ready) await page('tv3d', pk, opt).filled;
      cur = {
        pk,
        tk: bigGameOf[pk],
        id: newId(),
        t: Date.now(),
        duel: opt.duel || null,
      };
      attempt(() => history.pushState({ tv3d: 1 }, ''));
    } catch (error) {
      console.error('tv3d', error);
      close();
      toast('This game could not load. Check your connection.');
    }
  }
  function close() {
    const element = document.getElementById('tv3d');
    LiveMatch.close();
    if (element) element.remove();
    cur = null;
    attempt(() => render());
  }
  function pay(d) {
    if (!cur) return;
    const id = cur.id;
    cur.id = newId(); // the next round is a new record
    saveOnePhoneGame(id, cur.pk, d, cur.t);
    cur.t = Date.now();
  }
  addEventListener('message', e => {
    const d = e.data;
    if (!d || !d.tv3d) return;
    if (d.tv3d === 'over') {
      if (cur && cur.duel) {
        if (!cur.dd) {
          cur.dd = 1;
          try {
            window.TileDuel?.done(cur.duel, d);
          } catch (error) {
            console.error(error);
          }
        }
      } else pay(d);
    }
    if (d.tv3d === 'close') {
      if (history.state && history.state.tv3d) history.back();
      else close();
    }
    if (d.tv3d === 'tv') {
      const pk = cur && cur.pk,
        T = window.TvLink && TvLink._T;
      if (T && T.url) {
        close();
        TvLink.open(bigGameOf[pk]);
      } else {
        toast('Playing together is on the TV. Turn on the TV, then pick the game on the TV card.');
      }
    }
  });
  addEventListener('popstate', () => {
    if (document.getElementById('tv3d')) close();
  });
  document.addEventListener(
    'click',
    event => {
      const button = event.target.closest && event.target.closest('[data-act="tv3d-open"],[data-tile-lv]');
      if (!button) return;
      event.stopPropagation();
      event.preventDefault();
      if (button.dataset.tileLv) {
        Saved.set(TILE_LEVEL_KEY, button.dataset.tileLv);
        button.parentNode
          .querySelectorAll('[data-tile-lv]')
          .forEach(element => element.classList.toggle('on', element === button));
        playSound('tap');
        return;
      }
      playSound('start');
      open(button.dataset.pk);
    },
    true,
  );

  addStep(botEngine, 'sheet', (next, ...args) => {
    const [k] = args;
    const h = next(...args);
    if (!bigGameOf[k]) return h;
    const T = esc((G[k] || {}).title || k),
      L = lv();
    const card = `<button class="g3dbig tile-go" data-act="tv3d-open" data-pk="${k}"><span class="g3dic gic gic-ph"></span><span class="g3dtx"><b>Play on this phone</b><small>Against the computer, with your own character. Wins and losses earn coins.</small></span><i>›</i></button>
   ${
     /^tv(life|candy|bingo|rps)$/.test(bigGameOf[k])
       ? ''
       : `<div class="tile-lv"><span>Computer</span>${[
           ['easy', 'Easy'],
           ['normal', 'Medium'],
           ['hard', 'Hard'],
         ]
           .map(([v, n]) => `<button data-tile-lv="${v}" class="${v === L ? 'on' : ''}">${n}</button>`)
           .join('')}</div>`
   }
   <button class="g3dbig bothtv" data-act="tv-open" data-tvk="${bigGameOf[k]}"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>${T} on the TV</b><small>Playing together? Everyone plays on the TV with their phone.</small></span><i>›</i></button>`;
    const a = h.indexOf('<div class="vbbox"'),
      lastIndex = h.lastIndexOf('<button class="link" data-act="close">');
    if (a < 0 || lastIndex < a) return h.replace(/(<\/h2>)/, '$1' + card);
    return h.slice(0, a) + card + h.slice(lastIndex);
  });
  /* games that start straight away with no sheet (QB Toss, Retro Soccer): starting one opens the 3D game */
  document.addEventListener(
    'click',
    event => {
      const button =
        event.target.closest && event.target.closest('[data-act="new"][data-k="qb"],[data-act="new"][data-k="soccer"]');
      if (!button) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      playSound('start');
      open(button.dataset.k);
    },
    true,
  );
  /* golf: 3D Mini Golf is the only golf now, like Tennis */

  addStep(botEngine, 'sheet', (next, ...args) => {
    const [k] = args;
    const h = next(...args);
    if (k !== 'golf') return h;
    const tv = `<button class="g3dbig bothtv" data-act="tv-open" data-tvk="tvgolf"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>Mini Golf on the TV</b><small>Playing together? Everyone plays on the TV with their phone.</small></span><i>›</i></button>`;
    const a = h.indexOf('<p class="g3dor">'),
      lastIndex = h.lastIndexOf('<button class="link" data-act="close">');
    if (a < 0 || lastIndex < a) return h;
    return h.slice(0, a) + tv + h.slice(lastIndex);
  });
  window.OnePhoneGames = { open, close, prepare, prepareDuel, K: bigGameOf };
})();

/* "Send it" plays the new 3D sports games: each plays alone on their own phone, higher score wins */
(function () {
  if (!window.OnePhoneGames) return;
  const K = OnePhoneGames.K,
    SCORE_GAMES = ['derby', 'skee', 'flick', 'qb'],
    WR = ['bowl', 'cornhole', 'archery'].concat(['boxing']);
  OnePhoneGames.isScoreGame = game => !!K[game.type] && (!!game.t3 || SCORE_GAMES.includes(game.type));
  const T = k => (G[k] || {}).title || k;
  async function done(id, d) {
    const game = (games || []).find(game => game.id === id);
    if (!game || game.status !== 'active') return;
    if (d.live) return liveDone(game, d);
    const sc = Math.max(0, Math.round(+d.score || 0)),
      opponent = other(me),
      result = game.res || {};
    if (result[me]) return;
    const patch = { res: { [me]: { score: sc, at: now() } } };
    if (result[opponent]) {
      patch.status = 'done';
      patch.winner = sc > result[opponent].score ? me : sc < result[opponent].score ? opponent : 'tie';
    } else patch.turn = opponent;
    playSound(result[opponent] ? (patch.winner === me ? 'win' : 'lose') : 'ding');
    try {
      await store.update(game.id, patch);
    } catch (error) {
      console.warn('duel', error && error.message);
    }
    attempt(() => render());
  }
  /* a live match: player 1's phone ran it and writes it down, the other one only if that did not happen */
  async function liveDone(game, d) {
    playSound(d.win ? 'win' : 'lose');
    if (me !== 'p1') await new Promise(wait => setTimeout(wait, 5000));
    if ((games || []).find(one => one.id === game.id)?.status !== 'active') return;
    const at = now(),
      winner = d.tie ? 'tie' : d.win ? me : other(me),
      score = player => ({ score: Math.max(0, Math.round(+d.scores[player] || 0)), at });
    try {
      await store.update(game.id, { status: 'done', winner, live: 1, res: { p1: score('p1'), p2: score('p2') } });
    } catch (error) {
      console.warn('live match', error && error.message);
    }
    attempt(() => render());
  }
  window.TileDuel = { done };
  /* Boxing with nobody's score yet can be fought live, each on their own phone */
  const canBoxLive = game =>
    game.type === 'boxing' && game.status === 'active' && !game.bot && !Object.keys(game.res || {}).length;
  const isInRing = (game, player) => now() - (game.ring?.[player] || 0) < 120000;
  const boxLive = game => {
    if (!store.db) return toast('Boxing live needs you both online');
    playSound('start');
    store.update(game.id, { ring: { [me]: now() } }).catch(() => {});
    OnePhoneGames.open(game.type, { duel: game.id, live: true });
  };
  /* in another part of the app: the other one stands in the ring */
  const told = new Set();
  setInterval(() => {
    if (!me || document.querySelector('#tv3d')) return;
    const game = (games || []).find(one => canBoxLive(one) && isInRing(one, other(me)));
    if (!game || told.has(game.ring[other(me)]) || (route.screen === 'game' && route.id === game.id)) return;
    told.add(game.ring[other(me)]);
    toast(`${nameOf(other(me))} is in the ring! Open Boxing to fight.`);
  }, 2000);
  const play = game => {
    if (!game || game.status !== 'active' || (game.res && game.res[me])) return false;
    playSound('start');
    OnePhoneGames.open(game.type, { duel: game.id });
    return true;
  };
  /* the arcade-style ones: their own Play button opens the 3D game */
  document.addEventListener(
    'click',
    event => {
      const button = event.target.closest && event.target.closest('[data-act]');
      if (!button) return;
      const act = button.dataset.act;
      let game = null;
      attempt(() => (game = cur()));
      if (!game) return;
      if (act === 'box-live' && canBoxLive(game)) {
        event.stopImmediatePropagation();
        event.preventDefault();
        return boxLive(game);
      }
      if (
        (act === 'tile-duel-play' && game.t3) ||
        (SCORE_GAMES.includes(game.type) && act === game.type + '-play' && K[game.type])
      ) {
        if (play(game)) {
          event.stopImmediatePropagation();
          event.preventDefault();
        }
      }
    },
    true,
  );
  /* its page is open and it is this phone's go: the 3D game loads behind it, so it starts at once */
  const canStart = game => !!game && game.status === 'active' && !game.bot && !(game.res && game.res[me]);
  function loadEarly(game) {
    if (!canStart(game)) return;
    const live = canBoxLive(game),
      stillOpen = () => {
        const open = cur();
        return canStart(open) && open.id === game.id && canBoxLive(open) === live && !ARS?.on;
      };
    setTimeout(() => stillOpen() && OnePhoneGames.prepareDuel(game.type, { duel: game.id, live }, stillOpen), 350);
  }
  for (const k of SCORE_GAMES)
    if (G[k] && K[k])
      addStep(G[k], 'after', (next, ...args) => {
        loadEarly(args[0]);
        return next(...args);
      });
  /* Bowling, Cornhole, Archery: new games are score duels with the 3D game */
  const best = (r, p) => (r[p] ? `<b>${Number(r[p].score).toLocaleString()}</b>` : '<i>not yet</i>');
  const D = {
    myMove: game => game.status === 'active' && !(game.res && game.res[me]),
    sub: game => {
      const result = game.res || {},
        opponent = other(me);
      return result[me] && result[opponent]
        ? `${result[me].score} to ${result[opponent].score}`
        : result[opponent]
          ? `${nameOf(opponent)} scored ${result[opponent].score}. Your go!`
          : result[me]
            ? `You scored ${result[me].score}. Waiting for ${nameOf(opponent)}`
            : canBoxLive(game)
              ? isInRing(game, opponent)
                ? `${nameOf(opponent)} is in the ring!`
                : 'Box each other live'
              : 'Same game for both. Higher score wins';
    },
    resLine: game => {
      const result = game.res || {},
        winner = game.winner,
        l = winner === 'p1' ? 'p2' : 'p1';
      return result[winner] && result[l] ? `${result[winner].score} – ${result[l].score}` : '';
    },
    view(game) {
      const type = game.type,
        result = game.res || {},
        opponent = other(me),
        act = game.status === 'active',
        live = canBoxLive(game);
      let msg;
      if (game.status === 'done')
        msg =
          game.winner === 'tie' ? 'It’s a tie!' : game.winner === me ? 'You won!' : `${esc(nameOf(game.winner))} won!`;
      else if (result[me]) msg = `Waiting for ${esc(nameOf(opponent))} to play`;
      else if (result[opponent])
        msg = `${esc(nameOf(opponent))} scored ${Number(result[opponent].score).toLocaleString()}. Beat it!`;
      else if (live)
        msg = isInRing(game, opponent) ? `${esc(nameOf(opponent))} is in the ring!` : 'You two, in one ring.';
      else msg = 'Same game for both of you. Higher score wins.';
      return `${head(T(type))}<div class="tsc arcsc${game.status === 'active' && result[me] ? ' waiting' : ''}" style="--ac1:#F2559A;--ac2:#C2337A"><div class="thud">${ticTacToePlayerBadge(me, 'You', '', !result[me] && act, '')}<div class="tmid"><span class="tcap${!result[me] && act ? ' go' : ''}">${game.status === 'done' ? 'Final' : live ? 'Live' : result[me] ? 'Done' : 'Your go'}</span><small class="tnote">${msg}</small></div>${ticTacToePlayerBadge(opponent, nameHtml(opponent), '', !result[opponent] && act, '')}</div>
    ${game.status === 'done' ? resultPanel(game, { title: T(type) }, result, opponent, msg) : `<div class="arccard ac2"><div class="acburst"></div>${window.arcadeBest ? arcadeBest(type, T(type)) : `<h3>${esc(T(type))}</h3>`}<p class="acblurb">${live ? 'Box each other at the same moment, each on your own phone.' : type === 'boxing' ? 'You each fight the same computer boxer.' : 'You each play it on your own phone.'}</p>${(window.arcadeHowTo && arcadeHowTo(type)) || ''}`}
    <div class="arcsc2"><div class="${game.winner === me ? 'w' : ''}">${window.arcadeFirst && game.status !== 'done' ? arcadeFirst(me) : ''}<span>You</span>${best(result, me)}</div><div class="${game.winner === opponent ? 'w' : ''}">${window.arcadeFirst && game.status !== 'done' ? arcadeFirst(opponent) : ''}<span>${esc(nameOf(opponent))}</span>${best(result, opponent)}</div></div>
    ${live ? `<button class="btn arcplay" data-act="box-live">Box ${esc(nameOf(opponent))} live</button><button class="link box-apart" data-act="tile-duel-play">Not at the same time? Each box the computer</button>` : act && !result[me] ? `<button class="btn arcplay" data-act="tile-duel-play">▶ Play</button>` : game.status === 'done' ? `<div class="tfoot">${rematchButton(game, `<button class="btn" data-act="tile-duel-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>` : waitingFoot(game)}</div></div>`;
    },
    after(game) {
      attempt(() => showRematchToast(game));
      loadEarly(game);
      const element = document.querySelector('#view .tsc.arcsc');
      if (element) {
        const viewport = window.visualViewport,
          vh = viewport ? viewport.height : innerHeight,
          top = element.getBoundingClientRect().top,
          /* an iPhone keeps a strip at the bottom free */
          free = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
        element.style.minHeight = Math.max(300, Math.floor(vh - top - free)) + 'px';
      }
    },
  };
  for (const k of WR) {
    const o = G[k];
    if (!o || !K[k]) continue;
    for (const m of ['view', 'after', 'myMove', 'sub', 'resLine', 'busy', 'holdTurn']) {
      addStep(o, m, (next, ...args) => {
        const [game] = args;
        if (game && game.t3) return D[m] ? D[m](game) : m === 'busy' || m === 'holdTurn' ? false : undefined;
        return next(...args);
      });
    }
    addStep(o, 'act', async (next, action, t, game) => {
      if (game && game.t3) {
        if (action === 'tile-duel-again') {
          await startRematch(game, () => o.start());
          return;
        }
        if (action === 'tile-duel-play') {
          play(game);
          return;
        }
        return;
      }
      return next(action, t, game);
    });
    o.start = async function () {
      await create(base(k, { t3: 1, res: {}, turn: me }));
    };
    attempt(() => NO_SHEET_GAMES.add(k));
  }
})();

/* a game where both people are done always gets its result */
(function () {
  const isNumber = score => typeof score === 'number' && isFinite(score);
  const fin = (a, b, low) => ({ status: 'done', winner: a === b ? 'tie' : (low ? a < b : a > b) ? 'p1' : 'p2' });
  const look = game => {
    if (!game || (game.bot && game.status === 'done')) return null;
    if (game.type === 'wordle' && game.status === 'setting' && game.secret && game.secret.p1 && game.secret.p2)
      return { status: 'active' };
    /* Candy Land: both picked a pawn at the same moment. One phone draws who goes first, and two of the same colour are split */
    if (game.type === 'trail' && game.status === 'setup' && game.pawn && game.pawn.p1 != null && game.pawn.p2 != null) {
      const fd = candyFirstDraw(),
        q = { status: 'active', turn: fd.first, fd, one: 1 };
      if (game.pawn.p1 === game.pawn.p2) q.pawn = { p2: (game.pawn.p1 + 1) % CANDY_PAWN.length };
      return q;
    }
    /* Clue: both picked a suspect at the same moment */
    if (game.type === 'clue' && game.status === 'setup' && game.who && game.who.p1 && game.who.p2) {
      const a = +game.who.p1.slice(1);
      let b = +game.who.p2.slice(1);
      const q = { status: 'active', one: 1 };
      if (a === b) {
        b = (a + 1) % game.cats.s.length;
        q.who = { p2: 's' + b };
      }
      q.turn = a < b ? 'p1' : 'p2';
      return q;
    }
    if (game.status !== 'active' || game.solo) return null;
    const result = game.res;
    if (result && result.p1 && result.p2 && isNumber(result.p1.score) && isNumber(result.p2.score))
      return fin(result.p1.score, result.p2.score);
    if (game.type === 'hoops') {
      if (game.hv) {
        const R = hoopResults(game),
          n = game.nr || HOOP_VIEW.NR;
        if ((R.p1 || []).length >= n && (R.p2 || []).length >= n)
          return fin(hoopTotal(game, 'p1'), hoopTotal(game, 'p2'));
      } else {
        const scores = game.scores || {};
        if (isNumber(scores.p1) && isNumber(scores.p2)) return fin(scores.p1, scores.p2);
      }
    }
    if (game.type === 'golf' && game.gv) {
      const n = golfHolesIn(game);
      if (golfHolesDone(game, 'p1') >= n && golfHolesDone(game, 'p2') >= n)
        return fin(golfTotal(game, 'p1'), golfTotal(game, 'p2'), 1);
    }
    return null;
  };
  const seen = {};

  setInterval(() => {
    if (!me) return;
    for (const game of games || []) {
      const p = look(game);
      if (!p) {
        delete seen[game.id];
        continue;
      }
      // wait one look: the normal save may still be on its way
      const n = (seen[game.id] = (seen[game.id] || 0) + 1);
      const at = p.one && me !== 'p1' ? 5 : 2;
      delete p.one;
      if (n === at || n % 20 === 0) store.update(game.id, p).catch(() => {});
    }
  }, 1500);
})();

/* phone: both Draw games play on this phone too */
(function T(n) {
  if (!window.OnePhoneGames || !window.PhoneOrTv) {
    if (n < 200) setTimeout(() => T(n + 1), 50);
    return;
  }
  const K = OnePhoneGames.K;
  K.dg = 'tvdg';
  K.draw = 'draw';
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  PhoneOrTv.P2T.dg = 'tvdg';
  PhoneOrTv.T2P.tvdg = 'dg';

  addStep(PhoneOrTv, 'phone', (next, ...args) => {
    const [tk] = args;
    if (tk === 'draw') {
      playSound('start');
      OnePhoneGames.open('draw');
      return;
    }
    if (tk === 'tvdg') {
      OnePhoneGames.open('dg');
      return;
    }
    return next(...args);
  });
  let pass = false;
  window.addEventListener(
    'click',
    event => {
      const button = event.target.closest && event.target.closest('[data-act="new"][data-k="dg"]');
      if (!button || pass) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      const old = document.querySelector('.bothsh');
      if (old) old.remove();
      const T = esc((G.dg || {}).title || 'Doodle Duo'),
        element = document.createElement('div');
      element.className = 'bothsh';
      let who = '';
      attempt(() => (who = nameOf(other(me || 'p1'))));
      element.innerHTML = `<div class="bsin" role="dialog" aria-modal="true"><h3>${T}</h3>
   <button class="g3dbig" data-dg="send"><span class="g3dic gic gic-send"></span><span class="g3dtx"><b>Send it${who ? ' to ' + esc(who) : ''}</b><small>Take turns on your own phones.</small></span><i>›</i></button>
   <button class="g3dbig" data-dg="ph"><span class="g3dic gic gic-ph"></span><span class="g3dtx"><b>Play on this phone</b><small>You and a computer partner take turns drawing and guessing. Wins and losses earn coins.</small></span><i>›</i></button>
   <button class="g3dbig bothtv" data-dg="tv"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>${T} on the TV</b><small>Playing together? Draw on your phone, everyone watches it on the TV.</small></span><i>›</i></button>
   <button class="link" data-dg="x">Cancel</button></div>`;
      element.addEventListener('click', event => {
        const target = event.target.closest('[data-dg]');
        if (event.target === element) {
          element.remove();
          return;
        }
        if (!target) return;
        const a = target.dataset.dg;
        element.remove();
        if (a === 'ph') {
          playSound('start');
          OnePhoneGames.open('dg');
        } else if (a === 'send') {
          pass = true;
          try {
            button.click();
          } finally {
            pass = false;
          }
        } else if (a === 'tv') {
          const TT = window.TvLink && TvLink._T;
          if (TT && TT.url) TvLink.open('tvdg');
          else {
            toast('Playing together is on the TV. Turn on the TV, then pick the game on the TV card.');
          }
        }
      });
      document.body.appendChild(element);
      playSound('tap');
    },
    true,
  );
})(0);

{
  around(renderModal, (next, ...args) => {
    if (ui.modal && ui.modal.startsWith('vb-with-')) {
      const element = $('#modal'),
        k = ui.modal.slice(8);
      if (!G[k] || !botEngine.can(k)) {
        closeModal();
        return;
      }
      const HH = `<div class="sheet shnew shvb" role="dialog" aria-modal="true">${botEngine.sheet(k)}</div>`;
      if (!(window.GamePreload && GamePreload.show && GamePreload.show(element, HH))) element.innerHTML = HH;
      element.hidden = false;
      return;
    }
    const out = next(...args);
    attempt(() => {
      if (botEngine.pend && ui.modal === 'new-' + botEngine.pend.k) {
        const element = document.querySelector('#modal .sheet h2');
        if (element && !element.querySelector('.vbtag'))
          element.insertAdjacentHTML(
            'beforeend',
            ` <span class="vbtag">vs the computer${G[botEngine.pend.k] && botEngine.B[botEngine.pend.k] && botEngine.B[botEngine.pend.k].lv === false ? '' : ' · ' + botEngine.lvName(botEngine.pend.lvl)}</span>`,
          );
      }
    });
    return out;
  });
}

/* the sheets of Mini Golf, Tennis and every game that says "Play on this phone" */
around(renderModal, (next, ...args) => {
  const shown = next(...args);
  setTimeout(() => {
    if (GolfOnPhone.sheetIsOpen()) EarlyGame.prepare('g3d', GolfOnPhone);
    else if (TennisOnPhone.sheetIsOpen()) EarlyGame.prepare('tn3d', TennisOnPhone);
    else {
      const playHere = () => $('#modal:not([hidden]) [data-act="tv3d-open"]')?.dataset.pk,
        picked = playHere();
      if (picked) OnePhoneGames.prepare(picked, () => playHere() === picked);
    }
  }, 350); // once the sheet stands
  return shown;
});
