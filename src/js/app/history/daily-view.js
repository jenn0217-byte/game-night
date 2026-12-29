/* The pages for achievements, daily challenges and Game Night */
function achView() {
  const a = countAchievements();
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
    h += `<div class="gnw-a${q.ok ? ' ok' : ''}${hide ? ' sec' : ''}"><i>${hide ? '❔' : q.ic}</i><b>${hide ? 'Secret' : q.t}</b><small>${hide ? 'Keep playing to find it' : q.d}</small>${q.ok ? `<em>${COIN_SVG}${q.coins}</em>` : hide || q.max <= 1 ? `<em class="lk">${COIN_SVG}${q.coins}</em>` : `<span class="gnw-pb"><span style="width:${pct}%"></span></span><em class="lk">${q.cur}/${q.max}</em>`}</div>`;
  }
  return h + '</div>' + trophyView();
}
/* toast once per phone when a new one is earned (first run after the update only remembers, no flood of toasts) */
function achToast() {
  try {
    if ((typeof practice !== 'undefined' && practice) || !me) return;
    const a = countAchievements();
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
          sayAchievement(`${q.ic} Achievement: ${q.t}! +${q.coins} coins`, 'ach');
        },
        2600 + i * 2600,
      ),
    );
  } catch (error) {
    report(error);
  }
}
let achievementCheckTimer = 0;
new MutationObserver(() => {
  clearTimeout(achievementCheckTimer);
  achievementCheckTimer = setTimeout(achToast, 1200);
}).observe(document.body, { childList: true });
/* views: today's challenges, Game Nights, trophy shelf */
const escapeText = v =>
  String(v).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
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
    h += `<div class="gnw-d${q.ok ? ' ok' : ''}"><i>${dayPic(q)}</i><span><b>${escapeText(q.txt)}</b>${q.ok ? '<small>Done!</small>' : `<span class="gnw-pb"><span style="width:${pct}%"></span></span><small>${q.cur} of ${q.need}</small>`}</span><em class="${q.ok ? '' : 'lk'}">${COIN_SVG}${q.coins}</em></div>`;
  }
  return h + '</div>';
}
function nightView() {
  const ns = nights();
  const w = calc();
  const op = ((w && w.gn) || []).find(s => !nightOver(s) && !s.done);
  const now = ((w && w.gn) || []).find(s => !nightOver(s) && s.done);
  const won = ns.filter(s => s.won).length;
  let h = `<h2 class="hs gnw-ah">Game Nights <small>${ns.length} played · ${won} won</small></h2><div class="gnw-gn">`;
  if (now)
    h += `<p><b>🎉 Game Night is on!</b> ${now.n} games so far tonight, ${now.w} wins for you. Keep going, it ends after 2 hours with no game.</p>`;
  else if (op)
    h += `<p><b>Tonight: ${op.n} of ${NIGHT_GAMES} games</b> <span class="gnw-pb"><span style="width:${Math.round((op.n / NIGHT_GAMES) * 100)}%"></span></span>Play ${NIGHT_GAMES - op.n} more${op.ty.size < 2 ? ' (at least 2 different games)' : ''} for a Game Night and ${COIN_SVG}${COIN.night}.</p>`;
  else
    h += `<p>Play ${NIGHT_GAMES} games with the same person in one evening (at least 2 different games) to finish a Game Night and earn ${COIN_SVG}${COIN.night}. Whoever wins more takes the Game Night Cup.</p>`;
  return h + '</div>';
}
function trophyView() {
  const tr = trophies();
  if (!tr) return '';
  let h = `<h2 class="hs gnw-ah">Trophy shelf <small>${tr.n} trophies</small></h2><div class="gnw-tro">`;
  h += `<div class="gnw-tr arc">${tr.arc.map(a => `<span class="gnw-t${a.n ? ' ok' : ''}" title="${escapeText(a.d)}"><i>${a.ic}</i><b>${escapeText(a.t)}${a.n > 1 ? ` ×${a.n}` : ''}</b><small>${a.n ? 'Earned' : escapeText(a.d)}</small></span>`).join('')}</div>`;
  if (!tr.games.length) h += `<p class="gnw-sub2">Win a game to put your first trophy on the shelf.</p>`;
  for (const game of tr.games)
    h += `<div class="gnw-tg"><b>${escapeText(game.title)}</b><span>${tr.TRO.map((t, i) => `<i class="${game.got[i] ? 'ok' : ''}" title="${t[2]}: ${t[3]}" aria-label="${t[2]} ${game.got[i] ? 'earned' : 'not yet: ' + t[3]}">${t[1]}</i>`).join('')}</span><small>${game.w} ${game.w === 1 ? 'win' : 'wins'}</small></div>`;
  return h + `</div><p class="gnw-sub2">🥉 1 win · 🥈 10 wins · 🥇 25 wins · 💎 Pro skill</p>`;
}
/* cups won since the last look on this phone, as lines to say; one per game and cup, however the game was played.
   Only today's: the games may arrive in parts, and an old cup is no news */
