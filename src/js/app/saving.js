/* create-if-absent on one doc (called from roomDatabase's doc wrapper) */
window.createDocIfAbsent = function (fs, d, x) {
  if (fs && typeof fs.runTransaction === 'function')
    return new Promise((ok, no) => {
      let late = false;
      setTimeout(
        () => {
          late = true;
          no(new Error('no answer from the shared room'));
        },
        navigator.onLine ? 9000 : 1500,
      );
      fs.runTransaction(tx =>
        tx.get(d).then(s => {
          if (s.exists) return false;
          if (late) throw new Error('too late');
          tx.set(d, x);
          return true;
        }),
      ).then(ok, no);
    });
  return new Promise((ok, no) => {
    let done = false,
      un = null;
    const fin = ex => {
      if (done) return;
      done = true;
      setTimeout(() => {
        un && un();
      }, 0);
      if (ex) {
        ok(false);
        return;
      }
      try {
        Promise.resolve(d.set(x)).then(() => ok(true), no);
      } catch (error) {
        no(error);
      }
    };
    try {
      un = d.onSnapshot(
        s => fin(!!s.exists),
        () => fin(false),
      );
    } catch (error) {
      fin(false);
    }
  });
};
(() => {
  const RoomPresence = (window.RoomPresence = {});
  /* probes read where this phone is */
  RoomPresence.dbg = () => {
    let game = null;
    attempt(() => (game = cur()));
    return {
      screen: route.screen,
      id: route.id,
      g: game ? JSON.parse(JSON.stringify(game)) : null,
      me,
      n: games.length,
    };
  };
  store.createIfAbsent = async function (id, data) {
    const have = () => games.some(game => game.id === id);
    if (!this.db && this.noAnswer && !practice) return null;
    if (!this.db || practice) {
      if (this.local.games[id]) return false;
      await this.create(id, data);
      return true;
    }
    try {
      const d = this.db.collection('games').doc(id);
      if (d && d.create) {
        const r = await d.create(data);
        return r !== false;
      }
    } catch (error) {
      // no answer: the other phone may have started this one already, so mine becomes a game of its own
      report(error);
      return null;
    }
    if (have()) return false;
    await this.create(id, data);
    return true;
  };
  const alive = game =>
    !!game && game.status !== 'done' && !game.archived && !(game.arch && (game.arch.p1 || game.arch.p2));
  RoomPresence.idFor = from => {
    for (let n = 0; n < 60; n++) {
      const id = from + 'r' + (n || ''),
        game = games.find(game => game.id === id);
      if (!game) return { id, open: false };
      if (alive(game)) return { id, open: true };
    }
    return { id: from + 'r' + Date.now().toString(36), open: false };
  };
  const left = new Set(); // second games that went away again
  RoomPresence.make = async function (from, doc) {
    const s = RoomPresence.idFor(from);
    if (s.open) return { id: s.id, made: false };
    const slow = setTimeout(() => toast('Slow connection. Your next game is coming.'), 1800);
    let made = await store.createIfAbsent(s.id, doc);
    clearTimeout(slow);
    if (made === null) {
      doc.twinOf = s.id;
      s.id += me + Date.now().toString(36);
      await store.create(s.id, doc);
      made = !left.has(s.id);
      if (!made) s.id = doc.twinOf;
    }
    RoomPresence.last = { id: s.id, made, from, t: Date.now() };
    return { id: s.id, made };
  };
  /*
   * Both pressed "Play again" while this phone got no answer: now there are two new games and each player waits in
   * their own. As long as nobody has moved in mine, mine goes away and both play the other one.
   */
  RoomPresence.oneRematch = function () {
    if (practice || !me || !store.db) return;
    for (const mine of games) {
      const first = mine.twinOf;
      if (!first || !mine.id.startsWith(first + me) || !alive(mine) || left.has(mine.id)) continue;
      const theirs = games.find(game => game.id === first);
      if (!alive(theirs)) continue;
      left.add(mine.id);
      const write = (id, change) =>
        store.run(
          db => db.doc('games/' + id).update(change),
          () => {},
        );
      if (mine.rematchOf) write(mine.rematchOf, { rematchId: first, rematch: { id: first, by: theirs.by } });
      write(mine.id, { arch: { p1: true, p2: true } });
      if (route.screen === 'game' && route.id === mine.id) go(first);
    }
  };
  /*
   * Both started the same game at the same moment, side by side on the sofa: each would wait in their own. The one
   * who was a little later goes over to the other game, as long as they have not moved yet. Rounds for a score are
   * played alone anyway, and in Hangman each may well have picked a word for the other.
   */
  RoomPresence.oneStart = function () {
    if (practice || !me || !store.db || route.screen !== 'game') return;
    const mine = games.find(game => game.id === route.id);
    if (!mine) return;
    if (mine.movedTo && alive(games.find(game => game.id === mine.movedTo))) return go(mine.movedTo);
    const untouched = mine.by === me && mine.updatedAt === mine.createdAt && now() - mine.createdAt < 120000;
    if (!untouched || !alive(mine) || mine.rematchOf || mine.res || mine.custom || mine.type === 'hang') return;
    const first = games.find(
      game =>
        game.type === mine.type &&
        game.by === other(me) &&
        alive(game) &&
        !game.rematchOf &&
        !game.custom &&
        Math.abs(mine.createdAt - game.createdAt) < 20000 &&
        (game.createdAt < mine.createdAt || (game.createdAt === mine.createdAt && game.id < mine.id)),
    );
    if (!first || left.has(mine.id)) return;
    left.add(mine.id);
    store.run(
      db => db.doc('games/' + mine.id).update({ arch: { p1: true, p2: true }, movedTo: first.id }),
      () => {},
    );
    go(first.id);
    toast(nameOf(other(me)) + ' started it too, so you’re both in that game.');
  };
  /* when a game opens: its banner is no longer needed, and theirs may have been here before mine was open */
  let openedLast = null;
  around(render, (next, ...args) => {
    next(...args);
    if (route.id === openedLast) return;
    openedLast = route.id;
    const banner = document.querySelector('.alert-pop [data-act=open]');
    if (banner && banner.dataset.id === route.id) banner.closest('.alert-pop').remove();
    if (route.id) setTimeout(RoomPresence.oneStart, 0);
  });
  /* the other player's rematch won the race: open it as soon as it is in the list (nothing of mine was written) */
  RoomPresence.join = function (id, from) {
    const startTime = performance.now();
    RoomPresence.want = id;
    const tick = () => {
      if (RoomPresence.want !== id) return;
      const game = games.find(game => game.id === id);
      if (game) {
        RoomPresence.want = null;
        if (route.screen === 'game' && route.id !== from && route.id !== id) return;
        if (!(route.screen === 'game' && route.id === id)) go(id);
        return;
      }
      const waited = performance.now() - startTime;
      // it is in the room, only this phone does not hear of it
      if (waited > 2500) Line.again();
      if (waited > 20000) {
        RoomPresence.want = null;
        toast('Couldn’t open the next game. Try again.');
        return;
      }
      setTimeout(tick, 30);
    };
    tick();
  };

  /* cleared is per player. arch.<seat> on the doc; the old shared flag still hides a game for both */
  window.isArchived = function (game, seat) {
    const s = seat || me;
    if (game && game.arch && s && game.arch[s]) game.archived = true;
    return game;
  };
  {
    const up0 = store.update;
    store.update = function (id, patch) {
      try {
        if (
          patch &&
          this.db &&
          !practice &&
          me &&
          Object.keys(patch).length === 1 &&
          Object.prototype.hasOwnProperty.call(patch, 'archived')
        ) {
          const a = !!patch.archived,
            p = a ? { arch: { [me]: true } } : { arch: { [me]: false }, archived: false };
          return this.run(
            db => db.doc('games/' + id).update(p),
            () => {},
          );
        }
      } catch (error) {
        report(error);
      }
      return up0.apply(this, arguments);
    };
  }

  /* a game I am in ends while I am somewhere else */
  const ST = {},
    LIVE = [];
  let doneWatchStarted = 0;
  function doneWatch() {
    if (practice || !me || !store.db) return;
    const first = !doneWatchStarted;
    let hit = 0;
    for (const game of games) {
      if (!game || !G[game.type]) continue;
      const was = ST[game.id];
      ST[game.id] = game.status;
      if (first || was === undefined || was === 'done' || game.status !== 'done' || game.archived) continue;
      if (route.screen === 'game' && route.id === game.id) continue;
      if (document.hidden) continue;
      hit++;
      LIVE.push({ id: game.id, t: Date.now() });
    }
    if (games.length) doneWatchStarted = 1;
    if (hit) {
      playSound('ding');
    }
  }
  /* a result I have looked at (its done screen) never badges again, whatever is written to that game later (a rematch link) */
  let saveDone = null,
    saveDoneSeat = null;
  const savedDone = () => {
    if (saveDone && saveDoneSeat === me) return saveDone;
    saveDoneSeat = me;
    saveDone = Saved.json('gn-seen-done-' + me, {});
    return saveDone;
  };
  window.finishedSeen = savedDone;
  function markSaved(game) {
    try {
      if (!game || game.status !== 'done' || practice || !me) return;
      const m = savedDone();
      if (m[game.id]) return;
      m[game.id] = 1;
      const ks = Object.keys(m);
      if (ks.length > 200) for (const k of ks.slice(0, ks.length - 150)) delete m[k];
      Saved.set('gn-seen-done-' + me, JSON.stringify(m));
    } catch (error) {
      report(error);
    }
  }
  {
    around(shellGame, (next, ...args) => {
      const [g] = args;
      attempt(() => markSaved(g));
      return next(...args);
    });
  }

  window.finishedCount = function () {
    try {
      if (practice || !me) return 0;
      let n = 0;
      for (const game of games)
        if (game && G[game.type] && game.status === 'done' && !game.archived && isFresh(game) && !savedDone()[game.id])
          n++;
      return n;
    } catch (_) {
      return 0;
    }
  };
  {
    around(render, (next, ...args) => {
      attempt(() => doneWatch());
      return next(...args);
    });
  }
  document.addEventListener(
    'click',
    event => {
      const button = event.target && event.target.closest && event.target.closest('[data-act=live-x]');
      if (!button) return;
      event.stopPropagation();
      event.preventDefault();
      LIVE.length = 0;
      playEffect('tick', { pitch: 0.9 });
      render();
    },
    true,
  );

  /* Settings names the colour each player has picked */
  window.colorNameOf = function (p) {
    try {
      const c = String(PLAYER_COLORS[p] || '').toUpperCase(),
        i = GAME_COLORS.findIndex(x => String(x).toUpperCase() === c);
      if (i >= 0) return GAME_COLOR_NAMES[i].toLowerCase();
    } catch (error) {
      report(error);
    }
    return p === 'p1' ? 'pink' : 'blue';
  };

  /* outside games the toast sits on the title row (it dropped in under the header, on top of the first row of content) */
  {
    around(toast, (next, ...args) => {
      const r = next(...args);
      requestAnimationFrame(() => {
        const toast = document.getElementById('toast');
        if (toast && !toast.hidden && !document.body.classList.contains('ingame')) {
          let q = null;
          for (const element of document.querySelectorAll('.wrap>header.top,#view>.bar')) {
            const box = element.getBoundingClientRect();
            if (box.height > 0 && box.bottom < innerHeight * 0.4 && (!q || box.bottom > q.bottom)) q = box;
          }
          if (q) {
            const height = toast.offsetHeight || 40;
            toast.style.top = Math.max(4, Math.round(q.top + (q.height - height) / 2)) + 'px';
          }
        }
      });
      return r;
    });
  }

  /*
   * option chips ease from the old colours to the new ones (the sheet is rebuilt on every pick, so a
   * CSS transition never ran)
   */
  document.addEventListener(
    'click',
    event => {
      const button = event.target && event.target.closest && event.target.closest('#modal .opt[data-act=opt]');
      if (!button || button.disabled || button.getAttribute('aria-pressed') === 'true') return;
      const row = button.parentElement,
        old = row && row.querySelector('.opt[aria-pressed=true]');
      if (!old) return;
      const cs = x => {
          const style = getComputedStyle(x);
          return { backgroundColor: style.backgroundColor, color: style.color };
        },
        A = cs(old),
        B = cs(button),
        f = button.dataset.f,
        k = button.dataset.k,
        v1 = button.dataset.v,
        v0 = old.dataset.v;
      const run = () => {
        try {
          if (LESS_MOTION) return;
          const q = v =>
            [...document.querySelectorAll('#modal .opt[data-act=opt]')].find(
              element => element.dataset.k === k && element.dataset.f === f && element.dataset.v === v,
            );
          const n1 = q(v1),
            n0 = q(v0);
          if (n1 && n1.getAttribute('aria-pressed') === 'true' && n1.animate)
            n1.animate([B, cs(n1)], { duration: 120, easing: 'ease-out' });
          if (n0 && n0.getAttribute('aria-pressed') !== 'true' && n0.animate)
            n0.animate([A, cs(n0)], { duration: 120, easing: 'ease-out' });
        } catch (error) {
          report(error);
        }
      };
      try {
        const channel = new MessageChannel();
        channel.port1.onmessage = () => {
          channel.port1.close();
          run();
        };
        channel.port2.postMessage(0);
      } catch (_) {
        setTimeout(run, 0);
      }
    },
    true,
  );
})();
