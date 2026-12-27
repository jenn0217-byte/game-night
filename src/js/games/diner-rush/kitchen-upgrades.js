/* Diner Rush: saved progress, equipment and what each upgrade does */
const K13 = 'gn-diner-prog',
  BAK = 'gn-diner-prog-bak';
/* online copy of your progress, so a lost or wiped phone never loses it */
let pushT = 0;
const dnPush = P => {
  try {
    if (typeof store === 'undefined' || !store.db || !me || (typeof practice !== 'undefined' && practice)) return;
    const c = JSON.parse(JSON.stringify(P));
    clearTimeout(pushT);
    pushT = setTimeout(() => {
      store.db
        .doc('meta/diner')
        .set({ [me]: c }, { merge: true })
        .catch(() => {});
    }, 1500);
  } catch (e) {
    report(e);
  }
};
let pulled = 0;
const dnPull = () => {
  if (pulled) return;
  try {
    if (typeof store === 'undefined' || !store.db || !me || (typeof practice !== 'undefined' && practice)) return;
    pulled = 1;
    store.db
      .doc('meta/diner')
      .get()
      .then(s => {
        const d = s && s.exists ? s.data() : null,
          R = d && d[me];
        if (!R || typeof R !== 'object') return;
        const L = dnProg();
        if (!Object.keys(L).length || (R.at || 0) > (L.at || 0) + 2000) {
          Saved.set(K13, JSON.stringify(R));
          try {
            render();
          } catch (e) {
            report(e);
          }
        }
      })
      .catch(() => {
        pulled = 0;
      });
  } catch (e) {
    report(e);
  }
};
/* every save keeps the one before it, and a damaged save falls back to that copy */
try {
  const SP = Storage.prototype;
  if (!SP.sheetsReady) {
    SP.sheetsReady = 1;
    const g0 = SP.getItem,
      s0 = SP.setItem;
    SP.setItem = function (k, v) {
      if (k === K13 && this === window.localStorage) {
        try {
          const o = g0.call(this, K13);
          if (o) {
            JSON.parse(o);
            s0.call(this, BAK, o);
          }
        } catch (e) {
          report(e);
        }
        try {
          const P = JSON.parse(v);
          if (P && typeof P === 'object') {
            P.v = 2;
            P.at = Date.now();
            v = JSON.stringify(P);
            dnPush(P);
          }
        } catch (e) {
          report(e);
        }
      }
      return s0.call(this, k, v);
    };
    SP.getItem = function (k) {
      const v = g0.call(this, k);
      if (k === K13 && this === window.localStorage) {
        let ok = false;
        try {
          const P = JSON.parse(v);
          ok = !!P && typeof P === 'object';
        } catch (e) {
          report(e);
        }
        if (!ok) {
          const b = g0.call(this, BAK);
          if (b) return b;
        }
      }
      return v;
    };
  }
} catch (e) {
  report(e);
}

