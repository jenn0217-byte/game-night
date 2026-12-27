/* SEA BATTLE */
/*
 * the board sizes and fleets (from github.com/k-gerner/Game-Pigeon-Solvers): 10x10
 * 4,3,3,2,2,2,1,1,1,1 ; 9x9 4,4,4,3,3,3,3,3 ; 8x8 4,3,3,3,2,2,2
 */
const SB_FLEETS = { 10: [4, 3, 3, 2, 2, 2, 1, 1, 1, 1], 9: [4, 4, 4, 3, 3, 3, 3, 3], 8: [4, 3, 3, 3, 2, 2, 2] };
let SB_N = 10,
  SB_SIZES = SB_FLEETS[10],
  SB_C = 100,
  SB_VB = '-1.45 -.6 102.9 101.2';
function sbSet(n) {
  n = SB_FLEETS[n] ? +n : 10;
  SB_N = n;
  SB_SIZES = SB_FLEETS[n];
  SB_C = n * n;
  const W = n * 10,
    m = W * 0.0145;
  SB_VB = `${-m} -.6 ${W + 2 * m} ${W + 1.2}`;
  SB_VBL = `-7 -6.5 ${W + 8.5} ${W + 8}`;
}
let SB_VBL = '-7 -6.5 108.5 108';
const sbPref = k => {
  const v = sbLS('gn-sb-' + k);
  return v == null ? (k === 'track' && window.sbTall ? sbTall() : false) : v === '1';
}; /* gutter on the top and left for the A-J / 1-10 labels, 1.5 on the right and bottom so edge ships are never clipped */
function sbFleet() {
  for (;;) {
    const block = new Set(),
      ships = [];
    let ok = true;
    for (const s of SB_SIZES) {
      let placed = false;
      for (let t = 0; t < 400 && !placed; t++) {
        const h = rnd(2),
          r = rnd(h ? SB_N : SB_N - s + 1),
          c = rnd(h ? SB_N - s + 1 : SB_N);
        const cells = Array.from({ length: s }, (_, k) => (h ? r * SB_N + c + k : (r + k) * SB_N + c));
        if (cells.some(x => block.has(x))) continue;
        cells.forEach(x => {
          const rr = Math.floor(x / SB_N),
            cc = x % SB_N;
          for (let a = -1; a <= 1; a++)
            for (let b = -1; b <= 1; b++) {
              const r2 = rr + a,
                c2 = cc + b;
              if (r2 >= 0 && r2 < SB_N && c2 >= 0 && c2 < SB_N) block.add(r2 * SB_N + c2);
            }
        });
        ships.push(cells);
        placed = true;
      }
      if (!placed) {
        ok = false;
        break;
      }
    }
    if (ok) return ships;
  }
}
const sbSunk = (ships, shots) => ships.map(s => s.every(c => shots[c] === 1));
const sbAround = cells => {
  const out = new Set();
  cells.forEach(x => {
    const rr = Math.floor(x / SB_N),
      cc = x % SB_N;
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const r2 = rr + a,
          c2 = cc + b;
        if (r2 >= 0 && r2 < SB_N && c2 >= 0 && c2 < SB_N) out.add(r2 * SB_N + c2);
      }
  });
  cells.forEach(x => out.delete(x));
  return out;
};
const sbCells = (r, c, L, h) => Array.from({ length: L }, (_, k) => (h ? r * SB_N + c + k : (r + k) * SB_N + c));
const sbHoriz = cells => cells.length < 2 || cells[1] - cells[0] === 1;
function sbFits(ships, k, cells) {
  if (cells.some(x => x < 0 || x >= SB_C)) return false;
  const block = new Set();
  ships.forEach((s, j) => {
    if (j === k) return;
    s.forEach(x => block.add(x));
    sbAround(s).forEach(x => block.add(x));
  });
  return !cells.some(x => block.has(x));
}
function sbPlaceAt(L, h, r, c) {
  if (r < 0 || c < 0 || (h ? r >= SB_N || c + L > SB_N : c >= SB_N || r + L > SB_N)) return null;
  return sbCells(r, c, L, h);
}
const sbLS = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
  } catch (_) {
    return null;
  }
};
/* ship sprite: drawn pointing right in a L*10 x 10 box */
const SB_HL = { 1: 8.2, 2: 15.9, 3: 28.5, 4: 37.2 },
  SB_HW = { 1: 1.85, 2: 2.75, 3: 3.45, 4: 4.2 };
function sbSprite(L, o = {}) {
  L = Math.min(L, 4);
  const W = L * 10,
    hy = SB_HW[L],
    bt = L === 1 ? 3.2 : L === 2 ? 4.5 : 5.5,
    s = (W - SB_HL[L]) / 2,
    cy = 5;
  const hull = (k = 1) => {
    const h = hy * k,
      a = s + (1 - k) * 2,
      b = W - s - (1 - k) * 2.6,
      t = bt * k;
    if (L >= 3) {
      const st = t * 0.85;
      return `M${a} ${cy}Q${a + st * 0.35} ${cy - h} ${a + st} ${cy - h}L${b - t} ${cy - h}Q${b - 1.2} ${cy - h * 0.72} ${b} ${cy}Q${b - 1.2} ${cy + h * 0.72} ${b - t} ${cy + h}L${a + st} ${cy + h}Q${a + st * 0.35} ${cy + h} ${a} ${cy}Z`;
    }
    return `M${a} ${cy - h + 1.4}Q${a} ${cy - h} ${a + 1.8} ${cy - h}L${b - t} ${cy - h}Q${b - 1.2} ${cy - h * 0.72} ${b} ${cy}Q${b - 1.2} ${cy + h * 0.72} ${b - t} ${cy + h}L${a + 1.8} ${cy + h}Q${a} ${cy + h} ${a} ${cy + h - 1.4}Z`;
  };
  if (o.sil)
    return `<path d="${hull()}" fill="rgba(255,255,255,.9)" stroke="rgba(0,30,90,.35)" stroke-width=".5"/><path d="${hull(0.78)}" fill="none" stroke="rgba(0,40,110,.28)" stroke-width=".45"/>`;
  const dk = o.sunk ? '#06140F' : '#1A332F',
    mid = o.sunk ? '#0E241F' : '#245549',
    lt = o.sunk ? '#173A32' : '#3D8C7D';
  const tur = (x, d = 1, r = 1.35) =>
    `<g transform="translate(${x} ${cy})"><path d="M0 -.62h${2.3 * d}M0 .62h${2.3 * d}" stroke="${dk}" stroke-width=".5" stroke-linecap="round"/><circle r="${r}" fill="${mid}" stroke="${dk}" stroke-width=".32"/><circle r="${r * 0.55}" cx="${-0.25 * d}" fill="${lt}"/><circle r=".22" cx="${0.5 * d}" fill="${dk}"/></g>`;
  const bridge = (x, w, h = 3.4) =>
    `<rect x="${x}" y="${cy - h / 2}" width="${w}" height="${h}" rx=".7" fill="${lt}" stroke="${dk}" stroke-width=".3"/><rect x="${x + 0.6}" y="${cy - h / 2 + 0.6}" width="${w - 1.4}" height="${h - 1.2}" rx=".4" fill="${mid}"/><g fill="#0E1C18">${Array.from({ length: Math.max(2, Math.round(h / 0.9)) }, (_, i) => `<rect x="${x + w - 0.95}" y="${cy - h / 2 + 0.45 + (i * (h - 0.9)) / Math.max(2, Math.round(h / 0.9))}" width=".5" height=".45"/>`).join('')}</g><circle cx="${x + w * 0.4}" cy="${cy}" r=".55" fill="${dk}"/><path d="M${x + w * 0.4} ${cy - 1.5}v3" stroke="${dk}" stroke-width=".22"/>`;
  const funnel = x =>
    `<ellipse cx="${x}" cy="${cy}" rx="1.25" ry="1" fill="#2C3331" stroke="${dk}" stroke-width=".25"/><ellipse cx="${x + 0.1}" cy="${cy}" rx=".75" ry=".55" fill="#0B0D0C"/>`;
  const boats = (x0, x1) => {
    let r = '';
    for (let x = x0; x < x1; x += 2.6)
      r += `<rect x="${x}" y="${cy - hy + 0.55}" width="1.9" height=".6" rx=".3" fill="${o.sunk ? '#173A32' : '#8FC3B4'}"/><rect x="${x}" y="${cy + hy - 1.15}" width="1.9" height=".6" rx=".3" fill="${o.sunk ? '#173A32' : '#8FC3B4'}"/>`;
    return r;
  };
  const hatch = (x, y, w = 1.2, h = 0.9) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${dk}" stroke-width=".18" opacity=".7"/>`;
  const aa = (x, y) =>
    `<circle cx="${x}" cy="${y}" r=".45" fill="${dk}"/><path d="M${x} ${y}h1" stroke="${dk}" stroke-width=".22"/>`;
  const X = f => s + f * (W - 2 * s);
  let det = '';
  if (L === 1)
    det =
      bridge(2.2, 3.4, 2.6) +
      `<circle cx="7.3" cy="${cy}" r=".8" fill="${mid}" stroke="${dk}" stroke-width=".25"/><path d="M7.3 ${cy}h1.5" stroke="${dk}" stroke-width=".35"/>` +
      hatch(1.2, cy - 0.45, 0.8);
  else if (L === 2)
    det =
      tur(X(0.77), 1, 1.15) +
      bridge(X(0.4), 4.2) +
      funnel(X(0.3)) +
      tur(X(0.16), -1, 0.95) +
      hatch(X(0.62), cy - 1.4) +
      hatch(X(0.62), cy + 0.5) +
      aa(X(0.52), cy - 1.8) +
      aa(X(0.52), cy + 1.8);
  else if (L === 3)
    det =
      tur(X(0.86), 1) +
      tur(X(0.73), 1, 1.25) +
      bridge(X(0.47), 6.2, 4) +
      funnel(X(0.38)) +
      funnel(X(0.3)) +
      tur(X(0.1), -1) +
      boats(X(0.22), X(0.36)) +
      aa(X(0.62), cy - 2) +
      aa(X(0.62), cy + 2) +
      hatch(X(0.17), cy - 0.45);
  else
    det =
      tur(X(0.88), 1, 1.5) +
      tur(X(0.78), 1, 1.55) +
      bridge(X(0.54), 8, 4.4) +
      funnel(X(0.44)) +
      funnel(X(0.385)) +
      tur(X(0.22), -1, 1.55) +
      tur(X(0.12), -1, 1.5) +
      boats(X(0.3), X(0.5)) +
      aa(X(0.69), cy - 2.3) +
      aa(X(0.69), cy + 2.3) +
      aa(X(0.33), cy) +
      `<circle cx="${X(0.035) + 1.3}" cy="${cy}" r="1.3" fill="none" stroke="#C9D6D0" stroke-width=".22" opacity=".8"/>`;
  return `<path d="${hull()}" transform="translate(.5 .8)" fill="rgba(0,30,80,.28)"/><path d="${hull()}" fill="url(#sbHull${o.sunk ? 'S' : ''})" stroke="${o.sunk ? '#16352E' : '#4A8A7C'}" stroke-width=".55"/><path d="${hull(0.8)}" fill="${mid}" opacity=".55"/><path d="M${s + 2} ${cy}H${W - s - bt}" stroke="${dk}" stroke-width=".15" opacity=".5"/><path d="${Array.from({ length: Math.floor((W - 2 * s - bt - 1.5) / 1.6) }, (_, k) => `M${(s + 2 + k * 1.6).toFixed(1)} ${(cy - hy * 0.78).toFixed(2)}v${(hy * 1.56).toFixed(2)}`).join('')}" stroke="${dk}" stroke-width=".07" opacity=".55"/><path d="${hull(0.93)}" fill="none" stroke="#5E9D8F" stroke-width=".22" opacity="${o.sunk ? 0.15 : 0.8}"/><path d="${hull()}" fill="url(#sbDeck)" opacity=".8"/>${det}${o.sunk ? `<path d="${hull()}" fill="rgba(4,14,11,.35)"/>` : ''}`;
}
function sbShip(cells, o = {}) {
  const L = cells.length,
    h = sbHoriz(cells),
    r = Math.floor(cells[0] / SB_N),
    c = cells[0] % SB_N;
  const tr = h ? `translate(${c * 10} ${r * 10})` : `translate(${c * 10} ${(r + L) * 10}) rotate(-90)`;
  return `<g transform="${tr}">${sbSprite(L, o)}</g>`;
}
/* marks (static: nothing loops on the board) */
const sbXY = i => [(i % SB_N) * 10 + 5, Math.floor(i / SB_N) * 10 + 5];
/* a hit on a ship that is still afloat burns (static flame + smoke wisp, nothing loops); a sunk ship's cells are charred */
function sbHitMark(i, burn) {
  const [x, y] = sbXY(i);
  return `<g class="sb-hit" data-m="${i}"><circle cx="${x}" cy="${y}" r="4" fill="#2A1408" opacity=".28"/><circle cx="${x}" cy="${y}" r="2.85" fill="#E3301C" stroke="#fff" stroke-width=".55"/><circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#8E1408" stroke-width=".3" opacity=".6"/><use href="#sbFire" transform="translate(${x} ${(y - 0.2).toFixed(2)}) scale(.82)"/></g>`;
}
function sbMissMark(i, auto) {
  const [x, y] = sbXY(i);
  return auto
    ? `<g class="sb-miss auto" data-m="${i}"><circle cx="${x}" cy="${y}" r=".9" fill="#fff" opacity=".72"/></g>`
    : `<g class="sb-miss" data-m="${i}"><circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#fff" stroke-width=".3" opacity=".6"/><circle cx="${x + 0.2}" cy="${y + 0.3}" r="1.6" fill="#0A3A78" opacity=".3"/><circle cx="${x}" cy="${y}" r="1.55" fill="#fff"/><circle cx="${x + 0.35}" cy="${y + 0.4}" r=".9" fill="#D9E6F4"/><circle cx="${(x - 0.1).toFixed(2)}" cy="${(y - 0.1).toFixed(2)}" r=".95" fill="#fff"/></g>`;
}
const sbDeadMark = i => {
  const [x, y] = sbXY(i);
  return `<g class="sb-dead sb-deadx" data-m="${i}"><path d="M${x - 1.5} ${y - 1.5}l3 3M${x + 1.5} ${y - 1.5}l-3 3" stroke="#E3301C" stroke-width=".95" stroke-linecap="round"/></g>`;
};
const SB_GRADS = `<linearGradient id="sbHull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26594C"/><stop offset=".42" stop-color="#357867"/><stop offset=".58" stop-color="#2D6A5B"/><stop offset="1" stop-color="#1F4C41"/></linearGradient><linearGradient id="sbHullS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11302A"/><stop offset=".5" stop-color="#16352E"/><stop offset="1" stop-color="#0B211D"/></linearGradient><linearGradient id="sbDeck" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>`;
const sbFireSym = `<symbol id="sbFire" overflow="visible"><path d="M0 2.5C-2.4 2.5 -3 .4 -2.1 -1.2C-1.6 -.2 -.9 0 -.8 -.6C-1 -2.2 -.2 -3.6 .9 -4.4C.8 -3 1.7 -2.4 2.2 -1.4C2.6 -.6 3 .8 2.2 1.7C1.6 2.3 .8 2.5 0 2.5Z" fill="#FF4A1C"/><path d="M0 2.3C-1.5 2.3 -1.9 1 -1.3 -.1C-.9 .5 -.4 .5 -.3 0C-.4 -1.1 .2 -2 .9 -2.6C.9 -1.6 1.5 -1.1 1.7 -.4C2 .4 1.7 1.3 1.2 1.8C.8 2.1 .4 2.3 0 2.3Z" fill="#FFB21A"/><path d="M0 2.1C-.8 2.1 -1 1.3 -.6 .7C-.3 1 0 1 .1 .6C.1 0 .4 -.5 .8 -.8C.9 -.1 1.2 .3 1.2 .8C1.2 1.6 .6 2.1 0 2.1Z" fill="#FFF1A8"/></symbol>`;
const sbLabels = aim => {
  const ac = aim >= 0 ? aim % SB_N : -1,
    ar = aim >= 0 ? Math.floor(aim / SB_N) : -1;
  let s = '';
  for (let k = 0; k < SB_N; k++)
    s += `<text x="${k * 10 + 5}" y="-2.4" class="${k === ac ? 'on' : ''}">${'ABCDEFGHIJ'[k]}</text><text x="-3.6" y="${k * 10 + 5}" dy=".36em" class="${k === ar ? 'on' : ''}">${k + 1}</text>`;
  return `<g class="sb-lab" aria-hidden="true">${s}</g>`;
};
/* fighter jet, nose pointing left (flies toward -x); bomb points right */
const sbJetSym = `<symbol id="sbJet" overflow="visible"><path d="M-2 -1.6L6.5 -6.8L9.2 -6.8L5.5 -1.3Z" fill="#5A6168"/><path d="M-2 1.6L6.5 6.8L9.2 6.8L5.5 1.3Z" fill="#5A6168"/><path d="M8 -1L11.3 -3.6L12.6 -3.6L10.6 -.9Z" fill="#5A6168"/><path d="M8 1L11.3 3.6L12.6 3.6L10.6 .9Z" fill="#5A6168"/><path d="M-12.5 0C-9 -1.2 -5 -1.7 2 -1.7L10 -1.2C11.5 -1 12.4 -.5 12.4 0C12.4 .5 11.5 1 10 1.2L2 1.7C-5 1.7 -9 1.2 -12.5 0Z" fill="#6B737B"/><path d="M-12.5 0C-9 .9 -5 1.4 2 1.5L10 1.2C11.5 1 12.4 .5 12.4 0Z" fill="#575E65"/><path d="M-1 -1.7L1.5 -2.4L5 -2.2L5 -1.5Z" fill="#3E444A"/><path d="M-1 1.7L1.5 2.4L5 2.2L5 1.5Z" fill="#3E444A"/><path d="M-12.5 0L-9.2 -1L-9 1Z" fill="#2E3338"/><rect x="5.5" y="-.45" width="6" height=".9" rx=".3" fill="#2B3035"/><ellipse cx="-5.8" cy="0" rx="2.4" ry=".95" fill="#17242F"/><ellipse cx="-6.3" cy="-.3" rx="1.2" ry=".35" fill="rgba(170,210,240,.6)"/><circle cx="12.3" cy="0" r=".9" fill="#1E2124"/><path d="M-2 -1.6L6.5 -6.8M-2 1.6L6.5 6.8" stroke="#3A4046" stroke-width=".25"/></symbol>`;
const sbBombSym = `<symbol id="sbBomb" overflow="visible"><path d="M-3.4 0C-3.4 -1.45 -1.6 -1.75 .8 -1.75C2.6 -1.75 4 -1 4 0C4 1 2.6 1.75 .8 1.75C-1.6 1.75 -3.4 1.45 -3.4 0Z" fill="url(#sbBombG)"/><path d="M-3.4 -.55L-5.6 -.9V.9L-3.4 .55Z" fill="#1A1A1A"/><path d="M-4.3 -.6L-6.2 -2.6H-5L-3.6 -.6ZM-4.3 .6L-6.2 2.6H-5L-3.6 .6Z" fill="#D7262B"/><rect x="-6.3" y="-.32" width="2.6" height=".64" fill="#B71C21"/><path d="M-.5 -1.75V1.75" stroke="#000" stroke-width=".3" opacity=".6"/><ellipse cx="1.4" cy="-.8" rx="1.6" ry=".35" fill="rgba(255,255,255,.35)"/></symbol>`;
/* ocean: flat blue water, dots at the grid intersections */
function sbOcean(opts) {
  const { ships = [], shots = {}, sunk = [], aim = -1, act = null, hide = null, place = false, fade = null } = opts;
  const W = SB_N * 10;
  let dots = '';
  for (let i = 0; i <= SB_N; i++) dots += `M${i * 10} 0V${W}M0 ${i * 10}H${W}`;
  const lab = sbPref('coords');
  const shipG = ships
    .map((s, k) =>
      place
        ? `<g class="sb-ship" data-sbship="${k}" id="sbship-${k}"><rect x="${(s[0] % SB_N) * 10}" y="${Math.floor(s[0] / SB_N) * 10}" width="${sbHoriz(s) ? s.length * 10 : 10}" height="${sbHoriz(s) ? 10 : s.length * 10}" fill="transparent"/>${sbShip(s)}</g>`
        : fade && fade[k]
          ? `<g opacity=".5">${sbShip(s)}</g>`
          : sunk[k]
            ? `<g class="sb-dead">${sbShip(s, { sunk: true })}</g>`
            : sbShip(s),
    )
    .join('');
  const around = new Set(),
    dead = new Set();
  ships.forEach((s, k) => {
    if (sunk[k]) {
      s.forEach(x => dead.add(x));
      if (opts.autoDots) sbAround(s).forEach(x => around.add(x));
    }
  });
  let marks = '';
  for (let i = 0; i < SB_C; i++) {
    if (hide && hide.has(i)) continue;
    const v = shots[i];
    if (v === 1) marks += dead.has(i) ? sbDeadMark(i) : sbHitMark(i, true);
    else if (v === 0) marks += sbMissMark(i);
    else if (v == null && around.has(i)) marks += sbMissMark(i, true);
  }
  let hits = '';
  if (act)
    for (let i = 0; i < SB_C; i++) {
      if (shots[i] == null && !around.has(i))
        hits += `<rect x="${(i % SB_N) * 10}" y="${Math.floor(i / SB_N) * 10}" width="10" height="10" fill="transparent" data-act="${act}" data-i="${i}"/>`;
    }
  const cross = aim >= 0 ? sbXhair(aim) : '';
  return `<svg class="ocean sb-svg${place ? ' sb-place' : ''}" viewBox="${lab ? SB_VBL : SB_VB}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Sea grid"><defs>
${SB_GRADS}    <radialGradient id="sbFlash"><stop offset="0" stop-color="#FFFBD0" stop-opacity="1"/><stop offset=".4" stop-color="#FFE14A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB400" stop-opacity="0"/></radialGradient>
    <radialGradient id="sbScorch"><stop offset="0" stop-color="#1E140C"/><stop offset=".5" stop-color="#3A2A1C"/><stop offset=".8" stop-color="#4E3A26" stop-opacity=".75"/><stop offset="1" stop-color="#3A2A1A" stop-opacity="0"/></radialGradient>
    <radialGradient id="sbSmoke"><stop offset="0" stop-color="#1A1C20" stop-opacity=".9"/><stop offset=".45" stop-color="#22252A" stop-opacity=".62"/><stop offset="1" stop-color="#2A2E34" stop-opacity="0"/></radialGradient><radialGradient id="sbSmoke2"><stop offset="0" stop-color="#0E0F12" stop-opacity=".85"/><stop offset="1" stop-color="#16181C" stop-opacity="0"/></radialGradient><radialGradient id="sbEmber"><stop offset="0" stop-color="#FFB24A" stop-opacity=".9"/><stop offset="1" stop-color="#FF6A00" stop-opacity="0"/></radialGradient>
    <radialGradient id="sbBombG" cx=".6" cy=".3"><stop offset="0" stop-color="#5A5A5A"/><stop offset=".5" stop-color="#1E1E1E"/><stop offset="1" stop-color="#050505"/></radialGradient>
${sbJetSym}${sbBombSym}${sbFireSym}</defs>
    ${lab ? sbLabels(aim) : ''}<path d="${dots}" fill="none" stroke="#1E66A8" stroke-opacity=".45" stroke-width=".24"/>
    <g class="sb-ships">${shipG}</g><g class="sb-marks">${marks}</g>${cross}<rect id="sb-ghost" x="0" y="0" width="10" height="10" rx="1.5" fill="none" stroke="#fff" stroke-width=".6" stroke-dasharray="1.6 1.2" visibility="hidden"/>${hits}<g class="sb-fx" style="pointer-events:none"></g></svg>`;
}
/* fleet tracker: every ship in the fleet, biggest first; sunk ones charred and struck through.
   enemy: ships still afloat are plain white silhouettes (it shows how many are left, never where) */
