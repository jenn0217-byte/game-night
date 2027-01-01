/*
 * While the Diner page is open it looks every few seconds if the partner is already in a level together,
 * and then offers to join them there.
 */
const dinerPartner = { level: null };
setInterval(async () => {
  const game = route && route.screen === 'game' && cur();
  /* what was seen before a shift says nothing about the time after it */
  if (ARS && ARS.on) dinerPartner.level = null;
  if (!game || game.type !== 'diner' || !store.db || (ARS && ARS.on) || document.hidden) return;
  const match = await Promise.race([
      docOnce(store.db, 'live/' + game.id + '_' + other(me)),
      new Promise(done => setTimeout(done, 3000, null)),
    ]),
    level =
      match && match.dn && match.host && !match.bye && !match.over && Math.abs(now() - match.at) < 6000
        ? match.lv || 0
        : null;
  if (level === dinerPartner.level || (ARS && ARS.on) || route.id !== game.id) return;
  dinerPartner.level = level;
  if (level != null) playSound('ding');
  if (!ui.modal && !document.querySelector('.dnshopo')) render();
}, 3500);
addStep(G.diner, 'view', (next, game) => {
  const html = next(game),
    level = dinerPartner.level;
  if (level == null || (ARS && ARS.on && ARS.gid === game.id)) return html;
  const place = `${esc(REST[dinerRoomOf(level)].name)} ${dinerNumberInRoom(level) + 1}`,
    join = `<button class="btn arcplay" style="width:100%;margin:0 0 12px" data-act="diner-co">Join ${esc(nameOf(other(me)))} &nbsp;·&nbsp; ${place}</button>`,
    ownStart = /<button class="btn arcplay" style="width:100%" data-act="diner-go"[\s\S]*?<\/button>/;
  /* on the page for two this button takes the place of the start button: every level there joins the partner */
  if (dinerUi.pick === 'co' && !dinerUi.res && ownStart.test(html)) return html.replace(ownStart, () => join);
  return html.replace(/<div class="arccard[^"]*">/, start => start + join);
});
