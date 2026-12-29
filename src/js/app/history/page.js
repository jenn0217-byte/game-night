/* The Stats tab and the strip on the result card */
/* helpers for drawing */
const fmt = n => Number(n).toLocaleString('en-US');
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
    return withRoom(k, () => CH.mini(p || otherS(me), '')) || '';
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

/* result card strip */
function strip(game) {
  const earned = api.gameEv(game.id);
  if (!earned) return '';
  const stats = compute(),
    L0 = lvl(earned.xpBefore),
    L1 = lvl(earned.xpAfter),
    type = earned.type,
    ttl = esc(titleOfGame(type));
  let h = '';
  if (earned.n < RATE_N) {
    const left = RATE_N - earned.n;
    h = `<div class="gss-rs gss-rs-new"><b>${ttl} skill</b><span>Play ${left} more to get your score</span><i class="gss-dots">${[0, 1, 2].map(i => `<em class="${i < earned.n ? 'on' : ''}"></em>`).join('')}</i></div>`;
  } else {
    const d = earned.after - earned.before,
      pts = stats.hist[type]
        .slice(0, earned.hi + 1)
        .filter(x => x.n >= RATE_N)
        .slice(-10)
        .map(x => x.after);
    const pro = earned.after >= PRO,
      newPro = pro && earned.before < PRO;
    h = `<div class="gss-rs"><div class="gss-rs-top"><span class="gss-rs-l">${ttl} skill${pro ? ' ' + proTag : ''}</span><span class="gss-rs-n" data-from="${earned.before}" data-to="${earned.after}">${fmt(RM() ? earned.after : earned.before)}</span><i class="gss-chip ${d >= 0 ? 'up' : 'dn'}">${earned.n === RATE_N ? 'NEW' : (d >= 0 ? '+' : '−') + Math.abs(d)}</i></div>${pts.length > 1 ? spark(pts, 280, 46) : ''}<small>${newPro ? '⭐ You went Pro!' : pro ? 'Pro level' : fmt(PRO - earned.after) + ' to Pro'}</small></div>`;
  }
  const pills = [];
  if (L1.L > L0.L) pills.push(`<i class="gss-pill lv">⬆️ Level ${L1.L}!</i>`);
  else pills.push(`<i class="gss-pill">+${earned.xpAfter - earned.xpBefore} XP · Lv ${L1.L}</i>`);
  attempt(() => {
    const w = window.Wallet && Wallet.forEv(earned);
    if (w)
      pills.unshift(
        `<i class="gss-pill gnw" title="${w.parts.map(part => part[0] + ' +' + part[1]).join(', ')}">${Wallet.COINSVG} +${w.n} · <b class="tot" data-fr="${w.before + Wallet.off()}" data-to="${w.after + Wallet.off()}">${(w.before + Wallet.off()).toLocaleString('en-US')}</b></i>`,
      );
  });
  if (earned.S === 1 && earned.run >= 2) pills.push(`<i class="gss-pill hot">🔥 ${earned.run} in a row</i>`);
  attempt(() => {
    if (earned.S === 1) {
      // crown state as of this game
      let prev = null;
      for (const x of stats.ev) {
        if (x === earned) break;
        if (x.type === type && x.S !== 0.5) prev = x;
      }
      if (pills.length < 3)
        pills.push(`<i class="gss-pill cr">👑 ${prev && prev.S === 1 ? 'Crown kept' : 'Crown is yours'}</i>`);
    }
  });
  return h + `<div class="gss-pills">${pills.join('')}</div>`;
}
function countUp(box) {
  const element = box.querySelector('.gss-rs-n');
  if (!element) return;
  try {
    if (LESS_MOTION) {
      element.textContent = fmt(+element.dataset.to);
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
    element.textContent = fmt(v);
    if (k < 1) requestAnimationFrame(step);
    else {
      element.classList.add('pop');
    }
  };
  setTimeout(() => requestAnimationFrame(step), 150);
}
function addStrip(options) {
  try {
    if (!options || options.isCounted || practice) return;
    options.isCounted = 1;
    const game = games.find(game => game.id === options.dataset.gid);
    if (!game) return;
    const s = strip(game);
    if (!s) return;
    const box = document.createElement('div');
    box.className = 'gss-res';
    box.innerHTML = s;
    const element = options.querySelector('.chresbtns');
    if (element) element.parentNode.insertBefore(box, element);
    else return;
    countUp(box);
  } catch (error) {
    console.error('gss strip', error);
  }
}
new MutationObserver(ms => {
  for (const m of ms)
    for (const node of m.addedNodes) {
      if (node.nodeType === 1 && node.classList && node.classList.contains('chres')) addStrip(node);
      else if (node.nodeType === 1 && node.classList && node.classList.contains('chrespre')) {
        const element = node.querySelector('.chres');
        if (element && !element.isCounted) {
          element.isCounted = 1;
          attempt(() => {
            const game = games.find(game => game.id === element.dataset.gid);
            const s = game && strip(game);
            if (s) {
              const box = document.createElement('div');
              box.className = 'gss-res';
              box.innerHTML = s;
              const b = element.querySelector('.chresbtns');
              b?.parentNode.insertBefore(box, b);
            }
          });
        }
      }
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
  if (S.k && (G[S.k] || stats.per[S.k])) return gamePage(S.k, stats);
  let h = `<div class="gss">`;
  const pct = level.need ? Math.round((level.into / level.need) * 100) : 100;
  h += `<div class="gss-me"><span class="gss-ring" style="--p:${pct}"><span class="gss-face">${(() => {
    try {
      return CH.mini(ME(), 'happy');
    } catch (_) {
      return '';
    }
  })()}</span><b class="gss-lv">${level.L}</b></span><div class="gss-mt"><b>${nm(ME())}</b><span>Level ${level.L} · ${level.title}</span><small>${fmt(level.games)} game${level.games === 1 ? '' : 's'} · ${fmt(level.wins)} win${level.wins === 1 ? '' : 's'}${level.pro ? ` · ${level.pro} Pro` : ''}</small><i class="gss-xp"><em style="width:${pct}%"></em></i><small>${level.need ? `${level.need - level.into} XP to level ${level.L + 1}` : 'Top level!'}</small>${window.Wallet ? Wallet.chip() : ''}</div></div>`;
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
  h += `<div class="gss-week"><span class="gss-wt">🏆</span><span><b>This week</b> · ${thisWeek.rank === 1 ? (thisWeek.wins ? (thisWeek.list.filter(x => x.rank === 1).length > 1 ? 'tied for #1' : 'you’re #1!') : 'nobody has won yet') : 'you’re #' + thisWeek.rank}</span><em>${thisWeek.rank === 1 ? (thisWeek.wins ? fmt(thisWeek.wins) + ' win' + (thisWeek.wins === 1 ? '' : 's') : 'Go win one') : thisWeek.toFirst + ' win' + (thisWeek.toFirst === 1 ? '' : 's') + ' to tie #1'}</em></div>`;
  h += `<div class="gss-chips" role="tablist"><button class="gss-c${roomFilter ? '' : ' on'}" data-gss="f" data-k="" role="tab" aria-selected="${!roomFilter}">Everyone</button>${R.map(r => `<button class="gss-c${roomFilter === r.k ? ' on' : ''}" data-gss="f" data-k="${esc(r.k)}" role="tab" aria-selected="${roomFilter === r.k}"><span class="gss-cf">${face(r.k, r.o)}</span>${esc(r.name)}</button>`).join('')}</div>`;
  if (roomFilter) h += rivalCard(roomFilter, stats);
  const cr = crowns();
  let types = Object.keys(stats.per);
  if (roomFilter) types = types.filter(t => stats.per[t].opp[roomFilter]);
  types.sort((a, b) => stats.per[b].n - stats.per[a].n || String(titleOfGame(a)).localeCompare(titleOfGame(b)));
  h += `<h2 class="gss-h">${roomFilter ? 'Your games with ' + esc(R.find(r => r.k === roomFilter).name) : 'Your skill'}</h2><div class="gss-tiles">`;
  for (const t of types) {
    const m = stats.my[t],
      sk = m && m.n >= RATE_N ? Math.round(m.r) : null,
      pro = sk != null && sk >= PRO,
      P = stats.per[t],
      O = roomFilter ? P.opp[roomFilter] : null,
      mine = cr[t] && cr[t].who === 'me';
    const right = roomFilter
      ? O.w + O.l
        ? `<span class="gss-n">${O.w}–${O.l}${O.t ? `<small class="gss-tt">+${O.t} tie${O.t === 1 ? '' : 's'}</small>` : ''}</span>`
        : `<span class="gss-nn">${O.t} tie${O.t === 1 ? '' : 's'}</span>`
      : sk != null
        ? `<span class="gss-n">${fmt(sk)}</span>`
        : `<span class="gss-nn">play ${RATE_N - m.n} more<span class="gss-lg"> to get a score!</span></span>`;
    const w = roomFilter
      ? api.pct(O)
      : sk != null
        ? Math.min(100, Math.round((sk / PRO) * 100))
        : Math.round((m.n / RATE_N) * 100);
    h += `<button class="gss-t${!roomFilter && sk == null ? ' un' : ''}" data-gss="g" data-k="${t}" style="--c:${!roomFilter && sk == null ? '#5E6A84' : col(t)}"><span class="gss-ic${mine ? ' crown' : ''}">${icon(t)}</span><span class="gss-tb"><span class="gss-tr"><b>${esc(titleOfGame(t))}</b>${pro ? proTag : ''}${right}</span><i class="gss-m"><em style="width:${w}%"${pro ? ' class="gold"' : ''}></em></i></span></button>`;
  }
  h += `</div></div>`;
  return h;
}
function rivalCard(roomFilter, stats) {
  const v = rivalry(roomFilter),
    r = stats.R.find(x => x.k === roomFilter);
  const lead = v.w - v.l;
  const better = Object.entries(v.types)
    .filter(([t, x]) => x.w + x.l > 0)
    .sort((a, b) => b[1].w + b[1].l - (a[1].w + a[1].l))
    .slice(0, 3);
  return `<div class="gss-riv"><i class="gss-rt">${esc(v.title)}</i><div class="gss-rr"><div><span class="gss-rf">${(() => {
    try {
      return CH.mini(ME(), lead >= 0 ? 'happy' : '');
    } catch (_) {
      return '';
    }
  })()}</span><small>${nm(ME())}</small></div><div class="gss-rsc"><b>${v.w}</b><i>–</i><b>${v.l}</b></div><div><span class="gss-rf">${face(roomFilter, r.o)}</span><small>${esc(v.name)}</small></div></div>
     <small class="gss-rsub">All-time wins${v.t ? ` · ${v.t} tie${v.t === 1 ? '' : 's'}` : ''}${v.n ? ` · ${lead === 0 ? 'all square' : lead > 0 ? 'you’re ' + lead + ' ahead' : esc(v.name) + ' is ' + -lead + ' ahead'}` : ''}</small>
     ${v.last5.length ? `<div class="gss-l5"><span>Last ${v.last5.length} →</span>${v.last5.map(s => `<em class="${s === 1 ? 'w' : s === 0 ? 'l' : 't'}">${s === 1 ? 'W' : s === 0 ? 'L' : '='}</em>`).join('')}</div>` : ''}
     ${better.length ? `<div class="gss-bw"><div class="gss-bk"><b>Who’s better at what</b><span><i class="a"></i>You <i class="b"></i>${esc(v.name)}</span></div>${better.map(([t, x]) => `<div><span class="gss-bi">${icon(t)}</span><b>${esc(titleOfGame(t))}</b><i class="gss-bb"><em style="flex:${x.w || 0.001}"></em><em style="flex:${x.l || 0.001}"></em></i><small>${x.w}–${x.l}</small></div>`).join('')}</div>` : ''}</div>`;
}
function gamePage(t, c) {
  const m = c.my[t],
    P = c.per[t] || { n: 0, w: 0, l: 0, t: 0, best: 0, cur: 0, opp: {} },
    sk = m && m.n >= RATE_N ? Math.round(m.r) : null,
    pro = sk != null && sk >= PRO,
    crown = crowns()[t];
  const HH = (c.hist[t] || []).filter(e => e.n >= RATE_N),
    pts = HH.map(e => e.after);
  const dfmt = x => new Date(x).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  let h = `<div class="gss gss-gp" style="--c:${col(t)}"><div class="bar gss-gh"><button class="back" data-gss="back" aria-label="Back to Stats">←</button><span class="gss-ic big${crown && crown.who === 'me' ? ' crown' : ''}">${icon(t)}</span><div><b>${esc(titleOfGame(t))}</b><span>${sk != null ? `Skill ${fmt(sk)} ${pro ? proTag : '· ' + fmt(PRO - sk) + ' to Pro'}` : `Play ${RATE_N - (m ? m.n : 0)} more to get your skill`}</span></div></div>`;
  if (pts.length > 1)
    h += `<div class="gss-card"><div class="gss-glab"><span>${sk != null && sk >= PRO ? '⭐ Pro!' : '⭐ Pro is 1,000'}</span><span>Your skill</span></div>${spark(pts, 320, 110, { fill: 'rgba(47,123,255,.12)' })}<div class="gss-glab gss-gx"><span>${dfmt(HH[0].t)} · ${fmt(pts[0])}</span><span>${pts.length} games</span><span>${new Date(HH[HH.length - 1].t).toDateString() === new Date().toDateString() ? 'Today' : dfmt(HH[HH.length - 1].t)} · ${fmt(pts[pts.length - 1])}</span></div></div>`;
  h += `<div class="gss-box3"><div style="--k:#FF4D8D"><b>${api.pct(P)}%</b><span>wins</span></div><div style="--k:#E8701E"><b>${P.best}${P.best >= 3 ? ' 🔥' : ''}</b><span>best streak</span></div><div style="--k:#1E9A5C"><b>${P.n}</b><span>played</span></div></div>`;
  if (crown)
    h += `<div class="gss-crown">👑 <span>${crown.who === 'me' ? 'You hold the crown' : esc(crown.name) + ' holds the crown'}${crown.def ? ` · kept ${crown.def} time${crown.def === 1 ? '' : 's'}` : ''}</span></div>`;
  const os = Object.entries(P.opp).sort((a, b) => b[1].w + b[1].l + b[1].t - (a[1].w + a[1].l + a[1].t));
  if (os.length)
    h += `<div class="gss-card"><b class="gss-ch">Against each person</b>${os
      .map(([k, x]) => {
        const r = c.R.find(y => y.k === k) || { name: 'Friend', o: 'p2' },
          O = (c.opp[k] || {})[t];
        return `<div class="gss-op"><span class="gss-of">${face(k, r.o)}</span><div><b>${esc(r.name)}</b><small>${O && O.n >= RATE_N ? 'skill against you ' + fmt(Math.round(O.r)) : 'new at this'}</small></div><span class="gss-wl">${x.w}–${x.l}${x.t ? `<small>${x.t} tie${x.t === 1 ? '' : 's'}</small>` : ''}</span><i class="gss-pc ${api.pct(x) >= 50 ? 'g' : 'r'}">${api.pct(x)}%</i></div>`;
      })
      .join('')}</div>`;
  const t6 = /^tv-vb-/.test(t) && G[t.slice(6)] ? t.slice(6) : t;
  h += G[t6]
    ? `<button class="gss-play" data-act="new" data-k="${t6}">▶ Play ${esc(titleOfGame(t6))}</button></div>`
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
    if (button) S.k = null;
  },
  true,
);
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
