/* Word Search: one fixed layout, the person's colours, faces on the ready screen */
(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {}),
    WordSearchLayout = (window.WordSearchLayout = {});
  const P = () => performance.now();
  /* colours: everything is derived from the colour the person picked */
  const hex = c => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(c).trim());
    if (!m) return [255, 45, 135];
    const v = parseInt(m[1], 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const lum = c => {
    const f = v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const cr = (a, b) => {
    const x = lum(a),
      y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const mix = (a, b, t) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t));
  const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  const CREAM = [255, 248, 232],
    WHITE = [255, 255, 255],
    BLACK = [0, 0, 0],
    CAPA = 0.4;
  const COLC = {};
  function cols(c) {
    if (COLC[c]) return COLC[c];
    const b = hex(c);
    let fill = b,
      ink = WHITE,
      t = 0;
    if (cr(b, WHITE) >= 3) {
      while (cr(fill, WHITE) < 4.6 && t < 0.7) {
        t += 0.02;
        fill = mix(b, BLACK, t);
      }
    } else {
      t = 0.7;
      ink = mix(b, BLACK, t);
      while (cr(b, ink) < 4.6 && t < 1) {
        t += 0.02;
        ink = mix(b, BLACK, t);
      }
    }
    const cap1 = mix(CREAM, b, CAPA),
      cap2 = mix(cap1, b, CAPA);
    let txt = mix(b, BLACK, 0.3);
    t = 0.3;
    while ((cr(txt, cap2) < 4.8 || cr(txt, cap1) < 4.8) && t < 1) {
      t += 0.02;
      txt = mix(b, BLACK, t);
    }
    return (COLC[c] = { fill: rgb(fill), ink: rgb(ink), txt: rgb(txt), deep: rgb(mix(fill, BLACK, 0.38)) });
  }
  WordSearchLayout.cols = cols;
  /* a found letter can sit where the two players' capsules cross: its ink must read there too */
  const PAIR = {};
  function pairTxt(c1, c2) {
    const k = c1 + c2;
    if (PAIR[k]) return PAIR[k];
    const a = hex(c1),
      b = hex(c2),
      x1 = mix(mix(CREAM, a, CAPA), b, CAPA),
      x2 = mix(mix(CREAM, b, CAPA), a, CAPA),
      own = mix(mix(CREAM, a, CAPA), a, CAPA);
    let t = 0.3,
      txt = mix(a, BLACK, t);
    while ((cr(txt, x1) < 4.6 || cr(txt, x2) < 4.6 || cr(txt, own) < 4.8) && t < 1) {
      t += 0.02;
      txt = mix(a, BLACK, t);
    }
    /* three capsules can cross on one letter: a little darker still */
    txt = mix(a, BLACK, Math.min(1, t + 0.1));
    return (PAIR[k] = rgb(txt));
  }
  const colVars = () => {
    const a = cols(PCOL.p1),
      b = cols(PCOL.p2);
    return `--wf1:${a.fill};--wi1:${a.ink};--wt1:${pairTxt(PCOL.p1, PCOL.p2)};--wd1:${a.deep};--wf2:${b.fill};--wi2:${b.ink};--wt2:${pairTxt(PCOL.p2, PCOL.p1)};--wd2:${b.deep}`;
  };

  /* faces: one string per player and mood for the whole game */
  const cface = (p, m) => {
    const C = ui.g.wsbFace || (ui.g.wsbFace = {}),
      k = p + '|' + (m || '');
    return C[k] || (C[k] = CH.mini(p, m || ''));
  };
  const moodOf = p => {
    const M = ui.g.wsbMood,
      s = M && M[p];
    if (!s) return '';
    const t = P();
    return t >= s.t0 && t < s.until ? s.m : '';
  };
  const av = (p, val, sub) => {
    const m = moodOf(p);
    return `<div class="wgav ${p}${p === me ? ' me' : ''}" data-p="${p}"><span class="ring"><i class="chface"${m ? ` data-m="${m}"` : ''}>${cface(p, m)}</i><b class="sc">${val}</b></span><em>${p === me ? 'You' : nm(p)}</em><small>${sub || ''}</small></div>`;
  };
  const TICK =
    '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.4 6.4l2.5 2.5 4.8-5.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const BULB =
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5a5.5 5.5 0 0 0-3.2 10c.6.5.9 1.1.9 1.8V15h4.6v-.7c0-.7.3-1.3.9-1.8A5.5 5.5 0 0 0 10 2.5z" fill="currentColor"/><rect x="7.6" y="16" width="4.8" height="1.8" rx=".9" fill="currentColor"/></svg>';
  const metaOf = g => `${WS_THEMES[g.theme]?.label || ''} · ${WS_DIFF[g.diff]?.label || ''}`;
  const durOf = x =>
    x && x.end ? (WordSearchStart.ten ? WordSearchStart.ten(x.end - x.start) : fmt(x.end - x.start)) : null;

  /* the two faces with their state, used by the ready card and the Speed start card */
  const vsRow = (g, stat) => {
    const one = p => {
      const s = stat(p);
      return `<span class="wsrd ${p}${s.on ? ' on' : ''}"><i class="chface">${cface(p, '')}</i><em>${p === me ? 'You' : nm(p)}</em><b>${s.on ? TICK : ''}${s.t}</b></span>`;
    };
    return `<div class="wsrdrow">${one(me)}<u aria-hidden="true">VS</u>${one(other(me))}</div>`;
  };

  function boardHtml(g, o) {
    const n = g.n,
      pre = !!o.pre,
      st0 = o.st0;
    return `<div class="ws-board${pre ? ' pre' : ''}" id="${pre ? 'ws-bpre' : 'ws-board'}" style="--n:${n}"><div class="ws-paper"><svg class="ws-svg" viewBox="0 0 ${n} ${n}" preserveAspectRatio="none" aria-hidden="true">${o.lines || ''}<circle id="ws-hint" class="hl-hint" r=".46" cx="0" cy="0" visibility="hidden"/><circle id="ws-dot" class="hl-dot" r=".43" cx="${st0 != null ? (st0 % n) + 0.5 : 0}" cy="${st0 != null ? Math.floor(st0 / n) + 0.5 : 0}" visibility="${st0 != null ? 'visible' : 'hidden'}"/><line id="ws-drag" class="hl drag" x1="0" y1="0" x2="0" y2="0" visibility="hidden"/></svg><div class="ws-cells" id="${pre ? 'ws-pre' : 'ws-grid'}">${o.cells}</div></div>${pre ? '<div class="wscover" aria-hidden="true"></div>' : ''}${o.over || ''}</div>`;
  }
  const plainCells = g => {
    let s = '';
    const L = g.letters,
      N = g.n * g.n;
    for (let i = 0; i < N; i++)
      s += `<span class="cell" data-i="${i}">${L[i] === 'Q' ? '<i class="wsq">Q</i>' : L[i]}</span>`;
    return s;
  };
  const chipsHtml = (g, own, mode) =>
    `<ul class="words wschips${mode === 'blank' ? ' blank' : ''}" id="ws-chips"${mode === 'blank' ? ' aria-hidden="true"' : ''}>${g.words
      .map(p => {
        const f = mode === 'blank' ? '' : own[p.w] || (mode === 'gone' ? 'gone' : '');
        return `<li class="${f}" data-w="${p.w}"><span>${p.w}</span></li>`;
      })
      .join('')}</ul>`;

  function sceneHtml(g, st, hud, board, tray, done) {
    const C = ensureFit(g),
      ok = !!C && C.gid === g.id;
    const fs = ok ? `height:${C.H}px;--B:${C.B}px;--cs:${done ? C.csD || 1 : C.cs};` : '',
      hd = WordSearchLayout.head(),
      cv = colVars();
    ui.g.wscHead = hd;
    ui.g.wscCols = cv;
    /* the class never changes (the shell reads it for the bar colour); state goes in data attributes */
    return (ui.g.wscHtml = `${hd}<div class="wgw ws wsc" data-gid="${g.id}" data-st="${st}"${done && ok && !C.csD ? ' data-nc="1"' : ''} style="${fs}${cv}">${hud}<div class="wsarea">${board}</div><div class="wstray">${tray}</div></div>`);
  }
  WordSearchLayout.colVars = colVars;
  /* the shared game bar; the "here" word gets its own element so narrow phones can hide it (it was 0 px text) */
  WordSearchLayout.head = () => head('Word Search').replace('</i>here</span>', '</i><b>here</b></span>');
  /* who owns what on screen, which letters are tinted, which finds are new since the last look */
  function scan(g) {
    const n = g.n,
      own = wsOwn(g),
      tint = {};
    g.words.forEach(p => {
      const f = own[p.w];
      if (!f) return;
      for (let i = 0; i < p.w.length; i++) {
        const id = (p.r + p.dr * i) * n + p.c + p.dc * i;
        if (!tint[id]) tint[id] = f;
      }
    });
    const seen = ui.g.seen || (ui.g.seen = {}),
      init = ui.g.seenInit;
    ui.g.fresh = [];
    for (const p of g.words) {
      const f = own[p.w];
      if (!f) continue;
      const prev = seen[p.w];
      seen[p.w] = f;
      if (init && prev !== f) ui.g.fresh.push({ p, f, prev });
    }
    ui.g.seenInit = true;
    ui.g.wscTint = tint;
    return { own, tint };
  }
  WordSearchLayout.scan = scan;
  WordSearchLayout.stOf = g => {
    const speed = g.mode === 'speed',
      mt = (g.times || {})[me] || {},
      gated = !!(WordSearchStart.gated && WordSearchStart.gated(g)),
      at = gated ? wsGoAt(g) : 0;
    return g.status === 'done'
      ? 'done'
      : speed && !mt.start
        ? 'spre'
        : gated && !at
          ? 'ready'
          : gated && now() < at
            ? 'cd'
            : 'play';
  };
  WordSearchLayout.activeOf = g =>
    g.status === 'active' && !(g.mode === 'speed' && ((g.times || {})[me] || {}).end) && !wsOver(g);
  WordSearchLayout.lineAttrs = p => ({
    x1: String(p.c + 0.5),
    y1: String(p.r + 0.5),
    x2: String(p.c + p.dc * (p.w.length - 1) + 0.5 + (p.w.length === 1 ? 0.001 : 0)),
    y2: String(p.r + p.dr * (p.w.length - 1) + 0.5),
  });
  WordSearchLayout.baseOf = (g, own) => {
    let firstTip = false;
    try {
      firstTip = WordSearchLayout.activeOf(g) && !Object.keys(own).length && !Saved.get('gn2-ws-guide');
    } catch (e) {
      report(e);
    }
    if (firstTip) return 'Drag across a word';
    if (g.mode === 'speed') return `${Object.keys(own).length} of ${g.words.length} found`;
    const c = wsCountsView(g);
    return `${c.p1 + c.p2} of ${g.words.length} found`;
  };

  /* the HUD while the grid is up: scores, sub-labels and the middle (status capsule, clock or progress, Hint). */
  function playHud(g, own) {
    const speed = g.mode === 'speed',
      op = other(me),
      total = g.words.length,
      t = g.times || {},
      mt = t[me] || {},
      ot = t[op] || {},
      active = WordSearchLayout.activeOf(g);
    const hintBtn = active
      ? `<button class="wshint" data-act="ws-hint" aria-label="Hint">${BULB}<span>Hint</span></button>`
      : '';
    const om = ui.g.oppMsg && ui.g.oppMsg.until > now() ? ui.g.oppMsg : null,
      base = WordSearchLayout.baseOf(g, own);
    const cap = `<span class="wsmid${om ? ' ' + om.cls : ''}" id="ws-mid" data-base="${base}"${om ? ` style="animation-delay:-${Math.min(300, now() - om.t0)}ms"` : ''}>${om ? om.html : base}</span>`;
    if (speed) {
      const mine = Object.keys(own).length,
        oc = Object.keys((g.sf || {})[op] || {}).length;
      return {
        base,
        sc: { [me]: mine, [op]: oc },
        sub: {
          [me]: mt.end ? durOf(mt) : `of ${total}`,
          [op]: ot.end ? durOf(ot) : ot.start ? 'playing' : 'not started',
        },
        mid:
          cap +
          `<div class="wsmidrow"><span class="wgcap timer" id="ws-timer" data-start="${mt.start}">${fmt(now() - mt.start)}</span>${hintBtn}</div>`,
      };
    }
    const c = wsCountsView(g),
      pw = { [me]: `${(c[me] / total) * 100}%`, [op]: `${(c[op] / total) * 100}%` };
    return {
      base,
      sc: c,
      sub: { p1: '', p2: '' },
      pw,
      mid:
        cap +
        `<div class="wsmidrow">${wsTimed(g) ? wsRing(g) : `<div class="prog"><i class="${me}" style="width:${pw[me]}"></i><i class="${op}" style="width:${pw[op]}"></i></div>`}${hintBtn}</div>`,
    };
  }
  WordSearchLayout.playHud = playHud;
  function doneMid(g) {
    const w = g.winner,
      op = other(me),
      cap = `<span class="wgcap res ${w === 'tie' ? 'tie' : w === me ? 'win' : 'lose'}">${w === 'tie' ? 'It’s a tie!' : w === me ? 'You won!' : nm(w) + ' won!'}</span>`;
    if (g.mode === 'speed') return cap + `<span class="wsmeta"></span>`;
    const c = wsCountsView(g);
    return (
      cap +
      `<span class="wsmeta">${g.resigned ? (g.resigned === me ? 'You' : nm(g.resigned)) + ' resigned' : c[me] + ' to ' + c[op]}</span>`
    );
  }
  WordSearchLayout.doneMid = doneMid;
  const screenOf = g => {
    const n = g.n,
      speed = g.mode === 'speed',
      done = g.status === 'done',
      op = other(me),
      total = g.words.length;
    const t = g.times || {},
      mt = t[me] || {},
      ot = t[op] || {};
    const gated = !!(WordSearchStart.gated && WordSearchStart.gated(g)),
      at = gated ? wsGoAt(g) : 0;
    const st = WordSearchLayout.stOf(g);
    const hudOf = (a, mid, b) => `<div class="wghud">${a}<div class="wgmid">${mid}</div>${b}</div>`;
    /* before the start: the real grid is in the page already, under an opaque cover */
    if (st === 'ready' || st === 'cd' || st === 'spre') {
      let hud, over;
      if (st === 'spre') {
        hud = hudOf(
          av(me, 0, ''),
          `<span class="wgcap go">Speed round</span><span class="wsmeta">${metaOf(g)}</span>`,
          av(op, ot.end ? durOf(ot) : '0', ot.end ? 'finished' : ot.start ? 'playing' : 'not started'),
        );
        over = `<div class="wsover"><h3>Speed round</h3>${vsRow(g, p => (p === me ? { on: false, t: 'Not started' } : ot.end ? { on: true, t: durOf(ot) } : { on: false, t: ot.start ? 'Playing now' : 'Not started' }))}<button class="btn wgbtn" data-act="ws-go">Start my clock</button></div>`;
      } else if (st === 'ready') {
        const r = g.ready || {},
          timed = g.timer > 0;
        hud = hudOf(
          av(me, 0, r[me] ? 'ready' : ''),
          `<span class="wgcap go">${timed ? '3-MINUTE RACE' : 'RACE'}</span><span class="wsmeta">${metaOf(g)}</span>`,
          av(op, 0, r[op] ? 'ready' : ''),
        );
        const btn = r[me]
          ? `<p class="wswait">Waiting for ${nm(op)}<i class="wsdots" aria-hidden="true"><i></i><i></i><i></i></i></p><button class="btn ghost wsany" data-act="ws-clock">Start without ${nm(op)}</button>`
          : `<button class="btn wgbtn" data-act="ws-ready">I’m ready</button>`;
        over = `<div class="wsover"><h3>${total} hidden words</h3>${vsRow(g, p => (r[p] ? { on: true, t: 'Ready' } : { on: false, t: 'Not yet' }))}${btn}</div>`;
      } else {
        const left = at - now(),
          k = left > 3000 ? '' : String(Math.max(1, Math.ceil(left / 1000)));
        hud = hudOf(
          av(me, 0, ''),
          `<span class="wgcap go">Get ready</span><span class="wsmeta">${metaOf(g)}</span>`,
          av(op, 0, ''),
        );
        over = `<div class="wscd wscd2"><b id="ws-cd2" data-at="${at}" data-k="${k}">${k}</b><span>${total} words · ${g.timer > 0 ? '3 minutes' : 'no time limit'}</span></div>`;
      }
      return sceneHtml(
        g,
        st,
        hud,
        boardHtml(g, { pre: 1, cells: plainCells(g), over }),
        chipsHtml(g, {}, 'blank'),
        false,
      );
    }
    /* the grid (playing, finished my Speed copy, time up, done) */
    /* the board that waited under the cover becomes the live board: same nodes, only the cover goes */
    const pb = document.getElementById('ws-bpre');
    if (pb && pb.closest('#view')) {
      pb.id = 'ws-board';
      const pc = document.getElementById('ws-pre');
      if (pc) pc.id = 'ws-grid';
    }
    const { own, tint } = scan(g),
      active = !done && !(speed && mt.end) && !wsOver(g);
    const H = playHud(g, own);
    let mid = H.mid;
    if (done) mid = doneMid(g);
    else if (speed && mt.end)
      mid = `<span class="wgcap">${ot.end ? 'Finished' : 'Waiting for ' + nm(op) + '...'}</span><span class="wsmeta"></span>`;
    const hud = hudOf(av(me, H.sc[me], H.sub[me]), mid, av(op, H.sc[op], H.sub[op]));
    let cells = '';
    for (let i = 0; i < n * n; i++)
      cells += `<span class="cell${tint[i] ? ' f' + tint[i] : ''}" data-i="${i}">${g.letters[i] === 'Q' ? '<i class="wsq">Q</i>' : g.letters[i]}</span>`;
    const ln = (p, cls) => {
      const a = WordSearchLayout.lineAttrs(p);
      return `<line class="hl ${cls}" data-w="${p.w}" x1="${a.x1}" y1="${a.y1}" x2="${a.x2}" y2="${a.y2}"/>`;
    };
    const lines = g.words
      .map(p => {
        const f = own[p.w];
        return f ? ln(p, f) : done && !speed ? ln(p, 'gone') : '';
      })
      .join('');
    const st0 = active ? ui.g.wsStart : null;
    if (!active) ui.g.wsStart = null;
    let foot = '';
    if (done) {
      const r = wgRematchOf(g);
      const main = !r
        ? `<button class="btn wgbtn" data-act="ws-again">Play again</button>`
        : r.by === me
          ? `<button class="btn wgbtn" data-act="open" data-id="${r.id}">Open next game</button>`
          : `<button class="btn wgbtn wgjoin" data-act="open" data-id="${r.id}">Join next game</button>`;
      foot = `<div class="row wgrow">${main}</div>`;
    }
    return sceneHtml(
      g,
      done ? 'done' : 'play',
      hud,
      boardHtml(g, { lines, cells, st0 }),
      chipsHtml(g, own, done && !speed ? 'gone' : '') + foot,
      done,
    );
  };
  G.ws.view = g => {
    WordSearchStart.settleFit(g);
    return wsFinishHtml(g, screenOf(g));
  };

  /* fit: measured once per game and screen size; after that the view writes the numbers itself */
  try {
    delete LAYOUT.ws;
  } catch (e) {
    report(e);
  }
  const SIZES = [1.7, 1.6, 1.5, 1.4, 1.3, 1.2, 1.1, 1],
    FOOT = 46,
    TPAD = 12;
  /* what the screen gives (same for every game at one screen size): measured once, then a new game's fit is arithmetic */
  const GEO = {};
  let mcv = null;
  const geoKey = () => ui.vpKey + '|' + ((document.fonts && document.fonts.status) || '');
  const fitKey = g => [geoKey(), g.id, g.words.length].join('|');
  function chipW(g, geo) {
    if (!mcv) mcv = document.createElement('canvas').getContext('2d');
    mcv.font = geo.font;
    return g.words.map(
      p =>
        mcv.measureText(window.WordSearchTimings ? WordSearchTimings.disp(p.w, g) : p.w).width +
        geo.ls * (window.WordSearchTimings ? WordSearchTimings.disp(p.w, g) : p.w).length +
        geo.padX,
    );
  }
  /* chips wrap the same way at every size (everything in a chip scales with cs), so the height at a size is arithmetic */
  function calc(geo, cw) {
    const RH = geo.rh || 25,
      RG = geo.rg || 5,
      CG = geo.cg || 5;
    const hAt = s => {
      let rows = 1,
        x = 0;
      const gp = CG * s;
      for (const c of cw) {
        const wd = c * s + 0.6;
        if (x > 0 && x + gp + wd > geo.ulW) {
          rows++;
          x = wd;
        } else x += (x > 0 ? gp : 0) + wd;
      }
      return Math.ceil(rows * RH * s + (rows - 1) * RG * s);
    };
    const h1 = hAt(1),
      B = Math.max(150, Math.floor(Math.min(geo.W, geo.H - geo.fixed - Math.max(h1, FOOT - 6) - TPAD))),
      inner = geo.H - geo.fixed - B - TPAD;
    let csP = 1,
      csD = 0;
    for (const s of SIZES) {
      if (s === 1 || hAt(s) <= inner) {
        csP = s;
        break;
      }
    }
    for (const s of SIZES) {
      if (s > csP) continue;
      if (hAt(s) <= inner - FOOT) {
        csD = s;
        break;
      }
    }
    return { H: geo.H, B, cs: csP, csD, inner };
  }
  /* the view asks for the fit before it writes the scene: no layout read when the screen is already known */
  function ensureFit(g) {
    const key = fitKey(g),
      C0 = ui.g.wscFit;
    if (C0 && C0.key === key) return C0;
    const geo = GEO[geoKey()];
    if (!geo || geo.bad) return C0 && C0.gid === g.id ? C0 : null;
    try {
      const C = calc(geo, chipW(g, geo));
      C.key = key;
      C.gid = g.id;
      C.est = 1;
      WordSearchLayout.ests = (WordSearchLayout.ests || 0) + 1;
      return (ui.g.wscFit = C);
    } catch (_) {
      return null;
    }
  }
  plainWsFit = function () {
    const g = cur();
    if (!g || g.type !== 'ws') return;
    const key = fitKey(g),
      C0 = ui.g.wscFit;
    if (C0 && C0.key === key) {
      /* an arithmetic fit is checked against the page once, later, in a task of its own */
      if (C0.est && !C0.chk) {
        C0.chk = 1;
        setTimeout(() => {
          const g2 = cur(),
            w = document.querySelector('#view .wgw.ws.wsc'),
            ul = w && w.querySelector('#ws-chips'),
            tr = w && w.querySelector('.wstray');
          if (!g2 || g2.id !== g.id || !ul || !tr || ui.g.wscFit !== C0 || drag) return;
          if (
            (ul.offsetHeight && ul.offsetHeight > tr.clientHeight - TPAD + 1 + (g2.status === 'done' ? -FOOT : 0)) ||
            tr.getBoundingClientRect().bottom >
              w.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(w).paddingBottom) || 0) + 1
          ) {
            const k = geoKey();
            if (GEO[k]) GEO[k].bad = 1;
            ui.g.wscFit = null;
            WordSearchLayout.estBad = (WordSearchLayout.estBad || 0) + 1;
            render();
          }
        }, 420);
      }
      return;
    }
    const w = document.querySelector('#view .wgw.ws.wsc');
    if (!w) return;
    const hud = w.querySelector('.wghud'),
      ul = w.querySelector('#ws-chips');
    if (!hud || !ul || !ul.children.length) return;
    const vp = String(ui.vpKey || '')
        .split('x')
        .map(Number),
      vh = Math.floor(Math.min(vp[1] || innerHeight, vp[2] || vp[1] || innerHeight));
    w.removeAttribute('data-nc');
    w.style.setProperty('--cs', 1);
    /* one layout: where the scene starts, how wide every chip is at size 1 */
    const top = w.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    const H = Math.max(320, Math.floor(vh - top - pb)),
      cs = getComputedStyle(w),
      pT = parseFloat(cs.paddingTop) || 0,
      pB = parseFloat(cs.paddingBottom) || 0,
      pL = parseFloat(cs.paddingLeft) || 0,
      pR = parseFloat(cs.paddingRight) || 0,
      gap = parseFloat(cs.rowGap) || 8;
    const li0 = ul.children[0],
      ls0 = getComputedStyle(li0);
    const geo = {
      H,
      W: w.clientWidth - pL - pR,
      fixed: pT + hud.offsetHeight + gap + gap + pB,
      ulW: ul.clientWidth,
      font: `${ls0.fontWeight} ${ls0.fontSize} ${ls0.fontFamily}`,
      rh: li0.offsetHeight || 25,
      rg: parseFloat(getComputedStyle(ul).rowGap) || 5,
      cg: parseFloat(getComputedStyle(ul).columnGap) || 5,
      ls: parseFloat(ls0.letterSpacing) || 0,
      padX: (parseFloat(ls0.paddingLeft) || 0) + (parseFloat(ls0.paddingRight) || 0),
    };
    const cw = [...ul.children].map(li => li.getBoundingClientRect().width);
    try {
      const est = chipW(g, geo);
      if (est.some((e, i) => Math.abs(e - cw[i]) > 1.2)) geo.bad = 1;
    } catch (_) {
      geo.bad = 1;
    }
    GEO[geoKey()] = geo;
    const C = calc(geo, cw),
      done = g.status === 'done';
    w.style.height = H + 'px';
    w.style.setProperty('--B', C.B + 'px');
    w.style.setProperty('--cs', C.cs);
    /* check the arithmetic against the real thing once (a second layout, only when the screen is first measured) */
    if (C.cs > 1 && ul.offsetHeight > C.inner + 1) {
      C.cs = SIZES[Math.min(SIZES.length - 1, SIZES.indexOf(C.cs) + 1)];
      if (C.csD > C.cs) C.csD = C.cs;
    }
    C.key = key;
    C.gid = g.id;
    ui.g.wscFit = C;
    w.style.setProperty('--cs', done ? C.csD || 1 : C.cs);
    if (done && !C.csD) w.setAttribute('data-nc', '1');
    /*
     * the diff render remembers the last style string the view wrote; these numbers were set behind
     * its back, so make it write the next one
     */
    w.__vs = null;
    WordSearchLayout.fits = (WordSearchLayout.fits || 0) + 1;
  };

  /*
   * a reload straight into a game renders before the style sheets at the end of the page exist:
   * measure and tint again once they do
   */
  addEventListener('load', () => {
    for (const k in GEO) delete GEO[k];
    gbarTint.__m = null;
    const g = cur();
    if (g && g.type === 'ws' && document.querySelector('#view .wgw.ws')) {
      ui.g.wscFit = null;
      ui.g.wscHtml = null;
      WordSearchLayout.force = 1;
      render();
    }
  });

  /* start sheet: sticker cards, an X instead of the Cancel bar */
  const IC_RACE =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-9 24 24)"><path d="M12 6v37" stroke="#1B1B1F" stroke-width="4.5" stroke-linecap="round"/><path d="M13.5 8.5h29v20h-29z" fill="#fff" stroke="#1B1B1F" stroke-width="3" stroke-linejoin="round"/><path d="M13.5 8.5h9.7v6.7h-9.7zM32.8 8.5h9.7v6.7h-9.7zM23.2 15.2h9.6v6.6h-9.6zM13.5 21.8h9.7v6.7h-9.7zM32.8 21.8h9.7v6.7h-9.7z" fill="#1B1B1F"/></g></svg>';
  const IC_SPEED =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M19.5 4.5h9v6h-9z" fill="#FF5A5A" stroke="#1B1B1F" stroke-width="3" stroke-linejoin="round"/><path d="M36.5 13.5l3.5-3.5" stroke="#1B1B1F" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="28" r="15.5" fill="#fff" stroke="#1B1B1F" stroke-width="3"/><path d="M24 28V16.5A11.5 11.5 0 0 1 34.6 23.5z" fill="#FF5A5A"/><path d="M24 28V17.5M24 28l7.5-3.6" stroke="#1B1B1F" stroke-width="3" stroke-linecap="round"/><path d="M13.5 24a11 11 0 0 1 5-8" fill="none" stroke="#BFE9FF" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const card = (v, ic, title, note, tag) =>
    `<button class="wsmode ${v}" data-act="ws-play" data-v="${v}"><i class="wsmi">${ic}</i><b>${title}</b><span>${note}</span>${tag ? `<em>${tag}</em>` : ''}</button>`;
  /* what a level means for your own words */
  const OWN_WORDS = {
    easy: 'Your words, across and down only.',
    med: 'Your words, with diagonals.',
    hard: 'Your words, across, down and diagonal.',
    expert: 'Your words, with fake starts.',
  };
  G.ws.modal = function () {
    const o = ui.opt.ws;
    if (!o.init) {
      o.init = 1;
      o.theme = 'auto';
      o.diff = 'med';
    }
    if (!WS_DIFF[o.diff]) o.diff = 'med';
    if (o.theme !== 'auto' && !WS_THEMES[o.theme]) o.theme = 'auto';
    if (wsLocked(o.theme)) o.theme = 'auto';
    const opt = (v, l) =>
      `<option value="${v}"${o.theme === v ? ' selected' : ''}>${wsLocked(v) ? '🔒 ' : ''}${esc(l)}${wsLocked(v) ? ' (Shop)' : ''}</option>`;
    const sel = `<select id="ws-theme" class="wssel" data-opt="ws.theme" aria-label="Theme">${opt('auto', 'Surprise me')}${WS_GROUPS.map(
      ([gname, t]) =>
        `<optgroup label="${esc(gname)}">${Object.entries(t)
          .map(([k, [l]]) => opt(k, l))
          .join('')}</optgroup>`,
    ).join('')}<optgroup label="Your words">${opt('custom', 'Write your own')}</optgroup></select>`;
    setTimeout(() => {
      const el = document.getElementById('ws-theme');
      if (el && !el.dataset.on) {
        el.dataset.on = 1;
        el.addEventListener('change', () => {
          if (wsLocked(el.value)) {
            el.value = 'auto';
            ui.opt.ws.theme = 'auto';
            try {
              window.Wallet && Wallet.shopOpen && Wallet.shopOpen();
            } catch (e) {
              report(e);
            }
            return;
          }
          ui.opt.ws.theme = el.value;
          if ((el.value === 'custom') !== ui.wsCustomShown) renderModal();
        });
      }
      WordSearchStart.cnote && WordSearchStart.cnote();
    }, 0);
    ui.wsCustomShown = o.theme === 'custom';
    return `<div class="wsxh"><h2>Word Search</h2><button class="wsx" data-act="close" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>
    <div class="field"><span class="lbl">Theme</span><div class="wsselw">${sel}<i aria-hidden="true">▾</i></div></div>
    ${o.theme === 'custom' ? `<label class="f"><span>Words to hide, separated by commas</span><textarea id="ws-custom" data-opt="ws.custom" placeholder="tacos, beach, movie night" autocapitalize="off" autocorrect="off" spellcheck="false">${esc(o.custom)}</textarea></label><p class="wscnote" id="ws-cnote" aria-live="polite"></p>` : ''}
    <div class="field"><span class="lbl">Difficulty</span>${optChips(
      'ws',
      'diff',
      Object.entries(WS_DIFF).map(([k, s]) => [k, s.label]),
      o.diff,
    )}<p class="sub wsdnote">${o.theme === 'custom' ? OWN_WORDS[o.diff] : WS_DIFF[o.diff].note}</p></div>
    <div class="field"><span class="lbl">Timer (Race only)</span>${optChips(
      'ws',
      'timer',
      Object.entries(WS_TIMERS).map(([k, s]) => [k, s.label]),
      o.timer,
    )}</div>
    <div class="field wsmf"><span class="lbl">Tap one to play</span><div class="wsmodes">${card('race', IC_RACE, 'Race', 'Same grid, live. Most words wins.', o.timer === '3' ? '3 min' : 'No limit')}${card('speed', IC_SPEED, 'Speed', 'Your own copy, any time. Fastest wins.', 'Own clock')}</div></div>`;
  };
})();

