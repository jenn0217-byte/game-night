/* Word Search: one fixed layout, the person's colours, faces on the ready screen */
(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {}),
    WordSearchLayout = (window.WordSearchLayout = {});
  const clock = () => performance.now();
  /* colours: everything is derived from the colour the person picked */
  const hex = c => {
    const match = /^#?([0-9a-f]{6})$/i.exec(String(c).trim());
    if (!match) return [255, 45, 135];
    const v = parseInt(match[1], 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const lum = c => {
    const f = v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const contrast = (a, b) => {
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
  const colorCache = {};
  function cols(c) {
    if (colorCache[c]) return colorCache[c];
    const b = hex(c);
    let fill = b,
      ink = WHITE,
      t = 0;
    if (contrast(b, WHITE) >= 3) {
      while (contrast(fill, WHITE) < 4.6 && t < 0.7) {
        t += 0.02;
        fill = mix(b, BLACK, t);
      }
    } else {
      t = 0.7;
      ink = mix(b, BLACK, t);
      while (contrast(b, ink) < 4.6 && t < 1) {
        t += 0.02;
        ink = mix(b, BLACK, t);
      }
    }
    const cap1 = mix(CREAM, b, CAPA),
      cap2 = mix(cap1, b, CAPA);
    let txt = mix(b, BLACK, 0.3);
    t = 0.3;
    while ((contrast(txt, cap2) < 4.8 || contrast(txt, cap1) < 4.8) && t < 1) {
      t += 0.02;
      txt = mix(b, BLACK, t);
    }
    return (colorCache[c] = { fill: rgb(fill), ink: rgb(ink), txt: rgb(txt), deep: rgb(mix(fill, BLACK, 0.38)) });
  }
  WordSearchLayout.cols = cols;
  /* a found letter can sit where the two players' capsules cross: its ink must read there too */
  const PAIR = {};
  function pairText(c1, c2) {
    const k = c1 + c2;
    if (PAIR[k]) return PAIR[k];
    const a = hex(c1),
      b = hex(c2),
      x1 = mix(mix(CREAM, a, CAPA), b, CAPA),
      x2 = mix(mix(CREAM, b, CAPA), a, CAPA),
      own = mix(mix(CREAM, a, CAPA), a, CAPA);
    let t = 0.3,
      txt = mix(a, BLACK, t);
    while ((contrast(txt, x1) < 4.6 || contrast(txt, x2) < 4.6 || contrast(txt, own) < 4.8) && t < 1) {
      t += 0.02;
      txt = mix(a, BLACK, t);
    }
    /* three capsules can cross on one letter: a little darker still */
    txt = mix(a, BLACK, Math.min(1, t + 0.1));
    return (PAIR[k] = rgb(txt));
  }
  const colVars = () => {
    const a = cols(PLAYER_COLORS.p1),
      b = cols(PLAYER_COLORS.p2);
    return `--wf1:${a.fill};--wi1:${a.ink};--wt1:${pairText(PLAYER_COLORS.p1, PLAYER_COLORS.p2)};--wd1:${a.deep};--wf2:${b.fill};--wi2:${b.ink};--wt2:${pairText(PLAYER_COLORS.p2, PLAYER_COLORS.p1)};--wd2:${b.deep}`;
  };

  /* faces: one string per player and mood for the whole game */
  const clockFace = (p, m) => {
    const C = ui.g.wsbFace || (ui.g.wsbFace = {}),
      k = p + '|' + (m || '');
    return C[k] || (C[k] = CH.mini(p, m || ''));
  };
  const moodOf = p => {
    const M = ui.g.wsbMood,
      s = M && M[p];
    if (!s) return '';
    const t = clock();
    return t >= s.t0 && t < s.until ? s.m : '';
  };
  const avatar = (opponent, val, sub) => {
    const mood = moodOf(opponent);
    return `<div class="wgav ${opponent}${opponent === me ? ' me' : ''}" data-p="${opponent}"><span class="ring"><i class="chface"${mood ? ` data-m="${mood}"` : ''}>${clockFace(opponent, mood)}</i><b class="sc">${val}</b></span><em>${opponent === me ? 'You' : nameHtml(opponent)}</em><small>${sub || ''}</small></div>`;
  };
  const TICK =
    '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.4 6.4l2.5 2.5 4.8-5.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const BULB =
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5a5.5 5.5 0 0 0-3.2 10c.6.5.9 1.1.9 1.8V15h4.6v-.7c0-.7.3-1.3.9-1.8A5.5 5.5 0 0 0 10 2.5z" fill="currentColor"/><rect x="7.6" y="16" width="4.8" height="1.8" rx=".9" fill="currentColor"/></svg>';
  const metaOf = game =>
    `${WORD_SEARCH_THEMES[game.theme]?.label || ''} · ${WORD_SEARCH_LEVELS[game.diff]?.label || ''}`;
  const raceSeconds = x =>
    x && x.end ? (WordSearchStart.ten ? WordSearchStart.ten(x.end - x.start) : formatTime(x.end - x.start)) : null;

  /* the two faces with their state, used by the ready card and the Speed start card */
  const versusRow = (game, stat) => {
    const one = p => {
      const s = stat(p);
      return `<span class="wsrd ${p}${s.on ? ' on' : ''}"><i class="chface">${clockFace(p, '')}</i><em>${p === me ? 'You' : nameHtml(p)}</em><b>${s.on ? TICK : ''}${s.t}</b></span>`;
    };
    return `<div class="wsrdrow">${one(me)}<u aria-hidden="true">VS</u>${one(other(me))}</div>`;
  };

  function boardHtml(game, options) {
    const n = game.n,
      pre = !!options.pre,
      st0 = options.st0;
    return `<div class="ws-board${pre ? ' pre' : ''}" id="${pre ? 'ws-bpre' : 'ws-board'}" style="--n:${n}"><div class="ws-paper"><svg class="ws-svg" viewBox="0 0 ${n} ${n}" preserveAspectRatio="none" aria-hidden="true">${options.lines || ''}<circle id="ws-hint" class="hl-hint" r=".46" cx="0" cy="0" visibility="hidden"/><circle id="ws-dot" class="hl-dot" r=".43" cx="${st0 != null ? (st0 % n) + 0.5 : 0}" cy="${st0 != null ? Math.floor(st0 / n) + 0.5 : 0}" visibility="${st0 != null ? 'visible' : 'hidden'}"/><line id="ws-drag" class="hl drag" x1="0" y1="0" x2="0" y2="0" visibility="hidden"/></svg><div class="ws-cells" id="${pre ? 'ws-pre' : 'ws-grid'}">${options.cells}</div></div>${pre ? '<div class="wscover" aria-hidden="true"></div>' : ''}${options.over || ''}</div>`;
  }
  const plainCells = game => {
    let s = '';
    const letters = game.letters,
      N = game.n * game.n;
    for (let i = 0; i < N; i++)
      s += `<span class="cell" data-i="${i}">${letters[i] === 'Q' ? '<i class="wsq">Q</i>' : letters[i]}</span>`;
    return s;
  };
  const chipsHtml = (game, own, mode) =>
    `<ul class="words wschips${mode === 'blank' ? ' blank' : ''}" id="ws-chips"${mode === 'blank' ? ' aria-hidden="true"' : ''}>${game.words
      .map(word => {
        const f = mode === 'blank' ? '' : own[word.w] || (mode === 'gone' ? 'gone' : '');
        return `<li class="${f}" data-w="${word.w}"><span>${word.w}</span></li>`;
      })
      .join('')}</ul>`;

  function sceneHtml(game, st, hud, board, tray, done) {
    const C = ensureFit(game),
      ok = !!C && C.gid === game.id;
    const fs = ok ? `height:${C.H}px;--B:${C.B}px;--cs:${done ? C.csD || 1 : C.cs};` : '',
      hd = WordSearchLayout.head(),
      cv = colVars();
    ui.g.wscHead = hd;
    ui.g.wscCols = cv;
    /* the class never changes (the shell reads it for the bar colour); state goes in data attributes */
    return (ui.g.wscHtml = `${hd}<div class="wgw ws wsc" data-gid="${game.id}" data-st="${st}"${done && ok && !C.csD ? ' data-nc="1"' : ''} style="${fs}${cv}">${hud}<div class="wsarea">${board}</div><div class="wstray">${tray}</div></div>`);
  }
  WordSearchLayout.colVars = colVars;
  /* the shared game bar; the "here" word gets its own element so narrow phones can hide it */
  WordSearchLayout.head = () => head('Word Search').replace('</i>here</span>', '</i><b>here</b></span>');
  /* who owns what on screen, which letters are tinted, which finds are new since the last look */
  function scan(game) {
    const n = game.n,
      own = wordSearchOwn(game),
      tint = {};
    game.words.forEach(word => {
      const f = own[word.w];
      if (!f) return;
      for (let i = 0; i < word.w.length; i++) {
        const id = (word.r + word.dr * i) * n + word.c + word.dc * i;
        if (!tint[id]) tint[id] = f;
      }
    });
    const seen = ui.g.seen || (ui.g.seen = {}),
      init = ui.g.seenInit;
    ui.g.fresh = [];
    for (const word of game.words) {
      const f = own[word.w];
      if (!f) continue;
      const prev = seen[word.w];
      seen[word.w] = f;
      if (init && prev !== f) ui.g.fresh.push({ p: word, f, prev });
    }
    ui.g.seenInit = true;
    ui.g.wscTint = tint;
    return { own, tint };
  }
  WordSearchLayout.scan = scan;
  WordSearchLayout.stOf = game => {
    const speed = game.mode === 'speed',
      time = (game.times || {})[me] || {},
      gated = !!(WordSearchStart.gated && WordSearchStart.gated(game)),
      at = gated ? wsGoAt(game) : 0;
    return game.status === 'done'
      ? 'done'
      : speed && !time.start
        ? 'spre'
        : gated && !at
          ? 'ready'
          : gated && now() < at
            ? 'cd'
            : 'play';
  };
  WordSearchLayout.activeOf = game =>
    game.status === 'active' && !(game.mode === 'speed' && ((game.times || {})[me] || {}).end) && !wordSearchOver(game);
  WordSearchLayout.lineAttrs = word => ({
    x1: String(word.c + 0.5),
    y1: String(word.r + 0.5),
    x2: String(word.c + word.dc * (word.w.length - 1) + 0.5 + (word.w.length === 1 ? 0.001 : 0)),
    y2: String(word.r + word.dr * (word.w.length - 1) + 0.5),
  });
  WordSearchLayout.baseOf = (game, own) => {
    let firstTip = false;
    attempt(
      () => (firstTip = WordSearchLayout.activeOf(game) && !Object.keys(own).length && !Saved.get('gn2-ws-guide')),
    );
    if (firstTip) return 'Drag across a word';
    if (game.mode === 'speed') return `${Object.keys(own).length} of ${game.words.length} found`;
    const c = wordSearchCountsView(game);
    return `${c.p1 + c.p2} of ${game.words.length} found`;
  };

  /* the HUD while the grid is up: scores, sub-labels and the middle (status capsule, clock or progress, Hint). */
  function playingHud(game, own) {
    const speed = game.mode === 'speed',
      opponent = other(me),
      total = game.words.length,
      times = game.times || {},
      time = times[me] || {},
      theirTimes = times[opponent] || {},
      active = WordSearchLayout.activeOf(game);
    const hintBtn = active
      ? `<button class="wshint" data-act="ws-hint" aria-label="Hint">${BULB}<span>Hint</span></button>`
      : '';
    const message = ui.g.oppMsg && ui.g.oppMsg.until > now() ? ui.g.oppMsg : null,
      base = WordSearchLayout.baseOf(game, own);
    const cap = `<span class="wsmid${message ? ' ' + message.cls : ''}" id="ws-mid" data-base="${base}"${message ? ` style="animation-delay:-${Math.min(300, now() - message.t0)}ms"` : ''}>${message ? message.html : base}</span>`;
    if (speed) {
      const mine = Object.keys(own).length,
        count = Object.keys((game.sf || {})[opponent] || {}).length;
      return {
        base,
        sc: { [me]: mine, [opponent]: count },
        sub: {
          [me]: time.end ? raceSeconds(time) : `of ${total}`,
          [opponent]: theirTimes.end ? raceSeconds(theirTimes) : theirTimes.start ? 'playing' : 'not started',
        },
        mid:
          cap +
          `<div class="wsmidrow"><span class="wgcap timer" id="ws-timer" data-start="${time.start}">${formatTime(now() - time.start)}</span>${hintBtn}</div>`,
      };
    }
    const c = wordSearchCountsView(game),
      pw = { [me]: `${(c[me] / total) * 100}%`, [opponent]: `${(c[opponent] / total) * 100}%` };
    return {
      base,
      sc: c,
      sub: { p1: '', p2: '' },
      pw,
      mid:
        cap +
        `<div class="wsmidrow">${wordSearchTimed(game) ? wordSearchClockRing(game) : `<div class="prog"><i class="${me}" style="width:${pw[me]}"></i><i class="${opponent}" style="width:${pw[opponent]}"></i></div>`}${hintBtn}</div>`,
    };
  }
  WordSearchLayout.playHud = playingHud;
  function doneMid(game) {
    const winner = game.winner,
      opponent = other(me),
      cap = `<span class="wgcap res ${winner === 'tie' ? 'tie' : winner === me ? 'win' : 'lose'}">${winner === 'tie' ? 'It’s a tie!' : winner === me ? 'You won!' : nameHtml(winner) + ' won!'}</span>`;
    if (game.mode === 'speed') return cap + `<span class="wsmeta"></span>`;
    const c = wordSearchCountsView(game);
    return (
      cap +
      `<span class="wsmeta">${game.resigned ? (game.resigned === me ? 'You' : nameHtml(game.resigned)) + ' resigned' : c[me] + ' to ' + c[opponent]}</span>`
    );
  }
  WordSearchLayout.doneMid = doneMid;
  const screenOf = game => {
    const n = game.n,
      speed = game.mode === 'speed',
      done = game.status === 'done',
      opponent = other(me),
      total = game.words.length;
    const times = game.times || {},
      time = times[me] || {},
      theirTimes = times[opponent] || {};
    const gated = !!(WordSearchStart.gated && WordSearchStart.gated(game)),
      at = gated ? wsGoAt(game) : 0;
    const status = WordSearchLayout.stOf(game);
    const hudOf = (a, mid, b) => `<div class="wghud">${a}<div class="wgmid">${mid}</div>${b}</div>`;
    /* before the start: the real grid is in the page already, under an opaque cover */
    if (status === 'ready' || status === 'cd' || status === 'spre') {
      let hud, over;
      if (status === 'spre') {
        hud = hudOf(
          avatar(me, 0, ''),
          `<span class="wgcap go">Speed round</span><span class="wsmeta">${metaOf(game)}</span>`,
          avatar(
            opponent,
            theirTimes.end ? raceSeconds(theirTimes) : '0',
            theirTimes.end ? 'finished' : theirTimes.start ? 'playing' : 'not started',
          ),
        );
        over = `<div class="wsover"><h3>Speed round</h3>${versusRow(game, p => (p === me ? { on: false, t: 'Not started' } : theirTimes.end ? { on: true, t: raceSeconds(theirTimes) } : { on: false, t: theirTimes.start ? 'Playing now' : 'Not started' }))}<button class="btn wgbtn" data-act="ws-go">Start my clock</button></div>`;
      } else if (status === 'ready') {
        const ready = game.ready || {},
          timed = game.timer > 0;
        hud = hudOf(
          avatar(me, 0, ready[me] ? 'ready' : ''),
          `<span class="wgcap go">${timed ? '3-MINUTE RACE' : 'RACE'}</span><span class="wsmeta">${metaOf(game)}</span>`,
          avatar(opponent, 0, ready[opponent] ? 'ready' : ''),
        );
        const btn = ready[me]
          ? `<p class="wswait">Waiting for ${nameHtml(opponent)}<i class="wsdots" aria-hidden="true"><i></i><i></i><i></i></i></p><button class="btn ghost wsany" data-act="ws-clock">Start without ${nameHtml(opponent)}</button>`
          : `<button class="btn wgbtn" data-act="ws-ready">I’m ready</button>`;
        over = `<div class="wsover"><h3>${total} hidden words</h3>${versusRow(game, p => (ready[p] ? { on: true, t: 'Ready' } : { on: false, t: 'Not yet' }))}${btn}</div>`;
      } else {
        const left = at - now(),
          k = left > 3000 ? '' : String(Math.max(1, Math.ceil(left / 1000)));
        hud = hudOf(
          avatar(me, 0, ''),
          `<span class="wgcap go">Get ready</span><span class="wsmeta">${metaOf(game)}</span>`,
          avatar(opponent, 0, ''),
        );
        over = `<div class="wscd wscd2"><b id="ws-cd2" data-at="${at}" data-k="${k}">${k}</b><span>${total} words · ${game.timer > 0 ? '3 minutes' : 'no time limit'}</span></div>`;
      }
      return sceneHtml(
        game,
        status,
        hud,
        boardHtml(game, { pre: 1, cells: plainCells(game), over }),
        chipsHtml(game, {}, 'blank'),
        false,
      );
    }
    /* the grid (playing, finished my Speed copy, time up, done) */
    /* the board that waited under the cover becomes the live board: same nodes, only the cover goes */
    const element = document.getElementById('ws-bpre');
    if (element && element.closest('#view')) {
      element.id = 'ws-board';
      const box = document.getElementById('ws-pre');
      if (box) box.id = 'ws-grid';
    }
    const { own, tint } = scan(game),
      active = !done && !(speed && time.end) && !wordSearchOver(game);
    const hudNow = playingHud(game, own);
    let mid = hudNow.mid;
    if (done) mid = doneMid(game);
    else if (speed && time.end)
      mid = `<span class="wgcap">${theirTimes.end ? 'Finished' : 'Waiting for ' + nameHtml(opponent) + '...'}</span><span class="wsmeta"></span>`;
    const hud = hudOf(
      avatar(me, hudNow.sc[me], hudNow.sub[me]),
      mid,
      avatar(opponent, hudNow.sc[opponent], hudNow.sub[opponent]),
    );
    let cells = '';
    for (let i = 0; i < n * n; i++)
      cells += `<span class="cell${tint[i] ? ' f' + tint[i] : ''}" data-i="${i}">${game.letters[i] === 'Q' ? '<i class="wsq">Q</i>' : game.letters[i]}</span>`;
    const ln = (p, cls) => {
      const a = WordSearchLayout.lineAttrs(p);
      return `<line class="hl ${cls}" data-w="${p.w}" x1="${a.x1}" y1="${a.y1}" x2="${a.x2}" y2="${a.y2}"/>`;
    };
    const lines = game.words
      .map(word => {
        const f = own[word.w];
        return f ? ln(word, f) : done && !speed ? ln(word, 'gone') : '';
      })
      .join('');
    const st0 = active ? ui.g.wsStart : null;
    if (!active) ui.g.wsStart = null;
    let foot = '';
    if (done) {
      const r = rematchGameOf(game);
      const main = !r
        ? `<button class="btn wgbtn" data-act="ws-again">Play again</button>`
        : r.by === me
          ? `<button class="btn wgbtn" data-act="open" data-id="${r.id}">Open next game</button>`
          : `<button class="btn wgbtn wgjoin" data-act="open" data-id="${r.id}">Join next game</button>`;
      foot = `<div class="row wgrow">${main}</div>`;
    }
    return sceneHtml(
      game,
      done ? 'done' : 'play',
      hud,
      boardHtml(game, { lines, cells, st0 }),
      chipsHtml(game, own, done && !speed ? 'gone' : '') + foot,
      done,
    );
  };
  G.ws.view = game => {
    WordSearchStart.settleFit(game);
    return wordSearchFinishHtml(game, screenOf(game));
  };

  /* fit: measured once per game and screen size; after that the view writes the numbers itself */
  attempt(() => delete LAYOUT.ws);
  const SIZES = [1.7, 1.6, 1.5, 1.4, 1.3, 1.2, 1.1, 1],
    FOOT = 46,
    TILE_PADDING = 12;
  /* what the screen gives (same for every game at one screen size): measured once, then a new game's fit is arithmetic */
  const GEO = {};
  let measureCanvas = null;
  const geoKey = () => ui.vpKey + '|' + ((document.fonts && document.fonts.status) || '');
  const fitKey = game => [geoKey(), game.id, game.words.length].join('|');
  function chipWidth(game, geo) {
    if (!measureCanvas) measureCanvas = document.createElement('canvas').getContext('2d');
    measureCanvas.font = geo.font;
    return game.words.map(
      word =>
        measureCanvas.measureText(window.WordSearchTimings ? WordSearchTimings.disp(word.w, game) : word.w).width +
        geo.ls * (window.WordSearchTimings ? WordSearchTimings.disp(word.w, game) : word.w).length +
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
      B = Math.max(150, Math.floor(Math.min(geo.W, geo.H - geo.fixed - Math.max(h1, FOOT - 6) - TILE_PADDING))),
      inner = geo.H - geo.fixed - B - TILE_PADDING;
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
  function ensureFit(game) {
    const key = fitKey(game),
      C0 = ui.g.wscFit;
    if (C0 && C0.key === key) return C0;
    const geo = GEO[geoKey()];
    if (!geo || geo.bad) return C0 && C0.gid === game.id ? C0 : null;
    try {
      const C = calc(geo, chipWidth(game, geo));
      C.key = key;
      C.gid = game.id;
      C.est = 1;
      WordSearchLayout.ests = (WordSearchLayout.ests || 0) + 1;
      return (ui.g.wscFit = C);
    } catch (_) {
      return null;
    }
  }
  plainWordSearchFit = function () {
    const game = cur();
    if (!game || game.type !== 'ws') return;
    const key = fitKey(game),
      C0 = ui.g.wscFit;
    if (C0 && C0.key === key) {
      /* an arithmetic fit is checked against the page once, later, in a task of its own */
      if (C0.est && !C0.chk) {
        C0.chk = 1;
        setTimeout(() => {
          const currentGame = cur(),
            element = document.querySelector('#view .wgw.ws.wsc'),
            box = element && element.querySelector('#ws-chips'),
            tr = element && element.querySelector('.wstray');
          if (!currentGame || currentGame.id !== game.id || !box || !tr || ui.g.wscFit !== C0 || drag) return;
          if (
            (box.offsetHeight &&
              box.offsetHeight > tr.clientHeight - TILE_PADDING + 1 + (currentGame.status === 'done' ? -FOOT : 0)) ||
            tr.getBoundingClientRect().bottom >
              element.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(element).paddingBottom) || 0) + 1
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
    const element = document.querySelector('#view .wgw.ws.wsc');
    if (!element) return;
    const hud = element.querySelector('.wghud'),
      box = element.querySelector('#ws-chips');
    if (!hud || !box || !box.children.length) return;
    const vp = String(ui.vpKey || '')
        .split('x')
        .map(Number),
      vh = Math.floor(Math.min(vp[1] || innerHeight, vp[2] || vp[1] || innerHeight));
    element.removeAttribute('data-nc');
    element.style.setProperty('--cs', 1);
    /* one layout: where the scene starts, how wide every chip is at size 1 */
    const top = element.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    const H = Math.max(320, Math.floor(vh - top - pb)),
      style = getComputedStyle(element),
      pT = parseFloat(style.paddingTop) || 0,
      pB = parseFloat(style.paddingBottom) || 0,
      pL = parseFloat(style.paddingLeft) || 0,
      pR = parseFloat(style.paddingRight) || 0,
      gap = parseFloat(style.rowGap) || 8;
    const li0 = box.children[0],
      ls0 = getComputedStyle(li0);
    const geo = {
      H,
      W: element.clientWidth - pL - pR,
      fixed: pT + hud.offsetHeight + gap + gap + pB,
      ulW: box.clientWidth,
      font: `${ls0.fontWeight} ${ls0.fontSize} ${ls0.fontFamily}`,
      rh: li0.offsetHeight || 25,
      rg: parseFloat(getComputedStyle(box).rowGap) || 5,
      cg: parseFloat(getComputedStyle(box).columnGap) || 5,
      ls: parseFloat(ls0.letterSpacing) || 0,
      padX: (parseFloat(ls0.paddingLeft) || 0) + (parseFloat(ls0.paddingRight) || 0),
    };
    const cw = [...box.children].map(child => child.getBoundingClientRect().width);
    try {
      const est = chipWidth(game, geo);
      if (est.some((e, i) => Math.abs(e - cw[i]) > 1.2)) geo.bad = 1;
    } catch (_) {
      geo.bad = 1;
    }
    GEO[geoKey()] = geo;
    const sizes = calc(geo, cw),
      done = game.status === 'done';
    element.style.height = H + 'px';
    element.style.setProperty('--B', sizes.B + 'px');
    element.style.setProperty('--cs', sizes.cs);
    /* check the arithmetic against the real thing once (a second layout, only when the screen is first measured) */
    if (sizes.cs > 1 && box.offsetHeight > sizes.inner + 1) {
      sizes.cs = SIZES[Math.min(SIZES.length - 1, SIZES.indexOf(sizes.cs) + 1)];
      if (sizes.csD > sizes.cs) sizes.csD = sizes.cs;
    }
    sizes.key = key;
    sizes.gid = game.id;
    ui.g.wscFit = sizes;
    element.style.setProperty('--cs', done ? sizes.csD || 1 : sizes.cs);
    if (done && !sizes.csD) element.setAttribute('data-nc', '1');
    /*
     * the diff render remembers the last style string the view wrote; these numbers were set behind
     * its back, so make it write the next one
     */
    element.styleSet = null;
    WordSearchLayout.fits = (WordSearchLayout.fits || 0) + 1;
  };

  /*
   * a reload straight into a game renders before the style sheets at the end of the page exist:
   * measure and tint again once they do
   */
  addEventListener('load', () => {
    for (const k in GEO) delete GEO[k];
    tintTopBar.colorsNow = null;
    const g = cur();
    if (g && g.type === 'ws' && document.querySelector('#view .wgw.ws')) {
      ui.g.wscFit = null;
      ui.g.wscHtml = null;
      WordSearchLayout.force = 1;
      render();
    }
  });

  /* start sheet: sticker cards, an X instead of the Cancel bar */
  const RACE_ICON =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-9 24 24)"><path d="M12 6v37" stroke="#1B1B1F" stroke-width="4.5" stroke-linecap="round"/><path d="M13.5 8.5h29v20h-29z" fill="#fff" stroke="#1B1B1F" stroke-width="3" stroke-linejoin="round"/><path d="M13.5 8.5h9.7v6.7h-9.7zM32.8 8.5h9.7v6.7h-9.7zM23.2 15.2h9.6v6.6h-9.6zM13.5 21.8h9.7v6.7h-9.7zM32.8 21.8h9.7v6.7h-9.7z" fill="#1B1B1F"/></g></svg>';
  const SPEED_ICON =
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
  G.ws.modalOptions = function () {
    const options = ui.opt.ws;
    if (!options.init) {
      options.init = 1;
      options.theme = 'auto';
      options.diff = 'med';
    }
    if (!WORD_SEARCH_LEVELS[options.diff]) options.diff = 'med';
    if (options.theme !== 'auto' && !WORD_SEARCH_THEMES[options.theme]) options.theme = 'auto';
    if (wordSearchLocked(options.theme)) options.theme = 'auto';
    const opt = (v, l) =>
      `<option value="${v}"${options.theme === v ? ' selected' : ''}>${wordSearchLocked(v) ? '🔒 ' : ''}${esc(l)}${wordSearchLocked(v) ? ' (Shop)' : ''}</option>`;
    const sel = `<select id="ws-theme" class="wssel" data-opt="ws.theme" aria-label="Theme">${opt('auto', 'Surprise me')}${WORD_SEARCH_GROUPS.map(
      ([gname, t]) =>
        `<optgroup label="${esc(gname)}">${Object.entries(t)
          .map(([k, [l]]) => opt(k, l))
          .join('')}</optgroup>`,
    ).join('')}<optgroup label="Your words">${opt('custom', 'Write your own')}</optgroup></select>`;
    setTimeout(() => {
      const element = document.getElementById('ws-theme');
      if (element && !element.dataset.on) {
        element.dataset.on = 1;
        element.addEventListener('change', () => {
          if (wordSearchLocked(element.value)) {
            element.value = 'auto';
            ui.opt.ws.theme = 'auto';
            attempt(() => window.Wallet?.shopOpen?.());
            return;
          }
          ui.opt.ws.theme = element.value;
          if ((element.value === 'custom') !== ui.wsCustomShown) renderModal();
        });
      }
      WordSearchStart.cnote?.();
    }, 0);
    ui.wsCustomShown = options.theme === 'custom';
    return `<div class="wsxh"><h2>Word Search</h2><button class="wsx" data-act="close" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>
    <div class="field"><span class="lbl">Theme</span><div class="wsselw">${sel}<i aria-hidden="true">▾</i></div></div>
    ${options.theme === 'custom' ? `<label class="f"><span>Words to hide, separated by commas</span><textarea id="ws-custom" data-opt="ws.custom" placeholder="tacos, beach, movie night" autocapitalize="off" autocorrect="off" spellcheck="false">${esc(options.custom)}</textarea></label><p class="wscnote" id="ws-cnote" aria-live="polite"></p>` : ''}
    <div class="field"><span class="lbl">Difficulty</span>${optChips(
      'ws',
      'diff',
      Object.entries(WORD_SEARCH_LEVELS).map(([k, s]) => [k, s.label]),
      options.diff,
    )}<p class="sub wsdnote">${options.theme === 'custom' ? OWN_WORDS[options.diff] : WORD_SEARCH_LEVELS[options.diff].note}</p></div>
    <div class="field"><span class="lbl">Timer (Race only)</span>${optChips(
      'ws',
      'timer',
      Object.entries(WORD_SEARCH_TIMERS).map(([k, s]) => [k, s.label]),
      options.timer,
    )}</div>
    <div class="field wsmf"><span class="lbl">Tap one to play</span><div class="wsmodes">${card('race', RACE_ICON, 'Race', 'Same grid, live. Most words wins.', options.timer === '3' ? '3 min' : 'No limit')}${card('speed', SPEED_ICON, 'Speed', 'Your own copy, any time. Fastest wins.', 'Own clock')}</div></div>`;
  };
})();

/* Word Search: diff render, targeted find update, GO without a rebuild, warm-ups */
(() => {
  const WordSearchLayout = (window.WordSearchLayout = window.WordSearchLayout || {});
  const clock = () => performance.now();
  G.ws.morph = true;
  const NS = 'http://www.w3.org/2000/svg';
  const scene = game => {
    const element = document.querySelector('#view>.wgw.ws.wsc');
    return element && game && element.dataset.gid === game.id ? element : null;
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
  let settleTimer = 0;
  function settle() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      attempt(() => pushWatch());
      attempt(() => {
        const g = cur();
        if (g && route.screen === 'game') shellGame(g);
      });
      attempt(() => {
        if (route.screen === 'game') practiceHandoff();
      });
      attempt(() => shellNotify());
      attempt(() => hereBeat());
      achCheck();
      netBar();
      updateBadge();
    }, 260);
  }

  function fastOk(game, element) {
    return (
      !!element &&
      element.dataset.st === 'play' &&
      game.status === 'active' &&
      WordSearchLayout.stOf(game) === 'play' &&
      WordSearchLayout.activeOf(game) &&
      !!document.getElementById('ws-mid') &&
      !!document.querySelector('#view .wshint') &&
      !!ui.g.wscFit &&
      ui.g.wscFit.gid === game.id
    );
  }
  function fast(game, element) {
    if (WordSearchLayout.colVars() !== ui.g.wscCols || WordSearchLayout.head() !== ui.g.wscHead) return false;
    const svg = element.querySelector('.ws-svg'),
      grid = document.getElementById('ws-grid'),
      chips = document.getElementById('ws-chips');
    if (!svg || !grid || !chips) return false;
    const prevT = ui.g.wscTint || {},
      { own, tint } = WordSearchLayout.scan(game),
      n = game.n;
    /* capsules, in word order */
    const have = {};
    svg.querySelectorAll('.hl[data-w]').forEach(element => {
      have[element.dataset.w] = element;
    });
    let anchor = svg.querySelector('#wsb-glow') || svg.querySelector('#ws-hint');
    for (let i = game.words.length - 1; i >= 0; i--) {
      const word = game.words[i],
        f = own[word.w],
        element = have[word.w];
      if (f) {
        if (!element) {
          const element = document.createElementNS(NS, 'line'),
            a = WordSearchLayout.lineAttrs(word);
          element.setAttribute('class', 'hl ' + f);
          element.setAttribute('data-w', word.w);
          element.setAttribute('x1', a.x1);
          element.setAttribute('y1', a.y1);
          element.setAttribute('x2', a.x2);
          element.setAttribute('y2', a.y2);
          svg.insertBefore(element, anchor);
          anchor = element;
        } else {
          if (element.getAttribute('class') !== 'hl ' + f) element.setAttribute('class', 'hl ' + f);
          anchor = element;
        }
      } else if (element) element.remove();
    }
    /* chips and letters */
    const lis = chips.children;
    for (let i = 0; i < lis.length; i++) {
      const element = lis[i],
        f = own[element.dataset.w] || '';
      if (element.className !== f) element.className = f;
    }
    const cells = grid.children,
      ids = new Set([...Object.keys(prevT), ...Object.keys(tint)]);
    ids.forEach(id => {
      if (prevT[id] !== tint[id]) {
        const cell = cells[id];
        if (cell) cell.className = 'cell' + (tint[id] ? ' f' + tint[id] : '');
      }
    });
    /* HUD: scores, progress, the text the status capsule falls back to */
    const hud = WordSearchLayout.playHud(game, own);
    for (const seat of ['p1', 'p2']) {
      const a = element.querySelector(`.wgav[data-p="${seat}"]`);
      if (!a) continue;
      const box = a.querySelector('.sc'),
        small = a.querySelector('small'),
        v = String(hud.sc[seat]),
        sb = String(hud.sub[seat] || '');
      if (box && box.textContent !== v) box.textContent = v;
      if (small && small.textContent !== sb) small.textContent = sb;
      if (hud.pw) {
        const bar = element.querySelector('.wsmidrow .prog i.' + seat);
        if (bar && bar.style.width !== hud.pw[seat]) bar.style.width = hud.pw[seat];
      }
    }
    const mid = document.getElementById('ws-mid');
    if (mid && mid.dataset.base !== hud.base) {
      mid.dataset.base = hud.base;
      const om = ui.g.oppMsg && ui.g.oppMsg.until > now();
      if (!om && !mid.classList.contains('wsb-pv')) {
        mid.className = 'wsmid';
        mid.textContent = hud.base;
      }
    }
    /* what the view would write for the drag capsule and the tap dot (the miss animation puts its capsule back in after) */
    const box = document.getElementById('ws-drag');
    if (box && box.getAttribute('visibility') !== 'hidden') box.setAttribute('visibility', 'hidden');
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
    G.ws.after(game);
    settle();
    return true;
  }

  /* the start: lift the cover off the grid that is already there */
  function lift(game, element) {
    const box = document.getElementById('ws-bpre'),
      prebuilt = document.getElementById('ws-pre');
    if (!box || !prebuilt || !element.contains(box)) return false;
    if (
      !WordSearchLayout.activeOf(game) ||
      WordSearchLayout.colVars() !== ui.g.wscCols ||
      WordSearchLayout.head() !== ui.g.wscHead
    )
      return false;
    if (Object.keys(wordSearchOwn(game)).length) return false; // words already found (I came late): build the real view
    const { own } = WordSearchLayout.scan(game),
      hud = WordSearchLayout.playHud(game, own),
      midEl = element.querySelector('.wgmid'),
      chips = document.getElementById('ws-chips');
    if (!midEl || !chips) return false;
    box.id = 'ws-board';
    prebuilt.id = 'ws-grid';
    box.classList.remove('pre');
    for (const child of [...box.children]) if (!child.classList.contains('ws-paper')) child.remove();
    if (midEl.middleHeight != null && midEl.querySelector('#ws-mid') && window.morphInto) {
      try {
        if (midEl.middleHeight !== hud.mid) window.morphInto(midEl, hud.mid);
      } catch (_) {
        midEl.innerHTML = hud.mid;
      }
    } else midEl.innerHTML = hud.mid;
    midEl.middleHeight = null;
    for (const seat of ['p1', 'p2']) {
      const a = element.querySelector(`.wgav[data-p="${seat}"]`);
      if (!a) continue;
      const box = a.querySelector('.sc'),
        small = a.querySelector('small'),
        v = String(hud.sc[seat]),
        sb = String(hud.sub[seat] || '');
      if (box && box.textContent !== v) box.textContent = v;
      if (small && small.textContent !== sb) small.textContent = sb;
    }
    if (!(window.WordSearchHud && WordSearchHud.split && WordSearchHud.chips && WordSearchHud.chips(game, chips))) {
      chips.classList.remove('blank');
      chips.removeAttribute('aria-hidden');
    }
    element.dataset.st = 'play';
    WordSearchLayout.liftN = (WordSearchLayout.liftN || 0) + 1;
    G.ws.after(game);
    settle();
    return true;
  }

  /* the end: the result capsule lands first; the tray (buttons, smaller chips) and the shell follow in the next frame */
  function endingHud(game, element) {
    const midEl = element.querySelector('.wgmid');
    if (!midEl || !WordSearchLayout.doneMid) return false;
    const { own } = WordSearchLayout.scan(game);
    midEl.innerHTML = WordSearchLayout.doneMid(game);
    const hud = WordSearchLayout.playHud(game, own);
    for (const seat of ['p1', 'p2']) {
      const sc = element.querySelector(`.wgav[data-p="${seat}"] .sc`),
        v = String(hud.sc[seat]);
      if (sc && sc.textContent !== v) sc.textContent = v;
    }
    element.dataset.st = 'done1';
    ui.g.wscHtml = null;
    WordSearchLayout.endN = (WordSearchLayout.endN || 0) + 1;
    G.ws.after(game);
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
    const view = document.getElementById('view'),
      element = view && view.querySelector(':scope>.wgw.ws.wsc');
    const swap = WordSearchLayout.swap;
    WordSearchLayout.swap = null;
    if (!element || route.screen !== 'game' || route.id !== swap) return;
    ui.enter = false;
    ui.navDir = 0;
    view.waitGame = swap;
    const box = document.getElementById('ws-board'),
      c = document.getElementById('ws-grid');
    if (box) {
      box.id = 'ws-bpre';
    }
    if (c) {
      c.id = 'ws-pre';
    }
  }
  let wasResized = 0;
  const onResized = () => {
    wasResized = 1;
  };
  addEventListener('resize', onResized);
  addEventListener('orientationchange', onResized);
  if (window.visualViewport) visualViewport.addEventListener('resize', onResized);
  function decide(sync) {
    if (WordSearchLayout.swap) {
      attempt(() => swapPrep());
      return full();
    }
    let game = null;
    attempt(() => (game = route.screen === 'game' && me ? cur() : null));
    if (!game || game.type !== 'ws' || drag || ui.enter || ui.navDir) return render0();
    const element = scene(game);
    if (!element) return render0();
    /* a real resize is always a full render (the fit is made again) */
    if (wasResized || WordSearchLayout.force) {
      wasResized = 0;
      WordSearchLayout.force = 0;
      return full();
    }
    const live = element.dataset.st,
      next = WordSearchLayout.stOf(game);
    if (live === 'play' && next === 'play' && fastOk(game, element)) {
      if (sync && ran) {
        later();
        return;
      }
      ran = 1;
      nextFrame(() => {
        ran = 0;
      });
      try {
        if (fast(game, element)) return;
      } catch (error) {
        report(error);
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
        if (endingHud(game, element)) {
          later();
          return;
        }
      } catch (error) {
        report(error);
      }
      return render0();
    }
    if (next === 'play' && (live === 'cd' || live === 'spre' || live === 'ready')) {
      ran = 1;
      nextFrame(() => {
        ran = 0;
      });
      try {
        if (window.WordSearchHud && WordSearchHud.lift ? WordSearchHud.lift(game, element, lift) : lift(game, element))
          return;
      } catch (error) {
        report(error);
      }
      return render0();
    }
    /*
     * nothing on screen would change (a write that does not show, the other phone's echo): skip the
     * compare, keep the bookkeeping
     */
    if (live === next && ui.g.wscHtml && ui.g.wscFit && ui.g.wscFit.gid === game.id) {
      try {
        const prev = ui.g.wscHtml;
        if (G.ws.view(game) === prev) {
          ran = 1;
          nextFrame(() => {
            ran = 0;
          });
          WordSearchLayout.sameN = (WordSearchLayout.sameN || 0) + 1;
          G.ws.after(game);
          attempt(() => CH.resultMoment(game));
          settle();
          return;
        }
      } catch (error) {
        report(error);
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
    let game = null,
      fromWs = false;
    attempt(() => {
      game = cur();
      fromWs =
        route.screen === 'game' &&
        !!game &&
        game.type === 'ws' &&
        game.id !== id &&
        !drag &&
        !!document.querySelector('#view>.wgw.ws.wsc');
    });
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
    const old = game.id,
      startTime = clock();
    WordSearchLayout.wait = { id, old };
    const poll = () => {
      const wait = WordSearchLayout.wait;
      if (!wait || wait.id !== id) return;
      const game = games.find(game => game.id === id);
      if (!game && clock() - startTime < 2500) {
        setTimeout(poll, 8);
        return;
      }
      nextFrame(() => {
        if (WordSearchLayout.wait !== wait) return;
        WordSearchLayout.wait = null;
        if (!(route.screen === 'game' && route.id === old)) return;
        attempt(() => {
          const og = games.find(game => game.id === old);
          if (
            game &&
            game.type === 'ws' &&
            og &&
            game.rematchOf === old &&
            game.by === me &&
            !(og.rematch && og.rematch.id)
          )
            store.update(old, { rematch: { id, by: me } });
        });
        if (game && game.type === 'ws') WordSearchLayout.swapGo = id;
        go(id);
      });
    };
    poll();
  });

  /* after: my own capsule settles from the drag capsule's full strength; warm-up once */
  wordSearchOnDraw((game, fresh) => {
    for (const { p, f, prev } of fresh) {
      if (f !== me || prev || LESS_MOTION) continue;
      const ln = document.querySelector(`#ws-board .hl[data-w="${p.w}"]`);
      if (ln && ln.animate && !ln.hasOpened) {
        ln.hasOpened = 1;
        const an = ln.animate([{ strokeOpacity: 1 }, { strokeOpacity: 1, offset: 0.3 }, { strokeOpacity: 0.4 }], {
          duration: 300,
          easing: 'ease-out',
        });
        an.isFoundWord = 1;
      }
    }
  });
  wordSearchOnDraw(() => {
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
      const element = document.querySelector('#view>.wgw.ws.wsc');
      if (!element || drag) {
        warmed = 0;
        return;
      }
      if (window.WordSearchFaces && WordSearchFaces.quiet && !WordSearchFaces.quiet()) {
        setTimeout(warm, 350);
        return;
      }
      const box = document.createElement('div');
      box.className = 'wscwarm gnkeep';
      box.setAttribute('aria-hidden', 'true');
      box.innerHTML = `<svg class="ws-svg" viewBox="0 0 8 4" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:240px;height:120px"><line class="hl drag" x1=".5" y1=".5" x2="3.5" y2=".5"/><line class="hl p1" x1=".5" y1="1.5" x2="3.5" y2="1.5"/><line class="hl p2" x1=".5" y1="2.5" x2="3.5" y2="2.5"/><line class="hl" stroke="#FF9C8C" x1="4.5" y1=".5" x2="7.5" y2="1.5"/><line class="hl gone" x1="4.5" y1="2.5" x2="7.5" y2="3.5"/><circle class="wsb-glow" r=".46" cx="5" cy="3" style="opacity:.5"/><circle class="hl-hint" r=".46" cx="5" cy="3"/><circle class="hl-dot" r=".43" cx="7" cy="3"/></svg>
<div class="ws-board" style="--n:4;position:absolute!important;left:0;top:124px;width:120px!important;height:40px"><span class="cell" style="position:absolute;left:4px;top:4px;width:30px;height:30px;font-size:20px;line-height:30px">A</span><span class="cell fp1" style="position:absolute;left:40px;top:4px;width:30px;height:30px;font-size:20px;line-height:30px">B</span><span class="cell fp2" style="position:absolute;left:76px;top:4px;width:30px;height:30px;font-size:20px;line-height:30px">C</span></div>
<span class="wsmid wscw-pv" style="position:absolute;left:4px;top:170px">ABC</span><span class="wsmid wscw-pv hit" style="position:absolute;left:84px;top:170px"><b>ABC</b></span><span class="wsmid wscw-bad" style="position:absolute;left:164px;top:170px">ABC</span>
<span class="wsmid opp p1" style="position:absolute;left:4px;top:206px">A found <b>ABC</b></span><span class="wsmid opp p2" style="position:absolute;left:124px;top:206px">A found <b>ABC</b></span>
<ul class="words wschips" style="position:absolute;left:0;top:244px;width:240px"><li class="p1"><span>ABC</span></li><li class="p2"><span>ABC</span></li><li class="gone"><span>ABC</span></li><li><span>ABC</span></li></ul>
<div class="wscw-cd" style="position:absolute;left:0;top:280px;width:240px;height:130px"><b>3</b><b>2</b><b>1</b></div>
<div class="wscw-go" style="position:absolute;left:0;top:410px;width:240px;height:110px"><b>GO!</b></div>
<span class="wgcap res win" style="position:absolute;left:0;top:524px;animation:none">You won! It’s a tie!</span><span class="wgcap res lose" style="position:absolute;left:0;top:560px;animation:none">${nameHtml(other(me))} won!</span>
<div class="wstray" style="position:absolute;left:0;top:598px;width:240px;height:56px"><div class="row wgrow"><button class="btn wgbtn" tabindex="-1">Play again</button></div></div>
<ul class="words wschips" style="position:absolute;left:0;top:656px;width:240px;--cs:${(ui.g.wscFit && ui.g.wscFit.csD) || 1}"><li class="p1"><span>ABCDEFGHIJKLM</span></li><li class="p2"><span>NOPQRSTUVWXYZ</span></li><li class="gone"><span>ABCDEFGHIJKLM</span></li><li class="gone"><span>NOPQRSTUVWXYZ</span></li></ul>
<i class="gnspk" style="left:200px;top:140px;--dx:6px;--dy:6px;--c:#FFD60A;position:absolute"></i>`;
      element.appendChild(box);
      /* the same kinds of animation the game runs (each makes its own layer the first time) */
      nextFrame(() => {
        attempt(() => {
          const find = s => box.querySelector(s),
            fade = (el, k, ms) => {
              if (el && el.animate) el.animate(k, { duration: ms || 200, easing: 'ease-out' });
            };
          fade(
            find('.cell'),
            [{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }],
            160,
          );
          fade(
            find('.hl.drag'),
            [
              { stroke: '#FF9C8C', opacity: 1, transform: 'translate(0px,0px)' },
              { transform: 'translate(.2px,0px)' },
              { stroke: '#FF9C8C', opacity: 0, transform: 'translate(0px,0px)' },
            ],
            260,
          );
          fade(
            find('.hl.p1'),
            [
              { stroke: 'rgb(255,224,112)', strokeWidth: 0.84, strokeOpacity: 1 },
              { strokeWidth: 0.96 },
              { strokeWidth: 0.84, strokeOpacity: 0.4 },
            ],
            240,
          );
          fade(
            find('li.p1'),
            [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }],
            240,
          );
          fade(
            find('.hl-hint'),
            [
              { opacity: 0, transform: 'scale(1.5)' },
              { opacity: 1, transform: 'scale(1)' },
              { opacity: 1, transform: 'scale(1.22)' },
            ],
            260,
          );
          fade(
            find('.wsb-glow'),
            [
              { opacity: 0.1, transform: 'scale(1)' },
              { opacity: 0.5, transform: 'scale(1.3)' },
            ],
            260,
          );
          fade(
            find('.wscw-bad'),
            [{ transform: 'translateX(0)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }],
            200,
          );
          fade(
            find('.wgcap.res'),
            [
              { transform: 'scale(.7)', opacity: 0 },
              { transform: 'scale(1)', opacity: 1 },
            ],
            240,
          );
          fade(
            find('.wscw-go'),
            [
              { transform: 'scale(.55)', opacity: 0.4 },
              { transform: 'scale(1.14)', opacity: 1 },
              { transform: 'scale(1)', opacity: 1 },
            ],
            240,
          );
          fade(
            find('.wscw-cd b'),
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
            fade(element.querySelector(sel), T, 200);
          const dragLine = document.getElementById('ws-drag');
          if (dragLine && dragLine.getAttribute('visibility') === 'hidden' && !drag) {
            dragLine.setAttribute('x1', '.5');
            dragLine.setAttribute('y1', '.5');
            dragLine.setAttribute('x2', '1.5');
            dragLine.setAttribute('y2', '.5');
            dragLine.style.opacity = '.012';
            dragLine.setAttribute('visibility', 'visible');
            const tr = x => `translate(${x}px,0px)`;
            dragLine.animate(
              [
                { stroke: '#FF9C8C', transform: tr(0) },
                { transform: tr(0.05) },
                { transform: tr(-0.05) },
                { stroke: '#FF9C8C', transform: tr(0) },
              ],
              { duration: 260, easing: 'linear' },
            );
            setTimeout(() => {
              if (!drag && dragLine.style.opacity) {
                dragLine.setAttribute('visibility', 'hidden');
                dragLine.style.opacity = '';
              } else dragLine.style.opacity = '';
            }, 300);
          }
        });
      });
      setTimeout(() => {
        box.remove();
      }, 1100);
      /* the result card's two characters: build each pose once (the first build is several times slower than the next) */
      let wi = 0;
      for (const seat of ['p1', 'p2'])
        for (const k of ['win', 'lose', 'tie'])
          setTimeout(
            () => {
              const element = document.createElement('template'),
                c = CH.get(seat);
              element.innerHTML = CH.svgFull(
                { ...c, tcx: PLAYER_COLORS[seat] },
                k === 'tie' ? 'happy' : c[k] || (k === 'win' ? 'cheer' : 'pout'),
              );
            },
            420 + wi++ * 70,
          );
      /* a 2D canvas context is slow the first time (the win confetti makes one) */
      setTimeout(() => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 8;
        const ctx = canvas.getContext('2d');
        ctx.save();
        ctx.translate(4, 4);
        ctx.rotate(0.3);
        ctx.fillStyle = '#FF2D87';
        ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
        WordSearchLayout.cv = canvas;
      }, 700);
    } catch (error) {
      report(error);
    }
  }

  /* Hint again while the ring shows: no restart from invisible */
  const act0 = G.ws.act;
  G.ws.act = function (action, t, game) {
    /* Rematch / Play again: the tap frame only closes the card and plays the tap; the new grid is made in the next frame */
    if (action === 'ws-again' && game && route.screen === 'game') {
      const self = this,
        args = arguments;
      return new Promise(res =>
        nextFrame(() => {
          let r;
          attempt(() => (r = act0.apply(self, args)));
          Promise.resolve(r).then(res, res);
        }),
      );
    }
    if (action !== 'ws-hint') return act0.apply(this, arguments);
    let was = false;
    attempt(() => {
      const element = document.getElementById('ws-hint');
      was = !!ui.g.wsbHint && !!element && element.getAttribute('visibility') === 'visible';
    });
    const r = act0.apply(this, arguments);
    if (was)
      attempt(() => {
        const st = ui.g.wsbHint,
          element = document.getElementById('ws-hint'),
          gl = document.getElementById('wsb-glow');
        if (st && element && element.getAttributeNames) {
          st.t0 -= 100;
          for (const el of [element, gl])
            if (el && el.getAnimations)
              el.getAnimations().forEach(animation => {
                attempt(() => {
                  if (animation.currentTime < 100) animation.currentTime = 100;
                });
              });
        }
      });
    return r;
  };
})();
