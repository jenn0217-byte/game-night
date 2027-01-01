/*
 * The line between two phones that play at the same moment. Each phone writes its own document over and over and hears
 * the other's. In Soccer, QB Toss and Diner Dash one phone (the host) runs the match and the other sends its taps.
 */
const LiveLink = {
  WAITING: 4, // messages on their way at once
  SILENT_MS: 6000,
  /* A document that is written many times a second. On a slow line only the newest message waits, not all of them. */
  doc(ref) {
    let onTheWay = 0,
      next = null;
    const send = (body, how = 'set') => {
      onTheWay++;
      const arrived = () => {
        onTheWay--;
        if (!next || onTheWay >= LiveLink.WAITING) return;
        const newest = next;
        next = null;
        send(newest);
      };
      return ref[how](body).then(arrived, arrived);
    };
    return {
      set(body) {
        if (onTheWay < LiveLink.WAITING) return send(body);
        next = body;
        return Promise.resolve();
      },
      /* the last word, added to the last message: the other phone still finds the end of the match in it */
      bye(body) {
        const last = next;
        next = null;
        return last ? send({ ...last, ...body }) : send(body, 'update');
      },
    };
  },
  /*
   * Looks if the other phone has this match open, then opens it here: open(their match, or null when there is none).
   * Without an answer in 2.5 seconds this phone opens one itself: two hosts find each other as soon as the line works
   * (see givesWay).
   */
  looking: false,
  async join(game, path, open) {
    if (!store.db) return toast('Playing live needs you both online');
    if (this.looking) return;
    this.looking = true;
    const match = await Promise.race([docOnce(store.db, path), new Promise(done => setTimeout(done, 2500, null))]);
    this.looking = false;
    if (route.id !== game.id) return;
    open(match && match.host && !match.bye && !match.over && Math.abs(now() - match.at) < 6000 ? match : null);
  },
  /* A match that is opened again can be here before the connection is: the line starts as soon as it is there. */
  open(state, line) {
    if (store.db) attempt(() => line(store.db));
    else setTimeout(() => ARS?.S === state && LiveLink.open(state, line), 300);
  },
  /* the other phone left: with the end of the match in its last message this phone shows the result */
  finish(state) {
    if (state.final) setTimeout(() => ARS?.S === state && (state.over = true), 800);
  },
  /* what both kinds of phone know at the start of a match */
  start: role => ({ role, sid: Math.floor(Math.random() * 1e9), seq: 0, out: [], seen: 0, last: 0, ot: 0, goAt: 0 }),
  /*
   * Taps are numbered. After the other phone opened the match again it counts from 1, so its first message says where
   * to go on; after this phone was opened again, the taps it hears first were already played.
   */
  meet(net, message, taps) {
    if (net.theirSid === message.sid) return;
    const again = net.theirSid !== undefined;
    net.theirSid = message.sid;
    net.seen = again || !taps.length ? 0 : taps[taps.length - 1].n;
  },
  /* the host waits for a phone that is gone or silent */
  silent: net => net.gone || performance.now() - (net.ot || (net.ot = performance.now())) > LiveLink.SILENT_MS,
  /* two hosts met: who joins the other? A match that is going on stays, otherwise it is player 1's */
  givesWay: (inLobby, message) => inLobby && (me === 'p2' || !!message.on),
};
window.LiveLink = LiveLink; // Kart Dash is a script of its own
