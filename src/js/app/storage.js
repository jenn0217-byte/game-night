const P = ['p1', 'p2'],
  other = p => (p === 'p1' ? 'p2' : 'p1');
// default names
let names =
  ((window.defaultNames = (() => {
    let L = Saved.get('gn-legacy-names');
    if (L === null) {
      L = Saved.get('gn2-me') ? '1' : '0';
      Saved.set('gn-legacy-names', L);
    }
    return L === '1' ? { p1: 'Jen', p2: 'Krystal' } : { p1: 'Player 1', p2: 'Player 2' };
  })()),
  { ...window.defaultNames });
let me = null;
me = Saved.get('gn2-me');
if (!P.includes(me)) me = null;
let games = [],
  route = { screen: 'home', id: null },
  shared = false,
  drag = null;
let practice = false;
practice = Saved.get('gn2-practice-on') === '1';
if (practice && Saved.get('gn-vb-auto') !== '1') {
  practice = false;
  Saved.set('gn2-practice-on', '0');
  const r = Saved.get('gn2-real-me');
  if (r === 'p1' || r === 'p2') {
    me = r;
    Saved.set('gn2-me', r);
  }
}
const ui = {
  modal: null,
  needRender: false,
  penDown: false,
  enter: false, // the first page stands there at once, later ones slide in
  g: {},
  opt: {
    ws: { theme: 'date', size: 'm', diff: 'med', mode: 'race', timer: '3', custom: '' },
    clue: { theme: 'manor', sus: 0 },
    hang: { word: '', hint: '' },
    wordle: { secret: '' },
    dots: { n: 4 },
    c4: {},
    bowl: { n: 10 },
  },
};
const $ = s => document.querySelector(s);
const esc = s =>
  String(s ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const clone = o => JSON.parse(JSON.stringify(o));
const randomInt = n => Math.floor(Math.random() * n);
const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const now = () => Date.now() + (window.clockOffset || 0);
/* once a player has a password, they log in with their name, so it can't change any more */
const nameFixed = () => !practice && !!(window.LaviJoin && LaviJoin.signedIn());
const nameOf = p => names[p] || (p === 'p1' ? 'Player 1' : 'Player 2');
const nameHtml = p => esc(nameOf(p));
const initialHtml = p => esc(nameOf(p).charAt(0).toUpperCase());
/* avatar rings show the player's character; on a finished game, their win or lose face */
const ava = p => {
  let m = '';
  attempt(() => {
    const game = cur();
    if (game && game.status === 'done' && (game.winner === 'p1' || game.winner === 'p2')) {
      const c = CH.get(p);
      m = game.winner === p ? c.win || 'cheer' : c.lose || 'pout';
    }
  });
  return `<span class="chava">${CH.mini(p, m)}</span>`;
};
const formatTime = ms => {
  const s = Math.max(0, Math.round(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
function deepMerge(t, s) {
  for (const k in s) {
    const v = s[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && t[k] && typeof t[k] === 'object' && !Array.isArray(t[k]))
      deepMerge(t[k], v);
    else t[k] = clone(v === undefined ? null : v);
  }
  return t;
}
let toastTimer;
function toast(...args) {
  return throughSteps(toast, plainToast, args);
}
function plainToast(m) {
  const element = $('#toast');
  element.textContent = m;
  element.style.pointerEvents = ''; // touches go through a message, except openOnTap
  element.onclick = null;
  if (element.hidden) element.hidden = false;
  else {
    element.style.animation = 'none';
    void element.offsetWidth;
    element.style.animation = '';
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (element.hidden = true), Math.max(2600, String(m).length * 75)); // time to read it
}

/* storage: shared db when available, this device otherwise */
/* update = deep merge. */
function loadRooms(src) {
  return new Promise((ok, no) => {
    const element = document.createElement('script');
    element.src = src;
    element.onload = ok;
    element.onerror = no;
    document.head.appendChild(element);
  });
}
const roomCache = {};
let roomLoading = null;
/*
 * The shared room has no arrays inside arrays and no undefined: inner arrays are wrapped as {_a:[...]} on the
 * way in, unwrapped on the way out
 */
const toRoom = (v, inA) =>
  v === undefined
    ? null
    : Array.isArray(v)
      ? inA
        ? { _a: v.map(x => toRoom(x, true)) }
        : v.map(x => toRoom(x, true))
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toRoom(x, false)]))
        : v;
const fromRoom = v =>
  Array.isArray(v)
    ? v.map(fromRoom)
    : v && typeof v === 'object'
      ? Object.keys(v).length === 1 && Array.isArray(v._a)
        ? v._a.map(fromRoom)
        : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fromRoom(x)]))
      : v;
async function roomDatabase(room) {
  room = room || window.FAMILY_ROOM || 'main';
  if (roomCache[room]) return roomCache[room];
  try {
    const v = 'https://www.gstatic.com/firebasejs/10.12.2/';
    if (!roomLoading)
      roomLoading = (async () => {
        await loadRooms(v + 'firebase-app-compat.js');
        await loadRooms(v + 'firebase-firestore-compat.js');
      })();
    await roomLoading;
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(window.firebaseTools),
      fs = firebase.firestore(app),
      root = fs.collection('gn').doc(room);
    const ref = p => {
      const parts = p.split('/');
      return parts.length % 2 ? root.collection(parts[0]) : root.collection(parts[0]).doc(parts[1]);
    };
    /* unsure: the server has not answered yet, this is only what this phone knows */
    const unsure = s => !!(s.metadata && s.metadata.fromCache);
    const wrapSnap = s => ({
      id: s.id,
      exists: s.exists,
      unsure: unsure(s),
      data: () => {
        const x = s.data();
        return x === undefined ? x : fromRoom(x);
      },
    });
    const wrapDoc = d => ({
      create: x => MoveNotes.write(d.path, 'new', toRoom(x), v => createDocIfAbsent(fs, d, v)),
      set: x => MoveNotes.write(d.path, 'set', toRoom(x), v => d.set(v)),
      update: x => MoveNotes.write(d.path, 'up', toRoom(x), v => d.set(v, { merge: true })),
      seat: (p, x) => d.set({ [p]: toRoom(x) }, { mergeFields: [p] }),
      onSnapshot: (f, e) => d.onSnapshot(s => f(wrapSnap(s)), e),
    });

    return (roomCache[room] = {
      collection: n => {
        const c = ref(n);
        return {
          doc: id => wrapDoc(c.doc(id)),
          onSnapshot: (f, e) => c.onSnapshot(s => f({ docs: s.docs.map(wrapSnap), unsure: unsure(s) }), e),
        };
      },
      doc: p => wrapDoc(ref(p)),
      raw: p => ref(p),
      /* f() each time the server has shown this phone what it wrote there itself: proof that news still comes in */
      hears: (p, f) =>
        ref(p).onSnapshot(
          { includeMetadataChanges: true },
          s => !(s.metadata.fromCache || s.metadata.hasPendingWrites) && f(),
          () => {},
        ),
      /* a fresh connection, for when the old one hangs: after a lock, or on Wi-Fi that comes and goes */
      async reconnect() {
        if (!fs.disableNetwork) return;
        await fs.disableNetwork();
        await fs.enableNetwork();
      },
      /* looks at what the server has and writes what decide() makes of it, as one step */
      change: (p, decide) =>
        fs.runTransaction(async tx => {
          const s = await tx.get(ref(p)),
            to = decide(s.exists ? s.data() : null);
          if (to) tx.set(ref(p), to.x, to.whole ? {} : { merge: true });
        }),
    });
  } catch (error) {
    roomLoading = null; // the next one to ask tries again
    return null;
  }
}
