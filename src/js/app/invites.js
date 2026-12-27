/*
 * 7: easier invites. One sheet: their name, Share invite (phone share sheet), Copy link, and a QR
 * code for someone nearby. The link is made while they type, so Share opens straight from the tap.
 */
const INV = { res: null, busy: null, name: '', t: 0 };
function invQR(link) {
  try {
    const q = qrcode(0, 'M');
    q.addData(link);
    q.make();
    return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  } catch (_) {
    return '';
  }
}
function invRename(r, name) {
  r.name = name;
  (async () => {
    try {
      const db = await fbDb(r.k);
      await db.doc('meta/players').update({ names: { p2: name } });
      const pk = (r.link.match(/p=([\w-]+)/) || [])[1];
      if (pk) {
        const pd = await fbDb(pk);
        await pd.doc('meta/me').update({ name });
      }
      const rr = PPL.rooms.find(x => x.k === r.k);
      if (rr) {
        rr.with = name;
        pplSave();
      }
      pplRegAdd(r.k, nameOf(me), name);
    } catch (e) {
      report(e);
    }
  })();
}
function invEnsure(name) {
  name = (name || '').trim().slice(0, 16);
  if (!name) return null;
  if (INV.res) {
    if (INV.res.name !== name) invRename(INV.res, name);
    return INV.res;
  }
  if (!INV.busy)
    INV.busy = pplInvite(name).then(
      r => {
        INV.busy = null;
        if (r) {
          INV.res = r;
          const v = ((document.getElementById('inv-name') || {}).value || '').trim().slice(0, 16);
          if (v && v !== r.name) invRename(r, v);
        }
        invPaint();
        return r;
      },
      () => {
        INV.busy = null;
        return null;
      },
    );
  return INV.busy;
}
function invQrBox() {
  const r = INV.res;
  if (!r) return `<div class="invqe">${INV.busy ? 'Making their invite…' : 'Their QR code shows here'}</div>`;
  return `<div class="invqi" role="img" aria-label="QR code for ${esc(r.name)}’s invite">${invQR(r.link)}</div><small>Next to you? They scan this with their camera.</small>`;
}
function invPaint() {
  const q = document.getElementById('invq');
  if (q) q.innerHTML = invQrBox();
  const b = document.querySelector('[data-act="inv-share2"]');
  if (b) b.classList.toggle('wait', !!INV.busy && !INV.res);
}
function invHtml() {
  return `<h2>Invite someone</h2><p class="mnote">You get your own games with them. Type their name, then send it by text or let them scan it.</p>
<label class="f"><span>Their name</span><input type="text" id="inv-name" maxlength="16" placeholder="Mom" autocomplete="off" enterkeyhint="send" value="${esc(INV.name || '')}"></label>
<div class="invq" id="invq">${invQrBox()}</div>
<button class="btn invsh" data-act="inv-share2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>Share invite</button>
<div class="row"><button class="btn ghost" data-act="inv-copy">Copy link</button><button class="btn ghost" data-act="close">Done</button></div>
<p class="pfine invfine">The link signs them in as them, so send it only to them.</p>`;
}
function invReset() {
  INV.res = null;
  INV.busy = null;
  INV.name = '';
  clearTimeout(INV.t);
}
document.addEventListener('input', e => {
  if (!e.target || e.target.id !== 'inv-name') return;
  INV.name = e.target.value;
  clearTimeout(INV.t);
  if (INV.res) {
    if (INV.name.trim()) INV.t = setTimeout(() => invEnsure(INV.name), 500);
    return;
  }
  if (INV.name.trim())
    INV.t = setTimeout(() => {
      invEnsure(INV.name);
      invPaint();
    }, 600);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target && e.target.id === 'inv-name') {
    e.preventDefault();
    const b = document.querySelector('[data-act="inv-share2"]');
    b && b.click();
  }
});
async function invGet() {
  const v = ((document.getElementById('inv-name') || {}).value || '').trim();
  if (!v) {
    toast('Type their name first');
    const i = document.getElementById('inv-name');
    i && i.focus();
    return { r: null };
  }
  const ready = !!INV.res;
  const r = ready ? invEnsure(v) : await invEnsure(v);
  return { r, ready };
}
async function invShare() {
  const { r, ready } = await invGet();
  if (!r) return;
  const text = `${nameOf(me)} invited you to Lavi Games. Tap to play:`;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Lavi Games', text, url: r.link });
      pplRender();
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (!ready) {
        toast('Invite ready. Tap Share invite again.');
        return;
      }
    }
  }
  await invCopy();
}
async function invCopy() {
  const { r } = await invGet();
  if (!r) return;
  try {
    await navigator.clipboard.writeText(r.link);
    toast('Link copied. Paste it in a text to ' + r.name);
  } catch (_) {
    ui.showLink = r.link;
    toast('Copy the link from the People tab');
    closeModal();
    setTab('people');
    render();
  }
}

