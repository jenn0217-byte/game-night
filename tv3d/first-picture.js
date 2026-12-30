/* A game's first moments on one phone: the app's loading page goes away as soon as there is something to see, and a
 * countdown before a game doesn't last longer than the game needs to get ready. */
'use strict';
let pageIsSeen;
window.FirstPicture = {
  /* kept once the player sees the game's first page: long work, such as the characters, waits for it */
  seen: new Promise(done => (pageIsSeen = done)),

  /* a game that loads behind the app's sheet has everything ready, but starts when it is picked */
  whenPicked(asked, begin) {
    if (asked.get('wait') !== '1') return begin({});
    addEventListener('message', function picked(e) {
      if (!e.data?.beginGame) return;
      removeEventListener('message', picked);
      begin(e.data);
    });
  },

  /* the game's first page is on the screen: the app can take its "Getting the game ready" page away */
  async shown() {
    if (window.parent === window) return pageIsSeen();
    const words = document.fonts ? document.fonts.ready : null,
      late = new Promise(done => setTimeout(done, 400));
    await Promise.race([words, late]);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        parent.postMessage({ gameShown: true }, '*');
        pageIsSeen();
      }),
    );
  },

  /*
   * Calls `go` once the phone has nothing heavy left to do (five pictures in a row without a wait), but not before
   * `least` and not after `most` ms. Returns a function that calls it off.
   */
  whenReady(least, most, go) {
    const began = performance.now();
    let last = began,
      smooth = 0,
      over = false;
    const finish = () => {
      if (over) return;
      over = true;
      clearTimeout(limit);
      go();
    };
    const limit = setTimeout(finish, most);
    const look = () => {
      if (over) return;
      const now = performance.now();
      smooth = now - last < 40 ? smooth + 1 : 0;
      last = now;
      if (smooth >= 5 && now - began >= least) finish();
      else requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
    return () => {
      over = true;
      clearTimeout(limit);
    };
  },
};
