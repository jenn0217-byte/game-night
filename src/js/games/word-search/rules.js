/* Word Search rules and flow */
(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {});
  const gated = (WordSearchStart.gated = game => !!game && game.mode !== 'speed' && (game.timer > 0 || !!game.gate));
  window.wsGoAt = game =>
    game && game.mode !== 'speed'
      ? game.startAt || (game.timer > 0 && game.endsAt ? game.endsAt - game.timer * 1000 : 0)
      : 0;
  const startPatch = (WordSearchStart.startPatch = (game, at) =>
    game.timer > 0 ? { startAt: at, endsAt: at + game.timer * 1000 } : { startAt: at });
  WordSearchStart.waiting = game => gated(game) && !wsGoAt(game);

  /* who owns a word: the earliest claim; a claim stamped at or after the bell never counts */
  wsF = function (game) {
    const f = { ...(game.found || {}) },
      ft = game.ft || {},
      lim = game.mode !== 'speed' && game.timer > 0 && game.endsAt ? game.endsAt : 0;
    for (const w in f) if (f[w] !== 'p1' && f[w] !== 'p2') delete f[w];
    for (const w in ft) {
      const all = Object.entries(ft[w] || {}).filter(([p, t]) => t),
        e = lim ? all.filter(([p, t]) => t < lim) : all;
      if (e.length) {
        e.sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1));
        f[w] = e[0][0];
      } else if (all.length) delete f[w];
    }
    return f;
  };
  /* the end: only from the merged doc, never for a resigned game, corrected when a late claim changes the count */
  wordSearchEndPatch = function (game) {
    if (!game || game.resigned) return null;
    if (game.status === 'done') {
      if (game.mode === 'speed' || !game.ft) return null;
      const w = wordSearchWinner(wordSearchCounts(game));
      return w !== game.winner ? { winner: w } : null;
    }
    if (game.status !== 'active') return null;
    if (game.mode === 'speed') {
      const times = game.times || {},
        a = times.p1 || {},
        b = times.p2 || {};
      if (!(a.start && a.end && b.start && b.end)) return null;
      const da = a.end - a.start,
        db = b.end - b.start;
      return { status: 'done', winner: da === db ? 'tie' : da < db ? 'p1' : 'p2' };
    }
    const f = wsF(game);
    if (game.words.every(word => f[word.w]) || wordSearchOver(game))
      return { status: 'done', winner: wordSearchWinner(wordSearchCounts(game)) };
    return null;
  };
  wordSearchCheckEnd = function (game) {
    if (!me || !game) return;
    /* keep the raw found map equal to the resolved owners (a slower claim may come in later) */
    attempt(() => {
      if (game.mode !== 'speed' && game.ft) {
        const f = wsF(game),
          raw = game.found || {},
          fix = {};
        let n = 0;
        for (const w in f)
          if (raw[w] !== f[w]) {
            fix[w] = f[w];
            n++;
          }
        for (const w in raw)
          if (raw[w] && !f[w]) {
            fix[w] = null;
            n++;
          }
        const k = game.id + JSON.stringify(fix);
        if (n && ui.g.fixKey !== k) {
          ui.g.fixKey = k;
          setTimeout(() => {
            store.update(game.id, { found: fix });
          }, 0);
        }
      }
    });
    const patch = wordSearchEndPatch(game);
    if (!patch) {
      ui.g.endKey = null;
      return;
    }
    const key = game.id + (patch.status || '') + patch.winner;
    if (ui.g.endKey === key) return;
    ui.g.endKey = key;
    setTimeout(() => {
      const gg = games.find(x => x.id === game.id);
      const p2 = wordSearchEndPatch(gg);
      if (p2) store.update(gg.id, p2);
    }, 0);
  };
  finishWordSearch = async function (game) {
    attempt(() => WordSearchStart.timeUp?.(game));
    const p = wordSearchEndPatch(games.find(x => x.id === game.id) || game);
    if (p) return store.update(game.id, p);
  };
  /* a timed race ends on time from any screen (also when both phones are on Home) */
  const ENDED = {};
  setInterval(() => {
    if (!me) return;
    const c = cur();
    for (const game of games) {
      if (!game || game.type !== 'ws' || game.status !== 'active' || game.archived || !wordSearchOver(game)) continue;
      if (c && c.id === game.id && now() - game.endsAt < 3000) continue;
      if (ENDED[game.id] && Date.now() - ENDED[game.id] < 5000) continue;
      ENDED[game.id] = Date.now();
      const p = wordSearchEndPatch(game);
      if (p) store.update(game.id, p);
    }
    /* list card of a race without a timer: same live line and Ready highlight as the timed one */
    if (route.screen === 'home')
      document.querySelectorAll('#view .gcard[data-id]').forEach(element => {
        const game = games.find(game => game.id === element.dataset.id);
        if (!game || game.type !== 'ws' || game.status !== 'active' || game.timer > 0 || !gated(game)) return;
        const box = element.querySelector('.sb'),
          txt = G.ws.sub(game);
        if (box && box.textContent !== txt) box.textContent = txt;
        element.classList.toggle(
          'wsready',
          !wsGoAt(game) && !!(game.ready || {})[other(me)] && !(game.ready || {})[me],
        );
      });
  }, 1000);

  /* hints: one per player per game, the same word again for free until it is found */
  const hintOf = (game, opponent) =>
    game.hints && game.hints[opponent] && game.hints[opponent].w
      ? game.hints[opponent]
      : opponent === me && ui.g.myHint && ui.g.myHint.id === game.id
        ? ui.g.myHint
        : null; // myHint: my own pick, until the store echoes it (a fast second tap must not pick a second word)
  WordSearchStart.hintState = game => {
    const hint = hintOf(game, me);
    if (!hint) return 'new';
    const own = wordSearchOwn(game);
    return own[hint.w] ? (game.mode !== 'speed' && own[hint.w] !== me ? 'new' : 'spent') : 'again';
  };
  window.wsHintPick = function (game, left) {
    const hint = hintOf(game, me);
    if (hint) {
      const p = left.find(x => x.w === hint.w);
      if (p) {
        return p;
      }
      if (game.mode === 'speed' || wordSearchOwn(game)[hint.w] === me) return null;
    }
    const p = left[randomInt(left.length)];
    if (!p) return null;
    const patch = { hints: { [me]: { w: p.w, at: now() } } };
    if (game.mode === 'speed') {
      const time = (game.times || {})[me] || {};
      if (time.start && !time.end) {
        patch.times = { [me]: { start: time.start - 10000 } };
        ui.g.penAt = performance.now();
      }
    }
    ui.g.myHint = { id: game.id, w: p.w, at: patch.hints[me].at };

    ui.g.hintNew = 1;
    attempt(() => store.update(game.id, patch));
    return p;
  };

  /* grid maker: exactly-once words, no nested words, no rude words */
  const BAD =
    'ANAL ANUS ARSE ASS BOOB BUTT BITCH BONER CLIT COCK COON CRAP CUM CUNT DAMN DICK DILDO DYKE FAG FAP FART FUC FUK FCK FUX HELL HOE HOMO JAP JIZZ KKK KIKE KUNT LEZ MILF NAZI NIG NUDE ORGY PEE PEDO PENIS PISS POO PORN PRICK PUBE PUSSY PUSY QUEEF RAPE SEX SHAT SHIT SHYT SLUT SMUT SPIC SUCK SUK TARD TIT TURD TWAT VAG WANK WHORE WOP XXX'.split(
      ' ',
    );
  WordSearchStart.BAD = BAD;
  const rev = pat => pat.split('').reverse().join('');
  /* two listed words clash when one can be read inside the other, forwards or backwards */
  const clash = (WordSearchStart.clash = (a, word) => {
    const [l, s] = a.length >= word.length ? [a, word] : [word, a];
    return l.includes(s) || l.includes(rev(s));
  });
  const LINES = {};
  function linesOf(n) {
    if (LINES[n]) return LINES[n];
    const list = [];
    for (let r = 0; r < n; r++) {
      const a = [];
      for (let c = 0; c < n; c++) a.push(r * n + c);
      list.push(a);
    }
    for (let c = 0; c < n; c++) {
      const a = [];
      for (let r = 0; r < n; r++) a.push(r * n + c);
      list.push(a);
    }
    for (let d = -(n - 1); d <= n - 1; d++) {
      const a = [],
        b = [];
      for (let r = 0; r < n; r++) {
        const c = r + d;
        if (c >= 0 && c < n) a.push(r * n + c);
        const c2 = n - 1 - r - d;
        if (c2 >= 0 && c2 < n) b.push(r * n + c2);
      }
      if (a.length >= 3) list.push(a);
      if (b.length >= 3) list.push(b);
    }
    return (LINES[n] = list);
  }
  /* every place a pattern can be read (both directions), as lists of cell numbers */
  function occur(strs, lines, pat) {
    const out = [],
      rp = rev(pat),
      pats = rp === pat ? [pat] : [pat, rp];
    for (let i = 0; i < lines.length; i++) {
      const s = strs[i];
      if (s.length < pat.length) continue;
      for (const pat of pats) {
        let k = s.indexOf(pat);
        while (k >= 0) {
          out.push(lines[i].slice(k, k + pat.length));
          k = s.indexOf(pat, k + 1);
        }
      }
    }
    return out;
  }
  const keyOf = a =>
    a
      .slice()
      .sort((x, y) => x - y)
      .join(',');
  /* cells that break a rule: a listed word readable somewhere else, or a rude word that is not just part of one listed word */
  let violations;
  WordSearchStart.violations = (letters, n, placed) => violations(letters.split(''), n, placed);

  /* Word Search: wider blocklist, direction quota, Q X Z in the filler */
  (() => {
    const MORE =
      'ABO ARSEHOLE BALLSACK BARF BASTARD BDSM BEANER BELLEND BIATCH BIMBO BINT BLOWJOB BOLLOCK BOLLOX BONDAGE BONG BONK BOOGER BOOTY BOOZE BTCH BUGGER BUM BUSTY CABRON CANNABIS CHINAMAN CHINGA CHINK COCAINE COJONES COK CONDOM COOCH COOTER CRETIN CRIPPLE CROTCH CUCK CULO CUNNY DAGO DAMM DARKIE DARKY DIARRHEA DIK DILF DONG DOPE DOUCH DRUG DRUNK ENEMA ERECT EROTIC FANNY FATSO FATTY FECES FECK FELCH FELLAT FETISH FISTING FVCK FUQ GANJA GENOCIDE GILF GOLLIWOG GOOK GRINGO GROIN GYP HANDJOB HARDON HEEB HENTAI HEROIN HITLER HOLOCAUST HONKIE HONKY HOOKER HORNY HUMP HYMIE IDIOT IMBECILE INCEL INCEST INJUN JACKOFF JERKOFF JIGABOO JIHAD JISM JOTO JUNKIE KAFFIR KAFIR KILL KINK KLAN KNOB KNOCKERS KOCK KRAUT LABIA LESBO LOSER LSD LUBE LYNCH MARICON MARIJUANA MASTURBAT MDMA METH MIDGET MIERDA MINGE MOFO MOLEST MONG MORON MUFF MULATTO MURDER NAKED NARC NEGRO NIGGA NIP NIPPLE NONCE NUTSACK NYMPHO OPIUM ORGASM PAEDO PAKI PANTIES PANTY PECKER PEEN PENDEJO PENUS PERV PHUCK PHUK PIKEY PIMP POOF PRON PUBIC PUKE PUSSI PUTA PUTO QUEER QUIM RAGHEAD RAPIST RECTUM REDSKIN RETARD RIMJOB SAMBO SCHLONG SCROTUM SEMEN SHAG SHEMALE SHIKSA SHITE SHROOMS SHT SIMP SISSY SKANK SLAG SLAVE SNATCH SNOT SODOM SPASTIC SPAZ SPERM SPIK SPLIFF SPUNK SQUAW STD STFU STONED STONER STRIPPER STUPID SUICIDE SUX SWASTIKA TERRORIST TESTES TESTICLE THONG THOT TOPLESS TOSSER TOWELHEAD TRANNY UGLY URINE VERGA VIBRATOR VOMIT VULVA WANG WEINER WETBACK WHITEY WIENER WILLY WOG WTF YID ZIPPERHEAD'.split(
        ' ',
      );
    for (const w of MORE) if (!BAD.includes(w)) BAD.push(w);
    // read by chance in the cg2 grids (release-blockers.md)
    for (const w of ['KYS', 'HIV', 'ISIS']) if (!BAD.includes(w)) BAD.push(w);
    /* every blocked word and its mirror image; a table of their first three letters makes the scan cheap */
    const BSET = new Set(),
      P3 = new Set();
    let BMAX = 3;
    for (const b of BAD) {
      for (const q of [b, rev(b)]) {
        BSET.add(q);
        P3.add(q.slice(0, 3));
      }
      if (b.length > BMAX) BMAX = b.length;
    }
    function scan(game, n, placed) {
      const lines = linesOf(n),
        strs = lines.map(line => {
          let s = '';
          for (const i of line) s += game[i] || '.';
          return s;
        }),
        bad = [];
      const sets = placed.map(p => {
          const a = [];
          for (let i = 0; i < p.w.length; i++) a.push((p.r + p.dr * i) * n + p.c + p.dc * i);
          return a;
        }),
        keys = sets.map(keyOf);
      placed.forEach((p, j) => {
        for (const o of occur(strs, lines, p.w)) if (keyOf(o) !== keys[j]) bad.push(o);
      });
      for (let li = 0; li < lines.length; li++) {
        const s = strs[li],
          count = s.length;
        for (let k = 0; k + 3 <= count; k++) {
          if (!P3.has(s.substr(k, 3))) continue;
          for (let m = Math.min(BMAX, count - k); m >= 3; m--) {
            if (!BSET.has(s.substr(k, m))) continue;
            const o = lines[li].slice(k, k + m);
            if (!sets.some(ps => o.every(i => ps.includes(i)))) bad.push(o);
          }
        }
      }
      return bad;
    }
    violations = scan;
    const FILL = 'EEEEEEEEAAAAAAIIIIIIOOOOOORRRRRRTTTTTTNNNNNNSSSSSSLLLLCCCCUUUDDDPPPMMMHHHGGBBFFYYWWKKVVJXZQ';
    const isDiag = p => p.dr !== 0 && p.dc !== 0,
      isBack = p => p.dc < 0 || (p.dc === 0 && p.dr < 0);

    makeSearch = function (words, n, dcount, decoy) {
      /* never keep a word that can be read inside another listed word (the longer one stays) */
      const list = [];
      for (const word of words.slice().sort((a, b) => b.length - a.length))
        if (!list.some(x => clash(x, word))) list.push(word);
      const ALL = [],
        directions = [],
        BK = [];
      for (let i = 0; i < dcount; i++) {
        ALL.push(i);
        if (DIRS[i][0] && DIRS[i][1]) directions.push(i);
        if (i >= 4) BK.push(i);
      }
      const needD = directions.length ? Math.min(2, list.length) : 0,
        needB = BK.length ? Math.min(2, Math.max(0, list.length - needD)) : 0;
      let best = null;
      /* 60 layouts; up to 240 more only while no layout has every word and the quota (rare: lists of grid-long words) */
      for (let attempt = 0; attempt < 300; attempt++) {
        if (attempt >= 60 && best && (best.score & 1 || best.placed.length < list.length)) break;
        const letters = Array(n * n).fill(''),
          placed = [];
        /*
         * plan: every word draws a direction evenly, then the plan is topped up to the quota. Shorter
         * words are changed first
         *     (a word as long as the grid has one diagonal only). A diagonal top-up keeps the word's
         *     reading sense and a backwards
         *     top-up keeps its line, so the two quotas never undo each other.
         */
        const plan = list.map(() => randomInt(dcount)),
          idx = list.map((_, i) => i),
          order = shuffle(idx.filter(i => list[i].length < n)).concat(shuffle(idx.filter(i => list[i].length >= n)));
        for (let q = 0, have = plan.filter(d => directions.includes(d)).length; have < needD && q < order.length; q++) {
          const j = order[q];
          if (directions.includes(plan[j])) continue;
          plan[j] = (plan[j] >= 4 ? 6 : 2) + randomInt(2);
          have++;
        }
        for (let q = order.length - 1, have = plan.filter(d => d >= 4).length; have < needB && q >= 0; q--) {
          const j = order[q];
          if (plan[j] >= 4) continue;
          plan[j] = plan[j] === 0 ? 4 : plan[j] === 1 ? 5 : plan[j] === 2 ? 6 : 7;
          have++;
        }
        /* every second try puts the diagonal words in first, while the grid is still open: a list of long words fills the rows and leaves no diagonal. The saved order stays longest first, so the word list on screen says nothing about direction. */
        const seq =
          attempt % 2
            ? idx.slice().sort((a, b) => directions.includes(plan[b]) - directions.includes(plan[a]) || a - b)
            : idx;
        for (const j of seq) {
          const w = list[j],
            count = w.length,
            span = n - count + 1;
          if (span < 1) continue;
          /* direction first: the planned one, then the others of its kind, then any allowed one. For each, every in-bounds
         place is checked and one of the fitting places is taken at random (no out-of-bounds draws thrown away). */
          const planned = plan[j],
            kind = directions.includes(planned)
              ? directions.filter(direction => direction >= 4 === planned >= 4)
              : planned >= 4
                ? BK
                : ALL;
          const dl = [planned].concat(
            shuffle(kind.filter(d => d !== planned)),
            shuffle(ALL.filter(d => d !== planned && !kind.includes(d))),
          );
          for (const d of dl) {
            const dr = DIRS[d][0],
              dc = DIRS[d][1],
              r0 = dr < 0 ? count - 1 : 0,
              c0 = dc < 0 ? count - 1 : 0,
              nr = dr ? span : n,
              nc = dc ? span : n,
              fits = [];
            for (let a = 0; a < nr; a++)
              for (let b = 0; b < nc; b++) {
                const r = r0 + a,
                  c = c0 + b;
                let fit = true;
                for (let i = 0; i < count; i++) {
                  const letter = letters[(r + dr * i) * n + c + dc * i];
                  if (letter && letter !== w[i]) {
                    fit = false;
                    break;
                  }
                }
                if (fit) fits.push(r * n + c);
              }
            if (!fits.length) continue;
            const fit = fits[randomInt(fits.length)],
              r = (fit / n) | 0,
              c = fit % n;
            for (let i = 0; i < count; i++) letters[(r + dr * i) * n + c + dc * i] = w[i];
            placed.push({ w, r, c, dr, dc });
            break;
          }
        }
        placed.sort((a, b) => list.indexOf(a.w) - list.indexOf(b.w));
        const qok = placed.filter(isDiag).length >= needD && placed.filter(isBack).length >= needB,
          score = placed.length * 2 + (qok ? 1 : 0);
        if (placed.length < 3 || (best && score <= best.score)) continue;
        const fixed = letters.map(letter => !!letter);
        if (decoy) {
          let made = 0;
          for (let t = 0; t < 600 && made < Math.round(n * 0.9); t++) {
            const p = placed[randomInt(placed.length)],
              L = Math.max(2, Math.min(p.w.length - 2, 2 + randomInt(3))),
              f = p.w.slice(0, L);
            const [dr, dc] = DIRS[randomInt(8)],
              r = randomInt(n),
              c = randomInt(n),
              er = r + dr * (L - 1),
              ec = c + dc * (L - 1);
            if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
            let ok = true;
            for (let i = 0; i < L; i++)
              if (letters[(r + dr * i) * n + c + dc * i]) {
                ok = false;
                break;
              }
            if (!ok) continue;
            for (let i = 0; i < L; i++) letters[(r + dr * i) * n + c + dc * i] = f[i];
            made++;
          }
        }
        for (let i = 0; i < letters.length; i++) if (!letters[i]) letters[i] = FILL[randomInt(FILL.length)];
        /* re-roll the filler letters involved until every word reads exactly once and nothing blocked is left */
        let clean = false;
        for (let k = 0; k < 500; k++) {
          const bad = scan(letters, n, placed);
          if (!bad.length) {
            clean = true;
            break;
          }
          let stuck = false;
          for (const o of bad) {
            const free = o.filter(i => !fixed[i]);
            if (!free.length) {
              stuck = true;
              break;
            }
            letters[free[randomInt(free.length)]] = FILL[randomInt(FILL.length)];
          }
          if (stuck) break;
        }
        if (!clean) continue;
        /* a Q, X or Z inside a hidden word gets company in the filler, so the rare letter does not point at the word */
        const free = [];
        for (let i = 0; i < letters.length; i++) if (!fixed[i]) free.push(i);
        for (const ch of 'QXZ') {
          if (!placed.some(p => p.w.includes(ch)) || free.some(i => letters[i] === ch)) continue;
          for (let t = 0; t < 20 && free.length; t++) {
            const i = free[randomInt(free.length)],
              old = letters[i];
            if ('QXZ'.includes(old)) continue;
            letters[i] = ch;
            if (!scan(letters, n, placed).length) break;
            letters[i] = old;
          }
        }
        best = { g: letters, placed, score };
        if (placed.length === list.length && qok) break;
      }
      if (!best) return null;
      return { letters: best.g.join(''), words: best.placed };
    };
  })();

  /* custom words: fold accents, accept,; and new lines, say what was skipped */
  window.wsParseCustom = function (text) {
    const ok = [],
      skip = [],
      seen = new Set();
    for (const raw of String(text || '')
      .split(/[\n,;]+/)
      .map(s => s.trim())
      .filter(Boolean)) {
      let text = raw;
      attempt(() => (text = raw.normalize('NFD').replace(/[̀-ͯ]/g, '')));
      text = text
        .replace(/[ßẞ]/g, 'ss')
        .replace(/[æÆ]/g, 'ae')
        .replace(/[œŒ]/g, 'oe')
        .replace(/[øØ]/g, 'o')
        .replace(/[đĐ]/g, 'd')
        .replace(/[łŁ]/g, 'l');
      const show = raw.length > 18 ? raw.slice(0, 17) + '…' : raw;
      if (/[0-9]/.test(text)) {
        skip.push([show, 'has a number']);
        continue;
      }
      const w = text.toUpperCase().replace(/[^A-Z]/g, '');
      let odd = false;
      attempt(() => (odd = /[^\x00-\x7f]/.test(text) && /\p{L}/u.test(text.replace(/[\x00-\x7f]/g, ''))));
      if (odd) {
        skip.push([show, 'letters A to Z only']);
        continue;
      }
      if (w.length < 3) {
        skip.push([show, 'too short']);
        continue;
      }
      if (w.length > 15) {
        skip.push([show, 'too long']);
        continue;
      }
      if (seen.has(w)) continue;
      const inside = ok.find(x => clash(x, w));
      if (inside) {
        skip.push([show, 'overlaps ' + inside]);
        continue;
      }
      if (ok.length >= 15) {
        skip.push([show, '15 words at most']);
        continue;
      }
      ok.push(w);
      seen.add(w);
    }
    return { ok, skip };
  };
  /* the line under the box: how many words are ready and which ones were skipped (err: 'few' or 'fit') */
  function codeNote(err) {
    const element = document.getElementById('ws-cnote');
    if (!element) return false;
    const { ok, skip } = wsParseCustom(ui.opt.ws.custom);
    let t = '',
      bad = false;
    if (err === 'fit') {
      t = 'Those words do not fit together. Take one out or pick a harder level.';
      bad = true;
    } else if (err === 'few' || (err && ok.length < 3)) {
      t = ok.length
        ? `Only ${ok.length} ${ok.length === 1 ? 'word' : 'words'} so far. Add at least 3, each 3 to 15 letters.`
        : 'Add at least 3 words, each 3 to 15 letters.';
      bad = true;
    } else if (ok.length) t = `${ok.length} ${ok.length === 1 ? 'word' : 'words'} ready.`;
    if (skip.length)
      t +=
        (t ? ' ' : '') +
        'Skipped: ' +
        skip
          .slice(0, 4)
          .map(([a, b]) => `${a} (${b})`)
          .join(', ') +
        (skip.length > 4 ? ` and ${skip.length - 4} more` : '') +
        '.';
    element.textContent = t;
    element.classList.toggle('bad', bad);
    if (bad) {
      element.classList.remove('shake');
      void element.offsetWidth;
      element.classList.add('shake');
      playEffect('tok', { pitch: 0.8 });
      attempt(() => element.scrollIntoView({ block: 'nearest' }));
    }
    return true;
  }
  WordSearchStart.cnote = codeNote;
  document.addEventListener('input', event => {
    if (event.target && event.target.id === 'ws-custom') {
      ui.opt.ws.custom = event.target.value;
      codeNote();
    }
  });

  /* start: clean word list, a grid that holds every word, the Ready gate on every race */
  G.ws.startRace = async function () {
    const options = ui.opt.ws;
    if (!WORD_SEARCH_LEVELS[options.diff]) options.diff = 'med';
    const difficulty = WORD_SEARCH_LEVELS[options.diff];
    let list,
      n = difficulty.n,
      theme = options.theme,
      auto = false,
      puzzle = null;
    const say = (kind, msg) => {
      if (!(ui.modal === 'new-ws' && codeNote(kind))) toast(msg);
    };
    if (options.theme === 'custom') {
      list = wsParseCustom(options.custom).ok;
      if (list.length < 3) {
        say('few', 'Add at least 3 words, each 3 to 15 letters.');
        return;
      }
      n = Math.min(15, Math.max(n, ...list.map(w => w.length)));
      for (; n <= 15; n++) {
        for (let t = 0; t < 3 && !(puzzle && puzzle.words.length === list.length); t++)
          puzzle = makeSearch(list, n, difficulty.d, difficulty.decoy);
        if (puzzle && puzzle.words.length === list.length) break;
      }
      if (!puzzle || puzzle.words.length < list.length) {
        say('fit', 'Those words do not fit together. Take one out.');
        return;
      }
      n = Math.min(15, n);
    } else {
      const keys = Object.keys(WORD_SEARCH_THEMES).filter(
          k => k !== 'custom' && !(window.isThemeLocked && isThemeLocked(k)),
        ),
        last = ui.wsLastTheme;
      let th = options.theme;
      if (th === 'auto' || !WORD_SEARCH_THEMES[th] || (window.isThemeLocked && isThemeLocked(th))) {
        const pool = keys.filter(k => k !== last);
        th = pool[randomInt(pool.length)];
        auto = true;
      }
      ui.wsLastTheme = th;
      theme = th;
      for (let t = 0; t < 8; t++) {
        list = [];
        for (const w of shuffle(WORD_SEARCH_THEMES[th].w.split(' ').filter(w => w.length >= 3 && w.length <= n))) {
          if (list.length >= difficulty.k) break;
          if (!list.some(x => clash(x, w))) list.push(w);
        }
        const search = makeSearch(list, n, difficulty.d, difficulty.decoy);
        if (search && (!puzzle || search.words.length > puzzle.words.length)) puzzle = search;
        if (puzzle && puzzle.words.length === list.length) break;
      }
      if (!puzzle) {
        toast('That grid did not work out. Try again.');
        return;
      }
    }
    const timer = options.mode === 'race' ? (WORD_SEARCH_TIMERS[options.timer] || WORD_SEARCH_TIMERS.off).s : 0;
    await create(
      base('ws', {
        theme,
        auto,
        size: options.diff,
        diff: options.diff,
        mode: options.mode,
        timer,
        gate: options.mode === 'race' ? 1 : 0,
        startAt: null,
        endsAt: null,
        ready: {},
        hints: {},
        custom: options.theme === 'custom' ? options.custom : '',
        n,
        letters: puzzle.letters,
        words: puzzle.words,
        found: {},
        ft: {},
        sf: { p1: {}, p2: {} },
        times: { p1: {}, p2: {} },
      }),
    );
  };
  G.ws.resume = true;
  /* handles for the tests */
  WordSearchStart.t = {
    make: (w, n, d, k) => makeSearch(w, n, d, k),
    DIFF: WORD_SEARCH_LEVELS,
    THEMES: WORD_SEARCH_THEMES,
    shuffle,
    F: game => wsF(game),
    end: game => wordSearchEndPatch(game),
  };

  /* Ready / start writes */
  const act0 = G.ws.act;
  G.ws.act = async function (action, t, game) {
    if (action === 'ws-ready' && game) {
      if (game.status !== 'active' || wsGoAt(game)) return;
      const ready = game.ready || {},
        opponent = other(me),
        tm = now(),
        patch = { ready: { [me]: tm } };
      if (ready[opponent]) Object.assign(patch, startPatch(game, Math.max(ready[opponent], tm) + COUNTDOWN_MS));
      return upd(game, patch);
    }
    if (action === 'ws-clock' && game) {
      if (game.status !== 'active' || wsGoAt(game)) return;
      const tm = now();
      return upd(game, Object.assign({ ready: { [me]: tm } }, startPatch(game, tm + COUNTDOWN_MS)));
    }
    const pr = act0.call(this, action, t, game);
    if (action === 'ws-hint' && game) {
      attempt(() => {
        const element = document.getElementById('ws-hint');
        /*
         * the hint is saved to the game, and the render that follows would wipe the ring: keep the
         * live ring element (see after)
         */
        if (element && element.getAttribute('visibility') === 'visible') {
          const k = (ui.g.hintKeep = { el: element, until: performance.now() + 3200 });
          setTimeout(() => {
            if (ui.g.hintKeep !== k) return;
            ui.g.hintKeep = null;
            if (k.el.isConnected) k.el.setAttribute('visibility', 'hidden');
          }, 3260);
        }
        if (ui.g.hintNew) {
          ui.g.hintNew = 0;
          if (game.mode === 'speed' && window.WordSearchTimings && WordSearchTimings.once('gn-ws-hinttip2'))
            showWordSearchMessage('+10 seconds. Look for the ring', '', 2200);
        }
      });
    }
    return pr;
  };
  function hintUi(game) {
    const element = document.querySelector('#view .wshint');
    if (element) {
      const st = WordSearchStart.hintState(game),
        span = element.querySelector('span'),
        label =
          st === 'spent' || st === 'again' ? 'Used' : st === 'new' && game.mode === 'speed' ? 'Hint +10s' : 'Hint';
      element.classList.toggle('wsagain', st === 'again');
      if (span && span.textContent !== label) span.textContent = label;
      element.disabled = st === 'spent';
      element.classList.toggle('spent', st === 'spent');
      element.setAttribute('aria-label', st === 'spent' ? 'Hint used' : 'Hint');
    }
    const hintKeep = ui.g.hintKeep;
    if (hintKeep && hintKeep.el && performance.now() < hintKeep.until) {
      const element = document.getElementById('ws-hint');
      if (element && element !== hintKeep.el && hintKeep.el.getAttribute('visibility') === 'visible')
        element.replaceWith(hintKeep.el);
    }
    /* the other player's hint shows on my phone once, in the status capsule */
    const opponent = other(me),
      hint = hintOf(game, opponent);
    if (game.mode !== 'speed' && game.status === 'active') {
      if (hint && ui.g.ohInit && ui.g.ohSeen !== hint.at) {
        showWordSearchMessage(`${nameHtml(opponent)} used a hint`, 'hintmsg ' + opponent, 2200);
        playEffect('tick', { pitch: 0.9 });
      }
      ui.g.ohSeen = hint ? hint.at : 0;
      ui.g.ohInit = 1;
    }
    /* Speed: the clock jumps 10 s when the hint is taken */
    const box = document.getElementById('ws-timer');
    if (box && ui.g.penAt) {
      const el = performance.now() - ui.g.penAt;
      if (el < 900) {
        box.classList.add('pen');
        box.style.animationDelay = `-${Math.round(el)}ms`;
      } else ui.g.penAt = 0;
    }
  }
  /* both tapped Ready at the same moment: either phone writes the same start time */
  WordSearchStart.startTogether = game => {
    const ready = game.ready || {};
    if (game.status !== 'active' || !WordSearchStart.waiting(game) || !ready.p1 || !ready.p2 || ui.g.wsGo === game.id)
      return;
    ui.g.wsGo = game.id;
    store.update(game.id, startPatch(game, Math.max(ready.p1, ready.p2) + COUNTDOWN_MS));
  };
  wordSearchOnDraw(hintUi);
  /* Home counts like the game's clock, on the second */
  const clockOf = game => {
    if (!(game.endsAt > 0)) return formatTime(wordSearchLeft(game));
    const left = Math.min(game.timer, Math.ceil(Math.max(0, game.endsAt - now()) / 1000));
    return Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  };
  G.ws.sub = function (game) {
    const label = WORD_SEARCH_THEMES[game.theme]?.label || '';
    if (game.mode === 'speed') return `${label} · speed round`;
    const c = wordSearchCounts(game),
      opponent = other(me),
      ready = game.ready || {};
    if (game.status === 'active' && gated(game)) {
      const at = wsGoAt(game),
        kind = game.timer > 0 ? '3-minute race' : 'Race';
      if (!at) {
        if (ready[opponent] && !ready[me]) return `${nameOf(opponent)} is ready! Tap to join the race`;
        if (ready[me]) return `${kind} · waiting for ${nameOf(opponent)}`;
        return `${label} · ${game.timer > 0 ? '3-minute race' : 'race'}, tap Ready`;
      }
      if (now() < at) return 'Race starting now!';
      if (game.timer > 0 && !wordSearchOver(game))
        return `⏱ ${clockOf(game)} left · ${c.p1 + c.p2}/${game.words.length} found`;
    }
    return `${label} · ${c.p1 + c.p2}/${game.words.length} found`;
  };

  /* How to play */
  RULES.ws = [
    'Find the hidden words',
    'Drag across a word to circle it. You can also tap its first letter, then its last.',
    'Race: one grid, live on both phones. Whoever circles a word first keeps it, and it is gone for the other player.',
    'Most words wins. With the 3-minute timer, the count when the clock hits zero decides it. Same count is a tie.',
    'Speed: you each solve your own copy whenever you like. The fastest time wins.',
    'You get one hint per game. It rings the first letter of a word. In Speed a hint adds 10 seconds to your time.',
  ];
})();
