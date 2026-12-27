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
function gnShopCard() {
  const n = GNWAL.left ? GNWAL.left() : 0;
  return `<button class="gnshoprow" data-gnshop="1" aria-label="Shop, ${n} coins to spend"><span class="gnshic">${GNWAL.COINSVG || ''}</span><span class="gnshtx"><b>Shop <em class="gnshnew">NEW</em></b><small><span class="gnshc">${Number(n).toLocaleString('en-US')} coins to spend</span> · hats, outfits, shoes, balls, karts and more</small></span><i>›</i></button>`;
}
/*
 * Play on the TV: one place for phone games and TV games. The TV server writes its join address to
 * gn/{room}/meta/tv. Only rooms with a TV get the card. Tap = this same window becomes the TV
 * controller (full page, so motion sensors work)
 */
(() => {
  const T = { url: null, st: null, room: null, at: 0, busy: 0, pingAt: 0 };
  function stTxt() {
    return T.st === 'on'
      ? '<span class="tvst on">● TV is ready</span>'
      : T.st === 'wait'
        ? '<span class="tvst wait">● Turn on the TV screen</span>'
        : T.st === 'off'
          ? '<span class="tvst off">● TV is off right now</span>'
          : '<span class="tvst">Checking the TV…</span>';
  }
  function html() {
    return `<div class="tvwrap"><button class="tvbig${T.st === 'off' ? ' off' : ''}" data-act="tv-open"><span class="tvic gic gic-tv"></span><span class="tvtx"><b>Join the TV</b><small>Open the big screen and join the game that's on. ${stTxt()}</small></span><i>›</i></button></div>`;
  }
  function paint() {
    const old = document.querySelector('.tvwrap');
    if (!T.url) {
      if (old) old.remove();
      return;
    }
    if (old) {
      old.outerHTML = html();
      return;
    }
    const at = document.querySelector('.gnhi');
    if (at && homeOn()) at.insertAdjacentHTML('afterend', html());
  }
  function homeOn() {
    try {
      return homeTab === 'play' && !practice;
    } catch (_) {
      return false;
    }
  }
  async function ping() {
    if (!T.url) return;
    T.pingAt = Date.now();
    try {
      const ac = new AbortController(),
        to = setTimeout(() => ac.abort(), 5000);
      const r = await fetch(new URL('/api/health2', T.url).href + '?t=' + Date.now(), {
        cache: 'no-store',
        signal: ac.signal,
      });
      clearTimeout(to);
      const j = r.ok ? await r.json() : null;
      T.st = j && j.tvs > 0 ? 'on' : j ? 'wait' : 'off';
    } catch (_) {
      T.st = 'off';
    }
    paint();
  }
  async function load() {
    const room = window.GN_ROOM;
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
      const F = window.firebase;
      if (F && F.firestore && F.apps && F.apps.length && window.GN_FB && !window.GN_FB.mock) {
        const d = await F.firestore().collection('gn').doc(room).collection('meta').doc('tv').get();
        const u = d.exists ? d.data().url : null;
        T.url = typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : null;
      }
    } catch (e) {
      report(e);
    }
    T.busy = 0;
    paint();
    if (T.url) ping();
  }
  window.GNTV = {
    card: function () {
      setTimeout(load, 0);
      return T.url ? html() : '';
    },
    open: function (k) {
      if (!T.url) return;
      if (T.st === 'off') {
        try {
          toast('The TV is off right now. Turn the TV on, then try again.');
        } catch (e) {
          report(e);
        }
        ping();
        return;
      }
      let seat = null;
      try {
        seat = me === 'p1' || me === 'p2' ? me : null;
      } catch (e) {
        report(e);
      }
      const u = new URL(T.url);
      if (seat) u.searchParams.set('seat', seat);
      u.searchParams.set('from', 'app');
      if (k && /^[a-z0-9]{2,20}$/.test(k)) u.searchParams.set('game', k);
      u.searchParams.set('app', location.origin + location.pathname);
      try {
        gnSfx('start');
      } catch (e) {
        report(e);
      }
      const leave = () => {
        location.href = u.href;
      };
      /* the big screen gets a short-lived pass, only ever at our own address, so nobody logs in twice */
      if (window.LaviAcct && LaviAcct.me() && (u.host === 'desktop-hc3g49i.tail317e0f.ts.net' || window.GN_FB.emuAuth))
        Promise.race([LaviAcct.token(), new Promise((_, no) => setTimeout(no, 4000))])
          .then(pass => {
            if (pass) u.hash = 't=' + pass;
          })
          .catch(() => {})
          .then(leave);
      else leave();
    },
    _T: T,
    _load: load,
    _paint: () => {
      paint();
      ping();
    },
  };
  document.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('[data-act="tv-open"]');
      if (!b) return;
      e.stopPropagation();
      e.preventDefault();
      GNTV.open(b.dataset.tvk);
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && T.url) ping();
  });
})();
window.GNISL = {
  picture: `<svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M4 40c4-7 12-10 20-10s16 3 20 10z" fill="#FFD98A"/>
    <path d="M24 33c-1-7 0-12 3-17" fill="none" stroke="#A9683A" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M27 16c-5-5-11-5-15-1 5-1 10 0 15 1zM27 16c-5 0-10 4-10 10 3-4 6-7 10-10zM27 16c5-5 10-5 14-1-5-1-9 0-14 1zM27 16c5 0 9 3 10 9-3-4-6-6-10-9zM27 16c-2-5-1-8 3-11 0 4-1 7-3 11z" fill="#3FA968"/>
    <circle cx="25.5" cy="18" r="1.9" fill="#7A4A2A"/>
    <circle cx="29" cy="18.6" r="1.9" fill="#7A4A2A"/>
  </svg>`,
  card: function () {
    return `<button class="islrow" data-act="isl-open"><span class="islic">${this.picture}</span><span class="isltx"><b>Lavi Island</b></span><i>›</i></button>`;
  },
  open: async function () {
    try {
      if (document.getElementById('gisl')) return;
      try {
        closeModal();
      } catch (e) {
        report(e);
      }
      const o = document.createElement('div');
      o.id = 'gisl';
      o.innerHTML = '<div class="g3dload"><b>Lavi Island</b><span>Rowing over…</span></div>';
      document.body.appendChild(o);
      let h = await fetch('island/index.html', { cache: 'no-cache' }).then(r => {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      });
      const id = me || 'p1',
        cfg = {
          me: id,
          names: { p1: nm('p1'), p2: nm('p2') },
          room: window.GN_ROOM || null,
          key: (window.GN_FB || {}).apiKey || null,
        };
      try {
        const c = CH.get(id);
        if (c && c.c3) cfg.ch = c;
      } catch (e) {
        report(e);
      }
      const q = new URLSearchParams();
      q.set('cfg', JSON.stringify(cfg));
      q.set('root', window.GN3D_ROOT || new URL('c3d/', location.href).href);
      q.set('re', new URL('island/vendor/RoomEnvironment.js', location.href).href);
      const base = new URL('island/', location.href).href;
      h = h.replace(
        '<head>',
        '<head><base href="' +
          base +
          '">' +
          (window.islandCardStyle
            ? '<style id="island-card-style">' +
              (window.LTHEME && LTHEME.color ? LTHEME.color(window.islandCardStyle) : window.islandCardStyle) +
              '<\/style>'
            : '') +
          (window.islandTipsScript ? '<script>' + window.islandTipsScript + '<\/script>' : '') +
          '<script>window.ISL_Q=' +
          JSON.stringify(q.toString()) +
          ';window.GN3D_ROOT=' +
          JSON.stringify(q.get('root')) +
          '<\/script>',
      );
      const f = document.createElement('iframe');
      f.title = 'Lavi Island';
      f.setAttribute('allow', 'autoplay; fullscreen; vibrate');
      f.srcdoc = h;
      o.appendChild(f);
      f.addEventListener('load', () => {
        const l = o.querySelector('.g3dload');
        if (l) setTimeout(() => l.remove(), 900);
      });
      try {
        history.pushState({ gisl: 1 }, '');
      } catch (e) {
        report(e);
      }
    } catch (e) {
      console.error('isl', e);
      GNISL.close();
      try {
        toast('Lavi Island could not load. Check your connection.');
      } catch (e) {
        report(e);
      }
    }
  },
  close: function () {
    const o = document.getElementById('gisl');
    if (o) o.remove();
    try {
      render();
    } catch (e) {
      report(e);
    }
  },
};
addEventListener('message', e => {
  const d = e.data;
  if (!d || !d.isl) return;
  if (d.isl === 'close') {
    if (history.state && history.state.gisl) history.back();
    else GNISL.close();
  }
});
addEventListener('popstate', () => {
  if (document.getElementById('gisl')) GNISL.close();
});
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-act="isl-open"]');
    if (!b) return;
    e.stopPropagation();
    e.preventDefault();
    try {
      gnSfx('start');
    } catch (e) {
      report(e);
    }
    GNISL.open();
  },
  true,
);
window.GNG3D = {
  open: async function (opt) {
    try {
      if (document.getElementById('g3d')) return;
      try {
        closeModal();
      } catch (e) {
        report(e);
      }
      const o = document.createElement('div');
      o.id = 'g3d';
      o.innerHTML = '<div class="g3dload"><b>Mini Golf</b><span>Mowing the course…</span></div>';
      document.body.appendChild(o);
      let h = await fetch('golf3d/page.html', { cache: 'no-cache' }).then(r => {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      });
      const q = new URLSearchParams();
      try {
        q.set('me', me || 'p1');
        q.set('name', (typeof nm === 'function' ? nm(me) : '') || '');
        if (opt && opt.keep) q.set('keep', '1');
      } catch (e) {
        report(e);
      }
      const base = new URL('golf3d/', location.href).href;
      h = h.replace(
        '<head>',
        '<head><base href="' + base + '"><script>window.G3DQ=' + JSON.stringify(q.toString()) + '<\/script>',
      );
      const f = document.createElement('iframe');
      f.title = 'Mini Golf';
      f.setAttribute('allow', 'autoplay; fullscreen');
      f.srcdoc = h;
      o.appendChild(f);
      f.addEventListener('load', () => {
        const l = o.querySelector('.g3dload');
        if (l) setTimeout(() => l.remove(), 600);
      });
      try {
        history.pushState({ g3d: 1 }, '');
      } catch (e) {
        report(e);
      }
    } catch (e) {
      console.error('g3d', e);
      GNG3D.close();
      try {
        toast('Mini Golf 3D could not load. Check your connection.');
      } catch (e) {
        report(e);
      }
    }
  },
  close: function () {
    const o = document.getElementById('g3d');
    if (o) o.remove();
    try {
      render();
    } catch (e) {
      report(e);
    }
  },
};
addEventListener('message', e => {
  const d = e.data;
  if (!d || !d.g3d) return;
  if (d.g3d === 'close') {
    if (history.state && history.state.g3d) history.back();
    else GNG3D.close();
  }
});
addEventListener('popstate', () => {
  if (document.getElementById('g3d')) GNG3D.close();
});
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-act="g3d-open"]');
    if (!b) return;
    e.stopPropagation();
    e.preventDefault();
    try {
      gnSfx('start');
    } catch (e) {
      report(e);
    }
    GNG3D.open();
  },
  true,
);
{
  const vs0 = VB.sheet;
  VB.sheet = function (k) {
    const h = vs0.apply(this, arguments);
    if (k !== 'golf') return h;
    const card = `<button class="g3dbig" data-act="g3d-open"><span class="g3dic gic gic-golf"></span><span class="g3dtx"><b>3D Mini Golf</b><small>New courses: Pirate Cove, Neon Nights, Dino Valley, Christmas Village and Sunny Park. Play alone or against the computer.</small></span><i>›</i></button><p class="g3dor">or play classic golf</p>`;
    return h.replace(/(<h2>[^]*?<\/h2>)/, '$1' + card);
  };
}

