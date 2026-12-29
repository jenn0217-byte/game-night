/* spin (1.9s, decelerating, the flapper ticks over each post), then the car drives space by space with the camera following;
   pay days passed show a small green slip, the space it lands on deals one event card, then any choice sheet slides up */
function lifeRun(g, A, C) {
  const { p, a, b } = A.mover,
    sc = document.querySelector('.gp-life'),
    wh = document.getElementById('lp-wh'),
    ptr = document.getElementById('lp-ptr'),
    pill = document.getElementById('lp-pill');
  const xs = [lifeCarXY(a)],
    xsI = [null];
  const s0 = a.pos == null ? (b.path === 'career' ? 10 : 0) : a.pos + 1;
  for (let i = s0; i <= b.pos; i++) {
    xs.push(lifeXY(i));
    xsI.push(i);
  }
  if (a.pos == null && b.path === 'career' && b.pos === 9) {
    xs.length = 0;
    xs.push(LIFE_START, LIFE_OFFICE);
    xsI.length = 0;
    xsI.push(null, null);
  }
  const n = xs.length - 1,
    spin = g.spin && a.pos != null,
    T0 = A.t0 + (spin ? LIFE_SPIN_MS + 400 : 150),
    T1 = T0 + n * LIFE_TILE_MS,
    END = T1 + 220,
    fired = {},
    v = g.pl[p];
  window.LifeMover = { p, u: END + LIFE_CARD_MS + 900 };
  document.querySelectorAll('#view .gp-life .lpp').forEach(e => e.classList.toggle('on', e.classList.contains(p)));
  const o = other(p);
  {
    const [ox, oy, oa] = lifeCarXY(g.pl[o]);
    lifeSetCar(o, ox, oy, oa);
  }
  if (pill && spin) {
    pill.classList.remove('go');
    pill.textContent = (p === me ? 'You spun ' : nameOf(p) + ' spun ') + g.spin;
    lifePillFade();
  }
  const [x0, y0, r0] = xs[0];
  lifePillFade();
  lifeSetCar(p, x0, y0, r0);
  if (!C.init) {
    C.init = 1;
    lifeSnap(C, x0, y0 + 18);
  } else lifeTarget(C, x0, y0 + 18);
  const ev = b.pos != null && LIFE_SP[b.pos] ? LIFE_SP[b.pos].t : '',
    nNew = ev === 'T' ? 2 : ev === 'B' || ev === 'M' ? 1 : 0,
    nAll = Math.min(6, 1 + v.married + v.kids);
  const newPegs = () =>
    [...document.querySelectorAll(`#lpcar-${p} .lppeg, .lpp.${p} .lppeg`)].filter(e => +e.dataset.k >= nAll - nNew);
  if (nNew) newPegs().forEach(e => e.classList.add('wait'));
  const ease = u => 1 - Math.pow(1 - u, 3.4);
  const tick = now => {
    const el = document.getElementById('lpcar-' + p);
    if (!el || !el.isConnected || !sc.isConnected) {
      A.done = true;
      return;
    }
    if (spin && wh) {
      const u = Math.max(0, Math.min(1, (now - A.t0) / LIFE_SPIN_MS));
      const ang = A.a0 + (A.a1 - A.a0) * ease(u);
      wh.style.transform = `rotate(${ang.toFixed(1)}deg)`;
      ui.g.wAng = ang;
      {
        const slot = Math.floor(ang / 36);
        if (A.rk != null && slot !== A.rk) {
          playEffect('ratchet');
        }
        A.rk = slot;
      }
      if (ptr) {
        const ph = ((ang % 36) + 36) % 36;
        ptr.style.transform = u < 1 && ph < 9 ? `rotate(${(-14 * (1 - ph / 9)).toFixed(1)}deg)` : '';
      }
      if (u >= 1 && !A.hub) {
        A.hub = 1;
        lgFx('hub');
        (g.sx || []).forEach((x, k) =>
          setTimeout(() => {
            if (sc.isConnected) lifeCall(sc, x.t, x.c + ' hi');
          }, k * 1300),
        );
        const ht = document.getElementById('lp-hub'),
          hc = document.getElementById('lp-hubc');
        if (ht && hc) {
          hc.setAttribute('fill', LIFE_WC[(g.spin || 1) - 1]);
          ht.setAttribute('fill', '#fff');
          ht.setAttribute('font-size', '14');
          ht.setAttribute('y', '5');
          ht.textContent = g.spin;
          hc.parentNode.classList.add('lphubpop');
        }
      }
    }
    if (now >= T0 && n > 0) {
      const f = Math.max(0, Math.min(1, (now - T0) / (n * LIFE_TILE_MS))),
        s = f * n,
        k = Math.min(n - 1, Math.floor(s)),
        u = s - k,
        P0 = xs[k],
        P1 = xs[k + 1];
      let da = P1[2] - P0[2];
      if (da > Math.PI) da -= 2 * Math.PI;
      if (da < -Math.PI) da += 2 * Math.PI;
      const e = k === n - 1 ? 1 - Math.pow(1 - u, 2) : u;
      const X = P0[0] + (P1[0] - P0[0]) * e,
        Y = P0[1] + (P1[1] - P0[1]) * e;
      lifeSetCar(p, X, Y, P0[2] + da * e, Math.sin(u * Math.PI) * 2.4);
      C.tx = X;
      C.ty = Y + 18;
      if (!C.raf) lifeDrive(C);
      const at = Math.round(s);
      if (at > 0 && at < n && !fired[at]) {
        fired[at] = 1;
        lgFx('step', { pitch: 1 + Math.min(at, 10) * 0.025 });
        const sq = xsI[at];
        if (sq != null && LIFE_SP[sq] && LIFE_SP[sq].t === 'P' && v.career) {
          lgFx('pay');
          lifeCall(sc, (p === me ? 'You' : nm(p)) + ' · PAY DAY +' + lifeMoney(v.career[1]), 'pay');
        }
      }
    }
    if (now < END) requestAnimationFrame(tick);
    else {
      A.done = true;
      if (ptr) ptr.style.transform = '';
      lifePlaceCars(g, true);
      if (!A.ld) {
        A.ld = 1;
        lgFx('land');
      }
      const f = lifeFocus(g);
      let popped = false;
      const pop = () => {
        if (popped || !nNew) return;
        popped = true;
        newPegs().forEach((e, k) => {
          e.style.animationDelay = k * 450 + 'ms';
          e.classList.remove('wait');
          e.classList.add('pop');
        });
      };
      const finish = () => {
        window.LifeMover = { p: null, u: 0 };
        {
          const g2 = cur();
          if (g2)
            document
              .querySelectorAll('#view .gp-life .lpp')
              .forEach(e => e.classList.toggle('on', g2.status === 'active' && e.classList.contains(g2.turn)));
        }
        pop();
        LIFE_BUSY = performance.now() + (nNew ? nNew * 450 + 500 : 300);
        if (sc.isConnected) lifeTarget(C, f[0], f[1]);
        const sh = document.querySelector('#view .lpsheet.hold');
        if (sh) sh.classList.remove('hold');
        const c = g.status === 'done' && sc.querySelector('.gp-msg.win,.gp-msg.lose');
        if (c) c.classList.add('show');
      };
      const hold =
        b.pos != null && LIFE_SP[b.pos] && !(a.pos == null && b.path === 'career')
          ? lifeEvent(sc, g, p, b.pos, finish)
          : 0;
      if (hold) {
        LIFE_BUSY = performance.now() + hold + 600;
        if (nNew) setTimeout(pop, 1100);
      } else {
        setTimeout(finish, 600);
      }
      if (pill && g.status === 'active') {
        const txt = nameOf(p) + ': ' + lifeShort(g.msg);
        if (g.turn === me) {
          pill.classList.add('go');
          pill.textContent = !g.pl[me].path
            ? 'Choose your road'
            : p === me
              ? g.offer
                ? lifeOfferPill(g.offer)
                : g.again
                  ? 'Spin again'
                  : 'Your turn: spin'
              : txt.length > 34
                ? txt.slice(0, 33) + '…'
                : txt;
          lifePillFade();
        } else if (p === me) {
          pill.textContent = 'Sent';
          lifePillFade();
          setTimeout(() => {
            if (pill.isConnected) {
              pill.textContent = nameOf(other(me)) + '’s turn';
              lifePillFade();
            }
          }, 900);
        }
      }
    }
  };
  lifePillFade();
  {
    const c = sc.querySelector('.gp-msg.win,.gp-msg.lose');
    if (c) c.classList.remove('show');
  }
  requestAnimationFrame(tick);
}
/* what the other player just did (shown on choice sheets), and the final score explained */
function lifeRecap(g) {
  const o = other(me),
    lm = g.lastBy && g.lastBy[o],
    mine = g.msg && g.msg.startsWith(nameOf(me)) ? g.msg : '';
  return `<p class="lprecap">${lm ? `<span class="${o}">${esc(lm)}</span>` : ''}${mine && mine !== lm ? `<span class="${me}">${esc(mine)}</span>` : ''}</p>`;
}
function lifeBreak(g) {
  const row = (lab, f, cls = '') =>
    `<tr class="${cls}"><th>${lab}</th>${P.map(p => `<td class="${p}">${f(g.pl[p])}</td>`).join('')}</tr>`;
  const fn = g.fin
    ? P.filter(p => g.fin[p])
        .map(p => `<p class="lpfin ${p}">${p === me ? 'You' : nm(p)}: ${esc(g.fin[p])}</p>`)
        .join('')
    : '';
  return (
    fn +
    `<table class="lpbreak"><thead><tr><th></th>${P.map(p => `<th class="${p}">${p === me ? 'You' : nm(p)}</th>`).join('')}</tr></thead><tbody>
    ${row('Cash', v => lifeK(v.cash))}${row('House sold', v => (v.house ? '+' + lifeK(v.house.sale) : '—'))}${row('Life tiles', v => `<span class="lptl">${(v.tiles || []).map(t => `<i>${lifeMoney(t)}</i>`).join('') || '—'}</span>`)}${row('', v => ((v.tiles || []).length ? '+' + lifeK((v.tiles || []).reduce((a, b) => a + b, 0)) : ''))}${row('Retired to', v => (v.home2 === 'estates' ? 'Estates' : v.home2 === 'acres' ? 'Acres' : '—'))}${row('Loans +25%', v => (v.loans ? '−' + lifeK(Math.round(v.loans * 1.25)) : '—'))}${row('Total', v => `<b>${lifeK(lifeNet(v))}</b>`, 'tot')}</tbody></table>`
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
function plainLayoutGame(g, root) {
  const v = root || $('#view'),
    cfg = LAYOUT[g.type] || {};
  if (cfg.drawer) {
    const items = [...v.querySelectorAll(cfg.drawer)].filter(el => !(G[g.type].morph && el.closest('details.drawer')));
    if (items.length) {
      const d = document.createElement('details');
      d.className = 'drawer';
      if (ui.drawerOpen) d.open = true;
      d.innerHTML = `<summary>${cfg.label || 'More'}</summary><div class="dbody"><div class="dgrab"></div></div>`;
      const body = d.querySelector('.dbody');
      items.forEach(el => body.appendChild(el));
      d.addEventListener('toggle', () => {
        ui.drawerOpen = d.open;
      });
      const bar = v.querySelector('.bar');
      if (bar) bar.insertBefore(d, bar.querySelector('.pill'));
      else v.appendChild(d);
    }
  }
  if (cfg.sheet) v.querySelectorAll(cfg.sheet).forEach(el => el.classList.add('sheetpanel'));
  const host = v.querySelector('#cv-host');
  if (host && G[g.type].cv) host.style.aspectRatio = `${G[g.type].cv.W} / ${G[g.type].cv.H}`;
  if (!root) fitBoard(cfg);
}
function fitBoard(cfg) {
  if (!cfg.fit) return;
  const el = $('#view').querySelector(cfg.fit);
  if (!el) return;
  el.style.maxWidth = '';
  el.style.transform = '';
  el.style.marginBottom = '';
  const over = document.documentElement.scrollHeight - window.innerHeight;
  if (over <= 1) return;
  const r = el.getBoundingClientRect();
  if (r.height < 40) return;
  const k = Math.max(140, r.height - over - 2) / r.height;
  if (cfg.scale) {
    el.style.transformOrigin = 'top center';
    el.style.transform = `scale(${k})`;
    el.style.marginBottom = `${-(r.height * (1 - k))}px`;
  } else {
    el.style.width = '100%';
    el.style.maxWidth = Math.floor(r.width * k) + 'px';
    el.style.marginInline = 'auto';
  }
}
let relayT = null;
function vpKey(...args) {
  return throughSteps(vpKey, plainVpKey, args);
}
function plainVpKey() {
  return innerWidth + 'x' + innerHeight + 'x' + Math.round(window.visualViewport ? visualViewport.height : innerHeight);
}
function relayout() {
  clearTimeout(relayT);
  relayT = setTimeout(() => {
    if (route.screen === 'game' && !drag && vpKey() !== ui.vpKey) render();
  }, 60);
}
window.addEventListener('resize', relayout);
window.addEventListener('orientationchange', relayout);
if (window.visualViewport) {
  visualViewport.addEventListener('resize', relayout);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
