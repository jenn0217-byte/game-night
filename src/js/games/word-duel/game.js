/* WORD DUEL */
/* secret-word sheets: Return submits (the Start button is the form's default button), and the sheet
   follows the on-screen keyboard so Start is never hidden behind it */
document.addEventListener('submit', event => {
  if (event.target.closest && event.target.closest('.wgform')) event.preventDefault();
});
if (window.visualViewport) {
  visualViewport.addEventListener('resize', wgFitModal);
  visualViewport.addEventListener('scroll', wgFitModal);
}
document.addEventListener('focusin', event => {
  if (event.target.closest && event.target.closest('.wgform')) setTimeout(wgFitModal, 60);
});
const WD_IN = 'autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send"';
/* one step to set a word: the sheet opens with the field focused (inside the tap, so iOS shows its keyboard) */
document.addEventListener('click', event => {
  const target =
    event.target.closest && event.target.closest('[data-act="new"][data-k="wordle"],[data-act="wordle-again"]');
  if (!target || !me) return;
  const g = cur();
  if (
    target.dataset.act === 'wordle-again' &&
    g &&
    (wgRematchOf(g) ||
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
let WDHINT = null;
const wdHintOn = () => {
  if (WDHINT == null) {
    WDHINT = Saved.get('gn-hint-wordle') !== '1';
  }
  return WDHINT;
};
const wdHintDone = () => {
  if (WDHINT === false) return;
  WDHINT = false;
  Saved.set('gn-hint-wordle', '1');
};
/* in-scene reaction line: the capsule says what the guess did for a second, then goes back */
function wdSay(txt, cls) {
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
function wdFitSheet() {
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
  visualViewport.addEventListener('resize', () => setTimeout(wdFitSheet, 30));
  visualViewport.addEventListener('scroll', wdFitSheet);
}
document.addEventListener('focusin', event => {
  if (event.target.id === 'wd-secret') setTimeout(wdFitSheet, 60);
});
document.addEventListener('focusout', event => {
  if (event.target.id === 'wd-secret') setTimeout(wdFitSheet, 60);
});
const WD_PICK =
  'ABOVE ACORN ACTOR ADULT AGENT ALARM ALBUM ALIEN ALLEY AMBER ANGEL ANKLE APPLE APRON ARENA ARROW ATTIC AWARD BACON BADGE BAGEL BAKER BASIC BASIL BATCH BEACH BEARD BEGIN BELLS BENCH BERRY BIRCH BIRDS BLACK BLANK BLAZE BLEND BLIMP BLOCK BLOOM BLUSH BOARD BOATS BONUS BOOTH BOOTS BRAID BRAIN BRAVE BREAD BRICK BRIDE BROOK BROOM BROWN BRUSH BUDDY BUGGY BUILD BUNCH BUNNY BURST CABIN CABLE CAMEL CANAL CANDY CANOE CARDS CARGO CAROL CARRY CATCH CAUSE CEDAR CHAIN CHAIR CHALK CHARM CHASE CHEEK CHEER CHESS CHEST CHICK CHIEF CHILD CHILI CHILL CHOIR CIDER CLASS CLEAN CLIFF CLIMB CLOCK CLOUD CLOVE CLOWN COACH COAST COCOA COLOR COMET CORAL COUCH COUNT COVER CRAFT CRANE CRASH CRATE CRAWL CREAM CRISP CROWN CRUMB CRUSH CRUST CURLY CURVE DAILY DAISY DANCE DECOY DELTA DENIM DEPTH DIARY DINER DITCH DIZZY DONUT DOUGH DOZEN DRAFT DRAIN DREAM DRESS DRIFT DRILL DRINK DRIVE DRUMS EAGLE EARTH EASEL ELBOW ELVES EMBER EMPTY ENJOY ENTER EQUAL ERASE EVENT EXTRA FABLE FAIRY FANCY FEAST FENCE FERRY FEVER FIBER FIELD FINAL FLAME FLASH FLASK FLEET FLOAT FLOCK FLOOR FLOSS FLOUR FLUTE FOCUS FOGGY FORCE FORTY FRAME FRESH FRIED FRONT FROST FRUIT FUDGE FUNNY FUZZY GAMES GHOST GIANT GIFTS GLASS GLAZE GLEAM GLOBE GLOVE GLOWS GOOSE GRAIN GRAND GRAPE GRASS GRAVY GREEN GRILL GROUP GUARD GUESS GUEST GUIDE HABIT HANDY HAPPY HATCH HAVEN HEART HEDGE HELLO HIKER HINGE HOBBY HOLLY HONEY HORSE HOTEL HOUND HOUSE HUMAN HUMOR HURRY IDEAL IGLOO INDEX IVORY JELLY JEWEL JOLLY JUICE JUMBO KAYAK KNEEL KNIFE KNOCK KOALA LABEL LADLE LARGE LASER LATTE LAUGH LAYER LEAFY LEARN LEASH LEMON LEVEL LEVER LIGHT LILAC LIMIT LINEN LLAMA LOBBY LOCAL LODGE LOYAL LUCKY LUNAR LUNCH MAGIC MANGO MAPLE MAYOR MEDAL MELON MERIT MERRY METAL MIGHT MINER MITTS MIXER MOCHA MODEL MONEY MONTH MOTEL MOTOR MOUNT MOUSE MOUTH MOVIE MURAL MUSIC NACHO NERVE NIGHT NINJA NOBLE NOISE NORTH NOVEL NURSE OCEAN OLIVE ONION OPERA ORBIT ORDER ORGAN OTTER PAINT PANDA PANEL PANIC PAPER PARKA PARTY PASTA PATCH PATIO PAUSE PEACH PEARL PEDAL PENNY PERCH PETAL PHONE PHOTO PIANO PILOT PINCH PIXEL PIZZA PLAID PLANE PLANT PLATE PLAZA PLUCK PLUSH POINT POLAR PORCH POUCH POUND POWER PRESS PRICE PRIDE PRINT PRIZE PROUD PUPIL PUPPY PURSE QUACK QUEEN QUEST QUICK QUIET QUILT RADAR RADIO RANCH RAPID RELAX REPLY RIDER RIGHT RIVAL RIVER ROAST ROBIN ROBOT ROCKY ROSES ROUND ROUTE ROYAL RUGBY RULER SAINT SALAD SALSA SANDY SAUCE SCALE SCARE SCARF SCENE SCENT SCOOP SCORE SCOUT SEVEN SHADE SHAPE SHARE SHARK SHARP SHEEP SHELF SHELL SHIFT SHINE SHINY SHIRT SHORE SHORT SILLY SIREN SKATE SKIES SKILL SKIRT SKULL SLEDS SLEEP SLICE SLIDE SLIME SLOTH SMALL SMART SMELL SMILE SMOKE SNACK SNAIL SNAKE SNEAK SNORE SNOWY SOLAR SOLID SONGS SOUND SOUTH SPACE SPARE SPARK SPEAK SPEED SPELL SPICE SPILL SPINE SPOON SPORT SPRAY SQUAD SQUID STACK STAGE STAIR STAMP STAND STARS START STEAK STEAM STICK STONE STOOL STORE STORM STORY STRAW STUDY STYLE SUGAR SUNNY SUSHI SWEAT SWEET SWING SWIRL SWORD SYRUP TABLE TACOS TEACH TEETH TENTS THICK THORN THREE THUMB TIARA TIGER TIMER TOAST TODAY TOOTH TOPIC TORCH TOTAL TOUCH TOWEL TOWER TRACK TRADE TRAIL TRAIN TREAT TREES TRICK TRUCK TRUNK TRUST TULIP TWINS TWIST UNCLE UNDER UNITE UPPER VALUE VAULT VIDEO VIOLA VISIT VOICE WAGER WAGON WAIST WATCH WATER WAVES WEDGE WEIRD WHALE WHEAT WHEEL WHISK WHITE WHOLE WIDTH WITCH WOMAN WOODS WORLD WORTH WRIST WRITE YOUNG YOUTH ZEBRA'.split(
    ' ',
  );
const wdClean = raw =>
  String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
function wdCheck(raw) {
  const w = wdClean(raw);
  if (!w) return { w, msg: '', ok: false };
  if (w.length < 5) return { w, msg: `${5 - w.length} more letter${w.length === 4 ? '' : 's'}`, ok: false };
  if (w.length > 5)
    return { w, msg: `That’s ${w.length} letters. Word Duel words are exactly 5.`, ok: false, bad: true };
  if (!WD_WORDS.has(w))
    return {
      w,
      msg: wLooksOk(w)
        ? 'Not in our word list. Tap again to use it anyway.'
        : 'That isn’t a word. Pick a real 5-letter word.',
      ok: false,
      soft: wLooksOk(w),
      bad: true,
    };
  return { w, msg: 'Looks good!', ok: true };
}
const wdTiles = raw => {
  const w = wdClean(raw);
  return `<span class="wdtiles">${Array.from({ length: 5 }, (_, i) => `<i class="${w[i] ? 'on' : ''}">${esc(w[i] || '')}</i>`).join('')}</span>`;
};
function wdMeta(raw) {
  const c = wdCheck(raw);
  return `${wdTiles(raw)}<span class="wdmsg${c.bad ? ' bad' : c.ok ? ' ok' : ''}">${esc(c.msg || 'Type 5 letters')}</span>`;
}
document.addEventListener('input', event => {
  if (event.target.id === 'wd-new' || event.target.id === 'wd-secret') {
    const target = event.target.closest('form').querySelector('.wdmeta');
    if (target) target.innerHTML = wdMeta(event.target.value);
  }
});
/* secret check: real words go straight through; an unknown word that still looks like a word needs a second tap */
function wdSecretOk(raw) {
  const c = wdCheck(raw);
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
function wFeedback(guess, target) {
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
function wStat(game, p) {
  const guess = (game.guesses && game.guesses[p]) || [],
    target = (game.secret || {})[other(p)] || '';
  const idx = guess.indexOf(target);
  return { gs: guess, solved: idx >= 0, done: idx >= 0 || guess.length >= 6, score: idx >= 0 ? idx + 1 : 7 };
}
/*
 * end check on every render/snapshot (both may finish at once with stale copies); result comes only
 * from merged data, so a double write is harmless
 */
function wEnd(game) {
  if (!game || game.status !== 'active' || !game.secret || !game.secret.p1 || !game.secret.p2) return null;
  if (game.solo) {
    const a = wStat(game, game.solo);
    return a.done ? { status: 'done', winner: a.solved ? game.solo : other(game.solo) } : null;
  }
  const a = wStat(game, 'p1'),
    b = wStat(game, 'p2');
  if (!a.done || !b.done) return null;
  return { status: 'done', winner: a.score === b.score ? 'tie' : a.score < b.score ? 'p1' : 'p2' };
}
/* a guess must look like a word: no triple letters and at least one vowel (no dictionary bundled) */
/*
 * fit by measurement: the scene takes the real height under the header, keys stay >= 40px tall, the
 * board gets the largest tiles that fit
 */
function wdSize() {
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
const wLooksOk = w => /[AEIOUY]/.test(w) && !/(.)\1\1/.test(w);
G.wordle = {
  title: 'Word Duel',
  blurb: 'Pick secret 5-letter words for each other. Fewest guesses wins.',
  modal() {
    const o = ui.opt.wordle;
    const solo = practice
      ? `<button type="button" class="hgsolo" data-act="wordle-solo"><b>Solve a mystery word</b><span>The phone hides a random word for you.</span></button><p class="sub" style="margin:0">Or pick one for the other side:</p>`
      : '';
    return `<h2>New Word Duel</h2>${solo}<form class="wgform" autocomplete="off">${practice ? '' : `<p class="sub" style="margin:0">Pick a secret 5-letter word for ${nm(other(me || 'p1'))}. They’ll pick one for you. Green means right spot, yellow means wrong spot.</p>`}
    <label class="f"><span>Your secret word</span><input type="text" id="wd-new" class="wdin" data-opt="wordle.secret" maxlength="9" ${WD_IN} value="${esc(o.secret)}" placeholder="5 letters"></label><div class="wdmeta">${wdMeta(o.secret)}</div><button type="button" class="link wdrand" data-act="wordle-rand">Pick one for me</button><div class="row wsstart"><button class="btn" data-act="wordle-start">${window.BotGames && BotGames.pend && BotGames.pend.k === 'wordle' ? 'Start game' : 'Send to ' + nm(other(me || 'p1'))}</button><button type="button" class="btn ghost" data-act="close">Cancel</button></div></form>`;
  },
  async start() {
    const w = wdSecretOk(ui.opt.wordle.secret);
    if (!w) return;
    ui.opt.wordle.secret = '';
    await create(
      base('wordle', { status: 'setting', secret: { [me]: w, [other(me)]: '' }, guesses: { p1: [], p2: [] } }),
    );
    await wgLinkFrom();
  },
  myMove(game) {
    if (game.solo && game.solo !== me) return false;
    if (game.status === 'setting') return !(game.secret && game.secret[me]);
    return game.status === 'active' && !wStat(game, me).done;
  },
  sub(game) {
    if (game.status === 'setting') return 'Picking secret words';
    return `You ${wStat(game, me).gs.length}/6 · ${nameOf(other(me))} ${wStat(game, other(me)).gs.length}/6`;
  },
  view(game) {
    const opp = other(me);
    const mini = p => {
      const guess = (game.guesses && game.guesses[p]) || [],
        t = (game.secret || {})[other(p)] || '';
      return `<span class="wdmini">${Array.from({ length: 6 }, (_, i) =>
        guess[i] && t
          ? `<i>${wFeedback(guess[i], t)
              .map(x => `<b class="${x}"></b>`)
              .join('')}</i>`
          : '<i class="e"></i>',
      ).join('')}</span>`;
    };
    const av = (p, sub) =>
      `<div class="wgav ${p}${p === me ? ' me' : ''}"><span class="ring"><i>${ava(p)}</i>${sub != null ? `<b class="sc">${sub}</b>` : ''}</span><em>${p === me ? 'You' : nm(p)}</em></div>`;
    const empty = n => `<div class="wrow">${'<div class="wt"></div>'.repeat(5)}</div>`.repeat(n);
    const wrap = (cap, board, foot) =>
      `${head('Word Duel')}<div class="wgw wd"><div class="wghud">${av(me, null)}<div class="wgmid">${cap}</div>${av(opp, null)}</div><div class="wdarea">${board}</div>${foot}</div>`;
    if (game.status === 'setting') {
      if (!(game.secret && game.secret[me]))
        return wrap(
          `<span class="wgcap go">Pick a word</span>`,
          `<div class="wboard wwait" aria-hidden="true">${empty(6)}</div><form class="wdsheet wgform" autocomplete="off"><p>${nm(opp)} picked your word. Pick a 5-letter word for them.</p><input type="text" id="wd-secret" class="wdin" data-gin="secret" maxlength="9" ${WD_IN} value="${esc(ui.g.secret || '')}" placeholder="5 letters" aria-label="Your secret word"><div class="wdmeta">${wdMeta(ui.g.secret || '')}</div><button type="button" class="link wdrand" data-act="wordle-rand">Pick one for me</button><button class="btn wgbtn" data-act="wordle-set">Send</button></form>`,
          '',
        );
      return wrap(
        `<span class="wgcap">Waiting for ${nm(opp)}...</span>`,
        `<div class="wboard wwait" aria-hidden="true">${empty(6)}</div><div class="wdsheet small"><span>Your word for ${nm(opp)}</span><span class="wmine">${[...game.secret[me]].map(L => `<i>${esc(L)}</i>`).join('')}</span><p>Your board opens as soon as ${nm(opp)} locks in a word.</p></div>`,
        '',
      );
    }
    const state = wStat(game, me),
      theirStats = wStat(game, opp),
      target = game.secret[opp],
      done = game.status === 'done';
    const curW = ui.g.cur || '';
    const flipRow = ui.g.rowsSeen != null && state.gs.length > ui.g.rowsSeen ? state.gs.length - 1 : -1;
    ui.g.flipRow = flipRow;
    const rows = Array.from({ length: 6 }, (_, i) => {
      const gw = state.gs[i];
      if (gw) {
        const fb = wFeedback(gw, target);
        const win = gw === target && i === flipRow;
        return `<div class="wrow${win ? ' win' : ''}">${[...gw].map((L, j) => `<div class="wt ${i === flipRow ? 'flip' : fb[j]}" style="--j:${j};--fb:${fb[j]}">${L}</div>`).join('')}</div>`;
      }
      if (i === state.gs.length && !state.done && !done)
        return `<div class="wrow cur">${Array.from({ length: 5 }, (_, j) => `<div class="wt ${curW[j] ? 'typed' : ''} ${ui.g.just && j === curW.length - 1 ? 'just' : ''}">${curW[j] || ''}</div>`).join('')}</div>`;
      return `<div class="wrow">${'<div class="wt"></div>'.repeat(5)}</div>`;
    }).join('');
    ui.g.rowsSeen = state.gs.length;
    ui.g.just = false;
    const ks = {},
      rank = { c: 3, p: 2, a: 1 };
    state.gs.forEach(gw => {
      const fb = wFeedback(gw, target);
      [...gw].forEach((L, j) => {
        if (rank[fb[j]] > (rank[ks[L]] || 0)) ks[L] = fb[j];
      });
    });
    let cap;
    if (done) {
      const winner = game.winner;
      cap = `<span class="wgcap res ${winner === 'tie' ? 'tie' : winner === me ? 'win' : 'lose'}">${winner === 'tie' ? 'It’s a tie!' : winner === me ? 'You won!' : nm(winner) + ' won!'}</span>`;
    } else if (state.done)
      cap = `<span class="wgcap">${state.solved ? 'Solved in ' + state.score + '!' : 'Out of guesses'} waiting...</span>`;
    else cap = `<span class="wgcap">GUESS ${state.gs.length + 1} OF 6</span>`;
    if (!game.solo) cap += `<span class="wdvs">${mini(me)}<b>VS</b>${mini(opp)}</span>`;
    const said = (p, state, w) =>
      `${p === me ? 'You' : nm(p)} ${state.solved ? `guessed <b>${esc(w)}</b> in ${state.score}` : `missed <b>${esc(w)}</b>`}`;
    const reveal = done
      ? `<p class="wdrev">${said(me, state, target)}${game.solo ? '' : ` · ${said(opp, theirStats, game.secret[me])}`}</p>`
      : state.done
        ? `<div class="wdwait">${state.solved ? '' : `<p class="wdrev">It was <b>${esc(target)}</b></p>`}<span class="wdopp"><i>${ava(opp)}</i>${theirStats.done ? (theirStats.solved ? `${nm(opp)} solved yours in ${theirStats.score}` : `${nm(opp)} ran out of guesses`) : `${nm(opp)} is on guess ${theirStats.gs.length + 1} of 6`}<em class="wddots"><b></b><b></b><b></b></em></span></div>`
        : '';
    const hint =
      !done && !state.done && !state.gs.length && wdHintOn()
        ? `<span class="wdhelp">Type a 5-letter word, then ENTER. Green is right, yellow is close.</span>`
        : '';
    const foot0 =
      !done && !state.done
        ? hint + kbd('wordle-k', L => ({ cls: ks[L] || '' }), { enter: 'wordle-enter', del: 'wordle-del' })
        : done
          ? reveal +
            doneRow(game)
              .replace('class="row"', 'class="row wgrow"')
              .replace(/<button class="btn" data-act="wordle-again">[^<]*<\/button>/, m =>
                game.solo ? '<button class="btn" data-act="wordle-solo">New mystery word</button>' : wgAgain(game, m),
              )
          : reveal;
    const foot = foot0;
    return wrap(cap, `<div class="wboard">${rows}</div>`, foot);
  },
  after(game) {
    wdSize();
    wgRmToast(game);
    wdFitSheet();
    if (game.status === 'setting' && !(game.secret && game.secret[me])) {
      const element = document.getElementById('wd-secret');
      if (element && document.activeElement !== element) {
        element.focus({ preventScroll: true });
      }
    }
    if (ui.g.flipRow >= 0) {
      const gs = wStat(game, me).gs,
        gw = gs[gs.length - 1],
        t = game.secret && game.secret[other(me)];
      const fb = wFeedback(gw, t),
        count = fb.filter(x => x === 'c').length;
      ui.g.flipRow = -1;
      wdHintDone();
      /* tiles flip 300ms each, 60ms apart; the colour lands mid-flip; the reaction line follows the last tile */
      const tiles = [...document.querySelectorAll('.wboard .wt.flip')];
      tiles.forEach((tile, j) =>
        setTimeout(
          () => {
            tile.classList.add(tile.style.getPropertyValue('--fb'));
            playEffect('tick', { pitch: 0.7 + j * 0.08, vol: 0.6 });
          },
          230 + j * 240,
        ),
      );
      const solved = gw === t,
        last = !solved && gs.length >= 6;
      if (!solved && !last)
        setTimeout(
          () => wdSay(count ? `${count} GREEN` : fb.includes('p') ? 'CLOSE' : 'NOPE', count ? 'hit' : 'meh'),
          4 * 60 + 300,
        );
    }
    const e = wEnd(game);
    if (e && me) {
      const key = game.id + e.winner;
      if (ui.g.wEndK !== key) {
        ui.g.wEndK = key;
        setTimeout(() => {
          const gg = games.find(x => x.id === game.id),
            e2 = wEnd(gg);
          if (e2) upd(gg, e2);
        }, 0);
      }
    }
  },
  async act(action, element, game) {
    if (action === 'wordle-rand') {
      const element = document.getElementById('wd-new') || document.getElementById('wd-secret');
      if (element) {
        element.value = WD_PICK[rnd(WD_PICK.length)];
        element.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return;
    }
    if (action === 'wordle-start') return this.start();
    if (action === 'wordle-again') {
      if (game) {
        const r = wgRematchOf(game);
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
      const a1 = WD_PICK[rnd(WD_PICK.length)];
      let a2 = a1;
      while (a2 === a1) a2 = WD_PICK[rnd(WD_PICK.length)];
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
      const w = wdSecretOk(ui.g.secret || '');
      if (!w) return;
      const patch = { secret: { [me]: w } };
      if (game.secret && game.secret[other(me)]) patch.status = 'active';
      ui.g.secret = '';
      await upd(game, patch);
      return;
    }
    if (game.status !== 'active' || wStat(game, me).done) return;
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
      if (!WD_WORDS.has(current) && ui.g.okW !== current) {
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
      const arr = [...wStat(game, me).gs, current];
      ui.g.cur = '';
      const ng = { ...game, guesses: { ...game.guesses, [me]: arr } };
      const patch = { guesses: { [me]: arr } };
      const myStats = wStat(ng, me),
        a2 = wStat(ng, other(me));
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
