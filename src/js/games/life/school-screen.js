/* Wizard school for two phones: the turns, the sheets, the cards and the House Cup. The rules are in school-rules.js */
const LIFE_SORTED_MS = 4300,
  LIFE_CONTEST_MS = 4600,
  LIFE_MOMENT_MS = 3000;
/* the table that the rules are played at: it only remembers what comes next */
function lifeSchoolTable(state) {
  const table = {
    rng: Math.random,
    names: { p1: nameOf('p1'), p2: nameOf('p2') },
    say: text => (state.msg = text),
    lock() {},
    again() {},
    next() {
      const now = state.turn,
        then = other(now);
      state.again = 0;
      if (P.every(seat => state.pl[seat].retired)) {
        const { final, top, best, parts } = LifeSchool.results(state);
        state.fin = { final, top, parts };
        state.status = 'done';
        state.winner = best.length > 1 ? 'tie' : best[0];
        return;
      }
      if (!state.pl[then].retired) state.turn = then;
      if (state.pl[state.turn].order == null) LifeSchool.begin(state, state.turn, table);
    },
    contest: offer => (state.offer = offer),
    match: () => (state.offer = { k: 'match', by: state.turn, picks: [] }),
  };
  return table;
}
async function lifeSchoolStart(long) {
  const state = {
    P: [...P],
    pl: Object.fromEntries(P.map(seat => [seat, { ...LifeSchool.newStudent(), pos: null, path: null, retired: 0 }])),
    theme: 'wizard',
    board: LifeSchool.dealSchool(Math.random, long),
    turn: me,
    phase: 'play',
    offer: null,
    spin: null,
    spinId: 0,
    msg: '',
  };
  LifeSchool.begin(state, me, lifeSchoolTable(state));
  delete state.P;
  await create(base('life', state));
}
/* what a move can change; the rest of the game stays as it is */
const LIFE_SCHOOL_KEYS =
  'pl turn offer questions hat mv mvk ev evn landed spin spinId sx paid again buy buyN choose msg fin status winner'.split(
    ' ',
  );
