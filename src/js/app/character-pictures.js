/*
 * every 2D character picture becomes a picture of the player's 3D character. ch.js calls
 * C3D.swap(svg, look, mood, kind) from svgBust / svgFull: when the 3D picture of that look is ready
 * it returns an SVG with the same viewBox holding the 3D picture, else it returns the 2D SVG and
 * renders the 3D one in the background (pictures already on screen are swapped in place; C3D.ver goes
 * up so canvas caches redraw). Off with ?no3d, ?no3dpics or no WebGL: the 2D pictures stay.
 */
(function () {
  'use strict';
  const off = (() => {
    try {
      if (/[?&](no3d|no3dpics)\b/.test(location.search)) return true;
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
  const FL = new Map();
  /*
   * never show the old 2D art. Until a 3D picture is ready the spot stays empty; pictures are saved
   * on the phone (localStorage) so the next start (splash, home) shows them at once.
   */
  const PV = (() => {
      try {
        for (const t of Object.keys(localStorage)) /^c3d[345678]:/.test(t) && localStorage.removeItem(t);
      } catch (t) {}
      return 'c3d9:';
    })(),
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
  const saved = k => {
    try {
      return localStorage.getItem(k);
    } catch (_) {
      return null;
    }
  };
  const save = (k, u) => {
    try {
      localStorage.setItem(k, u);
    } catch (_) {
      try {
        for (const x of Object.keys(localStorage)) if (x.startsWith(PV)) localStorage.removeItem(x);
        localStorage.setItem(k, u);
      } catch (e) {
        report(e);
      }
    }
  };
  const blank = (src, vb, at) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" ${at} aria-hidden="true"></svg>`;
  const MOOD = {
    cheer: {
      mouth: 'grin',
      anim: 'cheer',
      t: 0.35,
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
      (loading = import((window.GN3D_ROOT || '/') + 'games/gn3d.js')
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
      FL.set(p.id, out);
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
        } else if (u && /^data:image\/png/.test(u))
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
     let lt = Date.now(),
      n = 0;
    addEventListener(
      'pointerdown',
      () => {
        lt = Date.now();
      },
      { capture: true, passive: true },
    );
    const t = () => {
        n++;
        if (n > 90) return;
        if (busy || queue.length || Date.now() - lt < 2500 || document.hidden || window.__lzHold) {
          setTimeout(t, 1000);
          return;
        }
        try {
          const V = window.GNVB;
          if (V && V.face) V.face();
        } catch (e) {
          report(e);
        }
        setTimeout(t2, 1000);
      },
      t2 = () => {
        if (busy || queue.length || Date.now() - lt < 2500 || document.hidden || window.__lzHold) {
          setTimeout(t2, 1000);
          return;
        }
        warm0();
      };
    setTimeout(t, 2000);
  }
  function warm0() {
    // the players' pictures first, before any screen asks (games draw their HUD once)
    try {
      const CHg = window.CH || window.GNCH;
      if (!CHg || !CHg.get) return;
      const seats = Object.keys(window.chars || {}).concat(['p1', 'p2']);
      for (const p of new Set(seats)) {
        try {
          CHg.mini(p);
          CHg.full(p, 'happy');
        } catch (e) {
          report(e);
        }
      }
    } catch (e) {
      report(e);
    }
  }
  function pump() {
    if (busy || !G || !queue.length) return;
    if (window.__kvRace && performance.now() - window.__kvRace < 1500) {
      setTimeout(pump, 1000);
      return;
    }
    /* no 3D pictures drawn mid-race */ busy = true;
    const j = queue.shift();
    const run = () =>
      G.preload({ c3: j.L })
        .then(() => {
          const ch = { c3: j.L },
            w = j.kind === 'full' ? 220 : 264,
            h = j.kind === 'full' ? 360 : 264; // one picture per look: every viewBox fits it
          const o =
            j.kind === 'full'
              ? { w, h, anim: j.m.anim, t: j.m.tf || j.m.t || 0, y0: -0.02, y1: 1.04 }
              : { w, h, frame: 'head', anim: j.m.anim === 'sulk' ? undefined : j.m.anim, t: j.m.t || 0 };
          done.set(j.k, G.snapshot(ch, o).toDataURL('image/png'));
          C3D.ver++;
          if (j.pk) save(j.pk, done.get(j.k));
          for (const el of document.querySelectorAll(`[data-c3k="${j.k}"]`)) {
            const s =
              el.getAttribute('data-ch') === 'img'
                ? `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ch="img" data-c3="1"><image href="${done.get(j.k)}" width="100" height="100"/></svg>`
                : j.fill();
            if (s) el.outerHTML = s;
          }
          try {
            window.dispatchEvent(new CustomEvent('ch3d', { detail: j.k }));
          } catch (e) {
            report(e);
          }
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
  const C3D = (window.C3D = {
    snap: (look, o) => {
      if (off || !G) return Promise.resolve(null);
      const c = { c3: G.look(look || {}) };
      c.c3.mouth = 'grin';
      return G.preload(c).then(() => {
        const v = G.snapshot(c, o),
          k = document.createElement('canvas');
        k.width = v.width;
        k.height = v.height;
        k.getContext('2d').drawImage(v, 0, 0);
        return k;
      });
    },
    ver: 0,
    load,
    ready: () => !!G,
    /* fill the ready 3D pictures inside a tree that is not in the page yet (pump only reaches elements in the document) */
    fill(root) {
      try {
        if (off || !G || !root || !root.querySelectorAll) return;
        for (const el of [...root.querySelectorAll('[data-c3w]')]) {
          const o = FL.get(el.getAttribute('data-c3w'));
          if (o != null && el.getAttribute('data-ch') !== 'img' && el.parentNode) el.outerHTML = o;
        }
        for (const el of [...root.querySelectorAll('[data-c3k]')]) {
          const u = done.get(el.getAttribute('data-c3k'));
          if (!u || !el.parentNode) continue;
          if (el.getAttribute('data-ch') === 'img') {
            el.outerHTML = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ch="img" data-c3="1"><image href="${u}" width="100" height="100"/></svg>`;
            continue;
          }
          const vb = (el.getAttribute('viewBox') || '')
            .trim()
            .split(/[\s,]+/)
            .map(Number);
          if (vb.length !== 4 || vb.some(isNaN)) continue;
          el.outerHTML = svgOf(el.outerHTML, vb, u);
        }
      } catch (e) {
        console.warn('3D fill', e && e.message);
      }
    },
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
        load();
        if (sv) return svgOf(src, vb, sv);
        // the same picture asked for again keeps its place in the line
        const waiting = pend.find(p => p.src === src && p.pk === pk),
          id = waiting ? waiting.id : 'w' + ++pid;
        if (!waiting) pend.push({ id, src, look, mood, kind, pk });
        return blank(src, vb, at + ` data-c3w="${id}"`);
      }
      let K;
      try {
        K = keyOf(look, mood, kind, vb);
      } catch (_) {
        return src;
      }
      const u = done.get(K.k) || sv;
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
  load();
   setInterval(() => {
    try {
      if (G && !document.hidden && document.querySelector('[data-c3k]')) C3D.fill(document.body);
    } catch (e) {
      report(e);
    }
  }, 1000);
})();
