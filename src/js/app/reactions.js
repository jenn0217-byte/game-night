/* GNR shared react */
const GNR = {
  c: new Map(),
  ids: new WeakMap(),
  n: 0,
  hop(t) {
    const eo = u => 1 - Math.pow(1 - u, 3),
      io = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
    return t < 0 ? 0 : t < 0.12 ? eo(t / 0.12) : t < 0.32 ? 1 - io((t - 0.12) / 0.2) : 0;
  },
  /* CH.img builds a JSON key every call: remember the image per player+mood until the characters change */
  im: {},
  imC: null,
  img(p, mood) {
    if (this.imC !== window.chars) {
      this.imC = window.chars;
      this.im = {};
    }
    const k = p + '|' + mood;
    let e = this.im[k];
    if (!e || !e.complete) {
      try {
        e = CH.img(p, mood);
      } catch (_) {
        e = null;
      }
      this.im[k] = e;
    }
    return e && e.complete && e.naturalWidth ? e : null;
  },
  layer(e, p, mood, R, ppu) {
    let id = this.ids.get(e);
    if (!id) {
      id = ++this.n;
      this.ids.set(e, id);
    }
    const px = Math.max(8, Math.ceil(2 * R * ppu)),
      k = id + '|' + px;
    let L = this.c.get(k);
    if (!L) {
      L = document.createElement('canvas');
      L.width = L.height = px;
      const x = L.getContext('2d');
      if (x) CH.drawHead(x, p, px / 2, px / 2, px / 2, mood);
      if (this.c.size > 40) this.c.clear();
      this.c.set(k, L);
    }
    return L;
  },
  face(c, p, mood, x, y, r, t, ppu) {
    const e = this.img(p, mood);
    if (!e) return false;
    const R = r * 1.25,
      L = this.layer(e, p, mood, R, ppu),
      h = this.hop(t),
      k = (1 + 0.25 * h) / 1.25,
      yy = y - 0.22 * r * h;
    c.drawImage(L, x - R * k, yy - R * k, 2 * R * k, 2 * R * k);
    return true;
  },
  warm(r, ppu, moods) {
    for (const p of ['p1', 'p2']) {
      let cc = {};
      try {
        cc = CH.get(p) || {};
      } catch (e) {
        report(e);
      }
      for (const m of moods || ['cheer', 'shocked', cc.win || 'cheer', cc.lose || 'cry']) {
        const e = this.img(p, m);
        if (!e) {
          try {
            CH.img(p, m);
          } catch (e) {
            report(e);
          }
          continue;
        }
        let id = this.ids.get(e);
        const px = Math.max(8, Math.ceil(2 * r * 1.25 * ppu));
        if (id && this.c.has(id + '|' + px)) continue;
        this.layer(e, p, m, r * 1.25, ppu);
        return;
      }
    }
  },
  winBeat(g) {
    try {
      gnFx('thunk', { vol: 0.5 });
    } catch (e) {
      report(e);
    }
    if (!practice || !g || !g.winner || g.winner === 'tie') return;
    setTimeout(() => {
      try {
        const g2 = cur();
        if (!g2 || g2.id !== g.id) return;
        gnSfx('win');
        gnConfetti(70);
      } catch (e) {
        report(e);
      }
    }, 120);
  },
  holds: {},
  hold(type, fn) {
    this.holds[type] = fn;
    const put = () => {
      const cur0 = window.__resHold;
      if (cur0 && cur0.__gnr) return;
      const prev = cur0;
      const w = g => {
        const f = g && GNR.holds[g.type];
        if (f) {
          try {
            return !!f(g);
          } catch (_) {
            return false;
          }
        }
        return prev ? prev(g) : false;
      };
      w.__gnr = 1;
      window.__resHold = w;
    };
    setTimeout(put, 0);
    addEventListener('load', () => setTimeout(put, 0));
    setTimeout(put, 1500);
  },
};
