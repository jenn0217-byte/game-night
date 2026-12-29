/* Diner Rush: the upgrade shop */
const shop = () => {
  const shop = dinerUi.shop,
    progress = dinerProgress(),
    up = progress.up || {},
    coins = progress.coins || 0,
    rw = progress.rw || 0,
    level = shop.lv,
    R = REST[dinerRoomOf(level)];
  const hd = `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between;text-align:left"><div><div style="font-weight:900;font-size:1.15rem;line-height:1.2">${shop.from != null ? 'Before your next shift' : 'Upgrades and styles'}</div><small style="color:#6C6A78;font-weight:700">Next: ${esc(R.name)} ${dinerNumberInRoom(level) + 1}</small></div><span style="background:#FFF5CC;border:2px solid #2A2035;border-radius:99px;padding:4px 12px;color:#2A2035;font-weight:900;white-space:nowrap">Tip jar ${JAR} ${coins.toLocaleString()}</span></div>`;
  let h = '';
  if (rw > 0) {
    h += `<div style="width:100%;border:2px solid #2A2035;border-radius:16px;background:#FFF1B8;padding:10px;margin-bottom:10px;box-shadow:0 3px 0 #2A2035"><b>${GIFT} Reward! Pick one free${rw > 1 ? ' (' + rw + ' waiting)' : ''}</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">`;
    opts(progress).forEach(k => {
      const o = optCard(k, progress);
      h += `<button data-act="diner-free" data-u="${k}" style="border:2px solid #2A2035;border-radius:14px;background:#fff;padding:8px 6px;font:inherit;color:#2A2035;cursor:pointer;min-height:44px"><span style="font-size:1.4rem">${o.ic}</span><br><b>${esc(o.nm)}</b><br><small style="color:#6C6A78;font-weight:700">${esc(o.ds)}</small><br><span style="display:inline-block;margin-top:6px;background:#3DB65A;color:#fff;border-radius:99px;padding:2px 10px;font-weight:900;font-size:.8rem">FREE</span></button>`;
    });
    h += '</div></div>';
  }
  let grp = '';
  h += `<div class="dnupg" style="width:100%;border:2px solid #2A2035;border-radius:16px;overflow:hidden;display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));background:#fff">`;
  UPS.forEach(([k, nm, ds, mx]) => {
    const g = SERVER_UPGRADES[k][3],
      l = up[k] || 0,
      cost = upCost(l, k),
      full = l >= mx,
      ok = !full && coins >= cost;
    if (g !== grp) {
      grp = g;
      h += `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">${g}</div>`;
    }
    h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${UPGRADE_ICONS[k] || '⭐'}</span><span style="flex:1;min-width:0"><b style="white-space:nowrap">${nm}</b> <span style="letter-spacing:0;font-size:.7rem;white-space:nowrap">${'●'.repeat(l)}<span style="color:#D8D5DF">${'●'.repeat(mx - l)}</span></span><small style="display:block;color:#6C6A78;font-weight:700">${ds}</small></span>${full ? '<span style="font-weight:900;color:#1F8A3B">Max</span>' : `<button ${ok ? '' : 'disabled'} data-act="diner-buy" data-u="${k}" aria-label="Buy ${nm} for ${cost} tips" style="${buttonStyle(ok)}">${JAR} ${cost.toLocaleString()}</button>`}</div>`;
  });
  h += `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">Restaurant style <span style="text-transform:none;letter-spacing:0;font-weight:700">· each one owned: guests 3% more patient</span></div>`;
  const styOn = progress.styOn || '',
    mine = progress.sty || {};
  h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${HOUSE}</span><span style="flex:1"><b>Each restaurant's own look</b></span>${styOn ? `<button data-act="diner-sty" data-s="" style="${buttonStyle(1, '#fff')}">Use</button>` : '<span style="font-weight:900;color:#1F8A3B">In use</span>'}</div>`;
  STY.forEach(s => {
    const has = mine[s[0]],
      ok = coins >= STYLE_COST;
    h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff">${sw(s)}<span style="flex:1"><b>${s[1]}</b></span>${has ? (styOn === s[0] ? '<span style="font-weight:900;color:#1F8A3B">In use</span>' : `<button data-act="diner-sty" data-s="${s[0]}" style="${buttonStyle(1, '#fff')}">Use</button>`) : `<button ${ok ? '' : 'disabled'} data-act="diner-stybuy" data-s="${s[0]}" aria-label="Buy ${s[1]} for ${STYLE_COST} tips" style="${buttonStyle(ok)}">${JAR} ${STYLE_COST.toLocaleString()}</button>`}</div>`;
  });
  h += '</div>';
  const ft = `<div style="display:flex;gap:10px;align-items:center"><button class="btn ghost" style="flex:0 0 auto;min-width:96px;margin:0" data-act="diner-levels">Levels</button><button class="btn arcplay" style="flex:1;margin:0" data-act="diner-shopgo"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>Start ${esc(R.name)} ${dinerNumberInRoom(level) + 1}</button></div>`;
  return `<div class="dnshopo" style="position:fixed;left:0;top:0;width:100vw;height:100dvh;z-index:60;background:rgba(42,32,53,.6);display:flex;align-items:stretch;justify-content:center;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box"><div style="background:#fff;border:2px solid #2A2035;border-radius:20px;width:min(100%,780px);display:flex;flex-direction:column;overflow:hidden;color:#2A2035"><div style="padding:10px 14px;border-bottom:1px solid #E4E1EA">${hd}</div><div class="dnscr2" style="flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px">${h}</div><div style="padding:8px 12px;border-top:1px solid #E4E1EA">${ft}</div></div></div>`;
};
/* the level list gets a way in, with a gift tag when a reward is waiting */
{
  const pk0 = window.dinerMenu.picker;
  window.dinerMenu.picker = mode => {
    const h = pk0(mode),
      progress = dinerProgress(),
      rw = progress.rw || 0,
      i = h.indexOf(
        '<div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 8px;font-weight:900;width:100%"><span>Upgrades</span>',
      );
    const b = `<button class="btn ${rw ? 'arcplay' : 'ghost'}" style="width:100%;margin-top:14px" data-act="diner-shop">${rw ? GIFT + ' Free reward! ' : ''}Upgrades and styles</button>`;
    fitDinerSoon();
    const w = x => '<div class="dnscr">' + x + '</div>';
    if (i < 0) return w(h + b);
    const j = h.indexOf('<button class="link" data-act="diner-back"', i);
    return w(h.slice(0, i) + b + (j > 0 ? h.slice(j) : ''));
  };
}
{
  const diner = G.diner,
    view = diner.view,
    act = diner.act;
  diner.view = function (game) {
    const playing = ARS && ARS.gid === game.id && ARS.on;
    if (!dinerUi.shop || playing) return view.call(this, game);
    const result = dinerUi.res,
      pick = dinerUi.pick;
    dinerUi.res = null;
    dinerUi.pick = dinerUi.shop.mode;
    let html;
    try {
      html = view.call(this, game);
    } finally {
      dinerUi.res = result;
      dinerUi.pick = pick;
    }
    fitDinerSoon();
    return html + shop();
  };
  diner.act = async function (action, element, game) {
    if (action === 'diner-shop') {
      const progress = dinerProgress(),
        pick = dinerUi.pick || 'solo',
        u = Math.min(DINER_LEVELS - 1, (progress[pick] || {}).u || 0);
      dinerUi.shop = { lv: u, mode: pick, at: performance.now() };
      dinerUi.res = null;
      playEffect('tick');
      render();
      return;
    }
    if (
      action === 'diner-go' &&
      dinerUi.res &&
      !dinerUi.shop &&
      +element.dataset.l === dinerNextLevel(dinerUi.res.lv) &&
      window.dinerShopWants()
    ) {
      dinerUi.shop = { lv: dinerUi.res.lv + 1, mode: dinerUi.res.mode, from: dinerUi.res.lv, at: performance.now() };
      playEffect('tick', { pitch: 1.2 });
      render();
      return;
    }
    if (
      dinerUi.shop &&
      /^diner-(free|buy|sty|stybuy|shopgo|levels)$/.test(action) &&
      performance.now() - (dinerUi.shop.at || 0) < 450
    )
      return;
    if (action === 'diner-free') {
      const progress = dinerProgress(),
        k = element.dataset.u || '';
      if (!(progress.rw > 0)) return;
      progress.rw--;
      progress.rwN = (progress.rwN || 0) + 1;
      if (k.startsWith('tips')) progress.coins = (progress.coins || 0) + 300;
      else if (k.startsWith('sty:')) {
        (progress.sty = progress.sty || {})[k.slice(4)] = 1;
        progress.styOn = k.slice(4);
      } else {
        const u = UPS.find(x => x[0] === k);
        if (u) {
          progress.up = progress.up || {};
          progress.up[k] = Math.min(u[3], (progress.up[k] || 0) + 1);
        }
      }
      save(progress);
      playSound('ding');
      playEffect('coin');
      attempt(() =>
        toast(
          (k.startsWith('tips')
            ? '+300 tips added to your jar'
            : k.startsWith('sty:')
              ? 'New style added and switched on'
              : (SERVER_UPGRADES[k] ? SERVER_UPGRADES[k][0] : 'Upgrade') + ' upgraded') + '!',
        ),
      );
      render();
      return;
    }
    if (action === 'diner-stybuy') {
      const progress = dinerProgress(),
        s = element.dataset.s;
      if (STY.some(x => x[0] === s) && !(progress.sty || {})[s] && (progress.coins || 0) >= STYLE_COST) {
        progress.coins -= STYLE_COST;
        (progress.sty = progress.sty || {})[s] = 1;
        progress.styOn = s;
        save(progress);
        playSound('ding');
      }
      render();
      return;
    }
    if (action === 'diner-sty') {
      const progress = dinerProgress(),
        s = element.dataset.s || '';
      if (!s || (progress.sty || {})[s]) {
        progress.styOn = s;
        save(progress);
        playEffect('pop');
      }
      render();
      return;
    }
    if (action === 'diner-shopgo' && dinerUi.shop) {
      const shop = dinerUi.shop;
      dinerUi.shop = null;
      dinerUi.res = null;
      dinerUi.pick = shop.mode;
      return act.call(this, 'diner-go', { dataset: { l: String(shop.lv) } }, game);
    }
    if (action === 'diner-levels' || action === 'diner-back') {
      if (dinerUi.shop) {
        dinerUi.shop = null;
        dinerUi.res = null;
        if (action === 'diner-levels') {
          render();
          return;
        }
      }
    }
    return act.call(this, action, element, game);
  };
}
/* safe saves, more upgrades, stars, equipment, gentle help, new guests, achievements */
