/* Diner Rush: the upgrade shop */
const shop = () => {
  const Z = DNUI.shop,
    P = dnProg(),
    up = P.up || {},
    coins = P.coins || 0,
    rw = P.rw || 0,
    lv = Z.lv,
    R = REST[dinerRoomOf(lv)];
  const hd = `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between;text-align:left"><div><div style="font-weight:900;font-size:1.15rem;line-height:1.2">${Z.from != null ? 'Before your next shift' : 'Upgrades and styles'}</div><small style="color:#6C6A78;font-weight:700">Next: ${esc(R.name)} ${dinerNumberInRoom(lv) + 1}</small></div><span style="background:#FFF5CC;border:2px solid #2A2035;border-radius:99px;padding:4px 12px;color:#2A2035;font-weight:900;white-space:nowrap">Tip jar ${JAR} ${coins.toLocaleString()}</span></div>`;
  let h = '';
  if (rw > 0) {
    h += `<div style="width:100%;border:2px solid #2A2035;border-radius:16px;background:#FFF1B8;padding:10px;margin-bottom:10px;box-shadow:0 3px 0 #2A2035"><b>${GIFT} Reward! Pick one free${rw > 1 ? ' (' + rw + ' waiting)' : ''}</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">`;
    opts(P).forEach(k => {
      const o = optCard(k, P);
      h += `<button data-act="diner-free" data-u="${k}" style="border:2px solid #2A2035;border-radius:14px;background:#fff;padding:8px 6px;font:inherit;color:#2A2035;cursor:pointer;min-height:44px"><span style="font-size:1.4rem">${o.ic}</span><br><b>${esc(o.nm)}</b><br><small style="color:#6C6A78;font-weight:700">${esc(o.ds)}</small><br><span style="display:inline-block;margin-top:6px;background:#3DB65A;color:#fff;border-radius:99px;padding:2px 10px;font-weight:900;font-size:.8rem">FREE</span></button>`;
    });
    h += '</div></div>';
  }
  let grp = '';
  h += `<div class="dnupg" style="width:100%;border:2px solid #2A2035;border-radius:16px;overflow:hidden;display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));background:#fff">`;
  UPS.forEach(([k, nm, ds, mx]) => {
    const g = UPD[k][3],
      l = up[k] || 0,
      cost = upCost(l, k),
      full = l >= mx,
      ok = !full && coins >= cost;
    if (g !== grp) {
      grp = g;
      h += `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">${g}</div>`;
    }
    h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${UPICO[k] || '⭐'}</span><span style="flex:1;min-width:0"><b style="white-space:nowrap">${nm}</b> <span style="letter-spacing:0;font-size:.7rem;white-space:nowrap">${'●'.repeat(l)}<span style="color:#D8D5DF">${'●'.repeat(mx - l)}</span></span><small style="display:block;color:#6C6A78;font-weight:700">${ds}</small></span>${full ? '<span style="font-weight:900;color:#1F8A3B">Max</span>' : `<button ${ok ? '' : 'disabled'} data-act="diner-buy" data-u="${k}" aria-label="Buy ${nm} for ${cost} tips" style="${btnS(ok)}">${JAR} ${cost.toLocaleString()}</button>`}</div>`;
  });
  h += `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">Restaurant style <span style="text-transform:none;letter-spacing:0;font-weight:700">· each one owned: guests 3% more patient</span></div>`;
  const on = P.styOn || '',
    mine = P.sty || {};
  h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${HOUSE}</span><span style="flex:1"><b>Each restaurant's own look</b></span>${on ? `<button data-act="diner-sty" data-s="" style="${btnS(1, '#fff')}">Use</button>` : '<span style="font-weight:900;color:#1F8A3B">In use</span>'}</div>`;
  STY.forEach(s => {
    const has = mine[s[0]],
      ok = coins >= STYC;
    h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff">${sw(s)}<span style="flex:1"><b>${s[1]}</b></span>${has ? (on === s[0] ? '<span style="font-weight:900;color:#1F8A3B">In use</span>' : `<button data-act="diner-sty" data-s="${s[0]}" style="${btnS(1, '#fff')}">Use</button>`) : `<button ${ok ? '' : 'disabled'} data-act="diner-stybuy" data-s="${s[0]}" aria-label="Buy ${s[1]} for ${STYC} tips" style="${btnS(ok)}">${JAR} ${STYC.toLocaleString()}</button>`}</div>`;
  });
  h += '</div>';
  const ft = `<div style="display:flex;gap:10px;align-items:center"><button class="btn ghost" style="flex:0 0 auto;min-width:96px;margin:0" data-act="diner-levels">Levels</button><button class="btn arcplay" style="flex:1;margin:0" data-act="diner-shopgo"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>Start ${esc(R.name)} ${dinerNumberInRoom(lv) + 1}</button></div>`;
  return `<div class="dnshopo" style="position:fixed;left:0;top:0;width:100vw;height:100dvh;z-index:60;background:rgba(42,32,53,.6);display:flex;align-items:stretch;justify-content:center;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box"><div style="background:#fff;border:2px solid #2A2035;border-radius:20px;width:min(100%,780px);display:flex;flex-direction:column;overflow:hidden;color:#2A2035"><div style="padding:10px 14px;border-bottom:1px solid #E4E1EA">${hd}</div><div class="dnscr2" style="flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px">${h}</div><div style="padding:8px 12px;border-top:1px solid #E4E1EA">${ft}</div></div></div>`;
};
/* the level list gets a way in, with a gift tag when a reward is waiting */
{
  const pk0 = window.dinerMenu.picker;
  window.dinerMenu.picker = mode => {
    const h = pk0(mode),
      P = dnProg(),
      rw = P.rw || 0,
      i = h.indexOf(
        '<div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 8px;font-weight:900;width:100%"><span>Upgrades</span>',
      );
    const b = `<button class="btn ${rw ? 'arcplay' : 'ghost'}" style="width:100%;margin-top:14px" data-act="diner-shop">${rw ? GIFT + ' Free reward! ' : ''}Upgrades and styles</button>`;
    dnFitSoon();
    const w = x => '<div class="dnscr">' + x + '</div>';
    if (i < 0) return w(h + b);
    const j = h.indexOf('<button class="link" data-act="diner-back"', i);
    return w(h.slice(0, i) + b + (j > 0 ? h.slice(j) : ''));
  };
}
{
  const GD = G.diner,
    ov = GD.view,
    oa = GD.act;
  GD.view = function (g) {
    const playing = ARS && ARS.gid === g.id && ARS.on;
    if (!DNUI.shop || playing) return ov.call(this, g);
    const r = DNUI.res,
      pk = DNUI.pick;
    DNUI.res = null;
    DNUI.pick = DNUI.shop.mode;
    let html;
    try {
      html = ov.call(this, g);
    } finally {
      DNUI.res = r;
      DNUI.pick = pk;
    }
    dnFitSoon();
    return html + shop();
  };
  GD.act = async function (a, t, g) {
    if (a === 'diner-shop') {
      const P = dnProg(),
        m = DNUI.pick || 'solo',
        u = Math.min(NLV - 1, (P[m] || {}).u || 0);
      DNUI.shop = { lv: u, mode: m, at: performance.now() };
      DNUI.res = null;
      playEffect('tick');
      render();
      return;
    }
    if (
      a === 'diner-go' &&
      DNUI.res &&
      !DNUI.shop &&
      +t.dataset.l === dinerNextLevel(DNUI.res.lv) &&
      window.dinerShopWants()
    ) {
      DNUI.shop = { lv: DNUI.res.lv + 1, mode: DNUI.res.mode, from: DNUI.res.lv, at: performance.now() };
      playEffect('tick', { pitch: 1.2 });
      render();
      return;
    }
    if (
      DNUI.shop &&
      /^diner-(free|buy|sty|stybuy|shopgo|levels)$/.test(a) &&
      performance.now() - (DNUI.shop.at || 0) < 450
    )
      return;
    if (a === 'diner-free') {
      const P = dnProg(),
        k = t.dataset.u || '';
      if (!(P.rw > 0)) return;
      P.rw--;
      P.rwN = (P.rwN || 0) + 1;
      if (k.startsWith('tips')) P.coins = (P.coins || 0) + 300;
      else if (k.startsWith('sty:')) {
        (P.sty = P.sty || {})[k.slice(4)] = 1;
        P.styOn = k.slice(4);
      } else {
        const u = UPS.find(x => x[0] === k);
        if (u) {
          P.up = P.up || {};
          P.up[k] = Math.min(u[3], (P.up[k] || 0) + 1);
        }
      }
      save(P);
      playSound('ding');
      playEffect('coin');
      attempt(() =>
        toast(
          (k.startsWith('tips')
            ? '+300 tips added to your jar'
            : k.startsWith('sty:')
              ? 'New style added and switched on'
              : (UPD[k] ? UPD[k][0] : 'Upgrade') + ' upgraded') + '!',
        ),
      );
      render();
      return;
    }
    if (a === 'diner-stybuy') {
      const P = dnProg(),
        s = t.dataset.s;
      if (STY.some(x => x[0] === s) && !(P.sty || {})[s] && (P.coins || 0) >= STYC) {
        P.coins -= STYC;
        (P.sty = P.sty || {})[s] = 1;
        P.styOn = s;
        save(P);
        playSound('ding');
      }
      render();
      return;
    }
    if (a === 'diner-sty') {
      const P = dnProg(),
        s = t.dataset.s || '';
      if (!s || (P.sty || {})[s]) {
        P.styOn = s;
        save(P);
        playEffect('pop');
      }
      render();
      return;
    }
    if (a === 'diner-shopgo' && DNUI.shop) {
      const Z = DNUI.shop;
      DNUI.shop = null;
      DNUI.res = null;
      DNUI.pick = Z.mode;
      return oa.call(this, 'diner-go', { dataset: { l: String(Z.lv) } }, g);
    }
    if (a === 'diner-levels' || a === 'diner-back') {
      if (DNUI.shop) {
        DNUI.shop = null;
        DNUI.res = null;
        if (a === 'diner-levels') {
          render();
          return;
        }
      }
    }
    return oa.call(this, a, t, g);
  };
}
/* safe saves, more upgrades, stars, equipment, gentle help, new guests, achievements */
