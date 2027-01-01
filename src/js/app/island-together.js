/*
 * Lavi Island on two phones at once: the line between them. Each phone writes where its player is into its own document
 * and hears the other's. The island's page (island/together.js) decides when there is something to tell.
 */
window.IslandLine = {
  line: null,
  /* null without a room: then you are on the island alone */
  open(hear) {
    if (!window.FAMILY_ROOM || !me || practice) return null;
    const mine = 'live/island_' + me,
      theirs = 'live/island_' + other(me),
      visit = Math.floor(Math.random() * 1e9);
    let wire = null,
      stop = null,
      count = 0,
      newest = '',
      over = false;
    const listen = () => {
      if (over) return;
      if (!store.db) return setTimeout(listen, 1000); // the app is not connected yet
      wire = LiveLink.doc(store.db.doc(mine));
      let first = true;
      stop = store.db.doc(theirs).onSnapshot(
        s => {
          const message = s.exists ? s.data() : null,
            old = first;
          first = false;
          if (over || !message || newest === message.visit + '|' + message.n) return;
          newest = message.visit + '|' + message.n;
          /* what lies there when you come may be from yesterday */
          if (old && !message.gone && Math.abs(now() - message.at) > 30000) return;
          attempt(() => hear(message));
        },
        () => {},
      );
    };
    listen();
    const line = {
      tell(message) {
        if (wire && !over) wire.set({ ...message, visit, n: ++count, at: now() });
      },
      bye() {
        if (wire && count) wire.set({ gone: 1, visit, n: ++count, at: now() });
      },
      close() {
        if (over) return;
        line.bye();
        over = true;
        if (stop) stop();
      },
    };
    return (this.line = line);
  },
  close() {
    if (this.line) this.line.close();
    this.line = null;
  },
};
