/* pieces */
/* a message without the spin number or the pay days passed, for the one-line pill */
function lifePillFade() {
  const pl = document.getElementById('lp-pill');
  if (!pl) return;
  pl.classList.remove('dim');
  clearTimeout(lifePillFade.t);
  lifePillFade.t = setTimeout(() => {
    if (pl.isConnected) pl.classList.add('dim');
  }, 3600);
}
const lifeShort = m =>
  String(m || '')
    .replace(/^\S+ spun \d+\. /, '')
    .replace(/ \(.*\)$/, '');
/* plastic minivan seen from above, facing +x: six peg holes, people pegs with a highlight */
const lifeShade = (c, t) => (whoMix ? whoMix(c, '#000000', t) : c);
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
  return { car: PCOL[p], me: kr ? '#FF7DB8' : '#5C9BFF', sp: kr ? '#5C9BFF' : '#FF7DB8' };
};
const lifeLook = (g, p) => Object.assign(lifeLookDef(p), (g && g['look_' + p]) || {});
const lifeSaved = () => {
  try {
    const v = JSON.parse(Saved.get('gn-lp-look') || 'null');
    if (v && v.car && v.me && v.sp) return v;
  } catch (e) {
    report(e);
  }
  return null;
};
const lifeCarSvg = (p, v, L) => {
  L = L || lifeLookDef(p);
  const n = Math.min(6, 1 + v.married + v.kids),
    c = L.car,
    cd = lifeShade(c, 0.28),
    PK = '#FF7DB8',
    BL = '#5C9BFF',
    mine = L.me,
    them = L.sp,
    light = c === '#F4F4F7' || c === '#F7C51E';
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
        k >= n ? null : k === 0 ? mine : k === 1 && v.married ? them : (k + (p === 'p1' ? 0 : 1)) % 2 ? BL : PK;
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
    `<rect x="-19.5" y="-11.5" width="38" height="23" rx="7" fill="${cd}"/><rect x="-19.5" y="-11.5" width="38" height="21" rx="7" fill="${c}"${light ? ' stroke="#000" stroke-opacity=".22" stroke-width=".8"' : ''}/>` +
    `<rect x="-16.5" y="-9" width="24" height="17.4" rx="3.4" fill="${cd}"/>` +
    `<path d="M9.4-8.4Q14-8 15.4-3.6V3.6Q14 8 9.4 8.4Z" fill="#BFE6FF"/><path d="M10.4-7Q13-6.6 14-3.6" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>` +
    `<circle cx="17.2" cy="-7.2" r="1.5" fill="#FFF3A6"/><circle cx="17.2" cy="7.2" r="1.5" fill="#FFF3A6"/><rect x="-19.6" y="-8.6" width="1.6" height="3" rx=".6" fill="#FF4A4A"/><rect x="-19.6" y="5.6" width="1.6" height="3" rx=".6" fill="#FF4A4A"/>` +
    `<path d="M-17-10.6h28" stroke="#fff" stroke-width="1" opacity=".35"/>${pegs}</svg>`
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
      return `<path d="M0 0L${Pt(r, a0)}A${r} ${r} 0 0 1 ${Pt(r, a1)}Z" fill="${LIFE_WC[k]}"/><path d="M0 0L${Pt(r, a0)}A${r} ${r} 0 0 1 ${Pt(r, (a0 + a1) / 2)}Z" fill="#fff" opacity=".1"/><text x="${(37 * Math.cos(m)).toFixed(2)}" y="${(37 * Math.sin(m) + 4.6).toFixed(2)}" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="Nunito,sans-serif" stroke="#000" stroke-opacity=".25" stroke-width=".8" paint-order="stroke" transform="rotate(${k * 36} ${(37 * Math.cos(m)).toFixed(2)} ${(37 * Math.sin(m)).toFixed(2)})">${k + 1}</text>`;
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
function lifePlate(g, p, lab) {
  const v = g.pl[p],
    on = g.status === 'active' && (window.LifeMover.u > performance.now() ? window.LifeMover.p === p : g.turn === p),
    n = (v.tiles || []).length;
  const job = v.career ? LIFE_SHORT[v.career[0]] || v.career[0] : v.path === 'college' ? 'Student' : '';
  const chips = [
    v.house ? `<i title="${esc(v.house.n)}">🏠</i>` : '',
    n ? `<i class="lt">${n}</i>` : '',
    v.stock ? `<i class="sk">📈${v.stock}</i>` : '',
    v.carIns || v.homeIns ? '<i title="Insured">🛡️</i>' : '',
    v.loans ? `<i class="ln">IOU $${v.loans}K</i>` : '',
    v.retired ? '<i>🏖️</i>' : '',
  ].join('');
  return `<div class="lpp ${p}${on ? ' on' : ''}">${p === me && g.status === 'active' ? `<button class="lpp-car mine" data-act="life-garage" aria-label="Change your van">${lifeCarSvg(p, v, lifeLook(g, p))}<i>🎨</i></button>` : `<span class="lpp-car">${lifeCarSvg(p, v, lifeLook(g, p))}</span>`}<button class="lpp-t" data-act="life-tiles" data-p="${p}" aria-label="See ${lab === 'You' ? 'your' : esc(lab) + '’s'} Life tiles"><b>${lab}${job ? `<span class="lpjb"> · ${esc(job)}</span>` : ''}</b><em>${lifeMoney(g.status === 'done' && EndMoments['c' + g.id] ? lifeNet(v) : v.cash)}</em><small>${chips || (v.path ? '' : '<s>Not started</s>')}</small></button></div>`;
}
/* a dealt card (career, house, path choice) */
const lifeCard = (k, i, ico, name, lines, flip, act, val) =>
  `<button class="lpkard ${k}${flip ? ' flip' : ''}" style="--d:${0.12 + i * 0.16}s" data-act="${act || 'life-pick'}" ${val != null ? `data-v="${val}"` : `data-i="${i}"`}><span class="lpcf"><span class="lph">${{ career: 'CAREER', house: 'HOUSE', college: 'COLLEGE', job: 'CAREER', salary: 'SALARY', estate: 'RETIRE', acres: 'RETIRE' }[k]}</span><span class="lpart"><i>${ico}</i></span><b>${esc(name)}</b>${lines}</span><span class="lpcb"><i>LIFE<br>PATH</i></span></button>`;
/* one event card after the car stops */
function lifeEvent(sc, g, p, i, done) {
  const s = LIFE_SP[i],
    v = g.pl[p],
    mid = sc.querySelector('.gp-mid');
  if (!s || !mid) return 0;
  const who = p === me ? 'You' : esc(nameOf(p));
  let k,
    h,
    ico,
    t,
    big = '',
    note = '';
  if (s.t === '$') {
    k = s.amt > 0 ? 'gain' : 'loss';
    h = 'ACTION';
    ico = s.amt > 0 ? '💰' : '💸';
    t = esc(s.txt);
    big = (s.amt > 0 ? '+' : '−') + lifeMoney(Math.abs(s.amt));
  } else if (s.t === 'P') {
    k = 'pay';
    h = 'PAY DAY';
    ico = '💵';
    t = v.career ? `${esc(v.career[0])} salary` : 'No job yet';
    big = v.career ? '+' + lifeMoney(v.career[1]) : '';
  } else if (s.t === 'L') {
    k = 'life';
    h = 'LIFE TILE';
    ico = '⭐';
    t = esc(s.txt);
    big = '+1 tile';
  } else if (s.t === 'B' || s.t === 'T') {
    k = 'baby';
    h = s.t === 'T' ? 'TWINS' : 'BABY';
    ico = s.t === 'T' ? '👶👶' : '👶';
    t = s.t === 'T' ? 'Add two pegs' : 'Add a peg';
    big = '+1 Life tile';
  } else if (s.t === 'M') {
    k = 'wed';
    h = 'WEDDING';
    ico = '💍';
    const m = /\+\$([\d,]+)/.exec(g.msg || '');
    t = 'Wedding gifts';
    big = m ? '+$' + m[1] : '';
    note =
      '+1 Life tile' +
      (g.wg && g.wg.amt ? ` · ${g.wg.by === me ? 'You' : esc(nameOf(g.wg.by))} gave ${lifeMoney(g.wg.amt)}` : '');
  } else if (s.t === 'G') {
    k = 'stop';
    h = 'STOP';
    ico = '🎓';
    t = 'Graduation day';
    big = 'Pick a career';
  } else if (s.t === 'H') {
    k = 'stop';
    h = 'STOP';
    ico = '🏡';
    t = 'Time to buy a house';
    big = '';
  } else if (s.t === 'R') {
    k = 'ret';
    h = 'RETIRED';
    ico = '🏖️';
    t = 'Cash';
    big = lifeMoney(v.cash);
    note =
      v.home2 === 'estates'
        ? 'Millionaire Estates'
        : v.home2 === 'acres'
          ? 'Countryside Acres'
          : 'Pick where to retire';
  } else if (s.t === 'J' || s.t === 'D' || s.t === 'A') {
    const e = g.ev && g.ev.i === i ? g.ev : { big: '', note: '' };
    k = e.big === 'Free' || e.big === 'Covered' || e.big === '$0' ? 'gain' : 'loss';
    h = s.t === 'D' ? 'TAXES DUE' : s.t === 'A' ? (s.ins === 'car' ? 'CAR TROUBLE' : 'HOUSE DAMAGE') : 'PAY UP';
    ico = s.t === 'J' ? LIFE_ICON[s.job] || '💼' : s.t === 'D' ? '🧾' : s.ins === 'car' ? '🚗' : '🏚️';
    t = esc(s.txt);
    big = e.big;
    note = esc(e.note);
  } else if (s.t === 'F') {
    k = 'stop';
    h = 'YOU’RE FIRED';
    ico = '📦';
    t = 'Lost your job';
    big = 'Pick a new career';
  } else if (s.t === 'K') {
    k = 'stop';
    h = 'MID-LIFE CRISIS';
    ico = '🏍️';
    t = 'Time for a change';
    big = 'Pick a new career';
  } else if (s.t === 'N') {
    k = 'life';
    h = 'NIGHT SCHOOL';
    ico = '🌙';
    t = 'Go back to school?';
    big = 'Your choice';
  }
  const el = document.createElement('div');
  el.className = 'lpev ' + k;
  el.innerHTML = `<div class="lpev-c"><span class="lph">${h}</span><span class="lpart"><i>${ico}</i></span><b>${t}</b>${big ? `<em>${big}</em>` : ''}${note ? `<span class="lpev-n">${note}</span>` : ''}<small>${who}</small></div>`;
  el.querySelector('.lpev-c').insertAdjacentHTML('beforeend', '<span class="lpev-x">Tap to close</span>');
  let closed = false;
  const close = fast => {
    if (closed) return;
    closed = true;
    if (fast) {
      el.classList.add('out');
      setTimeout(() => el.remove(), 260);
    } else el.remove();
    if (done) done();
  };
  el.addEventListener('pointerup', () => close(true));
  mid.appendChild(el);
  {
    const _md =
      k === 'loss' || s.t === 'F' || s.t === 'K'
        ? 'pout'
        : k === 'gain' || k === 'pay' || k === 'life' || k === 'baby' || k === 'wed' || k === 'ret'
          ? 'cheer'
          : '';
    const _cf = CH.get(p);
    lgEv(k, s.t, p, _md, _md ? CH.mini(p, _md === 'cheer' ? _cf.win || 'cheer' : _cf.lose || 'pout') : '');
  }
  setTimeout(() => close(false), LIFE_CARD_MS);
  return LIFE_CARD_MS;
}
