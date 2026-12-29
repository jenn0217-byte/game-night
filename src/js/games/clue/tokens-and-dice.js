/* board, tokens, motion */
const cellXY = k => {
  const [r, c] = k.split('_').map(Number);
  return [CPAD + c * CU + CU / 2, CPAD + r * CU + CU / 2];
};
const roomMid = i => {
  const R = ROOMS[i];
  return [CPAD + R.c * CU + (R.w * CU) / 2, CPAD + R.r * CU + (R.h * CU) / 2];
};
/* ms since this phone started tumbling the die for the current roll (0 = it is about to; 9e3 = long ago / already seen) */
function kqR0(g) {
  const LR = g.lastRoll;
  if (LR && LR.at) {
    const rk = g.id + ':lr:' + LR.at;
    if (KQ_ROLL && KQ_ROLL.key === rk) return performance.now() - KQ_ROLL.t0;
    return !KQ_ROLLSEEN.has(rk) && kqLS('gn-clue-lr-' + g.id + '-' + me) < LR.at ? 0 : 9e3;
  }
  const rk = g.id + ':' + g.turns + ':' + g.roll;
  if (KQ_ROLL && KQ_ROLL.key === rk) return performance.now() - KQ_ROLL.t0;
  return KQ_ROLLSEEN.has(rk) ? 9e3 : 0;
}
function clueBoard(g, reach) {
  const W = BC * CU + CPAD * 2,
    H = BR * CU + CPAD * 2;
  let lit = '';
  if (reach) {
    reach.cells.forEach(k => {
      const [r, c] = k.split('_').map(Number);
      const x = CPAD + c * CU,
        y = CPAD + r * CU;
      lit += `<rect class="clit" x="${x - 1}" y="${y - 1}" width="${CU + 2}" height="${CU + 2}" rx="3"/>`;
    });
    reach.rooms.forEach(i => {
      const R = ROOMS[i],
        x = CPAD + R.c * CU,
        y = CPAD + R.r * CU,
        w = R.w * CU,
        h = R.h * CU;
      lit += `<rect class="croom" x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="2"/>`;
    });
    // wait for the dice to land before showing where you can go
    if (lit) lit = kqR0(g) < 780 ? '' : `<g class="kqlitg">${lit}</g>`;
  }
  const here = pawnPos(g, me);
  let mine = '';
  if (here && here[0] === 'r') {
    const R = ROOMS[+here.slice(1)],
      x = CPAD + R.c * CU,
      y = CPAD + R.r * CU;
    mine = `<rect x="${x + 1.2}" y="${y + 1.2}" width="${R.w * CU - 2.4}" height="${R.h * CU - 2.4}" rx="2" fill="none" stroke="${PCOL[me]}" stroke-width="1.6" stroke-dasharray="4 2.4" opacity=".95"/>`;
  }
  return `<svg class="cb" id="clue-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" ${reach ? 'data-act="clue-tap"' : ''} role="img" aria-label="Game board">${markedPiece('art', kqArt(g))}${mine}${lit}${reach ? `<rect class="kqhit" x="0" y="0" width="${W}" height="${H}" fill="none" pointer-events="all"/>` : ''}</svg>`;
}
/* token spots in board units: pawns sit low in a room, weapons sit just under the name plaque */
function clueTokens(g) {
  const owner = s => P.find(p => g.who && g.who[p] === s);
  const goP = g.status === 'active' && !g.pending ? myPawn(g, g.turn) : null;
  return `<div class="ctoks">${Object.keys(g.tok)
    .map(s => {
      const o = owner(s),
        i = +s.slice(1);
      return `<div class="cpw k${i}${o ? ' own' : ''}${o && g.chm ? ' chown' : ''}${s === goP ? ' go' : ''}${o && isOut(g, o) ? ' out' : ''}" id="ctk-${s}" style="--c:${SUS_COL[i]}${o ? ';--pc:' + PCOL[o] : ''}"><i>${markedPiece('tk-' + s, o ? (g.chm ? `<span class="chava">${CH.mini(o)}</span>` : ini(o)) : kqPawn(SUS_COL[i]))}</i></div>`;
    })
    .join('')}${Object.keys(g.wpn || {})
    .map(w => `<div class="cwp" id="ctk-${w}">${markedPiece('wp-' + w, wGlyph(+w.slice(1), g))}</div>`)
    .join('')}</div>`;
}
/* walks and slides survive re-renders: each one remembers when it started */
let KQ_WALK = {},
  KQ_BUSY = 0,
  KQ_ROLL = null;
