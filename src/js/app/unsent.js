/*
 * Moves on their way. Every write to a game is noted on this phone until the shared room has it, so a move is never
 * lost when the connection drops or the phone closes the app: the next time the app is open the move is shown as made
 * and sent again. Each write says when it was made (sent.<seat> in the game), so none is ever counted twice.
 */
const MoveNotes = {
  SLOT: 'gn-outbox',
  PATIENCE: 15000, // a try on a dead connection never ends by itself; a second one can't count a move twice
  visit: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  others: null, // visits of this app that are open right now in another tab
  last: 0,
  all() {
    const kept = Saved.json(this.SLOT, {});
    for (const [key, note] of Object.entries(kept))
      if (note && note.op)
        // as noted by older versions
        kept[key] = { was: 'active', moves: [{ op: note.op, x: note.x, at: +note.at || 0, visit: '' }] };
    return kept;
  },
  save(all) {
    if (Object.keys(all).length) Saved.set(this.SLOT, JSON.stringify(all));
    else Saved.remove(this.SLOT);
  },
  /* always later than the one before, also when this phone's clock is set back */
  stamp() {
    this.last = Math.max(now(), this.last + 1);
    return this.last;
  },
  /* like the shared room does it: parts that are not named stay, an empty part empties */
  merge(into, from) {
    const isPart = v => v && typeof v === 'object' && !Array.isArray(v);
    for (const [k, v] of Object.entries(from))
      if (isPart(v) && Object.keys(v).length && isPart(into[k])) this.merge(into[k], v);
      else into[k] = v;
    return into;
  },
  add(key, move, was) {
    const all = this.all(),
      note = (all[key] = all[key] || { was, moves: [] }),
      before = note.moves[note.moves.length - 1],
      names = x => Object.keys(x).sort().join();
    // a game that says how far it is every second needs only the newest of those
    if (before && before.visit === move.visit && before.op === move.op && names(before.x) === names(move.x))
      note.moves[note.moves.length - 1] = { ...move, x: this.merge(before.x, move.x) };
    else note.moves.push(move);
    this.save(all);
  },
  drop(key, when) {
    const all = this.all();
    if (!all[key]) return;
    all[key].moves = all[key].moves.filter(move => !when(move));
    if (!all[key].moves.length) delete all[key];
    this.save(all);
  },
  /* from an earlier visit, so nobody else will send it */
  leftBehind(move) {
    return move.visit !== this.visit && !(this.others || []).includes(move.visit);
  },
  async lookAround() {
    const locks = navigator.locks;
    if (!locks || !locks.query) return (this.others = []);
    const { held } = await locks.query();
    this.others = held
      .map(l => l.name)
      .filter(n => n.startsWith('gn-visit-'))
      .map(n => n.slice(9));
    return this.others;
  },
  refused: error => /permission-denied|invalid-argument|not-found/.test((error && error.code) || ''),

  /* a write to a game; send() hands it to the database, which keeps trying as long as the app is open */
  write(path, op, x, send) {
    const match = /^gn\/([^/]+)\/games\/([^/]+)$/.exec(path || '');
    if (!match) return send(x);
    const key = match[1] + '/' + match[2],
      note = this.all()[key],
      stamp = this.stamp(),
      known = games.find(game => game.id === match[2]);
    if (match[1] === window.FAMILY_ROOM && P.includes(me)) x = { ...x, sent: { ...(x.sent || {}), [me]: stamp } };
    // a second "Play again" game that is being played stays (see oneRematch in saving.js)
    if (op === 'up' && known && known.twinOf && !x.arch) x = { ...x, twinOf: null };
    const move = { op, x, at: stamp, visit: this.visit, seat: me };
    // earlier moves of this game are still waiting: this one goes after them
    if (op !== 'new' && note && note.moves.some(move => this.leftBehind(move))) {
      this.add(key, { ...move, visit: '' });
      store.showGames();
      this.sendLeftBehind();
      return Promise.resolve();
    }
    this.add(key, move, known ? known.status : 'active');
    const mine = m => m.visit === this.visit && m.at <= stamp;
    return Promise.resolve()
      .then(() => send(x))
      .then(
        done => {
          this.drop(key, mine);
          Line.works();
          Alerts.go();
          return done;
        },
        e => {
          if (this.refused(e) || op === 'new') this.drop(key, mine);
          throw e;
        },
      );
  },
  /* no database yet (the app was opened without internet): keep it for later */
  later(id, x) {
    if (window.FAMILY_ROOM && x) this.forLater(id, 'set', x);
  },
  forLater(id, op, x) {
    const known = games.find(game => game.id === id);
    this.add(
      window.FAMILY_ROOM + '/' + id,
      { op, x: toRoom(x), at: this.stamp(), visit: '', seat: me },
      known ? known.status : 'active',
    );
  },
  /* the oldest move of this game that the shared room may not have yet: when it was made, or 0 */
  waiting(id) {
    const note = this.all()[window.FAMILY_ROOM + '/' + id];
    return note && note.moves.length ? note.moves[0].at : 0;
  },
  oldest() {
    let first = 0;
    for (const { moves } of Object.values(this.all()))
      for (const move of moves) if (!first || move.at < first) first = move.at;
    return first;
  },
  /* the room's games with the moves left behind made on them */
  onTop(list) {
    const room = window.FAMILY_ROOM + '/',
      seen = [];
    for (const [key, { was, moves }] of Object.entries(this.all())) {
      if (!key.startsWith(room)) continue;
      const id = key.slice(room.length);
      let game = list.find(game => game.id === id);
      const has = game && game.sent ? +game.sent[me] || 0 : 0;
      if (game && has) seen.push([key, has]);
      for (const move of moves) {
        if (!this.leftBehind(move) || move.at <= has) continue;
        if (!game) {
          if (move.op !== 'up') list.push((game = { id, ...fromRoom(clone(move.x)) }));
        } else if (move.op === 'up' && (game.status !== 'done' || was === 'done')) {
          const after = this.merge(clone(game), fromRoom(clone(move.x)));
          list[list.indexOf(game)] = after;
          game = after;
        }
      }
    }
    for (const [key, has] of seen) this.drop(key, m => this.leftBehind(m) && m.at <= has);
    return list;
  },
  /* what is left to do when the shared room has this game: nothing, or this write */
  still({ was, moves }, game) {
    const seat = moves[0].seat || me,
      has = game && game.sent ? +game.sent[seat] || 0 : 0,
      left = moves.filter(move => this.leftBehind(move) && move.at > has);
    if (!left.length) return null;
    const isNew = left[0].op !== 'up';
    if (game ? isNew || (game.status === 'done' && was !== 'done') : !isNew) return null;
    const x = left.reduce((all, m) => this.merge(all, m.x), {});
    return { whole: isNew, x: this.merge(x, { sent: { [seat]: left[left.length - 1].at } }) };
  },
  async sendLeftBehind() {
    if (this.sending || !window.firebaseTools || practice) return;
    this.sending = true;
    try {
      await this.lookAround();
      for (const [key, note] of Object.entries(this.all())) {
        if (!note.moves.some(move => this.leftBehind(move))) continue;
        const [room, id] = key.split('/'),
          db = await roomDatabase(room);
        if (!db || !db.raw) return;
        const upTo = Math.max(...note.moves.map(move => move.at));
        try {
          await answerWithin(
            this.PATIENCE,
            db.change('games/' + id, game => this.still(note, game)),
          );
        } catch (error) {
          if (!this.refused(error)) return; // no connection: the next round tries again
        }
        this.drop(key, m => this.leftBehind(m) && m.at <= upTo);
      }
      Alerts.go();
    } catch (error) {
      report(error);
    } finally {
      this.sending = false;
    }
  },
};
if (navigator.locks) navigator.locks.request('gn-visit-' + MoveNotes.visit, () => new Promise(() => {})).catch(report);
window.GameOutbox = MoveNotes;
setTimeout(() => MoveNotes.sendLeftBehind(), 1500);
setInterval(() => MoveNotes.sendLeftBehind(), 8000);
addEventListener('online', () => MoveNotes.sendLeftBehind());

