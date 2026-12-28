/* The pages for achievements, daily challenges and Game Night */
function achView() {
  const a = achCalc();
  if (!a || !a.list) return '';
  const got = a.list.filter(q => q.ok).length;
  if (window.TrophyRoom) return dayView() + nightView();
  let h =
    dayView() +
    nightView() +
    `<h2 class="hs gnw-ah">Achievements <small>${got} of ${a.list.length}</small></h2><div class="gnw-ag">`;
  for (const q of a.list) {
    const hide = q.secret && !q.ok;
    const pct = q.max ? Math.round((q.cur / q.max) * 100) : 0;
    h += `<div class="gnw-a${q.ok ? ' ok' : ''}${hide ? ' sec' : ''}"><i>${hide ? '❔' : q.ic}</i><b>${hide ? 'Secret' : q.t}</b><small>${hide ? 'Keep playing to find it' : q.d}</small>${q.ok ? `<em>${COINSVG}${q.coins}</em>` : hide || q.max <= 1 ? `<em class="lk">${COINSVG}${q.coins}</em>` : `<span class="gnw-pb"><span style="width:${pct}%"></span></span><em class="lk">${q.cur}/${q.max}</em>`}</div>`;
  }
  return h + '</div>' + trophyView();
}
/* toast once per phone when a new one is earned (first run after the update only remembers, no flood of toasts) */
function achToast() {
  try {
    if ((typeof practice !== 'undefined' && practice) || !me) return;
    const a = achCalc();
    if (!a || !a.list) return;
    const now = a.list.filter(q => q.ok).map(q => q.id),
      k = 'gn-ach2-' + me;
    let seen = Saved.json(k, null);
    Saved.set(k, JSON.stringify(now));
    if (seen === null) return;
    const fresh = a.list.filter(q => q.ok && !seen.includes(q.id));
    fresh.forEach((q, i) =>
      setTimeout(
        () => {
          sayAchievement(`${q.ic} Achievement: ${q.t}! +${q.coins} coins`);
        },
        2600 + i * 2600,
      ),
    );
  } catch (e) {
    report(e);
  }
}
let atT = 0;
new MutationObserver(() => {
  clearTimeout(atT);
  atT = setTimeout(achToast, 1200);
}).observe(document.body, { childList: true });
/* views: today's challenges, Game Nights, trophy shelf */
const esc3 = v => String(v).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
/* a challenge about one game shows that game's own picture */
const dayPic = q =>
  !q.ok && q.type && ICON[q.type]
    ? ICON[q.type]
    : window.TrophyRoom
      ? TrophyRoom.em(q.ok ? '✅' : q.ic)
      : q.ok
        ? '✅'
        : q.ic;