/* Word Search: diff render, targeted find update, GO without a rebuild, warm-ups */
(() => {
  const WordSearchLayout = (window.WordSearchLayout = window.WordSearchLayout || {});
  const P = () => performance.now();
  G.ws.morph = true;
  const NS = 'http://www.w3.org/2000/svg';
  const scene = g => {
    const w = document.querySelector('#view>.wgw.ws.wsc');
    return w && g && w.dataset.gid === g.id ? w : null;
  };
  const nextFrame = fn => {
    let d = 0;
    const go = () => {
      if (d) return;
      d = 1;
      fn();
    };
    requestAnimationFrame(go);
    setTimeout(go, 70);
  };

  /* the shell's own bookkeeping, a little after a targeted update */
  let setT = 0;
  function settle() {
    clearTimeout(setT);
    setT = setTimeout(() => {
      try {
        pushWatch();
      } catch (e) {
        report(e);
      }
      try {
        const g = cur();
        if (g && route.screen === 'game') shellGame(g);
      } catch (e) {
        report(e);
      }
      try {
        if (route.screen === 'game') practiceHandoff();
      } catch (e) {
        report(e);
      }
      try {
        shellNotify();
      } catch (e) {
        report(e);
      }
      try {
        hereBeat();
      } catch (e) {
        report(e);
      }
      achCheck();
      netBar();
      gnBadge();
    }, 260);
  }

  function fastOk(g, w) {
    return (
      !!w &&
      w.dataset.st === 'play' &&
      g.status === 'active' &&
      WordSearchLayout.stOf(g) === 'play' &&
      WordSearchLayout.activeOf(g) &&
      !!document.getElementById('ws-mid') &&
      !!document.querySelector('#view .wshint') &&
      !!ui.g.wscFit &&
      ui.g.wscFit.gid === g.id
    );
  }
  function fast(g, w) {
    if (WordSearchLayout.colVars() !== ui.g.wscCols || WordSearchLayout.head() !== ui.g.wscHead) return false;
    const svg = w.querySelector('.ws-svg'),
      grid = document.getElementById('ws-grid'),
      chips = document.getElementById('ws-chips');
    if (!svg || !grid || !chips) return false;
    const prevT = ui.g.wscTint || {},
      { own, tint } = WordSearchLayout.scan(g),
      n = g.n;
    /* capsules, in word order */
    const have = {};
    svg.querySelectorAll('.hl[data-w]').forEach(l => {
      have[l.dataset.w] = l;
    });
    let anchor = svg.querySelector('#wsb-glow') || svg.querySelector('#ws-hint');
    for (let i = g.words.length - 1; i >= 0; i--) {
      const p = g.words[i],
        f = own[p.w],
        l = have[p.w];
      if (f) {
        if (!l) {
          const e = document.createElementNS(NS, 'line'),
            a = WordSearchLayout.lineAttrs(p);
          e.setAttribute('class', 'hl ' + f);
          e.setAttribute('data-w', p.w);
          e.setAttribute('x1', a.x1);
          e.setAttribute('y1', a.y1);
          e.setAttribute('x2', a.x2);
          e.setAttribute('y2', a.y2);
          svg.insertBefore(e, anchor);
          anchor = e;
        } else {
          if (l.getAttribute('class') !== 'hl ' + f) l.setAttribute('class', 'hl ' + f);
          anchor = l;
        }
      } else if (l) l.remove();
    }
    /* chips and letters */
    const lis = chips.children;
    for (let i = 0; i < lis.length; i++) {
      const li = lis[i],
        f = own[li.dataset.w] || '';
      if (li.className !== f) li.className = f;
    }
    const cells = grid.children,
      ids = new Set([...Object.keys(prevT), ...Object.keys(tint)]);
    ids.forEach(id => {
      if (prevT[id] !== tint[id]) {
        const c = cells[id];
        if (c) c.className = 'cell' + (tint[id] ? ' f' + tint[id] : '');
      }
    });
    /* HUD: scores, progress, the text the status capsule falls back to */
    const H = WordSearchLayout.playHud(g, own);
    for (const p of ['p1', 'p2']) {
      const a = w.querySelector(`.wgav[data-p="${p}"]`);
      if (!a) continue;
      const sc = a.querySelector('.sc'),
        sm = a.querySelector('small'),
        v = String(H.sc[p]),
        sb = String(H.sub[p] || '');
      if (sc && sc.textContent !== v) sc.textContent = v;
      if (sm && sm.textContent !== sb) sm.textContent = sb;
      if (H.pw) {
        const bar = w.querySelector('.wsmidrow .prog i.' + p);
        if (bar && bar.style.width !== H.pw[p]) bar.style.width = H.pw[p];
      }
    }
    const mid = document.getElementById('ws-mid');
    if (mid && mid.dataset.base !== H.base) {
      mid.dataset.base = H.base;
      const om = ui.g.oppMsg && ui.g.oppMsg.until > now();
      if (!om && !mid.classList.contains('wsb-pv')) {
        mid.className = 'wsmid';
        mid.textContent = H.base;
      }
    }
    /* what the view would write for the drag capsule and the tap dot (the miss animation puts its capsule back in after) */
    const dl = document.getElementById('ws-drag');
    if (dl && dl.getAttribute('visibility') !== 'hidden') dl.setAttribute('visibility', 'hidden');
    const dot = document.getElementById('ws-dot'),
      s0 = ui.g.wsStart;
    if (dot) {
      if (s0 != null) {
        dot.setAttribute('cx', (s0 % n) + 0.5);
        dot.setAttribute('cy', Math.floor(s0 / n) + 0.5);
        dot.setAttribute('visibility', 'visible');
      } else if (dot.getAttribute('visibility') !== 'hidden') dot.setAttribute('visibility', 'hidden');
    }
    WordSearchLayout.fastN = (WordSearchLayout.fastN || 0) + 1;
    G.ws.after(g);
    settle();
    return true;
  }

  /* the start: lift the cover off the grid that is already there */
  function lift(g, w) {
    const pb = document.getElementById('ws-bpre'),
      pc = document.getElementById('ws-pre');
    if (!pb || !pc || !w.contains(pb)) return false;
    if (
      !WordSearchLayout.activeOf(g) ||
      WordSearchLayout.colVars() !== ui.g.wscCols ||
      WordSearchLayout.head() !== ui.g.wscHead
    )
      return false;
    if (Object.keys(wsOwn(g)).length) return false; /* words already found (I came late): build the real view */
    const { own } = WordSearchLayout.scan(g),
      H = WordSearchLayout.playHud(g, own),
      midEl = w.querySelector('.wgmid'),
      chips = document.getElementById('ws-chips');
    if (!midEl || !chips) return false;
    pb.id = 'ws-board';
    pc.id = 'ws-grid';
    pb.classList.remove('pre');
    for (const e of [...pb.children]) if (!e.classList.contains('ws-paper')) e.remove();
    if (midEl.__hMid != null && midEl.querySelector('#ws-mid') && window.morphInto) {
      try {
        if (midEl.__hMid !== H.mid) window.morphInto(midEl, H.mid);
      } catch (_) {
        midEl.innerHTML = H.mid;
      }
    } else midEl.innerHTML = H.mid;
    midEl.__hMid = null;
    for (const p of ['p1', 'p2']) {
      const a = w.querySelector(`.wgav[data-p="${p}"]`);
      if (!a) continue;
      const sc = a.querySelector('.sc'),
        sm = a.querySelector('small'),
        v = String(H.sc[p]),
        sb = String(H.sub[p] || '');
      if (sc && sc.textContent !== v) sc.textContent = v;
      if (sm && sm.textContent !== sb) sm.textContent = sb;
    }
    if (!(window.WordSearchHud && WordSearchHud.split && WordSearchHud.chips && WordSearchHud.chips(g, chips))) {
      chips.classList.remove('blank');
      chips.removeAttribute('aria-hidden');
    }
    w.dataset.st = 'play';
    WordSearchLayout.liftN = (WordSearchLayout.liftN || 0) + 1;
    G.ws.after(g);
    settle();
    return true;
  }

  /* the end: the result capsule lands first; the tray (buttons, smaller chips) and the shell follow in the next frame */
  function endHud(g, w) {
    const midEl = w.querySelector('.wgmid');
    if (!midEl || !WordSearchLayout.doneMid) return false;
    const { own } = WordSearchLayout.scan(g);
    midEl.innerHTML = WordSearchLayout.doneMid(g);
    const H = WordSearchLayout.playHud(g, own);
    for (const p of ['p1', 'p2']) {
      const sc = w.querySelector(`.wgav[data-p="${p}"] .sc`),
        v = String(H.sc[p]);
      if (sc && sc.textContent !== v) sc.textContent = v;
    }
    w.dataset.st = 'done1';
    ui.g.wscHtml = null;
    WordSearchLayout.endN = (WordSearchLayout.endN || 0) + 1;
    G.ws.after(g);
    return true;
  }

  /* render: at most one Word Search render per frame; finds wait one frame */

  let ran = 0,
    pend = 0;
  const later = () => {
    if (pend) return;
    pend = 1;
    nextFrame(() => {
      pend = 0;
      flush();
    });
  };
  function full() {
    ran = 1;
    nextFrame(() => {
      ran = 0;
    });
    return render0();
  }
  function swapPrep() {
    /* a new Word Search game on the same scene: no slide, the scene is patched to the new game */
    const v = document.getElementById('view'),
      w = v && v.querySelector(':scope>.wgw.ws.wsc');
    const id = WordSearchLayout.swap;
    WordSearchLayout.swap = null;
    if (!w || route.screen !== 'game' || route.id !== id) return;
    ui.enter = false;
    ui.navDir = 0;
    v.__mg = id;
    const b = document.getElementById('ws-board'),
      c = document.getElementById('ws-grid');
    if (b) {
      b.id = 'ws-bpre';
    }
    if (c) {
      c.id = 'ws-pre';
    }
  }
  let rsz = 0;
  const onRsz = () => {
    rsz = 1;
  };
  addEventListener('resize', onRsz);
  addEventListener('orientationchange', onRsz);
  if (window.visualViewport) visualViewport.addEventListener('resize', onRsz);
  function decide(sync) {
    if (WordSearchLayout.swap) {
      try {
        swapPrep();
      } catch (e) {
        report(e);
      }
      return full();
    }
    let g = null;
    try {
      g = route.screen === 'game' && me ? cur() : null;
    } catch (e) {
      report(e);
    }
    if (!g || g.type !== 'ws' || drag || ui.enter || ui.navDir) return render0();
    const w = scene(g);
    if (!w) return render0();
    /* a real resize is always a full render (the fit is made again) */
    if (rsz || WordSearchLayout.force) {
      rsz = 0;
      WordSearchLayout.force = 0;
      return full();
    }
    const live = w.dataset.st,
      next = WordSearchLayout.stOf(g);
    if (live === 'play' && next === 'play' && fastOk(g, w)) {
      if (sync && ran) {
        later();
        return;
      }
      ran = 1;
      nextFrame(() => {
        ran = 0;
      });
      try {
        if (fast(g, w)) return;
      } catch (e) {
        report(e);
      }
      return render0();
    }
    if (sync && ran) {
      later();
      return;
    }
    if (live === 'play' && next === 'done') {
      ran = 1;
      nextFrame(() => {
        ran = 0;
      });
      try {
        if (endHud(g, w)) {
          later();
          return;
        }
      } catch (e) {
        report(e);
      }
      return render0();
    }
    if (next === 'play' && (live === 'cd' || live === 'spre' || live === 'ready')) {
      ran = 1;
      nextFrame(() => {
        ran = 0;
      });
      try {
        if (window.WordSearchHud && WordSearchHud.lift ? WordSearchHud.lift(g, w, lift) : lift(g, w)) return;
      } catch (e) {
        report(e);
      }
      return render0();
    }
    /*
     * nothing on screen would change (a write that does not show, the other phone's echo): skip the
     * compare, keep the bookkeeping
     */
    if (live === next && ui.g.wscHtml && ui.g.wscFit && ui.g.wscFit.gid === g.id) {
      try {
        const prev = ui.g.wscHtml;
        if (G.ws.view(g) === prev) {
          ran = 1;
          nextFrame(() => {
            ran = 0;
          });
          WordSearchLayout.sameN = (WordSearchLayout.sameN || 0) + 1;
          G.ws.after(g);
          try {
            CH.resultMoment(g);
          } catch (e) {
            report(e);
          }
          settle();
          return;
        }
      } catch (e) {
        report(e);
      }
    }
    return full();
  }
  function flush() {
    if (drag) {
      ui.needRender = true;
      return;
    }
    return decide(false);
  }
  const render0 = instead(render, function () {
    return decide(true);
  });

  around(go, (next, ...args) => {
    const [id] = args;
    let c = null,
      fromWs = false;
    try {
      c = cur();
      fromWs =
        route.screen === 'game' &&
        !!c &&
        c.type === 'ws' &&
        c.id !== id &&
        !drag &&
        !!document.querySelector('#view>.wgw.ws.wsc');
    } catch (e) {
      report(e);
    }
    if (!fromWs || WordSearchLayout.swapGo === id) {
      WordSearchLayout.swap = fromWs && WordSearchLayout.swapGo === id ? id : null;
      WordSearchLayout.swapGo = null;
      try {
        return next(...args);
      } finally {
        WordSearchLayout.swap = null;
      }
    }
    /* from one Word Search game to the next: wait until the new game is in the list (its first snapshot may still be on
     the way), then swap in the next frame, so the tap frame only carries the tap */
    if (WordSearchLayout.wait && WordSearchLayout.wait.id === id) return;
    const old = c.id,
      t0 = P();
    WordSearchLayout.wait = { id, old };
    const poll = () => {
      const w = WordSearchLayout.wait;
      if (!w || w.id !== id) return;
      const g2 = games.find(x => x.id === id);
      if (!g2 && P() - t0 < 2500) {
        setTimeout(poll, 8);
        return;
      }
      nextFrame(() => {
        if (WordSearchLayout.wait !== w) return;
        WordSearchLayout.wait = null;
        if (!(route.screen === 'game' && route.id === old)) return;
        try {
          const og = games.find(x => x.id === old);
          if (g2 && g2.type === 'ws' && og && g2.rematchOf === old && g2.by === me && !(og.rematch && og.rematch.id))
            store.update(old, { rematch: { id, by: me } });
        } catch (e) {
          report(e);
        }
        if (g2 && g2.type === 'ws') WordSearchLayout.swapGo = id;
        go(id);
      });
    };
    poll();
  });

  /* after: my own capsule settles from the drag capsule's full strength; warm-up once */
  wsOnDraw((g, fresh) => {
    for (const { p, f, prev } of fresh) {
      if (f !== me || prev || GN_RM) continue;
      const ln = document.querySelector(`#ws-board .hl[data-w="${p.w}"]`);
      if (ln && ln.animate && !ln.__wscO) {
        ln.__wscO = 1;
        const an = ln.animate([{ strokeOpacity: 1 }, { strokeOpacity: 1, offset: 0.3 }, { strokeOpacity: 0.4 }], {
          duration: 300,
          easing: 'ease-out',
        });
        an.__wsb = 1;
      }
    }
  });
  wsOnDraw(() => {
    warmSoon();
  });

  /* warm-up: first paints happen before play, not in the first drag / first find / GO */
  let warmed = 0;
  function warmSoon() {
    if (warmed) return;
    warmed = 1;
    setTimeout(warm, 1700);
  }
  function warm() {
    try {
      const w = document.querySelector('#view>.wgw.ws.wsc');
      if (!w || drag) {
        warmed = 0;
        return;
      }
      if (window.WordSearchFaces && WordSearchFaces.quiet && !WordSearchFaces.quiet()) {
        setTimeout(warm, 350);
        return;
      }
      const d = document.createElement('div');
      d.className = 'wscwarm gnkeep';
      d.setAttribute('aria-hidden', 'true');
      d.innerHTML = `<svg class="ws-svg" viewBox="0 0 8 4" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:240px;height:120px"><line class="hl drag" x1=".5" y1=".5" x2="3.5" y2=".5"/><line class="hl p1" x1=".5" y1="1.5" x2="3.5" y2="1.5"/><line class="hl p2" x1=".5" y1="2.5" x2="3.5" y2="2.5"/><line class="hl" stroke="#FF9C8C" x1="4.5" y1=".5" x2="7.5" y2="1.5"/><line class="hl gone" x1="4.5" y1="2.5" x2="7.5" y2="3.5"/><circle class="wsb-glow" r=".46" cx="5" cy="3" style="opacity:.5"/><circle class="hl-hint" r=".46" cx="5" cy="3"/><circle class="hl-dot" r=".43" cx="7" cy="3"/></svg>
<div class="ws-board" style="--n:4;position:absolute!important;left:0;top:124px;width:120px!important;height:40px"><span class="cell" style="position:absolute;left:4px;top:4px;width:30px;height:30px;font-size:20px;line-height:30px">A</span><span class="cell fp1" style="position:absolute;left:40px;top:4px;width:30px;height:30px;font-size:20px;line-height:30px">B</span><span class="cell fp2" style="position:absolute;left:76px;top:4px;width:30px;height:30px;font-size:20px;line-height:30px">C</span></div>
<span class="wsmid wscw-pv" style="position:absolute;left:4px;top:170px">ABC</span><span class="wsmid wscw-pv hit" style="position:absolute;left:84px;top:170px"><b>ABC</b></span><span class="wsmid wscw-bad" style="position:absolute;left:164px;top:170px">ABC</span>
<span class="wsmid opp p1" style="position:absolute;left:4px;top:206px">A found <b>ABC</b></span><span class="wsmid opp p2" style="position:absolute;left:124px;top:206px">A found <b>ABC</b></span>
<ul class="words wschips" style="position:absolute;left:0;top:244px;width:240px"><li class="p1"><span>ABC</span></li><li class="p2"><span>ABC</span></li><li class="gone"><span>ABC</span></li><li><span>ABC</span></li></ul>
<div class="wscw-cd" style="position:absolute;left:0;top:280px;width:240px;height:130px"><b>3</b><b>2</b><b>1</b></div>
<div class="wscw-go" style="position:absolute;left:0;top:410px;width:240px;height:110px"><b>GO!</b></div>
<span class="wgcap res win" style="position:absolute;left:0;top:524px;animation:none">YOU WON! TIE GAME</span><span class="wgcap res lose" style="position:absolute;left:0;top:560px;animation:none">${nm(other(me))} won</span>
<div class="wstray" style="position:absolute;left:0;top:598px;width:240px;height:56px"><div class="row wgrow"><button class="btn wgbtn" tabindex="-1">Play again</button></div></div>
<ul class="words wschips" style="position:absolute;left:0;top:656px;width:240px;--cs:${(ui.g.wscFit && ui.g.wscFit.csD) || 1}"><li class="p1"><span>ABCDEFGHIJKLM</span></li><li class="p2"><span>NOPQRSTUVWXYZ</span></li><li class="gone"><span>ABCDEFGHIJKLM</span></li><li class="gone"><span>NOPQRSTUVWXYZ</span></li></ul>
<i class="gnspk" style="left:200px;top:140px;--dx:6px;--dy:6px;--c:#FFD60A;position:absolute"></i>`;
      w.appendChild(d);
      /* the same kinds of animation the game runs (each makes its own layer the first time) */
      nextFrame(() => {
        try {
          const q = s => d.querySelector(s),
            A = (el, k, ms) => {
              if (el && el.animate) el.animate(k, { duration: ms || 200, easing: 'ease-out' });
            };
          A(q('.cell'), [{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], 160);
          A(
            q('.hl.drag'),
            [
              { stroke: '#FF9C8C', opacity: 1, transform: 'translate(0px,0px)' },
              { transform: 'translate(.2px,0px)' },
              { stroke: '#FF9C8C', opacity: 0, transform: 'translate(0px,0px)' },
            ],
            260,
          );
          A(
            q('.hl.p1'),
            [
              { stroke: 'rgb(255,224,112)', strokeWidth: 0.84, strokeOpacity: 1 },
              { strokeWidth: 0.96 },
              { strokeWidth: 0.84, strokeOpacity: 0.4 },
            ],
            240,
          );
          A(q('li.p1'), [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], 240);
          A(
            q('.hl-hint'),
            [
              { opacity: 0, transform: 'scale(1.5)' },
              { opacity: 1, transform: 'scale(1)' },
              { opacity: 1, transform: 'scale(1.22)' },
            ],
            260,
          );
          A(
            q('.wsb-glow'),
            [
              { opacity: 0.1, transform: 'scale(1)' },
              { opacity: 0.5, transform: 'scale(1.3)' },
            ],
            260,
          );
          A(
            q('.wscw-bad'),
            [{ transform: 'translateX(0)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }],
            200,
          );
          A(
            q('.wgcap.res'),
            [
              { transform: 'scale(.7)', opacity: 0 },
              { transform: 'scale(1)', opacity: 1 },
            ],
            240,
          );
          A(
            q('.wscw-go'),
            [
              { transform: 'scale(.55)', opacity: 0.4 },
              { transform: 'scale(1.14)', opacity: 1 },
              { transform: 'scale(1)', opacity: 1 },
            ],
            240,
          );
          A(
            q('.wscw-cd b'),
            [
              { transform: 'scale(1.75)', opacity: 0.35 },
              { transform: 'scale(.93)', opacity: 1 },
              { transform: 'scale(1)', opacity: 1 },
            ],
            240,
          );
          /* on the real scene: the first animation of each kind sets up its part of the screen (deltas too small to see) */
          const T = [
            { transform: 'translateX(0px)' },
            { transform: 'translateX(.02px)' },
            { transform: 'translateX(0px)' },
          ];
          for (const sel of ['.wgmid>:first-child', '.wgav .ring', '.wgav .sc', '#ws-chips li', '.ws-cells .cell'])
            A(w.querySelector(sel), T, 200);
          const dl = document.getElementById('ws-drag');
          if (dl && dl.getAttribute('visibility') === 'hidden' && !drag) {
            dl.setAttribute('x1', '.5');
            dl.setAttribute('y1', '.5');
            dl.setAttribute('x2', '1.5');
            dl.setAttribute('y2', '.5');
            dl.style.opacity = '.012';
            dl.setAttribute('visibility', 'visible');
            const tr = x => `translate(${x}px,0px)`;
            dl.animate(
              [
                { stroke: '#FF9C8C', transform: tr(0) },
                { transform: tr(0.05) },
                { transform: tr(-0.05) },
                { stroke: '#FF9C8C', transform: tr(0) },
              ],
              { duration: 260, easing: 'linear' },
            );
            setTimeout(() => {
              if (!drag && dl.style.opacity) {
                dl.setAttribute('visibility', 'hidden');
                dl.style.opacity = '';
              } else dl.style.opacity = '';
            }, 300);
          }
        } catch (e) {
          report(e);
        }
      });
      setTimeout(() => {
        d.remove();
      }, 1100);
      /* the result card's two characters: build each pose once (the first build is several times slower than the next) */
      let wi = 0;
      for (const p of ['p1', 'p2'])
        for (const k of ['win', 'lose', 'tie'])
          setTimeout(
            () => {
              const t = document.createElement('template'),
                c = CH.get(p);
              t.innerHTML = CH.svgFull(
                { ...c, tcx: PCOL[p] },
                k === 'tie' ? 'happy' : c[k] || (k === 'win' ? 'cheer' : 'pout'),
              );
            },
            420 + wi++ * 70,
          );
      /* a 2D canvas context is slow the first time (the win confetti makes one) */
      setTimeout(() => {
        const c = document.createElement('canvas');
        c.width = c.height = 8;
        const x = c.getContext('2d');
        x.save();
        x.translate(4, 4);
        x.rotate(0.3);
        x.fillStyle = '#FF2D87';
        x.fillRect(-2, -2, 4, 4);
        x.restore();
        WordSearchLayout.cv = c;
      }, 700);
    } catch (e) {
      report(e);
    }
  }

  /* Hint again while the ring shows: no restart from invisible */
  const act0 = G.ws.act;
  G.ws.act = function (a, t, g) {
    /* Rematch / Play again: the tap frame only closes the card and plays the tap; the new grid is made in the next frame */
    if (a === 'ws-again' && g && route.screen === 'game') {
      const self = this,
        args = arguments;
      return new Promise(res =>
        nextFrame(() => {
          let r;
          try {
            r = act0.apply(self, args);
          } catch (e) {
            report(e);
          }
          Promise.resolve(r).then(res, res);
        }),
      );
    }
    if (a !== 'ws-hint') return act0.apply(this, arguments);
    let was = false;
    try {
      const h = document.getElementById('ws-hint');
      was = !!ui.g.wsbHint && !!h && h.getAttribute('visibility') === 'visible';
    } catch (e) {
      report(e);
    }
    const r = act0.apply(this, arguments);
    if (was)
      try {
        const st = ui.g.wsbHint,
          h = document.getElementById('ws-hint'),
          gl = document.getElementById('wsb-glow');
        if (st && h && h.getAttributeNames) {
          st.t0 -= 100;
          for (const el of [h, gl])
            if (el && el.getAnimations)
              el.getAnimations().forEach(x => {
                try {
                  if (x.currentTime < 100) x.currentTime = 100;
                } catch (e) {
                  report(e);
                }
              });
        }
      } catch (e) {
        report(e);
      }
    return r;
  };
})();
