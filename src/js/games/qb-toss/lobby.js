/* QB Toss: the end of a live game and the page before kickoff */
async function liveDone(game, m, state) {
  const role = state.net ? state.net.role : m.role,
    liveRes = state.liveRes;
  qbStop(state);
  if (!liveRes) return;
  const opponent = other(me),
    hostWho = role === 'host' ? me : opponent,
    guestWho = role === 'host' ? opponent : me;
  const win = liveRes.h > liveRes.g ? hostWho : guestWho,
    mine = win === me;
  playSound(mine ? 'win' : 'lose');
  if (role !== 'host') return;
  try {
    const gg = games.find(x => x.id === game.id) || game,
      L = JSON.parse(JSON.stringify(gg.qbl || { w: {} }));
    L.w = L.w || {};
    L.w[win] = (L.w[win] || 0) + 1;
    L.last = { [hostWho]: liveRes.h, [guestWho]: liveRes.g, at: Date.now() };
    await store.update(game.id, { qbl: L });
  } catch (error) {
    console.error(error);
  }
}
/* lobby screen (sideways, like NEXT GAME) */

Q.drawLive = function (c, state, t) {
  if (state.live && (state.ph === 'lobby' || state.ph === 'count')) return lobbyDraw(c, state, t);
  if (isGuest(state)) {
    const net = state.net,
      aim = state.aim,
      sf = state.ufing,
      r = viewRole(state);
    if (r === 'o' && net.aimL && state.ph === 'live' && !state.hoff && !state.car && !state.ball && !state.kr)
      state.aim = net.aimL;
    if (r === 'd' && net.fing) state.ufing = net.fing;
    Q.drawGame(c, state, t);
    state.aim = aim;
    state.ufing = sf;
    return;
  }
  Q.drawGame(c, state, t);
};

function lobbyDraw(context, state, t) {
  const geometry = geo(state),
    V = Q.view(state),
    width = V.W;
  if (!fieldBuffer) fieldBuffer = document.createElement('canvas');
  if (fieldBuffer.width !== width || fieldBuffer.height !== BH) {
    fieldBuffer.width = width;
    fieldBuffer.height = BH;
  }
  const ctx = fieldBuffer.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const net = state.net,
    A = state.M.my,
    B = state.M.op;
  CUR.o = A.pal;
  CUR.d = B.pal;
  ctx.fillStyle = '#2B63D9';
  ctx.fillRect(0, 0, width, BH);
  ctx.fillStyle = '#1E4FB8';
  ctx.fillRect(0, BH - 40, width, 40);
  T(ctx, 'LIVE GAME', width / 2, 21, 11, '#fff', 'center', '#123A9A');
  const big = (tm, x, flip) => {
    const o = spr('st', tm, 1, flip);
    ctx.fillStyle = 'rgba(10,30,90,.45)';
    ctx.fillRect(x - 28, 124, 56, 6);
    ctx.drawImage(o, x - 22, 40, 45, o.height * 5);
  };
  big('o', width * 0.27, true);
  big('d', width * 0.73, false);
  T(ctx, String(A.name).toUpperCase().slice(0, 12), width * 0.27, 142, 10, '#fff', 'center', '#123A9A');
  T(ctx, String(B.name).toUpperCase().slice(0, 12), width * 0.73, 142, 10, '#fff', 'center', '#123A9A');
  T(ctx, 'VS', width / 2, 86, 12, '#FFE14A', 'center', '#123A9A');
  T(ctx, 'Offense and defense swap every drive', width / 2, 162, 6, '#fff', 'center');
  let msg,
    sub = '';
  if (!net || !net.my) {
    msg = 'NO CONNECTION';
    sub = 'Playing live needs you both online';
  } else if (state.ph === 'count') {
    const ms = net.role === 'host' ? net.goAt - performance.now() : net.go || 0;
    msg = String(Math.max(1, Math.ceil(ms / 1000)));
  } else if (net.role === 'guest') {
    msg = 'CONNECTING...';
  } else {
    msg = `Waiting for ${String(B.name)}`;
    sub = `Ask ${nameOf(other(me))} to open QB Toss and tap Play live`;
  }
  T(ctx, msg, width / 2, BH - 26, state.ph === 'count' ? 14 : 9, '#FFE14A', 'center', '#123A9A');
  if (sub) T(ctx, sub, width / 2, BH - 11, 6, '#fff', 'center');
  context.save();
  context.imageSmoothingEnabled = false;
  if (geometry.rot) {
    context.translate(100, 0);
    context.rotate(Math.PI / 2);
  } else context.scale(geometry.k, geometry.k);
  context.drawImage(fieldBuffer, 0, 0, geometry.W, 100);
  context.restore();
  context.imageSmoothingEnabled = true;
  const hud = document.getElementById('archud');
  if (hud) hud.style.display = 'none';
}
/* menu pieces */
const swatch = (cur, act) =>
  `<div class="qbsw" style="margin-top:4px;gap:5px">${PAL.map((p, i) => `<button class="${cur === i ? 'on' : ''}" style="width:26px;height:26px;border-width:2px;background:linear-gradient(135deg,${p.H} 50%,${p.J} 50%)" data-act="${act}" data-c="${i}" aria-label="${p.n}"></button>`).join('')}</div>`;
function liveBox(game) {
  const opponent = other(me),
    L = game && game.qbl,
    width = (L && L.w) || {};
  let rec = '';
  if (L && (width[me] || width[opponent]))
    rec = `<span>Live wins: ${esc(nameOf(me))} ${width[me] || 0} · ${esc(nameOf(opponent))} ${width[opponent] || 0}</span>`;
  return `<div class="qbbox"><small>Play live together</small><span>Both phones at once. One of you has the ball, the other plays defense.</span>${rec}${`<small style="margin-top:6px">Weather</small><div class="qbsw" style="gap:6px">${['random', 'clear', 'rain', 'night'].map(w => `<button class="${weatherChoice.get().w === w ? 'on' : ''}" style="width:auto;height:auto;border-radius:12px;padding:5px 9px;font:800 .72rem var(--body);background:#fff" data-act="qb-wx" data-w="${w}">${{ random: '🎲', clear: '☀️', rain: '🌧️', snow: '❄️', night: '🌙' }[w]} ${w}</button>`).join('')}</div>`}<small style="margin-top:6px">Your uniform</small>${swatch(UNI.get().p, 'qb-uni')}<button class="btn arcplay" data-act="qb-live">▶ Play live</button></div>`;
}
