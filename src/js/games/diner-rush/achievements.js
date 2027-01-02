/* Diner Rush: achievements and the restaurant page */
const ACH13 = [
  ['dnSpeed', '🏃', 'Speedy Server', 'Serve 40 guests in one Diner shift', P => ((P.st13 || {}).sv || 0) >= 40],
  [
    'dnKitch',
    '👩‍🍳',
    'Kitchen Commander',
    'Max out every Diner kitchen upgrade',
    P => UPS.filter(u => SERVER_UPGRADES[u[0]][3] === 'Kitchen').every(u => ((P.up || {})[u[0]] || 0) >= u[3]),
  ],
  [
    'dnFav',
    '💖',
    'Customer Favorite',
    'Finish 5 Diner shifts with nobody walking out',
    P => ((P.st13 || {}).nw || 0) >= 5,
  ],
  [
    'dnPerf',
    '✨',
    'Perfect Service',
    'Get 3 stars in a Diner shift with nobody walking out',
    P => ((P.st13 || {}).pf || 0) >= 1,
  ],
  [
    'dnMenu',
    '📋',
    'Menu Master',
    'Own all 3 pieces of equipment in one restaurant',
    P => Object.values(P.eq || {}).some(o => Object.keys(o || {}).length >= 3),
  ],
  [
    'dnStar',
    '🌟',
    'Restaurant Superstar',
    '3 stars on every level of one restaurant',
    P =>
      REST.some((_, r) =>
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].every(
          k => (((P.solo || {}).s || {})[r * 10 + k] || 0) >= 3 || (((P.co || {}).s || {})[r * 10 + k] || 0) >= 3,
        ),
      ),
  ],
  [
    'dnDuo',
    '🤝',
    'Dynamic Duo',
    'Get 3 stars in a Diner shift together',
    P => Object.values((P.co || {}).s || {}).some(v => v >= 3),
  ],
];
const achReg = () => {
  try {
    if (typeof ACH === 'undefined' || ACH.some(a => a[0] === 'dnSpeed')) return;

    ACH13.forEach(a =>
      ACH.push([
        a[0],
        a[1],
        a[2],
        a[3],
        (w, all, p) => {
          try {
            return p === me && !!a[4](dinerProgress());
          } catch (_) {
            return false;
          }
        },
      ]),
    );
  } catch (error) {
    report(error);
  }
};
setTimeout(achReg, 0);
setTimeout(achReg, 3000);
const achGive = progress => {
  progress.achR = progress.achR || {};
  const got = [];
  ACH13.forEach(a => {
    if (!progress.achR[a[0]] && a[4](progress)) {
      progress.achR[a[0]] = 1;
      progress.rw = (progress.rw || 0) + 1;
      got.push(a[2]);
    }
  });
  return got;
};
const achToast = got => {
  if (got.length)
    attempt(() => {
      toast(got.join(', ') + '! Free upgrade pick waiting.');
      playSound('ding');
    });
};

/* after each shift */

window.dnSaveAchievements = (game, dn, state) => {
  {
    const P0 = dinerProgress();
    if (g13(P0)) save(P0);
  }
  window.dnSaveStyles(game, dn, state);
  try {
    achReg();
    const progress = dinerProgress(),
      settings = state.cfg,
      stars = starsOf(settings, state.score),
      solo = dn.mode === 'solo';
    if (solo) gate(progress);
    if (solo) {
      const a = ((progress.ad = progress.ad || {})[settings.r] = progress.ad[settings.r] || { h: [], e: 0 });
      a.h = (a.h || []).concat(stars > 0 ? 1 : 0).slice(-5);
      const fails = a.h.filter(x => !x).length;
      if (stars === 0 && fails >= 3) a.e = Math.min(0.08, Math.round((a.e + 0.02) * 100) / 100);
      else if (stars > 0) a.e = Math.max(0, Math.round((a.e - 0.02) * 100) / 100);
    }
    let bonus = 0;
    if (state.bg) {
      if (!state.left) {
        progress.sb = (progress.sb || 0) + 2;
        bonus = 1;
      }
      progress.s3 = 0;
    } else progress.s3 = solo && stars === 3 ? (progress.s3 || 0) + 1 : solo ? 0 : progress.s3 || 0;
    const stats = (progress.st13 = progress.st13 || {});
    stats.sv = Math.max(stats.sv || 0, state.served || 0);
    if (!state.left && stars > 0) stats.nw = (stats.nw || 0) + 1;
    if (!state.left && stars === 3) stats.pf = (stats.pf || 0) + 1;
    const got = achGive(progress);
    if (got.length && dinerUi.res) dinerUi.res.rw = 1;
    save(progress);
    if (bonus) {
      toast('Bonus goal done: +2 stars to spend!');
    }
    setTimeout(() => achToast(got), bonus ? 2200 : 0);
  } catch (error) {
    attempt(() => console.warn('dn13', error));
  }
};