async function lifeSchoolAct(action, element, game) {
  if (action === 'life-shop' || action === 'life-shop-x') {
    ui.g.lpShop = action === 'life-shop';
    return render();
  }
  const state = { ...clone(game), P: [...P] },
    table = lifeSchoolTable(state),
    offer = state.offer,
    spinning = lifeMotion[game.id] && !lifeMotion[game.id].done,
    send = () => {
      const patch = Object.fromEntries(
        LIFE_SCHOOL_KEYS.filter(key => state[key] !== undefined).map(k => [k, state[k]]),
      );
      patch.lastBy = { [me]: state.msg };
      ui.g.lpShop = false;
      return upd(game, replaceFields(game, patch, ['offer', 'ev', 'landed', 'mv', 'buy', 'fin']));
    };
  if (spinning || lifeSchoolTells(game)) return;
  if (action === 'life-pick' && offer) {
    if (!offer.o || !offer.o[+element.dataset.i] || offer.o[+element.dataset.i].off) return;
    lifeGolfSound('choose');
    LifeSchool.pick(state, me, +element.dataset.i, table);
    return send();
  }
  if (action === 'life-cloak') {
    if (offer || state.pl[me].cloak || state.pl[me].gold < LifeSchool.CLOAK_PRICE) return;
    lifeGolfSound('choose');
    LifeSchool.buyCloak(state, me, table);
    return send();
  }
  if (action === 'life-cast' && offer && offer.k === 'contest') {
    hitFeel('light');
    offer.who.forEach(seat => offer.cast[seat] || LifeSchool.cast(state, seat, Math.random));
    LifeSchool.settle(state, table);
    return send();
  }
  if (action === 'life-number' && offer && offer.k === 'match') {
    const n = +element.dataset.n,
      picked = ui.g.lpPicked || (ui.g.lpPicked = []);
    if (picked.includes(n)) ui.g.lpPicked = picked.filter(x => x !== n);
    else picked.push(n);
    lifeGolfSound('choose');
    if (ui.g.lpPicked.length < 2) return render();
    lifePlayMatch(state, ui.g.lpPicked, table);
    ui.g.lpPicked = null;
    return send();
  }
  if (action !== 'life-spin' || (offer && offer.k !== 'exam')) return;
  if (ui.g.lpLock === (game.spinId || 0)) return;
  ui.g.lpLock = game.spinId || 0;
  hitFeel('light');
  window.LifeMover = { p: me, u: performance.now() + 1500 };
  const n = 1 + randomInt(10);
  if (offer) LifeSchool.takeExam(state, me, n, table);
  else LifeSchool.fly(state, me, n, table);
  state.landed = state.ev;
  return send();
}
/* a broom match: two numbers for whoever landed there, one for the other; the wheel turns until somebody has the number */
function lifePlayMatch(state, mine, table) {
  const seat = state.turn,
    rival = other(seat),
    numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
    picks = { [seat]: mine, [rival]: [numbers.find(n => !mine.includes(n))] },
    taken = [...mine, ...picks[rival]],
    spins = [];
  let n;
  do {
    n = spins.length < 2 ? 1 + randomInt(10) : taken[randomInt(3)]; // the third number always belongs to somebody
    spins.push(n);
  } while (!taken.includes(n));
  const win = picks[seat].includes(n) ? seat : rival,
    points = LifeSchool.winMatch(state.pl[win]);
  state.offer = null;
  state.evn = (state.evn || 0) + 1;
  state.ev = { k: 'match', s: win, n: state.evn, picks, spins, win, points, title: 'Broom match' };
  table.say(`${nameOf(win)} wins the match: +${points} points`);
  table.next();
}
/* small pieces of the page */
const lifeCountOf = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const lifeSchoolName = seat => (seat === me ? 'You' : nameHtml(seat));
function lifeSchoolLine(game) {
  const opponent = other(me),
    said = game.lastBy && game.lastBy[opponent],
    player = game.pl[me],
    house = lifeSchoolHouse(player);
  if (game.status === 'active' && game.turn === me && said) return said.length > 46 ? said.slice(0, 45) + '…' : said;
  return house ? `${house[0]} · ${lifeInPoints(player.points)}` : 'Waiting for the hat';
}
const lifeSchoolPill = offer =>
  !offer
    ? ''
    : {
        sort: 'The hat has a question',
        wand: 'Pick your wand',
        class: offer.q,
        pet: 'Pick a pet',
        club: 'Join a club',
        exam: 'Big exams: spin!',
        contest: 'Spin to win',
        match: 'Pick two numbers',
      }[offer.k] || '';
