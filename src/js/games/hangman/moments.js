/* Hangman: sounds, small motions, the ending beat and the result card */
const hangmanMoments = { end: {}, live: {}, snd: 0, vis: {} };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hangmanMoments.vis = {};
});
/* sound: own tiny voices on the app's audio context (muted with the app) */
function ropeSound(k, v) {
  try {
    if (SoundState.muted) return;
    const audio = sharedAudio();
    const t = audio.currentTime,
      vol = typeof v === 'number' ? v : 1,
      out = audio.createGain();
    out.gain.value = vol;
    out.connect(audio.destination);
    const tone = (f, f2, d, type, g0, at) => {
      at = at || 0;
      const oscillator = audio.createOscillator(),
        gain = audio.createGain();
      oscillator.type = type || 'sine';
      oscillator.frequency.setValueAtTime(f, t + at);
      if (f2) oscillator.frequency.exponentialRampToValueAtTime(f2, t + at + d);
      gain.gain.setValueAtTime(0.0001, t + at);
      gain.gain.linearRampToValueAtTime(g0 || 0.1, t + at + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0006, t + at + d);
      oscillator.connect(gain).connect(out);
      oscillator.start(t + at);
      oscillator.stop(t + at + d + 0.03);
    };
    hangmanMoments.nb =
      hangmanMoments.nb ||
      (() => {
        const n = Math.floor(audio.sampleRate * 0.5),
          buffer = audio.createBuffer(1, n, audio.sampleRate),
          samples = buffer.getChannelData(0);
        for (let i = 0; i < n; i++) samples[i] = Math.random() * 2 - 1;
        return buffer;
      })();
    const noise = (d, f, q, g0, at, type) => {
      at = at || 0;
      const source = audio.createBufferSource();
      source.buffer = hangmanMoments.nb;
      const filter = audio.createBiquadFilter();
      filter.type = type || 'bandpass';
      filter.frequency.value = f;
      filter.Q.value = q || 1;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(g0 || 0.2, t + at);
      gain.gain.exponentialRampToValueAtTime(0.0006, t + at + d);
      source.connect(filter).connect(gain).connect(out);
      source.start(t + at);
      source.stop(t + at + d + 0.02);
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
  } catch (error) {
    report(error);
  }
}
const gallowsBuzz = p => {
  navigator.vibrate(p);
};
/* body classes from two observers (no CSS:has, it slows style recalcs in this app) */
(() => {
  const sync = () => {
    const on = !!document.querySelector('#view .wgw.hang');
    if (!on) hangmanMoments.vis = {};
    document.body.classList.toggle('hgon', on);
    const element = document.querySelector('body>.chres');
    document.body.classList.toggle('hgcard', on && !!element);
    /* the card's Rematch says what it does in Hangman: the one who taps it picks the next word */
    if (on && element && !element.dataset.hg) {
      element.dataset.hg = 1;
      const box = element.querySelector('[data-act=rematch]'),
        g = cur();
      if (box && g && g.type === 'hang' && !g.solo) {
        const lab = g.setter === me ? 'Pick another word' : 'Your turn to pick',
          fix = () => {
            if (box.textContent.trim() === 'Play again') box.textContent = lab;
          };
        fix();
        new MutationObserver(fix).observe(box, { childList: true, characterData: true, subtree: true });
      }
    }
  };
  const go = () => {
    const view = document.getElementById('view');
    if (!view) {
      setTimeout(go, 200);
      return;
    }
    new MutationObserver(sync).observe(view, { childList: true });
    new MutationObserver(sync).observe(document.body, { childList: true });
    sync();
  };
  go();
})();
G.hang.fastRes = true;
G.hang.resBeat = 0;
setTimeout(() => {
  const prev = window.holdResultCard;
  window.holdResultCard = game => {
    if (game && game.type === 'hang') {
      const e = hangmanMoments.end[game.id];
      if (!e) return route.screen === 'game' && route.id === game.id;
      return performance.now() - e.t < e.ms - 450;
    }
    return prev ? prev(game) : false;
  };
}, 0);
/* view: done row waits for the beat; blank tiles get a chalk line */
const hangmanView = G.hang.view;
G.hang.view = function (game) {
  const k = game.id,
    guesses = game.guesses || '',
    was = ui.g.shownWord === k ? ui.g.shownGuesses : null;
  if (game.status !== 'done') hangmanMoments.live[k] = 1;
  else if (!hangmanMoments.end[k]) {
    const won = game.winner !== game.setter,
      live = !!hangmanMoments.live[k] || (was != null && guesses.length > was);

    hangmanMoments.end[k] = { t: performance.now(), ms: !live ? 900 : won ? 1500 : 1950, won, live, fresh: 1 };
  }
  let html = hangmanView.call(this, game);
  if (game.status === 'done') {
    const e = hangmanMoments.end[k],
      left = e ? Math.max(0, e.ms + (practice || !e.live ? 0 : 900) - (performance.now() - e.t)) : 0;
    if (left > 0)
      html = html.replace(
        '<div class="row wgrow">',
        `<div class="row wgrow hgrowin" style="animation-delay:${Math.round(left)}ms">`,
      );
  }
  if (game.status === 'done' && (game.winner === 'p1' || game.winner === 'p2'))
    html = html.replace(/<div class="wgav (p[12])/g, (x, p) => x + (p === game.winner ? ' hgw' : ' hgl'));
  /* one phone, mystery phrase: nobody else "won"; say what happened */
  if (game.status === 'done') {
    const count = (html.match(/ rv"/g) || []).length;
    if (count)
      html = html.replace(
        '<div class="slots hgslots" style="',
        `<div class="slots hgslots" style="--rvs:${Math.min(0.14, 0.6 / count).toFixed(3)}s;`,
      );
  }
  /* the setter watching live: no "since you last looked" line, the keyboard already shows it */
  if (game.setter === me && hangmanMoments.vis[k] != null && guesses.length > hangmanMoments.vis[k] && !document.hidden)
    html = html.replace(
      /<p class="hgnote hgsince">[\s\S]*?<\/p>/,
      `<p class="hgnote">${nameHtml(other(game.setter))}’s guesses show here as they tap.</p>`,
    );
  html = html.replace(/<span class="hghelp">[^<]*<\/span>/, '');
  if (game.solo) {
    html = html
      .replace(/<span class="wgcap res lose">[^<]*<\/span>/, `<span class="wgcap res lose">OUT OF TRIES!</span>`)
      .replace(
        /<span class="hghelp">[^<]*<\/span>/,
        '<span class="hghelp">Tap a letter. Six misses and you lose.</span>',
      )
      .replace(/<small><u>WORD<\/u><\/small>/g, '');
  }
  return html;
};
/*
 * fit cache: the measured fit (height, key height, tile size, title size) is remembered per screen
 * size and layout, so opening a game or a re-render writes styles without reading layout (the open
 * was laid out 3-4 times: ~100 ms)
 */
hangmanMoments.fit = {};

const keyBoxSize = () => {
  const game = cur(),
    q = s => (document.querySelector(s) ? 1 : 0);
  if (!game) return '';
  return [
    innerWidth,
    innerHeight,
    game.word.replace(/[A-Z]/g, 'x'),
    game.setter === me ? 1 : 0,
    game.status,
    q('.hgsince'),
    q('.hghelp'),
    q('.hghint'),
    q('#view .herepill'),
    q('#view .nudge'),
  ].join('|');
};
instead(hangFit, function () {
  const element = document.querySelector('.wgw.hang');
  if (!element) return;
  const k = keyBoxSize(),
    fit = hangmanMoments.fit[k];
  hangmanMoments.fk = k;
  if (fit) {
    hangmanMoments.hit = 1;
    element.style.height = fit.h;
    if (fit.kh) element.style.setProperty('--kh', fit.kh);
    const sl = element.querySelector('.hgslots');
    if (sl && fit.fs) sl.style.setProperty('--fs', fit.fs);
    const box = document.querySelector('#view .gbar h1');
    if (box && fit.t) box.style.fontSize = fit.t;
    return;
  }
  /* a game just opened with no fit known yet: paint it at the full height now, measure in the next task after the first paint
     (layout is clean then, so the reads are free; the open's own long task no longer carries the fit) */
  const gid = (cur() || {}).id;
  if (hangmanMoments.openId !== gid) {
    hangmanMoments.openId = gid;
    const sk = innerWidth + 'x' + innerHeight,
      T = hangmanMoments.top[sk];
    element.style.height =
      Math.max(240, Math.floor((T ? T.vh : innerHeight) - (T ? T.top : 62) - (T ? T.pb : 0))) + 'px';
    hangmanMoments.hit = 1;
    requestAnimationFrame(() =>
      setTimeout(() => {
        if (!document.querySelector('.wgw.hang') || hangmanMoments.fk !== k) return;
        hangmanMoments.hit = 0;
        fitAll();
        rememberFit();
      }, 0),
    );
    return;
  }
  hangmanMoments.hit = 0;
  fitAll();
});
/* the original fit, minus the first forced layout: the header height and page padding are remembered per screen size */
hangmanMoments.top = {};
addEventListener('resize', () => {
  hangmanMoments.top = {};
  hangmanMoments.fit = {};
});
/*
 * one measure pass: read everything once, work out keys and
 * tiles, write, verify once.
 *    The scene gets at least ~30% of the game height: tappable keys give up height first (>=42px),
 *    read-only keys (>=34px), then tiles (>=20px).
 */
function fitAll() {
  const element = document.querySelector('.wgw.hang');
  if (!element) return;
  const sk = innerWidth + 'x' + innerHeight;
  let T = hangmanMoments.top[sk];
  if (!T) {
    const viewport = window.visualViewport;
    T = hangmanMoments.top[sk] = {
      vh: viewport ? viewport.height : innerHeight,
      top: element.getBoundingClientRect().top,
      pb: parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0,
    };
  }
  element.style.height = Math.max(240, Math.floor(T.vh - T.top - T.pb)) + 'px';
  const sl = element.querySelector('.hgslots'),
    bd = element.querySelector('.hgboard'),
    box = element.querySelector('.kb'),
    heading = document.querySelector('#view .gbar h1');
  element.style.removeProperty('--kh');
  if (sl) sl.style.removeProperty('--fs');
  if (bd) bd.style.minHeight = '';
  if (heading) heading.style.fontSize = '';
  /* read (one layout) */
  const height = element.clientHeight,
    over = element.scrollHeight - height,
    bh = bd ? bd.offsetHeight : 0,
    k0 = box ? box.querySelector('.key') : null,
    kh0 = k0 ? k0.offsetHeight : 0,
    krows = box ? box.querySelectorAll('.kr').length || 3 : 0,
    ro = !!(box && box.classList.contains('ro'));
  const startTime = sl ? sl.querySelector('.slot:not(.sym)') : null,
    s0 = startTime ? startTime.offsetWidth : 30,
    trows = sl ? new Set([...sl.querySelectorAll('.slot')].map(e => e.offsetTop)).size || 1 : 1;
  const hOver = heading ? heading.scrollWidth - heading.clientWidth : 0,
    hfs = heading && hOver > 1 ? parseFloat(getComputedStyle(heading).fontSize) : 0;
  /* work out */
  const target = Math.min(200, Math.max(118, Math.round(height * 0.3)));
  let shortfall = Math.max(0, target - bh) + Math.max(0, over);
  if (shortfall > 1 && box && kh0) {
    const kh = Math.max(ro ? 34 : 42, Math.floor(kh0 - shortfall / krows));
    if (kh < kh0) {
      element.style.setProperty('--kh', kh + 'px');
      shortfall -= (kh0 - kh) * krows;
    }
  }
  let sNew = 0;
  if (shortfall > 1 && sl) {
    const s = Math.max(20, Math.floor(s0 - shortfall / (1.18 * trows)));
    if (s < s0) {
      sl.style.setProperty('--fs', s + 'px');
      sNew = s;
    }
  }
  if (hfs && heading)
    heading.style.fontSize =
      Math.max(14, Math.floor((hfs * heading.clientWidth) / (heading.clientWidth + hOver))) + 'px';
  /* verify (second layout); rare: long phrases on the smallest phones */
  if (element.scrollHeight > element.clientHeight + 1) {
    fitSlots();
    return;
  }
  /* smaller tiles can wrap into fewer rows and leave room: give some back once */
  if (sNew && bd) {
    const room = bd.offsetHeight - target;
    if (room > 20) {
      const s2 = Math.min(s0, sNew + Math.max(2, Math.floor(room / (1.18 * Math.max(1, trows - 1)) / 2)));
      sl.style.setProperty('--fs', s2 + 'px');
      if (element.scrollHeight > element.clientHeight + 1 || bd.offsetHeight < target - 2)
        sl.style.setProperty('--fs', sNew + 'px');
    }
  }
}
/* last guard: never let the game overflow the screen (long phrases on small phones) */
function fitSlots() {
  const element = document.querySelector('.wgw.hang');
  if (!element) return;
  const sl = element.querySelector('.hgslots');
  let n = 0;
  while (element.scrollHeight > element.clientHeight + 1 && sl && n++ < 10) {
    const element = sl.querySelector('.slot:not(.sym)');
    const cur = parseFloat(sl.style.getPropertyValue('--fs')) || (element ? element.offsetWidth : 30);
    if (cur <= 20) break;
    sl.style.setProperty('--fs', Math.max(20, cur - 2) + 'px');
  }
  if (element.scrollHeight > element.clientHeight + 1) {
    const nt = element.querySelector('.hgnote');
    if (nt) nt.style.display = 'none';
  }
}
function rememberFit() {
  if (hangmanMoments.hit || !hangmanMoments.fk) return;
  const element = document.querySelector('.wgw.hang');
  if (!element) return;
  const sl = element.querySelector('.hgslots'),
    box = document.querySelector('#view .gbar h1');
  hangmanMoments.fit[hangmanMoments.fk] = {
    h: element.style.height,
    kh: element.style.getPropertyValue('--kh'),
    fs: sl && sl.style.getPropertyValue('--fs'),
    t: box && box.style.fontSize,
  };
}
/* after: sounds, reactions, ending beat */
const hangmanAfter = G.hang.after;
G.hang.after = function (game) {
  const k = game.id,
    guesses = game.guesses || '',
    was = ui.g.shownWord === k ? ui.g.shownGuesses : null;
  if (hangmanMoments.vis[k] == null) hangmanMoments.vis[k] = guesses.length;
  hangmanAfter.call(this, game);
  if (!hangmanMoments.hit) rememberFit();
  /* the sound voices are built once ahead of time, not inside the first tap */
  if (!hangmanMoments.warm && SoundState.context) {
    hangmanMoments.warm = 1;
    (window.requestIdleCallback || setTimeout)(() => {
      const context = SoundState.context;
      if (!hangmanMoments.nb) {
        const n = Math.floor(context.sampleRate * 0.5),
          buffer = context.createBuffer(1, n, context.sampleRate),
          samples = buffer.getChannelData(0);
        for (let i = 0; i < n; i++) samples[i] = Math.random() * 2 - 1;
        hangmanMoments.nb = buffer;
      }
    });
  }
  const element = document.querySelector('.wgw.hang .hgscene'),
    slate = document.querySelector('.wgw.hang .hgslate'),
    guesser = game.setter !== me,
    vol = guesser ? 1 : 0.75;
  if (was != null && guesses.length > was) {
    const guess = guesses[guesses.length - 1],
      count = [...game.word].filter(x => x === guess).length;
    if (count) {
      ropeSound('hit', { n: count });
      if (element) {
        element.classList.add('hghit');
      }
      if (count >= 3 && slate) {
        slate.classList.remove('hgcheer');
        void slate.offsetWidth;
        slate.classList.add('hgcheer');
      }
      if (guesser) gallowsBuzz(count >= 3 ? [10, 30, 10] : 10);
    } else {
      ropeSound('chalk', vol);
      if (slate) {
        slate.classList.remove('hgshake');
        void slate.offsetWidth;
        slate.classList.add('hgshake');
      }
      if (guesser) gallowsBuzz(24);
    }
  }
  const ending = hangmanMoments.end[k];
  if (game.status === 'done' && ending && ending.fresh) {
    ending.fresh = 0;
    requestAnimationFrame(() => {
      const won = ending.won,
        live = ending.live,
        ms = ending.ms;
      const element = document.querySelector('.wgw.hang .hgslots');
      if (won) {
        if (element && live) {
          element.querySelectorAll('.slot:not(.sym)').forEach((element, i) => {
            element.style.setProperty('--k', i);
          });
          setTimeout(() => {
            const element = document.querySelector('.wgw.hang .hgslots');
            if (element) element.classList.add('hgwave');
          }, 260);
        }
        if (live) {
          setTimeout(() => ropeSound('solve', vol), 180);
          if (slate) {
            const element = document.createElement('i');
            element.className = 'hgburst';
            element.innerHTML = '<b></b>'.repeat(10);
            slate.appendChild(element);
            setTimeout(() => element.remove(), 1400);
          }
        }
      } else if (live) {
        if (0) {
          setTimeout(() => ropeSound('fall', vol), 60);
          setTimeout(() => {
            const element = document.querySelector('.wgw.hang .hgslate');
            if (element) {
              element.classList.remove('hgshake');
              void element.offsetWidth;
              element.classList.add('hgshake', 'big');
            }
            if (guesser) gallowsBuzz(40);
          }, 560);
        } else {
          ropeSound('thud', vol);
          if (guesser) gallowsBuzz(40);
        }
      }
      /* one phone: no app card in practice, so the game plays its own ending */
      if (practice && live)
        setTimeout(() => {
          const mine = game.winner === me;
          playSound(mine ? 'win' : 'lose');
          if (mine) throwConfetti();
        }, ms - 300);
      const pre = () => {
        attempt(() => window.syncCharacterRow?.());
      };
      setTimeout(pre, ms - 430);
    });
  }
};
/* the card's Rematch opens the word sheet with the field focused inside the tap (iPhone shows the keyboard) */
document.addEventListener(
  'click',
  event => {
    const target = event.target.closest && event.target.closest('body>.chres [data-act=rematch]');
    if (!target || !me) return;
    const game = games.find(game => game.id === target.dataset.id);
    if (
      !game ||
      game.type !== 'hang' ||
      game.solo ||
      rematchGameOf(game) ||
      (game.rematchId && games.some(x => x.id === game.rematchId && x.status !== 'done' && !x.archived))
    )
      return;
    ui.rematchFrom = game.id;
    ui.wgFrom = game.id;
    openModal('new-hang');
    const hangWord = document.getElementById('hang-word');
    if (hangWord) {
      hangWord.focus({ preventScroll: true });
    }
  },
  true,
);
/* the guesser's key: answers on touch (squash + tick), no generic tap beep on the save */
document.addEventListener(
  'pointerdown',
  event => {
    const target = event.target.closest && event.target.closest('.wgw.hang [data-act=hang-key]');
    if (!target || target.disabled) return;
    target.classList.add('prs');
    ropeSound('key', 0.8);
    setTimeout(() => target.classList.remove('prs'), 160);
  },
  true,
);
const hangmanAct = G.hang.act;
G.hang.act = async function (action, element, game) {
  if (action === 'hang-key' && game && game.status === 'active' && game.setter !== me) {
    const L = element.dataset.l;
    if ((game.guesses || '').includes(L)) return;
    const ng = { ...game, guesses: (game.guesses || '') + L };
    const p = { guesses: ng.guesses };
    if (hangSolved(ng)) {
      p.status = 'done';
      p.winner = me;
    } else if (hangMiss(ng).length >= 6) {
      p.status = 'done';
      p.winner = game.setter;
    }
    return store.update(game.id, p);
  }
  if (action === 'hang-solo') {
    const [w, h] = HANG_BANK[randomInt(HANG_BANK.length)];
    await create(base('hang', { setter: other(me), word: w, hint: h, guesses: '', solo: true, chm: 0 }));
    return;
  }
  return hangmanAct.call(this, action, element, game);
};
/* the word field's red error border clears as soon as they type again */
document.addEventListener('input', event => {
  if (event.target && event.target.id === 'hang-word') event.target.classList.remove('shake');
});
