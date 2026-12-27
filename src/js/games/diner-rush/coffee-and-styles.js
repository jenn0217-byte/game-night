/* Diner Rush: coffee, cake and the styles you buy */
/* our own little sprites, drawn once: a coffee cup to carry, fries and a cake slice for the menu */
const mk = (w, h, f) => {
  const o = document.createElement('canvas');
  o.width = w;
  o.height = h;
  const c = o.getContext('2d');
  c.lineJoin = 'round';
  c.lineCap = 'round';
  f(c);
  return o.toDataURL();
};
const A = window.GameArt || {};
A.dn_cup = mk(96, 96, c => {
  c.lineWidth = 5;
  c.strokeStyle = OL;
  c.fillStyle = '#E9E4DA';
  c.beginPath();
  c.ellipse(46, 84, 38, 9, 0, 0, 7);
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(74, 52, 13, -1.3, 1.3);
  c.lineWidth = 9;
  c.stroke();
  c.lineWidth = 4;
  c.strokeStyle = '#fff';
  c.beginPath();
  c.arc(74, 52, 13, -1.2, 1.2);
  c.stroke();
  c.strokeStyle = OL;
  c.lineWidth = 5;
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.moveTo(16, 30);
  c.lineTo(76, 30);
  c.lineTo(70, 74);
  c.quadraticCurveTo(46, 84, 22, 74);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#E0457B';
  c.fillRect(19, 46, 55, 9);
  c.strokeRect(19, 46, 55, 9);
  c.fillStyle = '#6B3A1E';
  c.beginPath();
  c.ellipse(46, 30, 30, 7, 0, 0, 7);
  c.fill();
  c.stroke();
  c.fillStyle = '#A0623A';
  c.beginPath();
  c.ellipse(40, 29, 11, 2.6, 0, 0, 7);
  c.fill();
});
A.dn_fries = mk(96, 96, c => {
  c.lineWidth = 5;
  c.strokeStyle = OL;
  [
    [30, 8, -0.18],
    [42, 2, -0.06],
    [54, 5, 0.05],
    [66, 10, 0.2],
    [36, 14, -0.1],
    [60, 15, 0.12],
    [48, 10, 0],
  ].forEach(([x, y, r]) => {
    c.save();
    c.translate(x, y + 40);
    c.rotate(r);
    c.fillStyle = '#FFD34D';
    c.beginPath();
    c.roundRect(-5, -34, 10, 44, 3);
    c.fill();
    c.stroke();
    c.fillStyle = '#F5A300';
    c.fillRect(-1, -30, 3, 36);
    c.restore();
  });
  c.fillStyle = '#E5322B';
  c.beginPath();
  c.moveTo(14, 42);
  c.lineTo(82, 42);
  c.lineTo(74, 92);
  c.lineTo(22, 92);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(48, 66, 10, 0, 7);
  c.fill();
  c.fillStyle = '#E5322B';
  c.font = '900 15px Arial';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('★', 48, 67);
});
A.dn_cake = mk(96, 96, c => {
  c.lineWidth = 5;
  c.strokeStyle = OL;
  c.fillStyle = '#F6EFE6';
  c.beginPath();
  c.ellipse(48, 84, 42, 9, 0, 0, 7);
  c.fill();
  c.stroke();
  c.fillStyle = '#F7D9A8';
  c.beginPath();
  c.moveTo(12, 50);
  c.lineTo(84, 34);
  c.lineTo(84, 74);
  c.lineTo(12, 84);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#FF8FB8';
  c.beginPath();
  c.moveTo(12, 50);
  c.lineTo(84, 34);
  c.lineTo(84, 46);
  c.lineTo(12, 62);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#E5322B';
  c.beginPath();
  c.arc(50, 30, 9, 0, 7);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(50, 22);
  c.quadraticCurveTo(54, 12, 62, 10);
  c.stroke();
});
window.GameArt = A;
/* the teen's seated picture had a milkshake: take it out and give him a hot cocoa mug instead */
['p', 'g', 'y', 'b'].forEach(cl => {
  const k = 'dn_s8' + cl;
  if (!A[k]) return;
  const I = new Image();
  I.onload = () => {
    try {
      const o = document.createElement('canvas');
      o.width = I.naturalWidth;
      o.height = I.naturalHeight;
      const c = o.getContext('2d');
      c.drawImage(I, 0, 0);
      const sx = o.width / 150,
        sy = o.height / 201;
      c.clearRect(95 * sx, 84 * sy, 30 * sx, 45 * sy);
      const d = c.getImageData(90 * sx, 70 * sy, 32 * sx, 16 * sy),
        px = d.data;
      for (let q = 0; q < px.length; q += 4) {
        const r = px[q],
          g = px[q + 1],
          b = px[q + 2];
        if (r > 190 && b > 150 && g < 200 && r - g > 25) px[q + 3] = 0;
      }
      c.putImageData(d, 90 * sx, 70 * sy);
      {
        const e = c.getImageData(86 * sx, 76 * sy, 10 * sx, 14 * sy),
          q = e.data;
        for (let n = 0; n < q.length; n += 4) {
          if (q[n] > 150 && q[n + 1] < 90 && q[n + 2] < 90) q[n + 3] = 0;
        }
        c.putImageData(e, 86 * sx, 76 * sy);
      }
      c.save();
      c.scale(sx, sy);
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.strokeStyle = OL;
      /* iced coffee to go: clear cup, coffee with a milk swirl, dome lid, and the straw he is already sipping */
      c.lineWidth = 2;
      c.fillStyle = 'rgba(225,240,250,.95)';
      c.beginPath();
      c.moveTo(98, 92);
      c.lineTo(121, 92);
      c.lineTo(118, 126);
      c.lineTo(101, 126);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#8A5230';
      c.beginPath();
      c.moveTo(99.3, 98);
      c.lineTo(119.7, 98);
      c.lineTo(117.6, 124.6);
      c.lineTo(101.4, 124.6);
      c.closePath();
      c.fill();
      c.strokeStyle = '#E9C9A8';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(101, 104);
      c.quadraticCurveTo(110, 99, 118, 105);
      c.stroke();
      c.beginPath();
      c.moveTo(102, 111);
      c.quadraticCurveTo(110, 107, 117, 112);
      c.stroke();
      c.fillStyle = '#4C8DF0';
      c.fillRect(100.5, 114, 18, 4.2);
      c.strokeStyle = OL;
      c.lineWidth = 2;
      c.strokeRect(100.5, 114, 18, 4.2);
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath();
      c.moveTo(96.5, 92);
      c.lineTo(122.5, 92);
      c.quadraticCurveTo(122, 85, 109.5, 84);
      c.quadraticCurveTo(97, 85, 96.5, 92);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = OL;
      c.lineWidth = 3.4;
      c.beginPath();
      c.moveTo(97, 83);
      c.lineTo(104, 90);
      c.stroke();
      c.strokeStyle = '#F3B6C4';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(97, 83);
      c.lineTo(104, 90);
      c.stroke();
      c.restore();
      const u = o.toDataURL();
      A[k] = u;
      try {
        im(k).src = u;
      } catch (e) {
        report(e);
      }
    } catch (e) {
      report(e);
    }
  };
  I.src = A[k];
});
/* menu: fries take the milkshake's place; dessert is pie or cake */
FOOD[5] = 'fries';
FOOD[6] = 'cake';

