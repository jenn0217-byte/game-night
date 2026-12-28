/*
 * The arcade games' own pictures are fetched as soon as the game's page opens, while its start page is
 * still being read, so nothing is missing or drawn plain when the play begins.
 */
{
  const FIRST = {
    hopper: /^dj_/,
    knock: /^pg_stand/,
    paint: /^pb_/,
    paintrush: /^(pb|pr)_/,
    bubble: /^wk_(bu|cor|fish|cbase|ctube|star)/,
    rock: /^wk_(fret|gem)/,
    roadhop: /^wk_gstar/,
    stack: /^wk_cloud/,
    tilt: /^wk_(gstar|ring)/,
  };
  for (const [key, names] of Object.entries(FIRST)) {
    if (!G[key]) continue;
    const view = G[key].view;
    G[key].view = function (...args) {
      G[key].view = view;
      for (const name of Object.keys(GameArt)) if (names.test(name)) gamePicture(name);
      return view.apply(this, args);
    };
  }
}
