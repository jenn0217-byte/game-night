/* play with anyone (one private room per pair, personal links, invites) */
const peopleStore = { pkey: null, person: null, rooms: [], sum: {}, reg: null, ready: false };
const randomRoomKey = () => {
  const a = new Uint8Array(18);
  crypto.getRandomValues(a);
  return btoa(String.fromCharCode(...a))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
};
function loadPeople() {
  peopleStore.rooms = Saved.json('gn-rooms', []);
  peopleStore.off = Saved.json('gn-off', {});
  peopleStore.pkey = Saved.get('gn-person') || null;
}
function savePeople() {
  Saved.set('gn-rooms', JSON.stringify(peopleStore.rooms));
  if (peopleStore.pkey) Saved.set('gn-person', peopleStore.pkey);
}
function addPeopleRoom(k, seat, extra) {
  let room = peopleStore.rooms.find(room => room.k === k);
  if (!room) {
    room = { k, seat: seat || null };
    peopleStore.rooms.push(room);
  } else if (seat) room.seat = seat;
  Object.assign(room, extra || {});
  savePeople();
  return room;
}
const multi = () => !!window.firebaseTools && !practice && !!window.FAMILY_ROOM;
const appLink = h => location.origin + location.pathname + '#' + h;
const NO_CONNECTION = 'No connection. Check your internet and try again.';
/* null: there is no such record, or no answer in 9 seconds */
const docOnce = (db, path) => docAnswer(db, path).catch(() => null);
/* for a record that is changed and saved again: without an answer from the server it stops there, or what was in it would be lost */
function docAnswer(db, path) {
  return new Promise((ok, no) => {
    let done = false,
      un = null;
    const none = () => {
      if (done) return;
      done = true;
      no(new Error(NO_CONNECTION, { cause: path }));
      attempt(() => typeof un === 'function' && un());
    };
    const fin = v => {
      if (done) return;
      done = true;
      ok(v);
      attempt(() => typeof un === 'function' && un());
    };
    try {
      un = db.doc(path).onSnapshot(s => (s.exists || !s.unsure) && fin(s.exists ? s.data() : null), none);
    } catch (_) {
      none();
    }
    setTimeout(none, 9000);
  });
}
/* a write that has to be there before the next step: after 9 seconds it counts as no connection */
const orNoConnection = work =>
  Promise.race([work, new Promise((_, no) => setTimeout(() => no(new Error(NO_CONNECTION)), 9000))]);
