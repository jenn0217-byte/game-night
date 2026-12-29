/*
 * Rhythm Rock + Arrow Dance: "Use my own song" v2. The file stays on the phone (kept in this phone's
 * own song list); only the note pattern is saved with the game
 */
(() => {
  const rhythmEngine = window.RhythmEngine,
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
            const result = r.result;
            if (!result.objectStoreNames.contains('songs')) result.createObjectStore('songs', { keyPath: 'id' });
          };
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        } catch (error) {
          rej(error);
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
      match: (name, duration) =>
        LIB.all().then(
          a =>
            a.find(r => r.name === name && Math.abs(r.d - duration) < 2.5) ||
            a.find(r => Math.abs(r.d - duration) < 0.35),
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
  const audio = () => {
    const audio = sharedAudio();
    attempt(() => {
      if (audio.state !== 'running') audio.resume();
    });
    return audio;
  };
  function decode(blob) {
    return new Promise((res, rej) => {
      const audioNow = audio();
      const go = ab => {
        try {
          const p = audioNow.decodeAudioData(ab, res, () => rej(new Error('decode')));
          if (p && p.catch) p.catch(() => rej(new Error('decode')));
        } catch (error) {
          rej(error);
        }
      };
      if (blob.arrayBuffer) blob.arrayBuffer().then(go, () => rej(new Error('read')));
      else {
        const fileReader = new FileReader();
        fileReader.onerror = () => rej(new Error('read'));
        fileReader.onload = () => go(fileReader.result);
        fileReader.readAsArrayBuffer(blob);
      }
    });
  }
  const cleanName = file =>
    String(file.name || 'My song')
      .replace(/\.[a-z0-9]{2,4}$/i, '')
      .replace(/[_]+/g, ' ')
      .trim()
      .slice(0, 40) || 'My song';
  const minutesText = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  function busy(on, txt) {
    let element = document.getElementById('rkbusy');
    if (!on) {
      if (element) element.remove();
      return;
    }
    if (!element) {
      element = document.createElement('div');
      element.id = 'rkbusy';
      element.style.cssText =
        'position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;background:rgba(20,4,12,.72);color:#fff;font:800 17px/1.35 system-ui,sans-serif;text-align:center;padding:24px';
      document.body.appendChild(element);
    }
    element.innerHTML = `<div><div style="font-size:42px;margin-bottom:10px">🎸</div>${txt}</div>`;
  }
  const okGame = game => game && KEYS.includes(game.type);
  async function chartFor(rec, buf) {
    if (rec.chart && rec.chart.v >= 2) return rec.chart;
    busy(1, 'Finding the beat…');
    const r = await analyze(buf, p => busy(1, `Finding the beat… ${Math.round(p * 100)}%`));
    if (r.notes.length < 12) throw new Error('beat');
    rec.chart = { v: r.v || 2, len: r.dur, bpm: r.bpm, t0: r.t0, n: pack(r.notes) };
    try {
      await LIB.put(rec);
    } catch (error) {
      report(error);
    }
    return rec.chart;
  }
  async function useRec(rec, game) {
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
    let song;
    try {
      song = await chartFor(rec, buf);
    } catch (_) {
      busy(0);
      toast('Could not find a clear beat in that song. Try one with drums.');
      return;
    }
    const own = { name: rec.name, d: rec.d, len: song.len, bpm: song.bpm, t0: song.t0, n: song.n, v: song.v, by: me };
    try {
      await store.update(game.id, { own });
    } catch (_) {
      busy(0);
      toast('Could not save. Try again.');
      return;
    }
    rec.used = Date.now();
    LIB.put(rec).catch(() => {});
    OWN.gid = game.id;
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
    const game = cur();
    if (!file || !okGame(game)) return;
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
    if (game.own) {
      /* the other player's song: load the same one, keep it in my list with the game's notes */
      if (Math.abs(buf.duration - game.own.d) > 2.5) {
        busy(0);
        toast(`That's a different song. Load "${game.own.name}".`);
        return;
      }
      const rec = {
        id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: game.own.name,
        d: buf.duration,
        size: file.size,
        added: Date.now(),
        used: Date.now(),
        file,
        chart:
          game.own.v >= 2
            ? { v: game.own.v, len: game.own.len, bpm: game.own.bpm, t0: game.own.t0, n: game.own.n }
            : null,
      };
      LIB.put(rec)
        .then(keepSafe)
        .catch(() => {});
      OWN.gid = game.id;
      OWN.buf = buf;
      OWN.name = game.own.name;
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
    let song;
    try {
      song = await chartFor(rec, buf);
    } catch (_) {
      busy(0);
      toast('Could not find a clear beat in that song. Try one with drums.');
      return;
    }
    const own = { name: rec.name, d: rec.d, len: song.len, bpm: song.bpm, t0: song.t0, n: song.n, v: song.v, by: me };
    try {
      await store.update(game.id, { own });
    } catch (_) {
      busy(0);
      toast('Could not save. Try again.');
      return;
    }
    rec.used = Date.now();
    LIB.put(rec).catch(() => {});
    OWN.gid = game.id;
    OWN.buf = buf;
    OWN.name = own.name;
    busy(0);
    closeSheet();
    toast('Song ready!');
    render();
  }
  document.addEventListener(
    'change',
    event => {
      const target = event.target;
      if (target && target.matches && target.matches('input[data-rkown]')) onFile(target);
    },
    true,
  );
  /* the "My songs" sheet */
  const fileIn = '<input type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac" data-rkown hidden>';
  function closeSheet() {
    const element = document.getElementById('rksheet');
    if (element) element.remove();
  }
  async function openSheet() {
    closeSheet();
    const list = await LIB.all();
    const element = document.createElement('div');
    element.id = 'rksheet';
    element.style.cssText =
      'position:fixed;inset:0;z-index:10000;background:rgba(10,4,20,.6);display:flex;align-items:flex-end;justify-content:center';
    const row = r =>
      `<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><button data-rkuse="${r.id}" style="flex:1;min-height:48px;text-align:left;padding:8px 14px;border-radius:14px;border:2px solid #eadff0;background:#fff;color:#2b1440;font:800 16px system-ui;cursor:pointer">🎵 ${esc(r.name)} <span style="font-weight:600;opacity:.6">${minutesText(r.d)}</span></button><button data-rkdel="${r.id}" aria-label="Remove ${esc(r.name)}" style="width:44px;height:44px;border-radius:50%;border:0;background:#f3e9f7;color:#6b4a7a;font:800 18px system-ui;cursor:pointer">✕</button></div>`;
    element.innerHTML = `<div role="dialog" aria-label="My songs" style="width:100%;max-width:520px;max-height:80vh;overflow:auto;background:#fff7fb;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.25)">
    <div style="display:flex;align-items:center;justify-content:space-between"><b style="font:900 20px system-ui;color:#2b1440">My songs</b><button data-rkclose style="border:0;background:none;font:800 16px system-ui;color:#7a5a8a;min-height:44px;padding:0 6px;cursor:pointer">Close</button></div>
    <p style="margin:4px 0 10px;font:600 14px/1.35 system-ui;color:#6b4a7a">Your songs stay on this phone. They are never uploaded.</p>
    ${list.length ? list.map(row).join('') : '<p style="font:700 15px system-ui;color:#2b1440">No songs yet. Add one from your phone (an MP3 or M4A in Files).</p>'}
    <label style="display:flex;align-items:center;justify-content:center;gap:6px;min-height:50px;margin-top:10px;border-radius:14px;background:#FF2D87;color:#fff;font:900 16px system-ui;cursor:pointer">＋ Add a song from my phone${fileIn}</label></div>`;
    element.addEventListener('click', async event => {
      const target = event.target.closest('button');
      if (event.target === element || (target && target.hasAttribute('data-rkclose'))) {
        closeSheet();
        return;
      }
      if (!target) return;
      if (target.dataset.rkdel) {
        await LIB.del(target.dataset.rkdel).catch(() => {});
        openSheet();
        return;
      }
      if (target.dataset.rkuse) {
        const game = cur();
        if (!okGame(game) || game.own || game.song != null) {
          closeSheet();
          return;
        }
        const r = await LIB.get(target.dataset.rkuse);
        if (r) useRec(r, game);
      }
    });
    document.body.appendChild(element);
  }
  document.addEventListener(
    'click',
    event => {
      const button = event.target && event.target.closest && event.target.closest('[data-act="rk-mine"]');
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      openSheet();
    },
    true,
  );
  /* partner: if I already have that song in my list, load it by itself */
  const tried = {};
  const loaded = game => OWN.gid === game.id && !!OWN.buf;
  /* true when the song of this game was found in my list and is ready to play */
  const fromList = game => (tried[game.id] = tried[game.id] || findSong(game));
  async function findSong(game) {
    const r = await LIB.match(game.own.name, game.own.d).catch(() => null);
    if (!r) return false;
    try {
      const buf = await decode(r.file);
      if (Math.abs(buf.duration - game.own.d) > 2.5) return false;
      const c = cur();
      if (!c || c.id !== game.id) return false;
      OWN.gid = game.id;
      OWN.buf = buf;
      OWN.name = game.own.name;
      r.used = Date.now();
      LIB.put(r).catch(() => {});
      return true;
    } catch (error) {
      report(error);
      return false;
    }
  }
  async function autoLoad(game) {
    if (tried[game.id] || !(await fromList(game))) return;
    toast(`Loaded "${game.own.name}" from your songs`);
    render();
  }
  /* for a run that goes on after a refresh (see arcade-keep.js) */
  const FETCH_MS = 20000;
  window.OwnSongs = {
    here: loaded,
    async fetch(game) {
      busy(1, 'Getting your song ready…');
      const found = await Promise.race([fromList(game), new Promise(done => setTimeout(done, FETCH_MS, false))]);
      busy(0);
      return found;
    },
  };
  /* game cards */
  const ownButton = txt =>
    `<label class="btn ghost rkown" style="display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;margin-top:8px;cursor:pointer">${txt}${fileIn}</label>`;
  for (const key of KEYS) {
    const GR = G[key],
      R = ARC[key],
      view = GR.view,
      act = GR.act;
    GR.view = function (game) {
      let h = view.call(this, game);
      if (ARS && ARS.gid === game.id && ARS.on) return h;
      const result = game.res || {},
        opponent = other(me);
      if (game.own) {
        const ready = loaded(game),
          line = `<p class="achow rkownline" style="font-weight:800">🎵 ${esc(game.own.name)}<br><small style="font-weight:600;opacity:.85">${game.own.by === me ? 'Your song, from your phone' : esc(nameOf(game.own.by)) + "'s song. Load the same song from your phone to play."}</small></p>`;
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
        if (!ready && game.status === 'active' && !result[me]) {
          h = h.replace(
            new RegExp(`<button class="btn arcplay" data-act="${key}-play">[\\s\\S]*?<\\/button>`),
            ownButton(`🎵 Load "${esc(game.own.name)}" to play`),
          );
          autoLoad(game);
        }
        if (!ready && result[me])
          h = h.replace(
            new RegExp(`<button class="link"[^>]*data-act="${key}-practice"[^>]*>[\\s\\S]*?<\\/button>`),
            '',
          );
      } else if (game.status === 'active' && game.song == null && !result[me] && !result[opponent]) {
        const chip = `<button class="opt rkown" data-act="rk-mine">🎵 My songs…</button>`,
          match = /(<div class="field rksong">[\s\S]*?<div class="opts">[\s\S]*?)(<\/div><\/div>)/.exec(h);
        h = match
          ? h.replace(match[0], match[1] + chip + match[2])
          : h.replace(
              new RegExp(`(<button class="btn arcplay" data-act="${key}-play">[\\s\\S]*?<\\/button>)`),
              `$1<button class="btn ghost rkown" data-act="rk-mine" style="min-height:44px;margin-top:8px;width:100%">🎵 Use my own song</button>`,
            );
      }
      return h;
    };
    GR.act = async function (a, t, game) {
      if (game && game.own && (a === key + '-play' || a === key + '-practice') && !loaded(game)) {
        toast(`Load "${game.own.name}" first`);
        return;
      }
      return act.call(this, a, t, game);
    };
  }
  const chartOf = game =>
    game && game.own
      ? {
          name: game.own.name,
          len: game.own.len,
          bpm: game.own.bpm,
          t0: game.own.t0,
          v2: (game.own.v || 1) >= 2,
          notes: unpack(game.own.n),
          buf: loaded(game) ? OWN.buf : null,
        }
      : null;

  const muted = () => SoundState.muted;
  const curOwn = key => {
    try {
      const game = cur();
      if (game && game.type === key && ARS && ARS.gid === game.id) {
        const chart = chartOf(game);
        if (chart && chart.buf && chart.notes.length) return chart;
      }
    } catch (error) {
      report(error);
    }
    return null;
  };
  const stopWhenDone = (state, X, gains) => {
    const stopHidden = () => document.hidden && X && stopSong(X);
    document.addEventListener('visibilitychange', stopHidden);
    const timer = setInterval(() => {
      let live = ARS && ARS.S === state && !!document.getElementById('arccv');
      if (live && !state.over) return;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', stopHidden);
      if (!X) return;
      attempt(() => {
        const t = X.ctx.currentTime;
        for (const gain of gains()) {
          gain.cancelScheduledValues(t);
          gain.setValueAtTime(gain.value, t);
          gain.linearRampToValueAtTime(0, t + (live && !state.failed ? 1.5 : 0.2));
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
        gain = X.sg.gain;
      gain.cancelScheduledValues(t);
      gain.setTargetAtTime(0.35, t, 0.015);
      gain.setTargetAtTime(base(), t + 0.22, 0.09);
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
      const ctx = X.ctx,
        source = ctx.createBufferSource();
      source.buffer = X.song;
      source.connect(X.sg);
      const now = ctx.currentTime;
      if (A0 >= now) source.start(A0);
      else source.start(now, now - A0);
      X.src = source;
    });
  }
  /* Rhythm Rock: playing your own song */
  if (ARC.rock && G.rock) {
    const rock = ARC.rock;
    rock.init = function (state, seed) {
      const ownSong = curOwn('rock');
      if (!ownSong) return rock.initSong(state, seed);
      const spb = 60 / ownSong.bpm,
        beats = [];
      let k0 = Math.ceil(-ownSong.t0 / spb);
      for (let k = k0; ownSong.t0 + k * spb < ownSong.len + 2; k++)
        beats.push([ownSong.t0 + k * spb, ((k % 4) + 4) % 4 === 0]);
      state.own = 1;
      state.song = { title: ownSong.name, by: 'Your own song', lv: 1 };
      state.P = { beats, ev: [], intro: 0, spb0: spb, keys: [], notes: [] };
      state.notes = ownSong.notes.map(note => ({ t: note.t, l: note.l, m: 0, d: 0.2, s: 0 }));
      state.len = Math.min(ownSong.len, ownSong.buf.duration) + 0.5;
      state.bpm = ownSong.bpm;
      state.combo = 0;
      state.t = -1.6;
      state.bi = -1;
      state.rockm = 60;
      state.ei = 0;
      state.A0 = null;
      state.first = state.notes[0].t;
      state.X = null;
      const audioNow = audio();
      if (audioNow) {
        try {
          const X = rhythmEngine.mixer(audioNow, null, spb);
          X.B = rhythmEngine.bufs(audioNow, ['buzz'], {});
          X.m.gain.value = muted() ? 0 : 0.62;
          const gain = audioNow.createGain();
          gain.gain.value = base();
          gain.connect(audioNow.destination);
          X.sg = gain;
          X.song = ownSong.buf;
          state.X = X;
          state.mu = muted();
        } catch (_) {
          state.X = null;
        }
      }
      stopWhenDone(state, state.X, () => [state.X.m.gain, state.X.sg.gain]);
    };
    rock.step = function (state, dt) {
      const missed = state.own ? state.notes.filter(note => note.s === 2).length : 0;
      rock.stepSong(state, dt);
      if (!state.own) return;
      const X = state.X;
      if (!X) return;
      if (state.A0 != null && !state.over) startSong(X, state.A0);
      const mu = muted();
      if (mu !== state.mu) {
        state.mu = mu;
        attempt(() => X.sg.gain.setTargetAtTime(base(), X.ctx.currentTime, 0.03));
      }
      if (state.notes.filter(note => note.s === 2).length > missed) duck(X);
    };
    rock.down = function (state, p) {
      const bad = state.bad;
      rock.tapFret(state, p);
      if (state.own && state.bad !== bad && state.t >= state.first - 0.3) duck(state.X);
    };
  }
  /* Arrow Dance: dancing to your own song */
  if (ARC.dance && G.dance) {
    const dance = ARC.dance,
      rk0 = window.drawBandRow;
    window.drawBandRow = function (state) {
      const C = curOwn('dance');
      if (!C) return rk0 ? rk0(state) : false;
      const b = 60 / C.bpm;
      state.own = 1;
      state.rk = null;
      state.bpm = Math.round(C.bpm);
      state.title = C.name;
      state.diff = 'BASIC';
      state.len = Math.min(C.len, C.buf.duration) + 0.5;
      state.b = b;
      state.ev = [];
      state.ei = 0;
      let pl = 1;
      state.notes = C.notes.map(note => {
        let l = note.l < 2 ? note.l : note.l === 2 ? (pl >= 2 ? 1 : 2) : note.l - 1;
        pl = l;
        let q = note.q;
        if (!C.v2) {
          const f = ((((note.t - C.t0) / b) % 1) + 1) % 1;
          q = f < 0.08 || f > 0.92 ? 4 : Math.abs(f - 0.5) < 0.08 ? 8 : 16;
        }
        return { t: note.t, l, q, s: 0 };
      });
      state.oc = C;
      return true;
    };

    dance.again = function (state) {
      if (state.own) state.oc = curOwn('dance'); // the song itself is not written down
    };
    dance.step = function (state, dt) {
      const missed = state.own ? state.notes.filter(note => note.s === 2).length : 0;
      dance.stepMelody(state, dt);
      if (!state.own || state.pick || !state.oc) return;
      if (!state.X) {
        const context = SoundState.context;
        if (!context || state.A0 == null) return;
        try {
          const gain = context.createGain();
          gain.gain.value = base();
          gain.connect(context.destination);
          state.X = { ctx: context, sg: gain, song: state.oc.buf, src: null };
          state.mu = muted();
          stopWhenDone(state, state.X, () => [state.X.sg.gain]);
        } catch (_) {
          return;
        }
      }
      const X = state.X;
      if (state.A0 != null && !state.res) startSong(X, state.A0);
      const mu = muted();
      if (mu !== state.mu) {
        state.mu = mu;
        attempt(() => X.sg.gain.setTargetAtTime(base(), X.ctx.currentTime, 0.03));
      }
      if (state.notes.filter(note => note.s === 2).length > missed) duck(X);
    };
    dance.down = function (state, p) {
      const was = state.pick;
      dance.tapMelody(state, p);
      if (state.own && !was && state.X && state.lastG && state.lastG.t === state.t && state.lastG.g === 'MISS')
        duck(state.X);
    };
  }
})();
