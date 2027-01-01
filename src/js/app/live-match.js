/*
 * A game of the big screen played live by two phones, each with the whole picture (Boxing). The phone of player 1 runs
 * the rules (tv3d/host.js) and sends the match after everything that happens; the other phone draws it and sends its
 * taps. The line opens over the shared room; the two phones then look for a straight way to each other, which is much
 * quicker, and use it for as long as it works.
 */
const LiveMatch = {
  SILENT_MS: 7000,
  now: null,
  /*
   * opened by the game's page in its frame. heard(message, fromStart): what the other phone's page sent with `tell` or
   * `do`; changed(): the other phone came or went
   */
  open(gid, { heard, changed }) {
    this.close();
    const path = player => 'live/' + gid + '_b_' + player,
      line = {
        sid: Math.floor(Math.random() * 1e9) + 1,
        seq: 0,
        latest: null, // the whole match, only the newest counts
        taps: [], // each one counts
        count: 0,
        theirs: { sid: 0, seq: 0, tap: 0 },
        at: 0,
        sent: 0,
        here: false,
      };
    this.now = line;
    const packet = () => ({
      sid: line.sid,
      seq: ++line.seq,
      say: JSON.stringify({ latest: line.latest, taps: line.taps }),
      call: line.call ? JSON.stringify(line.call) : '',
      at: now(),
    });
    const listen = text => {
      const d = typeof text === 'string' ? JSON.parse(text) : text,
        theirs = line.theirs;
      if (this.now !== line || !d || !d.sid) return;
      if (theirs.sid !== d.sid) {
        if (d.bye || now() - d.at > 20000) return; // what is left of the last match
        line.theirs = { sid: d.sid, seq: 0, tap: 0 };
        return listen(d);
      }
      if (d.seq <= theirs.seq) return;
      theirs.seq = d.seq;
      line.at = d.bye ? 0 : performance.now();
      if (d.call) attempt(() => this.answer(line, JSON.parse(d.call), listen));
      const was = line.here;
      line.here = !d.bye;
      line.left = !!d.bye;
      const { latest, taps } = JSON.parse(d.say);
      if (was !== line.here) changed();
      if (latest) heard(latest);
      for (const tap of taps)
        if (tap.n > theirs.tap) {
          theirs.tap = tap.n;
          heard(tap.m);
        }
    };
    const send = () => {
      if (this.now !== line) return;
      line.sent = performance.now();
      const body = packet(),
        quick = line.channel?.readyState === 'open';
      if (quick) attempt(() => line.channel.send(JSON.stringify(body)));
      // the room hears it too now and then, in case the straight way breaks
      if (line.doc && (!quick || performance.now() - (line.roomAt || 0) > 2500)) {
        line.roomAt = performance.now();
        line.doc.set(body);
      }
    };
    line.send = send;
    line.bye = () => {
      const body = { ...packet(), bye: 1 };
      attempt(() => line.channel?.readyState === 'open' && line.channel.send(JSON.stringify(body)));
      attempt(() => line.doc?.bye(body));
    };
    const connect = () => {
      if (this.now !== line) return;
      if (!store.db) return setTimeout(connect, 300);
      line.doc = LiveLink.doc(store.db.doc(path(me)));
      line.off = store.db.doc(path(other(me))).onSnapshot(
        s => s.exists && attempt(() => listen(s.data())),
        () => {},
      );
      send();
      this.call(line, listen);
    };
    connect();
    line.beat = setInterval(() => {
      if (performance.now() - line.sent > 1500) send();
      const here = !!line.at && performance.now() - line.at < this.SILENT_MS;
      if (here === line.here) return;
      line.here = here;
      changed();
    }, 500);
    return {
      tell(message) {
        line.latest = message;
        send();
      },
      do(message) {
        line.taps.push({ n: ++line.count, m: message });
        if (line.taps.length > 14) line.taps.shift();
        send();
      },
      here: () => line.here,
      left: () => !!line.left,
      straight: () => line.channel?.readyState === 'open',
      close: () => this.now === line && this.close(),
    };
  },
  close() {
    const line = this.now;
    if (!line) return;
    line.bye();
    this.now = null;
    clearInterval(line.beat);
    attempt(() => line.off?.());
    setTimeout(() => attempt(() => line.peer?.close()), 400); // the goodbye still goes out
  },

  /* the straight way: player 1's phone offers it, the other one answers, both notes travel over the room */
  peer(line, listen) {
    line.peer?.close();
    const peer = (line.peer = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }));
    const use = channel => {
      channel.onmessage = e => attempt(() => listen(e.data));
      channel.onopen = () => {
        line.channel = channel;
        line.send();
      };
      channel.onclose = () => line.channel === channel && (line.channel = null);
    };
    peer.ondatachannel = e => use(e.channel);
    return { peer, use };
  },
  /* all ways this phone can be reached, or those found within 1.5 seconds */
  async waysOf(peer) {
    if (peer.iceGatheringState !== 'complete')
      await new Promise(done => {
        setTimeout(done, 1500);
        peer.addEventListener('icegatheringstatechange', () => peer.iceGatheringState === 'complete' && done());
      });
    return peer.localDescription.sdp;
  },
  async call(line, listen) {
    if (me !== 'p1' || !window.RTCPeerConnection) return;
    try {
      const { peer, use } = this.peer(line, listen);
      use(peer.createDataChannel('match'));
      await peer.setLocalDescription(await peer.createOffer());
      line.call = { offer: await this.waysOf(peer), id: line.sid + ':' + (line.calls = (line.calls || 0) + 1) };
      line.send();
    } catch (error) {
      report(error);
    }
  },
  async answer(line, call, listen) {
    if (!window.RTCPeerConnection) return;
    try {
      if (call.offer && me !== 'p1' && line.answered !== call.id) {
        line.answered = call.id;
        const { peer } = this.peer(line, listen);
        await peer.setRemoteDescription({ type: 'offer', sdp: call.offer });
        await peer.setLocalDescription(await peer.createAnswer());
        line.call = { answer: await this.waysOf(peer), id: call.id, by: line.sid };
        line.send();
      }
      if (call.answer && me === 'p1' && line.call) {
        const key = call.id + ':' + call.by;
        if (line.took === key) return;
        // the other phone opened the match again: a new offer for it
        if (line.took || call.id !== line.call.id) {
          if (call.id === line.call.id) await this.call(line, listen);
          return;
        }
        line.took = key;
        await line.peer.setRemoteDescription({ type: 'answer', sdp: call.answer });
      }
    } catch (error) {
      report(error);
    }
  },
};
window.LiveMatch = LiveMatch;
