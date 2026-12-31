/*
 * Everyone's name and character, kept on this phone for each room. They are shown at once the next time,
 * while the newest ones are still on their way: nobody has to look like a stand-in in the meantime.
 */
const KnownPlayers = {
  slot: room => 'gn-players-' + room,
  load(room) {
    try {
      return JSON.parse(Saved.get(this.slot(room))) || {};
    } catch (error) {
      report(error);
      return {};
    }
  },
  /* says whether anything is new */
  keep(room, part) {
    if (!room) return true;
    const all = JSON.stringify({ ...this.load(room), ...part });
    if (all === Saved.get(this.slot(room))) return false;
    Saved.set(this.slot(room), all);
    return true;
  },
  show(room) {
    const { names: n, chars, acct } = this.load(room);
    if (acct && !window.accountOwners) window.accountOwners = acct;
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

/*
 * After the first visit the address holds this phone's own link. Its rooms are known here, so the app opens without
 * asking the server first. The server's list is looked at afterwards: with anything new in it the app opens the long way, once.
 */
const LONG_WAY = 'gn-long-way';
const ownLink = key =>
  !!key && !Visit.get(LONG_WAY) && key === Saved.get('gn-person') && peopleStore.rooms.some(room => room.seat);
async function checkOwnRooms(key) {
  const db = await roomDatabase(key),
    person = db && (await docOnce(db, 'meta/me'));
  if (!person || !person.rooms) return;
  peopleStore.person = person;
  peopleStore.reg = peopleStore.reg || person.reg || null;
  if (!person.acct) {
    joinedApp._new = 1;
    joinedApp._by = person.by || '';
  }
  const here = room => peopleStore.rooms.some(r => r.k === room.k && r.seat === room.seat);
  if (person.rooms.every(here)) {
    const add = peopleStore.rooms
      .filter(room => room.seat && !person.rooms.some(x => x.k === room.k))
      .map(room => ({ k: room.k, seat: room.seat }));
    if (add.length) window.openSeatMerge = { into: key, add, carry: null };
    return;
  }
  const openLongWay = () => {
    if (route.screen !== 'home' || ui.modal || document.querySelector('#tv3d,#g3d,#gisl,#tn3d'))
      return setTimeout(openLongWay, 3000);
    Visit.set(LONG_WAY, '1');
    location.reload();
  };
  openLongWay();
}

/* The games on this phone and in the shared room */
const store = {
  /* the page is drawn once, when what this phone knows is all there, not again for each part of it */
  drawnLater: false,
  opensAtOnce() {
    const link = /[#&]p=([\w-]+)/.exec(location.hash);
    loadPeople();
    return !!LastGames.room && !/[#&]j=/.test(location.hash) && (!link || ownLink(link[1]));
  },
  drawNow() {
    if (!this.drawnLater) return;
    this.drawnLater = false;
    render();
  },
  db: null,
  local: { games: {}, meta: null },
  remote: [],
  key() {
    return practice ? 'gn2-practice' : 'gn2-local';
  },
  loadLocal() {
    this.local = { games: {}, meta: null };
    attempt(() => {
      const s = Saved.get(this.key());
      if (s) {
        const d = JSON.parse(s);
        this.local.games = d.games || {};
        this.local.meta = d.meta || null;
      }
    });
  },
  saveLocal() {
    attempt(() => {
      if (practice) this.tidy();
      Saved.set(this.key(), JSON.stringify(this.local));
    });
  },
  tidy() {
    const now = Date.now();
    if (now - (this.tidyAt || 0) < 60000) return;
    this.tidyAt = now;
    const games = this.local.games || {},
      at = game => +(game && (game.updatedAt || game.createdAt)) || 0,
      keep = new Set();
    let open = 0,
      fin = 0;
    const L = Object.entries(games).sort((a, b) => at(b[1]) - at(a[1]));
    let cid = route && route.id;
    for (const [id, game] of L) {
      const dn = game && game.status === 'done';
      if (id === cid) {
        keep.add(id);
        continue;
      }
      if (dn ? fin++ < 6 : open++ < 10) keep.add(id);
    }
    for (const id of Object.keys(games)) if (!keep.has(id)) delete games[id];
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
    attempt(() => {
      CH.preload();
      if (!practice) splashOn();
      else splashOff();
    });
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
      const element = $('#view');
      if (element)
        element.innerHTML = `<div class="land"><span class="biglogo"><i></i><i></i><i></i><i></i></span><h2>Lavi Games</h2><p class="sub">${msg || 'Lavi Games is invite only. Open the link from the person who invited you and you are in, no account needed.'}</p><div class="landc"><b>Already play on another phone or browser?</b><small class="gnlandh">There, open People and tap Get code. Type the 6 numbers here.</small><input id="codein" inputmode="numeric" maxlength="7" placeholder="123 456" autocomplete="one-time-code"><button class="btn" data-act="code-go">Sign in</button></div><p class="gnlandq">No link yet? Ask the person who invited you to send it again.</p></div>`;
      if (!document.getElementById('gnlandst'))
        document.head.insertAdjacentHTML(
          'beforeend',
          '<style id="gnlandst">.tabbar{display:none!important}#chips{display:none!important}</style>',
        );
    };
    /* an invite opened without a connection: it opens by itself once there is one, unless the player went on to log in */
    const inviteWaits = async () => {
      splashOff();
      landing('No connection right now. Your invite opens by itself when you’re back online.');
      const link = /[#&][pj]=([\w-]+)/.exec(location.hash);
      for (let found = false; !found;) {
        await new Promise(done => setTimeout(done, 3000));
        const db = await roomDatabase(link[1]);
        found = await docAnswer(db, /j=/.test(link[0]) ? 'meta/link' : 'meta/me').then(
          () => true,
          () => db && db.reconnect().catch(report),
        );
      }
      if (!document.querySelector('.lj-card input')) location.reload();
    };
    let database = null,
      ownRooms = null;
    if (window.firebaseTools) {
      /* hosted copy: the room key arrives once in the link (#k=...), then lives on this phone */
      let k = null,
        hostedPage = null,
        hostKey = null;
      attempt(() => {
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
      });
      loadPeople();
      try {
        const match = /[#&]p=([A-Za-z0-9_-]{24,})/.exec(location.hash || '');
        if (match) hostedPage = match[1];
        const found = /[#&]k=([A-Za-z0-9_-]{8,})/.exec(location.hash || '');
        if (found) hostKey = found[1];
        const mj = /[#&]j=([A-Za-z0-9_-]{24,})/.exec(location.hash || '');
        if (mj) {
          hostedPage = await linkOpen(mj[1]);
          if (!hostedPage && !peopleStore.rooms.length) {
            splashOff();
            landing('That link didn’t work. Ask your friend to send it again.');
            return;
          }
        }
      } catch (error) {
        report(error);
        if (!peopleStore.rooms.length) return inviteWaits();
      }
      const mine = ownLink(hostedPage);
      if (mine) ownRooms = checkOwnRooms(hostedPage).catch(report);
      if (hostedPage && !mine) {
        const pdb = await roomDatabase(hostedPage),
          profile = await docAnswer(pdb, 'meta/me').catch(report);
        if (profile === undefined && !peopleStore.rooms.length) return inviteWaits();
        if (profile && profile.rooms && profile.rooms.length) {
          // 1: a phone never switches who it plays as. Rooms it already sits in keep their seat; new rooms join this phone's own identity
          const seated = peopleStore.rooms.filter(room => room.seat),
            clash = profile.rooms.filter(room => seated.some(r => r.k === room.k && r.seat !== room.seat));
          let use = clash.length ? [] : profile.rooms;
          // you sit across from this person somewhere, so it is not you
          if (clash.length)
            setTimeout(
              () =>
                toast(
                  'That link is for ' + (profile.name || 'someone else') + '. This phone stays you. Send it to them.',
                ),
              1500,
            );
          if (seated.length) {
            const fresh = use.filter(x => !seated.some(r => r.k === x.k));
            if (fresh.length) {
              let mn = '';
              try {
                mn = await openMyName();
              } catch (error) {
                report(error);
              }
              const N = v => (v || '').trim().toLowerCase();
              if (mn && profile.name && N(mn) !== N(profile.name) && !(await openMergeQuestion(profile.name, mn)))
                use = use.filter(x => !fresh.includes(x));
            }
          }
          if (use.length) {
            const old = seated.filter(r => !use.some(x => x.k === r.k)).map(r => ({ k: r.k, seat: r.seat })),
              fresh = use.filter(x => !seated.some(r => r.k === x.k)),
              own = peopleStore.pkey && peopleStore.pkey !== hostedPage ? peopleStore.pkey : null;
            if (!own) {
              peopleStore.pkey = hostedPage;
              peopleStore.person = profile;
              peopleStore.reg = profile.reg || null;
              if (!profile.acct) {
                joinedApp._new = 1;
                joinedApp._by = profile.by || '';
              }
            }
            use.forEach(r => addPeopleRoom(r.k, r.seat, r.with ? { with: r.with, pl: 1 } : { pl: 1 }));
            savePeople();
            window.openSeatMerge = {
              into: own || hostedPage,
              add: own ? fresh.map(r => ({ k: r.k, seat: r.seat })) : old,
              carry:
                old.length && fresh.length ? { from: old[0], to: fresh.map(r => ({ k: r.k, seat: r.seat })) } : null,
            };
            attempt(() => {
              if (fresh.length) Visit.set('gn-active', fresh[0].k);
            });
            attempt(() => {
              if (fresh.length && profile.by && !Saved.get('gn-tour-' + hostedPage))
                ui.tourPending = { by: profile.by, pk: hostedPage, known: old.length > 0 };
            });
          }
        } else if (profile && profile.gone && !peopleStore.rooms.length) {
          splashOff();
          landing('That link has been used. Log in, or ask for a new link.');
          return;
        }
      }
      if (hostKey) addPeopleRoom(hostKey, null);
      let legacy = Saved.get('gn-room');
      if (legacy && !peopleStore.rooms.length) addPeopleRoom(legacy, null);
      let act = Visit.get('gn-active');
      const has = x => x && peopleStore.rooms.some(room => room.k === x);
      if (!has(act))
        act = has(hostKey) ? hostKey : has(legacy) ? legacy : peopleStore.rooms[0] && peopleStore.rooms[0].k;
      k = act || null;
      if (k) {
        Saved.set('gn-room', k);
        const room = peopleStore.rooms.find(room => room.k === k);
        if (room && room.seat && (room.pl || !me)) {
          me = room.seat;
          Saved.set('gn2-me', me);
        } else if (room && me) {
          room.seat = me;
          savePeople();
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
      window.FAMILY_ROOM = k;
      KnownPlayers.show(k);
      const link = roomDatabase(),
        known = await LastGames.load(k).then(async last => (await showKnownRooms(), last)),
        last = !practice && route.screen !== 'game' && known;
      this.asLastTime = known || [];
      if (last) {
        LastGames.wait(() => this.db || this.noAnswer);
        games = last;
        this.drawnLater = true;
        const splash = document.getElementById('splash');
        if (splash) splash.remove();
      }
      this.drawNow();
      if (last) LastMenu.gone();
      database = await link;
    }
    NET.tried = 1;
    if (!database && window.firebaseTools && !practice) {
      // no internet yet: what this phone knows stays on the screen, moves wait on this phone, and it keeps trying
      this.noAnswer = true;
      this.room = this.asLastTime;
      this.showGames();
      splashOff();
      netBar();
      while (!database) {
        await new Promise(done => {
          setTimeout(done, 4000);
          addEventListener('online', done, { once: true });
        });
        database = await roomDatabase();
      }
      netBar();
    }
    if (!database) {
      window.charactersLoaded = 1;
      shared = false;
      splashOff();
      renderChips();
      netBar();
      return;
    }
    this.db = database;
    shared = true;
    if (!practice && !window.gamesOnTheWay && !this.noAnswer) {
      games = [];
      render();
    }
    netBar();
    this.watchGames(database);
    database.doc('meta/players').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        window.accountOwners = (d && d.acct) || {};
        if (d && d.names) {
          names = { ...names, ...d.names };
          const fresh = KnownPlayers.keep(window.FAMILY_ROOM, { names: d.names, acct: d.acct || {} });
          if (d.reg && !peopleStore.reg) peopleStore.reg = d.reg;
          linkSame(window.FAMILY_ROOM, d);
          if (fresh) render();
        }
      },
      () => {},
    );
    if (window.firebaseTools) {
      setTimeout(async () => {
        watchPeople();
        await ownRooms;
        (async () => {
          try {
            await openMerge();
          } catch (error) {
            report(error);
          }
          try {
            await openPinSheet();
          } catch (error) {
            report(error);
          }
          linkWatch();
        })();
        // join.js arrives after the page, so on a slow connection it may not be here yet
        if (window.LaviJoin) LaviJoin.ready(joinedApp);
        else addEventListener('DOMContentLoaded', () => LaviJoin.ready(joinedApp));
        afterPeople();
        if (ui.tourPending && me) {
          ui.tour = { by: ui.tourPending.by, pk: ui.tourPending.pk, step: 0, known: ui.tourPending.known };
          ui.tourPending = null;
          tourPaint();
        }
      }, 300);
    }
    database.doc('meta/webpush').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        turnAlerts.s = d || {};
        turnAlerts.heard = true;
        setTimeout(() => {
          refreshAlerts();
        }, 1500);
      },
      () => {},
    );
    database.doc('meta/push').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d) {
          PUSH.t = d;
          if (route && route.screen === 'settings') render();
        }
      },
      () => {},
    );
    database.doc('meta/chars').onSnapshot(
      s => {
        if (s.unsure && !s.exists) return;
        const first = !window.charactersLoaded;
        window.charactersLoaded = 1;
        const d = s.exists ? s.data() : null;
        if (d) {
          const fresh = KnownPlayers.keep(window.FAMILY_ROOM, { chars: d });
          window.chars = d;
          if (fresh) {
            CH.preload();
            render();
            return;
          }
        }
        // now it is known that this player has no character yet: show the welcome page
        if (first && needsWelcome()) render();
      },
      () => {},
    );
    hereStart();
  },
  /* true once the server itself has said which games there are */
  synced: false,
  /* true once the shared room could not be reached at all when the app was opened */
  noAnswer: false,
  /* what it said last */
  room: [],
  asLastTime: [],
  watchGames(database) {
    database.collection('games').onSnapshot(
      s => {
        splashOff();
        const list = s.docs.filter(doc => doc.exists).map(doc => ({ id: doc.id, ...doc.data() }));
        if (!s.unsure) this.synced = true;
        if (this.synced) this.room = list;
        else {
          // no answer yet: the games of last time, with what was done on this phone since
          if (!list.length && !this.asLastTime.length) return;
          this.room = clone(this.asLastTime);
          for (const g of list) {
            const known = this.room.find(x => x.id === g.id);
            if (known) MoveNotes.merge(known, g);
            else this.room.push(g);
          }
        }
        this.showGames();
      },
      e => {
        report(e);
        setTimeout(() => this.watchGames(database), 5000);
      },
    );
  },
  showGames() {
    const openGame = cur(),
      turn = openGame && openGame.turn;
    this.remote = MoveNotes.onTop(this.room.map(game => ({ ...game }))).map(game => isArchived(game));
    Object.entries(this.pend).forEach(([id, P]) => {
      const d = this.remote.find(x => x.id === id);
      if (d) deepMerge(d, clone(P.patch));
    });
    const fresh = !window.FAMILY_ROOM || !this.synced || LastGames.keep(window.FAMILY_ROOM, this.remote);
    if (!practice && !fresh) games = this.remote;
    else if (!practice) {
      games = this.remote;
      let tw = false;
      attempt(() => {
        const game = cur();
        if (
          openGame &&
          game &&
          game.id === openGame.id &&
          turn !== me &&
          game.turn === me &&
          game.status === 'active'
        ) {
          tw = true;
          TurnWait.begin(game, turn);
        } else if (TurnWait.id && (!game || game.id !== TurnWait.id)) TurnWait.stop();
      });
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
    LastGames.arrived();
    if (window.RoomPresence) {
      RoomPresence.oneRematch();
      RoomPresence.oneStart();
    }
  },
  /* a move shows on this phone at once, also before the server has answered for the first time */
  showBefore(id, change) {
    if (!this.db || this.synced || practice) return;
    const known = this.room.find(game => game.id === id);
    if (known) MoveNotes.merge(known, clone(change));
    else if (change.type) this.room.push({ id, ...clone(change) });
    else return;
    this.asLastTime = this.room;
    this.showGames();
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
  /* the app was opened without internet: games are kept on this phone until the shared room can be reached */
  onThisPhone: {
    collection: name => ({ doc: id => store.onThisPhone.doc(name + '/' + id) }),
    doc(path) {
      const [kind, id] = path.split('/');
      const keep = op => async x => {
        if (kind !== 'games') throw new Error('No connection for ' + path);
        MoveNotes.forLater(id, op, x);
        store.showGames();
      };
      return { create: keep('new'), set: keep('set'), update: keep('up') };
    },
  },
  async run(fn, localFn) {
    while (window.gamesOnTheWay && !this.db && !practice) await new Promise(done => setTimeout(done, 50));
    if ((this.db || this.noAnswer) && !practice) {
      try {
        const work = Promise.resolve(fn(this.db || this.onThisPhone));
        await notForLong(work.catch(e => this.notSaved(e)));
      } catch (error) {
        this.notSaved(error);
      }
      return;
    }
    localFn();
    this.saveLocal();
    this.pushLocal();
  },
  notSaved(error) {
    toast(
      window.firebaseTools
        ? error && error.code === 'permission-denied'
          ? 'This link’s key is wrong. Open your invite link again.'
          : 'Couldn’t save that move. Try again.'
        : error && error.code === 'invalid_argument'
          ? 'Couldn’t save that move. Open your invite link again, then try once more.'
          : 'Couldn’t save that move. Try again.',
    );
  },
  create(id, data) {
    return this.run(
      db => {
        this.showBefore(id, data);
        return db.collection('games').doc(id).set(data);
      },
      () => {
        this.local.games[id] = clone(data);
      },
    );
  },
  update(id, patch) {
    patch.updatedAt = now();
    attempt(() => {
      if (!practice && me) {
        const m = seenGet();
        if ((m.ids[id] || 0) < patch.updatedAt) {
          m.ids[id] = patch.updatedAt;
          seenSave();
        }
      }
    });
    attempt(() => {
      const game = games.find(game => game.id === id);
      if (
        game &&
        !practice &&
        game.status === 'active' &&
        game.turn === me &&
        patch.turn &&
        patch.turn !== me &&
        !(G[game.type] && G[game.type].ownSent)
      )
        setTimeout(showSentTick, 30);
    });
    /*
     * a 3-second undo for turn games. The move shows right away on this phone and is sent when the
     * bar runs out (or the app is closed).
     */
    const game = games.find(game => game.id === id);
    if (
      this.db &&
      !practice &&
      game &&
      UNDO_GAMES.has(game.type) &&
      game.status === 'active' &&
      (game.turn === me || this.pend[id])
    ) {
      const P = this.pend[id] || (this.pend[id] = { prev: clone(game), patch: {} });
      deepMerge(P.patch, clone(patch));
      deepMerge(game, clone(patch));
      clearTimeout(P.t);
      P.t = setTimeout(() => this.flush(id), 3000);
      P.until = Date.now() + 3000;
      undoBar();
      render();
      return Promise.resolve();
    }
    return this.run(
      db => {
        this.showBefore(id, patch);
        return db.doc('games/' + id).update(patch);
      },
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
    const i = games.findIndex(game => game.id === id);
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
  /* only this player's part is written, and nothing bought or given is ever dropped */
  keepOwn(character, o) {
    const gift = +(o && o.shop && o.shop.gift) || 0;
    if (character && gift > (+(character.shop && character.shop.gift) || 0))
      character = { ...character, shop: { ...(character.shop || o.shop), gift } };
    const a = o && o.shop && o.shop.own;
    if (!character || !Array.isArray(a) || !a.length) return character;
    const shop = character.shop || {},
      b = Array.isArray(shop.own) ? shop.own : [],
      own = [...new Set([...b, ...a])];
    return own.length === b.length && character.shop
      ? character
      : { ...character, shop: { ...(character.shop ? shop : o.shop), own } };
  },
  async putChar(db, seat, character, fresh) {
    if (!fresh || !window.charactersLoaded) {
      const c = await docAnswer(db, 'meta/chars');
      if (c) character = this.keepOwn(character, c[seat]);
    }
    const r = db.doc('meta/chars');
    return r.seat ? r.seat(seat, character) : r.update({ [seat]: character });
  },
  setChar(p, character) {
    character = this.keepOwn(character, (window.chars || {})[p]);
    const all = { ...(window.chars || {}), [p]: character };
    window.chars = all;
    KnownPlayers.keep(window.FAMILY_ROOM, { chars: all });
    if (practice && this.db) {
      return this.putChar(this.db, p, character, 1).catch(() => {});
    }
    if (practice) {
      attempt(() => {
        const k = 'gn2-local',
          x = JSON.parse(Saved.get(k) || '{}');
        x.meta = { ...(x.meta || {}), chars: all };
        Saved.set(k, JSON.stringify(x));
      });
      render();
      return;
    }
    if (window.firebaseTools && p === me) {
      attempt(() =>
        peopleStore.rooms.forEach(async room => {
          if (room.k === window.FAMILY_ROOM || !room.seat) return;
          const d2 = await roomDatabase(room.k);
          if (d2) this.putChar(d2, room.seat, character).catch(() => {});
        }),
      );
    }
    return this.run(
      db => this.putChar(db, p, character, 1),
      () => {
        this.local.meta = { ...(this.local.meta || {}), chars: all };
      },
    );
  },
};
