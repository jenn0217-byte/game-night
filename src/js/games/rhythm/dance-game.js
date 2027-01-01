/* Arrow Dance: the game */
/* the page that asks "How do you want to dance?": below the scores, also on a short phone */
const danceTitleTop = height => Math.max(height * 0.125, 20.5);
/* where its two cards begin, and how tall each one is */
function danceChoiceTops(height) {
  const first = Math.max(height * 0.215, danceTitleTop(height) + 13.6);
  return [first, first + height * 0.185, height * 0.165];
}
D.choiceTops = danceChoiceTops;
D.init = function (state) {
  makeSong(state);
  state.pick = 1;
  state.combo = 0;
  state.maxc = 0;
  state.t = -2.5;
  state.bi = -1;
  state.life = 70;
  state.jc = { MARVELOUS: 0, PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0, OK: 0, NG: 0 };
  state.burst = [];
  state.held = [0, 0, 0, 0];
  state.laneOfFinger = {};
  state.hold = [null, null, null, null];
  state.fj = [];
  state.A0 = null;
};
function judge(state, lane) {
  let best = null,
    bd = 1;
  for (const note of state.notes) {
    if (note.s || note.l !== lane) continue;
    const d = Math.abs(note.t - state.t);
    if (d < bd) {
      bd = d;
      best = note;
    }
    if (note.t - state.t > 0.4) break;
  }
  if (!best || bd > JW[3][1]) return null;
  const j = JW.find(w => bd <= w[1]);
  best.s = 1;
  state.combo++;
  state.maxc = Math.max(state.maxc, state.combo);
  if (state.combo % 25 === 0) state.ms = { n: state.combo, t: state.t };
  state.score += Math.round(j[2] * Math.min(1.5, 1 + state.combo / 100));
  state.jc[j[0]]++;
  state.lastG = {
    g: j[0],
    t: state.t,
    fs: j[0] === 'GREAT' || j[0] === 'GOOD' ? (best.t > state.t ? 'FAST' : 'SLOW') : null,
  };
  if (best.len) {
    state.hold[lane] = best;
    best.hs = 1;
  }
  return [best, j[0]];
}
const laneOf = p => Math.max(0, Math.min(3, Math.floor(p.x / 25)));

function danceDifficulty(state, d) {
  const beat = state.b;
  let notes = state.notes.filter(note => !note.jump);
  let last = -9,
    lastEnd = -9;
  if (d === 'BEGINNER') {
    notes = notes
      .filter(note => note.q === 4 || note.len)
      .map(note => {
        if (note.len) {
          delete note.len;
          delete note.hs;
        }
        note.q = 4;
        return note;
      });
    notes = notes.filter(note => {
      if (note.t - last < beat * 1.99) return false;
      last = note.t;
      return true;
    });
  } else {
    notes = notes.filter(note => note.len || note.q === 4 || note.q === 8);
    notes = notes.filter(note => {
      if (note.t - last < beat * 0.99 || note.t < lastEnd + beat * 0.5) return false;
      last = note.t;
      lastEnd = note.len ? note.t + note.len : -9;
      return true;
    });
  }
  if (d === 'BASIC' && !notes.some(note => note.len))
    notes.forEach((note, i) => {
      const nx = notes[i + 1];
      if (i % 4 === 2 && nx && nx.t - note.t >= beat * 2.4 && note.t > beat * 8) {
        note.len = beat * 1.25;
        note.q = 'F';
      }
    });
  notes.forEach(note => {
    note.s = 0;
    note.jump = 0;
  });
  state.notes = notes;
  state.diff = d;
}

/* which frame: the pose of the arrow you hit, a miss, or the groove */
const pickDanceFrame = (state, k, f) => {
  const g = state.lastG,
    a = g ? state.t - g.t : 9,
    l = state.dl;
  if (state.res) return state.res.clear ? 'w' : 'm';
  if (g && g.g === 'MISS' && a < 0.42) return 'm';
  if (l && !state.pick) {
    const e = state.t - l[1],
      h = state.hold && state.hold[l[0]];
    if (e >= 0 && (h || e < Math.min(0.42, state.b * 0.95)))
      return e < 0.045 || (!h && e > Math.min(0.36, state.b * 0.8)) ? 'l' + l[0] + '2' : 'l' + l[0];
  }
  const w = k % 2 ? 'b' : 'a';
  return f < 0.16 || f > 0.8 ? (f > 0.92 || f < 0.06 ? 'g' : w + '2') : w;
};
function drawDancerPicture(ctx, state, t, h, y, al) {
  let im = null;
  attempt(() => (im = DanceSteps.get(CH.get(me)) || DanceSteps.early(CH.get(me))));
  if (!im) return 0;
  const b = state.res ? 0 : state.t > 0 && !state.pick ? state.t / state.b : t / 520,
    k = Math.floor(b),
    f = b - k,
    v = im[pickDanceFrame(state, k, f)] || im.g,
    z = h / (400 * 0.835),
    up = Math.abs(Math.sin(Math.PI * f)),
    low = 1 - up,
    hit = state.dl && !state.pick && !state.res ? Math.max(0, 1 - (state.t - state.dl[1]) / 0.14) : 0;
  ctx.save();
  ctx.globalAlpha = al * 0.45;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(50, y, h * 0.25, h * 0.035, 0, 0, 7);
  ctx.fill();
  ctx.globalAlpha = al;
  ctx.translate(50, y);
  ctx.scale(1 + low * 0.02 + hit * 0.05, 1 - low * 0.025 + hit * 0.02);
  ctx.drawImage(v, -190 * z, -400 * 0.94 * z, 380 * z, 400 * z);
  ctx.restore();
  return 1;
}
function drawDancer(ctx, state, t, h, y, al) {
  if (drawDancerPicture(ctx, state, t, h, y, Math.min(1, al * 1.3))) return;
  const b = state.t > 0 ? state.t / state.b : t / 520,
    k = Math.floor(b),
    f = b - k,
    hot = state.combo >= 8,
    mis = state.lastG && state.lastG.g === 'MISS' && state.t - state.lastG.t < 0.5,
    md = state.pick ? (k % 4 < 2 ? 'happy' : 'cheer') : mis ? 'shocked' : hot || k % 4 === 3 ? 'cheer' : 'happy',
    im = snowballKidPicture(me, md);
  if (!im) return;
  const box = window.figureBox && figureBox(im),
    blank = !box || !box[0], // the character is still being drawn: a soft figure dances so long
    B = box || [0, im._h],
    z = h / Math.max(1, B[1] - B[0]),
    up = Math.abs(Math.sin(Math.PI * f)),
    sd = k % 2 ? 1 : -1,
    sw = Math.cos(Math.PI * f) * sd;
  ctx.save();
  ctx.globalAlpha = al * 0.45;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(50, y, h * 0.24 - up * h * 0.05, h * 0.035, 0, 0, 7);
  ctx.fill();
  ctx.globalAlpha = al;
  ctx.translate(50 + sw * h * 0.05, y - up * h * (hot ? 0.07 : 0.04));
  ctx.rotate(sw * 0.1);
  ctx.scale((k % 8 > 5 ? -1 : 1) * (1 + (1 - up) * 0.05), 1 - (1 - up) * 0.05);
  if (blank) softFigure(ctx, h);
  else ctx.drawImage(im, -100 * z, -B[1] * z, 200 * z, im._h * z);
  ctx.restore();
}

