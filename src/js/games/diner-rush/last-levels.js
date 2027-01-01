/* Diner Rush: levels 11 and 12 of every restaurant */
{
  /* levels 11 and 12 for every restaurant. Old level ids never move: 11 and 12 of restaurant r are ids 50+2r and 51+2r */
  const G15 = [
    [2150, 5300],
    [2500, 6150],
    [5600, 11950],
    [6800, 14450],
    [9150, 17300],
    [10750, 20350],
    [15450, 29800],
    [19650, 37850],
    [24050, 47700],
    [28050, 55650],
  ]; // G15END
  if (GOALS.length === 50) G15.forEach(game => GOALS.push(game));
  window.dinerNextLevel = level =>
    level < 50
      ? level % 10 === 9
        ? 50 + 2 * Math.floor(level / 10)
        : level + 1
      : (level - 50) % 2 === 0
        ? level + 1
        : dinerRoomOf(level) < REST.length - 1
          ? (dinerRoomOf(level) + 1) * 10
          : null;
  window.dinerIsOpen = (S_, u, n) =>
    n < 50
      ? n <= u
      : (n - 50) % 2 === 0
        ? ((S_ || {})[dinerRoomOf(n) * 10 + 9] || 0) > 0
        : ((S_ || {})[n - 1] || 0) > 0;
  window.dinerOpen = (mode, n) => {
    const M = dinerProgress()[mode] || {};
    return dinerIsOpen(M.s || {}, Math.min(49, M.u || 0), n);
  };
  window.dinerRestaurantStars = (S_, r) => {
    let t = 0;
    for (let k = 0; k < 12; k++) t += (S_ || {})[dinerLevelNumber(r, k)] || 0;
    return t;
  };
  NEWS[50] = (NEWS[50] ? NEWS[50] + ' ' : '') + 'Two harder levels to finish each restaurant. Level 12 is its finale.';

  /*
   * her catalog: restaurant upgrades (shared) and server upgrades (yours). Same keys and levels
   * as before, so nothing owned is lost
   */
  Object.assign(SERVER_UPGRADES, {
    host: ['Host stand', 'Guests sit down happier: +⅓ heart per level', 3, 'Guests'],
    skill: ['Serving skills', 'Walk 10% faster per level while carrying food', 2, 'Waitress'],
  });
  const DS = {
    shoes: 'Walk 8% faster per level',
    tray: 'Carry 1 more thing per level',
    oven: 'Kitchen cooks 9% faster per level',
    menu: 'Tips 5% bigger per level',
    snack: 'Seated guests 7% more patient per level',
    bench: 'The line waits 8% longer per level',
    coffee: 'Coffee brews 14% faster per level, more hearts',
    sign: '6% more guests per level',
    pad: 'Guests choose 15% faster per level',
    serve: 'Waiting tables 10% calmer per level',
    clear: 'Carry 1 more dirty plate per level',
    station: 'Kitchen 15% faster per level with 2+ orders',
    tables: 'Guests eat 10% faster per level',
    equip: 'Podium and coffee 10% quicker per level',
  };
  Object.keys(DS).forEach(k => {
    if (SERVER_UPGRADES[k]) SERVER_UPGRADES[k][1] = DS[k];
  });
  UPS.length = 0;
  ['Waitress', 'Kitchen', 'Guests'].forEach(gp =>
    Object.keys(SERVER_UPGRADES).forEach(k => {
      if (SERVER_UPGRADES[k][3] === gp)
        UPS.push([k, SERVER_UPGRADES[k][0], SERVER_UPGRADES[k][1], SERVER_UPGRADES[k][2]]);
    }),
  );
  UPGRADE_ICONS.host = svg(
    `<rect x="7" y="9" width="10" height="11" rx="1.5" fill="#C98A4B" ${sk}/><path d="M5 9h14" ${sk}/><path d="M9 6h6v3H9z" fill="#fff" ${sk}/><circle cx="12" cy="14.5" r="2" fill="#FF6FB0" ${sk}/>`,
  );
  UPGRADE_ICONS.skill = svg(
    `<ellipse cx="12" cy="15" rx="8" ry="2.6" fill="#E8EDF1" ${sk}/><path d="M6 14a6 6 0 0112 0z" fill="#FFB347" ${sk}/><path d="M2 9h4M1 12h4" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round"/>`,
  );
  const SRV = ['shoes', 'tray', 'pad', 'serve', 'clear', 'skill'];
  /* upgrades you can see in the restaurant say so when you buy the first level */
  const NOW_IN_THE_ROOM = {
    snack: 'There are snack bowls on every table now!',
    bench: 'The line has a comfy bench now!',
    tables: 'Every table has a lace cloth now!',
    sign: 'Lights glow around your door now!',
    station: 'A second cook works in your kitchen now!',
  };
  window.dinerRestaurantUpgrades = Object.keys(SERVER_UPGRADES).filter(k => !SRV.includes(k));
  const SC5 = [2, 3, 5, 7, 9],
    SCP = {
      tray: [4, 7],
      pad: [3, 6],
      serve: [3, 6],
      clear: [3, 6],
      skill: [4, 7],
      station: [6, 10],
      tables: [4, 7],
      equip: [4, 7],
      host: [3, 5, 8],
    },
    STYS = 8;
  window.DINER_UPGRADES = Object.fromEntries(Object.keys(SERVER_UPGRADES).map(k => [k, SCP[k] || SC5]));
  window.dinerHostBonus = state => 0.35 * upgradeLevel(state, 'host');

  /* one time: leftover tips become bonus stars (250 tips = 1 star, up to 60) */
  const conv = progress => {
    if (progress.v15) return false;
    progress.v15 = 1;
    const n = Math.min(60, Math.floor(Math.max(0, progress.coins || 0) / 250));
    progress.sb = (progress.sb || 0) + n;
    progress.tconv = n;
    progress.tleft = progress.coins || 0;
    return true;
  };
  const convSay = P => {
    if (P.tconv > 0 && !P.tsaid) {
      P.tsaid = 1;
      save(P);
      setTimeout(() => {
        toast(
          'Upgrades cost stars now. Your ' +
            (P.tleft || 0).toLocaleString() +
            ' leftover tips became ' +
            P.tconv +
            ' bonus stars!',
        );
      }, 500);
    }
  };

  /* Together: the guest sends upgrades + equipment; the host's room uses the best of both */
  window.dinerSharedUpgrades = () => {
    const progress = dinerProgress();
    return Object.assign({}, progress.up || {}, { equipment: progress.eq || {} });
  };
  window.dinerMergeEquipment = (state, u) => {
    attempt(() => {
      const r = (state.cfg && state.cfg.r) || 0,
        o = ((u && u.equipment) || {})[r] || {};
      state.eqs = state.eqs || [];
      (EQUIPMENT_ITEMS[r] || []).forEach(e => {
        if (o[e[0]] && !state.eqs.includes(e[3])) state.eqs.push(e[3]);
      });
    });
  };

  window.dinerShopWants = () => {
    const progress = dinerProgress(),
      w = wallet(progress);
    return (
      (progress.rw || 0) > 0 ||
      UPS.some(u => {
        const l = (progress.up || {})[u[0]] || 0;
        return l < u[3] && w >= upCost(l, u[0]);
      })
    );
  };

  /* the shop */
  const row = (k, P, w) => {
    const u = SERVER_UPGRADES[k],
      l = (P.up || {})[k] || 0,
      mx = u[2],
      cost = upCost(l, k),
      full = l >= mx,
      ok = !full && w >= cost;
    return `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${UPGRADE_ICONS[k] || '⭐'}</span><span style="flex:1;min-width:0"><b style="white-space:nowrap">${esc(u[0])}</b> <span style="font-size:.7rem;white-space:nowrap">${'●'.repeat(l)}<span style="color:#D8D5DF">${'●'.repeat(Math.max(0, mx - l))}</span></span><small style="display:block;color:#6C6A78;font-weight:700">${esc(u[1])}</small></span>${full ? '<span style="font-weight:900;color:#1F8A3B">Max</span>' : `<button ${ok ? '' : 'disabled'} data-act="diner-buy" data-u="${k}" aria-label="Buy ${esc(u[0])} for ${cost} stars" style="${buttonStyle(ok)}">★ ${cost}</button>`}</div>`;
  };
  const sec = (t, s) =>
    `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">${t}${s ? ` <span style="text-transform:none;letter-spacing:0;font-weight:700">· ${s}</span>` : ''}</div>`;
  const shop15 = () => {
    const shop = dinerUi.shop,
      progress = dinerProgress(),
      w = wallet(progress),
      rw = progress.rw || 0,
      level = shop.lv,
      R = REST[dinerRoomOf(level)];
    const hd = `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between;text-align:left"><div><div style="font-weight:900;font-size:1.15rem;line-height:1.2">${shop.from != null ? 'Before your next shift' : 'Upgrades'}</div><small style="color:#6C6A78;font-weight:700">Next: ${esc(R.name)} ${dinerNumberInRoom(level) + 1}</small></div><span style="background:#FFF5CC;border:2px solid #2A2035;border-radius:99px;padding:4px 12px;color:#2A2035;font-weight:900;white-space:nowrap"><span style="color:#F5B800">★</span> ${w} to spend</span></div>`;
    let h = '';
    if (rw > 0) {
      h += `<div style="width:100%;border:2px solid #2A2035;border-radius:16px;background:#FFF1B8;padding:10px;margin-bottom:10px;box-shadow:0 3px 0 #2A2035"><b>${GIFT} Reward! Pick one free${rw > 1 ? ' (' + rw + ' waiting)' : ''}</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">`;
      opts(progress).forEach(k => {
        const o = k.startsWith('tips')
          ? { ic: '<span style="color:#F5B800">★</span>', nm: '2 stars', ds: 'Two more stars to spend' }
          : optCard(k, progress);
        h += `<button data-act="diner-free" data-u="${k}" style="border:2px solid #2A2035;border-radius:14px;background:#fff;padding:8px 6px;font:inherit;color:#2A2035;cursor:pointer;min-height:44px"><span style="font-size:1.4rem">${o.ic}</span><br><b>${esc(o.nm)}</b><br><small style="color:#6C6A78;font-weight:700">${esc(o.ds)}</small><br><span style="display:inline-block;margin-top:6px;background:#3DB65A;color:#fff;border-radius:99px;padding:2px 10px;font-weight:900;font-size:.8rem">FREE</span></button>`;
      });
      h += '</div></div>';
    }
    h += `<p style="margin:0 0 8px;text-align:left;color:#6C6A78;font-weight:700;font-size:.85rem">Every new star you earn in a level is one to spend here.</p>`;
    h += `<div class="dnupg" style="width:100%;border:2px solid #2A2035;border-radius:16px;overflow:hidden;display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));background:#fff">`;
    h += sec('Restaurant upgrades', 'shared when together');
    dinerRestaurantUpgrades.forEach(dinerRestaurantUpgrade => (h += row(dinerRestaurantUpgrade, progress, w)));
    h += sec('Your server upgrades', 'yours alone');
    SRV.forEach(k => (h += row(k, progress, w)));
    h += equipmentRows();
    h += sec('Restaurant style', 'guests 3% calmer each');
    const styOn = progress.styOn || '',
      mine = progress.sty || {};
    h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${HOUSE}</span><span style="flex:1"><b>Each restaurant's own look</b></span>${styOn ? `<button data-act="diner-sty" data-s="" style="${buttonStyle(1, '#fff')}">Use</button>` : '<span style="font-weight:900;color:#1F8A3B">In use</span>'}</div>`;
    STY.forEach(s => {
      const has = mine[s[0]],
        ok = w >= STYS;
      h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff">${sw(s)}<span style="flex:1"><b>${s[1]}</b></span>${has ? (styOn === s[0] ? '<span style="font-weight:900;color:#1F8A3B">In use</span>' : `<button data-act="diner-sty" data-s="${s[0]}" style="${buttonStyle(1, '#fff')}">Use</button>`) : `<button ${ok ? '' : 'disabled'} data-act="diner-stybuy" data-s="${s[0]}" aria-label="Buy ${s[1]} for ${STYS} stars" style="${buttonStyle(ok)}">★ ${STYS}</button>`}</div>`;
    });
    h += '</div>';
    const ft = `<div style="display:flex;gap:10px;align-items:center"><button class="btn ghost" style="flex:0 0 auto;min-width:96px;margin:0" data-act="diner-levels">Levels</button><button class="btn arcplay" style="flex:1;margin:0" data-act="diner-shopgo"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>Start level ${dinerNumberInRoom(level) + 1}</button></div>`;
    return `<div class="dnshopo" style="position:fixed;left:0;top:0;width:100vw;height:100dvh;z-index:60;background:rgba(42,32,53,.6);display:flex;align-items:stretch;justify-content:center;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box"><div style="background:#fff;border:2px solid #2A2035;border-radius:20px;width:min(100%,780px);display:flex;flex-direction:column;overflow:hidden;color:#2A2035"><div style="padding:10px 14px;border-bottom:1px solid #E4E1EA">${hd}</div><div class="dnscr2" style="flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px">${h}</div><div style="padding:8px 12px;border-top:1px solid #E4E1EA">${ft}</div></div></div>`;
  };

  {
    addStep(dinerMenu, 'picker', (next, mode) => {
      const progress = dinerProgress();
      if (conv(progress)) save(progress);
      convSay(dinerProgress());
      return next(mode).replace(
        'Upgrades and styles</button>',
        'Upgrades <span style="opacity:.8">· ★ ' + wallet(dinerProgress()) + ' to spend</span></button>',
      );
    });
  }

  window.dnDone = (game, dn, state) => {
    {
      const P0 = dinerProgress();
      if (conv(P0)) save(P0);
    }
    window.dnSaveAchievements(game, dn, state);
  };

  {
    const diner = G.diner;
    addStep(diner, 'view', (next, game) => {
      let h = next(game);
      try {
        if (dinerUi.shop && typeof h === 'string') {
          const i = h.indexOf('<div class="dnshopo"');
          if (i >= 0) h = h.slice(0, i) + shop15();
        }
      } catch (error) {
        attempt(() => console.warn('dn15 shop', error));
      }
      return h;
    });
    addStep(diner, 'act', async (next, action, element, game) => {
      if (dinerUi.shop && /^diner-(buy|stybuy|free)$/.test(action) && performance.now() - (dinerUi.shop.at || 0) < 450)
        return;
      if (action === 'diner-shop') {
        const progress = dinerProgress();
        if (conv(progress)) save(progress);
      }
      if (action === 'diner-buy') {
        const progress = dinerProgress();
        conv(progress);
        const up = (progress.up = progress.up || {}),
          u = UPS.find(x => x[0] === element.dataset.u);
        if (!u) return;
        const lv = up[u[0]] || 0,
          cost = upCost(lv, u[0]);
        if (lv < u[3] && wallet(progress) >= cost) {
          progress.ssp = (progress.ssp || 0) + cost;
          up[u[0]] = lv + 1;
          const got = achGive(progress);
          save(progress);
          playSound('ding');
          toast((!lv && NOW_IN_THE_ROOM[u[0]]) || u[1] + ' is now level ' + (lv + 1) + '!');
          setTimeout(() => achToast(got), 1600);
        }
        render();
        return;
      }
      if (action === 'diner-stybuy') {
        const progress = dinerProgress();
        conv(progress);
        const s = element.dataset.s;
        if (STY.some(x => x[0] === s) && !(progress.sty || {})[s] && wallet(progress) >= STYS) {
          progress.ssp = (progress.ssp || 0) + STYS;
          (progress.sty = progress.sty || {})[s] = 1;
          progress.styOn = s;
          save(progress);
          playSound('ding');
        }
        render();
        return;
      }
      if (action === 'diner-free' && String(element.dataset.u || '').startsWith('tips')) {
        const progress = dinerProgress();
        if (!(progress.rw > 0)) return;
        progress.rw--;
        progress.rwN = (progress.rwN || 0) + 1;
        progress.sb = (progress.sb || 0) + 2;
        save(progress);
        playSound('ding');
        toast('+2 stars to spend!');
        render();
        return;
      }
      return next(action, element, game);
    });
  }
}
