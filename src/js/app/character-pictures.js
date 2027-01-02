/*
 * every 2D character picture becomes a picture of the player's 3D character. ch.js calls
 * C3D.swap(svg, look, mood, kind) from svgBust / svgFull: when the 3D picture of that look is ready
 * it returns an SVG with the same viewBox holding the 3D picture, else it returns the 2D SVG and
 * renders the 3D one in the background (pictures already on screen are swapped in place; C3D.ver goes
 * up so canvas caches redraw). Off with ?no3d, ?no3dpics or no WebGL: the 2D pictures stay.
 */
(function () {
  'use strict';
  const off = !window.canDraw3d;
  let gamePlayers = null,
    loading = null;
  const done = new Map(),
    queue = [],
    want = new Set(),
    asked = new Map() /* games waiting for a face, by its key */,
    sameAs = new Map() /* other looks that come out as the same picture: it is kept for them too */,
    pend = [];
  let busy = false,
    pid = 0;
  const FL = new Map();
  /*
   * never show the old 2D art. Until a 3D picture is ready the spot stays empty; pictures are saved
   * on the phone (localStorage) so the next start (splash, home) shows them at once.
   */
  const PICTURE_KEY = 'c3d21:',
    pre = (look, mood, kind) =>
      PICTURE_KEY +
      hash(
        JSON.stringify(look || {}) +
          '|' +
          (mood || '') +
          (kind === 'full' && (MOOD[mood] || {}).anim ? '3' : '') +
          '|' +
          kind,
      );
  attempt(() => {
    // pictures of older versions make room
    for (const key of Object.keys(localStorage))
      if (/^c3d\d+:/.test(key) && !key.startsWith(PICTURE_KEY)) Saved.remove(key);
  });
  const saved = k => {
    return Saved.get(k);
  };
  const save = (k, u) => {
    Saved.set(k, u);
  };
  const blank = (src, vb, at) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" ${at} aria-hidden="true"></svg>`;
  /* while a new mood is being drawn, the same player's last picture stays up instead of an empty circle */
  const lastOf = new Map();
  const who = (look, kind) => kind + '|' + JSON.stringify(look || {});
  const standIn = (src, viewBox, at, url) =>
    url
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.join(' ')}" ${at} data-c3="1"><image href="${url}" x="${viewBox[0]}" y="${viewBox[1]}" width="${viewBox[2]}" height="${viewBox[3]}" preserveAspectRatio="xMidYMax meet"/></svg>`
      : blank(src, viewBox, at);
  const MOOD = {
    cheer: {
      mouth: 'grin',
      anim: 'cheer',
      t: 0,
      tf: 0.66 /* full pictures: arms up, a loser's face shows */,
    },
    happy: {},
    '': {},
    smug: { mouth: 'smirk' },
    shocked: { mouth: 'oh' },
    angry: { mouth: 'straight', anim: 'sulk', t: 0.5, tf: 0.22 },
    pout: { mouth: 'straight', anim: 'sulk', t: 0.5, tf: 0.22 },
    cry: { mouth: 'straight', anim: 'sulk', t: 0.5, tf: 0.22 },
    sleepy: { mouth: 'small' },
  };
  function load() {
    if (off) return Promise.resolve(null);
    return (
      loading ||
      (loading = import((window.models3dRoot || '/') + 'games/gn3d.js')
        .then(m => (m.canWebGL() ? m.init() : null))
        .then(game => {
          gamePlayers = game;
          if (!game) finishWaitingPictures();
          else {
            flush();
            warm();
            pump();
          }
          return game;
        })
        .catch(e => {
          console.warn('3D pictures off:', e && e.message);
          finishWaitingPictures();
          return null;
        }))
    );
  }
  function finishWaitingPictures() {
    for (const p of pend.splice(0))
      for (const el of document.querySelectorAll(`[data-c3w="${p.id}"]`)) el.outerHTML = p.src;
  }
  function flush() {
    for (const p of pend.splice(0)) {
      const out = Characters3d.swap(p.src, p.look, p.mood, p.kind);
      FL.set(p.id, out);
      for (const el of document.querySelectorAll(`[data-c3w="${p.id}"]`)) {
        if (el.getAttribute('data-ch') !== 'img') {
          el.outerHTML = out;
          continue;
        }
        /* a raster wrapper (bustPictureSvg): wait for the 3D picture under its key, or show it now */
        showInWrapper(el, out);
      }
    }
  }
  function showInWrapper(element, out) {
    const k = (/\sdata-c3k="([^"]+)"/.exec(out.slice(0, out.indexOf('>'))) || [])[1],
      u = (/<image[^>]*href="([^"]+)"/.exec(out) || [])[1];
    if (k) {
      element.removeAttribute('data-c3w');
      element.setAttribute('data-c3k', k);
    } else if (u && /^data:image\/png/.test(u)) putInWrapper(element, u);
  }
  /* only the picture changes: a game may have given the wrapper its own place and size (the vans in Life) */
  function putInWrapper(element, u) {
    const image = element.querySelector('image');
    if (!image) return;
    image.setAttribute('href', u);
    element.removeAttribute('data-c3w');
    element.removeAttribute('data-c3k');
    element.setAttribute('data-c3', '1');
  }
  const hash = s => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  };
  function keyOf(look, mood, kind, vb) {
    const L = gamePlayers.look(look || {}),
      m = MOOD[mood || ''] || {};
    if (m.mouth) L.mouth = m.mouth;
    return { L, m, k: hash(JSON.stringify(L) + '|' + (m.anim || '') + '|' + kind) };
  }
  function warm() {
    let time = Date.now(),
      n = 0;
    addEventListener(
      'pointerdown',
      () => {
        time = Date.now();
      },
      { capture: true, passive: true },
    );
    const t = () => {
        n++;
        if (n > 90) return;
        if (busy || queue.length || Date.now() - time < 2500 || document.hidden || window.holdLazyPictures) {
          setTimeout(t, 1000);
          return;
        }
        attempt(() => {
          const botGames = window.BotGames;
          if (botGames && botGames.face) botGames.face();
        });
        setTimeout(t2, 1000);
      },
      t2 = () => {
        if (busy || queue.length || Date.now() - time < 2500 || document.hidden || window.holdLazyPictures) {
          setTimeout(t2, 1000);
          return;
        }
        drawPlayers();
      };
    setTimeout(t, 2000);
  }
  /*
   * The first time (and after a change to the characters) their clothes are fitted while the home
   * screen is quiet, so that no game has to wait for it.
   */
  function fitClothes() {
    let last = Date.now(),
      tries = 0;
    const touched = () => {
        last = Date.now();
      },
      done = () => removeEventListener('pointerdown', touched, true),
      home = () => {
        try {
          return CupPongLink.route.screen === 'home';
        } catch (_) {
          return false;
        }
      },
      look = async () => {
        if (loading || ++tries > 200) return done();
        if (!home() || document.hidden || Date.now() - last < 4000) return setTimeout(look, 1500);
        done();
        const m = await import((window.models3dRoot || '/') + 'games/gn3d.js');
        if (!(await m.kept())) load();
      };
    addEventListener('pointerdown', touched, true);
    setTimeout(() => look().catch(report), 6000);
  }
  if (!off) fitClothes();
  function drawPlayers() {
    // the players' pictures first, before any screen asks (games draw their HUD once)
    try {
      const CHg = window.CH || window.GNCH;
      if (!CHg || !CHg.get) return;
      const seats = Object.keys(window.chars || {}).concat(['p1', 'p2']);
      for (const p of new Set(seats)) {
        attempt(() => {
          CHg.mini(p);
          CHg.full(p, 'happy');
        });
      }
    } catch (error) {
      report(error);
    }
  }
  /* a character whose hair or clothes did not load is not kept as a picture; it is drawn a little later */
  function again(j) {
    j.tries = (j.tries || 0) + 1;
    if (j.tries > 6) return;
    setTimeout(() => {
      if (want.has(j.k) || done.has(j.k)) return;
      want.add(j.k);
      queue.push(j);
      pump();
    }, 3000 * j.tries);
  }
  function pump() {
    if (busy || !gamePlayers || !queue.length) return;
    if (window.race3dShownAt && performance.now() - window.race3dShownAt < 1500) {
      setTimeout(pump, 1000);
      return;
    }
    // no 3D pictures drawn mid-race
    busy = true;
    const j = queue.shift();
    const run = () =>
      gamePlayers
        .preload({ c3: j.L })
        .then(whole => {
          if (!whole) {
            again(j);
            throw new Error('some of this character did not load');
          }
          const ch = { c3: j.L },
            w = j.kind === 'full' ? 220 : 264,
            h = j.kind === 'full' ? 360 : 264; // one picture per look: every viewBox fits it
          const o =
            j.kind === 'full'
              ? { w, h, anim: j.m.anim, t: j.m.tf || j.m.t || 0, y0: -0.02, y1: 1.04 }
              : { w, h, frame: 'head', anim: j.m.anim === 'sulk' ? undefined : j.m.anim, t: j.m.t || 0 };
          return gamePlayers.snapshotSoon(ch, o);
        })
        .then(picture => {
          done.set(j.k, picture.toDataURL('image/png'));
          Characters3d.ver++;
          if (j.pk) save(j.pk, done.get(j.k));
          for (const pk of sameAs.get(j.k) || []) save(pk, done.get(j.k));
          sameAs.delete(j.k);
          for (const el of document.querySelectorAll(`[data-c3k="${j.k}"]`)) {
            if (el.getAttribute('data-ch') === 'img') {
              putInWrapper(el, done.get(j.k));
              continue;
            }
            const s = j.fill();
            if (s) el.outerHTML = s;
          }
          attempt(() => window.dispatchEvent(new CustomEvent('ch3d', { detail: j.k })));
        })
        .catch(e => {
          console.warn('3D picture', e && e.message);
          if (/WebGL/i.test(e && e.message)) Saved.remove('gn-3d');
        });
    (window.requestIdleCallback && queue.length < 4
      ? new Promise(r => requestIdleCallback(r, { timeout: 200 }))
      : Promise.resolve()
    )
      .then(run)
      .finally(() => {
        busy = false;
        want.delete(j.k);
        for (const ready of asked.get(j.k) || []) ready(done.get(j.k) || null);
        asked.delete(j.k);
        setTimeout(pump, 16);
      });
  }
  function svgOf(src, viewBox, url) {
    // same viewBox and root attributes as the 2D picture, the 3D picture standing on its bottom edge
    const match = /^<svg\b([^>]*)>/.exec(src);
    let at = match ? match[1].replace(/\s(viewBox|xmlns)="[^"]*"/g, '') : '';
    at = at.replace(/\sdata-c3k="[^"]*"/, '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.join(' ')}"${at} data-c3="1"><image href="${url}" x="${viewBox[0]}" y="${viewBox[1]}" width="${viewBox[2]}" height="${viewBox[3]}" preserveAspectRatio="xMidYMax meet"/></svg>`;
  }
  const Characters3d = (window.C3D = {
    /* the look of all drawn characters: other kept pictures of them are out of date when it changes */
    pictureKey: PICTURE_KEY,
    hash,
    snap: (look, o) => {
      if (off || !gamePlayers) return Promise.resolve(null);
      const c = { c3: gamePlayers.look(look || {}) };
      c.c3.mouth = 'grin';
      return gamePlayers.preload(c).then(() => gamePlayers.snapshotSoon(c, o));
    },
    /* a picture for a game that runs inside the app: the characters are already loaded here, so the game need not load them again */
    still: (char, o) => load().then(game => (game ? game.preload(char).then(() => game.snapshotSoon(char, o)) : null)),
    /* a face or a whole figure for a game that runs inside the app: drawn here once, then kept for every game */
    face: (look, mood, kind) =>
      load().then(game => {
        const pk = pre(look, mood, kind),
          kept = saved(pk);
        if (kept || !game) return kept || null;
        const { L, m, k } = keyOf(look, mood, kind);
        if (done.has(k)) {
          save(pk, done.get(k));
          return done.get(k);
        }
        return new Promise(ready => {
          asked.set(k, [...(asked.get(k) || []), ready]);
          // a game on screen shows an empty circle until this one is drawn: it goes before the pictures of the menu
          const at = queue.findIndex(job => job.k === k);
          if (at > 0) queue.unshift(...queue.splice(at, 1));
          if (want.has(k)) return;
          want.add(k);
          queue.unshift({ k, pk, L, m, kind, fill: () => '' });
          pump();
        });
      }),
    ver: 0,
    load,
    ready: () => !!gamePlayers,
    /* fill the ready 3D pictures inside a tree that is not in the page yet (pump only reaches elements in the document) */
    fill(root) {
      try {
        if (off || !gamePlayers || !root || !root.querySelectorAll) return;
        for (const element of [...root.querySelectorAll('[data-c3w]')]) {
          const o = FL.get(element.getAttribute('data-c3w'));
          if (o == null || !element.parentNode) continue;
          if (element.getAttribute('data-ch') === 'img') showInWrapper(element, o);
          else element.outerHTML = o;
        }
        for (const element of [...root.querySelectorAll('[data-c3k]')]) {
          const u = done.get(element.getAttribute('data-c3k'));
          if (!u || !element.parentNode) continue;
          if (element.getAttribute('data-ch') === 'img') {
            putInWrapper(element, u);
            continue;
          }
          const vb = (element.getAttribute('viewBox') || '')
            .trim()
            .split(/[\s,]+/)
            .map(Number);
          if (vb.length !== 4 || vb.some(isNaN)) continue;
          element.outerHTML = svgOf(element.outerHTML, vb, u);
        }
      } catch (error) {
        console.warn('3D fill', error && error.message);
      }
    },
    swap(src, look, mood, kind) {
      if (off || !src || typeof src !== 'string') return src;
      const match = /viewBox="([-\d.e]+) ([-\d.e]+) ([-\d.e]+) ([-\d.e]+)"/.exec(src);
      if (!match) return src;
      const viewBox = match.slice(1, 5).map(Number);
      const found = /^<svg\b([^>]*)>/.exec(src),
        at = found ? found[1].replace(/\s(viewBox|xmlns|data-c3k|data-c3w)="[^"]*"/g, '') : '';
      const pk = pre(look, mood, kind),
        sv = saved(pk);
      if (!gamePlayers) {
        load();
        if (sv) {
          lastOf.set(who(look, kind), sv);
          return svgOf(src, viewBox, sv);
        }
        // the same picture asked for again keeps its place in the line
        const waiting = pend.find(p => p.src === src && p.pk === pk),
          id = waiting ? waiting.id : 'w' + ++pid;
        if (!waiting) pend.push({ id, src, look, mood, kind, pk });
        return standIn(src, viewBox, at + ` data-c3w="${id}"`, lastOf.get(who(look, kind)));
      }
      let kit;
      try {
        kit = keyOf(look, mood, kind, viewBox);
      } catch (_) {
        return src;
      }
      const u = done.get(kit.k) || sv;
      if (u) {
        if (!done.has(kit.k)) done.set(kit.k, u);
        lastOf.set(who(look, kind), u);
        if (!sv) save(pk, u);
        return svgOf(src, viewBox, u);
      }
      if (want.has(kit.k)) sameAs.set(kit.k, new Set([...(sameAs.get(kit.k) || []), pk]));
      else {
        want.add(kit.k);
        queue.push({
          k: kit.k,
          pk,
          L: kit.L,
          m: kit.m,
          kind,
          vb: viewBox,
          fill: () => svgOf(src, viewBox, done.get(kit.k)),
        });
        pump();
      }
      return standIn(src, viewBox, at + ` data-c3k="${kit.k}"`, lastOf.get(who(look, kind)));
    },
  });
  load();
  setInterval(() => {
    if (gamePlayers && !document.hidden && document.querySelector('[data-c3k], [data-c3w]'))
      Characters3d.fill(document.body);
  }, 1000);
})();
