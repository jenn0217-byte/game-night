/* The shop: what a player owns, wears and can spend */
const SLOT = { cel: 'cel', frame: 'frame', title: 'title' };
const slotOf = i => (i.kind === 'game' ? 'g-' + i.look.g : i.kind === 'wear' ? 'w-' + i.look.s : SLOT[i.kind]);
const isCh = i => i.kind === 'shoes' || i.kind === 'hat' || i.kind === 'outfit';
const DEF = { shs: 0, hat: 0, top: 0 };
const esc2 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const meId = () => {
  return me;
};
const isPrac = () => {
  return !!practice;
};
const LK = () => 'gn-shop-' + meId(),
  SK = () => 'gn-shop-seen-' + meId();
function load() {
  const c = (window.chars || {})[meId()];
  const s1 = (c && c.shop) || null;
  let s2 = Saved.json(LK(), null);
  const own = [...new Set([...((s1 && s1.own) || []), ...((s2 && s2.own) || [])])].filter(
    id => BY[id] && BY[id].price > 0,
  );
  const wear = { ...((s2 && s2.wear) || {}), ...((s1 && s1.wear) || {}) };
  const gcol = { ...((s2 && s2.gcol) || {}), ...((s1 && s1.gcol) || {}) };
  return { own, wear, gcol };
}
function save(s, ch) {
  Saved.set(LK(), JSON.stringify(s));
  /* only onto a character that already exists, so the welcome / make-your-character steps still run for new players */
  try {
    const c = (window.chars || {})[meId()];
    if (c && !isPrac()) store.setChar(meId(), { ...c, ...(ch || {}), shop: s });
  } catch (e) {
    report(e);
  }
  /* the character maker is open: keep its copy in step so its Save can't undo a purchase */
  try {
    const E = CH.editing();
    if (E && E.d && document.getElementById('chx')) {
      E.d.shop = s;
      if (ch) {
        Object.assign(E.d, ch);
        E.dirty = true;
      }
      CH.paint();
    }
  } catch (e) {
    report(e);
  }
}
function hasChar() {
  return !!(window.chars || {})[meId()];
}
function myLook() {
  try {
    return CH.get(meId());
  } catch (_) {
    return null;
  }
}
function onMe(i) {
  const c = myLook();
  return !!c && (c[i.look.k] || 0) === i.look.v;
}
function spent(s) {
  return s.own.reduce((t, id) => t + (BY[id] ? BY[id].price : 0), 0);
}
function left() {
  const s = load();
  return Math.max(0, W.coins() - spent(s));
}
function lvNow() {
  try {
    return window.PlayerStats.level().L || 1;
  } catch (_) {
    return 1;
  }
}
function req(i) {
  if (!i.un) return null;
  if (i.un.lv) {
    const L = lvNow();
    return { ok: L >= i.un.lv, txt: `Reach level ${i.un.lv}`, cur: Math.min(L, i.un.lv), max: i.un.lv };
  }
  const a = W.achCalc();
  const q = a && a.list ? a.list.find(x => x.id === i.un.a) : null;
  if (!q) return { ok: false, txt: 'Earn an achievement', cur: 0, max: 1 };
  return {
    ok: q.ok,
    txt: q.secret && !q.ok ? 'Find a secret achievement' : `Earn “${q.t}”`,
    cur: q.cur,
    max: q.max,
    secret: q.secret && !q.ok,
  };
}
function has(i, s) {
  return i.price > 0 ? s.own.includes(i.id) : !!(req(i) || {}).ok;
}
/* the maker asks this: is this hat / top / shoe style a shop item you don't have yet? */
/*
 * which look player p uses in game g: '' or '|design'. Read from their saved character so both
 * phones agree; only counts if they really own it
 */
window.wornGlove = (p, g) => {
  try {
    const s = p === meId() ? load() : ((window.chars || {})[p] || {}).shop || {};
    const id = (s.wear || {})['g-' + g],
      i = id && BY[id];
    if (!i || i.kind !== 'game' || i.look.g !== g) return '';
    if (p === meId() ? !has(i, s) : i.price > 0 && !(s.own || []).includes(id)) return '';
    return '|' + i.look.d;
  } catch (_) {
    return '';
  }
};
window.ownsItem = id => {
  const i = BY[id];
  return !!i && has(i, load());
};
/* bought game items for the 'Your gear' row on game sheets */
window.GearRow = {
  list: g => {
    const s = load();
    return IT.filter(i => i.kind === 'game' && i.look.g === g && has(i, s)).map(i => ({ id: i.id, name: i.name }));
  },
  cur: g => {
    const s = load(),
      id = (s.wear || {})['g-' + g],
      i = id && BY[id];
    return i && has(i, s) ? id : '';
  },
  set: (g, id) => {
    const s = load();
    s.wear = s.wear || {};
    s.wear['g-' + g] = id || '';
    save(s);
  },
  pic: (id, size) => {
    const k = gi3Pick(id);
    return itemPictures().then(m => m.snapshot(id, { col: k.c, fin: k.f, size: size || 112 }));
  },
};