/* level list: stars, the next restaurant's star goal, new guests */
const starBar = P => {
  const tot = allStars(P),
    w = wallet(P),
    solo = P.solo || {},
    nx = CUSTOMER_KINDS.find(c => allStars(P) < c[1]);
  let h = `<div style="width:100%;border:2px solid #2A2035;border-radius:14px;background:#FFF8DC;padding:8px 10px;margin:0 0 10px;text-align:left;font-weight:800;color:#2A2035"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span><span style="color:#F5B800">★</span> ${earned(P, 'solo')} of ${DINER_LEVELS * 3} stars</span><span>${w} to spend on upgrades</span></div>`;
  if (solo.wait) {
    const need = GATE[solo.wait] - earned(P, 'solo');
    h += `<div style="margin-top:6px;color:#B3261E">Earn ${need} more star${need === 1 ? '' : 's'} to open ${esc(REST[solo.wait].name)}. Replay levels for more stars.</div>`;
  }
  if (nx)
    h += `<small style="display:block;margin-top:4px;color:#6C6A78;font-weight:700">${nx[1] - tot} more to meet a new guest: ${nx[2].toLowerCase()}</small>`;
  return h + '</div>';
};
addStep(dinerMenu, 'homeCard', (next, scored) => {
  DNP.all();
  return next(scored);
});
addStep(dinerMenu, 'picker', (next, mode) => {
  DinerBackup.ask();
  DNP.all();
  const progress = dinerProgress();
  if (g13(progress)) {
    gate(progress);
    save(progress);
  } else {
    const u0 = (progress.solo || {}).u,
      wait = (progress.solo || {}).wait;
    gate(progress);
    if (progress.solo && (progress.solo.u !== u0 || progress.solo.wait !== wait)) save(progress);
  }
  const h = next(mode);
  if ((mode || 'solo') !== 'solo') return h;
  const i = h.indexOf('<div class="dnscr">');
  return i < 0 ? starBar(dinerProgress()) + h : h.slice(0, i + 19) + starBar(dinerProgress()) + h.slice(i + 19);
});

/* shop: equipment rows */
const MARK13 =
  '<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">Restaurant style';
const equipmentRows = () => {
  const progress = dinerProgress(),
    w = wallet(progress),
    open = Math.floor(Math.max((progress.solo || {}).u || 0, (progress.co || {}).u || 0) / 10);
  /* the restaurant of the next shift comes first */
  const next = dinerRoomOf(dinerUi.shop ? dinerUi.shop.lv : 0),
    rooms = EQUIPMENT_ITEMS.map((list, r) => r).sort((a, b) => (b === next) - (a === next) || a - b);
  let h = `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">Restaurant equipment <span style="text-transform:none;letter-spacing:0;font-weight:700">· one restaurant each</span></div>`;
  rooms.forEach(r => {
    if (r > open) return;
    EQUIPMENT_ITEMS[r].forEach((e, i) => {
      const own = ((progress.eq || {})[r] || {})[e[0]],
        c = EQUIPMENT_COSTS[i],
        ok = !own && w >= c;
      h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff">${shopPicture(e[0])}<span style="flex:1;min-width:0"><b>${esc(e[1])}</b><small style="display:block;color:#6C6A78;font-weight:700">${esc(e[2])} in ${esc(REST[r].name)}</small></span>${own ? '<span style="font-weight:900;color:#1F8A3B">Owned</span>' : `<button ${ok ? '' : 'disabled'} data-act="diner-eq" data-e="${r}:${e[0]}" aria-label="Buy ${esc(e[1])} for ${c} stars" style="${buttonStyle(ok)}">★ ${c}</button>`}</div>`;
    });
  });
  return h;
};
{
  const diner = G.diner;
  addStep(diner, 'view', (next, game) => {
    let h = next(game);
    attempt(() => {
      if (dinerUi.shop && typeof h === 'string' && h.includes('dnshopo')) {
        const lastIndex = h.lastIndexOf(MARK13);
        if (lastIndex > 0) h = h.slice(0, lastIndex) + equipmentRows() + h.slice(lastIndex);
      }
    });
    return h;
  });
  addStep(diner, 'act', async (next, action, element, game) => {
    if (action === 'diner-eq') {
      if (dinerUi.shop && performance.now() - (dinerUi.shop.at || 0) < 450) return;
      const progress = dinerProgress(),
        [r, k] = String(element.dataset.e || '').split(':'),
        list = EQUIPMENT_ITEMS[+r] || [],
        i = list.findIndex(e => e[0] === k);
      if (i >= 0) {
        const c = EQUIPMENT_COSTS[i];
        progress.eq = progress.eq || {};
        const o = (progress.eq[r] = progress.eq[r] || {});
        if (!o[k] && wallet(progress) >= c) {
          o[k] = 1;
          progress.ssp = (progress.ssp || 0) + c;
          const got = achGive(progress);
          save(progress);
          playSound('ding');
          attempt(() => toast(list[i][1] + ' added to ' + REST[+r].name + '!'));
          setTimeout(() => achToast(got), 1600);
        }
      }
      render();
      return;
    }
    if (action === 'diner-buy' || action === 'diner-free') {
      const r = await next(action, element, game);
      attempt(() => {
        const progress = dinerProgress(),
          got = achGive(progress);
        if (got.length) {
          save(progress);
          achToast(got);
          render();
        }
      });
      return r;
    }
    /* a locked restaurant can't be started from the results card either */
    const lockMsg = l => {
      const progress = dinerProgress();
      gate(progress);
      const solo = progress.solo || {};
      if ((dinerUi.pick || 'solo') === 'solo' && l > (solo.u || 0) && solo.wait) {
        const need = GATE[solo.wait] - earned(progress, 'solo');
        attempt(() =>
          toast('Earn ' + need + ' more star' + (need === 1 ? '' : 's') + ' to open ' + REST[solo.wait].name),
        );
        dinerUi.res = null;
        dinerUi.shop = null;
        render();
        return true;
      }
      return false;
    };
    if (action === 'diner-go' && lockMsg(+element.dataset.l)) return;
    if (action === 'diner-shopgo' && dinerUi.shop && lockMsg(dinerUi.shop.lv)) return;
    return next(action, element, game);
  });
}
/* levels 11-12, her upgrade catalog paid in stars, shared restaurant upgrades in Together */