function lifeSchoolPlate(game, seat, label) {
  const player = lifeShown(game)[seat],
    house = lifeSchoolHouse(player),
    done = game.status === 'done' && EndMoments['c' + game.id],
    isOn =
      game.status === 'active' &&
      (window.LifeMover.u > performance.now() ? window.LifeMover.p === seat : game.turn === seat),
    chips = house
      ? [
          ...player.classes.map(id => `<i>${lifeDrawing(LIFE_SCHOOL_CLASSES[id][1])}</i>`),
          player.pets.length
            ? `<i class="pets">${player.pets.map(id => lifeDrawing(LIFE_SCHOOL_PETS[id][1])).join('')}</i>`
            : '',
          player.spells.length ? `<i class="n">${lifeDrawing('wand')}${player.spells.length}</i>` : '',
          `<i class="n">${lifeDrawing('coins')}${player.gold}</i>`,
          player.cloak ? `<i>${lifeDrawing('cloak')}</i>` : '',
        ].join('')
      : '<s>Waits for the hat</s>';
  return `<div class="lpp school ${seat}${isOn ? ' on' : ''}"${house ? ` style="--house:${house[1]}"` : ''}><span class="lpp-car">${house ? lifeCrest(player.order) : LIFE_HAT_DRAWING}</span><button class="lpp-t" data-act="life-tiles" data-p="${seat}" aria-label="${seat === me ? 'Your' : label + '’s'} school years"><b>${label}${house ? ` · ${house[0]}` : ''}</b><span class="points-line"><em>${done && game.fin ? game.fin.final[seat] : player.points}</em> points</span><small>${chips}</small></button></div>`;
}
/* the two players standing up, for the sorting and the duels: asked for early, so that they are ready when their scene comes */
const LIFE_PEOPLE_ASKED = new Set();
function lifeSchoolPeople(game) {
  if (game.status !== 'active' || LIFE_PEOPLE_ASKED.has(game.id)) return;
  LIFE_PEOPLE_ASKED.add(game.id);
  ['happy', 'cheer', 'pout'].forEach(mood => P.forEach(seat => CH.full(seat, mood)));
}
function lifeSchoolView(game) {
  lifeSchoolPeople(game);
  const hold = lifeHold(game);
  if (hold) lifeHoldPoll(game.id);
  const isActive = game.status === 'active',
    isMine = isActive && game.turn === me && !hold,
    player = game.pl[me],
    opponent = other(me),
    offer = game.offer,
    canSpin = isMine && player.path && (!offer || offer.k === 'exam'),
    camera = lifeCamOf(game),
    theirs = game.lastBy && game.lastBy[opponent];
  const world = `<div class="lpw">${P.map(
      seat =>
        `${lifePets(seat, game.pl[seat])}<div class="lpcar broom ${seat}" id="lpcar-${seat}">${lifeCarSvg(seat, game.pl[seat])}</div>`,
    ).join('')}</div>`,
    short = lifeShort(theirs),
    pill = !isActive
      ? ''
      : isMine
        ? offer
          ? lifeSchoolPill(offer)
          : game.again
            ? 'Spin again'
            : theirs && !(game.msg || '').startsWith(nameOf(me))
              ? esc(`${nameOf(opponent)}: ${short.length > 30 ? short.slice(0, 29) + '…' : short}`)
              : 'Your turn: spin'
        : offer && offer.k === 'sort'
          ? `${nameHtml(opponent)} talks to the hat`
          : offer && offer.k !== 'exam'
            ? `${nameHtml(opponent)} is thinking`
            : `${nameHtml(opponent)}’s turn`;
  const alone = isMine && game.pl[opponent].retired && player.path,
    wheel = `<button class="lpwheel${canSpin ? '' : ' idle'}" ${canSpin ? 'data-act="life-spin" aria-label="Spin"' : 'disabled aria-label="Spinner"'}>${lifeWheel(canSpin, ui.g.wAng)}</button>`,
    cloak =
      canSpin && !offer && !player.cloak && player.gold >= LifeSchool.CLOAK_PRICE
        ? `<button class="lpshopb" data-act="life-shop" aria-label="Buy a hiding cloak"><i>${lifeDrawing('cloak')}</i><b>Cloak</b></button>`
        : '';
  const dock = isActive
    ? `<div class="lpdk">${wheel}${cloak}${alone ? `<button class="gp-btn ghost lpauto${ui.g.lpAuto ? ' on' : ''}" data-act="life-auto">${ui.g.lpAuto ? 'Stop' : 'Auto spin'}</button>` : ''}</div>`
    : `<div class="lpdk fin${EndMoments[game.id] === 2 ? '' : ' lgwait'}"><button class="gp-btn" data-act="life-score">See the score</button><button class="gp-x" data-act="life-again">Play again</button></div>`;
  let sheet = '';
  if (isActive && ui.g.lpTiles && !(isMine && offer && offer.k !== 'exam'))
    sheet = lifeSchoolYearsSheet(game, ui.g.lpTiles);
  else if (!isActive && ui.g.lpTiles) sheet = lifeSchoolYearsSheet(game, ui.g.lpTiles);
  else if (!isActive && ui.g.lpScore) sheet = lifeCupSheet(game);
  else if (isMine && offer && offer.k === 'sort') sheet = lifeHatSheet(offer);
  else if (isMine && offer && offer.k !== 'exam') sheet = lifeSchoolSheet(game);
  else if (canSpin && ui.g.lpShop) sheet = lifeCloakSheet(player);
  const end =
    isActive || EndMoments[game.id] !== 2
      ? ''
      : `<div class="gp-msg ${game.winner === me ? 'win' : game.winner === 'tie' ? '' : 'lose'}">${game.winner === me ? 'You win the cup!' : game.winner === 'tie' ? 'You share the cup!' : `${nameHtml(game.winner)} wins the cup!`}</div>`;
  return `${head('The Game of Life')}<div class="gp gp-life school" style="--land:${lifeOutdoor(LIFE_MAGIC_SKY[0])}"><div class="lptop">${lifePlates(game)}</div><div class="gp-mid">${world}<div class="lffireflies" aria-hidden="true">${lifeOutdoorDrawing(LIFE_FLYING_DRAGON)}</div>${isActive ? `<div class="lp-pill${isMine ? ' go' : ''}" id="lp-pill">${pill}</div>` : ''}${end}</div>${dock}<button class="gp-c l${camera.map ? ' on' : ''}" data-act="life-map" aria-label="Whole board">${MAP_ICON}</button></div>${sheet}`;
}
/* the sheets: what the hat asks, and every other choice */
const lifeHatSheet = offer =>
  `<div class="gp-sheet lpsheet school-sheet hat-sheet"><div class="school-hall">${LIFE_HALL_DRAWING}<div class="school-pupil">${CH.full(me, 'happy')}${LIFE_HAT_DRAWING}</div></div><h3>${esc(offer.q)}</h3><div class="school-options">${offer.o
    .map(
      (x, i) =>
        `<button class="school-option" data-act="life-pick" data-i="${i}"><span><b>${esc(x.name)}</b></span></button>`,
    )
    .join('')}</div></div>`;