/* six more upgrades (tips), 2 levels each */
Object.assign(UPD, {
  pad: ['Order pad', 'Guests choose 15% faster per level', 2, 'Waitress'],
  serve: ['Friendly smile', 'Waiting tables 10% calmer per level, more hearts', 2, 'Waitress'],
  clear: ['Bus tub', 'Carry one more dirty plate per level', 2, 'Waitress'],
  station: ['Second cook', 'Kitchen 15% faster per level when 2+ orders cook', 2, 'Kitchen'],
  tables: ['Comfy tables', 'Guests eat 10% faster per level', 2, 'Guests'],
  equip: ['Quick reset', 'Podium and coffee 10% quicker per level', 2, 'Guests'],
});
window.DINER_UPGRADES = {
  pad: [400, 1200],
  serve: [400, 1200],
  clear: [500, 1300],
  station: [500, 1300],
  tables: [400, 1200],
  equip: [400, 1200],
};
UPS.length = 0;
['Waitress', 'Kitchen', 'Guests'].forEach(gp =>
  Object.keys(UPD).forEach(k => {
    if (UPD[k][3] === gp) UPS.push([k, UPD[k][0], UPD[k][1], UPD[k][2]]);
  }),
);
UPICO.pad = svg(
  `<rect x="6" y="3" width="12" height="18" rx="2" fill="#fff" ${sk}/><path d="M9 8h6M9 12h6M9 16h4" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round"/>`,
);
UPICO.serve = svg(
  `<circle cx="12" cy="12" r="9" fill="#FFE14A" ${sk}/><circle cx="9" cy="10" r="1.2" fill="#2A2035"/><circle cx="15" cy="10" r="1.2" fill="#2A2035"/><path d="M8 14c2 3 6 3 8 0" fill="none" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round"/>`,
);
UPICO.clear = svg(
  `<path d="M3 9h18l-2 10H5z" fill="#9BD8FF" ${sk}/><ellipse cx="12" cy="9" rx="7" ry="2" fill="#fff" ${sk}/>`,
);
UPICO.station = svg(
  `<path d="M7 11a4 4 0 113-6 4 4 0 117 3 3 3 0 01-2 5H8a3 3 0 01-1-2z" fill="#fff" ${sk}/><rect x="8" y="13" width="9" height="7" rx="1" fill="#fff" ${sk}/>`,
);
UPICO.tables = svg(
  `<rect x="3" y="8" width="18" height="4" rx="1.5" fill="#C98A4B" ${sk}/><path d="M6 12v8M18 12v8" ${sk}/>`,
);
UPICO.equip = svg(
  `<circle cx="12" cy="13" r="8" fill="#fff" ${sk}/><path d="M12 8v5l3 2" stroke="#2A2035" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M10 3h4" ${sk}/>`,
);

/* restaurant equipment, bought with stars */
const EQ = [
    [
      ['grill', 'Double burger grill', 'Food cooks 10% faster', 'cook'],
      ['soda', 'Faster soda fountain', 'Podium and coffee 10% quicker', 'equip'],
      ['dess', 'Specialty dessert menu', 'Tips 8% bigger', 'tip'],
    ],
    [
      ['blend', 'Smoothie blender bar', 'Food cooks 10% faster', 'cook'],
      ['torch', 'Tiki torches', 'Guests 8% more patient', 'pat'],
      ['fruit', 'Fruit platter menu', 'Tips 8% bigger', 'tip'],
    ],
    [
      ['grill2', 'Second grill', 'Food cooks 10% faster', 'cook'],
      ['view', 'Ocean view booths', 'Guests 8% more patient', 'pat'],
      ['catch', 'Fresh catch menu', 'Tips 8% bigger', 'tip'],
    ],
    [
      ['brick', 'Brick pizza oven', 'Food cooks 10% faster', 'cook'],
      ['bread', 'Breadstick basket', 'Guests 8% more patient', 'pat'],
      ['patio', 'Garden patio', 'Guests eat 10% faster', 'eat'],
    ],
    [
      ['cart', 'Dessert cart', 'Tips 8% bigger', 'tip'],
      ['velvet', 'Velvet booths', 'Guests 8% more patient', 'pat'],
      ['espr', 'Espresso machine', 'Podium and coffee 10% quicker', 'equip'],
    ],
  ],
  EQC = [4, 6, 8];
