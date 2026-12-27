/* pawn walking: hallway path between two positions */
function cluePath(a, b) {
  const start = a[0] === 'x' ? [a.slice(1)] : ROOMS[+a.slice(1)].doors.map(([r, c]) => r + '_' + c);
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
      if (rr < 0 || rr >= BR || cc < 0 || cc >= BC || !HALL[rr * BC + cc]) continue;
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
const kqLine = (g, a) => `${cn(g, a[0])}, with the ${cn(g, a[1])}, in the ${cn(g, a[2])}`;
function kqResult(g, e, forMe) {
  const opp = other(me);
  if (!e) return '';
  if (e.card) {
    if (e.from === 'witness')
      return e.by === me
        ? `${e.opp != null || g.v5 ? nm(opp) + ' had none. ' : ''}The Witness showed you ${cn(g, e.card)}`
        : `You had none. The Witness showed ${nm(e.by)} a card`;
    return e.by === me ? `${nm(opp)} showed you ${cn(g, e.card)}` : `You showed ${nm(e.by)} ${cn(g, e.card)}`;
  }
  if (g.v5) return e.by === me ? 'Nobody could disprove it!' : `Nobody could disprove ${nm(e.by)}`;
  return e.by === me ? `${nm(opp)} couldn’t disprove it` : `You couldn’t disprove ${nm(e.by)}`;
}
function clueShownTo(g) {
  const opp = other(me),
    L = (g.log || []).filter(e => e.by === me && e.card);
  const a = [...new Set(L.filter(e => e.from !== 'witness').map(e => e.card))],
    b = [...new Set(L.filter(e => e.from === 'witness').map(e => e.card))];
  return (
    (a.length
      ? `<span class="lbl cshown">Shown to you by ${nm(opp)}</span><div class="cardset cshownset">${a.map(c => cardHtml(g, c)).join('')}</div>`
      : '') +
    (b.length
      ? `<span class="lbl cshown kqw">Shown to you by the Witness</span><div class="cardset cshownset">${b.map(c => cardHtml(g, c)).join('')}</div>`
      : '')
  );
}
/* your cards: dealt at the start, reviewable any time */
const KQ_CARDS_ICO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><rect x="3" y="6" width="10" height="14" rx="2" transform="rotate(-10 8 13)"/><rect x="10" y="4" width="10" height="14" rx="2" fill="currentColor" fill-opacity=".14" transform="rotate(8 15 11)"/></svg>';
function kqDealU(g) {
  if (!g || g.status !== 'active' || !(g.hands && g.hands[me] && g.hands[me].length)) return false;
  if (ui.g.dealSeen) return false;
  if (kqLS('gn-clue-deal-' + g.id + '-' + me)) return false;
  if ((g.turns || 0) > 3 && (g.log || []).length) return false;
  return true;
}
function kqDealHtml(g) {
  const stg = kqStage('dl|' + g.id + '|' + (g.status === 'setup' ? -7 : 1), 3),
    h = g.hands[me],
    mine = myPawn(g, me),
    srt = [...h].sort((a, b) => 'swr'.indexOf(a[0]) - 'swr'.indexOf(b[0]) || +a.slice(1) - +b.slice(1));
  return `<div class="kq-deal"><div class="kq-dl-in">${mine ? `<span class="kq-dl-pw">${kqPawn(SUS_COL[+mine.slice(1)])}</span>` : ''}<h3>You are ${mine ? cn(g, mine) : 'in'}</h3><p>Here are your ${h.length} cards. None of them can be in the envelope, so they’re already crossed off your notes.</p>${g.v5 ? `<p class="kqwline"><b>The Witness</b> holds the extra 6 cards and shows one when ${nm(other(me))} can’t.</p>` : ''}
    <div class="kq-dl-cards">${srt.map((c, j) => `<span class="kq-dl-c" style="--d:${80 + j * 85}ms;--r:${(j - (srt.length - 1) / 2) * 2}deg">${stg < 1 ? '<span class="ccard kq9ph"></span>' : cardHtml(g, c)}</span>`).join('')}</div>
    ${stg < 2 ? '' : '<p class="kq-dl-tip">Keep them secret. Tap the cards button on the board any time to look again.</p><button class="btn" data-act="clue-dealok">Got it</button>'}</div></div>`;
}
function kqCardsSheet(g, pad, log) {
  const tab = ui.g.tab || 'cards',
    h = [...(g.hands[me] || [])].sort((a, b) => 'swr'.indexOf(a[0]) - 'swr'.indexOf(b[0]) || +a.slice(1) - +b.slice(1)),
    mine = myPawn(g, me);
  const T = (v, l) => `<button class="kqtab${tab === v ? ' on' : ''}" data-act="clue-tab" data-v="${v}">${l}</button>`;
  const body =
    tab === 'notes'
      ? pad.replace('class="pad kqpad', 'class="pad-s kqpad')
      : tab === 'log'
        ? log
          ? `<ul class="log">${log}</ul>`
          : '<p class="sub">No suggestions yet.</p>'
        : `<span class="lbl">Your cards${mine ? ' · you are ' + cn(g, mine) : ''}</span><div class="cardset kqhand">${gnMk('shand', h.map(c => cardHtml(g, c)).join(''))}</div>${clueShownTo(g)}${g.v5 ? '<p class="sub kqwnote"><b>The Witness</b> holds the extra 6 cards and shows one when ' + nm(other(me)) + ' can’t.</p>' : ''}`;
  return `<div class="gp-sheet csheet kqsh kqcards"><div class="kqtabs">${T('cards', 'My cards')}${T('notes', 'Notes')}${T('log', 'Case log')}<button class="kqx" data-act="clue-cardsx" aria-label="Close">✕</button></div><div class="kqbody">${body}</div></div>`;
}
/* overlays */
let KQ_SC = null,
  KQ_SCT = 0;
/*
 * staged content. kqStage(key,max) is 0 the first time a key is seen and grows by one per frame up to
 * max. Each key has its own counter (the view builds a sheet and an overlay in the same pass).
 */
const KQ_STG = new Map();
/*
 * a stage step only adds nodes to a sheet or overlay: build the view and diff it, without the shell
 * work of a full render (fit, zoom, tint, badges)
 */
function kqLite(...args) {
  return throughSteps(kqLite, plainKqLite, args);
}
function plainKqLite() {
  const g = cur(),
    v = document.getElementById('view'),
    T = G.clue,
    M = window.morphInto;
  /* things clueAfter adds at runtime (tumbling dice, first-turn hint) need the full render that puts them back */
  if (
    !g ||
    g.type !== 'clue' ||
    route.screen !== 'game' ||
    !M ||
    !M.begin ||
    !v ||
    v.__mg !== g.id ||
    ui.modal ||
    v.querySelector('.kq-roll,.gp-hint')
  ) {
    render();
    return;
  }
  let h,
    ok = false;
  M.begin(true);
  try {
    h = T.view(g);
  } catch (e) {
    M.end(false);
    throw e;
  }
  try {
    M(v, h, t => {
      layoutGame(g, t);
      if (T.mprep) T.mprep(t, v);
      v.querySelectorAll('.cpw.moving').forEach(e => {
        const x = e.id && t.getElementById(e.id);
        if (x) x.classList.add('moving');
      });
    });
    ok = true;
  } catch (e) {
    report(e);
  }
  M.end(ok);
  if (!ok) render();
}
setTimeout(() => {
  const m0 = G.clue.mprep;
  G.clue.mprep = (t, v) => {
    if (m0) m0(t, v);
    const a = t.querySelector('.kq-scene'),
      b = a && v.querySelector(':scope>.kq-scene');
    if (a && b && a.getAttribute('data-at') === b.getAttribute('data-at')) {
      const st = b.getAttribute('style');
      if (st != null) a.setAttribute('style', st);
    }
  };
}, 0);
function kqSceneHtml(g, s) {
  if (!KQ_SC || KQ_SC.at !== s.at || KQ_SC.g !== g.id) {
    KQ_SC = { at: s.at, g: g.id, t0: performance.now() };
    kqFx('sting', { vol: 0.95 });
    kqBuzz(18);
    [0, 1, 2].forEach(j => kqFx('thwip', { vol: 0.5 }, 40 + j * 80));
  }
  const el = Math.round(performance.now() - KQ_SC.t0),
    stg = kqStage('sc|' + g.id + '|' + s.at, 2);
  const opp = other(me),
    pw = g.who && g.who[s.by],
    ri = +s.ask[2].slice(1);
  const mineC = s.ask.filter(c => (g.hands[me] || []).includes(c));
  const resolved = (g.log || []).find(e => e.at >= s.at && e.by === s.by);
  const st =
    s.by === me
      ? resolved
        ? resolved.card
          ? resolved.from === 'witness'
            ? `${nm(opp)} had none. The Witness has one`
            : `${nm(opp)} has one`
          : 'Nobody could disprove it!'
        : `${nm(opp)} is checking their cards`
      : g.pending && g.pending.at === s.at
        ? mineC.length
          ? 'You have one of these. Pick a card to show.'
          : ''
        : resolved && !resolved.card
          ? 'You have none of these'
          : resolved && resolved.from === 'witness'
            ? 'You have none of these. The Witness checks'
            : '';
  return `<div class="kq-scene" data-act="clue-scok" data-at="${s.at}" style="--t:-${el}ms"><div class="kq-sc-in">${`<div class="kq-sc-room">${kqRoomPic(g, ri)}<b>${cn(g, s.ask[2])}</b></div>
    <p class="kq-sc-by">${g.chm ? `<span class="kq-sc-pw chface"><span class="chava">${CH.mini(s.by, 'smug')}</span></span>` : pw ? `<span class="kq-sc-pw">${kqPawn(SUS_COL[+pw.slice(1)])}</span>` : ''}${s.by === me ? 'You suggest' : esc(nm(s.by)) + ' suggests'}</p>
    <div class="kq-sc-cards">${s.ask.map((c, j) => `<span class="kq-sc-c" style="--d:${j * 80}ms">${cardHtml(g, c)}</span>`).join('')}</div>`}${
    stg < 1
      ? ''
      : `
    <p class="kq-sc-line">“${kqLine(g, s.ask)}?”</p>${st ? `<p class="kq-sc-st">${st}${s.by === me && !resolved ? '<span class="kq-dots"><i></i><i></i><i></i></span>' : ''}</p>` : ''}`
  }${stg > 1 && g.chm ? clueChars(s.by, 'smug', other(s.by), resolved && !resolved.card ? 'happy' : 'shocked') : ''}<small>Tap to continue</small></div></div>`;
}
function clueChars(a, ma, b, mb) {
  const f = (p, m) =>
    `<span class="kqch"><span class="chm-${m}">${CH.full(p, m)}</span><b>${p === me ? 'You' : esc(nm(p))}</b></span>`;
  return `<div class="kqchars">${f(a, ma)}${f(b, mb)}</div>`;
}
let KQ_ACS = 0,
  KQ_ACT = 0;
/*
 * one clock per accusation on this phone. Before the verdict time nothing on screen or in the page
 * differs between right and wrong.
 */
const kqAccSee = (g, a) => a.by === me || !!a.correct || g.status === 'done';
const kqAccVt = (g, a) => (kqAccSee(g, a) ? KQ_VT : 1500);
const kqAccEl = a => (a.at === -7 ? 9e4 : KQ_ACS === a.at ? performance.now() - KQ_ACT : 0);
const kqAccRv = (g, a) => kqAccEl(a) >= kqAccVt(g, a) - 12;
function kqAccHtml(g, a) {
  const K = '|' + g.id + '|' + a.at,
    stg = kqStage('ac' + K, 2),
    el = kqAccEl(a),
    opp = other(me),
    mine = a.by === me,
    see = kqAccSee(g, a);
  const open = see && el >= KQ_OPEN - 12,
    rv = kqAccRv(g, a),
    so = open ? kqStage('aco' + K, 1) : 0,
    sr = rv ? kqStage('acr' + K, 2) : 0;
  const sol = [g.sol.s, g.sol.w, g.sol.r];
  const head = mine ? 'You accuse' : esc(nm(a.by)) + ' accuses';
  const v = a.correct
    ? mine
      ? 'You solved it!'
      : `${esc(nm(a.by))} solved it`
    : g.status === 'done' && !g.winner
      ? 'Nobody solved it'
      : mine
        ? 'Wrong. You’re out.'
        : `Wrong! ${esc(nm(a.by))} is out.`;
  const sub = a.correct
    ? mine
      ? 'Case closed.'
      : 'Case closed. Here’s what really happened.'
    : g.status === 'done' && !g.winner
      ? 'Here’s what really happened.'
      : mine
        ? `Only you saw the case file. Keep showing cards when ${esc(nm(opp))} suggests.`
        : 'The envelope stays sealed. Keep going, the case is yours to crack.';
  let chars = '';
  if (g.chm) {
    const A = CH.get(a.by),
      B = CH.get(other(a.by)),
      fa = a.correct ? A.win || 'cheer' : A.lose || 'cry',
      fb = a.correct ? B.lose || 'pout' : 'smug';
    const f = (p, m) =>
      `<span class="kqch"><span class="chm-${m}">${CH.full(p, m)}</span><b>${p === me ? 'You' : esc(nm(p))}</b></span>`;
    chars = `<div class="kqchars${rv ? '' : ' kqant'}">${stg > 0 ? f(a.by, rv && sr > 0 ? fa : 'happy') : ''}${stg > 1 ? f(other(a.by), rv && sr > 1 ? fb : 'happy') : ''}</div>`;
  }
  return `<div class="kq-env kq2${open ? ' open' : ''}${rv ? ' rv' + (a.correct ? ' win' : '') + (see ? '' : ' shut') : ''}" data-act="clue-acok" data-at="${a.at}"><div class="kq-env-in"><p class="kq-ev-h">${head}</p><p class="kq-sc-line">“${kqLine(g, a.ask)}”</p>
    <div class="kq-envwrap"><div class="kq-env-cards">${sol
      .slice(0, !open ? 0 : so > 0 ? 3 : 1)
      .map(
        (c, j) =>
          `<span class="cflip kqf" style="--d:${(0.1 + j * 0.2).toFixed(2)}s"><span class="cback"><b>?</b></span>${cardHtml(g, c, rv ? (a.ask[j] === c ? ' hit' : ' miss') : '')}</span>`,
      )
      .join('')}</div>
      <div class="kq-envelope"><span class="kq-flap"></span><span class="kq-seal">?</span><em>CONFIDENTIAL</em></div></div>
    <div class="kq-vbox">${rv ? `<p class="kq-verdict ${a.correct ? 'ok' : 'bad'}">${v}</p><p class="kq-vsub">${sub}</p>` : `<p class="kq-wait">${mine ? 'Opening the envelope' : 'The envelope'}<span class="kq-dots"><i></i><i></i><i></i></span></p>`}</div>${chars}${rv ? '<small>Tap to continue</small>' : ''}</div></div>`;
}
function clueHelp() {
  return `<div class="gp-sheet csheet kqsh kqhelp"><h3>How to play Clue</h3><ol>
  <li><b>${(cur() || {}).theme === 'apt' ? 'Solve the mystery.' : 'Solve the murder.'}</b> The suspect, weapon and room are sealed in the envelope in the middle.</li>
  <li><b>Roll and walk.</b> Tap a glowing square, or a room whose door you can reach. Corner rooms have secret passages across the board.</li>
  <li><b>Suggest in a room.</b> Name a suspect and weapon. They’re moved into that room with you.</li>
  <li><b>Disprove.</b> If ${esc(nm(other(me)))} has any of the three cards, ${esc(nm(other(me)))} must show you one in secret. Their phone only offers the cards they really hold, so nothing can be hidden. If they have none, the Witness checks its cards.</li>
  <li><b>Take notes.</b> Your own cards and every card you’re shown get crossed off for you. Tap the cards button to see your hand any time.</li>
  <li><b>Accuse when you’re sure,</b> on your turn while you’re inside a room. You can name any room. Right wins. Wrong puts you out, but you still show cards.</li>
  <li><b>One suggestion per visit.</b> If you get pulled into a room, you can suggest there next turn without rolling.</li></ol>
  <div class="kqwit"><h4>The Witness <span>2-player rule</span></h4>
  <p>Real Clue needs 3 or more players, so the cards are dealt three ways: 6 to you, 6 to ${esc(nm(other(me)))}, and 6 to the Witness, a pretend third player the game runs for you.</p>
  <ul><li>When ${esc(nm(other(me)))} can’t disprove your suggestion, the Witness checks its 6 cards and shows you one. It shows the same card again whenever it can, the way a real player would.</li>
  <li>If the Witness has none either, you’ll see “Nobody could disprove it!” Those cards aren’t in anyone’s hand, so they’re a big clue to what’s in the envelope.</li>
  <li>Cards the Witness shows you cross off in your notes just like the rest, so you can always see what’s left.</li>
  <li>Without the Witness, every card would be in one of your two hands and the case would be solved in a couple of turns.</li></ul></div>
  <div class="row gphf"><button class="btn" data-act="clue-helpx">Got it</button></div></div>`;
}
let KQ_FITT = 0;
let KQ_VPN = 0;
addEventListener(
  'resize',
  () => {
    KQ_VPN++;
  },
  true,
);
if (window.visualViewport)
  visualViewport.addEventListener(
    'resize',
    () => {
      KQ_VPN++;
    },
    true,
  );
function kqFitKey() {
  return 'v' + KQ_VPN;
}
