/* Rhythm Rock: real songs with a band; your hits play the melody */
(() => {
  const rock = ARC.rock,
    rhythmEngine = window.RhythmEngine;
  if (!rock || !rhythmEngine) return;
  const image = new Image();
  if ((window.GameArt || {}).bg_rock) image.src = GameArt.bg_rock;
  const laneColors = ['#2BD94A', '#FF2E2E', '#FFD21F', '#2E7BFF', '#FF8A1F'],
    GEM_DARK_COLORS = ['#0E7A22', '#9A0A0A', '#A87F00', '#0A3E9A', '#A84800'];
  rock.how =
    'A real song plays with a full band. Tap the colored fret as each note crosses the line and your guitar plays the tune. Miss and your guitar goes quiet. You both get the same song.';
  rock.rules = [
    'Highest score wins',
    'A song plays. Tap the colored fret when its note reaches the line, and your guitar plays that note of the tune.',
    'PERFECT 300, GREAT 150, GOOD 50, times your multiplier.',
    'Every 10 notes in a row adds 1x, up to 4x. A miss drops it back.',
    'Miss too many and the crowd boos you off stage.',
  ];
  const muted = () => SoundState.muted;
  const audio = () => {
    try {
      return sharedAudio();
    } catch (_) {
      return null;
    }
  };
  const VOL = 0.62;
  rock.initSong = function (state, seed) {
    const pk = (() => {
        try {
          const game = cur();
          return game && game.song != null && ARS && ARS.gid === game.id ? +game.song : null;
        } catch (_) {
          return null;
        }
      })(),
      song = rhythmEngine.SONGS[pk != null && rhythmEngine.SONGS[pk] ? pk : (seed >>> 0) % rhythmEngine.SONGS.length],
      built = rhythmEngine.build(song);
    state.song = song;
    state.P = built;
    state.notes = built.notes.map(note => Object.assign({}, note));
    state.len = built.len;
    state.bpm = 60 / built.spb0;
    state.combo = 0;
    state.t = -0.9;
    state.bi = -1;
    state.rockm = 60;
    state.ei = 0;
    state.A0 = null;
    state.first = built.notes[0].t;
    state.X = null;
    const audioNow = audio();
    if (audioNow) {
      attempt(() => {
        if (audioNow.state !== 'running') audioNow.resume();
      });
      try {
        const X = rhythmEngine.mixer(audioNow, null, built.spb0);
        X.B = rhythmEngine.bufs(audioNow, built.keys, { drive: song.drive });
        X.m.gain.value = muted() ? 0 : VOL;
        state.mu = muted();
        state.X = X;
      } catch (_) {
        state.X = null;
      }
    }
    const timer = setInterval(() => {
      let live = ARS && ARS.S === state && !!document.getElementById('arccv');
      if (live && !state.over) return;
      clearInterval(timer);
      const X = state.X;
      if (!X) return;
      attempt(() => {
        const t = X.ctx.currentTime,
          gain = X.m.gain;
        gain.cancelScheduledValues(t);
        gain.setValueAtTime(gain.value, t);
        gain.linearRampToValueAtTime(0, t + (live && !state.failed ? 1.2 : 0.15));
      });
      setTimeout(() => {
        X.m.disconnect();
      }, 2500);
    }, 150);
  };
  function clock(state, dt) {
    const X = state.X,
      ctx = X && X.ctx;
    if (!ctx || ctx.state !== 'running') {
      state.A0 = null;
      return;
    }
    const now = ctx.currentTime;
    if (state.A0 == null) {
      state.lat = Math.min(0.25, ctx.outputLatency || ctx.baseLatency || 0);
      state.A0 = now - state.t - state.lat;
      state.lastAt = now;
      return;
    }
    const gap = now - state.lastAt;
    if (gap > 0.25) state.A0 += gap - dt;
    state.lastAt = now;
    state.t = now - state.A0 - state.lat;
  }
  function sched(state) {
    const X = state.X;
    if (!X || state.A0 == null) return;
    const events = state.P.ev,
      nowT = state.t + state.lat;
    while (state.ei < events.length && events[state.ei].t < nowT + 0.2) {
      const event = events[state.ei++];
      if (event.t < nowT - 0.03) continue;
      if (event.dep != null) {
        const note = state.notes[event.dep];
        if (!note || note.s !== 1) continue;
      }
      attempt(() => rhythmEngine.evPlay(X, event, state.A0 + event.t));
    }
  }
  function lead(state, n) {
    const X = state.X;
    if (!X || state.A0 == null || muted()) {
      attempt(() => playEffect('note', { pitch: Math.pow(2, (n.m - 69) / 12), vol: 0.7 }));
      return;
    }
    const ctx = X.ctx,
      when = Math.max(ctx.currentTime, state.A0 + n.t),
      dur = Math.max(0.12, state.A0 + n.t + n.d - when);
    attempt(() => rhythmEngine.play(X, 'L' + n.m, when, 0.85 * (state.song.lv || 1), 'ld', dur, 1));
  }
  function buzz(state) {
    const X = state.X;
    if (!X || muted()) {
      playEffect('clank', { vol: 0.2 });
      return;
    }
    attempt(() => rhythmEngine.play(X, 'buzz', X.ctx.currentTime, 0.45, 'gl', 0.2));
  }
  rock.tapFret = function (state, p) {
    let best = 0,
      nearest = 99;
    for (let lane = 0; lane < 5; lane++) {
      const [x] = this.geo(state, 0, lane),
        d = Math.abs(p.x - x);
      if (d < nearest) {
        nearest = d;
        best = lane;
      }
    }
    state.press = [best, state.t];
    if (state.t < state.first - 0.3) return;
    const score = state.score,
      n = judgeNote(state, best);
    if (n) {
      const m = this.mult(state);
      if (m > 1) state.score = score + Math.round(((state.score - score) * m) / Math.min(2, 1 + state.combo / 20));
      state.rockm = Math.min(100, state.rockm + 4);
      state.flash = [best, state.t];
      lead(state, n);
    } else buzz(state);
  };
  rock.lead = lead;
  rock.buzz = buzz;
  rock.stepSong = function (state, dt) {
    clock(state, dt);
    sched(state);
    if (state.X) {
      const mu = muted();
      if (mu !== state.mu) {
        state.mu = mu;
        attempt(() => state.X.m.gain.setTargetAtTime(mu ? 0 : VOL, state.X.ctx.currentTime, 0.03));
      }
    }
    for (const note of state.notes) {
      if (note.s) continue;
      if (state.t - note.t > 0.22) {
        note.s = 2;
        state.combo = 0;
        state.bad = state.t;
      } else if (note.t > state.t) break;
    }
    for (const note of state.notes) {
      if (note.s === 2 && !note.m) {
        note.m = 1;
        state.rockm -= 3;
        state.lastG = { g: 'MISS', col: '#FF3B30', t: state.t };
      }
    }
    if (state.rockm <= 0 && state.t > 0 && !state.nofail) {
      state.rockm = 0;
      if (state.t > 25) {
        state.over = true;
        state.failed = 1;
        playEffect('thunk', { vol: 0.5 });
      }
    }
    if (state.t > state.len) state.over = true;
  };
  rock.drawStage = function (ctx, state, t) {
    const height = state.H,
      look = 1.35;
    {
      // the TV stage glow
      const gradient = ctx.createRadialGradient(50, 0, 0, 50, 0, Math.max(120, height * 0.95));
      gradient.addColorStop(0, '#5A189A');
      gradient.addColorStop(0.45, '#240046');
      gradient.addColorStop(1, '#10002B');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, height);
      if (window.rockStageLights) rockStageLights(ctx, state);
    }
    /* highway */
    const tl = this.geo(state, 1, -0.62),
      tr = this.geo(state, 1, 4.62),
      bl = this.geo(state, -0.12, -0.62),
      br = this.geo(state, -0.12, 4.62);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tl[0], tl[1]);
    ctx.lineTo(tr[0], tr[1]);
    ctx.lineTo(br[0], br[1]);
    ctx.lineTo(bl[0], bl[1]);
    ctx.closePath();
    const gradient = ctx.createLinearGradient(0, tl[1], 0, bl[1]);
    gradient.addColorStop(0, 'rgba(18,14,30,.2)');
    gradient.addColorStop(0.25, 'rgba(22,18,36,.92)');
    gradient.addColorStop(1, '#1A1626');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.clip();
    for (const beat of state.P.beats) {
      const u = (beat[0] - state.t) / look;
      if (u < -0.12) continue;
      if (u > 1) break;
      const k = beat[1] ? 0 : 1,
        a = this.geo(state, u, -0.62),
        b = this.geo(state, u, 4.62);
      ctx.strokeStyle = k % 4 === 0 ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.1)';
      ctx.lineWidth = k % 4 === 0 ? 0.5 : 0.3;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    for (let lane = 0; lane < 5; lane++) {
      const a = this.geo(state, 1, lane),
        b = this.geo(state, -0.12, lane);
      ctx.strokeStyle = 'rgba(210,210,230,.35)';
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    ctx.restore();
    for (const s of [-0.62, 4.62]) {
      const a = this.geo(state, 1, s),
        b = this.geo(state, -0.12, s);
      const gradient = ctx.createLinearGradient(0, a[1], 0, b[1]);
      gradient.addColorStop(0, 'rgba(200,200,220,.2)');
      gradient.addColorStop(1, '#D9DCE8');
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    /* strum line + frets */
    const sl = this.geo(state, 0, -0.62),
      sr = this.geo(state, 0, 4.62);
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(sl[0], sl[1]);
    ctx.lineTo(sr[0], sr[1]);
    ctx.stroke();
    for (let lane = 0; lane < 5; lane++) {
      const [x, y] = this.geo(state, 0, lane),
        pr = state.press && state.press[0] === lane && state.t - state.press[1] < 0.12,
        fl = state.flash && state.flash[0] === lane && state.t - state.flash[1] < 0.16;
      const FR = window.arcadePicture && arcadePicture('wk_fret' + lane);
      if (FR) {
        const u2 = 4.45;
        ctx.drawImage(FR, x - 1.85 * u2, y - 1.05 * u2 + (pr ? 0.35 : 0), 3.7 * u2, 2.1 * u2);
        if (pr) {
          ctx.fillStyle = laneColors[lane];
          ctx.beginPath();
          ctx.ellipse(x, y + 0.35, 4.4, 2, 0, 0, 7);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(0,0,0,.5)';
        ctx.beginPath();
        ctx.ellipse(x, y + 1.2, 7.6, 3.6, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = GEM_DARK_COLORS[lane];
        ctx.beginPath();
        ctx.ellipse(x, y, 7.4, 3.5, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = pr ? laneColors[lane] : '#1A1626';
        ctx.beginPath();
        ctx.ellipse(x, y - 0.3, 5.4, 2.4, 0, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#E8E8F0';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.ellipse(x, y, 7.4, 3.5, 0, 0, 7);
        ctx.stroke();
      }
      if (HAS_KEYS) arcadeText(ctx, 'ASDFG'[lane], x, y + 7.5, 4, '#FFFFFF');
      if (fl) {
        ctx.globalAlpha = 1 - (state.t - state.flash[1]) / 0.16;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 12);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.4, laneColors[lane]);
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(x, y - 2, 12, 8, 0, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    // until the first press: what the five colors are for
    if (!state.press)
      arcadeText(
        ctx,
        handWords('Tap a color as its note lands on it', 'Press the letter as its note lands'),
        50,
        height - 9,
        4,
        '#FFFFFF',
      );
    /* gems */
    for (let i = state.notes.length - 1; i >= 0; i--) {
      const note = state.notes[i],
        u = (note.t - state.t) / look;
      if (u > 1 || u < -0.12 || note.s === 1) continue;
      const [x, y, w0] = this.geo(state, Math.max(-0.12, u), note.l),
        miss = note.s === 2,
        w = window.rockStageLights ? w0 * 1.2 : w0;
      ctx.fillStyle = 'rgba(0,0,0,.45)';
      ctx.beginPath();
      ctx.ellipse(x, y + 1.1 * w, 6.6 * w, 3 * w, 0, 0, 7);
      ctx.fill();
      const GP = !miss && window.arcadePicture && arcadePicture('wk_gem' + note.l);
      if (GP) {
        const u2 = 4.75 * w;
        ctx.drawImage(GP, x - 1.5 * u2, y - 1.02 * u2, 3 * u2, 1.9 * u2);
        continue;
      }
      ctx.fillStyle = miss ? '#555' : GEM_DARK_COLORS[note.l];
      ctx.beginPath();
      ctx.ellipse(x, y + 0.5 * w, 6.6 * w, 3 * w, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = miss ? '#777' : laneColors[note.l];
      ctx.beginPath();
      ctx.ellipse(x, y, 6.6 * w, 3 * w, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#F4F4F8';
      ctx.beginPath();
      ctx.ellipse(x, y - 0.2 * w, 3.4 * w, 1.5 * w, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#2A2035';
      ctx.beginPath();
      ctx.ellipse(x, y - 0.1 * w, 1.6 * w, 0.7 * w, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 0.3 * w;
      ctx.beginPath();
      ctx.ellipse(x, y, 6.6 * w, 3 * w, 0, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    if (window.rockStageEffects) rockStageEffects(ctx, state, rock, laneColors, t);
    /* rock meter */
    const mx = 10.5,
      my = height * 0.42,
      mr = 6;
    ctx.fillStyle = 'rgba(10,8,20,.75)';
    ctx.beginPath();
    ctx.arc(mx, my, mr + 1.6, Math.PI, 0);
    ctx.fill();
    [
      ['#E0202E', Math.PI, Math.PI * 1.33],
      ['#FFD21F', Math.PI * 1.33, Math.PI * 1.66],
      ['#2BD94A', Math.PI * 1.66, Math.PI * 2],
    ].forEach(([col, a, b]) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(mx, my, mr, a, b);
      ctx.stroke();
    });
    const na = Math.PI + (Math.PI * Math.max(0, Math.min(100, state.rockm))) / 100;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + Math.cos(na) * (mr + 0.5), my + Math.sin(na) * (mr + 0.5));
    ctx.stroke();
    /* multiplier */
    const m = this.mult(state),
      fx = 90,
      fy = height * 0.42;
    ctx.fillStyle = 'rgba(10,8,20,.75)';
    ctx.beginPath();
    ctx.arc(fx, fy, 6, 0, 7);
    ctx.fill();
    const prog = (state.combo % 10) / 10;
    ctx.strokeStyle = 'rgba(255,255,255,.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(fx, fy, 5, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = ['#fff', '#FF8A1F', '#2BD94A', '#C77DFF'][m - 1];
    ctx.beginPath();
    ctx.arc(fx, fy, 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (m === 4 ? 1 : prog));
    ctx.stroke();
    arcadeText(ctx, m + 'x', fx, fy + 0.2, 4.2, '#fff');
    if (state.lastG && state.t - state.lastG.t < 0.5)
      arcadeText(ctx, state.lastG.g, 50, height * 0.425, 5, state.lastG.col);
    if (state.combo >= 10 && state.combo % 10 < 3)
      arcadeText(ctx, state.combo + ' NOTE STREAK!', 50, height * 0.475, 4, '#FF9CC8');
  };

  rock.draw = function (ctx, state, t) {
    rock.drawStage(ctx, state, t);
    const height = state.H;
    if (state.t < state.first - 0.1) {
      const progress = Math.max(0, Math.min(1, (state.first - 0.1 - state.t) / 0.35));
      ctx.globalAlpha = progress;
      ctx.fillStyle = 'rgba(12,6,24,.72)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(8, height * 0.45, 84, height * 0.17, 4);
      else ctx.rect(8, height * 0.45, 84, height * 0.17);
      ctx.fill();
      arcadeText(ctx, 'NOW PLAYING', 50, height * 0.485, 3, '#FF9CC8');
      const title = state.song.title;
      arcadeText(ctx, title, 50, height * 0.53, Math.min(6, 80 / (title.length * 0.56)), '#fff');
      arcadeText(ctx, state.song.by, 50, height * 0.575, 2.4, 'rgba(255,255,255,.75)');
      if (state.t >= 0 && state.t < state.P.intro) {
        const k = Math.floor(state.t / state.P.spb0) + 1,
          f = (state.t / state.P.spb0) % 1;
        arcadeText(ctx, k + '', 50, height * 0.7, 12 + 4 * (1 - f), '#fff');
      }
      ctx.globalAlpha = 1;
    }
  };
})();

/* Arrow Dance on the Rhythm Rock songs + song picker on both cards */
(() => {
  const rhythmEngine = window.RhythmEngine,
    rock = ARC.rock,
    dance = ARC.dance;
  if (!rhythmEngine || !rock || !dance) return;

  /* the Arrow Dance engine builds its chart in makeSong; drawBandRow swaps in the chosen Rhythm Rock song */
  const pickIndex = state => {
    try {
      const game = cur();
      if (game && game.song != null && ARS && ARS.gid === game.id && rhythmEngine.SONGS[game.song]) return +game.song;
      if (game && game.type === 'dance' && game.seed != null) return (game.seed >>> 0) % rhythmEngine.SONGS.length;
    } catch (error) {
      report(error);
    }
    return Math.floor(state.rnd() * rhythmEngine.SONGS.length);
  };
  window.drawBandRow = function (state) {
    try {
      const song = rhythmEngine.SONGS[pickIndex(state)],
        built = rhythmEngine.build(song),
        b = built.spb0;
      state.rk = { song, P: built };
      state.bpm = Math.round(60 / b);
      state.title = song.title;
      state.diff = 'BASIC';
      state.len = built.len + 0.5;
      state.b = b;
      state.ev = [];
      state.ei = 0;
      state.rkE = 0;
      state.notes = built.notes.map(note => {
        const ph = (note.t / b) % 1,
          q = ph < 0.08 || ph > 0.92 ? 4 : Math.abs(ph - 0.5) < 0.08 ? 8 : 16;
        return { t: note.t, l: Math.round((note.l * 3) / 4), m: note.m, d: note.d, q };
      });
      return true;
    } catch (_) {
      return false;
    }
  };
  const muted = () => SoundState.muted;

  dance.stepMelody = function (state, dt) {
    dance.stepArrows(state, dt);
    const rock = state.rk;
    if (!rock || state.pick) return;
    const context = SoundState.context;
    if (!state.X && context && state.A0 != null) {
      try {
        const X = rhythmEngine.mixer(context, null, rock.P.spb0);
        X.B = rhythmEngine.bufs(context, rock.P.keys, { drive: rock.song.drive });
        X.m.gain.value = muted() ? 0 : 0.62;
        state.X = X;
        state.mu = muted();
        const timer = setInterval(() => {
          let live = false;
          attempt(() => (live = ARS && ARS.S === state && !!document.getElementById('arccv') && !state.over));
          if (live && !state.res) return;
          clearInterval(timer);
          attempt(() => {
            const t = X.ctx.currentTime,
              gain = X.m.gain;
            gain.cancelScheduledValues(t);
            gain.setValueAtTime(gain.value, t);
            gain.linearRampToValueAtTime(0, t + 1.2);
          });
          setTimeout(() => {
            X.m.disconnect();
          }, 2500);
        }, 150);
      } catch (_) {
        state.X = null;
      }
    }
    const X = state.X;
    if (!X || state.A0 == null) return;
    const mu = muted();
    if (mu !== state.mu) {
      state.mu = mu;
      attempt(() => X.m.gain.setTargetAtTime(mu ? 0 : 0.62, X.ctx.currentTime, 0.03));
    }
    const events = rock.P.ev;
    while (state.rkE < events.length && events[state.rkE].t < state.t + 0.2) {
      const event = events[state.rkE++];
      if (event.t < state.t - 0.03) continue;
      if (event.dep != null) {
        let pv = null;
        for (const note of state.notes) {
          if (note.t > event.t + 1e-4) break;
          pv = note;
        }
        if (!pv || pv.s !== 1) continue;
      }
      attempt(() => rhythmEngine.evPlay(X, event, state.A0 + event.t));
    }
  };

  dance.tapMelody = function (state, p) {
    const was = state.pick;
    dance.tapLane(state, p);
    const rock = state.rk,
      X = state.X;
    if (!rock || was || state.res) return;
    for (const note of state.notes) {
      if (note.t > state.t + 0.4) break;
      if (note.s === 1 && !note.pl && Math.abs(note.t - state.t) < 0.4) {
        note.pl = 1;
        if (X && !muted()) {
          const ctx = X.ctx,
            when = Math.max(ctx.currentTime, state.A0 + note.t),
            dur = Math.max(0.12, state.A0 + note.t + note.d - when);
          attempt(() => rhythmEngine.play(X, 'L' + note.m, when, 0.85 * (rock.song.lv || 1), 'ld', dur, 1));
        }
      }
    }
  };
  /* song picker on the game card */
  const pick = (game, key) => {
    const result = game.res || {},
      played = Object.keys(result).length > 0,
      has = game.song != null && rhythmEngine.SONGS[game.song];
    if (game.status !== 'active')
      return has ? `<p class="achow rksong">Song: <b>${esc(rhythmEngine.SONGS[game.song].title)}</b></p>` : '';
    if (has || played) {
      const so = rhythmEngine.SONGS[has ? game.song : (game.seed >>> 0) % rhythmEngine.SONGS.length];
      return `<p class="achow rksong">Song: <b>${esc(so.title)}</b></p>`;
    }
    return `<div class="field rksong"><span class="lbl">Pick a song</span><div class="opts">${rhythmEngine
      .songOrder()
      .map(
        i =>
          `<button class="opt" data-act="rk-song" data-i="${i}" aria-pressed="false">${esc(rhythmEngine.SONGS[i].title)}</button>`,
      )
      .join('')}</div></div>`;
  };
  for (const key of ['rock', 'dance']) {
    const T = G[key];
    if (!T || T.isSplit) continue;
    T.isSplit = 1;

    addStep(T, 'view', (next, game) => {
      const h = next(game);
      if (ARS && ARS.gid === game.id && ARS.on) return h;
      const p = pick(game, key),
        i = h.indexOf(`<button class="btn arcplay"`);
      if (i >= 0) return h.slice(0, i) + p + h.slice(i);
      const j = h.indexOf('<div class="arcsc2">');
      return j >= 0 ? h.slice(0, j) + p + h.slice(j) : h;
    });
  }
  window.addEventListener(
    'click',
    async event => {
      const button = event.target && event.target.closest && event.target.closest('[data-act="rk-song"]');
      if (!button) return;
      event.stopPropagation();
      event.preventDefault();
      const game = cur();
      if (!game || (game.type !== 'rock' && game.type !== 'dance') || game.song != null) return;
      const i = +button.dataset.i;
      game.song = i;
      button
        .closest('.opts')
        .querySelectorAll('.opt')
        .forEach(x => x.setAttribute('aria-pressed', String(x === button)));
      playEffect('pop');
      try {
        await store.update(game.id, { song: i });
      } catch (error) {
        report(error);
      }
      render();
    },
    true,
  );
})();
