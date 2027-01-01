/*
 * The arcade games' own pictures are fetched as soon as the game's page opens, while its start page is
 * still being read, so nothing is missing or drawn plain when the play begins. On slow internet the play
 * waits for them a moment (arcade-engine.js).
 */
{
  const FIRST = {
    diner: /^(df_|dn_(burger|pancake|pie|pizza|salad|plate|dirty|dome|clip|jar|table|podium)$)/,
    hopper: /^dj_/,
    knock: /^pg_stand/,
    paint: /^pb_/,
    paintrush: /^(pb|pr)_/,
    bubble: /^wk_(bu|cor|fish|cbase|ctube|star)/,
    rock: /^wk_(fret|gem)/,
    roadhop: /^wk_gstar/,
    stack: /^wk_cloud/,
    tennis: /^bg_tennis$/,
    boxing: /^bg_boxing$/,
    tilt: /^wk_(gstar|ring)/,
  };
  /* the diner can open before its last dish is there: fetched ahead, but its start button never waits */
  const OPENS_AT_ONCE = new Set(['diner']);
  const picturesOf = key => Object.keys(GameArt).filter(name => FIRST[key].test(name));
  const waiting = {};
  /* false while the pictures of a game are still on their way, 5 seconds at most */
  window.picturesReady = key => {
    if (!FIRST[key] || OPENS_AT_ONCE.has(key)) return true;
    const run = (waiting[key] ||= { ready: false, since: performance.now() });
    run.ready ||= performance.now() - run.since > 5000 || picturesOf(key).every(name => gamePicture(name).complete);
    return run.ready;
  };
  for (const key of Object.keys(FIRST)) {
    if (!G[key]) continue;
    const view = G[key].view;
    G[key].view = function (...args) {
      G[key].view = view;
      for (const name of picturesOf(key)) gamePicture(name);
      return view.apply(this, args);
    };
  }
}
