/* Word Search rules and flow */
(() => {
  const WSA = (window.WSA = window.WSA || {});
  const gated = (WSA.gated = g => !!g && g.mode !== 'speed' && (g.timer > 0 || !!g.gate));
  window.wsGoAt = g =>
    g && g.mode !== 'speed' ? g.startAt || (g.timer > 0 && g.endsAt ? g.endsAt - g.timer * 1000 : 0) : 0;
  const startPatch = (WSA.startPatch = (g, at) =>
    g.timer > 0 ? { startAt: at, endsAt: at + g.timer * 1000 } : { startAt: at });
  WSA.waiting = g => gated(g) && !wsGoAt(g);

  /* who owns a word: the earliest claim; a claim stamped at or after the bell never counts */
  wsF = function (g) {
    const f = { ...(g.found || {}) },
      ft = g.ft || {},
      lim = g.mode !== 'speed' && g.timer > 0 && g.endsAt ? g.endsAt : 0;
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
  wsEndPatch = function (g) {
    if (!g || g.resigned) return null;
    if (g.status === 'done') {
      if (g.mode === 'speed' || !g.ft) return null;
      const w = wsWinner(wsCounts(g));
      return w !== g.winner ? { winner: w } : null;
    }
    if (g.status !== 'active') return null;
    if (g.mode === 'speed') {
      const t = g.times || {},
        a = t.p1 || {},
        b = t.p2 || {};
      if (!(a.start && a.end && b.start && b.end)) return null;
      const da = a.end - a.start,
        db = b.end - b.start;
      return { status: 'done', winner: da === db ? 'tie' : da < db ? 'p1' : 'p2' };
    }
    const f = wsF(g);
    if (g.words.every(p => f[p.w]) || wsOver(g)) return { status: 'done', winner: wsWinner(wsCounts(g)) };
    return null;
  };
  wsCheckEnd = function (g) {
    if (!me || !g) return;
    /* keep the raw found map equal to the resolved owners (a slower claim used to overwrite it) */
    try {
      if (g.mode !== 'speed' && g.ft) {
        const f = wsF(g),
          raw = g.found || {},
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
        const k = g.id + JSON.stringify(fix);
        if (n && ui.g.fixKey !== k) {
          ui.g.fixKey = k;
          setTimeout(() => {
            try {
              store.update(g.id, { found: fix });
            } catch (e) {
              report(e);
            }
          }, 0);
        }
      }
    } catch (e) {
      report(e);
    }
    const patch = wsEndPatch(g);
    if (!patch) {
      ui.g.endKey = null;
      return;
    }
    const key = g.id + (patch.status || '') + patch.winner;
    if (ui.g.endKey === key) return;
    ui.g.endKey = key;
    setTimeout(() => {
      const gg = games.find(x => x.id === g.id);
      const p2 = wsEndPatch(gg);
      if (p2) store.update(gg.id, p2);
    }, 0);
  };
  wsFinish = async function (g) {
    try {
      WSA.timeUp && WSA.timeUp(g);
    } catch (e) {
      report(e);
    }
    const p = wsEndPatch(games.find(x => x.id === g.id) || g);
    if (p) return store.update(g.id, p);
  };
  /* a timed race ends on time from any screen (both phones on Home used to leave it running for ever) */
  const ENDED = {};
  setInterval(() => {
    try {
      if (!me) return;
      const c = cur();
      for (const g of games) {
        if (!g || g.type !== 'ws' || g.status !== 'active' || g.archived || !wsOver(g)) continue;
        if (c && c.id === g.id && now() - g.endsAt < 3000) continue;
        if (ENDED[g.id] && Date.now() - ENDED[g.id] < 5000) continue;
        ENDED[g.id] = Date.now();
        const p = wsEndPatch(g);
        if (p) store.update(g.id, p);
      }
      /* list card of a race without a timer: same live line and Ready highlight as the timed one */
      if (route.screen === 'home')
        document.querySelectorAll('#view .gcard[data-id]').forEach(el => {
          const g = games.find(x => x.id === el.dataset.id);
          if (!g || g.type !== 'ws' || g.status !== 'active' || g.timer > 0 || !gated(g)) return;
          const sb = el.querySelector('.sb'),
            txt = G.ws.sub(g);
          if (sb && sb.textContent !== txt) sb.textContent = txt;
          el.classList.toggle('wsready', !wsGoAt(g) && !!(g.ready || {})[other(me)] && !(g.ready || {})[me]);
        });
    } catch (e) {
      report(e);
    }
  }, 1000);

  /* hints: one per player per game, the same word again for free until it is found */
  const hintOf = (g, p) =>
    g.hints && g.hints[p] && g.hints[p].w
      ? g.hints[p]
      : p === me && ui.g.myHint && ui.g.myHint.id === g.id
        ? ui.g.myHint
        : null; /* myHint: my own pick, until the store echoes it (a fast second tap must not pick a second word) */
  WSA.hintState = g => {
    const h = hintOf(g, me);
    if (!h) return 'new';
    const own = wsOwn(g);
    return own[h.w] ? (g.mode !== 'speed' && own[h.w] !== me ? 'new' : 'spent') : 'again';
  };
  window.wsHintPick = function (g, left) {
    const h = hintOf(g, me);
    if (h) {
      const p = left.find(x => x.w === h.w);
      if (p) {
        ui.g.hintAt = performance.now();
        return p;
      }
      if (g.mode === 'speed' || wsOwn(g)[h.w] === me) return null;
    }
    const p = left[rnd(left.length)];
    if (!p) return null;
    const patch = { hints: { [me]: { w: p.w, at: now() } } };
    if (g.mode === 'speed') {
      const mt = (g.times || {})[me] || {};
      if (mt.start && !mt.end) {
        patch.times = { [me]: { start: mt.start - 10000 } };
        ui.g.penAt = performance.now();
      }
    }
    ui.g.myHint = { id: g.id, w: p.w, at: patch.hints[me].at };
    ui.g.hintAt = performance.now();
    ui.g.hintNew = 1;
    try {
      store.update(g.id, patch);
    } catch (e) {
      report(e);
    }
    return p;
  };

  /* grid maker: exactly-once words, no nested words, no rude words */
  const BAD =
    'ANAL ANUS ARSE ASS BOOB BUTT BITCH BONER CLIT COCK COON CRAP CUM CUNT DAMN DICK DILDO DYKE FAG FAP FART FUC FUK FCK FUX HELL HOE HOMO JAP JIZZ KKK KIKE KUNT LEZ MILF NAZI NIG NUDE ORGY PEE PEDO PENIS PISS POO PORN PRICK PUBE PUSSY PUSY QUEEF RAPE SEX SHAT SHIT SHYT SLUT SMUT SPIC SUCK SUK TARD TIT TURD TWAT VAG WANK WHORE WOP XXX'.split(
      ' ',
    );
  WSA.BAD = BAD;
  const rev = w => w.split('').reverse().join('');
  /* two listed words clash when one can be read inside the other, forwards or backwards */
  const clash = (WSA.clash = (a, b) => {
    const [l, s] = a.length >= b.length ? [a, b] : [b, a];
    return l.includes(s) || l.includes(rev(s));
  });
  const LINES = {};
  function linesOf(n) {
    if (LINES[n]) return LINES[n];
    const L = [];
    for (let r = 0; r < n; r++) {
      const a = [];
      for (let c = 0; c < n; c++) a.push(r * n + c);
      L.push(a);
    }
    for (let c = 0; c < n; c++) {
      const a = [];
      for (let r = 0; r < n; r++) a.push(r * n + c);
      L.push(a);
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
      if (a.length >= 3) L.push(a);
      if (b.length >= 3) L.push(b);
    }
    return (LINES[n] = L);
  }
  /* every place a pattern can be read (both directions), as lists of cell numbers */
  function occur(strs, lines, pat) {
    const out = [],
      rp = rev(pat),
      pats = rp === pat ? [pat] : [pat, rp];
    for (let i = 0; i < lines.length; i++) {
      const s = strs[i];
      if (s.length < pat.length) continue;
      for (const q of pats) {
        let k = s.indexOf(q);
        while (k >= 0) {
          out.push(lines[i].slice(k, k + q.length));
          k = s.indexOf(q, k + 1);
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
  function wsViolations(g, n, placed) {
    const lines = linesOf(n),
      strs = lines.map(l => {
        let s = '';
        for (const i of l) s += g[i] || '.';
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
    for (const b of BAD)
      for (const o of occur(strs, lines, b)) {
        if (!sets.some(ps => o.every(i => ps.includes(i)))) bad.push(o);
      }
    return bad;
  }
  WSA.violations = (letters, n, placed) => wsViolations(letters.split(''), n, placed);

  /* Word Search: wider blocklist, direction quota, Q X Z in the filler */
  (() => {
    const MORE =
      'ABO ARSEHOLE BALLSACK BARF BASTARD BDSM BEANER BELLEND BIATCH BIMBO BINT BLOWJOB BOLLOCK BOLLOX BONDAGE BONG BONK BOOGER BOOTY BOOZE BTCH BUGGER BUM BUSTY CABRON CANNABIS CHINAMAN CHINGA CHINK COCAINE COJONES COK CONDOM COOCH COOTER CRETIN CRIPPLE CROTCH CUCK CULO CUNNY DAGO DAMM DARKIE DARKY DIARRHEA DIK DILF DONG DOPE DOUCH DRUG DRUNK ENEMA ERECT EROTIC FANNY FATSO FATTY FECES FECK FELCH FELLAT FETISH FISTING FVCK FUQ GANJA GENOCIDE GILF GOLLIWOG GOOK GRINGO GROIN GYP HANDJOB HARDON HEEB HENTAI HEROIN HITLER HOLOCAUST HONKIE HONKY HOOKER HORNY HUMP HYMIE IDIOT IMBECILE INCEL INCEST INJUN JACKOFF JERKOFF JIGABOO JIHAD JISM JOTO JUNKIE KAFFIR KAFIR KILL KINK KLAN KNOB KNOCKERS KOCK KRAUT LABIA LESBO LOSER LSD LUBE LYNCH MARICON MARIJUANA MASTURBAT MDMA METH MIDGET MIERDA MINGE MOFO MOLEST MONG MORON MUFF MULATTO MURDER NAKED NARC NEGRO NIGGA NIP NIPPLE NONCE NUTSACK NYMPHO OPIUM ORGASM PAEDO PAKI PANTIES PANTY PECKER PEEN PENDEJO PENUS PERV PHUCK PHUK PIKEY PIMP POOF PRON PUBIC PUKE PUSSI PUTA PUTO QUEER QUIM RAGHEAD RAPIST RECTUM REDSKIN RETARD RIMJOB SAMBO SCHLONG SCROTUM SEMEN SHAG SHEMALE SHIKSA SHITE SHROOMS SHT SIMP SISSY SKANK SLAG SLAVE SNATCH SNOT SODOM SPASTIC SPAZ SPERM SPIK SPLIFF SPUNK SQUAW STD STFU STONED STONER STRIPPER STUPID SUICIDE SUX SWASTIKA TERRORIST TESTES TESTICLE THONG THOT TOPLESS TOSSER TOWELHEAD TRANNY UGLY URINE VERGA VIBRATOR VOMIT VULVA WANG WEINER WETBACK WHITEY WIENER WILLY WOG WTF YID ZIPPERHEAD'.split(
        ' ',
      );
    for (const w of MORE) if (!BAD.includes(w)) BAD.push(w);
    /* read by chance in the cg2 grids (release-blockers.md) */ for (const w of ['KYS', 'HIV', 'ISIS'])
      if (!BAD.includes(w)) BAD.push(w);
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
    function scan(g, n, placed) {
      const lines = linesOf(n),
        strs = lines.map(l => {
          let s = '';
          for (const i of l) s += g[i] || '.';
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
          L = s.length;
        for (let k = 0; k + 3 <= L; k++) {
          if (!P3.has(s.substr(k, 3))) continue;
          for (let m = Math.min(BMAX, L - k); m >= 3; m--) {
            if (!BSET.has(s.substr(k, m))) continue;
            const o = lines[li].slice(k, k + m);
            if (!sets.some(ps => o.every(i => ps.includes(i)))) bad.push(o);
          }
        }
      }
      return bad;
    }
    wsViolations = scan;
    const FILL = 'EEEEEEEEAAAAAAIIIIIIOOOOOORRRRRRTTTTTTNNNNNNSSSSSSLLLLCCCCUUUDDDPPPMMMHHHGGBBFFYYWWKKVVJXZQ';
    const isDiag = p => p.dr !== 0 && p.dc !== 0,
      isBack = p => p.dc < 0 || (p.dc === 0 && p.dr < 0);
    WSA.q73 = { isDiag, isBack, FILL, scan };
    makeSearch = function (words, n, dcount, decoy) {
      /* never keep a word that can be read inside another listed word (the longer one stays) */
      const list = [];
      for (const w of words.slice().sort((a, b) => b.length - a.length)) if (!list.some(x => clash(x, w))) list.push(w);
      const ALL = [],
        DG = [],
        BK = [];
      for (let i = 0; i < dcount; i++) {
        ALL.push(i);
        if (DIRS[i][0] && DIRS[i][1]) DG.push(i);
        if (i >= 4) BK.push(i);
      }
      const needD = DG.length ? Math.min(2, list.length) : 0,
        needB = BK.length ? Math.min(2, Math.max(0, list.length - needD)) : 0;
      let best = null;
      /*
       * 60 layouts as before; up to 240 more only while no layout has every word and the quota (rare:
       * lists of grid-long words)
       */
      for (let attempt = 0; attempt < 300; attempt++) {
        if (attempt >= 60 && best && (best.score & 1 || best.placed.length < list.length)) break;
        const g = Array(n * n).fill(''),
          placed = [];
        /*
         * plan: every word draws a direction evenly, then the plan is topped up to the quota. Shorter
         * words are changed first
         *     (a word as long as the grid has one diagonal only). A diagonal top-up keeps the word's
         *     reading sense and a backwards
         *     top-up keeps its line, so the two quotas never undo each other.
         */
        const plan = list.map(() => rnd(dcount)),
          idx = list.map((_, i) => i),
          order = shuffle(idx.filter(i => list[i].length < n)).concat(shuffle(idx.filter(i => list[i].length >= n)));
        for (let q = 0, have = plan.filter(d => DG.includes(d)).length; have < needD && q < order.length; q++) {
          const j = order[q];
          if (DG.includes(plan[j])) continue;
          plan[j] = (plan[j] >= 4 ? 6 : 2) + rnd(2);
          have++;
        }
        for (let q = order.length - 1, have = plan.filter(d => d >= 4).length; have < needB && q >= 0; q--) {
          const j = order[q];
          if (plan[j] >= 4) continue;
          plan[j] = plan[j] === 0 ? 4 : plan[j] === 1 ? 5 : plan[j] === 2 ? 6 : 7;
          have++;
        }
        /*
         * every second try puts the diagonal words in first, while the grid is still open (a list of
         * long words fills the rows
         *     and leaves no diagonal). The saved order stays longest first, as before, so the word
         *     list on screen says nothing
         *     about direction.
         */
        const seq =
          attempt % 2 ? idx.slice().sort((a, b) => DG.includes(plan[b]) - DG.includes(plan[a]) || a - b) : idx;
        for (const j of seq) {
          const w = list[j],
            L = w.length,
            span = n - L + 1;
          if (span < 1) continue;
          /* direction first: the planned one, then the others of its kind, then any allowed one. For each, every in-bounds
         place is checked and one of the fitting places is taken at random (no out-of-bounds draws thrown away). */
          const pd = plan[j],
            kind = DG.includes(pd) ? DG.filter(d => d >= 4 === pd >= 4) : pd >= 4 ? BK : ALL;
          const dl = [pd].concat(
            shuffle(kind.filter(d => d !== pd)),
            shuffle(ALL.filter(d => d !== pd && !kind.includes(d))),
          );
          for (const d of dl) {
            const dr = DIRS[d][0],
              dc = DIRS[d][1],
              r0 = dr < 0 ? L - 1 : 0,
              c0 = dc < 0 ? L - 1 : 0,
              nr = dr ? span : n,
              nc = dc ? span : n,
              fits = [];
            for (let a = 0; a < nr; a++)
              for (let b = 0; b < nc; b++) {
                const r = r0 + a,
                  c = c0 + b;
                let fit = true;
                for (let i = 0; i < L; i++) {
                  const ch = g[(r + dr * i) * n + c + dc * i];
                  if (ch && ch !== w[i]) {
                    fit = false;
                    break;
                  }
                }
                if (fit) fits.push(r * n + c);
              }
            if (!fits.length) continue;
            const at = fits[rnd(fits.length)],
              r = (at / n) | 0,
              c = at % n;
            for (let i = 0; i < L; i++) g[(r + dr * i) * n + c + dc * i] = w[i];
            placed.push({ w, r, c, dr, dc });
            break;
          }
        }
        placed.sort((a, b) => list.indexOf(a.w) - list.indexOf(b.w));
        const qok = placed.filter(isDiag).length >= needD && placed.filter(isBack).length >= needB,
          score = placed.length * 2 + (qok ? 1 : 0);
        if (placed.length < 3 || (best && score <= best.score)) continue;
        const fixed = g.map(ch => !!ch);
        if (decoy) {
          let made = 0;
          for (let t = 0; t < 600 && made < Math.round(n * 0.9); t++) {
            const p = placed[rnd(placed.length)],
              L = Math.max(2, Math.min(p.w.length - 2, 2 + rnd(3))),
              f = p.w.slice(0, L);
            const [dr, dc] = DIRS[rnd(8)],
              r = rnd(n),
              c = rnd(n),
              er = r + dr * (L - 1),
              ec = c + dc * (L - 1);
            if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
            let ok = true;
            for (let i = 0; i < L; i++)
              if (g[(r + dr * i) * n + c + dc * i]) {
                ok = false;
                break;
              }
            if (!ok) continue;
            for (let i = 0; i < L; i++) g[(r + dr * i) * n + c + dc * i] = f[i];
            made++;
          }
        }
        for (let i = 0; i < g.length; i++) if (!g[i]) g[i] = FILL[rnd(FILL.length)];
        /* re-roll the filler letters involved until every word reads exactly once and nothing blocked is left */
        let clean = false;
        for (let k = 0; k < 500; k++) {
          const bad = scan(g, n, placed);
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
            g[free[rnd(free.length)]] = FILL[rnd(FILL.length)];
          }
          if (stuck) break;
        }
        if (!clean) continue;
        /* a Q, X or Z inside a hidden word gets company in the filler, so the rare letter does not point at the word */
        const free = [];
        for (let i = 0; i < g.length; i++) if (!fixed[i]) free.push(i);
        for (const ch of 'QXZ') {
          if (!placed.some(p => p.w.includes(ch)) || free.some(i => g[i] === ch)) continue;
          for (let t = 0; t < 20 && free.length; t++) {
            const i = free[rnd(free.length)],
              old = g[i];
            if ('QXZ'.includes(old)) continue;
            g[i] = ch;
            if (!scan(g, n, placed).length) break;
            g[i] = old;
          }
        }
        best = { g, placed, score };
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
      let b = raw;
      try {
        b = raw.normalize('NFD').replace(/[̀-ͯ]/g, '');
      } catch (e) {
        report(e);
      }
      b = b
        .replace(/[ßẞ]/g, 'ss')
        .replace(/[æÆ]/g, 'ae')
        .replace(/[œŒ]/g, 'oe')
        .replace(/[øØ]/g, 'o')
        .replace(/[đĐ]/g, 'd')
        .replace(/[łŁ]/g, 'l');
      const show = raw.length > 18 ? raw.slice(0, 17) + '…' : raw;
      if (/[0-9]/.test(b)) {
        skip.push([show, 'has a number']);
        continue;
      }
      const w = b.toUpperCase().replace(/[^A-Z]/g, '');
      let odd = false;
      try {
        odd = /[^\x00-\x7f]/.test(b) && /\p{L}/u.test(b.replace(/[\x00-\x7f]/g, ''));
      } catch (e) {
        report(e);
      }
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
  function cnote(err) {
    const el = document.getElementById('ws-cnote');
    if (!el) return false;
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
    el.textContent = t;
    el.classList.toggle('bad', bad);
    if (bad) {
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
      try {
        gnFx('tok', { pitch: 0.8 });
      } catch (e) {
        report(e);
      }
      try {
        el.scrollIntoView({ block: 'nearest' });
      } catch (e) {
        report(e);
      }
    }
    return true;
  }
  WSA.cnote = cnote;
  document.addEventListener('input', e => {
    if (e.target && e.target.id === 'ws-custom') {
      ui.opt.ws.custom = e.target.value;
      cnote();
    }
  });
  const modal0 = G.ws.modal;
  G.ws.modal = function () {
    const h = modal0.apply(this, arguments);
    setTimeout(() => cnote(), 0);
    return h;
  };

  /* start: clean word list, a grid that holds every word, the Ready gate on every race */
  G.ws.start = async function () {
    const o = ui.opt.ws;
    if (!WS_DIFF[o.diff]) o.diff = 'med';
    const D = WS_DIFF[o.diff];
    let list,
      n = D.n,
      theme = o.theme,
      auto = false,
      s = null;
    const say = (kind, msg) => {
      if (!(ui.modal === 'new-ws' && cnote(kind))) toast(msg);
    };
    if (o.theme === 'custom') {
      list = wsParseCustom(o.custom).ok;
      if (list.length < 3) {
        say('few', 'Add at least 3 words, each 3 to 15 letters.');
        return;
      }
      n = Math.min(15, Math.max(n, ...list.map(w => w.length)));
      for (; n <= 15; n++) {
        for (let t = 0; t < 3 && !(s && s.words.length === list.length); t++) s = makeSearch(list, n, D.d, D.decoy);
        if (s && s.words.length === list.length) break;
      }
      if (!s || s.words.length < list.length) {
        say('fit', 'Those words do not fit together. Take one out.');
        return;
      }
      n = Math.min(15, n);
    } else {
      const keys = Object.keys(WS_THEMES).filter(k => k !== 'custom' && !(window.__wsLocked && __wsLocked(k))),
        last = ui.wsLastTheme;
      let th = o.theme;
      if (th === 'auto' || !WS_THEMES[th] || (window.__wsLocked && __wsLocked(th))) {
        const pool = keys.filter(k => k !== last);
        th = pool[rnd(pool.length)];
        auto = true;
      }
      ui.wsLastTheme = th;
      theme = th;
      for (let t = 0; t < 8; t++) {
        list = [];
        for (const w of shuffle(WS_THEMES[th].w.split(' ').filter(w => w.length >= 3 && w.length <= n))) {
          if (list.length >= D.k) break;
          if (!list.some(x => clash(x, w))) list.push(w);
        }
        const r = makeSearch(list, n, D.d, D.decoy);
        if (r && (!s || r.words.length > s.words.length)) s = r;
        if (s && s.words.length === list.length) break;
      }
      if (!s) {
        toast('That grid did not work out. Try again.');
        return;
      }
    }
    const timer = o.mode === 'race' ? (WS_TIMERS[o.timer] || WS_TIMERS.off).s : 0;
    await create(
      base('ws', {
        theme,
        auto,
        size: o.diff,
        diff: o.diff,
        mode: o.mode,
        timer,
        gate: o.mode === 'race' ? 1 : 0,
        startAt: null,
        endsAt: null,
        ready: {},
        hints: {},
        custom: o.theme === 'custom' ? o.custom : '',
        n,
        letters: s.letters,
        words: s.words,
        found: {},
        ft: {},
        sf: { p1: {}, p2: {} },
        times: { p1: {}, p2: {} },
      }),
    );
  };
  G.ws.resume = true;
  /* handles for the test probes (tools/fix_ws_a_*.py) */
  WSA.t = {
    make: (w, n, d, k) => makeSearch(w, n, d, k),
    DIFF: WS_DIFF,
    THEMES: WS_THEMES,
    shuffle,
    F: g => wsF(g),
    end: g => wsEndPatch(g),
  };

  /* Ready / start writes */
  const act0 = G.ws.act;
  G.ws.act = async function (a, t, g) {
    if (a === 'ws-ready' && g) {
      if (g.status !== 'active' || wsGoAt(g)) return;
      const r = g.ready || {},
        op = other(me),
        tm = now(),
        patch = { ready: { [me]: tm } };
      if (r[op]) Object.assign(patch, startPatch(g, Math.max(r[op], tm) + WS_CD));
      return upd(g, patch);
    }
    if (a === 'ws-clock' && g) {
      if (g.status !== 'active' || wsGoAt(g)) return;
      const tm = now();
      return upd(g, Object.assign({ ready: { [me]: tm } }, startPatch(g, tm + WS_CD)));
    }
    const pr = act0.call(this, a, t, g);
    if (a === 'ws-hint' && g) {
      try {
        const h = document.getElementById('ws-hint');
        /*
         * the hint is saved to the game, and the render that follows would wipe the ring: keep the
         * live ring element (see after)
         */
        if (h && h.getAttribute('visibility') === 'visible') {
          const k = (ui.g.hintKeep = { el: h, until: performance.now() + 3200 });
          setTimeout(() => {
            try {
              if (ui.g.hintKeep !== k) return;
              ui.g.hintKeep = null;
              if (k.el.isConnected) k.el.setAttribute('visibility', 'hidden');
            } catch (e) {
              report(e);
            }
          }, 3260);
        }
        if (ui.g.hintNew) {
          ui.g.hintNew = 0;
          if (g.mode === 'speed' && window.WSJ9 && WSJ9.once('gn-ws-hinttip2'))
            wsMsg('+10 seconds. Look for the ring', '', 2200);
        }
      } catch (e) {
        report(e);
      }
    }
    return pr;
  };
  function hintUi(g) {
    const b = document.querySelector('#view .wshint');
    if (b) {
      const st = WSA.hintState(g),
        sp = b.querySelector('span'),
        label = st === 'spent' || st === 'again' ? 'Used' : st === 'new' && g.mode === 'speed' ? 'Hint +10s' : 'Hint';
      b.classList.toggle('wsagain', st === 'again');
      if (sp && sp.textContent !== label) sp.textContent = label;
      b.disabled = st === 'spent';
      b.classList.toggle('spent', st === 'spent');
      b.setAttribute('aria-label', st === 'spent' ? 'Hint used' : 'Hint');
    }
    const k = ui.g.hintKeep;
    if (k && k.el && performance.now() < k.until) {
      const h = document.getElementById('ws-hint');
      if (h && h !== k.el && k.el.getAttribute('visibility') === 'visible') h.replaceWith(k.el);
    }
    /* the other player's hint shows on my phone once, in the status capsule */
    const op = other(me),
      oh = hintOf(g, op);
    if (g.mode !== 'speed' && g.status === 'active') {
      if (oh && ui.g.ohInit && ui.g.ohSeen !== oh.at) {
        wsMsg(`${nm(op)} used a hint`, 'hintmsg ' + op, 2200);
        try {
          gnFx('tick', { pitch: 0.9 });
        } catch (e) {
          report(e);
        }
      }
      ui.g.ohSeen = oh ? oh.at : 0;
      ui.g.ohInit = 1;
    }
    /* Speed: the clock jumps 10 s when the hint is taken */
    const tm = document.getElementById('ws-timer');
    if (tm && ui.g.penAt) {
      const el = performance.now() - ui.g.penAt;
      if (el < 900) {
        tm.classList.add('pen');
        tm.style.animationDelay = `-${Math.round(el)}ms`;
      } else ui.g.penAt = 0;
    }
  }
  const after0 = G.ws.after;
  G.ws.after = function (g) {
    /* both tapped Ready at the same moment: either phone writes the same start time */
    try {
      const r = g.ready || {};
      if (g.status === 'active' && WSA.waiting(g) && r.p1 && r.p2 && ui.g.wsGo !== g.id) {
        ui.g.wsGo = g.id;
        store.update(g.id, startPatch(g, Math.max(r.p1, r.p2) + WS_CD));
      }
    } catch (e) {
      report(e);
    }
    const r0 = after0.call(this, g);
    try {
      hintUi(g);
    } catch (e) {
      report(e);
    }
    return r0;
  };
  G.ws.sub = function (g) {
    const t = WS_THEMES[g.theme]?.label || '';
    if (g.mode === 'speed') return `${t} · speed round`;
    const c = wsCounts(g),
      op = other(me),
      r = g.ready || {};
    if (g.status === 'active' && gated(g)) {
      const at = wsGoAt(g),
        kind = g.timer > 0 ? '3-minute race' : 'Race';
      if (!at) {
        if (r[op] && !r[me]) return `${nameOf(op)} is ready! Tap to join the race`;
        if (r[me]) return `${kind} · waiting for ${nameOf(op)}`;
        return `${t} · ${g.timer > 0 ? '3-minute race' : 'race'}, tap Ready`;
      }
      if (now() < at) return 'Race starting now!';
      if (g.timer > 0 && !wsOver(g)) return `⏱ ${fmt(wsLeft(g))} left · ${c.p1 + c.p2}/${g.words.length} found`;
    }
    return `${t} · ${c.p1 + c.p2}/${g.words.length} found`;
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

  /* shared clock: both phones stamp claims and the race clock with server time (item 16) */
  (() => {
    let tries = 0;
    const go = async () => {
      tries++;
      try {
        const F = window.firebase,
          ok =
            window.GN_FB &&
            !window.GN_FB.mock &&
            F &&
            F.firestore &&
            F.firestore.FieldValue &&
            F.apps &&
            F.apps.length &&
            window.GN_ROOM &&
            me;
        if (!ok) {
          if (tries < 8) setTimeout(go, 2500);
          return;
        }
        const ref = F.firestore()
          .collection('gn')
          .doc(window.GN_ROOM)
          .collection('here')
          .doc('clk-' + me);
        const t0 = Date.now();
        await ref.set({ t: F.firestore.FieldValue.serverTimestamp() });
        const t1 = Date.now();
        const s = await ref.get({ source: 'server' }),
          ts = s && s.get ? s.get('t') : null,
          ms = ts && ts.toMillis ? ts.toMillis() : 0;
        if (!ms || t1 - t0 > 4000) {
          if (tries < 8) setTimeout(go, 4000);
          return;
        }
        const off = Math.round(ms - (t0 + t1) / 2);
        if (Math.abs(off) < 864e5) window.GN_CLK = Math.abs(off) < 150 ? 0 : off;
      } catch (_) {
        if (tries < 3) setTimeout(go, 5000);
      }
    };
    setTimeout(go, 1500);
  })();
})();
