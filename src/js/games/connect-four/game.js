/* FOUR IN A ROW */
function c4Win(b) {
  const D = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 7; c++) {
      const ch = b[r * 7 + c];
      if (ch === '.') continue;
      for (const [dr, dc] of D) {
        const cells = [];
        for (let i = 0; i < 4; i++) {
          const rr = r + dr * i,
            cc = c + dc * i;
          if (rr < 0 || rr > 5 || cc < 0 || cc > 6 || b[rr * 7 + cc] !== ch) break;
          cells.push(rr * 7 + cc);
        }
        if (cells.length === 4) return cells;
      }
    }
  return null;
}
/* rig geometry (SVG units): aim row 100 tall, then the frame (26 side, 20 top, 34 bottom, 100 per cell), then feet */
const C4W = 752,
  C4H = 790,
  C4X = c => 26 + 50 + 100 * c,
  C4Y = r => 100 + 20 + 50 + 100 * r;
function c4FrameSVG() {
  let holes = '',
    rims = '';
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 7; c++) {
      const x = C4X(c),
        y = C4Y(r);
      holes += `M${x - 41},${y}a41,41 0 1,0 82,0a41,41 0 1,0 -82,0z`;
      rims += `<circle cx="${x}" cy="${y}" r="43.5" fill="none" stroke="url(#c4rim)" stroke-width="5"/>`;
    }
  const fy = 100,
    fh = 654;
  return `<svg class="c4frame" viewBox="0 0 ${C4W} ${C4H}" aria-hidden="true"><defs>
  <linearGradient id="c4body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3D8BF2"/><stop offset="1" stop-color="#1D5FCF"/></linearGradient>
  <linearGradient id="c4rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A2E70" stop-opacity=".6"/><stop offset="1" stop-color="#A9CCFF" stop-opacity=".9"/></linearGradient>
  <filter id="c4sh" x="-6%" y="-6%" width="112%" height="116%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#000" flood-opacity=".28"/></filter></defs>
  <g filter="url(#c4sh)"><path d="M-6,${C4H}L40,${fy + fh - 8}h52l18,${C4H - (fy + fh - 8)}z" fill="#1849A8"/><path d="M${C4W + 6},${C4H}L${C4W - 40},${fy + fh - 8}h-52l-18,${C4H - (fy + fh - 8)}z" fill="#1849A8"/>
  <path fill-rule="evenodd" fill="url(#c4body)" d="M30,${fy}h${C4W - 60}a30,30 0 0 1 30,30v${fh - 60}a30,30 0 0 1 -30,30h-${C4W - 60}a30,30 0 0 1 -30,-30v-${fh - 60}a30,30 0 0 1 30,-30z${holes}"/></g>
  ${rims}</svg>`;
}
function c4Hud(g, can) {
  const st = g.status,
    used = p => [...g.board].filter(ch => ch === (p === 'p1' ? '1' : '2')).length;
  const side = p =>
    `<div class="c4-side ${p}${st === 'active' && g.turn === p ? ' on' : ''}"><span class="c4-av">${ava(p)}</span><small>${p === me ? 'You' : nm(p)}</small><b><i class="c4mini ${p}"></i>${21 - used(p)}</b></div>`;
  let cap;
  if (st === 'done') {
    cap =
      g.winner === 'tie'
        ? '<span class="c4-cap">It’s a tie!</span>'
        : g.winner === me
          ? '<span class="c4-cap win">You won!</span>'
          : '<span class="c4-cap lose">You lost</span>';
  } else if (can)
    cap = `<span class="c4-cap go">${
      (() => {
        try {
          return localStorage.getItem('gn-c4-hint');
        } catch (_) {
          return 1;
        }
      })()
        ? 'Your turn'
        : 'Your turn: tap a column'
    }</span>`;
  else {
    const sent = ui.g.c4sent && Date.now() - ui.g.c4sent < 900;
    cap = `<span class="c4-cap${sent ? ' sent' : ''}">${sent ? 'Sent' : `${esc(nameOf(g.turn))}’s turn`}</span>`;
  }
  return `<div class="c4-hud">${side(me)}${cap}${side(other(me))}</div>`;
}
G.c4 = {
  title: 'Connect 4',
  busy: () => !!ui.g.c4anim,
  blurb: 'Drop discs. First to line up four wins.',
  modal() {
    return `<h2>New Connect 4</h2><p class="sub">Tap a column to drop your disc. Four in a line wins.</p>${startRow('c4')}`;
  },
  async start() {
    await create(base('c4', { board: '.'.repeat(42), turn: me, last: -1 }));
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `${42 - (g.board.match(/\./g) || []).length} discs played`,
  view(g) {
    const win = c4Win(g.board) || [],
      can = g.status === 'active' && g.turn === me;
    /* the last disc drops in once per phone, even when the game is opened later */
    const lastBy = g.last >= 0 ? (g.board[g.last] === '1' ? 'p1' : 'p2') : null,
      sk = 'gn2-c4-seen-' + g.id + '-' + me;
    let sv = null;
    try {
      sv = localStorage.getItem(sk);
    } catch (e) {
      report(e);
    }
    const fresh = ui.g.c4seen !== undefined ? ui.g.c4seen !== g.last : lastBy && lastBy !== me && sv !== String(g.last);
    ui.g.c4seen = g.last;
    try {
      localStorage.setItem(sk, String(g.last));
    } catch (e) {
      report(e);
    }
    const pct = (v, t) => ((v / t) * 100).toFixed(3) + '%';
    let discs = '';
    [...g.board].forEach((ch, i) => {
      if (ch === '.') return;
      const r = Math.floor(i / 7),
        c = i % 7,
        p = ch === '1' ? 'p1' : 'p2';
      const _c3 = window.GNI3P && GNI3P(p, 'c4', GNI3O.c4);
      discs += `<i class="c4d ${p}${_c3 ? ' g3' : window.GNGL && GNGL(p, 'c4') ? ' gl-' + GNGL(p, 'c4').slice(1) : ''}${i === g.last && fresh ? ' drop' : ''}${win.length && !win.includes(i) ? ' dim' : ''}${win.includes(i) ? ' win' : ''}" data-r="${r}" style="--rr:${r};${_c3 ? `--g3:url(${_c3.src});` : ''}left:${pct(C4X(c) - 44, C4W)};top:${pct(C4Y(r) - 44, C4H)}"></i>`;
    });
    let over = '';
    if (win.length) {
      const a = win[0],
        b = win[3];
      over =
        win.map(i => `<circle class="c4wr" cx="${C4X(i % 7)}" cy="${C4Y(Math.floor(i / 7))}" r="45"/>`).join('') +
        `<line class="c4wl" x1="${C4X(a % 7)}" y1="${C4Y(Math.floor(a / 7))}" x2="${C4X(b % 7)}" y2="${C4Y(Math.floor(b / 7))}"/>`;
    } else if (g.last >= 0 && lastBy !== me)
      over = `<circle class="c4last" cx="${C4X(g.last % 7)}" cy="${C4Y(Math.floor(g.last / 7))}" r="44"/>`;
    const cols = Array.from({ length: 7 }, (_, c) => {
      const full = g.board[c] !== '.';
      return `<button class="c4col${full ? ' full' : ''}" style="left:${pct(C4X(c) - 50, C4W)}" data-c="${c}" ${can ? 'data-act="c4-drop"' : 'disabled'} aria-label="Column ${c + 1}${full ? ', full' : ''}"></button>`;
    }).join('');
    return `${head('Connect 4')}<div class="c4scene${can ? ' can' : ''}">${c4Hud(g, can)}<div class="c4stage"><div class="c4rig ${me}${ui.g.c4drain === g.id ? ' drain' : ''}">
      <div class="c4back"></div>${discs}<i class="c4ghost ${me}${can ? ' idle' : ''}" aria-hidden="true"></i><i class="c4land ${me}" aria-hidden="true"></i><i class="c4glow" aria-hidden="true"></i>${c4FrameSVG()}<svg class="c4over" viewBox="0 0 ${C4W} ${C4H}" aria-hidden="true">${over}</svg>${cols}</div></div>${g.status === 'done' ? doneRow(g) : ''}</div>`;
  },
  after(g) {
    const v = document.getElementById('view'),
      sc = document.querySelector('#view .c4scene'),
      st = sc && sc.querySelector('.c4stage'),
      rig = st && st.querySelector('.c4rig');
    if (!rig) return;
    /* like the real toy: a while after the win, the lever opens and the discs drop out the bottom */
    if (false && g.status === 'done' && c4Win(g.board) && ui.g.c4drain !== g.id && !ui.g.c4dt) {
      ui.g.c4dt = setTimeout(() => {
        ui.g.c4dt = 0;
        const gg = cur();
        if (!gg || gg.id !== g.id) return;
        ui.g.c4drain = g.id;
        const r = document.querySelector('#view .c4rig');
        if (r) {
          r.classList.add('drain');
          try {
            gnFx('whoosh');
            gnFx('clack', { pitch: 0.7 });
          } catch (e) {
            report(e);
          }
        }
      }, 3200);
    }
    /* fit by measurement (never 100vh): the view takes the real viewport, the rig is as big as the stage allows */
    const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
      top = v.getBoundingClientRect().top + (window.scrollY || 0);
    v.style.height = Math.max(300, Math.floor(vh - top - 10)) + 'px';
    const r = st.getBoundingClientRect();
    rig.style.width = Math.max(160, Math.min(r.width, (r.height * C4W) / C4H)) + 'px';
    /* time-based drop with gravity: ~0.5s to the bottom row, one small bounce (elapsed ms, dt clamped to 50) */
    const d = rig.querySelector('.c4d.drop');
    if (d && !ui.g.c4anim && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      d.classList.remove('drop');
      try {
        d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
      } catch (e) {
        report(e);
      }
      try {
        window.connectFourHit && window.connectFourHit();
      } catch (e) {
        report(e);
      }
      try {
        navigator.vibrate && navigator.vibrate(12);
        gnFx('clack', { pitch: 1.15, vol: 0.55 });
      } catch (e) {
        report(e);
      }
    } else if (d && !ui.g.c4anim) {
      const row = +d.dataset.r,
        sc2 = rig.getBoundingClientRect().width / C4W,
        yEnd = C4Y(row) - 44,
        y0 = -70,
        G = 5600,
        e = 0.2;
      const V0 = 900,
        tFall = (-V0 + Math.sqrt(V0 * V0 + 2 * G * (yEnd - y0))) / G,
        vL = V0 + G * tFall,
        vB = vL * e,
        tB = (2 * vB) / G,
        tot = tFall + tB;
      let t = 0,
        last = performance.now();
      ui.g.c4anim = 1;
      d.style.transform = `translateY(${((y0 - yEnd) * sc2).toFixed(1)}px)`;
      d.style.willChange = 'transform';
      const fin = () => {
        d.style.transform = '';
        d.style.willChange = '';
        ui.g.c4anim = 0;
        if (drag && drag.c4) {
          drag = null;
          ui.needRender = false;
          setTimeout(() => {
            if (!drag) render();
          }, 0);
        }
        if (!d.__hit) {
          try {
            navigator.vibrate && navigator.vibrate(12);
          } catch (e) {
            report(e);
          }
          try {
            gnFx('clack', { pitch: 1.15, vol: 0.55 });
          } catch (e) {
            report(e);
          }
        }
      };
      const tick = now => {
        const gg = cur();
        if (!gg || gg.id !== g.id || route.screen !== 'game' || !d.isConnected) {
          fin();
          return;
        }

        t += Math.min(50, Math.max(0, now - last)) / 1000;
        last = now;
        let y;
        if (t < tFall) y = y0 + V0 * t + 0.5 * G * t * t;
        else if (t < tot) {
          if (!d.__hit) {
            d.__hit = 1;
            try {
              window.connectFourHit && window.connectFourHit();
            } catch (e) {
              report(e);
            }
            try {
              navigator.vibrate && navigator.vibrate(12);
            } catch (e) {
              report(e);
            }
            try {
              gnFx('clack', { pitch: 1.15, vol: 0.55 });
            } catch (e) {
              report(e);
            }
          }
          const u = t - tFall;
          y = yEnd - (vB * u - 0.5 * G * u * u);
        } else {
          fin();
          return;
        }
        d.style.transform = `translateY(${((y - yEnd) * sc2).toFixed(2)}px)`;

        requestAnimationFrame(tick);
      };
      /* the flag that defers renders is set after the current event finishes (the shell's pointerup handler would clear it) */
      setTimeout(() => {
        if (!d.isConnected) {
          ui.g.c4anim = 0;
          return;
        }
        if (!drag) drag = { c4: 1 };
        last = performance.now();
        requestAnimationFrame(tick);
      }, 0);
    }
    if (!sc.classList.contains('can')) return;
    /*
     * aim: finger down shows your disc above the column and lights it; lift drops it there. Pointer
     * capture on the stage, rect cached at pointerdown.
     */
    const ghost = rig.querySelector('.c4ghost'),
      glow = rig.querySelector('.c4glow'),
      land = rig.querySelector('.c4land');
    let col = null,
      rect = null,
      pid = null,
      off = false;
    const set = c => {
      col = c;
      ghost.classList.toggle('idle', c == null);
      if (c == null) {
        ghost.classList.remove('on');
        glow.classList.remove('on');
        land && land.classList.remove('on');
        return;
      }
      if (land) {
        let r = -1;
        for (let rr = 5; rr >= 0; rr--)
          if (g.board[rr * 7 + c] === '.') {
            r = rr;
            break;
          }
        if (r < 0) land.classList.remove('on');
        else {
          land.style.left = ((C4X(c) - 44) / C4W) * 100 + '%';
          land.style.top = ((C4Y(r) - 44) / C4H) * 100 + '%';
          land.classList.add('on');
        }
      }
      ghost.style.left = ((C4X(c) - 44) / C4W) * 100 + '%';
      glow.style.left = ((C4X(c) - 50) / C4W) * 100 + '%';
      ghost.classList.add('on');
      glow.classList.add('on');
      glow.classList.toggle('full', g.board[c] !== '.');
    };
    const colAt = x => Math.max(0, Math.min(6, Math.floor((((x - rect.left) / rect.width) * C4W - 26) / 100)));
    st.addEventListener('pointerdown', e => {
      if (pid != null || !e.isPrimary) return;
      pid = e.pointerId;
      rect = rig.getBoundingClientRect();
      off = false;
      try {
        st.setPointerCapture(e.pointerId);
      } catch (e) {
        report(e);
      }
      if (!drag) drag = { c4g: 1 };
      set(colAt(e.clientX));
    });
    st.addEventListener('pointermove', e => {
      if (e.pointerId !== pid) return;
      if (
        e.clientX < rect.left - 30 ||
        e.clientX > rect.right + 30 ||
        e.clientY < rect.top - 120 ||
        e.clientY > rect.bottom + 60
      ) {
        off = true;
        set(null);
        return;
      }
      off = false;
      set(colAt(e.clientX));
    });
    const end = e => {
      if (e.pointerId !== pid) return;
      pid = null;
      const c = off ? null : col;
      set(null);
      if (drag && drag.c4g) drag = null;
      const gg = cur();
      if (c != null && gg && gg.type === 'c4') G.c4.act('c4-drop', { dataset: { c: String(c) } }, gg);
      else if (ui.needRender && !drag) {
        ui.needRender = false;
        render();
      }
    };
    st.addEventListener('pointerup', end);
    st.addEventListener('pointercancel', end);
    st.addEventListener('click', e => {
      e.stopPropagation();
      if (e.detail !== 0) return;
      const b = e.target.closest('.c4col');
      const gg = cur();
      if (b && gg && gg.type === 'c4') G.c4.act('c4-drop', { dataset: { c: b.dataset.c } }, gg);
    });
  },
  async act(a, t, g) {
    if (a === 'c4-start') return this.start();
    if (!g) return;
    if (a === 'c4-again') return this.start();
    if (a === 'c4-drop' && g.status === 'active' && g.turn === me && !ui.g.c4busy) {
      const col = +t.dataset.c;
      let idx = -1;
      for (let r = 5; r >= 0; r--) {
        if (g.board[r * 7 + col] === '.') {
          idx = r * 7 + col;
          break;
        }
      }
      if (idx < 0) {
        const b = document.querySelector(`#view .c4col[data-c="${col}"]`);
        if (b) {
          b.classList.remove('nope');
          void b.offsetWidth;
          b.classList.add('nope');
        }
        try {
          gnFx('tick', { pitch: 0.6, vol: 0.6 });
          navigator.vibrate && navigator.vibrate(20);
        } catch (e) {
          report(e);
        }
        return;
      }
      ui.g.c4busy = 1;
      try {
        localStorage.setItem('gn-c4-hint', '1');
      } catch (e) {
        report(e);
      }
      const b = g.board.slice(0, idx) + (me === 'p1' ? '1' : '2') + g.board.slice(idx + 1);
      const patch = { board: b, last: idx };
      if (c4Win(b)) {
        patch.status = 'done';
        patch.winner = me;
      } else if (!b.includes('.')) {
        patch.status = 'done';
        patch.winner = 'tie';
      } else patch.turn = other(me);
      ui.g.c4sent = Date.now();
      const sent = ui.g.c4sent;
      try {
        await upd(g, patch);
      } finally {
        ui.g.c4busy = 0;
      }
      if (!patch.status)
        setTimeout(() => {
          const gg = cur();
          if (gg && gg.id === g.id && !drag && ui.g.c4sent === sent) {
            const c = document.querySelector('#view .c4-cap.sent');
            if (c && gg.turn !== me && gg.status === 'active') {
              c.classList.remove('sent');
              c.textContent = nameOf(gg.turn) + '’s turn';
            } else render();
          }
        }, 1000);
    }
  },
};
