{
  around(renderModal, (next, ...args) => {
    const s2 = VB.pend && ui.modal === 'new-' + VB.pend.k ? other(me || 'p1') : null;
    if (!s2) return next(...args);
    const n0 = names;
    names = { ...names, [s2]: 'the computer' };
    try {
      const r = next(...args);
      const w = document.createTreeWalker($('#modal'), 4);
      for (let t; (t = w.nextNode());)
        if (/[.!?]\s+the computer/.test(t.data)) t.data = t.data.replace(/([.!?]\s+)the computer/g, '$1The computer');
      return r;
    } finally {
      if (names[s2] === 'the computer' && n0[s2] !== 'the computer') names = { ...names, [s2]: n0[s2] };
    }
  });
}
document.addEventListener(
  'click',
  async e => {
    const t = e.target.closest && e.target.closest('[data-act]');
    if (!t || t.disabled) return;
    const a = t.dataset.act;
    if (a === 'new' && VB.can(t.dataset.k) && me && !ui.roomF) {
      e.stopPropagation();
      e.preventDefault();
      ui.rematchFrom = null;
      ui.pendingNew = t.dataset.k;
      openModal('vb-with-' + t.dataset.k);
      return;
    }
    if (a === 'vb-go') {
      e.stopPropagation();
      await VB.start(t.dataset.k, t.dataset.l || 'med');
      return;
    }
    if (a === 'vb-human') {
      e.stopPropagation();
      const k = t.dataset.k;
      closeModal();
      if (NOSHEET.has(k) && G[k]) {
        await G[k].start();
        return;
      }
      openModal('new-' + k);
      return;
    }
    if (a === 'vb-open') {
      e.stopPropagation();
      VB.enter();
      const id = t.dataset.id;
      setTimeout(() => {
        if (games.some(x => x.id === id)) go(id);
      }, 30);
      return;
    }
    if (a === 'close' && VB.pend) {
      VB.pend = null;
    }
    if (a === 'vb-x') {
      e.stopPropagation();
      VB.ls('gn-vb-strip-x', String(Date.now()));
      render();
      return;
    }
    const g = VB.cur();
    if (!g) return;
    if (a === 'switch') {
      e.stopPropagation();
      e.preventDefault();
      toast('You’re playing the computer');
      return;
    }
    if (a === 'home' || a === 'set-back') {
      if (VB.ls('gn-vb-auto') === '1') {
        e.stopPropagation();
        e.preventDefault();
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
  try {
    d = JSON.parse(VB.ls('gn2-practice') || 'null');
  } catch (e) {
    report(e);
  }
  const gs = d && d.games ? Object.entries(d.games).map(([id, x]) => ({ id, ...x })) : [];
  return gs
    .filter(x => x.bot && x.status !== 'done' && !x.archived && G[x.type])
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
};
VB.home = function () {
  if (practice || route.screen !== 'home' || !me) return;
  const v = document.getElementById('view');
  if (!v) return;
  const old = v.querySelector('.vbstrip');
  const L = VB.list().slice(0, 4);
  if (!L.length) {
    if (old) old.remove();
    return;
  }
  const h = `<b class="vbst">Your games with the computer</b><div class="vbsl">${L.map(x => `<button class="vbsg" data-act="vb-open" data-id="${x.id}"><span>${titleOf(x.type)}</span><small>${esc(VB.lvName(x.bot.lvl) || 'Bot')}</small></button>`).join('')}</div>`;
  if (old && old.__h === h) return;
  const el = old || document.createElement('section');
  el.className = 'vbstrip';
  el.innerHTML = h;
  el.__h = h;
  if (!old) {
    const at = v.querySelector('.gnfirst,.hsay,section');
    if (at && at.parentElement) at.parentElement.insertBefore(el, at.nextSibling);
    else v.appendChild(el);
  }
};