const earned = (P, m) => Object.values((P[m] || {}).s || {}).reduce((a, b) => a + (+b || 0), 0);
const allStars = P => earned(P, 'solo') + earned(P, 'co');
const wallet = P => Math.max(0, allStars(P) + (P.sb || 0) - (P.ssp || 0));
/* stars open the next restaurant (solo). Anything already open stays open. */
const GATE = [0, 12, 26, 42, 60];
const gate = P => {
  const M = P.solo;
  if (!M) return;
  const g13 = (P.g13 || {}).solo || 0,
    tot = earned(P, 'solo');
  M.wait = 0;
  for (let r = 1; r < REST.length; r++) {
    const first = r * 10;
    if (g13 >= first) continue;
    const cleared = ((M.s || {})[first - 1] || 0) > 0;
    if ((M.u || 0) >= first - 1 && cleared) {
      if (tot >= GATE[r]) {
        if (M.u < first) M.u = first;
      } else {
        M.u = first - 1;
        M.wait = r;
        break;
      }
    }
  }
};
const g13 = P => {
  if (!P.g13) {
    P.g13 = { solo: (P.solo || {}).u || 0, co: (P.co || {}).u || 0 };
    return true;
  }
  return false;
};
/* new kinds of guests, opened by your total stars (solo shifts) */
const CT = [
  ['exec', 10, 'EXECUTIVE', '#1F4FA8', 'In a hurry, but tips double'],
  ['gen', 20, 'BIG TIPPER', '#1F8A3B', 'Keep them happy for a huge tip'],
  ['spec', 35, 'SPECIAL ORDER', '#D97F08', 'Their food takes longer, tips double'],
  ['fam', 50, 'FAMILY', '#2E9E5B', 'A group of four, tips big'],
];

