/* Made by tools/one-phone-screens.js from public/games/tvsea.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvsea. Change it there. */
(() => {
// Sea Battle: the ships and the marks
/*
 * Sea Battle on the TV, 2-5 players. each volley the TV fires everyone's shots one by one (splash,
 * fire, sunk). Phones: hide your fleet (shuffle until you like it), then each volley tap 3 cells on
 * any rivals' seas and press FIRE.
 */
const { esc } = L;
let SN = 8;
const sbHoriz = cells => cells.length < 2 || cells[1] - cells[0] === 1;
/* ship + mark drawings copied from the phone Sea Battle, SB_N -> SN */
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
    r = Math.floor(cells[0] / SN),
    c = cells[0] % SN;
  const tr = h ? `translate(${c * 10} ${r * 10})` : `translate(${c * 10} ${(r + L) * 10}) rotate(-90)`;
  return `<g transform="${tr}">${sbSprite(L, o)}</g>`;
}
/* marks (static: nothing loops on the board) */
const sbXY = i => [(i % SN) * 10 + 5, Math.floor(i / SN) * 10 + 5];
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

// Sea Battle: names, and what each player may see
const paint = (el, h) => {
  const hk = h.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_');
  if (el.__hk === hk && el.firstChild) return false;
  el.__hk = hk;
  return L.paint(el, h);
};
const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
const nm = (S, s) => esc((S.names || {})[s] || s);
const COLS = 'ABCDEFGHIJ';
const cellName = c => COLS[c % SN] + (Math.floor(c / SN) + 1);
// what has been shown so far: shots of the volley being fired appear one by one, in step with the TV
function shown(S) {
  const p = S.pub,
    R = p.reveal;
  if (!R || p.phase !== 'reveal') return { hide: new Set(), sunkHide: new Set(), cur: -1 };
  const t = L.now() - p.rt0,
    k = Math.floor(t / p.shotMs),
    hide = new Set(),
    sunkHide = new Set();
  R.forEach((o, i) => {
    const at = i * p.shotMs + p.shotMs * 0.5;
    if (t < at) {
      if (!o.dup) hide.add(o.t + ':' + o.c);
      if (o.sunk) sunkHide.add(o.t + ':' + o.sunk.join(','));
    }
  });
  return { hide, sunkHide, cur: Math.min(R.length - 1, k), t };
}
function sea(S, t, o) {
  // one player's sea as an svg. o: { ships (own fleet), pins [{c,col}], act, aim, fx }
  o = o || {};
  const p = S.pub;
  SN = p.n;
  const W = SN * 10,
    V = shown(S),
    m = p.marks[t] || {},
    sunkL = (p.sunk[t] || []).filter(sh => !V.sunkHide.has(t + ':' + sh.join(',')));
  let grid = '';
  for (let i = 0; i <= SN; i++) grid += `M${i * 10} 0V${W}M0 ${i * 10}H${W}`;
  const dead = new Set(sunkL.flat()),
    ar = new Set();
  sunkL.forEach(sh =>
    sh.forEach(x => {
      const r = Math.floor(x / SN),
        c = x % SN;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const r2 = r + a,
            c2 = c + b;
          if (r2 >= 0 && r2 < SN && c2 >= 0 && c2 < SN) ar.add(r2 * SN + c2);
        }
    }),
  );
  let ships = '';
  if (o.ships)
    ships = o.ships
      .map(sh => (dead.has(sh[0]) ? `<g class="sb-dead">${sbShip(sh, { sunk: true })}</g>` : sbShip(sh)))
      .join('');
  else ships = sunkL.map(sh => `<g class="sb-dead">${sbShip(sh, { sunk: true })}</g>`).join('');
  let marks = '';
  for (let i = 0; i < SN * SN; i++) {
    const v = m[i];
    if (v == null || V.hide.has(t + ':' + i)) {
      if (v == null && ar.has(i) && !dead.has(i)) marks += sbMissMark(i, true);
      continue;
    }
    marks += v === 1 ? (dead.has(i) ? sbDeadMark(i) : sbHitMark(i, true)) : sbMissMark(i);
  }
  const pins = (o.pins || [])
    .map(q => {
      const [x, y] = sbXY(q.c);
      return `<g class="se-pin"><circle cx="${x}" cy="${y}" r="3.9" fill="none" stroke="${q.col}" stroke-width="1.1"/><path d="M${x - 5} ${y}h3M${x + 2} ${y}h3M${x} ${y - 5}v3M${x} ${y + 2}v3" stroke="${q.col}" stroke-width="1"/></g>`;
    })
    .join('');
  let taps = '';
  if (o.act)
    for (let i = 0; i < SN * SN; i++)
      if (m[i] == null && !ar.has(i))
        taps += `<rect x="${(i % SN) * 10}" y="${Math.floor(i / SN) * 10}" width="10" height="10" fill="transparent" data-a="${o.act}" data-t="${t}" data-c="${i}"/>`;
  const lab = o.labels
    ? Array.from(
        { length: SN },
        (_, k) =>
          `<text x="${k * 10 + 5}" y="-2.2">${COLS[k]}</text><text x="-3.4" y="${k * 10 + 5}" dy=".36em">${k + 1}</text>`,
      ).join('')
    : '';
  return `<svg class="se-sea" viewBox="${o.labels ? '-7 -6.5 ' + (W + 8.5) + ' ' + (W + 8) : '-1 -1 ' + (W + 2) + ' ' + (W + 2)}" preserveAspectRatio="xMidYMid meet"><defs>${SB_GRADS}${sbFireSym}</defs>
      <rect x="0" y="0" width="${W}" height="${W}" rx="1.5" fill="url(#seWater)"/><image href="art/sea/water.webp" width="${W}" height="${W}" preserveAspectRatio="none"/><defs><linearGradient id="seWater" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A6EB1"/><stop offset=".18" stop-color="#2B89DC"/><stop offset=".82" stop-color="#2B89DC"/><stop offset="1" stop-color="#1A6EB1"/></linearGradient></defs>
      ${lab ? `<g class="se-lab">${lab}</g>` : ''}<path d="${grid}" fill="none" stroke="#0B3F7A" stroke-opacity=".55" stroke-width=".35"/><g>${ships}</g><g>${marks}</g>${o.fx || ''}${pins}${taps}</svg>`;
}
// moving water on top of a sea (one image sliding, cheap): never catches taps
const water = (svg, lab) => {
  const W = SN * 10,
    a = lab
      ? [7 / (W + 8.5), 6.5 / (W + 8), W / (W + 8.5), W / (W + 8)]
      : [1 / (W + 2), 1 / (W + 2), W / (W + 2), W / (W + 2)],
    q = v => (v * 100).toFixed(2) + '%';
  return `<div class="sewrap">${svg}<i class="sewv" style="left:${q(a[0])};top:${q(a[1])};width:${q(a[2])};height:${q(a[3])}"><u style="--chd:-${L.now() % 14000}ms"></u></i></div>`;
};
const track = (S, t) => {
  const p = S.pub,
    V = shown(S),
    sz = (p.sizes[t] || p.sizes0).slice(),
    ns = (p.sunk[t] || []).filter(sh => !V.sunkHide.has(t + ':' + sh.join(','))).map(sh => sh.length);
  return `<span class="se-trk">${sz
    .sort((a, b) => b - a)
    .map(L2 => {
      const i = ns.indexOf(L2),
        d = i >= 0;
      if (d) ns.splice(i, 1);
      return `<i class="${d ? 'd' : ''}"><svg viewBox="0 0 ${L2 * 10} 10" style="aspect-ratio:${L2}">${sbSprite(L2, { sil: 1 })}</svg></i>`;
    })
    .join('')}</span>`;
};
const afloat = (S, t) => {
  const p = S.pub,
    V = shown(S);
  return (
    (p.sizes[t] || p.sizes0).length - (p.sunk[t] || []).filter(sh => !V.sunkHide.has(t + ':' + sh.join(','))).length
  );
};