function lifeSchoolSheet(game) {
  const offer = game.offer,
    wrap = (title, hint, body) =>
      `<div class="gp-sheet lpsheet school-sheet"><h3>${esc(title)}</h3>${hint ? `<p class="school-hint">${esc(hint)}</p>` : ''}${body}</div>`;
  if (offer.k === 'match') {
    const picked = ui.g.lpPicked || [];
    return wrap(
      'Broom match: pick two numbers',
      `${nameOf(other(me))} gets one. The first number to come up wins ${LifeSchool.MATCH_POINTS} points.`,
      `<div class="school-numbers">${LIFE_WHEEL_COLORS.map(
        (color, k) =>
          `<button class="${picked.includes(k + 1) ? 'on' : ''}" style="--c:${color}" data-act="life-number" data-n="${k + 1}" aria-pressed="${picked.includes(k + 1)}">${k + 1}</button>`,
      ).join('')}</div>`,
    );
  }
  if (offer.k === 'contest') {
    const rival = offer.who.find(seat => seat !== me);
    return wrap(
      offer.title,
      `You against ${nameOf(rival)}. The higher number wins ${offer.kind === 'tournament' ? 30 : 15} points.`,
      `<div class="school-duel">${lifeFighter(game, me, '?')}<em>against</em>${lifeFighter(game, rival, '?')}</div><button class="btn" data-act="life-cast">Spin!</button>`,
    );
  }
  return wrap(
    offer.q,
    offer.hint,
    `<div class="school-options ${offer.k}">${offer.o
      .map(
        (x, i) =>
          `<button class="school-option" data-act="life-pick" data-i="${i}"${x.off ? ' disabled' : ''}>${x.pic ? `<i>${lifeDrawing(x.pic)}</i>` : ''}<span><b>${esc(x.name)}</b>${x.text ? `<small>${esc(x.text)}</small>` : ''}</span>${x.gold || x.amt ? `<em>${x.gold ? `${x.gold} gold` : x.amt}</em>` : ''}</button>`,
      )
      .join('')}</div>`,
  );
}
const lifeCloakSheet = player =>
  `<button class="wi-dim lpdim" data-act="life-shop-x" aria-label="Close"></button><div class="gp-sheet lpsheet school-sheet"><h3>Before you spin</h3><div class="school-options"><button class="school-option" data-act="life-cloak"><i>${lifeDrawing('cloak')}</i><span><b>Hiding cloak</b><small>Saves you from the next mischief</small></span><em>${LifeSchool.CLOAK_PRICE} gold</em></button></div><p class="school-hint">You have ${player.gold} gold.</p><button class="btn ghost" data-act="life-shop-x">Not now</button></div>`;
