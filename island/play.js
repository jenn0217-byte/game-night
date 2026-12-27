import { SX, SZ, SPRING, MOUTH, TIDE } from './sunset.js';
// Lavi Island playability: Lavi's first day, the island map, weekly goals + events, things to do together
// animal visitors, the island story (museum, café, flower show), the sell box and bigger moments.
export function initPlay(E) {
  const { T, sc, R, P, st, send, say, sfx, anim, hint, openPanel, lavi, el, fx, inkify, TV, Wd, hAt } = E;
  const api = {},
    now = () => performance.now(),
    day = () => E.day();
  const PLAZA = Wd.PLAZA,
    SHOP = Wd.SHOP,
    PIER = Wd.PIER,
    GARDEN = Wd.GARDEN;
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o || {}));
  const gy = (x, z) => E.groundY(x, z);
  const dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  const first = () => [...P.values()][0];
  const outside = () => [...P.values()].filter(p => !p.inside);
  const nm = id => (P.get(id) && P.get(id).name) || id;
  function fitF(c, t, px, f, mw) {
    do {
      c.font = f.replace('%', px);
      px -= 2;
    } while (c.measureText(t).width > mw && px > 18);
  } // sign text always fits the board
  function sign(x, z, ry, title, sub, col) {
    // a little wooden sign with a painted board
    const g = new T.Group();
    const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.1, 8), M(0x9a6a44));
    post.position.y = 0.55;
    g.add(post);
    const tex = E.cvt(512, 256, (c, W, H) => {
      c.fillStyle = col || '#fff4dc';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#8a5a3c';
      c.lineWidth = 18;
      c.strokeRect(0, 0, W, H);
      c.fillStyle = '#e7478f';
      c.textAlign = 'center';
      fitF(c, title, 76, '400 %px Lilita, sans-serif', W - 50);
      c.fillText(title, W / 2, sub ? 110 : 150);
      if (sub) {
        c.fillStyle = '#4a3560';
        fitF(c, sub, 46, '600 %px Fredoka, sans-serif', W - 50);
        c.fillText(sub, W / 2, 192);
      }
    });
    const b = new T.Mesh(new T.BoxGeometry(1.1, 0.55, 0.06), [
      M(0xb98a5a),
      M(0xb98a5a),
      M(0xb98a5a),
      M(0xb98a5a),
      M(0xffffff, { map: tex }),
      M(0xb98a5a),
    ]);
    b.position.y = 1.05;
    g.add(b);
    g.position.set(x, gy(x, z), z);
    g.rotation.y = ry || 0;
    inkify(g, 0.01);
    sc.add(g);
    g.userData.tex = tex;
    g.userData.id = 'psign';
    return g;
  } /* fades when it stands between you and the camera */
  function signText(g, title, sub) {
    const t = g.userData.tex,
      c = t.image.getContext('2d'),
      W = t.image.width,
      H = t.image.height;
    c.fillStyle = '#fff4dc';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = '#8a5a3c';
    c.lineWidth = 18;
    c.strokeRect(0, 0, W, H);
    c.fillStyle = '#e7478f';
    c.textAlign = 'center';
    fitF(c, title, 76, '400 %px Lilita, sans-serif', W - 50);
    c.fillText(title, W / 2, sub ? 110 : 150);
    if (sub) {
      c.fillStyle = '#4a3560';
      fitF(c, sub, 46, '600 %px Fredoka, sans-serif', W - 50);
      c.fillText(sub, W / 2, 192);
    }
    t.needsUpdate = true;
  }
  function burst(x, y, z, n, set) {
    for (let i = 0; i < (n || 14); i++) {
      const d = el('iheart', (set || ['✦', '★', '♥', '✿'])[i % (set || [1, 2, 3, 4]).length]);
      d.style.color = ['#ffd447', '#e7478f', '#7cc3ee', '#42c99a', '#b98be0'][i % 5];
      fx.push({
        abs: 1,
        d,
        t: -i * 0.05,
        x: x + (Math.random() - 0.5) * 1.6,
        y: y + Math.random() * 0.8,
        z: z + (Math.random() - 0.5) * 1.6,
      });
    }
  }
  // a bobbing pink arrow that points at the next thing to do
  const arrow = new T.Group();
  {
    const c = new T.Mesh(
      new T.ConeGeometry(0.22, 0.45, 16),
      M(0xe7478f, { emissive: 0xe7478f, emissiveIntensity: 0.35 }),
    );
    c.rotation.x = Math.PI;
    arrow.add(c);
    const r = new T.Mesh(
      new T.TorusGeometry(0.45, 0.05, 8, 32),
      M(0xffd447, { emissive: 0xffd447, emissiveIntensity: 0.4 }),
    );
    r.rotation.x = Math.PI / 2;
    r.position.y = -1.35;
    arrow.add(r);
    inkify(arrow, 0.008);
    arrow.visible = false;
    sc.add(arrow);
  }

  /* 1. Lavi's first day */
  const tutBar = el('ipill itut');
  tutBar.style.display = 'none';
  let tutSent = false,
    tutTarget = null;
  function tutStep(S) {
    if (S.tut) return -1;
    for (let i = 0; i < R.TUT.length; i++) if (!R.tutDone(S, R.TUT[i][0])) return i;
    return R.TUT.length;
  }
  function tutWhere(k) {
    const p = first();
    if (!p) return null;
    if (k === 'fish') return [PIER[0] - 1.6, PIER[1] - 0.8];
    if (k === 'bug') return [GARDEN[0], GARDEN[1] + 2.4];
    if (k === 'fruit') {
      let b = null,
        bd = 1e9;
      for (const tr of E.trees)
        if (tr.built === 'tree') {
          const d = dist(p, tr.x, tr.z) + (tr.fruit && tr.fruit.length ? 0 : 30);
          if (d < bd) {
            bd = d;
            b = tr;
          }
        }
      return b ? [b.x, b.z + 1.0] : null;
    }
    if (k === 'shell') {
      let b = null,
        bd = 1e9;
      for (const q of E.picks())
        if (q.t === 'shell') {
          const d = dist(p, q.x, q.z);
          if (d < bd) {
            bd = d;
            b = q;
          }
        }
      return b ? [b.x, b.z] : [PLAZA[0] + 2, PLAZA[1] + 12];
    }
    if (k === 'sold') return [SHOP[0], SHOP[1] + 1.8];
    return null;
  }
  function tutTick(S) {
    const i = tutStep(S);
    if (i < 0) {
      tutBar.style.display = 'none';
      tutTarget = null;
      return;
    }
    if (i >= R.TUT.length) {
      tutTarget = null;
      tutBar.style.display = 'none';
      if (!tutSent && first()) {
        tutSent = true;
        send(first(), { k: 'tutdone' });
        setTimeout(() => {
          say(
            "Lavi's first day is done! 🎉 Welcome gift: a cat tower and 100 tokens. Find the tower in Decorate.",
            6000,
            '#e7478f',
          );
          const p = first();
          if (p) {
            burst(p.x, p.y + 1.6, p.z, 20);
            anim(p, 'celebrate', {});
            p.cheerT = 2.2;
          }
          E.laviHop && E.laviHop();
          sfx('buy');
        }, 400);
      }
      return;
    }
    const t = R.TUT[i];
    tutTarget = tutWhere(t[0]);
    if (tutBar.__i !== i) {
      tutBar.__i = i;
      tutBar.__t = now();
    }
    const mini = now() - tutBar.__t > 9000;
    tutBar.classList.toggle('mini', mini);
    tutBar.innerHTML = mini
      ? `🐾 ${i + 1}/${R.TUT.length} ${t[2]}`
      : `🐾 <b>Lavi's first day ${i + 1}/${R.TUT.length}</b> · ${t[2]} ${t[1]}`;
    tutBar.style.display = E.inside() ? 'none' : ''; /* shows for a moment, then tucks into a small pill */
  }
  api.tutTarget = () => tutTarget;

  /* 3. weekly goals + events */
  const evBar = el('ipill ievt');
  evBar.style.display = 'none';
  const evSaid = {};
  function eventTick(S) {
    const d = day(),
      e = R.eventFor(d);
    if (e && !evSaid[d] && first()) {
      evSaid[d] = 1;
      setTimeout(
        () => say(`${e.icon} It's ${e.name} today! ${e.txt}. Prizes tomorrow morning.`, 5000, '#ffb400'),
        2500,
      );
    }
    if (e) {
      const E2 = (S.ev || {})[d] || {};
      const L = [...P.values()]
        .map(p => `${p.name} ${E2[p.id] ? (e.k === 'fish' ? E2[p.id] + ' cm' : E2[p.id]) : '–'}`)
        .join(' · ');
      evBar.innerHTML = `${e.icon} <b>${e.name}</b> · ${L}`;
      evBar.style.display = race ? 'none' : '';
    } else evBar.style.display = race ? '' : 'none';
    // prizes for an event that has finished
    for (const [dd, E2] of Object.entries(S.ev || {}))
      if (dd < d && !(S.evc || {})[dd] && Object.keys(E2).length && first() && !evSaid['p' + dd]) {
        evSaid['p' + dd] = 1;
        const e2 = R.eventFor(dd);
        const best = Math.max(...Object.values(E2));
        const win = Object.keys(E2)
          .filter(k => E2[k] === best)
          .map(nm)
          .join(' and ');
        send(first(), { k: 'evprize', d: dd });
        setTimeout(
          () =>
            say(
              `🏆 ${e2 ? e2.name : 'Contest'} winner: ${win}! (${e2 && e2.k === 'fish' ? best + ' cm' : best + ' caught'}) +200 tokens. Everyone else +60.`,
              6000,
              '#ffb400',
            ),
          1500,
        );
      }
  }

  /* 4a. carry big furniture together */
  api.carryNear = pl => {
    const dc = E.deco();
    if (!dc || dc.out || dc.pl === pl || dc.helper || !dc.g) return null;
    const x = 300 + dc.x,
      z = dc.z;
    if (Math.hypot(pl.x - x, pl.z - z) > 1.9) return null;
    return { k: 'pl', a: 'carry', txt: 'Help carry' };
  };
  function carryTick() {
    const dc = E.deco();
    for (const pl of P.values())
      if (pl.busy && pl.busy.k === 'carry' && (!dc || dc.helper !== pl.id)) {
        pl.busy = null;
        anim(pl, 'idle');
        hint(pl, '');
      }
    if (!dc || !dc.helper || !dc.g) return;
    const h = P.get(dc.helper),
      m = dc.pl;
    if (!h || !m || !h.inside) {
      dc.helper = null;
      return;
    }
    const b = new T.Box3().setFromObject(dc.g),
      c = b.getCenter(new T.Vector3()),
      sz = b.getSize(new T.Vector3());
    const alongX = sz.x >= sz.z;
    const half = (alongX ? sz.x : sz.z) / 2 + 0.32;
    const moving = Math.hypot(m.in.x, m.in.z) > 0.1;
    const ends = alongX
      ? [
          [c.x - half, c.z],
          [c.x + half, c.z],
        ]
      : [
          [c.x, c.z - half],
          [c.x, c.z + half],
        ];
    const mi = Math.hypot(m.x - ends[0][0], m.z - ends[0][1]) < Math.hypot(m.x - ends[1][0], m.z - ends[1][1]) ? 0 : 1;
    for (const [p, e] of [
      [m, ends[mi]],
      [h, ends[1 - mi]],
    ]) {
      p.x += (e[0] - p.x) * 0.35;
      p.z += (e[1] - p.z) * 0.35;
      p.ry = Math.atan2(c.x - p.x, c.z - p.z);
      p.p.root.position.set(p.x, 0, p.z);
      p.p.root.rotation.set(0, p.ry, 0);
      const want = moving ? 'walk' : 'idle';
      if (p.anim !== want) anim(p, want);
      p.carryT = {
        x: c.x,
        z: c.z,
        y: Math.min(b.max.y, 0.95),
        hx: alongX ? half - 0.3 : 0,
        hz: alongX ? 0 : half - 0.3,
      };
    }
    if (dc.g.position.y < 0.12) dc.g.position.y += 0.004; // lifted a little while carried
  }
  api.poseTick = pl => {
    // hands on the furniture while carrying, the cocoa mug
    const dc = E.deco();
    if (dc && dc.helper && (pl.id === dc.helper || pl === dc.pl) && pl.carryT && E.reach) {
      const c = pl.carryT,
        f = [Math.sin(pl.ry), Math.cos(pl.ry)],
        r = [f[1], -f[0]];
      const ex = c.x - f[0] * (c.hx ? c.hx : c.hz) * 0,
        ez = c.z;
      const tx = pl.x + f[0] * 0.32,
        tz = pl.z + f[1] * 0.32;
      E.reach(pl, 'R', new T.Vector3(tx + r[0] * 0.18, c.y, tz + r[1] * 0.18), 0.9);
      E.reach(pl, 'L', new T.Vector3(tx - r[0] * 0.18, c.y, tz - r[1] * 0.18), 0.9);
    }
    if (pl.mug) {
      pl.mug.t += 1 / 60;
      const h = E.boneOf(pl, 'handR');
      if (h) {
        h.getWorldPosition(pl.mug.g.position);
        pl.mug.g.position.y -= 0.02;
      }
      if (E.reach) {
        const f = [Math.sin(pl.ry), Math.cos(pl.ry)];
        const sip = Math.sin(pl.mug.t * 1.4) > 0.6;
        E.reach(
          pl,
          'R',
          new T.Vector3(
            pl.x + f[0] * (sip ? 0.12 : 0.25),
            pl.y + (sip ? 1.12 : 0.82),
            pl.z + f[1] * (sip ? 0.12 : 0.25),
          ),
          0.85,
        );
      }
      if (pl.mug.t > 7) {
        sc.remove(pl.mug.g);
        pl.mug = null;
      }
    }
  };
  api.carryLeave = pl => {
    const dc = E.deco();
    if (dc && dc.helper === pl.id) dc.helper = null;
    pl.busy = null;
    anim(pl, 'idle');
    hint(pl, '');
  };

  /* 4b. fishing race */
  const RACE = [PIER[0] - 2.2, PIER[1] - 0.6];
  let race = null;
  const raceSign = sign(RACE[0], RACE[1], -0.45, 'Fishing race', '60 seconds · most fish wins');
  E.addSolid(RACE[0], RACE[1], 0.2);
  function raceStart(pl) {
    if (race) return;
    race = { t: 0, dur: 60, sc: {} };
    for (const p of P.values()) race.sc[p.id] = 0;
    say(`🎣 Fishing race! Most fish in 60 seconds wins. Go!`, 3000, '#7cc3ee');
    sfx('buy');
  }
  function raceTick(dt) {
    if (!race) return;
    race.t += dt;
    const left = Math.max(0, Math.ceil(race.dur - race.t));
    evBar.innerHTML = `🎣 <b>Fishing race</b> ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} · ${[...P.values()].map(p => `${p.name} ${race.sc[p.id] || 0}`).join(' · ')}`;
    evBar.style.display = '';
    if (race.t >= race.dur) {
      const r = race;
      race = null;
      const ids = Object.keys(r.sc);
      const best = Math.max(0, ...Object.values(r.sc));
      const win = best > 0 ? ids.filter(k => r.sc[k] === best) : [];
      const w = win.length === 1 ? win[0] : null;
      say(
        best === 0
          ? 'Time! No fish this time. Try again!'
          : ids.length === 1
            ? `Time! You caught ${best} fish 🎉`
            : w
              ? `🏆 ${nm(w)} wins the fishing race with ${best} fish!`
              : `It's a tie with ${best} fish each! 🎉`,
        5000,
        '#ffb400',
      );
      for (const k of win) {
        const p = P.get(k);
        if (p) {
          anim(p, 'celebrate', {});
          p.cheerT = 2.2;
          burst(p.x, p.y + 1.6, p.z, 16);
        }
      }
      if (best > 0 && first()) send(first(), { k: 'race', w: w || (ids.length === 1 ? ids[0] : null), all: ids });
      sfx('buy');
    }
  }
  api.onCatch = (pl, it) => {
    if (race && it.t === 'fish') {
      race.sc[pl.id] = (race.sc[pl.id] || 0) + 1;
    }
  };

  /* 4c. hide and seek with Lavi */
  let seek = null;
  api.seekStart = pl => {
    if (seek || pl.inside) {
      say('Hide and seek is played outside.', 1800);
      return;
    }
    const S = E.solids().filter(s => s[2] >= 0.4 && s[2] < 0.7);
    const c = S.filter(s => {
      const d = dist(pl, s[0], s[1]);
      return d > 6 && d < 16 && hAt(s[0], s[1]) > -0.05 && Wd.isl(s[0], s[1]) < 0.8;
    });
    if (!c.length) {
      say('No good hiding places near here', 1600);
      return;
    }
    const s = c[Math.floor(Math.random() * c.length)];
    const a = Math.atan2(s[0] - pl.x, s[1] - pl.z);
    seek = { x: s[0] + Math.sin(a) * 0.75, z: s[1] + Math.cos(a) * 0.75, t: 0, hid: false, by: pl.id, nT: 3 };
    E.laviSay('🙈', 1500);
    say('Lavi is hiding! Close your eyes... then find her. Listen for her purr ♪', 3600, '#b98be0');
    sfx('pick');
  };
  function seekTick(dt) {
    if (!seek) {
      lavi.hidden = false;
      return;
    }
    seek.t += dt;
    const dl = dist(lavi, seek.x, seek.z);
    if (!seek.hid && (dl < 0.3 || seek.t > 6)) {
      seek.hid = true;
      lavi.x = seek.x;
      lavi.z = seek.z;
      lavi.hidden = true;
    }
    if (seek.hid) {
      lavi.hidden = true;
      if ((seek.nT -= dt) < 0) {
        seek.nT = 4.5;
        const d = el('iheart', '♪');
        d.style.color = '#b98be0';
        fx.push({ abs: 1, d, t: 0, x: seek.x, z: seek.z, y: gy(seek.x, seek.z) + 0.9 });
      }
    }
    if (seek.t > 150) {
      seek = null;
      lavi.hidden = false;
      lavi.hop = 0.5;
      say('Lavi got bored of hiding and came out 😹', 2400, '#b98be0');
    }
  }
  function seekFound(pl) {
    if (!seek) return;
    seek = null;
    lavi.hidden = false;
    lavi.hop = 0.5;
    E.laviSay('😸', 1800);
    burst(lavi.x, gy(lavi.x, lavi.z) + 0.8, lavi.z, 16, ['♥', '✦']);
    anim(pl, 'celebrate', {});
    pl.cheerT = 2;
    sfx('catch');
    say(`${pl.name} found Lavi! 💜`, 2400, '#e7478f');
    send(pl, { k: 'seek' });
  }

  /* 4d. room tour + rating */
  let tour = null;
  const tourCard = el('itour');
  tourCard.style.display = 'none';
  function rateRoom() {
    const items = [...E.room.items.values()].filter(m => m.g && m.g.visible);
    const S = st();
    const F = m => R.byId(R.FURN, m.it) || [];
    const n = items.length,
      kinds = new Set(items.map(m => m.it)).size,
      cols = {};
    for (const p of S.placed) if (p.col) cols[p.col] = (cols[p.col] || 0) + 1;
    const lamps = items.filter(m => /lamp/.test(m.it)).length,
      plants = items.filter(m => /plant/.test(m.it)).length,
      seats = items.filter(m => F(m)[8] === 1).length,
      rug = items.some(m => F(m)[7] === 'rug'),
      cat = items.some(m => /^(catbed|cattower|scratch)$/.test(m.it));
    const top = Math.max(0, ...Object.values(cols)),
      share = S.placed.length ? top / S.placed.length : 0;
    let pts =
      Math.min(30, n * 1.5) +
      Math.min(20, kinds * 2) +
      (lamps ? 8 : 0) +
      Math.min(10, plants * 4) +
      (seats >= 2 ? 8 : seats ? 4 : 0) +
      (rug ? 6 : 0) +
      (cat ? 8 : 0) +
      (share > 0.35 ? 10 : 0);
    const stars = Math.max(1, Math.min(5, Math.round(pts / 20)));
    const tips = [];
    if (!lamps) tips.push('A lamp would make evenings cosy');
    if (plants < 2) tips.push('More plants bring the room to life');
    if (!rug) tips.push('A rug ties the room together');
    if (!cat) tips.push('Lavi would love her own bed');
    if (share <= 0.35) tips.push('Try a colour theme: paint a few things the same colour');
    if (n < 12) tips.push('There is room for more furniture');
    if (seats < 2) tips.push('Add a seat so friends can sit too');
    const good = n >= 14 ? 'So cosy!' : n >= 9 ? 'Lovely room!' : 'A sweet start!';
    return { stars, good, tips: tips.slice(0, 2), n };
  }
  api.tourStart = pl => {
    if (!pl.inside || tour) return;
    const r = rateRoom();
    tour = { t: 0, dur: 9, pl, r };
    E.closePanel(pl.id);
    E.unpanel && E.unpanel(pl.id);
    say('🏠 Room tour!', 1800, '#b98be0');
    sfx('pick');
  };
  function tourTick(dt) {
    if (!tour) return;
    tour.t += dt;
    const u = tour.t / tour.dur;
    const a = -0.55 + u * 1.1,
      cx = 300 + (E.roomX ? E.roomX() : 0);
    E.camOv({
      p: [cx + Math.sin(a) * 6.6, 4.4 - Math.sin(u * Math.PI) * 1.2, Math.cos(a) * 6.6 - 0.4],
      t: [cx, 0.5, -0.7],
    });
    if (Math.random() < dt * 6) {
      const its = [...E.room.items.values()];
      const m = its[Math.floor(Math.random() * its.length)];
      if (m && m.g) {
        const d = el('iheart', '✦');
        d.style.color = '#ffd447';
        fx.push({ abs: 1, d, t: 0, x: m.g.position.x + E.IN.position.x, z: m.g.position.z, y: 1.1 });
      }
    }
    if (tour.t >= tour.dur) {
      const r = tour.r;
      E.camOv(null);
      tourCard.innerHTML = `<b>${r.good}</b><div class="tst">${'★'.repeat(r.stars)}<span>${'★'.repeat(5 - r.stars)}</span></div>${r.tips.map(t => `<div class="ttip">💡 ${t}</div>`).join('')}<small>Room rating · ${r.n} things</small>`;
      tourCard.style.display = '';
      tourCard.classList.remove('go');
      void tourCard.offsetWidth;
      tourCard.classList.add('go');
      setTimeout(() => (tourCard.style.display = 'none'), 6500);
      send(tour.pl, { k: 'tour', n: r.stars });
      if (r.stars >= 4) burst(300, 1.6, 0, 20);
      sfx('buy');
      tour = null;
    }
  }

  /* 5. animal visitors */
  const SPEC = {
    bunny: { c: 0xfff4ea, ear: 'long', tail: 'puff', snout: 0xffe7ef },
    bunny2: { c: 0xf7d9e6, ear: 'long', tail: 'puff', snout: 0xfff4f8 },
    fox: { c: 0xf28a3c, ear: 'point', tail: 'fox', snout: 0xfff4ea },
    fox2: { c: 0xd2553a, ear: 'point', tail: 'fox', snout: 0xfff4ea },
    bear: { c: 0xa8754f, ear: 'round', tail: 'none', snout: 0xe8cba4 },
    bear2: { c: 0xe0a35a, ear: 'round', tail: 'none', snout: 0xfbe2bd },
    duck: { c: 0xffd84a, ear: 'none', tail: 'duck', snout: 0xff9a3a, beak: 1 },
    hedgehog: { c: 0xf2d3b0, ear: 'tiny', tail: 'none', snout: 0xfff0dd, spikes: 0x8a5a3c },
  };
  function animal(id) {
    const s = SPEC[id] || SPEC.bunny,
      g = new T.Group(),
      body = M(s.c, { roughness: 0.7 }),
      white = M(s.snout, { roughness: 0.7 }),
      dark = M(0x2a1c38, { roughness: 0.3 }),
      pink = M(0xff9cbc);
    const sp = (r, m, x, y, z, sx, sy, sz) => {
      const e = new T.Mesh(new T.SphereGeometry(r, 20, 14), m);
      e.position.set(x, y, z);
      e.scale.set(sx || 1, sy || 1, sz || 1);
      g.add(e);
      return e;
    };
    sp(0.3, body, 0, 0.36, 0, 1, 1.05, 0.92);
    sp(0.18, white, 0, 0.34, 0.17, 1, 1.1, 0.55);
    sp(0.27, body, 0, 0.82, 0.02); // body, belly, head
    for (const k of [-1, 1]) {
      sp(0.075, body, k * 0.14, 0.07, 0.06, 1, 0.7, 1.3);
      sp(0.07, body, k * 0.27, 0.42, 0.08, 0.8, 1.1, 0.8);
      sp(0.04, dark, k * 0.1, 0.86, 0.245, 1, 1.2, 0.6);
      const hl = sp(0.014, M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.5 }), k * 0.1 + 0.014, 0.89, 0.27);
      sp(0.045, pink, k * 0.17, 0.77, 0.21, 1, 0.6, 0.5).material.transparent = true;
    }
    if (s.beak) sp(0.1, M(s.snout), 0, 0.76, 0.27, 1.2, 0.45, 1);
    else {
      sp(0.09, white, 0, 0.75, 0.22, 1.2, 0.8, 0.8);
      sp(0.025, M(0x5a3a4a), 0, 0.79, 0.3);
    }
    for (const k of [-1, 1]) {
      if (s.ear === 'long') {
        const e = new T.Mesh(new T.CapsuleGeometry(0.06, 0.3, 6, 12), body);
        e.position.set(k * 0.1, 1.18, -0.02);
        e.rotation.z = -k * 0.15;
        g.add(e);
        const i2 = new T.Mesh(new T.CapsuleGeometry(0.03, 0.22, 6, 10), pink);
        i2.position.set(k * 0.1, 1.18, 0.03);
        i2.rotation.z = -k * 0.15;
        g.add(i2);
      }
      if (s.ear === 'point') {
        const e = new T.Mesh(new T.ConeGeometry(0.09, 0.2, 12), body);
        e.position.set(k * 0.15, 1.06, 0);
        e.rotation.z = -k * 0.3;
        g.add(e);
      }
      if (s.ear === 'round') {
        sp(0.085, body, k * 0.18, 1.03, -0.02, 1, 1, 0.6);
      }
      if (s.ear === 'tiny') {
        sp(0.05, body, k * 0.16, 1.0, 0, 1, 1, 0.6);
      }
    }
    if (s.tail === 'puff') sp(0.09, white, 0, 0.3, -0.3);
    if (s.tail === 'fox') {
      const t1 = sp(0.13, body, 0, 0.36, -0.38, 0.9, 0.9, 1.7);
      t1.rotation.x = 0.6;
      sp(0.07, white, 0, 0.5, -0.56, 1, 1, 1.2);
    }
    if (s.tail === 'duck') sp(0.08, body, 0, 0.45, -0.3, 1, 0.6, 1.4);
    if (s.spikes) {
      const sm = M(s.spikes);
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2,
          b = 0.3 + (i % 3) * 0.35;
        const c = new T.Mesh(new T.ConeGeometry(0.055, 0.2, 6), sm);
        const dir = new T.Vector3(
          Math.sin(a) * Math.cos(b) * 0.9,
          Math.sin(b) + 0.2,
          -Math.abs(Math.cos(a)) * 0.9 - 0.2,
        ).normalize();
        c.position.set(dir.x * 0.3, 0.55 + dir.y * 0.3, dir.z * 0.3);
        c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
        g.add(c);
      }
    }
    inkify(g, 0.01);
    g.traverse(m => {
      if (m.isMesh) m.castShadow = true;
    });
    g.scale.setScalar(0.62); /* visitors are small animals, about knee to hip high */
    return g;
  }
  const VIS0 = [PLAZA[0] - 2.4, PLAZA[1] + 2.6];
  let vis = null;
  const visBub = el('ibub ivbub');
  visBub.style.display = 'none';
  const TYPE = {
    fruit: ['fruit', '🍎'],
    fish: ['fish', '🐟'],
    bug: ['bug', '🦋'],
    shell: ['shell', '🐚'],
    flower: ['flower', '🌸'],
  };
  function visTick(dt, S) {
    const d = day(),
      h = new Date().getHours() + (E.clockH ? E.clockH() : 0);
    const want = E.night() < 0.5;
    const V = R.visitorFor(d);
    if (want && (!vis || vis.d !== d)) {
      if (vis) sc.remove(vis.g);
      vis = { d, V, g: animal(V.id), x: VIS0[0], z: VIS0[1], t: 0, h: 0, jump: 0, said: false };
      vis.g.position.set(vis.x, gy(vis.x, vis.z), vis.z);
      sc.add(vis.g);
      E.addSolid(VIS0[0], VIS0[1], 0.35);
    }
    if (!want && vis) {
      sc.remove(vis.g);
      vis = null;
    }
    if (!vis) {
      visBub.style.display = 'none';
      return;
    }
    vis.t += dt;
    const helped = (S.vis || {})[d];
    const ps = outside();
    let tgt = null,
      bd = 9;
    for (const p of ps) {
      const q = dist(p, vis.x, vis.z);
      if (q < bd) {
        bd = q;
        tgt = p;
      }
    }
    const want2 = tgt ? Math.atan2(tgt.x - vis.x, tgt.z - vis.z) : Math.sin(vis.t * 0.3) * 1.2;
    let dr = want2 - vis.h;
    dr = Math.atan2(Math.sin(dr), Math.cos(dr));
    vis.h += dr * Math.min(1, dt * 3);
    if (vis.jump > 0) vis.jump -= dt;
    const hop = vis.jump > 0 ? Math.abs(Math.sin(vis.jump * 9)) * 0.3 : Math.abs(Math.sin(vis.t * 2.2)) * 0.02;
    vis.g.position.set(vis.x, gy(vis.x, vis.z) + hop, vis.z);
    vis.g.rotation.y = vis.h;
    if (helped && Math.random() < dt * 0.4) {
      const dd = el('iheart', '♥');
      dd.style.color = '#e7478f';
      fx.push({ abs: 1, d: dd, t: 0, x: vis.x, z: vis.z, y: gy(vis.x, vis.z) + 1.3 });
    }
    // the wish bubble over her head
    const sp = E.toScreen(vis.x, gy(vis.x, vis.z) + 1.05, vis.z);
    if (sp && !E.inside()) {
      visBub.style.display = 'flex';
      visBub.style.left = sp[0] + 'px';
      visBub.style.top = sp[1] + 'px';
      visBub.innerHTML = helped ? '💜' : `${TYPE[V.t][1]}${V.n > 1 ? ' ×' + V.n : ''}`;
    } else visBub.style.display = 'none';
    if (!vis.said && tgt && bd < 6) {
      vis.said = true;
      say(`🐾 ${V.name} is visiting today!`, 2600, '#42c99a');
    }
  }
  function visAct(pl) {
    const S = st(),
      V = vis.V,
      d = day();
    if ((S.vis || {})[d]) {
      say(`${V.name}: Thank you so much! I love the island 💜`, 2600, '#42c99a');
      vis.jump = 0.6;
      return;
    }
    const have = S.bag.filter(i => i.t === V.t);
    if (have.length < V.n) {
      say(
        `${V.name}: Could you bring me ${V.n > 1 ? V.n + ' ' : 'a '}${TYPE[V.t][0]}${V.n > 1 ? (V.t === 'fish' ? '' : V.t === 'fruit' ? '' : 's') : ''}? ${TYPE[V.t][1]}`,
        3000,
        '#42c99a',
      );
      return;
    }
    send(pl, { k: 'vgive', us: have.slice(0, V.n).map(i => i.u) });
    vis.jump = 1.2;
    burst(vis.x, gy(vis.x, vis.z) + 1, vis.z, 16);
    anim(pl, 'cheer', {});
    pl.cheerT = 1.4;
    sfx('buy');
    const F = R.byId(R.FURN, V.gift);
    say(
      `${V.name}: Yay, thank you! Here is a ${F ? F[1].toLowerCase() : 'gift'} for your house 🎁 (+${V.pay} tokens)`,
      4200,
      '#42c99a',
    );
  }

  /* 6. the island story: museum, café, flower show */
  const SITE = { museum: [-0.8, 13.4, Math.PI], cafe: [6.4, 15.6, Math.PI], show: [17.2, 5.6, Math.PI] };
  const SB = {},
    stSign = {};
  E.reserve && E.reserve(Object.values(SITE).map(s => [s[0], s[1], 2.2]));
  function museum() {
    const g = new T.Group(),
      wall = M(0xfff1de),
      trim = M(0xfffcf6),
      stone = M(0xe8dccb),
      roof = M(0xef8fa4),
      dark = M(0x8a5a3c),
      gold = M(0xffd447, { metalness: 0.3, roughness: 0.4 }),
      glass = M(0x9fd8f0, { roughness: 0.15 }); // a proper little museum
    const add = (geo, m, x, y, z, ry) => {
      const o = new T.Mesh(geo, m);
      o.position.set(x, y, z);
      if (ry) o.rotation.y = ry;
      g.add(o);
      return o;
    };
    add(new T.BoxGeometry(3.9, 0.22, 2.9), stone, 0, 0.11, 0);
    for (let i = 0; i < 3; i++)
      add(new T.BoxGeometry(2.6 - i * 0.25, 0.12, 0.32), stone, 0, 0.06 + i * 0.12, 1.78 - i * 0.22);
    add(new T.BoxGeometry(3.2, 1.75, 2.2), wall, 0, 0.22 + 0.875, -0.1);
    add(new T.BoxGeometry(3.3, 0.12, 2.3), roof, 0, 2.0, -0.1);
    for (const x of [-1.35, -0.8, 0.8, 1.35]) {
      add(new T.CylinderGeometry(0.12, 0.12, 1.6, 16), trim, x, 1.06, 1.3);
      add(new T.BoxGeometry(0.32, 0.1, 0.32), trim, x, 0.29, 1.3);
      add(new T.BoxGeometry(0.34, 0.1, 0.34), trim, x, 1.88, 1.3);
    }
    add(new T.BoxGeometry(3.6, 0.3, 0.5), trim, 0, 2.08, 1.3); // the frieze with the name on it
    const pr = new T.Shape();
    pr.moveTo(-1.85, 0);
    pr.lineTo(1.85, 0);
    pr.lineTo(0, 0.78);
    pr.lineTo(-1.85, 0);
    const pe = add(new T.ExtrudeGeometry(pr, { depth: 2.95, bevelEnabled: false }), roof, 0, 2.23, -1.4);
    const pi = new T.Shape();
    pi.moveTo(-1.45, 0.08);
    pi.lineTo(1.45, 0.08);
    pi.lineTo(0, 0.62);
    pi.lineTo(-1.45, 0.08);
    add(new T.ShapeGeometry(pi), trim, 0, 2.23, 1.56);
    const em = add(new T.CylinderGeometry(0.16, 0.16, 0.05, 20), gold, 0, 2.5, 1.58);
    em.rotation.x = Math.PI / 2;
    const tex = E.cvt(512, 96, (c, W, H) => {
      c.fillStyle = '#fffcf6';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#e7478f';
      c.font = '400 72px Lilita, sans-serif';
      c.textAlign = 'center';
      c.fillText('MUSEUM', W / 2, 74);
    });
    add(new T.PlaneGeometry(1.9, 0.28), new T.MeshBasicMaterial({ map: tex }), 0, 2.08, 1.56);
    const dr = add(new T.BoxGeometry(0.9, 1.15, 0.06), dark, 0, 0.8, 1.0);
    const arch = add(new T.CylinderGeometry(0.45, 0.45, 0.06, 20, 1, false, 0, Math.PI), dark, 0, 1.37, 1.0);
    arch.rotation.x = Math.PI / 2;
    arch.rotation.z = Math.PI / 2;
    arch.rotation.y = 0;
    arch.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
    add(new T.BoxGeometry(0.03, 1.1, 0.07), M(0x5a3a2a), 0, 0.8, 1.04);
    for (const x of [-0.18, 0.18]) add(new T.SphereGeometry(0.035, 8, 6), gold, x, 0.85, 1.06);
    for (const x of [-1.08, 1.08]) {
      add(new T.BoxGeometry(0.42, 0.62, 0.05), glass, x, 1.2, 1.0);
      add(new T.BoxGeometry(0.5, 0.06, 0.1), trim, x, 0.87, 1.02);
    }
    for (const [x, c] of [
      [-1.62, 0xe7478f],
      [1.62, 0x7cc3ee],
    ]) {
      add(new T.BoxGeometry(0.28, 0.8, 0.03), M(c), x, 1.35, 1.0);
      add(new T.CylinderGeometry(0.015, 0.015, 0.4, 6), dark, x, 1.77, 1.0).rotation.z = Math.PI / 2;
    }
    for (const x of [-1.6, 1.6]) {
      add(new T.CylinderGeometry(0.18, 0.14, 0.3, 14), M(0xc9785a), x, 0.37, 1.85);
      add(new T.SphereGeometry(0.24, 12, 10), M(0x5fae48), x, 0.65, 1.85);
      add(new T.SphereGeometry(0.06, 8, 6), M(0xff9cc8), x + 0.1, 0.8, 1.98);
    }
    return g;
  }
  function cafe() {
    const g = new T.Group(),
      wood = M(0xc18a55),
      white = M(0xfffaf0),
      pink = M(0xf08bb4);
    const ctr = new T.Mesh(new T.BoxGeometry(2.2, 0.95, 0.8), wood);
    ctr.position.set(0, 0.475, -0.6);
    g.add(ctr);
    const top = new T.Mesh(new T.BoxGeometry(2.35, 0.08, 0.95), white);
    top.position.set(0, 0.99, -0.6);
    g.add(top);
    const back = new T.Mesh(new T.BoxGeometry(2.4, 2.1, 0.2), white);
    back.position.set(0, 1.05, -1.25);
    g.add(back);
    for (const x of [-1.15, 1.15]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.3, 10), wood);
      p.position.set(x, 1.15, -0.15);
      g.add(p);
    }
    for (let i = 0; i < 8; i++) {
      const s = new T.Mesh(new T.BoxGeometry(2.6 / 8, 0.06, 1.35), i % 2 ? white : pink);
      s.position.set(-1.3 + 2.6 / 16 + (i * 2.6) / 8, 2.32, -0.62);
      s.rotation.x = 0.28;
      g.add(s);
      const v = new T.Mesh(
        new T.CylinderGeometry(2.6 / 16, 2.6 / 16, 0.05, 12, 1, false, 0, Math.PI),
        i % 2 ? white : pink,
      );
      v.rotation.z = Math.PI / 2;
      v.rotation.y = Math.PI / 2;
      v.position.set(-1.3 + 2.6 / 16 + (i * 2.6) / 8, 2.13, 0.02);
      g.add(v);
    }
    for (const [x, z] of [
      [-0.6, -0.6],
      [0.1, -0.62],
      [0.65, -0.58],
    ]) {
      const m = new T.Mesh(
        new T.CylinderGeometry(0.06, 0.05, 0.12, 12),
        [M(0xffffff), M(0xe7478f), M(0x7cc3ee)][((x * 10) | 0) % 3 < 0 ? 0 : ((x * 10) | 0) % 3],
      );
      m.position.set(x, 1.09, z);
      g.add(m);
    }
    const tex = E.cvt(512, 128, (c, W, H) => {
      c.fillStyle = '#fffaf0';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#e7478f';
      c.font = '400 80px Lilita, sans-serif';
      c.textAlign = 'center';
      c.fillText('Lavi Café', W / 2, 92);
    });
    const bn = new T.Mesh(new T.PlaneGeometry(1.7, 0.42), new T.MeshBasicMaterial({ map: tex }));
    bn.position.set(0, 1.75, -1.14);
    g.add(bn);
    for (const [tx, tz] of [
      [-1.5, 1.4],
      [1.5, 1.4],
    ]) {
      const t1 = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.05, 20), white);
      t1.position.set(tx, 0.72, tz);
      g.add(t1);
      const l = new T.Mesh(new T.CylinderGeometry(0.05, 0.08, 0.72, 10), wood);
      l.position.set(tx, 0.36, tz);
      g.add(l);
      for (const k of [-1, 1]) {
        const s = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.06, 16), pink);
        s.position.set(tx + k * 0.7, 0.4, tz);
        g.add(s);
        const sl = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 0.4, 8), wood);
        sl.position.set(tx + k * 0.7, 0.2, tz);
        g.add(sl);
      }
    }
    return g;
  }
  function show() {
    const g = new T.Group(),
      white = M(0xfffaf0),
      pink = M(0xf08bb4),
      green = M(0x5fae48);
    const st0 = new T.Mesh(new T.CylinderGeometry(1.5, 1.6, 0.26, 32), white);
    st0.position.y = 0.13;
    g.add(st0);
    const rim = new T.Mesh(new T.TorusGeometry(1.55, 0.06, 8, 40), pink);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.26;
    g.add(rim);
    const arch = new T.Mesh(new T.TorusGeometry(1.2, 0.1, 10, 32, Math.PI), green);
    arch.position.set(0, 0.26, -1.0);
    g.add(arch);
    for (let i = 0; i < 16; i++) {
      const a = (i / 15) * Math.PI;
      const f = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), M([0xe7478f, 0xffd447, 0xb98be0, 0xff9cc8][i % 4]));
      f.position.set(Math.cos(a) * 1.2, 0.26 + Math.sin(a) * 1.2, -1.0);
      g.add(f);
    }
    for (const [x, z, h] of [
      [-0.6, -0.2, 0.3],
      [0, -0.3, 0.42],
      [0.6, -0.2, 0.3],
    ]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.22, 0.25, h, 16), white);
      p.position.set(x, 0.26 + h / 2, z);
      g.add(p);
      const t = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.02, 16), pink);
      t.position.set(x, 0.27 + h, z);
      g.add(t);
    }
    const tex = E.cvt(512, 128, (c, W, H) => {
      c.fillStyle = '#fffaf0';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#e7478f';
      c.font = '400 76px Lilita, sans-serif';
      c.textAlign = 'center';
      c.fillText('Flower Show', W / 2, 90);
    });
    const bn = new T.Mesh(new T.PlaneGeometry(1.5, 0.38), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }));
    bn.position.set(0, 1.75, -1.0);
    g.add(bn);
    return g;
  }
  const BUILD = { museum, cafe, show };
  const rise = [];
  function storyTick(dt, S) {
    for (const [id, name, txt, need] of R.STORY) {
      const [x, z, ry] = SITE[id],
        built = (S.story || {})[id],
        prog = R.storyProg(S, id);
      if (!built && !stSign[id]) {
        stSign[id] = sign(x, z + 2.4, 0, name.replace(/^The /, ''), `${Math.min(prog, need)}/${need} · ${txt}`);
        E.addSolid(x, z + 2.4, 0.2);
      }
      if (!built && stSign[id] && stSign[id].userData.p !== prog) {
        stSign[id].userData.p = prog;
        signText(
          stSign[id],
          name.replace(/^The /, ''),
          `${Math.min(prog, need)}/${need} · ${txt.replace(/^(Find|Sell|Grow and pick) /, '')}`,
        );
      }
      if (!built && prog >= need && first() && !SB['s' + id]) {
        SB['s' + id] = 1;
        send(first(), { k: 'story', s: id });
      }
      if (built && !SB[id]) {
        if (stSign[id]) {
          sc.remove(stSign[id]);
          stSign[id] = null;
        }
        const g = BUILD[id]();
        inkify(g, 0.012);
        g.position.set(x, gy(x, z), z);
        g.rotation.y = 0;
        sc.add(g);
        SB[id] = g;
        g.userData.id = 'story_' + id; // fronts face south, towards the usual camera
        if (id === 'museum') (E.addSolid(x, z, 1.2), E.addSolid(x - 1.0, z, 1.1), E.addSolid(x + 1.0, z, 1.1));
        if (id === 'show') E.addSolid(x, z, 1.5);
        if (id === 'cafe') {
          for (const dx of [-0.8, 0, 0.8]) E.addSolid(x + dx, z - 0.75, 0.45);
          for (const tx of [-1.5, 1.5]) E.addSolid(x + tx, z + 1.4, 0.45);
        }
        if (built === day()) {
          g.scale.y = 0.02;
          rise.push({ g, t: 0 });
          setTimeout(() => {
            say(`✨ ${name} is open! Go and have a look.`, 5000, '#42c99a');
            burst(x, 2, z, 24);
            sfx('buy');
            for (const p of outside())
              if (dist(p, x, z) < 14) {
                anim(p, 'celebrate', {});
                p.cheerT = 2.2;
              }
          }, 300);
        }
      }
    }
    for (const r of rise.slice()) {
      r.t += dt;
      const u = Math.min(1, r.t / 1.4);
      r.g.scale.y = Math.max(0.02, 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2);
      if (u >= 1) {
        r.g.scale.y = 1;
        rise.splice(rise.indexOf(r), 1);
      }
    }
  }
  // where you stand to use each place (fronts face south)
  const front = id => {
    const [x, z] = SITE[id];
    return id === 'museum' ? [x, z + 1.95] : id === 'cafe' ? [x, z + 0.2] : [x, z + 1.9];
  };
  const CAFESEAT = () => {
    const [x, z] = SITE.cafe;
    const out = [];
    for (const [tx, tz] of [
      [-1.5, 1.4],
      [1.5, 1.4],
    ])
      for (const k of [-1, 1]) out.push([x + tx + k * 0.7, z + tz, k > 0 ? -Math.PI / 2 : Math.PI / 2, 'bench', 0.1]);
    return out;
  }; // seats face their table
  function cocoa(pl) {
    if (pl.mug) return;
    const g = new T.Group();
    const c = new T.Mesh(new T.CylinderGeometry(0.045, 0.038, 0.09, 14), M(0xffffff));
    g.add(c);
    const t = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.01, 14), M(0x8a5a3c));
    t.position.y = 0.042;
    g.add(t);
    inkify(g, 0.004);
    sc.add(g);
    pl.mug = { g, t: 0 };
    say(`${pl.name} got a hot cocoa ☕`, 2000, '#c18a55');
    sfx('pick');
    send(pl, { k: 'cocoa' });
  }
  function showFlower(pl) {
    const S = st(),
      d = day();
    const D = ((S.fshow || {})[d] || {})[pl.id];
    if (D) {
      say('Come back tomorrow with another flower 🌸', 2200);
      return;
    }
    const fl = S.bag.find(i => i.t === 'flower');
    if (!fl) {
      say('Bring a flower from the garden to show 🌸', 2400);
      return;
    }
    send(pl, { k: 'fshow', u: fl.u });
    setTimeout(() => {
      const r = (((st().fshow || {})[d] || {})[pl.id] || {}).rb;
      if (!r) return;
      const RB = { blue: ['🥇 Blue ribbon', 60], red: ['🥈 Red ribbon', 40], yellow: ['🥉 Yellow ribbon', 25] }[r];
      say(`${pl.name}'s ${fl.col || ''} flower won a <b>${RB[0]}</b>! +${RB[1]} tokens`, 3000, '#e7478f');
      anim(pl, 'cheer', {});
      pl.cheerT = 1.4;
      burst(pl.x, pl.y + 1.6, pl.z, 10, ['✿', '❀']);
      sfx('buy');
    }, 350);
  }

  /* 7. the sell box by the house */
  const SBX = [Wd.MAILBOX[0] + 1.6, Wd.MAILBOX[1] - 0.3];
  {
    const g = new T.Group();
    const box = new T.Mesh(new T.BoxGeometry(0.62, 0.44, 0.46), M(0xc18a55));
    box.position.y = 0.22;
    g.add(box);
    const lid = new T.Mesh(new T.BoxGeometry(0.68, 0.07, 0.52), M(0xa8744c));
    lid.position.y = 0.47;
    g.add(lid);
    for (const x of [-0.31, 0.31]) {
      const s = new T.Mesh(new T.BoxGeometry(0.04, 0.46, 0.48), M(0x8a5a3c));
      s.position.set(x, 0.23, 0);
      g.add(s);
    }
    const tex = E.cvt(256, 128, (c, W, H) => {
      c.fillStyle = '#fff4dc';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#4a3560';
      c.font = '400 54px Lilita, sans-serif';
      c.textAlign = 'center';
      c.fillText('Sell box', W / 2, 76);
      c.font = '40px sans-serif';
      c.fillText('🪙', W / 2, 120);
    });
    const lb = new T.Mesh(new T.PlaneGeometry(0.42, 0.21), new T.MeshBasicMaterial({ map: tex }));
    lb.position.set(0, 0.25, 0.232);
    g.add(lb);
    g.position.set(SBX[0], gy(SBX[0], SBX[1]), SBX[1]);
    g.rotation.y = -0.3;
    inkify(g, 0.006);
    sc.add(g);
    E.addSolid(SBX[0], SBX[1], 0.3);
  }

  /* what A does here (outside) */
  api.acts = pl => {
    if (dist(pl, SBX[0], SBX[1]) < 1.1) return { k: 'pl', a: 'sellbox', txt: 'Sell box' };
    if (seek && seek.hid && dist(pl, seek.x, seek.z) < 1.5) return { k: 'pl', a: 'found', txt: 'Found you!' };
    if (vis && dist(pl, vis.x, vis.z) < 1.5) {
      const S = st(),
        V = vis.V;
      const helped = (S.vis || {})[day()];
      const have = S.bag.filter(i => i.t === V.t).length;
      return {
        k: 'pl',
        a: 'visitor',
        txt: helped
          ? `Talk to ${V.name.split(' ')[0]}`
          : have >= V.n
            ? `Give ${V.n} ${TYPE[V.t][0]}`
            : `Talk to ${V.name.split(' ')[0]}`,
      };
    }
    if (dist(pl, RACE[0], RACE[1]) < 1.3)
      return { k: 'pl', a: 'race', txt: race ? 'Race is on!' : 'Start a fishing race' };
    const S = st();
    for (const id of Object.keys(SB)) {
      if (!/^(museum|cafe|show)$/.test(id) || !SB[id]) continue;
      const f = front(id);
      if (dist(pl, f[0], f[1]) < 1.2)
        return {
          k: 'pl',
          a: id,
          txt: id === 'museum' ? 'Visit the museum' : id === 'cafe' ? 'Get a hot cocoa' : 'Show a flower',
        };
    }
    if (SB.cafe) for (const s of CAFESEAT()) if (dist(pl, s[0], s[1]) < 0.8) return { k: 'sit', s, txt: 'Sit' };
    return null;
  };
  api.act = (pl, n) => {
    const a = n.a;
    if (a === 'sellbox') {
      openPanel(pl, 'shop', { tab: 'sell' });
      return;
    }
    if (a === 'found') return seekFound(pl);
    if (a === 'visitor') return visAct(pl);
    if (a === 'race') return race ? null : raceStart(pl);
    if (a === 'museum') {
      openPanel(pl, 'museum');
      return;
    }
    if (a === 'cafe') return cocoa(pl);
    if (a === 'show') return showFlower(pl);
    if (a === 'carry') {
      const dc = E.deco();
      if (!dc) return;
      dc.helper = pl.id;
      pl.busy = { k: 'carry' };
      hint(pl, '<i>B</i> Let go');
      say(`${pl.name} grabs the other end! Moving together is faster 💪`, 2200, '#b98be0');
      return;
    }
  };
  api.plAct = (pl, a) => {
    if (a === 'map') return openPanel(pl, 'map', mapData());
    if (a === 'tour') return api.tourStart(pl);
    if (a === 'seek') return api.seekStart(pl);
    if (a === 'tutskip') return send(pl, { k: 'tutskip' });
  };
  api.laviGoal = (lv, near, pls) => {
    if (seek) return { x: seek.x, z: seek.z, spd: seek.hid ? 0 : 6, mode: seek.hid ? 'sit' : 'walk', stay: 1 };
    if (tutTarget && !lv.inside) {
      const tx = tutTarget[0],
        tz = tutTarget[1],
        dp = dist(near, tx, tz);
      if (dp < 4) {
        const a = Math.atan2(near.x - tx, near.z - tz);
        const gx = tx + Math.sin(a) * 1.1,
          gz = tz + Math.cos(a) * 1.1;
        return { x: gx, z: gz, spd: dist(lv, gx, gz) > 0.2 ? 3 : 0, mode: dist(lv, gx, gz) > 0.2 ? 'walk' : 'sit' };
      }
      const dl = dist(lv, near.x, near.z);
      const dx = tx - near.x,
        dz = tz - near.z,
        L = Math.hypot(dx, dz) || 1;
      const gx = near.x + (dx / L) * 2.4,
        gz = near.z + (dz / L) * 2.4;
      if (dl > 4.5) return null;
      return { x: gx, z: gz, spd: dist(lv, gx, gz) > 0.25 ? 3.4 : 0, mode: dist(lv, gx, gz) > 0.25 ? 'walk' : 'sit' };
    }
    return null;
  };

  /* 2. the island map */
  let mapImg = null,
    mapT = 0,
    mapW = '';
  const MBH = { x0: -35, x1: 35, z0: -26, z1: 26, cx: 0, cz: 0 },
    MBS = { x0: SX - 26, x1: SX + 26, z0: SZ - 19.3, z1: SZ + 19.3, cx: SX, cz: SZ };
  let MB = MBH; // Sunset Isle has its own map
  const onSunset = () => {
    const p0 = [...P.values()][0];
    return !!p0 && p0.x > 70;
  };
  function mapPic() {
    const w = onSunset() ? 's' : 'h';
    if (w !== mapW) {
      mapImg = null;
      mapW = w;
    }
    if (mapImg && now() - mapT < 120000) return mapImg;
    const W = 720,
      H = Math.round((W * (MB.z1 - MB.z0)) / (MB.x1 - MB.x0));
    const cam = new T.OrthographicCamera(MB.x0 - MB.cx, MB.x1 - MB.cx, -(MB.z0 - MB.cz), -(MB.z1 - MB.cz), 0.1, 200);
    cam.position.set(MB.cx, 80, MB.cz);
    cam.up.set(0, 0, -1);
    cam.lookAt(MB.cx, 0, MB.cz);
    const rt = new T.WebGLRenderTarget(W, H);
    const r = E.rend;
    const hid = [];
    for (const p of P.values()) {
      hid.push([p.p.root, p.p.root.visible]);
      p.p.root.visible = false;
    }
    if (E.laviM()) {
      hid.push([E.laviM(), E.laviM().visible]);
      E.laviM().visible = false;
    }
    hid.push([arrow, arrow.visible]);
    arrow.visible = false;
    const fog = sc.fog;
    sc.fog = null;
    r.setRenderTarget(rt);
    r.render(sc, cam);
    const px = new Uint8Array(W * H * 4);
    r.readRenderTargetPixels(rt, 0, 0, W, H, px);
    r.setRenderTarget(null);
    sc.fog = fog;
    for (const [o, v] of hid) o.visible = v;
    rt.dispose();
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    const id = g.createImageData(W, H);
    for (let y = 0; y < H; y++) id.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    g.putImageData(id, 0, 0);
    const nt = E.night ? E.night() : 0;
    if (nt > 0.2) {
      const c2 = document.createElement('canvas');
      c2.width = W;
      c2.height = H;
      const g2 = c2.getContext('2d');
      g2.filter = `brightness(${1 + nt * 1.3}) saturate(1.15)`;
      g2.drawImage(c, 0, 0);
      g.clearRect(0, 0, W, H);
      g.drawImage(c2, 0, 0);
    } // a bright map at night too
    mapImg = c.toDataURL('image/jpeg', 0.72);
    mapT = now();
    return mapImg;
  }
  function mapData() {
    const S = st(),
      d = day(),
      mk = [],
      ready = [];
    const add = (x, z, ic, lab, big) =>
      mk.push({
        u: +((x - MB.x0) / (MB.x1 - MB.x0)).toFixed(3),
        v: +((z - MB.z0) / (MB.z1 - MB.z0)).toFixed(3),
        ic,
        lab,
        big: big ? 1 : 0,
      });
    MB = onSunset() ? MBS : MBH;
    if (MB === MBS) {
      const IS = E.isle && E.isle();
      add(SX + MOUTH[0], SZ - 4.2, '💎', 'Waterfall cave', 1);
      add(SX + SPRING[0], SZ + SPRING[1], '♨️', 'Hot spring', 1);
      if (IS) add(IS.AWAY.sx, IS.AWAY.sz, '⛵', 'Boat home', 1);
      add(SX + 18.6, SZ, '🦀', 'Rock pools');
      const S0 = st();
      for (const [id, x, z, ic, lab] of [
        ['juice', 105, 8.5, '🥤', 'Juice bar'],
        ['hut', 129, 10, '🛖', 'Beach hut'],
        ['lookout', 123.4, -10, '🔭', 'Lookout'],
      ])
        if (R.projOf(S0, id).done) add(x, z, ic, lab, 1);
      const sh2 = E.picks().filter(q => q.t === 'shell' && q.x > 70);
      for (const q of sh2) add(q.x, q.z, '🐚', 'Shell');
      if (sh2.length) ready.push(`🐚 ${sh2.length} shell${sh2.length > 1 ? 's' : ''} on the beach`);
      const gl = IS && IS.gemsLeft ? IS.gemsLeft() : 0;
      if (gl) ready.push(`💎 ${gl} crystal${gl > 1 ? 's' : ''} to find in the cave`);
      if (!(S0.chest || {})[d]) ready.push('🪙 The cave chest is full today');
      for (const D of R.PROJ) {
        if (!['hut', 'juice', 'steps', 'lookout'].includes(D[0])) continue;
        const P0 = R.projOf(S0, D[0]);
        if (P0.done || P0.d === d) continue;
        const sg = E.projSign && E.projSign(D[0]);
        if (sg) add(sg[0], sg[1], '🔨', D[1]);
      }
      for (const p of P.values())
        mk.push(
          Object.assign(
            { me: 1, c: p.col || '#e7478f', n: (p.name || '?')[0] },
            {
              u: +((Math.min(p.x, SX + 26) - MB.x0) / (MB.x1 - MB.x0)).toFixed(3),
              v: +((p.x > 450 ? SZ - 4 : p.z) - MB.z0) / (MB.z1 - MB.z0),
              lab: p.name,
            },
          ),
        );
      return { img: mapPic(), marks: mk, ready, title: 'Sunset Isle' };
    }
    {
      const IS = E.isle && E.isle();
      if (IS) add(IS.HOME.sx, IS.HOME.sz, '⛵', 'Boat to Sunset Isle');
    }
    add(Wd.HOUSE[0], Wd.HOUSE[1], '🏠', 'Home', 1);
    add(SHOP[0], SHOP[1], '🛍️', 'Lavi Shop', 1);
    add(SBX[0], SBX[1] + 0.6, '🪙', 'Sell box');
    for (const id of ['museum', 'cafe', 'show'])
      if (SB[id])
        add(
          SITE[id][0],
          SITE[id][1],
          { museum: '🏛️', cafe: '☕', show: '🌸' }[id],
          { museum: 'Museum', cafe: 'Café', show: 'Flower show' }[id],
          1,
        );
    let fr = 0;
    for (const tr of E.trees)
      if (tr.built === 'tree' && tr.fruit && tr.fruit.length && tr.fruit.some(f => f.visible !== false)) {
        fr++;
        add(tr.x, tr.z, '🍎', 'Fruit');
      }
    if (fr) ready.push(`🍎 ${fr} tree${fr > 1 ? 's' : ''} with fruit`);
    const dg = E.digs();
    for (const q of dg) add(q.g.position.x, q.g.position.z, '✖️', 'Dig spot');
    if (dg.length) ready.push(`✖️ ${dg.length} dig spot${dg.length > 1 ? 's' : ''}`);
    const sh = E.picks().filter(q => q.t === 'shell');
    for (const q of sh) add(q.x, q.z, '🐚', 'Shell');
    if (sh.length) ready.push(`🐚 ${sh.length} shell${sh.length > 1 ? 's' : ''} on the beach`);
    const b = E.bottle();
    if (b) {
      add(b.x, b.z, '🍾', 'Message bottle');
      ready.push('🍾 A message bottle washed up');
    }
    if (vis) {
      add(
        vis.x,
        vis.z,
        { bunny: '🐰', bunny2: '🐰', fox: '🦊', fox2: '🦊', bear: '🐻', bear2: '🐻', duck: '🦆', hedgehog: '🦔' }[
          vis.V.id
        ] || '🐾',
        vis.V.name,
      );
      if (!(S.vis || {})[d]) ready.push(`🐾 ${vis.V.name} would like ${vis.V.n} ${TYPE[vis.V.t][0]}`);
    }
    for (const D of R.PROJ) {
      const P0 = R.projOf(S, D[0]);
      if (P0.done || P0.d === d) continue;
      const sg = E.projSign && E.projSign(D[0]);
      if (sg) {
        add(sg[0], sg[1], '🔨', D[1]);
      }
    }
    if ((S.mats || {}).wood || (S.mats || {}).stone) ready.push('🔨 A building project can grow today');
    const wp = S.plots || {},
      pl0 = Object.keys(wp).filter(k => wp[k] && !wp[k].w.includes(d)).length;
    if (pl0) {
      add(GARDEN[0], GARDEN[1], '💧', 'Garden');
      ready.push(`💧 ${pl0} flower${pl0 > 1 ? 's' : ''} to water`);
    }
    add(RACE[0], RACE[1], '🎣', 'Fishing race');
    if (tutTarget) add(tutTarget[0], tutTarget[1], '⭐', "Lavi's first day", 1);
    for (const p of P.values())
      if (!p.inside)
        mk.push(
          Object.assign(
            { me: 1, c: p.col || '#e7478f', n: (p.name || '?')[0] },
            {
              u: +((p.x - MB.x0) / (MB.x1 - MB.x0)).toFixed(3),
              v: +((p.z - MB.z0) / (MB.z1 - MB.z0)).toFixed(3),
              lab: p.name,
            },
          ),
        );
    if (!lavi.inside && !lavi.hidden) add(lavi.x, lavi.z, '🐱', 'Lavi');
    return { img: mapPic(), marks: mk, ready };
  }
  api.mapData = mapData;

  /* 8. big moments */
  const bigCard = el('ibigc');
  bigCard.style.display = 'none';
  let bigT = 0;
  api.bigMoment = (title, sub, icon) => {
    bigCard.innerHTML = `<div class="bgi">${icon || '🏆'}</div><b>${title}</b><span>${sub || ''}</span>`;
    bigCard.style.display = '';
    bigCard.classList.remove('go');
    void bigCard.offsetWidth;
    bigCard.classList.add('go');
    bigT = now() + 5200;
    sfx('buy');
    for (const p of outside()) burst(p.x, p.y + 1.8, p.z, 22);
    E.laviHop && E.laviHop();
    E.laviSay && E.laviSay('🎉', 2000);
  };

  /* the frame */
  api.sync = (S, d) => {
    tutTick(S);
    eventTick(S);
  };
  api.tick = (dt, t) => {
    const S = st();
    raceTick(dt);
    seekTick(dt);
    tourTick(dt);
    carryTick();
    visTick(dt, S);
    storyTick(dt, S);
    if (bigT && now() > bigT) {
      bigCard.style.display = 'none';
      bigT = 0;
    }
    if (tutTarget && !E.inside()) {
      const p = first();
      const near = p && dist(p, tutTarget[0], tutTarget[1]) < 2.2;
      arrow.visible = !near;
      arrow.position.set(tutTarget[0], gy(tutTarget[0], tutTarget[1]) + 1.9 + Math.sin(t / 300) * 0.15, tutTarget[1]);
      arrow.rotation.y = t / 700;
    } else arrow.visible = false;
    if ((++api.n | 0) % 60 === 0) tutTick(S);
  };
  api.n = 0;
  api.busyKinds = ['carry'];
  api.state = () => ({
    race: !!race,
    seek: seek && { hid: seek.hid, x: seek.x, z: seek.z },
    vis: vis && { x: vis.x, z: vis.z, id: vis.V.id },
    tut: tutTarget,
    story: Object.keys(SB),
    tour: !!tour,
    SITE,
    RACE,
    SBX,
  });
  return api;
}