addStyles(`
/* Sea Battle: how the TV and the phones look */
html.ingame:has(.setv) .tvtop,
html.ingame:has(.setv) #host,
html.ingame:has(.setv) #bubble {
  display: none !important;
}
html.ingame:has(.setv) #stage {
  top: 0;
  padding: 0;
}
.setv {
  position: absolute;
  inset: 0;
  overflow: hidden;
  font-family: 'Lavi Text', ui-rounded, system-ui, sans-serif;
  color: #fff;
  background: radial-gradient(ellipse at 50% 30%, #1d4f86, #0d2a4f 70%, #081a33);
}
.setv::before {
  content: '';
  position: absolute;
  inset: -50%;
  background: repeating-radial-gradient(circle at 30% 40%, rgba(255, 255, 255, 0.035) 0 2px, transparent 2px 60px);
  animation: sedrift 40s linear infinite;
}
@keyframes sedrift {
  to {
    transform: translate(120px, 60px);
  }
}
.seban {
  position: absolute;
  left: 0;
  top: 34px;
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 14px 70px 18px 34px;
  background: linear-gradient(#2b2a4a, #171722);
  border-left: 14px solid #f2559a;
  box-shadow:
    inset 0 -5px 0 #f2559a,
    0 8px 18px rgba(0, 0, 0, 0.35);
  clip-path: polygon(0 0, 100% 0, calc(100% - 40px) 100%, 0 100%);
  z-index: 2;
}
.seban b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 48px;
  font-weight: 400;
  letter-spacing: 1px;
  line-height: 1;
}
.seban span {
  display: block;
  font-size: 22px;
  font-weight: 700;
  opacity: 0.9;
  margin-top: 4px;
}
.seban .tm {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 40px;
  color: #ffc1da;
  min-width: 70px;
  text-align: right;
}
.sestrip {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 7px;
  background: #ffc1da;
  transition: width 0.3s linear;
}
.serow {
  position: absolute;
  left: 30px;
  right: 30px;
  top: 170px;
  bottom: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--gap, 26px);
}
.secard {
  position: relative;
  width: var(--cw);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: 28px;
  background: linear-gradient(#2b2a4a, #1b1a2c);
  border: 4px solid var(--pc);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
  transition:
    transform 0.25s,
    box-shadow 0.25s;
}
.secard.tgt {
  transform: scale(1.05);
  box-shadow:
    0 0 0 6px var(--sc, #f2559a),
    0 0 50px var(--sc, #f2559a);
}
.secard.out .se-sea {
  filter: grayscale(0.75) brightness(0.7);
}
.sehd {
  display: flex;
  align-items: center;
  gap: 12px;
}
:root .sehd .av {
  width: 76px !important;
  height: 76px !important;
  flex: none;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 4px var(--pc);
  border: 0 !important;
  box-sizing: border-box;
}
:root .sehd .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.sehd b {
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 38px;
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sehd .meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  flex: 1;
}
.se-trk {
  display: flex;
  flex-wrap: wrap;
  gap: 3px 7px;
  align-items: center;
}
.se-trk i {
  position: relative;
  display: block;
  height: var(--th, 25px);
}
.se-trk i svg {
  height: 100%;
  display: block;
}
.se-trk i.d svg {
  opacity: 0.32;
}
.se-trk i.d::after {
  content: '';
  position: absolute;
  left: -3px;
  right: -3px;
  top: 50%;
  height: 5px;
  margin-top: -2px;
  border-radius: 3px;
  background: #ff4a3d;
  transform: rotate(-12deg);
}
.sewrap {
  position: relative;
}
.sewv {
  position: absolute;
  overflow: hidden;
  border-radius: 8px;
  pointer-events: none;
}
.sewv u {
  position: absolute;
  left: -160px;
  right: 0;
  top: -80px;
  bottom: 0;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='80'%3E%3Cg fill='none' stroke='%23fff' stroke-width='3.4' stroke-linecap='round'%3E%3Cpath d='M12 20q9-9 18 0t18 0' opacity='.34'/%3E%3Cpath d='M92 34q8-8 16 0t16 0' opacity='.24'/%3E%3Cpath d='M44 62q10-9 20 0t20 0' opacity='.28'/%3E%3C/g%3E%3C/svg%3E")
    0 0/160px 80px;
  animation: sewv 14s linear infinite;
  animation-delay: var(--chd);
}
@keyframes sewv {
  50% {
    transform: translate(80px, 22px);
  }
  to {
    transform: translate(160px, 80px);
  }
}
.seban .tm {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0 !important;
  padding: 6px 20px 6px 14px;
  border-radius: 99px;
  background: #fff !important;
  color: #2a2d3a !important;
  font-size: 46px !important;
  line-height: 1;
}
.seban .tm svg {
  width: 40px;
  height: 40px;
}
.seban .tm.hot {
  color: #d81f5b !important;
  animation: setm 0.5s ease-in-out infinite alternate;
}
@keyframes setm {
  to {
    transform: scale(1.08);
  }
}
.se-sea {
  width: 100%;
  display: block;
  border-radius: 10px;
}
.se-sea .se-lab text {
  font-size: 5px;
  fill: #cfe4ff;
  text-anchor: middle;
  font-weight: 700;
}
.sep .se-sea .se-lab text {
  fill: #3a5b85;
}
.sefoot {
  text-align: center;
  font-weight: 700;
  font-size: 30px;
  min-height: 38px;
}
.sefoot.ok {
  color: #7cf0b0;
}
.sefoot .sd {
  display: inline-block;
  width: 24px;
  height: 24px;
  margin: 0 5px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 4px #fff;
  opacity: 0.55;
  vertical-align: -4px;
}
.sefoot .sd.on {
  background: #7cf0b0;
  box-shadow: none;
  opacity: 1;
}
.seout {
  position: absolute;
  left: 50%;
  top: 55%;
  transform: translate(-50%, -50%) rotate(-8deg);
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 56px;
  color: #fff;
  background: #c8264f;
  padding: 6px 26px;
  border-radius: 16px;
  box-shadow: 0 8px 0 #7a1230;
}
.sefire {
  position: absolute;
  left: 50%;
  top: -58px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--sc);
  padding: 6px 18px 6px 6px;
  border-radius: 999px;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 26px;
  white-space: nowrap;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
  animation: sein 0.25s both;
}
:root .sefire .av {
  width: 44px !important;
  height: 44px !important;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  border: 0 !important;
  box-sizing: border-box;
}
:root .sefire .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.sepop {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-size: 84px;
  color: #fff;
  -webkit-text-stroke: 8px #171722;
  paint-order: stroke;
  animation: sepop 0.9s ease-out both;
  pointer-events: none;
  white-space: nowrap;
}
.sepop.hit {
  color: #ff6a3d;
}
.sepop.sunk {
  color: #ffd447;
  font-size: 96px;
}
.sepop.miss {
  color: #bfe3ff;
  font-size: 60px;
}
@keyframes sepop {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.6);
  }
  20% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@keyframes sein {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(10px);
  }
}
svg.se-sea:has(.gnshot) {
  overflow: visible;
}
.gnshot .bl {
  animation: gnbl var(--t) linear var(--dl) both;
}
@keyframes gnbl {
  0% {
    transform: translate(var(--sx), 30px) scale(2.7);
  }
  25% {
    transform: translate(calc(var(--sx) * 0.72), 2px) scale(2.6);
  }
  50% {
    transform: translate(calc(var(--sx) * 0.45), -13px) scale(2.2);
  }
  75% {
    transform: translate(calc(var(--sx) * 0.2), -13px) scale(1.6);
  }
  100% {
    transform: none;
  }
}
.gnshot .sh {
  animation: gnsh var(--t) linear var(--dl) both;
}
@keyframes gnsh {
  0% {
    opacity: 0;
    transform: translate(var(--sx), 34px) scale(2.4);
  }
  100% {
    opacity: 0.5;
    transform: none;
  }
}
.se-boom circle {
  animation: seboom 0.6s ease-out both;
  transform-box: fill-box;
  transform-origin: center;
}
@keyframes seboom {
  from {
    opacity: 1;
    transform: scale(0.2);
  }
  to {
    opacity: 0;
    transform: scale(1.6);
  }
}
.se-spk circle {
  animation: sespk 0.65s cubic-bezier(0.2, 0.7, 0.4, 1) both;
}
@keyframes sespk {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(var(--x), var(--y));
  }
}
.seset {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(#2b2a4a, #171722);
  border: 6px solid #f2559a;
  border-radius: 34px;
  padding: 34px 60px;
  text-align: center;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.5);
  min-width: 760px;
  z-index: 2;
}
.seset h1 {
  margin: 0;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 84px;
  color: #ffc1da;
  text-shadow: 0 6px 0 rgba(0, 0, 0, 0.45);
}
.seset p {
  font-size: 28px;
  font-weight: 700;
  margin: 10px 0;
}
.seset .ppl {
  display: flex;
  justify-content: center;
  gap: 22px;
  margin: 22px 0;
}
.seset .ppl div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 22px;
  font-weight: 700;
}
:root .seset .ppl .av {
  width: 84px !important;
  height: 84px !important;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 5px var(--pc);
  border: 0 !important;
  box-sizing: border-box;
}
:root .seset .ppl .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.seset .how {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 20px;
}
.seset .how div {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 14px;
  font-size: 21px;
  font-weight: 700;
}
.seset .how b {
  display: block;
  font-family: 'Lavi Display', ui-rounded, sans-serif;
  font-weight: 400;
  font-size: 30px;
  color: #ffc1da;
}

.sep {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 12px;
}
.sep .sebtns .btn,
.sep > .btn {
  font-size: 20px;
}
.sep > .btn:disabled {
  opacity: 1 !important;
  background: #eadfe8 !important;
  color: #6a5a70 !important;
}
.semine .se-trk {
  --th: 16px;
}
.sep .se-sea {
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(10, 40, 90, 0.25);
}
.setabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 2px;
}
.setabs button {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 0;
  border-radius: 999px;
  padding: 4px 12px 4px 4px;
  background: rgba(127, 127, 127, 0.14);
  font: inherit;
  font-weight: 800;
  font-size: 14px;
  color: inherit;
}
:root .setabs button .av {
  width: 34px !important;
  height: 34px !important;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 3px var(--pc);
  border: 0 !important;
  box-sizing: border-box;
}
:root .setabs button .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.setabs button.on {
  background: var(--pc);
  color: #fff;
}
.setabs button em {
  font-style: normal;
  font-size: 12px;
  opacity: 0.85;
}
.sehd2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 900;
}
.sehd2 .dots {
  display: flex;
  gap: 6px;
}
.sehd2 .dots i {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 3px var(--pc);
}
.sehd2 .dots i.on {
  background: var(--pc);
}
.sebtns {
  display: flex;
  gap: 10px;
}
.sebtns .btn {
  flex: 1;
}
.semine {
  display: flex;
  gap: 10px;
  align-items: center;
}
.semine .se-sea {
  width: 42%;
  flex: none;
}
.semine span {
  font-size: 14px;
  font-weight: 800;
  opacity: 0.8;
}
.sewait {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
  padding-top: 8px;
}
.sewait b {
  font-size: 24px;
}
.sewait span {
  font-size: 16px;
  font-weight: 700;
  opacity: 0.85;
}
.seseg {
  display: flex;
  gap: 6px;
}
.seseg button {
  flex: 1;
  border: 0;
  border-radius: 14px;
  padding: 12px 4px;
  font: inherit;
  font-weight: 900;
  font-size: 15px;
  background: rgba(127, 127, 127, 0.15);
  color: inherit;
}
.seseg button.on {
  background: #2b89dc;
  color: #fff;
}
`);
// Sea Battle: the big screen
function tvHTML(S) {
  const p = S.pub,
    P = p.P,
    n = P.length;
  if (p.phase === 'setup')
    return `<div class="setv"><div class="seset"><h1>Sea Battle</h1><p>Hide your fleet. Hunt everyone else's. Last fleet afloat wins.</p>
      <div class="ppl">${P.map(s => `<div style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nm(S, s)}</span></div>`).join('')}</div>
      <p>${p.n}×${p.n} seas · ${p.sizes0.length} ships each</p>
      <div class="how"><div><b>Hide</b>Shuffle your fleet on your phone until you like it</div><div><b>Aim</b>Tap 3 cells on anyone's sea, then fire</div><div><b>Sink</b>A fleet with every ship sunk is out</div></div>
      <p style="margin-top:20px;opacity:.85">${nm(S, P[0])} picks the sea size and starts on their phone</p></div></div>`;
  const V = shown(S),
    R = p.reveal,
    cur = R && V.cur >= 0 && V.t >= 0 ? R[V.cur] : null,
    shotT = cur ? V.t - V.cur * p.shotMs : 0;
  const secs = p.dl ? Math.max(0, Math.ceil((p.dl - L.now()) / 1000)) : 0,
    aimMs = 30000;
  const sub =
    p.phase === 'place'
      ? 'Hide your fleet on your phone'
      : p.phase === 'aim'
        ? (w =>
            !w.length
              ? 'Everyone is ready!'
              : w.length < P.filter(s => !p.out[s]).length
                ? `Waiting for ${L.andList(w.map(s => nm(S, s)))}`
                : `Pick ${p.spv} spots on your phone, then fire`)(P.filter(s => !p.out[s] && !p.locked[s]))
        : p.phase === 'reveal'
          ? 'Fire!'
          : '';
  const strip =
    p.phase === 'aim'
      ? Math.max(0, ((p.dl - L.now()) / aimMs) * 100)
      : p.phase === 'place'
        ? Math.max(0, ((p.dl - L.now()) / 45000) * 100)
        : 0;
  const round = p.phase === 'place' ? 'Hide your ships' : 'Round ' + p.volley,
    head = L.onePhone
      ? `<b>${round}</b><span>${sub}</span>`
      : `<b>Sea Battle</b><span>${p.phase === 'place' ? sub : round + (sub ? ' · ' + sub : '')}</span>`;
  const ban = `<div class="seban"><div>${head}</div>${p.phase === 'aim' || p.phase === 'place' ? `<div class="tm ${secs <= 5 ? 'hot' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.4"/><path d="M12 8.6V13l3 2M9.4 2.2h5.2"/></svg>${secs}</div>` : ''}<i class="sestrip" style="width:${strip.toFixed(1)}%"></i></div>`;
  const cw = Math.min(L.onePhone ? 650 : 796, Math.floor((1860 - (n - 1) * 26) / n));
  const cards = P.map(s => {
    const out = p.out[s] && !(R && R.some((o, i) => o.t === s && o.out && i * p.shotMs + p.shotMs * 0.5 > V.t)),
      isT = cur && cur.t === s && shotT < p.shotMs;
    let foot = '';
    if (p.phase === 'place')
      foot = p.ready[s] ? '<div class="sefoot ok">✓ Fleet hidden</div>' : '<div class="sefoot">Hiding ships…</div>';
    else if (p.phase === 'aim')
      foot = out
        ? '<div class="sefoot">&nbsp;</div>'
        : p.locked[s]
          ? '<div class="sefoot ok">✓ Locked in</div>'
          : `<div class="sefoot">Aiming ${Array.from({ length: p.spv }, (_, i) => `<i class="sd ${i < (p.npick[s] || 0) ? 'on' : ''}"></i>`).join('')}</div>`;
    else foot = `<div class="sefoot">${afloat(S, s)} ship${afloat(S, s) === 1 ? '' : 's'} afloat</div>`;
    let fx = '';
    if (isT) {
      SN = p.n;
      const [x, y] = sbXY(cur.c),
        col = colOf(S, cur.by);
      fx =
        shotT < p.shotMs * 0.5
          ? `<g class="se-aim"><circle cx="${x}" cy="${y}" r="4.2" fill="none" stroke="${col}" stroke-width="1.3"/><path d="M${x - 6} ${y}h3.5M${x + 2.5} ${y}h3.5M${x} ${y - 6}v3.5M${x} ${y + 2.5}v3.5" stroke="${col}" stroke-width="1.2"/></g>`
          : '';
    }
    const pop =
      isT && shotT >= p.shotMs * 0.5
        ? `<div class="sepop ${Math.floor(cur.c / p.n) < p.n / 2 ? 'low' : 'high'} ${cur.sunk ? 'sunk' : cur.r ? 'hit' : 'miss'}">${cur.out ? 'FLEET SUNK!' : cur.sunk ? 'SUNK!' : cur.r ? 'HIT!' : cur.dup ? 'ALREADY HIT' : 'SPLASH'}</div>`
        : '';
    const fire = isT
      ? `<div class="sefire" style="--sc:${colOf(S, cur.by)}${shotT >= p.shotMs * 0.5 ? ';animation:none' : ''}">${L.av(cur.by)}${nm(S, cur.by)} fires at ${cellName(cur.c)}</div>`
      : '';
    return `<div class="secard${n < 3 ? ' wide' : ''} ${out ? 'out' : ''} ${isT ? 'tgt' : ''}" style="--pc:${colOf(S, s)};--sc:${cur ? colOf(S, cur.by) : '#FFD447'};--cw:${cw}px${n > 3 ? ';padding:12px 9px' : ''}" data-seat="${s}">${fire}<div class="sehd">${L.av(s)}<div class="meta"><b>${nm(S, s)}</b>${track(S, s)}</div>${n < 3 ? foot : ''}</div>${water(sea(S, s, { fx, labels: true }), true)}${n < 3 ? '' : foot}${out ? '<div class="seout">SUNK</div>' : ''}${pop}</div>`;
  }).join('');
  return `<div class="setv">${ban}<div class="serow">${cards}</div></div>`;
}

