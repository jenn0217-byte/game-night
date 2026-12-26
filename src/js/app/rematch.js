/* Play again in the word games: the finished game links to the next one, so both players end up in the same game. */
function wgRematchOf(g) {
  const gg = games.find(x => x.id === g.id) || g,
    r = gg.rematch;
  return r && r.id && games.some(x => x.id === r.id) ? r : null;
}
/* "by" is whoever's game exists, not whoever tapped */
async function wgRematch(g, make) {
  const r = wgRematchOf(g);
  if (r) {
    go(r.id);
    return;
  }
  const before = route.id;
  await make();
  if (route.id && route.id !== before && route.id !== g.id) {
    const ng = games.find(x => x.id === route.id);
    await upd(g, { rematch: { id: route.id, by: (ng && ng.by) || me } });
  }
}
function wgAgain(g, html) {
  const r = wgRematchOf(g);
  if (!r) return html;
  return r.by === me
    ? `<button class="btn" data-act="open" data-id="${r.id}">Open the next game →</button>`
    : `<button class="btn wgjoin" data-act="open" data-id="${r.id}">${nm(r.by)} wants to play again · Join →</button>`;
}
function wgRmToast(g) {
  const r = wgRematchOf(g);
  if (r && r.by !== me && ui.g.wgRm !== r.id) {
    ui.g.wgRm = r.id;
    toast(`${nameOf(r.by)} wants to play again. Tap Join.`);
  }
}
async function wgLinkFrom() {
  const f = ui.wgFrom;
  ui.wgFrom = null;
  if (!f || !route.id || route.id === f) return;
  const src = games.find(x => x.id === f);
  if (src && !wgRematchOf(src)) await upd(src, { rematch: { id: route.id, by: me } });
}