/* upgrades */
const svg = b => `<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true">${b}</svg>`,
  sk = 'stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"';
UPICO.oven = svg(
  `<path d="M6 11a4 4 0 012-7.5A4.5 4.5 0 0116 3.5a4 4 0 012 7.5v3H6z" fill="#fff" ${sk}/><rect x="6" y="14" width="12" height="5" rx="1" fill="#fff" ${sk}/><path d="M9 14v-3M15 14v-3" ${sk}/>`,
);
UPICO.menu = svg(
  `<rect x="5" y="3" width="14" height="18" rx="2" fill="#FFE14A" ${sk}/><path d="M8 8h8M8 12h8M8 16h5" ${sk}/>`,
);
UPICO.coffee = svg(
  `<path d="M4 9h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5z" fill="#fff" ${sk}/><path d="M16 11h2a2.5 2.5 0 010 5h-2" fill="none" ${sk}/><ellipse cx="10" cy="9" rx="6" ry="1.6" fill="#6B3A1E" ${sk}/><path d="M8 5c-1-1 1-2 0-3M12 5c-1-1 1-2 0-3" fill="none" ${sk}/>`,
);
UPICO.sign = svg(
  `<rect x="3" y="5" width="18" height="10" rx="2" fill="#FF6FB0" ${sk}/><path d="M7 15v5M17 15v5" ${sk}/><circle cx="8" cy="10" r="1.5" fill="#FFE14A"/><circle cx="12" cy="10" r="1.5" fill="#FFE14A"/><circle cx="16" cy="10" r="1.5" fill="#FFE14A"/>`,
);

