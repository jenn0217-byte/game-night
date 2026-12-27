/*
 * Lock-screen notifications through the free ntfy app (no accounts). Each phone owner gets a private
 * code (topic) saved in the room.
 */
const PUSH = { t: {}, mm: {}, last: {}, q: {}, ch: {} };
function pushOn() {
  return !!(window.GN_FB && store.db && !practice);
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
  } catch (e) {
    report(e);
  }
  render();
}
const WP_BASE = 'https://desktop-hc3g49i.tail317e0f.ts.net';
const WP = { s: {}, busy: false };
const wpIOS = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const wpStandalone = () =>
  !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
const wpCan = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const wpOn = () => {
  try {
    return wpCan() && Notification.permission === 'granted' && localStorage.getItem('gn-wp-on') === '1';
  } catch (_) {
    return false;
  }
};
const wpH = e => {
  let h = 5381;
  for (let i = 0; i < e.length; i++) h = ((h * 33) ^ e.charCodeAt(i)) >>> 0;
  return 's' + h.toString(36);
};
async function wpSave(sub) {
  const j = sub.toJSON ? sub.toJSON() : sub,
    v = { endpoint: j.endpoint, keys: { p256dh: j.keys.p256dh, auth: j.keys.auth }, at: Date.now() },
    h = wpH(j.endpoint);
  const rooms = typeof PPL !== 'undefined' && PPL.rooms ? PPL.rooms.filter(r => r.seat) : [];
  if (!rooms.length) {
    if (store.db && me) await store.db.doc('meta/webpush').update({ [me]: { [h]: v } });
    return;
  }
  for (const r of rooms) {
    try {
      const db = r.k === window.GN_ROOM ? store.db : await fbDb(r.k);
      if (db) await db.doc('meta/webpush').update({ [r.seat]: { [h]: v } });
    } catch (e) {
      report(e);
    }
  }
}
async function wpReg() {
  let r = await navigator.serviceWorker.getRegistration();
  if (!r) r = await navigator.serviceWorker.register('sw.js');
  return await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, no) => setTimeout(() => no(new Error('sw')), 8000)),
  ]);
}
function wpPost(subs, title, body, tag, badge) {
  return fetch(WP_BASE + '/api/push', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ subs, title, body, tag, badge }),
  })
    .then(r => (r.ok ? r.json() : null))
    .catch(() => null);
}
async function wpTurnOn() {
  if (WP.busy) return;
  WP.busy = true;
  try {
    if (!wpCan()) {
      toast(
        wpIOS() && !wpStandalone() ? 'Add Lavi Games to your Home Screen first.' : 'This browser can’t show alerts.',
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
      key = (await (await fetch(WP_BASE + '/api/push/key', { cache: 'no-store' })).json()).key;
    } catch (e) {
      report(e);
    }
    if (!key) {
      toast('Couldn’t reach the alert helper. Try again in a bit.');
      return;
    }
    const reg = await wpReg();
    let sub = await reg.pushManager.getSubscription();
    if (sub && localStorage.getItem('gn-wp-key') !== key) {
      try {
        await sub.unsubscribe();
      } catch (e) {
        report(e);
      }
      sub = null;
    }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    await wpSave(sub);
    localStorage.setItem('gn-wp-on', '1');
    localStorage.setItem('gn-wp-key', key);
    toast('Alerts are on 🎉');
    try {
      gnSfx('ding');
    } catch (e) {
      report(e);
    }
    wpPost([sub.toJSON()], 'Lavi Games', 'Alerts are on. We’ll let you know when it’s your turn.', 'gn-hello', null);
    render();
  } catch (e) {
    toast('Couldn’t turn on alerts. Try again.');
  } finally {
    WP.busy = false;
  }
}
/* the phone's subscription can change: keep it saved */
async function wpRefresh() {
  if (!wpOn() || !store.db || !me) return;
  try {
    const reg = await wpReg(),
      sub = await reg.pushManager.getSubscription();
    if (!sub) {
      localStorage.removeItem('gn-wp-on');
      render();
      return;
    }
    const j = sub.toJSON(),
      mine = (WP.s[me] || {})[wpH(j.endpoint)];
    if (!mine) await wpSave(sub);
  } catch (e) {
    report(e);
  }
}
function wpSubs(p) {
  return Object.values(WP.s[p] || {}).filter(x => x && x.endpoint && x.keys);
}
function wpTurnsFor(p) {
  const keep = me;
  let n = 0;
  try {
    me = p;
    n = games.filter(
      g =>
        G[g.type] &&
        !g.archived &&
        g.status === 'active' &&
        (() => {
          try {
            return !!G[g.type].myMove(g);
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
async function wpSend(p, title, msg, tag) {
  const subs = wpSubs(p);
  if (!subs.length) return false;
  const n = wpTurnsFor(p),
    r = await wpPost(subs, title, msg, tag || '', n > 0 ? n : null);
  if (r && r.gone && r.gone.length) {
    try {
      const F = window.firebase,
        ref = F.firestore().collection('gn').doc(window.GN_ROOM).collection('meta').doc('webpush'),
        u = {};
      r.gone.forEach(e => (u[p + '.' + wpH(e)] = F.firestore.FieldValue.delete()));
      await ref.update(u);
    } catch (e) {
      report(e);
    }
  }
  return !!(r && r.ok);
}
function gnAlertCard() {
  try {
    if (practice || !me || !multi() || window !== window.top || wpOn()) return '';
    if (localStorage.getItem('gn-wp-x') === '1') return '';
    const x = `<button class="g4ax" data-act="wp-x" aria-label="Not now">×</button>`,
      o = esc(nameOf(other(me)));
    if (wpIOS() && !wpStandalone())
      return `<div class="alert-list"><span class="g4ai">🔔</span><div class="g4at"><b>Get alerts when it’s your turn</b><small>First put Lavi Games on your Home Screen: in Safari tap Share (the square with the arrow), then <b>Add to Home Screen</b>. Open it from there.</small></div>${x}</div>`;
    if (!wpCan() || Notification.permission === 'denied') return '';
    return `<div class="alert-list"><span class="g4ai">🔔</span><div class="g4at"><b>Get alerts when it’s your turn</b><small>Like a text: “${o} sent you Connect 4!”</small></div><button class="g4ao" data-act="wp-on">Turn on</button>${x}</div>`;
  } catch (_) {
    return '';
  }
}
function wpRow() {
  let st,
    b = '';
  try {
    if (wpOn()) {
      st = 'On for this phone';
      b = '<button class="btn ghost" data-act="wp-test">Test</button>';
    } else if (!wpCan())
      st =
        wpIOS() && !wpStandalone()
          ? 'Open Lavi Games from your Home Screen to turn these on'
          : 'Not available in this browser';
    else if (Notification.permission === 'denied') st = 'Blocked. Turn them on in your phone’s Settings';
    else {
      st = 'Off';
      b = '<button class="btn" data-act="wp-on">Turn on</button>';
    }
  } catch (_) {
    st = 'Off';
  }
  return `<div class="setrow"><div><b>Alerts</b><small>${esc(st)}</small></div>${b}</div>`;
}
function pushSend(p, title, msg, test) {
  if (!pushOn()) return Promise.resolve(false);
  const tp = PUSH.t[p],
    wb = wpSend(p, title, msg).catch(() => false);
  if (!tp) return wb;
  return Promise.all([
    wb,
    fetch('https://ntfy.sh/', {
      method: 'POST',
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
function pushTitle(g) {
  return (G[g.type] && G[g.type].title) || 'a game';
}
/*
 * after each render: did a game just stop being my move? then tell the other phone it's their turn
 * (after the 3-second undo window)
 */
function pushWatch() {
  if (!pushOn() || !me) return;
  const op = other(me);
  for (const g of games) {
    if (
      !g ||
      g.archived ||
      !G[g.type] ||
      g.type === 'bb' ||
      g.type === 'pong' ||
      g.type === 'hockey' ||
      g.type === 'xword'
    )
      continue;
    let mm = false;
    try {
      mm = g.status === 'active' && !!G[g.type].myMove(g);
    } catch (e) {
      report(e);
    }
    const was = PUSH.mm[g.id];
    PUSH.mm[g.id] = mm;
    if (was === undefined) continue;
    const ended = was && g.status === 'done' && PUSH.mm[g.id + ':s'] === 'active';
    PUSH.mm[g.id + ':s'] = g.status;
    if ((was && !mm && g.status === 'active') || ended) {
      clearTimeout(PUSH.q[g.id]);
      PUSH.q[g.id] = setTimeout(() => {
        const gg = games.find(x => x.id === g.id);
        if (!gg) return;
        let still = false;
        try {
          still = gg.status === 'active' && !!G[gg.type].myMove(gg);
        } catch (e) {
          report(e);
        }
        if (still) return;
        if (HERE.opp && hereNow() && hereIn(gg.id)) return;
        if (Date.now() - (PUSH.last[gg.id] || 0) < 45000 && gg.status === 'active' && !PUSH.ch[gg.id]) return;
        PUSH.last[gg.id] = Date.now();
        const nm1 = nameOf(me),
          t = pushTitle(gg);
        if (gg.status === 'done')
          pushSend(
            op,
            t,
            gg.winner === op ? `You won ${t}! 🎉` : gg.winner === me ? `${nm1} won ${t}. Play again?` : `${t} is over.`,
          );
        else if (PUSH.ch[gg.id]) {
          delete PUSH.ch[gg.id];
          pushSend(op, `${nm1} sent you ${t}!`, `${nm1} went first. Your move!`).then(ok => {
            if (ok) toast(`Sent! ${nameOf(op)} gets a notification.`);
          });
        } else pushSend(op, `Your turn: ${t}`, `${nm1} made a move. Tap to play.`);
      }, 3600);
    }
  }
}

const startRow = k =>
  `<div class="row"><button class="btn" data-act="${k}-start">Start game</button><button class="btn ghost" data-act="close">Cancel</button></div>`;
function kbd(act, state, extra) {
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  return `<div class="kb">${rows
    .map(
      (r, i) =>
        `<div class="kr">${i === 2 && extra ? `<button class="key wide" data-act="${extra.enter}">ENTER</button>` : ''}${[
          ...r,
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
