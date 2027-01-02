/* The shop: clothes, shown on your own character */
/* 3D wearables. Picture = your own 3D character wearing only that item (gn3d portrait, cached by look) */
const WEAR_COLORS = [
  '#E4507E',
  '#FF5A4E',
  '#FF9F1C',
  '#FFD23F',
  '#7CE06A',
  '#2DBE7E',
  '#2EC4B6',
  '#3DA9FC',
  '#3A4BC8',
  '#9B6BFF',
  '#2B2733',
  '#F4F1F8',
];
window.Models3d = () =>
  window.characterModule ||
  (window.characterModule = import((window.models3dRoot || '/') + 'games/gn3d.js').then(m =>
    m.canWebGL() ? m.init() : null,
  ));
/* things taller, wider or smaller than the others in their slot: their own cut. x moves the picture sideways */
const OWN_CUT = {
  'h-party': { y0: 0.6, y1: 1.27 },
  'h-bunny': { y0: 0.6, y1: 1.27 },
  'h-wizard': { y0: 0.6, y1: 1.36 },
  'h-deer': { y0: 0.52, y1: 1.3 },
  'w-uni': { y0: 0.6, y1: 1.23 },
  'w-bow': { y0: 0.62, y1: 1.16 },
  'w-bclip': { y0: 0.62, y1: 1.14 },
  's-elf': { y0: -0.1, y1: 0.2 },
  's-cowboy': { y0: -0.07, y1: 0.21 },
  's-rain': { y0: -0.07, y1: 0.21 },
  'w-dress': { y0: 0.16, y1: 0.68 },
  'w-fldr': { y0: 0.16, y1: 0.68 },
  'w-dotd': { y0: 0.16, y1: 0.68 },
  'w-baggy': { y0: -0.02, y1: 0.42 },
  'w-flare': { y0: -0.02, y1: 0.42 },
};
const ownCut = (i, turn) => {
  const cut =
    OWN_CUT[i.id] ||
    (i.look.s === 'ears' ? { y0: 0.55, y1: 0.8, yaw: 1.1 } : null) ||
    (i.look.s === 'legs' ? { y0: 0.16, y1: 0.46 } : null);
  return cut && turn == null ? cut : null;
};
const wearPictureOptions = (i, big, turn) => ({ ...slotPicture(i, turn), ...ownCut(i, turn) });
const slotPicture = (i, turn) => {
  const s = i.look.s,
    yaw = turn != null ? turn : s === 'ears' ? 0.75 : s === 'hair' ? 0.6 : s === 'back' ? 1.35 : 0;
  return s === 'legs'
    ? { frame: '', y0: 0.05, y1: 0.6, yaw: turn != null ? turn : 0.35, el: 0.05 }
    : s === 'body'
      ? { frame: '', y0: 0.3, y1: 0.72, yaw: turn != null ? turn : 0.35, el: 0.1 }
      : s === 'neck'
        ? { frame: '', y0: 0.42, y1: 0.82, yaw: turn != null ? turn : 0.3, el: 0.05 }
        : s === 'cheek'
          ? { frame: '', y0: 0.6, y1: 0.92, yaw: turn != null ? turn : 0.3, el: 0.05 }
          : s === 'feet'
            ? { frame: '', y0: -0.07, y1: 0.17, yaw: turn != null ? turn : 0.55, el: 0.3 }
            : s === 'head'
              ? { frame: '', y0: 0.6, y1: 1.18, yaw, el: 0.12 }
              : s === 'back'
                ? { frame: '', y0: 0.3, y1: 0.98, yaw, el: 0.1 }
                : { frame: '', y0: 0.62, y1: 1.03, yaw, el: 0.08 };
};
function wearCharacter(i, col) {
  const look = myLook();
  if (!look) return null;
  const k = col !== undefined ? col : ((load().gcol || {})[i.id] || {}).c;
  return { ...look, shop: { wear: { [slotOf(i)]: i.id }, gcol: k ? { [i.id]: { c: k } } : {} } };
}
function fillWearPictures(root) {
  const els = [...(root || document).querySelectorAll('[data-gnwp]')];
  if (!els.length) return;
  Models3d()
    .then(async G => {
      if (!G) return;
      for (const element of els) {
        if (!element.isConnected) continue;
        const i = BY[element.dataset.gnwp];
        const c = i && wearCharacter(i);
        if (!c) continue;
        try {
          const u = await G.portrait(
            c,
            +(element.dataset.sz || 160),
            wearPictureOptions(i, 0, element.dataset.yaw != null ? +element.dataset.yaw : null),
          );
          if (element.isConnected) element.innerHTML = `<img class="gnw-wim" src="${u}" alt="">`;
        } catch (error) {
          console.warn('wear3d', i.id, error);
        }
      }
    })
    .catch(e => console.warn('wear3d', e));
}
let openItem = null,
  itemTurn = null;