/* each restaurant's own twist in its later levels (levels 6-10) */
const MECH = [
  [
    'shake',
    'Milkshakes!',
    'Pink MILKSHAKE guests want a shake. Grab a drink at the drink station and bring it over for a big tip',
  ],
  [
    'torch',
    'Tiki torches!',
    'When the torch by the door goes out the line gets grumpy. Tap the podium to light it again',
  ],
  [
    'flip',
    'Grill flip!',
    'When FLIP! shows over the kitchen, tap the kitchen to flip the food. It cooks much faster. Wait too long and it burns',
  ],
  ['hot', 'Hot pizza!', 'Serve food within 8 seconds of it reaching the counter for a HOT! bonus tip'],
  ['spot', 'Spotlight!', 'Collect the check from the table in the spotlight for almost double tips'],
];
try {
  MECH.forEach((m, r) => {
    const n = r * 10 + 5;
    NEWS[n] = (NEWS[n] ? NEWS[n] + ' ' : '') + m[1] + ' ' + m[2] + '.';
  });
} catch (e) {
  report(e);
}
window.dinerTick = (S, L, dt) => {
  try {
    const m = S.mech;
    if (!m || S.phase === 'intro') return;
    if (!S.mi && S.t > 0.3) {
      S.mi = 1;
      const d = MECH.find(x => x[0] === m);
      dnPop(S, 'NEW HERE: ' + d[1].toUpperCase(), L.W / 2, 34, '#FFE14A', true);
      gnFx('chime');
    }
    if (m === 'torch' && !S.torOut) {
      S.tor -= dt;
      if (S.tor <= 0) {
        S.torOut = 1;
        dnPop(S, 'TORCH OUT!', L.pod[0], L.pod[1] - 20, '#FF8A3D');
        gnFx('thunk', { pitch: 1.2 });
      }
    }
    if (m === 'flip')
      S.kit.forEach(k => {
        if (k.t0 == null) k.t0 = k.t;
        if (!k.fl && k.t < k.t0 * 0.55) {
          k.fl = 1;
          k.fw = 3.5;
        } else if (k.fl === 1) {
          k.fw -= dt;
          if (k.fw <= 0) {
            k.fl = 2;
            k.t += 1.5;
            dnPop(S, 'BURNT!', L.clip[0] + 4, L.clip[1] - 22, '#9A96A8');
          }
        }
      });
    if (m === 'spot') {
      if (S.spot != null && !(S.tab[S.spot] && S.tab[S.spot].c)) S.spT = Math.min(S.spT, 0.8);
      S.spT -= dt;
      if (S.spT <= 0) {
        const occ = S.tab.map((T, i) => (T.c && T.st !== 'dirty' ? i : -1)).filter(i => i >= 0);
        S.spot = occ.length ? occ[Math.floor(S.rnd() * occ.length)] : null;
        S.spT = 12;
      }
    }
  } catch (e) {
    report(e);
  }
};
window.dinerFlipAll = (S, F) => {
  if (S.mech !== 'flip') return;
  let n = 0;
  S.kit.forEach(k => {
    if (k.fl === 1) {
      k.fl = 2;
      k.t *= 0.35;
      n++;
    }
  });
  if (n) {
    try {
      const L = D.lay(S);
      dnPop(S, 'FLIPPED!', L.clip[0] + 4, L.clip[1] - 22, '#FFB347');
      gnFx('pop', { pitch: 1.3 });
    } catch (e) {
      report(e);
    }
  }
};
window.dinerRelightTorch = (S, F) => {
  if (S.mech !== 'torch' || !S.torOut) return;
  S.torOut = 0;
  S.tor = 12 + S.rnd() * 10;
  try {
    const L = D.lay(S);
    dnPop(S, 'TORCH LIT!', L.pod[0], L.pod[1] - 20, '#FFB347');
    gnFx('pop');
  } catch (e) {
    report(e);
  }
};
window.dinerPassed = (S, k) => {
  if (S.mech !== 'hot') return;
  const T = S.tab[k.i];
  if (T) T.hotT = S.t;
};
{
  const cf0 = window.dinerCoffee;
  window.dinerCoffee = (S, F, T, x, y) => {
    const c = T && T.c,
      want = c && c.shake && !c.shook;
    cf0(S, F, T, x, y);
    if (want) {
      c.shook = 1;
      try {
        love(S, c, 1.5, x, y - 22);
      } catch (e) {
        report(e);
      }
      dnPop(S, 'MILKSHAKE!', x, y - 28, '#FF8FC4');
    }
  };
}
{
  const s1 = window.dinerSigns;
  window.dinerSigns = (c, S, L, t) => {
    s1(c, S, L, t);
    try {
      const m = S.mech;
      if (!m || S.phase !== 'play') return;
      const blink = Math.sin(t / 160) > 0;
      if (m === 'torch') {
        const x = L.pod[0] - 8,
          y = L.pod[1] + 2;
        c.fillStyle = '#8A5A2E';
        c.strokeStyle = OL;
        c.lineWidth = 0.3;
        c.fillRect(x - 1, y - 16, 2, 16);
        c.strokeRect(x - 1, y - 16, 2, 16);
        c.fillStyle = '#C98A4B';
        c.fillRect(x - 2, y - 18, 4, 3);
        if (!S.torOut) {
          const f = 1 + Math.sin(t / 90) * 0.15;
          c.fillStyle = '#FF8A1F';
          c.beginPath();
          c.ellipse(x, y - 21, 2.6 * f, 4 * f, 0, 0, 7);
          c.fill();
          c.fillStyle = '#FFE14A';
          c.beginPath();
          c.ellipse(x, y - 20.2, 1.3, 2.2, 0, 0, 7);
          c.fill();
        } else {
          c.fillStyle = 'rgba(120,120,130,.6)';
          for (let q = 0; q < 2; q++) {
            const ph = (t / 500 + q * 0.5) % 1;
            c.beginPath();
            c.arc(x + q, y - 20 - ph * 6, 1.2 + ph, 0, 7);
            c.fill();
          }
          if (blink) pill(c, 'Tap podium to relight', L.pod[0] + 4, L.pod[1] - 30, '#E5322B', '#fff');
        }
      }
      if (m === 'flip' && S.kit.some(k => k.fl === 1) && blink)
        pill(c, 'FLIP!', L.clip[0] + 6, L.clip[1] - 24, '#FFB347', '#2A2035');
      if (m === 'hot')
        S.pass.forEach((o, j) => {
          if (!o) return;
          const T = S.tab[o.i];
          if (T && T.hotT != null && S.t - T.hotT < 8)
            pill(c, 'HOT ' + Math.ceil(8 - (S.t - T.hotT)), L.pass[j][0], L.pass[j][1] - 12, '#FF7A1A', '#fff');
        });
      if (m === 'spot' && S.spot != null && S.tab[S.spot] && S.tab[S.spot].c) {
        const [x, y] = L.tab[S.spot];
        c.fillStyle = 'rgba(255,236,140,.28)';
        c.beginPath();
        c.moveTo(x - 3, 0);
        c.lineTo(x + 3, 0);
        c.lineTo(x + 16, y + 6);
        c.lineTo(x - 16, y + 6);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(255,236,140,.35)';
        c.beginPath();
        c.ellipse(x, y + 2, 16, 6, 0, 0, 7);
        c.fill();
      }
    } catch (e) {
      report(e);
    }
  };
}

