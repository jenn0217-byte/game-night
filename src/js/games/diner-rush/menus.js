/* Diner Rush: the page before and after a shift */
/* menus, start and finish */
const startRun = dn => {
  const g = dn.g;
  delete dn.g;
  DNUI.pick = null;
  DNUI.res = null;
  ARS = { gid: g.id, key: 'diner', on: true, counts: false, seed: Math.floor(Math.random() * 1e9) + 1, dn };
  render();
};
const coGo = (g, lv) => {
  if (!store.db) {
    toast('Playing together needs you both online');
    return;
  }
  let done = false,
    un = null;
  try {
    un = store.db.doc('live/' + g.id + '_' + other(me)).onSnapshot(
      s => {
        if (done) return;
        done = true;
        setTimeout(() => {
          un && un();
        }, 0);
        const d = s.exists ? s.data() : null;
        if (d && d.dn && d.host && !d.bye && Math.abs(Date.now() - d.at) < 6000)
          startRun({ mode: 'co', role: 'guest', lv: d.lv || 0, g });
        else if (lv == null) {
          DNUI.pick = 'co';
          DNUI.res = null;
          render();
        } else startRun({ mode: 'co', role: 'host', lv, g });
      },
      () => toast('Could not connect'),
    );
  } catch (_) {
    toast('Could not connect');
  }
};
window.dnSaveLevel = (g, dn, S) => {
  const cf = S.cfg,
    st = starsOf(cf, S.score),
    P = dnProg(),
    M = (P[dn.mode] = P[dn.mode] || { u: 0, b: {} });
  M.s = M.s || {};
  const was = M.b[cf.lv] || 0,
    ws = M.s[cf.lv] || 0,
    perfect = st > 0 && !S.left;
  P.streak = perfect ? (P.streak || 0) + 1 : 0;
  const sk = Math.min(5, P.streak),
    done10 = st > 0 && cf.k === 9 && !was,
    bonus = done10 ? 500 * (cf.r + 1) : 0,
    coins = Math.round((S.score / 10 / (1 + cf.r * 0.75)) * (1 + sk * 0.05)) + bonus;
  M.b[cf.lv] = Math.max(was, S.score);
  M.s[cf.lv] = Math.max(ws, st);
  P.coins = (P.coins || 0) + coins;
  if (st && cf.lv < 50) M.u = Math.max(M.u || 0, Math.min(49, cf.lv + 1));
  Saved.set('gn-diner-prog', JSON.stringify(P));
  DNUI.res = {
    lv: cf.lv,
    score: S.score,
    goal: cf.goal,
    g2: cf.g2,
    expert: cf.expert,
    st,
    ws,
    best: was,
    coins,
    perfect,
    streak: P.streak,
    bonus,
    left: S.left,
    served: S.served,
    mode: dn.mode,
    tips: S.tips,
    names: S.fl.map(F => F.who),
  };
  DNUI.pick = dn.mode;
  netStop(S);
  playSound(st ? 'win' : 'lose');
};
const stars3 = (n, sz) =>
  `<span style="letter-spacing:1px;font-size:${sz || '1em'}">${[0, 1, 2].map(k => `<span style="color:${k < n ? '#F5B800' : '#D8D5DF'}">★</span>`).join('')}</span>`;
const upCost = (lv, k) =>
  (window.DINER_UPGRADES && window.DINER_UPGRADES[k]
    ? window.DINER_UPGRADES[k]
    : k === 'tray'
      ? [600, 1500]
      : [150, 400, 900, 1600, 2500])[lv] || 9999;
{
  const GD = G.diner,
    ov = GD.view,
    oa = GD.act;
  GD.view = function (g) {
    const playing = ARS && ARS.gid === g.id && ARS.on,
      html = ov.call(this, g);
    if (playing) return html;
    const i = html.indexOf('<div class="arccard">');
    if (i < 0) return html;
    const hd = m =>
      html
        .slice(0, i)
        .replace(/(<span class="tcap[^"]*">)[^<]*/, '$1' + (m === 'co' ? 'TOGETHER' : 'ON MY OWN'))
        .replace(
          /(<small class="tnote">)[^<]*/,
          '$1' + (m === 'co' ? 'One diner, two waitresses, one score' : '60 levels. 3 stars each.'),
        );
    if (DNUI.res) return hd(DNUI.res.mode) + '<div class="arccard">' + dinerMenu.result() + '</div></div>';
    if (DNUI.pick) return hd(DNUI.pick) + '<div class="arccard">' + dinerMenu.picker(DNUI.pick) + '</div></div>';
    return html
      .replace(/(<span class="tcap[^"]*">)[^<]*/, '$1DINER RUSH')
      .replace(/(<small class="tnote">)[^<]*/, '$1Pick how you want to play')
      .replace(/(<div class="arccard">[\s\S]*?)<p>[\s\S]*?<\/p>/, (m, a) => a + dinerMenu.homeCard());
  };
  GD.act = async function (a, t, g) {
    if (a === 'diner-solo' && g) {
      DNUI.pick = 'solo';
      DNUI.res = null;
      DNUI.open = null;
      render();
      return;
    }
    if (a === 'diner-back') {
      DNUI.pick = null;
      DNUI.res = null;
      render();
      return;
    }
    if (a === 'diner-levels') {
      DNUI.res = null;
      DNUI.open = null;
      render();
      return;
    }
    if (a === 'diner-rest') {
      const r = +t.dataset.r || 0;
      DNUI.open = DNUI.open === r ? -1 : r;
      render();
      return;
    }
    if (a === 'diner-buy') {
      const P = dnProg(),
        up = (P.up = P.up || {}),
        u = UPS.find(x => x[0] === t.dataset.u);
      if (!u) return;
      const lv = up[u[0]] || 0,
        cost = upCost(lv, u[0]);
      if (lv < u[3] && (P.coins || 0) >= cost) {
        P.coins -= cost;
        up[u[0]] = lv + 1;
        Saved.set('gn-diner-prog', JSON.stringify(P));
        playSound('ding');
      }
      render();
      return;
    }
    if (a === 'diner-co' && g) {
      coGo(g, null);
      return;
    }
    if ((a === 'diner-go' || a === 'diner-lvl') && g && DNUI.pick) {
      const lv = Math.max(0, Math.min(NLV - 1, +t.dataset.l || 0));
      if (DNUI.pick === 'co') coGo(g, lv);
      else startRun({ mode: 'solo', role: 'host', lv, g });
      return;
    }
    if (a === 'diner-quit' && ARS && ARS.dn) {
      const S = ARS.S,
        m = ARS.dn.mode;
      if (S && S.net) netStop(S);
      ARS = null;
      DNUI.res = null;
      DNUI.pick = m;
      render();
      return;
    }
    return oa.call(this, a, t, g);
  };
}