/* what this phone knows about another room, before anything has come in */
function knownRoom(room) {
  return (peopleStore.sum[room.k] = peopleStore.sum[room.k] || {
    names: {},
    chars: null,
    ...KnownPlayers.load(room.k),
    games: LastGames.other(room.k).map(game => isArchived({ ...game, _room: room.k }, room.seat)),
    seat: room.seat,
  });
}
/* the games with everyone else as this phone last saw them, for the first picture of the menu */
async function showKnownRooms() {
  await Promise.race([LastGames.othersRead, new Promise(done => setTimeout(done, 80))]);
  for (const room of peopleStore.rooms) if (room.seat && room.k !== window.FAMILY_ROOM) attempt(() => knownRoom(room));
}
/* other rooms: a light listener each, so home can show every game with everyone */
async function watchPeople() {
  for (const room of peopleStore.rooms) {
    if (room.k === window.FAMILY_ROOM || (peopleStore.sum[room.k] || {}).listening) continue;
    const state = knownRoom(room);
    state.listening = true;
    const db = await roomDatabase(room.k);
    if (!db) continue;
    db.collection('games').onSnapshot(
      s => {
        if (s.unsure && !s.docs.length) return; // no answer yet, which is not the same as no games
        const list = s.docs.filter(doc => doc.exists).map(doc => ({ id: doc.id, ...doc.data() }));
        LastGames.keepOther(room.k, list).catch(report);
        state.games = list.map(game => isArchived({ ...game, _room: room.k }, state.seat || room.seat));
        if (!s.unsure) farGameSent(room, state);
        renderPeopleSoon();
      },
      () => {},
    );
    db.doc('meta/players').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d && d.names) {
          state.names = d.names;
          KnownPlayers.keep(room.k, { names: d.names, acct: d.acct || {} });
          state.acct = d.acct || {};
          if (d.same) {
            state.same = d.same;
            linkSame(room.k, d);
          }
          if (d.invite) state.invite = d.invite;
          renderPeopleSoon();
        }
      },
      () => {},
    );
    db.doc('meta/chars').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d) {
          state.chars = d;
          KnownPlayers.keep(room.k, { chars: d });
          renderPeopleSoon();
        }
      },
      () => {},
    );
  }
  refreshAlerts();
}
/* a friend of another room sends a game while I play: the same card slides down as for a game in this room */
function farGameSent(room, state) {
  const told = state.told;
  state.told = new Set(state.games.map(game => game.id));
  if (!told || practice || route.screen !== 'game' || document.hidden || (peopleStore.off || {})[room.k]) return;
  const sent = state.games.find(
    game => !told.has(game.id) && G[game.type] && game.by && game.by !== state.seat && game.status !== 'done',
  );
  if (!sent) return;
  withRoom(room.k, () => showSentPop({ g: sent, k: sent.rematchOf ? 'rematch' : 'new', room: room.k }));
}
let peopleRenderTimer = 0;
function renderPeopleSoon() {
  clearTimeout(peopleRenderTimer);
  peopleRenderTimer = setTimeout(() => {
    if (route.screen === 'home') render();
    else updateBadge();
  }, 120);
}
/* run fn as if this phone were in another room (names, seat and characters swap for a moment) */
function withRoom(k, fn) {
  if (!k || k === window.FAMILY_ROOM) return fn();
  const state = peopleStore.sum[k];
  if (!state) return '';
  const keep = { names, me, chars: window.chars };
  try {
    names = { ...window.defaultNames, ...state.names };
    me = state.seat || me;
    window.chars = state.chars || { [me]: keep.chars && keep.chars[keep.me] };
    return fn();
  } finally {
    names = keep.names;
    me = keep.me;
    window.chars = keep.chars;
  }
}
function peopleList() {
  // one entry per room: who you play with there
  const out = [];
  for (const room of peopleStore.rooms) {
    if ((peopleStore.off || {})[room.k]) continue;
    const act = room.k === window.FAMILY_ROOM,
      state = act ? { games, names, chars: window.chars, seat: me } : peopleStore.sum[room.k];
    if (!state) continue;
    const seat = act ? me : state.seat || room.seat;
    if (!seat) continue;
    const o = seat === 'p1' ? 'p2' : 'p1';
    const gs = (act ? games : state.games).filter(game => G[game.type] && !game.archived);
    let turns = [];
    withRoom(act ? null : room.k, () => {
      turns = gs.filter(
        game =>
          game.status !== 'done' &&
          (isMyMove(game) || isLiveGame(game)) &&
          !isOlderGame(game) &&
          !isOlderGameHidden(game),
      );
    });
    out.push({
      k: room.k,
      act,
      seat,
      o,
      name: (state.names && state.names[o]) || room.with || (window.defaultNames || {})[o],
      u: ((act ? window.accountOwners : state.acct) || {})[o] || '',
      turns: turns.length,
      waiting: turns.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0], // my turn, the newest first
      games: gs,
      all: act ? games : state.games, // for the score: also what was played on the big screen
    });
  }
  /* the same person invited twice: the empty copy stays off the list */
  const played = p => p.games.filter(game => game.status === 'done').length,
    last = p => Math.max(0, ...p.games.map(game => game.updatedAt || 0)),
    best = (a, b) => !!b.u - !!a.u || played(b) - played(a) || last(b) - last(a);
  return out.filter(
    p =>
      p.u ||
      p.act ||
      played(p) ||
      now() - last(p) < OLDER_GAMES_MS ||
      out.filter(x => sameName(x.name, p.name)).sort(best)[0] === p,
  );
}
function roomSwitch(k, then) {
  const room = peopleStore.rooms.find(room => room.k === k);
  if (!room) return;
  peopleStore.leaving = true;
  Visit.set('gn-active', k);
  if (room.seat) Saved.set('gn2-me', room.seat);
  Saved.set('gn-room', k);
  if (then) Visit.set('gn-then', JSON.stringify(then));
  const element = document.createElement('div');
  element.id = 'splash';
  element.innerHTML =
    '<div class="splin"><p class="splbrand"><span class="d" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Lavi Games</p></div>';
  document.body.appendChild(element);
  setTimeout(() => location.reload(), 60);
}
function afterPeople() {
  if (peopleStore.leaving) return; // what comes next is for the page that opens now
  let t = null;
  attempt(() => {
    t = JSON.parse(Visit.get('gn-then') || 'null');
    Visit.remove('gn-then');
  });
  if (!t) return;
  if (t.open) {
    const go2 = () => {
      if (!window.gamesOnTheWay && games.some(game => game.id === t.open)) go(t.open);
      else setTimeout(go2, 250);
    };
    setTimeout(go2, 200);
  }
  if (t.newk) {
    setTimeout(async () => {
      const k = t.newk;
      if (NO_SHEET_GAMES.has(k) && G[k]) await G[k].start();
      else openModal('new-' + k);
    }, 400);
  }
  if (t.tab) {
    setTab(t.tab);
    render();
  }
}
/* this phone's own name (its person record, else its first room) */
async function openMyName() {
  if (peopleStore.pkey) {
    const d = await roomDatabase(peopleStore.pkey);
    const P = d && (await docOnce(d, 'meta/me'));
    if (P && P.name) return P.name;
  }
  const room = peopleStore.rooms.find(room => room.seat);
  if (!room) return '';
  const d = await roomDatabase(room.k);
  const P = d && (await docOnce(d, 'meta/players'));
  return (P && P.names && P.names[room.seat]) || '';
}
/* a link made for a different name asks before adding those games to this phone's person */
function openMergeQuestion(their, mine) {
  return new Promise(ok => {
    const element = document.createElement('div');
    element.id = 'gnask';
    element.setAttribute('role', 'dialog');
    element.setAttribute('aria-modal', 'true');
    element.style.cssText =
      'position:fixed;inset:0;z-index:2147483000;background:rgba(10,12,20,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px';
    const e = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    element.innerHTML = `<div style="background:#fff;color:#1c1c22;border-radius:22px;padding:22px 20px calc(18px + env(safe-area-inset-bottom));max-width:420px;width:100%;font:16px/1.4 system-ui,-apple-system,sans-serif"><h2 style="margin:0 0 8px;font-size:21px">This link is for ${e(their)}</h2><p style="margin:0 0 16px;color:#555">This phone plays as ${e(mine)}. Are you ${e(their)}? If you say yes, these games are added for ${e(mine)}. This phone stays ${e(mine)} either way.</p><button data-a="y" style="display:block;width:100%;min-height:48px;border:0;border-radius:14px;background:#1c1c22;color:#fff;font:600 16px system-ui;margin-bottom:8px">Yes, that’s me</button><button data-a="n" style="display:block;width:100%;min-height:48px;border:0;border-radius:14px;background:#eee;color:#1c1c22;font:600 16px system-ui">No, it’s for someone else</button></div>`;
    element.addEventListener('click', event => {
      const button = event.target.closest('[data-a]');
      if (!button) return;
      element.remove();
      if (button.dataset.a === 'n') setTimeout(() => toast('Send that link to ' + their + '.'), 1200);
      ok(button.dataset.a === 'y');
    });
    document.body.appendChild(element);
  });
}
/* 1+2: write the merged rooms to the person record, carry my name + character into the new room */
async function openPinSheet() {
  if (!multi() || !me) return;
  try {
    const pk = await myPeopleRecord();
    if (pk && location.hash !== '#p=' + pk)
      history.replaceState(null, '', location.pathname + location.search + '#p=' + pk);
  } catch (error) {
    report(error);
  }
}
async function openMerge() {
  const openSeatMerge = window.openSeatMerge;
  if (!openSeatMerge) return;
  window.openSeatMerge = null;
  try {
    if (openSeatMerge.add.length) {
      const db = await roomDatabase(openSeatMerge.into);
      const P = await docAnswer(db, 'meta/me');
      const rooms = ((P && P.rooms) || []).filter(x => !openSeatMerge.add.some(a => a.k === x.k));
      openSeatMerge.add.forEach(a => rooms.push(a));
      await db.doc('meta/me').update({ rooms });
    }
  } catch (error) {
    report(error);
  }
  const carry = openSeatMerge.carry;
  if (!carry) return;
  try {
    const od = await roomDatabase(carry.from.k);
    const ch = await docOnce(od, 'meta/chars'),
      pl = await docOnce(od, 'meta/players');
    const look = ch && ch[carry.from.seat],
      nmv = pl && pl.names && pl.names[carry.from.seat];
    for (const t of carry.to) {
      let k = 'gn-carry-' + t.k;
      if (Saved.get(k)) continue;
      Saved.set(k, '1');
      const nd = await roomDatabase(t.k);
      if (!nd) continue;
      if (look) await nd.doc('meta/chars').update({ [t.seat]: look });
      if (nmv) await nd.doc('meta/players').update({ names: { [t.seat]: nmv } });
    }
  } catch (error) {
    report(error);
  }
}
