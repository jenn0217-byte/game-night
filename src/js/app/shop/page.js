/* The shop page */
function open() {
  try {
    Models3d();
  } catch (e) {
    report(e);
  }
  if (isPrac()) {
    toast('The shop opens in a real game room');
    return;
  }
  if (ov) return;
  ask = '';
  ov = document.createElement('div');
  ov.className = 'gnw-ov';
  document.body.appendChild(ov);
  draw();
  markSeen();
  try {
    if (route.screen === 'home') {
      window.M5S = 1;
      document.body.classList.add('menu-shop');
      render();
    }
  } catch (e) {
    report(e);
  }
  gnSfx('tap');
  const x = ov.querySelector('.gnw-x');
  x && x.focus();
}
function close() {
  if (gi3v) {
    gi3v.dispose();
    gi3v = null;
  }
  gi3dt = null;
  wdt = null;
  wyaw = null;
  if (ov) {
    ov.remove();
    ov = null;
  }
  if (window.M5S) {
    window.M5S = 0;
    document.body.classList.remove('menu-shop');
    try {
      render();
    } catch (e) {
      report(e);
    }
  }
  deco();
}
document.addEventListener(
  'click',
  e => {
    if (window.M5S && e.target.closest) {
      const b = e.target.closest('.tabbar .tabb');
      if (b && !b.matches('[data-gnshop]')) close();
    }
  },
  true,
);
function rain(id) {
  const i = BY[id];
  if (!i) return;
  let rm = GN_RM;
  if (rm) return;
  const em = [...i.look.matchAll(/\p{Extended_Pictographic}️?/gu)].map(m => m[0]);
  const box = document.createElement('div');
  box.className = 'gnw-rain';
  box.setAttribute('aria-hidden', 'true');
  for (let n = 0; n < 34; n++) {
    const e = document.createElement('i');
    e.textContent = em[n % em.length];
    e.style.left = Math.random() * 100 + '%';
    e.style.animationDelay = Math.random() * 1.4 + 's';
    e.style.animationDuration = 2.2 + Math.random() * 1.6 + 's';
    e.style.fontSize = 20 + Math.random() * 18 + 'px';
    box.appendChild(e);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 5600);
}
document.addEventListener(
  'click',
  ev => {
    const t =
      ev.target.closest &&
      ev.target.closest(
        '[data-gnshop],[data-gnshx],[data-gnbuy],[data-gnsw],[data-gncel],[data-gni3],[data-gni3x],[data-gni3c],[data-gni3f],[data-gni3h],[data-gnwo],[data-gnwx],[data-gnwc],[data-gnwy],.gni3-dt,.gnw-ov',
      );
    if (!t) return;
    if (t.matches('[data-gnshop]')) {
      ev.preventDefault();
      ev.stopPropagation();
      open();
      return;
    }
    if (!ov || !ov.contains(t)) return;
    ev.stopPropagation();
    if (t.matches('[data-gni3]')) {
      gi3dt = t.dataset.gni3;
      ask = '';
      draw();
      gnSfx('tap');
      return;
    }
    if (t.matches('[data-gni3x]')) {
      gi3dt = null;
      draw();
      return;
    }
    if (t.matches('[data-gnwo]')) {
      wdt = t.dataset.gnwo;
      wyaw = null;
      ask = '';
      draw();
      gnSfx('tap');
      return;
    }
    if (t.matches('[data-gnwx]')) {
      wdt = null;
      draw();
      return;
    }
    if (t.matches('[data-gnwc]')) {
      wSet(t.dataset.gnwc);
      return;
    }
    if (t.matches('[data-gnwy]')) {
      wyaw = +t.dataset.gnwy;
      draw();
      return;
    }
    if (t.matches('[data-gni3c]')) {
      gi3Set(t.dataset.gni3c, null);
      return;
    }
    if (t.matches('[data-gni3f]')) {
      gi3Set(null, t.dataset.gni3f);
      return;
    }
    if (t.matches('[data-gni3h]')) {
      gi3Grip(t.dataset.gni3h);
      return;
    }
    if (t.matches('.gni3-dt')) return;
    if (t.matches('[data-gnshx]') || (t === ov && ev.target === ov)) {
      close();
      return;
    }
    if (t.matches('[data-gncel]')) {
      rain(t.dataset.gncel);
      return;
    }
    if (t.matches('[data-gnbuy]')) {
      const i = BY[t.dataset.gnbuy];
      if (!i || !i.price) return;
      if (req(i) && !req(i).ok) return;
      if (left() < i.price) {
        try {
          toast(`You need ${i.price - left()} more coins. Play a few games!`);
        } catch (e) {
          report(e);
        }
        return;
      }
      if (ask !== i.id) {
        ask = i.id;
        draw();
        return;
      }
      const s = load();
      if (s.own.includes(i.id)) {
        ask = '';
        draw();
        return;
      }
      s.own.push(i.id);
      let ch = null;
      if (isCh(i)) {
        if (hasChar()) {
          ch = putOn(i, s);
        }
      } else if (i.kind !== 'bonus') s.wear[slotOf(i)] = i.id;
      save(s, ch);
      ask = '';
      gnSfx('win');
      gnConfetti(50);
      try {
        toast(
          i.kind === 'bonus'
            ? `${i.name} is yours! Find it in ${{ ws: 'Word Search' }[i.look.g] || 'the game'}.`
            : isCh(i) && !hasChar()
              ? `${i.name} is yours! Make your character to wear it.`
              : `${i.name} is yours! You’re wearing it now.`,
        );
      } catch (e) {
        report(e);
      }
      if (i.kind === 'cel') setTimeout(() => rain(i.id), 300);
      draw();
      return;
    }
    if (t.matches('[data-gnsw]') && BY[t.dataset.gnsw] && isCh(BY[t.dataset.gnsw])) {
      const i = BY[t.dataset.gnsw];
      const s = load();
      if (!i || !has(i, s)) return;
      if (!hasChar()) {
        toast('Make your character first, then wear it');
        return;
      }
      const ch = onMe(i) ? takeOff(i, s) : putOn(i, s);
      save(s, ch);
      ask = '';
      gnSfx('tap');
      draw();
      return;
    }
    if (t.matches('[data-gnsw]')) {
      const i = BY[t.dataset.gnsw];
      const s = load();
      if (!i || !has(i, s)) return;
      const sl = slotOf(i);
      s.wear[sl] = s.wear[sl] === i.id ? '' : i.id;
      save(s);
      ask = '';
      draw();
      return;
    }
    if (ask) {
      ask = '';
      draw();
    }
  },
  true,
);
document.addEventListener('keydown', e => {
  if (ov && e.key === 'Escape') {
    if (gi3dt || wdt) {
      gi3dt = null;
      wdt = null;
      draw();
    } else close();
  }
  if (ov && (e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-gni3],[data-gnwo]')) {
    e.preventDefault();
    e.target.click();
  }
});
/* put what you wear on screen: frame on your picture, title under your name, rain when you win */
let dT = 0;
