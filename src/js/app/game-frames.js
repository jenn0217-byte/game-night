/*
 * The 3D games run in a frame over the app: Mini Golf, Tennis and the games shared with the big screen. Their page is
 * put into the frame as text (never navigated to, so sw.js can't mistake it for the app's own page).
 */

/* a game's own page, once the players' characters are here too: the game copies them when it starts */
async function gamePage(address) {
  const [page] = await Promise.all([
    fetch(address, { cache: 'no-cache' }).then(game => {
      if (!game.ok) throw new Error(game.status);
      return game.text();
    }),
    KnownPlayers.ready(),
  ]);
  return page;
}

/* the loading page goes when the game says its first page is there (tv3d/first-picture.js), or soon after it has loaded */
function hideLoadingPage(overlay, frame) {
  const hide = () => overlay.querySelector('.g3dload')?.remove();
  frame.addEventListener('load', () => setTimeout(hide, 900));
  addEventListener('message', function heard(e) {
    if (!overlay.isConnected) removeEventListener('message', heard);
    if (e.source !== frame.contentWindow || !e.data?.gameShown) return;
    removeEventListener('message', heard);
    hide();
  });
}

/* a loading page with the game's name over the whole app */
function gameOverlay(id, title, line) {
  const overlay = document.createElement('div');
  overlay.id = id;
  overlay.innerHTML = `<div class="g3dload"><b>${esc(title)}</b><span>${line}</span></div>`;
  document.body.appendChild(overlay);
  return overlay;
}

/* "Text size: Larger" for a game with a page of its own: its words grow, the big picture on top stays as it is */
const largerWords = () =>
  Saved.get('gn-bigtext') === '1'
    ? '<style>body{-webkit-text-size-adjust:114%;text-size-adjust:114%}#tvwrap{-webkit-text-size-adjust:100%;text-size-adjust:100%}</style>'
    : '';

/* `folder` holds the game's page.html; the page finds what it was asked for in window[settingsName] */
async function fillGameOverlay(overlay, { folder, title, settingsName, settings }) {
  const page = await gamePage(folder + 'page.html');
  if (!overlay.isConnected) return;
  const asked = new URLSearchParams();
  for (const [name, value] of Object.entries(settings())) if (value) asked.set(name, value);
  const start = `<head>${largerWords()}<base href="${new URL(folder, location.href).href}"><script>window.${settingsName}=${JSON.stringify(asked.toString())}<\/script>`,
    frame = document.createElement('iframe');
  frame.title = title;
  frame.setAttribute('allow', 'autoplay; fullscreen');
  frame.srcdoc = page.replace('<head>', () => start);
  overlay.appendChild(frame);
  hideLoadingPage(overlay, frame);
}

/*
 * A game whose sheet is open ("this phone or the TV", a level) loads behind it already. It starts when it is picked,
 * and is thrown away when the sheet goes for another reason. One at a time.
 */
const EarlyGame = {
  now: null,
  /* `game.page(id, { wait })` gives its overlay; `game.sheetIsOpen()` says whether the player can still pick it */
  prepare(key, game) {
    if (this.now?.key === key || document.querySelector('#tv3d,#g3d,#tn3d,#gisl')) return;
    this.drop();
    const watch = setInterval(() => game.sheetIsOpen() || this.drop(), 1000);
    const overlay = game.page('early-game', { wait: true });
    this.now = { key, watch, overlay };
    overlay.filled.catch(() => this.now?.overlay === overlay && this.drop());
  },
  drop() {
    clearInterval(this.now?.watch);
    this.now?.overlay.remove();
    this.now = null;
  },
  /* the game is picked: true when it stood ready and has the screen now */
  take(key, id, settings) {
    const { key: ready, overlay, watch } = this.now || {},
      frame = ready === key && overlay.querySelector('iframe');
    if (!frame) {
      this.drop();
      return false;
    }
    clearInterval(watch);
    this.now = null;
    overlay.id = id;
    MenuRests.whileOpening(frame);
    const begin = () => frame.contentWindow.postMessage({ beginGame: true, ...settings }, '*');
    begin();
    frame.addEventListener('load', begin); // it wasn't listening yet
    return true;
  },
};
