/*
 * Lock-screen notifications through the free ntfy app (no accounts). Each phone owner gets a private
 * code (topic) saved in the room.
 */
const PUSH = { t: {}, mm: {}, last: {}, ch: {} };
function pushOn() {
  return !!(window.firebaseTools && store.db && !practice);
}
function pushMyTopic() {
  return PUSH.t[me] || '';
}
async function pushSetup() {
  if (!pushOn()) return;
  if (PUSH.t[me]) return;
  const a = 'abcdefghijkmnpqrstuvwxyz23456789';
  let s = 'gn-';
  for (let i = 0; i < 14; i++) s += a[Math.floor(Math.random() * a.length)];
  PUSH.t = { ...PUSH.t, [me]: s };
  try {
    await store.db.doc('meta/push').set(PUSH.t);
  } catch (error) {
    report(error);
  }
  render();
}
const ALERTS_URL = 'https://desktop-hc3g49i.tail317e0f.ts.net';
const turnAlerts = { s: {}, busy: false };
const alertsOnApple = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isInstalledApp = () =>
  !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
const canUseAlerts = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const alertsAreOn = () => {
  try {
    return canUseAlerts() && Notification.permission === 'granted' && Saved.get('gn-wp-on') === '1';
  } catch (_) {
    return false;
  }
};
const endpointHash = endpoint => {
  let h = 5381;
  for (let i = 0; i < endpoint.length; i++) h = ((h * 33) ^ endpoint.charCodeAt(i)) >>> 0;
  return 's' + h.toString(36);
};
async function saveAlerts(sub) {
  const j = sub.toJSON ? sub.toJSON() : sub,
    v = { endpoint: j.endpoint, keys: { p256dh: j.keys.p256dh, auth: j.keys.auth }, at: Date.now() },
    h = endpointHash(j.endpoint);
  const rooms =
    typeof peopleStore !== 'undefined' && peopleStore.rooms ? peopleStore.rooms.filter(room => room.seat) : [];
  if (!rooms.length) {
    if (store.db && me) await store.db.doc('meta/webpush').update({ [me]: { [h]: v } });
    return;
  }
  for (const room of rooms) {
    try {
      const db = room.k === window.FAMILY_ROOM ? store.db : await roomDatabase(room.k);
      if (db) await db.doc('meta/webpush').update({ [room.seat]: { [h]: v } });
    } catch (error) {
      report(error);
    }
  }
}
async function registerAlerts() {
  let registration = await navigator.serviceWorker.getRegistration();
  if (!registration) registration = await navigator.serviceWorker.register('sw.js');
  return await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, no) => setTimeout(() => no(new Error('sw')), 8000)),
  ]);
}
function postAlerts(subs, title, body, tag, badge) {
  return fetch(ALERTS_URL + '/api/push', {
    method: 'POST',
    keepalive: true, // it still goes out when the phone is locked right after a move
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ subs, title, body, tag, badge }),
  })
    .then(r => (r.ok ? r.json() : null))
    .catch(() => null);
}
async function turnAlertsOn() {
  if (turnAlerts.busy) return;
  turnAlerts.busy = true;
  try {
    if (!canUseAlerts()) {
      toast(
        alertsOnApple() && !isInstalledApp()
          ? 'Add Lavi Games to your Home Screen first.'
          : 'This browser can’t show alerts.',
      );
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      toast(
        perm === 'denied'
          ? 'Alerts are blocked. Turn them on in your phone’s Settings.'
          : 'No problem. You can turn alerts on later.',
      );
      render();
      return;
    }
    let key = null;
    try {
      key = (await (await fetch(ALERTS_URL + '/api/push/key', { cache: 'no-store' })).json()).key;
    } catch (error) {
      report(error);
    }
    if (!key) {
      toast('Couldn’t reach the alert helper. Try again in a bit.');
      return;
    }
    const reg = await registerAlerts();
    let sub = await reg.pushManager.getSubscription();
    if (sub && Saved.get('gn-wp-key') !== key) {
      try {
        await sub.unsubscribe();
      } catch (error) {
        report(error);
      }
      sub = null;
    }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    await saveAlerts(sub);
    Saved.set('gn-wp-on', '1');
    Saved.set('gn-wp-key', key);
    toast('Alerts are on 🎉');
    playSound('ding');
    postAlerts(
      [sub.toJSON()],
      'Lavi Games',
      'Alerts are on. We’ll let you know when it’s your turn.',
      'gn-hello',
      null,
    );
    render();
  } catch (error) {
    toast('Couldn’t turn on alerts. Try again.');
  } finally {
    turnAlerts.busy = false;
  }
}
/* the phone's subscription can change: keep it saved */
async function refreshAlerts() {
  if (!alertsAreOn() || !store.db || !me) return;
  try {
    const reg = await registerAlerts(),
      sub = await reg.pushManager.getSubscription();
    if (!sub) {
      Saved.remove('gn-wp-on');
      render();
      return;
    }
    const j = sub.toJSON(),
      mine = (turnAlerts.s[me] || {})[endpointHash(j.endpoint)];
    if (!mine) await saveAlerts(sub);
  } catch (error) {
    report(error);
  }
}
function alertPhones(p) {
  return Object.values(turnAlerts.s[p] || {}).filter(x => x && x.endpoint && x.keys);
}
function waitingTurnsOf(p) {
  const keep = me;
  let n = 0;
  try {
    me = p;
    n = games.filter(
      game =>
        G[game.type] &&
        !game.archived &&
        game.status === 'active' &&
        (() => {
          try {
            return !!G[game.type].myMove(game);
          } catch (_) {
            return false;
          }
        })(),
    ).length;
  } catch (_) {
  } finally {
    me = keep;
  }
  return n;
}
async function sendAlert(p, title, msg, tag) {
  const subs = alertPhones(p);
  if (!subs.length) return false;
  const n = waitingTurnsOf(p),
    r = await postAlerts(subs, title, msg, tag || '', n > 0 ? n : null);
  if (r && r.gone && r.gone.length) {
    try {
      const firebase = window.firebase,
        ref = firebase.firestore().collection('gn').doc(window.FAMILY_ROOM).collection('meta').doc('webpush'),
        u = {};
      r.gone.forEach(e => (u[p + '.' + endpointHash(e)] = firebase.firestore.FieldValue.delete()));
      await ref.update(u);
    } catch (error) {
      report(error);
    }
  }
  return !!(r && r.ok);
}
function alertsCard() {
  try {
    if (practice || !me || !multi() || window !== window.top || alertsAreOn()) return '';
    if (Saved.get('gn-wp-x') === '1') return '';
    const x = `<button class="g4ax" data-act="wp-x" aria-label="Not now">×</button>`,
      o = esc(nameOf(other(me)));
    if (alertsOnApple() && !isInstalledApp())
      return `<div class="alert-list"><span class="g4ai">🔔</span><div class="g4at"><b>Get alerts when it’s your turn</b><small>First put Lavi Games on your Home Screen: in Safari tap Share (the square with the arrow), then <b>Add to Home Screen</b>. Open it from there.</small></div>${x}</div>`;
    if (!canUseAlerts() || Notification.permission === 'denied') return '';
    return `<div class="alert-list"><span class="g4ai">🔔</span><div class="g4at"><b>Get alerts when it’s your turn</b><small>Like a text: “${o} sent you Connect 4!”</small></div><button class="g4ao" data-act="wp-on">Turn on</button>${x}</div>`;
  } catch (_) {
    return '';
  }
}
function alertsRow() {
  let st,
    html = '';
  try {
    if (alertsAreOn()) {
      st = 'On for this phone';
      html = '<button class="btn ghost" data-act="wp-test">Test</button>';
    } else if (!canUseAlerts())
      st =
        alertsOnApple() && !isInstalledApp()
          ? 'Open Lavi Games from your Home Screen to turn these on'
          : 'Not available in this browser';
    else if (Notification.permission === 'denied') st = 'Blocked. Turn them on in your phone’s Settings';
    else {
      st = 'Off';
      html = '<button class="btn" data-act="wp-on">Turn on</button>';
    }
  } catch (_) {
    st = 'Off';
  }
  return `<div class="setrow"><div><b>Alerts</b><small>${esc(st)}</small></div>${html}</div>`;
}
function pushSend(p, title, msg, test) {
  if (!pushOn()) return Promise.resolve(false);
  const tp = PUSH.t[p],
    wb = sendAlert(p, title, msg).catch(() => false);
  if (!tp) return wb;
  return Promise.all([
    wb,
    fetch('https://ntfy.sh/', {
      method: 'POST',
      keepalive: true,
      body: JSON.stringify({
        topic: tp,
        title,
        message: msg,
        tags: ['game_die'],
        click: location.origin + location.pathname,
        priority: test ? 3 : 4,
      }),
    })
      .then(r => r.ok)
      .catch(() => false),
  ]).then(([x, y]) => x || y);
}
function pushTitle(game) {
  return (G[game.type] && G[game.type].title) || 'a game';
}
/*
 * after each render: did a game just stop being my move? then tell the other phone it's their turn
 */
