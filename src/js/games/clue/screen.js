/* Clue: the screen and its buttons */
G.clue = {
  morph: true,
  mprep(element, v) {
    const box = element.querySelector('.bar .drawer>summary');
    if (box) {
      box.textContent = 'Notes';
      box.setAttribute('aria-label', 'Cards and notes');
    }
    const b = element.querySelector('.bar.gbar'),
      lb = v.querySelector(':scope>.bar.gbar');
    if (b && lb && lb.className !== b.className) b.className = lb.className;
  },
  title: 'Clue',
  blurb: 'The classic mansion mystery. Real rules, with the Witness as a third hand.',
  busy: game => performance.now() < clueIsBusy || !!clueScene(game) || !!clueAccuseOpen(game) || !!clueDealOpen(game),
  modal() {
    const clue = ui.opt.clue;
    return `<h2>New game of Clue</h2>
    <div class="field"><span class="lbl">Setting</span>${optChips(
      'clue',
      'theme',
      Object.entries(CLUE_THEMES).map(([k, t]) => [k, t.label]),
      clue.theme,
    )}</div>
    <div class="field"><span class="lbl">Dice</span>${optChips(
      'clue',
      'dice',
      [
        ['1', 'One die (classic)'],
        ['2', 'Two dice (faster)'],
      ],
      String(clue.dice || '1'),
    )}</div>
    <div class="field"><span class="lbl">Players</span>${optChips(
      'clue',
      'chm',
      [
        ['1', 'Our characters'],
        ['0', 'Classic pawns'],
      ],
      String(clue.chm == null ? '1' : clue.chm),
    )}</div>
    <div class="panel" style="gap:8px"><h3>Real rules</h3><p class="sub" style="margin:0">You each pick a suspect. The 18 cards are dealt three ways: 6 to you, 6 to ${nameHtml(other(me || 'p1'))}, and 6 to the Witness. Roll and walk the halls, step into a room and suggest who did it and with what. ${nameHtml(other(me || 'p1'))} shows you a card in secret, and if ${nameHtml(other(me || 'p1'))} can’t, the Witness does. Accuse from inside a room when you’re sure. A wrong accusation puts you out.</p></div>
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
  after: game => clueAfter(game),
  myMove: game => {
    if (game.status === 'setup') return !(game.who && game.who[me]);
    if (game.status !== 'active') return false;
    if (game.pending) return game.pending.by !== me;
    return game.turn === me && !isOut(game, me);
  },
  sub(game) {
    if (game.status === 'setup')
      return game.who && game.who[me] ? `Waiting for ${nameOf(other(me))} to pick` : 'Pick your suspect';
    const o = nameOf(other(me)),
      l = (game.log || [])[0];
    if (game.status === 'done')
      return game.winner ? (game.winner === me ? 'You solved it' : `${o} solved it`) : 'Nobody solved it';
    const a = clueAccuseOpen(game);
    if (a && a.by !== me) return `${o} made an accusation`;
    if (game.pending)
      return game.pending.by === me ? `Waiting for ${o} to show a card` : `${o} asked you to show a card`;
    if (clueUnseen(game)) return l && l.from === 'witness' ? 'The Witness showed you a card' : `${o} showed you a card`;
    if (isOut(game, me)) return `You’re out · ${o} is still playing`;
    if (l) return clueResult(game, l).replace(/<[^>]+>/g, '');
    return `${CLUE_THEMES[game.theme]?.label || ''} · turn ${(game.turns || 0) + 1}`;
  },
  viewCase(game) {
    if (!game.v4)
      return `${head('Clue')}<div class="panel"><h3>Old board</h3><p class="sub" style="margin:0">This mystery was started on the old small board. Start a new one to play on the new board.</p><div class="row"><button class="btn" data-act="clue-again">New mystery</button><button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div></div>`;
    const opp = other(me),
      k = clueKnown(game, me),
      notes = (game.notes && game.notes[me]) || {},
      pick = ui.g.pick || (ui.g.pick = loadCluePicks(game));
    const setup = game.status === 'setup',
      amOut = isOut(game, me),
      myTurn = game.status === 'active' && !game.pending && game.turn === me && !amOut,
      spot = pawnPos(game, me) || 'x0_0';
    const blocked = new Set(Object.values(game.tok).filter(v => v[0] === 'x' && v !== spot));
    const reach = myTurn && game.phase === 'move' && !ui.g.acc ? clueReach(spot, game.roll, blocked) : null;
    const latest = (game.log || [])[0];
    const sent = !game.bot && ui.g.cSent && Date.now() - ui.g.cSent < 900;
    let pill = '',
      bot = '',
      sheet = '';
    const mine = myPawn(game, me),
      mySub = mine ? esc(suspectShortName(game.cats.s[+mine.slice(1)])) : '',
      pawn = myPawn(game, opp),
      opponentLine = pawn ? esc(suspectShortName(game.cats.s[+pawn.slice(1)])) : '';
    const scene = clueScene(game),
      acc = clueAccuseOpen(game),
      late = '';
    if (acc) clueAccuseArm(game, acc);
    const accuseSheet = !!acc;
    if (setup) {
      const taken = game.who[opp];
      if (game.who[me]) {
        pill = `Waiting for ${nameHtml(opp)} to pick`;
        bot = `<div class="gp-bot"></div>`;
      } else {
        pill = 'Pick your suspect';
        bot = '<div class="gp-bot"></div>';
        sheet = `<div class="gp-sheet csheet kqsh"><h3>Who are you this game?</h3><p class="sub">${taken ? `${nameHtml(opp)} is ${cn(game, taken)}. ` : ''}${cn(game, 's0')} always goes first.</p><div class="cprow big">${game.cats.s
          .map((n, i) => {
            const t = taken === 's' + i;
            return `<button class="cpk2 kqs kqpk${t ? ' dim' : ''}" data-act="clue-pickpawn" data-s="s${i}" ${t ? 'aria-disabled="true"' : ''} aria-label="${esc(n)}${t ? ', taken' : ''}"><i>${(game.theme || 'manor') === 'manor' && (window.GameArt || {})['cs_' + i] ? `<span class="kqpor" style="--c:${SUS_COL[i]}"><img src="${GameArt['cs_' + i]}" alt="" draggable="false"></span>` : cluePawn(SUS_COL[i])}</i><small>${esc(suspectShortName(n))}</small>${t ? `<em>${nameHtml(opp)}</em>` : ''}</button>`;
          })
          .join('')}</div></div>`;
        sheet = cluePickingWrap(game, sheet);
        if (clueSwapGame === game.id && clueStageAt('pk|' + game.id, 1) < 1) sheet = '';
      }
    } else if (game.status === 'done') {
      pill = game.winner
        ? game.winner === me
          ? '<b>You won!</b> You cracked the case'
          : `<b>${esc(nameOf(game.winner))} won!</b> ${nameHtml(game.winner)} cracked the case`
        : '<b>Case unsolved</b> Nobody solved it';
      bot = `<div class="gp-bot"><div class="gp-res"><button class="gp-btn" data-act="clue-case">See the case file</button><button class="gp-x" data-act="clue-again">Play again</button></div></div>`;
      if (ui.g.caseOpen)
        sheet = `<div class="gp-sheet csheet kqsh kqcase"><div class="kqcfh"><h3>The case file</h3><button class="kqx" data-act="clue-casex" aria-label="Close">✕</button></div><div class="cardset${ui.g.caseShown ? '' : ' flipin'}">${[game.sol.s, game.sol.w, game.sol.r].map((c, j) => `<span class="cflip" style="--d:${0.4 + j * 0.5}s"><span class="cback"><b>?</b></span>${cardHtml(game, c)}</span>`).join('')}</div><p class="sub kqcase">${clueLine(game, [game.sol.s, game.sol.w, game.sol.r])}.</p>${(
          game.accs || []
        )
          .filter(a => !a.correct)
          .map(a => `<p class="sub">${a.by === me ? 'You' : nameHtml(a.by)} guessed ${clueLine(game, a.ask)}.</p>`)
          .join(
            '',
          )}<div class="row"><button class="btn" data-act="clue-again">Play again</button><button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div></div>`;
    } else if (game.pending) {
      const ask = clueLine(game, game.pending.ask);
      if (game.pending.by === me) {
        pill = `${nameHtml(opp)} is checking their cards`;
        bot = `<div class="gp-bot"><div class="cwait kq-check">You suggested ${ask}<span class="kq-dots"><i></i><i></i><i></i></span></div></div>`;
      } else {
        const mineC = game.pending.ask.filter(c => game.hands[me].includes(c));
        pill = `Show ${nameHtml(game.pending.by)} a card`;
        bot = `<div class="gp-bot"></div>`;
        sheet = `<div class="gp-sheet csheet kqsh"${late}><h3>Show ${nameHtml(game.pending.by)} one card</h3><p class="sub">“${ask}?” You have ${mineC.length === 1 ? 'one of these' : mineC.length + ' of these'}. Only ${nameHtml(game.pending.by)} sees the card you pick.</p><div class="cardset">${mineC
          .map(c => {
            const before = (game.log || []).some(e => e.from === me && e.card === c);
            return `<button class="cardbtn${before ? ' kqbefore' : ''}" data-act="clue-show" data-c="${c}">${cardHtml(game, c)}${before ? '<em>Shown before</em>' : ''}</button>`;
          })
          .join('')}</div></div>`;
      }
    } else if (amOut) {
      pill = `You’re out. ${nameHtml(opp)} keeps going`;
      bot = `<div class="gp-bot"><div class="cwait">You still show cards when ${nameHtml(opp)} suggests</div></div>`;
    } else if (myTurn && ui.g.acc) {
      const A = ui.g.acc,
        ready = A.s && A.w && A.r;
      pill = 'Accusation';
      bot = '<div class="gp-bot"></div>';
      sheet = `<div class="gp-sheet csheet kqsh acc"><h3>Accuse</h3>${
        ui.g.accSure
          ? `<p class="sub"><b>${cn(game, A.s)}</b>, with the <b>${cn(game, A.w)}</b>, in the <b>${cn(game, A.r)}</b>.</p>${(() => {
              const kn = [A.s, A.w, A.r].filter(c => k[c]);
              return kn.length
                ? `<div class="kqwarn">⚠ You’ve already seen ${kn.map(c => '<b>' + cn(game, c) + '</b>').join(' and ')}, so ${kn.length > 1 ? 'they can’t' : 'it can’t'} be in the envelope. This accusation will lose.</div>`
                : '';
            })()}<p class="sub">You’ll open the envelope. If you’re wrong, you’re out of the game but still show cards.</p><div class="row"><button class="btn ghost" data-act="clue-accback">Back</button><button class="btn danger" data-act="clue-accgo">Open the envelope</button></div>`
          : `<p class="sub">Pick one of each. Cards you’ve seen have a ✕.</p>${(() => {
              const sg = clueStageAt('as|' + game.id + '|' + (A._t || (A._t = Date.now())), 2);
              return (
                cluePickRow(game, 's', A.s, 'clue-accpick', k) +
                (sg > 0 ? cluePickRow(game, 'w', A.w, 'clue-accpick', k) : '') +
                (sg > 1 ? cluePickRow(game, 'r', A.r, 'clue-accpick', k) : '')
              );
            })()}<div class="row"><button class="btn ghost" data-act="clue-acccancel">Cancel</button><button class="btn danger" data-act="clue-accsure" ${ready ? '' : 'aria-disabled="true"'}>Accuse</button></div>`
      }</div>`;
    } else if (myTurn && game.phase === 'roll') {
      const inRoom = spot[0] === 'r',
        ps = inRoom ? PASSAGE[+spot.slice(1)] : null,
        canStay = inRoom && (!!(game.pulled && game.pulled[me]) || !(game.sugIn && game.sugIn[me] === spot));
      pill =
        inRoom && game.pulled && game.pulled[me]
          ? `Pulled into the ${cn(game, spot)}`
          : inRoom
            ? `In the ${cn(game, spot)}: ${canStay ? 'stay, roll or accuse' : 'roll or accuse'}`
            : isOut(game, opp)
              ? `Your turn: roll (${nameHtml(opp)} is out)`
              : 'Your turn: roll';
      bot = `<div class="gp-bot kqbot n${1 + (ps != null) + !!canStay + inRoom}">${ps != null ? `<button class="gp-btn ghost" data-act="clue-passage">Passage</button>` : ''}${canStay ? '<button class="gp-btn ghost" data-act="clue-stay">Stay</button>' : ''}${inRoom ? '<button class="gp-btn ghost kqacc" data-act="clue-accuse">Accuse</button>' : ''}<button class="gp-btn croll" data-act="clue-roll">${clueDie(5, '', game.dice === 2 ? { dice: 2, rd: [5, 2] } : null)} Roll</button></div>`;
    } else if (myTurn && game.phase === 'move') {
      const any = reach && (reach.cells.size || reach.rooms.size);
      const rolling = lastRollKey(game) < 780;
      pill = rolling
        ? 'Rolling'
        : any
          ? `Rolled ${game.roll}: tap a glowing ${reach.rooms.size ? 'spot' : 'square'}`
          : 'Blocked in';
      bot = `<div class="gp-bot">${rolling ? '' : clueDie(game.roll, 'big', game)}${any || rolling ? '' : '<button class="gp-btn" data-act="clue-end">End turn</button>'}</div>`;
    } else if (myTurn && game.phase === 'suggest') {
      pill = `In the ${cn(game, spot)}: suggest`;
      bot = '<div class="gp-bot"></div>';
      sheet = `<div class="gp-sheet csheet kqsh"><h3>Suggest in the ${cn(game, spot)}</h3><p class="sub">Who did it, and with what? They’ll be moved in here.</p>${(() => {
        const sg = clueStageAt('sg|' + game.id + '|' + (game.turns || 0) + '|' + spot, 3);
        return (
          (sg > 1 ? cluePickRow(game, 's', pick.s, 'clue-pick', k) : '') +
          (sg > 2 ? cluePickRow(game, 'w', pick.w, 'clue-pick', k) : '')
        );
      })()}<div class="row">${game.moveFrom && game.moveFrom.pos ? '<button class="btn ghost cundo" data-act="clue-undo" aria-label="Undo move">↶</button>' : ''}<button class="btn ghost" data-act="clue-end">Skip</button><button class="btn cgo" data-act="clue-ask" ${pick.s && pick.w ? '' : 'aria-disabled="true"'}>Suggest</button></div><button class="link cacc" data-act="clue-accuse">Make an accusation instead</button></div>`;
      if (clueStageAt('sg|' + game.id + '|' + (game.turns || 0) + '|' + spot, 3) < 1) sheet = '';
    } else if (myTurn && game.phase === 'after') {
      pill = latest && latest.by === me ? clueResult(game, latest).replace(/^[^.]* had none\. /, '') : 'Your turn';
      bot = `<div class="gp-bot kqbot"><button class="gp-btn ghost kqacc" data-act="clue-accuse">Accuse</button><button class="gp-btn" data-act="clue-end">End turn</button></div>`;
    } else {
      pill = sent
        ? 'Sent'
        : latest && latest.by === opp && game.status === 'active'
          ? clueResult(game, latest).replace(/^[^.]* had none\. /, '')
          : `${nameHtml(opp)}’s turn`;
      bot = `<div class="gp-bot">${clueDie(1, 'dim', game.dice === 2 ? { dice: 2, rd: game.rd && game.rd.length ? game.rd : [1, 1] } : { rd: [game.roll && game.roll <= 6 ? game.roll : 1] })}</div>`;
    }
    if (accuseSheet) {
      pill = acc.by === me ? 'Opening the envelope' : `${nameHtml(acc.by)} opens the envelope`;
      bot = '<div class="gp-bot"></div>';
    }
    const deal = clueDealOpen(game);
    if (scene || acc || deal) sheet = '';
    if (ui.g.help) sheet = clueHelp();
    const pickingHidden = cluePickingHidden(game, setup && !game.who[me] && !ui.g.help && !scene && !acc && !deal);
    const hold = c =>
      (game.hands[me] || []).includes(c)
        ? me
        : (game.log || []).some(e => e.by === me && e.card === c)
          ? (game.log || []).find(e => e.by === me && e.card === c).from === 'witness'
            ? 'w'
            : opp
          : null;
    const lack = {};
    const L = (who, c) => {
      (lack[c] = lack[c] || {})[who] = 1;
    };
    (game.log || []).forEach(e => {
      if (e.by === me) {
        if (e.from !== opp && (game.v5 || e.card == null)) e.ask.forEach(c => L(opp, c));
        if (game.v5 && !e.card) e.ask.forEach(c => L('w', c));
      } else if (game.v5 && !e.card) e.ask.forEach(c => L('w', c));
    });
    const maybeWeapons = {};
    (game.log || []).forEach(e => {
      if (e.by === opp && e.from === 'witness') e.ask.forEach(c => (maybeWeapons[c] = 1));
    });
    const pad = `<div class="pad kqpad kqsimple"><div class="padtop"><span>Detective notes</span></div><div class="padhead"><span>Find the 3 cards hidden in the envelope. A crossed off card can't be in it. Your own cards and every card you are shown cross off by themselves. Tap a name to cross it off yourself. Tap it again to mark ✓ for your guess.</span></div>${[
      's',
      'w',
      'r',
    ]
      .map(cat => {
        const ids = game.cats[cat].map((_, i) => cat + i);
        const open = ids.filter(id => !k[id] && notes[id] !== 'x');
        return `<div class="padsec"><h4><span>${CAT[cat]}</span><i class="kqleft">${open.length === 1 ? '1 left. Found it!' : open.length + ' left'}</i></h4>${ids
          .map(id => {
            const auto = k[id],
              note = notes[id] || '';
            const lead =
                (open.length === 1 && open[0] === id) || (!auto && !!lack[id] && !!lack[id][opp] && !!lack[id].w),
              h = hold(id);
            const why = auto
              ? h === me
                ? 'your card'
                : h === 'w'
                  ? 'the Witness showed you'
                  : h
                    ? nameHtml(opp) + ' showed you'
                    : 'ruled out'
              : '';
            const cls = lead ? 'lead' : auto || note === 'x' ? 'out' : note === 'c' ? 'chk' : '';
            const mk = lead ? '!' : auto || note === 'x' ? '✕' : note === 'c' ? '✓' : '';
            return `<div class="prow kqrow ${cls}"><button class="kqpm" data-act="clue-note" data-c="${id}" ${auto ? 'disabled' : ''}><span class="nm">${cn(game, id)}${lead ? '<em>must be it</em>' : ''}</span>${why ? `<span class="kqwhy">${why}</span>` : ''}<span class="box">${mk}</span></button></div>`;
          })
          .join('')}</div>`;
      })
      .join('')}</div>`;
    const log =
      (game.log || [])
        .slice(0, 14)
        .map(
          e =>
            `<li class="${e.by}">${e.by === me ? 'You' : nameHtml(e.by)} suggested ${clueLine(game, e.ask)}. ${clueResult(game, e)}.</li>`,
        )
        .join('') +
      (game.accs || [])
        .filter(a => !a.correct)
        .map(
          a =>
            `<li class="${a.by} kqlacc">${a.by === me ? 'You' : nameHtml(a.by)} accused ${clueLine(game, a.ask)}. Wrong.</li>`,
        )
        .join('');
    ui.g._pad = pad;
    ui.g._log = log;
    const rev = !acc && !scene && !deal ? clueUnseen(game) : null;
    const reveal = rev
      ? `<div class="creveal" data-act="clue-revok" data-at="${rev.at}"><div class="crv-in"><p>${rev.from === 'witness' ? 'The Witness shows you' : nameHtml(rev.from) + ' shows you'}</p><span class="cflip one"><span class="cback"><b>?</b></span>${cardHtml(game, rev.card)}</span><p class="kqcap"><b>✓</b>Crossed off in your notes</p><small class="kqtapx">Tap anywhere to close</small></div></div>`
      : '';
    if (ui.g.cards && game.status !== 'setup' && !scene && !acc && !deal) sheet = clueCardsSheet(game, pad, log);
    const over = acc
      ? clueAccuseHtml(game, acc)
      : deal
        ? clueDealHtml(game)
        : scene
          ? clueSceneHtml(game, scene)
          : reveal;
    if (ui.g.kqTip && Date.now() < ui.g.kqTip.u) pill = '<span class="kqtip">' + esc(ui.g.kqTip.m) + '</span>';
    const top = `<div class="gp-top">${playerBadge(me, 'You', mySub, accuseSheet ? acc.by === me : myTurn || (game.pending && game.pending.by !== me), mine ? cluePlayerBadge(game, me, mine) : null)}<div class="gp-pill${accuseSheet ? '' : game.status === 'done' ? (game.winner === me ? ' kqwon' : ' kqlost') : (myTurn || (game.pending && game.pending.by !== me) || (setup && !game.who[me])) && !sent ? ' go' : ''}">${pill}</div>${playerBadge(opp, nameHtml(opp), isOut(game, opp) && !(accuseSheet && acc.by === opp) ? 'out' : opponentLine, accuseSheet ? acc.by === opp : game.status === 'active' && !game.pending && game.turn === opp, pawn ? cluePlayerBadge(game, opp, pawn) : null)}</div>`;
    const cap = '';
    const clueView = `<div class="gp gp-clue kq">${top}<div class="gp-mid"><div class="cbw">${clueBoard(game, reach)}${clueTokens(accuseSheet ? { ...game, status: 'active', pending: null, turn: acc.by, out: { ...(game.out || {}), [acc.by]: 0 } } : game)}</div>${cap}</div>${bot}<button class="gp-c l kqcb" data-act="clue-cards" aria-label="Your cards and notes">${CARDS_ICON}</button><button class="gp-c r" data-act="clue-help" aria-label="How to play">?</button></div>${pickingHidden}${sheet}${over}`;
    const clueDetails = `${markedPiece('cardsp', `<div class="panel cardsp">${clueShownTo(game)}<span class="lbl">Your cards${mine ? ' · you are ' + cn(game, mine) : ''}</span><div class="cardset">${markedPiece('hand', (game.hands[me] || []).map(c => cardHtml(game, c)).join(''), 0, !ui.drawerOpen)}</div>${game.v5 ? '<p class="sub kqwnote"><b>The Witness</b> holds the extra 6 cards and shows one when ' + nameHtml(other(me)) + ' can’t.</p>' : ''}</div>`, 1, !ui.drawerOpen)}${markedPiece('pad', pad, 1, !ui.drawerOpen)}${log ? markedPiece('logp', `<div class="panel logp"><h3>Case log</h3><ul class="log">${log}</ul></div>`, 1, !ui.drawerOpen) : ''}`;
    return cluePickingHead(clueDetails) + clueView;
  },
  async onTap(action, element, game) {
    const upd = (gg, p) =>
      store.update(gg.id, replaceFields(gg, p, ['sug', 'pending', 'lastRoll', 'moveFrom', 'accusation']));
    const focused = document.activeElement;
    if (focused && focused !== document.body && focused.blur && focused.closest && focused.closest('#view'))
      focused.blur();
    {
      const q = CLUE_ACTION_SOUNDS[action];
      if (q) clueEffects(q[0], q[1]);
    }
    if (action === 'clue-start') return this.start();
    if (!game) return;
    if (action === 'clue-again') return this.start(game.theme, game.dice);
    if (action === 'clue-help') {
      ui.g.help = true;
      ui.g.cards = false;
      render();
      return;
    }
    if (action === 'clue-cards') {
      ui.g.cards = !ui.g.cards;
      ui.g.help = false;
      render();
      return;
    }
    if (action === 'clue-cardsx') {
      ui.g.cards = false;
      render();
      return;
    }
    if (action === 'clue-tab') {
      ui.g.tab = element.dataset.v;
      render();
      return;
    }
    if (action === 'clue-dealok') {
      clueSceneStore('gn-clue-deal-' + game.id + '-' + me, 1);
      ui.g.dealSeen = 1;
      render();
      return;
    }
    if (action === 'clue-helpx') {
      ui.g.help = false;
      render();
      return;
    }
    if (action === 'clue-case') {
      ui.g.caseOpen = true;
      render();
      return;
    }
    if (action === 'clue-scok') {
      clueSceneSeen(game, +element.dataset.at);
      if (practice) {
        const k2 = 'gn-clue-sc-' + game.id + '-' + other(me);
        clueSceneStore(k2, Math.max(clueSceneStore(k2), +element.dataset.at));
      }

      render();
      return;
    }
    if (action === 'clue-acok') {
      const u = clueAccuseOpen(game);
      if (u && !clueAccuseRevealed(game, u)) {
        attempt(() => {
          const element = document.querySelector('#view .kq-envelope');
          if (element && element.animate && !LESS_MOTION)
            element.animate([{ scale: '1' }, { scale: '1.07' }, { scale: '1' }], { duration: 170, easing: 'ease-out' });
        });
        return;
      }
      clueAccuseSeen(game, +element.dataset.at);
      render();
      return;
    }
    if (action === 'clue-revok') {
      clueMarkSeen(game, +element.dataset.at);
      render();
      return;
    }
    if (action === 'clue-pickpawn' && game.status === 'setup' && !game.who[me]) {
      const s = element.dataset.s,
        opp = other(me);
      if (game.who[opp] === s) {
        clueEffects('thup', { vol: 0.45 });
        toast('Taken. Pick another suspect');
        return;
      }
      const patch = { who: { [me]: s } };
      if (game.who[opp]) {
        const first = +s.slice(1) < +game.who[opp].slice(1) ? me : opp;
        Object.assign(patch, { status: 'active', turn: first });
      }
      await upd(game, patch);
      if (patch.status) {
        const tm = `${patch.turn === me ? 'You go' : nameOf(opp) + ' goes'} first`;
        setTimeout(() => toast(tm), 650);
      }
      return;
    }
    const myTurn = game.status === 'active' && !game.pending && game.turn === me && !isOut(game, me),
      pawn = myPawn(game, me),
      spot = game.tok[pawn];
    switch (action) {
      case 'clue-roll':
        if (myTurn && game.phase === 'roll') {
          const d = game.dice === 2 ? [1 + randomInt(6), 1 + randomInt(6)] : [1 + randomInt(6)],
            r = d.reduce((a, b) => a + b, 0),
            at = now();
          if (practice) clueSceneStore('gn-clue-lr-' + game.id + '-' + other(me), at);
          await upd(game, { roll: r, rd: d, phase: 'move', pulled: { [me]: 0 }, lastRoll: { by: me, n: r, d, at } });
        }
        break;
      case 'clue-stay':
        if (
          myTurn &&
          game.phase === 'roll' &&
          spot[0] === 'r' &&
          (!!(game.pulled && game.pulled[me]) || !(game.sugIn && game.sugIn[me] === spot))
        )
          await upd(game, {
            phase: 'suggest',
            roll: null,
            pulled: { [me]: 0 },
            moveFrom: { pos: spot, phase: 'roll' },
          });
        break;
      case 'clue-passage': {
        if (!myTurn || game.phase !== 'roll' || spot[0] !== 'r') break;
        const to = PASSAGE[+spot.slice(1)];
        if (to != null)
          await upd(game, {
            tok: { [pawn]: 'r' + to },
            phase: 'suggest',
            roll: null,
            pulled: { [me]: 0 },
            sugIn: { [me]: '' },
            moveFrom: { pos: spot, phase: 'roll' },
          });
        break;
      }
      case 'clue-tap': {
        if (!myTurn || game.phase !== 'move') break;
        const pv = element && element.isPreview ? element : null;
        if (!pv && performance.now() - cluePreviewAt < 450) break;
        if (performance.now() < clueIsBusy - 300) {
          const lx = lastTap.x,
            ly = lastTap.y,
            wait = clueIsBusy - 300 - performance.now();
          clueEffects('tick', { pitch: 0.9, vol: 0.6 });
          attempt(() => {
            const element = document.createElement('i');
            element.className = 'kqrip';
            element.style.left = lx + 'px';
            element.style.top = ly + 'px';
            document.body.appendChild(element);
            setTimeout(() => element.remove(), 520);
          });
          clearTimeout(clueQuietTime);
          clueQuietTime = setTimeout(() => {
            const gameState = cur();
            if (
              gameState &&
              gameState.id === game.id &&
              gameState.status === 'active' &&
              gameState.phase === 'move' &&
              gameState.turn === me &&
              route.screen === 'game'
            ) {
              lastTap = { x: lx, y: ly };
              G.clue.act('clue-tap', element, gameState);
            }
          }, wait + 30);
          break;
        }
        const svg = document.getElementById('clue-svg');
        if (!svg) break;
        const point = svg.createSVGPoint();
        point.x = lastTap.x;
        point.y = lastTap.y;
        const matrix = svg.getScreenCTM();
        const q = matrix ? point.matrixTransform(matrix.inverse()) : { x: 0, y: 0 };
        const ux = q.x - BOARD_PADDING,
          uy = q.y - BOARD_PADDING,
          col = ux / CELL_UNIT,
          row = uy / CELL_UNIT,
          reach = clueReachFor(game);
        const ri = ROOMS.findIndex(Rm => isInRoom(Math.floor(row), Math.floor(col), Rm));
        const hit = pv ? pv.k : clueHit(reach, row, col);
        if (hit && hit[0] === 'r') return this.act('clue-move', { dataset: { c: hit } }, game);
        if (hit) return this.act('clue-step', { dataset: { c: hit } }, game);
        clueMiss(ri >= 0);
        break;
      }
      case 'clue-move':
        if (myTurn && game.phase === 'move')
          await upd(game, {
            tok: { [pawn]: element.dataset.c },
            phase: 'suggest',
            moveFrom: { pos: spot, phase: 'move' },
            sugIn: { [me]: '' },
          });
        break;
      case 'clue-undo': {
        const moveFrom = game.moveFrom;
        if (myTurn && game.phase === 'suggest' && moveFrom && moveFrom.pos) {
          ui.g.pick = {};
          await upd(game, { tok: { [pawn]: moveFrom.pos }, phase: moveFrom.phase || 'move', moveFrom: null });
        }
        break;
      }
      case 'clue-step':
        if (myTurn && game.phase === 'move') {
          ui.g.cSent = Date.now();
          await upd(game, { tok: { [pawn]: element.dataset.c }, sugIn: { [me]: '' }, ...clueAdvance(game) });
        }
        break;
      case 'clue-pick': {
        const pick = ui.g.pick || (ui.g.pick = {});
        pick[element.dataset.cat] = pick[element.dataset.cat] === element.dataset.c ? undefined : element.dataset.c;
        render();
        break;
      }
      case 'clue-ask': {
        if (!myTurn || game.phase !== 'suggest') break;
        const pick = ui.g.pick || {};
        if (!pick.s || !pick.w) break;
        const room = spot,
          ask = [pick.s, pick.w, room],
          opp = other(me),
          at = now();
        ui.g.pick = {};
        const patch = {
          tok: { [pick.s]: room },
          wpn: { [pick.w]: room },
          sug: { by: me, ask, at },
          moveFrom: null,
          sugIn: { [me]: room },
        };
        if (game.who[opp] === pick.s && game.tok[pick.s] !== room) patch.pulled = { [opp]: 1 };
        const has = ask.filter(c => (game.hands[opp] || []).includes(c));
        if (has.length) {
          patch.pending = { by: me, ask, at };
        } else {
          const wh = ask.filter(c => (game.hands.w || []).includes(c));
          const wsh = new Set(
            (game.log || []).filter(e => e.from === 'witness' && e.by === me && e.card).map(e => e.card),
          );
          const wpf = wh.filter(c => wsh.has(c));
          const card = wh.length ? (wpf.length ? wpf[randomInt(wpf.length)] : wh[randomInt(wh.length)]) : null;
          Object.assign(patch, {
            phase: 'after',
            log: [{ by: me, from: card ? 'witness' : null, opp, ask, card, at }, ...(game.log || [])].slice(0, 40),
          });
        }
        await upd(game, patch);
        break;
      }
      case 'clue-end':
        if (myTurn && game.phase !== 'roll') {
          ui.g.cSent = Date.now();
          await upd(game, clueAdvance(game));
        }
        break;
      case 'clue-show': {
        const pending = game.pending;
        if (!pending || pending.by === me) break;
        await upd(game, {
          log: [
            { by: pending.by, from: me, ask: pending.ask, card: element.dataset.c, at: now() },
            ...(game.log || []),
          ].slice(0, 40),
          pending: null,
          phase: 'after',
        });
        break;
      }
      case 'clue-mark': {
        const id = element.dataset.c,
          k2 = (element.dataset.w === 'w' ? 'w_' : 'k_') + id,
          note = ((game.notes && game.notes[me]) || {})[k2] || '';
        await upd(game, { notes: { [me]: { [k2]: note === '' ? 'y' : note === 'y' ? 'n' : '' } } });
        break;
      }
      case 'clue-note': {
        const id = element.dataset.c,
          note = ((game.notes && game.notes[me]) || {})[id] || '';
        await upd(game, { notes: { [me]: { [id]: note === 'x' ? 'c' : note === 'c' ? '' : 'x' } } });
        break;
      }
      case 'clue-notes': {
        const element = document.querySelector('#view .drawer');
        if (element) {
          element.open = true;
          ui.drawerOpen = true;
          const tgt = element.querySelector('.pad');
          if (tgt) setTimeout(() => tgt.scrollIntoView({ block: 'start' }), 60);
        }
        break;
      }
      case 'clue-accuse':
        if (myTurn && spot[0] !== 'r') {
          clueEffects('thup', { vol: 0.45 });
          toast('You can only accuse from inside a room');
          break;
        }
        if (myTurn) {
          ui.g.acc = { r: spot[0] === 'r' ? spot : undefined };
          ui.g.accSure = false;
          render();
        }
        break;
      case 'clue-accpick': {
        const A = ui.g.acc || (ui.g.acc = {});
        A[element.dataset.cat] = A[element.dataset.cat] === element.dataset.c ? undefined : element.dataset.c;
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
        const correct = A.s === game.sol.s && A.w === game.sol.w && A.r === game.sol.r;
        ui.g.acc = null;
        ui.g.accSure = false;
        const at = now(),
          accs = [...(game.accs || []), { by: me, ask, correct, at }];
        if (correct) {
          await upd(game, { status: 'done', winner: me, accusation: { by: me, ask, correct }, accs, pending: null });
          break;
        }
        const out = { ...(game.out || {}), [me]: 1 };
        if (P.every(p => out[p]))
          await upd(game, {
            status: 'done',
            winner: null,
            accusation: { by: me, ask, correct: false },
            accs,
            out: { [me]: 1 },
            pending: null,
          });
        else await upd(game, { accs, out: { [me]: 1 }, ...clueAdvance(game, { [me]: 1 }) });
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
let cluePreview = null,
  cluePreviewAt = 0;
function clueHit(reach, row, col) {
  const ri = ROOMS.findIndex(Rm => isInRoom(Math.floor(row), Math.floor(col), Rm));
  if (ri >= 0 && reach.rooms.has(ri)) return 'r' + ri;
  let best = null,
    bd = 1.25;
  reach.cells.forEach(cell => {
    const [r, c] = cell.split('_').map(Number);
    const distance = Math.hypot(r + 0.5 - row, c + 0.5 - col);
    if (distance < bd) {
      bd = distance;
      best = cell;
    }
  });
  return best ? 'x' + best : null;
}
function clueMiss(room) {
  clueEffects('tok', { pitch: 0.6, vol: 0.3 });
  attempt(() => {
    const element = document.createElement('i');
    element.className = 'kqrip kqmiss';
    element.style.left = lastTap.x + 'px';
    element.style.top = lastTap.y + 'px';
    document.body.appendChild(element);
    setTimeout(() => element.remove(), 420);
    const box = document.querySelector('#clue-svg .kqlitg');
    if (box && box.animate && !LESS_MOTION)
      box.animate([{ opacity: 1 }, { opacity: 0.3, offset: 0.4 }, { opacity: 1 }], {
        duration: 340,
        easing: 'ease-out',
      });
  });
  if (room) toast('That room is too far this turn');
}
function cluePreviewClear() {
  const element = document.querySelector('#view .cbw>.kqpv');
  if (element) element.remove();
}
