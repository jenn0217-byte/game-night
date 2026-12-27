// Lavi Island save: every change is its own small entry (who, what, when). The island is all entries folded in order.
// Backends: Firestore (the family room the phone app and the TV already share) or this device only (localStorage) when there is no room.
const R = window.IslandRules;
export function makeStore(o) {
  const me = o.me || 'p1',
    room = o.room,
    key = o.key,
    proj = o.proj || 'game-night-73393';
  const FS =
    room && key
      ? `https://firestore.googleapis.com/v1/projects/${proj}/databases/(default)/documents/gn/${encodeURIComponent(room)}`
      : null;
  let st = R.fresh(),
    ver = 0,
    lastAt = 0;
  const seen = new Set(),
    queue = [],
    subs = [];
  const LS = 'lavi-island-ops' + (room ? '-' + room : '');
  function fold(op) {
    if (seen.has(op.id)) return;
    seen.add(op.id);
    if (R.apply(st, op)) ver++;
    lastAt = Math.max(lastAt, op.at || 0);
  }
  function foldAll(ops) {
    ops.sort((a, b) => (a.at || 0) - (b.at || 0) || (a.id < b.id ? -1 : 1));
    ops.forEach(fold);
    subs.forEach(f => f());
  }
  async function fsList(after) {
    const out = [];
    let page = '';
    for (let n = 0; n < 200; n++) {
      const r = await fetch(`${FS}/islops?pageSize=300&orderBy=at&key=${key}${page ? '&pageToken=' + page : ''}`);
      if (!r.ok) throw new Error('islops ' + r.status);
      const j = await r.json();
      for (const d of j.documents || []) {
        try {
          const op = JSON.parse(d.fields.j.stringValue);
          if (!after || (op.at || 0) >= after - 60000) out.push(op);
        } catch (_) {}
      }
      if (!j.nextPageToken) break;
      page = j.nextPageToken;
    }
    return out;
  }
  async function fsSince(after) {
    // only the newest entries (a minute of overlap for clocks that differ a little)
    const body = {
      structuredQuery: {
        from: [{ collectionId: 'islops' }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'at' },
            op: 'GREATER_THAN_OR_EQUAL',
            value: { integerValue: String(Math.max(0, after - 60000)) },
          },
        },
        orderBy: [{ field: { fieldPath: 'at' } }],
      },
    };
    const r = await fetch(`${FS}:runQuery?key=${key}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error('islops ' + r.status);
    const out = [];
    for (const x of await r.json()) {
      const f = x.document && x.document.fields;
      if (f && f.j)
        try {
          out.push(JSON.parse(f.j.stringValue));
        } catch (_) {}
    }
    return out;
  }
  async function fsPut(op) {
    const r = await fetch(`${FS}/islops?documentId=${encodeURIComponent(op.id)}&key=${key}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        fields: {
          j: { stringValue: JSON.stringify(op) },
          at: { integerValue: String(op.at) },
          by: { stringValue: op.by },
        },
      }),
    });
    if (!r.ok && r.status !== 409) throw new Error('put ' + r.status);
  }
  function saveLocal() {
    try {
      const all = JSON.parse(localStorage.getItem(LS) || '[]');
      const ids = new Set(all.map(x => x.id));
      for (const q of queue) if (!ids.has(q.id)) all.push(q);
      localStorage.setItem(LS, JSON.stringify(all));
    } catch (e) {
      console.warn(e);
    }
  }
  let flushing = false;
  async function flush() {
    if (!FS) {
      saveLocal();
      queue.length = 0;
      return;
    }
    if (flushing) return;
    flushing = true;
    try {
      while (queue.length) {
        await fsPut(queue[0]);
        queue.shift();
      }
      localStorage.removeItem(LS + '-q');
    } catch (e) {
      localStorage.setItem(LS + '-q', JSON.stringify(queue));
      setTimeout(flush, 8000);
    } finally {
      flushing = false;
    }
  }
  const api = {
    get state() {
      return st;
    },
    st: () => st,
    ver: () => ver,
    me,
    async load() {
      if (FS) {
        try {
          const pend = JSON.parse(localStorage.getItem(LS + '-q') || '[]');
          pend.forEach(q => queue.push(q));
          foldAll((await fsList()).concat(pend));
          flush();
        } catch (e) {
          console.warn('island load', e);
          foldAll(JSON.parse(localStorage.getItem(LS + '-q') || '[]'));
          api.offline = true;
        }
      } else foldAll(JSON.parse(localStorage.getItem(LS) || '[]'));
      return st;
    },
    async poll() {
      if (!FS) return;
      try {
        const ops = await fsSince(lastAt);
        const n0 = seen.size;
        foldAll(ops.filter(x => !seen.has(x.id)));
        return seen.size > n0;
      } catch (_) {}
    },
    send(op) {
      // a stamped change entry from the game or a panel
      if (!op.id) {
        op.id = R.uid(me);
        op.by = op.by || me;
        op.at = Date.now();
        op.day = R.dayKey();
      }
      const ok = R.apply(st, op);
      seen.add(op.id);
      if (!ok) return false;
      ver++;
      lastAt = Math.max(lastAt, op.at);
      queue.push(op);
      flush();
      subs.forEach(f => f());
      return true;
    },
    on(f) {
      subs.push(f);
    },
  };
  return api;
}
