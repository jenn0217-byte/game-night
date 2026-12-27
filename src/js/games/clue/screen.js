/* Clue: the screen and its buttons */
G.clue = {
  morph: true,
  mprep(t, v) {
    const sm = t.querySelector('.bar .drawer>summary');
    if (sm) {
      sm.textContent = 'Notes';
      sm.setAttribute('aria-label', 'Cards and notes');
    }
    const b = t.querySelector('.bar.gbar'),
      lb = v.querySelector(':scope>.bar.gbar');
    if (b && lb && lb.className !== b.className) b.className = lb.className;
  },
  title: 'Clue',
  blurb: 'The classic mansion mystery. Real rules, with the Witness as a third hand.',
  busy: g => performance.now() < KQ_BUSY || !!kqScene(g) || !!kqAccU(g) || !!kqDealU(g),
  modal() {
    const o = ui.opt.clue;
    return `<h2>New game of Clue</h2>
    <div class="field"><span class="lbl">Setting</span>${optChips(
      'clue',
      'theme',
      Object.entries(CLUE_THEMES).map(([k, t]) => [k, t.label]),
      o.theme,
    )}</div>
    <div class="field"><span class="lbl">Dice</span>${optChips(
      'clue',
      'dice',
      [
        ['1', 'One die (classic)'],
        ['2', 'Two dice (faster)'],
      ],
      String(o.dice || '1'),
    )}</div>
    <div class="field"><span class="lbl">Players</span>${optChips(
      'clue',
      'chm',
      [
        ['1', 'Our characters'],
        ['0', 'Classic pawns'],
      ],
      String(o.chm == null ? '1' : o.chm),
    )}</div>
    <div class="panel" style="gap:8px"><h3>Real rules</h3><p class="sub" style="margin:0">You each pick a suspect. The 18 cards are dealt three ways: 6 to you, 6 to ${nm(other(me || 'p1'))}, and 6 to the Witness. Roll and walk the halls, step into a room and suggest who did it and with what. ${nm(other(me || 'p1'))} shows you a card in secret, and if ${nm(other(me || 'p1'))} can’t, the Witness does. Accuse from inside a room when you’re sure. A wrong accusation puts you out.</p></div>
    ${startRow('clue')}`;
  },
  async start(theme, dice) {
    theme = theme || ui.opt.clue.theme;
    dice = +(dice || ui.opt.clue.dice || 1);
    const t = CLUE_THEMES[theme];
    const ids = { s: t.s.map((_, i) => 's' + i), w: t.w.map((_, i) => 'w' + i), r: t.r.map((_, i) => 'r' + i) };
    const sol = { s: shuffle(ids.s)[0], w: shuffle(ids.w)[0], r: shuffle(ids.r)[0] };
    const rest = shuffle([...ids.s, ...ids.w, ...ids.r].filter(c => c !== sol.s && c !== sol.w && c !== sol.r));
    const tok = {};
    ids.s.forEach((s, i) => (tok[s] = SUS_START[i]));
    const rr = shuffle(ids.r),
      wpn = {};
    ids.w.forEach((w, i) => (wpn[w] = rr[i]));
    await create(
      base('clue', {
        v4: true,
        v5: true,
        chm: String(ui.opt.clue.chm == null ? '1' : ui.opt.clue.chm) === '0' ? 0 : 1,
        dice,
        status: 'setup',
        theme,
        cats: { s: t.s, w: t.w, r: t.r },
        sol,
        open: [],
        hands: { p1: rest.slice(0, 6), p2: rest.slice(6, 12), w: rest.slice(12, 18) },
        who: { p1: null, p2: null },
        tok,
        wpn,
        turn: me,
        turns: 0,
        phase: 'roll',
        roll: null,
        pending: null,
        pulled: { p1: 0, p2: 0 },
        log: [],
        notes: { p1: {}, p2: {} },
        out: { p1: 0, p2: 0 },
        accs: [],
        sug: null,
        accusation: null,
      }),
    );
  },
  after: g => clueAfter(g),
  myMove: g => {
    if (g.status === 'setup') return !(g.who && g.who[me]);
    if (g.status !== 'active') return false;
    if (g.pending) return g.pending.by !== me;
    return g.turn === me && !isOut(g, me);
  },
  sub(g) {
    if (g.status === 'setup')
      return g.who && g.who[me] ? `Waiting for ${nameOf(other(me))} to pick` : 'Pick your suspect';
    const o = nameOf(other(me)),
      l = (g.log || [])[0];
    if (g.status === 'done')
      return g.winner ? (g.winner === me ? 'You solved it' : `${o} solved it`) : 'Nobody solved it';
    const a = kqAccU(g);
    if (a && a.by !== me) return `${o} made an accusation`;
    if (g.pending) return g.pending.by === me ? `Waiting for ${o} to show a card` : `${o} asked you to show a card`;
    if (clueUnseen(g)) return l && l.from === 'witness' ? 'The Witness showed you a card' : `${o} showed you a card`;
    if (isOut(g, me)) return `You’re out · ${o} is still playing`;
    if (l) return kqResult(g, l).replace(/<[^>]+>/g, '');
    return `${CLUE_THEMES[g.theme]?.label || ''} · turn ${(g.turns || 0) + 1}`;
  },
  view(g) {
    if (!g.v4)
      return `${head('Clue')}<div class="panel"><h3>Old board</h3><p class="sub" style="margin:0">This mystery was started on the old small board. Start a new one to play on the new board.</p><div class="row"><button class="btn" data-act="clue-again">New mystery</button><button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div></div>`;
    const opp = other(me),
      k = clueKnown(g, me),
      notes = (g.notes && g.notes[me]) || {},
      pick = ui.g.pick || (ui.g.pick = kqPickLoad(g));
    const setup = g.status === 'setup',
      iOut = isOut(g, me),
      myTurn = g.status === 'active' && !g.pending && g.turn === me && !iOut,
      mp = pawnPos(g, me) || 'x0_0';
    const blocked = new Set(Object.values(g.tok).filter(v => v[0] === 'x' && v !== mp));
    const reach = myTurn && g.phase === 'move' && !ui.g.acc ? clueReach(mp, g.roll, blocked) : null;
    const ls = (g.log || [])[0];
    const sent = ui.g.cSent && Date.now() - ui.g.cSent < 900;
    let pill = '',
      bot = '',
      sheet = '';
    const mine = myPawn(g, me),
      mySub = mine ? esc(shortN(g.cats.s[+mine.slice(1)])) : '',
      op = myPawn(g, opp),
      oppSub = op ? esc(shortN(g.cats.s[+op.slice(1)])) : '';
    const scene = kqScene(g),
      acc = kqAccU(g),
      late = '';
    if (acc) kqAccArm(g, acc);
    const accH = !!acc;
    if (setup) {
      const taken = g.who[opp];
      if (g.who[me]) {
        pill = `Waiting for ${nm(opp)} to pick`;
        bot = `<div class="gp-bot"></div>`;
      } else {
        pill = 'Pick your suspect';
        bot = '<div class="gp-bot"></div>';
        sheet = `<div class="gp-sheet csheet kqsh"><h3>Who are you this game?</h3><p class="sub">${taken ? `${nm(opp)} is ${cn(g, taken)}. ` : ''}${cn(g, 's0')} always goes first.</p><div class="cprow big">${g.cats.s
          .map((n, i) => {
            const t = taken === 's' + i;
            return `<button class="cpk2 kqs kqpk${t ? ' dim' : ''}" data-act="clue-pickpawn" data-s="s${i}" ${t ? 'aria-disabled="true"' : ''} aria-label="${esc(n)}${t ? ', taken' : ''}"><i>${(g.theme || 'manor') === 'manor' && (window.GameArt || {})['cs_' + i] ? `<span class="kqpor" style="--c:${SUS_COL[i]}"><img src="${GameArt['cs_' + i]}" alt="" draggable="false"></span>` : kqPawn(SUS_COL[i])}</i><small>${esc(shortN(n))}</small>${t ? `<em>${nm(opp)}</em>` : ''}</button>`;
          })
          .join('')}</div></div>`;
        sheet = kqPkWrap(g, sheet);
        if (KQ_SWAPID === g.id && kqStage('pk|' + g.id, 1) < 1) sheet = '';
      }
    } else if (g.status === 'done') {
      pill = g.winner
        ? g.winner === me
          ? '<b>You won!</b> You cracked the case'
          : `<b>${esc(nameOf(g.winner))} won!</b> ${nm(g.winner)} cracked the case`
        : '<b>Case unsolved</b> Nobody solved it';
      bot = `<div class="gp-bot"><div class="gp-res"><button class="gp-btn" data-act="clue-case">See the case file</button><button class="gp-x" data-act="clue-again">Play again</button></div></div>`;
      if (ui.g.caseOpen)
        sheet = `<div class="gp-sheet csheet kqsh kqcase"><div class="kqcfh"><h3>The case file</h3><button class="kqx" data-act="clue-casex" aria-label="Close">✕</button></div><div class="cardset${ui.g.caseShown ? '' : ' flipin'}">${[g.sol.s, g.sol.w, g.sol.r].map((c, j) => `<span class="cflip" style="--d:${0.4 + j * 0.5}s"><span class="cback"><b>?</b></span>${cardHtml(g, c)}</span>`).join('')}</div><p class="sub kqcase">${kqLine(g, [g.sol.s, g.sol.w, g.sol.r])}.</p>${(
          g.accs || []
        )
          .filter(a => !a.correct)
          .map(a => `<p class="sub">${a.by === me ? 'You' : nm(a.by)} guessed ${kqLine(g, a.ask)}.</p>`)
          .join(
            '',
          )}<div class="row"><button class="btn" data-act="clue-again">Play again</button><button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div></div>`;
    } else if (g.pending) {
      const ask = kqLine(g, g.pending.ask);
      if (g.pending.by === me) {
        pill = `${nm(opp)} is checking their cards`;
        bot = `<div class="gp-bot"><div class="cwait kq-check">You suggested ${ask}<span class="kq-dots"><i></i><i></i><i></i></span></div></div>`;
      } else {
        const mineC = g.pending.ask.filter(c => g.hands[me].includes(c));
        pill = `Show ${nm(g.pending.by)} a card`;
        bot = `<div class="gp-bot"></div>`;
        sheet = `<div class="gp-sheet csheet kqsh"${late}><h3>Show ${nm(g.pending.by)} one card</h3><p class="sub">“${ask}?” You have ${mineC.length === 1 ? 'one of these' : mineC.length + ' of these'}. Only ${nm(g.pending.by)} sees the card you pick.</p><div class="cardset">${mineC
          .map(c => {
            const before = (g.log || []).some(e => e.from === me && e.card === c);
            return `<button class="cardbtn${before ? ' kqbefore' : ''}" data-act="clue-show" data-c="${c}">${cardHtml(g, c)}${before ? '<em>Shown before</em>' : ''}</button>`;
          })
          .join('')}</div></div>`;
      }
    } else if (iOut) {
      pill = `You’re out. ${nm(opp)} keeps going`;
      bot = `<div class="gp-bot"><div class="cwait">You still show cards when ${nm(opp)} suggests</div></div>`;
    } else if (myTurn && ui.g.acc) {
      const A = ui.g.acc,
        ready = A.s && A.w && A.r;
      pill = 'Accusation';
      bot = '<div class="gp-bot"></div>';
      sheet = `<div class="gp-sheet csheet kqsh acc"><h3>Accuse</h3>${
        ui.g.accSure
          ? `<p class="sub"><b>${cn(g, A.s)}</b>, with the <b>${cn(g, A.w)}</b>, in the <b>${cn(g, A.r)}</b>.</p>${(() => {
              const kn = [A.s, A.w, A.r].filter(c => k[c]);
              return kn.length
                ? `<div class="kqwarn">⚠ You’ve already seen ${kn.map(c => '<b>' + cn(g, c) + '</b>').join(' and ')}, so ${kn.length > 1 ? 'they can’t' : 'it can’t'} be in the envelope. This accusation will lose.</div>`
                : '';
            })()}<p class="sub">You’ll open the envelope. If you’re wrong, you’re out of the game but still show cards.</p><div class="row"><button class="btn ghost" data-act="clue-accback">Back</button><button class="btn danger" data-act="clue-accgo">Open the envelope</button></div>`
          : `<p class="sub">Pick one of each. Cards you’ve seen have a ✓.</p>${(() => {
              const sg = kqStage('as|' + g.id + '|' + (A._t || (A._t = Date.now())), 2);
              return (
                cluePickRow(g, 's', A.s, 'clue-accpick', k) +
                (sg > 0 ? cluePickRow(g, 'w', A.w, 'clue-accpick', k) : '') +
                (sg > 1 ? cluePickRow(g, 'r', A.r, 'clue-accpick', k) : '')
              );
            })()}<div class="row"><button class="btn ghost" data-act="clue-acccancel">Cancel</button><button class="btn danger" data-act="clue-accsure" ${ready ? '' : 'aria-disabled="true"'}>Accuse</button></div>`
      }</div>`;
    } else if (myTurn && g.phase === 'roll') {
      const inRoom = mp[0] === 'r',
        ps = inRoom ? PASSAGE[+mp.slice(1)] : null,
        canStay = inRoom && (!!(g.pulled && g.pulled[me]) || !(g.sugIn && g.sugIn[me] === mp));
      pill =
        inRoom && g.pulled && g.pulled[me]
          ? `Pulled into the ${cn(g, mp)}`
          : inRoom
            ? `In the ${cn(g, mp)}: ${canStay ? 'stay, roll or accuse' : 'roll or accuse'}`
            : isOut(g, opp)
              ? `Your turn: roll (${nm(opp)} is out)`
              : 'Your turn: roll';
      bot = `<div class="gp-bot kqbot n${1 + (ps != null) + !!canStay + inRoom}">${ps != null ? `<button class="gp-btn ghost" data-act="clue-passage">Passage</button>` : ''}${canStay ? '<button class="gp-btn ghost" data-act="clue-stay">Stay</button>' : ''}${inRoom ? '<button class="gp-btn ghost kqacc" data-act="clue-accuse">Accuse</button>' : ''}<button class="gp-btn croll" data-act="clue-roll">${clueDie(5, '', g.dice === 2 ? { dice: 2, rd: [5, 2] } : null)} Roll</button></div>`;
    } else if (myTurn && g.phase === 'move') {
      const any = reach && (reach.cells.size || reach.rooms.size);
      const rolling = kqR0(g) < 780;
      pill = rolling
        ? 'Rolling'
        : any
          ? `Rolled ${g.roll}: tap a glowing ${reach.rooms.size ? 'spot' : 'square'}`
          : 'Blocked in';
      bot = `<div class="gp-bot">${rolling ? '' : clueDie(g.roll, 'big', g)}${any || rolling ? '' : '<button class="gp-btn" data-act="clue-end">End turn</button>'}</div>`;
    } else if (myTurn && g.phase === 'suggest') {
      pill = `In the ${cn(g, mp)}: suggest`;
      bot = '<div class="gp-bot"></div>';
      sheet = `<div class="gp-sheet csheet kqsh"><h3>Suggest in the ${cn(g, mp)}</h3><p class="sub">Who did it, and with what? They’ll be moved in here.</p>${(() => {
        const sg = kqStage('sg|' + g.id + '|' + (g.turns || 0) + '|' + mp, 3);
        return (
          (sg > 1 ? cluePickRow(g, 's', pick.s, 'clue-pick', k) : '') +
          (sg > 2 ? cluePickRow(g, 'w', pick.w, 'clue-pick', k) : '')
        );
      })()}<div class="row">${g.moveFrom && g.moveFrom.pos ? '<button class="btn ghost cundo" data-act="clue-undo" aria-label="Undo move">↶</button>' : ''}<button class="btn ghost" data-act="clue-end">Skip</button><button class="btn cgo" data-act="clue-ask" ${pick.s && pick.w ? '' : 'aria-disabled="true"'}>Suggest</button></div><button class="link cacc" data-act="clue-accuse">Make an accusation instead</button></div>`;
      if (kqStage('sg|' + g.id + '|' + (g.turns || 0) + '|' + mp, 3) < 1) sheet = '';
    } else if (myTurn && g.phase === 'after') {
      pill = ls && ls.by === me ? kqResult(g, ls).replace(/^[^.]* had none\. /, '') : 'Your turn';
      bot = `<div class="gp-bot kqbot"><button class="gp-btn ghost kqacc" data-act="clue-accuse">Accuse</button><button class="gp-btn" data-act="clue-end">End turn</button></div>`;
    } else {
      pill = sent
        ? 'Sent'
        : ls && ls.by === opp && g.status === 'active'
          ? kqResult(g, ls).replace(/^[^.]* had none\. /, '')
          : `${nm(opp)}’s turn`;
      bot = `<div class="gp-bot">${clueDie(1, 'dim', g.dice === 2 ? { dice: 2, rd: g.rd && g.rd.length ? g.rd : [1, 1] } : { rd: [g.roll && g.roll <= 6 ? g.roll : 1] })}</div>`;
    }
    if (accH) {
      pill = acc.by === me ? 'Opening the envelope' : `${nm(acc.by)} opens the envelope`;
      bot = '<div class="gp-bot"></div>';
    }
    const deal = kqDealU(g);
    if (scene || acc || deal) sheet = '';
    if (ui.g.help) sheet = clueHelp();
    const pkx = kqPkHid(g, setup && !g.who[me] && !ui.g.help && !scene && !acc && !deal);
    const hold = c =>
      (g.hands[me] || []).includes(c)
        ? me
        : (g.log || []).some(e => e.by === me && e.card === c)
          ? (g.log || []).find(e => e.by === me && e.card === c).from === 'witness'
            ? 'w'
            : opp
          : null;
    const lack = {};
    const L = (who, c) => {
      (lack[c] = lack[c] || {})[who] = 1;
    };
    (g.log || []).forEach(e => {
      if (e.by === me) {
        if (e.from !== opp && (g.v5 || e.card == null)) e.ask.forEach(c => L(opp, c));
        if (g.v5 && !e.card) e.ask.forEach(c => L('w', c));
      } else if (g.v5 && !e.card) e.ask.forEach(c => L('w', c));
    });
    const wMaybe = {};
    (g.log || []).forEach(e => {
      if (e.by === opp && e.from === 'witness') e.ask.forEach(c => (wMaybe[c] = 1));
    });
    const pad = `<div class="pad kqpad kqsimple"><div class="padtop"><span>Detective notes</span></div><div class="padhead"><span>Find the 3 cards hidden in the envelope. A crossed off card can't be in it. Your own cards and every card you are shown cross off by themselves. Tap a name to cross it off yourself. Tap it again to mark ✓ for your guess.</span></div>${[
      's',
      'w',
      'r',
    ]
      .map(cat => {
        const ids = g.cats[cat].map((_, i) => cat + i);
        const open = ids.filter(id => !k[id] && notes[id] !== 'x');
        return `<div class="padsec"><h4><span>${CAT[cat]}</span><i class="kqleft">${open.length === 1 ? '1 left. Found it!' : open.length + ' left'}</i></h4>${ids
          .map(id => {
            const auto = k[id],
              m = notes[id] || '';
            const lead =
                (open.length === 1 && open[0] === id) || (!auto && !!lack[id] && !!lack[id][opp] && !!lack[id].w),
              h = hold(id);
            const why = auto
              ? h === me
                ? 'your card'
                : h === 'w'
                  ? 'the Witness showed you'
                  : h
                    ? nm(opp) + ' showed you'
                    : 'ruled out'
              : '';
            const cls = lead ? 'lead' : auto || m === 'x' ? 'out' : m === 'c' ? 'chk' : '';
            const mk = lead ? '!' : auto || m === 'x' ? '✕' : m === 'c' ? '✓' : '';
            return `<div class="prow kqrow ${cls}"><button class="kqpm" data-act="clue-note" data-c="${id}" ${auto ? 'disabled' : ''}><span class="nm">${cn(g, id)}${lead ? '<em>must be it</em>' : ''}</span>${why ? `<span class="kqwhy">${why}</span>` : ''}<span class="box">${mk}</span></button></div>`;
          })
          .join('')}</div>`;
      })
      .join('')}</div>`;
    const log =
      (g.log || [])
        .slice(0, 14)
        .map(
          e =>
            `<li class="${e.by}">${e.by === me ? 'You' : nm(e.by)} suggested ${kqLine(g, e.ask)}. ${kqResult(g, e)}.</li>`,
        )
        .join('') +
      (g.accs || [])
        .filter(a => !a.correct)
        .map(
          a => `<li class="${a.by} kqlacc">${a.by === me ? 'You' : nm(a.by)} accused ${kqLine(g, a.ask)}. Wrong.</li>`,
        )
        .join('');
    ui.g._pad = pad;
    ui.g._log = log;
    const rev = !acc && !scene && !deal ? clueUnseen(g) : null;
    const reveal = rev
      ? `<div class="creveal" data-act="clue-revok" data-at="${rev.at}"><div class="crv-in"><p>${rev.from === 'witness' ? 'The Witness shows you' : nm(rev.from) + ' shows you'}</p><span class="cflip one"><span class="cback"><b>?</b></span>${cardHtml(g, rev.card)}</span><p class="kqcap"><b>✓</b>Crossed off in your notes</p><small class="kqtapx">Tap anywhere to close</small></div></div>`
      : '';
    if (ui.g.cards && g.status !== 'setup' && !scene && !acc && !deal) sheet = kqCardsSheet(g, pad, log);
    const over = acc ? kqAccHtml(g, acc) : deal ? kqDealHtml(g) : scene ? kqSceneHtml(g, scene) : reveal;
    if (ui.g.kqTip && Date.now() < ui.g.kqTip.u) pill = '<span class="kqtip">' + esc(ui.g.kqTip.m) + '</span>';
    const top = `<div class="gp-top">${gpAv(me, 'You', mySub, accH ? acc.by === me : myTurn || (g.pending && g.pending.by !== me), mine ? kqAv(g, me, mine) : null)}<div class="gp-pill${accH ? '' : g.status === 'done' ? (g.winner === me ? ' kqwon' : ' kqlost') : (myTurn || (g.pending && g.pending.by !== me) || (setup && !g.who[me])) && !sent ? ' go' : ''}">${pill}</div>${gpAv(opp, nm(opp), isOut(g, opp) && !(accH && acc.by === opp) ? 'out' : oppSub, accH ? acc.by === opp : g.status === 'active' && !g.pending && g.turn === opp, op ? kqAv(g, opp, op) : null)}</div>`;
    const cap = '';
    const kqV = `<div class="gp gp-clue kq">${top}<div class="gp-mid"><div class="cbw">${clueBoard(g, reach)}${clueTokens(accH ? { ...g, status: 'active', pending: null, turn: acc.by, out: { ...(g.out || {}), [acc.by]: 0 } } : g)}</div>${cap}</div>${bot}<button class="gp-c l kqcb" data-act="clue-cards" aria-label="Your cards and notes">${KQ_CARDS_ICO}</button><button class="gp-c r" data-act="clue-help" aria-label="How to play">?</button></div>${pkx}${sheet}${over}`;
    const kqD = `${gnMk('cardsp', `<div class="panel cardsp">${clueShownTo(g)}<span class="lbl">Your cards${mine ? ' · you are ' + cn(g, mine) : ''}</span><div class="cardset">${gnMk('hand', (g.hands[me] || []).map(c => cardHtml(g, c)).join(''), 0, !ui.drawerOpen)}</div>${g.v5 ? '<p class="sub kqwnote"><b>The Witness</b> holds the extra 6 cards and shows one when ' + nm(other(me)) + ' can’t.</p>' : ''}</div>`, 1, !ui.drawerOpen)}${gnMk('pad', pad, 1, !ui.drawerOpen)}${log ? gnMk('logp', `<div class="panel logp"><h3>Case log</h3><ul class="log">${log}</ul></div>`, 1, !ui.drawerOpen) : ''}`;
    return kqHead(kqD) + kqV;
  },
  async act(a, t, g) {
    const upd = (gg, p) => store.update(gg.id, rplc(gg, p, ['sug', 'pending', 'lastRoll', 'moveFrom', 'accusation']));
    const ae = document.activeElement;
    if (ae && ae !== document.body && ae.blur && ae.closest && ae.closest('#view')) ae.blur();
    {
      const q = KQ_ACT_SND[a];
      if (q) kqFx(q[0], q[1]);
    }
    if (a === 'clue-start') return this.start();
    if (!g) return;
    if (a === 'clue-again') return this.start(g.theme, g.dice);
    if (a === 'clue-help') {
      ui.g.help = true;
      ui.g.cards = false;
      render();
      return;
    }
    if (a === 'clue-cards') {
      ui.g.cards = !ui.g.cards;
      ui.g.help = false;
      render();
      return;
    }
    if (a === 'clue-cardsx') {
      ui.g.cards = false;
      render();
      return;
    }
    if (a === 'clue-tab') {
      ui.g.tab = t.dataset.v;
      render();
      return;
    }
    if (a === 'clue-dealok') {
      kqLS('gn-clue-deal-' + g.id + '-' + me, 1);
      ui.g.dealSeen = 1;
      render();
      return;
    }
    if (a === 'clue-helpx') {
      ui.g.help = false;
      render();
      return;
    }
    if (a === 'clue-case') {
      ui.g.caseOpen = true;
      render();
      return;
    }
    if (a === 'clue-scok') {
      kqSceneSeen(g, +t.dataset.at);
      if (practice) {
        const k2 = 'gn-clue-sc-' + g.id + '-' + other(me);
        kqLS(k2, Math.max(kqLS(k2), +t.dataset.at));
      }
      ui.g.scClosed = Date.now();
      render();
      return;
    }
    if (a === 'clue-acok') {
      const u = kqAccU(g);
      if (u && !kqAccRv(g, u)) {
        try {
          const e = document.querySelector('#view .kq-envelope');
          if (e && e.animate && !GN_RM)
            e.animate([{ scale: '1' }, { scale: '1.07' }, { scale: '1' }], { duration: 170, easing: 'ease-out' });
        } catch (e) {
          report(e);
        }
        return;
      }
      kqAccSeen(g, +t.dataset.at);
      render();
      return;
    }
    if (a === 'clue-revok') {
      clueMarkSeen(g, +t.dataset.at);
      render();
      return;
    }
    if (a === 'clue-pickpawn' && g.status === 'setup' && !g.who[me]) {
      const s = t.dataset.s,
        opp = other(me);
      if (g.who[opp] === s) {
        kqFx('thup', { vol: 0.45 });
        toast('Taken. Pick another suspect');
        return;
      }
      const patch = { who: { [me]: s } };
      if (g.who[opp]) {
        const first = +s.slice(1) < +g.who[opp].slice(1) ? me : opp;
        Object.assign(patch, { status: 'active', turn: first });
      }
      await upd(g, patch);
      if (patch.status) {
        const tm = `${patch.turn === me ? 'You go' : nameOf(opp) + ' goes'} first`;
        setTimeout(() => toast(tm), 650);
      }
      return;
    }
    const myTurn = g.status === 'active' && !g.pending && g.turn === me && !isOut(g, me),
      pw = myPawn(g, me),
      mp = g.tok[pw];
    switch (a) {
      case 'clue-roll':
        if (myTurn && g.phase === 'roll') {
          const d = g.dice === 2 ? [1 + rnd(6), 1 + rnd(6)] : [1 + rnd(6)],
            r = d.reduce((a, b) => a + b, 0),
            at = now();
          if (practice) kqLS('gn-clue-lr-' + g.id + '-' + other(me), at);
          await upd(g, { roll: r, rd: d, phase: 'move', pulled: { [me]: 0 }, lastRoll: { by: me, n: r, d, at } });
        }
        break;
      case 'clue-stay':
        if (
          myTurn &&
          g.phase === 'roll' &&
          mp[0] === 'r' &&
          (!!(g.pulled && g.pulled[me]) || !(g.sugIn && g.sugIn[me] === mp))
        )
          await upd(g, { phase: 'suggest', roll: null, pulled: { [me]: 0 }, moveFrom: { pos: mp, phase: 'roll' } });
        break;
      case 'clue-passage': {
        if (!myTurn || g.phase !== 'roll' || mp[0] !== 'r') break;
        const to = PASSAGE[+mp.slice(1)];
        if (to != null)
          await upd(g, {
            tok: { [pw]: 'r' + to },
            phase: 'suggest',
            roll: null,
            pulled: { [me]: 0 },
            sugIn: { [me]: '' },
            moveFrom: { pos: mp, phase: 'roll' },
          });
        break;
      }
      case 'clue-tap': {
        if (!myTurn || g.phase !== 'move') break;
        const pv = t && t.__pv ? t : null;
        if (!pv && performance.now() - KQ_PVAT < 450) break;
        if (performance.now() < KQ_BUSY - 300) {
          const lx = lastTap.x,
            ly = lastTap.y,
            wait = KQ_BUSY - 300 - performance.now();
          kqFx('tick', { pitch: 0.9, vol: 0.6 });
          try {
            const rp = document.createElement('i');
            rp.className = 'kqrip';
            rp.style.left = lx + 'px';
            rp.style.top = ly + 'px';
            document.body.appendChild(rp);
            setTimeout(() => rp.remove(), 520);
          } catch (e) {
            report(e);
          }
          clearTimeout(KQ_QT);
          KQ_QT = setTimeout(() => {
            const c = cur();
            if (
              c &&
              c.id === g.id &&
              c.status === 'active' &&
              c.phase === 'move' &&
              c.turn === me &&
              route.screen === 'game'
            ) {
              lastTap = { x: lx, y: ly };
              G.clue.act('clue-tap', t, c);
            }
          }, wait + 30);
          break;
        }
        const svg = document.getElementById('clue-svg');
        if (!svg) break;
        const pt = svg.createSVGPoint();
        pt.x = lastTap.x;
        pt.y = lastTap.y;
        const M = svg.getScreenCTM();
        const q = M ? pt.matrixTransform(M.inverse()) : { x: 0, y: 0 };
        const ux = q.x - CPAD,
          uy = q.y - CPAD,
          col = ux / CU,
          row = uy / CU,
          reach = clueReachFor(g);
        const ri = ROOMS.findIndex(Rm => inRect(Math.floor(row), Math.floor(col), Rm));
        const hit = pv ? pv.k : kqHit(reach, row, col);
        if (hit && hit[0] === 'r') return this.act('clue-move', { dataset: { c: hit } }, g);
        if (hit) return this.act('clue-step', { dataset: { c: hit } }, g);
        kqMiss(ri >= 0);
        break;
      }
      case 'clue-move':
        if (myTurn && g.phase === 'move')
          await upd(g, {
            tok: { [pw]: t.dataset.c },
            phase: 'suggest',
            moveFrom: { pos: mp, phase: 'move' },
            sugIn: { [me]: '' },
          });
        break;
      case 'clue-undo': {
        const mf = g.moveFrom;
        if (myTurn && g.phase === 'suggest' && mf && mf.pos) {
          ui.g.pick = {};
          await upd(g, { tok: { [pw]: mf.pos }, phase: mf.phase || 'move', moveFrom: null });
        }
        break;
      }
      case 'clue-step':
        if (myTurn && g.phase === 'move') {
          ui.g.cSent = Date.now();
          await upd(g, { tok: { [pw]: t.dataset.c }, sugIn: { [me]: '' }, ...clueAdvance(g) });
        }
        break;
      case 'clue-pick': {
        const p = ui.g.pick || (ui.g.pick = {});
        p[t.dataset.cat] = p[t.dataset.cat] === t.dataset.c ? undefined : t.dataset.c;
        render();
        break;
      }
      case 'clue-ask': {
        if (!myTurn || g.phase !== 'suggest') break;
        const p = ui.g.pick || {};
        if (!p.s || !p.w) break;
        const room = mp,
          ask = [p.s, p.w, room],
          opp = other(me),
          at = now();
        ui.g.pick = {};
        const patch = {
          tok: { [p.s]: room },
          wpn: { [p.w]: room },
          sug: { by: me, ask, at },
          moveFrom: null,
          sugIn: { [me]: room },
        };
        if (g.who[opp] === p.s && g.tok[p.s] !== room) patch.pulled = { [opp]: 1 };
        const has = ask.filter(c => (g.hands[opp] || []).includes(c));
        if (has.length) {
          patch.pending = { by: me, ask, at };
        } else {
          const wh = ask.filter(c => (g.hands.w || []).includes(c));
          const wsh = new Set(
            (g.log || []).filter(e => e.from === 'witness' && e.by === me && e.card).map(e => e.card),
          );
          const wpf = wh.filter(c => wsh.has(c));
          const card = wh.length ? (wpf.length ? wpf[rnd(wpf.length)] : wh[rnd(wh.length)]) : null;
          Object.assign(patch, {
            phase: 'after',
            log: [{ by: me, from: card ? 'witness' : null, opp, ask, card, at }, ...(g.log || [])].slice(0, 40),
          });
        }
        await upd(g, patch);
        break;
      }
      case 'clue-end':
        if (myTurn && g.phase !== 'roll') {
          ui.g.cSent = Date.now();
          await upd(g, clueAdvance(g));
        }
        break;
      case 'clue-show': {
        const p = g.pending;
        if (!p || p.by === me) break;
        await upd(g, {
          log: [{ by: p.by, from: me, ask: p.ask, card: t.dataset.c, at: now() }, ...(g.log || [])].slice(0, 40),
          pending: null,
          phase: 'after',
        });
        break;
      }
      case 'clue-mark': {
        const id = t.dataset.c,
          k2 = (t.dataset.w === 'w' ? 'w_' : 'k_') + id,
          c = ((g.notes && g.notes[me]) || {})[k2] || '';
        await upd(g, { notes: { [me]: { [k2]: c === '' ? 'y' : c === 'y' ? 'n' : '' } } });
        break;
      }
      case 'clue-note': {
        const id = t.dataset.c,
          c = ((g.notes && g.notes[me]) || {})[id] || '';
        await upd(g, { notes: { [me]: { [id]: c === 'x' ? 'c' : c === 'c' ? '' : 'x' } } });
        break;
      }
      case 'clue-notes': {
        const d = document.querySelector('#view .drawer');
        if (d) {
          d.open = true;
          ui.drawerOpen = true;
          const tgt = d.querySelector('.pad');
          if (tgt) setTimeout(() => tgt.scrollIntoView({ block: 'start' }), 60);
        }
        break;
      }
      case 'clue-accuse':
        if (myTurn && mp[0] !== 'r') {
          kqFx('thup', { vol: 0.45 });
          toast('You can only accuse from inside a room');
          break;
        }
        if (myTurn) {
          ui.g.acc = { r: mp[0] === 'r' ? mp : undefined };
          ui.g.accSure = false;
          render();
        }
        break;
      case 'clue-accpick': {
        const A = ui.g.acc || (ui.g.acc = {});
        A[t.dataset.cat] = A[t.dataset.cat] === t.dataset.c ? undefined : t.dataset.c;
        render();
        break;
      }
      case 'clue-accsure':
        ui.g.accSure = true;
        render();
        break;
      case 'clue-accback':
        ui.g.accSure = false;
        render();
        break;
      case 'clue-acccancel':
        ui.g.acc = null;
        ui.g.accSure = false;
        render();
        break;
      case 'clue-accgo': {
        if (!myTurn) break;
        const A = ui.g.acc || {};
        if (!A.s || !A.w || !A.r) break;
        const ask = [A.s, A.w, A.r];
        const correct = A.s === g.sol.s && A.w === g.sol.w && A.r === g.sol.r;
        ui.g.acc = null;
        ui.g.accSure = false;
        const at = now(),
          accs = [...(g.accs || []), { by: me, ask, correct, at }];
        if (correct) {
          await upd(g, { status: 'done', winner: me, accusation: { by: me, ask, correct }, accs, pending: null });
          break;
        }
        const out = { ...(g.out || {}), [me]: 1 };
        if (P.every(p => out[p]))
          await upd(g, {
            status: 'done',
            winner: null,
            accusation: { by: me, ask, correct: false },
            accs,
            out: { [me]: 1 },
            pending: null,
          });
        else await upd(g, { accs, out: { [me]: 1 }, ...clueAdvance(g, { [me]: 1 }) });
        break;
      }
    }
  },
};
/*
 * hall moves. Only a touch within 1.25 cells of a glowing square (or inside a glowing room) counts.
 * Press-preview: touch down shows where the pawn will go, sliding adjusts, lifting commits, sliding
 * away cancels. Synthetic clicks (no pointer events) still work.
 */
