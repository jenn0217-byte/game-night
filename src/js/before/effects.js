/* Effects every game shares: the impact of a hit, confetti and sparkles */
/* one impact recipe for every game: haptic + sound now, flash at +20ms, shake (or just the flash with Reduce Motion) */
function hitFeel(kind, el) {
  kind = kind || 'light';
  const host = el || document.querySelector('#view .cpstage') || document.getElementById('view');
  navigator.vibrate(kind === 'heavy' ? 40 : kind === 'win' ? [20, 40, 60] : 24);
  // Word Search keeps its letters still: the win there is felt, not shaken
  const calmWin = !el && (kind === 'win' || kind === 'soft') && document.querySelector('#view > .wgw.ws.wsc');
  if (!host || calmWin) return;
  setTimeout(() => {
    const f = document.createElement('i');
    f.className = 'gnflash' + (kind === 'win' ? ' gold' : '');
    let r = host.getBoundingClientRect();
    if (r.width > innerWidth * 0.8) r = { left: 0, top: 0, width: innerWidth, height: innerHeight };
    f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 260);
  }, 20);
  if (!LESS_MOTION && kind !== 'soft') {
    host.classList.remove('gnshake', 'gnshake2');
    void host.offsetWidth;
    host.classList.add(kind === 'heavy' || kind === 'win' ? 'gnshake2' : 'gnshake');
    setTimeout(() => host.classList.remove('gnshake', 'gnshake2'), 260);
  }
}
/* confetti burst over the whole screen (skipped with Reduce Motion) */
function throwConfetti(n) {
  PhoneBuzz.play('win');
  if (LESS_MOTION) return;
  n = n || 90;
  const cv = document.createElement('canvas');
  cv.className = 'gnconf';
  const W = innerWidth,
    H = innerHeight,
    d = Math.min(2, devicePixelRatio || 1);
  cv.width = W * d;
  cv.height = H * d;
  const card = document.querySelector('body > .chres:not(.chgone)');
  if (card) {
    cv.classList.add('behind');
    card.prepend(cv);
  } else document.body.appendChild(cv);
  const c = cv.getContext('2d');
  c.scale(d, d);
  const cols = ['#FF2D87', '#1F6BFF', '#FFD60A', '#2BB673', '#FF9F1C', '#9B5CFF'],
    P = Array.from({ length: n }, () => ({
      x: W / 2 + (Math.random() - 0.5) * 60,
      y: H * 0.38,
      vx: (Math.random() - 0.5) * 620,
      vy: -260 - Math.random() * 520,
      r: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 14,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      c: cols[Math.floor(Math.random() * cols.length)],
    }));
  let t0 = performance.now(),
    last = t0;
  const tick = t => {
    const dt = Math.min(0.04, (t - last) / 1000);
    last = t;
    c.clearRect(0, 0, W, H);
    for (const p of P) {
      p.vy += 900 * dt;
      p.vx *= 0.99;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.r);
      c.fillStyle = p.c;
      c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      c.restore();
    }
    if (t - t0 < 2600) requestAnimationFrame(tick);
    else cv.remove();
  };
  requestAnimationFrame(tick);
}
function sparkleOver(el, n) {
  if (LESS_MOTION || !el) return;
  const r = el.getBoundingClientRect(),
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2;
  for (let i = 0; i < (n || 10); i++) {
    const s = document.createElement('i');
    s.className = 'gnspk';
    const a = Math.random() * 6.283,
      d = 18 + Math.random() * 26;
    s.style.cssText = `left:${cx}px;top:${cy}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--c:${['#FFD60A', '#FF7AC3', '#7FE3FF', '#fff'][i % 4]}`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }
}
