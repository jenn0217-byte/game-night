/* WORD DUEL */
/* secret-word sheets: Return submits (the Start button is the form's default button), and the sheet
   follows the on-screen keyboard so Start is never hidden behind it */
document.addEventListener('submit', event => {
  if (event.target.closest && event.target.closest('.wgform')) event.preventDefault();
});
if (window.visualViewport) {
  visualViewport.addEventListener('resize', fitModal);
  visualViewport.addEventListener('scroll', fitModal);
}
document.addEventListener('focusin', event => {
  if (event.target.closest && event.target.closest('.wgform')) setTimeout(fitModal, 60);
});
const WORD_DUEL_INPUT =
  'autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send"';
/* one step to set a word: the sheet opens with the field focused (inside the tap, so iOS shows its keyboard) */
document.addEventListener('click', event => {
  const target =
    event.target.closest && event.target.closest('[data-act="new"][data-k="wordle"],[data-act="wordle-again"]');
  if (!target || !me) return;
  const g = cur();
  if (
    target.dataset.act === 'wordle-again' &&
    g &&
    (rematchGameOf(g) ||
      (g.rematchId && games.some(game => game.id === g.rematchId && game.status !== 'done' && !game.archived)))
  )
    return;
  if (target.dataset.act === 'new') ui.rematchFrom = null;
  else if (g) ui.wgFrom = g.id;
  openModal('new-wordle');
  const element = document.getElementById('wd-new');
  if (element) {
    element.focus({ preventScroll: true });
  }
});
/* first-time hint capsule: shown once per phone, never again */
let wordDuelHintState = null;
const wordDuelHintOn = () => {
  if (wordDuelHintState == null) {
    wordDuelHintState = Saved.get('gn-hint-wordle') !== '1';
  }
  return wordDuelHintState;
};
const wordDuelHintDone = () => {
  if (wordDuelHintState === false) return;
  wordDuelHintState = false;
  Saved.set('gn-hint-wordle', '1');
};
/* in-scene reaction line: the capsule says what the guess did for a second, then goes back */
/* A new guess turns its tiles over one after the other. Until the last one lies there nothing else tells the
   answer: not the words above, not the keys, not the result card. */
const WORD_TILE_MS = 300, // from one tile to the next
  WORD_TILE_HALF_MS = 250, // half turned: the tile stands on its edge and takes its color
  WORD_TURN_MS = 1700, // the whole row
  WORD_HOP_MS = 900; // a solved row hops afterwards