// Sea Battle: a shot in 3D
/*
 * the shots on the big screen: a cannonball flies in an arc from the shooter's face to the square,
 * then a tall splash, or an explosion with flying bits and smoke. A sunk ship blows up along its whole length.
 */
const SeaShots = (() => {
  let canvas = null,
    c = null,
    bits = [],
    before = 0,
    seen = '';
  const live = () => {
    const S = L.state;
    return S && S.key === 'tvsea' && S.pub && !L.onePhone && document.querySelector('.setv .serow') ? S : null;
  };
  const cellAt = (S, seat, cell) => {
    const svg = document.querySelector(`.secard[data-seat="${seat}"] .se-sea`);
    if (!svg || !svg.getScreenCTM) return null;
    const m = svg.getScreenCTM(),
      n = S.pub.n,
      x = (cell % n) * 10 + 5,
      y = Math.floor(cell / n) * 10 + 5;
    return { x: m.a * x + m.e, y: m.d * y + m.f, u: m.a * 10 };
  };
  const add = o => bits.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, spin: 0 }, o));
  function splash({ x, y, u }) {
    for (let i = 0; i < 3; i++)
      add({ kind: 'ring', x, y, r: u * 0.25, grow: u * (1.5 + i * 0.5), wait: i * 0.1, life: 0.8 });
    add({ kind: 'jet', x, y, r: u * 0.3, h: u * 2.1, life: 0.62 });
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5,
        v = u * (3 + Math.random() * 6);
      add({
        kind: 'drop',
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        g: u * 17,
        r: u * (0.05 + Math.random() * 0.08),
        life: 0.5 + Math.random() * 0.35,
      });
    }
  }
  function boom({ x, y, u }, wait = 0) {
    add({ kind: 'flash', x, y, r: u * 2.2, life: 0.22, wait });
    add({ kind: 'ring', x, y, r: u * 0.3, grow: u * 3, life: 0.5, wait });
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * 7,
        v = u * (0.4 + Math.random() * 1.5);
      add({
        kind: 'fire',
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - u,
        r: u * (0.35 + Math.random() * 0.35),
        life: 0.4 + Math.random() * 0.3,
        wait,
      });
      add({
        kind: 'smoke',
        x: x + (Math.random() - 0.5) * u,
        y,
        vx: (Math.random() - 0.3) * u,
        vy: -u * (0.8 + Math.random() * 1.4),
        r: u * (0.35 + Math.random() * 0.35),
        life: 1 + Math.random() * 0.8,
        wait: wait + 0.12,
      });
    }
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6,
        v = u * (3 + Math.random() * 7);
      add({
        kind: i % 3 ? 'spark' : 'plank',
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        g: u * 14,
        r: u * (0.06 + Math.random() * 0.08),
        spin: 6 + Math.random() * 10,
        life: 0.55 + Math.random() * 0.4,
        wait,
      });
    }
  }
  const DRAW = {
    ring(b, k) {
      c.globalAlpha = 1 - k;
      c.strokeStyle = '#fff';
      c.lineWidth = Math.max(1, b.r * 0.35 * (1 - k));
      c.beginPath();
      c.ellipse(b.x, b.y, b.r + b.grow * k, (b.r + b.grow * k) * 0.8, 0, 0, 7);
      c.stroke();
    },
    jet(b, k) {
      const h = b.h * Math.sin(Math.min(1, k * 1.15) * Math.PI);
      if (h <= 0) return;
      const g = c.createLinearGradient(0, b.y - h, 0, b.y);
      g.addColorStop(0, 'rgba(255,255,255,.95)');
      g.addColorStop(1, 'rgba(190,232,255,.35)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(b.x - b.r, b.y);
      c.quadraticCurveTo(b.x - b.r * 0.5, b.y - h * 0.6, b.x - b.r * 0.9, b.y - h);
      c.quadraticCurveTo(b.x, b.y - h * 1.25, b.x + b.r * 0.9, b.y - h);
      c.quadraticCurveTo(b.x + b.r * 0.5, b.y - h * 0.6, b.x + b.r, b.y);
      c.fill();
    },
    drop(b, k) {
      c.globalAlpha = 1 - k * k;
      c.fillStyle = '#EAF8FF';
      c.beginPath();
      c.arc(b.x, b.y, b.r, 0, 7);
      c.fill();
    },
    flash(b, k) {
      soft(b.x, b.y, b.r * (0.5 + k * 0.6), '255,240,190', 1 - k);
    },
    fire(b, k) {
      soft(b.x, b.y, b.r * (1 + k), k < 0.35 ? '255,214,110' : k < 0.7 ? '255,120,40' : '190,50,30', 1 - k);
    },
    smoke(b, k) {
      soft(b.x, b.y, b.r * (1 + k * 1.7), '62,58,72', 0.62 * (1 - k));
    },
    spark(b, k) {
      c.globalAlpha = 1 - k;
      c.strokeStyle = '#FFC24A';
      c.lineWidth = b.r;
      c.beginPath();
      c.moveTo(b.x, b.y);
      c.lineTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03);
      c.stroke();
    },
    plank(b, k) {
      c.globalAlpha = 1 - k;
      c.fillStyle = '#2A5A4C';
      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.t * b.spin);
      c.fillRect(-b.r * 2, -b.r * 0.7, b.r * 4, b.r * 1.4);
      c.restore();
    },
  };
  const soft = (x, y, r, rgb, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(0.55, `rgba(${rgb},${a * 0.7})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  function ball(S, shot, k) {
    const to = cellAt(S, shot.t, shot.c),
      face = document.querySelector(`.secard[data-seat="${shot.by}"] .sehd .av`),
      box = face && face.getBoundingClientRect();
    if (!to || !box) return;
    const x0 = box.left + box.width / 2,
      y0 = box.top + box.height / 2,
      x = x0 + (to.x - x0) * k,
      flat = y0 + (to.y - y0) * k,
      high = Math.sin(k * Math.PI) * Math.max(110, Math.abs(to.x - x0) * 0.22),
      r = to.u * (0.24 + 0.2 * Math.sin(k * Math.PI));
    if (k < 0.3) soft(x0, y0, to.u * 1.3 * (1 - k), '255,236,190', 0.9 - k * 3);
    c.globalAlpha = 0.3;
    c.fillStyle = '#04203F';
    c.beginPath();
    c.ellipse(x, flat, r, r * 0.55, 0, 0, 7);
    c.fill();
    c.globalAlpha = 1;
    add({ kind: 'smoke', x, y: flat - high, r: r * 0.5, life: 0.3 });
    const g = c.createRadialGradient(x - r * 0.35, flat - high - r * 0.4, r * 0.1, x, flat - high, r);
    g.addColorStop(0, '#9AA3C4');
    g.addColorStop(0.35, '#3A3F5A');
    g.addColorStop(1, '#14172A');
    c.fillStyle = g;
    c.strokeStyle = '#fff';
    c.lineWidth = r * 0.16;
    c.beginPath();
    c.arc(x, flat - high, r, 0, 7);
    c.fill();
    c.stroke();
  }
  function frame(now) {
    const S = live();
    if (!S || !canvas) return stop();
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
    before = now;
    c.clearRect(0, 0, canvas.width, canvas.height);
    const p = S.pub,
      firing = p.phase === 'reveal' && p.reveal;
    if (firing) {
      const t = L.now() - p.rt0,
        i = Math.floor(t / p.shotMs),
        shot = p.reveal[i],
        k = (t - i * p.shotMs) / (p.shotMs * 0.5),
        id = p.gid + ':' + p.volley + ':' + i;
      if (shot && t >= 0 && k < 1) ball(S, shot, k);
      else if (shot && t >= 0 && seen !== id) {
        seen = id;
        const at = cellAt(S, shot.t, shot.c);
        if (at && shot.r) boom(at);
        else if (at) splash(at);
        (shot.sunk || []).forEach((cell, n) => {
          const part = cellAt(S, shot.t, cell);
          if (part) boom(part, 0.1 + n * 0.09);
        });
        if (shot.out && L.moment)
          L.moment({
            key: 'sea-out' + id,
            seat: shot.t,
            word: 'Fleet sunk!',
            note: `${(S.names || {})[shot.t] || ''} is out`,
            tone: 'bad',
            y: 50,
            ms: 1700,
          });
      }
    }
    for (const b of bits) {
      if (b.wait > 0) {
        b.wait -= dt;
        continue;
      }
      b.t += dt;
      b.vy += b.g * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.t < b.life) DRAW[b.kind](b, b.t / b.life);
      c.globalAlpha = 1;
    }
    bits = bits.filter(b => b.t < b.life);
    if (firing || bits.length) requestAnimationFrame(frame);
    else stop();
  }
  function stop() {
    if (canvas) canvas.remove();
    canvas = null;
    bits = [];
  }
  return {
    start() {
      if (canvas || !live()) return;
      canvas = document.createElement('canvas');
      canvas.className = 'sea-shots';
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      document.body.appendChild(canvas);
      c = canvas.getContext('2d');
      before = performance.now();
      requestAnimationFrame(frame);
    },
  };
})();

// Sea Battle: the aiming page: when it shows and when it goes
/*
 * one phone held upright: a full-screen sea. The rival's sea fills the page, you stand on deck with
 * your own fleet's chart, shots fly from your deck and splash or burn. Before the game you can drag
 * your ships and tap to turn them. Rules untouched, only the picture.
 */
const SX = { el: null, S: null, f: null, tab: null, P: [], raf: 0, k: -1, dr: null };
const sxE = p => p.phase === 'end' || p.phase === 'done';
const sxOK = p => {
  try {
    return (
      !window.plainTables &&
      !!window.TV3D_CFG &&
      !/\/tv/.test(location.pathname) &&
      innerHeight > innerWidth * 1.15 &&
      p.P[0] === L.seat &&
      (/^(place|aim|reveal)$/.test(p.phase) || (sxE(p) && (!!SX.el || !p.over)))
    );
  } catch (_) {
    return false;
  }
};
const sxRM = matchMedia('(prefers-reduced-motion:reduce)').matches;
function sxOff() {
  if (!SX.el) return;
  document.documentElement.classList.remove('hyxon', 'seaAiming');
  cancelAnimationFrame(SX.raf);
  SX.raf = 0;
  SX.P = [];
  clearInterval(SX.iv);
  try {
    SX.el.remove();
  } catch (error) {
    report(error);
  }
  SX.el = null;
  SX.f = null;
}
const sxB = () => {
  const W = innerWidth,
    H = innerHeight,
    d = Math.round(Math.max(172, Math.min(W > 600 ? 340 : 268, H * 0.3)));
  return { d, b: Math.floor(Math.min(W - 12, H - d - 60 - 60, H * (W > 600 ? 0.53 : 0.6))) };
};

addStyles(`
/* Sea Battle: how the aiming page looks */
html.seaAiming #tvwrap,
html.seaAiming #gm,
html.seaAiming #bighint {
  visibility: hidden !important;
}
#seaAim {
  position: fixed;
  inset: 0;
  z-index: 45;
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  -webkit-user-select: none;
  user-select: none;
  touch-action: none;
  font-family: 'Lavi Display', Fredoka, system-ui, sans-serif;
  color: #2a2d3a;
  background: #1c78c8;
}
#seaAim * {
  box-sizing: border-box;
}
.sxbg {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: linear-gradient(#3fa6ee, #1f7fd0 45%, #1362ae);
}
.sxbg u {
  position: absolute;
  left: -160px;
  right: 0;
  top: -80px;
  bottom: 0;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='80'%3E%3Cg fill='none' stroke='%23fff' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='M12 20q9-9 18 0t18 0' opacity='.24'/%3E%3Cpath d='M92 34q8-8 16 0t16 0' opacity='.18'/%3E%3Cpath d='M44 62q10-9 20 0t20 0' opacity='.2'/%3E%3C/g%3E%3C/svg%3E")
    0 0/160px 80px;
  animation: sewv 16s linear infinite;
}
.sxsky {
  flex: 1 1 60px;
  min-height: calc(60px + env(safe-area-inset-top, 0px));
  max-height: 26vh;
  position: relative;
  background: linear-gradient(#7cc7ff, #d4eeff 78%, #fce6f0);
  overflow: hidden;
  box-shadow: 0 3px 0 rgba(255, 255, 255, 0.55);
}
.sxsky .sun {
  position: absolute;
  right: 9%;
  top: 62%;
  width: 74px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(#fff, #ffe3ef 60%, rgba(255, 227, 239, 0) 72%);
}
.sxsky .cl {
  position: absolute;
  height: 15px;
  border-radius: 99px;
  background: #fff;
  opacity: 0.85;
  animation: sxcl 14s ease-in-out infinite alternate;
}
.sxsky .cl::before {
  content: '';
  position: absolute;
  left: 22%;
  bottom: 4px;
  width: 46%;
  height: 22px;
  border-radius: 99px 99px 60px 60px;
  background: #fff;
}
@keyframes sxcl {
  to {
    transform: translateX(26px);
  }
}
.sxshp {
  position: absolute;
  left: 50%;
  bottom: -7px;
  height: calc(100% - 62px - env(safe-area-inset-top, 0px));
  aspect-ratio: 1.75;
  transform: translateX(-50%);
}
.sxshp.no {
  display: none;
}
.sxshp .bob {
  position: absolute;
  inset: 0;
  animation: sxbob 3.4s ease-in-out infinite alternate;
  transform-origin: 50% 100%;
}
@keyframes sxbob {
  from {
    transform: rotate(-1.4deg) translateY(2px);
  }
  to {
    transform: rotate(1.4deg) translateY(-2px);
  }
}
.sxshp .hull {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 56%;
}
.sxshp .who {
  position: absolute;
  left: 18%;
  bottom: 34%;
  width: 64%;
  height: 78%;
  overflow: hidden;
}
.sxshp.hit .bob {
  animation: sxhit 0.5s ease-out;
}
@keyframes sxhit {
  20% {
    transform: rotate(-7deg);
  }
  50% {
    transform: rotate(6deg);
  }
  80% {
    transform: rotate(-3deg);
  }
}
#seaAim .fig {
  position: absolute;
  inset: 0;
  width: 100% !important;
  height: 100% !important;
  margin: 0 !important;
  display: grid;
  place-items: center;
}
#seaAim .fig img,
#seaAim .fig svg,
#seaAim .fig canvas {
  width: 100% !important;
  height: 100% !important;
  object-fit: contain;
  object-position: 50% 100%;
  max-width: none !important;
}
.sxhud {
  position: absolute;
  left: 62px;
  right: 10px;
  top: calc(9px + env(safe-area-inset-top, 0px));
  z-index: 4;
  display: flex;
  gap: 6px;
}
.sxc {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  height: 46px;
  padding: 0 8px 0 5px;
  border: 0;
  border-radius: 16px;
  background: #fff;
  color: #2a2d3a;
  font: inherit;
  text-align: left;
  box-shadow:
    inset 0 0 0 2px #e3e6f0,
    0 3px 8px rgba(20, 50, 110, 0.2);
}
.sxc.t {
  box-shadow:
    inset 0 0 0 3px var(--pc),
    0 3px 10px rgba(20, 50, 110, 0.28);
}
.sxc.o {
  opacity: 0.6;
}
:root .sxc .av {
  width: 34px !important;
  height: 34px !important;
  flex: none;
  border-radius: 50%;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 0 0 2px var(--pc);
  border: 0 !important;
  display: grid;
}
:root .sxc .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
}
.sxc > div {
  flex: 1;
  min-width: 0;
}
.sxc b {
  display: block;
  font-weight: 600;
  font-size: 15px;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sxc .se-trk {
  flex-wrap: nowrap;
  gap: 0 4px;
  --th: 11px;
  height: 13px;
  overflow: hidden;
}
.sxc .se-trk i svg path {
  fill: #5b6e8c;
}
.sxc .se-trk i.d svg {
  opacity: 0.3;
}
.sxc .se-trk i.d::after {
  height: 3px;
  margin-top: -1px;
  left: -1px;
  right: -1px;
}
.sxhud.m .sxc {
  flex-direction: column;
  height: auto;
  padding: 5px 2px 4px;
  gap: 2px;
}
.sxhud.m .sxc b {
  font-size: 12px;
  text-align: center;
}
.sxhud.m .sxc .se-trk {
  display: none;
}
.sxt {
  flex: none;
  min-width: 58px;
  height: 46px;
  border-radius: 16px;
  background: #2a2d3a;
  color: #fff;
  font-weight: 600;
  font-size: 23px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
.sxt small {
  font-weight: 600;
  font-size: 12px;
  color: #d9dce8;
  line-height: 1.2;
}
.sxt.hot {
  background: #d81f5b;
}
.sxmid {
  flex: none;
  position: relative;
  z-index: 2;
  padding: 8px 0 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.sxb {
  position: relative;
  width: var(--b);
  height: var(--b);
}
.sxb.r {
  animation: sxr 0.34s cubic-bezier(0.2, 0.8, 0.3, 1);
}
.sxb.l {
  animation: sxl 0.34s cubic-bezier(0.2, 0.8, 0.3, 1);
}
@keyframes sxr {
  from {
    transform: translateX(105%);
  }
}
@keyframes sxl {
  from {
    transform: translateX(-105%);
  }
}
.sxb .se-sea {
  width: 100%;
  height: 100%;
  border-radius: 0;
  overflow: visible;
  filter: drop-shadow(0 5px 10px rgba(5, 35, 80, 0.4));
}
#seaAim .sxb .se-lab text {
  fill: #fff;
  font-size: 4.6px;
  font-weight: 600;
  paint-order: stroke;
  stroke: #0e4f92;
  stroke-width: 1px;
  stroke-linejoin: round;
}
.sxb .se-sea > rect:first-of-type {
  stroke: #fff;
  stroke-width: 1.1;
}
.sxb rect[data-a]:active {
  fill: rgba(255, 255, 255, 0.35);
}
#seaAim .sxb .se-lab + path + g {
  filter: brightness(1.5) saturate(0.75) drop-shadow(0 0 0.6px #fff);
}
.sxshp .who .fig {
  height: 190% !important;
}
.sxmine .se-sea > rect:first-of-type {
  stroke: var(--pc);
}
.sxb .drag {
  opacity: 0.95;
}
.sxb .cells rect {
  fill: rgba(140, 255, 190, 0.5);
}
.sxb .cells.bad rect {
  fill: rgba(255, 60, 90, 0.55);
}
.sxm {
  margin: 7px 0 7px;
  max-width: calc(100% - 16px);
  font-weight: 600;
  font-size: 18px;
  line-height: 1.2;
  padding: 6px 18px;
  border-radius: 99px;
  background: #fff;
  box-shadow: 0 3px 8px rgba(5, 35, 80, 0.3);
  text-align: center;
  min-height: 34px;
}
.sxm.hit {
  background: #f2559a;
  color: #fff;
}
.sxm.bad {
  background: #ffe0ea;
  color: #a3154a;
}
.sxm.miss {
  background: #ddf0ff;
}
.sxdk {
  flex: none;
  height: var(--d);
  position: relative;
  z-index: 3;
  background:
    repeating-linear-gradient(90deg, rgba(70, 30, 10, 0.28) 0 2px, transparent 2px 52px),
    linear-gradient(#d79a62, #b9743f 60%, #9c5c2f);
  border-top: 7px solid #f3c894;
  box-shadow:
    0 -4px 0 #8a4f28,
    0 -10px 18px rgba(5, 35, 80, 0.3);
  padding: 0 10px calc(12px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.sxrow {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 14px;
  position: relative;
}
.sxmap {
  position: relative;
  height: calc(100% - 10px);
  aspect-ratio: 1;
  max-width: 46%;
  align-self: flex-end;
  border-radius: 12px;
  background: #fff;
  padding: 5px;
  box-shadow: 0 5px 12px rgba(50, 20, 5, 0.4);
  transform: rotate(-2deg);
}
.sxmap svg {
  width: 100%;
  height: 100%;
  border-radius: 8px;
}
.sxmap em {
  position: absolute;
  left: 50%;
  top: -9px;
  transform: translateX(-50%);
  white-space: nowrap;
  font-style: normal;
  font-weight: 600;
  font-size: 13px;
  line-height: 1;
  padding: 4px 10px;
  border-radius: 99px;
  background: var(--pc);
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}
.sxtip {
  align-self: center;
  flex: 1;
  max-width: 330px;
  background: #fff;
  border-radius: 16px;
  padding: 10px 13px;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.25;
  box-shadow: 0 5px 12px rgba(50, 20, 5, 0.35);
}
.sxtip p {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
.sxtip p + p {
  margin-top: 7px;
}
.sxtip svg {
  width: 25px;
  height: 25px;
  flex: none;
}
.sxme {
  position: relative;
  height: calc(100% + 34px);
  max-height: 260px;
  aspect-ratio: 0.74;
  flex: none;
  max-width: 40%;
}
.sxme::before {
  content: '';
  position: absolute;
  left: 14%;
  right: 14%;
  bottom: -3px;
  height: 9%;
  border-radius: 50%;
  background: rgba(60, 25, 5, 0.35);
}
.sxme.jump {
  animation: sxj 0.3s ease-in-out 4 alternate;
}
@keyframes sxj {
  to {
    transform: translateY(-9%);
  }
}
.sxme.ow {
  animation: sxhit 0.5s ease-out;
}
.sxbt {
  flex: none;
  display: flex;
  gap: 9px;
}
.sxbt button {
  flex: 1;
  height: clamp(50px, 7vh, 66px);
  border: 0;
  border-radius: 99px;
  font:
    600 clamp(19px, 2.7vh, 26px)/1 'Lavi Display',
    Fredoka,
    sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #fff;
  background: linear-gradient(#f2559a, #d93c84);
  box-shadow:
    0 4px 0 #a82a66,
    0 8px 14px rgba(50, 20, 5, 0.35);
  touch-action: manipulation;
}
.sxbt button:active:not(.w) {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #a82a66;
}
.sxbt button.g {
  background: #fff;
  color: #2a2d3a;
  box-shadow:
    0 4px 0 #d9c3b0,
    0 8px 14px rgba(50, 20, 5, 0.35);
}
.sxbt button.w {
  background: #fbefe4;
  color: #6a4630;
  box-shadow: none;
}
.sxbt i {
  width: 0.95em;
  height: 0.95em;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 30%, #8c93ad, #23263a 55%);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.8);
}
.sxbt i.o {
  background: rgba(106, 70, 48, 0.16);
  box-shadow: inset 0 0 0 2px rgba(106, 70, 48, 0.45);
}
.sxfx {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 6;
  pointer-events: none;
}
#seaAim.shk .sxmid,
#seaAim.shk .sxdk {
  animation: sxsh 0.4s linear;
}
@keyframes sxsh {
  20% {
    transform: translate(-7px, 3px);
  }
  40% {
    transform: translate(6px, -4px);
  }
  60% {
    transform: translate(-4px, 2px);
  }
  80% {
    transform: translate(3px, -1px);
  }
}
@media (min-width: 600px) {
  .sxm {
    font-size: 24px;
  }
  .sxhud {
    left: 74px;
  }
  .sxc {
    height: 56px;
  }
  .sxc b {
    font-size: 19px;
  }
  .sxc .se-trk {
    --th: 14px;
    height: 16px;
  }
  .sxt {
    height: 56px;
    font-size: 28px;
    min-width: 76px;
  }
  .sxtip {
    font-size: 21px;
  }
  .sxmap em {
    font-size: 17px;
    top: -13px;
  }
  .sxrow {
    gap: 34px;
  }
  .sxsky {
    max-height: 30vh;
  }
}
@media (max-width: 350px) {
  .sxm {
    font-size: 16px;
    margin: 5px 0;
  }
  .sxtip {
    font-size: 14px;
    padding: 8px 10px;
  }
  .sxmid {
    padding-top: 5px;
  }
}
@media (prefers-reduced-motion: reduce) {
  #seaAim * {
    animation: none !important;
    transition: none !important;
  }
}
`);
// Sea Battle: the aiming page: the sea
function sxOn() {
  if (SX.el && SX.el.isConnected) return;
  sxOff();
  const d = document.createElement('div');
  d.id = 'seaAim';
  d.innerHTML = `<div class="sxbg"><u></u></div><div class="sxsky"><div class="sun"></div><div class="cl" style="left:5%;top:66%;width:74px"></div><div class="cl" style="right:4%;top:78%;width:58px;animation-duration:19s"></div><div class="sxshp"><div class="bob"><div class="who"></div><svg class="hull" viewBox="0 0 350 112" preserveAspectRatio="none"><path d="M4 22 Q175 44 346 22 L312 112 H38Z" fill="var(--pc)"/><path d="M4 22 Q175 44 346 22 L340 40 Q175 62 10 40Z" fill="#fff"/><path d="M28 88 Q175 100 322 88 L312 112 H38Z" fill="rgba(0,0,0,.25)"/><g fill="#23263A" stroke="#fff" stroke-width="4"><circle cx="105" cy="74" r="10"/><circle cx="175" cy="78" r="10"/><circle cx="245" cy="74" r="10"/></g></svg></div></div></div><div class="sxhud"></div><div class="sxmid"><div class="sxb"></div><div class="sxm"></div></div><div class="sxdk"><div class="sxrow"><div class="sxmap"></div><div class="sxtip"></div><div class="sxme"></div></div><div class="sxbt"></div></div><canvas class="sxfx"></canvas>`;
  document.body.appendChild(d);
  SX.el = d;
  SX.k = -1;
  SX.seen = {};
  try {
    ['pout', 'cheer', 'happy'].forEach(m =>
      SX.S.pub.P.slice(0, 3).forEach(s => {
        const i = new Image(),
          q = /src="([^"]+)"/.exec(L.fig(s, m));
        if (q) i.src = q[1].replace(/&amp;/g, '&');
      }),
    );
  } catch (error) {
    report(error);
  }
  d.addEventListener('scroll', () => {
    if (d.scrollTop || d.scrollLeft) d.scrollTop = d.scrollLeft = 0;
  });
  document.documentElement.classList.add('hyxon', 'seaAiming');
  d.querySelector('.sxhud').addEventListener('click', e => {
    const b = e.target.closest('[data-t]');
    if (b && !b.classList.contains('o')) {
      SX.tab = b.dataset.t;
      aimFrame(L.state);
    }
  });
  d.querySelector('.sxbt').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !b.dataset.g) return;
    e.stopPropagation();
    L.g(b.dataset.g);
    L.buzz && L.buzz(b.dataset.g === 'fire' ? [20, 30, 60] : 15);
  });
  const B = d.querySelector('.sxb');
  B.addEventListener('click', e => {
    const r = e.target.closest('rect[data-c]');
    if (!r) return;
    e.stopPropagation();
    L.g('pick', { tg: r.dataset.t, c: +r.dataset.c });
    L.buzz && L.buzz(12);
  });
  /* drag and turn your ships */
  const cell = e => {
    const s = B.querySelector('svg'),
      m = s && s.getScreenCTM();
    if (!m) return null;
    return [(e.clientY - m.f) / m.d / 10, (e.clientX - m.e) / m.a / 10];
  };
  B.addEventListener('pointerdown', e => {
    const S = L.state,
      v = S && S.priv;
    if (!S || S.pub.phase !== 'place' || !v || !v.fleet || v.ready || SX.dr) return;
    const q = cell(e);
    if (!q) return;
    const n = S.pub.n;
    let i = -1,
      bd = 1.2;
    v.fleet.forEach((sh, k) =>
      sh.forEach(c => {
        const dd = Math.max(Math.abs(Math.floor(c / n) + 0.5 - q[0]), Math.abs((c % n) + 0.5 - q[1]));
        if (dd < bd) {
          bd = dd;
          i = k;
        }
      }),
    );
    if (i < 0) return;
    e.preventDefault();
    L.holdPointer(B, e.pointerId);
    const sh = v.fleet[i],
      h = sbHoriz(sh),
      r0 = Math.floor(sh[0] / n),
      c0 = sh[0] % n;
    SX.dr = {
      i,
      id: e.pointerId,
      h,
      l: sh.length,
      n,
      q,
      r0,
      c0,
      r: r0,
      c: c0,
      mv: 0,
      g: Math.max(0, Math.min(sh.length - 1, Math.floor(h ? q[1] - c0 : q[0] - r0))),
      ok: 1,
    };
    L.buzz && L.buzz(8);
    aimFrame(S);
  });
  B.addEventListener('pointermove', e => {
    const D = SX.dr;
    if (!D || e.pointerId !== D.id) return;
    const q = cell(e);
    if (!q) return;
    const dr = q[0] - D.q[0],
      dc = q[1] - D.q[1];
    if (!D.mv && Math.hypot(dr, dc) < 0.35) return;
    D.mv = 1;
    const r = Math.max(0, Math.min(D.n - (D.h ? 1 : D.l), Math.round(D.r0 + dr))),
      c = Math.max(0, Math.min(D.n - (D.h ? D.l : 1), Math.round(D.c0 + dc)));
    D.dr = dr;
    D.dc = dc;
    D.r = r;
    D.c = c;
    D.ok = sxFit(D.i, r, c, D.h);
    sxDrag();
  });
  const up = e => {
    const D = SX.dr;
    if (!D || e.pointerId !== D.id) return;
    SX.dr = null;
    let to = null;
    if (D.mv) {
      if (D.ok) to = [D.r, D.c, D.h];
    } else if (e.type === 'pointerup' && D.l > 1) {
      const h = !D.h;
      for (const g of [D.g, ...Array.from({ length: D.l }, (_, k) => k)]) {
        const r = D.h ? D.r0 - g : D.r0 + D.g,
          c = D.h ? D.c0 + D.g : D.c0 - g;
        if (sxFit(D.i, r, c, h)) {
          to = [r, c, h];
          break;
        }
      }
      if (!to) {
        SX.say = ['No room to turn here', 'bad', Date.now() + 1300];
        L.buzz && L.buzz([15, 40, 15]);
      }
    }
    if (to && (to[0] !== D.r0 || to[1] !== D.c0 || to[2] !== D.h)) {
      L.g('mv', { i: D.i, r: to[0], c: to[1], h: to[2] ? 1 : 0 });
      L.buzz && L.buzz(14);
    } else if (D.mv && !D.ok) {
      SX.say = ['Ships can’t touch', 'bad', Date.now() + 1300];
      L.buzz && L.buzz([15, 40, 15]);
    }
    B.__hk = null;
    aimFrame(L.state);
  };
  B.addEventListener('pointerup', up);
  B.addEventListener('pointercancel', up);
  SX.iv = setInterval(() => {
    try {
      const S = L.state;
      if (!SX.el) return;
      if (!S || S.key !== 'tvsea') sxOff();
      else aimFrame(S);
    } catch (e) {
      console.error('seaAim', e);
      sxOff();
    }
  }, 200);
}

// Sea Battle: the aiming page: aim and fire
const sxCells = (l, r, c, h, n) => Array.from({ length: l }, (_, k) => (h ? r * n + c + k : (r + k) * n + c));
function sxFit(i, r, c, h) {
  const S = L.state,
    n = S.pub.n,
    F = S.priv.fleet,
    l = F[i].length;
  if (r < 0 || c < 0 || r + (h ? 1 : l) > n || c + (h ? l : 1) > n) return false;
  const me = sxCells(l, r, c, h, n);
  return !F.some(
    (sh, k) =>
      k !== i &&
      sh.some(x =>
        me.some(y => Math.abs(Math.floor(x / n) - Math.floor(y / n)) < 2 && Math.abs((x % n) - (y % n)) < 2),
      ),
  );
}
function sxDrag() {
  const D = SX.dr,
    s = SX.el && SX.el.querySelector('.sxb svg');
  if (!D || !s) return;
  let g = s.querySelector('.drag'),
    q = s.querySelector('.cells');
  if (!g) return;
  g.setAttribute('transform', `translate(${(D.dc || 0) * 10} ${(D.dr || 0) * 10}) scale(1)`);
  q.setAttribute('class', 'cells' + (D.ok ? '' : ' bad'));
  q.innerHTML = sxCells(D.l, D.r, D.c, D.h, D.n)
    .map(c => `<rect x="${(c % D.n) * 10 + 0.5}" y="${Math.floor(c / D.n) * 10 + 0.5}" width="9" height="9" rx="2"/>`)
    .join('');
}
function sxPaint(q, h) {
  const e = SX.el.querySelector(q);
  if (e.__hk !== h) {
    e.__hk = h;
    L.paint(e, h);
  }
  return e;
}
/* one light canvas for the cannon balls, splashes, fire and smoke; it only runs while something flies */
const sxAt = (c, n) => {
  const b = SX.el.querySelector('.sxb'),
    w = n * 10,
    k = b.offsetWidth / (w + 8.5),
    x = b.offsetLeft,
    y = b.offsetTop + b.offsetParent.offsetTop + (b.offsetHeight - (w + 8) * k) / 2;
  return [x + (7 + (c % n) * 10 + 5) * k, y + (6.5 + Math.floor(c / n) * 10 + 5) * k, k * 10];
}; // from the layout, so a sliding board gives the right spot
function sxRun() {
  if (SX.raf || !SX.el || sxRM) return;
  let last = 0;
  const step = t => {
    const el = SX.el;
    if (!el) {
      SX.raf = 0;
      return;
    }
    const c = el.querySelector('.sxfx'),
      g = c.getContext('2d'),
      W = innerWidth,
      H = innerHeight,
      D = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(W * D) || c.height !== Math.round(H * D)) {
      c.width = Math.round(W * D);
      c.height = Math.round(H * D);
    }
    g.setTransform(D, 0, 0, D, 0, 0);
    g.clearRect(0, 0, W, H);
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
    last = t;
    SX.P = SX.P.filter(p => {
      p.t += dt;
      const k = p.t / p.d;
      if (k >= 1) return false;
      if (k < 0) return true;
      if (p.y0 != null) {
        const x = p.x0 + (p.x - p.x0) * k,
          gy = p.y0 + (p.y - p.y0) * k,
          a = Math.sin(k * Math.PI) * p.a,
          r = p.r * (1.9 - k * 1.05);
        g.fillStyle = 'rgba(4,30,70,.3)';
        g.beginPath();
        g.ellipse(x + a * 0.16, gy + 5, r, r * 0.6, 0, 0, 7);
        g.fill();
        for (let q = 5; q > 0; q--) {
          const j = Math.max(0, k - q * 0.03),
            X = p.x0 + (p.x - p.x0) * j,
            Y = p.y0 + (p.y - p.y0) * j - Math.sin(j * Math.PI) * p.a;
          g.fillStyle = `rgba(255,255,255,${0.3 - q * 0.05})`;
          g.beginPath();
          g.arc(X, Y, r * (1 - q * 0.1), 0, 7);
          g.fill();
        }
        const G = g.createRadialGradient(x - r * 0.35, gy - a - r * 0.4, r * 0.1, x, gy - a, r);
        G.addColorStop(0, '#A6ADC8');
        G.addColorStop(0.45, '#3A3F5C');
        G.addColorStop(1, '#151828');
        g.fillStyle = G;
        g.beginPath();
        g.arc(x, gy - a, r, 0, 7);
        g.fill();
        return true;
      }
      if (p.ring) {
        g.strokeStyle = `rgba(255,255,255,${(1 - k) * 0.9})`;
        g.lineWidth = p.w * (1 - k) + 0.5;
        g.beginPath();
        g.ellipse(p.x, p.y, p.r * k, p.r * k * 0.8, 0, 0, 7);
        g.stroke();
        return true;
      }
      if (p.word) {
        const s = k < 0.14 ? 0.5 + (k / 0.14) * 0.65 : k < 0.22 ? 1.15 - ((k - 0.14) / 0.08) * 0.15 : 1;
        g.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
        g.save();
        g.translate(p.x, p.y - k * 16);
        g.scale(s, s);
        g.font = `600 ${p.r}px "Lavi Display",Fredoka,sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        g.lineWidth = p.r * 0.24;
        g.strokeStyle = p.sc;
        g.strokeText(p.word, 0, 0);
        g.fillStyle = '#fff';
        g.fillText(p.word, 0, 0);
        g.restore();
        g.globalAlpha = 1;
        return true;
      }
      p.vx *= 1 - p.dr * dt;
      p.vy = p.vy * (1 - p.dr * dt) + p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      g.globalAlpha = p.fade ? Math.min(1, (1 - k) * p.fade) : 1;
      g.fillStyle = p.c;
      g.beginPath();
      g.arc(p.x, p.y, Math.max(0.3, p.r * (1 + p.gr * k)), 0, 7);
      g.fill();
      g.globalAlpha = 1;
      return true;
    });
    if (SX.P.length) SX.raf = requestAnimationFrame(step);
    else {
      SX.raf = 0;
      g.clearRect(0, 0, W, H);
    }
  };
  SX.raf = requestAnimationFrame(step);
}

