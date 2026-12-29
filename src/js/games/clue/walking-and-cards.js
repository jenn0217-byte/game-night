/* pawn walking: hallway path between two positions */
function cluePath(from, b) {
  const start = from[0] === 'x' ? [from.slice(1)] : ROOMS[+from.slice(1)].doors.map(([r, c]) => r + '_' + c);
  const goal = b[0] === 'x' ? new Set([b.slice(1)]) : new Set(ROOMS[+b.slice(1)].doors.map(([r, c]) => r + '_' + c));
  const prev = {},
    q = [...start];
  start.forEach(s => (prev[s] = null));
  while (q.length) {
    const cur = q.shift();
    if (goal.has(cur)) {
      const out = [];
      let c = cur;
      while (c != null) {
        out.unshift(c);
        c = prev[c];
      }
      return out;
    }
    const [r, c] = cur.split('_').map(Number);
    for (const [dr, dc] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const rr = r + dr,
        cc = c + dc;
      if (rr < 0 || rr >= BOARD_ROWS || cc < 0 || cc >= BOARD_COLUMNS || !HALL[rr * BOARD_COLUMNS + cc]) continue;
      const kk = rr + '_' + cc;
      if (!(kk in prev)) {
        prev[kk] = cur;
        q.push(kk);
      }
    }
  }
  return null;
}
/* words */
const clueLine = (game, ask) => `${cn(game, ask[0])}, with the ${cn(game, ask[1])}, in the ${cn(game, ask[2])}`;
function clueResult(game, latest, forMe) {
  const opp = other(me);
  if (!latest) return '';
  if (latest.card) {
    if (latest.from === 'witness')
      return latest.by === me
        ? `${latest.opp != null || game.v5 ? nameHtml(opp) + ' had none. ' : ''}The Witness showed you ${cn(game, latest.card)}`
        : `You had none. The Witness showed ${nameHtml(latest.by)} a card`;
    return latest.by === me
      ? `${nameHtml(opp)} showed you ${cn(game, latest.card)}`
      : `You showed ${nameHtml(latest.by)} ${cn(game, latest.card)}`;
  }
  if (game.v5) return latest.by === me ? 'Nobody could disprove it!' : `Nobody could disprove ${nameHtml(latest.by)}`;
  return latest.by === me ? `${nameHtml(opp)} couldn’t disprove it` : `You couldn’t disprove ${nameHtml(latest.by)}`;
}
function clueShownTo(game) {
  const opp = other(me),
    L = (game.log || []).filter(e => e.by === me && e.card);
  const a = [...new Set(L.filter(e => e.from !== 'witness').map(e => e.card))],
    b = [...new Set(L.filter(e => e.from === 'witness').map(e => e.card))];
  return (
    (a.length
      ? `<span class="lbl cshown">Shown to you by ${nameHtml(opp)}</span><div class="cardset cshownset">${a.map(c => cardHtml(game, c)).join('')}</div>`
      : '') +
    (b.length
      ? `<span class="lbl cshown kqw">Shown to you by the Witness</span><div class="cardset cshownset">${b.map(c => cardHtml(game, c)).join('')}</div>`
      : '')
  );
}
/* your cards: dealt at the start, reviewable any time */
const CARDS_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><rect x="3" y="6" width="10" height="14" rx="2" transform="rotate(-10 8 13)"/><rect x="10" y="4" width="10" height="14" rx="2" fill="currentColor" fill-opacity=".14" transform="rotate(8 15 11)"/></svg>';
function clueDealOpen(game) {
  if (!game || game.status !== 'active' || !(game.hands && game.hands[me] && game.hands[me].length)) return false;
  if (ui.g.dealSeen) return false;
  if (clueSceneStore('gn-clue-deal-' + game.id + '-' + me)) return false;
  if ((game.turns || 0) > 3 && (game.log || []).length) return false;
  return true;
}
function clueDealHtml(game) {
  const dotsStage = clueStageAt('dl|' + game.id + '|' + (game.status === 'setup' ? -7 : 1), 3),
    hand = game.hands[me],
    mine = myPawn(game, me),
    srt = [...hand].sort((a, b) => 'swr'.indexOf(a[0]) - 'swr'.indexOf(b[0]) || +a.slice(1) - +b.slice(1));
  return `<div class="kq-deal"><div class="kq-dl-in">${mine ? `<span class="kq-dl-pw">${cluePawn(SUS_COL[+mine.slice(1)])}</span>` : ''}<h3>You are ${mine ? cn(game, mine) : 'in'}</h3><p>Here are your ${hand.length} cards. None of them can be in the envelope, so they’re already crossed off your notes.</p>${game.v5 ? `<p class="kqwline"><b>The Witness</b> holds the extra 6 cards and shows one when ${nameHtml(other(me))} can’t.</p>` : ''}
    <div class="kq-dl-cards">${srt.map((c, j) => `<span class="kq-dl-c" style="--d:${80 + j * 85}ms;--r:${(j - (srt.length - 1) / 2) * 2}deg">${dotsStage < 1 ? '<span class="ccard kq9ph"></span>' : cardHtml(game, c)}</span>`).join('')}</div>
    ${dotsStage < 2 ? '' : '<p class="kq-dl-tip">Keep them secret. Tap the cards button on the board any time to look again.</p><button class="btn" data-act="clue-dealok">Got it</button>'}</div></div>`;
}
function clueCardsSheet(game, pad, log) {
  const tab = ui.g.tab || 'cards',
    h = [...(game.hands[me] || [])].sort(
      (a, b) => 'swr'.indexOf(a[0]) - 'swr'.indexOf(b[0]) || +a.slice(1) - +b.slice(1),
    ),
    mine = myPawn(game, me);
  const T = (v, l) => `<button class="kqtab${tab === v ? ' on' : ''}" data-act="clue-tab" data-v="${v}">${l}</button>`;
  const body =
    tab === 'notes'
      ? pad.replace('class="pad kqpad', 'class="pad-s kqpad')
      : tab === 'log'
        ? log
          ? `<ul class="log">${log}</ul>`
          : '<p class="sub">No suggestions yet.</p>'
        : `<span class="lbl">Your cards${mine ? ' · you are ' + cn(game, mine) : ''}</span><div class="cardset kqhand">${markedPiece('shand', h.map(c => cardHtml(game, c)).join(''))}</div>${clueShownTo(game)}${game.v5 ? '<p class="sub kqwnote"><b>The Witness</b> holds the extra 6 cards and shows one when ' + nameHtml(other(me)) + ' can’t.</p>' : ''}`;
  return `<div class="gp-sheet csheet kqsh kqcards"><div class="kqtabs">${T('cards', 'My cards')}${T('notes', 'Notes')}${T('log', 'Case log')}<button class="kqx" data-act="clue-cardsx" aria-label="Close">✕</button></div><div class="kqbody">${body}</div></div>`;
}
/* overlays */
let clueSceneShown = null,
  clueSceneTimer = 0;
