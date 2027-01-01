/* pieces */
/* a message without the spin number or the pay days passed, for the one-line pill */
function lifePillFade() {
  const element = document.getElementById('lp-pill');
  if (!element) return;
  element.classList.remove('dim');
  clearTimeout(lifePillFade.t);
  lifePillFade.t = setTimeout(() => {
    if (element.isConnected) element.classList.add('dim');
  }, 3600);
}
const lifeShort = message =>
  String(message || '')
    .replace(/^\S+ spun \d+\. /, '')
    .replace(/ \(.*\)$/, '');
/* plastic minivan seen from above, facing +x: six peg holes, people pegs with a highlight */
const lifeShade = (car, t) => (whoMix ? whoMix(car, '#000000', t) : car);
const LIFE_VANS = [
  ['Pink', '#FF2D87'],
  ['Blue', '#1F6BFF'],
  ['Red', '#E5322B'],
  ['Purple', '#8E44C9'],
  ['Green', '#22A653'],
  ['Yellow', '#F7C51E'],
  ['Orange', '#F5821F'],
  ['Teal', '#16B2C6'],
  ['Black', '#34363F'],
  ['White', '#F4F4F7'],
];
const LIFE_PEGS = [
  ['Pink', '#FF7DB8'],
  ['Blue', '#5C9BFF'],
  ['Purple', '#B07CFF'],
  ['Yellow', '#FFD43B'],
  ['Green', '#4CD07A'],
  ['Orange', '#FF9B45'],
  ['Red', '#FF5A5A'],
  ['Teal', '#3FD6E0'],
  ['White', '#FFFFFF'],
];
const lifeLookDef = p => {
  let kr = p === 'p2';
  attempt(() => {
    if (typeof wantsPink === 'function') {
      const a = wantsPink('p1'),
        b = wantsPink('p2');
      if (a || b) kr = wantsPink(p);
    }
  });
  return { car: PLAYER_COLORS[p], me: kr ? '#FF7DB8' : '#5C9BFF', sp: kr ? '#5C9BFF' : '#FF7DB8' };
};
const lifeLook = (game, p) => Object.assign(lifeLookDef(p), (game && game['look_' + p]) || {});
const lifeSaved = () => {
  try {
    const v = JSON.parse(Saved.get('gn-lp-look') || 'null');
    if (v && v.car && v.me && v.sp) return v;
  } catch (error) {
    report(error);
  }
  return null;
};
/* a broom with a basket in the player's color: you in front, your pet and what has hatched in the basket */
const lifePassengers = v => [v.pet, ...Array(Math.min(4, v.kids || 0)).fill('Hatchling')].filter(Boolean);
const lifeBroomSvg = (p, v, look) => {
  const places = [
    [-5, -4],
    [-5, 4],
    [-12, -4],
    [-12, 4],
    [-8.5, 0],
  ];
  return `<svg viewBox="-22 -15 44 30" class="lpcarsvg" aria-hidden="true"><ellipse cx="0" cy="7" rx="19" ry="6" fill="#1B2A3A" opacity=".28"/><path d="M-15-3L-21.5-6Q-23 0-21.5 6L-15 3Z" fill="#F6B73C" stroke="#8A4E2A" stroke-width=".9"/><path d="M-16 0h-5.5M-16-1.5l-5-2M-16 1.5l-5 2" stroke="#8A4E2A" stroke-width=".7"/><path d="M-16 0H20" stroke="#4A2A14" stroke-width="3.6" stroke-linecap="round"/><path d="M-16 0H20" stroke="#A9693A" stroke-width="2.2" stroke-linecap="round"/><rect x="-16.5" y="-9" width="18.5" height="18" rx="6" fill="${lifeShade(look.car, 0.28)}"/><rect x="-16.5" y="-9" width="18.5" height="16.4" rx="6" fill="${look.car}" stroke="#fff" stroke-width=".8"/><rect x="-14" y="-6.7" width="13.5" height="12" rx="4" fill="${lifeShade(look.car, 0.35)}"/>${lifePassengers(
    v,
  )
    .map(
      (kind, k) =>
        `<g class="lppeg" data-k="${k + 1}" style="transform-origin:${places[k][0]}px ${places[k][1]}px"><svg x="${places[k][0] - 4}" y="${places[k][1] - 4.4}" width="8" height="8" viewBox="0 0 32 32">${lifeArt(LIFE_PETS[kind] || 'dragon')}</svg></g>`,
    )
    .join(
      '',
    )}<circle cx="7" cy="0" r="4.6" fill="${look.me}" stroke="#fff" stroke-width=".8"/>${CH.mini(p).replace('<svg ', '<svg x="2.8" y="-4.6" width="8.4" height="8.4" ')}</svg>`;
};
const lifeCarSvg = (p, v, L) => {
  L = L || lifeLookDef(p);
  if (lifeIsWizard()) return lifeBroomSvg(p, v, L);
  const n = Math.min(6, 1 + v.married + v.kids),
    look = window.gameLook(p, 'life'),
    car = L.car,
    cd = lifeShade(car, 0.28),
    CAR_PINK = '#FF7DB8',
    BL = '#5C9BFF',
    mine = L.me,
    them = L.sp,
    light = car === '#F4F4F7' || car === '#F7C51E';
  /* front row first: you drive (left), spouse beside you, kids fill the back rows */
  const holes = [
    [0.5, -4.3],
    [0.5, 4.3],
    [-6, -4.3],
    [-6, 4.3],
    [-12.5, -4.3],
    [-12.5, 4.3],
  ];
  const pegs = holes
    .map(([x, y], k) => {
      const col =
        k >= n ? null : k === 0 ? mine : k === 1 && v.married ? them : (k + (p === 'p1' ? 0 : 1)) % 2 ? BL : CAR_PINK;
      const pale = col === '#FFFFFF' || col === '#FFD43B';
      return `<circle cx="${x}" cy="${y}" r="2.9" fill="#000" opacity=".38"/>${
        col
          ? `<g class="lppeg" data-k="${k}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y - 0.4}" r="2.6" fill="${col}"${pale ? ' stroke="#000" stroke-opacity=".35" stroke-width=".6"' : ''}/>${
              k === 0
                ? (() => {
                    try {
                      return CH.mini(p).replace(
                        '<svg ',
                        `<svg x="${(x - 2.9).toFixed(2)}" y="${(y - 3.4).toFixed(2)}" width="5.8" height="5.8" `,
                      );
                    } catch (_) {
                      return '';
                    }
                  })()
                : `<circle cx="${x - 0.8}" cy="${y - 1.3}" r=".9" fill="#fff" opacity=".75"/>`
            }</g>`
          : ''
      }`;
    })
    .join('');
  return (
    `<svg viewBox="-22 -15 44 30" class="lpcarsvg" aria-hidden="true"><ellipse cx="2" cy="4" rx="21" ry="12" fill="#1B3A12" opacity=".32"/>` +
    `<rect x="-15" y="-14" width="8" height="4" rx="1.4" fill="#222"/><rect x="6" y="-14" width="8" height="4" rx="1.4" fill="#222"/><rect x="-15" y="10" width="8" height="4" rx="1.4" fill="#222"/><rect x="6" y="10" width="8" height="4" rx="1.4" fill="#222"/>` +
    `<rect x="-19.5" y="-11.5" width="38" height="23" rx="7" fill="${cd}"/><rect x="-19.5" y="-11.5" width="38" height="21" rx="7" fill="${car}"${light ? ' stroke="#000" stroke-opacity=".22" stroke-width=".8"' : ''}/>` +
    `<rect x="-16.5" y="-9" width="24" height="17.4" rx="3.4" fill="${cd}"/>` +
    `<path d="M9.4-8.4Q14-8 15.4-3.6V3.6Q14 8 9.4 8.4Z" fill="#BFE6FF"/><path d="M10.4-7Q13-6.6 14-3.6" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>` +
    `<circle cx="17.2" cy="-7.2" r="1.5" fill="#FFF3A6"/><circle cx="17.2" cy="7.2" r="1.5" fill="#FFF3A6"/><rect x="-19.6" y="-8.6" width="1.6" height="3" rx=".6" fill="#FF4A4A"/><rect x="-19.6" y="5.6" width="1.6" height="3" rx=".6" fill="#FF4A4A"/>` +
    `<path d="M-17-10.6h28" stroke="#fff" stroke-width="1" opacity=".35"/>${look ? GameItems.lifeCar(look.d, car) : ''}${pegs}</svg>`
  );
};
/* the spinner: plastic base, ten wedges with posts on the rim, a fixed hub and a red flapper that ticks over the posts */
function lifeWheel(can, ang) {
  const r = 52,
    W = Array.from({ length: 10 }, (_, k) => {
      const a0 = ((k * 36 - 108) * Math.PI) / 180,
        a1 = ((k * 36 - 72) * Math.PI) / 180,
        m = ((k * 36 - 90) * Math.PI) / 180;
      const Pt = (rr, aa) => `${(rr * Math.cos(aa)).toFixed(2)} ${(rr * Math.sin(aa)).toFixed(2)}`;
      return `<path d="M0 0L${Pt(r, a0)}A${r} ${r} 0 0 1 ${Pt(r, a1)}Z" fill="${LIFE_WHEEL_COLORS[k]}"/><path d="M0 0L${Pt(r, a0)}A${r} ${r} 0 0 1 ${Pt(r, (a0 + a1) / 2)}Z" fill="#fff" opacity=".1"/><text x="${(37 * Math.cos(m)).toFixed(2)}" y="${(37 * Math.sin(m) + 4.6).toFixed(2)}" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="Nunito,sans-serif" stroke="#000" stroke-opacity=".25" stroke-width=".8" paint-order="stroke" transform="rotate(${k * 36} ${(37 * Math.cos(m)).toFixed(2)} ${(37 * Math.sin(m)).toFixed(2)})">${k + 1}</text>`;
    }).join('');
  const sep = Array.from({ length: 10 }, (_, k) => {
    const a = ((k * 36 - 108) * Math.PI) / 180;
    return `<path d="M${(16 * Math.cos(a)).toFixed(2)} ${(16 * Math.sin(a)).toFixed(2)}L${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}" stroke="#fff" stroke-width="1.6"/><circle cx="${(48.5 * Math.cos(a)).toFixed(2)}" cy="${(48.5 * Math.sin(a)).toFixed(2)}" r="2.5" fill="#F4F4F6" stroke="#7D818C" stroke-width=".7"/>`;
  }).join('');
  return (
    `<svg viewBox="-64 -70 128 136" aria-hidden="true"><circle cy="4" r="61" fill="#000" opacity=".28"/><circle r="61" fill="#2B2D35"/><circle r="58" fill="#DADCE2"/><circle r="56" fill="#F1F2F5"/>` +
    `<g class="lp-wh" id="lp-wh" style="transform:rotate(${(ang || 0).toFixed(1)}deg)">${W}${sep}</g>` +
    `<circle r="17" fill="#000" opacity=".2" cy="1.5"/><circle r="16" fill="#fff"/><circle r="16" fill="none" stroke="#C9CCD4" stroke-width="1.4"/><circle r="11" id="lp-hubc" fill="${can ? '#FFD60A' : '#EEF0F3'}"/><text y="3.4" id="lp-hub" text-anchor="middle" font-size="8.6" font-weight="900" fill="${can ? '#111' : '#9A9DA6'}" font-family="Nunito,sans-serif">SPIN</text>` +
    `<g class="lp-flap" id="lp-ptr"><path d="M0-44L-6.4-61Q0-67 6.4-61Z" fill="#E0243A"/><path d="M0-44L-6.4-61Q-3-64 0-64Z" fill="#fff" opacity=".22"/><circle cy="-60" r="2.6" fill="#2B2D35"/></g></svg>`
  );
}
/* a player's bar: car with pegs, name, cash, what they have */
/* while a car still drives, the two cards on top keep the money and family from before its move */
const LIFE_SHOWN = {};
function lifeShown(game) {
  const id = game.id || 'x',
    key = game.spinId || 0,
    run = lifeMotion[id],
    shown = LIFE_SHOWN[id];
  if (shown && key > shown.key && !(run && run.key === key && run.done)) return shown.pl;
  LIFE_SHOWN[id] = { key, pl: clone(game.pl) };
  return game.pl;
}
/* the car has stopped: the cards catch up and the money counts to its new amount */
function lifePlatesCatchUp(game) {
  const id = game.id || 'x',
    old = LIFE_SHOWN[id],
    top = document.querySelector('#view .gp-life .lptop');
  LIFE_SHOWN[id] = { key: game.spinId || 0, pl: clone(game.pl) };
  if (!top || !old || old.key === (game.spinId || 0)) return;
  top.innerHTML = lifePage(lifePlates(game));
  const from = performance.now(),
    amounts = P.map(p => ({
      element: top.querySelector(`.lpp.${p} em`),
      a: old.pl[p].cash,
      b: game.pl[p].cash,
    })).filter(x => x.element && x.a !== x.b);
  const step = now => {
    const done = Math.min(1, Math.max(0, now - from) / 800);
    amounts.forEach(({ element, a, b }) => {
      const shown = done < 1 ? Math.round(a + (b - a) * (1 - Math.pow(1 - done, 3))) : b;
      element.textContent = lifeMoney(shown);
      element.classList.toggle('owes', shown < 0);
    });
    if (done < 1 && top.isConnected) requestAnimationFrame(step);
  };
  if (amounts.length) step(from);
}
const lifePlates = game => lifePlate(game, me, 'You') + lifePlate(game, other(me), nameHtml(other(me)));
function lifePlate(game, p, lab) {
  const player = lifeShown(game)[p],
    on =
      game.status === 'active' && (window.LifeMover.u > performance.now() ? window.LifeMover.p === p : game.turn === p),
    count = (player.tiles || []).length,
    money = game.status === 'done' && EndMoments['c' + game.id] ? lifeNet(player) : player.cash;
  const job = player.career
    ? LIFE_SHORT[player.career[0]] || player.career[0]
    : player.path === 'college'
      ? 'Student'
      : '';
  const chips = [
    player.house ? `<i title="${esc(player.house.n)}">🏠</i>` : '',
    count ? `<i class="lt">${count}</i>` : '',
    player.vacation ? `<i title="${esc(player.vacation.n)}">${lifeDrawing('🔑')}</i>` : '',
    player.wand ? `<i class="sk">${lifeDrawing('wand')}${player.wand}</i>` : '',
    player.stock ? `<i class="sk">📈${player.stock}</i>` : '',
    player.carIns || player.homeIns ? '<i title="Insured">🛡️</i>' : '',
    player.loans ? `<i class="ln">IOU ${lifeThousands(player.loans)}</i>` : '',
    player.retired ? '<i>🏖️</i>' : '',
  ].join('');
  return `<div class="lpp ${p}${on ? ' on' : ''}">${p === me && game.status === 'active' ? `<button class="lpp-car mine" data-act="life-garage" aria-label="Change your van">${lifeCarSvg(p, player, lifeLook(game, p))}<i>🎨</i></button>` : `<span class="lpp-car">${lifeCarSvg(p, player, lifeLook(game, p))}</span>`}<button class="lpp-t" data-act="life-tiles" data-p="${p}" aria-label="See ${lab === 'You' ? 'your' : esc(lab) + '’s'} Life tiles"><b>${lab}${job ? `<span class="lpjb"> · ${esc(job)}</span>` : ''}</b><em${money < 0 ? ' class="owes"' : ''}>${lifeMoney(money)}</em><small>${chips || (player.path ? '' : '<s>Not started</s>')}</small></button></div>`;
}
/* a dealt card (career, house, path choice) */
const lifeCard = (k, i, ico, name, lines, flip, act, val) =>
  `<button class="lpkard ${k}${flip ? ' flip' : ''}" style="--d:${0.12 + i * 0.16}s" data-act="${act || 'life-pick'}" ${val != null ? `data-v="${val}"` : `data-i="${i}"`}><span class="lpcf"><span class="lph">${{ career: 'CAREER', house: 'HOUSE', college: 'COLLEGE', job: 'CAREER', salary: 'SALARY', estate: 'RETIRE', acres: 'RETIRE', wand: 'WAND', pet: 'PET', vacation: 'VACATION' }[k]}</span><span class="lpart"><i>${ico}</i></span><b>${esc(name)}</b>${lines}</span><span class="lpcb"><i>LIFE<br>PATH</i></span></button>`;