const KQ_ROLLSEEN = new Set();
/* sound: every Clue action makes a sound, timed to its frame */
let KQ_QT = 0;
let KQ_ST = [];
const kqFx = (k, o, at) => {
  if (at > 0) {
    KQ_ST.push(
      setTimeout(() => {
        playEffect(k, o);
      }, at),
    );
  } else {
    playEffect(k, o);
  }
};
const kqBuzz = p => {
  const ua = navigator.userActivation;
  if (ua && !ua.hasBeenActive) return;
  navigator.vibrate(p);
};
function kqDiceSnd(n) {
  [0, 95, 200, 320, 455, 600].forEach((d, i) =>
    kqFx('clack', { pitch: 0.8 + ((i * 7) % 5) * 0.09, vol: 0.5 - i * 0.04 }, d),
  );
  for (let i = 0; i < (n || 1); i++) kqFx('tok', { pitch: 0.9 + i * 0.12, vol: 0.9 }, 760 + i * 70);
  KQ_ST.push(setTimeout(() => kqBuzz(24), 760));
}
function kqWalkSnd(n, dur, walk) {
  if (!walk) {
    kqFx('whoosh', { vol: 0.22 });
    kqFx('tok', { pitch: 0.8, vol: 0.5 }, Math.max(0, dur - 140));
    return;
  }
  for (let i = 1; i <= n; i++) {
    const last = i === n;
    kqFx(
      last ? 'tok' : 'tick',
      last ? { pitch: 0.75, vol: 0.7 } : { pitch: 0.55 + (i % 2) * 0.07, vol: 0.6 },
      Math.round((i * dur) / n) - 20,
    );
  }
  KQ_ST.push(setTimeout(() => kqBuzz(20), dur));
}
const KQ_ACT_SND = {
  'clue-pickpawn': ['pop'],
  'clue-dealok': ['thwip', { vol: 0.7 }],
  'clue-show': ['thwip', { vol: 0.8 }],
  'clue-revok': ['thwip', { vol: 0.6 }],
  'clue-scok': ['tick', { pitch: 0.8 }],
  'clue-acok': ['tick', { pitch: 0.8 }],
  'clue-pick': ['tick'],
  'clue-accpick': ['tick'],
  'clue-ask': ['whoosh', { vol: 0.3 }],
  'clue-stay': ['tick', { pitch: 0.7 }],
  'clue-end': ['tick', { pitch: 0.7 }],
  'clue-passage': ['whoosh', { vol: 0.35 }],
  'clue-mark': ['tick', { pitch: 1.2 }],
  'clue-note': ['tick', { pitch: 1.2 }],
  'clue-accuse': ['clunk', { vol: 0.5 }],
  'clue-accsure': ['clunk', { vol: 0.6 }],
  'clue-accback': ['tick', { pitch: 0.7 }],
  'clue-acccancel': ['tick', { pitch: 0.7 }],
  'clue-cards': ['thwip', { vol: 0.5 }],
  'clue-cardsx': ['tick', { pitch: 0.7 }],
  'clue-help': ['tick'],
  'clue-helpx': ['tick', { pitch: 0.7 }],
  'clue-tab': ['tick'],
  'clue-case': ['thwip', { vol: 0.6 }],
  'clue-undo': ['tick', { pitch: 0.7 }],
  'clue-notes': ['tick'],
};
const KQ_STEP = 240;
function cluePlace(g, from, hold) {
  const K = clueK();
  if (!K) return;
  const spots = clueSpots(g),
    tn = performance.now();
  const T = (px, py) =>
    `translate(${(K.ox + px * K.k).toFixed(1)}px,${(K.oy + py * (K.ky || K.k)).toFixed(1)}px) translate(-50%,-50%)`;
  Object.keys(spots).forEach(id => {
    const el = document.getElementById('ctk-' + id);
    if (!el) return;
    if (hold && hold[id]) {
      el.style.transform = T(...hold[id]);
      return;
    }
    const [x, y, s9] = spots[id],
      to = T(x, y) + (s9 && s9 < 0.99 ? ' scale(' + s9.toFixed(2) + ')' : ''),
      key = g.id + '|' + x.toFixed(1) + ',' + y.toFixed(1);
    el.style.transform = to;
    let w = null;
    if (from && from[id]) {
      const pts = from[id],
        walk = pts.length > 1;
      const dur = walk ? Math.min(4600, pts.length * KQ_STEP + 260) : 900;
      w = KQ_WALK[id] = { pts, walk, dur, t0: tn, key };
      kqWalkSnd(pts.length, dur, walk);
      KQ_BUSY = Math.max(KQ_BUSY, tn + dur + 300);
    } else if (KQ_WALK[id] && KQ_WALK[id].key === key && tn - KQ_WALK[id].t0 < KQ_WALK[id].dur) w = KQ_WALK[id];
    if (!w || !el.animate) return;
    const fr = w.pts.map(p => T(p[0], p[1]));
    fr.push(to);
    const n = fr.length - 1;
    const a = el.animate(
      fr.map((tr, i) => ({ transform: tr, offset: i / n, easing: w.walk ? 'cubic-bezier(.4,0,.6,1)' : 'linear' })),
      { duration: w.dur, easing: w.walk ? 'linear' : 'cubic-bezier(.3,.75,.3,1)' },
    );
    a.currentTime = Math.max(0, tn - w.t0);
    el.classList.add('moving');
    setTimeout(
      () => {
        el.classList.remove('moving');
        const q = el.firstElementChild;
        if (q && q.animate && !LESS_MOTION)
          q.animate(
            [{ transform: 'scale(1.16,.84)' }, { transform: 'scale(.94,1.07)', offset: 0.55 }, { transform: 'none' }],
            { duration: 260, easing: 'ease-out' },
          );
      },
      Math.max(0, w.dur - (tn - w.t0)),
    );
    const inner = el.firstElementChild;
    if (w.walk && inner && inner.animate) {
      const h = inner.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }],
        { duration: w.dur / n, iterations: n, easing: 'ease-out' },
      );
      h.currentTime = Math.max(0, tn - w.t0);
    }
  });
}
function clueFit(...args) {
  return throughSteps(clueFit, plainClueFit, args);
}
/* tumbling die: random faces while it rolls in, then it lands on the real number */
const pipsHtml = n =>
  Array.from({ length: 9 }, (_, i) => `<i class="${(PIPS[n] || PIPS[1]).includes(i) ? 'on' : ''}"></i>`).join('');
