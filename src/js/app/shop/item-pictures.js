/* The shop: the picture of each item */
const shopPictureCache = {};
/* ready <img> of item id in colour c + finish f (null while it loads); playerItemPicture: same for what player p uses in game g */
window.itemPicture = (id, c, f, options) => {
  options = options || {};
  const key = [id, c, f, options.size || 192, options.yaw, options.pitch, !!options.noTee].join('|');
  const e = shopPictureCache[key];
  if (e) return e.ok ? e.img : null;
  const image = new Image(),
    en = (shopPictureCache[key] = { img: image, ok: false });
  image.onload = () => {
    en.ok = true;
    attempt(() => (options.done || undefined || (() => {}))(id));
  };
  itemPictures()
    .then(m =>
      m.snapshot(id, {
        col: c,
        fin: f,
        size: options.size || 192,
        yaw: options.yaw,
        pitch: options.pitch,
        noTee: options.noTee,
      }),
    )
    .then(u => fetch(u))
    .then(r => r.blob())
    .then(b => {
      image.src = URL.createObjectURL(b);
    })
    .catch(e => console.warn('items3d', e));
  return null;
};
window.playerItemPicture = (p, game, o) => {
  try {
    const k = wornGlove3d(p, game);
    if (!k) return null;
    let c = k.c;
    /*
     * both players' pieces share the screen here: a pick too close to the other player's colour
     * falls back to your own colour
     */
    if (game !== 'kart' && !ITEM_EFFECTS.has(k.id)) {
      const q = p === 'p1' ? 'p2' : 'p1',
        h = x => {
          x = String(x || '').replace('#', '');
          return [0, 2, 4].map(i => parseInt(x.substr(i, 2), 16) || 0);
        },
        A = h(c),
        B = h(PLAYER_COLORS[q]);
      if (PLAYER_COLORS[q] && Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) < 110) c = PLAYER_COLORS[p] || c;
    }
    return itemPicture(k.id, c, k.f, o);
  } catch (_) {
    return null;
  }
};
window.itemSpin = {
  bowl: { size: 144, pitch: 8, noTee: 1 },
  golf: { size: 128, pitch: 40, noTee: 1 },
  c4: { size: 128, pitch: 0 },
};
/* warm up what everyone wears, so the games have it ready */
setTimeout(() => {
  const ps = Object.keys(window.chars || {});
  for (const p of ps)
    for (const g of ['bowl', 'golf', 'c4']) if (wornGlove3d(p, g)) playerItemPicture(p, g, itemSpin[g]);
}, 2500);
/*
 * itemPictures: game looks are real 3D items. wornGlove3d(p,g) -> {id,d,c,f} or null; c = picked colour (else
 * player colour), f = finish
 */
window.wornGlove3d = (p, g) => {
  try {
    const d = wornGlove(p, g);
    if (!d) return null;
    const s = p === meId() ? load() : ((window.chars || {})[p] || {}).shop || {};
    const id = (s.wear || {})['g-' + g];
    const k = (s.gcol || {})[id] || {};
    return {
      id,
      d: d.slice(1),
      c: k.c || PLAYER_COLORS[p] || '#FF4F8B',
      f: k.f || (ITEM_EFFECTS.has(id) ? 'metallic' : 'glossy'),
    };
  } catch (_) {
    return null;
  }
};
/*
 * the bought look player p shows in the two-phone game g: {id, d: design, col} or null. Both players'
 * pieces share the table, so a picked color too close to the other player's goes back to your own.
 */
const gameLooks = new Map();
window.gameLook = (p, g) => {
  const key = p + g,
    kept = gameLooks.get(key),
    now = performance.now();
  if (kept && now - kept.at < 1000) return kept.look;
  const worn = wornGlove3d(p, g),
    q = p === 'p1' ? 'p2' : 'p1',
    rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) || 0),
    close = (a, b) => {
      const [x, y] = [rgb(a), rgb(b)];
      return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 110;
    },
    theirs = (wornGlove3d(q, g) || {}).c || PLAYER_COLORS[q];
  let look = null;
  if (worn) {
    const taken = close(worn.c, PLAYER_COLORS[q]) || close(worn.c, theirs);
    look = { id: worn.id, d: worn.d, col: taken ? PLAYER_COLORS[p] : worn.c };
  }
  gameLooks.set(key, { at: now, look });
  return look;
};

