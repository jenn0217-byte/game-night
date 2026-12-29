/*
 * Everyone's name and character, kept on this phone for each room. They are shown at once the next time,
 * while the newest ones are still on their way: nobody has to look like a stand-in in the meantime.
 */
const KnownPlayers = {
  slot: room => 'gn-players-' + room,
  load(room) {
    try {
      return JSON.parse(Saved.get(this.slot(room))) || {};
    } catch (e) {
      report(e);
      return {};
    }
  },
  keep(room, part) {
    if (!room) return;
    const all = JSON.stringify({ ...this.load(room), ...part });
    if (all !== Saved.get(this.slot(room))) Saved.set(this.slot(room), all);
  },
  show(room) {
    const { names: n, chars } = this.load(room);
    if (n) names = { ...names, ...n };
    if (chars && !window.charactersLoaded) window.chars = chars;
    if (n || chars) render();
  },
  /* a game copies the characters when it opens, so it waits a moment for the real ones */
  async ready() {
    const end = Date.now() + (window.chars ? 1200 : 5000);
    while (!window.charactersLoaded && Date.now() < end) await new Promise(done => setTimeout(done, 40));
  },
};
window.KnownPlayers = KnownPlayers;

/* The games on this phone and in the shared room */
const store = {
  db: null,
  local: { games: {}, meta: null },
  remote: [],
  key() {
    return practice ? 'gn2-practice' : 'gn2-local';
  },
  loadLocal() {
    this.local = { games: {}, meta: null };
    try {
      const s = Saved.get(this.key());
      if (s) {
        const d = JSON.parse(s);
        this.local.games = d.games || {};
        this.local.meta = d.meta || null;
      }
    } catch (e) {
      report(e);
    }
  },
  saveLocal() {
    try {
      if (practice) this.tidy();
      Saved.set(this.key(), JSON.stringify(this.local));
    } catch (e) {
      report(e);
    }
  },
  tidy() {
    const n = Date.now();
    if (n - (this.tidyAt || 0) < 60000) return;
    this.tidyAt = n;
    const G0 = this.local.games || {},
      at = x => +(x && (x.updatedAt || x.createdAt)) || 0,
      keep = new Set();
    let open = 0,
      fin = 0;
    const L = Object.entries(G0).sort((a, b) => at(b[1]) - at(a[1]));
    let cid = route && route.id;
    for (const [id, x] of L) {
      const dn = x && x.status === 'done';
      if (id === cid) {
        keep.add(id);
        continue;
      }
      if (dn ? fin++ < 6 : open++ < 10) keep.add(id);
    }
    for (const id of Object.keys(G0)) if (!keep.has(id)) delete G0[id];
  },
  pushLocal() {
    games = Object.entries(this.local.games).map(([id, d]) => ({ id, ...clone(d) }));
    if (this.local.meta && this.local.meta.names) names = { ...names, ...this.local.meta.names };
    if (!window.firebaseTools) {
      if (this.local.meta && this.local.meta.chars) window.chars = this.local.meta.chars;
      window.charactersLoaded = 1;
    }
    render();
  },
  async start() {
    try {
      CH.preload();
      if (!practice) splashOn();
      else splashOff();
    } catch (e) {
      report(e);
    }
    this.loadLocal();
    this.pushLocal();
    const landing = msg => {
      if (!msg && (navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)))
        msg = 'Log in once to use Lavi Games from your Home Screen.';
      const welcome = () => {
        window.LaviJoin ? LaviJoin.welcome(msg || '') : setTimeout(welcome, 60);
      };
      if (!practice) {
        welcome();
        return;
      }
      const v = $('#view');
      if (v)
        v.innerHTML = `<div class="land"><span class="biglogo"><i></i><i></i><i></i><i></i></span><h2>Lavi Games</h2><p class="sub">${msg || 'Lavi Games is invite only. Open the link from the person who invited you and you are in, no account needed.'}</p><div class="landc"><b>Already play on another phone or browser?</b><small class="gnlandh">There, open People and tap Get code. Type the 6 numbers here.</small><input id="codein" inputmode="numeric" maxlength="7" placeholder="123 456" autocomplete="one-time-code"><button class="btn" data-act="code-go">Sign in</button></div><p class="gnlandq">No link yet? Ask the person who invited you to send it again.</p></div>`;
      if (!document.getElementById('gnlandst'))
        document.head.insertAdjacentHTML(
          'beforeend',
          '<style id="gnlandst">.tabbar{display:none!important}#chips{display:none!important}</style>',
        );
    };
    let db = null;
    if (window.firebaseTools) {
      /* hosted copy: the room key arrives once in the link (#k=...), then lives on this phone */
      let k = null,
        hp = null,
        hk = null;
      try {
        const L = localStorage,
          T = 'gnTEST|';
        if (
          !L.getItem('gn-rooms') &&
          !L.getItem('gn-room') &&
          !L.getItem('gn-person') &&
          (L.getItem(T + 'gn-rooms') || L.getItem(T + 'gn-room') || L.getItem(T + 'gn-person'))
        ) {
          ['gn-rooms', 'gn-room', 'gn-person', 'gn2-me', 'gn-legacy-names'].forEach(x => {
            const v = L.getItem(T + x);
            if (v !== null) L.setItem(x, v);
          });
        }
      } catch (e) {
        report(e);
      }
      pplLoad();
      try {
        const m1 = /[#&]p=([A-Za-z0-9_-]{24,})/.exec(location.hash || '');
        if (m1) hp = m1[1];
        const m = /[#&]k=([A-Za-z0-9_-]{8,})/.exec(location.hash || '');
        if (m) hk = m[1];
        const mj = /[#&]j=([A-Za-z0-9_-]{24,})/.exec(location.hash || '');
        if (mj) {
          hp = await linkOpen(mj[1]);
          if (!hp && !PPL.rooms.length) {
            splashOff();
            landing('That link didn’t work. Ask your friend to send it again.');
            return;
          }
        }
      } catch (e) {
        report(e);
      }
      if (hp) {
        const pdb = await fbDb(hp),
          P = pdb && (await docOnce(pdb, 'meta/me'));
        if (P && P.rooms && P.rooms.length) {
          // 1: a phone never switches who it plays as. Rooms it already sits in keep their seat; new rooms join this phone's own identity
          const mine = PPL.rooms.filter(r => r.seat),
            clash = P.rooms.filter(x => mine.some(r => r.k === x.k && r.seat !== x.seat));
          let use = clash.length ? [] : P.rooms;
          // you sit across from this person somewhere, so it is not you
          if (clash.length)
            setTimeout(
              () =>
                toast('That link is for ' + (P.name || 'someone else') + '. This phone stays you. Send it to them.'),
              1500,
            );
          if (mine.length) {
            const fresh = use.filter(x => !mine.some(r => r.k === x.k));
            if (fresh.length) {
              let mn = '';
              try {
                mn = await gnOpenMyName();
              } catch (e) {
                report(e);
              }
              const N = v => (v || '').trim().toLowerCase();
              if (mn && P.name && N(mn) !== N(P.name) && !(await gnOpenAsk(P.name, mn)))
                use = use.filter(x => !fresh.includes(x));
            }
          }
          if (use.length) {
            const old = mine.filter(r => !use.some(x => x.k === r.k)).map(r => ({ k: r.k, seat: r.seat })),
              fresh = use.filter(x => !mine.some(r => r.k === x.k)),
              own = PPL.pkey && PPL.pkey !== hp ? PPL.pkey : null;
            if (!own) {
              PPL.pkey = hp;
              PPL.person = P;
              PPL.reg = P.reg || null;
              if (!P.acct) {
                gnJoinApp._new = 1;
                gnJoinApp._by = P.by || '';
              }
            }
            use.forEach(r => pplAddRoom(r.k, r.seat, r.with ? { with: r.with, pl: 1 } : { pl: 1 }));
            pplSave();
            window.openSeatMerge = {
              into: own || hp,
              add: own ? fresh.map(r => ({ k: r.k, seat: r.seat })) : old,
              carry:
                old.length && fresh.length ? { from: old[0], to: fresh.map(r => ({ k: r.k, seat: r.seat })) } : null,
            };
            try {
              if (fresh.length) Visit.set('gn-active', fresh[0].k);
            } catch (e) {
              report(e);
            }
            try {
              if (fresh.length && P.by && !Saved.get('gn-tour-' + hp))
                ui.tourPending = { by: P.by, pk: hp, known: old.length > 0 };
            } catch (e) {
              report(e);
            }
          }
        } else if (P && P.gone && !PPL.rooms.length) {
          splashOff();
          landing('That link has been used. Log in, or ask for a new link.');
          return;
        }
      }
      if (hk) pplAddRoom(hk, null);
      let legacy = Saved.get('gn-room');
      if (legacy && !PPL.rooms.length) pplAddRoom(legacy, null);
      let act = Visit.get('gn-active');
      const has = x => x && PPL.rooms.some(r => r.k === x);
      if (!has(act)) act = has(hk) ? hk : has(legacy) ? legacy : PPL.rooms[0] && PPL.rooms[0].k;
      k = act || null;
      if (k) {
        Saved.set('gn-room', k);
        const rr = PPL.rooms.find(r => r.k === k);
        if (rr && rr.seat && (rr.pl || !me)) {
          me = rr.seat;
          Saved.set('gn2-me', me);
        } else if (rr && me) {
          rr.seat = me;
          pplSave();
        }
      }
      if (!k) {
        splashOff();
        landing();
        return;
      }
      if (!me)
        setTimeout(() => {
          if (!me) openModal('who');
        }, 250);
      else if (ui.modal === 'who') closeModal();
      window.GN_ROOM = k;
      KnownPlayers.show(k);
      db = await fbDb();
      if (!db) {
        toast('Couldn’t reach the game server. Check your connection and reload.');
      }
    }
    NET.tried = 1;
    if (!db) {
      window.charactersLoaded = 1;
      shared = false;
      splashOff();
      renderChips();
      netBar();
      return;
    }
    this.db = db;
    shared = true;
    if (!practice) {
      games = [];
      render();
    }
    db.collection('games').onSnapshot(
      s => {
        splashOff();
        const pc = cur(),
          pt = pc && pc.turn;
        this.remote = s.docs.filter(d => d.exists).map(d => isArchived({ id: d.id, ...d.data() }));
        Object.entries(this.pend).forEach(([id, P]) => {
          const d = this.remote.find(x => x.id === id);
          if (d) deepMerge(d, clone(P.patch));
        });
        if (!practice) {
          games = this.remote;
          let tw = false;
          try {
            const nc = cur();
            if (pc && nc && nc.id === pc.id && pt !== me && nc.turn === me && nc.status === 'active') {
              tw = true;
              TurnWait.begin(nc, pt);
            } else if (TurnWait.id && (!nc || nc.id !== TurnWait.id)) TurnWait.stop();
          } catch (e) {
            report(e);
          }
          try {
            render();
          } finally {
            if (tw)
              try {
                TurnWait.after();
              } catch (_) {
                TurnWait.stop();
              }
          }
        }
      },
      () => toast('Lost the connection. Reload to reconnect.'),
    );
    db.doc('meta/players').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        window.accountOwners = (d && d.acct) || {};
        if (d && d.names) {
          names = { ...names, ...d.names };
          KnownPlayers.keep(window.GN_ROOM, { names: d.names });
          if (d.reg && !PPL.reg) PPL.reg = d.reg;
          linkSame(window.GN_ROOM, d);
          render();
        }
      },
      () => {},
    );
    if (window.firebaseTools) {
      setTimeout(() => {
        (async () => {
          try {
            await gnOpenMergeRun();
          } catch (e) {
            report(e);
          }
          try {
            await gnOpenPin();
          } catch (e) {
            report(e);
          }
          linkWatch();
        })();
        // join.js arrives after the page, so on a slow connection it may not be here yet
        if (window.LaviJoin) LaviJoin.ready(gnJoinApp);
        else addEventListener('DOMContentLoaded', () => LaviJoin.ready(gnJoinApp));
        pplWatch();
        pplThen();
        if (ui.tourPending && me) {
          ui.tour = { by: ui.tourPending.by, pk: ui.tourPending.pk, step: 0, known: ui.tourPending.known };
          ui.tourPending = null;
          tourPaint();
        }
      }, 300);
    }
    db.doc('meta/webpush').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        WP.s = d || {};
        setTimeout(() => {
          wpRefresh();
        }, 1500);
      },
      () => {},
    );
    db.doc('meta/push').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d) {
          PUSH.t = d;
          if (route && route.screen === 'settings') render();
        }
      },
      () => {},
    );
    db.doc('meta/chars').onSnapshot(
      s => {
        window.charactersLoaded = 1;
        const d = s.exists ? s.data() : null;
        if (d) {
          KnownPlayers.keep(window.GN_ROOM, { chars: d });
          window.chars = d;
          CH.preload();
          render();
        }
      },
      () => {},
    );
    hereStart();
  },
  setPractice(on) {
    practice = on;
    Saved.set('gn2-practice-on', on ? '1' : '0');
    if (on) {
      Saved.set('gn2-real-me', me || '');
    } else {
      let r = Saved.get('gn2-real-me');
      if (r === 'p1' || r === 'p2') {
        me = r;
        Saved.set('gn2-me', me);
      }
    }
    this.loadLocal();
    route = { screen: 'home', id: null };
    ui.g = {};
    if (!on && this.db) {
      games = this.remote;
      render();
    } else this.pushLocal();
    if (!on) toast('Back to real games with ' + nameOf(other(me || 'p1')) + '.');
  },
  async run(fn, localFn) {
    if (this.db && !practice) {
      try {
        await fn(this.db);
      } catch (e) {
        toast(
          window.firebaseTools
            ? e && e.code === 'permission-denied'
              ? 'This link’s key is wrong. Open your invite link again.'
              : 'Couldn’t save that move. Try again.'
            : e && e.code === 'invalid_argument'
              ? 'Couldn’t save that move. Open your invite link again, then try once more.'
              : 'Couldn’t save that move. Try again.',
        );
      }
      return;
    }
    localFn();
    this.saveLocal();
    this.pushLocal();
  },
  create(id, data) {
    return this.run(
      db => db.collection('games').doc(id).set(data),
      () => {
        this.local.games[id] = clone(data);
      },
    );
  },
  update(id, patch) {
    patch.updatedAt = now();
    try {
      if (!practice && me) {
        const m = seenGet();
        if ((m.ids[id] || 0) < patch.updatedAt) {
          m.ids[id] = patch.updatedAt;
          seenSave();
        }
      }
    } catch (e) {
      report(e);
    }
    try {
      const gs = games.find(x => x.id === id);
      if (
        gs &&
        !practice &&
        gs.status === 'active' &&
        gs.turn === me &&
        patch.turn &&
        patch.turn !== me &&
        !(G[gs.type] && G[gs.type].ownSent)
      )
        setTimeout(gnSent, 30);
    } catch (e) {
      report(e);
    }
    /*
     * a 3-second undo for turn games. The move shows right away on this phone and is sent when the
     * bar runs out (or the app is closed).
     */
    const g0 = games.find(x => x.id === id);
    if (
      this.db &&
      !practice &&
      g0 &&
      UNDO_T.has(g0.type) &&
      g0.status === 'active' &&
      (g0.turn === me || this.pend[id])
    ) {
      const P = this.pend[id] || (this.pend[id] = { prev: clone(g0), patch: {} });
      deepMerge(P.patch, clone(patch));
      deepMerge(g0, clone(patch));
      clearTimeout(P.t);
      P.t = setTimeout(() => this.flush(id), 3000);
      P.until = Date.now() + 3000;
      undoBar();
      render();
      return Promise.resolve();
    }
    return this.run(
      db => db.doc('games/' + id).update(patch),
      () => {
        if (this.local.games[id]) deepMerge(this.local.games[id], patch);
      },
    );
  },
  pend: {},
  flush(id) {
    const P = this.pend[id];
    if (!P) return;
    clearTimeout(P.t);
    delete this.pend[id];
    undoBar();
    return this.run(
      db => db.doc('games/' + id).update(P.patch),
      () => {},
    );
  },
  flushAll() {
    Object.keys(this.pend).forEach(id => this.flush(id));
  },
  undo(id) {
    const P = this.pend[id];
    if (!P) return;
    clearTimeout(P.t);
    delete this.pend[id];
    const i = games.findIndex(x => x.id === id);
    if (i >= 0) games[i] = P.prev;
    const j = this.remote.findIndex(x => x.id === id);
    if (j >= 0) this.remote[j] = clone(P.prev);
    ui.g = {};
    undoBar();
    render();
    toast('Move taken back');
  },
  setNames(n) {
    if (practice && this.db) {
      return this.db
        .doc('meta/players')
        .update({ names: n })
        .catch(() => {});
    }
    return this.run(
      db => db.doc('meta/players').update({ names: n }),
      () => {
        this.local.meta = { ...(this.local.meta || {}), names: n };
      },
    );
  },
  /* only this player's part is written, and nothing bought is ever dropped */
  keepOwn(d, o) {
    const a = o && o.shop && o.shop.own;
    if (!d || !Array.isArray(a) || !a.length) return d;
    const s = d.shop || {},
      b = Array.isArray(s.own) ? s.own : [],
      own = [...new Set([...b, ...a])];
    return own.length === b.length && d.shop ? d : { ...d, shop: { ...(d.shop ? s : o.shop), own } };
  },
  async putChar(db, p, d, fresh) {
    if (!fresh || !window.charactersLoaded) {
      const c = await docOnce(db, 'meta/chars');
      if (c) d = this.keepOwn(d, c[p]);
    }
    const r = db.doc('meta/chars');
    return r.seat ? r.seat(p, d) : r.update({ [p]: d });
  },
  setChar(p, d) {
    d = this.keepOwn(d, (window.chars || {})[p]);
    const all = { ...(window.chars || {}), [p]: d };
    window.chars = all;
    KnownPlayers.keep(window.GN_ROOM, { chars: all });
    if (practice && this.db) {
      return this.putChar(this.db, p, d, 1).catch(() => {});
    }
    if (practice) {
      try {
        const k = 'gn2-local',
          x = JSON.parse(Saved.get(k) || '{}');
        x.meta = { ...(x.meta || {}), chars: all };
        Saved.set(k, JSON.stringify(x));
      } catch (e) {
        report(e);
      }
      render();
      return;
    }
    if (window.firebaseTools && p === me) {
      try {
        PPL.rooms.forEach(async r => {
          if (r.k === window.GN_ROOM || !r.seat) return;
          const d2 = await fbDb(r.k);
          if (d2) this.putChar(d2, r.seat, d).catch(() => {});
        });
      } catch (e) {
        report(e);
      }
    }
    return this.run(
      db => this.putChar(db, p, d, 1),
      () => {
        this.local.meta = { ...(this.local.meta || {}), chars: all };
      },
    );
  },
};
