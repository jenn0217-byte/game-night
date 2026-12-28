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
  if (v === undefined) return Saved.get(k);
  Saved.set(k, v);
};
/* ship sprite: drawn pointing right in a L*10 x 10 box */
const SB_HL = { 1: 8.2, 2: 15.9, 3: 28.5, 4: 37.2 },
  SB_HW = { 1: 1.85, 2: 2.75, 3: 3.45, 4: 4.2 };
function sbSprite(...args) {
  return throughSteps(sbSprite, drawSeaShip, args);
}
function drawSeaShip(L, o = {}) {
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
    lab = p === me ? 'Your sea' : esc(nm(p)) + '’s sea';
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
