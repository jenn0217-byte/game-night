/* The Game of Life: the screen and its buttons */
/* the board and the length chosen last */
function lifePicked() {
  const saved = Saved.json('gn-life-board', {});
  return { theme: LIFE_WIZARD_OPEN && saved.theme === 'wizard' ? 'wizard' : 'classic', long: saved.long ? 1 : 0 };
}
G.life = {
  title: 'The Game of Life',
  holdTurn: game => lifeHold(game),
  busy: game => {
    const A = lifeMotion[game.id];
    return (A && !A.done) || performance.now() < LIFE_BUSY;
  },
  blurb: 'Spin the wheel through college, careers, family, and retirement.',
  modal() {
    const pick = lifePicked(),
      board = (key, name, text) =>
        `<button class="lfboard${pick.theme === key ? ' chosen' : ''}" data-act="life-board" data-v="${key}" aria-pressed="${pick.theme === key}">${lifeLandPicture(key)}<b>${name}</b><small>${text}</small></button>`,
      length = (long, name, text) =>
        `<button class="${pick.long === long ? 'chosen' : ''}" data-act="life-length" data-v="${long}" aria-pressed="${pick.long === long}"><b>${name}</b><small>${text}</small></button>`;
    const lives = (long, name, text, picture) =>
      `<button class="lfboard${pick.long === long ? ' chosen' : ''}" data-act="life-length" data-v="${long}" aria-pressed="${pick.long === long}">${picture}<b>${name}</b><small>${text}</small></button>`;
    const choices = LIFE_WIZARD_OPEN
      ? `<div class="lfboards">${board('classic', 'Classic', 'The road you know')}${board('wizard', 'Wizard school', 'Brooms, wands and pets')}</div><div class="lflength">${length(0, 'Regular', '80 spaces')}${length(1, 'Long Life', '120 spaces, grandkids')}</div>`
      : `<div class="lfboards">${lives(0, 'Regular', '80 spaces', lifeLandPicture('classic'))}${lives(1, 'Long Life', '120 spaces, grandkids', lifeLongPicture())}</div>`;
    return `<h2>New Game of Life</h2>${choices}<p class="sub">Spin and drive through life. Red spaces are stops. Most money at retirement wins. You go first.</p>${startRow('life')}`;
  },
  async start({ theme, long } = lifePicked()) {
    const mk = () => ({
      pos: null,
      cash: 10,
      loans: 0,
      career: null,
      house: null,
      kids: 0,
      married: 0,
      tiles: [],
      path: null,
      retired: 0,
    });
    await create(
      base('life', {
        pl: { p1: mk(), p2: mk() },
        ...(theme === 'wizard' ? { theme } : {}),
        board: lifeDeal(Math.random, long, theme === 'wizard'),
        turn: me,
        phase: 'play',
        offer: null,
        spin: null,
        spinId: 0,
        msg: '',
      }),
    );
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => {
    lifeUse(game);
    const myPlayer = game.pl[me],
      opponent = other(me),
      lm = game.lastBy && game.lastBy[opponent];
    if (game.status === 'active' && game.turn === me && lm) {
      const said = lifeWords(lm);
      return said.length > 46 ? said.slice(0, 45) + '…' : said;
    }
    return myPlayer.career ? `${lifeWords(myPlayer.career[0])} · ${lifeMoney(myPlayer.cash)}` : 'Choosing a path';
  },
  view(game) {
    lifeUse(game);
    const hold = lifeHold(game);
    if (hold) lifeHoldPoll(game.id);
    const act = game.status === 'active',
      can = act && game.turn === me && !hold,
      myPlayer = game.pl[me],
      opp = other(me),
      ov = game.pl[opp],
      canSpin = can && myPlayer.path && !game.offer,
      lifeCam = lifeCamOf(game);
    const world = `<div class="lpw">${P.map(p => `<div class="lpcar ${p}" id="lpcar-${p}">${lifeCarSvg(p, game.pl[p], lifeLook(game, p))}</div>`).join('')}</div>`;
    const lm = game.lastBy && game.lastBy[opp];
    const ls = lifeShort(lm),
      pill = !act
        ? ''
        : can
          ? myPlayer.path && !game.offer
            ? lm && !(game.msg || '').startsWith(nameOf(me))
              ? esc(nameOf(opp) + ': ' + (ls.length > 26 ? ls.slice(0, 25) + '…' : ls))
              : game.again
                ? 'Spin again'
                : 'Your turn: spin'
            : game.offer
              ? lifeOfferPill(game.offer)
              : 'Choose your road'
          : ov.path && !game.offer
            ? `${nameHtml(opp)}’s turn`
            : `${nameHtml(opp)} ${{ night: 'is thinking', dream: 'is thinking', second: 'is thinking', vacation: 'is thinking', retire: 'is retiring' }[(game.offer || {}).k] || 'is picking a ' + (game.offer ? game.offer.k : 'road')}`;
    const top = `<div class="lptop">${lifePlates(game)}</div>`;
    const solo = can && ov.retired && myPlayer.path;
    const wheel = `<button class="lpwheel${canSpin ? '' : ' idle'}" ${canSpin ? 'data-act="life-spin" aria-label="Spin"' : 'disabled aria-label="Spinner"'}>${lifeWheel(canSpin, ui.g.wAng)}</button>`;
    const bot = !act
      ? `<div class="lpdk fin"><button class="gp-btn" data-act="life-score">See the score</button><button class="gp-x${EndMoments[game.id] === 2 ? '' : ' lgwait'}" data-act="life-again">Play again</button></div>`
      : `<div class="lpdk">${wheel}${canSpin && !myPlayer.retired ? `<button class="lpshopb" data-act="life-shop" aria-label="Buy stock or insurance"><i>🛍️</i><b>Shop</b></button>` : ''}${solo ? `<button class="gp-btn ghost lpauto${ui.g.lpAuto ? ' on' : ''}" data-act="life-auto">${ui.g.lpAuto ? 'Stop' : 'Auto'}</button>` : ''}</div>`;
    let sheet = '';
    const offerKey = game.offer
        ? game.offer.k + (game.offer.o || []).map(x => (Array.isArray(x) ? x[0] : x)).join() + (game.offer.job || '')
        : can && !myPlayer.path
          ? 'road'
          : '',
      flip = offerKey && ui.g.lpFlip !== offerKey;
    const money = (lab, v, cls) =>
      `<span class="lpval ${cls || ''}"><small>${lab}</small><em>${lifeMoney(v)}</em></span>`;
    const firstLook = can && !myPlayer.path && !game['look_' + me] && !ui.g.lpGarageDone;
    if (act && (ui.g.lpGarage || firstLook)) {
      const L =
        ui.g.lpDraft || (ui.g.lpDraft = !game['look_' + me] && lifeSaved() ? { ...lifeSaved() } : lifeLook(game, me));
      const prev = { ...myPlayer, married: 1, kids: 2, ...(lifeIsWizard() ? { pet: myPlayer.pet || 'Owl' } : {}) };
      const taken = lifeLook(game, opp).car;
      if (L.car === taken) L.car = LIFE_VANS.map(x => x[1]).find(c => c !== taken);
      const sw = (k, list) =>
        `<div class="lpsw" style="--n:${list.length}" role="radiogroup">${list
          .map(([n, c]) => {
            const tk = k === 'car' && c === taken;
            return `<button class="${L[k] === c ? 'on' : ''}${tk ? ' taken' : ''}" style="--c:${c}" ${tk ? `disabled aria-label="${n}, ${nameHtml(opp)}’s van"` : `data-act="life-look" data-k="${k}" data-c="${c}" aria-label="${n}"`} role="radio" aria-checked="${L[k] === c}">${tk ? initialHtml(opp) : ''}</button>`;
          })
          .join('')}</div>`;
      sheet = `<div class="gp-sheet lpsheet lpgar${innerHeight < 640 ? ' tight' : ''}"><h3>${lifeIsWizard() ? 'Your broom' : 'Your van'}</h3><div class="lpgprev" id="lp-gprev">${lifeCarSvg(me, prev, L)}</div><p class="lpgl">${lifeIsWizard() ? 'Basket' : 'Van'}</p>${sw('car', LIFE_VANS)}<p class="lpgl">You</p>${sw('me', LIFE_PEGS)}${lifeIsWizard() ? '' : `<p class="lpgl">Your spouse</p>${sw('sp', LIFE_PEGS)}`}<button class="btn" data-act="life-look-done">${firstLook ? 'Let’s go' : 'Done'}</button></div>`;
    } else if (!act && ui.g.lpScore)
      sheet = `<div class="gp-sheet lpsheet"><h3>${game.winner === 'tie' ? 'It’s a tie!' : game.winner === me ? 'You won!' : nameHtml(game.winner) + ' won!'}</h3>${lifeBreak(game)}<div class="row"><button class="btn" data-act="life-again">Play again</button><button class="btn ghost" data-act="life-score-x">See the board</button></div><button class="lpclr" data-act="archive" data-id="${game.id}">Clear from list</button></div>`;
    else if (can && !myPlayer.path)
      sheet = `<div class="gp-sheet lpsheet"><h3>Choose your road</h3>${lifeRecap(game)}<div class="lpkards2">${lifeCard('college', 0, lifeIsWizard() ? lifeDrawing('castle') : '🎓', 'College', `<span class="lpln">Bigger salaries after you graduate</span>${money('Loan', 100, 'neg')}`, flip, 'life-path', 'college')}${lifeCard('job', 1, lifeIsWizard() ? lifeDrawing('potion') : '💼', lifeIsWizard() ? 'Magic shop' : 'Career', `<span class="lpln">Start working and earning now</span>${money('Loan', 0)}`, flip, 'life-path', 'career')}</div></div>`;
    else if (can && game.offer) sheet = lifeOfferSheet(game, flip);
    else if (canSpin && ui.g.lpShop) sheet = lifeShopSheet(game);
    if (ui.g.lpTiles && !(can && game.offer) && !(act && (ui.g.lpGarage || firstLook)))
      sheet = lifeTilesSheet(game, ui.g.lpTiles);
    if (offerKey) ui.g.lpFlip = offerKey;
    const cap = !act
      ? `<div class="gp-msg ${game.winner === me ? 'win' : game.winner === 'tie' ? '' : 'lose'}">${game.winner === me ? 'You won!' : game.winner === 'tie' ? 'It’s a tie!' : String(nameHtml(game.winner)) + ' won!'}</div>`
      : '';
    return `${head('The Game of Life')}${lifePage(`<div class="gp gp-life" style="--land:${lifeLand().grass}">${top}<div class="gp-mid">${world}${act ? `<div class="lp-pill${can ? ' go' : ''}" id="lp-pill">${pill}</div>` : ''}${cap}</div>${bot}<button class="gp-c l${lifeCam.map ? ' on' : ''}" data-act="life-map" aria-label="Whole board">${MAP_ICON}</button></div>${sheet}`)}`;
  },
  after(game) {
    lifeUse(game);
    const element = document.querySelector('#view .gp-life');
    if (!element) return;
    lgFitTitle();
    lgPillSwap();
    attempt(() => {
      const lifeCam = lifeCamOf(game);
      if (document.querySelector('#view .lpsheet:not(.hold)') || lifeCam.sh) {
        lifeCam.sh = !!document.querySelector('#view .lpsheet:not(.hold)');
        requestAnimationFrame(() => lifeApply(lifeCam));
      }
    });
    {
      const element = document.querySelector('#view .lpkard.flip');
      if (element && ui.g.lgDeal !== ui.g.lpFlip) {
        ui.g.lgDeal = ui.g.lpFlip;
        setTimeout(() => lifeGolfSound('deal'), 120);
      }
    }
    {
      const element = document.getElementById('lp-pill');
      if (element && element.textContent !== ui.g.lpPillTxt) {
        ui.g.lpPillTxt = element.textContent;
        lifePillFade();
      }
    }
    const hh = fitGameHeight(element);
    element.classList.toggle('tight', hh < 560);
    const lifeCam = lifeCamOf(game);
    {
      const w = element.querySelector('.lpw'),
        board = (game.theme || '') + (game.board || []).join(); // each game has other spaces
      if (w && !(w.querySelector('.lpworld') && window.lifeNode.dataset.board === board)) {
        if (!window.lifeNode || window.lifeNode.dataset.board !== board) {
          if (window.lifeNode) window.lifeNode.remove();
          const element = document.createElement('div');
          element.innerHTML = `<svg class="lpworld" viewBox="0 0 ${LIFE_WIDTH} ${LIFE_HEIGHT}" width="${LIFE_WIDTH}" height="${LIFE_HEIGHT}" aria-hidden="true">${lifeDrawn(game)}</svg>`;
          window.lifeNode = element.firstElementChild;
          window.lifeNode.dataset.board = board;
        }
        w.insertBefore(window.lifeNode, w.firstChild);
      }
    }
    /* swipe across the spinner to spin it too */
    {
      const box = element.querySelector('.lpwheel:not(.idle)');
      if (box) {
        /* the wheel follows the finger; letting go after a real pull spins it from there */
        let s0 = null,
          last = 0,
          turned = 0;
        const wheel = box.querySelector('.lp-wh'),
          show = degrees => (wheel.style.transform = `rotate(${degrees.toFixed(1)}deg)`),
          angle = event => {
            const rect = box.getBoundingClientRect();
            return (
              (Math.atan2(event.clientY - rect.top - rect.height / 2, event.clientX - rect.left - rect.width / 2) *
                180) /
              Math.PI
            );
          };
        box.addEventListener('pointerdown', event => {
          s0 = [event.clientX, event.clientY];
          last = angle(event);
          turned = 0;
          attempt(() => box.setPointerCapture(event.pointerId));
        });
        box.addEventListener('pointermove', event => {
          if (!s0) return;
          const now = angle(event);
          turned += ((now - last + 540) % 360) - 180;
          last = now;
          show((ui.g.wAng || 0) + turned);
        });
        box.addEventListener('pointerup', event => {
          if (!s0) return;
          const distance = Math.hypot(event.clientX - s0[0], event.clientY - s0[1]);
          s0 = null;
          if (distance > 14) {
            const game = cur();
            ui.g.wAng = (ui.g.wAng || 0) + turned;
            if (game) G.life.act('life-spin', { dataset: {} }, game);
          } else show(ui.g.wAng || 0);
        });
        box.addEventListener('pointercancel', () => {
          if (s0) show(ui.g.wAng || 0);
          s0 = null;
        });
      }
    }
    const id = game.id || 'x',
      key = game.spinId || 0;
    const box = document.getElementById('lp-wh');
    /* what this phone last saw (kept per game, so opening after their spin replays it) */
    let seen = LIFE_SEEN[id];
    if (!seen) {
      attempt(() => {
        const v = Saved.get('gn-lp-seen-' + id);
        if (v) seen = JSON.parse(v);
      });
    }
    const snap = {
      key,
      spin: game.spin,
      p1: { pos: game.pl.p1.pos, path: game.pl.p1.path },
      p2: { pos: game.pl.p2.pos, path: game.pl.p2.path },
    };
    if (!seen && game.mv && game.mv.by !== me && game.turn === me && game.mv.to.pos != null)
      seen = { key: key - 1, [game.mv.by]: game.mv.from, [me]: snap[me] };
    let mover = null;
    if (seen && key > seen.key) {
      P.forEach(p => {
        const a = seen[p],
          b = snap[p];
        if (!mover && a && (a.pos !== b.pos || a.path !== b.path) && b.pos != null && !(a.pos != null && b.pos < a.pos))
          mover = { p, a, b };
      });
    }
    const A = lifeMotion[id];
    if (mover && !(A && A.key === key)) {
      lifeMotion[id] = {
        key,
        t0: performance.now(),
        mover,
        a0: ui.g.wAng || 0,
        a1: Math.ceil((ui.g.wAng || 0) / 360) * 360 + 1440 - ((game.spin || 1) - 1) * 36,
        done: false,
      };
    }
    LIFE_SEEN[id] = snap;
    Saved.set('gn-lp-seen-' + id, JSON.stringify(snap));
    const spin = lifeMotion[id];
    if (spin && spin.key === key && !spin.done) {
      const element = document.querySelector('#view .lpsheet');
      if (element) element.classList.add('hold');
      lifeRun(game, spin, lifeCam);
    } else {
      if (box) box.style.transform = `rotate(${(ui.g.wAng || 0).toFixed(1)}deg)`;
      lifePlatesCatchUp(game);
      lifePlaceCars(game);
      const f = lifeFocus(game);
      if (!lifeCam.init) {
        lifeCam.init = 1;
        lifeSnap(lifeCam, f[0], f[1]);
      } else lifeTarget(lifeCam, f[0], f[1]);
    }
    if (game.status === 'done') {
      const cap = element.querySelector('.gp-msg.win,.gp-msg.lose,.gp-msg:not(.sub)');
      if (EndMoments[id] === 2) {
        if (cap) cap.classList.add('show');
      } else if (!EndMoments[id]) {
        EndMoments[id] = 1;
        const busy = () => {
          const A2 = lifeMotion[id];
          return (
            (A2 && !A2.done) ||
            performance.now() < LIFE_BUSY ||
            (!!document.querySelector('#view .lpev:not(.out)') && (go.w = (go.w || 0) + 1) < 40)
          );
        };
        const go = () => {
          const game = cur();
          if (!game || game.id !== id) return;
          if (busy()) return setTimeout(go, 150);
          if (!EndMoments['c' + id]) {
            EndMoments['c' + id] = 1;
            return lgCount(
              P.map(q => [q, game.pl[q].cash, lifeNet(game.pl[q])]),
              go,
            );
          }
          if (
            P.some(q => {
              const element = document.querySelector('#view .gp-life .lpp.' + q + ' em');
              return element && element.textContent !== lifeMoney(lifeNet(game.pl[q]));
            }) &&
            (go.f = (go.f || 0) + 1) < 40
          ) {
            if (go.f === 6) {
              const rd = q => {
                const element = document.querySelector('#view .gp-life .lpp.' + q + ' em'),
                  t = element ? element.textContent : '0',
                  n = parseInt(t.replace(/[^0-9]/g, ''), 10) / 1000 || 0;
                return /−/.test(t) ? -n : n;
              };
              return lgCount(
                P.map(q => [q, rd(q), lifeNet(game.pl[q])]),
                go,
              );
            }
            return setTimeout(go, 100);
          }
          EndMoments[id] = 2;
          setTimeout(
            () =>
              document
                .querySelectorAll('#view .gp-life .lgwait')
                .forEach(element => element.classList.remove('lgwait')),
            1400,
          );
          EndMoments['t' + id] = window.lifeLastMoment = performance.now();
          document.querySelectorAll('#view .lpev').forEach(element => {
            element.classList.add('out');
            setTimeout(() => element.remove(), 260);
          });
          const element = document.querySelector('#view .gp-life .gp-msg');
          if (element) element.classList.add('show');
          const w = game.winner === me;
          if (practice || game.winner === 'tie') {
            lifeGolfSound(w ? 'win' : game.winner === 'tie' ? 'tie' : 'lose');
            lgBuzz(w ? [20, 40, 60] : 30);
          }
          setTimeout(() => {
            const g3 = cur();
            if (g3 && g3.id === id) CH.resultMoment(g3);
            setTimeout(() => {
              if (w && !document.querySelector('.chres')) throwConfetti(120);
            }, 650);
          }, 1500);
          if (game.winner !== 'tie')
            P.forEach(q => {
              const cf = CH.get(q),
                m = game.winner === q ? 'cheer' : 'pout';
              setTimeout(
                () => lgReact(q, m, CH.mini(q, m === 'cheer' ? cf.win || 'cheer' : cf.lose || 'pout'), 2400),
                350,
              );
            });
        };
        setTimeout(go, 1000);
      }
    }
    if (game.status === 'done' && !LIFE_SCORED[id]) {
      LIFE_SCORED[id] = 1;
      const wait = spin && !spin.done ? LIFE_SPIN_MS + 7600 : 3200;
      const _sc = () => {
        const c = cur();
        if (!c || c.id !== game.id || ui.g.lpScore) return;
        const endMoment = EndMoments['t' + id];
        if (
          EndMoments[id] === 1 ||
          (endMoment && performance.now() - endMoment < 3000) ||
          document.querySelector('body>.chres:not(.out)')
        )
          return setTimeout(_sc, 250);
        ui.g.lpScore = true;
        render();
      };
      setTimeout(_sc, wait);
    }
    if (ui.g.lpAuto) {
      const pl0 = game.pl[me];
      if (
        game.status !== 'active' ||
        game.turn !== me ||
        game.offer ||
        !pl0.path ||
        pl0.retired ||
        !game.pl[other(me)].retired
      ) {
        if (game.offer || game.status !== 'active' || pl0.retired) ui.g.lpAuto = false;
      } else {
        const wait = spin && !spin.done ? LIFE_SPIN_MS + 5000 : 900,
          sid = key;
        clearTimeout(ui.g.lpAutoT);
        ui.g.lpAutoT = setTimeout(() => {
          const currentGame = cur();
          if (!ui.g.lpAuto || !currentGame || currentGame.id !== game.id || (currentGame.spinId || 0) !== sid) return;
          G.life.act('life-spin', { dataset: {} }, currentGame);
        }, wait);
      }
    }
    if (
      game.status === 'active' &&
      game.turn === me &&
      game.pl[me].path &&
      !game.offer &&
      !ui.g.lpHinted &&
      showOnce('gn-lp-hint')
    ) {
      ui.g.lpHinted = 1;
      const element = document.getElementById('lp-pill');
      if (element) {
        element.textContent = 'Tap or swipe the spinner';
        lifePillFade();
      }
    }
  },
  async act(action, element, game) {
    if (action === 'life-board' || action === 'life-length') {
      const picked = { ...lifePicked() };
      if (action === 'life-board') picked.theme = element.dataset.v;
      else picked.long = +element.dataset.v;
      Saved.set('gn-life-board', JSON.stringify(picked));
      renderModal();
      return;
    }
    if (action === 'life-start') return this.start();
    /* the same board and length as the game that has just ended */
    if (action === 'life-again')
      return this.start(game ? { theme: game.theme || 'classic', long: lifeCount(game) > 80 ? 1 : 0 } : undefined);
    if (game) lifeUse(game);
    if (action === 'life-score') {
      ui.g.lpScore = true;
      render();
      return;
    }
    if (action === 'life-score-x') {
      ui.g.lpScore = false;
      render();
      return;
    }
    if (action === 'life-garage') {
      ui.g.lpGarage = true;
      ui.g.lpDraft = lifeLook(game, me);
      render();
      return;
    }
    if (action === 'life-look') {
      if (element.dataset.k === 'car' && element.dataset.c === lifeLook(game, other(me)).car) return;
      const L = ui.g.lpDraft || (ui.g.lpDraft = lifeLook(game, me));
      L[element.dataset.k] = element.dataset.c;
      document.querySelectorAll(`.lpgar [data-k="${element.dataset.k}"]`).forEach(b => {
        const on = b.dataset.c === element.dataset.c;
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', on);
      });
      const box = document.getElementById('lp-gprev');
      if (box)
        box.innerHTML = lifeCarSvg(
          me,
          { ...game.pl[me], married: 1, kids: 2, ...(lifeIsWizard() ? { pet: game.pl[me].pet || 'Owl' } : {}) },
          L,
        );
      return;
    }
    if (action === 'life-look-done') {
      const L = { ...(ui.g.lpDraft || lifeLook(game, me)) },
        car = lifeLook(game, other(me)).car;
      if (L.car === car) L.car = LIFE_VANS.map(x => x[1]).find(c => c !== car);
      ui.g.lpGarage = false;
      ui.g.lpGarageDone = true;
      ui.g.lpDraft = null;
      Saved.set('gn-lp-look', JSON.stringify(L));
      await upd(game, { ['look_' + me]: L });
      return;
    }
    if (action === 'life-tiles') {
      ui.g.lpTiles = element.dataset.p;
      render();
      return;
    }
    if (action === 'life-tiles-x') {
      ui.g.lpTiles = null;
      render();
      return;
    }
    if (action === 'life-auto') {
      ui.g.lpAuto = !ui.g.lpAuto;
      render();
      if (ui.g.lpAuto && game && game.turn === me && !game.offer) return this.act('life-spin', { dataset: {} }, game);
      return;
    }
    if (action === 'life-map') {
      const lifeCam = lifeCamOf(game);
      lifeCam.map = !lifeCam.map;
      const element = document.querySelector('.gp-life .gp-c.l');
      if (element) element.classList.toggle('on', lifeCam.map);
      const f = lifeFocus(game);
      lifeTarget(lifeCam, f[0], f[1]);
      return;
    }
    if (!game || game.turn !== me || game.status !== 'active' || lifeHold(game)) return;
    const players = clone(game.pl),
      me_ = players[me],
      opp = other(me);
    const plainUpdate = upd,
      lifeUpdate = (game, patch) => {
        if (patch && patch.msg) patch.msg = lifeWords(patch.msg);
        if (patch && patch.msg) patch.lastBy = { [me]: patch.msg };
        return plainUpdate(game, replaceFields(game, patch, ['offer', 'ev', 'wg', 'mv', 'fin']));
      };
    let lifeFin = null;
    const pass = patch => {
      patch.again = 0;
      if (!players[opp].retired) patch.turn = opp;
      if (players.p1.retired && players.p2.retired && !(patch.offer && patch.offer.k === 'retire')) {
        lifeFin = lifeFinish(players);
        patch.fin = lifeFin;
        const a1 = lifeNet(players.p1),
          b1 = lifeNet(players.p2);
        patch.status = 'done';
        patch.winner = a1 === b1 ? 'tie' : a1 > b1 ? 'p1' : 'p2';
      }
      return patch;
    };
    if (action === 'life-path') {
      me_.path = element.dataset.v;
      const wizard = lifeIsWizard();
      let sorted = '';
      if (wizard) {
        /* the hat puts the second player into another school house most of the time */
        const free = LIFE_SCHOOL_HOUSES.map((_, k) => k).filter(k => k !== players[opp].order);
        me_.order =
          Math.random() < 0.25 && players[opp].order != null ? players[opp].order : free[randomInt(free.length)];
        sorted = `: house ${LIFE_SCHOOL_HOUSES[me_.order][0]}!`;
      }
      const wands = () =>
        shuffle(
          LIFE_WANDS.map((name, k) => [name, k + 1]).filter(
            ([, n]) => n !== players[opp].stock && n !== players[opp].wand,
          ),
        ).slice(0, 3);
      let sv = !game['look_' + me] && lifeSaved();
      if (sv && sv.car === lifeLook(game, opp).car)
        sv = { ...sv, car: LIFE_VANS.map(x => x[1]).find(c => c !== lifeLook(game, opp).car) };
      const lk = sv ? { ['look_' + me]: sv } : {};
      if (me_.path === 'college') {
        me_.loans += 100;
        me_.pos = -1;
        await lifeUpdate(game, {
          pl: players,
          ...lk,
          ...(wizard ? { offer: { k: 'wand', o: wands() } } : {}),
          msg: `${nameOf(me)} heads to college${sorted}`,
        });
      } else {
        me_.pos = 9;
        await lifeUpdate(game, {
          pl: players,
          ...lk,
          offer: wizard ? { k: 'wand', o: wands() } : { k: 'career', o: lifeDealJobs(me_, players[opp]), why: 'start' },
          msg: wizard ? `${nameOf(me)} starts in a magic shop${sorted}` : `${nameOf(me)} starts a career`,
        });
      }
      return;
    }
    if (action === 'life-shop') {
      ui.g.lpShop = true;
      ui.g.lpStockPick = null;
      render();
      return;
    }
    if (action === 'life-shop-x') {
      ui.g.lpShop = false;
      render();
      return;
    }
    if (action === 'life-stockpick') {
      ui.g.lpStockPick = +element.dataset.n;
      render();
      return;
    }
    if (action === 'life-stock') {
      const n = ui.g.lpStockPick;
      if (!n || me_.stock || players[opp].stock === n || players[opp].wand === n || game.offer) return;
      me_.stock = n;
      me_.cash -= 50;
      lifeFix(me_);
      ui.g.lpStockPick = null;
      await lifeUpdate(game, { pl: players, msg: `${nameOf(me)} bought stock: lucky number ${n}` });
      return;
    }
    if (action === 'life-ins') {
      const k = element.dataset.k;
      if (game.offer) return;
      if (k === 'car' && !me_.carIns) {
        me_.carIns = 1;
        me_.cash -= 10;
      } else if (k === 'home' && me_.house && !me_.homeIns) {
        me_.homeIns = 1;
        me_.cash -= lifeHomeIns(me_.house);
      } else return;
      lifeFix(me_);
      await lifeUpdate(game, { pl: players, msg: `${nameOf(me)} bought ${k} insurance` });
      return;
    }
    if (action === 'life-pick' && game.offer) {
      lifeGolfSound('choose');
      const i = +element.dataset.i,
        offer = game.offer;
      let msg;
      if (offer.k === 'career') {
        if (Array.isArray(offer.o[0])) {
          me_.career = offer.o[i];
          msg = `${nameOf(me)} became ${withArticle(offer.o[i][0])}`;
          if (me_.pos === 9 && me_.path === 'career') {
            await lifeUpdate(game, { pl: players, offer: null, msg });
          } else await lifeUpdate(game, pass({ pl: players, offer: null, msg }));
          return;
        }
        const job = offer.o[i];
        if (players[opp].career && players[opp].career[0] === job) {
          toast(`${nameOf(opp)} already has that career`);
          await lifeUpdate(game, { pl: players, offer: { ...offer, o: lifeDealJobs(me_, players[opp]) } });
          return;
        }
        await lifeUpdate(game, {
          pl: players,
          offer: { k: 'salary', o: lifeDealSal(me_, players[opp], job), job, why: offer.why },
        });
        return;
      }
      if (offer.k === 'salary') {
        if (players[opp].career && (players[opp].career[1] === offer.o[i] || players[opp].career[0] === offer.job)) {
          toast('Taken. Here are new cards');
          await lifeUpdate(game, { pl: players, offer: { ...offer, o: lifeDealSal(me_, players[opp], offer.job) } });
          return;
        }
        me_.career = [offer.job, offer.o[i]];
        msg = `${nameOf(me)} became ${withArticle(offer.job)} (${lifeMoney(offer.o[i])} salary)`;
        if (['start', 'grad', 'second'].includes(offer.why))
          await lifeUpdate(game, { pl: players, offer: null, again: offer.why === 'start' ? 0 : 1, msg });
        else await lifeUpdate(game, pass({ pl: players, offer: null, again: 0, msg }));
        return;
      }
      if (offer.k === 'house') {
        if (i >= 0 && players[opp].house && players[opp].house.n === offer.o[i][0]) {
          toast(`${nameOf(opp)} already owns that house`);
          await lifeUpdate(game, { pl: players, offer: { k: 'house', o: lifeDealHouses(me_, players[opp]) } });
          return;
        }
        if (i >= 0) {
          const h = offer.o[i];
          me_.cash -= h[1];
          me_.house = { n: h[0], buy: h[1], sale: Math.round(h[1] * (1.15 + Math.random() * 0.4)) };
          lifeFix(me_);
          msg = `${nameOf(me)} bought a ${h[0]}`;
        } else msg = `${nameOf(me)} keeps renting`;
        await lifeUpdate(game, { pl: players, offer: null, again: 1, msg });
        return;
      }
      if (offer.k === 'wand') {
        const [name, n] = offer.o[i];
        me_.wand = n;
        await lifeUpdate(game, {
          pl: players,
          offer: me_.path === 'college' ? null : { k: 'career', o: lifeDealJobs(me_, players[opp]), why: 'start' },
          msg: `${nameOf(me)} has ${withArticle(name)} wand: lucky number ${n}`,
        });
        return;
      }
      if (offer.k === 'pet') {
        me_.pet = offer.o[i];
        await lifeUpdate(game, {
          pl: players,
          offer: null,
          again: 1,
          msg: `${nameOf(me)} found a pet: ${withArticle(offer.o[i].toLowerCase())}`,
        });
        return;
      }
      if (offer.k === 'second') {
        if (i === 0)
          await lifeUpdate(game, {
            pl: players,
            offer: { k: 'career', o: lifeDealJobs(me_, players[opp]), why: 'second' },
            msg: `${nameOf(me)} looks for a new career`,
          });
        else {
          me_.career = [me_.career[0], me_.career[1] + offer.raise];
          await lifeUpdate(game, {
            pl: players,
            offer: null,
            again: 1,
            msg: `${nameOf(me)} stays ${withArticle(me_.career[0])}: +${lifeMoney(offer.raise)} a year`,
          });
        }
        return;
      }
      if (offer.k === 'vacation') {
        if (i >= 0) {
          const [name, price] = offer.o[i];
          me_.cash -= price;
          me_.vacation = { n: name, buy: price, sale: Math.round(price * (1.2 + Math.random() * 0.5)) };
          lifeFix(me_);
          msg = `${nameOf(me)} bought ${withArticle(name)} for vacations`;
        } else msg = `${nameOf(me)} needs no vacation home`;
        await lifeUpdate(game, { pl: players, offer: null, again: 1, msg });
        return;
      }
      if (offer.k === 'night') {
        if (i === 0) {
          const col = me_.path === 'college';
          me_.cash -= 20;
          lifeFix(me_);
          await lifeUpdate(game, {
            pl: players,
            offer: {
              k: 'career',
              o: col ? lifeDealDegJobs(me_, players[opp]) : lifeDealJobs(me_, players[opp]),
              why: col ? 'night' : 'trade',
            },
            msg: `${nameOf(me)} ${col ? 'goes to night school' : 'goes to trade school'}`,
          });
        } else
          await lifeUpdate(
            game,
            pass({
              pl: players,
              offer: null,
              msg: `${nameOf(me)} skips ${me_.path === 'college' ? 'night' : 'trade'} school`,
            }),
          );
        return;
      }
      if (offer.k === 'dream') {
        if (i === 0) {
          me_.cash -= offer.amt;
          lifeFix(me_);
          me_.tiles = [...(me_.tiles || []), LIFE_TILES[randomInt(LIFE_TILES.length)]];
        }
        msg = `${nameOf(me)} ${i === 0 ? 'takes the trip: +1 Life tile' : 'stays home'}`;
        await lifeUpdate(game, pass({ pl: players, offer: null, msg }));
        return;
      }
      if (offer.k === 'retire') {
        me_.home2 = i === 0 ? 'estates' : 'acres';
        if (i === 1) me_.tiles = [...(me_.tiles || []), LIFE_TILES[randomInt(LIFE_TILES.length)]];
        msg = `${nameOf(me)} retires to ${i === 0 ? 'Millionaire Estates' : 'Countryside Acres'}`;
        const patch = pass({ pl: players, offer: null, again: 0, msg });
        if (patch.status === 'done') patch.fin = lifeFin;
        await lifeUpdate(game, patch);
        return;
      }
      return;
    }
    if (action === 'life-spin' && me_.path && !game.offer) {
      window.LifeMover = { p: me, u: performance.now() + 1500 };
      hitFeel('light');
      const A = lifeMotion[game.id];
      if (A && !A.done) return;
      if (ui.g.lpLock === (game.spinId || 0)) return;
      ui.g.lpLock = game.spinId || 0;
      ui.g.lpShop = false;
      const n = 1 + randomInt(10);
      let pos = me_.pos == null ? -1 : me_.pos,
        msgs = [];
      const sx = [];
      /* lucky numbers pay on every spin; a 10 is speeding, paid to the Police Officer */
      P.forEach(q => {
        if (players[q].stock === n || players[q].wand === n) {
          players[q].cash += 10;
          sx.push({ c: 'pay', t: `Lucky ${n}! ${q === me ? 'You get' : nameOf(q) + ' gets'} $10,000` });
        }
      });
      const isJob = (v, j) => v.career && v.career[0] === j;
      if (n === 10 && isJob(players[opp], 'Police Officer') && !isJob(me_, 'Police Officer')) {
        me_.cash -= 5;
        players[opp].cash += 5;
        sx.push({ c: 'stop', t: `Speeding! Pay ${nameOf(opp)} $5,000` });
      }
      for (let k = 0; k < n; k++) {
        pos++;
        const square = lifeSpace(game, pos);
        if (square.t === 'P' && me_.career) {
          me_.cash += me_.career[1];
          const r = lifeRepay(me_);
          if (k < n - 1) msgs.push(`Pay Day +${lifeMoney(me_.career[1])}${r ? `, repaid ${lifeMoney(r)} loan` : ''}`);
          else if (r) msgs.push(`repaid ${lifeMoney(r)} loan`);
        }
        if (lifeIsStop(square) && !(square.t === 'G' && me_.path !== 'college')) break;
        if (pos >= lifeCount(game) - 1) break;
      }
      me_.pos = pos;
      const square = { ...lifeSpace(game, pos), txt: lifeHappening(game, me, pos) };
      let offer = null,
        wg = null,
        again = 0,
        event = null,
        msg = `${nameOf(me)} spun ${n}. `;
      const tile = () => {
        me_.tiles = [...(me_.tiles || []), LIFE_TILES[randomInt(LIFE_TILES.length)]];
      };
      const payTo = (amt, job) => {
        if (isJob(me_, job)) return { big: 'Free', note: `You’re the ${job}` };
        me_.cash -= amt;
        if (isJob(players[opp], job)) {
          players[opp].cash += amt;
          return { big: '−' + lifeMoney(amt), note: `Paid to ${nameOf(opp)}, the ${job}` };
        }
        return { big: '−' + lifeMoney(amt), note: 'Paid to the bank' };
      };
      if (square.t === '$') {
        me_.cash += square.amt;
        msg += `${square.txt}: ${square.amt > 0 ? '+' : '-'}${lifeMoney(Math.abs(square.amt))}`;
      } else if (square.t === 'P') {
        msg += me_.career ? `Pay Day! +${lifeMoney(me_.career[1])}` : 'Pay Day, but no job yet';
      } else if (square.t === 'L') {
        tile();
        msg += `${square.txt}. Collect a Life tile`;
      } else if (square.t === 'B') {
        me_.kids++;
        tile();
        msg += `${square.txt} +1 Life tile`;
      } else if (square.t === 'T') {
        me_.kids += 2;
        tile();
        msg += `${square.txt} +1 Life tile`;
      } else if (square.t === 'G') {
        offer = { k: 'career', o: lifeDealJobs(me_, players[opp]), why: 'grad' };
        msg += 'Graduation! Job search';
      } else if (square.t === 'M') {
        me_.married = 1;
        const gift = Math.min(10, Math.max(0, players[opp].cash));
        players[opp].cash -= gift;
        me_.cash += gift + 10;
        tile();
        if (lifeIsWizard()) offer = { k: 'pet', o: Object.keys(LIFE_PETS) };
        else again = 1;
        msg += `Got married! Wedding gifts +${lifeMoney(gift + 10)}`;
        wg = { by: opp, amt: gift };
      } else if (square.t === 'H') {
        offer = { k: 'house', o: lifeDealHouses(me_, players[opp]) };
        msg += 'Time to buy a house';
      } else if (square.t === 'R') {
        me_.retired = 1;
        offer = { k: 'retire' };
        msg += `Retired with ${lifeShortMoney(me_.cash)} cash`;
      } else if (square.t === 'J') {
        event = payTo(square.amt, square.job);
        msg += `${square.txt}: ${event.big === 'Free' ? 'free' : '-' + lifeMoney(square.amt)}`;
      } else if (square.t === 'D') {
        const tx = lifeTax(me_);
        if (!tx) event = { big: '$0', note: 'No salary, no taxes' };
        else event = payTo(tx, 'Accountant');
        msg += `Taxes due: ${event.big}`;
      } else if (square.t === 'A') {
        const has = square.ins === 'car' ? me_.carIns : me_.homeIns;
        if (square.ins === 'home' && !me_.house) {
          event = { big: '$0', note: 'No house, no damage' };
        } else if (has) {
          event = { big: 'Covered', note: `Your ${square.ins} insurance paid` };
        } else {
          me_.cash -= square.amt;
          event = { big: '−' + lifeMoney(square.amt), note: `No ${square.ins} insurance` };
        }
        msg += `${square.txt}: ${event.big}`;
      } else if (square.t === 'C') {
        const gift = Math.min(square.amt, Math.max(0, players[opp].cash));
        players[opp].cash -= gift;
        me_.cash += gift;
        event = gift
          ? { big: '+' + lifeMoney(gift), note: `A gift from ${nameOf(opp)}` }
          : { big: '$0', note: `${nameOf(opp)} has no cash` };
        msg += `${square.txt}: ${event.big}`;
      } else if (square.t === 'Y') {
        const sum = me_.kids * square.amt;
        me_.cash += sum;
        event = sum
          ? { big: (sum > 0 ? '+' : '') + lifeMoney(sum), note: `${lifeMoney(Math.abs(square.amt))} for each kid` }
          : { big: '$0', note: 'No kids yet' };
        msg += `${square.txt}: ${event.big}`;
      } else if (square.t === 'S' && square.amt > 0) {
        if (me_.stock) {
          me_.cash += square.amt;
          event = { big: '+' + lifeMoney(square.amt), note: 'The stock went up' };
        } else {
          me_.stock = shuffle(
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(
              x => x !== players[opp].stock && P.every(q => players[q].wand !== x),
            ),
          )[0];
          event = { big: 'Free stock', note: `Lucky number ${me_.stock}: $10,000 each time it is spun` };
        }
        msg += `${square.txt} ${event.big}`;
      } else if (square.t === 'S') {
        event = me_.stock
          ? { big: 'Stock lost', note: `Lucky number ${me_.stock} is gone` }
          : { big: '$0', note: 'No stock, no loss' };
        me_.stock = 0;
        msg += `${square.txt}: ${event.note}`;
      } else if (square.t === '+') {
        again = 1;
        event = { big: 'Spin again', note: '' };
        msg += `${square.txt}. Spin again`;
      } else if (square.t === 'O') {
        offer = { k: 'dream', amt: square.amt, txt: square.txt, i: pos };
        event = { big: 'Your choice', note: `${lifeMoney(square.amt)} for a Life tile` };
        msg += `${square.txt}?`;
      } else if (square.t === 'E') {
        me_.grandkids = (me_.grandkids || 0) + (square.amt || 1);
        tile();
        msg += `${square.txt} +1 Life tile`;
      } else if (square.t === 'Q') {
        const sum = (me_.grandkids || 0) * square.amt;
        me_.cash += sum;
        event = sum
          ? { big: (sum > 0 ? '+' : '') + lifeMoney(sum), note: `${lifeMoney(Math.abs(square.amt))} for each grandkid` }
          : { big: '$0', note: 'No grandkids yet' };
        msg += `${square.txt}: ${event.big}`;
      } else if (square.t === 'U') {
        const both = players[opp].order === me_.order,
          house = LIFE_SCHOOL_HOUSES[me_.order][0];
        me_.cash += square.amt;
        if (both) players[opp].cash += square.amt;
        event = {
          big: '+' + lifeMoney(square.amt),
          note: both ? `Both of you are in house ${house}: you both get it` : `House ${house} wins`,
        };
        msg += `${square.txt}: ${event.big}`;
      } else if (square.t === 'X') {
        offer = me_.career
          ? { k: 'second', raise: LIFE_RAISE }
          : { k: 'career', o: lifeDealJobs(me_, players[opp]), why: 'second' };
        msg += 'Time for a new start';
      } else if (square.t === 'V') {
        const taken = players[opp].vacation && players[opp].vacation.n;
        offer = {
          k: 'vacation',
          o: shuffle(LIFE_VACATION.filter(home => home[0] !== taken))
            .slice(0, 2)
            .sort((a, b) => a[1] - b[1]),
        };
        msg += 'Time for a vacation home';
      } else if (square.t === 'F' || square.t === 'K') {
        offer = { k: 'career', o: lifeDealJobs(me_, players[opp]), why: square.t === 'F' ? 'fired' : 'crisis' };
        msg += square.t === 'F' ? 'Fired! Time for a new career' : 'Mid-life crisis! Time for a new career';
      } else if (square.t === 'N') {
        offer = { k: 'night' };
        msg += me_.path === 'college' ? 'Night school?' : 'Trade school?';
      }
      if (event) event.i = pos;
      if (msgs.length) msg += ` (${msgs.join(', ')})`;
      lifeFix(me_);
      const patch = {
        pl: players,
        spin: n,
        spinId: (game.spinId || 0) + 1,
        msg,
        offer,
        wg,
        ev: event,
        sx,
        again,
        mv: { by: me, from: { pos: game.pl[me].pos, path: game.pl[me].path }, to: { pos: me_.pos, path: me_.path } },
      };
      await lifeUpdate(game, offer || again ? patch : pass(patch));
    }
  },
};