let KQ_PV = null,
  KQ_PVAT = 0;
function kqHit(reach, row, col) {
  const ri = ROOMS.findIndex(Rm => inRect(Math.floor(row), Math.floor(col), Rm));
  if (ri >= 0 && reach.rooms.has(ri)) return 'r' + ri;
  let best = null,
    bd = 1.25;
  reach.cells.forEach(k => {
    const [r, c] = k.split('_').map(Number);
    const d = Math.hypot(r + 0.5 - row, c + 0.5 - col);
    if (d < bd) {
      bd = d;
      best = k;
    }
  });
  return best ? 'x' + best : null;
}
function kqMiss(room) {
  kqFx('tok', { pitch: 0.6, vol: 0.3 });
  try {
    const rp = document.createElement('i');
    rp.className = 'kqrip kqmiss';
    rp.style.left = lastTap.x + 'px';
    rp.style.top = lastTap.y + 'px';
    document.body.appendChild(rp);
    setTimeout(() => rp.remove(), 420);
    const L = document.querySelector('#clue-svg .kqlitg');
    if (L && L.animate && !GN_RM)
      L.animate([{ opacity: 1 }, { opacity: 0.3, offset: 0.4 }, { opacity: 1 }], { duration: 340, easing: 'ease-out' });
  } catch (e) {
    report(e);
  }
  if (room) toast('That room is too far this turn');
}
function kqPvClear() {
  const e = document.querySelector('#view .cbw>.kqpv');
  if (e) e.remove();
}