D.tapLane = function (state, p) {
  if (state.pick) {
    const [easy, full, tall] = danceChoiceTops(state.H);
    if (p.y < easy - 2 || p.y > full + tall + 4) return;
    const d = p.y < full - 1 ? 'BEGINNER' : 'BASIC';
    Saved.set('gn-dance-diff', d);
    danceDifficulty(state, d);
    state.pick = 0;
    state.t = -2.5;
    state.A0 = null;
    state.ei = 0;
    audio();
    return;
  }
  if (state.res) return;
  const lane = laneOf(p);
  state.held[lane] = 1;
  state.laneOfFinger[p.id] = lane;
  state.press = [lane, state.t];
  const r = judge(state, lane);
  if (r) {
    state.dl = [lane, state.t];
    const w = r[1];
    state.life = Math.min(100, state.life + (w === 'GOOD' ? 1 : w === 'GREAT' ? 2 : 3));
    state.burst.push({ l: lane, t: state.t, q: r[0].q, w });
    const C = QC[r[0].q] || QC[4],
      n = w === 'MARVELOUS' ? 14 : w === 'PERFECT' ? 10 : 6;
    state.pt = state.pt || [];
    for (let k = 0; k < n; k++) {
      const a = -Math.PI * (0.1 + 0.8 * Math.random()),
        v = 30 + Math.random() * 45;
      state.pt.push({
        x: lane * 25 + 12.5,
        vx: Math.cos(a) * v * 0.6,
        vy: Math.sin(a) * v,
        t: state.t,
        c: k % 3 ? C[0] : '#FFFFFF',
      });
    }
  }
  if (!audio()) {
    r ? playEffect('pop', { vol: 0.4, pitch: 1 + lane * 0.12 }) : playEffect('tick', { vol: 0.25 });
  }
};
D.up = function (state, p) {
  if (state.res) return;
  // a finger lets go of the lane it pressed, wherever it slid to
  const lane = state.laneOfFinger[p.id] ?? laneOf(p);
  delete state.laneOfFinger[p.id];
  state.held[lane] = 0;
  const h = state.hold[lane];
  if (h && state.t < h.t + h.len - 0.12) {
    h.hs = 3;
    state.hold[lane] = null;
    state.jc.NG++;
    state.combo = 0;
    state.life -= 4.5;
    state.fj.push({ l: lane, w: 'NG', t: state.t });
  }
};
D.move = function (state, p) {};
const LONG_GAP = 0.25; // seconds
D.stepArrows = function (state, dt) {
  if (state.pick) return;
  if (state.res) {
    if (performance.now() - state.res.at > 4200) state.over = true;
    return;
  }
  const audioNow = audio();
  /* lock the chart to the audio clock so arrows and music never drift apart */
  if (audioNow && audioNow.state === 'running' && !state.noA) {
    try {
      if (state.A0 == null) {
        // earphones and speakers play a little late: the arrows follow what is heard
        state.lat = Math.min(0.25, audioNow.outputLatency || audioNow.baseLatency || 0);
        state.A0 = audioNow.currentTime - state.t - state.lat;
        state.out = audioNow.createGain();
        state.out.gain.value = 0.55;
        state.out.connect(audioNow.destination);
        state.acL = audioNow.currentTime;
        state.acS = 0;
      }
      if (audioNow.currentTime === state.acL) {
        state.acS += dt;
        if (state.acS > 0.3) state.noA = 1;
      } else {
        const gap = audioNow.currentTime - state.acL;
        if (gap > LONG_GAP) state.A0 += gap - dt; // the app was away: the dance goes on where it was
        state.acS = 0;
        state.acL = audioNow.currentTime;
      }
      if (!state.noA) {
        const played = audioNow.currentTime - state.A0;
        state.t = played - state.lat;
        while (state.ei < state.ev.length && state.ev[state.ei].t < played + 0.25) {
          const e = state.ev[state.ei++];
          if (e.t >= played - 0.02) play(audioNow, state.out, e, state.A0 + e.t);
        }
      }
    } catch (_) {
      state.noA = 1;
    }
  }
  const beat = state.b,
    bi = Math.floor(state.t / beat);
  if (bi !== state.bi && state.t > 0) {
    state.bi = bi;
    if (!audioNow) {
      playEffect(bi % 2 ? 'tok' : 'thunk', { vol: 0.35, pitch: bi % 4 === 0 ? 0.8 : 1 });
    }
  }
  for (const note of state.notes) {
    if (note.s) continue;
    if (state.t - note.t > JW[3][1]) {
      note.s = 2;
      state.combo = 0;
      state.jc.MISS++;
      state.life -= 2.6;
      state.lastG = { g: 'MISS', t: state.t };
      if (note.len) note.hs = 3;
    } else if (note.t > state.t) break;
  }
  for (let lane = 0; lane < 4; lane++) {
    const h = state.hold[lane];
    if (!h) continue;
    if (state.t >= h.t + h.len) {
      h.hs = 2;
      state.hold[lane] = null;
      state.jc.OK++;
      state.score += 300;
      state.life = Math.min(100, state.life + 2);
      state.fj.push({ l: lane, w: 'OK', t: state.t });
    }
  }
  state.burst = state.burst.filter(x => state.t - x.t < 0.35);
  state.fj = state.fj.filter(x => state.t - x.t < 0.6);
  if (state.res) {
    if (performance.now() - state.res.at > 4200) state.over = true;
    return;
  }
  if (state.diff === 'BEGINNER') state.life = Math.max(state.life, 8);
  if (state.life <= 0 && state.t > 0) {
    state.life = 0;
    if (state.t > state.len * 0.5) results(state, 0);
  } else if (state.t > state.len + 1.2) results(state, 1);
};
function results(state, clear) {
  const tot = state.notes.length,
    noteCount = state.notes.filter(note => note.len).length,
    max = tot * 1000 + noteCount * 300,
    got =
      state.jc.MARVELOUS * 1000 +
      state.jc.PERFECT * 900 +
      state.jc.GREAT * 500 +
      state.jc.GOOD * 200 +
      state.jc.OK * 300,
    pct = max ? got / max : 0;
  const gr = !clear
    ? 'E'
    : pct >= 0.99
      ? 'AAA'
      : pct >= 0.95
        ? 'AA+'
        : pct >= 0.9
          ? 'AA'
          : pct >= 0.8
            ? 'A'
            : pct >= 0.7
              ? 'B'
              : pct >= 0.6
                ? 'C'
                : 'D';
  state.res = { at: performance.now(), clear, gr, pct, fc: clear && !state.jc.MISS && !state.jc.NG };
  playEffect(clear ? 'win' : 'lose');
}
D.hud = state =>
  state.pick
    ? 'Get ready'
    : state.combo > 2
      ? `${state.combo} combo`
      : `${Math.max(0, Math.ceil(state.len - state.t))}s`;

