/* The shop page */
function open() {
  attempt(() => Models3d());
  if (isPractice()) {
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
  attempt(() => {
    if (route.screen === 'home') {
      window.M5S = 1;
      document.body.classList.add('menu-shop');
      render();
    }
  });
  playSound('tap');
  const element = ov.querySelector('.gnw-x');
  element?.focus();
}
function close() {
  if (itemViewer) {
    itemViewer.dispose();
    itemViewer = null;
  }
  openPictureItem = null;
  openItem = null;
  itemTurn = null;
  if (ov) {
    ov.remove();
    ov = null;
  }
  if (window.M5S) {
    window.M5S = 0;
    document.body.classList.remove('menu-shop');
    attempt(() => render());
  }
  deco();
}
document.addEventListener(
  'click',
  event => {
    if (window.M5S && event.target.closest) {
      const button = event.target.closest('.tabbar .tabb');
      if (button && !button.matches('[data-gnshop]')) close();
    }
  },
  true,
);
function rain(id) {
  const i = BY[id];
  if (!i) return;
  let reducedMotion = LESS_MOTION;
  if (reducedMotion) return;
  const em = [...i.look.matchAll(/\p{Extended_Pictographic}️?/gu)].map(m => m[0]);
  const box = document.createElement('div');
  box.className = 'gnw-rain';
  box.setAttribute('aria-hidden', 'true');
  for (let n = 0; n < 34; n++) {
    const element = document.createElement('i');
    element.textContent = em[n % em.length];
    element.style.left = Math.random() * 100 + '%';
    element.style.animationDelay = Math.random() * 1.4 + 's';
    element.style.animationDuration = 2.2 + Math.random() * 1.6 + 's';
    element.style.fontSize = 20 + Math.random() * 18 + 'px';
    box.appendChild(element);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 5600);
}
document.addEventListener(
  'click',
  event => {
    const target =
      event.target.closest &&
      event.target.closest(
        '[data-gnshop],[data-gnshx],[data-gnbuy],[data-gnsw],[data-gncel],[data-gni3],[data-gni3x],[data-gni3c],[data-gni3f],[data-gni3h],[data-gnwo],[data-gnwx],[data-gnwc],[data-gnwy],.gni3-dt,.gnw-ov',
      );
    if (!target) return;
    if (target.matches('[data-gnshop]')) {
      event.preventDefault();
      event.stopPropagation();
      open();
      return;
    }
    if (!ov || !ov.contains(target)) return;
    event.stopPropagation();
    if (target.matches('[data-gni3]')) {
      openPictureItem = target.dataset.gni3;
      ask = '';
      draw();
      playSound('tap');
      return;
    }
    if (target.matches('[data-gni3x]')) {
      openPictureItem = null;
      draw();
      return;
    }
    if (target.matches('[data-gnwo]')) {
      openItem = target.dataset.gnwo;
      itemTurn = null;
      ask = '';
      draw();
      playSound('tap');
      return;
    }
    if (target.matches('[data-gnwx]')) {
      openItem = null;
      draw();
      return;
    }
    if (target.matches('[data-gnwc]')) {
      setItemColor(target.dataset.gnwc);
      return;
    }
    if (target.matches('[data-gnwy]')) {
      itemTurn = +target.dataset.gnwy;
      draw();
      return;
    }
    if (target.matches('[data-gni3c]')) {
      gi3Set(target.dataset.gni3c, null);
      return;
    }
    if (target.matches('[data-gni3f]')) {
      gi3Set(null, target.dataset.gni3f);
      return;
    }
    if (target.matches('[data-gni3h]')) {
      gi3Grip(target.dataset.gni3h);
      return;
    }
    if (target.matches('.gni3-dt')) return;
    if (target.matches('[data-gnshx]') || (target === ov && event.target === ov)) {
      close();
      return;
    }
    if (target.matches('[data-gncel]')) {
      rain(target.dataset.gncel);
      return;
    }
    if (target.matches('[data-gnbuy]')) {
      const i = BY[target.dataset.gnbuy];
      if (!i || !i.price) return;
      if (requirementOf(i) && !requirementOf(i).ok) return;
      if (left() < i.price) {
        attempt(() => toast(`You need ${i.price - left()} more coins. Play a few games!`));
        return;
      }
      if (ask !== i.id) {
        ask = i.id;
        draw();
        return;
      }
      const saved = load();
      if (saved.own.includes(i.id)) {
        ask = '';
        draw();
        return;
      }
      saved.own.push(i.id);
      let ch = null;
      if (isCh(i)) {
        if (hasChar()) {
          ch = putOn(i, saved);
        }
      } else if (i.kind !== 'bonus') saved.wear[slotOf(i)] = i.id;
      save(saved, ch);
      ask = '';
      playSound('win');
      throwConfetti(50);
      attempt(() =>
        toast(
          i.kind === 'bonus'
            ? `${i.name} is yours! Find it in ${{ ws: 'Word Search' }[i.look.g] || 'the game'}.`
            : isCh(i) && !hasChar()
              ? `${i.name} is yours! Make your character to wear it.`
              : `${i.name} is yours! You’re wearing it now.`,
        ),
      );
      if (i.kind === 'cel') setTimeout(() => rain(i.id), 300);
      draw();
      return;
    }
    if (target.matches('[data-gnsw]') && BY[target.dataset.gnsw] && isCh(BY[target.dataset.gnsw])) {
      const i = BY[target.dataset.gnsw];
      const saved = load();
      if (!i || !has(i, saved)) return;
      if (!hasChar()) {
        toast('Make your character first, then wear it');
        return;
      }
      const ch = onMe(i) ? takeOff(i, saved) : putOn(i, saved);
      save(saved, ch);
      ask = '';
      playSound('tap');
      draw();
      return;
    }
    if (target.matches('[data-gnsw]')) {
      const i = BY[target.dataset.gnsw];
      const saved = load();
      if (!i || !has(i, saved)) return;
      const slot = slotOf(i);
      saved.wear[slot] = saved.wear[slot] === i.id ? '' : i.id;
      save(saved);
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
document.addEventListener('keydown', event => {
  if (ov && event.key === 'Escape') {
    if (openPictureItem || openItem) {
      openPictureItem = null;
      openItem = null;
      draw();
    } else close();
  }
  if (
    ov &&
    (event.key === 'Enter' || event.key === ' ') &&
    event.target.matches &&
    event.target.matches('[data-gni3],[data-gnwo]')
  ) {
    event.preventDefault();
    event.target.click();
  }
});
/* put what you wear on screen: frame on your picture, title under your name, rain when you win */
let drawTimer = 0;
