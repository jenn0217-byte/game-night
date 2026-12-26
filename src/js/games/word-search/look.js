(() => {
  const WSA = (window.WSA = window.WSA || {}),
    WSC = (window.WSC = window.WSC || {}),
    WSH = (window.WSH = {});
  const RM = () => {
    try {
      return !!GN_RM;
    } catch (_) {
      return false;
    }
  };
  const fx = (k, o) => {
    try {
      if (!document.hidden) gnFx(k, o);
    } catch (e) {
      report(e);
    }
  };
  const buzz = p => {
    try {
      const ua = navigator.userActivation;
      if (ua && !ua.hasBeenActive) return;
      if (!document.hidden && navigator.vibrate) navigator.vibrate(p);
    } catch (e) {
      report(e);
    }
  };
  const scene = () => document.querySelector('#view>.wgw.ws.wsc');

  /* help */
  try {
    RULES.ws[5] =
      'One hint per game. It rings a word’s first letter. Race: the other player is told you used it. Speed: adds 10 seconds.';
  } catch (e) {
    report(e);
  }

  /* custom words: the note says only what still applies */
  const CNOTE = {
    easy: 'Your words, across and down only.',
    med: 'Your words, with diagonals.',
    hard: 'Your words, across, down and diagonal.',
    expert: 'Your words, with fake starts.',
  };
  {
    const modal0 = G.ws.modal;
    G.ws.modal = function () {
      let h = modal0.apply(this, arguments);
      try {
        const o = ui.opt.ws;
        if (o && o.theme === 'custom' && CNOTE[o.diff])
          h = h.replace(/(<p class="sub wsdnote">)[^<]*(<\/p>)/, '$1' + CNOTE[o.diff] + '$2');
      } catch (e) {
        report(e);
      }
      return h;
    };
  }

  /* Home counts like the game's clock, on the second */
  {
    const sub0 = G.ws.sub;
    G.ws.sub = function (g) {
      let s = sub0.apply(this, arguments);
      try {
        if (g && g.status === 'active' && g.timer > 0 && g.endsAt && s.indexOf(' left') > 0) {
          const k = Math.min(g.timer, Math.ceil(Math.max(0, g.endsAt - now()) / 1000));
          s = s.replace(/\d+:\d\d left/, Math.floor(k / 60) + ':' + String(k % 60).padStart(2, '0') + ' left');
        }
      } catch (e) {
        report(e);
      }
      return s;
    };
  }
  let hcT = 0;
  function homeClock() {
    clearTimeout(hcT);
    hcT = 0;
    if (route.screen !== 'home' || document.hidden) return;
    let next = 0;
    for (const el of document.querySelectorAll('#view .hero .hboard[data-id],#view .gcard[data-id]')) {
      const g = games.find(x => x.id === el.dataset.id);
      if (!g || g.type !== 'ws' || g.status !== 'active' || !(g.timer > 0) || !g.endsAt) continue;
      const left = g.endsAt - now();
      if (left <= 0) continue;
      const line = el.querySelector('.hline,.sb');
      let tx = '';
      try {
        tx = lineOf(g);
      } catch (e) {
        report(e);
      }
      if (line && tx && line.textContent !== tx) line.textContent = tx;
      const n = left % 1000 || 1000;
      next = next ? Math.min(next, n) : n;
    }
    if (next) hcT = setTimeout(homeClock, Math.ceil(next) + 3);
  }
  WSH.homeClock = homeClock;
  {
    around(render, (next, ...args) => {
      const r = next(...args);
      try {
        if (route.screen === 'home') homeClock();
      } catch (e) {
        report(e);
      }
      return r;
    });
  }
  document.addEventListener('visibilitychange', () => {
    try {
      if (!document.hidden) homeClock();
    } catch (e) {
      report(e);
    }
  });

  /* the bar: one fixed slot left of "?", no "here" pill */
  const SLOT0 = '<span class="hq wsflag wsg-slot" aria-hidden="true"></span>';
  if (WSC.head) {
    const h0 = WSC.head;
    WSC.head = function () {
      let h = h0.apply(this, arguments);
      try {
        if (me && !practice) {
          h = h.replace(/<span class="herepill"[^>]*>[\s\S]*?<\/span>/, '');
          const Q = '<button class="hq"',
            hasFlag = h.indexOf('class="hq wsflag"') >= 0;
          const m = /<button class="nudge"[\s\S]*?<\/button>/.exec(h);
          if (m) {
            h = h.replace(m[0], '');
            const k = h.indexOf(Q);
            h = k >= 0 ? h.slice(0, k) + m[0] + h.slice(k) : h + m[0];
          } else if (!hasFlag) {
            const k = h.indexOf(Q);
            if (k >= 0) h = h.slice(0, k) + SLOT0 + h.slice(k);
          }
        }
      } catch (e) {
        report(e);
      }
      return h;
    };
  }

  /* the view: Speed labels, dots, presence, small paper, even chip rows */
  const DOTS = '<i class="wsdots" aria-hidden="true"><i></i><i></i><i></i></i>';
  const fitKey = g =>
    [ui.vpKey + '|' + ((document.fonts && document.fonts.status) || ''), g.id, g.words.length].join('|');
  const smallB = g => {
    const C = ui.g.wscFit;
    return !!(C && C.gid === g.id && C.B && C.B - 16 < 300);
  };
  const balOf = g => {
    const b = ui.g.wsgBal;
    return b && b.key === fitKey(g) ? b : null;
  };
  function fix(g, h) {
    const op = other(me);
    h = h.replace(/<small>of \d+<\/small>/, '<small></small>');
    if (h.indexOf('data-st="spre"') > 0) {
      const oc = Object.keys((g.sf || {})[op] || {}).length;
      h = h.replace(
        new RegExp(
          '(<div class="wgav[^"]*" data-p="' +
            op +
            '">[\\s\\S]*?<b class="sc">)([^<]*)(</b>[\\s\\S]*?<small>)([^<]*)(</small>)',
        ),
        (m, a, sc, b, sm, c) => (/\d:\d/.test(sc) ? a + oc + b + sc + c : m),
      );
    }
    h = h.replace(/(<span class="wgcap">WAITING FOR [^<]*?)\.\.\.<\/span>/i, '$1' + DOTS + '</span>');
    let here = false;
    try {
      here = !practice && hereIn(g.id);
    } catch (e) {
      report(e);
    }
    if (here)
      h = h.replace(
        '<div class="wgav ' + op + '" data-p="' + op + '">',
        '<div class="wgav ' + op + ' wsg-here" data-p="' + op + '">',
      );
    if (smallB(g)) h = h.replace('<div class="wgw ws wsc" ', '<div class="wgw ws wsc" data-sb="1" ');
    const b = balOf(g);
    if (b && b.mw) h = h.replace(' id="ws-chips"', ' id="ws-chips" style="max-width:' + b.mw + 'px"');
    return h;
  }
  {
    const view0 = G.ws.view;
    G.ws.view = function (g) {
      const h0 = view0.apply(this, arguments);
      let h = h0;
      try {
        if (g && g.id !== 'gnwarm0' && me) h = fix(g, h0);
      } catch (_) {
        h = h0;
      }
      if (h !== h0) {
        try {
          ui.g.wscHtml = h;
        } catch (e) {
          report(e);
        }
      }
      return h;
    };
  }
  if (WSC.playHud) {
    const p0 = WSC.playHud;
    WSC.playHud = function (g) {
      const H = p0.apply(this, arguments);
      try {
        if (H && H.sub && /^of \d+$/.test(H.sub[me] || '')) H.sub[me] = '';
      } catch (e) {
        report(e);
      }
      return H;
    };
  }

  /* even chip rows. The list is narrowed to the width at which the same number of rows comes out most even */
  function rowsAt(w, gap, W) {
    const out = [];
    let x = 0,
      n = 0;
    for (const c of w) {
      if (n && x + gap + c > W + 0.01) {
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
  function balance(g) {
    const w = scene(),
      ul = w && w.querySelector('#ws-chips'),
      tr = w && w.querySelector('.wstray');
    if (!ul || !tr || !ul.children.length || w.dataset.gid !== g.id) return false;
    const key = fitKey(g);
    if (ul.style.maxWidth) ul.style.maxWidth = '';
    const W = ul.clientWidth;
    if (!W) return false;
    const lis = [...ul.children],
      cw = lis.map(li => li.getBoundingClientRect().width),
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
    const gap = parseFloat(getComputedStyle(ul).columnGap) || 5,
      R = rowsDom.length,
      n = cw.length;
    const res = { key, mw: 0, rows: rowsDom.slice(), was: rowsDom.slice() };
    ui.g.wsgBal = res;
    if (R < 2 || n < 3) return true;
    const sim = rowsAt(cw, gap, W);
    if (sim.length !== R || sim.join() !== rowsDom.join())
      return true; /* the arithmetic must agree with the page first */
    const score = r => [Math.min(...r), -Math.max(...r)];
    let best = { r: sim, W: W, s: score(sim) };
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = i; j < n; j++) {
        s += cw[j] + (j > i ? gap : 0);
        const Wc = s + 1.5;
        if (Wc >= W) break;
        const r = rowsAt(cw, gap, Wc);
        if (r.length !== R) continue;
        const sc = score(r);
        if (
          sc[0] > best.s[0] ||
          (sc[0] === best.s[0] && sc[1] > best.s[1]) ||
          (sc[0] === best.s[0] && sc[1] === best.s[1] && best.W < W && Wc > best.W)
        )
          best = { r, W: Wc, s: sc };
      }
    }
    if (best.W >= W || best.r.join() === sim.join()) return true;
    const mw = Math.ceil(best.W);
    ul.style.maxWidth = mw + 'px';
    /* check against the page: same number of rows, and the rows the arithmetic said */
    const t2 = lis.map(li => li.offsetTop),
      r2 = [];
    {
      let last = null;
      for (const t of t2) {
        if (t !== last) {
          r2.push(0);
          last = t;
        }
        r2[r2.length - 1]++;
      }
    }
    if (r2.length !== R || Math.min(...r2) < Math.min(...rowsDom)) {
      ul.style.maxWidth = '';
      return true;
    }
    res.mw = mw;
    res.rows = r2;
    ui.g.wscHtml = null;
    return true;
  }
  WSH.balance = balance;
  function balSoon(g) {
    try {
      if (!g || g.type !== 'ws' || balOf(g)) return;
      const C = ui.g.wscFit;
      if (!C || C.key !== fitKey(g)) return;
      balance(g);
    } catch (e) {
      report(e);
    }
  }
  /* a measured fit reads the full-width list: take the narrowing off first, put it back after */
  {
    around(wsFit, (next, ...args) => {
      let g = null,
        meas = false;
      try {
        g = cur();
        if (g && g.type === 'ws') {
          const C = ui.g.wscFit;
          meas = !(C && C.key === fitKey(g));
          if (meas) {
            ui.g.wsgBal = null;
            const ul = document.querySelector('#view .wgw.ws.wsc #ws-chips');
            if (ul && ul.style.maxWidth) ul.style.maxWidth = '';
          }
        }
      } catch (e) {
        report(e);
      }
      const r = next(...args);
      try {
        if (g && g.type === 'ws') balSoon(g);
      } catch (e) {
        report(e);
      }
      return r;
    });
  }
  try {
    if (G.ws.stage && G.ws.stage.at) {
      (G.ws.stage.at[2] || (G.ws.stage.at[2] = [])).push((g, R) => {
        try {
          balSoon(g);
          syncSmall(g);
        } catch (e) {
          report(e);
        }
      });
    }
  } catch (e) {
    report(e);
  }

  /* the small-paper mark follows the fit even when no render follows it */
  function syncSmall(g) {
    const w = scene();
    if (!w || w.dataset.gid !== g.id) return;
    const on = smallB(g);
    if (w.hasAttribute('data-sb') !== on) {
      if (on) w.setAttribute('data-sb', '1');
      else w.removeAttribute('data-sb');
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
    let el = document.getElementById('wsg-rays');
    const b = i == null ? null : document.getElementById('ws-board'),
      p = b && b.querySelector('.ws-paper');
    if (i == null || !p) {
      if (el) el.remove();
      return;
    }
    if (el && el.__i === i && el.parentNode === p) return;
    if (el) el.remove();
    el = document.createElement('div');
    el.id = 'wsg-rays';
    el.className = 'wsg-rays gnkeep';
    el.setAttribute('aria-hidden', 'true');
    el.__i = i;
    const r0 = Math.floor(i / n),
      c0 = i % n;
    let h = '';
    for (const [dr, dc] of D8) {
      const mr = dr > 0 ? n - 1 - r0 : dr < 0 ? r0 : n,
        mc = dc > 0 ? n - 1 - c0 : dc < 0 ? c0 : n,
        m = Math.min(mr, mc);
      if (m < 1) continue;
      const L = Math.hypot(dr, dc) * m + 0.3,
        a = Math.round((Math.atan2(dr, dc) * 180) / Math.PI);
      h += `<i style="width:${((L / n) * 100).toFixed(2)}%;--a:${a}deg"></i>`;
    }
    el.style.left = (((c0 + 0.5) / n) * 100).toFixed(3) + '%';
    el.style.top = (((r0 + 0.5) / n) * 100).toFixed(3) + '%';
    el.style.setProperty('--n', n);
    el.innerHTML = h;
    const cells = p.querySelector('.ws-cells');
    if (cells) p.insertBefore(el, cells);
    else p.appendChild(el);
  }
  function syncRays() {
    try {
      const g = cur(),
        s = ui.g ? ui.g.wsStart : null;
      if (g && g.type === 'ws' && route.screen === 'game' && g.status === 'active' && s != null && !drag) rays(s, g.n);
      else rays(null);
    } catch (e) {
      report(e);
    }
  }
  try {
    if (typeof wsDot === 'function') {
      around(wsDot, (next, ...args) => {
        const [i, n] = args;
        const r = next(...args);
        try {
          if (i == null) rays(null);
          else rays(i, n);
        } catch (e) {
          report(e);
        }
        return r;
      });
    }
  } catch (e) {
    report(e);
  }
  /* a drag that starts takes the beams away at once (the capsule shows the way then) */
  document.addEventListener(
    'pointerdown',
    e => {
      try {
        if (document.getElementById('wsg-rays') && e.target && e.target.closest && e.target.closest('#ws-board')) {
          const el = document.getElementById('wsg-rays');
          if (el) el.classList.add('off');
        }
      } catch (e) {
        report(e);
      }
    },
    { capture: true, passive: true },
  );

  /* a touch that changed nothing (on the frame, between letters) brings them back */
  for (const ty of ['pointerup', 'pointercancel'])
    document.addEventListener(
      ty,
      () => {
        try {
          if (!document.getElementById('wsg-rays')) return;
          setTimeout(() => {
            try {
              const el = document.getElementById('wsg-rays');
              if (el && ui.g && ui.g.wsStart != null && !drag) el.classList.remove('off');
            } catch (e) {
              report(e);
            }
          }, 0);
        } catch (e) {
          report(e);
        }
      },
      { capture: true, passive: true },
    );

  /* a miss gives nothing away */
  try {
    if (typeof wsbMiss === 'function') {
      const m0 = instead(wsbMiss, function (d, geo, r, txt) {
        if (r && (r.kind === 'short' || r.kind === 'long')) r = null;
        return m0.call(this, d, geo, r, txt);
      });
      WSH.miss = 1;
    }
  } catch (e) {
    report(e);
  }

  /* the spent Hint button answers */
  function hintSync() {
    const b = document.querySelector('#view .wsc .wshint');
    if (b && b.disabled) {
      b.disabled = false;
      b.setAttribute('aria-disabled', 'true');
    } else if (b && !b.classList.contains('spent') && b.hasAttribute('aria-disabled'))
      b.removeAttribute('aria-disabled');
  }
  function hintNo(b) {
    fx('tok', { pitch: 0.8, vol: 1.1 });
    buzz(12);
    try {
      if (b && b.animate && !RM())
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
    } catch (e) {
      report(e);
    }
  }

  /* the HUD row waits while a result card is up */
  const resSync = () => {
    try {
      const v = document.getElementById('view');
      if (!v) return;
      const on = !!document.querySelector('body>.chres');
      if (v.classList.contains('gnres') !== on) v.classList.toggle('gnres', on);
    } catch (e) {
      report(e);
    }
  };
  try {
    new MutationObserver(resSync).observe(document.body, { childList: true });
  } catch (e) {
    report(e);
  }

  /* after-hook: keep the small pieces in step with the page (no layout reads unless a new game has to be measured) */
  {
    const after0 = G.ws.after;
    G.ws.after = function (g) {
      const r = after0.apply(this, arguments);
      try {
        hintSync();
      } catch (e) {
        report(e);
      }
      try {
        syncRays();
      } catch (e) {
        report(e);
      }
      try {
        if (g && g.type === 'ws') {
          syncSmall(g);
          const R = window.GNSTG && GNSTG.run;
          if (!(R && R.k === 'ws')) balSoon(g);
        }
      } catch (e) {
        report(e);
      }
      return r;
    };
  }
  {
    const act0 = G.ws.act;
    G.ws.act = function (a, t, g) {
      if (a === 'ws-hint' && g) {
        let st = '';
        try {
          st = WSA.hintState ? WSA.hintState(g) : '';
        } catch (e) {
          report(e);
        }
        if (st === 'spent' || (t && t.getAttribute && t.getAttribute('aria-disabled') === 'true')) {
          hintNo(t && t.closest ? t.closest('.wshint') : t);
          return;
        }
      }
      return act0.apply(this, arguments);
    };
  }

  /* a word chip answers a tap; a found word shows where it is */
  let chipD = null;
  document.addEventListener(
    'pointerdown',
    e => {
      try {
        const li = e.target && e.target.closest && e.target.closest('#view .wsc #ws-chips li');
        chipD = li ? { li, x: e.clientX, y: e.clientY, t: performance.now() } : null;
      } catch (_) {
        chipD = null;
      }
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'pointerup',
    e => {
      const d = chipD;
      chipD = null;
      try {
        if (!d || !d.li.isConnected) return;
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || performance.now() - d.t > 700) return;
        chipTap(d.li);
      } catch (e) {
        report(e);
      }
    },
    { capture: true, passive: true },
  );
  function chipTap(li) {
    const ul = li.parentElement,
      blank = !!(ul && ul.classList.contains('blank')),
      w = li.dataset.w,
      found = !blank && (li.classList.contains('p1') || li.classList.contains('p2'));
    fx('tick', { pitch: found ? 1.25 : blank ? 0.85 : 1, vol: 0.8 });
    buzz(8);
    if (li.animate && !RM())
      li.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)', offset: 0.35 }, { transform: 'scale(1)' }], {
        duration: 220,
        easing: 'ease-out',
      });
    if (!blank && w && (found || li.classList.contains('gone'))) {
      const ln = document.querySelector(`#ws-board .hl[data-w="${w}"]`);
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
  WSH.chipTap = chipTap;
})();
