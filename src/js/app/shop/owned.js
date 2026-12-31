/* The shop: what a player owns, wears and can spend */
const SLOT = { cel: 'cel', frame: 'frame', title: 'title' };
const slotOf = i => (i.kind === 'game' ? 'g-' + i.look.g : i.kind === 'wear' ? 'w-' + i.look.s : SLOT[i.kind]);
const isCh = i => i.kind === 'shoes' || i.kind === 'hat' || i.kind === 'outfit';
const DEF = { shs: 0, hat: 0, top: 0 };
const escapeAttribute = s =>
  String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const meId = () => {
  return me;
};
const isPractice = () => {
  return !!practice;
};
const shopKey = () => 'gn-shop-' + meId(),
  shopSeenKey = () => 'gn-shop-seen-' + meId();
function load() {
  const char = (window.chars || {})[meId()];
  const shop = (char && char.shop) || null;
  let s2 = Saved.json(shopKey(), null);
  const own = [...new Set([...((shop && shop.own) || []), ...((s2 && s2.own) || [])])].filter(
    id => BY[id] && BY[id].price > 0,
  );
  const wear = { ...((s2 && s2.wear) || {}), ...((shop && shop.wear) || {}) };
  const gcol = { ...((s2 && s2.gcol) || {}), ...((shop && shop.gcol) || {}) };
  /* coins somebody was given: kept beside what they bought, never part of a game's result */
  const gift = Math.max(0, +(shop && shop.gift) || 0, +(s2 && s2.gift) || 0);
  return { own, wear, gcol, ...(gift && { gift }) };
}
function save(s, ch) {
  Saved.set(shopKey(), JSON.stringify(s));
  /* only onto a character that already exists, so the welcome / make-your-character steps still run for new players */
  attempt(() => {
    const char = (window.chars || {})[meId()];
    if (char && !isPractice()) store.setChar(meId(), { ...char, ...(ch || {}), shop: s });
  });
  /* the character maker is open: keep its copy in step so its Save can't undo a purchase */
  attempt(() => {
    const editor = CH.editing();
    if (editor && editor.d && document.getElementById('chx')) {
      editor.d.shop = s;
      if (ch) {
        Object.assign(editor.d, ch);
        editor.dirty = true;
      }
      CH.paint();
    }
  });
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
  const look = myLook();
  return !!look && (look[i.look.k] || 0) === i.look.v;
}
function spent(s) {
  return s.own.reduce((t, id) => t + (BY[id] ? BY[id].price : 0), 0);
}
function left() {
  const saved = load();
  return Math.max(0, W.coins() + (saved.gift || 0) - spent(saved));
}
function levelNow() {
  try {
    return window.PlayerStats.level().L || 1;
  } catch (_) {
    return 1;
  }
}
function requirementOf(shopItem) {
  if (!shopItem.un) return null;
  if (shopItem.un.lv) {
    const L = levelNow();
    return {
      ok: L >= shopItem.un.lv,
      txt: `Reach level ${shopItem.un.lv}`,
      cur: Math.min(L, shopItem.un.lv),
      max: shopItem.un.lv,
    };
  }
  const a = W.countAchievements();
  const q = a && a.list ? a.list.find(x => x.id === shopItem.un.a) : null;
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
  return i.price > 0 ? s.own.includes(i.id) : !!(requirementOf(i) || {}).ok;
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
  list: game => {
    const saved = load();
    return IT.filter(i => i.kind === 'game' && i.look.g === game && has(i, saved)).map(i => ({
      id: i.id,
      name: i.name,
    }));
  },
  cur: g => {
    const saved = load(),
      id = (saved.wear || {})['g-' + g],
      i = id && BY[id];
    return i && has(i, saved) ? id : '';
  },
  set: (g, id) => {
    const saved = load();
    saved.wear = saved.wear || {};
    saved.wear['g-' + g] = id || '';
    save(saved);
  },
  pic: (id, size) => {
    const k = gi3Pick(id);
    return itemPictures().then(m => m.snapshot(id, { col: k.c, fin: k.f, size: size || 112 }));
  },
};
