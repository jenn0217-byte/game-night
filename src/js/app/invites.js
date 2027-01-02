/*
 * One invite link per player. Anyone who opens it makes a name and a password (or logs in) and is
 * then on this player's list. The link's own record holds a lock: new friends leave the key of the
 * room they share in it, closed so that only the player who sent the link can read it.
 */
const LINK = { key: null, url: '', busy: null, off: null, ask: null, adding: false, said: false };
const KEY_KIND = { name: 'ECDH', namedCurve: 'P-256' },
  toBase64 = shut => btoa(String.fromCharCode(...new Uint8Array(shut))),
  fromBase64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)),
  linkSecret = (mine, theirs) =>
    crypto.subtle.deriveKey({ name: 'ECDH', public: theirs }, mine, { name: 'AES-GCM', length: 256 }, false, [
      'encrypt',
      'decrypt',
    ]);
async function sealForLink(lock, value) {
  const pair = await crypto.subtle.generateKey(KEY_KIND, true, ['deriveKey']),
    lockKey = await crypto.subtle.importKey('jwk', JSON.parse(lock), KEY_KIND, false, []),
    randomValues = crypto.getRandomValues(new Uint8Array(12)),
    data = new TextEncoder().encode(JSON.stringify(value)),
    shut = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: randomValues },
      await linkSecret(pair.privateKey, lockKey),
      data,
    );
  return {
    e: JSON.stringify(await crypto.subtle.exportKey('jwk', pair.publicKey)),
    i: toBase64(randomValues),
    c: toBase64(shut),
  };
}
async function openFromLink(secret, note) {
  const mine = await crypto.subtle.importKey('jwk', JSON.parse(secret), KEY_KIND, false, ['deriveKey']),
    theirs = await crypto.subtle.importKey('jwk', JSON.parse(note.e), KEY_KIND, false, []),
    key = await linkSecret(mine, theirs),
    data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(note.i) }, key, fromBase64(note.c));
  return JSON.parse(new TextDecoder().decode(data));
}
const myLogin = () => ((window.LaviAcct && LaviAcct.me()) || {}).u || '';
/* my link, made the first time it is needed and the same ever after */
async function myLink() {
  if (LINK.url) return LINK.url;
  if (!LINK.busy)
    LINK.busy = (async () => {
      const me1 = await roomDatabase(await myPeopleRecord()),
        P = (await docAnswer(me1, 'meta/me')) || {}; // without an answer there may be a link already: never make a second one
      let key = P.link;
      if (!key) {
        const pair = await crypto.subtle.generateKey(KEY_KIND, true, ['deriveKey']);
        key = randomRoomKey();
        await (await roomDatabase(key)).doc('meta/link').set({
          ...linkCard(),
          lock: JSON.stringify(await crypto.subtle.exportKey('jwk', pair.publicKey)),
          reg: peopleRegister(),
          at: now(),
        });
        await me1
          .doc('meta/me')
          .update({ link: key, linkKey: JSON.stringify(await crypto.subtle.exportKey('jwk', pair.privateKey)) });
      }
      LINK.key = key;
      LINK.url = appLink('j=' + key);
      linkFresh();
      linkWatch();
      return LINK.url;
    })().finally(() => (LINK.busy = null));
  return LINK.busy;
}
/*
 * What a new friend needs to know about me before my phone has seen that they joined: my name, my character and
 * where my alerts go. So their first game reaches me, also when my app is closed.
 */
const linkCard = () => ({
  name: nameOf(me),
  u: myLogin(),
  // as text: a part that is saved again takes the place of the old one whole
  look: JSON.stringify((window.chars && window.chars[me]) || null),
  alerts: JSON.stringify(
    alertsAreOn() && turnAlerts.mine
      ? { [endpointHash(turnAlerts.mine.endpoint)]: { ...turnAlerts.mine, at: 0 } }
      : null,
  ),
});
async function linkFresh() {
  if (!LINK.key || !window.charactersLoaded) return;
  const card = linkCard(),
    said = LINK.key + JSON.stringify(card);
  if (said === Saved.get('gn-link-card')) return;
  try {
    await (await roomDatabase(LINK.key)).doc('meta/link').update(card);
    Saved.set('gn-link-card', said);
  } catch (error) {
    report(error);
  }
}
/* what my new friend finds in the room we share */
async function linkMeet(room, link, mine) {
  const db = await roomDatabase(room),
    look = JSON.parse(link.look || 'null'),
    alerts = JSON.parse(link.alerts || 'null');
  if (look || mine) await db.doc('meta/chars').update({ ...(look && { p1: look }), ...(mine && { p2: mine }) });
  if (alerts) await db.doc('meta/webpush').update({ p1: alerts });
}
/* new friends who used my link: they go on my list by themselves */
async function linkWatch() {
  if (LINK.off || !multi()) return;
  LINK.off = 1;
  try {
    const P = (await docAnswer(await roomDatabase(await myPeopleRecord()), 'meta/me')) || {};
    if (P.off) {
      peopleStore.off = P.off;
      Saved.set('gn-off', JSON.stringify(P.off));
      render();
    }
    if (!P.link) {
      LINK.off = null;
      if (LINK.url) linkWatch(); // my link was made while this was being read
      return;
    }
    const db = await roomDatabase(P.link);
    LINK.key = P.link;
    LINK.url = appLink('j=' + P.link);
    const busy = new Set();
    setTimeout(linkFresh, 4000); // by then this phone knows where its alerts go
    db.doc('meta/joins').onSnapshot(
      async s => {
        const notes = Object.entries((s.exists && s.data()) || {}).filter(([id, n]) => n && n.c && !busy.has(id));
        for (const [id] of notes) busy.add(id);
        for (const [id, note] of notes) {
          const who = await openFromLink(P.linkKey, note).catch(report); // nothing to do with a note that does not open
          try {
            if (who) await linkJoined(who);
            await db.doc('meta/joins').update({ [id]: null });
          } catch (error) {
            report(error); // the note stays, and the next visit takes it up again
          }
          busy.delete(id);
        }
      },
      () => {},
    );
  } catch (error) {
    LINK.off = null;
    report(error);
    setTimeout(linkWatch, 20000);
  }
}
const sameName = (a, b) =>
  String(a || '')
    .trim()
    .toLowerCase() ===
  String(b || '')
    .trim()
    .toLowerCase();
