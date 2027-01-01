/* Diner Rush: coffee, cake and the styles you buy */
/* our own little sprites, drawn once: a coffee cup to carry, fries and a cake slice for the menu */
const mk = (w, h, f) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  f(ctx);
  return canvas.toDataURL();
};
const A = window.GameArt || {};
A.dn_cup = mk(96, 96, ctx => {
  ctx.lineWidth = 5;
  ctx.strokeStyle = OL;
  ctx.fillStyle = '#E9E4DA';
  ctx.beginPath();
  ctx.ellipse(46, 84, 38, 9, 0, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(74, 52, 13, -1.3, 1.3);
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fff';
  ctx.beginPath();
  ctx.arc(74, 52, 13, -1.2, 1.2);
  ctx.stroke();
  ctx.strokeStyle = OL;
  ctx.lineWidth = 5;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(16, 30);
  ctx.lineTo(76, 30);
  ctx.lineTo(70, 74);
  ctx.quadraticCurveTo(46, 84, 22, 74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#E0457B';
  ctx.fillRect(19, 46, 55, 9);
  ctx.strokeRect(19, 46, 55, 9);
  ctx.fillStyle = '#6B3A1E';
  ctx.beginPath();
  ctx.ellipse(46, 30, 30, 7, 0, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#A0623A';
  ctx.beginPath();
  ctx.ellipse(40, 29, 11, 2.6, 0, 0, 7);
  ctx.fill();
});
A.dn_fries = mk(96, 96, ctx => {
  ctx.lineWidth = 5;
  ctx.strokeStyle = OL;
  [
    [30, 8, -0.18],
    [42, 2, -0.06],
    [54, 5, 0.05],
    [66, 10, 0.2],
    [36, 14, -0.1],
    [60, 15, 0.12],
    [48, 10, 0],
  ].forEach(([x, y, r]) => {
    ctx.save();
    ctx.translate(x, y + 40);
    ctx.rotate(r);
    ctx.fillStyle = '#FFD34D';
    ctx.beginPath();
    ctx.roundRect(-5, -34, 10, 44, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F5A300';
    ctx.fillRect(-1, -30, 3, 36);
    ctx.restore();
  });
  ctx.fillStyle = '#E5322B';
  ctx.beginPath();
  ctx.moveTo(14, 42);
  ctx.lineTo(82, 42);
  ctx.lineTo(74, 92);
  ctx.lineTo(22, 92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(48, 66, 10, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#E5322B';
  ctx.font = '900 15px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', 48, 67);
});
A.dn_cake = mk(96, 96, ctx => {
  ctx.lineWidth = 5;
  ctx.strokeStyle = OL;
  ctx.fillStyle = '#F6EFE6';
  ctx.beginPath();
  ctx.ellipse(48, 84, 42, 9, 0, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F7D9A8';
  ctx.beginPath();
  ctx.moveTo(12, 50);
  ctx.lineTo(84, 34);
  ctx.lineTo(84, 74);
  ctx.lineTo(12, 84);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FF8FB8';
  ctx.beginPath();
  ctx.moveTo(12, 50);
  ctx.lineTo(84, 34);
  ctx.lineTo(84, 46);
  ctx.lineTo(12, 62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#E5322B';
  ctx.beginPath();
  ctx.arc(50, 30, 9, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(50, 22);
  ctx.quadraticCurveTo(54, 12, 62, 10);
  ctx.stroke();
});
window.GameArt = A;
/* the teen's seated picture had a milkshake: take it out and give him a hot cocoa mug instead */
['p', 'g', 'y', 'b'].forEach(cl => {
  const k = 'dn_s8' + cl;
  if (!A[k]) return;
  const image = new Image();
  image.onload = () => {
    attempt(() => {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const sx = canvas.width / 150,
        sy = canvas.height / 201;
      ctx.clearRect(95 * sx, 84 * sy, 30 * sx, 45 * sy);
      const imageData = ctx.getImageData(90 * sx, 70 * sy, 32 * sx, 16 * sy),
        px = imageData.data;
      for (let q = 0; q < px.length; q += 4) {
        const r = px[q],
          g = px[q + 1],
          b = px[q + 2];
        if (r > 190 && b > 150 && g < 200 && r - g > 25) px[q + 3] = 0;
      }
      ctx.putImageData(imageData, 90 * sx, 70 * sy);
      {
        const imageData = ctx.getImageData(86 * sx, 76 * sy, 10 * sx, 14 * sy),
          q = imageData.data;
        for (let n = 0; n < q.length; n += 4) {
          if (q[n] > 150 && q[n + 1] < 90 && q[n + 2] < 90) q[n + 3] = 0;
        }
        ctx.putImageData(imageData, 86 * sx, 76 * sy);
      }
      ctx.save();
      ctx.scale(sx, sy);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = OL;
      /* iced coffee to go: clear cup, coffee with a milk swirl, dome lid, and the straw he is already sipping */
      ctx.lineWidth = 2;
      ctx.fillStyle = 'rgba(225,240,250,.95)';
      ctx.beginPath();
      ctx.moveTo(98, 92);
      ctx.lineTo(121, 92);
      ctx.lineTo(118, 126);
      ctx.lineTo(101, 126);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8A5230';
      ctx.beginPath();
      ctx.moveTo(99.3, 98);
      ctx.lineTo(119.7, 98);
      ctx.lineTo(117.6, 124.6);
      ctx.lineTo(101.4, 124.6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#E9C9A8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(101, 104);
      ctx.quadraticCurveTo(110, 99, 118, 105);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(102, 111);
      ctx.quadraticCurveTo(110, 107, 117, 112);
      ctx.stroke();
      ctx.fillStyle = '#4C8DF0';
      ctx.fillRect(100.5, 114, 18, 4.2);
      ctx.strokeStyle = OL;
      ctx.lineWidth = 2;
      ctx.strokeRect(100.5, 114, 18, 4.2);
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath();
      ctx.moveTo(96.5, 92);
      ctx.lineTo(122.5, 92);
      ctx.quadraticCurveTo(122, 85, 109.5, 84);
      ctx.quadraticCurveTo(97, 85, 96.5, 92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = OL;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(97, 83);
      ctx.lineTo(104, 90);
      ctx.stroke();
      ctx.strokeStyle = '#F3B6C4';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(97, 83);
      ctx.lineTo(104, 90);
      ctx.stroke();
      ctx.restore();
      const u = canvas.toDataURL();
      A[k] = u;
      attempt(() => (im(k).src = u));
    });
  };
  image.src = A[k];
});
/* menu: fries take the milkshake's place; dessert is pie or cake */
FOOD[5] = 'fries';
FOOD[6] = 'cake';

/* upgrades */
const svg = b => `<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true">${b}</svg>`,
  sk = 'stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"';
UPGRADE_ICONS.oven = svg(
  `<path d="M6 11a4 4 0 012-7.5A4.5 4.5 0 0116 3.5a4 4 0 012 7.5v3H6z" fill="#fff" ${sk}/><rect x="6" y="14" width="12" height="5" rx="1" fill="#fff" ${sk}/><path d="M9 14v-3M15 14v-3" ${sk}/>`,
);
UPGRADE_ICONS.menu = svg(
  `<rect x="5" y="3" width="14" height="18" rx="2" fill="#FFE14A" ${sk}/><path d="M8 8h8M8 12h8M8 16h5" ${sk}/>`,
);
UPGRADE_ICONS.coffee = svg(
  `<path d="M4 9h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5z" fill="#fff" ${sk}/><path d="M16 11h2a2.5 2.5 0 010 5h-2" fill="none" ${sk}/><ellipse cx="10" cy="9" rx="6" ry="1.6" fill="#6B3A1E" ${sk}/><path d="M8 5c-1-1 1-2 0-3M12 5c-1-1 1-2 0-3" fill="none" ${sk}/>`,
);
UPGRADE_ICONS.sign = svg(
  `<rect x="3" y="5" width="18" height="10" rx="2" fill="#FF6FB0" ${sk}/><path d="M7 15v5M17 15v5" ${sk}/><circle cx="8" cy="10" r="1.5" fill="#FFE14A"/><circle cx="12" cy="10" r="1.5" fill="#FFE14A"/><circle cx="16" cy="10" r="1.5" fill="#FFE14A"/>`,
);

const GIFT = `<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="vertical-align:-.2em" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2" fill="#FF6FB0" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><rect x="2" y="7" width="20" height="4" rx="1.5" fill="#FF8FC4" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 7v14" stroke="#FFD21F" stroke-width="3"/><path d="M12 7c-2-4-6-4-6-1 0 2 4 1 6 1zm0 0c2-4 6-4 6-1 0 2-4 1-6 1z" fill="#FFD21F" stroke="#2A2035" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const JAR = `<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" style="vertical-align:-.18em" aria-hidden="true"><path d="M7 5h10v3l2 3v8a2 2 0 01-2 2H7a2 2 0 01-2-2v-8l2-3z" fill="#BFE6F5" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="10" cy="15" r="2" fill="#F5B800"/><circle cx="14" cy="13" r="2" fill="#F5B800"/></svg>`;
const HOUSE = svg(
  `<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1H4a1 1 0 01-1-1z" fill="#FFE14A" ${sk}/><rect x="9.5" y="14" width="5" height="7" fill="#E5322B" ${sk}/>`,
);
const SERVER_UPGRADES = {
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
Object.keys(SERVER_UPGRADES).forEach(k =>
  UPS.push([k, SERVER_UPGRADES[k][0], SERVER_UPGRADES[k][1], SERVER_UPGRADES[k][2]]),
);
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
  STYLE_COST = 1000;
const owned = progress => Object.keys((progress && progress.sty) || {}).filter(k => STY.some(s => s[0] === k)).length;

window.dinerRestaurant = state => {
  const b = window.dinerPlainRestaurant(state),
    s = state && state.sty && STY.find(x => x[0] === state.sty);
  return s ? Object.assign({}, b, s[2]) : b;
};

const upgradeLevel = (state, k) => (state && state.up && state.up[k]) || 0;

D.initStyles = function (state, seed, dn0) {
  D.initShift(state, seed, dn0);
  const progress = dinerProgress(),
    dinerGame = dn0 || (ARS && ARS.dn) || null;
  state.sty = dinerGame && progress.styOn && (progress.sty || {})[progress.styOn] ? progress.styOn : '';
  state.decor = dinerGame ? owned(progress) : 0;
  state.drinkMax = 12;
};

/* decor patience: a slower heart drain for every style owned (4% each) */
window.dinerPatienceDrain = state => 1 - 0.03 * ((state && state.decor) || 0);

/* coffee */
window.dinerPourCoffee = (state, F, T, x, y) => {
  const lv = upgradeLevel(state, 'coffee');
  F.drink = 0;
  state.drinkMax = 12 * (1 - 0.14 * lv) * dinerBonus(state, 'pod');
  state.drinkCd = state.drinkMax;
  love(state, T.c, 2 + 0.4 * lv, x, y - 22);
  dnPop(state, 'COFFEE!', x, y - 20, '#FFB347');
  playEffect('pop', { pitch: 1.15 });
};
/* steam over the pot when it is ready, a filling ring while it brews */

window.dinerCoffeeSigns = (ctx, state, L, t) => {
  window.dinerWallSigns(ctx, state, L, t);
  attempt(() => {
    const x = L.x1 - 6,
      y = L.K - 15;
    if (state.drinkCd > 0 && !(state.fl && state.fl.some(F => F.drink))) {
      const f = state.net && state.net.role === 'guest' ? 0.5 : 1 - Math.max(0, state.drinkCd) / (state.drinkMax || 12);
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      ctx.strokeStyle = OL;
      ctx.lineWidth = 0.3;
      ctx.beginPath();
      ctx.arc(x + 5.6, y - 3.6, 2.3, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8A4B2A';
      ctx.beginPath();
      ctx.moveTo(x + 5.6, y - 3.6);
      ctx.arc(x + 5.6, y - 3.6, 2.3, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 0.8;
      for (let k = 0; k < 2; k++) {
        const ph = (t / 900 + k * 0.5) % 1;
        ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.9;
        ctx.beginPath();
        const bx = x - 1 + k * 2,
          by = y - 3 - ph * 5;
        ctx.moveTo(bx, by + 2);
        ctx.quadraticCurveTo(bx - 1, by + 1, bx, by);
        ctx.quadraticCurveTo(bx + 1, by - 1, bx, by - 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  });
};

/* double tap: tip + dishes in one trip */
window.dinerDoubleTap = (state, server, o, index) => {
  if (o.k !== 'tab') return false;
  const ex = server.q.find(q => q.k === 'tab' && q.i === o.i);
  const T = state.tab[o.i];
  if (!ex || !T || ex.clr || T.st !== 'check') return false;
  if (window.dinerLoad(server) >= window.dinerTrayRoom(state, server) || server.dish >= dinerDishRoom(state, server)) {
    window.dinerHandsFull(state, server);
    return true;
  }
  ex.clr = 1;
  if (index === state.meI) {
    const layout = D.lay(state);
    dnPop(state, 'TIP + CLEAR', layout.tab[o.i][0], layout.tab[o.i][1] - 20, '#7CFF8A');
    playEffect('tick', { pitch: 1.5 });
  }
  return true;
};
window.dinerClearTable = (state, server, T, i, x, y) => {
  if (T.st !== 'dirty' || T.c) return;
  if (window.dinerLoad(server) >= window.dinerTrayRoom(state, server) || server.dish >= dinerDishRoom(state, server)) {
    window.dinerHandsFull(state, server);
    return;
  }
  server.dish++;
  T.st = 'free';
  act(state, 'clear', 20, x, y - 24);
  setTimeout(() => {
    playEffect('clank', { vol: 0.35 });
  }, 140);
};
/* a little plate on your queue number when that stop will also clear the table */

window.dinerQueue = (ctx, state, layout) => {
  window.dinerGuestQueue(ctx, state, layout);
  try {
    const server = state.fl[state.meI];
    if (!server) return;
    server.q.forEach((q, k) => {
      if (!q.clr) return;
      const p = queueSpot(state, layout, q);
      if (!p) return;
      const x = p[0] + 3.6,
        y = p[1] - 2.6;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = HUD_THEME.ink;
      ctx.lineWidth = 0.45;
      ctx.beginPath();
      ctx.ellipse(x, y, 2.9, 1.9, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#9AA6B0';
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.ellipse(x, y, 1.7, 1.05, 0, 0, 7);
      ctx.stroke();
      ctx.fillStyle = '#3DB65A';
      ctx.beginPath();
      ctx.arc(x + 2.6, y - 1.5, 1.05, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 0.3;
      ctx.beginPath();
      ctx.moveTo(x + 2.1, y - 1.5);
      ctx.lineTo(x + 2.5, y - 1.1);
      ctx.lineTo(x + 3.1, y - 1.9);
      ctx.stroke();
    });
  } catch (error) {
    report(error);
  }
};

/* the chef wears a star for every Better cook level */

window.dinerOvenSigns = (ctx, state, layout, t) => {
  window.dinerCoffeeSigns(ctx, state, layout, t);
  const n = upgradeLevel(state, 'oven');
  if (!n) return;
  const cx = layout.chef[0] + Math.sin(t / 1100) * 8,
    y = layout.K - 25.5;
  for (let k = 0; k < n; k++) {
    const x = cx + (k - (n - 1) / 2) * 2.6;
    ctx.fillStyle = '#FFD21F';
    ctx.strokeStyle = OL;
    ctx.lineWidth = 0.25;
    ctx.beginPath();
    for (let j = 0; j < 10; j++) {
      const r = j % 2 ? 0.55 : 1.25,
        a = -Math.PI / 2 + (j * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
};

/* rewards: first clear of levels 2, 4, 6, 8 in each restaurant gives a free pick */
/* menus scroll inside their card (the page itself is locked while a game is open) */
const fitDinerText = () => {
  document.querySelectorAll('#view .dnscr2').forEach(element => {
    if (!element.TiltState) {
      element.TiltState = 1;
      element.addEventListener('touchmove', event => event.stopPropagation(), { passive: true });
    }
  });
  document.querySelectorAll('#view .dnscr').forEach(element => {
    const rect = element.getBoundingClientRect(),
      h = Math.max(160, Math.floor(innerHeight - Math.max(0, rect.top) - 10));
    element.style.maxHeight = h + 'px';
    element.style.overflowY = 'auto';
    element.style.overscrollBehavior = 'contain';
    element.style.webkitOverflowScrolling = 'touch';
    element.style.width = '100%';
    element.style.paddingBottom = '6px';
    if (!element.TiltState) {
      element.TiltState = 1;
      element.addEventListener('touchmove', event => event.stopPropagation(), { passive: true });
    }
  });
};
const fitDinerSoon = () => {
  requestAnimationFrame(() => {
    fitDinerText();
    setTimeout(fitDinerText, 120);
  });
};
addEventListener('resize', () => {
  if (document.querySelector('#view .dnscr')) fitDinerText();
});
document.addEventListener(
  'click',
  event => {
    const button = event.target && event.target.closest && event.target.closest('[data-act]');
    if (button && button.dataset.act === 'home') {
      dinerUi.shop = null;
    }
  },
  true,
);
const save = P => {
  Saved.set('gn-diner-prog', JSON.stringify(P));
};

window.dnSaveStyles = (game, dn, state) => {
  const level = state.cfg.lv,
    b = ((dinerProgress()[dn.mode] || {}).s || {})[level] || 0;
  window.dnSaveLevel(game, dn, state);
  const stars = starsOf(state.cfg, state.score);
  if (!b && stars > 0 && level < 50 && [1, 3, 5, 7].includes(level % 10)) {
    const progress = dinerProgress();
    progress.rw = (progress.rw || 0) + 1;
    save(progress);
    if (dinerUi.res) dinerUi.res.rw = 1;
  }
};

const opts = progress => {
  const up = progress.up || {},
    n = progress.rwN || 0,
    c = UPS.filter(u => (up[u[0]] || 0) < u[3]).map(u => u[0]);
  STY.forEach(s => {
    if (!(progress.sty || {})[s[0]]) c.push('sty:' + s[0]);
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
    coins = P.coins || 0;
  return UPS.some(u => (up[u[0]] || 0) < u[3] && coins >= upCost(up[u[0]] || 0, u[0]));
};
window.dinerShopWants = () => {
  const progress = dinerProgress();
  return (progress.rw || 0) > 0 || can(progress);
};
const buttonStyle = (on, y) =>
  `border:2px solid ${on ? '#2A2035' : '#D8D5DF'};border-radius:99px;background:${on ? y || mainColor('#C9387F') : '#F6F5F9'};color:${on ? (y ? '#2A2035' : '#fff') : '#9A96A8'};font:inherit;font-weight:900;padding:6px 12px;min-width:74px;min-height:44px;cursor:${on ? 'pointer' : 'default'}`;
const optCard = (k, progress) => {
  if (k.startsWith('tips')) return { ic: JAR, nm: '300 tips', ds: 'Straight into your tip jar' };
  if (k.startsWith('sty:')) {
    const s = STY.find(x => x[0] === k.slice(4));
    return { ic: sw(s), nm: s[1] + ' style', ds: 'A new look for your diner' };
  }
  const u = SERVER_UPGRADES[k],
    lv = (progress.up || {})[k] || 0;
  return { ic: UPGRADE_ICONS[k], nm: u[0] + (u[2] > 1 ? ' ' + (lv + 1) : ''), ds: u[1] };
};
const sw = s =>
  `<span style="display:block;width:30px;height:30px;margin:2px;border-radius:50%;box-shadow:0 0 0 2px #2A2035;background:linear-gradient(135deg,${s[2].stripe} 0 50%,${s[2].floor} 50%);vertical-align:-.25em"></span>`;
