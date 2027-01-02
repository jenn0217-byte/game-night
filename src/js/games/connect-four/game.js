/* FOUR IN A ROW */
function connectFourWin(board) {
  const D = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 7; c++) {
      const ch = board[r * 7 + c];
      if (ch === '.') continue;
      for (const [dr, dc] of D) {
        const cells = [];
        for (let i = 0; i < 4; i++) {
          const rr = r + dr * i,
            cc = c + dc * i;
          if (rr < 0 || rr > 5 || cc < 0 || cc > 6 || board[rr * 7 + cc] !== ch) break;
          cells.push(rr * 7 + cc);
        }
        if (cells.length === 4) return cells;
      }
    }
  return null;
}
/* rig geometry (SVG units): aim row 100 tall, then the frame (26 side, 20 top, 34 bottom, 100 per cell), then feet */
const CONNECT_FOUR_WIDTH = 752,
  CONNECT_FOUR_HEIGHT = 790,
  connectFourX = c => 26 + 50 + 100 * c,
  connectFourY = r => 100 + 20 + 50 + 100 * r;
function connectFourFrameSvg() {
  let holes = '',
    rims = '';
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 7; c++) {
      const x = connectFourX(c),
        y = connectFourY(r);
      holes += `M${x - 41},${y}a41,41 0 1,0 82,0a41,41 0 1,0 -82,0z`;
      rims += `<circle cx="${x}" cy="${y}" r="43.5" fill="none" stroke="url(#c4rim)" stroke-width="5"/>`;
    }
  const fy = 100,
    fh = 654,
    front = `M30,${fy}h${CONNECT_FOUR_WIDTH - 60}a30,30 0 0 1 30,30v${fh - 60}a30,30 0 0 1 -30,30h-${CONNECT_FOUR_WIDTH - 60}a30,30 0 0 1 -30,-30v-${fh - 60}a30,30 0 0 1 30,-30z${holes}`;
  return `<svg class="c4frame" viewBox="0 0 ${CONNECT_FOUR_WIDTH} ${CONNECT_FOUR_HEIGHT}" aria-hidden="true"><defs>
  <linearGradient id="c4body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3D8BF2"/><stop offset="1" stop-color="#1D5FCF"/></linearGradient>
  <linearGradient id="c4rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A2E70" stop-opacity=".6"/><stop offset="1" stop-color="#A9CCFF" stop-opacity=".9"/></linearGradient>
  <filter id="c4sh" x="-6%" y="-6%" width="112%" height="116%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#000" flood-opacity=".28"/></filter>
  <radialGradient id="c4light" cx=".28" cy=".06" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".36"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <g filter="url(#c4sh)"><path d="M-6,${CONNECT_FOUR_HEIGHT}L40,${fy + fh - 8}h52l18,${CONNECT_FOUR_HEIGHT - (fy + fh - 8)}z" fill="#1849A8"/><path d="M${CONNECT_FOUR_WIDTH + 6},${CONNECT_FOUR_HEIGHT}L${CONNECT_FOUR_WIDTH - 40},${fy + fh - 8}h-52l-18,${CONNECT_FOUR_HEIGHT - (fy + fh - 8)}z" fill="#1849A8"/>
  <path fill-rule="evenodd" fill="url(#c4body)" d="${front}"/><path fill-rule="evenodd" fill="url(#c4light)" d="${front}"/></g>
  ${rims}</svg>`;
}
function connectFourHud(game, can) {
  const st = game.status,
    used = p => [...game.board].filter(ch => ch === (p === 'p1' ? '1' : '2')).length;
  const side = p =>
    `<div class="c4-side ${p}${st === 'active' && game.turn === p ? ' on' : ''}"><span class="c4-av">${ava(p)}</span><small>${p === me ? 'You' : nameHtml(p)}</small><b><i class="c4mini ${p}"></i>${21 - used(p)}</b></div>`;
  let cap;
  if (st === 'done') {
    cap =
      game.winner === 'tie'
        ? '<span class="c4-cap">It’s a tie!</span>'
        : game.winner === me
          ? '<span class="c4-cap win">You won!</span>'
          : `<span class="c4-cap lose">${esc(nameOf(game.winner))} won!</span>`;
  } else if (can)
    cap = `<span class="c4-cap go">${Saved.get('gn-c4-hint') ? 'Your turn' : 'Your turn: tap a column'}</span>`;
  else {
    const sent = !game.bot && ui.g.c4sent && Date.now() - ui.g.c4sent < 900;
    cap = `<span class="c4-cap${sent ? ' sent' : ''}">${sent ? 'Sent' : `${esc(nameOf(game.turn))}’s turn`}</span>`;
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
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => `${42 - (game.board.match(/\./g) || []).length} discs played`,
  view(game) {
    const win = connectFourWin(game.board) || [],
      can = game.status === 'active' && game.turn === me;
    /* the last disc drops in once per phone, even when the game is opened later */
    const lastBy = game.last >= 0 ? (game.board[game.last] === '1' ? 'p1' : 'p2') : null,
      sk = 'gn2-c4-seen-' + game.id + '-' + me;
    let sv = Saved.get(sk);
    const fresh =
      ui.g.c4seen !== undefined ? ui.g.c4seen !== game.last : lastBy && lastBy !== me && sv !== String(game.last);
    ui.g.c4seen = game.last;
    Saved.set(sk, String(game.last));
    const pct = (v, t) => ((v / t) * 100).toFixed(3) + '%';
    let discs = '';
    [...game.board].forEach((ch, i) => {
      if (ch === '.') return;
      const r = Math.floor(i / 7),
        c = i % 7,
        p = ch === '1' ? 'p1' : 'p2';
      const _c3 = window.playerItemPicture && playerItemPicture(p, 'c4', itemSpin.c4);
      discs += `<i class="c4d ${p}${_c3 ? ' g3' : window.wornGlove && wornGlove(p, 'c4') ? ' gl-' + wornGlove(p, 'c4').slice(1) : ''}${i === game.last && fresh ? ' drop' : ''}${win.length && !win.includes(i) ? ' dim' : ''}${win.includes(i) ? ' win' : ''}" data-r="${r}" style="--rr:${r};${_c3 ? `--g3:url(${_c3.src});` : ''}left:${pct(connectFourX(c) - 44, CONNECT_FOUR_WIDTH)};top:${pct(connectFourY(r) - 44, CONNECT_FOUR_HEIGHT)}"></i>`;
    });
    let over = '';
    if (win.length) {
      const a = win[0],
        b = win[3];
      over =
        win
          .map(i => `<circle class="c4wr" cx="${connectFourX(i % 7)}" cy="${connectFourY(Math.floor(i / 7))}" r="45"/>`)
          .join('') +
        `<line class="c4wl" x1="${connectFourX(a % 7)}" y1="${connectFourY(Math.floor(a / 7))}" x2="${connectFourX(b % 7)}" y2="${connectFourY(Math.floor(b / 7))}"/>`;
    } else if (game.last >= 0 && lastBy !== me)
      over = `<circle class="c4last" cx="${connectFourX(game.last % 7)}" cy="${connectFourY(Math.floor(game.last / 7))}" r="44"/>`;
    const cols = Array.from({ length: 7 }, (_, c) => {
      const full = game.board[c] !== '.';
      return `<button class="c4col${full ? ' full' : ''}" style="left:${pct(connectFourX(c) - 50, CONNECT_FOUR_WIDTH)}" data-c="${c}" ${can ? 'data-act="c4-drop"' : 'disabled'} aria-label="Column ${c + 1}${full ? ', full' : ''}"></button>`;
    }).join('');
    return `${head('Connect 4')}<div class="c4scene${can ? ' can' : ''}">${connectFourHud(game, can)}<div class="c4stage"><div class="c4rig ${me}${ui.g.c4drain === game.id ? ' drain' : ''}">
      <div class="c4back"></div>${discs}<i class="c4ghost ${me}${can ? ' idle' : ''}" aria-hidden="true"></i><i class="c4land ${me}" aria-hidden="true"></i><i class="c4glow" aria-hidden="true"></i>${connectFourFrameSvg()}<svg class="c4over" viewBox="0 0 ${CONNECT_FOUR_WIDTH} ${CONNECT_FOUR_HEIGHT}" aria-hidden="true">${over}</svg>${cols}</div></div>${game.status === 'done' ? doneRow(game) : ''}</div>`;
  },
  afterView(game) {
    const view = document.getElementById('view'),
      element = document.querySelector('#view .c4scene'),
      box = element && element.querySelector('.c4stage'),
      rig = box && box.querySelector('.c4rig');
    if (!rig) return;
    /* like the real toy: a while after the win, the lever opens and the discs drop out the bottom */
    if (false && game.status === 'done' && connectFourWin(game.board) && ui.g.c4drain !== game.id && !ui.g.c4dt) {
      ui.g.c4dt = setTimeout(() => {
        ui.g.c4dt = 0;
        const currentGame = cur();
        if (!currentGame || currentGame.id !== game.id) return;
        ui.g.c4drain = game.id;
        const element = document.querySelector('#view .c4rig');
        if (element) {
          element.classList.add('drain');
          playEffect('whoosh');
          playEffect('clack', { pitch: 0.7 });
        }
      }, 3200);
    }
    /* fit by measurement (never 100vh): the view takes the real viewport, the rig is as big as the stage allows */
    const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
      top = view.getBoundingClientRect().top + (window.scrollY || 0);
    view.style.height = Math.max(300, Math.floor(vh - top - 10)) + 'px';
    const bounds = box.getBoundingClientRect();
    rig.style.width =
      Math.max(160, Math.min(bounds.width - 16, (bounds.height * CONNECT_FOUR_WIDTH) / CONNECT_FOUR_HEIGHT)) + 'px';
    /* time-based drop with gravity: ~0.5s to the bottom row, one small bounce (elapsed ms, dt clamped to 50) */
    const disc = rig.querySelector('.c4d.drop');
    if (disc && !ui.g.c4anim && window.matchMedia && LESS_MOTION) {
      disc.classList.remove('drop');
      attempt(() => disc.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 }));
      attempt(() => window.connectFourHit?.());
      navigator.vibrate(12);
      playEffect('clack', { pitch: 1.15, vol: 0.55 });
    } else if (disc && !ui.g.c4anim) {
      const row = +disc.dataset.r,
        sc2 = rig.getBoundingClientRect().width / CONNECT_FOUR_WIDTH,
        yEnd = connectFourY(row) - 44,
        y0 = -70,
        gravity = 5600,
        e = 0.2;
      const startSpeed = 900,
        tFall = (-startSpeed + Math.sqrt(startSpeed * startSpeed + 2 * gravity * (yEnd - y0))) / gravity,
        vL = startSpeed + gravity * tFall,
        vB = vL * e,
        tB = (2 * vB) / gravity,
        tot = tFall + tB;
      let t = 0,
        last = performance.now();
      ui.g.c4anim = 1;
      disc.style.transform = `translateY(${((y0 - yEnd) * sc2).toFixed(1)}px)`;
      disc.style.willChange = 'transform';
      const fin = () => {
        disc.style.transform = '';
        disc.style.willChange = '';
        ui.g.c4anim = 0;
        if (drag && drag.c4) {
          drag = null;
          ui.needRender = false;
          setTimeout(() => {
            if (!drag) render();
          }, 0);
        }
        if (!disc.wasHit) {
          navigator.vibrate(12);
          playEffect('clack', { pitch: 1.15, vol: 0.55 });
        }
      };
      const tick = now => {
        const currentGame = cur();
        if (!currentGame || currentGame.id !== game.id || route.screen !== 'game' || !disc.isConnected) {
          fin();
          return;
        }

        t += Math.min(50, Math.max(0, now - last)) / 1000;
        last = now;
        let y;
        if (t < tFall) y = y0 + startSpeed * t + 0.5 * gravity * t * t;
        else if (t < tot) {
          if (!disc.wasHit) {
            disc.wasHit = 1;
            attempt(() => window.connectFourHit?.());
            navigator.vibrate(12);
            playEffect('clack', { pitch: 1.15, vol: 0.55 });
          }
          const u = t - tFall;
          y = yEnd - (vB * u - 0.5 * gravity * u * u);
        } else {
          fin();
          return;
        }
        disc.style.transform = `translateY(${((y - yEnd) * sc2).toFixed(2)}px)`;

        requestAnimationFrame(tick);
      };
      /* the flag that defers renders is set after the current event finishes (the shell's pointerup handler would clear it) */
      setTimeout(() => {
        if (!disc.isConnected) {
          ui.g.c4anim = 0;
          return;
        }
        if (!drag) drag = { c4: 1 };
        last = performance.now();
        requestAnimationFrame(tick);
      }, 0);
    }
    if (!element.classList.contains('can')) return;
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
        land?.classList.remove('on');
        return;
      }
      if (land) {
        let r = -1;
        for (let rr = 5; rr >= 0; rr--)
          if (game.board[rr * 7 + c] === '.') {
            r = rr;
            break;
          }
        if (r < 0) land.classList.remove('on');
        else {
          land.style.left = ((connectFourX(c) - 44) / CONNECT_FOUR_WIDTH) * 100 + '%';
          land.style.top = ((connectFourY(r) - 44) / CONNECT_FOUR_HEIGHT) * 100 + '%';
          land.classList.add('on');
        }
      }
      ghost.style.left = ((connectFourX(c) - 44) / CONNECT_FOUR_WIDTH) * 100 + '%';
      glow.style.left = ((connectFourX(c) - 50) / CONNECT_FOUR_WIDTH) * 100 + '%';
      ghost.classList.add('on');
      glow.classList.add('on');
      glow.classList.toggle('full', game.board[c] !== '.');
    };
    const colAt = clientX =>
      Math.max(0, Math.min(6, Math.floor((((clientX - rect.left) / rect.width) * CONNECT_FOUR_WIDTH - 26) / 100)));
    box.addEventListener('pointerdown', event => {
      if (pid != null || !event.isPrimary) return;
      pid = event.pointerId;
      rect = rig.getBoundingClientRect();
      off = false;
      attempt(() => box.setPointerCapture(event.pointerId));
      if (!drag) drag = { c4g: 1 };
      set(colAt(event.clientX));
    });
    box.addEventListener('pointermove', event => {
      if (event.pointerId !== pid) return;
      if (
        event.clientX < rect.left - 30 ||
        event.clientX > rect.right + 30 ||
        event.clientY < rect.top - 120 ||
        event.clientY > rect.bottom + 60
      ) {
        off = true;
        set(null);
        return;
      }
      off = false;
      set(colAt(event.clientX));
    });
    // the ring of the arrow keys (app/board-keys.js) takes the disc along
    box.addEventListener('keyring', event => {
      rect = rig.getBoundingClientRect();
      set(+event.target.dataset.c);
    });
    const end = event => {
      if (event.pointerId !== pid) return;
      pid = null;
      const c = off ? null : col;
      set(null);
      if (drag && drag.c4g) drag = null;
      const game = cur();
      if (c != null && game && game.type === 'c4') G.c4.act('c4-drop', { dataset: { c: String(c) } }, game);
      else if (ui.needRender && !drag) {
        ui.needRender = false;
        render();
      }
    };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
    box.addEventListener('click', event => {
      event.stopPropagation();
      if (event.detail !== 0) return;
      const button = event.target.closest('.c4col');
      const game = cur();
      if (button && game && game.type === 'c4') G.c4.act('c4-drop', { dataset: { c: button.dataset.c } }, game);
    });
  },
  async act(a, element, game) {
    if (a === 'c4-start') return this.start();
    if (!game) return;
    if (a === 'c4-again') return this.start();
    if (a === 'c4-drop' && game.status === 'active' && game.turn === me && !ui.g.c4busy) {
      const col = +element.dataset.c;
      let idx = -1;
      for (let r = 5; r >= 0; r--) {
        if (game.board[r * 7 + col] === '.') {
          idx = r * 7 + col;
          break;
        }
      }
      if (idx < 0) {
        const element = document.querySelector(`#view .c4col[data-c="${col}"]`);
        if (element) {
          element.classList.remove('nope');
          void element.offsetWidth;
          element.classList.add('nope');
        }
        playEffect('tick', { pitch: 0.6, vol: 0.6 });
        navigator.vibrate(20);
        return;
      }
      ui.g.c4busy = 1;
      Saved.set('gn-c4-hint', '1');
      const b = game.board.slice(0, idx) + (me === 'p1' ? '1' : '2') + game.board.slice(idx + 1);
      const patch = { board: b, last: idx };
      if (connectFourWin(b)) {
        patch.status = 'done';
        patch.winner = me;
      } else if (!b.includes('.')) {
        patch.status = 'done';
        patch.winner = 'tie';
      } else patch.turn = other(me);
      ui.g.c4sent = Date.now();
      const sent = ui.g.c4sent;
      try {
        await upd(game, patch);
      } finally {
        ui.g.c4busy = 0;
      }
      if (!patch.status)
        setTimeout(() => {
          const currentGame = cur();
          if (currentGame && currentGame.id === game.id && !drag && ui.g.c4sent === sent) {
            const element = document.querySelector('#view .c4-cap.sent');
            if (element && currentGame.turn !== me && currentGame.status === 'active') {
              element.classList.remove('sent');
              element.textContent = nameOf(currentGame.turn) + '’s turn';
            } else render();
          }
        }, 1000);
    }
  },
};
