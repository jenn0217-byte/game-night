/* BINGO (each has a card, take turns calling two balls, daub, first to the pattern calls BINGO) */
const BG_PAT = {
  line: { n: 'Any line', d: 'A full row, column or diagonal' },
  corners: { n: 'Four corners', d: 'All four corner squares' },
  x: { n: 'Big X', d: 'Both diagonals' },
  full: { n: 'Blackout', d: 'Every square on the card' },
};
const BG_COL = ['#FF3B5C', '#FF9F1C', '#2BB673', '#1F8BFF', '#9B5CFF'],
  BG_L = 'BINGO';
const bgLetter = n => BG_L[Math.floor((n - 1) / 15)];
function bgCard() {
  const c = [];
  for (let col = 0; col < 5; col++) {
    const pool = [];
    for (let n = col * 15 + 1; n <= col * 15 + 15; n++) pool.push(n);
    const sp = shuffle(pool) || pool;
    for (let r = 0; r < 5; r++) c[r * 5 + col] = sp[r];
  }
  c[12] = 0;
  return c;
}
function bgLines(pat) {
  const L = [];
  if (pat === 'corners') return [[0, 4, 20, 24]];
  if (pat === 'x') return [[0, 6, 12, 18, 24, 4, 8, 16, 20]];
  if (pat === 'full') return [[...Array(25).keys()]];
  for (let r = 0; r < 5; r++) L.push([0, 1, 2, 3, 4].map(c => r * 5 + c));
  for (let c = 0; c < 5; c++) L.push([0, 1, 2, 3, 4].map(r => r * 5 + c));
  L.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
  return L;
}
function bgDaub(g, p) {
  const s = g['d' + p] || '';
  return i => i === 12 || s[i] === '1';
}
function bgCalled(g) {
  return new Set(g.balls || []);
}
/* how close: fewest squares still needed for any line, counting only called-and-daubed squares as done */
function bgNeed(g, p, daubOnly) {
  const card = g.cards[p],
    cl = bgCalled(g),
    dd = bgDaub(g, p);
  let best = 99;
  for (const l of bgLines(g.pat)) {
    let n = 0;
    for (const i of l) {
      const ok = i === 12 || (daubOnly ? dd(i) && cl.has(card[i]) : cl.has(card[i]));
      if (!ok) n++;
    }
    best = Math.min(best, n);
  }
  return best;
}
function bgAuto() {
  try {
    return localStorage.getItem('gn-bingo-auto') === '1';
  } catch (_) {
    return false;
  }
}
G.bingo = {
  title: 'Bingo',
  blurb: 'Your own card. Take turns calling balls. First to shout BINGO wins.',
  modal() {
    const o = ui.opt.bingo || (ui.opt.bingo = { pat: 'line' });
    return `<h2>New Bingo</h2><div class="field"><span class="lbl">Win with</span>${optChips(
      'bingo',
      'pat',
      Object.entries(BG_PAT).map(([k, v]) => [k, v.n]),
      o.pat,
    )}</div><p class="sub">${BG_PAT[o.pat].d}. You each get your own card and take turns calling two balls. Daub your numbers, then tap BINGO.</p>${startRow('bingo')}`;
  },
  async start() {
    const o = ui.opt.bingo || { pat: 'line' };
    const deck = shuffle([...Array(75).keys()].map(i => i + 1));
    await create(
      base('bingo', {
        pat: o.pat || 'line',
        cards: { p1: bgCard(), p2: bgCard() },
        deck,
        balls: [],
        turn: me,
        dp1: '',
        dp2: '',
      }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `${(g.balls || []).length} balls called · ${BG_PAT[g.pat].n}`,
  view(g) {
    const can = g.status === 'active' && g.turn === me,
      opp = other(me),
      card = g.cards[me],
      cl = bgCalled(g),
      dd = bgDaub(g, me),
      auto = bgAuto(),
      balls = g.balls || [];
    const needMe = bgNeed(g, me, true),
      needOpp = bgNeed(g, opp, true),
      ready = g.status === 'active' && needMe === 0;
    const lines = bgLines(g.pat),
      nearSet = new Set();
    if (g.status === 'active')
      for (const l of lines) {
        const miss = l.filter(i => !(dd(i) && (i === 12 || cl.has(card[i]))));
        if (miss.length === 1) l.forEach(i => nearSet.add(i));
      }
    const winL =
      g.status === 'done' && g.winner === me
        ? lines.find(l => l.every(i => dd(i) && (i === 12 || cl.has(card[i])))) || []
        : [];
    const seen = ui.g.bgSeen && ui.g.bgSeen.id === g.id ? ui.g.bgSeen.n : balls.length;
    ui.g.bgSeen = { id: g.id, n: balls.length };
    const head5 = BG_L.split('')
      .map((L, i) => `<b style="background:${BG_COL[i]}">${L}</b>`)
      .join('');
    const sq = card
      .map((n, i) => {
        const isC = n === 0 || cl.has(n),
          dab = dd(i) && (i === 12 || cl.has(n)),
          hot = isC && !dab && g.status === 'active';
        return `<button class="bgsq${dab ? ' dab' : ''}${hot ? ' hot' : ''}${winL.includes(i) ? ' win' : ''}${nearSet.has(i) ? ' near' : ''}${n === 0 ? ' free' : ''}" style="--rot:${(i * 47) % 360}deg${winL.includes(i) ? `;--k:${winL.indexOf(i)}` : ''}" ${g.status === 'active' && !dab && n !== 0 ? `data-act="bingo-daub" data-i="${i}"` : 'disabled'} aria-label="${n === 0 ? 'Free space' : bgLetter(n) + ' ' + n}${dab ? ', marked' : ''}">${dab ? '<i class="dab" aria-hidden="true"></i>' : ''}<span class="bgn">${n === 0 ? 'FREE' : n}</span></button>`;
      })
      .join('');
    const last = balls
      .slice(-6)
      .reverse()
      .map(
        (n, i) =>
          `<span class="bgball${i === 0 ? ' big' : ''}${balls.length - 1 - i >= seen ? ' new' : ''}" style="--c:${BG_COL[Math.floor((n - 1) / 15)]}"><small>${bgLetter(n)}</small>${n}</span>`,
      )
      .join('');
    /* their card as a mini map: how close they are */
    const oc = g.cards[opp],
      od = bgDaub(g, opp),
      mini = oc.map((n, i) => `<i class="${od(i) && (i === 12 || cl.has(n)) ? 'on' : ''}"></i>`).join('');
    let cap;
    if (g.status === 'done')
      cap =
        g.winner === me
          ? '<span class="tcap win">Bingo! You won</span>'
          : `<span class="tcap lose">${esc(nameOf(g.winner))} got bingo</span>`;
    else if (ready) cap = '<span class="tcap go">You have bingo! Tap it</span>';
    else if (can) cap = '<span class="tcap go">Your turn · call 2 balls</span>';
    else cap = `<span class="tcap">${esc(nameOf(opp))} calls next</span>`;
    const near = n => (n === 0 ? 'BINGO!' : n === 1 ? '1 away!' : n + ' to go');
    const ctl =
      g.status !== 'active'
        ? `<div class="tfoot">${wgAgain(g, '<button class="btn" data-act="bingo-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
        : `<div class="bgctl"><button class="bgcall" ${can ? 'data-act="bingo-call"' : 'disabled'}>${can ? 'Call 2 balls' : 'Their turn to call'}</button><button class="bgshout${ready ? ' ready' : ''}" ${ready ? 'data-act="bingo-shout"' : 'disabled'}>BINGO!</button></div>
        <label class="bgauto"><input type="checkbox" data-act="bingo-auto" ${auto ? 'checked' : ''}> Auto-mark my numbers</label>`;
    return `${head('Bingo')}<div class="tsc bgsc">
      <div class="thud">${tttAv(me, 'You', '', can, `<span class="bgnear${needMe <= 1 ? ' hot' : ''}">${near(needMe)}</span>`)}<div class="tmid">${cap}<small class="tnote">${BG_PAT[g.pat].n} · ${balls.length} of 75 called</small></div>
        <div class="tav ${opp}${g.status === 'active' && g.turn === opp ? ' on' : ''}"><span class="tring"><b>${ava(opp)}</b></span><span class="tnm">${nm(opp)}</span><span class="bgmini" aria-label="${esc(nameOf(opp))}'s card">${mini}</span><span class="bgnear${needOpp <= 1 ? ' hot' : ''}">${near(needOpp)}</span></div></div>
      <div class="bgrail">${last || '<span class="bgempty">No balls yet</span>'}</div>
      <div class="bgcard"><div class="bghd">${head5}</div><div class="bggrid">${sq}</div></div>${ctl}</div>`;
  },
  after(g) {
    wgRmToast(g);
    {
      const sc = document.querySelector('#view .tsc.bgsc');
      if (sc) {
        const vv = window.visualViewport,
          vh = vv ? vv.height : innerHeight,
          top = sc.getBoundingClientRect().top,
          pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
        sc.style.minHeight = Math.max(300, Math.floor(vh - top - pb)) + 'px';
      }
    }
    /* auto-mark: mark my called numbers as soon as I see them (my own field only, so no clash with theirs) */
    if (g.status === 'active' && bgAuto()) {
      const card = g.cards[me],
        cl = bgCalled(g),
        s = (g['d' + me] || '').padEnd(25, '0').split('');
      let ch = false;
      card.forEach((n, i) => {
        if (n && cl.has(n) && s[i] !== '1') {
          s[i] = '1';
          ch = true;
        }
      });
      if (ch && !ui.g.bgAutoBusy) {
        ui.g.bgAutoBusy = 1;
        store.update(g.id, { ['d' + me]: s.join('') }).finally(() => {
          ui.g.bgAutoBusy = 0;
        });
      }
    }
    const nb = document.querySelector('#view .bgball.big.new');
    if (nb) {
      try {
        gnSfx('ding');
      } catch (e) {
        report(e);
      }
    }
  },
  async act(a, t, g) {
    if (a === 'bingo-start') return this.start();
    if (a === 'bingo-auto') {
      try {
        localStorage.setItem('gn-bingo-auto', t.checked ? '1' : '0');
      } catch (e) {
        report(e);
      }
      render();
      return;
    }
    if (!g) return;
    if (a === 'bingo-again') {
      await wgRematch(g, () => {
        ui.opt.bingo = { pat: g.pat };
        const deck = shuffle([...Array(75).keys()].map(i => i + 1));
        return create(
          base('bingo', {
            pat: g.pat,
            cards: { p1: bgCard(), p2: bgCard() },
            deck,
            balls: [],
            turn: other(g.turn === me ? me : other(me)),
            dp1: '',
            dp2: '',
          }),
        );
      });
      return;
    }
    if (g.status !== 'active') return;
    if (a === 'bingo-daub') {
      const i = +t.dataset.i,
        s = (g['d' + me] || '').padEnd(25, '0').split('');
      if (s[i] === '1') return;
      if (!bgCalled(g).has(g.cards[me][i])) {
        t.classList.remove('no');
        void t.offsetWidth;
        t.classList.add('no');
        try {
          gnFx('tick', { pitch: 0.6 });
        } catch (e) {
          report(e);
        }
        toast(`${bgLetter(g.cards[me][i])} ${g.cards[me][i]} hasn't been called yet`);
        return;
      }
      s[i] = '1';
      try {
        gnFx('thup');
        navigator.vibrate(12);
      } catch (e) {
        report(e);
      }
      await store.update(g.id, { ['d' + me]: s.join('') });
      return;
    }
    if (a === 'bingo-call' && g.turn === me) {
      const balls = [...(g.balls || [])],
        deck = g.deck || [];
      for (let k = 0; k < 2 && balls.length < 75; k++) balls.push(deck[balls.length]);
      const patch = { balls, turn: other(me) };
      if (
        balls.length >= 75 &&
        bgNeed({ ...g, balls }, me, false) > 0 &&
        bgNeed({ ...g, balls }, other(me), false) > 0
      ) {
        patch.status = 'done';
        patch.winner = 'tie';
      }
      await upd(g, patch);
      return;
    }
    if (a === 'bingo-shout' && bgNeed(g, me, true) === 0) {
      await store.update(g.id, { status: 'done', winner: me });
      return;
    }
  },
};
