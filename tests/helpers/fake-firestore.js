// Stands in for the real database inside the page: same calls, everything kept in memory (window.__db shows it to a test).
(function () {
  'use strict';
  // what onServer() in app.js wants to be in the room, or no server at all
  const { docs: given, lost, gone } = window.serverHas || {};
  if (gone) return;
  if (lost) window.connectionLost = true;
  const docs = (window.__db = { ...given }),
    watchers = new Set(),
    DELETE = { __delete: true };
  const copy = v => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
  const isObject = v => v && typeof v === 'object' && !Array.isArray(v);
  const changed = () => setTimeout(() => watchers.forEach(w => w()), 5);
  // window.connectionLost = true: the connection is gone, nothing arrives and nothing answers
  // window.noAnswers = true: what is asked gets no answer, what is written still arrives
  const line = () => (window.connectionLost ? new Promise(() => {}) : null);

  function merge(into, from) {
    for (const [k, v] of Object.entries(from)) {
      if (v && v.__delete) delete into[k];
      else if (isObject(v) && isObject(into[k])) merge(into[k], v);
      else into[k] = copy(v);
    }
    return into;
  }

  /* calls back now and after every change that this reader can see */
  function watch(read, args) {
    const callback = args.find(a => typeof a === 'function') || (args[0] && args[0].next);
    let last;
    const check = () => {
      if ((window.connectionLost || window.noAnswers) && last === undefined)
        return void (watchers.has(check) && setTimeout(check, 100));
      const { key, value } = read();
      if (key === last) return;
      last = key;
      callback(value);
    };
    watchers.add(check);
    setTimeout(check, 20);
    return () => watchers.delete(check);
  }

  const snapshot = path => ({
    id: path.split('/').pop(),
    exists: path in docs,
    data: () => copy(docs[path]),
    ref: doc(path),
    metadata: {},
  });

  function doc(path) {
    return {
      id: path.split('/').pop(),
      path,
      collection: name => collection(path + '/' + name),
      async set(v, o) {
        await line();
        docs[path] = merge(o && (o.merge || o.mergeFields) ? docs[path] || {} : {}, v);
        changed();
      },
      async update(v) {
        await line();
        docs[path] = merge(docs[path] || {}, v);
        changed();
      },
      async delete() {
        await line();
        delete docs[path];
        changed();
      },
      get: async () => snapshot(path),
      onSnapshot: (...args) => watch(() => ({ key: 'is ' + JSON.stringify(docs[path]), value: snapshot(path) }), args),
    };
  }

  function collection(path) {
    const inside = () =>
      Object.keys(docs)
        .filter(k => k.startsWith(path + '/') && !k.slice(path.length + 1).includes('/'))
        .map(snapshot);
    const list = () => {
      const d = inside();
      return {
        docs: d,
        empty: !d.length,
        size: d.length,
        docChanges: () => [],
        metadata: {},
        forEach: f => d.forEach(f),
      };
    };
    const query = {
      doc: id => doc(path + '/' + (id || Math.random().toString(36).slice(2))),
      async add(v) {
        const d = query.doc();
        await d.set(v);
        return d;
      },
      where: () => query,
      orderBy: () => query,
      limit: () => query,
      get: async () => list(),
      onSnapshot: (...args) =>
        watch(() => ({ key: JSON.stringify(inside().map(d => [d.id, d.data()])), value: list() }), args),
    };
    return query;
  }

  const store = {
    collection,
    doc,
    settings() {},
    async enablePersistence() {},
    async disableNetwork() {
      (window.redials = window.redials || []).push(Date.now());
    },
    async enableNetwork() {},
    // window.deadTries: so many tries go into a dead connection and never end
    runTransaction: async f =>
      window.deadTries > 0 && window.deadTries--
        ? new Promise(() => {})
        : f({
            get: r => r.get(),
            set: (r, v, o) => {
              r.set(v, o);
            },
            update: (r, v) => {
              r.update(v);
            },
            delete: r => {
              r.delete();
            },
          }),
    batch() {
      const todo = [];
      return {
        set: (r, v, o) => todo.push(() => r.set(v, o)),
        update: (r, v) => todo.push(() => r.update(v)),
        delete: r => todo.push(() => r.delete()),
        async commit() {
          for (const f of todo) await f();
        },
      };
    },
  };
  const firestore = () => store;
  firestore.FieldValue = { delete: () => DELETE, serverTimestamp: () => Date.now(), increment: n => n };
  firestore.Timestamp = { now: () => ({ toMillis: () => Date.now() }) };
  window.firebase = {
    apps: [],
    initializeApp() {
      this.apps.push(1);
      return {};
    },
    app: () => ({}),
    firestore,
  };
})();