// Sea Battle: splashes and explosions
const sxR = (a, b) => a + Math.random() * (b - a);
function sxSplash(x, y, u) {
  for (let i = 0; i < 3; i++) SX.P.push({ ring: 1, t: -i * 0.11, d: 0.75, x, y, r: u * (1.5 - i * 0.25), w: 5 });
  for (let i = 0; i < 26; i++) {
    const a = sxR(-2.3, -0.85);
    const v = sxR(3, 8.5) * u;
    SX.P.push({
      t: 0,
      d: sxR(0.45, 0.8),
      x: x + sxR(-0.2, 0.2) * u,
      y,
      vx: Math.cos(a) * v * 0.55,
      vy: Math.sin(a) * v,
      g: 20 * u,
      dr: 0,
      r: sxR(0.05, 0.16) * u,
      gr: -0.5,
      c: i % 3 ? '#fff' : '#BFE6FF',
      fade: 3,
    });
  }
}
function sxBoom(x, y, u, big) {
  const n = big ? 1.35 : 1;
  for (let i = 0; i < 9; i++)
    SX.P.push({
      t: -sxR(0, 0.12),
      d: sxR(0.7, 1.2),
      x: x + sxR(-0.3, 0.3) * u,
      y: y + sxR(-0.3, 0.3) * u,
      vx: sxR(-1, 1) * u,
      vy: sxR(-2.6, -0.8) * u,
      g: 0,
      dr: 1,
      r: sxR(0.24, 0.42) * u * n,
      gr: 1.1,
      c: i % 2 ? '#4A4F63' : '#6D7286',
      fade: 0.75,
    });
  for (let i = 0; i < 12; i++) {
    const a = i * 0.524;
    SX.P.push({
      t: 0,
      d: sxR(0.3, 0.5),
      x,
      y,
      vx: Math.cos(a) * 3.4 * u * n,
      vy: Math.sin(a) * 3.4 * u * n,
      g: 0,
      dr: 4,
      r: sxR(0.3, 0.48) * u * n,
      gr: -0.8,
      c: ['#FF5A2B', '#FF8A2B', '#FFD0A0'][i % 3],
      fade: 2,
    });
  }
  SX.P.push({ t: 0, d: 0.2, x, y, vx: 0, vy: 0, g: 0, dr: 0, r: u * 0.8 * n, gr: 0.5, c: '#FFF6EA', fade: 1.4 });
  for (let i = 0; i < 16; i++) {
    const a = sxR(0, 6.28),
      v = sxR(4, 10) * u;
    SX.P.push({
      t: 0,
      d: sxR(0.35, 0.75),
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 2 * u,
      g: 16 * u,
      dr: 1,
      r: sxR(0.05, 0.11) * u,
      gr: -0.4,
      c: i % 2 ? '#FFB27A' : '#fff',
      fade: 3,
    });
  }
  SX.P.push({ ring: 1, t: 0, d: 0.5, x, y, r: u * 2 * n, w: 7 });
}
function sxShots(S) {
  const p = S.pub,
    R = p.reveal;
  if (p.phase !== 'reveal' || !R) return;
  const t = L.now() - p.rt0,
    me = L.seat;
  R.forEach((o, i) => {
    const at = i * p.shotMs,
      k1 = p.volley + ':' + i,
      k2 = k1 + 'x';
    if (SX.f !== o.t) return;
    if (t >= at - 30 && !SX.seen[k1]) {
      SX.seen[k1] = 1;
      if (t < at + p.shotMs * 0.4 && !sxRM) {
        const [x, y, u] = sxAt(o.c, p.n),
          sky = SX.el.querySelector('.sxshp'),
          mine = o.by === me,
          m = (mine ? SX.el.querySelector('.sxme') : sky).getBoundingClientRect(),
          up = m.width > 0;
        const x0 = up ? m.left + m.width / 2 : innerWidth / 2,
          y0 = mine ? m.top + 10 : up ? m.bottom - 18 : 50;
        SX.P.push({ t: 0, d: Math.max(0.12, (at + p.shotMs * 0.5 - t) / 1000), x0, y0, x, y, a: 70, r: u * 0.3 });
        for (let q = 0; q < 8; q++)
          SX.P.push({
            t: 0,
            d: 0.5,
            x: x0 + sxR(-8, 8),
            y: y0,
            vx: sxR(-40, 40),
            vy: sxR(-60, 10),
            g: 0,
            dr: 2,
            r: sxR(7, 13),
            gr: 0.8,
            c: '#fff',
            fade: 0.8,
          });
        sxRun();
      }
    }
    if (t >= at + p.shotMs * 0.5 && !SX.seen[k2]) {
      SX.seen[k2] = 1;
      if (t < at + p.shotMs * 1.4) {
        const [x, y, u] = sxAt(o.c, p.n),
          w = Math.min(54, innerWidth * 0.13),
          ly = Math.max(y - u * 1.3, 90 + w / 2),
          lx = q => Math.max(q, Math.min(innerWidth - q, x));
        if (o.r) {
          if (o.sunk)
            o.sunk.forEach((c, j) => {
              const [a, b] = sxAt(c, p.n);
              sxBoom(a, b, u, 1);
              if (j) SX.P.slice(-38).forEach(z => (z.t -= j * 0.07));
            });
          else sxBoom(x, y, u);
          SX.P.push({
            word: o.out ? 'FLEET SUNK!' : o.sunk ? 'SUNK!' : 'HIT!',
            t: 0,
            d: o.sunk ? 1.1 : 0.8,
            x: o.out ? innerWidth / 2 : lx(w * 1.6),
            y: ly,
            r: w * (o.out ? 1 : 1.1),
            sc: '#D93C84',
          });
          const e = SX.el;
          e.classList.remove('shk');
          void e.offsetWidth;
          e.classList.add('shk');
          const z = e.querySelector(o.t === me ? '.sxme' : '.sxshp'),
            cl = o.t === me ? 'ow' : 'hit';
          z.classList.remove(cl);
          void z.offsetWidth;
          z.classList.add(cl);
          L.buzz && L.buzz(o.sunk ? [40, 40, 80] : 35);
        } else {
          sxSplash(x, y, u);
          SX.P.push({
            word: o.dup ? 'ALREADY HIT' : 'SPLASH',
            t: 0,
            d: 0.7,
            x: lx(w * 2.1),
            y: ly,
            r: w * 0.72,
            sc: '#1E6CB8',
          });
          L.buzz && L.buzz(8);
        }
        sxRun();
      }
    }
  });
}

