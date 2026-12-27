/*
 * Hangman rework. Sounds, juice, ending beat, card hold, one Play again, small-text and title fixes.
 * Lives inside the main closure (G, ui, me, practice, CH, store are in scope). Rules and data shape
 * unchanged.
 */
const HG10 = { end: {}, live: {}, snd: 0, vis: {} };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) HG10.vis = {};
});
/* sound: own tiny voices on the app's audio context (muted with the app) */
function hgSnd(k, v) {
  try {
    if (GN_SND.muted) return;
    const A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
    if (A.state === 'suspended') A.resume();
    const t = A.currentTime,
      vol = typeof v === 'number' ? v : 1,
      out = A.createGain();
    out.gain.value = vol;
    out.connect(A.destination);
    const tone = (f, f2, d, type, g0, at) => {
      at = at || 0;
      const o = A.createOscillator(),
        g = A.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f, t + at);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + d);
      g.gain.setValueAtTime(0.0001, t + at);
      g.gain.linearRampToValueAtTime(g0 || 0.1, t + at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0006, t + at + d);
      o.connect(g).connect(out);
      o.start(t + at);
      o.stop(t + at + d + 0.03);
    };
    HG10.nb =
      HG10.nb ||
      (() => {
        const n = Math.floor(A.sampleRate * 0.5),
          b = A.createBuffer(1, n, A.sampleRate),
          c = b.getChannelData(0);
        for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
        return b;
      })();
    const noise = (d, f, q, g0, at, type) => {
      at = at || 0;
      const s = A.createBufferSource();
      s.buffer = HG10.nb;
      const fl = A.createBiquadFilter();
      fl.type = type || 'bandpass';
      fl.frequency.value = f;
      fl.Q.value = q || 1;
      const g = A.createGain();
      g.gain.setValueAtTime(g0 || 0.2, t + at);
      g.gain.exponentialRampToValueAtTime(0.0006, t + at + d);
      s.connect(fl).connect(g).connect(out);
      s.start(t + at);
      s.stop(t + at + d + 0.02);
    };
    const NOTE = [659, 784, 988, 1175, 1319, 1568];
    switch (k) {
      case 'key':
        tone(1500, 1100, 0.03, 'triangle', 0.05);
        noise(0.02, 3200, 3, 0.05);
        break;
      case 'hit': {
        const n = Math.min(6, (v && v.n) || 1);
        for (let i = 0; i < n; i++) tone(NOTE[i], 0, 0.16, 'triangle', 0.11, i * 0.06);
        if (n >= 3) tone(NOTE[n - 1] * 2, 0, 0.22, 'sine', 0.05, n * 0.06);
        break;
      }
      case 'pop':
        noise(0.07, 1800, 0.7, 0.5, 0, 'highpass');
        tone(240, 110, 0.09, 'sine', 0.14);
        tone(900, 1700, 0.05, 'sine', 0.03, 0.02);
        break;
      case 'chalk':
        noise(0.16, 3600, 1.4, 0.16);
        noise(0.1, 5200, 2, 0.08, 0.12);
        tone(170, 90, 0.1, 'sine', 0.1);
        break;
      case 'solve':
        [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0, 0.2, 'triangle', 0.1, i * 0.07));
        tone(2093, 0, 0.35, 'sine', 0.05, 0.3);
        break;
      case 'fall':
        tone(880, 180, 0.5, 'sine', 0.07);
        noise(0.12, 400, 1, 0.3, 0.5);
        tone(110, 55, 0.18, 'sine', 0.2, 0.5);
        break;
      case 'thud':
        noise(0.1, 500, 1, 0.3);
        tone(120, 60, 0.14, 'sine', 0.18);
        break;
    }
  } catch (e) {
    report(e);
  }
}
const hgBuzz = p => {
  try {
    navigator.vibrate && navigator.vibrate(p);
  } catch (e) {
    report(e);
  }
};
/* body classes from two observers (no CSS:has, it slows style recalcs in this app) */
(() => {
  const sync = () => {
    const on = !!document.querySelector('#view .wgw.hang');
    if (!on) HG10.vis = {};
    document.body.classList.toggle('hgon', on);
    const cd = document.querySelector('body>.chres');
    document.body.classList.toggle('hgcard', on && !!cd);
    /* the card's Rematch says what it does in Hangman: the one who taps it picks the next word */
    if (on && cd && !cd.dataset.hg) {
      cd.dataset.hg = 1;
      const b = cd.querySelector('[data-act=rematch]'),
        g = cur();
      if (b && g && g.type === 'hang' && !g.solo) {
        const lab = g.setter === me ? 'Pick another word' : 'Your turn to pick',
          fix = () => {
            if (b.textContent.trim() === 'Play again') b.textContent = lab;
          };
        fix();
        new MutationObserver(fix).observe(b, { childList: true, characterData: true, subtree: true });
      }
    }
  };
  const go = () => {
    const v = document.getElementById('view');
    if (!v) {
      setTimeout(go, 200);
      return;
    }
    new MutationObserver(sync).observe(v, { childList: true });
    new MutationObserver(sync).observe(document.body, { childList: true });
    sync();
  };
  go();
})();
G.hang.fastRes = true;
G.hang.resBeat = 0;
setTimeout(() => {
  const prev = window.__resHold;
  window.__resHold = g => {
    if (g && g.type === 'hang') {
      const e = HG10.end[g.id];
      if (!e) return route.screen === 'game' && route.id === g.id;
      return performance.now() - e.t < e.ms - 450;
    }
    return prev ? prev(g) : false;
  };
}, 0);
/* view: done row waits for the beat; blank tiles get a chalk line */
const _hgView = G.hang.view;
G.hang.view = function (g) {
  const k = g.id,
    gs = g.guesses || '',
    was = ui.g.hgK === k ? ui.g.hgLen : null;
  if (g.status !== 'done') HG10.live[k] = 1;
  else if (!HG10.end[k]) {
    const won = g.winner !== g.setter,
      live = !!HG10.live[k] || (was != null && gs.length > was);
    const miss = [...new Set(g.word.replace(/[^A-Z]/g, ''))].filter(L => !gs.includes(L)).length;
    HG10.end[k] = { t: performance.now(), ms: !live ? 900 : won ? 1500 : 1950, won, live, fresh: 1 };
  }
  let s = _hgView.call(this, g);
  if (g.status === 'done') {
    const e = HG10.end[k],
      left = e ? Math.max(0, e.ms + (practice || !e.live ? 0 : 900) - (performance.now() - e.t)) : 0;
    if (left > 0)
      s = s.replace(
        '<div class="row wgrow">',
        `<div class="row wgrow hgrowin" style="animation-delay:${Math.round(left)}ms">`,
      );
  }
  if (g.status === 'done' && (g.winner === 'p1' || g.winner === 'p2'))
    s = s.replace(/<div class="wgav (p[12])/g, (x, p) => x + (p === g.winner ? ' hgw' : ' hgl'));
  /* one phone, mystery phrase: nobody else "won"; say what happened */
  if (g.status === 'done') {
    const n = (s.match(/ rv"/g) || []).length;
    if (n)
      s = s.replace(
        '<div class="slots hgslots" style="',
        `<div class="slots hgslots" style="--rvs:${Math.min(0.14, 0.6 / n).toFixed(3)}s;`,
      );
  }
  /* the setter watching live: no "since you last looked" line, the keyboard already shows it */
  if (g.setter === me && HG10.vis[k] != null && gs.length > HG10.vis[k] && !document.hidden)
    s = s.replace(
      /<p class="hgnote hgsince">[\s\S]*?<\/p>/,
      `<p class="hgnote">${nm(other(g.setter))}’s guesses show here as they tap.</p>`,
    );
  s = s.replace(/<span class="hghelp">[^<]*<\/span>/, '');
  if (g.solo) {
    s = s
      .replace(/<span class="wgcap res lose">[^<]*<\/span>/, `<span class="wgcap res lose">OUT OF TRIES!</span>`)
      .replace(
        /<span class="hghelp">[^<]*<\/span>/,
        '<span class="hghelp">Tap a letter. Six misses and you lose.</span>',
      )
      .replace(/<small><u>WORD<\/u><\/small>/g, '');
  }
  return s;
};
/*
 * fit cache: the measured fit (height, key height, tile size, title size) is remembered per screen
 * size and layout, so opening a game or a re-render writes styles without reading layout (the open
 * was laid out 3-4 times: ~100 ms at 4x)
 */
HG10.fit = {};

const hgKey = () => {
  const g = cur(),
    q = s => (document.querySelector(s) ? 1 : 0);
  if (!g) return '';
  return [
    innerWidth,
    innerHeight,
    g.word.replace(/[A-Z]/g, 'x'),
    g.setter === me ? 1 : 0,
    g.status,
    q('.hgsince'),
    q('.hghelp'),
    q('.hghint'),
    q('#view .herepill'),
    q('#view .nudge'),
  ].join('|');
};
const _hangFit = instead(hangFit, function () {
  const w = document.querySelector('.wgw.hang');
  if (!w) return;
  const k = hgKey(),
    c = HG10.fit[k];
  HG10.fk = k;
  if (c) {
    HG10.hit = 1;
    w.style.height = c.h;
    if (c.kh) w.style.setProperty('--kh', c.kh);
    const sl = w.querySelector('.hgslots');
    if (sl && c.fs) sl.style.setProperty('--fs', c.fs);
    const h1 = document.querySelector('#view .gbar h1');
    if (h1 && c.t) h1.style.fontSize = c.t;
    return;
  }
  /* a game just opened with no fit known yet: paint it at the full height now, measure in the next task after the first paint
     (layout is clean then, so the reads are free; the open's own long task no longer carries the fit) */
  const gid = (cur() || {}).id;
  if (HG10.openId !== gid) {
    HG10.openId = gid;
    const sk = innerWidth + 'x' + innerHeight,
      T = HG10.top[sk];
    w.style.height = Math.max(240, Math.floor((T ? T.vh : innerHeight) - (T ? T.top : 62) - (T ? T.pb : 0))) + 'px';
    HG10.hit = 1;
    requestAnimationFrame(() =>
      setTimeout(() => {
        if (!document.querySelector('.wgw.hang') || HG10.fk !== k) return;
        HG10.hit = 0;
        hgFitAll();
        hgFitSave();
      }, 0),
    );
    return;
  }
  HG10.hit = 0;
  hgFitAll();
});
/* the original fit, minus the first forced layout: the header height and page padding are remembered per screen size */
HG10.top = {};
addEventListener('resize', () => {
  HG10.top = {};
  HG10.fit = {};
});
/*
 * one measure pass (was 4-8 forced layouts on a first open): read everything once, work out keys and
 * tiles, write, verify once.
 *    The scene gets at least ~30% of the game height: tappable keys give up height first (>=42px),
 *    read-only keys (>=34px), then tiles (>=20px).
 */
function hgFitAll() {
  const w = document.querySelector('.wgw.hang');
  if (!w) return;
  const sk = innerWidth + 'x' + innerHeight;
  let T = HG10.top[sk];
  if (!T) {
    const vv = window.visualViewport;
    T = HG10.top[sk] = {
      vh: vv ? vv.height : innerHeight,
      top: w.getBoundingClientRect().top,
      pb: parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0,
    };
  }
  w.style.height = Math.max(240, Math.floor(T.vh - T.top - T.pb)) + 'px';
  const sl = w.querySelector('.hgslots'),
    bd = w.querySelector('.hgboard'),
    kb = w.querySelector('.kb'),
    h1 = document.querySelector('#view .gbar h1');
  w.style.removeProperty('--kh');
  if (sl) sl.style.removeProperty('--fs');
  if (bd) bd.style.minHeight = '';
  if (h1) h1.style.fontSize = '';
  /* read (one layout) */
  const H = w.clientHeight,
    over = w.scrollHeight - H,
    bh = bd ? bd.offsetHeight : 0,
    k0 = kb ? kb.querySelector('.key') : null,
    kh0 = k0 ? k0.offsetHeight : 0,
    krows = kb ? kb.querySelectorAll('.kr').length || 3 : 0,
    ro = !!(kb && kb.classList.contains('ro'));
  const t0 = sl ? sl.querySelector('.slot:not(.sym)') : null,
    s0 = t0 ? t0.offsetWidth : 30,
    trows = sl ? new Set([...sl.querySelectorAll('.slot')].map(e => e.offsetTop)).size || 1 : 1;
  const hOver = h1 ? h1.scrollWidth - h1.clientWidth : 0,
    hfs = h1 && hOver > 1 ? parseFloat(getComputedStyle(h1).fontSize) : 0;
  /* work out */
  const target = Math.min(200, Math.max(118, Math.round(H * 0.3)));
  let d = Math.max(0, target - bh) + Math.max(0, over);
  if (d > 1 && kb && kh0) {
    const kh = Math.max(ro ? 34 : 42, Math.floor(kh0 - d / krows));
    if (kh < kh0) {
      w.style.setProperty('--kh', kh + 'px');
      d -= (kh0 - kh) * krows;
    }
  }
  let sNew = 0;
  if (d > 1 && sl) {
    const s = Math.max(20, Math.floor(s0 - d / (1.18 * trows)));
    if (s < s0) {
      sl.style.setProperty('--fs', s + 'px');
      sNew = s;
    }
  }
  if (hfs && h1) h1.style.fontSize = Math.max(14, Math.floor((hfs * h1.clientWidth) / (h1.clientWidth + hOver))) + 'px';
  /* verify (second layout); rare: long phrases on the smallest phones */
  if (w.scrollHeight > w.clientHeight + 1) {
    hgGuard();
    return;
  }
  /* smaller tiles can wrap into fewer rows and leave room: give some back once */
  if (sNew && bd) {
    const room = bd.offsetHeight - target;
    if (room > 20) {
      const s2 = Math.min(s0, sNew + Math.max(2, Math.floor(room / (1.18 * Math.max(1, trows - 1)) / 2)));
      sl.style.setProperty('--fs', s2 + 'px');
      if (w.scrollHeight > w.clientHeight + 1 || bd.offsetHeight < target - 2)
        sl.style.setProperty('--fs', sNew + 'px');
    }
  }
}
/* last guard: never let the game overflow the screen (long phrases on small phones) */
function hgGuard() {
  const w = document.querySelector('.wgw.hang');
  if (!w) return;
  const sl = w.querySelector('.hgslots');
  let n = 0;
  while (w.scrollHeight > w.clientHeight + 1 && sl && n++ < 10) {
    const t = sl.querySelector('.slot:not(.sym)');
    const cur = parseFloat(sl.style.getPropertyValue('--fs')) || (t ? t.offsetWidth : 30);
    if (cur <= 20) break;
    sl.style.setProperty('--fs', Math.max(20, cur - 2) + 'px');
  }
  if (w.scrollHeight > w.clientHeight + 1) {
    const nt = w.querySelector('.hgnote');
    if (nt) nt.style.display = 'none';
  }
}
function hgFitSave() {
  if (HG10.hit || !HG10.fk) return;
  const w = document.querySelector('.wgw.hang');
  if (!w) return;
  const sl = w.querySelector('.hgslots'),
    h1 = document.querySelector('#view .gbar h1');
  HG10.fit[HG10.fk] = {
    h: w.style.height,
    kh: w.style.getPropertyValue('--kh'),
    fs: sl && sl.style.getPropertyValue('--fs'),
    t: h1 && h1.style.fontSize,
  };
}
/* after: sounds, reactions, ending beat */
const _hgAfter = G.hang.after;
G.hang.after = function (g) {
  const k = g.id,
    gs = g.guesses || '',
    was = ui.g.hgK === k ? ui.g.hgLen : null;
  if (HG10.vis[k] == null) HG10.vis[k] = gs.length;
  _hgAfter.call(this, g);
  if (!HG10.hit) hgFitSave();
  /* warm the sound voices once, off the tap (the first hit built them inside the tap: 60-80 ms at 4x) */
  if (!HG10.warm && window.__gnAC) {
    HG10.warm = 1;
    (window.requestIdleCallback || setTimeout)(() => {
      try {
        const A = window.__gnAC;
        if (!HG10.nb) {
          const n = Math.floor(A.sampleRate * 0.5),
            b = A.createBuffer(1, n, A.sampleRate),
            c = b.getChannelData(0);
          for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
          HG10.nb = b;
        }
      } catch (e) {
        report(e);
      }
    });
  }
  const sc = document.querySelector('.wgw.hang .hgscene'),
    slate = document.querySelector('.wgw.hang .hgslate'),
    guesser = g.setter !== me,
    vol = guesser ? 1 : 0.75;
  if (was != null && gs.length > was) {
    const L = gs[gs.length - 1],
      n = [...g.word].filter(x => x === L).length;
    if (n) {
      hgSnd('hit', { n });
      if (sc) {
        sc.classList.add('hghit');
      }
      if (n >= 3 && slate) {
        slate.classList.remove('hgcheer');
        void slate.offsetWidth;
        slate.classList.add('hgcheer');
      }
      if (guesser) hgBuzz(n >= 3 ? [10, 30, 10] : 10);
    } else {
      hgSnd('chalk', vol);
      if (slate) {
        slate.classList.remove('hgshake');
        void slate.offsetWidth;
        slate.classList.add('hgshake');
      }
      if (guesser) hgBuzz(24);
    }
  }
  const E = HG10.end[k];
  if (g.status === 'done' && E && E.fresh) {
    E.fresh = 0;
    requestAnimationFrame(() => {
      const won = E.won,
        live = E.live,
        ms = E.ms;
      const wv = document.querySelector('.wgw.hang .hgslots');
      if (won) {
        if (wv && live) {
          wv.querySelectorAll('.slot:not(.sym)').forEach((el, i) => {
            el.style.setProperty('--k', i);
          });
          setTimeout(() => {
            const w2 = document.querySelector('.wgw.hang .hgslots');
            if (w2) w2.classList.add('hgwave');
          }, 260);
        }
        if (live) {
          setTimeout(() => hgSnd('solve', vol), 180);
          if (slate) {
            const b = document.createElement('i');
            b.className = 'hgburst';
            b.innerHTML = '<b></b>'.repeat(10);
            slate.appendChild(b);
            setTimeout(() => b.remove(), 1400);
          }
        }
      } else if (live) {
        if (0) {
          setTimeout(() => hgSnd('fall', vol), 60);
          setTimeout(() => {
            const s2 = document.querySelector('.wgw.hang .hgslate');
            if (s2) {
              s2.classList.remove('hgshake');
              void s2.offsetWidth;
              s2.classList.add('hgshake', 'big');
            }
            if (guesser) hgBuzz(40);
          }, 560);
        } else {
          hgSnd('thud', vol);
          if (guesser) hgBuzz(40);
        }
      }
      /* one phone: no app card in practice, so the game plays its own ending */
      if (practice && live)
        setTimeout(() => {
          try {
            const mine = g.winner === me;
            gnSfx(mine ? 'win' : 'lose');
            if (mine) gnConfetti();
          } catch (e) {
            report(e);
          }
        }, ms - 300);
      const pre = () => {
        try {
          window.__chresSync && window.__chresSync();
        } catch (e) {
          report(e);
        }
      };
      setTimeout(pre, ms - 430);
    });
  }
};
/* the card's Rematch opens the word sheet with the field focused inside the tap (iPhone shows the keyboard) */
document.addEventListener(
  'click',
  e => {
    const t = e.target.closest && e.target.closest('body>.chres [data-act=rematch]');
    if (!t || !me) return;
    const g = games.find(x => x.id === t.dataset.id);
    if (
      !g ||
      g.type !== 'hang' ||
      g.solo ||
      wgRematchOf(g) ||
      (g.rematchId && games.some(x => x.id === g.rematchId && x.status !== 'done' && !x.archived))
    )
      return;
    ui.rematchFrom = g.id;
    ui.wgFrom = g.id;
    openModal('new-hang');
    const el = document.getElementById('hang-word');
    if (el)
      try {
        el.focus({ preventScroll: true });
      } catch (e) {
        report(e);
      }
  },
  true,
);
/* the guesser's key: answers on touch (squash + tick), no generic tap beep on the save */
document.addEventListener(
  'pointerdown',
  e => {
    const t = e.target.closest && e.target.closest('.wgw.hang [data-act=hang-key]');
    if (!t || t.disabled) return;
    t.classList.add('prs');
    hgSnd('key', 0.8);
    setTimeout(() => t.classList.remove('prs'), 160);
  },
  true,
);
const _hgAct = G.hang.act;
G.hang.act = async function (a, t, g) {
  if (a === 'hang-key' && g && g.status === 'active' && g.setter !== me) {
    const L = t.dataset.l;
    if ((g.guesses || '').includes(L)) return;
    const ng = { ...g, guesses: (g.guesses || '') + L };
    const p = { guesses: ng.guesses };
    if (hangSolved(ng)) {
      p.status = 'done';
      p.winner = me;
    } else if (hangMiss(ng).length >= 6) {
      p.status = 'done';
      p.winner = g.setter;
    }
    return store.update(g.id, p);
  }
  if (a === 'hang-solo') {
    const [w, h] = HANG_BANK[rnd(HANG_BANK.length)];
    await create(base('hang', { setter: other(me), word: w, hint: h, guesses: '', solo: true, chm: 0 }));
    return;
  }
  return _hgAct.call(this, a, t, g);
};
/* the word field's red error border clears as soon as they type again */
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'hang-word') e.target.classList.remove('shake');
});