function dayView() {
  const t = today();
  const got = t.list.filter(q => q.ok).length;
  let h = `<h2 class="hs gnw-ah">Today’s challenges <small>${got} of 3 done</small></h2><p class="gnw-sub2">New ones every day at midnight. Everyone gets the same three.</p><div class="gnw-dl">`;
  for (const q of t.list) {
    const pct = Math.round((q.cur / q.need) * 100);
    h += `<div class="gnw-d${q.ok ? ' ok' : ''}"><i>${dayPic(q)}</i><span><b>${esc3(q.txt)}</b>${q.ok ? '<small>Done!</small>' : `<span class="gnw-pb"><span style="width:${pct}%"></span></span><small>${q.cur} of ${q.need}</small>`}</span><em class="${q.ok ? '' : 'lk'}">${COINSVG}${q.coins}</em></div>`;
  }
  return h + '</div>';
}
function dayHome() {
  if (typeof practice !== 'undefined' && practice) return '';
  const t = today();
  const got = t.list.filter(q => q.ok).length;
  const nx = t.list.find(q => !q.ok);
  return `<button class="gnwk gnday" data-act="tab" data-t="stats"><i class="gnday-i" aria-hidden="true">${dayPic(nx || { ok: true })}</i><span><b>Today’s challenges</b> · ${got === 3 ? 'all done!' : nx ? esc3(nx.txt) : ''}</span><em class="${got === 3 ? 'all' : ''}">${got} of 3</em></button>`;
}
function nightView() {
  const ns = nights();
  const w = calc();
  const op = ((w && w.gn) || []).find(s => !gnClosed(s) && !s.done);
  const now = ((w && w.gn) || []).find(s => !gnClosed(s) && s.done);
  const won = ns.filter(s => s.won).length;
  let h = `<h2 class="hs gnw-ah">Game Nights <small>${ns.length} played · ${won} won</small></h2><div class="gnw-gn">`;
  if (now)
    h += `<p><b>🎉 Game Night is on!</b> ${now.n} games so far tonight, ${now.w} wins for you. Keep going, it ends after 2 hours with no game.</p>`;
  else if (op)
    h += `<p><b>Tonight: ${op.n} of ${GN_N} games</b> <span class="gnw-pb"><span style="width:${Math.round((op.n / GN_N) * 100)}%"></span></span>Play ${GN_N - op.n} more${op.ty.size < 2 ? ' (at least 2 different games)' : ''} for a Game Night and ${COINSVG}${COIN.night}.</p>`;
  else
    h += `<p>Play ${GN_N} games with the same person in one evening (at least 2 different games) to finish a Game Night and earn ${COINSVG}${COIN.night}. Whoever wins more takes the Game Night Cup.</p>`;
  return h + '</div>';
}
function trophyView() {
  const tr = trophies();
  if (!tr) return '';
  let h = `<h2 class="hs gnw-ah">Trophy shelf <small>${tr.n} trophies</small></h2><div class="gnw-tro">`;
  h += `<div class="gnw-tr arc">${tr.arc.map(a => `<span class="gnw-t${a.n ? ' ok' : ''}" title="${esc3(a.d)}"><i>${a.ic}</i><b>${esc3(a.t)}${a.n > 1 ? ` ×${a.n}` : ''}</b><small>${a.n ? 'Earned' : esc3(a.d)}</small></span>`).join('')}</div>`;
  if (!tr.games.length) h += `<p class="gnw-sub2">Win a game to put your first trophy on the shelf.</p>`;
  for (const g of tr.games)
    h += `<div class="gnw-tg"><b>${esc3(g.title)}</b><span>${tr.TRO.map((t, i) => `<i class="${g.got[i] ? 'ok' : ''}" title="${t[2]}: ${t[3]}" aria-label="${t[2]} ${g.got[i] ? 'earned' : 'not yet: ' + t[3]}">${t[1]}</i>`).join('')}</span><small>${g.w} ${g.w === 1 ? 'win' : 'wins'}</small></div>`;
  return h + `</div><p class="gnw-sub2">🥉 1 win · 🥈 10 wins · 🥇 25 wins · 💎 Pro skill</p>`;
}
/* toasts once per phone for a finished challenge or Game Night (first run after the update only remembers) */
function evToast() {
  if ((typeof practice !== 'undefined' && practice) || !me) return;
  const t = today(),
    ns = nights();
  const now = [
    ...t.list.filter(q => q.ok).map(q => 'd' + q.id),
    ...ns.map(s => 'n' + s.done),
    ...ns.filter(s => s.won).map(s => 'w' + s.done),
  ];
  const k = 'gn-ev2-' + me;
  let seen = Saved.json(k, null);
  Saved.set(k, JSON.stringify(now.slice(-60)));
  if (seen === null) return;
  const say = [];
  t.list.forEach(q => {
    if (q.ok && !seen.includes('d' + q.id)) say.push(`🎯 Daily challenge done: ${q.txt}! +${q.coins} coins`);
  });
  ns.forEach(s => {
    if (!seen.includes('n' + s.done)) say.push(`🎉 Game Night finished! +${COIN.night} coins`);
    if (s.won && !seen.includes('w' + s.done)) say.push('🏆 You won the Game Night Cup!');
  });
  say.forEach((m, i) =>
    setTimeout(
      () => {
        sayAchievement(m);
      },
      1300 + i * 2600,
    ),
  );
}
let evT = 0;
new MutationObserver(() => {
  clearTimeout(evT);
  evT = setTimeout(evToast, 1300);
}).observe(document.body, { childList: true });
const api = {
  COIN,
  dayPic,
  COINSVG,
  achCalc,
  achView,
  dayView,
  dayHome,
  nightView,
  trophyView,
  trophies,
  nights,
  today,
  dayCh,

  coins() {
    const w = calc(),
      a = achCalc();
    return (w ? w.total : 0) + (a ? a.coins : 0);
  },
  forEv(e) {
    const w = calc();
    return w && e ? w.per[e.room + '/' + e.id] || null : null;
  },
  chip(cls) {
    return `<span class="gnw-chip ${cls || ''}">${COINSVG}<b>${api.coins().toLocaleString('en-US')}</b><small>coins</small></span>`;
  },
};
window.Wallet = api;
/* count the coin pill up on the result card */
new MutationObserver(() => {
  document.querySelectorAll('.gss-pill.gnw:not([data-run])').forEach(p => {
    p.dataset.run = 1;
    const b = p.querySelector('b.tot');
    if (!b) return;
    const to = +b.dataset.to,
      fr = +b.dataset.fr;
    let reduce = GN_RM;
    if (reduce || to === fr) {
      b.textContent = to.toLocaleString('en-US');
      return;
    }
    const t0 = performance.now() + 500,
      D = 900;
    const st = t => {
      const u = Math.max(0, Math.min(1, (t - t0) / D)),
        k = 1 - Math.pow(1 - u, 3);
      b.textContent = Math.round(fr + (to - fr) * k).toLocaleString('en-US');
      if (u < 1) requestAnimationFrame(st);
      else p.classList.add('pop');
    };
    requestAnimationFrame(st);
  });
}).observe(document.body, { childList: true, subtree: true });