// Sea Battle: the aiming page, one frame
function aimFrame(S) {
  const p = S.pub;
  if (!p) return;
  SX.S = S;
  if (!sxOK(p) || (p.over && SX.out === p.gid)) {
    sxOff();
    return;
  }
  sxOn();
  const me = L.seat,
    el = SX.el;
  if (S.priv && S.priv.fleet) SX.pv = [p.gid, S.priv];
  const pv = S.priv && S.priv.fleet ? S.priv : SX.pv && SX.pv[0] === p.gid ? SX.pv[1] : {};
  if (p.over) {
    if (!SX.ot)
      SX.ot = setTimeout(() => {
        SX.ot = 0;
        SX.out = p.gid;
        sxOff();
      }, 1900);
  } else {
    SX.out = null;
    if (SX.ot) {
      clearTimeout(SX.ot);
      SX.ot = 0;
    }
  }
  SN = p.n;
  const V = shown(S),
    R = p.phase === 'reveal' ? p.reveal : null,
    cur = R ? R[Math.max(0, V.cur)] : null,
    half = R && V.cur >= 0 && V.t - V.cur * p.shotMs >= p.shotMs * 0.5,
    E = p.P.filter(s => s !== me),
    live = E.filter(s => !p.out[s]);
  if (!live.includes(SX.tab)) SX.tab = live[0] || E[0];
  const f =
      p.phase === 'place' ? me : R ? cur.t : sxE(p) ? (E.includes(SX.f) ? SX.f : SX.tab) : p.out[me] ? SX.tab : SX.tab,
    rival = f === me ? (cur ? cur.by : SX.tab) : f,
    z = sxB();
  el.style.setProperty('--b', z.b + 'px');
  el.style.setProperty('--d', z.d + 'px');
  el.style.setProperty('--pc', colOf(S, me));
  const secs = p.dl && p.phase !== 'reveal' ? Math.max(0, Math.ceil((p.dl - L.now()) / 1000)) : null;
  sxPaint(
    '.sxhud',
    E.map(
      s =>
        `<button type="button" class="sxc${f === s && E.length > 1 ? ' t' : ''}${p.out[s] ? ' o' : ''}" style="--pc:${colOf(S, s)}" data-t="${s}">${L.av(s)}<div><b>${nm(S, s)}</b>${track(S, s)}</div></button>`,
    ).join('') +
      `<div class="sxt${secs != null && secs <= 5 && p.phase === 'aim' && !pv.locked ? ' hot' : ''}">${(p.phase === 'aim' && !pv.locked) || (p.phase === 'place' && !pv.ready) ? secs : p.volley || 1}<small>${(p.phase === 'aim' && !pv.locked) || (p.phase === 'place' && !pv.ready) ? 'secs' : 'round'}</small></div>`,
  ).classList.toggle('m', E.length > 2);
  const shp = el.querySelector('.sxshp'),
    sh = el.querySelector('.sxsky').clientHeight;
  shp.classList.toggle('no', sh < 116);
  shp.style.setProperty('--pc', colOf(S, rival));
  const wn = p.over && p.over.winner,
    lastHit = cur && half && cur.r,
    moodE = sxE(p)
      ? p.out[rival]
        ? 'pout'
        : 'cheer'
      : lastHit
        ? cur.t === rival
          ? 'pout'
          : cur.by === rival
            ? 'cheer'
            : 'happy'
        : 'happy',
    moodM = sxE(p)
      ? p.out[me]
        ? 'pout'
        : 'cheer'
      : p.out[me]
        ? 'pout'
        : lastHit
          ? cur.t === me
            ? 'pout'
            : cur.by === me
              ? 'cheer'
              : 'happy'
          : 'happy';
  if (sh >= 116) sxPaint('.sxshp .who', L.fig(rival, moodE));
  const mf = sxPaint('.sxme', L.fig(me, moodM));
  mf.classList.toggle('jump', moodM === 'cheer' && (sxE(p) || !!(cur && cur.sunk)));
  const picks = pv.picks || [],
    can = p.phase === 'aim' && !pv.locked && !p.out[me],
    B = el.querySelector('.sxb'),
    own = f === me;
  if (!SX.dr || B.__dk !== SX.dr) {
    const D = SX.dr;
    let fl = own ? pv.fleet || [] : p.fleetEnd ? p.fleetEnd[f] : null,
      fx = '';
    if (D) {
      fx = `<g class="cells"></g><g class="drag">${sbShip(fl[D.i])}</g>`;
      fl = fl.filter((_, i) => i !== D.i);
    }
    const h = sea(S, f, {
      ships: fl,
      labels: true,
      act: can && !own ? 'se-c' : null,
      pins: own ? [] : picks.filter(q => q.t === f && p.phase === 'aim').map(q => ({ c: q.c, col: '#fff' })),
      fx,
    });
    sxPaint('.sxb', h);
    B.__dk = D;
    if (D) sxDrag();
  }
  B.classList.toggle('sxmine', own);
  if (SX.f !== f) {
    const first = SX.f == null;
    SX.f = f;
    if (!first && !sxRM) {
      B.classList.remove('l', 'r');
      void B.offsetWidth;
      B.classList.add(own ? 'l' : 'r');
    }
  }
  let m = '',
    mc = '';
  const left = p.spv - picks.length,
    by = cur && cur.by,
    W = s => (s === me ? 'you' : nm(S, s));
  if (SX.say && SX.say[2] > Date.now() && p.phase === 'place') {
    m = SX.say[0];
    mc = SX.say[1];
  } else if (p.phase === 'place') m = pv.ready ? 'Fleet hidden!' : 'Hide your fleet';
  else if (sxE(p)) {
    m = wn === 'tie' ? 'It’s a tie!' : p.out[me] ? 'Your fleet sank' : 'You won!';
    mc = p.out[me] ? 'bad' : 'hit';
  } else if (p.phase === 'aim')
    m = p.out[me]
      ? 'Your fleet sank'
      : pv.locked
        ? 'Cannons ready...'
        : left === p.spv
          ? `Tap ${p.spv} spots on ${E.length > 1 ? 'any sea' : nm(S, f) + '’s sea'}`
          : left
            ? `Tap ${left} more`
            : 'Ready to fire!';
  else if (cur) {
    const who = by === me ? 'You' : nm(S, by);
    if (!half) m = by === me ? `You fire at ${cellName(cur.c)}` : `${who} fires at ${cellName(cur.c)}`;
    else {
      m = cur.sunk
        ? cur.t === me
          ? `${who} sank your ship!`
          : `${who} sank ${W(cur.t) === 'you' ? 'your' : nm(S, cur.t) + '’s'} ship!`
        : cur.r
          ? cur.t === me
            ? `${who} hit your ship!`
            : 'A hit!'
          : cur.dup
            ? 'Already hit'
            : 'Splash! Only water';
      mc = cur.r ? (cur.t === me ? 'bad' : 'hit') : 'miss';
    }
  }
  sxPaint('.sxm', m).className = 'sxm ' + mc;
  const place = p.phase === 'place',
    mp = el.querySelector('.sxmap'),
    tp = el.querySelector('.sxtip');
  mp.style.display = place ? 'none' : '';
  tp.style.display = place ? '' : 'none';
  if (place)
    sxPaint(
      '.sxtip',
      pv.ready
        ? '<p>Here we go...</p>'
        : `<p><svg viewBox="0 0 24 24" fill="none" stroke="#D93C84" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>Drag a ship to move it</p><p><svg viewBox="0 0 24 24" fill="none" stroke="#D93C84" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5"/></svg>Tap it to turn it</p>`,
    );
  else {
    const o2 = own ? rival : me;
    sxPaint(
      '.sxmap',
      `${sea(S, o2, { ships: o2 === me ? pv.fleet || [] : p.fleetEnd ? p.fleetEnd[o2] : null })}<em>${o2 === me ? `Your fleet: ${afloat(S, me)}` : `${nm(S, o2)}: ${afloat(S, o2)}`}</em>`,
    );
    mp.style.setProperty('--pc', colOf(S, o2));
  }
  sxPaint(
    '.sxbt',
    place
      ? pv.ready
        ? '<button class="w" type="button">Get ready...</button>'
        : '<button class="g" type="button" data-g="shuf">Shuffle</button><button type="button" data-g="ready">Ready</button>'
      : can
        ? `<button type="button" ${picks.length ? 'data-g="fire"' : 'class="w"'}>${Array.from({ length: p.spv }, (_, i) => `<i class="${i < picks.length ? '' : 'o'}"></i>`).join('')}<span>${!picks.length ? 'Pick your shots' : left ? `Fire ${picks.length}` : 'FIRE!'}</span></button>`
        : `<button class="w" type="button">${sxE(p) ? 'Good game!' : R ? 'Shots away!' : 'Waiting...'}</button>`,
  );
  sxShots(S);
}
addEventListener('resize', () => {
  if (SX.S && L.state && L.state.key === 'tvsea') {
    if (SX.el) SX.el.querySelector('.sxb').__hk = null;
    aimFrame(L.state);
  }
});

