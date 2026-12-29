/* play with anyone (one private room per pair, personal links, invites) */
const PPL = { pkey: null, person: null, rooms: [], sum: {}, reg: null, ready: false };
const rkey = () => {
  const a = new Uint8Array(18);
  crypto.getRandomValues(a);
  return btoa(String.fromCharCode(...a))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
};
function pplLoad() {
  PPL.rooms = Saved.json('gn-rooms', []);
  PPL.off = Saved.json('gn-off', {});
  PPL.pkey = Saved.get('gn-person') || null;
}
function pplSave() {
  Saved.set('gn-rooms', JSON.stringify(PPL.rooms));
  if (PPL.pkey) Saved.set('gn-person', PPL.pkey);
}
function pplAddRoom(k, seat, extra) {
  let r = PPL.rooms.find(x => x.k === k);
  if (!r) {
    r = { k, seat: seat || null };
    PPL.rooms.push(r);
  } else if (seat) r.seat = seat;
  Object.assign(r, extra || {});
  pplSave();
  return r;
}
const multi = () => !!window.firebaseTools && !practice && !!window.FAMILY_ROOM;
const appLink = h => location.origin + location.pathname + '#' + h;
/* null: there is no such record, or no answer in 9 seconds */
const docOnce = (db, path) => docAnswer(db, path).catch(() => null);
/* for a record that is changed and saved again: without an answer from the server it stops there, or what was in it would be lost */
function docAnswer(db, path) {
  return new Promise((ok, no) => {
    let done = false,
      un = null;
    const none = () => {
      if (done) return;
      done = true;
      no(new Error('No answer about ' + path));
      attempt(() => typeof un === 'function' && un());
    };
    const fin = v => {
      if (done) return;
      done = true;
      ok(v);
      attempt(() => typeof un === 'function' && un());
    };
    try {
      un = db.doc(path).onSnapshot(s => (s.exists || !s.unsure) && fin(s.exists ? s.data() : null), none);
    } catch (_) {
      none();
    }
    setTimeout(none, 9000);
  });
}
/* other rooms: a light listener each, so home can show every game with everyone */
async function pplWatch() {
  for (const r of PPL.rooms) {
    if (r.k === window.FAMILY_ROOM || PPL.sum[r.k]) continue;
    const S = (PPL.sum[r.k] = { games: [], names: {}, chars: null, ...KnownPlayers.load(r.k), seat: r.seat });
    const db = await fbDb(r.k);
    if (!db) continue;
    db.collection('games').onSnapshot(
      s => {
        if (s.unsure && !s.docs.length) return; // no answer yet, which is not the same as no games
        S.games = s.docs
          .filter(d => d.exists)
          .map(d => isArchived({ id: d.id, ...d.data(), _room: r.k }, S.seat || r.seat));
        pplRender();
      },
      () => {},
    );
    db.doc('meta/players').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d && d.names) {
          S.names = d.names;
          KnownPlayers.keep(r.k, { names: d.names, acct: d.acct || {} });
          S.acct = d.acct || {};
          if (d.same) {
            S.same = d.same;
            linkSame(r.k, d);
          }
          if (d.invite) S.invite = d.invite;
          pplRender();
        }
      },
      () => {},
    );
    db.doc('meta/chars').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d) {
          S.chars = d;
          KnownPlayers.keep(r.k, { chars: d });
          pplRender();
        }
      },
      () => {},
    );
  }
}
let pplRT = 0;
function pplRender() {
  clearTimeout(pplRT);
  pplRT = setTimeout(() => {
    if (route.screen === 'home') render();
  }, 120);
}
/* run fn as if this phone were in another room (names, seat and characters swap for a moment) */
function withRoom(k, fn) {
  if (!k || k === window.FAMILY_ROOM) return fn();
  const S = PPL.sum[k];
  if (!S) return '';
  const keep = { names, me, chars: window.chars };
  try {
    names = { ...window.defaultNames, ...S.names };
    me = S.seat || me;
    window.chars = S.chars || { [me]: keep.chars && keep.chars[keep.me] };
    return fn();
  } finally {
    names = keep.names;
    me = keep.me;
    window.chars = keep.chars;
  }
}
function pplPeople() {
  // one entry per room: who you play with there
  const out = [];
  for (const r of PPL.rooms) {
    if ((PPL.off || {})[r.k]) continue;
    const act = r.k === window.FAMILY_ROOM,
      S = act ? { games, names, chars: window.chars, seat: me } : PPL.sum[r.k];
    if (!S) continue;
    const seat = act ? me : S.seat || r.seat;
    if (!seat) continue;
    const o = seat === 'p1' ? 'p2' : 'p1';
    const gs = (act ? games : S.games).filter(g => G[g.type] && !g.archived);
    let turns = 0;
    withRoom(act ? null : r.k, () => {
      turns = gs.filter(g => g.status !== 'done' && (mmv(g) || livev(g)) && !oldgOld(g) && !oldgIsHid(g)).length;
    });
    out.push({
      k: r.k,
      act,
      seat,
      o,
      name: (S.names && S.names[o]) || r.with || (window.defaultNames || {})[o],
      u: ((act ? window.accountOwners : S.acct) || {})[o] || '',
      turns,
      games: gs,
      all: act ? games : S.games, // for the score: also what was played on the big screen
    });
  }
  /* the same person invited twice: the empty copy stays off the list */
  const played = p => p.games.filter(g => g.status === 'done').length,
    last = p => Math.max(0, ...p.games.map(g => g.updatedAt || 0)),
    best = (a, b) => !!b.u - !!a.u || played(b) - played(a) || last(b) - last(a);
  return out.filter(
    p =>
      p.u ||
      p.act ||
      played(p) ||
      now() - last(p) < OLDG_MS ||
      out.filter(x => sameName(x.name, p.name)).sort(best)[0] === p,
  );
}
function roomSwitch(k, then) {
  const r = PPL.rooms.find(x => x.k === k);
  if (!r) return;
  Visit.set('gn-active', k);
  if (r.seat) Saved.set('gn2-me', r.seat);
  Saved.set('gn-room', k);
  if (then) Visit.set('gn-then', JSON.stringify(then));
  const sp = document.createElement('div');
  sp.id = 'splash';
  sp.innerHTML =
    '<div class="splin"><p class="splbrand"><span class="d" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Lavi Games</p></div>';
  document.body.appendChild(sp);
  setTimeout(() => location.reload(), 60);
}
function pplThen() {
  let t = null;
  attempt(() => {
    t = JSON.parse(Visit.get('gn-then') || 'null');
    Visit.remove('gn-then');
  });
  if (!t) return;
  if (t.open) {
    const go2 = () => {
      if (!window.gamesOnTheWay && games.some(x => x.id === t.open)) go(t.open);
      else setTimeout(go2, 250);
    };
    setTimeout(go2, 200);
  }
  if (t.newk) {
    setTimeout(async () => {
      const k = t.newk;
      if (NOSHEET.has(k) && G[k]) await G[k].start();
      else openModal('new-' + k);
    }, 400);
  }
  if (t.tab) {
    setTab(t.tab);
    render();
  }
}
/* this phone's own name (its person record, else its first room) */
async function openMyName() {
  if (PPL.pkey) {
    const d = await fbDb(PPL.pkey);
    const P = d && (await docOnce(d, 'meta/me'));
    if (P && P.name) return P.name;
  }
  const r = PPL.rooms.find(x => x.seat);
  if (!r) return '';
  const d = await fbDb(r.k);
  const P = d && (await docOnce(d, 'meta/players'));
  return (P && P.names && P.names[r.seat]) || '';
}
/* a link made for a different name asks before adding those games to this phone's person */
function openMergeQuestion(their, mine) {
  return new Promise(ok => {
    const w = document.createElement('div');
    w.id = 'gnask';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    w.style.cssText =
      'position:fixed;inset:0;z-index:2147483000;background:rgba(10,12,20,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px';
    const e = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    w.innerHTML = `<div style="background:#fff;color:#1c1c22;border-radius:22px;padding:22px 20px calc(18px + env(safe-area-inset-bottom));max-width:420px;width:100%;font:16px/1.4 system-ui,-apple-system,sans-serif"><h2 style="margin:0 0 8px;font-size:21px">This link is for ${e(their)}</h2><p style="margin:0 0 16px;color:#555">This phone plays as ${e(mine)}. Are you ${e(their)}? If you say yes, these games are added for ${e(mine)}. This phone stays ${e(mine)} either way.</p><button data-a="y" style="display:block;width:100%;min-height:48px;border:0;border-radius:14px;background:#1c1c22;color:#fff;font:600 16px system-ui;margin-bottom:8px">Yes, that’s me</button><button data-a="n" style="display:block;width:100%;min-height:48px;border:0;border-radius:14px;background:#eee;color:#1c1c22;font:600 16px system-ui">No, it’s for someone else</button></div>`;
    w.addEventListener('click', ev => {
      const b = ev.target.closest('[data-a]');
      if (!b) return;
      w.remove();
      if (b.dataset.a === 'n') setTimeout(() => toast('Send that link to ' + their + '.'), 1200);
      ok(b.dataset.a === 'y');
    });
    document.body.appendChild(w);
  });
}
/* 1+2: write the merged rooms to the person record, carry my name + character into the new room */
async function openPinSheet() {
  if (!multi() || !me) return;
  try {
    const pk = await pplMine();
    if (pk && location.hash !== '#p=' + pk)
      history.replaceState(null, '', location.pathname + location.search + '#p=' + pk);
  } catch (e) {
    report(e);
  }
}
async function openMerge() {
  const M = window.openSeatMerge;
  if (!M) return;
  window.openSeatMerge = null;
  try {
    if (M.add.length) {
      const db = await fbDb(M.into);
      const P = await docAnswer(db, 'meta/me');
      const rooms = ((P && P.rooms) || []).filter(x => !M.add.some(a => a.k === x.k));
      M.add.forEach(a => rooms.push(a));
      await db.doc('meta/me').update({ rooms });
    }
  } catch (e) {
    report(e);
  }
  const C = M.carry;
  if (!C) return;
  try {
    const od = await fbDb(C.from.k);
    const ch = await docOnce(od, 'meta/chars'),
      pl = await docOnce(od, 'meta/players');
    const look = ch && ch[C.from.seat],
      nmv = pl && pl.names && pl.names[C.from.seat];
    for (const t of C.to) {
      let k = 'gn-carry-' + t.k;
      if (Saved.get(k)) continue;
      Saved.set(k, '1');
      const nd = await fbDb(t.k);
      if (!nd) continue;
      if (look) await nd.doc('meta/chars').update({ [t.seat]: look });
      if (nmv) await nd.doc('meta/players').update({ names: { [t.seat]: nmv } });
    }
  } catch (e) {
    report(e);
  }
}
