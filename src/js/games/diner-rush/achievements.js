/* Diner Rush: achievements and the restaurant page */
const ACH13 = [
  ['dnSpeed', '🏃', 'Speedy Server', 'Serve 40 guests in one Diner shift', P => ((P.st13 || {}).sv || 0) >= 40],
  [
    'dnKitch',
    '👩‍🍳',
    'Kitchen Commander',
    'Max out every Diner kitchen upgrade',
    P => UPS.filter(u => UPD[u[0]][3] === 'Kitchen').every(u => ((P.up || {})[u[0]] || 0) >= u[3]),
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
            return p === me && !!a[4](dnProg());
          } catch (_) {
            return false;
          }
        },
      ]),
    );
  } catch (e) {
    report(e);
  }
};
setTimeout(achReg, 0);
setTimeout(achReg, 3000);
const achGive = P => {
  P.achR = P.achR || {};
  const got = [];
  ACH13.forEach(a => {
    if (!P.achR[a[0]] && a[4](P)) {
      P.achR[a[0]] = 1;
      P.rw = (P.rw || 0) + 1;
      got.push(a[2]);
    }
  });
  return got;
};
const achToast = got => {
  if (got.length)
    try {
      toast(got.join(', ') + '! Free upgrade pick waiting.');
      gnSfx('ding');
    } catch (e) {
      report(e);
    }
};

/* after each shift */
{
  const d1 = window.dnDone;
  window.dnDone = (g, dn, S) => {
    {
      const P0 = dnProg();
      if (g13(P0)) save(P0);
    }
    d1(g, dn, S);
    try {
      achReg();
      const P = dnProg(),
        cf = S.cfg,
        st = starsOf(cf, S.score),
        solo = dn.mode === 'solo',
        R = DNUI.res || {};
      if (solo) gate(P);
      if (solo) {
        const a = ((P.ad = P.ad || {})[cf.r] = P.ad[cf.r] || { h: [], e: 0 });
        a.h = (a.h || []).concat(st > 0 ? 1 : 0).slice(-5);
        const fails = a.h.filter(x => !x).length;
        if (st === 0 && fails >= 3) a.e = Math.min(0.08, Math.round((a.e + 0.02) * 100) / 100);
        else if (st > 0) a.e = Math.max(0, Math.round((a.e - 0.02) * 100) / 100);
      }
      let bonus = 0;
      if (S.bg) {
        if (!S.left) {
          P.sb = (P.sb || 0) + 2;
          bonus = 1;
          R.bg13 = 1;
        }
        P.s3 = 0;
      } else P.s3 = solo && st === 3 ? (P.s3 || 0) + 1 : solo ? 0 : P.s3 || 0;
      const s = (P.st13 = P.st13 || {});
      s.sv = Math.max(s.sv || 0, S.served || 0);
      if (!S.left && st > 0) s.nw = (s.nw || 0) + 1;
      if (!S.left && st === 3) s.pf = (s.pf || 0) + 1;
      const got = achGive(P);
      if (got.length && DNUI.res) DNUI.res.rw = 1;
      save(P);
      if (bonus) {
        toast('Bonus goal done: +2 stars to spend!');
      }
      setTimeout(() => achToast(got), bonus ? 2200 : 0);
    } catch (e) {
      try {
        console.warn('dn13', e);
      } catch (e) {
        report(e);
      }
    }
  };
}

/* level list: stars, the next restaurant's star goal, new guests */
const starBar = P => {
  const tot = allStars(P),
    w = wallet(P),
    M = P.solo || {},
    nx = CT.find(c => allStars(P) < c[1]);
  let h = `<div style="width:100%;border:2px solid #2A2035;border-radius:14px;background:#FFF8DC;padding:8px 10px;margin:0 0 10px;text-align:left;font-weight:800;color:#2A2035"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span><span style="color:#F5B800">★</span> ${tot} stars earned</span><span>${w} to spend in the shop</span></div>`;
  if (M.wait) {
    const need = GATE[M.wait] - earned(P, 'solo');
    h += `<div style="margin-top:6px;color:#B3261E">Earn ${need} more star${need === 1 ? '' : 's'} to open ${esc(REST[M.wait].name)}. Replay levels for more stars.</div>`;
  }
  if (nx)
    h += `<small style="display:block;margin-top:4px;color:#6C6A78;font-weight:700">New guest at ${nx[1]} stars: ${nx[2].toLowerCase()}</small>`;
  return h + '</div>';
};
{
  const pk1 = window.dinerMenu.picker;
  window.dinerMenu.picker = mode => {
    dnPull();
    const P = dnProg();
    if (g13(P)) {
      gate(P);
      save(P);
    } else {
      const u0 = (P.solo || {}).u,
        w0 = (P.solo || {}).wait;
      gate(P);
      if (P.solo && (P.solo.u !== u0 || P.solo.wait !== w0)) save(P);
    }
    const h = pk1(mode);
    if ((mode || 'solo') !== 'solo') return h;
    const i = h.indexOf('<div class="dnscr">');
    return i < 0 ? starBar(dnProg()) + h : h.slice(0, i + 19) + starBar(dnProg()) + h.slice(i + 19);
  };
}