window.isLockedItem = (chips, v) => {
  const i = IT.find(x => isCh(x) && x.look.k === chips && x.look.v === v);
  if (!i) return false;
  return !has(i, load());
};
function worn(kind) {
  const saved = load();
  const id = saved.wear[SLOT[kind]];
  const i = id && BY[id];
  return i && has(i, saved) ? i : null;
}
/* new free unlocks get a NEW tag until you open the shop */
function freshIds() {
  let seen = Saved.json(shopSeenKey(), []);
  return IT.filter(i => i.un && (requirementOf(i) || {}).ok && !seen.includes(i.id)).map(i => i.id);
}
function markSeen() {
  attempt(() =>
    Saved.set(shopSeenKey(), JSON.stringify(IT.filter(i => i.un && (requirementOf(i) || {}).ok).map(i => i.id))),
  );
}
/* featured: 3 coin items that change each week; they stay in the shop after the week too */
function featured() {
  const wk = Math.floor((Date.now() / 864e5 + 3) / 7);
  const pool = IT.filter(i => i.price > 0);
  const out = [];
  let k = wk * 7919;
  while (out.length < 3 && out.length < pool.length) {
    k = (k * 1103515245 + 12345) % 2147483648;
    const p = pool[k % pool.length];
    if (!out.includes(p)) out.push(p);
  }
  return out;
}