function pplReg() {
  return PPL.reg || (window.GN_ROOM ? 'reg-' + window.GN_ROOM : null);
}
async function pplRegAdd(k, a, b) {
  try {
    const reg = pplReg();
    if (!reg) return;
    const db = await fbDb(reg);
    await db.doc('meta/rooms').update({ rooms: { [k]: { a, b, at: now() } } });
  } catch (e) {
    report(e);
  }
}
/* my own person record, made the first time it's needed */
async function pplMine() {
  if (PPL.pkey && PPL.person) return PPL.pkey;
  if (PPL.pkey) {
    /* 8 merge, never overwrite */ const pk = PPL.pkey,
      db = await fbDb(pk);
    const P = (await docOnce(db, 'meta/me')) || {};
    const rooms = (P.rooms || []).slice();
    PPL.rooms
      .filter(r => r.seat)
      .forEach(r => {
        if (!rooms.some(x => x.k === r.k)) rooms.push({ k: r.k, seat: r.seat });
      });
    const name = P.name || nameOf(me);
    await db.doc('meta/me').update({ name, rooms, reg: P.reg || pplReg(), at: now() });
    PPL.person = { name, rooms };
    pplSave();
    return pk;
  }
  const pk = rkey();
  const rooms = PPL.rooms.filter(r => r.seat).map(r => ({ k: r.k, seat: r.seat }));
  const db = await fbDb(pk);
  await db.doc('meta/me').set({ name: nameOf(me), rooms, reg: pplReg(), at: now() });
  PPL.pkey = pk;
  PPL.person = { name: nameOf(me), rooms };
  pplSave();
  return pk;
}
/* What the Back button and other files in app/ may ask of the app */
window.LaviNav = {
  at: () => ({ screen: route.screen, tab: homeTab, modal: $('#modal').hidden ? null : ui.modal }),
  closeSheet: () => closeModal(),
  home() {
    route = { screen: 'home', id: null };
    setTab('play');
    render();
    scrollTo(0, 0);
  },
};