/*
 * 3D Tennis: the TV's doubles tennis (grass court, everyone's own 3D character, Lavi the ball girl)
 * on this phone. tennis3d/page.html is loaded into an iframe as srcdoc (never navigated to, so sw.js
 * can't mistake it for the app page).
 */
window.GNTN3D = {
  open: async function () {
    try {
      if (document.getElementById('tn3d')) return;
      try {
        closeModal();
      } catch (e) {
        report(e);
      }
      const o = document.createElement('div');
      o.id = 'tn3d';
      o.innerHTML = '<div class="g3dload"><b>Tennis</b><span>Rolling out the court…</span></div>';
      document.body.appendChild(o);
      let h = await fetch('tennis3d/page.html', { cache: 'no-cache' }).then(r => {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      });
      const q = new URLSearchParams();
      try {
        q.set('me', me || 'p1');
        q.set('name', (typeof nm === 'function' ? nm(me) : '') || '');
      } catch (e) {
        report(e);
      }
      const base = new URL('tennis3d/', location.href).href;
      h = h.replace(
        '<head>',
        '<head><base href="' + base + '"><script>window.TN3DQ=' + JSON.stringify(q.toString()) + '<\/script>',
      );
      const f = document.createElement('iframe');
      f.title = 'Tennis';
      f.setAttribute('allow', 'autoplay; fullscreen');
      f.srcdoc = h;
      o.appendChild(f);
      f.addEventListener('load', () => {
        const l = o.querySelector('.g3dload');
        if (l) setTimeout(() => l.remove(), 900);
      });
      try {
        history.pushState({ tn3d: 1 }, '');
      } catch (e) {
        report(e);
      }
      try {
        window.GNTV && GNTV._load && GNTV._load();
      } catch (e) {
        report(e);
      }
    } catch (e) {
      console.error('tn3d', e);
      GNTN3D.close();
      try {
        toast('Tennis could not load. Check your connection.');
      } catch (e) {
        report(e);
      }
    }
  },
  close: function () {
    const o = document.getElementById('tn3d');
    if (o) o.remove();
    try {
      render();
    } catch (e) {
      report(e);
    }
  },
};
addEventListener('message', e => {
  const d = e.data;
  if (!d || !d.tn3d) return;
  if (d.tn3d === 'close') {
    if (history.state && history.state.tn3d) history.back();
    else GNTN3D.close();
  }
  if (d.tn3d === 'tv') {
    const T = window.GNTV && GNTV._T;
    if (T && T.url) {
      GNTN3D.close();
      GNTV.open('tvtennis');
    } else {
      try {
        toast('Tennis for everyone is on the TV. Turn the TV on, then pick Tennis on the TV card.');
      } catch (e) {
        report(e);
      }
    }
  }
});
addEventListener('popstate', () => {
  if (document.getElementById('tn3d')) GNTN3D.close();
});
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-act="tn3d-open"]');
    if (!b) return;
    e.stopPropagation();
    e.preventDefault();
    try {
      gnSfx('start');
    } catch (e) {
      report(e);
    }
    GNTN3D.open();
  },
  true,
);
{
  const vs1 = VB.sheet;
  VB.sheet = function (k) {
    const h = vs1.apply(this, arguments);
    if (k !== 'tennis') return h;
    const card = `<button class="g3dbig" data-act="tn3d-open"><span class="g3dic gic gic-ten"></span><span class="g3dtx"><b>3D Tennis</b><small>Doubles on the grass court with your own character. You and a computer partner against two computer players.</small></span><i>›</i></button>`; /* 3D only: no classic 2D tennis */
    const tv = `<button class="g3dbig tn3dtv" data-act="tv-open" data-tvk="tvtennis"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>Tennis on the TV</b><small>Playing together? Everyone plays on the TV with their phone as the racket.</small></span><i>›</i></button>`;
    const m = h.match(/^([^]*?<h2>[^]*?<\/h2>)/),
      c = h.lastIndexOf('<button class="link" data-act="close">');
    return m && c > 0 ? m[1] + card + tv + h.slice(c) : h.replace(/(<h2>[^]*?<\/h2>)/, '$1' + card);
  };
}

