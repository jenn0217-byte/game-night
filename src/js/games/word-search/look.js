(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {}),
    WordSearchLayout = (window.WordSearchLayout = window.WordSearchLayout || {}),
    WordSearchHud = (window.WordSearchHud = {});
  const reducedMotion = () => {
    return !!LESS_MOTION;
  };
  const fx = (k, o) => {
    if (!document.hidden) playEffect(k, o);
  };
  const buzz = p => {
    const userActivation = navigator.userActivation;
    if (userActivation && !userActivation.hasBeenActive) return;
    if (!document.hidden && navigator.vibrate) navigator.vibrate(p);
  };
  const scene = () => document.querySelector('#view>.wgw.ws.wsc');

  /* help */
  attempt(
    () =>
      (RULES.ws[5] =
        'One hint per game. It rings a word’s first letter. Race: the other player is told you used it. Speed: adds 10 seconds.'),
  );

  let homeClockTimer = 0;
  function homeClock() {
    clearTimeout(homeClockTimer);
    homeClockTimer = 0;
    if (route.screen !== 'home' || document.hidden) return;
    let next = 0;
    for (const element of document.querySelectorAll('#view .hero .hboard[data-id],#view .gcard[data-id]')) {
      const game = games.find(game => game.id === element.dataset.id);
      if (!game || game.type !== 'ws' || game.status !== 'active' || !(game.timer > 0) || !game.endsAt) continue;
      const left = game.endsAt - now();
      if (left <= 0) continue;
      const line = element.querySelector('.hline,.sb');
      let tx = '';
      attempt(() => (tx = lineOf(game)));
      if (line && tx && line.textContent !== tx) line.textContent = tx;
      const n = left % 1000 || 1000;
      next = next ? Math.min(next, n) : n;
    }
    if (next) homeClockTimer = setTimeout(homeClock, Math.ceil(next) + 3);
  }
  WordSearchHud.homeClock = homeClock;
  {
    around(render, (next, ...args) => {
      const r = next(...args);
      attempt(() => {
        if (route.screen === 'home') homeClock();
      });
      return r;
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) homeClock();
  });

  /* the bar: one fixed slot left of "?", no "here" pill */
  const SLOT0 = '<span class="hq wsflag wsg-slot" aria-hidden="true"></span>';
  if (WordSearchLayout.head) {
    const head = WordSearchLayout.head;
    WordSearchLayout.head = function () {
      let h = head.apply(this, arguments);
      attempt(() => {
        if (me && !practice) {
          h = h.replace(/<span class="herepill"[^>]*>[\s\S]*?<\/span>/, '');
          const Q = '<button class="hq"',
            hasFlag = h.indexOf('class="hq wsflag"') >= 0;
          const match = /<button class="nudge"[\s\S]*?<\/button>/.exec(h);
          if (match) {
            h = h.replace(match[0], '');
            const k = h.indexOf(Q);
            h = k >= 0 ? h.slice(0, k) + match[0] + h.slice(k) : h + match[0];
          } else if (!hasFlag) {
            const k = h.indexOf(Q);
            if (k >= 0) h = h.slice(0, k) + SLOT0 + h.slice(k);
          }
        }
      });
      return h;
    };
  }

  /* the view: Speed labels, dots, presence, small paper, even chip rows */
  const DOTS = '<i class="wsdots" aria-hidden="true"><i></i><i></i><i></i></i>';
  const fitKey = game =>
    [ui.vpKey + '|' + ((document.fonts && document.fonts.status) || ''), game.id, game.words.length].join('|');
  const isSmallBoard = game => {
    const C = ui.g.wscFit;
    return !!(C && C.gid === game.id && C.B && C.B - 16 < 300);
  };
  const balOf = game => {
    const b = ui.g.wsgBal;
    return b && b.key === fitKey(game) ? b : null;
  };
  function fix(game, h) {
    const opponent = other(me);
    h = h.replace(/<small>of \d+<\/small>/, '<small></small>');
    if (h.indexOf('data-st="spre"') > 0) {
      const count = Object.keys((game.sf || {})[opponent] || {}).length;
      h = h.replace(
        new RegExp(
          '(<div class="wgav[^"]*" data-p="' +
            opponent +
            '">[\\s\\S]*?<b class="sc">)([^<]*)(</b>[\\s\\S]*?<small>)([^<]*)(</small>)',
        ),
        (m, a, sc, b, sm, c) => (/\d:\d/.test(sc) ? a + count + b + sc + c : m),
      );
    }
    h = h.replace(/(<span class="wgcap">WAITING FOR [^<]*?)\.\.\.<\/span>/i, '$1' + DOTS + '</span>');
    let here = false;
    attempt(() => (here = !practice && hereIn(game.id)));
    if (here)
      h = h.replace(
        '<div class="wgav ' + opponent + '" data-p="' + opponent + '">',
        '<div class="wgav ' + opponent + ' wsg-here" data-p="' + opponent + '">',
      );
    if (isSmallBoard(game)) h = h.replace('<div class="wgw ws wsc" ', '<div class="wgw ws wsc" data-sb="1" ');
    const bal = balOf(game);
    if (bal && bal.mw) h = h.replace(' id="ws-chips"', ' id="ws-chips" style="max-width:' + bal.mw + 'px"');
    return h;
  }
  {
    wordSearchOnHtml((html, game) => {
      if (game.id === 'gnwarm0' || !me) return html;
      const fixed = fix(game, html);
      if (fixed !== html) ui.g.wscHtml = fixed;
      return fixed;
    });
  }
  if (WordSearchLayout.playHud) {
    const playHud = WordSearchLayout.playHud;
    WordSearchLayout.playHud = function (game) {
      const H = playHud.apply(this, arguments);
      attempt(() => {
        if (H && H.sub && /^of \d+$/.test(H.sub[me] || '')) H.sub[me] = '';
      });
      return H;
    };
  }

  /* even chip rows. The list is narrowed to the width at which the same number of rows comes out most even */
  function rowsAt(w, gap, width) {
    const out = [];
    let x = 0,
      n = 0;
    for (const c of w) {
      if (n && x + gap + c > width + 0.01) {
        out.push(n);
        x = c;
        n = 1;
      } else {
        x += (n ? gap : 0) + c;
        n++;
      }
    }
    if (n) out.push(n);
    return out;
  }
  function balance(game) {
    const element = scene(),
      box = element && element.querySelector('#ws-chips'),
      tr = element && element.querySelector('.wstray');
    if (!box || !tr || !box.children.length || element.dataset.gid !== game.id) return false;
    const key = fitKey(game);
    if (box.style.maxWidth) box.style.maxWidth = '';
    const width = box.clientWidth;
    if (!width) return false;
    const lis = [...box.children],
      cw = lis.map(element => element.getBoundingClientRect().width),
      tops = lis.map(li => li.offsetTop);
    const rowsDom = [];
    {
      let last = null;
      for (const t of tops) {
        if (t !== last) {
          rowsDom.push(0);
          last = t;
        }
        rowsDom[rowsDom.length - 1]++;
      }
    }
    const gap = parseFloat(getComputedStyle(box).columnGap) || 5,
      count = rowsDom.length,
      n = cw.length;
    const res = { key, mw: 0, rows: rowsDom.slice(), was: rowsDom.slice() };
    ui.g.wsgBal = res;
    if (count < 2 || n < 3) return true;
    const sim = rowsAt(cw, gap, width);
    if (sim.length !== count || sim.join() !== rowsDom.join()) return true; // the arithmetic must agree with the page first
    const score = r => [Math.min(...r), -Math.max(...r)];
    let best = { r: sim, W: width, s: score(sim) };
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = i; j < n; j++) {
        s += cw[j] + (j > i ? gap : 0);
        const Wc = s + 1.5;
        if (Wc >= width) break;
        const rows = rowsAt(cw, gap, Wc);
        if (rows.length !== count) continue;
        const sc = score(rows);
        if (
          sc[0] > best.s[0] ||
          (sc[0] === best.s[0] && sc[1] > best.s[1]) ||
          (sc[0] === best.s[0] && sc[1] === best.s[1] && best.W < width && Wc > best.W)
        )
          best = { r: rows, W: Wc, s: sc };
      }
    }
    if (best.W >= width || best.r.join() === sim.join()) return true;
    const mw = Math.ceil(best.W);
    box.style.maxWidth = mw + 'px';
    /* check against the page: same number of rows, and the rows the arithmetic said */
    const t2 = lis.map(li => li.offsetTop),
      words = [];
    {
      let last = null;
      for (const t of t2) {
        if (t !== last) {
          words.push(0);
          last = t;
        }
        words[words.length - 1]++;
      }
    }
    if (words.length !== count || Math.min(...words) < Math.min(...rowsDom)) {
      box.style.maxWidth = '';
      return true;
    }
    res.mw = mw;
    res.rows = words;
    ui.g.wscHtml = null;
    return true;
  }
  WordSearchHud.balance = balance;
  function balSoon(game) {
    try {
      if (!game || game.type !== 'ws' || balOf(game)) return;
      const C = ui.g.wscFit;
      if (!C || C.key !== fitKey(game)) return;
      balance(game);
    } catch (error) {
      report(error);
    }
  }
  /* a measured fit reads the full-width list: take the narrowing off first, put it back after */
  {
    around(fitWordSearch, (next, ...args) => {
      let game = null,
        meas = false;
      attempt(() => {
        game = cur();
        if (game && game.type === 'ws') {
          const C = ui.g.wscFit;
          meas = !(C && C.key === fitKey(game));
          if (meas) {
            ui.g.wsgBal = null;
            const element = document.querySelector('#view .wgw.ws.wsc #ws-chips');
            if (element && element.style.maxWidth) element.style.maxWidth = '';
          }
        }
      });
      const r = next(...args);
      attempt(() => {
        if (game && game.type === 'ws') balSoon(game);
      });
      return r;
    });
  }
  attempt(() => {
    if (G.ws.stage && G.ws.stage.at) {
      (G.ws.stage.at[2] || (G.ws.stage.at[2] = [])).push((game, R) => {
        attempt(() => {
          balSoon(game);
          syncSmall(game);
        });
      });
    }
  });

  /* the small-paper mark follows the fit even when no render follows it */
  function syncSmall(game) {
    const element = scene();
    if (!element || element.dataset.gid !== game.id) return;
    const on = isSmallBoard(game);
    if (element.hasAttribute('data-sb') !== on) {
      if (on) element.setAttribute('data-sb', '1');
      else element.removeAttribute('data-sb');
    }
  }

  /* from a tapped first letter, faint beams along the eight lines a word can take */
  const D8 = [
    [0, 1],
    [1, 1],
    [1, 0],
    [1, -1],
    [0, -1],
    [-1, -1],
    [-1, 0],
    [-1, 1],
  ];
  function rays(i, n) {
    let element = document.getElementById('wsg-rays');
    const b = i == null ? null : document.getElementById('ws-board'),
      box = b && b.querySelector('.ws-paper');
    if (i == null || !box) {
      if (element) element.remove();
      return;
    }
    if (element && element.letterAt === i && element.parentNode === box) return;
    if (element) element.remove();
    element = document.createElement('div');
    element.id = 'wsg-rays';
    element.className = 'wsg-rays gnkeep';
    element.setAttribute('aria-hidden', 'true');
    element.letterAt = i;
    const r0 = Math.floor(i / n),
      c0 = i % n;
    let h = '';
    for (const [dr, dc] of D8) {
      const mr = dr > 0 ? n - 1 - r0 : dr < 0 ? r0 : n,
        mc = dc > 0 ? n - 1 - c0 : dc < 0 ? c0 : n,
        m = Math.min(mr, mc);
      if (m < 1) continue;
      const distance = Math.hypot(dr, dc) * m + 0.3,
        a = Math.round((Math.atan2(dr, dc) * 180) / Math.PI);
      h += `<i style="width:${((distance / n) * 100).toFixed(2)}%;--a:${a}deg"></i>`;
    }
    element.style.left = (((c0 + 0.5) / n) * 100).toFixed(3) + '%';
    element.style.top = (((r0 + 0.5) / n) * 100).toFixed(3) + '%';
    element.style.setProperty('--n', n);
    element.innerHTML = h;
    const cells = box.querySelector('.ws-cells');
    if (cells) box.insertBefore(element, cells);
    else box.appendChild(element);
  }
  function syncRays() {
    attempt(() => {
      const game = cur(),
        s = ui.g ? ui.g.wsStart : null;
      if (game && game.type === 'ws' && route.screen === 'game' && game.status === 'active' && s != null && !drag)
        rays(s, game.n);
      else rays(null);
    });
  }
  if (typeof wordSearchDot === 'function') {
    around(wordSearchDot, (next, ...args) => {
      const [i, n] = args;
      const r = next(...args);
      attempt(() => {
        if (i == null) rays(null);
        else rays(i, n);
      });
      return r;
    });
  }
  /* a drag that starts takes the beams away at once (the capsule shows the way then) */
  document.addEventListener(
    'pointerdown',
    event => {
      if (
        document.getElementById('wsg-rays') &&
        event.target &&
        event.target.closest &&
        event.target.closest('#ws-board')
      ) {
        const element = document.getElementById('wsg-rays');
        if (element) element.classList.add('off');
      }
    },
    { capture: true, passive: true },
  );

  /* a touch that changed nothing (on the frame, between letters) brings them back */
  for (const ty of ['pointerup', 'pointercancel'])
    document.addEventListener(
      ty,
      () => {
        if (!document.getElementById('wsg-rays')) return;
        setTimeout(() => {
          const element = document.getElementById('wsg-rays');
          if (element && ui.g && ui.g.wsStart != null && !drag) element.classList.remove('off');
        }, 0);
      },
      { capture: true, passive: true },
    );

  /* a miss gives nothing away */
  if (typeof wordDragMiss === 'function') {
    const m0 = instead(wordDragMiss, function (d, geo, r, txt) {
      if (r && (r.kind === 'short' || r.kind === 'long')) r = null;
      return m0.call(this, d, geo, r, txt);
    });
    WordSearchHud.miss = 1;
  }

  /* the spent Hint button answers */
  function hintSync() {
    const element = document.querySelector('#view .wsc .wshint');
    if (element && element.disabled) {
      element.disabled = false;
      element.setAttribute('aria-disabled', 'true');
    } else if (element && !element.classList.contains('spent') && element.hasAttribute('aria-disabled'))
      element.removeAttribute('aria-disabled');
  }
  function hintNo(b) {
    fx('tok', { pitch: 0.8, vol: 1.1 });
    buzz(12);
    attempt(() => {
      if (b && b.animate && !reducedMotion())
        b.animate(
          [
            { transform: 'translateX(0)' },
            { transform: 'translateX(-5px)', offset: 0.18 },
            { transform: 'translateX(5px)', offset: 0.46 },
            { transform: 'translateX(-3px)', offset: 0.72 },
            { transform: 'translateX(0)' },
          ],
          { duration: 260, easing: 'ease-out' },
        );
    });
  }

  /* the HUD row waits while a result card is up */
  const resSync = () => {
    const view = document.getElementById('view');
    if (!view) return;
    const on = !!document.querySelector('body>.chres');
    if (view.classList.contains('gnres') !== on) view.classList.toggle('gnres', on);
  };
  attempt(() => new MutationObserver(resSync).observe(document.body, { childList: true }));

  /* after-hook: keep the small pieces in step with the page (no layout reads unless a new game has to be measured) */
  {
    wordSearchOnDraw(() => {
      hintSync();
    });
    wordSearchOnDraw(() => {
      syncRays();
    });
    wordSearchOnDraw(game => {
      if (game && game.type === 'ws') {
        syncSmall(game);
        const R = window.StagedOpen && StagedOpen.run;
        if (!(R && R.k === 'ws')) balSoon(game);
      }
    });
  }
  {
    const act0 = G.ws.act;
    G.ws.act = function (action, element, game) {
      if (action === 'ws-hint' && game) {
        let st = '';
        attempt(() => (st = WordSearchStart.hintState ? WordSearchStart.hintState(game) : ''));
        if (st === 'spent' || (element && element.getAttribute && element.getAttribute('aria-disabled') === 'true')) {
          hintNo(element && element.closest ? element.closest('.wshint') : element);
          return;
        }
      }
      return act0.apply(this, arguments);
    };
  }

  /* a word chip answers a tap; a found word shows where it is */
  let pressedChip = null;
  document.addEventListener(
    'pointerdown',
    event => {
      const li = event.target && event.target.closest && event.target.closest('#view .wsc #ws-chips li');
      pressedChip = li ? { li, x: event.clientX, y: event.clientY, t: performance.now() } : null;
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'pointerup',
    event => {
      const d = pressedChip;
      pressedChip = null;
      if (!d || !d.li.isConnected) return;
      if (Math.hypot(event.clientX - d.x, event.clientY - d.y) > 12 || performance.now() - d.t > 700) return;
      chipTap(d.li);
    },
    { capture: true, passive: true },
  );
  function chipTap(element) {
    const ul = element.parentElement,
      blank = !!(ul && ul.classList.contains('blank')),
      width = element.dataset.w,
      found = !blank && (element.classList.contains('p1') || element.classList.contains('p2'));
    fx('tick', { pitch: found ? 1.25 : blank ? 0.85 : 1, vol: 0.8 });
    buzz(8);
    if (element.animate && !reducedMotion())
      element.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.1)', offset: 0.35 }, { transform: 'scale(1)' }],
        {
          duration: 220,
          easing: 'ease-out',
        },
      );
    if (!blank && width && (found || element.classList.contains('gone'))) {
      const ln = document.querySelector(`#ws-board .hl[data-w="${width}"]`);
      if (ln && ln.animate) {
        const o = parseFloat(getComputedStyle(ln).strokeOpacity) || 0.4,
          hi = Math.min(1, o + 0.45);
        ln.animate(
          [
            { strokeOpacity: o },
            { strokeOpacity: hi, offset: 0.2 },
            { strokeOpacity: o, offset: 0.5 },
            { strokeOpacity: hi, offset: 0.7 },
            { strokeOpacity: o },
          ],
          { duration: 620, easing: 'ease-out' },
        );
      }
    }
  }
  WordSearchHud.chipTap = chipTap;
})();
