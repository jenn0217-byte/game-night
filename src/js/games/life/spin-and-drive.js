/* spin (1.9s, decelerating, the flapper ticks over each post), then the car drives space by space with the camera following;
   pay days passed show a small green slip, the space it lands on deals one event card, then any choice sheet slides up */
function lifeRun(game, run, lifeCam) {
  const { p: mover, a: fromPlace, b: toPlace } = run.mover,
    element = document.querySelector('.gp-life'),
    box = document.getElementById('lp-wh'),
    ptr = document.getElementById('lp-ptr'),
    pill = document.getElementById('lp-pill');
  const xsNow = [lifeCarPosition(fromPlace)],
    xsI = [null];
  const s0 = fromPlace.pos == null ? (toPlace.path === 'career' ? 10 : 0) : fromPlace.pos + 1;
  for (let i = s0; i <= toPlace.pos; i++) {
    xsNow.push(lifePosition(i));
    xsI.push(i);
  }
  if (fromPlace.pos == null && toPlace.path === 'career' && toPlace.pos === 9) {
    xsNow.length = 0;
    xsNow.push(LIFE_START, LIFE_OFFICE);
    xsI.length = 0;
    xsI.push(null, null);
  }
  const spaces = xsI.filter(i => i != null),
    route = spaces.length ? lifeRoute(fromPlace, spaces) : null;
  const n = xsNow.length - 1,
    spin = game.spin && fromPlace.pos != null,
    T0 = run.t0 + (spin ? LIFE_SPIN_MS + 400 : 150),
    T1 = T0 + n * LIFE_TILE_MS,
    END = T1 + 220,
    fired = {},
    player = game.pl[mover];
  window.LifeMover = { p: mover, u: END + LIFE_CARD_MS + 900 };
  document
    .querySelectorAll('#view .gp-life .lpp')
    .forEach(element => element.classList.toggle('on', element.classList.contains(mover)));
  const opponent = other(mover);
  {
    const [ox, oy, oa] = lifeCarPosition(game.pl[opponent]);
    lifeSetCar(opponent, ox, oy, oa);
  }
  if (pill && spin) {
    pill.classList.remove('go');
    pill.textContent = mover === me ? 'You are spinning…' : nameOf(mover) + ' is spinning…';
    lifePillFade();
  }
  const [x0, y0, r0] = xsNow[0];
  lifePillFade();
  {
    /* a car that stood beside the other one first rolls to the middle of the road */
    const car = document.getElementById('lpcar-' + mover),
      stood = LIFE_STOOD[mover];
    if (car && spin && stood && Math.hypot(stood[0] - x0, stood[1] - y0) < 60) {
      lifeSetCar(mover, ...stood);
      void car.getBoundingClientRect();
      car.style.transition = 'transform .4s ease-in-out';
      setTimeout(() => (car.style.transition = ''), 450);
    }
  }
  lifeSetCar(mover, x0, y0, r0);
  if (!lifeCam.init) {
    lifeCam.init = 1;
    lifeSnap(lifeCam, x0, y0 + 18);
  } else lifeTarget(lifeCam, x0, y0 + 18);
  const ev = toPlace.pos != null && LIFE_ON_ROAD[toPlace.pos] ? lifeSpace(game, toPlace.pos).t : '',
    nNew = lifeIsWizard() ? 0 : ev === 'T' ? 2 : ev === 'B' || ev === 'M' ? 1 : 0,
    nAll = Math.min(6, 1 + player.married + player.kids);
  const newPegs = () =>
    [...document.querySelectorAll(`#lpcar-${mover} .lppeg, .lpp.${mover} .lppeg`)].filter(
      element => +element.dataset.k >= nAll - nNew,
    );
  if (nNew) newPegs().forEach(newPeg => newPeg.classList.add('wait'));
  const ease = u => 1 - Math.pow(1 - u, 3.4);
  const tick = now => {
    const el = document.getElementById('lpcar-' + mover);
    if (!el || !el.isConnected || !element.isConnected) {
      run.done = true;
      return;
    }
    if (spin && box) {
      const progress = Math.max(0, Math.min(1, (now - run.t0) / LIFE_SPIN_MS));
      const ang = run.a0 + (run.a1 - run.a0) * ease(progress);
      box.style.transform = `rotate(${ang.toFixed(1)}deg)`;
      ui.g.wAng = ang;
      {
        const slot = Math.floor(ang / 36);
        if (run.rk != null && slot !== run.rk) {
          playEffect('ratchet');
        }
        run.rk = slot;
      }
      if (ptr) {
        const ph = ((ang % 36) + 36) % 36;
        ptr.style.transform = progress < 1 && ph < 9 ? `rotate(${(-14 * (1 - ph / 9)).toFixed(1)}deg)` : '';
      }
      if (progress >= 1 && !run.hub) {
        run.hub = 1;
        lifeGolfSound('hub');
        if (pill) pill.textContent = (mover === me ? 'You spun ' : nameOf(mover) + ' spun ') + game.spin;
        lifePillFade();
        (game.sx || []).forEach((x, k) =>
          setTimeout(() => {
            if (element.isConnected) lifeCall(element, x.t, x.c + ' hi');
          }, k * 1300),
        );
        const box = document.getElementById('lp-hub'),
          hc = document.getElementById('lp-hubc');
        if (box && hc) {
          hc.setAttribute('fill', LIFE_WHEEL_COLORS[(game.spin || 1) - 1]);
          box.setAttribute('fill', '#fff');
          box.setAttribute('font-size', '14');
          box.setAttribute('y', '5');
          box.textContent = game.spin;
          hc.parentNode.classList.add('lphubpop');
        }
      }
    }
    if (now >= T0 && n > 0) {
      const progress = Math.max(0, Math.min(1, (now - T0) / (n * LIFE_TILE_MS))),
        s = progress * n,
        k = Math.min(n - 1, Math.floor(s)),
        u = s - k,
        P0 = xsNow[k],
        P1 = xsNow[k + 1];
      let da = P1[2] - P0[2];
      if (da > Math.PI) da -= 2 * Math.PI;
      if (da < -Math.PI) da += 2 * Math.PI;
      const e = k === n - 1 ? 1 - Math.pow(1 - u, 2) : u;
      const X = P0[0] + (P1[0] - P0[0]) * e,
        Y = P0[1] + (P1[1] - P0[1]) * e;
      let at = Math.round(s);
      if (route) {
        const gone = route.length * lifeDriveEase(progress),
          [x, y, turn] = route.place(gone),
          ahead = route.place(Math.min(route.length, gone + 16));
        lifeSetCar(mover, x, y, lifeTurnTo(xsNow[0][2], turn, gone / 16));
        lifeCam.tx = ahead[0];
        lifeCam.ty = ahead[1] + 18;
        at = 0;
        while (at < n && route.marks[at + 1] <= gone + 3) at++;
      } else {
        lifeSetCar(mover, X, Y, P0[2] + da * e);
        lifeCam.tx = X;
        lifeCam.ty = Y + 18;
      }
      if (!lifeCam.raf) lifeDrive(lifeCam);
      if (at > 0 && at < n && !fired[at]) {
        fired[at] = 1;
        lifeGolfSound('step', { pitch: 1 + Math.min(at, 10) * 0.025 });
        const sq = xsI[at];
        if (sq != null && LIFE_ON_ROAD[sq] && lifeSpace(game, sq).t === 'P' && player.career) {
          lifeGolfSound('pay');
          lifeCall(
            element,
            (mover === me ? 'You' : nameHtml(mover)) + ' · PAY DAY +' + lifeMoney(player.career[1]),
            'pay',
          );
        }
        const feast = (game.paid || []).find(x => x.i === sq);
        if (feast && feast.amt) {
          lifeGolfSound('pay');
          lifeCall(element, `${mover === me ? 'You' : nameOf(mover)} · FEAST +${feast.amt}`, 'pay');
        }
      }
    }
    if (now < END) requestAnimationFrame(tick);
    else {
      run.done = true;
      if (ptr) ptr.style.transform = '';
      lifePlatesCatchUp(cur() || game);
      lifePlaceCars(game, true);
      if (!run.ld) {
        run.ld = 1;
        lifeGolfSound('land');
      }
      const f = lifeFocus(game);
      let popped = false;
      const pop = () => {
        if (popped || !nNew) return;
        popped = true;
        newPegs().forEach((newPeg, k) => {
          newPeg.style.animationDelay = k * 450 + 'ms';
          newPeg.classList.remove('wait');
          newPeg.classList.add('pop');
        });
      };
      const finish = () => {
        window.LifeMover = { p: null, u: 0 };
        {
          const game = cur();
          if (game)
            document
              .querySelectorAll('#view .gp-life .lpp')
              .forEach(element =>
                element.classList.toggle('on', game.status === 'active' && element.classList.contains(game.turn)),
              );
        }
        pop();
        LIFE_BUSY = performance.now() + (nNew ? nNew * 450 + 500 : 300);
        if (element.isConnected) lifeTarget(lifeCam, f[0], f[1]);
        const box = document.querySelector('#view .lpsheet.hold');
        if (box) box.classList.remove('hold');
        const c = game.status === 'done' && element.querySelector('.gp-msg.win,.gp-msg.lose');
        if (c) c.classList.add('show');
      };
      const hold =
        toPlace.pos != null && LIFE_ON_ROAD[toPlace.pos] && !(fromPlace.pos == null && toPlace.path === 'career')
          ? lifeEvent(element, game, mover, toPlace.pos, finish)
          : 0;
      if (hold) {
        LIFE_BUSY = performance.now() + hold + 600;
        if (nNew) setTimeout(pop, 1100);
      } else {
        setTimeout(finish, 600);
      }
      if (pill && game.status === 'active') {
        const txt = nameOf(mover) + ': ' + lifeShort(game.msg);
        if (game.turn === me) {
          pill.classList.add('go');
          pill.textContent = !game.pl[me].path
            ? 'Choose your road'
            : mover === me
              ? game.offer
                ? lifeIsWizard()
                  ? lifeSchoolPill(game.offer)
                  : lifeOfferPill(game.offer)
                : game.again
                  ? 'Spin again'
                  : 'Your turn: spin'
              : txt.length > 34
                ? txt.slice(0, 33) + '…'
                : txt;
          lifePillFade();
        } else if (mover === me) {
          pill.textContent = nameOf(other(me)) + '’s turn';
          lifePillFade();
        }
      }
    }
  };
  lifePillFade();
  {
    const box = element.querySelector('.gp-msg.win,.gp-msg.lose');
    if (box) box.classList.remove('show');
  }
  requestAnimationFrame(tick);
}
/* what the other player just did (shown on choice sheets), and the final score explained */
function lifeRecap(game) {
  const opponent = other(me),
    lm = game.lastBy && game.lastBy[opponent],
    mine = game.msg && game.msg.startsWith(nameOf(me)) ? game.msg : '';
  return `<p class="lprecap">${lm ? `<span class="${opponent}">${esc(lm)}</span>` : ''}${mine && mine !== lm ? `<span class="${me}">${esc(mine)}</span>` : ''}</p>`;
}
function lifeBreak(game) {
  const row = (lab, f, cls = '') =>
    `<tr class="${cls}"><th>${lab}</th>${P.map(p => `<td class="${p}">${f(game.pl[p])}</td>`).join('')}</tr>`;
  const fn = game.fin
    ? P.filter(p => game.fin[p])
        .map(p => `<p class="lpfin ${p}">${p === me ? 'You' : nameHtml(p)}: ${esc(game.fin[p])}</p>`)
        .join('')
    : '';
  return (
    fn +
    `<table class="lpbreak"><thead><tr><th></th>${P.map(p => `<th class="${p}">${p === me ? 'You' : nameHtml(p)}</th>`).join('')}</tr></thead><tbody>
    ${row('Cash', v => lifeShortMoney(v.cash))}${row('House sold', v => (v.house ? '+' + lifeShortMoney(v.house.sale) : '—'))}${P.some(p => game.pl[p].vacation) ? row('Vacation home sold', v => (v.vacation ? '+' + lifeShortMoney(v.vacation.sale) : '—')) : ''}${row('Life tiles', v => `<span class="lptl">${(v.tiles || []).map(tile => `<i>${lifeMoney(tile)}</i>`).join('') || '—'}</span>`)}${row('', v => ((v.tiles || []).length ? '+' + lifeShortMoney((v.tiles || []).reduce((a, b) => a + b, 0)) : ''))}${row('Retired to', v => (v.home2 === 'estates' ? 'Estates' : v.home2 === 'acres' ? 'Acres' : '—'))}${row('Loans +25%', v => (v.loans ? '−' + lifeShortMoney(Math.round(v.loans * 1.25)) : '—'))}${row('Total', v => `<b>${lifeShortMoney(lifeNet(v))}</b>`, 'tot')}</tbody></table>`
  );
}