/*
 * these games play the TV's own 3D game on this phone, with your own character, against computer
 * players. tv3d/page.html runs as an iframe srcdoc.
 */
(function () {
  const K = {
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
    },
    LVK = 'gn-tile-lv',
    esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  let cur = null;
  const lv = () => {
    try {
      return localStorage.getItem(LVK) || 'normal';
    } catch (_) {
      return 'normal';
    }
  };
  const realSeat = () => {
    let s = null;
    try {
      s = localStorage.getItem('gn2-real-me');
    } catch (e) {
      report(e);
    }
    try {
      if (practice && (s === 'p1' || s === 'p2')) return s;
      return me === 'p1' || me === 'p2' ? me : s;
    } catch (_) {
      return s;
    }
  };
  async function open(pk, opt) {
    opt = opt || {};
    try {
      if (document.getElementById('tv3d')) return;
      const tk = K[pk];
      if (!tk) return;
      try {
        closeModal();
      } catch (e) {
        report(e);
      }
      const T = (G[pk] || {}).title || pk,
        o = document.createElement('div');
      o.id = 'tv3d';
      o.innerHTML = '<div class="g3dload"><b>' + esc(T) + '</b><span>Getting the game ready…</span></div>';
      document.body.appendChild(o);
      let h = await fetch('tv3d/page.html', { cache: 'no-cache' }).then(r => {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      });
      const q = new URLSearchParams();
      q.set('g', tk);
      q.set('lv', opt.duel ? 'normal' : lv());
      q.set('me', 'p1');
      if (opt.keep) q.set('keep', '1');
      if (opt.duel) {
        q.set('solo', '1');
        q.set('duel', opt.duel);
      }
      try {
        q.set('look', me || 'p1');
        q.set('name', nameOf(me) || 'You');
      } catch (e) {
        report(e);
      }
      const base = new URL('tv3d/', location.href).href;
      h = h.replace(
        '<head>',
        '<head><base href="' + base + '"><script>window.TV3DQ=' + JSON.stringify(q.toString()) + '<\/script>',
      );
      const f = document.createElement('iframe');
      f.title = T;
      f.setAttribute('allow', 'autoplay; fullscreen');
      f.srcdoc = h;
      o.appendChild(f);
      f.addEventListener('load', () => {
        const l = o.querySelector('.g3dload');
        if (l) setTimeout(() => l.remove(), 900);
      });
      cur = {
        pk,
        tk,
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        t: Date.now(),
        duel: opt.duel || null,
      };
      try {
        history.pushState({ tv3d: 1 }, '');
      } catch (e) {
        report(e);
      }
    } catch (e) {
      console.error('tv3d', e);
      close();
      try {
        toast('This game could not load. Check your connection.');
      } catch (e) {
        report(e);
      }
    }
  }
  function close() {
    const o = document.getElementById('tv3d');
    if (o) o.remove();
    cur = null;
    try {
      render();
    } catch (e) {
      report(e);
    }
  }
  function pay(d) {
    if (!cur || cur.paid) return;
    const D = store && store.db;
    let sh = false;
    try {
      sh = !!shared;
    } catch (e) {
      report(e);
    }
    const rs = realSeat(),
      g = cur,
      t = Date.now();
    g.paid = 1;
    const id = g.id;
    g.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    g.paid = 0; /* next round = new record */
    const doc = {
      type: 'tv-vb-' + g.pk,
      tv: true,
      vb: true,
      tv3d: true,
      title: ((G[g.pk] || {}).title || g.pk) + ' vs the computer',
      status: 'done',
      winner: d.tie ? 'tie' : d.win ? rs : 'other',
      pl: [rs],
      n: d.n || 2,
      bots: Math.max(1, (d.n || 2) - 1),
      lvl: String(d.level || 'normal'),
      createdAt: g.t,
      finishedAt: t,
      updatedAt: t,
    };
    g.t = t;
    window.__tv3dlast = doc;
    if (rs !== 'p1' && rs !== 'p2') return;
    if (!D || !sh) {
      try {
        GNOUT.later('t3-' + id, doc);
      } catch (e) {
        report(e);
      }
      return;
    }
    Promise.resolve()
      .then(() =>
        D.collection('games')
          .doc('t3-' + id)
          .set(doc),
      )
      .then(
        () => {
          window.__tv3dpaid = (window.__tv3dpaid || 0) + 1;
        },
        e => console.warn('tv3d pay', e && e.message),
      );
  }
  addEventListener('message', e => {
    const d = e.data;
    if (!d || !d.tv3d) return;
    if (d.tv3d === 'over') {
      if (cur && cur.duel) {
        if (!cur.dd) {
          cur.dd = 1;
          try {
            window.GNT3DUEL && GNT3DUEL.done(cur.duel, d);
          } catch (e) {
            console.error(e);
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
        T = window.GNTV && GNTV._T;
      if (T && T.url) {
        close();
        GNTV.open(K[pk]);
      } else {
        try {
          toast('Playing together is on the TV. Turn on the TV, then pick the game on the TV card.');
        } catch (e) {
          report(e);
        }
      }
    }
  });
  addEventListener('popstate', () => {
    if (document.getElementById('tv3d')) close();
  });
  document.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('[data-act="tv3d-open"],[data-tile-lv]');
      if (!b) return;
      e.stopPropagation();
      e.preventDefault();
      if (b.dataset.tileLv) {
        try {
          localStorage.setItem(LVK, b.dataset.tileLv);
        } catch (e) {
          report(e);
        }
        b.parentNode.querySelectorAll('[data-tile-lv]').forEach(x => x.classList.toggle('on', x === b));
        try {
          gnSfx('tap');
        } catch (e) {
          report(e);
        }
        return;
      }
      try {
        gnSfx('start');
      } catch (e) {
        report(e);
      }
      open(b.dataset.pk);
    },
    true,
  );
  const vs = VB.sheet;
  VB.sheet = function (k) {
    const h = vs.apply(this, arguments);
    if (!K[k]) return h;
    const T = esc((G[k] || {}).title || k),
      L = lv();
    const card = `<button class="g3dbig tile-go" data-act="tv3d-open" data-pk="${k}"><span class="g3dic gic gic-ph"></span><span class="g3dtx"><b>Play on this phone</b><small>Against the computer, with your own character. Wins and losses earn coins.</small></span><i>›</i></button>
   ${
     /^tv(life|candy|bingo|rps)$/.test(K[k])
       ? ''
       : `<div class="tile-lv"><span>Computer</span>${[
           ['easy', 'Easy'],
           ['normal', 'Medium'],
           ['hard', 'Hard'],
         ]
           .map(([v, n]) => `<button data-tile-lv="${v}" class="${v === L ? 'on' : ''}">${n}</button>`)
           .join('')}</div>`
   }
   <button class="g3dbig bothtv" data-act="tv-open" data-tvk="${K[k]}"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>${T} on the TV</b><small>Playing together? Everyone plays on the TV with their phone.</small></span><i>›</i></button>`;
    const a = h.indexOf('<div class="vbbox"'),
      c = h.lastIndexOf('<button class="link" data-act="close">');
    if (a < 0 || c < a) return h.replace(/(<\/h2>)/, '$1' + card);
    return h.slice(0, a) + card + h.slice(c);
  };
  /* games that start straight away with no sheet (QB Toss, Retro Soccer): starting one opens the 3D game */
  document.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('[data-act="new"][data-k="qb"],[data-act="new"][data-k="soccer"]');
      if (!b) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      try {
        gnSfx('start');
      } catch (e) {
        report(e);
      }
      open(b.dataset.k);
    },
    true,
  );
  /* golf: 3D Mini Golf is the only golf now, like Tennis */
  const vg = VB.sheet;
  VB.sheet = function (k) {
    const h = vg.apply(this, arguments);
    if (k !== 'golf') return h;
    const tv = `<button class="g3dbig bothtv" data-act="tv-open" data-tvk="tvgolf"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>Mini Golf on the TV</b><small>Playing together? Everyone plays on the TV with their phone.</small></span><i>›</i></button>`;
    const a = h.indexOf('<p class="g3dor">'),
      c = h.lastIndexOf('<button class="link" data-act="close">');
    if (a < 0 || c < a) return h;
    return h.slice(0, a) + tv + h.slice(c);
  };
  window.GNTV3D = { open, close, K };
})();

