/* WORD DUEL */
/* secret-word sheets: Return submits (the Start button is the form's default button), and the sheet
   follows the on-screen keyboard so Start is never hidden behind it */
document.addEventListener('submit', e => {
  if (e.target.closest && e.target.closest('.wgform')) e.preventDefault();
});
if (window.visualViewport) {
  visualViewport.addEventListener('resize', wgFitModal);
  visualViewport.addEventListener('scroll', wgFitModal);
}
document.addEventListener('focusin', e => {
  if (e.target.closest && e.target.closest('.wgform')) setTimeout(wgFitModal, 60);
});
const WD_IN = 'autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send"';
/* one step to set a word: the sheet opens with the field focused (inside the tap, so iOS shows its keyboard) */
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-act="new"][data-k="wordle"],[data-act="wordle-again"]');
  if (!t || !me) return;
  const g = cur();
  if (
    t.dataset.act === 'wordle-again' &&
    g &&
    (wgRematchOf(g) || (g.rematchId && games.some(x => x.id === g.rematchId && x.status !== 'done' && !x.archived)))
  )
    return;
  if (t.dataset.act === 'new') ui.rematchFrom = null;
  else if (g) ui.wgFrom = g.id;
  openModal('new-wordle');
  const el = document.getElementById('wd-new');
  if (el) {
    el.focus({ preventScroll: true });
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
  const c = document.querySelector('.wgw.wd .wgmid .wgcap');
  if (!c) return;
  const old = c.className,
    oh = c.innerHTML;
  c.className = 'wgcap say ' + (cls || '');
  c.textContent = txt;
  clearTimeout(ui.g.wdSayT);
  ui.g.wdSayT = setTimeout(() => {
    const c2 = document.querySelector('.wgw.wd .wgmid .wgcap');
    if (c2 && c2.classList.contains('say')) {
      c2.className = old;
      c2.innerHTML = oh;
    }
  }, 1200);
}
/* in-game secret sheet: when the keyboard is up, pin the sheet to the top of what's visible so Lock it in stays on screen */
function wdFitSheet() {
  const sh = document.querySelector('#view form.wdsheet'),
    vv = window.visualViewport;
  if (!sh) return;
  const ae = document.activeElement;
  const kbUp = ae && sh.contains(ae) && vv && (vv.height < window.innerHeight - 80 || window.innerHeight < 420);
  sh.classList.toggle('kbup', !!kbUp);
  sh.style.top = kbUp ? vv.offsetTop + 8 + 'px' : '';
}
if (window.visualViewport) {
  visualViewport.addEventListener('resize', () => setTimeout(wdFitSheet, 30));
  visualViewport.addEventListener('scroll', wdFitSheet);
}
document.addEventListener('focusin', e => {
  if (e.target.id === 'wd-secret') setTimeout(wdFitSheet, 60);
});
document.addEventListener('focusout', e => {
  if (e.target.id === 'wd-secret') setTimeout(wdFitSheet, 60);
});
const WD_PICK =
  'ABOVE ACORN ACTOR ADULT AGENT ALARM ALBUM ALIEN ALLEY AMBER ANGEL ANKLE APPLE APRON ARENA ARROW ATTIC AWARD BACON BADGE BAGEL BAKER BASIC BASIL BATCH BEACH BEARD BEGIN BELLS BENCH BERRY BIRCH BIRDS BLACK BLANK BLAZE BLEND BLIMP BLOCK BLOOM BLUSH BOARD BOATS BONUS BOOTH BOOTS BRAID BRAIN BRAVE BREAD BRICK BRIDE BROOK BROOM BROWN BRUSH BUDDY BUGGY BUILD BUNCH BUNNY BURST CABIN CABLE CAMEL CANAL CANDY CANOE CARDS CARGO CAROL CARRY CATCH CAUSE CEDAR CHAIN CHAIR CHALK CHARM CHASE CHEEK CHEER CHESS CHEST CHICK CHIEF CHILD CHILI CHILL CHOIR CIDER CLASS CLEAN CLIFF CLIMB CLOCK CLOUD CLOVE CLOWN COACH COAST COCOA COLOR COMET CORAL COUCH COUNT COVER CRAFT CRANE CRASH CRATE CRAWL CREAM CRISP CROWN CRUMB CRUSH CRUST CURLY CURVE DAILY DAISY DANCE DECOY DELTA DENIM DEPTH DIARY DINER DITCH DIZZY DONUT DOUGH DOZEN DRAFT DRAIN DREAM DRESS DRIFT DRILL DRINK DRIVE DRUMS EAGLE EARTH EASEL ELBOW ELVES EMBER EMPTY ENJOY ENTER EQUAL ERASE EVENT EXTRA FABLE FAIRY FANCY FEAST FENCE FERRY FEVER FIBER FIELD FINAL FLAME FLASH FLASK FLEET FLOAT FLOCK FLOOR FLOSS FLOUR FLUTE FOCUS FOGGY FORCE FORTY FRAME FRESH FRIED FRONT FROST FRUIT FUDGE FUNNY FUZZY GAMES GHOST GIANT GIFTS GLASS GLAZE GLEAM GLOBE GLOVE GLOWS GOOSE GRAIN GRAND GRAPE GRASS GRAVY GREEN GRILL GROUP GUARD GUESS GUEST GUIDE HABIT HANDY HAPPY HATCH HAVEN HEART HEDGE HELLO HIKER HINGE HOBBY HOLLY HONEY HORSE HOTEL HOUND HOUSE HUMAN HUMOR HURRY IDEAL IGLOO INDEX IVORY JELLY JEWEL JOLLY JUICE JUMBO KAYAK KNEEL KNIFE KNOCK KOALA LABEL LADLE LARGE LASER LATTE LAUGH LAYER LEAFY LEARN LEASH LEMON LEVEL LEVER LIGHT LILAC LIMIT LINEN LLAMA LOBBY LOCAL LODGE LOYAL LUCKY LUNAR LUNCH MAGIC MANGO MAPLE MAYOR MEDAL MELON MERIT MERRY METAL MIGHT MINER MITTS MIXER MOCHA MODEL MONEY MONTH MOTEL MOTOR MOUNT MOUSE MOUTH MOVIE MURAL MUSIC NACHO NERVE NIGHT NINJA NOBLE NOISE NORTH NOVEL NURSE OCEAN OLIVE ONION OPERA ORBIT ORDER ORGAN OTTER PAINT PANDA PANEL PANIC PAPER PARKA PARTY PASTA PATCH PATIO PAUSE PEACH PEARL PEDAL PENNY PERCH PETAL PHONE PHOTO PIANO PILOT PINCH PIXEL PIZZA PLAID PLANE PLANT PLATE PLAZA PLUCK PLUSH POINT POLAR PORCH POUCH POUND POWER PRESS PRICE PRIDE PRINT PRIZE PROUD PUPIL PUPPY PURSE QUACK QUEEN QUEST QUICK QUIET QUILT RADAR RADIO RANCH RAPID RELAX REPLY RIDER RIGHT RIVAL RIVER ROAST ROBIN ROBOT ROCKY ROSES ROUND ROUTE ROYAL RUGBY RULER SAINT SALAD SALSA SANDY SAUCE SCALE SCARE SCARF SCENE SCENT SCOOP SCORE SCOUT SEVEN SHADE SHAPE SHARE SHARK SHARP SHEEP SHELF SHELL SHIFT SHINE SHINY SHIRT SHORE SHORT SILLY SIREN SKATE SKIES SKILL SKIRT SKULL SLEDS SLEEP SLICE SLIDE SLIME SLOTH SMALL SMART SMELL SMILE SMOKE SNACK SNAIL SNAKE SNEAK SNORE SNOWY SOLAR SOLID SONGS SOUND SOUTH SPACE SPARE SPARK SPEAK SPEED SPELL SPICE SPILL SPINE SPOON SPORT SPRAY SQUAD SQUID STACK STAGE STAIR STAMP STAND STARS START STEAK STEAM STICK STONE STOOL STORE STORM STORY STRAW STUDY STYLE SUGAR SUNNY SUSHI SWEAT SWEET SWING SWIRL SWORD SYRUP TABLE TACOS TEACH TEETH TENTS THICK THORN THREE THUMB TIARA TIGER TIMER TOAST TODAY TOOTH TOPIC TORCH TOTAL TOUCH TOWEL TOWER TRACK TRADE TRAIL TRAIN TREAT TREES TRICK TRUCK TRUNK TRUST TULIP TWINS TWIST UNCLE UNDER UNITE UPPER VALUE VAULT VIDEO VIOLA VISIT VOICE WAGER WAGON WAIST WATCH WATER WAVES WEDGE WEIRD WHALE WHEAT WHEEL WHISK WHITE WHOLE WIDTH WITCH WOMAN WOODS WORLD WORTH WRIST WRITE YOUNG YOUTH ZEBRA'.split(
    ' ',
  );
