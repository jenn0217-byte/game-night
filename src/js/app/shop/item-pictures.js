/* The shop: the picture of each item */
const GI3IMG = {};
/* ready <img> of item id in colour c + finish f (null while it loads); playerItemPicture: same for what player p uses in game g */
window.itemPicture = (id, c, f, o) => {
  o = o || {};
  const key = [id, c, f, o.size || 192, o.yaw, o.pitch, !!o.noTee].join('|');
  const e = GI3IMG[key];
  if (e) return e.ok ? e.img : null;
  const im = new Image(),
    en = (GI3IMG[key] = { img: im, ok: false });
  im.onload = () => {
    en.ok = true;
    try {
      (o.done || undefined || (() => {}))(id);
    } catch (e) {
      report(e);
    }
  };
  itemPictures()
    .then(m => m.snapshot(id, { col: c, fin: f, size: o.size || 192, yaw: o.yaw, pitch: o.pitch, noTee: o.noTee }))
    .then(u => fetch(u))
    .then(r => r.blob())
    .then(b => {
      im.src = URL.createObjectURL(b);
    })
    .catch(e => console.warn('items3d', e));
  return null;
};
window.playerItemPicture = (p, g, o) => {
  try {
    const k = wornGlove3d(p, g);
    if (!k) return null;
    let c = k.c;
    /*
     * both players' pieces share the screen here: a pick too close to the other player's colour
     * falls back to your own colour
     */
    if (g !== 'kart' && !GI3FX.has(k.id)) {
      const q = p === 'p1' ? 'p2' : 'p1',
        h = x => {
          x = String(x || '').replace('#', '');
          return [0, 2, 4].map(i => parseInt(x.substr(i, 2), 16) || 0);
        },
        A = h(c),
        B = h(PCOL[q]);
      if (PCOL[q] && Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) < 110) c = PCOL[p] || c;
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
    return { id, d: d.slice(1), c: k.c || PCOL[p] || '#FF4F8B', f: k.f || (GI3FX.has(id) ? 'metallic' : 'glossy') };
  } catch (_) {
    return null;
  }
};
W.addItems = arr => {
  (arr || []).forEach(a => {
    const i = Array.isArray(a) ? { id: a[0], kind: a[1], name: a[2], price: a[3], look: a[4], un: a[5] || null } : a;
    if (!i || !i.id || BY[i.id]) return;
    IT.push(i);
    BY[i.id] = i;
  });
};
window.isLockedItem = (k, v) => {
  const i = IT.find(x => isCh(x) && x.look.k === k && x.look.v === v);
  if (!i) return false;
  return !has(i, load());
};
function worn(kind) {
  const s = load();
  const id = s.wear[SLOT[kind]];
  const i = id && BY[id];
  return i && has(i, s) ? i : null;
}
/* new free unlocks get a NEW tag until you open the shop */
function freshIds() {
  let seen = Saved.json(SK(), []);
  return IT.filter(i => i.un && (req(i) || {}).ok && !seen.includes(i.id)).map(i => i.id);
}
function markSeen() {
  try {
    Saved.set(SK(), JSON.stringify(IT.filter(i => i.un && (req(i) || {}).ok).map(i => i.id)));
  } catch (e) {
    report(e);
  }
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
const GI3FX = new Set(['gb-gold', 'gg-gold', 'gc-gold', 'gk-gold']);
window.itemPictures = () =>
  window.items3dModule ||
  (window.items3dModule = import('./items3d/gnitems3d.js').then(async m => {
    await m.init({ r3: new URL('./items3d/r3/', location.href).href });
    return m;
  }));
{
  const g0 = window.itemPictures;
  window.itemPictures = () =>
    g0()
      .catch(e => {
        console.warn('items3d', e);
        return {};
      })
      .then(m => (window.GameItems ? GameItems.wrapI3(m) : m));
}
function gi3Pick(id) {
  const k = (load().gcol || {})[id] || {};
  return {
    c: k.c || PCOL[meId()] || '#FF4F8B',
    f: k.f || (GI3FX.has(id) ? 'metallic' : 'glossy'),
    h: k.h || '#202228',
  };
}
try {
  window.GameItems && (GameItems.col2Of = id => gi3Pick(id).h);
} catch (e) {
  report(e);
}
function gi3Wrap(i, h) {
  return `<span class="gnw-gi3" data-gni3="${i.id}" role="button" tabindex="0" aria-label="See ${esc2(i.name)} in 3D and pick its color">${h}<i class="gni3-b" aria-hidden="true">🎨</i></span>`;
}
let gi3dt = null,
  gi3v = null;
function gi3Sheet() {
  const i = BY[gi3dt];
  if (!i) return '';
  const s = load(),
    k = gi3Pick(i.id),
    own = has(i, s),
    fx = GI3FX.has(i.id);
  const me = PCOL[meId()] || '#FF4F8B';
  const pal = [me, ...GI3PAL.filter(c => c.toLowerCase() !== me.toLowerCase())];
  return `<div class="gni3-dt" role="dialog" aria-label="${esc2(i.name)}"><button class="gnw-x gni3-x" data-gni3x="1" aria-label="Close">✕</button>
      <canvas class="gni3-cv" role="img" aria-label="${esc2(i.name)}"></canvas>
      ${fx ? '' : `<h4>${i.look && i.look.g === 'putt' ? 'Head color' : 'Color'}</h4><div class="gni3-sw">${pal.map((c, n) => `<button class="gni3-c${c.toLowerCase() === k.c.toLowerCase() ? ' on' : ''}" data-gni3c="${c}" style="--c:${c}" aria-label="${n ? 'Color ' + c : 'Your color'}">${n ? '' : '<i>you</i>'}</button>`).join('')}</div>`}
      ${window.GameItems && GameItems.IDS[i.id] ? (i.look.g === 'putt' ? `<h4>Grip color</h4><div class="gni3-sw">${['#202228', ...pal].map((c, n) => `<button class="gni3-c${c.toLowerCase() === k.h.toLowerCase() ? ' on' : ''}" data-gni3h="${c}" style="--c:${c}" aria-label="Grip color ${c}"></button>`).join('')}</div>` : '') : `<h4>Finish</h4><div class="gni3-fn">${GI3FIN.map(([f, n]) => `<button class="gni3-f${f === k.f ? ' on' : ''}" data-gni3f="${f}">${n}</button>`).join('')}</div>`}
      <p class="gnw-sub">${own ? 'Colors and finishes are free. Your pick shows in the game.' : 'Try any color. Once it’s yours, every color and finish is free.'}</p>
      <div class="gni3-card">${card(i, s, [])}</div></div>`;
}
function gi3After() {
  if (!ov) return;

  if (gi3v) {
    gi3v.dispose();
    gi3v = null;
  }
  if (gi3dt) {
    const w = document.createElement('div');
    w.className = 'gni3-wrap';
    w.innerHTML = gi3Sheet();
    ov.querySelector('.gnw-sh').appendChild(w);
    const cv = w.querySelector('.gni3-cv'),
      k = gi3Pick(gi3dt);
    itemPictures()
      .then(m => {
        if (!cv.isConnected) return;
        gi3v = m.view(cv, gi3dt, { col: k.c, fin: k.f });
      })
      .catch(e => {
        console.warn('items3d', e);
        cv.replaceWith(
          Object.assign(document.createElement('div'), { className: 'gni3-fb', innerHTML: prev(BY[gi3dt]) }),
        );
      });
  }
  const els = [...ov.querySelectorAll('[data-gni3]')];
  if (!els.length) return;
  itemPictures()
    .then(async m => {
      for (const el of els) {
        if (!el.isConnected) continue;
        const id = el.dataset.gni3,
          k = gi3Pick(id);
        try {
          const u = await m.snapshot(id, { col: k.c, fin: k.f, size: 144 });
          const g = el.querySelector('.gnw-gp');
          if (g) g.innerHTML = `<img class="gni3-im" src="${u}" alt="">`;
        } catch (e) {
          console.warn('items3d', id, e);
        }
      }
    })
    .catch(e => console.warn('items3d', e));
}
function gi3Set(c, f) {
  const s = load();
  s.gcol = s.gcol || {};
  const k = gi3Pick(gi3dt);
  s.gcol[gi3dt] = Object.assign({}, s.gcol[gi3dt] || {}, { c: c || k.c, f: f || k.f });
  save(s);
  if (gi3v) gi3v.set(s.gcol[gi3dt].c, s.gcol[gi3dt].f);
  const dt = ov && ov.querySelector('.gni3-dt');
  if (!dt) return;
  dt.querySelectorAll('[data-gni3c]').forEach(b => b.classList.toggle('on', b.dataset.gni3c === s.gcol[gi3dt].c));
  dt.querySelectorAll('[data-gni3f]').forEach(b => b.classList.toggle('on', b.dataset.gni3f === s.gcol[gi3dt].f));
  const el = ov.querySelector(`.gnw-sbody [data-gni3="${gi3dt}"] .gnw-gp`);
  const id = gi3dt;
  if (el)
    itemPictures()
      .then(m => m.snapshot(id, { col: s.gcol[id].c, fin: s.gcol[id].f, size: 144 }))
      .then(u => {
        el.innerHTML = `<img class="gni3-im" src="${u}" alt="">`;
      })
      .catch(() => {});
  gnSfx('tap');
}
function gi3Grip(h) {
  const s = load();
  s.gcol = s.gcol || {};
  const k = gi3Pick(gi3dt);
  s.gcol[gi3dt] = Object.assign({ c: k.c, f: k.f }, s.gcol[gi3dt] || {}, { h });
  save(s);
  if (gi3v) gi3v.set(null, null, h);
  const dt = ov && ov.querySelector('.gni3-dt');
  if (dt) dt.querySelectorAll('[data-gni3h]').forEach(b => b.classList.toggle('on', b.dataset.gni3h === h));
  const el = ov && ov.querySelector(`.gnw-sbody [data-gni3="${gi3dt}"] .gnw-gp`);
  const id = gi3dt;
  if (el)
    itemPictures()
      .then(m => m.snapshot(id, { col: s.gcol[id].c, col2: h, size: 144 }))
      .then(u => {
        el.innerHTML = `<img class="gni3-im" src="${u}" alt="">`;
      })
      .catch(() => {});
  gnSfx('tap');
}
function prev(i) {
  if (i.kind === 'game' && i.look.g !== 'win' && !prev.raw) {
    prev.raw = 1;
    try {
      return gi3Wrap(i, prev(i));
    } finally {
      prev.raw = 0;
    }
  }
  if (i.kind === 'frame')
    return `<span class="gnw-fp" data-gnfr="${i.look}"><span class="chava">${(() => {
      try {
        return CH.mini(meId(), '');
      } catch (_) {
        return '';
      }
    })()}</span></span>`;
  if (i.kind === 'wear')
    return `<span class="gnw-wp" data-gnwo="${i.id}" role="button" tabindex="0" aria-label="See ${esc2(i.name)} and pick its color"><span class="gnw-wpi" data-gnwp="${i.id}"><i class="gnw-wsp" aria-hidden="true"></i></span><i class="gni3-b" aria-hidden="true">🎨</i></span>`;
  if (i.kind === 'cel') return `<span class="gnw-cp" data-gncel="${i.id}">${i.look}</span>`;
  if (i.kind === 'bonus')
    return `<span class="gnw-bp" title="${esc2(i.look.txt)}">${i.look.ic}</span><small class="gnw-bt">${esc2(i.look.txt)}</small>`;
  if (i.kind === 'game') {
    try {
      if (i.look.g === 'win')
        return `<span class="gnw-gp gnw-mv"><img src="items3d/moves/${i.look.d}.gif" alt="${esc2(i.name)}" loading="lazy" style="width:84px;height:84px;border-radius:14px"></span>`;
      if (window.GameItems && GameItems.IDS[i.id]) return '<span class="gnw-gp"></span>';
      if (i.look.g === 'bowl') {
        const u = bowlBallSprite((PCOL[meId()] || '#FF4F8B') + '|' + i.look.d).toDataURL();
        return `<span class="gnw-gp"><img src="${u}" alt=""></span>`;
      }
      const pc = PCOL[meId()] || '#FF4F8B';
      if (i.look.g === 'golf') {
        const cv = document.createElement('canvas');
        cv.width = cv.height = 120;
        const c = cv.getContext('2d');
        c.scale(120 / (GOLF_BR * 2.6), 120 / (GOLF_BR * 2.6));
        golfBall(c, GOLF_BR * 1.3, GOLF_BR * 1.25, meId(), 1, null, i.look.d);
        return `<span class="gnw-gp"><img src="${cv.toDataURL()}" alt=""></span>`;
      }
      if (i.look.g === 'kart') {
        let T = null;
        try {
          T = window.tintedSprite && tintedSprite('kart0', pc);
        } catch (e) {
          report(e);
        }
        if (!T) {
          T = document.createElement('canvas');
          T.width = 160;
          T.height = 100;
          const q = T.getContext('2d');
          q.fillStyle = '#1A1A20';
          q.beginPath();
          q.roundRect(4, 58, 34, 40, 8);
          q.roundRect(122, 58, 34, 40, 8);
          q.fill();
          q.fillStyle = pc;
          q.beginPath();
          q.moveTo(20, 84);
          q.lineTo(14, 40);
          q.quadraticCurveTo(80, 18, 146, 40);
          q.lineTo(140, 84);
          q.quadraticCurveTo(80, 96, 20, 84);
          q.fill();
          q.beginPath();
          q.moveTo(50, 40);
          q.quadraticCurveTo(44, 6, 66, 2);
          q.lineTo(94, 2);
          q.quadraticCurveTo(116, 6, 110, 40);
          q.fill();
        }
        {
          const P = window.paintKartInto(T, i.look.d, 'kart0');
          return `<span class="gnw-gp"><img src="${P.toDataURL()}" alt="" style="width:72px;height:auto"></span>`;
        }
      }
      if (i.look.g === 'c4')
        return `<span class="gnw-gp"><i class="c4d p1 gl-${i.look.d} gnw-c4" style="--p1c:${pc}"></i></span>`;
    } catch (e) {
      report(e);
    }
    return '<span class="gnw-gp"></span>';
  }
  if (isCh(i)) {
    const c = myLook();
    if (!c) return '<span class="gnw-chp"></span>';
    const q = { ...c, [i.look.k]: i.look.v };
    try {
      if (i.kind === 'hat') return `<span class="gnw-chp hat">${CH.svgHead(q, '', '6 -8 188 200')}</span>`;
      let sv = CH.svgFull(q, 'happy');
      if (i.kind === 'outfit') sv = sv.replace(/viewBox="[^"]*"/, 'viewBox="15 14 170 300"');
      if (i.kind === 'shoes') {
        const H = CH.vb(q, 'happy')[1] + CH.vb(q, 'happy')[0];
        sv = sv.replace(/viewBox="[^"]*"/, `viewBox="52 ${H - 44} 96 44"`);
      }
      return `<span class="gnw-chp ${i.kind}">${sv.replace(/ data-ch="live"/, ' data-ch="shop"')}</span>`;
    } catch (_) {
      return '<span class="gnw-chp"></span>';
    }
  }
  return `<span class="gnw-tp"><i class="gnw-ttl">${esc2(i.name)}</i></span>`;
}
