/*
 * The games of each room as this phone last saw them. The menu shows them at once the next time, while the newest
 * are on their way. Until those are here a tap on a game waits (tools/build/loader.js), so nobody plays on in an old one.
 */
const LastGames = {
  at: room => 'last-games/' + room,
  box: () => (window.caches ? caches.open('gn-last') : null),
  /* the page starts reading them at once, long before the app itself has started */
  room: (/[#&]k=([\w-]{8,})/.exec(location.hash) || [])[1] || Visit.get('gn-active') || Saved.get('gn-room'),
  load(room) {
    if (room !== this.room) return this.read(room);
    this.first = this.first || this.read(room);
    return this.first;
  },
  /* the phone's store may never answer while a page is just opening: it is asked once more, and then the app goes on */
  text(room) {
    const ask = async () => {
        const box = await this.box(),
          kept = box && (await box.match(this.at(room)));
        return kept ? kept.text() : null;
      },
      after = (ms, what) => new Promise((done, no) => setTimeout(() => what().then(done, no), ms));
    return Promise.race([ask(), after(400, ask), after(1500, async () => null)]);
  },
  async read(room) {
    try {
      const text = await this.text(room);
      if (!text) return null;
      this.shown = room + text;
      return JSON.parse(text);
    } catch (error) {
      report(error);
      return null;
    }
  },
  /* says whether anything is new */
  keep(room, list) {
    const text = JSON.stringify(list);
    if (this.shown === room + text) return false;
    this.shown = room + text;
    clearTimeout(this.timer);
    this.timer = setTimeout(async () => {
      try {
        const box = await this.box();
        if (box) await box.put(this.at(room), new Response(text));
      } catch (error) {
        report(error);
      }
    }, 3000);
    return true;
  },
  /* the games with everyone else: they stand in the menu at once too */
  others: {},
  async loadOthers() {
    await Promise.all(
      Saved.json('gn-rooms', [])
        .filter(room => room.k !== this.room)
        .map(async ({ k }) => (this.others[k] = await this.text(k))),
    );
  },
  other(room) {
    return JSON.parse(this.others[room] || '[]');
  },
  async keepOther(room, list) {
    const text = JSON.stringify(list);
    if (this.others[room] === text) return;
    this.others[room] = text;
    const box = await this.box();
    if (box) await box.put(this.at(room), new Response(text));
  },
  /* until the newest games are here; once the server answers they get 4 seconds */
  wait(server) {
    window.gamesOnTheWay = true;
    const look = setInterval(() => {
      if (window.gamesOnTheWay && !server()) return;
      clearInterval(look);
      setTimeout(() => this.arrived(), 4000);
    }, 1000);
  },
  arrived() {
    if (!window.gamesOnTheWay) return;
    window.gamesOnTheWay = false;
    if (window.releaseTap) window.releaseTap();
  },
};
if (LastGames.room) {
  LastGames.load(LastGames.room);
  LastGames.othersRead = LastGames.loadOthers().catch(report);
}
