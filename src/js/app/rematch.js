/* Play again in the word games: the finished game links to the next one, so both players end up in the same game. */
function rematchGameOf(game) {
  const gg = games.find(x => x.id === game.id) || game,
    rematch = gg.rematch;
  return rematch && rematch.id && games.some(game => game.id === rematch.id) ? rematch : null;
}
/* "by" is whoever's game exists, not whoever tapped */
async function startRematch(game, make) {
  const r = rematchGameOf(game);
  if (r) {
    go(r.id);
    return;
  }
  const before = route.id;
  await make();
  if (route.id && route.id !== before && route.id !== game.id) {
    const ng = games.find(game => game.id === route.id);
    await upd(game, { rematch: { id: route.id, by: (ng && ng.by) || me } });
  }
}
function rematchButton(game, html) {
  const r = rematchGameOf(game);
  if (!r) return html;
  return r.by === me
    ? `<button class="btn" data-act="open" data-id="${r.id}">Open the next game →</button>`
    : `<button class="btn wgjoin" data-act="open" data-id="${r.id}">${nameHtml(r.by)} wants to play again · Join →</button>`;
}
function showRematchToast(game) {
  const r = rematchGameOf(game);
  if (r && r.by !== me && ui.g.wgRm !== r.id) {
    ui.g.wgRm = r.id;
    toast(`${nameOf(r.by)} wants to play again. Tap Join.`);
  }
}
async function linkRematch() {
  const f = ui.wgFrom;
  ui.wgFrom = null;
  if (!f || !route.id || route.id === f) return;
  const src = games.find(game => game.id === f);
  if (src && !rematchGameOf(src)) await upd(src, { rematch: { id: route.id, by: me } });
}