/* what each upgrade, item, guest and the gentle help do in play */
const has = (S, e) => !!(S && S.eqs && S.eqs.includes(e));
window.dinerBonus = (S, kind, x) => {
  try {
    const u = k => lvOf(S, k);
    let f = 1;
    if (kind === 'menu') return 1 + 0.15 * u('pad');
    if (kind === 'eat') return (1 + 0.1 * u('tables')) * (has(S, 'eat') ? 1.1 : 1);
    if (kind === 'pat') {
      const T = x;
      if (T && (T.st === 'wait' || T.st === 'kitchen' || T.st === 'kitchen0')) f *= 1 - 0.1 * u('serve');
      if (has(S, 'pat')) f *= 0.92;
      if (T && T.c && T.c.exec) f *= 1.6;
      if (T && T.c && T.c.shake && !T.c.shook) f *= 1.25;
      return f;
    }
    if (kind === 'line') {
      if (has(S, 'pat')) f *= 0.92;
      if (x && x.exec) f *= 1.6;
      if (S.mech === 'torch' && S.torOut) f *= 1.4;
      return f;
    }
    if (kind === 'tip') {
      const c = x || {};
      if (has(S, 'tip')) f *= 1.08;
      if (c.exec) f *= 2.2;
      if (c.gen) f *= c.p >= 3.5 ? 1.8 : 1.2;
      if (c.spec) f *= 2;
      if (c.fam) f *= 1.8;
      if (c.hot) f *= 1.5;
      if (c.shook) f *= 1.5;
      if (S.mech === 'spot' && S.spot != null && S.tab && S.tab[S.spot] && S.tab[S.spot].c === c) {
        f *= 1.8;
        try {
          const L = D.lay(S);
          dnPop(S, 'SPOTLIGHT!', L.tab[S.spot][0], L.tab[S.spot][1] - 38, '#FFE14A');
        } catch (e) {
          report(e);
        }
      }
      return f;
    }
    if (kind === 'kit') {
      if (S.kit && S.kit.length >= 2) f *= 1 + 0.15 * u('station');
      if (has(S, 'cook')) f *= 1.1;
      const T = x && S.tab && S.tab[x.i];
      if (T && T.c && T.c.spec) f /= 1.4;
      return f;
    }
    if (kind === 'pod') return 1 / (1 + 0.1 * u('equip') + (has(S, 'equip') ? 0.1 : 0));
    return 1;
  } catch (_) {
    return 1;
  }
};
window.dinerServeBonus = (S, T) => {
  let h = 0.4 * lvOf(S, 'serve');
  try {
    if (S.mech === 'hot' && T && T.c && T.hotT != null && S.t - T.hotT < 8) {
      T.c.hot = 1;
      h += 0.5;
      const L = D.lay(S),
        i = S.tab.indexOf(T);
      if (i >= 0) dnPop(S, 'HOT!', L.tab[i][0], L.tab[i][1] - 34, '#FF7A1A');
    }
  } catch (e) {
    report(e);
  }
  return h;
};
window.dinerDishRoom = (S, F) => 2 + (((F && F.up) || (S && S.up) || {}).clear || 0);
/* a bigger bus tub also means dirty plates take less room in your hands */
{
  const ld0 = window.dinerLoad;
  window.dinerLoad = F => {
    const n = ld0(F),
      cl = window.dinerClearLevel || 0;
    if (!cl || !F || !F.dish) return n;
    return n - F.dish + Math.ceil(F.dish / (1 + cl));
  };
}
window.dinerGuestExtras = (S, g) => {
  try {
    if (S.mech === 'shake' && !g.critic && !g.thief && S.rnd() < 0.18) {
      g.shake = 1;
      return g;
    }
    if (!S.ct || !S.ct.length || g.critic || g.baby || g.vip || g.loud || g.book || g.big || g.party || g.thief)
      return g;
    const r = S.rnd;
    if (r() > 0.16) return g;
    const k = S.ct[Math.floor(r() * S.ct.length)];
    if (k === 'fam') {
      if (g.n < 2 || (g.n < 3 && dinerBigTablesFull(S))) return g;
      g.n = 4;
      const c0 = g.cols[0],
        c1 = g.cols[g.cols.length - 1];
      g.cols = [c0, c0, c1, c1];
      if (S.cfg.baby) g.baby = 1;
    }
    g[k] = 1;
    if (!S.seen13) S.seen13 = {};
    if (!S.seen13[k]) {
      S.seen13[k] = 1;
      const P = dnProg();
      P.cseen = P.cseen || {};
      if (!P.cseen[k]) {
        P.cseen[k] = 1;
        save(P);
        const d = CT.find(x => x[0] === k),
          L = D.lay(S);
        dnPop(S, 'NEW GUEST: ' + d[2] + '!', L.W / 2, 36, d[3], true);
        setTimeout(() => {
          dnPop(S, d[4], L.W / 2, 44, '#fff');
        }, 900);
        gnFx('chime');
      }
    }
  } catch (e) {
    report(e);
  }
  return g;
};

