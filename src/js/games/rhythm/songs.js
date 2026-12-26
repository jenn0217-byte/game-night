/* Rhythm Rock: real songs with a band; your hits play the melody */
(() => {
  const R = ARC.rock,
    E = window.RKE;
  if (!R || !E) return;
  const BG = new Image();
  if ((window.GNART || {}).bg_rock) BG.src = GNART.bg_rock;
  const CO = ['#2BD94A', '#FF2E2E', '#FFD21F', '#2E7BFF', '#FF8A1F'],
    CD = ['#0E7A22', '#9A0A0A', '#A87F00', '#0A3E9A', '#A84800'];
  R.blurb = 'Real songs, full band. Hit the notes and you play the melody!';
  if (G.rock) G.rock.blurb = R.blurb;
  R.how =
    'A real song plays with a full band. Tap the colored fret as each note crosses the line and your guitar plays the tune. Miss and your guitar goes quiet. You both get the same song.';
  R.rules = [
    'Highest score wins',
    'A song plays. Tap the colored fret when its note reaches the line, and your guitar plays that note of the tune.',
    'PERFECT 300, GREAT 150, GOOD 50, times your multiplier.',
    'Every 10 notes in a row adds 1x, up to 4x. A miss drops it back.',
    'Miss too many and the crowd boos you off stage.',
  ];
  const muted = () => {
    try {
      return !!GN_SND.muted;
    } catch (_) {
      return false;
    }
  };
  const ac = () => {
    try {
      return window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
    } catch (_) {
      return null;
    }
  };
  const VOL = 0.62;
  R.init = function (S, seed) {
    const pk = (() => {
        try {
          const g = cur();
          return g && g.song != null && ARS && ARS.gid === g.id ? +g.song : null;
        } catch (_) {
          return null;
        }
      })(),
      song = E.SONGS[pk != null && E.SONGS[pk] ? pk : (seed >>> 0) % E.SONGS.length],
      P = E.build(song);
    S.song = song;
    S.P = P;
    S.notes = P.notes.map(n => Object.assign({}, n));
    S.len = P.len;
    S.bpm = 60 / P.spb0;
    S.combo = 0;
    S.t = -0.9;
    S.bi = -1;
    S.rockm = 60;
    S.ei = 0;
    S.A0 = null;
    S.first = P.notes[0].t;
    S.X = null;
    const A = ac();
    if (A) {
      try {
        if (A.state === 'suspended') A.resume();
      } catch (e) {
        report(e);
      }
      try {
        const X = E.mixer(A, null, P.spb0);
        X.B = E.bufs(A, P.keys, { drive: song.drive });
        X.m.gain.value = muted() ? 0 : VOL;
        S.mu = muted();
        S.X = X;
      } catch (_) {
        S.X = null;
      }
    }
    const iv = setInterval(() => {
      let live = false;
      try {
        live = ARS && ARS.S === S && !!document.getElementById('arccv');
      } catch (e) {
        report(e);
      }
      if (live && !S.over) return;
      clearInterval(iv);
      const X = S.X;
      if (!X) return;
      try {
        const t = X.ctx.currentTime,
          g = X.m.gain;
        g.cancelScheduledValues(t);
        g.setValueAtTime(g.value, t);
        g.linearRampToValueAtTime(0, t + (live && !S.failed ? 1.2 : 0.15));
      } catch (e) {
        report(e);
      }
      setTimeout(() => {
        try {
          X.m.disconnect();
        } catch (e) {
          report(e);
        }
      }, 2500);
    }, 150);
  };
  function clock(S, dt) {
    const X = S.X,
      A = X && X.ctx;
    if (!A || A.state !== 'running') {
      S.A0 = null;
      return;
    }
    const now = A.currentTime;
    if (S.A0 == null) {
      S.lat = Math.min(0.25, A.outputLatency || A.baseLatency || 0);
      S.A0 = now - S.t - S.lat;
      S.lastAt = now;
      return;
    }
    const gap = now - S.lastAt;
    if (gap > 0.25) S.A0 += gap - dt;
    S.lastAt = now;
    S.t = now - S.A0 - S.lat;
  }
  function sched(S) {
    const X = S.X;
    if (!X || S.A0 == null) return;
    const ev = S.P.ev,
      nowT = S.t + S.lat;
    while (S.ei < ev.length && ev[S.ei].t < nowT + 0.2) {
      const e = ev[S.ei++];
      if (e.t < nowT - 0.03) continue;
      if (e.dep != null) {
        const d = S.notes[e.dep];
        if (!d || d.s !== 1) continue;
      }
      try {
        E.evPlay(X, e, S.A0 + e.t);
      } catch (e) {
        report(e);
      }
    }
  }
  function lead(S, n) {
    const X = S.X;
    if (!X || S.A0 == null || muted()) {
      try {
        gnFx('note', { pitch: Math.pow(2, (n.m - 69) / 12), vol: 0.7 });
      } catch (e) {
        report(e);
      }
      return;
    }
    const A = X.ctx,
      when = Math.max(A.currentTime, S.A0 + n.t),
      dur = Math.max(0.12, S.A0 + n.t + n.d - when);
    try {
      E.play(X, 'L' + n.m, when, 0.85 * (S.song.lv || 1), 'ld', dur, 1);
    } catch (e) {
      report(e);
    }
  }
  function buzz(S) {
    const X = S.X;
    if (!X || muted()) {
      try {
        gnFx('clank', { vol: 0.2 });
      } catch (e) {
        report(e);
      }
      return;
    }
    try {
      E.play(X, 'buzz', X.ctx.currentTime, 0.45, 'gl', 0.2);
    } catch (e) {
      report(e);
    }
  }
  R.down = function (S, p) {
    let best = 0,
      bd = 99;
    for (let l = 0; l < 5; l++) {
      const [x] = this.geo(S, 0, l),
        d = Math.abs(p.x - x);
      if (d < bd) {
        bd = d;
        best = l;
      }
    }
    S.press = [best, S.t];
    if (S.t < S.first - 0.3) return;
    const s0 = S.score,
      n = rhJudge(S, best);
    if (n) {
      const m = this.mult(S);
      if (m > 1) S.score = s0 + Math.round(((S.score - s0) * m) / Math.min(2, 1 + S.combo / 20));
      S.rockm = Math.min(100, S.rockm + 4);
      S.flash = [best, S.t];
      lead(S, n);
    } else buzz(S);
  };
  R.__lead = lead;
  R.__buzz = buzz;
  R.step = function (S, dt) {
    clock(S, dt);
    sched(S);
    if (S.X) {
      const mu = muted();
      if (mu !== S.mu) {
        S.mu = mu;
        try {
          S.X.m.gain.setTargetAtTime(mu ? 0 : VOL, S.X.ctx.currentTime, 0.03);
        } catch (e) {
          report(e);
        }
      }
    }
    for (const n of S.notes) {
      if (n.s) continue;
      if (S.t - n.t > 0.22) {
        n.s = 2;
        S.combo = 0;
        S.bad = S.t;
      } else if (n.t > S.t) break;
    }
    for (const n of S.notes) {
      if (n.s === 2 && !n.m) {
        n.m = 1;
        S.rockm -= 3;
        S.lastG = { g: 'MISS', col: '#FF3B30', t: S.t };
      }
    }
    if (S.rockm <= 0 && S.t > 0 && !S.nofail) {
      S.rockm = 0;
      if (S.t > 25) {
        S.over = true;
        S.failed = 1;
        try {
          gnFx('thunk', { vol: 0.5 });
        } catch (e) {
          report(e);
        }
      }
    }
    if (S.t > S.len) S.over = true;
  };
  R.draw = function (c, S, t) {
    const H = S.H,
      look = 1.35;
    {
      /* the TV stage glow */ const g = c.createRadialGradient(50, 0, 0, 50, 0, Math.max(120, H * 0.95));
      g.addColorStop(0, '#5A189A');
      g.addColorStop(0.45, '#240046');
      g.addColorStop(1, '#10002B');
      c.fillStyle = g;
      c.fillRect(0, 0, 100, H);
      if (window.__wkRockBg) __wkRockBg(c, S);
    }
    /* highway */
    const tl = this.geo(S, 1, -0.62),
      tr = this.geo(S, 1, 4.62),
      bl = this.geo(S, -0.12, -0.62),
      br = this.geo(S, -0.12, 4.62);
    c.save();
    c.beginPath();
    c.moveTo(tl[0], tl[1]);
    c.lineTo(tr[0], tr[1]);
    c.lineTo(br[0], br[1]);
    c.lineTo(bl[0], bl[1]);
    c.closePath();
    const hg = c.createLinearGradient(0, tl[1], 0, bl[1]);
    hg.addColorStop(0, 'rgba(18,14,30,.2)');
    hg.addColorStop(0.25, 'rgba(22,18,36,.92)');
    hg.addColorStop(1, '#1A1626');
    c.fillStyle = hg;
    c.fill();
    c.clip();
    for (const bt of S.P.beats) {
      const u = (bt[0] - S.t) / look;
      if (u < -0.12) continue;
      if (u > 1) break;
      const k = bt[1] ? 0 : 1,
        a = this.geo(S, u, -0.62),
        b = this.geo(S, u, 4.62);
      c.strokeStyle = k % 4 === 0 ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.1)';
      c.lineWidth = k % 4 === 0 ? 0.5 : 0.3;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    }
    for (let l = 0; l < 5; l++) {
      const a = this.geo(S, 1, l),
        b = this.geo(S, -0.12, l);
      c.strokeStyle = 'rgba(210,210,230,.35)';
      c.lineWidth = 0.35;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    }
    c.restore();
    for (const s of [-0.62, 4.62]) {
      const a = this.geo(S, 1, s),
        b = this.geo(S, -0.12, s);
      const g = c.createLinearGradient(0, a[1], 0, b[1]);
      g.addColorStop(0, 'rgba(200,200,220,.2)');
      g.addColorStop(1, '#D9DCE8');
      c.strokeStyle = g;
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    }
    /* strum line + frets */
    const sl = this.geo(S, 0, -0.62),
      sr = this.geo(S, 0, 4.62);
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(sl[0], sl[1]);
    c.lineTo(sr[0], sr[1]);
    c.stroke();
    for (let l = 0; l < 5; l++) {
      const [x, y] = this.geo(S, 0, l),
        pr = S.press && S.press[0] === l && S.t - S.press[1] < 0.12,
        fl = S.flash && S.flash[0] === l && S.t - S.flash[1] < 0.16;
      const FR = window.__wkPic && __wkPic('wk_fret' + l);
      if (FR) {
        const u2 = 4.45;
        c.drawImage(FR, x - 1.85 * u2, y - 1.05 * u2 + (pr ? 0.35 : 0), 3.7 * u2, 2.1 * u2);
        if (pr) {
          c.fillStyle = CO[l];
          c.beginPath();
          c.ellipse(x, y + 0.35, 4.4, 2, 0, 0, 7);
          c.fill();
        }
      } else {
        c.fillStyle = 'rgba(0,0,0,.5)';
        c.beginPath();
        c.ellipse(x, y + 1.2, 7.6, 3.6, 0, 0, 7);
        c.fill();
        c.fillStyle = CD[l];
        c.beginPath();
        c.ellipse(x, y, 7.4, 3.5, 0, 0, 7);
        c.fill();
        c.fillStyle = pr ? CO[l] : '#1A1626';
        c.beginPath();
        c.ellipse(x, y - 0.3, 5.4, 2.4, 0, 0, 7);
        c.fill();
        c.strokeStyle = '#E8E8F0';
        c.lineWidth = 0.5;
        c.beginPath();
        c.ellipse(x, y, 7.4, 3.5, 0, 0, 7);
        c.stroke();
      }
      if (fl) {
        c.globalAlpha = 1 - (S.t - S.flash[1]) / 0.16;
        const g = c.createRadialGradient(x, y, 0, x, y, 12);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.4, CO[l]);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(x, y - 2, 12, 8, 0, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      }
    }
    /* gems */
    for (let i = S.notes.length - 1; i >= 0; i--) {
      const n = S.notes[i],
        u = (n.t - S.t) / look;
      if (u > 1 || u < -0.12 || n.s === 1) continue;
      const [x, y, w0] = this.geo(S, Math.max(-0.12, u), n.l),
        miss = n.s === 2,
        w = window.__wkRockBg ? w0 * 1.2 : w0;
      c.fillStyle = 'rgba(0,0,0,.45)';
      c.beginPath();
      c.ellipse(x, y + 1.1 * w, 6.6 * w, 3 * w, 0, 0, 7);
      c.fill();
      const GP = !miss && window.__wkPic && __wkPic('wk_gem' + n.l);
      if (GP) {
        const u2 = 4.75 * w;
        c.drawImage(GP, x - 1.5 * u2, y - 1.02 * u2, 3 * u2, 1.9 * u2);
        continue;
      }
      c.fillStyle = miss ? '#555' : CD[n.l];
      c.beginPath();
      c.ellipse(x, y + 0.5 * w, 6.6 * w, 3 * w, 0, 0, 7);
      c.fill();
      c.fillStyle = miss ? '#777' : CO[n.l];
      c.beginPath();
      c.ellipse(x, y, 6.6 * w, 3 * w, 0, 0, 7);
      c.fill();
      c.fillStyle = '#F4F4F8';
      c.beginPath();
      c.ellipse(x, y - 0.2 * w, 3.4 * w, 1.5 * w, 0, 0, 7);
      c.fill();
      c.fillStyle = '#2A2035';
      c.beginPath();
      c.ellipse(x, y - 0.1 * w, 1.6 * w, 0.7 * w, 0, 0, 7);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.6)';
      c.lineWidth = 0.3 * w;
      c.beginPath();
      c.ellipse(x, y, 6.6 * w, 3 * w, 0, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
    }
    if (window.__wkRockFx) __wkRockFx(c, S, R, CO, t);
    /* rock meter */
    const mx = 10.5,
      my = H * 0.42,
      mr = 6;
    c.fillStyle = 'rgba(10,8,20,.75)';
    c.beginPath();
    c.arc(mx, my, mr + 1.6, Math.PI, 0);
    c.fill();
    [
      ['#E0202E', Math.PI, Math.PI * 1.33],
      ['#FFD21F', Math.PI * 1.33, Math.PI * 1.66],
      ['#2BD94A', Math.PI * 1.66, Math.PI * 2],
    ].forEach(([col, a, b]) => {
      c.strokeStyle = col;
      c.lineWidth = 1.8;
      c.beginPath();
      c.arc(mx, my, mr, a, b);
      c.stroke();
    });
    const na = Math.PI + (Math.PI * Math.max(0, Math.min(100, S.rockm))) / 100;
    c.strokeStyle = '#fff';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(mx, my);
    c.lineTo(mx + Math.cos(na) * (mr + 0.5), my + Math.sin(na) * (mr + 0.5));
    c.stroke();
    /* multiplier */
    const m = this.mult(S),
      fx = 90,
      fy = H * 0.42;
    c.fillStyle = 'rgba(10,8,20,.75)';
    c.beginPath();
    c.arc(fx, fy, 6, 0, 7);
    c.fill();
    const prog = (S.combo % 10) / 10;
    c.strokeStyle = 'rgba(255,255,255,.2)';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(fx, fy, 5, 0, 7);
    c.stroke();
    c.strokeStyle = ['#fff', '#FF8A1F', '#2BD94A', '#C77DFF'][m - 1];
    c.beginPath();
    c.arc(fx, fy, 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (m === 4 ? 1 : prog));
    c.stroke();
    arcTxt(c, m + 'x', fx, fy + 0.2, 4.2, '#fff');
    if (S.lastG && S.t - S.lastG.t < 0.5) arcTxt(c, S.lastG.g, 50, H * 0.425, 5, S.lastG.col);
    if (S.combo >= 10 && S.combo % 10 < 3) arcTxt(c, S.combo + ' NOTE STREAK!', 50, H * 0.475, 4, '#FF9CC8');
  };
  const draw1 = R.draw;
  R.draw = function (c, S, t) {
    draw1.call(this, c, S, t);
    const H = S.H;
    if (S.t < S.first - 0.1) {
      const a = Math.max(0, Math.min(1, (S.first - 0.1 - S.t) / 0.35));
      c.globalAlpha = a;
      c.fillStyle = 'rgba(12,6,24,.72)';
      c.beginPath();
      if (c.roundRect) c.roundRect(8, H * 0.45, 84, H * 0.17, 4);
      else c.rect(8, H * 0.45, 84, H * 0.17);
      c.fill();
      arcTxt(c, 'NOW PLAYING', 50, H * 0.485, 3, '#FF9CC8');
      const ti = S.song.title;
      arcTxt(c, ti, 50, H * 0.53, Math.min(6, 80 / (ti.length * 0.56)), '#fff');
      arcTxt(c, S.song.by, 50, H * 0.575, 2.4, 'rgba(255,255,255,.75)');
      if (S.t >= 0 && S.t < S.P.intro) {
        const k = Math.floor(S.t / S.P.spb0) + 1,
          f = (S.t / S.P.spb0) % 1;
        arcTxt(c, k + '', 50, H * 0.7, 12 + 4 * (1 - f), '#fff');
      }
      c.globalAlpha = 1;
    }
  };
})();

