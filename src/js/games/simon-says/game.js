/* SIMON SAYS (take turns: play back the pattern, then add one) */
const SIMON_COLORS = ['#2BD96B', '#FF3B5C', '#FFD60A', '#3D7BFF'],
  SIMON_PITCHES = [1, 1.26, 1.5, 2];
G.simon = {
  title: 'Simon Says',
  blurb: 'Repeat the pattern, then add one. First slip loses.',
  async start() {
    await create(base('simon', { seq: [], turn: me, best: 0 }));
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => `Pattern is ${game.seq.length} long`,
  view(game) {
    const opp = other(me),
      can = game.status === 'active' && game.turn === me,
      state = ui.g.sm && ui.g.sm.id === game.id && ui.g.sm.n === game.seq.length ? ui.g.sm : null,
      phase = state ? state.ph : 'ready';
    let cap, note;
    if (game.status === 'done') {
      cap =
        game.winner === me
          ? '<span class="tcap win">You won!</span>'
          : `<span class="tcap lose">${esc(nameOf(game.winner))} won!</span>`;
      note = game.slip
        ? `${game.slip.by === me ? 'You' : esc(nameOf(game.slip.by))} slipped at step ${game.slip.at + 1} of ${game.seq.length}`
        : '';
    } else if (!can) {
      cap = `<span class="tcap">${esc(nameOf(opp))}'s turn...</span>`;
      note = `Pattern is ${game.seq.length} long`;
    } else if (!game.seq.length || phase === 'add') {
      cap = `<span class="tcap go">${game.seq.length ? 'Add a color' : 'You start'}</span>`;
      note = game.seq.length ? 'Perfect! Now add one more color' : 'Tap any color to start the pattern';
    } else if (phase === 'ready') {
      cap = '<span class="tcap go">Your turn</span>';
      note = `${nameHtml(opp)} made it ${game.seq.length} long. Watch, then repeat`;
    } else if (phase === 'watch') {
      cap = '<span class="tcap">Watch...</span>';
      note = `${game.seq.length} ${game.seq.length === 1 ? 'step' : 'steps'}`;
    } else {
      cap = '<span class="tcap go">Repeat it</span>';
      note = `${state.i} of ${game.seq.length}`;
    }
    const live = can && (phase === 'add' || phase === 'rep' || !game.seq.length);
    const pads = [0, 1, 2, 3]
      .map(
        k =>
          `<button class="smp smp${k}" style="--c:${SIMON_COLORS[k]}" ${live ? `data-act="simon-pad" data-k="${k}"` : 'disabled'} aria-label="Color ${k + 1}" title="Key ${k + 1}"></button>`,
      )
      .join('');
    const foot =
      game.status === 'done'
        ? `<div class="tfoot">${rematchButton(game, '<button class="btn" data-act="simon-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
        : can && game.seq.length && phase === 'ready'
          ? '<div class="tfoot"><button class="btn" data-act="simon-watch" aria-label="Show me the pattern">Show<br>me</button></div>'
          : '';
    return `${head('Simon Says')}<div class="tsc smsc"><div class="thud">${ticTacToePlayerBadge(me, 'You', '', can, '')}<div class="tmid">${cap}<small class="tnote">${note}</small></div>${ticTacToePlayerBadge(opp, nameHtml(opp), '', game.status === 'active' && game.turn === opp, '')}</div>
      <div class="smdots" aria-hidden="true">${game.seq.length ? game.seq.map((k, i) => `<i class="${game.status === 'done' || (can && (phase === 'add' || (phase === 'rep' && i < state.i))) ? 'on' : ''}" style="--d:${SIMON_COLORS[k]}"></i>`).join('') + (phase === 'add' && can ? '<i class="plus">+</i>' : '') : ''}</div>
      <div class="smw"><div class="smb${live ? ' live' : ''}">${pads}<div class="smhub"><b>${game.seq.length}</b><small>${game.seq.length === 1 ? 'step' : 'steps'}</small></div></div></div>${foot}</div>`;
  },
  after(game) {
    this.showEnd(game);
    showRematchToast(game);
    const element = document.querySelector('#view .smsc');
    if (!element) return;
    this.showGlow(); // the page was drawn again under a lit pad
    const viewport = window.visualViewport,
      vh = viewport ? viewport.height : innerHeight,
      top = element.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    element.style.height = Math.max(380, Math.floor(vh - top - pb)) + 'px';
    const w = element.querySelector('.smw'),
      b = element.querySelector('.smb');
    if (w && b) {
      const rect = w.getBoundingClientRect(),
        k = Math.floor(Math.min(rect.width - 24, rect.height - 16, 420));
      b.style.width = b.style.height = k + 'px';
    }
  },
  ending: { id: null, since: 0 },
  /* a slip ends the game: the right pad lights up before anything covers it */
  showEnd(game) {
    const ending = this.ending;
    if (game.status === 'active') {
      ending.id = game.id;
      ending.since = 0;
    } else if (ending.id === game.id && !ending.since) {
      ending.since = performance.now();
      if (game.slip) setTimeout(() => this.flash(game.seq[game.slip.at], 900), 500);
    }
  },
  glow: null, // the lit pad: { k }
  showGlow() {
    for (const pad of document.querySelectorAll('#view .smp'))
      pad.classList.toggle('lit', !!this.glow && pad.classList.contains('smp' + this.glow.k));
  },
  lightPad(k, ms) {
    playEffect('note', { pitch: SIMON_PITCHES[k], vol: 0.8 });
    const glow = (this.glow = { k });
    this.showGlow();
    setTimeout(() => {
      if (this.glow !== glow) return;
      this.glow = null;
      this.showGlow();
    }, ms || 280);
  },
  async act(a, element, game) {
    if (a === 'simon-start') return this.start();
    if (!game) return;
    if (a === 'simon-again') {
      await startRematch(game, () => create(base('simon', { seq: [], turn: other(game.by), best: 0 })));
      return;
    }
    if (game.status !== 'active' || game.turn !== me) return;
    if (a === 'simon-watch') {
      ui.g.sm = { id: game.id, n: game.seq.length, ph: 'watch', i: 0 };
      render();
      const gap = Math.max(330, 620 - game.seq.length * 18),
        run = ui.g.sm;
      const here = () => {
        if (ui.g.sm !== run) return false;
        const c = cur();
        if (c && c.id === game.id && document.querySelector('#view .smsc')) return true;
        ui.g.sm = null;
        return false;
      };
      game.seq.forEach((k, i) =>
        setTimeout(
          () => {
            if (here()) this.flash(k, gap * 0.6);
          },
          500 + i * gap,
        ),
      );
      setTimeout(
        () => {
          if (here()) {
            run.ph = 'rep';
            render();
          }
        },
        500 + game.seq.length * gap + 150,
      );
      return;
    }
    if (a !== 'simon-pad') return;
    const k = +element.dataset.k,
      state = ui.g.sm && ui.g.sm.id === game.id && ui.g.sm.n === game.seq.length ? ui.g.sm : null;
    this.flash(k, 200);
    if (!game.seq.length || (state && state.ph === 'add')) {
      ui.g.sm = null;
      hitFeel('light');
      await upd(game, { seq: [...game.seq, k], turn: other(me), best: Math.max(game.best || 0, game.seq.length + 1) });
      return;
    }
    if (!state || state.ph !== 'rep') return;
    if (game.seq[state.i] !== k) {
      ui.g.sm = null;
      playEffect('clank');
      hitFeel('heavy');
      await upd(game, { status: 'done', winner: other(me), slip: { by: me, at: state.i } });
      return;
    }
    state.i++;
    if (state.i >= game.seq.length) {
      state.ph = 'add';
      playEffect('pop');
    }
    render();
  },
};

/* A pad answers the moment a finger lands on it, not when it lifts; the click that follows is dropped. */
(() => {
  let pressed = -1000;
  const padOf = event => event.target.closest && event.target.closest('#view [data-act="simon-pad"]');
  document.addEventListener('pointerdown', event => {
    const pad = event.button ? null : padOf(event),
      game = pad && cur();
    if (!game || game.type !== 'simon') return;
    pressed = event.timeStamp;
    G.simon.act('simon-pad', pad, game);
  });
  document.addEventListener(
    'click',
    event => {
      // a click made by a keyboard or a reader has detail 0 and still counts
      if (!event.detail || event.timeStamp - pressed > 1500 || !event.target.closest?.('#view .smb')) return;
      event.stopPropagation();
      event.preventDefault();
    },
    true,
  );
})();

RULES['simon'] = [
  "Don't slip",
  'Tap Show me and watch the pattern.',
  'Tap it back in the same order.',
  'Then add one more color and pass it over.',
  'First person to get it wrong loses.',
];
holdResultCard('simon', game => {
  const { id, since } = G.simon.ending;
  return id === game.id && !!document.querySelector('#view .smsc') && (!since || performance.now() - since < 1800);
});
