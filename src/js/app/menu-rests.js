/*
 * A 3D game was picked and is about to show its first page: the menu under it isn't drawn meanwhile, because that
 * would hold the game's page up. What was asked for in that time is drawn once, right after.
 */
const MenuRests = {
  until: 0,
  asked: false,
  /* `frame` holds the game that was picked; it tells when its first page is there (tv3d/first-picture.js) */
  whileOpening(frame) {
    this.until = performance.now() + 2500;
    this.asked = false;
    const over = () => {
      clearTimeout(late);
      removeEventListener('message', heard);
      this.until = 0;
      if (this.asked) setTimeout(render, 0);
      this.asked = false;
    };
    const heard = event => event.source === frame.contentWindow && event.data?.gameShown && over(),
      late = setTimeout(over, 2500);
    addEventListener('message', heard);
  },
  /* true when this drawing can wait; never once the game is closed again */
  holds() {
    const waits = performance.now() < this.until && !!document.querySelector('#tv3d,#g3d,#tn3d');
    if (waits) this.asked = true;
    return waits;
  },
};