/* one event card after the car stops */
function lifeEvent(element, game, seat, position, done) {
  const square = LIFE_ON_ROAD[position] && { ...lifeSpace(game, position), txt: lifeHappening(game, seat, position) },
    player = game.pl[seat],
    mid = element.querySelector('.gp-mid');
  if (!square || !mid) return 0;
  const who = seat === me ? 'You' : esc(nameOf(seat));
  let k,
    h,
    ico,
    t,
    big = '',
    note = '';
  if (square.t === '$') {
    k = square.amt > 0 ? 'gain' : 'loss';
    h = 'ACTION';
    ico = square.amt > 0 ? '💰' : '💸';
    t = esc(square.txt);
    big = (square.amt > 0 ? '+' : '−') + lifeMoney(Math.abs(square.amt));
  } else if (square.t === 'P') {
    k = 'pay';
    h = 'PAY DAY';
    ico = '💵';
    t = player.career ? `${esc(player.career[0])} salary` : 'No job yet';
    big = player.career ? '+' + lifeMoney(player.career[1]) : '';
  } else if (square.t === 'L') {
    k = 'life';
    h = 'LIFE TILE';
    ico = '⭐';
    t = esc(square.txt);
    big = '+1 tile';
  } else if (square.t === 'B' || square.t === 'T') {
    k = 'baby';
    h = square.t === 'T' ? 'TWINS' : 'BABY';
    ico = square.t === 'T' ? '👶👶' : '👶';
    t = lifeIsWizard() ? esc(square.txt) : square.t === 'T' ? 'Add two pegs' : 'Add a peg';
    big = '+1 Life tile';
  } else if (square.t === 'M') {
    k = 'wed';
    h = 'WEDDING';
    ico = '💍';
    const match = /\+(\$[\d,]+|\d+ gold)/.exec(game.msg || '');
    t = 'Wedding gifts';
    big = match ? '+' + match[1] : '';
    note =
      '+1 Life tile' +
      (game.wg && game.wg.amt
        ? ` · ${game.wg.by === me ? 'You' : esc(nameOf(game.wg.by))} gave ${lifeMoney(game.wg.amt)}`
        : '');
  } else if (square.t === 'E') {
    k = 'baby';
    h = square.amt > 1 ? 'GRANDKIDS' : 'GRANDKID';
    t = esc(square.txt);
    big = '+1 Life tile';
  } else if (square.t === 'X' || square.t === 'V') {
    k = 'stop';
    h = 'STOP';
    ico = lifeDrawing(square.t === 'X' ? '📦' : '🔑');
    t = square.t === 'X' ? 'Time for a new start' : 'Time for a vacation home';
    big = 'Your choice';
  } else if (square.t === 'G') {
    k = 'stop';
    h = 'STOP';
    ico = '🎓';
    t = 'Graduation day';
    big = 'Pick a career';
  } else if (square.t === 'H') {
    k = 'stop';
    h = 'STOP';
    ico = '🏡';
    t = 'Time to buy a house';
    big = '';
  } else if (square.t === 'R') {
    k = 'ret';
    h = 'RETIRED';
    ico = '🏖️';
    t = 'Cash';
    big = lifeMoney(player.cash);
    note =
      player.home2 === 'estates'
        ? 'Millionaire Estates'
        : player.home2 === 'acres'
          ? 'Countryside Acres'
          : 'Pick where to retire';
  } else if (square.t === 'J' || square.t === 'D' || square.t === 'A') {
    const e = game.ev && game.ev.i === position ? game.ev : { big: '', note: '' };
    k = e.big === 'Free' || e.big === 'Covered' || e.big === '$0' ? 'gain' : 'loss';
    h =
      square.t === 'D'
        ? 'TAXES DUE'
        : square.t === 'A'
          ? square.ins === 'car'
            ? 'CAR TROUBLE'
            : 'HOUSE DAMAGE'
          : 'PAY UP';
    ico = square.t === 'J' ? lifeJobPicture(square.job) : square.t === 'D' ? '🧾' : square.ins === 'car' ? '🚗' : '🏚️';
    t = esc(square.txt);
    big = e.big;
    note = esc(e.note);
  } else if ('CYSO+QU'.includes(square.t)) {
    const event = game.ev && game.ev.i === position ? game.ev : { big: '', note: '' };
    k = /^−|lost$/.test(event.big) ? 'loss special' : 'life special';
    h = {
      Q: 'GRANDKIDS',
      U: 'HOUSE CUP',
      C: 'PARTY',
      Y: 'FAMILY',
      S: 'STOCK MARKET',
      O: 'DREAM TRIP',
      '+': 'LUCKY BREAK',
    }[square.t];
    t = esc(square.txt);
    big = event.big;
    note = esc(event.note);
  } else if (square.t === 'F') {
    k = 'stop';
    h = 'YOU’RE FIRED';
    ico = '📦';
    t = 'Lost your job';
    big = 'Pick a new career';
  } else if (square.t === 'K') {
    k = 'stop';
    h = 'MID-LIFE CRISIS';
    ico = '🏍️';
    t = 'Time for a change';
    big = 'Pick a new career';
  } else if (square.t === 'N') {
    k = 'life';
    h = 'NIGHT SCHOOL';
    ico = '🌙';
    t = 'Go back to school?';
    big = 'Your choice';
  }
  if (lifeFace(lifeItem(game, position))) ico = lifePicture(lifeItem(game, position));
  document.querySelectorAll('#view .gp-life .lpcall').forEach(sign => sign.remove()); // the card has the word now
  const box = document.createElement('div');
  box.className = 'lpev ' + k;
  if (LIFE_COLORS[square.t]) box.style.setProperty('--space', LIFE_COLORS[square.t]);
  box.innerHTML = lifePage(
    `<div class="lpev-c"><span class="lph">${h}</span><span class="lpart"><i>${ico}</i></span><b>${t}</b>${big ? `<em>${big}</em>` : ''}${note ? `<span class="lpev-n">${note}</span>` : ''}<small>${who}</small></div>`,
  );
  box.querySelector('.lpev-c').insertAdjacentHTML('beforeend', '<span class="lpev-x">Tap to close</span>');
  let closed = false;
  const close = fast => {
    if (closed) return;
    closed = true;
    if (fast) {
      box.classList.add('out');
      setTimeout(() => box.remove(), 260);
    } else box.remove();
    if (done) done();
  };
  box.addEventListener('pointerup', () => close(true));
  mid.appendChild(box);
  {
    const _md =
      k === 'loss' || square.t === 'F' || square.t === 'K'
        ? 'pout'
        : k === 'gain' || k === 'pay' || k === 'life' || k === 'baby' || k === 'wed' || k === 'ret'
          ? 'cheer'
          : '';
    const _cf = CH.get(seat);
    lgEv(k, square.t, seat, _md, _md ? CH.mini(seat, _md === 'cheer' ? _cf.win || 'cheer' : _cf.lose || 'pout') : '');
  }
  setTimeout(() => close(false), LIFE_CARD_MS);
  return LIFE_CARD_MS;
}