let wordDuelBusyUntil = 0;
holdResultCard('wordle', () => performance.now() < wordDuelBusyUntil);
/* the best color every letter has had so far */
function wordDuelKeys(guesses, target) {
  const keys = {},
    rank = { c: 3, p: 2, a: 1 };
  for (const guess of guesses)
    wordFeedback(guess, target).forEach((color, j) => {
      if (rank[color] > (rank[keys[guess[j]]] || 0)) keys[guess[j]] = color;
    });
  return keys;
}
function wordDuelKeyColors(guesses, target) {
  for (const [letter, color] of Object.entries(wordDuelKeys(guesses, target))) {
    const key = document.querySelector(`.wgw.wd .key[data-l="${letter}"]`);
    if (!key) continue;
    key.classList.remove('c', 'p', 'a');
    key.classList.add(color);
  }
}
function sayWordDuel(txt, cls) {
  const element = document.querySelector('.wgw.wd .wgmid .wgcap');
  if (!element) return;
  const old = element.className,
    html = element.innerHTML;
  element.className = 'wgcap say ' + (cls || '');
  element.textContent = txt;
  clearTimeout(ui.g.wdSayT);
  ui.g.wdSayT = setTimeout(() => {
    const element = document.querySelector('.wgw.wd .wgmid .wgcap');
    if (element && element.classList.contains('say')) {
      element.className = old;
      element.innerHTML = html;
    }
  }, 1200);
}
/* in-game secret sheet: when the keyboard is up, pin the sheet to the top of what's visible so Lock it in stays on screen */
function wordDuelFitSheet() {
  const element = document.querySelector('#view form.wdsheet'),
    viewport = window.visualViewport;
  if (!element) return;
  const focused = document.activeElement;
  const kbUp =
    focused &&
    element.contains(focused) &&
    viewport &&
    (viewport.height < window.innerHeight - 80 || window.innerHeight < 420);
  element.classList.toggle('kbup', !!kbUp);
  element.style.top = kbUp ? viewport.offsetTop + 8 + 'px' : '';
}
if (window.visualViewport) {
  visualViewport.addEventListener('resize', () => setTimeout(wordDuelFitSheet, 30));
  visualViewport.addEventListener('scroll', wordDuelFitSheet);
}
document.addEventListener('focusin', event => {
  if (event.target.id === 'wd-secret') setTimeout(wordDuelFitSheet, 60);
});
document.addEventListener('focusout', event => {
  if (event.target.id === 'wd-secret') setTimeout(wordDuelFitSheet, 60);
});
const WORD_DUEL_PICK =
  'ABOVE ACORN ACTOR ADULT AGENT ALARM ALBUM ALIEN ALLEY AMBER ANGEL ANKLE APPLE APRON ARENA ARROW ATTIC AWARD BACON BADGE BAGEL BAKER BASIC BASIL BATCH BEACH BEARD BEGIN BELLS BENCH BERRY BIRCH BIRDS BLACK BLANK BLAZE BLEND BLIMP BLOCK BLOOM BLUSH BOARD BOATS BONUS BOOTH BOOTS BRAID BRAIN BRAVE BREAD BRICK BRIDE BROOK BROOM BROWN BRUSH BUDDY BUGGY BUILD BUNCH BUNNY BURST CABIN CABLE CAMEL CANAL CANDY CANOE CARDS CARGO CAROL CARRY CATCH CAUSE CEDAR CHAIN CHAIR CHALK CHARM CHASE CHEEK CHEER CHESS CHEST CHICK CHIEF CHILD CHILI CHILL CHOIR CIDER CLASS CLEAN CLIFF CLIMB CLOCK CLOUD CLOVE CLOWN COACH COAST COCOA COLOR COMET CORAL COUCH COUNT COVER CRAFT CRANE CRASH CRATE CRAWL CREAM CRISP CROWN CRUMB CRUSH CRUST CURLY CURVE DAILY DAISY DANCE DECOY DELTA DENIM DEPTH DIARY DINER DITCH DIZZY DONUT DOUGH DOZEN DRAFT DRAIN DREAM DRESS DRIFT DRILL DRINK DRIVE DRUMS EAGLE EARTH EASEL ELBOW ELVES EMBER EMPTY ENJOY ENTER EQUAL ERASE EVENT EXTRA FABLE FAIRY FANCY FEAST FENCE FERRY FEVER FIBER FIELD FINAL FLAME FLASH FLASK FLEET FLOAT FLOCK FLOOR FLOSS FLOUR FLUTE FOCUS FOGGY FORCE FORTY FRAME FRESH FRIED FRONT FROST FRUIT FUDGE FUNNY FUZZY GAMES GHOST GIANT GIFTS GLASS GLAZE GLEAM GLOBE GLOVE GLOWS GOOSE GRAIN GRAND GRAPE GRASS GRAVY GREEN GRILL GROUP GUARD GUESS GUEST GUIDE HABIT HANDY HAPPY HATCH HAVEN HEART HEDGE HELLO HIKER HINGE HOBBY HOLLY HONEY HORSE HOTEL HOUND HOUSE HUMAN HUMOR HURRY IDEAL IGLOO INDEX IVORY JELLY JEWEL JOLLY JUICE JUMBO KAYAK KNEEL KNIFE KNOCK KOALA LABEL LADLE LARGE LASER LATTE LAUGH LAYER LEAFY LEARN LEASH LEMON LEVEL LEVER LIGHT LILAC LIMIT LINEN LLAMA LOBBY LOCAL LODGE LOYAL LUCKY LUNAR LUNCH MAGIC MANGO MAPLE MAYOR MEDAL MELON MERIT MERRY METAL MIGHT MINER MITTS MIXER MOCHA MODEL MONEY MONTH MOTEL MOTOR MOUNT MOUSE MOUTH MOVIE MURAL MUSIC NACHO NERVE NIGHT NINJA NOBLE NOISE NORTH NOVEL NURSE OCEAN OLIVE ONION OPERA ORBIT ORDER ORGAN OTTER PAINT PANDA PANEL PANIC PAPER PARKA PARTY PASTA PATCH PATIO PAUSE PEACH PEARL PEDAL PENNY PERCH PETAL PHONE PHOTO PIANO PILOT PINCH PIXEL PIZZA PLAID PLANE PLANT PLATE PLAZA PLUCK PLUSH POINT POLAR PORCH POUCH POUND POWER PRESS PRICE PRIDE PRINT PRIZE PROUD PUPIL PUPPY PURSE QUACK QUEEN QUEST QUICK QUIET QUILT RADAR RADIO RANCH RAPID RELAX REPLY RIDER RIGHT RIVAL RIVER ROAST ROBIN ROBOT ROCKY ROSES ROUND ROUTE ROYAL RUGBY RULER SAINT SALAD SALSA SANDY SAUCE SCALE SCARE SCARF SCENE SCENT SCOOP SCORE SCOUT SEVEN SHADE SHAPE SHARE SHARK SHARP SHEEP SHELF SHELL SHIFT SHINE SHINY SHIRT SHORE SHORT SILLY SIREN SKATE SKIES SKILL SKIRT SKULL SLEDS SLEEP SLICE SLIDE SLIME SLOTH SMALL SMART SMELL SMILE SMOKE SNACK SNAIL SNAKE SNEAK SNORE SNOWY SOLAR SOLID SONGS SOUND SOUTH SPACE SPARE SPARK SPEAK SPEED SPELL SPICE SPILL SPINE SPOON SPORT SPRAY SQUAD SQUID STACK STAGE STAIR STAMP STAND STARS START STEAK STEAM STICK STONE STOOL STORE STORM STORY STRAW STUDY STYLE SUGAR SUNNY SUSHI SWEAT SWEET SWING SWIRL SWORD SYRUP TABLE TACOS TEACH TEETH TENTS THICK THORN THREE THUMB TIARA TIGER TIMER TOAST TODAY TOOTH TOPIC TORCH TOTAL TOUCH TOWEL TOWER TRACK TRADE TRAIL TRAIN TREAT TREES TRICK TRUCK TRUNK TRUST TULIP TWINS TWIST UNCLE UNDER UNITE UPPER VALUE VAULT VIDEO VIOLA VISIT VOICE WAGER WAGON WAIST WATCH WATER WAVES WEDGE WEIRD WHALE WHEAT WHEEL WHISK WHITE WHOLE WIDTH WITCH WOMAN WOODS WORLD WORTH WRIST WRITE YOUNG YOUTH ZEBRA'.split(
    ' ',
  );