/* Arrow Dance on the Rhythm Rock songs + song picker on both cards */
(() => {
  const E = window.RKE,
    RK = ARC.rock,
    D = ARC.dance;
  if (!E || !RK || !D) return;
  D.blurb = 'Real songs, full band. Hit the arrows on the beat and you dance the tune!';
  if (G.dance) G.dance.blurb = D.blurb;

  /* the Arrow Dance engine builds its chart in makeSong; __dnRK swaps in the chosen Rhythm Rock song */
  const pickIdx = S => {
    try {
      const g = cur();
      if (g && g.song != null && ARS && ARS.gid === g.id && E.SONGS[g.song]) return +g.song;
      if (g && g.type === 'dance' && g.seed != null) return (g.seed >>> 0) % E.SONGS.length;
    } catch (e) {
      report(e);
    }
    return Math.floor(S.rnd() * E.SONGS.length);
  };
  window.__dnRK = function (S) {
    try {
      const song = E.SONGS[pickIdx(S)],
        P = E.build(song),
        b = P.spb0;
      S.rk = { song, P };
      S.bpm = Math.round(60 / b);
      S.title = song.title;
      S.diff = 'BASIC';
      S.len = P.len + 0.5;
      S.b = b;
      S.ev = [];
      S.ei = 0;
      S.rkE = 0;
      S.notes = P.notes.map(n => {
        const ph = (n.t / b) % 1,
          q = ph < 0.08 || ph > 0.92 ? 4 : Math.abs(ph - 0.5) < 0.08 ? 8 : 16;
        return { t: n.t, l: Math.round((n.l * 3) / 4), m: n.m, d: n.d, q };
      });
      return true;
    } catch (_) {
      return false;
    }
  };
  const muted = () => {
    try {
      return !!GN_SND.muted;
    } catch (_) {
      return false;
    }
  };
  const s0 = D.step;
  D.step = function (S, dt) {
    s0.call(this, S, dt);
    const K = S.rk;
    if (!K || S.pick) return;
    const A = window.__gnAC;
    if (!S.X && A && S.A0 != null) {
      try {
        const X = E.mixer(A, null, K.P.spb0);
        X.B = E.bufs(A, K.P.keys, { drive: K.song.drive });
        X.m.gain.value = muted() ? 0 : 0.62;
        S.X = X;
        S.mu = muted();
        const iv = setInterval(() => {
          let live = false;
          try {
            live = ARS && ARS.S === S && !!document.getElementById('arccv') && !S.over;
          } catch (e) {
            report(e);
          }
          if (live && !S.res) return;
          clearInterval(iv);
          try {
            const t = X.ctx.currentTime,
              g = X.m.gain;
            g.cancelScheduledValues(t);
            g.setValueAtTime(g.value, t);
            g.linearRampToValueAtTime(0, t + 1.2);
          } catch (e) {
            report(e);
          }
          setTimeout(() => {
            try {
              X.m.disconnect();
            } catch (e) {
              report(e);
            }
          }, 2500);
        }, 150);
      } catch (_) {
        S.X = null;
      }
    }
    const X = S.X;
    if (!X || S.A0 == null) return;
    const mu = muted();
    if (mu !== S.mu) {
      S.mu = mu;
      try {
        X.m.gain.setTargetAtTime(mu ? 0 : 0.62, X.ctx.currentTime, 0.03);
      } catch (e) {
        report(e);
      }
    }
    const ev = K.P.ev;
    while (S.rkE < ev.length && ev[S.rkE].t < S.t + 0.2) {
      const e = ev[S.rkE++];
      if (e.t < S.t - 0.03) continue;
      if (e.dep != null) {
        let pv = null;
        for (const n of S.notes) {
          if (n.t > e.t + 1e-4) break;
          pv = n;
        }
        if (!pv || pv.s !== 1) continue;
      }
      try {
        E.evPlay(X, e, S.A0 + e.t);
      } catch (e) {
        report(e);
      }
    }
  };
  const d0 = D.down;
  D.down = function (S, p) {
    const was = S.pick;
    d0.call(this, S, p);
    const K = S.rk,
      X = S.X;
    if (!K || was || S.res) return;
    for (const n of S.notes) {
      if (n.t > S.t + 0.4) break;
      if (n.s === 1 && !n.pl && Math.abs(n.t - S.t) < 0.4) {
        n.pl = 1;
        if (X && !muted()) {
          const A = X.ctx,
            when = Math.max(A.currentTime, S.A0 + n.t),
            dur = Math.max(0.12, S.A0 + n.t + n.d - when);
          try {
            E.play(X, 'L' + n.m, when, 0.85 * (K.song.lv || 1), 'ld', dur, 1);
          } catch (e) {
            report(e);
          }
        }
      }
    }
  };
  /* song picker on the game card */
  const pick = (g, key) => {
    const r = g.res || {},
      played = Object.keys(r).length > 0,
      has = g.song != null && E.SONGS[g.song];
    if (g.status !== 'active')
      return has ? `<p class="achow rksong">Song: <b>${esc(E.SONGS[g.song].title)}</b></p>` : '';
    if (has || played) {
      const so = E.SONGS[has ? g.song : (g.seed >>> 0) % E.SONGS.length];
      return `<p class="achow rksong">Song: <b>${esc(so.title)}</b></p>`;
    }
    return `<div class="field rksong"><span class="lbl">Pick a song</span><div class="opts">${E.SONGS.map((so, i) => `<button class="opt" data-act="rk-song" data-i="${i}" aria-pressed="false">${esc(so.title)}</button>`).join('')}</div></div>`;
  };
  for (const key of ['rock', 'dance']) {
    const T = G[key];
    if (!T || T.__sp) continue;
    T.__sp = 1;
    const v0 = T.view;
    T.view = function (g) {
      const h = v0.call(this, g);
      if (ARS && ARS.gid === g.id && ARS.on) return h;
      const p = pick(g, key),
        i = h.indexOf(`<button class="btn arcplay"`);
      if (i >= 0) return h.slice(0, i) + p + h.slice(i);
      const j = h.indexOf('<div class="arcsc2">');
      return j >= 0 ? h.slice(0, j) + p + h.slice(j) : h;
    };
  }
  window.addEventListener(
    'click',
    async e => {
      const b = e.target && e.target.closest && e.target.closest('[data-act="rk-song"]');
      if (!b) return;
      e.stopPropagation();
      e.preventDefault();
      const g = cur();
      if (!g || (g.type !== 'rock' && g.type !== 'dance') || g.song != null) return;
      const i = +b.dataset.i;
      g.song = i;
      b.closest('.opts')
        .querySelectorAll('.opt')
        .forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      try {
        gnFx('pop');
      } catch (e) {
        report(e);
      }
      try {
        await store.update(g.id, { song: i });
      } catch (e) {
        report(e);
      }
      render();
    },
    true,
  );
})();