/*
 * staged content. clueStageAt(key,max) is 0 the first time a key is seen and grows by one per frame up to
 * max. Each key has its own counter (the view builds a sheet and an overlay in the same pass).
 */
const clueStages = new Map();
/*
 * a stage step only adds nodes to a sheet or overlay: build the view and diff it, without the shell
 * work of a full render (fit, zoom, tint, badges)
 */
function clueLightUpdate(...args) {
  return throughSteps(clueLightUpdate, plainClueLightUpdate, args);
}
function plainClueLightUpdate() {
  const game = cur(),
    view = document.getElementById('view'),
    clue = G.clue,
    morphInto = window.morphInto;
  /* things clueAfter adds at runtime (tumbling dice, first-turn hint) need the full render that puts them back */
  if (
    !game ||
    game.type !== 'clue' ||
    route.screen !== 'game' ||
    !morphInto ||
    !morphInto.begin ||
    !view ||
    view.waitGame !== game.id ||
    ui.modal ||
    view.querySelector('.kq-roll,.gp-hint')
  ) {
    render();
    return;
  }
  let h,
    ok = false;
  morphInto.begin(true);
  try {
    h = clue.view(game);
  } catch (error) {
    morphInto.end(false);
    throw error;
  }
  attempt(() => {
    morphInto(view, h, t => {
      layoutGame(game, t);
      if (clue.mprep) clue.mprep(t, view);
      view.querySelectorAll('.cpw.moving').forEach(e => {
        const element = e.id && t.getElementById(e.id);
        if (element) element.classList.add('moving');
      });
    });
    ok = true;
  });
  morphInto.end(ok);
  if (!ok) render();
}
setTimeout(() => {
  const m0 = G.clue.mprep;
  G.clue.mprep = (element, v) => {
    if (m0) m0(element, v);
    const box = element.querySelector('.kq-scene'),
      b = box && v.querySelector(':scope>.kq-scene');
    if (box && b && box.getAttribute('data-at') === b.getAttribute('data-at')) {
      const attribute = b.getAttribute('style');
      if (attribute != null) box.setAttribute('style', attribute);
    }
  };
}, 0);
function clueSceneHtml(game, suggestion) {
  if (!clueSceneShown || clueSceneShown.at !== suggestion.at || clueSceneShown.g !== game.id) {
    clueSceneShown = { at: suggestion.at, g: game.id, t0: performance.now() };
    clueEffects('sting', { vol: 0.95 });
    clueVibrate(18);
    [0, 1, 2].forEach(j => clueEffects('thwip', { vol: 0.5 }, 40 + j * 80));
  }
  const el = Math.round(performance.now() - clueSceneShown.t0),
    dotsStage = clueStageAt('sc|' + game.id + '|' + suggestion.at, 2);
  const opp = other(me),
    pw = game.who && game.who[suggestion.by],
    ri = +suggestion.ask[2].slice(1);
  const mineC = suggestion.ask.filter(c => (game.hands[me] || []).includes(c));
  const resolved = (game.log || []).find(e => e.at >= suggestion.at && e.by === suggestion.by);
  const st =
    suggestion.by === me
      ? resolved
        ? resolved.card
          ? resolved.from === 'witness'
            ? `${nameHtml(opp)} had none. The Witness has one`
            : `${nameHtml(opp)} has one`
          : 'Nobody could disprove it!'
        : `${nameHtml(opp)} is checking their cards`
      : game.pending && game.pending.at === suggestion.at
        ? mineC.length
          ? 'You have one of these. Pick a card to show.'
          : ''
        : resolved && !resolved.card
          ? 'You have none of these'
          : resolved && resolved.from === 'witness'
            ? 'You have none of these. The Witness checks'
            : '';
  return `<div class="kq-scene" data-act="clue-scok" data-at="${suggestion.at}" style="--t:-${el}ms"><div class="kq-sc-in">${`<div class="kq-sc-room">${clueRoomPicture(game, ri)}<b>${cn(game, suggestion.ask[2])}</b></div>
    <p class="kq-sc-by">${game.chm ? `<span class="kq-sc-pw chface"><span class="chava">${CH.mini(suggestion.by, 'smug')}</span></span>` : pw ? `<span class="kq-sc-pw">${cluePawn(SUS_COL[+pw.slice(1)])}</span>` : ''}${suggestion.by === me ? 'You suggest' : esc(nameHtml(suggestion.by)) + ' suggests'}</p>
    <div class="kq-sc-cards">${suggestion.ask.map((c, j) => `<span class="kq-sc-c" style="--d:${j * 80}ms">${cardHtml(game, c)}</span>`).join('')}</div>`}${
    dotsStage < 1
      ? ''
      : `
    <p class="kq-sc-line">“${clueLine(game, suggestion.ask)}?”</p>${st ? `<p class="kq-sc-st">${st}${suggestion.by === me && !resolved ? '<span class="kq-dots"><i></i><i></i><i></i></span>' : ''}</p>` : ''}`
  }${dotsStage > 1 && game.chm ? clueChars(suggestion.by, 'smug', other(suggestion.by), resolved && !resolved.card ? 'happy' : 'shocked') : ''}<small>Tap to continue</small></div></div>`;
}
function clueChars(a, ma, b, mb) {
  const f = (p, m) =>
    `<span class="kqch"><span class="chm-${m}">${CH.full(p, m)}</span><b>${p === me ? 'You' : esc(nameHtml(p))}</b></span>`;
  return `<div class="kqchars">${f(a, ma)}${f(b, mb)}</div>`;
}
let clueAccuseStart = 0,
  clueAccuseTimer = 0;
