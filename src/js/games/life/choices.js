/* one sheet for every choice */
function lifeOfferSheet(g, flip) {
  const o = g.offer,
    pl = g.pl[me],
    opp = other(me),
    ov = g.pl[opp];
  const money = (lab, v, cls) =>
    `<span class="lpval ${cls || ''}"><small>${lab}</small><em>${lifeMoney(v)}</em></span>`;
  const wrap = (h, cards, n, extra) =>
    `<div class="gp-sheet lpsheet"><h3>${h}</h3>${lifeRecap(g)}<div class="lpkards${n}">${cards}</div>${extra || ''}</div>`;
  if (o.k === 'career') {
    if (Array.isArray(o.o[0])) {
      const deg = pl.path === 'college';
      return wrap(
        deg ? 'Graduation! Pick a career' : 'Pick a career',
        o.o
          .map((c, i) =>
            lifeCard(
              'career',
              i,
              LIFE_ICON[c[0]] || '💼',
              c[0],
              `${money('Salary', c[1])}${deg ? '<span class="lpln deg">Degree required</span>' : '<span class="lpln">No degree needed</span>'}`,
              flip,
            ),
          )
          .join(''),
        2,
      );
    }
    return wrap(
      LIFE_WHY[o.why] || 'Pick a career',
      o.o
        .map((j, i) =>
          lifeCard(
            'career',
            i,
            LIFE_ICON[j] || '💼',
            j,
            `${LIFE_DEGJOBS.includes(j) ? '<span class="lptag deg">Degree</span>' : '<span class="lptag">No degree</span>'}<span class="lpln">Paid when anyone lands on <b>${esc(lifePaidOn(j))}</b></span>`,
            flip,
          ),
        )
        .join(''),
      3,
    );
  }
  if (o.k === 'salary')
    return wrap(
      `Pick your salary`,
      o.o
        .map((s, i) =>
          lifeCard(
            'salary',
            i,
            '💵'.repeat(1 + o.o.filter(x => x < s).length),
            '',
            `${money('Salary', s)}<span class="lpln">Taxes ${lifeMoney(lifeTax({ career: ['', s] }))}</span>`,
            flip,
          ),
        )
        .join(''),
      3,
      `<p class="lpsub">${esc(o.job)} · paid on every Pay Day</p>`,
    );
  if (o.k === 'house')
    return wrap(
      'Buy a house?',
      o.o
        .map((h, i) =>
          lifeCard(
            'house',
            i,
            LIFE_ICON[h[0]] || '🏠',
            h[0],
            `${money('Price', h[1])}<span class="lpln">Insurance ${lifeMoney(lifeHomeIns({ buy: h[1] }))} · sells for more when you retire</span>`,
            flip,
          ),
        )
        .join(''),
      2,
      '<button class="btn ghost" data-act="life-pick" data-i="-1">Keep renting</button>',
    );
  if (o.k === 'night')
    return pl.path !== 'college'
      ? wrap(
          'Trade school?',
          lifeCard(
            'job',
            0,
            '🔧',
            'Learn a new trade',
            `${money('Cost', 20, 'neg')}<span class="lpln">Pick a new career</span>`,
            flip,
          ) +
            lifeCard(
              'job',
              1,
              '💼',
              'Keep your job',
              `<span class="lpln">Stay a ${esc(pl.career ? pl.career[0] : '')}</span>`,
              flip,
            ),
          2,
        )
      : wrap(
          'Night school?',
          lifeCard(
            'college',
            0,
            '🌙',
            'Go back to school',
            `${money('Tuition', 20, 'neg')}<span class="lpln">Earn a degree and pick a new career</span>`,
            flip,
          ) +
            lifeCard(
              'job',
              1,
              '💼',
              'Keep your job',
              `<span class="lpln">Stay a ${esc(pl.career ? pl.career[0] : '')}</span>`,
              flip,
            ),
          2,
        );
  if (o.k === 'retire') {
    const less = ov.retired ? '' : ` (${esc(nameOf(opp))} is still playing)`;
    return wrap(
      'Where will you retire?',
      lifeCard(
        'estate',
        0,
        '🏰',
        'Millionaire Estates',
        `<span class="lpln">Risky. Finish with more cash than ${esc(nameOf(opp))}: take <b>4 Life tiles</b>. Less: give ${esc(nameOf(opp))} 2 of yours.</span>`,
        flip,
      ) +
        lifeCard(
          'acres',
          1,
          '🌳',
          'Countryside Acres',
          `<span class="lpln">Safe. Take <b>1 Life tile</b> now and keep all of yours.</span>`,
          flip,
        ),
      2,
      `<p class="lpsub">You have ${lifeMoney(pl.cash)}${less}</p>`,
    );
  }
  return '';
}
/*
 * a player's card: career, salary, house, and every Life tile by name (values stay hidden until both
 * retire, like the real game)
 */
