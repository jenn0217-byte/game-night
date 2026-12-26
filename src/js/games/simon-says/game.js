/* SIMON SAYS (take turns: play back the pattern, then add one) */
const SM_C = ['#2BD96B', '#FF3B5C', '#FFD60A', '#3D7BFF'],
  SM_P = [1, 1.26, 1.5, 2];
G.simon = {
  title: 'Simon Says',
  blurb: 'Repeat the pattern, then add one. First slip loses.',
  async start() {
    await create(base('simon', { seq: [], turn: me, best: 0 }));
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `Pattern is ${g.seq.length} long`,
  view(g) {
    const opp = other(me),
      can = g.status === 'active' && g.turn === me,
      st = ui.g.sm && ui.g.sm.id === g.id && ui.g.sm.n === g.seq.length ? ui.g.sm : null,
      ph = st ? st.ph : 'ready';
    let cap, note;
    if (g.status === 'done') {
      cap =
        g.winner === me
          ? '<span class="tcap win">You won!</span>'
          : `<span class="tcap lose">${esc(nameOf(g.winner))} won</span>`;
      note = g.slip
        ? `${g.slip.by === me ? 'You' : esc(nameOf(g.slip.by))} slipped at step ${g.slip.at + 1} of ${g.seq.length}`
        : '';
    } else if (!can) {
      cap = `<span class="tcap">${esc(nameOf(opp))}'s turn...</span>`;
      note = `Pattern is ${g.seq.length} long`;
    } else if (!g.seq.length || ph === 'add') {
      cap = `<span class="tcap go">${g.seq.length ? 'Add a color' : 'You start'}</span>`;
      note = g.seq.length ? 'Perfect! Now add one more color' : 'Tap any color to start the pattern';
    } else if (ph === 'ready') {
      cap = '<span class="tcap go">Your turn</span>';
      note = `${nm(opp)} made it ${g.seq.length} long. Watch, then repeat`;
    } else if (ph === 'watch') {
      cap = '<span class="tcap">Watch...</span>';
      note = `${g.seq.length} steps`;
    } else {
      cap = '<span class="tcap go">Repeat it</span>';
      note = `${st.i} of ${g.seq.length}`;
    }
    const live = can && (ph === 'add' || ph === 'rep' || !g.seq.length);
    const pads = [0, 1, 2, 3]
      .map(
        k =>
          `<button class="smp smp${k}" style="--c:${SM_C[k]}" ${live ? `data-act="simon-pad" data-k="${k}"` : 'disabled'} aria-label="Color ${k + 1}"></button>`,
      )
      .join('');
    const foot =
      g.status === 'done'
        ? `<div class="tfoot">${wgAgain(g, '<button class="btn" data-act="simon-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
        : can && g.seq.length && ph === 'ready'
          ? '<div class="tfoot"><button class="btn" data-act="simon-watch">Show me the pattern</button></div>'
          : '';
    return `${head('Simon Says')}<div class="tsc smsc"><div class="thud">${tttAv(me, 'You', '', can, '')}<div class="tmid">${cap}<small class="tnote">${note}</small></div>${tttAv(opp, nm(opp), '', g.status === 'active' && g.turn === opp, '')}</div>
      <div class="smdots" aria-hidden="true">${g.seq.length ? g.seq.map((k, i) => `<i class="${g.status === 'done' || (can && (ph === 'add' || (ph === 'rep' && i < st.i))) ? 'on' : ''}" style="--d:${SM_C[k]}"></i>`).join('') + (ph === 'add' && can ? '<i class="plus">+</i>' : '') : ''}</div>
      <div class="smw"><div class="smb${live ? ' live' : ''}">${pads}<div class="smhub"><b>${g.seq.length}</b><small>${g.seq.length === 1 ? 'step' : 'steps'}</small></div></div></div>${foot}</div>`;
  },
  after(g) {
    wgRmToast(g);
    const sc = document.querySelector('#view .smsc');
    if (!sc) return;
    const vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      top = sc.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    sc.style.height = Math.max(380, Math.floor(vh - top - pb)) + 'px';
    const w = sc.querySelector('.smw'),
      b = sc.querySelector('.smb');
    if (w && b) {
      const r = w.getBoundingClientRect(),
        k = Math.floor(Math.min(r.width - 24, r.height - 16, 420));
      b.style.width = b.style.height = k + 'px';
    }
  },
  flash(k, ms) {
    const el = document.querySelector(`#view .smp${k}`);
    try {
      gnFx('note', { pitch: SM_P[k], vol: 0.8 });
    } catch (e) {
      report(e);
    }
    if (!el) return;
    el.classList.add('lit');
    setTimeout(() => el.classList.remove('lit'), ms || 280);
  },
  async act(a, t, g) {
    if (a === 'simon-start') return this.start();
    if (!g) return;
    if (a === 'simon-again') {
      await wgRematch(g, () => create(base('simon', { seq: [], turn: other(g.by), best: 0 })));
      return;
    }
    if (g.status !== 'active' || g.turn !== me) return;
    if (a === 'simon-watch') {
      ui.g.sm = { id: g.id, n: g.seq.length, ph: 'watch', i: 0 };
      render();
      const gap = Math.max(330, 620 - g.seq.length * 18),
        run = ui.g.sm;
      const here = () => {
        if (ui.g.sm !== run) return false;
        const c = cur();
        if (c && c.id === g.id && document.querySelector('#view .smsc')) return true;
        ui.g.sm = null;
        return false;
      };
      g.seq.forEach((k, i) =>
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
        500 + g.seq.length * gap + 150,
      );
      return;
    }
    if (a !== 'simon-pad') return;
    const k = +t.dataset.k,
      st = ui.g.sm && ui.g.sm.id === g.id && ui.g.sm.n === g.seq.length ? ui.g.sm : null;
    this.flash(k, 200);
    if (!g.seq.length || (st && st.ph === 'add')) {
      ui.g.sm = null;
      try {
        gnImpact('light');
      } catch (e) {
        report(e);
      }
      await upd(g, { seq: [...g.seq, k], turn: other(me), best: Math.max(g.best || 0, g.seq.length + 1) });
      return;
    }
    if (!st || st.ph !== 'rep') return;
    if (g.seq[st.i] !== k) {
      ui.g.sm = null;
      try {
        gnFx('clank');
        gnImpact('heavy');
      } catch (e) {
        report(e);
      }
      await upd(g, { status: 'done', winner: other(me), slip: { by: me, at: st.i } });
      return;
    }
    st.i++;
    if (st.i >= g.seq.length) {
      st.ph = 'add';
      try {
        gnFx('pop');
      } catch (e) {
        report(e);
      }
    }
    render();
  },
};

RULES['simon'] = [
  "Don't slip",
  'Tap Show me the pattern and watch.',
  'Tap it back in the same order.',
  'Then add one more color and pass it over.',
  'First person to get it wrong loses.',
];