function pushWatch() {
  if (!pushOn() || !me) return;
  for (const game of games) {
    if (
      !game ||
      game.archived ||
      !G[game.type] ||
      game.type === 'bb' ||
      game.type === 'pong' ||
      game.type === 'hockey' ||
      game.type === 'xword'
    )
      continue;
    let mm = false;
    attempt(() => (mm = game.status === 'active' && !!G[game.type].myMove(game)));
    const was = PUSH.mm[game.id];
    PUSH.mm[game.id] = mm;
    if (was === undefined) continue;
    const ended = was && game.status === 'done' && PUSH.mm[game.id + ':s'] === 'active';
    PUSH.mm[game.id + ':s'] = game.status;
    if ((was && !mm && game.status === 'active') || ended) {
      Alerts.add(game.id, PUSH.ch[game.id] ? 'first' : 'turn');
      delete PUSH.ch[game.id];
    }
  }
}

const startRow = k =>
  `<div class="row"><button class="btn" data-act="${k}-start">Start game</button><button class="btn ghost" data-act="close">Cancel</button></div>`;
function keyboardHtml(act, state, extra) {
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  return `<div class="kb">${rows
    .map(
      (row, i) =>
        `<div class="kr">${i === 2 && extra ? `<button class="key wide" data-act="${extra.enter}">ENTER</button>` : ''}${[
          ...row,
        ]
          .map(L => {
            const s = state(L);
            return `<button class="key ${s.cls || ''}" data-act="${act}" data-l="${L}" ${s.off ? 'disabled' : ''}>${L}</button>`;
          })
          .join('')}${i === 2 && extra ? `<button class="key wide" data-act="${extra.del}">DEL</button>` : ''}</div>`,
    )
    .join('')}</div>`;
}

const G = {};
