/* one sheet for every choice */
function lifeOfferSheet(game, flip) {
  const offer = game.offer,
    myPlayer = game.pl[me],
    opp = other(me),
    ov = game.pl[opp];
  const money = (lab, v, cls) =>
    `<span class="lpval ${cls || ''}"><small>${lab}</small><em>${lifeMoney(v)}</em></span>`;
  const wrap = (h, cards, n, extra) =>
    `<div class="gp-sheet lpsheet"><h3>${h}</h3>${lifeRecap(game)}<div class="lpkards${n}">${cards}</div>${extra || ''}</div>`;
  if (offer.k === 'career') {
    if (Array.isArray(offer.o[0])) {
      const deg = myPlayer.path === 'college';
      return wrap(
        deg ? 'Graduation! Pick a career' : 'Pick a career',
        offer.o
          .map((c, i) =>
            lifeCard(
              'career',
              i,
              lifeJobPicture(c[0]),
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
      LIFE_WHY[offer.why] || 'Pick a career',
      offer.o
        .map((j, i) =>
          lifeCard(
            'career',
            i,
            lifeJobPicture(j),
            j,
            `${LIFE_COLLEGE_JOBS.includes(j) ? '<span class="lptag deg">Degree</span>' : '<span class="lptag">No degree</span>'}<span class="lpln">Paid when anyone lands on <b>${esc(lifePaidOn(j))}</b></span>`,
            flip,
          ),
        )
        .join(''),
      3,
    );
  }
  if (offer.k === 'salary')
    return wrap(
      `Pick your salary`,
      offer.o
        .map((s, i) =>
          lifeCard(
            'salary',
            i,
            '💵'.repeat(1 + offer.o.filter(x => x < s).length),
            '',
            `${money('Salary', s)}<span class="lpln">Taxes ${lifeMoney(lifeTax({ career: ['', s] }))}</span>`,
            flip,
          ),
        )
        .join(''),
      3,
      `<p class="lpsub">${esc(offer.job)} · paid on every Pay Day</p>`,
    );
  if (offer.k === 'house')
    return wrap(
      'Buy a house?',
      offer.o
        .map((h, i) =>
          lifeCard(
            'house',
            i,
            lifeIsWizard() ? lifeDrawing('castle') : LIFE_ICON[h[0]] || '🏠',
            h[0],
            `${money('Price', h[1])}<span class="lpln">Insurance ${lifeMoney(lifeHomeIns({ buy: h[1] }))} · sells for more when you retire</span>`,
            flip,
          ),
        )
        .join(''),
      2,
      '<button class="btn ghost" data-act="life-pick" data-i="-1">Keep renting</button>',
    );
  if (offer.k === 'night')
    return myPlayer.path !== 'college'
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
              `<span class="lpln">Stay a ${esc(myPlayer.career ? myPlayer.career[0] : '')}</span>`,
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
              `<span class="lpln">Stay a ${esc(myPlayer.career ? myPlayer.career[0] : '')}</span>`,
              flip,
            ),
          2,
        );
  if (offer.k === 'wand')
    return wrap(
      `You are in ${LIFE_SCHOOL_HOUSES[myPlayer.order][0]}! Pick a wand`,
      offer.o
        .map(([name, n], i) =>
          lifeCard(
            'wand',
            i,
            lifeDrawing('wand'),
            name,
            `<span class="lpval"><small>Lucky number</small><em>${n}</em></span>`,
            flip,
          ),
        )
        .join(''),
      3,
      `<p class="lpsub">Each time anyone spins its number, you get ${lifeMoney(10)}</p>`,
    );
  if (offer.k === 'pet')
    return wrap(
      'Pick your pet',
      offer.o
        .map((name, i) =>
          lifeCard(
            'pet',
            i,
            lifeDrawing(LIFE_PETS[name]),
            name,
            '<span class="lpln">Rides in your basket</span>',
            flip,
          ),
        )
        .join(''),
      2,
    );
  if (offer.k === 'second')
    return wrap(
      'Time for a new start?',
      lifeCard(
        'career',
        0,
        lifeDrawing('📦'),
        'New career',
        '<span class="lpln">Pick a new job and a new salary</span>',
        flip,
      ) +
        lifeCard(
          'job',
          1,
          lifeJobPicture(myPlayer.career[0]),
          'Keep your job',
          `${money('New salary', myPlayer.career[1] + offer.raise)}<span class="lpln">Stay ${withArticle(esc(myPlayer.career[0]))}</span>`,
          flip,
        ),
      2,
    );
  if (offer.k === 'vacation')
    return wrap(
      'Buy a vacation home?',
      offer.o
        .map((home, i) =>
          lifeCard(
            'vacation',
            i,
            lifeDrawing(lifeIsWizard() ? 'castle' : '🔑'),
            home[0],
            `${money('Price', home[1])}<span class="lpln">Sells for more when you retire</span>`,
            flip,
          ),
        )
        .join(''),
      2,
      `<p class="lpsub">You have ${lifeMoney(myPlayer.cash)}</p><button class="btn ghost" data-act="life-pick" data-i="-1">No vacation home</button>`,
    );
  if (offer.k === 'dream')
    return wrap(
      esc(offer.txt) + '?',
      lifeCard(
        'house',
        0,
        lifePicture(lifeItem(game, offer.i)),
        'Go for it',
        `${money('Cost', offer.amt, 'neg')}<span class="lpln">Get a Life tile, worth $50,000 to $250,000</span>`,
        flip,
      ).replace('>HOUSE<', '>DREAM TRIP<') +
        lifeCard('acres', 1, '🛋️', 'Stay home', '<span class="lpln">Keep your money</span>', flip).replace(
          '>RETIRE<',
          '>HOME<',
        ),
      2,
      `<p class="lpsub">You have ${lifeMoney(myPlayer.cash)}</p>`,
    );
  if (offer.k === 'retire') {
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
      `<p class="lpsub">You have ${lifeMoney(myPlayer.cash)}${less}</p>`,
    );
  }
  return '';
}
/*
 * a player's card: career, salary, house, and every Life tile by name (values stay hidden until both
 * retire, like the real game)
 */