/*
 * The database notices only after a while (up to a minute) that a connection is dead. Moves can still go out then
 * while nothing comes in anymore. So after a lock, when a move gets no answer, and when this phone does not hear its
 * own "I am here" back from the room, it is told to connect again.
 */
const Line = {
  hiddenAt: 0,
  last: 0,
  beatAt: 0, // when the "I am here" was sent that has not come back yet
  tries: 0, // since the room last answered
  works() {
    this.tries = 0;
    this.beatAt = 0;
  },
  /* on a very slow connection one try can take half a minute: each gets more time than the one before */
  timeForTry() {
    return Math.min(12000 * 2 ** Math.max(this.tries - 1, 0), 60000);
  },
  async again() {
    if (!store.db || !store.db.reconnect || Date.now() - this.last < this.timeForTry()) return;
    this.tries++;
    this.last = Date.now();
    this.beatAt = 0;
    await store.db.reconnect().catch(report);
    MoveNotes.sendLeftBehind();
  },
  look() {
    netBar();
    if (document.hidden || !navigator.onLine) return;
    const move = !practice && MoveNotes.oldest();
    if ((move && now() - move > 9000) || (this.beatAt && Date.now() - this.beatAt > 7000)) this.again();
  },
};
setInterval(() => Line.look(), 2000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) Line.hiddenAt = Date.now();
  else if (Date.now() - Line.hiddenAt > 5000) {
    Line.tries = 0;
    Line.again();
  }
});
addEventListener('online', () => (Line.tries = 0));

/* gives up on work that takes too long, so that it can be tried again */
function answerWithin(ms, work) {
  return new Promise((ok, no) => {
    work.then(ok, no);
    setTimeout(() => no(new Error('no answer in time')), ms);
  });
}

