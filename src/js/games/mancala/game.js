/* MANCALA (Kalah rules: 6 pits, 4 stones, capture, extra turn in your store) */
const MC_COL = [
  'radial-gradient(circle at 35% 30%,#9A9FA8,#2A2D33 55%,#111215)',
  'radial-gradient(circle at 35% 30%,#fff,#E3E6EC 55%,#A9AFBA)',
  'radial-gradient(circle at 35% 30%,#BFD6FF,#4A7FE0 50%,#1F4FB0)',
];
function mcSow(b, pit, who) {
  b = b.slice();
  const myStore = who === 'p1' ? 6 : 13,
    skip = who === 'p1' ? 13 : 6;
  let n = b[pit],
    i = pit;
  b[pit] = 0;
  const path = [];
  while (n > 0) {
    i = (i + 1) % 14;
    if (i === skip) continue;
    b[i]++;
    n--;
    path.push(i);
  }
  let extra = i === myStore,
    cap = 0;
  const mine = who === 'p1' ? [0, 5] : [7, 12];
  if (!extra && i >= mine[0] && i <= mine[1] && b[i] === 1 && b[12 - i] > 0) {
    cap = b[12 - i] + 1;
    b[myStore] += cap;
    b[i] = 0;
    b[12 - i] = 0;
  }
  let done = false;
  const s1 = b.slice(0, 6).reduce((a, c) => a + c, 0),
    s2 = b.slice(7, 13).reduce((a, c) => a + c, 0);
  if (!s1 || !s2) {
    for (let k = 0; k < 6; k++) {
      b[6] += b[k];
      b[k] = 0;
      b[13] += b[7 + k];
      b[7 + k] = 0;
    }
    done = true;
  }
  return { b, extra, cap, path, last: i, done };
}
function mcStones(n, seed, big) {
  const out = [],
    shown = Math.min(n, big ? 24 : 16);
  for (let k = 0; k < shown; k++) {
    const r = x => {
      const v = Math.sin((seed * 97 + k * 13.7 + x) * 12.9898) * 43758.5453;
      return v - Math.floor(v);
    };
    const a = r(1) * 6.283,
      d = Math.sqrt(r(2)) * (big ? 36 : 30);
    out.push(
      `<i style="left:${50 + Math.cos(a) * d}%;top:${50 + Math.sin(a) * d * (big ? 0.55 : 1)}%;background:${MC_COL[Math.floor(r(3) * MC_COL.length)]};--r:${Math.round(r(4) * 180)}deg"></i>`,
    );
  }
  return out.join('');
}
G.mancala = {
  title: 'Mancala',
  blurb: 'Scoop, sow and capture. Most stones in your store wins.',
  async start() {
    await create(base('mancala', { b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: me, mv: null }));
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `${nameOf('p1')} ${g.b[6]} · ${nameOf('p2')} ${g.b[13]}`,
  view(g) {
    const opp = other(me),
      bs = me === 'p1' ? 0 : 7,
      os = me === 'p1' ? 7 : 0,
      myS = bs + 6,
      opS = os + 6,
      can = g.status === 'active' && g.turn === me;
    const seenK = g.mv ? g.mv.k : 0,
      fresh = !ui.g.mcSeen || ui.g.mcSeen.id !== g.id || ui.g.mcSeen.k !== seenK;
    if (fresh && ui.g.mcSeen && ui.g.mcSeen.id === g.id && g.mv) ui.g.mcAnim = g.mv;
    else if (fresh) ui.g.mcAnim = null;
    ui.g.mcSeen = { id: g.id, k: seenK };
    const A = ui.g.mcAnim,
      disp = A ? A.prev.slice() : g.b.slice();
    if (A) disp[A.pit] = 0;
    const pit = (i, col) => {
      const n = disp[i],
        mine = i >= bs && i < bs + 6,
        ok = can && mine && g.b[i] > 0;
      return `<button class="mcp${mine ? ' mine' : ''}${ok ? ' ok' : ''}${g.mv && !A && g.mv.last === i ? ' last' : ''}" data-i="${i}" ${ok ? `data-act="mancala-go" data-i="${i}"` : 'disabled'} aria-label="${n} stones"><span class="mcs">${mcStones(n, i)}</span><b>${n}</b></button>`;
    };
    const store = (i, lab) =>
      `<div class="mcst${i === myS ? ' mine' : ''}" data-i="${i}"><span class="mcs">${mcStones(disp[i], i, 1)}</span><b>${disp[i]}</b><small>${lab}</small></div>`;
    let left = '',
      right = '';
    for (let r = 0; r < 6; r++) {
      left += pit(os + 5 - r);
      right += pit(bs + r);
    }
    let cap;
    if (g.status === 'done')
      cap =
        g.winner === 'tie'
          ? '<span class="tcap">Tie game</span>'
          : g.winner === me
            ? '<span class="tcap win">You won!</span>'
            : `<span class="tcap lose">${esc(nameOf(g.winner))} won</span>`;
    else
      cap = can
        ? '<span class="tcap go">Your turn</span>'
        : `<span class="tcap">Waiting for ${esc(nameOf(opp))}...</span>`;
    const m = g.mv,
      note =
        g.status === 'done'
          ? `${g.b[myS]} to ${g.b[opS]}`
          : m
            ? m.by === me
              ? m.extra
                ? 'Landed in your store. Go again!'
                : m.cap
                  ? `You captured ${m.cap}!`
                  : 'Nice move'
              : m.extra
                ? `${nm(m.by)} landed in their store and goes again`
                : m.cap
                  ? `${nm(m.by)} captured ${m.cap} of yours`
                  : can
                    ? 'Tap one of your pits (right side)'
                    : ''
            : 'Tap one of your pits. Stones go toward your store.';
    const foot =
      g.status === 'done'
        ? `<div class="tfoot">${wgAgain(g, '<button class="btn" data-act="mancala-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
        : '';
    return `${head('Mancala')}<div class="tsc mcsc"><div class="thud">${tttAv(me, 'You', '', can, `<span class="mcsc1">${g.b[myS]}</span>`)}<div class="tmid">${cap}<small class="tnote">${note}</small></div>${tttAv(opp, nm(opp), '', g.status === 'active' && g.turn === opp, `<span class="mcsc1">${g.b[opS]}</span>`)}</div>
      <div class="mcbw"><div class="mcbd">${store(opS, esc(nameOf(opp)))}<div class="mccol">${left}</div><div class="mccol">${right}</div>${store(myS, 'You')}</div></div>${foot}</div>`;
  },
  after(g) {
    wgRmToast(g);
    const sc = document.querySelector('#view .mcsc');
    if (!sc) return;
    const vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      top = sc.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    sc.style.height = Math.max(380, Math.floor(vh - top - pb)) + 'px';
    const bw = sc.querySelector('.mcbw'),
      bd = sc.querySelector('.mcbd');
    if (bw && bd) {
      const r = bw.getBoundingClientRect(),
        st = Math.min(96, Math.max(54, r.height * 0.12)),
        gap = 8,
        pad = 10,
        ps = Math.floor(Math.min((r.height - 2 * st - 7 * gap - 2 * pad) / 6, (r.width - gap - 2 * pad - 16) / 2));
      bd.style.setProperty('--s', Math.max(34, ps) + 'px');
      bd.style.setProperty('--st', st + 'px');
    }
    const A = ui.g.mcAnim;
    if (!A || ui.g.mcAnimRun === A.k) return;
    ui.g.mcAnimRun = A.k;
    const cnt = A.prev.slice();
    cnt[A.pit] = 0;
    const fast = typeof gnSpeed === 'function' && gnSpeed() ? 90 : 170;
    const set = (i, v) => {
      const el = sc.querySelector(`[data-i="${i}"]`);
      if (!el) return;
      cnt[i] = v;
      el.querySelector('b').textContent = v;
      el.querySelector('.mcs').innerHTML = mcStones(v, i, el.classList.contains('mcst'));
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    };
    A.path.forEach((i, k) =>
      setTimeout(
        () => {
          set(i, cnt[i] + 1);
          try {
            gnFx('plip', { pitch: 1 + k * 0.04, vol: 0.5 });
          } catch (e) {
            report(e);
          }
        },
        fast * (k + 1),
      ),
    );
    setTimeout(
      () => {
        ui.g.mcAnim = null;
        if (A.cap || A.done) {
          try {
            gnFx(A.done ? 'clunk' : 'clack');
            gnImpact('light');
          } catch (e) {
            report(e);
          }
        }
        render();
      },
      fast * (A.path.length + 1) + (A.cap ? 350 : 120),
    );
  },
  async act(a, t, g) {
    if (a === 'mancala-start') return this.start();
    if (!g) return;
    if (a === 'mancala-again') {
      await wgRematch(g, () =>
        create(base('mancala', { b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: other(g.by), mv: null })),
      );
      return;
    }
    if (a === 'mancala-go' && g.status === 'active' && g.turn === me) {
      const i = +t.dataset.i,
        bs = me === 'p1' ? 0 : 7;
      if (i < bs || i > bs + 5 || !g.b[i]) return;
      const r = mcSow(g.b, i, me),
        k = Date.now();
      const patch = {
        b: r.b,
        mv: { k, by: me, pit: i, prev: g.b, path: r.path, last: r.last, extra: r.extra, cap: r.cap, done: r.done },
      };
      if (r.done) {
        patch.status = 'done';
        patch.winner = r.b[6] > r.b[13] ? 'p1' : r.b[6] < r.b[13] ? 'p2' : 'tie';
      } else if (!r.extra) patch.turn = other(me);
      ui.g.mcSeen = { id: g.id, k: -1 };
      await upd(g, patch);
    }
  },
};
RULES['mancala'] = [
  'Most stones in your store wins',
  'Tap one of your pits. Its stones drop one by one toward your store.',
  'Last stone in your store? You go again.',
  'Last stone in an empty pit on your side captures the stones across from it.',
  'When one side runs out, the other side keeps what is left.',
];