function lifeTilesSheet(g, p) {
  const v = g.pl[p],
    mine = p === me,
    names = lifeTileNames(v.tiles),
    show = g.status !== 'active';
  const who = mine ? 'Your' : esc(nameOf(p)) + '’s';
  const rows = names
    .map(
      (n, k) =>
        `<li><i class="lptn-i">⭐</i><strong>${esc(n)}</strong><i class="lptn-v">${show ? lifeMoney(v.tiles[k]) : '?'}</i></li>`,
    )
    .join('');
  return `<button class="wi-dim lpdim" data-act="life-tiles-x" aria-label="Close"></button><div class="gp-sheet lptiles"><h3>${who} life so far</h3>
    <div class="lptn-sum"><p>${v.career ? `${LIFE_ICON[v.career[0]] || '💼'} ${esc(v.career[0])} · ${lifeMoney(v.career[1])} a year` : v.path === 'college' ? '🎓 In college' : 'No career yet'}</p><p>${v.house ? `${LIFE_ICON[v.house.n] || '🏠'} ${esc(v.house.n)} · bought for ${lifeMoney(v.house.buy)}` : '🏠 Renting'}</p><p>💵 ${lifeMoney(v.cash)} cash${v.loans ? ` · ${lifeMoney(v.loans)} in loans` : ''}</p></div>
    <h4>Life tiles (${names.length})</h4>${rows ? `<ul class="lptn">${rows}</ul>` : '<p class="sub">No Life tiles yet. Land on blue Life spaces, get married, have babies.</p>'}
    ${show ? '' : '<p class="sub">Each tile is worth $50,000 to $250,000. Values are revealed when you both retire.</p>'}<button class="btn" data-act="life-tiles-x">Done</button></div>`;
}
/* buy at the start of your turn: stock and insurance */
function lifeShopSheet(g) {
  const v = g.pl[me],
    ov = g.pl[other(me)],
    sel = ui.g.lpStockPick;
  const stock = v.stock
    ? `<div class="lpshop-row"><span class="lpshop-ico">📈</span><div><b>Your lucky number: ${v.stock}</b><small>Every time either of you spins ${v.stock}, you get $10,000.</small></div></div>`
    : `<div class="lpshop-row"><span class="lpshop-ico">📈</span><div><b>Stock · $50,000</b><small>Pick a lucky number. Every time either of you spins it, you get $10,000.</small></div></div><div class="lpnums">${Array.from(
        { length: 10 },
        (_, k) => k + 1,
      )
        .map(n =>
          ov.stock === n
            ? `<button disabled class="taken">${n}<i>${ini(other(me))}</i></button>`
            : `<button class="${sel === n ? 'on' : ''}" data-act="life-stockpick" data-n="${n}">${n}</button>`,
        )
        .join(
          '',
        )}</div><button class="btn lpbuy" data-act="life-stock" ${sel ? '' : 'disabled'}>${sel ? `Buy number ${sel}` : 'Pick a number'}</button>`;
  const ins = (k, ico, name, cost, covers, has) =>
    `<div class="lpshop-row"><span class="lpshop-ico">${ico}</span><div><b>${name} · ${lifeMoney(cost)}</b><small>${covers}</small></div>${has ? '<span class="lpok">Covered</span>' : `<button class="btn ghost lpbuy2" data-act="life-ins" data-k="${k}">Buy</button>`}</div>`;
  return `<button class="wi-dim lpdim" data-act="life-shop-x" aria-label="Close"></button><div class="gp-sheet lpsheet lpshop"><h3>Before you spin</h3>${stock}${ins('car', '🚗', 'Car insurance', 10, 'Covers Flat tire and Car accident', v.carIns)}${v.house ? ins('home', '🏠', 'Home insurance', lifeHomeIns(v.house), 'Covers Tornado damage and Roof leaks', v.homeIns) : ''}<button class="btn" data-act="life-shop-x">Done</button></div>`;
}
/* the end: Millionaire Estates and Countryside Acres */
function lifeFinish(pl) {
  const E = P.filter(q => pl[q].home2 === 'estates'),
    notes = {};
  if (E.length === 2) {
    if (pl.p1.cash !== pl.p2.cash) {
      const w = pl.p1.cash > pl.p2.cash ? 'p1' : 'p2';
      pl[w].tiles = [...(pl[w].tiles || []), ...shuffle(LIFE_TILES).slice(0, 4)];
      notes[w] = 'Richest at Millionaire Estates: +4 Life tiles';
    }
  } else if (E.length === 1) {
    const q = E[0],
      o = other(q);
    if (pl[q].cash > pl[o].cash) {
      pl[q].tiles = [...(pl[q].tiles || []), ...shuffle(LIFE_TILES).slice(0, 4)];
      notes[q] = 'Millionaire Estates paid off: +4 Life tiles';
    } else {
      const t = (pl[q].tiles || []).slice().sort((a, b) => b - a),
        give = t.slice(0, 2);
      pl[q].tiles = t.slice(2);
      pl[o].tiles = [...(pl[o].tiles || []), ...give];
      notes[q] = `Millionaire Estates gamble lost: gave ${give.length} Life tile${give.length === 1 ? '' : 's'}`;
      if (give.length)
        notes[o] = `Got ${give.length} Life tile${give.length === 1 ? '' : 's'} from Millionaire Estates`;
    }
  }
  return notes;
}
