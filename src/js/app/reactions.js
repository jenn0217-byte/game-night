/* Reactions shared react */
const Reactions = {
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
    let canvas = this.c.get(k);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = canvas.height = px;
      const ctx = canvas.getContext('2d');
      if (ctx) CH.drawHead(ctx, p, px / 2, px / 2, px / 2, mood);
      if (this.c.size > 40) this.c.clear();
      this.c.set(k, canvas);
    }
    return canvas;
  },
  face(c, p, mood, x, y, r, t, ppu) {
    const e = this.img(p, mood);
    if (!e) return false;
    const R = r * 1.25,
      layer = this.layer(e, p, mood, R, ppu),
      h = this.hop(t),
      k = (1 + 0.25 * h) / 1.25,
      yy = y - 0.22 * r * h;
    c.drawImage(layer, x - R * k, yy - R * k, 2 * R * k, 2 * R * k);
    return true;
  },
  warm(r, ppu, moods) {
    for (const seat of ['p1', 'p2']) {
      let cc = {};
      attempt(() => (cc = CH.get(seat) || {}));
      for (const mood of moods || ['cheer', 'shocked', cc.win || 'cheer', cc.lose || 'cry']) {
        const e = this.img(seat, mood);
        if (!e) {
          attempt(() => CH.img(seat, mood));
          continue;
        }
        let id = this.ids.get(e);
        const px = Math.max(8, Math.ceil(2 * r * 1.25 * ppu));
        if (id && this.c.has(id + '|' + px)) continue;
        this.layer(e, seat, mood, r * 1.25, ppu);
        return;
      }
    }
  },
  winBeat(game) {
    playEffect('thunk', { vol: 0.5 });
    if (!practice || !game || !game.winner || game.winner === 'tie') return;
    setTimeout(() => {
      const currentGame = cur();
      if (!currentGame || currentGame.id !== game.id) return;
      playSound('win');
      throwConfetti(70);
    }, 120);
  },
  holds: {},
  hold(type, fn) {
    this.holds[type] = fn;
    const put = () => {
      const cur0 = window.holdResultCard;
      if (cur0 && cur0.isLeaving) return;
      const prev = cur0;
      const w = game => {
        const hold = game && Reactions.holds[game.type];
        if (hold) {
          try {
            return !!hold(game);
          } catch (_) {
            return false;
          }
        }
        return prev ? prev(game) : false;
      };
      w.isLeaving = 1;
      window.holdResultCard = w;
    };
    setTimeout(put, 0);
    addEventListener('load', () => setTimeout(put, 0));
    setTimeout(put, 1500);
  },
};