/* waits for the shared room, but not for long: the move is on this phone already and goes on by itself */
function notForLong(work, ms = 700) {
  return new Promise((ok, no) => {
    work.then(ok, no);
    setTimeout(ok, ms);
  });
}

/*
 * "Your turn" for the other phone. It goes out once the move is in the shared room, a moment after it was made, or at
 * once when this phone is locked or the app closed. Kept on this phone until it went out.
 */
const Alerts = {
  SLOT: 'gn-alerts',
  MOMENT: 3600,
  APART: 15000, // two moves in the same game shortly after each other are one alert
  timers: {},
  key: id => window.FAMILY_ROOM + '/' + id,
  all: () => Saved.json('gn-alerts', {}),
  put(id, alert) {
    const all = this.all();
    if (alert) all[this.key(id)] = alert;
    else delete all[this.key(id)];
    if (Object.keys(all).length) Saved.set(this.SLOT, JSON.stringify(all));
    else Saved.remove(this.SLOT);
  },
  add(id, kind, wait = this.MOMENT) {
    const known = this.all()[this.key(id)];
    this.put(id, { kind: known && known.kind !== 'turn' ? known.kind : kind, at: Date.now() });
    this.later(id, wait);
  },
  later(id, ms) {
    clearTimeout(this.timers[id]);
    // a locked phone may be put to sleep any moment
    this.timers[id] = setTimeout(() => this.send(id, document.hidden), document.hidden ? 0 : ms);
  },
  /* a move just arrived in the room, or the app was opened again */
  go() {
    for (const key of Object.keys(this.all())) {
      const [room, id] = key.split('/');
      if (room === window.FAMILY_ROOM && !this.timers[id]) this.later(id, 1200);
    }
  },
  words(game, kind) {
    const mine = nameOf(me),
      title = pushTitle(game);
    if (game.status === 'done')
      return [
        title,
        game.winner === other(me)
          ? `You won ${title}! 🎉`
          : game.winner === me
            ? `${mine} won ${title}. Play again?`
            : `${title} is over.`,
      ];
    if (kind === 'again') return [`${mine} wants to play again`, `${title}. Your move, tap to play.`];
    if (kind === 'new') return [`${mine} sent you ${title}!`, 'Your move. Tap to play.'];
    if (kind === 'first') return [`${mine} sent you ${title}!`, `${mine} went first. Your move!`];
    return [`Your turn: ${title}`, `${mine} made a move. Tap to play.`];
  },
  /* leaving: this phone is being locked or the app closed, there is no later */
  async send(id, leaving) {
    clearTimeout(this.timers[id]);
    delete this.timers[id];
    const alert = this.all()[this.key(id)],
      game = games.find(game => game.id === id);
    if (!alert || !pushOn() || !me) return;
    if (!game) {
      if (store.synced && Date.now() - alert.at > 60000) this.put(id, null);
      return;
    }
    let mine = false;
    attempt(() => (mine = game.status === 'active' && !!G[game.type].myMove(game)));
    if (mine || game.archived || Date.now() - alert.at > 864e5) return this.put(id, null);
    // not in the room yet: go() comes back when it is. A phone that is being locked trusts a move of a moment ago
    const made = MoveNotes.waiting(id);
    if (made && !(leaving && navigator.onLine && now() - made < 8000)) return;
    const looking = hereNow() && hereIn(id);
    if (looking) {
      if (!leaving) this.later(id, 15000);
      return;
    }
    const since = Date.now() - (PUSH.last[id] || 0);
    if (!leaving && since < this.APART && alert.kind === 'turn' && game.status === 'active')
      return this.later(id, this.APART - since);
    const before = PUSH.last[id];
    PUSH.last[id] = Date.now();
    if (leaving) this.put(id, null);
    const ok = await pushSend(other(me), ...this.words(game, alert.kind), { id });
    const has = this.all()[this.key(id)];
    if (ok) {
      if (has && has.at === alert.at) this.put(id, null);
      if (alert.kind !== 'turn') toast(`Sent! ${nameOf(other(me))} gets a notification.`);
    } else if (this.hasAddress()) {
      PUSH.last[id] = before;
      if (!has) this.put(id, alert);
      if (!leaving && (alert.tries = (alert.tries || 0) + 1) < 5) {
        this.put(id, alert);
        this.later(id, 20000);
      } else if (!leaving) this.put(id, null);
    } else this.put(id, null);
  },
  hasAddress: () => !!(PUSH.t[other(me)] || alertPhones(other(me)).length),
  leave() {
    for (const key of Object.keys(this.all())) {
      const [room, id] = key.split('/');
      if (room === window.FAMILY_ROOM) this.send(id, true);
    }
  },
};
addEventListener('pagehide', () => Alerts.leave());
document.addEventListener('visibilitychange', () =>
  document.hidden ? Alerts.leave() : setTimeout(() => Alerts.go(), 1500),
);
