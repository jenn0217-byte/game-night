/* Made by tools/one-phone-screens.js from public/ch3d.js. Do not edit here. */
/*
 * every 2D character picture becomes a picture of the player's 3D character. ch.js calls
 * C3D.swap(svg, look, mood, kind) from svgBust / svgFull: when the 3D picture of that look is ready
 * it returns an SVG with the same viewBox holding the 3D picture, else it returns the 2D SVG and
 * renders the 3D one in the background (pictures already on screen are swapped in place; C3D.ver goes
 * up so canvas caches redraw). Off with ?no3d or no WebGL: the 2D pictures stay.
 */
(function () {
  'use strict';
  const off = (() => {
    try {
      if (/[?&]no3d\b/.test(location.search)) return true;
      const c = document.createElement('canvas');
      return !(c.getContext('webgl2') || c.getContext('webgl'));
    } catch (_) {
      return true;
    }
  })();
  let G = null,
    loading = null;
  const done = new Map(),
    queue = [],
    want = new Set(),
    pend = [];
  let busy = false,
    pid = 0;
  /*
   * never show the old 2D art. Until a 3D picture is ready the spot stays empty; pictures are saved
   * on the phone (localStorage) so the next start (splash, home) shows them at once.
   */
  const PV = 'c3d12:',
    pre = (look, mood, kind) =>
      PV +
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
    for (const key of Object.keys(localStorage)) if (/^c3d\d+:/.test(key) && !key.startsWith(PV)) Saved.remove(key);
  });
  const saved = k => {
    return Saved.get(k);
  };
  const save = (k, u) => {
    Saved.set(k, u);
  };
  const blank = (src, vb, at) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" ${at.replace(/\saria-hidden="[^"]*"/g, '')} aria-hidden="true"></svg>`; /* written twice made the picture invalid: a broken picture flashed until the face was drawn */
  const MOOD = {
    cheer: { mouth: 'grin', anim: 'cheer', t: 0, tf: 0.66 /* full pictures: arms up */ },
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
        .then(g => {
          G = g;
          if (!g) unpend();
          else {
            flush();
            warm();
            pump();
          }
          return g;
        })
        .catch(e => {
          console.warn('3D pictures off:', e && e.message);
          unpend();
          return null;
        }))
    );
  }
  function unpend() {
    for (const p of pend.splice(0))
      for (const el of document.querySelectorAll(`[data-c3w="${p.id}"]`)) el.outerHTML = p.src;
  }
  function flush() {
    for (const p of pend.splice(0)) {
      const out = C3D.swap(p.src, p.look, p.mood, p.kind),
        k = (/\sdata-c3k="([^"]+)"/.exec(out.slice(0, out.indexOf('>'))) || [])[1];
      for (const el of document.querySelectorAll(`[data-c3w="${p.id}"]`)) {
        if (el.getAttribute('data-ch') !== 'img') {
          el.outerHTML = out;
          continue;
        }
        /* a raster wrapper (svgBustImg): wait for the 3D picture under its key, or show it now */
        const u = (/<image[^>]*href="([^"]+)"/.exec(out) || [])[1];
        if (k) {
          el.removeAttribute('data-c3w');
          el.setAttribute('data-c3k', k);
        } else if (u && /^(data:image\/png|\/c3p\/)/.test(u))
          el.outerHTML = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ch="img" data-c3="1"><image href="${u}" width="100" height="100"/></svg>`;
      }
    }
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
    const L = G.look(look || {}),
      m = MOOD[mood || ''] || {};
    if (m.mouth) L.mouth = m.mouth;
    return { L, m, k: hash(JSON.stringify(L) + '|' + (m.anim || '') + '|' + kind) };
  }
  function warm() {
    // the players' pictures first, before any screen asks (games draw their HUD once)
    try {
      const CHg = window.CH;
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
    if (busy || !G || !queue.length) return;
    busy = true;
    const j = queue.shift();
    const run = () =>
      G.preload({ c3: j.L })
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
          const cv = G.snapshot(ch, o);
          done.set(j.k, cv.toDataURL('image/png'));
          C3D.ver++;
          if (j.pk) {
            save(j.pk, done.get(j.k));
            upload(j.pk, cv);
          }
          for (const el of document.querySelectorAll(`[data-c3k="${j.k}"]`)) {
            const s =
              el.getAttribute('data-ch') === 'img'
                ? `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ch="img" data-c3="1"><image href="${done.get(j.k)}" width="100" height="100"/></svg>`
                : j.fill();
            if (s) el.outerHTML = s;
          }
          attempt(() => window.dispatchEvent(new CustomEvent('ch3d', { detail: j.k })));
        })
        .catch(e => console.warn('3D picture', e && e.message));
    (window.requestIdleCallback && queue.length < 4
      ? new Promise(r => requestIdleCallback(r, { timeout: 200 }))
      : Promise.resolve()
    )
      .then(run)
      .finally(() => {
        busy = false;
        want.delete(j.k);
        setTimeout(pump, 16);
      });
  }
  function svgOf(src, vb, url) {
    // same viewBox and root attributes as the 2D picture, the 3D picture standing on its bottom edge
    const m = /^<svg\b([^>]*)>/.exec(src);
    let at = m ? m[1].replace(/\s(viewBox|xmlns)="[^"]*"/g, '') : '';
    at = at.replace(/\sdata-c3k="[^"]*"/, '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}"${at} data-c3="1"><image href="${url}" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" preserveAspectRatio="xMidYMax meet"/></svg>`;
  }
  /* shared pictures on the TV server (data/c3p): GET /api/c3p lists them, /c3p/<name> serves them */
  const alone = ['tv3d', 'g3d', 'tn3d'].some(c => document.documentElement.classList.contains(c)); // one phone: there is no TV server to ask
  const PH = document.documentElement.classList.contains('ph'),
    fileOf = pk => pk.replace(':', '_');
  let SRV = null;
  const srvUrl = pk => {
    const f = fileOf(pk);
    return SRV && (SRV.has(f + '.webp') ? '/c3p/' + f + '.webp' : SRV.has(f + '.png') ? '/c3p/' + f + '.png' : null);
  };
  if (!off)
    (alone
      ? Promise.resolve([])
      : fetch('/api/c3p', { cache: 'no-store' })
          .then(r => (r.ok ? r.json() : []))
          .catch(() => [])
    ).then(l => {
      SRV = new Set(Array.isArray(l) ? l : []);
      srvIn();
    });
  function srvIn() {
    const left = [];
    for (const p of pend.splice(0)) {
      const u = srvUrl(pre(p.look, p.mood, p.kind));
      if (!u) {
        left.push(p);
        continue;
      }
      const mv = /viewBox="([-\d.e]+) ([-\d.e]+) ([-\d.e]+) ([-\d.e]+)"/.exec(p.src),
        vb = mv ? mv.slice(1, 5).map(Number) : [0, 0, 100, 100];
      for (const el of document.querySelectorAll(`[data-c3w="${p.id}"]`))
        el.outerHTML =
          el.getAttribute('data-ch') === 'img'
            ? `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ch="img" data-c3="1"><image href="${u}" width="100" height="100"/></svg>`
            : svgOf(p.src, vb, u);
    }
    pend.push(...left);
    if (left.length) need();
    if (!left.length) C3D.ver++;
  }
  /*
   * One phone: the app around the game has the characters loaded and most faces drawn already. A missing face is
   * drawn there, once, and kept for every game; the game only loads the characters itself when the app can't help.
   */
  function theApp() {
    try {
      const its = alone && window.parent !== window && window.parent.C3D;
      return its && its.face ? its : null;
    } catch (_) {
      return null;
    }
  }
  function need() {
    if (!theApp()) load();
    else for (const p of [...pend]) fromApp(p);
  }
  function fromApp(p) {
    if (p.asked) return;
    p.asked = true;
    theApp()
      .face(p.look, p.mood, p.kind)
      .then(url => {
        if (!url) throw new Error('no picture from the app');
        const at = pend.indexOf(p);
        if (at < 0) return; // the characters were loaded meanwhile and it is drawn here
        pend.splice(at, 1);
        const box = /viewBox="([-\d.e]+) ([-\d.e]+) ([-\d.e]+) ([-\d.e]+)"/.exec(p.src),
          vb = box ? box.slice(1, 5).map(Number) : [0, 0, 100, 100];
        for (const el of document.querySelectorAll(`[data-c3w="${p.id}"]`))
          el.outerHTML =
            el.getAttribute('data-ch') === 'img'
              ? `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ch="img" data-c3="1"><image href="${url}" width="100" height="100"/></svg>`
              : svgOf(p.src, vb, url);
        C3D.ver++;
        window.dispatchEvent(new CustomEvent('ch3d', { detail: p.pk }));
      })
      .catch(() => load());
  }
  const UPS = new Set();
  function upload(pk, cv) {
    try {
      const f = fileOf(pk);
      if (alone || !SRV || SRV.has(f + '.webp') || SRV.has(f + '.png') || UPS.has(f)) return;
      UPS.add(f);
      let d = cv.toDataURL('image/webp', 0.9);
      if (!/^data:image\/webp/.test(d)) d = cv.toDataURL('image/png');
      // use the server's copy only once it is really there (new faces showed a broken picture)
      fetch(d)
        .then(r => r.blob())
        .then(b => fetch(`/api/c3p?k=${encodeURIComponent(f)}&pass=${L.pass || ''}`, { method: 'POST', body: b }))
        .then(r => {
          if (r.ok) SRV.add(f + (d.startsWith('data:image/webp') ? '.webp' : '.png'));
        })
        .catch(() => {
          UPS.delete(f);
        });
    } catch (error) {
      report(error);
    }
  }
  const C3D = (window.C3D = {
    ver: 0,
    load,
    ready: () => !!G,
    swap(src, look, mood, kind) {
      if (off || !src || typeof src !== 'string') return src;
      const mv = /viewBox="([-\d.e]+) ([-\d.e]+) ([-\d.e]+) ([-\d.e]+)"/.exec(src);
      if (!mv) return src;
      const vb = mv.slice(1, 5).map(Number);
      const rm = /^<svg\b([^>]*)>/.exec(src),
        at = rm ? rm[1].replace(/\s(viewBox|xmlns|data-c3k|data-c3w)="[^"]*"/g, '') : '';
      const pk = pre(look, mood, kind),
        sv = saved(pk);
      if (!G) {
        if (sv) return svgOf(src, vb, sv);
        const su = srvUrl(pk);
        if (su) return svgOf(src, vb, su);
        if ((SRV || !PH) && !theApp()) load();
        // the same picture asked for again keeps its place in the line: a new one each time made every screen look changed
        const waiting = pend.find(p => p.src === src && p.pk === pk),
          id = waiting ? waiting.id : 'w' + ++pid;
        if (!waiting) {
          const p = { id, src, look, mood, kind, pk };
          pend.push(p);
          if (theApp()) fromApp(p);
        }
        return blank(src, vb, at + ` data-c3w="${id}"`);
      }
      let K;
      try {
        K = keyOf(look, mood, kind, vb);
      } catch (_) {
        return src;
      }
      const u = done.get(K.k) || sv || srvUrl(pk);
      if (u) {
        if (!done.has(K.k)) done.set(K.k, u);
        return svgOf(src, vb, u);
      }
      if (!want.has(K.k)) {
        want.add(K.k);
        queue.push({ k: K.k, pk, L: K.L, m: K.m, kind, vb, fill: () => svgOf(src, vb, done.get(K.k)) });
        pump();
      }
      return blank(src, vb, at + ` data-c3k="${K.k}"`);
    },
  });
  /* the TV re-saves every player's picture as soon as a look changes */
  if (!PH && !off) {
    let lastC = '';
    setInterval(() => {
      const j = JSON.stringify(window.chars || {});
      if (j !== lastC) {
        lastC = j;
        if (G) warm();
      }
    }, 4000);
  }
  if (!PH && !theApp()) load(); // phones: 3D only when a picture is missing (see srvIn) or the maker opens
})();
