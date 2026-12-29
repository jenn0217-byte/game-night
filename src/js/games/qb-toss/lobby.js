/* QB Toss: the end of a live game and the page before kickoff */
async function liveDone(g, m, S) {
  const role = S.net ? S.net.role : m.role,
    r = S.liveRes;
  qbStop(S);
  if (!r) return;
  const o = other(me),
    hostWho = role === 'host' ? me : o,
    guestWho = role === 'host' ? o : me;
  const win = r.h > r.g ? hostWho : guestWho,
    mine = win === me;
  playSound(mine ? 'win' : 'lose');
  if (role !== 'host') return;
  try {
    const gg = games.find(x => x.id === g.id) || g,
      L = JSON.parse(JSON.stringify(gg.qbl || { w: {} }));
    L.w = L.w || {};
    L.w[win] = (L.w[win] || 0) + 1;
    L.last = { [hostWho]: r.h, [guestWho]: r.g, at: Date.now() };
    await store.update(g.id, { qbl: L });
  } catch (e) {
    console.error(e);
  }
}
/* lobby screen (sideways, like NEXT GAME) */

Q.drawLive = function (c, S, t) {
  if (S.live && (S.ph === 'lobby' || S.ph === 'count')) return lobbyDraw(c, S, t);
  if (isG(S)) {
    const N = S.net,
      sa = S.aim,
      sf = S.ufing,
      r = vRole(S);
    if (r === 'o' && N.aimL && S.ph === 'live' && !S.hoff && !S.car && !S.ball && !S.kr) S.aim = N.aimL;
    if (r === 'd' && N.fing) S.ufing = N.fing;
    Q.drawGame(c, S, t);
    S.aim = sa;
    S.ufing = sf;
    return;
  }
  Q.drawGame(c, S, t);
};

function lobbyDraw(c, S, t) {
  const G = geo(S),
    V = Q.view(S),
    W = V.W;
  if (!FBUF) FBUF = document.createElement('canvas');
  if (FBUF.width !== W || FBUF.height !== BH) {
    FBUF.width = W;
    FBUF.height = BH;
  }
  const d = FBUF.getContext('2d');
  d.imageSmoothingEnabled = false;
  d.setTransform(1, 0, 0, 1, 0, 0);
  const N = S.net,
    A = S.M.my,
    B = S.M.op;
  CUR.o = A.pal;
  CUR.d = B.pal;
  d.fillStyle = '#2B63D9';
  d.fillRect(0, 0, W, BH);
  d.fillStyle = '#1E4FB8';
  d.fillRect(0, BH - 40, W, 40);
  T(d, 'LIVE GAME', W / 2, 21, 11, '#fff', 'center', '#123A9A');
  const big = (tm, x, flip) => {
    const o = spr('st', tm, 1, flip);
    d.fillStyle = 'rgba(10,30,90,.45)';
    d.fillRect(x - 28, 124, 56, 6);
    d.drawImage(o, x - 22, 40, 45, o.height * 5);
  };
  big('o', W * 0.27, true);
  big('d', W * 0.73, false);
  T(d, String(A.name).toUpperCase().slice(0, 12), W * 0.27, 142, 10, '#fff', 'center', '#123A9A');
  T(d, String(B.name).toUpperCase().slice(0, 12), W * 0.73, 142, 10, '#fff', 'center', '#123A9A');
  T(d, 'VS', W / 2, 86, 12, '#FFE14A', 'center', '#123A9A');
  T(d, 'Offense and defense swap every drive', W / 2, 162, 6, '#fff', 'center');
  let msg,
    sub = '';
  if (!N || !N.my) {
    msg = 'NO CONNECTION';
    sub = 'Playing live needs you both online';
  } else if (S.ph === 'count') {
    const ms = N.role === 'host' ? N.goAt - performance.now() : N.go || 0;
    msg = String(Math.max(1, Math.ceil(ms / 1000)));
  } else if (N.role === 'guest') {
    msg = 'CONNECTING...';
  } else {
    msg = `Waiting for ${String(B.name)}`;
    sub = `Ask ${nameOf(other(me))} to open QB Toss and tap Play live`;
  }
  T(d, msg, W / 2, BH - 26, S.ph === 'count' ? 14 : 9, '#FFE14A', 'center', '#123A9A');
  if (sub) T(d, sub, W / 2, BH - 11, 6, '#fff', 'center');
  c.save();
  c.imageSmoothingEnabled = false;
  if (G.rot) {
    c.translate(100, 0);
    c.rotate(Math.PI / 2);
  } else c.scale(G.k, G.k);
  c.drawImage(FBUF, 0, 0, G.W, 100);
  c.restore();
  c.imageSmoothingEnabled = true;
  const h = document.getElementById('archud');
  if (h) h.style.display = 'none';
}
/* menu pieces */
const swatch = (cur, act) =>
  `<div class="qbsw" style="margin-top:4px;gap:5px">${PAL.map((p, i) => `<button class="${cur === i ? 'on' : ''}" style="width:26px;height:26px;border-width:2px;background:linear-gradient(135deg,${p.H} 50%,${p.J} 50%)" data-act="${act}" data-c="${i}" aria-label="${p.n}"></button>`).join('')}</div>`;
function liveBox(g) {
  const o = other(me),
    L = g && g.qbl,
    w = (L && L.w) || {};
  let rec = '';
  if (L && (w[me] || w[o]))
    rec = `<span>Live wins: ${esc(nameOf(me))} ${w[me] || 0} · ${esc(nameOf(o))} ${w[o] || 0}</span>`;
  return `<div class="qbbox"><small>Play live together</small><span>Both phones at once. One of you has the ball, the other plays defense.</span>${rec}${`<small style="margin-top:6px">Weather</small><div class="qbsw" style="gap:6px">${['random', 'clear', 'rain', 'night'].map(w => `<button class="${WXK.get().w === w ? 'on' : ''}" style="width:auto;height:auto;border-radius:12px;padding:5px 9px;font:800 .72rem var(--body);background:#fff" data-act="qb-wx" data-w="${w}">${{ random: '🎲', clear: '☀️', rain: '🌧️', snow: '❄️', night: '🌙' }[w]} ${w}</button>`).join('')}</div>`}<small style="margin-top:6px">Your uniform</small>${swatch(UNI.get().p, 'qb-uni')}<button class="btn arcplay" data-act="qb-live">▶ Play live</button></div>`;
}