/* shop: equipment rows */
const MARK13 =
  '<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">Restaurant style';
const STAR = `<span style="color:#F5B800">★</span>`;
const eqRows = () => {
  const P = dnProg(),
    w = wallet(P),
    open = Math.floor(Math.max((P.solo || {}).u || 0, (P.co || {}).u || 0) / 10);
  let h = `<div style="grid-column:1/-1;background:#F1EFF5;padding:5px 10px;text-align:left;font-weight:900;font-size:.75rem;letter-spacing:.06em;color:#6C6A78;text-transform:uppercase">Restaurant equipment <span style="text-transform:none;letter-spacing:0;font-weight:700">· bought with stars · you have ${STAR} ${w}</span></div>`;
  EQ.forEach((list, r) => {
    if (r > open) return;
    list.forEach((e, i) => {
      const own = ((P.eq || {})[r] || {})[e[0]],
        c = EQC[i],
        ok = !own && w >= c;
      h += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:1px solid #E4E1EA;text-align:left;background:#fff"><span style="flex:1;min-width:0"><b>${esc(e[1])}</b><small style="display:block;color:#6C6A78;font-weight:700">${esc(e[2])} in ${esc(REST[r].name)}</small></span>${own ? '<span style="font-weight:900;color:#1F8A3B">Owned</span>' : `<button ${ok ? '' : 'disabled'} data-act="diner-eq" data-e="${r}:${e[0]}" aria-label="Buy ${esc(e[1])} for ${c} stars" style="${btnS(ok)}">★ ${c}</button>`}</div>`;
    });
  });
  return h;
};
{
  const GD = G.diner,
    v1 = GD.view,
    a1 = GD.act;
  GD.view = function (g) {
    let h = v1.call(this, g);
    try {
      if (DNUI.shop && typeof h === 'string' && h.includes('dnshopo')) {
        const i = h.lastIndexOf(MARK13);
        if (i > 0) h = h.slice(0, i) + eqRows() + h.slice(i);
      }
    } catch (e) {
      report(e);
    }
    return h;
  };
  GD.act = async function (a, t, g) {
    if (a === 'diner-eq') {
      if (DNUI.shop && performance.now() - (DNUI.shop.at || 0) < 450) return;
      const P = dnProg(),
        [r, k] = String(t.dataset.e || '').split(':'),
        list = EQ[+r] || [],
        i = list.findIndex(e => e[0] === k);
      if (i >= 0) {
        const c = EQC[i];
        P.eq = P.eq || {};
        const o = (P.eq[r] = P.eq[r] || {});
        if (!o[k] && wallet(P) >= c) {
          o[k] = 1;
          P.ssp = (P.ssp || 0) + c;
          const got = achGive(P);
          save(P);
          gnSfx('ding');
          try {
            toast(list[i][1] + ' added to ' + REST[+r].name + '!');
          } catch (e) {
            report(e);
          }
          setTimeout(() => achToast(got), 1600);
        }
      }
      render();
      return;
    }
    if (a === 'diner-buy' || a === 'diner-free') {
      const r = await a1.call(this, a, t, g);
      try {
        const P = dnProg(),
          got = achGive(P);
        if (got.length) {
          save(P);
          achToast(got);
          render();
        }
      } catch (e) {
        report(e);
      }
      return r;
    }
    /* a locked restaurant can't be started from the results card either */
    const lockMsg = l => {
      const P = dnProg();
      gate(P);
      const M = P.solo || {};
      if ((DNUI.pick || 'solo') === 'solo' && l > (M.u || 0) && M.wait) {
        const need = GATE[M.wait] - earned(P, 'solo');
        try {
          toast('Earn ' + need + ' more star' + (need === 1 ? '' : 's') + ' to open ' + REST[M.wait].name);
        } catch (e) {
          report(e);
        }
        DNUI.res = null;
        DNUI.shop = null;
        render();
        return true;
      }
      return false;
    };
    if (a === 'diner-go' && lockMsg(+t.dataset.l)) return;
    if (a === 'diner-shopgo' && DNUI.shop && lockMsg(DNUI.shop.lv)) return;
    return a1.call(this, a, t, g);
  };
}
/* levels 11-12, her upgrade catalog paid in stars, shared restaurant upgrades in Together */