function sbTrack(ships, sunk, enemy, label) {
  if (!ships || !ships.length) return '';
  const idx = ships.map((s, k) => k).sort((a, b) => ships[b].length - ships[a].length || a - b);
  let x = 0,
    prev = 0,
    out = '';
  idx.forEach((k, n) => {
    const L = ships[k].length;
    if (n) x += L !== prev ? 6 : 2.6;
    prev = L;
    const dn = !!sunk[k];
    out += `<g transform="translate(${x.toFixed(1)} 0)"${dn ? ' opacity=".92"' : ''}>${enemy && !dn ? `<g opacity=".5">${sbSprite(L)}</g>` : sbSprite(L, { sunk: dn })}${dn ? `<path d="M1 8.6L${L * 10 - 1} 1.4" stroke="#FF3B30" stroke-width="1.3" stroke-linecap="round"/>` : ''}</g>`;
    x += L * 10;
  });
  const left = sunk.filter(v => !v).length;
  return `<div class="sb-track${sbLS('gn-sb-track') == null ? ' auto' : ''}"><small>${label}</small><svg viewBox="-.5 -.5 ${(x + 1).toFixed(1)} 11" preserveAspectRatio="xMidYMid meet" aria-label="${left} of ${ships.length} ships afloat"><defs>${SB_GRADS}</defs>${out}</svg></div>`;
}
/*
 * a glass handle on the grid's edge switches seas; actions are small pills inside the sea; status
 * sits in a navy box on the grid
 */
function sbSea(svg, o = {}) {
  const p = o.owner || me,
    lab = p === me ? 'You' : '';
  const big = o.title
    ? `<b class="sb-title">${o.title}</b>`
    : `<span class="sb-big${o.on ? ' on' : ''}" data-p="${p}" style="--c:${PCOL[p]}">${lab ? `<small>${lab}</small>` : ''}<i class="sb-face" aria-label="${nm(p)}">${sbFaceHtml(
        p,
        (() => {
          try {
            const g = cur();
            if (g && g.type === 'battle' && g.status === 'done' && (g.winner === 'p1' || g.winner === 'p2')) {
              const c = CH.get(p);
              return g.winner === p ? c.win || 'cheer' : c.lose || 'pout';
            }
          } catch (e) {
            report(e);
          }
          return '';
        })(),
      )}</i></span>`;
  const hd = o.switchTo
    ? `<button class="sb-switch sb-handle ${p === me ? 'l' : 'r'}" data-act="battle-tab" data-t="${o.switchTo}" aria-label="${esc(o.switchLabel || '')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${p === me ? 'M14.5 5.5L8 12l6.5 6.5' : 'M9.5 5.5L16 12l-6.5 6.5'}"/></svg></button>`
    : '';
  const box = o.box ? `<div class="sb-box${o.boxCls ? ' ' + o.boxCls : ''}" id="sb-box">${o.box}</div>` : '';
  const cap = o.cap ? `<div class="sb-cap ${o.capCls || ''}" id="sb-cap">${o.cap}</div>` : '';
  return `<div id="sea-main" class="sb-sea gp16${o.fog ? ' fog' : ''}">${o.fog ? '<div class="sb-fog" aria-hidden="true"></div>' : ''}<button class="sb-rb l" data-act="battle-help" aria-label="How to play">?</button><button class="sb-rb r" data-act="battle-gear" aria-label="Settings">${GP_GEAR}</button><div class="sb-top">${big}${hd}</div><div class="sb-gridwrap">${svg}${box}</div>${o.msg ? `<div class="sb-msg">${esc(o.msg)}</div>` : ''}${sbPref('track') ? o.track || '' : ''}<div class="sb-pills">${cap}${o.pills || ''}</div></div>`;
}
const SB_SHUF =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h3.5c2 0 3.2.9 4.3 2.6l2.4 4.8c1.1 1.7 2.3 2.6 4.3 2.6H21"/><path d="M3 17h3.5c1.5 0 2.5-.5 3.4-1.4M21 7h-3.5c-1.5 0-2.5.5-3.4 1.4"/><path d="M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';
function sbGear() {
  const row = (k, t, d) =>
    `<button class="sb-tog" data-act="battle-pref" data-k="${k}" aria-pressed="${sbPref(k)}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`;
  return `<div class="sb-dim" data-act="battle-gearx"></div><div class="gp-sheet sb-helpsh" role="dialog" aria-label="Settings"><div class="sb-grab" aria-hidden="true"></div><button class="sb-x" data-act="battle-gearx" aria-label="Close"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button><h3>Settings</h3>${row('coords', 'Coordinates', 'A to J across, 1 to 10 down')}${row('track', 'Fleet list', 'Ships left under the sea')}<button class="btn" data-act="battle-gearx">Done</button></div>`;
}
const sbFleetText = () => {
  const w = ['', 'one', 'two', 'three', 'four', 'five'],
    c = {};
  SB_SIZES.forEach(L => (c[L] = (c[L] || 0) + 1));
  return (
    Object.keys(c)
      .sort((a, b) => b - a)
      .map(L => `${w[c[L]]} ${L}-deck`)
      .join(', ')
      .replace(/, ([^,]*)$/, ' and $1') + ' ships'
  );
};
/* rules sheet (the ? button) */
function sbHelp() {
  return `<div class="sb-dim" data-act="battle-helpx"></div><div class="gp-sheet sb-helpsh" role="dialog" aria-label="How to play"><div class="sb-grab" aria-hidden="true"></div><button class="sb-x" data-act="battle-helpx" aria-label="Close"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button><h3>How to play Sea Battle</h3>
  <ol><li><b>Your fleet:</b> ${sbFleetText()} on a ${SB_N}×${SB_N} sea.</li>
  <li><b>Ships can’t touch</b>, not even at the corners. Drag a ship to move it, tap it to turn it, or Shuffle.</li>
  <li><b>On your turn</b> tap a square on their sea, then Fire.</li>
  <li><b>Hit:</b> fire again. <b>Miss:</b> their turn.</li>
  <li><b>Sunk:</b> the whole ship shows up and the squares around it get dotted, since nothing can be there.</li>
  <li><b>Sink all ${SB_SIZES.length}</b> of their ships to win.</li></ol>
  <div class="sb-legend"><svg viewBox="0 -2.5 90 13" aria-hidden="true"><defs>${sbFireSym}${SB_GRADS}<radialGradient id="sbSmoke"><stop offset="0" stop-color="#1A1C20" stop-opacity=".9"/><stop offset=".45" stop-color="#22252A" stop-opacity=".62"/><stop offset="1" stop-color="#2A2E34" stop-opacity="0"/></radialGradient><radialGradient id="sbSmoke2"><stop offset="0" stop-color="#0E0F12" stop-opacity=".85"/><stop offset="1" stop-color="#16181C" stop-opacity="0"/></radialGradient></defs><g transform="translate(10 0)">${sbMissMark(0).replace(/data-m="0"/, '')}${sbHitMark(3, true)}</g><g transform="translate(60 0)">${sbSprite(3, { sunk: true })}</g></svg><span>Miss</span><span>Hit</span><span>Sunk</span></div>
  <button class="btn" data-act="battle-helpx">Got it</button></div>`;
}
/* opponent-shot replay (per phone) */
const sbKey = g => 'gn-sb-' + g.id + '-' + me;
function sbSeenGet(g) {
  try {
    const v = localStorage.getItem(sbKey(g));
    return v ? JSON.parse(v) : null;
  } catch (_) {
    return null;
  }
}
function sbSeenSet(g, arr) {
  try {
    localStorage.setItem(sbKey(g), JSON.stringify(arr));
  } catch (e) {
    report(e);
  }
}
/* shot animation: time-based (elapsed ms, dt clamped to 50), one jet per shot, back to back */
const SB_FX = { run: null };
function sbFxStart(g, q, o = {}) {
  /* q: [{i,hit,ship:cells|null}]; o.by: who fired; o.onLand(shot); o.onDone */
  sbFxStop(false);
  if (!q.length) {
    if (o.onDone) o.onDone();
    return;
  }
  /* parse the landing art now (detached nodes), so a landing frame only appends */
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const mk = h => {
    tmp.innerHTML = h;
    return tmp.firstElementChild;
  };
  q.forEach(s => {
    s.markEl = mk(s.hit ? (s.ship ? sbDeadMark(s.i) : sbHitMark(s.i, true)) : sbMissMark(s.i));
    s.shipEl = s.ship ? mk('<g class="sb-dead">' + sbShip(s.ship, { sunk: true }) + '</g>') : null;
    s.puffEls = s.hit
      ? [0, 1, 2, 3].map(k => {
          const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          el.setAttribute('r', String(2.8 + (k % 2) * 0.9));
          el.setAttribute('fill', k % 2 ? 'url(#sbSmoke2)' : 'url(#sbSmoke)');
          el.setAttribute('opacity', '0');
          return el;
        })
      : null;
  });
  const run = {
    gid: g.id,
    q,
    k: 0,
    t: 0,
    tAbs: 0,
    last: performance.now(),
    dir: 1,
    o,
    puffs: [],
    shot: null,
    done: false,
  };
  SB_FX.run = run;
  drag = { sb: 1 };
  const tick = now => {
    const r = SB_FX.run;
    if (r !== run || r.done) return;
    const gg = cur();
    if (!gg || gg.id !== r.gid || route.screen !== 'game') {
      sbFxStop(true);
      return;
    }
    const dt = Math.min(50, Math.max(0, now - r.last));
    r.last = now;
    r.t += dt;
    r.tAbs += dt;

    try {
      sbFxFrame(r);
    } catch (e) {
      console.error(e);
      sbFxStop(true);
      return;
    }

    if (!r.done) r.raf = requestAnimationFrame(tick);
  };
  sbFxBegin(run);
  run.raf = requestAnimationFrame(tick);
}
function sbFxLayer() {
  const s = document.querySelector('#sea-main svg.sb-svg');
  return s
    ? {
        svg: s,
        fx: s.querySelector('.sb-fx'),
        marks: s.querySelector('.sb-marks'),
        ships: s.querySelector('.sb-ships'),
      }
    : null;
}
/* bomb drop, explosion / splash, sounds, faces */
const SBE = {
  out: u => 1 - (1 - u) * (1 - u),
  out3: u => 1 - Math.pow(1 - u, 3),
  back: u => {
    const c = 1.7;
    return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
  },
};
const SB9 = {
  asked: 0,
  data: {
    k_boom: 'data:audio/wav;base64,@s0',
    k_kaboom: 'data:audio/wav;base64,@s1',
    k_splash: 'data:audio/wav;base64,@s2',
    k_jet: 'data:audio/wav;base64,@s3',
  },
  gain: { boom: 0.6, kaboom: 0.62, splash: 0.55, jet: 0.3 },
};
let sbSndLoad; // see games/sea-battle/game.js
function sbSnd(n, fb, o) {
  try {
    const K = window.__gnK;
    if (K && K.B && K.B['k_sb' + n]) {
      gnFx('sb' + n, o);
      return;
    }
    setTimeout(sbSndLoad, 0);
  } catch (e) {
    report(e);
  }
  if (fb)
    try {
      gnFx(fb, o);
    } catch (e) {
      report(e);
    }
}
['pointerdown', 'touchend'].forEach(t =>
  document.addEventListener(
    t,
    () => {
      try {
        const g = cur();
        if (g && g.type === 'battle') setTimeout(sbSndLoad, 0);
      } catch (e) {
        report(e);
      }
    },
    { capture: true, passive: true },
  ),
);
function sbFaceHtml(p, m) {
  try {
    return CH.mini(p, m || '');
  } catch (_) {
    return '';
  }
}
function sbReact(p, m, ms) {
  setTimeout(() => {
    const f = document.querySelector('#sea-main .sb-big[data-p="' + p + '"] .sb-face');
    if (!f) return;
    f.innerHTML = sbFaceHtml(p, m);
    clearTimeout(f.__t);
    f.__t = setTimeout(() => {
      const f2 = document.querySelector('#sea-main .sb-big[data-p="' + p + '"] .sb-face');
      if (f2 && !(cur() && cur().status === 'done')) f2.innerHTML = sbFaceHtml(p, '');
    }, ms || 1300);
  }, 70);
}
function sbShake(big) {
  if (GN_RM) return;
  const w = document.querySelector('#sea-main .sb-gridwrap');
  if (!w || !w.animate) return;
  const A = big ? 6 : 3.5;
  try {
    w.animate(
      [
        { transform: 'translate(0,0)' },
        { transform: `translate(${-A}px,${(A * 0.4).toFixed(1)}px)` },
        { transform: `translate(${(A * 0.6).toFixed(1)}px,${(-A * 0.3).toFixed(1)}px)` },
        { transform: `translate(${(-A * 0.3).toFixed(1)}px,${(A * 0.15).toFixed(1)}px)` },
        { transform: 'translate(0,0)' },
      ],
      { duration: big ? 380 : 320, easing: 'ease-out' },
    );
  } catch (e) {
    report(e);
  }
}
const sbXhair = i =>
  `<g transform="translate(${sbXY(i).join(' ')})" class="xhair"><g class="xh-in"><circle r="3.7" fill="rgba(255,255,255,.28)" stroke="#D8416E" stroke-width=".62"/><path d="M-2.3 0h4.6M0 -2.3v4.6" stroke="#D8416E" stroke-width=".5" stroke-linecap="round"/></g></g>`;
