/* Shows the frames, titles and effects a player wears */
function deco() {
  if (isPrac()) return;
  const f = worn('frame'),
    t = worn('title');
  document.querySelectorAll('.gnme,.gss-av').forEach(el => {
    const v = f ? f.look : '';
    if ((el.dataset.gnfr || '') !== v) {
      if (v) el.dataset.gnfr = v;
      else delete el.dataset.gnfr;
    }
  });
  document.querySelectorAll('.gss-mt>b:first-child,p.gnlvl').forEach(el => {
    const old = el.parentNode.querySelector(':scope>.gnw-ttl.mine');
    const want = t ? t.name : '';
    if (old && old.textContent === want) return;
    old?.remove();
    if (want) {
      const x = document.createElement('i');
      x.className = 'gnw-ttl mine';
      x.textContent = want;
      el.after(x);
    }
  });
  const n = freshIds().length;
  document.querySelectorAll('.gnw-chip[data-gnshop],.gnshoprow').forEach(c => c.classList.toggle('dot', n > 0));
  const w = document.querySelector('.chrescap.win:not([data-gncel])');
  if (w) {
    w.dataset.gncel = 1;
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
  if (dT) return;
  dT = requestAnimationFrame(() => {
    dT = 0;
    deco();
  });
});
lookWatch.observe(document.body, { childList: true, subtree: true });
/* the coin count you see is coins left to spend; tap it to open the shop */
W.earned = W.coins;
W.left = left;
W.S = {
  IT,
  BY,
  load,
  save,
  has,
  req,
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
  GI3FX,
  WPAL,
  wpOpt,
  meId,
  GAMEN,
  pcol: () => PCOL[meId()],
};
/* result-card pill counts in game coins; shift it so it matches the coins-left number everywhere else */
W.off = () => {
  const a = W.achCalc();
  return (a ? a.coins : 0) - spent(load());
};
W.items = IT;
W.shopOpen = open;
W.rain = rain;
W.chip = cls =>
  `<span class="gnw-chip ${cls || ''}" data-gnshop="1" role="button" tabindex="0" aria-label="${left()} coins, open the shop">${W.COINSVG}<b>${left().toLocaleString('en-US')}</b><small>coins</small></span>`;
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-gnshop]')) {
    e.preventDefault();
    open();
  }
});