/*
 * one clock per accusation on this phone. Before the verdict time nothing on screen or in the page
 * differs between right and wrong.
 */
const clueAccuseSeenBy = (game, accusation) => accusation.by === me || !!accusation.correct || game.status === 'done';
const clueAccuseVisible = (game, accusation) => (clueAccuseSeenBy(game, accusation) ? CLUE_VIEW_MS : 1500);
const clueAccuseElapsed = accusation =>
  accusation.at === -7 ? 9e4 : clueAccuseStart === accusation.at ? performance.now() - clueAccuseTimer : 0;
const clueAccuseRevealed = (game, accusation) =>
  clueAccuseElapsed(accusation) >= clueAccuseVisible(game, accusation) - 12;
function clueAccuseHtml(game, accusation) {
  const K = '|' + game.id + '|' + accusation.at,
    dotsStage = clueStageAt('ac' + K, 2),
    el = clueAccuseElapsed(accusation),
    opp = other(me),
    mine = accusation.by === me,
    see = clueAccuseSeenBy(game, accusation);
  const open = see && el >= CLUE_OPEN_MS - 12,
    revealed = clueAccuseRevealed(game, accusation),
    so = open ? clueStageAt('aco' + K, 1) : 0,
    sr = revealed ? clueStageAt('acr' + K, 2) : 0;
  const sol = [game.sol.s, game.sol.w, game.sol.r];
  const head = mine ? 'You accuse' : esc(nameHtml(accusation.by)) + ' accuses';
  const v = accusation.correct
    ? mine
      ? 'You solved it!'
      : `${esc(nameHtml(accusation.by))} solved it`
    : game.status === 'done' && !game.winner
      ? 'Nobody solved it'
      : mine
        ? 'Wrong. You’re out.'
        : `Wrong! ${esc(nameHtml(accusation.by))} is out.`;
  const sub = accusation.correct
    ? mine
      ? 'Case closed.'
      : 'Case closed. Here’s what really happened.'
    : game.status === 'done' && !game.winner
      ? 'Here’s what really happened.'
      : mine
        ? `Only you saw the case file. Keep showing cards when ${esc(nameHtml(opp))} suggests.`
        : 'The envelope stays sealed. Keep going, the case is yours to crack.';
  let chars = '';
  if (game.chm) {
    const A = CH.get(accusation.by),
      B = CH.get(other(accusation.by)),
      fa = accusation.correct ? A.win || 'cheer' : A.lose || 'cry',
      fb = accusation.correct ? B.lose || 'pout' : 'smug';
    const f = (p, m) =>
      `<span class="kqch"><span class="chm-${m}">${CH.full(p, m)}</span><b>${p === me ? 'You' : esc(nameHtml(p))}</b></span>`;
    chars = `<div class="kqchars${revealed ? '' : ' kqant'}">${dotsStage > 0 ? f(accusation.by, revealed && sr > 0 ? fa : 'happy') : ''}${dotsStage > 1 ? f(other(accusation.by), revealed && sr > 1 ? fb : 'happy') : ''}</div>`;
  }
  return `<div class="kq-env kq2${open ? ' open' : ''}${revealed ? ' rv' + (accusation.correct ? ' win' : '') + (see ? '' : ' shut') : ''}" data-act="clue-acok" data-at="${accusation.at}"><div class="kq-env-in"><p class="kq-ev-h">${head}</p><p class="kq-sc-line">“${clueLine(game, accusation.ask)}”</p>
    <div class="kq-envwrap"><div class="kq-env-cards">${sol
      .slice(0, !open ? 0 : so > 0 ? 3 : 1)
      .map(
        (c, j) =>
          `<span class="cflip kqf" style="--d:${(0.1 + j * 0.2).toFixed(2)}s"><span class="cback"><b>?</b></span>${cardHtml(game, c, revealed ? (accusation.ask[j] === c ? ' hit' : ' miss') : '')}</span>`,
      )
      .join('')}</div>
      <div class="kq-envelope"><span class="kq-flap"></span><span class="kq-seal">?</span><em>CONFIDENTIAL</em></div></div>
    <div class="kq-vbox">${revealed ? `<p class="kq-verdict ${accusation.correct ? 'ok' : 'bad'}">${v}</p><p class="kq-vsub">${sub}</p>` : `<p class="kq-wait">${mine ? 'Opening the envelope' : 'The envelope'}<span class="kq-dots"><i></i><i></i><i></i></span></p>`}</div>${chars}${revealed ? '<small>Tap to continue</small>' : ''}</div></div>`;
}
function clueHelp() {
  return `<div class="gp-sheet csheet kqsh kqhelp"><h3>How to play Clue</h3><ol>
  <li><b>${(cur() || {}).theme === 'apt' ? 'Solve the mystery.' : 'Solve the murder.'}</b> The suspect, weapon and room are sealed in the envelope in the middle.</li>
  <li><b>Roll and walk.</b> Tap a glowing square, or a room whose door you can reach. Corner rooms have secret passages across the board.</li>
  <li><b>Suggest in a room.</b> Name a suspect and weapon. They’re moved into that room with you.</li>
  <li><b>Disprove.</b> If ${esc(nameHtml(other(me)))} has any of the three cards, ${esc(nameHtml(other(me)))} must show you one in secret. Their phone only offers the cards they really hold, so nothing can be hidden. If they have none, the Witness checks its cards.</li>
  <li><b>Take notes.</b> Your own cards and every card you’re shown get crossed off for you. Tap the cards button to see your hand any time.</li>
  <li><b>Accuse when you’re sure,</b> on your turn while you’re inside a room. You can name any room. Right wins. Wrong puts you out, but you still show cards.</li>
  <li><b>One suggestion per visit.</b> If you get pulled into a room, you can suggest there next turn without rolling.</li></ol>
  <div class="kqwit"><h4>The Witness <span>2-player rule</span></h4>
  <p>Real Clue needs 3 or more players, so the cards are dealt three ways: 6 to you, 6 to ${esc(nameHtml(other(me)))}, and 6 to the Witness, a pretend third player the game runs for you.</p>
  <ul><li>When ${esc(nameHtml(other(me)))} can’t disprove your suggestion, the Witness checks its 6 cards and shows you one. It shows the same card again whenever it can, the way a real player would.</li>
  <li>If the Witness has none either, you’ll see “Nobody could disprove it!” Those cards aren’t in anyone’s hand, so they’re a big clue to what’s in the envelope.</li>
  <li>Cards the Witness shows you cross off in your notes just like the rest, so you can always see what’s left.</li>
  <li>Without the Witness, every card would be in one of your two hands and the case would be solved in a couple of turns.</li></ul></div>
  <div class="row gphf"><button class="btn" data-act="clue-helpx">Got it</button></div></div>`;
}
let clueFitTimer = 0;
let clueViewChanges = 0;
addEventListener(
  'resize',
  () => {
    clueViewChanges++;
  },
  true,
);
if (window.visualViewport)
  visualViewport.addEventListener(
    'resize',
    () => {
      clueViewChanges++;
    },
    true,
  );
function clueFitKey() {
  return 'v' + clueViewChanges;
}
