/* create-if-absent on one doc (called from fbDb's doc wrapper) */
window.gnFsCreate = function (fs, d, x) {
  if (fs && typeof fs.runTransaction === 'function')
    return fs.runTransaction(tx =>
      tx.get(d).then(s => {
        if (s.exists) return false;
        tx.set(d, x);
        return true;
      }),
    );
  return new Promise((ok, no) => {
    let done = false,
      un = null;
    const fin = ex => {
      if (done) return;
      done = true;
      setTimeout(() => {
        try {
          un && un();
        } catch (e) {
          report(e);
        }
      }, 0);
      if (ex) {
        ok(false);
        return;
      }
      try {
        Promise.resolve(d.set(x)).then(() => ok(true), no);
      } catch (e) {
        no(e);
      }
    };
    try {
      un = d.onSnapshot(
        s => fin(!!s.exists),
        () => fin(false),
      );
    } catch (e) {
      fin(false);
    }
  });
};
(() => {
  const GNR = (window.gnRm = {});
  /* probes read where this phone is */
  GNR.dbg = () => {
    let g = null;
    try {
      g = cur();
    } catch (e) {
      report(e);
    }
    return { screen: route.screen, id: route.id, g: g ? JSON.parse(JSON.stringify(g)) : null, me, n: games.length };
  };
  store.createIfAbsent = async function (id, data) {
    const have = () => games.some(x => x.id === id);
    if (!this.db || practice) {
      if (this.local.games[id]) return false;
      await this.create(id, data);
      return true;
    }
    try {
      const d = this.db.collection('games').doc(id);
      if (d && d.create) {
        const r = await d.create(data);
        return r !== false;
      }
    } catch (e) {
      report(e);
    }
    if (have()) return false;
    await this.create(id, data);
    return true;
  };
  const alive = x => !!x && x.status !== 'done' && !x.archived && !(x.arch && (x.arch.p1 || x.arch.p2));
  GNR.idFor = from => {
    for (let n = 0; n < 60; n++) {
      const id = from + 'r' + (n || ''),
        x = games.find(g => g.id === id);
      if (!x) return { id, open: false };
      if (alive(x)) return { id, open: true };
    }
    return { id: from + 'r' + Date.now().toString(36), open: false };
  };
  GNR.make = async function (from, doc) {
    const s = GNR.idFor(from);
    if (s.open) return { id: s.id, made: false };
    let made = true;
    try {
      made = await store.createIfAbsent(s.id, doc);
    } catch (e) {
      made = true;
    }
    GNR.last = { id: s.id, made, from, t: Date.now() };
    return { id: s.id, made };
  };
  /* the other player's rematch won the race: open it as soon as it is in the list (nothing of mine was written) */
  GNR.join = function (id, from) {
    const t0 = performance.now();
    GNR.want = id;
    const tick = () => {
      if (GNR.want !== id) return;
      const g = games.find(x => x.id === id);
      if (g) {
        GNR.want = null;
        if (route.screen === 'game' && route.id !== from && route.id !== id) return;
        if (!(route.screen === 'game' && route.id === id)) go(id);
        return;
      }
      if (performance.now() - t0 > 9000) {
        GNR.want = null;
        try {
          toast('Couldn’t open the next game. Try again.');
        } catch (e) {
          report(e);
        }
        return;
      }
      setTimeout(tick, 30);
    };
    tick();
  };

  /* cleared is per player. arch.<seat> on the doc; the old shared flag still hides a game for both */
  window.gnAx = function (g, seat) {
    try {
      const s = seat || me;
      if (g && g.arch && s && g.arch[s]) g.archived = true;
    } catch (e) {
      report(e);
    }
    return g;
  };
  {
    const up0 = store.update;
    store.update = function (id, patch) {
      try {
        if (
          patch &&
          this.db &&
          !practice &&
          me &&
          Object.keys(patch).length === 1 &&
          Object.prototype.hasOwnProperty.call(patch, 'archived')
        ) {
          const a = !!patch.archived,
            p = a ? { arch: { [me]: true } } : { arch: { [me]: false }, archived: false };
          return this.run(
            db => db.doc('games/' + id).update(p),
            () => {},
          );
        }
      } catch (e) {
        report(e);
      }
      return up0.apply(this, arguments);
    };
  }

  /* a game I am in ends while I am somewhere else */
  const ST = {},
    LIVE = [];
  let stInit = 0;
  function doneWatch() {
    if (practice || !me || !store.db) return;
    const first = !stInit;
    let hit = 0;
    for (const g of games) {
      if (!g || !G[g.type]) continue;
      const was = ST[g.id];
      ST[g.id] = g.status;
      if (first || was === undefined || was === 'done' || g.status !== 'done' || g.archived) continue;
      if (route.screen === 'game' && route.id === g.id) continue;
      if (document.hidden) continue;
      hit++;
      LIVE.push({ id: g.id, t: Date.now() });
    }
    if (games.length) stInit = 1;
    if (hit) {
      try {
        gnSfx('ding');
      } catch (e) {
        report(e);
      }
    }
  }
  /* a result I have looked at (its done screen) never badges again, whatever is written to that game later (a rematch link) */
  let SD = null,
    SDme = null;
  const sdGet = () => {
    if (SD && SDme === me) return SD;
    SDme = me;
    try {
      SD = JSON.parse(localStorage.getItem('gn-seen-done-' + me) || '{}') || {};
    } catch (_) {
      SD = {};
    }
    return SD;
  };
  window.gnDoneSeen = sdGet;
  function sdMark(g) {
    try {
      if (!g || g.status !== 'done' || practice || !me) return;
      const m = sdGet();
      if (m[g.id]) return;
      m[g.id] = 1;
      const ks = Object.keys(m);
      if (ks.length > 200) for (const k of ks.slice(0, ks.length - 150)) delete m[k];
      localStorage.setItem('gn-seen-done-' + me, JSON.stringify(m));
    } catch (e) {
      report(e);
    }
  }
  {
    around(shellGame, (next, ...args) => {
      const [g] = args;
      try {
        sdMark(g);
      } catch (e) {
        report(e);
      }
      return next(...args);
    });
  }
  window.gnLive = function () {
    try {
      if (practice || !me || !LIVE.length) return null;
      const o = other(me),
        out = [];
      for (let i = LIVE.length - 1; i >= 0; i--) {
        const e = LIVE[i],
          g = games.find(x => x.id === e.id);
        if (!g || g.archived || g.status !== 'done' || Date.now() - e.t > 600000 || !isFresh(g) || sdGet()[g.id]) {
          LIVE.splice(i, 1);
          continue;
        }
        const t = titleOf(g.type),
          w = g.winner;
        out.unshift(
          w === me
            ? `You won ${t}!`
            : w === o
              ? `${esc(nameOf(o))} won ${t}.`
              : w === 'tie'
                ? `${t} ended in a tie.`
                : `${t} is over.`,
        );
      }
      return out.length ? out.slice(-2).join(' ') : null;
    } catch (_) {
      return null;
    }
  };
  window.gnDoneN = function () {
    try {
      if (practice || !me) return 0;
      let n = 0;
      for (const g of games)
        if (g && G[g.type] && g.status === 'done' && !g.archived && isFresh(g) && !sdGet()[g.id]) n++;
      return n;
    } catch (_) {
      return 0;
    }
  };
  {
    around(render, (next, ...args) => {
      try {
        doneWatch();
      } catch (e) {
        report(e);
      }
      return next(...args);
    });
  }
  document.addEventListener(
    'click',
    e => {
      try {
        const b = e.target && e.target.closest && e.target.closest('[data-act=live-x]');
        if (!b) return;
        e.stopPropagation();
        e.preventDefault();
        LIVE.length = 0;
        try {
          gnFx('tick', { pitch: 0.9 });
        } catch (e) {
          report(e);
        }
        render();
      } catch (e) {
        report(e);
      }
    },
    true,
  );

  /* Settings names the colour each player has picked */
  window.gnColN = function (p) {
    try {
      const c = String(PCOL[p] || '').toUpperCase(),
        i = GCOLS.findIndex(x => String(x).toUpperCase() === c);
      if (i >= 0) return GCOLN[i].toLowerCase();
    } catch (e) {
      report(e);
    }
    return p === 'p1' ? 'pink' : 'blue';
  };

  /* outside games the toast sits on the title row (it dropped in under the header, on top of the first row of content) */
  {
    around(toast, (next, ...args) => {
      const [m] = args;
      const r = next(...args);
      requestAnimationFrame(() => {
        try {
          const t = document.getElementById('toast');
          if (t && !t.hidden && !document.body.classList.contains('ingame')) {
            let q = null;
            for (const e of document.querySelectorAll('.wrap>header.top,#view>.bar')) {
              const b = e.getBoundingClientRect();
              if (b.height > 0 && b.bottom < innerHeight * 0.4 && (!q || b.bottom > q.bottom)) q = b;
            }
            if (q) {
              const h = t.offsetHeight || 40;
              t.style.top = Math.max(4, Math.round(q.top + (q.height - h) / 2)) + 'px';
            }
          }
        } catch (e) {
          report(e);
        }
      });
      return r;
    });
  }

  /*
   * option chips ease from the old colours to the new ones (the sheet is rebuilt on every pick, so a
   * CSS transition never ran)
   */
  document.addEventListener(
    'click',
    e => {
      try {
        const b = e.target && e.target.closest && e.target.closest('#modal .opt[data-act=opt]');
        if (!b || b.disabled || b.getAttribute('aria-pressed') === 'true') return;
        const row = b.parentElement,
          old = row && row.querySelector('.opt[aria-pressed=true]');
        if (!old) return;
        const cs = x => {
            const s = getComputedStyle(x);
            return { backgroundColor: s.backgroundColor, color: s.color };
          },
          A = cs(old),
          B = cs(b),
          f = b.dataset.f,
          k = b.dataset.k,
          v1 = b.dataset.v,
          v0 = old.dataset.v;
        const run = () => {
          try {
            if (GN_RM) return;
            const q = v =>
              [...document.querySelectorAll('#modal .opt[data-act=opt]')].find(
                x => x.dataset.k === k && x.dataset.f === f && x.dataset.v === v,
              );
            const n1 = q(v1),
              n0 = q(v0);
            if (n1 && n1.getAttribute('aria-pressed') === 'true' && n1.animate)
              n1.animate([B, cs(n1)], { duration: 120, easing: 'ease-out' });
            if (n0 && n0.getAttribute('aria-pressed') !== 'true' && n0.animate)
              n0.animate([A, cs(n0)], { duration: 120, easing: 'ease-out' });
          } catch (e) {
            report(e);
          }
        };
        try {
          const c = new MessageChannel();
          c.port1.onmessage = () => {
            c.port1.close();
            run();
          };
          c.port2.postMessage(0);
        } catch (_) {
          setTimeout(run, 0);
        }
      } catch (e) {
        report(e);
      }
    },
    true,
  );
})();