const GI3PAL = [
  '#FF6FB5',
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
const GI3FIN = [
  ['glossy', 'Glossy'],
  ['matte', 'Matte'],
  ['metallic', 'Metallic'],
  ['glitter', 'Glitter'],
  ['glow', 'Glow'],
];
const ITEM_EFFECTS = new Set(['gb-gold', 'gg-gold', 'gc-gold', 'gk-gold']);
window.loadItemPictures = () =>
  window.items3dModule ||
  (window.items3dModule = import('./items3d/gnitems3d.js').then(async m => {
    await m.init({ r3: new URL('./items3d/r3/', location.href).href });
    return m;
  }));

window.itemPictures = () =>
  window
    .loadItemPictures()
    .catch(e => {
      console.warn('items3d', e);
      return {};
    })
    .then(m => (window.GameItems ? GameItems.wrapI3(m) : m));

function gi3Pick(id) {
  const k = (load().gcol || {})[id] || {};
  return {
    c: k.c || PLAYER_COLORS[meId()] || '#FF4F8B',
    f: k.f || (ITEM_EFFECTS.has(id) ? 'metallic' : 'glossy'),
    h: k.h || '#202228',
  };
}
attempt(() => window.GameItems && (GameItems.col2Of = id => gi3Pick(id).h));
function gi3Wrap(game, h) {
  return `<span class="gnw-gi3" data-gni3="${game.id}" role="button" tabindex="0" aria-label="See ${escapeAttribute(game.name)} in 3D and pick its color">${h}<i class="gni3-b" aria-hidden="true">🎨</i></span>`;
}
let openPictureItem = null,
  itemViewer = null;
function gi3Sheet() {
  const i = BY[openPictureItem];
  if (!i) return '';
  const saved = load(),
    k = gi3Pick(i.id),
    own = has(i, saved),
    fx = ITEM_EFFECTS.has(i.id);
  const me = PLAYER_COLORS[meId()] || '#FF4F8B';
  const pal = [me, ...GI3PAL.filter(c => c.toLowerCase() !== me.toLowerCase())];
  return `<div class="gni3-dt" role="dialog" aria-label="${escapeAttribute(i.name)}"><button class="gnw-x gni3-x" data-gni3x="1" aria-label="Close">✕</button>
      <canvas class="gni3-cv" role="img" aria-label="${escapeAttribute(i.name)}"></canvas>
      ${fx ? '' : `<h4>${i.look && i.look.g === 'putt' ? 'Head color' : 'Color'}</h4><div class="gni3-sw">${pal.map((c, n) => `<button class="gni3-c${c.toLowerCase() === k.c.toLowerCase() ? ' on' : ''}" data-gni3c="${c}" style="--c:${c}" aria-label="${n ? 'Color ' + c : 'Your color'}">${n ? '' : '<i>you</i>'}</button>`).join('')}</div>`}
      ${window.GameItems && GameItems.IDS[i.id] ? (i.look.g === 'putt' ? `<h4>Grip color</h4><div class="gni3-sw">${['#202228', ...pal].map((c, n) => `<button class="gni3-c${c.toLowerCase() === k.h.toLowerCase() ? ' on' : ''}" data-gni3h="${c}" style="--c:${c}" aria-label="Grip color ${c}"></button>`).join('')}</div>` : '') : `<h4>Finish</h4><div class="gni3-fn">${GI3FIN.map(([f, n]) => `<button class="gni3-f${f === k.f ? ' on' : ''}" data-gni3f="${f}">${n}</button>`).join('')}</div>`}
      <p class="gnw-sub">${own ? 'Colors and finishes are free. Your pick shows in the game.' : 'Try any color. Once it’s yours, every color and finish is free.'}</p>
      <div class="gni3-card">${card(i, saved, [])}</div></div>`;
}
function gi3After() {
  if (!ov) return;

  if (itemViewer) {
    itemViewer.dispose();
    itemViewer = null;
  }
  if (openPictureItem) {
    const element = document.createElement('div');
    element.className = 'gni3-wrap';
    element.innerHTML = gi3Sheet();
    ov.querySelector('.gnw-sh').appendChild(element);
    const box = element.querySelector('.gni3-cv'),
      k = gi3Pick(openPictureItem);
    itemPictures()
      .then(m => {
        if (!box.isConnected) return;
        itemViewer = m.view(box, openPictureItem, { col: k.c, fin: k.f });
      })
      .catch(e => {
        console.warn('items3d', e);
        box.replaceWith(
          Object.assign(document.createElement('div'), { className: 'gni3-fb', innerHTML: prev(BY[openPictureItem]) }),
        );
      });
  }
  const els = [...ov.querySelectorAll('[data-gni3]')];
  if (!els.length) return;
  itemPictures()
    .then(async m => {
      for (const element of els) {
        if (!element.isConnected) continue;
        const id = element.dataset.gni3,
          k = gi3Pick(id);
        try {
          const u = await m.snapshot(id, { col: k.c, fin: k.f, size: 144 });
          const box = element.querySelector('.gnw-gp');
          if (box) box.innerHTML = `<img class="gni3-im" src="${u}" alt="">`;
        } catch (error) {
          console.warn('items3d', id, error);
        }
      }
    })
    .catch(e => console.warn('items3d', e));
}
function gi3Set(c, f) {
  const saved = load();
  saved.gcol = saved.gcol || {};
  const k = gi3Pick(openPictureItem);
  saved.gcol[openPictureItem] = Object.assign({}, saved.gcol[openPictureItem] || {}, { c: c || k.c, f: f || k.f });
  save(saved);
  if (itemViewer) itemViewer.set(saved.gcol[openPictureItem].c, saved.gcol[openPictureItem].f);
  const element = ov && ov.querySelector('.gni3-dt');
  if (!element) return;
  element
    .querySelectorAll('[data-gni3c]')
    .forEach(element => element.classList.toggle('on', element.dataset.gni3c === saved.gcol[openPictureItem].c));
  element
    .querySelectorAll('[data-gni3f]')
    .forEach(element => element.classList.toggle('on', element.dataset.gni3f === saved.gcol[openPictureItem].f));
  const el = ov.querySelector(`.gnw-sbody [data-gni3="${openPictureItem}"] .gnw-gp`);
  const id = openPictureItem;
  if (el)
    itemPictures()
      .then(m => m.snapshot(id, { col: saved.gcol[id].c, fin: saved.gcol[id].f, size: 144 }))
      .then(u => {
        el.innerHTML = `<img class="gni3-im" src="${u}" alt="">`;
      })
      .catch(() => {});
  playSound('tap');
}
function gi3Grip(h) {
  const saved = load();
  saved.gcol = saved.gcol || {};
  const k = gi3Pick(openPictureItem);
  saved.gcol[openPictureItem] = Object.assign({ c: k.c, f: k.f }, saved.gcol[openPictureItem] || {}, { h });
  save(saved);
  if (itemViewer) itemViewer.set(null, null, h);
  const element = ov && ov.querySelector('.gni3-dt');
  if (element)
    element
      .querySelectorAll('[data-gni3h]')
      .forEach(element => element.classList.toggle('on', element.dataset.gni3h === h));
  const el = ov && ov.querySelector(`.gnw-sbody [data-gni3="${openPictureItem}"] .gnw-gp`);
  const id = openPictureItem;
  if (el)
    itemPictures()
      .then(m => m.snapshot(id, { col: saved.gcol[id].c, col2: h, size: 144 }))
      .then(u => {
        el.innerHTML = `<img class="gni3-im" src="${u}" alt="">`;
      })
      .catch(() => {});
  playSound('tap');
}
function prev(game) {
  if (game.kind === 'game' && game.look.g !== 'win' && !prev.raw) {
    prev.raw = 1;
    try {
      return gi3Wrap(game, prev(game));
    } finally {
      prev.raw = 0;
    }
  }
  if (game.kind === 'frame')
    return `<span class="gnw-fp" data-gnfr="${game.look}"><span class="chava">${(() => {
      try {
        return CH.mini(meId(), '');
      } catch (_) {
        return '';
      }
    })()}</span></span>`;
  if (game.kind === 'wear')
    return `<span class="gnw-wp" data-gnwo="${game.id}" role="button" tabindex="0" aria-label="See ${escapeAttribute(game.name)} and pick its color"><span class="gnw-wpi" data-gnwp="${game.id}"><i class="gnw-wsp" aria-hidden="true"></i></span><i class="gni3-b" aria-hidden="true">🎨</i></span>`;
  if (game.kind === 'cel') return `<span class="gnw-cp" data-gncel="${game.id}">${game.look}</span>`;
  if (game.kind === 'bonus')
    return `<span class="gnw-bp" title="${escapeAttribute(game.look.txt)}">${game.look.ic}</span><small class="gnw-bt">${escapeAttribute(game.look.txt)}</small>`;
  if (game.kind === 'game') {
    try {
      if (game.look.g === 'win')
        return `<span class="gnw-gp gnw-mv"><img src="items3d/moves/${game.look.d}.webp" alt="${escapeAttribute(game.name)}" loading="lazy" style="width:84px;height:84px;border-radius:14px"></span>`;
      if (window.GameItems && GameItems.IDS[game.id]) return '<span class="gnw-gp"></span>';
      if (game.look.g === 'bowl') {
        const u = bowlBallSprite((PLAYER_COLORS[meId()] || '#FF4F8B') + '|' + game.look.d).toDataURL();
        return `<span class="gnw-gp"><img src="${u}" alt=""></span>`;
      }
      const pc = PLAYER_COLORS[meId()] || '#FF4F8B';
      if (game.look.g === 'golf') {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 120;
        const ctx = canvas.getContext('2d');
        ctx.scale(120 / (GOLF_BALL_RADIUS * 2.6), 120 / (GOLF_BALL_RADIUS * 2.6));
        golfBall(ctx, GOLF_BALL_RADIUS * 1.3, GOLF_BALL_RADIUS * 1.25, meId(), 1, null, game.look.d);
        return `<span class="gnw-gp"><img src="${canvas.toDataURL()}" alt=""></span>`;
      }
      if (game.look.g === 'kart') {
        let canvas = null;
        attempt(() => (canvas = window.tintedSprite && tintedSprite('kart0', pc)));
        if (!canvas) {
          canvas = document.createElement('canvas');
          canvas.width = 160;
          canvas.height = 100;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#1A1A20';
          ctx.beginPath();
          ctx.roundRect(4, 58, 34, 40, 8);
          ctx.roundRect(122, 58, 34, 40, 8);
          ctx.fill();
          ctx.fillStyle = pc;
          ctx.beginPath();
          ctx.moveTo(20, 84);
          ctx.lineTo(14, 40);
          ctx.quadraticCurveTo(80, 18, 146, 40);
          ctx.lineTo(140, 84);
          ctx.quadraticCurveTo(80, 96, 20, 84);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(50, 40);
          ctx.quadraticCurveTo(44, 6, 66, 2);
          ctx.lineTo(94, 2);
          ctx.quadraticCurveTo(116, 6, 110, 40);
          ctx.fill();
        }
        {
          const P = window.paintKartInto(canvas, game.look.d, 'kart0');
          return `<span class="gnw-gp"><img src="${P.toDataURL()}" alt="" style="width:72px;height:auto"></span>`;
        }
      }
      if (game.look.g === 'c4')
        return `<span class="gnw-gp"><i class="c4d p1 gl-${game.look.d} gnw-c4" style="--p1c:${pc}"></i></span>`;
    } catch (error) {
      report(error);
    }
    return '<span class="gnw-gp"></span>';
  }
  if (isCh(game)) {
    const look = myLook();
    if (!look) return '<span class="gnw-chp"></span>';
    const q = { ...look, [game.look.k]: game.look.v };
    try {
      if (game.kind === 'hat') return `<span class="gnw-chp hat">${CH.svgHead(q, '', '6 -8 188 200')}</span>`;
      let sv = CH.svgFull(q, 'happy');
      if (game.kind === 'outfit') sv = sv.replace(/viewBox="[^"]*"/, 'viewBox="15 14 170 300"');
      if (game.kind === 'shoes') {
        const H = CH.vb(q, 'happy')[1] + CH.vb(q, 'happy')[0];
        sv = sv.replace(/viewBox="[^"]*"/, `viewBox="52 ${H - 44} 96 44"`);
      }
      return `<span class="gnw-chp ${game.kind}">${sv.replace(/ data-ch="live"/, ' data-ch="shop"')}</span>`;
    } catch (_) {
      return '<span class="gnw-chp"></span>';
    }
  }
  return `<span class="gnw-tp"><i class="gnw-ttl">${escapeAttribute(game.name)}</i></span>`;
}