/*
 * Arrow Dance: a bright dance stage in the app's own look, one colour per lane, friendly words,
 * stars at the end. Same songs, timing and scoring.
 */
{
  const pink = '#F2559A',
    INK = '#2A2D3A',
    laneColors = [
      ['#FF9CC8', '#F0438F'],
      ['#9AD2FF', '#2F86EA'],
      ['#A2EDC0', '#23A866'],
      ['#FFC79A', '#F47A2A'],
    ],
    NM = { BEGINNER: 'Easy', BASIC: 'Full dance' },
    WD = { MARVELOUS: 'Amazing!', PERFECT: 'Perfect!', GREAT: 'Great!', GOOD: 'Good', MISS: 'Missed' },
    gradeColors = { MARVELOUS: pink, PERFECT: '#7A48DC', GREAT: '#1E9A5C', GOOD: '#2C7FDC', MISS: '#5C6072' };
  D.rules = [
    'Highest score wins',
    'Pick a song first. You both dance to the same song.',
    'Tap a lane as its arrow lands on the row at the bottom. Every tap plays that note of the song.',
    'Long arrows: keep your finger down until the tail is gone.',
    'Long combos score more. Missing too many ends the song early.',
  ];
  let RM85 = null;
  const reducedMotion = () => RM85 ?? (RM85 = LESS_MOTION);
  const O = (w, h, f) => {
    const k = ARS.k * ARS.dpr,
      canvas = document.createElement('canvas');
    canvas.width = Math.ceil(w * k);
    canvas.height = Math.ceil(h * k);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(k, 0, 0, k, 0, 0);
    f(ctx);
    return canvas;
  };
  let st85 = null,
    sk = '',
    ar85 = {},
    ak = '';
  const horizonOf = stageHeight => stageHeight * 0.56;
  const stage = stageHeight => {
    const id = stageHeight.toFixed(1) + '|' + (ARS.k * ARS.dpr).toFixed(2);
    if (sk === id) return st85;
    sk = id;
    return (st85 = O(100, stageHeight, ctx => {
      const hz = horizonOf(stageHeight);
      let gradient = ctx.createLinearGradient(0, 0, 0, hz);
      gradient.addColorStop(0, '#5B3BB8');
      gradient.addColorStop(0.55, '#9A55CF');
      gradient.addColorStop(1, '#F08BC0');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, stageHeight);
      // sun rays on the back wall
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 100, hz);
      ctx.clip();
      ctx.translate(50, hz - stageHeight * 0.1);
      for (let i = 0; i < 20; i++) {
        ctx.rotate(Math.PI / 10);
        ctx.fillStyle = 'rgba(255,255,255,.055)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-11, -stageHeight);
        ctx.lineTo(11, -stageHeight);
        ctx.fill();
      }
      ctx.restore();
      gradient = ctx.createRadialGradient(50, hz - stageHeight * 0.1, 0, 50, hz - stageHeight * 0.1, 46);
      gradient.addColorStop(0, 'rgba(255,225,240,.6)');
      gradient.addColorStop(1, 'rgba(255,225,240,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, hz);
      // floor
      gradient = ctx.createLinearGradient(0, hz, 0, stageHeight);
      gradient.addColorStop(0, '#C46BD0');
      gradient.addColorStop(1, '#5A349E');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, hz, 100, stageHeight - hz);
      // speakers at both sides
      for (const q of [0, 1]) {
        const x = q ? 86 : -3,
          y = hz - 26;
        ctx.fillStyle = 'rgba(50,20,90,.35)';
        ctx.beginPath();
        ctx.ellipse(x + 8.5, hz + 1.5, 11, 2.2, 0, 0, 7);
        ctx.fill();
        gradient = ctx.createLinearGradient(x, 0, x + 17, 0);
        gradient.addColorStop(0, '#6C47C6');
        gradient.addColorStop(1, '#4A2E98');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, 17, 28, 2.4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.35)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
      // curtains
      for (const q of [0, 1]) {
        ctx.save();
        if (q) {
          ctx.translate(100, 0);
          ctx.scale(-1, 1);
        }
        gradient = ctx.createLinearGradient(0, 0, 14, 0);
        gradient.addColorStop(0, '#D83C82');
        gradient.addColorStop(1, '#FF86B8');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(17, 0);
        ctx.quadraticCurveTo(13, hz * 0.35, 3.4, hz * 0.52);
        ctx.lineTo(0, hz * 0.54);
        ctx.fill();
        ctx.strokeStyle = 'rgba(150,20,80,.25)';
        ctx.lineWidth = 0.8;
        for (const x of [4, 8, 12.4]) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.quadraticCurveTo(x * 0.8, hz * 0.3, x * 0.2, hz * 0.5);
          ctx.stroke();
        }
        ctx.restore();
      }
    }));
  };
  const tile = (H, i, j) => {
    const hz = horizonOf(H),
      y = v => hz + (H - hz) * Math.pow(v, 1.7),
      x = (u, v) => 50 + (u - 0.5) * (100 + 150 * Math.pow(v, 1.7));
    const a = j / 5,
      b = (j + 1) / 5;
    return [
      [x(i / 6, a), y(a)],
      [x((i + 1) / 6, a), y(a)],
      [x((i + 1) / 6, b), y(b)],
      [x(i / 6, b), y(b)],
    ];
  };
  /* How excited the room is, 0 to 1. It climbs with arrows hit in a row and falls gently after a miss. */
  const heatOf = (state, t) => {
    if (state.pick || state.res) return 0;
    const want = Math.min(1, state.combo / 24),
      dt = Math.min(0.1, Math.max(0, (t - (state.heatAt || t)) / 1000));
    state.heatAt = t;
    state.heat = (state.heat || 0) + (want - (state.heat || 0)) * Math.min(1, dt * 2.5);
    return state.heat;
  };
  const BEAM = ['255,150,205', '150,215,255', '255,222,150', '190,160,255'];
  /* Bars of light on the back wall that jump with the beat */
  const soundWall = (ctx, hz, t, up, heat, still) => {
    for (let i = 0; i < 13; i++) {
      const wave = still ? 0.5 : 0.5 + 0.5 * Math.sin(t / 170 + i * 1.9) * Math.cos(t / 390 + i * 0.7),
        lit = Math.round(2 + (3 + heat * 7) * (0.35 + 0.65 * wave) * (0.6 + 0.4 * up)),
        x = 18.6 + i * 4.9;
      for (let j = 0; j < lit; j++) {
        ctx.globalAlpha = (0.42 + heat * 0.5) * (1 - j / 22);
        ctx.fillStyle = j > 7 ? '#FFE08A' : j > 4 ? '#FF5FA8' : '#7A4BE0';
        ctx.beginPath();
        ctx.roundRect(x, hz - 3.2 - j * 3, 3.9, 2.2, 0.7);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };
  /* People at the front of the stage, seen from behind: they sway, then throw their hands up */
  const crowd = (ctx, state, t, H, bf) => {
    const still = reducedMotion(),
      heat = state.heat || 0,
      beat = still ? 0 : Math.max(0, 1 - bf * 1.8);
    for (const [row, col] of [
      [0, '#6A41B4'],
      [1, '#3E2280'],
    ]) {
      const n = row ? 8 : 9;
      for (let i = 0; i < n; i++) {
        const seed = Math.sin((i + row * 11) * 12.99) * 0.5 + 0.5,
          hop = beat * (0.5 + heat * 2.6) * (0.6 + seed * 0.6),
          sway = still ? 0 : Math.sin(t / 420 + seed * 6) * (0.4 + heat),
          x = (i + (row ? 0.5 : 0)) * 12.5 + sway,
          y = H - (row ? 3.6 : 8.2) - seed * 1.4 - hop,
          arms = heat > 0.25 + seed * 0.45;
        ctx.strokeStyle = ctx.fillStyle = col;
        ctx.lineCap = 'round';
        if (arms) {
          ctx.lineWidth = 1.9;
          const wave = still ? 0 : Math.sin(t / 150 + seed * 9) * 1.3;
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(x + side * 3.6, y + 4);
            ctx.lineTo(x + side * 4.6 + wave, y - 4.6);
            ctx.stroke();
            if ((i + row) % 3 === 0 && side > 0) {
              ctx.strokeStyle = laneColors[(i + row) % 4][0];
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(x + side * 4.6 + wave, y - 5);
              ctx.lineTo(x + side * 5 + wave * 1.6, y - 9.4);
              ctx.stroke();
              ctx.strokeStyle = col;
              ctx.lineWidth = 1.9;
            }
          }
        }
        ctx.beginPath();
        ctx.arc(x, y, 3.1, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(x - 5, y + 2.6, 10, 14, 4);
        ctx.fill();
      }
    }
  };
  /* Paper falls from the ceiling each time you reach another 25 in a row */
  const paper = (ctx, state, height) => {
    const e = state.ms ? state.t - state.ms.t : 9;
    if (reducedMotion() || e < 0 || e > 2.6) return;
    for (let i = 0; i < 46; i++) {
      const a = Math.sin(i * 91.7) * 0.5 + 0.5,
        b = Math.sin(i * 37.3) * 0.5 + 0.5,
        y = -6 + (e - a * 0.5) * height * (0.38 + b * 0.22);
      if (y < 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (2.6 - e) * 1.6);
      ctx.translate(a * 100 + Math.sin(e * 3 + i) * 4, y);
      ctx.rotate(e * (2 + b * 4) + i);
      ctx.scale(1, Math.cos(e * 7 + i));
      ctx.fillStyle = laneColors[i % 4][0];
      ctx.fillRect(-1.5, -0.9, 3, 1.8);
      ctx.restore();
    }
  };
  const scene = (ctx, state, t, stageHeight, bf) => {
    const hz = horizonOf(stageHeight),
      still = reducedMotion(),
      bt = state.pick || state.res ? Math.floor(t / 520) : Math.max(0, Math.floor(state.t / state.b)),
      up = still ? 0.4 : state.pick || state.res ? 0.5 + 0.5 * Math.sin(t / 260) : Math.max(0, 1 - bf * 1.6);
    const heat = heatOf(state, t);
    ctx.drawImage(stage(stageHeight), 0, 0, 100, stageHeight);
    if (!state.pick && !state.res) soundWall(ctx, hz, t, up, heat, still);
    // soft light beams
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 100, hz);
    ctx.clip();
    for (let k = 0; k < 4; k++) {
      const a = (still ? 0 : Math.sin(t / 1500 + k * 1.7) * 0.22) + (k - 1.5) * 0.28;
      ctx.save();
      ctx.translate(14 + k * 24, -4);
      ctx.rotate(-a);
      const gradient = ctx.createLinearGradient(0, 0, 0, stageHeight * 0.5);
      const tint = heat > 0.3 ? BEAM[(k + (still ? 0 : Math.floor(bt / 4))) % 4] : '255,255,255';
      gradient.addColorStop(0, `rgba(${tint},${(0.2 + up * 0.16 + heat * 0.3).toFixed(3)})`);
      gradient.addColorStop(1, `rgba(${tint},0)`);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(-1.5, 0);
      ctx.lineTo(-10, stageHeight * 0.5);
      ctx.lineTo(10, stageHeight * 0.5);
      ctx.lineTo(1.5, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    // floor tiles light up with the beat
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 6; i++) {
        const r = (i * 7 + j * 13 + bt * (still ? 0 : 5)) % 4,
          on = (i + j + bt * (still ? 0 : 1)) % 2 === 0,
          q = tile(stageHeight, i, j);
        ctx.beginPath();
        q.forEach((p, n) => (n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.closePath();
        ctx.globalAlpha = on ? 0.2 + up * (0.38 + heat * 0.3) : 0.12;
        ctx.fillStyle = on ? ['#FF9CC8', '#9AD2FF', '#D9B8FF', '#FFC2DC'][r] : '#fff';
        ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.35;
        ctx.stroke();
      }
    ctx.globalAlpha = 1;
    // speaker cones jump on the beat
    for (const x of [5.5, 94.5])
      for (const [y, r] of [
        [hz - 19.5, 3.4],
        [hz - 7.5, 5.6],
      ]) {
        const k = r * (1 + up * 0.09);
        ctx.fillStyle = '#FFC2DC';
        ctx.beginPath();
        ctx.arc(x, y, k + 0.7, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#3A2478';
        ctx.beginPath();
        ctx.arc(x, y, k, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#8E6BE0';
        ctx.beginPath();
        ctx.arc(x, y, k * 0.42, 0, 7);
        ctx.fill();
      }
  };
  const pill = (ctx, txt, x, y, s, col, bg, max) => {
    ctx.save();
    ctx.font = golfFont(s, 600);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let textWidth = ctx.measureText(txt).width;
    if (max && textWidth > max) {
      s *= max / textWidth;
      ctx.font = golfFont(s, 600);
      textWidth = max;
    }
    textWidth += s * 1.5;
    ctx.fillStyle = 'rgba(50,15,80,.25)';
    ctx.beginPath();
    ctx.roundRect(x - textWidth / 2, y - s * 0.95 + 0.8, textWidth, s * 1.9, s * 0.95);
    ctx.fill();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x - textWidth / 2, y - s * 0.95, textWidth, s * 1.9, s * 0.95);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillText(txt, x, y + s * 0.08);
    ctx.restore();
  };
  /* arrow pictures, kept per lane: 0 the falling arrow, 1 the landing spot, 2 a missed one */
  const arrowSize = 26,
    arrow = (l, mode) => {
      const id = (ARS.k * ARS.dpr).toFixed(2);
      if (ak !== id) {
        ak = id;
        ar85 = {};
      }
      return (
        ar85[l + '|' + mode] ||
        (ar85[l + '|' + mode] = O(arrowSize, arrowSize, ctx => {
          ctx.translate(arrowSize / 2, arrowSize / 2);
          const s = 1.86;
          ctx.lineJoin = 'round';
          const P = (dy, k) => {
            ctx.save();
            ctx.translate(0, dy || 0);
            ctx.rotate(ROT[l]);
            ctx.scale(s * (k || 1), s * (k || 1));
            apath(ctx);
            ctx.restore();
          };
          if (mode === 1) {
            P(0, 1.06);
            ctx.fillStyle = 'rgba(60,20,110,.38)';
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = '#fff';
            ctx.stroke();
            return;
          }
          if (mode === 2) ctx.globalAlpha = 0.4;
          P(1.1);
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = 'rgba(50,15,90,.45)';
          ctx.stroke();
          P();
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = '#fff';
          ctx.stroke();
          const gradient = ctx.createLinearGradient(0, -9, 0, 9);
          gradient.addColorStop(0, mode === 2 ? '#D5D7E2' : laneColors[l][0]);
          gradient.addColorStop(1, mode === 2 ? '#9599AC' : laneColors[l][1]);
          ctx.fillStyle = gradient;
          ctx.fill();
          ctx.save();
          P();
          ctx.clip();
          ctx.fillStyle = 'rgba(255,255,255,.3)';
          ctx.beginPath();
          ctx.ellipse(-2, -6.4, 11, 5, -0.2, 0, 7);
          ctx.fill();
          ctx.restore();
        }))
      );
    };
  const putA = (ctx, lane, m, x, y, k) => {
    const z = arrowSize * (k || 1);
    ctx.drawImage(arrow(lane, m), x - z / 2, y - z / 2, z, z);
  };
  const heart = (ctx, x, y, r, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x, y + r);
    ctx.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.9, y - r * 1.25, x, y - r * 0.4);
    ctx.bezierCurveTo(x + r * 0.9, y - r * 1.25, x + r * 1.7, y - r * 0.1, x, y + r);
    ctx.fill();
  };
  const pick85 = (ctx, state, t) => {
    const height = state.H,
      top = danceTitleTop(height),
      tops = danceChoiceTops(height);
    pill(ctx, state.title, 50, top, 6.4, pink, '#fff', 80);
    ctx.font = golfFont(3.5, 600);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText('How do you want to dance?', 50, tops[0] - 4.2);
    let pref = Saved.get('gn-dance-diff') || 'BEGINNER';
    [
      ['BEGINNER', 'One arrow at a time.|You can’t fail.', [1]],
      ['BASIC', 'More arrows, and|long ones to hold.', [0, 2, 3]],
    ].forEach(([d, a, ls], i) => {
      const h = tops[2],
        y = tops[i],
        on = d === pref;
      ctx.fillStyle = 'rgba(50,15,80,.28)';
      ctx.beginPath();
      ctx.roundRect(8, y + 1.6, 84, h, 7);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.roundRect(8, y, 84, h, 7);
      ctx.fill();
      if (on) {
        ctx.strokeStyle = pink;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      const count = ls.length,
        bx = 22;
      ls.forEach((l, k) =>
        putA(
          ctx,
          l,
          0,
          bx + (k - (count - 1) / 2) * 7.4,
          y + h / 2 + (count > 1 ? [2.6, -3.4, 2.6][k] : reducedMotion() ? 0 : Math.sin(t / 300) * 1.2),
          count > 1 ? 0.56 : 0.92,
        ),
      );
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.font = golfFont(6, 600);
      ctx.fillText(NM[d], 38, y + h * 0.3);
      ctx.font = golfFont(3.6, 500);
      ctx.fillStyle = '#5F6275';
      a.split('|').forEach((q, z) => ctx.fillText(q, 38, y + h * 0.6 + z * 4.6));
    });
  };
  const res85 = (ctx, state, t) => {
    const height = state.H,
      result = state.res,
      a = performance.now() - result.at,
      e = Math.min(1, a / 350),
      n = !result.clear ? 0 : result.pct >= 0.85 ? 3 : result.pct >= 0.6 ? 2 : 1,
      y = height * 0.1,
      h = 88;
    ctx.save();
    ctx.globalAlpha = e;
    ctx.fillStyle = 'rgba(50,15,80,.3)';
    ctx.beginPath();
    ctx.roundRect(9, y + 2, 82, h, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(9, y, 82, h, 8);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = result.clear ? pink : INK;
    ctx.font = golfFont(7.4, 600);
    ctx.fillText(
      !result.clear
        ? 'Song over'
        : result.fc
          ? 'Not one missed!'
          : n > 2
            ? 'What a dance!'
            : n > 1
              ? 'Nice moves!'
              : 'You did it!',
      50,
      y + 11,
      74,
    );
    ctx.fillStyle = '#5F6275';
    ctx.font = golfFont(3.2, 500);
    ctx.fillText(state.title + ' · ' + (NM[state.diff] || ''), 50, y + 18.6, 72);
    for (let k = 0; k < 3; k++) {
      const progress = Math.max(0, Math.min(1, (a - 450 - k * 260) / 240)),
        on = k < n,
        x = 50 + (k - 1) * 19,
        yy = y + 33 - (k === 1 ? 2.4 : 0),
        r = 8.4;
      ctx.save();
      ctx.translate(x, yy);
      const q = on ? progress * (1 + 0.3 * Math.sin(progress * Math.PI)) : 1;
      const sp = z => {
        ctx.beginPath();
        for (let j = 0; j < 10; j++) {
          const rr = (j % 2 ? r * 0.5 : r) * z,
            an = -Math.PI / 2 + (j * Math.PI) / 5;
          ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
        }
        ctx.closePath();
      };
      ctx.lineJoin = 'round';
      sp(1);
      ctx.fillStyle = '#EFE6F3';
      ctx.strokeStyle = '#EFE6F3';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fill();
      if (on && progress > 0) {
        sp(q);
        const gradient = ctx.createLinearGradient(0, -r, 0, r);
        gradient.addColorStop(0, '#FFE08A');
        gradient.addColorStop(1, '#FFB42E');
        ctx.fillStyle = gradient;
        ctx.strokeStyle = '#FFB42E';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.fill();
      }
      ctx.restore();
    }
    const judged = state.jc,
      rows = [
        ['Amazing', judged.MARVELOUS, gradeColors.MARVELOUS],
        ['Perfect', judged.PERFECT, gradeColors.PERFECT],
        ['Great', judged.GREAT, gradeColors.GREAT],
        ['Good', judged.GOOD, gradeColors.GOOD],
        ['Missed', judged.MISS, gradeColors.MISS],
        ['Longest combo', state.maxc, INK],
      ];
    rows.forEach(([k, v, cc], i) => {
      const x = i % 2 ? 53 : 16,
        yy = y + 50 + Math.floor(i / 2) * 8.4;
      ctx.fillStyle = '#F8F1F8';
      ctx.beginPath();
      ctx.roundRect(x, yy - 3.5, 31, 7, 3.5);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = cc;
      ctx.font = golfFont(3, 600);
      ctx.fillText(k, x + 3, yy + 0.2, 21);
      ctx.textAlign = 'right';
      ctx.fillStyle = INK;
      ctx.fillText(String(v), x + 28.4, yy + 0.2);
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = golfFont(6, 600);
    ctx.fillText(Math.round(state.score).toLocaleString() + ' points', 50, y + h - 8.4, 72);
    ctx.restore();
  };
  const D85 = (ctx, state, t) => {
    const height = state.H,
      ty = height - 31,
      sp = (height - 60) / 1.6,
      beat = state.t > 0 ? state.t / state.b : 0,
      bf = beat % 1,
      glow = state.t > 0 && !reducedMotion() ? Math.max(0, 1 - bf * 3.2) : 0,
      top = 30;
    scene(ctx, state, t, height, bf);
    if (state.pick) {
      drawDancer(ctx, state, t, Math.min(height * 0.36, 78), height * 0.965, 1);
      pick85(ctx, state, t);
      return;
    }
    if (state.res) {
      const h = Math.min(height - 10 - (height * 0.1 + 94), 70);
      if (h > 22) drawDancerPicture(ctx, state, t, h, height * 0.965, 1);
      res85(ctx, state, t);
      return;
    }
    // four see-through lanes
    for (let lane = 0; lane < 4; lane++) {
      const x = lane * 25 + 1.6,
        age = state.press && state.press[0] === lane ? state.t - state.press[1] : 9,
        on = state.held[lane] ? 1 : Math.max(0, 1 - age / 0.18),
        gradient = ctx.createLinearGradient(0, top, 0, ty + 14);
      gradient.addColorStop(0, 'rgba(70,30,130,.10)');
      gradient.addColorStop(1, 'rgba(70,30,130,.42)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, top, 21.8, ty + 15 - top, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.28)';
      ctx.lineWidth = 0.4;
      ctx.stroke();
      if (on > 0) {
        const gradient = ctx.createLinearGradient(0, ty + 12, 0, top + 20);
        gradient.addColorStop(0, laneColors[lane][0]);
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.save();
        ctx.globalAlpha = 0.6 * on;
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.restore();
      }
    }
    drawDancer(ctx, state, t, Math.min(66, ty - 72), ty - 19, 1);
    crowd(ctx, state, t, height, state.t > 0 ? (state.t / state.b) % 1 : 1);
    paper(ctx, state, height);
    // the word and the combo, behind the arrows so they never hide one
    if (state.lastG && state.t - state.lastG.t < 0.6) {
      const e = (state.t - state.lastG.t) / 0.6,
        z = reducedMotion() ? 1 : e < 0.12 ? 0.7 + e * 3 : 1.06 - Math.min(0.06, (e - 0.12) * 0.3),
        w = state.lastG.g;
      ctx.save();
      ctx.translate(50, 42);
      ctx.scale(z, z);
      ctx.globalAlpha = 1 - Math.max(0, e - 0.75) / 0.25;
      pill(
        ctx,
        WD[w],
        0,
        0,
        w === 'MISS' || w === 'GOOD' ? 5.2 : 6.6,
        w === 'MARVELOUS' ? '#fff' : gradeColors[w],
        w === 'MARVELOUS' ? pink : '#fff',
      );
      ctx.restore();
    }
    if (state.combo >= 4 && !(state.ms && state.t - state.ms.t < 1.2))
      pill(
        ctx,
        state.combo + ' in a row',
        50,
        53.4,
        state.lastG && state.t - state.lastG.t < 0.08 ? 4.1 : 3.7,
        '#fff',
        'rgba(80,35,150,.72)',
      );
    if (state.ms && state.t - state.ms.t < 1.2) {
      const e = (state.t - state.ms.t) / 1.2;
      ctx.save();
      ctx.globalAlpha = e > 0.8 ? (1 - e) / 0.2 : 1;
      const z = reducedMotion() ? 1 : 1 + 0.35 * Math.exp(-e * 14) * Math.cos(e * 30);
      ctx.translate(50, height * 0.36 + 4);
      ctx.scale(z, z);
      pill(ctx, state.ms.n + ' in a row!', 0, 0, 7.4, '#fff', pink);
      ctx.restore();
    }
    for (let lane = 0; lane < 4; lane++) {
      const x = lane * 25 + 12.5,
        pr = state.press && state.press[0] === lane && state.t - state.press[1] < 0.12;
      if (glow > 0) {
        ctx.globalAlpha = glow * 0.5;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, ty, 12.2, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      putA(ctx, lane, 1, x, ty, pr ? 0.9 : 1 + glow * 0.05);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, 100, height);
    ctx.clip();
    for (const note of state.notes) {
      if (!note.len) continue;
      const y0 = ty - (note.t - state.t) * sp,
        y1 = ty - (note.t + note.len - state.t) * sp;
      if (y0 < -14) break;
      if (y1 > ty + 2 || note.hs === 2) continue;
      const x = note.l * 25 + 12.5,
        bot = note.hs === 1 ? ty : y0,
        bad = note.hs === 3;
      if (y1 >= bot) continue;
      ctx.lineCap = 'round';
      ctx.strokeStyle = bad ? 'rgba(255,255,255,.4)' : '#fff';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(x, bot);
      ctx.lineTo(x, Math.min(bot, y1 + 3));
      ctx.stroke();
      ctx.strokeStyle = bad
        ? '#9599AC'
        : note.hs === 1 && !reducedMotion() && Math.floor(t / 90) % 2
          ? laneColors[note.l][0]
          : laneColors[note.l][1];
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    for (let i = state.notes.length - 1; i >= 0; i--) {
      const note = state.notes[i],
        y = note.len && note.hs === 1 ? ty : ty - (note.t - state.t) * sp;
      if (y > height + 14 || y < -14) continue;
      if (note.s === 1 && !(note.len && note.hs === 1)) continue;
      putA(ctx, note.l, note.s === 2 ? 2 : 0, note.l * 25 + 12.5, note.len && note.hs === 1 ? ty : y);
    }
    ctx.restore();
    for (const b of state.burst) {
      const e = (state.t - b.t) / 0.35,
        x = b.l * 25 + 12.5,
        q = 1 - (1 - e) * (1 - e);
      ctx.save();
      ctx.globalAlpha = 1 - e;
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.arc(x, ty, 9 + q * 4, 0, 7);
      ctx.fill();
      ctx.strokeStyle = laneColors[b.l][0];
      ctx.lineWidth = 2.4 * (1 - e) + 0.3;
      ctx.beginPath();
      ctx.arc(x, ty, 9 + q * 9, 0, 7);
      ctx.stroke();
      ctx.restore();
    }
    if (state.pt) {
      state.pt = state.pt.filter(p => state.t - p.t < 0.55);
      for (const p of state.pt) {
        const e = state.t - p.t,
          x = p.x + p.vx * e,
          y = ty + p.vy * e + 60 * e * e,
          l = Math.max(0, Math.min(3, Math.floor(p.x / 25)));
        ctx.globalAlpha = Math.max(0, 1 - e / 0.55);
        ctx.fillStyle = p.c === '#FFFFFF' ? '#fff' : laneColors[l][0];
        ctx.beginPath();
        ctx.arc(x, y, 1.3, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    for (const f of state.fj) {
      const e = (state.t - f.t) / 0.6;
      ctx.globalAlpha = 1 - e;
      pill(
        ctx,
        f.w === 'OK' ? 'Held!' : 'Too soon',
        f.l * 25 + 12.5,
        ty - 17 - e * 3,
        3.4,
        f.w === 'OK' ? laneColors[f.l][1] : '#5C6072',
        '#fff',
        18,
      );
      ctx.globalAlpha = 1;
    }
    // life bar and song line
    {
      const lv = Math.max(0, state.life) / 100,
        low = lv < 0.25 && state.t > 0;
      ctx.fillStyle = 'rgba(50,15,80,.3)';
      ctx.beginPath();
      ctx.roundRect(4, 16.2, 92, 6.4, 3.2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.roundRect(4, 15.6, 92, 6.4, 3.2);
      ctx.fill();
      ctx.fillStyle = '#F6E3EE';
      ctx.beginPath();
      ctx.roundRect(12.4, 17.1, 81.6, 3.4, 1.7);
      ctx.fill();
      const w = 81.6 * lv;
      if (w > 1) {
        const gradient = ctx.createLinearGradient(12.4, 0, 94, 0);
        gradient.addColorStop(0, '#FF8FC0');
        gradient.addColorStop(1, pink);
        ctx.fillStyle = low ? (!reducedMotion() && Math.floor(t / 220) % 2 ? '#FF8FA8' : '#E5335F') : gradient;
        ctx.beginPath();
        ctx.roundRect(12.4, 17.1, Math.max(3.4, w), 3.4, 1.7);
        ctx.fill();
      }
      heart(ctx, 8.2, 18.9, 1.9 * (low && !reducedMotion() ? 1 + 0.15 * Math.sin(t / 90) : 1), low ? '#E5335F' : pink);
      const progress = Math.max(0, Math.min(1, state.t / state.len));
      ctx.font = golfFont(3, 600);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(state.title, 5, 26, 58);
      ctx.fillStyle = 'rgba(255,255,255,.3)';
      ctx.beginPath();
      ctx.roundRect(66, 25.1, 29, 1.8, 0.9);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.roundRect(66, 25.1, Math.max(1.8, 29 * progress), 1.8, 0.9);
      ctx.fill();
      if (low) pill(ctx, 'Careful, keep dancing!', 50, 33.4, 3.3, '#fff', '#E5335F');
    }
    if (state.t < 0.4) {
      const w = state.t < -1.4 ? state.title : state.t < -0.2 ? 'Ready?' : 'Dance!',
        e = state.t < -1.4 ? 9 : (state.t + 1.4) % 1.2;
      ctx.save();
      ctx.translate(50, height * 0.36);
      const z = reducedMotion() ? 1 : 1 + Math.max(0, 0.25 - e);
      ctx.scale(z, z);
      pill(ctx, w, 0, 0, state.t < -1.4 ? 6.6 : 9, state.t < -0.2 ? pink : '#fff', state.t < -0.2 ? '#fff' : pink, 76);
      ctx.restore();
    }
  };
  D.draw = function (c, state, t) {
    c.save();
    try {
      D85(c, state, t);
    } catch (error) {
      console.error('dance85', error);
    }
    c.restore();
  };
}