/* everything a player has collected; the spells stay secret until the end */
function lifeSchoolYearsSheet(game, seat) {
  const player = game.pl[seat],
    house = lifeSchoolHouse(player),
    isMine = seat === me,
    isOver = game.status !== 'active',
    row = (name, items) =>
      `<div><dt>${name}</dt><dd>${items.length ? items.join('') : '<span class="none">None yet</span>'}</dd></div>`,
    item = ([name, picture], more = '') =>
      `<span>${lifeDrawing(picture)}${esc(name)}${more ? ` <b>${more}</b>` : ''}</span>`,
    spells =
      isMine || isOver
        ? player.spells.map(id => `<span>${esc(LIFE_SPELL_CARDS[id][0])} <b>+${LIFE_SPELL_CARDS[id][1]}</b></span>`)
        : player.spells.length
          ? [`<span>${lifeCountOf(player.spells.length, 'secret card', 'secret cards')}</span>`]
          : [];
  return `<button class="wi-dim lpdim" data-act="life-tiles-x" aria-label="Close"></button><div class="gp-sheet lpsheet school-sheet years-sheet"${house ? ` style="--house:${house[1]}"` : ''}><div class="school-head">${house ? lifeCrest(player.order) : ''}<div><h3>${house ? house[0] : 'No house yet'}</h3><p>${isMine ? 'You' : nameHtml(seat)} · ${lifeInPoints(player.points)} · ${player.gold} gold${player.wand ? ` · lucky number ${player.wand}` : ''}</p></div></div>
<dl>${row(
    'Classes',
    player.classes.map(id => item(LIFE_SCHOOL_CLASSES[id], `+${LifeSchool.CLASSES[id][1]}`)),
  )}${row(
    'Pets',
    player.pets.map(id => item(LIFE_SCHOOL_PETS[id], `+${LifeSchool.PETS[id][2]}`)),
  )}${row('Spells', spells)}${row('Club', player.club == null ? [] : [`<span>${LIFE_SCHOOL_CLUBS[player.club]}</span>`])}</dl>
<p class="school-hint">${isOver ? '' : `The next feast gives ${lifeInPoints(LifeSchool.feastPoints(player))}. ${isMine ? 'Spell cards and gold count at the end: 10 gold is 1 point.' : ''}`}</p><button class="btn" data-act="life-tiles-x">Done</button></div>`;
}
/* the cards on the board */
function lifeSchoolCard(element, event, done, stay = LIFE_MOMENT_MS) {
  const mid = element.querySelector('.gp-mid');
  if (!mid || !event) {
    if (done) done();
    return 0;
  }
  const isBad = event.mood === 'lose';
  mid.querySelectorAll('.lpcall, .lpev').forEach(older => older.remove());
  const box = document.createElement('div');
  box.className = 'lpev school' + (isBad ? ' loss' : '');
  box.style.setProperty('--cc', LIFE_SCHOOL_CARD_COLORS[event.band] || '#4D6680');
  box.innerHTML = `<div class="lpev-c"><span class="lph">${esc(event.band)}</span><span class="lpart"><i>${lifeDrawing(event.pic || 'star')}</i></span><b>${esc(event.title)}</b>${event.big ? `<em>${esc(event.big)}</em>` : ''}${event.note ? `<span class="lpev-n">${esc(event.note.replace(', on your phone', '').replace(' on your phone', ''))}</span>` : ''}<small>${event.s === me ? 'You' : esc(nameOf(event.s))}</small><span class="lpev-x">Tap to close</span></div>`;
  let isClosed = false;
  const close = () => {
    if (isClosed) return;
    isClosed = true;
    box.classList.add('out');
    setTimeout(() => box.remove(), 260);
    if (done) done();
  };
  box.addEventListener('pointerup', close);
  mid.appendChild(box);
  const look = CH.get(event.s);
  lgEv(
    isBad ? 'loss' : event.band === 'GREAT FEAST' ? 'pay' : event.band === 'STOP' ? 'stop' : 'life',
    '',
    event.s,
    isBad ? 'pout' : 'cheer',
    CH.mini(event.s, isBad ? look.lose || 'pout' : look.win || 'cheer'),
  );
  setTimeout(close, stay);
  return stay;
}
/* the broom has stopped: the card of the space */
function lifeSchoolLanded(element, game, done) {
  lifeMarkTold(game, game.landed);
  return lifeSchoolCard(element, game.landed, () => {
    done();
    setTimeout(() => cur() && cur().id === game.id && render(), 340); // what follows: a choice, a duel or the next turn
  });
}
/*
 * news that come without a flight: the hat's answer, a new pet, a duel, a match. Each phone tells each of them once, and the next
 * turn waits for it
 */