const GIFT = `<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="vertical-align:-.2em" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2" fill="#FF6FB0" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><rect x="2" y="7" width="20" height="4" rx="1.5" fill="#FF8FC4" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 7v14" stroke="#FFD21F" stroke-width="3"/><path d="M12 7c-2-4-6-4-6-1 0 2 4 1 6 1zm0 0c2-4 6-4 6-1 0 2-4 1-6 1z" fill="#FFD21F" stroke="#2A2035" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const JAR = `<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" style="vertical-align:-.18em" aria-hidden="true"><path d="M7 5h10v3l2 3v8a2 2 0 01-2 2H7a2 2 0 01-2-2v-8l2-3z" fill="#BFE6F5" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="10" cy="15" r="2" fill="#F5B800"/><circle cx="14" cy="13" r="2" fill="#F5B800"/></svg>`;
const HOUSE = svg(
  `<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1H4a1 1 0 01-1-1z" fill="#FFE14A" ${sk}/><rect x="9.5" y="14" width="5" height="7" fill="#E5322B" ${sk}/>`,
);
const UPD = {
  shoes: ['Fast shoes', 'Walk faster', 5, 'Waitress'],
  tray: ['Big tray', 'Carry one more thing', 2, 'Waitress'],
  oven: ['Better cook', 'The cook works faster', 5, 'Kitchen'],
  menu: ['Tastier menu', 'Bigger tips', 5, 'Kitchen'],
  snack: ['Snack bowls', 'Tables wait longer', 5, 'Guests'],
  bench: ['Comfy bench', 'The line waits longer', 5, 'Guests'],
  coffee: ['Better coffee', 'Brews faster, more hearts', 5, 'Guests'],
  sign: ['Bright sign', 'More guests come in', 5, 'Guests'],
};
UPS.length = 0;
Object.keys(UPD).forEach(k => UPS.push([k, UPD[k][0], UPD[k][1], UPD[k][2]]));
/* restaurant styles: a new look for every room. Each one you own also makes guests a little more patient */
const STY = [
    [
      'mint',
      'Mint parlor',
      {
        pat: 'check',
        floor: '#E3F7EE',
        floor2: '#D2F0E2',
        plank: null,
        wall: '#F4FFF9',
        stripe: '#2FB58B',
        tint: 'rgba(47,181,139,.12)',
        carpet: '#1E8C6A',
        cf: '#2FB58B',
        cs: '#5CD3A8',
      },
    ],
    [
      'berry',
      'Berry pink',
      {
        pat: 'check',
        floor: '#FCE6F0',
        floor2: '#F7D4E4',
        wall: '#FFF2F8',
        stripe: '#E0457B',
        tint: 'rgba(224,69,123,.12)',
        carpet: '#B8326A',
        cf: '#E0457B',
        cs: '#FF7DB4',
      },
    ],
    [
      'sunny',
      'Sunny side',
      {
        pat: null,
        floor: '#FBE7B0',
        plank: 'rgba(170,120,30,.25)',
        wall: '#FFFBEA',
        stripe: '#F5A300',
        tint: 'rgba(245,163,0,.12)',
        carpet: '#E07A1F',
        cf: '#F09A16',
        cs: '#FFC23D',
      },
    ],
    [
      'night',
      'Neon night',
      {
        pat: 'diamond',
        floor: '#22394A',
        floor2: '#27425A',
        wall: '#1A2E3B',
        stripe: '#3CE0D0',
        tint: 'rgba(60,224,208,.10)',
        carpet: '#2B6E8C',
        cf: '#155A6B',
        cs: '#2A8FA8',
      },
    ],
  ],
  STYC = 1000;
