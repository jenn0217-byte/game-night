/* ROCK PAPER SCISSORS (best of 5: first to 3; both pick in secret, then the characters throw) */
const RPS_EMOJI = { r: '✊', p: '✋', s: '✌️' },
  RPS_NAMES = { r: 'Rock', p: 'Paper', s: 'Scissors' },
  RPS_PICTURES = new Proxy(
    {},
    {
      get: (_, k) => {
        const u = (window.GameArt || {})['rps_' + { r: 'rock', p: 'paper', s: 'scissors' }[k]];
        return u ? `<img src="${u}" alt="" draggable="false">` : RPS_EMOJI[k];
      },
    },
  ),
  RPS_BEAT = { r: 's', p: 'r', s: 'p' };
function rpsResolve(game) {
  const a = game.pkp1,
    b = game.pkp2;
  if (!a || !b || game.status !== 'active') return null;
  const w = a === b ? 'tie' : RPS_BEAT[a] === b ? 'p1' : 'p2';
  const sc = { p1: (game.sc || {}).p1 || 0, p2: (game.sc || {}).p2 || 0 };
  if (w !== 'tie') sc[w]++;
  const hist = [...(game.hist || []), { a, b, w }];
  const patch = { hist, sc, pkp1: '', pkp2: '', rn: (game.rn || 1) + 1 };
  if (sc.p1 >= 3 || sc.p2 >= 3) {
    patch.status = 'done';
    patch.winner = sc.p1 >= 3 ? 'p1' : 'p2';
  }
  return patch;
}
/* the hands shake, show and lie there for a moment before anybody has won */
holdResultCard('rps', () => Date.now() - (ui.g.rpsAnim || 0) < 1900);
G.rps = {
  title: 'Rock Paper Scissors',
  blurb: 'Pick in secret, then shoot! First to 3 wins.',
  async start() {
    await create(base('rps', { pkp1: '', pkp2: '', sc: { p1: 0, p2: 0 }, hist: [], rn: 1 }));
  },
  myMove: game => game.status === 'active' && !game['pk' + me],
  sub: game => `${nameOf('p1')} ${(game.sc || {}).p1 || 0} · ${nameOf('p2')} ${(game.sc || {}).p2 || 0}`,
  view(game) {
    const opp = other(me),
      score = game.sc || { p1: 0, p2: 0 },
      mine = game['pk' + me],
      theirs = game['pk' + opp],
      hist = game.hist || [],
      last = hist[hist.length - 1];
    const seen = ui.g.rpsSeen && ui.g.rpsSeen.id === game.id ? ui.g.rpsSeen.n : hist.length;
    const fresh = hist.length > seen;
    ui.g.rpsSeen = { id: game.id, n: hist.length };
    if (fresh) ui.g.rpsAnim = Date.now();
    const since = Date.now() - (ui.g.rpsAnim || 0),
      shaking = since < 900; // both fists shake, then the hands show; drawn again meanwhile it goes on where it was
    const show =
      last && (fresh || Date.now() - (ui.g.rpsAnim || 0) < 3600 || game.status === 'done' || (!mine && !theirs));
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
      `<div class="rpsfig ${p === me ? 'me' : 'op'}">${CH.full(p, mood(p)).replace('<svg ', `<svg class="chm-${mood(p)}" `)}${show && last ? `<span class="rpshand${shaking ? ' shoot' : ''}"><span class="rpsopen">${RPS_PICTURES[pickOf(p)]}</span>${shaking ? `<i class="rpsfist">${RPS_PICTURES.r}</i>` : ''}</span>` : ''}<b>${p === me ? 'You' : esc(nameOf(p))}</b></div>`;
    let cap;
    if (game.status === 'done')
      cap =
        game.winner === me
          ? '<span class="tcap win">You won!</span>'
          : `<span class="tcap lose">${esc(nameOf(game.winner))} won!</span>`;
    else if (!mine) cap = '<span class="tcap go">Pick your throw</span>';
    else cap = `<span class="tcap">${theirs ? 'Both locked in' : 'Waiting for ' + esc(nameOf(opp)) + '...'}</span>`;
    const res =
      show && last
        ? last.w === 'tie'
          ? `Tie! Both threw ${RPS_NAMES[last.a]}`
          : `${RPS_NAMES[last.w === 'p1' ? last.a : last.b]} beats ${RPS_NAMES[last.w === 'p1' ? last.b : last.a]}. ${last.w === me ? 'Point to you!' : esc(nameOf(last.w)) + ' gets the point'}`
        : `Round ${game.rn || 1} · first to 3`;
    const pips = p =>
      `<span class="tpips ${p}">${[0, 1, 2].map(i => `<i class="${i < (score[p] || 0) ? 'on' : ''}"></i>`).join('')}</span>`;
    const btns =
      game.status === 'active'
        ? mine
          ? `<div class="rpslock">Locked in: <b>${RPS_PICTURES[mine]} ${RPS_NAMES[mine]}</b><span>${theirs ? 'Revealing…' : esc(nameOf(opp)) + ' hasn’t picked yet'}</span></div>`
          : `<div class="rpsbtns">${['r', 'p', 's'].map(k => `<button class="rpsb" data-act="rps-pick" data-k="${k}"><span>${RPS_PICTURES[k]}</span><b>${RPS_NAMES[k]}</b></button>`).join('')}</div>`
        : `<div class="tfoot">${rematchButton(game, '<button class="btn" data-act="rps-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`;
    const theirState =
      game.status === 'active' ? `<span class="rpsst">${theirs ? '✓ picked' : 'thinking…'}</span>` : '';
    return `${head('Rock Paper Scissors')}<div class="tsc rpssc${shaking ? ' telling' : ''}" style="--since:${shaking ? since : 0}ms">
      <div class="thud">${ticTacToePlayerBadge(me, 'You', '', game.status === 'active' && !mine, pips(me))}<div class="tmid">${cap}<small class="tnote">${res}</small></div>${ticTacToePlayerBadge(opp, nameHtml(opp), '', game.status === 'active' && !theirs, pips(opp) + theirState)}</div>
      <div class="rpsstage">${fig(me)}<span class="rpsvs">VS</span>${fig(opp)}</div>${btns}</div>`;
  },
  after(game) {
    showRematchToast(game);
    {
      const element = document.querySelector('#view .tsc.rpssc');
      if (element) {
        const viewport = window.visualViewport,
          vh = viewport ? viewport.height : innerHeight,
          top = element.getBoundingClientRect().top,
          pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
        element.style.minHeight = Math.max(300, Math.floor(vh - top - pb)) + 'px';
      }
    }
    /* both picks are in: either phone writes the same result */
    const p = rpsResolve(game);
    if (p && !ui.g.rpsBusy) {
      ui.g.rpsBusy = 1;
      {
        const u = ui.g;
        store.update(game.id, p).finally(() => {
          u.rpsBusy = 0;
          // look again: both may have picked meanwhile
          const c = cur();
          if (c && c.id === game.id && rpsResolve(c)) render();
        });
      }
    }
    if (document.querySelector('.rpshand.shoot') && ui.g.rpsHeard !== ui.g.rpsAnim) {
      ui.g.rpsHeard = ui.g.rpsAnim;
      playEffect('whoosh', { vol: 0.5 });
      setTimeout(() => {
        playEffect('clack');
        const h = (game.hist || []).slice(-1)[0];
        if (h && h.w === me) hitFeel('light');
      }, 420);
    }
  },
  async act(a, element, game) {
    if (a === 'rps-start' || a === 'rps-again') {
      if (game && a === 'rps-again') {
        await startRematch(game, () => this.start());
        return;
      }
      return this.start();
    }
    if (!game || game.status !== 'active') return;
    if (a === 'rps-pick' && !game['pk' + me]) {
      playEffect('pop');
      await store.update(game.id, { ['pk' + me]: element.dataset.k });
    }
  },
};
