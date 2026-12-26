/* Each phone beats here/<me> every 20 s while open; the other phone listens. */
const HERE = { opp: null, t: null, last: '' };
function hereBeat() {
  if (!store.db || practice || !me) return;
  const g = cur();
  const d = { at: document.hidden ? 0 : Date.now(), gid: route.screen === 'game' && g ? g.id : null };
  const k = d.gid + '|' + (d.at ? 1 : 0);
  if (k === HERE.last && HERE.sentAt && Date.now() - HERE.sentAt < 15000) return;
  HERE.last = k;
  HERE.sentAt = Date.now();
  try {
    store.db
      .doc('here/' + me)
      .set(d)
      .catch(() => {});
  } catch (e) {
    report(e);
  }
}
function hereStart() {
  if (HERE.on || !store.db || !me) return;
  HERE.on = 1;
  try {
    store.db.doc('here/' + other(me)).onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        const was = hereNow();
        HERE.opp = d;
        if (hereNow() !== was || (d && HERE.gidSeen !== d.gid)) {
          HERE.gidSeen = d && d.gid;
          render();
        }
      },
      () => {},
    );
  } catch (e) {
    report(e);
  }
  hereBeat();
  setInterval(() => {
    hereBeat();
    const was = HERE.was;
    const now = hereNow();
    if (now !== was) {
      HERE.was = now;
      render();
    }
  }, 20000);
  document.addEventListener('visibilitychange', () => {
    HERE.sentAt = 0;
    hereBeat();
  });
  addEventListener('pagehide', () => {
    try {
      store.db.doc('here/' + me).set({ at: 0, gid: null });
    } catch (e) {
      report(e);
    }
  });
}
const hereNow = () => !!(HERE.opp && HERE.opp.at && Date.now() - HERE.opp.at < 50000 && !practice);
const hereIn = gid => hereNow() && HERE.opp.gid === gid;
const newId = () => 'g' + now().toString(36) + Math.random().toString(36).slice(2, 6);
const cur = () => (route.screen === 'game' ? games.find(x => x.id === route.id) : null);
const upd = (g, patch) => {
  try {
    gnSfx('tap');
  } catch (e) {
    report(e);
  }
  return store.update(g.id, patch);
};
function base(type, extra) {
  return Object.assign({ type, status: 'active', winner: null, by: me, createdAt: now(), updatedAt: now() }, extra);
}
function go(...args) {
  return throughSteps(go, plainGo, args);
}
function plainGo(id) {
  if (route.screen === 'home') ui.homeY = scrollY;
  try {
    if (homeTab === 'new') {
      setTab('play');
      ui.homeY = 0;
    }
  } catch (e) {
    report(e);
  }
  route = { screen: 'game', id };
  ui.g = {};
  ui.enter = true;
  ui.navDir = 1;
  closeModal();
  render();
  scrollTo(0, 0);
  setTimeout(relayout, 350);
  setTimeout(relayout, 1100);
}
function create(...args) {
  return throughSteps(create, plainCreate, args);
}
async function plainCreate(doc) {
  let id = newId();
  let from = ui.rematchFrom || null;
  ui.rematchFrom = null;
  if (!from) {
    const c = cur();
    if (c && c.status === 'done' && doc && c.type === doc.type) from = c.id;
  }
  if (from) {
    const og = games.find(x => x.id === from);
    if (og && doc && og.type === doc.type) doc.rematchOf = from;
    else from = null;
  }
  if (from && window.gnRm) {
    const R = await gnRm.make(from, doc);
    id = R.id;
    if (!R.made) {
      gnRm.join(id, from);
      return;
    }
  } else await store.create(id, doc);
  try {
    if (pushOn() && doc && G[doc.type]) {
      const t = pushTitle(doc);
      let mine = false;
      try {
        mine = doc.status === 'active' && !!G[doc.type].myMove(doc);
      } catch (e) {
        report(e);
      }
      PUSH.mm[id] = mine;
      if (mine) {
        PUSH.ch[id] = 1;
      } else
        pushSend(
          other(me),
          from ? `${nameOf(me)} wants to play again` : `${nameOf(me)} sent you ${t}!`,
          from ? `${t}. Your move, tap to play.` : 'Your move. Tap to play.',
        ).then(ok => {
          if (ok) toast(`Sent! ${nameOf(other(me))} gets a notification.`);
        });
      if (!mine) PUSH.last[id] = Date.now();
    }
  } catch (e) {
    report(e);
  }
  if (from)
    store.run(
      db => db.doc('games/' + from).update({ rematchId: id, rematch: { id, by: me } }),
      () => {
        if (store.local.games[from]) {
          store.local.games[from].rematchId = id;
          store.local.games[from].rematch = { id, by: me };
        }
      },
    );
  go(id);
}