// Sea Battle: shots at the same time
// the phone while a volley lands: the sea that is under fire, and how each of your own shots went
function volleyPage(S, me, pv) {
  const p = S.pub,
    V = shown(S),
    R = p.reveal || [],
    shot = V.t >= 0 ? R[V.cur] : null,
    landed = shot && V.t - V.cur * p.shotMs >= p.shotMs * 0.5,
    seat = shot ? shot.t : me,
    how = o => (o.sunk ? 'Sunk!' : o.r ? 'Hit!' : o.dup ? 'Already hit' : 'Splash');
  const mine = R.map((o, i) => ({ o, done: V.t >= (i + 0.5) * p.shotMs })).filter(x => x.o.by === me);
  return `<div class="sep sevol"><h1 class="h">${shot ? `${shot.by === me ? 'You fire' : nm(S, shot.by) + ' fires'} at ${seat === me ? 'you' : nm(S, seat)}` : 'Fire!'}</h1>
      ${water(sea(S, seat, { labels: true, ships: seat === me ? pv.fleet : null, pins: shot && !landed ? [{ c: shot.c, col: '#fff' }] : [] }), true)}
      <div class="sesaid ${landed ? (shot.r ? 'hit' : 'miss') : ''}">${shot ? cellName(shot.c) : ''}${landed ? ` <b>${shot.out ? 'Fleet sunk!' : how(shot)}</b>` : ''}</div>
      <div class="sepicks">${mine.map(({ o, done }) => `<span class="${done ? (o.r ? 'hit' : 'miss') : ''}" style="--pc:${colOf(S, o.t)}">${L.av(o.t)}<em>${cellName(o.c)}<small>${done ? how(o) : 'Flying'}</small></em></span>`).join('')}</div>
      ${seat !== me && pv.fleet ? `<div class="semine">${sea(S, me, { ships: pv.fleet })}<span>Your fleet<br>${afloat(S, me)} of ${p.sizes0.length} ships afloat</span></div>` : ''}</div>`;
}

