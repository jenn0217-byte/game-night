/* sbx-p1 (Dec 21, Jen picked "Build all of it"): one Lavi score panel for every TV game.
   SBX.paint(host, {title, goal, players:[{av, name, col, sub, score, on, tag}]}) puts the panel at the top of a 1920x1080 stage.
   SBX.room(host, name) puts a themed room (art/rooms/<name>.svg) behind the game. window.__sbxOff turns both off. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function card(p, r) {
    return `<div class="sbxc${r ? ' r' : ''}${p.on ? ' on' : ''}${p.out ? ' out' : ''}" style="--c:${esc(p.col || '#F2559A')}"><div class="sbxa">${p.av || ''}</div><div class="sbxt"><b>${esc(p.name)}</b>${p.sub ? `<small>${esc(p.sub)}</small>` : ''}</div><div class="sbxs">${esc(p.score)}</div>${p.on && p.tag ? `<i class="sbxg">${esc(p.tag)}</i>` : ''}</div>`;
  }
  function html(o) {
    const P = o.players || [], mid = `<div class="sbxm"><b>${esc(o.title)}</b>${o.goal ? `<small>${esc(o.goal)}</small>` : ''}</div>`;
    if (P.length === 2) return `<div class="sbx two">${card(P[0])}${mid}${card(P[1], 1)}</div>`;
    return `<div class="sbx many">${mid}<div class="sbxr">${P.map(p => card(p)).join('')}</div></div>`;
  }
  window.SBX = {
    on: () => !window.__sbxOff && !/[?&]sbx=0/.test(location.search),
    paint(host, o, fit) { if (!host || !SBX.on()) return; let w = host.querySelector(':scope>.sbxw'); if (!w) { w = document.createElement('div'); w.className = 'sbxw' + (fit ? ' fit' : ''); host.appendChild(w) }
      const h = html(o); if (w.__h !== h) { w.__h = h; w.innerHTML = h } },
    room(host, name) { if (!host || !SBX.on()) return; let r = host.querySelector(':scope>.sbxroom'); if (!r) { r = document.createElement('div'); r.className = 'sbxroom'; host.insertBefore(r, host.firstChild) }
      if (r.dataset.n !== name) { r.dataset.n = name; r.style.backgroundImage = `url(art/rooms/${name}.svg?v=1)` } },
    html(o, fit) { return SBX.on() ? `<div class="sbxw${fit ? ' fit' : ''}">${html(o)}</div>` : '' },
    /* turn games: S.pub.P players, p.cur index, score(s), sub(s) */
    turn(S, o) { /* spx-p2 */ let w9 = false; try { w9 = !!(window.GNWAIT && window.GNWAIT()) } catch (_) { } const k9 = S.key + ':' + S.pub.gid; if (w9 && SBX.__h && SBX.__k === k9) return SBX.__h; const h9 = SBX.turn0(S, o); if (!w9) { SBX.__h = h9; SBX.__k = k9 } return h9 },
    turn0(S, o) { const p = S.pub, cur = o.cur !== undefined ? o.cur : p.P[p.cur], col = s => (o.col ? o.col(S, s) : S.chars && S.chars.cols && S.chars.cols[s]) || '#F2559A';
      return SBX.html({ title: o.title, goal: o.goal, players: p.P.map(s => ({ av: L.av(s), name: (S.names || {})[s] || s, col: col(s), score: o.score(s), sub: o.sub ? o.sub(s, s === cur) : '', on: s === cur, tag: o.tag })) }, 1) },
    clear(host) { if (!host) return; host.querySelectorAll(':scope>.sbxw,:scope>.sbxroom').forEach(e => e.remove()) }
  };
})();