/* aim without a re-render: the reticle pops onto the square, Fire pops in and pulses */
function sbAimFast(i) {
  const sea = document.getElementById('sea-main'),
    svg = sea && sea.querySelector('svg.sb-svg'),
    pills = sea && sea.querySelector('.sb-pills');
  if (!svg || !pills) return false;
  let xh = svg.querySelector('.xhair');
  const [x, y] = sbXY(i);
  if (!xh) {
    const m = svg.querySelector('.sb-marks');
    if (!m) return false;
    m.insertAdjacentHTML('afterend', sbXhair(i));
    xh = svg.querySelector('.xhair');
  } else xh.setAttribute('transform', `translate(${x} ${y})`);
  const inn = xh.firstElementChild;
  try {
    if (xh.__a) xh.__a.cancel();
    if (!GN_RM && inn.animate)
      xh.__a = inn.animate(
        [
          { transform: 'scale(2.1)', opacity: 0 },
          { transform: 'scale(.86)', opacity: 1, offset: 0.62 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 250, easing: 'cubic-bezier(.2,.8,.3,1)' },
      );
  } catch (e) {
    report(e);
  }
  if (sbPref('coords')) {
    const ac = i % SB_N,
      ar = Math.floor(i / SB_N),
      ts = svg.querySelectorAll('.sb-lab text');
    ts.forEach((t, k) => {
      const on = k % 2 === 0 ? Math.floor(k / 2) === ac : Math.floor(k / 2) === ar;
      t.classList.toggle('on', on);
    });
  }
  const lab = sbPref('coords') ? `Fire at ${sbCoord(i)}!` : 'Fire!';
  let fb = pills.querySelector('.sb-pill.fire');
  if (!fb) {
    pills.innerHTML = `<button class="sb-pill fire in" data-act="battle-fire">${lab}</button>`;
  } else {
    fb.textContent = lab;
    try {
      if (!GN_RM && fb.animate)
        fb.animate([{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 180, easing: 'ease-out' });
    } catch (e) {
      report(e);
    }
  }
  try {
    gnFx('pop', { pitch: 1.2, vol: 0.85 });
  } catch (e) {
    report(e);
  }
  return true;
}
function sbBurstSvg(s) {
  const j = (a, b) => ((s.i * 37 + a * 53 + b * 17) % 97) / 97;
  let h = '';
  const boom = (cls, k, n, x, y) => {
    let o = `<g class="${cls}" transform="translate(${x} ${y}) scale(${k})" visibility="hidden"><circle class="bf" r="8.5" fill="url(#sbFlash)" opacity="0"/><circle class="br" r="3" fill="none" stroke="#FFF1B8" stroke-width=".7" opacity="0"/><circle class="bb" r="3.6" fill="#FF5A1F"/><circle class="bb" r="2.6" fill="#FFB21A"/><circle class="bb" r="1.5" fill="#FFF6C8"/>`;
    for (let i = 0; i < n; i++)
      o +=
        i % 2
          ? `<circle class="bd" r=".45" fill="#FFC23A"/>`
          : `<rect class="bd" x="-.65" y="-.38" width="1.3" height=".76" rx=".15" fill="#2B2F35"/>`;
    return o + '</g>';
  };
  if (s.hit) {
    h += boom('sb-bx', 1, 8, s.tx, s.ty);
    if (s.ship)
      s.ship
        .filter(c => c !== s.i)
        .forEach(c => {
          const [x, y] = sbXY(c);
          h += boom('sb-bx2', 0.72, 4, x, y);
        });
  } else {
    h += `<g class="sb-sp" transform="translate(${s.tx} ${s.ty})" visibility="hidden"><circle class="sf" r="2.4" fill="#fff" opacity="0"/><circle class="sr" r="2.4" fill="none" stroke="#fff" stroke-width=".5" opacity="0"/><circle class="sr" r="2.4" fill="none" stroke="#fff" stroke-width=".4" opacity="0"/><ellipse class="sc" rx="1.9" ry="1.6" fill="#fff" opacity="0"/>`;
    for (let i = 0; i < 9; i++)
      h += `<circle class="sd" r="${(0.5 + j(i, 1) * 0.45).toFixed(2)}" fill="#fff" opacity="0"/>`;
    h += '</g>';
  }
  return h;
}
function sbBurstParts(g, s, k) {
  const sub = c => [...g.querySelectorAll(c)];
  const dbs = sub('.bd').map((el, i) => {
    const n = sub('.bd').length,
      a = (i / n) * 6.283 + (((s.i * 31 + i * 19) % 13) / 13 - 0.5) * 0.7;
    return {
      el,
      a,
      d: 5.5 + (((s.i * 7 + i * 29) % 11) / 11) * 4.5,
      T: 560 + ((i * 41) % 7) * 25,
      r0: (i * 67) % 360,
      spin: (i % 2 ? 1 : -1) * (240 + ((i * 53) % 5) * 60),
    };
  });
  return { g, fl: g.querySelector('.bf'), ring: g.querySelector('.br'), fbs: sub('.bb'), dbs, t0: k || 0, on: false };
}
function sbSplashParts(g, s) {
  const sub = c => [...g.querySelectorAll(c)];
  const drops = sub('.sd').map((el, i) => ({
    el,
    a: (i / 9) * 6.283 + (((s.i * 13 + i * 7) % 9) / 9 - 0.5) * 0.5,
    d: 4.2 + (((s.i * 5 + i * 23) % 10) / 10) * 2.6,
    T: 500 + i * 14,
  }));
  return { g, foam: g.querySelector('.sf'), rings: sub('.sr'), col: g.querySelector('.sc'), drops, on: false };
}
function sbBoom(B, te) {
  if (!B || te < 0) return;
  const g = B.g;
  if (te > 1300) {
    if (B.on) {
      g.setAttribute('visibility', 'hidden');
      B.on = false;
    }
    return;
  }
  if (!B.on) {
    g.setAttribute('visibility', 'visible');
    B.on = true;
  }
  {
    const u = te / 180;
    if (u < 1) {
      B.fl.setAttribute('transform', `scale(${(0.5 + 1.25 * SBE.out(u)).toFixed(3)})`);
      B.fl.setAttribute('opacity', (1 - u * u).toFixed(3));
    } else B.fl.setAttribute('opacity', '0');
  }
  {
    const u = te / 380;
    if (u < 1) {
      B.ring.setAttribute('transform', `scale(${(1 + 2.5 * SBE.out3(u)).toFixed(3)})`);
      B.ring.setAttribute('opacity', (0.95 * (1 - u)).toFixed(3));
    } else B.ring.setAttribute('opacity', '0');
  }
  B.fbs.forEach((el, k) => {
    const g1 = 100 + k * 20;
    let sc,
      op = 1;
    if (te < g1) sc = 1.12 * SBE.back(te / g1);
    else {
      const u = Math.min(1, (te - g1) / (480 - k * 70));
      sc = 1.12 * (1 - 0.82 * u);
      op = 1 - u * u;
    }
    el.setAttribute(
      'transform',
      `translate(0 ${(-1.3 * Math.min(1, te / 700)).toFixed(2)}) scale(${Math.max(0, sc).toFixed(3)})`,
    );
    el.setAttribute('opacity', op.toFixed(3));
  });
  B.dbs.forEach(d => {
    const u = Math.min(1, te / d.T),
      e = SBE.out(u),
      l = Math.sin(Math.PI * u);
    d.el.setAttribute(
      'transform',
      `translate(${(Math.cos(d.a) * d.d * e).toFixed(2)} ${(Math.sin(d.a) * d.d * e - l * 2.4).toFixed(2)}) rotate(${(d.r0 + u * d.spin).toFixed(0)}) scale(${(0.7 + 0.9 * l).toFixed(3)})`,
    );
    d.el.setAttribute('opacity', (u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.3)).toFixed(3));
  });
}
function sbSplash(B, te) {
  if (!B || te < 0) return;
  const g = B.g;
  if (te > 1000) {
    if (B.on) {
      g.setAttribute('visibility', 'hidden');
      B.on = false;
    }
    return;
  }
  if (!B.on) {
    g.setAttribute('visibility', 'visible');
    B.on = true;
  }
  {
    let sc, op;
    if (te < 130) {
      sc = 1.2 * SBE.back(te / 130);
      op = 1;
    } else {
      const u = Math.min(1, (te - 130) / 360);
      sc = 1.2 + 0.5 * u;
      op = 1 - u;
    }
    B.col.setAttribute('transform', `scale(${Math.max(0, sc).toFixed(3)})`);
    B.col.setAttribute('opacity', op.toFixed(3));
  }
  B.rings.forEach((el, k) => {
    const u = (te - k * 170) / 700;
    if (u < 0 || u >= 1) {
      el.setAttribute('opacity', '0');
      return;
    }
    el.setAttribute('transform', `scale(${(0.5 + 2.3 * SBE.out(u)).toFixed(3)})`);
    el.setAttribute('opacity', (0.9 * (1 - u)).toFixed(3));
  });
  {
    const u = Math.min(1, te / 900);
    B.foam.setAttribute('transform', `scale(${(0.6 + 0.9 * SBE.out(u)).toFixed(3)})`);
    B.foam.setAttribute('opacity', (0.5 * (1 - u)).toFixed(3));
  }
  B.drops.forEach(d => {
    const u = Math.min(1, te / d.T),
      e = SBE.out(u),
      l = Math.sin(Math.PI * u);
    d.el.setAttribute(
      'transform',
      `translate(${(Math.cos(d.a) * d.d * e).toFixed(2)} ${(Math.sin(d.a) * d.d * e * 0.85 - l * 3).toFixed(2)}) scale(${(0.6 + 0.8 * l).toFixed(3)})`,
    );
    d.el.setAttribute('opacity', (u < 0.75 ? 1 : Math.max(0, 1 - (u - 0.75) / 0.25)).toFixed(3));
  });
}
/*
 * first-use GPU warm-up: the same shapes the shot draws (jet, bomb, shadow, explosion at 150 ms,
 * splash at 200 ms, marks), drawn once
 *    for 3 frames behind the header character while the game sits still, so the first real impact does
 *    not pay the shader compiles
 */
function sbWarm() {
  if (window.__sbWarmed || document.hidden) return;
  const top = document.querySelector('#sea-main .sb-top'),
    big = top && top.querySelector('.sb-big');
  if (!big || !document.querySelector('#sea-main svg.sb-svg #sbJet')) return;
  try {
    if (__G.battle.busy()) return;
  } catch (e) {
    report(e);
  }
  window.__sbWarmed = 1;
  const sh = { i: 0, hit: true, ship: null, tx: 0, ty: 0 },
    sp = { i: 0, hit: false, tx: 0, ty: 0 },
    w = document.createElement('div');
  w.className = 'sb-warm';
  w.setAttribute('aria-hidden', 'true');
  w.innerHTML = `<svg viewBox="-9 -9 18 18" width="32" height="32"><defs><radialGradient id="sbFlashW"><stop offset="0" stop-color="#FFFBD0" stop-opacity="1"/><stop offset=".4" stop-color="#FFE14A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB400" stop-opacity="0"/></radialGradient></defs>${sbBurstSvg(sh)}${sbBurstSvg(sp)}<ellipse class="sb-bsh" rx="1.7" ry="1.15" fill="#001A40" opacity=".3"/><g transform="scale(.7)"><use href="#sbBomb"/></g><g transform="scale(.35)"><ellipse cx="1.5" cy="3.4" rx="8.5" ry="1.9" fill="rgba(0,20,60,.2)"/><use href="#sbJet"/></g>${sbHitMark(0)}${sbMissMark(0)}${sbMissMark(0, true)}${sbDeadMark(0)}<circle r="2" fill="url(#sbSmoke)" opacity=".5"/><circle r="2" fill="url(#sbSmoke2)" opacity=".5"/><circle r="4" fill="url(#sbFlash)" opacity=".5"/></svg>`;
  const v = w.firstElementChild;
  v.querySelectorAll('[transform^="translate"]').forEach(e => {
    if (e.matches('.sb-bx,.sb-sp')) e.setAttribute('transform', 'translate(0 0)');
  });
  big.insertBefore(w, big.firstChild);
  try {
    const B = sbBurstParts(v.querySelector('.sb-bx'), sh, 0);
    sbBoom(B, 150);
    const S2 = sbSplashParts(v.querySelector('.sb-sp'), sp);
    sbSplash(S2, 200);
  } catch (e) {
    report(e);
  }
  let n = 0;
  const f = () => {
    if (++n < 4) requestAnimationFrame(f);
    else w.remove();
  };
  requestAnimationFrame(f);
}
function sbFxBegin(r) {
  /* set up the current shot: the jet is on screen in the first frame, the bomb is released 1.3 cells before the square */
  const s = r.q[r.k],
    [tx, ty] = sbXY(s.i),
    W = SB_N * 10;
  let dir = r.dir;
  let x0 = dir > 0 ? W + 13 : -13;
  if (Math.abs(x0 - tx) < 40) {
    dir = -dir;
    x0 = dir > 0 ? W + 13 : -13;
  }
  r.dir = -dir;
  const R = 13,
    xr = tx + dir * R,
    D = Math.abs(x0 - xr),
    tA = Math.max(160, Math.min(420, D / 0.34)),
    v1 = (0.5 * D) / tA,
    tF = 640,
    impactAt = tA + tF,
    last = r.k === r.q.length - 1;
  const endAt = impactAt + (s.win ? 600 : (s.hit ? (s.ship ? 1150 : 760) : 620) + (last ? 300 : 0));
  r.shot = {
    i: s.i,
    hit: !!s.hit,
    ship: s.ship || null,
    markEl: s.markEl,
    shipEl: s.shipEl,
    puffEls: s.puffEls,
    tx,
    ty,
    x0,
    xr,
    R,
    D,
    tA,
    tF,
    v1,
    W,
    dir,
    dropAt: tA,
    impactAt,
    endAt,
    landed: false,
    P: null,
  };
  r.t = 0;
  const L = sbFxLayer();
  if (!L) return;
  L.fx.innerHTML = `${sbBurstSvg(r.shot)}<ellipse class="sb-bsh" rx="1.7" ry="1.15" fill="#001A40" opacity="0"/><g class="sb-bombg" visibility="hidden"><use href="#sbBomb"/></g><g class="sb-jetg" visibility="hidden"><ellipse class="sb-jets" cx="1.5" cy="3.4" rx="8.5" ry="1.9" fill="rgba(0,20,60,.2)"/><g class="sb-jet"><use href="#sbJet"/></g></g>`;
  r.shot.P = sbFxParts(L, r.shot);
  sbFxFrame(r);
  /* no frames (app in the background, a hidden tab): a timer moves the shot on by real time, so the turn still lands */
  if (!r.wd)
    r.wd = setInterval(() => {
      if (SB_FX.run !== r || r.done) {
        clearInterval(r.wd);
        return;
      }
      const now = performance.now(),
        el = now - r.last;
      if (el < 250) return;
      r.last = now;
      const st = Math.min(el, 400);
      r.t += st;
      r.tAbs += st;
      try {
        sbFxFrame(r);
      } catch (e) {
        console.error(e);
        sbFxStop(true);
      }
    }, 150);
  try {
    sbSnd('jet', 'whoosh', { vol: 0.9 });
  } catch (e) {
    report(e);
  }
  const cap = document.getElementById('sb-cap');
  if (cap && r.o.capText) {
    cap.textContent = r.o.capText(r.k, r.q.length);
    cap.className = 'sb-cap ' + (r.o.capCls || '');
  }
}
function sbFxParts(L, s) {
  const f = L.fx,
    P = {
      jet: f.querySelector('.sb-jetg'),
      bomb: f.querySelector('.sb-bombg'),
      sh: f.querySelector('.sb-bsh'),
      bx: null,
      ch: [],
      sp: null,
    };
  const b = f.querySelector('.sb-bx');
  if (b) P.bx = sbBurstParts(b, s, 0);
  if (s.ship) {
    const cs = s.ship.filter(c => c !== s.i),
      gs = [...f.querySelectorAll('.sb-bx2')];
    cs.map((c, k) => k)
      .sort((a, b2) => Math.abs(cs[a] - s.i) - Math.abs(cs[b2] - s.i))
      .forEach((k, n) => {
        if (gs[k]) P.ch.push(sbBurstParts(gs[k], s, 110 + n * 120));
      });
  }
  const sp = f.querySelector('.sb-sp');
  if (sp) P.sp = sbSplashParts(sp, s);
  return P;
}
function sbFxFrame(r) {
  const s = r.shot,
    t = r.t;
  if (!s) return;
  let P = s.P;
  if (!P || !P.jet || !P.jet.isConnected) {
    const L = sbFxLayer();
    if (!L) return;
    if (!L.fx.querySelector('.sb-jetg'))
      L.fx.insertAdjacentHTML(
        'beforeend',
        `${sbBurstSvg(s)}<ellipse class="sb-bsh" rx="1.7" ry="1.15" fill="#001A40" opacity="0"/><g class="sb-bombg" visibility="hidden"><use href="#sbBomb"/></g><g class="sb-jetg" visibility="hidden"><ellipse class="sb-jets" cx="1.5" cy="3.4" rx="8.5" ry="1.9" fill="rgba(0,20,60,.2)"/><g class="sb-jet"><use href="#sbJet"/></g></g>`,
      );
    P = s.P = sbFxParts(L, s);
  }
  /* jet: fast in from the edge, easing toward the release point, then away and up (bigger) */
  let jx,
    jy,
    jsc = 1;
  if (t < s.tA) {
    const u = t / s.tA;
    jx = s.x0 - s.dir * s.D * (u * (1.5 - 0.5 * u));
    jy = s.ty - 7;
  } else {
    const t2 = t - s.tA;
    jx = s.xr - s.dir * (s.v1 * t2 + 0.00042 * t2 * t2);
    jy = s.ty - 7 - t2 * 0.004;
    jsc = 1 + Math.min(0.3, t2 * 0.00045);
  }
  if (Math.abs(jx - s.W / 2) > s.W / 2 + 30) {
    if (P.jet.getAttribute('visibility') !== 'hidden') P.jet.setAttribute('visibility', 'hidden');
  } else {
    P.jet.setAttribute('visibility', 'visible');
    P.jet.setAttribute(
      'transform',
      `translate(${jx.toFixed(2)} ${jy.toFixed(2)}) scale(${((s.dir > 0 ? 1 : -1) * jsc * 1.5).toFixed(3)} ${(jsc * 1.5).toFixed(3)}) rotate(4)`,
    );
  }
  /*
   * bomb: under the jet's belly, then dropped: forward with an ease-out, down under gravity, smaller
   * and nose-down; its shadow grows to meet it
   */
  if (t < s.tA) {
    P.bomb.setAttribute('visibility', 'visible');
    P.bomb.setAttribute(
      'transform',
      `translate(${(jx + s.dir * 0.8).toFixed(2)} ${(jy + 0.5).toFixed(2)}) scale(${(-s.dir * 1.02).toFixed(3)} 1.02)`,
    );
  } else if (t < s.impactAt) {
    const u = (t - s.tA) / s.tF,
      e = SBE.out(u),
      hN = 1 - u * u,
      bx = s.xr - s.dir * s.R * e,
      by = s.ty - 7 * hN,
      sc = 0.42 + 0.6 * hN,
      sx = sc * (0.55 + 0.45 * hN);
    P.bomb.setAttribute('visibility', 'visible');
    P.bomb.setAttribute(
      'transform',
      `translate(${bx.toFixed(2)} ${by.toFixed(2)}) scale(${(-s.dir * sx).toFixed(3)} ${sc.toFixed(3)})`,
    );
    P.sh.setAttribute(
      'transform',
      `translate(${bx.toFixed(2)} ${(s.ty + 0.9 * hN).toFixed(2)}) scale(${(0.4 + 0.8 * (1 - hN)).toFixed(3)})`,
    );
    P.sh.setAttribute('opacity', (0.12 + 0.36 * (1 - hN)).toFixed(3));
  } else if (P.bomb.getAttribute('visibility') !== 'hidden') {
    P.bomb.setAttribute('visibility', 'hidden');
    P.sh.setAttribute('opacity', '0');
  }
  /* impact */
  if (t >= s.impactAt && !s.landed) {
    s.landed = true;
    sbFxLand(r, s, sbFxLayer());
  }
  if (s.landed) {
    const te = t - s.impactAt;
    if (s.hit) {
      sbBoom(P.bx, te);
      P.ch.forEach(c => sbBoom(c, te - c.t0));
    } else sbSplash(P.sp, te);
  }
  /* lingering smoke puffs (shared across shots) */
  for (let k = r.puffs.length - 1; k >= 0; k--) {
    const p = r.puffs[k],
      u = (r.tAbs - p.t0) / p.d;
    if (u < 0) continue;
    if (u >= 1) {
      p.el.remove();
      r.puffs.splice(k, 1);
      continue;
    }
    const e = SBE.out(u);
    p.el.setAttribute(
      'transform',
      `translate(${(p.x + p.dx * e).toFixed(2)} ${(p.y - 9 * e).toFixed(2)}) scale(${(1 + 2.2 * e).toFixed(3)})`,
    );
    p.el.setAttribute('opacity', (u < 0.15 ? (u / 0.15) * 0.7 : 0.7 * (1 - (u - 0.15) / 0.85)).toFixed(3));
  }
  if (t >= s.endAt) {
    r.k++;
    if (r.k >= r.q.length) {
      sbFxStop(true, true);
      return;
    }
    sbFxBegin(r);
  }
}
function sbFxLand(r, s, L) {
  /* boom / splash in the impact frame; persistent mark; haptics exactly as before */
  try {
    if (s.hit) sbSnd(s.ship ? 'kaboom' : 'boom', 'thunk');
    else sbSnd('splash', 'splash', { vol: 0.9 });
  } catch (e) {
    report(e);
  }
  if (s.hit) sbShake(!!s.ship);
  const xh = document.querySelector('#sea-main .xhair');
  if (xh) xh.remove();
  if (L) {
    if (s.markEl) L.marks.appendChild(s.markEl);
    else
      L.marks.insertAdjacentHTML(
        'beforeend',
        s.hit ? (s.ship ? sbDeadMark(s.i) : sbHitMark(s.i, true)) : sbMissMark(s.i),
      );
    if (s.hit) {
      if (s.ship) {
        if (s.shipEl) L.ships.appendChild(s.shipEl);
        else L.ships.insertAdjacentHTML('beforeend', sbShip(s.ship, { sunk: true }));
        s.ship.forEach(c => {
          const m = L.marks.querySelector(`[data-m="${c}"]`);
          if (m) m.remove();
          L.marks.insertAdjacentHTML('beforeend', sbDeadMark(c));
        });
        if (r.o.autoDots)
          sbAround(s.ship).forEach(c => {
            if (!L.marks.querySelector(`[data-m="${c}"]`)) L.marks.insertAdjacentHTML('beforeend', sbMissMark(c, true));
          });
      }
      for (let k = 0; k < 4; k++) {
        const el = s.puffEls
          ? s.puffEls[k]
          : (() => {
              const e = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
              e.setAttribute('r', String(2.8 + (k % 2) * 0.9));
              e.setAttribute('fill', k % 2 ? 'url(#sbSmoke2)' : 'url(#sbSmoke)');
              e.setAttribute('opacity', '0');
              return e;
            })();
        L.fx.insertBefore(el, L.fx.firstChild);
        r.puffs.push({
          el,
          kind: 'smoke',
          t0: r.tAbs + 90 + k * 45,
          d: 500 + k * 35,
          x: s.tx + (k - 1.5) * 1.1,
          y: s.ty - 1 - (k % 2) * 1.2,
          dx: s.dir * 1.5 + (k - 1.5) * 1.6,
        });
      }
    }
  }
  try {
    const owner = r.o.by === me ? other(me) : me;
    if (s.hit) sbReact(owner, s.ship ? 'pout' : 'shocked', s.ship ? 1600 : 1100);
  } catch (e) {
    report(e);
  }
  try {
    navigator.vibrate && navigator.vibrate(s.hit ? (s.ship ? [30, 40, 70] : 25) : 8);
  } catch (e) {
    report(e);
  }
  if (r.o.onLand)
    try {
      r.o.onLand(s, r.k);
    } catch (e) {
      console.error(e);
    }
}
function sbFxStop(finish, natural) {
  const r = SB_FX.run;
  if (!r) return;
  r.done = true;
  SB_FX.run = null;
  cancelAnimationFrame(r.raf);
  if (finish) {
    /* land anything still in the air so the store and the seen-list agree */
    for (let k = r.k; k < r.q.length; k++) {
      const s =
        k === r.k && r.shot ? r.shot : { i: r.q[k].i, hit: !!r.q[k].hit, ship: r.q[k].ship || null, landed: false };
      if (!s.landed) {
        s.landed = true;
        if (r.o.onLand)
          try {
            r.o.onLand(s, k);
          } catch (e) {
            report(e);
          }
      }
    }
    if (r.o.onDone)
      try {
        r.o.onDone(natural);
      } catch (e) {
        console.error(e);
      }
  }
  if (drag && drag.sb)
    setTimeout(() => {
      if (drag && drag.sb) {
        drag = null;
        ui.needRender = false;
        render();
      }
    }, 0);
}
/* drag-to-place: pointer capture on the SVG, CTM cached at pointerdown, nothing read from layout while moving */
let sbDrag = null;
document.addEventListener('pointerdown', e => {
  const el = e.target.closest && e.target.closest('.sb-place [data-sbship]');
  if (!el) return;
  const g = cur();
  if (!g || g.type !== 'battle' || !ui.g.fleet || sbDrag) return;
  e.preventDefault();
  const svg = el.ownerSVGElement,
    k = +el.dataset.sbship,
    s = ui.g.fleet[k],
    m = svg.getScreenCTM();
  if (!m) return;
  const inv = m.inverse(),
    pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const p = pt.matrixTransform(inv);
  sbDrag = {
    k,
    svg,
    inv,
    pt,
    id: e.pointerId,
    x0: p.x,
    y0: p.y,
    r0: Math.floor(s[0] / SB_N),
    c0: s[0] % SB_N,
    L: s.length,
    h: sbHoriz(s),
    moved: false,
    cells: null,
    lx: p.x,
    ly: p.y,
  };
  try {
    svg.setPointerCapture(e.pointerId);
  } catch (e) {
    report(e);
  }
  el.classList.add('lift');
});
function sbMove(e) {
  const d = sbDrag;
  if (!d || e.pointerId !== d.id) return;
  e.preventDefault();
  d.pt.x = e.clientX;
  d.pt.y = e.clientY;
  const p = d.pt.matrixTransform(d.inv);
  d.lx = p.x;
  d.ly = p.y;
  sbDragTo(d);
}
function sbDragTo(d) {
  const dx = d.lx - d.x0,
    dy = d.ly - d.y0;
  if (Math.hypot(dx, dy) > 3) d.moved = true;
  if (!d.moved) return;
  const el = document.getElementById('sbship-' + d.k),
    gh = document.getElementById('sb-ghost');
  if (!el || !gh) return;
  el.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
  const r = Math.max(0, Math.min(d.h ? SB_N - 1 : SB_N - d.L, d.r0 + Math.round(dy / 10))),
    c = Math.max(0, Math.min(d.h ? SB_N - d.L : SB_N - 1, d.c0 + Math.round(dx / 10)));
  d.cells = sbCells(r, c, d.L, d.h);
  const ok = sbFits(ui.g.fleet, d.k, d.cells);
  d.ok = ok;
  gh.setAttribute('x', c * 10);
  gh.setAttribute('y', r * 10);
  gh.setAttribute('width', d.h ? d.L * 10 : 10);
  gh.setAttribute('height', d.h ? 10 : d.L * 10);
  gh.setAttribute('stroke', ok ? '#fff' : '#FF3B30');
  gh.setAttribute('fill', ok ? 'rgba(255,255,255,.18)' : 'rgba(255,59,48,.22)');
  gh.setAttribute('visibility', 'visible');
}
document.addEventListener('pointermove', sbMove, { passive: false });
function sbEnd(e) {
  const d = sbDrag;
  if (!d || (e && e.pointerId !== undefined && e.pointerId !== d.id)) return;
  sbDrag = null;
  try {
    d.svg.releasePointerCapture(d.id);
  } catch (e) {
    report(e);
  }
  const f = ui.g.fleet;
  if (!f) return;
  ui.g.sbFlipQ = { old: f.map(x => x.slice()), drop: d.moved ? { k: d.k, dx: d.lx - d.x0, dy: d.ly - d.y0 } : null };
  if (d.moved) {
    if (d.ok && d.cells) {
      f[d.k] = d.cells;
      try {
        navigator.vibrate && navigator.vibrate(8);
      } catch (e) {
        report(e);
      }
      sbSfx('drop');
    } else {
      sbSay('Ships can’t touch');
      sbSfx('no');
    }
  } else if (d.L > 1) {
    const L = d.L,
      h = !d.h;
    let best = null;
    for (const off of [0, -1, 1, -2, 2, -3, 3]) {
      const r = h ? d.r0 : d.r0 + off,
        c = h ? d.c0 + off : d.c0,
        cells = sbPlaceAt(L, h, r, c);
      if (cells && sbFits(f, d.k, cells)) {
        best = cells;
        break;
      }
    }
    if (best) {
      f[d.k] = best;
      try {
        navigator.vibrate && navigator.vibrate(8);
      } catch (e) {
        report(e);
      }
      sbSfx('turn');
    } else {
      sbSay('No room to turn here');
      sbSfx('no');
      ui.g.sbFlipQ.nope = d.k;
    }
  } else sbSfx('tap1');
  render();
}
document.addEventListener('pointerup', sbEnd);
document.addEventListener('pointercancel', sbEnd);
document.addEventListener('lostpointercapture', e => {
  if (sbDrag && e.target === sbDrag.svg) sbEnd(e);
});
const sbCoord = i => 'ABCDEFGHIJ'[i % SB_N] + (Math.floor(i / SB_N) + 1);
G.battle = {
  title: 'Sea Battle',
  busy: () => !!SB_FX.run,
  blurb: 'Hide your fleet and hunt theirs.',
  modal() {
    const o = ui.opt.battle || (ui.opt.battle = { n: 10 });
    sbSet(o.n);
    return `<h2>New Sea Battle</h2><div class="field"><span class="lbl">Sea</span>${optChips(
      'battle',
      'n',
      [
        [10, '10×10'],
        [9, '9×9'],
        [8, '8×8'],
      ],
      o.n,
      true,
    )}</div><p class="sub">Hide your ${SB_SIZES.length} ships, then take turns firing at each other’s sea. A hit fires again. First to sink the whole fleet wins.</p><div class="sb-mfleet">${sbTrack(
      SB_SIZES.map(L => sbCells(0, 0, L, true)),
      SB_SIZES.map(() => false),
      false,
      'Your fleet',
    )}</div>${startRow('battle')}`;
  },
  async start(n) {
    const N = +(n || (ui.opt.battle && ui.opt.battle.n) || 10);
    await create(
      base('battle', {
        v2: true,
        n: N,
        status: 'setup',
        fleet: { p1: null, p2: null },
        shots: { p1: {}, p2: {} },
        turn: me,
        last: null,
      }),
    );
  },
  myMove(g) {
    if (g.status === 'setup') return !(g.fleet && g.fleet[me]);
    return g.status === 'active' && g.turn === me;
  },
  sub(g) {
    if (g.status === 'setup') return 'Placing fleets';
    const of = g.fleet[other(me)] || [],
      s = sbSunk(of, g.shots[me] || {}).filter(Boolean).length;
    return `You’ve sunk ${s} of ${of.length}`;
  },
  view(g) {
    const opp = other(me);
    sbSet(g.n || 10);
    if (ui.g.fleet && ui.g.fleetN !== SB_N) ui.g.fleet = null;
    if (!g.v2)
      return `${head('Sea Battle')}<div class="panel"><p class="sub" style="margin:0">This game was started before the update.</p><div class="row"><button class="btn" data-act="battle-again">Play again</button></div></div>`;
    const helpS = ui.g.help ? sbHelp() : ui.g.gear ? sbGear() : '';
    if (g.status === 'setup') {
      if (!sbSeenGet(g))
        sbSeenSet(g, []); /* a phone that saw the setup replays every shot of the first turn, not only the last one */
      if (g.fleet && g.fleet[me]) {
        const mf = g.fleet[me];
        return `${head('Sea Battle')}${sbSea(sbOcean({ ships: mf }), {
          box: 'Waiting for opponent...',
          track: sbTrack(
            mf,
            mf.map(() => false),
            false,
            'Your fleet is ready',
          ),
        })}${helpS}`;
      }
      const f = ui.g.fleet || ((ui.g.fleet = sbFleet()), (ui.g.fleetN = SB_N), ui.g.fleet);
      const hint = sbLS('gn-sb-hint') ? 'Arrange your ships' : 'Drag a ship to move · tap to turn';
      return `${head('Sea Battle')}${sbSea(sbOcean({ ships: f, place: true }), {
        title: sbHint(),
        track: sbTrack(
          f,
          f.map(() => false),
          false,
          'Your fleet',
        ),
        pills: `<button class="sb-shuf" data-act="battle-shuffle" aria-label="Shuffle">${SB_SHUF}</button><button class="sb-pill go" data-act="battle-ready">START</button>`,
      })}${helpS}`;
    }
    const myShots = g.shots[me] || {},
      theirShots = g.shots[opp] || {},
      oppF = g.fleet[opp] || [],
      myF = g.fleet[me] || [];
    /* replay any of their shots this phone hasn't shown yet (queued here, played by after) */
    const theirKeys = Object.keys(theirShots).map(Number);
    let seen = sbSeenGet(g);
    if (!seen) {
      seen = theirKeys.filter(i => !(g.last && g.last.by === opp && g.last.i === i));
      sbSeenSet(g, seen);
    }
    if (!ui.g.rp && !SB_FX.run) {
      const ss = new Set(seen),
        q = theirKeys.filter(i => !ss.has(i));
      if (q.length) {
        const li = g.last && g.last.by === opp ? g.last.i : -1;
        q.sort((a, b) => (a === li) - (b === li) || a - b);
        ui.g.rp = { q, start: true };
        ui.g.aim = null;
      }
    }
    const rp = ui.g.rp,
      fx = SB_FX.run && SB_FX.run.gid === g.id ? SB_FX.run : null;
    const oSunk = sbSunk(oppF, myShots),
      can = g.status === 'active' && g.turn === me && !rp && !fx;
    const tab =
      rp || (fx && fx.o.by === opp) ? 'mine' : fx ? 'them' : ui.g.tab || (can || g.status === 'done' ? 'them' : 'mine');
    let ocean;
    const hideQ = rp ? new Set(rp.q) : fx ? new Set(fx.q.slice(fx.k).map(s => s.i)) : null;
    const seenT = { ...theirShots },
      seenM = { ...myShots };
    if (hideQ) {
      const by = rp || (fx && fx.o.by === opp) ? seenT : seenM;
      hideQ.forEach(i => delete by[i]);
    }
    const mLeft = sbSunk(myF, seenT).filter(v => !v).length,
      oLeft = sbSunk(oppF, seenM).filter(v => !v).length;
    const left = s => s.filter(v => !v).length;
    let track = '';
    if (tab === 'them') {
      const vis = { ...myShots };
      if (hideQ) hideQ.forEach(i => delete vis[i]);
      const sk = sbSunk(oppF, vis),
        over = g.status === 'done';
      const shown = oppF.filter((_, k) => sk[k] || over);
      const ssk = shown.map(s => s.every(c => vis[c] === 1));
      ocean = sbOcean({
        ships: shown,
        sunk: ssk,
        fade: over ? ssk.map(v => !v) : null,
        autoDots: true,
        shots: vis,
        aim: can ? (ui.g.aim ?? -1) : -1,
        act: can ? 'battle-aim' : null,
      });
      track = sbTrack(oppF, sk, true, `${nm(opp)}’s fleet · ${left(sk)} afloat`);
    } else {
      const vis = { ...theirShots };
      if (hideQ) hideQ.forEach(i => delete vis[i]);
      const sk = sbSunk(myF, vis);
      ocean = sbOcean({ ships: myF, sunk: sk, shots: vis });
      track = sbTrack(myF, sk, false, `Your fleet · ${left(sk)} afloat`);
    }
    const done = g.status === 'done' && !rp && !fx;
    const sent = ui.g.sbSent && Date.now() - ui.g.sbSent < 900 && !can;
    const cap = done
      ? g.winner === me
        ? 'You won!'
        : 'You lost'
      : rp || fx
        ? tab === 'mine'
          ? `${esc(nameOf(opp).toUpperCase())} FIRES AT YOU`
          : 'Firing…'
        : can
          ? tab === 'them'
            ? ui.g.aim != null
              ? 'Your turn: tap Fire'
              : 'Your turn: pick a square'
            : 'Your turn: go to ' + esc(nameOf(opp)) + '’s sea'
          : sent
            ? 'Sent'
            : `${esc(nameOf(opp))}’s turn`;
    const capCls = done ? (g.winner === me ? 'won' : 'lost') : can ? 'go' : sent ? 'sent' : '';
    const tabs = `<div class="seg sb-seg"><button class="${tab === 'them' ? 'on' : ''}" data-act="battle-tab" data-t="them">${nm(opp)}’s sea · ${oLeft} left</button><button class="${tab === 'mine' ? 'on' : ''}" data-act="battle-tab" data-t="mine">Your fleet · ${mLeft} left</button></div>`;
    const bar = '';
    const pills = done
      ? sbEndPill(g)
      : rp || fx
        ? rp || fx.o.by === opp
          ? `<button class="sb-pill ghost" data-act="battle-skip">Skip</button>`
          : ''
        : can && tab === 'them'
          ? ui.g.aim != null
            ? `<button class="sb-pill fire" data-act="battle-fire">${sbPref('coords') ? `Fire at ${sbCoord(ui.g.aim)}!` : 'Fire!'}</button>`
            : `<button class="sb-pill pick" data-act="battle-fire" aria-disabled="true">Choose your target.</button>`
          : can
            ? `<button class="sb-pill pick" data-act="battle-tab" data-t="them">Choose your target.</button>`
            : '';
    const where = tab === 'them' ? (can ? `Target: ${nm(opp)}’s sea` : `${nm(opp)}’s sea`) : 'Your fleet';
    let msg = '';
    const owner = tab === 'them' ? opp : me,
      sw = rp || fx ? null : tab === 'them' ? 'mine' : 'them',
      swl = tab === 'them' ? `Show your fleet (${mLeft} left)` : `Show ${nm(opp)}’s sea (${oLeft} left)`;
    const box = done
      ? sbEndBox(g)
      : sent
        ? 'DONE ✓'
        : !can && !rp && !fx && g.status === 'active'
          ? 'Waiting for opponent...'
          : '';
    const capS = done ? '' : rp || fx ? cap : '';
    return `${head('Sea Battle')}${sbSea(ocean, { owner, fog: tab === 'them', on: !done && g.turn === owner, switchTo: sw, switchLabel: swl, cap: capS, capCls, box, boxCls: done ? (g.winner === me ? 'won' : 'lost') : sent ? 'sent' : '', duo: true, msg, track, pills })}${bar}${helpS}`;
  },
  after(g) {
    const v = document.getElementById('view'),
      sea = document.getElementById('sea-main');
    if (!sea) return;
    sbSet(g.n || 10);
    if (!SB9.asked) {
      const go = () => {
        try {
          sbSndLoad();
        } catch (e) {
          report(e);
        }
      };
      if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 900 });
      else setTimeout(go, 300);
    }
    if (!window.__sbWarmed && g.status === 'active') {
      const gw = () => {
        try {
          sbWarm();
        } catch (e) {
          report(e);
        }
      };
      setTimeout(() => {
        if (window.requestIdleCallback) requestIdleCallback(gw, { timeout: 1200 });
        else gw();
      }, 400);
    }
    /* fit by measurement: never 100vh; re-measured on every render (viewport changes re-render through relayout) */
    if (scrollY) scrollTo(0, 0);
    const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
      top = v.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    let h = Math.max(300, Math.floor(vh - top - pb - 8));
    v.style.height = h + 'px';
    let low = 0;
    for (const el of v.children) {
      if (getComputedStyle(el).position === 'fixed') continue;
      low = Math.max(low, el.getBoundingClientRect().bottom);
    }
    const spill = Math.ceil(low - (vh - pb - 4));
    if (spill > 0) {
      h = Math.max(260, h - spill);
      v.style.height = h + 'px';
    }
    const w = sea.querySelector('.sb-gridwrap'),
      sv = w && w.querySelector('svg.sb-svg');
    if (w && sv) {
      const vb = sv.viewBox.baseVal,
        k = vb.height / vb.width,
        r = w.getBoundingClientRect(),
        zw = Math.max(120, Math.min(r.width, r.height / k));
      sv.style.width = zw + 'px';
      sv.style.height = zw * k + 'px';
    }
    if (g.status !== 'active' && g.status !== 'done') return;
    const rp = ui.g.rp;
    if (rp && rp.start && !SB_FX.run && window.sbRpWait && sbRpWait(g, rp)) return;
    if (rp && rp.start && !SB_FX.run) {
      rp.start = false;
      const opp = other(me),
        ts = g.shots[opp] || {},
        myF = g.fleet[me] || [];
      const seenNow = { ...ts };
      rp.q.forEach(i => delete seenNow[i]);
      const sunkBefore = sbSunk(myF, seenNow);
      const q = rp.q.map(i => {
        seenNow[i] = ts[i];
        const sk = sbSunk(myF, seenNow);
        const j = sk.findIndex((x, k) => x && !sunkBefore[k]);
        if (j >= 0) sunkBefore[j] = true;
        return { i, hit: ts[i] === 1, ship: ts[i] === 1 && j >= 0 ? myF[j] : null };
      });
      const gid = g.id;
      sbFxStart(g, q, {
        by: opp,
        sunkText: L => `${nameOf(opp)} sank your ${L}-deck`,
        capText: (k, n) => `${nameOf(opp).toUpperCase()} FIRES AT YOU${n > 1 ? ` · ${k + 1}/${n}` : ''}`,
        onLand: s => {
          const gg = cur();
          if (!gg || gg.id !== gid) return;
          const sv = sbSeenGet(gg) || [];
          if (!sv.includes(s.i)) {
            sv.push(s.i);
            sbSeenSet(gg, sv);
          }
        },
        onDone: () => {
          const h = q.filter(s => s.hit).length,
            m = q.length - h;
          ui.g.rpSum =
            q.length > 1
              ? `${nameOf(opp)} fired ${q.length} shots: ${h} hit${h === 1 ? '' : 's'}, ${m} miss${m === 1 ? '' : 'es'}`
              : '';
          ui.g.rp = null;
          ui.g.tab = undefined;
        },
      });
    }
  },
  async act(a, t, g) {
    if (a === 'battle-start') return this.start();
    if (a === 'battle-again') return this.start(g && g.n);
    if (g) sbSet(g.n || 10);
    if (!g) return;
    if (a === 'battle-shuffle') {
      ui.g.fleet = sbFleet();
      ui.g.fleetN = SB_N;
      render();
      return;
    }
    if (a === 'battle-skip') {
      sbFxStop(true);
      return;
    }
    if (a === 'battle-help') {
      ui.g.help = 1;
      render();
      return;
    }
    if (a === 'battle-helpx') {
      ui.g.help = 0;
      render();
      return;
    }
    if (a === 'battle-gear') {
      ui.g.gear = 1;
      ui.g.help = 0;
      render();
      return;
    }
    if (a === 'battle-gearx') {
      ui.g.gear = 0;
      render();
      return;
    }
    if (a === 'battle-pref') {
      const k = t.dataset.k;
      sbLS('gn-sb-' + k, sbPref(k) ? '0' : '1');
      render();
      return;
    }
    if (a === 'battle-tab') {
      if (SB_FX.run) return;
      ui.g.tab = t.dataset.t;
      render();
      return;
    }
    if (a === 'battle-ready') {
      const f = ui.g.fleet && ui.g.fleetN === SB_N ? ui.g.fleet : sbFleet();
      sbLS('gn-sb-hint', '1');
      const patch = { fleet: { [me]: f } };
      if (g.fleet && g.fleet[other(me)]) patch.status = 'active';
      await upd(g, patch);
      return;
    }
    if (SB_FX.run) return;
    if (a === 'battle-aim') {
      ui.g.aim = +t.dataset.i;
      ui.g.rpSum = '';
      try {
        navigator.vibrate && navigator.vibrate(8);
      } catch (e) {
        report(e);
      }
      if (!sbAimFast(ui.g.aim)) render();
      return;
    }
    if (a === 'battle-fire' && ui.g.aim == null) return;
    if (a === 'battle-fire' && g.turn === me && g.status === 'active' && ui.g.aim != null) {
      const i = ui.g.aim,
        opp = other(me),
        oppF = g.fleet[opp];
      ui.g.aim = null;
      if ((g.shots[me] || {})[i] != null) return;
      const hit = oppF.some(s => s.includes(i)),
        shots = { ...(g.shots[me] || {}), [i]: hit ? 1 : 0 },
        sunk = sbSunk(oppF, shots),
        wasSunk = sbSunk(oppF, g.shots[me] || {});
      const k = sunk.findIndex((v, j) => v && !wasSunk[j]),
        coord = sbCoord(i);
      const msg = hit
        ? k >= 0
          ? `${nameOf(me)} sank a ${oppF[k].length}-deck ship at ${coord}!`
          : `${nameOf(me)}: ${coord} hit! Fire again`
        : `${nameOf(me)}: ${coord} miss`;
      const patch = { shots: { [me]: { [i]: hit ? 1 : 0 } }, turn: hit ? me : opp, last: { by: me, i, msg } };
      if (sunk.every(Boolean)) {
        patch.status = 'done';
        patch.winner = me;
      }
      /* the jet flies now; the store updates underneath (render is deferred until the bomb lands) */
      const xh = document.querySelector('#sea-main .xhair');
      if (xh) xh.classList.add('lock');
      const fb = document.querySelector('#view .sb-pill.fire');
      if (fb) {
        fb.setAttribute('aria-disabled', 'true');
        fb.classList.remove('in');
        fb.classList.add('busy', 'fired');
      }
      sbFxStart(g, [{ i, hit, ship: k >= 0 ? oppF[k] : null }], {
        by: me,
        autoDots: true,
        sunkText: L => `You sank a ${L}-deck ship`,
        capText: () => `FIRING AT ${coord}`,
        onDone: () => {
          if (!hit) ui.g.sbSent = Date.now();
          ui.g.tab = hit ? 'them' : undefined;
          if (!hit)
            setTimeout(() => {
              if (cur() && cur().id === g.id && !drag) render();
            }, 950);
        },
      });
      await upd(g, patch);
    }
  },
};
/* Sea Battle: buffered aim during your own shot, answers for blocked taps */
(() => {
  const T = G.battle;
  if (!T) return;
  const shake = (el, amp, px) => {
    if (!el || !el.animate || GN_RM) return;
    const u = px ? 'px' : '';
    try {
      el.animate(
        [
          { transform: 'translate(0,0)' },
          { transform: `translate(${-amp}${u},0)` },
          { transform: `translate(${amp * 0.6}${u},0)` },
          { transform: `translate(${-amp * 0.3}${u},0)` },
          { transform: 'translate(0,0)' },
        ],
        { duration: 360, easing: 'ease-out' },
      );
    } catch (e) {
      report(e);
    }
  };
  const tok = () => {
    try {
      gnFx('tok');
    } catch (e) {
      report(e);
    }
    try {
      navigator.vibrate && navigator.vibrate(8);
    } catch (e) {
      report(e);
    }
  };
  window.__sbTok = tok;
  const a0 = T.act;
  let fromUp = false,
    upT = 0;
  T.act = async function (a, t, g) {
    if (a === 'battle-aim' && !fromUp && performance.now() - upT < 700) return;
    try {
      if (g && g.type === 'battle' && T.busy() && a === 'battle-aim' && g.turn === me && g.status === 'active') {
        ui.g.aimQ = +t.dataset.i;
        try {
          gnFx('tick');
        } catch (e) {
          report(e);
        }
        return;
      }
    } catch (e) {
      report(e);
    }
    try {
      if (g && g.type === 'battle' && T.busy() && a === 'battle-aim') {
        tok();
        return;
      }
    } catch (e) {
      report(e);
    }
    if (a === 'battle-fire' && ui.g.aim == null && !T.busy()) {
      tok();
      shake(t && t.closest ? t.closest('.sb-pill') : null, 6, true);
      return;
    }
    return a0.apply(this, arguments);
  };
  const af = T.after;
  T.after = function (g) {
    const r = af.apply(this, arguments);
    try {
      if (g.status === 'setup' && g.fleet && g.fleet.p1 && g.fleet.p2 && ui.g.sbGo !== g.id) {
        ui.g.sbGo = g.id;
        store.update(g.id, { status: 'active' });
      }
    } catch (e) {
      report(e);
    }
    try {
      const q = ui.g.aimQ;
      if (q != null && !T.busy() && !ui.g.rp && g.status === 'active' && g.turn === me) {
        ui.g.aimQ = null;
        const sh = (g.shots && g.shots[me]) || {};
        if (sh[q] == null && document.querySelector('#sea-main [data-act=battle-aim][data-i="' + q + '"]')) {
          ui.g.aim = q;
          if (!sbAimFast(q)) render();
        }
      } else if (q != null && (g.status !== 'active' || g.turn !== me)) ui.g.aimQ = null;
    } catch (e) {
      report(e);
    }
    return r;
  };
  /* d: the result card waits for the last bomb (yours, or theirs in the replay) to land and the sinking to play out */
  let lastBusy = 0;
  setTimeout(() => {
    const prev = window.__resHold;
    window.__resHold = g => {
      if (g && g.type === 'battle') {
        try {
          if (route.screen === 'game' && route.id === g.id) {
            if (T.busy() || ui.g.rp) {
              lastBusy = performance.now();
              return true;
            }
            return performance.now() - lastBusy < sbTail(g);
          }
        } catch (e) {
          report(e);
        }
        return false;
      }
      return prev ? prev(g) : false;
    };
  }, 0);
  let down = null;
  const aimAt = el => {
    try {
      const g = cur();
      if (g && g.type === 'battle') {
        fromUp = true;
        upT = performance.now();
        T.act('battle-aim', el, g);
      }
    } catch (_) {
    } finally {
      fromUp = false;
    }
  };
  document.addEventListener(
    'pointerdown',
    e => {
      const sv = sbDownSv(e);
      down = sv
        ? {
            x: e.clientX,
            y: e.clientY,
            sv,
            id: e.pointerId,
            aim: sbAimUnder(sv, e.clientX, e.clientY),
            m: null,
            cur: -1,
          }
        : null;
      if (down && down.aim) {
        const d = down;
        d.cur = +d.aim.dataset.i;
        try {
          const m = sv.getScreenCTM();
          d.m = m && m.inverse();
        } catch (e) {
          report(e);
        }
        aimAt(d.aim);
      }
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'pointermove',
    e => {
      const d = down;
      if (!d || !d.aim || !d.m || e.pointerId !== d.id) return;
      try {
        const p = sbFinalPt(d.sv, e.clientX, e.clientY);
        const c = Math.floor(p.x / 10),
          r = Math.floor(p.y / 10);
        if (c < 0 || r < 0 || c >= SB_N || r >= SB_N) return;
        const i = r * SB_N + c;
        if (i === d.cur) return;
        const el = d.sv.querySelector('[data-act=battle-aim][data-i="' + i + '"]');
        if (!el) return;
        d.cur = i;
        aimAt(el);
      } catch (e) {
        report(e);
      }
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'pointerup',
    e => {
      const d = down;
      down = null;
      if (d && d.aim) {
        upT = performance.now();
        return;
      }
      if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
      try {
        const g = cur();
        if (!g || g.type !== 'battle' || g.status !== 'active' || g.turn !== me || T.busy() || ui.g.rp) return;
        const m = d.sv.getScreenCTM();
        if (!m) return;
        const pt = d.sv.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const p = pt.matrixTransform(m.inverse());
        const c = Math.floor(p.x / 10),
          r = Math.floor(p.y / 10);
        if (c < 0 || r < 0 || c >= SB_N || r >= SB_N) return;
        const i = r * SB_N + c;
        if (d.sv.querySelector('[data-act=battle-aim][data-i="' + i + '"]')) return;
        tok();
        shake(d.sv.querySelector('.sb-marks [data-m="' + i + '"]'), 1.2, false);
      } catch (e) {
        report(e);
      }
    },
    { capture: true, passive: true },
  );
})();
/* Sea Battle CG1 */
function sbSfx(k) {
  try {
    const m = {
      turn: ['tick', { pitch: 1.1 }],
      drop: ['clack', { vol: 0.7 }],
      no: ['tok', {}],
      tap1: ['tick', { pitch: 0.9, vol: 0.7 }],
      shuffle: ['whoosh', { vol: 0.8 }],
      sea: ['swish', { vol: 0.75 }],
      gear: ['thwip', { vol: 0.7 }],
      tog: ['tick', {}],
      done: ['tick', { pitch: 0.8 }],
      skip: ['swish', { vol: 0.6, pitch: 1.2 }],
    }[k];
    if (m) gnFx(m[0], m[1]);
  } catch (e) {
    report(e);
  }
}
function sbNudge(el, px) {
  if (!el || !el.animate || GN_RM) return;
  const a = px || 3;
  try {
    el.animate(
      [
        { transform: 'translate(0,0)' },
        { transform: `translate(${-a}px,0)` },
        { transform: `translate(${a * 0.6}px,0)` },
        { transform: `translate(${-a * 0.3}px,0)` },
        { transform: 'translate(0,0)' },
      ],
      { duration: 300, easing: 'ease-out' },
    );
  } catch (e) {
    report(e);
  }
}
let sbHint; // see games/sea-battle/game.js
function sbSay(msg) {
  ui.g.sbSay = { msg, until: performance.now() + 1300 };
}
function sbSayApply() {
  const s = ui.g.sbSay,
    t = document.querySelector('#sea-main .sb-title');
  if (!s || !t) return;
  if (s.until <= performance.now()) {
    ui.g.sbSay = null;
    return;
  }
  t.textContent = s.msg;
  t.classList.add('warn');
  sbNudge(t, 4);
  clearTimeout(window.__sbSayT);
  window.__sbSayT = setTimeout(
    () => {
      ui.g.sbSay = null;
      const t2 = document.querySelector('#sea-main .sb-title');
      if (t2 && t2.classList.contains('warn')) {
        t2.classList.remove('warn');
        t2.textContent = sbHint();
      }
    },
    Math.max(50, s.until - performance.now()),
  );
}
function sbTail(g) {
  return g && g.status === 'done' ? 120 : 350;
}
/* the result card is up, or still coming: then the grid shows no result of its own */
function sbCardPending(g) {
  try {
    if (document.querySelector('body>.chres')) return true;
    if ((g.updatedAt || 0) < 1793386000000) return false;
    if (!(g.winner === 'p1' || g.winner === 'p2')) return false;
    if (ui.g.sbEndShow) return false;
    if (ui.g.sbEnd0 === g.id) return false;
    if (ui.g.sbEnd1 !== g.id) {
      ui.g.sbEnd1 = g.id;
      if (
        (localStorage.getItem('gn-chres-' + g.id) || localStorage.getItem('gn-chres-' + me + g.id)) &&
        !SB_FX.run &&
        !ui.g.rp
      ) {
        ui.g.sbEnd0 = g.id;
        return false;
      }
    }
    return true;
  } catch (_) {
    return false;
  }
}
function sbEndBox(g) {
  if (sbCardPending(g)) return '';
  return g.winner === me ? 'You won!' : esc(nameOf(g.winner)) + ' won!';
}
function sbEndPill(g) {
  if (sbCardPending(g)) return '';
  return `<button class="sb-pill go sb-again" data-act="battle-again">Play again</button>`;
}
/* lay the screen out to its height: the face and the pill row grow with spare height, the grid stays centred */
function sbFit2(sea, w, sv) {
  if (!sea || !w || !sv) return;
  const small = matchMedia('(max-height:600px)').matches,
    f0 = small ? 46 : 64,
    p0 = small ? 50 : 68,
    l0 = small ? 44 : 52;
  const vb = sv.viewBox.baseVal;
  if (!vb || !vb.width) return;
  const k = vb.height / vb.width,
    cs = sea.style,
    fc = parseFloat(cs.getPropertyValue('--sbf')) || f0,
    pc = parseFloat(cs.getPropertyValue('--sbph')) || p0;
  /* worked out once per viewport and sea size (both seas get the same rows, so a sea switch changes no layout) */
  const key = innerWidth + 'x' + innerHeight + 'x' + SB_N + (small ? 's' : '');
  let M = window.__sbFitM;
  if (!M || M.key !== key) {
    const r = w.getBoundingClientRect(),
      base = r.height + (fc - f0) + (pc - p0),
      spare = base - r.width * k;
    M = window.__sbFitM = {
      key,
      ef: spare > 0 ? Math.min(small ? 8 : 32, Math.round(spare * 0.24)) : 0,
      ep: spare > 0 ? Math.min(small ? 6 : 24, Math.round(spare * 0.15)) : 0,
    };
  }
  const ef = M.ef,
    ep = M.ep;
  if (ef !== fc - f0 || ep !== pc - p0 || !cs.getPropertyValue('--sbf')) {
    cs.setProperty('--sbf', f0 + ef + 'px');
    cs.setProperty('--sbph', p0 + ep + 'px');
    cs.setProperty('--sbpl', l0 + Math.round(ep * 0.5) + 'px');
    const r2 = w.getBoundingClientRect(),
      zw = Math.max(120, Math.min(r2.width, r2.height / k));
    sv.style.width = zw + 'px';
    sv.style.height = zw * k + 'px';
  }
  try {
    const tp = sea.querySelector('.sb-top');
    if (tp) {
      const v = Math.round(tp.getBoundingClientRect().bottom + 4) + 'px';
      if (window.__sbTst !== v) {
        window.__sbTst = v;
        document.documentElement.style.setProperty('--sbtoast', v);
      }
    }
  } catch (e) {
    report(e);
  }
}
/* the fleet strip follows a sinking at once */
function sbTrackNow(r) {
  const tr = document.querySelector('#sea-main .sb-track');
  if (!tr) return;
  const g = cur();
  if (!g || !g.fleet) return;
  const by = r.o.by,
    opp = other(me),
    en = by === me;
  const F = en ? g.fleet[opp] || [] : g.fleet[me] || [],
    sh = { ...((g.shots && g.shots[by]) || {}) };
  r.q.slice(r.k + 1).forEach(x => {
    delete sh[x.i];
  });
  const sk = sbSunk(F, sh),
    left = sk.filter(v => !v).length;
  const t = document.createElement('div');
  t.innerHTML = sbTrack(F, sk, en, en ? `${nm(opp)}’s fleet · ${left} afloat` : `Your fleet · ${left} afloat`);
  const n = t.firstElementChild;
  if (n) tr.replaceWith(n);
}
function sbMarkWin(g, q, o) {
  if (!q || !q.length || !g || !g.fleet) return;
  const last = q[q.length - 1];
  if (!last.ship) return;
  if (o.by === me) {
    const F = g.fleet[other(me)] || [],
      sh = { ...((g.shots && g.shots[me]) || {}) };
    q.forEach(x => {
      sh[x.i] = x.hit ? 1 : 0;
    });
    if (F.length && sbSunk(F, sh).every(Boolean)) last.win = true;
  } else {
    const F = g.fleet[me] || [],
      sh = { ...((g.shots && g.shots[o.by]) || {}) };
    if (g.status === 'done' && F.length && sbSunk(F, sh).every(Boolean)) last.win = true;
  }
}
/* placement: ships glide / turn into their new spots */
function sbFlipRun(Q) {
  const f = ui.g.fleet;
  if (!Q || !Q.old || !f) return;
  const bb = c => {
    const h = sbHoriz(c),
      r = Math.floor(c[0] / SB_N),
      cc = c[0] % SB_N;
    return { h, cx: cc * 10 + (h ? c.length * 5 : 5), cy: r * 10 + (h ? 5 : c.length * 5) };
  };
  f.forEach((s, k) => {
    const o = Q.old[k],
      el = document.getElementById('sbship-' + k);
    if (!o || !el) return;
    if (Q.nope === k) {
      sbNudge(el, 1.6);
      return;
    }
    if (GN_RM) return;
    const A = bb(o),
      B = bb(s);
    let dx = A.cx - B.cx,
      dy = A.cy - B.cy;
    const dr = Q.drop && Q.drop.k === k;
    if (dr) {
      dx += Q.drop.dx;
      dy += Q.drop.dy;
    }
    const rot = A.h !== B.h ? (A.h ? 90 : -90) : 0;
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && !rot) return;
    try {
      el.style.transformOrigin = `${B.cx}px ${B.cy}px`;
      el.animate(
        [
          { transform: `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) rotate(${rot}deg)` },
          { transform: 'translate(0px,0px) rotate(0deg)' },
        ],
        {
          duration: dr ? 170 : rot ? 210 : 260,
          easing: dr ? 'cubic-bezier(.2,.9,.3,1.2)' : 'cubic-bezier(.25,.85,.3,1.08)',
        },
      );
    } catch (e) {
      report(e);
    }
  });
}
(() => {
  const T = G.battle;
  if (!T) return;
  T.morph = true;
  T.resume = true;
  T.ownSent = true;
  T.fastRes = true;
  T.resBeat = 60;
  T.holdDing = g => {
    try {
      return route.screen === 'game' && route.id === g.id && (!!ui.g.rp || !!(SB_FX.run && SB_FX.run.gid === g.id));
    } catch (_) {
      return false;
    }
  };
  T.resQuiet = g => {
    try {
      return g.winner === me && ui.g.sbWinFx === g.id;
    } catch (_) {
      return false;
    }
  };
  /* shot start: mark the winning shot; a replay that hands me the turn dings when it ends (not when the move arrives) */
  const fs0 = sbFxStart;
  sbFxStart = function (g, q, o) {
    o = o || {};
    try {
      sbMarkWin(g, q, o);
    } catch (e) {
      report(e);
    }
    if (o.by && o.by !== me) {
      const od = o.onDone;
      o.onDone = function () {
        const r = od ? od.apply(this, arguments) : undefined;
        try {
          const gg = cur();
          if (gg && gg.id === g.id && gg.status === 'active' && gg.turn === me)
            setTimeout(() => {
              try {
                gnSfx('ding');
              } catch (e) {
                report(e);
              }
            }, 60);
        } catch (e) {
          report(e);
        }
        return r;
      };
    }
    return fs0.call(this, g, q, o);
  };
  /* impact: fleet strip now; the winning bomb gets the reward in its own frame */
  const fl0 = sbFxLand;
  sbFxLand = function (r, s, L) {
    const it = (r && r.q && r.q[r.k]) || {},
      win = !!it.win;
    if (win && !GN_RM) r.last = performance.now() + 110;
    if (win)
      try {
        const b = s.P && s.P.bx;
        if (b && b.g)
          b.g.setAttribute('transform', (b.g.getAttribute('transform') || '').replace(/scale\([^)]*\)/, 'scale(1.45)'));
      } catch (e) {
        report(e);
      }
    const x = fl0.apply(this, arguments);
    if (s && s.ship)
      try {
        sbTrackNow(r);
      } catch (e) {
        report(e);
      }
    if (win) {
      try {
        const g = cur();
        ui.g.sbWinFx = g && g.id;
      } catch (e) {
        report(e);
      }
      if (r.o.by === me) {
        try {
          const fx = L && L.fx;
          if (fx && !GN_RM) {
            const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            c.setAttribute('cx', s.tx);
            c.setAttribute('cy', s.ty);
            c.setAttribute('r', '26');
            c.setAttribute('fill', 'url(#sbFlash)');
            c.setAttribute('opacity', '0');
            c.style.transformBox = 'fill-box';
            c.style.transformOrigin = 'center';
            fx.appendChild(c);
            try {
              c.animate(
                [
                  { opacity: 0, transform: 'scale(.35)' },
                  { opacity: 0.95, transform: 'scale(.85)', offset: 0.3 },
                  { opacity: 0, transform: 'scale(1.2)' },
                ],
                { duration: 380, easing: 'ease-out' },
              );
            } catch (e) {
              report(e);
            }
            setTimeout(() => c.remove(), 400);
          }
        } catch (e) {
          report(e);
        }
        setTimeout(() => {
          try {
            gnSfx('win');
          } catch (e) {
            report(e);
          }
          try {
            gnConfetti();
            const cs = document.querySelectorAll('body>canvas.gnconf');
            const c = cs[cs.length - 1];
            if (c) c.style.zIndex = '9980';
          } catch (e) {
            report(e);
          }
        }, 150);
      }
    }
    return x;
  };
  /* the view: remember what was on screen so a change of sea can slide */
  const v0 = T.view;
  T.view = function (g) {
    const sea = document.getElementById('sea-main'),
      wasFog = sea ? sea.classList.contains('fog') : null,
      same = sea && ui.g.sbVid === g.id && ui.g.sbVst !== 'setup';
    const h = v0.apply(this, arguments);
    try {
      if (same && g.status !== 'setup' && !GN_RM) {
        const willFog = h.indexOf('class="sb-sea gp16 fog"') >= 0;
        if (willFog !== wasFog) ui.g.sbSlide = { dir: willFog ? 1 : -1, fog: wasFog };
      }
    } catch (e) {
      report(e);
    }
    ui.g.sbVid = g.id;
    ui.g.sbVst = g.status;
    return h;
  };
  const af = T.after;
  T.after = function (g) {
    const r = af.apply(this, arguments);
    const sea = document.getElementById('sea-main');
    if (!sea) return r;
    try {
      const w = sea.querySelector('.sb-gridwrap'),
        sv = w && w.querySelector('svg.sb-svg');
      sbFit2(sea, w, sv);
      /* slide between the seas */
      const sl = ui.g.sbSlide;
      ui.g.sbSlide = null;
      if (sl && w && sv && sv.animate) {
        /* the new sea swims in from the side of the button (no copy of the old sea: that cost a 70 ms frame at 4x CPU) */
        const D = 250,
          E = 'cubic-bezier(.22,.8,.3,1)',
          W = Math.max(200, w.clientWidth);
        const sbDX = performance.now() - (ui.g.sbUserTab || 0) < 600 ? -sl.dir * W * 0.3 : 0;
        sv.animate(
          [
            { transform: `translateX(${sbDX.toFixed(0)}px)`, opacity: 0.55 },
            { transform: 'translateX(0)', opacity: 1 },
          ],
          { duration: D, easing: E },
        );
        const fog = sea.querySelector('.sb-fog');
        if (fog) fog.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: D, easing: 'ease-out' });
        else if (sl.fog) {
          const f2 = document.createElement('div');
          f2.className = 'sb-fog';
          f2.setAttribute('aria-hidden', 'true');
          sea.insertBefore(f2, sea.firstChild);
          const a2 = f2.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D, easing: 'ease-in', fill: 'forwards' });
          a2.onfinish = () => f2.remove();
          setTimeout(() => {
            if (f2.isConnected) f2.remove();
          }, D + 250);
        }
        const fc = sea.querySelector('.sb-big');
        if (fc)
          fc.animate(
            [
              { transform: 'scale(.8)', opacity: 0.25 },
              { transform: 'scale(1)', opacity: 1 },
            ],
            { duration: 230, easing: 'cubic-bezier(.2,.9,.3,1.25)' },
          );
        const hd = sea.querySelector('.sb-top .sb-handle');
        if (hd)
          hd.animate(
            [
              { opacity: 0, transform: `translateX(${-sl.dir * 14}px)` },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 240, easing: 'ease-out' },
          );
      }
      /* pills ease in when what they say changes */
      const pr = sea.querySelector('.sb-pills');
      if (pr) {
        const key = [...pr.children].map(b => (b.dataset.act || b.className) + ':' + b.textContent).join('|');
        if (ui.g.sbPK != null && key !== ui.g.sbPK && key && !GN_RM && !pr.querySelector('.sb-pill.fire.in'))
          [...pr.children].forEach(b => {
            if (b.classList.contains('fire')) return;
            try {
              b.animate(
                [
                  { opacity: 0, transform: 'translateY(8px) scale(.94)' },
                  { opacity: 1, transform: 'none' },
                ],
                { duration: 200, easing: 'cubic-bezier(.2,.8,.3,1)' },
              );
            } catch (e) {
              report(e);
            }
          });
        ui.g.sbPK = key;
      }
      /* placement */
      if (g.status === 'setup') {
        const Q = ui.g.sbFlipQ;
        ui.g.sbFlipQ = null;
        if (Q) sbFlipRun(Q);
        sbSayApply();
      }
      /* the game goes live */
      const st = ui.g.sbSt;
      ui.g.sbSt = g.id + ':' + g.status;
      if (st === g.id + ':setup' && g.status === 'active') {
        if (g.turn === me) {
          try {
            gnSfx('ding');
          } catch (e) {
            report(e);
          }
          const p = sea.querySelector('.sb-pill.pick');
          if (p && p.animate && !GN_RM)
            p.animate(
              [
                { transform: 'scale(.6)', opacity: 0 },
                { transform: 'scale(1.08)', opacity: 1, offset: 0.6 },
                { transform: 'scale(1)', opacity: 1 },
              ],
              { duration: 420, easing: 'ease-out' },
            );
        } else {
          try {
            gnFx('pop', { vol: 0.7 });
          } catch (e) {
            report(e);
          }
        }
      }
      /* the end: the card first, then the box + Rematch */
      if (g.status === 'done' && !ui.g.sbEndW && sbCardPending(g)) {
        const id = g.id,
          t0 = performance.now();
        let seen = 0;
        ui.g.sbEndW = setInterval(() => {
          try {
            const c = cur();
            if (!c || c.id !== id || route.screen !== 'game') {
              clearInterval(ui.g.sbEndW);
              ui.g.sbEndW = 0;
              return;
            }
            const up = !!document.querySelector('body>.chres');
            if (up) seen = 1;
            if (T.busy() || ui.g.rp) return;
            if ((!up && seen) || ui.g.sbEnd0 === c.id || (!seen && performance.now() - t0 > 9000)) {
              clearInterval(ui.g.sbEndW);
              ui.g.sbEndW = 0;
              ui.g.sbEndShow = 1;
              if (!drag) render();
            }
          } catch (e) {
            report(e);
          }
        }, 200);
      }
      /* reload or re-entry: the aimed square comes back */
      if (!ui.g.sbAimR && g.status === 'active') {
        ui.g.sbAimR = 1;
        try {
          const v = JSON.parse(sessionStorage.getItem('gn-sb-aim') || 'null');
          if (
            v &&
            v.id === g.id &&
            ui.g.aim == null &&
            g.turn === me &&
            !T.busy() &&
            !ui.g.rp &&
            !((g.shots[me] || {})[v.i] != null)
          ) {
            const el = sea.querySelector('[data-act=battle-aim][data-i="' + v.i + '"]');
            if (el) {
              ui.g.aim = v.i;
              if (!sbAimFast(v.i)) setTimeout(render, 0);
            }
          }
        } catch (e) {
          report(e);
        }
      }
    } catch (e) {
      console.error(e);
    }
    return r;
  };
  const a0 = T.act;
  T.act = async function (a, t, g) {
    const busy = T.busy();
    if (a === 'battle-shuffle') {
      ui.g.sbFlipQ = { old: ui.g.fleet && ui.g.fleet.map(s => s.slice()) };
      sbSfx('shuffle');
    } else if (a === 'battle-skip') sbSfx('skip');
    else if (a === 'battle-gear') sbSfx('gear');
    else if (a === 'battle-pref') sbSfx('tog');
    else if (a === 'battle-tab') {
      if (busy) {
        try {
          window.__sbTok && __sbTok();
        } catch (e) {
          report(e);
        }
        return;
      }
      if (t && t.dataset.t && !document.querySelector('#sea-main' + (t.dataset.t === 'them' ? '.fog' : ':not(.fog)')))
        sbSfx('sea');
    } else if (a === 'battle-ready') ui.g.sbReadyT = performance.now();
    else if (a === 'battle-fire' && busy) {
      try {
        window.__sbTok && __sbTok();
      } catch (e) {
        report(e);
      }
      sbNudge(t && t.closest ? t.closest('.sb-pill') : null, 5);
      return;
    }
    if ((a === 'battle-helpx' || a === 'battle-gearx') && !GN_RM) {
      const sh = document.querySelector('#view .sb-helpsh'),
        dm = document.querySelector('#view .sb-dim');
      if (sh && !sh.__out) {
        sh.__out = 1;
        if (a === 'battle-gearx') sbSfx('done');
        try {
          const y = sh.__dy || 0;
          sh.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(105%)' }], {
            duration: 190,
            easing: 'cubic-bezier(.4,0,1,1)',
            fill: 'forwards',
          });
          if (dm) dm.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, fill: 'forwards' });
        } catch (e) {
          report(e);
        }
        await new Promise(res => setTimeout(res, 185));
      }
    } else if (a === 'battle-gearx') sbSfx('done');
    const fire = a === 'battle-fire' && ui.g.aim != null && g && g.turn === me;
    const res = a0.apply(this, [a, t, g]);
    try {
      if (a === 'battle-aim' && ui.g.aim != null && g)
        sessionStorage.setItem('gn-sb-aim', JSON.stringify({ id: g.id, i: ui.g.aim }));
    } catch (e) {
      report(e);
    }
    if (fire) {
      try {
        sessionStorage.removeItem('gn-sb-aim');
      } catch (e) {
        report(e);
      }
      const fb = document.querySelector('#view .sb-pill.fire.fired');
      if (fb && fb.animate && !GN_RM)
        try {
          {
            const an = fb.animate(
              [
                { opacity: 1, transform: 'scale(1)' },
                { opacity: 0, transform: 'scale(.6)' },
              ],
              { duration: 200, delay: 210, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' },
            );
            an.id = 'sbout';
          }
        } catch (e) {
          report(e);
        }
    }
    return res;
  };
  /* every other tap on the sea that does nothing gets an answer */
  let dn = null;
  document.addEventListener(
    'pointerdown',
    e => {
      const sv = e.target && e.target.closest && e.target.closest('#sea-main svg.sb-svg:not(.sb-ghost)');
      dn = sv
        ? {
            x: e.clientX,
            y: e.clientY,
            sv,
            fog: !!sv.closest('#sea-main.fog'),
            aim: !!e.target.closest('[data-act=battle-aim]'),
            ship: !!e.target.closest('[data-sbship]'),
          }
        : null;
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'pointerup',
    e => {
      const d = dn;
      dn = null;
      if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
      try {
        const g = cur();
        if (!g || g.type !== 'battle' || route.screen !== 'game' || g.status === 'done') return;
        if (g.status === 'setup') {
          if (!d.ship && !sbDrag && d.sv.classList.contains('sb-place'))
            try {
              gnFx('tok', { vol: 0.6 });
            } catch (e) {
              report(e);
            }
          return;
        }
        const mine = g.status === 'active' && g.turn === me && !T.busy() && !ui.g.rp;
        if (d.aim) return;
        if (mine && d.fog) return;
        if (T.busy() && g.turn === me && d.fog && !ui.g.rp) return;
        try {
          window.__sbTok && __sbTok();
        } catch (e) {
          report(e);
        }
        sbNudge(d.sv, 2.5);
        if (mine && !d.fog) {
          const p = document.querySelector('#sea-main .sb-pill.pick');
          if (p && p.animate && !GN_RM)
            p.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], {
              duration: 260,
              easing: 'ease-out',
            });
        }
      } catch (e) {
        report(e);
      }
    },
    { capture: true, passive: true },
  );
  /* help / settings sheets: swipe down to close (from the top strip), like the X */
  let sw = null;
  document.addEventListener(
    'pointerdown',
    e => {
      const sh = e.target && e.target.closest && e.target.closest('#view .sb-helpsh');
      if (!sh || e.target.closest('button,[data-act]')) return;
      const r = sh.getBoundingClientRect();
      if (e.clientY - r.top > 60 || sh.scrollTop > 0) return;
      sw = { sh, y: e.clientY, id: e.pointerId, t: performance.now(), dy: 0 };
      try {
        sh.setPointerCapture(e.pointerId);
      } catch (e) {
        report(e);
      }
    },
    { capture: true },
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (!sw || e.pointerId !== sw.id) return;
      sw.dy = Math.max(0, e.clientY - sw.y);
      sw.sh.style.transform = `translateY(${sw.dy}px)`;
      sw.sh.__dy = sw.dy;
    },
    { passive: true },
  );
  const swEnd = e => {
    if (!sw || (e && e.pointerId !== sw.id)) return;
    const s = sw;
    sw = null;
    const v = s.dy / Math.max(1, performance.now() - s.t);
    if (s.dy > 70 || (s.dy > 24 && v > 0.45)) {
      const x = s.sh.querySelector('[data-act=battle-helpx],[data-act=battle-gearx]');
      const g = cur();
      if (x && g) T.act(x.dataset.act, x, g);
    } else {
      const y = s.dy;
      s.sh.style.transform = '';
      s.sh.__dy = 0;
      try {
        s.sh.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(0)' }], {
          duration: 180,
          easing: 'cubic-bezier(.2,.9,.3,1.2)',
        });
      } catch (e) {
        report(e);
      }
    }
  };
  document.addEventListener('pointerup', swEnd);
  document.addEventListener('pointercancel', swEnd);
  /*
   * Rematch / Join / Open rematch use the shell's staged open: a sea-blue cover slides in on the tap
   * frame and the new placement screen is built under it a piece per frame (it was one 176-217 ms
   * task at 4x CPU)
   */
  setTimeout(() => {
    if (window.GNSTG) {
      T.stage = {
        n: 2,
        bg: 'linear-gradient(90deg,#1A6EB1 0,#2380CC 11%,#2B89DC 50%,#2380CC 89%,#1A6EB1 100%) #2380CC',
        steps: [
          (g, R) => {
            if (R.aft) {
              R.aft = 0;
              try {
                if (g && g.type === 'battle' && document.getElementById('sea-main')) T.after(g);
              } catch (e) {
                console.error(e);
              }
            }
          },
        ],
      };
      const afS = T.after;
      T.after = function (g) {
        try {
          const R = GNSTG.run;
          if (R && R.inGo && R.k === 'battle') {
            R.aft = 1;
            return;
          }
        } catch (e) {
          report(e);
        }
        return afS.apply(this, arguments);
      };
      document.addEventListener(
        'click',
        e => {
          try {
            const t = e.target && e.target.closest && e.target.closest('[data-act]');
            if (!t || t.disabled) return;
            const a = t.dataset.act;
            const g = cur();
            if (!g || g.type !== 'battle' || route.screen !== 'game') return;
            if (
              (a === 'rematch' && t.closest('body>.chres')) ||
              (a === 'battle-again' && t.closest('#view')) ||
              (a === 'open' && t.closest('#view') && t.dataset.id && t.dataset.id !== g.id)
            )
              GNSTG.begin('battle', true);
          } catch (e) {
            report(e);
          }
        },
        true,
      );
    }
  }, 0);
})();
/* Sea Battle: look, fit and speed */
(() => {
  const T = G.battle;
  if (!T) return;
  const sbSpr0 = sbSprite,
    sbSprM = {};
  sbSprite = function (L, o) {
    o = o || {};
    const k = L + '|' + (o.sunk ? 1 : 0) + (o.sil ? 1 : 0);
    return sbSprM[k] || (sbSprM[k] = sbSpr0(L, o));
  };
  /* tall screens: the fleet strip is on unless switched off in Settings */
  window.sbTall = () => {
    try {
      return innerHeight >= innerWidth * 2;
    } catch (_) {
      return false;
    }
  };
  /* the fit: bigger rows on tall screens, a 24 px gap above the pills (measured once per viewport) */
  const fit0 = sbFit2;
  sbFit2 = function (sea, w, sv) {
    const r = fit0.apply(this, arguments);
    try {
      const M = window.__sbFitM;
      if (!M || !sea || !w || !sv) return r;
      const vb = sv.viewBox.baseVal,
        k = vb.height / vb.width,
        cs = sea.style;
      if (sbTall() && !M.t2) {
        M.t2 = 1;
        const r2 = w.getBoundingClientRect(),
          spare = r2.height - r2.width * k;
        if (spare > 40) {
          const f = parseFloat(cs.getPropertyValue('--sbf')) || 64,
            p = parseFloat(cs.getPropertyValue('--sbph')) || 68,
            l = parseFloat(cs.getPropertyValue('--sbpl')) || 52;
          const af = Math.min(Math.max(0, 120 - f), Math.round(spare * 0.3)),
            ap = Math.min(Math.max(0, 100 - p), Math.round(spare * 0.3));
          M.ef += af;
          M.ep += ap;
          M.pl = Math.min(68, l + Math.round(ap * 0.35));
          cs.setProperty('--sbf', f + af + 'px');
          cs.setProperty('--sbph', p + ap + 'px');
          cs.setProperty('--sbpl', M.pl + 'px');
          const r3 = w.getBoundingClientRect(),
            zw = Math.max(120, Math.min(r3.width, r3.height / k));
          sv.style.width = zw + 'px';
          sv.style.height = zw * k + 'px';
        }
      }
      if (M.pl && cs.getPropertyValue('--sbpl') !== M.pl + 'px') cs.setProperty('--sbpl', M.pl + 'px');
      if (M.gapD == null) {
        sv.style.marginBottom = '';
        const pr = sea.querySelector('.sb-pills');
        M.gapD = pr
          ? Math.max(0, Math.ceil(24 - (pr.getBoundingClientRect().top - sv.getBoundingClientRect().bottom)))
          : 0;
      }
      if (M.gapD > 0) {
        const zh = parseFloat(sv.style.height);
        if (zh && sv.__gh !== sv.style.height) {
          const h2 = zh - M.gapD;
          sv.style.height = h2 + 'px';
          sv.style.width = h2 / k + 'px';
          sv.__gh = sv.style.height;
        }
        sv.style.marginBottom = M.gapD + 'px';
      }
    } catch (e) {
      report(e);
    }
    return r;
  };
  /* staged open from Home too */
  setTimeout(() => {
    try {
      if (T.stage) T.stage.home = true;
    } catch (e) {
      report(e);
    }
  }, 0);
})();
/* Sea Battle */
(() => {
  const T = G.battle;
  if (!T) return;
  /* decode the samples off the main thread; jet first */
  sbSndLoad = function () {
    try {
      const K = window.__gnK,
        A = window.__gnAC;
      if (SB9.asked || !K || !A) return;
      SB9.asked = 1;
      const ns = Object.keys(SB9.gain).sort((a, b) => (b === 'jet') - (a === 'jet'));
      for (const n of ns) {
        const d = SB9.data['k_' + n];
        if (!d) continue;
        K.FX['sb' + n] = ['k_sb' + n, SB9.gain[n]];
        const dec = buf => {
          try {
            const p = A.decodeAudioData(
              buf,
              b => {
                K.B['k_sb' + n] = b;
              },
              () => {},
            );
            if (p && p.catch) p.catch(() => {});
          } catch (e) {
            report(e);
          }
        };
        const slow = () => {
          try {
            const bin = __gatob(d.slice(d.indexOf(',') + 1)),
              u = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
            dec(u.buffer);
          } catch (e) {
            report(e);
          }
        };
        try {
          fetch(d)
            .then(r => r.arrayBuffer())
            .then(dec, slow);
        } catch (_) {
          slow();
        }
      }
    } catch (e) {
      report(e);
    }
  };
  window.sbSndReady = () => {
    try {
      const K = window.__gnK;
      return !!(K && K.B && K.B.k_sbjet);
    } catch (_) {
      return true;
    }
  };
  document.addEventListener(
    'pointerdown',
    e => {
      try {
        const b =
          e.target &&
          e.target.closest &&
          e.target.closest('[data-act=open][data-id],[data-act=rematch],[data-act=battle-again]');
        if (!b) return;
        const g = b.dataset.id ? games.find(x => x.id === b.dataset.id) : cur();
        if (g && g.type === 'battle') setTimeout(sbSndLoad, 0);
      } catch (e) {
        report(e);
      }
    },
    { capture: true, passive: true },
  );
  window.sbRpWait = (g, rp) => {
    try {
      if (sbSndReady()) return false;
      if (!window.__gnAC && !GN_SND.muted)
        try {
          window.__gnAC = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
          report(e);
        }
      if (!window.__gnAC || !window.__gnK) return false;
      const t = performance.now();
      if (!rp.w0) rp.w0 = t;
      if (t - rp.w0 > 150) return false;
      sbSndLoad();
      setTimeout(() => {
        try {
          const gg = cur();
          if (gg && gg.id === g.id && route.screen === 'game' && ui.g.rp === rp && rp.start && !SB_FX.run) T.after(gg);
        } catch (e) {
          report(e);
        }
      }, 25);
      return true;
    } catch (_) {
      return false;
    }
  };

  /* where the finger is on the sea in its final place (the sea may still be sliding in) */
  window.sbFinalPt = (sv, x, y) => {
    const w = sv.parentNode.getBoundingClientRect(),
      vb = sv.viewBox.baseVal,
      zw = parseFloat(sv.style.width) || sv.clientWidth,
      zh = parseFloat(sv.style.height) || sv.clientHeight;
    const mb = parseFloat(sv.style.marginBottom) || 0;
    let l = w.left + (w.width - zw) / 2,
      t = w.top + (w.height - zh - mb) / 2;
    if (!(sv.getAnimations && sv.getAnimations().length)) {
      const q = sv.getBoundingClientRect();
      l = q.left;
      t = q.top;
    }
    return {
      x: vb.x + ((x - l) / zw) * vb.width,
      y: vb.y + ((y - t) / zh) * vb.height,
      inside: x >= l && x <= l + zw && y >= t && y <= t + zh,
    };
  };
  window.sbDownSv = e => {
    try {
      const sea = document.querySelector('#sea-main.fog'),
        sv = sea && sea.querySelector('svg.sb-svg:not(.sb-ghost)');
      if (!sv) return null;
      if (e.target && sv.contains(e.target)) return sv;
      const p = sbFinalPt(sv, e.clientX, e.clientY);
      return p.inside && sea.contains(e.target) ? sv : null;
    } catch (_) {
      return null;
    }
  };
  window.sbAimUnder = (sv, x, y) => {
    try {
      const p = sbFinalPt(sv, x, y),
        c = Math.floor(p.x / 10),
        r = Math.floor(p.y / 10);
      if (c < 0 || r < 0 || c >= SB_N || r >= SB_N) return null;
      return sv.querySelector('[data-act=battle-aim][data-i="' + (r * SB_N + c) + '"]');
    } catch (_) {
      return null;
    }
  };

  /* Fire needs a tap of its own: a click on Fire from a touch that started on the sea is dropped */
  let dn0 = { sea: false, t: 0 };
  window.addEventListener(
    'pointerdown',
    e => {
      try {
        dn0 = {
          sea: !!(e.target && e.target.closest && e.target.closest('#sea-main svg.sb-svg,#sea-main .sb-gridwrap')),
          t: performance.now(),
        };
      } catch (e) {
        report(e);
      }
    },
    { capture: true, passive: true },
  );
  window.addEventListener(
    'click',
    e => {
      try {
        const b = e.target && e.target.closest && e.target.closest('#sea-main [data-act=battle-fire]');
        if (!b) return;
        if (dn0.sea && performance.now() - dn0.t < 1200) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      } catch (e) {
        report(e);
      }
    },
    true,
  );

  /*
   * only a sea switch the player asked for slides; the switch at the start of a turn fades in place
   * (squares never move under a finger)
   */
  const ac9 = T.act;
  T.act = async function (a) {
    if (a === 'battle-tab')
      try {
        ui.g.sbUserTab = performance.now();
      } catch (e) {
        report(e);
      }
    return ac9.apply(this, arguments);
  };
  /* aim turns the pick pill into Fire in place */
  const af0 = sbAimFast;
  sbAimFast = function (i) {
    try {
      const pills = document.querySelector('#sea-main .sb-pills'),
        p = pills && pills.querySelector('.sb-pill.pick');
      if (p && !pills.querySelector('.sb-pill.fire')) {
        const lab = sbPref('coords') ? `Fire at ${sbCoord(i)}!` : 'Fire!';
        (p.getAnimations ? p.getAnimations() : []).forEach(a => a.cancel());
        p.className = 'sb-pill fire';
        p.dataset.act = 'battle-fire';
        p.removeAttribute('aria-disabled');
        p.removeAttribute('data-t');
        p.textContent = lab;
        if (!GN_RM && p.animate)
          try {
            p.animate(
              [
                { backgroundColor: '#CC93AA', color: '#3A2030', transform: 'scale(.94)' },
                { backgroundColor: '#C10D2F', color: '#fff', transform: 'scale(1.04)', offset: 0.6 },
                { backgroundColor: '#C10D2F', color: '#fff', transform: 'scale(1)' },
              ],
              { duration: 230, easing: 'cubic-bezier(.2,.8,.3,1)' },
            );
          } catch (e) {
            report(e);
          }
      }
    } catch (e) {
      report(e);
    }
    return af0.apply(this, arguments);
  };

  /* one-time wiggle instead of the text tip */
  sbHint = function () {
    return 'Arrange your ships.';
  };

  /* at the impact */
  const fl1 = sbFxLand;
  sbFxLand = function (r, s, L) {
    if (s && s.ship && !GN_RM) {
      const it = (r && r.q && r.q[r.k]) || {};
      if (!it.win) r.last = performance.now() + 70;
    }
    const pre = new Set(L && L.marks ? L.marks.querySelectorAll('.sb-miss.auto') : []);
    const x = fl1.apply(this, arguments);
    try {
      const sea = document.getElementById('sea-main'),
        fog = !!(sea && sea.classList.contains('fog'));
      if (s && s.ship && s.shipEl && fog && s.shipEl.animate && !GN_RM)
        s.shipEl.animate([{ opacity: 1 }, { opacity: 0.42 }], {
          duration: 260,
          delay: 120,
          easing: 'ease-out',
          fill: 'backwards',
        });
      if (s && s.ship && L && L.marks) {
        const ds = [...L.marks.querySelectorAll('.sb-miss.auto')].filter(e => !pre.has(e) && !e.__in);
        ds.forEach((e, k) => {
          e.__in = 1;
          if (e.animate)
            try {
              e.animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: GN_RM ? 160 : 220,
                delay: GN_RM ? 0 : 260 + k * 28,
                easing: 'ease-out',
                fill: 'backwards',
              });
            } catch (e) {
              report(e);
            }
        });
      }
      if (GN_RM) {
        if (r && r.puffs) {
          r.puffs.forEach(p => {
            try {
              p.el.remove();
            } catch (e) {
              report(e);
            }
          });
          r.puffs.length = 0;
        }
        const m = s && s.markEl;
        if (m && m.animate)
          try {
            m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
          } catch (e) {
            report(e);
          }
      }
    } catch (e) {
      report(e);
    }
    return x;
  };
  /* Reduce Motion: no jet / bomb / debris / drops */
  const fb1 = sbFxBegin;
  sbFxBegin = function (r) {
    const x = fb1.apply(this, arguments);
    try {
      if (GN_RM && r && r.shot && !r.shot.rm) {
        const s = r.shot,
          tail = s.endAt - s.impactAt;
        s.rm = 1;
        s.tA = 0;
        s.dropAt = 0;
        s.impactAt = 140;
        s.endAt = 140 + tail;
        sbRmHide(s);
      }
    } catch (e) {
      report(e);
    }
    return x;
  };
  const ff1 = sbFxFrame;
  sbFxFrame = function (r) {
    const x = ff1.apply(this, arguments);
    try {
      if (GN_RM && r && r.shot) sbRmHide(r.shot);
    } catch (e) {
      report(e);
    }
    return x;
  };
  window.sbRmHide = s => {
    const P = s && s.P;
    if (!P) return;
    if (P.jet) P.jet.setAttribute('visibility', 'hidden');
    if (P.bomb) P.bomb.setAttribute('visibility', 'hidden');
    if (P.sh) P.sh.setAttribute('opacity', '0');
    const hideAll = B => {
      if (!B) return;
      (B.dbs || []).forEach(d => d.el.setAttribute('opacity', '0'));
      if (B.ring) B.ring.setAttribute('opacity', '0');
      (B.fbs || []).forEach(el => el.setAttribute('transform', 'scale(1)'));
    };
    hideAll(P.bx);
    (P.ch || []).forEach(hideAll);
    if (P.sp) {
      (P.sp.drops || []).forEach(d => d.el.setAttribute('opacity', '0'));
      (P.sp.rings || []).forEach(el => el.setAttribute('opacity', '0'));
      if (P.sp.col) P.sp.col.setAttribute('transform', 'scale(1)');
    }
  };

  /* the after: D1 pill reset, D20 wiggle */
  const af1 = T.after;
  T.after = function (g) {
    const r = af1.apply(this, arguments);
    try {
      const sea = document.getElementById('sea-main');
      if (!sea) return r;
      sea.querySelectorAll('.sb-pills>*').forEach(b => {
        if (b.classList.contains('fired')) return;
        (b.getAnimations ? b.getAnimations() : []).forEach(a => {
          if (a.id === 'sbout') a.cancel();
        });
      });
      /*
       * while the sea is still sliding in, "Choose your target." waits for it to land (aims during
       * the slide go to the square under the finger in the sea's final place)
       */
      {
        const sv = sea.querySelector('svg.sb-svg'),
          p = sea.querySelector('.sb-pills .sb-pill.pick');
        if (sv && p && sv.getAnimations && sv.getAnimations().some(a => a.playState === 'running')) {
          p.classList.remove('pick');
          p.classList.add('sbpickw');
          setTimeout(() => {
            try {
              if (p.isConnected && p.classList.contains('sbpickw')) {
                p.classList.remove('sbpickw');
                p.classList.add('pick');
                if (!GN_RM && p.animate)
                  p.animate(
                    [
                      { opacity: 0, transform: 'translateY(8px) scale(.94)' },
                      { opacity: 1, transform: 'none' },
                    ],
                    { duration: 200, easing: 'cubic-bezier(.2,.8,.3,1)' },
                  );
              }
            } catch (e) {
              report(e);
            }
          }, 250);
        }
      }
      if (g.status === 'setup' && !sbLS('gn-sb-hint') && ui.g.sbWig !== g.id && !GN_RM) {
        ui.g.sbWig = g.id;
        setTimeout(() => {
          try {
            const f = ui.g.fleet;
            if (!f) return;
            let k = f.findIndex(s => s.length === 4);
            if (k < 0) k = 0;
            const host = document.getElementById('sbship-' + k);
            if (!host || !host.animate || sbDrag) return;
            const s = f[k],
              h = sbHoriz(s),
              cx = (s[0] % SB_N) * 10 + (h ? s.length * 5 : 5),
              cy = Math.floor(s[0] / SB_N) * 10 + (h ? 5 : s.length * 5);
            host.style.transformOrigin = cx + 'px ' + cy + 'px';
            host.animate(
              [
                { transform: 'rotate(0deg)' },
                { transform: 'rotate(-9deg)' },
                { transform: 'rotate(7deg)' },
                { transform: 'rotate(-4deg)' },
                { transform: 'rotate(0deg)' },
              ],
              { duration: 760, delay: 0, easing: 'ease-in-out' },
            );
            try {
              gnFx('tick', { pitch: 1.1, vol: 0.5 });
            } catch (e) {
              report(e);
            }
          } catch (e) {
            report(e);
          }
        }, 650);
      }
    } catch (e) {
      console.error(e);
    }
    return r;
  };
})();
