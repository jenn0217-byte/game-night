/* Shows the frames, titles and effects a player wears */
function deco() {
  if (isPractice()) return;
  const f = worn('frame'),
    t = worn('title');
  document.querySelectorAll('.gnme,.gss-av').forEach(element => {
    const v = f ? f.look : '';
    if ((element.dataset.gnfr || '') !== v) {
      if (v) element.dataset.gnfr = v;
      else delete element.dataset.gnfr;
    }
  });
  document.querySelectorAll('.gss-mt>b:first-child,p.gnlvl').forEach(el => {
    const old = el.parentNode.querySelector(':scope>.gnw-ttl.mine');
    const want = t ? t.name : '';
    if (old && old.textContent === want) return;
    old?.remove();
    if (want) {
      const element = document.createElement('i');
      element.className = 'gnw-ttl mine';
      element.textContent = want;
      el.after(element);
    }
  });
  const count = freshIds().length;
  document
    .querySelectorAll('.gnw-chip[data-gnshop],.gnshoprow')
    .forEach(element => element.classList.toggle('dot', count > 0));
  const element = document.querySelector('.chrescap.win:not([data-gncel])');
  if (element) {
    element.dataset.gncel = 1;
    const c = worn('cel');
    if (c) setTimeout(() => rain(c.id), 900);
  }
}
/* a new page is done at once, before it is measured and painted; smaller changes with the next picture */
const lookWatch = new MutationObserver(changes => {
  if (changes.some(change => change.target.id === 'view')) {
    deco();
    lookWatch.takeRecords();
    return;
  }
  if (drawTimer) return;
  drawTimer = requestAnimationFrame(() => {
    drawTimer = 0;
    deco();
  });
});
lookWatch.observe(document.body, { childList: true, subtree: true });
/* the coin count you see is coins left to spend; tap it to open the shop */
W.earned = () => W.coins() + W.gift();
W.gift = () => load().gift || 0;
W.left = left;
W.S = {
  IT,
  BY,
  load,
  save,
  has,
  req: requirementOf,
  left,
  slotOf,
  isCh,
  hasChar,
  myLook,
  featured,
  freshIds,
  prev,
  gi3Pick,
  GI3PAL,
  GI3FIN,
  GI3FX: ITEM_EFFECTS,
  WPAL: WEAR_COLORS,
  wpOpt: wearPictureOptions,
  meId,
  GAMEN,
  pcol: () => PLAYER_COLORS[meId()],
};
/* result-card pill counts in game coins; shift it so it matches the coins-left number everywhere else */
W.off = () => {
  const a = W.countAchievements(),
    saved = load();
  return (a ? a.coins : 0) + (saved.gift || 0) - spent(saved);
};
W.items = IT;
W.shopOpen = open;
W.rain = rain;
W.chip = cls =>
  `<span class="gnw-chip ${cls || ''}" data-gnshop="1" role="button" tabindex="0" aria-label="${left()} coins, open the shop">${W.COINSVG}<b>${window.withCommas(left())}</b><small>coins</small></span>`;
document.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches && event.target.matches('[data-gnshop]')) {
    event.preventDefault();
    open();
  }
});