const wordDuelClean = raw =>
  String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
function wordDuelCheck(raw) {
  const w = wordDuelClean(raw);
  if (!w) return { w, msg: '', ok: false };
  if (w.length < 5) return { w, msg: `${5 - w.length} more letter${w.length === 4 ? '' : 's'}`, ok: false };
  if (w.length > 5)
    return { w, msg: `That’s ${w.length} letters. Word Duel words are exactly 5.`, ok: false, bad: true };
  if (!WORD_DUEL_WORDS.has(w))
    return {
      w,
      msg: looksLikeWord(w)
        ? 'Not in our word list. Tap again to use it anyway.'
        : 'That isn’t a word. Pick a real 5-letter word.',
      ok: false,
      soft: looksLikeWord(w),
      bad: true,
    };
  return { w, msg: 'Looks good!', ok: true };
}
const wordDuelTiles = raw => {
  const w = wordDuelClean(raw);
  return `<span class="wdtiles">${Array.from({ length: 5 }, (_, i) => `<i class="${w[i] ? 'on' : ''}">${esc(w[i] || '')}</i>`).join('')}</span>`;
};
function wordDuelMeta(raw) {
  const c = wordDuelCheck(raw);
  return `${wordDuelTiles(raw)}<span class="wdmsg${c.bad ? ' bad' : c.ok ? ' ok' : ''}">${esc(c.msg || 'Type 5 letters')}</span>`;
}
document.addEventListener('input', event => {
  if (event.target.id === 'wd-new' || event.target.id === 'wd-secret') {
    const target = event.target.closest('form').querySelector('.wdmeta');
    if (target) target.innerHTML = wordDuelMeta(event.target.value);
  }
});
/* secret check: real words go straight through; an unknown word that still looks like a word needs a second tap */
function wordDuelSecretOk(raw) {
  const c = wordDuelCheck(raw);
  if (c.ok) return c.w;
  if (c.soft && ui.wdOk === c.w) {
    ui.wdOk = null;
    return c.w;
  }
  if (c.soft) ui.wdOk = c.w;
  toast(c.msg || 'Your word needs exactly 5 letters.');
  document.querySelectorAll('#wd-new,#wd-secret').forEach(element => {
    element.classList.remove('shake');
    void element.offsetWidth;
    element.classList.add('shake');
  });
  return null;
}
function wordFeedback(guess, target) {
  const res = Array(5).fill('a'),
    left = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) res[i] = 'c';
    else left[target[i]] = (left[target[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] !== 'c' && left[guess[i]]) {
      res[i] = 'p';
      left[guess[i]]--;
    }
  }
  return res;
}
function wordDuelStatus(game, p) {
  const guess = (game.guesses && game.guesses[p]) || [],
    target = (game.secret || {})[other(p)] || '';
  const idx = guess.indexOf(target);
  return { gs: guess, solved: idx >= 0, done: idx >= 0 || guess.length >= 6, score: idx >= 0 ? idx + 1 : 7 };
}
/*
 * end check on every render/snapshot (both may finish at once with stale copies); result comes only
 * from merged data, so a double write is harmless
 */
