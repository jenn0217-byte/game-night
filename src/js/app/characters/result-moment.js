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
        const charCode = k.charCodeAt(i);
        a = ((a * 33) ^ charCode) | 0;
        b = (b * 31 + charCode) | 0;
      }
      return new URL(
        'dnpic/' + V() + '/w' + (a >>> 0).toString(36) + (b >>> 0).toString(36) + k.length + '-' + n,
        document.baseURI,
      ).href;
    };
  return {
    async get(k, n) {
      try {
        const match = await (await C()).match(U(k, n));
        if (!match || Date.now() - (+match.headers.get('x-t') || 0) > 2592e5) return null;
        const url = URL.createObjectURL(await match.blob());
        try {
          const image = new Image();
          image.src = url;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          canvas.getContext('2d').drawImage(image, 0, 0);
          return canvas;
        } finally {
          URL.revokeObjectURL(url);
        }
      } catch (_) {
        return null;
      }
    },
    put(k, n, canvas) {
      attempt(() => {
        const u = U(k, n);
        canvas.toBlob(async b => {
          try {
            if (!b) return;
            const c = await C(),
              v = '/dnpic/' + V() + '/';
            if (!this.cl) {
              this.cl = 1;
              for (const x of await c.keys()) if (!x.url.includes(v)) await c.delete(x);
            }
            await c.put(u, new Response(b, { headers: { 'content-type': 'image/png', 'x-t': String(Date.now()) } }));
          } catch (error) {
            report(error);
          }
        }, 'image/png');
      });
    },
  };
})();
window.DanceSteps = (() => {
  const MOVES = {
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
    ALL = Object.keys(MOVES),
    by = new Map();
  let gamePlayers = null,
    emo = null,
    dead = false,
    chain = Promise.resolve();
  async function clip(ch) {
    if (gamePlayers.clip('dance_set')) return true;
    emo = emo || import((window.models3dRoot || '/') + 'games/gnemote.js?v=3');
    const m = await emo,
      P = gamePlayers.make(ch);
    try {
      m.install(gamePlayers, P);
    } finally {
      attempt(() => gamePlayers.people.delete(P));
      attempt(() => P.dispose());
    }
    return !!gamePlayers.clip('dance_set');
  }
  async function make(ch, options, names) {
    const kk = JSON.stringify(ch);
    for (const n of names)
      if (!options.im[n]) {
        const c = await KeptPictures.get(kk, n);
        if (!c) break;
        options.im[n] = c;
      }
    if (names.every(n => options.im[n])) return;
    gamePlayers = gamePlayers || (window.Models3d ? await window.Models3d() : null);
    if (!gamePlayers) {
      dead = true;
      return;
    }
    await gamePlayers.preload({ c3: gamePlayers.look(ch) });
    if (!(await clip(ch))) {
      dead = true;
      return;
    }
    for (const n of names) {
      if (options.im[n]) continue;
      const L = gamePlayers.look(ch),
        [sl, mo] = MOVES[n];
      if (mo) L.mouth = mo;
      options.im[n] = await gamePlayers.snapshotSoon(
        { c3: L },
        { w: 380, h: 400, anim: 'dance_set', t: Math.min(3.199, sl * 0.2), y0: -0.05, y1: 1.12 },
      );
      KeptPictures.put(kk, n, options.im[n]);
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
    /* the first few are enough to sway to the beat while the rest are made */
    early(ch) {
      const o = ch && by.get(JSON.stringify(ch));
      return o && o.im.b2 ? o.im : null;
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
      { G: kit, m } = await parts(ch),
      THREE = kit.T,
      look = kit.look(ch);
    look.mouth = 'grin';
    const figure = kit.make({ c3: look }),
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    kit.people.delete(figure); // only this stage moves it
    const off = () => {
      for (const end of [() => figure.dispose(), () => renderer.dispose(), () => renderer.forceContextLoss()])
        attempt(() => end());
    };
    try {
      m.install(kit, figure);
      if (!kit.clip(name)) m.install(kit, figure, name);
      if (!kit.clip(name)) throw new Error('no move ' + name);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      const scene = new THREE.Scene(),
        cam = new THREE.PerspectiveCamera(30, w / h, 0.05, 50);
      kit.lights(scene);
      scene.add(figure.root);
      figure.shadow.visible = false;
      figure.update(0.001);
      figure.root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(figure.root),
        head = figure.bones.head,
        top = new THREE.Vector3(head.getWorldPosition(new THREE.Vector3()).x, box.max.y, 0),
        onHead = [top, top.clone().add(new THREE.Vector3(0, 0.1, 0))].map(v => head.worldToLocal(v.clone())),
        yaw = SIDE[name] || 0;
      if (renderer.compileAsync) await renderer.compileAsync(scene, cam);
      let rest = 0;
      figure.root.rotation.y = yaw;
      figure.play(name, { fade: 0.2 });
      return {
        name,
        off,
        canvas: renderer.domElement,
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
          figure.update(dt);
          if (figure.t >= figure.len && (rest += dt) > REST) {
            rest = 0;
            figure.play(name, { fade: 0.2 });
          }
          /* a move that travels stays in the middle of the card */
          const position = figure.bones.hips.getWorldPosition(new THREE.Vector3());
          cam.position.x += (position.x * 0.6 - cam.position.x) * Math.min(1, dt * 6);
          renderer.render(scene, cam);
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
    } catch (error) {
      off();
      throw error;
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
// someone who wears a crown already does not get the drawn one on top
const wearsCrown = character => {
  const shop = (character.c3 && character.c3.shop) || character.shop || {};
  return ['w-crown', 'h-tiara'].includes((shop.wear || {})['w-head']);
};
/* the winner on the result card dances: the win move they picked, or our own dance when they have none */
function winnerDance(element, looks) {
  if (!winnerDances(looks)) return;
  const sharedWin = looks.length > 1; // a tie: both dance, the crown goes to nobody
  const SEQ = ['a', 'b', 'a', 'b', 'l2', 'l1', 'l2', 'l1', 'l0', 'l3', 'l0', 'l3'],
    N = ['a2', 'a', 'b2', 'b', 'l22', 'l2', 'l12', 'l1', 'l02', 'l0', 'l32', 'l3'],
    BT = 430;
  const crown = (ctx, s) => {
    ctx.scale(s, s);
    ctx.beginPath();
    for (const [i, [a, e]] of [
      [-20, 3],
      [-17, -18],
      [-8, -8],
      [0, -22],
      [8, -8],
      [17, -18],
      [20, 3],
    ].entries())
      i ? ctx.lineTo(a, e) : ctx.moveTo(a, e);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.fillStyle = '#F2559A';
    ctx.fill();
    ctx.fillStyle = '#9B6BFF';
    for (const [a, e] of [
      [-17, -19],
      [0, -23],
      [17, -19],
    ]) {
      ctx.beginPath();
      ctx.arc(a, e, 2.6, 0, 7);
      ctx.fill();
    }
  };
  const box = im => {
    if (im._b) return im._b;
    const width = im.width || im.naturalWidth,
      height = im.height || im.naturalHeight,
      q = 4,
      canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width / q);
    canvas.height = Math.ceil(height / q);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let t = -1,
      bottom = 0,
      tx = 0,
      tn = 0;
    for (let y = 0; y < canvas.height; y++)
      for (let i = 0; i < canvas.width; i++)
        if (d[(y * canvas.width + i) * 4 + 3] > 90) {
          if (t < 0) t = y;
          bottom = y;
          if (y < t + 4) {
            tx += i;
            tn++;
          }
        }
    return (im._b = t < 0 ? null : { t: t * q, b: (bottom + 1) * q, x: (tx / tn) * q + q / 2, w: width, h: height });
  };
  looks.forEach(([character, i]) => {
    const col = element.querySelectorAll('.chrespair>div')[i];
    if (!col) return;
    let tries = 0;
    const wait = () => {
      if ((!element.isConnected && tries > 5) || element.classList.contains('out')) return;
      const F = DanceSteps.get(character, N);
      if (!F) {
        if (++tries < 160) setTimeout(wait, 110);
        return;
      }
      go(F);
    };
    const go = F => {
      const svg = col.querySelector('svg'),
        image = svg && svg.querySelector('image');
      if (!image) return;
      const src = new Image();
      src.onload = () => {
        const bodyBox = box(src),
          faceBox = box(F.a2);
        if (!bodyBox || !faceBox || !element.isConnected) return;
        /* where the still picture stands on the card (its jump finished or cut short) */
        svg.style.setProperty('animation', 'none', 'important');
        const rect = svg.getBoundingClientRect(),
          bounds = col.getBoundingClientRect(),
          k0 = col.offsetWidth / bounds.width || 1,
          W = rect.width * k0,
          H = rect.height * k0,
          k = Math.min(W / bodyBox.w, H / bodyBox.h),
          fig = (bodyBox.b - bodyBox.t) * k,
          feet = (rect.top - bounds.top) * k0 + H - (bodyBox.h - bodyBox.b) * k,
          cx = (rect.left - bounds.left) * k0 + W / 2,
          z = fig / (faceBox.b - faceBox.t),
          canvasWidth = Math.ceil(col.offsetWidth + 20),
          CH_ = Math.ceil(fig * 1.55),
          dp = Math.min(2.5, devicePixelRatio || 1);
        const canvas = document.createElement('canvas');
        canvas.className = 'wkwd';
        canvas.width = canvasWidth * dp;
        canvas.height = CH_ * dp;
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText = `position:absolute;z-index:2;pointer-events:none;width:${canvasWidth}px;height:${CH_}px;left:${cx - canvasWidth / 2}px;top:${feet - CH_ + 8}px`;
        col.appendChild(canvas);
        svg.style.visibility = 'hidden';
        col.classList.add('wkdn');
        danceSeen(element);
        const ctx = canvas.getContext('2d'),
          startTime = performance.now();
        (function f() {
          if (!canvas.isConnected) return;
          requestAnimationFrame(f);
          const t = performance.now() - startTime,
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
          ctx.setTransform(dp, 0, 0, dp, 0, 0);
          ctx.clearRect(0, 0, canvasWidth, CH_);
          ctx.save();
          ctx.translate(canvasWidth / 2, CH_ - 8 - hop);
          ctx.scale(1 / Math.sqrt(sq), sq);
          ctx.drawImage(im, -190 * q, -faceBox.b * q, 380 * q, 400 * q);
          const h = !(sharedWin || wearsCrown(character)) && box(im);
          if (h) {
            const s = fig * gr * 0.0062;
            ctx.translate((h.x - 190) * q, (h.t - faceBox.b) * q + s * 2.5);
            ctx.rotate((h.x - 190) * 0.006);
            crown(ctx, s);
          }
          ctx.restore();
        })();
      };
      src.src = image.getAttribute('href') || image.href.baseVal;
    };
    /* the picked move, in the place of the still picture */
    const live = async () => {
      let stage, hi;
      for (let i = 0; i < 60; i++) {
        stage = col.querySelector('svg');
        hi = stage && stage.querySelector('image');
        if (hi || element.classList.contains('out')) break;
        await new Promise(r => setTimeout(r, 100));
      }
      if (!hi) throw new Error('no picture to dance from');
      const src = new Image();
      src.src = hi.getAttribute('href') || hi.href.baseVal;
      await src.decode();
      const bodyBox = box(src);
      if (!bodyBox) throw new Error('empty picture');
      stage.style.setProperty('animation', 'none', 'important');
      const rect = stage.getBoundingClientRect(),
        bounds = col.getBoundingClientRect(),
        k0 = col.offsetWidth / bounds.width || 1,
        W = rect.width * k0,
        H = rect.height * k0,
        k = Math.min(W / bodyBox.w, H / bodyBox.h),
        fig = (bodyBox.b - bodyBox.t) * k,
        feet = (rect.top - bounds.top) * k0 + H - (bodyBox.h - bodyBox.b) * k,
        cx = (rect.left - bounds.left) * k0 + W / 2,
        CW = Math.ceil(Math.max(col.offsetWidth + 20, fig * 1.3)),
        CH_ = Math.ceil(fig * 1.55),
        dp = Math.min(2.5, devicePixelRatio || 1),
        show = await WinMoves.stage(character, CW, CH_, dp);
      if (!element.isConnected || element.classList.contains('out')) return show.off();
      const canvas = document.createElement('canvas'),
        ctx = canvas.getContext('2d');
      canvas.className = 'wkwd';
      canvas.dataset.move = show.name;
      canvas.width = show.canvas.width;
      canvas.height = show.canvas.height;
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = `position:absolute;z-index:2;pointer-events:none;width:${CW}px;height:${CH_}px;left:${cx - CW / 2}px;top:${feet - CH_ + 8}px`;
      show.view((fig * 1.1) / show.tall, 8);
      col.appendChild(canvas);
      stage.style.visibility = 'hidden';
      col.classList.add('wkdn');
      danceSeen(element);
      let last = performance.now();
      (function f() {
        if (!canvas.isConnected) return show.off();
        requestAnimationFrame(f);
        const now = performance.now();
        show.draw(Math.min(0.05, (now - last) / 1000));
        last = now;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(show.canvas, 0, 0);
        ctx.setTransform(dp, 0, 0, dp, 0, 0);
        if (sharedWin || wearsCrown(character)) return;
        const at = show.crown(),
          s = fig * 0.0068;
        ctx.translate(at.x, at.y + s * 2.5);
        ctx.rotate(at.tilt);
        crown(ctx, s);
      })();
    };
    if (WinMoves.move(character))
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
/* a game against the computer ends on its own screen: once you leave it, the names and characters are your friend's again */
const leftTheComputer = game => !!game.bot && !(practice && route.screen === 'game' && route.id === game.id);
function resultMoment(game) {
  try {
    if (
      !game ||
      game.status !== 'done' ||
      !(game.winner === 'p1' || game.winner === 'p2' || (game.winner === 'tie' && !TOGETHER.test(game.type))) ||
      (game.updatedAt || 0) < LAUNCH ||
      leftTheComputer(game)
    )
      return;
    if (isResultCardHeld(game)) {
      setTimeout(
        () => {
          resultMoment(games.find(x => x.id === game.id) || game);
        },
        G[game.type] && G[game.type].fastRes ? 16 : 400,
      );
      return;
    }
    const key = 'gn-chres-' + game.id;
    if (Saved.get(key)) return;
    Saved.set(key, '1');
    if (route.screen === 'game' && route.id && route.id !== game.id) return;
    const tie = game.winner === 'tie',
      w = tie ? me || 'p1' : game.winner,
      l = w === 'p1' ? 'p2' : 'p1',
      W = { ...get(w) },
      L = { ...get(l) },
      mineWon = !tie && w === me,
      mw = tie ? 'happy' : W.win || 'cheer',
      ml = tie ? 'happy' : L.lose || 'pout';
    let rline = '';
    attempt(() => (rline = (G[game.type] && G[game.type].resLine && G[game.type].resLine(game)) || ''));
    if (!LESS_MOTION) (tie ? [W, L] : [W]).forEach(WinMoves.warm);
    const element = document.createElement('div');
    element.className = 'chres';
    element.setAttribute('role', 'dialog');
    element.setAttribute('aria-label', 'Result');
    if (tie) element.classList.add('tie');
    element.dataset.gid = game.id;
    element.dataset.w = String(game.winner);
    element.dataset.key = key;
    element.innerHTML = `<div class="chrescard"><span class="lvp ${tie ? 'tie' : mineWon ? 'win' : 'lose'}" aria-hidden="true"><i></i></span><b class="chrescap ${tie ? 'tie' : mineWon ? 'win' : 'lose'}">${tie ? 'It’s a tie!' : mineWon ? 'You won!' : esc(nameOf(w)) + ' won!'}</b>${rline ? `<small class="chresline">${esc(rline)}</small>` : ''}<div class="chrespair"><div${wearsCrown(W) ? ' class="crowned"' : ''}>${svgFull(W, mw).replace('<svg ', `<svg class="chm-${mw}" `)}<span>${esc(nameOf(w))}</span></div><div>${svgFull(L, ml).replace('<svg ', `<svg class="chm-${ml}" `)}<span>${esc(nameOf(l))}</span></div></div><div class="chresbtns"><button class="btn" data-act="rematch" data-id="${game.id}">Play again</button><button class="btn ghost" type="button">Close</button></div></div>`;
    element.addEventListener('click', event => {
      const target = event.target;
      if (target && target !== element && target.closest && target.closest('.chrescard') && !target.closest('button'))
        return;
      element.remove();
      // a tap on the dimmed area that lands on the Join rematch button under the card joins it
      if (event.target === element) {
        const element = document.elementFromPoint(event.clientX, event.clientY),
          b = element && element.closest && element.closest('.rejoin');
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
      const c = element.cloneNode(true);
      c.style.animation = 'none';
      c.style.position = 'absolute';
      attempt(() => window.HeadExtras?.figs?.(c));
      c.querySelectorAll('[data-act]').forEach(b => b.removeAttribute('data-act'));
      pre.appendChild(c);
      const put = () => {
        if (pre && !element.isConnected) document.body.appendChild(pre);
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
        if (leftTheComputer(game) || (route.screen === 'game' && route.id && route.id !== game.id)) {
          if (pre) pre.remove();
          pre = null;
          return;
        }
        attempt(() => window.syncCharacterRow?.(element));
        attempt(() => window.C3D?.fill?.(element));
        attempt(() => window.HeadExtras?.figs?.(element));
        document.body.appendChild(element);
        const dancers = tie
          ? [
              [get(w), 0],
              [get(l), 1],
            ]
          : [[get(w), 0]];
        attempt(() => winnerDance(element, dancers));
        nf(() => {
          if (pre) pre.remove();
          pre = null;
          attempt(() => {
            if (tie) {
              playSound('ding');
              setTimeout(() => {
                playEffect('coin', { pitch: 0.84 });
              }, 200);
            } else if (!quietResult(game)) playSound(mineWon ? 'win' : 'lose');
          });
          if ((mineWon || tie) && !quietResult(game))
            nf(() => {
              hitFeel(tie ? 'soft' : 'win');
              nf(() => {
                throwConfetti(tie ? 50 : undefined);
              });
            });
        });
        closeByItself(element, winnerDances(dancers));
      },
      G[game.type] && G[game.type].resBeat != null ? G[game.type].resBeat : 400,
    );
  } catch (error) {
    report(error);
  }
}
function quietResult(game) {
  try {
    const R = game && window.askForNewGame && window.askForNewGame[game.type];
    if (R) return !!R(game);
  } catch (error) {
    report(error);
  }
  try {
    return !!(game && G[game.type] && G[game.type].resQuiet && G[game.type].resQuiet(game));
  } catch (_) {
    return false;
  }
}
const figureImages = {};
function img(p, mood) {
  const c = get(p),
    k = p + '|' + (mood || '') + '|' + JSON.stringify(c) + '|' + (window.C3D ? C3D.ver : 0);
  let e = figureImages[k];
  if (!e) {
    e = figureImages[k] = new Image();
    e.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(svgBust(seas(c), mood || '').replace('<svg ', '<svg width="264" height="264" '));
  }
  return e;
}
function drawHead(ctx, seat, x, y, r, mood) {
  const e = img(seat, mood);
  if (!e.complete || !e.naturalWidth) return false;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.clip();
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.drawImage(e, x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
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
  pupData: parts => {
    const skin = SKIN[parts.skin],
      hairColor = HAIR_COLORS[parts.hc],
      ex = earSide(parts),
      figureStart = '<svg viewBox="14 2 172 194" xmlns="http://www.w3.org/2000/svg">';
    const backHead =
      figureStart +
      hairBack(parts, hairColor) +
      face(parts, skin) +
      `<circle cx="${100 - ex}" cy="120" r="12" fill="${skin}"/><circle cx="${100 + ex}" cy="120" r="12" fill="${skin}"/>` +
      `<path d="M38 112 Q36 38 100 36 Q164 38 162 112 Q164 150 128 160 Q100 166 72 160 Q36 150 38 112Z" fill="${hairColor}"/><path d="M70 52 Q96 42 124 48" stroke="#fff" stroke-opacity=".22" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      hat(parts) +
      '</svg>';
    return {
      skin,
      neck: shade(skin, -0.08),
      hair: hairColor,
      shirt: CLOTH[parts.tc],
      shirt2: CLOTH[parts.tc2],
      pants: PANTS[parts.pc],
      shoe: CLOTH[parts.shoe],
      top: parts.top,
      bot: parts.bot,
      b: parts.b,
      h: parts.h,
      front: svgHead(parts, 'happy'),
      cheer: svgHead(parts, 'cheer'),
      sad: svgHead(parts, 'pout'),
      angry: svgHead(parts, 'angry'),
      back: backHead,
    };
  },
  npc: (seed, over) => {
    let x = (seed * 2654435761) >>> 0;
    const random = () => {
        x = (x + 0x6d2b79f5) >>> 0;
        let t = x;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      },
      r = n => Math.floor(random() * n),
      f = (a, c) => +(a + random() * (c - a)).toFixed(2);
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
        ec: r(EYE_COLORS.length),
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
        lc: r(LIP_COLORS.length),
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