/* "Send it" plays the new 3D sports games: each plays alone on their own phone, higher score wins */
(function () {
  if (!window.GNTV3D) return;
  const K = GNTV3D.K,
    ARCK = ['derby', 'skee', 'flick', 'qb'],
    WR = ['bowl', 'cornhole', 'archery'].concat(['boxing']);
  const T = k => (G[k] || {}).title || k;
  async function done(id, d) {
    const g = (games || []).find(x => x.id === id);
    if (!g || g.status !== 'active') return;
    const sc = Math.max(0, Math.round(+d.score || 0)),
      o = other(me),
      r = g.res || {};
    if (r[me]) return;
    const patch = { res: { [me]: { score: sc, at: now() } } };
    if (r[o]) {
      patch.status = 'done';
      patch.winner = sc > r[o].score ? me : sc < r[o].score ? o : 'tie';
    } else patch.turn = o;
    try {
      gnSfx(r[o] ? (patch.winner === me ? 'win' : 'lose') : 'ding');
    } catch (e) {
      report(e);
    }
    try {
      await store.update(g.id, patch);
    } catch (e) {
      console.warn('duel', e && e.message);
    }
    try {
      render();
    } catch (e) {
      report(e);
    }
  }
  window.GNT3DUEL = { done };
  const play = g => {
    if (!g || g.status !== 'active' || (g.res && g.res[me])) return false;
    try {
      gnSfx('start');
    } catch (e) {
      report(e);
    }
    GNTV3D.open(g.type, { duel: g.id });
    return true;
  };
  /* the arcade-style ones: their own Play button opens the 3D game */
  document.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('[data-act]');
      if (!b) return;
      const a = b.dataset.act;
      let g = null;
      try {
        g = cur();
      } catch (e) {
        report(e);
      }
      if (!g) return;
      if ((a === 'tile-duel-play' && g.t3) || (ARCK.includes(g.type) && a === g.type + '-play' && K[g.type])) {
        if (play(g)) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      }
    },
    true,
  );
  /* Bowling, Cornhole, Archery: new games are score duels with the 3D game */
  const best = (r, p) => (r[p] ? `<b>${Number(r[p].score).toLocaleString()}</b>` : '<i>not yet</i>');
  const D = {
    myMove: g => g.status === 'active' && !(g.res && g.res[me]),
    sub: g => {
      const r = g.res || {},
        o = other(me);
      return r[me] && r[o]
        ? `${r[me].score} to ${r[o].score}`
        : r[o]
          ? `${nameOf(o)} scored ${r[o].score}. Your go!`
          : r[me]
            ? `You scored ${r[me].score}. Waiting for ${nameOf(o)}`
            : 'Same game for both. Higher score wins';
    },
    resLine: g => {
      const r = g.res || {},
        w = g.winner,
        l = w === 'p1' ? 'p2' : 'p1';
      return r[w] && r[l] ? `${r[w].score} – ${r[l].score}` : '';
    },
    view(g) {
      const k = g.type,
        r = g.res || {},
        o = other(me),
        act = g.status === 'active';
      let msg;
      if (g.status === 'done')
        msg = g.winner === 'tie' ? 'A tie!' : g.winner === me ? 'You win!' : `${esc(nameOf(g.winner))} wins`;
      else if (r[me]) msg = `Waiting for ${esc(nameOf(o))} to play`;
      else if (r[o]) msg = `${esc(nameOf(o))} scored ${Number(r[o].score).toLocaleString()}. Beat it!`;
      else msg = 'Same game for both of you. Higher score wins.';
      return `${head(T(k))}<div class="tsc arcsc" style="--ac1:#F2559A;--ac2:#C2337A"><div class="thud">${tttAv(me, 'You', '', !r[me] && act, '')}<div class="tmid"><span class="tcap${!r[me] && act ? ' go' : ''}">${g.status === 'done' ? 'Final' : r[me] ? 'Done' : 'Your go'}</span><small class="tnote">${msg}</small></div>${tttAv(o, nm(o), '', !r[o] && act, '')}</div>
    <div class="arccard ac2"><div class="acburst"></div>${window.arcadeBest ? arcadeBest(k, T(k)) : `<h3>${esc(T(k))}</h3>`}<p class="acblurb">${k === 'boxing' ? 'You each fight the same computer boxer.' : 'You each play it on your own phone.'}</p>${(window.__wkSteps && __wkSteps(k)) || ''}
    <div class="arcsc2"><div class="${g.winner === me ? 'w' : ''}">${window.arcadeFirst && g.status !== 'done' ? arcadeFirst(me) : ''}<span>You</span>${best(r, me)}</div><div class="${g.winner === o ? 'w' : ''}">${window.arcadeFirst && g.status !== 'done' ? arcadeFirst(o) : ''}<span>${esc(nameOf(o))}</span>${best(r, o)}</div></div>
    ${act && !r[me] ? `<button class="btn arcplay" data-act="tile-duel-play">▶ Play</button>` : g.status === 'done' ? `<div class="tfoot">${wgAgain(g, `<button class="btn" data-act="tile-duel-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>` : ''}</div></div>`;
    },
    after(g) {
      try {
        wgRmToast(g);
      } catch (e) {
        report(e);
      }
      const sc = document.querySelector('#view .tsc.arcsc');
      if (sc) {
        const vv = window.visualViewport,
          vh = vv ? vv.height : innerHeight,
          top = sc.getBoundingClientRect().top;
        sc.style.minHeight = Math.max(300, Math.floor(vh - top)) + 'px';
      }
    },
  };
  for (const k of WR) {
    const o = G[k];
    if (!o || !K[k]) continue;
    for (const m of ['view', 'after', 'myMove', 'sub', 'resLine', 'busy', 'holdTurn']) {
      const f = o[m];
      o[m] = function (g) {
        if (g && g.t3) return D[m] ? D[m](g) : m === 'busy' || m === 'holdTurn' ? false : undefined;
        return f ? f.apply(this, arguments) : undefined;
      };
    }
    const fa = o.act;
    o.act = async function (a, t, g) {
      if (g && g.t3) {
        if (a === 'tile-duel-again') {
          await wgRematch(g, () => o.start());
          return;
        }
        if (a === 'tile-duel-play') {
          play(g);
          return;
        }
        return;
      }
      return fa ? fa.apply(this, arguments) : undefined;
    };
    o.start = async function () {
      await create(base(k, { t3: 1, res: {}, turn: me }));
    };
    try {
      NOSHEET.add(k);
    } catch (e) {
      report(e);
    }
  }
})();

/* a game where both people are done always gets its result */
(function () {
  const NUM = v => typeof v === 'number' && isFinite(v);
  const fin = (a, b, low) => ({ status: 'done', winner: a === b ? 'tie' : (low ? a < b : a > b) ? 'p1' : 'p2' });
  const look = g => {
    if (!g || (g.bot && g.status === 'done')) return null;
    if (g.type === 'wordle' && g.status === 'setting' && g.secret && g.secret.p1 && g.secret.p2)
      return { status: 'active' };
    /* Candy Land: both picked a pawn at the same moment. One phone draws who goes first, and two of the same colour are split */
    if (g.type === 'trail' && g.status === 'setup' && g.pawn && g.pawn.p1 != null && g.pawn.p2 != null) {
      const fd = cdlFirstDraw(),
        q = { status: 'active', turn: fd.first, fd, one: 1 };
      if (g.pawn.p1 === g.pawn.p2) q.pawn = { p2: (g.pawn.p1 + 1) % CDL_PAWN.length };
      return q;
    }
    /* Clue: both picked a suspect at the same moment */
    if (g.type === 'clue' && g.status === 'setup' && g.who && g.who.p1 && g.who.p2) {
      const a = +g.who.p1.slice(1);
      let b = +g.who.p2.slice(1);
      const q = { status: 'active', one: 1 };
      if (a === b) {
        b = (a + 1) % g.cats.s.length;
        q.who = { p2: 's' + b };
      }
      q.turn = a < b ? 'p1' : 'p2';
      return q;
    }
    if (g.status !== 'active' || g.solo) return null;
    const r = g.res;
    if (r && r.p1 && r.p2 && NUM(r.p1.score) && NUM(r.p2.score)) return fin(r.p1.score, r.p2.score);
    if (g.type === 'hoops') {
      if (g.hv) {
        const R = hbR(g),
          n = g.nr || HB.NR;
        if ((R.p1 || []).length >= n && (R.p2 || []).length >= n) return fin(hbTot(g, 'p1'), hbTot(g, 'p2'));
      } else {
        const s = g.scores || {};
        if (NUM(s.p1) && NUM(s.p2)) return fin(s.p1, s.p2);
      }
    }
    if (g.type === 'golf' && g.gv) {
      const n = mgN(g);
      if (mgDone(g, 'p1') >= n && mgDone(g, 'p2') >= n) return fin(mgTot(g, 'p1'), mgTot(g, 'p2'), 1);
    }
    return null;
  };
  const seen = {};
  window.healLook = look;
  setInterval(() => {
    if (!me) return;
    try {
      for (const g of games || []) {
        const p = look(g);
        if (!p) {
          delete seen[g.id];
          continue;
        }
        /* wait one look: the normal save may still be on its way */ const n = (seen[g.id] = (seen[g.id] || 0) + 1);
        const at = p.one && me !== 'p1' ? 5 : 2;
        delete p.one;
        if (n === at || n % 20 === 0) store.update(g.id, p).catch(() => {});
      }
    } catch (e) {
      report(e);
    }
  }, 1500);
})();

/* phone: both Draw games play on this phone too */
(function T(n) {
  if (!window.GNTV3D || !window.GNBOTH) {
    if (n < 200) setTimeout(() => T(n + 1), 50);
    return;
  }
  const K = GNTV3D.K;
  K.dg = 'tvdg';
  K.draw = 'draw';
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  GNBOTH.P2T.dg = 'tvdg';
  GNBOTH.T2P.tvdg = 'dg';
  const ph = GNBOTH.phone;
  GNBOTH.phone = function (tk) {
    if (tk === 'draw') {
      try {
        gnSfx('start');
      } catch (e) {
        report(e);
      }
      GNTV3D.open('draw');
      return;
    }
    if (tk === 'tvdg') {
      GNTV3D.open('dg');
      return;
    }
    return ph.apply(this, arguments);
  };
  let pass = false;
  window.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('[data-act="new"][data-k="dg"]');
      if (!b || pass) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      const old = document.querySelector('.bothsh');
      if (old) old.remove();
      const T = esc((G.dg || {}).title || 'Doodle Duo'),
        d = document.createElement('div');
      d.className = 'bothsh';
      let who = '';
      try {
        who = nameOf(other(me || 'p1'));
      } catch (e) {
        report(e);
      }
      d.innerHTML = `<div class="bsin" role="dialog" aria-modal="true"><h3>${T}</h3>
   <button class="g3dbig" data-dg="send"><span class="g3dic gic gic-send"></span><span class="g3dtx"><b>Send it${who ? ' to ' + esc(who) : ''}</b><small>Take turns on your own phones.</small></span><i>›</i></button>
   <button class="g3dbig" data-dg="ph"><span class="g3dic gic gic-ph"></span><span class="g3dtx"><b>Play on this phone</b><small>You and a computer partner take turns drawing and guessing. Wins and losses earn coins.</small></span><i>›</i></button>
   <button class="g3dbig bothtv" data-dg="tv"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>${T} on the TV</b><small>Playing together? Draw on your phone, everyone watches it on the TV.</small></span><i>›</i></button>
   <button class="link" data-dg="x">Cancel</button></div>`;
      d.addEventListener('click', ev => {
        const x = ev.target.closest('[data-dg]');
        if (ev.target === d) {
          d.remove();
          return;
        }
        if (!x) return;
        const a = x.dataset.dg;
        d.remove();
        if (a === 'ph') {
          try {
            gnSfx('start');
          } catch (e) {
            report(e);
          }
          GNTV3D.open('dg');
        } else if (a === 'send') {
          pass = true;
          try {
            b.click();
          } finally {
            pass = false;
          }
        } else if (a === 'tv') {
          const TT = window.GNTV && GNTV._T;
          if (TT && TT.url) GNTV.open('tvdg');
          else {
            try {
              toast('Playing together is on the TV. Turn on the TV, then pick the game on the TV card.');
            } catch (e) {
              report(e);
            }
          }
        }
      });
      document.body.appendChild(d);
      try {
        gnSfx('tap');
      } catch (e) {
        report(e);
      }
    },
    true,
  );
})(0);

{
  around(renderModal, (next, ...args) => {
    if (ui.modal && ui.modal.startsWith('vb-with-')) {
      const m = $('#modal'),
        k = ui.modal.slice(8);
      if (!G[k] || !VB.can(k)) {
        closeModal();
        return;
      }
      const HH = `<div class="sheet shnew shvb" role="dialog" aria-modal="true">${VB.sheet(k)}</div>`;
      if (!(window.GNPRE && GNPRE.show && GNPRE.show(m, HH))) m.innerHTML = HH;
      m.hidden = false;
      return;
    }
    const out = next(...args);
    try {
      if (VB.pend && ui.modal === 'new-' + VB.pend.k) {
        const h = document.querySelector('#modal .sheet h2');
        if (h && !h.querySelector('.vbtag'))
          h.insertAdjacentHTML(
            'beforeend',
            ` <span class="vbtag">vs the computer${G[VB.pend.k] && VB.B[VB.pend.k] && VB.B[VB.pend.k].lv === false ? '' : ' · ' + VB.lvName(VB.pend.lvl)}</span>`,
          );
      }
      const NB = { xword: 1 },
        mk = ui.modal && /^(new|rules)-/.test(ui.modal) ? ui.modal.replace(/^(new|rules)-/, '') : null;
      if (mk && NB[mk]) {
        const sh = document.querySelector('#modal .sheet');
        if (sh && !sh.querySelector('.vbnote')) {
          const h = sh.querySelector('h2');
          const n =
            '<p class="vbnote">This one needs a second person, so you can\u2019t play it against the computer.</p>';
          if (h) h.insertAdjacentHTML('afterend', n);
          else sh.insertAdjacentHTML('afterbegin', n);
        }
      }
    } catch (e) {
      report(e);
    }
    return out;
  });
}
