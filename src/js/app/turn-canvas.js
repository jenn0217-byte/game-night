/* TURN CANVAS helper (a full-height canvas in the usual game header; world is 100 wide, y grows down, H from the screen) */
const TCV = { id: null, S: null, loop: 0 };
function tcvShell(g, title, cls, cap, note, av1, av2, foot) {
  const opp = other(me);
  return `${head(title)}<div class="tsc tcvsc ${cls}"><div class="thud">${tttAv(me, 'You', '', av1, '')}<div class="tmid">${cap}<small class="tnote" id="tcvnote">${note}</small></div>${tttAv(opp, nm(opp), '', av2, '')}</div><div class="tcvhost" id="tcvhost"><canvas id="tcvcv"></canvas></div>${foot || ''}</div>`;
}
function tcvCap(g, yourCap, waitCap) {
  const opp = other(me);
  if (g.status === 'done')
    return g.winner === 'tie'
      ? '<span class="tcap">It’s a tie!</span>'
      : g.winner === me
        ? '<span class="tcap win">You won!</span>'
        : `<span class="tcap lose">${esc(nameOf(g.winner))} won!</span>`;
  return yourCap
    ? `<span class="tcap go">${yourCap}</span>`
    : `<span class="tcap">${waitCap || 'Waiting for ' + esc(nameOf(opp)) + '...'}</span>`;
}
function tcvFoot(g, key) {
  return g.status === 'done'
    ? `<div class="tfoot tcvfoot">${wgAgain(g, `<button class="btn" data-act="${key}-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
    : '';
}
function tcvMount(g, d) {
  const cv = document.getElementById('tcvcv'),
    host = document.getElementById('tcvhost'),
    sc = host && host.closest('.tsc');
  if (!cv || !sc) return;
  const vv = window.visualViewport,
    vh = vv ? vv.height : innerHeight,
    top = sc.getBoundingClientRect().top,
    pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  sc.style.height = Math.max(420, Math.floor(vh - top - pb)) + 'px';
  const w = host.clientWidth || 360,
    h = host.clientHeight || 500,
    dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  if (TCV.id !== g.id || !TCV.S || TCV.S.key !== g.type) {
    TCV.id = g.id;
    TCV.S = { key: g.type, fx: [], t: 0 };
    d.init(TCV.S, g);
  }
  const S = TCV.S;
  S.k = w / 100;
  S.dpr = dpr;
  S.H = h / S.k;
  S.g = g;
  d.sync && d.sync(S, g);
  const pt = e => {
    const r = cv.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * S.H };
  };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault();
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (e) {
      report(e);
    }
    d.down && d.down(TCV.S, pt(e));
  });
  cv.addEventListener('pointermove', e => {
    if (e.buttons || e.pointerType === 'touch') d.move && d.move(TCV.S, pt(e));
  });
  const up = e => {
    d.up && d.up(TCV.S, pt(e));
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  if (!TCV.loop) {
    TCV.loop = 1;
    let last = performance.now();
    const tick = t => {
      const c0 = document.getElementById('tcvcv');
      if (!c0 || !TCV.S) {
        TCV.loop = 0;
        return;
      }
      const S = TCV.S,
        dd = TCVD[S.key];
      if (!dd) {
        TCV.loop = 0;
        return;
      }
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      S.t += dt;
      try {
        dd.step && dd.step(S, dt);
      } catch (e) {
        console.error('game step', e);
      }
      const c = c0.getContext('2d');
      c.setTransform(S.k * S.dpr, 0, 0, S.k * S.dpr, 0, 0);
      try {
        dd.draw(c, S, t);
      } catch (e) {
        for (let i = 0; i < 20; i++) c.restore();
        c.setTransform(S.k * S.dpr, 0, 0, S.k * S.dpr, 0, 0);
        c.globalAlpha = 1;
        c.setLineDash([]);
        console.error('game draw', e);
      }
      if (window.arcadeGlow) arcadeGlow(c.canvas, t);
      for (const f of S.fx) {
        const e = (t - f.t) / 900;
        if (e > 1) continue;
        c.globalAlpha = Math.min(1, 2 - 2 * e);
        c.font = mgFont(f.big ? 6 : 3.8, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineWidth = 0.8;
        c.strokeStyle = 'rgba(0,0,0,.5)';
        c.strokeText(f.txt, f.x, f.y - e * 8);
        c.fillStyle = f.col || '#fff';
        c.fillText(f.txt, f.x, f.y - e * 8);
        c.globalAlpha = 1;
      }
      S.fx = S.fx.filter(f => t - f.t < 900);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
const TCVD = {};
function tcvPop(S, txt, x, y, col, big) {
  S.fx.push({ txt, x, y, col, big, t: performance.now() });
}
function tcvRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}