async function linkJoined(who) {
  if (peopleStore.rooms.some(room => room.k === who.room)) return;
  const P = peopleList(),
    db = await roomDatabase(who.room);
  /* already on my list with the same account: nothing new to add */
  const known = who.u && P.find(p => p.u === who.u);
  if (known) {
    await db.doc('meta/players').update({ same: known.k });
    return;
  }
  const old = P.find(p => !p.u && sameName(p.name, who.name));
  if (old && (await linkAskSame(who.name))) {
    await (await roomDatabase(old.k)).doc('meta/players').update({ acct: { [old.o]: who.u || '' } });
    await db.doc('meta/players').update({ same: old.k, sameSeat: old.o });
    toast(who.name + ' is in. Your games together are still here.');
    return;
  }
  const look = window.chars && window.chars[me];
  await db.doc('meta/players').update({ names: { p1: nameOf(me) }, acct: { p1: myLogin() } });
  if (look) await db.doc('meta/chars').update({ p1: look });
  addPeopleRoom(who.room, 'p1', { with: who.name, pl: 1 });
  await addRoomToPerson(who.room, 'p1');
  addToRegister(who.room, nameOf(me), who.name);
  watchPeople();
  render();
  toast(who.name + ' joined with your link. You can play now.');
}
function linkAskSame(name) {
  return new Promise(ok => {
    LINK.ask = {
      name,
      ok: yes => {
        LINK.ask = null;
        closeModal();
        ok(yes);
      },
    };
    openModal('same');
  });
}
function sameHtml() {
  const n = esc((LINK.ask || {}).name || '');
  return `<h2>${n} joined with your link</h2><p class="mnote">Is this the ${n} you already play with?</p><button class="play-btn wide" data-same="1">Yes, keep our games</button><button class="line-btn wide" data-same="0">No, someone new</button>`;
}
/*
 * Someone opened a link (#j=…). On a new phone they get a room with the sender and the create
 * account screen; someone who already plays here is added right away.
 */
