{
  around(renderModal, (next, ...args) => {
    const s2 = VB.pend && ui.modal === 'new-' + VB.pend.k ? other(me || 'p1') : null;
    if (!s2) return next(...args);
    const n0 = names;
    names = { ...names, [s2]: 'the computer' };
    try {
      const r = next(...args);
      const walker = document.createTreeWalker($('#modal'), 4);
      for (let t; (t = walker.nextNode());)
        if (/[.!?]\s+the computer/.test(t.data)) t.data = t.data.replace(/([.!?]\s+)the computer/g, '$1The computer');
      return r;
    } finally {
      if (names[s2] === 'the computer' && n0[s2] !== 'the computer') names = { ...names, [s2]: n0[s2] };
    }
  });
}
document.addEventListener(
  'click',
  async event => {
    const target = event.target.closest && event.target.closest('[data-act]');
    if (!target || target.disabled) return;
    const act = target.dataset.act;
    if (act === 'new' && VB.can(target.dataset.k) && me && !ui.roomF) {
      event.stopPropagation();
      event.preventDefault();
      ui.rematchFrom = null;
      ui.pendingNew = target.dataset.k;
      openModal('vb-with-' + target.dataset.k);
      return;
    }
    if (act === 'vb-go') {
      event.stopPropagation();
      await VB.start(target.dataset.k, target.dataset.l || 'med');
      return;
    }
    if (act === 'vb-human') {
      event.stopPropagation();
      const k = target.dataset.k;
      closeModal();
      if (NOSHEET.has(k) && G[k]) {
        await G[k].start();
        return;
      }
      openModal('new-' + k);
      return;
    }
    if (act === 'vb-open') {
      event.stopPropagation();
      VB.enter();
      const id = target.dataset.id;
      setTimeout(() => {
        if (games.some(game => game.id === id)) go(id);
      }, 30);
      return;
    }
    if (act === 'close' && VB.pend) {
      VB.pend = null;
    }
    if (act === 'vb-x') {
      event.stopPropagation();
      VB.ls('gn-vb-strip-x', String(Date.now()));
      render();
      return;
    }
    const g = VB.cur();
    if (!g) return;
    if (act === 'switch') {
      event.stopPropagation();
      event.preventDefault();
      toast('You’re playing the computer');
      return;
    }
    if (act === 'home' || act === 'set-back') {
      if (VB.ls('gn-vb-auto') === '1') {
        event.stopPropagation();
        event.preventDefault();
        VB.leave();
        return;
      }
    }
  },
  true,
);
/* the app's own back button (header ←) is data-act="home" too; also leave practice when the page reloads from a bot game */
if (VB.ls('gn-vb-auto') === '1' && practice) {
  practice = false;
  VB.ls('gn2-practice-on', '0');
  VB.ls('gn-vb-auto', null);
  const r = VB.ls('gn2-real-me');
  if (r === 'p1' || r === 'p2') {
    me = r;
    VB.ls('gn2-me', r);
  }
}

/* home: bot games still going (they live in practice storage) */
VB.list = function () {
  let d = null;
  attempt(() => (d = JSON.parse(VB.ls('gn2-practice') || 'null')));
  const gs = d && d.games ? Object.entries(d.games).map(([id, x]) => ({ id, ...x })) : [];
  return gs
    .filter(game => game.bot && game.status !== 'done' && !game.archived && G[game.type])
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
};