function lifeTilesSheet(game, p) {
  const player = game.pl[p],
    mine = p === me,
    names = lifeTileNames(game, p),
    show = game.status !== 'active';
  const who = mine ? 'Your' : esc(nameOf(p)) + '’s';
  const rows = names
    .map(
      ([name, picture], k) =>
        `<li><i class="lptn-i">${lifeDrawing(picture)}</i><strong>${esc(name)}</strong><i class="lptn-v">${show ? lifeMoney(player.tiles[k]) : '?'}</i></li>`,
    )
    .join('');
  return `<button class="wi-dim lpdim" data-act="life-tiles-x" aria-label="Close"></button><div class="gp-sheet lptiles"><h3>${who} life so far</h3>
    <div class="lptn-sum"><p>${player.career ? `${lifeJobPicture(player.career[0])} ${esc(player.career[0])} · ${lifeMoney(player.career[1])} a year` : player.path === 'college' ? '🎓 In college' : 'No career yet'}</p><p>${player.house ? `${LIFE_ICON[player.house.n] || '🏠'} ${esc(player.house.n)} · bought for ${lifeMoney(player.house.buy)}` : '🏠 Renting'}</p>${player.vacation ? `<p>${lifeDrawing('🔑')} ${esc(player.vacation.n)} · bought for ${lifeMoney(player.vacation.buy)}</p>` : ''}${player.grandkids ? `<p>${lifeDrawing('👶')} ${player.grandkids} ${player.grandkids === 1 ? 'grandkid' : 'grandkids'}</p>` : ''}${player.wand ? `<p>${lifeDrawing('wand')} ${LIFE_SCHOOL_HOUSES[player.order][0]} · lucky number ${player.wand}</p>` : ''}${player.pet ? `<p>${lifeDrawing(LIFE_PETS[player.pet])} ${player.pet}</p>` : ''}<p>💵 ${lifeMoney(player.cash)} cash${player.loans ? ` · ${lifeMoney(player.loans)} in loans` : ''}</p></div>
    <h4>Life tiles (${names.length})</h4>${rows ? `<ul class="lptn${show ? '' : ' two'}">${rows}</ul>` : '<p class="sub">No Life tiles yet. Land on blue Life spaces, get married, have babies.</p>'}
    ${show ? '' : '<p class="sub">Each tile is worth $50,000 to $250,000. Values are revealed when you both retire.</p>'}<button class="btn" data-act="life-tiles-x">Done</button></div>`;
}
/* buy at the start of your turn: stock and insurance */
function lifeShopSheet(game) {
  const v = game.pl[me],
    ov = game.pl[other(me)],
    sel = ui.g.lpStockPick;
  const stock = v.stock
    ? `<div class="lpshop-row"><span class="lpshop-ico">📈</span><div><b>Your lucky number: ${v.stock}</b><small>Every time either of you spins ${v.stock}, you get $10,000.</small></div></div>`
    : `<div class="lpshop-row"><span class="lpshop-ico">📈</span><div><b>Stock · $50,000</b><small>Pick a lucky number. Every time either of you spins it, you get $10,000.</small></div></div><div class="lpnums">${Array.from(
        { length: 10 },
        (_, k) => k + 1,
      )
        .map(n =>
          ov.stock === n || ov.wand === n
            ? `<button disabled class="taken">${n}<i>${initialHtml(other(me))}</i></button>`
            : `<button class="${sel === n ? 'on' : ''}" data-act="life-stockpick" data-n="${n}">${n}</button>`,
        )
        .join(
          '',
        )}</div><button class="btn lpbuy" data-act="life-stock" ${sel ? '' : 'disabled'}>${sel ? `Buy number ${sel}` : 'Pick a number'}</button>`;
  const ins = (k, ico, name, cost, covers, has) =>
    `<div class="lpshop-row"><span class="lpshop-ico">${ico}</span><div><b>${name} · ${lifeMoney(cost)}</b><small>${covers}</small></div>${has ? '<span class="lpok">Covered</span>' : `<button class="btn ghost lpbuy2" data-act="life-ins" data-k="${k}">Buy</button>`}</div>`;
  return `<button class="wi-dim lpdim" data-act="life-shop-x" aria-label="Close"></button><div class="gp-sheet lpsheet lpshop"><h3>Before you spin</h3>${stock}${ins('car', '🚗', 'Car insurance', 10, 'Covers flat tires, accidents and other car trouble', v.carIns)}${v.house ? ins('home', '🏠', 'Home insurance', lifeHomeIns(v.house), 'Covers storms, leaks and other damage', v.homeIns) : ''}<button class="btn" data-act="life-shop-x">Done</button></div>`;
}
/* the end: Millionaire Estates and Countryside Acres */
function lifeFinish(players) {
  const E = P.filter(q => players[q].home2 === 'estates'),
    notes = {};
  if (E.length === 2) {
    if (players.p1.cash !== players.p2.cash) {
      const w = players.p1.cash > players.p2.cash ? 'p1' : 'p2';
      players[w].tiles = [...(players[w].tiles || []), ...shuffle(LIFE_TILES).slice(0, 4)];
      notes[w] = 'Richest at Millionaire Estates: +4 Life tiles';
    }
  } else if (E.length === 1) {
    const q = E[0],
      opponent = other(q);
    if (players[q].cash > players[opponent].cash) {
      players[q].tiles = [...(players[q].tiles || []), ...shuffle(LIFE_TILES).slice(0, 4)];
      notes[q] = 'Millionaire Estates paid off: +4 Life tiles';
    } else {
      const t = (players[q].tiles || []).slice().sort((a, b) => b - a),
        give = t.slice(0, 2);
      players[q].tiles = t.slice(2);
      players[opponent].tiles = [...(players[opponent].tiles || []), ...give];
      notes[q] = `Millionaire Estates gamble lost: gave ${give.length} Life tile${give.length === 1 ? '' : 's'}`;
      if (give.length)
        notes[opponent] = `Got ${give.length} Life tile${give.length === 1 ? '' : 's'} from Millionaire Estates`;
    }
  }
  return notes;
}
