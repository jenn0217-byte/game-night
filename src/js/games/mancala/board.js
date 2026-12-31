/* Mancala: own board, hand sowing, capture / go-again / sweep beats, tie card, reactions */
window.mancalaPolish = function () {
  const mancala = G.mancala;
  if (!mancala || mancala.mancalaPolish) return;
  mancala.mancalaPolish = 1;
  mancala.ownSent = true;
  mancala.fastRes = true;
  attempt(() => (LAYOUT.mancala = {}));
  const isStore = i => i === 6 || i === 13,
    OWN = i => (i <= 6 ? 'p1' : 'p2'),
    storeOf = p => (p === 'p1' ? 6 : 13),
    clock = () => performance.now();
  const reducedMotion = () => {
    return LESS_MOTION;
  };
  mancala.resLine = game => {
    const m = me === 'p1' || me === 'p2' ? me : 'p1',
      opponent = other(m);
    return game.winner === 'tie'
      ? `${game.b[6]} to ${game.b[13]}: a perfect split`
      : `You ${game.b[storeOf(m)]} · ${nameOf(opponent)} ${game.b[storeOf(opponent)]}`;
  };

  /* sound: small own synth (glass stones, wood store, capture, go again, endings) */
  const audio = () => {
    if (SoundState.muted) return null;
    try {
      const audio = sharedAudio();
      return audio;
    } catch (_) {
      return null;
    }
  };
  const tone = (audio, f, t, d, v, type, f2) => {
    const oscillator = audio.createOscillator(),
      gain = audio.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(f, t);
    if (f2) oscillator.frequency.exponentialRampToValueAtTime(f2, t + d);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(v, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + d);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(t);
    oscillator.stop(t + d + 0.02);
  };
  let noiseBuffer = null;
  const noise = (audio, t, d, v, lo, hi) => {
    if (!noiseBuffer || noiseBuffer.sampleRate !== audio.sampleRate) {
      const n = (audio.sampleRate * 0.4) | 0;
      noiseBuffer = audio.createBuffer(1, n, audio.sampleRate);
      const samples = noiseBuffer.getChannelData(0);
      for (let i = 0; i < n; i++) samples[i] = Math.random() * 2 - 1;
    }
    const source = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      gain = audio.createGain();
    source.buffer = noiseBuffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(lo, t);
    if (hi) filter.frequency.exponentialRampToValueAtTime(hi, t + d);
    filter.Q.value = 1.2;
    gain.gain.setValueAtTime(v, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + d);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    source.start(t);
    source.stop(t + d + 0.02);
  };
  const mancalaSounds = {
    tap() {
      const A = audio();
      if (!A) return;
      const t = A.currentTime;
      tone(A, 520, t, 0.06, 0.12, 'triangle', 380);
    },
    drop(k) {
      const A = audio();
      if (!A) return;
      const t = A.currentTime,
        p = 1 + Math.min(k, 14) * 0.035;
      tone(A, 2350 * p, t, 0.07, 0.09);
      tone(A, 3700 * p, t, 0.045, 0.05);
      tone(A, 900 * p, t, 0.05, 0.06, 'triangle');
    },
    store() {
      const A = audio();
      if (!A) return;
      const t = A.currentTime;
      tone(A, 330, t, 0.16, 0.2, 'triangle', 250);
      tone(A, 1650, t, 0.06, 0.06);
      noise(A, t, 0.05, 0.08, 1800);
    },
    lift() {
      const A = audio();
      if (!A) return;
      const t = A.currentTime;
      for (let i = 0; i < 3; i++) {
        tone(A, 2000 + i * 420, t + i * 0.025, 0.04, 0.05);
      }
    },
    cap() {
      const A = audio();
      if (!A) return;
      const t = A.currentTime;
      noise(A, t, 0.28, 0.16, 600, 3200);
      [0, 0.07, 0.14, 0.21].forEach((d, i) => tone(A, 2200 + i * 300, t + 0.12 + d, 0.06, 0.07));
      tone(A, 660, t + 0.42, 0.14, 0.14, 'square');
      tone(A, 990, t + 0.52, 0.22, 0.13, 'square');
    },
    again() {
      const A = audio();
      if (!A) return;
      const t = A.currentTime;
      [523, 659, 784, 1047].forEach((f, i) => tone(A, f, t + i * 0.075, 0.16, 0.12, 'triangle'));
    },
    sweep(n) {
      const A = audio();
      if (!A) return;
      const t = A.currentTime;
      for (let i = 0; i < Math.min(10, n); i++) tone(A, 2100 + Math.random() * 1400, t + i * 0.03, 0.04, 0.05);
      tone(A, 300, t + 0.3, 0.18, 0.18, 'triangle', 240);
    },
    win() {
      const A = audio();
      if (!A) return;
      const t = A.currentTime;
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(A, f, t + i * 0.09, i === 4 ? 0.5 : 0.18, 0.13, 'triangle'));
    },
    lose() {
      const A = audio();
      if (!A) return;
      const t = A.currentTime;
      [392, 330, 262].forEach((f, i) => tone(A, f, t + i * 0.16, 0.28, 0.12, 'triangle'));
    },
    tie() {
      const A = audio();
      if (!A) return;
      const t = A.currentTime;
      [523, 523, 659, 659].forEach((f, i) => tone(A, f, t + i * 0.12, 0.2, 0.11, 'triangle'));
      tone(A, 784, t + 0.5, 0.45, 0.12, 'triangle');
    },
  };
  const buzz = p => {
    navigator.vibrate(p);
  };

  /* stones */
  const COLS = ['#4FC3FF', '#FF6FA5', '#FFC93C', '#5EDB8A', '#B58CFF', '#FF8A5C'];
  const seedHash = (a, b) => {
    const v = Math.sin(a * 91.3 + b * 17.17 + 3.1) * 43758.5453;
    return v - Math.floor(v);
  };
  /* stones lie side by side in one, two or three rows, so four stones look like four */
  const rowsOf = (n, store) => {
    const rows = store ? (n < 8 ? 1 : n < 21 ? 2 : 3) : n < 5 ? 1 : n < 10 ? 2 : 3,
      each = Math.floor(n / rows),
      over = n % rows;
    if (rows === 1) return [n];
    if (rows === 2) return [each, each + over];
    return [each, each + (over ? 1 : 0), each + (over > 1 ? 1 : 0)];
  };
  function stones(n, i, st, fresh) {
    const shown = Math.min(n, st ? 48 : 18),
      rows = rowsOf(shown, st),
      out = [];
    let k = 0;
    rows.forEach((many, r) => {
      // rows of the same length lie shifted, each stone in the gap between two others
      const shift = rows.length > 1 && many % 2 === rows[(r + 1) % rows.length] % 2 ? (r % 2 ? 0.25 : -0.25) : 0;
      for (let c = 0; c < many; c++, k++) {
        const x = c - (many - 1) / 2 + shift + (seedHash(i, k) - 0.5) * 0.12,
          y = (r - (rows.length - 1) / 2) * 0.88 + (seedHash(k, i) - 0.5) * 0.16;
        out.push(
          `<i class="${fresh != null && k >= fresh ? 'nw' : ''}" style="--x:${x.toFixed(2)};--y:${y.toFixed(2)};--c:${COLS[Math.floor(seedHash(k * 3 + 1, i + 7) * COLS.length)]}"></i>`,
        );
      }
    });
    return `<span class="mxr${rows.length}">${out.join('')}</span>`;
  }

  /* move script: every step's board, so any re-render mid-move draws the right picture */
  function script(prev, pit, who) {
    const pits = prev.slice(),
      n = pits[pit],
      steps = [];
    const mySt = storeOf(who),
      skip = storeOf(other(who));
    pits[pit] = 0;
    steps.push({ t: 'lift', pit, n, b: pits.slice() });
    let i = pit,
      left = n;
    while (left > 0) {
      i = (i + 1) % 14;
      if (i === skip) continue;
      pits[i]++;
      left--;
      steps.push({ t: 'drop', i, left, b: pits.slice() });
    }
    const extra = i === mySt,
      mine = who === 'p1' ? [0, 5] : [7, 12];
    if (!extra && i >= mine[0] && i <= mine[1] && pits[i] === 1 && pits[12 - i] > 0) {
      const c = pits[12 - i] + 1,
        pit = pits[12 - i];
      pits[mySt] += c;
      pits[i] = 0;
      pits[12 - i] = 0;
      steps.push({ t: 'cap', i, o: 12 - i, on: pit, n: c, to: mySt, b: pits.slice() });
    }
    const s1 = pits.slice(0, 6).reduce((a, c) => a + c, 0),
      s2 = pits.slice(7, 13).reduce((a, c) => a + c, 0);
    let done = false;
    if (!s1 || !s2) {
      const fr = [];
      for (let k = 0; k < 14; k++) {
        if (isStore(k) || !pits[k]) continue;
        fr.push({ i: k, n: pits[k], to: storeOf(OWN(k)) });
      }
      for (let k = 0; k < 6; k++) {
        pits[6] += pits[k];
        pits[k] = 0;
        pits[13] += pits[7 + k];
        pits[7 + k] = 0;
      }
      done = true;
      if (fr.length) steps.push({ t: 'sweep', fr, b: pits.slice() });
    }
    if (extra && !done) steps.push({ t: 'again', to: mySt, b: pits.slice() });
    return { steps, b: pits, extra, done, last: i, cap: steps.find(step => step.t === 'cap') };
  }

  /* state kept outside ui.g (practice hand-offs wipe ui.g) */
  let sowing = null;
  const endTimes = {},
    SEEN = {};
  const mancalaSeenKey = id => {
    if (SEEN[id] != null) return SEEN[id];
    return (SEEN[id] = +(Visit.get('gn-mx-' + id) || 0));
  };
  const setSeen = (id, k) => {
    SEEN[id] = k;
    Visit.set('gn-mx-' + id, String(k));
  };
  const running = id => sowing && sowing.id === id && !sowing.fin;
  mancala.busy = game => !!(game && running(game.id));

  /* view */
  const fitDone = {};
  const mancalaFitKey = () => {
    return 'gn-mx-fh-' + innerWidth + 'x' + innerHeight;
  };
  let lastCaption = '';
  const capOf = (game, disp, anim) => {
    const h = captionFor(game, disp, anim),
      t = h.replace(/<[^>]+>/g, '');
    const nw = t !== lastCaption;
    lastCaption = t;
    return nw ? h.replace('mxcap', 'mxcap mxnew') : h;
  };
  const captionFor = (game, disp, anim) => {
    const opp = other(me);
    if (anim) {
      const by = sowing.by;
      return by === me
        ? '<span class="tcap go mxcap">Your move</span>'
        : `<span class="tcap mxcap">${esc(nameOf(by))}’s move</span>`;
    }
    if (game.status === 'done')
      return game.winner === 'tie'
        ? '<span class="tcap mxcap tie">It’s a tie!</span>'
        : game.winner === me
          ? '<span class="tcap win mxcap">You won!</span>'
          : `<span class="tcap lose mxcap">${esc(nameOf(game.winner))} won!</span>`;
    return game.turn === me
      ? '<span class="tcap go mxcap">Your turn</span>'
      : `<span class="tcap mxcap">${esc(nameOf(opp))}’s turn</span>`;
  };
  const noteOf = (game, anim) => {
    if (anim) return sowing.note || '';
    const m = game.mv,
      myS = storeOf(me),
      opS = storeOf(other(me));
    if (game.status === 'done')
      return game.winner === 'tie'
        ? `${game.b[myS]} to ${game.b[opS]}. Nobody loses tonight!`
        : `Final score ${game.b[myS]} to ${game.b[opS]}`;
    if (!m)
      return game.turn === me
        ? 'Tap a glowing pit. Stones travel toward your store.'
        : `${nameHtml(other(me))} goes first.`;
    if (practice && game.turn !== me && !m.extra) return '';
    if (m.by === me)
      return m.extra
        ? 'Last stone in your store. Go again!'
        : m.cap
          ? `You captured ${m.cap}!`
          : `Waiting for ${nameHtml(other(me))}`;
    return m.extra
      ? `${nameHtml(m.by)} landed in their store and goes again`
      : m.cap
        ? `${nameHtml(m.by)} captured ${m.cap} of your stones`
        : 'Your turn. Tap a glowing pit.';
  };
  mancala.view = function (game) {
    const opp = other(me),
      bs = me === 'p1' ? 0 : 7,
      os = me === 'p1' ? 7 : 0,
      myS = bs + 6,
      opS = os + 6;
    /* a new move from the other phone (or one opened later) gets replayed */
    const k = game.mv ? game.mv.k : 0;
    if (
      game.mv &&
      !running(game.id) &&
      k > mancalaSeenKey(game.id) &&
      !(sowing && sowing.id === game.id && sowing.k === k)
    ) {
      if (game.mv.by !== me || practice) queue(game);
      else setSeen(game.id, k);
    }
    const anim = running(game.id),
      disp = anim ? sowing.disp : game.b,
      can = !anim && game.status === 'active' && game.turn === me,
      ending = !anim && game.status === 'done' && endTimes[game.id] && clock() - endTimes[game.id] < 1500;
    const pit = i => {
      const n = disp[i],
        mine = i >= bs && i < bs + 6,
        ok = can && mine && game.b[i] > 0,
        lst = !anim && game.mv && game.mv.last === i && game.status !== 'done';
      return `<button class="mxp ${OWN(i)}${mine ? ' mine' : ' opp'}${ok ? ' ok' : ''}${lst ? ' last' : ''}" data-i="${i}" ${ok ? `data-act="mancala-go"` : 'disabled'} aria-label="${n} stones"><span class="mxo"><span class="mxs">${stones(n, i)}</span></span><b class="mxn">${n}</b></button>`;
    };
    const store = (i, lab) => {
      const w = game.status === 'done' && !anim && (game.winner === OWN(i) || game.winner === 'tie');
      return `<div class="mxst ${OWN(i)}${i === myS ? ' mine' : ' opp'}${w ? ' won' : ''}" data-i="${i}"><span class="mxo"><span class="mxs">${stones(disp[i], i, 1)}</span></span><b class="mxn">${disp[i]}</b><small>${lab}</small></div>`;
    };
    let rows = '';
    for (let r = 0; r < 6; r++) rows += pit(os + 5 - r) + pit(bs + r);
    let fh = '';
    const v = Saved.get(mancalaFitKey());
    if (v) fh = ` style="height:${v}px"`;
    const foot =
      game.status === 'done'
        ? `<div class="tfoot mxfoot${anim || ending ? '' : ' on'}">${rematchButton(game, '<button class="btn" data-act="mancala-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
        : '<div class="tfoot mxfoot"></div>';
    return `${head('Mancala')}<div class="tsc mxsc"${fh}><div class="thud">${ticTacToePlayerBadge(me, 'You', '', anim ? sowing.by === me : can, `<span class="mcsc1 mxsc1" data-s="${myS}">${disp[myS]}</span>`)}<div class="tmid">${capOf(game, disp, anim)}<small class="tnote">${noteOf(game, anim)}</small></div>${ticTacToePlayerBadge(opp, nameHtml(opp), '', anim ? sowing.by === opp : game.status === 'active' && game.turn === opp, `<span class="mcsc1 mxsc1" data-s="${opS}">${disp[opS]}</span>`)}</div>
    <div class="mxbw"><div class="mxbd${can ? ' myturn' : ''}${anim ? ' anim' : ''}">${store(opS, esc(nameOf(opp)) + '’s store')}${rows}${store(myS, 'Your store')}</div></div>${foot}</div>`;
  };
  mancala.after = function (game) {
    attempt(() => showRematchToast(game));
    const element = document.querySelector('#view .mxsc');
    if (!element) return;
    const fit = () => {
      const element = document.querySelector('#view .mxsc');
      if (!element) return;
      const viewport = window.visualViewport,
        vh = viewport ? viewport.height : innerHeight,
        top = element.getBoundingClientRect().top,
        pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0,
        h = Math.max(380, Math.floor(vh - top - pb));
      if (element.style.height !== h + 'px') {
        element.style.height = h + 'px';
      }
      fitDone[mancalaFitKey()] = 1;
      Saved.set(mancalaFitKey(), String(h));
    };
    if (!element.style.height) fit();
    else if (!fitDone[mancalaFitKey()]) {
      fitDone[mancalaFitKey()] = 1;
      setTimeout(fit, 400);
    }
    if (game.status === 'done' && !running(game.id) && !endTimes[game.id]) endTimes[game.id] = 1; // opened finished: no beat
    if (sowing && sowing.id === game.id && sowing.wait && !sowing.go) start();
  };

  /* taps: the move plays at once on this phone; the save runs alongside */

  addStep(mancala, 'act', async (next, ...args) => {
    const [a, element, game] = args;
    if (a === 'mancala-go') {
      if (!game || game.status !== 'active' || game.turn !== me || running(game.id)) return;
      const i = +element.dataset.i,
        bs = me === 'p1' ? 0 : 7;
      if (i < bs || i > bs + 5 || !game.b[i]) return;
      mancalaSounds.tap();
      buzz(10);
      const r = script(game.b, i, me),
        time = Date.now();
      const patch = {
        b: r.b,
        mv: {
          k: time,
          by: me,
          pit: i,
          prev: game.b,
          path: r.steps.filter(step => step.t === 'drop').map(step => step.i),
          last: r.last,
          extra: r.extra,
          cap: r.cap ? r.cap.n : 0,
          done: r.done,
        },
      };
      if (r.done) {
        patch.status = 'done';
        patch.winner = r.b[6] > r.b[13] ? 'p1' : r.b[6] < r.b[13] ? 'p2' : 'tie';
      } else if (!r.extra) patch.turn = other(me);
      setSeen(game.id, time);
      sowing = {
        id: game.id,
        k: time,
        by: me,
        steps: r.steps,
        disp: game.b.slice(),
        si: -1,
        end: patch.status === 'done' ? patch.winner : null,
        note: '',
        wait: 1,
      };
      element.classList.add('mxpress');
      start();
      try {
        if (practice || !store.db) await upd(game, patch);
        else await store.update(game.id, patch);
      } catch (error) {
        console.error('mx save', error);
      }
      return;
    }
    if (a === 'mancala-again' && game) {
      const f = other(game.first || game.by);
      await startRematch(game, () =>
        create(base('mancala', { b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: f, first: f, mv: null })),
      );
      return;
    }
    return next(...args);
  });
  mancala.start = async function () {
    await create(base('mancala', { b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: me, first: me, mv: null }));
  };

  function queue(game) {
    const m = game.mv;
    if (!m || !Array.isArray(m.prev)) return setSeen(game.id, m ? m.k : 0);
    const r = script(m.prev, m.pit, m.by);
    if (sowing && sowing.id === game.id && !sowing.fin) {
      sowing.next = game;
      return;
    }
    setSeen(game.id, m.k);
    sowing = {
      id: game.id,
      k: m.k,
      by: m.by,
      steps: r.steps,
      disp: m.prev.slice(),
      si: -1,
      end: game.status === 'done' ? game.winner : null,
      note: '',
      wait: 1,
      delay: 280,
    };
  }

  /* the animation */
  let HAND = null;
  const layer = () => {
    let element = document.getElementById('mxfly');
    if (!element) {
      element = document.createElement('div');
      element.id = 'mxfly';
      document.body.appendChild(element);
    }
    return element;
  };
  const el = i => document.querySelector(`#view .mxbd [data-i="${i}"]`);
  function pitRects() {
    const R = {};
    for (let i = 0; i < 14; i++) {
      const element = el(i);
      if (!element) return null;
      const o = element.querySelector('.mxo') || element,
        rect = o.getBoundingClientRect();
      R[i] = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: rect.width, h: rect.height };
    }
    return R;
  }
  function paint(i, n, fresh) {
    const element = el(i);
    if (!element) return;
    const s = element.querySelector('.mxs'),
      b = element.querySelector('.mxn');
    const st = isStore(i);
    if (s) s.innerHTML = stones(n, i, st, fresh ? n - 1 : null);
    if (b) {
      b.textContent = n;
      b.classList.remove('bump');
      void b.offsetWidth;
      b.classList.add('bump');
    }
    if (st) {
      element.classList.remove('glow');
      void element.offsetWidth;
      element.classList.add('glow');
      const h = document.querySelector(`#view .mxsc1[data-s="${i}"]`);
      if (h) {
        h.textContent = n;
        h.classList.remove('bump');
        void h.offsetWidth;
        h.classList.add('bump');
      }
    } else if (fresh) {
      element.classList.remove('hit');
      void element.offsetWidth;
      element.classList.add('hit');
    }
  }
  function showPits(b) {
    const old = sowing.disp;
    sowing.disp = b.slice();
    return old;
  }
  function pop(x, y, txt, cls) {
    const element = layer(),
      box = document.createElement('div');
    box.className = 'mxpop ' + (cls || '');
    box.textContent = txt;
    box.style.left = x + 'px';
    box.style.top = y + 'px';
    element.appendChild(box);
    setTimeout(() => box.remove(), 1300);
  }
  function cluster(n, x, y) {
    const element = document.createElement('div');
    element.className = 'mxhand';
    let h = '';
    const sh = Math.min(n, 5);
    for (let k = 0; k < sh; k++) {
      const a = k * 2.4,
        f = k ? 0.55 + 0.45 * (k / sh) : 0;
      h += `<i style="left:${50 + Math.cos(a) * f * 34}%;top:${50 + Math.sin(a) * f * 30}%;--c:${COLS[(k * 2 + n) % COLS.length]}"></i>`;
    }
    element.innerHTML = h + (n > 1 ? `<b>${n}</b>` : '');
    element.style.transform = `translate(${x}px,${y}px)`;
    layer().appendChild(element);
    return element;
  }
  const fly = (element, a, b, ms, lift) => {
    const T0 = `translate(${a.x}px,${a.y}px)`,
      T1 = `translate(${(a.x + b.x) / 2}px,${(a.y + b.y) / 2 - (lift || 16)}px) scale(1.1)`,
      T2 = `translate(${b.x}px,${b.y}px)`;
    element.style.transform = T2;
    try {
      return element.animate([{ transform: T0 }, { transform: T1 }, { transform: T2 }], {
        duration: ms,
        easing: 'cubic-bezier(.4,.1,.3,1)',
      });
    } catch (_) {
      return null;
    }
  };
  function react(p, mood, ms) {
    try {
      const element = document.querySelector(`#view .mxsc .tav.${p} .chava`);
      if (!element) return;
      element.innerHTML = CH.mini(p, mood);
      const r = element.closest('.tring') || element;
      r.classList.remove('mxhop');
      void r.offsetWidth;
      r.classList.add('mxhop');
      if (ms)
        setTimeout(() => {
          const game = cur();
          if (!game || game.status === 'done') return;
          const element = document.querySelector(`#view .mxsc .tav.${p} .chava`);
          if (element) element.innerHTML = CH.mini(p, '');
        }, ms);
    } catch (error) {
      report(error);
    }
  }
  const setNote = t => {
    sowing.note = t;
    const element = document.querySelector('#view .mxsc .tnote');
    if (element) element.textContent = t;
  };
  function start() {
    if (!sowing || sowing.go) return;
    const element = document.querySelector('#view .mxsc');
    const g = cur();
    if (!element || !g || g.id !== sowing.id) {
      return;
    }
    sowing.go = 1;
    sowing.wait = 0;
    const bd = element.querySelector('.mxbd');
    if (bd) {
      bd.classList.add('anim');
      bd.classList.remove('myturn');
      element.querySelectorAll('.mxp.ok').forEach(element => {
        element.classList.remove('ok');
        element.removeAttribute('data-act');
        element.disabled = true;
      });
    }
    const cp = element.querySelector('.mxcap');
    if (cp) {
      const mineM = sowing.by === me;
      const tx = mineM ? 'Your move' : nameOf(sowing.by) + '’s move';
      if (cp.textContent !== tx) {
        cp.className = 'tcap mxcap mxnew' + (mineM ? ' go' : '');
        cp.textContent = tx;
        lastCaption = tx;
      }
    }
    setNote(sowing.by === me ? 'One stone in each pit…' : `${nameOf(sowing.by)} is moving…`);
    sowing.R = pitRects();
    if (!sowing.R) {
      sowing.fin = 1;
      return;
    }
    setTimeout(step, sowing.delay || 0);
  }
  const alive = () => {
    const g = cur();
    return (
      sowing &&
      !sowing.fin &&
      route.screen === 'game' &&
      g &&
      g.id === sowing.id &&
      document.querySelector('#view .mxsc')
    );
  };
  function finish() {
    if (!sowing) return;
    const id = sowing.id,
      end = sowing.end,
      next = sowing.next;
    sowing.fin = 1;
    if (HAND) {
      HAND.remove();
      HAND = null;
    }
    if (end) {
      endTimes[id] = clock();
      endBeat(end);
      setTimeout(
        () => {
          const element = document.querySelector('#view .mxsc .mxfoot');
          if (element && cur() && cur().id === id) element.classList.add('on');
        },
        practice ? 1520 : 2700,
      );
    }
    sowing = null;
    attempt(() => render());
    if (next && next.mv && next.mv.k > mancalaSeenKey(id)) {
      queue(next);
      attempt(() => render());
    }
  }
  function step() {
    if (!alive()) {
      if (sowing) {
        sowing.fin = 1;
        if (HAND) {
          HAND.remove();
          HAND = null;
        }
        sowing = null;
      }
      return;
    }
    sowing.si++;
    const stepNow = sowing.steps[sowing.si];
    if (!stepNow) {
      return finish();
    }
    const rects = sowing.R,
      fast = (sowing.next ? 0.55 : 1) * (reducedMotion() ? 0.5 : 1),
      tot = sowing.steps.filter(step => step.t === 'drop').length,
      hop = Math.round(Math.max(95, Math.min(165, 175 - tot * 6)) * fast);
    if (stepNow.t === 'lift') {
      const element = el(stepNow.pit);
      if (element) {
        element.classList.add('lift');
      }
      showPits(stepNow.b);
      paint(stepNow.pit, 0);
      HAND = cluster(stepNow.n, rects[stepNow.pit].x, rects[stepNow.pit].y);
      HAND.classList.add('up');
      mancalaSounds.lift();
      setTimeout(step, Math.round(150 * fast));
      return;
    }
    if (stepNow.t === 'drop') {
      const from = sowing.si === 1 ? rects[sowing.steps[0].pit] : rects[sowing.steps[sowing.si - 1].i],
        rect = rects[stepNow.i];
      if (HAND) fly(HAND, from, rect, hop, isStore(stepNow.i) ? 22 : 14);
      setTimeout(() => {
        if (!alive()) return step();
        showPits(stepNow.b);
        paint(stepNow.i, stepNow.b[stepNow.i], 1);
        if (isStore(stepNow.i)) {
          mancalaSounds.store();
        } else mancalaSounds.drop(sowing.si);
        if (HAND) {
          if (stepNow.left <= 0) {
            HAND.remove();
            HAND = null;
          } else {
            const element = HAND.querySelector('b');
            if (element) {
              if (stepNow.left > 1) element.textContent = stepNow.left;
              else element.remove();
            }
            const elements = HAND.querySelectorAll('i');
            if (elements.length > stepNow.left && elements.length > 1) elements[elements.length - 1].remove();
          }
        }
        setTimeout(step, isStore(stepNow.i) ? 60 : 12);
      }, hop);
      return;
    }
    if (stepNow.t === 'cap') {
      const a = el(stepNow.i),
        o = el(stepNow.o);
      [a, o].forEach(element => element && element.classList.add('capt'));
      setNote(sowing.by === me ? `Capture! ${stepNow.n} stones` : `${nameOf(sowing.by)} captures ${stepNow.n}!`);
      react(sowing.by, 'cheer', 1100);
      react(other(sowing.by), 'shocked', 1100);
      buzz([20, 30, 20]);
      setTimeout(
        () => {
          if (!alive()) return step();
          const b = sowing.disp.slice();
          b[stepNow.i] = 0;
          b[stepNow.o] = 0;
          sowing.disp = b;
          paint(stepNow.i, 0);
          paint(stepNow.o, 0);
          mancalaSounds.cap();
          const element = cluster(stepNow.on, rects[stepNow.o].x, rects[stepNow.o].y),
            c2 = cluster(1, rects[stepNow.i].x, rects[stepNow.i].y);
          const ms = Math.round(380 * fast);
          fly(element, rects[stepNow.o], rects[stepNow.to], ms, 40);
          fly(c2, rects[stepNow.i], rects[stepNow.to], ms - 40, 30);
          attempt(() => {
            const element = document.querySelector('#view .mxbd');
            element?.animate(
              [
                { transform: 'translateX(0)' },
                { transform: 'translateX(-4px)' },
                { transform: 'translateX(4px)' },
                { transform: 'translateX(0)' },
              ],
              { duration: 220 },
            );
          });
          setTimeout(() => {
            element.remove();
            c2.remove();
            if (!alive()) return step();
            showPits(stepNow.b);
            paint(stepNow.to, stepNow.b[stepNow.to]);
            mancalaSounds.store();
            pop(rects[stepNow.to].x, rects[stepNow.to].y - rects[stepNow.to].h * 0.55, '+' + stepNow.n, 'cap');
            setTimeout(step, Math.round(380 * fast));
          }, ms);
        },
        Math.round(300 * fast),
      );
      return;
    }
    if (stepNow.t === 'again') {
      const element = el(stepNow.to);
      element?.classList.add('again');
      mancalaSounds.again();
      pop(rects[stepNow.to].x, rects[stepNow.to].y - rects[stepNow.to].h * 0.6, 'Go again!', 'again');
      react(sowing.by, 'cheer', 1000);
      setNote(sowing.by === me ? 'Last stone in your store. Go again!' : `${nameOf(sowing.by)} goes again`);
      setTimeout(step, Math.round(520 * fast));
      return;
    }
    if (stepNow.t === 'sweep') {
      setNote('Out of stones! The rest go home…');
      let n = 0,
        ms = Math.round(420 * fast);
      stepNow.fr.forEach((f, j) => {
        n += f.n;
        setTimeout(() => {
          if (!alive()) return;
          const b = sowing.disp.slice();
          b[f.i] = 0;
          sowing.disp = b;
          paint(f.i, 0);
          const element = cluster(f.n, rects[f.i].x, rects[f.i].y);
          fly(element, rects[f.i], rects[f.to], ms, 26);
          setTimeout(() => {
            element.remove();
            if (!alive()) return;
            const b2 = sowing.disp.slice();
            b2[f.to] += f.n;
            sowing.disp = b2;
            paint(f.to, b2[f.to]);
          }, ms);
        }, j * 70);
      });
      mancalaSounds.sweep(n);
      setTimeout(
        () => {
          if (!alive()) return step();
          showPits(stepNow.b);
          setTimeout(step, 120);
        },
        stepNow.fr.length * 70 + ms + 40,
      );
      return;
    }
    step();
  }

  /* the ending on the board: winner's store glows, faces react, then the app card (two phones) or our own fanfare (practice) */
  function endBeat(end) {
    const tie = end === 'tie';
    setTimeout(() => {
      react('p1', tie ? 'happy' : end === 'p1' ? CH.get('p1').win || 'cheer' : CH.get('p1').lose || 'pout');
      react('p2', tie ? 'happy' : end === 'p2' ? CH.get('p2').win || 'cheer' : CH.get('p2').lose || 'pout');
      const R = pitRects();
      if (R) {
        const show = (i, t) => pop(R[i].x, R[i].y - R[i].h * 0.62, t, tie ? 'tie' : 'win');
        if (tie) {
          show(6, 'Tie');
          show(13, 'Tie');
        } else show(storeOf(end), 'Winner');
      }
      if (practice) {
        tie ? mancalaSounds.tie() : mancalaSounds.win();
        if (!tie && typeof throwConfetti === 'function') throwConfetti();
        buzz(tie ? [15] : [20, 40, 20, 40, 60]);
      } else {
        tie ? mancalaSounds.tie() : mancalaSounds.store();
      }
    }, 60);
  }

  /* the character card waits for the sowing, the sweep and ~1 s of the final board */
  holdResultCard('mancala', game => {
    if (game.status !== 'done') return false;
    if (running(game.id) || (sowing && sowing.id === game.id)) return true;
    if (route.screen === 'game' && route.id === game.id && game.mv && game.mv.k > mancalaSeenKey(game.id)) return true;
    const t = endTimes[game.id];
    return !!(t && t > 1 && clock() - t < 1050);
  });
  /* one Play again: the board's own row waits while the card is up */
  attempt(() => {
    const view = document.getElementById('view');
    const f = () => {
      const on = !!(view && view.querySelector('.mxsc'));
      document.body.classList.toggle('mxon', on);
      document.body.classList.toggle('mxprac', on && !!practice);
    };
    if (view) {
      new MutationObserver(f).observe(view, { childList: true });
      f();
    }
  });
  attempt(() =>
    new MutationObserver(() => {
      document.body.classList.toggle('mxcard', !!document.querySelector('body>.chres:not(.chgone)'));
    }).observe(document.body, { childList: true }),
  );
};
setTimeout(() => {
  try {
    window.mancalaPolish();
  } catch (error) {
    console.error('mx10', error);
  }
}, 0);