{
  const in1 = D.init;
  D.init = function (S, seed, dn0) {
    in1.call(this, S, seed, dn0);
    try {
      const dn = dn0 || (ARS && ARS.dn) || null;
      S.mech = dn && S.cfg && S.cfg.k >= 5 ? (MECH[S.cfg.r] || [''])[0] : '';
      S.tor = 14;
      S.torOut = 0;
      S.spot = null;
      S.spT = 3;
      S.mi = 0;
      S.eqs = [];
      S.ct = [];
      S.ease = 0;
      S.bg = 0;
      window.dinerClearLevel = lvOf(S, 'clear');
      if (!dn) return;
      const P = dnProg(),
        r = (S.cfg && S.cfg.r) || 0,
        own = (P.eq || {})[r] || {};
      S.eqs = (EQ[r] || []).filter(e => own[e[0]]).map(e => e[3]);
      if (dn.mode === 'solo' && !S.cfg.co) {
        const tot = allStars(P);
        S.ct = CT.filter(c => tot >= c[1]).map(c => c[0]);
        const e = ((P.ad || {})[r] || {}).e || 0;
        if (e > 0) {
          S.cfg.rate *= 1 - e;
          S.cfg.calm *= 1 - e;
          S.ease = e;
        }
        if ((P.s3 || 0) >= 3) S.bg = 1;
      }
    } catch (e) {
      report(e);
    }
  };
}
/* the 3-star streak bonus goal sits under the score while it is on */
{
  const s0 = window.dinerSigns;
  window.dinerSigns = (c, S, L, t) => {
    s0(c, S, L, t);
    try {
      if (S.bg && S.phase === 'play') {
        const ok = !S.left;
        pill(
          c,
          ok ? 'BONUS: NOBODY WALKS OUT  +2 STARS' : 'BONUS MISSED',
          L.W / 2,
          L.K - 31,
          ok ? '#3DB65A' : '#9A96A8',
          '#fff',
        );
      }
    } catch (e) {
      report(e);
    }
  };
}

/* arcade achievements, each one gives one free pick */
