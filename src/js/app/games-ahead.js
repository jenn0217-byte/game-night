/*
 * The 3D games you and the other player have going are fetched while the app stands still: their code, the ring or the
 * field, the characters. sw.js keeps the files, so the game opens without waiting for the internet, also the first time
 * after an update.
 */
const GamesAhead = {
  // a 3D game's files: what its page names, and what the game asks for once it runs
  CHARACTERS: [
    'c3d/games/gn3d.js',
    'c3d/games/gnbeard.js',
    'c3d/games/gnmoves.js',
    'c3d/games/gnwear.js',
    'c3d/vendor/three.module.min.js',
    'c3d/vendor/cannon-es.js',
    'c3d/vendor/clue3d/GLTFLoader.js',
    'c3d/vendor/clue3d/BufferGeometryUtils.js',
    'c3d/vendor/clue3d/meshopt_decoder.module.js',
    'c3d/vendor/char3d/SkeletonUtils.js',
    'c3d/char/body12.json?v=1',
    'c3d/char/body12.glb?v=1',
    'c3d/char/body12_head.glb?v=1',
    'c3d/wear/ref.json',
  ],
  LETTERS: [
    'tv3d/fonts/fredoka-latin.woff2',
    'tv3d/fonts/FredokaSB.woff2',
    'tv3d/fonts/LilitaOne.woff2',
    'tv3d/art/lavi-wave.webp?v=3',
  ],
  OF_GAME: {
    tvbox: ['tv3d/art/scn/arena.webp?v=1'],
    tvarch: ['tv3d/gncrowd.js?v=1'],
    tvcorn: ['tv3d/gncrowd.js?v=1'],
  },
  fetched: new Set(),
  /* a few at a time, after everything else the app wants */
  async fetchAll(files) {
    const left = files.filter(file => !this.fetched.has(file));
    for (const file of left) this.fetched.add(file);
    const next = async () => {
      for (let file = left.shift(); file; file = left.shift())
        await fetch(file, { priority: 'low', signal: AbortSignal.timeout?.(20000) })
          .then(answer => answer.blob())
          .catch(() => this.fetched.delete(file));
    };
    await Promise.all([next(), next(), next(), next()]);
  },
  async page() {
    const html = await (await fetch('tv3d/page.html', { cache: 'no-cache', priority: 'low' })).text();
    return [...html.matchAll(/<(?:script src|link rel="stylesheet" href)="([^"]+)"/g)].map(
      ([, file]) => 'tv3d/' + file,
    );
  },
  /* which files a game runs on is written in tv3d/map.js */
  async game(name) {
    const map = await (await fetch('tv3d/map.js', { priority: 'low' })).text(),
      [, list = `'${name}'`] = new RegExp(`\\b${name}:\\s*\\[([^\\]]*)\\]`).exec(map) || [];
    return [
      ...[...list.matchAll(/['"]([\w-]+)['"]/g)].map(([, file]) => `tv3d/${file}.js`),
      `tv3d/srv/${name}.js`,
      `gl/${name}.svg`,
      'tv3d/srv/bots.js',
      'tv3d/host.js',
      ...(this.OF_GAME[name] || []),
    ];
  },
  /* the hair of you two */
  async hair() {
    const code = await (await fetch('c3d/games/gn3d.js', { priority: 'low' })).text(),
      [list] = /hair\.json\?v=\d+/.exec(code),
      { styles } = await (await fetch('c3d/char/hair/' + list, { priority: 'low' })).json(),
      looks = JSON.stringify([window.chars?.p1, window.chars?.p2]);
    return styles
      .filter(({ name }) => looks.includes(`"${name}"`))
      .map(({ file, v }) => `c3d/char/hair/${file}?v=${v}`);
  },
  /* the 3D games with the other player that can be played now, the newest first */
  waiting() {
    const types = (games || [])
      .filter(game => game.status === 'active' && !game.bot && OnePhoneGames.isScoreGame(game))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .map(game => OnePhoneGames.K[game.type]);
    return [...new Set(types)].slice(0, 3);
  },
  async look() {
    if (document.hidden || navigator.connection?.saveData || document.querySelector('#tv3d,#g3d,#tn3d,#gisl')) return;
    const names = this.waiting();
    if (!names.length || this.busy || names.every(name => this.fetched.has(name))) return;
    this.busy = true;
    try {
      await this.fetchAll([...(await this.page()), ...this.LETTERS]);
      for (const name of names) {
        await this.fetchAll(await this.game(name));
        this.fetched.add(name);
      }
      await this.fetchAll(this.CHARACTERS);
      await this.fetchAll(await this.hair());
    } catch {
      // offline: the next look tries again
    }
    this.busy = false;
  },
};
window.GamesAhead = GamesAhead;
// without sw.js nothing would be kept
if (navigator.serviceWorker) setInterval(() => navigator.serviceWorker.controller && GamesAhead.look(), 4000);
