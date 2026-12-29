/* The Stats tab and the strip on the result card */
/* helpers for drawing */
const formatTime = n => window.withCommas(n);
const RM = () => {
  return LESS_MOTION;
};
function spark(pts, w, h, opt) {
  opt = opt || {};
  if (!pts.length) return '';
  const mx = Math.max(...pts),
    showPro = mx >= PRO - 150;
  const lo = Math.min(...pts) - 25,
    hi = (showPro ? Math.max(mx, PRO) : mx) + 25;
  const X = i => (pts.length === 1 ? w / 2 : 10 + (i * (w - 20)) / (pts.length - 1)),
    Y = v => h - 9 - ((v - lo) / (hi - lo)) * (h - 18);
  const p = pts.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '),
    py = Y(PRO).toFixed(1);
  return `<svg class="gss-sp" viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" aria-hidden="true">${showPro ? `<line x1="0" y1="${py}" x2="${w}" y2="${py}" stroke="#F2B200" stroke-width="2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>` : ''}${opt.fill ? `<path d="M${X(0)} ${h} L${p.split(' ').join(' L')} L${X(pts.length - 1)} ${h}Z" fill="${opt.fill}"/>` : ''}<polyline points="${p}" fill="none" stroke="${opt.c || '#2F7BFF'}" stroke-width="${opt.sw || 4}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line x1="${X(pts.length - 1)}" y1="${Y(pts[pts.length - 1])}" x2="${X(pts.length - 1)}" y2="${Y(pts[pts.length - 1])}" stroke="${opt.c || '#2F7BFF'}" stroke-width="12" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line x1="${X(pts.length - 1)}" y1="${Y(pts[pts.length - 1])}" x2="${X(pts.length - 1)}" y2="${Y(pts[pts.length - 1])}" stroke="#fff" stroke-width="6" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
const face = (k, p) => {
  try {
    return withRoom(k, () => CH.mini(p || otherSeat(me), '')) || '';
  } catch (_) {
    return '';
  }
};
const icon = t =>
  ICON[t] ||
  (window.Wallet && ICON[Wallet.fam(t).replace(/^tv-/, '')]) ||
  (/^tv-/.test(t) ? '<span class="gss-tvic gic gic-tv" aria-hidden="true"></span>' : '');
window.titleOfGame = t =>
  (G[t] && G[t].title) ||
  (/^tv-vb-/.test(t) && G[t.slice(6)] ? G[t.slice(6)].title + ' vs the computer' : '') ||
  (window.tvTitles || {})[t] ||
  'Game';
const proTag = '<i class="gss-pro">PRO</i>';

/* what a game just won did for the cups: one won with it, or only a few wins to go */
function cupLine(earned) {
  const row = byGame()[gameOf(earned.type)],
    shelf = window.Wallet && Wallet.trophies();
  if (earned.S !== 1 || !shelf || row.items.at(-1) !== earned) return null;
  const has = tier => shelf.games.some(game => row.types.includes(game.type) && game.got[tier]),
    name = tier => `${shelf.TRO[tier][1]} ${shelf.TRO[tier][2]}`,
    won = row.cups.find(cup => cup.t === earned.t && has(cup.tier));
  if (won) return { won: name(won.tier) + ' cup!' };
  const next = CUP_WINS.findIndex((wins, tier) => row.w < wins && !has(tier)),
    left = CUP_WINS[next] - row.w;
  return left <= 3 ? { near: `${name(next)} in ${left} ${left === 1 ? 'win' : 'wins'}` } : null;
}
/* result card strip */
function strip(game) {
  const earned = api.gameEv(game.id);
  if (!earned) return '';
  const stats = compute(),
    type = earned.type,
    ttl = esc(titleOfGame(type));
  let h = '';
  if (earned.n < RATED_AFTER) {
    const left = RATED_AFTER - earned.n;
    h = `<div class="gss-rs gss-rs-new"><b>${ttl} skill</b><span>Play ${left} more to get your score</span><i class="gss-dots">${[0, 1, 2].map(i => `<em class="${i < earned.n ? 'on' : ''}"></em>`).join('')}</i></div>`;
  } else {
    const d = earned.after - earned.before,
      pts = stats.hist[type]
        .slice(0, earned.hi + 1)
        .filter(x => x.n >= RATED_AFTER)
        .slice(-10)
        .map(x => x.after);
    const pro = earned.after >= PRO,
      newPro = pro && earned.before < PRO;
    h = `<div class="gss-rs"><div class="gss-rs-top"><span class="gss-rs-l">${ttl} skill${pro ? ' ' + proTag : ''}</span><span class="gss-rs-n" data-from="${earned.before}" data-to="${earned.after}">${formatTime(RM() ? earned.after : earned.before)}</span><i class="gss-chip ${d >= 0 ? 'up' : 'dn'}">${earned.n === RATED_AFTER ? 'NEW' : (d >= 0 ? '+' : '−') + Math.abs(d)}</i></div>${pts.length > 1 ? spark(pts, 280, 46) : ''}<small>${newPro ? '⭐ You went Pro!' : pro ? 'Pro level' : formatTime(PRO - earned.after) + ' to Pro'}</small></div>`;
  }
  return h + pillsOf(earned);
}
/* one row of short news: coins, cup, level, wins in a row, crown */
function pillsOf(earned) {
  const stats = compute(),
    L0 = levelFromPoints(earned.xpBefore),
    L1 = levelFromPoints(earned.xpAfter),
    pills = [];
  let cup = null;
  attempt(() => (cup = cupLine(earned)));
  // one row, also on a small phone: news of a cup stands in for the XP, the row of wins and the crown
  if (cup && cup.won) pills.push(`<i class="gss-pill cr">${cup.won}</i>`);
  if (L1.L > L0.L) pills.push(`<i class="gss-pill lv">⬆️ Level ${L1.L}!</i>`);
  else if (cup && cup.near) pills.push(`<i class="gss-pill cr">${cup.near}</i>`);
  else if (!cup) pills.push(`<i class="gss-pill">+${earned.xpAfter - earned.xpBefore} XP · Lv ${L1.L}</i>`);
  attempt(() => {
    const w = window.Wallet && Wallet.forEv(earned);
    if (w)
      pills.unshift(
        `<i class="gss-pill gnw" title="${w.parts.map(part => part[0] + ' +' + part[1]).join(', ')}">${Wallet.COINSVG} +${w.n} · <b class="tot" data-fr="${w.before + Wallet.off()}" data-to="${w.after + Wallet.off()}">${window.withCommas(w.before + Wallet.off())}</b></i>`,
      );
  });
  if (earned.S === 1 && earned.run >= 2 && !cup) pills.push(`<i class="gss-pill hot">🔥 ${earned.run} in a row</i>`);
  attempt(() => {
    if (earned.S === 1) {
      // crown state as of this game
      let prev = null;
      for (const x of stats.ev) {
        if (x === earned) break;
        if (x.type === earned.type && x.S !== 0.5) prev = x;
      }
      if (pills.length < 3 && !cup)
        pills.push(`<i class="gss-pill cr">👑 ${prev && prev.S === 1 ? 'Crown kept' : 'Crown is yours'}</i>`);
    }
  });
  return `<div class="gss-pills">${pills.join('')}</div>`;
}
function countUp(box) {
  const element = box.querySelector('.gss-rs-n');
  if (!element) return;
  try {
    if (LESS_MOTION) {
      element.textContent = formatTime(+element.dataset.to);
      return;
    }
  } catch (error) {
    report(error);
  }
  const a = +element.dataset.from,
    b = +element.dataset.to;
  if (a === b) return;
  const D = 900;
  let startTime = 0;
  const step = t => {
    if (!startTime) startTime = t;
    const k = Math.min(1, (t - startTime) / D),
      v = Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)));
    element.textContent = formatTime(v);
    if (k < 1) requestAnimationFrame(step);
    else {
      element.classList.add('pop');
    }
  };
  setTimeout(() => requestAnimationFrame(step), 150);
}
function addStrip(card) {
  if (card.isCounted) return;
  card.isCounted = 1;
  attempt(() => {
    const game = games.find(game => game.id === card.dataset.gid),
      buttons = card.querySelector('.chresbtns');
    if (!game || !buttons) return;
    const againstBot = window.BotGames && BotGames.on(game);
    if (practice && !(againstBot && shared)) return;
    const html = againstBot
      ? `<div class="gss-pills"><i class="gss-pill gnw">${Wallet.COINSVG} Counting your coins</i></div>`
      : strip(game);
    if (!html) return;
    const box = document.createElement('div');
    box.className = 'gss-res';
    box.innerHTML = html;
    buttons.before(box);
    if (againstBot) payWhenSaved(box, 'vb-' + game.id);
    else if (!card.closest('.chrespre')) countUp(box);
  });
}
/* a game against the computer goes into the history a moment after its end (bot-coins.js) */
function payWhenSaved(box, id) {
  const until = Date.now() + 15000,
    look = setInterval(() => {
      const earned = api.gameEv(id);
      if (!earned && box.isConnected && Date.now() < until) return;
      clearInterval(look);
      if (earned) box.innerHTML = pillsOf(earned);
      else box.remove(); // no internet: it is paid later
    }, 200);
}
new MutationObserver(changes => {
  for (const { addedNodes } of changes)
    for (const node of addedNodes) {
      const card = node.nodeType === 1 && node.classList && (node.matches('.chres') ? node : node.querySelector('.chrespre>.chres'));
      if (card) addStrip(card);
    }
}).observe(document.body, { childList: true });

