/* the result moment: once per finished game, both characters with their win / lose faces */
/* moving pictures of a player's own 3D character. SL = picture name: [slot in the clip, mouth] */
/* pictures of a player's own character stay on the phone, by look, for this app version */
window.KeptPictures = (() => {
  const C = () => (!window.caches ? Promise.reject(0) : caches.open('gn-dnpics')),
    V = () => (typeof GN_VER !== 'undefined' ? GN_VER : 0),
    U = (k, n) => {
      let a = 5381,
        b = 52711;
      for (let i = 0; i < k.length; i++) {
        const c = k.charCodeAt(i);
        a = ((a * 33) ^ c) | 0;
        b = (b * 31 + c) | 0;
      }
      return new URL(
        'dnpic/' + V() + '/w' + (a >>> 0).toString(36) + (b >>> 0).toString(36) + k.length + '-' + n,
        document.baseURI,
      ).href;
    };
  return {
    async get(k, n) {
      try {
        const r = await (await C()).match(U(k, n));
        if (!r || Date.now() - (+r.headers.get('x-t') || 0) > 2592e5) return null;
        const u = URL.createObjectURL(await r.blob());
        try {
          const im = new Image();
          im.src = u;
          await im.decode();
          const c = document.createElement('canvas');
          c.width = im.naturalWidth;
          c.height = im.naturalHeight;
          c.getContext('2d').drawImage(im, 0, 0);
          return c;
        } finally {
          URL.revokeObjectURL(u);
        }
      } catch (_) {
        return null;
      }
    },
    put(k, n, cv) {
      attempt(() => {
        const u = U(k, n);
        cv.toBlob(async b => {
          try {
            if (!b) return;
            const c = await C(),
              v = '/dnpic/' + V() + '/';
            if (!this.cl) {
              this.cl = 1;
              for (const x of await c.keys()) if (!x.url.includes(v)) await c.delete(x);
            }
            await c.put(u, new Response(b, { headers: { 'content-type': 'image/png', 'x-t': String(Date.now()) } }));
          } catch (e) {
            report(e);
          }
        }, 'image/png');
      });
    },
  };
})();
window.DanceSteps = (() => {
  const SL = {
      g: [12, 'grin'],
      a: [9, 'grin'],
      a2: [8.5, ''],
      b: [11, 'grin'],
      b2: [10.5, ''],
      l0: [1, 'grin'],
      l02: [0.5, ''],
      l1: [3, 'grin'],
      l12: [2.5, ''],
      l2: [5, 'grin'],
      l22: [4.5, ''],
      l3: [7, 'grin'],
      l32: [6.5, ''],
      m: [13, 'oh'],
      w: [15, 'grin'],
    },
    ALL = Object.keys(SL),
    by = new Map();
  let G = null,
    emo = null,
    dead = false,
    chain = Promise.resolve();
  async function clip(ch) {
    if (G.clip('dance_set')) return true;
    emo = emo || import((window.models3dRoot || '/') + 'games/gnemote.js?v=3');
    const m = await emo,
      P = G.make(ch);
    try {
      m.install(G, P);
    } finally {
      attempt(() => G.people.delete(P));
      attempt(() => P.dispose());
    }
    return !!G.clip('dance_set');
  }
  async function make(ch, o, names) {
    const kk = JSON.stringify(ch);
    for (const n of names)
      if (!o.im[n]) {
        const c = await KeptPictures.get(kk, n);
        if (!c) break;
        o.im[n] = c;
      }
    if (names.every(n => o.im[n])) return;
    G = G || (window.Models3d ? await window.Models3d() : null);
    if (!G) {
      dead = true;
      return;
    }
    await G.preload({ c3: G.look(ch) });
    if (!(await clip(ch))) {
      dead = true;
      return;
    }
    for (const n of names) {
      if (o.im[n]) continue;
      const L = G.look(ch),
        [sl, mo] = SL[n];
      if (mo) L.mouth = mo;
      o.im[n] = await G.snapshotSoon(
        { c3: L },
        { w: 380, h: 400, anim: 'dance_set', t: Math.min(3.199, sl * 0.2), y0: -0.05, y1: 1.12 },
      );
      KeptPictures.put(kk, n, o.im[n]);
      await new Promise(r => setTimeout(r, 28));
    }
  }
  return {
    ALL,
    get(ch, names) {
      if (dead || !ch) return null;
      let k;
      k = JSON.stringify(ch);
      let o = by.get(k);
      if (!o) {
        if (by.size > 3) by.delete(by.keys().next().value);
        by.set(k, (o = { im: {}, ask: '' }));
      }
      names = names || ALL;
      if (names.every(n => o.im[n])) return o.im;
      const q = names.join();
      if (o.ask !== q) {
        o.ask = q;
        const c = JSON.parse(k);
        chain = chain
          .then(() => make(c, o, names))
          .catch(e => {
            console.warn('dance frames', e && e.message);
            dead = true;
          });
      }
      return null;
    },
  };
})();
/* the win move a player picked in the shop (Moonwalk, Spin...), drawn live from their own 3D character */
window.WinMoves = (() => {
  const SIDE = { moonwalk: 0.75 }, // turned a little, so the slide backwards shows
    REST = 0.5,
    TAN = Math.tan((15 * Math.PI) / 180);
  let emotes = null;
  const move = ch => (window.GameItems ? GameItems.move(ch) : '');
  async function parts(ch) {
    const G = window.Models3d ? await window.Models3d() : null;
    if (!G) throw new Error('no 3D here');
    emotes = emotes || import((window.models3dRoot || '/') + 'games/gnemote.js?v=3');
    const [m] = await Promise.all([emotes, G.preload({ c3: G.look(ch) })]);
    return { G, m };
  }
  /* the character on its own small stage: draw(dt) paints one frame into `canvas` */
  async function stage(ch, w, h, dpr) {
    const name = move(ch),
      { G, m } = await parts(ch),
      T = G.T,
      look = G.look(ch);
    look.mouth = 'grin';
    const P = G.make({ c3: look }),
      R = new T.WebGLRenderer({ antialias: true, alpha: true });
    G.people.delete(P); // only this stage moves it
    const off = () => {
      for (const end of [() => P.dispose(), () => R.dispose(), () => R.forceContextLoss()]) attempt(() => end());
    };
    try {
      m.install(G, P);
      if (!G.clip(name)) m.install(G, P, name);
      if (!G.clip(name)) throw new Error('no move ' + name);
      R.outputColorSpace = T.SRGBColorSpace;
      R.setPixelRatio(dpr);
      R.setSize(w, h, false);
      const sc = new T.Scene(),
        cam = new T.PerspectiveCamera(30, w / h, 0.05, 50);
      G.lights(sc);
      sc.add(P.root);
      P.shadow.visible = false;
      P.update(0.001);
      P.root.updateMatrixWorld(true);
      const box = new T.Box3().setFromObject(P.root),
        head = P.bones.head,
        top = new T.Vector3(head.getWorldPosition(new T.Vector3()).x, box.max.y, 0),
        onHead = [top, top.clone().add(new T.Vector3(0, 0.1, 0))].map(v => head.worldToLocal(v.clone())),
        yaw = SIDE[name] || 0;
      if (R.compileAsync) await R.compileAsync(sc, cam);
      let rest = 0;
      P.root.rotation.y = yaw;
      P.play(name, { fade: 0.2 });
      return {
        name,
        off,
        canvas: R.domElement,
        tall: box.max.y,
        /* px = pixels per unit of height, foot = pixels under the feet */
        view(px, foot) {
          const high = h / px,
            cy = high / 2 - foot / px;
          cam.position.set(0, cy, high / 2 / TAN);
          cam.lookAt(0, cy, 0);
          cam.updateMatrixWorld(true);
        },
        draw(dt) {
          P.update(dt);
          if (P.t >= P.len && (rest += dt) > REST) {
            rest = 0;
            P.play(name, { fade: 0.2 });
          }
          /* a move that travels stays in the middle of the card */
          const z = P.bones.hips.getWorldPosition(new T.Vector3());
          cam.position.x += (z.x * 0.6 - cam.position.x) * Math.min(1, dt * 6);
          R.render(sc, cam);
        },
        /* where the crown sits: x, y in pixels and its tilt */
        crown() {
          const [a, b] = onHead.map(v => {
            const q = head.localToWorld(v.clone()).project(cam);
            return [((q.x + 1) / 2) * w, ((1 - q.y) / 2) * h];
          });
          return { x: a[0], y: a[1], tilt: Math.atan2(b[0] - a[0], a[1] - b[1]) };
        },
      };
    } catch (e) {
      off();
      throw e;
    }
  }
  return {
    move,
    stage,
    warm(ch) {
      if (move(ch)) parts(ch).catch(e => console.warn('win move', e && e.message));
    },
  };
})();
// the first frames of a dance can take a slow phone a second or two: it counts as seen after them
const danceSeen = card =>
  requestAnimationFrame(() => requestAnimationFrame(() => card.dispatchEvent(new Event('dancing'))));
