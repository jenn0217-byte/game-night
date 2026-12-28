/* Made by tools/one-phone-screens.js from public/games/mystery.js. Do not edit here. */
/*
 * Who Stole Christmas? Built like our Clue: visit a place, suggest, see a card, cross it off, accuse.
 * Old co-op version: tools/mystery_client_pre_pass.js.bak
 */
(function () {
  const { esc, paint } = L;
  const ui = { t: 'play', s: null, h: null, acc: false, as: null, ap: null, ah: null, turnKey: '' };
  // the painted map is ready before the first turn
  if (document.documentElement.classList.contains('tv')) new Image().src = './art/np-map.webp';
  const susFig = (p, id, mood) => {
    try {
      const b = CH.get('p1');
      return CH.svgFull(
        Object.assign({}, b, { freck: 0, mole: 0, gl: 0, ear: 0, hacc: 0, streak: 0 }, p.LOOKS[id]),
        mood,
      );
    } catch (_) {
      return '';
    }
  };
  const LIST = (p, t) => (t === 's' ? p.SUS : t === 'p' ? p.PLC : p.HOW);
  const nm = (p, k) => {
    const [t, id] = k.split(':');
    return (LIST(p, t).find(x => x[0] === id) || [])[1] || '';
  };
  const art = (p, k, cls) => {
    const [t, id] = k.split(':');
    return t === 's'
      ? `<i class="${cls || 'mfig'}">${susFig(p, id, '')}</i>`
      : `<i class="myi"><img class="myart" src="./art/${t === 'p' ? 'np' : 'myh'}-${id}.webp" alt=""></i>`;
  };
  const sugText = (p, S) =>
    `${esc(nm(p, 's:' + S.s))}, ${S.p === 'rink' ? 'at' : 'in'} the ${esc(nm(p, 'p:' + S.p))}, with ${esc(nm(p, 'h:' + S.h))}`;
  const trio = (p, S) =>
    `<div class="mytrio">${['s', 'p', 'h'].map((t, i) => `<u style="animation-delay:${i * 260}ms">${art(p, t + ':' + S[t], 'mfig')}</u>`).join('')}</div>`;
  // the three secret cards: face down until the case ends, then they turn over
  const envelope = p =>
    `<div class="myenv ${p.sol ? 'open' : ''}"><div>${['s', 'p', 'h']
      .map(
        (t, i) =>
          `<u style="animation-delay:${i * 500}ms">${p.sol ? art(p, t + ':' + p.sol[t], 'mfig') : '<b>?</b>'}</u>`,
      )
      .join('')}</div><span>${p.sol ? 'The answer' : 'Secret envelope'}</span></div>`;
  // phone: all 18 cards at a glance, the ones that can not be the answer crossed out
  const caseboard = (p, pv) => {
    const hand = pv.hand || [],
      seen = pv.seen || {},
      notes = pv.notes || {},
      gone = k => hand.includes(k) || seen[k] || notes[k] === 'x';
    const all = ['s', 'p', 'h'].flatMap(t => LIST(p, t).map(x => t + ':' + x[0])),
      n = all.filter(k => !gone(k)).length;
    return `<button class="mycb" data-a="my-tab" data-t="note"><b>Still possible <em>${n} of ${all.length}</em></b>${[
      ['s', 'Who'],
      ['p', 'Where'],
      ['h', 'How'],
    ]
      .map(
        ([t, w]) =>
          `<span class="mycbr"><small>${w}</small>${LIST(p, t)
            .map(
              ([id]) =>
                `<u class="${gone(t + ':' + id) ? 'gone' : notes[t + ':' + id] === '?' ? 'maybe' : ''}">${art(p, t + ':' + id)}</u>`,
            )
            .join('')}</span>`,
      )
      .join('')}</button>`;
  };
  // one big sign when a suggestion goes unanswered and when somebody accuses
  function callOut(p, N) {
    if (p.phase !== 'play' && p.acc)
      return L.moment({
        key: `${p.gid}:acc`,
        seat: p.acc.by,
        word: p.acc.ok ? 'Case closed!' : 'Wrong!',
        note: p.acc.ok ? `${N[p.acc.by]} caught ${nm(p, 's:' + p.acc.s)}` : `It was ${nm(p, 's:' + p.sol.s)}`,
        tone: p.acc.ok ? 'good' : 'bad',
        y: 30,
        ms: 3200,
      });
    if (p.step === 'seen' && p.shown && !p.shown.from)
      L.moment({
        key: `${p.gid}:${p.log.length}:none`,
        seat: p.turn,
        word: 'Nobody has it!',
        note: 'That is a big clue',
        tone: 'good',
        y: 30,
        ms: 2600,
      });
  }
  L.game('mystery', {
    title: 'Who Stole Christmas?',
    noLeadBan: true,
    noBubble: true /* Lavi's line covered a player card */,
    tv(el, S) {
      const p = S.pub,
        T = p.turn,
        PL = p.P || ['p1', 'p2'],
        O = p.showBy || L.other(T),
        sg = p.sug,
        OUT = p.out || {},
        over = p.phase !== 'play',
        N = S.names;
      // the board: 18 stepping stones in an oval around the clock tower, a door stone in front of each place
      const R = p.RING || 18,
        STN = [
          [600, 295],
          [720, 295],
          [840, 295],
          [960, 295],
          [1080, 295],
          [1200, 295],
          [1320, 295],
          [1320, 400],
          [1320, 500],
          [1320, 600],
          [1200, 600],
          [1080, 600],
          [960, 600],
          [840, 600],
          [720, 600],
          [600, 600],
          [600, 500],
          [600, 400],
        ],
        tile = k => {
          const q = STN[k % STN.length];
          return [q[0] / 16.72, q[1] / 9.41];
        }; // stones on the loop road of the painted map (1672x941)
      const BPOS = {
        shop: [18, 27],
        stable: [50, 26],
        forest: [80, 27],
        mail: [69, 55],
        kitchen: [17, 95],
        rink: [17, 59],
      };
      const doors = Object.values(p.DOOR || {}),
        reach = !over && p.step === 'move' ? p.reach || [] : [];

      const place = ([id, name]) => {
        const sol = p.sol && p.sol.p === id,
          hot = sg && sg.p === id && !over,
          [x, y] = BPOS[id];
        return `<div class="mybd ${hot ? 'hot' : ''} ${sol ? 'sol' : ''} ${reach.includes(id) ? 'can' : ''} ${y > 50 ? 'low' : ''}" style="left:${x}%;top:${y}%"><b>${esc(name)}</b>${hot ? `<span class="mytok"><i class="mysus">${susFig(p, sg.s, 'shocked')}</i><i class="myhow"><img src="./art/myh-${sg.h}.webp" alt=""></i></span>` : ''}</div>`;
      };
      const toks = PL.map(s => {
        const inP = p.pos[s] && BPOS[p.pos[s]],
          grp = PL.filter(q => (inP ? p.pos[q] === p.pos[s] : !p.pos[q] && p.at[q] === p.at[s])),
          gi = grp.indexOf(s),
          off = (gi - (grp.length - 1) / 2) * (inP ? 5 : 2.6) /* pawns side by side */,
          [x, y] = inP ? [inP[0] + off, inP[1] - 21] : tile(p.at ? p.at[s] : 0);
        return `<span class="mypawn bfwho ${s} ${!over && s === T ? 'on' : ''} ${OUT[s] ? 'myout' : ''}" style="left:${x + (inP ? 0 : off)}%;top:${y}%">${L.av(s)}</span>`;
      }).join('');
      const PIP = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
      const die =
        !over && p.roll
          ? `<div class="mydie" data-k="${p.log.length}-${p.turn}-${p.roll}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<i class="${PIP[p.roll].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`
          : !over && p.step === 'roll'
            ? '<div class="mydie wait"><b>?</b></div>'
            : '';
      const map = `<div class="mymap board town">${Array.from({ length: R }, (_, k) => {
        const [x, y] = tile(k);
        return `<i class="mydot ${doors.includes(k) ? 'door' : ''}" style="left:${x}%;top:${y}%"></i>`;
      }).join('')}${die}${p.PLC.map(place).join('')}${toks}${envelope(p)}</div>`;
      const mini = t =>
        LIST(p, t)
          .map(([id, name]) => {
            const k = t + ':' + id,
              sol = p.sol && p.sol[t] === id,
              hot = sg && !over && sg[t] === id;
            return `<div class="mymini ${sol ? 'sol' : ''} ${hot ? 'hot' : ''}">${art(p, k, 'myfig2')}<span>${esc(name)}</span></div>`;
          })
          .join('');
      const status = over
        ? ''
        : p.step === 'roll'
          ? `${esc(N[T])} is about to roll`
          : p.step === 'move'
            ? `${esc(N[T])} rolled a ${p.roll}. Where to?`
            : p.step === 'suggest'
              ? `${esc(N[T])} is ${p.pos[T] === 'rink' ? 'at' : 'in'} the ${esc(nm(p, 'p:' + p.pos[T]))}. Who and how?`
              : p.step === 'show'
                ? `${esc(N[O])} must show ${esc(N[T])} a card`
                : p.shown && p.shown.from === 'lavi'
                  ? `Lavi showed ${esc(N[T])} a card`
                  : p.shown && p.shown.from
                    ? `${esc(N[p.shown.from])} showed ${esc(N[T])} a card`
                    : 'Nobody could show a card!';
      const wonBy = s =>
        p.acc && (p.acc.win ? p.acc.win === s : (p.acc.ok && p.acc.by === s) || (!p.acc.ok && p.acc.by !== s));
      const plate = s =>
        `<div class="dgp ${s} ${!over && s === T ? 'dr' : ''} ${OUT[s] && !over ? 'myoutp' : ''}"><span class="rl ${!over && s !== T && !OUT[s] && !(p.step === 'show' && s === O) ? 'wt' : ''}">${over ? (wonBy(s) ? (p.acc.ok ? 'Solved it' : 'Wins') : p.acc.by === s || OUT[s] ? 'Wrong guess' : 'Beaten to it') : s === T ? 'Turn' /* turn */ /* turn */ : p.step === 'show' && s === O ? 'Shows a card' : OUT[s] ? 'Out' : 'Waiting'}</span>${L.fig(s, over ? (wonBy(s) ? 'cheer' : 'cry') : s === T ? 'happy' : '', 'dgf')}<b class="nm">${esc(N[s])}</b><span class="mycnt">${p.counts[s]} cards</span></div>`;
      const from = l =>
        l.from === 'none'
          ? 'no card shown'
          : l.from === 'lavi'
            ? 'Lavi showed a card'
            : l.from
              ? esc(N[l.from]) + ' showed a card'
              : '...';
      paint(
        el,
        `<div class="my2"><div class="my2l"><div class="thead"><span class="pill y">Who Stole Christmas?</span><span class="pill">Round ${p.round}</span><span class="pill">Find the 3 secret cards${'' /* pill */}</span></div>
          ${map}<div class="mystrip">${mini('s')}</div><div class="mystrip">${mini('h')}</div></div>
        <div class="my2r"><div class="dgpl2 cnpl ${PL.length > 2 ? 'mypl' + Math.min(PL.length, 6) : ''}">${PL.map(plate).join('')}</div>
          ${
            over
              ? `<div class="card mysug ${p.acc.ok ? 'ok' : 'no'}"><span>${esc(N[p.acc.by])} accused</span><b>${sugText(p, p.acc)}</b><em>${p.acc.ok ? 'Right! Case closed.' : 'Wrong. The answer was ' + sugText(p, p.sol) /* ans */ + (PL.length > 2 && p.acc.win ? '. ' + esc(N[p.acc.win]) + ' wins as the last detective standing.' : '')}</em>${trio(p, p.sol)}</div>`
              : sg
                ? `<div class="card mysug"><span>${esc(N[sg.by])} suggests</span>${trio(p, sg)}<b>${sugText(p, sg)}</b><em>${status}</em></div>`
                : `<div class="card mysug wait"><span>Round ${p.round}</span><b>${status}</b></div>`
          }
          ${!over && !p.log.length ? `<div class="card mycase"><i class="mycl">${L.laviSVG('judge', 'xmas')}</i><span><b>Case file</b>Every suggestion lands here, with who showed a card. ${PL.length > 2 ? 'The first detective after you who holds a match shows you one card. A wrong accusation puts you out.' : `Lavi is the witness: she has ${p.counts.lavi} cards and shows one when nobody else can.`}${'' /* case */}</span></div>` : ''}<div class="mylog">${p.log
            .slice() /* case */
            .reverse()
            .map(
              l =>
                `<div class="${l.by}">${L.av(l.by)}<span><b>${esc(nm(p, 's:' + l.s))}</b> · ${esc(nm(p, 'p:' + l.p))} · ${esc(nm(p, 'h:' + l.h))}<small>${from(l)}</small></span></div>`,
            )
            .join('')}</div></div></div>`,
      );
      const k = p.gid + ':' + p.log.length + p.step + p.phase;
      if (el.__k !== k) {
        el.__k = k;
        if (p.step === 'seen') L.sfx(p.shown && p.shown.from ? 'pop' : 'drum');
        if (p.step === 'move') L.sfx('drum');
        if (over) L.sfx(p.acc.ok ? 'win' : 'buzz');
        callOut(p, N);
      }
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat,
        PL = p.P || ['p1', 'p2'],
        o = PL.length > 2 ? p.showBy : L.other(me),
        pv = S.priv || {},
        OUT = p.out || {},
        mine = p.turn === me,
        N = S.names,
        hand = pv.hand || [],
        seen = pv.seen || {},
        notes = pv.notes || {};
      el.classList.toggle('seatblu', me === 'p1');
      if (p.over || p.phase !== 'play') {
        const W = p.acc && p.acc.win,
          won = p.acc && (W ? W === me : (p.acc.ok && p.acc.by === me) || (!p.acc.ok && p.acc.by !== me));
        if (PL.length > 2 && p.acc)
          return paint(
            el,
            `<div class="bfres"><div class="bfrc ${won ? 'good' : 'bad'}"><span class="jphl">${L.laviSVG(won ? 'cheer' : 'sad', 'xmas')}</span><b class="h">${won ? (p.acc.ok ? 'You cracked the case!' : 'Last detective standing. You win!') : p.acc.ok ? esc(N[p.acc.by]) + ' cracked the case' : esc(N[W]) + ' wins as the last detective standing'}</b><span>It was ${p.sol ? sugText(p, p.sol) : ''}</span></div></div>`,
          );
        return paint(
          el,
          `<div class="bfres"><div class="bfrc ${won ? 'good' : 'bad'}"><span class="jphl">${L.laviSVG(won ? 'cheer' : 'sad', 'xmas')}</span><b class="h">${/* result */ won ? (p.acc && p.acc.by === me ? 'You cracked the case!' : 'You win! ' + esc(N[o]) + ' accused the wrong one') : p.acc && p.acc.by === me ? 'Wrong guess, so you lose. ' + esc(N[o]) + ' wins.' : esc(N[o]) + ' cracked the case first.'}</b><span>It was ${p.sol ? sugText(p, p.sol) : ''}</span></div></div>`,
        );
      }
      const tk = p.gid + ':' + p.log.length + ':' + p.turn;
      if (ui.turnKey !== tk) {
        ui.turnKey = tk;
        ui.s = ui.h = null;
        ui.acc = false;
        ui.as = ui.ap = ui.ah = null;
      }
      const tabs = `<div class="tabs my3"><button class="${ui.t === 'play' ? 'on' : ''}" data-a="my-tab" data-t="play">${mine || pv.canShow ? 'Your move' : 'Table'}</button><button class="${ui.t === 'note' ? 'on' : ''}" data-a="my-tab" data-t="note">Notebook</button><button class="${ui.t === 'hand' ? 'on' : ''}" data-a="my-tab" data-t="hand">My cards (${hand.length})</button></div>`;
      const chip = (t, sel, act) =>
        `<div class="mygrid">${LIST(p, t)
          .map(([id, name]) => {
            const k = t + ':' + id,
              known = hand.includes(k) ? 'mine' : seen[k] ? 'seen' : notes[k] === 'x' ? 'x' : '';
            return `<button class="mycell ${sel === id ? 'pk' : ''} ${known ? 'kn' : ''}" data-a="${act}" data-t="${t}" data-id="${id}">${art(p, k)}<span>${esc(name)}</span>${known ? `<small>${known === 'mine' ? 'your card' : known === 'seen' ? 'seen' : 'crossed off'}</small>` : ''}</button>`;
          })
          .join('')}</div>`;
      let body = '';
      if (ui.t === 'hand')
        body = `<p class="hs">None of these ${hand.length} is a secret card. Only you can see them.${'' /* hand */}</p><div class="mygrid">${hand.map(k => `<div class="mycell kn2">${art(p, k)}<span>${esc(nm(p, k))}</span></div>`).join('')}</div>`;
      else if (ui.t === 'note') {
        const cell = t =>
          LIST(p, t)
            .map(([id, name]) => {
              const k = t + ':' + id,
                st = hand.includes(k) ? 'mine' : seen[k] ? 'seen' : notes[k] === '?' ? 'q' : notes[k] || '';
              return `<button class="mynb ${st}" ${st === 'mine' || st === 'seen' ? 'disabled' : `data-a="my-note" data-k="${k}"`}><b>${st === 'mine' || st === 'seen' || st === 'x' ? '✗' : st === 'q' ? '?' : ''}</b><span>${esc(name)}</span><small>${st === 'mine' ? 'your card' : st === 'seen' ? (seen[k] === 'lavi' ? 'Lavi showed you' : esc(N[seen[k]]) + ' showed you') : st === 'x' ? 'crossed off' : st === 'q' ? 'maybe' : ''}</small></button>`;
            })
            .join('');
        body = `<p class="hs">Cards you hold or were shown cross off by themselves. Tap any other to cross it off, tap again for a maybe.</p><p class="mylab2">Who</p><div class="mynbs">${cell('s')}</div><p class="mylab2">Where</p><div class="mynbs">${cell('p')}</div><p class="mylab2">How</p><div class="mynbs">${cell('h')}</div>`;
      } else if (pv.canShow)
        body = `<div class="bfqc"><p class="bfph">${esc(N[p.turn])} suggests ${sugText(p, p.sug)}</p></div><p class="hs">You must show one of these. Only ${esc(N[p.turn])} will see it.</p><div class="mygrid big">${pv.canShow.map(k => `<button class="mycell pk" data-a="my-show" data-k="${k}">${art(p, k)}<span>${esc(nm(p, k))}</span><small>Show this</small></button>`).join('')}</div>${caseboard(p, pv)}`;
      else if (!mine)
        body = `<div class="bfres mywait"><div class="bfrc">${p.sug ? trio(p, p.sug) : `<span class="mywho">${L.full(p.turn, '')}</span>`}<b class="h">${p.step === 'roll' ? esc(N[p.turn]) + ' is about to roll' : p.step === 'move' ? esc(N[p.turn]) + ' rolled a ' + p.roll : p.step === 'suggest' ? esc(N[p.turn]) + ' is about to suggest' : p.sug ? esc(N[p.turn]) + ' suggested' : ''}</b>${p.sug ? `<span>${sugText(p, p.sug)}</span><span>${p.step === 'show' && p.showBy ? esc(N[p.showBy]) + ' is showing a card' : p.shown ? (p.shown.from === me ? 'You showed a card' : p.shown.from === 'lavi' ? 'Lavi showed a card' : p.shown.from ? esc(N[p.shown.from]) + ' showed a card' : 'Nobody could show a card') : ''}</span>` : ''}</div><p class="note">${OUT[me] ? 'You are out of the case, but you still show cards when asked.' : 'Tap the board to open your notebook.'}</p></div>${caseboard(p, pv)}`;
      else if (ui.acc)
        body = `<p class="hs"><b>Accusation.</b> Right and you win. ${PL.length > 2 ? 'Wrong and you are out (you still show cards).' : `Wrong and ${esc(N[o])} wins.`}</p><p class="mylab2">Who</p>${chip('s', ui.as, 'my-as')}<p class="mylab2">Where</p>${chip('p', ui.ap, 'my-as')}<p class="mylab2">How</p>${chip('h', ui.ah, 'my-as')}<div class="row mystick"><button class="btn ghost" data-a="my-accoff">Back</button><button class="btn ${ui.as && ui.ap && ui.ah ? 'pink' : 'ghost'}" data-a="my-accgo">Accuse!</button></div>`;
      else if (p.step === 'roll')
        body = `<div class="bfres" style="flex:none"><div class="bfrc"><span class="jphl">${L.laviSVG('point', 'xmas')}</span><b class="h">Your turn</b><span>${p.pos[me] ? 'You are in the ' + esc(nm(p, 'p:' + p.pos[me])) + '. Roll to walk somewhere new.' : 'Roll the die, then walk to a place.'}</span></div></div><div class="row"><button class="btn pink big" data-a="my-roll">Roll the die</button></div>${caseboard(p, pv)}`;
      else if (p.step === 'move') {
        const R = p.RING,
          D = p.DOOR,
          nxt = d => {
            for (let i = 1; i <= R; i++) {
              const k = (((p.at[me] + d * i) % R) + R) % R,
                id = Object.keys(D).find(x => D[x] === k);
              if (id) return [id, i];
            }
          },
          cw = nxt(1),
          ccw = nxt(-1),
          rc = p.reach || [];
        const walk = (d, [id, n]) =>
          `<button class="btn ghost" data-a="my-walk" data-d="${d}"><i class="mywimg">${art(p, 'p:' + id)}</i><span>Walk ${p.roll} toward the ${esc(nm(p, 'p:' + id))}<small>${n > p.roll ? n - p.roll + ' more to the door' : n === p.roll ? 'lands on the door' : 'walks past it'}</small></span></button>`;
        body = `<div class="bfqc"><p class="bfph">You rolled a ${p.roll}</p></div>${rc.length ? `<p class="hs">You can reach ${rc.length === 1 ? 'this place' : 'these places'}. Tap one to go in.</p><div class="mygrid">${rc.map(id => `<button class="mycell pk" data-a="my-move" data-id="${id}">${art(p, 'p:' + id)}<span>${esc(nm(p, 'p:' + id))}</span>${hand.includes('p:' + id) ? '<small>your card</small>' : seen['p:' + id] ? '<small>seen</small>' : ''}</button>`).join('')}</div><p class="hs">Or keep walking:</p>` : `<p class="hs">No door is close enough this turn. Pick a direction to walk.</p>`}<div class="mywalk">${walk(1, cw)}${walk(-1, ccw)}</div>${rc.length > 3 ? '' : caseboard(p, pv)}`;
      } else if (p.step === 'suggest')
        body = `<div class="bfqc"><p class="bfph">You are ${p.pos[me] === 'rink' ? 'at' : 'in'} the ${esc(nm(p, 'p:' + p.pos[me]))}</p></div><p class="mylab2">Who did it here?</p>${chip('s', ui.s, 'my-pick')}<p class="mylab2">How?</p>${chip('h', ui.h, 'my-pick')}<div class="row mystick"><button class="btn ghost" data-a="my-accon">Accuse instead</button><button class="btn ${ui.s && ui.h ? 'pink' : 'ghost'}" data-a="my-sug">Suggest</button></div>`;
      else if (p.step === 'show')
        body = `<div class="bfres"><div class="bfrc"><span class="jphl">${L.laviSVG('judge', 'xmas') /* art */}</span><b class="h">${esc(N[p.showBy || o])} is picking a card to show you</b>${trio(p, p.sug)}<span>${sugText(p, p.sug)}</span></div></div>${caseboard(p, pv)}`;
      else
        body = `<div class="bfres" style="flex:none"><div class="bfrc ${pv.card ? 'good' : ''}">${pv.card ? `<u class="mycard">${art(p, pv.card, 'mfig')}</u><span>${p.shown.from === 'lavi' ? 'Lavi' : esc(N[p.shown.from])} showed you</span><b class="h">${esc(nm(p, pv.card))}</b><span>Crossed off in your notebook</span>` : `<span class="jphl">${L.laviSVG('shocked', 'xmas')}</span><b class="h">Nobody could show a card</b><span>${sugText(p, p.sug)}. Unless one is yours, think about what that means.</span>`}</div></div>${caseboard(p, pv)}<div class="row mystick"><button class="btn ghost" data-a="my-accon">Accuse</button><button class="btn pink" data-a="my-done">End my turn</button></div>`;
      paint(el, tabs + body);
    },
    act(a, b, S) {
      const re = () => GameViews.mystery.ph(document.getElementById('gm'), L.state),
        d = b.dataset;
      if (a === 'my-tab') {
        ui.t = d.t;
        re();
      }
      if (a === 'my-roll') {
        L.g('roll');
        L.buzz && L.buzz(25);
      }
      if (a === 'my-move') L.g('move', { p: d.id });
      if (a === 'my-walk') L.g('move', { d: +d.d });
      if (a === 'my-pick') {
        ui[d.t] = ui[d.t] === d.id ? null : d.id;
        re();
      }
      if (a === 'my-sug' && ui.s && ui.h) L.g('suggest', { s: ui.s, h: ui.h });
      if (a === 'my-show') L.g('show', { c: d.k });
      if (a === 'my-done') L.g('done');
      if (a === 'my-note') L.g('note', { k: d.k });
      if (a === 'my-accon') {
        ui.acc = true;
        ui.as = ui.s;
        ui.ah = ui.h;
        ui.ap = S.pub.pos[L.seat];
        re();
      }
      if (a === 'my-accoff') {
        ui.acc = false;
        re();
      }
      if (a === 'my-as') {
        const k = 'a' + d.t;
        ui[k] = ui[k] === d.id ? null : d.id;
        re();
      }
      if (a === 'my-accgo' && ui.as && ui.ap && ui.ah) {
        L.g('accuse', { s: ui.as, p: ui.ap, h: ui.ah });
        L.buzz && L.buzz(30);
      }
    },
  });
})();