const wdClean = s =>
  String(s || '')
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
document.addEventListener('input', e => {
  if (e.target.id === 'wd-new' || e.target.id === 'wd-secret') {
    const el = e.target.closest('form').querySelector('.wdmeta');
    if (el) el.innerHTML = wdMeta(e.target.value);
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
  document.querySelectorAll('#wd-new,#wd-secret').forEach(el => {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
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
function wStat(g, p) {
  const gs = (g.guesses && g.guesses[p]) || [],
    target = (g.secret || {})[other(p)] || '';
  const idx = gs.indexOf(target);
  return { gs, solved: idx >= 0, done: idx >= 0 || gs.length >= 6, score: idx >= 0 ? idx + 1 : 7 };
}
/*
 * end check on every render/snapshot (both may finish at once with stale copies); result comes only
 * from merged data, so a double write is harmless
 */
function wEnd(g) {
  if (!g || g.status !== 'active' || !g.secret || !g.secret.p1 || !g.secret.p2) return null;
  if (g.solo) {
    const a = wStat(g, g.solo);
    return a.done ? { status: 'done', winner: a.solved ? g.solo : other(g.solo) } : null;
  }
  const a = wStat(g, 'p1'),
    b = wStat(g, 'p2');
  if (!a.done || !b.done) return null;
  return { status: 'done', winner: a.score === b.score ? 'tie' : a.score < b.score ? 'p1' : 'p2' };
}
/* a guess must look like a word: no triple letters and at least one vowel (no dictionary bundled) */
/*
 * fit by measurement: the scene takes the real height under the header, keys stay >= 40px tall, the
 * board gets the largest tiles that fit
 */
function wdSize() {
  const w = document.querySelector('.wgw.wd');
  if (!w) return;
  const vv = window.visualViewport,
    vh = vv ? vv.height : innerHeight,
    top = w.getBoundingClientRect().top,
    pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  w.style.height = Math.max(240, Math.floor(vh - top - pb)) + 'px';
  w.style.removeProperty('--kh');
  const a = w.querySelector('.wdarea'),
    b = a && a.querySelector('.wboard');
  if (!b) return;
  b.style.transform = '';
  b.style.marginBottom = '';
  const fit = () => {
    const r = a.getBoundingClientRect();
    const t = Math.floor(Math.min((r.width - 52) / 5, (r.height - 67) / 6, 64));
    b.style.setProperty('--t', Math.max(26, t) + 'px');
  };
  fit();
  let kh = 48;
  while (w.scrollHeight - w.clientHeight > 0 && kh > 40) {
    kh -= 2;
    w.style.setProperty('--kh', kh + 'px');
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
  myMove(g) {
    if (g.solo && g.solo !== me) return false;
    if (g.status === 'setting') return !(g.secret && g.secret[me]);
    return g.status === 'active' && !wStat(g, me).done;
  },
  sub(g) {
    if (g.status === 'setting') return 'Picking secret words';
    return `You ${wStat(g, me).gs.length}/6 · ${nameOf(other(me))} ${wStat(g, other(me)).gs.length}/6`;
  },
  view(g) {
    const opp = other(me);
    const mini = p => {
      const gs = (g.guesses && g.guesses[p]) || [],
        t = (g.secret || {})[other(p)] || '';
      return `<span class="wdmini">${Array.from({ length: 6 }, (_, i) =>
        gs[i] && t
          ? `<i>${wFeedback(gs[i], t)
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
    if (g.status === 'setting') {
      if (!(g.secret && g.secret[me]))
        return wrap(
          `<span class="wgcap go">Pick a word</span>`,
          `<div class="wboard wwait" aria-hidden="true">${empty(6)}</div><form class="wdsheet wgform" autocomplete="off"><p>${nm(opp)} picked your word. Pick a 5-letter word for them.</p><input type="text" id="wd-secret" class="wdin" data-gin="secret" maxlength="9" ${WD_IN} value="${esc(ui.g.secret || '')}" placeholder="5 letters" aria-label="Your secret word"><div class="wdmeta">${wdMeta(ui.g.secret || '')}</div><button type="button" class="link wdrand" data-act="wordle-rand">Pick one for me</button><button class="btn wgbtn" data-act="wordle-set">Send</button></form>`,
          '',
        );
      return wrap(
        `<span class="wgcap">Waiting for ${nm(opp)}...</span>`,
        `<div class="wboard wwait" aria-hidden="true">${empty(6)}</div><div class="wdsheet small"><span>Your word for ${nm(opp)}</span><span class="wmine">${[...g.secret[me]].map(L => `<i>${esc(L)}</i>`).join('')}</span><p>Your board opens as soon as ${nm(opp)} locks in a word.</p></div>`,
        '',
      );
    }
    const st = wStat(g, me),
      os = wStat(g, opp),
      target = g.secret[opp],
      done = g.status === 'done';
    const curW = ui.g.cur || '';
    const flipRow = ui.g.rowsSeen != null && st.gs.length > ui.g.rowsSeen ? st.gs.length - 1 : -1;
    ui.g.flipRow = flipRow;
    const rows = Array.from({ length: 6 }, (_, i) => {
      const gw = st.gs[i];
      if (gw) {
        const fb = wFeedback(gw, target);
        const win = gw === target && i === flipRow;
        return `<div class="wrow${win ? ' win' : ''}">${[...gw].map((L, j) => `<div class="wt ${i === flipRow ? 'flip' : fb[j]}" style="--j:${j};--fb:${fb[j]}">${L}</div>`).join('')}</div>`;
      }
      if (i === st.gs.length && !st.done && !done)
        return `<div class="wrow cur">${Array.from({ length: 5 }, (_, j) => `<div class="wt ${curW[j] ? 'typed' : ''} ${ui.g.just && j === curW.length - 1 ? 'just' : ''}">${curW[j] || ''}</div>`).join('')}</div>`;
      return `<div class="wrow">${'<div class="wt"></div>'.repeat(5)}</div>`;
    }).join('');
    ui.g.rowsSeen = st.gs.length;
    ui.g.just = false;
    const ks = {},
      rank = { c: 3, p: 2, a: 1 };
    st.gs.forEach(gw => {
      const fb = wFeedback(gw, target);
      [...gw].forEach((L, j) => {
        if (rank[fb[j]] > (rank[ks[L]] || 0)) ks[L] = fb[j];
      });
    });
    let cap;
    if (done) {
      const w = g.winner;
      cap = `<span class="wgcap res ${w === 'tie' ? 'tie' : w === me ? 'win' : 'lose'}">${w === 'tie' ? 'It’s a tie!' : w === me ? 'You won!' : nm(w) + ' won!'}</span>`;
    } else if (st.done)
      cap = `<span class="wgcap">${st.solved ? 'Solved in ' + st.score + '!' : 'Out of guesses'} waiting...</span>`;
    else cap = `<span class="wgcap">GUESS ${st.gs.length + 1} OF 6</span>`;
    if (!g.solo) cap += `<span class="wdvs">${mini(me)}<b>VS</b>${mini(opp)}</span>`;
    const said = (p, s, w) =>
      `${p === me ? 'You' : nm(p)} ${s.solved ? `guessed <b>${esc(w)}</b> in ${s.score}` : `missed <b>${esc(w)}</b>`}`;
    const reveal = done
      ? `<p class="wdrev">${said(me, st, target)}${g.solo ? '' : ` · ${said(opp, os, g.secret[me])}`}</p>`
      : st.done
        ? `<div class="wdwait">${st.solved ? '' : `<p class="wdrev">It was <b>${esc(target)}</b></p>`}<span class="wdopp"><i>${ava(opp)}</i>${os.done ? (os.solved ? `${nm(opp)} solved yours in ${os.score}` : `${nm(opp)} ran out of guesses`) : `${nm(opp)} is on guess ${os.gs.length + 1} of 6`}<em class="wddots"><b></b><b></b><b></b></em></span></div>`
        : '';
    const hint =
      !done && !st.done && !st.gs.length && wdHintOn()
        ? `<span class="wdhelp">Type a 5-letter word, then ENTER. Green is right, yellow is close.</span>`
        : '';
    const foot0 =
      !done && !st.done
        ? hint + kbd('wordle-k', L => ({ cls: ks[L] || '' }), { enter: 'wordle-enter', del: 'wordle-del' })
        : done
          ? reveal +
            doneRow(g)
              .replace('class="row"', 'class="row wgrow"')
              .replace(/<button class="btn" data-act="wordle-again">[^<]*<\/button>/, m =>
                g.solo ? '<button class="btn" data-act="wordle-solo">New mystery word</button>' : wgAgain(g, m),
              )
          : reveal;
    const foot = foot0;
    return wrap(cap, `<div class="wboard">${rows}</div>`, foot);
  },
  after(g) {
    wdSize();
    wgRmToast(g);
    wdFitSheet();
    if (g.status === 'setting' && !(g.secret && g.secret[me])) {
      const el = document.getElementById('wd-secret');
      if (el && document.activeElement !== el) {
        el.focus({ preventScroll: true });
      }
    }
    if (ui.g.flipRow >= 0) {
      const gs = wStat(g, me).gs,
        gw = gs[gs.length - 1],
        t = g.secret && g.secret[other(me)];
      const fb = wFeedback(gw, t),
        n = fb.filter(x => x === 'c').length;
      ui.g.flipRow = -1;
      wdHintDone();
      /* tiles flip 300ms each, 60ms apart; the colour lands mid-flip; the reaction line follows the last tile */
      const tiles = [...document.querySelectorAll('.wboard .wt.flip')];
      tiles.forEach((el, j) =>
        setTimeout(
          () => {
            el.classList.add(el.style.getPropertyValue('--fb'));
            playEffect('tick', { pitch: 0.7 + j * 0.08, vol: 0.6 });
          },
          230 + j * 240,
        ),
      );
      const solved = gw === t,
        last = !solved && gs.length >= 6;
      if (!solved && !last)
        setTimeout(
          () => wdSay(n ? `${n} GREEN` : fb.includes('p') ? 'CLOSE' : 'NOPE', n ? 'hit' : 'meh'),
          4 * 60 + 300,
        );
    }
    const e = wEnd(g);
    if (e && me) {
      const key = g.id + e.winner;
      if (ui.g.wEndK !== key) {
        ui.g.wEndK = key;
        setTimeout(() => {
          const gg = games.find(x => x.id === g.id),
            e2 = wEnd(gg);
          if (e2) upd(gg, e2);
        }, 0);
      }
    }
  },
  async act(a, t, g) {
    if (a === 'wordle-rand') {
      const el = document.getElementById('wd-new') || document.getElementById('wd-secret');
      if (el) {
        el.value = WD_PICK[rnd(WD_PICK.length)];
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return;
    }
    if (a === 'wordle-start') return this.start();
    if (a === 'wordle-again') {
      if (g) {
        const r = wgRematchOf(g);
        if (r) {
          go(r.id);
          return;
        }
        ui.wgFrom = g.id;
      }
      openModal('new-wordle');
      return;
    }
    if (a === 'wordle-solo') {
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
    if (!g) return;
    if (a === 'wordle-set') {
      const w = wdSecretOk(ui.g.secret || '');
      if (!w) return;
      const patch = { secret: { [me]: w } };
      if (g.secret && g.secret[other(me)]) patch.status = 'active';
      ui.g.secret = '';
      await upd(g, patch);
      return;
    }
    if (g.status !== 'active' || wStat(g, me).done) return;
    if (a === 'wordle-k') {
      if ((ui.g.cur || '').length < 5) {
        ui.g.cur = (ui.g.cur || '') + t.dataset.l;
        ui.g.just = true;
        render();
      }
      return;
    }
    if (a === 'wordle-del') {
      ui.g.cur = (ui.g.cur || '').slice(0, -1);
      render();
      return;
    }
    if (a === 'wordle-enter') {
      const w = ui.g.cur || '';
      if (w.length !== 5) {
        toast('Type 5 letters first');
        return;
      }
      if (!WD_WORDS.has(w) && ui.g.okW !== w) {
        ui.g.okW = w;
        toast('Not in our word list. Tap ENTER again to use it.');
        document.querySelectorAll('.wboard .wt.typed').forEach(el => {
          el.classList.remove('shake');
          void el.offsetWidth;
          el.classList.add('shake');
        });
        return;
      }
      ui.g.okW = null;
      const arr = [...wStat(g, me).gs, w];
      ui.g.cur = '';
      const ng = { ...g, guesses: { ...g.guesses, [me]: arr } };
      const patch = { guesses: { [me]: arr } };
      const a1 = wStat(ng, me),
        a2 = wStat(ng, other(me));
      if (g.solo && a1.done) {
        patch.status = 'done';
        patch.winner = a1.solved ? me : other(me);
      } else if (a1.done && a2.done) {
        patch.status = 'done';
        patch.winner = a1.score === a2.score ? 'tie' : a1.score < a2.score ? me : other(me);
      }
      await upd(g, patch);
    }
  },
};