const winnerDances = looks => looks.length > 0 && !LESS_MOTION;
/* the winner on the result card dances: the win move they picked, or our own dance when they have none */
function winnerDance(o, looks) {
  if (!winnerDances(looks)) return;
  const SEQ = ['a', 'b', 'a', 'b', 'l2', 'l1', 'l2', 'l1', 'l0', 'l3', 'l0', 'l3'],
    N = ['a2', 'a', 'b2', 'b', 'l22', 'l2', 'l12', 'l1', 'l02', 'l0', 'l32', 'l3'],
    BT = 430;
  const crown = (x, s) => {
    x.scale(s, s);
    x.beginPath();
    for (const [i, [a, e]] of [
      [-20, 3],
      [-17, -18],
      [-8, -8],
      [0, -22],
      [8, -8],
      [17, -18],
      [20, 3],
    ].entries())
      i ? x.lineTo(a, e) : x.moveTo(a, e);
    x.closePath();
    x.lineJoin = 'round';
    x.lineWidth = 2.4;
    x.strokeStyle = '#fff';
    x.stroke();
    x.fillStyle = '#F2559A';
    x.fill();
    x.fillStyle = '#9B6BFF';
    for (const [a, e] of [
      [-17, -19],
      [0, -23],
      [17, -19],
    ]) {
      x.beginPath();
      x.arc(a, e, 2.6, 0, 7);
      x.fill();
    }
  };
  const box = im => {
    if (im._b) return im._b;
    const w = im.width || im.naturalWidth,
      h = im.height || im.naturalHeight,
      q = 4,
      v = document.createElement('canvas');
    v.width = Math.ceil(w / q);
    v.height = Math.ceil(h / q);
    const x = v.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0, v.width, v.height);
    const d = x.getImageData(0, 0, v.width, v.height).data;
    let t = -1,
      b = 0,
      tx = 0,
      tn = 0;
    for (let y = 0; y < v.height; y++)
      for (let i = 0; i < v.width; i++)
        if (d[(y * v.width + i) * 4 + 3] > 90) {
          if (t < 0) t = y;
          b = y;
          if (y < t + 4) {
            tx += i;
            tn++;
          }
        }
    return (im._b = t < 0 ? null : { t: t * q, b: (b + 1) * q, x: (tx / tn) * q + q / 2, w, h });
  };
  looks.forEach(([ch, i]) => {
    const col = o.querySelectorAll('.chrespair>div')[i];
    if (!col) return;
    let tries = 0;
    const wait = () => {
      if ((!o.isConnected && tries > 5) || o.classList.contains('out')) return;
      const F = DanceSteps.get(ch, N);
      if (!F) {
        if (++tries < 160) setTimeout(wait, 110);
        return;
      }
      go(F);
    };
    const go = F => {
      const sv = col.querySelector('svg'),
        hi = sv && sv.querySelector('image');
      if (!hi) return;
      const src = new Image();
      src.onload = () => {
        const B = box(src),
          R = box(F.a2);
        if (!B || !R || !o.isConnected) return;
        /* where the still picture stands on the card (its jump finished or cut short) */
        sv.style.setProperty('animation', 'none', 'important');
        const sr = sv.getBoundingClientRect(),
          cr = col.getBoundingClientRect(),
          k0 = col.offsetWidth / cr.width || 1,
          W = sr.width * k0,
          H = sr.height * k0,
          k = Math.min(W / B.w, H / B.h),
          fig = (B.b - B.t) * k,
          feet = (sr.top - cr.top) * k0 + H - (B.h - B.b) * k,
          cx = (sr.left - cr.left) * k0 + W / 2,
          z = fig / (R.b - R.t),
          CW = Math.ceil(col.offsetWidth + 20),
          CH_ = Math.ceil(fig * 1.55),
          dp = Math.min(2.5, devicePixelRatio || 1);
        const c = document.createElement('canvas');
        c.className = 'wkwd';
        c.width = CW * dp;
        c.height = CH_ * dp;
        c.setAttribute('aria-hidden', 'true');
        c.style.cssText = `position:absolute;z-index:2;pointer-events:none;width:${CW}px;height:${CH_}px;left:${cx - CW / 2}px;top:${feet - CH_ + 8}px`;
        col.appendChild(c);
        sv.style.visibility = 'hidden';
        col.classList.add('wkdn');
        danceSeen(o);
        const x = c.getContext('2d'),
          t0 = performance.now();
        (function f() {
          if (!c.isConnected) return;
          requestAnimationFrame(f);
          const t = performance.now() - t0,
            b = t / BT,
            n = Math.floor(b),
            p = b - n,
            nm = SEQ[n % SEQ.length],
            im = F[p < 0.17 || p > 0.86 ? nm + '2' : nm],
            up = Math.sin(Math.PI * p),
            gr = 1 + 0.16 * Math.min(1, t / 320),
            q = z * gr,
            hop = (nm === 'l2' ? 0.07 : 0.025) * fig * up,
            sq = 1 - (1 - up) * 0.03;
          x.setTransform(dp, 0, 0, dp, 0, 0);
          x.clearRect(0, 0, CW, CH_);
          x.save();
          x.translate(CW / 2, CH_ - 8 - hop);
          x.scale(1 / Math.sqrt(sq), sq);
          x.drawImage(im, -190 * q, -R.b * q, 380 * q, 400 * q);
          const h = box(im);
          if (h) {
            const s = fig * gr * 0.0062;
            x.translate((h.x - 190) * q, (h.t - R.b) * q + s * 2.5);
            x.rotate((h.x - 190) * 0.006);
            crown(x, s);
          }
          x.restore();
        })();
      };
      src.src = hi.getAttribute('href') || hi.href.baseVal;
    };
    /* the picked move, in the place of the still picture */
    const live = async () => {
      let sv, hi;
      for (let i = 0; i < 60; i++) {
        sv = col.querySelector('svg');
        hi = sv && sv.querySelector('image');
        if (hi || o.classList.contains('out')) break;
        await new Promise(r => setTimeout(r, 100));
      }
      if (!hi) throw new Error('no picture to dance from');
      const src = new Image();
      src.src = hi.getAttribute('href') || hi.href.baseVal;
      await src.decode();
      const B = box(src);
      if (!B) throw new Error('empty picture');
      sv.style.setProperty('animation', 'none', 'important');
      const sr = sv.getBoundingClientRect(),
        cr = col.getBoundingClientRect(),
        k0 = col.offsetWidth / cr.width || 1,
        W = sr.width * k0,
        H = sr.height * k0,
        k = Math.min(W / B.w, H / B.h),
        fig = (B.b - B.t) * k,
        feet = (sr.top - cr.top) * k0 + H - (B.h - B.b) * k,
        cx = (sr.left - cr.left) * k0 + W / 2,
        CW = Math.ceil(Math.max(col.offsetWidth + 20, fig * 1.3)),
        CH_ = Math.ceil(fig * 1.55),
        dp = Math.min(2.5, devicePixelRatio || 1),
        show = await WinMoves.stage(ch, CW, CH_, dp);
      if (!o.isConnected || o.classList.contains('out')) return show.off();
      // someone who wears a crown already does not get the drawn one on top
      const worn = (((ch.c3 && ch.c3.shop) || ch.shop || {}).wear || {})['w-head'],
        crowned = worn === 'w-crown' || worn === 'h-tiara';
      const c = document.createElement('canvas'),
        x = c.getContext('2d');
      c.className = 'wkwd';
      c.dataset.move = show.name;
      c.width = show.canvas.width;
      c.height = show.canvas.height;
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = `position:absolute;z-index:2;pointer-events:none;width:${CW}px;height:${CH_}px;left:${cx - CW / 2}px;top:${feet - CH_ + 8}px`;
      show.view((fig * 1.1) / show.tall, 8);
      col.appendChild(c);
      sv.style.visibility = 'hidden';
      col.classList.add('wkdn');
      danceSeen(o);
      let last = performance.now();
      (function f() {
        if (!c.isConnected) return show.off();
        requestAnimationFrame(f);
        const now = performance.now();
        show.draw(Math.min(0.05, (now - last) / 1000));
        last = now;
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.clearRect(0, 0, c.width, c.height);
        x.drawImage(show.canvas, 0, 0);
        x.setTransform(dp, 0, 0, dp, 0, 0);
        if (crowned) return;
        const at = show.crown(),
          s = fig * 0.0068;
        x.translate(at.x, at.y + s * 2.5);
        x.rotate(at.tilt);
        crown(x, s);
      })();
    };
    if (WinMoves.move(ch))
      setTimeout(
        () =>
          live().catch(e => {
            console.warn('win move', e && e.message);
            wait();
          }),
        250,
      );
    else setTimeout(wait, 250);
  });
}
/* The win card goes away after 10 seconds and stays once somebody touches it.
   On a slow phone it waits a little longer, so the winner's dance is seen too. */
