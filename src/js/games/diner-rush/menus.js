/* Diner Rush: the page before and after a shift */
/* menus, start and finish */
const startRun = dn => {
  const g = dn.g;
  delete dn.g;
  dinerUi.pick = null;
  dinerUi.res = null;
  ARS = { gid: g.id, key: 'diner', on: true, counts: false, seed: Math.floor(Math.random() * 1e9) + 1, dn };
  render();
};
const startCoop = (game, lv) => {
  if (!store.db) {
    toast('Playing together needs you both online');
    return;
  }
  let done = false,
    un = null;
  try {
    un = store.db.doc('live/' + game.id + '_' + other(me)).onSnapshot(
      s => {
        if (done) return;
        done = true;
        setTimeout(() => {
          un && un();
        }, 0);
        const d = s.exists ? s.data() : null;
        if (d && d.dn && d.host && !d.bye && Math.abs(now() - d.at) < 6000)
          startRun({ mode: 'co', role: 'guest', lv: d.lv || 0, g: game });
        else if (lv == null) {
          dinerUi.pick = 'co';
          dinerUi.res = null;
          render();
        } else startRun({ mode: 'co', role: 'host', lv, g: game });
      },
      () => toast('Could not connect'),
    );
  } catch (_) {
    toast('Could not connect');
  }
};
window.dnSaveLevel = (game, dn, state) => {
  const settings = state.cfg,
    stars = starsOf(settings, state.score),
    progress = dinerProgress(),
    saved = (progress[dn.mode] = progress[dn.mode] || { u: 0, b: {} });
  saved.s = saved.s || {};
  const was = saved.b[settings.lv] || 0,
    ws = saved.s[settings.lv] || 0,
    perfect = stars > 0 && !state.left;
  progress.streak = perfect ? (progress.streak || 0) + 1 : 0;
  const sk = Math.min(5, progress.streak),
    done10 = stars > 0 && settings.k === 9 && !was,
    bonus = done10 ? 500 * (settings.r + 1) : 0,
    coins = Math.round((state.score / 10 / (1 + settings.r * 0.75)) * (1 + sk * 0.05)) + bonus;
  saved.b[settings.lv] = Math.max(was, state.score);
  saved.s[settings.lv] = Math.max(ws, stars);
  progress.coins = (progress.coins || 0) + coins;
  if (stars && settings.lv < 50) saved.u = Math.max(saved.u || 0, Math.min(49, settings.lv + 1));
  Saved.set('gn-diner-prog', JSON.stringify(progress));
  dinerUi.res = {
    lv: settings.lv,
    score: state.score,
    goal: settings.goal,
    g2: settings.g2,
    expert: settings.expert,
    st: stars,
    ws,
    best: was,
    coins,
    perfect,
    streak: progress.streak,
    bonus,
    left: state.left,
    served: state.served,
    mode: dn.mode,
    tips: state.tips,
    names: state.fl.map(F => F.who),
  };
  dinerUi.pick = dn.mode;
  netStop(state);
  playSound(stars ? 'win' : 'lose');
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
  const diner = G.diner,
    view = diner.view,
    act = diner.act;
  diner.view = function (game) {
    const playing = ARS && ARS.gid === game.id && ARS.on,
      html = view.call(this, game);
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
    if (dinerUi.res) return hd(dinerUi.res.mode) + '<div class="arccard">' + dinerMenu.result() + '</div></div>';
    if (dinerUi.pick)
      return hd(dinerUi.pick) + '<div class="arccard">' + dinerMenu.picker(dinerUi.pick) + '</div></div>';
    return html
      .replace(/(<span class="tcap[^"]*">)[^<]*/, '$1DINER RUSH')
      .replace(/(<small class="tnote">)[^<]*/, '$1Pick how you want to play')
      .replace(/(<div class="arccard">[\s\S]*?)<p>[\s\S]*?<\/p>/, (m, a) => a + dinerMenu.homeCard());
  };
  diner.act = async function (action, element, game) {
    if (action === 'diner-solo' && game) {
      dinerUi.pick = 'solo';
      dinerUi.res = null;
      dinerUi.open = null;
      render();
      return;
    }
    if (action === 'diner-back') {
      dinerUi.pick = null;
      dinerUi.res = null;
      render();
      return;
    }
    if (action === 'diner-levels') {
      dinerUi.res = null;
      dinerUi.open = null;
      render();
      return;
    }
    if (action === 'diner-rest') {
      const r = +element.dataset.r || 0;
      dinerUi.open = dinerUi.open === r ? -1 : r;
      render();
      return;
    }
    if (action === 'diner-buy') {
      const progress = dinerProgress(),
        up = (progress.up = progress.up || {}),
        u = UPS.find(x => x[0] === element.dataset.u);
      if (!u) return;
      const lv = up[u[0]] || 0,
        cost = upCost(lv, u[0]);
      if (lv < u[3] && (progress.coins || 0) >= cost) {
        progress.coins -= cost;
        up[u[0]] = lv + 1;
        Saved.set('gn-diner-prog', JSON.stringify(progress));
        playSound('ding');
      }
      render();
      return;
    }
    if (action === 'diner-co' && game) {
      startCoop(game, null);
      return;
    }
    if ((action === 'diner-go' || action === 'diner-lvl') && game && dinerUi.pick) {
      const lv = Math.max(0, Math.min(DINER_LEVELS - 1, +element.dataset.l || 0));
      if (dinerUi.pick === 'co') startCoop(game, lv);
      else startRun({ mode: 'solo', role: 'host', lv, g: game });
      return;
    }
    if (action === 'diner-quit' && ARS && ARS.dn) {
      const state = ARS.S,
        mode = ARS.dn.mode;
      if (state && state.net) netStop(state);
      ARS = null;
      dinerUi.res = null;
      dinerUi.pick = mode;
      render();
      return;
    }
    return act.call(this, action, element, game);
  };
}