/* What the join screens (join/join.js) may ask of the app */
const gnJoinApp = {
  name: () => (gnJoinApp._new && PPL.person && PPL.person.name) || names[me] || '',
  by: () => gnJoinApp._by || '',
  toast: text => toast(text),
  isNew: () => !!gnJoinApp._new,
  done() {
    gnJoinApp._new = 0;
    try {
      if (ui.tour) localStorage.setItem('gn-tour-' + ui.tour.pk, '1');
      localStorage.setItem(gnWelKey(), '1');
    } catch (e) {
      report(e);
    }
    ui.tour = ui.tourPending = null;
    tourPaint();
    render();
  },
  setLook(look, openEditor) {
    store.setChar(me, { ...CH.get(me), c3: look });
    CH.preload();
    route = { screen: openEditor ? 'chars' : 'home', id: null };
    homeTab = 'play';
    render();
    scrollTo(0, 0);
  },
  redraw() {
    if (route.screen === 'home') render();
  },
  /* is there already a room with this username in it? */
  playsWith: async username => {
    for (const room of PPL.rooms) {
      const players = await docOnce(await fbDb(room.k), 'meta/players');
      if (players && players.acct && players.acct[room.seat === 'p1' ? 'p2' : 'p1'] === username) return true;
    }
    return false;
  },
  /* a room key for a new friend; it only opens once they say yes */
  async newFriendKey(username) {
    const mine = await pplMine(),
      key = rkey(),
      db = await fbDb(key);
    await db.doc('meta/players').set({
      names: { p1: nameOf(me), p2: username },
      acct: { p1: LaviAcct.me().u, p2: username },
      reg: pplReg(),
      by: nameOf(me),
      at: now(),
    });
    const look = window.chars && window.chars[me];
    if (look) await db.doc('meta/chars').set({ p1: look });
    await (await fbDb(mine)).doc('meta/me').update({ pend: { [key]: username } });
    return key;
  },
  async gotYes(friend) {
    const db = await fbDb(await pplMine()),
      person = await docOnce(db, 'meta/me');
    if (!person || !person.pend || person.pend[friend.room] !== friend.u) return false;
    pplAddRoom(friend.room, 'p1', { with: friend.name, pl: 1 });
    await pplPersonAddRoom(friend.room, 'p1');
    await db.doc('meta/me').update({ pend: { [friend.room]: null } });
    pplWatch();
    render();
    return true;
  },
  async accept(friend) {
    const db = await fbDb(friend.room),
      look = window.chars && window.chars[me];
    await db.doc('meta/players').update({ names: { p2: nameOf(me) }, acct: { p2: LaviAcct.me().u } });
    if (look) await db.doc('meta/chars').update({ p2: look });
    pplAddRoom(friend.room, 'p2', { with: friend.name, pl: 1 });
    await pplPersonAddRoom(friend.room, 'p2');
    pplWatch();
    render();
  },
  async setName(name) {
    names = { ...names, [me]: name.slice(0, 16) };
    await store.setNames(names);
    if (PPL.person) PPL.person.name = name;
    render();
  },
  /* a new secret key for this player: the old invite link stops working once the account exists */
  async newKey(username) {
    const mine = await pplMine(),
      person = (await docOnce(await fbDb(mine), 'meta/me')) || {},
      key = rkey();
    await (await fbDb(key)).doc('meta/me').set({ ...person, name: nameOf(me), acct: username, at: now() });
    return key;
  },
  async retire(key, username) {
    const old = PPL.pkey,
      person = (await docOnce(await fbDb(key), 'meta/me')) || {};
    PPL.pkey = key;
    PPL.person = { name: nameOf(me), rooms: person.rooms || [] };
    pplSave();
    for (const room of person.rooms || []) {
      try {
        await (
          await fbDb(room.k)
        )
          .doc('meta/players')
          .update({ invite: { [room.seat]: null }, acct: { [room.seat]: username } });
      } catch (e) {
        report(e);
      }
    }
    if (old && old !== key) await (await fbDb(old)).doc('meta/me').set({ name: '', rooms: [], gone: 1, at: now() });
  },
  /* logging in from an invite: the invite's games move into the account */
  async moveInvite(key) {
    const invite = PPL.pkey;
    if (!invite || invite === key) return;
    const db = await fbDb(key),
      person = (await docOnce(db, 'meta/me')) || {},
      rooms = (person.rooms || []).slice();
    const moving = PPL.rooms.filter(r => r.seat && !rooms.some(x => x.k === r.k));
    if (moving.length)
      await db
        .doc('meta/me')
        .update({ rooms: rooms.concat(moving.map(r => ({ k: r.k, seat: r.seat, with: r.with || '' }))) });
    for (const room of moving) {
      try {
        await (await fbDb(room.k)).doc('meta/players').update({
          names: { [room.seat]: person.name || nameOf(me) },
          invite: { [room.seat]: null },
          acct: { [room.seat]: person.acct || '' },
        });
      } catch (e) {
        report(e);
      }
    }
  },
};