/* Stats tab */
const S = { f: null, k: null };
S.f = Visit.get('gss-f') || null;
function view() {
  const stats = compute(),
    level = api.level(),
    R = stats.R,
    roomFilter = S.f && R.some(r => r.k === S.f) ? S.f : null;
  if (S.k && byGame()[gameOf(S.k)]) return gamePage(S.k, stats);
  let h = `<div class="gss">`;
  const pct = level.need ? Math.round((level.into / level.need) * 100) : 100;
  h += `<div class="gss-me"><span class="gss-ring" style="--p:${pct}"><span class="gss-face">${(() => {
    try {
      return CH.mini(ME(), 'happy');
    } catch (_) {
      return '';
    }
  })()}</span><b class="gss-lv">${level.L}</b></span><div class="gss-mt"><b>${nameHtml(ME())}</b><span>Level ${level.L} · ${level.title}</span><small>${formatTime(level.games)} game${level.games === 1 ? '' : 's'} · ${formatTime(level.wins)} win${level.wins === 1 ? '' : 's'}${level.pro ? ` · ${level.pro} Pro` : ''}</small><i class="gss-xp"><em style="width:${pct}%"></em></i><small>${level.need ? `${level.need - level.into} XP to level ${level.L + 1}` : 'Top level!'}</small>${window.Wallet ? Wallet.chip() : ''}</div></div>`;
  if (!stats.ev.length)
    return (
      h +
      `<div class="gss-empty"><span class="gss-ef">${(() => {
        try {
          return CH.mini(ME(), 'happy');
        } catch (_) {
          return '';
        }
      })()}</span><b>No finished games yet</b><span>Finish a game to get your level, your skill for that game and a rivalry card.</span><button class="gss-play" data-act="tab" data-t="new">Pick a game</button></div></div>`
    );
  const thisWeek = week();
  h += `<div class="gss-week"><span class="gss-wt">🏆</span><span><b>This week</b> · ${thisWeek.rank === 1 ? (thisWeek.wins ? (thisWeek.list.filter(x => x.rank === 1).length > 1 ? 'tied for #1' : 'you’re #1!') : 'nobody has won yet') : 'you’re #' + thisWeek.rank}</span><em>${thisWeek.rank === 1 ? (thisWeek.wins ? formatTime(thisWeek.wins) + ' win' + (thisWeek.wins === 1 ? '' : 's') : 'Go win one') : thisWeek.toFirst + ' win' + (thisWeek.toFirst === 1 ? '' : 's') + ' to tie #1'}</em></div>`;
  h += `<div class="gss-chips" role="tablist"><button class="gss-c${roomFilter ? '' : ' on'}" data-gss="f" data-k="" role="tab" aria-selected="${!roomFilter}">Everyone</button>${R.map(r => `<button class="gss-c${roomFilter === r.k ? ' on' : ''}" data-gss="f" data-k="${esc(r.k)}" role="tab" aria-selected="${roomFilter === r.k}"><span class="gss-cf">${face(r.k, r.o)}</span>${esc(r.name)}</button>`).join('')}</div>`;
  if (roomFilter) h += rivalCard(roomFilter, stats);
  let rows = Object.values(byGame());
  if (roomFilter) rows = rows.filter(row => row.opp[roomFilter]);
  rows.sort((a, b) => b.n - a.n || a.title.localeCompare(b.title));
  const shown = S.all || rows.length <= FEW + 2 ? rows : rows.slice(0, FEW);
  h += `<h2 class="gss-h">${roomFilter ? 'Your games with ' + esc(R.find(r => r.k === roomFilter).name) : 'Your games'} <small>${rows.length === 1 ? '1 game' : rows.length + ' games'}</small></h2>${roomFilter ? '' : `<p class="gss-hint">The number is your skill, 1,000 makes you a Pro.</p>`}<div class="gss-tiles">${shown.map(row => tile(row, roomFilter)).join('')}</div>`;
  if (shown.length < rows.length)
    h += `<button class="link more" data-gss="all">Show all ${rows.length} games</button>`;
  h += `</div>`;
  return h;
}
const FEW = 6;
/* one game in the list: its skill, or with a person picked the score against them */
function tile(row, person) {
  const { skill } = row,
    pro = skill != null && skill >= PRO,
    against = person ? row.opp[person] : null,
    crown = crownOf(row),
    ties = against && against.t ? `${against.t} tie${against.t === 1 ? '' : 's'}` : '';
  const right = person
    ? against.w + against.l
      ? `<span class="gss-n">${against.w}–${against.l}${ties ? `<small class="gss-tt">+${ties}</small>` : ''}</span>`
      : `<span class="gss-nn">${ties}</span>`
    : skill != null
      ? `<span class="gss-n">${formatTime(skill)}</span>`
      : `<span class="gss-nn">play ${row.toSkill} more<span class="gss-lg"> to get a score!</span></span>`;
  const full = person
      ? api.pct(against)
      : Math.min(100, Math.round(skill != null ? (skill / PRO) * 100 : (1 - row.toSkill / RATED_AFTER) * 100)),
    fresh = !person && skill == null;
  return `<button class="gss-t${fresh ? ' un' : ''}" data-gss="g" data-k="${esc(row.key)}" style="--c:${fresh ? '#5E6A84' : col(row.key)}"><span class="gss-ic${crown && crown.who === 'me' ? ' crown' : ''}">${icon(row.key)}</span><span class="gss-tb"><span class="gss-tr"><b>${esc(row.title)}</b>${pro ? proTag : ''}${right}</span><i class="gss-m"><em style="width:${full}%"${pro ? ' class="gold"' : ''}></em></i></span></button>`;
}
function rivalCard(roomFilter, stats) {
  const v = rivalry(roomFilter),
    r = stats.R.find(x => x.k === roomFilter);
  const lead = v.w - v.l;
  const better = Object.values(byGame())
    .map(row => [row, row.opp[roomFilter]])
    .filter(([, x]) => x && x.w + x.l > 0)
    .sort(([, a], [, b]) => b.w + b.l - (a.w + a.l))
    .slice(0, 3);
  return `<div class="gss-riv"><i class="gss-rt">${esc(v.title)}</i><div class="gss-rr"><div><span class="gss-rf">${(() => {
    try {
      return CH.mini(ME(), lead >= 0 ? 'happy' : '');
    } catch (_) {
      return '';
    }
  })()}</span><small>${nameHtml(ME())}</small></div><div class="gss-rsc"><b>${v.w}</b><i>–</i><b>${v.l}</b></div><div><span class="gss-rf">${face(roomFilter, r.o)}</span><small>${esc(v.name)}</small></div></div>
     <small class="gss-rsub">All-time wins${v.t ? ` · ${v.t} tie${v.t === 1 ? '' : 's'}` : ''}${v.n ? ` · ${lead === 0 ? 'all square' : lead > 0 ? 'you’re ' + lead + ' ahead' : esc(v.name) + ' is ' + -lead + ' ahead'}` : ''}</small>
     ${v.last5.length ? `<div class="gss-l5"><span>Last ${v.last5.length} →</span>${v.last5.map(s => `<em class="${s === 1 ? 'w' : s === 0 ? 'l' : 't'}">${s === 1 ? 'W' : s === 0 ? 'L' : '='}</em>`).join('')}</div>` : ''}
     ${better.length ? `<div class="gss-bw"><div class="gss-bk"><b>Who’s better at what</b><span><i class="a"></i>You <i class="b"></i>${esc(v.name)}</span></div>${better.map(([row, x]) => `<div><span class="gss-bi">${icon(row.key)}</span><b>${esc(row.title)}</b><i class="gss-bb"><em style="flex:${x.w || 0.001}"></em><em style="flex:${x.l || 0.001}"></em></i><small>${x.w}–${x.l}</small></div>`).join('')}</div>` : ''}</div>`;
}
const dayOf = t => {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
  return days <= 0
    ? 'Today'
    : days === 1
      ? 'Yesterday'
      : new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
api.dayOf = dayOf;
/* the ways to play one game each have their own skill */
const wayOf = type =>
  /^tv-vb-/.test(type) ? 'Against the computer' : /^tv-/.test(type) ? 'On the big screen' : 'On two phones';
function waysCard(row, stats) {
  const ways = {};
  for (const type of row.types) {
    const way = (ways[wayOf(type)] ||= { n: 0, w: 0, skill: null, more: RATED_AFTER }),
      mine = stats.my[type];
    way.n += mine.n;
    way.w += stats.per[type].w;
    if (mine.n >= RATED_AFTER) way.skill = Math.max(way.skill || 0, Math.round(mine.r));
    way.more = Math.min(way.more, RATED_AFTER - mine.n);
  }
  const list = Object.entries(ways).sort((a, b) => b[1].n - a[1].n);
  if (list.length < 2) return '';
  return `<div class="gss-card"><b class="gss-ch">How you played it</b>${list
    .map(
      ([name, way]) =>
        `<div class="gss-op"><div><b>${name}</b><small>${way.n} played · ${way.w} won</small></div><span class="gss-wl">${way.skill != null ? `${formatTime(way.skill)}<small>skill</small>` : `<small>${way.more} more for a skill</small>`}</span></div>`,
    )
    .join('')}</div>`;
}
function lastGames(row, stats) {
  const paid = item => (window.Wallet && Wallet.forEv(item)) || { n: 0 },
    against = ({ g, room }) => {
      if (g.vb) return 'against the computer';
      const { name, o } = stats.R.find(r => r.k === room),
        names = (g.pl && !g.pl.includes(o) ? [] : [name]).concat(g.with || []);
      return names.length ? 'with ' + names.join(', ') : g.bots ? 'against the computer' : 'on the big screen';
    };
  return `<div class="gss-card"><b class="gss-ch">Last games</b>${row.items
    .slice(-5)
    .reverse()
    .map(item => {
      const [mark, word] = item.S === 1 ? ['w', 'Won'] : item.S === 0 ? ['l', 'Lost'] : ['t', 'Tied'],
        points = pointsOf(item.g, stats.R.find(r => r.k === item.room).seat);
      return `<div class="gss-op"><i class="gss-how ${mark}">${mark === 't' ? '=' : mark.toUpperCase()}</i><div><b>${word}${points > 0 ? ` with ${formatTime(points)}` : ''}</b><small>${dayOf(item.t)} · ${esc(against(item))}</small></div><span class="gss-got">${Wallet.COINSVG}+${formatTime(paid(item).n)}</span></div>`;
    })
    .join('')}</div>`;
}
function gamePage(key, stats) {
  const row = byGame()[gameOf(key)];
  const { skill, record } = row,
    pro = skill != null && skill >= PRO,
    crown = crownOf(row),
    rated = row.top ? stats.hist[row.top].filter(e => e.n >= RATED_AFTER) : [],
    pts = rated.map(e => e.after);
  let h = `<div class="gss gss-gp" style="--c:${col(row.key)}"><div class="bar gss-gh"><button class="back" data-gss="back" aria-label="Back to Stats">←</button><span class="gss-ic big${crown && crown.who === 'me' ? ' crown' : ''}">${icon(row.key)}</span><div><b>${esc(row.title)}</b><span>${skill != null ? `Skill ${formatTime(skill)} ${pro ? proTag : '· ' + formatTime(PRO - skill) + ' to Pro'}` : `Play ${row.toSkill} more to get your skill`}</span></div></div>`;
  h += `<div class="gss-box3"><div style="--k:#FF4D8D"><b>${api.pct(row)}%</b><span>wins</span></div><div style="--k:#E8701E"><b>${row.best}${row.best >= 3 ? ' 🔥' : ''}</b><span>best streak</span></div>${
    record
      ? `<div style="--k:#1E9A5C"><b>${formatTime(record.points)}</b><span>best score</span></div>`
      : `<div style="--k:#1E9A5C"><b>${row.n}</b><span>played</span></div>`
  }</div>`;
  if (window.TrophyRoom) h += TrophyRoom.cupsOf(row.key);
  if (pts.length > 1)
    h += `<div class="gss-card"><div class="gss-glab"><span>${pro ? '⭐ Pro!' : '⭐ Pro is 1,000'}</span><span>Your skill${row.types.length > 1 ? ' ' + wayOf(row.top).toLowerCase() : ''}</span></div>${spark(pts, 320, 110, { fill: 'rgba(47,123,255,.12)' })}<div class="gss-glab gss-gx"><span>${dayOf(rated[0].t)} · ${formatTime(pts[0])}</span><span>${pts.length} games</span><span>${dayOf(rated[rated.length - 1].t)} · ${formatTime(pts[pts.length - 1])}</span></div></div>`;
  if (crown)
    h += `<div class="gss-crown">👑 <span>${crown.who === 'me' ? 'You won last, so you hold the crown' : esc(crown.name) + ' won last and holds the crown'}${crown.def ? ` · kept ${crown.def} time${crown.def === 1 ? '' : 's'}` : ''}</span></div>`;
  const people = Object.entries(row.opp).sort((a, b) => b[1].w + b[1].l + b[1].t - (a[1].w + a[1].l + a[1].t));
  if (people.length)
    h += `<div class="gss-card"><b class="gss-ch">Against each person</b>${people
      .map(([k, x]) => {
        const r = stats.R.find(y => y.k === k) || { name: 'Friend', o: 'p2' },
          theirs = Object.entries(stats.opp[k] || {})
            .filter(([type, o]) => gameOf(type) === row.key && !/^tv-vb-/.test(type) && o.n >= RATED_AFTER)
            .map(([, o]) => Math.round(o.r));
        return `<div class="gss-op"><span class="gss-of">${face(k, r.o)}</span><div><b>${esc(r.name)}</b><small>${theirs.length ? 'skill against you ' + formatTime(Math.max(...theirs)) : 'new at this'}</small></div><span class="gss-wl">${x.w}–${x.l}${x.t ? `<small>${x.t} tie${x.t === 1 ? '' : 's'}</small>` : ''}</span><i class="gss-pc ${api.pct(x) >= 50 ? 'g' : 'r'}">${api.pct(x)}%</i></div>`;
      })
      .join('')}</div>`;
  h += lastGames(row, stats) + waysCard(row, stats);
  h += G[row.key]
    ? `<button class="gss-play" data-act="new" data-k="${row.key}">▶ Play ${esc(row.title)}</button></div>`
    : `<p class="gss-tvnote">📺 Played on the TV</p></div>`;
  return h;
}
document.addEventListener(
  'click',
  event => {
    const button = event.target.closest && event.target.closest('[data-gss]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const a = button.dataset.gss;
    playSound('tap');
    if (a === 'f') {
      S.f = button.dataset.k || null;
      Visit.set('gss-f', S.f || '');
    } else if (a === 'g') {
      S.k = button.dataset.k;
      ui.gssY = scrollY;
    } else if (a === 'all') {
      S.all = true;
    } else if (a === 'back') {
      S.k = null;
    }
    render();
    if (a === 'g') scrollTo(0, 0);
    else if (a === 'back') setTimeout(() => scrollTo(0, ui.gssY || 0), 0);
  },
  true,
);
/* leaving the Stats tab closes a game page */
document.addEventListener(
  'click',
  event => {
    const button = event.target.closest && event.target.closest('[data-act=tab]');
    if (button) S.k = S.all = null;
  },
  true,
);
/* what a finished game brought, for the end page of a one-phone game */
api.newsOf = id => {
  const earned = api.gameEv(id);
  if (!earned) return null;
  const cup = cupLine(earned) || {},
    level = levelFromPoints(earned.xpAfter).L;
  return {
    coins: Wallet.forEv(earned).n,
    more: [cup.won, level > levelFromPoints(earned.xpBefore).L && `Level ${level}!`, cup.near]
      .filter(Boolean)
      .slice(0, 2),
  };
};
/* from the Trophy Room: this game's page in Stats, among everyone */
api.openGame = key => {
  document.querySelector('.tabbar [data-t=stats]').click();
  S.k = key;
  S.f = null;
  Visit.set('gss-f', '');
  ui.gssY = 0;
  render();
  scrollTo(0, 0);
};
/* keep the picked person chip in view */
function showPickedPerson() {
  const element = document.querySelector('.gss-chips .gss-c.on');
  if (element) {
    const row = element.parentNode,
      cl = element.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
    if (element === row.firstElementChild) row.scrollLeft = 0;
    else if (cl + element.offsetWidth > row.scrollLeft + row.clientWidth - 28 || cl < row.scrollLeft)
      row.scrollLeft = Math.max(0, cl - 4);
  }
}
new MutationObserver(() => requestAnimationFrame(showPickedPerson)).observe(
  document.getElementById('view') || document.body,
  { childList: true, subtree: false },
);
return { view, strip, S };
