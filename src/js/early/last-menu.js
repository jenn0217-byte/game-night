/*
 * The menu as this phone showed it last. It stands there at once when the app opens again, while the app itself is
 * still starting, and goes as soon as the real one is drawn beneath it. Taps on it wait (tools/build/loader.js).
 */
const LAST_MENU_STYLE = `<style>
  body > :not(#last-menu, [role='status']) { visibility: hidden }
  #last-menu { position: fixed; inset: 0; z-index: 9998; overflow: hidden }
  #last-menu * { animation: none !important; transition: none !important }
</style>`;
const LastMenu = {
  address: 'last-menu',
  /* A menu of another player, room, screen size or colour setting is not shown. One of the version before is: an
     update opens the app again, and that should not take longer. After renaming the menu's classes raise this number. */
  belongsTo: () =>
    [
      'look 1',
      Saved.get('gn2-me'),
      (/[#&]p=([\w-]+)/.exec(location.hash) || [])[1] || Saved.get('gn-person'),
      window.FAMILY_ROOM || LastGames.room,
      innerWidth,
      Saved.get('gn-dark'),
      matchMedia('(prefers-color-scheme: dark)').matches,
    ].join(),
  load() {
    if (Saved.get('gn-left-at-menu') !== '1' || !Saved.get('gn2-me') || /[#&]j=/.test(location.hash)) return;
    this.kept = (async () => {
      const box = await LastGames.box(),
        found = box && (await box.match(this.address));
      return found && found.json();
    })().catch(report);
  },
  /* Called when all styles are here. The app itself is one long piece of work, so the page waits with it until this
     menu can be seen: a script from an address holds up the page, but lets the phone draw. */
  show() {
    if (!this.kept) return;
    this.kept.then(menu => this.put(menu));
    const until = performance.now() + 400;
    let step;
    this.next = () => {
      URL.revokeObjectURL(step);
      if (this.seen || performance.now() > until) return;
      // a new address each time: one that is already here would not let the phone draw
      step = URL.createObjectURL(new Blob(['LastMenu.next()'], { type: 'text/javascript' }));
      document.write(`<script src="${step}"><\/script>`);
    };
    this.next();
  },
  put(menu) {
    const splash = document.getElementById('splash');
    if (!menu || menu.of !== this.belongsTo() || !splash || this.over) {
      this.seen = true;
      return;
    }
    const root = document.documentElement;
    root.classList.add(...menu.classes);
    for (const [name, value] of menu.colours)
      if (!root.style.getPropertyValue(name)) root.style.setProperty(name, value);
    this.standing = document.createElement('div');
    this.standing.id = 'last-menu';
    this.standing.innerHTML = LAST_MENU_STYLE + menu.html;
    // behind the real page: whoever looks for a part of the menu finds the real one first
    document.querySelector('body > .wrap').after(this.standing);
    splash.remove();
    requestAnimationFrame(() => setTimeout(() => (this.seen = true)));
    setTimeout(() => this.gone(), 8000);
  },
  gone() {
    this.over = true;
    if (!this.standing) return;
    this.standing.remove();
    this.standing = null;
    window.releaseTap?.();
  },
  /* faces drawn by this page have an address (blob:) that is gone with the page: the picture itself is kept instead */
  async withPictures(html) {
    for (const address of new Set(html.match(/blob:[^"')\s&]+/g))) {
      const picture = await (await fetch(address)).blob(),
        whole = await new Promise((done, failed) => {
          const reader = new FileReader();
          reader.onload = () => done(reader.result);
          reader.onerror = failed;
          reader.readAsDataURL(picture);
        });
      html = html.replaceAll(address, whole);
    }
    return html;
  },
  /* `atMenu`: the player is looking at the menu's first page, and nothing lies on it */
  async keep(atMenu) {
    Saved.set('gn-left-at-menu', atMenu ? '1' : '');
    if (!atMenu || this.standing) return;
    const root = document.documentElement,
      menu = {
        of: this.belongsTo(),
        classes: [...root.classList],
        colours: [...root.style].map(name => [name, root.style.getPropertyValue(name)]),
        html: [...document.querySelectorAll('body > .wrap, #gntab')].map(part => part.outerHTML).join(''),
      };
    const now = JSON.stringify(menu);
    if (now === this.saved) return;
    menu.html = await this.withPictures(menu.html);
    this.saved = now;
    const text = JSON.stringify(menu);
    const box = await LastGames.box();
    if (box) await box.put(this.address, new Response(text));
  },
};
LastMenu.load();