/* full-screen game layout: board fits, extras in a drawer */
const LAYOUT = {
  archery: { fit: '#cv-host' },
  cup: {},
  ws: { fit: '#ws-board' },
  clue: { fit: '.clueb', drawer: '.cardsp,.pad,.logp', label: 'Cards & notes', sheet: '.actp' },
  race: { sheet: '.actp' },
  life: { fit: '.lifeb', sheet: '.actp' },
  trail: { fit: '.trail' },
  slides: { fit: '.slides' },
  battle: { fit: '#sea-main' },
  who: { fit: '.who-grid', drawer: '.mycard', label: 'My person', sheet: '.actp' },
  tower: { fit: '.tower', scale: 1 },
  ice: { fit: '.icebox' },
  surgeon: { fit: '#cv-host', drawer: '.logp', label: 'Log' },
  fish: { drawer: '.booksp', label: 'Books' },
  pool: { fit: '#cv-host' },
  golf: { fit: '#cv-host', drawer: '.scard', label: 'Scorecard' },
  bowl: { fit: '#cv-host', drawer: '.scard', label: 'Scorecard' },
  hoops: { fit: '#cv-host' },
  wordle: { fit: '.wboard', scale: 1 },
  ttt: { fit: '.ttt' },
  dots: { fit: '.dots' },
  c4: { fit: '.c4' },
  hang: { fit: '.hangp', scale: 1 },
};
function layoutGame(...args) {
  return throughSteps(layoutGame, plainLayoutGame, args);
}
function plainLayoutGame(game, root) {
  const element = root || $('#view'),
    cfg = LAYOUT[game.type] || {};
  if (cfg.drawer) {
    const items = [...element.querySelectorAll(cfg.drawer)].filter(
      element => !(G[game.type].morph && element.closest('details.drawer')),
    );
    if (items.length) {
      const box = document.createElement('details');
      box.className = 'drawer';
      if (ui.drawerOpen) box.open = true;
      box.innerHTML = `<summary>${cfg.label || 'More'}</summary><div class="dbody"><div class="dgrab"></div></div>`;
      const body = box.querySelector('.dbody');
      items.forEach(el => body.appendChild(el));
      box.addEventListener('toggle', () => {
        ui.drawerOpen = box.open;
      });
      const bar = element.querySelector('.bar');
      if (bar) bar.insertBefore(box, bar.querySelector('.pill'));
      else element.appendChild(box);
    }
  }
  if (cfg.sheet) element.querySelectorAll(cfg.sheet).forEach(element => element.classList.add('sheetpanel'));
  const host = element.querySelector('#cv-host');
  if (host && G[game.type].cv) host.style.aspectRatio = `${G[game.type].cv.W} / ${G[game.type].cv.H}`;
  if (!root) fitBoard(cfg);
}
function fitBoard(cfg) {
  if (!cfg.fit) return;
  const element = $('#view').querySelector(cfg.fit);
  if (!element) return;
  element.style.maxWidth = '';
  element.style.transform = '';
  element.style.marginBottom = '';
  const over = document.documentElement.scrollHeight - window.innerHeight;
  if (over <= 1) return;
  const rect = element.getBoundingClientRect();
  if (rect.height < 40) return;
  const k = Math.max(140, rect.height - over - 2) / rect.height;
  if (cfg.scale) {
    element.style.transformOrigin = 'top center';
    element.style.transform = `scale(${k})`;
    element.style.marginBottom = `${-(rect.height * (1 - k))}px`;
  } else {
    element.style.width = '100%';
    element.style.maxWidth = Math.floor(rect.width * k) + 'px';
    element.style.marginInline = 'auto';
  }
}
let relayoutTimer = null;
function viewportKey(...args) {
  return throughSteps(viewportKey, plainViewportKey, args);
}
function plainViewportKey() {
  return innerWidth + 'x' + innerHeight + 'x' + Math.round(window.visualViewport ? visualViewport.height : innerHeight);
}
function relayout() {
  clearTimeout(relayoutTimer);
  relayoutTimer = setTimeout(() => {
    if (route.screen === 'game' && !drag && viewportKey() !== ui.vpKey) render();
  }, 60);
}
window.addEventListener('resize', relayout);
window.addEventListener('orientationchange', relayout);
if (window.visualViewport) {
  visualViewport.addEventListener('resize', relayout);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