async function pplPersonAddRoom(k, seat) {
  if (!PPL.pkey) return;
  try {
    const db = await fbDb(PPL.pkey);
    const P = await docOnce(db, 'meta/me');
    const rooms = ((P && P.rooms) || []).filter(x => x.k !== k);
    rooms.push({ k, seat });
    await db.doc('meta/me').update({ rooms });
  } catch (e) {
    report(e);
  }
}
/* invite: a fresh room where I'm pink (p1) and they're blue (p2), plus their own sign-in link */
async function pplInvite(theirName) {
  theirName = (theirName || '').trim().slice(0, 16);
  if (!theirName) {
    toast('Type their name first');
    return null;
  }
  const k = rkey(),
    pk = rkey(),
    myName = nameOf(me),
    db = await fbDb(k),
    pdb = await fbDb(pk);
  if (!db || !pdb) {
    toast('Couldn’t reach the game server. Try again.');
    return null;
  }
  await db
    .doc('meta/players')
    .set({ names: { p1: myName, p2: theirName }, invite: { p2: pk }, reg: pplReg(), by: myName, at: now() });
  try {
    const mine = window.chars && window.chars[me],
      base = CH.get('zz'),
      R = x => x[Math.floor(Math.random() * x.length)],
      theirs = {
        ...base,
        skin: R([1, 3, 4, 6, 8]),
        hc: R([0, 1, 2, 3, 6]),
        hb: R([1, 2, 3, 4, 5]),
        top: R([0, 1, 5, 6]),
        tc: R([4, 6, 8, 9, 10]),
        gl: 0,
      };
    await db.doc('meta/chars').set(mine ? { p1: mine, p2: theirs } : { p2: theirs });
  } catch (e) {
    report(e);
  }
  await pdb
    .doc('meta/me')
    .set({ name: theirName, rooms: [{ k, seat: 'p2', with: myName }], by: myName, reg: pplReg(), at: now() });
  pplAddRoom(k, 'p1', { with: theirName, pl: 1 });
  pplPersonAddRoom(k, 'p1');
  pplRegAdd(k, myName, theirName);
  pplWatch();
  return { k, link: appLink('p=' + pk), name: theirName };
}
async function pplLinkFor(k) {
  /* their personal link for a room; made on demand for older rooms */ const act = k === window.GN_ROOM,
    S = act ? null : PPL.sum[k],
    seat = act ? me : S && S.seat,
    o = seat === 'p1' ? 'p2' : 'p1';
  const db = await fbDb(k);
  const P = (await docOnce(db, 'meta/players')) || {};
  let pk = P.invite && P.invite[o];
  const theirName = (P.names && P.names[o]) || (act ? nameOf(o) : 'Friend');
  if (!pk) {
    pk = rkey();
    const pdb = await fbDb(pk);
    await pdb.doc('meta/me').set({
      name: theirName,
      rooms: [{ k, seat: o, with: nameOf(seat) }],
      by: nameOf(seat),
      reg: pplReg(),
      at: now(),
    });
    await db.doc('meta/players').update({ invite: { [o]: pk } });
  }
  return { link: appLink('p=' + pk), name: theirName, pk, o };
}
async function pplResetLink(k) {
  const db = await fbDb(k);
  const P = (await docOnce(db, 'meta/players')) || {};
  const act = k === window.GN_ROOM,
    seat = act ? me : PPL.sum[k] && PPL.sum[k].seat,
    o = seat === 'p1' ? 'p2' : 'p1';
  const old = P.invite && P.invite[o];
  if (old) {
    try {
      const od = await fbDb(old);
      await od.doc('meta/me').set({ name: '', rooms: [], gone: 1, at: now() });
    } catch (e) {
      report(e);
    }
  }
  await db.doc('meta/players').update({ invite: { [o]: null } });
  return pplLinkFor(k);
}
async function pplShare(link, name) {
  const text = `${nameOf(me)} invited you to Lavi Games. Tap to play:`;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Lavi Games', text, url: link });
      return 'shared';
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'cancel';
  }
  try {
    await navigator.clipboard.writeText(link);
    toast('Link copied. Paste it in a text to ' + name);
    return 'copied';
  } catch (_) {
    ui.showLink = link;
    render();
    return 'show';
  }
}
/* 6-digit code to sign in on another phone */
const codeDoc = c => 'signin-code-' + c + '-game-night';
async function pplCode() {
  const pk = await pplMine();
  const c = String(Math.floor(100000 + Math.random() * 900000));
  const db = await fbDb(codeDoc(c));
  await db.doc('meta/me').set({ pkey: pk, exp: now() + 15 * 60000 });
  ui.code = { c, exp: now() + 15 * 60000 };
  render();
}
async function pplUseCode(c) {
  c = (c || '').replace(/\D/g, '');
  if (c.length !== 6) {
    toast('Codes are 6 numbers');
    return;
  }
  const db = await fbDb(codeDoc(c));
  const d = db && (await docOnce(db, 'meta/me'));
  if (!d || !d.pkey || (d.exp || 0) < now()) {
    toast('That code didn’t work or has run out. Make a new one.');
    return;
  }
  try {
    await db.doc('meta/me').set({ used: 1, exp: 0 });
  } catch (e) {
    report(e);
  }
  /* 4 one-use */ location.hash = 'p=' + d.pkey;
  location.reload();
}
function viewPeople() {
  if (!multi())
    return `<div class="caught"><b>People</b><span>Open Lavi Games from your link to invite people.</span></div>`;
  const P = pplPeople();
  let h = `<div class="pphead"><span class="ppme">${ava(me)}</span><div><b>${nm(me)}</b><small>That's you on this phone</small></div><button class="btn ghost" data-act="chars">Character</button></div>`;
  h += `<button class="pinv" data-act="invite"><span>+</span><div><b>Invite someone</b><small>They tap your link and make an account.</small></div></button>`;
  if (window.LaviJoin) h += LaviJoin.people();
  h += `<h2 class="hs">Your people <span class="ct">${P.length}</span></h2><div class="plist">${P.map(p => {
    const rec = { w: 0, l: 0, t: 0 };
    p.games.forEach(g => {
      if (g.status === 'done') {
        if (g.winner === p.seat) rec.w++;
        else if (g.winner === p.o) rec.l++;
        else if (g.winner === 'tie') rec.t++;
      }
    });
    return `<div class="prow"><span class="pc">${withRoom(p.act ? null : p.k, () => ava(p.o))}</span><div class="ptx"><b>${esc(p.name)}</b><small>${p.u ? esc(p.u) + ' · ' : ''}${p.games.filter(g => g.status !== 'done' && !oldgIsHid(g) && now() - (g.updatedAt || g.createdAt || 0) <= OLDG_MS).length} going · you ${rec.w}–${rec.l}${rec.t ? ` · ${rec.t} tie${rec.t > 1 ? 's' : ''}` : ''}</small></div>${p.u ? '' : `<button class="btn ghost sm" data-act="plink" data-k="${p.k}">Send link</button>`}</div>`;
  }).join(
    '',
  )}</div><p class="pfine">Did someone forget their password, or did a link go to the wrong person? ${P.map(p => `<button class="link" data-act="preset" data-k="${p.k}">New link for ${esc(p.name)}</button>`).join(' ')}</p>`;
  if (ui.showLink)
    h += `<div class="pshow"><small>Copy this link and text it:</small><input id="pshowl" readonly value="${esc(ui.showLink)}" onclick="this.select()"></div>`;
  if (window.LaviJoin && LaviJoin.signedIn())
    h += `<h2 class="hs">Your phones</h2><div class="pcode"><div><b>Play on another phone</b><small>Open Lavi Games there and log in as ${esc(LaviAcct.me().u)}.</small></div></div>`;
  else
    h += `<h2 class="hs">Your phones</h2><div class="pcode">${ui.code && ui.code.exp > now() ? `<b class="cdig">${ui.code.c.slice(0, 3)} ${ui.code.c.slice(3)}</b><small>On the other phone, open Lavi Games and tap “I have a code”. Works for 15 minutes.</small>` : `<div><b>Sign in on another phone</b><small>Get a 6-digit code. No password.</small></div><button class="btn ghost sm" data-act="pcode">Get code</button>`}</div><div class="pcode"><div><b>Save my sign-in link</b><small>Keep it in Notes or email it to yourself. It opens Lavi Games as you in any browser. Don’t send it to anyone.</small></div><button class="btn ghost sm" data-act="pmylink">Save link</button></div>`;
  if (isAdmin())
    h += `<button class="pinv tst" data-act="testers"><span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 20v-6M12 20V5M18 20v-9"/></svg></span><div><b>Testers</b><small>Who joined and what they play. Only you see this.</small></div></button>`;
  return h;
}
function isAdmin() {
  const root = PPL.rooms[0];
  return multi() && root && root.seat === 'p1' && (!PPL.reg || PPL.reg === 'reg-' + root.k);
}
async function viewTestersLoad() {
  const reg = pplReg();
  if (!reg) return;
  const db = await fbDb(reg);
  const R = await docOnce(db, 'meta/rooms');
  const rooms = Object.entries((R && R.rooms) || {});
  ui.tst = { rooms: [], at: now() };
  for (const [k, v] of rooms) {
    const rdb = await fbDb(k);
    const gs = await new Promise(ok => {
      let d = false,
        un = null;
      un = rdb.collection('games').onSnapshot(
        s => {
          if (d) return;
          d = true;
          ok(s.docs.filter(x => x.exists).map(x => x.data()));
          try {
            typeof un === 'function' && un();
          } catch (e) {
            report(e);
          }
        },
        () => {
          d = true;
          ok([]);
        },
      );
      setTimeout(() => {
        if (!d) {
          d = true;
          ok([]);
        }
      }, 8000);
    });
    const wk = now() - 7 * 864e5,
      cnt = {};
    gs.forEach(g => (cnt[g.type] = (cnt[g.type] || 0) + 1));
    ui.tst.rooms.push({
      a: v.a,
      b: v.b,
      at: v.at,
      n: gs.length,
      wk: gs.filter(g => (g.createdAt || 0) > wk).length,
      fin: gs.filter(g => g.status === 'done').length,
      last: Math.max(0, ...gs.map(g => g.updatedAt || 0)),
      top: Object.entries(cnt)
        .sort((x, y) => y[1] - x[1])
        .slice(0, 3)
        .map(x => titleOf(x[0])),
    });
  }
  render();
}
function viewTesters() {
  const T = ui.tst;
  let h = `<div class="hrow"><button class="link" data-act="tst-back">‹ People</button><span></span></div><h2 class="hs">Testers</h2>`;
  if (!T) return h + '<p class="sub">Loading…</p>';
  if (!T.rooms.length)
    return (
      h +
      `<div class="caught"><b>No invites yet</b><span>When you invite someone, their games show up here.</span></div>`
    );
  const tot = T.rooms.reduce((a, r) => a + r.n, 0),
    fin = T.rooms.reduce((a, r) => a + r.fin, 0);
  h += `<div class="stot"><div class="sp"><b>${T.rooms.length}</b><small>pairs</small></div><div class="sp"><b>${tot}</b><small>games</small></div><div class="sp"><b>${tot ? Math.round((fin / tot) * 100) : 0}%</b><small>finished</small></div></div><div class="plist">`;
  h += T.rooms
    .sort((a, b) => b.last - a.last)
    .map(
      r =>
        `<div class="prow tr"><div class="ptx"><b>${esc(r.a)} &amp; ${esc(r.b)}</b><small>${r.n} games · ${r.wk} this week · ${r.fin} finished${r.last ? ' · last ' + agoS(r.last) : ''}</small>${r.top.length ? `<small>Plays most: ${esc(r.top.join(', '))}</small>` : ''}</div></div>`,
    )
    .join('');
  return h + '</div>';
}
/* first open from an invite: the welcome tour */
function tourHtml() {
  const T = ui.tour;
  if (!T) return '';
  const by = T.by || 'Your friend',
    st = T.step || 0,
    o = other(me);
  const dots = `<div class="tdots">${[0, 1, 2, 3].map(i => `<i class="${i === st ? 'on' : ''}"></i>`).join('')}</div>`;
  let b = '';
  if (st === 0)
    b = `<div class="tbub">Hi ${nm(me)}! Want to play?</div><div class="tch">${CH.full(o, 'cheer')}</div><h2>${esc(by)} invited you to Lavi Games</h2><p>Turn-by-turn games you play whenever you have a minute.</p>${dots}<button class="btn" data-act="tour-next">Let's go</button>`;
  else if (st === 1)
    b = `<h2>Make your character</h2><p>It plays in every game. You can change it any time.</p><div class="tch">${CH.full(me, 'happy')}</div>${dots}<button class="btn" data-act="tour-chars">Make my character</button><button class="link" data-act="tour-next">Skip for now</button>`;
  else if (st === 2)
    b = `<h2>How it works</h2><div class="tsteps"><div><b>1</b>Take your turn whenever you want.</div><div><b>2</b>It shows up on ${esc(by)}'s phone. They play back.</div><div><b>3</b>Wins add up on your scoreboard together.</div></div>${navigator.standalone ? '' : `<div class="tsteps hs2"><div><b>⇧</b><span>Put it on your Home Screen: tap Share at the bottom of Safari, then <strong>Add to Home Screen</strong>. It opens like an app and remembers you.</span></div></div>`}${dots}<button class="btn" data-act="tour-next">Next</button>`;
  else
    b = `<h2>Pick your first game</h2><p>${esc(by)} gets it on their phone right away.</p><div class="tgames">${[
      'ttt',
      'c4',
      'wordle',
    ]
      .filter(k => G[k])
      .map(k => `<button class="t3" data-act="tour-game" data-k="${k}">${ICON[k] || ''}<b>${titleOf(k)}</b></button>`)
      .join('')}</div>${dots}<button class="link" data-act="tour-done">I'll look around first</button>`;
  return `<div id="tour" role="dialog" aria-modal="true"><button class="tskip" data-act="tour-done">Skip</button><div class="tin">${b}</div></div>`;
}
function tourPaint() {
  let el = document.getElementById('tourwrap');
  if (!ui.tour) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('div');
    el.id = 'tourwrap';
    document.body.appendChild(el);
  }
  el.innerHTML = tourHtml();
}