// Sea Battle: the game itself
L.game('tvsea', {
  title: 'Sea Battle',
  hideHost: true,
  noBubble: true,
  noLeadBan: true,
  tv(el, S) {
    try {
      aimFrame(S);
    } catch (e) {
      console.error('seaAim', e);
      sxOff();
    }
    const draw = () => {
      const S2 = L.state;
      if (!S2 || S2.key !== 'tvsea' || !el.isConnected) return false;
      const k = shown(S2);
      const sig =
        S2.v +
        ':' +
        k.cur +
        ':' +
        (k.t != null ? Math.floor((k.t - k.cur * S2.pub.shotMs) / (S2.pub.shotMs * 0.5)) : '') +
        ':' +
        (S2.pub.dl ? Math.ceil((S2.pub.dl - L.now()) / 1000) : '');
      if (el.__sig === sig) return true;
      const coveredSea = SX.el && SX.el.isConnected && !S2.pub.over && el.firstChild;
      if (coveredSea) return true;
      el.__sig = sig;
      paint(el, tvHTML(S2));
      if (S2.pub.phase === 'reveal') SeaShots.start();
      return true;
    };
    draw();
    clearInterval(el.__seT);
    el.__seT = setInterval(() => {
      if (!draw()) clearInterval(el.__seT);
    }, 120);
  },
  ph(el, S) {
    const p = S.pub,
      me = L.seat,
      pv = S.priv || {};
    if (p.over)
      return paint(
        el,
        `<div class="sewait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'Your fleet is the last afloat!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    if (!p.P.includes(me))
      return paint(el, `<div class="sewait"><b>Watch the TV</b><span>Sea Battle is on</span></div>`);
    SN = p.n;
    if (p.phase === 'setup') {
      if (me !== p.P[0])
        return paint(
          el,
          `<div class="sewait">${L.fig(me, 'happy')}<b>Sea Battle</b><span>${nm(S, p.P[0])} picks the sea size and starts.</span></div>`,
        );
      return paint(
        el,
        `<h1 class="h">Sea Battle</h1><p class="hs">Everyone hides a fleet. Each volley you pick 3 shots on anyone's sea. Last fleet afloat wins.</p>
          <div class="seseg" style="margin:14px 0">${[
            [7, 'Quick 7×7'],
            [8, 'Classic 8×8'],
            [10, 'Big 10×10'],
          ]
            .map(([v, t]) => `<button class="${v === p.n ? 'on' : ''}" data-a="se-n" data-v="${v}">${t}</button>`)
            .join('')}</div>
          <p class="hs">${p.P.length < 4 ? '' /* the guess is for a full sofa */ : p.n === 7 ? 'About 10 minutes with 5 players.' : p.n === 8 ? 'About 15 minutes with 5 players.' : 'A long game: 25 minutes or more with 5 players.'}</p><button class="btn pink" data-a="se-go">Start</button>`,
      );
    }
    if (p.phase === 'place') {
      if (!pv.fleet) return paint(el, `<div class="sewait"><b>Getting your fleet…</b></div>`);
      return paint(
        el,
        `<div class="sep"><h1 class="h" style="margin:0">Hide your fleet</h1><p class="hs" style="margin:0">${pv.ready ? 'Hidden! Waiting for everyone else.' : 'Shuffle until you like it. Nobody else can see this.'}</p>${sea(S, me, { ships: pv.fleet, labels: true })}
          <div class="sebtns">${pv.ready ? '' : '<button class="btn ghost" data-a="se-shuf">Shuffle</button><button class="btn pink" data-a="se-ready">Ready</button>'}</div></div>`,
      );
    }
    const out = !!p.out[me],
      rivals = p.P.filter(s => s !== me && !p.out[s]);
    const mine = pv.fleet
      ? `<div class="semine">${sea(S, me, { ships: pv.fleet })}<span>Your fleet<br>${afloat(S, me)} of ${p.sizes0.length} ships afloat</span></div>`
      : '';
    if (out)
      return paint(
        el,
        `<div class="sewait">${L.fig(me, 'sad')}<b>Your fleet sank</b><span>Watch the TV to see who wins.</span></div>${mine}`,
      );
    if (p.phase === 'aim' && !pv.locked) {
      let tab = el.__seTab;
      if (!rivals.includes(tab)) tab = el.__seTab = rivals[0];
      const picks = pv.picks || [],
        left = p.spv - picks.length;
      return paint(
        el,
        `<div class="sep"><div class="sehd2" style="--pc:${colOf(S, me)}"><span>${left ? `Tap ${left} ${left < p.spv ? 'more ' : ''}spot${left === 1 ? '' : 's'}` : 'Ready to fire!'}</span><span class="dots">${Array.from({ length: p.spv }, (_, i) => `<i class="${i < picks.length ? 'on' : ''}"></i>`).join('')}</span></div>
          <div class="setabs">${rivals.map(s => `<button class="${s === tab ? 'on' : ''}" style="--pc:${colOf(S, s)}" data-a="se-tab" data-t="${s}">${L.av(s)}${nm(S, s)} <em>${picks.filter(q => q.t === s).length ? '🎯' + picks.filter(q => q.t === s).length : afloat(S, s) + ' ship' + (afloat(S, s) === 1 ? '' : 's')}</em></button>`).join('')}</div>
          ${water(sea(S, tab, { act: 'se-c', labels: true, pins: picks.filter(q => q.t === tab).map(q => ({ c: q.c, col: '#FFE14D' })) }), true)}
          <button class="btn pink" data-a="se-fire" ${picks.length ? '' : 'disabled'}>${!picks.length ? `Tap ${p.spv} spots on the water` : picks.length < p.spv ? `Fire ${picks.length} now, or tap ${left} more` : 'FIRE!'}</button>${mine}</div>`,
      );
    }
    if (p.phase === 'aim') {
      const waiting = p.P.filter(s => !p.out[s] && !p.locked[s]);
      return paint(
        el,
        `<div class="sep sevol"><h1 class="h">Shots locked in</h1><div class="sepicks">${(pv.picks || []).map(q => `<span style="--pc:${colOf(S, q.t)}">${L.av(q.t)}${cellName(q.c)}</span>`).join('')}</div>
          <p class="hs">Waiting for ${L.andList(waiting.map(s => nm(S, s))) || 'the big guns'}</p>
          <h2>Your fleet <small>${afloat(S, me)} of ${p.sizes0.length} afloat</small></h2>${water(sea(S, me, { ships: pv.fleet, labels: true }), true)}</div>`,
      );
    }
    return paint(el, volleyPage(S, me, pv));
  },
  act(a, b) {
    const d = (b && b.dataset) || {};
    if (a === 'se-n') L.g('n', { v: +d.v });
    if (a === 'se-go') L.g('go');
    if (a === 'se-shuf') {
      L.g('shuf');
      L.buzz && L.buzz(10);
    }
    if (a === 'se-ready') {
      L.g('ready');
      L.buzz && L.buzz(20);
    }
    if (a === 'se-tab') {
      const el = document.getElementById('gm');
      if (el) {
        el.__seTab = d.t;
        el.__hk = null;
        GameViews.tvsea.ph(el, L.state);
      }
    }
    if (a === 'se-c') {
      L.g('pick', { tg: d.t, c: +d.c });
      L.buzz && L.buzz(12);
    }
    if (a === 'se-fire') {
      L.g('fire');
      L.buzz && L.buzz([20, 30, 60]);
    }
  },
});
// phones follow the TV's reveal: repaint while a volley is firing
setInterval(() => {
  const S = L.state;
  if (
    !S ||
    S.key !== 'tvsea' ||
    !S.pub ||
    S.pub.phase !== 'reveal' ||
    document.documentElement.classList.contains('tv')
  )
    return;
  const el = document.getElementById('gm');
  if (el) GameViews.tvsea.ph(el, S);
}, 300);

})();