const owned = P => Object.keys((P && P.sty) || {}).filter(k => STY.some(s => s[0] === k)).length;
{
  const th0 = window.dinerRestaurant;
  window.dinerRestaurant = S => {
    const b = th0(S),
      s = S && S.sty && STY.find(x => x[0] === S.sty);
    return s ? Object.assign({}, b, s[2]) : b;
  };
}
const lvOf = (S, k) => (S && S.up && S.up[k]) || 0;
{
  const in0 = D.init;
  D.init = function (S, seed, dn0) {
    in0.call(this, S, seed, dn0);
    const P = dnProg(),
      dn = dn0 || (ARS && ARS.dn) || null;
    S.sty = dn && P.styOn && (P.sty || {})[P.styOn] ? P.styOn : '';
    S.decor = dn ? owned(P) : 0;
    S.drinkMax = 12;
  };
}
/* decor patience: a slower heart drain for every style owned (4% each) */
window.dinerPatienceDrain = S => 1 - 0.03 * ((S && S.decor) || 0);

/* coffee */
window.dinerCoffee = (S, F, T, x, y) => {
  const lv = lvOf(S, 'coffee');
  F.drink = 0;
  S.drinkMax = 12 * (1 - 0.14 * lv) * dinerBonus(S, 'pod');
  S.drinkCd = S.drinkMax;
  love(S, T.c, 2 + 0.4 * lv, x, y - 22);
  dnPop(S, 'COFFEE!', x, y - 20, '#FFB347');
  gnFx('pop', { pitch: 1.15 });
};
/* steam over the pot when it is ready, a filling ring while it brews */
{
  const s0 = window.dinerSigns;
  window.dinerSigns = (c, S, L, t) => {
    s0(c, S, L, t);
    try {
      const x = L.x1 - 6,
        y = L.K - 15;
      if (S.drinkCd > 0 && !(S.fl && S.fl.some(F => F.drink))) {
        const f = S.net && S.net.role === 'guest' ? 0.5 : 1 - Math.max(0, S.drinkCd) / (S.drinkMax || 12);
        c.fillStyle = 'rgba(255,255,255,.92)';
        c.strokeStyle = OL;
        c.lineWidth = 0.3;
        c.beginPath();
        c.arc(x + 5.6, y - 3.6, 2.3, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = '#8A4B2A';
        c.beginPath();
        c.moveTo(x + 5.6, y - 3.6);
        c.arc(x + 5.6, y - 3.6, 2.3, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2);
        c.closePath();
        c.fill();
      } else {
        c.strokeStyle = 'rgba(255,255,255,.95)';
        c.lineWidth = 0.8;
        for (let k = 0; k < 2; k++) {
          const ph = (t / 900 + k * 0.5) % 1;
          c.globalAlpha = Math.sin(ph * Math.PI) * 0.9;
          c.beginPath();
          const bx = x - 1 + k * 2,
            by = y - 3 - ph * 5;
          c.moveTo(bx, by + 2);
          c.quadraticCurveTo(bx - 1, by + 1, bx, by);
          c.quadraticCurveTo(bx + 1, by - 1, bx, by - 2);
          c.stroke();
        }
        c.globalAlpha = 1;
      }
    } catch (e) {
      report(e);
    }
  };
}

/* double tap: tip + dishes in one trip */
window.dinerDoubleTap = (S, F, o, pi) => {
  if (o.k !== 'tab') return false;
  const ex = F.q.find(q => q.k === 'tab' && q.i === o.i);
  const T = S.tab[o.i];
  if (!ex || !T || ex.clr || T.st !== 'check') return false;
  if (window.dinerLoad(F) >= window.dinerTrayRoom(S, F) || F.dish >= dinerDishRoom(S, F)) {
    window.dinerHandsFull(S, F);
    return true;
  }
  ex.clr = 1;
  if (pi === S.meI) {
    const L = D.lay(S);
    dnPop(S, 'TIP + CLEAR', L.tab[o.i][0], L.tab[o.i][1] - 20, '#7CFF8A');
    gnFx('tick', { pitch: 1.5 });
  }
  return true;
};
window.dinerClearTable = (S, F, T, i, x, y) => {
  if (T.st !== 'dirty' || T.c) return;
  if (window.dinerLoad(F) >= window.dinerTrayRoom(S, F) || F.dish >= dinerDishRoom(S, F)) {
    window.dinerHandsFull(S, F);
    return;
  }
  F.dish++;
  T.st = 'free';
  act(S, 'clear', 20, x, y - 24);
  setTimeout(() => {
    gnFx('clank', { vol: 0.35 });
  }, 140);
};
/* a little plate on your queue number when that stop will also clear the table */
{
  const q0 = window.dinerQueue;
  window.dinerQueue = (c, S, L) => {
    q0(c, S, L);
    try {
      const F = S.fl[S.meI];
      if (!F) return;
      F.q.forEach((q, k) => {
        if (!q.clr) return;
        const p = qSpot(S, L, q);
        if (!p) return;
        const x = p[0] + 3.6,
          y = p[1] - 2.6;
        c.fillStyle = '#fff';
        c.strokeStyle = HUDT.ink;
        c.lineWidth = 0.45;
        c.beginPath();
        c.ellipse(x, y, 2.9, 1.9, 0, 0, 7);
        c.fill();
        c.stroke();
        c.strokeStyle = '#9AA6B0';
        c.lineWidth = 0.35;
        c.beginPath();
        c.ellipse(x, y, 1.7, 1.05, 0, 0, 7);
        c.stroke();
        c.fillStyle = '#3DB65A';
        c.beginPath();
        c.arc(x + 2.6, y - 1.5, 1.05, 0, 7);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 0.3;
        c.beginPath();
        c.moveTo(x + 2.1, y - 1.5);
        c.lineTo(x + 2.5, y - 1.1);
        c.lineTo(x + 3.1, y - 1.9);
        c.stroke();
      });
    } catch (e) {
      report(e);
    }
  };
}

/* the chef wears a star for every Better cook level */
{
  const s0 = window.dinerSigns;
  window.dinerSigns = (c, S, L, t) => {
    s0(c, S, L, t);
    const n = lvOf(S, 'oven');
    if (!n) return;
    const cx = L.chef[0] + Math.sin(t / 1100) * 8,
      y = L.K - 25.5;
    for (let k = 0; k < n; k++) {
      const x = cx + (k - (n - 1) / 2) * 2.6;
      c.fillStyle = '#FFD21F';
      c.strokeStyle = OL;
      c.lineWidth = 0.25;
      c.beginPath();
      for (let j = 0; j < 10; j++) {
        const r = j % 2 ? 0.55 : 1.25,
          a = -Math.PI / 2 + (j * Math.PI) / 5;
        c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      c.closePath();
      c.fill();
      c.stroke();
    }
  };
}

/* rewards: first clear of levels 2, 4, 6, 8 in each restaurant gives a free pick */
/* menus scroll inside their card (the page itself is locked while a game is open) */
const dnFit = () => {
  document.querySelectorAll('#view .dnscr2').forEach(el => {
    if (!el.TiltState) {
      el.TiltState = 1;
      el.addEventListener('touchmove', e => e.stopPropagation(), { passive: true });
    }
  });
  document.querySelectorAll('#view .dnscr').forEach(el => {
    const r = el.getBoundingClientRect(),
      h = Math.max(160, Math.floor(innerHeight - Math.max(0, r.top) - 10));
    el.style.maxHeight = h + 'px';
    el.style.overflowY = 'auto';
    el.style.overscrollBehavior = 'contain';
    el.style.webkitOverflowScrolling = 'touch';
    el.style.width = '100%';
    el.style.paddingBottom = '6px';
    if (!el.TiltState) {
      el.TiltState = 1;
      el.addEventListener('touchmove', e => e.stopPropagation(), { passive: true });
    }
  });
};
const dnFitSoon = () => {
  requestAnimationFrame(() => {
    dnFit();
    setTimeout(dnFit, 120);
  });
};
addEventListener('resize', () => {
  if (document.querySelector('#view .dnscr')) dnFit();
});
document.addEventListener(
  'click',
  e => {
    const b = e.target && e.target.closest && e.target.closest('[data-act]');
    if (b && b.dataset.act === 'home') {
      DNUI.shop = null;
    }
  },
  true,
);
const save = P => {
  Saved.set('gn-diner-prog', JSON.stringify(P));
};
{
  const d0 = window.dnDone;
  window.dnDone = (g, dn, S) => {
    const lv = S.cfg.lv,
      b = ((dnProg()[dn.mode] || {}).s || {})[lv] || 0;
    d0(g, dn, S);
    const st = starsOf(S.cfg, S.score);
    if (!b && st > 0 && lv < 50 && [1, 3, 5, 7].includes(lv % 10)) {
      const P = dnProg();
      P.rw = (P.rw || 0) + 1;
      save(P);
      if (DNUI.res) DNUI.res.rw = 1;
    }
  };
}
const opts = P => {
  const up = P.up || {},
    n = P.rwN || 0,
    c = UPS.filter(u => (up[u[0]] || 0) < u[3]).map(u => u[0]);
  STY.forEach(s => {
    if (!(P.sty || {})[s[0]]) c.push('sty:' + s[0]);
  });
  const h = k => {
    let x = 0;
    for (const ch of k + n) x = (x * 31 + ch.charCodeAt(0)) % 9973;
    return x;
  };
  c.sort((a, b) => h(a) - h(b));
  const o = c.slice(0, 2);
  while (o.length < 2) o.push('tips' + o.length);
  return o;
};
const can = P => {
  const up = P.up || {},
    co = P.coins || 0;
  return UPS.some(u => (up[u[0]] || 0) < u[3] && co >= upCost(up[u[0]] || 0, u[0]));
};
window.dinerShopWants = () => {
  const P = dnProg();
  return (P.rw || 0) > 0 || can(P);
};
const btnS = (on, y) =>
  `border:2px solid ${on ? '#2A2035' : '#D8D5DF'};border-radius:99px;background:${on ? y || '#FFD400' : '#F6F5F9'};color:${on ? '#2A2035' : '#9A96A8'};font:inherit;font-weight:900;padding:6px 12px;min-width:74px;min-height:44px;cursor:${on ? 'pointer' : 'default'}`;
const optCard = (k, P) => {
  if (k.startsWith('tips')) return { ic: JAR, nm: '300 tips', ds: 'Straight into your tip jar' };
  if (k.startsWith('sty:')) {
    const s = STY.find(x => x[0] === k.slice(4));
    return { ic: sw(s), nm: s[1] + ' style', ds: 'A new look for your diner' };
  }
  const u = UPD[k],
    lv = (P.up || {})[k] || 0;
  return { ic: UPICO[k], nm: u[0] + (u[2] > 1 ? ' ' + (lv + 1) : ''), ds: u[1] };
};
const sw = s =>
  `<span style="display:inline-block;width:1.3em;height:1.3em;border-radius:50%;border:2px solid #2A2035;background:linear-gradient(135deg,${s[2].stripe} 0 50%,${s[2].floor} 50%);vertical-align:-.25em"></span>`;
