/* Retro Soccer: the season, the cup and the records */
const SVS = LSJ('gn-rs-season', () => null);
const SVnew = () => {
  const kit = KITK.get().k,
    ts = [{ name: nameOf(me) === 'Jen' || !nameOf(me) ? 'Tampa Bay' : nameOf(me) + ' FC', kit, str: 3 }].concat(
      TEAMS.map(a => ({ name: a[0], kit: a[1] === kit ? (kit + 2) % KITS.length : a[1], str: a[2] })),
    );
  const n = ts.length,
    ids = ts.map((_, i) => i),
    wk = [];
  for (let r = 0; r < n - 1; r++) {
    const pr = [];
    for (let i = 0; i < n / 2; i++) {
      const a = ids[i],
        b = ids[n - 1 - i];
      pr.push(r % 2 ? [b, a] : [a, b]);
    }
    wk.push(pr);
    ids.splice(1, 0, ids.pop());
  }
  return {
    yr: 1,
    ts,
    wk,
    w: 0,
    tab: ts.map(() => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 })),
    last: null,
    champ: null,
  };
};
const tbl = SV =>
  SV.tab
    .map((r, i) => Object.assign({ i, pts: r.w * 3 + r.d, gd: r.gf - r.ga }, r))
    .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
const simG = (a, b, r) => {
  const g = s => {
    let n = 0;
    const lam = 1.15 + 0.28 * s;
    for (let i = 0; i < 8; i++) if (r() < lam / 8) n++;
    return n;
  };
  return [g(a.str - b.str), g(b.str - a.str)];
};
function SVafter(SV, my, op) {
  const pr = SV.wk[SV.w],
    mine = pr.find(p => p[0] === 0 || p[1] === 0);
  pr.forEach(p => {
    let a, b;
    if (p === mine) {
      [a, b] = p[0] === 0 ? [my, op] : [op, my];
    } else [a, b] = simG(SV.ts[p[0]], SV.ts[p[1]], Math.random);
    const A = SV.tab[p[0]],
      B = SV.tab[p[1]];
    A.p++;
    B.p++;
    A.gf += a;
    A.ga += b;
    B.gf += b;
    B.ga += a;
    if (a > b) {
      A.w++;
      B.l++;
    } else if (b > a) {
      B.w++;
      A.l++;
    } else {
      A.d++;
      B.d++;
    }
  });
  SV.last = { my, op, vs: SV.ts[mine[0] === 0 ? mine[1] : mine[0]].name };
  SV.w++;
  if (SV.w >= SV.wk.length) {
    const t = tbl(SV);
    SV.pos = t.findIndex(r => r.i === 0) + 1;
    SV.lg = t[0].i === 0 ? 1 : 0;
    if (SV.pos <= 2) {
      SV.cup = { op: t[SV.pos === 1 ? 1 : 0].i };
    } else SV.champ = 0;
  }
}
function SVcup(SV, my, op, pw) {
  SV.last = { my, op, vs: SV.ts[SV.cup.op].name, cup: 1 };
  SV.champ = pw === 0 ? 1 : 0;
  SV.cup = null;
}
const RSUI = { pick: null };
const kitSw = (cur, act) =>
  `<div class="qbsw">${KITS.map((k, i) => `<button class="${i === cur ? 'on' : ''}" style="background:linear-gradient(90deg,${k[0]} 60%,${k[1]} 60%)" data-act="${act}" data-k="${i}" aria-label="Kit ${i + 1}"></button>`).join('')}</div>`;
const wxChips = () =>
  `<div class="qbsw" style="gap:6px">${['random', 'clear', 'rain', 'snow', 'night'].map(w => `<button class="${WXK.get().w === w ? 'on' : ''}" style="width:auto;height:auto;border-radius:12px;padding:5px 9px;font:800 .72rem var(--body);background:#fff" data-act="soccer-wx" data-w="${w}">${{ random: '🎲', clear: '☀️', rain: '🌧️', snow: '❄️', night: '🌙' }[w]} ${w}</button>`).join('')}</div>`;
