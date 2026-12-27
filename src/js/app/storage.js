const P = ['p1', 'p2'],
  other = p => (p === 'p1' ? 'p2' : 'p1');
/* default names */ let names =
  ((window.GN_DEFN = (() => {
    let L = null;
    try {
      L = localStorage.getItem('gn-legacy-names');
      if (L === null) {
        L = localStorage.getItem('gn2-me') ? '1' : '0';
        localStorage.setItem('gn-legacy-names', L);
      }
    } catch (e) {
      report(e);
    }
    return L === '1' ? { p1: 'Jen', p2: 'Krystal' } : { p1: 'Player 1', p2: 'Player 2' };
  })()),
  { ...window.GN_DEFN });
let me = null;
try {
  me = localStorage.getItem('gn2-me');
} catch (e) {
  report(e);
}
if (!P.includes(me)) me = null;
let games = [],
  route = { screen: 'home', id: null },
  shared = false,
  drag = null;
let practice = false;
try {
  practice = localStorage.getItem('gn2-practice-on') === '1';
} catch (e) {
  report(e);
}
try {
  if (practice && localStorage.getItem('gn-vb-auto') !== '1') {
    practice = false;
    localStorage.setItem('gn2-practice-on', '0');
    const r = localStorage.getItem('gn2-real-me');
    if (r === 'p1' || r === 'p2') {
      me = r;
      localStorage.setItem('gn2-me', r);
    }
  }
} catch (e) {
  report(e);
}
const ui = {
  modal: null,
  needRender: false,
  enter: true,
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
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const now = () => Date.now() + (window.GN_CLK || 0);
const nameOf = p => names[p] || (p === 'p1' ? 'Player 1' : 'Player 2');
const nm = p => esc(nameOf(p));
const ini = p => esc(nameOf(p).charAt(0).toUpperCase());
/* avatar rings show the player's character; on a finished game, their win or lose face */
const ava = p => {
  let m = '';
  try {
    const g = cur();
    if (g && g.status === 'done' && (g.winner === 'p1' || g.winner === 'p2')) {
      const c = CH.get(p);
      m = g.winner === p ? c.win || 'cheer' : c.lose || 'pout';
    }
  } catch (e) {
    report(e);
  }
  return `<span class="chava">${CH.mini(p, m)}</span>`;
};
const fmt = ms => {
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
let toastT;
function toast(...args) {
  return throughSteps(toast, plainToast, args);
}
function plainToast(m) {
  const t = $('#toast');
  t.textContent = m;
  if (t.hidden) t.hidden = false;
  else {
    t.style.animation = 'none';
    void t.offsetWidth;
    t.style.animation = '';
  }
  clearTimeout(toastT);
  toastT = setTimeout(() => (t.hidden = true), 2600);
}

/* storage: shared db when available, this device otherwise */
/* update = deep merge. */
function fbLoad(src) {
  return new Promise((ok, no) => {
    const e = document.createElement('script');
    e.src = src;
    e.onload = ok;
    e.onerror = no;
    document.head.appendChild(e);
  });
}
const FBC = {};
let FBL = null;
/* finished games wait on this phone (localStorage) until the shared history has them */
const GNOUT = {
  K: 'gn-outbox',
  rd() {
    try {
      return JSON.parse(localStorage.getItem(this.K) || '{}') || {};
    } catch (_) {
      return {};
    }
  },
  wr(o) {
    try {
      Object.keys(o).length ? localStorage.setItem(this.K, JSON.stringify(o)) : localStorage.removeItem(this.K);
    } catch (e) {
      report(e);
    }
  },
  put(k, op, x) {
    const o = this.rd();
    const p = o[k];
    if (p && op === 'up') {
      o[k] = { op: p.op, x: Object.assign({}, p.x, x), at: Date.now() };
    } else o[k] = { op, x, at: Date.now() };
    this.wr(o);
  },
  drop(k) {
    const o = this.rd();
    if (k in o) {
      delete o[k];
      this.wr(o);
    }
  },
  dead: e => /permission-denied|invalid-argument|not-found/.test((e && e.code) || ''),
  watch(d, op, x, go) {
    const m = /^gn\/([^/]+)\/games\/([^/]+)$/.exec(d.path || '');
    if (!m || !x || x.status !== 'done') return go();
    const k = m[1] + '/' + m[2];
    this.put(k, op, x);
    const t = this.rd()[k];
    return Promise.resolve()
      .then(go)
      .then(
        v => {
          this.drop(k);
          return v;
        },
        e => {
          if (this.dead(e)) this.drop(k);
          throw e;
        },
      );
  },
  /* no database yet (the app was opened without internet): keep it for later */
  later(id, x) {
    if (window.GN_ROOM && x) this.put(window.GN_ROOM + '/' + id, 'set', x);
  },
  busy: 0,
  async flush(all) {
    if (this.busy) return;
    const o = this.rd(),
      L = Object.keys(o).filter(k => all || Date.now() - o[k].at > 12000);
    if (!L.length || !window.GN_FB) return;
    this.busy = 1;
    try {
      for (const k of L) {
        const [rk, id] = k.split('/'),
          db = await fbDb(rk);
        if (!db || !db.raw) break;
        const d = db.raw('games/' + id),
          p = this.rd()[k];
        if (!p) continue;
        let s = null;
        try {
          s = await d.get({ source: 'server' });
        } catch (e) {
          if (this.dead(e)) {
            this.drop(k);
            continue;
          }
          break;
        }
        const cur = s.exists ? s.data() || {} : null;
        if (cur ? cur.status === 'done' || (+cur.updatedAt || 0) > (+p.x.updatedAt || 0) + 3e5 : p.op === 'up') {
          this.drop(k);
          continue;
        }
        try {
          await (p.op === 'up' ? d.set(p.x, { merge: true }) : d.set(p.x));
          this.drop(k);
        } catch (e) {
          if (this.dead(e)) this.drop(k);
          else break;
        }
      }
    } finally {
      this.busy = 0;
    }
  },
};
window.GNOUT = GNOUT;
setTimeout(() => GNOUT.flush(1), 5000);
setInterval(() => GNOUT.flush(), 45000);
addEventListener('online', () => setTimeout(() => GNOUT.flush(), 13000));
async function fbDb(rk) {
  rk = rk || window.GN_ROOM || 'main';
  if (FBC[rk]) return FBC[rk];
  try {
    const v = 'https://www.gstatic.com/firebasejs/10.12.2/';
    if (!FBL)
      FBL = (async () => {
        await fbLoad(v + 'firebase-app-compat.js');
        await fbLoad(v + 'firebase-firestore-compat.js');
      })();
    await FBL;
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(window.GN_FB),
      fs = firebase.firestore(app),
      root = fs.collection('gn').doc(rk);
    const ref = p => {
      const k = p.split('/');
      return k.length % 2 ? root.collection(k[0]) : root.collection(k[0]).doc(k[1]);
    };
    /*
     * Firestore has no arrays inside arrays and no undefined: wrap inner arrays as {_a:[...]} on the
     * way in, unwrap on the way out
     */
    const enc = (v, inA) =>
      v === undefined
        ? null
        : Array.isArray(v)
          ? inA
            ? { _a: v.map(x => enc(x, true)) }
            : v.map(x => enc(x, true))
          : v && typeof v === 'object'
            ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x, false)]))
            : v;
    const dec = v =>
      Array.isArray(v)
        ? v.map(dec)
        : v && typeof v === 'object'
          ? Object.keys(v).length === 1 && Array.isArray(v._a)
            ? v._a.map(dec)
            : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)]))
          : v;
    const wrapSnap = s => ({
      id: s.id,
      exists: s.exists,
      data: () => {
        const x = s.data();
        return x === undefined ? x : dec(x);
      },
    });
    const wrapDoc = d => ({
      create: x => gnFsCreate(fs, d, enc(x, false)),
      set: x => {
        const v = enc(x, false);
        return GNOUT.watch(d, 'set', v, () => d.set(v));
      },
      update: x => {
        const v = enc(x, false);
        return GNOUT.watch(d, 'up', v, () => d.set(v, { merge: true }));
      },
      seat: (p, x) => d.set({ [p]: enc(x, false) }, { mergeFields: [p] }),
      onSnapshot: (f, e) => d.onSnapshot(s => f(wrapSnap(s)), e),
    });
    window.__gnEnc = enc;
    window.__gnDec = dec;
    return (FBC[rk] = {
      collection: n => {
        const c = ref(n);
        return {
          doc: id => wrapDoc(c.doc(id)),
          onSnapshot: (f, e) => c.onSnapshot(s => f({ docs: s.docs.map(wrapSnap) }), e),
        };
      },
      doc: p => wrapDoc(ref(p)),
      raw: p => ref(p),
    });
  } catch (e) {
    return null;
  }
}