function newCupLines() {
  const shelf = trophies(),
    key = 'gn-cups-' + me,
    seen = Saved.json(key, null),
    fresh = [];
  if (!shelf) return [];
  const mine = new Set(seen || []);
  for (const { type, got } of shelf.games) {
    const game = PlayerStats.gameOf(type),
      row = PlayerStats.byGame()[game];
    got.forEach((has, i) => {
      if (!has || mine.has(`${game}:${i}`)) return;
      mine.add(`${game}:${i}`);
      const won = (row.cups.find(cup => cup.tier === i) || row.items.at(-1)).t;
      if (Date.now() - won < 864e5)
        fresh.push(`${shelf.TRO[i][1]} ${shelf.TRO[i][2]} cup in ${row.title}! See it in your Trophy Room`);
    });
  }
  if (!seen || mine.size > seen.length) Saved.set(key, JSON.stringify([...mine]));
  return seen ? fresh : [];
}
/* toasts once per phone for a finished challenge, a Game Night or a cup (first run after the update only remembers) */
function showEventToast() {
  if ((typeof practice !== 'undefined' && practice) || !me) return;
  const t = today(),
    ns = nights();
  const now = [
    ...t.list.filter(q => q.ok).map(q => 'd' + q.id),
    ...ns.map(s => 'n' + s.done),
    ...ns.filter(s => s.won).map(s => 'w' + s.done),
  ];
  const k = 'gn-ev2-' + me;
  const seen = Saved.json(k, now);
  Saved.set(k, JSON.stringify(now.slice(-60)));
  const say = [],
    cups = newCupLines();
  t.list.forEach(q => {
    if (q.ok && !seen.includes('d' + q.id)) say.push(`🎯 Daily challenge done: ${q.txt}! +${q.coins} coins`);
  });
  ns.forEach(s => {
    if (!seen.includes('n' + s.done)) say.push(`🎉 Game Night finished! +${COIN.night} coins`);
    if (s.won && !seen.includes('w' + s.done)) say.push('🏆 You won the Game Night Cup!');
  });
  [...cups, ...say].forEach((m, i) =>
    setTimeout(
      () => {
        sayAchievement(m, i < cups.length ? 'tro' : '');
      },
      1300 + i * 2600,
    ),
  );
}
let eventTimer = 0;
new MutationObserver(() => {
  clearTimeout(eventTimer);
  eventTimer = setTimeout(showEventToast, 1300);
}).observe(document.body, { childList: true });
const api = {
  fam,
  COIN,
  COIN_RATES,
  dayPic,
  COINSVG: COIN_SVG,
  countAchievements,
  achView,
  dayView,
  dayCount: () => {
    const t = today().list;
    return { got: t.filter(q => q.ok).length, of: t.length };
  },
  nightView,
  trophyView,
  trophies,
  nights,
  today,
  dayCh,

  coins() {
    const w = calc(),
      a = countAchievements();
    return (w ? w.total : 0) + (a ? a.coins : 0);
  },
  forEv(earned) {
    const w = calc();
    return w && earned ? w.per[earned.room + '/' + earned.id] || null : null;
  },
  chip(cls) {
    return `<span class="gnw-chip ${cls || ''}">${COIN_SVG}<b>${api.coins().toLocaleString('en-US')}</b><small>coins</small></span>`;
  },
};
window.Wallet = api;
/* count the coin pill up on the result card */
new MutationObserver(() => {
  document.querySelectorAll('.gss-pill.gnw:not([data-run])').forEach(element => {
    element.dataset.run = 1;
    const box = element.querySelector('b.tot');
    if (!box) return;
    const to = +box.dataset.to,
      frame = +box.dataset.fr;
    let reduce = LESS_MOTION;
    if (reduce || to === frame) {
      box.textContent = to.toLocaleString('en-US');
      return;
    }
    const startTime = performance.now() + 500,
      D = 900;
    const st = t => {
      const progress = Math.max(0, Math.min(1, (t - startTime) / D)),
        k = 1 - Math.pow(1 - progress, 3);
      box.textContent = Math.round(frame + (to - frame) * k).toLocaleString('en-US');
      if (progress < 1) requestAnimationFrame(st);
      else element.classList.add('pop');
    };
    requestAnimationFrame(st);
  });
}).observe(document.body, { childList: true, subtree: true });