const LIFE_TOLD = {};
let lifeTelling = null;
function lifeTold(game) {
  const id = game.id || 'x';
  if (LIFE_TOLD[id] === undefined) {
    const saved = Saved.get('gn-lp-told-' + id);
    LIFE_TOLD[id] = saved ? +saved : (game.evn || 0) - (game.ev && game.ev.s !== me && game.evn ? 1 : 0);
  }
  return LIFE_TOLD[id];
}
function lifeMarkTold(game, event) {
  const id = game.id || 'x';
  if (!event) return;
  LIFE_TOLD[id] = Math.max(lifeTold(game), event.n);
  Saved.set('gn-lp-told-' + id, String(LIFE_TOLD[id]));
}
const lifeSchoolTells = game => !!(game.ev && game.ev.n > lifeTold(game));
function lifeSchoolTell(game) {
  const id = game.id || 'x',
    event = game.ev,
    element = document.querySelector('#view .gp-life');
  if (!element || !lifeSchoolTells(game) || lifeTelling === id + event.n) {
    if (lifeTelling) holdSheet();
    return;
  }
  const over = () => {
    lifeMarkTold(game, event);
    lifeTelling = null;
    LIFE_BUSY = performance.now() + 120;
    const now = cur();
    if (now && now.id === game.id) render();
  };
  if (game.landed && game.landed.n === event.n) return setTimeout(over, 0); // the card was shown when the broom stopped
  lifeTelling = id + event.n;
  function holdSheet() {
    document.querySelectorAll('#view .lpsheet').forEach(sheet => sheet.classList.add('hold'));
  }
  holdSheet();
  if (event.k === 'sorted') return lifeSortedScene(game, event, over);
  if (event.k === 'contest' || event.k === 'match') return lifeContestScene(game, event, over);
  lifeSchoolCard(element, event, over);
}
/* a scene over the whole game; a tap ends it */
function lifeScene(name, html, stay, done) {
  const box = document.createElement('div');
  box.className = 'school-scene ' + name;
  box.innerHTML = html;
  document.body.appendChild(box);
  let isOver = false;
  const end = () => {
    if (isOver) return;
    isOver = true;
    clearInterval(watch);
    box.classList.add('out');
    setTimeout(() => box.remove(), 300);
    done();
  };
  const from = performance.now(),
    watch = setInterval(() => {
      const game = cur();
      if (!game || game.type !== 'life') {
        clearInterval(watch);
        box.remove();
        lifeTelling = null;
      } else if (performance.now() - from > stay) end();
    }, 120);
  box.addEventListener('pointerup', () => performance.now() - from > 900 && end());
  return box;
}
function lifeSortedScene(game, event, done) {
  const house = LIFE_SCHOOL_HOUSES[event.house];
  lifeScene(
    'sorted',
    `<div class="school-hall">${LIFE_HALL_DRAWING}</div><div class="chosen" style="--house:${house[1]}"><i></i>${lifeCrest(event.house)}<h1>${house[0]}!</h1><p>${event.s === me ? 'You have' : nameHtml(event.s) + ' has'} found a house</p></div><div class="school-figure">${CH.full(event.s, 'cheer')}</div>`,
    LIFE_SORTED_MS,
    done,
  );
  setTimeout(() => lifeGolfSound('win'), 350);
  lgBuzz([20, 40, 60]);
}
const lifeFighter = (game, seat, n, more = '', mood = 'happy') => {
  const house = lifeSchoolHouse(game.pl[seat]);
  return `<div class="one ${more}" data-seat="${seat}" style="--house:${house ? house[1] : '#6B6470'}">${house ? lifeCrest(game.pl[seat].order) : ''}<div class="school-figure">${CH.full(seat, mood)}</div><div class="n">${n}</div><b>${lifeSchoolName(seat)}</b><span class="got"></span></div>`;
};
/* a duel, the tournament or a broom match: the numbers turn, stop, and the winner gets the points */
function lifeContestScene(game, event, done) {
  const isMatch = event.k === 'match',
    seats = [me, other(me)],
    spins = isMatch ? event.spins : [0],
    stay = LIFE_CONTEST_MS + (spins.length - 1) * 1300,
    gains = isMatch ? { [event.win]: event.points } : event.gains,
    box = lifeScene(
      'contest',
      `<div class="dim"></div><h1>${esc(event.title)}</h1><div class="school-duel">${seats
        .map(seat => lifeFighter(game, seat, isMatch ? event.picks[seat].join(' · ') : '?', isMatch ? 'picks' : ''))
        .join('<em>against</em>')}</div>${isMatch ? '<div class="drawn"><b>?</b></div>' : ''}<p></p>`,
      stay,
      done,
    );
  const roll = (place, n, wait, after) => {
    const from = performance.now();
    const timer = setInterval(() => {
      if (!box.isConnected) return clearInterval(timer);
      const isStill = performance.now() - from > wait,
        shown = isStill ? n : 1 + randomInt(10);
      place.textContent = shown;
      place.style.setProperty('--c', LIFE_WHEEL_COLORS[shown - 1]);
      place.classList.add('has');
      playEffect('ratchet');
      if (!isStill) return;
      clearInterval(timer);
      place.classList.add('still');
      lifeGolfSound('hub');
      if (after) after();
    }, 90);
  };
  const tell = () => {
    seats.forEach(seat => {
      const one = box.querySelector(`[data-seat="${seat}"]`),
        gain = (gains && gains[seat]) || 0;
      one.classList.add(seat === event.win ? 'wins' : 'loses');
      one.querySelector('.school-figure').innerHTML = CH.full(seat, seat === event.win ? 'cheer' : 'pout');
      if (gain) one.querySelector('.got').textContent = (gain > 0 ? '+' : '−') + lifeInPoints(Math.abs(gain));
    });
    box.querySelector('p').textContent = event.win === me ? 'You win!' : `${nameOf(event.win)} wins!`;
    lifeGolfSound(event.win === me ? 'win' : 'loss');
    lgBuzz(event.win === me ? [20, 40, 60] : 24);
  };
  if (!isMatch) {
    seats.forEach((seat, k) =>
      roll(box.querySelector(`[data-seat="${seat}"] .n`), event.cast[seat], 1000 + k * 700, k ? tell : null),
    );
    return;
  }
  const next = k =>
    roll(box.querySelector('.drawn b'), spins[k], 1000, () =>
      k + 1 < spins.length ? setTimeout(() => box.isConnected && next(k + 1), 300) : tell(),
    );
  next(0);
}
/* the end: two tall glasses fill with the points, and the fuller one wins the House Cup */
const LIFE_CUP_STEPS = [
  ['points', 'House points', 2400, 'star'],
  ['spells', 'The secret spell cards', 1700, 'wand'],
  ['gold', '10 gold is 1 point', 1100, 'coins'],
];
function lifeCupScene(game, done) {
  if (!game.fin) return done();
  const { final, top, parts } = game.fin,
    ends = LIFE_CUP_STEPS.map((_, k) => LIFE_CUP_STEPS.slice(0, k + 1).reduce((sum, step) => sum + step[2], 0)),
    all = ends[ends.length - 1],
    isTie = game.winner === 'tie',
    box = lifeScene(
      'cup',
      `<div class="school-hall">${LIFE_HALL_DRAWING}</div><h1>The House Cup</h1><h2></h2><div class="glasses">${[
        me,
        other(me),
      ]
        .map(
          seat =>
            `<div class="glass" data-seat="${seat}" style="--house:${lifeSchoolHouse(game.pl[seat])[1]}">${lifeCrest(game.pl[seat].order)}<div class="tube"><div class="fill"><i></i></div></div><b class="sum">0</b><div class="school-figure">${CH.mini(seat)}<span>${lifeSchoolName(seat)}</span></div><ul>${LIFE_CUP_STEPS.map(([key, , , picture]) => `<li data-part="${key}">${lifeDrawing(picture)}<b>${parts[seat][key]}</b></li>`).join('')}</ul></div>`,
        )
        .join(
          '',
        )}</div><div class="won">${lifeDrawing('cup')}<h1>${isTie ? 'You share the cup!' : `${lifeSchoolHouse(game.pl[game.winner])[0]} wins!`}</h1><p>${isTie ? lifeInPoints(top) + ' each' : `${game.winner === me ? 'You bring' : nameHtml(game.winner) + ' brings'} the cup home`}</p></div>`,
      all + 4800,
      done,
    ),
    began = performance.now();
  let at = -1;
  const pour = now => {
    if (!box.isConnected) return;
    const time = now - began - 700,
      found = ends.findIndex(end => time < end),
      k = found < 0 ? ends.length : found;
    if (k !== at && time > 0) {
      at = k;
      box.querySelector('h2').textContent = LIFE_CUP_STEPS[k] ? LIFE_CUP_STEPS[k][1] : '';
      box
        .querySelectorAll('li')
        .forEach(li => li.classList.toggle('in', LIFE_CUP_STEPS.findIndex(step => step[0] === li.dataset.part) <= k));
      if (k === ends.length) {
        box.classList.add('told');
        box
          .querySelectorAll('.glass')
          .forEach(glass => glass.classList.toggle('best', final[glass.dataset.seat] === top));
        lifeGolfSound('win');
      } else lifeGolfSound('pay');
    }
    box.querySelectorAll('.glass').forEach(glass => {
      const part = parts[glass.dataset.seat];
      const sum = LIFE_CUP_STEPS.reduce((total, [key, , long], i) => {
        const full = Math.max(0, Math.min(1, (time - (i ? ends[i - 1] : 0)) / (long - 300)));
        return total + part[key] * (1 - Math.pow(1 - full, 2));
      }, 0);
      glass.querySelector('.sum').textContent = Math.round(sum);
      glass.querySelector('.fill').style.height = ((sum / Math.max(1, top)) * 92).toFixed(1) + '%';
    });
    if (time < all + 200) requestAnimationFrame(pour);
  };
  requestAnimationFrame(pour);
}
/* one line for the result card */
function lifeSchoolResult(game, seat) {
  const points = lifeFinal(game),
    line = who => `${who === me ? 'You' : nameOf(who)} ${lifeInPoints(points[who])}`;
  return game.winner === 'tie' ? `Both ${lifeInPoints(points[seat])}` : `${line(seat)} · ${line(other(seat))}`;
}
/* a game somebody gave up has no counted end: the points so far */
const lifeFinal = game => (game.fin ? game.fin.final : Object.fromEntries(P.map(seat => [seat, game.pl[seat].points])));
/* the score afterwards */
function lifeCupSheet(game) {
  const final = lifeFinal(game),
    parts = game.fin && game.fin.parts,
    seats = [me, other(me)],
    row = (name, value, isTotal) =>
      `<tr${isTotal ? ' class="tot"' : ''}><th>${name}</th>${seats.map(seat => `<td class="${seat}">${value(seat)}</td>`).join('')}</tr>`;
  return `<div class="gp-sheet lpsheet school-sheet"><h3>${game.winner === 'tie' ? 'You share the cup!' : game.winner === me ? 'You win the House Cup!' : `${nameHtml(game.winner)} wins the House Cup!`}</h3><table class="lpbreak"><thead><tr><th></th>${seats.map(seat => `<th class="${seat}">${game.pl[seat].order == null ? '' : lifeCrest(game.pl[seat].order)}${lifeSchoolName(seat)}</th>`).join('')}</tr></thead><tbody>${parts ? row('House points', seat => parts[seat].points) + row('Spell cards', seat => `+${parts[seat].spells}`) + row('Gold', seat => `+${parts[seat].gold}`) : ''}${row(parts ? 'Total' : 'House points', seat => final[seat], true)}</tbody></table><div class="row"><button class="btn" data-act="life-again">Play again</button><button class="btn ghost" data-act="life-score-x">Look at the board</button></div><button class="lpclr" data-act="archive" data-id="${game.id}">Clear from list</button></div>`;
}
