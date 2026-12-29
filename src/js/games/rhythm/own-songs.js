/*
 * Rhythm Rock + Arrow Dance: "Use my own song" v2. The file stays on the phone (kept in this phone's
 * own song list); only the note pattern is saved with the game
 */
(() => {
  const E = window.RhythmEngine,
    KEYS = ['rock', 'dance'].filter(k => G[k] && ARC[k]);
  if (!KEYS.length) return;
  const OWN = { gid: null, buf: null, name: '' };

  const analyze = (b, p) => window.rkAnalyze(b, p);
  /* my songs: a list kept on this phone only (IndexedDB), never uploaded */
  const LIB = (() => {
    let dbp = null;
    const open = () =>
      dbp ||
      (dbp = new Promise((res, rej) => {
        try {
          const r = indexedDB.open('gn-mysongs', 1);
          r.onupgradeneeded = () => {
            const d = r.result;
            if (!d.objectStoreNames.contains('songs')) d.createObjectStore('songs', { keyPath: 'id' });
          };
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        } catch (e) {
          rej(e);
        }
      }));
    const tx = (mode, fn) =>
      open().then(
        d =>
          new Promise((res, rej) => {
            const t = d.transaction('songs', mode),
              s = t.objectStore('songs');
            let out;
            const q = fn(s);
            if (q)
              q.onsuccess = () => {
                out = q.result;
              };
            t.oncomplete = () => res(out);
            t.onerror = () => rej(t.error);
            t.onabort = () => rej(t.error);
          }),
      );
    return {
      all: () =>
        tx('readonly', s => s.getAll())
          .then(a => (a || []).sort((x, y) => (y.used || 0) - (x.used || 0)))
          .catch(() => []),
      get: id => tx('readonly', s => s.get(id)).catch(() => null),
      put: r => tx('readwrite', s => s.put(r)),
      del: id => tx('readwrite', s => s.delete(id)),
      match: (name, d) =>
        LIB.all().then(
          a => a.find(r => r.name === name && Math.abs(r.d - d) < 2.5) || a.find(r => Math.abs(r.d - d) < 0.35),
        ),
    };
  })();

  const keepSafe = () => {
    attempt(() => navigator.storage?.persist?.());
  };
  /* helpers */
  const pack = n => n.map(x => x.t.toFixed(2) + ',' + x.l + (x.q && x.q !== 16 ? ',' + x.q : '')).join(';');
  const unpack = s =>
    String(s || '')
      .split(';')
      .filter(Boolean)
      .map(p => {
        const [t, l, q] = p.split(',');
        return { t: +t, l: +l, q: q ? +q : 16 };
      });
  const AC = () => {
    const A = sharedAudio();
    attempt(() => {
      if (A.state !== 'running') A.resume();
    });
    return A;
  };
  function decode(blob) {
    return new Promise((res, rej) => {
      const A = AC();
      const go = ab => {
        try {
          const p = A.decodeAudioData(ab, res, () => rej(new Error('decode')));
          if (p && p.catch) p.catch(() => rej(new Error('decode')));
        } catch (e) {
          rej(e);
        }
      };
      if (blob.arrayBuffer) blob.arrayBuffer().then(go, () => rej(new Error('read')));
      else {
        const fr = new FileReader();
        fr.onerror = () => rej(new Error('read'));
        fr.onload = () => go(fr.result);
        fr.readAsArrayBuffer(blob);
      }
    });
  }
  const cleanName = f =>
    String(f.name || 'My song')
      .replace(/\.[a-z0-9]{2,4}$/i, '')
      .replace(/[_]+/g, ' ')
      .trim()
      .slice(0, 40) || 'My song';
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  function busy(on, txt) {
    let el = document.getElementById('rkbusy');
    if (!on) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'rkbusy';
      el.style.cssText =
        'position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;background:rgba(20,4,12,.72);color:#fff;font:800 17px/1.35 system-ui,sans-serif;text-align:center;padding:24px';
      document.body.appendChild(el);
    }
    el.innerHTML = `<div><div style="font-size:42px;margin-bottom:10px">🎸</div>${txt}</div>`;
  }
  const okGame = g => g && KEYS.includes(g.type);
  async function chartFor(rec, buf) {
    if (rec.chart && rec.chart.v >= 2) return rec.chart;
    busy(1, 'Finding the beat…');
    const r = await analyze(buf, p => busy(1, `Finding the beat… ${Math.round(p * 100)}%`));
    if (r.notes.length < 12) throw new Error('beat');
    rec.chart = { v: r.v || 2, len: r.dur, bpm: r.bpm, t0: r.t0, n: pack(r.notes) };
    try {
      await LIB.put(rec);
    } catch (e) {
      report(e);
    }
    return rec.chart;
  }
  async function useRec(rec, g) {
    /* start this game with a song from my list */
    busy(1, 'Getting your song ready…');
    let buf;
    try {
      buf = await decode(rec.file);
    } catch (_) {
      busy(0);
      toast("That song won't open any more. Remove it and add it again.");
      return;
    }
    let c;
    try {
      c = await chartFor(rec, buf);
    } catch (_) {
      busy(0);
      toast('Could not find a clear beat in that song. Try one with drums.');
      return;
    }
    const own = { name: rec.name, d: rec.d, len: c.len, bpm: c.bpm, t0: c.t0, n: c.n, v: c.v, by: me };
    try {
      await store.update(g.id, { own });
    } catch (_) {
      busy(0);
      toast('Could not save. Try again.');
      return;
    }
    rec.used = Date.now();
    LIB.put(rec).catch(() => {});
    OWN.gid = g.id;
    OWN.buf = buf;
    OWN.name = own.name;
    busy(0);
    closeSheet();
    toast('Song ready!');
    render();
  }
  async function onFile(inp) {
    const file = inp.files && inp.files[0];
    inp.value = '';
    const g = cur();
    if (!file || !okGame(g)) return;
    if (file.size > 60 * 1024 * 1024) {
      toast('That file is too big (60 MB max).');
      return;
    }
    busy(1, 'Listening to your song…');
    let buf;
    try {
      buf = await decode(file);
    } catch (_) {
      busy(0);
      toast("That file won't open. Try an MP3 or M4A saved in Files.");
      return;
    }
    if (buf.duration < 20) {
      busy(0);
      toast('That song is too short. Pick one at least 20 seconds long.');
      return;
    }
    if (g.own) {
      /* the other player's song: load the same one, keep it in my list with the game's notes */
      if (Math.abs(buf.duration - g.own.d) > 2.5) {
        busy(0);
        toast(`That's a different song. Load "${g.own.name}".`);
        return;
      }
      const rec = {
        id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: g.own.name,
        d: buf.duration,
        size: file.size,
        added: Date.now(),
        used: Date.now(),
        file,
        chart: g.own.v >= 2 ? { v: g.own.v, len: g.own.len, bpm: g.own.bpm, t0: g.own.t0, n: g.own.n } : null,
      };
      LIB.put(rec)
        .then(keepSafe)
        .catch(() => {});
      OWN.gid = g.id;
      OWN.buf = buf;
      OWN.name = g.own.name;
      busy(0);
      render();
      return;
    }
    const old = await LIB.match(cleanName(file), buf.duration).catch(() => null);
    const rec = old || {
      id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: cleanName(file),
      d: buf.duration,
      size: file.size,
      added: Date.now(),
      file,
      chart: null,
    };
    if (!old) {
      try {
        await LIB.put(rec);
        keepSafe();
      } catch (_) {
        /* full or private mode: still play it */
      }
    }
    let c;
    try {
      c = await chartFor(rec, buf);
    } catch (_) {
      busy(0);
      toast('Could not find a clear beat in that song. Try one with drums.');
      return;
    }
    const own = { name: rec.name, d: rec.d, len: c.len, bpm: c.bpm, t0: c.t0, n: c.n, v: c.v, by: me };
    try {
      await store.update(g.id, { own });
    } catch (_) {
      busy(0);
      toast('Could not save. Try again.');
      return;
    }
    rec.used = Date.now();
    LIB.put(rec).catch(() => {});
    OWN.gid = g.id;
    OWN.buf = buf;
    OWN.name = own.name;
    busy(0);
    closeSheet();
    toast('Song ready!');
    render();
  }
  document.addEventListener(
    'change',
    e => {
      const t = e.target;
      if (t && t.matches && t.matches('input[data-rkown]')) onFile(t);
    },
    true,
  );
  /* the "My songs" sheet */
  const fileIn = '<input type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac" data-rkown hidden>';
  function closeSheet() {
    const s = document.getElementById('rksheet');
    if (s) s.remove();
  }
  async function openSheet() {
    closeSheet();
    const list = await LIB.all();
    const s = document.createElement('div');
    s.id = 'rksheet';
    s.style.cssText =
      'position:fixed;inset:0;z-index:10000;background:rgba(10,4,20,.6);display:flex;align-items:flex-end;justify-content:center';
    const row = r =>
      `<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><button data-rkuse="${r.id}" style="flex:1;min-height:48px;text-align:left;padding:8px 14px;border-radius:14px;border:2px solid #eadff0;background:#fff;color:#2b1440;font:800 16px system-ui;cursor:pointer">🎵 ${esc(r.name)} <span style="font-weight:600;opacity:.6">${mmss(r.d)}</span></button><button data-rkdel="${r.id}" aria-label="Remove ${esc(r.name)}" style="width:44px;height:44px;border-radius:50%;border:0;background:#f3e9f7;color:#6b4a7a;font:800 18px system-ui;cursor:pointer">✕</button></div>`;
    s.innerHTML = `<div role="dialog" aria-label="My songs" style="width:100%;max-width:520px;max-height:80vh;overflow:auto;background:#fff7fb;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.25)">
    <div style="display:flex;align-items:center;justify-content:space-between"><b style="font:900 20px system-ui;color:#2b1440">My songs</b><button data-rkclose style="border:0;background:none;font:800 16px system-ui;color:#7a5a8a;min-height:44px;padding:0 6px;cursor:pointer">Close</button></div>
    <p style="margin:4px 0 10px;font:600 14px/1.35 system-ui;color:#6b4a7a">Your songs stay on this phone. They are never uploaded.</p>
    ${list.length ? list.map(row).join('') : '<p style="font:700 15px system-ui;color:#2b1440">No songs yet. Add one from your phone (an MP3 or M4A in Files).</p>'}
    <label style="display:flex;align-items:center;justify-content:center;gap:6px;min-height:50px;margin-top:10px;border-radius:14px;background:#FF2D87;color:#fff;font:900 16px system-ui;cursor:pointer">＋ Add a song from my phone${fileIn}</label></div>`;
    s.addEventListener('click', async e => {
      const t = e.target.closest('button');
      if (e.target === s || (t && t.hasAttribute('data-rkclose'))) {
        closeSheet();
        return;
      }
      if (!t) return;
      if (t.dataset.rkdel) {
        await LIB.del(t.dataset.rkdel).catch(() => {});
        openSheet();
        return;
      }
      if (t.dataset.rkuse) {
        const g = cur();
        if (!okGame(g) || g.own || g.song != null) {
          closeSheet();
          return;
        }
        const r = await LIB.get(t.dataset.rkuse);
        if (r) useRec(r, g);
      }
    });
    document.body.appendChild(s);
  }
  document.addEventListener(
    'click',
    e => {
      const b = e.target && e.target.closest && e.target.closest('[data-act="rk-mine"]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      openSheet();
    },
    true,
  );
  /* partner: if I already have that song in my list, load it by itself */
  const tried = {};
  const loaded = g => OWN.gid === g.id && !!OWN.buf;
  /* true when the song of this game was found in my list and is ready to play */
  const fromList = g => (tried[g.id] = tried[g.id] || findSong(g));
  async function findSong(g) {
    const r = await LIB.match(g.own.name, g.own.d).catch(() => null);
    if (!r) return false;
    try {
      const buf = await decode(r.file);
      if (Math.abs(buf.duration - g.own.d) > 2.5) return false;
      const c = cur();
      if (!c || c.id !== g.id) return false;
      OWN.gid = g.id;
      OWN.buf = buf;
      OWN.name = g.own.name;
      r.used = Date.now();
      LIB.put(r).catch(() => {});
      return true;
    } catch (e) {
      report(e);
      return false;
    }
  }
  async function autoLoad(g) {
    if (tried[g.id] || !(await fromList(g))) return;
    toast(`Loaded "${g.own.name}" from your songs`);
    render();
  }
  /* for a run that goes on after a refresh (see arcade-keep.js) */
  const FETCH_MS = 20000;
  window.OwnSongs = {
    here: loaded,
    async fetch(g) {
      busy(1, 'Getting your song ready…');
      const found = await Promise.race([fromList(g), new Promise(done => setTimeout(done, FETCH_MS, false))]);
      busy(0);
      return found;
    },
  };
  /* game cards */
  const ownBtn = txt =>
    `<label class="btn ghost rkown" style="display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;margin-top:8px;cursor:pointer">${txt}${fileIn}</label>`;
  for (const key of KEYS) {
    const GR = G[key],
      R = ARC[key],
      v0 = GR.view,
      a0 = GR.act;
    GR.view = function (g) {
      let h = v0.call(this, g);
      if (ARS && ARS.gid === g.id && ARS.on) return h;
      const r = g.res || {},
        o = other(me);
      if (g.own) {
        const ready = loaded(g),
          line = `<p class="achow rkownline" style="font-weight:800">🎵 ${esc(g.own.name)}<br><small style="font-weight:600;opacity:.85">${g.own.by === me ? 'Your song, from your phone' : esc(nameOf(g.own.by)) + "'s song. Load the same song from your phone to play."}</small></p>`;
        if (key === 'rock' && R.how)
          h = h
            .split(esc(R.how))
            .join(
              'Your song plays from your phone. Tap the colored fret as each note crosses the line. The notes follow the beat and the tune of the song. Miss and the music dips.',
            );
        h = h
          .replace(/<div class="field rksong">[\s\S]*?<\/div><\/div>/, '')
          .replace(/<p class="achow rksong">[\s\S]*?<\/p>/, '');
        const i = h.indexOf('<div class="arcsc2">');
        if (i >= 0) h = h.slice(0, i) + line + h.slice(i);
        if (!ready && g.status === 'active' && !r[me]) {
          h = h.replace(
            new RegExp(`<button class="btn arcplay" data-act="${key}-play">[\\s\\S]*?<\\/button>`),
            ownBtn(`🎵 Load "${esc(g.own.name)}" to play`),
          );
          autoLoad(g);
        }
        if (!ready && r[me])
          h = h.replace(
            new RegExp(`<button class="link"[^>]*data-act="${key}-practice"[^>]*>[\\s\\S]*?<\\/button>`),
            '',
          );
      } else if (g.status === 'active' && g.song == null && !r[me] && !r[o]) {
        const chip = `<button class="opt rkown" data-act="rk-mine">🎵 My songs…</button>`,
          m = /(<div class="field rksong">[\s\S]*?<div class="opts">[\s\S]*?)(<\/div><\/div>)/.exec(h);
        h = m
          ? h.replace(m[0], m[1] + chip + m[2])
          : h.replace(
              new RegExp(`(<button class="btn arcplay" data-act="${key}-play">[\\s\\S]*?<\\/button>)`),
              `$1<button class="btn ghost rkown" data-act="rk-mine" style="min-height:44px;margin-top:8px;width:100%">🎵 Use my own song</button>`,
            );
      }
      return h;
    };
    GR.act = async function (a, t, g) {
      if (g && g.own && (a === key + '-play' || a === key + '-practice') && !loaded(g)) {
        toast(`Load "${g.own.name}" first`);
        return;
      }
      return a0.call(this, a, t, g);
    };
  }
  const chartOf = g =>
    g && g.own
      ? {
          name: g.own.name,
          len: g.own.len,
          bpm: g.own.bpm,
          t0: g.own.t0,
          v2: (g.own.v || 1) >= 2,
          notes: unpack(g.own.n),
          buf: loaded(g) ? OWN.buf : null,
        }
      : null;

  const muted = () => SoundState.muted;
  const curOwn = key => {
    try {
      const g = cur();
      if (g && g.type === key && ARS && ARS.gid === g.id) {
        const C = chartOf(g);
        if (C && C.buf && C.notes.length) return C;
      }
    } catch (e) {
      report(e);
    }
    return null;
  };
  const stopWhenDone = (S, X, gains) => {
    const stopHidden = () => document.hidden && X && stopSong(X);
    document.addEventListener('visibilitychange', stopHidden);
    const iv = setInterval(() => {
      let live = ARS && ARS.S === S && !!document.getElementById('arccv');
      if (live && !S.over) return;
      clearInterval(iv);
      document.removeEventListener('visibilitychange', stopHidden);
      if (!X) return;
      attempt(() => {
        const t = X.ctx.currentTime;
        for (const g of gains()) {
          g.cancelScheduledValues(t);
          g.setValueAtTime(g.value, t);
          g.linearRampToValueAtTime(0, t + (live && !S.failed ? 1.5 : 0.2));
        }
      });
      setTimeout(() => {
        attempt(() => X.src?.stop());
        X.m?.disconnect();
        X.sg.disconnect();
      }, 2200);
    }, 150);
  };
  const base = () => (muted() ? 0 : 0.9);
  function duck(X) {
    if (!X || !X.sg || muted()) return;
    attempt(() => {
      const t = X.ctx.currentTime,
        g = X.sg.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(0.35, t, 0.015);
      g.setTargetAtTime(base(), t + 0.22, 0.09);
    });
  }
  /* the song belongs to the notes: when they stood still (a call, another app), it goes on from where they are now */
  const APART = 0.08; // seconds
  function stopSong(X) {
    attempt(() => X.src?.stop());
    X.src = null;
  }
  function startSong(X, A0) {
    if (document.hidden) return;
    if (X.src && Math.abs(A0 - X.startedFor) > APART) stopSong(X);
    if (X.src) return;
    X.startedFor = A0;
    attempt(() => {
      const A = X.ctx,
        s = A.createBufferSource();
      s.buffer = X.song;
      s.connect(X.sg);
      const now = A.currentTime;
      if (A0 >= now) s.start(A0);
      else s.start(now, now - A0);
      X.src = s;
    });
  }
  /* Rhythm Rock: playing your own song */
  if (ARC.rock && G.rock) {
    const R = ARC.rock;
    R.init = function (S, seed) {
      const C = curOwn('rock');
      if (!C) return R.initSong(S, seed);
      const spb = 60 / C.bpm,
        beats = [];
      let k0 = Math.ceil(-C.t0 / spb);
      for (let k = k0; C.t0 + k * spb < C.len + 2; k++) beats.push([C.t0 + k * spb, ((k % 4) + 4) % 4 === 0]);
      S.own = 1;
      S.song = { title: C.name, by: 'Your own song', lv: 1 };
      S.P = { beats, ev: [], intro: 0, spb0: spb, keys: [], notes: [] };
      S.notes = C.notes.map(n => ({ t: n.t, l: n.l, m: 0, d: 0.2, s: 0 }));
      S.len = Math.min(C.len, C.buf.duration) + 0.5;
      S.bpm = C.bpm;
      S.combo = 0;
      S.t = -1.6;
      S.bi = -1;
      S.rockm = 60;
      S.ei = 0;
      S.A0 = null;
      S.first = S.notes[0].t;
      S.X = null;
      const A = AC();
      if (A) {
        try {
          const X = E.mixer(A, null, spb);
          X.B = E.bufs(A, ['buzz'], {});
          X.m.gain.value = muted() ? 0 : 0.62;
          const sg = A.createGain();
          sg.gain.value = base();
          sg.connect(A.destination);
          X.sg = sg;
          X.song = C.buf;
          S.X = X;
          S.mu = muted();
        } catch (_) {
          S.X = null;
        }
      }
      stopWhenDone(S, S.X, () => [S.X.m.gain, S.X.sg.gain]);
    };
    R.step = function (S, dt) {
      const missed = S.own ? S.notes.filter(n => n.s === 2).length : 0;
      R.stepSong(S, dt);
      if (!S.own) return;
      const X = S.X;
      if (!X) return;
      if (S.A0 != null && !S.over) startSong(X, S.A0);
      const mu = muted();
      if (mu !== S.mu) {
        S.mu = mu;
        attempt(() => X.sg.gain.setTargetAtTime(base(), X.ctx.currentTime, 0.03));
      }
      if (S.notes.filter(n => n.s === 2).length > missed) duck(X);
    };
    R.down = function (S, p) {
      const b0 = S.bad;
      R.tapFret(S, p);
      if (S.own && S.bad !== b0 && S.t >= S.first - 0.3) duck(S.X);
    };
  }
  /* Arrow Dance: dancing to your own song */
  if (ARC.dance && G.dance) {
    const D = ARC.dance,
      rk0 = window.drawBandRow;
    window.drawBandRow = function (S) {
      const C = curOwn('dance');
      if (!C) return rk0 ? rk0(S) : false;
      const b = 60 / C.bpm;
      S.own = 1;
      S.rk = null;
      S.bpm = Math.round(C.bpm);
      S.title = C.name;
      S.diff = 'BASIC';
      S.len = Math.min(C.len, C.buf.duration) + 0.5;
      S.b = b;
      S.ev = [];
      S.ei = 0;
      let pl = 1;
      S.notes = C.notes.map(n => {
        let l = n.l < 2 ? n.l : n.l === 2 ? (pl >= 2 ? 1 : 2) : n.l - 1;
        pl = l;
        let q = n.q;
        if (!C.v2) {
          const f = ((((n.t - C.t0) / b) % 1) + 1) % 1;
          q = f < 0.08 || f > 0.92 ? 4 : Math.abs(f - 0.5) < 0.08 ? 8 : 16;
        }
        return { t: n.t, l, q, s: 0 };
      });
      S.oc = C;
      return true;
    };

    D.again = function (S) {
      if (S.own) S.oc = curOwn('dance'); // the song itself is not written down
    };
    D.step = function (S, dt) {
      const missed = S.own ? S.notes.filter(n => n.s === 2).length : 0;
      D.stepMelody(S, dt);
      if (!S.own || S.pick || !S.oc) return;
      if (!S.X) {
        const A = SoundState.context;
        if (!A || S.A0 == null) return;
        try {
          const sg = A.createGain();
          sg.gain.value = base();
          sg.connect(A.destination);
          S.X = { ctx: A, sg, song: S.oc.buf, src: null };
          S.mu = muted();
          stopWhenDone(S, S.X, () => [S.X.sg.gain]);
        } catch (_) {
          return;
        }
      }
      const X = S.X;
      if (S.A0 != null && !S.res) startSong(X, S.A0);
      const mu = muted();
      if (mu !== S.mu) {
        S.mu = mu;
        attempt(() => X.sg.gain.setTargetAtTime(base(), X.ctx.currentTime, 0.03));
      }
      if (S.notes.filter(n => n.s === 2).length > missed) duck(X);
    };
    D.down = function (S, p) {
      const was = S.pick;
      D.tapMelody(S, p);
      if (S.own && !was && S.X && S.lastG && S.lastG.t === S.t && S.lastG.g === 'MISS') duck(S.X);
    };
  }
})();