function seasonHTML() {
  let SV = SVS.get();
  if (!SV) {
    SV = SVnew();
    SVS.set(SV);
  }
  const t = tbl(SV),
    me0 = SV.ts[0];
  let h = `<div class="qbs"><img src="${RSART.goal}" alt="" style="width:102px;height:80px;image-rendering:pixelated;align-self:center"><h3>${esc(me0.name)} · Season ${SV.yr}</h3>`;
  if (SV.last)
    h += `<div class="qbbox"><small>Last match</small><b>${esc(me0.name)} ${SV.last.my} - ${SV.last.op} ${esc(SV.last.vs)}</b></div>`;
  if (SV.cup) {
    const o = SV.ts[SV.cup.op];
    h += `<div class="qbbox"><img src="${RSART.trophy}" alt="" style="width:48px;height:56px;image-rendering:pixelated;border-radius:8px;align-self:center"><small>Cup final${SV.lg ? ' · league champions!' : ''}</small><b>vs ${esc(o.name)}</b><span>Win it and the season is yours. A draw goes to penalties.</span><button class="btn arcplay" data-act="soccer-sgo">▶ Play the final</button></div>`;
  } else if (SV.w < SV.wk.length) {
    const p = SV.wk[SV.w].find(p => p[0] === 0 || p[1] === 0),
      o = SV.ts[p[0] === 0 ? p[1] : p[0]];
    h += `<div class="qbbox"><small>Week ${SV.w + 1} of ${SV.wk.length}</small><b>vs ${esc(o.name)}</b><span>Strength ${'★'.repeat(o.str)}${'☆'.repeat(5 - o.str)}</span><button class="btn arcplay" data-act="soccer-sgo">▶ Play match</button></div>`;
  } else
    h += `<div class="qbbox"><small>Season over</small>${SV.champ ? `<img src="${RSART.trophy}" alt="" style="width:72px;height:84px;image-rendering:pixelated;border-radius:10px;align-self:center">` : ''}<b>${SV.champ ? 'Cup winners!' : SV.pos <= 2 ? 'Lost the final' : `Finished ${SV.pos}${['st', 'nd', 'rd'][SV.pos - 1] || 'th'}`}</b><span>${SV.lg ? 'League champions too.' : `League: ${SV.pos}${['st', 'nd', 'rd'][SV.pos - 1] || 'th'}`}</span><button class="btn arcplay" data-act="soccer-snext">▶ Next season</button></div>`;
  h += `<div class="qbbox"><small>Table</small><div style="font:700 .78rem var(--body);display:grid;grid-template-columns:1.4em 1fr 2em 2.4em 2.2em;gap:2px 6px">${t.map((r, i) => `<span>${i + 1}</span><span style="${r.i === 0 ? 'color:#1E2233;font-weight:900' : ''}">${esc(SV.ts[r.i].name)}</span><span>${r.p}</span><span>${r.gd > 0 ? '+' : ''}${r.gd}</span><b style="font-size:.85rem">${r.pts}</b>`).join('')}</div></div>`;
  h += `<div class="qbbox"><small>Weather</small>${wxChips()}<small style="margin-top:6px">Your kit</small>${kitSw(SV.ts[0].kit, 'soccer-skit')}</div><button class="btn ghost" data-act="soccer-back">← Back</button></div>`;
  return h;
}
function recLine() {
  const R = RECK.get(),
    a = [];
  if (R.win) a.push(`biggest win by ${R.win}`);
  if (R.far) a.push(`longest goal ${R.far} m`);
  if (R.gf) a.push(`most goals ${R.gf}`);
  if (R.cs) a.push(`clean sheets ${R.cs}`);
  return a.length ? `<div class="qbbox"><small>Your records</small><span>${a.join(' · ')}</span></div>` : '';
}
