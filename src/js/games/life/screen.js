/* The Game of Life: the screen and its buttons */
G.life = {
  title: 'The Game of Life',
  holdTurn: g => lifeHold(g),
  busy: g => {
    const A = LIFE_ANIM[g.id];
    return (A && !A.done) || performance.now() < LIFE_BUSY;
  },
  blurb: 'Spin the wheel through college, careers, family, and retirement.',
  modal() {
    return `<h2>New Game of Life</h2><p class="sub">Spin and drive through life. Pick college or a career, collect Pay Days, get married, fill your car with kids, buy a house and gather Life tiles. Red spaces are stops. Most money at retirement wins. You go first.</p>${startRow('life')}`;
  },
  async start() {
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
        turn: me,
        phase: 'play',
        offer: null,
        spin: null,
        spinId: 0,
        msg: '',
      }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => {
    const pl = g.pl[me],
      o = other(me),
      lm = g.lastBy && g.lastBy[o];
    if (g.status === 'active' && g.turn === me && lm) return lm.length > 46 ? lm.slice(0, 45) + '…' : lm;
    return pl.career ? `${pl.career[0]} · ${lifeMoney(pl.cash)}` : 'Choosing a path';
  },
  view(g) {
    const hold = lifeHold(g);
    if (hold) lifeHoldPoll(g.id);
    const act = g.status === 'active',
      can = act && g.turn === me && !hold,
      pl = g.pl[me],
      opp = other(me),
      ov = g.pl[opp],
      canSpin = can && pl.path && !g.offer,
      C = lifeCamOf(g);
    const world = `<div class="lpw">${P.map(p => `<div class="lpcar ${p}" id="lpcar-${p}">${lifeCarSvg(p, g.pl[p], lifeLook(g, p))}</div>`).join('')}</div>`;
    const lm = g.lastBy && g.lastBy[opp];
    const ls = lifeShort(lm),
      pill = !act
        ? ''
        : can
          ? pl.path && !g.offer
            ? lm && !(g.msg || '').startsWith(nameOf(me))
              ? esc(nameOf(opp) + ': ' + (ls.length > 26 ? ls.slice(0, 25) + '…' : ls))
              : g.again
                ? 'Spin again'
                : 'Your turn: spin'
            : g.offer
              ? lifeOfferPill(g.offer)
              : 'Choose your road'
          : `${nm(opp)}’s turn`;
    const top = `<div class="lptop">${lifePlate(g, me, 'You')}${lifePlate(g, opp, nm(opp))}</div>`;
    const solo = can && ov.retired && pl.path;
    const wheel = `<button class="lpwheel${canSpin ? '' : ' idle'}" ${canSpin ? 'data-act="life-spin" aria-label="Spin"' : 'disabled aria-label="Spinner"'}>${lifeWheel(canSpin, ui.g.wAng)}</button>`;
    const bot = !act
      ? `<div class="lpdk fin"><button class="gp-btn" data-act="life-score">See the score</button><button class="gp-x${EndMoments[g.id] === 2 ? '' : ' lgwait'}" data-act="life-again">Play again</button></div>`
      : `<div class="lpdk">${wheel}${canSpin && !pl.retired ? `<button class="lpshopb" data-act="life-shop" aria-label="Buy stock or insurance"><i>🛍️</i><b>Shop</b></button>` : ''}${solo ? `<button class="gp-btn ghost lpauto${ui.g.lpAuto ? ' on' : ''}" data-act="life-auto">${ui.g.lpAuto ? 'Stop' : 'Auto'}</button>` : ''}</div>`;
    let sheet = '';
    const okey = g.offer
        ? g.offer.k + (g.offer.o || []).map(x => (Array.isArray(x) ? x[0] : x)).join() + (g.offer.job || '')
        : can && !pl.path
          ? 'road'
          : '',
      flip = okey && ui.g.lpFlip !== okey;
    const money = (lab, v, cls) =>
      `<span class="lpval ${cls || ''}"><small>${lab}</small><em>${lifeMoney(v)}</em></span>`;
    const firstLook = can && !pl.path && !g['look_' + me] && !ui.g.lpGarageDone;
    if (act && (ui.g.lpGarage || firstLook)) {
      const L = ui.g.lpDraft || (ui.g.lpDraft = !g['look_' + me] && lifeSaved() ? { ...lifeSaved() } : lifeLook(g, me));
      const prev = { ...pl, married: 1, kids: 2 };
      const taken = lifeLook(g, opp).car;
      if (L.car === taken) L.car = LIFE_VANS.map(x => x[1]).find(c => c !== taken);
      const sw = (k, list) =>
        `<div class="lpsw" style="--n:${list.length}" role="radiogroup">${list
          .map(([n, c]) => {
            const tk = k === 'car' && c === taken;
            return `<button class="${L[k] === c ? 'on' : ''}${tk ? ' taken' : ''}" style="--c:${c}" ${tk ? `disabled aria-label="${n}, ${nm(opp)}’s van"` : `data-act="life-look" data-k="${k}" data-c="${c}" aria-label="${n}"`} role="radio" aria-checked="${L[k] === c}">${tk ? ini(opp) : ''}</button>`;
          })
          .join('')}</div>`;
      sheet = `<div class="gp-sheet lpsheet lpgar${innerHeight < 640 ? ' tight' : ''}"><h3>Your van</h3><div class="lpgprev" id="lp-gprev">${lifeCarSvg(me, prev, L)}</div><p class="lpgl">Van</p>${sw('car', LIFE_VANS)}<p class="lpgl">You</p>${sw('me', LIFE_PEGS)}<p class="lpgl">Your spouse</p>${sw('sp', LIFE_PEGS)}<button class="btn" data-act="life-look-done">${firstLook ? 'Let’s go' : 'Done'}</button></div>`;
    } else if (!act && ui.g.lpScore)
      sheet = `<div class="gp-sheet lpsheet"><h3>${g.winner === 'tie' ? 'It’s a tie!' : g.winner === me ? 'You won!' : nm(g.winner) + ' won!'}</h3>${lifeBreak(g)}<div class="row"><button class="btn" data-act="life-again">Play again</button><button class="btn ghost" data-act="life-score-x">See the board</button></div><button class="lpclr" data-act="archive" data-id="${g.id}">Clear from list</button></div>`;
    else if (can && !pl.path)
      sheet = `<div class="gp-sheet lpsheet"><h3>Choose your road</h3>${lifeRecap(g)}<div class="lpkards2">${lifeCard('college', 0, '🎓', 'College', `<span class="lpln">Bigger salaries after you graduate</span>${money('Loan', 100, 'neg')}`, flip, 'life-path', 'college')}${lifeCard('job', 1, '💼', 'Career', `<span class="lpln">Start working and earning now</span>${money('Loan', 0)}`, flip, 'life-path', 'career')}</div></div>`;
    else if (can && g.offer) sheet = lifeOfferSheet(g, flip);
    else if (canSpin && ui.g.lpShop) sheet = lifeShopSheet(g);
    if (ui.g.lpTiles && !(can && g.offer) && !(act && (ui.g.lpGarage || firstLook)))
      sheet = lifeTilesSheet(g, ui.g.lpTiles);
    if (okey) ui.g.lpFlip = okey;
    const cap = !act
      ? `<div class="gp-msg ${g.winner === me ? 'win' : g.winner === 'tie' ? '' : 'lose'}">${g.winner === me ? 'You won!' : g.winner === 'tie' ? 'It’s a tie!' : String(nm(g.winner)) + ' won!'}</div>`
      : '';
    return `${head('The Game of Life')}<div class="gp gp-life">${top}<div class="gp-mid">${world}${act ? `<div class="lp-pill${can ? ' go' : ''}" id="lp-pill">${pill}</div>` : ''}${cap}</div>${bot}<button class="gp-c l${C.map ? ' on' : ''}" data-act="life-map" aria-label="Whole board">${GP_MAP}</button><button class="gp-c r" data-act="life-help" aria-label="How to play">?</button></div>${sheet}`;
  },
  after(g) {
    const sc = document.querySelector('#view .gp-life');
    if (!sc) return;
    lgFitTitle();
    lgPillSwap();
    attempt(() => {
      const C0 = lifeCamOf(g);
      if (document.querySelector('#view .lpsheet:not(.hold)') || C0.sh) {
        C0.sh = !!document.querySelector('#view .lpsheet:not(.hold)');
        requestAnimationFrame(() => lifeApply(C0));
      }
    });
    {
      const fk = document.querySelector('#view .lpkard.flip');
      if (fk && ui.g.lgDeal !== ui.g.lpFlip) {
        ui.g.lgDeal = ui.g.lpFlip;
        setTimeout(() => lgFx('deal'), 120);
      }
    }
    {
      const pl = document.getElementById('lp-pill');
      if (pl && pl.textContent !== ui.g.lpPillTxt) {
        ui.g.lpPillTxt = pl.textContent;
        lifePillFade();
      }
    }
    const hh = gpFit(sc);
    sc.classList.toggle('tight', hh < 560);
    const C = lifeCamOf(g);
    {
      const w = sc.querySelector('.lpw');
      if (w && !w.querySelector('.lpworld')) {
        if (!window.lifeNode) {
          if (!LIFE_STATIC) LIFE_STATIC = lifeBuildBoard();
          const d = document.createElement('div');
          d.innerHTML = `<svg class="lpworld" viewBox="0 0 ${LIFE_W} ${LIFE_H}" width="${LIFE_W}" height="${LIFE_H}" aria-hidden="true">${LIFE_STATIC}</svg>`;
          window.lifeNode = d.firstElementChild;
        }
        w.insertBefore(window.lifeNode, w.firstChild);
      }
    }
    /* swipe across the spinner to spin it too */
    {
      const wb = sc.querySelector('.lpwheel:not(.idle)');
      if (wb) {
        let s0 = null;
        wb.addEventListener('pointerdown', e => {
          s0 = [e.clientX, e.clientY];
        });
        wb.addEventListener('pointerup', e => {
          if (!s0) return;
          const d = Math.hypot(e.clientX - s0[0], e.clientY - s0[1]);
          s0 = null;
          if (d > 14) {
            const g2 = cur();
            if (g2) G.life.act('life-spin', { dataset: {} }, g2);
          }
        });
        wb.addEventListener('pointercancel', () => {
          s0 = null;
        });
      }
    }
    const id = g.id || 'x',
      key = g.spinId || 0;
    const wh = document.getElementById('lp-wh');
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
      spin: g.spin,
      p1: { pos: g.pl.p1.pos, path: g.pl.p1.path },
      p2: { pos: g.pl.p2.pos, path: g.pl.p2.path },
    };
    if (!seen && g.mv && g.mv.by !== me && g.turn === me && g.mv.to.pos != null)
      seen = { key: key - 1, [g.mv.by]: g.mv.from, [me]: snap[me] };
    let mover = null;
    if (seen && key > seen.key) {
      P.forEach(p => {
        const a = seen[p],
          b = snap[p];
        if (!mover && a && (a.pos !== b.pos || a.path !== b.path) && b.pos != null && !(a.pos != null && b.pos < a.pos))
          mover = { p, a, b };
      });
    }
    const A = LIFE_ANIM[id];
    if (mover && !(A && A.key === key)) {
      LIFE_ANIM[id] = {
        key,
        t0: performance.now(),
        mover,
        a0: ui.g.wAng || 0,
        a1: Math.ceil((ui.g.wAng || 0) / 360) * 360 + 1440 - ((g.spin || 1) - 1) * 36,
        done: false,
      };
    }
    LIFE_SEEN[id] = snap;
    Saved.set('gn-lp-seen-' + id, JSON.stringify(snap));
    const B = LIFE_ANIM[id];
    if (B && B.key === key && !B.done) {
      const sh = document.querySelector('#view .lpsheet');
      if (sh) sh.classList.add('hold');
      lifeRun(g, B, C);
    } else {
      if (wh) wh.style.transform = `rotate(${(ui.g.wAng || 0).toFixed(1)}deg)`;
      lifePlaceCars(g);
      const f = lifeFocus(g);
      if (!C.init) {
        C.init = 1;
        lifeSnap(C, f[0], f[1]);
      } else lifeTarget(C, f[0], f[1]);
    }
    if (g.status === 'done') {
      const cap = sc.querySelector('.gp-msg.win,.gp-msg.lose,.gp-msg:not(.sub)');
      if (EndMoments[id] === 2) {
        if (cap) cap.classList.add('show');
      } else if (!EndMoments[id]) {
        EndMoments[id] = 1;
        const busy = () => {
          const A2 = LIFE_ANIM[id];
          return (
            (A2 && !A2.done) ||
            performance.now() < LIFE_BUSY ||
            (!!document.querySelector('#view .lpev:not(.out)') && (go.w = (go.w || 0) + 1) < 40)
          );
        };
        const go = () => {
          const g2 = cur();
          if (!g2 || g2.id !== id) return;
          if (busy()) return setTimeout(go, 150);
          if (!EndMoments['c' + id]) {
            EndMoments['c' + id] = 1;
            return lgCount(
              P.map(q => [q, g2.pl[q].cash, lifeNet(g2.pl[q])]),
              go,
            );
          }
          if (
            P.some(q => {
              const e = document.querySelector('#view .gp-life .lpp.' + q + ' em');
              return e && e.textContent !== lifeMoney(lifeNet(g2.pl[q]));
            }) &&
            (go.f = (go.f || 0) + 1) < 40
          ) {
            if (go.f === 6) {
              const rd = q => {
                const e = document.querySelector('#view .gp-life .lpp.' + q + ' em'),
                  t = e ? e.textContent : '0',
                  n = parseInt(t.replace(/[^0-9]/g, ''), 10) / 1000 || 0;
                return /−/.test(t) ? -n : n;
              };
              return lgCount(
                P.map(q => [q, rd(q), lifeNet(g2.pl[q])]),
                go,
              );
            }
            return setTimeout(go, 100);
          }
          EndMoments[id] = 2;
          setTimeout(
            () => document.querySelectorAll('#view .gp-life .lgwait').forEach(e => e.classList.remove('lgwait')),
            1400,
          );
          EndMoments['t' + id] = window.lifeLastMoment = performance.now();
          document.querySelectorAll('#view .lpev').forEach(e => {
            e.classList.add('out');
            setTimeout(() => e.remove(), 260);
          });
          const c = document.querySelector('#view .gp-life .gp-msg');
          if (c) c.classList.add('show');
          const w = g2.winner === me;
          if (practice || g2.winner === 'tie') {
            lgFx(w ? 'win' : g2.winner === 'tie' ? 'tie' : 'lose');
            lgBuzz(w ? [20, 40, 60] : 30);
          }
          setTimeout(() => {
            const g3 = cur();
            if (g3 && g3.id === id) CH.resultMoment(g3);
            setTimeout(() => {
              if (w && !document.querySelector('.chres')) throwConfetti(120);
            }, 650);
          }, 1500);
          if (g2.winner !== 'tie')
            P.forEach(q => {
              const cf = CH.get(q),
                m = g2.winner === q ? 'cheer' : 'pout';
              setTimeout(
                () => lgReact(q, m, CH.mini(q, m === 'cheer' ? cf.win || 'cheer' : cf.lose || 'pout'), 2400),
                350,
              );
            });
        };
        setTimeout(go, 1000);
      }
    }
    if (g.status === 'done' && !LIFE_SCORED[id]) {
      LIFE_SCORED[id] = 1;
      const wait = B && !B.done ? LIFE_SPIN_MS + 7600 : 3200;
      const _sc = () => {
        const c = cur();
        if (!c || c.id !== g.id || ui.g.lpScore) return;
        const t = EndMoments['t' + id];
        if (
          EndMoments[id] === 1 ||
          (t && performance.now() - t < 3000) ||
          document.querySelector('body>.chres:not(.out)')
        )
          return setTimeout(_sc, 250);
        ui.g.lpScore = true;
        render();
      };
      setTimeout(_sc, wait);
    }
    if (ui.g.lpAuto) {
      const pl0 = g.pl[me];
      if (g.status !== 'active' || g.turn !== me || g.offer || !pl0.path || pl0.retired || !g.pl[other(me)].retired) {
        if (g.offer || g.status !== 'active' || pl0.retired) ui.g.lpAuto = false;
      } else {
        const wait = B && !B.done ? LIFE_SPIN_MS + 5000 : 900,
          sid = key;
        clearTimeout(ui.g.lpAutoT);
        ui.g.lpAutoT = setTimeout(() => {
          const g2 = cur();
          if (!ui.g.lpAuto || !g2 || g2.id !== g.id || (g2.spinId || 0) !== sid) return;
          G.life.act('life-spin', { dataset: {} }, g2);
        }, wait);
      }
    }
    if (g.status === 'active' && g.turn === me && g.pl[me].path && !g.offer && !ui.g.lpHinted && gpOnce('gn-lp-hint')) {
      ui.g.lpHinted = 1;
      const pl = document.getElementById('lp-pill');
      if (pl) {
        pl.textContent = 'Tap or swipe the spinner';
        lifePillFade();
      }
    }
  },
  async act(a, t, g) {
    if (a === 'life-start' || a === 'life-again') return this.start();
    if (a === 'life-help') {
      openModal('rules-life');
      return;
    }
    if (a === 'life-score') {
      ui.g.lpScore = true;
      render();
      return;
    }
    if (a === 'life-score-x') {
      ui.g.lpScore = false;
      render();
      return;
    }
    if (a === 'life-garage') {
      ui.g.lpGarage = true;
      ui.g.lpDraft = lifeLook(g, me);
      render();
      return;
    }
    if (a === 'life-look') {
      if (t.dataset.k === 'car' && t.dataset.c === lifeLook(g, other(me)).car) return;
      const L = ui.g.lpDraft || (ui.g.lpDraft = lifeLook(g, me));
      L[t.dataset.k] = t.dataset.c;
      document.querySelectorAll(`.lpgar [data-k="${t.dataset.k}"]`).forEach(b => {
        const on = b.dataset.c === t.dataset.c;
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', on);
      });
      const pv = document.getElementById('lp-gprev');
      if (pv) pv.innerHTML = lifeCarSvg(me, { ...g.pl[me], married: 1, kids: 2 }, L);
      return;
    }
    if (a === 'life-look-done') {
      const L = { ...(ui.g.lpDraft || lifeLook(g, me)) },
        tk = lifeLook(g, other(me)).car;
      if (L.car === tk) L.car = LIFE_VANS.map(x => x[1]).find(c => c !== tk);
      ui.g.lpGarage = false;
      ui.g.lpGarageDone = true;
      ui.g.lpDraft = null;
      Saved.set('gn-lp-look', JSON.stringify(L));
      await upd(g, { ['look_' + me]: L });
      return;
    }
    if (a === 'life-tiles') {
      ui.g.lpTiles = t.dataset.p;
      render();
      return;
    }
    if (a === 'life-tiles-x') {
      ui.g.lpTiles = null;
      render();
      return;
    }
    if (a === 'life-auto') {
      ui.g.lpAuto = !ui.g.lpAuto;
      render();
      if (ui.g.lpAuto && g && g.turn === me && !g.offer) return this.act('life-spin', { dataset: {} }, g);
      return;
    }
    if (a === 'life-map') {
      const C = lifeCamOf(g);
      C.map = !C.map;
      const b = document.querySelector('.gp-life .gp-c.l');
      if (b) b.classList.toggle('on', C.map);
      const f = lifeFocus(g);
      lifeTarget(C, f[0], f[1]);
      return;
    }
    if (!g || g.turn !== me || g.status !== 'active' || lifeHold(g)) return;
    const pl = clone(g.pl),
      me_ = pl[me],
      opp = other(me);
    const upd0 = upd,
      upd2 = (gg, patch) => {
        if (patch && patch.msg) patch.lastBy = { [me]: patch.msg };
        return upd0(gg, rplc(gg, patch, ['offer', 'ev', 'wg', 'mv', 'fin']));
      };
    let lifeFin = null;
    const pass = patch => {
      patch.again = 0;
      if (!pl[opp].retired) patch.turn = opp;
      if (pl.p1.retired && pl.p2.retired && !(patch.offer && patch.offer.k === 'retire')) {
        lifeFin = lifeFinish(pl);
        patch.fin = lifeFin;
        const a1 = lifeNet(pl.p1),
          b1 = lifeNet(pl.p2);
        patch.status = 'done';
        patch.winner = a1 === b1 ? 'tie' : a1 > b1 ? 'p1' : 'p2';
      }
      return patch;
    };
    if (a === 'life-path') {
      me_.path = t.dataset.v;
      let sv = !g['look_' + me] && lifeSaved();
      if (sv && sv.car === lifeLook(g, opp).car)
        sv = { ...sv, car: LIFE_VANS.map(x => x[1]).find(c => c !== lifeLook(g, opp).car) };
      const lk = sv ? { ['look_' + me]: sv } : {};
      if (me_.path === 'college') {
        me_.loans += 100;
        me_.pos = -1;
        await upd2(g, { pl, ...lk, msg: `${nameOf(me)} heads to college` });
      } else {
        me_.pos = 9;
        await upd2(g, {
          pl,
          ...lk,
          offer: { k: 'career', o: lifeDealJobs(me_, pl[opp]), why: 'start' },
          msg: `${nameOf(me)} starts a career`,
        });
      }
      return;
    }
    if (a === 'life-shop') {
      ui.g.lpShop = true;
      ui.g.lpStockPick = null;
      render();
      return;
    }
    if (a === 'life-shop-x') {
      ui.g.lpShop = false;
      render();
      return;
    }
    if (a === 'life-stockpick') {
      ui.g.lpStockPick = +t.dataset.n;
      render();
      return;
    }
    if (a === 'life-stock') {
      const n = ui.g.lpStockPick;
      if (!n || me_.stock || pl[opp].stock === n || g.offer) return;
      me_.stock = n;
      me_.cash -= 50;
      lifeFix(me_);
      ui.g.lpStockPick = null;
      await upd2(g, { pl, msg: `${nameOf(me)} bought stock: lucky number ${n}` });
      return;
    }
    if (a === 'life-ins') {
      const k = t.dataset.k;
      if (g.offer) return;
      if (k === 'car' && !me_.carIns) {
        me_.carIns = 1;
        me_.cash -= 10;
      } else if (k === 'home' && me_.house && !me_.homeIns) {
        me_.homeIns = 1;
        me_.cash -= lifeHomeIns(me_.house);
      } else return;
      lifeFix(me_);
      await upd2(g, { pl, msg: `${nameOf(me)} bought ${k} insurance` });
      return;
    }
    if (a === 'life-pick' && g.offer) {
      lgFx('choose');
      const i = +t.dataset.i,
        o = g.offer;
      let msg;
      if (o.k === 'career') {
        if (Array.isArray(o.o[0])) {
          me_.career = o.o[i];
          msg = `${nameOf(me)} became a ${o.o[i][0]}`;
          if (me_.pos === 9 && me_.path === 'career') {
            await upd2(g, { pl, offer: null, msg });
          } else await upd2(g, pass({ pl, offer: null, msg }));
          return;
        }
        const job = o.o[i];
        if (pl[opp].career && pl[opp].career[0] === job) {
          toast(`${nameOf(opp)} already has that career`);
          await upd2(g, { pl, offer: { ...o, o: lifeDealJobs(me_, pl[opp]) } });
          return;
        }
        await upd2(g, { pl, offer: { k: 'salary', o: lifeDealSal(me_, pl[opp], job), job, why: o.why } });
        return;
      }
      if (o.k === 'salary') {
        if (pl[opp].career && (pl[opp].career[1] === o.o[i] || pl[opp].career[0] === o.job)) {
          toast('Taken. Here are new cards');
          await upd2(g, { pl, offer: { ...o, o: lifeDealSal(me_, pl[opp], o.job) } });
          return;
        }
        me_.career = [o.job, o.o[i]];
        msg = `${nameOf(me)} became a ${o.job} (${lifeMoney(o.o[i])} salary)`;
        if (o.why === 'start' || o.why === 'grad')
          await upd2(g, { pl, offer: null, again: o.why === 'grad' ? 1 : 0, msg });
        else await upd2(g, pass({ pl, offer: null, again: 0, msg }));
        return;
      }
      if (o.k === 'house') {
        if (i >= 0 && pl[opp].house && pl[opp].house.n === o.o[i][0]) {
          toast(`${nameOf(opp)} already owns that house`);
          await upd2(g, { pl, offer: { k: 'house', o: lifeDealHouses(me_, pl[opp]) } });
          return;
        }
        if (i >= 0) {
          const h = o.o[i];
          me_.cash -= h[1];
          me_.house = { n: h[0], buy: h[1], sale: Math.round(h[1] * (1.15 + Math.random() * 0.4)) };
          lifeFix(me_);
          msg = `${nameOf(me)} bought a ${h[0]}`;
        } else msg = `${nameOf(me)} keeps renting`;
        await upd2(g, { pl, offer: null, again: 1, msg });
        return;
      }
      if (o.k === 'night') {
        if (i === 0) {
          const col = me_.path === 'college';
          me_.cash -= 20;
          lifeFix(me_);
          await upd2(g, {
            pl,
            offer: {
              k: 'career',
              o: col ? lifeDealDegJobs(me_, pl[opp]) : lifeDealJobs(me_, pl[opp]),
              why: col ? 'night' : 'trade',
            },
            msg: `${nameOf(me)} ${col ? 'goes to night school' : 'goes to trade school'}`,
          });
        } else
          await upd2(
            g,
            pass({ pl, offer: null, msg: `${nameOf(me)} skips ${me_.path === 'college' ? 'night' : 'trade'} school` }),
          );
        return;
      }
      if (o.k === 'retire') {
        me_.home2 = i === 0 ? 'estates' : 'acres';
        if (i === 1) me_.tiles = [...(me_.tiles || []), LIFE_TILES[rnd(LIFE_TILES.length)]];
        msg = `${nameOf(me)} retires to ${i === 0 ? 'Millionaire Estates' : 'Countryside Acres'}`;
        const patch = pass({ pl, offer: null, again: 0, msg });
        if (patch.status === 'done') patch.fin = lifeFin;
        await upd2(g, patch);
        return;
      }
      return;
    }
    if (a === 'life-spin' && me_.path && !g.offer) {
      window.LifeMover = { p: me, u: performance.now() + 1500 };
      hitFeel('light');
      const A = LIFE_ANIM[g.id];
      if (A && !A.done) return;
      if (ui.g.lpLock === (g.spinId || 0)) return;
      ui.g.lpLock = g.spinId || 0;
      ui.g.lpShop = false;
      const n = 1 + rnd(10);
      let pos = me_.pos == null ? -1 : me_.pos,
        msgs = [];
      const sx = [];
      /* lucky numbers pay on every spin; a 10 is speeding, paid to the Police Officer */
      P.forEach(q => {
        if (pl[q].stock === n) {
          pl[q].cash += 10;
          sx.push({ c: 'pay', t: `Lucky ${n}! ${q === me ? 'You get' : nameOf(q) + ' gets'} $10,000` });
        }
      });
      const isJob = (v, j) => v.career && v.career[0] === j;
      if (n === 10 && isJob(pl[opp], 'Police Officer') && !isJob(me_, 'Police Officer')) {
        me_.cash -= 5;
        pl[opp].cash += 5;
        sx.push({ c: 'stop', t: `Speeding! Pay ${nameOf(opp)} $5,000` });
      }
      for (let k = 0; k < n; k++) {
        pos++;
        const s = LIFE_SP[pos];
        if (s.t === 'P' && me_.career) {
          me_.cash += me_.career[1];
          const r = lifeRepay(me_);
          if (k < n - 1) msgs.push(`Pay Day +${lifeMoney(me_.career[1])}${r ? `, repaid ${lifeMoney(r)} loan` : ''}`);
          else if (r) msgs.push(`repaid ${lifeMoney(r)} loan`);
        }
        if ('GMHR'.includes(s.t) && !(s.t === 'G' && me_.path !== 'college')) break;
        if (pos >= 79) break;
      }
      me_.pos = pos;
      const s = LIFE_SP[pos];
      let offer = null,
        wg = null,
        again = 0,
        ev = null,
        msg = `${nameOf(me)} spun ${n}. `;
      const tile = () => {
        me_.tiles = [...(me_.tiles || []), LIFE_TILES[rnd(LIFE_TILES.length)]];
      };
      const payTo = (amt, job) => {
        if (isJob(me_, job)) return { big: 'Free', note: `You’re the ${job}` };
        me_.cash -= amt;
        if (isJob(pl[opp], job)) {
          pl[opp].cash += amt;
          return { big: '−' + lifeMoney(amt), note: `Paid to ${nameOf(opp)}, the ${job}` };
        }
        return { big: '−' + lifeMoney(amt), note: 'Paid to the bank' };
      };
      if (s.t === '$') {
        me_.cash += s.amt;
        msg += `${s.txt}: ${s.amt > 0 ? '+' : '-'}${lifeMoney(Math.abs(s.amt))}`;
      } else if (s.t === 'P') {
        msg += me_.career ? `Pay Day! +${lifeMoney(me_.career[1])}` : 'Pay Day, but no job yet';
      } else if (s.t === 'L') {
        tile();
        msg += `${s.txt}. Collect a Life tile`;
      } else if (s.t === 'B') {
        me_.kids++;
        tile();
        msg += `${s.txt} +1 Life tile`;
      } else if (s.t === 'T') {
        me_.kids += 2;
        tile();
        msg += `${s.txt} +1 Life tile`;
      } else if (s.t === 'G') {
        offer = { k: 'career', o: lifeDealJobs(me_, pl[opp]), why: 'grad' };
        msg += 'Graduation! Job search';
      } else if (s.t === 'M') {
        me_.married = 1;
        const gift = Math.min(10, Math.max(0, pl[opp].cash));
        pl[opp].cash -= gift;
        me_.cash += gift + 10;
        tile();
        again = 1;
        msg += `Got married! Wedding gifts +${lifeMoney(gift + 10)}`;
        wg = { by: opp, amt: gift };
      } else if (s.t === 'H') {
        offer = { k: 'house', o: lifeDealHouses(me_, pl[opp]) };
        msg += 'Time to buy a house';
      } else if (s.t === 'R') {
        me_.retired = 1;
        offer = { k: 'retire' };
        msg += `Retired with ${lifeK(me_.cash)} cash`;
      } else if (s.t === 'J') {
        ev = payTo(s.amt, s.job);
        msg += `${s.txt}: ${ev.big === 'Free' ? 'free' : '-' + lifeMoney(s.amt)}`;
      } else if (s.t === 'D') {
        const tx = lifeTax(me_);
        if (!tx) ev = { big: '$0', note: 'No salary, no taxes' };
        else ev = payTo(tx, 'Accountant');
        msg += `Taxes due: ${ev.big}`;
      } else if (s.t === 'A') {
        const has = s.ins === 'car' ? me_.carIns : me_.homeIns;
        if (s.ins === 'home' && !me_.house) {
          ev = { big: '$0', note: 'No house, no damage' };
        } else if (has) {
          ev = { big: 'Covered', note: `Your ${s.ins} insurance paid` };
        } else {
          me_.cash -= s.amt;
          ev = { big: '−' + lifeMoney(s.amt), note: `No ${s.ins} insurance` };
        }
        msg += `${s.txt}: ${ev.big}`;
      } else if (s.t === 'F' || s.t === 'K') {
        offer = { k: 'career', o: lifeDealJobs(me_, pl[opp]), why: s.t === 'F' ? 'fired' : 'crisis' };
        msg += s.t === 'F' ? 'You’re fired!' : 'Mid-life crisis!';
      } else if (s.t === 'N') {
        offer = { k: 'night' };
        msg += me_.path === 'college' ? 'Night school?' : 'Trade school?';
      }
      if (ev) ev.i = pos;
      if (msgs.length) msg += ` (${msgs.join(', ')})`;
      lifeFix(me_);
      const patch = {
        pl,
        spin: n,
        spinId: (g.spinId || 0) + 1,
        msg,
        offer,
        wg,
        ev,
        sx,
        again,
        mv: { by: me, from: { pos: g.pl[me].pos, path: g.pl[me].path }, to: { pos: me_.pos, path: me_.path } },
      };
      await upd2(g, offer || again ? patch : pass(patch));
    }
  },
};