function itemSheet() {
  const i = BY[openItem];
  if (!i) return '';
  const saved = load(),
    k = ((saved.gcol || {})[i.id] || {}).c || '',
    own = has(i, saved);
  return `<div class="gni3-dt gnw-wdt" role="dialog" aria-label="${escapeAttribute(i.name)}"><button class="gnw-x gni3-x" data-gnwx="1" aria-label="Close">✕</button>
      <span class="gnw-wbig" data-gnwp="${i.id}" data-sz="300"${itemTurn != null ? ` data-yaw="${itemTurn}"` : ''}><i class="gnw-wsp" aria-hidden="true"></i></span>
      <div class="gni3-fn">${[
        ['Front', 0],
        ['Side', 1.2],
        ['Back', 3.14],
      ]
        .map(
          ([n, y]) =>
            `<button class="gni3-f${(itemTurn == null ? wearPictureOptions(i).yaw || 0 : itemTurn) === y ? ' on' : ''}" data-gnwy="${y}">${n}</button>`,
        )
        .join('')}</div>
      <h4>Color</h4><div class="gni3-sw"><button class="gni3-c gnw-orig${k ? '' : ' on'}" data-gnwc="" aria-label="Original colors"><i>original</i></button>${WEAR_COLORS.map(c => `<button class="gni3-c${c.toLowerCase() === k.toLowerCase() ? ' on' : ''}" data-gnwc="${c}" style="--c:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
      <p class="gnw-sub">${own ? 'Colors are free. Your pick shows in every game.' : 'Try any color. Once it’s yours, every color is free.'}</p>
      <div class="gni3-card">${card(i, saved, [])}</div></div>`;
}
function afterItemSheet() {
  if (!ov) return;
  if (openItem) {
    const element = document.createElement('div');
    element.className = 'gni3-wrap';
    element.innerHTML = itemSheet();
    ov.querySelector('.gnw-sh').appendChild(element);
  }
  fillWearPictures(ov);
}
function setItemColor(c) {
  const saved = load();
  saved.gcol = saved.gcol || {};
  if (c) saved.gcol[openItem] = { c };
  else delete saved.gcol[openItem];
  save(saved);
  playSound('tap');
  draw();
}
const SLOT_ORDER = ['head', 'hair', 'face', 'cheek', 'ears', 'neck', 'back', 'body', 'legs', 'feet']; // 3D section grouped head to feet
let ask = '';
function card(i, s, fr) {
  const own = has(i, s),
    r = requirementOf(i),
    on = own && (isCh(i) ? onMe(i) : load().wear[slotOf(i)] === i.id),
    lf = left();
  let b;
  if (own && i.kind === 'bonus') b = `<span class="gnw-sb on">Yours ✓</span>`;
  else if (on) b = `<button class="gnw-sb on" data-gnsw="${i.id}" aria-pressed="true">Wearing ✓</button>`;
  else if (own) b = `<button class="gnw-sb" data-gnsw="${i.id}" aria-pressed="false">Wear</button>`;
  else if (r && !r.ok)
    b = `<span class="gnw-lock"><b>🔒 ${escapeAttribute(r.txt)}</b>${r.max > 1 && !r.secret ? `<span class="gnw-pb"><span style="width:${Math.round((r.cur / r.max) * 100)}%"></span></span><small>${r.cur}/${r.max}</small>` : ''}</span>`;
  else if (ask === i.id) b = `<button class="gnw-sb buy sure" data-gnbuy="${i.id}">Buy for ${i.price}?</button>`;
  else
    b = `<button class="gnw-sb buy${lf < i.price ? ' poor' : ''}" data-gnbuy="${i.id}" ${lf < i.price ? 'aria-disabled="true"' : ''}>${W.COINSVG}${i.price}</button>${lf < i.price ? `<small class="gnw-need">${i.price - lf} more coins</small>` : ''}`;
  return `<div class="gnw-it${own ? ' own' : ''}${r && !r.ok && !own ? ' locked' : ''}${isCh(i) ? ' ch' : ''}">${r && r.ok && !own && i.price ? '<em class="gnw-ok">Unlocked</em>' : ''}${fr.includes(i.id) ? '<em class="gnw-new">NEW</em>' : ''}${prev(i)}<b>${escapeAttribute(i.name)}</b>${b}</div>`;
}
function view() {
  const saved = load(),
    fr = freshIds();
  let h = `<div class="gnw-sh" role="dialog" aria-modal="true" aria-label="Shop"><div class="gnw-shd"><h2>Shop</h2><span class="gnw-chip">${W.COINSVG}<b>${window.withCommas(left())}</b><small>coins</small></span><button class="gnw-x" data-gnshx="1" aria-label="Close">✕</button></div><div class="gnw-sbody">`;
  if (!hasChar())
    h += `<p class="gnw-sub gnw-mk">Make your character first (tap your picture on the home screen) to try on hats, glasses, shoes and outfits.</p>`;
  h += `<h3>Featured this week</h3><p class="gnw-sub">Everything stays in the shop, no rush.</p><div class="gnw-row">${featured()
    .map(i => card(i, saved, fr))
    .join('')}</div>`;
  for (const k of ['wear', 'shoes', 'hat', 'outfit', 'game', 'bonus', 'cel', 'frame', 'title'].filter(k =>
    IT.some(i => i.kind === k),
  )) {
    h += `<h3>${KIND[k][0]}</h3><p class="gnw-sub">${KIND[k][1]}</p>`;
    if (k === 'game') {
      for (const g of Object.keys(GAMEN))
        h += `<h4 class="gnw-h4">${GAMEN[g]}</h4><div class="gnw-row">${IT.filter(
          i => i.kind === 'game' && i.look.g === g,
        )
          .map(i => card(i, saved, fr))
          .join('')}</div>`;
    } else
      h += `<div class="gnw-row">${IT.filter(i => i.kind === k)
        .sort((x, y) => (k === 'wear' ? SLOT_ORDER.indexOf(x.look.s) - SLOT_ORDER.indexOf(y.look.s) : 0))
        .map(i => card(i, saved, fr))
        .join('')}</div>`;
  }
  return h + '</div></div>';
}
/* wearing an outfit remembers the top you had on, so taking it off puts that back */
function putOn(i, saved) {
  const look = myLook() || {},
    k = i.look.k;
  if (k === 'top' && !(look.top >= 8)) saved.prevTop = look.top || 0;
  return { [k]: i.look.v };
}
function takeOff(i, saved) {
  const k = i.look.k;
  return { [k]: k === 'top' ? saved.prevTop || 0 : DEF[k] };
}
let ov = null;
function draw() {
  if (!ov) return;
  if (window.TrophyRoom) {
    TrophyRoom.shop(ov);
    return;
  }
  const element = ov.querySelector('.gnw-sbody');
  const y = element ? element.scrollTop : 0;
  ov.innerHTML = view();
  const n = ov.querySelector('.gnw-sbody');
  if (n) n.scrollTop = y;
  gi3After();
  afterItemSheet();
}
