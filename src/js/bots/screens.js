{
  around(renderModal, (next, ...args) => {
    const s2 = botEngine.pend && ui.modal === 'new-' + botEngine.pend.k ? other(me || 'p1') : null;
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
    if (act === 'new' && botEngine.can(target.dataset.k) && me && !ui.roomF) {
      event.stopPropagation();
      event.preventDefault();
      ui.rematchFrom = null;
      ui.pendingNew = target.dataset.k;
      openModal('vb-with-' + target.dataset.k);
      return;
    }
    if (act === 'vb-go') {
      event.stopPropagation();
      await botEngine.start(target.dataset.k, target.dataset.l || 'med');
      return;
    }
    if (act === 'vb-human') {
      event.stopPropagation();
      const k = target.dataset.k;
      closeModal();
      if (NO_SHEET_GAMES.has(k) && G[k]) {
        await G[k].start();
        return;
      }
      openModal('new-' + k);
      return;
    }
    if (act === 'vb-open') {
      event.stopPropagation();
      botEngine.enter();
      const id = target.dataset.id;
      setTimeout(() => {
        if (games.some(game => game.id === id)) go(id);
      }, 30);
      return;
    }
    if (act === 'close' && botEngine.pend) {
      botEngine.pend = null;
    }
    if (act === 'vb-x') {
      event.stopPropagation();
      botEngine.ls('gn-vb-strip-x', String(Date.now()));
      render();
      return;
    }
    const g = botEngine.cur();
    if (!g) return;
    if (act === 'switch') {
      event.stopPropagation();
      event.preventDefault();
      toast('You’re playing the computer');
      return;
    }
    if (act === 'home' || act === 'set-back') {
      if (botEngine.ls('gn-vb-auto') === '1') {
        event.stopPropagation();
        event.preventDefault();
        botEngine.leave();
        return;
      }
    }
  },
  true,
);
/* the app's own back button (header ←) is data-act="home" too; also leave practice when the page reloads from a bot game */
if (botEngine.ls('gn-vb-auto') === '1' && practice) {
  practice = false;
  botEngine.ls('gn2-practice-on', '0');
  botEngine.ls('gn-vb-auto', null);
  const r = botEngine.ls('gn2-real-me');
  if (r === 'p1' || r === 'p2') {
    me = r;
    botEngine.ls('gn2-me', r);
  }
}

/* home: bot games still going (they live in practice storage) */
botEngine.list = function () {
  let d = null;
  attempt(() => (d = JSON.parse(botEngine.ls('gn2-practice') || 'null')));
  const gs = d && d.games ? Object.entries(d.games).map(([id, x]) => ({ id, ...x })) : [];
  return gs
    .filter(game => game.bot && game.status !== 'done' && !game.archived && G[game.type])
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
};
