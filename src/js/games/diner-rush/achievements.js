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
  let h = `<div style="width:100%;border:2px solid #2A2035;border-radius:14px;background:#FFF8DC;padding:8px 10px;margin:0 0 10px;text-align:left;font-weight:800;color:#2A2035"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span><span style="color:#F5B800">★</span> ${earned(P, 'solo')} of ${DINER_LEVELS * 3} stars</span><span>${w} to spend in the shop</span></div>`;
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
/* a picture for everything a restaurant can buy */
const EQUIPMENT_ICONS = (() => {
  const line = 'stroke="#2A2035" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"',
    bun = `<path d="M5 9a7 5 0 0114 0z" fill="#E9A04B" ${line}/><path d="M4.5 12h15" ${line}/><path d="M5 14h14v1a2 2 0 01-2 2H7a2 2 0 01-2-2z" fill="#E9A04B" ${line}/>`,
    grill = `<path d="M4 9h16l-2 7H6z" fill="#5B6270" ${line}/><path d="M8 16l-2 5M16 16l2 5" ${line}/>`,
    flames = `<path d="M9 7c-1-2 1-2 0-4M15 7c-1-2 1-2 0-4" fill="none" ${line}/>`,
    booth = fill =>
      `<path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v8H4z" fill="${fill}" ${line}/><path d="M9.3 4v10M14.7 4v10" ${line}/><rect x="3" y="13" width="18" height="5" rx="2" fill="${fill}" ${line}/><path d="M6 18v2.5M18 18v2.5" ${line}/>`;
  const pictures = {
    grill: bun + `<path d="M7 21h10" stroke="#FF8A1F" stroke-width="2.2" stroke-linecap="round"/>`,
    soda: `<path d="M7 8h10l-1.2 13H8.2z" fill="#FF6B7A" ${line}/><path d="M6 8h12M12 8l2-5h3" fill="none" ${line}/><circle cx="11" cy="13" r="1" fill="#fff"/><circle cx="13.5" cy="16.5" r="1" fill="#fff"/>`,
    dess: `<path d="M3 17L20 9v8z" fill="#FFE9B8" ${line}/><path d="M3 17L20 9c-3-3-8-2-10 1z" fill="#FF9CC0" ${line}/><path d="M3 17h17v3H3z" fill="#E9A04B" ${line}/><circle cx="13" cy="5.5" r="2" fill="#E5322B" ${line}/>`,
    blend: `<path d="M7 3h10l-1.5 11h-7z" fill="#C9F0D2" ${line}/><path d="M8 9h8l-.7 5H8.7z" fill="#FF9CC0"/><path d="M7 3h10l-1.5 11h-7z" fill="none" ${line}/><path d="M7.5 14h9l1.5 7H6z" fill="#8A5BD6" ${line}/><circle cx="12" cy="17.5" r="1.2" fill="#fff"/>`,
    torch: `<path d="M12 2c3 3 4 4.5 4 6.5a4 4 0 01-8 0C8 7 10 5.5 12 2z" fill="#FF8A1F" ${line}/><path d="M8 11.5h8l-1.5 4h-5z" fill="#C98A4B" ${line}/><path d="M12 15.5V22" stroke="#2A2035" stroke-width="2.4" stroke-linecap="round"/>`,
    fruit: `<path d="M12 9V4M12 6l-4-3M12 6l4-3" stroke="#2E9E5B" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="12" cy="13" rx="5" ry="6" fill="#FFC93C" ${line}/><path d="M9 10l6 6M15 10l-6 6" stroke="#C97F08" stroke-width="1.2"/><path d="M3 18h18c-1 3-4 4-9 4s-8-1-9-4z" fill="#9BD8FF" ${line}/>`,
    grill2: flames + grill,
    view: booth('#58B7E8'),
    catch: `<path d="M3 12c3-5 10-6 14-1l4-3v8l-4-3c-4 5-11 4-14-1z" fill="#6FC3E8" ${line}/><circle cx="7.5" cy="11.2" r="1.2" fill="#2A2035"/><path d="M11.5 9.5c1 1.5 1 3.5 0 5" fill="none" ${line}/>`,
    brick: `<path d="M3 21V12a9 8 0 0118 0v9z" fill="#D9694A" ${line}/><path d="M7.5 21v-5a4.5 4 0 019 0v5z" fill="#2A2035"/><path d="M12 14.5c2 2 2.5 3 2.5 4.2a2.5 2.3 0 01-5 0c0-1.2 1-2.2 2.5-4.2z" fill="#FFB52E"/><path d="M4 11h3.5M16.5 11H20M9 6.5h2" ${line}/>`,
    bread: `<path d="M8 13L6.5 4.5M12 13V3M16 13l1.5-8.5" stroke="#2A2035" stroke-width="5" stroke-linecap="round"/><path d="M8 13L6.5 4.5M12 13V3M16 13l1.5-8.5" stroke="#E9A04B" stroke-width="2.6" stroke-linecap="round"/><path d="M3 12h18l-2 9H5z" fill="#C98A4B" ${line}/><path d="M5 16.5h14" ${line}/>`,
    patio: `<path d="M2.5 10C4 5 8 3 12 3s8 2 9.5 7z" fill="#4DB86A" ${line}/><path d="M8.5 10C9 6 10.5 3.5 12 3c1.5.5 3 3 3.5 7" fill="#fff" ${line}/><path d="M12 10v11M7 21h10" ${line}/>`,
    cart: `<path d="M4 6h15v4H4zM4 13h15v4H4z" fill="#FFD9E8" ${line}/><path d="M4 4v13M19 3v14M19 3h2.5" ${line}/><circle cx="7" cy="20" r="1.8" fill="#fff" ${line}/><circle cx="16" cy="20" r="1.8" fill="#fff" ${line}/>`,
    velvet: booth('#8A3FA8'),
    espr: `<path d="M4 4h16v5H4zM5 9h4v9H5z" fill="#D5DAE2" ${line}/><path d="M4 18h16v3H4z" fill="#8A94A3" ${line}/><path d="M12 9h5v2h-5zM14.5 11v1.5" fill="#2A2035" ${line}/><path d="M12 14h5v2a2 2 0 01-2 2h-1a2 2 0 01-2-2z" fill="#fff" ${line}/>`,
  };
  return Object.fromEntries(Object.entries(pictures).map(([k, picture]) => [k, svg(picture)]));
})();
/* the same picture for the restaurant itself: finer lines, light from above. A canvas, empty until the picture is there */
const equipmentImages = {};
window.dinerEquipmentImage = name => {
  if (!equipmentImages[name]) {
    const canvas = (equipmentImages[name] = document.createElement('canvas')),
      image = new Image();
    canvas.width = canvas.height = 256;
    image.onload = () => {
      const ctx = canvas.getContext('2d'),
        light = ctx.createLinearGradient(60, 0, 120, 256);
      light.addColorStop(0, 'rgba(255,255,255,.42)');
      light.addColorStop(0.45, 'rgba(255,255,255,0)');
      light.addColorStop(0.55, 'rgba(30,10,40,0)');
      light.addColorStop(1, 'rgba(30,10,40,.34)');
      ctx.drawImage(image, 0, 0, 256, 256);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, 256, 256);
    };
    image.src =
      'data:image/svg+xml,' +
      encodeURIComponent(
        EQUIPMENT_ICONS[name]
          .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
          .replace(/(width|height)="1.3em"/g, '$1="256"')
          .replace(/stroke-width="1.6"/g, 'stroke-width="1"'),
      );
  }
  return equipmentImages[name];
};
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
      h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="font-size:1.3rem">${EQUIPMENT_ICONS[e[0]]}</span><span style="flex:1;min-width:0"><b>${esc(e[1])}</b><small style="display:block;color:#6C6A78;font-weight:700">${esc(e[2])} in ${esc(REST[r].name)}</small></span>${own ? '<span style="font-weight:900;color:#1F8A3B">Owned</span>' : `<button ${ok ? '' : 'disabled'} data-act="diner-eq" data-e="${r}:${e[0]}" aria-label="Buy ${esc(e[1])} for ${c} stars" style="${buttonStyle(ok)}">★ ${c}</button>`}</div>`;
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