function wordDuelEnding(game) {
  if (!game || game.status !== 'active' || !game.secret || !game.secret.p1 || !game.secret.p2) return null;
  if (game.solo) {
    const a = wordDuelStatus(game, game.solo);
    return a.done ? { status: 'done', winner: a.solved ? game.solo : other(game.solo) } : null;
  }
  const a = wordDuelStatus(game, 'p1'),
    b = wordDuelStatus(game, 'p2');
  if (!a.done || !b.done) return null;
  return { status: 'done', winner: a.score === b.score ? 'tie' : a.score < b.score ? 'p1' : 'p2' };
}
/* a guess must look like a word: no triple letters and at least one vowel (no dictionary bundled) */
/*
 * fit by measurement: the scene takes the real height under the header, keys stay >= 40px tall, the
 * board gets the largest tiles that fit
 */
function wordDuelSize() {
  const element = document.querySelector('.wgw.wd');
  if (!element) return;
  const viewport = window.visualViewport,
    vh = viewport ? viewport.height : innerHeight,
    top = element.getBoundingClientRect().top,
    pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  element.style.height = Math.max(240, Math.floor(vh - top - pb)) + 'px';
  element.style.removeProperty('--kh');
  const a = element.querySelector('.wdarea'),
    b = a && a.querySelector('.wboard');
  if (!b) return;
  b.style.transform = '';
  b.style.marginBottom = '';
  const fit = () => {
    const rect = a.getBoundingClientRect();
    const t = Math.floor(Math.min((rect.width - 52) / 5, (rect.height - 67) / 6, 64));
    b.style.setProperty('--t', Math.max(26, t) + 'px');
  };
  fit();
  let kh = 48;
  while (element.scrollHeight - element.clientHeight > 0 && kh > 40) {
    kh -= 2;
    element.style.setProperty('--kh', kh + 'px');
    fit();
  }
}
const looksLikeWord = w => /[AEIOUY]/.test(w) && !/(.)\1\1/.test(w);
G.wordle = {
  title: 'Word Duel',
  blurb: 'Pick secret 5-letter words for each other. Fewest guesses wins.',
  modal() {
    const o = ui.opt.wordle;
    const solo = practice
      ? `<button type="button" class="hgsolo" data-act="wordle-solo"><b>Solve a mystery word</b><span>The phone hides a random word for you.</span></button><p class="sub" style="margin:0">Or pick one for the other side:</p>`
      : '';
    return `<h2>New Word Duel</h2>${solo}<form class="wgform" autocomplete="off">${practice ? '' : `<p class="sub" style="margin:0">Pick a secret 5-letter word for ${nameHtml(other(me || 'p1'))}. They’ll pick one for you. Green means right spot, yellow means wrong spot.</p>`}
    <label class="f"><span>Your secret word</span><input type="text" id="wd-new" class="wdin" data-opt="wordle.secret" maxlength="9" ${WORD_DUEL_INPUT} value="${esc(o.secret)}" placeholder="5 letters"></label><div class="wdmeta">${wordDuelMeta(o.secret)}</div><button type="button" class="link wdrand" data-act="wordle-rand">Pick one for me</button><div class="row wsstart"><button class="btn" data-act="wordle-start">${window.BotGames && BotGames.pend && BotGames.pend.k === 'wordle' ? 'Start game' : 'Send to ' + nameHtml(other(me || 'p1'))}</button><button type="button" class="btn ghost" data-act="close">Cancel</button></div></form>`;
  },
  async start() {
    const w = wordDuelSecretOk(ui.opt.wordle.secret);
    if (!w) return;
    ui.opt.wordle.secret = '';
    await create(
      base('wordle', { status: 'setting', secret: { [me]: w, [other(me)]: '' }, guesses: { p1: [], p2: [] } }),
    );
    await linkRematch();
  },
  myMove(game) {
    if (game.solo && game.solo !== me) return false;
    if (game.status === 'setting') return !(game.secret && game.secret[me]);
    return game.status === 'active' && !wordDuelStatus(game, me).done;
  },
  sub(game) {
    if (game.status === 'setting') return 'Picking secret words';
    return `You ${wordDuelStatus(game, me).gs.length}/6 · ${nameOf(other(me))} ${wordDuelStatus(game, other(me)).gs.length}/6`;
  },
  view(game) {
    const opp = other(me);
    const mini = p => {
      const guess = (game.guesses && game.guesses[p]) || [],
        t = (game.secret || {})[other(p)] || '';
      return `<span class="wdmini">${Array.from({ length: 6 }, (_, i) =>
        guess[i] && t
          ? `<i>${wordFeedback(guess[i], t)
              .map(x => `<b class="${x}"></b>`)
              .join('')}</i>`
          : '<i class="e"></i>',
      ).join('')}</span>`;
    };
    const av = (p, sub) =>
      `<div class="wgav ${p}${p === me ? ' me' : ''}"><span class="ring"><i>${ava(p)}</i>${sub != null ? `<b class="sc">${sub}</b>` : ''}</span><em>${p === me ? 'You' : nameHtml(p)}</em></div>`;
    const empty = n => `<div class="wrow">${'<div class="wt"></div>'.repeat(5)}</div>`.repeat(n);
    const wrap = (cap, board, foot) =>
      `${head('Word Duel')}<div class="wgw wd"><div class="wghud">${av(me, null)}<div class="wgmid">${cap}</div>${av(opp, null)}</div><div class="wdarea">${board}</div>${foot}</div>`;
    if (game.status === 'setting') {
      if (!(game.secret && game.secret[me]))
        return wrap(
          `<span class="wgcap go">Pick a word</span>`,
          `<div class="wboard wwait" aria-hidden="true">${empty(6)}</div><form class="wdsheet wgform" autocomplete="off"><p>${nameHtml(opp)} picked your word. Pick a 5-letter word for them.</p><input type="text" id="wd-secret" class="wdin" data-gin="secret" maxlength="9" ${WORD_DUEL_INPUT} value="${esc(ui.g.secret || '')}" placeholder="5 letters" aria-label="Your secret word"><div class="wdmeta">${wordDuelMeta(ui.g.secret || '')}</div><button type="button" class="link wdrand" data-act="wordle-rand">Pick one for me</button><button class="btn wgbtn" data-act="wordle-set">Send</button></form>`,
          '',
        );
      return wrap(
        `<span class="wgcap">Waiting for ${nameHtml(opp)}...</span>`,
        `<div class="wboard wwait" aria-hidden="true">${empty(6)}</div><div class="wdsheet small"><span>Your word for ${nameHtml(opp)}</span><span class="wmine">${[...game.secret[me]].map(L => `<i>${esc(L)}</i>`).join('')}</span><p>Your board opens as soon as ${nameHtml(opp)} locks in a word.</p></div>`,
        '',
      );
    }
    const state = wordDuelStatus(game, me),
      theirStats = wordDuelStatus(game, opp),
      target = game.secret[opp],
      done = game.status === 'done';
    const currentWord = ui.g.cur || '';
    const newRow = ui.g.rowsSeen != null && state.gs.length > ui.g.rowsSeen ? state.gs.length - 1 : -1;
    ui.g.flipRow = newRow;
    if (newRow >= 0) {
      ui.g.turning = { row: newRow, at: performance.now() };
      wordDuelBusyUntil = performance.now() + WORD_TURN_MS + (state.solved ? WORD_HOP_MS : 0) + 300;
    }
    // drawn again while the row turns (the other player guessed, a letter was typed): it goes on where it was
    const turning = ui.g.turning,
      since = turning ? Math.round(performance.now() - turning.at) : Infinity,
      isTurning = since < WORD_TURN_MS,
      flipRow = isTurning || (state.solved && since < WORD_TURN_MS + WORD_HOP_MS) ? turning.row : -1,
      isOver = done && !isTurning;
    const rows = Array.from({ length: 6 }, (_, i) => {
      const gw = state.gs[i];
      if (gw) {
        const fb = wordFeedback(gw, target);
        const win = gw === target && i === flipRow;
        const color = j => (i === flipRow && since < j * WORD_TILE_MS + WORD_TILE_HALF_MS ? '' : fb[j]);
        return `<div class="wrow${win ? ' win' : ''}"${i === flipRow ? ` style="--since:${since}ms"` : ''}>${[...gw].map((L, j) => `<div class="wt ${i === flipRow ? 'flip ' : ''}${color(j)}" style="--j:${j};--fb:${fb[j]}">${L}</div>`).join('')}</div>`;
      }
      if (i === state.gs.length && !state.done && !done)
        return `<div class="wrow cur">${Array.from({ length: 5 }, (_, j) => `<div class="wt ${currentWord[j] ? 'typed' : ''} ${ui.g.just && j === currentWord.length - 1 ? 'just' : ''}">${currentWord[j] || ''}</div>`).join('')}</div>`;
      return `<div class="wrow">${'<div class="wt"></div>'.repeat(5)}</div>`;
    }).join('');
    ui.g.rowsSeen = state.gs.length;
    ui.g.just = false;
    const keyStates = wordDuelKeys(state.gs.slice(0, isTurning ? turning.row : undefined), target);
    let cap;
    if (isTurning) cap = `<span class="wgcap">GUESS ${turning.row + 1} OF 6</span>`;
    else if (isOver) {
      const winner = game.winner;
      cap = `<span class="wgcap res ${winner === 'tie' ? 'tie' : winner === me ? 'win' : 'lose'}">${winner === 'tie' ? 'It’s a tie!' : winner === me ? 'You won!' : nameHtml(winner) + ' won!'}</span>`;
    } else if (state.done)
      cap = `<span class="wgcap">${state.solved ? 'Solved in ' + state.score + '!' : 'Out of guesses'} waiting...</span>`;
    else cap = `<span class="wgcap">GUESS ${state.gs.length + 1} OF 6</span>`;
    if (!game.solo) cap += `<span class="wdvs">${mini(me)}<b>VS</b>${mini(opp)}</span>`;
    const said = (p, state, w) =>
      `${p === me ? 'You' : nameHtml(p)} ${state.solved ? `guessed <b>${esc(w)}</b> in ${state.score}` : `missed <b>${esc(w)}</b>`}`;
    const reveal = isOver
      ? `<p class="wdrev">${said(me, state, target)}${game.solo ? '' : ` · ${said(opp, theirStats, game.secret[me])}`}</p>`
      : state.done
        ? `<div class="wdwait">${state.solved ? '' : `<p class="wdrev">It was <b>${esc(target)}</b></p>`}<span class="wdopp"><i>${ava(opp)}</i>${theirStats.done ? (theirStats.solved ? `${nameHtml(opp)} solved yours in ${theirStats.score}` : `${nameHtml(opp)} ran out of guesses`) : `${nameHtml(opp)} is on guess ${theirStats.gs.length + 1} of 6`}<em class="wddots"><b></b><b></b><b></b></em></span></div>`
        : '';
    const hint =
      !done && !state.done && !state.gs.length && wordDuelHintOn()
        ? `<span class="wdhelp">Green: right spot. Yellow: wrong spot.</span>`
        : '';
    const foot =
      isTurning || (!done && !state.done)
        ? hint +
          keyboardHtml('wordle-k', L => ({ cls: keyStates[L] || '' }), { enter: 'wordle-enter', del: 'wordle-del' })
        : isOver
          ? reveal +
            doneRow(game)
              .replace('class="row"', 'class="row wgrow"')
              .replace(/<button class="btn" data-act="wordle-again">[^<]*<\/button>/, m =>
                game.solo
                  ? '<button class="btn" data-act="wordle-solo">New mystery word</button>'
                  : rematchButton(game, m),
              )
          : reveal;
    return wrap(cap, `<div class="wboard">${rows}</div>`, foot);
  },
  after(game) {
    wordDuelSize();
    showRematchToast(game);
    wordDuelFitSheet();
    if (game.status === 'setting' && !(game.secret && game.secret[me])) {
      const element = document.getElementById('wd-secret');
      if (element && document.activeElement !== element) {
        element.focus({ preventScroll: true });
      }
    }
    if (ui.g.flipRow >= 0) {
      const gs = wordDuelStatus(game, me).gs,
        gw = gs[gs.length - 1],
        t = game.secret && game.secret[other(me)];
      const fb = wordFeedback(gw, t),
        count = fb.filter(x => x === 'c').length;
      ui.g.flipRow = -1;
      wordDuelHintDone();
      const id = game.id;
      fb.forEach((color, j) =>
        setTimeout(
          () => {
            const tile = document.querySelectorAll('.wgw.wd .wboard .wt.flip')[j];
            if (!tile || route.id !== id) return;
            tile.classList.add(color);
            playEffect('tick', { pitch: 0.7 + j * 0.08, vol: 0.6 });
          },
          WORD_TILE_HALF_MS + j * WORD_TILE_MS,
        ),
      );
      const solved = gw === t,
        last = !solved && gs.length >= 6;
      // the row lies there: now the keys take their colors, and the words say how it went
      setTimeout(() => {
        if (route.id !== id || !document.querySelector('.wgw.wd')) return;
        const latest = games.find(x => x.id === id);
        if (latest && wordDuelStatus(latest, me).done) return render();
        wordDuelKeyColors(gs, t);
        if (!solved && !last)
          sayWordDuel(count ? `${count} GREEN` : fb.includes('p') ? 'CLOSE' : 'NOPE', count ? 'hit' : 'meh');
      }, WORD_TURN_MS + 20);
    }
    const e = wordDuelEnding(game);
    if (e && me) {
      const key = game.id + e.winner;
      if (ui.g.wEndK !== key) {
        ui.g.wEndK = key;
        setTimeout(() => {
          const gg = games.find(x => x.id === game.id),
            e2 = wordDuelEnding(gg);
          if (e2) upd(gg, e2);
        }, 0);
      }
    }
  },
  async act(action, element, game) {
    if (action === 'wordle-rand') {
      const element = document.getElementById('wd-new') || document.getElementById('wd-secret');
      if (element) {
        element.value = WORD_DUEL_PICK[randomInt(WORD_DUEL_PICK.length)];
        element.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return;
    }
    if (action === 'wordle-start') return this.start();
    if (action === 'wordle-again') {
      if (game) {
        const r = rematchGameOf(game);
        if (r) {
          go(r.id);
          return;
        }
        ui.wgFrom = game.id;
      }
      openModal('new-wordle');
      return;
    }
    if (action === 'wordle-solo') {
      const a1 = WORD_DUEL_PICK[randomInt(WORD_DUEL_PICK.length)];
      let a2 = a1;
      while (a2 === a1) a2 = WORD_DUEL_PICK[randomInt(WORD_DUEL_PICK.length)];
      await create(
        base('wordle', {
          status: 'active',
          solo: me,
          secret: { [me]: a1, [other(me)]: a2 },
          guesses: { p1: [], p2: [] },
        }),
      );
      return;
    }
    if (!game) return;
    if (action === 'wordle-set') {
      const w = wordDuelSecretOk(ui.g.secret || '');
      if (!w) return;
      const patch = { secret: { [me]: w } };
      if (game.secret && game.secret[other(me)]) patch.status = 'active';
      ui.g.secret = '';
      await upd(game, patch);
      return;
    }
    if (game.status !== 'active' || wordDuelStatus(game, me).done) return;
    if (action === 'wordle-k') {
      if ((ui.g.cur || '').length < 5) {
        ui.g.cur = (ui.g.cur || '') + element.dataset.l;
        ui.g.just = true;
        render();
      }
      return;
    }
    if (action === 'wordle-del') {
      ui.g.cur = (ui.g.cur || '').slice(0, -1);
      render();
      return;
    }
    if (action === 'wordle-enter') {
      const current = ui.g.cur || '';
      if (current.length !== 5) {
        toast('Type 5 letters first');
        return;
      }
      if (!WORD_DUEL_WORDS.has(current) && ui.g.okW !== current) {
        ui.g.okW = current;
        toast('Not in our word list. Tap ENTER again to use it.');
        document.querySelectorAll('.wboard .wt.typed').forEach(element => {
          element.classList.remove('shake');
          void element.offsetWidth;
          element.classList.add('shake');
        });
        return;
      }
      ui.g.okW = null;
      const arr = [...wordDuelStatus(game, me).gs, current];
      ui.g.cur = '';
      const ng = { ...game, guesses: { ...game.guesses, [me]: arr } };
      const patch = { guesses: { [me]: arr } };
      const myStats = wordDuelStatus(ng, me),
        a2 = wordDuelStatus(ng, other(me));
      if (game.solo && myStats.done) {
        patch.status = 'done';
        patch.winner = myStats.solved ? me : other(me);
      } else if (myStats.done && a2.done) {
        patch.status = 'done';
        patch.winner = myStats.score === a2.score ? 'tie' : myStats.score < a2.score ? me : other(me);
      }
      await upd(game, patch);
    }
  },
};
