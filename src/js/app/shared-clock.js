/*
 * One clock for both phones: how far this phone's clock is from the server's (window.clockOffset, used by now()).
 * The server stamps a message somewhere between sending it and hearing back, so every try gives an earliest and a
 * latest answer. A few tries together narrow it down, also on a slow line. A clock that can be right is left alone.
 */
const SharedClock = {
  GOOD_MS: 300, // close enough
  tries: 0,
  least: -Infinity,
  most: Infinity,
  async measure() {
    const { firebase, firebaseTools, FAMILY_ROOM } = window;
    if (firebaseTools?.mock || !firebase?.apps?.length || !firebase.firestore?.FieldValue || !FAMILY_ROOM || !me)
      return;
    const ref = firebase.firestore().doc(`gn/${FAMILY_ROOM}/here/clk-${me}`),
      sent = Date.now();
    await ref.set({ t: firebase.firestore.FieldValue.serverTimestamp() });
    const back = Date.now(),
      stamp = (await ref.get({ source: 'server' })).get('t')?.toMillis();
    if (stamp) this.learn(stamp - back, stamp - sent);
  },
  learn(least, most) {
    if (least > this.most || most < this.least) Object.assign(this, { least, most }); // the clock was changed
    this.least = Math.max(this.least, least);
    this.most = Math.min(this.most, most);
    const canBeRight = this.least < 150 && this.most > -150;
    window.clockOffset = canBeRight ? 0 : Math.round((this.least + this.most) / 2);
  },
  async run() {
    this.tries++;
    await this.measure().catch(() => {});
    if (this.tries < 8 && this.most - this.least > this.GOOD_MS) setTimeout(() => this.run(), 2500);
  },
};
setTimeout(() => SharedClock.run(), 1500);
