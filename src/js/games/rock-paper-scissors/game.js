/* ROCK PAPER SCISSORS (best of 5: first to 3; both pick in secret, then the characters throw) */
const RPS_E0 = { r: '✊', p: '✋', s: '✌️' },
  RPS_N = { r: 'Rock', p: 'Paper', s: 'Scissors' },
  RPS_E = new Proxy(
    {},
    {
      get: (_, k) => {
        const u = (window.GNART || {})['rps_' + { r: 'rock', p: 'paper', s: 'scissors' }[k]];
        return u ? `<img src="${u}" alt="" draggable="false">` : RPS_E0[k];
      },
    },
  ),
  RPS_BEAT = { r: 's', p: 'r', s: 'p' };
function rpsResolve(g) {
  const a = g.pkp1,
    b = g.pkp2;
  if (!a || !b || g.status !== 'active') return null;
  const w = a === b ? 'tie' : RPS_BEAT[a] === b ? 'p1' : 'p2';
  const sc = { p1: (g.sc || {}).p1 || 0, p2: (g.sc || {}).p2 || 0 };
  if (w !== 'tie') sc[w]++;
  const hist = [...(g.hist || []), { a, b, w }];
  const patch = { hist, sc, pkp1: '', pkp2: '', rn: (g.rn || 1) + 1 };
  if (sc.p1 >= 3 || sc.p2 >= 3) {
    patch.status = 'done';
    patch.winner = sc.p1 >= 3 ? 'p1' : 'p2';
  }
  return patch;
}
G.rps = {
  title: 'Rock Paper Scissors',
  blurb: 'Pick in secret, then shoot! First to 3 wins.',
  async start() {
    await create(base('rps', { pkp1: '', pkp2: '', sc: { p1: 0, p2: 0 }, hist: [], rn: 1 }));
  },
  myMove: g => g.status === 'active' && !g['pk' + me],
  sub: g => `${nameOf('p1')} ${(g.sc || {}).p1 || 0} · ${nameOf('p2')} ${(g.sc || {}).p2 || 0}`,
  view(g) {
    const opp = other(me),
      sc = g.sc || { p1: 0, p2: 0 },
      mine = g['pk' + me],
      theirs = g['pk' + opp],
      hist = g.hist || [],
      last = hist[hist.length - 1];
    const seen = ui.g.rpsSeen && ui.g.rpsSeen.id === g.id ? ui.g.rpsSeen.n : hist.length;
    const fresh = hist.length > seen;
    ui.g.rpsSeen = { id: g.id, n: hist.length };
    if (fresh) ui.g.rpsAnim = Date.now();
    const show =
      last && (fresh || Date.now() - (ui.g.rpsAnim || 0) < 3600 || g.status === 'done' || (!mine && !theirs));
    const pickOf = p => (last ? (p === 'p1' ? last.a : last.b) : null);
    const mood = p =>
      !show || !last
        ? 'happy'
        : last.w === 'tie'
          ? 'shocked'
          : last.w === p
            ? CH.get(p).win || 'cheer'
            : CH.get(p).lose || 'pout';
    const fig = p =>
      `<div class="rpsfig ${p === me ? 'me' : 'op'}">${CH.full(p, mood(p)).replace('<svg ', `<svg class="chm-${mood(p)}" `)}${show && last ? `<span class="rpshand${fresh ? ' shoot' : ''}">${RPS_E[pickOf(p)]}</span>` : ''}<b>${p === me ? 'You' : esc(nameOf(p))}</b></div>`;
    let cap;
    if (g.status === 'done')
      cap =
        g.winner === me
          ? '<span class="tcap win">You won!</span>'
          : `<span class="tcap lose">${esc(nameOf(g.winner))} won</span>`;
    else if (!mine) cap = '<span class="tcap go">Pick your throw</span>';
    else cap = `<span class="tcap">${theirs ? 'Both locked in' : 'Waiting for ' + esc(nameOf(opp)) + '...'}</span>`;
    const res =
      show && last
        ? last.w === 'tie'
          ? `Tie! Both threw ${RPS_N[last.a]}`
          : `${RPS_N[last.w === 'p1' ? last.a : last.b]} beats ${RPS_N[last.w === 'p1' ? last.b : last.a]}. ${last.w === me ? 'Point to you!' : esc(nameOf(last.w)) + ' gets the point'}`
        : `Round ${g.rn || 1} · first to 3`;
    const pips = p =>
      `<span class="tpips ${p}">${[0, 1, 2].map(i => `<i class="${i < (sc[p] || 0) ? 'on' : ''}"></i>`).join('')}</span>`;
    const btns =
      g.status === 'active'
        ? mine
          ? `<div class="rpslock">Locked in: <b>${RPS_E[mine]} ${RPS_N[mine]}</b><span>${theirs ? 'Revealing…' : esc(nameOf(opp)) + ' hasn’t picked yet'}</span></div>`
          : `<div class="rpsbtns">${['r', 'p', 's'].map(k => `<button class="rpsb" data-act="rps-pick" data-k="${k}"><span>${RPS_E[k]}</span><b>${RPS_N[k]}</b></button>`).join('')}</div>`
        : `<div class="tfoot">${wgAgain(g, '<button class="btn" data-act="rps-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`;
    const theirState = g.status === 'active' ? `<span class="rpsst">${theirs ? '✓ picked' : 'thinking…'}</span>` : '';
    return `${head('Rock Paper Scissors')}<div class="tsc rpssc">
      <div class="thud">${tttAv(me, 'You', '', g.status === 'active' && !mine, pips(me))}<div class="tmid">${cap}<small class="tnote">${res}</small></div>${tttAv(opp, nm(opp), '', g.status === 'active' && !theirs, pips(opp) + theirState)}</div>
      <div class="rpsstage">${fig(me)}<span class="rpsvs">VS</span>${fig(opp)}</div>${btns}</div>`;
  },
  after(g) {
    wgRmToast(g);
    {
      const sc = document.querySelector('#view .tsc.rpssc');
      if (sc) {
        const vv = window.visualViewport,
          vh = vv ? vv.height : innerHeight,
          top = sc.getBoundingClientRect().top,
          pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
        sc.style.minHeight = Math.max(300, Math.floor(vh - top - pb)) + 'px';
      }
    }
    /* both picks are in: either phone writes the same result */
    const p = rpsResolve(g);
    if (p && !ui.g.rpsBusy) {
      ui.g.rpsBusy = 1;
      {
        const u = ui.g;
        store.update(g.id, p).finally(() => {
          u.rpsBusy = 0;
          /* look again: both may have picked meanwhile */ const c = cur();
          if (c && c.id === g.id && rpsResolve(c)) render();
        });
      }
    }
    if (document.querySelector('.rpshand.shoot')) {
      try {
        gnFx('whoosh', { vol: 0.5 });
        setTimeout(() => {
          gnFx('clack');
          const h = (g.hist || []).slice(-1)[0];
          if (h && h.w === me) gnImpact('light');
        }, 420);
      } catch (e) {
        report(e);
      }
    }
  },
  async act(a, t, g) {
    if (a === 'rps-start' || a === 'rps-again') {
      if (g && a === 'rps-again') {
        await wgRematch(g, () => this.start());
        return;
      }
      return this.start();
    }
    if (!g || g.status !== 'active') return;
    if (a === 'rps-pick' && !g['pk' + me]) {
      try {
        gnFx('pop');
      } catch (e) {
        report(e);
      }
      await store.update(g.id, { ['pk' + me]: t.dataset.k });
    }
  },
};