async function linkOpen(key) {
  const before = Saved.json('gn-join', null),
    mine = before && before.key === key && !peopleStore.rooms.some(room => room.k !== before.room) ? before : null;
  if (mine && !mine.unfinished) return mine.pk;
  if (peopleStore.rooms.some(room => room.seat)) {
    Saved.set('gn-link-in', JSON.stringify({ key, room: randomRoomKey() }));
    setTimeout(linkAdd, 1500);
    return null;
  }
  const link = await docAnswer(await roomDatabase(key), 'meta/link');
  if (!link) return null;
  // noted before it is made: when the connection drops half way, the same room is made again and not another one
  const join = mine || { key, room: randomRoomKey(), pk: randomRoomKey(), unfinished: 1 };
  Saved.set('gn-join', JSON.stringify(join));
  const made = Promise.all([
    (await roomDatabase(join.room)).doc('meta/players').set({
      names: { p1: link.name, p2: '' },
      acct: { p1: link.u || '' },
      reg: link.reg || null,
      by: link.name,
      at: now(),
    }),
    (await roomDatabase(join.pk)).doc('meta/me').set({
      name: '',
      rooms: [{ k: join.room, seat: 'p2', with: link.name }],
      by: link.name,
      reg: link.reg || null,
      at: now(),
    }),
    linkMeet(join.room, link),
  ]);
  await orNoConnection(made);
  Saved.set('gn-join', JSON.stringify({ key, room: join.room, pk: join.pk }));
  return join.pk;
}
/* The invite of someone who plays here already. It is kept on this phone until it is done. */
async function linkAdd() {
  const { key, room } = Saved.json('gn-link-in', null) || {};
  if (!key || LINK.adding || !multi()) return;
  LINK.adding = true;
  const done = text => {
    Saved.remove('gn-link-in');
    toast(text);
  };
  try {
    const link = await docAnswer(await roomDatabase(key), 'meta/link');
    if (!link) return done('That link didn’t work. Ask your friend to send it again.');
    if (LINK.key === key || (link.u && link.u === myLogin()))
      return done('This is your own link. Send it to a friend.');
    if (
      !peopleStore.rooms.some(r => r.k === room) &&
      (Saved.json('gn-links', {})[key] || (link.u && peopleList().some(human => human.u === link.u)))
    )
      return done('You already play with ' + link.name + '.');
    const look = window.chars && window.chars[me];
    await (await roomDatabase(room)).doc('meta/players').update({
      names: { p1: link.name, p2: nameOf(me) },
      acct: { p1: link.u || '', p2: myLogin() },
      reg: link.reg || null,
      by: link.name,
      at: now(),
    });
    await linkMeet(room, link, look);
    addPeopleRoom(room, 'p2', { with: link.name, pl: 1 });
    await addRoomToPerson(room, 'p2');
    linkTell(key, room);
    watchPeople();
    render();
    done('You and ' + link.name + ' can play now.');
  } catch (error) {
    report(error); // no connection: tried again until it is done
    if (!LINK.said) toast('No connection right now. Your invite goes on when you’re back online.');
    LINK.said = true;
  } finally {
    LINK.adding = false;
  }
}
/* The note for the person whose link it was. It waits on this phone until the shared room has it. */
const JoinNotes = {
  SLOT: 'gn-link-notes',
  sending: false,
  add(note) {
    Saved.set(this.SLOT, JSON.stringify([...Saved.json(this.SLOT, []).filter(n => n.room !== note.room), note]));
    return this.send();
  },
  async send() {
    if (this.sending) return;
    this.sending = true;
    try {
      for (const { key, room, name, u } of Saved.json(this.SLOT, [])) {
        const db = await roomDatabase(key),
          link = await docAnswer(db, 'meta/link');
        // always under the same id, so sending it twice still adds one friend
        if (link)
          await db
            .doc('meta/joins')
            .update({ ['j' + room.replace(/\W/g, '')]: await sealForLink(link.lock, { name, u, room }) });
        Saved.set(this.SLOT, JSON.stringify(Saved.json(this.SLOT, []).filter(n => n.room !== room)));
        const alerts = Object.values(JSON.parse((link && link.alerts) || 'null') || {});
        if (alerts.length) postAlerts(alerts, `${name} joined with your link`, 'Tap to play together.', 'joined', null);
      }
    } catch (error) {
      report(error);
    } finally {
      this.sending = false;
    }
  },
};
function linkTell(key, room, name) {
  Saved.set('gn-links', JSON.stringify({ ...Saved.json('gn-links', {}), [key]: 1 }));
  return JoinNotes.add({ key, room, name: name || nameOf(me), u: myLogin() });
}
async function linkDone(name) {
  const wait = Saved.json('gn-join', null);
  if (!wait) return;
  const sent = linkTell(wait.key, wait.room, name);
  Saved.remove('gn-join');
  await notForLong(sent, 5000); // logging in goes on without it, the note is kept
}
const linksGoOn = () => {
  if (!window.firebaseTools || practice) return;
  if (Saved.get(JoinNotes.SLOT)) JoinNotes.send();
  if (Saved.get('gn-link-in')) linkAdd();
};
setTimeout(linksGoOn, 3000);
setInterval(linksGoOn, 10000);
addEventListener('online', linksGoOn);
/* an invite opened where the app is open already only changes the end of the address: start again with it */
addEventListener('hashchange', event => {
  if (!/[#&]j=/.test(event.newURL)) return;
  history.replaceState(null, '', event.newURL); // the player's own address may stand there again already
  location.reload();
});
/* a room that turned out to be someone I already play with: go back to our old one */
async function linkSame(k, d) {
  if (!d || !d.same || (peopleStore.off || {})[k]) return;
  if (d.sameSeat && !peopleStore.rooms.some(room => room.k === d.same)) {
    addPeopleRoom(d.same, d.sameSeat, { with: d.names && d.names.p1, pl: 1 });
    await (await roomDatabase(d.same)).doc('meta/players').update({ names: { [d.sameSeat]: nameOf(me) } });
    await addRoomToPerson(d.same, d.sameSeat);
  }
  await hidePerson(k, 2);
  if (k === window.FAMILY_ROOM && peopleStore.rooms.some(room => room.k === d.same)) roomSwitch(d.same);
  else watchPeople();
}
/* off my list: scores and games are kept, and it can be brought back. on: 1 = I removed this person, 2 = the same person twice */
async function hidePerson(k, on) {
  peopleStore.off = { ...peopleStore.off, [k]: on || null };
  Saved.set('gn-off', JSON.stringify(peopleStore.off));
  render();
  await (await roomDatabase(await myPeopleRecord())).doc('meta/me').update({ off: { [k]: on || null } });
}
function linkQR(link) {
  try {
    const q = qrcode(0, 'M');
    q.addData(link);
    q.make();
    return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  } catch (_) {
    return '';
  }
}
const SHARE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
function inviteHtml() {
  if (!LINK.url)
    myLink().then(
      () => ui.modal === 'invite' && renderModal(),
      e => {
        report(e);
        closeModal();
        toast('Couldn’t reach the game server. Try again.');
      },
    );
  return `<h2>Invite people</h2><p class="mnote">This is your link. It works for everyone. They open it, pick a name and a password, and you can play.</p>
<div class="link-qr">${LINK.url ? `<div role="img" aria-label="QR code for your link">${linkQR(LINK.url)}</div>` : '<span>Getting your link…</span>'}</div><p class="mnote mid">Next to you? They can scan this with their camera.</p>
<button class="play-btn wide" data-act="link-share"${LINK.url ? '' : ' disabled'}>${SHARE}Send my link</button><button class="line-btn wide" data-act="link-copy"${LINK.url ? '' : ' disabled'}>Copy link</button><button class="link" data-act="close">Done</button>`;
}
async function linkCopy() {
  try {
    await navigator.clipboard.writeText(LINK.url);
    toast('Link copied. Paste it in a text.');
  } catch (_) {
    ui.showLink = LINK.url;
    closeModal();
    setTab('people');
    render();
  }
}
async function linkShare() {
  if (navigator.share)
    try {
      await navigator.share({
        title: 'Lavi Games',
        text: `Play games with ${nameOf(me)} on Lavi Games:`,
        url: LINK.url,
      });
      return;
    } catch (error) {
      if (error && error.name === 'AbortError') return;
    }
  await linkCopy();
}
/* one person: the score, a new link if they are locked out, and taking them off the list */
function personHtml(k) {
  const human = peopleList().find(human => human.k === k);
  if (!human) return '';
  const n = esc(human.name);
  if (ui.personOff)
    return `<h2>Remove ${n}?</h2><p class="mnote">${n} comes off your list. Your scores are kept, and you can bring ${n} back.</p><button class="play-btn wide" data-person="off" data-k="${k}">Remove</button><button class="line-btn wide" data-person="keep">Keep ${n}</button>`;
  const game = human.waiting,
    room = human.act ? '' : ` data-room="${k}"`,
    play = game
      ? `<button class="play-btn wide" data-act="open" data-id="${game.id}"${room}>${HOME_ICONS.play}Your turn in ${titleOf(game.type)}</button><button class="line-btn wide" data-person="play" data-k="${k}">Pick another game</button>`
      : `<button class="play-btn wide" data-person="play" data-k="${k}">${HOME_ICONS.play}Play</button>`;
  return `<h2>${n}</h2><p class="mnote">${peopleScore(human)}</p>${play}<button class="line-btn wide" data-act="preset" data-k="${k}">${SHARE}Send a new sign-in link</button><p class="mnote mid">For when ${n} forgot the password or got a new phone. It opens your games together, so send it only to ${n}.</p><button class="line-btn wide" data-person="ask">Remove from my list</button><button class="link" data-act="close">Done</button>`;
}
function peopleScore(human, extra) {
  const r = { w: 0, l: 0, t: 0 };
  for (const g of human.all)
    if (window.PlayerStats.fin(g)) {
      const how = window.PlayerStats.between(g, human.seat); // the same count as in Stats
      if (how != null) r[{ 1: 'w', 0: 'l', 0.5: 't' }[how]]++;
    }
  const more = [r.t && r.w + r.l ? `${r.t} ${r.t > 1 ? 'ties' : 'tie'}` : '', extra].filter(Boolean).join(' · '),
    first = !(r.w + r.l + r.t)
      ? 'No finished games yet'
      : !(r.w + r.l)
        ? `${r.t} ${r.t > 1 ? 'tie games' : 'tie game'}`
        : r.w > r.l
          ? `You lead ${r.w} to ${r.l}`
          : r.w < r.l
            ? `${esc(human.name)} leads ${r.l} to ${r.w}`
            : `Even, ${r.w} to ${r.l}`;
  // the dot between the two goes away when the ties stand on their own line (css: .pp-score)
  return `<span class="pp-score"><span>${first}</span>${more ? `<span>${more}</span>` : ''}</span>`;
}
document.addEventListener('click', event => {
  const target = event.target.closest && event.target.closest('[data-person],[data-same]');
  if (!target) return;
  if (target.dataset.same) {
    if (LINK.ask) LINK.ask.ok(target.dataset.same === '1');
    return;
  }
  const k = target.dataset.k,
    person = target.dataset.person;
  playSound('tap');
  if (person === 'play') {
    closeModal();
    const human = peopleList().find(human => human.k === k);
    setTab('new');
    ui.playWith = human ? human.name : '';
    if (human && !human.act) {
      roomSwitch(k);
    } else {
      render();
      scrollTo(0, 0);
    }
  } else if (person === 'off') {
    const human = peopleList().find(human => human.k === k),
      next = peopleList().find(human => human.k !== k);
    closeModal();
    hidePerson(k, 1).then(() => human && human.act && next && roomSwitch(next.k));
  } else if (person === 'back') hidePerson(k, 0);
  else {
    ui.personOff = person === 'ask';
    openModal('person-' + (k || ui.modal.slice(7)));
  }
});

function peopleRegister() {
  return peopleStore.reg || (window.FAMILY_ROOM ? 'reg-' + window.FAMILY_ROOM : null);
}
async function addToRegister(room, a, b) {
  try {
    const reg = peopleRegister();
    if (!reg) return;
    const db = await roomDatabase(reg);
    await db.doc('meta/rooms').update({ rooms: { [room]: { a, b, at: now() } } });
  } catch (error) {
    report(error);
  }
}
/* my own person record, made the first time it's needed; whoever asks meanwhile gets the same one */
let mineOnItsWay = null;
async function myPeopleRecord() {
  if (peopleStore.pkey && peopleStore.person) return peopleStore.pkey;
  mineOnItsWay = mineOnItsWay || myRecord().finally(() => (mineOnItsWay = null));
  return mineOnItsWay;
}
async function myRecord() {
  if (peopleStore.pkey) {
    // 8 merge, never overwrite
    const pk = peopleStore.pkey,
      db = await roomDatabase(pk);
    const P = (await docAnswer(db, 'meta/me')) || {};
    const rooms = (P.rooms || []).slice();
    peopleStore.rooms
      .filter(room => room.seat)
      .forEach(room => {
        if (!rooms.some(x => x.k === room.k)) rooms.push({ k: room.k, seat: room.seat });
      });
    const name = P.name || nameOf(me);
    await db.doc('meta/me').update({ name, rooms, reg: P.reg || peopleRegister(), at: now() });
    peopleStore.person = { name, rooms };
    savePeople();
    return pk;
  }
  const pk = randomRoomKey();
  const rooms = peopleStore.rooms.filter(room => room.seat).map(room => ({ k: room.k, seat: room.seat }));
  const db = await roomDatabase(pk);
  await db.doc('meta/me').set({ name: nameOf(me), rooms, reg: peopleRegister(), at: now() });
  peopleStore.pkey = pk;
  peopleStore.person = { name: nameOf(me), rooms };
  savePeople();
  return pk;
}
/* What the Back button and other files in app/ may ask of the app */
window.LaviNav = {
  at: () => ({ screen: route.screen, tab: homeTab, modal: $('#modal').hidden ? null : ui.modal }),
  closeSheet: () => closeModal(),
  useCode: code => usePersonCode(code),
  home() {
    route = { screen: 'home', id: null };
    setTab('play');
    render();
    scrollTo(0, 0);
  },
};

/* What the join screens (join/join.js) may ask of the app */
const joinedApp = {
  name: () => (joinedApp._new && peopleStore.person && peopleStore.person.name) || names[me] || '',
  by: () => joinedApp._by || '',
  figure: () => CH.full(me, 'happy'),
  toast: text => toast(text),
  isNew: () => !!joinedApp._new,
  done() {
    linkDone();
    joinedApp._new = 0;
    if (ui.tour) Saved.set('gn-tour-' + ui.tour.pk, '1');
    Saved.set(welcomeKey(), '1');
    ui.tour = ui.tourPending = null;
    tourPaint();
    render();
  },
  setLook(look, openEditor) {
    store.setChar(me, { ...CH.get(me), c3: look });
    CH.preload();
    route = { screen: openEditor ? 'chars' : 'home', id: null };
    homeTab = 'play';
    render();
    scrollTo(0, 0);
  },
  redraw() {
    if (route.screen === 'home') render();
  },
  /* is there already a room with this player in it? */
  playsWith: async login => {
    for (const room of peopleStore.rooms) {
      const players = await docAnswer(await roomDatabase(room.k), 'meta/players');
      if (players && players.acct && players.acct[room.seat === 'p1' ? 'p2' : 'p1'] === login) return true;
    }
    return false;
  },
  /* a room key for a new friend; it only opens once they say yes */
  async newFriendKey(login, name) {
    const mine = await myPeopleRecord(),
      key = randomRoomKey(),
      db = await roomDatabase(key);
    await db.doc('meta/players').set({
      names: { p1: nameOf(me), p2: name },
      acct: { p1: LaviAcct.me().u, p2: login },
      reg: peopleRegister(),
      by: nameOf(me),
      at: now(),
    });
    const look = window.chars && window.chars[me];
    if (look) await db.doc('meta/chars').set({ p1: look });
    await (await roomDatabase(mine)).doc('meta/me').update({ pend: { [key]: login } });
    return key;
  },
  async gotYes(friend) {
    const db = await roomDatabase(await myPeopleRecord()),
      person = await docAnswer(db, 'meta/me');
    if (!person || !person.pend || person.pend[friend.room] !== friend.u) return false;
    addPeopleRoom(friend.room, 'p1', { with: friend.name, pl: 1 });
    await addRoomToPerson(friend.room, 'p1');
    await db.doc('meta/me').update({ pend: { [friend.room]: null } });
    watchPeople();
    render();
    return true;
  },
  async accept(friend) {
    const db = await roomDatabase(friend.room),
      look = window.chars && window.chars[me];
    await db.doc('meta/players').update({ names: { p2: nameOf(me) }, acct: { p2: LaviAcct.me().u } });
    if (look) await db.doc('meta/chars').update({ p2: look });
    addPeopleRoom(friend.room, 'p2', { with: friend.name, pl: 1 });
    await addRoomToPerson(friend.room, 'p2');
    watchPeople();
    render();
  },
  async setName(name) {
    names = { ...names, [me]: name.slice(0, 16) };
    await store.setNames(names);
    if (peopleStore.person) peopleStore.person.name = name;
    render();
  },
  /* a new secret key for this player: the old invite link stops working once the account exists */
  async newKey(login) {
    const mine = await myPeopleRecord(),
      person = (await docAnswer(await roomDatabase(mine), 'meta/me')) || {},
      key = randomRoomKey();
    await (await roomDatabase(key)).doc('meta/me').set({ ...person, name: nameOf(me), acct: login, at: now() });
    return key;
  },
  async retire(key, login) {
    const old = peopleStore.pkey,
      person = (await docAnswer(await roomDatabase(key), 'meta/me')) || {};
    peopleStore.pkey = key;
    peopleStore.person = { name: nameOf(me), rooms: person.rooms || [] };
    savePeople();
    for (const room of person.rooms || []) {
      try {
        await (
          await roomDatabase(room.k)
        )
          .doc('meta/players')
          .update({ names: { [room.seat]: nameOf(me) }, invite: { [room.seat]: null }, acct: { [room.seat]: login } });
      } catch (error) {
        report(error);
      }
    }
    if (old && old !== key)
      await (await roomDatabase(old)).doc('meta/me').set({ name: '', rooms: [], gone: 1, at: now() });
  },
  /* logging out: no more alerts for this player on this phone */
  leave: () => Promise.race([AlertRooms.leave().catch(report), new Promise(done => setTimeout(done, 2500))]),
  /* logging in from an invite: the invite's games move into the account */
  async moveInvite(key) {
    const invite = peopleStore.pkey;
    if (!invite || invite === key) return;
    const db = await roomDatabase(key),
      person = (await docAnswer(db, 'meta/me')) || {},
      rooms = (person.rooms || []).slice();
    const moving = peopleStore.rooms.filter(room => room.seat && !rooms.some(x => x.k === room.k));
    if (moving.length)
      await db
        .doc('meta/me')
        .update({ rooms: rooms.concat(moving.map(r => ({ k: r.k, seat: r.seat, with: r.with || '' }))) });
    for (const room of moving) {
      try {
        await (await roomDatabase(room.k)).doc('meta/players').update({
          names: { [room.seat]: person.name || nameOf(me) },
          invite: { [room.seat]: null },
          acct: { [room.seat]: person.acct || '' },
        });
      } catch (error) {
        report(error);
      }
    }
    await linkDone(person.name);
  },
};

async function addRoomToPerson(room, seat) {
  if (!peopleStore.pkey) return;
  try {
    const db = await roomDatabase(peopleStore.pkey);
    const P = await docAnswer(db, 'meta/me');
    const rooms = ((P && P.rooms) || []).filter(x => x.k !== room);
    rooms.push({ k: room, seat });
    await db.doc('meta/me').update({ rooms });
  } catch (error) {
    report(error);
  }
}
async function linkForPerson(k) {
  // their personal link for a room; made on demand for older rooms
  const act = k === window.FAMILY_ROOM,
    state = act ? null : peopleStore.sum[k],
    seat = act ? me : state && state.seat,
    o = seat === 'p1' ? 'p2' : 'p1';
  const db = await roomDatabase(k);
  const P = (await docAnswer(db, 'meta/players')) || {};
  let pk = P.invite && P.invite[o];
  const theirName = (P.names && P.names[o]) || (act ? nameOf(o) : 'Friend');
  if (!pk) {
    pk = randomRoomKey();
    const pdb = await roomDatabase(pk);
    await pdb.doc('meta/me').set({
      name: theirName,
      rooms: [{ k, seat: o, with: nameOf(seat) }],
      by: nameOf(seat),
      reg: peopleRegister(),
      at: now(),
    });
    await db.doc('meta/players').update({ invite: { [o]: pk } });
  }
  return { link: appLink('p=' + pk), name: theirName, pk, o };
}
async function resetPersonLink(k) {
  const db = await roomDatabase(k);
  const P = (await docAnswer(db, 'meta/players')) || {};
  const act = k === window.FAMILY_ROOM,
    seat = act ? me : peopleStore.sum[k] && peopleStore.sum[k].seat,
    o = seat === 'p1' ? 'p2' : 'p1';
  const old = P.invite && P.invite[o];
  if (old) {
    try {
      const od = await roomDatabase(old);
      await od.doc('meta/me').set({ name: '', rooms: [], gone: 1, at: now() });
    } catch (error) {
      report(error);
    }
  }
  await db.doc('meta/players').update({ invite: { [o]: null } });
  return linkForPerson(k);
}
async function sharePersonLink(link, name) {
  const text = `${nameOf(me)} invited you to Lavi Games. Tap to play:`;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Lavi Games', text, url: link });
      return 'shared';
    }
  } catch (error) {
    if (error && error.name === 'AbortError') return 'cancel';
  }
  try {
    await navigator.clipboard.writeText(link);
    toast('Link copied. Paste it in a text to ' + name);
    return 'copied';
  } catch (_) {
    ui.showLink = link;
    render();
    return 'show';
  }
}
/* 6-digit code to sign in on another phone */
const codeDoc = c => 'signin-code-' + c + '-game-night';
async function personCode() {
  const pk = await myPeopleRecord();
  const c = String(Math.floor(100000 + Math.random() * 900000));
  const db = await roomDatabase(codeDoc(c));
  await db.doc('meta/me').set({ pkey: pk, exp: now() + 15 * 60000 });
  ui.code = { c, exp: now() + 15 * 60000 };
  render();
}
/* signs in with a code; gives back what went wrong in plain words */
async function usePersonCode(c) {
  c = (c || '').replace(/\D/g, '');
  if (c.length !== 6) return 'Codes are 6 numbers.';
  const db = await roomDatabase(codeDoc(c));
  let d;
  try {
    d = await docAnswer(db, 'meta/me');
  } catch (error) {
    return error.message;
  }
  if (!d || !d.pkey || (d.exp || 0) < now())
    return 'That code didn’t work or has run out. Get a new one on your other phone.';
  try {
    await db.doc('meta/me').set({ used: 1, exp: 0 });
  } catch (error) {
    report(error);
  }
  // 4 one-use
  location.hash = 'p=' + d.pkey;
  location.reload();
  return '';
}
function viewPeople() {
  if (!multi())
    return `<div class="caught"><b>People</b><span>Open Lavi Games from your link to invite people.</span></div>`;
  const P = peopleList(),
    going = p =>
      p.games.filter(
        game =>
          game.status !== 'done' &&
          !isOlderGameHidden(game) &&
          now() - (game.updatedAt || game.createdAt || 0) <= OLDER_GAMES_MS,
      ).length;
  let h = `<div class="pphead"><span class="ppme">${ava(me)}</span><div><b>${nameHtml(me)}</b><small>On this phone</small></div><button class="line-btn" data-act="chars">Edit<span class="pp-long">character</span></button></div>`;
  if (window.LaviJoin) h += LaviJoin.people();
  h += `<h2 class="hs">Your people <span class="ct">${P.length}</span></h2><div class="plist">${P.map(
    p =>
      `<div class="pp-row"><button class="pp-who" data-person="see" data-k="${p.k}" aria-label="${esc(p.name)}, more"><span class="pc">${withRoom(p.act ? null : p.k, () => ava(p.o))}</span><span class="ptx"><b>${esc(p.name)}</b><small>${peopleScore(p, !p.turns && going(p) ? going(p) + ' going' : '')}</small>${p.turns ? `<em>Your turn in ${p.turns > 1 ? p.turns + ' games' : titleOf(p.waiting.type)}</em>` : ''}</span></button><button class="play-btn" ${p.waiting ? `data-act="open" data-id="${p.waiting.id}"${p.act ? '' : ` data-room="${p.k}"`}` : `data-person="play" data-k="${p.k}"`}>${HOME_ICONS.play}Play</button></div>`,
  ).join('')}</div>`;
  const gone = peopleStore.rooms.filter(
    room => (peopleStore.off || {})[room.k] === 1 && !(peopleStore.sum[room.k] || {}).same,
  );
  if (gone.length)
    h += `<p class="pfine">${gone.map(r => `<button class="link" data-person="back" data-k="${r.k}">Bring back ${esc(r.with || 'a removed player')}</button>`).join(' ')}</p>`;
  /* pink while there is nobody yet, then Play beside a name is the pink one */
  h += `<div class="pp-add"><button class="${P.length ? 'line-btn' : 'play-btn'} wide" data-act="invite">${SHARE}Invite people</button>${window.LaviJoin && LaviJoin.signedIn() ? '<button class="line-btn wide" data-lj="add">Add by name</button>' : ''}</div>`;
  if (ui.showLink)
    h += `<div class="pshow"><small>Copy this link and text it:</small><input id="pshowl" readonly value="${esc(ui.showLink)}" onclick="this.select()"></div>`;
  if (window.LaviJoin && LaviJoin.signedIn())
    h += `<h2 class="hs">Your phones</h2><div class="pcode"><div><b>Play on another phone</b><small>Open Lavi Games there and log in as ${esc(LaviJoin.loginName())}.</small></div></div>`;
  else
    h += `<h2 class="hs">Your phones</h2><div class="pcode">${ui.code && ui.code.exp > now() ? `<b class="cdig">${ui.code.c.slice(0, 3)} ${ui.code.c.slice(3)}</b><small>On the other phone, open Lavi Games, tap Log in, then “I have a code”. Works for 15 minutes.</small>` : `<div><b>Sign in on another phone</b><small>Get a 6-digit code to type in there.</small></div><button class="line-btn" data-act="pcode">Get code</button>`}</div><div class="pcode"><div><b>Save my sign-in link</b><small>Opens Lavi Games as you, in any browser. Keep it to yourself.</small></div><button class="line-btn" data-act="pmylink">Save link</button></div>`;
  if (isAdmin())
    h += `<button class="pinv tst" data-act="testers"><span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 20v-6M12 20V5M18 20v-9"/></svg></span><div><b>Who joined</b><small>Everyone you invited and what they play. Only you see this.</small></div></button>`;
  return h;
}
function isAdmin() {
  const root = peopleStore.rooms[0];
  return multi() && root && root.seat === 'p1' && (!peopleStore.reg || peopleStore.reg === 'reg-' + root.k);
}
async function viewTestersLoad() {
  const reg = peopleRegister();
  if (!reg) return;
  const db = await roomDatabase(reg);
  const R = await docOnce(db, 'meta/rooms');
  const rooms = Object.entries((R && R.rooms) || {});
  ui.tst = { rooms: [], at: now() };
  for (const [k, v] of rooms) {
    const rdb = await roomDatabase(k);
    const promise = await new Promise(ok => {
      let d = false,
        un = null;
      un = rdb.collection('games').onSnapshot(
        s => {
          if (d) return;
          d = true;
          ok(s.docs.filter(doc => doc.exists).map(doc => doc.data()));
          attempt(() => typeof un === 'function' && un());
        },
        () => {
          d = true;
          ok([]);
        },
      );
      setTimeout(() => {
        if (!d) {
          d = true;
          ok([]);
        }
      }, 8000);
    });
    const wk = now() - 7 * 864e5,
      cnt = {};
    promise.forEach(game => (cnt[game.type] = (cnt[game.type] || 0) + 1));
    ui.tst.rooms.push({
      a: v.a,
      b: v.b,
      at: v.at,
      n: promise.length,
      wk: promise.filter(game => (game.createdAt || 0) > wk).length,
      fin: promise.filter(game => game.status === 'done').length,
      last: Math.max(0, ...promise.map(game => game.updatedAt || 0)),
      top: Object.entries(cnt)
        .sort((x, y) => y[1] - x[1])
        .slice(0, 3)
        .map(entry => titleOf(entry[0])),
    });
  }
  render();
}
function viewTesters() {
  const T = ui.tst;
  let h = `<div class="bar"><button class="back" data-act="tst-back" aria-label="Back to People">←</button><h1>Who joined</h1></div>`;
  if (!T) return h + '<p class="sub">Loading…</p>';
  if (!T.rooms.length)
    return (
      h +
      `<div class="caught"><b>No invites yet</b><span>When you invite someone, their games show up here.</span></div>`
    );
  const tot = T.rooms.reduce((a, r) => a + r.n, 0),
    fin = T.rooms.reduce((a, r) => a + r.fin, 0);
  h += `<div class="stot"><div class="sp"><b>${T.rooms.length}</b><small>pairs</small></div><div class="sp"><b>${tot}</b><small>games</small></div><div class="sp"><b>${tot ? Math.round((fin / tot) * 100) : 0}%</b><small>finished</small></div></div><div class="plist">`;
  h += T.rooms
    .sort((a, b) => b.last - a.last)
    .map(
      room =>
        `<div class="prow tr"><div class="ptx"><b>${esc(room.a)} &amp; ${esc(room.b)}</b><small>${room.n} games · ${room.wk} this week · ${room.fin} finished${room.last ? ' · last ' + shortTimeAgo(room.last) : ''}</small>${room.top.length ? `<small>Plays most: ${esc(room.top.join(', '))}</small>` : ''}</div></div>`,
    )
    .join('');
  return h + '</div>';
}
/* how to put the app on the Home Screen, in the words of this phone's browser; nothing on a computer or when it is there */
function homeScreenTip() {
  if (isInstalledApp()) return '';
  let how;
  if (alertsOnApple()) how = 'tap Share at the bottom of Safari, then <strong>Add to Home Screen</strong>';
  else if (/Android/.test(navigator.userAgent))
    how = 'open your browser’s menu (three dots or lines), then tap <strong>Add to Home screen</strong>';
  else return '';
  return `<div class="tsteps hs2"><div><b>⇧</b><span>Put it on your Home Screen: ${how}. It opens like an app and remembers you.</span></div></div>`;
}
/* first open from an invite: the welcome tour */
function tourHtml() {
  const tour = ui.tour;
  if (!tour) return '';
  const by = tour.by || 'Your friend',
    step = tour.step || 0,
    opponent = other(me);
  const dots = `<div class="tdots">${[0, 1, 2, 3].map(i => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>`;
  let html = '';
  if (step === 0)
    html = `<div class="tbub">Hi ${nameHtml(me)}! Want to play?</div><div class="tch">${CH.full(opponent, 'cheer')}</div><h2>${esc(by)} invited you to Lavi Games</h2><p>Turn-by-turn games you play whenever you have a minute.</p>${dots}<button class="btn" data-act="tour-next">Let's go</button>`;
  else if (step === 1)
    html = `<h2>Make your character</h2><p>It plays in every game. You can change it any time.</p><div class="tch">${CH.full(me, 'happy')}</div>${dots}<button class="btn" data-act="tour-chars">Make my character</button><button class="link" data-act="tour-next">Skip for now</button>`;
  else if (step === 2)
    html = `<h2>How it works</h2><div class="tsteps"><div><b>1</b>Take your turn whenever you want.</div><div><b>2</b>It shows up on ${esc(by)}'s phone. They play back.</div><div><b>3</b>Wins add up on your scoreboard together.</div></div>${homeScreenTip()}${dots}<button class="btn" data-act="tour-next">Next</button>`;
  else
    html = `<h2>Pick your first game</h2><p>${esc(by)} gets it on their phone right away.</p><div class="tgames">${[
      'ttt',
      'c4',
      'wordle',
    ]
      .filter(k => G[k])
      .map(k => `<button class="t3" data-act="tour-game" data-k="${k}">${ICON[k] || ''}<b>${titleOf(k)}</b></button>`)
      .join('')}</div>${dots}<button class="link" data-act="tour-done">I'll look around first</button>`;
  return `<div id="tour" role="dialog" aria-modal="true"><button class="tskip" data-act="tour-done">Skip</button><div class="tin">${html}</div></div>`;
}
function tourPaint() {
  let element = document.getElementById('tourwrap');
  if (!ui.tour) {
    if (element) element.remove();
    return;
  }
  if (!element) {
    element = document.createElement('div');
    element.id = 'tourwrap';
    document.body.appendChild(element);
  }
  element.innerHTML = tourHtml();
}