const kqFaces = g =>
  g && g.rd && g.rd.length
    ? g.rd
    : [g && g.roll && g.roll <= 6 ? g.roll : 5].concat(g && g.dice === 2 && !(g.rd && g.rd.length) ? [2] : []);
function kqTumble(...args) {
  return throughSteps(kqTumble, plainKqTumble, args);
}
function plainKqTumble(sc) {
  const R = KQ_ROLL;
  if (!R) return;
  const el = performance.now() - R.t0;
  if (el > 1450) return;
  const mid = sc.querySelector('.gp-mid');
  if (!mid) return;
  const F = R.d && R.d.length ? R.d : [R.n];
  const o = document.createElement('div');
  o.className = 'kq-roll' + (el > 1100 ? ' out' : '');
  o.innerHTML = `<div class="kq-dice">${F.map((f, i) => `<span class="cdie kq-d" style="--t:-${Math.round(el) + i * 90}ms">${pipsHtml(el > 760 ? f : 1 + rnd(6))}</span>`).join('')}</div>${R.by && R.by !== me ? `<b class="kq-rcap" style="opacity:${el > 760 ? 1 : 0}">${esc(nameOf(R.by))} rolled ${R.n}</b>` : F.length > 1 ? `<b class="kq-rcap" style="opacity:${el > 760 ? 1 : 0}">${R.n}</b>` : ''}`;
  mid.appendChild(o);
  const ds = [...o.querySelectorAll('.kq-d')];
  let last = 0;
  const step = t => {
    if (!o.isConnected) return;
    const e = t - R.t0;
    if (e < 760) {
      if (e - last > 80) {
        last = e;
        ds.forEach(d => (d.innerHTML = pipsHtml(1 + rnd(6))));
      }
      requestAnimationFrame(step);
    } else {
      ds.forEach((d, i) => (d.innerHTML = pipsHtml(F[i])));
      const cp = o.querySelector('.kq-rcap');
      if (cp) cp.style.opacity = 1;
    }
  };
  if (el < 760) requestAnimationFrame(step);
  if (el <= 1100) setTimeout(() => o.classList.add('out'), 1100 - el);
  setTimeout(() => o.remove(), 1450 - el);
}
function cluePickRow(...args) {
  return throughSteps(cluePickRow, plainCluePickRow, args);
}
function plainCluePickRow(g, cat, sel, act, k) {
  return `<div class="cprow">${g.cats[cat]
    .map((n, i) => {
      const id = cat + i;
      return `<button class="cpk2 kq${cat}${sel === id ? ' on' : ''}${k && k[id] ? ' dim kqseen' : ''}" data-act="${act}" data-cat="${cat}" data-c="${id}" aria-label="${esc(n)}${k && k[id] ? ', seen' : ''}">${k && k[id] ? '<em class="kqck" aria-hidden="true">✓</em>' : ''}<i${cat === 'r' ? ` style="--c:${kqFloor(ckind(g, i))[0]}"` : ''}>${cat === 'w' ? wGlyph(i, g) : cat === 's' ? ((g.theme || 'manor') === 'manor' && (window.GameArt || {})['cs_' + i] ? `<span class="kqps" style="--c:${SUS_COL[i]}"><img src="${GameArt['cs_' + i]}" alt="" draggable="false"></span>` : kqPawn(SUS_COL[i])) : (window.GameArt || {})['cr_' + ckind(g, i)] ? `<img class="kqrp" src="${GameArt['cr_' + ckind(g, i)]}" alt="" draggable="false">` : '<b>' + esc(n.charAt(0)) + '</b>'}</i><small>${esc(cat === 's' ? shortN(n) : n.replace(/ Room$/, ''))}</small></button>`;
    })
    .join('')}</div>`;
}
/* cards */
function cluePortrait(...args) {
  return throughSteps(cluePortrait, plainCluePortrait, args);
}
function plainCluePortrait(g, i) {
  const col = SUS_COL[i];
  const bg = `<rect width="40" height="44" fill="${col}" fill-opacity=".22"/><ellipse cx="20" cy="22" rx="17" ry="20" fill="#FBF6E6" stroke="${col}" stroke-width="2.2"/>`;
  if (i === 0 && (window.GameArt || {}).cs_lavi)
    return (
      bg +
      `<image href="${GameArt.cs_lavi}" x="3.5" y="3.5" width="33" height="38" preserveAspectRatio="xMidYMid meet"/>`
    );
  if (i === 0)
    return (
      bg +
      `<path d="M9 40C9 30 13 27 20 27S31 30 31 40Z" fill="#7A7A80"/><circle cx="20" cy="20" r="9" fill="#8C8C94"/><path d="M12 15L13 6L18 12ZM28 15L27 6L22 12Z" fill="#8C8C94" stroke="#555" stroke-width=".6"/><circle cx="16.5" cy="19" r="1.6" fill="#E3C200"/><circle cx="23.5" cy="19" r="1.6" fill="#E3C200"/><path d="M19 23h2l-1 1.2zM14 24l-4-1M14 25.5l-4 1M26 24l4-1M26 25.5l4 1" stroke="#333" stroke-width=".5" fill="#F48FB1"/>`
    );
  if (i === 5)
    return (
      bg +
      `<ellipse cx="20" cy="28" rx="13" ry="7" fill="#333" /><ellipse cx="20" cy="26" rx="13" ry="7" fill="#5A5A60" stroke="#222" stroke-width=".6"/><circle cx="20" cy="25" r="3" fill="#7FD4FF"/><path d="M10 26a10 4 0 0 0 20 0" fill="none" stroke="#9A9AA0" stroke-width=".6"/>`
    );
  return null;
}
function cardArt(g, c) {
  const t = c[0],
    i = +c.slice(1);
  if (t === 's') {
    const ap = g.theme === 'apt' && cluePortrait(g, i);
    if (ap) return `<svg viewBox="0 0 40 44" class="cart" preserveAspectRatio="xMidYMid slice">${ap}</svg>`;
    if ((g.theme || 'manor') === 'manor' && (window.GameArt || {})['cs_' + i])
      return `<span class="kq-sfr kq-simg" style="--c:${SUS_COL[i]}"><img src="${GameArt['cs_' + i]}" alt="" draggable="false"></span>`;
    return `<span class="kq-sfr" style="--c:${SUS_COL[i]}">${kqPawn(SUS_COL[i])}</span>`;
  }
  if (t === 'w') return `<span class="kq-wfr">${wGlyph(i, g)}</span>`;
  return kqRoomPic(g, i);
}
const cardHtml = (g, c, extra = '') => {
  const t = c[0],
    i = +c.slice(1);
  const band = t === 's' ? SUS_COL[i] : t === 'w' ? '#8C939C' : kqFloor(ckind(g, i))[1];
  return `<span class="ccard kqc ${t}${extra}" style="--band:${band}"><small>${CAT1[t]}</small><span class="cfr">${cardArt(g, c)}</span><b${cn(g, c).length > 11 ? ' class="lg"' : ''}>${cn(g, c)}</b></span>`;
};