const CARD_MS = 10000,
  CARD_MAX_MS = 18000,
  DANCE_MS = 4000;
function closeByItself(card, dances) {
  const shown = performance.now();
  let timer;
  const closeAt = ms => {
    clearTimeout(timer);
    timer = setTimeout(
      () => {
        if (card.isConnected) card.classList.add('out');
        setTimeout(() => card.remove(), 400);
      },
      ms - (performance.now() - shown),
    );
  };
  closeAt(dances ? CARD_MAX_MS : CARD_MS);
  const dancing = () => closeAt(Math.max(CARD_MS, performance.now() - shown + DANCE_MS));
  card.addEventListener('dancing', dancing, { once: true });
  card.addEventListener(
    'pointerdown',
    () => {
      clearTimeout(timer);
      card.removeEventListener('dancing', dancing);
    },
    { once: true },
  );
}
const LAUNCH = 1793386000000;
const TOGETHER = /^xword$/; // a game you finish as a team: nobody wins or ties
function resultMoment(g) {
  try {
    if (
      !g ||
      g.status !== 'done' ||
      !(g.winner === 'p1' || g.winner === 'p2' || (g.winner === 'tie' && !TOGETHER.test(g.type))) ||
      (g.updatedAt || 0) < LAUNCH
    )
      return;
    if (window.holdResultCard && window.holdResultCard(g)) {
      setTimeout(
        () => {
          resultMoment(games.find(x => x.id === g.id) || g);
        },
        G[g.type] && G[g.type].fastRes ? 16 : 400,
      );
      return;
    }
    const key = 'gn-chres-' + g.id;
    if (Saved.get(key)) return;
    Saved.set(key, '1');
    if (route.screen === 'game' && route.id && route.id !== g.id) return;
    const tie = g.winner === 'tie',
      w = tie ? me || 'p1' : g.winner,
      l = w === 'p1' ? 'p2' : 'p1',
      W = { ...get(w) },
      L = { ...get(l) },
      mineWon = !tie && w === me,
      mw = tie ? 'happy' : W.win || 'cheer',
      ml = tie ? 'happy' : L.lose || 'pout';
    let rline = '';
    attempt(() => (rline = (G[g.type] && G[g.type].resLine && G[g.type].resLine(g)) || ''));
    if (!LESS_MOTION) (tie ? [W, L] : [W]).forEach(WinMoves.warm);
    const o = document.createElement('div');
    o.className = 'chres';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-label', 'Result');
    if (tie) o.classList.add('tie');
    o.dataset.gid = g.id;
    o.dataset.w = String(g.winner);
    o.dataset.key = key;
    o.innerHTML = `<div class="chrescard"><span class="lvp ${tie ? 'tie' : mineWon ? 'win' : 'lose'}" aria-hidden="true"><i></i></span><b class="chrescap ${tie ? 'tie' : mineWon ? 'win' : 'lose'}">${tie ? 'It’s a tie!' : mineWon ? 'You won!' : esc(nameOf(w)) + ' won!'}</b>${rline ? `<small class="chresline">${esc(rline)}</small>` : ''}<div class="chrespair"><div>${svgFull(W, mw).replace('<svg ', `<svg class="chm-${mw}" `)}<span>${esc(nameOf(w))}</span></div><div>${svgFull(L, ml).replace('<svg ', `<svg class="chm-${ml}" `)}<span>${esc(nameOf(l))}</span></div></div><div class="chresbtns"><button class="btn" data-act="rematch" data-id="${g.id}">Play again</button><button class="btn ghost" type="button">Close</button></div></div>`;
    o.addEventListener('click', e => {
      const t = e.target;
      if (t && t !== o && t.closest && t.closest('.chrescard') && !t.closest('button')) return;
      o.remove();
      // a tap on the dimmed area that lands on the Join rematch button under the card joins it
      if (e.target === o) {
        const u = document.elementFromPoint(e.clientX, e.clientY),
          b = u && u.closest && u.closest('.rejoin');
        if (b) b.click();
      }
    });
    /*
     * lay the card out once, unseen, while the end of the game is still playing
     */
    let pre = null;
    attempt(() => {
      pre = document.createElement('div');
      pre.className = 'gnkeep chrespre';
      pre.setAttribute('aria-hidden', 'true');
      pre.style.cssText = 'position:fixed;inset:0;opacity:.012;pointer-events:none;z-index:9998;contain:strict';
      const c = o.cloneNode(true);
      c.style.animation = 'none';
      c.style.position = 'absolute';
      attempt(() => window.HeadExtras?.figs?.(c));
      c.querySelectorAll('[data-act]').forEach(b => b.removeAttribute('data-act'));
      pre.appendChild(c);
      const put = () => {
        if (pre && !o.isConnected) document.body.appendChild(pre);
      };
      requestAnimationFrame(() => setTimeout(put, 0));
    });
    const nf = fn => {
      let d = 0;
      const go = () => {
        if (!d) {
          d = 1;
          attempt(() => fn());
        }
      };
      requestAnimationFrame(() => setTimeout(go, 0));
      setTimeout(go, 160);
    };
    /*
     * the moment: a beat on the final move, then the card; confetti and a win tap for the winner, a
     * quiet card for the loser
     */
    setTimeout(
      () => {
        if (route.screen === 'game' && route.id && route.id !== g.id) {
          if (pre) pre.remove();
          pre = null;
          return;
        }
        attempt(() => window.syncCharacterRow?.(o));
        attempt(() => window.C3D?.fill?.(o));
        attempt(() => window.HeadExtras?.figs?.(o));
        document.body.appendChild(o);
        const dancers = tie
          ? [
              [get(w), 0],
              [get(l), 1],
            ]
          : [[get(w), 0]];
        attempt(() => winnerDance(o, dancers));
        nf(() => {
          if (pre) pre.remove();
          pre = null;
          attempt(() => {
            if (tie) {
              playSound('ding');
              setTimeout(() => {
                playEffect('coin', { pitch: 0.84 });
              }, 200);
            } else if (!quietResult(g)) playSound(mineWon ? 'win' : 'lose');
          });
          if ((mineWon || tie) && !quietResult(g))
            nf(() => {
              hitFeel(tie ? 'soft' : 'win');
              nf(() => {
                throwConfetti(tie ? 50 : undefined);
              });
            });
        });
        closeByItself(o, winnerDances(dancers));
      },
      G[g.type] && G[g.type].resBeat != null ? G[g.type].resBeat : 400,
    );
  } catch (e) {
    report(e);
  }
}
function quietResult(g) {
  try {
    const R = g && window.askForNewGame && window.askForNewGame[g.type];
    if (R) return !!R(g);
  } catch (e) {
    report(e);
  }
  try {
    return !!(g && G[g.type] && G[g.type].resQuiet && G[g.type].resQuiet(g));
  } catch (_) {
    return false;
  }
}
const IMG = {};
function img(p, mood) {
  const c = get(p),
    k = p + '|' + (mood || '') + '|' + JSON.stringify(c) + '|' + (window.C3D ? C3D.ver : 0);
  let e = IMG[k];
  if (!e) {
    e = IMG[k] = new Image();
    e.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(svgBust(seas(c), mood || '').replace('<svg ', '<svg width="264" height="264" '));
  }
  return e;
}
function drawHead(cx, p, x, y, r, mood) {
  const e = img(p, mood);
  if (!e.complete || !e.naturalWidth) return false;
  cx.save();
  cx.beginPath();
  cx.arc(x, y, r, 0, 7);
  cx.clip();
  cx.fillStyle = '#fff';
  cx.fill();
  cx.drawImage(e, x - r, y - r, 2 * r, 2 * r);
  cx.restore();
  return true;
}
function preload() {
  ['p1', 'p2'].forEach(p => img(p));
}
function vb(p, mood, pose) {
  const bd = body(p, pose || mood),
    pm = pose || mood,
    top = pm === 'cheer' || pm === 'shocked' || pm === 'cry' ? -6 : 4;
  return [top, bd.H - top];
}
return {
  vb,
  img,
  drawHead,
  preload,
  get,
  mini,
  full,
  svgHead,
  svgFull,
  svgBust,
  view,
  paint: repaint,
  open,
  resultMoment,
  editing: () => E,
  save: () => {
    E.dirty = false;
    return E.d;
  },
  pupData: p => {
    const skin = SKIN[p.skin],
      hc = HAIRC[p.hc],
      ex = earX(p),
      VB = '<svg viewBox="14 2 172 194" xmlns="http://www.w3.org/2000/svg">';
    const backHead =
      VB +
      hairBack(p, hc) +
      face(p, skin) +
      `<circle cx="${100 - ex}" cy="120" r="12" fill="${skin}"/><circle cx="${100 + ex}" cy="120" r="12" fill="${skin}"/>` +
      `<path d="M38 112 Q36 38 100 36 Q164 38 162 112 Q164 150 128 160 Q100 166 72 160 Q36 150 38 112Z" fill="${hc}"/><path d="M70 52 Q96 42 124 48" stroke="#fff" stroke-opacity=".22" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      hat(p) +
      '</svg>';
    return {
      skin,
      neck: shade(skin, -0.08),
      hair: hc,
      shirt: CLOTH[p.tc],
      shirt2: CLOTH[p.tc2],
      pants: PANTS[p.pc],
      shoe: CLOTH[p.shoe],
      top: p.top,
      bot: p.bot,
      b: p.b,
      h: p.h,
      front: svgHead(p, 'happy'),
      cheer: svgHead(p, 'cheer'),
      sad: svgHead(p, 'pout'),
      angry: svgHead(p, 'angry'),
      back: backHead,
    };
  },
  npc: (seed, over) => {
    let x = (seed * 2654435761) >>> 0;
    const R = () => {
        x = (x + 0x6d2b79f5) >>> 0;
        let t = x;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      },
      r = n => Math.floor(R() * n),
      f = (a, c) => +(a + R() * (c - a)).toFixed(2);
    return Object.assign(
      {},
      BASE,
      {
        skin: r(SKIN.length),
        face: r(6),
        fw: f(0.92, 1.08),
        blush: r(2),
        blc: r(4),
        freck: 0,
        mole: 0,
        dimp: 0,
        paint: 0,
        hb: r(6),
        hf: r(12),
        hc: r(10),
        flip: r(2),
        streak: 0,
        hacc: 0,
        haccc: 0,
        eye: r(8),
        ec: r(EYEC.length),
        es: f(0.9, 1.1),
        ey: 0,
        eg: 22 + r(6),
        et: 0,
        shadow: 0,
        brow: r(6),
        bw: 1,
        by: 0,
        nose: r(6),
        ns: 1,
        ny: 0,
        mouth: r(8),
        lc: r(LIPC.length),
        ms: 1,
        my: 0,
        fh: r(4) === 0 ? 1 + r(4) : 0,
        gl: 0,
        gc: 0,
        ear: 0,
        nring: 0,
        top: 0,
        tc: r(CLOTH.length),
        tc2: r(CLOTH.length),
        bot: 0,
        pc: r(PANTS.length),
        shoe: r(CLOTH.length),
        h: 1,
        b: 1,
        hat: 0,
        hatc: 0,
      },
      over || {},
    );
  },
};
